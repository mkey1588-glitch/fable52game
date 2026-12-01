// The tunic in all its forms: one generator. A wide tube of cloth from the neck slit to the hem, falling over the
// shoulders, gathered by a belt (the cloth bloused over it) or hanging free from shoulders and chest. Sleeves are
// in sleeve.js. The skin seen inside the wide neck slit is part of the mesh.
import { SkinGeo, CLS, SLOT, autoSkin, Z, COLS, sm, hull, foldAt, FOLD_MEAN, rowsN, wrap, band, ribbon, lump, mark, line, hemMark } from './kit.js';
import { sleeves } from './sleeve.js';

// o: { build 'm'|'f', hem (m above ground), belt (height, 0 = none), blouse 0..1, ease, full (depth of the skirt folds), flare,
//      sleeve 'none'|'short'|'long'|'wide', send (height of the sleeve end), ph (fold phase), dip (how much lower the hem hangs
//      at the sides), sway (of the hem), cord (the belt is a cord), slot (colour slot of the cloth), bare (left shoulder let down),
//      cap (how far the cloth stands out over the shoulder) }
export function tunic(lod, o) {
  const g = new SkinGeo(), n = COLS[lod], b = o.build || 'm', by = o.belt || 0, ph = o.ph || 0, slot = o.slot ?? SLOT.GARMENT, D = [1, 0.5, 0.25][lod];
  const F = (a) => foldAt(lod, a, ph), side = (a) => Math.sin(a) ** 2, front = (a) => (0.5 + 0.5 * Math.cos(a)) ** 2;
  const slip = (a) => (o.bare ? sm(0.25, 0.9, a) * sm(2.6, 1.9, a) : 0);
  const top = (a) => 1.457 - 0.034 * front(a) - 0.006 * (0.5 - 0.5 * Math.cos(a)) ** 2 - 0.2 * slip(a);
  const hem = (a) => Math.max(0.035, o.hem - (o.dip ?? 0.03) * side(a) + 0.012 * Math.sin(3 * a + ph * 7) - 0.014 * (F(a) - FOLD_MEAN));
  const base = (a, y) => { let r = hull(b, y, a); if (y < 0.92) r = Math.max(r, hull(b, 0.92, a)); if (!by && y < 1.3) r = Math.max(r, hull(b, 1.3, a) * (1 - 0.05 * side(a))); return r; };
  const capY = o.sleeve === 'long' ? 1.275 : 1.25, capW = o.cap ?? (o.sleeve === 'none' ? 0.022 : 0.072);
  const cap = (a, y) => capW * Math.pow(side(a), 1.5) * sm(1.462, 1.432, y) * sm(capY, capY + 0.09, y) * (1 - slip(a));
  const drop = (y) => Math.max(0, 1.0 - y);
  const gath = (y) => (by ? 0.012 * sm(by + 0.24, by + 0.04, y) + 0.004 * sm(1.44, 1.3, y) : 0.005 + (0.014 + o.full * 0.7) * sm(1.38, 0.5, y));
  const pinch = (a, y) => side(a) ** 2 * sm(1.0, 0.92, y) * sm(0.56, 0.66, y);                 // the hanging hands keep the cloth to the hips
  const up = (a, y) => { const q = by ? 1 : 1 - 0.85 * pinch(a, y);
    return base(a, y) + cap(a, y) + (1 - q) * 0.009 + q * (o.ease * (0.6 + 0.4 * sm(1.45, 1.36, y)) + gath(y) * (F(a) - FOLD_MEAN) * (1 - 0.5 * side(a))
      + (by ? o.blouse * 0.036 * sm(by + 0.2, by + 0.06, y) * (1 - 0.78 * side(a)) * (0.7 + 0.3 * sm(by + 0.012, by + 0.05, y)) : o.flare * drop(y) * (1 - 0.5 * side(a)))); };
  const yS = by ? by - 0.024 : 0, yU = by ? by + 0.012 : 0;                                    // where the skirt begins; the lip of the blouse
  const skirt = (a, y) => { const d = yS - y, k = sm(0, 0.07, d);
    return base(a, y) + 0.009 + (1 - 0.9 * pinch(a, y)) * (k * (o.ease + o.full * (0.3 + 0.7 * F(a)) * (1 - 0.62 * side(a)) * (0.45 + d * 1.25)) + o.flare * d * (1 - 0.5 * side(a))); };
  const edgeB = (y, yb, t, a) => (y - hem(a)) * 250, sw = o.sway ?? 0.45;
  const lined = (m, rows) => line(g, hemMark(g, m, n, lod ? 1 : rows), 0.004);                   // the inside of the hem
  if (lod === 2) {                                                                          // far: one plain tube
    g.mat(CLS.CLOTH, slot, Z.BODY); const yt = 1.44, ys = [yt, 1.3, by || 1.1, 0.9, o.hem > 0.4 ? -1 : 0.5, o.hem].filter((y) => y >= o.hem);
    wrap(g, { n, rows: ys.map((y) => (yt - y) / (yt - o.hem)), top: () => yt, bot: () => o.hem, r: (a, y) => (by && y < yS ? skirt(a, y) : up(a, Math.max(y, yU))), sway: (t) => sw * t * t });
  } else {
    g.mat(CLS.SKIN, SLOT.SKIN);                                                              // the skin inside the neck slit
    wrap(g, { n: Math.max(8, n >> 1), rows: [0, 1], top: () => 1.476, bot: (a) => top(a) - 0.004, r: (a, y, t) => (t ? hull(b, y, a) + 0.004 : 0.054), sk: (a, x, y, z) => autoSkin('torso', x, y, z) });
    g.mat(CLS.CLOTH, slot, Z.NECK);
    wrap(g, { n, rows: [0, 1], top, bot: (a) => top(a) - 0.024, r: (a, y, t) => up(a, y) - (t ? 0 : 0.004), edge: (y, yb, t) => (1 - t) * 6 });
    g.mat(CLS.CLOTH, slot, Z.BODY);
    if (by) {
      wrap(g, { n, rows: rowsN(Math.round(11 * D) + 2, 1.45), top: (a) => top(a) - 0.024, bot: () => yU, r: up, edge: edgeB });
      wrap(g, { n, rows: [0, 1], top: () => by + 0.034, bot: () => yS, r: (a, y) => hull(b, y, a) + 0.009, edge: edgeB });     // the waist under the belt
      belt(g, lod, b, by, o); g.mat(CLS.CLOTH, slot, Z.BODY);
      const m = mark(g); wrap(g, { n, rows: rowsN(Math.max(2, Math.round((yS - o.hem) * 26 * D) + (lod ? 0 : 2)), 1.25), top: () => yS, bot: hem, r: skirt, sway: (t) => sw * Math.pow(t, 1.4), edge: edgeB });
      lined(m, 4);
    } else {
      const m = mark(g); wrap(g, { n, rows: rowsN(Math.round((1.43 - o.hem) * 24 * D) + 3, 1.3), top: (a) => top(a) - 0.024, bot: hem, r: up, sway: (t) => sw * Math.pow(sm(0.3, 1, t), 1.4), edge: edgeB });
      lined(m, 4);
    }
  }
  if (o.sleeve && o.sleeve !== 'none') sleeves(g, lod, o, slot);
  return g;
}

// The belt: a strap (or a twisted cord) with a buckle, the free end tucked and hanging at the front.
function belt(g, lod, b, by, o) {
  const n = COLS[lod], h = o.cord ? 0.007 : 0.015, off = 0.0135;
  if (o.cord) g.mat(CLS.CLOTH, SLOT.THIRD, Z.BAND); else g.mat(CLS.LEATHER, SLOT.LEATHER);
  band(g, b, by - h, by + h, off, n, { rows: [0, 0.5, 1], bulge: (a, y) => (Math.abs(y - by) < 1e-4 ? 0.004 : 0) });
  if (lod > 0) return;
  const zf = hull(b, by, 0) + off + 0.004, sk = autoSkin('torso', 0, by, 0.1), x0 = o.cord ? 0.012 : -0.018;
  if (!o.cord) { g.mat(CLS.METAL, SLOT.METAL); lump(g, [x0, by, zf + 0.001], [1, 0, 0], 0.022, 0.017, 0.003, sk, 6, [[-0.5, 0.7], [-0.3, 1], [0.3, 1], [0.5, 0.7]]); g.mat(CLS.LEATHER, SLOT.LEATHER); }
  const P = [], W = [], L = o.cord ? 0.2 : 0.13;                                               // the free end: over the belt, then hanging
  for (let i = 0; i <= 5; i++) { const t = i / 5, y = by + 0.012 - L * t; P.push([x0 + 0.03 + 0.012 * t, y, hull(b, Math.max(y, by - 0.03), 0.2) + off + 0.012 + (o.full || 0) * 0.5 * t]); W.push([o.cord ? 0.004 : 0.011, 0, 0]); }
  ribbon(g, P, W, (i, p) => autoSkin('torso', p[0], p[1], p[2]), { sway: (t) => 0.5 * t * t });
  if (!o.cord) { g.mat(CLS.METAL, SLOT.METAL); const e = P[5]; lump(g, [e[0], e[1] - 0.012, e[2]], [0, 1, 0], 0.03, 0.012, 0.003, autoSkin('torso', e[0], e[1], e[2]), 5); }
  g.sway(0);
}
