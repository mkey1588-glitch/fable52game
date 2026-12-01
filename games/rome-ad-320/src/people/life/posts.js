// Staffing the places round the visitor: who stands, sits and works where, by the hour. A few places are
// looked at every frame; a post is made where the visitor cannot watch it appear (or when its place has only
// just come into range) and taken away again out of sight.
import { hash2i } from '../../core/util.js';
import { open } from './trades.js';
import { makePerson } from './folk.js';
import { setPlan } from './mind.js';
import { nearestEdge, edgeXZ } from './nav.js';
import { roleFor } from './roles.js';
import { sendOff } from './rain.js';

const _h = [0, 0, 0], _p = [0, 0];
const slot = (p, st, T) => hash2i(p.key, Math.floor(st.time / T + p.h * 7), 5) / 4294967296;      // a share that changes as time goes by

export class Posts {
  constructor(st) { this.st = st; this.count = 0; this.cur = 0; this.rs = 60; st.places.onDrop = (p) => { if (p.post) this.dismiss(p); }; }
  update(dt) {
    const st = this.st, all = st.places.all, n = all.length; if (!n || st.max < 1) return;
    const h = st.app.clock.hour, budget = st.max * 0.36 * Math.max(0.25, Math.min(1, st.activity(h) * 1.6));
    for (let i = 0, m = Math.min(n, st.fresh ? 400 : 50); i < m; i++) this.look(all[this.cur = (this.cur + 1) % n], h);
    if (this.count > budget) this.rs = Math.max(48, this.rs - dt * 8); else if (this.count < budget * 0.85) this.rs = Math.min(74, this.rs + dt * 5);
  }
  // Who, if anyone, belongs at this place at this hour.
  wants(p, h) {
    const st = this.st, s = p.s, day = h > 6.2 && h < 19.3, dry = st.shelter < 0.5;
    switch (p.t) {
      case 'vendor': return open(s.trade, h, p.key) && p.h < 0.92 ? 'vendor' : null;
      case 'stall': return day && p.h < 0.85 ? 'vendor' : null;
      case 'work': return open(s.trade || 'smith', h, p.key) && p.h < 0.86 ? 'work' : null;
      case 'window': return (day ? slot(p, st, 120) < 0.11 : h > 19 && h < 22.5 && slot(p, st, 120) < 0.05) ? 'window' : null;
      case 'balcony': return day && dry && slot(p, st, 150) < 0.2 ? 'window' : null;
      case 'bench': return day && dry && slot(p, st, 300) < 0.3 ? 'sit' : null;
      case 'sit': return day && dry && slot(p, st, 240) < 0.16 ? 'sit' : null;
      case 'lean': return h > 7 && h < 21 && dry && slot(p, st, 200) < 0.3 ? 'lean' : null;
      case 'beg': return day && p.h < 0.75 ? 'beg' : null;
      case 'play': return h > 7.5 && h < 18.8 && dry && slot(p, st, 400) < 0.6 ? 'play' : null;
      case 'table': return (h > 10 || h < 0.5) && slot(p, st, 300) < 0.5 ? 'table' : null;
      case 'door': return day && dry && slot(p, st, 180) < 0.07 ? 'door' : null;
      default: return null;
    }
  }
  look(p, h) {
    const st = this.st, w = p.post; if (w && w.dead) { p.post = null; if (p.who === w) p.who = null; this.count--; }
    const d = Math.hypot(p.x - st.eye[0], p.z - st.eye[1]), role = d < this.rs + (p.post ? 12 : 0) ? this.wants(p, h) : null;
    if (p.post) {
      if (role) return; const v = p.post;
      if (!v.vis) this.dismiss(p);
      else if (st.shelter > 0.5 && !v.inside && v.role !== 'beg' && v.role !== 'vendor' && v.role !== 'window') { this.count--; for (const m of v.kid ? v.kid.m : [v]) if (!m.dead) sendOff(st, m, v.kid ? 'running home out of the rain' : 'getting in out of the rain'); }
      return;
    }
    if (!role || p.who || p.line.length) return;
    if (d < 38 && st.time - p.born > 3 && !st.fresh && st.sees(p.x, p.y + 1.2, p.z)) return;     // close by, only where the visitor is not looking
    if (role === 'play') st.kids.start(p); else this.staff(p, role);
  }
  staff(p, role) {
    const st = this.st, R = roleFor(st, role, p); if (!R) return null; const w = st.make(makePerson(st.rng, R.cast), p.x, p.z, p.yaw); if (!w) return null;
    w.posted = true; w.role = role; w.place = p; p.post = w; if (!R.inside) p.who = w; w.inside = !!R.inside; w.gy = p.y; w.face = p.yaw; w.who.doing = R.doing; w.pose0 = R.pose;
    w.opt = { hand: p.s.hand || null, target: p.s.hand || (p.pair && p.pair.s.hand) || null }; w.idleT = st.rnd() * 6; w.watchT = st.rnd() * 3; w.serving = null; w.serveT = 0; w.thanks = 0; w.giver = null;
    if (R.inside) {                                        // seen from the street in front, not through the wall
      const e = nearestEdge(st.nav, p.x, p.z, 14, _h); let lx = p.x + Math.sin(p.yaw) * 1.7, lz = p.z + Math.cos(p.yaw) * 1.7;
      if (e >= 0) { const E = st.nav.edges[e], m = Math.max(0, Math.abs(_h[1]) - 2.2); edgeXZ(st.nav, E, _h[0], Math.sign(_h[1]) * m, _p); lx = _p[0]; lz = _p[1]; }
      w.lp = [lx, p.y + 1.3, lz];
    }
    if (R.bowl) { const b = st.things.make('bowl'); if (b) { st.things.put(b, p.x + Math.sin(p.yaw) * 0.42, p.y, p.z + Math.cos(p.yaw) * 0.42, 0); w.own = b; } }
    st.jump(w, p.x, p.z, p.yaw);
    setPlan(st, w, [R.sit !== undefined ? { k: 'sit', t: 1e9, seat: R.sit, back: 0.15, pose: R.pose, hand: w.opt.hand, target: w.opt.target, each: R.each } : { k: 'stand', t: 1e9, yaw: p.yaw, pose: R.pose, hand: w.opt.hand, target: w.opt.target, each: R.each }]);
    this.count++; return w;
  }
  dismiss(p) { const w = p.post, st = this.st; p.post = null; if (p.who === w) p.who = null; if (!w) return; this.count--; for (const m of w.kid ? w.kid.m : [w]) if (!m.dead) st.remove(m); }
}
