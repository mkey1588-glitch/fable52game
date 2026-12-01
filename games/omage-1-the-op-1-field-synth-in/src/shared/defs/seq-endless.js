// Endless: a step-recorded line of notes, played back transposed by the key that is held.
import { NOTE_VALUES } from './seq-arpeggio.js';

/** Longest sequence that can be recorded. */
export const MAX_NOTES = 128;
/** Trigger patterns, one character per step: x = play the next note, . = wait. */
export const PATTERNS = [
  'x', 'x.', 'xx.', 'x.xx', 'x..x', 'xxx.', 'x.x.xx', 'x..x..x.', 'x.xx.xx.', 'x..x.x..x.x.',
  'x.x..x.x.x..x.x.', 'x...x..x..x.x...', 'xx.x.xx.x.xx.x..', 'x..x..x..x..x.x.',
  'x.xx..x.x..xx.x...x.', 'x..x.x.xx.x..x.x..xx.x.x', 'x.x.xxx..x.x..xx.xx.x..x.x.xx...',
];
export const DIRECTIONS = ['FORWARD', 'REVERSE', 'PENDULUM', 'RANDOM'];

export default {
  kind: 'seq',
  id: 'endless',
  name: 'ENDLESS',
  params: [
    { id: 'value', label: 'NOTE VALUE', enc: 0, options: NOTE_VALUES, def: 5 },
    { id: 'swing', label: 'SWING', enc: 1, min: 50, max: 75, def: 50, fmt: (v) => (v <= 50 ? 'OFF' : `${Math.round(v)}%`) },
    { id: 'pattern', label: 'TRIGGER PATTERN', enc: 2, min: 0, max: PATTERNS.length - 1, def: 0, fmt: (v) => String(Math.round(v) + 1) },
    { id: 'hold', label: 'HOLD', enc: 3, options: ['OFF', 'ON'], def: 0 },
    // shift + blue steps through the sequence by hand (handled by the screen, not a stored value)
    { id: 'rotate', label: 'ROTATE PATTERN', enc: 2, shift: true, min: 0, max: 31, def: 0 },
    { id: 'direction', label: 'DIRECTION', enc: 3, shift: true, options: DIRECTIONS, def: 0 },
  ],
  presets: [],
};
