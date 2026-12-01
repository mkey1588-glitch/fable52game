// Hold: keys below the break point stay on after they are released; keys above play normally.
import { NOTE_NAMES } from '../constants.js';

/** Notes shown on the screen's keyboard strips: six octaves from F1. */
export const STRIP_LOW = 29;
export const STRIP_NOTES = 72;

export const noteName = (n) => NOTE_NAMES[((n % 12) + 12) % 12] + (Math.floor(n / 12) - 1);

export default {
  kind: 'seq',
  id: 'hold',
  name: 'HOLD',
  params: [
    // lowest note that is not held
    { id: 'break', label: 'BREAK POINT', enc: 0, min: STRIP_LOW, max: STRIP_LOW + STRIP_NOTES, def: 77, fmt: (v) => noteName(Math.round(v)) },
    // MONO keeps one note, POLY keeps the chord
    { id: 'mode', label: 'MONO / POLY', enc: 1, options: ['MONO', 'POLY'], def: 1 },
    { id: 'transpose', label: 'TRANSPOSE', enc: 2, min: -24, max: 24, def: 0, fmt: (v) => (v > 0 ? '+' : '') + Math.round(v) },
    { id: 'hold', label: 'HOLD', enc: 3, options: ['OFF', 'ON'], def: 1 },
  ],
  presets: [],
};
