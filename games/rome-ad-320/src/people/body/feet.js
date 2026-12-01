// Feet. The sole is at y = 0, the heel at z = -0.06, the toes reach z = 0.19; the ankle bones belong to the shin.
// Level 0: heel, arch (inner side), instep, ball, a separate big toe and four toes, all following LTOE.
// Left foot built (its inner side is -x), right mirrored.
import { SkinGeo, CLS, SLOT, autoSkin } from '../skin.js';
import { definePart } from '../parts.js';
import { sm, gs, table, sheet, pathTube, coarse, TAU } from './util.js';

export const SKIN_FOOT = 5;                                 // material parameter A; B = 1 on the toes (uv as on the fingers: u = 0.5 on the nail, v = 0 root .. 1 tip)
const LX = 0.095;
// sections across the foot: [z, half-width, height of the top, centre x - LX]
const FOOT = [[-0.0615, 0.008, 0.03, 0], [-0.056, 0.02, 0.05, 0], [-0.042, 0.027, 0.066, 0], [-0.022, 0.031, 0.08, 0], [0, 0.033, 0.09, 0.001], [0.02, 0.0355, 0.083, 0.002], [0.04, 0.0385, 0.066, 0.003],
  [0.062, 0.042, 0.05, 0.004], [0.085, 0.0455, 0.037, 0.005], [0.105, 0.0475, 0.029, 0.005], [0.119, 0.047, 0.0245, 0.005], [0.129, 0.0462, 0.0185, 0.005], [0.15, 0.044, 0.02, 0.006], [0.186, 0.03, 0.013, 0.004]];
const skin = (x, y, z) => autoSkin('legL', x, y, z);
function body(g, zs, n) {
  sheet(g, zs.length, n + 1, (i, j) => {
    const z = zs[i], w = table(FOOT, z, 1), h = table(FOOT, z, 2), cx = LX + table(FOOT, z, 3), a = TAU * j / n - Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
    const pinch = 1 - 0.16 * sm(0.045, 0.075, h / 2 + h / 2 * s) * gs(z, 0.04);                    // under the ankle the foot narrows into the leg
    const x = cx + w * pinch * Math.sign(c) * Math.abs(c) ** 0.8; let y = h / 2 + h / 2 * Math.sign(s) * Math.abs(s) ** (s > 0 ? 1 : 0.45);
    const q = (x - cx) / w;                                                                         // -1 inner edge .. 1 outer edge
    if (s < 0) y += -s * (0.014 * gs(z - 0.03, 0.036) * sm(0.35, -0.9, q) + 0.003 * gs(z - 0.035, 0.03));   // the arch, high on the inner side
    else y -= s * 0.01 * sm(0.0, 0.9, q) * sm(0.0, 0.05, z) * sm(0.13, 0.06, z);                    // the back of the foot falls away to the outside
    return [x, Math.max(y, 0), z, j / n, (z + 0.06) / 0.25, skin(x, Math.max(y, 0), z)];
  }, { cap0: true, cap1: true });
}
// toes: [centre x - LX, half-width, half-height, z of the tip]
const TOES = [[-0.031, 0.0125, 0.0105, 0.189], [-0.008, 0.0086, 0.0082, 0.184], [0.0095, 0.0082, 0.0078, 0.176], [0.0255, 0.0077, 0.0074, 0.166], [0.0395, 0.0072, 0.007, 0.154]];
function toe(g, [dx, w, h, tip], seg) {
  const z0 = 0.1, fs = [0, 0.3, 0.55, 0.78, 0.93], pts = fs.map((f) => { const k = 1 + 0.08 * gs(f - 0.82, 0.14) - 0.3 * sm(0.85, 1, f) - 0.12 * gs(f - 0.5, 0.16);
    return [LX + dx, h * (1 + 0.3 * sm(0.3, 0, f)) * k + 0.0015 + 0.003 * sm(0.4, 0, f), z0 + (tip - z0) * f, h * k * (1 + 0.3 * sm(0.3, 0, f)), w * k]; });
  pathTube(g, pts, seg, [0, 1, 0], (i, x, y, z) => skin(x, Math.min(y, 0.04), z), { cap1: [LX + dx, h + 0.001, tip], vOf: (i) => fs[i] });
}
definePart('feet', { region: 'feet', build(lod) {
  const g = new SkinGeo(); g.mat(CLS.SKIN, SLOT.SKIN, SKIN_FOOT, 0);
  if (lod === 0) { body(g, FOOT.slice(0, 12).map((r) => r[0]), 14); g.mat(CLS.SKIN, SLOT.SKIN, SKIN_FOOT, 1); TOES.forEach((t, i) => toe(g, t, i ? 6 : 8)); }
  else if (lod === 1) body(g, [-0.059, -0.03, 0.01, 0.05, 0.105, 0.155, 0.186], 6);
  else body(g, [-0.058, 0.04, 0.184], 4);
  g.mirror(); return coarse(g, lod).normals().finish();
} });
