// Stone bridge: spandrel faces with arch rings, soffits, piers with cutwaters and flood arches.
import { M, C } from '../core/mats.js';

const PEP = 0xb3ab94, TRV = 0xd6ccb2, WETC = 0x77745c, BED = -5, PIER_TOP = 3.2;
const archY = (a, x) => a.cy + Math.sqrt(Math.max(0, a.R * a.R - (x - a.xc) * (x - a.xc)));
const floodY = (p, x) => p.flood.sp + Math.sqrt(Math.max(0, p.flood.w * p.flood.w / 4 - (x - p.x) * (x - p.x)));
const uniq = (xs) => { xs.sort((a, b) => a - b); return xs.filter((x, i) => i === 0 || x - xs[i - 1] > 1e-5); };
function archPts(a, ys, segs, dr = 0) {                       // points along the arch at radius R + dr, left to right
  const t0 = Math.asin(Math.min(1, (ys - a.cy) / a.R)), out = [];
  for (let k = 0; k <= segs; k++) { const t = Math.PI - t0 - (Math.PI - 2 * t0) * k / segs; out.push([a.xc + (a.R + dr) * Math.cos(t), a.cy + (a.R + dr) * Math.sin(t)]); }
  return out;
}
// One spandrel face in the plane z, facing dir (+1 = +z).
function face(g, L, z, dir, segs) {
  const { half, rampL, Y, arches, piers, ys } = L, xs = L.xs.slice();
  for (const a of arches) for (const p of archPts(a, ys, segs)) xs.push(p[0]);
  for (const p of piers) if (p.flood) { const r = p.flood.w / 2; for (let k = 0; k <= 6; k++) xs.push(p.x - r * Math.cos(Math.PI * k / 6)); }
  const X = uniq(xs);
  const Q = (xa, xb, a0, b0, a1, b1, mat, hex) => {
    if (a1 - a0 < 1e-4 && b1 - b0 < 1e-4) return;
    g.set(mat, hex);
    if (dir > 0) g.quad([xa, a0, z], [xb, b0, z], [xb, b1, z], [xa, a1, z], xa, a0); else g.quad([xb, b0, z], [xa, a0, z], [xa, a1, z], [xb, b1, z], -xb, b0);
  };
  const solid = (xa, xb, lo, hi) => {                           // masonry from lo to the roadway, banded: wet, travertine pier, peperino
    const ta = Y(xa), tb = Y(xb), top = hi === undefined ? [ta, tb] : [hi, hi];
    const cuts = [lo, 0.6, PIER_TOP].filter((c) => c >= lo && c < Math.min(top[0], top[1]) - 1e-3);
    for (let i = 0; i < cuts.length; i++) {
      const y0 = cuts[i], last = i === cuts.length - 1, y1a = last ? top[0] : cuts[i + 1], y1b = last ? top[1] : cuts[i + 1];
      if (y0 < 0.6) Q(xa, xb, y0, y0, y1a, y1b, M.TRAVERTINE, WETC); else if (y0 < PIER_TOP) Q(xa, xb, y0, y0, y1a, y1b, M.TRAVERTINE, TRV); else Q(xa, xb, y0, y0, y1a, y1b, M.TUFA, PEP);
    }
  };
  for (let i = 0; i < X.length - 1; i++) {
    const xa = X[i], xb = X[i + 1], xm = (xa + xb) / 2;
    if (Math.abs(xm) > half) { solid(xa, xb, -4); continue; }
    const a = arches.find((q) => xm > q.x0 && xm < q.x1);
    if (a) { Q(xa, xb, archY(a, xa), archY(a, xb), Y(xa), Y(xb), M.TUFA, PEP); continue; }
    const p = piers.find((q) => Math.abs(xm - q.x) < q.tp / 2);
    if (p && p.flood && Math.abs(xm - p.x) < p.flood.w / 2) { solid(xa, xb, BED, p.flood.sill); Q(xa, xb, floodY(p, xa), floodY(p, xb), Y(xa), Y(xb), M.TUFA, PEP); } else solid(xa, xb, BED);
  }
}
export function structure(g, L, segs, detail) {
  const { W, arches, piers, ys, Y } = L, hw = W / 2;
  g.ao(1); face(g, L, hw, 1, segs); face(g, L, -hw, -1, segs);
  for (const a of arches) {
    const P = archPts(a, ys, segs), O = archPts(a, ys, segs, 0.85);
    g.set(M.TRAVERTINE, 0xcfc5ab).ao(0.6);                      // soffit
    for (let k = 0; k < segs; k++) g.quad([P[k][0], P[k][1], hw], [P[k][0], P[k][1], -hw], [P[k + 1][0], P[k + 1][1], -hw], [P[k + 1][0], P[k + 1][1], hw], 0, k * 2.1);
    g.set(M.TRAVERTINE, WETC);                                  // pier sides below the springing
    g.quad([a.x0, BED, hw], [a.x0, BED, -hw], [a.x0, ys, -hw], [a.x0, ys, hw], -hw, BED); g.quad([a.x1, BED, -hw], [a.x1, BED, hw], [a.x1, ys, hw], [a.x1, ys, -hw], -hw, BED);
    if (detail) {                                               // springer courses; travertine voussoir rings, proud of the spandrels
      g.set(M.TRAVERTINE, TRV).ao(0.8); g.box(a.x0 - 0.02, ys - 0.25, -hw - 0.02, a.x0 + 0.14, ys + 0.12, hw + 0.02); g.box(a.x1 - 0.14, ys - 0.25, -hw - 0.02, a.x1 + 0.02, ys + 0.12, hw + 0.02);
      g.set(M.TRAVERTINE, TRV).ao(1);
      for (let k = 0; k < segs; k++) {
        const top = Math.min(O[k][1], Y(O[k][0]) - 0.05), top1 = Math.min(O[k + 1][1], Y(O[k + 1][0]) - 0.05);
        g.quad([P[k][0], P[k][1], hw + 0.06], [P[k + 1][0], P[k + 1][1], hw + 0.06], [O[k + 1][0], top1, hw + 0.06], [O[k][0], top, hw + 0.06], k * 1.48, 0.05);
        g.quad([P[k + 1][0], P[k + 1][1], -hw - 0.06], [P[k][0], P[k][1], -hw - 0.06], [O[k][0], top, -hw - 0.06], [O[k + 1][0], top1, -hw - 0.06], k * 1.48, 0.05);
      }
    }
  }
  for (const p of piers) {
    const x = p.x, t = p.tp / 2, ycw = 2.5;
    // upstream cutwater: pointed prism with a sloped cap
    const A = [x - t, -hw], B = [x + t, -hw], T = [x, -hw - 1.9];
    for (const [y0, y1, hex] of [[BED, 0.6, WETC], [0.6, ycw, TRV]]) {
      g.set(M.TRAVERTINE, hex).ao(1);
      g.quad([T[0], y0, T[1]], [A[0], y0, A[1]], [A[0], y1, A[1]], [T[0], y1, T[1]], 0, y0); g.quad([B[0], y0, B[1]], [T[0], y0, T[1]], [T[0], y1, T[1]], [B[0], y1, B[1]], 3, y0);
    }
    g.set(M.TRAVERTINE, TRV); g.tri3([A[0], ycw, A[1]], [x, ycw + 1.3, -hw], [T[0], ycw, T[1]]); g.tri3([T[0], ycw, T[1]], [x, ycw + 1.3, -hw], [B[0], ycw, B[1]]);
    // downstream buttress
    const poly = [[x + t, hw], [x + t * 0.5, hw + 1.2], [x - t * 0.5, hw + 1.2], [x - t, hw]];
    g.set(M.TRAVERTINE, WETC); g.walls(poly, BED, 0.6, { open: true }); g.set(M.TRAVERTINE, TRV); g.walls(poly, 0.6, ycw, { open: true }); g.cap(poly, ycw, true);
    if (detail) {                                               // pilaster and pedestal on the parapet over each pier
      const yr = Y(x), pi = hw - 0.45;
      g.set(M.TRAVERTINE, TRV).ao(1);
      for (const sg of [-1, 1]) { g.box(x - 0.55, yr - 0.3, sg > 0 ? hw : -hw - 0.13, x + 0.55, yr + 1.05, sg > 0 ? hw + 0.13 : -hw, sg > 0 ? 'z-' : 'z+'); g.box(x - 0.68, yr + 1.05, sg > 0 ? pi - 0.08 : -hw - 0.2, x + 0.68, yr + 1.24, sg > 0 ? hw + 0.2 : -pi + 0.08); g.box(x - 0.5, yr + 1.24, sg > 0 ? pi + 0.02 : -hw - 0.08, x + 0.5, yr + 1.4, sg > 0 ? hw + 0.08 : -pi - 0.02); }
    }
    if (p.flood) {                                              // flood arch through the pier
      const r = p.flood.w / 2, { sill, sp } = p.flood;
      g.set(M.TRAVERTINE, 0xc5bba2).ao(0.6);
      g.quad([x - r, sill, hw], [x + r, sill, hw], [x + r, sill, -hw], [x - r, sill, -hw]);
      g.quad([x - r, sill, hw], [x - r, sill, -hw], [x - r, sp, -hw], [x - r, sp, hw]); g.quad([x + r, sill, -hw], [x + r, sill, hw], [x + r, sp, hw], [x + r, sp, -hw]);
      for (let k = 0; k < 6; k++) {
        const a0 = Math.PI - Math.PI * k / 6, a1 = Math.PI - Math.PI * (k + 1) / 6, p0 = [x + r * Math.cos(a0), sp + r * Math.sin(a0)], p1 = [x + r * Math.cos(a1), sp + r * Math.sin(a1)];
        g.quad([p0[0], p0[1], hw], [p0[0], p0[1], -hw], [p1[0], p1[1], -hw], [p1[0], p1[1], hw]);
        if (detail) {
          const q0 = [x + (r + 0.4) * Math.cos(a0), sp + (r + 0.4) * Math.sin(a0)], q1 = [x + (r + 0.4) * Math.cos(a1), sp + (r + 0.4) * Math.sin(a1)];
          g.set(M.TRAVERTINE, TRV).ao(1);
          g.quad([p0[0], p0[1], hw + 0.05], [p1[0], p1[1], hw + 0.05], [q1[0], q1[1], hw + 0.05], [q0[0], q0[1], hw + 0.05]); g.quad([p1[0], p1[1], -hw - 0.05], [p0[0], p0[1], -hw - 0.05], [q0[0], q0[1], -hw - 0.05], [q1[0], q1[1], -hw - 0.05]);
          g.set(M.TRAVERTINE, 0xc5bba2).ao(0.6);
        }
      }
    }
  }
  g.ao(1);
}

// Roadway, footways, parapets, string course, ramp ends.
function deckWorks(g, L, far) {
  const { W, xs, Y, half, rampL } = L, hw = W / 2, pi = hw - 0.45, sw = Math.min(0.9, W * 0.13), ci = pi - sw, PH = 1.05;
  const Qs = (s, a, b, c, d, u0, v0) => { if (s > 0) g.quad(a, b, c, d, u0, v0); else g.quad([b[0], b[1], -b[2]], [a[0], a[1], -a[2]], [d[0], d[1], -d[2]], [c[0], c[1], -c[2]], u0, v0); };
  g.ao(1);
  for (let i = 0; i < xs.length - 1; i++) {
    const xa = xs[i], xb = xs[i + 1], ya = Y(xa), yb = Y(xb);
    if (far) { g.set(M.BASALT, 0xd8d0c0); g.quad([xa, ya, pi], [xb, yb, pi], [xb, yb, -pi], [xa, ya, -pi], xa, -pi); }
    else { g.set(M.BASALT, 0xd8d0c0); g.quad([xa, ya, ci], [xb, yb, ci], [xb, yb, -ci], [xa, ya, -ci], xa, -ci); }
    for (const s of [1, -1]) {
      if (!far) {
        g.set(M.FLAG, 0xd2c8ae); Qs(s, [xa, ya + 0.2, pi], [xb, yb + 0.2, pi], [xb, yb + 0.2, ci], [xa, ya + 0.2, ci], xa, 0);            // raised footway
        g.set(M.TRAVERTINE, 0xc5bba2); Qs(s, [xb, yb, ci], [xa, ya, ci], [xa, ya + 0.2, ci], [xb, yb + 0.2, ci], -xb, 0);                  // kerb
        g.set(M.TRAVERTINE, TRV);                                                                                                         // string course
        Qs(s, [xa, ya - 0.28, hw + 0.16], [xb, yb - 0.28, hw + 0.16], [xb, yb + 0.04, hw + 0.16], [xa, ya + 0.04, hw + 0.16], xa, 0);
        Qs(s, [xa, ya + 0.04, hw + 0.16], [xb, yb + 0.04, hw + 0.16], [xb, yb + 0.04, hw], [xa, ya + 0.04, hw], xa, 0);
        Qs(s, [xa, ya - 0.28, hw], [xb, yb - 0.28, hw], [xb, yb - 0.28, hw + 0.16], [xa, ya - 0.28, hw + 0.16], xa, 0);
      }
      g.set(M.TRAVERTINE, TRV);                                                                                                           // parapet: outer, coping, inner
      Qs(s, [xa, ya, hw], [xb, yb, hw], [xb, yb + PH, hw], [xa, ya + PH, hw], xa, ya);
      Qs(s, [xa, ya + PH, hw + 0.03], [xb, yb + PH, hw + 0.03], [xb, yb + PH, pi - 0.03], [xa, ya + PH, pi - 0.03], xa, 0);
      const fy = far ? 0 : 0.2;
      Qs(s, [xb, yb + fy, pi], [xa, ya + fy, pi], [xa, ya + PH, pi], [xb, yb + PH, pi], -xb, yb);
    }
  }
  for (const sg of [-1, 1]) {                                    // ends of the ramps and of the parapets
    const x = sg * (half + rampL), y = Y(x);
    g.set(M.TUFA, PEP);
    if (sg > 0) g.quad([x, -4, hw], [x, -4, -hw], [x, y, -hw], [x, y, hw]); else g.quad([x, -4, -hw], [x, -4, hw], [x, y, hw], [x, y, -hw]);
    g.set(M.TRAVERTINE, TRV);
    for (const s of [1, -1]) {
      const z0 = s > 0 ? pi : -hw, z1 = s > 0 ? hw : -pi;
      if (sg > 0) g.quad([x, y, z1], [x, y, z0], [x, y + PH, z0], [x, y + PH, z1]); else g.quad([x, y, z0], [x, y, z1], [x, y + PH, z1], [x, y + PH, z0]);
    }
  }
}
export function bridgeStone(g, L) { structure(g, L, 14, true); deckWorks(g, L, false); }
export function bridgeStoneFar(g, L) { structure(g, L, 5, false); deckWorks(g, L, true); }
