// The toga of the fourth century, worn by senators and magistrates on formal business: a great weight of white wool
// wound round the body, passing under the right arm and over the left shoulder; its upper edge folded flat into a
// broad band that crosses the chest from the right hip to the left shoulder (the "banded" toga); a deep curved fold
// (sinus) hanging in front of the thighs; the end falling from the left forearm. praetexta: the purple border.
import { SkinGeo, CLS, SLOT, Z, COLS, PI, sm, lerp, hull, foldAt, FOLD_MEAN, rowsN, wrap, mark, line, hemMark, mixSkin, autoSkin } from './kit.js';
import { cloakR, cloakSkin } from './cape.js';

export function toga(lod, o = {}) {
  const g = new SkinGeo(), n = COLS[lod], D = [1, 0.45, 0.2][lod], ph = 0.7;
  const left = (a) => (0.5 + 0.5 * Math.sin(a)) ** 0.9, L = (a) => sm(-0.35, 0.85, Math.sin(a));       // 1 on the figure's left
  const top = (a) => lerp(1.07, 1.462, left(a));
  const hem = (a) => 0.21 - 0.1 * L(a) - 0.03 * (0.5 - 0.5 * Math.cos(a)) + 0.014 * Math.sin(4 * a + 1);
  const F = (a, y) => foldAt(lod, a + (y - 1) * 1.1, ph);                                                // folds drawn up towards the left shoulder
  const body = (a, y) => Math.max(hull('m', y, a), hull('m', 0.92, a)) + 0.062 + 0.045 * Math.max(0, 1 - y) - 0.032 * sm(-0.5, -0.95, Math.sin(a)) * sm(1.12, 0.95, y) * sm(0.56, 0.68, y);
  const R = (a, y) => lerp(body(a, Math.min(y, 1.1)), cloakR(a, y) - 0.012, L(a) * sm(0.7, 1.0, y) + sm(1.12, 1.3, y) * (1 - L(a)))
    + (0.006 + 0.03 * sm(1.42, 0.9, y)) * (F(a, y) - FOLD_MEAN * 0.7);
  const skin = (a, x, y, z) => cloakSkin(a, x, y, z, x > 0 ? 0.5 : 0);
  g.mat(CLS.CLOTH, SLOT.SECOND, Z.TOGA);
  const m = mark(g), nr = Math.max(3, Math.round(15 * D) + (lod ? 0 : 2));
  wrap(g, { n, rows: rowsN(nr, 1.2), top, bot: hem, r: R, sk: skin, sway: (t) => 0.5 * Math.pow(t, 1.6) });
  if (lod < 2) line(g, hemMark(g, m, n, lod ? 1 : 4), 0.004, Z.LINING);
  // the folded band along the upper edge
  const bw = 0.115, bandR = (a, y, t) => R(a, y) + 0.012 + 0.008 * Math.sin(PI * t);
  if (lod < 2) {
    g.mat(CLS.CLOTH, SLOT.SECOND, Z.TBAND);
    wrap(g, { n, rows: lod ? [0, 1] : [0, 0.33, 0.67, 1], top: (a) => top(a) + 0.012, bot: (a) => top(a) - bw, r: bandR, sk: skin });
    if (o.praetexta) { g.mat(CLS.CLOTH, SLOT.TRIM, Z.BORDER);
      wrap(g, { n, rows: [0, 1], top: (a) => top(a) + 0.014, bot: (a) => top(a) - 0.022, r: (a, y, t) => bandR(a, y, 0.1) + 0.003, sk: skin }); }
  }
  if (lod === 2) return g;
  // the sinus: a deep fold hanging in a curve in front of the thighs, from the right hip up to the left arm
  g.mat(CLS.CLOTH, SLOT.SECOND, Z.TOGA);
  const a0 = -1.65, a1 = 1.5, sTop = (a) => Math.min(top(a) - bw + 0.02, lerp(0.98, 1.2, sm(a0, a1, a))), sBot = (a) => Math.min(sTop(a) - 0.03, 0.5 + 0.52 * Math.abs((a + 0.3) / 1.7) ** 1.7);
  const m2 = mark(g);
  wrap(g, { n: lod ? 8 : 26, a0, a1, rows: rowsN(lod ? 3 : 8), top: sTop, bot: sBot, r: (a, y, t) => R(a, y) + 0.01 + 0.014 * Math.sin(PI * t) ** 0.7 + 0.016 * t + 0.01 * t * Math.sin(a * 9 + 1), sk: skin, sway: (t) => 0.45 * t * t });
  line(g, m2, 0.004, Z.LINING);
  if (o.praetexta) { g.mat(CLS.CLOTH, SLOT.TRIM, Z.BORDER);
    wrap(g, { n: lod ? 8 : 26, a0, a1, rows: [0, 1], top: (a) => sBot(a) + 0.03, bot: sBot, r: (a, y) => R(a, y) + 0.03 + 0.01 * Math.sin(a * 9 + 1), sk: skin, sway: () => 0.4 }); }
  // the end of the toga falling from the left forearm in stacked folds
  g.mat(CLS.CLOTH, SLOT.SECOND, Z.TOGA);
  const m3 = mark(g), armSkin = (a, x, y, z) => mixSkin(cloakSkin(a, x, y, z, 0), autoSkin('armL', x, Math.max(y, 0.9), z), 0.55 * sm(0.5, 0.95, y));
  wrap(g, { n: lod ? 4 : 12, a0: 1.05, a1: 2.0, rows: rowsN(lod ? 3 : 9), top: () => 1.02, bot: (a) => 0.2 + 0.05 * Math.sin((a - 1.05) * 9),
    r: (a, y, t) => R(a, y) + 0.016 + 0.02 * t + 0.016 * Math.sin((a - 1.05) / 0.95 * PI * 5) * (0.4 + 0.6 * t), sk: armSkin, sway: (t) => 0.7 * t * t });
  line(g, m3, 0.004, Z.LINING);
  return g;
}
