// The arena and the watch (2): net-cast, trident, stagger, kneel-down, yield, triumph, referee, at-ease, attention.
import { define, family, frame, shaftFrame } from './play.js';
import { W, L, R, TAU, armK, stepOut, state, tick, at, dir, mix, add, toward, palm, tool, look, hold, foot, stance, pulse, sstep, bearing, clamp, set3, eyes } from './core.js';
import { onChest, onHip, chestDir } from './body.js';
import { guard, arms, foe, foeYaw } from './arena_a.js';
import { settle } from './idle_a.js';

family('arena');
define('net-cast', { layer: 'full', loop: false, moves: true, fast: true, in: 0.25, out: 0.4, make: (o) => state(o), update(g, st, dt, ctx) {
  // the gathered net swings back low and round behind, then is flung out and up with a step, the hand opening to let it spread; the trident stays back in the left
  st.t += dt; const u = st.t / 1.7, back = pulse(u, 0.04, 0.34, 0.4, 0.52), go = sstep(0.4, 0.58, u) * (1 - sstep(0.7, 1, u)), T = foe(g, ctx);
  stance(0.2, 0.07, 0.08); W.yaw = foeYaw(g, ctx); look(T);
  const h = mix(mix(onChest(g, -0.3, -0.22, 0.14), onChest(g, -0.42, -0.34, -0.3), back), onChest(g, -0.04, 0.3, 0.5), go);
  palm(R, h, mix(chestDir(g, 0, -0.6, 0.8), chestDir(g, -0.3, -0.7, -0.6), back), chestDir(g, 0.8, 0.5 * go, 0.3)); W.grip[R] = 0.85 * (1 - sstep(0.55, 0.6, u)) + 0.05; st.has = u < 0.58;
  tool(L, onChest(g, 0.3, -0.1, -0.02), chestDir(g, 0.1, 0.9, 0.4), chestDir(g, -1, 0, 0)); W.grip[L] = 0.95;
  stepOut(L, u, 0.38, 0.57, 0.72, 0.98, 0.2); W.chestYaw = -0.55 * back + 0.5 * go; W.fwd = -0.05 * back + 0.12 * go; W.chestPitch = 0.1 + 0.1 * go; W.speed = 0;
  if (st.t - dt < 1.7 * 0.58 && st.t >= 1.7 * 0.58) W.cue = 'cast'; return u >= 1;
}, grips(g, st, G) { G.net = G.R; G.trident = G.L; } });

define('trident', { layer: 'full', loop: false, moves: true, fast: true, in: 0.25, out: 0.4, pair: 'block', dist: 1.9, make: (o) => state(o), update(g, st, dt, ctx) {
  // two hands on the shaft: drawn back along its own line, then both arms and the body drive it out at him, the leading hand steering the prongs
  st.t += dt; const u = st.t / 1.1, back = pulse(u, 0.03, 0.26, 0.3, 0.4), go = sstep(0.3, 0.46, u) * (1 - sstep(0.58, 0.96, u)), T = foe(g, ctx);
  stance(0.22, 0.07, 0.09); W.yaw = foeYaw(g, ctx); look(T);
  const rear = mix(onChest(g, -0.26, -0.2, 0.0 - 0.14 * back), onChest(g, -0.08, -0.06, 0.3), go), ax = toward(rear, T), lead = add(rear, ax, (0.42 - 0.28 * go) * g.s);
  tool(R, rear, ax, chestDir(g, 0.6, -0.8, 0)); tool(L, lead, ax, chestDir(g, -0.3, -0.95, 0)); W.grip[L] = W.grip[R] = 0.95;
  stepOut(L, u, 0.28, 0.45, 0.6, 0.95, 0.25); W.chestYaw = -0.45 - 0.15 * back + 0.5 * go; W.fwd = -0.05 * back + 0.16 * go; W.drop = 0.05 * go; W.chestPitch = 0.12 + 0.1 * go; W.speed = 0;
  if (st.t - dt < 1.1 * 0.46 && st.t >= 1.1 * 0.46) W.cue = 'strike'; return u >= 1;
}, grips(g, st, G) { shaftFrame(g, G.trident || (G.trident = frame()), R, L, -0.9); } });

define('stagger', { layer: 'full', loop: false, moves: true, fast: true, in: 0.1, out: 0.5, make: (o) => state(o), update(g, st, dt, ctx) {
  // struck: the chest goes back and round, the head after it, the arms fly; two or three stumbling steps backwards with the knees giving, then the feet find the ground again
  st.t += dt; const u = st.t / 1.6, a = pulse(u, 0, 0.08, 0.35, 1), reel = pulse(u, 0.02, 0.12, 0.5, 0.75), d = st.o.dir || (st.k > 0.5 ? 1 : -1);
  W.chestPitch = -0.26 * a; W.chestYaw = 0.45 * d * a; W.lean = -0.1 * a; W.headPitch = -0.25 * pulse(u, 0, 0.06, 0.14, 0.4) + 0.2 * pulse(u, 0.4, 0.6, 0.8, 1); W.roll = 0.07 * d * Math.sin(st.t * 7) * reel; W.drop = 0.1 * reel; W.jaw = 0.5 * a;
  hold(L, 0.5, 0.7, 0.7); armK(L, a); hold(R, -0.2, 0.6, 0.8); armK(R, a); W.grip[L] = W.grip[R] = 0.2;
  W.yaw = foeYaw(g, ctx); W.speed = 1.1 * reel; W.moveYaw = W.yaw + Math.PI + 0.3 * d; W.strideK = 0.7;
  if (st.t - dt <= 0 && st.t > 0) W.cue = 'grunt'; return u >= 1;
} });

define('kneel-down', { layer: 'full', loop: true, in: 0.4, out: 0.6, grips(g, st, G) { G.sword = G.R; }, make: (o) => state(o), update(g, st, dt, ctx) {
  // beaten: down on one knee, propped on the sword - its point in the sand, the hand on it at the raised knee -, the shield arm hanging, head down, the chest heaving
  st.t += dt; W.posture = st.P || (st.P = { kind: 'kneel', one: true }); const br = Math.sin(st.t * 3.4);
  tool(R, at(g, -0.2, 0.56, 0.36), dir(g, 0.05, -1, 0.12), dir(g, 1, 0, 0)); W.grip[R] = 0.9; hold(L, 0.15, 0.35, 0.12); W.grip[L] = 0.4;
  W.chestPitch = 0.34 + 0.05 * br; W.headPitch = 0.35; W.chestRoll = -0.08; W.jaw = 0.25 + 0.15 * br; W.sway = 0.012 * Math.sin(st.t * 0.8);
} });

define('yield', { layer: 'full', loop: true, in: 0.5, out: 0.6, make: (o) => state(o), update(g, st, dt, ctx) {
  // the appeal: on one knee (opts.stand: standing), weapon let go, the left hand raised with the finger up to the giver of the games (ctx.target), the face lifted to him
  st.t += dt; if (!st.o.stand) W.posture = st.P || (st.P = { kind: 'kneel', one: true }); const T = ctx.target || at(g, 0, 6, 10), b = clamp(bearing(g, T), -0.9, 0.9);
  palm(L, onChest(g, 0.3, 0.5 + 0.012 * Math.sin(st.t * 2.6), 0.22), chestDir(g, 0, 1, 0.1), chestDir(g, -0.3, 0, 1)); W.grip[L] = 0.06;
  hold(R, 0.05, 0.25, 0.12); W.grip[R] = 0.1; W.chestYaw = 0.3 * b; W.chestPitch = 0.05; W.headPitch = -0.2; W.jaw = 0.2; look(T);
} });

define('triumph', { layer: 'full', loop: true, in: 0.6, out: 0.6, grips: arms, make: (o) => state(o), update(g, st, dt, ctx) {
  // over the fallen (ctx.hand): one foot forward, the point held down at him, the shield low, the chest still heaving; the eyes go down to him and up to the box (ctx.target) for the answer
  const ph = tick(st, dt, 5.5 + st.k), down = pulse(ph, 0.02, 0.1, 0.36, 0.44), F = ctx.hand || at(g, 0.1, 0.15, 0.85), T = ctx.target || at(g, 0, 6, 10), br = Math.sin(st.t * 3);
  stance(0.2, 0.05, 0.02); const h = onChest(g, -0.26, -0.18, 0.24); tool(R, h, toward(h, F), chestDir(g, 1, 0, 0)); W.grip[R] = 0.95;
  tool(L, onHip(g, 0.3, 0.02, 0.08), dir(g, -1, 0, 0.2), dir(g, 0, 0, -1)); W.grip[L] = 0.9;
  W.chestPitch = 0.03 + 0.025 * br + 0.08 * down; W.jaw = 0.15 + 0.1 * br; W.chestYaw = clamp(bearing(g, T), -0.8, 0.8) * 0.3 * (1 - down); look(down > 0.5 ? F : T);
} });

define('referee', { layer: 'full', loop: true, moves: true, in: 0.25, out: 0.5, make: (o) => state(o), update(g, st, dt, ctx) {
  // the summa rudis: two quick steps in, the rod thrust out level between the fighters, the other hand up flat against the one who presses, the voice raised
  st.t += dt; const in_ = 1 - sstep(0.5, 0.9, st.t), a = sstep(0.15, 0.6, st.t), T = ctx.target || at(g, 0.6, 1.3, 1.2), O = ctx.other ? onChest(ctx.other, 0, 0.1, 0) : at(g, -0.8, 1.3, 1.0);
  const h = onChest(g, -0.24, -0.06, 0.3); tool(R, h, toward(h, [T[0], h[1] + 0.05, T[2]]), chestDir(g, 0.4, -0.9, 0)); armK(R, a); W.grip[R] = 0.95;
  const sh = onChest(g, 0.19, 0.2, 0.02); palm(L, add(sh, toward(sh, O), 0.52 * g.s), [0, 1, 0], toward(sh, O)); armK(L, a); W.grip[L] = 0.03;
  stance(0.16, 0.08, 0.05); W.speed = 1.3 * in_; W.chestPitch = 0.06; W.talk = 1 - 0.6 * sstep(2, 3, st.t); look((st.t * 0.7) % 1 < 0.5 ? O : T);
  if (st.t - dt < 0.6 && st.t >= 0.6) W.cue = 'halt';
}, grips(g, st, G) { G.rodR = G.R; } });

// a spear standing on its butt by the right foot, the hand on the shaft; frame: at the butt, y up the shaft
const spear = (g, st, G) => { const o = G.shaft || (G.shaft = frame()), b = st.butt, h = G.R.pos, ax = toward(b, h), l = Math.hypot(ax[0], ax[2]) || 1e-3;
  for (let i = 0; i < 3; i++) { o.pos[i] = b[i]; o.y[i] = ax[i]; } o.x[0] = Math.cos(g.yaw); o.x[1] = 0; o.x[2] = -Math.sin(g.yaw); o.z[0] = o.x[1] * o.y[2] - o.x[2] * o.y[1]; o.z[1] = o.x[2] * o.y[0] - o.x[0] * o.y[2]; o.z[2] = o.x[0] * o.y[1] - o.x[1] * o.y[0]; };
define('at-ease', { layer: 'full', loop: true, in: 0.6, out: 0.6, grips: spear, make: (o) => state(o, { butt: [0, 0, 0] }), update(g, st, dt) {
  // a soldier standing easy: the weight on one leg, the spear grounded and leaning in the right hand, the left on the hip, the eyes going where they like
  st.t += dt; const x = settle(g, st, dt, 0.9); set3(st.butt, at(g, -0.3, 0, 0.12)); const h = at(g, -0.31 + 0.03 * x, 1.2, 0.2);
  tool(R, h, toward(st.butt, h), dir(g, 1, 0, 0.2)); W.grip[R] = 0.8; palm(L, onHip(g, 0.185, 0.08, 0.03), dir(g, -0.2, -0.75, 0.6), dir(g, -1, 0.1, -0.1)); W.grip[L] = 0.5;
  eyes(g, st, dt, at(g, Math.sin(st.t * 0.3 + st.k * 5) * 5, 1.5, 8), 3);
} });
define('attention', { layer: 'full', loop: true, in: 0.35, out: 0.5, grips: spear, make: (o) => state(o, { butt: [0, 0, 0] }), update(g, st, dt) {
  // at attention: heels together, chest out, chin up, the spear upright at the right side, the left arm straight down, nothing moving but the eyes kept front
  set3(st.butt, at(g, -0.27, 0, 0.07)); const h = at(g, -0.27, 1.16, 0.09); tool(R, h, [0, 1, 0], dir(g, 1, 0, 0.1)); W.grip[R] = 0.95; hold(L, -0.03, 0.04, 0.02); W.grip[L] = 0.45;
  stance(0, -0.035, 0); W.sway = -Math.sin(g.t * 0.9) * 0.018 * g.idle; W.chestPitch = -0.07; W.headPitch = -0.06; W.headYaw = 0; W.swingK = 0; look(at(g, 0, 1.62, 30));
} });
