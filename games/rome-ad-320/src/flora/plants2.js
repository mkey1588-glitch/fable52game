// Small plants of beds, banks and walls: acanthus, lilies, wild flowers, grass tufts, reeds, flower carpets,
// vines and ivy. Pure; runs in workers. r is the plant's own generator; level 2 adds to level 1 (see trees.js).
import { M } from '../core/mats.js';
import { LEAF_PATTERNS as P, LEAF_SIZE, LEAF_ASPECT } from './leaf_glsl.js';
import { TS, full, fine, limb, card, norm } from './tree_core.js';
import { blade } from './plants.js';

const ring = (a) => [Math.cos(a), 0, Math.sin(a)];
// n upright cards crossing at (x, y, z): the cheapest plant. o: { v, fb, ft, lean, w }
export function cross(g, x, y, z, hgt, pat, tint, r, n = 2, o = {}) {
  const ph = r.f() * 3.1416, more = o.more || 0; g.set(M.LEAF, tint);
  for (let i = 0; i < n + more; i++) {                                 // the first n at street level, `more` at arm's reach
    const a = ph + (i < n ? i * 3.1416 / n : (i - n + 0.5) * 3.1416 / more), d = ring(a + 1.5708), ln = o.lean ?? 0.12, vr = o.v ?? Math.floor(r.f() * 6);
    const tip = [x + ring(a)[0] * hgt * ln * (r.f() - 0.5) * 2, y + hgt, z + ring(a)[2] * hgt * ln * (r.f() - 0.5) * 2], flip = r.f() < 0.5;
    if (more && !(i < n ? full() : fine())) continue;
    card(g, [x, y, z], tip, d, pat, { v: vr, fb: o.fb ?? 0, ft: o.ft ?? 1, w: o.w, flip });
  }
  return g;
}
// Acanthus: a rosette of big arching leaves, s long.
export function acanthus(g, x, y, z, s, r) {
  const ph = r.f() * 6.283, n1 = 5, n2 = 5; g.set(M.LEAF, 0x3f6a30).ao(0.9);
  for (let i = 0; i < n1 + n2; i++) {
    const inner = i >= n1, a = ph + i * 2.39996, el = (inner ? 1.0 : 0.45) + (r.f() - 0.5) * 0.3, len = s * (inner ? 0.75 : 1) * (0.85 + 0.3 * r.f()), vr = Math.floor(r.f() * 6);
    const dir = [Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)];
    if (inner ? fine() : full()) blade(g, [x, y + 0.02, z], dir, [0, 1, 0], len, P.ACANTHUS, { seg: TS.detail > 1 ? 4 : 2, v: vr, droop: len * 0.45, fb: 0.1, ft: 0.8 });
  }
  return g.ao(1);
}
// Reeds: a clump of canes hgt tall leaning out of a wet foot.
export function reeds(g, x, y, z, hgt, r) {
  const n1 = 4, n2 = 5, ph = r.f() * 6.283;
  for (let i = 0; i < n1 + n2; i++) {
    const a = ph + i * 2.39996, d = 0.1 + 0.35 * r.f(), ln = 0.08 + 0.2 * r.f(), h = hgt * (0.7 + 0.4 * r.f()), vr = Math.floor(r.f() * 8), tw = r.f() * 3.1416;
    if (!(i < n1 ? full() : fine())) continue;
    g.set(M.LEAF, i % 3 === 2 ? 0x767c4e : 0x58703c).ao(0.75 + 0.25 * r.f());      // grey-green cane leaves (they read much brighter against the tawny river than on a lawn)
    blade(g, [x + Math.cos(a) * d, y - 0.1, z + Math.sin(a) * d], norm([Math.cos(a) * ln, 1, Math.sin(a) * ln]), ring(tw), h, P.REED, { seg: TS.detail > 1 ? 4 : 3, v: vr, droop: -h * 0.02, fb: 0, ft: 1, w: h * LEAF_ASPECT[P.REED] });
  }
  return g.ao(1);
}
// Carpet of low flowers over a bed: the rectangle centred on (x, z), half sizes hx by hz, turned by rot.
export function carpet(g, x, y, z, hx, hz, rot, variant, tint, r) {
  if (!full()) return g;
  const c = Math.cos(rot), s = Math.sin(rot), L = LEAF_SIZE[P.CARPET], nx = Math.max(1, Math.round(2 * hx / L)), nz = Math.max(1, Math.round(2 * hz / L)), wx = 2 * hx / nx, wz = 2 * hz / nz;
  g.set(M.LEAF, tint).ao(1);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const lx = -hx + (i + 0.5) * wx, lz = -hz + j * wz, B = [x + lx * c - lz * s, y + 0.05, z + lx * s + lz * c], T = [B[0] - wz * s, y + 0.05 + 0.04 * (r.f() - 0.3), B[2] + wz * c];
    card(g, B, T, [0, 1, 0], P.CARPET, { v: variant + 4 * Math.floor(r.f() * 3), fb: 0, ft: 0.06, w: wx, flip: r.f() < 0.5 });
  }
  return g;
}
// Vine lying over a pergola top: from a to b ([x, y, z] along the middle of the top), w wide; shoots hang at the sides.
export function vine(g, a, b, w, r) {
  const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, L0 = LEAF_SIZE[P.VINE] * 1.25, n = Math.round(l * w / (L0 * L0 * 1.7 * 1.7 * 0.36)), n2 = Math.round(l * w / (L0 * L0 * 0.3)), green = 0x6a8a3a;
  for (let i = 0; i < n + n2; i++) {                                    // big sprays at street level, life-size ones at arm's reach
    const L = i < n ? L0 * 1.7 : L0, t = r.f(), sd = (r.f() - 0.5) * w, yaw = r.f() * 6.283, tilt = (r.f() - 0.5) * 0.5, len = L * (0.8 + 0.4 * r.f()), vr = Math.floor(r.f() * 6), hang = r.f() < 0.3;
    if (!(i < n ? full() : fine())) continue;
    const p = [a[0] + dx * t - uz * sd, a[1] + (b[1] - a[1]) * t + 0.06 + 0.1 * r.f(), a[2] + dz * t + ux * sd];
    g.set(M.LEAF, green).ao(0.8 + 0.2 * r.f());
    if (hang) { const e = sd < 0 ? -1 : 1, q = [a[0] + dx * t - uz * e * w / 2, p[1], a[2] + dz * t + ux * e * w / 2]; card(g, q, [q[0] - uz * e * 0.15, q[1] - len * 0.8, q[2] + ux * e * 0.15], [-uz * e, 0, ux * e], P.VINE, { v: vr, fb: 0.2, ft: 1 }); }
    else card(g, p, [p[0] + Math.cos(yaw) * len, p[1] + tilt * len * 0.3, p[2] + Math.sin(yaw) * len], [0, 1, 0], P.VINE, { v: vr, fb: 0.25, ft: 0.8, flip: r.f() < 0.5 });
  }
  return g.ao(1);
}
// Ivy on a wall face from a to b ([x, y, z] at its foot; the wall faces the left of a -> b), climbing to about hgt.
export function ivy(g, a, b, hgt, r) {
  const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, nx = dz / l, nz = -dx / l, L = LEAF_SIZE[P.IVY] * 1.5, n = Math.round(l * hgt * 0.7 / (L * L * 0.6));
  for (let i = 0; i < n * 2; i++) {
    const t = r.f(), hh = hgt * (0.55 + 0.45 * Math.sin(t * 9 + l) * Math.sin(t * 3.1 + 1)) * Math.pow(r.f(), 0.7), ang = (r.f() - 0.5) * 1.6, len = L * (0.75 + 0.5 * r.f()), off = 0.03 + 0.05 * r.f(), vr = Math.floor(r.f() * 6);
    if (!(i < n ? full() : fine())) continue;
    const B = [a[0] + dx * t + nx * off, a[1] + (b[1] - a[1]) * t + Math.max(0, hh - len * 0.6), a[2] + dz * t + nz * off];
    g.set(M.LEAF, 0x2f5228).ao(0.7 + 0.3 * r.f());
    card(g, B, [B[0] + dx / l * Math.sin(ang) * len, B[1] + Math.cos(ang) * len, B[2] + dz / l * Math.sin(ang) * len], [nx, 0, nz], P.IVY, { v: vr, fb: 0, ft: 0.12, flip: r.f() < 0.5 });
  }
  if (full()) { g.set(M.BARK, 0x4a3f33).ao(0.7); for (let k = 0; k < Math.max(1, Math.round(l / 3)); k++) { const t = (k + 0.3 + 0.4 * r.f()) / Math.max(1, Math.round(l / 3)), p = [a[0] + dx * t + nx * 0.03, a[1] + (b[1] - a[1]) * t, a[2] + dz * t + nz * 0.03]; limb(g, [p, [p[0] + dx / l * 0.2, p[1] + hgt * 0.4, p[2] + dz / l * 0.2], [p[0] - dx / l * 0.15, p[1] + hgt * 0.75, p[2] - dz / l * 0.15]], 0.025, 0.008, 3); } }
  return g.ao(1);
}
