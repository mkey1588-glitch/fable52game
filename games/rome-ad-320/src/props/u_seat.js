// Furniture 1: seats (folding stool, round stool, four-legged stool, bench, wicker chair with a rounded back).
import { M, C } from '../core/mats.js';
import { category } from './reg.js';
import { pk, shade, surf, TAU } from './lib.js';
import { turn, pot } from './turn.js';
import { plank, pipe, ball } from './solid.js';
import { ribbon, ngon } from './flat.js';
import { pillow } from './c_bundle.js';

const def = category('furniture');
export const WALNUT = 0x6b4a30, BEECH = 0xa9875a;
// turned wooden leg standing at (x, z): h high, r thick, with a collar and a foot at lod >= 1
export function leg(g, x, z, h, r, L, top = 0) {
  if (L === 0) return ribbon(g, [[x, 0, z], [x, h, z]], r * 2.2, { side: [0.7, 0, 0.7] });
  g.push().translate(x, 0, z);
  const p = L === 1 ? [[r * 0.75, 0], [r * 0.8, h * 0.5], [r * 1.15, h * 0.72], [r * 1.05, h]] : [[r * 0.75, 0], [r * 1.1, h * 0.05], [r * 0.7, h * 0.12], [r * 0.8, h * 0.5], [r * 1.15, h * 0.72], [r * 0.85, h * 0.8], [r * 1.05, h - top], [r * 1.05, h]];
  pot(g, p, L, { segs: [4, 6, 10], wood: true, sub: 2 });
  return g.pop();
}
// a cushion: pillow-shaped, centre (x, y, z), half sizes
export function cushion(g, c, a, b, d, L, e = 0.45) { return ball(g, c, a, b, d, { segs: pk(L, 6, 8, 14), rings: pk(L, 3, 4, 7), warp: pillow(e) }); }

// Folding stool (sella plicatilis): two crossed iron frames and a leather seat; carried behind magistrates and officers.
def('stool_folding', { grip: [[0.2, 0.44, 0, 0, 0, 1], [-0.2, 0.44, 0, 0, 0, 1]], carry: 'hand', mass: 5, at: { seat: [0, 0.43, 0] } }, (g, o, L) => {
  g.set(M.IRON, C.iron).ao(0.5);
  for (const z of [-0.17, 0.17]) for (const s of [-1, 1]) {
    const a = [s * 0.21, 0.008, z], b = [-s * 0.21, 0.44, z];
    if (L === 0) ribbon(g, [a, b], 0.03, { side: [0, 0, 1] }); else pipe(g, [a, [0, 0.224, z], b], 0.011, { segs: pk(L, 3, 4, 6), ell: [1, 0.55], up: [0, 0, 1] });
  }
  if (L > 0) { for (const s of [-1, 1]) { pipe(g, [[s * 0.21, 0.44, -0.2], [s * 0.21, 0.44, 0.2]], 0.011, { segs: pk(L, 3, 4, 6), ao: () => 0.85 }); pipe(g, [[s * 0.21, 0.02, -0.17], [s * 0.21, 0.02, 0.17]], 0.008, { segs: pk(L, 3, 4, 6), cap: 0 }); } }
  g.set(M.HIDE, o.tint ?? 0x7a3a2a).ao(1);
  surf(g, pk(L, 1, 4, 8), pk(L, 1, 2, 4), (u, v) => [-0.21 + u * 0.42, 0.45 - Math.sin(u * Math.PI) * 0.04 * (L ? 1 : 0), 0.19 - v * 0.38]);
});

// Three-legged round stool: the seat of workshops, kitchens and taverns.
def('stool_round', { grip: [[0.17, 0.4, 0, 0, 0, 1]], carry: 'hand', mass: 3.5, at: { seat: [0, 0.42, 0] } }, (g, o, L) => {
  const hex = o.tint ?? BEECH; g.set(M.WOOD, hex).ao(1);
  if (L === 0) turn(g, [[0, 0.38], [0.17, 0.38, 1], [0.17, 0.42, 1], [0, 0.42]], { segs: 6 });
  else pot(g, [[0, 0.38], [0.15, 0.38, 1], [0.17, 0.39], [0.172, 0.412], [0.16, 0.42, 1], [0.06, 0.415], [0, 0.412]], L, { segs: [6, 12, 20], keep: 4, col: (y, r) => (r < 0.1 && y > 0.4 ? shade(hex, 1.12) : hex) });
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5, c = Math.cos(a), s = Math.sin(a); if (L === 0) ribbon(g, [[c * 0.17, 0, s * 0.17], [c * 0.1, 0.38, s * 0.1]], 0.04, { side: [-s, 0, c] }); else pipe(g, [[c * 0.175, 0, s * 0.175], [c * 0.1, 0.39, s * 0.1]], [0.016, 0.021], { segs: pk(L, 4, 5, 8), wood: true, cap: 1 }); }
});

// Low four-legged stool with turned legs (subsellium).
def('stool', { grip: [[0.2, 0.4, 0, 0, 0, 1], [-0.2, 0.4, 0, 0, 0, 1]], carry: 'hand', mass: 4.5, at: { seat: [0, 0.43, 0] } }, (g, o, L) => {
  const hex = o.tint ?? WALNUT; g.set(M.WOOD, hex).ao(1);
  plank(g, -0.22, 0.39, -0.16, 0.22, 0.43, 0.16, L ? '' : 'y-');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) leg(g, sx * 0.18, sz * 0.12, 0.39, 0.022, L);
  if (L > 0) { for (const sx of [-1, 1]) pipe(g, [[sx * 0.18, 0.14, -0.12], [sx * 0.18, 0.14, 0.12]], 0.01, { segs: pk(L, 3, 4, 6), cap: 0, wood: true }); pipe(g, [[-0.18, 0.14, 0], [0.18, 0.14, 0]], 0.01, { segs: pk(L, 3, 4, 6), cap: 0, wood: true }); }
  if (o.variant === 'cushion') { g.set(M.STRIPED, 0x8a3b2c); cushion(g, [0, 0.455, 0], 0.2, 0.03, 0.15, L); }
});

// Bench of planks (scamnum). variant: 'stone' (a travertine slab on two blocks, as at doors and in porticoes), 'long'
def('bench', { grip: [[0.7, 0.42, 0, 0, 0, 1], [-0.7, 0.42, 0, 0, 0, 1]], carry: 'two', mass: 16, at: { seat: [0, 0.45, 0] } }, (g, o, L) => {
  const len = o.variant === 'long' ? 2.4 : 1.6, h = len / 2;
  if (o.variant === 'stone') { g.set(M.TRAVERTINE, o.tint ?? C.travertine).ao(1); g.box(-0.9, 0.38, -0.2, 0.9, 0.46, 0.2); for (const s of [-1, 1]) g.box(s * 0.7 - 0.07, 0, -0.17, s * 0.7 + 0.07, 0.38, 0.17, 'y-y+'); return; }
  const hex = o.tint ?? BEECH; g.set(M.WOOD, hex).ao(1);
  plank(g, -h, 0.41, -0.15, h, 0.45, 0.15, L ? '' : 'y-');
  for (const s of [-1, 1]) plank(g, s * (h - 0.18) - 0.02, 0, -0.13, s * (h - 0.18) + 0.02, 0.41, 0.13, L ? 'y+' : 'y+y-', 1);
  if (L > 0) plank(g, -h + 0.18, 0.2, -0.015, h - 0.18, 0.27, 0.015, 'x+x-');
});

// Chair of wickerwork with a high rounded back (cathedra): the seat of women, teachers and the old.
def('chair_wicker', { grip: [[0.27, 0.6, 0, 0, 1, 0], [-0.27, 0.6, 0, 0, 1, 0]], carry: 'two', mass: 7, at: { seat: [0, 0.44, 0.02] } }, (g, o, L) => {
  const hex = o.tint ?? 0xa88a58, R = 0.27, top = (a) => 0.5 + 0.45 * Math.pow(Math.max(0, Math.cos(a / 2 * 1.15)), 1.6);   // a = 0 at the back
  g.set(M.WICKER, hex).ao(1);
  turn(g, L ? [[R * 0.92, 0], [R, 0.03], [R, 0.42]] : [[R, 0], [R, 0.42]], { segs: pk(L, 6, 12, 20) });
  const nu = pk(L, 5, 12, 22), nv = pk(L, 1, 3, 5), shell = (k, flip) => surf(g, nu, nv, (u, v) => { const a = (u - 0.5) * 4.6, y = 0.42 + (top(a) - 0.42) * v, r = (R - k) * (1 + 0.1 * v); return [Math.sin(a) * r, y, -Math.cos(a) * r]; }, { flip });
  shell(0, false); if (L > 0) { g.hex(shade(hex, 0.8)).ao(0.7); shell(0.012, true); }
  g.set(M.WICKER, shade(hex, 0.85)).ao(1);
  if (L > 0) pipe(g, Array.from({ length: nu + 1 }, (_, i) => { const a = (i / nu - 0.5) * 4.6, r = (R - 0.006) * 1.1; return [Math.sin(a) * r, top(a), -Math.cos(a) * r]; }), 0.012, { segs: pk(L, 3, 4, 6), cap: 3 });
  g.set(M.STRIPED, o.variant === 'plain' ? 0xd8ccb2 : 0x8a3b2c).ao(1);
  if (L === 0) ngon(g, R * 0.95, 6, 0.44); else cushion(g, [0, 0.445, 0.01], R * 0.9, 0.035, R * 0.86, L, 0.7);
});
