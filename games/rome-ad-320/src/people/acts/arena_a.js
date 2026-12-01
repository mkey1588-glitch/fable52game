// The arena (1): guard, advance, retreat, circle, feint, thrust, slash, parry, block.
// A swordsman: sword in the right fist (grips.sword, the blade along z), shield on the left (grips.shield: x across, y up, z its face).
// ctx.other is the opponent. Footwork comes back as controller.speed / .yaw / .moveYaw for the caller's g.step().
import { define, family, frame } from './play.js';
import { W, L, R, TAU, stepOut, lerp, state, at, dir, mix, add, toward, palm, tool, look, hold, foot, stance, pulse, sstep, bearing, clamp, set3 } from './core.js';
import { onChest, onHip, chestDir } from './body.js';

family('arena');
export const foe = (g, ctx) => (ctx.other ? onChest(ctx.other, 0, 0.05, 0.1) : ctx.target || at(g, 0, 1.25, 1.5));
export const foeYaw = (g, ctx) => (ctx.other ? Math.atan2(ctx.other.x - g.x, ctx.other.z - g.z) : ctx.target ? Math.atan2(ctx.target[0] - g.x, ctx.target[2] - g.z) : g.yaw);
// The guard every other act starts from and returns to. k: how much of it (0..1); sw / sh: leave the sword / shield arm to the caller when false.
export function guard(g, st, dt, ctx, k = 1, sw = true, sh = true) {
  st.gt = (st.gt || 0) + dt; const t = st.gt, bob = Math.sin(t * 5.2 + st.k * 6), T = foe(g, ctx);
  stance(0.21, 0.07, 0.1 + 0.012 * bob); W.chestYaw = -0.32 * k; W.chestPitch = 0.12 * k; W.lean = 0.04 * k; W.rise = 0.008 * bob * k; W.sway = 0.012 * Math.sin(t * 1.3) * k; W.headYaw = 0.3 * k; W.headPitch = 0.04;
  if (sh) { tool(L, onChest(g, 0.2, -0.02 + 0.01 * bob, 0.33), chestDir(g, -1, 0.1, 0.25), chestDir(g, 0, 0, -1)); W.grip[L] = 0.95; }
  if (sw) { const h = onChest(g, -0.3, -0.24, 0.1); tool(R, h, toward(h, [T[0], T[1] + 0.25, T[2]]), chestDir(g, 1, 0, 0)); W.grip[R] = 0.95; }
  W.yaw = foeYaw(g, ctx); look(T);
}
export function arms(g, st, G) {
  G.sword = G.R; const S = G.shield || (G.shield = frame()), H = G.L, s = g.s;
  for (let i = 0; i < 3; i++) { S.x[i] = H.z[i]; S.z[i] = H.x[i]; } S.y[0] = S.z[1] * S.x[2] - S.z[2] * S.x[1]; S.y[1] = S.z[2] * S.x[0] - S.z[0] * S.x[2]; S.y[2] = S.z[0] * S.x[1] - S.z[1] * S.x[0];
  for (let i = 0; i < 3; i++) S.pos[i] = H.pos[i] + S.z[i] * 0.07 * s - S.y[i] * 0.05 * s;
}

define('guard', { layer: 'full', loop: true, moves: true, pair: 'guard', dist: 1.6, grips: arms, make: (o) => state(o), update(g, st, dt, ctx) { guard(g, st, dt, ctx); W.speed = 0; } });

const footwork = (name, turn, speed) => define(name, { layer: 'full', loop: true, moves: true, grips: arms, make: (o) => state(o), update(g, st, dt, ctx) {
  // short gliding steps that never cross the feet or stand them together, the guard kept whole and turned to the opponent all the way
  guard(g, st, dt, ctx); W.strideK = 0.55; W.speed = speed; W.moveYaw = W.yaw + (typeof turn === 'function' ? turn(st) : turn);
} });
footwork('advance', 0, 0.7); footwork('retreat', Math.PI, 0.85); footwork('circle', (st) => (st.o.dir || (st.k > 0.5 ? 1 : -1)) * 1.45, 0.65);

define('feint', { layer: 'full', loop: false, moves: true, fast: true, in: 0.15, out: 0.3, grips: arms, make: (o) => state(o), update(g, st, dt, ctx) {
  // a start that is not meant: shoulder and point jerk forward with a stamp of the leading foot, the head dips - and back, watching what he does
  st.t += dt; const u = st.t / 0.7, a = pulse(u, 0.05, 0.3, 0.38, 0.9), T = foe(g, ctx); guard(g, st, dt, ctx, 1, false);
  const h = onChest(g, -0.3 + 0.08 * a, -0.24 + 0.1 * a, 0.1 + 0.2 * a); tool(R, h, toward(h, T), chestDir(g, 1, 0, 0)); W.grip[R] = 0.95;
  stepOut(L, u, 0.05, 0.3, 0.45, 0.85, 0.1, 0.06); W.fwd = 0.07 * a; W.chestYaw += 0.2 * a; W.headPitch = 0.1 * a; W.speed = 0;
  if (st.t - dt < 0.7 * 0.34 && st.t >= 0.7 * 0.34) W.cue = 'stamp'; return u >= 1;
} });

define('thrust', { layer: 'full', loop: false, moves: true, fast: true, in: 0.15, out: 0.3, pair: 'block', dist: 1.35, grips: arms, make: (o) => state(o), update(g, st, dt, ctx) {
  // the point is drawn back at the hip, the chest coiled; then leg, hip, shoulder and arm go in one line behind it, the leading foot stepping out; and back under cover
  st.t += dt; const u = st.t / 1.0, back = pulse(u, 0.02, 0.24, 0.28, 0.38), go = sstep(0.28, 0.44, u) * (1 - sstep(0.56, 0.95, u)), T = foe(g, ctx); guard(g, st, dt, ctx, 1, false);
  const sh = onChest(g, -0.19, 0.2, 0.02), ext = add(sh, toward(sh, T), 0.6 * g.s), h = mix(onChest(g, -0.3 - 0.04 * back, -0.24, 0.1 - 0.16 * back), ext, go);
  tool(R, h, toward(sh, [T[0], T[1] + 0.2 * (1 - go), T[2]]), chestDir(g, 0.8, -0.6 * go, 0)); W.grip[R] = 0.98;
  stepOut(L, u, 0.26, 0.43, 0.6, 0.94, 0.27); W.fwd = -0.05 * back + 0.17 * go; W.drop = 0.06 * go; W.chestYaw = -0.32 - 0.2 * back + 0.62 * go; W.chestPitch = 0.12 + 0.12 * go; W.speed = 0;
  if (st.t - dt < 0.44 && st.t >= 0.44) W.cue = 'strike'; return u >= 1;
} });

define('slash', { layer: 'full', loop: false, moves: true, fast: true, in: 0.15, out: 0.3, pair: 'parry', dist: 1.3, grips: arms, make: (o) => state(o), update(g, st, dt, ctx) {
  // the blade goes up and back over the right shoulder as the body winds; then down across from high right to low left with the whole trunk turning behind it
  st.t += dt; const u = st.t / 1.1, up = pulse(u, 0.03, 0.3, 0.34, 0.5), cut = sstep(0.34, 0.52, u) * (1 - sstep(0.62, 0.96, u)); guard(g, st, dt, ctx, 1, false);
  const h = mix(mix(onChest(g, -0.3, -0.24, 0.1), onChest(g, -0.3, 0.42, 0.02), up), onChest(g, 0.0, -0.2, 0.38), cut);
  const th = lerp(lerp(0.45, 2.3, up), -0.55, cut), c = Math.cos(th), s = Math.sin(th);             // the blade turns in one slanting plane: back over the shoulder, forward, down
  tool(R, h, chestDir(g, 0.3 * c - 0.1 * s, s, c), chestDir(g, 1, 0.1, -0.3)); W.grip[R] = 0.98;
  W.chestYaw = -0.32 - 0.25 * up + 0.7 * cut; W.chestPitch = 0.12 - 0.08 * up + 0.14 * cut; W.fwd = -0.04 * up + 0.1 * cut; W.sway = -0.03 * up + 0.03 * cut; W.speed = 0;
  if (st.t - dt < 1.1 * 0.47 && st.t >= 1.1 * 0.47) W.cue = 'strike'; return u >= 1;
} });

define('parry', { layer: 'full', loop: false, moves: true, fast: true, in: 0.12, out: 0.3, grips: arms, make: (o) => state(o, { late: o.late ?? 0.3 }), update(g, st, dt, ctx) {
  // the blade is carried across the body, point up, to meet the cut and turn it off to the left; the trunk gives a little from the hips
  st.t += dt; const u = (st.t - st.late) / 0.7, a = pulse(u, 0, 0.3, 0.42, 1), jar = pulse(u, 0.3, 0.33, 0.36, 0.5); guard(g, st, dt, ctx, 1, false);
  const h = mix(onChest(g, -0.3, -0.24, 0.1), onChest(g, 0.0 + 0.03 * jar, 0.02, 0.36 - 0.05 * jar), a), T = foe(g, ctx), hh = onChest(g, -0.3, -0.24, 0.1);
  tool(R, h, mix(toward(hh, [T[0], T[1] + 0.25, T[2]]), chestDir(g, 0.3, 1, 0.2), a), chestDir(g, 1, 0, 0)); W.grip[R] = 0.98;
  W.chestYaw = -0.32 + 0.2 * a; W.lean = 0.04 - 0.07 * jar; W.fwd = -0.04 * jar; W.speed = 0;
  if (st.t - dt < st.late + 0.7 * 0.32 && st.t >= st.late + 0.7 * 0.32) W.cue = 'clang'; return u >= 1;
} });

define('block', { layer: 'full', loop: false, moves: true, fast: true, in: 0.12, out: 0.35, grips: arms, make: (o) => state(o, { late: o.late ?? 0.2 }), update(g, st, dt, ctx) {
  // the shield goes out to meet the blow (opts.high: up over the head); it lands: the arm is driven in, the trunk rocks back, the knees take it, the head is down behind the rim
  st.t += dt; const u = (st.t - st.late) / 0.85, out = pulse(u, 0, 0.26, 0.3, 0.5), jar = pulse(u, 0.28, 0.32, 0.4, 0.8), hit = pulse(u, 0.28, 0.44, 0.5, 0.92), hi = st.o.high ? 1 : 0; guard(g, st, dt, ctx, 1, true, false);
  tool(L, onChest(g, 0.2 - 0.1 * out, -0.02 + (0.1 + 0.4 * hi) * out, 0.33 + (0.12 - 0.1 * hi) * out - 0.1 * jar), chestDir(g, -1, 0.1 + 0.3 * hi * out, 0.25), chestDir(g, 0, -0.6 * hi * out, -1)); W.grip[L] = 0.98;
  W.lean = 0.04 - 0.09 * hit; W.fwd = 0.04 * out - 0.09 * hit; W.drop = 0.05 * hit; W.headPitch = 0.18 * Math.max(out, hit); W.chestPitch = 0.12 + 0.06 * out - 0.08 * hit; W.speed = 0;
  if (st.t - dt < st.late + 0.85 * 0.3 && st.t >= st.late + 0.85 * 0.3) W.cue = 'thud'; return u >= 1;
} });
