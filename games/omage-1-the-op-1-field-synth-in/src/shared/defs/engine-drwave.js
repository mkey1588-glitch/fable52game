// Dr Wave: a short wave (sine, triangle, saw or square) is restarted on every cycle of the note and
// faded out by a window, which places a formant where the short wave sits. One knob picks the wave and
// its length, a resonant low-pass follows, phase adds a shifted copy of the tone (a comb locked to the
// harmonics, an octave jump at the end of the range) and chorus spreads the result in stereo.

export const WAVE_TYPES = ['SINE', 'TRI', 'SAW', 'SQUARE'];
const SPAN = 25;

/** Wave type index 0..3 for a wave value (display units). */
export function waveType(v) {
  const t = Math.floor((v < 0 ? 0 : v > 99 ? 99 : v) / SPAN);
  return t > 3 ? 3 : t;
}

/** Cycles of the short wave per cycle of the note, 1..8: a higher value is a shorter wave. */
export function waveRatio(v) {
  const c = v < 0 ? 0 : v > 99 ? 99 : v;
  let pos = (c - SPAN * waveType(c)) / (SPAN - 1);
  if (pos > 1) pos = 1;
  return Math.pow(2, 3 * pos);
}

/** Window blend for a ratio: 0 = raised cosine (long waves), 1 = fourth-power decay (short waves). */
export const windowBlend = (R) => (R <= 1 ? 0 : R >= 4 ? 1 : (R - 1) / 3);

/** Position inside the type's zone, 0..24. */
export const waveLength = (v) => Math.round(Math.max(0, Math.min(99, v))) - SPAN * waveType(v);

export default {
  kind: 'engine',
  id: 'drwave',
  name: 'DR WAVE',
  params: [
    { id: 'wave', label: 'WAVE', enc: 0, min: 0, max: 99, def: 58 },
    { id: 'filter', label: 'FILTER', enc: 1, min: 0, max: 99, def: 64 },
    { id: 'phase', label: 'PHASE', enc: 2, min: 0, max: 99, def: 24 },
    { id: 'chorus', label: 'CHORUS', enc: 3, min: 0, max: 99, def: 36 },
  ],
  presets: [
    {
      name: 'TALKER',
      params: { wave: 58, filter: 56, phase: 24, chorus: 36 },
      env: { attack: 2, decay: 46, sustain: 74, release: 30 },
    },
    {
      name: 'GLASS VOX',
      params: { wave: 13, filter: 80, phase: 12, chorus: 62 },
      env: { attack: 14, decay: 58, sustain: 70, release: 48 },
      fx: { type: 'grid', params: { x: 64, y: 78, feedback: 66, mix: 30 } },
    },
    {
      name: 'SYNC LEAD',
      params: { wave: 91, filter: 74, phase: 0, chorus: 14 },
      env: { attack: 0, decay: 40, sustain: 70, release: 16, playMode: 2, portamento: 18 },
      fx: { type: 'delay', params: { range: 2, speed: 54, feedback: 38, level: 30 } },
    },
    {
      name: 'COMB BASS',
      params: { wave: 31, filter: 44, phase: 72, chorus: 0 },
      env: { attack: 0, decay: 44, sustain: 55, release: 12, playMode: 1 },
    },
    {
      name: 'OCTAVIA',
      params: { wave: 55, filter: 90, phase: 99, chorus: 48 },
      env: { attack: 6, decay: 50, sustain: 60, release: 44 },
      fx: { type: 'delay', params: { range: 3, speed: 42, feedback: 50, level: 36 } },
    },
    {
      name: 'NASAL REED',
      params: { wave: 69, filter: 50, phase: 40, chorus: 8 },
      env: { attack: 4, decay: 30, sustain: 90, release: 16 },
    },
    {
      name: 'WIDE PAD',
      params: { wave: 6, filter: 62, phase: 33, chorus: 99 },
      env: { attack: 36, decay: 70, sustain: 86, release: 58 },
      fx: { type: 'grid', params: { x: 82, y: 90, feedback: 76, mix: 34 } },
    },
    {
      name: 'ROBO VOWEL',
      params: { wave: 85, filter: 36, phase: 56, chorus: 26 },
      env: { attack: 0, decay: 36, sustain: 64, release: 22 },
      fx: { type: 'cwo', params: { freq: 24, delay: 46, feedback: 34, sideband: 70 } },
    },
    {
      name: 'TINE',
      params: { wave: 42, filter: 88, phase: 6, chorus: 52 },
      env: { attack: 0, decay: 44, sustain: 0, release: 40 },
    },
  ],
};
