// Two more women's styles: the broad plait folded up from the nape over the crown (the fashion of Helena and
// Fausta's time), and the long loose hair of girls, falling behind the shoulders.
import { SkinGeo, CLS, SLOT } from '../skin.js';
import { B } from '../skeleton.js';
import { definePart } from '../parts.js';
import { sheet, table, hash } from './util.js';
import { lineOf, lock, cap, scalp, scalpDir, HEAD } from './hairkit.js';
import { LINE_F, parted } from './hair_f.js';

const PI = Math.PI, ROWS = [0.74, 0.98, 1.22, 1.46, 1.7, 1.95, 2.2, 2.45, 2.72];
const fuller = (lod) => (t, a) => 1 + 0.5 * Math.min(1, Math.abs(Math.sin(a))) * (t < 9.6 ? 1 : 0.4) + (lod === 1 ? 0.2 * hash(Math.round(t * 2), Math.round(a * 4)) : 0);
definePart('hair_f_plait', { slot: 'hair', region: 'hair', build(lod) {
  const g = new SkinGeo(), line = lineOf(LINE_F); g.mat(CLS.HAIR, SLOT.HAIR);
  cap(g, line, [0.005, 0.011, 0.014][lod], [8, 5, 3][lod], [24, 12, 6][lod], { bump: fuller(lod) });
  if (lod === 0) parted(g, { rows: ROWS, w: 0.028, h: 0.003, lift: 0.0115, wave: 0.25, wn: 10, sig1: 1.4, sweep: 0.8 });
  // the plait: a band up the middle of the back of the head, over the crown, its end tucked in above the brow
  const n = [30, 9, 4][lod], cols = lod === 0 ? 5 : 3, L0 = 3.5, L1 = 1.15;
  sheet(g, n, cols, (i, j) => {
    const s = i / (n - 1), lam = L0 + (L1 - L0) * s, q = (j / (cols - 1)) * 2 - 1, hw = 0.023 - 0.008 * s * s, edge = Math.abs(q) > 0.99;
    const braid = lod === 0 ? 0.0035 * (j === 2 ? -0.4 : 0.5 + 0.5 * Math.sin(2 * PI * i / 3.3 + (j === 1 ? 0 : PI))) : 0;
    const p = scalpDir(q * hw / 0.085, Math.sin(lam), Math.cos(lam), edge ? 0.0035 : 0.0105 * (1 - 0.5 * s ** 6) + braid);
    return [p[0], p[1], p[2], q * 0.2 + 0.5, s * 3, HEAD];
  }, { out: [0, 1.62, 0.012] });
  return g.normals().finish();
} });
// where long hair hangs behind the neck and on the back: [y, half-width, depth behind the axis]
const HANG = [[1.375, 0.085, 0.124], [1.42, 0.085, 0.112], [1.47, 0.078, 0.098], [1.53, 0.066, 0.086]];
const hangAt = (u, y) => [u * table(HANG, y, 1), y, -table(HANG, y, 2) * (1 - 0.25 * u * u), 0, 0, -1];
const SK = [HEAD, HEAD, [B.HEAD, 0.6, B.NECK, 0.4], [B.NECK, 0.5, B.CHEST, 0.5], [B.CHEST, 1], [B.CHEST, 1]], SW = [0, 0, 0.1, 0.25, 0.4, 0.55];
definePart('hair_f_long', { slot: 'hair', region: 'hair', build(lod) {
  const g = new SkinGeo(), line = lineOf(LINE_F); g.mat(CLS.HAIR, SLOT.HAIR);
  cap(g, line, [0.005, 0.011, 0.014][lod], [8, 5, 3][lod], [24, 12, 6][lod], { bump: fuller(lod) });
  if (lod === 0) {
    let id = parted(g, { rows: ROWS, w: 0.028, h: 0.0026, lift: 0.0105, wave: 0.12, wn: 7, sig1: 1.36, sweep: 0.35 });
    for (let k = 0; k < 9; k++) { const u = (k - 4) / 4, a = PI - u * 1.25, ys = [1.53, 1.47, 1.42, 1.375 + 0.012 * hash(k, 3)];
      const P = [scalp(6.4, a, 0.009), scalp(5.3, a, 0.0095), ...ys.map((y) => hangAt(u * (1 - 0.06 * hash(k, y * 100)), y))];
      lock(g, P, 0.034, 0.004, id++, { taper: 1, sk: (i) => SK[i], sway: (i) => SW[i] }); }
  } else {
    const us = lod === 1 ? [-1, -0.5, 0, 0.5, 1] : [-1, 0, 1], ys = [1.565, 1.47, 1.375];
    sheet(g, 3, us.length, (i, j) => { const p = hangAt(us[j], Math.min(ys[i], 1.53)); g.sway([0, 0.25, 0.55][i]); return [p[0], ys[i], p[2] - 0.004, j / 2, i * 0.2, [SK[1], SK[3], SK[4]][i]]; }, { out: [0, 1.5, 0] });
    g.sway(0);
  }
  return g.normals().finish();
} });
