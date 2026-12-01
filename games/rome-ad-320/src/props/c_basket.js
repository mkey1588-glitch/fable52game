// Containers 1: basketry (market basket, tray, tall harvest basket, handled basket, lidded cista, pannier).
import { M } from '../core/mats.js';
import { category } from './reg.js';
import { pk, shade } from './lib.js';
import { vessel, pot } from './turn.js';
import { pipe, torus } from './solid.js';
import { ribbon } from './flat.js';
import { contents } from './v_table.js';

const def = category('containers');
const WITHY = 0xa88a58, RUSH = 0xb9a468, DARKW = 0x8a6a40;
// woven body: profile, wall, colour, o.sz for an oval; a coiled rim and stout bands at lod >= 1
export function woven(g, o, L, prof, hex, wall = 0.008, extra = {}) {
  g.set(M.WICKER, hex).ao(1);
  const v = vessel(g, prof, L, { wall, i0: 1, inTint: shade(hex, 0.75), inAo: 0.55, segs: [6, 12, 20], sub: 1, ...extra });
  if (L > 0) {
    const top = prof[prof.length - 1], sz = extra.sz || 1; g.hex(shade(hex, 0.86));
    g.push().translate(0, top[1], 0); torus(g, top[0] - wall * 0.3, wall * 0.95, { rz: (top[0] - wall * 0.3) * sz, segs: pk(L, 6, 12, 20), tsegs: pk(L, 3, 4, 6) }); g.pop();
    if (L === 2) for (const f of extra.bands || [0.35]) { const k = Math.floor(f * (prof.length - 1)), a = prof[k], b = prof[Math.min(prof.length - 1, k + 1)], r = (a[0] + b[0]) / 2; g.push().translate(0, (a[1] + b[1]) / 2, 0); torus(g, r, wall * 0.45, { rz: r * sz, segs: 20, tsegs: 4 }); g.pop(); }
  }
  g.hex(hex); return v;
}
// loop handle of twisted withies between two points of the rim, rising h
export function loop(g, a, b, h, L, r = 0.007, out = [0, 0, 0]) {
  const n = pk(L, 2, 4, 8), p = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = Math.sin(Math.PI * t); return [a[0] + (b[0] - a[0]) * t + out[0] * s, a[1] + (b[1] - a[1]) * t + h * s, a[2] + (b[2] - a[2]) * t + out[2] * s]; });
  if (L === 0) return ribbon(g, p, r * 2.5, { side: [b[2] - a[2] || 1, 0, -(b[0] - a[0])] });
  return pipe(g, p, r, { segs: pk(L, 3, 4, 6), cap: 0 });
}

// Round market basket. variant: 'small' | 'large'; fill: apples, bread, greens, eggs, fish ...
def('basket', { grip: [[0.25, 0.22, 0, 0, 0, 1], [-0.25, 0.22, 0, 0, 0, 1]], carry: 'head', mass: 9, at: { top: 0.22 } }, (g, o, L) => {
  const k = o.variant === 'small' ? 0.62 : o.variant === 'large' ? 1.4 : 1, hex = o.tint ?? WITHY;
  const prof = [[0, 0], [0.165, 0, 1], [0.185, 0.03], [0.225, 0.13], [0.25, 0.22]];
  g.push().scale(k);
  const v = woven(g, o, L, prof, hex);
  if (L > 0) for (const s of [-1, 1]) loop(g, [s * 0.252, 0.215, -0.06], [s * 0.252, 0.215, 0.06], 0.035, L, 0.006, [s * 0.03, 0, 0]);
  contents(g, o, L, v, prof, 0.008, 'apples', 0.82, 0.4);
  g.pop();
});

// Flat tray basket (canistrum), carried on the head with bread or cakes, and to the altar with offerings.
def('basket_flat', { grip: [[0.3, 0.06, 0, 0, 0, 1], [-0.3, 0.06, 0, 0, 0, 1]], carry: 'head', mass: 5, at: { top: 0.07 } }, (g, o, L) => {
  const prof = [[0, 0], [0.24, 0, 1], [0.27, 0.02], [0.295, 0.07]];
  const v = woven(g, o, L, prof, o.tint ?? RUSH, 0.007, { bands: [] });
  contents(g, o, L, v, prof, 0.007, 'bread', 0.5, 0.22);
});

// Tall harvest basket (corbis), carried on the shoulder or the back: grapes, olives, rubble, earth.
def('basket_tall', { grip: [[0.23, 0.5, 0, 0, 0, 1], [-0.23, 0.5, 0, 0, 0, 1]], carry: 'back', mass: 22, at: { top: 0.5 } }, (g, o, L) => {
  const prof = [[0, 0], [0.12, 0, 1], [0.135, 0.03], [0.19, 0.28], [0.235, 0.5]];
  const v = woven(g, o, L, prof, o.tint ?? DARKW, 0.009, { bands: [0.3, 0.7] });
  contents(g, o, L, v, prof, 0.009, 'grapes', 0.9, 0.3);
});

// Oval basket with a hoop handle, for shopping. fill: eggs, greens, fish ...
def('basket_handle', { grip: [[0, 0.36, 0, 0, 0, 1]], carry: 'hand', mass: 4, at: { top: 0.16 } }, (g, o, L) => {
  const prof = [[0, 0], [0.15, 0, 1], [0.17, 0.03], [0.195, 0.16]];
  const v = woven(g, o, L, prof, o.tint ?? WITHY, 0.007, { sz: 0.72, keep: 5 });
  g.hex(shade(o.tint ?? WITHY, 0.8)); loop(g, [-0.193, 0.15, 0], [0.193, 0.15, 0], 0.21, L, 0.008);
  contents(g, o, L, v, prof, 0.007, 'eggs', 0.75, 0.3, 0.72);
});

// Lidded cylindrical basket (cista): clothes, wool, scrolls, the takings. variant: 'open'
def('basket_lidded', { grip: [[0.17, 0.2, 0, 0, 1, 0], [-0.17, 0.2, 0, 0, 1, 0]], carry: 'two', mass: 6, at: { top: 0.38 } }, (g, o, L) => {
  const hex = o.tint ?? RUSH, prof = [[0, 0], [0.16, 0, 1], [0.165, 0.02], [0.165, 0.3]];
  if (L === 0 && o.variant !== 'open') { g.set(M.WICKER, hex).ao(1); return pot(g, [[0, 0], [0.165, 0, 1], [0.165, 0.28], [0.176, 0.31, 1], [0.03, 0.365], [0, 0.394]], 0, { keep: 6 }); }
  const v = woven(g, o, L, prof, hex, 0.007, { bands: [0.5] });
  if (o.variant === 'open') return contents(g, o, L, v, prof, 0.007, 'wool', 0.85, 0.3);
  g.set(M.WICKER, shade(hex, 0.92)); pot(g, [[0.172, 0.27], [0.176, 0.31, 1], [0.1, 0.35], [0.03, 0.365], [0.022, 0.38], [0.034, 0.392, 1], [0, 0.394]], L, { segs: [6, 12, 20], keep: 4, sub: 1 });
});

// Pannier: the deep flattened basket that hangs either side of a pack saddle.
def('pannier', { grip: [[0.27, 0.55, 0, 0, 0, 1], [-0.27, 0.55, 0, 0, 0, 1]], carry: 'cart', mass: 30, at: { top: 0.56 } }, (g, o, L) => {
  const prof = [[0, 0], [0.19, 0, 1], [0.21, 0.04], [0.25, 0.3], [0.27, 0.56]];
  const v = woven(g, o, L, prof, o.tint ?? DARKW, 0.01, o.lite ? { sz: 0.68, segs: [6, 8, 20] } : { sz: 0.68, bands: [0.3, 0.6] });
  if (L > 0 && !o.lite) { g.set(M.ROPE, 0x9a8460); for (const s of [-1, 1]) loop(g, [s * 0.1, 0.55, -0.19], [s * 0.1, 0.55, 0.19], 0.02, L, 0.008, [0, 0, 0]); }
  contents(g, o, L, v, prof, 0.01, 'greens', 0.9, 0.3, 0.68);
});
