// Headgear: the flat-topped fur cap of soldiers and officials (pilleus pannonicus), a broad straw sun hat, a fillet
// of wool tied round the head, a wreath of leaves. Caps and hats hide the hair part and bring the hair that shows
// below them. (Hoods are part of the capes, the veil part of the mantle.)
import { SkinGeo, CLS, SLOT, B, Z, TAU, PI, lerp, sm, wrap, ribbon, mark, line, part } from './kit.js';
import { headR } from './cape.js';
import { definePart } from '../parts.js';

const HEAD = [B.HEAD, 1], CZ = 0.014;
// hair below a cap: at the temples and down the back of the head
function fringe(g, lod, yTop) {
  g.mat(CLS.HAIR, SLOT.HAIR);
  wrap(g, { n: [18, 8, 5][lod], cz: CZ, a0: 0.95, a1: TAU - 0.95, rows: lod ? [0, 1] : [0, 0.35, 0.7, 1], top: () => yTop, bot: (a) => lerp(1.6, 1.555, sm(1.6, 2.6, a) * sm(TAU - 1.6, TAU - 2.6, a)),
    r: (a, y, t) => headR(a, y, 0.011 - 0.006 * t * t), sk: () => HEAD });
}
definePart('pilleus', { slot: 'head', covers: ['hair'], build: part((lod) => {
  const g = new SkinGeo(), n = [20, 9, 6][lod], rim = (a) => 1.662 - 0.012 * Math.cos(a), R = (a) => headR(a, 1.64, 0.017);
  g.mat(CLS.FUR, SLOT.LEATHER);
  const rows = lod === 0 ? [-0.0001, 0, 0.12, 0.45, 0.8, 0.95, 1] : [0, 0.5, 1];
  wrap(g, { n, cz: CZ, rows: rows.map((t) => 1 - t).reverse(), top: () => 1.748, bot: rim, r: (a, y, t) => R(a) * (1.06 - 0.05 * t) * (t > 1 ? 0.92 : 1) - (t < 0.06 ? 0.006 * (1 - t / 0.06) : 0), sk: () => HEAD });
  g.loft([{ c: [0, 1.748, CZ], rx: 1, rz: 1, f: (a) => R(a) * 1.06 - 0.006, sk: HEAD, v: 1.77 }, { c: [0, 1.753, CZ], rx: 1, rz: 1, f: (a) => R(a) * 0.7, sk: HEAD, v: 1.8 }], n, { cap1: true });
  fringe(g, lod, 1.668); return g;
}) });
definePart('hat_straw', { slot: 'head', covers: ['hair'], build: part((lod) => {
  const g = new SkinGeo(), n = [24, 10, 6][lod], R = (a) => headR(a, 1.65, 0.016);
  g.mat(CLS.STRAW, SLOT.THIRD);
  const ys = lod === 0 ? [1.688, 1.72, 1.75, 1.775, 1.792, 1.8] : [1.688, 1.75, 1.8], k = (y) => Math.sqrt(Math.max(0.03, 1 - ((y - 1.688) / 0.114) ** 2.2));
  g.loft(ys.map((y) => ({ c: [0, y, CZ], rx: 1, rz: 1, f: (a) => R(a) * k(y), sk: HEAD, v: y - 1.6 })), n, { cap1: true });
  const m = mark(g), rs = lod === 0 ? [0, 0.3, 0.65, 1] : [0, 1];                                 // the brim: wide, drooping a little, wavy at the edge
  for (let j = 0; j < rs.length; j++) for (let i = 0; i <= n; i++) { const a = i / n * TAU, t = rs[j], r = lerp(R(a) * 0.98, 0.205 + 0.008 * Math.sin(a * 3), t);
    g.v(Math.sin(a) * r, 1.69 - 0.03 * t * t + 0.006 * t * Math.sin(a * 5 + 1), CZ + Math.cos(a) * r, 0, 0, 0, a / TAU, t * 0.2, HEAD); }
  for (let j = 0; j < rs.length - 1; j++) for (let i = 0; i < n; i++) { const p = m[0] + j * (n + 1) + i, q = p + n + 1; g.quad(p, q, q + 1, p + 1); }
  line(g, m, 0.004);
  fringe(g, lod, 1.69); return g;
}) });
// a fillet (vitta): a band of wool round the head, knotted behind, the ends hanging
definePart('fillet', { slot: 'head', build: part((lod) => {
  const g = new SkinGeo(); if (lod === 2) return g;
  g.mat(CLS.CLOTH, SLOT.TRIM, Z.BAND); const yc = (a) => 1.672 - 0.014 * (0.5 - 0.5 * Math.cos(a));
  wrap(g, { n: [20, 8][lod], cz: CZ, rows: [0, 1], top: (a) => yc(a) + 0.008, bot: (a) => yc(a) - 0.008, r: (a, y) => headR(a, y, 0.017), sk: () => HEAD, edge: () => 20 });
  if (lod === 0) for (const s of [-1, 1]) { const P = []; for (let i = 0; i <= 4; i++) { const t = i / 4; P.push([s * (0.012 + 0.012 * t), 1.655 - 0.13 * t, CZ - headR(PI, 1.64, 0.02) - 0.012 * t]); } ribbon(g, P, [0.007, 0, 0], HEAD, { flip: true, sway: (t) => 0.6 * t }); }
  return g;
}) });
// a wreath of leaves (laurel, ivy, or gilt): priests at the sacrifice, victors, diners
definePart('wreath', { slot: 'head', build: part((lod) => {
  const g = new SkinGeo(); if (lod === 2) return g;
  g.mat(CLS.WOOD, SLOT.THIRD); const N = lod ? 10 : 26, m = mark(g);
  for (let i = 0; i < N; i++) {
    const a = i / N * TAU + 0.1, up = i % 2 ? 1 : -1, y = 1.676 - 0.012 * (0.5 - 0.5 * Math.cos(a)), r = headR(a, y, 0.02), L = lod ? 0.05 : 0.036, H = 0.013, tilt = 0.5 * up, dir = a > PI ? -1 : 1;
    const P = (da, dy, dr) => g.v(Math.sin(a + da) * (r + dr), y + dy, CZ + Math.cos(a + da) * (r + dr), 0, 0, 0, i / N, 0.5, HEAD), dA = L / r * dir;
    const b = P(0, 0, 0), s1 = P(dA * 0.5, H * (0.6 + tilt), 0.006), tip = P(dA, H * 2.2 * tilt, 0.01), s2 = P(dA * 0.5, -H * (0.6 - tilt), 0.006);
    if (dir > 0) g.quad(b, s2, tip, s1); else g.quad(b, s1, tip, s2);
  }
  line(g, m, 0.002); return g;
}) });
