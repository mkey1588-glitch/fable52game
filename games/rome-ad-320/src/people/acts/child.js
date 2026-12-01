// Children: skip, dodge, throw and catch (a ball), hoop (bowling a hoop with a stick), knucklebones, tug and tugged (a child at an adult's hand).
import { define, family, frame } from './play.js';
import { W, L, R, TAU, armK, state, tick, crossed, at, dir, mix, add, toward, palm, tool, look, hold, foot, pulse, sstep, face, bearing, clamp, dist, set3 } from './core.js';
import { onChest, onHead, onHip, chestDir } from './body.js';

family('child');
const walk = (g) => 1 - g.idle;

define('skip', { layer: 'gait', loop: true, walk: 1.9, kind: 'child', make: (o) => state(o), update(g, st, dt) {
  // a hop on every step: the knee of the free leg thrown up, the body bouncing, the arms swinging wide
  const w = walk(g), ph = g.phase, hop = Math.pow(0.5 - 0.5 * Math.cos(2 * TAU * (ph + 0.1)), 1.5);
  for (let s = 0; s < 2; s++) { const p = (ph + s * 0.5) % 1, sw = p < 0.4 ? Math.sin(Math.PI * p / 0.4) : 0; foot(s, 0.09 * sw * w, 0, 0, 0.3 * sw * w); }
  W.rise = 0.075 * hop * w; W.swingK = 1.35; W.strideK = 0.86; W.speed = 1.9; W.chestPitch = -0.03; W.headRoll = 0.06 * Math.sin(TAU * ph) * w;
} });

define('dodge', { layer: 'gait', loop: false, in: 0.08, out: 0.3, kind: 'child', walk: 2.4, make: (o) => state(o), update(g, st, dt) {
  // a sudden swerve: the body thrown to one side and ducked under the reaching hand, then up and on (opts.dir: 1 left, -1 right)
  st.t += dt; const u = st.t / 0.75, a = pulse(u, 0, 0.3, 0.45, 1), d = st.o.dir || (st.k > 0.5 ? 1 : -1);
  W.sway = 0.24 * d * a; W.roll = -0.2 * d * a; W.chestRoll = -0.3 * d * a; W.drop = 0.1 * a; W.chestPitch = 0.25 * a; W.twist = 0.15 * d * a; hold(d > 0 ? L : R, 0.6, 0.8, 0.9 * a); armK(d > 0 ? L : R, a);
  return u >= 1;
} });

define('throw', { layer: 'upper', loop: false, still: true, pair: 'catch', dist: 3, kind: 'child', pairKind: 'child', fast: true, in: 0.2, make: (o) => state(o), update(g, st, dt, ctx) {
  // the ball drawn back behind the ear, the weight on the back foot; the shoulder comes through first, then elbow and hand; let go; follow through
  st.t += dt; const u = st.t / 1.4, back = pulse(u, 0.05, 0.36, 0.42, 0.5), fw = sstep(0.42, 0.62, u) * (1 - sstep(0.75, 1, u)), T = ctx.other ? onChest(ctx.other, 0, 0.1, 0.3) : ctx.target || at(g, 0, 1.2, 4);
  const p = mix(mix(onChest(g, -0.2, -0.05, 0.22), onChest(g, -0.3, 0.42, -0.14), back), onChest(g, -0.12, 0.3, 0.52), fw);
  palm(R, p, chestDir(g, 0, 0.9 - 1.1 * fw, 0.2 + fw), chestDir(g, 0.3, 0.2 + 0.4 * fw, 1 - 0.8 * fw)); armK(R, 1 - sstep(0.8, 1, u)); W.grip[R] = 0.55 * (1 - sstep(0.56, 0.6, u)); st.has = u < 0.58;
  W.chestYaw = -0.4 * back + 0.35 * fw; W.chestPitch = -0.06 * back + 0.14 * fw; W.sway = -0.03 * back + 0.03 * fw; hold(L, 0.9 * back, 0.4, 0.2); armK(L, back);
  look(T); if (st.t - dt < 1.4 * 0.58 && st.t >= 1.4 * 0.58) W.cue = 'throw'; return u >= 1;
}, grips(g, st, G) { G.ball = G.R; } });

define('catch', { layer: 'upper', loop: false, still: true, kind: 'child', make: (o) => state(o), update(g, st, dt, ctx) {
  // eyes on the ball all the way; the hands come up together where it will arrive, close on it and give towards the chest with its weight
  st.t += dt; const u = st.t / 1.9, a = sstep(0.3, 0.6, u) * (1 - sstep(0.86, 1, u)), hit = sstep(0.7, 0.74, u), give = pulse(u, 0.7, 0.78, 0.84, 0.95);
  const C = ctx.hand || onChest(g, 0, 0.14, 0.4 - 0.14 * give), ball = (ctx.prop && ctx.prop.ball) || (ctx.other ? face(g, ctx) : at(g, 0, 1.5, 3));
  for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1; palm(s, [C[0] + Math.cos(g.yaw) * sg * (0.1 - 0.05 * hit) * g.s, C[1], C[2] - Math.sin(g.yaw) * sg * (0.1 - 0.05 * hit) * g.s], dir(g, -sg * 0.3, 0.6, 0.7), dir(g, -sg * 0.8, 0, 0.6)); armK(s, a); W.grip[s] = 0.1 + 0.4 * hit; }
  st.has = u > 0.72; W.chestPitch = 0.05 * a - 0.05 * give; look(u < 0.72 ? ball : C); if (st.t - dt < 1.9 * 0.72 && st.t >= 1.9 * 0.72) W.cue = 'catch'; return u >= 1;
}, grips(g, st, G) { const o = G.ball || (G.ball = frame()); for (let i = 0; i < 3; i++) o.pos[i] = (G.L.pos[i] + G.R.pos[i]) / 2; } });

define('hoop', { layer: 'upper', loop: true, walk: 2.3, kind: 'child', make: (o) => state(o, { roll: 0 }), update(g, st, dt) {
  // a hoop bowled along at the right side: the stick held out to it, a tap on its rim every other step, eyes on it, the body bent after it
  st.t += dt; st.roll += g.v * dt / (0.3 * g.s); const tap = pulse((g.phase * 1) % 1, 0.0, 0.08, 0.1, 0.22) * walk(g);
  const H = at(g, -0.36, 0.3, 0.72), tip = add(H, dir(g, 0, 0.9, -0.5), 0.3 * g.s), hand = onChest(g, -0.3, -0.16, 0.34 + 0.07 * tap);
  tool(R, hand, toward(hand, tip), dir(g, 1, 0, 0)); W.grip[R] = 0.9; W.chestPitch = 0.12; W.chestYaw = -0.1; W.speed = 2.3; look(H);
  if (tap > 0.9 && !st.tp) W.cue = 'tap'; st.tp = tap > 0.9;
}, grips(g, st, G) { const o = G.hoop || (G.hoop = frame()), c = Math.cos(st.roll), s = Math.sin(st.roll), f = dir(g, 0, 0, 1), l = dir(g, 1, 0, 0), p = at(g, -0.36, 0.3, 0.72);
  for (let i = 0; i < 3; i++) { o.pos[i] = p[i]; o.x[i] = f[i] * c + (i === 1 ? -s : 0); o.y[i] = f[i] * s + (i === 1 ? c : 0); o.z[i] = l[i]; } G.rodR = G.R; } });

define('knucklebones', { layer: 'full', loop: true, kind: 'child', in: 0.6, make: (o) => state(o), update(g, st, dt, ctx) {
  // squatting over the game: the bones tossed up from the palm, the hand turned over under them, the ones that fell picked up again
  const ph = tick(st, dt, 3.2 + st.k), toss = pulse(ph, 0.1, 0.18, 0.2, 0.3), flip = sstep(0.2, 0.3, ph) * (1 - sstep(0.5, 0.58, ph)), pick = pulse(ph, 0.6, 0.72, 0.8, 0.92);
  W.posture = st.P || (st.P = { kind: 'squat' });
  const play = at(g, -0.06, 0.34 + 0.1 * toss, 0.4), ground = at(g, -0.12 + 0.16 * Math.sin(st.n * 2.4), 0.06, 0.4);
  palm(R, mix(play, ground, pick), dir(g, 0.3, -0.5 * pick, 0.9), dir(g, Math.sin(Math.max(flip, pick) * 3.1), Math.cos(Math.max(flip, pick) * 3.1), 0.1)); W.grip[R] = 0.35 - 0.25 * toss + 0.4 * pick; W.chestPitch = 0.3 * pick;
  palm(L, at(g, 0.14, 0.4, 0.36), dir(g, -0.4, -0.6, 0.7), dir(g, -0.6, -0.5, -0.4)); W.grip[L] = 0.3;
  if (ctx.other && ph > 0.92) look(face(g, ctx)); else look(pick > 0.3 ? ground : at(g, -0.06, 0.4 + 0.35 * toss, 0.4));
  if (crossed(st, 0.18)) W.cue = 'toss'; else if (crossed(st, 0.32)) W.cue = 'catch';
} });

// the hand an adult and a child share: out from the adult's side towards the child, at the child's reach
const shared = (adult, child, pull) => { const dx = child.x - adult.x, dz = child.z - adult.z, d = Math.hypot(dx, dz) || 1, r = (0.28 + 0.05 * pull) * adult.s; return [adult.x + dx / d * r, adult.y + Math.min(0.87 * adult.s, 1.75 * child.s), adult.z + dz / d * r]; };
define('tug', { layer: 'full', loop: true, kind: 'child', pair: 'tugged', pairAt: [0.5, 0.05, 0], braced: true, make: (o) => state(o), update(g, st, dt, ctx) {
  // a child hanging on an adult's hand: leaning away with its whole weight towards what it wants, pulling in jerks, looking up, then at the thing
  const ph = tick(st, dt, 1.1 + 0.3 * st.k), o = ctx.other, pull = st.pull = 0.5 - 0.5 * Math.cos(TAU * ph), T = ctx.target || at(g, 0, 0.8, 4);
  const M = o ? shared(o, g, pull) : at(g, -0.4, 1.0, 0), b = bearing(g, M), s = b > 0 ? L : R, sg = s ? -1 : 1;
  tool(s, M, [0, 1, 0], dir(g, -sg, 0, 0)); W.grip[s] = 0.9; W.roll = sg * 0.1 + sg * 0.05 * pull; W.sway = -sg * (0.05 + 0.03 * pull); W.chestRoll = sg * 0.12; W.bal = 0; W.rise = 0.02 * pull;
  hold(1 - s, 0.9 + 0.3 * pull, 0.3, 0.3); W.talk = 0.6; if (st.n % 3 === 2 && o) look(face(g, ctx)); else look(T);
} });
define('tugged', { layer: 'upper', loop: true, still: true, make: (o) => state(o), update(g, st, dt, ctx) {
  // the adult whose hand is pulled: the arm drawn out and down to the child, the shoulder dipping with each jerk, a look down
  st.t += dt; const o = ctx.other, pull = o && o.acts && o.acts.list[0] ? (o.acts.list[0].state.pull || 0) : 0, M = o ? shared(g, o, pull) : at(g, 0.32, 0.8, 0), s = bearing(g, M) > 0 ? L : R, sg = s ? -1 : 1;
  palm(s, M, add(dir(g, sg * 0.5, -1, 0), [0, 0, 0], 0), dir(g, 0.2 * sg, 0, -1)); W.grip[s] = 0.7; W.chestRoll = -sg * (0.04 + 0.03 * pull); W.sway = sg * 0.015 * pull;
  if ((st.t * 0.2) % 1 > 0.5 && o) look(face(g, ctx));
} });
