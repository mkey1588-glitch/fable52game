// Props library, shared geometry helpers, part 1: levels of detail, colour, parametric surfaces, turned work.
// Pure (no DOM, no three.js). All helpers draw into a Geo in its current frame and keep winding and normals
// consistent (front = the side the normal points to), because back faces are lit with a flipped normal.
import { RNG, hashStr } from '../core/util.js';

export const TAU = Math.PI * 2;
export const lodOf = (o) => (o && o.lod !== undefined ? Math.max(0, Math.min(2, o.lod | 0)) : 1);
export const pk = (L, a, b, c) => (L <= 0 ? a : L === 1 ? b : c);            // a value per level of detail
export const rngOf = (o, name) => new RNG((((o && o.seed) | 0) * 7919 + hashStr(name)) >>> 0);
const ch = (v) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));
export const shade = (h, k) => (ch(((h >> 16) & 255) * k) << 16) | (ch(((h >> 8) & 255) * k) << 8) | ch((h & 255) * k);
export const mixHex = (a, b, t) => (ch(((a >> 16) & 255) * (1 - t) + ((b >> 16) & 255) * t) << 16) | (ch(((a >> 8) & 255) * (1 - t) + ((b >> 8) & 255) * t) << 8) | ch((a & 255) * (1 - t) + (b & 255) * t);
export const curHex = (g) => (g.r << 16) | (g.g << 8) | g.b;

// Enter a frame at p whose +y axis points along d (for things made about the y axis). Leave with g.pop().
export function aim(g, p, d) {
  const l = Math.hypot(d[0], d[1], d[2]) || 1, yx = d[0] / l, yy = d[1] / l, yz = d[2] / l;
  const r = Math.abs(yz) > 0.9 ? [0, yz > 0 ? -1 : 1, 0] : [0, 0, 1];
  let xx = yy * r[2] - yz * r[1], xy = yz * r[0] - yx * r[2], xz = yx * r[1] - yy * r[0]; const xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
  const zx = xy * yz - xz * yy, zy = xz * yx - xx * yz, zz = xx * yy - xy * yx;
  return g.push()._mul([xx, yx, zx, p[0], xy, yy, zy, p[1], xz, yz, zz, p[2]]);
}
// Reverse the winding of every triangle added since index mark i0 (after drawing under a mirroring scale).
export function flipFrom(g, i0) { for (let i = i0; i < g.ni; i += 3) { const t = g.idx[i + 1]; g.idx[i + 1] = g.idx[i + 2]; g.idx[i + 2] = t; } return g; }
// Draw fn() mirrored in the plane x = 0 of the current frame.
export function mirrorX(g, fn) { const i0 = g.ni; g.push().scale(-1, 1, 1); fn(); g.pop(); return flipFrom(g, i0); }

// Parametric surface P(u, v) -> [x, y, z] (u, v in 0..1) as nu x nv cells with smooth normals accumulated from
// the faces, so poles and seams come out right. Front = dP/du x dP/dv; o.flip reverses it.
// o: { flip, wrap (u closes on itself), wrapV, uv: (u, v) => [U, V] (default metres: u x longest row, v by arc length),
//      us, vs, u0, v0, swap (exchange U and V), col: (u, v) => hex, ao: (u, v) => 0..1, flex: (u, v) => 0..1 (wind) }
export function surf(g, nu, nv, P, o = {}) {
  const W = nu + 1, H = nv + 1, n = W * H, pos = new Float64Array(n * 3), nr = new Float64Array(n * 3);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const p = P(i / nu, j / nv), k = (j * W + i) * 3; pos[k] = p[0]; pos[k + 1] = p[1]; pos[k + 2] = p[2]; }
  const face = (a, b, c) => {
    const ax = pos[a * 3], ay = pos[a * 3 + 1], az = pos[a * 3 + 2], ex = pos[b * 3] - ax, ey = pos[b * 3 + 1] - ay, ez = pos[b * 3 + 2] - az, fx = pos[c * 3] - ax, fy = pos[c * 3 + 1] - ay, fz = pos[c * 3 + 2] - az;
    const x = ey * fz - ez * fy, y = ez * fx - ex * fz, z = ex * fy - ey * fx;
    for (const q of [a, b, c]) { nr[q * 3] += x; nr[q * 3 + 1] += y; nr[q * 3 + 2] += z; }
  };
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i; face(a, a + 1, a + W + 1); face(a, a + W + 1, a + W); }
  const d2 = (a, b) => (pos[a * 3] - pos[b * 3]) ** 2 + (pos[a * 3 + 1] - pos[b * 3 + 1]) ** 2 + (pos[a * 3 + 2] - pos[b * 3 + 2]) ** 2;
  const merge = (list) => { let x = 0, y = 0, z = 0; for (const q of list) { x += nr[q * 3]; y += nr[q * 3 + 1]; z += nr[q * 3 + 2]; } for (const q of list) { nr[q * 3] = x; nr[q * 3 + 1] = y; nr[q * 3 + 2] = z; } };
  if (o.wrap) for (let j = 0; j < H; j++) merge([j * W, j * W + nu]);
  if (o.wrapV) for (let i = 0; i < W; i++) merge([i, nv * W + i]);
  for (const j of [0, nv]) if (d2(j * W, j * W + (nu >> 1)) < 1e-14 && d2(j * W, j * W + 1) < 1e-14) { const l = []; for (let i = 0; i < W; i++) l.push(j * W + i); merge(l); }
  let lu = 0; const cum = new Float64Array(n);
  for (let j = 0; j < H; j++) { let s = 0; for (let i = 1; i < W; i++) s += Math.sqrt(d2(j * W + i, j * W + i - 1)); if (s > lu) lu = s; }
  for (let i = 0; i < W; i++) for (let j = 1; j < H; j++) cum[j * W + i] = cum[(j - 1) * W + i] + Math.sqrt(d2(j * W + i, (j - 1) * W + i));
  const base = g.nv, s = o.flip ? -1 : 1, us = o.us ?? 1, vs = o.vs ?? 1, u0 = o.u0 || 0, v0 = o.v0 || 0;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const q = j * W + i, k = q * 3, u = i / nu, v = j / nv;
    let U, V; if (o.uv) { const t = o.uv(u, v); U = t[0]; V = t[1]; } else { U = u0 + u * lu * us; V = v0 + cum[q] * vs; }
    if (o.col) g.hex(o.col(u, v)); if (o.ao) g.ao(o.ao(u, v)); if (o.flex) g.flex(o.flex(u, v));
    g.v(pos[k], pos[k + 1], pos[k + 2], s * nr[k], s * nr[k + 1], s * nr[k + 2], o.swap ? V : U, o.swap ? U : V);
  }
  if (o.flex) g.flex(0);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * W + i, b = a + 1, c = a + W, d = c + 1, t1 = d2(a, b) > 1e-14, t2 = d2(c, d) > 1e-14;
    if (o.flip) { if (t1) g.tri(base + a, base + d, base + b); if (t2) g.tri(base + a, base + c, base + d); }
    else { if (t1) g.tri(base + a, base + b, base + d); if (t2) g.tri(base + a, base + d, base + c); }
  }
  return g;
}

// ---- profiles for turned work: [[r, y], ...] in drawing order; [r, y, 1] marks a hard edge -----------------------
// Smooth a profile: each span is divided into `sub` parts along a spline that keeps hard edges hard.
export function refine(prof, sub) {
  if (sub < 2) return prof; const out = [], n = prof.length; let y0 = Infinity, y1 = -Infinity;
  for (const q of prof) { if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
  const dir = (k) => { const a = prof[Math.max(0, k - 1)], b = prof[Math.min(n - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  for (let k = 0; k < n - 1; k++) {
    const a = prof[k], b = prof[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), sd = [(b[0] - a[0]) / (L || 1), (b[1] - a[1]) / (L || 1)];
    const ta = a[2] || k === 0 ? sd : dir(k), tb = b[2] || k === n - 2 ? sd : dir(k + 1);
    out.push(a);
    for (let i = 1; i < sub; i++) {
      const t = i / sub, t2 = t * t, t3 = t2 * t, h0 = 2 * t3 - 3 * t2 + 1, h1 = t3 - 2 * t2 + t, h2 = -2 * t3 + 3 * t2, h3 = t3 - t2;
      out.push([Math.max(0, h0 * a[0] + h1 * ta[0] * L + h2 * b[0] + h3 * tb[0] * L), Math.min(y1, Math.max(y0, h0 * a[1] + h1 * ta[1] * L + h2 * b[1] + h3 * tb[1] * L))]);
    }
  }
  out.push(prof[n - 1]); return out;
}
// Reduce a profile to at most n points, dropping those that change the outline least.
export function thin(prof, n) {
  const p = prof.slice(); let low = p[0], wide = p[0];                      // keep what it stands on and its girth
  for (const q of p) { if (q[1] < low[1] - 1e-9) low = q; if (q[0] > wide[0]) wide = q; }
  while (p.length > Math.max(2, n)) {
    let best = -1, bw = Infinity;
    for (let k = 1; k < p.length - 1; k++) {
      if (p[k] === low || p[k] === wide) continue;
      const a = p[k - 1], b = p[k], c = p[k + 1], w = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) * (b[2] ? 2.5 : 1);
      if (w < bw) { bw = w; best = k; }
    }
    if (best < 0) break; p.splice(best, 1);
  }
  return p;
}
