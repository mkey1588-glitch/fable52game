// Distant housing: true massing and roofs for every lot, with painted facades. Pure.
import { Geo } from '../core/geo.js';
import { M } from '../core/mats.js';
import { RNG } from '../core/util.js';
import { insetPoly } from '../world/planGraph.js';
import { wallStyle, bays, roof, roofTint } from './common.js';
import { lotTrees } from '../flora/trees.js';

// Courtyard shell shared by far and near: outer ring with a pent roof falling to the court.
// Returns { inner: polygon of the court or null, eave }.
// Court of a courtyard lot: { inner: court polygon or null, eave: height of the court-side eaves, depth: width of the built ring }.
export function courtInner(lot) {
  const depth = lot.kind === 'horreum' ? Math.min(11, Math.sqrt(lot.area) * 0.24) : lot.kind === 'villa' ? 0 : Math.min(7.5, Math.sqrt(lot.area) * 0.27);
  const eave = lot.base + Math.max(3.2, lot.h * 0.72), inner = depth > 0 ? insetPoly(lot.poly.map((p) => [p[0], p[1], { w: depth }])) : null;
  return { inner: inner ? inner.map((p) => [p[0], p[1]]) : null, eave, depth };
}
export function courtShell(g, lot, o = {}) {
  const [wm, wh] = wallStyle(lot), poly = lot.poly, n = poly.length;
  const top = lot.base + lot.h, y0 = lot.y0 - 0.6, { inner, eave } = courtInner(lot);
  if (!inner) return { inner: null, eave };
  g.set(wm, wh).ao(1);
  if (!o.skipOuter) g.walls(poly, y0, top);
  g.ao(0.8).walls(inner.map((p) => [p[0], p[1]]), lot.base, eave, { inward: true }); g.ao(1);
  g.set(M.TILE, roofTint(lot));
  for (let i = 0; i < n; i++) {                                      // pent roofs falling inwards
    const j = (i + 1) % n;
    g.quad([inner[i][0], eave, inner[i][1]], [inner[j][0], eave, inner[j][1]], [poly[j][0], top, poly[j][1]], [poly[i][0], top, poly[i][1]]);
  }
  return { inner: inner.map((p) => [p[0], p[1]]), eave };
}

// Street-canyon shading by street class (0 widest .. 3 alley): how much sky the foot of a wall loses, and over what height.
export const CANYON_K = [0.2, 0.28, 0.4, 0.52], CANYON_H = [9, 7, 5, 3.5];

// Low-cost tree for distant tiles.
function farTree(g, x, y, z, h, kind) {
  if (kind === 0) { g.set(M.FOLIAGE, 0x2f4630); g.lathe([[h * 0.11, h * 0.1], [h * 0.09, h * 0.6], [0.05, h]], { segs: 5, cx: x, cz: z, cy: y }); }
  else if (kind === 1) { g.set(M.FOLIAGE, 0x3f5a35); g.lathe([[0.2, h * 0.7], [h * 0.36, h * 0.8], [h * 0.3, h * 0.94], [0.1, h]], { segs: 6, cx: x, cz: z, cy: y }); g.set(M.WOOD, 0x6b4a33); g.cyl(x, y, z, h * 0.03, h * 0.75, 4, false); }
  else { g.set(M.FOLIAGE, 0x5f8040); g.lathe([[h * 0.12, h * 0.3], [h * 0.34, h * 0.55], [h * 0.26, h * 0.86], [0.1, h]], { segs: 6, cx: x, cz: z, cy: y }); }
}
// Deterministic garden planting for a lot: [[x, z, height, kind], ...]
export function plantLot(lot, heightAt) {
  const r = new RNG(lot.seed ^ 0x5bd1), out = [], poly = lot.poly;
  let n = 0;
  if (lot.kind === 'villa') n = Math.min(26, Math.round(lot.area / 420));
  else if (lot.kind === 'garden') n = Math.min(10, Math.round(lot.area / 110));
  else if (lot.kind === 'court') n = r.chance(0.5) ? 1 : 0;
  const foot = lot.kind === 'villa' ? villaFoot(lot) : null;
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const p of poly) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < z0) z0 = p[1]; if (p[1] > z1) z1 = p[1]; }
  for (let i = 0, tries = 0; i < n && tries < n * 6; tries++) {
    const x = r.range(x0, x1), z = r.range(z0, z1); if (!inside(x, z, poly, 2.2)) continue;
    if (foot && inside(x, z, foot, -2.5)) continue;                       // not in the house itself
    const kind = lot.kind === 'villa' ? r.weighted([0, 1, 2], [3, 3, 2]) : r.weighted([0, 1, 2], [1, 1, 4]);
    out.push([x, z, kind === 0 ? r.range(9, 16) : kind === 1 ? r.range(11, 18) : r.range(5, 10), kind]); i++;
  }
  return out;
}
function inside(x, z, p, margin) {
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length], ex = b[0] - a[0], ez = b[1] - a[1], l = Math.hypot(ex, ez) || 1;
    if (((x - a[0]) * (-ez) + (z - a[1]) * ex) / l < margin) return false;
  }
  return true;
}
// Villa pavilion footprint inside a garden lot.
export function villaFoot(lot) {
  const r = new RNG(lot.seed ^ 0x77), c = [lot.cx, lot.cz], k = Math.min(0.42, Math.max(0.24, 16 / Math.sqrt(lot.area)));
  const off = [(r.f() - 0.5) * 0.2, (r.f() - 0.5) * 0.2];
  return lot.poly.map((p) => [c[0] + (p[0] - c[0]) * (k + off[0] * 0) , c[1] + (p[1] - c[1]) * k]);
}

export function farLot(g, lot, heightAt) {
  const poly = lot.poly, n = poly.length, [wm, wh] = wallStyle(lot);
  const y0 = lot.y0 - 0.6, top = lot.base + lot.h;
  if (lot.kind === 'insula' || lot.kind === 'workshop') {
    const g1 = lot.base + lot.groundH, st = lot.storeys;
    for (let k = 0; k < n; k++) {
      const a = poly[k], b = poly[(k + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 0.3) continue;
      const nx = b[1] - a[1], nz = -(b[0] - a[0]);
      if (lot.edge[k] < 0) { g.set(wm, wh); g.quad([b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], top, a[1]], [b[0], top, b[1]], 0, y0); continue; }
      const B = bays(lot, k, len); g.set(M.FACADE, lot.wall === 6 ? 0xb9764f : wh);        // bare brick fronts read as brick from afar too
      // u runs from b to a (right to left seen from outside); bay units
      const cls = lot.edge[k], ck = CANYON_K[cls] ?? 0.3, cH = CANYON_H[cls] ?? 5, cao = (y) => Math.round(127 * (1 - ck * Math.exp(-Math.max(0, y - lot.base) / cH)));
      const quadUV = (ya, yb, va, vb) => {
        const i = g.nv, a0 = cao(ya), a1 = cao(yb);
        g.aoV = a0; g.v(b[0], ya, b[1], nx, 0, nz, B.u0 + B.n, va); g.v(a[0], ya, a[1], nx, 0, nz, B.u0, va);
        g.aoV = a1; g.v(a[0], yb, a[1], nx, 0, nz, B.u0, vb); g.v(b[0], yb, b[1], nx, 0, nz, B.u0 + B.n, vb); g.aoV = 127;
        g.tri(i, i + 1, i + 2); g.tri(i, i + 2, i + 3);
      };
      if (st > 1) { quadUV(lot.base, g1, 0, 1); quadUV(g1, top, 1, st + (top - g1 - (st - 1) * lot.storeyH) / lot.storeyH); }
      else quadUV(lot.base, top, 0, 1 + (top - g1) / lot.groundH * 0);
      if (lot.base - y0 > 0.05) { g.set(wm, wh); g.quad([b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], lot.base, a[1]], [b[0], lot.base, b[1]], 0, y0); }
    }
    roof(g, lot, poly, top, { gables: [wm, wh] });
  } else if (lot.kind === 'domus' || lot.kind === 'horreum') {
    const s = courtShell(g, lot);
    if (!s.inner) { g.set(wm, wh); g.walls(poly, y0, top); roof(g, { ...lot, roof: 'gable' }, poly, top, { gables: [wm, wh] }); }
    else if (lot.kind === 'domus') { g.set(M.GRASS, 0xffffff); g.cap(s.inner, lot.base + 0.05, true); }
    else { g.set(M.EARTH, 0xd9cdb8); g.cap(s.inner, lot.base + 0.05, true); }
  } else if (lot.kind === 'villa') {
    const f = villaFoot(lot), vy = lot.base + lot.h * 0.9;
    g.set(wm, wh); g.walls(f, y0, vy); roof(g, { ...lot, roof: 'hip' }, f, vy, { gables: [wm, wh] });
    lotTrees(g, lot, plantLot(lot, heightAt), heightAt, 0);
  } else if (lot.kind === 'garden' || lot.kind === 'court') {
    lotTrees(g, lot, plantLot(lot, heightAt), heightAt, 0);
  }
}

// One region = 4 x 4 tiles. Returns { pack, ranges: [{ key, start, count }] } (index ranges per tile).
export function buildFarRegion(plan, heightAt, tileKeys) {
  const g = new Geo(1 << 15), ranges = [];
  for (const key of tileKeys) {
    const t = plan.tiles.get(key); if (!t || !t.lots.length) continue;
    const start = g.ni;
    for (const id of t.lots) farLot(g, plan.lots[id], heightAt);
    if (g.ni > start) ranges.push({ key, start, count: g.ni - start });
  }
  return { pack: g.pack(), ranges };
}
