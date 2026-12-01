// Date palm, clipped evergreens (topiary, hedges) and the arching leaf they share. Pure; runs in workers.
import { M } from '../core/mats.js';
import { LEAF_PATTERNS as P, LEAF_ASPECT } from './leaf_glsl.js';
import { TS, full, fine, limb, card, norm, cross } from './tree_core.js';

// Arching leaf: a strip from B along dir (unit) that sags by `droop` metres at its tip; `up` is the side it shows
// to the sky. o: { seg, v, fb, ft, w, flip }
export function blade(g, B, dir, up, len, pat, o = {}) {
  const seg = o.seg || 3, w = (o.w ?? len * LEAF_ASPECT[pat]) / 2, s = norm(cross(dir, up)), v0 = (o.v || 0) * 2, base = g.nv;
  const u0 = pat + (o.flip ? 0.99 : 0.01), u1 = pat + (o.flip ? 0.01 : 0.99), fb = o.fb ?? 0.2, ft = o.ft ?? 1, dr = o.droop || 0;
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, p = [B[0] + dir[0] * len * t, B[1] + dir[1] * len * t - dr * t * t, B[2] + dir[2] * len * t];
    const tg = norm([dir[0] * len, dir[1] * len - 2 * dr * t, dir[2] * len]), n = cross(s, tg);
    g.flex(fb + (ft - fb) * t * t);
    g.v(p[0] - s[0] * w, p[1] - s[1] * w, p[2] - s[2] * w, n[0], n[1] + 0.4, n[2], u0, v0 + t);
    g.v(p[0] + s[0] * w, p[1] + s[1] * w, p[2] + s[2] * w, n[0], n[1] + 0.4, n[2], u1, v0 + t);
  }
  for (let i = 0; i < seg; i++) { const a = base + i * 2; g.tri(a, a + 1, a + 3); g.tri(a, a + 3, a + 2); }
  return g.flex(0);
}

// Date palm: a column of old leaf bases under a head of arching fronds; the lowest hang dry.
export function palm(g, x, y, z, h, r) {
  const tr = 0.19 + 0.012 * h, hh = h * 0.72, lean = [(r.f() - 0.5) * 0.12 * h, (r.f() - 0.5) * 0.12 * h], top = [x + lean[0], y + hh, z + lean[1]];
  const fl = Math.max(2.6, h * 0.3), ph = r.f() * 6.283, green = 0x6f8a4e;
  if (TS.detail === 0) {
    g.set(M.BARK, 0x7a6a56).ao(0.85); limb(g, [[x, y - 0.3, z], top], tr, tr * 0.9, 4);
    g.set(M.FOLIAGE, green).ao(0.9); g.lathe([[0.2, hh - fl * 0.35], [fl * 0.8, hh - fl * 0.05], [fl * 0.6, hh + fl * 0.35], [0.1, hh + fl * 0.6]], { segs: 6, cx: top[0], cz: top[2], cy: y });
    return g.ao(1);
  }
  if (full()) {
    g.set(M.BARK, 0x7a6a56).ao(0.9);
    limb(g, [[x, y - 0.3, z], [x, y + 0.2, z], [x + lean[0] * 0.3, y + hh * 0.5, z + lean[1] * 0.3], top], [tr * 1.25, tr, tr * 0.92, tr * 0.95], 0, TS.detail > 1 ? 10 : 7, 0, 0.1);
    g.set(M.BARK, 0x6a5a40).ao(0.7); limb(g, [[top[0], top[1] - 0.5, top[2]], [top[0], top[1] + 0.25, top[2]], [top[0], top[1] + 0.9, top[2]]], [tr * 1.25, tr * 1.3, tr * 0.3], 0, 6, 0.1, 0.14);
  }
  const n = 20;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, el = 1.25 - 2.0 * u + (r.f() - 0.5) * 0.25, a = i * 2.39996 + ph, dry = u > 0.86, len = fl * (0.8 + 0.3 * r.f()) * (dry ? 0.8 : 1);
    const dir = [Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)], B = [top[0] + dir[0] * tr * 0.6, top[1] + 0.3 + 0.4 * (1 - u), top[2] + dir[2] * tr * 0.6];
    const up = el > 1.2 ? [Math.cos(a + 1.57), 0, Math.sin(a + 1.57)] : [0, 1, 0], vr = Math.floor(r.f() * 6), roll = (r.f() - 0.5) * 0.9;
    const upr = norm([up[0] + Math.cos(a + 1.57) * roll, up[1], up[2] + Math.sin(a + 1.57) * roll]);
    g.set(M.LEAF, dry ? 0x9a8a58 : green).ao(0.65 + 0.35 * (1 - u));
    if (full()) blade(g, B, dir, upr, len, P.FROND, { seg: TS.detail > 1 ? 5 : 3, v: vr, droop: len * (0.28 + 0.5 * u), fb: 0.12, ft: 0.9 });
    if (fine()) {                                                    // the other face of the V-shaped frond, and a young one above it
      blade(g, B, dir, norm([upr[0] - Math.cos(a + 1.57) * 0.9, upr[1], upr[2] - Math.sin(a + 1.57) * 0.9]), len * 0.97, P.FROND, { seg: 5, v: vr + 1, droop: len * (0.28 + 0.5 * u), fb: 0.12, ft: 0.9 });
      if (!dry) blade(g, B, norm([dir[0], dir[1] + 0.35, dir[2]]), [Math.cos(a + 1.3), 0.6, Math.sin(a + 1.3)], len * 0.7, P.FROND, { seg: 4, v: vr + 2, droop: len * 0.2, fb: 0.12, ft: 0.9 });
    }
  }
  return g.ao(1);
}

// Clipped evergreen (box, myrtle, cypress): a closed mass in one of the shapes Roman gardeners cut.
// shape: 'ball' | 'cone' | 'tiers' | 'drum'. s = overall height.
export function topiary(g, x, y, z, s, shape, tint, r) {
  const far = TS.detail === 0, n = far ? 5 : TS.detail === 1 ? 6 : 9, ph = r.f() * 6.283;
  const prof = shape === 'cone' ? [[0.30, 0.1], [0.34, 0.2], [0.2, 0.6], [0.02, 1]]
    : shape === 'tiers' ? [[0.3, 0.12], [0.36, 0.26], [0.3, 0.4], [0.12, 0.46], [0.24, 0.56], [0.26, 0.68], [0.1, 0.78], [0.16, 0.86], [0.02, 1]]
      : shape === 'drum' ? [[0.4, 0.05], [0.42, 0.5], [0.4, 0.92], [0.02, 1]] : [[0.2, 0.3], [0.38, 0.46], [0.42, 0.66], [0.3, 0.9], [0.02, 1]];
  if (far || full()) {
    if (shape !== 'drum') { g.set(M.BARK, 0x5a4a3c).ao(0.7); limb(g, [[x, y - 0.1, z], [x, y + prof[0][1] * s + 0.05, z]], 0.035 * s, 0.03 * s, 4); }
    g.set(M.FOLIAGE, tint).ao(0.9); g.push().translate(x, y, z).rotY(ph);
    g.lathe((far ? prof.filter((p, i) => i % 2 === 0 || i === prof.length - 1) : prof).map(([q, t]) => [q * s, t * s]), { segs: n }); g.pop();
  }
  if (fine()) fuzz(g, (t, a) => { const i = Math.min(prof.length - 2, Math.floor(t * (prof.length - 1))), f = t * (prof.length - 1) - i, q = (prof[i][0] + (prof[i + 1][0] - prof[i][0]) * f) * s; return [[x + Math.cos(a) * q, y + (prof[i][1] + (prof[i + 1][1] - prof[i][1]) * f) * s, z + Math.sin(a) * q], [Math.cos(a), 0.3, Math.sin(a)]]; }, Math.round(60 * s), tint, r);
  return g.ao(1);
}
// Shoots that have grown since the last clipping: small sprigs standing a hand's breadth out of a clipped surface.
export function fuzz(g, at, n, tint, r) {
  g.set(M.LEAF, tint);
  for (let i = 0; i < n; i++) {
    const [p, o] = at(r.f(), r.f() * 6.283), d = norm([o[0] + (r.f() - 0.5) * 1.2, o[1] + 0.5 + (r.f() - 0.5), o[2] + (r.f() - 0.5) * 1.2]), l = 0.08 + 0.08 * r.f();
    g.ao(0.8 + 0.2 * r.f()); card(g, [p[0] - d[0] * 0.05, p[1] - d[1] * 0.05, p[2] - d[2] * 0.05], [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l], o, P.MYRTLE, { v: 8 + Math.floor(r.f() * 6), fb: 0.1, ft: 0.7 });
  }
}
// Clipped hedge from a to b ([x, y, z] at ground level), hh high, w thick.
export function hedge(g, a, b, hh, w, tint, r) {
  const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, nx = -dz / l * w / 2, nz = dx / l * w / 2, k = 0.86;
  if (TS.detail === 0 || full()) {
    g.set(M.FOLIAGE, tint).ao(0.75);
    g.quad([a[0] + nx, a[1], a[2] + nz], [b[0] + nx, b[1], b[2] + nz], [b[0] + nx * k, b[1] + hh, b[2] + nz * k], [a[0] + nx * k, a[1] + hh, a[2] + nz * k]);
    g.quad([b[0] - nx, b[1], b[2] - nz], [a[0] - nx, a[1], a[2] - nz], [a[0] - nx * k, a[1] + hh, a[2] - nz * k], [b[0] - nx * k, b[1] + hh, b[2] - nz * k]);
    g.ao(0.95).quad([a[0] + nx * k, a[1] + hh, a[2] + nz * k], [b[0] + nx * k, b[1] + hh, b[2] + nz * k], [b[0] - nx * k, b[1] + hh, b[2] - nz * k], [a[0] - nx * k, a[1] + hh, a[2] - nz * k]);
    g.ao(0.75).quad([a[0] - nx, a[1], a[2] - nz], [a[0] + nx, a[1], a[2] + nz], [a[0] + nx * k, a[1] + hh, a[2] + nz * k], [a[0] - nx * k, a[1] + hh, a[2] - nz * k]);
    g.quad([b[0] + nx, b[1], b[2] + nz], [b[0] - nx, b[1], b[2] - nz], [b[0] - nx * k, b[1] + hh, b[2] - nz * k], [b[0] + nx * k, b[1] + hh, b[2] + nz * k]);
  }
  if (fine()) fuzz(g, (t, q) => { const sd = q < 2.1 ? 1 : q < 4.2 ? -1 : 0, e = sd ? 0.5 + 0.5 * (q % 2.1) / 2.1 : 1, kk = sd ? 1 - (1 - k) * e : k * (2 * (q % 2.1) / 2.1 - 1);
    return [[a[0] + dx * t + nx * kk * (sd || 1), a[1] + (b[1] - a[1]) * t + hh * e, a[2] + dz * t + nz * kk * (sd || 1)], sd ? [nx * sd, 0.2, nz * sd] : [0, 1, 0]]; }, Math.round(l * (hh + w) * 14), tint, r);
  return g.ao(1);
}
