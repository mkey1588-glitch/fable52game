// Ways of going (2): climb and descend (steps: the gait finds the treads, these give it the manner), ladder.
import { define, family, frame } from './play.js';
import { W, L, R, TAU, state, at, dir, add, palm, look, hold, foot, footAt, sstep, smooth, clamp, lerp } from './core.js';
import { onHip } from './body.js';

family('going');
const walk = (g) => 1 - g.idle, swing = (g, s) => { const p = (g.phase + s * 0.5) % 1; return p < 0.4 ? p / 0.4 : 0; };
// the stride that puts one foot on each tread (opts.tread: depth of a tread in metres, default 0.3)
const treadK = (g, st) => clamp(2 * (st.o.tread || 0.3) / (g.s * (0.7 + 0.55 * g.v)), 0.35, 1);

define('climb', { layer: 'gait', loop: true, walk: 0.62, stairs: 1, make: (o) => state(o), update(g, st, dt) {
  // up steps: the trunk goes forward over the leading knee, which lifts the body; a hand to the thigh on a steep flight; eyes on the next treads
  const w = walk(g), push = Math.pow(0.5 - 0.5 * Math.cos(2 * TAU * (g.phase + 0.05)), 0.8);
  for (let s = 0; s < 2; s++) { const u = swing(g, s); foot(s, 0.03 * Math.sin(Math.PI * u) * w, 0, 0, 0.12 * Math.sin(Math.PI * u) * w); }
  if (st.o.steep) for (let s = 0; s < 2; s++) { const u = swing(g, 1 - s); palm(s, onHip(g, s ? -0.12 : 0.12, -0.32, 0.2), dir(g, 0, -0.8, 0.6), dir(g, 0, -0.5, -0.85)); W.arms[s].k = (u > 0 ? Math.sin(Math.PI * u) : 0) * w; W.grip[s] = 0.3; }
  W.lean = (0.1 + 0.05 * push) * w; W.chestPitch = 0.06 * w; W.headPitch = 0.1 * w; W.strideK = treadK(g, st); W.swingK = 0.7; W.speed = 0.62; look(at(g, 0, 0.5, 1.2));
} });

define('descend', { layer: 'gait', loop: true, walk: 0.66, stairs: -1, make: (o) => state(o), update(g, st, dt) {
  // down steps: upright or a little back, each foot let down toe first and the knee giving as the weight comes on it, arms a little out, eyes down
  const w = walk(g), land = Math.pow(0.5 - 0.5 * Math.cos(2 * TAU * (g.phase - 0.08)), 2);
  for (let s = 0; s < 2; s++) { const u = swing(g, s); foot(s, 0, 0, 0, 0.3 * sstep(0.4, 0.95, u) * w); hold(s, 0.1, 0.45, 0.2); W.arms[s].k = 0.6 * w; }
  W.lean = -0.04 * w; W.rise = -0.025 * land * w; W.headPitch = 0.2 * w; W.strideK = treadK(g, st); W.speed = 0.66; look(at(g, 0, -0.6, 1.1));
} });

const RUNG = 0.28, FIRST = 0.3;
define('ladder', { layer: 'full', loop: true, braced: true, noStop: true, in: 0.5, out: 0.5, make: (o) => state(o, { q: o.down ? null : -1, top: false }), update(g, st, dt, ctx) {
  // a ladder at ctx.hand (its foot; leaning away by opts.lean): hand and opposite foot move together, one rung each, the body kept close to it.
  // opts.height: how high the feet go (m); opts.down: come down instead. The climbed height is state.h; cue 'top' / 'ground' at the end.
  const s = g.s, a = st.o.lean ?? 0.24, B = ctx.hand || at(g, 0, 0, 0.36), U = dir(g, 0, Math.cos(a), Math.sin(a)), F = dir(g, 0, 0, 1), Lf = dir(g, 1, 0, 0), qmax = Math.max(1, ((st.o.height ?? 2.6) - FIRST) / RUNG);
  if (st.q === null) st.q = qmax; const d = st.o.down ? -1 : 1; st.t += dt;
  const before = st.q; st.q = clamp(st.q + d * 1.7 * dt * sstep(0.2, 0.6, st.t), -1, qmax); if (st.q !== before && (st.q === qmax || st.q === -1)) { W.cue = d > 0 ? 'top' : 'ground'; st.top = d > 0; }
  const q = st.q, rung = (k, lat, back, o) => { const h = k <= -1 ? 0 : FIRST + RUNG * k; for (let i = 0; i < 3; i++) o[i] = B[i] + (U[i] * h + Lf[i] * lat - F[i] * back) * s; return o; };
  const limb = (o) => { const v = (q - o) / 2, n = Math.floor(v), f = v - n; return [2 * n + o, f > 0.55 ? smooth((f - 0.55) / 0.45) : 0]; };     // the rung it stands on, and how far it is on its way two rungs up
  const A = [0, 0, 0], C = [0, 0, 0], I = [limb(0), limb(1)];
  for (let k = 0; k < 2; k++) {
    const [r, u] = I[k], lift = Math.sin(Math.PI * u) * 0.07; rung(r, k ? -0.1 : 0.1, 0.085, A); rung(r + 2, k ? -0.1 : 0.1, 0.085, C);
    if (r <= -1) { const f = g.feet[k]; A[0] = f.x; A[1] = f.y; A[2] = f.z; }                                   // still on the ground: from where the foot stands
    for (let i = 0; i < 3; i++) A[i] += (C[i] - A[i]) * u - F[i] * lift * s; if (r > -1 || u > 0) footAt(k, A, -0.12 * (r > -1 ? 1 : u), g.yaw);
    const [hr, hu] = I[1 - k], hl = Math.sin(Math.PI * hu) * 0.06; rung(Math.max(3, hr + 5), k ? -0.12 : 0.12, 0.03, A); rung(Math.max(3, hr + 7), k ? -0.12 : 0.12, 0.03, C);
    for (let i = 0; i < 3; i++) A[i] += (C[i] - A[i]) * hu - F[i] * hl * s;
    palm(k, A, [U[0] * 0.8 + F[0] * 0.6, U[1] * 0.8, U[2] * 0.8 + F[2] * 0.6], [F[0] * 0.8 - U[0] * 0.3, -0.5, F[2] * 0.8 - U[2] * 0.3]); W.grip[k] = 0.9 - 0.6 * Math.sin(Math.PI * hu); }
  const hP = lerp(0.95, 0.86 + RUNG * q, sstep(-1, 0.6, q)), surge = 0.02 * Math.sin(TAU * q / 2 * 2), fw = sstep(-1, 0.6, q) * (((B[0] - g.x) * F[0] + (B[2] - g.z) * F[2]) / s - 0.3 + Math.sin(a) * hP);
  W.rise = hP - 0.95 + surge; W.fwd = fw; W.bal = 0; W.lean = 0.1 * sstep(-1, 0.6, q) + a * 0.5; W.chestPitch = 0.05; W.roll = 0.04 * Math.sin(TAU * q / 2); st.h = Math.max(0, FIRST + RUNG * q) * s;
  look(add(B, U, (FIRST + RUNG * (q + (d > 0 ? 7 : -1))) * s));
} });
