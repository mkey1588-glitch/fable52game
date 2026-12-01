// Footwear, fitted to the bare foot of standin.js (footAt): sandals (a sole, a strap over the toes, one over the
// instep, one round the heel and a thong between the toes); closed shoes to the ankle, laced; the boots of soldiers
// and travellers to the calf. Built on the left foot and mirrored.
import { SkinGeo, CLS, SLOT, autoSkin, PI, lerp, wrap, ribbon, part } from './kit.js';
import { footAt, FOOT_X } from './standin.js';
import { leg } from '../shape.js';
import { definePart } from '../parts.js';

const X = FOOT_X, sk = (a, x, y, z) => autoSkin('legL', x, y, z), skP = (i, p) => autoSkin('legL', p[0], p[1], p[2]);
// the sole: a slab under the foot, a little larger than it
function sole(g, lod, th, grow) {
  const zs = lod === 0 ? [-0.066, -0.05, -0.01, 0.04, 0.085, 0.125, 0.165, 0.19, 0.201] : [-0.066, -0.02, 0.1, 0.201];
  g.loft(zs.map((z) => { const f = footAt(Math.max(-0.062, Math.min(0.196, z))); return { c: [X, th / 2 - 0.001, z], rx: f.w + grow, rz: th / 2, ax: [0, 0, 1], fwd: [0, 1, 0], sk, v: z }; }), lod === 0 ? 10 : 4, { cap0: true, cap1: true });
}
// the upper: the foot's own shape, e outside it, from heel to toe
function upper(g, lod, e, th) {
  const zs = lod === 0 ? [-0.066, -0.05, -0.012, 0.035, 0.08, 0.12, 0.16, 0.186, 0.2] : lod === 1 ? [-0.066, -0.02, 0.06, 0.13, 0.2] : [-0.066, 0.0, 0.11, 0.2];
  g.loft(zs.map((z) => { const f = footAt(Math.max(-0.062, Math.min(0.196, z))), h = f.h + e; return { c: [X, th + h / 2, z], rx: f.w + e, rz: h / 2, ax: [0, 0, 1], fwd: [0, 1, 0], sk, v: z }; }), [12, 6, 4][lod], { cap0: true, cap1: true });
}
// the leg of a shoe or boot: from the ankle up
function shaft(g, lod, y0, y1, e, flare) {
  const n = [12, 6, 4][lod], ys = lod === 0 ? Array.from({ length: Math.round((y1 - y0) / 0.035) + 1 }, (_, i) => i / Math.round((y1 - y0) / 0.035)) : [0, 1];
  wrap(g, { n, cx: X, cz: -0.006, rows: ys.concat(lod ? [] : [1.0001]).map((t) => 1 - t).reverse(), top: () => y1, bot: () => y0,
    r: (a, y, t) => { const L = leg('m', Math.max(y, 0.075)), k = e + flare * (y - y0) / (y1 - y0) - (t < 0 ? 0.01 : 0); return 1 / Math.hypot(Math.cos(a) / (L.rz + k), Math.sin(a) / (L.rx + k)); }, sk });
}
// a strap over the foot at z, from the sole on the inside to the sole on the outside
function strap(g, z, w, slant = 0, n = 6) {
  const P = [], W = [];
  for (let i = 0; i <= n; i++) { const th = lerp(-1.75, 1.75, i / n), zz = z + slant * Math.cos(th), f = footAt(zz); P.push([X + Math.sin(th) * (f.w + 0.004), Math.max(0.004, f.h / 2 + Math.cos(th) * (f.h / 2 + 0.004)), zz]); W.push([0, 0, w]); }
  ribbon(g, P, W, skP, { flip: true });
}

definePart('sandals', { slot: 'feet', build: part((lod) => {
  const g = new SkinGeo(); if (lod === 2) return g;
  g.mat(CLS.LEATHER, SLOT.LEATHER); sole(g, lod, 0.012, 0.008);
  if (lod === 0) { strap(g, 0.125, 0.011); strap(g, 0.05, 0.009, -0.012); strap(g, 0.09, 0.006, 0.02);
    const P = [], W = [];                                                                      // the heel strap, round the back of the heel to the instep strap
    for (let i = 0; i <= 8; i++) { const a = lerp(-2.05, 2.05, i / 8) + PI, f = footAt(-0.03), r = 1 / Math.hypot(Math.cos(a) / 0.047, Math.sin(a) / (f.w + 0.004)); P.push([X + Math.sin(a) * r, 0.062 - 0.018 * Math.cos(a - PI), -0.012 + Math.cos(a) * r]); W.push([0, 0.006, 0]); }
    ribbon(g, P, W, skP);
    ribbon(g, [[X - 0.012, 0.03, 0.172], [X - 0.008, 0.045, 0.13], [X - 0.002, 0.062, 0.095]], [0.004, 0, 0], skP);     // the thong between the toes
  } else { strap(g, 0.12, 0.014, 0, 3); strap(g, 0.045, 0.012, 0, 3); }
  g.mirror(); return g;
}) });
// closed shoes (calcei), cut low at the ankle and laced over the instep
definePart('shoes', { slot: 'feet', covers: ['feet'], build: part((lod) => {
  const g = new SkinGeo(); g.mat(CLS.LEATHER, SLOT.LEATHER);
  if (lod < 2) sole(g, lod, 0.01, 0.005);
  upper(g, lod, 0.007, lod < 2 ? 0.008 : 0); shaft(g, lod, 0.05, 0.128, 0.009, 0.004);
  if (lod === 0) for (const z of [0.02, 0.05, 0.08]) strap(g, z, 0.003, 0, 4);
  g.mirror(); return g;
}) });
// boots to the calf, laced up the front: soldiers, hunters, travellers, muleteers
definePart('boots', { slot: 'feet', covers: ['feet'], build: part((lod) => {
  const g = new SkinGeo(); g.mat(CLS.LEATHER, SLOT.LEATHER);
  if (lod < 2) sole(g, lod, 0.013, 0.006);
  upper(g, lod, 0.009, lod < 2 ? 0.011 : 0); shaft(g, lod, 0.05, 0.27, 0.021, 0.003);
  if (lod === 0) {
    for (let y = 0.09; y < 0.26; y += 0.035) { const L = leg('m', y), P = []; for (let i = 0; i <= 4; i++) { const a = lerp(-0.7, 0.7, i / 4); P.push([X + Math.sin(a) * (L.rx + 0.026), y + 0.01 * Math.cos(a * 2.2), -0.006 + L.cz + Math.cos(a) * (L.rz + 0.026)]); } ribbon(g, P, [0, 0.003, 0], skP); }
    for (const z of [0.03, 0.065]) strap(g, z, 0.003, 0, 4); }
  g.mirror(); return g;
}) });
