// Trees and shrubs as geometry (pure; runs in workers). Signatures are used all over the city and the
// monuments and must not change: pine, cypress, broadleaf, shrub. (Owner: vegetation.)
//   setTreeDetail(0|1|2)   0 = far massing (a few dozen triangles), 1 = street level (<= ~900 vertices a tree),
//                          2 = arm's reach (<= ~6,000). Returns the previous level. Default 1.
//   setTreeExtras(true)    at level 2, emit only what a level-1 plant lacks (twigs, life-size sprays, bark detail):
//                          the arm's-reach layer is laid over the street-level plant that is already drawn.
// Every level grows the same plant from the same rng, and each builder draws the same count of numbers from
// the caller's rng at every level (the counts of the first generation, so nothing else moves).
import { C } from '../core/mats.js';
import { RNG } from '../core/util.js';
import { LEAF_PATTERNS as P } from './leaf_glsl.js';
import { TS, plantRng } from './tree_core.js';
import { crownTree } from './tree_broad.js';
import { stonePine, columnCypress } from './tree_conifer.js';
import { bush } from './shrubs.js';

export function setTreeDetail(d) { const was = TS.detail; TS.detail = d; return was; }
export const treeDetail = () => TS.detail;
export function setTreeExtras(on) { const was = TS.extras; TS.extras = !!on; return was; }
// Fraction (0..1) of the arm's-reach sprays to draw: lots with many trees share one budget.
export function setTreeShare(k) { const was = TS.share; TS.share = k; return was; }

// Broad-leaved species (fractions of the height h; see crownTree).
export const SPECIES = {
  plane: { pat: P.PLANE, size: 1, fork: 0.32, rh: 0.36, rv: 0.34, cy: 0.66, trunk: 0.02, bark: 0xb9ae98, boughs: 4, leader: true, core: 0, lobes: 0.14, ft: 1, tint: C.leafPlane },
  oak: { pat: P.OAK, size: 1, fork: 0.3, rh: 0.37, rv: 0.33, cy: 0.66, trunk: 0.024, bark: 0x54483c, boughs: 4, leader: true, core: 0.45, lobes: 0.1, ft: 0.8, tint: 0x44592f },
  olive: { pat: P.OLIVE, size: 1, fork: 0.24, rh: 0.4, rv: 0.3, cy: 0.66, trunk: 0.038, bark: 0x7d7566, boughs: 3, leader: false, core: 0, lobes: 0.2, ft: 0.85, tint: C.leafOlive },
  laurel: { pat: P.LAUREL, size: 1, fork: 0.14, rh: 0.27, rv: 0.42, cy: 0.56, trunk: 0.02, bark: 0x4e4a3c, boughs: 3, leader: true, core: 0.45, lobes: 0.08, ft: 0.8, tint: 0x3f5a2c },
  fig: { pat: P.FIG, size: 1, fork: 0.2, rh: 0.44, rv: 0.32, cy: 0.62, trunk: 0.03, bark: 0xa8a49a, boughs: 4, leader: false, core: 0, lobes: 0.2, ft: 0.9, tint: 0x5a7a36 },
  pomegranate: { pat: P.POMEGRANATE, size: 1, fork: 0.14, rh: 0.38, rv: 0.38, cy: 0.58, trunk: 0.022, bark: 0x8a7a66, boughs: 4, leader: false, core: 0, lobes: 0.16, ft: 0.9, tint: 0x5c8438 },
};
// The first-generation broadleaf drew 3 + 5n numbers (n = 4..6 from the third): keep that.
function broadRng(rng, x, z, h) {
  if (!rng) return plantRng(null, 0, x, z, h);
  const a = rng.f(), b = rng.f(), n = 4 + Math.floor(rng.f() * 3), r = plantRng(rng, n * 5, x, z, h);
  return new RNG((r.s ^ Math.floor(a * 65536) * 65537 ^ Math.floor(b * 4096)) >>> 0);
}
// Which species a caller means by its tint: olive grey-green, dark evergreen oak, otherwise plane (fig when small).
function speciesOf(tint, h) {
  if (tint === C.leafOlive) return 'olive'; if (tint === C.leafPlane) return 'plane';
  const r = (tint >> 16) & 255, g = (tint >> 8) & 255, b = tint & 255;
  if (g - (r + b) / 2 < 22) return 'olive'; if (0.3 * r + 0.59 * g + 0.11 * b < 95) return 'oak';
  return h < 7 ? 'fig' : 'plane';
}
export function pine(g, x, y, z, h, rng) { return stonePine(g, x, y, z, h, plantRng(rng, 21, x, z, h)); }
export function cypress(g, x, y, z, h, rng) { return columnCypress(g, x, y, z, h, plantRng(rng, 1, x, z, h)); }
export function broadleaf(g, x, y, z, h, rng, tint = C.leafPlane) { return crownTree(g, x, y, z, h, broadRng(rng, x, z, h), SPECIES[speciesOf(tint, h)], tint); }
export function shrub(g, x, y, z, r, tint = C.leafOlive) { return bush(g, x, y, z, r, tint, plantRng(null, 0, x, z, r)); }

// The trees of a planted lot as every level of the housing must draw them (list = plantLot(lot, heightAt) of
// fabric/far.js): one generator per lot, so far lump, street-level tree and arm's-reach twigs are the same plant.
export function lotTrees(g, lot, list, heightAt, detail = 1, extras = false) {
  const r = new RNG(lot.seed ^ 0x99), was = setTreeDetail(detail), ex = setTreeExtras(extras);
  for (const t of list) {
    const y = heightAt(t[0], t[1]);
    if (t[3] === 0) cypress(g, t[0], y, t[1], t[2], r); else if (t[3] === 1) pine(g, t[0], y, t[1], t[2], r); else broadleaf(g, t[0], y, t[1], t[2], r, r.chance(0.4) ? C.leafOlive : C.leafPlane);
  }
  setTreeDetail(was); setTreeExtras(ex); return g;
}
// ---- species by name: (g, x, y, z, h, rng) ----
const named = (k) => (g, x, y, z, h, rng) => crownTree(g, x, y, z, h, plantRng(rng, 1, x, z, h), SPECIES[k], SPECIES[k].tint);
// Small fruit tree of an orchard row (kind: a key of SPECIES), lighter than a full tree.
export function fruitTree(g, x, y, z, h, kind, rng) { const sp = SPECIES[kind] || SPECIES.fig; return crownTree(g, x, y, z, h, plantRng(rng, rng ? 1 : 0, x, z, h), { ...sp, max: 16, boughs: 3, leader: false, lite: true }, sp.tint); }
export const plane = named('plane'), holmOak = named('oak'), olive = named('olive'), laurel = named('laurel'), fig = named('fig'), pomegranate = named('pomegranate');
import { palm, topiary as cutShape, hedge as hedgeRun } from './plants.js';
export function datePalm(g, x, y, z, h, rng) { return palm(g, x, y, z, h, plantRng(rng, 1, x, z, h)); }
// Clipped box or myrtle: s = height, shape 'ball' | 'cone' | 'tiers' | 'drum'.
export function topiary(g, x, y, z, s, shape = 'ball', tint = 0x3d5a2a, rng) { return cutShape(g, x, y, z, s, shape, tint, plantRng(rng, 1, x, z, s)); }
// Clipped hedge between two ground points [x, y, z].
export function hedge(g, a, b, h = 0.6, w = 0.5, tint = 0x3d5a2a) { return hedgeRun(g, a, b, h, w, tint, plantRng(null, 0, a[0] + b[0], a[2] + b[2], h)); }
import * as S from './plants2.js';
const seeded = (x, z, s, rng) => plantRng(rng, rng ? 1 : 0, x, z, s);
// Shrubs by species: r = radius of the bush; o.max caps the sprays (lighter bushes for whole gardens).
export function oleander(g, x, y, z, r = 1.2, rng, o) { return bush(g, x, y, z, r, 0x5a7046, seeded(x, z, r, rng), { pat: P.OLEANDER, top: 1.7, flex: 0.6, ...o }); }
export function roseBush(g, x, y, z, r = 0.55, rng, o) { return bush(g, x, y, z, r, 0x4f7a38, seeded(x, z, r, rng), { pat: P.ROSE, top: 1.5, flex: 0.6, ...o }); }
export function myrtle(g, x, y, z, r = 0.7, rng, o) { return bush(g, x, y, z, r, 0x3d5a2a, seeded(x, z, r, rng), { pat: P.MYRTLE, top: 1.3, flex: 0.4, ...o }); }
export function laurelBush(g, x, y, z, r = 1, rng, o) { return bush(g, x, y, z, r, 0x3f5a2c, seeded(x, z, r, rng), { pat: P.LAUREL, top: 1.7, flex: 0.5, ...o }); }
// Herbs and flowers: s = height (leaf length for acanthus).
export function acanthus(g, x, y, z, s = 0.7, rng) { return S.acanthus(g, x, y, z, s, seeded(x, z, s, rng)); }
export function lilies(g, x, y, z, s = 1.1, rng) { return S.cross(g, x, y, z, s, P.LILY, 0x5a8a40, seeded(x, z, s, rng), 2, { fb: 0, ft: 0.9, more: 1 }); }
export function wildflowers(g, x, y, z, s = 0.45, variant = 0, rng) { return S.cross(g, x, y, z, s, P.FLOWERS, 0x6f8f45, seeded(x, z, s, rng), 2, { v: variant, lean: 0.25 }); }
export function tuft(g, x, y, z, s = 0.35, tint = 0x6f8f45, rng) { return S.cross(g, x, y, z, s, P.BLADES, tint, seeded(x, z, s, rng), 2, { lean: 0.3, more: 1 }); }
export function reeds(g, x, y, z, h = 3.2, rng) { return S.reeds(g, x, y, z, h, seeded(x, z, h, rng)); }
// Flower carpet over a rectangular bed (variant 0 violets, 1 daisies, 2 thyme, 3 yellow), vine over a pergola, ivy on a wall.
export function flowerBed(g, x, y, z, hx, hz, rot = 0, variant = 0, tint = 0x4f7a38) { return S.carpet(g, x, y, z, hx, hz, rot, variant, tint, seeded(x, z, hx, null)); }
export function vine(g, a, b, w = 2.4) { return S.vine(g, a, b, w, seeded(a[0] + b[0], a[2] + b[2], w, null)); }
export function ivy(g, a, b, h = 2.2) { return S.ivy(g, a, b, h, seeded(a[0] + b[0], a[2] + b[2], h, null)); }
