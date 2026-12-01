// Animals with no master in sight: street dogs that trot along the house fronts, sniff, sit, scratch and sleep in
// the way; a donkey left tethered with its nosebag; in the morning a small flock of sheep and goats driven to
// market behind a man. They live on the street graph of street.js (read only) round the visitor, like the walkers.
//   beasts.roam.on = false switches them off; beasts.roam.max = { dog, donkey, flock } sets how many.
import { TILE } from '../../world/plan.js';

import { makeLook } from '../looks.js';
import { RNG } from '../../core/util.js';

const rnd = (a, b) => a + (b - a) * Math.random(), P = [0, 0], rng = new RNG(0x51a7e);
// A point of a street: s metres along edge e in the direction of travel dir, lane metres to the right of travel.
function edgePoint(nav, e, s, dir, lane, out) { const A = nav.nodes[e.a], t = dir > 0 ? s : e.len - s; out[0] = A.x + e.dx * t - e.dz * dir * lane; out[1] = A.z + e.dz * t + e.dx * dir * lane; return out; }
// At the end of its street a wanderer takes another, rather straight on and rather the wider one.
function nextEdge(nav, w) {
  const end = w.dir > 0 ? w.e.b : w.e.a, opts = nav.nodes[end].e.filter((i) => i !== w.ei); if (!opts.length) { w.dir = -w.dir; w.s = 0; return; }
  const hx = w.e.dx * w.dir, hz = w.e.dz * w.dir; let tot = 0;
  const wt = opts.map((i) => { const e = nav.edges[i], d = e.a === end ? 1 : -1, v = (0.35 + Math.max(0, e.dx * d * hx + e.dz * d * hz) * 1.6) * (e.cls <= 1 ? 1.5 : e.cls === 2 ? 1 : 0.55); tot += v; return v; });
  let pick = Math.random() * tot, k = 0; while (k < opts.length - 1 && (pick -= wt[k]) > 0) k++;
  const ni = opts[k], ne = nav.edges[ni]; w.dir = ne.a === end ? 1 : -1; w.e = ne; w.ei = ni; w.s = 0; w.lane = Math.max(0.3, Math.min(w.lane, Math.max(0.35, ne.w - 1.0)));
}
export class Roam {
  constructor(app, beasts) { this.app = app; this.beasts = beasts; this.list = []; this.clock = 1; this.on = true; this.max = { dog: 2, donkey: 2, flock: 1 }; }      // dog: chained guard dogs only (the dogs that wander belong to street life)
  count(kind) { let n = 0; for (const r of this.list) if (r.kind === kind) n++; return n; }
  drop(r) { for (const b of r.all) this.beasts.remove(b); if (r.man && !r.man.dead && this.app.street) this.app.street.remove(r.man); r.dead = true; }
  spawn(kind, st, ei, s) {
    const B = this.beasts, e = st.nav.edges[ei], dir = Math.random() < 0.5 ? 1 : -1, lane = Math.max(0.3, e.w - rnd(0.35, 0.7)), r = { kind, e, ei, dir, s, lane, all: [], timer: rnd(3, 12), speed: 0, go: false };
    edgePoint(st.nav, e, s, dir, lane, P); const yaw = Math.atan2(e.dx * dir, e.dz * dir);
    if (kind === 'dog') { const b = B.spawn(P[0], P[1], yaw + Math.PI / 2 * dir, 'mastiff', {}); if (!b) return; B.dress(b, ['collar']); r.chained = true; r.all.push(b); }
    else if (kind === 'donkey') { const feed = Math.random() < 0.6, b = B.spawn(P[0], P[1], yaw + (Math.random() < 0.5 ? 0 : Math.PI), Math.random() < 0.7 ? 'donkey' : 'mule', feed ? { tack: ['halter', 'nosebag'] } : { load: Math.floor(rnd(0, 3)) }); if (!b) return; if (feed) b.mind.fodder = 2; r.chained = true; r.all.push(b); }
    else {                                                          // a flock and its drover (an ordinary walker, slowed to the pace of sheep)
      const man = st.spawnActor(P[0], P[1], yaw, makeLook(rng, 'worker'), st.ground); if (!man) return; r.man = man; r.slots = []; r.lane = Math.min(lane, e.w * 0.5);
      man.who = { name: '', role: 'A drover from the country', doing: 'driving sheep and goats to the morning market' };
      man.script = (w, dt) => {                                       // the drover keeps to his street at the pace of his sheep
        const g = w.g, A = st.nav.nodes[r.e.a], t = (g.x - A.x) * r.e.dx + (g.z - A.z) * r.e.dz; r.s = r.dir > 0 ? t : r.e.len - t;
        if (r.s > r.e.len - 1.2) nextEdge(st.nav, r);
        edgePoint(st.nav, r.e, Math.min(r.e.len, r.s + 2.4), r.dir, r.lane, P); g.step(dt, 0.8, Math.atan2(P[0] - g.x, P[1] - g.z));
      };
      for (let i = 0, n = Math.floor(rnd(5, 9)); i < n; i++) { const back = rnd(1.4, 4.2), side = rnd(-0.9, 0.9), b = B.spawn(man.g.x - Math.sin(man.g.yaw) * back + Math.cos(man.g.yaw) * side, man.g.z - Math.cos(man.g.yaw) * back - Math.sin(man.g.yaw) * side, man.g.yaw, Math.random() < 0.7 ? 'sheep' : 'goat', {}); if (!b) break; b.wide = 0.4; r.all.push(b); r.slots.push([back, side, rnd(0, 9)]); }
      if (!r.all.length) { st.remove(man); return; }
    }
    this.list.push(r);
  }
  update(dt) {
    const app = this.app, st = app.street; if (!st || !st.nav || !app.controls) return;
    const cam = app.camera.position, F = st.focus, far = !this.on || app.controls.altitude() > 320, h = app.clock.hour, day = h > 5.5 && h < 19.5;
    for (const r of this.list) { const g = r.all[0].g; if (far || (g.x - F.x) ** 2 + (g.z - F.z) ** 2 > 190 * 190 || (r.man && r.man.dead)) this.drop(r); }
    if (this.list.some((r) => r.dead)) this.list = this.list.filter((r) => !r.dead);
    if (far) return;
    if ((this.clock -= dt) < 0) {                                   // now and then, one more where the visitor is
      this.clock = 0.7; const want = [['dog', this.max.dog], ['donkey', day ? this.max.donkey : 0], ['flock', h > 5.5 && h < 11.5 ? this.max.flock : 0]].find(([k, n]) => this.count(k) < n);
      if (want) { const ti = Math.floor(F.x / TILE), tj = Math.floor(F.z / TILE), cand = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = st.nav.tiles.get((ti + i + 512) * 1024 + tj + j + 512); if (a) for (const e of a) cand.push(e); }
        if (cand.length) { const ei = cand[Math.floor(Math.random() * cand.length)], e = st.nav.edges[ei], A = st.nav.nodes[e.a], s = Math.random() * e.len, x = A.x + e.dx * s, z = A.z + e.dz * s, d2 = (x - F.x) ** 2 + (z - F.z) ** 2, c2 = (x - cam.x) ** 2 + (z - cam.z) ** 2;
          if (d2 < 150 * 150 && c2 > 14 * 14 && e.cls <= 3 && (want[0] !== 'flock' || e.w > 1.6)) this.spawn(want[0], st, ei, s); } }
    }
    for (const r of this.list) {
      if (r.slots) {                                                // the flock keeps behind its drover, bunching and straggling
        const m = r.man.g, fx = Math.sin(m.yaw), fz = Math.cos(m.yaw);
        const room = Math.max(0.2, r.e.w - 0.35), ln = r.lane || 0;      // keep them between the house fronts
        r.all.forEach((b, i) => { const sl = r.slots[i], g = b.g, w = Math.sin(g.t * 0.3 + sl[2]) * 0.5, sd = Math.max(ln - room, Math.min(ln + room, sl[1])), tx = m.x - fx * (sl[0] + w) + fz * sd, tz = m.z - fz * (sl[0] + w) - fx * sd, dx = tx - g.x, dz = tz - g.z, d = Math.sqrt(dx * dx + dz * dz);
          g.step(dt, d > 0.3 ? Math.min(2.4, m.v + (d - 0.3) * 1.3) : 0, d > 0.25 ? Math.atan2(dx, dz) : m.yaw, 3); if (b.mind) b.mind.fodder = 0; });
        continue;
      }
      const b = r.all[0], g = b.g; if (r.chained) { g.step(dt, 0, g.yaw); continue; }
      if ((r.timer -= dt) < 0) {                                    // a dog's day: a stretch along the wall, nose down or at a trot, then a stop
        r.go = !r.go; r.timer = r.go ? rnd(5, 25) : rnd(6, 40); r.speed = r.go ? (Math.random() < 0.5 ? rnd(0.6, 0.85) : rnd(1.3, 2.4)) : 0;
        if (r.go) { if (Math.random() < 0.3) r.dir = -r.dir; if (r.speed < 0.9) b.mind.set('sniff', 1e9); r.lane = Math.max(0.3, r.e.w - rnd(0.3, 0.9)); }
      }
      const A = st.nav.nodes[r.e.a], t = (g.x - A.x) * r.e.dx + (g.z - A.z) * r.e.dz; r.s = r.dir > 0 ? t : r.e.len - t;
      if (r.go && r.s > r.e.len - 1) nextEdge(st.nav, r);
      edgePoint(st.nav, r.e, Math.min(r.e.len, r.s + 2), r.dir, r.lane, P);
      g.step(dt, r.speed, r.go ? Math.atan2(P[0] - g.x, P[1] - g.z) : g.yaw, 2.5);
    }
  }
}
