// Field furniture, second part: the hedges. Along the boundaries of plots that the shader paints as hedge, and
// along the borders of regions (lanes between hedges, belts of trees, willows on the ditches). Pure.
import { fieldAt, fieldToWorld, warp, vn, hI } from './suburb_fields.js';
import { plantTree, smallTree, wildBush } from './suburb_trees.js';

// fields: Map of the plots touching the cell; border: sample points within 18 m of a region border (6 m grid).
// Returns how many things were planted.
export function hedges(g, fields, border, inCell, free, heightAt) {
  let n = 0;
  const plant = (x, z, nb, k, big) => {
    const y = heightAt(x, z);
    const jx = (hI(Math.round(x * 3), Math.round(z * 3)) - 0.5) * 1.4, jz = (hI(Math.round(z * 3), Math.round(x * 3) + 9) - 0.5) * 1.4, v = hI(Math.round(x * 5), Math.round(z * 7));
    const seed = (Math.round(x * 31) ^ Math.round(z * 17) * 977) >>> 0;
    if (k < (big ? 0.4 : 0.12)) {                                    // hedgerow oak or elm-like plane, the odd pine
      const h = (big ? 6 : 5.5) + 7 * v;
      if (k < 0.02) plantTree(g, 1, x + jx, y - 0.1, z + jz, h + 5, seed); else smallTree(g, v < 0.5 ? 'oak' : 'plane', x + jx, y - 0.1, z + jz, h, seed);
    } else wildBush(g, x + jx, y, z + jz, 0.8 + 1.5 * nb * (0.5 + v), 1.1 + 2.6 * v * (0.4 + nb), seed);
    n++;
  };
  for (const F of fields.values()) {
    const fx0 = (F.lou - F.uoff) * F.wk, fx1 = (F.hiu - F.uoff) * F.wk, fy0 = F.lo * F.FH, fy1 = F.hi * F.FH;
    // each plot plants its lower two sides; its neighbours plant the others
    for (const [bh, band] of [[hI(F.k, F.salt + 301), true], [hI(F.ki, F.s2i + 401), false]]) {
      if (bh >= 0.34) continue;
      const t0 = band ? fx0 : fy0, t1 = band ? fx1 : fy1;
      for (let t = Math.ceil(t0 / 2.2) * 2.2; t < t1; t += 2.2) {
        if (vn(t * 0.021, bh * 53) < 0.25) continue;                 // a gap
        const p = fieldToWorld(F, band ? t : fx0, band ? fy0 : t); if (!inCell(p[0], p[1]) || !free(p[0], p[1])) continue;
        const G = fieldAt(p[0], p[1]); if (G.site[0] !== F.site[0] || G.site[1] !== F.site[1] || G.eR < 6) continue;
        plant(p[0], p[1], vn(t * 0.11, bh * 97), hI(Math.round(t / 2.2), F.k * 7 + F.ki * 13 + (band ? 1 : 2)), false);
      }
    }
  }
  for (const [bx, bz] of border) for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
    const gx = Math.round(bx / 2) + i, gz = Math.round(bz / 2) + j, x = (gx + 0.2 + 0.6 * hI(gx, gz + 7)) * 2, z = (gz + 0.2 + 0.6 * hI(gx + 3, gz)) * 2;
    if (!inCell(x, z) || !free(x, z)) continue;
    const G = fieldAt(x, z), ph = G.ph, w = warp(x, z), nr = vn(w[0] * 0.09 + ph * 31, w[1] * 0.09 + ph * 31), k = hI(gx + 31, gz + 57);
    if (ph < 0.4) { if (G.eR > 2.1 && G.eR < 4.6 + 2 * nr && vn(w[0] * 0.016 + ph * 9, w[1] * 0.016 + ph * 9) > 0.375 && k < 0.7) plant(x, z, nr, k * 1.4 % 1, false); }
    else if (ph < 0.62) { if (G.eR < 3.2 + 3 * nr && k < 0.6) plant(x, z, nr, k * 1.6 % 1, true); }
    else if (ph < 0.8 && G.eR > 1.2 && G.eR < 3.5 && k < 0.06) { smallTree(g, 'plane', x, heightAt(x, z) - 0.1, z, 7 + 5 * nr, (gx * 7919 ^ gz * 104729) >>> 0); n++; }
  }
  return n;
}
