// Props library, helpers part 3: tubes along paths, timbers, rings and rounded lumps.
import { TAU, surf, shade, curHex } from './lib.js';
import { nextBoard, boardV, woodU } from './turn.js';

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// Smooth a 3D path: each span is divided into `sub` parts along a spline through the points.
export function curve(pts, sub) {
  const n = pts.length; if (sub < 2 || n < 3) return pts; const out = [];
  const dir = (k) => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n - 1, k + 1)]; return norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); };
  for (let k = 0; k < n - 1; k++) {
    const a = pts[k], b = pts[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), ta = dir(k), tb = dir(k + 1);
    out.push(a);
    for (let i = 1; i < sub; i++) {
      const t = i / sub, t2 = t * t, t3 = t2 * t, h0 = 2 * t3 - 3 * t2 + 1, h1 = (t3 - 2 * t2 + t) * L, h2 = -2 * t3 + 3 * t2, h3 = (t3 - t2) * L;
      out.push([0, 1, 2].map((c) => h0 * a[c] + h1 * ta[c] + h2 * b[c] + h3 * tb[c]));
    }
  }
  out.push(pts[n - 1]); return out;
}

// Tube along a path, smooth at the joints. r: radius, or radii along the path (array, spread evenly).
// o: { segs (6), cap: 0 none | 1 start | 2 end | 3 both (default), sub (spline subdivision), ell: [side, up] section
//      scale, up: reference vector for the section, rf: (t) => radius scale, col: (t) => hex, ao: (t) => a,
//      wood: grain along the path }   t = 0..1 along the length
export function pipe(g, pts0, r, o = {}) {
  const pts = curve(pts0, o.sub || 1), n = pts.length, segs = o.segs || 6, e = o.ell || [1, 1], cap = o.cap ?? 3;
  if (n < 2) return g;
  const len = [0]; for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
  const tot = len[n - 1] || 1e-6;
  const rad = (t) => { let q = r; if (Array.isArray(r)) { const f = t * (r.length - 1), k = Math.min(r.length - 2, Math.floor(f)); q = r.length === 1 ? r[0] : r[k] + (r[k + 1] - r[k]) * (f - k); } return o.rf ? q * o.rf(t) : q; };
  let N = null, rm = 0; for (let i = 0; i < n; i++) rm = Math.max(rm, rad(len[i] / tot));
  const span = Math.min(0.15, TAU * rm * Math.max(e[0], e[1])), wv = o.wood ? boardV(nextBoard(), span) : 0, wu = o.wood ? woodU() : 0;
  const rings = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], T = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    let ref = N || o.up || [0, 1, 0], k = ref[0] * T[0] + ref[1] * T[1] + ref[2] * T[2];
    if (!N && Math.abs(k) > 0.999) { ref = Math.abs(T[0]) > 0.9 ? [0, 0, 1] : [1, 0, 0]; k = ref[0] * T[0] + ref[1] * T[1] + ref[2] * T[2]; }
    N = norm([ref[0] - T[0] * k, ref[1] - T[1] * k, ref[2] - T[2] * k]);
    const B = cross(T, N), t = len[i] / tot, rr = rad(t), p = pts[i], base = g.nv;
    if (o.col) g.hex(o.col(t)); if (o.ao) g.ao(o.ao(t));
    for (let s = 0; s <= segs; s++) {
      const ph = s / segs * TAU, c = Math.cos(ph), si = Math.sin(ph), ox = c * rr * e[1], oy = si * rr * e[0];
      g.v(p[0] + N[0] * ox + B[0] * oy, p[1] + N[1] * ox + B[1] * oy, p[2] + N[2] * ox + B[2] * oy,
        N[0] * c / e[1] + B[0] * si / e[0], N[1] * c / e[1] + B[1] * si / e[0], N[2] * c / e[1] + B[2] * si / e[0], o.wood ? wu + len[i] : ph * rm, o.wood ? wv + s / segs * span : len[i]);
    }
    rings.push({ base, T, N, B, rr, p });
  }
  for (let i = 0; i < n - 1; i++) for (let s = 0; s < segs; s++) { const a = rings[i].base + s, b = a + 1, c = rings[i + 1].base + s, d = c + 1; g.tri(a, b, c); g.tri(b, d, c); }
  for (const end of [0, 1]) {
    if (!(cap & (end ? 2 : 1))) continue;
    const R = rings[end ? n - 1 : 0], sg = end ? 1 : -1, base = g.nv; if (R.rr < 1e-5) continue;
    if (o.col) g.hex(o.col(end)); if (o.ao) g.ao(o.ao(end));
    for (let s = 0; s < segs; s++) { const ph = s / segs * TAU, ox = Math.cos(ph) * R.rr * e[1], oy = Math.sin(ph) * R.rr * e[0]; g.v(R.p[0] + R.N[0] * ox + R.B[0] * oy, R.p[1] + R.N[1] * ox + R.B[1] * oy, R.p[2] + R.N[2] * ox + R.B[2] * oy, R.T[0] * sg, R.T[1] * sg, R.T[2] * sg, ox, oy); }
    const cv = g.v(R.p[0], R.p[1], R.p[2], R.T[0] * sg, R.T[1] * sg, R.T[2] * sg, 0, 0);
    for (let s = 0; s < segs; s++) { const a = base + s, b = base + (s + 1) % segs; if (end) g.tri(cv, a, b); else g.tri(cv, b, a); }
  }
  return g;
}
export const rod = (g, a, b, r, o = {}) => pipe(g, [a, b], r, o);

const FACES = (x0, y0, z0, x1, y1, z1) => [['z+', [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], 2], ['z-', [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], 2],
  ['x+', [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], 0], ['x-', [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], 0],
  ['y+', [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 1], ['y-', [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], 1]];
// Axis-aligned timber: a box whose grain runs along its longest side (or axis `grain`: 0 x, 1 y, 2 z); end grain is
// darker. skip as in Geo.box. (Use Geo.box for anything that is not wood.)
export function plank(g, x0, y0, z0, x1, y1, z1, skip = '', grain) {
  const d = [x1 - x0, y1 - y0, z1 - z0], ax = grain ?? (d[0] >= d[1] && d[0] >= d[2] ? 0 : d[1] >= d[2] ? 1 : 2), hex = curHex(g), uo = woodU(), cell = nextBoard();
  for (const [key, a, b, c, e, na] of FACES(x0, y0, z0, x1, y1, z1)) {
    if (skip.includes(key)) continue;
    if (na === ax) { g.hex(shade(hex, 0.72)); g.quad(a, b, c, e, uo, boardV(cell, 0.05), 0.3, 0.3); g.hex(hex); continue; }
    const q = a[ax] !== b[ax] ? [a, b, c, e] : [b, c, e, a];
    g.quad(q[0], q[1], q[2], q[3], uo, boardV(cell, Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1], q[3][2] - q[0][2])));
  }
  return g;
}
// Timber between two points: w sideways, h along `up` (default +y; +x for an upright), grain along its length.
// o: { up, caps (true), w1, h1: section at b }
export function beam(g, a, b, w, h, o = {}) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1e-6; let s = cross(d, o.up || [0, 1, 0]);
  if (Math.hypot(s[0], s[1], s[2]) < 1e-4 * L) s = cross(d, [1, 0, 0]);
  s = norm(s); const u = norm(cross(s, d)), w1 = o.w1 ?? w, h1 = o.h1 ?? h;
  const P = (p, ws, hs) => [p[0] + s[0] * ws + u[0] * hs, p[1] + s[1] * ws + u[1] * hs, p[2] + s[2] * ws + u[2] * hs];
  const A = [P(a, -w / 2, -h / 2), P(a, w / 2, -h / 2), P(a, w / 2, h / 2), P(a, -w / 2, h / 2)], B = [P(b, -w1 / 2, -h1 / 2), P(b, w1 / 2, -h1 / 2), P(b, w1 / 2, h1 / 2), P(b, -w1 / 2, h1 / 2)];
  const cell = nextBoard(), uo = woodU(), hex = curHex(g), vw = boardV(cell, w), vh = boardV(cell, h);
  g.quad(A[2], B[2], B[3], A[3], uo, vw); g.quad(A[0], B[0], B[1], A[1], uo, vw); g.quad(A[1], B[1], B[2], A[2], uo, vh); g.quad(A[3], B[3], B[0], A[0], uo, vh);
  if (o.caps !== false) { g.hex(shade(hex, 0.72)); const ve = boardV(cell, 0.05); g.quad(B[1], B[0], B[3], B[2], uo, ve, 0.3, 0.3); g.quad(A[0], A[1], A[2], A[3], uo, ve, 0.3, 0.3); g.hex(hex); }
  return g;
}

// Ring about the y axis in the plane y = 0: major radius R (o.rz: elliptical), section radius r.
// o: { segs (16), tsegs (6), a0, a1, rz, ell: [radial, axial] section scale, col, ao }
export function torus(g, R, r, o = {}) {
  const a0 = o.a0 || 0, a1 = o.a1 === undefined ? TAU : o.a1, Rz = o.rz ?? R, e = o.ell || [1, 1];
  return surf(g, o.segs || 16, o.tsegs || 6, (u, v) => {
    const th = a0 + (a1 - a0) * u, ph = -TAU * v, k = r * Math.cos(ph) * e[0];
    return [(R + k) * Math.cos(th), r * Math.sin(ph) * e[1], (Rz + k) * Math.sin(th)];
  }, { wrap: Math.abs(a1 - a0 - TAU) < 1e-6, wrapV: true, col: o.col, ao: o.ao });
}
// Ellipsoid centred on c. o: { segs (10), rings (6), v0, v1 (latitudes kept: 0 bottom .. 1 top), col, ao, us, vs,
//   warp: (p, u, v) => p  moves a point of the unit sphere before it is scaled (dents, lobes, flats) }
export function ball(g, c, rx, ry, rz, o = {}) {
  const v0 = o.v0 ?? 0, v1 = o.v1 ?? 1;
  return surf(g, o.segs || 10, o.rings || 6, (u, v) => {
    const th = TAU * u, ph = (v0 + (v1 - v0) * v - 0.5) * Math.PI, k = Math.cos(ph);
    let p = [k * Math.cos(th), Math.sin(ph), k * Math.sin(th)]; if (o.warp) p = o.warp(p, u, v);
    return [c[0] + p[0] * rx, c[1] + p[1] * ry, c[2] + p[2] * rz];
  }, { flip: true, wrap: true, col: o.col, ao: o.ao, us: o.us, vs: o.vs });
}
