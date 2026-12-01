// Vessels 6: light (clay and bronze lamps, lantern, torch, candlestick, lamp stand). opts.lit: burning.
import { M, C } from '../core/mats.js';
import { category, PROPS } from './reg.js';
import { pk, TAU } from './lib.js';
import { turn, pot } from './turn.js';
import { pipe, ball, torus } from './solid.js';
import { ngon } from './flat.js';
import { bail } from './v_bucket.js';

const def = category('vessels');
// a small flame standing on the point p; h = height
export function flame(g, p, h, L) {
  g.push().translate(p[0], p[1], p[2]).set(M.GLOW, 0xffb040).ao(1);
  turn(g, [[0, 0], [h * 0.2, h * 0.16], [h * 0.22, h * 0.36], [h * 0.1, h * 0.7], [0, h]], { segs: pk(L, 3, 5, 8) });
  return g.pop();
}

// Clay oil lamp of the late Roman city: plump, with a stub handle and rows of pellets on the shoulder.
def('lamp', { grip: [[0, 0.02, -0.04, 1, 0, 0]], mass: 0.15, at: { flame: [0, 0.026, 0.05] } }, (g, o, L) => {
  const hex = o.tint ?? 0xc98a58; g.set(M.POTTERY, hex).ao(1);
  pot(g, [[0, 0], [0.02, 0], [0.033, 0.011], [0.031, 0.023], [0.016, 0.029], [0.011, 0.024, 1], [0, 0.023]], L, { segs: [6, 10, 16], keep: 4 });
  ball(g, [0, 0.014, 0.036], 0.013, 0.011, 0.02, { segs: pk(L, 4, 6, 10), rings: pk(L, 2, 3, 5) });                 // nozzle
  if (L > 0) { g.box(-0.006, 0.006, -0.046, 0.006, 0.03, -0.028, 'z+'); g.set(M.ASH, 0x1c1a18); g.push().translate(0, 0, 0.046); ngon(g, 0.005, 6, 0.0245); g.pop(); g.push().translate(0, 0, 0.004); ngon(g, 0.0045, 6, 0.0235); g.pop(); }
  if (L === 2) { g.set(M.POTTERY, hex); for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * TAU; if (Math.sin(a) > 0.82) continue; ball(g, [Math.cos(a) * 0.024, 0.0265, Math.sin(a) * 0.024], 0.003, 0.0025, 0.003, { segs: 4, rings: 2 }); } }
  if (o.lit) flame(g, [0, 0.025, 0.046], 0.028, L);
});

// Bronze lamp on a foot with a ring handle and a leaf thumb-plate.
def('lamp_bronze', { grip: [[0, 0.035, -0.055, 1, 0, 0]], mass: 0.5, at: { flame: [0, 0.04, 0.085] } }, (g, o, L) => {
  g.set(M.BRONZE, C.bronze).ao(0.6);
  pot(g, [[0, 0], [0.022, 0], [0.016, 0.008], [0.03, 0.02], [0.038, 0.032], [0.03, 0.044], [0.012, 0.047], [0.012, 0.043, 1], [0, 0.043]], L, { segs: [6, 10, 16], keep: 5 });
  pipe(g, [[0, 0.03, 0.025], [0, 0.031, 0.06], [0, 0.036, 0.086]], [0.015, 0.011, 0.012], { segs: pk(L, 4, 6, 10), cap: 2 });
  if (L > 0) { g.ao(0.95).push().translate(0, 0.036, -0.047).rotZ(Math.PI / 2); torus(g, 0.013, 0.003, { segs: pk(L, 6, 8, 14), tsegs: pk(L, 3, 3, 5) }); g.pop(); g.box(-0.008, 0.05, -0.062, 0.008, 0.052, -0.036); }
  if (L > 0) { g.set(M.ASH, 0x1c1a18).push().translate(0, 0, 0.086); ngon(g, 0.006, 6, 0.0462); g.pop(); }
  if (o.lit) flame(g, [0, 0.046, 0.086], 0.032, L);
});

// Bronze lantern with panes of thin horn, carried by its chains.
def('lantern', { grip: [[0, 0.42, 0, 1, 0, 0]], mass: 1.4, at: { flame: [0, 0.07, 0], hang: [0, 0.42, 0] } }, (g, o, L) => {
  if (L === 0) { g.set(M.BRONZE, C.bronze).ao(0.5); pot(g, [[0, 0], [0.07, 0.012], [0.06, 0.03], [0.06, 0.2], [0.07, 0.21], [0, 0.28]], 0, { keep: 6, col: (y) => (y > 0.02 && y < 0.205 ? 0xd9c08a : C.bronze) }); bail(g, 0.07, 0.2, 0.2, 0, 0.004); return; }
  if (o.lit) g.set(M.GLOW, 0x4a2c10); else g.set(M.GLASS, 0xd9c08a); g.ao(1);
  turn(g, [[0.06, 0.03], [0.06, 0.2]], { segs: pk(L, 6, 10, 18) });
  g.set(M.BRONZE, C.bronze).ao(0.5);
  pot(g, [[0, 0.012], [0.07, 0.012, 1], [0.072, 0.03, 1], [0.06, 0.03]], L, { segs: [6, 10, 18] });
  pot(g, [[0.06, 0.2], [0.072, 0.2, 1], [0.07, 0.21], [0.05, 0.24], [0.02, 0.255], [0.012, 0.265], [0.016, 0.275], [0, 0.28]], L, { segs: [6, 10, 18], keep: 4 });
  if (L > 0) for (const s of [-1, 1]) { g.ao(0.5).box(s * 0.066 - 0.005, 0.03, -0.006, s * 0.066 + 0.005, 0.2, 0.006); }
  if (L > 0) for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; ball(g, [Math.cos(a) * 0.055, 0.007, Math.sin(a) * 0.055], 0.008, 0.007, 0.008, { segs: 5, rings: 3 }); }
  else g.cyl(0, 0, 0, 0.05, 0.012, 5, false);
  g.ao(0.6); bail(g, 0.07, 0.2, 0.2, L, 0.003);
  if (L > 0) { g.ao(1); pipe(g, [[-0.03, 0.405, 0], [0.03, 0.405, 0]], 0.005, { segs: pk(L, 3, 4, 6) }); }
});

// Torch: staves bound with cord, the head charred. variant: 'tall' (carried in processions)
def('torch', { grip: [[0, 0.2, 0, 0, 1, 0]], mass: 1.2, at: { flame: [0, 0.72, 0] } }, (g, o, L) => {
  const k = o.variant === 'tall' ? 2 : 1, h = 0.7 * k;
  g.set(M.WOOD, 0x5a4028).ao(1);
  pipe(g, [[0, 0, 0], [0, h * 0.75, 0], [0, h, 0]], [0.016, 0.026, 0.034], { segs: pk(L, 4, 6, 9), cap: 1, wood: true, col: (t) => (t > 0.86 ? 0x1c1917 : t < 0.4 ? 0x4a3422 : 0x5a4028) });
  g.set(M.ASH, 0x191715); g.push().translate(0, h, 0); ball(g, [0, 0, 0], 0.034, 0.02, 0.034, { v0: 0.5, segs: pk(L, 4, 6, 9), rings: pk(L, 1, 2, 3) }); g.pop();
  if (L > 0) { g.set(M.ROPE, 0x9a8460); for (const f of [0.3, 0.55, 0.8]) { g.push().translate(0, h * f, 0); torus(g, 0.0165 + (f > 0.75 ? 0.0115 : f * 0.013), 0.004, { segs: pk(L, 6, 8, 12), tsegs: pk(L, 3, 3, 4) }); g.pop(); } }
  if (o.lit) { flame(g, [0, h, 0], 0.2, L); if (L > 0) flame(g, [0.012, h, 0.01], 0.13, L); }
});

// Bronze candlestick with a tallow candle on its pricket.
def('candlestick', { grip: [[0, 0.08, 0, 0, 1, 0]], mass: 0.7, at: { flame: [0, 0.27, 0] } }, (g, o, L) => {
  if (L === 0) { g.set(M.BRONZE, C.bronze).ao(0.55); return turn(g, [[0.05, 0], [0.01, 0.03], [0.01, 0.12], [0.036, 0.13], [0.011, 0.135], [0.011, 0.262], [0, 0.262]], { segs: 4, col: (y) => (y > 0.131 ? 0xe6d9b8 : C.bronze) }); }
  g.set(M.BRONZE, C.bronze).ao(0.55);
  pot(g, [[0, 0.02], [0.012, 0.02], [0.01, 0.05], [0.016, 0.062], [0.009, 0.075], [0.009, 0.12], [0.036, 0.13, 1], [0.038, 0.138, 1], [0.012, 0.132]], L, { segs: [5, 8, 14], keep: 5, ao: (y) => (y > 0.04 && y < 0.12 ? 0.9 : 0.5) });
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, c = Math.cos(a), s = Math.sin(a); pipe(g, [[c * 0.008, 0.024, s * 0.008], [c * 0.04, 0.02, s * 0.04], [c * 0.055, 0, s * 0.055]], 0.005, { segs: pk(L, 3, 4, 6), sub: pk(L, 1, 1, 3), cap: L ? 2 : 0 }); }
  g.set(M.STUCCO, 0xe6d9b8).ao(1); pipe(g, [[0, 0.132, 0], [0, 0.262, 0]], 0.011, { segs: pk(L, 4, 6, 10), cap: 2 });
  if (o.lit) flame(g, [0, 0.262, 0], 0.035, L);
});

// Tall bronze lamp stand (candelabrum) with a lamp on its plate.
def('lamp_stand', { grip: [[0, 0.7, 0, 0, 1, 0]], mass: 6, at: { flame: [0, 1.34, 0.085], top: 1.3 } }, (g, o, L) => {
  g.set(M.BRONZE, C.bronze).ao(0.5);
  if (L === 0) return turn(g, [[0.16, 0], [0.012, 0.18], [0.012, 1.27], [0.06, 1.3], [0.03, 1.34], [0, 1.34]], { segs: 4 });
  pot(g, [[0.014, 0.16], [0.02, 0.18], [0.011, 0.2], [0.011, 0.7], [0.016, 0.72], [0.011, 0.74], [0.011, 1.24], [0.02, 1.27], [0.06, 1.29, 1], [0.062, 1.3, 1], [0, 1.3]], L, { segs: [4, 6, 12], keep: 4, ao: (y) => (y > 0.6 && y < 0.9 ? 0.9 : 0.45) });
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5, c = Math.cos(a), s = Math.sin(a); pipe(g, [[c * 0.01, 0.17, s * 0.01], [c * 0.09, 0.14, s * 0.09], [c * 0.15, 0.05, s * 0.15], [c * 0.17, 0.005, s * 0.17]], [0.01, 0.009, 0.008, 0.01], { segs: pk(L, 3, 4, 6), sub: pk(L, 1, 2, 3), cap: L ? 2 : 0 }); }
  g.push().translate(0, 1.3, 0); PROPS.lamp_bronze(g, { lod: Math.max(0, L - 1) + (L === 2 ? 1 : 0), lit: o.lit }); g.pop();
});
