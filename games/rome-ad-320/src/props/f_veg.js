// Food 3: fruit and vegetables (heaps on a mat, cabbage, leeks, a braid of garlic, a bunch of grapes).
import { M } from '../core/mats.js';
import { RNG } from '../core/util.js';
import { category } from './reg.js';
import { pk, shade, mixHex, TAU } from './lib.js';
import { pipe, ball } from './solid.js';
import { ngon, ribbon } from './flat.js';
import { fillTop } from './fill.js';

const def = category('food');
const mat = (g, r, L) => { g.set(M.WICKER, 0xb9a468).ao(1); ngon(g, r, pk(L, 6, 10, 18), 0); };

// Heap of fruit set out on a rush mat. fill: apples (default), pears, figs, pomegranates, peaches, plums, citrons, nuts ...
def('fruit_heap', { grip: [], carry: 'cart', mass: 14 }, (g, o, L) => {
  mat(g, 0.3, L); fillTop(g, o.fill && o.fill !== true ? o.fill : 'apples', 0.25, 0.003, L, { heap: 0.5, seed: o.seed });
});
// Heap of vegetables on a mat. fill: cabbages (default), onions, turnips, gourds, garlic ...
def('veg_heap', { grip: [], carry: 'cart', mass: 25 }, (g, o, L) => {
  mat(g, 0.4, L); fillTop(g, o.fill && o.fill !== true ? o.fill : 'cabbages', 0.34, 0.003, L, { heap: 0.45, seed: o.seed });
});

// A cabbage with its loose outer leaves.
def('cabbage', { grip: [[0, 0.09, 0.09, 1, 0, 0]], mass: 1.4 }, (g, o, L) => {
  const hex = o.tint ?? 0x86a556; g.set(M.PRODUCE, hex).ao(1);
  ball(g, [0, 0.085, 0], 0.09, 0.085, 0.09, { segs: pk(L, 6, 10, 16), rings: pk(L, 3, 5, 8), col: (u, v) => mixHex(0xd9dcae, hex, Math.min(1, v * 1.5)) });
  if (L === 0) return;
  for (let i = 0; i < pk(L, 0, 3, 5); i++) {                               // outer leaves: shells opening outwards
    g.push().translate(0, 0.07, 0).rotY(i * 1.3).rotZ(0.5 + (i % 2) * 0.25).hex(shade(0x5f8038, 0.85 + (i % 3) * 0.1));
    ball(g, [0, 0.03, 0], 0.115, 0.105, 0.11, { segs: pk(L, 0, 4, 6), rings: pk(L, 0, 3, 5), v0: 0.08, v1: 0.6, warp: (p) => (p[0] > 0.1 ? [p[0], p[1], p[2]] : [0.1 + (p[0] - 0.1) * 0.15, p[1], p[2] * 0.8]) });
    g.pop();
  }
});

// Bundle of leeks tied with a rush.
def('leeks', { grip: [[-0.1, 0.05, 0, 0, 0, 1]], mass: 1.2 }, (g, o, L) => {
  const rnd = new RNG(9 + (o.seed | 0)), n = pk(L, 1, 5, 7);
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, d = i ? 0.028 : 0, y = (L ? 0.026 : 0.05) + Math.max(0, Math.sin(a)) * d * 1.2, z = Math.cos(a) * d, r = L ? 0.014 + rnd.f() * 0.005 : 0.05;
    g.set(M.PRODUCE, 0xe9e6d2).ao(1);
    pipe(g, [[-0.28, y, z], [-0.05, y, z], [0.06, y + 0.004, z * 1.3]], [r * 1.25, r, r * 0.9], { segs: pk(L, 4, 5, 7), cap: 1, col: (t) => mixHex(0xe9e6d2, 0x6f8f3a, Math.max(0, t * 2 - 0.9)) });
    if (L > 0) for (let k = 0; k < 2; k++) { const zz = z * 1.3 + (k - 0.5) * 0.05 + (rnd.f() - 0.5) * 0.04; ribbon(g, [[0.05, y + 0.004, z * 1.3], [0.17, y + 0.02 + rnd.f() * 0.03, zz], [0.3, y + rnd.f() * 0.02, zz * 1.6]], 0.03, { side: [0, 0.4, 1], wf: (t) => 1 - 0.75 * t, col: (t) => mixHex(0x7a9a42, 0x4f6f2c, t) }); }
  }
  if (L > 0) { g.set(M.STRAW, 0xb9a468); const p = []; for (let i = 0; i <= 8; i++) { const t = i / 8 * TAU; p.push([-0.12, 0.045 + Math.sin(t) * 0.04, Math.cos(t) * 0.05]); } pipe(g, p, 0.004, { segs: 3, cap: 0 }); }
});

// Braid of garlic (or onions) hung from a nail. fill: 'onions'
def('garlic_string', { grip: [[0, 0.6, 0, 1, 0, 0]], mass: 1.5, at: { hang: [0, 0.62, 0] } }, (g, o, L) => {
  const on = o.fill === 'onions', hex = on ? 0xb98a4a : 0xe9e2d2, r = on ? 0.033 : 0.024, n = pk(L, 3, 8, 12);
  g.set(M.STRAW, 0xc9b27a).ao(1); pipe(g, [[0, 0.04, 0], [0, 0.56, 0], [0, 0.62, 0]], [0.012, 0.01, 0.004], { segs: pk(L, 3, 4, 6), cap: 0 });
  g.set(M.PRODUCE, hex);
  for (let i = 0; i < n; i++) {
    const a = i * 2.2, y = r * 0.65 + i * (0.46 / n);
    ball(g, [Math.cos(a) * r * 0.9, y + r * 0.2, Math.sin(a) * r * 0.9], r, r * (on ? 0.95 : 0.85), r, { segs: pk(L, 4, 5, 8), rings: pk(L, 2, 3, 5), col: (u, v) => shade(hex, 0.85 + 0.2 * v) });
  }
});

// A bunch of grapes. variant: 'white'
def('grapes', { grip: [[0, 0.045, -0.09, 0, 0, 1]], mass: 0.5 }, (g, o, L) => {
  const hex = o.tint ?? (o.variant === 'white' ? 0x9aa84a : 0x4a2a52), rnd = new RNG(5 + (o.seed | 0)), n = pk(L, 1, 9, 26);
  g.set(M.PRODUCE, hex).ao(1);
  if (L === 0) { ball(g, [0, 0.04, 0], 0.05, 0.04, 0.09, { segs: 6, rings: 3 }); return; }
  for (let i = 0; i < n; i++) {
    const t = i / n, w = 0.045 * (1 - t * 0.8), a = i * 2.4, r = pk(L, 0, 0.022, 0.0135) * (0.9 + rnd.f() * 0.2);
    g.hex(shade(hex, 0.8 + rnd.f() * 0.4));
    ball(g, [Math.cos(a) * w, r + Math.max(0, Math.sin(a)) * w * 0.9, -0.06 + t * 0.15], r, r, r, { segs: pk(L, 0, 4, 6), rings: pk(L, 0, 2, 4) });
  }
  g.set(M.BARK, 0x6b5a3a); pipe(g, [[0, 0.03, -0.06], [0, 0.05, -0.1]], 0.003, { segs: 3 });
});
