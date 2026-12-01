// Hands. Rest pose: hanging, palm towards the thigh (-x for the left hand), back of the hand outwards, thumb forward.
// Level 0: palm with heel and mounds, four fingers with knuckles (LFING at the knuckle line, LFING2 beyond the middle
// joint), a thumb (LTHUMB), nails painted by uv (see face_glsl.js). Level 1: a mitten with a thumb. Left built, right mirrored.
import { SkinGeo, CLS, SLOT, autoSkin } from '../skin.js';
import { B } from '../skeleton.js';
import { definePart } from '../parts.js';
import { sm, gs, clamp, table, sheet, pathTube, TAU } from './util.js';

export const SKIN_HAND = 4;                                 // material parameter A; B = 1 on fingers and thumb (uv: u = 0.5 on the nail side, v = 0 root .. 1 tip)
const AX = 0.175, KN = 0.752, PIP = 0.71;
// palm sections: [y, half-thickness, half-width, centre z]
const PALM = [[0.7405, 0.0088, 0.0395, 0.0015], [0.748, 0.0108, 0.041, 0.0015], [0.762, 0.0125, 0.0425, 0.0015], [0.785, 0.0145, 0.0425, 0.002], [0.81, 0.0165, 0.041, 0.003], [0.835, 0.0195, 0.036, 0.004], [0.85, 0.0222, 0.0298, 0.004], [0.866, 0.0228, 0.0292, 0.004]];
// fingers: [centre z, half-width, half-thickness, y of the tip]
const FINGERS = [[0.0315, 0.0092, 0.0082, 0.672], [0.0115, 0.0095, 0.0085, 0.665], [-0.008, 0.0088, 0.008, 0.671], [-0.0265, 0.0078, 0.0071, 0.688]];
const wrist = (x, y, z) => autoSkin('armL', x, Math.max(y, 0.78), z);          // forearm to hand; never the finger bones
function palm(g) {
  const ys = [0.7405, 0.748, 0.758, 0.77, 0.784, 0.798, 0.812, 0.826, 0.84, 0.853, 0.866], n = 22;
  sheet(g, ys.length, n + 1, (i, j) => {
    const y = ys[i], a = TAU * j / n - Math.PI, c = Math.cos(a), s = Math.sin(a), tx = table(PALM, y, 1), wz = table(PALM, y, 2), cz = table(PALM, y, 3);
    const e = 2 + 0.6 * sm(0.85, 0.81, y), r = (Math.abs(c / wz) ** e + Math.abs(s / tx) ** e) ** (-1 / e); let x = AX + s * r;
    const z = cz + c * r + (c > 0 ? 0.02 * gs(y - 0.815, 0.03) * c * c : 0), zz = z - cz;      // the web that carries the thumb
    if (s < 0) x -= sm(0, 0.4, -s) * (0.0045 * gs(y - 0.822, 0.02) * gs(zz - 0.02, 0.016) + 0.0035 * gs(y - 0.826, 0.022) * gs(zz + 0.022, 0.014) - 0.003 * gs(y - 0.79, 0.022) * gs(zz - 0.002, 0.02) + 0.002 * gs(y - 0.759, 0.008) * sm(0.04, 0.02, Math.abs(zz)));   // ball of the thumb, heel, the hollow, the pads under the fingers
    else { let k = 0; for (const f of FINGERS) k += gs(z - f[0], 0.006) * (0.0022 * gs(y - 0.757, 0.008) + 0.0007 * sm(0.84, 0.8, y) * sm(0.75, 0.77, y)); x += sm(0, 0.4, s) * k; }   // knuckles and the tendons behind them
    const k = sm(0.762, 0.742, y) * 0.85;                                                    // the end of the palm curls with the fingers
    return [x, y, z, j / n, y, k > 0 ? [B.LHAND, 1 - k, B.LFING, k] : wrist(x, y, z)];
  }, { cap0: [AX, 0.737, 0.0015] });
}
// weights of a finger: the knuckle keeps its volume (narrow blend on the back, wide on the palm side)
function fskin(i, x, y) {
  const back = sm(-0.004, 0.006, x - AX), t1 = clamp(0.5 + (KN - y) / (0.022 - 0.012 * back), 0, 1), t2 = clamp(0.5 + (PIP - y) / (0.018 - 0.01 * back), 0, 1);
  return [B.LHAND, 1 - t1, B.LFING, t1 * (1 - t2), B.LFING2, t1 * t2];
}
function finger(g, [z, rw, rt, tip]) {
  const ys = [0.761, 0.751, 0.74, 0.728, 0.717, PIP, ...[0.2, 0.42, 0.6, 0.78, 0.92].map((f) => PIP + (tip - PIP) * f)];
  const pts = ys.map((y) => { const f = (PIP - y) / (PIP - tip), k = 1 + 0.06 * gs(y - PIP, 0.007) + 0.04 * gs(y - 0.757, 0.01) + (f > 0 ? 0.035 * gs(f - 0.47, 0.1) : 0) - 0.1 * sm(0.3, 0.8, f) - 0.24 * sm(0.78, 0.95, f);
    return [AX - 0.0012 * sm(0.5, 1, f), y, z, rt * k * (1 - 0.1 * sm(0.55, 0.9, f)), rw * k]; });
  pathTube(g, pts, 8, [1, 0, 0], fskin, { cap1: [AX - 0.0012, tip, z], vOf: (i) => (ys[0] - ys[i]) / (ys[0] - tip) });
}
function thumb(g) {
  const P = [[0.172, 0.832, 0.026, 0.0125, 0.0135], [0.171, 0.812, 0.04, 0.0112, 0.0125], [0.17, 0.79, 0.05, 0.0102, 0.0112], [0.169, 0.771, 0.0555, 0.0088, 0.0098], [0.168, 0.757, 0.0585, 0.0092, 0.0102], [0.1675, 0.746, 0.0605, 0.0076, 0.0094], [0.167, 0.738, 0.0618, 0.0052, 0.0068]];
  const w = [[B.LHAND, 0.75, B.LTHUMB, 0.25], [B.LHAND, 0.3, B.LTHUMB, 0.7]];
  pathTube(g, P, 8, [0.35, 0, 1], (i) => w[i] || [B.LTHUMB, 1], { cap0: true, cap1: [0.1668, 0.7335, 0.0622], vOf: (i) => [0, 0.2, 0.42, 0.62, 0.76, 0.88, 0.96][i] });
}
// level 1: one mitten for the four fingers, a little curled, and a thumb; level 2: a tapering slab
function mitten(g, lod) {
  const R = lod === 1 ? [[0.674, 0.007, 0.03, -0.011], [0.712, 0.0095, 0.038, -0.004], [0.752, 0.0125, 0.042, 0], [0.795, 0.015, 0.042, 0], [0.835, 0.019, 0.036, 0], [0.862, 0.0215, 0.029, 0]] : [[0.675, 0.008, 0.032, -0.008], [0.77, 0.014, 0.042, 0], [0.86, 0.021, 0.03, 0]], n = lod === 1 ? 6 : 3;
  sheet(g, R.length, n + 1, (i, j) => { const [y, tx, wz, dx] = R[i], a = TAU * (j + 0.5) / n - Math.PI, x = AX + dx + Math.sin(a) * tx * 1.25, z = 0.003 + Math.cos(a) * wz * 1.12; return [x, y, z, j / n, y, i === R.length - 1 ? wrist(x, y, z) : [B.LHAND, 1]]; }, { cap0: true });
  if (lod === 1) pathTube(g, [[0.171, 0.815, 0.038, 0.012], [0.169, 0.775, 0.054, 0.0098], [0.167, 0.74, 0.061, 0.007]], 4, [0.35, 0, 1], () => [B.LHAND, 1], { cap1: true });
}
definePart('hands', { region: 'hands', build(lod) {
  const g = new SkinGeo();
  if (lod === 0) { g.mat(CLS.SKIN, SLOT.SKIN, SKIN_HAND, 0); palm(g); g.mat(CLS.SKIN, SLOT.SKIN, SKIN_HAND, 1); for (const f of FINGERS) finger(g, f); thumb(g); }
  else { g.mat(CLS.SKIN, SLOT.SKIN, SKIN_HAND, 0); mitten(g, lod); }
  g.mirror(); return g.normals().finish();
} });
