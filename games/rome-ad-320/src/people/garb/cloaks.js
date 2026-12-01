// Cloaks: hooded capes (cape.js) and the pinned and draped ones (drape.js).
import { definePart } from '../parts.js';
import { part } from './kit.js';
import { cape } from './cape.js';
import { pinned } from './drape.js';
import { palla, veil } from './mantle.js';
import { toga } from './toga.js';

const C = (name, o) => { definePart(name, { slot: 'over', build: part((lod) => cape(lod, { ...o, hood: 'down' })) });
  definePart(name + '_up', { slot: 'over', covers: ['hair'], build: part((lod) => cape(lod, { ...o, hood: 'up' })) }); };
C('paenula', { hem: 0.43, rise: 0.27, ph: 0.5 });        // the travelling cape of everyone, to the knee
C('birrus', { hem: 0.8, rise: 0.09, ph: 1.4 });         // shorter, of better cloth
C('cape', { hem: 1.13, rise: 0.02, ph: 2.2 });          // the shoulder cape with its hood (cucullus)
// pinned on the right shoulder: the soldier's sagum, the official's long chlamys with its tablion
definePart('sagum', { slot: 'over', build: part((lod) => pinned(lod, { hem: 0.45, lift: 0.16, ph: 0.9 })) });
definePart('chlamys', { slot: 'over', build: part((lod) => pinned(lod, { hem: 0.2, lift: 0.14, tablion: true, ph: 1.9 })) });
// women: the mantle over the shoulders, or drawn over the head; the short veil alone
definePart('palla', { slot: 'over', build: part((lod) => palla(lod, { ph: 0.4 })) });
definePart('palla_veil', { slot: 'over', covers: ['hair'], build: part((lod) => palla(lod, { ph: 1.3, veil: true })) });
definePart('veil', { slot: 'head', covers: ['hair'], build: part((lod) => veil(lod)) });
// the toga of senators and magistrates; with the purple border of office
definePart('toga', { slot: 'over', build: part((lod) => toga(lod)) });
definePart('toga_praetexta', { slot: 'over', build: part((lod) => toga(lod, { praetexta: true })) });
