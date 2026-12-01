// Mesh helpers for animal parts: tubes through shaped rings, mirroring on the quadruped skeleton, the rings of
// a body (trunk, neck and head as one surface) and the level slices of a leg at each level of detail. Pure.
import { Q } from './qskel.js';
const TAU = Math.PI * 2;
// rings: [{ p(a, out) -> out [x, y, z] for the angle a (0..TAU), sk(x, y, z, a) -> skin array | sk: array, c: [x, y, z] a point inside, v }]
// o: { a0, a1 (partial sweep), cap0, cap1, uk (u scale), slot(x, y, z, a, i) -> colour slot or undefined }
export function tube(g, rings, segs, o = {}) {
  const a0 = o.a0 ?? 0, a1 = o.a1 ?? TAU, P = [0, 0, 0], base = [], cls = g.cls, pa = g.pa, pb = g.pb, slot0 = g.slot;
  rings.forEach((r, i) => {
    base.push(g.nv);
    for (let s = 0; s <= segs; s++) {
      const a = a0 + (a1 - a0) * s / segs; r.p(s === segs && a1 - a0 === TAU ? a0 : a, P);
      if (o.slot) { const sl = o.slot(P[0], P[1], P[2], a, i); g.mat(cls, sl === undefined ? slot0 : sl, pa, pb); }
      g.v(P[0], P[1], P[2], 0, 0, 0, (o.uk || 1) * s / segs, r.v ?? i * 0.1, typeof r.sk === 'function' ? r.sk(P[0], P[1], P[2], a) : r.sk);
    }
  });
  g.mat(cls, slot0, pa, pb);
  // which way is out: compare the first face's normal with the direction away from the ring's inside point
  const q = (i) => [g.pos[i * 3], g.pos[i * 3 + 1], g.pos[i * 3 + 2]], A = q(base[0]), B = q(base[0] + 1), C = q(base[1]), c0 = rings[0].c, c1 = rings[1].c;
  const e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], f = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
  const m = [(A[0] + B[0] + C[0]) / 3 - (c0[0] + c1[0]) / 2, (A[1] + B[1] + C[1]) / 3 - (c0[1] + c1[1]) / 2, (A[2] + B[2] + C[2]) / 3 - (c0[2] + c1[2]) / 2], out = (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] >= 0) !== !!o.flip;
  for (let i = 0; i < rings.length - 1; i++) for (let s = 0; s < segs; s++) { const a = base[i] + s, b = a + 1, c = base[i + 1] + s, d = c + 1; if (out) g.idx.push(a, b, d, a, d, c); else g.idx.push(a, d, b, a, c, d); }
  for (const [on, i] of [[o.cap0, 0], [o.cap1, rings.length - 1]]) {
    if (!on) continue; const r = rings[i], cc = r.c, sk = typeof r.sk === 'function' ? r.sk(cc[0], cc[1], cc[2], 0) : r.sk;
    if (o.slot) { const sl = o.slot(cc[0], cc[1], cc[2], 0, i); g.mat(cls, sl === undefined ? slot0 : sl, pa, pb); }
    const k = g.v(cc[0], cc[1], cc[2], 0, 0, 0, 0.5, r.v ?? i * 0.1, sk), fwd = (i === 0) === out;
    for (let s = 0; s < segs; s++) { const a = base[i] + s, b = a + 1; if (fwd) g.idx.push(k, b, a); else g.idx.push(k, a, b); }
  }
  g.mat(cls, slot0, pa, pb); return base;
}
// Mirror across x = 0 with left and right bones of the quadruped exchanged.
const MIR = []; for (let b = 0; b < 28; b++) MIR[b] = b; MIR[Q.EARL] = Q.EARR; MIR[Q.EARR] = Q.EARL; for (let k = 0; k < 4; k++) { MIR[Q.LF + k] = Q.RF + k; MIR[Q.RF + k] = Q.LF + k; MIR[Q.LH + k] = Q.RH + k; MIR[Q.RH + k] = Q.LH + k; }
export function mirrorQ(g, from = 0) {
  const n = g.nv, m = n - from;
  for (let i = from; i < n; i++) {
    g.pos.push(-g.pos[i * 3], g.pos[i * 3 + 1], g.pos[i * 3 + 2]); g.nrm.push(-g.nrm[i * 3], g.nrm[i * 3 + 1], g.nrm[i * 3 + 2]); g.uv.push(g.uv[i * 2], g.uv[i * 2 + 1]); g.sw.push(g.sw[i]);
    for (let k = 0; k < 4; k++) g.mt.push(g.mt[i * 4 + k]); for (let k = 0; k < 4; k++) g.sk.push(MIR[g.sk[i * 8 + k * 2]], g.sk[i * 8 + k * 2 + 1]);
  }
  const I = g.idx, ni = I.length; for (let t = 0; t < ni; t += 3) { if (I[t] < from) continue; I.push(I[t] + m, I[t + 2] + m, I[t + 1] + m); }
  return g;
}
const BONE = { P: Q.PELVIS, L: Q.LOIN, C: Q.CHEST, N: Q.NECK1, M: Q.NECK2, H: Q.HEAD };
const letters = (code) => { const w = new Float64Array(28); for (const ch of code) w[BONE[ch]] += 1 / code.length; return w; };
const pairs = (w) => { const o = []; for (let b = 0; b < 28; b++) if (w[b] > 0.004) o.push(b, w[b]); return o; };
const cr = (p0, p1, p2, p3, t) => 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
// The body's rings at parameter t (0 .. rings - 1, fractional): a smooth curve through the measured rings.
export function bodyRing(def, t) {
  const R = def.body, n = R.length, i = Math.min(n - 2, Math.max(0, Math.floor(t))), f = t - i, g = (k, j) => R[Math.max(0, Math.min(n - 1, j))][k];
  const v = (k) => cr(g(k, i - 1), g(k, i), g(k, i + 1), g(k, i + 2), f), lin = (k, d) => (R[i][k] ?? d) * (1 - f) + (R[i + 1][k] ?? d) * f;
  const Dy = v(0), Dz = v(1), Vy = v(2), Vz = v(3), w = Math.max(0.004, v(4)), rg = lin(6, 0), wy = lin(7, 0.5), keel = lin(9, 0), l = Math.hypot(Dy - Vy, Dz - Vz) || 1e-4;
  const w0 = letters(R[i][5]), w1 = letters(R[i + 1][5]), ws = new Float64Array(28); for (let b = 0; b < 28; b++) ws[b] = w0[b] * (1 - f) + w1[b] * f;
  return { t, Dy, Dz, Vy, Vz, w, rg, wy, keel, l, uy: (Dy - Vy) / l, uz: (Dz - Vz) / l, cy: Vy + (Dy - Vy) * wy, cz: Vz + (Dz - Vz) * wy, sk: pairs(ws), head: t >= def.headFrom - 0.5, box: lin(8, t >= def.headFrom - 1 ? 0.72 : 0.84) };
}
// Point of a body ring at the angle a (0 = the back line, PI = the belly line, PI / 2 = the animal's left), pushed out by e.
export function ringPoint(r, a, out, e = 0) {
  const c = Math.cos(a), s = Math.sin(a), h = c >= 0 ? c * r.l * (1 - r.wy) : c * r.l * r.wy, sx = Math.pow(Math.abs(s), r.box) * (s < 0 ? -1 : 1) * (c > 0 ? 1 - r.rg * 0.5 * c * c : 1 - r.keel * c * c * (2 - c * c));
  out[0] = (r.w + e) * sx; out[1] = r.cy + r.uy * (h + e * c); out[2] = r.cz + r.uz * (h + e * c); return out;
}
// Half-width of the trunk's surface at the height y in the cross plane at z (0 where the plane misses the trunk).
export function trunkX(def, y, z) {
  const R = def.body, cn = R.findIndex((r) => r[5] === 'CN'); let i = 0; while (i < cn - 1 && R[i + 1][1] < z) i++;
  const t = i + Math.max(0, Math.min(1, (z - R[i][1]) / ((R[i + 1][1] - R[i][1]) || 1e-3))), r = bodyRing(def, t), h = y - r.cy, c = h > 0 ? h / (r.l * (1 - r.wy)) : h / (r.l * r.wy);
  if (c > 1 || c < -1) return 0; const sn = Math.sqrt(1 - c * c); return r.w * Math.pow(sn, r.box) * (c > 0 ? 1 - r.rg * 0.5 * c * c : 1 - r.keel * c * c * (2 - c * c));
}
// Parameters of the body rings drawn at a level of detail.
export function bodyTs(def, lod) {
  const n = def.body.length, ts = [];
  if (lod === 0) for (let i = 0; i < n - 1; i++) { const k = i >= def.headFrom - 1 ? 4 : 3; for (let j = 0; j < k; j++) ts.push(i + j / k); }
  else if (lod === 1) for (let i = 0; i < n - 1; i++) ts.push(i);
  else for (let i = 0; i < n - 1; i++) if (i % 3 === 1 || i === def.headFrom) ts.push(i);
  ts.push(n - 1); return ts;
}
// A leg's level slices at a level of detail: [y, z front, z back, half-width, centre x]
export function legSlices(S, lod) {
  if (lod === 2) return [S[0], S[3], S[8], S[13], S[S.length - 1]];
  if (lod === 1) return S.filter((r, i) => i % 2 === 0 || i === S.length - 1 || i === 8 || i === 13);
  const o = []; for (let i = 0; i < S.length - 1; i++) { o.push(S[i]); const a = S[Math.max(0, i - 1)], b = S[i], c = S[i + 1], d = S[Math.min(S.length - 1, i + 2)]; o.push(b.map((_, k) => cr(a[k], b[k], c[k], d[k], 0.5))); }
  o.push(S[S.length - 1]); return o;
}
export { TAU, cr };
