// Music: double pipes, straight trumpet, curved horn, cymbals, hand drum, sistrum, lyre.
import { M, C } from '../core/mats.js';
import { category } from './reg.js';
import { pk, aim, TAU } from './lib.js';
import { turn, pot } from './turn.js';
import { pipe, ball } from './solid.js';
import { ribbon, ngon } from './flat.js';

const def = category('music');
const bronze = (g, p = 0.65) => g.set(M.BRONZE, C.bronze).ao(p);

// Double pipes (tibiae): two reed-blown pipes of boxwood with bronze bands, played together.
def('tibiae', { grip: [[-0.05, 0.012, 0.03, 1, 0, 0], [-0.05, 0.012, -0.03, 1, 0, 0]], carry: 'two', mass: 0.3 }, (g, o, L) => {
  for (const s of [-1, 1]) {
    g.set(M.WOOD, 0xb99a62).ao(1); aim(g, [-0.26, 0.012, s * 0.012], [1, 0, s * 0.16]);
    turn(g, L ? [[0.004, 0], [0.005, 0.03], [0.012, 0.05], [0.012, 0.07], [0.008, 0.09], [0.008, 0.46], [0.012, 0.5], [0.006, 0.5]] : [[0.006, 0], [0.012, 0.06], [0.008, 0.09], [0.011, 0.5]], { segs: pk(L, 4, 6, 10), wood: true, col: (y) => (y < 0.03 ? 0xd9c9a0 : 0xb99a62) });
    if (L > 0) { bronze(g, 0.8); for (const y of [0.1, 0.2, 0.3, 0.4]) turn(g, [[0.0088, y], [0.0088, y + 0.012]], { segs: pk(L, 4, 6, 10) }); }
    if (L === 2) { g.set(M.DARK, 0); for (let i = 0; i < 4; i++) { g.push().translate(0.0086, 0.14 + i * 0.07, 0).rotZ(-Math.PI / 2); ngon(g, 0.0028, 6, 0); g.pop(); } }
    g.pop();
  }
});

// Straight trumpet (tuba) of bronze, a man's arm and a half long: signals in the arena and the camp.
def('tuba', { grip: [[-0.45, 0.06, 0, 1, 0, 0]], carry: 'hand', mass: 1.6 }, (g, o, L) => {
  bronze(g, 0.65); aim(g, [-0.65, 0.062, 0], [1, 0, 0]);
  pot(g, [[0.004, 0], [0.011, 0.004], [0.012, 0.02], [0.006, 0.04], [0.007, 0.1], [0.01, 0.6], [0.016, 1.05], [0.03, 1.2], [0.062, 1.3], [0.058, 1.3, 1], [0.028, 1.2], [0.014, 1.06]], L, { segs: [5, 8, 16], keep: 5, ao: (y) => (y > 0.25 && y < 0.6 ? 0.95 : 0.6) });
  if (L > 0) for (const y of [0.42, 0.85]) turn(g, [[0.012 + y * 0.004, y], [0.016 + y * 0.004, y + 0.01], [0.012 + y * 0.004, y + 0.02]], { segs: pk(L, 5, 8, 14) });
  g.pop();
});

// Curved horn (cornu): a great bronze G braced by a wooden cross-bar, carried over the shoulder.
def('cornu', { grip: [[0.02, 0.62, 0, 0, 1, 0]], carry: 'shoulder', mass: 4 }, (g, o, L) => {
  const R = 0.55, n = pk(L, 8, 16, 32), p = [], r = [];
  for (let i = 0; i <= n; i++) { const t = i / n, a = -0.55 + t * 5.0; p.push([Math.sin(a) * R, R + 0.07 - Math.cos(a) * R * (1 - 0.03 * t), 0]); r.push(0.008 + 0.03 * t * t + (t > 0.93 ? (t - 0.93) * 0.75 : 0)); }
  bronze(g, 0.65); pipe(g, p, r, { segs: pk(L, 4, 6, 10), cap: 1, ao: (t) => 0.55 + 0.3 * Math.sin(t * 3) });
  g.set(M.WOOD, 0x7a5a3a).ao(1); const a = p[Math.round(n * 0.1)], b = p[Math.round(n * 0.73)];
  if (L === 0) ribbon(g, [a, b], 0.03, { side: [0, 0, 1] }); else pipe(g, [a, b], 0.014, { segs: pk(L, 3, 5, 8), wood: true, col: (t) => (Math.abs(t - 0.5) < 0.2 ? 0x5a4028 : 0x7a5a3a) });
});

// Cymbals: a pair of small bronze dishes on a thong.
def('cymbals', { grip: [[0, 0.03, 0, 1, 0, 0]], carry: 'two', mass: 0.6 }, (g, o, L) => {
  for (const [x, y, t] of [[-0.035, 0, 0], [0.05, 0.0, 0.5]]) {
    bronze(g, 0.8); g.push().translate(x, y, 0).rotZ(t * 0.35).translate(0, t * 0.03, 0);
    pot(g, [[0.075, 0], [0.07, 0.003], [0.035, 0.006], [0.028, 0.02], [0.012, 0.03], [0, 0.031]], L, { segs: [6, 10, 18], keep: 4 });
    if (L > 0) { g.ao(0.4); turn(g, [[0.012, 0.027], [0.028, 0.017], [0.035, 0.003], [0.07, 0]], { segs: pk(L, 6, 10, 18) }); }
    g.pop();
  }
  if (L > 0) { g.set(M.HIDE, 0x5a3c28).ao(1); pipe(g, [[-0.035, 0.031, 0], [0, 0.05, 0.02], [0.05, 0.052, 0]], 0.003, { segs: 3, sub: pk(L, 1, 2, 3) }); }
});

// Hand drum (tympanum): a skin stretched on a hoop, ribbons at the rim; the instrument of Cybele's processions.
def('tympanum', { grip: [[0.16, 0.03, 0, 0, 0, 1]], carry: 'hand', mass: 0.8 }, (g, o, L) => {
  g.set(M.PAINTWOOD, o.tint ?? 0x8a2a26).ao(1); turn(g, [[0.16, 0], [0.165, 0.03], [0.16, 0.06]], { segs: pk(L, 8, 14, 24) });
  g.set(M.HIDE, 0xd9c9a4); turn(g, [[0.16, 0.06], [0.1, 0.057], [0, 0.056]], { segs: pk(L, 8, 14, 24), col: (y, r) => (r < 0.07 ? 0xb9a47c : 0xd9c9a4) });
  if (L > 0) { g.set(M.CLOTH, 0xd9b65a); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4; ribbon(g, [[Math.cos(a) * 0.165, 0.03, Math.sin(a) * 0.165], [Math.cos(a) * 0.21, 0.012, Math.sin(a) * 0.21], [Math.cos(a + 0.2) * 0.27, 0.002, Math.sin(a + 0.2) * 0.27]], 0.014, { side: [0, 1, 0.2] }); } }
});

// Sistrum: the bronze rattle of the worship of Isis - a loop with loose rods that jingle.
def('sistrum', { grip: [[-0.09, 0.008, 0, 1, 0, 0]], carry: 'hand', mass: 0.4 }, (g, o, L) => {
  bronze(g, 0.7); const n = pk(L, 5, 10, 18), loop = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI + (i / n - 0.5) * 5.0; return [0.09 - Math.cos(a) * 0.075 - 0.06, 0.008, Math.sin(a) * 0.045]; });
  if (L === 0) ribbon(g, loop, 0.012, { side: [0, 1, 0] }); else pipe(g, loop, 0.004, { segs: pk(L, 3, 3, 5), ell: [0.6, 1.8], up: [0, 1, 0], cap: 0 });
  pipe(g, [[-0.15, 0.008, 0], [-0.03, 0.008, 0]], [0.008, 0.007], { segs: pk(L, 4, 5, 8), ao: () => 0.95 });
  if (L > 0) for (const x of [0.045, 0.075, 0.105]) pipe(g, [[x, 0.008, -0.058], [x, 0.008, 0.058]], 0.0025, { segs: 3 });
});

// Lyre: sound box, two arms, a yoke, seven gut strings and a plectrum on its cord.
def('lyre', { grip: [[0.12, 0.3, 0, 0, 1, 0]], carry: 'hand', mass: 1.2 }, (g, o, L) => {
  g.set(M.WOOD, o.tint ?? 0x7a5230).ao(1);
  ball(g, [0, 0.13, 0], 0.13, 0.13, 0.05, { segs: pk(L, 6, 10, 16), rings: pk(L, 3, 5, 8), warp: (p) => [p[0] * (1 + 0.2 * p[1]), p[1] < -0.9 ? -0.9 - (p[1] + 0.9) * 0 - 0.1 : p[1], p[2] > 0 ? Math.min(p[2], 0.55) : p[2]] });
  for (const s of [-1, 1]) { const p = [[s * 0.11, 0.2, 0], [s * 0.16, 0.34, 0], [s * 0.13, 0.48, 0], [s * 0.15, 0.56, 0]]; if (L === 0) ribbon(g, p, 0.03, { side: [0, 0, 1] }); else pipe(g, p, [0.016, 0.013, 0.011, 0.009], { segs: pk(L, 3, 4, 8), sub: pk(L, 1, 2, 3), wood: true }); }
  if (L === 0) ribbon(g, [[-0.17, 0.49, 0], [0.17, 0.49, 0]], 0.02, { side: [0, 0, 1] }); else pipe(g, [[-0.17, 0.49, 0], [0.17, 0.49, 0]], 0.009, { segs: pk(L, 3, 4, 8), wood: true });
  if (L > 0) { g.set(M.ROPE, 0xe2d6b8); const k = pk(L, 0, 4, 7); for (let i = 0; i < k; i++) { const x = (i / (k - 1) - 0.5) * 0.11; pipe(g, [[x * 0.7, 0.07, 0.03], [x, 0.49, 0.005]], 0.0012, { segs: 3, cap: 0 }); } g.set(M.FOOD, 0xe2d6b8); g.box(-0.05, 0.065, 0.028, 0.05, 0.075, 0.034); }
});
