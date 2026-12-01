// Finding a way through the street graph, and turning it into the line a person walks: along one side of
// each street, round the corners, across where the way leads. Pure.
import { laneOff } from './nav.js';
import { hash2i } from '../../core/util.js';

const COST = [0.9, 0.95, 1, 1.12];                     // people prefer the wider streets a little

export class Router {
  constructor(nav) { const n = nav.nodes.length; this.nav = nav; this.g = new Float32Array(n); this.st = new Uint32Array(n); this.via = new Int32Array(n); this.tick = 0; this.hk = []; this.hv = []; }
  push(k, v) { const hk = this.hk, hv = this.hv; let i = hk.length; hk.push(k); hv.push(v); while (i > 0) { const p = (i - 1) >> 1; if (hk[p] <= k) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; } hk[i] = k; hv[i] = v; }
  pop() {
    const hk = this.hk, hv = this.hv, v = hv[0], lk = hk.pop(), lv = hv.pop(), n = hk.length;
    if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && hk[c + 1] < hk[c]) c++; if (hk[c] >= lk) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = lk; hv[i] = lv; }
    return v;
  }
  // Edges leading from node a to node b, or null if it is further than max metres. seed varies the choice between
  // ways of nearly the same length, so that not everyone takes the same lane.
  find(a, b, max = 600, seed = 0, out = []) {
    const { nodes, edges } = this.nav, g = this.g, st = this.st, via = this.via, tick = ++this.tick, B = nodes[b];
    this.hk.length = 0; this.hv.length = 0; out.length = 0; if (a === b) return out;
    g[a] = 0; st[a] = tick; via[a] = -1; this.push(0, a);
    while (this.hk.length) {
      const u = this.pop(); if (u === b) break; const gu = g[u]; if (gu > max) return null;
      const E = nodes[u].e;
      for (let k = 0; k < E.length; k++) {
        const ei = E[k], e = edges[ei], v = e.a === u ? e.b : e.a, c = gu + e.len * COST[e.cls] * (1 + (seed ? (hash2i(ei, seed, 3) & 255) / 900 : 0));
        if (st[v] !== tick || c < g[v]) { st[v] = tick; g[v] = c; via[v] = ei; this.push(c + 0.9 * Math.hypot(B.x - nodes[v].x, B.z - nodes[v].z), v); }
      }
    }
    if (st[b] !== tick) return null;
    for (let n = b; n !== a;) { const ei = via[n], e = edges[ei]; out.push(ei); n = e.a === n ? e.b : e.a; }
    return out.reverse();
  }
  // From a point t0 along edge e0 to a point t1 along edge e1 (e0 != e1): fills out with the chain of edges
  // [e0, ..., e1] and returns the node of e0 the walk starts away from, or -1 if there is no way within max metres.
  // wide: a mule, a litter, a cart — keeps out of the alleys if it can.
  way(e0, t0, e1, t1, max = 600, seed = 0, out = [], wide = false) {
    const { nodes, edges } = this.nav, g = this.g, st = this.st, via = this.via, tick = ++this.tick, E0 = edges[e0], E1 = edges[e1];
    const A = nodes[E1.a], tx = A.x + E1.dx * t1, tz = A.z + E1.dz * t1, h = (v) => 0.9 * Math.hypot(tx - nodes[v].x, tz - nodes[v].z);
    this.hk.length = 0; this.hv.length = 0; out.length = 0; let best = Infinity, end = -1;
    g[E0.a] = t0; st[E0.a] = tick; via[E0.a] = -1; this.push(t0 + h(E0.a), E0.a);
    if (st[E0.b] !== tick || E0.len - t0 < g[E0.b]) { g[E0.b] = E0.len - t0; st[E0.b] = tick; via[E0.b] = -1; this.push(E0.len - t0 + h(E0.b), E0.b); }
    while (this.hk.length) {
      const f = this.hk[0], u = this.pop(), gu = g[u]; if (f >= best || gu > max) break; if (f > gu + h(u) + 1e-3) continue;
      if (u === E1.a && gu + t1 < best) { best = gu + t1; end = u; } if (u === E1.b && gu + E1.len - t1 < best) { best = gu + E1.len - t1; end = u; }
      const E = nodes[u].e;
      for (let k = 0; k < E.length; k++) {
        const ei = E[k]; if (ei === e0) continue; const e = edges[ei]; if (e.dry === false) continue; const v = e.a === u ? e.b : e.a, c = gu + e.len * COST[e.cls] * (wide && e.cls > 1 ? (e.cls > 2 ? 7 : 1.6) : 1) * (1 + (seed ? (hash2i(ei, seed, 3) & 255) / 900 : 0));
        if (st[v] !== tick || c < g[v]) { st[v] = tick; g[v] = c; via[v] = ei; this.push(c + h(v), v); }
      }
    }
    if (end < 0) return -1;
    out.push(e1); let n = end; while (via[n] >= 0) { const ei = via[n], e = edges[ei]; out.push(ei); n = e.a === n ? e.b : e.a; }
    out.push(e0); out.reverse(); return n === E0.a ? E0.b : E0.a;
  }
}

// The corners of a lane along a chain of edges walked from node `from`: hand = +1 keeps left of the centre line
// (seen in the direction of travel), -1 right; q, road as for laneOff. Appends [x, z, edge] for every junction
// passed (the edge is the one walked to reach that corner) and returns the node at which the last edge starts.
export function laneCorners(nav, from, chain, hand, q, road, out) {
  let n = from;
  for (let i = 0; i + 1 < chain.length; i++) {
    const e = nav.edges[chain[i]], f = nav.edges[chain[i + 1]], N = e.a === n ? e.b : e.a, P = nav.nodes[N];
    const de = e.a === n ? 1 : -1, df = f.a === N ? 1 : -1, ex = e.dx * de, ez = e.dz * de, fx = f.dx * df, fz = f.dz * df;
    const oe = hand * laneOff(e, q, road), of = hand * laneOff(f, q, road);
    const ax = ez * oe, az = -ex * oe, bx = fz * of, bz = -fx * of, cr = ex * fz - ez * fx;      // offsets to the left of travel
    let x = P.x + (ax + bx) / 2, z = P.z + (az + bz) / 2;
    if (Math.abs(cr) > 0.2) { let t = ((bx - ax) * fz - (bz - az) * fx) / cr; t = t < -9 ? -9 : t > 9 ? 9 : t; x = P.x + ax + ex * t; z = P.z + az + ez * t; }
    const m = out.length;
    if (m < 3 || Math.hypot(out[m - 3] - x, out[m - 2] - z) > 0.8) out.push(x, z, chain[i]);
    n = N;
  }
  return n;
}
// Random walk for people with nowhere to be: the next edge at a junction, going on roughly straight and
// preferring wider streets. Returns the edge index, or -1 at a dead end.
export function wanderNext(nav, node, from, rnd) {
  const E = nav.nodes[node].e, e0 = nav.edges[from], d0 = e0.b === node ? 1 : -1, hx = e0.dx * d0, hz = e0.dz * d0; let tot = 0, pick = -1;
  for (let k = 0; k < E.length; k++) { const i = E[k]; if (i === from) continue; const e = nav.edges[i], d = e.a === node ? 1 : -1, c = e.dx * d * hx + e.dz * d * hz;
    const v = (0.35 + Math.max(0, c) * 1.6) * (e.cls <= 1 ? 1.5 : e.cls === 2 ? 1 : 0.55); tot += v; if (rnd() * tot < v) pick = i; }
  return pick;
}
