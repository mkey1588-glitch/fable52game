// Tools 2: the carpenter (frame saw, adze, plane, bow drill, chisel, mallet).
import { M, C } from '../core/mats.js';
import { category } from './reg.js';
import { pk, aim } from './lib.js';
import { turn } from './turn.js';
import { pipe, plank } from './solid.js';
import { plate, blade, ribbon } from './flat.js';
import { haft, ASH_WOOD, GRIP } from './t_smith.js';

const def = category('tools');
const iron = (g, polish = 0.5) => g.set(M.IRON, C.iron).ao(polish);

// Frame saw: a thin blade strained in a wooden frame by a twisted cord. Lies flat.
def('saw', { grip: [[-0.3, 0.012, 0, 0, 0, 1], [0.3, 0.012, 0, 0, 0, 1]], mass: 1.3 }, (g, o, L) => {
  g.set(M.WOOD, ASH_WOOD).ao(1);
  for (const s of [-1, 1]) plank(g, s * 0.3 - 0.014, 0, -0.16, s * 0.3 + 0.014, 0.024, 0.16, L ? '' : 'y-', 2);
  plank(g, -0.286, 0.002, -0.012, 0.286, 0.022, 0.012, L ? 'x+x-' : 'x+x-y-');
  iron(g, 0.8); const n = pk(L, 1, 6, 30), teeth = [[-0.3, 0.012, 0.115]];
  for (let i = 0; i < n; i++) { const x = -0.3 + (i + 0.5) * 0.6 / n; teeth.push([x, 0.012, L === 2 ? 0.108 : 0.115]); if (L === 2) teeth.push([x + 0.3 / n, 0.012, 0.115]); }
  teeth.push([0.3, 0.012, 0.115]);
  g.push().translate(0, 0.012, 0).rotX(Math.PI / 2); plate(g, [[-0.3, 0.15], [0.3, 0.15], ...teeth.reverse().map((p) => [p[0], p[2]])], 0, 0, { caps: 2, walls: false }); g.pop();
  if (L > 0) { g.set(M.ROPE, 0x9a8460).ao(1); pipe(g, [[-0.3, 0.012, -0.14], [0.3, 0.012, -0.14]], 0.004, { segs: pk(L, 3, 3, 5), cap: 0 }); g.set(M.WOOD, GRIP); plank(g, -0.008, 0.004, -0.15, 0.008, 0.02, -0.02, '', 2); }
});

// Adze (ascia): the blade set across the handle, for dressing timber.
def('adze', { grip: [[-0.14, 0.02, 0, 1, 0, 0]], mass: 1.2 }, (g, o, L) => {
  g.set(M.WOOD, ASH_WOOD).ao(1); haft(g, [-0.3, 0.018, 0], [0.07, 0.03, 0], 0.014, L, 0.05, 0.55, { path: [[-0.3, 0.016, 0], [-0.1, 0.016, 0], [0.07, 0.03, 0]], sub: pk(L, 1, 2, 3), ell: [0.8, 1.2] });
  iron(g, 0.45); g.box(0.045, 0.012, -0.02, 0.085, 0.05, 0.02, L ? '' : 'y-');
  g.push().translate(0.065, 0.03, 0.02).rotX(Math.PI / 2).rotZ(-Math.PI / 2 + 0.25);                         // blade sweeping out and back
  blade(g, L ? [[0, 0, 0.02, 0.012], [-0.012, 0.06, 0.028, 0.008], [-0.04, 0.11, 0.036, 0.001]] : [[0, 0, 0.02], [-0.04, 0.11, 0.036]], 0.01, L ? 'diamond' : 'flat');
  g.pop();
});

// Plane (runcina): a wooden stock shod with iron, two grips cut through it.
def('plane', { grip: [[-0.1, 0.05, 0, 0, 0, 1], [0.09, 0.05, 0, 0, 0, 1]], mass: 1.8 }, (g, o, L) => {
  iron(g, 0.85); g.box(-0.17, 0, -0.03, 0.17, 0.006, 0.03, 'y+');
  g.set(M.WOOD, 0x7a5a3a).ao(1);
  if (L === 0) { plank(g, -0.17, 0.006, -0.028, 0.17, 0.062, 0.028, 'y-'); return; }
  plank(g, -0.17, 0.006, -0.028, 0.17, 0.03, 0.028, 'y-');
  for (const [a, b] of [[-0.17, -0.13], [-0.07, 0.0], [0.045, 0.06], [0.13, 0.17]]) plank(g, a, 0.03, -0.028, b, 0.062, 0.028, 'y-', 0);
  for (const s of [-1, 1]) plank(g, -0.17, 0.05, s * 0.022 - 0.006, 0.17, 0.062, s * 0.022 + 0.006, 'x+x-y-');
  iron(g, 0.6); for (const s of [-1, 1]) g.box(-0.17, 0.006, s * 0.029 - 0.0015, 0.17, 0.03, s * 0.029 + 0.0015);
  g.push().translate(0.02, 0.008, 0).rotZ(-0.9); iron(g, 0.9); g.box(-0.002, 0, -0.019, 0.002, 0.085, 0.019); g.set(M.WOOD, GRIP).box(0.002, 0.02, -0.018, 0.012, 0.075, 0.018); g.pop();
});

// Bow drill: the bit in its spindle, turned by the cord of a bow, pressed down by a capstone in the palm.
def('drill', { grip: [[-0.16, 0.022, 0, 1, 0, 0], [0, 0.012, 0.12, 1, 0, 0]], mass: 0.7 }, (g, o, L) => {
  g.set(M.WOOD, 0x7a5a3a).ao(1);
  aim(g, [-0.19, 0.022, 0], [1, 0, 0]);
  turn(g, L ? [[0, 0], [0.02, 0.004], [0.022, 0.03], [0.012, 0.045], [0.012, 0.17], [0.016, 0.18], [0.016, 0.24], [0.007, 0.26]] : [[0.02, 0], [0.012, 0.045], [0.014, 0.26]], { segs: pk(L, 4, 6, 10), wood: true, col: (y) => (y > 0.05 && y < 0.17 ? GRIP : 0x7a5a3a) });
  iron(g, 0.8); turn(g, [[0.005, 0.26], [0.004, 0.33], [0, 0.345]], { segs: pk(L, 3, 4, 6) });
  g.pop();
  g.set(M.WOOD, ASH_WOOD).ao(1);
  const bow = [[-0.26, 0.012, 0.1], [-0.1, 0.012, 0.15], [0.1, 0.012, 0.15], [0.26, 0.012, 0.1]];
  if (L === 0) ribbon(g, bow, 0.02, { side: [0, 1, 0] }); else pipe(g, bow, 0.009, { segs: pk(L, 3, 4, 6), sub: pk(L, 1, 2, 4), wood: true });
  if (L > 0) { g.set(M.ROPE, 0x9a8460); pipe(g, [[-0.25, 0.012, 0.1], [-0.02, 0.012, 0.022], [0.25, 0.012, 0.1]], 0.003, { segs: 3, cap: 0 }); }
});

// Chisel with a ferruled handle. variant: 'stone' (the mason's all-iron point), 'gouge'
def('chisel', { grip: [[-0.07, 0.012, 0, 1, 0, 0]], mass: 0.3 }, (g, o, L) => {
  const stone = o.variant === 'stone';
  if (!stone) { g.set(M.WOOD, ASH_WOOD).ao(1); aim(g, [-0.13, 0.013, 0], [1, 0, 0]); turn(g, [[0, 0], [0.011, 0.003], [0.013, 0.02], [0.012, 0.09], [0.009, 0.11]], { segs: pk(L, 4, 6, 10), wood: true, col: (y) => (y < 0.012 ? 0x8a7a5a : GRIP) }); g.pop(); }
  iron(g, 0.55); g.push().translate(stone ? -0.11 : -0.02, 0.013, 0).rotZ(-Math.PI / 2);
  blade(g, stone ? [[0, 0, 0.011, 0.02], [0, 0.17, 0.009, 0.016], [0, 0.22, 0.012, 0.001]] : [[0, 0, 0.006, 0.01], [0, 0.07, 0.008, 0.007], [0, 0.12, o.variant === 'gouge' ? 0.012 : 0.01, 0.001]], 0.01, L ? 'diamond' : 'flat');
  g.pop();
  if (L > 0 && !stone) { iron(g, 0.7); aim(g, [-0.025, 0.013, 0], [1, 0, 0]); turn(g, [[0.0105, 0], [0.0105, 0.012]], { segs: pk(L, 4, 6, 10) }); g.pop(); }
});

// Wooden mallet for driving chisels and pegs.
def('mallet', { grip: [[-0.12, 0.05, 0, 1, 0, 0]], mass: 0.9 }, (g, o, L) => {
  g.set(M.WOOD, 0x8a6a48).ao(1);
  aim(g, [0.05, 0.05, -0.075], [0, 0, 1]); turn(g, [[0, 0], [0.046, 0, 1], [0.05, 0.01], [0.05, 0.14], [0.046, 0.15, 1], [0, 0.15]], { segs: pk(L, 6, 8, 14), wood: true, col: (y, r) => (r < 0.047 ? 0x6a5236 : 0x8a6a48) }); g.pop();
  g.hex(ASH_WOOD); haft(g, [-0.24, 0.05, 0], [0.05, 0.05, 0], 0.014, L, 0, 0.6);
});
