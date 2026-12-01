// Shared pieces of the plant builders: detail level, seeds, limbs (tapered bark tubes that bend in the wind)
// and leaf cards. Pure; runs in workers. Everything is emitted through the Geo, so its transform stack applies.
import { RNG, hashInt, hash2i } from '../core/util.js';
import { LEAF_ASPECT } from './leaf_glsl.js';

// detail: 0 far massing, 1 street level, 2 arm's reach. extras: at level 2 emit only what level 1 lacks, so the
// arm's-reach layer can be laid over a street-level tree that is already there (same seed, same skeleton).
export const TS = { detail: 1, extras: false, share: 1 };     // share: fraction of the arm's-reach sprays to draw (budget)
export const full = () => !TS.extras;                    // draw the parts a level-1 tree has
export const fine = () => TS.detail >= 2;                // draw the parts only level 2 has

// A private generator for one plant. It takes exactly `draws` numbers from the caller's rng whatever the detail
// level, so every level grows the same plant and the caller's later random choices do not depend on the level.
export function plantRng(rng, draws, x, z, h) {
  let s = hash2i(Math.round(x * 8), Math.round(z * 8), Math.round(h * 16));
  if (rng) for (let i = 0; i < draws; i++) s = hashInt(s ^ Math.floor(rng.f() * 4294967296));
  return new RNG(s || 1);
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// point on the quadratic curve a -> (control c) -> b
export const bez = (a, c, b, t) => lerp3(lerp3(a, c, t), lerp3(c, b, t), t);

// Limb: tube along pts with radius r0 -> r1 (or an array of radii) and wind flex f0 -> f1. Bark uv: u round the
// limb, v along it (metres). Thin limbs (sides < 5) share their seam vertex.
export function limb(g, pts, r0, r1, sides, f0 = 0, f1 = f0) {
  const n = pts.length, base = g.nv, w = sides >= 5 ? sides + 1 : sides, rs = Array.isArray(r0) ? r0 : null;
  const circ = Math.max(0.25, 2 * Math.PI * (rs ? rs[0] : r0));
  let sx = 1, sy = 0, sz = 0, vacc = 0;
  for (let i = 0; i < n; i++) {
    const p = pts[i], t = norm(sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]));
    if (i === 0 && Math.abs(t[1]) <= 0.9) { sx = t[2]; sy = 0; sz = -t[0]; }
    const d = sx * t[0] + sy * t[1] + sz * t[2]; sx -= d * t[0]; sy -= d * t[1]; sz -= d * t[2];
    const sl = Math.hypot(sx, sy, sz) || 1; sx /= sl; sy /= sl; sz /= sl;
    const ux = t[1] * sz - t[2] * sy, uy = t[2] * sx - t[0] * sz, uz = t[0] * sy - t[1] * sx;
    if (i > 0) vacc += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]);
    const k = n > 1 ? i / (n - 1) : 0, rr = rs ? rs[i] : r0 + (r1 - r0) * k; g.flex(f0 + (f1 - f0) * k);
    for (let s = 0; s < w; s++) {
      const a = s / sides * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), nx = sx * c + ux * sn, ny = sy * c + uy * sn, nz = sz * c + uz * sn;
      g.v(p[0] + nx * rr, p[1] + ny * rr, p[2] + nz * rr, nx, ny, nz, s / sides * circ, vacc);
    }
  }
  for (let i = 0; i < n - 1; i++) for (let s = 0; s < sides; s++) {
    const a = base + i * w + s, b = base + i * w + (s + 1) % w, c = a + w, d = b + w;
    g.tri(a, b, c); g.tri(b, d, c);
  }
  return g.flex(0);
}

// Leaf card from its stem end B to its tip T, turned to face `out` as far as its direction allows. Its shading
// normal leans towards the direction from the crown centre c (if given), so a crown shades as one volume.
// o: { v: variant, fb, ft: flex at stem and tip, w: width (default: the pattern's aspect), c: crown centre, flip }
export function card(g, B, T, out, pat, o = {}) {
  const dir = sub(T, B), len = Math.hypot(dir[0], dir[1], dir[2]) || 1e-6, w = (o.w ?? len * LEAF_ASPECT[pat]) / 2;
  let s = cross(dir, out); if (s[0] * s[0] + s[1] * s[1] + s[2] * s[2] < 1e-8 * len * len) s = cross(dir, [out[1], out[2], out[0]]);
  s = norm(s); const fn = norm(cross(s, dir)), c = o.c, v0 = (o.v || 0) * 2, u0 = pat + (o.flip ? 0.99 : 0.01), u1 = pat + (o.flip ? 0.01 : 0.99);
  const put = (p, u, v) => {
    let nx = fn[0], ny = fn[1], nz = fn[2];
    if (c) { const r = norm(sub(p, c)); nx = nx * 0.45 + r[0] * 0.55; ny = ny * 0.45 + r[1] * 0.55; nz = nz * 0.45 + r[2] * 0.55; }
    return g.v(p[0], p[1], p[2], nx, ny, nz, u, v);
  };
  g.flex(o.fb ?? 0.5);
  const a = put([B[0] - s[0] * w, B[1] - s[1] * w, B[2] - s[2] * w], u0, v0), b = put([B[0] + s[0] * w, B[1] + s[1] * w, B[2] + s[2] * w], u1, v0);
  g.flex(o.ft ?? 1);
  const cc = put([T[0] + s[0] * w, T[1] + s[1] * w, T[2] + s[2] * w], u1, v0 + 1), d = put([T[0] - s[0] * w, T[1] - s[1] * w, T[2] - s[2] * w], u0, v0 + 1);
  g.tri(a, b, cc); g.tri(a, cc, d);
  return g.flex(0);
}
