// Play: ball, hoop and its stick, knucklebones, dice, gaming board, doll, toy horse on wheels, rattle.
import { M, C } from '../core/mats.js';
import { RNG } from '../core/util.js';
import { category } from './reg.js';
import { pk, aim } from './lib.js';
import { turn, pot } from './turn.js';
import { pipe, ball, torus, plank } from './solid.js';
import { ribbon, ngon } from './flat.js';

const def = category('play');
const BONE = 0xe6dcc0;

// Ball of stitched leather panels stuffed with hair. variant: 'small' (the hard handball), 'big' (the light air-filled follis)
def('ball', { grip: [[0, 0.07, 0, 1, 0, 0]], mass: 0.4 }, (g, o, L) => {
  const r = o.variant === 'small' ? 0.035 : o.variant === 'big' ? 0.14 : 0.07, cols = [o.tint ?? 0x8a3b2c, 0xd9cdb0, 0x4f6f3a];
  g.set(M.HIDE, cols[0]).ao(1); ball(g, [0, r, 0], r, r, r, { segs: pk(L, 6, 12, 24), rings: pk(L, 3, 6, 12), col: (u) => cols[Math.floor(u * 5.999) % 3] });
});

// Hoop (trochus) of bronze with jingling rings, bowled along with a hooked stick.
def('hoop', { grip: [[0, 0.8, 0, 1, 0, 0]], mass: 1.2, at: { hub: [0, 0.4, 0] } }, (g, o, L) => {
  g.set(M.BRONZE, C.bronze).ao(0.8).push().translate(0, 0.4, 0).rotX(Math.PI / 2);
  torus(g, 0.394, 0.006, { segs: pk(L, 10, 20, 40), tsegs: pk(L, 3, 4, 6), ell: [1, 1.6] });
  if (L > 0) for (let i = 0; i < pk(L, 0, 3, 6); i++) { const a = i * 1.05 + 0.3; g.push().translate(Math.cos(a) * 0.394, 0, Math.sin(a) * 0.394).rotY(-a).rotX(Math.PI / 2 + 0.3); torus(g, 0.018, 0.003, { segs: pk(L, 6, 6, 10), tsegs: 3 }); g.pop(); }
  g.pop();
});
// The hooked stick (clavis) that drives the hoop.
def('hoop_stick', { grip: [[-0.15, 0.012, 0, 1, 0, 0]], mass: 0.25 }, (g, o, L) => {
  g.set(M.WOOD, 0x8a6a48).ao(1); pipe(g, [[-0.25, 0.012, 0], [0.2, 0.012, 0]], 0.009, { segs: pk(L, 3, 4, 6), wood: true });
  g.set(M.IRON, C.iron).ao(0.7); pipe(g, [[0.19, 0.012, 0], [0.26, 0.012, 0], [0.3, 0.012, 0.03], [0.28, 0.012, 0.06]], 0.005, { segs: pk(L, 3, 3, 5), sub: pk(L, 1, 1, 3) });
});

// Knucklebones (tali): five sheep's ankle bones for the game of throws.
def('knucklebones', { grip: [[0, 0.01, 0, 1, 0, 0]], mass: 0.06 }, (g, o, L) => {
  const rnd = new RNG(5 + (o.seed | 0)); g.set(M.FOOD, BONE).ao(1);
  for (let i = 0; i < pk(L, 3, 5, 5); i++) {
    g.push().translate((i - 2) * 0.035 + rnd.f() * 0.01, 0.009, (rnd.f() - 0.5) * 0.06).rotY(rnd.f() * 6);
    ball(g, [0, 0, 0], 0.015, 0.009, 0.01, { segs: pk(L, 4, 5, 8), rings: pk(L, 2, 3, 5), warp: (p) => [p[0], p[1] * (1 - 0.35 * Math.cos(p[0] * 3.1)), p[2] * (1 + 0.25 * Math.cos(p[0] * 6))] });
    g.pop();
  }
});

// Dice of bone with their shaker (fritillus).
def('dice', { grip: [[0.05, 0.05, 0, 0, 1, 0]], mass: 0.15 }, (g, o, L) => {
  g.set(M.WOOD, 0x7a5a3a).ao(1).push().translate(0.05, 0, 0);
  pot(g, [[0, 0.004], [0.022, 0.004, 1], [0.026, 0, 1], [0.03, 0.01], [0.027, 0.05], [0.032, 0.09], [0.029, 0.09, 1], [0.024, 0.05], [0, 0.012]], L, { segs: [5, 8, 14], keep: 4, wood: true }); g.pop();
  for (const [x, z, a] of L ? [[-0.03, 0.01, 0.3], [-0.055, -0.02, 1.1], [-0.012, -0.03, 2]] : [[-0.03, 0.0, 0.3]]) {
    g.set(M.FOOD, BONE).push().translate(x, 0, z).rotY(a); g.box(-0.007, 0, -0.007, 0.007, 0.014, 0.007, 'y-');
    if (L === 2) { g.set(M.ASH, 0x1c1a18); for (const [px, pz] of [[0, 0], [-0.004, -0.004], [0.004, 0.004]]) g.box(px - 0.0012, 0.014, pz - 0.0012, px + 0.0012, 0.0142, pz + 0.0012, 'y-'); for (const py of [0.004, 0.01]) g.box(-0.0012, py - 0.0012, 0.007, 0.0012, py + 0.0012, 0.0072, 'z-'); }
    g.pop();
  }
});

// Gaming board for 'twelve lines' (the ancestor of backgammon) with its counters. variant: 'stone' (cut in a slab)
def('game_board', { grip: [[0.25, 0.015, 0, 0, 0, 1], [-0.25, 0.015, 0, 0, 0, 1]], carry: 'two', mass: 2.5, at: { top: 0.03 } }, (g, o, L) => {
  if (o.variant === 'stone') g.set(M.MARBLE, 0xd9d2c4); else g.set(M.WOOD, 0x8a6a48); g.ao(1);
  if (o.variant === 'stone') g.box(-0.27, 0, -0.17, 0.27, 0.03, 0.17, 'y-'); else plank(g, -0.27, 0, -0.17, 0.27, 0.03, 0.17, 'y-');
  if (L === 0) return;
  g.set(M.ASH, 0x3a2a22); for (let r = 0; r < 3; r++) for (let c = 0; c < 12; c++) { if (L === 1 && c % 3) continue; const x = -0.235 + c * 0.04 + (c > 5 ? 0.03 : 0), z = -0.11 + r * 0.11; g.box(x - 0.012, 0.03, z - 0.012, x + 0.012, 0.0304, z + 0.012, 'y-'); }
  const rnd = new RNG(4 + (o.seed | 0));
  for (let i = 0; i < pk(L, 0, 5, 16); i++) { g.set(M.FOOD, i % 2 ? 0x2a2622 : BONE).push().translate(-0.235 + Math.floor(rnd.f() * 12) * 0.043, 0.03, -0.11 + Math.floor(rnd.f() * 3) * 0.11 + (rnd.f() - 0.5) * 0.01); turn(g, [[0.011, 0], [0.011, 0.005, 1], [0, 0.006]], { segs: pk(L, 0, 5, 8) }); g.pop(); }
});

// Jointed doll of bone, dressed in a scrap of cloth; lies on her back. tint: the dress
def('doll', { grip: [[0, 0.012, 0, 1, 0, 0]], mass: 0.08 }, (g, o, L) => {
  if (L === 0) { g.set(M.CLOTH, o.tint ?? 0x8a3b2c).ao(1); aim(g, [0.1, 0.012, 0], [-1, 0, 0]); turn(g, [[0.012, 0], [0.012, 0.03], [0.02, 0.2]], { segs: 4, sx: 0.6, col: (y) => (y < 0.031 ? BONE : o.tint ?? 0x8a3b2c) }); g.pop(); return; }
  g.set(M.FOOD, BONE).ao(1);
  ball(g, [0.085, 0.014, 0], 0.014, 0.013, 0.012, { segs: pk(L, 4, 6, 10), rings: pk(L, 2, 4, 6) });
  g.set(M.ASH, 0x3a2a1e); if (L > 0) ball(g, [0.092, 0.016, 0], 0.012, 0.013, 0.013, { segs: pk(L, 4, 5, 8), rings: pk(L, 2, 3, 5), v0: 0.35 });
  g.set(M.CLOTH, o.tint ?? 0x8a3b2c); aim(g, [0.066, 0.012, 0], [-1, 0, 0]); turn(g, [[0.007, 0], [0.013, 0.012], [0.011, 0.04], [0.02, 0.1]], { segs: pk(L, 4, 6, 10), sx: 0.6 }); g.pop();
  g.set(M.FOOD, BONE);
  for (const s of [-1, 1]) { pipe(g, [[0.055, 0.01, s * 0.014], [0.02, 0.008, s * 0.03], [-0.01, 0.006, s * 0.034]], 0.0035, { segs: pk(L, 3, 3, 5) }); pipe(g, [[-0.03, 0.007, s * 0.008], [-0.07, 0.006, s * 0.01], [-0.105, 0.005, s * 0.011]], 0.0045, { segs: pk(L, 3, 3, 5) }); }
});

// Toy horse on wheels, pulled along on a string.
def('toy_cart', { grip: [[0.2, 0.05, 0, 1, 0, 0]], mass: 0.3 }, (g, o, L) => {
  const hex = o.tint ?? 0xb5673f; g.set(M.POTTERY, hex).ao(1);
  ball(g, [0, 0.085, 0], 0.07, 0.035, 0.028, { segs: pk(L, 5, 8, 12), rings: pk(L, 3, 4, 6) });
  if (L === 0) { ribbon(g, [[0.05, 0.095, 0], [0.085, 0.14, 0], [0.12, 0.13, 0]], 0.03, { side: [0, 0, 1] }); g.set(M.WOOD, 0x7a5a3a); for (const x of [-0.045, 0.045]) { g.push().translate(x, 0.028, 0).rotX(Math.PI / 2); ngon(g, 0.028, 6, 0.042); g.pop(); } return; }
  pipe(g, [[0.05, 0.095, 0], [0.085, 0.14, 0], [0.12, 0.13, 0]], [0.02, 0.016, 0.01], { segs: pk(L, 3, 5, 8), sub: pk(L, 1, 1, 3) });
  for (const x of [-0.045, 0.045]) { if (L > 0) for (const z of [-0.018, 0.018]) pipe(g, [[x, 0.07, z], [x, 0.03, z * 1.4]], 0.007, { segs: pk(L, 3, 3, 5), cap: 0 }); pipe(g, [[x, 0.028, -0.045], [x, 0.028, 0.045]], 0.004, { segs: 3, cap: 0 }); }
  g.set(M.WOOD, 0x7a5a3a); for (const x of [-0.045, 0.045]) for (const z of [-0.042, 0.042]) { aim(g, [x, 0.028, z - 0.004], [0, 0, 1]); turn(g, [[0, 0], [0.028, 0, 1], [0.028, 0.008, 1], [0, 0.008]], { segs: pk(L, 5, 8, 12) }); g.pop(); }
  if (L > 0) { g.set(M.ROPE, 0xb9a57c); pipe(g, [[0.11, 0.12, 0], [0.2, 0.05, 0.01], [0.3, 0.004, 0.03]], 0.002, { segs: 3, cap: 0 }); }
});

// Baby's rattle of fired clay with pebbles inside, shaped as a little pig.
def('rattle', { grip: [[0, 0.03, 0, 1, 0, 0]], mass: 0.12 }, (g, o, L) => {
  g.set(M.POTTERY, o.tint ?? 0xc98a58).ao(1);
  ball(g, [0, 0.032, 0], 0.05, 0.03, 0.03, { segs: pk(L, 5, 8, 14), rings: pk(L, 3, 5, 8), warp: (p) => [p[0] * (1 + 0.12 * p[0]), p[1], p[2]] });
  if (L > 0) { pipe(g, [[0.045, 0.034, 0], [0.066, 0.032, 0]], [0.014, 0.011], { segs: pk(L, 4, 5, 8), cap: 2 }); for (const s of [-1, 1]) { g.tri3([0.02, 0.055, s * 0.012], [0.032, 0.07, s * 0.02], [0.036, 0.052, s * 0.014]); for (const x of [-0.025, 0.02]) pipe(g, [[x, 0.015, s * 0.016], [x, 0, s * 0.018]], 0.006, { segs: 4, cap: 0 }); } }
});
