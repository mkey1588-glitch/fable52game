// Midi lfo: continuous controllers 1 to 4 each move one parameter. An encoder picks the parameter
// its controller moves; with shift it picks the destination module.
import { DESTS, ENCS } from './lfo-value.js';

/** Controller number of each of the four slots. */
export const CONTROLLERS = [1, 2, 3, 4];

export default {
  kind: 'lfo',
  id: 'midi',
  name: 'MIDI',
  params: [
    { id: 'p1', label: 'PARAMETER 1', enc: 0, options: ENCS, def: 0, wrap: true },
    { id: 'p2', label: 'PARAMETER 2', enc: 1, options: ENCS, def: 1, wrap: true },
    { id: 'p3', label: 'PARAMETER 3', enc: 2, options: ENCS, def: 2, wrap: true },
    { id: 'p4', label: 'PARAMETER 4', enc: 3, options: ENCS, def: 3, wrap: true },
    { id: 'd1', label: 'DESTINATION 1', enc: 0, shift: true, options: DESTS, def: 0 },
    { id: 'd2', label: 'DESTINATION 2', enc: 1, shift: true, options: DESTS, def: 0 },
    { id: 'd3', label: 'DESTINATION 3', enc: 2, shift: true, options: DESTS, def: 1 },
    { id: 'd4', label: 'DESTINATION 4', enc: 3, shift: true, options: DESTS, def: 2 },
  ],
  presets: [],
};
