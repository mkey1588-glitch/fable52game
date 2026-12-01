// Tack as figure parts fitted to each animal's own surface: halter, bridle with bit rings, nosebag, the chariot
// horse's breast band, girth and yoke pad, a dog's collar. (Pack saddles and loads: qpack.js.) Pure.
// Straps are laid on the body surface of qbody.js and skinned like the hide under them, so they move with it.
import { SkinGeo, CLS, SLOT } from '../skin.js';
import { Q } from './qskel.js';
import { tube, mirrorQ, bodyRing, ringPoint, TAU } from './qmesh.js';
import { surfAt } from './qhead.js';

const P = [0, 0, 0];
// A strap round the body at ring t, from angle a0 to a1 (0 = back line), half as wide as hw (in ring units), standing e proud.
export function band(g, def, t, hw, e, a0 = 0, a1 = TAU, segs = 16) {
  const rows = [[-1, 0.25], [-0.6, 1], [0.6, 1], [1, 0.25]], b = g.nv, n = def.body.length - 1;
  rows.forEach(([f, k], j) => { const r = bodyRing(def, Math.max(0, Math.min(n, t + f * hw))); for (let s = 0; s <= segs; s++) { const a = a0 + (a1 - a0) * s / segs; ringPoint(r, a, P, e * k); g.v(P[0], P[1], P[2], 0, 0, 0, s / segs * 3, j / 3, r.sk); } });
  for (let j = 0; j < 3; j++) for (let s = 0; s < segs; s++) { const a = b + j * (segs + 1) + s, c = a + segs + 1; g.quad(a, a + 1, c + 1, c); }
  return g;
}
// A strap along a path drawn in side view on the left flank: pts [[y, z], ...]; w half-width (m); t0, t1 the stretch of body to search.
export function strap(g, def, pts, w, e, t0, t1, sk) {
  const S = pts.map((p) => surfAt(def, p[0], p[1], t0, t1, e)), b = g.nv, N = S.length - 1;
  S.forEach((s, i) => { const a = S[Math.max(0, i - 1)].p, c = S[Math.min(N, i + 1)].p, tx = c[0] - a[0], ty = c[1] - a[1], tz = c[2] - a[2];
    let wx = s.n[1] * tz - s.n[2] * ty, wy = s.n[2] * tx - s.n[0] * tz, wz = s.n[0] * ty - s.n[1] * tx; const l = Math.hypot(wx, wy, wz) || 1; wx *= w / l; wy *= w / l; wz *= w / l;
    for (const [f, k] of [[-1, 0.3], [-0.55, 1], [0.55, 1], [1, 0.3]]) g.v(s.p[0] + wx * f - s.n[0] * e * (1 - k), s.p[1] + wy * f - s.n[1] * e * (1 - k), s.p[2] + wz * f - s.n[2] * e * (1 - k), 0, 0, 0, i * 0.3, (f + 1) / 2, sk || s.sk); });
  const A = S[0].p, B = S[1].p, C = [g.pos[(b + 3) * 3] - g.pos[b * 3], g.pos[(b + 3) * 3 + 1] - g.pos[b * 3 + 1], g.pos[(b + 3) * 3 + 2] - g.pos[b * 3 + 2]], T = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], n0 = S[0].n;
  const flip = (T[1] * C[2] - T[2] * C[1]) * n0[0] + (T[2] * C[0] - T[0] * C[2]) * n0[1] + (T[0] * C[1] - T[1] * C[0]) * n0[2] < 0;
  for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) { const a = b + i * 4 + j, c = a + 4; if (flip) g.quad(a, a + 1, c + 1, c); else g.quad(a, c, c + 1, a + 1); }
  return g;
}
const ring3 = (g, c, n, r, th, sk) => {                             // a small metal ring lying on the surface (bit ring, halter ring)
  let ax = n[1], ay = -n[0], az = 0; const al = Math.hypot(ax, ay) || 1; ax /= al; ay /= al; const bx = n[1] * az - n[2] * ay, by = n[2] * ax - n[0] * az, bz = n[0] * ay - n[1] * ax;
  const rings = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * TAU, cs = Math.cos(a) * r, sn = Math.sin(a) * r, cc = [c[0] + ax * cs + bx * sn + n[0] * th, c[1] + ay * cs + by * sn + n[1] * th, c[2] + az * cs + bz * sn + n[2] * th], ox = (ax * cs + bx * sn) / r, oy = (ay * cs + by * sn) / r, oz = (az * cs + bz * sn) / r;
    rings.push({ c: cc, sk, v: i, p: (b, o) => { const u = Math.cos(b) * th, v = Math.sin(b) * th; o[0] = cc[0] + ox * u + n[0] * v; o[1] = cc[1] + oy * u + n[1] * v; o[2] = cc[2] + oz * u + n[2] * v; return o; } }); }
  tube(g, rings, 5, { uk: 0.1 });
};
const none = () => { const g = new SkinGeo(); g.v(0, 0, 0, 0, 1, 0, 0, 0, [0, 1]); g.v(0, 0, 0, 0, 1, 0, 0, 0, [0, 1]); g.v(0, 0, 0, 0, 1, 0, 0, 0, [0, 1]); g.tri(0, 1, 2); return g.finish(); };   // nothing to draw at this distance
const fin = (g) => g.normals().finish();

// Headstall shared by halter and bridle: noseband, crown piece behind the ears, cheek straps; ring under the chin.
function headstall(g, def, lod, bridle) {
  const hf = def.headFrom, n = def.body.length, k = def.h / 1.4, m = def.mouth, seg = lod ? 8 : 16, tn = n - 4.4, e = 0.006 * k, w = 0.011 * k;
  g.mat(CLS.LEATHER, SLOT.LEATHER);
  band(g, def, tn, 0.16, e, 0, TAU, seg); band(g, def, hf - 0.55, 0.14, e, 0, TAU, seg);
  const from = g.nv, rn = bodyRing(def, tn), rc = bodyRing(def, hf - 0.55), a = ringPoint(rn, 1.5, [0, 0, 0]), c = ringPoint(rc, 1.75, [0, 0, 0]);
  strap(g, def, [0, 0.25, 0.5, 0.75, 1].map((f) => [a[1] + (c[1] - a[1]) * f, a[2] + (c[2] - a[2]) * f]), w, e, hf - 1, n - 1, [Q.HEAD, 1]);
  if (bridle) {                                                     // browband, and the cheek strap carried down to the bit ring at the corner of the mouth
    const s = surfAt(def, m[0], m[1], hf, n - 1, 0.004 * k); strap(g, def, [0, 0.5, 1].map((f) => [a[1] + (m[0] - a[1]) * f, a[2] + (m[1] - a[2]) * f]), w * 0.8, e, hf, n - 1, [Q.HEAD, 1]);
    g.mat(CLS.METAL, SLOT.METAL); ring3(g, s.p, s.n, 0.03 * k, 0.0045 * k, [Q.HEAD, 1]); g.mat(CLS.LEATHER, SLOT.LEATHER);
  }
  mirrorQ(g, from);
  if (bridle) band(g, def, hf + 0.75, 0.1, e, -1.25, 1.25, seg >> 1);
  else { const s = ringPoint(rn, Math.PI, [0, 0, 0], 0.012 * k); g.mat(CLS.METAL, SLOT.METAL); ring3(g, [0, s[1] - 0.02 * k, s[2]], [1, 0, 0], 0.022 * k, 0.004 * k, [Q.HEAD, 1]); }
  return g;
}
export function tackParts(def) {
  const hf = def.headFrom, n = def.body.length, k = def.h / 1.4, R = def.body, cn = R.findIndex((r) => r[5] === 'CN'), wi = R.reduce((b, r, i) => ((r[6] || 0) > (R[b][6] || 0) ? i : b), 0);
  const parts = {};
  parts.halter = (lod) => (lod === 2 ? none() : fin(headstall(new SkinGeo(), def, lod, false)));
  parts.bridle = (lod) => (lod === 2 ? none() : fin(headstall(new SkinGeo(), def, lod, true)));
  // nosebag: a canvas bag over the muzzle, hung from a strap over the poll
  parts.nosebag = (lod) => { if (lod === 2) return none(); const g = new SkinGeo(), seg = lod ? 8 : 14; g.mat(CLS.CLOTH, SLOT.GARMENT, 2);
    const ts = [n - 4.6, n - 4.2, n - 3.2, n - 2.2, n - 1.2, n - 1], ex = [0.012, 0.026, 0.034, 0.036, 0.032, 0.018].map((v) => v * k);
    const rings = ts.map((t, i) => { const r = bodyRing(def, t); return { c: [0, r.cy, r.cz], sk: [Q.HEAD, 1], v: i * 0.1, p: (a, o) => { ringPoint(r, a, o, ex[i] + (i === 5 ? 0 : 0.012 * k * Math.max(0, -Math.cos(a)))); if (i === 5) { o[1] -= 0.03 * k; o[2] += 0.035 * k; } return o; } }; });
    tube(g, rings, seg, { cap1: true, uk: 0.6 });
    g.mat(CLS.LEATHER, SLOT.LEATHER); band(g, def, hf - 0.55, 0.12, 0.006 * k, -2.0, 2.0, seg);
    const from = g.nv, a = ringPoint(bodyRing(def, n - 4.5), 1.3, [0, 0, 0]), c = ringPoint(bodyRing(def, hf - 0.55), 1.8, [0, 0, 0]);
    strap(g, def, [0, 0.33, 0.66, 1].map((f) => [a[1] + (c[1] - a[1]) * f, a[2] + (c[2] - a[2]) * f]), 0.01 * k, 0.006 * k, hf - 1, n - 1, [Q.HEAD, 1]); mirrorQ(g, from); return fin(g); };
  // chariot harness: girth, breast band from the girth round the front of the chest, the pad on which the yoke rests
  parts.harness = (lod) => { if (lod === 2) return none(); const g = new SkinGeo(), seg = lod ? 10 : 20, tg = wi - 0.9, rg = bodyRing(def, tg), s = ringPoint(rg, 1.75, [0, 0, 0]), br = R[cn];
    g.mat(CLS.LEATHER, SLOT.LEATHER); band(g, def, tg, 0.2, 0.007 * k, 0, TAU, seg);
    const from = g.nv, by = br[2] + (br[0] - br[2]) * 0.1, pts = [0, 0.2, 0.4, 0.6, 0.8, 0.93, 1].map((f) => [s[1] + (by - s[1]) * f, s[2] + (br[3] - s[2]) * f + 0.03 * k * Math.sin(Math.PI * f)]);
    strap(g, def, pts, 0.03 * k, 0.007 * k, wi - 1.5, cn + 1.2); mirrorQ(g, from);
    g.mat(CLS.CLOTH, SLOT.GARMENT, 2); band(g, def, cn - 0.25, 0.42, 0.012 * k, -1.15, 1.15, seg >> 1); return fin(g); };
  // a dog's collar (the mastiff's is broad)
  parts.collar = (lod) => { if (lod === 2) return none(); const g = new SkinGeo(); g.mat(CLS.LEATHER, SLOT.LEATHER); band(g, def, cn + 1.6, def.name === 'mastiff' ? 0.3 : 0.18, 0.006 * k, 0, TAU, lod ? 8 : 14);
    if (lod === 0) { const s = ringPoint(bodyRing(def, cn + 1.6), Math.PI, [0, 0, 0], 0.01 * k); g.mat(CLS.METAL, SLOT.METAL); ring3(g, [0, s[1] - 0.012 * k, s[2]], [1, 0, 0], 0.014 * k, 0.003 * k, [Q.NECK1, 1]); } return fin(g); };
  return parts;
}
