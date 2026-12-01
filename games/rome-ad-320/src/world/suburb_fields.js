// The patchwork of the open country as the terrain shader paints it (suburb_glsl_fields.js), worked out again in
// JS: the same hashes, the same arithmetic - so that trees, vines and hedges can be built where they are painted.
// Pure. Keep the two files in step.
import { hash2i } from '../core/util.js';
import { geoAt } from './suburb_geo.js';
import { LAND_RS } from './suburb_glsl_fields.js';

export const hI = (x, y) => (hash2i(x, y, 0) >>> 8) / 16777216;
// fract(h * k) as the shader's 32-bit floats give it: several numbers out of one hash.
const fr32 = (h, k) => { const p = Math.fround(h * Math.fround(k)); return p - Math.floor(p); };
export function vn(x, y) {
  const i = Math.floor(x), j = Math.floor(y); let fx = x - i, fy = y - j; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = hI(i, j), b = hI(i + 1, j), c = hI(i, j + 1), d = hI(i + 1, j + 1);
  return a + (b - a) * fx + (c + (d - c) * fx - a - (b - a) * fx) * fy;
}
export const fbm2 = (x, y) => (0.5 * vn(x, y) + 0.25 * vn(x * 2.03 + 11.3, y * 2.03 + 11.3)) * 1.3333;
// Every line in the country bends a little: shader coordinates P from world coordinates P0, and back.
const wave = (t) => { let f = Math.abs(t - Math.floor(t) - 0.5) * 2; f = f * f * (3 - 2 * f); return f * 2 - 1; };
export const warp = (x, z) => [x + 17 * wave(z * 0.0018 + 0.32 * wave(x * 0.00065)), z + 17 * wave(x * 0.0020 + 0.27 + 0.32 * wave(z * 0.00078))];
export function unwarp(px, pz) { let x = px, z = pz; for (let i = 0; i < 4; i++) { const w = warp(x, z); x += px - w[0]; z += pz - w[1]; } return [x, z]; }

const C = 0.9211, S = 0.3894;
function cut(v, salt) {                               // -> [index, lo, hi]
  const jv = Math.floor(v), J0 = 0.62 * hI(jv, salt);
  return v - jv >= J0 ? [jv, jv + J0, jv + 1 + 0.62 * hI(jv + 1, salt)] : [jv - 1, jv - 1 + 0.62 * hI(jv - 1, salt), jv + J0];
}
function cropOf(t, hill, wet, near) {
  if (wet > 0.5) return t < 0.3 ? 10 : t < 0.58 ? 9 : t < 0.8 ? 3 : t < 0.9 ? 8 : 0;
  if (near > 0.55) return t < 0.44 ? 8 : t < 0.62 ? 7 : t < 0.78 ? 5 : t < 0.86 ? 3 : t < 0.92 ? 2 : 0;
  if (hill > 0.5) return t < 0.26 ? 5 : t < 0.5 ? 6 : t < 0.7 ? 9 : t < 0.8 ? 11 : t < 0.9 ? 0 : 2;
  return t < 0.3 ? 0 : t < 0.4 ? 1 : t < 0.62 ? 2 : t < 0.74 ? 3 : t < 0.82 ? 4 : t < 0.89 ? 5 : t < 0.94 ? 6 : 9;
}
// The field at world point (x0, z0). Returns its region and plot, the crop, and the distances to their borders:
//   key      unique for the plot          crop, hh[3]   as in the shader       fl       [across rows, along rows]
//   site, cs, sn, FH, wk, uoff           frame of the plot: f = R(th)(P - site); v = f.y / FH; u = f.x / wk + uoff
//   lo, hi, lou, hiu                     bounds of the plot in v and u          swap     rows run along f.x
//   ev0, ev1, eu0, eu1                   metres to its four sides               k, ki    indices of its band and plot
//   eR, ph                               metres to the border of the region and that border's own hash
//   salt, s2i                            the hash salts of band and plot boundaries
export function fieldAt(x0, z0) {
  const [px, pz] = warp(x0, z0); let qx = (C * px + S * pz) / LAND_RS, qz = (-S * px + C * pz) / LAND_RS;
  const wx = 0.3 * wave(qz * 0.19 + 0.3 * wave(qx * 0.13 + 0.4)), wz = 0.3 * wave(qx * 0.17 + 0.6 + 0.3 * wave(qz * 0.11)); qx += wx; qz += wz;
  const rj = Math.floor(qz), slide = hI(rj, 977), ri = Math.floor(qx + slide), rowPart = Math.floor(Math.fround(Math.fround(qx) * Math.fround(0.7))), fqx = qx + slide - ri, fqz = qz - rj, ex = Math.min(fqx, 1 - fqx), ez = Math.min(fqz, 1 - fqz);
  const i1 = [ri, rj], eR = Math.min(ex, ez) * LAND_RS, s1 = [ri + 0.5 - slide, rj + 0.5];
  const site = [(C * s1[0] - S * s1[1]) * LAND_RS, (S * s1[0] + C * s1[1]) * LAND_RS], salt = i1[0] * 57 + i1[1] * 131, rh = hI(i1[0] + 41, i1[1] + 7);
  let geo = Math.max(Math.abs(site[0]), Math.abs(site[1])) > 6390 ? null : geoAt(site[0], site[1]);
  if (!geo) { const t = rh * 2 - 1; geo = { cs: t, sn: Math.sqrt(1 - t * t), hill: 0.2 + 0.5 * fr32(rh, 29.3), wet: 0, near: 0 }; }
  const hill = geo.hill + (rh - 0.5) * 0.3, wet = geo.wet + (rh - 0.5) * 0.3, near = geo.near + (rh - 0.5) * 0.25;
  const cs = geo.cs, sn = geo.sn, dx = px - site[0], dz = pz - site[1], fx = cs * dx + sn * dz, fy = -sn * dx + cs * dz;
  let g2 = Math.min(1, Math.max(0, near * 1.5 - 0.3)); g2 *= g2;
  const rs = 0.65 + 0.9 * fr32(rh, 61.7), wild = fr32(rh, 197.3) >= 0.86 - 0.3 * Math.min(1, Math.max(0, hill)) + 0.5 * g2;
  const FH = (150 + (46 - 150) * g2) * rs * (wild ? 2 : 1), FW = (100 + (26 - 100) * g2) * rs * (wild ? 2 : 1), v = fy / FH;
  const [k, lo, hi] = cut(v, salt), s2i = salt * 31 + k * 7 + 5, hk = hI(k, salt + 11), wk = FW * (0.7 + 0.9 * hk), uoff = 31 * fr32(hk, 43.1), u = fx / wk + uoff;
  const [ki, lou, hiu] = cut(u, s2i), f0 = ki + k * 1291, h1 = hI(f0, s2i), h2 = hI(f0 + 1, s2i + 7), hh = [h1, h2, fr32(h1, 57.3)];
  let crop = cropOf(fr32(h2, 91.7), hill, wet, near); if (wild) crop = hh[0] < 0.6 ? 11 : 9;
  const swap = (hiu - lou) * wk > (hi - lo) * FH * 1.15, fl = swap ? [fy + hh[0] * 9, fx + hh[1] * 9] : [fx + hh[0] * 9, fy + hh[1] * 9];
  const ph = ez < ex ? hI(i1[1] + (fqz > 0.5 ? 1 : 0), 4711 + rowPart) : hI(i1[0] + (fqx > 0.5 ? 1 : 0), i1[1] * 31 + 5);
  return { key: i1[0] + ',' + i1[1] + ',' + k + ',' + ki, crop, hh, fl, swap, site, cs, sn, FH, wk, uoff, lo, hi, lou, hiu, k, ki, salt, s2i,
    ev0: (v - lo) * FH, ev1: (hi - v) * FH, eu0: (u - lou) * wk, eu1: (hiu - u) * wk, eR, ph, f: [fx, fy] };
}
// World point of plot coordinates (f.x, f.y) in the frame of field F.
export const fieldToWorld = (F, fx, fy) => unwarp(F.site[0] + F.cs * fx - F.sn * fy, F.site[1] + F.sn * fx + F.cs * fy);
