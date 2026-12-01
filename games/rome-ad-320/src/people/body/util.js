// Shared helpers of the body builders: small maths, a general tube / sheet mesher on SkinGeo, weights. Pure.
import { B } from '../skeleton.js';

export const TAU = Math.PI * 2;
export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
export const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const gs = (d, w) => Math.exp(-(d * d) / (w * w));                       // gaussian bump of half-width w
const angd = (a, b) => { let d = a - b; d -= Math.round(d / TAU) * TAU; return d; };
export const hash = (i, j = 0) => { let h = Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// value at y from a table of rows [y, v1, v2, ...] (sorted ascending), smooth (Catmull-Rom) between the rows
export function table(tab, y, k = 1) {
  const n = tab.length; if (y <= tab[0][0]) return tab[0][k]; if (y >= tab[n - 1][0]) return tab[n - 1][k];
  let i = 1; while (tab[i][0] < y) i++;
  const a = tab[i - 1], b = tab[i], t = (y - a[0]) / (b[0] - a[0]), p0 = tab[Math.max(0, i - 2)], p3 = tab[Math.min(n - 1, i + 1)];
  const m0 = (b[k] - p0[k]) / (b[0] - p0[0]) * (b[0] - a[0]), m1 = (p3[k] - a[k]) / (p3[0] - a[0]) * (b[0] - a[0]), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * b[k] + (t3 - t2) * m1;
}
// an envelope function of shape.js sampled a little smoothed (its tables are piecewise linear: creases at the rows)
export const soft = (fn, y, d = 0.018) => { const a = fn(y - d), b = fn(y), c = fn(y + d), o = {}; for (const k in b) o[k] = (a[k] + 2 * b[k] + c[k]) / 4; return o; };
// evenly spread values, with extra values where joints or features need a row: merge lists, drop near duplicates
export function rowsOf(...lists) { const all = [].concat(...lists).sort((a, b) => a - b), o = []; for (const y of all) if (!o.length || y - o[o.length - 1] > 1e-4) o.push(y); return o; }
export const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

// Levels of detail 1 and 2 may not use the fine bones: move their weights to hand, foot and head.
const COARSE = []; { for (const k in B) COARSE[B[k]] = B[k]; const m = { LFING: 'LHAND', LFING2: 'LHAND', LTHUMB: 'LHAND', RFING: 'RHAND', RFING2: 'RHAND', RTHUMB: 'RHAND', LTOE: 'LFT', RTOE: 'RFT', JAW: 'HEAD' }; for (const k in m) COARSE[B[k]] = B[m[k]]; }
export function coarse(g, lod) { if (lod > 0) for (let i = 0; i < g.sk.length; i += 2) g.sk[i] = COARSE[g.sk[i]]; return g; }

// A sheet of rows x cols vertices. f(i, j) -> [x, y, z, u, v, skin] | null (hole). o: { closed: join the last column to the
// first, cap0 / cap1: close the first / last row with a fan to its centroid ([x,y,z] to give the point), out: [x,y,z] a
// point the faces must look away from (default: the centroid of the sheet), flip: turn the faces }. Returns the index grid.
export function sheet(g, rows, cols, f, o = {}) {
  const id = [], from = g.nv, t0 = g.idx.length; let cx = 0, cy = 0, cz = 0, n = 0;
  for (let i = 0; i < rows; i++) { const r = []; for (let j = 0; j < cols; j++) { const p = f(i, j); if (!p) { r.push(-1); continue; } r.push(g.v(p[0], p[1], p[2], 0, 0, 0, p[3], p[4], p[5])); cx += p[0]; cy += p[1]; cz += p[2]; n++; } id.push(r); }
  const nc = o.closed ? cols : cols - 1;
  for (let i = 0; i < rows - 1; i++) for (let j = 0; j < nc; j++) { const a = id[i][j], b = id[i][(j + 1) % cols], c = id[i + 1][j], d = id[i + 1][(j + 1) % cols]; if (a < 0 || b < 0 || c < 0 || d < 0) continue; g.idx.push(a, b, d, a, d, c); }
  for (const [on, i, rev] of [[o.cap0, 0, true], [o.cap1, rows - 1, false]]) {
    if (!on) continue; const r = id[i]; let x = 0, y = 0, z = 0, u = 0, v = 0; const P = g.pos;
    for (const q of r) { x += P[q * 3]; y += P[q * 3 + 1]; z += P[q * 3 + 2]; u += g.uv[q * 2]; v += g.uv[q * 2 + 1]; }
    const m = r.length, c = Array.isArray(on) ? on : [x / m, y / m, z / m], sk = []; for (let k = 0; k < 8; k++) sk.push(g.sk[r[0] * 8 + k]);
    const ci = g.v(c[0], c[1], c[2], 0, 0, 0, u / m, v / m, sk);
    for (let j = 0; j < nc; j++) { const a = r[j], b = r[(j + 1) % cols]; if (rev) g.idx.push(ci, b, a); else g.idx.push(ci, a, b); }
  }
  // orientation: faces look away from the reference point
  const C = o.out || [cx / n, cy / n, cz / n], P = g.pos, I = g.idx; let s = 0;
  for (let t = t0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, ex = P[b] - P[a], ey = P[b + 1] - P[a + 1], ez = P[b + 2] - P[a + 2], fx = P[c] - P[a], fy = P[c + 1] - P[a + 1], fz = P[c + 2] - P[a + 2];
    s += (ey * fz - ez * fy) * (P[a] - C[0]) + (ez * fx - ex * fz) * (P[a + 1] - C[1]) + (ex * fy - ey * fx) * (P[a + 2] - C[2]); }
  if ((s < 0) !== !!o.flip) for (let t = t0; t < I.length; t += 3) { const k = I[t + 1]; I[t + 1] = I[t + 2]; I[t + 2] = k; }
  return id;
}
// A limb about a vertical axis: rows at heights ys, `seg` columns round it. centre(y) -> [x, z]; radius(y, a) -> r at angle a
// (0 = forward +z, pi/2 = +x); skin(x, y, z) -> weights; uv: u round the limb 0..1, v = y. o as for sheet (+ a0: where column 0 lies).
export function limb(g, ys, seg, centre, radius, skin, o = {}) {
  const a0 = o.a0 ?? Math.PI;                                         // the uv seam at the back by default
  return sheet(g, ys.length, seg + 1, (i, j) => {
    const y = ys[i], a = a0 + TAU * j / seg, c = centre(y), r = radius(y, a), x = c[0] + Math.sin(a) * r, z = c[1] + Math.cos(a) * r;
    return [x, y, z, j / seg, y, skin(x, y, z, a)];
  }, o);
}
// displacement fields: a list of bumps [y0, a0, wy, wa, h] on a limb (height, angle, half-heights, amount in metres)
export function bumps(list) { return (y, a) => { let d = 0; for (const b of list) d += b[4] * gs(y - b[0], b[2]) * gs(angd(a, b[1]), b[3]); return d; }; }
// radius of an ellipse (rx across, rz fore and aft) in the direction of angle a
export const oval = (rx, rz, a) => 1 / Math.hypot(Math.cos(a) / rz, Math.sin(a) / rx);
// A tube along a path. pts: [[x, y, z, r, r2], ...] centres with the radius towards `up` (r) and across it (r2, default r);
// up: the direction in which u = 0.5 lies (made perpendicular to the path); skin(i, x, y, z, phi) -> weights; v runs 0..1 along.
// o: { cap0, cap1 (points or true), u0, u1, vOf(i) }. Returns the index grid.
export function pathTube(g, pts, seg, up, skin, o = {}) {
  const n = pts.length, len = [0]; for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
  return sheet(g, n, seg + 1, (i, j) => {
    const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2]; const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
    const k = up[0] * tx + up[1] * ty + up[2] * tz; let ux = up[0] - tx * k, uy = up[1] - ty * k, uz = up[2] - tz * k; const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
    const vx = ty * uz - tz * uy, vy = tz * ux - tx * uz, vz = tx * uy - ty * ux, phi = TAU * j / seg - Math.PI, c = Math.cos(phi) * p[3], s = Math.sin(phi) * (p[4] ?? p[3]);
    const x = p[0] + ux * c + vx * s, y = p[1] + uy * c + vy * s, z = p[2] + uz * c + vz * s;
    return [x, y, z, (o.u0 ?? 0) + ((o.u1 ?? 1) - (o.u0 ?? 0)) * j / seg, o.vOf ? o.vOf(i) : len[i] / (len[n - 1] || 1), skin(i, x, y, z, phi)];
  }, o);
}
