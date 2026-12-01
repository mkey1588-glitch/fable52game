// Street-level housing: how one building is finished. Every decision is taken once per lot from its seed, age,
// wall palette and quarter, so that all builders of the near level (and anyone who asks) agree. Pure.
import { M } from '../core/mats.js';
import { RNG, clamp } from '../core/util.js';
import { wallStyle, facadeStyle, frontage } from './common.js';

// The quarter a lot belongs to, as far as its housing is concerned.
export function quarterOf(lot) {
  if (lot.district === 'campus') return 'campus';
  if (lot.district === 'trans') return 'trans';
  if (lot.district === 'insula' && Math.hypot(lot.cx - 520, lot.cz + 300) < 470) return 'subura';
  return lot.district === 'domus' ? 'hill' : 'city';
}
const QUALITY = { campus: 0.68, hill: 0.66, city: 0.5, trans: 0.36, subura: 0.3 };
export const BRICK_OLD = 0xdccdbc, BRICK_NEW = 0xf6eee6, TRAV = 0xcfc4ae, TUFA = 0x9a8f78;
const SHUTTER_PAINT = [0x4f6048, 0x7a3b2a, 0x46586a, 0x6b6248, 0x8a6a3a];

const cache = new Map();
// lotStyle(lot) -> finish of the building (see the fields below). Cached per lot.
export function lotStyle(lot) {
  const key = lot.id === undefined ? lot.seed : lot.id; let s = cache.get(key); if (s) return s;
  const r = new RNG(lot.seed ^ 0x0fa5ade), F = facadeStyle(lot), [wm, wh] = wallStyle(lot), quarter = quarterOf(lot);
  const shop = lot.kind === 'workshop', st = lot.storeys;
  const q = clamp(QUALITY[quarter] + (lot.age - 0.5) * 0.45 + (r.f() - 0.5) * 0.3 - (shop ? 0.18 : 0), 0, 1);   // 0 shabby .. 1 well kept
  const bare = wm === M.BRICK, brick = [M.BRICK, lot.age > 0.6 ? BRICK_NEW : BRICK_OLD];
  // ground storey: piers left in brick (or stripped of their render) on poorer and older fronts
  const brickFoot = !bare && r.f() < (q < 0.4 ? 0.5 : q < 0.6 ? 0.22 : 0.06);
  let ground = bare || brickFoot ? (bare ? [wm, wh] : brick) : [wm, wh];
  if (!bare && (shop || lot.age < 0.22) && quarter !== 'campus' && r.f() < 0.4) ground = [M.RETIC, 0xcbbd9f];      // old net-work of tufa left showing
  // a storey or two added later in another wash
  let addedFrom = 0, addedHex = wh;
  if (!bare && st >= 4 && r.f() < 0.3) { addedFrom = st - (r.chance(0.35) && st >= 5 ? 2 : 1); addedHex = mixHex(wh, r.pick([0xe6dcc6, 0xd8c9a6, 0xc9b79a]), 0.55); }
  // upper storeys in timber-framed work on old buildings (top storey, two on the tallest); jettied where an eave covers it
  let crat = 0;
  if (lot.age < 0.42 && st >= 3 && !shop && quarter !== 'campus' && r.f() < (quarter === 'subura' ? 0.34 : 0.2)) crat = st - (st >= 5 && r.chance(0.4) ? 2 : 1);
  const head = bare ? 'arch' : q > 0.72 ? 'frame' : r.f() < 0.35 + 0.4 * (1 - q) ? 'lintel' : 'arch';
  s = {
    F, quarter, q, bare, shop, wm, wh, brick, ground, brickFoot, addedFrom, addedHex, crat, jetty: crat ? 0.28 : 0, head,
    dado: F.dado && ground[0] === M.PLASTER && !shop,
    string: st < 2 ? 0 : q > 0.78 ? 2 : 1,                              // string courses: 2 = at every floor, 1 = over the ground storey
    cornice: q > 0.55 && lot.roof !== 'flat',                          // moulded course under the eaves
    pilasters: q > 0.8 && st >= 3 && !crat,                            // pilaster strips framing the front
    quoins: q > 0.62 && q <= 0.8 && !bare,
    plinth: q > 0.6 ? [M.TRAVERTINE, TRAV, 0.07, 0.55] : bare || q > 0.35 ? [M.TUFA, TUFA, 0.05, 0.42] : null,   // [material, tint, projection, height]
    sill: q > 0.58 ? 'stone' : r.f() < 0.5 ? 'tile' : 'wood',
    shutter: q > 0.45 && r.f() < 0.7 ? [M.PAINTWOOD, r.pick(SHUTTER_PAINT)] : [M.WOOD, F.shutHex],
    wood: F.woodHex, grille: q > 0.5 ? 0.45 : 0.2,                     // share of first-floor windows with an iron grille
    patch: q < 0.45 ? 2 + (r.f() * 3 | 0) : q < 0.7 ? (r.f() * 2 | 0) : 0, // repairs and bare places on the front
    perch: st >= 3 && !crat ? (q < 0.6 ? 0.05 : 0.015) : 0,            // share of open upper windows with a small balcony of their own
    stain: q < 0.4 ? 0.7 : q < 0.7 ? 0.4 : 0.12,                       // share of sills with a streak of dirt under them
    shored: q < 0.34 && lot.age < 0.4 && st >= 4 && F.plain && r.f() < 0.5,   // propped with raking timbers
    antefix: q > 0.8 && lot.roof !== 'flat', seed: (lot.seed ^ 0x51f15e) >>> 0,
  };
  if (cache.size > 6000) cache.clear();
  cache.set(key, s); return s;
}
export function mixHex(a, b, t) {
  const c = (sh) => Math.round(((a >> sh) & 255) + (((b >> sh) & 255) - ((a >> sh) & 255)) * t);
  return (c(16) << 16) | (c(8) << 8) | c(0);
}
// Tint scaled by k (soot, damp, fading), for vertex colours.
export function dim(hex, k) { const c = (sh) => Math.min(255, Math.round(((hex >> sh) & 255) * k)); return (c(16) << 16) | (c(8) << 8) | c(0); }
// What stands out from street front k of a lot (len = its length), for the near level and for anyone who must
// keep clear of it:
//   balcony  null | { timber, roofed, lattice, x0, x1, y (slab top), d (depth) }
//   pentice  null | { y (eave height), d (projection) }   (none over an arcaded ground floor)
//   stair    null | { x0, x1 }  external timber stair from the pavement up to the balcony, along the wall
export function frontExtras(lot, k, len) {
  const S = lotStyle(lot), F = S.F, cls = lot.edge[k], st = lot.storeys, ok = cls >= 0 && cls <= 2 && len > 4, g1 = lot.base + lot.groundH;
  const h = (n) => ((Math.imul(S.seed ^ Math.imul(k + 7, 0x85ebca6b), 0x9e3779b1 + n * 2) >>> 8) & 0xffff) / 65536;
  const out = { balcony: null, pentice: null, stair: null }, arc = frontage(lot, k, len).arcade;
  if (st > 1 && F.balcony && ok) {
    const timber = !F.masonryBalc;
    out.balcony = { timber, roofed: timber && st >= 3 && h(1) < 0.3, lattice: h(2) < 0.5, x0: 0.25, x1: len - 0.25, y: g1 + 0.02, d: 0.95, struts: !arc };
    if (timber && !arc && cls <= 1 && len >= 9 && h(3) < 0.3 && lot.groundH < 4.45) {
      out.stair = h(4) < 0.5 ? { x0: 0.3, x1: 0.3 + lot.groundH * 1.12, up: -1 } : { x0: len - 0.3 - lot.groundH * 1.12, x1: len - 0.3, up: 1 };
      out.balcony.hole = out.stair.up < 0 ? [0.25, 2.2] : [len - 2.2, len - 0.25];      // where the stair comes up through the balcony floor
    }
  } else if (F.pentice && ok && !arc) out.pentice = { y: lot.base + 0.76 * lot.groundH, d: cls <= 1 ? 1.35 : 0.95 };
  return out;
}
