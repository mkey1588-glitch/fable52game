// Ground heights from heightmap.bin: float32, row-major, row 0 = y0, +y upward.
// The ground is a triangulated surface: where the manifest says "interpolation": "triangles",
// each grid cell is two triangles split along its "diagonal" ("sw-ne": from node (i, j) to
// node (i+1, j+1)), exactly as in the terrain mesh, so a walker's feet meet the ground that
// is drawn. Without that key the nodes are interpolated bilinearly.
// All queries here are in three.js coordinates (x east, y up, z = -north) unless noted.
import { clamp } from './util.js';

export class Heightmap {
  constructor(buffer, meta) {
    const whole = (n) => Number.isInteger(n) && n >= 2;
    if (!meta || !whole(meta.nx) || !whole(meta.ny) || !(meta.cell > 0) || !Number.isFinite(meta.x0) || !Number.isFinite(meta.y0)) {
      throw new Error('the heightmap entry needs whole nx and ny of at least 2, a positive cell, and x0 and y0');
    }
    this.nx = meta.nx;
    this.ny = meta.ny;
    this.cell = meta.cell;
    this.x0 = meta.x0;
    this.y0 = meta.y0;
    this.x1 = this.x0 + (this.nx - 1) * this.cell;
    this.y1 = this.y0 + (this.ny - 1) * this.cell;
    const triangles = String(meta.interpolation || '').toLowerCase() === 'triangles';
    this.split = !triangles ? 0 : String(meta.diagonal || 'sw-ne').toLowerCase() === 'nw-se' ? 2 : 1;   // 0 bilinear, 1 sw-ne, 2 nw-se
    const expected = this.nx * this.ny;
    if (buffer.byteLength < expected * 4) {
      throw new Error(`heightmap.bin is ${buffer.byteLength} bytes; expected ${expected * 4} for ${this.nx} x ${this.ny} float32`);
    }
    this.data = new Float32Array(buffer, 0, expected);
    let min = Infinity;
    let max = -Infinity;
    for (let i = 0; i < expected; i++) {
      const v = this.data[i];
      if (v < min) min = v;
      if (v > max) max = v;
    }
    this.min = min;
    this.max = max;
  }

  /** A flat stand-in so the viewer still runs if the heightmap is missing. */
  static flat(extent, z) {
    const [x0, y0, x1, y1] = extent;
    const meta = { nx: 2, ny: 2, cell: Math.max(x1 - x0, y1 - y0), x0, y0 };
    const hm = new Heightmap(new Float32Array([z, z, z, z]).buffer, meta);
    hm.x1 = x1;
    hm.y1 = y1;
    hm.isFlat = true;
    return hm;
  }

  /** Ground height at project coordinates (x east, y north), clamped at the edges. */
  height(x, y) {
    const fx = clamp((x - this.x0) / this.cell, 0, this.nx - 1.0001);
    const fy = clamp((y - this.y0) / this.cell, 0, this.ny - 1.0001);
    const ix = fx | 0;
    const iy = fy | 0;
    const tx = fx - ix;
    const ty = fy - iy;
    const d = this.data;
    const i = iy * this.nx + ix;
    const z00 = d[i];
    const z10 = d[i + 1];
    const z01 = d[i + this.nx];
    const z11 = d[i + this.nx + 1];
    if (this.split === 1) {                 // the cell's two triangles meet along south-west to north-east
      return ty <= tx ? z00 + (z10 - z00) * tx + (z11 - z10) * ty : z00 + (z11 - z01) * tx + (z01 - z00) * ty;
    }
    if (this.split === 2) {                 // ... or along north-west to south-east
      return tx + ty <= 1 ? z00 + (z10 - z00) * tx + (z01 - z00) * ty : z11 + (z01 - z11) * (1 - tx) + (z10 - z11) * (1 - ty);
    }
    const a = z00 + (z10 - z00) * tx;
    const b = z01 + (z11 - z01) * tx;
    return a + (b - a) * ty;
  }

  /** Height under a three.js position. */
  at(x3, z3) { return this.height(x3, -z3); }

  contains(x3, z3, margin = 0) {
    return x3 >= this.x0 - margin && x3 <= this.x1 + margin && -z3 >= this.y0 - margin && -z3 <= this.y1 + margin;
  }

  clampXZ(v, margin = 0) {
    v.x = clamp(v.x, this.x0 + margin, this.x1 - margin);
    v.z = clamp(v.z, -(this.y1 - margin), -(this.y0 + margin));
    return v;
  }

  /**
   * March a ray across the terrain. Returns the distance to the first hit, or -1.
   * Steps scale with clearance, then a short bisection sharpens the crossing.
   */
  raycast(origin, dir, maxDist = 12000) {
    let t = 0;
    let prevT = 0;
    let prevAbove = origin.y - this.at(origin.x, origin.z);
    if (prevAbove < 0) return 0;
    for (let i = 0; i < 700 && t < maxDist; i++) {
      const step = clamp(prevAbove * 0.5, 1.5, 120);
      t += step;
      const x = origin.x + dir.x * t;
      const y = origin.y + dir.y * t;
      const z = origin.z + dir.z * t;
      if (dir.y > 0 && y > this.max) return -1;
      const above = y - this.at(x, z);
      if (above < 0) {
        let a = prevT;
        let b = t;
        for (let k = 0; k < 12; k++) {
          const m = (a + b) / 2;
          const my = origin.y + dir.y * m - this.at(origin.x + dir.x * m, origin.z + dir.z * m);
          if (my < 0) b = m; else a = m;
        }
        return (a + b) / 2;
      }
      prevT = t;
      prevAbove = above;
    }
    return -1;
  }

  /** True if the straight line between two points clears the terrain. */
  lineOfSight(a, b, clearance = 0) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dz = b.z - a.z;
    const n = Math.max(8, Math.min(96, Math.ceil(Math.hypot(dx, dz) / (this.cell * 1.5))));
    for (let i = 1; i < n; i++) {
      const t = i / n;
      if (a.y + dy * t < this.at(a.x + dx * t, a.z + dz * t) + clearance) return false;
    }
    return true;
  }
}
