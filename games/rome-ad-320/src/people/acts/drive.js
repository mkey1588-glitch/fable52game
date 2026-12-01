// The driver: one per Gait that has acts running. It blends what the running acts want into the gait's own
// fields (before the gait writes its pose) and into the pose itself (through the gait's `tweak` hook, just
// before the solver): arms, pelvis and trunk offsets, feet, and smooth changes of posture.
import { NUM, ADD, smooth, lerp, wrap } from './core.js';
import { composeArm, armOut } from './arms.js';

const snap = () => ({ x: 0, y: 0, z: 0, lean: 0, c0: 0, fl: [0, 0, 0, 0, 0, 0], fr: [0, 0, 0, 0, 0, 0], ok: false });
const take = (o, p) => { o.x = p.x; o.y = p.y; o.z = p.z; o.lean = p.lean; o.c0 = p.chest[0]; for (let i = 0; i < 6; i++) { o.fl[i] = p.footL[i]; o.fr[i] = p.footR[i]; } o.ok = true; };

export function driver(g) {
  if (g.acts) return g.acts;
  const d = g.acts = { g, list: [], base: {}, st: { fwd: 0, wide: 0, crouch: 0 }, arm: [armOut(), armOut()], last: snap(), from: snap(), kind: null, tk: 1, tT: 1, tSolved: -1, frame: 0, grip0: [g.grip[0], g.grip[1]] };
  for (const k of NUM) d.base[k] = g[k] || 0;
  d.base.swingK = g.swingK; d.base.stance = g.stance; d.base.lookAt = g.lookAt; d.base.posture = g.posture; d.kind = g.posture ? g.posture.kind : null;
  if (g.pose.lean !== undefined) take(d.last, g.pose);
  d.arm[0].gx = d.arm[1].gx = g.x; d.arm[0].gz = d.arm[1].gz = g.z;
  g.tweak = (p) => tweak(d, p);
  return d;
}
// Called when a controller ends: give the gait back as it was once nothing runs and nothing is still easing.
export function release(d) {
  const g = d.g; if (d.list.length || d.tk < 1) return false;
  for (const k of NUM) if (k !== 'jaw') g[k] = d.base[k];
  g.swingK = d.base.swingK; g.stance = d.base.stance; g.lookAt = d.base.lookAt; g.posture = d.base.posture; g.grip[0] = d.grip0[0]; g.grip[1] = d.grip0[1];
  g.jawHold = false; g.tweak = null; g.pose.headRoll = 0; g.pose.sit = !!g.posture; g.acts = null; if (d.stride) delete g.stride;
  return true;
}
// Gait-level fields: start from the base, lay every running act over it by its weight.
export function compose(d) {
  const g = d.g, B = d.base, L = d.list; let post = B.posture, lk = B.lookAt, jaw = NaN, sk = B.swingK, stK = 1, g0 = d.grip0[0], g1 = d.grip0[1];
  for (const k of NUM) { if (k === 'jaw') continue; let v = B[k];
    for (let i = 0; i < L.length; i++) { const c = L[i], w = c.want[k]; if (w !== w) continue; if ((k === 'drop') && c.upper) continue; v += (k === 'stoop' ? Math.max(0, w - v) : w - v) * c.e; }
    g[k] = v; }
  const S = d.st; S.fwd = B.stance ? B.stance.fwd : 0; S.wide = B.stance ? B.stance.wide : 0; S.crouch = B.stance ? B.stance.crouch : 0; let anySt = !!B.stance;
  for (let i = 0; i < L.length; i++) {
    const c = L[i], w = c.want, e = c.e; if (e <= 0) continue;
    sk *= lerp(1, w.swingK, e);
    if (w.grip[0] === w.grip[0]) g0 += (w.grip[0] - g0) * e; if (w.grip[1] === w.grip[1]) g1 += (w.grip[1] - g1) * e;
    if (w.jaw === w.jaw) jaw = (jaw === jaw ? jaw : 0) + (w.jaw - (jaw === jaw ? jaw : 0)) * e;
    if (w.hasLook && e > 0.12) lk = w.lookP;
    if (c.upper) continue;
    stK *= lerp(1, w.strideK, e);
    if (w.hasStance) { anySt = true; S.fwd += (w.st.fwd - S.fwd) * e; S.wide += (w.st.wide - S.wide) * e; S.crouch += (w.st.crouch - S.crouch) * e; }
    if (w.posture && !c.walks && !c.stopping) post = w.posture;
  }
  d.stK = stK; if (stK !== 1 && !d.stride) { d.stride = true; g.stride = () => g.s * (0.7 + 0.55 * g.v) * d.stK; } else if (stK === 1 && d.stride) { d.stride = false; delete g.stride; }
  g.swingK = sk; g.grip[0] = g0; g.grip[1] = g1; g.lookAt = lk; g.stance = anySt ? S : null;
  if (jaw === jaw) { g.jaw = jaw; g.jawHold = true; } else g.jawHold = false;
  const kind = post ? post.kind + (post.one ? '1' : '') : null;
  if (kind !== d.kind) { d.kind = kind; if (d.last.ok) { const t = d.from; d.from = d.last; d.last = t; d.last.ok = false; d.tk = 0; d.tT = kind === 'lie' || d.wasLie ? 1.5 : 0.95; } d.wasLie = kind === 'lie'; g.postK = 0; }
  g.posture = post;
}
const mixA = (a, b, k) => a + wrap(b - a) * k;
// The last wants of an act that is no longer updated are world points: they go along with the figure as it walks and turns.
function carry(c, g) {
  const d = wrap(g.yaw - c.gyaw), cs = Math.cos(d), sn = Math.sin(d), ox = c.gx, oz = c.gz, w = c.want; c.gx = g.x; c.gz = g.z; c.gyaw = g.yaw;
  const pt = (p) => { const x = p[0] - ox, z = p[2] - oz; p[0] = g.x + x * cs + z * sn; p[2] = g.z + z * cs - x * sn; }, dr = (v) => { const x = v[0], z = v[2]; v[0] = x * cs + z * sn; v[2] = z * cs - x * sn; };
  for (let k = 0; k < 2; k++) { const a = w.arms[k]; pt(a.p); dr(a.d); dr(a.n); pt(w.feet[k].p); w.feet[k].yaw += d; } pt(w.lookP);
}
function tweak(d, p) {
  const g = d.g, L = d.list, s = g.s, fx = Math.sin(g.yaw), fz = Math.cos(g.yaw), lx = fz, lz = -fx;
  for (let i = L.length - 1, gone = false; i >= -1; i--) {           // an act that was stopped and then left alone still eases out
    if (i < 0) { if (gone) compose(d); break; } const c = L[i]; if (!c.stopping || c.frame === d.frame) continue;
    c.w -= (g.dt || 0.0167) / c.tOut; if (c.w <= 0) { c.e = 0; c.done = true; c.cue = null; L.splice(i, 1); gone = true; } else { c.e = smooth(c.w); carry(c, g); }
  }
  d.frame++;
  if (!g.posture) p.sit = false;
  let sway = 0, fwd = 0, rise = 0, lean = 0, roll = 0, twist = 0, cr = 0, hr = 0, bal = 1, emax = 0;
  for (let i = 0; i < L.length; i++) {
    const c = L[i], w = c.want, e = c.e; if (e <= 0) continue; if (e > emax) emax = e;
    lean += w.lean * e; roll += w.roll * e; twist += w.twist * e; cr += w.chestRoll * e; hr += w.headRoll * e; bal *= lerp(1, w.bal, e);
    sway += w.sway * e; fwd += w.fwd * e; rise += w.rise * e;
    if (c.upper) continue;
    for (let k = 0; k < 2; k++) {
      const f = w.feet[k], F = k ? p.footR : p.footL; if (!f.on) continue;
      if (f.on === 1) { F[0] += (lx * f.side + fx * f.fwd) * s * e; F[2] += (lz * f.side + fz * f.fwd) * s * e; F[1] += f.lift * s * e; F[3] += f.pitch * e; F[4] += f.yaw * e; if (f.lift * e > 0.012) F[5] = 1; }
      else { F[0] += (f.p[0] - F[0]) * e; F[1] += (f.p[1] - F[1]) * e; F[2] += (f.p[2] - F[2]) * e; F[3] += (f.pitch - F[3]) * e; F[4] = mixA(F[4], f.yaw, e); }
    }
  }
  p.lean += lean; p.roll = (p.roll || 0) + roll; p.twist = (p.twist || 0) + twist; p.chest[2] += cr; p.headRoll = hr;
  // the hips go back when the trunk bends forward over planted feet, so the weight stays over them
  if (!g.posture) fwd -= 0.2 * Math.sin(Math.max(0, Math.min(1.4, p.chest[0] + p.lean * 1.2))) * bal * emax * g.idle;
  p.x += (lx * sway + fx * fwd) * s; p.z += (lz * sway + fz * fwd) * s; p.y += rise * s;
  const sb = g.posture && g.posture.sb; if (sb) { const bx = fx * sb * s, bz = fz * sb * s; p.x -= bx; p.z -= bz; p.footL[0] -= bx; p.footL[2] -= bz; p.footR[0] -= bx; p.footR[2] -= bz; }
  if (d.tk < 1) {                                                   // changing posture: ease from the pose we were in
    d.tk = Math.min(1, d.tk + (g.dt || 0.016) / d.tT); const e = smooth(d.tk), F = d.from;
    p.x = lerp(F.x, p.x, e); p.y = lerp(F.y, p.y, e); p.z = lerp(F.z, p.z, e); p.chest[0] = lerp(F.c0, p.chest[0], e);
    p.lean = lerp(F.lean, p.lean, e) + (d.tT < 1.2 ? 0.42 : 0.15) * Math.sin(Math.PI * d.tk);    // the trunk goes forward to sit down and to get up
    for (let i = 0; i < 4; i++) { p.footL[i] = lerp(F.fl[i], p.footL[i], e); p.footR[i] = lerp(F.fr[i], p.footR[i], e); }
    p.footL[4] = mixA(F.fl[4], p.footL[4], e); p.footR[4] = mixA(F.fr[4], p.footR[4], e);
  }
  const stale = g.t - d.tSolved > 0.25; d.tSolved = g.t;
  composeArm(p, 0, L, d.arm[0], g, stale); composeArm(p, 1, L, d.arm[1], g, stale);
  take(d.last, p);
  if (!L.length && d.tk >= 1) release(d);
}
