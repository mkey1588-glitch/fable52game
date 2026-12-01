// City streaming (main thread): worker pool, far regions for the whole city, near and close tiles
// around the visitor, and monuments. Detail is chosen by distance; the massing never changes.
import * as THREE from 'three';
import { makeSurfaceMaterial, geometryFromPack, surfaceDepthMaterial } from '../render/materials.js';
import { TILE, tileKey, tileOrigin } from '../world/plan.js';
import { CELL, cellKey } from './common.js';

const REGION = 4;                                   // tiles per region side
const regionOf = (key) => { const i = (key >> 10) - 512, j = (key & 1023) - 512; return (Math.floor(i / REGION) + 256) * 512 + (Math.floor(j / REGION) + 256); };

export class WorkerPool {
  constructor(n) {
    this.workers = []; this.queue = []; this.nextId = 1; this.pending = new Map();
    for (let i = 0; i < n; i++) {
      const w = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
      const slot = { w, busy: true, ready: false };
      w.onmessage = (e) => this._done(slot, e.data);
      w.onerror = (e) => { console.error('worker error', e.message || e); };
      this.workers.push(slot);
    }
    this.readyPromise = Promise.all(this.workers.map((s) => new Promise((res, rej) => {
      const id = this.nextId++; this.pending.set(id, { resolve: (r) => { s.ready = true; s.busy = false; res(r); this._pump(); }, reject: rej, slot: s });
      s.w.postMessage({ id, type: 'init' });
    })));
  }
  // prio: number or function returning a number (lower runs first); cancel: optional predicate
  run(msg, prio = 0, cancel = null) {
    return new Promise((resolve, reject) => { this.queue.push({ msg, prio, cancel, resolve, reject }); this._pump(); });
  }
  get load() { return this.queue.length + this.workers.filter((w) => w.busy && w.ready).length; }
  _pump() {
    for (const s of this.workers) {
      if (s.busy || !s.ready || !this.queue.length) continue;
      let bi = -1, bp = Infinity;
      for (let i = this.queue.length - 1; i >= 0; i--) {
        const j = this.queue[i];
        if (j.cancel && j.cancel()) { this.queue.splice(i, 1); j.resolve(null); if (bi > i) bi--; continue; }
        const p = typeof j.prio === 'function' ? j.prio() : j.prio; if (p < bp) { bp = p; bi = i; }
      }
      if (bi < 0) return;
      const job = this.queue.splice(bi, 1)[0], id = this.nextId++;
      this.pending.set(id, { resolve: job.resolve, reject: job.reject, slot: s }); s.busy = true;
      s.w.postMessage({ id, ...job.msg });
    }
  }
  _done(slot, data) {
    const p = this.pending.get(data.id); if (!p) return; this.pending.delete(data.id);
    slot.busy = false;
    if (data.error) { console.error('[worker]', data.error); p.reject(new Error(data.error)); } else p.resolve(data.result);
    this._pump();
  }
}

export class City {
  constructor(app, plan) {
    this.app = app; this.plan = plan; this.scene = app.scene;
    this.pool = new WorkerPool(Math.max(2, Math.min(4, (navigator.hardwareConcurrency || 4) - 2)));
    this.material = makeSurfaceMaterial({ key: 'city' });
    this.group = new THREE.Group(); this.group.name = 'city'; this.scene.add(this.group);
    this.regions = new Map();       // regionKey -> { keys, mesh, ranges, state }
    this.tiles = new Map();         // tileKey -> { near, plugs, plugRanges, hidden (cells with rooms built), state, cx, cz, last, data }
    this.cells = new Map();         // cellKey -> { tile, ci, cj, state, meshes: { close, inside, day, night }, data, cx, cz, last }
    this.nearR = app.quality ? app.quality.nearR : 330; this.closeR = app.quality ? app.quality.closeR : 80; this.roomsR = 30;
    this.focus = new THREE.Vector3(); this.extraFocus = []; this.dayOn = true;
    this.onClose = null;            // (cell, on): arm's-reach detail of a cell appeared / went away (cell.data: lamps, spots, fx)
    this.onNear = null;             // (tile, on): street-level tile appeared / went away (tile.data)
    for (const key of plan.tiles.keys()) {
      if (!plan.tiles.get(key).lots.length) continue;
      const rk = regionOf(key); let r = this.regions.get(rk);
      if (!r) this.regions.set(rk, r = { keys: [], mesh: null, ranges: null, state: 0, cx: 0, cz: 0 });
      r.keys.push(key);
    }
    for (const r of this.regions.values()) { let x = 0, z = 0; for (const k of r.keys) { const o = tileOrigin(k); x += o[0] + TILE / 2; z += o[1] + TILE / 2; } r.cx = x / r.keys.length; r.cz = z / r.keys.length; }
    this.farLoaded = 0; this.farTotal = this.regions.size;
  }
  async start(progress) {
    await this.pool.readyPromise;
    const jobs = [];
    for (const [rk, r] of this.regions) {
      r.state = 1;
      jobs.push(this.pool.run({ type: 'far', keys: r.keys }, () => Math.hypot(r.cx - this.focus.x, r.cz - this.focus.z)).then((res) => {
        this.farLoaded++; if (progress) progress(this.farLoaded / this.farTotal);
        if (!res) return;
        const geo = geometryFromPack(res.pack);
        const mesh = new THREE.Mesh(geo, [this.material]); mesh.castShadow = mesh.receiveShadow = true; mesh.matrixAutoUpdate = false;
        mesh.name = 'city far'; r.mesh = mesh; r.ranges = res.ranges; r.state = 2; r.total = res.pack.idx.length; this._regionGroups(r); this.group.add(mesh);
      }));
    }
    return Promise.all(jobs);
  }
  // Draw only the tiles of a region that are not replaced by near tiles.
  _regionGroups(r) {
    if (!r.mesh) return;
    const g = r.mesh.geometry; g.clearGroups();
    let start = -1, end = -1, any = false;
    for (const rg of r.ranges) {
      const t = this.tiles.get(rg.key), hidden = t && t.state === 2;
      if (hidden) { if (start >= 0) { g.addGroup(start, end - start, 0); start = -1; } continue; }
      if (start < 0) start = rg.start; end = rg.start + rg.count; any = true;
    }
    if (start >= 0) g.addGroup(start, end - start, 0);
    r.mesh.visible = any;
  }
  // The panels behind openings are drawn except in cells whose rooms have been built.
  // (plugs: ground storey, hidden where a cell's shop rooms stand; plugsUp: windows above, hidden where its upper rooms are shown)
  _plugGroups(t) {
    for (const [mesh, ranges, hidden] of [[t.plugs, t.plugRanges, t.hidden], [t.plugsUp, t.plugUpRanges, t.hiddenUp]]) {
      if (!mesh) continue; const g = mesh.geometry; g.clearGroups(); let any = false;
      for (const rg of ranges || []) { if (hidden.has(rg.cell)) continue; g.addGroup(rg.start, rg.count, 0); any = true; }
      mesh.visible = any;
    }
  }
  busy() { return this.pool.load > 0 || this.farLoaded < this.farTotal; }
  _tile(key) {
    let t = this.tiles.get(key);
    if (!t) { const o = tileOrigin(key); this.tiles.set(key, t = { key, near: null, plugs: null, plugRanges: null, hidden: new Set(), plugsUp: null, plugUpRanges: null, hiddenUp: new Set(), state: 0, cx: o[0] + TILE / 2, cz: o[1] + TILE / 2, last: 0, data: null }); }
    return t;
  }
  _mesh(pack, cast = true, groups = false) {
    const m = new THREE.Mesh(geometryFromPack(pack), groups ? [this.material] : this.material); m.castShadow = cast; m.receiveShadow = true; m.matrixAutoUpdate = false;
    m.customDepthMaterial = surfaceDepthMaterial(); return m;
  }
  _dispose(m) { if (m) { this.group.remove(m); m.geometry.dispose(); } }
  _dropCell(c) {
    if (c.state === 2) { if (this.onClose) this.onClose(c, false); for (const k in c.meshes) this._dispose(c.meshes[k]); c.meshes = {}; c.data = null;
      const t = this.tiles.get(c.tile); if (t) { t.hidden.delete(c.id); t.hiddenUp.delete(c.id); this._plugGroups(t); } }
    c.state = 0;
  }
  update(dt) {
    const cam = this.app.camera.position, now = performance.now();
    // focus: where the visitor is, pulled towards what they look at when high up
    const alt = Math.max(0, this.app.controls.altitude());
    const fwd = this.app.controls.forward(new THREE.Vector3());
    const reach = Math.min(900, alt * 1.1);
    this.focus.set(cam.x + fwd.x * reach, 0, cam.z + fwd.z * reach);
    const highK = alt < 120 ? 1 : alt < 420 ? 1 - (alt - 120) / 300 * 0.72 : 0;   // fewer near tiles with height, none from high above
    const sf = this.app.shadows.maxFar + 470;                               // only what can reach the shadow cascades casts
    for (const r of this.regions.values()) if (r.mesh) r.mesh.castShadow = Math.hypot(r.cx - cam.x, r.cz - cam.z) < sf;
    const nearR = this.nearR * highK, closeR = this.closeR * (alt < 160 ? 1 : 0);
    const foci = [[this.focus.x, this.focus.z, nearR]];
    for (const f of this.extraFocus) foci.push([f.x, f.z, this.nearR * 0.8]);
    const want = new Set();
    for (const [fx, fz, rn] of foci) {
      if (rn <= 0) continue;
      const n = Math.ceil(rn / TILE) + 1, ti = Math.floor(fx / TILE), tj = Math.floor(fz / TILE);
      for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
        const key = (ti + i + 512) * 1024 + (tj + j + 512), pt = this.plan.tiles.get(key); if (!pt || !pt.lots.length) continue;
        const cx = (ti + i + 0.5) * TILE, cz = (tj + j + 0.5) * TILE, d = Math.max(0, Math.hypot(cx - fx, cz - fz) - TILE * 0.5);
        if (d < rn) want.add(key);
      }
    }
    for (const key of want) {
      const t = this._tile(key); t.last = now;
      if (t.state === 0) {
        t.state = 1;
        this.pool.run({ type: 'near', key }, () => Math.hypot(t.cx - this.focus.x, t.cz - this.focus.z) - 5000, () => now - t.last > 4000 && performance.now() - t.last > 4000).then((res) => {
          if (!res) { t.state = 0; return; }
          t.near = this._mesh(res.near); t.near.name = 'city near'; this.group.add(t.near);
          if (res.plugs && res.plugs.nv) { t.plugs = this._mesh(res.plugs, false, true); t.plugs.name = 'city plugs'; t.plugRanges = res.plugRanges || [{ cell: -1, start: 0, count: res.plugs.idx.length }]; this.group.add(t.plugs); }
          if (res.plugsUp && res.plugsUp.nv) { t.plugsUp = this._mesh(res.plugsUp, false, true); t.plugsUp.name = 'city plugs'; t.plugUpRanges = res.plugUpRanges || []; this.group.add(t.plugsUp); }
          this._plugGroups(t);
          t.data = res.data || null; t.state = 2; const r = this.regions.get(regionOf(key)); if (r) this._regionGroups(r);
          if (this.onNear) this.onNear(t, true);
        }).catch(() => { t.state = 3; setTimeout(() => { if (t.state === 3) t.state = 0; }, 6000); });
      }
    }
    // arm's-reach cells around the focus, inside tiles whose street-level mesh is up
    if (closeR > 0) {
      const fx = this.focus.x, fz = this.focus.z, n = Math.ceil(closeR / CELL) + 1, ci0 = Math.floor(fx / CELL), cj0 = Math.floor(fz / CELL);
      for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
        const ci = ci0 + i, cj = cj0 + j, cx = (ci + 0.5) * CELL, cz = (cj + 0.5) * CELL, d = Math.max(0, Math.hypot(cx - fx, cz - fz) - CELL * 0.5); if (d >= closeR) continue;
        const tk = tileKey(cx, cz), t = this.tiles.get(tk); if (!t || t.state !== 2) continue;
        const id = cellKey(ci, cj); let c = this.cells.get(id);
        if (!c) this.cells.set(id, c = { id, tile: tk, ci, cj, cx, cz, state: 0, meshes: {}, data: null, last: 0 });
        c.last = now;
        if (c.state !== 0) continue;
        c.state = 1;
        this.pool.run({ type: 'close', key: tk, ci, cj }, () => Math.hypot(c.cx - this.focus.x, c.cz - this.focus.z) - 9000, () => performance.now() - c.last > 3000).then((res) => {
          const tt = this.tiles.get(tk);
          if (!res || !tt || tt.state !== 2) { c.state = 0; return; }
          const add = (k, pack, cast) => { if (pack && pack.nv) { c.meshes[k] = this._mesh(pack, cast); c.meshes[k].name = 'city ' + k; this.group.add(c.meshes[k]); } };
          add('close', res.close, true); add('inside', res.inside, false); add('rooms', res.rooms, false); add('day', res.day, true); add('night', res.night, false);
          c.roomsOn = false; if (c.meshes.rooms) c.meshes.rooms.visible = false;      // the rooms upstairs appear when the visitor is near (below)
          if (c.meshes.day) c.meshes.day.visible = this.dayOn; if (c.meshes.night) c.meshes.night.visible = !this.dayOn;
          c.data = res.data || null; c.state = 2; tt.hidden.add(id); this._plugGroups(tt);
          if (this.onClose) this.onClose(c, true);
        }).catch(() => { c.state = 3; setTimeout(() => { if (c.state === 3) c.state = 0; }, 6000); });
      }
    }
    // shops open at first light and are boarded up at dusk
    const h = this.app.clock.hour, day = this.dayOn ? (h > 5.3 && h < 19.7) : (h > 5.6 && h < 19.4);
    if (day !== this.dayOn) { this.dayOn = day; for (const c of this.cells.values()) { if (c.meshes.day) c.meshes.day.visible = day; if (c.meshes.night) c.meshes.night.visible = !day; } }
    // retire what has been out of range for a while (hysteresis by time and distance)
    for (const c of this.cells.values()) {
      if (c.state !== 2) continue;
      const d = Math.hypot(c.cx - this.focus.x, c.cz - this.focus.z) - CELL * 0.5, t = this.tiles.get(c.tile);
      if (d > this.closeR * 1.25 + 14 || alt > 260 || !t || t.state !== 2) { this._dropCell(c); continue; }
      // rooms behind the upper windows: real ones close to the visitor, the painted panels of the street-level tile beyond
      const on = !!c.meshes.rooms && d < this.roomsR + (c.roomsOn ? 9 : 0) && alt < 90;
      if (on !== c.roomsOn) { c.roomsOn = on; if (c.meshes.rooms) c.meshes.rooms.visible = on; if (on) t.hiddenUp.add(c.id); else t.hiddenUp.delete(c.id); this._plugGroups(t); }
    }
    for (const t of this.tiles.values()) {
      const d = Math.hypot(t.cx - this.focus.x, t.cz - this.focus.z) - TILE * 0.5;
      if (t.state === 2 && !want.has(t.key) && now - t.last > 2500 && (d > this.nearR * 1.35 + 60 || highK === 0)) {
        for (const c of this.cells.values()) if (c.tile === t.key) this._dropCell(c);
        if (this.onNear) this.onNear(t, false);
        this._dispose(t.near); this._dispose(t.plugs); this._dispose(t.plugsUp); t.near = t.plugs = t.plugsUp = null; t.state = 0; t.data = null; t.hidden.clear(); t.hiddenUp.clear();
        const r = this.regions.get(regionOf(t.key)); if (r) this._regionGroups(r);
      }
    }
  }
}
