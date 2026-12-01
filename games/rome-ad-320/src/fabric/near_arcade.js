// Street-level housing: the arcaded ground floor of some fronts on the wide streets (frontage().arcade > 0).
// The upper storeys keep the street line and stand on brick piers at the bay lines joined by arches; the
// ground-floor wall with its shops and doors stands `arcade` metres back (drawn by near_wall.js), under a
// ceiling of beams and boards, behind a paved walk at pavement level. Pure. Frame: z = 0 is the street line.
import { M } from '../core/mats.js';
import { sbox, archBand, canyonAO } from './near_kit.js';
import { TRAV, dim } from './near_style.js';
import { steps } from './near_walk.js';

const PT = 0.6, SEG = 8;                                 // pier depth, segments of an arch
// One arched bay x0..x1 of the wall plane z, from yb to yt: half piers ph wide, arch springing at hs.
function face(g, x0, x1, yb, yt, ph, hs, z, front, uo, vo) {
  const xl = x0 + ph, xr = x1 - ph, r = (xr - xl) / 2, cx = (xl + xr) / 2, nz = front ? 1 : -1, ao = g.aoV;
  const V = (x, y) => { g.aoV = Math.round(ao * canyonAO(y)); return g.v(x, y, z, 0, 0, nz, x + uo, y - vo); };
  const Q = (a, b, c, d) => { if (front) { g.tri(a, b, c); g.tri(a, c, d); } else { g.tri(a, c, b); g.tri(a, d, c); } };
  let i = V(x0, yb); V(xl, yb); V(xl, yt); V(x0, yt); Q(i, i + 1, i + 2, i + 3);
  i = V(xr, yb); V(x1, yb); V(x1, yt); V(xr, yt); Q(i, i + 1, i + 2, i + 3);
  i = g.nv;
  for (let k = 0; k <= SEG; k++) { const a = Math.PI - Math.PI * k / SEG, x = cx + r * Math.cos(a); V(x, hs + r * Math.sin(a)); V(x, yt); }
  for (let k = 0; k < SEG; k++) { const p = i + k * 2; Q(p, p + 2, p + 3, p + 1); }
  g.aoV = ao;
}

// E: edge context (near_wall.js); W: walkPlan of the front (near_walk.js). The ends of the walk are closed by the
// building's own side walls, or stay open where the next front is arcaded too.
export function arcade(g, E, W) {
  const { S, len, base, g1, w, B, uo, y0 } = E, arc = E.arcade, ph = Math.min(0.36, w * 0.13), [gm, gh] = S.ground;
  const r = (w - 2 * ph) / 2, hs = Math.min(g1 - 0.5 - r, base + 2.7), brick = gm === M.BRICK, fy = (x) => (W.raised ? base : Math.min(base, W.at(W.P, x)));
  for (let i = 0; i < B.n; i++) {
    const x0 = len - (i + 1) * w, x1 = len - i * w, xl = x0 + ph, xr = x1 - ph, f = Math.min(fy(x0), fy(x1)) - 0.25;
    g.set(gm, gh).ao(1); face(g, x0, x1, y0, g1, ph, hs, 0, true, uo, base);                      // towards the street
    g.set(gm, dim(gh, 0.92)).ao(0.6); face(g, x0, x1, f, g1 - 0.2, ph, hs, -PT, false, uo + 3, base);   // towards the walk
    // the piers' inner faces and the soffit of the arch
    g.aoV = 0.7 * canyonAO(base + 1.5) * 127 | 0;
    g.quad([xl, f, 0], [xl, f, -PT], [xl, hs, -PT], [xl, hs, 0], 0, f - base); g.quad([xr, f, -PT], [xr, f, 0], [xr, hs, 0], [xr, hs, -PT], 0, f - base);
    const j = g.nv, cx = (xl + xr) / 2;
    for (let k = 0; k <= SEG; k++) { const a = Math.PI - Math.PI * k / SEG, c = Math.cos(a), s = Math.sin(a); g.v(cx + r * c, hs + r * s, 0, -c, -s, 0, 0, a * r); g.v(cx + r * c, hs + r * s, -PT, -c, -s, 0, PT, a * r); }
    for (let k = 0; k < SEG; k++) { const p = j + k * 2; g.tri(p, p + 1, p + 3); g.tri(p, p + 3, p + 2); }
    g.set(M.BRICK, brick ? dim(gh, 0.9) : S.brick[1]).ao(1); archBand(g, xl, xr, hs, r, 0.3, 0.012, SEG);    // ring of tiles set on edge
    g.set(M.TRAVERTINE, TRAV); g.aoV = 0.9 * canyonAO(hs) * 127 | 0;                                          // impost blocks
    sbox(g, xl - ph * 0.9, hs - 0.16, -PT - 0.03, xl + 0.04, hs, 0.04, 61); sbox(g, xr - 0.04, hs - 0.16, -PT - 0.03, xr + ph * 0.9, hs, 0.04, 61);
  }
  // ---- the walk: paving at pavement level, steps up to the shops where their floor is higher ----
  g.set(M.FLAG, 0xb2a998).ao(0.62);
  const i0 = g.nv; for (const x of W.xs) { const y = fy(x); g.v(x, y, 0, 0, 1, 0, x, 0); g.v(x, y, -arc, 0, 1, 0, x, arc); }
  for (let k = 0; k < W.xs.length - 1; k++) { const p = i0 + k * 2; g.tri(p, p + 2, p + 3); g.tri(p, p + 3, p + 1); }
  g.set(M.TRAVERTINE, TRAV).ao(0.62);
  g.push().translate(0, 0, -arc);
  for (let i = 0; i < B.n; i++) {
    const x0 = len - (i + 1) * w, shop = E.shopAt(i), oa = x0 + (shop ? 0.14 : 0.34) * w, ob = x0 + (shop ? 0.86 : 0.66) * w, rise = base - fy((oa + ob) / 2);
    if (rise >= 0.3) steps(g, oa, ob, base + 0.03, fy((oa + ob) / 2), 0.07, Math.min(6, Math.ceil(rise / 0.21) - 1));
  }
  g.pop();
  // ---- ceiling: boards on beams that run from the piers to the wall ----
  const cy = g1 - 0.2;
  g.set(M.WOOD, dim(S.wood, 0.9)).ao(0.5); g.quad([0, cy, -arc], [len, cy, -arc], [len, cy, -PT], [0, cy, -PT], 0, 0);
  g.set(M.WOOD, dim(S.wood, 0.75)).ao(0.5);
  for (let i = 0; i <= B.n; i++) { const x = Math.min(len - 0.1, Math.max(0.1, len - i * w)); sbox(g, x - 0.1, cy - 0.22, -arc, x + 0.1, cy, -PT, 44); }
  g.ao(1);
}
