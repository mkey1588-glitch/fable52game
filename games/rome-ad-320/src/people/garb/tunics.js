// Tunics: the forms worn in AD 320 (see index.js for who wears which).
import { definePart } from '../parts.js';
import { part } from './kit.js';
import { tunic } from './tunic.js';

const T = (name, covers, o) => definePart(name, { slot: 'garment', covers, build: part((lod) => tunic(lod, o)) });
// short, belted low with a cord, the cloth pulled up and bloused over it: workers, slaves, boys
T('tunic_short', ['torso'], { hem: 0.61, belt: 1.02, blouse: 1, ease: 0.018, full: 0.024, flare: 0.03, sleeve: 'short', send: 1.2, ph: 0.3, cord: true });
// to the knee, belted, short wide sleeves: the old plain tunic, still worn by many
T('tunic_knee', ['torso'], { hem: 0.5, belt: 1.04, blouse: 0.6, ease: 0.016, full: 0.038, flare: 0.035, sleeve: 'short', ph: 1.1 });
// to the knee, belted, long tight sleeves with a cuff: the normal tunic of men by now
T('tunic_long', ['torso', 'uarms', 'farms'], { hem: 0.47, belt: 1.04, blouse: 0.55, ease: 0.016, full: 0.038, flare: 0.035, sleeve: 'long', ph: 2.3 });
// the dalmatic: wide, unbelted, broad sleeves to the forearm, to the calf
T('dalmatic', ['torso', 'uarms'], { hem: 0.36, belt: 0, ease: 0.022, full: 0.03, flare: 0.03, sleeve: 'wide', ph: 0.8, sway: 0.4 });
// women: the long tunic girded under the breast, tight sleeves; and the women's dalmatic to the instep
T('tunic_f', ['torso', 'uarms', 'farms', 'thighs'], { build: 'f', hem: 0.075, belt: 1.19, blouse: 0.4, ease: 0.014, full: 0.03, flare: 0.028, sleeve: 'long', ph: 1.9, cord: true, dip: 0.012, sway: 0.35 });
T('dalmatic_f', ['torso', 'uarms', 'thighs'], { build: 'f', hem: 0.09, belt: 0, ease: 0.02, full: 0.03, flare: 0.022, sleeve: 'wide', ph: 2.7, dip: 0.012, sway: 0.35 });
// a nursing mother's: the long tunic unfastened and let down from the left shoulder
T('tunic_nursing', ['thighs'], { build: 'f', hem: 0.08, belt: 1.19, blouse: 0.5, ease: 0.014, full: 0.03, flare: 0.028, sleeve: 'none', ph: 0.9, cord: true, dip: 0.012, sway: 0.35, bare: 'L' });
// children: short, loose, unbelted
T('tunic_child', ['torso'], { hem: 0.57, belt: 0, ease: 0.026, full: 0.022, flare: 0.06, sleeve: 'short', send: 1.19, ph: 2.9 });
