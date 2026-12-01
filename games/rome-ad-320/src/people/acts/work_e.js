// Work (5): haul (a rope, hand over hand), row, pole (a boat), drive (reins), fish (a rod).
import { define, family, frame } from './play.js';
import { W, L, R, TAU, bend, state, tick, crossed, eyes, at, ats, sit, off, dir, mix, add, toward, palm, tool, look, stance, pulse, sstep, smooth, set3, bearing, clamp } from './core.js';
import { onChest } from './body.js';

family('work');
const along = (o, pos, ax, x) => { for (let i = 0; i < 3; i++) { o.pos[i] = pos[i]; o.y[i] = ax[i]; } const l = Math.hypot(ax[2], ax[0]) || 1; o.x[0] = ax[2] / l; o.x[1] = 0; o.x[2] = -ax[0] / l;
  o.z[0] = o.x[1] * o.y[2] - o.x[2] * o.y[1]; o.z[1] = o.x[2] * o.y[0] - o.x[0] * o.y[2]; o.z[2] = o.x[0] * o.y[1] - o.x[1] * o.y[0]; return o; };

define('haul', { layer: 'full', loop: true, braced: true, make: (o) => state(o, { ax: [0, 0, 1], at: [0, 0, 0] }), update(g, st, dt, ctx) {
  // hand over hand: one hand takes the rope at arm's length and draws it to the body while the other goes out; the back leans against the pull
  const ph = tick(st, dt, 1.25 + 0.3 * st.k), A = ctx.hand || at(g, 0, 2.7, 1.5), C = onChest(g, 0, 0.02, 0.14), u = toward(C, A), far = add(C, u, 0.54 * g.s), near = add(C, u, 0.16 * g.s);
  for (let k = 0; k < 2; k++) { const hp = (ph + k * 0.5) % 1, pull = hp < 0.5, e = smooth(pull ? hp * 2 : (hp - 0.5) * 2), p = pull ? mix(far, near, e) : mix(near, far, e), sg = k ? -1 : 1;
    if (!pull) { const o = Math.sin(Math.PI * e) * 0.06; p[0] += Math.cos(g.yaw) * sg * o; p[2] -= Math.sin(g.yaw) * sg * o; } else set3(st.at, p);
    tool(k, p, u, dir(g, -sg, 0, 0.2)); W.grip[k] = pull ? 0.95 : 0.35; }
  const tug = 0.5 - 0.5 * Math.cos(TAU * 2 * ph); set3(st.ax, u);
  W.lean = -0.12 - 0.07 * tug; W.chestPitch = -0.04; W.fwd = -0.05 - 0.03 * tug; W.bal = 0; stance(0.24, 0.05, 0.08 + 0.03 * tug);
  eyes(g, st, dt, A, 6); if (crossed(st, 0.02) || crossed(st, 0.52)) W.cue = 'heave';
}, grips(g, st, G) { along(G.rope || (G.rope = frame()), st.at, st.ax); } });

define('row', { layer: 'full', loop: true, make: (o) => state(o, { ax: [1, 0, 0] }), update(g, st, dt, ctx) {
  // seated: reach forward and drop the blade in, drive with legs and back until the handle is at the chest, lift it out, swing forward again
  const ph = tick(st, dt, 2.7 + 0.4 * st.k), d = ph < 0.45 ? smooth(ph / 0.45) : 1 - smooth((ph - 0.45) / 0.55), wet = pulse(ph, 0, 0.05, 0.4, 0.47), rec = pulse(ph, 0.5, 0.57, 0.9, 0.98);
  sit(g, 0.3); const h = 0.66 + 0.05 * wet - 0.04 * rec, f = 0.6 - 0.4 * d, P = ctx.hand || ats(g, 0.8, 0.62, 0.22), mid = ats(g, -0.02, h, f);
  for (let k = 0; k < 2; k++) { palm(k, ats(g, k ? -0.13 : 0.09, h, f), dir(g, 0, -0.45, 0.9), dir(g, 0, -0.9, -0.45)); W.grip[k] = 0.9; }
  W.lean = 0.27 - 0.57 * d; W.chestPitch = 0.2 - 0.3 * d; W.headYaw = st.n % 3 === 2 ? 1.0 * pulse(ph, 0.55, 0.65, 0.8, 0.9) : 0;
  set3(st.ax, toward(mid, P)); look(at(g, 0, 1.0, 6)); if (crossed(st, 0.04)) W.cue = 'catch'; else if (crossed(st, 0.46)) W.cue = 'release';
}, grips(g, st, G) { const o = G.oar || (G.oar = frame()); along(o, G.R.pos, st.ax); } });

define('pole', { layer: 'full', loop: true, braced: true, make: (o) => state(o, { B: [0, 0, 0], ax: [0, 1, 0] }), update(g, st, dt) {
  // the pole is set on the bed ahead, the punter leans on it and the boat goes away under him; then it is drawn up hand over hand and swung forward
  const ph = tick(st, dt, 5 + st.k), push = sstep(0.1, 0.6, ph), up = pulse(ph, 0.6, 0.86, 0.9, 1.0), drawn = sstep(0.6, 0.9, ph), plant = sstep(0.9, 1, ph);
  const B = at(g, -0.5, -1.4 + 1.15 * up + 0.1 * (ph < 0.1 ? 1 - sstep(0, 0.1, ph) : 0), 1.0 - 1.9 * push + 1.9 * drawn);
  const Hp = at(g, -0.2, 1.3 - 0.3 * push * (1 - drawn), 0.24 + 0.14 * push * (1 - drawn)), ax = toward(B, Hp), climb = up * Math.sin(TAU * 3 * drawn) * 0.12;
  tool(L, add(Hp, ax, climb * g.s), ax, dir(g, -1, 0, 0.2)); tool(R, add(Hp, ax, (-0.36 - climb) * g.s), ax, dir(g, 1, 0, 0.2)); W.grip[L] = W.grip[R] = 0.9;
  W.bal = 0.2; W.chestPitch = bend(g, add(Hp, ax, -0.42 * g.s), 0.1, 0.2) + 0.1 * push * (1 - drawn); W.chestYaw = -0.25; W.sway = -0.03; stance(0.25, 0.07, 0.05 + 0.05 * push * (1 - drawn));
  set3(st.B, B); set3(st.ax, ax); look(up > 0.3 ? at(g, -0.5, 0, 2) : at(g, 0, 1, 8)); if (crossed(st, 0.08)) W.cue = 'plant'; else if (crossed(st, 0.62)) W.cue = 'pull';
}, grips(g, st, G) { along(G.pole || (G.pole = frame()), st.B, st.ax); } });

define('drive', { layer: 'full', loop: true, make: (o) => state(o, { ax: [0, 0, 1] }), update(g, st, dt, ctx) {
  // reins in both fists, giving and taking with the animal's step; a flick now and then; one rein drawn back to turn towards ctx.target
  const ph = tick(st, dt, 9 + 3 * st.k), stand = st.o.stand, flick = pulse(ph, 0.5, 0.53, 0.535, 0.56), lift = pulse(ph, 0.44, 0.52, 0.53, 0.56), turn = ctx.target ? clamp(bearing(g, ctx.target), -0.6, 0.6) : 0;
  if (!stand) sit(g, 0.5); const y = (stand ? 1.08 : 0.9) + 0.13 * lift - 0.05 * flick, give = 0.02 * Math.sin(st.t * 12), bit = ctx.hand || at(g, 0, 0.9, 2.4);
  for (let k = 0; k < 2; k++) { const sg = k ? -1 : 1, p = (stand ? at : ats)(g, sg * 0.09, y, 0.36 + give - 0.1 * Math.max(0, turn * sg)); tool(k, p, dir(g, 0, 0.75, 0.65), dir(g, -sg, 0, 0)); W.grip[k] = 0.85; }
  W.roll = 0.025 * Math.sin(st.t * 1.7 + st.k * 5); W.rise = 0.008 * Math.sin(st.t * 7.3); W.chestPitch = 0.06 + 0.06 * lift; W.chestYaw = 0.15 * turn;
  set3(st.ax, toward(at(g, 0, y, 0.36), bit)); eyes(g, st, dt, ctx.target || at(g, 0, 1.2, 12), 9); if (crossed(st, 0.535)) W.cue = 'flick';
}, grips(g, st, G) { const o = G.reins || (G.reins = frame()), m = mix(G.L.pos, G.R.pos, 0.5); along(o, m, st.ax); } });

define('fish', { layer: 'full', loop: true, make: (o) => state(o), update(g, st, dt, ctx) {
  // the rod held out over the water, still for a long time; a twitch of the tip; every third time a strike, the rod swung up and in, then cast again
  const ph = tick(st, dt, 10 + 3 * st.k), big = st.n % 3 === 2, jig = pulse(ph, 0.3, 0.32, 0.33, 0.37), strike = big ? pulse(ph, 0.6, 0.63, 0.74, 0.8) : 0, back = big ? pulse(ph, 0.8, 0.86, 0.87, 0.9) : 0;
  const a = 0.36 + 0.03 * Math.sin(st.t * 0.7) + 0.2 * jig + 0.75 * strike + 1.5 * back, p = at(g, -0.2, 1.02 + 0.16 * strike + 0.25 * back, 0.3 - 0.1 * strike - 0.12 * back), fl = ctx.target || at(g, 0, 0, 3.4);
  tool(R, p, dir(g, -0.04, Math.sin(a), Math.cos(a)), dir(g, 1, 0, 0)); W.grip[R] = 0.85;
  palm(L, mix(at(g, 0.2, 0.98, 0.1), at(g, -0.02, 1.2, 0.36), strike), dir(g, -0.5, 0.2, 0.8), dir(g, -0.8, 0, -0.3)); W.grip[L] = 0.3 + 0.4 * strike;
  W.chestPitch = 0.04 - 0.1 * strike - 0.12 * back; W.chestYaw = -0.15 * back; W.sway = 0.03 * Math.sin(st.t * 0.37 + st.k * 4); stance(0.06, 0.05, 0.01);
  if (strike > 0.3) look(add(p, dir(g, 0, Math.sin(a), Math.cos(a)), 2)); else look(fl);
  if (big && crossed(st, 0.63)) W.cue = 'strike'; else if (big && crossed(st, 0.9)) W.cue = 'cast'; else if (crossed(st, 0.33)) W.cue = 'jig';
}, grips(g, st, G) { G.rod = G.R; } });
