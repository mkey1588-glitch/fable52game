// Tools 1: the forge (hammer, tongs, anvil on its block, bellows). Hand tools lie along x, working end towards +x.
import { M, C } from '../core/mats.js';
import { category } from './reg.js';
import { pk, mixHex, surf } from './lib.js';
import { turn } from './turn.js';
import { pipe } from './solid.js';
import { plate, ribbon } from './flat.js';

const def = category('tools');
export const ASH_WOOD = 0xb39a6a, GRIP = 0x6f5536;          // pale handle wood; the same wood darkened by hands
// wooden handle from a to b; dark and smooth where the hand goes (t0..t1 along it)
export function haft(g, a, b, r, L, t0 = 0, t1 = 0.45, o = {}) {
  if (L === 0) return ribbon(g, [a, b], r * 2.2, { side: o.side || [0, 0, 1] });
  return pipe(g, o.path || [a, b], r, { segs: pk(L, 4, 5, 8), wood: true, sub: o.sub, ell: o.ell, up: o.up, cap: o.cap ?? 3, col: (t) => mixHex(ASH_WOOD, GRIP, t > t0 - 0.08 && t < t1 + 0.08 ? 1 : 0) });
}

// Smith's hammer: flat face and cross peen. variant: 'sledge' (two-handed striker's hammer)
def('hammer', { grip: [[-0.13, 0.018, 0, 1, 0, 0]], mass: 1.4 }, (g, o, L) => {
  const k = o.variant === 'sledge' ? 2.1 : 1, hy = 0.019 * k, len = k > 1 ? 0.85 : 0.33;
  g.set(M.WOOD, ASH_WOOD).ao(1); haft(g, [-len + 0.07 * k, hy, 0], [0.085 * k, hy, 0], 0.013 * Math.sqrt(k), L, 0, k > 1 ? 0.7 : 0.5, { ell: [0.8, 1.15] });
  g.set(M.IRON, C.iron).ao(0.45);
  g.box(0.045 * k, 0, -0.03 * k, 0.083 * k, hy * 2, 0.028 * k, L ? 'z+' : '');
  if (L === 0) return;
  g.ao(1).quad([0.045 * k, 0, 0.028 * k], [0.083 * k, 0, 0.028 * k], [0.083 * k, hy * 2, 0.028 * k], [0.045 * k, hy * 2, 0.028 * k]);          // the face, bright from striking
  g.ao(0.6).box(0.052 * k, hy * 0.25, -0.058 * k, 0.076 * k, hy * 1.75, -0.03 * k, 'z+');                                                   // peen
});

// Smith's tongs.
def('tongs', { grip: [[-0.2, 0.012, 0.02, 1, 0, 0]], mass: 1.1 }, (g, o, L) => {
  g.set(M.IRON, C.iron).ao(0.4);
  for (const s of [-1, 1]) {
    const p = [[-0.36, 0.007, s * 0.035], [-0.1, 0.007, s * 0.02], [0.06, 0.007 + s * 0.004, -s * 0.012], [0.15, 0.007, -s * 0.022], [0.19, 0.007, -s * 0.006]];
    if (L === 0) ribbon(g, [p[0], p[2], p[4]], 0.016, { side: [0, 1, 0] });
    else pipe(g, p, [0.006, 0.006, 0.007, 0.007, 0.005], { segs: pk(L, 3, 4, 6), sub: pk(L, 1, 1, 3), ell: [1.3, 0.8], ao: (t) => (t < 0.45 ? 0.85 : 0.35) });
  }
  if (L > 0) { g.ao(0.7); g.cyl(0.062, 0, 0, 0.009, 0.016, 6, true); }
});

// Anvil: a squat iron block with a short horn, set in an oak stump at working height.
def('anvil', { grip: [], carry: 'cart', mass: 95, at: { top: 0.72, work: [0, 0.72, 0] } }, (g, o, L) => {
  g.set(M.BARK, 0x5a4a38).ao(1); turn(g, [[0.2, 0], [0.19, 0.48]], { segs: pk(L, 6, 10, 16), vs: 1 });
  g.set(M.WOOD, 0x8a6a48); turn(g, [[0.19, 0.48], [0, 0.48]], { segs: pk(L, 6, 10, 16) });
  g.set(M.IRON, C.iron).ao(0.4);
  const P = [[-0.1, -0.075], [0.1, -0.075], [0.12, -0.03], [0.21, 0], [0.12, 0.03], [0.1, 0.075], [-0.1, 0.075]];        // plan of the top, horn towards +x
  g.box(-0.085, 0.48, -0.065, 0.085, 0.62, 0.065, 'y-y+');
  g.push().translate(0, 0.62, 0).rotX(-Math.PI / 2);                                                                 // plate in xy -> lying flat, +z up
  if (L === 0) g.box(-0.1, -0.075, 0, 0.1, 0.075, 0.1, 'z-'); else { plate(g, P, 0, 0.1, { caps: 1 }); g.ao(1); plate(g, P, 0.1, 0.1, { caps: 2, walls: false }); }
  g.pop();
  if (L === 2) { g.set(M.IRON, C.iron).ao(0.5); for (const s of [-1, 1]) for (const x of [-0.07, 0.07]) g.box(x - 0.008, 0.48, s * 0.066, x + 0.008, 0.52, s * 0.09, 'y-'); }
});

// Bellows: two boards and a leather bag, the nozzle towards the fire (+x).
def('bellows', { grip: [[-0.36, 0.2, 0, 0, 0, 1]], carry: 'two', mass: 6 }, (g, o, L) => {
  const out = (t) => 0.02 + 0.15 * Math.sin(Math.min(1, t * 1.25) * Math.PI) ** 0.7, n = pk(L, 3, 6, 12), lift = 0.33;   // half width along the length; t: 0 nozzle .. 1 back
  const top = (t) => 0.03 + t * lift * 0.62, X = (t) => 0.2 - t * 0.5;
  g.set(M.WOOD, 0x8a6a48).ao(1);
  for (const up of [0, 1]) { const y = (t) => (up ? top(t) + 0.02 : 0.018);
    for (const face of L ? [0, 1] : [up]) surf(g, n, 1, (u, v) => [X(u), y(u) - (face ? 0.018 : 0), (v - 0.5) * 2 * out(u)], { flip: !!face }); }
  g.set(M.HIDE, 0x6a4a32).ao(0.9);
  for (const s of [-1, 1]) surf(g, n, pk(L, 1, 2, 4), (u, v) => { const b = Math.sin(v * Math.PI) * 0.035 * Math.sin(u * Math.PI); return [X(u), 0.018 + (top(u) - 0.018) * v, s * (out(u) + b)]; }, { flip: s > 0 });
  surf(g, 1, 1, (u, v) => [X(1), 0.018 + (top(1) - 0.018) * v, (u - 0.5) * 2 * out(1)], { flip: true });
  g.set(M.IRON, C.iron).ao(0.4); pipe(g, [[0.19, 0.022, 0], [0.42, 0.016, 0]], [0.02, 0.012], { segs: pk(L, 4, 6, 8), cap: 0 });
  g.set(M.WOOD, 0x8a6a48).ao(1); if (L > 0) pipe(g, [[-0.3, top(1) + 0.02, 0], [-0.46, top(1) + 0.06, 0]], 0.016, { segs: pk(L, 4, 5, 8), wood: true, col: () => GRIP });
});
