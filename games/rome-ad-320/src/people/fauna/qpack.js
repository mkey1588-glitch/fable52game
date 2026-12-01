// The pack saddle (clitellae) and what it carries, as figure parts: a padded saddle cloth, a wooden frame of two
// arches joined by side bars, girth, breast strap and breeching (as on the mules of Trajan's column), and one of
// three loads: wicker panniers, wine amphorae slung two a side, or sacks. Pure.
import { SkinGeo, CLS, SLOT } from '../skin.js';
import { Q } from './qskel.js';
import { tube, mirrorQ, bodyRing, ringPoint, TAU } from './qmesh.js';
import { band, strap } from './qtack.js';

// A turned shape about an axis: prof [[distance along the axis, radius], ...]; su, sv squash the two cross directions.
function lathe(g, c, ax, prof, segs, sk, su = 1, sv = 1, lump = 0) {
  const al = Math.hypot(...ax), a = ax.map((v) => v / al); let ux = 1 - a[0] * a[0], uy = -a[0] * a[1], uz = -a[0] * a[2]; const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
  const vx = a[1] * uz - a[2] * uy, vy = a[2] * ux - a[0] * uz, vz = a[0] * uy - a[1] * ux;
  const rings = prof.map(([d, r], i) => { const cc = [c[0] + a[0] * d, c[1] + a[1] * d, c[2] + a[2] * d];
    return { c: cc, sk, v: d * 2, p: (an, o) => { const k = 1 + lump * Math.sin(an * 3 + i * 1.7) * Math.sin(i * 2.1 + 1), cs = Math.cos(an) * r * su * k, sn = Math.sin(an) * r * sv * k; o[0] = cc[0] + ux * cs + vx * sn; o[1] = cc[1] + uy * cs + vy * sn; o[2] = cc[2] + uz * cs + vz * sn; return o; } }; });
  tube(g, rings, segs, { cap0: true, cap1: true, uk: 1.2 });
}
export function packPart(def, kind) {
  const R = def.body, k = def.h / 1.4, lo = R.findIndex((r) => r[5] === 'L'), wi = R.reduce((b, r, i) => ((r[6] || 0) > (R[b][6] || 0) ? i : b), 0), cn = R.findIndex((r) => r[5] === 'CN');
  const tA = lo - 0.55, tB = wi - 0.45, tm = (tA + tB) / 2, sk = [Q.LOIN, 0.6, Q.CHEST, 0.4];
  return (lod) => {
    const g = new SkinGeo(), seg = lod === 0 ? 16 : lod === 1 ? 8 : 4, ls = lod === 0 ? 12 : lod === 1 ? 7 : 4, P = [0, 0, 0];
    // the saddle cloth
    g.mat(CLS.CLOTH, SLOT.GARMENT, 2);
    const nr = lod === 2 ? 2 : 5, rings = []; for (let i = 0; i < nr; i++) { const t = tA + (tB - tA) * i / (nr - 1), r = bodyRing(def, t), e = (i === 0 || i === nr - 1 ? 0.004 : 0.016) * k; rings.push({ c: [0, r.cy, r.cz], sk: r.sk, v: i * 0.2, p: (a, o) => ringPoint(r, a, o, e * (Math.abs(a) > 1.7 ? 0.3 : 1)) }); }
    tube(g, rings, seg, { a0: -1.8, a1: 1.8, uk: 2 });
    const rm = bodyRing(def, tm), top = ringPoint(rm, 0, [0, 0, 0])[1], side = ringPoint(rm, 1.45, [0, 0, 0]), X = side[0], zc = rm.cz;
    if (lod < 2) {
      // the wooden frame: an arch in front and one behind, bars along the sides
      g.mat(CLS.WOOD, SLOT.LEATHER); band(g, def, tB - 0.3, 0.1, 0.045 * k, -1.0, 1.0, seg >> 1); band(g, def, tA + 0.3, 0.1, 0.045 * k, -1.0, 1.0, seg >> 1);
      const from = g.nv, bar = [tA + 0.25, tm, tB - 0.25].map((t, i) => { const c = ringPoint(bodyRing(def, t), 0.85, [0, 0, 0], 0.04 * k); return { c, sk, v: i * 0.3, p: (a, o) => { o[0] = c[0] + Math.cos(a) * 0.016 * k; o[1] = c[1] + Math.sin(a) * 0.016 * k; o[2] = c[2]; return o; } }; });
      tube(g, bar, 5, { cap0: true, cap1: true, uk: 0.2 });
      // girth, breast strap and breeching hold it on slopes
      g.mat(CLS.LEATHER, SLOT.LEATHER);
      const a = ringPoint(bodyRing(def, tB), 1.55, [0, 0, 0]), br = R[cn], by = br[2] + (br[0] - br[2]) * 0.12, b = ringPoint(bodyRing(def, tA), 1.55, [0, 0, 0]), bt = R[1], ty = bt[2] + (bt[0] - bt[2]) * 0.3;
      strap(g, def, [0, 0.25, 0.5, 0.75, 0.93, 1].map((f) => [a[1] + (by - a[1]) * f, a[2] + (br[3] - a[2]) * f]), 0.02 * k, 0.006 * k, tB - 0.5, cn + 1.2);
      strap(g, def, [0, 0.25, 0.5, 0.75, 0.93, 1].map((f) => [b[1] + (ty - b[1]) * f, b[2] + (bt[1] - 0.02 * k - b[2]) * f]), 0.02 * k, 0.006 * k, 0, tA + 0.5);
      mirrorQ(g, from); band(g, def, tm + 0.7, 0.13, 0.007 * k, 0, TAU, seg);
      g.mat(CLS.CLOTH, SLOT.GARMENT, 2); band(g, def, tm, 0.1, 0.05 * k, -1.2, 1.2, seg >> 1);          // the lashing over the load
    }
    const from = g.nv;
    if (kind === 0) {                                               // wicker panniers, a cloth over what is in them
      g.mat(CLS.STRAW, SLOT.SECOND); const c = [X + 0.17 * k, top - 0.56 * k, zc];
      lathe(g, c, [0, 1, 0], [[0, 0.12 * k], [0.03 * k, 0.15 * k], [0.2 * k, 0.185 * k], [0.4 * k, 0.2 * k], [0.44 * k, 0.205 * k], [0.445 * k, 0.185 * k]], ls, sk, 0.85, 1.25);
      g.mat(CLS.CLOTH, SLOT.GARMENT, 2); lathe(g, [c[0], c[1] + 0.4 * k, c[2]], [0, 1, 0], [[0, 0.18 * k], [0.06 * k, 0.15 * k], [0.09 * k, 0.07 * k]], ls, sk, 0.85, 1.25, 0.06);
    } else if (kind === 1) {                                        // two amphorae a side, necks up and leaning out
      g.mat(CLS.WOOD, SLOT.SECOND);
      const q = 0.78 * k; for (const dz of [-0.14, 0.14]) lathe(g, [X + 0.075 * k, top - 0.52 * k, zc + dz * k], [0.24, 1, dz * 0.5], [[0, 0.018 * q], [0.1 * q, 0.06 * q], [0.26 * q, 0.108 * q], [0.42 * q, 0.115 * q], [0.55 * q, 0.085 * q], [0.62 * q, 0.04 * q], [0.72 * q, 0.036 * q], [0.74 * q, 0.05 * q], [0.76 * q, 0.05 * q]], ls, sk);
    } else {                                                        // sacks: one each side, one across the top
      g.mat(CLS.CLOTH, SLOT.SECOND, 2); const pr = [[-1, 0.3], [-0.85, 0.62], [-0.45, 0.93], [0.1, 1], [0.6, 0.86], [0.9, 0.5], [1, 0.25]];
      lathe(g, [X + 0.13 * k, top - 0.3 * k, zc], [0.1, 1, 0], pr.map(([d, r]) => [d * 0.27 * k, r * 0.2 * k]), ls, sk, 0.72, 1.2, 0.07);
    }
    mirrorQ(g, from);
    if (kind === 2) { g.mat(CLS.CLOTH, SLOT.SECOND, 2); lathe(g, [0, top + 0.12 * k, zc], [1, 0, 0], [[-1, 0.3], [-0.8, 0.7], [-0.3, 1], [0.3, 1], [0.8, 0.7], [1, 0.3]].map(([d, r]) => [d * 0.3 * k, r * 0.13 * k]), ls, sk, 0.8, 1.5, 0.08); }
    return g.normals().finish();
  };
}
