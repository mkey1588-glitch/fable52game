// Ways of going (layer 'gait': they shape the walk; the caller keeps stepping the gait, at controller.speed):
// stroll, hurry, march, shuffle, limp, dignity, creep, run.
import { define, family } from './play.js';
import { W, L, R, TAU, armK, keepStep, state, at, dir, palm, look, hold, foot, pulse, sstep, eyes, hash } from './core.js';
import { onHip, onChest, chestDir } from './body.js';

family('going');
const walk = (g) => 1 - g.idle, beat = (g) => 0.5 - 0.5 * Math.cos(2 * TAU * g.phase);
// 0..1 through the swing of foot s (0 while it stands)
const swing = (g, s) => { const p = (g.phase + s * 0.5) % 1; return p < 0.4 ? p / 0.4 : 0; };
// arms bent and pumping in time with the legs (A: reach of the swing, bend: elbow)
function pump(g, A, bend, w) { const a = A * Math.sin(TAU * (g.phase - 0.45)) * w; hold(L, a, bend + 0.25 * Math.max(0, a), 0.1); hold(R, -a, bend + 0.25 * Math.max(0, -a), 0.1); W.grip[L] = W.grip[R] = 0.6; }

define('stroll', { layer: 'gait', loop: true, walk: 0.75, make: (o) => state(o), update(g, st, dt) {
  // an easy pace with nowhere to be: hands behind the back or swinging loose, the head going to whatever is worth a look
  st.t += dt; const w = walk(g);
  if (st.k < 0.5) { palm(L, onHip(g, -0.03, 0.05, -0.15), dir(g, -0.8, -0.5, -0.2), dir(g, 0, 0, 1)); palm(R, onHip(g, 0.05, 0.02, -0.16), dir(g, 0.8, -0.5, -0.2), dir(g, 0, 0, 1)); W.grip[L] = 0.5; W.grip[R] = 0.6; W.chestPitch = -0.04; }
  else W.swingK = 0.75;
  W.sway = 0.012 * Math.sin(TAU * g.phase) * w; W.strideK = 0.95; W.speed = 0.75; eyes(g, st, dt, at(g, 0, 1.4, 6), 2.5);
} });

define('hurry', { layer: 'gait', loop: true, walk: 1.9, make: (o) => state(o), update(g, st, dt) {
  // late: the body thrown forward, short quick steps, elbows bent and working, eyes fixed ahead
  const w = walk(g); pump(g, 0.55, 1.2, w); armK(L, w); armK(R, w);
  W.lean = 0.07 * w; W.chestPitch = 0.04; W.headPitch = -0.05; W.strideK = 0.9; W.speed = 1.9; look(at(g, 0, 1.3, 9));
} });

define('march', { layer: 'gait', loop: true, walk: 1.35, make: (o) => state(o), update(g, st, dt, ctx) {
  // soldiers in step: one cadence for all (ctx.t, or the man beside: ctx.other), the trunk upright, arms swinging straight, eyes front
  const w = walk(g), want = ctx.other ? ctx.other.phase : ctx.t !== undefined ? (ctx.t * 0.94) % 1 : g.phase;
  if (w > 0.4) keepStep(g, want, dt);
  W.chestPitch = -0.05; W.headPitch = -0.03; W.headYaw = 0; W.swingK = 1.25; W.strideK = 1; W.speed = 1.35; W.rise = -0.006 * beat(g) * w; look(at(g, 0, 1.6, 20));
} });

define('shuffle', { layer: 'gait', loop: true, walk: 0.5, make: (o) => state(o), update(g, st, dt) {
  // old age: short steps that hardly leave the ground, feet a little apart, bent, one hand to the small of the back, the head pushed forward
  const w = walk(g);
  for (let s = 0; s < 2; s++) { const u = swing(g, s); foot(s, -0.045 * Math.sin(Math.PI * u) * w, 0, s ? -0.025 : 0.025, -0.12 * Math.sin(Math.PI * u) * w); }
  palm(L, onHip(g, 0.09, 0.07, -0.135), dir(g, -0.7, -0.6, -0.1), dir(g, 0, 0, 1)); W.grip[L] = 0.3;
  W.stoop = 0.85; W.headPitch = -0.16; W.swingK = 0.3; W.strideK = 0.5; W.speed = 0.5; W.sway = 0.012 * Math.sin(TAU * g.phase) * w; look(at(g, 0, 0.2, 2.2));
} });

define('limp', { layer: 'gait', loop: true, walk: 0.8, make: (o) => state(o), update(g, st, dt) {
  // the right leg hurts (opts.left: the left): the body is on it as briefly as it can be and drops over it, the good leg hurries through
  const bad = st.o.left ? L : R, sg = bad ? -1 : 1, w = walk(g), p = (g.phase + (1 - bad) * 0.5) % 1, on = p < 0.4 ? Math.sin(Math.PI * p / 0.4) : 0;     // the good foot in the air = standing on the bad one
  if (w > 0.3 && p < 0.4) g.phase = (g.phase + dt * g.v / g.stride() * 0.45) % 1;
  const u = swing(g, bad); foot(bad, -0.025 * Math.sin(Math.PI * u) * w, 0, 0, -0.1 * Math.sin(Math.PI * u) * w, -sg * 0.2 * w);
  W.rise = -0.03 * on * w; W.chestRoll = -sg * 0.075 * on * w; W.sway = sg * 0.02 * on * w; W.headRoll = -sg * 0.04 * on * w; W.headPitch = 0.06 * on * w; W.strideK = 0.82; W.speed = 0.8; W.swingK = 0.8;
  hold(bad, 0.2, 0.5, 0.22); armK(bad, 0.7 * on * w);
} });

define('dignity', { layer: 'gait', loop: true, walk: 0.85, make: (o) => state(o), update(g, st, dt) {
  // a man of rank: a measured pace, the head high and still, the left arm bent across the body under the folds of the toga, no hurry in anything
  const w = walk(g);
  palm(L, onChest(g, 0.1, -0.14, 0.17), chestDir(g, -0.9, 0.2, 0.3), chestDir(g, 0, 0.3, -1)); W.grip[L] = 0.6;
  W.chestPitch = -0.055; W.headPitch = -0.07; W.rise = -0.012 * beat(g) * w; W.swingK = 0.45; W.strideK = 0.9; W.speed = 0.85; look(at(g, Math.sin(g.t * 0.2 + st.k * 7) * 2, 1.6, 12));
} });

define('creep', { layer: 'gait', loop: true, walk: 0.55, make: (o) => state(o), update(g, st, dt) {
  // not to be heard: low on bent knees, each foot put down toe first and tested, arms out a little, the head turning; now and then a freeze
  st.t += dt; const w = walk(g), fr = pulse((st.t * 0.19 + st.k) % 1, 0.7, 0.74, 0.9, 0.94);
  for (let s = 0; s < 2; s++) { const u = swing(g, s); foot(s, 0.02 * Math.sin(Math.PI * u) * w, 0, 0, 0.38 * sstep(0.45, 0.95, u) * w); hold(s, 0.35, 0.9, 0.38); W.grip[s] = 0.25; }
  W.drop = 0.13; W.chestPitch = 0.22; W.lean = 0.06; W.headPitch = -0.2; W.strideK = 0.78; W.swingK = 0; W.speed = 0.55 * (1 - fr);
  look(at(g, Math.sin(st.t * 0.8) * 4, 1.2, 4));
} });

define('run', { layer: 'gait', loop: true, walk: 3.4, fast: true, make: (o) => state(o), update(g, st, dt) {
  // running: the body forward, the heel flicked up behind and the knee driven through, a moment in the air between the feet, the arms pumping
  const w = Math.min(1, g.v / 2.2) * walk(g); pump(g, 0.95, 1.45, w); armK(L, w); armK(R, w);
  for (let s = 0; s < 2; s++) { const u = swing(g, s), kick = Math.sin(Math.PI * Math.min(1, u * 1.6)) * (u > 0 ? 1 : 0); foot(s, (0.16 * kick + 0.05 * Math.sin(Math.PI * u)) * w, 0, 0, 0.75 * kick * w); }
  W.rise = 0.045 * Math.cos(2 * TAU * (g.phase - 0.2)) * w; W.lean = 0.15 * w; W.chestPitch = 0.05 * w; W.headPitch = -0.14 * w; W.strideK = 1; W.speed = st.o.speed || 3.4; look(at(g, 0, 1.2, 12));
} });
