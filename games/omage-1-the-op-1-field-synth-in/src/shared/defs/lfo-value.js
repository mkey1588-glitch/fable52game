// Value lfo: one waveform sent to one parameter. Speed follows the tempo; the destination list
// offers every target twice, free running on the beat or restarted by each key.
// This file also holds what the lfo modules share: destination lists, the speed scale and the fade.

/** Destination modules. MAIN addresses the whole voice: see MAIN_PARAMS. */
export const DESTS = ['ENGINE', 'ENVELOPE', 'FX', 'MAIN'];
/** A destination parameter is named by the encoder that edits it on the destination's own page. */
export const ENCS = ['BLUE', 'OCHRE', 'GRAY', 'ORANGE'];
/** What the four encoder colours mean on MAIN: pitch (an octave), pitch in semitone steps, fine pitch, volume. */
export const MAIN_PARAMS = ['PITCH', 'STEP', 'FINE', 'VOLUME'];
export const SHAPES = ['SQUARE', 'RAMP', 'SAW', 'SINE'];
export const VALUE_DESTS = [...DESTS, ...DESTS.map((d) => d + ' KEY')];

/**
 * Lfo cycles per beat. The speed scale works like semitones: 48 is one cycle per beat and twelve
 * steps double the rate. With fine at 0, steps 0, 5 and 7 of every octave are exact straight,
 * dotted and triplet note values.
 */
export function cyclesPerBeat(speed, fine = 0) {
  const s = speed - 48;
  if (!fine) {
    const o = Math.floor(s / 12), r = s - o * 12;
    if (r === 0) return Math.pow(2, o);
    if (r === 5) return (Math.pow(2, o) * 4) / 3;
    if (r === 7) return Math.pow(2, o) * 1.5;
  }
  return Math.pow(2, (s + fine / 100) / 12);
}

const NOTE_VALUES = ['4 BARS', '2 BARS', '1 BAR', '1/2', '1/4', '1/8', '1/16', '1/32', '1/64'];

/** Note value of one lfo cycle when the speed sits on one ('1/8', '1/4T', '1/8D'), otherwise ''. */
export function speedLabel(speed, fine = 0) {
  if (fine) return '';
  const s = speed - 48, o = Math.floor(s / 12), r = s - o * 12;
  if (r === 0) return NOTE_VALUES[o + 4] || '';
  if (r === 7 && o >= -1) return NOTE_VALUES[o + 4] + 'T';
  if (r === 5 && o >= -2 && o <= 3) return NOTE_VALUES[o + 5] + 'D';
  return '';
}

/** Waveform value (-1..1) at phase 0..1. */
export function shapeAt(shape, ph) {
  switch (shape | 0) {
    case 0: return ph < 0.5 ? 1 : -1;
    case 1: return 2 * ph - 1;
    case 2: return 1 - 2 * ph;
    default: return Math.sin(ph * 6.283185307179586);
  }
}

/** Length in seconds of the depth fade for an envelope value (-100..100, the sign picks in or out). */
export function fadeSeconds(env) {
  return 0.04 * Math.pow(2, (env < 0 ? -env : env) * 0.07);
}

export default {
  kind: 'lfo',
  id: 'value',
  name: 'VALUE',
  params: [
    { id: 'speed', label: 'SPEED', enc: 0, min: 0, max: 99, def: 48 },
    { id: 'fine', label: 'SPEED FINE', enc: 0, shift: true, min: -50, max: 50, def: 0 },
    { id: 'amount', label: 'AMOUNT', enc: 1, min: 0, max: 100, def: 34 },
    { id: 'dest', label: 'DEST', enc: 2, options: VALUE_DESTS, def: 0 },
    { id: 'param', label: 'PARAMETER', enc: 3, options: ENCS, def: 0, wrap: true },
    // changed by tapping the blue encoder
    { id: 'shape', label: 'SHAPE', enc: 0, tap: true, options: SHAPES, def: 3, wrap: true },
  ],
  presets: [],
};
