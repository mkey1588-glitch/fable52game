// What makes a head: eyes under their lids, nostrils, the line of the mouth, ears that turn (their own bones), horns.
// Everything sits on the body surface of qbody.js, found by measuring that surface. Pure.
import { CLS, SLOT } from '../skin.js';
import { Q } from './qskel.js';
import { tube, mirrorQ, bodyRing, ringPoint } from './qmesh.js';
import { coatCls, bare } from './qbody.js';

const P = [0, 0, 0], P1 = [0, 0, 0], P2 = [0, 0, 0];
// The point of the left side of the body surface nearest to (y, z) in side view: { t, a, p, n }
export function surfAt(def, y, z, t0 = def.headFrom - 1, t1 = def.body.length - 1, e = 0) {
  let best = 1e9, bt = t0, ba = 1;
  for (let t = t0; t <= t1; t += 0.1) { const r = bodyRing(def, t); for (let a = 0.12; a < 3.03; a += 0.06) { ringPoint(r, a, P); const d = (P[1] - y) ** 2 + (P[2] - z) ** 2; if (d < best) { best = d; bt = t; ba = a; } } }
  for (let k = 0; k < 2; k++) { const st = k ? 0.01 : 0.03, sa = k ? 0.006 : 0.02, c0 = bt, a0 = ba;        // refine
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const t = Math.max(t0, Math.min(t1, c0 + i * st)), a = a0 + j * sa; ringPoint(bodyRing(def, t), a, P); const d = (P[1] - y) ** 2 + (P[2] - z) ** 2; if (d < best) { best = d; bt = t; ba = a; } } }
  return surfTA(def, bt, ba, e);
}
export function surfTA(def, t, a, e = 0) {
  const n = def.body.length - 1, r = bodyRing(def, t), p = ringPoint(r, a, [0, 0, 0], e); ringPoint(bodyRing(def, Math.min(n, t + 0.05)), a, P1); ringPoint(r, a + 0.03, P2); ringPoint(r, a, P);
  const ux = P1[0] - P[0], uy = P1[1] - P[1], uz = P1[2] - P[2], vx = P2[0] - P[0], vy = P2[1] - P[1], vz = P2[2] - P[2];
  let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; if (nx < 0) { nx = -nx; ny = -ny; nz = -nz; } const l = Math.hypot(nx, ny, nz) || 1;
  return { t, a, p, n: [nx / l, ny / l, nz / l], sk: r.sk };
}
// A round patch on the surface about a centre: rings of radius r * f pushed out by r * h along the normal.
function patch(g, c, n, r, prof, segs, sk, squash = 1) {
  let ax = n[1], ay = -n[0], az = 0; const al = Math.hypot(ax, ay) || 1; ax /= al; ay /= al;                     // a tangent, and the other one
  const bx = n[1] * az - n[2] * ay, by = n[2] * ax - n[0] * az, bz = n[0] * ay - n[1] * ax, inside = [c[0] - n[0] * r, c[1] - n[1] * r, c[2] - n[2] * r];
  const rings = prof.map(([f, h]) => ({ c: inside, sk, v: f, p: (a, o) => { const cs = Math.cos(a) * r * f, sn = Math.sin(a) * r * f * squash; o[0] = c[0] + ax * cs + bx * sn + n[0] * r * h; o[1] = c[1] + ay * cs + by * sn + n[1] * r * h; o[2] = c[2] + az * cs + bz * sn + n[2] * r * h; return o; } }));
  tube(g, rings, segs, { cap1: true, uk: 0.2 });
}
export function headDetail(g, def, spec, lod) {
  if (lod === 2) { ears(g, def, lod); horns(g, def, lod); return; }
  const from = g.nv, k = spec.h / 1.4, hs = [Q.HEAD, 1], cls = coatCls(def), dark = def.coat && def.coat.eyeRim !== undefined ? def.coat.eyeRim : SLOT.LIPS;
  // eyes: a dark, wet ball in a lidded socket, set on the side of the head
  const e = def.eye, se = surfAt(def, e[1], e[2]), r = e[3];
  if (lod === 0) { if (def.fleece) bare(g, def); else g.mat(cls, dark); patch(g, se.p, se.n, r, [[1.5, -0.25], [1.34, 0.2], [1.1, 0.36], [0.98, 0.2]], 12, hs, 0.72); }      // lids: a low ridge round the eye
  g.mat(CLS.EYE, SLOT.EYE); patch(g, se.p, se.n, r, lod === 0 ? [[1.0, 0.14], [0.86, 0.3], [0.55, 0.42], [0.25, 0.47]] : [[1.1, 0.1], [0.6, 0.36]], lod === 0 ? 12 : 6, hs, 0.74);
  if (lod === 0) {
    // nostrils: a rim and a dark hollow, set aslant at the end of the muzzle
    const q = def.nostril, sn = surfAt(def, q[1], q[2], def.body.length - 4), nr = q[3];
    g.mat(CLS.LEATHER, SLOT.LIPS); patch(g, sn.p, sn.n, nr, [[1.5, -0.2], [1.3, 0.3], [1.0, 0.38], [0.8, 0.1]], 10, hs, 0.62);
    g.mat(CLS.MOUTH, SLOT.LIPS); patch(g, sn.p, sn.n, nr, [[0.8, 0.1], [0.6, -0.5], [0.3, -0.9]], 10, hs, 0.62);
    // the mouth: a dark line from the corner round the front of the lips, on the jaw's side of the join
    const m = def.mouth, N = 7, wd = 0.0035 * k, pts = [];
    for (let i = 0; i <= N; i++) { const f = i / N, s = surfAt(def, m[0] + (m[2] - m[0]) * f, m[1] + (m[3] - m[1]) * f, def.headFrom + 1, def.body.length - 1, 0.0012); pts.push(s); }
    g.mat(CLS.MOUTH, SLOT.LIPS);
    for (let i = 0; i <= N; i++) { const s = pts[i], a = pts[Math.max(0, i - 1)].p, b = pts[Math.min(N, i + 1)].p; let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2];
      let wx = s.n[1] * tz - s.n[2] * ty, wy = s.n[2] * tx - s.n[0] * tz, wz = s.n[0] * ty - s.n[1] * tx; const wl = Math.hypot(wx, wy, wz) || 1, w = wd * (0.5 + Math.sin(Math.PI * Math.min(1, f1(i, N))) * 0.7); wx *= w / wl; wy *= w / wl; wz *= w / wl;
      g.v(s.p[0] + wx, s.p[1] + wy, s.p[2] + wz, 0, 0, 0, i / N, 0, [Q.HEAD, 0.5, Q.JAW, 0.5]); g.v(s.p[0] - wx, s.p[1] - wy, s.p[2] - wz, 0, 0, 0, i / N, 1, [Q.HEAD, 0.5, Q.JAW, 0.5]);
      if (i) { const v = g.nv - 4; if (wy > 0) g.quad(v, v + 1, v + 3, v + 2); else g.quad(v, v + 2, v + 3, v + 1); } }
  }
  mirrorQ(g, from); ears(g, def, lod); horns(g, def, lod);
}
const f1 = (i, N) => 0.15 + 0.85 * i / N;
// Ears: a rolled leaf standing on the poll, open to the front and side; each has its own bone.
function ears(g, def, lod) {
  const from = g.nv, E = def.ear, L = def.earLen, W = def.earW, seg = lod === 0 ? 10 : lod === 1 ? 6 : 4, cls = coatCls(def), sk = [Q.EARL, 1], lop = def.earLop || 0;
  const dir = def.earDir || [0.3, 0.93, 0.12], dl = Math.hypot(...dir), d = dir.map((v) => v / dl), fz = def.earFace || [0.75, -0.15, 0.65];             // the opening looks forward and outward
  let sx = d[1] * fz[2] - d[2] * fz[1], sy = d[2] * fz[0] - d[0] * fz[2], sz = d[0] * fz[1] - d[1] * fz[0]; const sl = Math.hypot(sx, sy, sz); sx /= sl; sy /= sl; sz /= sl;
  const ox = sy * d[2] - sz * d[1], oy = sz * d[0] - sx * d[2], oz = sx * d[1] - sy * d[0];                              // the way the opening faces
  const prof = lod === 2 ? [[0, 0.5], [0.5, 0.8], [1, 0.05]] : [[-0.08, 0.45], [0.1, 0.62], [0.32, 0.92], [0.55, 1], [0.78, 0.72], [0.93, 0.36], [1, 0.04]];
  bare(g, def);
  const rings = prof.map(([f, w]) => { const dr = lop * f * f * L, c = [E[0] + d[0] * L * f + ox * dr * 0.3 + 0 * dr, E[1] + d[1] * L * f - dr * 0.8, E[2] + d[2] * L * f + oz * dr * 0.3], hw = W * 0.5 * w;
    return { c, sk: f < 0.02 ? [Q.EARL, 0.5, Q.HEAD, 0.5] : sk, v: f, p: (a, o) => { const cs = Math.cos(a), sn = Math.sin(a), dep = hw * (cs > 0 ? 0.28 * (1 - 0.8 * Math.min(1, f * 3)) : 0.6);     // front flattened (the hollow), back round
      o[0] = c[0] + sx * hw * sn + ox * dep * cs; o[1] = c[1] + sy * hw * sn + oy * dep * cs; o[2] = c[2] + sz * hw * sn + oz * dep * cs; return o; } }; });
  tube(g, rings, seg, { cap1: true, uk: 0.15, slot: (x, y, z, a, i) => (lod < 2 && Math.cos(a) > 0.3 && i > 0 && i < prof.length - 1 ? (def.coat && def.coat.earIn !== undefined ? def.coat.earIn : SLOT.LIPS) : undefined) });
  mirrorQ(g, from);
}
// Horns: a curved, tapering tube from the horn core on the poll.
function horns(g, def, lod) {
  const H = def.horn; if (!H) return; const from = g.nv, N = lod === 0 ? 9 : lod === 1 ? 5 : 3, seg = lod === 0 ? 8 : lod === 1 ? 5 : 3, sk = [Q.HEAD, 1];
  g.mat(CLS.WOOD, SLOT.TRIM);
  const pts = []; let p = H.at.slice(), d = H.dir.slice();
  for (let i = 0; i <= N; i++) { pts.push(p.slice()); const f = i / N; d = [d[0] + (H.to[0] - d[0]) * 1.6 / N * (0.4 + f), d[1] + (H.to[1] - d[1]) * 1.6 / N * (0.4 + f), d[2] + (H.to[2] - d[2]) * 1.6 / N * (0.4 + f)]; const l = Math.hypot(...d); d = d.map((v) => v / l); p = [p[0] + d[0] * H.len / N, p[1] + d[1] * H.len / N, p[2] + d[2] * H.len / N]; }
  const rings = pts.map((c, i) => { const a0 = pts[Math.max(0, i - 1)], b0 = pts[Math.min(N, i + 1)], t = [b0[0] - a0[0], b0[1] - a0[1], b0[2] - a0[2]], tl = Math.hypot(...t), ax = t.map((v) => v / tl);
    let ux = -ax[2], uy = 0, uz = ax[0]; const ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul; const vx = ax[1] * uz - ax[2] * uy, vy = ax[2] * ux - ax[0] * uz, vz = ax[0] * uy - ax[1] * ux, r = H.r * (1 - 0.93 * Math.pow(i / N, 1.3));
    return { c, sk, v: i / N, p: (a, o) => { const cs = Math.cos(a) * r, sn = Math.sin(a) * r; o[0] = c[0] + ux * cs + vx * sn; o[1] = c[1] + uy * cs + vy * sn; o[2] = c[2] + uz * cs + vz * sn; return o; } }; });
  tube(g, rings, seg, { cap1: true, uk: 0.2 });
  mirrorQ(g, from);
}
