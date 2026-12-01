// Street-level housing: upper windows - head, sill, reveal, shutters, grille and the panel behind. Pure.
// The opening itself is frozen geometry (see facadeStyle in common.js); everything here is fitted round it.
import { M } from '../core/mats.js';
import { cellHash } from './common.js';
import { ring, rect, reveal, plug, sbox, bar, archBand, shade, canyonAO } from './near_kit.js';
import { TRAV, dim } from './near_style.js';

// One shutter leaf: a board door hung at (xa, za), its free edge at (xb, zb). Boards run upright.
export function leaf(g, xa, za, xb, zb, y0, y1, dark = 1) {
  const i = g.nv, ao = g.aoV, l = Math.hypot(xb - xa, zb - za) || 1; let nx = -(zb - za) / l, nz = (xb - xa) / l; if (nz < 0) { nx = -nx; nz = -nz; }
  g.v(xa, y0, za, nx, 0, nz, y0, xa); g.v(xa, y1, za, nx, 0, nz, y1, xa);
  g.aoV = Math.round(ao * dark); g.v(xb, y1, zb, nx, 0, nz, y1, xa + l); g.v(xb, y0, zb, nx, 0, nz, y0, xa + l); g.aoV = ao;
  if (xb >= xa) { g.tri(i, i + 3, i + 2); g.tri(i, i + 2, i + 1); } else { g.tri(i, i + 1, i + 2); g.tri(i, i + 2, i + 3); }
}
// Flat iron bars across an opening, set back d from the wall face: nv upright, nh across.
export function grille(g, x0, y0, x1, y1, d, nv, nh, wbar = 0.028) {
  for (let k = 1; k <= nv; k++) { const x = x0 + (x1 - x0) * k / (nv + 1); rect(g, x - wbar / 2, y0, x + wbar / 2, y1, -d); }
  for (let k = 1; k <= nh; k++) { const y = y0 + (y1 - y0) * k / (nh + 1); rect(g, x0, y - wbar / 2, x1, y + wbar / 2, -d + 0.006); }
}

// Dirt washed down the wall from a sill: darkest under its middle, fading into the wall on every side.
function stain(g, xa, xb, yt, yb, hex, uo, vo) {
  const i = g.nv, ao = g.aoV, xm = (xa + xb) / 2, ym = yt - (yt - yb) * 0.72, z = 0.008;
  const V = (x, y, h) => { g.hex(h); g.aoV = Math.round(ao * canyonAO(y)); g.v(x, y, z, 0, 0, 1, x + uo, y - vo); };
  V(xm, yt - 0.02, dim(hex, 0.58)); V(xa - 0.12, yt, hex); V(xa + 0.04, ym, hex); V(xm, yb, hex); V(xb - 0.04, ym, hex); V(xb + 0.12, yt, hex); g.aoV = ao;
  for (let k = 1; k < 5; k++) g.tri(i, i + k, i + k + 1);
}

// A small balcony of boards in front of one window, on three joists and two struts, with a rail.
function perch(g, E, xa, xb, y) {
  const S = E.S, d = 0.6, cz = canyonAO(y), zr = d - 0.04;
  g.set(M.WOOD, dim(S.wood, 0.85)); g.aoV = 0.65 * cz * 127 | 0;
  for (const x of [xa + 0.06, (xa + xb) / 2, xb - 0.06]) sbox(g, x - 0.05, y - 0.18, 0, x + 0.05, y - 0.04, d - 0.02, 45);
  for (const x of [xa + 0.06, xb - 0.06]) bar(g, x, y - 0.75, 0.03, x, y - 0.18, d * 0.7, 0.07);
  g.set(M.WOOD, S.wood); g.aoV = 0.9 * cz * 127 | 0;
  g.quad([xa, y, d], [xb, y, d], [xb, y, 0], [xa, y, 0], xa, 0); g.quad([xa, y - 0.05, d], [xb, y - 0.05, d], [xb, y + 0.01, d], [xa, y + 0.01, d], xa, 0);
  for (const x of [xa + 0.03, xb - 0.03]) { sbox(g, x - 0.03, y, zr - 0.03, x + 0.03, y + 0.9, zr + 0.03, 15); sbox(g, x - 0.025, y + 0.84, 0, x + 0.025, y + 0.9, zr - 0.03, 60); }
  sbox(g, xa, y + 0.84, zr - 0.035, xb, y + 0.9, zr + 0.035, 63); sbox(g, xa, y + 0.42, zr - 0.02, xb, y + 0.46, zr + 0.02, 63);
}

// Upper window of bay `bay` on storey s. E: edge context (see near_wall.js); c: upperCell(bay, s); [mat, hex]: wall here.
export function windowCell(g, plugs, E, x0, x1, ys, ye, bay, s, c, mat, hex) {
  const S = E.S, w = x1 - x0, sH = E.sH, uo = E.uo, vo = E.base;
  const hx0 = x0 + 0.35 * w, hx1 = x0 + 0.65 * w, hy0 = ys + 0.30 * sH, hy1 = ys + 0.74 * sH, ww = hx1 - hx0, ym = (hy0 + hy1) / 2;
  const h2 = cellHash(bay + 7, s + 31), brickHere = mat === M.BRICK;
  g.set(mat, hex).ao(1); ring(g, x0, ys, x1, ye, hx0, hy0, hx1, hy1, 0, uo, vo);
  reveal(g, hx0, hy0, hx1, hy1, 0.3, true, uo, vo);
  // head
  if (brickHere) { g.set(M.BRICK, dim(hex, 0.93)).ao(1); archBand(g, hx0, hx1, hy1, 0, 0.27, 0.012); }
  else if (S.head === 'lintel') { shade(g.set(M.WOOD, S.wood), 0.85, hy1); g.box(hx0 - 0.17, hy1 - 0.012, -0.05, hx1 + 0.17, hy1 + 0.14, 0.022, 'z-y+x-x+'); }
  else if (S.head === 'frame') {
    g.set(M.STUCCO, 0xe9e1cf).ao(1); ring(g, hx0 - 0.11, hy0, hx1 + 0.11, hy1 + 0.12, hx0, hy0, hx1, hy1, 0.016, uo, vo);
    shade(g, 1, hy1); sbox(g, hx0 - 0.17, hy1 + 0.12, 0, hx1 + 0.17, hy1 + 0.19, 0.075, 61);
  }
  // sill
  const sk = S.sill;
  shade(g.set(sk === 'stone' ? M.TRAVERTINE : sk === 'tile' ? M.TERRACOTTA : M.WOOD, sk === 'stone' ? TRAV : sk === 'tile' ? 0x9a6c56 : S.wood), 1, hy0, 0.5);
  if (sk === 'stone') sbox(g, hx0 - 0.09, hy0 - 0.075, 0, hx1 + 0.09, hy0, 0.085, 61); else sbox(g, hx0 - 0.05, hy0 - 0.045, 0, hx1 + 0.05, hy0, 0.06, 61);
  if (!brickHere && cellHash(bay + 13, s + 71) < S.stain) { g.set(mat, hex).ao(1); stain(g, hx0, hx1, hy0 - 0.08, ys + 0.03, hex, uo, vo); }
  // shutters and what is behind
  const [sm, sh] = S.shutter, a0 = 0.92 * canyonAO(ym);
  g.set(sm, sh); g.aoV = a0 * 127 | 0;
  if (c.shut) {
    if (h2 < 0.22) {                                                   // one leaf pushed open a hand's breadth or more
      const left = h2 < 0.11, ang = 0.35 + h2 * 5, dx = Math.cos(ang) * ww / 2, dz = Math.sin(ang) * ww / 2;
      if (left) { leaf(g, hx0, -0.1, hx0 + dx, -0.1 + dz, hy0, hy1); leaf(g, hx1, -0.1, hx0 + ww / 2, -0.1, hy0, hy1, 0.6); }
      else { leaf(g, hx0, -0.1, hx0 + ww / 2, -0.1, hy0, hy1, 0.6); leaf(g, hx1, -0.1, hx1 - dx, -0.1 + dz, hy0, hy1); }
      plugs.set(M.ROOM, 0xffb066).ao(0.6); plug(plugs, hx0, hy0, hx1, hy1, -0.3);
    } else { leaf(g, hx0, -0.1, hx0 + ww / 2, -0.1, hy0, hy1, 0.55); leaf(g, hx1, -0.1, hx0 + ww / 2, -0.1, hy0, hy1, 0.55); }
  } else {
    plugs.set(M.ROOM, 0xffb066).ao(0.6); plug(plugs, hx0, hy0, hx1, hy1, -0.3);
    if (c.h < 0.5) { leaf(g, hx0, 0.03, hx0 - ww / 2, 0.03, hy0, hy1); leaf(g, hx1, 0.03, hx1 + ww / 2, 0.03, hy0, hy1); }   // folded back against the wall
    else if (h2 < 0.45) {                                              // standing out from the wall
      const ang = 1.75 + h2 * 1.6, dx = Math.cos(ang) * ww / 2, dz = Math.sin(ang) * ww / 2;
      leaf(g, hx0, 0.02, hx0 + dx, 0.02 + dz, hy0, hy1); if (h2 > 0.12) leaf(g, hx1, 0.02, hx1 - dx, 0.02 + dz, hy0, hy1);
    }
    if (s >= E.perchFrom && cellHash(bay + 17, s + 83) < S.perch) perch(g, E, hx0 - 0.32, hx1 + 0.32, ys + 0.02);
    if (s === 1 && cellHash(bay + 3, 57) < S.grille) { shade(g.set(M.IRON, 0x3c3a38), 0.45, ym); grille(g, hx0, hy0, hx1, hy1, 0.09, ww > 0.86 ? 3 : 2, 3); }
  }
  g.ao(1);
}
