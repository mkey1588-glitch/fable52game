// Below the waist: the loincloth of labourers, bathers and the arena; trousers and leg wrappings of soldiers and
// travellers; the baker's cloth apron and the smith's hide apron.
import { SkinGeo, CLS, SLOT, autoSkin, Z, COLS, TAU, PI, sm, lerp, hull, foldAt, FOLD_MEAN, rowsN, wrap, band, ribbon, mark, line, part } from './kit.js';
import { leg } from '../shape.js';
import { definePart } from '../parts.js';

// Loincloth (subligaculum): a cloth wound round the hips and drawn between the legs, the top rolled, an end hanging in front.
for (const [name, b] of [['loincloth', 'm'], ['loincloth_f', 'f']]) definePart(name, { slot: 'garment', build: part((lod) => {
  const g = new SkinGeo(), n = [36, 14, 8][lod], F = (a) => foldAt(lod, a, 1.6);
  g.mat(CLS.CLOTH, SLOT.GARMENT, Z.LOIN);
  const bot = (a) => 0.775 + 0.035 * Math.sin(a) ** 2 + 0.008 * Math.sin(4 * a), R = (a, y) => hull(b, y, a) + 0.011 + 0.008 * (F(a) - FOLD_MEAN) * sm(1.0, 0.9, y);
  wrap(g, { n, rows: lod === 2 ? [0, 0.5, 1] : rowsN(lod ? 3 : 6), top: () => 0.995, bot, r: R, sway: (t) => 0.12 * t });
  if (lod === 2) return g;
  band(g, b, 0.985, 1.015, 0.014, n, { rows: [0, 0.5, 1], bulge: (a, y) => (Math.abs(y - 1.0) < 1e-4 ? 0.008 : 0) + 0.003 * Math.sin(a * 9) });
  const m = mark(g);                                                                              // the free end over the roll, hanging in front
  wrap(g, { n: lod ? 3 : 8, a0: -0.42, a1: 0.42, rows: rowsN(lod ? 2 : 5), top: () => 1.012, bot: (a) => 0.7 + 0.09 * Math.abs(a / 0.42) ** 1.5, r: (a, y, t) => R(a, y) + 0.016 + 0.01 * t, sway: (t) => 0.55 * t * t });
  line(g, m, 0.003);
  return g;
}) });

// Trousers (bracae): close-fitting wool, tucked into boots or bound with wrappings at the ankle.
definePart('bracae', { slot: 'garment', covers: ['thighs', 'shins'], build: part((lod) => {
  const g = new SkinGeo(), n = [14, 7, 5][lod], x = 0.095;
  g.mat(CLS.CLOTH, SLOT.THIRD, Z.BRACAE);
  wrap(g, { n: COLS[lod] >> 1, rows: lod === 2 ? [0, 1] : [0, 0.4, 0.75, 1], top: () => 1.0, bot: () => 0.84, r: (a, y) => hull('m', y, a) + 0.011 });       // seat and hips
  const from = g.nv, R = (a, y) => { const L = leg('m', Math.max(y, 0.075)), e = 0.011 + (lod ? 0 : 0.004 * Math.sin(y * 60 + 2 * Math.sin(a)) * (sm(0.62, 0.52, y) * sm(0.4, 0.5, y) + sm(0.22, 0.12, y)));
    return 1 / Math.hypot(Math.cos(a) / (L.rz + e), Math.sin(a) / (L.rx + e)); };
  const ys = lod === 0 ? [0.91, 0.86, 0.8, 0.72, 0.64, 0.57, 0.52, 0.48, 0.43, 0.37, 0.3, 0.23, 0.17, 0.12, 0.095] : lod === 1 ? [0.91, 0.78, 0.62, 0.5, 0.36, 0.2, 0.095] : [0.91, 0.5, 0.095];
  wrap(g, { n, cx: x, rows: ys.map((y) => (0.91 - y) / (0.91 - 0.095)), top: () => 0.91, bot: () => 0.095, r: R, sk: (a, px, y, z) => autoSkin('legL', px, y, z) });
  for (let i = from; i < g.nv; i++) g.pos[i * 3 + 2] += leg('m', Math.max(g.pos[i * 3 + 1], 0.075)).cz;
  g.mirror(from); return g;
}) });

// Leg wrappings (fasciae): bands of wool wound from the ankle to below the knee.
definePart('fasciae', { slot: 'feet', build: part((lod) => {
  const g = new SkinGeo(), n = [14, 7, 5][lod], x = 0.095; g.mat(CLS.CLOTH, SLOT.THIRD, Z.WRAPS);
  const R = (a, y) => { const L = leg('m', Math.max(y, 0.075)), e = 0.019 + (lod ? 0 : 0.0035 * Math.abs(Math.sin((y / 0.043 + a / TAU) * PI)));
    return 1 / Math.hypot(Math.cos(a) / (L.rz + e), Math.sin(a) / (L.rx + e)); };
  const nr = [18, 5, 2][lod];
  wrap(g, { n, cx: x, rows: rowsN(nr).concat(lod ? [] : [1.0001]), top: () => 0.455, bot: () => 0.085, r: (a, y, t) => R(a, y) - (t > 1 || t === 0 ? 0.008 : 0), sk: (a, px, y, z) => autoSkin('legL', px, y, z) });
  for (let i = 0; i < g.nv; i++) g.pos[i * 3 + 2] += leg('m', Math.max(g.pos[i * 3 + 1], 0.075)).cz;
  g.mirror(); return g;
}) });

// Aprons, tied at the waist over the tunic. kind 'baker': a linen cloth to the knee; 'smith': a hide with a bib and a neck strap.
function apron(lod, kind) {
  const g = new SkinGeo(), smith = kind === 'smith', n = [20, 8, 4][lod], by = 1.04, half = smith ? 1.15 : 1.35;
  const R = (a, y) => hull('m', Math.max(y, 0.92), a) + 0.052 + 0.09 * Math.max(0, by - y) + (y > by ? 0.016 * sm(by, by + 0.08, y) : 0) + (smith ? 0 : 0.008 * (foldAt(lod, a, 0.5) - FOLD_MEAN));
  const skin = (a, x, y, z) => autoSkin('skirt', x, y, z);
  if (smith) g.mat(CLS.CLOTH, SLOT.LEATHER, Z.HIDE); else g.mat(CLS.CLOTH, SLOT.THIRD, Z.APRON);
  const m = mark(g), top = (a) => (smith ? lerp(by + 0.02, 1.36, sm(0.75, 0.45, Math.abs(a))) : by + 0.02), bot = (a) => (smith ? 0.5 : 0.56) + 0.03 * (a / half) ** 2;
  wrap(g, { n, a0: -half, a1: half, rows: rowsN([10, 4, 2][lod], 1.1), top, bot, r: R, sk: skin, sway: (t) => (smith ? 0.2 : 0.45) * t * t });
  line(g, m, 0.003);
  if (lod === 2) return g;
  if (smith) g.mat(CLS.LEATHER, SLOT.LEATHER); else g.mat(CLS.CLOTH, SLOT.THIRD, Z.BAND);
  band(g, 'm', by - 0.009, by + 0.009, 0.056, COLS[lod] >> 1);                                 // the tie round the waist
  if (smith) for (const s of [-1, 1]) {                                                         // the strap round the neck
    const P = [], W = [];
    for (let i = 0; i <= 6; i++) { const t = i / 6, a = lerp(0.42, 2.6, t) * s, y = lerp(1.355, 1.462, sm(0, 0.55, t)); P.push([Math.sin(a) * (lerp(0.2, 0.1, sm(0, 0.5, t)) ), y + 0.004, Math.cos(a) * lerp(0.19, 0.1, sm(0, 0.5, t))]); W.push([0, 0.009, 0]); }
    for (const p of P) { const a = Math.atan2(p[0], p[2]), r = Math.max(Math.hypot(p[0], p[2]), hull('m', p[1], a) + 0.03); p[0] = Math.sin(a) * r; p[2] = Math.cos(a) * r; }
    ribbon(g, P, W, (i, p) => autoSkin('torso', p[0], p[1], p[2]), { flip: s < 0 });
  }
  return g;
}
definePart('apron', { slot: 'gear', build: part((lod) => apron(lod, 'baker')) });
definePart('apron_smith', { slot: 'gear', build: part((lod) => apron(lod, 'smith')) });
