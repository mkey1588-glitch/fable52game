// Tools 6: writing (wax tablets, stylus, roll, codex, inkpot, reed pen, box of rolls).
import { M, C } from '../core/mats.js';
import { category } from './reg.js';
import { pk, shade, aim, surf, TAU } from './lib.js';
import { turn, pot } from './turn.js';
import { pipe, plank } from './solid.js';
import { ribbon } from './flat.js';

const def = category('tools');
const PAP = 0xd9c79a, WAX = 0x2a2623;
const roll = (g, a, d, len, r, L, hex = PAP) => { g.set(M.PARCH, hex).ao(1); aim(g, a, d); turn(g, [[0, 0], [r * 0.3, 0, 1], [r, 0.002, 1], [r, len - 0.002, 1], [r * 0.3, len, 1], [0, len]], { segs: pk(L, 5, 8, 14), col: (y, rr) => (rr < r * 0.9 ? shade(hex, 0.7) : hex) }); g.pop(); };

// Wax tablets: two leaves of wood with a sunk field of black wax, tied together. variant: 'open'
def('tablets', { grip: [[0, 0.01, 0.05, 1, 0, 0]], mass: 0.25 }, (g, o, L) => {
  const leaf = (x0, y0) => {
    g.set(M.WOOD, 0x9a7a52).ao(1); plank(g, x0, y0, -0.05, x0 + 0.14, y0 + 0.008, 0.05, L ? '' : 'y-');
    if (L > 0) { g.set(M.PARCH, WAX).ao(0.9); g.box(x0 + 0.01, y0 + 0.008, -0.04, x0 + 0.13, y0 + 0.0085, 0.04, 'y-'); }
    if (L === 2) { g.set(M.PARCH, 0x8a8478); for (let i = 0; i < 6; i++) g.box(x0 + 0.018, y0 + 0.0086, -0.03 + i * 0.011, x0 + 0.1 + (i % 3) * 0.008, y0 + 0.0088, -0.0285 + i * 0.011, 'y-'); }
  };
  if (o.variant === 'open') { leaf(-0.142, 0); leaf(0.002, 0); }
  else { leaf(-0.07, 0); g.set(M.WOOD, 0x9a7a52).ao(1); plank(g, -0.07, 0.009, -0.05, 0.07, 0.017, 0.05, L ? '' : 'y-'); if (L > 0) { g.set(M.ROPE, 0x6a4a32); for (const x of [-0.04, 0.04]) g.box(x - 0.003, -0.0002, -0.0505, x + 0.003, 0.0175, 0.0505, 'y-'); } }
});

// Stylus: point to write in the wax, flat end to smooth it out again.
def('stylus', { grip: [[0, 0.004, 0, 1, 0, 0]], mass: 0.02 }, (g, o, L) => {
  g.set(M.BRONZE, C.bronze).ao(0.85); aim(g, [-0.065, 0.004, 0], [1, 0, 0]);
  turn(g, [[0, 0], [0.0035, 0.004], [0.003, 0.03], [0.004, 0.035], [0.003, 0.04], [0.0025, 0.1], [0, 0.13]], { segs: pk(L, 3, 4, 8) }); g.pop();
  if (L > 0) g.box(-0.075, 0.0025, -0.005, -0.063, 0.0055, 0.005);
});

// Papyrus roll with its title tag. variant: 'open' (held open at a column)
def('scroll', { grip: [[0, 0.018, 0, 0, 0, 1]], mass: 0.2 }, (g, o, L) => {
  if (o.variant === 'open') {
    for (const s of [-1, 1]) roll(g, [s * 0.15, 0.017, -0.13], [0, 0, 1], 0.26, 0.017 - s * 0.003, L);
    g.set(M.PARCH, PAP).ao(1); surf(g, pk(L, 1, 4, 8), 1, (u, v) => [-0.15 + u * 0.3, 0.031 - Math.sin(u * Math.PI) * 0.026, 0.128 - v * 0.256]);
    if (L === 2) { g.set(M.PARCH, 0x4a3c30); for (let c = 0; c < 2; c++) for (let i = 0; i < 9; i++) g.box(-0.1 + c * 0.11, 0.0075, -0.1 + i * 0.022, -0.01 + c * 0.11, 0.0078, -0.094 + i * 0.022, 'y-'); }
    return;
  }
  roll(g, [0, 0.018, -0.13], [0, 0, 1], 0.26, 0.018, L);
  if (L > 0) { g.set(M.WOOD, 0x5a3a26); for (const z of [-0.14, 0.13]) { aim(g, [0, 0.018, z], [0, 0, 1]); turn(g, [[0, 0], [0.006, 0], [0.006, 0.01], [0, 0.01]], { segs: pk(L, 4, 5, 8) }); g.pop(); } g.set(M.PARCH, 0xe6dcc3); g.quad([0.012, 0.03, 0.128], [0.03, 0.012, 0.128], [0.045, 0.012, 0.16], [0.027, 0.03, 0.16]); }
});

// Codex: gatherings of parchment between leather-covered boards - the new kind of book. variant: 'open'
def('codex', { grip: [[0, 0.025, 0.13, 1, 0, 0]], mass: 1.2 }, (g, o, L) => {
  const hex = o.tint ?? 0x6a2a22;
  if (o.variant === 'open') {
    g.set(M.HIDE, hex).ao(1); g.box(-0.2, 0, -0.13, 0.2, 0.006, 0.13, 'y-');
    g.set(M.PARCH, 0xe2d6b8); for (const s of [-1, 1]) surf(g, pk(L, 1, 3, 6), 1, (u, v) => [s * (0.004 + u * 0.186), 0.006 + 0.02 * Math.sin(Math.min(1, u * 1.15) * Math.PI) ** 0.6 + 0.004, -0.122 + v * 0.244], { flip: s > 0 });
    if (L === 2) { g.set(M.PARCH, 0x4a3c30); for (const s of [-1, 1]) for (let i = 0; i < 12; i++) g.box(s * 0.1 - 0.07, 0.0305, -0.1 + i * 0.017, s * 0.1 + 0.07, 0.031, -0.095 + i * 0.017, 'y-'); }
    return;
  }
  if (L === 0) { g.set(M.HIDE, hex).ao(1).box(-0.1, 0, -0.13, 0.1, 0.05, 0.13, 'y-'); return; }
  g.set(M.PARCH, 0xe2d6b8).ao(1); g.box(-0.095, 0.006, -0.125, 0.1, 0.044, 0.125, 'y-y+');
  g.set(M.HIDE, hex); g.box(-0.1, 0, -0.13, 0.1, 0.006, 0.13, L ? '' : 'y-'); g.box(-0.1, 0.044, -0.13, 0.1, 0.05, 0.13); g.box(-0.103, 0, -0.13, -0.095, 0.05, 0.13, 'x+');
  if (L > 0) { g.set(M.HIDE, shade(hex, 0.6)); for (const z of [-0.07, 0.07]) g.box(0.06, 0.0502, z - 0.008, 0.103, 0.051, z + 0.008, 'y-'); g.set(M.BRONZE, C.bronze).ao(0.8); for (const z of [-0.07, 0.07]) g.box(0.1, 0.02, z - 0.006, 0.104, 0.05, z + 0.006, 'x-'); }
});

// Bronze inkpot with a lid. variant: 'double' (black and red)
def('inkpot', { grip: [[0, 0.03, 0.025, 0, 1, 0]], mass: 0.3 }, (g, o, L) => {
  for (const x of o.variant === 'double' ? [-0.026, 0.026] : [0]) {
    g.push().translate(x, 0, 0).set(M.BRONZE, C.bronze).ao(0.6);
    pot(g, [[0, 0], [0.024, 0, 1], [0.025, 0.004], [0.025, 0.05], [0.026, 0.054, 1], [0.008, 0.054, 1], [0.008, 0.048, 1], [0, 0.048]], L, { segs: [5, 8, 14], keep: 4, col: (y, r) => (r < 0.009 && y < 0.05 ? 0x141210 : C.bronze) });
    g.pop();
  }
  if (o.variant === 'double' && L > 0) { g.set(M.BRONZE, C.bronze).ao(0.8); g.box(-0.008, 0.02, -0.004, 0.008, 0.04, 0.004); }
});

// Reed pen (calamus), cut to a split nib.
def('pen', { grip: [[-0.03, 0.004, 0, 1, 0, 0]], mass: 0.01 }, (g, o, L) => {
  g.set(M.STRAW, 0xc9b27a).ao(1); pipe(g, [[-0.1, 0.004, 0], [0.07, 0.004, 0], [0.09, 0.002, 0]], [0.004, 0.004, 0.001], { segs: pk(L, 3, 4, 6), col: (t) => (t > 0.86 ? 0x2a2420 : 0xc9b27a) });
});

// Box of rolls (capsa): a round case with a strap, as a slave carries it behind a schoolboy or an advocate.
def('scroll_box', { grip: [[0, 0.5, 0, 1, 0, 0]], carry: 'hand', mass: 4, at: { top: 0.3 } }, (g, o, L) => {
  const hex = o.tint ?? 0x7a4a30; g.set(M.HIDE, hex).ao(1);
  if (L === 0) { turn(g, [[0, 0], [0.135, 0, 1], [0.135, 0.28, 1], [0.1, 0.31], [0, 0.31]], { segs: 6, col: (y, r) => (y > 0.29 ? PAP : hex) }); ribbon(g, [[-0.135, 0.22, 0], [0, 0.5, 0], [0.135, 0.22, 0]], 0.03, { side: [0, 0, 1] }); return; }
  turn(g, [[0, 0], [0.13, 0, 1], [0.135, 0.01], [0.135, 0.28], [0.125, 0.28, 1], [0.125, 0.25, 1], [0, 0.25]], { segs: pk(L, 6, 12, 20), col: (y, r) => (r < 0.13 && y > 0.1 ? shade(hex, 0.5) : hex) });
  const n = pk(L, 3, 5, 9); for (let i = 0; i < n; i++) { const a = i / (n - 1 || 1) * TAU, d = i === n - 1 ? 0 : 0.082; roll(g, [Math.cos(a) * d, 0.1, Math.sin(a) * d], [0, 1, 0], 0.22 + (i % 3) * 0.012, 0.026, L === 2 ? 2 : 0, [PAP, 0xcdb98a, 0xe0d2aa][i % 3]); }
  g.set(M.HIDE, shade(hex, 0.75)); ribbon(g, [[-0.135, 0.22, 0], [-0.12, 0.38, 0], [0, 0.5, 0], [0.12, 0.38, 0], [0.135, 0.22, 0]], 0.025, { side: [0, 0, 1], sub: pk(L, 1, 2, 3) });
});
