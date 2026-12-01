// Furniture 4: brazier, folding screen, strongbox.
import { M, C } from '../core/mats.js';
import { category } from './reg.js';
import { pk, shade, TAU } from './lib.js';
import { vessel } from './turn.js';
import { plank, beam, pipe, ball, torus } from './solid.js';
import { ribbon } from './flat.js';
import { fillTop } from './fill.js';
import { WALNUT } from './u_seat.js';

const def = category('furniture');

// Bronze brazier on three legs: the heating of most rooms in the city. opts.lit: glowing charcoal
def('brazier', { grip: [[0.24, 0.5, 0, 0, 0, 1], [-0.24, 0.5, 0, 0, 0, 1]], carry: 'two', mass: 14, at: { flame: [0, 0.5, 0], top: 0.5 } }, (g, o, L) => {
  const prof = [[0, 0.4], [0.1, 0.4], [0.19, 0.43], [0.225, 0.48], [0.24, 0.5]];
  g.set(M.BRONZE, C.bronze).ao(0.4);
  vessel(g, prof, L, { wall: 0.006, i0: 1, inAo: 0.25, segs: [6, 10, 22], keep: 4, ao: (y) => (y > 0.47 ? 0.75 : 0.35) });
  fillTop(g, o.lit ? 'embers' : 'charcoal', 0.2, 0.455, L, { heap: 0.2, seed: o.seed, max: pk(L, 0, 4, 18) });
  g.set(M.BRONZE, C.bronze).ao(0.45);
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * TAU + 0.5, c = Math.cos(a), s = Math.sin(a), P = (r, y) => [c * r, y, s * r];
    if (L === 0) ribbon(g, [P(0.22, 0), P(0.17, 0.42)], 0.04, { side: [-s, 0, c] });
    else pipe(g, [P(0.23, 0.008), P(0.2, 0.08), P(0.15, 0.25), P(0.17, 0.42)], [0.02, 0.014, 0.015, 0.02], { segs: pk(L, 3, 4, 8), sub: pk(L, 1, 1, 3), cap: 1 });
    if (L === 2) ball(g, P(0.245, 0.013), 0.024, 0.013, 0.024, { segs: 6, rings: 3 });
  }
  if (L > 0) { g.push().translate(0, 0.2, 0); torus(g, 0.155, 0.007, { segs: pk(L, 6, 9, 20), tsegs: pk(L, 3, 3, 5) }); g.pop(); if (L === 2) for (const s of [-1, 1]) { g.ao(0.9).push().translate(s * 0.25, 0.47, 0).rotX(Math.PI / 2); torus(g, 0.03, 0.005, { segs: pk(L, 6, 8, 12), tsegs: pk(L, 3, 3, 5) }); g.pop(); } }
});

// Folding screen of three latticed panels: it parts a room, shelters a bed, hides a doorway.
def('screen', { grip: [[0.3, 1.0, 0.1, 0, 1, 0], [-0.3, 1.0, 0.1, 0, 1, 0]], carry: 'two', mass: 18 }, (g, o, L) => {
  const hex = o.tint ?? WALNUT, w = 0.6, h = 1.7, ang = [0.5, -0.5, 0.5]; let x = -0.82, z = -0.14;
  for (let k = 0; k < 3; k++) {
    g.push().translate(x, 0, z).rotY(-ang[k]).set(M.WOOD, hex).ao(1);
    if (L === 0) { g.quad([0, 0, 0], [w, 0, 0], [w, h, 0], [0, h, 0]); }
    else {
      for (const px of [0, w - 0.05]) plank(g, px, 0, -0.015, px + 0.05, h, 0.015, 'y-', 1);
      for (const py of [0.08, 0.6, h - 0.05]) plank(g, 0.05, py, -0.015, w - 0.05, py + 0.05, 0.015, 'x+x-');
      g.hex(shade(hex, 0.85)); plank(g, 0.05, 0.13, -0.006, w - 0.05, 0.6, 0.006, 'x+x-y+y-', 1);
      g.hex(shade(hex, 1.1)); const n = pk(L, 0, 2, 6), a = 0.65, b = h - 0.05, sp = (w - 0.1) / n;
      for (let i = -n; i < n; i++) for (const d of [1, -1]) {                      // lattice of crossing laths
        let x0 = 0.05 + i * sp, y0 = d > 0 ? a : b, x1 = x0 + (b - a), y1 = d > 0 ? b : a;
        if (x0 < 0.05) { y0 += d * (0.05 - x0); x0 = 0.05; } if (x1 > w - 0.05) { y1 -= d * (x1 - w + 0.05); x1 = w - 0.05; }
        if (x1 - x0 < 0.02) continue;
        if (L === 1) ribbon(g, [[x0, y0, d * 0.004], [x1, y1, d * 0.004]], 0.02, { side: [0.7, -0.7 * d, 0] }); else beam(g, [x0, y0, d * 0.004], [x1, y1, d * 0.004], 0.006, 0.018, { up: [0, 0, 1], caps: false });
      }
    }
    g.pop(); x += Math.cos(ang[k]) * w; z += Math.sin(ang[k]) * w;
  }
});

// Strongbox (arca ferrata): wood plated with iron and studded with bronze, on a stone footing in the hall.
def('strongbox', { grip: [[0.45, 0.4, 0, 0, 0, 1], [-0.45, 0.4, 0, 0, 0, 1]], carry: 'cart', mass: 190, at: { top: 0.72 } }, (g, o, L) => {
  g.set(M.TRAVERTINE, C.travertine).ao(1); g.box(-0.5, 0, -0.34, 0.5, 0.1, 0.34, 'y-');
  g.set(M.IRON, C.iron).ao(0.35); g.box(-0.43, 0.1, -0.28, 0.43, 0.62, 0.28, 'y-y+');
  g.box(-0.44, 0.62, -0.29, 0.44, 0.7, 0.29, L ? '' : 'y-');
  if (L === 0) return;
  g.ao(0.5); for (const x of [-0.3, 0, 0.3]) { g.box(x - 0.03, 0.1, 0.28, x + 0.03, 0.62, 0.288, 'z-'); g.box(x - 0.03, 0.7, -0.29, x + 0.03, 0.708, 0.29, 'y-'); }
  for (const y of [0.16, 0.55]) g.box(-0.43, y - 0.025, 0.28, 0.43, y + 0.025, 0.286, 'z-');
  g.set(M.BRONZE, C.bronze).ao(0.8); g.box(-0.06, 0.4, 0.288, 0.06, 0.52, 0.296, 'z-');                    // lock plate
  g.push().translate(0, 0.36, 0.3).rotX(Math.PI / 2); torus(g, 0.035, 0.006, { segs: pk(L, 6, 8, 12), tsegs: pk(L, 3, 3, 5), a0: 0, a1: Math.PI }); g.pop();
  if (L === 2) for (const x of [-0.3, 0, 0.3]) for (const y of [0.16, 0.3, 0.42, 0.55]) { if (x === 0 && y > 0.2 && y < 0.5) continue; ball(g, [x, y, 0.29], 0.012, 0.012, 0.008, { segs: 5, rings: 3 }); }
  for (const s of [-1, 1]) { g.ao(0.9).push().translate(s * 0.436, 0.42, 0).rotZ(Math.PI / 2); torus(g, 0.045, 0.007, { segs: pk(L, 6, 8, 12), tsegs: pk(L, 3, 3, 5) }); g.pop(); }
});
