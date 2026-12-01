// String: a pair of waveguide strings (delay loop with a damping filter and a stiffness all-pass).
// Tension runs from a slack, dull, bending string to a tight, bright, stiff wire. Decay is the ring time.
// Detune pulls the two strings apart. Impulse sweeps the exciter: thumb, pick, noise burst, scrape, bow.

/** Exciter zones along the impulse range (upper bound, name). */
export const IMPULSES = [[14, 'THUMB'], [36, 'PICK'], [56, 'NOISE'], [75, 'SCRAPE'], [99, 'BOW']];
export function impulseName(v) {
  for (let i = 0; i < IMPULSES.length; i++) if (v <= IMPULSES[i][0]) return IMPULSES[i][1];
  return 'BOW';
}

/** Ring time (seconds to -60 dB at 220 Hz) for a decay value. */
export function ringSeconds(decay) { return 0.15 * Math.pow(2, (decay / 99) * 7); }

/** Distance between the two strings in cents. */
export function detuneCents(detune) { return 60 * Math.pow(detune / 99, 1.7); }

export default {
  kind: 'engine',
  id: 'string',
  name: 'STRING',
  params: [
    { id: 'tension', label: 'TENSION', enc: 0, min: 0, max: 99, def: 50 },
    { id: 'decay', label: 'DECAY', enc: 1, min: 0, max: 99, def: 62 },
    { id: 'detune', label: 'DETUNE', enc: 2, min: 0, max: 99, def: 16 },
    { id: 'impulse', label: 'IMPULSE', enc: 3, min: 0, max: 99, def: 26 },
  ],
  presets: [
    {
      name: 'NYLON SIX',
      params: { tension: 46, decay: 60, detune: 8, impulse: 12 },
      env: { attack: 0, decay: 60, sustain: 90, release: 42 },
    },
    {
      name: 'TWIN STEEL',
      params: { tension: 70, decay: 74, detune: 44, impulse: 30 },
      env: { attack: 0, decay: 66, sustain: 90, release: 50 },
      fx: { type: 'delay', params: { range: 3, speed: 50, feedback: 30, level: 22 } },
    },
    {
      name: 'THUMB BASS',
      params: { tension: 30, decay: 50, detune: 5, impulse: 3 },
      env: { attack: 0, decay: 50, sustain: 80, release: 22 },
    },
    {
      name: 'SAND HARP',
      params: { tension: 62, decay: 68, detune: 24, impulse: 52 },
      env: { attack: 0, decay: 70, sustain: 95, release: 58 },
      fx: { type: 'grid', params: { x: 62, y: 80, feedback: 58, mix: 26 } },
    },
    {
      name: 'TINE WIRE',
      params: { tension: 96, decay: 80, detune: 18, impulse: 24 },
      env: { attack: 0, decay: 70, sustain: 90, release: 48 },
    },
    {
      name: 'RUBBER BAND',
      params: { tension: 5, decay: 44, detune: 30, impulse: 20 },
      env: { attack: 0, decay: 50, sustain: 85, release: 26 },
    },
    {
      name: 'MUTE PICK',
      params: { tension: 56, decay: 20, detune: 3, impulse: 34 },
      env: { attack: 0, decay: 40, sustain: 90, release: 14 },
      fx: { type: 'delay', params: { range: 3, speed: 50, feedback: 42, level: 30 } },
    },
    {
      name: 'SLOW BOW',
      params: { tension: 50, decay: 58, detune: 26, impulse: 88 },
      env: { attack: 38, decay: 60, sustain: 95, release: 50 },
      fx: { type: 'grid', params: { x: 70, y: 88, feedback: 64, mix: 30 } },
    },
    {
      name: 'AIR GLASS',
      params: { tension: 84, decay: 92, detune: 36, impulse: 78 },
      env: { attack: 48, decay: 70, sustain: 99, release: 68 },
      fx: { type: 'delay', params: { range: 4, speed: 50, feedback: 55, level: 34 } },
    },
    {
      name: 'ROSIN LEAD',
      params: { tension: 60, decay: 46, detune: 10, impulse: 99 },
      env: { attack: 12, decay: 50, sustain: 95, release: 34, playMode: 2, portamento: 22 },
    },
  ],
};
