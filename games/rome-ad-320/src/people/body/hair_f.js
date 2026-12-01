// Women's hair of the early fourth century: parted in the middle, waved to the sides over the temples and the
// tops of the ears and drawn back: to a knot at the nape (bun), in deep waves to a small coil (waves), into a broad
// plait folded up over the crown (plait: the "Scheitelzopf" of the empresses), or left long (girls).
import { SkinGeo, CLS, SLOT } from '../skin.js';
import { definePart } from '../parts.js';
import { sheet, hash } from './util.js';
import { lineOf, lock, cap, sidePath, HEAD } from './hairkit.js';

const PI = Math.PI;
export const LINE_F = [[0, 9.3], [0.6, 9.2], [0.9, 8.3], [1.05, 7.0], [1.3, 6.3], [1.6, 6.2], [1.9, 5.8], [2.2, 4.3], [PI, 4.0]];
// locks from the parting down both sides. S: { rows: [lam...], w, h, lift, wave, wn, sig1, sweep }
export function parted(g, S, id = 0) {
  S.rows.forEach((lam, k) => { for (const side of [1, -1]) {
    const back = Math.max(0, lam - 1.9), s1 = S.sig1 - back * 0.5, sw = S.sweep * (1 - back * 0.4);
    const lift = (s, sg) => S.lift * (0.45 + 0.75 * Math.sin(Math.min(1, sg / 1.1) * PI * 0.6)) * (1 + S.wave * Math.sin(sg * S.wn + (S.phase || 0))) + 0.0008;
    lock(g, sidePath(side, lam, 0.015, 0.78, sw * 0.35, lift, 5), S.w, S.h, id++, { taper: 0.95, flat: true });
    lock(g, sidePath(side, lam + sw * 0.35 * 0.55, 0.62, s1, sw, (s, sg) => lift(s, sg) + 0.0012, 6), S.w * 1.1, S.h, id++, { taper: 1, flat: true });
  } });
  return id;
}
// a knot of hair: a ball with a spiral relief. c = centre, r = radii [x, y, z]
export function knot(g, c, r, rows, cols, turns = 3) {
  sheet(g, rows, cols + 1, (i, j) => {
    const v = (i + 0.35) / (rows - 0.3) * PI, u = 2 * PI * j / cols, k = 1 + 0.09 * Math.sin(u * 2 + v * turns * 2), sv = Math.sin(v);
    return [c[0] + r[0] * k * sv * Math.cos(u), c[1] + r[1] * k * Math.cos(v), c[2] + r[2] * k * sv * Math.sin(u), u / PI + v * 0.6, v * 0.25, HEAD];
  }, { cap0: true, cap1: true, out: c });
}
const ROWS = [0.74, 0.98, 1.22, 1.46, 1.7, 1.95, 2.2, 2.45, 2.72];
const STYLES = {
  hair_f_bun: { cap: [0.005, 0.011, 0.014], rows: ROWS, w: 0.028, h: 0.003, lift: 0.0115, wave: 0.22, wn: 9, sig1: 1.4, sweep: 0.75, knot: [[0, 1.582, -0.103], [0.036, 0.03, 0.03]] },
  hair_f_waves: { cap: [0.005, 0.012, 0.015], rows: ROWS, w: 0.028, h: 0.0022, lift: 0.013, wave: 0.5, wn: 13, sig1: 1.42, sweep: 0.6, knot: [[0, 1.566, -0.09], [0.026, 0.02, 0.022]] },
};
for (const name in STYLES) definePart(name, { slot: 'hair', region: 'hair', build(lod) {
  const S = STYLES[name], g = new SkinGeo(), line = lineOf(LINE_F); g.mat(CLS.HAIR, SLOT.HAIR);
  const side = (t, a) => 1 + 0.5 * Math.min(1, Math.abs(Math.sin(a))) * (t < 9.6 ? 1 : 0.4) + (lod === 1 ? 0.2 * hash(Math.round(t * 2), Math.round(a * 4)) : 0);   // fuller at the sides
  cap(g, line, S.cap[lod], [8, 5, 3][lod], [24, 12, 6][lod], { bump: side });
  if (lod === 0) parted(g, S);
  knot(g, S.knot[0], S.knot[1], [6, 4, 3][lod], [10, 6, 4][lod]);
  return g.normals().finish();
} });
