// Element lfo: an outside source moves one parameter.
//   G     tilt and shake of the device
//   MIC   level of the external input
//   ENV   the amp envelope
//   SUM   level of everything that sounds
import { DESTS, ENCS } from './lfo-value.js';

export const SOURCES = ['G', 'MIC', 'ENV', 'SUM'];

export default {
  kind: 'lfo',
  id: 'element',
  name: 'ELEMENT',
  params: [
    { id: 'source', label: 'SOURCE', enc: 0, options: SOURCES, def: 0 },
    { id: 'amount', label: 'AMOUNT', enc: 1, min: -100, max: 100, def: 100 },
    { id: 'dest', label: 'DEST', enc: 2, options: DESTS, def: 0 },
    { id: 'param', label: 'PARAMETER', enc: 3, options: ENCS, def: 0, wrap: true },
  ],
  presets: [],
};
