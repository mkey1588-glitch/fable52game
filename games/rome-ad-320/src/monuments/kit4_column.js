// Ornament library (kit4): whole columns - capital of any order, column, engaged column, pilaster.
import { M } from '../core/mats.js';
import { WHITE } from './kit4_core.js';
import { base, orderDims } from './kit4_base.js';
import { shaft4 } from './kit4_shaft.js';
import { capitalDoric } from './kit4_cap_a.js';
import { capitalIonic } from './kit4_cap_ion.js';
import { capitalCorinthian } from './kit4_cap_cor.js';
import { engage, pilaster } from './kit4_wall.js';

// capital(g, D, o): capital of any order with its foot at y = 0 on the Y axis; returns its height.
export function capital(g, D, o = {}) {
  if (o.order === 'ion') return capitalIonic(g, D, o);
  if (o.order === 'cor' || o.order === 'com' || !o.order) return capitalCorinthian(g, D, o);
  return capitalDoric(g, D, o);
}

// column4(g, H, D, o): a whole column of height H and lower diameter D standing on y = 0 on the Y axis of the
// current frame (plinth and abacus sides parallel to x and z). Returns { baseH, shaftH, capH, rTop, top }.
// o: { order: 'tus' | 'dor' | 'ion' | 'cor' | 'com', lod, shaft: [id, hex], trim: [id, hex] (base and capital),
//      flutes (default by order; 0 = smooth monolith), cable, base: 'attic' | 'ionic' | 'tuscan' | 'none', plinth }
export function column4(g, H, D, o = {}) {
  const order = o.order || 'cor', lod = o.lod || 0, d = orderDims(order, D), trim = o.trim || WHITE, sm = o.shaft || trim;
  const kind = o.base || d.base, baseH = kind === 'none' ? 0 : d.baseH, shaftH = H - baseH - d.capH;
  if (baseH) base(g, D, { kind, lod, mat: trim, plinth: o.plinth });
  g.push().translate(0, baseH, 0);
  const flutes = o.flutes ?? (sm[0] === M.PORPHYRY ? 0 : d.flutes);
  const s = shaft4(g, D, shaftH, { lod, mat: sm, flutes, doric: order === 'dor', cable: o.cable, taper: d.taper, foot: kind !== 'none' });
  g.translate(0, shaftH, 0);
  capital(g, D, { order, lod, mat: trim, rTop: s.rTop, h: d.capH });
  g.pop();
  return { baseH, shaftH, capH: d.capH, rTop: s.rTop, top: H };
}
// engaged(g, H, D, o): a column standing against the wall plane z = 0 of the current frame (axis at x = 0,
// z = o.out: 0 gives a half column, 0.25 D a three-quarter column). Options as column4.
export function engaged(g, H, D, o = {}) {
  return engage(g, (s) => { s.translate(0, 0, o.out || 0); column4(s, H, D, o); });
}
// pilaster4(g, H, W, o): a pilaster of the given order against the wall plane z = 0 (see pilaster in kit4_wall.js).
export const pilaster4 = (g, H, W, o = {}) => pilaster(g, H, W, o, { capital });
