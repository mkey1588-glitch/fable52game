// The walkable street graph and what people need to know about a street: its width, its pavements, where a
// lane runs, how to get from one junction to another. Pure (no three.js): runs in Node for tests.
import { TILE, siteRect } from '../../world/plan.js';
import { SITES } from '../../world/data.js';
import { pointInPoly } from '../../core/util.js';

const GRID = 32, gk = (x, z) => (Math.floor(x / GRID) + 2048) * 4096 + Math.floor(z / GRID) + 2048;
export const SIDEWALK = [1.7, 1.3, 0.9, 0];          // pavement width by street class (frozen facade geometry, fabric/common.js)

// o.all: keep the stretches inside closed precincts too (lab stages)
export function buildNav(plan, o = {}) {
  // streets are walkable, but not the stretches that run through closed precincts (arena, baths, temples...)
  const open = new Set(['forum', 'valley', 'port', 'island', 'caesar']);
  const shut = o.all ? [] : SITES.filter((st) => !open.has(st.id)).map((st) => siteRect(st, 3));
  const inside = (x, z) => shut.some((p) => pointInPoly(x, z, p));
  const S = plan.streets.filter((s) => s.cls <= 3 && Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) > 1 && !inside((s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2));
  const cuts = S.map(() => [0, 1]), grid = new Map(), key = (x, z) => Math.floor(x / 48) * 4096 + Math.floor(z / 48);
  S.forEach((s, i) => { const n = Math.ceil(Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) / 24); for (let k = 0; k <= n; k++) { const kk = key(s.a[0] + (s.b[0] - s.a[0]) * k / n, s.a[1] + (s.b[1] - s.a[1]) * k / n); let a = grid.get(kk); if (!a) grid.set(kk, a = []); if (a[a.length - 1] !== i) a.push(i); } });
  S.forEach((s, i) => { for (const P of [s.a, s.b]) for (let gx = -1; gx <= 1; gx++) for (let gz = -1; gz <= 1; gz++) {
    const cand = grid.get(key(P[0] + gx * 48, P[1] + gz * 48)); if (!cand) continue;
    for (const j of cand) { if (j === i) continue; const q = S[j], dx = q.b[0] - q.a[0], dz = q.b[1] - q.a[1], l2 = dx * dx + dz * dz, t = ((P[0] - q.a[0]) * dx + (P[1] - q.a[1]) * dz) / l2;
      if (t > 0.01 && t < 0.99 && Math.hypot(P[0] - q.a[0] - dx * t, P[1] - q.a[1] - dz * t) < 2.6) cuts[j].push(t); }
  } });
  const nodes = [], ng = new Map(), node = (x, z) => {
    const gx = Math.round(x / 3), gz = Math.round(z / 3);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = ng.get((gx + i) * 8192 + gz + j); if (a) for (const id of a) if (Math.hypot(nodes[id].x - x, nodes[id].z - z) < 2.7) return id; }
    const id = nodes.length; nodes.push({ x, z, e: [] }); const k = gx * 8192 + gz; let a = ng.get(k); if (!a) ng.set(k, a = []); a.push(id); return id;
  };
  const edges = [];
  S.forEach((s, i) => {
    const ts = [...new Set(cuts[i].map((t) => Math.round(t * 1e4) / 1e4))].sort((a, b) => a - b); let prev = -1;
    for (const t of ts) { const id = node(s.a[0] + (s.b[0] - s.a[0]) * t, s.a[1] + (s.b[1] - s.a[1]) * t);
      if (prev >= 0 && prev !== id) { const A = nodes[prev], Bn = nodes[id], len = Math.hypot(Bn.x - A.x, Bn.z - A.z); const e = edges.length;
        edges.push({ a: prev, b: id, w: s.w, cls: s.cls, len, dx: (Bn.x - A.x) / len, dz: (Bn.z - A.z) / len, sw: SIDEWALK[s.cls] || 0, name: s.name || '', i: e }); A.e.push(e); Bn.e.push(e); }
      prev = id; }
  });
  const tiles = new Map(), cells = new Map();
  edges.forEach((e, i) => {
    const A = nodes[e.a], Bn = nodes[e.b], k = (Math.floor((A.x + Bn.x) / 2 / TILE) + 512) * 1024 + Math.floor((A.z + Bn.z) / 2 / TILE) + 512; let a = tiles.get(k); if (!a) tiles.set(k, a = []); a.push(i);
    const m = e.w + 1, x0 = Math.min(A.x, Bn.x) - m, x1 = Math.max(A.x, Bn.x) + m, z0 = Math.min(A.z, Bn.z) - m, z1 = Math.max(A.z, Bn.z) + m;
    for (let x = Math.floor(x0 / GRID); x <= Math.floor(x1 / GRID); x++) for (let z = Math.floor(z0 / GRID); z <= Math.floor(z1 / GRID); z++) { const c = (x + 2048) * 4096 + z + 2048; let b = cells.get(c); if (!b) cells.set(c, b = []); b.push(i); }
  });
  return { nodes, edges, tiles, cells };
}

// Where a point lies on an edge: t along a -> b, lat to the left of that direction (out = [t, lat]).
export function onEdge(nav, e, x, z, out) { const A = nav.nodes[e.a], px = x - A.x, pz = z - A.z; out[0] = px * e.dx + pz * e.dz; out[1] = px * e.dz - pz * e.dx; return out; }
// The point of an edge at t along it and lat to the left.
export function edgeXZ(nav, e, t, lat, out) { const A = nav.nodes[e.a]; out[0] = A.x + e.dx * t + e.dz * lat; out[1] = A.z + e.dz * t - e.dx * lat; return out; }

// The street a point stands in: nearest edge whose strip (or r beyond it) holds the point. Returns its index or -1;
// hit = [t, lat, distance outside the strip].
const _t = [0, 0];
export function nearestEdge(nav, x, z, r = 3, hit = null) {
  const a = nav.cells.get(gk(x, z)); let best = -1, bd = r;
  if (a) for (const i of a) { const e = nav.edges[i]; onEdge(nav, e, x, z, _t);
    const over = _t[0] < 0 ? -_t[0] : _t[0] > e.len ? _t[0] - e.len : 0, d = Math.hypot(over, Math.max(0, Math.abs(_t[1]) - e.w));
    if (d < bd || (d === bd && best >= 0 && e.cls < nav.edges[best].cls)) { bd = d; best = i; if (hit) { hit[0] = _t[0]; hit[1] = _t[1]; hit[2] = d; } } }
  return best;
}
// Height of the pavement above the roadway at a point of an edge (0.18 on the raised footways of wider streets).
export function kerb(nav, e, x, z) {
  if (!e.sw) return 0; const A = nav.nodes[e.a], lat = Math.abs((x - A.x) * e.dz - (z - A.z) * e.dx);
  return lat > e.w - e.sw && lat < e.w + 0.6 ? 0.18 : 0;
}
// How far from the centre line a walker keeps: q 0..1 is a personal habit (0 hugs the wall), road = in the carriageway.
export function laneOff(e, q, road) {
  if (e.cls <= 1 && !road) return e.w - (0.85 + q * (e.sw - 1.0));            // on the pavement, clear of people standing at counters
  if (e.cls <= 1) return (e.w - e.sw - 0.5) * (0.35 + 0.6 * q);
  if (e.cls === 2) return Math.max(0.3, (e.w - 1.0) * (0.25 + 0.75 * q));     // narrow footways are left to the shop fronts
  return Math.max(0, (e.w - 0.5) * q * 0.9);
}
