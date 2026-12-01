// Vessels 2: pottery of the table and the kitchen shelf (jug, flagon, cup, beaker, bowl, platter, mortarium).
import { M } from '../core/mats.js';
import { category } from './reg.js';
import { pk, shade } from './lib.js';
import { vessel, innerR } from './turn.js';
import { pipe } from './solid.js';
import { ribbon } from './flat.js';
import { fillTop } from './fill.js';

const def = category('vessels');
export const ARS = 0xc4582e, BUFF = 0xd9c39a, COARSE = 0xb98a62;      // African red slip, pale table ware, kitchen ware

// ring foot: the first points of a profile; the body continues from [rf, 0]
export const foot = (rf, h = 0.006) => [[0, h], [rf - 0.009, h, 1], [rf - 0.006, 0, 1], [rf, 0, 1]];
// strap handle along a path; a flat band at lod 0
export function handle(g, pts, r, L, up = [1, 0, 0], ell = [0.7, 1.35]) {
  if (L === 0) return ribbon(g, [pts[0], pts[pts.length >> 1], pts[pts.length - 1]], r * 2.4, { side: up });
  return pipe(g, pts, r, { segs: pk(L, 0, 5, 8), sub: pk(L, 1, 2, 4), cap: 0, ell, up });
}
// contents up to `level` (0..1 of the inside height)
export function contents(g, o, L, v, outer, wall, dflt, level = 0.8, heap, sz = 1) {
  if (!o.fill) return;
  const y = v.floor + (v.rim[1] - v.floor) * level, r = innerR(outer, wall, y) * 0.99; fillTop(g, o.fill, r, y, L, { def: dflt, heap, seed: o.seed, rz: r * sz });
}
// a pottery vessel in one go: profile, wall, colour; returns what vessel() returns
export function ware(g, o, L, prof, hex, wall = 0.005, i0 = 4, extra = {}) {
  g.set(extra.mat ?? M.POTTERY, hex).ao(1);
  return vessel(g, prof, L, { wall, i0, inTint: shade(hex, 0.86), inAo: 0.6, ...extra });
}

// One-handled jug (urceus) of pale table ware. variant: 'coarse'
def('jug', { grip: [[0, 0.15, -0.09, 0, 1, 0]], mass: 1.6 }, (g, o, L) => {
  const hex = o.tint ?? (o.variant === 'coarse' ? COARSE : BUFF);
  const prof = [...foot(0.04), [0.046, 0.012], [0.07, 0.055], [0.076, 0.095], [0.062, 0.135], [0.036, 0.165], [0.03, 0.19], [0.034, 0.21], [0.043, 0.22]];
  const v = ware(g, o, L, prof, hex, 0.004, 4, { depth: 0.07 });
  handle(g, [[0, 0.212, -0.036], [0, 0.222, -0.07], [0, 0.17, -0.092], [0, 0.105, -0.07]], 0.009, L);
  contents(g, o, L, v, prof, 0.004, 'wine', 0.7);
});

// Narrow-necked flagon (lagoena) with a collar under the lip.
def('flagon', { grip: [[0, 0.2, -0.085, 0, 1, 0]], mass: 2.4 }, (g, o, L) => {
  const hex = o.tint ?? BUFF;
  const prof = [...foot(0.045), [0.05, 0.012], [0.08, 0.07], [0.086, 0.115], [0.07, 0.16], [0.03, 0.205], [0.022, 0.235], [0.022, 0.262], [0.031, 0.268, 1], [0.031, 0.276, 1], [0.024, 0.282], [0.03, 0.3]];
  const v = ware(g, o, L, prof, hex, 0.004, 4, { depth: 0.05 });
  handle(g, [[0, 0.272, -0.03], [0, 0.285, -0.06], [0, 0.22, -0.09], [0, 0.15, -0.075]], 0.009, L);
  contents(g, o, L, v, prof, 0.004, 'wine', 0.6);
});

// Small drinking bowl of red-slipped ware; fill: 'wine'
def('cup', { grip: [[0.05, 0.035, 0, 0, 0, 1]], mass: 0.35 }, (g, o, L) => {
  const prof = [...foot(0.022, 0.005), [0.026, 0.008], [0.045, 0.022], [0.055, 0.04], [0.056, 0.052]];
  const v = ware(g, o, L, prof, o.tint ?? ARS, 0.003);
  contents(g, o, L, v, prof, 0.003, 'wine', 0.75);
});

// Dark-slipped beaker with a tall neck, of the kind sold with a painted toast. variant: 'plain'
def('beaker', { grip: [[0, 0.07, 0.04, 0, 1, 0]], mass: 0.4 }, (g, o, L) => {
  const hex = o.tint ?? (o.variant === 'plain' ? BUFF : 0x3b2d27);
  const prof = [...foot(0.018, 0.004), [0.022, 0.008], [0.04, 0.03], [0.043, 0.05], [0.032, 0.072], [0.028, 0.095], [0.031, 0.12]];
  const v = ware(g, o, L, prof, hex, 0.0025);
  if (L === 2 && o.variant !== 'plain') { g.set(M.POTTERY, 0xe6dccb); for (const y of [0.064, 0.036]) pipe(g, Array.from({ length: 21 }, (_, i) => [Math.cos(i / 20 * 6.2832) * (y > 0.05 ? 0.0362 : 0.0412), y, Math.sin(i / 20 * 6.2832) * (y > 0.05 ? 0.0362 : 0.0412)]), 0.0012, { segs: 3, cap: 0 }); }
  contents(g, o, L, v, prof, 0.0025, 'wine', 0.7);
});

// Bowl of African red slip ware. variant: 'coarse'
def('bowl', { grip: [[0.1, 0.06, 0, 0, 0, 1], [-0.1, 0.06, 0, 0, 0, 1]], mass: 0.7 }, (g, o, L) => {
  const prof = [...foot(0.04), [0.046, 0.008], [0.08, 0.03], [0.098, 0.055], [0.102, 0.072]];
  const v = ware(g, o, L, prof, o.tint ?? (o.variant === 'coarse' ? COARSE : ARS), 0.004);
  contents(g, o, L, v, prof, 0.004, 'olives', 0.6);
});

// Large flat dish of African red slip ware (Hayes 50): the common serving platter. fill: food laid on it
def('platter', { grip: [[0.17, 0.035, 0, 0, 0, 1], [-0.17, 0.035, 0, 0, 0, 1]], carry: 'two', mass: 1.3 }, (g, o, L) => {
  const prof = [[0, 0.003], [0.1, 0.003, 1], [0.102, 0, 1], [0.108, 0, 1], [0.13, 0.008], [0.17, 0.03], [0.182, 0.042]];
  const v = ware(g, o, L, prof, o.tint ?? ARS, 0.004);
  contents(g, o, L, v, prof, 0.004, 'figs', 0.25, 0.2);
});

// Mortarium: heavy bowl with a hooked flange and a spout, gritted inside for grinding.
def('mortarium', { grip: [[0.18, 0.09, 0, 0, 0, 1], [-0.18, 0.09, 0, 0, 0, 1]], carry: 'two', mass: 3.2 }, (g, o, L) => {
  const prof = [[0, 0], [0.07, 0, 1], [0.1, 0.03], [0.14, 0.075], [0.165, 0.09], [0.19, 0.086], [0.196, 0.076, 1], [0.188, 0.098], [0.168, 0.106], [0.155, 0.1]];
  const v = ware(g, o, L, prof, o.tint ?? 0xd8c9a6, 0.012, 1, { inTint: 0xb9ab8c, inAo: 0.7 });
  if (L > 0) { g.set(M.POTTERY, o.tint ?? 0xd8c9a6).ao(1); g.box(-0.022, 0.082, 0.16, 0.022, 0.104, 0.215, 'z-y+'); g.ao(0.6).box(-0.012, 0.094, 0.15, 0.012, 0.105, 0.214, 'z-y+y-'); }
  contents(g, o, L, v, prof, 0.012, 'garlic', 0.3, 0.25);
});
