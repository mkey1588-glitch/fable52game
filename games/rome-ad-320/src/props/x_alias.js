// Convenience names: one builder that picks among close relatives by variant.
import { category, PROPS, INFO } from './reg.js';

// An amphora of the kind asked for. variant: 'wine' (default), 'oil', 'african', 'aegean'
category('vessels')('amphora', { grip: [[0.07, 0.4, 0, 0, 1, 0]], carry: 'shoulder', mass: 16 }, (g, o, L) => {
  const name = 'amphora_' + (INFO['amphora_' + o.variant] ? o.variant : 'wine'); PROPS[name](g, { ...o, lod: L, variant: undefined });
});
// A cup of wine: the red-slipped cup (default) or, variant: 'glass', the conical glass beaker.
category('food')('wine_cup', { grip: [[0.05, 0.035, 0, 0, 0, 1]], mass: 0.5 }, (g, o, L) => PROPS[o.variant === 'glass' ? 'glass_beaker' : 'cup'](g, { ...o, lod: L, variant: undefined, fill: o.fill || 'wine' }));
