// Pattern: a 16-step grid. The 24 musical keys are the rows (notes, or the drum sounds), the steps
// are the columns. Blue moves the cursor and a key toggles its note on the cursor step; with hold
// on the pattern runs and keys are recorded live. Shift + blue erases the steps the cursor passes,
// shift + ochre rotates the notes of the active section in time (both are handled by the screen).
export default {
  kind: 'seq',
  id: 'pattern',
  name: 'PATTERN',
  params: [
    { id: 'cursor', label: 'CURSOR', enc: 0, min: 0, max: 15, def: 0, wrap: true },
    // 50 % is a triplet shuffle: every second 16th is delayed by a third of a step
    { id: 'swing', label: 'SWING', enc: 1, min: 0, max: 99, def: 0, fmt: (v) => `${Math.round(v)} %` },
    { id: 'length', label: 'LENGTH', enc: 2, min: 1, max: 16, def: 16 },
    { id: 'hold', label: 'HOLD', enc: 3, options: ['OFF', 'ON'], def: 0 },
    // first step of the section that plays (the section wraps around the end of the grid)
    { id: 'start', label: 'SECTION', enc: 2, shift: true, min: 0, max: 15, def: 0, wrap: true },
    { id: 'mode', label: 'PLAY MODE', enc: 3, shift: true, options: ['FWD', 'REV', 'PING', 'RND'], def: 0 },
  ],
  presets: [],
};
