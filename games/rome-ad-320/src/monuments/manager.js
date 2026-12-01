// Monuments (main thread): requests builders from the workers, swaps far/near by distance,
// and registers their walkable decks, anchors and ray-cast volumes with the world.
import * as THREE from 'three';
import { SITES, BRIDGES } from '../world/data.js';
import { makeSurfaceMaterial, geometryFromPack, surfaceDepthMaterial } from '../render/materials.js';

export function bridgeSites() {
  return BRIDGES.map(([name, x, z, a, len, width], i) => ({
    id: 'bridge' + i, name, x, z, a, rect: [-len / 2 - 16, -width / 2 - 2, len / 2 + 16, width / 2 + 2], y: 0, pad: 0, kind: 'bridge',
    opts: { len, width, type: name === 'Pons Sublicius' ? 'timber' : 'stone' }, label: [0, 0], cat: 'bridge', minor: true,
  }));
}

export class Monuments {
  constructor(app, pool, extraSites = []) {
    this.app = app; this.pool = pool; this.world = app.world;
    this.material = makeSurfaceMaterial({ key: 'city' });
    this.group = new THREE.Group(); this.group.name = 'monuments'; app.scene.add(this.group);
    this.sites = new Map(); this.anchors = {}; this.info = {}; this.failed = new Set();
    this.ray = new THREE.Raycaster(); this.pending = 0; this.waiting = new Map();
    for (const s of [...SITES, ...bridgeSites(), ...extraSites]) this.add(s);
  }
  add(site) {
    const r = site.rect, radius = Math.hypot(Math.max(-r[0], r[2]), Math.max(-r[1], r[3]));
    const e = { site, radius, far: null, near: null, nearState: 0, farState: 0, cos: Math.cos(site.a), sin: Math.sin(site.a), top: site.y + 30, last: 0,
      close: null, closeState: 0, closeFocus: null, closeStatic: false };   // closeState: 0 idle, 1 pending, 4 the builder has no close layer
    this.sites.set(site.id, e);
    return e;
  }
  toWorld(e, p) { return new THREE.Vector3(e.site.x + p[0] * e.cos - p[2] * e.sin, e.site.y + p[1], e.site.z + p[0] * e.sin + p[2] * e.cos); }
  toLocal(e, x, z) { const dx = x - e.site.x, dz = z - e.site.z; return [dx * e.cos + dz * e.sin, -dx * e.sin + dz * e.cos]; }
  anchor(id, name) { const a = this.anchors[id]; return a ? a[name] : null; }
  _place(mesh, e) { mesh.position.set(e.site.x, e.site.y, e.site.z); mesh.rotation.y = -e.site.a; mesh.updateMatrix(); mesh.matrixAutoUpdate = false; mesh.updateMatrixWorld(true); }
  _request(e, lod, extra = {}) {
    this.pending++;
    return this.pool.run({ type: 'monument', site: e.site.id, siteRecord: e.site, lod, ...extra }, () => Math.hypot(e.site.x - this.app.camera.position.x, e.site.z - this.app.camera.position.z) - (lod === 'far' ? 3000 : 7000))
      .then((res) => { this.pending--; return res; }, (err) => { this.pending--; if (!this.failed.has(e.site.kind)) { this.failed.add(e.site.kind); console.warn(`monument ${e.site.id} (${lod}) unavailable:`, String(err.message).split('\n')[0]); } return null; });
  }
  start() { for (const e of this.sites.values()) this._loadFar(e); }
  _loadFar(e) {
    e.farState = 1;
    this._request(e, 'far').then((res) => {
      if (!res) { e.farState = 3; return; }
      const m = new THREE.Mesh(geometryFromPack(res.pack), this.material); m.castShadow = m.receiveShadow = true; this._place(m, e); m.name = 'mon far:' + e.site.id;
      e.far = m; e.farState = 2; this.group.add(m); m.visible = e.nearState !== 2;
      m.geometry.computeBoundingBox(); e.top = e.site.y + m.geometry.boundingBox.max.y;
      this._register(e, res);
    });
  }
  _register(e, res) {
    if (e.registered) return; e.registered = true;
    const A = {}; for (const k in res.anchors) { const v = res.anchors[k]; if (!v) continue; A[k] = Array.isArray(v[0]) ? v.map((p) => this.toWorld(e, p)) : this.toWorld(e, v); }
    this.anchors[e.site.id] = A; this.info[e.site.id] = res.info || {}; e.lights = (res.lights || []).map((l) => ({ p: this.toWorld(e, l), s: l[3] || 1 }));
    for (const d of res.decks || []) this._deck(e, d);
    const self = this;
    this.world.solids.push({ x: e.site.x, z: e.site.z, r: e.radius, get y1() { return e.top; },
      test(o, d, max) {
        const mesh = e.near && e.nearState === 2 && e.near.geometry.index.count < 150000 ? e.near : e.far; if (!mesh) return Infinity;
        const dx = e.site.x - o.x, dz = e.site.z - o.z, along = dx * d.x + dz * d.z;        // quick reject by distance to the axis of the ray
        if (along < -e.radius || Math.hypot(dx - d.x * along, dz - d.z * along) > e.radius * 1.2) return Infinity;
        self.ray.set(o, d); self.ray.far = max; const h = self.ray.intersectObject(mesh, false); return h.length ? h[0].distance : Infinity;
      } });
    const cbs = this.waiting.get(e.site.id); if (cbs) { this.waiting.delete(e.site.id); for (const f of cbs) { try { f(A, this.info[e.site.id]); } catch (err) { console.error(err); } } }
  }
  _deck(e, d) {
    const W = (p) => [e.site.x + p[0] * e.cos - p[1] * e.sin, e.site.z + p[0] * e.sin + p[1] * e.cos], y0 = e.site.y;
    if (d.poly && d.plane) { const [a, b, c] = d.plane; this.world.addDeck({ poly: d.poly.map(W), y: (x, z) => { const l = this.toLocal(e, x, z); return y0 + a * l[0] + b * l[1] + c; } }); }
    else if (d.poly) this.world.addDeck({ poly: d.poly.map(W), y: y0 + d.y });
    else if (d.ring) {
      const r = d.ring, cx = r.cx || 0, cz = r.cz || 0, A1 = r.ax1, B1 = r.az1;
      const poly = [[cx - A1, cz - B1], [cx + A1, cz - B1], [cx + A1, cz + B1], [cx - A1, cz + B1]].map(W);
      this.world.addDeck({ poly, y: (x, z) => {
        const l = this.toLocal(e, x, z), px = l[0] - cx, pz = l[1] - cz, ang = Math.atan2(pz, px), rr = Math.hypot(px, pz);
        if (r.a0 !== undefined) { let a = ang; while (a < r.a0) a += Math.PI * 2; if (a > r.a1) return null; }
        const c = Math.cos(ang), s = Math.sin(ang);
        const r0 = r.ax0 > 0 ? 1 / Math.hypot(c / r.ax0, s / Math.max(r.az0, 1e-6)) : 0, r1 = 1 / Math.hypot(c / A1, s / B1);
        if (rr < r0 - 0.01 || rr > r1 + 0.01) return null;
        return y0 + r.y0 + (r.y1 - r.y0) * (r1 > r0 ? (rr - r0) / (r1 - r0) : 0);
      } });
    }
  }
  _stMesh(e, pack, groups) {
    const m = new THREE.Mesh(geometryFromPack(pack), groups ? [this.material] : this.material); m.castShadow = m.receiveShadow = true; this._place(m, e); m.name = 'mon statues:' + e.site.id; this.group.add(m); return m;
  }
  _stDrop(e, k) { const m = e[k]; if (m) { this.group.remove(m); m.geometry.dispose(); e[k] = null; } }
  // Statues at three levels: massing with the near mesh, modelled within ~220 m, full detail for those within ~22 m.
  _statues(e, cam, d) {
    if (!e.statues) return;
    if (d < 220 && !e.st1 && !e.st1Busy) {
      e.st1Busy = true;
      this.pool.run({ type: 'statues', list: e.statues, level: 1 }, () => d - 6000).then((res) => { e.st1Busy = false; if (!res || e.nearState !== 2) return; e.st1 = this._stMesh(e, res.pack, true); e.st1Ranges = res.ranges; e.st0Set = ''; this._stGroups(e); if (e.st2) e.st2.visible = false; }).catch(() => { e.st1Busy = false; });
    } else if (d > 320 && e.st1) { this._stDrop(e, 'st1'); this._stDrop(e, 'st0'); e.st0Set = ''; if (e.st2) e.st2.visible = true; }
    if (!e.st1 || e.st0Busy) return;
    const near = []; for (let i = 0; i < e.stW.length; i++) { const w = e.stW[i], r = 16 + e.statues[i].h * 3; if ((w.x - cam.x) ** 2 + (w.y - cam.y) ** 2 + (w.z - cam.z) ** 2 < r * r) near.push(i); }
    const key = near.join(','); if (key === e.st0Set) return;
    if (!near.length) { e.st0Set = key; this._stDrop(e, 'st0'); e.st0Has = null; this._stGroups(e); return; }
    e.st0Busy = true;
    this.pool.run({ type: 'statues', list: e.statues, level: 0, only: near }, () => -8000).then((res) => { e.st0Busy = false; if (!res || !e.st1) return; this._stDrop(e, 'st0'); e.st0 = this._stMesh(e, res.pack, false); e.st0Set = key; e.st0Has = new Set(near); this._stGroups(e); }).catch(() => { e.st0Busy = false; });
  }
  // the modelled statues are drawn except those shown in full detail
  _stGroups(e) { if (!e.st1) return; const g = e.st1.geometry; g.clearGroups(); let any = false; for (const r of e.st1Ranges) { if (e.st0Has && e.st0Has.has(r.i)) continue; g.addGroup(r.start, r.count, 0); any = true; } e.st1.visible = any; }
  // Arm's-reach layer of a monument: built around the visitor's position in the site and rebuilt as they move.
  _close(e, cam, d, alt) {
    const R = 70, want = e.nearState === 2 && d < 130 && alt < 240;
    if (!want) { if (e.close && d > 190) this._dropClose(e); return; }
    if (e.closeState === 1 || (e.closeState === 4 && !e.members) || (e.close && e.closeStatic)) return;
    const l = this.toLocal(e, cam.x, cam.z), f = [l[0], cam.y - e.site.y, l[1]];
    if (e.closeFocus && Math.hypot(f[0] - e.closeFocus[0], f[2] - e.closeFocus[2]) < (e.members ? 7 : R * 0.33) && Math.abs(f[1] - e.closeFocus[1]) < 6) return;
    let mem = null;                                                     // columns within reach are handed over to be redrawn in detail
    if (e.members) { mem = []; for (let i = 0; i < e.members.length; i++) { const p = e.memP[i]; if (p && Math.abs(p[0] - f[0]) < 60 && Math.abs(p[2] - f[2]) < 60) { const mb = e.members[i]; mem.push({ i, k: mb.k, m: mb.m, a: mb.a, o: mb.o }); } } }
    if (e.closeState === 4 && !(mem && mem.length)) { e.closeFocus = f; return; }
    e.closeState = 1; e.closeFocus = f; const noClose = e.noClose;
    this._request(e, 'close', { focus: f, radius: R, members: mem, named: e.named }).then((res) => {
      if (!res) { e.closeState = 4; return; }
      if (res.none) e.noClose = true;
      e.closeState = res.none && !e.members ? 4 : 0;
      if (res.empty) { if (res.static) e.closeStatic = true; this._dropClose(e, true); this._hide(e, null); return; }
      this._hide(e, res.hide);
      const m = new THREE.Mesh(geometryFromPack(res.pack), this.material); m.castShadow = m.receiveShadow = true; m.customDepthMaterial = surfaceDepthMaterial(); this._place(m, e); m.name = 'mon close:' + e.site.id;
      if (e.close) { this.group.remove(e.close); e.close.geometry.dispose(); }
      e.close = m; e.closeStatic = !!res.static; this.group.add(m);
      const yawW = (y) => { const fx = Math.sin(y), fz = Math.cos(y); return Math.atan2(fx * e.cos - fz * e.sin, fx * e.sin + fz * e.cos); };
      const P = (p) => { const v = this.toWorld(e, p); return [v.x, v.y, v.z]; }, D = (v) => [v[0] * e.cos - v[2] * e.sin, v[1], v[0] * e.sin + v[2] * e.cos];
      const spots = (res.spots || []).map((s, i) => { const w = P([s.x, s.y, s.z]); return { ...s, x: w[0], y: w[1], z: w[2], yaw: yawW(s.yaw || 0), hand: s.hand ? P(s.hand) : undefined, id: s.id ?? (0x40000000 + (e.site.x & 4095) * 4096 + i) }; });
      const fx = (res.fx || []).map((s) => { const w = P([s.x, s.y, s.z]); return { ...s, x: w[0], y: w[1], z: w[2], dir: s.dir ? D(s.dir) : undefined }; });
      if (this.app.local) this.app.local.set('mon:' + e.site.id, { spots, fx, lamps: (res.lamps || []).map(P) });
    });
  }
  // Draw the near mesh without the triangle ranges of the members that the close layer has redrawn.
  _hide(e, idx) {
    if (!e.near) return; const g = e.near.geometry; g.clearGroups();
    if (!idx || !idx.length || !e.members) { g.addGroup(0, e.nearCount, 0); e.hidden = null; return; }
    const rs = idx.map((i) => e.members[i]).filter(Boolean).sort((a, b) => a.start - b.start); let at = 0;
    for (const r of rs) { if (r.start > at) g.addGroup(at, r.start - at, 0); at = Math.max(at, r.start + r.count); }
    if (at < e.nearCount) g.addGroup(at, e.nearCount - at, 0); e.hidden = idx;
  }
  _dropClose(e, keepFocus) {
    if (e.close) { this.group.remove(e.close); e.close.geometry.dispose(); e.close = null; }
    if (!keepFocus) this._hide(e, null);
    if (!keepFocus) e.closeFocus = null;
    if (this.app.local) this.app.local.set('mon:' + e.site.id, null);
  }
  // Run fn(anchors, info) once the site's builder has reported (immediately if it already has).
  whenReady(id, fn) { if (this.anchors[id]) fn(this.anchors[id], this.info[id] || {}); else { if (!this.waiting.has(id)) this.waiting.set(id, []); this.waiting.get(id).push(fn); } }
  busy() { return this.pending > 0; }
  update() {
    const cam = this.app.camera.position, now = performance.now();
    for (const e of this.sites.values()) {
      if (e.farState !== 2 && e.farState !== 3) continue;
      const d = Math.max(0, Math.hypot(cam.x - e.site.x, cam.z - e.site.z) - e.radius), nearD = 620 + e.radius * 0.8;
      const alt = cam.y - e.site.y, cast = d < this.app.shadows.maxFar + 60; if (e.far) e.far.castShadow = cast; if (e.near) e.near.castShadow = cast;
      const want = d < nearD && alt < 1500 + e.radius;
      if (want) e.last = now;
      if (want && e.nearState === 0 && e.farState === 2) {
        e.nearState = 1;
        this._request(e, 'near').then((res) => {
          if (!res) { e.nearState = 3; return; }
          const m = new THREE.Mesh(geometryFromPack(res.pack), [this.material]); m.castShadow = m.receiveShadow = true; m.customDepthMaterial = surfaceDepthMaterial(); this._place(m, e); m.name = 'mon near:' + e.site.id;
          m.geometry.addGroup(0, res.pack.idx.length, 0); e.nearCount = res.pack.idx.length;
          e.members = res.members && res.members.length ? res.members : null; e.hidden = null;
          if (e.members) { e.memP = e.members.map((mb) => { if (mb.k !== 'col') return null; const q = mb.m, a = mb.a; return [q[0] * a[0] + q[1] * a[1] + q[2] * a[2] + q[3], q[4] * a[0] + q[5] * a[1] + q[6] * a[2] + q[7], q[8] * a[0] + q[9] * a[1] + q[10] * a[2] + q[11]]; }); e.named = null; e.members.forEach((mb, i) => { if (mb.k === 'named') (e.named || (e.named = {}))[mb.id] = i; }); }
          e.near = m; e.nearState = 2; this.group.add(m); if (e.far) e.far.visible = false;
          m.geometry.computeBoundingBox(); e.top = e.site.y + m.geometry.boundingBox.max.y;
          if (res.statues && res.statues.length) {                       // statues: a massing now, finer ones as the visitor comes near
            e.statues = res.statues; e.stW = res.statues.map((st) => this.toWorld(e, [st.m[3], st.m[7] + st.h * 0.5, st.m[11]]));
            if (res.stFar && res.stFar.nv) { e.st2 = this._stMesh(e, res.stFar, false); }
          }
        });
      } else if (!want && e.nearState === 2 && now - e.last > 6000 && d > nearD * 1.5) {
        this._dropClose(e); this.group.remove(e.near); e.near.geometry.dispose(); e.near = null; e.nearState = 0; if (e.far) e.far.visible = true;
        this._stDrop(e, 'st0'); this._stDrop(e, 'st1'); this._stDrop(e, 'st2'); e.statues = null; e.st0Set = ''; e.st0Has = null;
      }
      this._close(e, cam, d, alt); if (e.nearState === 2) this._statues(e, cam, d);
    }
  }
}
