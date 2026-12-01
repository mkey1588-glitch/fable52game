// City plan: streets -> superblocks -> blocks -> lots, with districts. Deterministic and pure,
// so the main thread and the workers derive the same city from the same data.
import { ROADS, WALLS, RIVER, SITES, DISTRICTS } from './data.js';
import { riverSD } from './terrain.js';
import { arrange, prune, faces, splitPoly, insetPoly, obb, cleanPoly } from './planGraph.js';
import { RNG, hash2i, polyArea, pointInPoly, polyCentroid, polyBounds } from '../core/util.js';
import { triangulate } from '../core/geo.js';

export const TILE = 160;
const HW = [5.2, 3.5, 2.4, 1.5];                    // street half-widths by class

// District parameters: block area, lot width range, lot depth, storey range
export const DIST = {
  insula: { block: 2700, w: [8, 14], depth: 19, st: [3, 6], cover: 'basalt' },
  campus: { block: 3900, w: [10, 17], depth: 21, st: [2, 5], cover: 'basalt' },
  domus: { block: 5200, w: [17, 27], depth: 31, st: [1, 2], cover: 'basalt' },
  horti: { block: 16000, w: [40, 70], depth: 60, st: [1, 2], cover: 'grass' },
  horrea: { block: 6200, w: [60, 90], depth: 70, st: [1, 2], cover: 'earth' },
  trans: { block: 3000, w: [8, 13], depth: 17, st: [2, 4], cover: 'basalt' },
  castra: { block: 5200, w: [40, 60], depth: 60, st: [1, 1], cover: 'earth' },
};

function distSeg(p, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
  let t = l2 > 0 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
  return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t);
}
function offsetLine(pts, d) {       // mitred offset of an open polyline to its left (d > 0) or right
  const n = pts.length, out = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], p = pts[i];
    let nx = 0, nz = 0;
    for (const [q0, q1] of i === 0 ? [[p, b]] : i === n - 1 ? [[a, p]] : [[a, p], [p, b]]) {
      const dx = q1[0] - q0[0], dz = q1[1] - q0[1], l = Math.hypot(dx, dz) || 1; nx += -dz / l; nz += dx / l;
    }
    const l = Math.hypot(nx, nz) || 1; const dd = Array.isArray(d) ? d[i] : d;
    out.push([p[0] + nx / l * dd, p[1] + nz / l * dd]);
  }
  return out;
}
export function siteRect(s, grow = 0) {
  const c = Math.cos(s.a), sn = Math.sin(s.a), r = s.rect;
  return [[r[0] - grow, r[1] - grow], [r[2] + grow, r[1] - grow], [r[2] + grow, r[3] + grow], [r[0] - grow, r[3] + grow]]
    .map(([x, z]) => [s.x + x * c - z * sn, s.z + x * sn + z * c]);
}
export function cityPolygons() {
  const riv = RIVER.map((p) => [p[0], p[1]]);
  const e = WALLS[0].pts.map((p) => [p[0], p[1]]), t = WALLS[1].pts.map((p) => [p[0], p[1]]);
  const east = e.concat(riv.filter((p) => p[1] > -2180 && p[1] < 2010).reverse());
  const trans = t.concat(riv.filter((p) => p[1] > -200 && p[1] < 1560));
  return [east, trans];
}
function interiorPoint(poly) {
  const tr = triangulate(poly); let best = null, bestA = -1;
  for (let i = 0; i < tr.length; i += 3) {
    const a = poly[tr[i]], b = poly[tr[i + 1]], c = poly[tr[i + 2]];
    const ar = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
    if (ar > bestA) { bestA = ar; best = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3]; }
  }
  return best || polyCentroid(poly);
}
export function districtAt(x, z) {
  let best = null, bv = 0.02;
  for (const [type, dx, dz, r, w] of DISTRICTS) { const v = w * (1 - Math.hypot(x - dx, z - dz) / r); if (v > bv) { bv = v; best = type; } }
  if (best) return best;
  const d = Math.hypot(x, z);
  return d < 1300 ? 'insula' : d < 2000 ? 'domus' : 'horti';
}

// heightAt(x, z): terrain sampler.
export function buildPlan(heightAt) {
  const segs = [];
  const line = (pts, attr) => { for (let i = 0; i < pts.length - 1; i++) segs.push({ a: pts[i], b: pts[i + 1], attr }); };
  for (const [name, cls, ...pts] of ROADS) line(pts, { cls, w: HW[cls], name });
  for (const w of WALLS) line(w.pts.map((p) => [p[0], p[1]]), { cls: 8, w: 9, name: 'murus' });
  const riv = RIVER.map((p) => [p[0], p[1]]);
  line(offsetLine(riv, RIVER.map((p) => p[2] + 26)), { cls: 2, w: 3.2, name: 'ripa' });
  line(offsetLine(riv, RIVER.map((p) => -(p[2] + 26))), { cls: 2, w: 3.2, name: 'ripa' });
  for (const s of SITES) { const r = siteRect(s, 8); r.push(r[0]); line(r, { cls: 2, w: 3, name: s.id, site: 1 }); }

  // Streets that stop short are carried on to the next street, and every precinct is tied into
  // the network by streets leaving its sides, so no face is left open or contains a hole.
  const hitRay = (ox, oz, dx, dz, max, skip) => {
    let best = max, hit = null;
    for (const sg of segs) {
      if (sg === skip) continue;
      const ex = sg.b[0] - sg.a[0], ez = sg.b[1] - sg.a[1], den = dx * ez - dz * ex; if (Math.abs(den) < 1e-9) continue;
      const t = ((sg.a[0] - ox) * ez - (sg.a[1] - oz) * ex) / den, u = ((sg.a[0] - ox) * dz - (sg.a[1] - oz) * dx) / den;
      if (t > 1.5 && t < best && u >= -0.001 && u <= 1.001) { best = t; hit = [ox + dx * t, oz + dz * t]; }
    }
    return hit;
  };
  const near = (p, skipName) => segs.some((sg) => sg.attr.name !== skipName && distSeg(p, sg.a, sg.b) < 4);
  const extra = [];
  for (const [name, cls, ...pts] of ROADS) for (const [end, prev] of [[pts[0], pts[1]], [pts[pts.length - 1], pts[pts.length - 2]]]) {
    if (near(end, name)) continue;
    const dx = end[0] - prev[0], dz = end[1] - prev[1], l = Math.hypot(dx, dz);
    const h = hitRay(end[0], end[1], dx / l, dz / l, 420, null); if (h) extra.push({ a: end, b: h, attr: { cls, w: HW[cls], name } });
  }
  for (const s of SITES) {
    const r = siteRect(s, 8);
    for (let i = 0; i < 4; i++) {
      const a = r[i], b = r[(i + 1) % 4], ex = b[0] - a[0], ez = b[1] - a[1], len = Math.hypot(ex, ez), n = Math.max(1, Math.round(len / 240));
      const nx = ez / len, nz = -ex / len;           // outward normal of a positive-area rectangle
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n, ox = a[0] + ex * t, oz = a[1] + ez * t;
        const h = hitRay(ox, oz, nx, nz, 520, null); if (h) extra.push({ a: [ox, oz], b: h, attr: { cls: 2, w: HW[2], name: 'via ad ' + s.id } });
      }
    }
  }
  for (const e of extra) segs.push(e);

  const g = arrange(segs, 4);
  const { kept, dangling } = prune(g.nodes, g.edges);
  const fs = faces(g.nodes, kept);
  const city = cityPolygons(), rects = SITES.map((s) => ({ s, poly: siteRect(s, 3) }));
  const plan = { faces: [], blocks: [], lots: [], streets: [], dangling: dangling.length, tiles: new Map(), siteRects: SITES.map((s) => siteRect(s, 2)) };
  for (const e of g.edges) plan.streets.push({ a: g.nodes[e.u], b: g.nodes[e.v], w: e.attr.w, cls: e.attr.cls, name: e.attr.name });

  for (let fi = 0; fi < fs.length; fi++) {
    const poly = cleanPoly(fs[fi]); if (poly.length < 3) continue;
    const ip = interiorPoint(poly), area = polyArea(poly), bx = obb(poly);
    let kind = 'urban', site = null;
    for (const r of rects) if (pointInPoly(ip[0], ip[1], r.poly)) { kind = 'site'; site = r.s.id; break; }
    if (kind !== 'site') {
      if (riverSD(ip[0], ip[1]) < 18) kind = 'river';
      else if (!pointInPoly(ip[0], ip[1], city[0]) && !pointInPoly(ip[0], ip[1], city[1])) kind = 'outside';
      else if (bx.S < 17 || area < 600) kind = 'open';
    }
    const district = kind === 'urban' ? districtAt(ip[0], ip[1]) : null;
    const face = { poly, kind, site, district, area, id: plan.faces.length };
    plan.faces.push(face);
    if (kind === 'urban') subdivideFace(face, plan, heightAt);
  }
  // spatial index
  plan.lots.forEach((l, i) => { l.id = i; const k = tileKey(l.cx, l.cz); let t = plan.tiles.get(k); if (!t) plan.tiles.set(k, t = { lots: [], streets: [] }); t.lots.push(i); });
  plan.streets.forEach((s, i) => {
    const n = Math.max(1, Math.ceil(Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) / (TILE * 0.5))), seen = new Set();
    for (let k = 0; k <= n; k++) { const key = tileKey(s.a[0] + (s.b[0] - s.a[0]) * k / n, s.a[1] + (s.b[1] - s.a[1]) * k / n); if (seen.has(key)) continue; seen.add(key); let t = plan.tiles.get(key); if (!t) plan.tiles.set(key, t = { lots: [], streets: [] }); t.streets.push(i); }
  });
  return plan;
}
export const tileKey = (x, z) => (Math.floor(x / TILE) + 512) * 1024 + (Math.floor(z / TILE) + 512);
export const tileOrigin = (key) => [((key >> 10) - 512) * TILE, ((key & 1023) - 512) * TILE];

function subdivideFace(face, plan, heightAt) {
  const rng = new RNG(hash2i(Math.round(face.poly[0][0]), Math.round(face.poly[0][1]), 77));
  const stack = [{ poly: face.poly, depth: 0 }];
  while (stack.length) {
    const { poly, depth } = stack.pop();
    const c = polyCentroid(poly), district = districtAt(c[0], c[1]), D = DIST[district];
    const area = polyArea(poly), b = obb(poly), target = D.block * (0.75 + 0.5 * rng.f());
    if (area < target * 1.5 || b.L < 46 || depth > 14) { makeBlock(poly, district, plan, rng, heightAt); continue; }
    let done = false;
    for (let attempt = 0; attempt < 5 && !done; attempt++) {
      const off = (rng.f() - 0.5) * 0.3 * b.L * (attempt < 3 ? 1 : 0.4), ang = (rng.f() - 0.5) * (district === 'campus' ? 0.06 : 0.24);
      const px = b.cx + b.ux * off, pz = b.cz + b.uz * off;
      const dx = -b.uz * Math.cos(ang) - b.ux * Math.sin(ang), dz = b.ux * Math.cos(ang) - b.uz * Math.sin(ang);
      const cls = area > 26000 ? 2 : 3, w = cls === 2 ? HW[2] * (0.85 + 0.4 * rng.f()) : HW[3] * (0.8 + 0.5 * rng.f());
      const parts = splitPoly(poly, px, pz, dx, dz, { cls, w, name: '' });
      if (parts.length < 2) continue;
      let ok = true; for (const p of parts) { const o = obb(p); if (o.S < 20 || polyArea(p) < 450) ok = false; }
      if (!ok) continue;
      for (const p of parts) stack.push({ poly: cleanPoly(p), depth: depth + 1 });
      // record the new street: the longest run of cut edges
      for (const p of parts.slice(0, 1)) for (let i = 0; i < p.length; i++) if (p[i][2] && p[i][2].name === '' && p[i][2].cls === cls && p[i][2].w === w) { const q = p[(i + 1) % p.length]; plan.streets.push({ a: [p[i][0], p[i][1]], b: [q[0], q[1]], w, cls, name: '' }); }
      done = true;
    }
    if (!done) makeBlock(poly, district, plan, rng, heightAt);
  }
}

function makeBlock(raw, district, plan, rng, heightAt) {
  const poly = insetPoly(raw); if (!poly) return;
  const area = polyArea(poly); if (area < 90) return;
  const D = DIST[district], blockId = plan.blocks.length;
  const block = { id: blockId, poly, district, lots: [], seed: rng.int(1, 1e9) };
  plan.blocks.push(block);
  // slope: very steep ground stays open
  const bb = polyBounds(poly); let hmin = Infinity, hmax = -Infinity;
  for (const p of poly) { const h = heightAt(p[0], p[1]); if (h < hmin) hmin = h; if (h > hmax) hmax = h; }
  block.slope = (hmax - hmin) / Math.max(10, Math.hypot(bb[2] - bb[0], bb[3] - bb[1]));
  const party = { party: 1, w: 0 };
  let pieces;
  if (district === 'horrea' || district === 'horti' || district === 'castra') {
    const b = obb(poly); pieces = [poly];
    if (b.L > D.w[1] * 1.5) { const parts = splitPoly(poly, b.cx, b.cz, -b.uz, b.ux, party); if (parts.length === 2) pieces = parts; }
  } else {
    const b = obb(poly); let rows = [poly];
    if (b.S > D.depth * 1.25) {
      const parts = splitPoly(poly, b.cx, b.cz, b.ux, b.uz, party);
      if (parts.length >= 2) rows = parts;
      if (b.S > D.depth * 3.2) { const more = []; for (const r of rows) { const o = obb(r); const pp = splitPoly(r, o.cx, o.cz, b.ux, b.uz, party); more.push(...(pp.length >= 2 ? pp : [r])); } rows = more; }
    }
    pieces = [];
    for (const row of rows) {
      let u0 = Infinity, u1 = -Infinity;
      for (const p of row) { const u = p[0] * b.ux + p[1] * b.uz; if (u < u0) u0 = u; if (u > u1) u1 = u; }
      const L = u1 - u0, n = Math.max(1, Math.round(L / rng.range(D.w[0], D.w[1])));
      let cur = [row];
      for (let i = 1; i < n; i++) {
        const u = u0 + L * (i + (rng.f() - 0.5) * 0.3) / n, next = [];
        for (const p of cur) { const pp = splitPoly(p, b.ux * u, b.uz * u, -b.uz, b.ux, party); next.push(...pp); }
        cur = next;
      }
      pieces.push(...cur);
    }
  }
  for (const pc of pieces) {
    const lp = cleanPoly(pc, 0.2); const a = polyArea(lp); if (lp.length < 3 || a < 22) continue;
    const c = polyCentroid(lp); let y0 = Infinity, y1 = -Infinity;
    for (const p of lp) { const h = heightAt(p[0], p[1]); if (h < y0) y0 = h; if (h > y1) y1 = h; }
    const hc = heightAt(c[0], c[1]); if (hc > y1) y1 = hc; if (hc < y0) y0 = hc;
    const front = []; lp.forEach((p, i) => { if (!(p[2] && p[2].party)) front.push(i); });
    if (plan.siteRects.some((r) => pointInPoly(c[0], c[1], r) || lp.some((p) => pointInPoly(p[0], p[1], r)))) continue;      // nothing ordinary stands inside a precinct
    const lot = { poly: lp.map((p) => [p[0], p[1]]), edge: lp.map((p) => (p[2] && p[2].party ? -1 : (p[2] ? p[2].cls : 3))), block: blockId, district,
      cx: c[0], cz: c[1], area: a, y0, y1, front: front.length, seed: hash2i(Math.round(c[0] * 3), Math.round(c[1] * 3), 911) };
    styleLot(lot, D, block);
    block.lots.push(plan.lots.length); plan.lots.push(lot);
  }
}

// Decide what stands on a lot. Everything visible from afar is fixed here so that every LOD agrees.
function styleLot(lot, D, block) {
  const r = new RNG(lot.seed), d = lot.district, steep = (lot.y1 - lot.y0) > 7.5;
  lot.base = lot.y1 + 0.12;                     // floor level: clear of the ground everywhere on the lot
  lot.age = r.f();                              // 0 old and weathered .. 1 newly built or re-rendered
  let kind = 'insula';
  if (lot.front === 0) kind = 'court';
  else if (steep) kind = 'garden';
  else if (d === 'horti') kind = 'villa';
  else if (d === 'horrea') kind = lot.area > 1500 ? 'horreum' : 'insula';
  else if (d === 'castra') kind = 'garden';
  else if (d === 'domus') kind = lot.area > 330 && r.chance(0.72) ? 'domus' : 'insula';
  else if (d === 'campus') kind = r.chance(0.08) && lot.area > 300 ? 'domus' : 'insula';
  else if (d === 'trans') kind = r.chance(0.22) ? 'workshop' : 'insula';
  else kind = r.chance(0.05) ? 'workshop' : 'insula';
  lot.kind = kind;
  let st = r.int(D.st[0], D.st[1]);
  if (kind === 'domus') st = r.chance(0.35) ? 2 : 1; if (kind === 'workshop') st = r.int(1, 2); if (kind === 'horreum') st = r.chance(0.5) ? 2 : 1;
  if (kind === 'villa') st = r.int(1, 2);
  if (kind === 'insula' && lot.area < 70) st = Math.min(st, 3);
  lot.storeys = st;
  lot.groundH = kind === 'insula' ? r.range(3.9, 4.6) : kind === 'horreum' ? r.range(5.2, 6.4) : r.range(3.4, 4.2);
  lot.storeyH = r.range(2.9, 3.35);
  lot.h = lot.groundH + (st - 1) * lot.storeyH + (kind === 'insula' ? r.range(0.2, 0.9) : 0.3);
  lot.roof = kind === 'insula' ? r.weighted(['gable', 'hip', 'flat', 'shed'], [5, 3, st >= 4 ? 2.2 : 0.8, 1.2]) : kind === 'domus' || kind === 'horreum' || kind === 'villa' ? 'court' : r.pick(['gable', 'shed']);
  lot.wall = r.weighted([0, 1, 2, 3, 4, 5, 6], [4, 3, 2.2, 1.6, 1.3, 1.0, kind === 'horreum' ? 6 : 1.4]);   // palette index (see fabric)
  lot.bay = kind === 'insula' ? r.range(2.5, 3.3) : r.range(2.8, 3.8);
  lot.top = lot.base + lot.h;
}

// ---- queries (attached to a built plan) ------------------------------------------------
export function attachQueries(plan) {
  const lotsNear = (x, z, r, fn) => {
    const t0 = Math.floor((x - r) / TILE), t1 = Math.floor((x + r) / TILE), u0 = Math.floor((z - r) / TILE), u1 = Math.floor((z + r) / TILE);
    for (let i = t0; i <= t1; i++) for (let j = u0; j <= u1; j++) { const t = plan.tiles.get((i + 512) * 1024 + (j + 512)); if (t) for (const id of t.lots) fn(plan.lots[id]); }
  };
  plan.lotsNear = lotsNear;
  const solid = (l) => l.kind !== 'garden' && l.kind !== 'court';
  plan.roofHeight = (x, z, r = 0) => {
    let y = -Infinity;
    lotsNear(x, z, r + 45, (l) => { if (!solid(l) || l.top <= y) return; if (Math.hypot(l.cx - x, l.cz - z) > r + 45) return; if (r > 0 ? distToPoly(x, z, l.poly) <= r : pointInPoly(x, z, l.poly)) y = l.top; });
    return y;
  };
  plan.lotAt = (x, z) => { let hit = null; lotsNear(x, z, 45, (l) => { if (!hit && pointInPoly(x, z, l.poly)) hit = l; }); return hit; };
  // Ray against lot prisms: walk the ray in steps of half a tile and test nearby lots.
  plan.raycast = (o, d, max) => {
    let best = Infinity; const seen = new Set(), step = TILE * 0.5, n = Math.min(60, Math.ceil(Math.min(max, 2400) / step));
    for (let k = 0; k <= n; k++) {
      const t = k * step; if (t > best + step) break;
      const key = tileKey(o.x + d.x * t, o.z + d.z * t); if (seen.has(key)) continue; seen.add(key);
      const tile = plan.tiles.get(key); if (!tile) continue;
      for (const id of tile.lots) { const l = plan.lots[id]; if (!solid(l)) continue; const h = rayPrism(o, d, l.poly, l.y0 - 1, l.top); if (h < best) best = h; }
    }
    return best;
  };
  return plan;
}
function distToPoly(x, z, p) {
  if (pointInPoly(x, z, p)) return 0; let d = Infinity;
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
    let t = l2 > 0 ? ((x - a[0]) * dx + (z - a[1]) * dz) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
    d = Math.min(d, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t));
  }
  return d;
}
// Ray vs convex-ish prism (footprint polygon between y0 and y1). Returns distance or Infinity.
function rayPrism(o, d, poly, y0, y1) {
  let best = Infinity;
  for (let i = 0; i < poly.length; i++) {                         // walls
    const a = poly[i], b = poly[(i + 1) % poly.length], ex = b[0] - a[0], ez = b[1] - a[1];
    const den = d.x * ez - d.z * ex; if (Math.abs(den) < 1e-9) continue;
    const t = ((a[0] - o.x) * ez - (a[1] - o.z) * ex) / den, u = ((a[0] - o.x) * d.z - (a[1] - o.z) * d.x) / den;
    if (t > 0 && t < best && u >= 0 && u <= 1) { const y = o.y + d.y * t; if (y >= y0 && y <= y1) best = t; }
  }
  if (Math.abs(d.y) > 1e-6) {                                      // roof
    const t = (y1 - o.y) / d.y;
    if (t > 0 && t < best && pointInPoly(o.x + d.x * t, o.z + d.z * t, poly)) best = t;
  }
  return best;
}
