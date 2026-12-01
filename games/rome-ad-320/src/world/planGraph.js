// Planar street arrangement: intersect polylines, extract faces, split and inset polygons.
// Polygons here are arrays of vertices [x, z, attr] where attr describes the EDGE that starts
// at that vertex (street half-width, class). Pure module.
import { polyArea } from '../core/util.js';

const EPS = 1e-7;

// ---- arrangement -----------------------------------------------------------------
// segs: [{ a: [x,z], b: [x,z], attr }]. Returns { nodes: [[x,z]], edges: [{ u, v, attr }] }.
export function arrange(segs, snap = 3) {
  // 1. intersections: collect split parameters per segment
  const cuts = segs.map(() => [0, 1]);
  const bb = segs.map((s) => [Math.min(s.a[0], s.b[0]), Math.min(s.a[1], s.b[1]), Math.max(s.a[0], s.b[0]), Math.max(s.a[1], s.b[1])]);
  for (let i = 0; i < segs.length; i++) {
    const A = segs[i], bi = bb[i];
    for (let j = i + 1; j < segs.length; j++) {
      const bj = bb[j];
      if (bi[0] > bj[2] + snap || bj[0] > bi[2] + snap || bi[1] > bj[3] + snap || bj[1] > bi[3] + snap) continue;
      const B = segs[j];
      const rx = A.b[0] - A.a[0], rz = A.b[1] - A.a[1], sx = B.b[0] - B.a[0], sz = B.b[1] - B.a[1];
      const den = rx * sz - rz * sx, qx = B.a[0] - A.a[0], qz = B.a[1] - A.a[1];
      if (Math.abs(den) > 1e-9) {
        const t = (qx * sz - qz * sx) / den, u = (qx * rz - qz * rx) / den;
        const la = Math.hypot(rx, rz), lb = Math.hypot(sx, sz), ta = snap / la, tb = snap / lb;
        if (t > -ta && t < 1 + ta && u > -tb && u < 1 + tb) { cuts[i].push(Math.min(1, Math.max(0, t))); cuts[j].push(Math.min(1, Math.max(0, u))); }
      }
      // endpoints lying on the other segment (T junctions within the snap distance)
      for (const [P, S, k, list] of [[A.a, B, j, cuts[j]], [A.b, B, j, cuts[j]], [B.a, A, i, cuts[i]], [B.b, A, i, cuts[i]]]) {
        const dx = S.b[0] - S.a[0], dz = S.b[1] - S.a[1], l2 = dx * dx + dz * dz; if (l2 < 1e-9) continue;
        const t = ((P[0] - S.a[0]) * dx + (P[1] - S.a[1]) * dz) / l2; if (t <= 0 || t >= 1) continue;
        const px = S.a[0] + dx * t, pz = S.a[1] + dz * t;
        if (Math.hypot(P[0] - px, P[1] - pz) < snap) list.push(t);
      }
    }
  }
  // 2. nodes with snapping (grid hash), edges between consecutive cut points
  const nodes = [], grid = new Map(), cell = snap * 2;
  const nodeAt = (x, z) => {
    const gx = Math.floor(x / cell), gz = Math.floor(z / cell);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const arr = grid.get((gx + i) * 100003 + (gz + j)); if (!arr) continue;
      for (const id of arr) if (Math.hypot(nodes[id][0] - x, nodes[id][1] - z) < snap) return id;
    }
    const id = nodes.length; nodes.push([x, z]);
    const k = gx * 100003 + gz; let arr = grid.get(k); if (!arr) grid.set(k, arr = []); arr.push(id);
    return id;
  };
  // seed nodes at original endpoints first so they stay put
  for (const s of segs) { nodeAt(s.a[0], s.a[1]); nodeAt(s.b[0], s.b[1]); }
  const edges = [], seen = new Set();
  segs.forEach((s, i) => {
    const ts = cuts[i].sort((a, b) => a - b); let prev = -1;
    for (const t of ts) {
      const id = nodeAt(s.a[0] + (s.b[0] - s.a[0]) * t, s.a[1] + (s.b[1] - s.a[1]) * t);
      if (prev >= 0 && id !== prev) {
        const key = prev < id ? prev * 1000003 + id : id * 1000003 + prev;
        if (!seen.has(key)) { seen.add(key); edges.push({ u: prev, v: id, attr: s.attr }); }
      }
      prev = id;
    }
  });
  return { nodes, edges };
}

// Remove dangling chains (degree-1 nodes) repeatedly; returns the kept edges and the removed ones.
export function prune(nodes, edges) {
  const deg = new Int32Array(nodes.length), alive = edges.map(() => true);
  const inc = nodes.map(() => []);
  edges.forEach((e, i) => { deg[e.u]++; deg[e.v]++; inc[e.u].push(i); inc[e.v].push(i); });
  const stack = []; for (let i = 0; i < nodes.length; i++) if (deg[i] === 1) stack.push(i);
  while (stack.length) {
    const n = stack.pop(); if (deg[n] !== 1) continue;
    const ei = inc[n].find((k) => alive[k]); if (ei === undefined) continue;
    alive[ei] = false; const e = edges[ei], o = e.u === n ? e.v : e.u; deg[n]--; deg[o]--; if (deg[o] === 1) stack.push(o);
  }
  return { kept: edges.filter((e, i) => alive[i]), dangling: edges.filter((e, i) => !alive[i]) };
}

// Faces of a planar graph. Returns polygons as [[x, z, attr], ...] with positive area (bounded faces only).
export function faces(nodes, edges) {
  const out = nodes.map(() => []);                  // outgoing half-edges per node
  const H = [];                                      // half-edges: { u, v, attr, ang, twin, used }
  for (const e of edges) {
    const a = { u: e.u, v: e.v, attr: e.attr, used: false }, b = { u: e.v, v: e.u, attr: e.attr, used: false };
    a.twin = b; b.twin = a; H.push(a, b); out[e.u].push(a); out[e.v].push(b);
  }
  for (const h of H) h.ang = Math.atan2(nodes[h.v][1] - nodes[h.u][1], nodes[h.v][0] - nodes[h.u][0]);
  for (const o of out) { o.sort((p, q) => p.ang - q.ang); o.forEach((h, i) => { h.idx = i; }); }
  const polys = [];
  for (const start of H) {
    if (start.used) continue;
    const poly = []; let h = start, guard = 0;
    while (!h.used && guard++ < 100000) {
      h.used = true; poly.push([nodes[h.u][0], nodes[h.u][1], h.attr]);
      const o = out[h.v], t = h.twin;                // next: the half-edge just before the twin in angular order
      h = o[(t.idx + o.length - 1) % o.length];
    }
    if (poly.length >= 3) polys.push(poly);
  }
  // Bounded faces all come out with one orientation and outer faces with the other; the largest
  // face overall is the outer face of the main component, which tells us which sign to drop.
  let bigA = 0, outerSign = 1;
  for (const p of polys) { const a = polyArea(p); if (Math.abs(a) > bigA) { bigA = Math.abs(a); outerSign = Math.sign(a); } }
  const res = [];
  for (const p of polys) { const a = polyArea(p); if (Math.abs(a) < 1 || Math.sign(a) === outerSign) continue; res.push(a > 0 ? p : reversePoly(p)); }
  return res;
}
// Reverse vertex order, keeping each edge's attribute with its edge.
export function reversePoly(p) {
  const n = p.length, r = [];
  for (let i = n - 1; i >= 0; i--) r.push([p[i][0], p[i][1], p[(i + n - 1) % n][2]]);
  return r;
}

// ---- polygon tools -----------------------------------------------------------------
export function cleanPoly(p, tol = 0.05) {
  const r = [];
  for (let i = 0; i < p.length; i++) {
    const q = p[(i + 1) % p.length];
    if (Math.hypot(p[i][0] - q[0], p[i][1] - q[1]) > tol) r.push(p[i]);
  }
  // drop collinear vertices whose two edges share the same attribute
  const out = [];
  for (let i = 0; i < r.length; i++) {
    const a = r[(i + r.length - 1) % r.length], b = r[i], c = r[(i + 1) % r.length];
    const cr = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.hypot(c[0] - b[0], c[1] - b[1]);
    if (Math.abs(cr) < 1e-3 * l && a[2] === b[2]) continue;
    out.push(b);
  }
  return out.length >= 3 ? out : r;
}

// Oriented bounding box by trying every edge direction. Returns { cx, cz, ux, uz (long axis), L, S }.
export function obb(p) {
  let best = null;
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length]; let ux = b[0] - a[0], uz = b[1] - a[1]; const l = Math.hypot(ux, uz); if (l < 1e-6) continue; ux /= l; uz /= l;
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (const q of p) { const u = q[0] * ux + q[1] * uz, v = -q[0] * uz + q[1] * ux; if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v; }
    const area = (u1 - u0) * (v1 - v0);
    if (!best || area < best.area) best = { area, ux, uz, u0, u1, v0, v1 };
  }
  if (!best) return { cx: p[0][0], cz: p[0][1], ux: 1, uz: 0, L: 0, S: 0 };
  let { ux, uz, u0, u1, v0, v1 } = best; let L = u1 - u0, S = v1 - v0;
  const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2, cx = cu * ux - cv * uz, cz = cu * uz + cv * ux;
  if (S > L) { const t = ux; ux = -uz; uz = t; const s = L; L = S; S = s; }
  return { cx, cz, ux, uz, L, S };
}

// Split a simple polygon by the infinite line through (cx, cz) with direction (dx, dz).
// Edges created along the cut get cutAttr. Returns an array of polygons (one if the line misses).
export function splitPoly(P, cx, cz, dx, dz, cutAttr) {
  const n = P.length, s = new Array(n);
  for (let i = 0; i < n; i++) { let d = (P[i][0] - cx) * (-dz) + (P[i][1] - cz) * dx; if (Math.abs(d) < 1e-6) d = 1e-6; s[i] = d; }
  const nodes = [], isect = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n; nodes.push({ x: P[i][0], z: P[i][1], attr: P[i][2] });
    if (s[i] * s[j] < 0) {
      const t = s[i] / (s[i] - s[j]), x = P[i][0] + (P[j][0] - P[i][0]) * t, z = P[i][1] + (P[j][1] - P[i][1]) * t;
      const nd = { x, z, attr: P[i][2], cut: true, t: (x - cx) * dx + (z - cz) * dz }; nodes.push(nd); isect.push(nd);
    }
  }
  if (isect.length < 2 || isect.length % 2) return [P];
  const m = nodes.length; for (let i = 0; i < m; i++) { nodes[i].next = nodes[(i + 1) % m]; nodes[i].prev = nodes[(i + m - 1) % m]; }
  isect.sort((a, b) => a.t - b.t);
  const all = nodes.slice();
  for (let k = 0; k + 1 < isect.length; k += 2) {
    const A = isect[k], B = isect[k + 1];
    const A2 = { x: A.x, z: A.z, attr: A.attr }, B2 = { x: B.x, z: B.z, attr: cutAttr };
    const An = A.next, Bp = B.prev;
    // ring 1: ... -> A -> B -> B.next ...      ring 2: ... Bp -> B2 -> A2 -> An ...
    A.next = B; B.prev = A; A.attr2 = A.attr; A.attr = cutAttr;
    Bp.next = B2; B2.prev = Bp; B2.next = A2; A2.prev = B2; A2.next = An; An.prev = A2;
    all.push(A2, B2);
  }
  const res = [];
  for (const st of all) {
    if (st.done) continue;
    const poly = []; let c = st, guard = 0;
    while (!c.done && guard++ < 10000) { c.done = true; poly.push([c.x, c.z, c.attr]); c = c.next; }
    if (poly.length >= 3 && Math.abs(polyArea(poly)) > 0.5) res.push(poly);
  }
  return res.length ? res : [P];
}

// Inset a positive-area polygon by per-edge distances attr.w (or a uniform d when given). Returns null if it collapses.
export function insetPoly(P, d) {
  const n = P.length, out = [];
  const off = (i) => (d !== undefined ? d : (P[i][2] && P[i][2].w) || 0);
  for (let i = 0; i < n; i++) {
    const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n];
    let e0x = b[0] - a[0], e0z = b[1] - a[1], e1x = c[0] - b[0], e1z = c[1] - b[1];
    const l0 = Math.hypot(e0x, e0z) || 1, l1 = Math.hypot(e1x, e1z) || 1; e0x /= l0; e0z /= l0; e1x /= l1; e1z /= l1;
    // inward normal of a positive-area polygon is the left normal (-ez, ex)
    const n0x = -e0z, n0z = e0x, n1x = -e1z, n1z = e1x, w0 = off((i + n - 1) % n), w1 = off(i);
    const p0x = b[0] + n0x * w0, p0z = b[1] + n0z * w0, p1x = b[0] + n1x * w1, p1z = b[1] + n1z * w1;
    const den = e0x * e1z - e0z * e1x;
    if (Math.abs(den) < 0.05) { out.push([(p0x + p1x) / 2, (p0z + p1z) / 2, b[2]]); continue; }
    const t = ((p1x - p0x) * e1z - (p1z - p0z) * e1x) / den;
    let x = p0x + e0x * t, z = p0z + e0z * t;
    const lim = Math.max(w0, w1) * 4 + 1;                      // guard against spikes at sharp corners
    const dd = Math.hypot(x - b[0], z - b[1]); if (dd > lim) { x = b[0] + (x - b[0]) * lim / dd; z = b[1] + (z - b[1]) * lim / dd; }
    out.push([x, z, b[2]]);
  }
  const a0 = polyArea(P), a1 = polyArea(out);
  if (!(a1 > 0) || a1 > a0) return null;
  // reject if any edge flipped direction (collapse)
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const ox = P[j][0] - P[i][0], oz = P[j][1] - P[i][1], nx = out[j][0] - out[i][0], nz = out[j][1] - out[i][1];
    if (ox * nx + oz * nz < 0) return null;
  }
  return out;
}
