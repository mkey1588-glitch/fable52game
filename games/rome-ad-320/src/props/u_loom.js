// Furniture 5: the upright loom, and a house door with its two leaves.
import { M, C } from '../core/mats.js';
import { category, assemble } from './reg.js';
import { pk, shade, mirrorX } from './lib.js';
import { plank, pipe, ball } from './solid.js';
import { ribbon } from './flat.js';
import { BEECH } from './u_seat.js';

const def = category('furniture');

// Upright two-beam loom with work in progress: warp stretched between the beams, cloth growing from the bottom.
// variant: 'weights' (the older warp-weighted loom: cloth at the top, clay weights below); tint: the weft
def('loom', { grip: [[0.66, 1.0, 0, 0, 1, 0], [-0.66, 1.0, 0, 0, 1, 0]], carry: 'cart', mass: 40, at: { work: [0, 1.0, 0.45] } }, (g, o, L) => {
  const hex = BEECH, wt = o.variant === 'weights', weft = o.tint ?? 0x8a3b2c, y0 = wt ? 0.35 : 0.38, y1 = 1.82, fell = wt ? 1.25 : 0.95;
  g.set(M.WOOD, hex).ao(1);
  for (const s of [-1, 1]) { plank(g, s * 0.66 - 0.04, 0, -0.04, s * 0.66 + 0.04, 1.95, 0.04, L ? 'y-' : 'y-y+', 1); if (L > 0) plank(g, s * 0.66 - 0.045, 0, -0.32, s * 0.66 + 0.045, 0.07, 0.32, 'y-', 2); }
  const bar = (y, r, z = 0) => pipe(g, [[-0.72, y, z], [0.72, y, z]], r, { segs: pk(L, 3, 6, 10), wood: true, cap: L ? 3 : 0 });
  bar(y1, 0.04); if (!wt) bar(y0, 0.045);
  if (L > 0) { bar(1.32, 0.014, 0.05); bar(1.12, 0.012, 0.06); }                                       // shed rod and heddle rod
  // warp: single threads at 2, bands at 1, one sheet at 0
  g.set(M.CLOTH, 0xe2d9c4).ao(1);
  const a = wt ? y0 : fell, b = wt ? fell : y1, n = pk(L, 1, 8, 30);
  for (let i = 0; i < n; i++) { const x = n === 1 ? 0 : -0.54 + i * 1.08 / (n - 1), zz = (i % 2 ? 0.012 : -0.012) * (L ? 1 : 0); ribbon(g, [[x, a, 0.002], [x, 1.2, zz + 0.002], [x, b, 0.002]], n === 1 ? 1.1 : pk(L, 0, 0.06, 0.008), { side: [1, 0, 0] }); }
  g.set(M.CLOTH, weft); const c0 = wt ? fell : y0, c1 = wt ? y1 : fell;
  g.quad([-0.56, c0, 0.006], [0.56, c0, 0.006], [0.56, c1, 0.006], [-0.56, c1, 0.006]);
  if (L > 0) { g.hex(shade(weft, 1.3)); for (const y of [c0 + 0.08, c0 + 0.14]) g.quad([-0.56, y, 0.008], [0.56, y, 0.008], [0.56, y + 0.025, 0.008], [-0.56, y + 0.025, 0.008]); }
  if (wt && L > 0) { g.set(M.POTTERY, 0xb5673f); for (let i = 0; i < pk(L, 0, 6, 12); i++) { const x = -0.5 + i / (pk(L, 0, 6, 12) - 1); ball(g, [x, 0.3, (i % 2 ? 0.03 : -0.03)], 0.035, 0.05, 0.03, { segs: pk(L, 4, 4, 6), rings: pk(L, 2, 2, 4) }); } }
});

// House door: timber frame, two panelled leaves turning on pivots, bronze studs and rings. Parts: frame, leafL, leafR.
def('door', { grip: [[-0.08, 1.05, 0.06, 0, 1, 0], [0.08, 1.05, 0.06, 0, 1, 0]], carry: 'cart', mass: 120,
  parts: { frame: { prop: 'door_frame', at: [0, 0, 0] }, leafL: { prop: 'door_leaf', at: [-0.56, 0.02, 0], pivot: [-0.56, 0.02, 0], axis: [0, 1, 0] },
    leafR: { prop: 'door_leaf', at: [0.56, 0.02, 0], pivot: [0.56, 0.02, 0], axis: [0, 1, 0], opts: { variant: 'right' } } } }, (g, o) => assemble(g, 'door', o));
def('door_frame', { carry: 'cart', mass: 50 }, (g, o, L) => {
  g.set(M.WOOD, o.tint ?? 0x5c4632).ao(1);
  for (const s of [-1, 1]) plank(g, s * 0.63 - 0.07, 0, -0.1, s * 0.63 + 0.07, 2.3, 0.1, L ? 'y-y+' : 'y-y+z-', 1);
  plank(g, -0.76, 2.3, -0.11, 0.76, 2.46, 0.11, L ? '' : 'y-z-'); if (L > 0) plank(g, -0.56, 0, -0.1, 0.56, 0.02, 0.1, 'x+x-y-');
});
def('door_leaf', { grip: [[0.48, 1.03, 0.06, 0, 1, 0]], carry: 'two', mass: 35 }, (g, o, L) => {         // pivot edge at x = 0; variant: 'right' mirrors it
  if (o.variant === 'right') return mirrorX(g, () => leaf(g, o, L)); leaf(g, o, L);
});
function leaf(g, o, L) {
  const hex = o.tint ?? 0x6a4a34, w = 0.555, h = 2.27, t = 0.05; g.set(M.PAINTWOOD, hex).ao(1);
  if (L === 0) { g.quad([0, 0, 0], [w, 0, 0], [w, h, 0], [0, h, 0]); return; }
  g.hex(shade(hex, 0.9)); plank(g, 0.09, 0.1, -0.012, w - 0.09, h - 0.1, 0.012, 'x+x-y+y-', 1); g.hex(hex);
  for (const x of [0, w - 0.09]) plank(g, x, 0, -t / 2, x + 0.09, h, t / 2, '', 1);
  for (const y of [0, 0.72, 1.45, h - 0.1]) plank(g, 0.09, y, -t / 2, w - 0.09, y + 0.1, t / 2, 'x+x-');
  g.set(M.BRONZE, C.bronze).ao(0.5);
  if (L === 2) for (const y of [0.05, 0.77, 1.5, h - 0.05]) for (const x of [0.045, w / 2, w - 0.045]) ball(g, [x, y, t / 2], 0.016, 0.016, 0.012, { segs: 6, rings: 3 });
  g.ao(0.95).push().translate(w - 0.045, 1.0, t / 2 + 0.012); if (L === 2) { const n = 14, p = Array.from({ length: n + 1 }, (_, k) => [Math.sin(k / n * 6.2832) * 0.04, Math.cos(k / n * 6.2832) * 0.04 - 0.02, 0]); pipe(g, p, 0.006, { segs: pk(L, 3, 3, 5), cap: 0 }); } g.pop();
  g.ao(0.6).box(w - 0.06, 1.01, t / 2, w - 0.03, 1.05, t / 2 + 0.014, 'z-');
}
