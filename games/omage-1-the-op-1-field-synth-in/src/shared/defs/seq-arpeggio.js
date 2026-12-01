// Arpeggio: plays the held notes one after another on the beat grid.

export const NOTE_VALUES = ['1/1', '1/2', '1/2T', '1/4', '1/4T', '1/8', '1/8T', '1/16', '1/16T', '1/32'];
/** Step length in beats (quarter notes) for each note value. */
export const NOTE_BEATS = [4, 2, 4 / 3, 1, 2 / 3, 1 / 2, 1 / 3, 1 / 4, 1 / 6, 1 / 8];
/** Trigger modes: the order in which the held notes are played. ALL plays them together. */
export const MODES = ['UP', 'DOWN', 'UP-DN', 'PLAYED', 'RANDOM', 'ALL'];
/** Trigger patterns, one character per step: x = play, - = rest. */
export const TRIGGERS = ['x', 'x-', 'xx-', 'x-xx', 'x--x', 'xxx-', 'x-x-xx', 'x--x-x', 'xx-x-xx-', 'x--x--x-', 'x-xxx-x-', 'x---x-xx'];

export default {
  kind: 'seq',
  id: 'arpeggio',
  name: 'ARPEGGIO',
  params: [
    { id: 'value', label: 'NOTE VALUE', enc: 0, options: NOTE_VALUES, def: 5 },
    { id: 'mode', label: 'TRIGGER MODE', enc: 1, options: MODES, def: 0 },
    { id: 'pattern', label: 'TRIGGER PATTERN', enc: 2, min: 0, max: TRIGGERS.length - 1, def: 0, fmt: (v) => String(Math.round(v) + 1) },
    { id: 'hold', label: 'HOLD', enc: 3, options: ['OFF', 'ON'], def: 0 },
    // note length in 24ths of a step (24 = notes touch)
    { id: 'length', label: 'NOTE LENGTH', enc: 0, shift: true, min: 1, max: 24, def: 12 },
    // 1 as played, 2 two octaves, 3 three octaves, 4 every note followed by its octave
    { id: 'type', label: 'TYPE', enc: 1, shift: true, min: 1, max: 4, def: 1 },
    // what a rest in the trigger pattern does: the next note waits, or is passed over
    { id: 'rest', label: 'PAUSE / SKIP', enc: 2, shift: true, options: ['PAUSE', 'SKIP'], def: 0 },
    { id: 'swing', label: 'SWING', enc: 3, shift: true, min: 50, max: 75, def: 50, fmt: (v) => `${Math.round(v)}%` },
  ],
  presets: [],
};
