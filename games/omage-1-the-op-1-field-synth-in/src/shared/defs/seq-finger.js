// Finger: every key holds its own step pattern; two keys play two patterns at once.

/** Steps per pattern (sixteenth notes) and notes that fit on one step. */
export const STEPS = 32;
export const POLY = 4;
/** Patterns: one per key. The synth uses the first twelve (one octave, transposed by the octave played). */
export const SLOTS = 24;
export const PLAY_MODES = ['JOIN', 'REPLACE'];

export default {
  kind: 'seq',
  id: 'finger',
  name: 'FINGER',
  params: [
    { id: 'cursor', label: 'CURSOR', enc: 0, min: 0, max: STEPS - 1, def: 0, wrap: true, fmt: (v) => String(Math.round(v) + 1) },
    // 50 = straight; above delays every second sixteenth, below pulls it early
    { id: 'swing', label: 'SWING', enc: 1, min: 25, max: 75, def: 50, fmt: (v) => `${Math.round(v)}%` },
    { id: 'length', label: 'PATTERN LENGTH', enc: 2, min: 1, max: STEPS, def: 16 },
    { id: 'hold', label: 'HOLD', enc: 3, options: ['OFF', 'ON'], def: 0 },
    // shift + blue erases the steps the cursor passes (handled by the screen)
    // JOIN layers the two patterns, REPLACE lets the newest key take over
    { id: 'mode', label: 'PLAY MODE', enc: 3, shift: true, options: PLAY_MODES, def: 0 },
  ],
  presets: [],
};
