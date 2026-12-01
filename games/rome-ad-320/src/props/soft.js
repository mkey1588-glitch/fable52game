// Props library, helpers part 5: soft things - turned shapes that sag, bulge and lean (sacks, bags, skins, loaves).
import { TAU, pk, refine, thin, surf } from './lib.js';

// Like pot(), but the section may wobble and the axis may lean: prof [[r, y], ...] bottom to top.
// o: { segs: [s0, s1, s2], sub, keep, sx, sz, wob: (a, t, y) => radius factor (a = angle, t = 0..1 up the profile),
//      lean: (t, y) => [dx, dz], col: (t) => hex, ao: (t) => a, us, vs }
export function softTurn(g, prof, L, o = {}) {
  const p = L >= 2 ? refine(prof, o.sub ?? 2) : L === 1 ? prof : thin(prof, o.keep ?? 5), n = p.length - 1;
  const segs = o.segs ? o.segs[L] : pk(L, 6, 10, 18), sx = o.sx || 1, sz = o.sz || 1;
  const len = [0]; for (let k = 1; k <= n; k++) len.push(len[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]));
  const at = (v) => { const f = v * n, k = Math.min(n - 1, Math.floor(f)), q = f - k; return [p[k][0] + (p[k + 1][0] - p[k][0]) * q, p[k][1] + (p[k + 1][1] - p[k][1]) * q, (len[k] + (len[k + 1] - len[k]) * q) / (len[n] || 1)]; };
  // u runs clockwise seen from above so that the front of the surface faces outwards
  return surf(g, segs, n, (u, v) => {
    const [r, y, t] = at(v), a = -u * TAU, w = r > 1e-6 && o.wob ? o.wob(a, t, y) : 1, l = o.lean ? o.lean(t, y) : [0, 0];
    return [Math.cos(a) * r * w * sx + l[0], y, Math.sin(a) * r * w * sz + l[1]];
  }, { wrap: true, us: o.us, vs: o.vs, col: o.col ? (u, v) => o.col(at(v)[2]) : undefined, ao: o.ao ? (u, v) => o.ao(at(v)[2]) : undefined });
}
// lumps: a smooth pseudo-random bulge for wob(), k lobes round, seeded by s
export const lumps = (k, s, amp) => (a, t) => 1 + amp * (Math.sin(a * k + s + t * 4) * 0.6 + Math.sin(a * (k + 1) - s * 1.7 + t * 7) * 0.4);
