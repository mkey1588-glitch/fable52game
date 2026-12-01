// Idle life (1): shift, scratch, adjust, fold-arms, hands-hips, lean-wall, lean-counter, squat-rest.
import { define, family } from './play.js';
import { W, L, R, armK, bend, state, tick, eyes, work, at, off, dir, mix, palm, look, hold, foot, pulse, sstep, smooth, damp, hash, face } from './core.js';
import { onHead, onChest, onHip, chestDir } from './body.js';

family('idle');
// The weight settles on one leg; the other knee slackens and its heel comes off the ground; hips and shoulders tilt against each other.
export function settle(g, st, dt, amount = 1) {
  st.wt = (st.wt ?? 3 + 5 * st.k) - dt; if (st.wt < 0) { st.wt = 4 + 7 * hash(st.t + st.k); st.ws = -(st.ws || (st.k > 0.5 ? 1 : -1)); }
  st.wx = damp(st.wx ?? 0, st.ws || (st.k > 0.5 ? 1 : -1), 1.6, dt); const x = st.wx * amount, free = x > 0 ? R : L, a = Math.abs(x);
  W.sway += 0.05 * x; W.roll += 0.045 * x; W.chestRoll -= 0.03 * x; W.drop = 0.012 * a; foot(free, 0, 0.02 * a, 0, 0.3 * smooth(a));
  return x;
}
define('shift', { layer: 'full', loop: true, make: (o) => state(o), update(g, st, dt) {
  st.t += dt; settle(g, st, dt); eyes(g, st, dt, at(g, Math.sin(st.t * 0.23 + st.k * 9) * 3, 1.5, 5), 5);
} });

define('scratch', { layer: 'upper', loop: false, make: (o) => state(o), update(g, st, dt) {
  // the hand goes up to the back of the head, the neck or the other forearm, the fingers work, the head leans into it
  st.t += dt; const T = 2.3, u = st.t / T, a = pulse(u, 0, 0.32, 0.72, 1), s = st.k < 0.5 ? R : L, sg = s ? -1 : 1, k = Math.floor(st.k * 6) % 3, rub = Math.sin(st.t * 26) * 0.012 * a;
  const spot = k === 0 ? onHead(g, sg * 0.05, 0.085, -0.07 + rub) : k === 1 ? onHead(g, sg * 0.075, -0.1 + rub, -0.05) : onChest(g, -sg * 0.2, -0.1, 0.2 + rub);
  const d = k === 2 ? chestDir(g, -sg, 0, 0.2) : dir(g, -sg * 0.5, 0.5, -0.7), n = k === 2 ? chestDir(g, 0, -1, 0) : k === 0 ? dir(g, 0, -1, 0.3) : dir(g, -sg, 0, 0.3);
  palm(s, spot, d, n); armK(s, a); W.grip[s] = 0.45 + 0.25 * Math.sin(st.t * 26) * a;
  if (k < 2) { W.headRoll = -sg * 0.12 * a; W.headPitch = 0.1 * a; } else { hold(1 - s, 0.5, 1.3, 0.05); armK(1 - s, a); }
  return u >= 1;
} });

define('adjust', { layer: 'upper', loop: false, make: (o) => state(o), update(g, st, dt) {
  // belt: thumbs hooked in, hitched up and settled with a wriggle of the hips; cloak: the right hand draws the fold up onto the left shoulder
  st.t += dt; const T = 2.6, u = st.t / T, a = pulse(u, 0, 0.3, 0.75, 1), tug = pulse(u, 0.34, 0.44, 0.5, 0.62) + pulse(u, 0.6, 0.66, 0.7, 0.78);
  if (st.k < 0.5) {
    for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1; palm(s, onHip(g, sg * 0.13, 0.1 + 0.035 * tug, 0.13), dir(g, -sg * 0.7, -0.6, 0.2), dir(g, 0, 0, -1)); armK(s, a); W.grip[s] = 0.7; }
    W.twist = 0.06 * Math.sin(st.t * 11) * tug; W.chestPitch = -0.05 * tug; if (a > 0.5) look(at(g, 0, 0.9, 0.5));
  } else {
    palm(R, onChest(g, 0.13 + 0.04 * tug, 0.2 + 0.05 * tug, 0.11), chestDir(g, 0.8, 0.5, -0.2), chestDir(g, 0, -0.3, -1)); armK(R, a); W.grip[R] = 0.3 + 0.6 * tug;
    hold(L, 0.25, 0.5, 0.25); armK(L, a); W.chestYaw = 0.08 * a; W.headPitch = 0.12 * a; W.headYaw = 0.3 * a;
  }
  return u >= 1;
} });

define('fold-arms', { layer: 'upper', loop: true, in: 0.6, out: 0.6, make: (o) => state(o), update(g, st, dt) {
  // arms crossed on the chest: the right hand tucked on the left upper arm, the left hand under the right elbow
  st.t += dt; const br = 0.004 * Math.sin(st.t * 1.6);
  palm(R, onChest(g, 0.15, 0.06, 0.135 + br), chestDir(g, 0.9, 0.35, -0.2), chestDir(g, 0, 0, -1)); palm(L, onChest(g, -0.13, -0.01, 0.13 + br), chestDir(g, -0.9, 0.2, -0.1), chestDir(g, 0, 0.3, -1));
  W.grip[L] = W.grip[R] = 0.4; W.swingK = 0; W.chestPitch = -0.03;
} });

define('hands-hips', { layer: 'upper', loop: true, in: 0.5, out: 0.5, make: (o) => state(o), update(g, st, dt) {
  // fists on the hip bones, elbows wide, the chest open
  for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1; palm(s, onHip(g, sg * 0.185, 0.08, 0.03), dir(g, -sg * 0.2, -0.75, 0.6), dir(g, -sg, 0.1, -0.1)); W.grip[s] = 0.5; }
  W.chestPitch = -0.05; W.swingK = 0;
} });

define('lean-wall', { layer: 'full', loop: true, braced: true, in: 0.8, out: 0.7, make: (o) => state(o), update(g, st, dt) {
  // shoulders against the wall behind, hips forward of it, one foot flat on the wall or the ankles crossed; arms folded, watching the street
  st.t += dt; W.fwd = -0.17; W.lean = -0.13; W.chestPitch = -0.02; W.bal = 0; W.drop = 0.03;
  if (st.k < 0.55) foot(R, 0.3, -0.26, 0, 1.25); else { foot(R, 0.015, 0.14, 0.2, 0.45); W.sway = 0.03; }
  foot(L, 0, 0.1, 0, 0);
  palm(R, onChest(g, 0.15, 0.06, 0.135), chestDir(g, 0.9, 0.35, -0.2), chestDir(g, 0, 0, -1)); palm(L, onChest(g, -0.13, -0.01, 0.13), chestDir(g, -0.9, 0.2, -0.1), chestDir(g, 0, 0.3, -1)); W.grip[L] = W.grip[R] = 0.4;
  eyes(g, st, dt, at(g, Math.sin(st.t * 0.31 + st.k * 7) * 5, 1.4, 5), 4);
} });

define('lean-counter', { layer: 'full', loop: true, braced: true, bench: 1.0, benchAt: 0.42, in: 0.7, out: 0.6, make: (o) => state(o), update(g, st, dt, ctx) {
  // forearms on the counter, the weight on them, one knee slack; the head up to whoever is across it
  st.t += dt; const H = work(g, ctx, 0, 1.02, 0.34), x = settle(g, st, dt, 0.7);
  palm(L, off(g, H, 0.12, 0.012, 0.03), dir(g, -0.75, 0, 0.6), dir(g, 0, -1, 0)); palm(R, off(g, H, -0.1, 0.012, 0.07), dir(g, 0.75, 0, 0.6), dir(g, 0, -1, 0)); W.grip[L] = W.grip[R] = 0.25;
  W.bal = 0; W.chestPitch = bend(g, off(g, H, 0, 0.1, 0.02), 0.25, 0, 1, 0.42); W.fwd = 0.05; W.headPitch = -0.25;
  if (ctx.other) look(face(g, ctx)); else eyes(g, st, dt, at(g, Math.sin(st.t * 0.3) * 2, 1.4, 3), 5);
} });

define('squat-rest', { layer: 'full', loop: true, in: 0.6, out: 0.6, make: (o) => state(o), update(g, st, dt) {
  // down on the heels, forearms across the knees, hands hanging loose
  st.t += dt; W.posture = st.P || (st.P = { kind: 'squat' });
  palm(L, at(g, 0.1, 0.4, 0.4), dir(g, -0.4, -0.6, 0.7), dir(g, -0.6, -0.5, -0.4)); palm(R, at(g, -0.07, 0.38, 0.42), dir(g, 0.4, -0.6, 0.7), dir(g, 0.6, -0.5, -0.4)); W.grip[L] = W.grip[R] = 0.3;
  W.headPitch = -0.3; eyes(g, st, dt, at(g, Math.sin(st.t * 0.27 + st.k * 5) * 3, 1.2, 4), 6);
} });
