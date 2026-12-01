// Vessels 4: buckets and basin.
import { M, C } from '../core/mats.js';
import { category } from './reg.js';
import { pk, shade } from './lib.js';
import { vessel, turn } from './turn.js';
import { pipe } from './solid.js';
import { ribbon } from './flat.js';
import { contents } from './v_table.js';

const def = category('vessels');
// bail: an arc from (-r, y) over the top to (r, y), rising h; the middle is bright from the hand
export function bail(g, r, y, h, L, rr = 0.006) {
  const n = pk(L, 2, 6, 14), p = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * i / n; return [-Math.cos(a) * r, y + Math.sin(a) * h, 0]; });
  if (L === 0) return ribbon(g, p, rr * 3, { side: [0, 0, 1] });
  return pipe(g, p, rr, { segs: pk(L, 3, 4, 6), cap: 0, ao: (t) => 0.4 + 0.6 * Math.max(0, 1 - Math.abs(t - 0.5) * 6) });
}
// iron band round a turned body at height y (radius r)
export function hoop(g, r, y, w, L, t = 0.003) { return turn(g, [[r, y - w / 2], [r + t, y - w / 2 + t], [r + t, y + w / 2 - t], [r, y + w / 2]], { segs: pk(L, 6, 10, 20), crease: 0.2 }); }

// Wooden bucket of staves with iron hoops and bail. fill: water, mortar ...
def('bucket_wood', { grip: [[0, 0.45, 0, 1, 0, 0]], carry: 'hand', mass: 11, at: { hang: [0, 0.45, 0] } }, (g, o, L) => {
  const hex = o.tint ?? 0x8a6a48, prof = [[0, 0.012], [0.105, 0.012, 1], [0.113, 0, 1], [0.118, 0], [0.136, 0.27]];
  g.set(M.WOOD, hex).ao(1);
  if (L === 0 && o.lite) { turn(g, [[0.118, 0], [0.136, 0.27]], { segs: 6, wood: true, staves: 13 }); g.set(M.IRON, C.iron).ao(0.4); return bail(g, 0.138, 0.285, 0.165, 0); }
  const v = vessel(g, prof, L, { wall: 0.012, i0: 4, inTint: shade(hex, 0.7), inAo: 0.5, wood: true, staves: 13, keep: 4 });
  contents(g, o, L, v, prof, 0.012, 'water', 0.8);
  g.set(M.IRON, C.iron).ao(0.4);
  if (L > 0 && !o.lite) { hoop(g, 0.1215, 0.045, 0.022, L); hoop(g, 0.134, 0.225, 0.022, L); for (const s of [-1, 1]) g.box(s * 0.138 - 0.004, 0.2, -0.016, s * 0.138 + 0.004, 0.3, 0.016); }
  bail(g, 0.138, 0.285, 0.165, L);
});

// Bronze bucket (situla) with a swing handle: the well-off household's water pail, and the bath attendant's.
def('bucket_bronze', { grip: [[0, 0.36, 0, 1, 0, 0]], carry: 'hand', mass: 7, at: { hang: [0, 0.36, 0] } }, (g, o, L) => {
  const prof = [[0, 0.006], [0.05, 0.006, 1], [0.055, 0, 1], [0.062, 0, 1], [0.085, 0.02], [0.108, 0.075], [0.112, 0.14], [0.1, 0.19], [0.104, 0.208], [0.114, 0.218]];
  g.set(M.BRONZE, C.bronze).ao(0.55);
  const v = vessel(g, prof, L, { wall: 0.003, i0: 4, inAo: 0.45, ao: (y) => 0.5 + (y > 0.2 ? 0.35 : 0) });
  contents(g, o, L, v, prof, 0.003, 'water', 0.8);
  if (L > 0) { g.ao(0.7); for (const s of [-1, 1]) g.box(s * 0.113 - 0.003, 0.2, -0.014, s * 0.113 + 0.003, 0.24, 0.014); }
  g.ao(0.5); bail(g, 0.113, 0.228, 0.135, L, 0.005);
});

// Bronze basin with a broad rim (pelvis): for washing hands, and the barber's bowl. fill: water
def('basin', { grip: [[0.2, 0.085, 0, 0, 0, 1], [-0.2, 0.085, 0, 0, 0, 1]], carry: 'two', mass: 2.4 }, (g, o, L) => {
  const prof = [[0, 0.005], [0.06, 0.005, 1], [0.064, 0, 1], [0.072, 0, 1], [0.13, 0.03], [0.172, 0.075], [0.178, 0.086], [0.205, 0.09]];
  g.set(M.BRONZE, C.bronze).ao(0.6);
  const v = vessel(g, prof, L, { wall: 0.003, i0: 4, inAo: 0.8, ao: (y) => (y > 0.08 ? 0.95 : 0.5) });
  contents(g, o, L, v, prof, 0.003, 'water', 0.6);
});
