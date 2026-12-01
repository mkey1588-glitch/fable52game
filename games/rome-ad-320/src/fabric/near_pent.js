// Street-level housing: the pentice (tiled lean-to over the shop fronts, on timber brackets or stone corbels)
// and the occasional outside stair of timber from the pavement up to a balcony. Pure.
// Frozen geometry: the pentice falls from base + 0.76 gH + 0.5 at the wall to base + 0.76 gH at its edge.
import { M } from '../core/mats.js';
import { sbox, bar, canyonAO } from './near_kit.js';
import { TRAV, dim } from './near_style.js';
import { corbel } from './near_balc.js';

export function pentice(g, E, X) {
  const S = E.S, len = E.len, py = X.y, d = X.d, cz = canyonAO(py), xa = 0.1, xb = len - 0.1;
  g.set(M.TILE, S.q > 0.6 ? 0xf0e4d8 : 0xdccfc2).ao(1);
  g.quad([xa, py, d], [xb, py, d], [xb, py + 0.5, 0.02], [xa, py + 0.5, 0.02], xa, 0);
  g.set(M.TERRACOTTA, 0xa9684a); g.aoV = 0.9 * cz * 127 | 0; g.quad([xa, py - 0.05, d], [xb, py - 0.05, d], [xb, py, d], [xa, py, d], xa, 0);   // edge of the lowest course
  g.set(M.WOOD, dim(S.wood, 0.85)); g.aoV = 0.62 * cz * 127 | 0;
  sbox(g, xa, py - 0.1, d - 0.16, xb, py - 0.015, d - 0.07, 61);        // plate under the eave, wall plate under the top
  sbox(g, xa, py + 0.36, 0, xb, py + 0.45, 0.07, 49);
  const n = Math.max(1, Math.round((len - 0.8) / 1.6)), stone = S.q > 0.62;
  for (let i = 0; i <= n; i++) {
    const x = 0.4 + (len - 0.8) * i / n;
    g.set(M.WOOD, dim(S.wood, 0.85)); g.aoV = 0.62 * cz * 127 | 0;
    sbox(g, x - 0.05, py - 0.19, 0, x + 0.05, py - 0.1, d - 0.07, 45);  // bracket arm
    bar(g, x, py + 0.38, 0.06, x, py - 0.06, d - 0.1, 0.07);            // rafter over it
    if (stone) { g.set(M.TRAVERTINE, TRAV); g.aoV = 0.8 * cz * 127 | 0; corbel(g, x, py - 0.19, 0.2, d * 0.5, 0.36, 0.12); }
    else bar(g, x, py - 0.85, 0.03, x, py - 0.19, d * 0.68, 0.075);     // strut down to the wall
  }
  g.ao(1);
}

// Open timber stair along the wall: X = { x0, x1, up } (up > 0: rising towards x1), from the level `low` at its foot
// to the balcony floor at `top`.
export function outsideStair(g, E, X, low, top) {
  const S = E.S, H = top - low, n = Math.max(6, Math.round(H / 0.215)), h = H / n, d = X.up, xf = d > 0 ? X.x0 : X.x1, run = (X.x1 - X.x0) / n;
  const z0 = 0.09, z1 = 0.85, cz = canyonAO(low + 1);
  g.set(M.WOOD, dim(S.wood, 0.9)); g.aoV = 0.75 * cz * 127 | 0;
  for (const z of [z0, z1]) bar(g, xf, low - 0.02, z, xf + d * run * n, top - 0.02 - h, z, 0.11);          // stringers
  g.set(M.WOOD, S.wood); g.aoV = 0.85 * cz * 127 | 0;
  for (let k = 1; k < n; k++) {
    const y = low + k * h, xa = xf + d * run * (k - 1), xb = xf + d * run * k, a = Math.min(xa, xb) - 0.02, b = Math.max(xa, xb) + 0.02;
    g.quad([a, y, z1 + 0.05], [b, y, z1 + 0.05], [b, y, z0 - 0.05], [a, y, z0 - 0.05], a, 0);
  }
  for (const t of [0.04, 0.5, 0.93]) { const x = xf + d * run * n * t, y = low + H * t; sbox(g, x - 0.035, y - 0.1, z1 - 0.01, x + 0.035, y + 0.92, z1 + 0.06, 15); }
  bar(g, xf + d * run * n * 0.04, low + H * 0.04 + 0.9, z1 + 0.025, xf + d * run * n * 0.93, low + H * 0.93 + 0.9, z1 + 0.025, 0.06);
  g.ao(1);
}
