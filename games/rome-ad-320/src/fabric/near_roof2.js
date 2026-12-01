// Street-level housing: what a pitched roof is finished with - rafter ends and the edge of the lowest tiles at the
// eaves, antefixes on better buildings, cover tiles along ridge, hips and verges, re-laid patches, and the vent
// tiles and louvres over hearths (with a few smoke sources for the effects). Pure. World coordinates.
import { M } from '../core/mats.js';
import { RNG } from '../core/util.js';
import { roofTint } from './common.js';
import { bar, sbox } from './near_kit.js';
import { capLine } from './near_roof.js';
import { dim } from './near_style.js';

const mulHex = (a, b) => { const c = (sh) => Math.round(((a >> sh) & 255) * ((b >> sh) & 255) / 255); return (c(16) << 16) | (c(8) << 8) | c(0); };
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// Point of a slope quad [p0, p1, p2, p3] at (s along the eave, t up the slope).
const onSlope = (q, s, t) => lerp3(lerp3(q[0], q[1], s), lerp3(q[3], q[2], s), t);

export function pitchedDress(g, lot, S, R, data) {
  const tint = roofTint(lot), clay = mulHex(0xb47a5c, tint), r = new RNG(S.seed ^ 0x700f);
  // ---- eaves over the street ----
  for (const e of R.eaves) {
    if (lot.edge[e.k] < 0) continue;
    const len = Math.hypot(e.b[0] - e.a[0], e.b[2] - e.a[2]), n = Math.max(2, Math.round(len / 0.72));
    g.set(M.WOOD, dim(S.wood, 0.8)).ao(0.6);
    for (let i = 0; i < n; i++) {                                       // rafter ends
      const t = (i + 0.5) / n, w = lerp3(e.a, e.b, t), o = lerp3(e.p, e.q, t);
      bar(g, w[0], w[1] - 0.09, w[2], w[0] + (o[0] - w[0]) * 0.94, o[1] - 0.075, w[2] + (o[2] - w[2]) * 0.94, 0.085);
    }
    g.set(M.TERRACOTTA, dim(clay, 0.8)).ao(0.9);                         // ends of the lowest course
    g.quad([e.q[0], e.q[1] - 0.055, e.q[2]], [e.p[0], e.p[1] - 0.055, e.p[2]], e.p, e.q);
    if (S.antefix) {                                                    // upright plaques closing the cover tiles
      const el = Math.hypot(e.q[0] - e.p[0], e.q[2] - e.p[2]), m = Math.min(44, Math.floor(el / 0.44)), ux = (e.p[0] - e.q[0]) / el, uz = (e.p[2] - e.q[2]) / el;
      g.set(M.TERRACOTTA, clay).ao(1);
      for (let i = 0; i < m; i++) {
        const c = lerp3(e.q, e.p, (i + 0.5) / m), i0 = g.nv, nx = -uz, nz = ux;
        g.v(c[0] - ux * 0.065, c[1] - 0.02, c[2] - uz * 0.065, nx, 0, nz, 0, 0); g.v(c[0] + ux * 0.065, c[1] - 0.02, c[2] + uz * 0.065, nx, 0, nz, 0.13, 0);
        g.v(c[0] + ux * 0.045, c[1] + 0.13, c[2] + uz * 0.045, nx, 0, nz, 0.11, 0.15); g.v(c[0], c[1] + 0.18, c[2], nx, 0, nz, 0.065, 0.2); g.v(c[0] - ux * 0.045, c[1] + 0.13, c[2] - uz * 0.045, nx, 0, nz, 0.02, 0.15);
        g.tri(i0, i0 + 1, i0 + 2); g.tri(i0, i0 + 2, i0 + 4); g.tri(i0 + 4, i0 + 2, i0 + 3);
      }
    }
  }
  // ---- cover tiles along ridge, hips and verges ----
  g.set(M.TERRACOTTA, clay).ao(1);
  if (R.ridge) capLine(g, R.ridge[0], R.ridge[1], 0.12, 0.07);
  for (const l of R.lines) capLine(g, l[0], l[1], 0.1, 0.055);
  // ---- patches of re-laid tiles (same courses, another firing) ----
  const np = R.slopes.length && lot.age < 0.6 ? 1 + (r.f() * 2 | 0) : 0;
  for (let p = 0; p < np; p++) {
    const q = R.slopes[p % R.slopes.length], s0 = 0.12 + r.f() * 0.5, s1 = Math.min(0.9, s0 + 0.15 + r.f() * 0.25), t0 = 0.1 + r.f() * 0.4, t1 = Math.min(0.85, t0 + 0.2 + r.f() * 0.3);
    const le = Math.hypot(q[1][0] - q[0][0], q[1][2] - q[0][2]), ls = Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1], q[3][2] - q[0][2]), up = (v) => [v[0], v[1] + 0.022, v[2]];
    const u0 = Math.round(s0 * le / 0.44) * 0.44, v0 = Math.round(t0 * ls / 0.52) * 0.52;                  // keep to whole tiles
    g.set(M.TILE, r.chance(0.6) ? 0xfff4e6 : dim(tint, 0.78)).ao(1);
    g.quad(up(onSlope(q, u0 / le, v0 / ls)), up(onSlope(q, s1, v0 / ls)), up(onSlope(q, s1, t1)), up(onSlope(q, u0 / le, t1)), u0, v0);
  }
  // ---- vents over the hearths: a pierced cover tile, or a little louvre of tiles ----
  const nvent = R.slopes.length ? (r.f() < 0.55 ? 1 : 0) + (r.f() < 0.2 ? 1 : 0) : 0;
  for (let v = 0; v < nvent; v++) {
    const q = R.slopes[(v + (r.f() * 2 | 0)) % R.slopes.length], c = onSlope(q, 0.2 + r.f() * 0.6, 0.45 + r.f() * 0.4);
    g.push().frame(c[0], c[1], c[2], q[1][0] - q[0][0], q[1][2] - q[0][2]);
    g.set(M.TERRACOTTA, dim(clay, 0.62)).ao(0.9); sbox(g, -0.19, -0.12, -0.16, 0.19, 0.26, 0.16, 15);
    g.set(M.TERRACOTTA, dim(clay, 0.8)); sbox(g, -0.27, 0.31, -0.23, 0.27, 0.35, 0.23, 63); for (const sx of [-0.17, 0.17]) sbox(g, sx - 0.02, 0.26, -0.14, sx + 0.02, 0.31, 0.14, 15);
    g.set(M.DARK, 0); g.quad([-0.18, 0.262, 0.15], [0.18, 0.262, 0.15], [0.18, 0.262, -0.15], [-0.18, 0.262, -0.15]);
    g.pop();
    if (r.f() < 0.3) data.fx.push({ k: 'smoke', x: c[0], y: c[1] + 0.42, z: c[2], s: 0.5 + r.f() * 0.5 });
  }
  g.ao(1);
}
