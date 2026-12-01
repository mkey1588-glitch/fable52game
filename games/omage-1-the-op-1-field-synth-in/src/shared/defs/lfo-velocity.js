// Velocity lfo: how hard the last key was played moves one parameter and, separately, the volume.
import { DESTS, ENCS } from './lfo-value.js';

export default {
  kind: 'lfo',
  id: 'velocity',
  name: 'VELOCITY',
  params: [
    { id: 'amount', label: 'AMOUNT', enc: 0, min: -100, max: 100, def: 30 },
    { id: 'volume', label: 'VOLUME', enc: 1, min: -100, max: 100, def: 50 },
    { id: 'dest', label: 'DEST', enc: 2, options: DESTS, def: 0 },
    { id: 'param', label: 'PARAMETER', enc: 3, options: ENCS, def: 0, wrap: true },
  ],
  presets: [],
};
