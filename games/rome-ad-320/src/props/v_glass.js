// Vessels 5: blown glass of the fourth century (bottle, flask, beaker, toilet bottle).
import { M } from '../core/mats.js';
import { category } from './reg.js';
import { shade, TAU } from './lib.js';
import { vessel } from './turn.js';
import { ball } from './solid.js';
import { handle, contents } from './v_table.js';

const def = category('vessels');
const GREEN = 0xa9c2a0, OLIVE = 0xb4bd84;                       // natural bluish green; the yellow-green of late glass
function glass(g, o, L, prof, hex, extra = {}) {
  g.set(M.GLASS, hex).ao(1);
  return vessel(g, prof, L, { wall: 0.002, i0: 1, inTint: shade(hex, 0.92), inAo: 0.85, vs: 0.2, ...extra });
}

// Cylindrical bottle with a broad strap handle (Isings 126): oil and wine for the table.
def('glass_bottle', { grip: [[0, 0.19, -0.05, 0, 1, 0]], mass: 1.5 }, (g, o, L) => {
  const hex = o.tint ?? GREEN, prof = [[0, 0.004], [0.03, 0.002], [0.047, 0], [0.05, 0.006], [0.05, 0.145], [0.042, 0.163], [0.02, 0.174], [0.016, 0.182], [0.016, 0.222], [0.028, 0.232, 1], [0.027, 0.24]];
  const v = glass(g, o, L, prof, hex, { depth: 0.06 });
  g.set(M.GLASS, hex); handle(g, [[0, 0.226, -0.016], [0, 0.232, -0.043], [0, 0.2, -0.052], [0, 0.166, -0.046]], 0.007, L, [1, 0, 0], [0.45, 1.9]);
  contents(g, o, L, v, prof, 0.002, 'oil', 0.5);
});

// Globular flask with a tall funnel neck (Isings 104).
def('glass_flask', { grip: [[0, 0.12, 0.014, 0, 1, 0]], mass: 0.5 }, (g, o, L) => {
  const prof = [[0, 0.005], [0.018, 0.001], [0.03, 0.004], [0.048, 0.03], [0.05, 0.052], [0.036, 0.082], [0.014, 0.098], [0.012, 0.115], [0.02, 0.15], [0.031, 0.17]];
  const v = glass(g, o, L, prof, o.tint ?? OLIVE, { depth: 0.07 });
  contents(g, o, L, v, prof, 0.002, 'wine', 0.2);
});

// Conical drinking beaker with blue blobs (Isings 106): the wine glass of the age. fill: 'wine'
def('glass_beaker', { grip: [[0, 0.06, 0.03, 0, 1, 0]], mass: 0.25 }, (g, o, L) => {
  const hex = o.tint ?? OLIVE, prof = [[0, 0.004], [0.012, 0.001], [0.017, 0.004], [0.028, 0.055], [0.036, 0.1], [0.039, 0.112]];
  const v = glass(g, o, L, prof, hex);
  if (L === 2) { g.set(M.GLASS, 0x2a4a8a); for (let i = 0; i < 9; i++) { const a = (Math.floor(i / 3) / 3 + (i % 3) * 0.035) * TAU, y = 0.062 + ((i % 3) === 1 ? 0.012 : 0), r = 0.0285 + (y - 0.055) * 0.19; ball(g, [Math.cos(a) * r, y, Math.sin(a) * r], 0.0035, 0.0035, 0.0035, { segs: 5, rings: 3 }); } }
  contents(g, o, L, v, prof, 0.002, 'wine', 0.7);
});

// Small toilet bottle for scented oil.
def('glass_unguent', { grip: [[0, 0.06, 0.008, 0, 1, 0]], mass: 0.08 }, (g, o, L) => {
  const prof = [[0, 0.002], [0.012, 0], [0.02, 0.012], [0.021, 0.026], [0.012, 0.042], [0.0065, 0.05], [0.0065, 0.086], [0.013, 0.092, 1], [0.012, 0.096]];
  glass(g, o, L, prof, o.tint ?? 0x9cc0c4, { depth: 0.03, segs: [5, 8, 14] });
});
