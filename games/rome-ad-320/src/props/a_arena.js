// Arms 4: the arena's other gear (trident, weighted net, spear, the referee's rod, the palm, the victor's purse).
// Staves stand upright on the butt; the hand takes them along +y.
import { M, C } from '../core/mats.js';
import { category, PROPS } from './reg.js';
import { pk, shade, surf, TAU } from './lib.js';
import { turn, pot } from './turn.js';
import { pipe, ball } from './solid.js';
import { blade, ribbon } from './flat.js';
import { haft, ASH_WOOD } from './t_smith.js';

const def = category('arms');
const staff = (g, L, h, r, g0, g1) => { g.set(M.WOOD, ASH_WOOD).ao(1); haft(g, [0, 0, 0], [0, h, 0], r, L, g0, g1, { side: [1, 0, 0] }); };

// Trident (fuscina) of the net-fighter: three barbed prongs on an ash shaft.
def('trident', { grip: [[0, 0.75, 0, 0, 1, 0], [0, 1.15, 0, 0, 1, 0]], mass: 2.4 }, (g, o, L) => {
  staff(g, L, 1.5, 0.016, 0.4, 0.8);
  g.set(M.IRON, C.iron).ao(0.6);
  if (L === 0) { for (const x of [-0.07, 0, 0.07]) ribbon(g, [[x, 1.5, 0], [x, 1.82, 0]], 0.02, { side: [1, 0, 0] }); return; }
  pipe(g, [[0, 1.44, 0], [0, 1.52, 0]], 0.02, { segs: pk(L, 4, 5, 8) }); pipe(g, [[-0.075, 1.52, 0], [0.075, 1.52, 0]], 0.011, { segs: pk(L, 3, 4, 6) });
  for (const x of [-0.07, 0, 0.07]) { pipe(g, [[x, 1.52, 0], [x, 1.76, 0], [x, 1.84, 0]], [0.009, 0.008, 0.001], { segs: pk(L, 3, 4, 6), cap: 0, ao: (t) => 0.5 + 0.45 * t }); if (L === 2) for (const s of [-1, 1]) g.tri3([x, 1.8, 0], [x + s * 0.016, 1.755, 0], [x, 1.765, 0]); }
});

// Weighted casting net (iaculum), gathered in the hand with its cord round the wrist: lead weights along the hem.
def('net', { grip: [[0, 1.05, 0, 0, 1, 0]], mass: 3, at: { hang: [0, 1.1, 0] } }, (g, o, L) => {
  const s = (o.seed | 0) + 1, hex = 0x9a8460; g.set(M.ROPE, hex).ao(0.95);
  surf(g, pk(L, 6, 14, 28), pk(L, 2, 5, 9), (u, v) => {
    const a = u * TAU, r = (0.02 + v * 0.1 + v ** 5 * 0.3) * (1 + 0.3 * Math.sin(a * 7 + s) * v), y = 1.05 * (1 - v ** 1.5) + (v > 0.9 ? 0 : 0.03 * Math.sin(a * 5 + v * 6));
    return [Math.cos(a) * r, Math.max(0.012, y), Math.sin(a) * r * 0.8];
  }, { wrap: true, col: (u, v) => shade(hex, 0.7 + 0.35 * Math.abs(Math.sin(u * 60 + v * 31))) });
  pipe(g, [[0, 1.04, 0], [0.01, 1.1, 0]], 0.006, { segs: pk(L, 3, 3, 5), cap: 0 });
  if (L > 0) { g.set(M.LEAD, C.lead).ao(0.6); const n = pk(L, 0, 8, 18); for (let i = 0; i < n; i++) { const a = i / n * TAU, r = 0.42 * (1 + 0.28 * Math.sin(a * 7 + s)); ball(g, [Math.cos(a) * r, 0.013, Math.sin(a) * r * 0.8], 0.014, 0.013, 0.014, { segs: 4, rings: 2 }); } }
});

// Spear (hasta): leaf-shaped iron head, ash shaft, iron butt. The beast-fighter's and the soldier's.
def('spear', { grip: [[0, 1.0, 0, 0, 1, 0]], mass: 1.8 }, (g, o, L) => {
  staff(g, L, 1.95, 0.014, 0.4, 0.65);
  g.set(M.IRON, C.iron).ao(0.75);
  if (L > 0) { pipe(g, [[0, 1.9, 0], [0, 1.99, 0]], [0.016, 0.01], { segs: pk(L, 4, 5, 8), cap: 0 }); pipe(g, [[0, 0.1, 0], [0, 0, 0]], [0.016, 0.004], { segs: pk(L, 4, 5, 8), cap: 0 }); }
  g.push().translate(0, 1.97, 0); blade(g, L ? [[0, 0, 0.008, 0.012], [0, 0.07, 0.028, 0.008], [0, 0.26, 0.001, 0.001]] : [[0, 0, 0.01], [0, 0.07, 0.028], [0, 0.26, 0.002]], 0.01, L ? 'diamond' : 'flat'); g.pop();
});

// The referee's rod: a long peeled switch with which the summa rudis parts the fighters.
def('referee_rod', { grip: [[0, 0.3, 0, 0, 1, 0]], mass: 0.4 }, (g, o, L) => {
  g.set(M.WOOD, 0xd9c9a0).ao(1); if (L === 0) ribbon(g, [[0, 0, 0], [0, 1.5, 0]], 0.02, { side: [1, 0, 0] }); else pipe(g, [[0, 0, 0], [0, 0.8, 0.004], [0, 1.5, 0.03]], [0.009, 0.007, 0.004], { segs: pk(L, 3, 4, 6), wood: true, col: (t) => (t < 0.3 ? 0x9a7f58 : 0xd9c9a0) });
});

// Palm branch, given to the winner.
def('palm', { grip: [[0, 0.12, 0, 0, 1, 0]], mass: 0.5 }, (g, o, L) => {
  const hex = o.tint ?? 0x6f8a3a, rib = (t) => [0, 1.15 * t, -0.18 * t * t];
  g.set(M.STRAW, 0x8a8a4a).ao(1); pipe(g, [rib(0), rib(0.35), rib(0.7), rib(1)], [0.008, 0.006, 0.004, 0.002], { segs: pk(L, 3, 3, 5), cap: 1 });
  const n = pk(L, 3, 8, 22);
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
    const t = 0.22 + 0.76 * i / (n - 1), p = rib(t), len = 0.34 * Math.sin(Math.min(1, t * 1.1) * 2.6) + 0.06, w = pk(L, 0.12, 0.05, 0.03), tip = [s * len * 0.62, p[1] + len * 0.75, p[2] - 0.1 * len], i0 = g.nv;
    g.set(M.LEAF, shade(hex, 0.85 + 0.3 * ((i * 7) % 5) / 5)).flex(0.3);
    const dx = w * 0.5;                                                           // a leaflet card: stem at the rib, tip outwards
    g.v(p[0], p[1] - dx, p[2], 0, 0.2, 1, 0, 0); g.v(p[0], p[1] + dx, p[2], 0, 0.2, 1, 1, 0); g.v(tip[0], tip[1] + dx, tip[2], 0, 0.2, 1, 1, 1); g.v(tip[0], tip[1] - dx, tip[2], 0, 0.2, 1, 0, 1);
    if (s < 0) { g.tri(i0, i0 + 1, i0 + 2); g.tri(i0, i0 + 2, i0 + 3); } else { g.tri(i0, i0 + 2, i0 + 1); g.tri(i0, i0 + 3, i0 + 2); }
  }
  g.flex(0);
});

// The victor's purse: prize money in a heavy bag, brought out on a silver dish.
def('purse_victor', { grip: [[0.2, 0.03, 0, 0, 0, 1], [-0.2, 0.03, 0, 0, 0, 1]], carry: 'two', mass: 4 }, (g, o, L) => {
  g.set(M.SILVER, C.silver).ao(0.85); pot(g, [[0, 0.004], [0.09, 0.004, 1], [0.095, 0, 1], [0.1, 0, 1], [0.16, 0.012], [0.21, 0.03], [0.215, 0.036], [0.2, 0.034, 1], [0.15, 0.02], [0, 0.016]], L, { segs: [6, 10, 22], keep: 4 });
  g.push().translate(0, 0.016, 0); PROPS.purse(g, { lod: L, variant: 'big' }); g.pop();
  if (L > 0) { g.set(M.GOLD, C.gold).ao(0.9); for (let i = 0; i < pk(L, 0, 3, 9); i++) { const a = i * 2.4; g.push().translate(Math.cos(a) * 0.14, 0.022, Math.sin(a) * 0.13).rotZ(0.2 * Math.sin(i)); turn(g, [[0, 0], [0.011, 0, 1], [0.011, 0.002, 1], [0, 0.002]], { segs: pk(L, 4, 5, 8) }); g.pop(); } }
});
