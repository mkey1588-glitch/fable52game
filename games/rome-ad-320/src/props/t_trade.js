// Tools 5: weighing and reckoning (balance with its beam and pans, steelyard, weights, abacus).
import { M, C } from '../core/mats.js';
import { category, assemble } from './reg.js';
import { pk, TAU } from './lib.js';
import { turn, pot } from './turn.js';
import { pipe, ball, torus } from './solid.js';
import { ribbon, ngon } from './flat.js';

const def = category('tools');
const bronze = (g, p = 0.6) => g.set(M.BRONZE, C.bronze).ao(p);
const chain = (g, a, b, L) => { if (L === 0) return ribbon(g, [a, b], 0.006, { side: [0, 0, 1] }); return pipe(g, [a, b], 0.0018, { segs: 3, cap: 0 }); };
const ring = (g, c, r, L, axis) => { if (L === 0) return; g.push().translate(c[0], c[1], c[2]); if (axis === 'z') g.rotX(Math.PI / 2); torus(g, r, r * 0.22, { segs: pk(L, 6, 6, 12), tsegs: pk(L, 3, 3, 4) }); g.pop(); };

// Balance (libra): a bronze beam hung by its middle, a pan at each end. Parts: beam, panL, panR.
def('balance', { grip: [[0, 0.385, 0, 1, 0, 0]], mass: 0.9, at: { hang: [0, 0.39, 0] },
  parts: { beam: { prop: 'balance_beam', at: [0, 0.266, 0], pivot: [0, 0.29, 0], axis: [0, 0, 1] }, panL: { prop: 'balance_pan', at: [-0.18, 0, 0], pivot: [-0.18, 0.274, 0], axis: [0, 0, 1] }, panR: { prop: 'balance_pan', at: [0.18, 0, 0], pivot: [0.18, 0.274, 0], axis: [0, 0, 1] } } },
(g, o) => assemble(g, 'balance', o));
def('balance_beam', { grip: [[0, 0.12, 0, 1, 0, 0]], mass: 0.3 }, (g, o, L) => {              // the fulcrum is at y = 0.024
  bronze(g, 0.7);
  if (L === 0) ribbon(g, [[-0.18, 0.024, 0], [0.18, 0.024, 0]], 0.012, { side: [0, 1, 0] }); else pipe(g, [[-0.185, 0.024, 0], [0, 0.024, 0], [0.185, 0.024, 0]], [0.003, 0.0055, 0.003], { segs: pk(L, 4, 4, 8) });
  for (const s of [-1, 1]) ring(g, [s * 0.18, 0.0105, 0], 0.008, L, 'z');
  if (L > 0) g.box(-0.002, 0.024, -0.002, 0.002, 0.075, 0.002, 'y-');
  if (L === 2) { g.ao(0.95); for (const z of [-0.006, 0.006]) g.box(-0.003, 0.02, z - 0.001, 0.003, 0.1, z + 0.001); }
  chain(g, [0, 0.1, 0], [0, 0.125, 0], L); ring(g, [0, 0.118, 0], 0.01, L, 'z');
});
def('balance_pan', { grip: [[0, 0.27, 0, 1, 0, 0]], mass: 0.25, at: { top: 0.012, hang: [0, 0.274, 0] } }, (g, o, L) => {
  bronze(g, 0.75); if (L === 0) { ngon(g, 0.062, 6, 0.004); for (const s of [-1, 1]) chain(g, [s * 0.058, 0.004, 0], [0, 0.27, 0], 0); return; }
  pot(g, [[0, 0], [0.03, 0.001], [0.058, 0.012], [0.062, 0.02], [0.058, 0.019, 1], [0.03, 0.006], [0, 0.005]], L, { segs: [6, 8, 18], keep: 4 });
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5; chain(g, [Math.cos(a) * 0.058, 0.019, Math.sin(a) * 0.058], [0, 0.27, 0], L); }
  ring(g, [0, 0.274, 0], 0.006, L, 'z');
});

// Steelyard (statera): the shopkeeper's scale - the load hangs from the short arm, a weight slides along the long one.
// Part: weight (slides along the arm: axis is its line of travel, between x = 0.05 and 0.3).
def('steelyard', { grip: [[0, 0.44, 0, 1, 0, 0]], mass: 1.4, at: { hang: [0, 0.45, 0], load: [-0.07, 0.02, 0] },
  parts: { beam: { prop: 'steelyard_beam', at: [0, 0, 0] }, weight: { prop: 'steelyard_weight', at: [0.2, 0.2, 0], pivot: [0.2, 0.33, 0], axis: [1, 0, 0] } } }, (g, o) => assemble(g, 'steelyard', o));
def('steelyard_beam', { grip: [[0, 0.44, 0, 1, 0, 0]], mass: 0.8 }, (g, o, L) => {
  bronze(g, 0.65);
  if (L === 0) ribbon(g, [[-0.09, 0.33, 0], [0.32, 0.33, 0]], 0.012, { side: [0, 1, 0] }); else pipe(g, [[-0.09, 0.33, 0], [0.32, 0.33, 0]], 0.0045, { segs: pk(L, 4, 4, 4), ao: (t) => (t > 0.3 ? 0.9 : 0.6) });
  if (L > 0) g.box(0.318, 0.322, -0.006, 0.326, 0.338, 0.006);
  chain(g, [0, 0.335, 0], [0, 0.44, 0], L); ring(g, [0, 0.445, 0], 0.012, L, 'z');
  for (const s of [-1, 1]) { chain(g, [-0.07, 0.326, 0], [-0.07 + s * 0.03, L ? 0.06 : 0.004, 0], L); if (L > 0) pipe(g, [[-0.07 + s * 0.03, 0.06, 0], [-0.07 + s * 0.034, 0.02, 0], [-0.07 + s * 0.02, 0.004, 0], [-0.07 + s * 0.006, 0.02, 0]], 0.003, { segs: pk(L, 3, 3, 5), sub: pk(L, 1, 1, 3) }); }
  if (L === 2) { g.set(M.ASH, 0x2a2622); for (let i = 0; i < 12; i++) g.box(0.05 + i * 0.022, 0.3345, -0.002, 0.0508 + i * 0.022, 0.335, 0.002, 'y-'); }
});
def('steelyard_weight', { grip: [[0, 0.1, 0, 1, 0, 0]], mass: 0.6 }, (g, o, L) => {            // hangs from its ring at y = 0.13
  g.set(M.LEAD, C.lead).ao(0.5); pot(g, [[0, 0], [0.02, 0.004], [0.03, 0.03], [0.024, 0.055], [0.01, 0.068], [0.014, 0.085], [0.006, 0.098], [0, 0.098]], L, { segs: [5, 8, 14], keep: 4 });
  bronze(g, 0.8); chain(g, [0, 0.096, 0], [0, 0.124, 0], L); ring(g, [0, 0.128, 0], 0.007, L, 'z');
});

// Set of weights: turned dark stone for pounds, small bronze squares for ounces.
def('weights', { grip: [[0, 0.03, 0, 1, 0, 0]], mass: 5 }, (g, o, L) => {
  let x = -0.17;
  if (L === 0) { g.set(M.PORPHYRY, 0x2f4638).ao(1); for (const [r, cx] of [[0.058, -0.112], [0.046, 0.004]]) { g.push().translate(cx, 0, 0); turn(g, [[r, 0], [r, r * 0.8], [0, r * 1.24]], { segs: 5 }); g.pop(); } bronze(g, 0.7); g.box(0.07, 0, -0.03, 0.27, 0.03, 0.03, 'y-'); return; }
  for (const r of [0.058, 0.046, 0.036, 0.028]) { g.set(M.PORPHYRY, 0x2f4638).ao(1).push().translate(x + r, 0, 0); pot(g, [[0, 0], [r * 0.6, 0, 1], [r * 0.95, r * 0.3], [r, r * 0.62], [r * 0.95, r * 0.95], [r * 0.6, r * 1.24, 1], [0, r * 1.24]], L, { segs: [5, 10, 18], keep: 4 }); g.pop(); x += r * 2 + 0.012; }
  bronze(g, 0.7); for (const w of [0.022, 0.016, 0.012]) { g.box(x, 0, -w / 2, x + w, w * 0.45, w / 2, 'y-'); x += w + 0.008; }
});

// Hand abacus: a bronze plate with beads sliding in slots - units in the long slots, fives in the short.
def('abacus', { grip: [[0, 0.004, 0.04, 1, 0, 0]], mass: 0.3 }, (g, o, L) => {
  bronze(g, 0.6); g.box(-0.07, 0, -0.045, 0.07, 0.005, 0.045, 'y-');
  if (L === 0) return;
  for (let i = 0; i < 9; i++) {
    const x = -0.056 + i * 0.014 + (i > 6 ? 0.004 : 0);
    g.set(M.ASH, 0x1c1a18).ao(1); g.box(x - 0.002, 0.005, -0.002, x + 0.002, 0.0054, 0.036, 'y-'); g.box(x - 0.002, 0.005, -0.036, x + 0.002, 0.0054, -0.012, 'y-');
    if (L < 2) continue;
    bronze(g, 0.95); for (let k = 0; k < 4; k++) ball(g, [x, 0.0065, (i + k) % 3 ? 0.003 + k * 0.0065 : 0.012 + k * 0.0065], 0.003, 0.0022, 0.003, { segs: 4, rings: 2 });
    ball(g, [x, 0.0065, i % 2 ? -0.016 : -0.031], 0.003, 0.0022, 0.003, { segs: 4, rings: 2 });
  }
});
