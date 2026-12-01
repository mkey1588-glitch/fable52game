// Conifers of the Roman garden: the stone pine with its umbrella of needle pads on spreading boughs, and the
// columnar Mediterranean cypress. Pure; runs in workers. r is the plant's own generator (tree_core.plantRng).
import { M } from '../core/mats.js';
import { LEAF_PATTERNS as P, LEAF_SIZE } from './leaf_glsl.js';
import { TS, full, fine, limb, card, norm, lerp3 } from './tree_core.js';
import { crownTree } from './tree_broad.js';

const PINE_BARK = 0x8c6248, PINE_LEAF = 0x3f5a35, CYP_LEAF = 0x2f4630;

// Stone pine: a bare trunk, boughs spreading like the ribs of an umbrella, and a shallow dome of needle tufts
// that is dark and flat underneath.
const PINE = { pat: P.NEEDLES, pat2: P.PINETUFT, small: 1, size: 1, fork: 0.7, rh: 0.36, rv: 0.15, cy: 0.83, trunk: 0.017, bark: PINE_BARK, boughs: 5, leader: true,
  core: 0.42, coreY: 0.12, coreV: 0.34, lobes: 0.2, ft: 0.6, fb: 0.3, low: 0.2, cov: 2.6, max: 122 };
export function stonePine(g, x, y, z, h, r) { return crownTree(g, x, y, z, h, r, PINE, PINE_LEAF); }

export function columnCypress(g, x, y, z, h, r) {
  const w = h * 0.11 * (0.85 + r.f() * 0.3), ph = r.f() * 6.283, lean = (r.f() - 0.5) * 0.03 * h;
  const prof = [[0.08, 0.5], [0.3, 1], [0.55, 0.92], [0.85, 0.5], [1, 0.03]];        // [height / h, radius / w]
  const rad = (t) => { for (let i = 1; i < prof.length; i++) if (t <= prof[i][0]) { const a = prof[i - 1], b = prof[i]; return w * (a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0])); } return 0.02; };
  const axis = (t) => [x + lean * t * t, y + t * h, z], fx = (t) => 0.04 + 0.42 * t * t;
  g.set(M.BARK, 0x5a4a3c).ao(0.8);
  if (full()) limb(g, [[x, y - 0.25, z], axis(0.06), axis(0.2)], w * 0.2, w * 0.13, TS.detail ? 6 : 4);
  if (TS.detail === 0 || full()) {                                         // the dark mass inside (all of the tree from far away)
    const k = TS.detail === 0 ? 1 : 0.62, n = TS.detail === 0 ? 5 : 6, base = g.nv;
    g.set(M.FOLIAGE, TS.detail === 0 ? CYP_LEAF : 0x1f2f20).ao(TS.detail === 0 ? 0.9 : 0.6);
    prof.forEach(([t, q], i) => { const c = axis(t); g.flex(fx(t)); for (let s = 0; s <= n; s++) { const a = s / n * 6.283 + ph; g.v(c[0] + Math.cos(a) * w * q * k, c[1], c[2] + Math.sin(a) * w * q * k, Math.cos(a), 0.25, Math.sin(a), s * 0.5, t * h); } });
    for (let i = 0; i < prof.length - 1; i++) for (let s = 0; s < n; s++) { const a = base + i * (n + 1) + s, b = a + 1, c = a + n + 1, d = c + 1; g.tri(a, c, b); g.tri(b, c, d); }
    g.flex(0); if (TS.detail === 0) return g.ao(1);
  }
  const L = Math.max(LEAF_SIZE[P.SCALE], 0.115 * h), n = Math.max(48, Math.min(104, Math.round(8 * h + 8)));
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, t = 0.07 + 0.92 * (1 - Math.pow(1 - u, 1.35)), a = i * 2.39996 + ph, R = rad(t) * (0.92 + 0.16 * r.f()), len = L * (0.8 + 0.4 * r.f());
    const c = axis(t), o = [Math.cos(a), 0, Math.sin(a)], E = [c[0] + o[0] * R, c[1] + 0.03 * h, c[2] + o[2] * R];
    const tb = Math.max(0.03, t - len * 0.93 / h), cb = axis(tb), rb = Math.min(R, rad(tb)) * 0.3, B = [cb[0] + o[0] * rb, cb[1], cb[2] + o[2] * rb];
    const ao = 0.7 + 0.3 * t, vr = Math.floor(r.f() * 6), flip = r.f() < 0.5;
    if (full()) { g.set(M.LEAF, CYP_LEAF).ao(ao); card(g, B, E, o, P.SCALE, { v: vr, flip, fb: fx(tb) + 0.08, ft: Math.min(1, fx(t) + 0.4), c: [c[0], c[1] - 0.4 * R, c[2]] }); }
    if (fine()) {
      const q = r.fork(vr); g.set(M.LEAF, CYP_LEAF);
      for (let k = 0, m = Math.max(2, Math.round(4 * TS.share)); k < m; k++) {
        const b = lerp3(B, E, 0.3 + 0.6 * q.f()), d = norm([o[0] * 0.5 + (q.f() - 0.5) * 0.8, 1, o[2] * 0.5 + (q.f() - 0.5) * 0.8]), l = 0.6 + 0.3 * q.f();
        g.ao(ao * (0.8 + 0.2 * q.f())); card(g, b, [b[0] + d[0] * l, b[1] + d[1] * l, b[2] + d[2] * l], o, P.SCALE, { v: Math.floor(q.f() * 6), fb: fx(t) + 0.1, ft: Math.min(1, fx(t) + 0.5), c: [c[0], c[1], c[2]] });
      }
    }
  }
  return g.ao(1);
}
