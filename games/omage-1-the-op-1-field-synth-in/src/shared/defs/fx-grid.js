// Grid: eight short delay lines wired through a feedback matrix, a small metal box that grows into
// a plate. Four lines follow the X size and four the Y size; Z is how much goes round again.
//   x, y      line lengths, 0.9 ms .. 54 ms base (logarithmic); small = pitched and metallic, large = plate
//   feedback  loop gain; the ring-out is capped at about twelve seconds
//   mix       dry / wet balance (equal power)

/** Stretch of each line relative to its axis size: X lines, then Y lines. */
export const X_RATIOS = [1, 1.297, 1.613, 1.931];
export const Y_RATIOS = [1.089, 1.373, 1.709, 2.053];

/** Base line length in seconds for a size value. */
export function sizeSeconds(size) {
  const v = size <= 0 ? 0 : size >= 99 ? 1 : size / 99;
  return 0.0009 * Math.pow(60, v);
}

/** Loop gain for a feedback value. */
export function loopGain(feedback) {
  const f = feedback <= 0 ? 0 : feedback >= 99 ? 1 : feedback / 99;
  return 0.985 * (1 - (1 - f) * (1 - f));
}

export default {
  kind: 'fx',
  id: 'grid',
  name: 'GRID',
  params: [
    { id: 'x', label: 'X', enc: 0, min: 0, max: 99, def: 58 },
    { id: 'y', label: 'Y', enc: 1, min: 0, max: 99, def: 66 },
    { id: 'feedback', label: 'FEEDBACK', enc: 2, min: 0, max: 99, def: 60 },
    { id: 'mix', label: 'MIX', enc: 3, min: 0, max: 99, def: 35 },
  ],
  presets: [],
};
