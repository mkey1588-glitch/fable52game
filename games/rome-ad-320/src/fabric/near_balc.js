// Street-level housing: balconies (maeniana) over the street - of timber on joists and struts with a railing,
// some roofed, or of masonry on travertine corbels with a parapet. Pure. Frozen geometry: slab top at g1 + 0.02,
// 0.95 deep, rail or parapet 0.95 high, from x 0.25 to len - 0.25 (see facadeStyle in common.js).
import { M } from '../core/mats.js';
import { sbox, bar, shade, canyonAO } from './near_kit.js';
import { TRAV, dim } from './near_style.js';

// Thin flat lath in the plane z between two points (lattice rails), w wide.
function lath(g, xa, ya, xb, yb, z, w) {
  const l = Math.hypot(xb - xa, yb - ya) || 1, px = -(yb - ya) / l * w / 2, py = (xb - xa) / l * w / 2, i = g.nv;
  g.v(xa - px, ya - py, z, 0, 0, 1, 0, 0); g.v(xb - px, yb - py, z, 0, 0, 1, l, 0); g.v(xb + px, yb + py, z, 0, 0, 1, l, w); g.v(xa + px, ya + py, z, 0, 0, 1, 0, w);
  g.tri(i, i + 1, i + 2); g.tri(i, i + 2, i + 3);
}
// Stone console carrying a balcony: w wide, d deep, h0 high at the wall and h1 at its nose, top at y.
export function corbel(g, x, y, w, d, h0, h1) {
  const xa = x - w / 2, xb = x + w / 2;
  g.quad([xa, y - h0, 0], [xa, y - h1, d], [xa, y, d], [xa, y, 0]); g.quad([xb, y - h1, d], [xb, y - h0, 0], [xb, y, 0], [xb, y, d]);
  g.quad([xb, y - h0, 0], [xb, y - h1, d], [xa, y - h1, d], [xa, y - h0, 0]); g.quad([xa, y - h1, d], [xb, y - h1, d], [xb, y, d], [xa, y, d]);
}

function timber(g, E, X) {
  const S = E.S, { x0, x1, y, d } = X, L = x1 - x0, wood = S.wood, cz = canyonAO(y);
  const n = Math.max(2, Math.round(L / 0.85)), sp = (L - 0.12) / n, hole = X.hole;      // hole: where an outside stair comes up through the floor
  const dx0 = hole && hole[0] <= x0 + 0.01 ? hole[1] : x0, dx1 = hole && hole[1] >= x1 - 0.01 ? hole[0] : x1;
  g.set(M.WOOD, dim(wood, 0.85)); g.aoV = 0.6 * cz * 127 | 0;
  for (let i = 0; i <= n; i++) {                                        // joists run out of the wall; a strut under every third
    const x = x0 + 0.06 + i * sp; if (hole && x > hole[0] - 0.05 && x < hole[1] + 0.05) continue;
    sbox(g, x - 0.055, y - 0.2, 0, x + 0.055, y - 0.04, d - 0.03, 45);
    if (X.struts && (i % 3 === 0 || i === n)) bar(g, x, y - 0.95, 0.03, x, y - 0.2, d * 0.74, 0.085);
  }
  g.set(M.WOOD, wood); g.aoV = 0.9 * cz * 127 | 0;                       // boards, seen from above and from below
  g.quad([dx0, y, d], [dx1, y, d], [dx1, y, 0], [dx0, y, 0], dx0, 0); if (hole) g.quad([hole[0], y, d], [hole[1], y, d], [hole[1], y, 0.89], [hole[0], y, 0.89], hole[0], 0);
  g.quad([x0, y - 0.06, d], [x1, y - 0.06, d], [x1, y + 0.012, d], [x0, y + 0.012, d], x0, 0);
  const np = Math.max(2, Math.round(L / 1.25)), ps = (L - 0.07) / np, ry = y + 0.95, top = X.roofed ? y + 2.22 : ry, zr = d - 0.05;
  for (let i = 0; i <= np; i++) { const x = x0 + 0.035 + i * ps, tall = X.roofed && (i % 2 === 0 || i === np); sbox(g, x - 0.035, y, zr - 0.035, x + 0.035, tall ? top : ry, zr + 0.035, 15); }
  sbox(g, x0, ry - 0.07, zr - 0.045, x1, ry, zr + 0.045, 63);            // hand rail and the two end rails
  for (const xe of [x0 + 0.035, x1 - 0.035]) sbox(g, xe - 0.03, ry - 0.07, 0, xe + 0.03, ry, zr - 0.04, 60);
  g.aoV = 0.8 * cz * 127 | 0;
  if (X.lattice) for (let i = 0; i < np; i++) { const xa = x0 + 0.07 + i * ps, xb = xa + ps - 0.07; lath(g, xa, y + 0.05, xb, ry - 0.08, zr, 0.04); lath(g, xa, ry - 0.08, xb, y + 0.05, zr + 0.012, 0.04); }
  else { sbox(g, x0, y + 0.42, zr - 0.02, x1, y + 0.47, zr + 0.02, 49); for (let i = 0; i < np * 3; i++) { if (i % 3 === 0) continue; const x = x0 + 0.035 + i * ps / 3; lath(g, x, y + 0.02, x, ry - 0.07, zr, 0.03); } }
  for (const xe of [x0 + 0.035, x1 - 0.035]) sbox(g, xe - 0.02, y + 0.42, 0, xe + 0.02, y + 0.47, zr - 0.03, 60);
  if (X.roofed) {                                                       // lean-to of tiles on a plate carried by the tall posts
    const yw = Math.min(y + 2.72, E.g1 + E.sH - 0.12), ze = d + 0.22, ye = top + 0.04 - (ze - zr) * (yw - top) / zr;
    g.set(M.WOOD, dim(wood, 0.85)); g.aoV = 0.7 * cz * 127 | 0; sbox(g, x0 - 0.1, top - 0.1, zr - 0.05, x1 + 0.1, top, zr + 0.05, 61);
    for (let i = 0; i <= np; i += 2) { const x = x0 + 0.035 + Math.min(i, np) * ps; bar(g, x, yw - 0.07, 0.02, x, ye - 0.03, ze - 0.04, 0.07); }
    g.set(M.TILE, 0xe4d6c8).ao(1); g.quad([x0 - 0.15, ye, ze], [x1 + 0.15, ye, ze], [x1 + 0.15, yw, 0.02], [x0 - 0.15, yw, 0.02], x0, 0);
    g.set(M.TERRACOTTA, 0xa9684a).ao(0.9); g.quad([x0 - 0.15, ye - 0.05, ze], [x1 + 0.15, ye - 0.05, ze], [x1 + 0.15, ye, ze], [x0 - 0.15, ye, ze], x0, 0);
  }
}

function masonry(g, E, X) {
  const S = E.S, { x0, x1, y, d } = X, L = x1 - x0, t = 0.16, py = y + 0.95, n = Math.max(2, Math.round(L / 1.35)), [pm, ph] = [S.wm, S.wh];
  shade(g.set(M.TRAVERTINE, TRAV), 0.75, y); for (let i = 0; i <= n; i++) corbel(g, x0 + 0.16 + (L - 0.32) * i / n, y - 0.12, 0.22, d * 0.86, 0.42, 0.14);
  shade(g.set(M.CONCRETE, 0xb9aa98), 0.6, y); g.quad([x0, y - 0.12, 0], [x1, y - 0.12, 0], [x1, y - 0.12, d], [x0, y - 0.12, d], x0, 0);   // soffit
  shade(g.set(M.COCCIO, 0xb39078), 0.9, y, 0.8); g.quad([x0 + t, y, d - t], [x1 - t, y, d - t], [x1 - t, y, 0], [x0 + t, y, 0], x0, 0);    // floor
  shade(g.set(pm, ph), 1, y);                                           // parapet: outer faces, inner faces, coping
  g.quad([x0, y - 0.12, d], [x1, y - 0.12, d], [x1, py, d], [x0, py, d], x0, y - E.base); g.quad([x1 - t, y, d - t], [x0 + t, y, d - t], [x0 + t, py, d - t], [x1 - t, py, d - t], 0, 0.5);
  g.quad([x0, y - 0.12, 0], [x0, y - 0.12, d], [x0, py, d], [x0, py, 0], 0, 0.5); g.quad([x1, y - 0.12, d], [x1, y - 0.12, 0], [x1, py, 0], [x1, py, d], 0, 0.5);
  g.quad([x0 + t, y, d - t], [x0 + t, y, 0], [x0 + t, py, 0], [x0 + t, py, d - t], 0, 0.5); g.quad([x1 - t, y, 0], [x1 - t, y, d - t], [x1 - t, py, d - t], [x1 - t, py, 0], 0, 0.5);
  shade(g.set(M.TERRACOTTA, 0xb47a55), 1, py, 0.8);                     // coping of flat tiles
  g.quad([x0 - 0.02, py, d + 0.03], [x1 + 0.02, py, d + 0.03], [x1 + 0.02, py, d - t - 0.03], [x0 - 0.02, py, d - t - 0.03], x0, 0);
  g.quad([x0 - 0.02, py, d - t - 0.03], [x0 + t + 0.03, py, d - t - 0.03], [x0 + t + 0.03, py, 0], [x0 - 0.02, py, 0]); g.quad([x1 - t - 0.03, py, d - t - 0.03], [x1 + 0.02, py, d - t - 0.03], [x1 + 0.02, py, 0], [x1 - t - 0.03, py, 0]);
}

export function balcony(g, E, X) { if (X.timber) timber(g, E, X); else masonry(g, E, X); g.ao(1); }
