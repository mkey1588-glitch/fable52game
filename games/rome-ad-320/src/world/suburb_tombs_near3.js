// Roadside tombs at walking distance, part 3: temple tomb, rotunda, walled tomb garden - and the dispatcher. Pure.
import { M, C } from '../core/mats.js';
import { column, stairs } from '../monuments/kit.js';
import { cypress, broadleaf } from '../flora/trees.js';
import { lump } from './suburb_trees.js';
import { FD, tombParams } from './suburb_tombs.js';
import { epitaph, titulus, tombDoor, houseTomb, columbarium, cippi } from './suburb_tombs_near.js';
import { tumulus, tower, altar, exedra } from './suburb_tombs_near2.js';

const TC = 0xc98a5c;
// Pediment and tiled roof over the local rectangle, ridge along z.
function pediment(g, hw, z0, z1, y, rise, mat, hex) {
  const ov = 0.35; g.set(M.TILE, 0xf2e6da);
  g.quad([hw + ov, y - 0.1, z1 + ov], [hw + ov, y - 0.1, z0 - ov], [0, y + rise, z0 - ov], [0, y + rise, z1 + ov]);
  g.quad([-hw - ov, y - 0.1, z0 - ov], [-hw - ov, y - 0.1, z1 + ov], [0, y + rise, z1 + ov], [0, y + rise, z0 - ov]);
  g.set(mat, hex); g.tri3([-hw, y, z1], [hw, y, z1], [0, y + rise - 0.06, z1]); g.tri3([hw, y, z0], [-hw, y, z0], [0, y + rise - 0.06, z0]);
  g.set(M.TERRACOTTA, TC); for (const s of [-1, 1]) g.quad([s * (hw + ov), y - 0.22, z1 + ov + 0.01], [0, y + rise - 0.14, z1 + ov + 0.01], [0, y + rise, z1 + ov + 0.01], [s * (hw + ov), y - 0.1, z1 + ov + 0.01]);
}
// 4: temple tomb. Two-coloured brick on a podium with steps: yellow walls, red pilasters, terracotta mouldings.
export function templeTomb(g, it, p) {
  const r = p.r, hw = it.w / 2, hd = it.d / 2, pd = 1.5, h = it.w * 1.15, wall = p.two ? 0xfff0d0 : p.brick, red = 0xe6c8b8, [sm, sh] = p.stone;
  g.ao(1).set(sm, sh).box(-hw - 0.2, FD, -hd - 0.2, hw + 0.2, 0.3, hd + 0.6, 'y-'); g.box(-hw - 0.1, 0.3, -hd - 0.1, hw + 0.1, pd - 0.15, hd + 0.5, 'y-y+'); g.box(-hw - 0.2, pd - 0.15, -hd - 0.2, hw + 0.2, pd, hd + 0.6, 'y-');
  g.push().translate(0, 0, hd + 0.6 + 7 * 0.3).rotY(Math.PI / 2); stairs(g, Math.min(2.2, it.w * 0.5), 7, pd / 7, 0.3); g.pop();
  g.set(M.BRICK, wall).box(-hw, pd, -hd, hw, pd + h, hd, 'y-y+');
  g.set(M.BRICK, red); for (const x of [-hw, -hw * 0.36 - 0.2, hw * 0.36 - 0.2, hw - 0.4]) g.box(x, pd, hd, x + 0.4, pd + h - 0.5, hd + 0.08, 'z-');
  g.set(M.TERRACOTTA, TC).box(-hw - 0.05, pd + h - 0.5, hd, hw + 0.05, pd + h - 0.12, hd + 0.1, 'z-'); g.box(-hw - 0.12, pd + h - 0.12, -hd - 0.12, hw + 0.12, pd + h + 0.04, hd + 0.2, 'y-');
  g.box(-hw - 0.03, pd + h * 0.52, hd, hw + 0.03, pd + h * 0.52 + 0.14, hd + 0.09, 'z-');                         // string course between the storeys
  pediment(g, hw, -hd, hd, pd + h + 0.04, it.w * 0.24, M.BRICK, wall);
  tombDoor(g, 0, pd, hd, 1.1, 2.1, [M.BRONZE, C.bronze]); titulus(g, 0, pd + h * 0.5 - 0.1, hd + 0.01, hw * 0.62, 0.6, epitaph(r, it.w, it.d, 4));
  g.set(M.TERRACOTTA, TC).box(-0.5, pd + h * 0.62, hd, 0.5, pd + h * 0.62 + 1.1, hd + 0.07, 'z-'); g.set(M.DARK, 0).quad([-0.36, pd + h * 0.62 + 0.12, hd + 0.075], [0.36, pd + h * 0.62 + 0.12, hd + 0.075], [0.36, pd + h * 0.62 + 0.98, hd + 0.075], [-0.36, pd + h * 0.62 + 0.98, hd + 0.075]);
}
// 7: rotunda. Brick drum under a stepped dome, a columned porch towards the road: the fashion of the last two generations.
export function rotunda(g, it, p) {
  const r = p.r, R = it.w / 2 * 0.8, h = it.w * 0.62, zc = -it.d / 2 + R, hd = it.d / 2, pw = R * 0.6, pz = zc + R * 0.7, [sm, sh] = p.stone;
  g.ao(1).set(M.BRICK, 0xf6e6d6).lathe([[R + 0.15, FD], [R + 0.15, 0.5], [R, 0.6], [R, h - 0.25], [R + 0.12, h - 0.1], [R + 0.2, h + 0.3]], { segs: 20, cz: zc });
  g.set(M.CONCRETE, 0xcfc4b0); lump(g, 0, 0, zc, [[R + 0.2, h + 0.3], [R * 0.94, h + 0.3], [R * 0.94, h + 0.75], [R * 0.84, h + 0.75], [R * 0.84, h + 1.15], [R * 0.6, h + R * 0.5], [R * 0.3, h + R * 0.7], [0.05, h + R * 0.76]], 20, 1, 1);
  g.set(sm, sh).box(-pw - 0.1, FD, pz, pw + 0.1, 0.5, hd + 0.2, 'y-');
  for (let i = 0; i < 4; i++) column(g, -pw + 0.25 + i * (2 * pw - 0.5) / 3, 0.5, hd - 0.25, h * 0.72, 0.42, { order: 'tus', segs: 8, shaft: [M.PORPHYRY, C.granite], trim: [sm, sh] });
  g.set(sm, sh).box(-pw, 0.5 + h * 0.72, pz, pw, 0.5 + h * 0.72 + 0.4, hd, 'y-');
  pediment(g, pw, pz, hd, 0.9 + h * 0.72, pw * 0.42, sm, sh);
  g.push().translate(0, 0.5, pz + 0.02); tombDoor(g, 0, 0, 0, 1.2, 2.2, [M.BRONZE, C.bronze]); titulus(g, 0, h * 0.72 - 0.1, 0, pw * 1.1, 0.55, epitaph(r, it.w, it.d, 3)); g.pop();
}
// 9: tomb garden. A walled plot with its gate on the road: a shrine at the back, trees, a well, a seat under a pergola.
export function garden(g, it, p) {
  const r = p.r, hw = it.w / 2, hd = it.d / 2, h = 1.8, t = 0.35;
  g.ao(1).set(M.PLASTER, p.wash);
  g.box(-hw, FD, -hd, hw, h, -hd + t, 'y-'); g.box(-hw, FD, -hd + t, -hw + t, h, hd, 'y-'); g.box(hw - t, FD, -hd + t, hw, h, hd, 'y-');
  g.box(-hw + t, FD, hd - t, -0.7, h, hd, 'y-'); g.box(0.7, FD, hd - t, hw - t, h, hd, 'y-');
  g.set(M.TILE, 0xe8dccf); for (const [x0, z0, x1, z1] of [[-hw, -hd, hw, -hd + t], [-hw, -hd, -hw + t, hd], [hw - t, -hd, hw, hd], [-hw, hd - t, -0.7, hd], [0.7, hd - t, hw, hd]]) g.box(x0 - 0.06, h, z0 - 0.06, x1 + 0.06, h + 0.1, z1 + 0.06, 'y-');
  tombDoor(g, 0, 0, hd - t, 1.1, 1.7); titulus(g, -hw * 0.5, 1.55, hd + 0.01, Math.min(1.2, hw * 0.5), 0.5, epitaph(r, it.w, it.d, 3));
  g.push().translate(0, 0, -hd + 2.1); houseTomb(g, { w: 3.2, d: 3.0 }, { ...p, h: 2.9, gable: true }); g.pop();
  for (const s of [-1, 1]) { const x = s * (hw - 2.2), z = hd - 3 - r.f() * 2; if (r.chance(0.5)) cypress(g, x, 0, z, r.range(7, 11), r); else broadleaf(g, x, 0, z, r.range(5, 8), r, C.leafOlive); }
  g.set(M.TUFA, 0xb5a78c).lathe([[0.55, FD], [0.55, 0.7], [0.4, 0.7], [0.4, 0.1]], { segs: 10, cx: hw * 0.45, cz: 0.6 });                   // well
  g.set(M.WOOD, C.wood); const px = -hw + 1.0, pz0 = -0.6, pz1 = 2.4;                                                       // pergola over a bench
  for (const z of [pz0, pz1]) for (const x of [px, px + 2.0]) g.box(x - 0.06, FD, z - 0.06, x + 0.06, 2.2, z + 0.06, 'y-');
  for (const x of [px, px + 2.0]) g.box(x - 0.05, 2.2, pz0 - 0.3, x + 0.05, 2.3, pz1 + 0.3); g.set(M.FOLIAGE, 0x6f8f45).ao(0.8).box(px - 0.3, 2.3, pz0 - 0.2, px + 2.3, 2.5, pz1 + 0.2);
  g.ao(1).set(M.TRAVERTINE, C.travertine).box(px + 0.3, FD, pz0 + 0.4, px + 0.75, 0.45, pz1 - 0.4, 'y-');
}

const KIND = [houseTomb, tumulus, tower, altar, templeTomb, columbarium, exedra, rotunda, cippi, garden];
export function tombNear(g, it) { KIND[it.t](g, it, tombParams(it)); }
