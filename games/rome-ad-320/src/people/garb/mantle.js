// The mantle of women (palla): a long rectangle laid over both shoulders and the back, the left end hanging down in
// front, the right end drawn across the body under the breast and thrown over the left shoulder; worn bare-headed
// or drawn up over the head. And the short veil alone.
import { SkinGeo, CLS, SLOT, autoSkin, B, Z, TAU, PI, sm, lerp, tab, foldAt, FOLD_MEAN, rowsN, wrap, mark, line } from './kit.js';
import { cloakR, cloakSkin, headR } from './cape.js';

const A0 = 0.6, A1 = TAU + 1.75;                                   // from the left edge in front, round the back, across the front, to over the left shoulder
export function palla(lod, o = {}) {
  const g = new SkinGeo(), n = [56, 20, 9][lod], ph = o.ph || 0, D = [1, 0.45, 0.2][lod], S = (a) => (a - A0) / (A1 - A0), F = (a) => foldAt(lod, a, ph);
  const over = (a) => sm(TAU - 1.2, TAU + 0.3, a);                                             // 1 where the cloth lies over its own first turn
  const top = (a) => 1.458 - 0.2 * Math.sin(PI * sm(TAU - 1.5, A1, a)) ** 1.4 - 0.02 * sm(A1 - 0.5, A1, a);
  const bot = (a) => lerp(lerp(0.62, 0.5, sm(A0, PI, a)), 1.02, sm(TAU - 1.3, A1, a) ** 1.3) + 0.012 * Math.sin(6 * a + ph);
  const R = (a, y) => cloakR(a, y) - 0.03 * Math.sin(a) ** 2 * sm(1.42, 1.3, y) + 0.004 + 0.014 * over(a)
    + (0.008 + 0.03 * sm(1.4, 0.8, y)) * (F(a * 1.3) - FOLD_MEAN * 0.6) * sm(1.46, 1.38, y) + 0.03 * Math.max(0, 1.1 - y) * (1 - 0.5 * over(a));
  const edgeK = (a) => 1 - Math.sin(PI * S(a)) ** 0.5;
  g.mat(CLS.CLOTH, SLOT.SECOND, Z.PALLA);
  const m = mark(g);
  wrap(g, { n, a0: A0, a1: A1, rows: rowsN(Math.max(3, Math.round(14 * D) + (lod ? 0 : 3)), 1.4), top, bot, r: R, sk: (a, x, y, z) => cloakSkin(a, x, y, z, 0.6), u: (a) => S(a) * 1.9,
    sway: (t, a) => Math.pow(t, 1.4) * (0.4 + 0.5 * edgeK(a)) });
  line(g, m, 0.0035, Z.PALLA);
  if (o.veil) veilHead(g, lod, 1.436);
  return g;
}
// Cloth drawn over the head: round the skull, open at the face, falling to the shoulders.
export function veilHead(g, lod, y0) {
  const n = [26, 10, 6][lod], OPEN = [[1.44, 0.75], [1.5, 0.85], [1.56, 1.0], [1.62, 0.95], [1.67, 0.78], [1.705, 0.3], [1.72, 0]];
  const ys = lod === 0 ? [y0, 1.48, 1.505, 1.53, 1.56, 1.59, 1.62, 1.65, 1.68, 1.705, 1.725, 1.738] : lod === 1 ? [y0, 1.5, 1.56, 1.63, 1.7, 1.738] : [y0, 1.55, 1.67, 1.738];
  const R = (a, y) => { const c = Math.cos(a), neck = sm(1.56, y0, y);
    return lerp(headR(a, y, 0.024 - 0.004 * c), cloakR(a, Math.max(y, 1.44)) + 0.01, neck * neck) * (1 - sm(1.71, 1.74, y) * 0.85); };
  g.mat(CLS.CLOTH, SLOT.SECOND, Z.PALLA);
  const m = mark(g), y1 = ys[ys.length - 1];
  wrap(g, { n, cz: 0.012, rows: ys.map((y) => (y - y0) / (y1 - y0)), top: () => y0, bot: () => y1, flip: true, ang: (a, t, y) => { const op = tab(OPEN, y); return op + (TAU - 2 * op) * (a / TAU); },
    r: R, sk: (a, x, y, z) => autoSkin('head', x, y, z), u: (a) => a / TAU, edge: (y) => 30 + (y - y0) * 250, sway: (t) => 0.25 * (1 - t) ** 2 });
  line(g, m, 0.004, Z.PALLA);
  if (lod === 0) { g.mat(CLS.HAIR, SLOT.HAIR);                                                 // the hair parted over the brow, seen under the veil
    wrap(g, { n: 10, cz: 0.012, a0: -1.05, a1: 1.05, rows: [0, 0.5, 1], top: () => 1.712, bot: () => 1.635, r: (a, y) => headR(a, y, 0.012), sk: () => [B.HEAD, 1] }); }
}
// The veil alone: over the head, the shoulders and the upper back.
export function veil(lod) {
  const g = new SkinGeo(), n = [36, 14, 8][lod];
  g.mat(CLS.CLOTH, SLOT.SECOND, Z.PALLA); const m = mark(g), bot = (a) => 1.22 - 0.1 * (0.5 - 0.5 * Math.cos(a)) + 0.012 * Math.sin(5 * a);
  wrap(g, { n, a0: 0.55, a1: TAU - 0.55, rows: lod === 2 ? [0, 1] : rowsN(lod ? 3 : 6), top: () => 1.452, bot,
    r: (a, y) => cloakR(a, y) - 0.022 * Math.sin(a) ** 2 + 0.004 + 0.012 * (foldAt(lod, a, 2.2) - FOLD_MEAN) * sm(1.45, 1.36, y), sk: (a, x, y, z) => cloakSkin(a, x, y, z, 0.6), sway: (t) => 0.6 * t * t });
  line(g, m, 0.0035, Z.PALLA);
  veilHead(g, lod, 1.436);
  return g;
}
