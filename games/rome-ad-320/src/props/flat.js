// Props library, helpers part 4: plates cut to an outline, blades, straps and flat discs.
import { triangulate } from '../core/geo.js';
import { polyArea } from '../core/util.js';
import { TAU } from './lib.js';
import { curve } from './solid.js';

// Plate cut to an outline [[x, y], ...] in the xy plane, between z0 and z1 (z1 >= z0). Gentle corners of the
// outline are smoothed, sharp ones stay hard. o: { caps: 3 (1 back, 2 front, 0 none), walls (true), grainY }
// With z0 === z1, caps 2 and no walls it is a single sheet (drawn from both sides): the cheapest form.
export function plate(g, pts, z0, z1, o = {}) {
  const P = polyArea(pts) < 0 ? pts.slice().reverse() : pts, n = P.length, caps = o.caps ?? 3, tris = triangulate(P);
  for (const front of [1, 0]) {
    if (!(caps & (front ? 2 : 1))) continue;
    const base = g.nv, z = front ? z1 : z0;
    for (const p of P) g.v(p[0], p[1], z, 0, 0, front ? 1 : -1, o.grainY ? p[1] : p[0], o.grainY ? p[0] : p[1]);
    for (let t = 0; t < tris.length; t += 3) { if (front) g.tri(base + tris[t], base + tris[t + 1], base + tris[t + 2]); else g.tri(base + tris[t], base + tris[t + 2], base + tris[t + 1]); }
  }
  if (o.walls === false || z1 <= z0) return g;
  const en = []; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; en.push([(b[1] - a[1]) / l, -(b[0] - a[0]) / l, l]); }
  const vn = []; for (let i = 0; i < n; i++) { const A = en[(i + n - 1) % n], B = en[i]; vn.push(A[0] * B[0] + A[1] * B[1] > 0.8 ? [A[0] + B[0], A[1] + B[1]] : null); }
  let u = 0;
  for (let i = 0; i < n; i++) {
    const a = P[i], b = P[(i + 1) % n], e = en[i], na = vn[i] || e, nb = vn[(i + 1) % n] || e, k = g.nv;
    g.v(a[0], a[1], z0, na[0], na[1], 0, u, z0); g.v(b[0], b[1], z0, nb[0], nb[1], 0, u + e[2], z0); g.v(b[0], b[1], z1, nb[0], nb[1], 0, u + e[2], z1); g.v(a[0], a[1], z1, na[0], na[1], 0, u, z1);
    g.tri(k, k + 1, k + 2); g.tri(k, k + 2, k + 3); u += e[2];
  }
  return g;
}
// Outline helpers: an arc of points and a mirrored outline (right half given, x >= 0, bottom to top).
export function arcPts(cx, cy, r, a0, a1, n, ry = r) { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * ry]); } return o; }
export const sym = (half) => half.concat(half.slice().reverse().filter((p) => p[0] > 1e-9).map((p) => [-p[0], p[1]]));

// Blade along +y through stations [[x, y, halfWidth, thickness?], ...]; t is the thickness at the rib or back.
// kind: 'diamond' (two edges and a mid-rib), 'wedge' (one edge towards +x, thick back), 'flat' (a single sheet).
export function blade(g, st, t, kind = 'diamond') {
  for (let i = 0; i < st.length - 1; i++) {
    const a = st[i], b = st[i + 1], ta = (a[3] ?? t) / 2, tb = (b[3] ?? t) / 2;
    const La = [a[0] - a[2], a[1], 0], Ra = [a[0] + a[2], a[1], 0], Lb = [b[0] - b[2], b[1], 0], Rb = [b[0] + b[2], b[1], 0];
    if (kind === 'flat') { g.quad(La, Ra, Rb, Lb, 0, a[1]); continue; }
    if (kind === 'wedge') {
      const Sa = [La[0], a[1], ta], sa = [La[0], a[1], -ta], Sb = [Lb[0], b[1], tb], sb = [Lb[0], b[1], -tb];
      g.quad(Sa, Ra, Rb, Sb, 0, a[1]); g.quad(Ra, sa, sb, Rb, 0, a[1]); g.quad(sa, Sa, Sb, sb, 0, a[1]); continue;
    }
    const Fa = [a[0], a[1], ta], Ka = [a[0], a[1], -ta], Fb = [b[0], b[1], tb], Kb = [b[0], b[1], -tb];
    g.quad(Fa, Ra, Rb, Fb, 0, a[1]); g.quad(La, Fa, Fb, Lb, 0, a[1]); g.quad(Ra, Ka, Kb, Rb, 0, a[1]); g.quad(Ka, La, Lb, Kb, 0, a[1]);
  }
  return g;
}

// Flat strip along a path (straps, bands, ribbons); drawn from both sides. w: width.
// o: { side: [x, y, z] direction of the width (default: level, across the path), sub, wf: (t) => width scale,
//      col: (t) => hex, flex: (t) => 0..1 }
export function ribbon(g, pts0, w, o = {}) {
  const pts = curve(pts0, o.sub || 1), n = pts.length, base = g.nv; if (n < 2) return g;
  let len = 0; const tot = pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]) : 0), 0) || 1;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], p = pts[i]; let T = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const tl = Math.hypot(T[0], T[1], T[2]) || 1; T = [T[0] / tl, T[1] / tl, T[2] / tl];
    let S = o.side || [T[2], 0, -T[0]]; let sl = Math.hypot(S[0], S[1], S[2]); if (sl < 1e-4) { S = [1, 0, 0]; sl = 1; } S = [S[0] / sl, S[1] / sl, S[2] / sl];
    const N = [T[1] * S[2] - T[2] * S[1], T[2] * S[0] - T[0] * S[2], T[0] * S[1] - T[1] * S[0]];
    if (i) len += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]);
    const t = len / tot, h = w / 2 * (o.wf ? o.wf(t) : 1); if (o.col) g.hex(o.col(t)); if (o.flex) g.flex(o.flex(t));
    g.v(p[0] - S[0] * h, p[1] - S[1] * h, p[2] - S[2] * h, N[0], N[1], N[2], 0, len); g.v(p[0] + S[0] * h, p[1] + S[1] * h, p[2] + S[2] * h, N[0], N[1], N[2], h * 2, len);
  }
  for (let i = 0; i < n - 1; i++) { const l0 = base + i * 2, r0 = l0 + 1, l1 = l0 + 2, r1 = l0 + 3; g.tri(l0, l1, r1); g.tri(l0, r1, r0); }
  if (o.flex) g.flex(0);
  return g;
}

// Flat disc as a polygon of n corners in the plane y of the current frame, facing up (o.up === false: down).
// o: { rz (elliptical), a0, up }
export function ngon(g, r, n, y = 0, o = {}) {
  const base = g.nv, up = o.up !== false, rz = o.rz ?? r;
  for (let i = 0; i < n; i++) { const a = (o.a0 || 0) + i / n * TAU, x = Math.cos(a) * r, z = Math.sin(a) * rz; g.v(x, y, z, 0, up ? 1 : -1, 0, x, z); }
  for (let i = 1; i < n - 1; i++) { if (up) g.tri(base, base + i + 1, base + i); else g.tri(base, base + i, base + i + 1); }
  return g;
}
