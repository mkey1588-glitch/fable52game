// Tombola: every key drops a note into a rotating drum. The notes bounce around under gravity and
// sound each time they hit a wall. Shift + blue turns the drum by hand (manual mode, set by the screen).

const SIDES = [8, 7, 6, 5, 4, 3];
const MAX_OPEN = 0.62;

// Shape runs through the polygons from octagon to triangle, ten values each. Inside a polygon the
// walls open up at the corners (so notes can fall out); the direction alternates so that neighbouring
// values are always similarly open: 20 = closed hexagon, 29 = open hexagon, 30 = open pentagon ...
/** Number of walls for a shape value. */
export function tombolaSides(shape) {
  const v = shape >= 0 ? (shape < 59 ? shape | 0 : 59) : 0;
  return SIDES[(v / 10) | 0];
}
/** Part of every side that is missing (0 = closed drum). */
export function tombolaOpen(shape) {
  const v = shape >= 0 ? (shape < 59 ? shape | 0 : 59) : 0, b = (v / 10) | 0, j = v % 10;
  return (((b & 1) ? 9 - j : j) / 9) * MAX_OPEN;
}

export default {
  kind: 'seq',
  id: 'tombola',
  name: 'TOMBOLA',
  params: [
    // 1 = one turn in 32 beats; negative turns the other way
    { id: 'speed', label: 'ROTATION', enc: 0, min: -9, max: 9, def: 2 },
    { id: 'heavy', label: 'HEAVINESS', enc: 1, min: 0, max: 99, def: 50 },
    { id: 'shape', label: 'SHAPE', enc: 2, min: 0, max: 59, def: 20 },
    { id: 'bounce', label: 'BOUNCINESS', enc: 3, min: 0, max: 99, def: 50 },
    { id: 'manual', label: 'MANUAL', enc: 0, shift: true, options: ['OFF', 'ON'], def: 0 },
  ],
  presets: [],
};
