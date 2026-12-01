// Country buildings, far level: villas, farms, roadside inns, shrines, brick kilns. Pure.
// Local frame as for the tombs: origin in the middle of the plot on the ground, +z = the way it faces, +x along its
// front, y up; w = frontage, d = depth. gy(x, z) = terrain height at a local point relative to the origin.
// The ground of yards and gardens is not built: it is painted into the ground cover (plots in suburb_build.js).
import { M, C } from '../core/mats.js';
import { RNG } from '../core/util.js';
import { lump } from './suburb_trees.js';

const WASH = [0xe6dcc6, 0xdcc9a0, 0xd3b072, 0xd9b9a0], FD = -1.8;
let NEAR = false;                 // set while a building is drawn for walking distance: shuttered windows in the walls
// Openings along one wall of a house: the wall runs from a to b at the fixed coordinate c (along x, or along z).
function windows(g, a, b, c, h, alongX, sign) {
  const n = Math.max(1, Math.round((b - a) / 3.4)), e = c + sign * 0.03;
  for (const y of h > 5 ? [1.5, 4.3] : [1.5]) for (let i = 0; i < n; i++) {
    const m = a + (b - a) * (i + 0.5) / n, lo = m - 0.36 * sign * (alongX ? 1 : -1), hi = m + 0.36 * sign * (alongX ? 1 : -1);
    g.set(i % 3 === 1 ? M.WOOD : M.DARK, i % 3 === 1 ? 0x5a4634 : 0);
    if (alongX) g.quad([lo, y, e], [hi, y, e], [hi, y + 0.95, e], [lo, y + 0.95, e]); else g.quad([e, y, lo], [e, y, hi], [e, y + 0.95, hi], [e, y + 0.95, lo]);
  }
}
// Box with a gabled roof; ridge along x (or along z with turn). Returns the ridge height.
function house(g, x0, z0, x1, z1, h, wash, turn, pitch = 0.34) {
  g.set(M.PLASTER, wash).box(x0, FD, z0, x1, h, z1, 'y-y+');
  if (NEAR) { if (turn) { windows(g, z0, z1, x1, h, false, 1); windows(g, z0, z1, x0, h, false, -1); } else { windows(g, x0, x1, z1, h, true, 1); windows(g, x0, x1, z0, h, true, -1); } }
  g.set(M.TILE, 0xf0e4d8);
  const ov = 0.4;
  if (!turn) { const zc = (z0 + z1) / 2, rise = (z1 - z0) / 2 * pitch;
    g.quad([x0 - ov, h - ov * pitch, z1 + ov], [x1 + ov, h - ov * pitch, z1 + ov], [x1 + ov, h + rise, zc], [x0 - ov, h + rise, zc]);
    g.quad([x1 + ov, h - ov * pitch, z0 - ov], [x0 - ov, h - ov * pitch, z0 - ov], [x0 - ov, h + rise, zc], [x1 + ov, h + rise, zc]);
    g.set(M.PLASTER, wash); g.tri3([x1, h, z1], [x1, h, z0], [x1, h + rise, zc]); g.tri3([x0, h, z0], [x0, h, z1], [x0, h + rise, zc]); return h + rise; }
  const xc = (x0 + x1) / 2, rise = (x1 - x0) / 2 * pitch;
  g.quad([x1 + ov, h - ov * pitch, z1 + ov], [x1 + ov, h - ov * pitch, z0 - ov], [xc, h + rise, z0 - ov], [xc, h + rise, z1 + ov]);
  g.quad([x0 - ov, h - ov * pitch, z0 - ov], [x0 - ov, h - ov * pitch, z1 + ov], [xc, h + rise, z1 + ov], [xc, h + rise, z0 - ov]);
  g.set(M.PLASTER, wash); g.tri3([x0, h, z1], [x1, h, z1], [xc, h + rise, z1]); g.tri3([x1, h, z0], [x0, h, z0], [xc, h + rise, z0]); return h + rise;
}
const gate = (g, w, h, z) => { g.set(M.DARK, 0); g.quad([-w / 2, 0.05, z], [w / 2, 0.05, z], [w / 2, h, z], [-w / 2, h, z]); };

export function ruralFar(g, it, gy) {
  const r = new RNG(it.s), w = it.w, d = it.d, hw = w / 2, hd = d / 2, wash = r.pick(WASH), k = it.k;
  g.ao(1);
  if (k === 'villa') {                                              // front range with a portico and a tower, wings round a garden court
    house(g, -hw, hd - 8, hw, hd, 6.4, wash, false);
    house(g, -hw, -hd, -hw + 7.5, hd - 8, 4.2, wash, true); house(g, hw - 7.5, -hd, hw, hd - 8, 4.2, wash, true);
    g.set(M.PLASTER, wash).box(-hw + 7.5, FD, -hd, hw - 7.5, 3.0, -hd + 0.5, 'y-');
    g.set(M.TILE, 0xf0e4d8).quad([-hw + 5, 2.9, hd + 3.2], [hw - 5, 2.9, hd + 3.2], [hw - 5, 3.7, hd], [-hw + 5, 3.7, hd]);     // portico roof
    g.set(M.MARBLE, C.marble); for (let x = -hw + 5.4; x <= hw - 5.3; x += (w - 10.8) / 6) g.box(x - 0.2, FD, hd + 2.8, x + 0.2, 2.9, hd + 3.2, 'y-y+');
    const tx = r.sign() * (hw - 2.8); g.set(M.PLASTER, wash).box(tx - 2.8, 6, hd - 5.6, tx + 2.8, 11.5, hd, 'y-y+');
    g.set(M.TILE, 0xf0e4d8); for (let i = 0; i < 4; i++) { const p = [[tx - 3.1, hd - 5.9], [tx + 3.1, hd - 5.9], [tx + 3.1, hd + 0.3], [tx - 3.1, hd + 0.3]], a = p[i], b = p[(i + 1) % 4]; g.tri3([b[0], 11.4, b[1]], [a[0], 11.4, a[1]], [tx, 13, hd - 2.8]); }
    g.set(M.CONCRETE, 0xcfc4b0); lump(g, -tx * 0.9, 4.2, -hd + 4, [[3.2, 0], [2.6, 1.5], [1.2, 2.5], [0.05, 2.8]], 8, 1, 1);          // dome of the bath suite
  } else if (k === 'farm') {                                        // house and byre in an L round a yard; threshing floor, rick
    house(g, -hw, -hd, hw, -hd + d * 0.46, r.range(3.3, 5.4), wash, false);
    house(g, -hw, -hd + d * 0.46, -hw + w * 0.36, hd, 2.9, r.pick(WASH), true, 0.3);
    const fx = hw * 0.35, fz = hd + 3; g.set(M.FLAG, 0xd8ccb0).disc(fx, gy(fx, fz) + 0.16, fz, 0, 4.6, 12, true);
    g.set(M.STRAW, C.straw); lump(g, hw - 2.5, gy(hw - 2.5, hd - 2), hd - 2, [[2.3, -0.3], [2.5, 1.6], [1.4, 3.3], [0.05, 4.2]], 7, 0.8);
  } else if (k === 'inn') {                                         // two storeys on the road, stables round a court behind
    house(g, -hw, hd - 6.5, hw, hd, 6.2, wash, false); gate(g, 3.0, 3.2, hd + 0.04);
    house(g, -hw, -hd, -hw + 5, hd - 6.5, 3.1, wash, true, 0.3); house(g, hw - 5, -hd, hw, hd - 6.5, 3.1, wash, true, 0.3);
    g.set(M.PLASTER, wash).box(-hw + 5, FD, -hd, hw - 5, 2.6, -hd + 0.45, 'y-');
  } else if (k === 'shrine') {                                      // aedicula on a podium with its altar before it
    g.set(M.TRAVERTINE, C.travertine).box(-hw, FD, -hd, hw, 0.9, hd, 'y-');
    house(g, -hw + 0.3, -hd + 0.3, hw - 0.3, hd - 0.9, 3.2, 0xe9e1cf, true, 0.42); gate(g, 1.0, 1.0, hd - 0.86); g.push().translate(0, 0.9, 0); gate(g, 1.1, 2.0, hd - 0.88); g.pop();
    g.set(M.TRAVERTINE, C.travertine).box(-0.5, FD, hd + 1.2, 0.5, 1.0, hd + 2.0, 'y-');
  } else {                                                          // brickworks: kilns, a drying shed over the stacks, clay pit, fuel
    for (const kx of [-hw + 5, -hw + 13]) { g.set(M.BRICK, 0xe8d4c4); lump(g, kx, 0, -hd + 5, [[2.9, FD], [2.9, 2.6], [2.2, 3.9], [0.7, 4.6]], 9, 1, 1); g.set(M.ASH, 0x4a4744).disc(kx, 4.6, -hd + 5, 0, 0.7, 9, true); g.push().translate(kx, 0, -hd + 5); gate(g, 1.0, 1.2, 2.95); g.pop(); }
    const sx0 = -hw + 20, sx1 = hw - 1, sz0 = -hd + 2, sz1 = -hd + 9;
    g.set(M.BRICK, 0xf0d8c0).box(sx0 + 0.6, FD, sz0 + 0.8, sx1 - 0.6, 1.2, sz1 - 0.8, 'y-');
    g.set(M.TILE, 0xe8dccf); const zc = (sz0 + sz1) / 2; g.quad([sx0, 2.5, sz1], [sx1, 2.5, sz1], [sx1, 3.7, zc], [sx0, 3.7, zc]); g.quad([sx1, 2.5, sz0], [sx0, 2.5, sz0], [sx0, 3.7, zc], [sx1, 3.7, zc]);
    g.set(M.WOOD, C.wood); for (const px of [sx0 + 0.2, (sx0 + sx1) / 2, sx1 - 0.2]) for (const pz of [sz0 + 0.2, sz1 - 0.2]) g.box(px - 0.12, FD, pz - 0.12, px + 0.12, 2.5, pz + 0.12, 'y-y+');
    g.set(M.WATER, 0x7a7460).disc(hw - 9, gy(hw - 9, hd - 8) + 0.05, hd - 8, 0, 6.5, 12, true);
    g.set(M.WOOD, C.woodDark).box(-hw + 2, FD, hd - 6, -hw + 9, 1.5, hd - 3.5, 'y-');
  }
}
// The same buildings as seen from the road: with their windows and shutters.
export function ruralNear(g, it, gy) { NEAR = true; try { ruralFar(g, it, gy); } finally { NEAR = false; } }
