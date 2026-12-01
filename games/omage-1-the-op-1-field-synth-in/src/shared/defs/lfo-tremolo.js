// Tremolo lfo: one oscillator moves pitch and volume. Both amounts can be negative, which turns
// the shape upside down. The envelope fades the effect in (positive) or out (negative) after a key.
export const TREMOLO_SHAPES = ['SINE', 'SAW', 'EXP', 'SQUARE', 'BLIP'];

/** Rate in Hz: 0.125 Hz at speed 0, doubling every twelve steps (60 = 4 Hz). fine is in hundredths of a step. */
export function tremoloHz(speed, fine = 0) {
  return 0.125 * Math.pow(2, (speed + fine / 100) / 12);
}

/** Waveform value (-1..1) at phase 0..1. */
export function tremoloShape(shape, ph) {
  switch (shape | 0) {
    case 1: return 1 - 2 * ph;
    case 2: return 2 * Math.exp(-6 * ph) - 1;
    case 3: return ph < 0.5 ? 1 : -1;
    case 4: return ph < 0.12 ? 1 : -1;
    default: return Math.sin(ph * 6.283185307179586);
  }
}

/** Pitch swing in semitones for a pitch amount (-100..100): gentle at first, an octave at the ends. */
export function tremoloSemitones(amount) {
  const a = amount / 100;
  return (a < 0 ? -a : a) * a * 12;
}

export default {
  kind: 'lfo',
  id: 'tremolo',
  name: 'TREMOLO',
  params: [
    { id: 'speed', label: 'SPEED', enc: 0, min: 0, max: 99, def: 64 },
    { id: 'fine', label: 'SPEED FINE', enc: 0, shift: true, min: -50, max: 50, def: 0 },
    { id: 'pitch', label: 'PITCH', enc: 1, min: -100, max: 100, def: 12 },
    { id: 'volume', label: 'VOLUME', enc: 2, min: -100, max: 100, def: 40 },
    { id: 'envelope', label: 'ENVELOPE', enc: 3, min: -100, max: 100, def: 0 },
    { id: 'shape', label: 'SHAPE', enc: 3, shift: true, options: TREMOLO_SHAPES, def: 0, wrap: true },
  ],
  presets: [],
};
