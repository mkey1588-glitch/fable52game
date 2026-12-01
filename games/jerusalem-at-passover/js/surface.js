// A coarse top-down raster of the built model: for each 2.5 m ground cell, the height of the
// highest roughly horizontal surface and what kind of thing it is. Two uses:
//   - the minimap draws building footprints, walls and water from it;
//   - tour routes are draped over broad built surfaces (the Temple platform, palace podium)
//     rather than being buried under them, while still running along the ground in lanes.
import { clamp } from './util.js';

// (ground: a patch of restored ground in a layer of buildings. It carries routes and labels
// like any surface, but it is the ground, not a building: the map does not draw it.
// land: rock, soil and planting modelled as geometry (a scarp, a quarry face, a garden bed).
// It carries routes and labels like a structure, and the map leaves it to the hillshade.)
export const CLASS = { none: 0, structure: 1, wall: 2, conjectural: 3, water: 4, ground: 5, land: 6 };
// What the map draws as lines, kept apart from the heights: the named streets and roads, the
// city walls, and the walls of enclosures (the Temple Mount above all). One bit each per cell.
export const MARK = { street: 1, wall: 2, enclosure: 4 };
const SEAM = 0.02;               // metres: how near a cell centre must be to a triangle to count as on it
// materials people walk on: paving, steps, beaten earth, floors (and the ground itself)
const FLOOR = /^(?:paving|steps|cobble|earth_packed|opus|mosaic|terrain)/i;

/** True for a material that is a floor: a route is drawn on it, under whatever roof stands over it. */
export const isFloorMaterial = (material) => Boolean(material) && FLOOR.test(material.name || '');

/**
 * Takes the spikes out of a draped line. A route drawn through a gate crosses the wall-walk
 * above it for a sample or two, and one that passes a stair to a roof touches its top step:
 * a jump of more than `rise` metres that comes back down within `span` samples is cut off.
 * A climb that stays up (onto a platform, up a flight of steps) is left alone.
 */
export function despike(pts, rise = 2.5, span = 5) {
  for (let i = 1; i < pts.length - 1; i++) {
    const base = pts[i - 1].y;
    if (pts[i].y - base <= rise) continue;
    let k = i;
    while (k < pts.length && k - i < span && pts[k].y - base > rise * 0.5) k++;
    if (k >= pts.length || k - i >= span) continue;
    for (let m = i; m < k; m++) pts[m].y = base + ((pts[k].y - base) * (m - i + 1)) / (k - i + 1);
  }
  return pts;
}

// materials that are the land itself, whatever layer models them
const LAND = /^(?:rock|quarry|scarp|soil|grass|garden|field|foliage|scrub|terrain)|_(?:rock|scarp|soil)(?:_|$)/i;

/** True for a material that stands for rock, soil or planting. */
export const isLandMaterial = (material) => Boolean(material) && LAND.test(material.name || '');

export class SurfaceMap {
  constructor(heightmap, cell = 2.5) {
    this.hm = heightmap;
    this.cell = cell;
    this.x0 = heightmap.x0;
    this.y0 = heightmap.y0;
    this.nx = Math.max(2, Math.round((heightmap.x1 - heightmap.x0) / cell) + 1);
    this.ny = Math.max(2, Math.round((heightmap.y1 - heightmap.y0) / cell) + 1);
    this.top = new Float32Array(this.nx * this.ny).fill(-Infinity);
    this.cls = new Uint8Array(this.nx * this.ny);
    this.mark = new Uint8Array(this.nx * this.ny);      // MARK bits: lines for the map
    this.walk = new Float32Array(this.nx * this.ny).fill(-Infinity);     // the highest floor (see isFloorMaterial)
    this.broad = null;
    this.version = 0;
  }

  /**
   * The cells that the plan of a mesh touches, as a list of cell indices. Unlike addMesh this
   * is generous: every triangle counts, upright faces included, and so does every cell it
   * merely crosses, so that a wall half a metre thick or a narrow lane comes out as an
   * unbroken line. `seen` (a Uint8Array the size of the grid, all zero) is scratch space shared
   * between calls; `out` collects the indices.
   */
  touchedCells(mesh, seen, out) {
    const g = mesh.geometry;
    const pos = g && g.attributes.position;
    if (!pos) return;
    const idx = g.index ? g.index.array : null;
    const m = mesh.matrixWorld.elements;
    const { nx, ny, cell, x0, y0 } = this;
    const triCount = (idx ? idx.length : pos.count) / 3;
    const pt = [0, 0, 0, 0, 0, 0];
    for (let t = 0; t < triCount; t++) {
      for (let c = 0; c < 3; c++) {
        const v = idx ? idx[t * 3 + c] : t * 3 + c;
        const x = pos.getX(v), y = pos.getY(v), z = pos.getZ(v);
        // world position, then grid coordinates: u east, v north (three.js z is south)
        pt[c * 2] = (m[0] * x + m[4] * y + m[8] * z + m[12] - x0) / cell;
        pt[c * 2 + 1] = (-(m[2] * x + m[6] * y + m[10] * z + m[14]) - y0) / cell;
      }
      const longest = Math.max(Math.hypot(pt[2] - pt[0], pt[3] - pt[1]), Math.hypot(pt[4] - pt[0], pt[5] - pt[1]), Math.hypot(pt[4] - pt[2], pt[5] - pt[3]));
      const n = Math.max(1, Math.min(400, Math.ceil(longest * 2)));       // a sample every half cell
      for (let i = 0; i <= n; i++) {
        for (let k = 0; k <= n - i; k++) {
          const a = i / n, b = k / n;
          const u = Math.round(pt[0] + (pt[2] - pt[0]) * a + (pt[4] - pt[0]) * b);
          const v = Math.round(pt[1] + (pt[3] - pt[1]) * a + (pt[5] - pt[1]) * b);
          if (u < 0 || v < 0 || u >= nx || v >= ny) continue;
          const at = v * nx + u;
          if (seen[at]) continue;
          seen[at] = 1;
          out.push(at);
        }
      }
    }
  }

  /** Sets a MARK bit on a list of cells (see touchedCells). */
  addMarks(cells, bit) {
    const mark = this.mark;
    for (let i = 0; i < cells.length; i++) mark[cells[i]] |= bit;
    this.version++;
  }

  /**
   * Rasterises a world-space mesh's near-horizontal triangles. `floor`: the mesh is something
   * people walk on (paving, steps), kept apart so that a route can be drawn on the floor of a
   * portico and not on its roof.
   */
  addMesh(mesh, cls, floor = false) {
    const g = mesh.geometry;
    const pos = g.attributes.position;
    const idx = g.index ? g.index.array : null;
    if (!pos || !(pos.array instanceof Float32Array) || pos.normalized) return;
    const p = pos.array;
    const { nx, ny, cell, x0, y0, top, cls: classes, walk } = this;
    const triCount = (idx ? idx.length : pos.count) / 3;
    for (let t = 0; t < triCount; t++) {
      const a = (idx ? idx[t * 3] : t * 3) * 3;
      const b = (idx ? idx[t * 3 + 1] : t * 3 + 1) * 3;
      const c = (idx ? idx[t * 3 + 2] : t * 3 + 2) * 3;
      // grid coordinates: u east, v north (three.js z is south)
      const ax = (p[a] - x0) / cell, ay = (-p[a + 2] - y0) / cell, az = p[a + 1];
      const bx = (p[b] - x0) / cell, by = (-p[b + 2] - y0) / cell, bz = p[b + 1];
      const cx = (p[c] - x0) / cell, cy = (-p[c + 2] - y0) / cell, cz = p[c + 1];
      const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);       // twice the plan area, in cells
      if (Math.abs(area) < 1e-9) continue;
      // skip steep faces: compare plan area with true area via the height differences
      const ex = bx - ax, ey = by - ay, ez = (bz - az) / cell;
      const fx = cx - ax, fy = cy - ay, fz = (cz - az) / cell;
      const nxv = ey * fz - ez * fy, nyv = ez * fx - ex * fz;
      if (area * area < 0.1 * (nxv * nxv + nyv * nyv + area * area)) continue;

      // A cell whose centre lies within a couple of centimetres of the triangle counts as
      // covered: a hairline seam between two meshes, falling on a row of cell centres, must not
      // leave a row of holes in the raster (routes would dive into it).
      const slack = SEAM / cell;
      const eps = Math.min(0.5, (slack * Math.sqrt(Math.max(ex * ex + ey * ey, fx * fx + fy * fy, (cx - bx) ** 2 + (cy - by) ** 2))) / Math.abs(area));
      const u0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - slack));
      const u1 = Math.min(nx - 1, Math.floor(Math.max(ax, bx, cx) + slack));
      const v0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - slack));
      const v1 = Math.min(ny - 1, Math.floor(Math.max(ay, by, cy) + slack));
      let any = false;
      for (let v = v0; v <= v1; v++) {
        for (let u = u0; u <= u1; u++) {
          const w0 = ((bx - u) * (cy - v) - (cx - u) * (by - v)) / area;
          const w1 = ((cx - u) * (ay - v) - (ax - u) * (cy - v)) / area;
          const w2 = 1 - w0 - w1;
          if (w0 < -eps || w1 < -eps || w2 < -eps) continue;
          const h = w0 * az + w1 * bz + w2 * cz;
          const i = v * nx + u;
          if (h > top[i]) { top[i] = h; classes[i] = cls; }
          if (floor && h > walk[i]) walk[i] = h;
          any = true;
        }
      }
      if (!any) {         // smaller than a cell: mark the cell under its centroid
        const u = Math.round((ax + bx + cx) / 3);
        const v = Math.round((ay + by + cy) / 3);
        if (u >= 0 && u < nx && v >= 0 && v < ny) {
          const h = Math.max(az, bz, cz);
          const i = v * nx + u;
          if (h > top[i]) { top[i] = h; classes[i] = cls; }
        }
      }
    }
    this.broad = null;
    this.version++;
  }

  /** Empties the raster, to be filled again from the layers now on show. */
  reset() {
    this.top.fill(-Infinity);
    this.cls.fill(0);
    this.mark.fill(0);
    this.walk.fill(-Infinity);
    this.broad = null;
    this.version++;
  }

  /** Erodes the surface so only structures wider than about 20 m remain (courts, platforms). */
  _buildBroad() {
    const { nx, ny, cell, top, hm, x0, y0 } = this;
    const k = Math.max(1, Math.round(10 / cell));
    const base = new Float32Array(nx * ny);
    for (let v = 0; v < ny; v++) {
      for (let u = 0; u < nx; u++) {
        const i = v * nx + u;
        const ground = hm.height(x0 + u * cell, y0 + v * cell);
        base[i] = top[i] > ground + 0.4 && this.cls[i] !== CLASS.ground ? top[i] : ground;
      }
    }
    const tmp = new Float32Array(nx * ny);
    for (let v = 0; v < ny; v++) {                    // separable minimum filter: rows, then columns
      for (let u = 0; u < nx; u++) {
        let m = Infinity;
        for (let d = Math.max(0, u - k); d <= Math.min(nx - 1, u + k); d++) m = Math.min(m, base[v * nx + d]);
        tmp[v * nx + u] = m;
      }
    }
    const out = new Float32Array(nx * ny);
    for (let v = 0; v < ny; v++) {
      for (let u = 0; u < nx; u++) {
        let m = Infinity;
        for (let d = Math.max(0, v - k); d <= Math.min(ny - 1, v + k); d++) m = Math.min(m, tmp[d * nx + u]);
        out[v * nx + u] = m;
      }
    }
    this.broad = out;
  }

  /** Top of whatever is built over (three.js x, z), or -Infinity where nothing is. */
  topAt(x3, z3) {
    const u = Math.round((x3 - this.x0) / this.cell);
    const v = Math.round((-z3 - this.y0) / this.cell);
    if (u < 0 || v < 0 || u >= this.nx || v >= this.ny) return -Infinity;
    return this.top[v * this.nx + u];
  }

  /**
   * Height to drape a route at (three.js x, z): the ground; or the floor that is laid over it
   * (the paving of a court, of a street, of a portico under its roof); or, where nothing says
   * where people walked, the top of a broad built surface.
   */
  routeHeight(x3, z3) {
    if (!this.broad) this._buildBroad();
    const u = clamp(Math.round((x3 - this.x0) / this.cell), 0, this.nx - 1);
    const v = clamp(Math.round((-z3 - this.y0) / this.cell), 0, this.ny - 1);
    const i = v * this.nx + u;
    // inside a broad structure the eroded value is its floor; use the real top there
    const ground = this.hm.at(x3, z3);
    if (this.cls[i] === CLASS.ground) return Math.max(ground, this.top[i]);      // restored ground is the ground, however narrow the patch
    if (this.walk[i] > ground - 0.5) return Math.max(ground, this.walk[i]);
    if (this.broad[i] > ground + 0.4 && this.top[i] > ground) return Math.min(this.top[i], this.broad[i] + 1.5);
    return ground;
  }
}
