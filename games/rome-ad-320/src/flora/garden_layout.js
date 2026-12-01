// What grows and stands where on a planted lot (villa grounds, garden plots, back courts). One plan, read by the
// street-level and the arm's-reach builders, so both put the same things in the same places. Pure.
// Trees come from plantLot (fabric/far.js); the layout keeps beds, pools and pergolas clear of their trunks.
import { RNG, pointInPoly, distToPolyEdge } from '../core/util.js';
import { plantLot, villaFoot } from '../fabric/far.js';

// Inside the lot and at least `margin` from its boundary (true for any outline; plantLot itself only plants the
// part of a lot that every edge can see).
const inside = (x, z, p, margin) => pointInPoly(x, z, p) && distToPolyEdge(x, z, p) >= margin;
const cache = new Map();
// -> { trees, feats, S (cell size), frame } ; feats: see the builders in garden_parts.js for the fields of each type.
export function gardenPlan(lot, heightAt) {
  const hit = cache.get(lot.id); if (hit && hit.lot === lot) return hit.plan;
  const r = new RNG((lot.seed ^ 0x6a2d) >>> 0), poly = lot.poly, trees = plantLot(lot, heightAt), feats = [], villa = lot.kind === 'villa';
  const a = poly[0], b = poly[1 % poly.length], el = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  let ux = (b[0] - a[0]) / el, uz = (b[1] - a[1]) / el, vx = -uz, vz = ux;          // u along edge 0, v into the lot
  if ((lot.cx - a[0]) * vx + (lot.cz - a[1]) * vz < 0) { vx = -vx; vz = -vz; }
  const W = (u, v) => [lot.cx + ux * u + vx * v, lot.cz + uz * u + vz * v], rot = Math.atan2(uz, ux);
  const foot = villa ? villaFoot(lot) : null, S = lot.area < 500 ? 4.5 : lot.area < 2500 ? 7 : 9;
  const nearTree = (x, z, d) => trees.some((t) => Math.hypot(t[0] - x, t[1] - z) < d);
  const inFoot = (x, z, m) => foot && (pointInPoly(x, z, foot) || foot.some((p) => Math.hypot(p[0] - x, p[1] - z) < m) || foot.some((p, i) => { const q = foot[(i + 1) % foot.length], t = Math.max(0, Math.min(1, ((x - p[0]) * (q[0] - p[0]) + (z - p[1]) * (q[1] - p[1])) / ((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 || 1))); return Math.hypot(p[0] + (q[0] - p[0]) * t - x, p[1] + (q[1] - p[1]) * t - z) < m; }));
  // ---- the walk from the gate to the door (villas), with hedges and clipped box ----
  let axis = null;
  if (villa && lot.edge[0] >= 0) {
    const gate = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d0 = (gate[0] - lot.cx) * vx + (gate[1] - lot.cz) * vz, u0 = (gate[0] - lot.cx) * ux + (gate[1] - lot.cz) * uz;
    let v1 = d0 + 1; while (v1 < 0 && !inFoot(...W(u0, v1 + 1.2), 0.3)) v1 += 0.6;
    if (v1 - d0 > 6) {
      axis = { u: u0, v0: d0 + 0.6, v1 }; feats.push({ t: 'path', a: W(u0, d0 + 0.6), b: W(u0, v1 + 0.8), w: 2.4 });
      for (const sd of [-1, 1]) { feats.push({ t: 'hedge', a: W(u0 + sd * 1.7, d0 + 2), b: W(u0 + sd * 1.7, v1 - 1), h: 0.55, w: 0.45 }); feats.push({ t: 'topiary', p: W(u0 + sd * 1.7, v1 - 0.2), s: 1.5, shape: r.f() < 0.5 ? 'cone' : 'tiers' }); feats.push({ t: 'topiary', p: W(u0 + sd * 1.7, d0 + 1.3), s: 1.1, shape: 'ball' }); }
    }
  }
  // ---- cells of the lot frame that are free ----
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
  for (const p of poly) { const u = (p[0] - lot.cx) * ux + (p[1] - lot.cz) * uz, v = (p[0] - lot.cx) * vx + (p[1] - lot.cz) * vz; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  const cells = [];
  for (let i = Math.ceil(u0 / S); i < u1 / S - 1; i++) for (let j = Math.ceil(v0 / S); j < v1 / S - 1; j++) {
    const c = W((i + 0.5) * S, (j + 0.5) * S); if (!inside(c[0], c[1], poly, S * 0.5 + 1.2) || inFoot(c[0], c[1], S * 0.6 + 1)) continue;
    if (axis && Math.abs((i + 0.5) * S - axis.u) < S * 0.5 + 2.2 && (j + 0.5) * S < axis.v1 + S * 0.5) continue;
    let lo = 1e9, hi = -1e9; for (const [du, dv] of [[0, 0], [-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) { const q = W((i + 0.5 + du) * S, (j + 0.5 + dv) * S), y = heightAt(q[0], q[1]); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    cells.push({ i, j, c, tree: nearTree(c[0], c[1], S * 0.75), slope: hi - lo, key: r.f(), used: false, near: axis ? Math.abs((i + 0.5) * S - axis.u) : 99 });
  }
  cells.sort((p, q) => p.key - q.key);
  const at = (i, j) => cells.find((c) => c.i === i && c.j === j && !c.used), take = (f) => { const c = cells.find((q) => !q.used && f(q)); if (c) c.used = true; return c; };
  const open = (c) => !c.tree && c.slope < 0.5;
  // pool with a jet, by the walk if there is one
  if ((villa || r.f() < 0.25) && S >= 7) { const c = take((q) => open(q) && q.slope < 0.25 && q.near < S * 2.5) || take((q) => open(q) && q.slope < 0.25); if (c) feats.push({ t: 'pool', p: c.c, hx: S * 0.36, hz: S * 0.22, rot, jet: villa || r.f() < 0.5 }); }
  // pergola over two cells in a row
  for (let k = 0; k < (villa ? 2 : 1); k++) if (r.f() < (villa ? 0.8 : 0.45)) {
    const c = take((q) => open(q) && cells.some((n) => !n.used && n !== q && open(n) && n.j === q.j && n.i === q.i + 1));
    if (c) { const n = at(c.i + 1, c.j); n.used = true; feats.push({ t: 'pergola', p: W((c.i + 1) * S, (c.j + 0.5) * S), hx: S * 0.92, hz: 1.5, rot }); }
  }
  // orchard rows: fruit trees two to a cell
  const fruit = ['fig', 'pomegranate', 'olive', 'olive', 'fig'], kind = fruit[Math.floor(r.f() * fruit.length)];
  for (let k = 0, n = villa ? 2 : lot.kind === 'garden' ? 1 : r.f() < 0.5 ? 1 : 0; k < n; k++) { const c = take((q) => !q.tree && q.slope < 3); if (!c) break;
    for (const du of [-0.25, 0.25]) { const p = W((c.i + 0.5 + du) * S + (r.f() - 0.5), (c.j + 0.5) * S + (r.f() - 0.5)); if (!nearTree(p[0], p[1], 3)) feats.push({ t: 'fruit', p, h: (kind === 'pomegranate' ? 3 : 3.8) + r.f() * 1.2, kind }); } }
  // kitchen plots, flower beds, then shrubs and seats in what is left
  for (let k = 0, n = villa ? 1 : 2; k < n; k++) if (r.f() < 0.7) { const c = take((q) => !q.tree && q.slope < 1.2); if (c) feats.push({ t: 'kitchen', p: c.c, hx: S * 0.4, hz: S * 0.36, rot }); }
  const beds = ['rose', 'lily', 'violet', 'acanthus', 'rose'];
  for (let k = 0, n = villa ? 4 : 1; k < n; k++) { const c = take((q) => q.slope < 0.8 && (!villa || q.near < S * 3.5)) || (villa && take((q) => q.slope < 0.8)); if (c) feats.push({ t: 'bed', p: c.c, hx: S * 0.36, hz: S * 0.26, rot, kind: beds[Math.floor(r.f() * beds.length)] }); }
  if (villa) for (let k = 0; k < 2; k++) { const c = take((q) => q.slope < 0.5); if (c) feats.push({ t: 'statue', p: c.c, rot: rot + 1.57 * Math.floor(r.f() * 4) }); }
  const bushes = ['oleander', 'laurel', 'myrtle', 'rose', 'acanthus'];
  for (const c of cells) {
    if (c.used || r.f() > (villa ? 0.25 : 0.2)) continue;
    const p = W((c.i + 0.2 + 0.6 * r.f()) * S, (c.j + 0.2 + 0.6 * r.f()) * S); if (nearTree(p[0], p[1], 1.6)) continue;
    if (c.tree && r.f() < 0.4) feats.push({ t: 'bench', p, rot: rot + 1.57 * Math.floor(r.f() * 4) });
    else feats.push({ t: 'shrub', p, kind: c.tree ? (r.f() < 0.5 ? 'acanthus' : 'laurel') : bushes[Math.floor(r.f() * bushes.length)], r: 0.6 + 0.6 * r.f() });
  }
  if (villa && r.f() < 0.3) { const c = take((q) => open(q)); if (c) feats.push({ t: 'palm', p: c.c, h: 9 + 4 * r.f() }); }
  const plan = { trees, feats, S, rot, axis: axis ? [W(axis.u, axis.v0), W(axis.u, axis.v1)] : null };
  if (cache.size > 400) cache.clear(); cache.set(lot.id, { lot, plan });
  return plan;
}
