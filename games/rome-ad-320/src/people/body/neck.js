// The neck: from inside the top of the trunk to under the skull and the jaw, with the two muscles that run from
// behind the ears to the pit of the throat, the larynx, and the furrow of the nape.
import { SkinGeo, CLS, SLOT, autoSkin } from '../skin.js';
import { definePart } from '../parts.js';
import { sm, gs, table, sheet, coarse, TAU } from './util.js';
import { SKIN_BODY } from './limbs.js';

// [y, half-width, front z, back z]
const NECK = [[1.41, 0.060, 0.058, -0.062], [1.45, 0.058, 0.060, -0.060], [1.48, 0.052, 0.057, -0.053], [1.50, 0.050, 0.056, -0.050], [1.53, 0.050, 0.052, -0.052], [1.56, 0.052, 0.046, -0.058], [1.59, 0.052, 0.040, -0.062]];
function field(y, a) {
  const aa = Math.abs(a > Math.PI ? a - TAU : a), scm = 0.28 + 1.75 * sm(1.43, 1.575, y);                    // the muscle swings from the front (low) to behind the ear (high)
  let d = 0.0032 * gs(aa - scm, 0.2) * sm(1.42, 1.45, y);
  d += 0.003 * gs(y - 1.494, 0.014) * gs(aa, 0.28) - 0.003 * gs(y - 1.447, 0.016) * gs(aa, 0.2);             // larynx, the hollow above the breastbone
  d -= 0.0025 * gs(aa - Math.PI, 0.16) * sm(1.47, 1.5, y) - 0.002 * gs(aa - Math.PI + 0.45, 0.25) * sm(1.46, 1.5, y);   // the furrow of the nape between the two cords
  d -= 0.002 * gs(aa - 1.0, 0.3) * gs(y - 1.5, 0.03);                                                        // the hollow behind the muscle at the side
  d += 0.005 * gs(aa - 2.2, 0.55) * sm(1.535, 1.47, y);                                                      // the edge of the trapezius running up into the neck
  return d;
}
definePart('neck', { region: 'neck', build(lod) {
  const g = new SkinGeo(); g.mat(CLS.SKIN, SLOT.SKIN, SKIN_BODY, 0);
  const ys = [[1.415, 1.438, 1.458, 1.476, 1.494, 1.512, 1.53, 1.55, 1.57, 1.588], [1.42, 1.47, 1.52, 1.58], [1.43, 1.575]][lod], cols = [16, 8, 5][lod];
  sheet(g, ys.length, cols + 1, (i, j) => {
    const y = ys[i], a = Math.PI + TAU * j / cols, c = Math.cos(a), s = Math.sin(a), w = table(NECK, y, 1), rz = c >= 0 ? table(NECK, y, 2) : -table(NECK, y, 3);
    const r = 1 / Math.hypot(c / rz, s / w) + (lod < 2 ? field(y, a) : 0), x = s * r, z = c * r;
    return [x, y, z, j / cols, y, autoSkin('head', x, y, z)];
  });
  return coarse(g, lod).normals().finish();
} });
