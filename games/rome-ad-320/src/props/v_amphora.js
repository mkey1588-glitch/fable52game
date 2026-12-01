// Vessels 1: transport amphorae current in Rome about AD 320.
import { M } from '../core/mats.js';
import { category } from './reg.js';
import { pk, shade } from './lib.js';
import { vessel } from './turn.js';
import { pipe } from './solid.js';
import { ribbon, ngon } from './flat.js';

const def = category('vessels');

// body profile (bottom to rim), handle path for the +x side (mirrored for the other), handle radius, clay colour
function amphora(g, o, L, prof, hpath, hr, clay, wall = 0.012) {
  const hex = o.tint ?? clay;
  g.set(M.POTTERY, hex).ao(1);
  const v = vessel(g, prof, L, { wall, depth: 0.09, inTint: shade(hex, 0.45), inAo: 0.35, segs: [6, 10, 28], col: (y, r, t) => shade(hex, 0.86 + 0.14 * Math.min(1, t * 3)) });
  g.hex(hex);
  for (const s of [1, -1]) {
    const p = hpath.map((q) => [q[0] * s, q[1], q[2] || 0]);
    if (L === 0) ribbon(g, [p[0], p[p.length >> 1], p[p.length - 1]], hr * 2.4, { side: [0, 0, 1] });
    else pipe(g, p, hr, { segs: pk(L, 0, 5, 8), sub: pk(L, 1, 2, 4), cap: 0, ell: [0.75, 1.3], up: [0, 0, 1] });
  }
  if (o.fill && L > 0) { g.set(M.PLASTER, 0xd8d0c0).ao(0.8); ngon(g, v.rim[0], pk(L, 0, 8, 14), v.rim[1] - 0.012); }   // stopper sealed with lime
  return g;
}

// Baetican oil amphora of the late form (Dressel 23), the small successor of the great globular Dressel 20
// that is `variant: 'dressel20'` - old jars of that kind were still in use as containers.
def('amphora_oil', { grip: [[0.1, 0.5, 0, 0, 1, 0], [-0.1, 0.5, 0, 0, 1, 0]], carry: 'shoulder', mass: 38 }, (g, o, L) => {
  const k = o.variant === 'dressel20' ? 1.3 : 1;
  const prof = [[0.012, 0], [0.03, 0.012], [0.11, 0.06], [0.185, 0.16], [0.213, 0.28], [0.195, 0.39], [0.14, 0.465], [0.08, 0.505], [0.058, 0.53], [0.056, 0.57], [0.066, 0.585], [0.075, 0.6], [0.068, 0.615]];
  const hp = [[0.058, 0.575], [0.115, 0.585], [0.15, 0.53], [0.15, 0.46]];
  g.push().scale(k); amphora(g, o, L, prof, hp, 0.019, 0xc9a57a, 0.014); g.pop();
});

// The long African amphora (Keay 25 / Africana III): Tunisian oil and fish sauce; red clay under a pale skin.
def('amphora_african', { grip: [[0.07, 0.92, 0, 0, 1, 0], [0, 0.12, 0, 0, 1, 0]], carry: 'shoulder', mass: 42 }, (g, o, L) => {
  const prof = [[0.012, 0], [0.022, 0.05], [0.03, 0.12], [0.075, 0.2], [0.128, 0.3], [0.138, 0.45], [0.138, 0.66], [0.128, 0.76], [0.08, 0.84], [0.05, 0.9], [0.046, 0.98], [0.056, 1.05], [0.07, 1.075], [0.066, 1.09]];
  amphora(g, o, L, prof, [[0.048, 0.99], [0.088, 0.985], [0.1, 0.92], [0.085, 0.845]], 0.015, 0xd9bfa2);
});

// The small flat-based wine jar of the fourth century (the Keay 52 / Empoli family): regional Italian wine.
def('amphora_wine', { grip: [[0.07, 0.4, 0, 0, 1, 0]], carry: 'shoulder', mass: 16 }, (g, o, L) => {
  const prof = [[0, 0.004], [0.04, 0.004, 1], [0.05, 0], [0.056, 0.012], [0.1, 0.09], [0.14, 0.2], [0.142, 0.27], [0.11, 0.345], [0.055, 0.395], [0.04, 0.42], [0.038, 0.47], [0.047, 0.488], [0.05, 0.5]];
  amphora(g, o, L, prof, [[0.04, 0.465], [0.08, 0.47], [0.11, 0.41], [0.118, 0.34]], 0.014, 0xd8b98c, 0.009);
});

// Aegean wine amphora (Kapitan II): long neck, tall peaked handles, hollow foot - common in the city's cellars.
def('amphora_aegean', { grip: [[0.09, 0.72, 0, 0, 1, 0], [0, 0.06, 0, 0, 1, 0]], carry: 'shoulder', mass: 30 }, (g, o, L) => {
  const prof = [[0.045, 0], [0.04, 0.03], [0.034, 0.08], [0.07, 0.14], [0.125, 0.25], [0.135, 0.36], [0.115, 0.45], [0.06, 0.52], [0.042, 0.56], [0.04, 0.7], [0.048, 0.735], [0.058, 0.745], [0.055, 0.76]];
  amphora(g, o, L, prof, [[0.042, 0.7], [0.058, 0.775], [0.08, 0.805], [0.1, 0.775], [0.108, 0.62], [0.1, 0.47]], 0.015, 0xb8683e, 0.01);
});
