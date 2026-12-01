// play(): start an act on a Gait and get its controller (see index.js for the whole interface).
import { newWant, clearWant, useWant, smooth } from './core.js';
import { driver, compose, release } from './drive.js';
import { chestFrame, chestPoint, CH } from './arms.js';

export const ACTS = {};
// define(name, { layer, loop, in, out, make, update, grips }) or define({ name: def, ... })
let FAM = '';
export const family = (f) => { FAM = f; };
export function define(a, b) { if (typeof a === 'string') { ACTS[a] = b; b.name = a; b.fam = b.fam || FAM; } else for (const k in a) define(k, a[k]); }

const NOCTX = { t: 0 }, RANK = { gait: 0, full: 1, upper: 2 };
const frame = () => ({ pos: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] });
// frame of a hand from the last solved pose: palm centre; x across the palm, y back along the forearm, z to the thumb side
function handFrame(g, side, o) {
  const p = g.pose, c = side ? p.pR : p.pL, m = side ? p.hmR : p.hmL; if (!c || !m) return o;
  o.pos[0] = c[0]; o.pos[1] = c[1]; o.pos[2] = c[2]; for (let i = 0; i < 3; i++) { o.x[i] = m[i]; o.y[i] = m[3 + i]; o.z[i] = m[6 + i]; } return o;
}
// Helpers for an act's own grips(g, st, G, c): a frame on the trunk, on the head, or along a shaft held in two hands.
export function trunkFrame(g, o, l, u, f) {            // chest axes; point (l, u, f) of the chest frame
  const C = chestFrame(g.pose); chestPoint(C, l, u, f, o.pos); for (let i = 0; i < 3; i++) { o.x[i] = C.l[i]; o.y[i] = C.u[i]; o.z[i] = C.f[i]; } return o;
}
export function headFrame(g, o, u = 0.1, f = 0) {      // on the crown of the head (u above the eyes)
  const p = g.pose, m = p.headM, h = p.headPos; if (!m || !h) return o;
  for (let i = 0; i < 3; i++) { o.x[i] = m[i]; o.y[i] = m[3 + i]; o.z[i] = m[6 + i]; o.pos[i] = h[i] + (m[3 + i] * u + m[6 + i] * f) * g.s; } return o;
}
export function shaftFrame(g, o, from, to, k = 0) {     // y along the shaft from one palm (side `from`) to the other; pos at fraction k
  const p = g.pose, a = from ? p.pR : p.pL, b = to ? p.pR : p.pL; if (!a || !b) return o;
  let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
  const fx = Math.sin(g.yaw), fz = Math.cos(g.yaw); let k2 = fx * dx + fz * dz, zx = fx - dx * k2, zy = -dy * k2, zz = fz - dz * k2, zl = Math.hypot(zx, zy, zz);
  if (zl < 1e-3) { zx = 0; zy = 1; zz = 0; k2 = dy; zx -= dx * k2; zy -= dy * k2; zz -= dz * k2; zl = Math.hypot(zx, zy, zz) || 1; } zx /= zl; zy /= zl; zz /= zl;
  o.y[0] = dx; o.y[1] = dy; o.y[2] = dz; o.z[0] = zx; o.z[1] = zy; o.z[2] = zz; o.x[0] = dy * zz - dz * zy; o.x[1] = dz * zx - dx * zz; o.x[2] = dx * zy - dy * zx;
  o.pos[0] = a[0] + (b[0] - a[0]) * k; o.pos[1] = a[1] + (b[1] - a[1]) * k; o.pos[2] = a[2] + (b[2] - a[2]) * k; return o;
}

class Controller {
  constructor(g, act, opts) {
    this.g = g; this.act = act; this.name = act.name; this.opts = opts || {}; this.state = act.make ? act.make(this.opts, g) : { t: 0 };
    this.want = newWant(); this.w = 0; this.e = 0; this.tIn = this.opts.in ?? act.in ?? 0.45; this.tOut = this.opts.out ?? act.out ?? 0.5;
    this.frame = -1; this.gx = g.x; this.gz = g.z; this.gyaw = g.yaw; this.upper = act.layer === 'upper'; this.walks = act.layer === 'gait'; this.stopping = false; this.done = false; this.cue = null; this.speed = NaN; this.yaw = NaN; this.moveYaw = NaN; this.G = { L: frame(), R: frame() };
  }
  // Advance the act. Call once a frame, before the gait is written. Returns true once the act has ended and eased out.
  update(dt, ctx) {
    if (this.done) return true;
    const d = this.g.acts, w = this.want, g = this.g; this.frame = d.frame; this.gx = g.x; this.gz = g.z; this.gyaw = g.yaw;
    if (this.stopping) this.w -= dt / this.tOut; else this.w = Math.min(1, this.w + dt / this.tIn);
    if (this.w <= 0) { this.e = 0; this.done = true; this.cue = null; const i = d.list.indexOf(this); if (i >= 0) d.list.splice(i, 1); compose(d); release(d); return true; }
    this.e = smooth(this.w);
    clearWant(w); useWant(w);
    const fin = this.act.update(this.g, this.state, dt, ctx || NOCTX, this);
    this.cue = w.cue; this.speed = w.speed; this.yaw = w.yaw; this.moveYaw = w.moveYaw;
    if (fin && !this.act.loop && !this.stopping) this.stopping = true;
    compose(d); return false;
  }
  // End the act: it eases out over `t` seconds (default: the act's own). It need not be updated any more after this.
  stop(t) { if (t !== undefined) this.tOut = Math.max(0.01, t); this.stopping = true; }
  // Where held things are this frame (read after the gait is written): L, R hand frames and the act's own named frames.
  get grips() { const G = this.G; handFrame(this.g, 0, G.L); handFrame(this.g, 1, G.R); if (this.act.grips) this.act.grips(this.g, this.state, G, this); return G; }
}
export function play(g, name, opts) {
  const act = ACTS[name]; if (!act) throw new Error('unknown act: ' + name);
  const d = driver(g), c = new Controller(g, act, opts), r = RANK[act.layer] ?? 1; let i = d.list.length;
  while (i > 0 && (RANK[d.list[i - 1].act.layer] ?? 1) > r) i--;
  d.list.splice(i, 0, c); return c;
}
export { frame };
