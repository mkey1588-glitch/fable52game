// Food 1: bread, cheese, measured grain, eggs and olives.
import { M, C } from '../core/mats.js';
import { category, PROPS } from './reg.js';
import { pk, shade, mixHex, TAU } from './lib.js';
import { vessel, pot } from './turn.js';
import { ball, pipe } from './solid.js';
import { fillTop } from './fill.js';
import { hoop } from './v_bucket.js';

const def = category('food');

// Round loaf scored into eight wedges (panis quadratus), as baked in the city's bakeries. variant: 'small'
def('loaf', { grip: [[0.1, 0.04, 0, 0, 0, 1]], mass: 0.9 }, (g, o, L) => {
  const k = o.variant === 'small' ? 0.65 : 1, hex = o.tint ?? 0xb98346;
  g.set(M.FOOD, hex).ao(1);
  const cut = (a) => Math.pow(Math.abs(Math.cos(a * 4)), 14);                      // eight radial scores
  ball(g, [0, 0.036 * k, 0], 0.105 * k, 0.036 * k, 0.105 * k, { segs: pk(L, 8, 16, 32), rings: pk(L, 2, 5, 8),
    warp: (p, u) => { const top = Math.max(0, p[1]), d = (L ? cut(u * TAU) : 0) * top * 0.16 + (top > 0.9 ? 0.1 : 0); return [p[0] * (1 - d * 0.3), p[1] < 0 ? Math.max(-1, p[1] * 1.5) : p[1] * (1 - d), p[2] * (1 - d * 0.3)]; },
    col: (u, v) => (v < 0.3 ? shade(hex, 0.8) : mixHex(hex, 0xe2c79a, (L ? cut(u * TAU) : 0) * 0.8)) });
});

// Flat bread baked on the hearth stone, blistered and scorched in patches.
def('flatbread', { grip: [[0.11, 0.01, 0, 0, 0, 1]], mass: 0.25 }, (g, o, L) => {
  const hex = o.tint ?? 0xd9bb86, s = (o.seed | 0) + 1; g.set(M.FOOD, hex).ao(1);
  const n = (u, v) => Math.sin(u * 19 + s) * Math.sin(v * 9 + u * 7 + s * 2);
  ball(g, [0, 0.008, 0], 0.12, 0.008, 0.115, { segs: pk(L, 8, 14, 24), rings: pk(L, 2, 4, 6), warp: (p, u, v) => { const k = 1 + 0.04 * Math.sin(u * TAU * 3 + s); return [p[0] * k, p[1] < 0 ? -1 : p[1] * (1 + (L ? 0.9 * Math.max(0, n(u, v)) : 0)), p[2] * k]; },
    col: (u, v) => (v > 0.5 && n(u, v) > 0.45 ? 0x7a5230 : hex) });
});

// Small round cheese pressed in a rush mould. variant: 'smoked' | 'wheel' (large, aged)
def('cheese', { grip: [[0.06, 0.03, 0, 0, 0, 1]], mass: 0.6 }, (g, o, L) => {
  const k = o.variant === 'wheel' ? 2.4 : 1, hex = o.tint ?? (o.variant === 'smoked' ? 0xb07a3c : o.variant === 'wheel' ? 0xd9b86a : 0xe9dfb8);
  g.set(M.FOOD, hex).ao(1).push().scale(k);
  pot(g, [[0, 0], [0.05, 0], [0.06, 0.008], [0.062, 0.03], [0.059, 0.05], [0.05, 0.057], [0, 0.06]], L, { segs: [6, 12, 20], col: (y) => shade(hex, y > 0.008 && y < 0.05 ? 0.9 : 1) });
  if (L === 2) for (const y of [0.016, 0.03, 0.044]) hoop(g, 0.0612, y, 0.004, 2, 0.0012);
  g.pop();
});

// Modius: the iron-bound grain measure with its levelling bars, standing on three feet. fill: grain (default) ...
def('modius', { grip: [[0.15, 0.2, 0, 0, 0, 1], [-0.15, 0.2, 0, 0, 0, 1]], carry: 'two', mass: 11, at: { top: 0.27 } }, (g, o, L) => {
  const prof = [[0, 0.03], [0.142, 0.03, 1], [0.15, 0.02, 1], [0.155, 0.27]], hex = 0x8a6a48;
  g.set(M.WOOD, hex).ao(1);
  if (L === 0) return pot(g, [[0, 0], [0.15, 0, 1], [0.155, 0.27, 1], [0.1, 0.275], [0, 0.275]], 0, { wood: true, staves: 14, col: (y, r) => (y > 0.27 && r < 0.15 ? 0xc9a55c : hex) });
  const v = vessel(g, prof, L, { wall: 0.012, i0: 3, inTint: shade(hex, 0.7), inAo: 0.55, wood: true, staves: 14, keep: 4 });
  if (o.fill !== false) fillTop(g, o.fill && o.fill !== true ? o.fill : 'grain', 0.141, 0.245, L, { heap: 0.1 });
  g.set(M.IRON, C.iron).ao(0.5);
  if (L > 0) { hoop(g, 0.151, 0.045, 0.02, L); hoop(g, 0.1535, 0.15, 0.02, L); hoop(g, 0.156, 0.258, 0.022, L); }
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * TAU + 0.3, c = Math.cos(a), s = Math.sin(a);
    g.push().rotY(-a); g.box(0.12, 0, -0.02, 0.158, 0.03, 0.02, 'y+'); g.pop();
    if (L > 0) pipe(g, [[0, 0.272, 0], [c * 0.15, 0.272, s * 0.15]], 0.005, { segs: pk(L, 3, 3, 5), cap: 0, ao: () => 0.85 });
  }
  if (L > 0) pipe(g, [[0, 0.06, 0], [0, 0.275, 0]], 0.006, { segs: pk(L, 3, 4, 6), cap: 2 });
});

// A basket of eggs for the market.
def('eggs_basket', { grip: [[0, 0.36, 0, 0, 0, 1]], carry: 'hand', mass: 3 }, (g, o, L) => PROPS.basket_handle(g, { ...o, lod: L, fill: 'eggs' }));

// A bowl of olives.
def('olives', { grip: [[0.1, 0.06, 0, 0, 0, 1]], mass: 1.1 }, (g, o, L) => PROPS.bowl(g, { ...o, lod: L, fill: o.variant === 'green' ? 0x7a8a3a : 'olives', variant: 'coarse' }));
