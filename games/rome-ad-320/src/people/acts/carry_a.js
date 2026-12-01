// Carrying, layered on walking (1): carry-shoulder, carry-head, carry-back, carry-yoke, carry-tray, carry-child.
// The load's place is in controller.grips (load / yoke, bucketL, bucketR / tray / child); W.speed suggests the pace.
import { define, family, frame, trunkFrame, headFrame } from './play.js';
import { W, L, R, TAU, state, at, dir, palm, look, armK, pulse, hash, damp } from './core.js';
import { onHead, onChest, onHip, chestDir, headDir } from './body.js';

family('carry');
// how much the gait is walking (0 standing .. 1) and the lift of each step, to move the body against the load
const walk = (g) => 1 - g.idle, beat = (g) => 0.5 - 0.5 * Math.cos(2 * TAU * g.phase);
// a hanging thing: a damped pendulum driven by the step; returns its swing (m) fore and aft
function hang(st, key, dt, g, len = 0.7, drive = 1) {
  const p = st[key] || (st[key] = { x: 0, v: 0 }), w2 = 9.8 / len, push = Math.sin(TAU * 2 * g.phase + (key.length & 1)) * 1.6 * walk(g) * drive;
  p.v += (-w2 * p.x - 1.4 * p.v + push) * dt; p.x += p.v * dt; return p.x;
}

define('carry-shoulder', { layer: 'upper', loop: true, walk: 1.0, in: 0.6, out: 0.6, make: (o) => state(o), update(g, st, dt) {
  // a jar on the right shoulder: the right hand up at its side, the shoulder raised under it, trunk and head leaning away to the left
  st.t += dt; const w = walk(g), b = beat(g);
  palm(R, onChest(g, -0.31, 0.44, 0.07), chestDir(g, 0.25, 1, -0.1), chestDir(g, 1, -0.1, -0.2)); W.grip[R] = 0.35;
  W.chestRoll = -0.065 - 0.012 * b * w; W.headRoll = -0.11; W.sway = 0.018; W.chestPitch = 0.03; W.rise = -0.008 * b * w; W.swingK = 1.15; W.strideK = 0.92; W.speed = 1.0;
}, grips(g, st, G) { trunkFrame(g, G.jar || (G.jar = frame()), -0.21, 0.42, -0.02); } });

define('carry-head', { layer: 'upper', loop: true, walk: 1.0, in: 0.6, out: 0.6, make: (o) => state(o), update(g, st, dt) {
  // a basket on the head, one hand up at its rim: the neck held still, the walk smoothed so the head glides, the hips doing the work
  st.t += dt; const w = walk(g), b = beat(g), s = st.k < 0.5 ? L : R, sg = s ? -1 : 1;
  palm(s, onHead(g, sg * 0.2, 0.2, 0.03), headDir(g, -sg * 0.2, 1, 0), headDir(g, -sg, 0, 0)); W.grip[s] = 0.4;
  W.rise = -0.019 * b * w; W.headPitch = -0.04; W.headYaw = 0; W.chestPitch = -0.04; W.twist = 0.05 * Math.sin(TAU * g.phase) * w; W.swingK = 0.8; W.strideK = 0.9; W.speed = 1.0;
}, grips(g, st, G) { headFrame(g, G.basket || (G.basket = frame()), 0.105); } });

define('carry-back', { layer: 'upper', loop: true, walk: 0.8, in: 0.7, out: 0.7, make: (o) => state(o), update(g, st, dt) {
  // a sack on the back: bent forward under it, both fists at the shoulders on its neck, short heavy steps, the head lifted now and then to see the way
  st.t += dt; const w = walk(g), b = beat(g), up = pulse((st.t * 0.16 + st.k) % 1, 0.7, 0.78, 0.9, 1);
  for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1; palm(s, onChest(g, sg * 0.15, 0.31, 0.07), chestDir(g, -sg * 0.3, 0.4, -0.85), chestDir(g, 0, -0.8, -0.6)); W.grip[s] = 0.9; }
  W.stoop = 0.85; W.chestPitch = 0.22 + 0.03 * b * w; W.lean = 0.06; W.headPitch = 0.12 - 0.42 * up; W.rise = -0.012 * b * w - 0.02; W.swingK = 0; W.strideK = 0.8; W.speed = 0.8;
}, grips(g, st, G) { trunkFrame(g, G.sack || (G.sack = frame()), 0, 0.1, -0.22); } });

define('carry-yoke', { layer: 'upper', loop: true, walk: 0.9, in: 0.7, out: 0.7, make: (o) => state(o), update(g, st, dt) {
  // a yoke across the shoulders, a bucket hanging from each end: both hands up on it, the back straight under the weight, the buckets swinging with the step
  st.t += dt; const w = walk(g), b = beat(g); st.sl = hang(st, 'bl', dt, g, 0.75); st.sr = hang(st, 'br', dt, g, 0.8, 0.9);
  for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1; palm(s, onChest(g, sg * 0.4, 0.29, 0.04), chestDir(g, -sg * 0.2, 0.6, -0.75), chestDir(g, 0, 0.9, -0.3)); W.grip[s] = 0.8; }
  W.stoop = 0.25; W.headPitch = -0.05; W.rise = -0.014 * b * w - 0.015; W.swingK = 0; W.strideK = 0.84; W.speed = 0.9; W.twist = -0.04 * Math.sin(TAU * g.phase) * w;
}, grips(g, st, G) {
  const Y = trunkFrame(g, G.yoke || (G.yoke = frame()), 0, 0.3, -0.06), s = g.s;
  for (let k = 0; k < 2; k++) { const B = k ? (G.bucketR || (G.bucketR = frame())) : (G.bucketL || (G.bucketL = frame())), sg = k ? -1 : 1, sw = (k ? st.sr : st.sl) || 0;
    for (let i = 0; i < 3; i++) { B.pos[i] = Y.pos[i] + Y.x[i] * sg * 0.72 * s + Y.z[i] * sw * s; B.x[i] = Y.x[i]; B.z[i] = Y.z[i]; B.y[i] = i === 1 ? 1 : 0; } B.pos[1] -= 0.62 * s; }
} });

define('carry-tray', { layer: 'upper', loop: true, walk: 0.95, in: 0.5, out: 0.5, make: (o) => state(o, { p: null }), update(g, st, dt) {
  // a tray in both hands before the body, kept level: the arms take up the step, the eyes go down to it and up to the way by turns
  st.t += dt; const w = walk(g), T = at(g, 0, 1.06, 0.33); T[1] += (g.pelvisY - g.y - 0.95 * g.s) * 0.45; const see = pulse((st.t * 0.22 + st.k) % 1, 0.5, 0.6, 0.85, 0.95);
  st.p = T.slice();
  for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1, c = Math.cos(g.yaw), n = Math.sin(g.yaw), q = [T[0] + c * sg * 0.24 * g.s, T[1] - 0.012 * g.s, T[2] - n * sg * 0.24 * g.s]; palm(s, q, dir(g, -sg * 0.25, 0, 1), dir(g, -sg * 0.4, 0.9, 0)); W.grip[s] = 0.45; }
  W.swingK = 0; W.strideK = 0.86; W.speed = 0.95; W.chestPitch = 0.02; if (see > 0.4) look(T); else look(at(g, 0, 1.2, 5));
}, grips(g, st, G) { const o = G.tray || (G.tray = frame()), l = dir(g, 1, 0, 0), f = dir(g, 0, 0, 1); for (let i = 0; i < 3; i++) { o.pos[i] = (G.L.pos[i] + G.R.pos[i]) / 2; o.x[i] = l[i]; o.y[i] = i === 1 ? 1 : 0; o.z[i] = f[i]; } } });

define('carry-child', { layer: 'upper', loop: true, walk: 1.0, in: 0.6, out: 0.6, make: (o) => state(o), update(g, st, dt) {
  // a small child astride the left hip: the hip thrown out under it, the left arm round its back, the trunk leaning away; a glance down at it now and then
  st.t += dt; const w = walk(g), b = beat(g), see = pulse((st.t * 0.13 + st.k) % 1, 0.6, 0.68, 0.84, 0.92);
  palm(L, onHip(g, 0.3, 0.33, 0.13), dir(g, -0.45, 0.35, 0.8), dir(g, -0.85, 0, -0.5)); W.grip[L] = 0.4;
  W.sway = 0.03; W.roll = 0.045; W.chestRoll = 0.055; W.chestYaw = 0.06; W.swingK = 1.1; W.strideK = 0.92; W.speed = 1.0; W.rise = -0.008 * b * w;
  if (see > 0.3) { look(onHip(g, 0.24, 0.55, 0.12)); W.talk = 0.5 * see; }
}, grips(g, st, G) { const o = G.child || (G.child = frame()), p = onHip(g, 0.2, 0.06, 0.07), l = dir(g, 1, 0, 0), f = dir(g, 0, 0, 1);
  for (let i = 0; i < 3; i++) { o.pos[i] = p[i]; o.x[i] = l[i]; o.z[i] = f[i]; o.y[i] = (i === 1 ? 0.99 : 0) - l[i] * 0.14; } } });
