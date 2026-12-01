// Horse, mule and donkey: the measurements of their bodies in the rest pose (standing square, +z forward, metres).
// The horse is the small, lean racer of the Roman circus (1.40 m at the withers, about fourteen hands);
// the mule the tall pack animal bred from a mare; the donkey the little grey ass of every mill and street.
//   body: rings from the buttock along the back and up the neck to the lips:
//         [dorsal y, z, ventral y, z, half-width, bones, ridge (peaked top), widest point 0 (belly) .. 1 (back)]
//   legF / legH: level slices of a leg from the top down: [y, z front, z back, half-width, centre x]
import { morph } from './qmorph.js';

const HORSE0 = {
  name: 'horse', h: 1.40, s: 1,
  spine: { pelvis: [1.28, -0.45], loin: [1.24, -0.18], chest: [1.20, 0.10], neck1: [1.08, 0.56], neck2: [1.40, 0.86], head: [1.665, 1.075], jaw: [1.60, 1.17], tail1: [1.31, -0.69], tail2: [1.19, -0.80], tail3: [1.02, -0.85] },
  ear: [0.058, 1.78, 1.10], earLen: 0.16, earW: 0.066,
  fore: { x: 0.15, sh: [0.96, 0.62], el: [0.82, 0.44], kn: [0.46, 0.46], fe: [0.17, 0.476], ft: [0, 0.525] },
  hind: { x: 0.16, hip: [1.10, -0.48], st: [0.84, -0.30], hk: [0.53, -0.66], fe: [0.17, -0.62], ft: [0, -0.565] },
  body: [
    [1.20, -0.755, 1.06, -0.755, 0.06, 'P'], [1.315, -0.70, 0.985, -0.71, 0.17, 'P', 0, 0.5, 0.7], [1.378, -0.55, 0.925, -0.56, 0.262, 'P', 0, 0.45, 0.6], [1.392, -0.40, 0.89, -0.40, 0.272, 'P', 0.25, 0.45, 0.62],
    [1.36, -0.22, 0.86, -0.22, 0.256, 'PL', 0.2, 0.5, 0.78], [1.325, -0.02, 0.812, -0.02, 0.274, 'L', 0.15, 0.45], [1.33, 0.18, 0.79, 0.18, 0.264, 'LC', 0.3, 0.45, 0.8], [1.385, 0.34, 0.785, 0.34, 0.238, 'C', 0.75, 0.4, 0.66],
    [1.40, 0.44, 0.795, 0.47, 0.222, 'C', 0.9, 0.36, 0.56], [1.39, 0.545, 0.80, 0.63, 0.215, 'C', 0.6, 0.38, 0.52], [1.405, 0.64, 0.87, 0.755, 0.195, 'CN', 0.45, 0.42, 0.56], [1.47, 0.745, 1.06, 0.84, 0.15, 'N', 0.4, 0.42, 0.72],
    [1.565, 0.86, 1.23, 0.965, 0.108, 'NM', 0.45, 0.45], [1.665, 0.97, 1.385, 1.08, 0.084, 'M', 0.45, 0.5], [1.745, 1.05, 1.51, 1.15, 0.072, 'MH', 0.3, 0.55],
    [1.775, 1.105, 1.545, 1.19, 0.086, 'H', 0, 0.6], [1.765, 1.18, 1.49, 1.245, 0.099, 'H', 0, 0.62], [1.71, 1.262, 1.462, 1.30, 0.092, 'H', 0, 0.6], [1.625, 1.36, 1.43, 1.385, 0.07, 'H', 0.2, 0.55],
    [1.535, 1.455, 1.375, 1.445, 0.058, 'H', 0.2, 0.5], [1.47, 1.535, 1.315, 1.49, 0.062, 'H', 0, 0.55], [1.425, 1.585, 1.295, 1.535, 0.056, 'H', 0, 0.5], [1.385, 1.60, 1.322, 1.575, 0.03, 'H', 0, 0.5]],
  headFrom: 15,                                                                   // first ring of the head
  eye: [0.088, 1.72, 1.215, 0.021], nostril: [0.034, 1.435, 1.585, 0.017], mouth: [1.325, 1.505, 1.35, 1.595],     // eye [x, y, z, r]; nostril [x, y, z, r]; mouth: corner [y, z] to the front of the lips [y, z]
  legF: [[1.02, 0.60, 0.36, 0.025, 0.146], [0.95, 0.66, 0.30, 0.05, 0.162], [0.87, 0.655, 0.305, 0.062, 0.166], [0.80, 0.60, 0.335, 0.062, 0.164], [0.74, 0.565, 0.36, 0.057, 0.158], [0.66, 0.545, 0.38, 0.05, 0.153],
    [0.56, 0.522, 0.402, 0.042, 0.15], [0.50, 0.518, 0.405, 0.043, 0.149], [0.46, 0.524, 0.40, 0.046, 0.148], [0.42, 0.514, 0.41, 0.04, 0.147], [0.36, 0.50, 0.432, 0.03, 0.146], [0.24, 0.50, 0.433, 0.029, 0.146],
    [0.19, 0.508, 0.427, 0.036, 0.146], [0.16, 0.514, 0.418, 0.04, 0.146], [0.12, 0.52, 0.442, 0.033, 0.146], [0.075, 0.548, 0.462, 0.04, 0.146]],
  hoofF: [[0.078, 0.552, 0.458, 0.042], [0.0, 0.59, 0.455, 0.056]],
  legH: [[1.12, -0.36, -0.62, 0.03, 0.162], [1.04, -0.26, -0.74, 0.07, 0.184], [0.96, -0.21, -0.775, 0.082, 0.19], [0.88, -0.20, -0.76, 0.082, 0.188], [0.81, -0.235, -0.725, 0.073, 0.184], [0.72, -0.33, -0.70, 0.06, 0.176],
    [0.62, -0.45, -0.70, 0.045, 0.17], [0.56, -0.52, -0.715, 0.038, 0.164], [0.53, -0.545, -0.728, 0.04, 0.162], [0.47, -0.56, -0.69, 0.04, 0.16], [0.40, -0.575, -0.665, 0.03, 0.158], [0.26, -0.58, -0.655, 0.029, 0.157],
    [0.20, -0.572, -0.66, 0.036, 0.157], [0.17, -0.566, -0.672, 0.04, 0.157], [0.12, -0.556, -0.646, 0.033, 0.157], [0.075, -0.528, -0.625, 0.04, 0.157]],
  hoofH: [[0.078, -0.524, -0.63, 0.042], [0.0, -0.492, -0.635, 0.054]],
  mane: { kind: 'fall', from: 9, to: 14, len: 0.16, forelock: 0.14 }, tail: { kind: 'full', len: 0.62 },
  // gaits: stride frequency (Hz) = f0 + f1 * speed; duty = share of the stride a hoof is down; change-over speeds (m/s)
  gait: { walk: [0.55, 0.3], trot: [1.0, 0.16], canter: [1.35, 0.06], gallop: [1.7, 0.045], vTrot: 2.3, vCanter: 5.2, vGallop: 8.0 },
  coat: { muzzleFrom: 20 },
};
export const HORSE = morph(HORSE0, { neckLen: 0.87 });
// The mule: its dam's frame, its sire's head and ears; a short upright mane, a thin tail, narrow upright hooves.
export const MULE = morph(HORSE, { name: 'mule', h: 1.38, k: 0.985, headK: 1.1, earLen: 0.25, earW: 0.05, neckDown: 0.1, withers: -0.025, girth: 1.04,
  mane: { kind: 'upright', from: 10, to: 14, len: 0.07, forelock: 0 }, tail: { kind: 'thin', len: 0.5 }, hoofK: 0.88, coat: { eyeRim: 0 },
  gait: { walk: [0.55, 0.3], trot: [1.0, 0.16], canter: [1.35, 0.06], gallop: [1.7, 0.045], vTrot: 2.2, vCanter: 5.0, vGallop: 9.5 } });
// The donkey: small, big-headed, the neck carried low and straight, a flat back, long ears, a tufted tail.
export const DONKEY = morph(HORSE, { name: 'donkey', h: 1.08, k: 0.77, headK: 1.2, earLen: 0.27, earW: 0.052, neckDown: 0.3, withers: -0.045, girth: 1.06, legK: 0.94,
  mane: { kind: 'upright', from: 10, to: 14, len: 0.055, forelock: 0 }, tail: { kind: 'tuft', len: 0.42 }, hoofK: 0.8,
  gait: { walk: [0.7, 0.4], trot: [1.3, 0.22], canter: [1.7, 0.08], gallop: [1.9, 0.06], vTrot: 1.9, vCanter: 4.2, vGallop: 9.5 }, coat: { belly: true, stripe: true } });
