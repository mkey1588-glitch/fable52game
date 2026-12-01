// Work at a spot (1): knead, hammer, pour, sweep, weigh. The hands work at ctx.hand (the spot's hand point).
import { define, family, shaftFrame, frame } from './play.js';
import { W, L, R, bend, state, tick, crossed, eyes, work, at, off, dir, mix, toward, palm, tool, look, stance, blow, stroke, pulse, sstep, osc } from './core.js';

family('work');
define('knead', { layer: 'full', loop: true, bench: 0.88, benchAt: 0.5, make: (o) => state(o), update(g, st, dt, ctx) {
  // the heels of both hands drive the dough away and down, the weight of the trunk behind them; every fourth push it is folded back
  const ph = tick(st, dt, 1.1 + 0.3 * st.k), H = work(g, ctx, 0, 0.9, 0.42), fold = st.n % 4 === 3 ? pulse(ph, 0.05, 0.3, 0.45, 0.7) : 0, pu = stroke(ph, 0.58);
  for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1;
    palm(s, off(g, H, sg * (0.09 - 0.03 * fold), 0.035 - 0.03 * pu + 0.07 * fold, -0.1 + 0.17 * pu - 0.1 * fold * s), dir(g, -sg * 0.25, -0.2 - 0.3 * pu, 1), dir(g, 0, -1, 0.15));
    W.grip[s] = 0.3 + 0.25 * fold; }
  W.chestPitch = 0.26 + 0.17 * pu; W.fwd = 0.035 * pu; W.bal = 0.5; W.drop = 0.02 * pu; stance(0.07, 0.03, 0);
  eyes(g, st, dt, H, 9); if (crossed(st, 0.5)) W.cue = 'press';
} });

define('hammer', { layer: 'full', loop: true, fast: true, bench: 0.85, benchAt: 0.46, make: (o) => state(o), update(g, st, dt, ctx) {
  // three blows and a light tap on the anvil; the head is lifted over the right shoulder and thrown down, the knees give at the hit
  const ph = tick(st, dt, 0.78 + 0.14 * st.k), H = work(g, ctx, 0.02, 0.86, 0.46), A = [1, 1, 0.9, 0.32][st.n % 4], h = blow(ph, 0.52, 0.68) * A;
  const tip = off(g, H, -0.1 * h, 0.72 * h + 0.012, -0.3 * h + 0.07 * Math.sin(Math.PI * h));
  tool(R, tip, dir(g, 0.45 - 0.5 * h, -0.12 + 1.1 * h, 0.9 - 1.5 * h), dir(g, 1, 0, 0.2), 0.3); W.grip[R] = 0.95;
  tool(L, off(g, H, 0.04, 0.012, 0), dir(g, -0.8, -0.1, 0.55), dir(g, 0, -1, 0), 0.34); W.grip[L] = 0.85;      // tongs hold the work
  W.chestPitch = 0.2 + 0.12 * (1 - h); W.chestYaw = -0.16 * h; W.rise = 0.015 * h; W.sway = -0.02 * h; W.fwd = 0.03 * (1 - h);
  stance(0.1, 0.05, 0.02 + 0.03 * (1 - h) * A); eyes(g, st, dt, H, 14);
  if (crossed(st, 0.68)) W.cue = A > 0.5 ? 'strike' : 'tap';
}, grips(g, st, G) { G.hammer = G.R; G.tongs = G.L; } });

define('pour', { layer: 'full', loop: true, bench: 0.88, benchAt: 0.5, make: (o) => state(o), update(g, st, dt, ctx) {
  // lift the jug from the counter with both hands, tip it over the rim, hold while it runs, right it, set it down
  const ph = tick(st, dt, 5.2 + st.k), H = work(g, ctx, 0, 0.9, 0.45), up = pulse(ph, 0.04, 0.2, 0.78, 0.94), tilt = st.tilt = pulse(ph, 0.2, 0.36, 0.66, 0.8);
  const J = off(g, H, -0.03, 0.12 + 0.17 * up, -0.2 + 0.04 * tilt);
  palm(R, off(g, J, -0.11, 0.02 + 0.1 * tilt, -0.03), dir(g, 0.5, 0.1 - 0.5 * tilt, 0.85), dir(g, 1, 0.1, 0)); W.grip[R] = 0.8;       // the handle
  palm(L, off(g, J, 0.09, -0.09 - 0.03 * tilt, 0.07), dir(g, -0.7, 0.1, 0.7), dir(g, -0.5, 0.85, -0.1)); W.grip[L] = 0.25;           // under the belly
  W.chestPitch = 0.1 + 0.08 * up + 0.07 * tilt; W.sway = 0.015 * tilt; stance(0.03, 0.03, 0);
  if (up > 0.3) look(H); else eyes(g, st, dt, J, 3);
  if (crossed(st, 0.36)) W.cue = 'pour'; else if (crossed(st, 0.66)) W.cue = 'pour-end'; else if (crossed(st, 0.94)) W.cue = 'set-down';
}, grips(g, st, G) {                                   // the jug: between the hands, tipped forward by st.tilt
  const J = G.jug || (G.jug = frame()), t = (st.tilt || 0) * 1.1, c = Math.cos(t), s = Math.sin(t), f = dir(g, 0, 0, 1), l = dir(g, 1, 0, 0);
  for (let i = 0; i < 3; i++) { J.pos[i] = (G.L.pos[i] + G.R.pos[i]) / 2; J.x[i] = l[i]; J.y[i] = (i === 1 ? c : 0) + f[i] * s; J.z[i] = f[i] * c - (i === 1 ? s : 0); }
} });

define('sweep', { layer: 'full', loop: true, make: (o) => state(o), update(g, st, dt, ctx) {
  // the brush is drawn over the ground on the right side towards the feet, lifted a little and carried out again; the trunk turns with it
  const ph = tick(st, dt, 1.35 + 0.4 * st.k), u = stroke(ph, 0.56), back = ph > 0.56 ? Math.sin(Math.PI * (ph - 0.56) / 0.44) : 0;
  const tip = at(g, -0.5 + 0.5 * u, 0.02 + 0.06 * back, 0.85 - 0.4 * u - 0.08 * back), top = at(g, -0.06 + 0.1 * u, 1.2, 0.22 - 0.06 * u), ax = toward(tip, top), low = mix(top, tip, 0.3);
  tool(L, mix(top, tip, 0.04), ax, dir(g, -1, 0, 0.3)); tool(R, low, ax, dir(g, 1, 0, 0.3)); W.grip[L] = W.grip[R] = 0.9;
  W.chestYaw = -0.3 + 0.34 * u; W.chestPitch = bend(g, low, 0.16); W.sway = -0.04 + 0.06 * u; stance(0.04, 0.05, 0.02);
  eyes(g, st, dt, tip, 6); if (crossed(st, 0.06)) W.cue = 'sweep';
}, grips(g, st, G) { shaftFrame(g, G.broom || (G.broom = frame()), L, R); } });

define('weigh', { layer: 'full', loop: true, make: (o) => state(o), update(g, st, dt, ctx) {
  // the steelyard hangs from the raised left hand; the right puts the goods in the pan, slides the weight along the beam and waits for it to settle
  const ph = tick(st, dt, 7 + 2 * st.k), H = work(g, ctx, 0, 0.9, 0.42), up = pulse(ph, 0.02, 0.14, 0.9, 0.98);
  const hang = at(g, 0.17, 1.02 + 0.36 * up, 0.34), pan = off(g, hang, 0.1, -0.38, 0), beam = off(g, hang, 0, -0.06, 0);
  tool(L, hang, dir(g, 0, 1, 0), dir(g, -0.4, 0, 0.9)); W.grip[L] = 0.9;
  const put = pulse(ph, 0.16, 0.3, 0.34, 0.44), sl = pulse(ph, 0.46, 0.56, 0.84, 0.92), fine = sl * (0.5 + 0.5 * Math.sin(st.t * 2.3)) * (1 - sstep(0.6, 0.78, ph));
  const rest = off(g, H, -0.2, 0.03, -0.08), hand = mix(mix(rest, pan, put), off(g, beam, -0.2 - 0.07 * fine, 0.02, 0.02), sl);
  palm(R, hand, dir(g, 0.6, -0.3 * put, 0.7), dir(g, 0.3, -0.9 + 0.5 * sl, 0)); W.grip[R] = 0.35 + 0.45 * Math.max(put, sl);
  W.chestPitch = 0.06 + 0.06 * put; W.sway = 0.02 * up; W.headRoll = 0.08 * sl;
  if (ph > 0.14 && ph < 0.44) look(pan); else if (sl > 0.2) look(beam); else eyes(g, st, dt, H, 3);
  if (crossed(st, 0.32)) W.cue = 'set-down'; else if (crossed(st, 0.8)) W.cue = 'settle';
}, grips(g, st, G) { G.scale = G.L; } });
