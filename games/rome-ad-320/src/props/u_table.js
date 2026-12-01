// Furniture 2: tables, shelves and the cupboard with its doors.
import { M, C } from '../core/mats.js';
import { category, assemble } from './reg.js';
import { pk, shade, TAU, mirrorX } from './lib.js';
import { pot } from './turn.js';
import { plank, beam, pipe, ball } from './solid.js';
import { ribbon } from './flat.js';
import { WALNUT, BEECH } from './u_seat.js';

const def = category('furniture');

// Round three-legged table (mensa delphica): a marble top on bronze legs that end in lion's paws. variant: 'wood'
def('table_round', { grip: [[0.3, 0.7, 0, 0, 0, 1], [-0.3, 0.7, 0, 0, 0, 1]], carry: 'two', mass: 24, at: { top: 0.72 } }, (g, o, L) => {
  const wood = o.variant === 'wood';
  if (wood) g.set(M.WOOD, o.tint ?? WALNUT); else g.set(M.MARBLE, o.tint ?? 0xe6e0d2); g.ao(1);
  pot(g, [[0, 0.68], [0.26, 0.68, 1], [0.3, 0.69], [0.305, 0.705], [0.3, 0.72, 1], [0, 0.72]], L, { segs: [6, 14, 28], keep: 4 });
  if (wood) g.set(M.WOOD, o.tint ?? WALNUT); else g.set(M.BRONZE, C.bronze).ao(0.5);
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * TAU + 0.5, c = Math.cos(a), s = Math.sin(a), P = (r, y) => [c * r, y, s * r];
    if (L === 0) ribbon(g, [P(0.26, 0), P(0.18, 0.68)], 0.05, { side: [-s, 0, c] });
    else pipe(g, [P(0.27, 0.008), P(0.25, 0.06), P(0.17, 0.25), P(0.2, 0.5), P(0.2, 0.68)], [0.022, 0.016, 0.018, 0.02, 0.026], { segs: pk(L, 3, 5, 8), sub: pk(L, 1, 2, 3), cap: 1, wood });
    if (L === 2) { ball(g, P(0.285, 0.014), 0.026, 0.014, 0.026, { segs: 6, rings: 3 }); ball(g, P(0.2, 0.655), 0.03, 0.03, 0.03, { segs: 6, rings: 4 }); }
  }
  if (L > 0) for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5, b = a + TAU / 3; pipe(g, [[Math.cos(a) * 0.175, 0.26, Math.sin(a) * 0.175], [Math.cos(b) * 0.175, 0.26, Math.sin(b) * 0.175]], 0.008, { segs: pk(L, 3, 3, 5), cap: 0 }); }
});

// Trestle table: boards on two trestles, set up in the street, the market and the workshop.
def('table_trestle', { grip: [[0.85, 0.74, 0, 0, 0, 1], [-0.85, 0.74, 0, 0, 0, 1]], carry: 'two', mass: 30, at: { top: 0.76 } }, (g, o, L) => {
  const hex = o.tint ?? BEECH; g.set(M.WOOD, hex).ao(1);
  plank(g, -0.9, 0.72, -0.36, 0.9, 0.76, 0.36, L ? '' : 'y-');
  for (const sx of [-1, 1]) {
    const x = sx * 0.62;
    if (L === 0) { for (const sz of [-1, 1]) ribbon(g, [[x, 0, sz * 0.33], [x, 0.72, sz * 0.08]], 0.06, { side: [1, 0, 0] }); continue; }
    plank(g, x - 0.03, 0.66, -0.3, x + 0.03, 0.72, 0.3, 'y+', 2);
    for (const sz of [-1, 1]) beam(g, [x, 0.009, sz * 0.34], [x, 0.67, sz * 0.1], 0.05, 0.05, { up: [1, 0, 0] });
    beam(g, [x, 0.3, -0.24], [x, 0.3, 0.24], 0.03, 0.05, { caps: false });
  }
});

// Work table on four square legs: the kitchen's, the carpenter's, the money-changer's.
def('table', { grip: [[0.6, 0.76, 0, 0, 0, 1], [-0.6, 0.76, 0, 0, 0, 1]], carry: 'two', mass: 28, at: { top: 0.78 } }, (g, o, L) => {
  const hex = o.tint ?? WALNUT; g.set(M.WOOD, hex).ao(1);
  plank(g, -0.62, 0.73, -0.32, 0.62, 0.78, 0.32, L ? '' : 'y-');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { if (L === 0) ribbon(g, [[sx * 0.55, 0, sz * 0.26], [sx * 0.55, 0.73, sz * 0.26]], 0.07, { side: [0.7, 0, 0.7] }); else plank(g, sx * 0.55 - 0.03, 0, sz * 0.26 - 0.03, sx * 0.55 + 0.03, 0.73, sz * 0.26 + 0.03, 'y+'); }
  if (L > 0) { for (const sz of [-1, 1]) plank(g, -0.52, 0.63, sz * 0.26 - 0.012, 0.52, 0.73, sz * 0.26 + 0.012, 'x+x-y+'); for (const sx of [-1, 1]) plank(g, sx * 0.55 - 0.012, 0.63, -0.23, sx * 0.55 + 0.012, 0.73, 0.23, 'z+z-y+', 2); plank(g, -0.52, 0.16, -0.02, 0.52, 0.2, 0.02, 'x+x-'); for (const sx of [-1, 1]) plank(g, sx * 0.55 - 0.015, 0.16, -0.23, sx * 0.55 + 0.015, 0.2, 0.23, 'z+z-', 2); }
});

// Shelves on two uprights, standing against a wall (pluteus): pots, scrolls, shoes, loaves.
def('shelf', { grip: [[0.6, 0.8, 0, 0, 1, 0], [-0.6, 0.8, 0, 0, 1, 0]], carry: 'two', mass: 22, at: { top: 1.5, levels: [0.3, 0.7, 1.1, 1.5] } }, (g, o, L) => {
  const hex = o.tint ?? BEECH; g.set(M.WOOD, hex).ao(1);
  for (const s of [-1, 1]) plank(g, s * 0.6 - 0.015, 0, -0.15, s * 0.6 + 0.015, 1.56, 0.15, L ? 'y-' : 'y-y+', 1);
  for (const y of L ? [0.3, 0.7, 1.1, 1.5] : [0.3, 1.1]) plank(g, -0.585, y - 0.025, -0.15, 0.585, y, 0.15, L ? 'x+x-' : 'x+x-y-');
  if (L > 0) { g.hex(shade(hex, 0.85)); for (const [a, b] of [[-1, 1], [1, -1]]) beam(g, [a * 0.59, 0.3, -0.15], [b * 0.59, 1.5, -0.15], 0.04, 0.012, { up: [0, 0, 1], caps: false }); }
});

// Cupboard (armarium) with two panelled doors. Parts: body, leafL, leafR (hinged on the outer edges).
def('cupboard', { grip: [[0.52, 0.9, 0, 0, 1, 0], [-0.52, 0.9, 0, 0, 1, 0]], carry: 'cart', mass: 70, at: { top: 1.78 },
  parts: { body: { prop: 'cupboard_body', at: [0, 0, 0] }, leafL: { prop: 'cupboard_leaf', at: [-0.46, 0.12, 0.225], pivot: [-0.46, 0.12, 0.225], axis: [0, 1, 0] },
    leafR: { prop: 'cupboard_leaf', at: [0.46, 0.12, 0.225], pivot: [0.46, 0.12, 0.225], axis: [0, 1, 0], opts: { variant: 'right' } } } }, (g, o) => assemble(g, 'cupboard', o));
def('cupboard_body', { carry: 'cart', mass: 54 }, (g, o, L) => {
  const hex = o.tint ?? WALNUT; g.set(M.WOOD, hex).ao(1);
  if (L === 0) { plank(g, -0.5, 0, -0.225, 0.5, 1.78, 0.2, 'y-', 1); return; }
  for (const s of [-1, 1]) plank(g, s * 0.485 - 0.015, 0, -0.225, s * 0.485 + 0.015, 1.7, 0.225, 'y+', 1);
  plank(g, -0.47, 0.04, -0.225, 0.47, 1.7, -0.205, 'x+x-y+', 1); plank(g, -0.52, 1.7, -0.24, 0.52, 1.74, 0.25); plank(g, -0.47, 0.08, -0.205, 0.47, 0.12, 0.225, 'x+x-z-');
  g.ao(0.5); for (const y of [0.55, 0.95, 1.33]) plank(g, -0.47, y, -0.205, 0.47, y + 0.02, 0.2, 'x+x-z-'); g.ao(1);
  if (L === 2) { g.hex(shade(hex, 1.1)); plank(g, -0.5, 1.74, -0.22, 0.5, 1.78, 0.23, 'y-'); }
});
def('cupboard_leaf', { grip: [[0.42, 0.75, 0.03, 0, 1, 0]], carry: 'two', mass: 8 }, (g, o, L) => {      // hinge edge at x = 0; variant: 'right' mirrors it
  if (o.variant === 'right') return mirrorX(g, () => leaf(g, o, L)); leaf(g, o, L);
});
function leaf(g, o, L) {
  const hex = o.tint ?? WALNUT, w = 0.455, h = 1.58; g.set(M.WOOD, hex).ao(1);
  if (L === 0) { plank(g, 0, 0, 0, w, h, 0.022, 'z-', 1); return; }
  plank(g, 0.06, 0.08, 0.004, w - 0.06, h - 0.08, 0.016, 'x+x-y+y-', 1);
  for (const x of [0, w - 0.07]) plank(g, x, 0, 0, x + 0.07, h, 0.024, '', 1);
  for (const y of [0, h / 2 - 0.04, h - 0.08]) plank(g, 0.07, y, 0, w - 0.07, y + 0.08, 0.024, 'x+x-');
  g.set(M.BRONZE, C.bronze).ao(0.9); if (L === 2) pipe(g, [[w - 0.035, 0.78, 0.024], [w - 0.035, 0.78, 0.04]], 0.008, { segs: 6 }); else g.box(w - 0.045, 0.77, 0.024, w - 0.025, 0.79, 0.036, 'z-');
}
