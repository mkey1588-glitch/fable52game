// Things worn at the waist: the broad military belt with its metal stiffeners and long strap end (the mark of
// anyone in the emperor's service), the gladiator's broad belt of bronze, a purse, a knife in its sheath.
import { SkinGeo, CLS, SLOT, autoSkin, COLS, lerp, hull, band, ribbon, lump, part } from './kit.js';
import { definePart } from '../parts.js';

const at = (a, y, off) => { const r = hull('m', Math.max(y, 0.92), a) + off; return [Math.sin(a) * r, y, Math.cos(a) * r]; };
const skinAt = (p) => autoSkin('skirt', p[0], p[1], p[2]);

definePart('belt_mil', { slot: 'gear', build: part((lod) => {
  const g = new SkinGeo(), by = 1.04; if (lod === 2) return g;
  g.mat(CLS.LEATHER, SLOT.LEATHER);
  band(g, 'm', by - 0.026, by + 0.026, 0.021, COLS[lod], { rows: [0, 0.5, 1], bulge: (a, y) => (Math.abs(y - by) < 1e-4 ? 0.003 : 0) });
  if (lod) return g;
  g.mat(CLS.METAL, SLOT.METAL);
  for (let i = -5; i <= 5; i++) { if (i === 0) continue; const p = at(i * 0.27, by, 0.026); lump(g, p, [0, 1, 0], 0.046, 0.007, 0.003, skinAt(p), 4, [[-0.5, 0.5], [-0.38, 1.6], [-0.2, 0.7], [0.2, 0.7], [0.38, 1.6], [0.5, 0.5]]); }   // propeller stiffeners
  const b = at(-0.02, by, 0.028); lump(g, b, [1, 0, 0], 0.04, 0.03, 0.0045, skinAt(b), 6, [[-0.5, 0.75], [-0.35, 1], [0.35, 1], [0.5, 0.75]]);            // the buckle plate
  g.mat(CLS.LEATHER, SLOT.LEATHER); const P = [];                                                 // the strap end, passed along the belt and hanging at the right hip
  for (let i = 0; i <= 6; i++) { const t = i / 6, a = lerp(-0.15, -0.62, Math.min(1, t * 2.2)), y = by - 0.2 * Math.max(0, t - 0.4) / 0.6; P.push(at(a, y, 0.03 + 0.03 * Math.max(0, t - 0.4))); }
  ribbon(g, P, P.map((p, i) => (i < 3 ? [0, 0.011, 0] : [0.011 * Math.cos(-0.62), 0, -0.011 * Math.sin(-0.62)])), (i, p) => skinAt(p), { sway: (t) => 0.5 * Math.max(0, t - 0.4), flip: true });
  g.mat(CLS.METAL, SLOT.METAL); const e = P[6]; lump(g, [e[0], e[1] - 0.016, e[2]], [0, 1, 0], 0.04, 0.012, 0.003, skinAt(e), 5, [[-0.5, 0.3], [-0.2, 1], [0.3, 0.8], [0.5, 0.5]]);
  return g;
}) });
definePart('belt_broad', { slot: 'gear', build: part((lod) => {
  const g = new SkinGeo(); if (lod === 2) return g;
  g.mat(CLS.METAL, SLOT.METAL);
  band(g, 'm', 0.958, 1.048, 0.02, COLS[lod] >> (lod ? 0 : 1), { rows: lod ? [0, 0.5, 1] : [0, 0.2, 0.5, 0.8, 1], bulge: (a, y) => 0.008 * Math.sin((y - 0.958) / 0.09 * Math.PI) });
  g.mat(CLS.LEATHER, SLOT.LEATHER);
  for (const y of [0.952, 1.046]) band(g, 'm', y, y + 0.012, 0.024, COLS[lod] >> 1);
  return g;
}) });
// a leather purse hung from the belt by its drawstring, at the right hip
definePart('purse', { slot: 'gear', build: part((lod) => {
  const g = new SkinGeo(); if (lod === 2) return g;
  g.mat(CLS.LEATHER, SLOT.LEATHER); const p = at(-0.62, 0.94, 0.062), sk = skinAt(p); g.sway(0.15);
  lump(g, p, [0, 1, 0], 0.085, 0.034, 0.024, sk, lod ? 5 : 8, [[-0.5, 0.45], [-0.3, 0.95], [0.05, 1], [0.32, 0.55], [0.4, 0.3], [0.5, 0.5]]);
  if (lod === 0) { g.sway(0); ribbon(g, [at(-0.62, 1.04, 0.03), at(-0.62, 1.0, 0.05), [p[0], 0.975, p[2]]], [0.0035, 0, 0.002], (i, q) => skinAt(q)); }
  g.sway(0); return g;
}) });
// a knife in a leather sheath with a bronze chape, at the left hip
definePart('knife', { slot: 'gear', build: part((lod) => {
  const g = new SkinGeo(); if (lod === 2) return g;
  const p = at(0.66, 0.94, 0.06), sk = skinAt(p), ax = [0.12, -0.99, 0.05]; g.sway(0.12);
  g.mat(CLS.LEATHER, SLOT.LEATHER); lump(g, p, ax, 0.15, 0.015, 0.008, sk, lod ? 4 : 6, [[-0.5, 0.9], [-0.2, 1], [0.3, 0.8], [0.5, 0.35]]);
  g.mat(CLS.WOOD, SLOT.LEATHER); lump(g, [p[0] - ax[0] * 0.115, p[1] - ax[1] * 0.115, p[2] - ax[2] * 0.115], ax, 0.085, 0.011, 0.008, sk, lod ? 4 : 6);
  if (lod === 0) { g.mat(CLS.METAL, SLOT.METAL); lump(g, [p[0] + ax[0] * 0.078, p[1] + ax[1] * 0.078, p[2] + ax[2] * 0.078], ax, 0.02, 0.009, 0.0075, sk, 5);
    g.sway(0); g.mat(CLS.LEATHER, SLOT.LEATHER); ribbon(g, [at(0.66, 1.04, 0.03), at(0.66, 1.01, 0.05), [p[0], 0.995, p[2]]], [0.004, 0, -0.003], (i, q) => skinAt(q)); }
  g.sway(0); return g;
}) });
// the charioteer's corset: leather thongs wound round the ribs over the tunic
definePart('corset', { slot: 'gear', build: part((lod) => {
  const g = new SkinGeo(); if (lod === 2) return g;
  g.mat(CLS.LEATHER, SLOT.LEATHER); const sk = (a, x, y, z) => autoSkin('torso', x, y, z);
  for (let i = 0; i < (lod ? 3 : 6); i++) { const y = 1.09 + i * (lod ? 0.085 : 0.042); band(g, 'm', y, y + (lod ? 0.03 : 0.018), 0.058 + 0.004 * (i % 2), COLS[lod] >> 1, { sk }); }
  return g;
}) });
// the breast band (strophium) women wear at the baths and for exercise
definePart('breastband', { slot: 'garment', build: part((lod) => {
  const g = new SkinGeo(); g.mat(CLS.CLOTH, SLOT.GARMENT, 8);
  band(g, 'f', 1.215, 1.305, 0.011, COLS[lod] >> (lod ? 0 : 1), { rows: lod === 2 ? [0, 1] : [0, 0.5, 1], sk: (a, x, y, z) => autoSkin('torso', x, y, z) });
  return g;
}) });
