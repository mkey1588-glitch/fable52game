// Music 2: the water organ (hydraulis) - the loud instrument of the amphitheatre and of great houses.
// The audience faces the pipes (+z); the player stands behind at the keys; a boy works each pump.
import { M, C } from '../core/mats.js';
import { category } from './reg.js';
import { pk } from './lib.js';
import { turn, pot } from './turn.js';
import { pipe, plank, beam } from './solid.js';

const def = category('music');

def('hydraulis', { grip: [], carry: 'cart', mass: 180, at: { work: [0, 1.0, -0.42], pumps: [[-0.62, 0.9, 0.1], [0.62, 0.9, 0.1]], top: 2.0 } }, (g, o, L) => {
  const wood = o.tint ?? 0x6b4a30, len = (i, n) => 1.05 - 0.68 * (i / (n - 1)) ** 0.8;      // pipes: long at -x, short at +x
  g.set(M.PAINTWOOD, wood).ao(1); g.box(-0.5, 0, -0.32, 0.5, 0.1, 0.32, 'y-');
  g.set(M.BRONZE, C.bronze).ao(0.5);
  if (L === 0) {
    turn(g, [[0.3, 0.1], [0.3, 0.8]], { segs: 6 }); g.set(M.PAINTWOOD, wood).box(-0.46, 0.8, -0.14, 0.46, 0.95, 0.14, 'y-');
    g.set(M.BRONZE, C.bronze).ao(0.7).quad([-0.42, 0.95, 0.05], [0.42, 0.95, 0.05], [0.42, 0.95 + len(1, 2), 0.05], [-0.42, 0.95 + len(0, 2), 0.05]); return;
  }
  pot(g, [[0.3, 0.1], [0.31, 0.14], [0.3, 0.18], [0.3, 0.7], [0.31, 0.74], [0.27, 0.8]], L, { segs: [6, 8, 8], crease: 0.9, ao: (y) => (y > 0.3 && y < 0.6 ? 0.45 : 0.7) });      // eight-sided cistern
  g.set(M.PAINTWOOD, wood).ao(1); plank(g, -0.46, 0.8, -0.14, 0.46, 0.95, 0.14);                                        // wind chest
  plank(g, -0.4, 0.93, -0.3, 0.4, 0.96, -0.14, 'z+');                                                                    // key board
  if (L === 2) { g.set(M.WOOD, 0xd9c9a0); for (let i = 0; i < 16; i++) g.box(-0.375 + i * 0.05, 0.96, -0.29, -0.335 + i * 0.05, 0.972, -0.16, 'y-'); }
  g.set(M.BRONZE, C.bronze);
  const n = pk(L, 0, 7, 17);
  for (let row = 0; row < (L === 2 ? 2 : 1); row++) for (let i = 0; i < n; i++) {
    const x = -0.4 + i * 0.8 / (n - 1), h = len(i, n) * (row ? 0.82 : 1), r = pk(L, 0, 0.034, 0.02) * (0.75 + 0.5 * h), z = 0.05 - row * 0.08;
    g.ao(0.6 + 0.3 * ((i * 7) % 5) / 5).push().translate(x, 0.95, z);
    turn(g, L === 1 ? [[r, 0], [r, h]] : [[r * 0.5, 0], [r, 0.06], [r, h]], { segs: pk(L, 0, 4, 7) }); if (L === 2) { g.set(M.DARK, 0); turn(g, [[r * 0.9, h - 0.004], [0, h - 0.004]], { segs: 7 }); g.set(M.BRONZE, C.bronze); }
    g.pop();
  }
  g.ao(0.8); plank(g, -0.44, 1.2, 0.0, 0.44, 1.23, 0.1, 'y-y+');                                                         // the band that holds the pipes
  for (const s of [-1, 1]) {                                                                                             // pumps with their levers
    g.set(M.BRONZE, C.bronze).ao(0.55).push().translate(s * 0.62, 0, 0.1); turn(g, L === 1 ? [[0.09, 0], [0.09, 0.52, 1], [0, 0.52]] : [[0.1, 0], [0.09, 0.05], [0.09, 0.5], [0.1, 0.52, 1], [0, 0.52]], { segs: pk(L, 5, 6, 12) }); g.pop();
    if (L === 2) pipe(g, [[s * 0.53, 0.3, 0.1], [s * 0.3, 0.3, 0.1]], 0.02, { segs: 6, cap: 0 });
    g.set(M.WOOD, 0x7a5a3a).ao(1); plank(g, s * 0.62 - 0.02, 0.5, 0.08, s * 0.62 + 0.02, 0.86, 0.12, 'y-', 1);
    beam(g, [s * 0.62, 0.84, 0.3], [s * 0.62, 0.9, -0.5], 0.04, 0.05, { caps: L === 2 });
    if (L === 2) { g.set(M.IRON, C.iron).ao(0.5); pipe(g, [[s * 0.62, 0.84, 0.28], [s * 0.62, 0.52, 0.1]], 0.008, { segs: 4, cap: 0 }); }
  }
});
