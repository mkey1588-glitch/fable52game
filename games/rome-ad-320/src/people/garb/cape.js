// Hooded capes, pulled on over the head: the paenula (to the knee, hanging lowest in front and behind, lifted at the
// sides by the arms), the shorter birrus, the shoulder cape of workers and travellers. The hood hangs on the back
// or is up over the head.
import { SkinGeo, CLS, SLOT, autoSkin, B, Z, COLS, TAU, sm, lerp, tab, sup, foldAt, FOLD_MEAN, rowsN, wrap, mark, line, hemMark, mixSkin } from './kit.js';
import { headNeck } from '../shape.js';

// The surface a cloak hangs on: clear of any tunic, its sleeves and the hanging arms. [height, value]
const W = [[0.3, 0.335], [0.9, 0.31], [1.3, 0.295], [1.39, 0.282], [1.435, 0.245], [1.455, 0.15], [1.478, 0.085]];
const DF = [[0.3, 0.26], [0.9, 0.228], [1.2, 0.2], [1.36, 0.165], [1.43, 0.125], [1.455, 0.098], [1.478, 0.08]];
const DB = [[0.3, 0.27], [0.9, 0.238], [1.2, 0.205], [1.36, 0.17], [1.43, 0.13], [1.455, 0.1], [1.478, 0.082]];
export const cloakR = (a, y) => sup(a, tab(W, y), tab(DF, y), tab(DB, y), 2.3);
// Cloth over the shoulders moves with the arm under it, from the shoulder to the wrist; what hangs below the hand
// stays with the body, and below the hips half follows the legs.
export function cloakSkin(a, x, y, z, armK = 0.5) {
  let w = autoSkin('skirt', x, y, z); if (y < 0.93) w = mixSkin(autoSkin('torso', x, y, z), w, 0.4);
  const k = sm(0.13, 0.22, Math.abs(x)) * sm(1.42, 1.3, y) * sm(0.62, 0.86, y) * armK;
  return k > 0 ? mixSkin(w, autoSkin(x > 0 ? 'armL' : 'armR', x, Math.max(y, 0.88), z), k) : w;
}
export const headR = (a, y, e) => { const h = headNeck(Math.min(y, 1.7)), c = Math.cos(a), s = Math.sin(a); return 1 / Math.hypot(c / (h.rz + e), s / (h.rx + e)); };

// o: { hem (front and back), rise (how much higher the hem is at the sides), hood 'down'|'up', ph }
export function cape(lod, o) {
  const g = new SkinGeo(), n = COLS[lod], ph = o.ph || 0, D = [1, 0.45, 0.2][lod], side = (a) => Math.sin(a) ** 2, front = (a) => (0.5 + 0.5 * Math.cos(a)) ** 2;
  const F = (a) => foldAt(lod, a, ph);
  const top = (a) => 1.478 - 0.022 * front(a);
  const hem = (a) => o.hem + o.rise * side(a) - 0.04 * Math.abs(Math.cos(a)) ** 3 + 0.014 * Math.sin(5 * a + ph * 3) - 0.02 * (F(a) - FOLD_MEAN);
  const R = (a, y) => cloakR(a, y) + (0.012 + 0.05 * sm(1.4, 0.8, y)) * (F(a) - FOLD_MEAN * 0.6) * sm(1.46, 1.36, y) + 0.05 * Math.max(0, 1.1 - y) * (1 - 0.6 * side(a));
  g.mat(CLS.CLOTH, SLOT.SECOND, Z.CLOAK);
  const m = mark(g), len = 1.45 - o.hem, nr = Math.max(3, Math.round(len * 17 * D) + (lod === 0 ? 3 : 1));
  wrap(g, { n, rows: rowsN(nr, 1.5), top, bot: hem, r: R, sk: cloakSkin, sway: (t) => 0.75 * Math.pow(t, 1.5) });
  if (lod < 2) line(g, hemMark(g, m, n, lod ? 2 : Math.min(nr, 6)), 0.004, Z.LINING);
  if (o.hood === 'up') hoodUp(g, lod, top); else if (lod < 2) hoodDown(g, lod, top);
  return g;
}
// The hood lying in a soft roll on the shoulders and upper back, its point hanging down.
function hoodDown(g, lod, top) {
  const n = [20, 8][lod], a0 = TAU * 0.2, a1 = TAU * 0.8;
  g.mat(CLS.CLOTH, SLOT.SECOND, Z.HOOD);
  const k = (a) => Math.sin((a - a0) / (a1 - a0) * Math.PI) ** 0.6;                           // fades out towards the collar bones
  wrap(g, { n, a0, a1, rows: lod ? [0, 0.4, 1] : [0, 0.15, 0.35, 0.6, 0.85, 1], top: (a) => top(a) + 0.03 * k(a), bot: (a) => 1.44 - 0.11 * k(a) ** 2 * (0.5 - 0.5 * Math.cos(a)),
    r: (a, y, t) => cloakR(a, Math.min(y, 1.47)) + 0.004 + k(a) * (0.012 + 0.05 * Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.8 + (t < 0.2 ? 0.02 * (1 - t / 0.2) : 0)),
    sk: (a, x, y, z) => autoSkin('torso', x, Math.min(y, 1.45), z), sway: (t) => 0.15 * t, edge: () => 60 });
}
// The hood up: round the head and closed under the chin, open at the face, ending in a short point at the crown.
function hoodUp(g, lod, top) {
  const n = [26, 10, 6][lod], OPEN = [[1.478, 0.2], [1.5, 0.22], [1.535, 0.5], [1.6, 0.8], [1.66, 0.66], [1.7, 0.2], [1.715, 0]];
  const ys = lod === 0 ? [1.478, 1.5, 1.52, 1.545, 1.575, 1.61, 1.645, 1.68, 1.71, 1.74, 1.765, 1.785] : lod === 1 ? [1.478, 1.52, 1.58, 1.65, 1.72, 1.785] : [1.478, 1.56, 1.68, 1.785];
  const R = (a, y) => { const e = 0.03 - 0.006 * Math.cos(a), top_ = sm(1.7, 1.79, y), c = Math.cos(a);
    const r = Math.max(headR(a, y, e) * (1 - 0.3 * sm(1.52, 1.478, y) * (0.5 + 0.5 * c)), 0.07 * sm(1.56, 1.478, y) + 0.085 * sm(1.5, 1.478, y) * (0.5 - 0.5 * c));
    return lerp(r, 0.012, top_ * top_) * (1 + 0.45 * top_ * (0.5 - 0.5 * c)); };              // the point leans back
  g.mat(CLS.CLOTH, SLOT.SECOND, Z.HOOD);
  const m = mark(g), y0 = ys[0], y1 = ys[ys.length - 1];
  wrap(g, { n, cz: 0.012, rows: ys.map((y) => (y - y0) / (y1 - y0)), top: () => y0, bot: () => y1, flip: true,
    ang: (a, t, y) => { const op = tab(OPEN, y); return op + (TAU - 2 * op) * (a / TAU); },
    r: (a, y) => R(a, y), sk: (a, x, y, z) => autoSkin('head', x, y, z), u: (a) => a / TAU, edge: () => 80 });
  line(g, m, 0.005, Z.LINING);
  if (lod === 0) {                                                                             // hair seen under the hood, over the brow
    g.mat(CLS.HAIR, SLOT.HAIR);
    wrap(g, { n: 8, cz: 0.012, a0: -0.75, a1: 0.75, rows: [0, 1], top: () => 1.7, bot: () => 1.655, r: (a, y) => headR(a, y, 0.011), sk: () => [B.HEAD, 1] });
  }
}
