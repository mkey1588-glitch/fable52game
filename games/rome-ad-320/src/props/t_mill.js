// Tools 8: the potter's wheel and the donkey mill of the bakeries, each with its turning part.
import { M, C } from '../core/mats.js';
import { category, assemble } from './reg.js';
import { pk } from './lib.js';
import { turn, pot } from './turn.js';
import { pipe, plank, beam } from './solid.js';
import { ribbon, ngon } from './flat.js';
import { LAVA } from './t_craft.js';
import { GRIP } from './t_smith.js';

const def = category('tools');

// Potter's wheel: a heavy flywheel kicked round by the foot, the head at working height. Parts: base, rotor.
// fill: 'clay' puts a pot being thrown on the head
def('potters_wheel', { grip: [], carry: 'cart', mass: 60, at: { work: [0, 0.66, 0], top: 0.63 },
  parts: { base: { prop: 'potters_wheel_base', at: [0, 0, 0] }, rotor: { prop: 'potters_wheel_rotor', at: [0, 0.1, 0], pivot: [0, 0.1, 0], axis: [0, 1, 0] } } }, (g, o) => assemble(g, 'potters_wheel', o));
def('potters_wheel_base', { carry: 'cart', mass: 25 }, (g, o, L) => {
  g.set(M.WOOD, 0x7a5a3a).ao(1);
  if (L === 0) { for (const s of [-1, 1]) ribbon(g, [[s * 0.56, 0, 0], [s * 0.56, 0.5, 0]], 0.08, { side: [0, 0, 1] }); plank(g, -0.6, 0.45, -0.05, 0.6, 0.5, 0.05, 'x+x-y-'); return; }
  for (const s of [-1, 1]) plank(g, s * 0.56 - 0.04, 0, -0.04, s * 0.56 + 0.04, 0.5, 0.04, 'y-', 1);
  plank(g, -0.6, 0.45, -0.05, 0.6, 0.5, 0.05);
  g.set(M.TUFA, 0x8f8266); g.box(-0.14, 0, -0.14, 0.14, 0.1, 0.14, 'y-');
});
def('potters_wheel_rotor', { carry: 'two', mass: 35, at: { top: 0.53 } }, (g, o, L) => {
  g.set(M.WOOD, 0x8a6a48).ao(1);
  if (L === 0) { turn(g, [[0.46, 0.02], [0.46, 0.09, 1], [0, 0.09]], { segs: 6 }); ribbon(g, [[0, 0.09, 0], [0, 0.5, 0]], 0.06, { side: [0.7, 0, 0.7] }); return ngon(g, 0.16, 6, 0.53); }
  pot(g, [[0, 0.02], [0.44, 0.02, 1], [0.46, 0.03], [0.46, 0.08], [0.44, 0.09, 1], [0.04, 0.09]], L, { segs: [6, 14, 26], keep: 4, col: (y, r) => (r > 0.2 && y > 0.08 ? GRIP : 0x8a6a48) });
  pipe(g, [[0, 0, 0], [0, 0.5, 0]], 0.028, { segs: pk(L, 4, 6, 10), wood: true, cap: 0 });
  pot(g, [[0.028, 0.48], [0.15, 0.5, 1], [0.16, 0.51], [0.16, 0.53, 1], [0, 0.53]], L, { segs: [6, 12, 22] });
  if (o.fill) { g.set(M.POTTERY, 0x9a6a4a); pot(g, [[0.07, 0.53], [0.09, 0.56], [0.1, 0.63], [0.085, 0.7], [0.09, 0.72], [0.08, 0.72, 1], [0.075, 0.6], [0, 0.55]], L, { segs: [6, 10, 18], keep: 5 }); }
});

// Donkey mill (mola asinaria) of lava: an hourglass stone turning on a cone, on a masonry base. Parts: base, rotor.
def('mill', { grip: [[1.1, 1.0, 0, 0, 0, 1], [-1.1, 1.0, 0, 0, 0, 1]], carry: 'cart', mass: 900, at: { top: 1.6, yoke: [1.2, 1.0, 0] },
  parts: { base: { prop: 'mill_base', at: [0, 0, 0] }, rotor: { prop: 'mill_rotor', at: [0, 0.5, 0], pivot: [0, 0.5, 0], axis: [0, 1, 0] } } }, (g, o) => assemble(g, 'mill', o));
def('mill_base', { carry: 'cart', mass: 550 }, (g, o, L) => {
  g.set(M.TUFA, 0x9a8e74).ao(1);
  if (L === 0) return turn(g, [[0.7, 0], [0.7, 0.36, 1], [0.42, 0.36]], { segs: 6 });
  pot(g, [[0.7, 0], [0.7, 0.3], [0.72, 0.36, 1], [0.6, 0.36, 1], [0.58, 0.3, 1], [0.4, 0.3]], L, { segs: [6, 10, 24], us: 1 });
  g.set(M.PORPHYRY, LAVA); pot(g, L === 1 ? [[0.42, 0.3], [0.4, 0.52]] : [[0.42, 0.3], [0.4, 0.5], [0.3, 0.8], [0.14, 1.05], [0.06, 1.12], [0, 1.13]], L, { segs: [6, 10, 24] });
  if (L > 0) { g.set(M.FOOD, 0xe9e2cf).ao(0.9); turn(g, [[0.44, 0.305], [0.57, 0.31]], { segs: pk(L, 6, 10, 24) }); }
});
def('mill_rotor', { grip: [[1.1, 0.5, 0, 0, 0, 1], [-1.1, 0.5, 0, 0, 0, 1]], carry: 'cart', mass: 350 }, (g, o, L) => {     // the hourglass and its yoke beams
  g.set(M.PORPHYRY, LAVA).ao(1);
  if (L === 0) { turn(g, [[0.45, 0], [0.19, 0.6], [0.37, 1.08]], { segs: 6 }); g.set(M.WOOD, 0x6b5238); return ribbon(g, [[-1.25, 0.58, 0], [1.25, 0.58, 0]], 0.12, { side: [0, 1, 0] }); }
  pot(g, L === 1 ? [[0.45, 0], [0.36, 0.33], [0.19, 0.58], [0.35, 0.95], [0.37, 1.08], [0.35, 1.1, 1], [0.14, 0.72, 1], [0, 0.72]] : [[0.43, 0], [0.45, 0.02], [0.36, 0.33], [0.2, 0.55], [0.19, 0.62], [0.33, 0.9], [0.37, 1.08], [0.35, 1.1, 1], [0.3, 1.02], [0.14, 0.72, 1], [0, 0.72]], L, { segs: [6, 10, 24] });
  g.set(M.WOOD, 0x6b5238);
  beam(g, [-1.25, 0.58, 0], [1.25, 0.58, 0], 0.1, 0.1);
  { for (const s of [-1, 1]) { beam(g, [s * 0.5, 0.58, 0], [s * 0.5, 1.3, 0], 0.08, 0.08, { caps: false }); if (L === 2) { g.set(M.IRON, C.iron).ao(0.4).box(s * 0.2 - 0.03, 0.52, -0.06, s * 0.2 + 0.03, 0.64, 0.06); g.set(M.WOOD, 0x6b5238).ao(1); } } beam(g, [-0.56, 1.3, 0], [0.56, 1.3, 0], 0.08, 0.08); }
});
