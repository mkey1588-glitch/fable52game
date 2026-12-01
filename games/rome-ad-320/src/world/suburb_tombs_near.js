// Roadside tombs at walking distance, part 1: what they share (epitaphs, plaques, doors) and the brick-built
// kinds - house tomb, columbarium, the graves of the poor. Pure. Local frame as in suburb_tombs.js
// (+z towards the road, +x along it). Types 1-4, 6, 7, 9 are in suburb_tombs_near2.js and suburb_tombs_near3.js.
import { M, C } from '../core/mats.js';
import { textBlock } from '../core/text.js';
import { amphora } from '../monuments/kit3.js';

import { FD, STONE } from './suburb_tombs.js';
const PRAE = ['C', 'L', 'M', 'P', 'Q', 'T', 'A', 'SEX', 'TI', 'CN'];
const NOM = ['IVLIVS', 'CLAVDIVS', 'FLAVIVS', 'VLPIVS', 'AELIVS', 'AVRELIVS', 'VALERIVS', 'CORNELIVS', 'POMPEIVS', 'ANTONIVS', 'CAECILIVS', 'STATILIVS', 'VOLVSIVS', 'OCTAVIVS', 'SEPTIMIVS', 'MARCIVS'];
const COG = ['FELIX', 'HERMES', 'PRIMVS', 'SECVNDVS', 'EVTYCHVS', 'ONESIMVS', 'FORTVNATVS', 'VITALIS', 'HILARVS', 'ZOSIMVS', 'CRESCENS', 'IANVARIVS', 'SABINVS', 'MAXIMVS', 'EPAPHRODITVS', 'TROPHIMVS'];
const roman = (n) => { let s = ''; for (const [v, t] of [[50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) while (n >= v) { s += t; n -= v; } return s; };
// Lines of an epitaph: the dedication, the builder's name, for whom, and the size of the plot in Roman feet.
export function epitaph(r, w, d, n = 5) {
  const name = `${r.pick(PRAE)}.${r.pick(NOM)}.${r.pick(COG)}`;
  const lines = ['D.M', name, r.chance(0.5) ? 'FECIT.SIBI.ET.SVIS' : 'VIVVS.FECIT.SIBI.ET', r.chance(0.5) ? 'LIBERTIS.LIBERTABVSQVE' : 'CONIVGI.BENE.MERENTI', 'POSTERISQVE.EORVM',
    `IN.FR.P.${roman(Math.max(1, Math.round(w / 0.296)))}.IN.AGR.P.${roman(Math.max(1, Math.round(d / 0.296)))}`];
  return n >= 6 ? lines : [lines[0], lines[1], lines[2], lines[5]].slice(0, n);
}
// Marble plaque with a raised frame and letters cut and reddened, on the plane z facing +z; x = centre, yTop = top edge.
export function titulus(g, x, yTop, z, w, h, lines, stone = [M.MARBLE, C.marble]) {
  g.set(stone[0], stone[1]).ao(1).box(x - w / 2, yTop - h, z, x + w / 2, yTop, z + 0.03, 'z-');
  for (const [x0, y0, x1, y1] of [[-w / 2 - 0.04, -h - 0.04, w / 2 + 0.04, -h], [-w / 2 - 0.04, 0, w / 2 + 0.04, 0.04], [-w / 2 - 0.04, -h, -w / 2, 0], [w / 2, -h, w / 2 + 0.04, 0]]) g.box(x + x0, yTop + y0, z, x + x1, yTop + y1, z + 0.06, 'z-');
  const lh = Math.min(0.11, (h - 0.08) / (lines.length * 1.45));
  g.set(M.INSCR, C.minium); textBlock(g, lines, x, yTop - 0.05, z + 0.033, lh, { fit: w - 0.1 });
}
// Doorway applied to the wall plane z: travertine jambs and lintel, a threshold, a low door of planks.
export function tombDoor(g, x, y, z, w, h, leaf = [M.WOOD, C.woodDark]) {
  g.set(M.TRAVERTINE, C.travertine).ao(1);
  g.box(x - w / 2 - 0.16, y, z, x - w / 2, y + h, z + 0.1, 'z-'); g.box(x + w / 2, y, z, x + w / 2 + 0.16, y + h, z + 0.1, 'z-');
  g.box(x - w / 2 - 0.22, y + h, z, x + w / 2 + 0.22, y + h + 0.2, z + 0.12, 'z-'); g.box(x - w / 2 - 0.2, y - 0.3, z, x + w / 2 + 0.2, y + 0.03, z + 0.3, 'z-');
  g.set(leaf[0], leaf[1]).ao(0.8).quad([x - w / 2, y + 0.03, z + 0.02], [x + w / 2, y + 0.03, z + 0.02], [x + w / 2, y + h, z + 0.02], [x - w / 2, y + h, z + 0.02]); g.ao(1);
}
const slit = (g, x, y, z) => { g.set(M.TRAVERTINE, C.travertine).box(x - 0.13, y - 0.05, z, x + 0.13, y + 0.5, z + 0.05, 'z-'); g.set(M.DARK, 0).quad([x - 0.06, y, z + 0.055], [x + 0.06, y, z + 0.055], [x + 0.06, y + 0.42, z + 0.055], [x - 0.06, y + 0.42, z + 0.055]); };

// 0: house tomb. Brick front between corner pilasters, terracotta entablature, pediment; plaque and two slits over a low door.
export function houseTomb(g, it, p) {
  const r = p.r, hw = it.w / 2, hd = it.d / 2, h = p.h, plaster = p.plaster, brick = p.brick, side = plaster ? p.wash : brick;
  g.ao(1).set(M.TRAVERTINE, 0xc9bda2).box(-hw - 0.06, FD, -hd - 0.06, hw + 0.06, 0.35, hd + 0.06, 'y-');
  g.set(plaster ? M.PLASTER : M.BRICK, side).box(-hw, 0.35, -hd, hw, h, hd - 0.02, 'y-y+z+');
  g.set(M.BRICK, brick).quad([-hw, 0.35, hd], [hw, 0.35, hd], [hw, h, hd], [-hw, h, hd], -hw, 0.35);
  for (const s of [-1, 1]) { g.box(s * hw - (s > 0 ? 0.42 : 0), 0.35, hd, s * hw + (s > 0 ? 0 : 0.42), h - 0.42, hd + 0.07, 'z-'); g.set(M.TERRACOTTA, 0xc98a5c).box(s * hw - (s > 0 ? 0.46 : -0.0) - (s > 0 ? 0 : 0.04), h - 0.42, hd, s * hw + (s > 0 ? 0.04 : 0.46), h - 0.3, hd + 0.1, 'z-'); g.set(M.BRICK, brick); }
  g.set(M.TERRACOTTA, 0xc98a5c).box(-hw - 0.04, h - 0.3, hd, hw + 0.04, h - 0.06, hd + 0.08, 'z-'); g.box(-hw - 0.1, h - 0.06, hd, hw + 0.1, h + 0.06, hd + 0.16, 'z-');
  if (p.gable) {                                                    // gabled roof, the pediment framed in moulded brick
    const rise = it.w * 0.2, ov = 0.25; g.set(M.TILE, 0xf2e6da);
    g.quad([hw + ov, h - 0.04, hd + ov], [hw + ov, h - 0.04, -hd - ov], [0, h + rise, -hd - ov], [0, h + rise, hd + ov]);
    g.quad([-hw - ov, h - 0.04, -hd - ov], [-hw - ov, h - 0.04, hd + ov], [0, h + rise, hd + ov], [0, h + rise, -hd - ov]);
    g.set(M.BRICK, brick); g.tri3([-hw, h + 0.06, hd], [hw, h + 0.06, hd], [0, h + rise - 0.05, hd]); g.tri3([hw, h, -hd], [-hw, h, -hd], [0, h + rise - 0.05, -hd]);
    g.set(M.TERRACOTTA, 0xc98a5c); for (const s of [-1, 1]) g.quad([s * (hw + ov), h - 0.14, hd + ov + 0.01], [0, h + rise - 0.1, hd + ov + 0.01], [0, h + rise, hd + ov + 0.01], [s * (hw + ov), h - 0.04, hd + ov + 0.01]);
  } else {                                                          // barrel vault under render
    g.set(M.CONCRETE, 0xc9bca6); const n = 8;
    for (let i = 0; i < n; i++) { const a0 = Math.PI * i / n, a1 = a0 + Math.PI / n, P = (a, z) => [-Math.cos(a) * hw, h + Math.sin(a) * hw * 0.62, z]; g.quad(P(a0, hd), P(a0, -hd), P(a1, -hd), P(a1, hd)); g.set(M.BRICK, brick); g.tri3([0, h, hd], P(a0, hd), P(a1, hd)); g.tri3([0, h, -hd], P(a1, -hd), P(a0, -hd)); g.set(M.CONCRETE, 0xc9bca6); }
  }
  tombDoor(g, 0, 0.35, hd, 0.85, 1.35); titulus(g, 0, Math.min(h - 0.5, 2.75), hd + 0.01, Math.min(1.1, it.w * 0.34), 0.62, epitaph(r, it.w, it.d, 4));
  for (const s of [-1, 1]) slit(g, s * Math.min(hw - 0.75, 1.15), 2.0, hd);
  if (r.chance(0.3) && hw > 1.9 && !it.street) for (const s of [-1, 1]) { g.set(M.PLASTER, 0xa8452e).box(s * hw - (s > 0 ? 0.75 : 0), FD, hd + 0.3, s * hw + (s > 0 ? 0 : 0.75), 0.42, hd + 2.0, 'y-'); }   // couches for the meal at the tomb
}
// 5: columbarium. A plain brick house of the dead for a household or a burial club: parapet, slits, a walled forecourt.
export function columbarium(g, it, p) {
  const r = p.r, hw = it.w / 2, hd = it.d / 2, h = p.h + 0.1, brick = p.brick, zf = hd;
  g.ao(1).set(M.BRICK, brick).box(-hw, FD, -hd, hw, h + 0.4, zf, 'y-y+'); g.set(M.TERRACOTTA, 0xcbb7a0).quad([-hw, h, zf], [hw, h, zf], [hw, h, -hd], [-hw, h, -hd]);
  g.set(M.TRAVERTINE, C.travertine).box(-hw - 0.05, h - 0.2, zf, hw + 0.05, h, zf + 0.09, 'z-');
  tombDoor(g, 0, 0, zf, 1.0, 1.75); titulus(g, 0, 2.95, zf + 0.01, Math.min(2.2, it.w * 0.3), 0.7, epitaph(r, it.w, it.d, 4));
  for (let x = -hw + 1.2; x < hw - 1; x += 2.1) if (Math.abs(x) > 1.4) slit(g, x, h - 1.3, zf);
}
// 8: graves of the poor. Headstones, plastered chest tombs with a pipe for libations, necks of buried amphorae.
export function cippi(g, it, p) {
  const r = p.r, n = r.int(3, 7), [sm, sh] = p.stone;
  for (let i = 0; i < n; i++) {
    const x = (r.f() - 0.5) * (it.w - 1.2), z = (r.f() - 0.5) * (it.d - 1.6), k = r.f();
    if (k < 0.4) { const hh = r.range(0.8, 1.3); g.ao(1).set(sm, sh).box(x - 0.24, FD, z - 0.08, x + 0.24, hh, z + 0.08, 'y-'); g.set(M.INSCR, C.minium); textBlock(g.push().translate(x, 0, z), ['D.M', r.pick(COG)], 0, hh - 0.1, 0.085, 0.07, { fit: 0.4 }); g.pop(); }
    else if (k < 0.75) { g.ao(1).set(M.PLASTER, r.pick([0xa8452e, 0xd9cdb4, 0xb86a4a])); const P = (a, zz) => [x - Math.cos(a) * 0.42, Math.sin(a) * 0.5, zz];
      for (let s = 0; s < 6; s++) g.quad(P(Math.PI * s / 6, z + 0.95), P(Math.PI * s / 6, z - 0.95), P(Math.PI * (s + 1) / 6, z - 0.95), P(Math.PI * (s + 1) / 6, z + 0.95));
      g.box(x - 0.44, FD, z - 0.97, x + 0.44, 0.02, z + 0.97, 'y-'); g.set(M.TERRACOTTA, C.terracotta).cyl(x, 0.45, z + 0.5, 0.05, 0.14, 6, false); }
    else amphora(g, x, -0.5 - r.f() * 0.15, z, 1, { type: r.chance(0.5) ? 'oil' : 'wine' });
  }
}
