// Work at a spot (2): grind, mill-beam, tread, saw, write, cut, stir.
import { define, family, frame, trunkFrame } from './play.js';
import { W, L, R, TAU, bend, state, tick, crossed, eyes, work, at, off, dir, mix, toward, palm, tool, look, hold, stance, foot, blow, stroke, pulse, sstep, osc } from './core.js';

family('work');
define('grind', { layer: 'full', loop: true, bench: 0.8, benchAt: 0.42, make: (o) => state(o), update(g, st, dt, ctx) {
  // the upper stone of a hand mill is walked round by its peg, faster on the pull than on the push; the left hand feeds the eye
  const ph = tick(st, dt, 1.5 + 0.4 * st.k), a = TAU * (ph + 0.045 * Math.sin(TAU * ph)), H = work(g, ctx, -0.05, 0.84, 0.4), c = Math.cos(a), s = Math.sin(a);
  const peg = off(g, H, 0.13 * c, 0.07, 0.13 * s); tool(R, peg, dir(g, 0, 1, 0), dir(g, 0.8, 0, 0.6)); W.grip[R] = 0.95;
  const feed = st.n % 5 === 4 ? pulse(ph, 0.08, 0.4, 0.55, 0.9) : 0;
  palm(L, mix(off(g, H, 0.3, 0.02, -0.08), off(g, H, 0.02, 0.2, 0), feed), dir(g, -0.6, -0.25 * feed, 0.8), dir(g, 0, -1, 0)); W.grip[L] = 0.2 + 0.6 * feed * (1 - sstep(0.45, 0.55, ph));
  W.bal = 0.6; W.chestPitch = bend(g, peg, 0.18, 0.6); W.chestYaw = 0.1 * c; W.sway = 0.03 * c; stance(0.05, 0.04, 0.01);
  eyes(g, st, dt, H, 8); if (crossed(st, 0.25)) W.cue = 'grind'; else if (feed && crossed(st, 0.5)) W.cue = 'pour';
}, grips(g, st, G) { G.crank = G.R; } });

define('mill-beam', { layer: 'gait', loop: true, walk: 0.55, braced: true, make: (o) => state(o), update(g, st, dt) {
  // walking the mill round: both hands on the beam at the chest, the whole body thrown forward against it, short driving steps
  st.t += dt; const push = 0.5 + 0.5 * Math.sin(TAU * g.phase * 2), up = pulse((st.t * 0.11 + st.k) % 1, 0.8, 0.86, 0.94, 1);
  for (let s = 0; s < 2; s++) { palm(s, at(g, s ? -0.2 : 0.2, 1.1, 0.44), dir(g, 0, 0.7, 0.7), dir(g, 0, -0.3, 1)); W.grip[s] = 0.85; }
  W.lean = 0.3 + 0.05 * push; W.chestPitch = 0.22; W.headPitch = 0.22 - 0.4 * up; W.bal = 0; W.strideK = 0.62; W.swingK = 0; W.speed = 0.55; W.drop = 0.05;
}, grips(g, st, G) { trunkFrame(g, G.beam || (G.beam = frame()), 0, 0, 0.5); } });

define('tread', { layer: 'full', loop: true, braced: true, make: (o) => state(o), update(g, st, dt) {
  // a fuller in his vat: the weight goes over one leg, the other lifts and stamps the cloth down; the hands bear on the side walls
  const ph = tick(st, dt, 0.95 + 0.25 * st.k), jump = st.n % 7 === 6, a = jump ? Math.max(0, Math.sin(TAU * ph)) : 0;
  const lf = jump ? a : pulse(ph, 0.04, 0.2, 0.3, 0.44), rf = jump ? a : pulse(ph, 0.54, 0.7, 0.8, 0.94);
  foot(L, 0.17 * lf, 0.03 * lf, 0, 0.5 * lf); foot(R, 0.17 * rf, 0.03 * rf, 0, 0.5 * rf);
  W.sway = jump ? 0 : 0.055 * (rf - lf) + 0.03 * Math.sin(TAU * (ph + 0.12)); W.roll = jump ? 0 : 0.05 * (lf - rf); W.rise = jump ? 0.07 * a : 0.02 * (lf + rf); W.drop = 0.03;
  for (let s = 0; s < 2; s++) { palm(s, at(g, s ? -0.37 : 0.37, 0.98, 0.06), dir(g, 0, -0.1, 1), dir(g, 0, -1, 0)); W.grip[s] = 0.35; }
  W.chestPitch = 0.13; W.bal = 0; eyes(g, st, dt, at(g, 0, 0, 0.3), 5);
  if (crossed(st, 0.44) || crossed(st, 0.94)) W.cue = 'splash';
} });

define('saw', { layer: 'full', loop: true, bench: 0.7, benchAt: 0.45, braced: true, make: (o) => state(o), update(g, st, dt, ctx) {
  // the push cuts: the right shoulder follows the blade down the line, the left hand bears on the board, the trunk rocks with it
  const ph = tick(st, dt, 0.8 + 0.2 * st.k), u = stroke(ph, 0.56), H = work(g, ctx, 0, 0.72, 0.42);
  const a = off(g, H, -0.1, 0.17, -0.28), b = off(g, H, -0.1, 0.06, 0), h = mix(a, b, u);
  tool(R, h, toward(a, b), dir(g, 1, 0, 0)); W.grip[R] = 0.95;
  palm(L, off(g, H, 0.17, 0.012, 0), dir(g, -0.3, 0, 1), dir(g, 0, -1, 0)); W.grip[L] = 0.15;
  W.bal = 0.35; W.chestPitch = bend(g, off(g, H, 0.17, 0.05, 0.02), 0.3, 0.35) + 0.06 * u; W.chestYaw = -0.14 + 0.24 * u; W.fwd = 0.02 * u; stance(0.2, 0.04, 0.04);
  eyes(g, st, dt, H, 12); if (crossed(st, 0.04)) W.cue = 'saw';
}, grips(g, st, G) { G.saw = G.R; } });

define('write', { layer: 'full', loop: true, make: (o) => state(o), update(g, st, dt, ctx) {
  // stylus on a wax tablet: short strokes running along the line, back for the next line, a pause to think with the stylus lifted
  const ph = tick(st, dt, 2.3 + 0.5 * st.k), think = st.n % 4 === 3, T = ctx.hand ? work(g, ctx) : at(g, 0.07, 1.13, 0.29), u = pulse(ph, 0.06, 0.86, 0.9, 1), wr = think ? 0 : pulse(ph, 0.04, 0.1, 0.84, 0.9);
  const row = ((st.n % 4) + sstep(0.9, 1, ph)) % 4, down = 0.012 * (row < 3 ? row : 3 * (4 - row) / 1);
  const tip = off(g, T, 0.055 - 0.12 * u + 0.005 * Math.sin(st.t * 21) * wr, 0.012 + 0.05 * (1 - wr) + 0.004 * Math.abs(Math.sin(st.t * 13)) * wr, 0.02 - down + 0.006 * Math.sin(st.t * 27) * wr);
  const ax = dir(g, 0.35, -0.8, 0.45); palm(R, off(g, tip, -0.035, 0.08, -0.045), ax, dir(g, 0.8, -0.3, -0.5)); W.grip[R] = 0.75;                 // held as a pen is: along the fingers
  if (ctx.hand) { palm(L, off(g, T, 0.13, 0.012, 0), dir(g, -0.4, 0, 1), dir(g, 0, -1, 0)); W.grip[L] = 0.15; }
  else { palm(L, off(g, T, 0.1, -0.025, -0.02), dir(g, -0.8, 0.1, 0.6), dir(g, -0.2, 0.95, -0.2)); W.grip[L] = 0.45; }                       // the tablet lies on the left hand
  W.chestPitch = 0.08; if (think && ph > 0.15 && ph < 0.8) look(ctx.target || at(g, -1.5, 1.7, 3)); else look(T);
  if (crossed(st, 0.06) && !think) W.cue = 'scratch';
}, grips(g, st, G) { const S = G.stylus || (G.stylus = frame()), H = G.R; for (let i = 0; i < 3; i++) { S.pos[i] = H.pos[i]; S.x[i] = H.x[i]; S.y[i] = H.z[i]; S.z[i] = -H.y[i]; } G.tablet = G.L; } });

define('cut', { layer: 'full', loop: true, fast: true, bench: 0.88, benchAt: 0.46, make: (o) => state(o), update(g, st, dt, ctx) {
  // chopping on a block: quick short blows of the knife working along the piece, the left hand holding it and backing away from the edge
  const ph = tick(st, dt, 0.46 + 0.12 * st.k), k = st.n % 9, clear = k === 8 ? pulse(ph, 0.05, 0.45, 0.6, 0.95) : 0, h = k === 8 ? 0.6 * clear : blow(ph, 0.45, 0.66), H = work(g, ctx, 0, 0.9, 0.4);
  const adv = 0.016 * (k < 8 ? k + sstep(0.7, 1, ph) : 8 * (1 - sstep(0.1, 0.9, ph)));
  tool(R, off(g, H, -0.05 + adv - 0.14 * clear, 0.012 + 0.2 * h, 0.07), dir(g, 0.3, 0.55 * h, 1), dir(g, 1, 0, -0.3), 0.2); W.grip[R] = 0.95;
  palm(L, off(g, H, 0.07 + adv, 0.03, 0.04), dir(g, -0.5, -0.5, 0.7), dir(g, -0.2, -0.9, 0.2)); W.grip[L] = 0.6;
  W.chestPitch = 0.2 + 0.03 * (1 - h); W.headPitch = 0.05; stance(0.04, 0.03, 0);
  eyes(g, st, dt, H, 11); if (k < 8 && crossed(st, 0.66)) W.cue = 'chop'; else if (k === 8 && crossed(st, 0.3)) W.cue = 'scrape';
}, grips(g, st, G) { G.knife = G.R; } });

define('stir', { layer: 'full', loop: true, bench: 0.9, benchAt: 0.42, make: (o) => state(o), update(g, st, dt, ctx) {
  // a long spoon walked round the pot, the body circling a little with it; now and then the cook stops and bends to look in
  const ph = tick(st, dt, 1.7 + 0.4 * st.k), peer = st.n % 6 === 5 ? pulse(ph, 0.1, 0.3, 0.7, 0.95) : 0, a = TAU * ph, c = Math.cos(a) * (1 - 0.7 * peer), s = Math.sin(a) * (1 - 0.7 * peer), H = work(g, ctx, -0.06, 0.94, 0.4);
  const top = off(g, H, -0.03 + 0.1 * c, 0.3 + 0.05 * peer, -0.06 + 0.1 * s), dip = off(g, H, -0.05 * c, -0.14, -0.05 * s);
  tool(R, top, toward(dip, top), dir(g, 1, 0, 0.4)); W.grip[R] = 0.9;
  if (st.k > 0.5) hold(L, -0.35, 1.5, 0.55); else { palm(L, off(g, H, 0.26, 0.03, -0.04), dir(g, -0.5, -0.6, 0.6), dir(g, -0.6, -0.7, 0)); W.grip[L] = 0.7; }
  W.chestPitch = bend(g, top, 0.14) + 0.14 * peer; W.chestYaw = 0.07 * c; W.sway = 0.025 * c; stance(0.04, 0.05, 0.02);
  eyes(g, st, dt, H, 7); if (crossed(st, 0.5) && !peer) W.cue = 'stir';
}, grips(g, st, G) { G.spoon = G.R; } });
