// Tools 7: small trades (shears, razor, needle and thread, cobbler's last) and the hand mill.
import { M, C } from '../core/mats.js';
import { category, assemble } from './reg.js';
import { pk, TAU } from './lib.js';
import { turn, pot } from './turn.js';
import { pipe, plank, ball } from './solid.js';
import { plate, blade, ribbon } from './flat.js';
import { GRIP } from './t_smith.js';

const def = category('tools');
const iron = (g, p = 0.5) => g.set(M.IRON, C.iron).ao(p);
export const LAVA = 0x5a5754;

// Spring shears (forfex): two blades joined by a bow - for cloth, wool, hair and beards.
def('shears', { grip: [[-0.03, 0.004, 0, 1, 0, 0]], mass: 0.25 }, (g, o, L) => {
  iron(g, 0.5);
  const bow = [[0.0, 0.004, 0.022], [-0.07, 0.004, 0.028], [-0.105, 0.004, 0.016], [-0.115, 0.004, 0], [-0.105, 0.004, -0.016], [-0.07, 0.004, -0.028], [0.0, 0.004, -0.022]];
  if (L === 0) ribbon(g, [bow[0], bow[3], bow[6]], 0.008, { side: [0, 1, 0] }); else pipe(g, bow, 0.004, { segs: pk(L, 3, 3, 5), sub: pk(L, 1, 1, 3), ell: [1.6, 0.6], cap: 0, ao: (t) => (Math.abs(t - 0.5) > 0.2 ? 0.9 : 0.45) });
  for (const s of [-1, 1]) { g.ao(0.85).push().translate(0, 0.004, s * 0.022).rotX(Math.PI / 2).rotZ(-Math.PI / 2 - s * 0.14); blade(g, [[0, 0, 0.011, 0.003], [-s * 0.003, 0.06, 0.009, 0.0025], [-s * 0.008, 0.11, 0.001, 0.001]], 0.003, L ? 'wedge' : 'flat'); g.pop(); }
});

// Razor (novacula): a broad iron blade with a bronze ring to hold it by.
def('razor', { grip: [[-0.03, 0.004, 0, 1, 0, 0]], mass: 0.1 }, (g, o, L) => {
  iron(g, 0.9); g.push().translate(0, 0.004, 0).rotX(Math.PI / 2); plate(g, [[-0.005, -0.012], [0.07, -0.03], [0.085, -0.01], [0.08, 0.018], [-0.005, 0.014]], L ? -0.0015 : 0, L ? 0.0015 : 0, L ? {} : { caps: 2, walls: false }); g.pop();
  g.set(M.BRONZE, C.bronze).ao(0.9); pipe(g, [[-0.005, 0.004, 0], [-0.03, 0.004, 0]], 0.004, { segs: pk(L, 3, 4, 6) });
  if (L > 0) { const p = Array.from({ length: 9 }, (_, i) => [-0.043 + Math.cos(i / 8 * TAU) * 0.013, 0.004, Math.sin(i / 8 * TAU) * 0.013]); pipe(g, p, 0.0028, { segs: pk(L, 3, 3, 5), cap: 0 }); }
});

// Needle and thread: a bone needle stuck through a ball of wound yarn. tint: the yarn
def('needle', { grip: [[0, 0.03, 0, 1, 0, 0]], mass: 0.05 }, (g, o, L) => {
  g.set(M.CLOTH, o.tint ?? 0x8a3b2c).ao(1); ball(g, [0, 0.022, 0], 0.024, 0.022, 0.024, { segs: pk(L, 5, 8, 12), rings: pk(L, 3, 4, 6) });
  g.set(M.FOOD, 0xe6dcc0); pipe(g, [[-0.05, 0.03, 0.004], [0.055, 0.036, -0.004]], [0.0022, 0.0006], { segs: pk(L, 3, 3, 5) });
});

// Cobbler's last: an iron foot on a stem, set in a block, on which the shoe is nailed up.
def('last', { grip: [[0, 0.3, 0, 0, 1, 0]], carry: 'two', mass: 9, at: { work: [0, 0.5, 0.02] } }, (g, o, L) => {
  g.set(M.WOOD, 0x7a5a3a).ao(1); plank(g, -0.14, 0, -0.14, 0.14, 0.16, 0.14, 'y-', 1);
  iron(g, 0.45); pipe(g, [[0, 0.14, 0], [0, 0.44, 0], [0, 0.47, 0.01]], [0.016, 0.012, 0.014], { segs: pk(L, 4, 5, 8), cap: 0 });
  g.ao(0.9); ball(g, [0, 0.49, 0.02], 0.038, 0.022, 0.1, { segs: pk(L, 5, 8, 12), rings: pk(L, 3, 4, 7), warp: (p) => [p[0] * (1 - 0.3 * Math.max(0, -p[2])) , p[1] > 0 ? p[1] * 0.5 : p[1], p[2]] });
});

// Rotary hand mill (mola manuaria): the upper stone turns on the lower by its upright handle. Parts: base, upper.
def('quern', { grip: [[0.17, 0.3, 0, 0, 1, 0]], carry: 'two', mass: 42, at: { top: 0.22 },
  parts: { base: { prop: 'quern_base', at: [0, 0, 0] }, upper: { prop: 'quern_upper', at: [0, 0.1, 0], pivot: [0, 0.1, 0], axis: [0, 1, 0] } } }, (g, o) => assemble(g, 'quern', o));
def('quern_base', { carry: 'two', mass: 22 }, (g, o, L) => {
  g.set(M.PORPHYRY, LAVA).ao(1); if (L === 0) return turn(g, [[0.21, 0], [0.21, 0.1]], { segs: 6 });
  pot(g, [[0, 0], [0.2, 0, 1], [0.21, 0.02], [0.21, 0.085], [0.19, 0.1, 1], [0, 0.115]], L, { segs: [6, 12, 22], keep: 4 });
  if (L > 0) { g.set(M.FOOD, 0xe9e2cf).ao(1); for (let i = 0; i < pk(L, 0, 5, 9); i++) { const a = i * 2.4; ball(g, [Math.cos(a) * 0.23, 0.006, Math.sin(a) * 0.23], 0.035, 0.006, 0.03, { segs: 5, rings: 2 }); } }
});
def('quern_upper', { grip: [[0.17, 0.2, 0, 0, 1, 0]], carry: 'two', mass: 20 }, (g, o, L) => {
  g.set(M.PORPHYRY, LAVA).ao(1);
  if (L === 0) { turn(g, [[0.205, 0], [0.205, 0.1, 1], [0, 0.1]], { segs: 6 }); g.set(M.WOOD, GRIP); return ribbon(g, [[0.17, 0.09, 0], [0.17, 0.25, 0]], 0.03, { side: [0.7, 0, 0.7] }); }
  pot(g, [[0.045, 0.012], [0.19, 0, 1], [0.205, 0.015], [0.205, 0.09], [0.19, 0.105, 1], [0.07, 0.1], [0.04, 0.06, 1], [0.03, 0.012]], L, { segs: [6, 12, 22], keep: 5 });
  g.set(M.WOOD, GRIP); pipe(g, [[0.17, 0.09, 0], [0.17, 0.25, 0]], 0.014, { segs: pk(L, 4, 5, 8), wood: true, cap: 2 });
  if (L > 0) { iron(g, 0.5); g.box(-0.04, 0.085, -0.008, 0.04, 0.1, 0.008); }
});
