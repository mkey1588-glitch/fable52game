// Shrubs: a dark mass with sprays of leaves standing out of it. Pure; runs in workers.
import { M } from '../core/mats.js';
import { LEAF_PATTERNS as P, LEAF_SIZE } from './leaf_glsl.js';
import { TS, full, fine, card, norm, lerp3 } from './tree_core.js';

export const dark = (h, k) => (Math.round(((h >> 16) & 255) * k) << 16) | (Math.round(((h >> 8) & 255) * k) << 8) | Math.round((h & 255) * k);
// Leaf pattern a tint stands for: grey-green = olive-like, dark = small evergreen leaves, otherwise laurel-like.
export function patOf(tint) {
  const r = (tint >> 16) & 255, g = (tint >> 8) & 255, b = tint & 255;
  return g - (r + b) / 2 < 22 ? P.OLIVE : 0.3 * r + 0.59 * g + 0.11 * b < 100 ? P.MYRTLE : P.LAUREL;
}
// Dome-shaped bush of radius rad standing on (x, y, z); it is about 1.35 rad high. o: { pat, top (height / rad), flex }
export function bush(g, x, y, z, rad, tint, r, o = {}) {
  const pat = o.pat ?? patOf(tint), top = (o.top ?? 1.35) * rad, ph = r.f() * 6.283, fx = o.flex ?? 0.5;
  if (TS.detail === 0 || full()) {
    const k = TS.detail === 0 ? 1 : 0.8;
    g.set(M.FOLIAGE, TS.detail === 0 ? tint : dark(tint, 0.7)).ao(TS.detail === 0 ? 0.85 : 0.7).flex(TS.detail === 0 ? 0 : fx * 0.3);
    g.push().translate(x, y + top * 0.44, z).rotY(ph).scale(rad * k, top * 0.56 * k, rad * k * 0.92); g.sphere(0, 0, 0, 1, o.max ? 5 : 6, TS.detail === 0 || o.max ? 3 : 4); g.pop(); g.flex(0);
    if (TS.detail === 0) return g.ao(1);
  }
  const L = Math.max(0.3, Math.min(LEAF_SIZE[pat] * 1.2, rad * 0.95)), n = Math.max(8, Math.min(o.max || 34, Math.round(9 * rad * (rad + top) / (L * L))));
  const C = [x, y + top * 0.3, z];
  for (let i = 0; i < n; i++) {
    const ct = 1 - (i + 0.5) / n * 1.15, st = Math.sqrt(1 - ct * ct), a = i * 2.39996 + ph, k = 0.85 + 0.2 * r.f();
    const E = [x + st * Math.cos(a) * rad * k, y + top * (0.36 + 0.64 * ct) * k, z + st * Math.sin(a) * rad * k], out = norm([E[0] - C[0], E[1] - C[1], E[2] - C[2]]);
    const len = L * (0.85 + 0.3 * r.f()), ta = r.f() * 6.283, d = norm([out[0] * 0.55 + Math.cos(ta) * 0.6, out[1] * 0.55 + 0.4, out[2] * 0.55 + Math.sin(ta) * 0.6]);
    const B = [E[0] - d[0] * len, Math.max(y + 0.03, E[1] - d[1] * len), E[2] - d[2] * len], ao = 0.6 + 0.4 * Math.max(0, ct), vr = Math.floor(r.f() * 6), flip = r.f() < 0.5;
    if (full()) { g.set(M.LEAF, tint).ao(ao); card(g, B, E, out, pat, { v: vr, flip, fb: fx * 0.5, ft: fx + 0.4, c: C }); }
    if (fine()) {
      const q = r.fork(vr), s = LEAF_SIZE[pat] * 0.5; g.set(M.LEAF, tint);
      for (let j = 0; j < 4; j++) {
        const b = lerp3(B, E, 0.2 + 0.7 * q.f()), dd = norm([out[0] + (q.f() - 0.5) * 1.5, out[1] + 0.3 + (q.f() - 0.5), out[2] + (q.f() - 0.5) * 1.5]), l = s * (0.8 + 0.4 * q.f());
        g.ao(ao * (0.8 + 0.2 * q.f())); card(g, b, [b[0] + dd[0] * l, b[1] + dd[1] * l, b[2] + dd[2] * l], out, pat, { v: 8 + Math.floor(q.f() * 6), fb: fx * 0.6, ft: 1, c: C });
      }
    }
  }
  return g.ao(1);
}
