// The Vatican plain, far level: the circus of Gaius and Nero and the street of tombs beside it. Pure.
// Evidence: the obelisk (25.4 m, uninscribed red granite, brought by Gaius) stood on the barrier of the circus
// until 1586; the round mausoleum built on the barrier about AD 200 (later S. Andrea) shows that racing had
// ceased by then; the tombs under St Peter's line a street on the slope just north of the circus. So in 320
// the circus is shown out of use: its seating robbed on the north, standing in stretches on the south, the
// arena under grass. Its length (about 540 m) and the form of its ends are restored by analogy.
// Local frame: origin at the obelisk, +x east along the axis, y up. gy(x, z): ground relative to the origin.
import { M, C } from '../core/mats.js';
import { RNG } from '../core/util.js';
import { lump } from './suburb_trees.js';
import { houseTomb, columbarium } from './suburb_tombs_near.js';

const FD = -2.5, L = 270, HW = 46, AW = 33;
export function circusFar(g, it, gy) {
  const r = new RNG(it.s);
  // seating: bays of 18 m; south side stands in stretches, north side is down to stumps (stone gone to the new works)
  for (const side of [1, -1]) for (let x = -L + HW; x < L - 4; x += 18) {
    const st = r.f() + (side > 0 ? 0.25 : -0.3), z0 = side * AW, z1 = side * HW, zi = Math.min(z0, z1), zo = Math.max(z0, z1), y = gy(x + 9, side * 40);
    if (st < 0.3) continue;
    if (st < 0.62) { g.set(M.CONCRETE, 0xb9ad98).box(x + 1, y + FD, zi + 2, x + 17, y + r.range(1.2, 3.2), zo - 1, 'y-'); continue; }
    const h = r.range(6.5, 9.5), seats = r.chance(0.5);
    g.set(M.BRICK, 0xe6d6c6).box(x, y + FD, zi, x + 18, y + 2.2, zo, 'y-y+');
    g.box(x, y + 2.2, side > 0 ? zo - 1.4 : zi, x + 18, y + h, side > 0 ? zo : zi + 1.4, 'y-');
    g.set(seats ? M.TRAVERTINE : M.CONCRETE, seats ? 0xbdb29a : 0xb9ad98);
    const a = [x, y + 2.2, z0], b = [x + 18, y + 2.2, z0], c = [x + 18, y + h - 0.5, z1 - side * 1.4], d = [x, y + h - 0.5, z1 - side * 1.4];
    if (side > 0) g.quad(b, a, d, c); else g.quad(a, b, c, d);
    g.set(M.BRICK, 0xe6d6c6); for (const [p, q, e] of [[a, d, 1], [b, c, -1]]) { const o = [p[0], y + 2.2, q[2]]; if (side * e > 0) g.tri3(p, q, o); else g.tri3(q, p, o); }   // the broken ends of a stretch
    g.set(M.DARK, 0); const zf = z1 + side * 0.04;                   // the arches of the outer wall
    for (let k = 0; k < 3; k++) { const xa = x + 1.5 + k * 5.5, q = [[xa, y + 0.1, zf], [xa + 3.4, y + 0.1, zf], [xa + 3.4, y + 4.4, zf], [xa, y + 4.4, zf]]; if (side > 0) g.quad(q[0], q[1], q[2], q[3]); else g.quad(q[1], q[0], q[3], q[2]); }
  }
  const yw = gy(-L + HW, 0);                                         // the curved end, a low ruin
  g.set(M.CONCRETE, 0xb9ad98).lathe([[AW, yw + FD], [AW, yw + 2], [HW, yw + 5], [HW, yw + FD]], { segs: 10, cx: -L + HW, a0: Math.PI / 2, a1: Math.PI * 1.5 });
  const ye = gy(L, 0);                                               // starting gates: piers between two towers
  g.set(M.BRICK, 0xe6d6c6); for (let z = -30; z <= 30; z += 6) g.box(L - 1.5, ye + FD, z - 0.8, L + 1.5, ye + r.range(2.5, 5.5), z + 0.8, 'y-');
  for (const z of [-40, 40]) g.box(L - 4, ye + FD, z - 4, L + 4, ye + r.range(7, 11), z + 4, 'y-');
  // the barrier: stretches of its core, the cones of the turning posts
  for (let x = -150; x < 150; x += 30) { if (Math.abs(x + 15) < 60 || r.chance(0.25)) continue; g.set(M.CONCRETE, 0xc4b8a2).box(x, gy(x, 0) + FD, -3.2, x + r.range(18, 28), gy(x, 0) + r.range(0.8, 1.7), 3.2, 'y-'); }
  for (const x of [-158, 158]) for (const z of [-2, 0, 2]) { g.set(M.TRAVERTINE, C.travertine); lump(g, x, gy(x, 0), z, [[0.9, FD], [0.8, 1.2], [0.5, 3.6], [0.1, 4.6]], 6, 1, 1); }
  // the obelisk on its pedestal, a gilded ball on the point
  g.set(M.TRAVERTINE, C.travertine).box(-3.6, FD, -3.6, 3.6, 0.5, 3.6, 'y-'); g.box(-2.6, 0.5, -2.6, 2.6, 1.0, 2.6, 'y-');
  g.set(M.PORPHYRY, 0x9a6a5c).box(-1.7, 1.0, -1.7, 1.7, 4.2, 1.7, 'y-');
  const p = (s, y) => [[-s, y, -s], [s, y, -s], [s, y, s], [-s, y, s]], A = p(1.35, 4.2), B = p(0.9, 27.4);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; g.quad(A[j], A[i], B[i], B[j]); g.tri3(B[j], B[i], [0, 29.6, 0]); }
  g.set(M.GOLD, C.gold).ao(0.8).sphere(0, 30.0, 0, 0.45, 6, 4); g.ao(1);
  // the round mausoleum on the barrier west of the obelisk
  g.set(M.BRICK, 0xecdccc); lump(g, -40, 0, 0, [[15, FD], [15, 11.5], [15.4, 12]], 16, 1, 1);
  g.set(M.TILE, 0xe8dccf); lump(g, -40, 12, 0, [[15.4, 0], [12, 3.2], [6, 5.4], [0.1, 6.0]], 16, 1, 1);
}

// The street of tombs: house tombs of brick wall to wall on both sides of the road, some of two storeys, their
// doors on the street. Local frame: +x along the street. skip(x): true where the basilica works have swallowed them.
function necropolisTombs(it) {
  const r = new RNG(it.s), out = [];
  for (const side of [1, -1]) for (let x = it.rect[0]; x < it.rect[2] - 3;) {
    const w = r.range(3.8, 6.6), d = r.range(4.5, 7), h = r.chance(0.25) ? r.range(5.2, 6.4) : r.range(3.0, 4.2), two = r.chance(0.3), flat = r.chance(0.3);
    out.push({ side, x, w, d, h, flat, brick: two ? 0xfff0d0 : r.pick([0xf0e4d6, 0xe6d2c2, 0xf6e2c4]), s: r.int(1, 1e9) });
    x += w + (r.chance(0.12) ? r.range(1.5, 4) : 0.02);
  }
  return out;
}
export function necropolisFar(g, it, gy, skip) {
  for (const { side, x, w, d, h, flat, brick } of necropolisTombs(it)) {
    if (skip(x + w / 2)) continue;
    const z0 = side * 5.6, z1 = side * (5.6 + d), zi = Math.min(z0, z1), zo = Math.max(z0, z1), y = gy(x + w / 2, side * 8);
    g.set(M.BRICK, brick).ao(1).box(x, y + FD, zi, x + w, y + h, zo, 'y-y+');
    if (flat) g.set(M.TERRACOTTA, 0xcbb7a0).quad([x, y + h - 0.3, zo], [x + w, y + h - 0.3, zo], [x + w, y + h - 0.3, zi], [x, y + h - 0.3, zi]);
    else { const xc = x + w / 2, rise = w * 0.2; g.set(M.TILE, 0xf2e6da);
      g.quad([x + w + 0.2, y + h - 0.1, zo + 0.2], [x + w + 0.2, y + h - 0.1, zi - 0.2], [xc, y + h + rise, zi - 0.2], [xc, y + h + rise, zo + 0.2]);
      g.quad([x - 0.2, y + h - 0.1, zi - 0.2], [x - 0.2, y + h - 0.1, zo + 0.2], [xc, y + h + rise, zo + 0.2], [xc, y + h + rise, zi - 0.2]);
      g.set(M.BRICK, brick); g.tri3([x, y + h, zo], [x + w, y + h, zo], [xc, y + h + rise, zo]); g.tri3([x + w, y + h, zi], [x, y + h, zi], [xc, y + h + rise, zi]); }
    g.set(M.DARK, 0); const zf = z0 - side * 0.03, q = [[x + w / 2 - 0.45, y + 0.05, zf], [x + w / 2 + 0.45, y + 0.05, zf], [x + w / 2 + 0.45, y + 1.5, zf], [x + w / 2 - 0.45, y + 1.5, zf]];
    if (side < 0) g.quad(q[0], q[1], q[2], q[3]); else g.quad(q[1], q[0], q[3], q[2]);
  }
}
// The same street at walking distance: every tomb with its mouldings, door, slits and epitaph.
export function necropolisNear(g, it, gy, skip) {
  for (const t of necropolisTombs(it)) {
    if (skip(t.x + t.w / 2)) continue;
    const r = new RNG(t.s), p = { r, stone: [M.TRAVERTINE, C.travertine], brick: t.brick, wash: 0xa8452e, h: t.flat ? t.h - 0.4 : t.h, plaster: false, gable: true, open: false, two: false };
    g.push().translate(t.x + t.w / 2, gy(t.x + t.w / 2, t.side * 8), t.side * (5.6 + t.d / 2)); if (t.side > 0) g.rotY(Math.PI);
    if (t.flat) columbarium(g, t, p); else houseTomb(g, { w: t.w, d: t.d, street: true }, p);
    g.pop();
  }
}
