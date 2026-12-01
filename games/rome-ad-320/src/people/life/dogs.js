// Dogs of the street: they trot through on business of their own, stop to nose at a doorway, and go on.
// The animals come from app.beasts ('dog'); where that kind does not exist yet there are simply none.
import { wayTo } from './way.js';
import { exitPoint, streetPoint } from './zone.js';

const _v = [0, 0];
export class Dogs {
  constructor(st) { this.st = st; this.list = []; this.none = false; this.wait = 3; }
  spawn(x, z) {
    const st = this.st, beasts = st.app.beasts; if (this.none || !beasts) return null; let b = null;
    try { b = beasts.spawn(x, z, st.rnd() * 6.283, 'dog', {}); } catch (e) { b = null; }
    if (!b) { this.none = true; return null; }
    b.rad = 0.22; b.wide = 0.5; b.who = null;
    const d = { b, g: b.g, path: [], pk: 0, q: st.rnd(), hand: st.rnd() < 0.5 ? 1 : -1, road: st.rnd() < 0.5, id: st.rng.int(1, 1e6), ei: 0, v0: 1.9 + st.rnd() * 0.8, sniff: 4 + st.rnd() * 10, pause: 0, legs: 0 };
    this.route(d, true); this.list.push(d); return d;
  }
  route(d, first) {
    const st = this.st, g = d.g; if (first && streetPoint(st, _v, true) >= 0) wayTo(st, d, _v[0], _v[1]); else { exitPoint(st, g.x, g.z, st.eye[0], st.eye[1], _v); wayTo(st, d, _v[0], _v[1]); d.legs++; }
    d.pk = 0;
  }
  update(dt) {
    const st = this.st, L = this.list;
    if ((this.wait -= dt) < 0 && !this.none) { this.wait = 6 + st.rnd() * 10; if (L.length < (st.district === 'domus' ? 1 : 3) && st.activity(st.app.clock.hour) > 0.1 && streetPoint(st, _v, false) >= 0 && st.unseen(_v[0], _v[1])) this.spawn(_v[0], _v[1]); }
    for (let i = L.length - 1; i >= 0; i--) {
      const d = L[i], g = d.g, P = d.path, far = Math.hypot(g.x - st.focus.x, g.z - st.focus.z);
      if (far > 190 || ((d.legs > 1 || far > 130) && !st.sees(g.x, g.y + 0.4, g.z))) { st.app.beasts.remove(d.b); L.splice(i, 1); continue; }
      st.bodies.add(d.b);
      if (d.pause > 0) { d.pause -= dt; g.step(dt, 0, g.yaw); g.headK = 0.5; continue; }             // nose down at something
      g.headK = 0; if ((d.sniff -= dt) < 0) { d.sniff = 6 + st.rnd() * 14; d.pause = 1.5 + st.rnd() * 3; if (st.rnd() < 0.25) st.sound('bark', [g.x, g.y + 0.4, g.z]); continue; }
      if (d.pk >= P.length) { this.route(d, false); continue; }
      const dx = P[d.pk] - g.x, dz = P[d.pk + 1] - g.z, dist = Math.hypot(dx, dz); if (dist < 0.7) { d.pk += 3; continue; }
      let v = d.v0; const fx = dx / dist, fz = dz / dist;                                              // give way to legs in front
      for (const w of st.walkers) { if (!w.vis) continue; const ox = w.g.x - g.x, oz = w.g.z - g.z, al = ox * fx + oz * fz; if (al > 0 && al < 1.1 && Math.abs(ox * fz - oz * fx) < 0.4) { v = 0.3; break; } }
      g.step(dt, v, Math.atan2(dx, dz));
    }
  }
}
