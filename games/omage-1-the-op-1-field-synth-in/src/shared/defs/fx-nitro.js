// Nitro: two resonant filters in series, a low cut ("lows") and a high cut ("highs"), with an
// envelope follower that opens them on loud input and a feedback control that raises the
// resonance of both and drives the signal harder into them.
//   lows      low-cut frequency (0 = fully open at the bottom)
//   follow    how far the input level pushes both frequencies up (highs twice as far as lows)
//   feedback  resonance (Q) and drive
//   highs     high-cut frequency (99 = fully open at the top)
const c = (v) => (v > 0 ? (v < 99 ? v : 99) : 0);

/** Low-cut frequency in Hz for a lows value. */
export function lowsHz(v) { return 16 * Math.pow(2, (c(v) / 99) * 9.3); }

/** High-cut frequency in Hz for a highs value. */
export function highsHz(v) { return 60 * Math.pow(2, (c(v) / 99) * 8.3); }

/** Resonance (Q) for a feedback value. */
export function resonance(v) { return 0.6 * Math.pow(30, c(v) / 99); }

/** Octaves the high cut rises at full follow and full input level. */
export const FOLLOW_OCT = 5;

export default {
  kind: 'fx',
  id: 'nitro',
  name: 'NITRO',
  params: [
    { id: 'lows', label: 'LOWS', enc: 0, min: 0, max: 99, def: 10 },
    { id: 'follow', label: 'FREQ FOLLOW', enc: 1, min: 0, max: 99, def: 40 },
    { id: 'feedback', label: 'FEEDBACK', enc: 2, min: 0, max: 99, def: 50 },
    { id: 'highs', label: 'HIGHS', enc: 3, min: 0, max: 99, def: 60 },
  ],
  presets: [],
};
