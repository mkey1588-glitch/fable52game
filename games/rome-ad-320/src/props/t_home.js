// Tools 9: spinning, fishing and cleaning (spindle, distaff, fishing rod, net, creel, broom, brush, sponge on a stick).
import { M, C } from '../core/mats.js';
import { category } from './reg.js';
import { pk, shade, aim, TAU } from './lib.js';
import { turn } from './turn.js';
import { pipe, plank, ball, torus } from './solid.js';
import { ribbon } from './flat.js';
import { woven } from './c_basket.js';
import { contents } from './v_table.js';
import { haft, ASH_WOOD, GRIP } from './t_smith.js';

const def = category('tools');

// Drop spindle with its whorl and a cop of spun yarn. tint: the yarn
def('spindle', { grip: [[0, 0.24, 0, 0, 1, 0]], mass: 0.08 }, (g, o, L) => {
  if (L === 0) { g.set(M.CLOTH, o.tint ?? 0xe2d9c4).ao(1); return turn(g, [[0.004, 0], [0.022, 0.04], [0.004, 0.05], [0.018, 0.08], [0.004, 0.19], [0.003, 0.27]], { segs: 4, col: (y) => (y < 0.045 ? 0x8a5a3a : y > 0.2 ? GRIP : o.tint ?? 0xe2d9c4) }); }
  g.set(M.WOOD, GRIP).ao(1); pipe(g, [[0, 0, 0], [0, 0.27, 0]], [0.004, 0.0025], { segs: pk(L, 3, 4, 6), wood: true });
  g.set(M.POTTERY, 0x8a5a3a); turn(g, [[0.004, 0.03], [0.022, 0.036], [0.022, 0.044], [0.004, 0.05]], { segs: pk(L, 5, 8, 14) });
  g.set(M.CLOTH, o.tint ?? 0xe2d9c4); turn(g, [[0.004, 0.05], [0.02, 0.07], [0.016, 0.13], [0.004, 0.19]], { segs: pk(L, 5, 8, 12) });
});

// Distaff dressed with combed wool, held under the arm while spinning.
def('distaff', { grip: [[0, 0.3, 0, 0, 1, 0]], mass: 0.5 }, (g, o, L) => {
  g.set(M.WOOD, ASH_WOOD).ao(1); haft(g, [0, 0, 0], [0, 0.9, 0], 0.009, L, 0.2, 0.45, { side: [1, 0, 0] });
  g.set(M.FLEECE, o.tint ?? 0xe6dfcf); ball(g, [0, 0.7, 0], 0.06, 0.15, 0.06, { segs: pk(L, 5, 8, 14), rings: pk(L, 3, 5, 8), warp: (p) => [p[0] * (1 + 0.15 * Math.sin(p[1] * 7)), p[1], p[2] * (1 + 0.15 * Math.cos(p[1] * 9))] });
  if (L > 0) { g.set(M.CLOTH, 0x8a3b2c); g.push().translate(0, 0.7, 0); torus(g, 0.058, 0.006, { segs: pk(L, 6, 8, 12), tsegs: 3 }); g.pop(); }
});

// Fishing rod of cane with line, cork float and hook.
def('fishing_rod', { grip: [[-1.3, 0.012, 0, 1, 0, 0]], carry: 'shoulder', mass: 0.6 }, (g, o, L) => {
  g.set(M.STRAW, 0xc9b27a).ao(1);
  if (L === 0) ribbon(g, [[-1.6, 0.012, 0], [1.6, 0.006, 0]], 0.02, { side: [0, 0, 1], wf: (t) => 1 - 0.7 * t });
  else pipe(g, [[-1.6, 0.012, 0], [0, 0.009, 0], [1.6, 0.004, 0]], [0.012, 0.008, 0.003], { segs: pk(L, 4, 4, 6), col: (t) => (Math.abs((t * 10) % 1 - 0.5) > 0.44 ? 0x8a7a4a : 0xc9b27a) });
  g.set(M.ROPE, 0xd9d0b8); const line = [[1.6, 0.004, 0], [1.3, 0.003, 0.2], [0.8, 0.003, 0.26], [0.5, 0.003, 0.2]];
  if (L > 0) pipe(g, line, 0.001, { segs: 3, cap: 0, sub: pk(L, 1, 1, 3) });
  if (L > 0) { g.set(M.BARK, 0xb9955a); ball(g, [0.8, 0.012, 0.26], 0.012, 0.012, 0.018, { segs: 5, rings: 3 }); g.set(M.IRON, C.iron).ao(0.8); pipe(g, [[0.5, 0.003, 0.2], [0.48, 0.003, 0.19], [0.485, 0.003, 0.178]], 0.001, { segs: 3 }); }
});

// Casting net heaped on the quay: lead weights round its rim, cork floats on its cord.
def('fishing_net', { grip: [[0, 0.2, 0, 1, 0, 0]], carry: 'shoulder', mass: 7 }, (g, o, L) => {
  const s = (o.seed | 0) + 1; g.set(M.ROPE, 0x8a7a5a).ao(0.9);
  ball(g, [0, 0, 0], 0.42, 0.24, 0.36, { v0: 0.5, segs: pk(L, 6, 12, 22), rings: pk(L, 2, 4, 8), warp: (p) => { const k = 1 + 0.16 * Math.sin(p[0] * 6 + s) * Math.sin(p[2] * 7 + s * 2); return [p[0] * k, p[1] * (0.7 + 0.5 * Math.abs(Math.sin(p[0] * 4 + p[2] * 3 + s))), p[2] * k]; }, col: (u, v) => shade(0x8a7a5a, 0.75 + 0.3 * Math.abs(Math.sin(u * 40 + v * 23))) });
  if (L === 0) return;
  for (let i = 0; i < pk(L, 0, 8, 16); i++) { const a = i / pk(L, 0, 8, 16) * TAU, r = 0.36 + 0.06 * Math.sin(a * 3 + s); g.set(i % 3 ? M.LEAD : M.BARK, i % 3 ? C.lead : 0xb9955a).ao(0.6); ball(g, [Math.cos(a) * r * 1.1, 0.012, Math.sin(a) * r], 0.014, 0.012, 0.014, { segs: 4, rings: 2 }); }
});

// Creel: the fisherman's narrow-mouthed basket, slung on a strap. fill: fish
def('creel', { grip: [[0, 0.5, 0, 1, 0, 0]], carry: 'shoulder', mass: 5, at: { top: 0.3 } }, (g, o, L) => {
  const prof = [[0, 0], [0.11, 0, 1], [0.15, 0.04], [0.17, 0.14], [0.14, 0.24], [0.1, 0.29], [0.105, 0.31]];
  const v = woven(g, o, L, prof, o.tint ?? 0x9a7a4a, 0.007, { sz: 0.7, bands: [0.4] });
  contents(g, o, L, v, prof, 0.007, 'fish', 0.9, 0.2, 0.7);
  g.set(M.HIDE, 0x6a4a32); ribbon(g, [[-0.105, 0.3, 0], [-0.1, 0.42, 0], [0, 0.5, 0], [0.1, 0.42, 0], [0.105, 0.3, 0]], 0.02, { side: [0, 0, 1], sub: pk(L, 1, 2, 3) });
});

// Besom of twigs bound to a pole.
def('broom', { grip: [[-0.4, 0.03, 0, 1, 0, 0], [0, 0.03, 0, 1, 0, 0]], carry: 'hand', mass: 1.6 }, (g, o, L) => {
  g.set(M.WOOD, ASH_WOOD).ao(1); haft(g, [-0.95, 0.014, 0], [0.32, 0.034, 0], 0.013, L, 0.3, 0.75);
  g.set(M.STRAW, 0x7a6238); aim(g, [0.25, 0.037, 0], [1, 0.012, 0]);
  turn(g, [[0, 0], [0.03, 0, 1], [0.034, 0.06], [0.055, 0.3], [0.075, 0.45, 1], [0, 0.44]], { segs: pk(L, 5, 8, 14), sx: 0.6, col: (y) => shade(0x7a6238, 0.8 + y) }); g.pop();
  if (L > 0) { g.set(M.ROPE, 0x9a8460); for (const x of [0.3, 0.37]) { aim(g, [x, 0.038, 0], [1, 0.012, 0]); torus(g, 0.023, 0.004, { rz: 0.037, segs: pk(L, 6, 8, 12), tsegs: 3 }); g.pop(); } }
});

// Hand brush of bristle set in a wooden back: for the whitewasher, the fuller and the groom.
def('brush', { grip: [[0, 0.06, 0, 1, 0, 0]], mass: 0.3 }, (g, o, L) => {
  g.set(M.STRAW, 0x4a3c2c).ao(0.9); g.box(-0.085, 0, -0.025, 0.085, 0.04, 0.025, 'y+');
  g.set(M.WOOD, GRIP).ao(1); plank(g, -0.09, 0.04, -0.03, 0.09, 0.06, 0.03, 'y-');
  if (L > 0) pipe(g, [[-0.07, 0.06, 0], [-0.04, 0.085, 0], [0.04, 0.085, 0], [0.07, 0.06, 0]], 0.008, { segs: pk(L, 3, 4, 6), sub: pk(L, 1, 1, 3), cap: 0, wood: true });
});

// Sponge on a stick (xylospongium), kept in a bucket of salt water in the latrine.
def('sponge_stick', { grip: [[-0.2, 0.035, 0, 1, 0, 0]], mass: 0.2 }, (g, o, L) => {
  g.set(M.WOOD, ASH_WOOD).ao(1); haft(g, [-0.4, 0.035, 0], [0.06, 0.035, 0], 0.009, L, 0, 0.5);
  const s = 3; g.set(M.FLEECE, 0xc9a95a); ball(g, [0.09, 0.04, 0], 0.05, 0.04, 0.045, { segs: pk(L, 5, 8, 14), rings: pk(L, 3, 5, 8), warp: (p) => { const k = 1 + (L ? 0.12 : 0) * Math.sin(p[0] * 9 + s) * Math.sin(p[1] * 8) * Math.sin(p[2] * 9 + s); return [p[0] * k, p[1] * k, p[2] * k]; } });
});
