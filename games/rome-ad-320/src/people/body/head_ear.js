// Ears: a shell standing off the side of the head: the rolled rim (helix), the groove inside it, the inner
// ridge, the deep bowl, the lobe; closed behind. The left ear is built, the right mirrored.
import { CLS, SLOT } from '../skin.js';
import { B } from '../skeleton.js';
import { sheet, sm, TAU } from './util.js';

// rings from the attachment behind, over the rim, in to the bowl: [rho, stand-off at the back, stand-off in front]
const RINGS = [[0.55, -0.001, -0.001], [1, 0.0135, 0.0035], [0.93, 0.017, 0.0055], [0.78, 0.012, 0.0035], [0.6, 0.0135, 0.005], [0.36, 0.0035, 0.0015]];
export function ears(g, P, lod) {
  if (lod === 2) return;
  const from = g.nv, S = P.earS, xh = 0.0748 * P.skullW, cy = 1.606, cz = 0.002, tilt = 0.28, ct = Math.cos(tilt), st = Math.sin(tilt);
  const rings = lod === 0 ? RINGS : [RINGS[0], RINGS[1], RINGS[4]], n = lod === 0 ? 14 : 6, H = [B.HEAD, 1];
  const at = (rho, th, ob, of) => {
    const c = Math.cos(th), s = Math.sin(th), back = sm(-0.9, 0.7, -c), lobe = sm(-0.55, -0.95, s);
    const ez = rho * (c > 0 ? 0.0125 : 0.0185) * S * c * (1 - 0.22 * lobe), ey = rho * (s > 0 ? 0.032 : 0.03) * S * s;
    const off = (of + (ob - of) * back) * P.earOut, flat = 0.0045 * P.earOut * (0.4 + 0.6 * rho);                // the lobe is soft and flat
    return [xh + off + (flat - off) * lobe * 0.85, cy + ey * ct + ez * st, cz + ez * ct - ey * st, 0.915 + 0.05 * rho, 0.56 + 0.1 * rho * s, H];
  };
  g.mat(CLS.SKIN, SLOT.SKIN, 1, 2);                                   // B = 2 marks the ear for the painter
  sheet(g, rings.length, n + 1, (i, j) => at(rings[i][0], TAU * j / n, rings[i][1], rings[i][2]), { cap1: at(0, 0, 0.0005, 0.0005).slice(0, 3), out: [0, cy, cz] });
  g.mirror(from);
}
