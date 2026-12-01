// Street-level housing: the roof as built. roofPlan() describes the roof that roof() in common.js draws (the same
// arithmetic, so the two never disagree): which edge is an eave, a gable or the top of a lean-to, where the eave
// lines, ridge, hips and verges run. The dressing fitted to it is in near_roof2.js. Pure.
// World coordinates; points are [x, y, z].

// -> { kind: 'flat' | 'gable' | 'hip' | 'shed' | 'plane', role[k]: 'flat' | 'eave' | 'gable' | 'high' | 'rake' | 'plane',
//      eaves: [{ k, p, q, a, b }]  eave line p -> q over the wall line a -> b (edge k, from poly[k] to poly[k+1]),
//      ridge: [A, B] | null, lines: [[low, high], ...] hips or verges, slopes: [[p0, p1, p2, p3], ...] (p0 -> p1 along
//      the eave, p0 -> p3 up the slope), topY }
export function roofPlan(lot, poly, y, ov) {
  const n = poly.length, kind = lot.roof, role = new Array(n).fill('plane'), P = (i, yy) => [poly[i][0], yy, poly[i][1]];
  if (kind === 'flat') return { kind, role: role.fill('flat'), eaves: [], ridge: null, lines: [], slopes: [], topY: y + 0.85 };
  if (!(n === 4 && (kind === 'gable' || kind === 'hip' || kind === 'shed'))) return { kind: 'plane', role, eaves: [], ridge: null, lines: [], slopes: [], topY: y };
  const L = (i) => Math.hypot(poly[(i + 1) % 4][0] - poly[i][0], poly[(i + 1) % 4][1] - poly[i][1]);
  const s = L(0) + L(2) >= L(1) + L(3) ? 0 : 1, a = s, b = (s + 1) % 4, c = (s + 2) % 4, d = (s + 3) % 4;
  const short = (L(b) + L(d)) / 2, long = (L(a) + L(c)) / 2, pitch = 0.30 + ((lot.seed >>> 11) % 100) / 100 * 0.14, rise = short * 0.5 * pitch;
  if (kind === 'shed') {
    const r2 = short * pitch * 0.55, hi = (lot.edge && lot.edge[a] >= 0) || !(lot.edge && lot.edge[c] >= 0) ? [c, d] : [a, b], lo = hi[0] === c ? [a, b] : [c, d];
    const H0 = P(hi[0], y + r2), H1 = P(hi[1], y + r2), L0 = P(lo[0], y), L1 = P(lo[1], y);
    if (ov) for (const [Lp, Hp] of [[L0, H1], [L1, H0]]) { const k = ov / short; Lp[0] += (Lp[0] - Hp[0]) * k; Lp[2] += (Lp[2] - Hp[2]) * k; Lp[1] -= r2 * k; }
    role[lo[0]] = 'eave'; role[hi[0]] = 'high'; role[lo[1]] = 'rake'; role[hi[1]] = 'rake';
    return { kind, role, eaves: [{ k: lo[0], p: L0, q: L1, a: P(lo[0], y), b: P(lo[1], y) }], ridge: [H0, H1], lines: [[L1, H0], [L0, H1]], slopes: [[L1, L0, H1, H0]], topY: y + r2, pitch };
  }
  const mid = (i, j) => [(poly[i][0] + poly[j][0]) / 2, (poly[i][1] + poly[j][1]) / 2];
  let m1 = mid(b, c), m3 = mid(d, a);
  if (kind === 'hip') {
    const k = Math.min(0.5, (short * 0.5) / Math.max(long, 1e-3));
    const q1 = [m1[0] + (m3[0] - m1[0]) * k, m1[1] + (m3[1] - m1[1]) * k], q3 = [m3[0] + (m1[0] - m3[0]) * k, m3[1] + (m1[1] - m3[1]) * k];
    m1 = q1; m3 = q3;
  }
  const R1 = [m1[0], y + rise, m1[1]], R3 = [m3[0], y + rise, m3[1]];
  const eave = (i, toward) => { const p = P(i, y); if (ov) { const k = ov / (short * 0.5); p[0] += (p[0] - toward[0]) * k; p[2] += (p[2] - toward[2]) * k; p[1] -= rise * k; } return p; };
  const Ea = eave(a, R3), Eb = eave(b, R1), Ec = eave(c, R1), Ed = eave(d, R3), hip = kind === 'hip';
  role[a] = role[c] = 'eave'; role[b] = role[d] = hip ? 'eave' : 'gable';
  const eaves = [{ k: a, p: Ea, q: Eb, a: P(a, y), b: P(b, y) }, { k: c, p: Ec, q: Ed, a: P(c, y), b: P(d, y) }];
  if (hip) eaves.push({ k: b, p: Eb, q: Ec, a: P(b, y), b: P(c, y) }, { k: d, p: Ed, q: Ea, a: P(d, y), b: P(a, y) });
  return { kind, role, eaves, ridge: [R1, R3], lines: [[Eb, R1], [Ec, R1], [Ed, R3], [Ea, R3]], slopes: [[Eb, Ea, R3, R1], [Ed, Ec, R1, R3]], topY: y + rise, pitch };
}

// Line of cover tiles (imbrices) along a ridge, hip or verge from A to B: a low half-round, w wide.
export function capLine(g, A, B, w = 0.11, hgt = 0.06) {
  let dx = B[0] - A[0], dz = B[2] - A[2]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
  const hx = -dz, hz = dx, i = g.nv, len = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
  const row = [[-w, -0.012, -0.8, 0.6], [-w * 0.45, hgt, -0.35, 1], [w * 0.45, hgt, 0.35, 1], [w, -0.012, 0.8, 0.6]];
  for (const [o, up, nh, nu] of row) for (const [Q, u] of [[A, 0], [B, len]]) g.v(Q[0] + hx * o, Q[1] + up, Q[2] + hz * o, hx * nh, nu, hz * nh, u, o * 2);
  for (let j = 0; j < 3; j++) { const p = i + j * 2; g.tri(p, p + 2, p + 3); g.tri(p, p + 3, p + 1); }
}
