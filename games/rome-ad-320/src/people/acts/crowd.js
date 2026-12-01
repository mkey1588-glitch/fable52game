// Crowds: clap, cheer (four ways), arms-up, wave-cloth, jeer, tiptoe, shade-eyes, recoil, pray.
// Every figure has its own tempo and phase (opts.seed) so a stand of spectators never moves as one.
import { define, family } from './play.js';
import { W, L, R, TAU, armK, state, tick, crossed, at, dir, mix, palm, tool, look, hold, foot, stance, pulse, sstep, bearing, clamp, hash } from './core.js';
import { onChest, onHead, onHip, chestDir, headDir } from './body.js';

family('crowd');
const scene = (g, ctx) => ctx.target || at(g, 0, 0.6, 12);

define('clap', { layer: 'upper', loop: true, make: (o) => state(o), update(g, st, dt, ctx) {
  // the right hand strikes down across the left palm before the chest; the trunk gives a little with each clap
  const ph = tick(st, dt, 0.3 + 0.09 * st.k), open = Math.pow(Math.abs(Math.cos(Math.PI * ph)), 0.8), y = -0.02 + 0.06 * st.k;
  palm(L, onChest(g, 0.03 + 0.07 * open, y - 0.02 * open, 0.3), chestDir(g, -0.25, 0.5, 0.8), chestDir(g, -0.9, 0.35, 0)); palm(R, onChest(g, -0.02 - 0.12 * open, y + 0.05 * open, 0.3), chestDir(g, 0.35, 0.35, 0.85), chestDir(g, 0.9, -0.35, 0));
  W.grip[L] = W.grip[R] = 0.12; W.chestPitch = 0.02 + 0.012 * (1 - open); look(scene(g, ctx)); if (crossed(st, 0.5)) W.cue = 'clap';
} });

define('cheer', { layer: 'full', loop: true, fast: true, in: 0.4, make: (o) => { const st = state(o); st.kind = o.kind ?? Math.floor(st.k * 3.99); return st; }, update(g, st, dt, ctx) {
  // opts.kind: 0 a fist driven up again and again | 1 both arms up and shaking | 2 jumping, arms up | 3 clapping over the head
  const K = st.kind, ph = tick(st, dt, K === 2 ? 0.62 + 0.1 * st.k : 0.48 + 0.12 * st.k), b = 0.5 - 0.5 * Math.cos(TAU * ph), punch = Math.pow(b, 0.5);
  if (K === 0) { hold(R, 2.1 + 0.75 * punch, 1.1 - 0.9 * punch, 0.25); W.grip[R] = 0.95; hold(L, 0.5, 1.4, 0.3); W.grip[L] = 0.8; W.rise = 0.012 * punch; W.chestRoll = -0.04 * punch; }
  else if (K === 1) { for (let s = 0; s < 2; s++) { hold(s, 2.75 + 0.14 * Math.sin(TAU * ph + s * 2.2), 0.25 + 0.12 * b, 0.35 + 0.1 * Math.sin(TAU * ph * 0.5 + s)); W.grip[s] = 0.15 + 0.7 * st.k; } W.rise = 0.01 * b; }
  else if (K === 2) { const up = Math.max(0, Math.sin(TAU * ph)), dn = Math.max(0, -Math.sin(TAU * ph));
    for (let s = 0; s < 2; s++) { hold(s, 2.5 + 0.35 * up, 0.5 - 0.3 * up, 0.3); W.grip[s] = 0.5; foot(s, 0.09 * up, 0, 0, 0.5 * up); } W.rise = 0.1 * up; W.drop = 0.07 * dn; W.chestPitch = 0.06 * dn; if (crossed(st, 0.5)) W.cue = 'land'; }
  else { const open = Math.pow(Math.abs(Math.cos(Math.PI * ph)), 0.8); for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1; palm(s, onHead(g, sg * (0.03 + 0.12 * open), 0.3, 0.1), headDir(g, -sg * 0.3, 1, 0.1), headDir(g, -sg, 0.2, 0)); W.grip[s] = 0.1; } if (crossed(st, 0.5)) W.cue = 'clap'; }
  W.talk = 1; W.jaw = 0.45 + 0.3 * b; W.headPitch = -0.14; look(scene(g, ctx));
} });

define('arms-up', { layer: 'upper', loop: true, fast: true, in: 0.45, make: (o) => state(o), update(g, st, dt, ctx) {
  // both arms flung straight up and held there, fingers wide, the head back
  st.t += dt; for (let s = 0; s < 2; s++) { hold(s, 2.95 + 0.05 * Math.sin(st.t * 3 + s), 0.12, 0.32 + 0.04 * Math.sin(st.t * 2.1 + s * 2)); W.grip[s] = 0.02; }
  W.headPitch = -0.2; W.chestPitch = -0.08; W.jaw = 0.5; look(scene(g, ctx));
} });

define('wave-cloth', { layer: 'upper', loop: true, make: (o) => state(o), update(g, st, dt, ctx) {
  // a cloth held high and swept in wide arcs from side to side over the head, the trunk swinging under it
  const ph = tick(st, dt, 0.8 + 0.25 * st.k), sw = Math.sin(TAU * ph);
  tool(R, onChest(g, -0.28 + 0.24 * sw, 0.68 - 0.07 * sw * sw, 0.08), chestDir(g, 0.6 * sw, 1, 0.1), chestDir(g, 0, 0, 1)); W.grip[R] = 0.9;
  W.chestRoll = 0.05 * sw; W.sway = -0.015 * sw; W.talk = 0.7; W.headPitch = -0.1; look(scene(g, ctx));
}, grips(g, st, G) { G.cloth = G.R; } });

define('jeer', { layer: 'upper', loop: true, make: (o) => state(o), update(g, st, dt, ctx) {
  // leaning out, the fist shaken at them - or both hands cupped round the mouth to carry the shout
  const ph = tick(st, dt, 0.52 + 0.14 * st.k), b = 0.5 - 0.5 * Math.cos(TAU * ph);
  if (st.k < 0.55) { palm(R, onChest(g, -0.24, 0.3 + 0.1 * b, 0.36 + 0.1 * b), chestDir(g, 0.1, 0.9, 0.4), chestDir(g, 1, 0, 0.2)); W.grip[R] = 0.95; }
  else for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1; palm(s, onHead(g, sg * 0.07, -0.085, 0.12), headDir(g, -sg * 0.3, 0.85, 0.45), headDir(g, -sg, 0, 0.25)); W.grip[s] = 0.3; }
  W.chestPitch = 0.15 + 0.03 * b; W.fwd = 0.03; W.headPitch = -0.2; W.talk = 1; W.jaw = 0.5 + 0.2 * b; look(scene(g, ctx));
} });

define('tiptoe', { layer: 'full', loop: true, make: (o) => state(o), update(g, st, dt, ctx) {
  // up on the balls of the feet, neck stretched, to see over the heads in front; the calves tire, down, and up again
  const ph = tick(st, dt, 5 + 2.5 * st.k), up = pulse(ph, 0.04, 0.16, 0.74, 0.86), wob = Math.sin(st.t * 2.3 + st.k * 9) * up;
  foot(L, 0, 0, 0, 0.52 * up); foot(R, 0, 0, 0, 0.52 * up); W.rise = 0.062 * up; W.sway = 0.012 * wob; W.fwd = 0.02 * up + 0.01 * Math.sin(st.t * 1.7) * up;
  W.headPitch = -0.2 * up; W.chestPitch = -0.03 * up; for (let s = 0; s < 2; s++) hold(s, 0.12 + 0.05 * wob * (s ? 1 : -1), 0.3, 0.14 * up);
  look(scene(g, ctx));
} });

define('shade-eyes', { layer: 'upper', loop: true, in: 0.5, make: (o) => state(o), update(g, st, dt, ctx) {
  // the flat hand laid along the brow against the sun, the other on the hip, the head searching the distance
  st.t += dt; const s = st.k < 0.5 ? R : L, sg = s ? -1 : 1, T = ctx.target || at(g, Math.sin(st.t * 0.35) * 6, 1.4, 12);
  palm(s, onHead(g, sg * 0.035, 0.03, 0.105), headDir(g, -sg * 0.95, 0.05, 0.3), headDir(g, 0, -1, 0.1)); W.grip[s] = 0.05;
  palm(1 - s, onHip(g, -sg * 0.185, 0.08, 0.03), dir(g, sg * 0.2, -0.75, 0.6), dir(g, sg, 0.1, -0.1)); W.grip[1 - s] = 0.5;
  W.chestYaw = clamp(bearing(g, T), -1, 1) * 0.3; W.headPitch = -0.05; look(T);
} });

define('recoil', { layer: 'full', loop: false, fast: true, braced: true, in: 0.2, out: 0.7, make: (o) => state(o), update(g, st, dt, ctx) {
  // a gasp: the body jerks back off the front foot, one hand flies to the mouth, the other goes up to ward; then slowly lets go
  st.t += dt; const u = st.t / 2.4, a = pulse(u, 0, 0.08, 0.55, 1), T = scene(g, ctx);
  palm(R, onHead(g, -0.01, -0.09, 0.125), headDir(g, 0.8, 0.55, -0.1), headDir(g, 0, 0, -1)); armK(R, a); W.grip[R] = 0.3;
  palm(L, onChest(g, 0.27, 0.12, 0.34), chestDir(g, -0.2, 1, 0.2), chestDir(g, 0, 0, 1)); armK(L, a); W.grip[L] = 0.05;
  W.jaw = 0.75 * pulse(u, 0, 0.06, 0.3, 0.7); W.lean = -0.1 * a; W.chestPitch = -0.1 * a; W.fwd = -0.09 * a; W.headPitch = -0.08 * a; W.rise = 0.02 * pulse(u, 0, 0.07, 0.12, 0.3); stance(-0.19 * (st.k > 0.5 ? 1 : -1), 0.03, 0.02);
  look(T); if (st.t - dt <= 0 && st.t > 0) W.cue = 'gasp'; return u >= 1;
} });

define('pray', { layer: 'upper', loop: true, in: 0.9, out: 0.8, make: (o) => state(o), update(g, st, dt, ctx) {
  // the orans: both arms lifted and spread, the open palms turned up and forward, the face raised, the lips moving
  st.t += dt; const br = Math.sin(st.t * 0.9 + st.k * 5);
  for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1; palm(s, onChest(g, sg * (0.4 + 0.01 * br), 0.36 + 0.015 * br, 0.16), chestDir(g, sg * 0.3, 0.95, 0.1), chestDir(g, -sg * 0.1, 0.35, 0.95)); W.grip[s] = 0.04; }
  W.headPitch = st.o.bowed ? 0.3 : -0.22; W.chestPitch = -0.04; W.talk = 0.3; W.sway = 0.008 * br;
  if (!st.o.bowed) look(ctx.target || at(g, 0, 3.5, 4));
} });
