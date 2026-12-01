// Pigeons: flocks at home on open ground, along roof ridges and on the perches the buildings list. Where the
// flocks are is fixed by the place itself (a hash of the 30 m cell), so the same square always has its birds.
import { hash2 } from '../core/util.js';
import { PIGEON } from './birds.js';
import { ridgeOf } from './heights_src.js';
import { settled, takeOff, inAir } from './pigeon_fly.js';

const CELL = 30, RANGE = 115, MAXB = 150;

export class Pigeons {
  constructor(birds) { this.B = birds; this.fx = birds.fx; this.flocks = new Map(); this.n = 0; this.cur = 0; this.version = -1; this.frame = 0; this.speed = 0; this.px = 0; this.pz = 0;
    const n = Math.ceil(RANGE / CELL); this.order = [];                       // cells around the visitor, nearest first
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) this.order.push([i, j]);
    this.order.sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1]));
  }
  // Try the candidate home of one cell: open ground with room around it, or the ridge of the house that stands there.
  consider(app, ci, cj) {
    const key = (ci + 8192) * 16384 + cj + 8192, H = this.fx.heights; if (this.flocks.has(key)) return;
    const h = hash2(ci, cj, 4711); if (h > 0.34) return;
    const x = (ci + 0.2 + 0.6 * hash2(ci, cj, 31)) * CELL, z = (cj + 0.2 + 0.6 * hash2(ci, cj, 57)) * CELL;
    const top = H.top(x, z); if (top !== top) return;                        // not surveyed yet
    const gy = app.world.groundY(x, z), n0 = 3 + Math.floor(hash2(ci, cj, 77) * 6);
    if (top - gy < 0.7) {                                                     // open ground: how much room?
      if (app.riverDist && app.riverDist(x, z) < 8) return;                   // the river and its edge
      let clear = 2;
      for (; clear <= 14; clear += 2) { let ok = true; for (let a = 0; a < 8 && ok; a++) { const t = H.top(x + Math.cos(a * 0.785) * clear, z + Math.sin(a * 0.785) * clear); ok = t === t && t - gy < 1.0; } if (!ok) break; }
      if ((clear -= 2) < 4) return;
      this.add(key, { kind: 0, hx: x, hy: gy, hz: z, clear, rad: Math.min(clear - 1, 2.5 + n0 * 0.3), n: clear >= 10 ? n0 + 7 : n0 });
    } else if (h < 0.2 && app.plan && app.plan.lotAt) {
      const lot = app.plan.lotAt(x, z), r = lot && ridgeOf(lot); if (!r || Math.hypot(r[2] - r[0], r[3] - r[1]) < 3) return;
      this.add(key, { kind: 1, hx: (r[0] + r[2]) / 2, hy: r[4], hz: (r[1] + r[3]) / 2, ridge: r, clear: 14, rad: 0, n: Math.min(n0, 6) });
    }
  }
  add(key, f) {
    const B = this.B, H = this.fx.heights; f.key = key; f.birds = []; f.state = 0; f.t = 0; f.dmin = 99; f.tame = 0; f.rest = 30 + Math.random() * 60; f.leave = false;
    let hi = f.hy;                                                            // the highest thing within reach of its wheel
    for (let dz = -22; dz <= 22; dz += 2) for (let dx = -22; dx <= 22; dx += 2) { if (dx * dx + dz * dz > 500) continue; const t = H.top(f.hx + dx, f.hz + dz); if (t > hi) hi = t; }
    f.R = 11 + 7 * Math.random(); f.yTop = hi + 3; f.yLoop = hi + 5 + 5 * Math.random(); f.rA = Math.max(1.5, Math.min(6, f.clear - 2.5));
    for (let k = 0; k < f.n && this.n < MAXB; k++) {
      let x = f.hx, y = f.hy, z = f.hz;
      if (f.kind === 0) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * f.rad; x += Math.cos(a) * r; z += Math.sin(a) * r; y = this.fx.app.world.groundY(x, z); }
      else if (f.kind === 1) { const u = (k + 0.5 + 0.5 * (Math.random() - 0.5)) / f.n, r = f.ridge; x = r[0] + (r[2] - r[0]) * u; z = r[1] + (r[3] - r[1]) * u; y = r[4] + 0.03; }
      else { const p = f.pts[k]; x = p[0]; y = p[1]; z = p[2]; }
      const i = B.spawn(PIGEON, x, y, z); if (i < 0) break;
      B.tx[i] = x; B.ty[i] = y; B.tz[i] = z; B.t[i] = Math.random() * 4; f.birds.push(i); this.n++;
    }
    if (f.birds.length) this.flocks.set(key, f);
  }
  drop(f) { for (const i of f.birds) { this.B.remove(i); this.n--; } this.flocks.delete(f.key); }
  clear() { for (const f of [...this.flocks.values()]) this.drop(f); this.version = -1; }
  // Perches listed by the buildings near by: clusters of them become flocks.
  perches(local) {
    this.version = local.version;
    for (const f of this.flocks.values()) if (f.kind === 2) f.seen = false;
    const used = new Set();
    local.fx.forEach((p, i) => {
      if (!p || p.k !== 'perch' || used.has(i)) return;
      const key = 'p' + Math.round(p.x * 10) + ',' + Math.round(p.z * 10), pts = [];
      local.fx.forEach((q, j) => { if (q && q.k === 'perch' && !used.has(j) && pts.length < 8 && Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) < 10) { used.add(j); pts.push([q.x, q.y, q.z]); } });
      const f = this.flocks.get(key); if (f) { f.seen = true; return; }
      if (hash2(Math.round(p.x * 10), Math.round(p.z * 10), 9) < 0.75) this.add(key, { kind: 2, hx: p.x, hy: p.y, hz: p.z, pts, clear: 6, rad: 0, n: pts.length, seen: true });   // some stay empty
    });
    for (const f of [...this.flocks.values()]) if (f.kind === 2 && !f.seen) this.drop(f);
  }
  scare(x, y, z, r) { for (const f of this.flocks.values()) if (f.state === 0 && Math.hypot(f.hx - x, f.hz - z) < r + f.rad + 1 && Math.abs(f.hy - y) < r + 6) takeOff(this.B, f, x, z); }
  update(dt, app, day, dry) {
    const c = this.fx.cam, present = day > 0.5 && dry > 0.5, low = app.controls.altitude() < 260;
    this.speed = Math.hypot(c.x - this.px, c.z - this.pz) / Math.max(dt, 1e-3); this.px = c.x; this.pz = c.z; this.frame++;
    if (app.local && app.local.version !== this.version) this.perches(app.local);
    if (present && low && this.n < MAXB) {                                    // look at one more cell around the visitor
      const o = this.order[this.cur++ % this.order.length], ci = Math.floor(c.x / CELL) + o[0], cj = Math.floor(c.z / CELL) + o[1];
      if (Math.hypot((ci + 0.5) * CELL - c.x, (cj + 0.5) * CELL - c.z) < RANGE) this.consider(app, ci, cj);
    }
    for (const f of this.flocks.values()) {
      const d = Math.hypot(f.hx - c.x, f.hz - c.z);
      if (f.kind !== 2 && (d > RANGE + 40 || !low)) { this.drop(f); continue; }
      if (!present && !f.leave) { f.leave = true; if (f.state === 0) takeOff(this.B, f, c.x, c.z); }
      if (f.state === 0) settled(this, f, dt, app, d); else if (inAir(this, f, dt, app)) this.drop(f);
    }
  }
}
