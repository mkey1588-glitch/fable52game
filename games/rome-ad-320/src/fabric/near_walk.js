// Street-level housing: the pavement in front of a building - sidewalk with its kerb stones and drains, steps
// up to doors and shops whose floor stands above the street, and on sloping ground a raised walk at floor
// level with flights of steps at its ends. Pure. Drawn in the facade frame of the edge (x along, +z out).
import { M } from '../core/mats.js';
import { bays, groundCell, courtEntrance, frontage } from './common.js';
import { TRAV, frontExtras } from './near_style.js';
import { terrace } from './near_terrace.js';

const PAVE = [[M.FLAG, 0xb9b0a0], [M.FLAG, 0xb9b0a0], [M.FLAG, 0xa9a294], [M.COCCIO, 0xb39a88], [M.SPICATUM, 0xad8a70]];
const KERB = [[M.TRAVERTINE, 0xc4b9a3], [M.TRAVERTINE, 0xb3aa9a], [M.TUFA, 0xa39a88]];
// Paving of the sidewalk of a lot: [material, tint] (also for anyone who lays stains or patches on it).
export const paveOf = (lot) => PAVE[(lot.seed >>> 5) % PAVE.length];
// Openings of a street front that people walk through: [[x0, x1], ...] along the edge.
function openingsOf(lot, k, len) {
  const out = [];
  if (lot.kind === 'insula' || lot.kind === 'workshop') {
    const B = bays(lot, k, len);
    for (let i = 0; i < B.n; i++) { const x0 = len - (i + 1) * B.w, shop = groundCell(B.u0 + i) === 'shop'; out.push([x0 + (shop ? 0.14 : 0.34) * B.w, x0 + (shop ? 0.86 : 0.66) * B.w]); }
  } else if (lot.kind === 'domus' || lot.kind === 'horreum') { const e = courtEntrance(lot); if (e.k === k) out.push([e.x0, e.x1]); }
  return out;
}
// The walking surface along edge k of a lot: where it is and how high.
//   { sw, tw (width of the raised walk or 0), N, xs[], P[] (pavement level at the stations), G[] (roadway there),
//     raised: null | { x0, x1, f0, f1 } (the level walk at floor height between x0 and x1; f0/f1: steps of the end flights),
//     level(x, z) -> height of the surface a person stands on at a point of the frame }
export function walkPlan(lot, k, len, heightAt) {
  const a = lot.poly[k], b = lot.poly[(k + 1) % lot.poly.length], hx = (a[0] - b[0]) / len, hz = (a[1] - b[1]) / len, base = lot.base;
  const sw = frontage(lot, k, len).sidewalk, mid = sw ? sw * 0.5 : 0.4, N = Math.max(1, Math.ceil(len / 3.2)), xs = [], P = [], G = [];
  const wy = (x, z) => heightAt(b[0] + hx * x - hz * z, b[1] + hz * x + hx * z);
  let rmax = 0;
  for (let i = 0; i <= N; i++) {
    const x = len * i / N, p = Math.min(base, wy(x, mid) + (sw ? 0.18 : 0)); xs.push(x); P.push(p); G.push(Math.min(p, wy(x, sw + 0.12)));
    if (base - p > rmax) rmax = base - p;
  }
  const at = (A, x) => { const f = Math.max(0, Math.min(N - 1e-6, x / len * N)), i = Math.floor(f); return A[i] + (A[i + 1] - A[i]) * (f - i); };
  const maxSteps = sw ? Math.floor((sw - 0.17) / 0.27) : 3, W = { lot, k, len, sw, tw: 0, N, xs, P, G, wy, at, rmax, maxSteps, raised: null };
  if (rmax > 0.21 * (maxSteps + 1)) {                                   // too high for steps on the pavement: a level walk at floor height
    const tw = sw || 1.0, r0 = base - P[0], r1 = base - P[N]; let n0 = r0 > 0.24 ? Math.ceil(r0 / 0.2) : 0, n1 = r1 > 0.24 ? Math.ceil(r1 / 0.2) : 0;
    if ((n0 + n1) * 0.3 > 0.7 * len) { if (r0 <= r1) n1 = 0; else n0 = 0; }
    const tr = Math.min(0.3, 0.7 * len / Math.max(1, n0 + n1));
    W.tw = tw; W.raised = { x0: n0 ? (n0 - 1) * tr : 0, x1: n1 ? len - (n1 - 1) * tr : len, n0, n1, tr, h0: n0 ? r0 / n0 : 0, h1: n1 ? r1 / n1 : 0 };
  }
  W.level = (x, z) => {
    const R = W.raised;
    if (R && z < W.tw) return x < R.x0 ? base - R.h0 * Math.ceil((R.x0 - x) / R.tr) : x > R.x1 ? base - R.h1 * Math.ceil((x - R.x1) / R.tr) : base;
    return z < sw ? at(P, x) : wy(x, z);
  };
  return W;
}
// Height of the walking surface in front of edge k, for anyone placing people or things there.
export function walkLevel(lot, k, heightAt) {
  const a = lot.poly[k], b = lot.poly[(k + 1) % lot.poly.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return walkPlan(lot, k, len, heightAt).level;
}

function strip(g, xs, za, ya, zb, yb, vert) {                         // quad strip between two lines of stations
  const i = g.nv, n = xs.length;
  for (let k = 0; k < n; k++) {
    if (vert) { g.v(xs[k], yb[k], zb, 0, 0, 1, xs[k], yb[k]); g.v(xs[k], ya[k], za, 0, 0, 1, xs[k], ya[k]); }
    else { g.v(xs[k], yb[k], zb, 0, 1, 0, xs[k], zb); g.v(xs[k], ya[k], za, 0, 1, 0, xs[k], za); }
  }
  for (let k = 0; k < n - 1; k++) { const p = i + k * 2; g.tri(p, p + 2, p + 3); g.tri(p, p + 3, p + 1); }
}
// Steps on the pavement up to an opening x0..x1 whose threshold is at `top`, from the level `low`.
export function steps(g, x0, x1, top, low, z0, n, run = 0.27) {
  const h = (top - low) / (n + 1);
  for (let j = 1; j <= n; j++) {
    const y = top - j * h, za = z0 + run * (j - 1), zb = z0 + run * j, xa = x0 - 0.12, xb = x1 + 0.12;
    const xs = [xa, xa + (xb - xa) * 0.3, xa + (xb - xa) * 0.7, xb], i = g.nv;      // tread, hollowed and polished where feet fall
    for (let k = 0; k < 4; k++) { const m = k === 1 || k === 2; g.hex(m ? 0xe2d8c4 : TRAV); g.v(xs[k], y - (m ? 0.015 : 0), zb, 0, 1, 0, xs[k], zb); g.hex(TRAV); g.v(xs[k], y, za, 0, 1, 0, xs[k], za); }
    for (let k = 0; k < 3; k++) { const p = i + k * 2; g.tri(p, p + 2, p + 3); g.tri(p, p + 3, p + 1); }
    g.quad([xa, y - h - 0.08, zb], [xb, y - h - 0.08, zb], [xb, y, zb], [xa, y, zb], xa, y);
    g.quad([xa, low - 0.1, za], [xa, low - 0.1, zb], [xa, y, zb], [xa, y, za]); g.quad([xb, low - 0.1, zb], [xb, low - 0.1, za], [xb, y, za], [xb, y, zb]);
  }
}

// Sidewalk, kerb and steps along a street front (frame of edge b -> a). openings: [[x0, x1], ...] or derived from the lot.
export function sidewalk(g, lot, a, b, len, cls, heightAt, openings) {
  const k = lot.poly.indexOf(a), W = walkPlan(lot, k, len, heightAt), { sw, xs, P, G } = W, base = lot.base, h = lot.seed >>> 5;
  const pave = PAVE[h % PAVE.length], kerb = KERB[(h >>> 3) % KERB.length], ops = openings || openingsOf(lot, k, len);
  if (W.raised) { terrace(g, W, pave, kerb); return W; }
  if (sw) {
    const lo = G.map((y) => y - 0.3);
    const X = lot.kind === 'insula' || lot.kind === 'workshop' ? frontExtras(lot, k, len) : null;      // dry under a balcony or pentice
    g.set(pave[0], pave[1]).ao(X && (X.balcony || X.pentice) ? 0.43 : 0.92); strip(g, xs, 0, P, sw - 0.3, P, false);
    g.set(kerb[0], kerb[1]).ao(0.95); strip(g, xs, sw - 0.3, P, sw, P, false); g.ao(0.8); strip(g, xs, sw, P, sw, lo, true);
    g.set(M.DARK, 0).ao(1);                                             // outlets of the drains under the pavement
    for (let x = 1.6 + (h % 7) * 0.5; x < len - 0.6; x += 7.5) { const y = W.at(P, x) - 0.2; g.quad([x, y, sw + 0.008], [x + 0.2, y, sw + 0.008], [x + 0.2, y + 0.11, sw + 0.008], [x, y + 0.11, sw + 0.008]); }
  }
  g.set(M.TRAVERTINE, TRAV).ao(0.95);
  for (const o of ops) {
    const xm = (o[0] + o[1]) / 2, rise = base - W.at(P, xm); if (rise < 0.3) continue;
    const n = Math.min(W.maxSteps, Math.ceil(rise / 0.21) - 1); if (n > 0) steps(g, o[0], o[1], base + 0.03, W.at(P, xm), 0.07, n);
  }
  return W;
}
