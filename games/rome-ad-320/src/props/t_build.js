// Tools 3: the building site (trowel, plumb line, set square, level, shovel, pick, hod, ladder).
import { M, C } from '../core/mats.js';
import { category } from './reg.js';
import { pk } from './lib.js';
import { turn } from './turn.js';
import { pipe, plank, beam } from './solid.js';
import { plate, blade, ribbon } from './flat.js';
import { fillTop } from './fill.js';
import { haft, ASH_WOOD, GRIP } from './t_smith.js';

const def = category('tools');
const iron = (g, polish = 0.5) => g.set(M.IRON, C.iron).ao(polish);
const flat = (g, pts, t, y = 0) => { g.push().translate(0, y, 0).rotX(Math.PI / 2); plate(g, pts.map((p) => [p[0], p[1]]), -t, 0, t ? {} : { caps: 2, walls: false }); g.pop(); };   // outline in (x, z), lying

// Mason's trowel: a leaf-shaped blade on a cranked tang.
def('trowel', { grip: [[-0.1, 0.035, 0, 1, 0, 0]], mass: 0.35 }, (g, o, L) => {
  iron(g, 0.85); flat(g, [[0, -0.02], [0.06, -0.045], [0.17, 0], [0.06, 0.045], [0, 0.02]], L ? 0.002 : 0, 0);
  iron(g, 0.5); if (L > 0) pipe(g, [[0.02, 0.002, 0], [-0.02, 0.01, 0], [-0.04, 0.034, 0]], 0.005, { segs: pk(L, 3, 4, 6), cap: 0 });
  g.set(M.WOOD, ASH_WOOD).ao(1); haft(g, [-0.16, 0.035, 0], [-0.035, 0.035, 0], 0.013, L, 0, 1);
});

// Plumb line: a bronze bob on its cord, hung from a small wooden block.
def('plumb_line', { grip: [[0, 0.62, 0, 1, 0, 0]], mass: 0.4, at: { hang: [0, 0.62, 0] } }, (g, o, L) => {
  g.set(M.BRONZE, C.bronze).ao(0.7); turn(g, [[0, 0], [0.012, 0.03], [0.02, 0.055], [0.008, 0.062], [0.006, 0.07], [0, 0.07]], { segs: pk(L, 4, 6, 12) });
  g.set(M.ROPE, 0xb9a57c).ao(1); pipe(g, [[0, 0.068, 0], [0, 0.6, 0]], 0.0015, { segs: 3, cap: 0 });
  g.set(M.WOOD, ASH_WOOD); plank(g, -0.03, 0.6, -0.012, 0.03, 0.625, 0.012, L ? '' : 'y-y+');
});

// Set square (norma) of bronze, marked in digits.
def('set_square', { grip: [[0.12, 0.003, 0.015, 1, 0, 0]], mass: 0.4 }, (g, o, L) => {
  g.set(M.BRONZE, C.bronze).ao(0.75); flat(g, [[0, 0], [0.3, 0], [0.3, 0.035], [0.035, 0.035], [0.035, 0.2], [0, 0.2]], L ? 0.004 : 0, 0);
  if (L === 2) { g.set(M.ASH, 0x2a2622); for (let i = 1; i < 16; i++) g.quad([i * 0.0185, 0.0042, 0.035], [i * 0.0185 + 0.0008, 0.0042, 0.035], [i * 0.0185 + 0.0008, 0.0042, i % 4 ? 0.027 : 0.02], [i * 0.0185, 0.0042, i % 4 ? 0.027 : 0.02]); }
});

// Level (libella): an A-frame with a plumb line that falls on the mark when the feet stand level.
def('level', { grip: [[0, 0.3, 0, 0, 1, 0]], mass: 1.2 }, (g, o, L) => {
  g.set(M.WOOD, ASH_WOOD).ao(1);
  for (const s of [-1, 1]) beam(g, [s * 0.26, 0.004, 0], [0, 0.45, 0], 0.016, 0.03, { up: [0, 0, 1], caps: L > 0 });
  beam(g, [-0.15, 0.2, 0], [0.15, 0.2, 0], 0.016, 0.03, { up: [0, 0, 1], caps: false });
  if (L > 0) { g.set(M.ROPE, 0xb9a57c); pipe(g, [[0, 0.44, 0.012], [0, 0.14, 0.012]], 0.0015, { segs: 3, cap: 0 }); g.set(M.LEAD, C.lead).ao(0.6); g.push().translate(0, 0.1, 0.012); turn(g, [[0, 0], [0.012, 0.02], [0.004, 0.04], [0, 0.04]], { segs: pk(L, 4, 4, 8) }); g.pop(); }
});

// Shovel (pala): a wooden blade shod with iron.
def('shovel', { grip: [[-0.55, 0.02, 0, 1, 0, 0], [-0.05, 0.02, 0, 1, 0, 0]], carry: 'shoulder', mass: 2.2 }, (g, o, L) => {
  g.set(M.WOOD, ASH_WOOD).ao(1); haft(g, [-0.95, 0.018, 0], [0.2, 0.018, 0], 0.018, L, 0.15, 0.75);
  g.set(M.WOOD, 0x8a6a48); flat(g, [[0.15, -0.085], [0.4, -0.1], [0.4, 0.1], [0.15, 0.085], [0.1, 0.03], [0.1, -0.03]], L ? 0.014 : 0, L ? 0.013 : 0.02);
  iron(g, 0.85); flat(g, [[0.37, -0.103], [0.46, -0.09], [0.48, 0], [0.46, 0.09], [0.37, 0.103]], L ? 0.016 : 0, L ? 0.012 : 0.021);
});

// Pick (dolabra): point one way, cutting blade the other; the tool of quarrymen, miners and soldiers.
def('pick', { grip: [[-0.5, 0.025, 0, 1, 0, 0], [-0.15, 0.025, 0, 1, 0, 0]], carry: 'shoulder', mass: 3.2 }, (g, o, L) => {
  g.set(M.WOOD, ASH_WOOD).ao(1); haft(g, [-0.8, 0.025, 0], [0.06, 0.025, 0], 0.019, L, 0.1, 0.7, { ell: [0.8, 1.2] });
  iron(g, 0.45); g.box(0.0, 0.002, -0.028, 0.06, 0.048, 0.028, L ? '' : 'y-');
  g.push().translate(0.03, 0.025, 0.028).rotX(Math.PI / 2); blade(g, L ? [[0, 0, 0.022, 0.03], [0.005, 0.12, 0.014, 0.02], [0.02, 0.24, 0.002, 0.004]] : [[0, 0, 0.022], [0.02, 0.24, 0.002]], 0.02, L ? 'diamond' : 'flat'); g.pop();
  g.push().translate(0.03, 0.025, -0.028).rotX(-Math.PI / 2); blade(g, L ? [[0, 0, 0.02, 0.03], [0, 0.07, 0.03, 0.016], [0, 0.14, 0.045, 0.001]] : [[0, 0, 0.02], [0, 0.14, 0.045]], 0.02, L ? 'diamond' : 'flat'); g.pop();
});

// Hod: a wooden trough on a pole, carried on the shoulder up the scaffold. fill: mortar (default), rubble, lime
def('hod', { grip: [[-0.5, 0.02, 0, 1, 0, 0]], carry: 'shoulder', mass: 18, at: { top: 0.2 } }, (g, o, L) => {
  g.set(M.WOOD, ASH_WOOD).ao(1); haft(g, [-0.85, 0.02, 0], [0.3, 0.02, 0], 0.02, L, 0.2, 0.6);
  g.set(M.WOOD, 0x8a6a48);
  if (L === 0) plank(g, 0.02, 0.04, -0.15, 0.5, 0.18, 0.15, 'y+');
  else { plank(g, 0.02, 0.04, -0.15, 0.5, 0.058, 0.15); for (const s of [-1, 1]) plank(g, 0.02, 0.058, s * 0.143 - 0.008, 0.5, 0.18, s * 0.143 + 0.008, 'y-'); plank(g, 0.484, 0.058, -0.135, 0.5, 0.18, 0.135, 'z+z-y-', 2); }
  if (o.fill !== false) { g.push().translate(0.25, 0.13, 0).scale(1, 1, 0.58); fillTop(g, o.fill && o.fill !== true ? o.fill : 'mortar', 0.225, 0, L, { heap: 0.2 }); g.pop(); }
});

// Ladder. variant: 'short' (ten feet instead of sixteen)
def('ladder', { grip: [[0, 0.03, 0.2, 1, 0, 0], [0, 0.03, -0.2, 1, 0, 0]], carry: 'shoulder', mass: 14 }, (g, o, L) => {
  const len = o.variant === 'short' ? 3.0 : 4.8, n = Math.round(len / 0.3) - 1;
  g.set(M.WOOD, 0x9a7a52).ao(1);
  for (const s of [-1, 1]) plank(g, -len / 2, 0, s * 0.2 - 0.02, len / 2, 0.06, s * 0.2 + 0.02, L ? '' : 'y-');
  for (let i = 0; i < n; i++) { const x = -len / 2 + (i + 1) * len / (n + 1); if (L === 0 && i % 3) continue; if (L === 0) ribbon(g, [[x, 0.03, -0.2], [x, 0.03, 0.2]], 0.05, { side: [1, 0, 0] }); else pipe(g, [[x, 0.03, -0.19], [x, 0.03, 0.19]], 0.014, { segs: pk(L, 3, 4, 6), cap: 0, wood: true, col: (t) => (Math.abs(t - 0.5) < 0.3 ? GRIP : 0x9a7a52) }); }
});
