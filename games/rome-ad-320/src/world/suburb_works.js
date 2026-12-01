// The works of Constantine's basilica of St Peter as they may have stood in May 320 (far level). Pure.
// A choice, not a fact: the start of building is put anywhere between 319 and the mid 320s. Shown here are the
// first earthworks - what the standing evidence says had to come first: the foundation walls of nave and aisles
// rising from among the tombs of the street (their roofs taken off, their chambers packed with earth), the
// terrace filled from the hillside southwards, the transept end round the apostle's shrine finished to floor
// level first, the east end still trenches, spoil and standing tombs.
// Local frame: origin in the middle of the works on the old ground, +x east (the apse is at the west end).
import { M, C } from '../core/mats.js';
import { RNG } from '../core/util.js';
import { lump } from './suburb_trees.js';

const FRESH = 0xfff4e8, EARTH = 0xe2d6be;
export function worksFar(g, it, gy) {
  const r = new RNG(it.s), F = gy(0, -33) + 0.3, base = (x, z) => gy(x, z) - 2.5;
  g.ao(1);
  // six foundation walls east to west, lower towards the east where they have only been begun
  const zs = [-32, -21.5, -12, 12, 21.5, 32], top = [];
  for (let k = 0; k < 6; k++) { top.push([]); for (let i = 0; i < 5; i++) {
    const x = -30 + i * 20, drop = i < 1 ? 0 : i < 3 ? r.range(0, 1.3) : i < 4 ? r.range(1.5, 3.2) : r.range(3.4, 5.5), t = F - drop; top[k].push(t);
    if (t < gy(x + 10, zs[k]) + 0.5) continue;
    g.set(M.BRICK, FRESH).box(x, base(x + 10, zs[k]), zs[k] - 1.2, x + 20, t, zs[k] + 1.2, 'y-y+');
    g.set(M.CONCRETE, 0xd8ccb8).quad([x, t, zs[k] + 1.2], [x + 20, t, zs[k] + 1.2], [x + 20, t, zs[k] - 1.2], [x, t, zs[k] - 1.2]);
  } }
  // earth tipped between them, each bay at its own height; where it is still low the roofless tombs show
  for (let k = 0; k < 5; k++) for (let i = 0; i < 5; i++) {
    const x = -30 + i * 20, z0 = zs[k] + 1.2, z1 = zs[k + 1] - 1.2, gr = gy(x + 10, (z0 + z1) / 2), lv = Math.max(gr + 0.3, Math.min(top[k][i], top[k + 1][i]) - r.range(0.3, 2.4));
    g.set(M.EARTH, EARTH).quad([x, lv, z1], [x + 20, lv, z1], [x + 20, lv, z0], [x, lv, z0], x, -z1);
    const ge = gy(x + 24, (z0 + z1) / 2) + 0.05, gw = gy(x - 4, (z0 + z1) / 2) + 0.05;                       // the tip runs down to the old ground at both ends
    g.quad([x + 20, lv, z1], [x + 25.5, ge, z1], [x + 25.5, ge, z0], [x + 20, lv, z0]); g.quad([x, lv, z0], [x - 5.5, gw, z0], [x - 5.5, gw, z1], [x, lv, z1]);
    if (lv < gr + 2.2 && Math.abs((z0 + z1) / 2) < 14) for (let q = 0; q < 3; q++) { const tx = x + 1 + q * 6.3, tz = (z0 + z1) / 2 + (q % 2 ? 4.5 : -4.5); g.set(M.BRICK, 0xe6d2c2).walls([[tx, tz - 2.4], [tx + 5, tz - 2.4], [tx + 5, tz + 2.4], [tx, tz + 2.4]], gr - 1, gr + r.range(1.8, 3.1)); }
  }
  // transept and apse, finished to floor level: the terrace behind its retaining walls
  g.set(M.BRICK, FRESH).box(-50, base(-40, 44), -45, -30, F, 45, 'y-y+');
  g.set(M.EARTH, EARTH).quad([-50, F, 45], [-30, F, 45], [-30, F, -45], [-50, F, -45], -50, -45);
  g.set(M.BRICK, FRESH).lathe([[11, base(-60, 0)], [11, F + 1.6], [9, F + 1.6], [9, F]], { segs: 10, cx: -50, a0: Math.PI / 2, a1: Math.PI * 1.5 });
  g.set(M.EARTH, EARTH).disc(-50, F, 0, 0, 9, 10, true, Math.PI / 2, Math.PI * 1.5);
  // the shrine left standing on the chord of the apse: red wall, two-columned niche, a hoarding of planks round it
  g.set(M.PLASTER, 0xa8452e).box(-48.4, F, -2.2, -47.9, F + 2.7, 2.2, 'y-');
  g.set(M.TRAVERTINE, C.travertine).box(-47.9, F + 1.35, -0.9, -46.9, F + 1.5, 0.9); for (const z of [-0.75, 0.75]) g.box(-47.15, F, z - 0.1, -46.95, F + 1.35, z + 0.1, 'y-y+');
  g.set(M.WOOD, C.woodPale).walls([[-50.5, -4], [-44, -4], [-44, 4], [-50.5, 4]], F, F + 1.7);
  // shear-legs, lodges, heaps
  for (const [cx, cz] of [[-22, -6], [24, 17]]) { g.set(M.WOOD, C.wood); const y = F - 0.2;
    for (const s of [-1, 1]) g.tube([[cx, y, cz + s * 2.6], [cx + 2.2, y + 12.5, cz]], 0.16, 4); g.tube([[cx - 7, y, cz], [cx + 2.2, y + 12.5, cz]], 0.03, 3); }
  for (const [x, z, w] of [[8, -44, 10], [-24, -50, 7]]) { const y = gy(x, z); g.set(M.WOOD, C.woodPale).box(x, y - 1, z, x + w, y + 2.3, z + 3.6, 'y-y+'); g.set(M.TILE, 0xe8dccf).quad([x - 0.3, y + 2.2, z + 4], [x + w + 0.3, y + 2.2, z + 4], [x + w + 0.3, y + 3.1, z - 0.2], [x - 0.3, y + 3.1, z - 0.2]); }
  for (let i = 0; i < 6; i++) { const x = r.range(52, 76), z = r.range(-26, 30), s = r.range(3, 6.5); g.set(M.EARTH, 0xd2c4a8); lump(g, x, gy(x, z) - 0.3, z, [[s, 0], [s * 0.6, s * 0.4], [0.2, s * 0.55]], 7, 0.9, 1); }
  g.set(M.MARBLE, 0xf2efe6); lump(g, 18, gy(18, -40) - 0.2, -40, [[2.6, 0], [1.4, 1.1], [0.1, 1.5]], 7, 1, 1);        // slaked lime
  for (let i = 0; i < 7; i++) { const x = -8 + i * 4.6, z = -40.5, y = gy(x, z); g.set(M.BRICK, 0xf0d8c0).box(x, y - 0.5, z, x + 3.2, y + r.range(0.9, 1.9), z + 1.3, 'y-'); }
  for (let i = 0; i < 4; i++) { const x = 36 + i * 3.4, z = -42, y = gy(x, z); g.set(M.TUFA, 0xb5a78c).box(x, y - 0.5, z, x + 2.6, y + r.range(0.6, 1.5), z + 2, 'y-'); }
  // cart ramp up to the fill from the east
  g.set(M.EARTH, 0xd8cab0); const ry = gy(78, 40) + 0.15; g.quad([50, top[4][3] - 1, 44], [78, ry, 44], [78, ry, 36], [50, top[4][3] - 1, 36]);
}
