// The envelope of the body in the rest pose: cross-sections of trunk and limbs that the body meshes fill and
// the garments clear. Body and clothes are built by different hands against these numbers:
//   - the surface of the body stays within 5 mm of the envelope (it may sink below it between muscles);
//   - cloth worn on the body keeps at least 8 mm outside it.
// build: 'm' (adult man, the reference), 'f' (adult woman: narrower shoulders, fuller hips and chest).
// Children and the old use the same meshes with bone scales (see solveHuman: s, girth, headK). Pure data.
const lerp = (a, b, t) => a + (b - a) * t;
function sample(tab, y) {                       // rows sorted by y ascending: [y, v1, v2, ...]
  if (y <= tab[0][0]) return tab[0]; const n = tab.length; if (y >= tab[n - 1][0]) return tab[n - 1];
  let i = 1; while (tab[i][0] < y) i++; const a = tab[i - 1], b = tab[i], t = (y - a[0]) / (b[0] - a[0]); return a.map((v, k) => lerp(v, b[k], t));
}
// trunk: [y, half-width, front z, back z]  (the trunk is an oval from back z to front z; arms are separate)
const TRUNK = {
  m: [[0.82, 0.150, 0.085, -0.100], [0.86, 0.165, 0.095, -0.115], [0.92, 0.170, 0.100, -0.118], [1.00, 0.150, 0.100, -0.095], [1.06, 0.138, 0.098, -0.085], [1.14, 0.148, 0.105, -0.090],
    [1.24, 0.165, 0.118, -0.100], [1.32, 0.172, 0.118, -0.105], [1.38, 0.180, 0.105, -0.100], [1.43, 0.150, 0.080, -0.085], [1.47, 0.062, 0.058, -0.062]],
  f: [[0.82, 0.160, 0.085, -0.108], [0.86, 0.176, 0.097, -0.122], [0.92, 0.180, 0.100, -0.124], [1.00, 0.150, 0.096, -0.096], [1.08, 0.120, 0.090, -0.080], [1.16, 0.130, 0.100, -0.084],
    [1.26, 0.150, 0.128, -0.092], [1.33, 0.156, 0.112, -0.096], [1.38, 0.162, 0.098, -0.094], [1.43, 0.135, 0.076, -0.080], [1.47, 0.056, 0.054, -0.058]],
};
// arm hanging at x = 0.175: [y, rx (through the arm, body side to outside), rz (front to back), centre z]
const ARM = [[0.85, 0.022, 0.029, 0.004], [0.92, 0.031, 0.034, 0.004], [1.03, 0.040, 0.041, 0.003], [1.105, 0.037, 0.040, 0], [1.20, 0.044, 0.047, 0], [1.30, 0.047, 0.050, 0], [1.42, 0.052, 0.056, 0]];
// leg at x = 0.095: [y, rx, rz, centre z]
const LEG = {
  m: [[0.075, 0.034, 0.040, 0], [0.10, 0.034, 0.039, -0.002], [0.20, 0.040, 0.044, -0.006], [0.34, 0.050, 0.057, -0.012], [0.40, 0.050, 0.058, -0.008], [0.50, 0.053, 0.056, 0], [0.62, 0.064, 0.068, 0], [0.78, 0.078, 0.082, 0], [0.90, 0.082, 0.088, 0]],
  f: [[0.075, 0.032, 0.038, 0], [0.10, 0.032, 0.037, -0.002], [0.20, 0.038, 0.042, -0.006], [0.34, 0.048, 0.054, -0.012], [0.40, 0.048, 0.055, -0.008], [0.50, 0.052, 0.055, 0], [0.62, 0.066, 0.070, 0], [0.78, 0.082, 0.086, 0], [0.90, 0.086, 0.092, 0]],
};
// neck and head as ovals: [y, half-width, half-depth, centre z]
const HEADNECK = [[1.45, 0.058, 0.060, 0], [1.50, 0.050, 0.054, 0.004], [1.535, 0.058, 0.072, 0.014], [1.575, 0.073, 0.092, 0.018], [1.62, 0.078, 0.098, 0.016], [1.67, 0.073, 0.092, 0.012], [1.705, 0.052, 0.066, 0.010], [1.72, 0.0, 0.0, 0.010]];

export function trunk(build, y) { const r = sample(TRUNK[build] || TRUNK.m, y); return { rx: r[1], zf: r[2], zb: r[3], cz: (r[2] + r[3]) / 2, rz: (r[2] - r[3]) / 2 }; }
export function arm(y) { const r = sample(ARM, y); return { cx: 0.175, rx: r[1], rz: r[2], cz: r[3] }; }
export function leg(build, y) { const r = sample(LEG[build] || LEG.m, y); return { cx: 0.095, rx: r[1], rz: r[2], cz: r[3] }; }
export function headNeck(y) { const r = sample(HEADNECK, y); return { rx: r[1], rz: r[2], cz: r[3] }; }
// Radius of the trunk envelope at height y in the direction of angle a (0 = forward, pi/2 = the figure's left).
export function trunkRadius(build, y, a) { const t = trunk(build, y), c = Math.cos(a), s = Math.sin(a), rz = c >= 0 ? t.zf : -t.zb; return 1 / Math.hypot(c / Math.max(rz, 1e-3), s / Math.max(t.rx, 1e-3)); }
