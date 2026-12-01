// Carrying, layered on walking (2): carry-arm, carry-pole (keeps step with ctx.other), push-cart, lead, stick, lantern.
import { define, family, frame, trunkFrame } from './play.js';
import { W, L, R, TAU, keepStep, state, at, dir, mix, add, toward, palm, tool, look, pulse, set3, damp, dist, clamp, sstep } from './core.js';
import { onChest, onHip, chestDir } from './body.js';

family('carry');
const walk = (g) => 1 - g.idle, beat = (g) => 0.5 - 0.5 * Math.cos(2 * TAU * g.phase);
const along = (o, pos, ax) => { for (let i = 0; i < 3; i++) { o.pos[i] = pos[i]; o.y[i] = ax[i]; } const l = Math.hypot(ax[2], ax[0]) || 1; o.x[0] = ax[2] / l; o.x[1] = 0; o.x[2] = -ax[0] / l;
  o.z[0] = o.x[1] * o.y[2] - o.x[2] * o.y[1]; o.z[1] = o.x[2] * o.y[0] - o.x[0] * o.y[2]; o.z[2] = o.x[0] * o.y[1] - o.x[1] * o.y[0]; return o; };

define('carry-arm', { layer: 'upper', loop: true, walk: 1.1, in: 0.5, out: 0.5, make: (o) => state(o), update(g, st, dt) {
  // a bundle clamped under the right arm, the hand under its front end; the other arm swings wider to balance
  palm(R, onChest(g, -0.21, -0.25, 0.2), chestDir(g, 0.75, 0.1, 0.65), chestDir(g, 0.3, 0.95, 0)); W.grip[R] = 0.5;
  W.chestRoll = -0.03; W.sway = 0.01; W.swingK = 1.25; W.speed = 1.1;
}, grips(g, st, G) { trunkFrame(g, G.bundle || (G.bundle = frame()), -0.25, -0.17, 0.03); } });

define('carry-pole', { layer: 'upper', loop: true, walk: 0.95, pair: 'carry-pole', pairAt: [0, -1.8, 0], in: 0.6, out: 0.6, make: (o) => state(o), update(g, st, dt, ctx) {
  // one end of a pole on the right shoulder (opts.litter: a handle in each hand): the bearers fall into step with one another
  const o = ctx.other, w = walk(g), b = beat(g);
  if (o && w > 0.3 && o.idle < 0.7) keepStep(g, o.phase, dt, 2.5);                                  // same foot at the same time
  if (st.o.litter) { for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1; tool(s, at(g, sg * 0.27, 0.8, 0.04), dir(g, 0, 0.15, 1), dir(g, -sg, 0, 0)); W.grip[s] = 0.95; } W.stoop = 0.15; W.chestPitch = 0.04; }
  else { palm(R, onChest(g, -0.2, 0.31, 0.17), chestDir(g, 0.85, 0.1, -0.4), chestDir(g, 0, -1, 0)); W.grip[R] = 0.7; W.chestRoll = -0.04; W.headRoll = -0.08; W.swingK = 1.1; }
  W.rise = -0.012 * b * w; W.strideK = 0.9; W.speed = o ? clamp(o.v + (dist([o.x, 0, o.z], [g.x, 0, g.z]) - 1.8) * 0.8, 0.5, 1.2) : 0.95;
}, grips(g, st, G) { const o = G.poleEnd || (G.poleEnd = frame()); if (st.o.litter) { const l = dir(g, 1, 0, 0), f = dir(g, 0, 0, 1); for (let i = 0; i < 3; i++) { o.pos[i] = (G.L.pos[i] + G.R.pos[i]) / 2; o.x[i] = l[i]; o.y[i] = i === 1 ? 1 : 0; o.z[i] = f[i]; } } else trunkFrame(g, o, -0.2, 0.28, 0); } });

define('push-cart', { layer: 'gait', loop: true, walk: 0.9, braced: true, in: 0.6, out: 0.6, make: (o) => state(o), update(g, st, dt) {
  // a handcart: a handle in each fist at the hips, the arms straight, the body laid forward against it and driving from the legs
  const w = walk(g), drive = 0.5 + 0.5 * Math.sin(TAU * 2 * g.phase);
  for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1; tool(s, at(g, sg * 0.27, 0.9, 0.36), dir(g, 0, 0.1, 1), dir(g, -sg, 0, 0)); W.grip[s] = 0.95; }
  W.lean = 0.13 + 0.04 * drive * w; W.chestPitch = 0.08; W.headPitch = -0.12; W.bal = 0; W.strideK = 0.85; W.swingK = 0; W.speed = 0.9;
}, grips(g, st, G) { const o = G.cart || (G.cart = frame()), l = dir(g, 1, 0, 0), f = dir(g, 0, 0, 1); for (let i = 0; i < 3; i++) { o.pos[i] = (G.L.pos[i] + G.R.pos[i]) / 2; o.x[i] = l[i]; o.y[i] = i === 1 ? 1 : 0; o.z[i] = f[i]; } } });

define('lead', { layer: 'upper', loop: true, walk: 1.0, make: (o) => state(o, { ax: [0, 0, -1] }), update(g, st, dt, ctx) {
  // an animal on a rope: the left hand trails back towards its head, drawn further back when the rope comes taut; a look round at it now and then
  st.t += dt; const A = ctx.hand || (ctx.other ? [ctx.other.x, g.y + 1.1, ctx.other.z] : at(g, 0.3, 1.0, -1.9)), H = onHip(g, 0.23, -0.02, -0.08), d = dist(H, A), taut = sstep(1.6, 2.1, d), u = toward(H, A);
  const see = pulse((st.t * 0.14 + st.k) % 1, 0.7, 0.76, 0.86, 0.92), p = add(H, u, (0.05 + 0.2 * taut) * g.s);
  tool(L, p, [-u[0], -u[1] + 0.3, -u[2]], dir(g, -1, 0, 0)); W.grip[L] = 0.9; set3(st.ax, u);
  W.chestYaw = 0.1 + 0.12 * taut; W.lean = 0.05 * taut; W.speed = 1.0 - 0.3 * taut; if (see > 0.3) look(A);
}, grips(g, st, G) { along(G.rope || (G.rope = frame()), G.L.pos, st.ax); } });

define('stick', { layer: 'upper', loop: true, walk: 0.85, make: (o) => state(o, { tip: null, from: [0, 0, 0], to: [0, 0, 0], up: 1 }), update(g, st, dt, ctx) {
  // a walking stick in the right hand: it goes forward with the left foot, is set down, and the hand passes over it as the body comes on
  const s = g.s, len = (st.o.len || 0.93) * s, w = walk(g), gy = (x, z) => (ctx.ground ? ctx.ground(x, z) : g.y), ph = g.phase, air = w > 0.3 && ph < 0.4;
  const home = at(g, -0.3, 0, 0.14 + 0.3 * w + 0.12 * g.v * w); home[1] = gy(home[0], home[2]);
  if (!st.tip) st.tip = home.slice();
  if (air) { if (!st.up) { st.up = 1; set3(st.from, st.tip); } const u = sstep(0, 1, ph / 0.4); mix(st.from, home, u, st.tip); st.tip[1] += 0.07 * s * Math.sin(Math.PI * u); }
  else { if (st.up) { st.up = 0; if (w > 0.3) W.cue = 'tap'; } if (w < 0.3 && Math.hypot(st.tip[0] - home[0], st.tip[2] - home[2]) > 0.3 * s) st.up = 1, set3(st.from, st.tip); if (w < 0.3 && st.up) { mix(st.tip, home, Math.min(1, dt * 6), st.tip); if (Math.hypot(st.tip[0] - home[0], st.tip[2] - home[2]) < 0.02) st.up = 0; } }
  const want = onHip(g, -0.31, 0.03, 0.14), ax = toward(st.tip, want); ax[1] += 1.1; const al = Math.hypot(ax[0], ax[1], ax[2]); ax[0] /= al; ax[1] /= al; ax[2] /= al; const top = add(st.tip, ax, len);   // nearer upright than the line to the hip: the hand goes out over the tip
  tool(R, top, ax, dir(g, 1, 0, 0.2)); W.grip[R] = 0.9; W.chestRoll = -0.03 * (air ? 0 : 1) * w; W.strideK = 0.92; W.speed = 0.85;
}, grips(g, st, G) { G.stick = G.R; } });

define('lantern', { layer: 'upper', loop: true, walk: 0.9, make: (o) => state(o), update(g, st, dt) {
  // a lantern held out ahead and to the side at night, the body a little bent after it, eyes on the ground the light falls on
  st.t += dt; const w = walk(g), sw = st.sw || (st.sw = { x: 0, v: 0 }); sw.v += (-14 * sw.x - 1.2 * sw.v + Math.sin(TAU * 2 * g.phase) * 1.5 * w) * dt; sw.x += sw.v * dt;
  const peer = pulse((st.t * 0.1 + st.k) % 1, 0.6, 0.68, 0.85, 0.93);
  tool(R, onChest(g, -0.3 - 0.06 * peer, 0.1 + 0.08 * peer, 0.4 + 0.06 * peer), chestDir(g, -0.2, 0.3, 0.9), chestDir(g, 1, 0, 0.2)); W.grip[R] = 0.9;
  W.chestPitch = 0.06 + 0.05 * peer; W.strideK = 0.9; W.speed = 0.9; look(at(g, -0.4 * peer, 0.1, 2.6 + 2 * peer));
}, grips(g, st, G) { const o = G.lantern || (G.lantern = frame()), f = dir(g, 0, 0, 1), l = dir(g, 1, 0, 0), a = (st.sw ? st.sw.x : 0) * 1.2, c = Math.cos(a), s = Math.sin(a);
  for (let i = 0; i < 3; i++) { o.pos[i] = G.R.pos[i]; o.x[i] = l[i]; o.y[i] = (i === 1 ? c : 0) + f[i] * s; o.z[i] = f[i] * c - (i === 1 ? s : 0); } } });
