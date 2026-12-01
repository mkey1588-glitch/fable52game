// The line a person walks from where they stand to where they are going: into their lane, along one side of
// each street, round the corners, across at the end if the place is on the other side. Fills w.path with
// [x, z, edge, ...]. Pure.
import { nearestEdge, edgeXZ, laneOff } from './nav.js';
import { laneCorners, wanderNext } from './route.js';

const A = [0, 0, 0], B = [0, 0, 0], _p = [0, 0], chain = [];

// Lay the way to (x, z). o.hand: keep to that side (+1 left of travel, -1 right) instead of the side the place is on.
// Returns false if there is no way (the path is then a straight line, for places off the streets).
export function wayTo(st, w, x, z, o = {}) {
  const nav = st.nav, g = w.g, P = w.path; P.length = 0;
  const e0 = nearestEdge(nav, g.x, g.z, 8, A), e1 = nearestEdge(nav, x, z, 8, B);
  if (e0 < 0 || e1 < 0) { P.push(x, z, e1 >= 0 ? e1 : e0 >= 0 ? e0 : w.ei); return false; }
  const E1 = nav.edges[e1], t1 = Math.max(0, Math.min(E1.len, B[0])), q = w.q, road = w.road;
  let dirT, from = -1;
  if (e0 === e1) dirT = B[0] >= A[0] ? 1 : -1;
  else {
    from = st.router.way(e0, Math.max(0, Math.min(nav.edges[e0].len, A[0])), e1, t1, 700, w.id, chain, !!(w.rig || w.beast));
    if (from < 0) { P.push(x, z, e1); return false; }
    const prev = chain[chain.length - 2], pe = nav.edges[prev]; dirT = pe.a === E1.a || pe.b === E1.a ? 1 : -1;      // entering e1 at its a end
  }
  // side of the last street the place is on, seen in the direction of travel there (+1 = left)
  const sideT = B[1] * dirT >= 0 ? 1 : -1, hand = o.hand || (Math.abs(B[1]) < 0.5 ? w.hand : st.rnd() < 0.65 ? sideT : w.hand);
  if (e0 !== e1) {
    const E0 = nav.edges[e0], d0 = E0.a === from ? 1 : -1, off = hand * laneOff(E0, q, road) * d0;                     // step out into the lane first
    const far = d0 > 0 ? E0.len - A[0] : A[0];
    if (far > 7) { edgeXZ(nav, E0, A[0] + d0 * 2.5, off, _p); P.push(_p[0], _p[1], e0); }
    laneCorners(nav, from, chain, hand, q, road, P);
  }
  // the last street: along the lane to a little short of the place, then to it (across, if it is on the other side)
  const offT = hand * laneOff(E1, q, road) * dirT, back = hand === sideT ? 1.3 : 3 + 3 * q, tb = t1 - dirT * back, t00 = e0 === e1 ? A[0] : dirT > 0 ? 0 : E1.len;
  if (road || o.lane) { edgeXZ(nav, E1, t1, offT, _p); P.push(_p[0], _p[1], e1); return true; }      // beasts and loads in the roadway stay in their lane
  if ((tb - t00) * dirT > 2.5 && Math.abs(B[1]) >= 0.5) { edgeXZ(nav, E1, tb, offT, _p); P.push(_p[0], _p[1], e1); }
  P.push(x, z, e1); return true;
}
// For someone with nowhere to be: go on to the next junction and round a corner chosen at random.
// Needs w.ei (the street they are in) and w.toNode (the junction ahead).
export function wayOn(st, w) {
  const nav = st.nav, P = w.path, E = nav.edges[w.ei]; P.length = 0; let ni = wanderNext(nav, w.toNode, w.ei, st.rnd);
  if (ni < 0) { w.toNode = E.a === w.toNode ? E.b : E.a; ni = w.ei; const d = E.a === w.toNode ? -1 : 1; edgeXZ(nav, E, d > 0 ? E.len - 1.5 : 1.5, w.hand * laneOff(E, w.q, w.road) * d, _p); P.push(_p[0], _p[1], w.ei); return; }   // dead end: turn back
  const from = E.a === w.toNode ? E.b : E.a, F = nav.edges[ni], d = F.a === w.toNode ? 1 : -1;
  chain.length = 0; chain.push(w.ei, ni); laneCorners(nav, from, chain, w.hand, w.q, w.road, P);
  edgeXZ(nav, F, d > 0 ? F.len * 0.6 : F.len * 0.4, w.hand * laneOff(F, w.q, w.road) * d, _p); P.push(_p[0], _p[1], ni);
  w.toNode = d > 0 ? F.b : F.a; w.ei = ni;
}
