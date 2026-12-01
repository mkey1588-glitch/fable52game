// Dealing with others (1): greet, wave, beckon, point, shrug, bow, clasp, embrace, give, receive.
// Partners (ctx.other) started on the same frame meet in the middle: both aim at the same point between them.
import { define, family } from './play.js';
import { W, L, R, TAU, armK, bend, state, at, dir, mix, add, toward, palm, look, hold, pulse, sstep, meet, face, bearing, clamp, set3 } from './core.js';
import { onChest, onHead, chestDir } from './body.js';

family('social');
// where the person or thing addressed is, as a bearing from the figure's heading (0 when there is none)
const aim = (g, ctx) => (ctx.other ? bearing(g, [ctx.other.x, 0, ctx.other.z]) : ctx.target ? bearing(g, ctx.target) : 0);
const whom = (g, ctx) => (ctx.other ? face(g, ctx) : ctx.target || at(g, 0, 1.6, 3));

define('greet', { layer: 'upper', loop: false, make: (o) => state(o), update(g, st, dt, ctx) {
  // the eyes find the other first; then the open right hand goes up, palm forward, is held a moment with a word, and comes down
  st.t += dt; const u = st.t / 2.4, a = pulse(u, 0.1, 0.38, 0.66, 1), b = clamp(aim(g, ctx), -0.8, 0.8), tip = 0.05 * Math.sin(Math.min(1, Math.max(0, (u - 0.4) / 0.25)) * Math.PI);
  palm(R, onChest(g, -0.3, 0.44 + tip, 0.2 + tip), chestDir(g, 0.1, 1, 0.15 + 2 * tip), chestDir(g, 0.1, -0.1 - tip, 1)); armK(R, a); W.grip[R] = 0.08;
  W.chestYaw = 0.3 * b * a; W.headPitch = -0.06 * a + 0.12 * pulse(u, 0.5, 0.58, 0.62, 0.72); W.talk = 0.8 * pulse(u, 0.34, 0.4, 0.55, 0.66); look(whom(g, ctx));
  return u >= 1;
} });

define('wave', { layer: 'upper', loop: false, make: (o) => state(o), update(g, st, dt, ctx) {
  // to someone far off: the arm goes right up and the hand sweeps from side to side over the head, the mouth open in a call
  st.t += dt; const u = st.t / 3.2, a = pulse(u, 0.06, 0.3, 0.74, 1), sw = Math.sin(st.t * 7.5) * pulse(u, 0.22, 0.32, 0.72, 0.8), b = clamp(aim(g, ctx), -0.8, 0.8);
  palm(R, onChest(g, -0.3 + 0.17 * sw, 0.66 - 0.04 * sw * sw, 0.1), chestDir(g, 0.5 * sw, 1, 0), chestDir(g, 0, 0, 1)); armK(R, a); W.grip[R] = 0.05;
  W.chestYaw = 0.3 * b * a; W.chestRoll = 0.03 * sw; W.headPitch = -0.1 * a; W.talk = 0.9 * pulse(u, 0.25, 0.32, 0.5, 0.6); look(whom(g, ctx));
  return u >= 1;
} });

define('beckon', { layer: 'upper', loop: false, make: (o) => state(o), update(g, st, dt, ctx) {
  // the arm goes out towards the other, palm up, and the fingers and forearm scoop back towards the chest, three times
  st.t += dt; const u = st.t / 2.6, a = pulse(u, 0.06, 0.26, 0.78, 1), sc = (0.5 - 0.5 * Math.cos(st.t * 9)) * pulse(u, 0.22, 0.3, 0.74, 0.8), b = clamp(aim(g, ctx), -0.8, 0.8);
  palm(R, onChest(g, -0.22, -0.02 + 0.1 * sc, 0.48 - 0.12 * sc), chestDir(g, 0.15, 0.15 + 0.8 * sc, 1 - 0.6 * sc), chestDir(g, 0.2, 1, -0.5 * sc)); armK(R, a); W.grip[R] = 0.1 + 0.6 * sc;
  W.chestYaw = 0.3 * b * a; W.headPitch = -0.08 * a + 0.07 * sc; W.headRoll = -0.06 * a; look(whom(g, ctx));
  return u >= 1;
} });

define('point', { layer: 'upper', loop: false, make: (o) => state(o), update(g, st, dt, ctx) {
  // the head turns to the thing; a moment later the arm on that side comes up straight at it; opts.hold keeps it there until stopped
  st.t += dt; const T = ctx.target || at(g, -1.5, 1.2, 4), b = bearing(g, T), s = b > 0.35 ? L : R, sg = s ? -1 : 1, u = st.t / 2.8, a = st.o.hold ? sstep(0.12, 0.34, u) : pulse(u, 0.12, 0.34, 0.7, 1);
  const sh = onChest(g, sg * 0.19, 0.2, 0.02), d = toward(sh, T), p = add(sh, d, 0.6 * g.s);
  palm(s, p, d, [d[2] * sg * 0.4, -0.9, -d[0] * sg * 0.4]); armK(s, a); W.grip[s] = 0.12;
  W.chestYaw = clamp(b, -1, 1) * 0.42 * a; look(T); if (st.o.hold) return false; return u >= 1;
} });

define('shrug', { layer: 'upper', loop: false, make: (o) => state(o), update(g, st, dt, ctx) {
  // forearms turn out, palms up and empty, the head goes over to one side, the mouth pulls down
  st.t += dt; const u = st.t / 1.9, a = pulse(u, 0.04, 0.3, 0.6, 1), sd = st.k > 0.5 ? 1 : -1;
  for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1; palm(s, onChest(g, sg * 0.33, -0.1 + 0.05 * a, 0.2), chestDir(g, sg * 0.5, 0.1, 0.85), chestDir(g, -sg * 0.2, 1, -0.1)); armK(s, a); W.grip[s] = 0.15; }
  W.headRoll = 0.14 * sd * a; W.headPitch = 0.05 * a; W.chestPitch = -0.05 * a; W.jaw = 0.12 * a; look(whom(g, ctx));
  return u >= 1;
} });

define('bow', { layer: 'upper', loop: false, make: (o) => state(o), update(g, st, dt, ctx) {
  // the head goes down, the shoulders a little after it, the right hand to the breast; held; up again, eyes last
  st.t += dt; const u = st.t / 2.2, a = pulse(u, 0.05, 0.36, 0.6, 0.95), h = pulse(u, 0.02, 0.3, 0.62, 0.9);
  palm(R, onChest(g, 0.03, 0.07, 0.135), chestDir(g, 0.85, 0.5, -0.1), chestDir(g, 0, 0, -1)); armK(R, st.k > 0.4 ? a : 0); W.grip[R] = 0.2;
  W.headPitch = 0.5 * h; W.chestPitch = 0.2 * a; if (h < 0.3) look(whom(g, ctx));
  return u >= 1;
} });

define('clasp', { layer: 'upper', loop: false, still: true, pair: 'clasp', dist: 0.9, make: (o) => state(o), update(g, st, dt, ctx) {
  // right hands meet between the two and close on each other; two short shakes together, eyes on the other's face, a word; let go
  st.t += dt; const u = st.t / 3.2, a = pulse(u, 0.06, 0.3, 0.74, 1), o = ctx.other, sh = Math.sin((ctx.t ?? st.t) * 9) * 0.02 * pulse(u, 0.34, 0.4, 0.62, 0.7);
  const M = o ? meet(g, o, 1.02, 0) : at(g, 0, 1.02, 0.45); M[1] += sh * g.s; const f = o ? toward([g.x, 0, g.z], [o.x, 0, o.z]) : dir(g, 0, 0, 1);
  palm(R, [M[0] - f[2] * 0.012, M[1], M[2] + f[0] * 0.012], [f[0], 0.1, f[2]], [f[2], 0, -f[0]]); armK(R, a); W.grip[R] = 0.1 + 0.55 * pulse(u, 0.28, 0.36, 0.66, 0.74);
  W.chestPitch = bend(g, M, 0.03) * a; W.talk = 0.7 * pulse(u, 0.36, 0.42, 0.6, 0.68); W.headPitch = 0.1 * pulse(u, 0.5, 0.56, 0.6, 0.68); look(u < 0.3 ? M : whom(g, ctx));
  if (st.t - dt < 3.2 * 0.34 && st.t >= 3.2 * 0.34) W.cue = 'clasp'; return u >= 1;
} });

define('embrace', { layer: 'full', loop: false, pair: 'embrace', dist: 0.52, braced: true, make: (o) => state(o), update(g, st, dt, ctx) {
  // the two lean in: the right arm goes over the other's shoulder to the back, the left round the waist, heads side by side; two pats; apart
  st.t += dt; const u = st.t / 3.8, a = pulse(u, 0.05, 0.34, 0.7, 1), o = ctx.other, pat = Math.max(0, Math.sin(st.t * 11)) * pulse(u, 0.4, 0.46, 0.6, 0.66) * 0.03;
  const near = o && Math.hypot(o.x - g.x, o.z - g.z) < 0.8 * g.s, back = near ? onChest(o, 0.13, 0.2, -0.13 - pat) : at(g, -0.13, 1.4, 0.56), waist = near ? onChest(o, -0.14, -0.1, -0.12) : at(g, 0.14, 1.1, 0.56), f = o ? toward([g.x, 0, g.z], [o.x, 0, o.z]) : dir(g, 0, 0, 1);
  palm(R, back, [f[2] * 0.7 + f[0] * 0.3, 0.2, -f[0] * 0.7 + f[2] * 0.3], [-f[0], 0, -f[2]]); armK(R, a); palm(L, waist, [-f[2] * 0.8 + f[0] * 0.2, -0.1, f[0] * 0.8 + f[2] * 0.2], [-f[0], 0, -f[2]]); armK(L, a); W.grip[L] = W.grip[R] = 0.25;
  W.chestPitch = 0.1 * a; W.fwd = 0.07 * a; W.bal = 1 - a; W.headYaw = 0.35 * a; W.headRoll = 0.1 * a; W.headPitch = 0.08 * a; if (a > 0.6) g.blinkT = Math.min(g.blinkT, 0.4);
  if (st.t - dt < 3.8 * 0.36 && st.t >= 3.8 * 0.36) W.cue = 'embrace'; return u >= 1;
} });

// What changes hands is held at st.has (true while this figure holds it); grips.thing is the holding hand.
define('give', { layer: 'upper', loop: false, still: true, pair: 'receive', dist: 0.95, make: (o) => state(o), update(g, st, dt, ctx) {
  // the thing is brought out to the point between the two and held there, eyes on the other; when it is taken the fingers open and the hand, lightened, lifts and withdraws
  st.t += dt; const u = st.t / 3.2, o = ctx.other, M = o ? meet(g, o, 1.05, 0.03) : at(g, -0.03, 1.05, 0.5), out = sstep(0.1, 0.4, u), go = sstep(0.58, 0.64, u), back = sstep(0.66, 1, u);
  const carry = onChest(g, -0.16, -0.14, 0.24); M[1] += 0.012 * go * g.s;
  palm(R, mix(carry, M, out * (1 - back * 0.6)), dir(g, 0.2, 0.05, 1), dir(g, 0.25, 0.95, 0)); armK(R, 1 - back); W.grip[R] = 0.45 * (1 - go) + 0.1; st.has = u < 0.6;
  W.chestPitch = bend(g, M, 0.02) * out * (1 - back); look(u < 0.12 ? carry : u > 0.5 && u < 0.7 ? M : whom(g, ctx)); W.talk = 0.5 * pulse(u, 0.2, 0.26, 0.4, 0.48);
  if (st.t - dt < 3.2 * 0.6 && st.t >= 3.2 * 0.6) W.cue = 'give'; return u >= 1;
}, grips(g, st, G) { G.thing = G.R; } });

define('receive', { layer: 'upper', loop: false, still: true, make: (o) => state(o), update(g, st, dt, ctx) {
  // eyes on the thing as it comes; the right hand goes out under it, closes, takes its weight (a small dip) and brings it in to the body; a nod
  st.t += dt; const u = st.t / 3.2, o = ctx.other, M = o ? meet(g, o, 1.05, -0.03) : at(g, 0.03, 1.05, 0.5), out = sstep(0.3, 0.56, u), in_ = sstep(0.66, 0.92, u), dip = pulse(u, 0.58, 0.62, 0.64, 0.72);
  const under = [M[0], M[1] - (0.045 + 0.015 * dip) * g.s, M[2]], keep = onChest(g, -0.14, -0.12, 0.22);
  palm(R, mix(under, keep, in_), dir(g, 0.2, 0.05, 1), dir(g, 0.25, 0.95, 0)); armK(R, out); W.grip[R] = 0.1 + 0.45 * sstep(0.56, 0.62, u); st.has = u >= 0.6;
  W.chestPitch = bend(g, M, 0.02) * out * (1 - in_); look(u < 0.62 ? M : u < 0.8 ? keep : whom(g, ctx)); W.headPitch = 0.12 * pulse(u, 0.8, 0.86, 0.9, 0.98);
  if (st.t - dt < 3.2 * 0.6 && st.t >= 3.2 * 0.6) W.cue = 'take'; return u >= 1;
}, grips(g, st, G) { G.thing = G.R; } });
