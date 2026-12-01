// Named monuments of the suburbs that are not in the city's list of sites (far level). Pure.
// Local frame: origin at the item on the ground, +x along its heading a (temples front towards +x), y up.
//   meta        the pyramid tomb beside the road to the Vatican (the medieval "Meta Romuli"): larger than that of
//               Cestius, still cased in marble in 320
//   tumulus     the great round tombs: Lucilius Paetus on the Via Salaria (34.9 m drum, the mound planted), and the
//               two-drum tomb by the Meta (the "Terebinthus Neronis")
//   eurysaces   the baker's tomb in the fork of the Praenestina and Labicana, free-standing before the gate
//   temple      Mars outside the Porta Appia; the Phrygianum of the Great Mother in the Vatican
import { M, C } from '../core/mats.js';
import { temple } from '../monuments/kit2.js';
import { lump, plantTree } from './suburb_trees.js';

const FD = -2.5;
export function fixedFar(g, it, gy) {
  const o = it.opts || {};
  g.ao(1);
  if (it.kind === 'meta') {
    const b = 15, h = 38;
    g.set(M.TRAVERTINE, C.travertine).box(-b - 1.2, FD, -b - 1.2, b + 1.2, 1.0, b + 1.2, 'y-');
    g.set(M.MARBLE, 0xece6d8); const p = [[-b, -b], [b, -b], [b, b], [-b, b]];
    for (let i = 0; i < 4; i++) { const a = p[i], c = p[(i + 1) % 4]; g.tri3([c[0], 1, c[1]], [a[0], 1, a[1]], [0, h, 0]); }
  } else if (it.kind === 'tumulus') {
    const R = o.d / 2, hd = Math.max(4.5, R * 0.34);
    g.set(M.TRAVERTINE, C.travertine).lathe([[R + 0.4, FD], [R + 0.4, 0.8], [R, 0.9], [R, hd], [R + 0.35, hd + 0.35], [R + 0.35, hd + 0.8]], { segs: 20 });
    if (o.tower) {                                                   // second drum and a low cone, cased in marble
      g.set(M.MARBLE, 0xe9e3d6).disc(0, hd + 0.8, 0, R * 0.6, R + 0.35, 20, true);
      g.lathe([[R * 0.62, hd + 0.8], [R * 0.62, hd + 8], [R * 0.66, hd + 8.4]], { segs: 16 });
      g.set(M.TILE, 0xe8dccf); lump(g, 0, hd + 8.4, 0, [[R * 0.66, 0], [R * 0.36, R * 0.22], [0.05, R * 0.36]], 16, 1, 1);
    } else {                                                         // earth mound with cypresses
      g.set(M.GRASS, 0xd8d8c0); lump(g, 0, hd + 0.8, 0, [[R + 0.3, 0], [R * 0.72, R * 0.28], [R * 0.3, R * 0.5], [0.05, R * 0.56]], 20, 1, 1);
      for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.4, rr = R * 0.5; plantTree(g, 0, Math.cos(a) * rr, hd + R * 0.36, Math.sin(a) * rr, 9 + (i % 3), 77 + i * 131); }
    }
  } else if (it.kind === 'eurysaces') {
    // trapezoid about 8.8 x 6.9 x 5.8 x 4.1 m in plan, some 10 m high as it stands; the lost crown is restored as a low pyramid
    const poly = [[-4.4, -2.9], [4.4, -3.4], [4.4, 3.4], [-4.4, 1.2]];
    g.set(M.TUFA, 0xb5a78c).walls(poly, FD, 2.2); g.set(M.TRAVERTINE, C.travertine).walls(poly, 2.2, 10.4);
    g.walls(poly.map(([x, z]) => [x * 1.06, z * 1.08]), 10.4, 11.0); g.cap(poly.map(([x, z]) => [x * 1.06, z * 1.08]), 11.0, true);
    for (let i = 0; i < 4; i++) { const a = poly[i], c = poly[(i + 1) % 4]; g.tri3([c[0], 11, c[1]], [a[0], 11, a[1]], [0, 13.2, 0]); }
  } else if (it.kind === 'temple') {
    const podH = 2.2, colH = o.colH;
    g.set(M.TRAVERTINE, C.travertine).box(-o.l / 2 - 1, FD, -o.w / 2 - 1, o.l / 2 + 1, 0.02, o.w / 2 + 1, 'y-');
    temple(g, { w: o.w, l: o.l, podH, colH, nFront: 4, porch: 2, lod: 1, stone: [M.TRAVERTINE, C.travertine], wall: [M.TUFA, 0xb5a78c], shaft: [M.MARBLE, C.marble] });
  }
}
