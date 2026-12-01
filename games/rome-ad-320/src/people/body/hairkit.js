// Hair on the head: the scalp of the reference head, a close cap under the locks, and locks laid in courses like
// shingles (each a strip with a raised middle, ending in a point). Shared by head hair and beards. Pure.
// Places on the head are (t, a) as in head_shape.js: t = 4 mouth level, 7 eyes, 8 brow, 11 crown; a = 0 front.
import { B } from '../skeleton.js';
import { REF, base } from './head_shape.js';
import { table, sheet, hash } from './util.js';

const C = [0, 1.62, 0.012], p0 = [0, 0, 0], p1 = [0, 0, 0], p2 = [0, 0, 0];
export const HEAD = [B.HEAD, 1];
// point on the scalp lifted by `lift`: [x, y, z, nx, ny, nz]
export function scalp(t, a, lift = 0) {
  t = Math.min(t, 10.995); base(REF, t, a, p0); base(REF, Math.min(t + 0.03, 11), a, p1); base(REF, t, a + 0.03, p2);
  const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2], vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
  let nx = vy * uz - vz * uy, ny = vz * ux - vx * uz, nz = vx * uy - vy * ux, l = Math.hypot(nx, ny, nz);
  const rx = p0[0] - C[0], ry = p0[1] - C[1], rz = p0[2] - C[2], rl = Math.hypot(rx, ry, rz);
  if (l < 1e-7 || t > 10.6) { nx = rx / rl; ny = ry / rl; nz = rz / rl; } else { nx /= l; ny /= l; nz /= l; if (nx * rx + ny * ry + nz * rz < 0) { nx = -nx; ny = -ny; nz = -nz; } }
  return [p0[0] + nx * lift, p0[1] + ny * lift, p0[2] + nz * lift, nx, ny, nz];
}
// the edge of the hair as t at angle a: [angle, t] tables, mirrored
export const LINE_M = [[0, 9.72], [0.5, 9.66], [0.85, 9.25], [1.03, 8.1], [1.2, 7.0], [1.36, 7.15], [1.5, 8.02], [1.85, 8.0], [2.0, 6.6], [2.2, 4.7], [Math.PI, 4.35]];
export const lineOf = (tab) => (a) => table(tab, Math.abs(a), 1);
// A lock through points [x, y, z, nx, ny, nz] (root .. tip): width w (m), height of the ridge h, sk(i) weights, sway(i).
// id: any number (gives the lock its own strands in the shading). o: { taper: width at the root (share), flat: no point at the tip }
export function lock(g, P, w, h, id, o = {}) {
  const n = P.length, rows = [], u0 = (id * 0.37) % 7, v0 = (id % 13) * 0.17, sk = o.sk || (() => HEAD);
  for (let i = 0; i < n; i++) {
    const p = P[i], a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], s = i / (n - 1); let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2];
    let ax = p[4] * tz - p[5] * ty, ay = p[5] * tx - p[3] * tz, az = p[3] * ty - p[4] * tx; const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;   // across = normal x tangent
    const ww = w * (o.taper ?? 0.7 + 0.3 * Math.sin(s * Math.PI)) * (o.flat ? 1 : 1 - s * s * 0.55) / 2, hh = h * (0.55 + 0.45 * Math.sin(Math.min(1, s * 1.3) * Math.PI));
    if (o.sway) g.sway(o.sway(i));
    if (i === n - 1 && !o.flat) { rows.push([g.v(p[0], p[1], p[2], p[3], p[4], p[5], u0 + 0.04, v0 + 0.12, sk(i))]); break; }
    rows.push([g.v(p[0] - ax * ww, p[1] - ay * ww, p[2] - az * ww, 0, 0, 0, u0, v0 + s * 0.12, sk(i)),
      g.v(p[0] + p[3] * hh, p[1] + p[4] * hh, p[2] + p[5] * hh, 0, 0, 0, u0 + 0.04, v0 + s * 0.12, sk(i)),
      g.v(p[0] + ax * ww, p[1] + ay * ww, p[2] + az * ww, 0, 0, 0, u0 + 0.08, v0 + s * 0.12, sk(i))]);
  }
  for (let i = 0; i < rows.length - 1; i++) { const r = rows[i], q = rows[i + 1];
    if (q.length === 1) g.tri(r[0], q[0], r[1]).tri(r[1], q[0], r[2]); else g.quad(r[0], q[0], q[1], r[1]).quad(r[1], q[1], q[2], r[2]); }
  g.sway(0);
}
// Locks in courses from the edge of the hair up to the crown. S: { surf(t, a, lift): the surface (default: the scalp),
// sk(t, a): weights (default: the head), bottom: t of the lowest course (4), line(a): lower edge (t), top: t of the highest course,
// step: distance between courses (t), len: length of a lock (t), w: width (m), h: ridge height, lift: over the scalp,
// drift(t, a): turn of the flow (angle per t, + = towards the back), seed, pts: points per lock, skip(t, a) -> true: no lock here,
// tip(t, a, j) -> [dt, da] extra offset of the tip (the comma of a fringe) }
export function courses(g, S, id0 = 0) {
  let id = id0; const n = S.pts || 4, top = S.top ?? 10.8, surf = S.surf || scalp;
  for (let k = 0, t = top; t > (S.bottom ?? 4); k++, t -= S.step) {
    const ring = scalp(Math.min(t, 10.9), Math.PI / 2), R = Math.max(0.012, Math.abs(ring[0])), m = Math.max(5, Math.round(2 * Math.PI * R / (S.w * 0.82)));
    for (let j = 0; j < m; j++) {
      const a = -Math.PI + (j + (k % 2) * 0.5 + (hash(k, j + S.seed) - 0.5) * 0.5) * 2 * Math.PI / m, lo = S.line(a); if (t < lo - S.len * 0.2 || (S.skip && S.skip(t, a))) continue;
      const len = S.len * (0.85 + 0.3 * hash(j, k + S.seed)), end = Math.max(t - len, lo - (S.over ?? 0.25)), P = [], sks = []; let aa = a;
      for (let i = 0; i < n; i++) { const s = i / (n - 1), tt = t + (end - t) * s; if (i) aa += (S.drift ? S.drift(tt, aa) : 0) * (t - end) / (n - 1) * (aa < 0 ? -1 : 1);
        let dt = 0, da = 0; if (i === n - 1 && S.tip) [dt, da] = S.tip(tt, aa, j);
        P.push(surf(tt + dt, aa + da, S.lift * (1 - 0.75 * s * s) + 0.0006)); if (S.sk) sks.push(S.sk(tt + dt, aa + da)); }
      lock(g, P, S.w * (0.85 + 0.3 * hash(j + 7, k)), S.h, id++, S.sk ? { sk: (i) => sks[i] } : {});
    }
  }
  return id;
}
// the close cap under the locks: from the edge of the hair to the crown, `lift` over the scalp
export function cap(g, line, lift, rows, cols, o = {}) {
  sheet(g, rows, cols + 1, (i, j) => {
    const a = -Math.PI + 2 * Math.PI * j / cols, lo = line(a) - (o.under ?? 0), s = rows < 4 ? i / (rows - 1) : i === 0 ? 0 : i === 1 ? 0.06 : (i - 1) / (rows - 2);   // a bevelled edge on the scalp
    const t = lo + (10.99 - lo) * (1 - (1 - s) ** 1.25), p = scalp(t, a, rows >= 4 && i === 0 ? -0.0004 : lift * (o.bump ? o.bump(t, a) : 1) * (rows >= 4 && i === 1 ? 0.5 : 1));
    return [Math.abs(a) > 3.14 ? 0 : p[0], p[1], p[2], j / cols * 3, s * 0.5, HEAD];
  }, { out: C, cap1: (() => { const p = scalp(10.99, 0, lift); return [0, p[1] + 0.0012, p[2]]; })() });
}
// the scalp in a direction from the centre of the head: [x, y, z, nx, ny, nz] lifted by `lift`
export function scalpDir(dx, dy, dz, lift = 0) {
  const a = Math.atan2(dx, dz), e = dy / (Math.hypot(dx, dz) || 1e-6); let lo = 2.5, hi = 10.995;
  for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; base(REF, m, a, p0); if ((p0[1] - C[1]) / (Math.hypot(p0[0], p0[2] - C[2]) || 1e-6) < e) lo = m; else hi = m; }
  return scalp((lo + hi) / 2, a, lift);
}
// Hair parted in the middle and drawn to the sides and back. A lock starts on the parting at lam (angle along the
// middle line: 0 = forwards, pi/2 = the top, pi = backwards), sig = angle down the side (0 = on the parting).
// side = +1 | -1; sweep: how far it is drawn back on the way down; lift(s), s = 0..1 along the lock
export function sidePath(side, lam0, sig0, sig1, sweep, lift, n) {
  const P = [];
  for (let i = 0; i < n; i++) { const s = i / (n - 1), sg = sig0 + (sig1 - sig0) * s, lam = lam0 + sweep * s * s; P.push(scalpDir(side * Math.sin(sg), Math.cos(sg) * Math.sin(lam), Math.cos(sg) * Math.cos(lam), lift(s, sg))); }
  return P;
}
