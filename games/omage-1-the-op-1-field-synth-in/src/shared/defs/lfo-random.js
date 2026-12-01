// Random lfo: a new random level on every cycle of a tempo-locked clock, sent to one parameter.
// The envelope fades the modulation in (positive) or out (negative) after each key.
import { DESTS, ENCS } from './lfo-value.js';

export default {
  kind: 'lfo',
  id: 'random',
  name: 'RANDOM',
  params: [
    { id: 'speed', label: 'SPEED', enc: 0, min: 0, max: 99, def: 60 },
    { id: 'amount', label: 'AMOUNT', enc: 1, min: 0, max: 100, def: 34 },
    { id: 'dest', label: 'DEST', enc: 2, options: DESTS, def: 0 },
    { id: 'envelope', label: 'ENVELOPE', enc: 3, min: -100, max: 100, def: 0 },
    // stepped by tapping the orange encoder (or shift + turn)
    { id: 'param', label: 'PARAMETER', enc: 3, shift: true, tap: true, options: ENCS, def: 0, wrap: true },
  ],
  presets: [],
};
