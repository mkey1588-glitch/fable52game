// Garment kit: the tools every garment mesh is built with. Pure (SkinGeo only).
// Cloth is a sheet wrapped round a vertical axis of the rest pose (the trunk, an arm, a leg), kept outside the
// body envelope of shape.js, weighted with autoSkin so it bends where the body bends.
// Conventions for CLOTH vertices (read by cloth_glsl.js):
//   uv.x  0..1 round the wrapped axis from the front centre line towards the figure's left
//   uv.y  height above the ground in metres in the rest pose
//   A     zone (Z below);   B  distance above the free lower edge (hem, cuff) in units of 4 mm, 0..255
import { SkinGeo, CLS, SLOT, autoSkin } from '../skin.js';
import { B } from '../skeleton.js';
import { trunkRadius, arm, leg } from '../shape.js';
export { SkinGeo, CLS, SLOT, autoSkin, B };

export const TAU = Math.PI * 2, PI = Math.PI;
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// Zones of cloth (material parameter A)
export const Z = { BODY: 0, SLEEVE: 1, CLOAK: 2, PALLA: 3, TOGA: 4, TABLION: 5, APRON: 6, HIDE: 7, LOIN: 8, WRAPS: 9, BRACAE: 10, LINING: 11, NECK: 12, CUFF: 13, BAND: 14, FELT: 15, HOOD: 16, BORDER: 17, TBAND: 18 };
// columns round the body and a detail factor per level of detail
export const COLS = [48, 18, 8];

// rounded box: radius at angle a of a shape with half-width w, front depth df, back depth db
export const sup = (a, w, df, db, n = 2.5) => { const c = Math.cos(a), s = Math.abs(Math.sin(a)), d = c >= 0 ? df : db; return 1 / Math.pow(Math.pow(s / w, n) + Math.pow(Math.abs(c) / d, n), 1 / n); };
// Radius of the body about the axis x = 0, z = 0 at height y, direction a: the trunk above the crotch, both legs below.
export function hull(build, y, a) {
  const tr = y > 0.8 ? trunkRadius(build, Math.max(y, 0.82), a) : 0; if (y >= 0.97) return tr;
  const L = leg(build, Math.max(y, 0.075)), lg = sup(a, L.cx + L.rx, L.rz + L.cz, L.rz - L.cz, 2.6);
  return Math.max(tr, lg * (1 - sm(0.93, 0.97, y)));
}
// The same with the hanging arms inside (for cloaks and mantles).
export function hullArms(build, y, a) {
  const h = hull(build, y, a); if (y > 1.45 || y < 0.76) return h;
  const A = arm(Math.max(y, 0.85)), k = sm(1.45, 1.39, y) * sm(0.76, 0.86, y);
  return Math.max(h, sup(a, 0.175 + A.rx, A.rz + 0.02, A.rz + 0.02, 2.3) * k);
}
// Folds of hanging cloth as a function of the angle round the body: 0 (valley) .. ~1.1 (ridge), 2 pi periodic.
export const fold = (a, ph = 0) => { const p = (n, f) => { const c = 0.5 + 0.5 * Math.cos(n * (a + ph) + f); return c * c; }; return 0.5 * p(5, 0.4) + 0.34 * p(8, 2.1) + 0.28 * p(3, 4.0); };
export const FOLD_MEAN = 0.42;
export const foldAt = (lod, a, ph) => (lod === 0 ? fold(a, ph) : lod === 1 ? lerp(FOLD_MEAN, fold(a, ph), 0.5) : FOLD_MEAN);
// evenly spread row parameters 0..1 (n intervals), optionally crowded towards the end (p > 1) or the start (p < 1)
// piecewise-linear table lookup: T = [[x, v], ...] sorted by x ascending
export function tab(T, x) { if (x <= T[0][0]) return T[0][1]; const n = T.length; if (x >= T[n - 1][0]) return T[n - 1][1]; let i = 1; while (T[i][0] < x) i++; const a = T[i - 1], b = T[i]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); }
export const rowsN = (n, p = 1) => Array.from({ length: n + 1 }, (_, i) => Math.pow(i / n, p));

// Sheet wrapped round a vertical axis. Columns at angles a0..a1 (0 = front, growing towards the figure's left),
// rows from top(a) down to bot(a) at the parameters o.rows (0 = top .. 1 = bottom).
// o: { n, rows, a0, a1, cx, cz, top(a), bot(a), r(a, y, t) radius, sk(a, x, y, z, t), sway(t, a, y), u(a, t), v(y, t, a), flip,
//      edge(y, yb, t, a) -> B (distance above the free edge / 4 mm), ang(a, t, y) -> the angle the point really lies at (a sheet
//      whose edges are not vertical: a stays the column's own angle for top, bot, u, sway), dy(a, t) -> added height }
export function wrap(g, o) {
  const a0 = o.a0 ?? 0, a1 = o.a1 ?? TAU, n = o.n, rows = o.rows, cx = o.cx || 0, cz = o.cz || 0, base = g.nv, pb = g.pb, W = n + 1;
  for (let j = 0; j < rows.length; j++) for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n, t = rows[j], yt = o.top(a), yb = o.bot(a), y = yt + (yb - yt) * t + (o.dy ? o.dy(a, t) : 0), aa = o.ang ? o.ang(a, t, y) : a, r = o.r(aa, y, t, a);
    const x = cx + Math.sin(aa) * r, z = cz + Math.cos(aa) * r;
    g.pb = clamp(Math.round(o.edge ? o.edge(y, yb, t, a) : (y - yb) * 250), 0, 255);
    g.sway(o.sway ? o.sway(t, a, y) : 0);
    g.v(x, y, z, 0, 0, 0, o.u ? o.u(a, t) : a / TAU, o.v ? o.v(y, t, a) : y, o.sk ? o.sk(aa, x, y, z, t) : autoSkin('skirt', x, y, z));
  }
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const p = base + j * W + i, q = p + W; if (o.flip) g.quad(q, p, p + 1, q + 1); else g.quad(q, q + 1, p + 1, p); }
  g.sway(0); g.pb = pb; return base;
}
// Remember where a piece starts, then line(g, mark) gives it a second layer facing the other way, d metres inside
// (cloaks, veils, the inside of hems and wide sleeves). The layer is added when the part is finished and keeps the
// normals of the outer face, so that both layers move together in the vertex shader. zone >= 0: its own zone.
export const mark = (g) => [g.nv, g.idx.length];
export function line(g, m, d = 0.003, zone = -1) { (g.linings || (g.linings = [])).push([m[0], m[1], g.nv, g.idx.length, d, zone]); return g; }
// the lower `rows` rows of the sheet a wrap() call returned `base` for (n columns): for lining a hem
export const hemMark = (g, m, n, rows) => [g.nv - (rows + 1) * (n + 1), m[1]];
function applyLinings(g) {
  for (const [v0, i0, v1, i1, d, zone] of g.linings || []) {
    const off = g.nv - v0, I = g.idx;
    for (let i = v0; i < v1; i++) {
      g.pos.push(g.pos[i * 3] - g.nrm[i * 3] * d, g.pos[i * 3 + 1] - g.nrm[i * 3 + 1] * d, g.pos[i * 3 + 2] - g.nrm[i * 3 + 2] * d); g.nrm.push(g.nrm[i * 3], g.nrm[i * 3 + 1], g.nrm[i * 3 + 2]);
      g.uv.push(g.uv[i * 2], g.uv[i * 2 + 1]); g.sw.push(g.sw[i]); for (let k = 0; k < 8; k++) g.sk.push(g.sk[i * 8 + k]);
      g.mt.push(g.mt[i * 4], g.mt[i * 4 + 1], zone < 0 ? g.mt[i * 4 + 2] : zone, g.mt[i * 4 + 3]);
    }
    for (let t = i0; t < i1; t += 3) if (I[t] >= v0 && I[t + 1] >= v0 && I[t + 2] >= v0) g.idx.push(I[t] + off, I[t + 2] + off, I[t + 1] + off);
  }
  return g;
}
// A band round the body at a fixed distance outside the envelope (belts, girdles, the rolled top of a loincloth).
export function band(g, build, y0, y1, off, n, o = {}) {
  return wrap(g, { n, rows: o.rows || [0, 1], top: () => y1, bot: () => y0, r: (a, y) => hull(build, y, a) + off + (o.bulge ? o.bulge(a, y) : 0), sk: o.sk, edge: () => 0 });
}
// A ribbon along a line of points: P[i] = [x, y, z], W[i] = half-width vector, skin(i, p) -> weights. It faces the way
// a strap running downwards with W = +x faces +z (o.flip turns it over) and is lined, so it shows from both sides.
export function ribbon(g, P, W, skin, o = {}) {
  const base = g.nv, n = P.length, m = mark(g);
  for (let i = 0; i < n; i++) { const p = P[i], w = Array.isArray(W[0]) ? W[i] : W, s = typeof skin === 'function' ? skin(i, p) : skin; if (o.sway) g.sway(o.sway(i / (n - 1)));
    for (const k of [-1, 1]) g.v(p[0] + w[0] * k, p[1] + w[1] * k, p[2] + w[2] * k, 0, 0, 0, o.u0 !== undefined ? o.u0 + (k + 1) / 2 * (o.du || 0.02) : (k + 1) / 2, o.v ? o.v(i, p) : p[1], s); }
  for (let i = 0; i < n - 1; i++) { const a = base + i * 2; if (o.flip) g.quad(a, a + 1, a + 3, a + 2); else g.quad(a, a + 2, a + 3, a + 1); }
  g.sway(0); line(g, m, o.thick || 0.0025); return base;
}
// A small solid lump (buckle, brooch, purse, toggle): an ellipsoid-like loft along an axis.
export function lump(g, c, ax, len, rx, rz, skin, segs = 6, rings = [[-0.5, 0.55], [-0.3, 1], [0.3, 1], [0.5, 0.55]], fwd) {
  const f = fwd || (Math.abs(ax[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]), k = ax[0] * f[0] + ax[1] * f[1] + ax[2] * f[2], fw = [f[0] - ax[0] * k, f[1] - ax[1] * k, f[2] - ax[2] * k], l = Math.hypot(...fw) || 1;
  return g.loft(rings.map(([t, s]) => ({ c: [c[0] + ax[0] * len * t, c[1] + ax[1] * len * t, c[2] + ax[2] * len * t], rx: rx * s, rz: rz * s, ax, fwd: [fw[0] / l, fw[1] / l, fw[2] / l], sk: skin, v: c[1] })), segs, { cap0: true, cap1: true });
}
// Levels 1 and 2 may not use the fine bones: move their weights to hand, foot and head.
const COARSE = { [B.LFING]: B.LHAND, [B.LFING2]: B.LHAND, [B.LTHUMB]: B.LHAND, [B.RFING]: B.RHAND, [B.RFING2]: B.RHAND, [B.RTHUMB]: B.RHAND, [B.LTOE]: B.LFT, [B.RTOE]: B.RFT, [B.JAW]: B.HEAD };
export function coarse(g, lod) { if (lod > 0) for (let i = 0; i < g.sk.length; i += 2) { const b = COARSE[g.sk[i]]; if (b !== undefined) g.sk[i] = b; } return g; }
// Blend two weight lists: (1 - k) of a, k of b.
export function mixSkin(a, b, k) { const o = []; for (let i = 0; i < a.length; i += 2) o.push(a[i], a[i + 1] * (1 - k)); for (let i = 0; i < b.length; i += 2) o.push(b[i], b[i + 1] * k); return o; }
export const part = (build) => (lod) => applyLinings(coarse(build(lod), lod).normals()).finish();
