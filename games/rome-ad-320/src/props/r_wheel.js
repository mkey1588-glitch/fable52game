// Transport 1: wheels. A wheel stands on y = 0 in the plane x = 0 and turns about the x axis through its hub.
import { M, C } from '../core/mats.js';
import { category } from './reg.js';
import { pk, aim, shade, TAU } from './lib.js';
import { turn } from './turn.js';
import { pipe } from './solid.js';
import { ngon, ribbon } from './flat.js';

const def = category('transport');
export const CARTWOOD = 0x7a5c3c;
// R: radius, w: width of the rim, n: spokes (0 = a solid disc of three boards, as on the heavy ox cart);
// lite: a cheaper wheel at lod 1, for vehicles with four of them
export function wheel(g, R, w, n, L, hex = CARTWOOD, lite = false) {
  aim(g, [0, R, 0], [1, 0, 0]);                                   // local y = the axle
  if (L === 0) { g.set(M.WOOD, shade(hex, 0.8)).ao(1); ngon(g, R, 8, 0); g.pop(); return g; }
  const segs = pk(L, 8, lite ? 8 : 10, lite ? 18 : 28), f = R * 0.13;   // felloe depth
  g.set(M.WOOD, hex).ao(1);
  if (L === 1 && n > 0) {                                          // two flat rings, a tyre, spokes as flat bars
    turn(g, [[R - f, -w / 2], [R - 0.008, -w / 2]], { segs }); turn(g, [[R - 0.008, w / 2], [R - f, w / 2]], { segs });
    for (let i = 0; i < n / 2; i++) { const a = (i + 0.5) / n * TAU, c = Math.cos(a), s = Math.sin(a); ribbon(g, [[c * (R - f), 0, s * (R - f)], [-c * (R - f), 0, -s * (R - f)]], R * 0.09, { side: [-s, 0, c] }); }
    if (!lite) { g.hex(shade(hex, 0.85)); turn(g, [[R * 0.15, -w * 0.9], [R * 0.17, 0], [R * 0.08, w * 1.5], [0, w * 1.5]], { segs: 6 }); }
    g.set(M.IRON, C.iron).ao(0.85); turn(g, [[R, -w / 2], [R, w / 2]], { segs });
    g.pop(); return g;
  }
  if (n === 0) turn(g, [[0.05, -w * 0.6], [R - 0.01, -w * 0.6, 1], [R - 0.01, w * 0.6, 1], [0.05, w * 0.6]], { segs, us: 1 });
  else {
    turn(g, [[R - f, -w / 2], [R - 0.008, -w / 2, 1], [R - 0.008, w / 2, 1], [R - f, w / 2, 1], [R - f, -w / 2]], { segs, crease: 2 });
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU, c = Math.cos(a), s = Math.sin(a); pipe(g, [[c * R * 0.12, 0, s * R * 0.12], [c * (R - f + 0.01), 0, s * (R - f + 0.01)]], [R * 0.045, R * 0.035], { segs: pk(L, 3, 4, lite ? 4 : 6), cap: 0, wood: true, ell: [1, 0.7], up: [0, 1, 0] }); }
  }
  g.hex(shade(hex, 0.85)); turn(g, [[R * 0.08, -w * 1.1], [R * 0.15, -w * 0.9], [R * 0.17, 0], [R * 0.15, w * 0.9], [R * 0.08, w * 1.5], [0.02, w * 1.5]], { segs: pk(L, 6, 8, lite ? 8 : 14) });   // hub (nave)
  g.set(M.IRON, C.iron).ao(0.85); turn(g, [[R - 0.008, -w / 2], [R, -w / 2 + 0.004], [R, w / 2 - 0.004], [R - 0.008, w / 2]], { segs, crease: 0.3 });   // tyre, bright from the road
  if (L === 2) { g.ao(0.5); turn(g, [[0.02, w * 1.5], [0.035, w * 1.5, 1], [0.035, w * 1.75, 1], [0, w * 1.75]], { segs: 8 }); }   // linch pin cap
  g.pop(); return g;
}

// Spoked wheel of a cart or carriage. variant: 'solid' (the ox cart's disc wheel)
def('cart_wheel', { grip: [[0, 1.15, 0, 0, 0, 1]], carry: 'two', mass: 28, at: { hub: [0, 0.6, 0] } }, (g, o, L) => wheel(g, 0.6, 0.07, o.variant === 'solid' ? 0 : 8, L, o.tint, o.lite));
// Wheel of the four-wheeled wagon.
def('wagon_wheel', { grip: [[0, 0.95, 0, 0, 0, 1]], carry: 'two', mass: 22, at: { hub: [0, 0.5, 0] } }, (g, o, L) => wheel(g, 0.5, 0.065, 8, L, o.tint, o.lite));
// Small wheel of a handcart.
def('handcart_wheel', { grip: [[0, 0.6, 0, 0, 0, 1]], carry: 'hand', mass: 7, at: { hub: [0, 0.32, 0] } }, (g, o, L) => wheel(g, 0.32, 0.05, 6, L, o.tint, o.lite));
