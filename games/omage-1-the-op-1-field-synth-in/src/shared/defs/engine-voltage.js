// Voltage: four free-running oscillator pairs on an unsteady supply. Each pair is a master with a
// hard-synced saw riding on it; modulation raises the sync ratio and then folds the sum. Ground noise
// is supply dirt: pitch jitter, mains ripple, hum and hiss. The phase filter is a chain of all-passes
// mixed with the dry signal (moving notches under a soft low-pass). Detune spreads and drifts the pairs.

/** Sync ratio (slave / master frequency) for a modulation value. */
export function syncRatio(mod) { return 1 + 4.6 * Math.pow(mod / 99, 1.5); }

/** Fold amount 0..1 for a modulation value (the folder only comes in over the upper half). */
export function foldAmount(mod) { const x = (mod / 99 - 0.45) / 0.55; return x < 0 ? 0 : x; }

/** Spread of the outer pair in cents (each way) for a detune value. */
export function spreadCents(detune) { return 55 * Math.pow(detune / 99, 1.6); }

/** Centre frequency of the phase filter in Hz at middle C. */
export function phaseHz(v) { return 110 * Math.pow(2, (v / 99) * 7.2); }

export default {
  kind: 'engine',
  id: 'voltage',
  name: 'VOLTAGE',
  params: [
    { id: 'mod', label: 'MODULATION', enc: 0, min: 0, max: 99, def: 30 },
    { id: 'ground', label: 'GROUND NOISE', enc: 1, min: 0, max: 99, def: 14 },
    { id: 'phase', label: 'PHASE FILTER', enc: 2, min: 0, max: 99, def: 62 },
    { id: 'detune', label: 'DETUNE', enc: 3, min: 0, max: 99, def: 22 },
  ],
  presets: [
    {
      name: 'MAINS LEAD',
      params: { mod: 44, ground: 16, phase: 72, detune: 18 },
      env: { attack: 1, decay: 46, sustain: 78, release: 24, playMode: 2, portamento: 20 },
      fx: { type: 'delay', params: { range: 3, speed: 50, feedback: 36, level: 26 } },
    },
    {
      name: 'BROWNOUT',
      params: { mod: 12, ground: 36, phase: 46, detune: 64 },
      env: { attack: 40, decay: 62, sustain: 88, release: 56 },
      fx: { type: 'grid', params: { x: 74, y: 86, feedback: 62, mix: 30 } },
    },
    {
      name: 'ARC BITE',
      params: { mod: 90, ground: 8, phase: 84, detune: 12 },
      env: { attack: 0, decay: 34, sustain: 55, release: 16 },
    },
    {
      name: 'FUSE BASS',
      params: { mod: 24, ground: 5, phase: 34, detune: 9 },
      env: { attack: 0, decay: 40, sustain: 70, release: 12, playMode: 1 },
    },
    {
      name: 'HUM CHOIR',
      params: { mod: 4, ground: 62, phase: 56, detune: 82 },
      env: { attack: 46, decay: 66, sustain: 92, release: 60 },
      fx: { type: 'delay', params: { range: 4, speed: 50, feedback: 50, level: 32 } },
    },
    {
      name: 'LIVE WIRE',
      params: { mod: 68, ground: 44, phase: 92, detune: 38 },
      env: { attack: 2, decay: 50, sustain: 80, release: 30 },
    },
    {
      name: 'SOFT COIL',
      params: { mod: 0, ground: 3, phase: 50, detune: 30 },
      env: { attack: 0, decay: 44, sustain: 22, release: 36 },
      fx: { type: 'delay', params: { range: 3, speed: 50, feedback: 40, level: 30 } },
    },
    {
      name: 'SPARK KEYS',
      params: { mod: 56, ground: 12, phase: 66, detune: 24 },
      env: { attack: 0, decay: 38, sustain: 30, release: 28 },
    },
    {
      name: 'SAG ORGAN',
      params: { mod: 18, ground: 24, phase: 97, detune: 50 },
      env: { attack: 4, decay: 30, sustain: 96, release: 18 },
    },
    {
      name: 'DEAD CELL',
      params: { mod: 99, ground: 82, phase: 38, detune: 96 },
      env: { attack: 8, decay: 60, sustain: 85, release: 44 },
      fx: { type: 'cwo', params: { freq: 38, delay: 60, feedback: 40, sideband: 60 } },
    },
  ],
};
