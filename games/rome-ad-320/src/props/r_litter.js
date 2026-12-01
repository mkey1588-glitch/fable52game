// Transport 3: carried on men's shoulders (closed litter, open litter, sedan chair). The front is +z.
import { M, C } from '../core/mats.js';
import { category } from './reg.js';
import { pk, shade, surf } from './lib.js';
import { pipe, plank } from './solid.js';
import { ribbon } from './flat.js';
import { cushion } from './u_seat.js';

const def = category('transport');
const WOOD = 0x6b4a30;
// the two carrying poles along z at x = +-x0, height y, half length h; bright where the bearers' hands and shoulders go
function poles(g, L, x0, y, h) {
  g.set(M.WOOD, 0x9a7a52).ao(1);
  for (const s of [-1, 1]) { if (L === 0) ribbon(g, [[s * x0, y, -h], [s * x0, y, h]], 0.07, { side: [1, 0, 0] }); else pipe(g, [[s * x0, y, -h], [s * x0, y, 0], [s * x0, y, h]], 0.032, { segs: pk(L, 4, 5, 8), wood: true, col: (t) => (t < 0.18 || t > 0.82 ? 0x6f5536 : 0x9a7a52) }); }
}
// two leg boards across (lod 0 only), at z = +-z0 under a body whose underside is at y
const legs0 = (g, w, y, z0) => { for (const s of [-1, 1]) g.quad([-w, 0, s * z0], [w, 0, s * z0], [w, y, s * z0], [-w, y, s * z0]); };
// a hanging curtain between (x, z0) and (x, z1), from y1 down to y0, gathered at `open` (0 closed .. 1 drawn back)
function curtain(g, L, x, z0, z1, y0, y1, hex, open = 0) {
  g.set(M.CLOTH, hex).ao(0.95); const nu = pk(L, 1, 6, 14), nv = pk(L, 1, 2, 4), w = (z1 - z0) * (1 - 0.75 * open);
  surf(g, nu, nv, (u, v) => [x + (L ? Math.sin(u * 22) * 0.018 * (0.4 + v) : 0), y1 - (y1 - y0) * v, z0 + u * w], { uv: (u, v) => [u * (z1 - z0), v * (y1 - y0)] });
}

// Closed litter (lectica): a couch under a roof, curtained, borne on two poles by six or eight men.
// tint: the curtains; variant: 'open' (curtains drawn back)
def('litter', { grip: [[0.45, 0.6, 1.75, 0, 0, 1], [-0.45, 0.6, 1.75, 0, 0, 1], [0.45, 0.6, -1.75, 0, 0, 1], [-0.45, 0.6, -1.75, 0, 0, 1]], carry: 'pole', mass: 95, at: { seat: [0, 0.52, -0.1] } }, (g, o, L) => {
  const cur = o.tint ?? 0x7a2a30; g.set(M.PAINTWOOD, WOOD).ao(1);
  plank(g, -0.4, 0.25, -0.95, 0.4, 0.45, 0.95, L ? '' : 'y-', 2);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { if (L === 0) continue; plank(g, sx * 0.37 - 0.03, 0, sz * 0.9 - 0.03, sx * 0.37 + 0.03, 0.25, sz * 0.9 + 0.03, 'y+y-', 1); pipe(g, [[sx * 0.38, 0.45, sz * 0.92], [sx * 0.38, 1.3, sz * 0.92]], 0.018, { segs: pk(L, 4, 4, 8), cap: 0, wood: true }); }
  surf(g, pk(L, 2, 4, 8), 1, (u, v) => [-0.44 + u * 0.88, 1.3 + Math.sin(u * Math.PI) * 0.12, -1.0 + v * 2.0], { flip: true });      // roof, arched across
  if (L === 0) { g.set(M.CLOTH, cur).box(-0.4, 0.45, -0.95, 0.4, 1.3, 0.95, 'y-y+'); g.set(M.PAINTWOOD, WOOD); legs0(g, 0.38, 0.25, 0.9); poles(g, L, 0.45, 0.6, 1.9); return; }
  g.ao(0.6); surf(g, pk(L, 2, 4, 8), 1, (u, v) => [-0.44 + u * 0.88, 1.29 + Math.sin(u * Math.PI) * 0.12, -1.0 + v * 2.0]);
  g.set(M.STRIPED, 0xd8ccb2).ao(0.9); cushion(g, [0, 0.5, 0], 0.37, 0.05, 0.9, L, 0.4);
  g.set(M.CLOTH, shade(cur, 1.2)); g.push().translate(0, 0.6, -0.72).rotX(0.4); cushion(g, [0, 0, 0], 0.3, 0.07, 0.12, L, 0.6); g.pop();
  const op = o.variant === 'open' ? 1 : 0.12;
  g.flex(0.25); for (const s of [-1, 1]) { curtain(g, L, s * 0.41, -0.93, 0, 0.42, 1.3, cur, op); curtain(g, L, s * 0.41, 0.93, 0, 0.42, 1.3, cur, op); } g.flex(0);
  if (L === 2) { g.set(M.BRONZE, C.bronze).ao(0.7); for (const s of [-1, 1]) for (const z of [-0.6, 0.6]) g.box(s * 0.43 - 0.02, 0.55, z - 0.03, s * 0.43 + 0.05, 0.65, z + 0.03); }
  poles(g, L, 0.45, 0.6, 1.9);
});

// Open litter: a couch on poles, for the sick, for a bride, for the image of a god in procession.
def('litter_open', { grip: [[0.42, 0.5, 1.6, 0, 0, 1], [-0.42, 0.5, 1.6, 0, 0, 1], [0.42, 0.5, -1.6, 0, 0, 1], [-0.42, 0.5, -1.6, 0, 0, 1]], carry: 'pole', mass: 45, at: { seat: [0, 0.5, 0], top: 0.5 } }, (g, o, L) => {
  g.set(M.WOOD, WOOD).ao(1); plank(g, -0.36, 0.3, -0.9, 0.36, 0.42, 0.9, L ? '' : 'y-', 2);
  if (L > 0) for (const sx of [-1, 1]) for (const sz of [-1, 1]) plank(g, sx * 0.33 - 0.03, 0, sz * 0.85 - 0.03, sx * 0.33 + 0.03, 0.3, sz * 0.85 + 0.03, 'y+y-', 1);
  if (L > 0) plank(g, -0.36, 0.42, -0.9, 0.36, 0.72, -0.87, 'y-');
  if (L === 0) legs0(g, 0.34, 0.3, 0.85);
  g.set(M.STRIPED, o.tint ?? 0x8a3b2c); if (L === 0) g.box(-0.34, 0.42, -0.86, 0.34, 0.5, 0.88, 'y-'); else cushion(g, [0, 0.47, 0.01], 0.34, 0.05, 0.86, L, 0.4);
  poles(g, L, 0.42, 0.5, 1.75);
});

// Sedan chair (sella gestatoria): a seat with sides and back, carried by two or four. variant: 'covered'
def('sedan_chair', { grip: [[0.36, 0.62, 1.2, 0, 0, 1], [-0.36, 0.62, 1.2, 0, 0, 1], [0.36, 0.62, -1.2, 0, 0, 1], [-0.36, 0.62, -1.2, 0, 0, 1]], carry: 'pole', mass: 38, at: { seat: [0, 0.6, 0] } }, (g, o, L) => {
  g.set(M.PAINTWOOD, o.tint ?? 0x6a2f28).ao(1);
  plank(g, -0.3, 0.25, -0.32, 0.3, 0.55, 0.32, L ? '' : 'y-', 1);
  plank(g, -0.3, 0.55, -0.32, 0.3, 1.25, -0.29, L ? 'y-' : 'y-x+x-', 1);
  if (L === 0) legs0(g, 0.28, 0.25, 0.28); else for (const s of [-1, 1]) plank(g, s * 0.285 - 0.015, 0.55, -0.29, s * 0.285 + 0.015, 0.85, 0.3, 'y-', 2);
  if (L > 0) { for (const sx of [-1, 1]) for (const sz of [-1, 1]) plank(g, sx * 0.27 - 0.025, 0, sz * 0.28 - 0.025, sx * 0.27 + 0.025, 0.25, sz * 0.28 + 0.025, 'y+y-', 1); plank(g, -0.25, 0.14, 0.32, 0.25, 0.17, 0.52, ''); g.set(M.STRIPED, 0xd8ccb2); cushion(g, [0, 0.585, 0.01], 0.26, 0.04, 0.28, L, 0.5); }
  if (o.variant === 'covered' && L > 0) { g.set(M.PAINTWOOD, o.tint ?? 0x6a2f28); for (const s of [-1, 1]) pipe(g, [[s * 0.28, 0.85, 0.28], [s * 0.28, 1.5, 0.28]], 0.015, { segs: pk(L, 4, 4, 8), cap: 0 }); plank(g, -0.32, 1.5, -0.34, 0.32, 1.53, 0.34); pipe(g, [[-0.28, 1.25, -0.305], [-0.28, 1.5, -0.305]], 0.015, { segs: 4, cap: 0 }); pipe(g, [[0.28, 1.25, -0.305], [0.28, 1.5, -0.305]], 0.015, { segs: 4, cap: 0 }); }
  poles(g, L, 0.36, 0.62, 1.35);
});
