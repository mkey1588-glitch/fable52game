// Level of detail for the static model. The graphics card's time goes on triangles, not on
// pixels (halving the resolution hardly changes a frame), and most of the triangles of a view
// are too small to see: the jars on a roof a kilometre off, the treads of a far stair, ground
// that is flat for forty metres drawn as sixty-four squares.
//
// Two things are done about it, both measured in pixels on the screen so that nothing is seen
// to change:
//
//   Features by size. The triangles of every batch are sorted so that the largest features come
//   first (a feature is a set of triangles joined at their corners: a wall, a jar, a door
//   leaf; its size is the side of a square of about the area it can show). A batch is then
//   drawn only as far into its index buffer as the features that would cover a couple of
//   pixels from where the camera is. Walls and roofs are always large; clutter drops out when it
//   is smaller than a pixel or two.
//
//   Terrain by flatness. The ground is a regular grid. It is cut into square tiles, each with
//   index buffers at one, two, four and eight grid cells a triangle side and a note of how far
//   each coarser surface departs from the true one. A tile is drawn at the coarsest spacing
//   whose departure is under a pixel at its distance. Where neighbours differ, each tile also
//   draws a narrow curtain hanging from its edge, so that no gap shows between them.
import * as THREE from 'three';

/** Feature sizes (metres) that divide the classes a batch is sorted into, largest first. */
export const SIZES = [16, 11, 8, 5.6, 4, 2.8, 2, 1.4, 1, 0.7, 0.5, 0.35];
const WELD = 200;                 // positions are joined at 5 mm
const MIN_TRIANGLES = 300;        // smaller batches are left alone

/**
 * Sorts the triangles of a batch by the size of the feature they belong to, largest first.
 * Returns (and leaves in geometry.userData.detail) the number of indices to draw for each
 * class: detail[c] takes in every feature of at least SIZES[c - 1] metres (detail[0]: at least
 * SIZES[0]; the last entry: everything). Null when the batch is too small or all of one class.
 */
export function orderBySize(geometry) {
  const index = geometry.index;
  const position = geometry.attributes.position;
  if (!index || !position || !(position.array instanceof Float32Array) || position.normalized) return null;
  const idx = index.array;
  const nt = idx.length / 3;
  const nv = position.count;
  if (nt < MIN_TRIANGLES) return null;
  const p = position.array;

  // corners at the same place are one corner, whatever their normals and texture coordinates
  let cap = 16;
  while (cap < nv * 2) cap <<= 1;
  const mask = cap - 1;
  const table = new Int32Array(cap).fill(-1);
  const q = new Int32Array(nv * 3);
  const parent = new Int32Array(nv);
  for (let v = 0; v < nv; v++) {
    const x = Math.round(p[v * 3] * WELD);
    const y = Math.round(p[v * 3 + 1] * WELD);
    const z = Math.round(p[v * 3 + 2] * WELD);
    q[v * 3] = x; q[v * 3 + 1] = y; q[v * 3 + 2] = z;
    let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & mask;
    for (;;) {
      const o = table[h];
      if (o < 0) { table[h] = v; parent[v] = v; break; }
      if (q[o * 3] === x && q[o * 3 + 1] === y && q[o * 3 + 2] === z) { parent[v] = o; break; }
      h = (h + 1) & mask;
    }
  }
  const find = (a) => {
    while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a]; }
    return a;
  };
  for (let t = 0; t < nt; t++) {
    const a = find(idx[t * 3]);
    const b = find(idx[t * 3 + 1]);
    if (b !== a) parent[b] = a;
    const c = find(idx[t * 3 + 2]);
    if (c !== a) parent[c] = a;
  }

  // the box of each feature
  const box = new Float32Array(nv * 6);
  const seen = new Uint8Array(nv);
  const root = new Int32Array(nv);
  for (let v = 0; v < nv; v++) {
    const r = find(v);
    root[v] = r;
    const o = r * 6;
    const x = p[v * 3];
    const y = p[v * 3 + 1];
    const z = p[v * 3 + 2];
    if (!seen[r]) { seen[r] = 1; box[o] = x; box[o + 1] = y; box[o + 2] = z; box[o + 3] = x; box[o + 4] = y; box[o + 5] = z; continue; }
    if (x < box[o]) box[o] = x; else if (x > box[o + 3]) box[o + 3] = x;
    if (y < box[o + 1]) box[o + 1] = y; else if (y > box[o + 4]) box[o + 4] = y;
    if (z < box[o + 2]) box[o + 2] = z; else if (z > box[o + 5]) box[o + 5] = z;
  }
  const classes = SIZES.length + 1;
  const cls = new Uint8Array(nv);
  for (let r = 0; r < nv; r++) {
    if (!seen[r] || root[r] !== r) continue;
    const o = r * 6;
    const dx = box[o + 3] - box[o];
    const dy = box[o + 4] - box[o + 1];
    const dz = box[o + 5] - box[o + 2];
    // the two longest sides: what the feature can show of itself. (A long thin thing counts
    // for a third of its length at least: a row of beams is a tone on a roof long after one
    // beam has no width.)
    const least = Math.min(dx, dy, dz);
    const size = Math.max(Math.sqrt(least === dx ? dy * dz : least === dy ? dx * dz : dx * dy), Math.max(dx, dy, dz) / 3);
    let c = 0;
    while (c < SIZES.length && size < SIZES[c]) c++;
    cls[r] = c;
  }

  const counts = new Uint32Array(classes);
  const triClass = new Uint8Array(nt);
  for (let t = 0; t < nt; t++) {
    const c = cls[root[idx[t * 3]]];
    triClass[t] = c;
    counts[c]++;
  }
  if (counts[0] === nt) return null;
  const start = new Uint32Array(classes + 1);
  for (let c = 0; c < classes; c++) start[c + 1] = start[c] + counts[c];
  const fill = start.slice(0, classes);
  const sorted = new idx.constructor(idx.length);
  for (let t = 0; t < nt; t++) {
    const o = fill[triClass[t]]++ * 3;
    sorted[o] = idx[t * 3]; sorted[o + 1] = idx[t * 3 + 1]; sorted[o + 2] = idx[t * 3 + 2];
  }
  idx.set(sorted);
  index.needsUpdate = true;
  const detail = new Uint32Array(classes);
  for (let c = 0; c < classes; c++) detail[c] = start[c + 1] * 3;
  geometry.userData.detail = detail;
  return detail;
}

const TILE = 40;                  // grid cells along the side of a terrain tile
const STEPS = [1, 2, 4, 8];       // grid cells along a triangle's side at each level

/**
 * Cuts the terrain (one geometry, a vertex at every node of the heightmap's grid) into tiles
 * that can each be drawn at several spacings. `grid` is the Heightmap. Returns the tiles'
 * geometries, each with userData.lod = { levels: [{ start, surface, skirt, error }], ti, tj },
 * or null if the geometry is not that grid.
 */
export function buildTerrainTiles(source, grid) {
  const position = source.attributes.position;
  const { nx, ny, cell, x0, y0 } = grid;
  if (!source.index || !(nx > 1) || !(ny > 1) || !(cell > 0) || position.count < nx * ny || source.index.count / 3 !== (nx - 1) * (ny - 1) * 2) return null;
  const p = position.array;
  const nodeOf = new Int32Array(nx * ny).fill(-1);
  for (let v = 0; v < position.count; v++) {
    const fi = (p[v * 3] - x0) / cell;
    const fj = (-p[v * 3 + 2] - y0) / cell;
    const i = Math.round(fi);
    const j = Math.round(fj);
    if (i < 0 || j < 0 || i >= nx || j >= ny || Math.abs(fi - i) > 0.05 || Math.abs(fj - j) > 0.05) return null;
    nodeOf[j * nx + i] = v;
  }
  for (let k = 0; k < nodeOf.length; k++) if (nodeOf[k] < 0) return null;
  const nwse = grid.split === 2;        // which way each cell is cut (as the walker's ground is)
  const names = Object.keys(source.attributes);
  const tiles = [];
  let tj = 0;
  for (let j0 = 0; j0 < ny - 1; j0 += TILE, tj++) {
    let ti = 0;
    for (let i0 = 0; i0 < nx - 1; i0 += TILE, ti++) {
      const w = Math.min(TILE, nx - 1 - i0);
      const h = Math.min(TILE, ny - 1 - j0);
      const steps = STEPS.filter((s) => w % s === 0 && h % s === 0);
      const cols = w + 1;
      const node = (a, b) => nodeOf[(j0 + b) * nx + i0 + a];
      const height = (a, b) => p[node(a, b) * 3 + 1];
      // how far each coarser surface departs from the true one, at the nodes it leaves out
      const errors = steps.map((s) => {
        let e = 0;
        if (s === 1) return e;
        for (let b = 0; b < h; b += s) {
          for (let a = 0; a < w; a += s) {
            const z00 = height(a, b);
            const z10 = height(a + s, b);
            const z01 = height(a, b + s);
            const z11 = height(a + s, b + s);
            for (let v = 0; v <= s; v++) {
              for (let u = 0; u <= s; u++) {
                const tx = u / s;
                const ty = v / s;
                const z = nwse
                  ? (tx + ty <= 1 ? z00 + (z10 - z00) * tx + (z01 - z00) * ty : z11 + (z01 - z11) * (1 - tx) + (z10 - z11) * (1 - ty))
                  : (ty <= tx ? z00 + (z10 - z00) * tx + (z11 - z10) * ty : z00 + (z11 - z01) * tx + (z01 - z00) * ty);
                e = Math.max(e, Math.abs(z - height(a + u, b + v)));
              }
            }
          }
        }
        return e;
      });
      // the edge of the tile at each spacing, anticlockwise seen from above
      const rings = steps.map((s) => {
        const ring = [];
        for (let a = 0; a < w; a += s) ring.push([a, 0]);
        for (let b = 0; b < h; b += s) ring.push([w, b]);
        for (let a = w; a > 0; a -= s) ring.push([a, h]);
        for (let b = h; b > 0; b -= s) ring.push([0, b]);
        return ring;
      });
      const depth = 1 + 2 * Math.max(...errors);          // how far the curtains hang: more than any gap can be
      const gridVerts = cols * (h + 1);
      const total = gridVerts + rings.reduce((n, ring) => n + ring.length, 0);
      const from = new Uint32Array(total);
      for (let b = 0; b <= h; b++) for (let a = 0; a <= w; a++) from[b * cols + a] = node(a, b);
      const ringStart = [];
      let at = gridVerts;
      for (const ring of rings) {
        ringStart.push(at);
        for (const [a, b] of ring) from[at++] = node(a, b);
      }
      const geometry = new THREE.BufferGeometry();
      for (const name of names) {
        const src = source.attributes[name];
        const size = src.itemSize;
        const sa = src.array;
        const dst = new sa.constructor(total * size);
        for (let v = 0; v < total; v++) {
          const o = from[v] * size;
          for (let c = 0; c < size; c++) dst[v * size + c] = sa[o + c];
        }
        if (name === 'position') for (let v = gridVerts; v < total; v++) dst[v * 3 + 1] -= depth;
        geometry.setAttribute(name, new THREE.BufferAttribute(dst, size, src.normalized));
      }
      const index = [];
      const levels = [];
      steps.forEach((s, k) => {
        const start = index.length;
        for (let b = 0; b < h; b += s) {
          for (let a = 0; a < w; a += s) {
            const A = b * cols + a;
            const B = A + s;
            const D = A + s * cols;
            const C = D + s;
            if (nwse) index.push(A, B, D, B, C, D); else index.push(A, B, C, A, C, D);
          }
        }
        const surface = index.length - start;
        const ring = rings[k];
        for (let n = 0; n < ring.length; n++) {
          const m = (n + 1) % ring.length;
          const t1 = ring[n][1] * cols + ring[n][0];
          const t2 = ring[m][1] * cols + ring[m][0];
          const b1 = ringStart[k] + n;
          const b2 = ringStart[k] + m;
          index.push(t1, b1, b2, t1, b2, t2);
        }
        levels.push({ start, surface, skirt: index.length - start - surface, error: errors[k] });
      });
      geometry.setIndex(new THREE.BufferAttribute(total > 65535 ? new Uint32Array(index) : new Uint16Array(index), 1));
      geometry.setDrawRange(levels[0].start, levels[0].surface);
      geometry.computeBoundingBox();
      geometry.computeBoundingSphere();
      geometry.userData.lod = { levels, ti, tj, level: 0, skirts: false, triangles: levels[0].surface / 3 };
      tiles.push(geometry);
    }
  }
  return tiles;
}

/** Chooses, each frame, how much of each batch and which spacing of each terrain tile is drawn. */
export class DetailLod {
  constructor() {
    this.meshes = [];             // batches sorted by feature size
    this.tiles = [];              // terrain tiles
    this._tileAt = new Map();
    this.enabled = true;
    this.drawn = { culled: 0, tiles: [0, 0, 0, 0] };
  }

  add(mesh) {
    const data = mesh.geometry.userData;
    if (data.lod) { this.tiles.push(mesh); this._tileAt.set(`${data.lod.ti},${data.lod.tj}`, data.lod); this._linked = false; } else if (data.detail) this.meshes.push(mesh);
  }

  /**
   * `pixelsHigh` is the height of the picture in pixels as drawn; `featurePx` the size on
   * screen below which a feature is left out; `groundPx` how far the ground may be off.
   */
  update(camera, pixelsHigh, featurePx = 2, groundPx = 1) {
    const eye = camera.position;
    // metres across one pixel, for each metre of distance
    const spread = (2 * Math.tan((camera.fov * Math.PI) / 360)) / (Math.max(1, pixelsHigh) * (camera.zoom || 1));
    const on = this.enabled;
    let culled = 0;
    for (const mesh of this.meshes) {
      const g = mesh.geometry;
      const detail = g.userData.detail;
      let c = SIZES.length;
      if (on) {
        const least = g.boundingBox.distanceToPoint(eye) * spread * featurePx;
        while (c > 0 && SIZES[c - 1] <= least) c--;
      }
      const count = detail[c];
      culled += detail[SIZES.length] - count;
      if (g.drawRange.count !== count) g.setDrawRange(0, count);
    }
    const tally = this.drawn.tiles;
    tally.fill(0);
    for (const mesh of this.tiles) {
      const g = mesh.geometry;
      const lod = g.userData.lod;
      let level = 0;
      if (on) {
        const reach = Math.max(1, g.boundingBox.distanceToPoint(eye)) * spread * groundPx;
        for (let n = lod.levels.length - 1; n > 0; n--) if (lod.levels[n].error <= reach) { level = n; break; }
      }
      lod.level = level;
      tally[level]++;
    }
    if (!this._linked) {
      this._linked = true;
      for (const mesh of this.tiles) {
        const lod = mesh.geometry.userData.lod;
        lod.neighbours = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([di, dj]) => this._tileAt.get(`${lod.ti + di},${lod.tj + dj}`)).filter(Boolean);
      }
    }
    for (const mesh of this.tiles) {
      const g = mesh.geometry;
      const lod = g.userData.lod;
      let skirts = false;
      for (const other of lod.neighbours) if (other.level !== lod.level) { skirts = true; break; }
      const range = lod.levels[lod.level];
      const count = range.surface + (skirts ? range.skirt : 0);
      if (g.drawRange.start !== range.start || g.drawRange.count !== count) g.setDrawRange(range.start, count);
    }
    this.drawn.culled = culled / 3;
  }
}
