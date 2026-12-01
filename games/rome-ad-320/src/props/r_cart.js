// Transport 2: wheeled vehicles (two-wheeled cart, four-wheeled wagon, handcart). The front is +z; wheels are parts.
import { M, C } from '../core/mats.js';
import { category, assemble } from './reg.js';
import { pk, shade } from './lib.js';
import { pipe, plank, beam } from './solid.js';
import { ribbon } from './flat.js';
import { CARTWOOD } from './r_wheel.js';

const def = category('transport');
const wheels = (prop, x, y, zs, opts) => { const p = {}; zs.forEach((z, i) => { for (const s of [-1, 1]) p['wheel' + (zs.length > 1 ? (i ? 'R' : 'F') : '') + (s < 0 ? 'L' : 'R')] = { prop, at: [s * x, 0, z], pivot: [s * x, y, z], axis: [1, 0, 0], opts }; }); return p; };
// a rail on stakes along z at x, from z0 to z1, between heights y0 and y1
function rail(g, L, x, z0, z1, y0, y1, n = 3) {
  plank(g, x - 0.025, y1 - 0.06, z0, x + 0.025, y1, z1, L === 2 ? '' : 'y-', 2);
  for (let i = 0; i < n; i++) { const z = z0 + 0.05 + i * (z1 - z0 - 0.1) / (n - 1); if (L === 2) plank(g, x - 0.02, y0, z - 0.025, x + 0.02, y1 - 0.06, z + 0.025, 'y+y-', 1); else ribbon(g, [[x, y0, z], [x, y1 - 0.06, z]], 0.05, { side: [0, 0, 1] }); }
}

// Two-wheeled cart for goods, drawn by a pair of oxen or mules at the pole. Parts: body, wheelL, wheelR.
// variant: 'solid' (disc wheels); tint: the paint, if any
def('cart', { grip: [[0, 0.95, 3.1, 1, 0, 0]], carry: 'cart', mass: 260, at: { load: [0, 0.74, 0], hitch: [0, 0.96, 3.2], top: 0.74 },
  parts: { body: { prop: 'cart_body', at: [0, 0, 0] }, ...wheels('cart_wheel', 0.75, 0.6, [0]) } }, (g, o) => assemble(g, 'cart', o));
def('cart_body', { carry: 'cart', mass: 200, at: { load: [0, 0.74, 0] } }, (g, o, L) => {
  const hex = o.tint ?? CARTWOOD; g.set(o.tint ? M.PAINTWOOD : M.WOOD, hex).ao(1);
  if (L === 0) { plank(g, -0.62, 0.66, -1.0, 0.62, 0.74, 1.0, 'y-', 2); for (const s of [-1, 1]) g.quad([s * 0.6, 0.74, -1], [s * 0.6, 0.74, 1], [s * 0.6, 1.15, 1], [s * 0.6, 1.15, -1]); ribbon(g, [[0, 0.68, 1], [0, 0.96, 3.2]], 0.1, { side: [1, 0, 0] }); return; }
  plank(g, -0.62, 0.68, -1.0, 0.62, 0.74, 1.0, '', 2);
  for (const s of [-1, 1]) rail(g, L, s * 0.59, -0.98, 0.98, 0.74, 1.16, L === 2 ? 4 : 2);
  for (const z of [-0.985, 0.985]) plank(g, -0.56, 0.74, z - 0.015, 0.56, 0.98, z + 0.015, L === 2 ? 'y-' : 'y-x+x-');
  g.hex(shade(hex, 0.85)); beam(g, [0, 0.64, -0.6], [0, 0.96, 3.2], 0.09, 0.09, { caps: L === 2 });
  pipe(g, [[-0.86, 0.6, 0], [0.86, 0.6, 0]], 0.04, { segs: pk(L, 4, 4, 8), wood: true, cap: L === 2 ? 3 : 0 });
  if (L === 2) { for (const s of [-1, 1]) plank(g, s * 0.45 - 0.05, 0.6, -0.12, s * 0.45 + 0.05, 0.68, 0.12, 'y+'); g.set(M.IRON, C.iron).ao(0.5); pipe(g, [[-0.07, 0.96, 3.14], [0.07, 0.96, 3.14]], 0.012, { segs: 5 }); }
});

// Four-wheeled wagon (raeda): the heavy carrier of the roads, for baggage, building stone and families on the move.
// Parts: body, wheelFL, wheelFR, wheelRL, wheelRR.
def('wagon', { grip: [[0, 0.9, 3.8, 1, 0, 0]], carry: 'cart', mass: 520, at: { load: [0, 0.67, -0.2], seat: [0, 1.12, 1.15], hitch: [0, 0.9, 3.9], top: 0.67 },
  parts: { body: { prop: 'wagon_body', at: [0, 0, 0] }, ...wheels('wagon_wheel', 0.72, 0.5, [0.9, -0.9], { lite: true }) } }, (g, o) => assemble(g, 'wagon', o));
def('wagon_body', { carry: 'cart', mass: 430, at: { load: [0, 0.67, -0.2] } }, (g, o, L) => {
  const hex = o.tint ?? CARTWOOD; g.set(o.tint ? M.PAINTWOOD : M.WOOD, hex).ao(1);
  if (L === 0) { plank(g, -0.6, 0.6, -1.45, 0.6, 1.1, 1.45, 'y-', 2); ribbon(g, [[0, 0.55, 1.45], [0, 0.9, 3.9]], 0.1, { side: [1, 0, 0] }); return; }
  plank(g, -0.6, 0.6, -1.45, 0.6, 0.67, 1.45, '', 2);
  for (const s of [-1, 1]) plank(g, s * 0.585 - 0.015, 0.67, -1.45, s * 0.585 + 0.015, 1.1, 1.45, L === 2 ? 'y-' : 'y-z+z-', 2);
  for (const z of [-1.435, 1.435]) plank(g, -0.57, 0.67, z - 0.015, 0.57, 1.1, z + 0.015, L === 2 ? 'y-' : 'y-x+x-');
  plank(g, -0.57, 1.06, 1.0, 0.57, 1.1, 1.3, L === 2 ? '' : 'x+x-z+');                                    // driver's board
  g.hex(shade(hex, 0.85)); beam(g, [0, 0.5, 0.9], [0, 0.9, 3.9], 0.09, 0.09, { caps: L === 2 });
  if (L < 2) return;
  for (const z of [-0.9, 0.9]) { pipe(g, [[-0.82, 0.5, z], [0.82, 0.5, z]], 0.04, { segs: 8, wood: true }); for (const s of [-1, 1]) plank(g, s * 0.4 - 0.05, 0.5, z - 0.1, s * 0.4 + 0.05, 0.6, z + 0.1, 'y+'); }
  g.set(M.IRON, C.iron).ao(0.45); for (const s of [-1, 1]) for (const z of [-0.7, 0.7]) g.box(s * 0.602 - 0.004, 0.67, z - 0.03, s * 0.602 + 0.004, 1.1, z + 0.03);
});

// Handcart: pushed or pulled by its two shafts by a porter, a market trader, a builder's boy. Parts: body, wheelL, wheelR.
def('handcart', { grip: [[0.3, 0.6, -1.25, 0, 0, 1], [-0.3, 0.6, -1.25, 0, 0, 1]], carry: 'cart', mass: 45, at: { load: [0, 0.46, 0.05], top: 0.46 },
  parts: { body: { prop: 'handcart_body', at: [0, 0, 0] }, ...wheels('handcart_wheel', 0.43, 0.32, [0]) } }, (g, o) => assemble(g, 'handcart', o));
def('handcart_body', { carry: 'two', mass: 30, at: { load: [0, 0.46, 0.05] } }, (g, o, L) => {
  const hex = o.tint ?? CARTWOOD; g.set(M.WOOD, hex).ao(1);
  plank(g, -0.35, 0.4, -0.5, 0.35, 0.46, 0.6, L ? '' : 'y-', 2);
  for (const s of [-1, 1]) { if (L === 0) ribbon(g, [[s * 0.3, 0.42, -0.5], [s * 0.3, 0.62, -1.3]], 0.06, { side: [1, 0, 0] }); else beam(g, [s * 0.3, 0.41, 0.55], [s * 0.3, 0.62, -1.3], 0.05, 0.05, { caps: L === 2 }); }
  if (L === 0) return;
  for (const s of [-1, 1]) { rail(g, L, s * 0.33, -0.48, 0.58, 0.46, 0.7, 2); beam(g, [s * 0.28, 0.4, 0.5], [s * 0.28, 0.006, 0.56], 0.045, 0.045, { caps: false }); }
  plank(g, -0.31, 0.46, 0.57, 0.31, 0.68, 0.6, 'y-x+x-');
  pipe(g, [[-0.5, 0.32, 0], [0.5, 0.32, 0]], 0.028, { segs: pk(L, 4, 4, 8), wood: true, cap: 0 });
  if (L === 2) for (const s of [-1, 1]) plank(g, s * 0.3 - 0.03, 0.32, -0.06, s * 0.3 + 0.03, 0.4, 0.06, 'y+y-');
});
