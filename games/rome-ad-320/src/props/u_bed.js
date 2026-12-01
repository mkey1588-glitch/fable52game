// Furniture 3: dining couch, bed and cradle.
import { M, C } from '../core/mats.js';
import { category } from './reg.js';
import { pk, shade, surf } from './lib.js';
import { plank, pipe } from './solid.js';
import { ribbon } from './flat.js';
import { leg, cushion, WALNUT, BEECH } from './u_seat.js';

const def = category('furniture');
// frame of a couch or bed: rails at height h on four turned legs; w x d overall
function frame(g, L, w, d, h, hex, r = 0.035) {
  g.set(M.WOOD, hex).ao(1);
  if (L === 0) { plank(g, -w / 2, 0.14, -d / 2, w / 2, h, d / 2, 'y-'); for (const s of [-1, 1]) ribbon(g, [[s * (w / 2 - 0.05), 0, 0], [s * (w / 2 - 0.05), 0.14, 0]], d, { side: [0, 0, 1], wf: () => 1 }); return; }
  for (const sz of [-1, 1]) plank(g, -w / 2, h - 0.09, sz * (d / 2 - 0.03) - 0.03, w / 2, h, sz * (d / 2 - 0.03) + 0.03);
  for (const sx of [-1, 1]) plank(g, sx * (w / 2 - 0.03) - 0.03, h - 0.09, -d / 2 + 0.06, sx * (w / 2 - 0.03) + 0.03, h, d / 2 - 0.06, 'z+z-', 2);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) leg(g, sx * (w / 2 - 0.06), sz * (d / 2 - 0.06), h - 0.09, r, L);
  g.set(M.ROPE, 0x9a8460).ao(0.7); g.quad([-w / 2 + 0.06, h - 0.03, d / 2 - 0.06], [w / 2 - 0.06, h - 0.03, d / 2 - 0.06], [w / 2 - 0.06, h - 0.03, -d / 2 + 0.06], [-w / 2 + 0.06, h - 0.03, -d / 2 + 0.06]);   // webbing
}
// a board with a curved top standing on the frame (head rest or back): from (x0, z0) to (x1, z1), rising to `top`
function board(g, L, a, b, y0, top, hex, t = 0.03) {
  g.set(M.WOOD, hex).ao(1); const n = pk(L, 1, 3, 6), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = dz / l * t / 2, nz = -dx / l * t / 2;
  for (const s of L ? [1, -1] : [1]) surf(g, n, 1, (u, v) => [a[0] + dx * u + nx * s, y0 + (top(u) - y0) * v, a[1] + dz * u + nz * s], { flip: s < 0, swap: false });
  if (L > 0) ribbon(g, Array.from({ length: n + 1 }, (_, i) => [a[0] + dx * i / n, top(i / n), a[1] + dz * i / n]), t, { side: [nx, 0, nz] });
}

// Dining couch (lectus) with a raised head rest, mattress and bolster. tint: the covers
def('couch', { grip: [[1.05, 0.4, 0, 0, 0, 1], [-1.05, 0.4, 0, 0, 0, 1]], carry: 'two', mass: 45, at: { seat: [0, 0.56, 0], top: 0.56 } }, (g, o, L) => {
  const hex = o.variant === 'plain' ? BEECH : WALNUT, cov = o.tint ?? 0x8a3b2c;
  frame(g, L, 2.1, 0.8, 0.45, hex);
  board(g, L, [-1.02, -0.36], [-1.02, 0.36], 0.45, (u) => 0.78 + 0.08 * Math.sin(u * Math.PI), hex);
  if (L > 0) board(g, L, [1.02, 0.36], [1.02, -0.36], 0.45, (u) => 0.56 + 0.04 * Math.sin(u * Math.PI), hex);
  g.set(M.STRIPED, cov).ao(1); if (L === 0) g.box(-0.96, 0.45, -0.36, 1, 0.57, 0.36, 'y-'); else cushion(g, [0.02, 0.51, 0], 0.98, 0.065, 0.36, L, 0.35);
  if (L > 0) { g.set(M.CLOTH, shade(cov, 1.25)); g.push().translate(-0.82, 0.6, 0).rotZ(-0.35); cushion(g, [0, 0, 0], 0.1, 0.075, 0.32, L, 0.6); g.pop(); }
  if (L === 2) { g.set(M.BRONZE, C.bronze).ao(0.7); for (const sz of [-1, 1]) for (const sx of [-1, 1]) g.box(sx * 0.99 - 0.035, 0.36, sz * 0.4 - 0.002, sx * 0.99 + 0.035, 0.45, sz * 0.4 + 0.002); }
});

// Bed (lectus cubicularis): boards on three sides, a mattress, a blanket and a pillow. tint: the blanket
def('bed', { grip: [[1.0, 0.4, 0, 0, 0, 1], [-1.0, 0.4, 0, 0, 0, 1]], carry: 'two', mass: 55, at: { seat: [0, 0.6, 0.1], top: 0.6 } }, (g, o, L) => {
  const hex = o.variant === 'plain' ? BEECH : WALNUT, cov = o.tint ?? 0x45607a;
  frame(g, L, 2.0, 0.95, 0.48, hex);
  board(g, L, [-0.97, -0.44], [-0.97, 0.44], 0.48, (u) => 0.95 + 0.06 * Math.sin(u * Math.PI), hex);
  board(g, L, [0.97, -0.44], [-0.97, -0.44], 0.48, (u) => 0.82 + 0.13 * u * u, hex);
  if (L > 0) board(g, L, [0.97, 0.44], [0.97, -0.44], 0.48, (u) => 0.7, hex);
  g.set(M.STRIPED, 0xd8ccb2).ao(1); if (L === 0) { g.hex(cov).box(-0.93, 0.48, -0.41, 0.93, 0.61, 0.43, 'y-'); } else cushion(g, [0, 0.545, 0.01], 0.93, 0.065, 0.42, L, 0.35);
  if (L > 0) {
    g.set(M.CLOTH, cov); surf(g, pk(L, 2, 6, 10), pk(L, 2, 4, 8), (u, v) => { const x = -0.35 + u * 1.28, z = -0.43 + v * 0.94, e = Math.max(0, v - 0.92) * 12; return [x, 0.634 - e * e * 0.12 + 0.008 * Math.sin(x * 9 + z * 5) - 0.012 * (u < 0.06 ? 1 - u / 0.06 : 0), z + e * 0.01]; });
    g.set(M.CLOTH, 0xe6dcc3); g.push().translate(-0.72, 0.64, 0); cushion(g, [0, 0, 0], 0.14, 0.055, 0.3, L, 0.6); g.pop();
  }
});

// Cradle on rockers, with a strap across to hold the child in.
def('cradle', { grip: [[0.45, 0.36, 0, 0, 0, 1], [-0.45, 0.36, 0, 0, 0, 1]], carry: 'two', mass: 9, at: { top: 0.3 } }, (g, o, L) => {
  const hex = o.tint ?? BEECH; g.set(M.WOOD, hex).ao(1);
  for (const s of [-1, 1]) {                                                   // rockers: arcs under each end
    const n = pk(L, 2, 4, 8), p = Array.from({ length: n + 1 }, (_, i) => { const t = (i / n - 0.5) * 2; return [s * 0.33, 0.025 + t * t * 0.075, t * 0.3]; });
    if (L === 0) ribbon(g, p, 0.05, { side: [0, 1, 0] }); else pipe(g, p, 0.022, { segs: pk(L, 3, 4, 6), ell: [0.6, 1.3], up: [0, 1, 0], wood: true });
  }
  if (L === 0) { plank(g, -0.42, 0.1, -0.2, 0.42, 0.36, 0.2, 'y+'); return; }
  plank(g, -0.42, 0.11, -0.2, 0.42, 0.13, 0.2);
  for (const s of [-1, 1]) plank(g, s * 0.41 - 0.012, 0.1, -0.2, s * 0.41 + 0.012, 0.4 + (s < 0 ? 0.08 : 0), 0.2, 'y-', 2);
  if (L > 0) for (const s of [-1, 1]) { plank(g, -0.4, 0.3, s * 0.195 - 0.01, 0.4, 0.34, s * 0.195 + 0.01, 'x+x-'); for (let i = 0; i < pk(L, 0, 4, 7); i++) { const x = -0.33 + i * 0.66 / (pk(L, 0, 4, 7) - 1); pipe(g, [[x, 0.13, s * 0.195], [x, 0.3, s * 0.195]], 0.009, { segs: pk(L, 3, 3, 5), cap: 0, wood: true }); } }
  g.set(M.CLOTH, 0xe2d9c4).ao(0.9); if (L > 0) cushion(g, [0, 0.17, 0], 0.38, 0.04, 0.17, L, 0.5);
  if (L > 0) { g.set(M.CLOTH, 0x8a3b2c); ribbon(g, [[0.05, 0.33, -0.2], [0.05, 0.25, 0], [0.05, 0.33, 0.2]], 0.05, { side: [1, 0, 0], sub: pk(L, 1, 1, 3) }); }
});
