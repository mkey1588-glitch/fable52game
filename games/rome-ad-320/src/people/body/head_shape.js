// The form of a head: twelve section curves lofted from the neck to the crown, and on them the features of the
// face as displacements. One parametric head; every face is a set of numbers (see heads.js). Pure.
// A point is addressed by (t, a): t = position between the section curves (0 = ring inside the neck, 2 = the jaw
// line, 4 = mouth, 7 = eyes, 8 = brow, 11 = crown), a = angle round the head (0 = front, + towards the figure's left).
import { sm, gs, clamp } from './util.js';

const Z0 = 0.012, H = Math.PI / 2;
// [y in front, y at the side, y behind, radius in front, half-width, radius behind, squareness]
const ROWS = [
  [1.512, 1.525, 1.535, 0.038, 0.045, 0.042, 2.0],     // 0 inside the neck
  [1.499, 1.530, 1.540, 0.062, 0.050, 0.046, 2.1],     // 1 under the chin and the jaw
  [1.494, 1.538, 1.548, 0.082, 0.056, 0.054, 1.9],     // 2 the lower edge of the jaw: chin .. angle .. nape
  [1.508, 1.552, 1.558, 0.085, 0.060, 0.062, 1.8],     // 3 chin
  [1.535, 1.568, 1.572, 0.088, 0.066, 0.080, 1.7],    // 4 mouth
  [1.563, 1.585, 1.588, 0.088, 0.0705, 0.088, 1.75],    // 5 under the nose
  [1.590, 1.600, 1.603, 0.086, 0.074, 0.092, 2.0],    // 6 cheekbones
  [1.615, 1.618, 1.620, 0.084, 0.0765, 0.096, 2.15],    // 7 eyes
  [1.638, 1.640, 1.640, 0.094, 0.0775, 0.098, 2.3],   // 8 brow
  [1.672, 1.672, 1.672, 0.088, 0.074, 0.094, 2.25],    // 9 forehead
  [1.700, 1.700, 1.700, 0.069, 0.056, 0.070, 2.1],     // 10
  [1.7175, 1.7175, 1.7175, 0.03, 0.025, 0.03, 2.0],     // 11 crown
];
export const NK = ROWS.length;
// what makes one face differ from another (all optional; lengths in metres, factors about 1)
export const FACE0 = { jawW: 1, jawN: 0, chinZ: 0, chinY: 0, skullW: 1, skullD: 1, cheekW: 1, foreheadZ: 0, browZ: 0,
  nose: 0.031, noseW: 1, hump: 0, noseTipY: 1.577, socket: 0.0085, brow: 0.003, cheek: 0.004, hollow: 0.001, lipU: 0.0038, lipL: 0.0042, chin: 0.004, fold: 0.0008, jawM: 0.0015,
  earS: 1, earOut: 1, male: 1 };
export function rowsFor(P) {
  const R = ROWS.map((r) => r.slice());
  for (const k of [1, 2, 3, 4]) R[k][4] *= P.jawW; R[5][4] *= (1 + P.jawW) / 2 * P.cheekW; R[6][4] *= P.cheekW;
  for (const k of [1, 2, 3]) R[k][6] += P.jawN;
  R[1][3] += P.chinZ * 0.6; R[2][3] += P.chinZ; R[3][3] += P.chinZ; R[1][0] -= P.chinY; R[2][0] -= P.chinY; R[3][0] -= P.chinY * 0.6;
  for (const k of [7, 8, 9, 10]) R[k][4] *= P.skullW; for (const k of [5, 6, 7, 8, 9, 10]) R[k][5] *= P.skullD;
  R[8][3] += P.browZ; R[9][3] += P.foreheadZ; R[10][3] += P.foreheadZ * 0.5;
  return R;
}
const cr = (p0, p1, p2, p3, u) => 0.5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u * u * u);
function ring(r, a, o) {                                         // radius and height of one section curve at angle a
  const c = Math.cos(a), s = Math.sin(a), d = c >= 0 ? r[3] : r[5], n = r[6], aa = Math.abs(a);
  o[0] = (Math.abs(c / d) ** n + Math.abs(s / r[4]) ** n) ** (-1 / n);
  o[1] = aa <= H ? r[0] + (r[1] - r[0]) * sm(0.25, 1, aa / H) : r[1] + (r[2] - r[1]) * sm(0, 1, (aa - H) / H);
}
const q = [[0, 0], [0, 0], [0, 0], [0, 0]];
// the lofted surface without features: [x, y, z]
export function base(R, t, a, out = [0, 0, 0]) {
  const k = clamp(Math.floor(t), 0, NK - 2), u = t - k; for (let i = 0; i < 4; i++) ring(R[clamp(k - 1 + i, 0, NK - 1)], a, q[i]);
  const rad = cr(q[0][0], q[1][0], q[2][0], q[3][0], u), y = cr(q[0][1], q[1][1], q[2][1], q[3][1], u);
  out[0] = Math.sin(a) * rad; out[1] = y; out[2] = Z0 + Math.cos(a) * rad; return out;
}
// t of the grid row whose height in front is y (for t >= 2: from the jaw line up)
export function tOfY(R, y) { let lo = 2, hi = NK - 1; const p = [0, 0, 0]; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (base(R, m, 0, p)[1] < y) lo = m; else hi = m; } return (lo + hi) / 2; }
const seg = (x, y, x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, u = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(x - x0 - dx * u, y - y0 - dy * u); };
// the features: displacement [dx, dy, dz] at the place (xr, yr) of the reference face, angle a
export function features(P, xr, yr, a, o = [0, 0, 0]) {
  const F = sm(0.15, 0.55, Math.cos(a)), ax = Math.abs(xr), sx = xr < 0 ? -1 : 1, aa = Math.abs(a); let dx = 0, dz = 0;
  if (F > 0) {
    // nose: ridge from between the eyes to the tip, wings, the hollows under them
    const nt = P.noseTipY, hn = (yr >= nt ? P.nose * clamp((1.632 - yr) / (1.632 - nt), 0, 1) ** 1.15 : P.nose * sm(1.5605, nt, yr)) + P.hump * gs(yr - 1.607, 0.009);
    const wn = (0.0062 + 0.0056 * sm(1.63, nt, yr)) * P.noseW;
    dz += hn * (0.8 * Math.exp(-((ax / wn) ** 2.2)) + 0.2 * gs(ax, wn * 2.4));
    dz += 0.0085 * P.noseW * gs(Math.hypot(ax - 0.0125 * P.noseW, (yr - 1.5735) * 1.15), 0.0062) - 0.003 * gs(Math.hypot(ax - 0.007, yr - 1.5665), 0.004);
    // eye: socket, the ball under the lids, the fold of the upper lid
    const ex = ax - 0.032, ey = yr - 1.615, d2 = ex * ex + ey * ey, rb = 0.0125;
    dz -= P.socket * gs(Math.hypot(ex / 1.35, ey), 0.0155); if (d2 < rb * rb) dz += Math.max(0, Math.sqrt(rb * rb - d2) - (rb - 0.0048));
    dz -= 0.0012 * gs(ey - (0.0095 - 22 * ex * ex), 0.0022) * sm(0.017, 0.012, Math.abs(ex));
    // brow ridge and the knob between the brows
    dz += P.brow * (gs(yr - (1.6375 + 0.003 * sm(0.01, 0.035, ax) - 0.004 * sm(0.035, 0.06, ax)), 0.0075) * sm(0.006, 0.02, ax) * sm(0.064, 0.045, ax) + 0.6 * gs(ax, 0.011) * gs(yr - 1.641, 0.009));
    // cheekbone, the hollow of the cheek
    const cb = P.cheek * gs(Math.hypot(ax - 0.05, yr - 1.589), 0.02), ho = P.hollow * gs(Math.hypot(ax - 0.047, (yr - 1.553) * 0.8), 0.02);
    dx += sx * (cb * 0.6 - ho * 0.7); dz += cb * 0.8 - ho * 0.5;
    // mouth: lips, their parting, the groove under the nose, the fold under the lower lip, the ball of the chin
    const mm = Math.max(0, 1 - (ax / 0.0265) ** 2) ** 0.7, ph = sm(1.546, 1.551, yr) * sm(1.566, 1.56, yr);
    dz += P.lipU * gs(yr - 1.5415, 0.0048) * mm + P.lipL * gs(yr - 1.5292, 0.0052) * mm * (1 - 0.2 * gs(ax, 0.004)) - 0.0028 * gs(yr - 1.535, 0.002) * Math.sqrt(mm);
    dz += 0.002 * gs(ax, 0.02) * gs(yr - 1.553, 0.012) + ph * (0.0008 * gs(ax - 0.0055, 0.0025) - 0.0016 * gs(ax, 0.0035));
    dz += P.chin * gs(Math.hypot(ax, yr - 1.506), 0.015) - 0.0035 * gs(yr - 1.5195, 0.0055) * gs(ax, 0.02) - 0.002 * gs(Math.hypot(ax - 0.027, yr - 1.535), 0.005);
    dz -= P.fold * gs(seg(ax, yr, 0.0175, 1.571, 0.031, 1.532), 0.0045);
    dx *= F; dz *= F;
  }
  const rad = P.jawM * gs(aa - 1.25, 0.3) * gs(yr - 1.552, 0.02) - 0.002 * gs(aa - 1.0, 0.3) * gs(yr - 1.648, 0.022);   // the chewing muscle, the temple
  o[0] = dx + Math.sin(a) * rad; o[1] = 0; o[2] = dz + Math.cos(a) * rad; return o;
}
export const REF = ROWS;
