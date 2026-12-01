// Vessels 3: storage and the hearth (dolium, cooking pot, casserole, tripod, cauldron).
import { M, C } from '../core/mats.js';
import { category } from './reg.js';
import { pk, shade, mixHex, TAU } from './lib.js';
import { vessel, pot } from './turn.js';
import { pipe, torus } from './solid.js';
import { ribbon } from './flat.js';
import { ware, contents } from './v_table.js';

const def = category('vessels');
const SOOT = 0x2a2522;
const arc = (r, y, a0, a1, n, f = (a) => 0) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [Math.cos(a) * r, y + f(a), Math.sin(a) * r]; });

// Dolium: the great storage jar of cellars and wine shops, taller than a child, mended with lead cramps.
// variant: 'lid' (terracotta cover); fill: wine, oil, grain ...
def('dolium', { grip: [[0.42, 1.28, 0, 0, 0, 1], [-0.42, 1.28, 0, 0, 0, 1]], carry: 'cart', mass: 330, at: { top: 1.32 } }, (g, o, L) => {
  const hex = o.tint ?? 0xb0744a;
  const prof = [[0, 0], [0.24, 0, 1], [0.4, 0.18], [0.58, 0.42], [0.67, 0.68], [0.62, 0.93], [0.47, 1.12], [0.37, 1.21], [0.36, 1.255], [0.43, 1.275, 1], [0.44, 1.31, 1]];
  g.set(M.POTTERY, hex).ao(1);
  const v = vessel(g, prof, L, { wall: 0.06, i0: 1, inTint: shade(hex, 0.6), inAo: 0.4, segs: [6, 12, 36], us: 1.5, col: (y) => shade(hex, 0.8 + 0.2 * Math.min(1, y / 0.5)) });
  if (o.variant === 'lid') { g.set(M.POTTERY, shade(hex, 1.08)).ao(1); pot(g, [[0.45, 1.31], [0.455, 1.335, 1], [0.12, 1.36], [0.06, 1.365], [0.05, 1.4], [0.075, 1.425, 1], [0, 1.43]], L, { segs: [6, 12, 24] }); }
  else contents(g, o, L, v, prof, 0.06, 'wine', 0.82);
  if (L === 2) { g.set(M.LEAD, C.lead).ao(0.5); for (const [a, y, r] of [[0.9, 0.78, 0.652], [1.02, 0.6, 0.655], [4.1, 0.9, 0.632]]) { g.push().rotY(a).translate(0, y, r); g.box(-0.05, -0.012, -0.004, 0.05, 0.012, 0.006, 'z-'); for (const sx of [-1, 1]) g.box(sx * 0.05 - 0.012, -0.03, -0.004, sx * 0.05 + 0.012, 0.03, 0.007, 'z-'); g.pop(); } }
});

// Cooking pot (olla) of coarse ware, black from the fire below. variant: 'lid'
def('cookpot', { grip: [[0.09, 0.17, 0, 0, 0, 1], [-0.09, 0.17, 0, 0, 0, 1]], carry: 'two', mass: 2.6 }, (g, o, L) => {
  const hex = o.tint ?? 0x8f6a52, prof = [[0, 0], [0.05, 0, 1], [0.085, 0.035], [0.106, 0.09], [0.094, 0.135], [0.076, 0.156], [0.08, 0.166], [0.094, 0.178]];
  g.set(M.POTTERY, hex).ao(1);
  const v = vessel(g, prof, L, { wall: 0.005, i0: 1, inTint: shade(hex, 0.6), inAo: 0.45, col: (y) => mixHex(SOOT, hex, Math.min(1, Math.max(0, (y - 0.03) / 0.12))) });
  if (o.variant === 'lid') { g.set(M.POTTERY, hex).ao(1); pot(g, [[0.09, 0.176], [0.092, 0.184, 1], [0.03, 0.205], [0.016, 0.21], [0.014, 0.225], [0.024, 0.236, 1], [0, 0.238]], L); }
  else contents(g, o, L, v, prof, 0.005, 'lentils', 0.7, 0.12);
});

// Casserole of African cooking ware with its domed lid: the rim band is blackened in the kiln. variant: 'open'
def('casserole', { grip: [[0.14, 0.07, 0, 0, 0, 1], [-0.14, 0.07, 0, 0, 0, 1]], carry: 'two', mass: 2.2 }, (g, o, L) => {
  const hex = o.tint ?? 0xb5613a, prof = [[0, 0], [0.06, 0.004], [0.115, 0.022], [0.138, 0.045, 1], [0.14, 0.072], [0.147, 0.08, 1], [0.146, 0.088]];
  g.set(M.POTTERY, hex).ao(1);
  if (L === 0 && o.variant !== 'open') return pot(g, [[0, 0], [0.115, 0.022], [0.14, 0.07, 1], [0.146, 0.09], [0.04, 0.132], [0, 0.158]], 0, { keep: 6, col: (y) => (y > 0.06 && y < 0.1 ? 0x3a2f2a : hex) });
  const v = vessel(g, prof, L, { wall: 0.005, i0: 1, inTint: shade(hex, 0.7), inAo: 0.5, col: (y) => (y > 0.07 ? 0x3a2f2a : mixHex(SOOT, hex, Math.min(1, y / 0.04))) });
  if (o.variant !== 'open') { g.set(M.POTTERY, hex).ao(1); pot(g, [[0.143, 0.086], [0.146, 0.094, 1], [0.1, 0.118], [0.04, 0.132], [0.022, 0.134], [0.02, 0.146], [0.03, 0.156, 1], [0, 0.158]], L, { col: (y) => (y < 0.1 ? 0x3a2f2a : hex) }); }
  else contents(g, o, L, v, prof, 0.005, 'beans', 0.65, 0.1);
});

// Iron tripod that holds a pot over the embers.
def('tripod', { grip: [[0.11, 0.2, 0, 0, 0, 1]], mass: 1.8, at: { top: 0.205 } }, (g, o, L) => {
  g.set(M.IRON, C.iron).ao(0.35);
  if (L === 0) ribbon(g, arc(0.11, 0.2, 0, TAU, 6), 0.02, { side: [0, 1, 0] });
  else { g.push().translate(0, 0.2, 0); torus(g, 0.11, 0.008, { segs: pk(L, 6, 12, 24), tsegs: pk(L, 3, 4, 6), ell: [0.6, 1.4] }); g.pop(); }
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * TAU + 0.5, c = Math.cos(a), s = Math.sin(a), p = [[c * 0.11, 0.2, s * 0.11], [c * 0.118, 0.1, s * 0.118], [c * 0.145, 0, s * 0.145]];
    if (L === 0) ribbon(g, [p[0], p[2]], 0.016, { side: [-s, 0, c] }); else pipe(g, p, 0.006, { segs: pk(L, 3, 4, 6), sub: pk(L, 1, 1, 3), ao: (t) => 0.3 + 0.2 * t });
  }
});

// Bronze cauldron with an iron bail, black outside from the fire. variant: 'hung' (on its chain); fill: water ...
def('cauldron', { grip: [[0, 0.5, 0, 1, 0, 0]], carry: 'two', mass: 9, at: { hang: [0, 0.5, 0] } }, (g, o, L) => {
  const prof = [[0, 0], [0.09, 0.012], [0.17, 0.06], [0.215, 0.14], [0.222, 0.22], [0.205, 0.262], [0.21, 0.275]];
  g.set(M.BRONZE, C.bronze).ao(0.3);
  const v = vessel(g, prof, L, { wall: 0.004, i0: 1, inAo: 0.4, segs: [6, 12, 24], ao: (y) => 0.22 + 0.35 * Math.min(1, y / 0.25) });
  contents(g, o, L, v, prof, 0.004, 'water', 0.7);
  g.set(M.IRON, C.iron).ao(0.4);
  if (L > 0) { g.push().translate(0, 0.262, 0); torus(g, 0.208, 0.007, { segs: pk(L, 6, 12, 24), tsegs: pk(L, 3, 3, 5), ell: [0.7, 1.6] }); g.pop(); }
  const bail = arc(0.213, 0.27, 0, Math.PI, pk(L, 2, 6, 14), (a) => Math.sin(a) * 0.225).map((p) => [p[0], p[1], 0]);
  if (L === 0) ribbon(g, bail, 0.02, { side: [0, 0, 1] }); else pipe(g, bail, 0.007, { segs: pk(L, 3, 4, 6), cap: 0, ao: (t) => 0.4 + 0.55 * Math.max(0, 1 - Math.abs(t - 0.5) * 5) });
  if (o.variant === 'hung' && L > 0) pipe(g, [[0, 0.495, 0], [0, 1.1, 0]], 0.006, { segs: pk(L, 3, 3, 5) });
});
