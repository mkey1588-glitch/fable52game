// Roadside tombs, far level: true massing, materials and roof shapes, nothing under two metres. Pure.
// Local frame of a tomb: origin in the middle of its plot on the ground, +z towards the road it faces, +x along
// the road, y up. w = frontage, d = depth. Foundations go down 1.6 m for sloping ground.
// What is built (all types attested round Rome; the mix and the places are invented):
//   0 house tomb of brick with a gabled or barrel roof and a travertine door frame (Isola Sacra, Vatican necropolis)
//   1 tumulus: ashlar drum under a planted mound (Lucilius Paetus, Casal Rotondo)      2 tower tomb on a square base
//   3 altar tomb on steps      4 temple tomb of two-coloured brick on a podium (Annia Regilla, Sepolcro Barberini)
//   5 columbarium      6 exedra with a bench      7 domed rotunda with a porch (recent in 320)
//   8 cippi and low chest tombs      9 walled tomb garden with an aedicula
import { M, C } from '../core/mats.js';
import { RNG } from '../core/util.js';
import { lump } from './suburb_trees.js';

export const BRICK = [0xf0e4d6, 0xfff0d0, 0xe6d2c2, 0xf6e2c4], WASH = [0xd9cdb4, 0xcf9f52, 0xa8452e, 0xe9e1cf];
export const STONE = [[M.TRAVERTINE, C.travertine], [M.MARBLE, C.marble], [M.TUFA, 0xb5a78c], [M.TRAVERTINE, 0xc9bda2]];
export const FD = -1.6;

// Gabled roof over the local rectangle with the ridge along z (pediments front and back).
function gableZ(g, x0, x1, z0, z1, y, rise, mat, hex, ov = 0.25) {
  const xc = (x0 + x1) / 2;
  g.set(M.TILE, 0xf2e6da);
  g.quad([x1 + ov, y - ov * 0.4, z1 + ov], [x1 + ov, y - ov * 0.4, z0 - ov], [xc, y + rise, z0 - ov], [xc, y + rise, z1 + ov]);
  g.quad([x0 - ov, y - ov * 0.4, z0 - ov], [x0 - ov, y - ov * 0.4, z1 + ov], [xc, y + rise, z1 + ov], [xc, y + rise, z0 - ov]);
  g.set(mat, hex); g.tri3([x0, y, z1], [x1, y, z1], [xc, y + rise, z1]); g.tri3([x1, y, z0], [x0, y, z0], [xc, y + rise, z0]);
}
const door = (g, w, h, z) => { g.set(M.DARK, 0); g.quad([-w / 2, 0.05, z], [w / 2, 0.05, z], [w / 2, h, z], [-w / 2, h, z]); };

// What both levels of detail must agree on, drawn from the tomb's seed in a fixed order; p.r goes on to the details.
export function tombParams(it) {
  const r = new RNG(it.s);
  return { r, stone: r.pick(STONE), brick: r.pick(BRICK), wash: r.pick(WASH), h: r.range(2.9, 4.3), plaster: r.chance(0.3), gable: r.chance(0.7), open: r.chance(0.5), two: r.chance(0.6) };
}
export function tombFar(g, it) {
  const p = tombParams(it), r = p.r, w = it.w, d = it.d, t = it.t, hw = w / 2, hd = d / 2;
  const [sm, sh] = p.stone, brick = p.brick;
  g.ao(1);
  if (t === 0) {                                                    // house tomb
    const h = p.h, wm = p.plaster ? M.PLASTER : M.BRICK, wh = p.plaster ? p.wash : brick;
    g.set(wm, wh).box(-hw, FD, -hd, hw, h, hd, 'y-y+');
    if (p.gable) gableZ(g, -hw, hw, -hd, hd, h, w * 0.2, wm, wh);
    else { g.set(M.CONCRETE, 0xc9bca6); for (let i = 0; i < 4; i++) { const a0 = Math.PI * i / 4, a1 = a0 + Math.PI / 4; g.quad([-Math.cos(a0) * hw, h + Math.sin(a0) * hw * 0.6, hd], [-Math.cos(a0) * hw, h + Math.sin(a0) * hw * 0.6, -hd], [-Math.cos(a1) * hw, h + Math.sin(a1) * hw * 0.6, -hd], [-Math.cos(a1) * hw, h + Math.sin(a1) * hw * 0.6, hd]); } }
    door(g, 0.9, 1.5, hd + 0.03);
  } else if (t === 1) {                                             // tumulus
    const R = hw, hd1 = Math.max(2.4, R * 0.5);
    g.set(sm, sh); lump(g, 0, 0, 0, [[R, FD], [R, hd1], [R * 1.04, hd1 + 0.3]], 10, 1, 1);
    g.set(M.GRASS, 0xd8d8c0); lump(g, 0, 0, 0, [[R * 1.04, hd1 + 0.3], [R * 0.6, hd1 + R * 0.34], [0.05, hd1 + R * 0.5]], 10, 1, 1);
  } else if (t === 2) {                                             // tower tomb
    const b = w * 0.9, s2 = w * 0.36;
    g.set(sm, sh).box(-hw, FD, -hw, hw, b, hw, 'y-');
    g.set(p.open ? sm : M.BRICK, p.open ? sh : 0xf6e6d6).box(-s2, b, -s2, s2, b + w * 1.3, s2, 'y-');
    g.set(sm, sh); const y = b + w * 1.3, e = s2 * 1.12;
    for (let i = 0; i < 4; i++) { const p = [[-e, -e], [e, -e], [e, e], [-e, e]], a = p[i], c = p[(i + 1) % 4]; g.tri3([c[0], y, c[1]], [a[0], y, a[1]], [0, y + w * 0.75, 0]); }
  } else if (t === 3) {                                             // altar tomb
    g.set(sm, sh).box(-hw, FD, -hd, hw, 0.5, hd, 'y-'); g.box(-hw * 0.78, 0.5, -hd * 0.78, hw * 0.78, 0.5 + w * 0.75, hd * 0.78, 'y-y+');
    g.box(-hw * 0.9, 0.5 + w * 0.75, -hd * 0.9, hw * 0.9, 0.5 + w * 0.75 + 0.45, hd * 0.9);
  } else if (t === 4) {                                             // temple tomb
    const pd = 1.5, h = w * 1.15, two = p.two ? 0xfff0d0 : brick;
    g.set(sm, sh).box(-hw - 0.2, FD, -hd - 0.2, hw + 0.2, pd, hd + 0.6, 'y-');
    g.set(M.BRICK, two).box(-hw, pd, -hd, hw, pd + h, hd, 'y-y+'); gableZ(g, -hw, hw, -hd, hd, pd + h, w * 0.24, M.BRICK, two, 0.35);
    g.push().translate(0, pd, 0); door(g, 1.2, 2.3, hd + 0.03); g.pop();
  } else if (t === 5) {                                             // columbarium
    const h = p.h + 0.5;
    g.set(M.BRICK, brick).box(-hw, FD, -hd, hw, h, hd, 'y-y+'); g.set(M.TERRACOTTA, 0xcbb7a0).quad([-hw, h - 0.4, hd], [hw, h - 0.4, hd], [hw, h - 0.4, -hd], [-hw, h - 0.4, -hd]);
    door(g, 1.0, 1.7, hd + 0.03);
  } else if (t === 6) {                                             // exedra
    g.set(sm, sh).lathe([[hw, FD], [hw, 1.9], [hw - 0.4, 1.9], [hw - 0.4, 0.45]], { segs: 8, a0: Math.PI, a1: Math.PI * 2, cz: hd - hw * 0.4 });
  } else if (t === 7) {                                             // rotunda
    const R = hw * 0.8, h = w * 0.62;
    g.set(M.BRICK, 0xf6e6d6); lump(g, 0, 0, -hd + R, [[R, FD], [R, h], [R * 1.05, h + 0.3]], 10, 1, 1);
    g.set(M.TILE, 0xf0e2d4); lump(g, 0, 0, -hd + R, [[R * 1.05, h + 0.3], [R * 0.8, h + R * 0.45], [R * 0.4, h + R * 0.68], [0.05, h + R * 0.74]], 10, 1, 1);
    g.set(M.BRICK, 0xf6e6d6).box(-R * 0.6, FD, -hd + R * 1.7, R * 0.6, h * 0.8, hd, 'y-y+'); gableZ(g, -R * 0.6, R * 0.6, -hd + R * 1.7, hd, h * 0.8, R * 0.28, sm, sh);
  } else if (t === 8) {                                             // cippi and chest tombs
    const n = r.int(2, 4);
    for (let i = 0; i < n; i++) { const x = (r.f() - 0.5) * (w - 1.2), z = (r.f() - 0.5) * (d - 1.2); if (r.chance(0.5)) g.set(sm, sh).box(x - 0.3, FD, z - 0.18, x + 0.3, r.range(0.9, 1.5), z + 0.18, 'y-'); else g.set(M.PLASTER, r.pick(WASH)).box(x - 0.45, FD, z - 1.0, x + 0.45, 0.6, z + 1.0, 'y-'); }
  } else {                                                          // tomb garden
    const h = 1.8; g.set(M.PLASTER, p.wash).walls([[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]], FD, h);
    g.set(M.BRICK, brick).box(-1.6, FD, -hd + 0.4, 1.6, 3.0, -hd + 3.4, 'y-y+'); gableZ(g, -1.6, 1.6, -hd + 0.4, -hd + 3.4, 3.0, 0.65, M.BRICK, brick);
  }
}
