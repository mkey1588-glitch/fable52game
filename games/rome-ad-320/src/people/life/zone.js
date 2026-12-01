// The peopled zone round the visitor: which streets are in it and how busy each is, a point on a street to
// come from or to pass by, a place to walk off to.
import { districtAt } from '../../world/plan.js';
import { edgeXZ } from './nav.js';

export const R = 96;                                  // radius of the zone round the focus (metres)
const DENS = { insula: 1.25, campus: 1.0, trans: 1.0, domus: 0.32, horrea: 0.9, horti: 0.1, castra: 0.05 };
const _p = [0, 0];

// Streets within the zone, with a weight for how busy each is; and the district we are in.
export function survey(st) {
  const nav = st.nav, f = st.focus, C = st.cand, seen = st.candSeen; C.e.length = 0; C.w.length = 0; C.near.length = 0; C.nearW.length = 0; C.nw = 0; seen.clear(); let tot = 0, nd = 1e9, ni = -1;
  for (let gx = Math.floor((f.x - R) / 32); gx <= Math.floor((f.x + R) / 32); gx++) for (let gz = Math.floor((f.z - R) / 32); gz <= Math.floor((f.z + R) / 32); gz++) {
    const a = nav.cells.get((gx + 2048) * 4096 + gz + 2048); if (!a) continue;
    for (const i of a) { if (seen.has(i)) continue; seen.add(i); const e = nav.edges[i], A = nav.nodes[e.a], mx = A.x + e.dx * e.len / 2, mz = A.z + e.dz * e.len / 2, d = Math.hypot(mx - f.x, mz - f.z); if (d > R) continue;
      if (e.dry === undefined) { const B = nav.nodes[e.b], g = st.world; e.dry = !st.app.riverDist || (g.groundY(mx, mz, 1e9) > 0.4 && g.groundY(A.x, A.z, 1e9) > 0.4 && g.groundY(B.x, B.z, 1e9) > 0.4); }      // a line of the plan that runs out over the river is no street
      if (!e.dry) continue;
      const w = e.len * (DENS[districtAt(mx, mz)] || 0.6) * (e.cls <= 1 ? 1.6 : e.cls === 2 ? 1 : 0.5); tot += w; C.e.push(i); C.w.push(tot);
      const de = Math.hypot(mx - st.eye[0], mz - st.eye[1]); if (de < nd) { nd = de; ni = i; }
      if (de < 42) { C.nw += (e.cls <= 1 ? 1.6 : e.cls === 2 ? 1 : 0.5) * (st.sight.clear(mx, st.world.terrainY(mx, mz) + 1.5, mz, 1) ? 3 : 1); C.near.push(i); C.nearW.push(C.nw); } }
  }
  if (!C.near.length && ni >= 0) { C.near.push(ni); C.nearW.push(C.nw = 1); }                   // open ground: the nearest street will do
  C.tot = tot; C.x = f.x; C.z = f.z; st.district = districtAt(f.x, f.z);
  let bn = '', bd = 1e9; for (const d of st.app.districtNames || []) { const dd = Math.hypot(d[1] - f.x, d[2] - f.z); if (dd < bd) { bd = dd; bn = d[0]; } } st.quarter = bn || 'the city';
}
// A point on a street of the zone, busier streets more often. Returns the edge index or -1; out = [x, z].
export function streetPoint(st, out, near) {
  const C = st.cand; let i = -1;
  if (near) { if (!C.near.length) return -1; const v = st.rnd() * C.nw; let k = 0; while (k < C.near.length - 1 && C.nearW[k] < v) k++; i = C.near[k]; }      // streets the visitor is looking down, above all
  else { if (!C.e.length) return -1; const v = st.rnd() * C.tot; let lo = 0, hi = C.w.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (C.w[m] < v) lo = m + 1; else hi = m; } i = C.e[lo]; }
  const e = st.nav.edges[i]; edgeXZ(st.nav, e, st.rnd() * e.len, (st.rnd() * 2 - 1) * Math.max(0, e.w - 0.9), out); return i;
}
// Somewhere to walk off to: a street point far from the visitor that he cannot see, lying onward from (x, z) as seen from (fx, fz).
export function exitPoint(st, x, z, fx, fz, out) {
  let bs = -1e9; const dx = x - fx, dz = z - fz, dl = Math.hypot(dx, dz) || 1;
  for (let i = 0; i < 7; i++) {
    if (streetPoint(st, _p, false) < 0) break; const ex = _p[0] - x, ez = _p[1] - z, el = Math.hypot(ex, ez) || 1, dc = Math.hypot(_p[0] - st.eye[0], _p[1] - st.eye[1]);
    const s = (ex * dx + ez * dz) / (el * dl) + Math.min(1, dc / 80) + (st.unseen(_p[0], _p[1]) ? 0.8 : 0) + st.rnd() * 0.3; if (s > bs) { bs = s; out[0] = _p[0]; out[1] = _p[1]; }
  }
  if (bs === -1e9) { out[0] = x + dx / dl * 90; out[1] = z + dz / dl * 90; } return out;
}
