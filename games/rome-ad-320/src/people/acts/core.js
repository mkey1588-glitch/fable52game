// Shared machinery of the acts: small maths, the figure's own frame, and the want-record an act fills in
// every frame (the interface is described in index.js). Nothing here allocates per frame.
export const TAU = Math.PI * 2, L = 0, R = 1;
export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
export const sat = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (t) => { t = sat(t); return t * t * (3 - 2 * t); };
export const sstep = (a, b, x) => smooth((x - a) / (b - a));
export const pulse = (x, a, b, c, d) => sstep(a, b, x) * (1 - sstep(c, d, x));    // up over a..b, down over c..d
export const wrap = (a) => a - Math.round(a / TAU) * TAU;
export const damp = (cur, to, rate, dt) => to + (cur - to) * Math.exp(-rate * dt);
export const osc = (ph) => 0.5 - 0.5 * Math.cos(TAU * ph);                         // 0 -> 1 -> 0 over one cycle
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// A blow: a slow lift (until `up`), a fall that gathers speed and lands at `hit`, a small rebound, rest.
// Returns 1 at the top of the lift .. 0 on the work.
export function blow(ph, up = 0.5, hit = 0.64) {
  if (ph < up) return smooth(ph / up);
  if (ph < hit) { const u = (ph - up) / (hit - up); return 1 - u * u * (1.5 - 0.5 * u); }
  const r = (ph - hit) / (1 - hit); return 0.1 * Math.sin(Math.PI * Math.min(1, r * 2.6)) * (1 - r);
}
// A stroke with effort: out slowly over the first `k` of the cycle (the working half), back quickly. 0 -> 1 -> 0.
export const stroke = (ph, k = 0.6) => (ph < k ? smooth(ph / k) : 1 - smooth((ph - k) / (1 - k)));

// ---- scratch vectors (a ring: at most 128 alive at once within one act) ---------------------------------
const POOL = Array.from({ length: 128 }, () => [0, 0, 0]); let pool = 0;
export const tmp = () => POOL[pool = (pool + 1) & 127];
export const v3 = (x, y, z, o = tmp()) => { o[0] = x; o[1] = y; o[2] = z; return o; };
export const mix = (a, b, k, o = tmp()) => { o[0] = a[0] + (b[0] - a[0]) * k; o[1] = a[1] + (b[1] - a[1]) * k; o[2] = a[2] + (b[2] - a[2]) * k; return o; };
export const add = (a, b, k = 1, o = tmp()) => { o[0] = a[0] + b[0] * k; o[1] = a[1] + b[1] * k; o[2] = a[2] + b[2] * k; return o; };
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const set3 = (o, a) => { o[0] = a[0]; o[1] = a[1]; o[2] = a[2]; return o; };

// ---- the figure's own frame: left, up (from the ground under it), forward; metres of a 1.72 m adult ------
export function at(g, l, u, f, o = tmp()) { const s = g.s, c = Math.cos(g.yaw), n = Math.sin(g.yaw); o[0] = g.x + (c * l + n * f) * s; o[1] = g.y + u * s; o[2] = g.z + (-n * l + c * f) * s; return o; }
export function dir(g, l, u, f, o = tmp()) { const c = Math.cos(g.yaw), n = Math.sin(g.yaw); o[0] = c * l + n * f; o[1] = u; o[2] = -n * l + c * f; return o; }
// a point offset from the world point q by (l, u, f) in the figure's frame
export function off(g, q, l, u, f, o = tmp()) { const s = g.s, c = Math.cos(g.yaw), n = Math.sin(g.yaw); o[0] = q[0] + (c * l + n * f) * s; o[1] = q[1] + u * s; o[2] = q[2] + (-n * l + c * f) * s; return o; }
// where the work is: ctx.hand when the caller gives it, otherwise a point in front of the figure
export const work = (g, ctx, l, u, f) => (ctx && ctx.hand ? set3(tmp(), ctx.hand) : at(g, l, u, f));
// bearing from the figure to a world point, relative to its heading (+ = to its left)
export const bearing = (g, p) => wrap(Math.atan2(p[0] - g.x, p[2] - g.z) - g.yaw);

// ---- the want-record ----------------------------------------------------------------------------------
// One per controller. Before an act's update it is cleared and made current (W); the act says what it wants:
//   arms    hold(side, pitch, bend, out) | wrist(side, p) | palm(side, p, dir, n) | tool(...)   side: L | R;  armK(side, 0..1)
//   W.grip[side] finger curl; W.chestPitch, chestYaw, headYaw, headPitch, stoop, drop, talk, jaw (absolute; NaN = leave)
//   W.swingK (factor on the arm swing), W.strideK (factor on the length of the stride), look(p), stance(fwd, wide, crouch), W.posture
//   pelvis and trunk, added to what the gait does: W.sway (to the left, m), fwd, rise, lean, roll, twist, chestRoll, headRoll
//   feet    foot(side, lift, fwd, side, pitch, yaw) relative to where the gait planted it | footAt(side, p, pitch, yaw)
//   W.bal   0..1 how much the hips shift back by themselves when the trunk bends (1; 0 when something bears the weight)
//   W.cue   a one-shot signal for the caller; for the caller's g.step(dt, speed, yaw, moveYaw): W.speed (m/s), W.yaw (heading), W.moveYaw (direction of travel)
const NUM = ['chestPitch', 'chestYaw', 'headYaw', 'headPitch', 'stoop', 'drop', 'talk', 'jaw'];
const ADD = ['sway', 'fwd', 'rise', 'lean', 'roll', 'twist', 'chestRoll', 'headRoll'];
const arm_ = () => ({ on: 0, k: 1, a: [0, 0, 0], p: [0, 0, 0], d: [0, 0, 1], n: [0, 1, 0], hd: false, hn: false });
const foot_ = () => ({ on: 0, lift: 0, fwd: 0, side: 0, pitch: 0, yaw: 0, p: [0, 0, 0] });
export function newWant() { const w = { arms: [arm_(), arm_()], feet: [foot_(), foot_()], grip: [NaN, NaN], lookP: [0, 0, 0], st: { fwd: 0, wide: 0, crouch: 0 } }; clearWant(w); return w; }
export function clearWant(w) {
  for (const k of NUM) w[k] = NaN; for (const k of ADD) w[k] = 0;
  w.arms[0].on = w.arms[1].on = 0; w.arms[0].k = w.arms[1].k = 1; w.feet[0].on = w.feet[1].on = 0; w.grip[0] = w.grip[1] = NaN;
  w.swingK = 1; w.strideK = 1; w.hasLook = false; w.hasStance = false; w.posture = null; w.bal = 1; w.cue = null; w.speed = NaN; w.yaw = NaN; w.moveYaw = NaN;
}
export { NUM, ADD };
export let W = null;
export const useWant = (w) => { W = w; };
export function hold(side, pitch, bend, out) { const a = W.arms[side]; a.on = 1; a.a[0] = pitch; a.a[1] = bend; a.a[2] = out; }
export function wrist(side, p) { const a = W.arms[side]; a.on = 2; set3(a.p, p); }
export function palm(side, p, d, n) { const a = W.arms[side]; a.on = 3; set3(a.p, p); a.hd = !!d; a.hn = !!n; if (d) set3(a.d, d); if (n) set3(a.n, n); }
// how far an arm is given to the act this frame (0 = left to the gait .. 1): for gestures that take one arm and give it back
export const armK = (side, k) => { W.arms[side].k = k; };
export function look(p) { W.hasLook = true; set3(W.lookP, p); }
export function stance(fwd, wide, crouch) { W.hasStance = true; W.st.fwd = fwd; W.st.wide = wide; W.st.crouch = crouch; }
export function foot(side, lift, fwd = 0, sd = 0, pitch = 0, yaw = 0) { const f = W.feet[side]; f.on = 1; f.lift = lift; f.fwd = fwd; f.side = sd; f.pitch = pitch; f.yaw = yaw; }
export function footAt(side, p, pitch = 0, yaw = 0) { const f = W.feet[side]; f.on = 2; set3(f.p, p); f.pitch = pitch; f.yaw = yaw; }

// ---- time inside an act -----------------------------------------------------------------------------------
// tick(st, dt, period) advances st.t and the cycle st.ph (0..1), counts cycles in st.n and returns the phase.
export function tick(st, dt, period) { st.t += dt; const p0 = st.ph; st.ph = p0 + dt / period; st.was = p0; if (st.ph >= 1) { st.ph -= Math.floor(st.ph); st.n++; st.was -= 1; } return st.ph; }
// true on the frame the cycle crosses phase `a`
export const crossed = (st, a) => st.was < a && st.ph >= a;
// base state every act starts from; `k` is a per-figure random that gives each one its own pace and habits
export const state = (o, more) => ({ t: 0, ph: 0, was: 0, n: 0, k: (o && o.seed !== undefined) ? o.seed : Math.random(), o: o || {}, ...more });
// Eyes on the task, with a glance up and around now and then (the worker is not a machine).
export function eyes(g, st, dt, task, every = 7) {
  st.gz = (st.gz ?? every * (0.4 + st.k)) - dt;
  if (st.gz < 0) { st.gz = every * (0.6 + 0.8 * hash(st.n + st.t)); st.ga = 0.7 + 0.8 * hash(st.t); st.gy = (hash(st.t * 3.1) - 0.5) * 1.6; }
  if (st.ga > 0) { st.ga -= dt; look(at(g, Math.sin(st.gy) * 4, 1.5, Math.cos(st.gy) * 4)); } else look(task);
}

// ---- tools ----------------------------------------------------------------------------------------------
// A tool held in the fist lies along the hand's thumb-side axis. tool(side, tip, axis, n, len): grip it so that its
// tip (len from the hand) is at `tip` and it points along `axis` (hand -> tip); n = the way the palm faces (roughly).
export function tool(side, tip, axis, n, len = 0) {
  const a = W.arms[side], l = Math.hypot(axis[0], axis[1], axis[2]) || 1, ax = axis[0] / l, ay = axis[1] / l, az = axis[2] / l;
  const k = n[0] * ax + n[1] * ay + n[2] * az; let nx = n[0] - ax * k, ny = n[1] - ay * k, nz = n[2] - az * k; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
  a.on = 3; a.hd = a.hn = true; a.p[0] = tip[0] - ax * len; a.p[1] = tip[1] - ay * len; a.p[2] = tip[2] - az * len; a.n[0] = nx; a.n[1] = ny; a.n[2] = nz;
  if (side) { a.d[0] = ny * az - nz * ay; a.d[1] = nz * ax - nx * az; a.d[2] = nx * ay - ny * ax; }      // right: fingers = n x axis
  else { a.d[0] = ay * nz - az * ny; a.d[1] = az * nx - ax * nz; a.d[2] = ax * ny - ay * nx; }           // left: fingers = axis x n
}
// unit vector from a to b
export const toward = (a, b, o = tmp()) => { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], l = Math.hypot(x, y, z) || 1; o[0] = x / l; o[1] = y / l; o[2] = z / l; return o; };
// a point of an arc from a to b that bulges by h along the direction up (world) at its middle
export const arc = (a, b, k, h, o = tmp()) => { mix(a, b, k, o); o[1] += h * Math.sin(Math.PI * k); return o; };

// ---- sitting, partners ----------------------------------------------------------------------------------------
// Seated acts: the feet stay where the figure stood and the seat is SB behind them (the spot convention: a spot's
// x, z is where the feet go). sit(g, seat, back) asks for the posture; ats() is at() measured from the seated pelvis.
export const SB = 0.36;
export function sit(g, seat = 0.45, back = 0) {
  const P = W.post || (W.post = { kind: 'sit', seat: 0, back: 0, sb: SB }); P.seat = g.y + seat * g.s; P.back = back; W.posture = P;
}
export const ats = (g, l, u, f, o) => at(g, l, u, f - SB, o);
// Paired acts run on the clock both partners share (ctx.t), so their cycles meet; alone, on their own time.
export function sync(st, dt, ctx, period, shift = 0) {
  if (!ctx || !ctx.other || ctx.t === undefined) return tick(st, dt, period);
  st.t += dt; const p = ((ctx.t / period + shift) % 1 + 1) % 1; st.was = st.ph > p ? st.ph - 1 : st.ph; if (st.ph > p) st.n++; st.ph = p; return p;
}
// The point two partners share: mid-way between them at height u (metres at s = 1, scaled by the mean of both), shifted
// by `side` to the right of g (each partner gets the same world point when one passes side and the other -side).
export function meet(g, o, u, side = 0, out = tmp()) {
  const dx = o.x - g.x, dz = o.z - g.z, d = Math.hypot(dx, dz) || 1, s = (g.s + o.s) / 2, h = Math.min(d / 2, 0.62 * g.s);      // a partner out of reach is reached towards, no further than the arm goes
  out[0] = g.x + dx / d * h - dz / d * side * s; out[1] = (d < 2 * s ? (g.y + o.y) / 2 : g.y) + u * s; out[2] = g.z + dz / d * h + dx / d * side * s; return out;
}
// the partner's face, or a point ahead at eye height when there is none
export const face = (g, ctx) => (ctx && ctx.other && ctx.other.pose.headPos ? ctx.other.pose.headPos : at(g, 0, 1.6, 2));

// Bend to the work: how far the body must fold for the shoulder to come within a comfortable arm's length of the world
// point p. The fold t (at least `min`) is shared out as the body does it: the spine first (chest pitch 0.85 t, returned),
// the hips hinging with it (W.lean += 0.45 t), and for low work the knees (W.drop). The body goes to the work; the arms
// do not stretch for it. `bal` as W.bal: how much the hips move back to balance the trunk; `side`: the hand that reaches.
export function bend(g, p, min = 0, bal = 1, max = 1.25, reach = 0.58, side) {
  const s = g.s, c = Math.cos(g.yaw), n = Math.sin(g.yaw), dx = p[0] - g.x, dz = p[2] - g.z, f = (dx * n + dz * c) / s, l = (dx * c - dz * n) / s, u = (p[1] - g.y) / s;
  const lat = side === undefined ? Math.max(0, Math.abs(l) - 0.175) : Math.abs(l - (side ? -0.175 : 0.175)) * 0.8;      // sideways from the shoulder that reaches (the chest turns a little to help)
  const far = (t) => { const lt = 0.03 + 0.45 * t, cp = lt * 0.6 + 0.85 * t, mid = (lt + cp) / 2, back = 0.2 * bal * Math.sin(Math.min(1.4, 0.85 * t + lt * 1.2));
    return Math.hypot(f - (0.08 * Math.sin(lt) + 0.17 * Math.sin(mid) + 0.2 * Math.sin(cp) - back), u - (0.95 - 0.6 * Math.max(0, t - 0.6) + 0.08 * Math.cos(lt) + 0.17 * Math.cos(mid) + 0.2 * Math.cos(cp)), lat); };
  let t = min; if (far(min) > reach) { if (far(max) > reach) t = max; else { let lo = min, hi = max; for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; if (far(m) <= reach) hi = m; else lo = m; } t = hi; } }
  t = g.bendT = (g.bendT || 0) + (t - (g.bendT || 0)) * Math.min(1, (g.dt || 0.0167) * 9);       // the trunk does not jump to a new bend
  W.lean += 0.45 * t; W.drop = Math.max(W.drop === W.drop ? W.drop : 0, 0.6 * Math.max(0, t - 0.6)); return 0.85 * t;
}

// Bring the gait's stride cycle towards a wanted phase without ever running it backwards (a foot in the air must not be
// put back on the ground): the cycle is only hurried or held back a little.
export function keepStep(g, want, dt, gain = 2) {
  let d = want - g.phase; d -= Math.round(d); const rate = g.v / g.stride() * dt; g.phase = (g.phase + clamp(d * gain * dt, -0.2 * rate, 0.2 * rate) + 1) % 1;
}

// A step out and back with one foot (a lunge, a stamp): the foot leaves the ground to go out over u = t0..t1 and again to
// come home over t2..t3; it does not slide. dist forward, side sideways (m), h the height of the step.
export function stepOut(side, u, t0, t1, t2, t3, dist, h = 0.05, sd = 0) {
  const a = sstep(t0, t1, u), b = sstep(t2, t3, u), k = a - b; foot(side, h * (Math.sin(Math.PI * a) + Math.sin(Math.PI * b)), dist * k, sd * k, 0);
}
