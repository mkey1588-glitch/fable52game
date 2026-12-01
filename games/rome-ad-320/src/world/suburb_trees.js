// Plants of the landscape. The trees and bushes are the vegetation builders' (flora/trees.js), chosen and seeded
// here; lump() is for the masses that are not plants - mounds, ricks, heaps, domes. Pure.
import { RNG } from '../core/util.js';
import { pine, cypress, plane, holmOak, olive, fruitTree, laurelBush } from '../flora/trees.js';

// Surface of revolution with shared rings: rings = [[radius, y], ...] bottom to top. (segs + 1) vertices per ring.
export function lump(g, x, y, z, rings, segs, ao0 = 0.6, ao1 = 1) {
  const n = rings.length, base = g.nv, w = segs + 1;
  for (let k = 0; k < n; k++) {
    const a = rings[Math.max(0, k - 1)], b = rings[Math.min(n - 1, k + 1)], dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1;
    const nr = dy / l, ny = -dr / l, [r, h] = rings[k];
    g.ao(ao0 + (ao1 - ao0) * k / (n - 1));
    for (let s = 0; s <= segs; s++) { const an = s / segs * Math.PI * 2 + k * 0.4, c = Math.cos(an), sn = Math.sin(an); g.v(x + c * r, y + h, z + sn * r, c * nr, ny, sn * nr, an * r, h); }
  }
  for (let k = 0; k < n - 1; k++) for (let s = 0; s < segs; s++) {
    const a = base + k * w + s, b = a + 1, c = a + w, d = c + 1; g.tri(a, c, b); g.tri(b, c, d);
  }
  g.ao(1);
}
// A tree of the layout by the vegetation builders (flora/trees.js): t 0 cypress, 1 stone pine, 2 broadleaf (plane,
// or holm oak for one seed in three), 3 plane of the river bank, 4 olive. The caller chooses the level with
// setTreeDetail: far massing (0) and the full tree (1) grow from the same seed, so the one turns into the other.
export function plantTree(g, t, x, y, z, h, seed) {
  const r = new RNG(seed || 1);
  if (t === 0) cypress(g, x, y, z, h, r); else if (t === 1) pine(g, x, y, z, h, r); else if (t === 4) olive(g, x, y, z, h, r);
  else if (t === 2 && seed % 3 === 0) holmOak(g, x, y, z, h, r); else plane(g, x, y, z, h, r);
}
// A lighter tree for rows and hedges - orchards, olive yards, hedgerow oaks. kind: 'olive' | 'fig' | 'pomegranate' | 'oak' | 'plane' | 'laurel'.
export function smallTree(g, kind, x, y, z, h, seed) { fruitTree(g, x, y, z, h, kind, new RNG(seed || 1)); }
// A bush of the hedgerows and the waste: a dark mass with a few sprays of leaves (r = radius, h = height).
export function wildBush(g, x, y, z, r, h, seed) { laurelBush(g, x, y - 0.1, z, r, new RNG(seed || 1), { max: 5, top: h / r, flex: 0.3 }); }
