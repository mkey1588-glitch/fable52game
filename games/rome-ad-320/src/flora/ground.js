// Ground cover as geometry, built per square cell around the visitor (pure; runs in workers through the generic
// 'call' job, or on the main thread in the lab). Three layers:
//   fine    8 m cells, close by: grass tufts, low weeds, wild flowers in drifts
//   coarse  24 m cells, further out: larger clumps, tall seeding grasses, the showier flowers
//   bank    48 m cells along the Tiber: reeds at the water's edge
// a: { x0, z0, size, layer, n, grass, paved }  grass / paved: n x n samples (0..255) of the ground-cover texture
// over the cell (corner to corner), or null for open grass everywhere.
import { Geo } from '../core/geo.js';
import { RNG, hash2i, vnoise, pointInPoly } from '../core/util.js';
import { riverSD } from '../world/terrain.js';
import { villaFoot } from '../fabric/far.js';
import { LEAF_PATTERNS as P } from './leaf_glsl.js';
import { TS } from './tree_core.js';
import { cross, reeds } from './plants2.js';
import { gardenPlan } from './garden_layout.js';

const GRASS = [0x5f7a36, 0x687f3a, 0x587236, 0x72803e], SOLID = { insula: 1, workshop: 1, domus: 1, horreum: 1 };
function sample(m, n, u, v) {
  if (!m) return 255;
  const fx = Math.min(n - 1.001, Math.max(0, u * (n - 1))), fz = Math.min(n - 1.001, Math.max(0, v * (n - 1))), i = Math.floor(fx), j = Math.floor(fz), a = fx - i, b = fz - j, k = j * n + i;
  return (m[k] * (1 - a) + m[k + 1] * a) * (1 - b) + (m[k + n] * (1 - a) + m[k + n + 1] * a) * b;
}
// Things on planted lots that nothing grows through: the house, walks, pools, beds, trunks.
function blockers(env, a) {
  const out = []; if (!env.plan) return out;
  const cx = a.x0 + a.size / 2, cz = a.z0 + a.size / 2, seen = new Set();
  env.plan.lotsNear(cx, cz, a.size, (lot) => {
    if (seen.has(lot.id)) return; seen.add(lot.id);
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const p of lot.poly) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }
    if (x1 < a.x0 - 1 || x0 > a.x0 + a.size + 1 || z1 < a.z0 - 1 || z0 > a.z0 + a.size + 1) return;       // this lot does not touch the cell
    if (SOLID[lot.kind]) { out.push({ poly: lot.poly }); return; }
    if (lot.kind === 'villa') out.push({ poly: villaFoot(lot), grow: 0.6 });
    const pl = gardenPlan(lot, env.heightAt);
    for (const t of pl.trees) out.push({ p: [t[0], t[1]], r: 0.5 });
    for (const f of pl.feats) {
      if (f.t === 'path') out.push({ a: f.a, b: f.b, r: f.w / 2 + 0.15 }); else if (f.t === 'hedge') out.push({ a: f.a, b: f.b, r: 0.4 });
      else if (f.hx) out.push({ p: f.p, hx: f.hx + 0.25, hz: (f.t === 'pergola' ? 0.2 : f.hz + 0.25), rot: f.rot, both: f.t === 'pergola' ? f.hz : 0 });
      else if (f.p) out.push({ p: f.p, r: f.t === 'shrub' ? f.r * 0.8 : 0.55 });
    }
  });
  const reach = a.size * 0.71;                                            // keep only what can reach into the cell
  return out.filter((b) => { if (b.poly) return true; const q = b.p || [(b.a[0] + b.b[0]) / 2, (b.a[1] + b.b[1]) / 2], e = b.a ? Math.hypot(b.b[0] - b.a[0], b.b[1] - b.a[1]) / 2 + b.r : b.hx ? Math.hypot(b.hx, b.both || b.hz) + 0.5 : b.r; return Math.hypot(q[0] - cx, q[1] - cz) < reach + e; });
}
function blocked(bl, x, z) {
  for (const b of bl) {
    if (b.poly) { if (pointInPoly(x, z, b.poly)) return true; if (b.grow) for (let i = 0; i < b.poly.length; i++) { const p = b.poly[i], q = b.poly[(i + 1) % b.poly.length], t = Math.max(0, Math.min(1, ((x - p[0]) * (q[0] - p[0]) + (z - p[1]) * (q[1] - p[1])) / ((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 || 1))); if (Math.hypot(p[0] + (q[0] - p[0]) * t - x, p[1] + (q[1] - p[1]) * t - z) < b.grow) return true; } }
    else if (b.a) { const dx = b.b[0] - b.a[0], dz = b.b[1] - b.a[1], t = Math.max(0, Math.min(1, ((x - b.a[0]) * dx + (z - b.a[1]) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(b.a[0] + dx * t - x, b.a[1] + dz * t - z) < b.r) return true; }
    else if (b.hx) { const c = Math.cos(b.rot), s = Math.sin(b.rot), lx = (x - b.p[0]) * c + (z - b.p[1]) * s, lz = -(x - b.p[0]) * s + (z - b.p[1]) * c; if (Math.abs(lx) < b.hx && (b.both ? Math.abs(Math.abs(lz) - b.both) < b.hz : Math.abs(lz) < b.hz)) return true; }
    else if (Math.hypot(x - b.p[0], z - b.p[1]) < b.r) return true;
  }
  return false;
}
export function floraCell(env, a) {
  const g = new Geo(1 << 12), Y = env.heightAt, S = a.size, r = new RNG(hash2i(Math.round(a.x0), Math.round(a.z0), a.layer.length * 7 + 3) || 1), was = TS.detail, ex = TS.extras;
  TS.detail = 1; TS.extras = false;
  if (a.layer === 'bank') {
    const sites = env.plan ? env.plan.siteRects : [];
    for (let i = 0, n = Math.round(S * S * 0.35); i < n; i++) {
      const x = a.x0 + r.f() * S, z = a.z0 + r.f() * S, sd = riverSD(x, z), k = r.f(), hh = 2.2 + 1.6 * r.f();
      if (sd < 0.3 || sd > 6.5 || k > 1.15 - sd * 0.14 || (a.paved && sample(a.paved, a.n, (x - a.x0) / S, (z - a.z0) / S) > 40)) continue;
      const y = Y(x, z); if (y < -0.3 || y > 1.7 || vnoise(x * 0.05, z * 0.05, 7) < 0.36 || sites.some((p) => pointInPoly(x, z, p))) continue;
      reeds(g, x, y, z, hh, new RNG(1 + i * 7919 + (r.s & 0xffff)));
    }
  } else {
    const bl = blockers(env, a), fine = a.layer === 'fine', n = Math.round(S * S * (fine ? 2.2 : 0.16));
    for (let i = 0; i < n; i++) {
      const x = a.x0 + r.f() * S, z = a.z0 + r.f() * S, k = r.f(), sz = r.f(), tint = GRASS[Math.floor(r.f() * 4)];
      const w = sample(a.grass, a.n, (x - a.x0) / S, (z - a.z0) / S) / 255; if (w < 0.62 || blocked(bl, x, z)) continue;
      const y = Y(x, z) - 0.02, rr = new RNG(1 + i * 7919 + (r.s & 0xffff)), drift = vnoise(x * 0.09, z * 0.09, 3), kind = Math.floor(vnoise(x * 0.021, z * 0.021, 9) * 9.99) % 5;
      const dry = vnoise(x * 0.11 + 7, z * 0.11, 5) > 0.62;                                   // matches the worn patches of the ground
      g.ao(0.92);
      if (fine) {
        if (k < 0.2 * Math.max(0, drift - 0.42) * 4) cross(g, x, y, z, 0.3 + 0.25 * sz, P.FLOWERS, 0x6f8f45, rr, 2, { v: kind + 5 * Math.floor(sz * 3), lean: 0.3 });
        else if (k > 0.93) cross(g, x, y, z, 0.16 + 0.1 * sz, P.CLUSTER, 0x5f8040, rr, 2, { lean: 0.9, ft: 0.3 });   // dock, plantain
        else cross(g, x, y, z, (dry ? 0.1 : 0.13) + 0.2 * sz * sz, P.BLADES, dry ? 0x8f8a4a : tint, rr, 2, { lean: 0.35, w: 0.3 + 0.2 * sz });
      } else if (k < 0.3 * Math.max(0, drift - 0.4) * 4) cross(g, x, y, z, 0.5 + 0.2 * sz, P.FLOWERS, 0x6f8f45, rr, 2, { v: kind + 5 * Math.floor(sz * 3), lean: 0.3 });
      else if (k > 0.86) cross(g, x, y, z, 0.6 + 0.35 * sz, P.BLADES, 0xa39a58, rr, 2, { lean: 0.2, w: 0.4 });       // wild oats and barley in seed
      else cross(g, x, y, z, 0.32 + 0.3 * sz, P.BLADES, dry ? 0x8f8a4a : tint, rr, 2, { lean: 0.4, w: 0.55 + 0.3 * sz });
    }
  }
  TS.detail = was; TS.extras = ex;
  return { pack: g.pack(), layer: a.layer, x0: a.x0, z0: a.z0 };
}
