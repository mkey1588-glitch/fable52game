// Men's and children's hair. The fashions of the early fourth century: the close military crop of the Tetrarchs
// with its sharp straight hairline; the longer hair of Constantine's time combed forward from the crown into a
// fringe of comma-shaped locks over the brow; curls; the bald crown with a fringe round the sides and back.
import { SkinGeo, CLS, SLOT } from '../skin.js';
import { definePart } from '../parts.js';
import { sheet, hash, sm } from './util.js';
import { scalp, lineOf, courses, cap, HEAD, LINE_M } from './hairkit.js';

const PI = Math.PI;
const LINE_CROP = [[0, 9.5], [0.62, 9.5], [0.82, 9.25], [0.98, 8.2], [1.2, 7.3], [1.36, 7.4], [1.5, 8.02], [1.85, 8.0], [2.0, 6.6], [2.2, 4.8], [PI, 4.55]];
const LINE_FRINGE = [[0, 9.3], [0.55, 9.3], [0.85, 9.05], [1.03, 8.0], [1.2, 6.9], [1.36, 7.1], [1.5, 7.85], [1.85, 7.8], [2.0, 6.4], [2.2, 4.6], [PI, 4.25]];
const LINE_CHILD = [[0, 9.15], [0.6, 9.1], [0.9, 8.7], [1.05, 7.6], [1.25, 7.0], [1.5, 7.3], [1.85, 7.2], [2.0, 6.0], [2.2, 4.5], [PI, 4.2]];
const STYLES = {
  // lift of the cap at levels 0 / 1 / 2, then the courses of locks
  hair_m_crop: { line: LINE_CROP, cap: [0.0036, 0.007, 0.012], step: 0.78, len: 1.2, w: 0.026, h: 0.0022, lift: 0.0042, over: 0.02, seed: 3 },
  hair_m_fringe: { line: LINE_FRINGE, cap: [0.0042, 0.009, 0.013], step: 0.8, len: 1.6, w: 0.023, h: 0.0032, lift: 0.0065, over: 0.3, seed: 11,
    drift: (t, a) => (Math.abs(a) > 0.5 && Math.abs(a) < 2.1 && t < 10.2 ? -0.22 : 0), tip: (t, a, j) => (Math.abs(a) < 0.95 && t < 9.5 ? [0.05, (a > 0 ? -1 : 1) * 0.06 * (j % 2 ? 1 : 0.4)] : [0, 0]) },
  hair_m_curly: { line: LINE_M, cap: [0.005, 0.011, 0.014], step: 0.62, len: 0.62, w: 0.021, h: 0.0065, lift: 0.0075, over: 0.18, seed: 23, pts: 3,
    drift: (t, a) => (hash(Math.round(t * 9), Math.round(a * 14)) - 0.5) * 1.6 },
  hair_child: { line: LINE_CHILD, cap: [0.0045, 0.01, 0.013], step: 0.85, len: 1.7, w: 0.025, h: 0.0026, lift: 0.007, over: 0.35, seed: 5,
    drift: (t, a) => (Math.abs(a) > 0.5 && Math.abs(a) < 2.2 && t < 10 ? -0.12 : 0), tip: (t, a) => (Math.abs(a) < 1 ? [0.04, (a > 0 ? 1 : -1) * 0.03] : [0, 0]) },
};
for (const name in STYLES) definePart(name, { slot: 'hair', region: 'hair', build(lod) {
  const S = STYLES[name], g = new SkinGeo(), line = lineOf(S.line); g.mat(CLS.HAIR, SLOT.HAIR);
  const relief = lod === 1 ? (t, a) => 0.82 + 0.36 * hash(Math.round(t * 2.2), Math.round(a * 5)) : null;
  cap(g, line, S.cap[lod], [9, 5, 3][lod], [26, 12, 6][lod], { bump: relief, under: lod ? (S.over || 0) * 0.6 : 0 });
  if (lod === 0) courses(g, { ...S, line });
  return g.normals().finish();
} });
// The bald crown: hair only in a band from the temples round the back of the head.
definePart('hair_m_bald', { slot: 'hair', region: 'hair', build(lod) {
  const g = new SkinGeo(), line = lineOf(LINE_M), A0 = 1.02, hi = (a) => 8.75 - 0.5 * sm(2.2, 3.0, Math.abs(a)) + 0.25 * sm(1.3, 1.0, Math.abs(a)); g.mat(CLS.HAIR, SLOT.HAIR);
  const rows = [5, 3, 2][lod], cols = [20, 10, 6][lod], lift = [0.003, 0.007, 0.012][lod];
  sheet(g, rows, cols + 1, (i, j) => {
    const u = j / cols, a = A0 + (2 * PI - 2 * A0) * u, aw = a > PI ? a - 2 * PI : a, s = i / (rows - 1), lo = line(aw), t = lo + (hi(aw) - lo) * s, edge = Math.min(u, 1 - u) < 0.01 || s > 0.99 || s < 0.01;
    const p = scalp(t, aw, edge && lod < 2 ? -0.0004 : lift); return [Math.abs(Math.abs(aw) - PI) < 0.01 ? 0 : p[0], p[1], p[2], u * 3, s * 0.4, HEAD];
  }, { out: [0, 1.62, 0.012] });
  if (lod === 0) courses(g, { line, top: 8.7, step: 0.7, len: 1.2, w: 0.022, h: 0.0026, lift: 0.0048, over: 0.12, seed: 31, skip: (t, a) => Math.abs(a) < A0 + 0.05 || t > hi(a) + 0.05,
    drift: (t, a) => (Math.abs(a) < 2.2 ? 0.15 : 0) });
  return g.normals().finish();
} });
