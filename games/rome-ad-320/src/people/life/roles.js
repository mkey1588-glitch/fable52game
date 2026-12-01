// People who stay where they are: the keeper behind the counter, the craftsman at his work, the watcher at
// the window, the sitters, the idler against the wall, the beggar, the children at their game. Each role gives a
// cast, the words for what they do, and what they do each frame they are in sight (`each`).
import { trade } from './trades.js';
import { CAST, pick } from './folk.js';

const KEEP = { bread: 'baker', smith: 'smith', bronze: 'smith', fuller: 'fuller', dyer: 'fuller', fish: 'woman' };      // dress of the trade, where there is one
const IDLE = ['serve', 'serve', 'tally', 'scrub', 'arms', 'call'];
// Look at whoever is passing in front (within r metres), now and then.
function watch(st, w, dt, r, every) {
  if ((w.watchT -= dt) > 0 || w.glT > 0) return; w.watchT = every * (0.6 + st.rnd()); const g = w.g, fx = Math.sin(g.yaw), fz = Math.cos(g.yaw); let best = null, bd = r * r;
  for (const o of st.walkers) { if (!o.vis || o.posted || o === w) continue; const dx = o.g.x - g.x, dz = o.g.z - g.z, d = dx * dx + dz * dz; if (d < bd && dx * fx + dz * fz > -0.5 && o.g.v > 0.3) { bd = d; best = o; } }
  if (best) st.glance(w, best, every * 0.9);
}
function keeper(st, w, dt) {                               // behind a counter or a stall
  const c = w.serving, p = w.place;
  if (c && !c.dead && c.step) {
    const cp = c.step.pose; w.serveT += dt; w.face = Math.atan2(c.g.x - w.g.x, c.g.z - w.g.z); if (!w.glT) st.glance(w, c, 2);
    st.setAct(w, cp === 'give' ? 'take' : cp === 'take' ? 'give' : w.serveT > 0.9 ? 'talk' : 'serve', w.opt); return;
  }
  if (c) w.serving = null; w.face = p.yaw; watch(st, w, dt, 6, 5);
  if ((w.idleT -= dt) < 0) { w.idleT = 5 + st.rnd() * 9; const a = IDLE[Math.floor(st.rnd() * IDLE.length)]; st.setAct(w, a, w.opt); if (a === 'call') { w.idleT = 2.6; st.sound('call', [w.g.x, w.g.y + 1.5, w.g.z]); } }
}
function craftsman(st, w, dt) {                            // at the work of the spot, with a breather now and then
  if ((w.idleT -= dt) < 0) { w.rest = !w.rest; w.idleT = w.rest ? 3 + st.rnd() * 4 : 18 + st.rnd() * 30; st.setAct(w, w.rest ? (st.rnd() < 0.5 ? 'hips' : 'arms') : w.place.s.act || 'serve', w.opt); }
  if (w.rest) watch(st, w, dt, 7, 3); if (w.cue === 'strike') { w.cue = null; st.sound(w.place.s.act === 'hammer' ? 'clang' : 'knock', w.opt.hand || [w.g.x, w.g.y + 1, w.g.z]); }
}
function watcher(st, w, dt) {                              // at a window or on a balcony: following the street below
  watch(st, w, dt, 16, 3.2);
  if ((w.idleT -= dt) < 0) { w.idleT = 20 + st.rnd() * 50; if (st.rnd() < 0.5) { st.setAct(w, 'call', w.opt); w.idleT = 2.5; st.sound(st.rnd() < 0.6 ? 'call' : 'sing', [w.g.x, w.g.y + 1.5, w.g.z]); } else st.setAct(w, w.pose0, w.opt); }
}
function idler(st, w, dt) { watch(st, w, dt, 8, 4); if ((w.idleT -= dt) < 0) { w.idleT = 8 + st.rnd() * 14; st.setAct(w, st.rnd() < 0.5 ? w.pose0 : st.rnd() < 0.5 ? 'hips' : 'arms', w.opt); } }
function beggar(st, w, dt) {
  if (w.thanks > 0) { w.thanks -= dt; st.setAct(w, 'talk', w.opt); return; }
  st.setAct(w, 'beg', w.opt); watch(st, w, dt, 5, 2.5); if ((w.idleT -= dt) < 0) { w.idleT = 9 + st.rnd() * 12; st.sound('call', [w.g.x, w.g.y + 0.9, w.g.z]); }
}

// role -> what to make of a place p at hour h. Returns { cast, doing, pose, each, sit, inside } or null.
export function roleFor(st, role, p) {
  const s = p.s, r = st.rng;
  if (role === 'vendor') { const T = trade(s.trade || 'greens'), stall = p.t === 'stall'; return { cast: { kind: KEEP[T.key] || r.pick(['man', 'woman', 'worker', 'man', 'elder']), rank: 1, role: stall ? 'street seller' : T.role }, doing: T.work + (stall ? ' from a stall' : ''), pose: 'serve', each: keeper, inside: !!s.inside }; }
  if (role === 'work') { const T = trade(s.trade || 'smith'); return { cast: { kind: KEEP[T.key] || r.pick(['worker', 'worker', 'slave', 'man']), rank: r.chance(0.3) ? 0 : 1, role: T.role }, doing: T.work, pose: s.act || 'serve', each: craftsman, inside: !!s.inside }; }
  if (role === 'window') { const b = p.t === 'balcony'; return { cast: pick(r, CAST.window, (c) => c[0]), doing: b ? 'leaning on the balcony rail, watching the street' : 'looking down into the street from the window', pose: 'lean', each: watcher, inside: !b }; }
  if (role === 'sit') return { cast: pick(r, CAST.sit, (c) => c[0]), doing: 'sitting ' + (p.t === 'bench' ? 'on the bench' : 'on the step') + ' in the shade, watching who goes by', pose: 'rest', each: idler, sit: p.y + (s.seat ?? (p.t === 'bench' ? 0.45 : 0.24)) };
  if (role === 'lean') return { cast: pick(r, CAST.lean, (c) => c[0]), doing: 'leaning against the wall, waiting for something to turn up', pose: 'arms', each: idler };
  if (role === 'beg') return { cast: pick(r, CAST.beg, (c) => c[0]), doing: 'begging at the corner, a bowl on the ground in front', pose: 'beg', each: beggar, sit: p.y + (s.seat ?? 0.1), bowl: true };
  if (role === 'table') return { cast: pick(r, CAST.eat, (c) => c[0]), doing: 'sitting over a cup of wine at the table outside the bar', pose: 'drink', each: idler, sit: s.seat !== undefined ? p.y + s.seat : undefined };
  if (role === 'door') { const sw = r.chance(0.5); return { cast: { kind: 'woman', rank: 1, role: 'woman of the house' }, doing: sw ? 'sweeping the doorstep' : 'standing in the doorway, looking up the street', pose: sw ? 'sweep' : 'arms', each: idler }; }
  return null;
}
