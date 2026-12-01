// Street-level housing: flat roofs as used terraces - a parapet with thickness and a coping, the head of the
// stair, a pergola, poles and a line for washing, storage jars, a dovecote; in deep plots a light well. Pure.
import { M } from '../core/mats.js';
import { RNG, pointInPoly, polyArea } from '../core/util.js';
import { obb } from '../world/planGraph.js';
import { offsetPoly, ringCap } from '../monuments/kit.js';
import { roof } from './common.js';
import { bar } from './near_kit.js';
import { dim } from './near_style.js';

const FLOOR = 0xcbb7a0, CLOTHS = [0xe6dcc3, 0xd8ccb2, 0x9a4a3a, 0xb9a070, 0x6f7f8a, 0xe9e1cf];
// Light well of a deep plot: [[x, z] x 4] in the order of the lot's corners, or null.
export function lightWell(lot) {
  const poly = lot.poly; if (poly.length !== 4 || lot.area < 150 || lot.storeys < 3 || ((lot.seed >>> 9) & 7) > 4) return null;
  const b = obb(poly); if (b.S < 9) return null;
  const hw = Math.min(1.9, b.L * 0.12), hd = Math.min(1.4, b.S * 0.1), ox = ((lot.seed >>> 4) % 7 - 3) * b.L * 0.03;
  let w = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(([u, v]) => [b.cx + b.ux * (u + ox) - b.uz * v, b.cz + b.uz * (u + ox) + b.ux * v]);
  if (polyArea(w) * polyArea(poly) < 0) w.reverse();
  let best = 0, bd = Infinity;                                          // start at the corner nearest to the lot's first corner
  for (let s = 0; s < 4; s++) { let d = 0; for (let i = 0; i < 4; i++) d += Math.hypot(w[(i + s) % 4][0] - poly[i][0], w[(i + s) % 4][1] - poly[i][1]); if (d < bd) { bd = d; best = s; } }
  return [0, 1, 2, 3].map((i) => w[(i + best) % 4]);
}

export function terraceRoof(g, lot, S, poly, y, data) {
  const r = new RNG(S.seed ^ 0x7e44a), well = lightWell(lot), wall = [S.wm, S.wh], py = y + 0.85;
  if (!well) roof(g, lot, poly, y, { gables: wall });
  else {                                                                // the same terrace and parapet as roof(), round the well
    const curb = offsetPoly(well, 0.2);
    g.set(M.TERRACOTTA, FLOOR).ao(1); ringCap(g, poly, curb, y, true);
    g.set(wall[0], wall[1]); g.walls(poly, y - 0.05, py);
    g.set(M.PLASTER, dim(S.wh, 0.8)).ao(0.5); g.walls(well, y - 7.5, y + 0.55, { inward: true });
    g.ao(0.9).walls(curb, y, y + 0.55);
    g.set(M.TERRACOTTA, 0xb47a55).ao(1); ringCap(g, offsetPoly(curb, 0.03), offsetPoly(well, -0.03), y + 0.55, true);
    g.set(M.DARK, 0); g.cap(well, y - 7.5, true);
  }
  if (lot.area < 45) return;                                            // too small a roof to fit out
  const inner = offsetPoly(poly, -0.24);                                // parapet: inner face and a coping of flat tiles
  g.set(wall[0], wall[1]).ao(0.85); g.walls(inner, y, py, { inward: true });
  g.set(M.TERRACOTTA, 0xb47a55).ao(1); ringCap(g, offsetPoly(poly, 0.03), offsetPoly(poly, -0.27), py, true);
  // ---- what people keep up here, laid out along the long axis of the roof ----
  const b = obb(poly), hx = b.L / 2 - 1.1, hz = b.S / 2 - 1.1; if (hx < 1 || hz < 1) return;
  const W = (lx, lz) => [b.cx + b.ux * lx - b.uz * lz, b.cz + b.uz * lx + b.ux * lz];
  const free = (lx, lz, rad) => { const p = W(lx, lz); return pointInPoly(p[0], p[1], inner) && !(well && Math.hypot(p[0] - (well[0][0] + well[2][0]) / 2, p[1] - (well[0][1] + well[2][1]) / 2) < rad + 2.6); };
  g.push().frame(b.cx, y, b.cz, b.ux, b.uz);
  const sx = r.sign(), sz = r.sign();
  if (free(sx * (hx - 0.4), sz * (hz - 0.6), 1.2)) {                    // head of the stair: a hut with a lean-to roof and a door
    const x0 = sx * (hx - 0.4) - 0.8, x1 = x0 + 1.6, z0 = sz * (hz - 0.6) - 1.0, z1 = z0 + 2.0;
    g.set(wall[0], dim(wall[1], 0.95)).ao(1); g.box(x0, 0, z0, x1, 1.95, z1, 'y-y+');
    g.set(M.TILE, 0xe6d8cc); g.quad([x0 - 0.12, 1.9, z1 + 0.15], [x1 + 0.12, 1.9, z1 + 0.15], [x1 + 0.12, 2.35, z0 - 0.1], [x0 - 0.12, 2.35, z0 - 0.1]);
    g.set(wall[0], dim(wall[1], 0.95)); g.quad([x1, 1.95, z0], [x0, 1.95, z0], [x0, 2.33, z0], [x1, 2.33, z0]);
    g.tri3([x0, 1.95, z0], [x0, 1.95, z1], [x0, 2.33, z0]); g.tri3([x1, 1.95, z1], [x1, 1.95, z0], [x1, 2.33, z0]);
    g.set(M.WOOD, S.wood).ao(0.8); const xd = sx < 0 ? x1 + 0.01 : x0 - 0.01;     // the door, on the side towards the middle of the roof
    g.quad([xd, 0.02, z0 + 0.55], [xd, 0.02, z0 + 1.35], [xd, 1.75, z0 + 1.35], [xd, 1.75, z0 + 0.55]);
  }
  if (r.f() < 0.45 && free(-sx * hx * 0.45, -sz * hz * 0.3, 1.8)) {     // pergola of poles
    const cx = -sx * hx * 0.45, cz = -sz * hz * 0.3, a = 1.5, c = 1.1, top = 2.15;
    g.set(M.WOOD, dim(S.wood, 0.9)).ao(0.9);
    for (const px of [-a, a]) for (const pz of [-c, c]) bar(g, cx + px, 0, cz + pz, cx + px, top, cz + pz, 0.09);
    for (const pz of [-c, c]) bar(g, cx - a - 0.25, top, cz + pz, cx + a + 0.25, top, cz + pz, 0.08);
    for (let i = 0; i < 6; i++) { const x = cx - a + i * a * 0.4; bar(g, x, top + 0.07, cz - c - 0.3, x, top + 0.07, cz + c + 0.3, 0.05); }
  }
  if (r.f() < 0.6 && free(sx * hx * 0.2, -sz * (hz - 0.3), 0.6) && free(-sx * hx * 0.75, -sz * (hz - 0.3), 0.6)) {   // washing on a line between two poles
    const xa = sx * hx * 0.2, xb = -sx * hx * 0.75, z = -sz * (hz - 0.3), lo = Math.min(xa, xb), hi = Math.max(xa, xb);
    g.set(M.WOOD, S.wood).ao(1); bar(g, lo, 0, z, lo, 1.95, z, 0.06); bar(g, hi, 0, z, hi, 1.95, z, 0.06);
    g.set(M.ROPE, 0x9a8460); bar(g, lo, 1.88, z, hi, 1.84, z, 0.015);
    for (let x = lo + 0.3; x < hi - 0.8; x += 0.75 + r.f() * 0.5) {
      const w = 0.45 + r.f() * 0.45, d = 0.6 + r.f() * 0.7, i = g.nv; g.set(M.CLOTH, r.pick(CLOTHS)).ao(1);
      g.flex(0); g.v(x, 1.86, z, 0, 0, 1, 0, d); g.v(x + w, 1.86, z, 0, 0, 1, w, d);
      g.flex(0.55); g.v(x + w, 1.86 - d, z, 0, 0, 1, w, 0); g.v(x, 1.86 - d, z, 0, 0, 1, 0, 0); g.flex(0);
      g.tri(i, i + 2, i + 1); g.tri(i, i + 3, i + 2);
    }
  }
  const nj = r.f() < 0.65 ? 1 + (r.f() * 3 | 0) : 0;                    // storage jars against the parapet
  for (let j = 0; j < nj; j++) {
    const lx = (r.f() - 0.5) * 2 * hx, lz = sz * (hz + 0.35 - r.f() * 0.2), k = 0.7 + r.f() * 0.5; if (!free(lx, lz, 0.4)) continue;
    g.set(M.TERRACOTTA, r.pick([0xb86f45, 0xa9684a, 0xc08a5a])).ao(0.95);
    g.lathe([[0.12 * k, 0], [0.3 * k, 0.28 * k], [0.27 * k, 0.55 * k], [0.15 * k, 0.7 * k], [0.19 * k, 0.75 * k]], { segs: 6, cx: lx, cz: lz });
  }
  if (r.f() < 0.22 && free(-sx * (hx - 0.2), sz * (hz - 0.2), 0.8)) {   // dovecote: a plastered turret with rows of holes
    const cx = -sx * (hx - 0.2), cz = sz * (hz - 0.2), h = 1.5, a = 0.5;
    g.set(M.PLASTER, 0xe2d9c4).ao(1); g.box(cx - a, 0, cz - a, cx + a, h, cz + a, 'y-y+');
    const C4 = [[-1, 1], [1, 1], [1, -1], [-1, -1]]; g.set(M.TILE, 0xe6d8cc);
    for (let q = 0; q < 4; q++) { const c0 = C4[q], c1 = C4[(q + 1) % 4]; g.tri3([cx + c0[0] * (a + 0.12), h - 0.03, cz + c0[1] * (a + 0.12)], [cx + c1[0] * (a + 0.12), h - 0.03, cz + c1[1] * (a + 0.12)], [cx, h + 0.42, cz]); }
    g.set(M.DARK, 0); for (const hy of [0.75, 1.1]) for (const o of [-0.22, 0.22]) g.quad([cx + o - 0.07, hy, cz - sz * (a + 0.01)], [cx + o + 0.07, hy, cz - sz * (a + 0.01)], [cx + o + 0.07, hy + 0.13, cz - sz * (a + 0.01)], [cx + o - 0.07, hy + 0.13, cz - sz * (a + 0.01)]);
    const p = W(cx, cz); data.fx.push({ k: 'perch', x: p[0], y: y + h + 0.45, z: p[1] });
  }
  g.pop(); g.ao(1);
}
