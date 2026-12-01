// How high things stand, seen from above: ground, roofs of the housing, monuments. Tiles of 64 m in cells of
// 2 m, built one per frame around the visitor and kept. The effects ask it where the shadow line runs (smoke
// rising out of a shaded street into the sun) and the birds where they can fly.
import { GU } from '../render/materials.js';
import { fillLots, Raster } from './heights_src.js';

const TS = 64, C = 2, N = 32;
const MARCH = [2, 4, 6, 8, 11, 14, 18, 23, 29, 36, 45, 56, 70, 88, 110];
const key = (tx, tz) => (tx + 512) * 1024 + (tz + 512);

export class Heights {
  constructor(app) {
    this.app = app; this.tiles = new Map(); this.queue = []; this.rasters = new Map(); this.busy = null;
    this.solids = [];                 // extra blocks { x0, z0, x1, z1, y } (lab scenes; anything the plan does not know)
    this.lk = -1; this.lt = null; this.clock = 0;
  }
  // Height of the highest thing at (x, z), or NaN where the tile has not been built yet.
  top(x, z) {
    const tx = Math.floor(x / TS), tz = Math.floor(z / TS), k = key(tx, tz);
    if (k !== this.lk) { this.lk = k; this.lt = this.tiles.get(k) || null; }
    const t = this.lt; if (!t) return NaN;
    return t[Math.floor((z - tz * TS) / C) * N + Math.floor((x - tx * TS) / C)];
  }
  // Height above (x, z) at which the light of the sun or moon arrives over the roofs.
  shadeY(x, z) {
    const L = GU.uSunDir.value, hl = Math.hypot(L.x, L.z); if (hl < 1e-4) return -1e5;
    const dx = L.x / hl, dz = L.z / hl, tan = L.y / hl; let y = -1e5;
    for (let i = 0; i < MARCH.length; i++) { const s = MARCH[i], h = this.top(x + dx * s, z + dz * s) - s * tan; if (h > y) y = h; }
    return y;
  }
  // Ask for the tiles within r of (x, z); they are built over the next frames.
  want(x, z, r) {
    for (let tz = Math.floor((z - r) / TS); tz <= Math.floor((z + r) / TS); tz++) for (let tx = Math.floor((x - r) / TS); tx <= Math.floor((x + r) / TS); tx++) {
      const k = key(tx, tz); if (!this.tiles.has(k) && !this.queue.includes(k)) this.queue.push(k);
    }
  }
  ready(x, z) { return this.top(x, z) === this.top(x, z); }
  // One step of work per frame: a slice of a monument raster, or one tile.
  step() {
    if (this.busy) { if (this.busy.step()) this.busy = null; return; }
    if (++this.clock % 240 === 0 && this.tiles.size > 260) this.trim();
    const k = this.queue.shift(); if (k === undefined) return;
    const tx = Math.floor(k / 1024) - 512, tz = (k % 1024) - 512;
    if (!this.build(tx, tz, k)) this.queue.push(k);                // a monument there is still being measured
  }
  build(tx, tz, k) {
    const app = this.app, x0 = tx * TS, z0 = tz * TS, cx = x0 + TS / 2, cz = z0 + TS / 2, mons = app.monuments;
    if (mons) for (const e of mons.sites.values()) {               // monuments over this tile need their raster first
      if (Math.hypot(e.site.x - cx, e.site.z - cz) > e.radius + TS) continue;
      if (!e.far) { if (e.farState !== 3) return false; continue; }  // its mesh is still on the way
      let r = this.rasters.get(e.site.id); if (!r) { r = new Raster(e.far); this.rasters.set(e.site.id, r); }
      if (!r.done) { this.busy = r; return false; }
    }
    const t = new Float32Array(N * N), ty = app.world.terrainY;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) t[j * N + i] = ty(x0 + (i + 0.5) * C, z0 + (j + 0.5) * C);
    if (app.plan && app.plan.lotsNear) fillLots(app.plan, t, x0, z0, N, C);
    if (mons) for (const e of mons.sites.values()) {
      const r = this.rasters.get(e.site.id); if (!r || !r.done || Math.hypot(e.site.x - cx, e.site.z - cz) > e.radius + TS) continue;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const dx = x0 + (i + 0.5) * C - e.site.x, dz = z0 + (j + 0.5) * C - e.site.z, h = r.at(dx * e.cos + dz * e.sin, -dx * e.sin + dz * e.cos) + e.site.y;
        if (h > t[j * N + i]) t[j * N + i] = h;
      }
    }
    for (const s of this.solids) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = x0 + (i + 0.5) * C, z = z0 + (j + 0.5) * C; if (x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1 && s.y > t[j * N + i]) t[j * N + i] = s.y;
    }
    this.tiles.set(k, t); this.lk = -1;
    return true;
  }
  trim() {                                                         // forget tiles far from the visitor
    const c = this.app.camera.position;
    for (const k of this.tiles.keys()) { const tx = Math.floor(k / 1024) - 512, tz = (k % 1024) - 512; if (Math.hypot((tx + 0.5) * TS - c.x, (tz + 0.5) * TS - c.z) > 520) this.tiles.delete(k); }
    this.lk = -1;
  }
}
