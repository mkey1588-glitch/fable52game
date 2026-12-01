// Tools 4: carrying (hand-barrow, shoulder yoke, yoke with two buckets, the porter's pole).
import { M } from '../core/mats.js';
import { category, assemble, PROPS } from './reg.js';
import { pk } from './lib.js';
import { pipe, plank } from './solid.js';
import { ribbon } from './flat.js';
import { ASH_WOOD, GRIP } from './t_smith.js';

const def = category('tools');
const rope = (g, pts, L, r = 0.006) => { g.set(M.ROPE, 0x9a8460).ao(1); if (L === 0) ribbon(g, pts, r * 3, { side: [0, 0, 1] }); else pipe(g, pts, r, { segs: pk(L, 3, 3, 5), cap: 0 }); };

// Hand-barrow (ferculum): a slatted platform between two poles, carried by two or four - there are no wheelbarrows.
def('carry_frame', { grip: [[-1.0, 0.3, 0.3, 1, 0, 0], [-1.0, 0.3, -0.3, 1, 0, 0], [1.0, 0.3, 0.3, 1, 0, 0], [1.0, 0.3, -0.3, 1, 0, 0]], carry: 'pole', mass: 14, at: { top: 0.34 } }, (g, o, L) => {
  g.set(M.WOOD, ASH_WOOD).ao(1);
  for (const s of [-1, 1]) { if (L === 0) plank(g, -1.15, 0.27, s * 0.3 - 0.025, 1.15, 0.32, s * 0.3 + 0.025, 'y-x+x-'); else pipe(g, [[-1.15, 0.295, s * 0.3], [1.15, 0.295, s * 0.3]], 0.026, { segs: pk(L, 4, 5, 8), wood: true, col: (t) => (t < 0.2 || t > 0.8 ? GRIP : ASH_WOOD) }); }
  g.hex(0x9a7a52);
  if (L === 0) { plank(g, -0.55, 0.32, -0.33, 0.55, 0.34, 0.33, 'y-x+x-z+z-'); for (const sx of [-1, 1]) ribbon(g, [[sx * 0.5, 0, 0], [sx * 0.5, 0.27, 0]], 0.6, { side: [0, 0, 1] }); return; }
  const n = pk(L, 0, 5, 9); for (let i = 0; i < n; i++) { const x = -0.5 + i / (n - 1); plank(g, x - 0.045, 0.32, -0.34, x + 0.045, 0.34, 0.34, 'y-', 2); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) plank(g, sx * 0.5 - 0.025, 0, sz * 0.3 - 0.025, sx * 0.5 + 0.025, 0.27, sz * 0.3 + 0.025, 'y+y-');
});

// Shoulder yoke: a bar hollowed for the neck, a notch at each end for the sling.
def('yoke', { grip: [[0, 0.03, 0, 1, 0, 0]], carry: 'shoulder', mass: 2.5 }, (g, o, L) => {
  g.set(M.WOOD, ASH_WOOD).ao(1);
  const p = [[-0.68, 0.014, 0], [-0.4, 0.021, 0], [-0.14, 0.031, 0.03], [0, 0.021, 0.05], [0.14, 0.031, 0.03], [0.4, 0.021, 0], [0.68, 0.014, 0]];
  if (L === 0) ribbon(g, [p[0], p[3], p[6]], 0.05, { side: [0, 0, 1] });
  else pipe(g, p, [0.018, 0.024, 0.03, 0.026, 0.03, 0.024, 0.018], { segs: pk(L, 4, 4, 8), sub: pk(L, 1, 1, 3), ell: [1.3, 0.75], wood: true, col: (t) => (Math.abs(t - 0.5) < 0.14 ? GRIP : ASH_WOOD) });
});

// A bucket in its rope sling, as it hangs from a yoke: the sling's eye is 0.72 m above the bucket's foot.
def('yoke_load', { grip: [[0, 0.72, 0, 0, 0, 1]], carry: 'yoke', mass: 11, at: { hang: [0, 0.72, 0] } }, (g, o, L) => {
  PROPS[o.variant === 'bronze' ? 'bucket_bronze' : 'bucket_wood'](g, { ...o, lod: L, variant: undefined, lite: L < 2 });
  const top = o.variant === 'bronze' ? 0.36 : 0.45; rope(g, [[0, top, 0], [0, 0.72, 0]], L);
});

// Yoke with two buckets, drawn as carried (lift it so that the bar lies on the bearer's shoulder: at.shoulder).
// Parts: yoke, loadL, loadR (each swings about its end of the bar). fill: water ...
def('yoke_buckets', { grip: [[-0.25, 0.75, 0, 1, 0, 0], [0.25, 0.75, 0, 1, 0, 0]], carry: 'yoke', mass: 26, at: { shoulder: [0, 0.75, 0.05] },
  parts: { yoke: { prop: 'yoke', at: [0, 0.725, 0] }, loadL: { prop: 'yoke_load', at: [-0.66, 0, 0], pivot: [-0.66, 0.74, 0], axis: [0, 0, 1] }, loadR: { prop: 'yoke_load', at: [0.66, 0, 0], pivot: [0.66, 0.74, 0], axis: [0, 0, 1] } } },
(g, o) => assemble(g, 'yoke_buckets', o));

// Porter's pole (phalanga) with its sling: two men carry a jar or a bale between them on their shoulders.
def('carry_pole', { grip: [[-0.9, 0.03, 0, 1, 0, 0], [0.9, 0.03, 0, 1, 0, 0]], carry: 'pole', mass: 5, at: { hang: [0, 0.03, 0] } }, (g, o, L) => {
  g.set(M.WOOD, ASH_WOOD).ao(1);
  if (L === 0) ribbon(g, [[-1.1, 0.03, 0], [1.1, 0.03, 0]], 0.06, { side: [0, 0, 1] });
  else pipe(g, [[-1.1, 0.03, 0], [0, 0.03, 0], [1.1, 0.03, 0]], [0.024, 0.03, 0.024], { segs: pk(L, 4, 5, 8), wood: true, col: (t) => (Math.abs(t - 0.5) > 0.3 ? GRIP : ASH_WOOD) });
  rope(g, [[-0.12, 0.062, 0], [-0.118, 0.03, 0.04], [-0.09, 0.006, 0.06], [0.09, 0.006, 0.06], [0.118, 0.03, 0.04], [0.12, 0.062, 0]], L);
});
