// Building 1: fired clay, stone and timber as they lie on a site (brick, roof tiles, stacks of both, blocks, baulk).
import { M, C } from '../core/mats.js';
import { category } from './reg.js';
import { pk, shade, surf } from './lib.js';
import { plank, pipe, ball } from './solid.js';
import { stack } from './stack.js';

const def = category('building');
const CLAY = 0xb5673f;

// Brick. variant: 'bessalis' (two thirds of a foot square, default), 'sesquipedalis' (a foot and a half), 'bipedalis' (two feet)
def('brick', { grip: [[0, 0.02, 0.1, 1, 0, 0]], mass: 3.4, at: { top: 0.04 } }, (g, o, L) => {
  const s = o.variant === 'bipedalis' ? 0.59 : o.variant === 'sesquipedalis' ? 0.44 : 0.2, t = s > 0.3 ? 0.055 : 0.04;
  g.set(M.TERRACOTTA, o.tint ?? CLAY).ao(1); g.box(-s / 2, 0, -s / 2, s / 2, t, s / 2, L ? '' : 'y-');
  if (L === 2 && s > 0.3) { g.hex(shade(o.tint ?? CLAY, 0.8)); g.box(-0.05, t, -0.03, 0.05, t + 0.0005, 0.03, 'y-'); }      // maker's stamp
});

// Flat roof tile (tegula) with raised flanges along its sides.
def('tegula', { grip: [[0.2, 0.03, 0, 0, 0, 1], [-0.2, 0.03, 0, 0, 0, 1]], carry: 'two', mass: 9, at: { top: 0.03 } }, (g, o, L) => {
  g.set(M.TERRACOTTA, o.tint ?? 0xb7603a).ao(1); g.box(-0.22, 0, -0.29, 0.22, 0.025, 0.29, L ? '' : 'y-');
  if (L > 0) for (const s of [-1, 1]) g.box(s * 0.205 - 0.015, 0.025, -0.29, s * 0.205 + 0.015, 0.055, 0.29, 'y-');
});

// Cover tile (imbrex): the half-round that bridges the flanges of two tegulae.
def('imbrex', { grip: [[0, 0.07, 0.2, 1, 0, 0]], mass: 3.5 }, (g, o, L) => {
  g.set(M.TERRACOTTA, o.tint ?? 0xb7603a).ao(1); const n = pk(L, 2, 4, 8);
  surf(g, n, 1, (u, v) => { const a = u * Math.PI, r = 0.085 - v * 0.012; return [-Math.cos(a) * r, Math.sin(a) * r, -0.26 + v * 0.52]; }, { flip: true });
  if (L > 0) { g.ao(0.6); surf(g, n, 1, (u, v) => { const a = u * Math.PI, r = 0.07 - v * 0.012; return [-Math.cos(a) * r, Math.sin(a) * r, -0.26 + v * 0.52]; }); }
});

// Bricks stacked for the bricklayers. variant: as brick; opts.n: [nx, ny, nz]
def('brick_stack', { grip: [], carry: 'cart', mass: 480, at: { top: 0.4 } }, (g, o, L) => {
  const n = o.n || [3, 10, 2], s = o.variant === 'bipedalis' ? 0.59 : o.variant === 'sesquipedalis' ? 0.44 : 0.2, t = s > 0.3 ? 0.055 : 0.04, w = n[0] * (s + 0.006) / 2, d = n[2] * (s + 0.006) / 2;
  if (L === 2) return stack(g, 'brick', { n, mode: 'grid', bond: true, lod: 1, gap: 0.006, jitter: 0.5, seed: o.seed, item: { variant: o.variant, tint: o.tint } });
  g.set(M.TERRACOTTA, o.tint ?? CLAY).ao(1);
  if (L === 0) return g.box(-w, 0, -d, w, n[1] * t, d, 'y-');
  for (let j = 0; j < n[1]; j++) { const sh = j % 2 ? s / 2 : 0; g.hex(shade(o.tint ?? CLAY, 0.9 + ((j * 7) % 5) * 0.04)); g.box(-w + sh, j * t, -d, w + sh, (j + 1) * t - 0.003, d, j < n[1] - 1 ? 'y-y+' : 'y-'); }
});

// Roof tiles stacked on edge against one another, as they come off the cart.
def('tile_stack', { grip: [], carry: 'cart', mass: 110, at: { top: 0.58 } }, (g, o, L) => {
  const n = o.n || 12; g.set(M.TERRACOTTA, o.tint ?? 0xb7603a).ao(1);
  if (L === 0) { g.push().rotZ(-0.12); g.box(-0.37, 0, -0.22, 0.4, 0.58, 0.22, 'y-'); g.pop(); return; }
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.062; g.push().translate(x, 0, 0).rotZ(-0.12 - (i % 3) * 0.01); g.box(0, 0, -0.22, 0.026, 0.58, 0.22, 'y-'); if (L === 2) for (const s of [-1, 1]) g.box(0.026, 0, s * 0.205 - 0.015, 0.05, 0.58, s * 0.205 + 0.015, 'x-'); g.pop(); }
});

// Dressed block of travertine on the ground, with the lewis hole for lifting cut in its top. tint: the stone
def('block_dressed', { grip: [], carry: 'cart', mass: 1300, at: { top: 0.6, lift: [0, 0.6, 0] } }, (g, o, L) => {
  const k = o.variant === 'marble' ? [M.MARBLE, 0xe9e4d8] : o.variant === 'tufa' ? [M.TUFA, 0x8f8266] : [M.TRAVERTINE, C.travertine];
  g.set(k[0], o.tint ?? k[1]).ao(1); g.box(-0.6, 0, -0.3, 0.6, 0.6, 0.3, 'y-');
  if (L > 0) { g.set(M.DARK, 0); g.box(-0.05, 0.6, -0.015, 0.05, 0.6005, 0.015, 'y-'); if (L === 2) { g.set(M.FRESCO, 0x7a2f24); g.box(0.2, 0.2, 0.3, 0.45, 0.35, 0.3005, 'z-'); } }
});

// Rough block as it left the quarry, split faces and all.
def('block_rough', { grip: [], carry: 'cart', mass: 900, at: { top: 0.5 } }, (g, o, L) => {
  const s = (o.seed | 0) + 1; g.set(o.variant === 'tufa' ? M.TUFA : M.TRAVERTINE, o.tint ?? (o.variant === 'tufa' ? 0x8f8266 : 0xcfc5ac)).ao(1);
  ball(g, [0, 0.26, 0], 0.5, 0.26, 0.32, { segs: pk(L, 6, 10, 16), rings: pk(L, 3, 5, 8), warp: (p) => { const f = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.38); const q = [f(p[0]), f(p[1]), f(p[2])], k = 1 + (L ? 0.07 : 0) * Math.sin(q[0] * 4 + s) * Math.sin(q[2] * 5 + s * 2); return [q[0] * k, q[1] < 0 ? Math.max(-1, q[1] * 1.1) : q[1] * k, q[2] * k]; } });
});

// Timber baulk, squared with the adze. variant: 'long' (a tie-beam length), 'round' (an unsquared log)
def('baulk', { grip: [[-1.2, 0.2, 0, 0, 0, 1], [1.2, 0.2, 0, 0, 0, 1]], carry: 'pole', mass: 150, at: { top: 0.22 } }, (g, o, L) => {
  const len = o.variant === 'long' ? 6 : 3; g.set(M.WOOD, o.tint ?? 0x9a7a52).ao(1);
  if (o.variant === 'round') { g.set(M.BARK, 0x5a4a38); pipe(g, [[-1.5, 0.14, 0], [1.5, 0.13, 0]], [0.14, 0.12], { segs: pk(L, 5, 8, 12), cap: 3, col: (t) => (t === 0 || t === 1 ? 0xb9955a : 0x5a4a38) }); return; }
  plank(g, -len / 2, 0, -0.11, len / 2, 0.22, 0.11, L ? '' : 'y-');
});
