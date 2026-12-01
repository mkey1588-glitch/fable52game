// Dimension: one warm analog-style oscillator into a pair of resonant low-pass filters, one per side.
// The stereo control moves the two cutoffs apart (and slowly sweeps them against each other), so the
// screen reads the filter frequency as a left - right pair.
export const WAVES = ['NOISE', 'PULSE', 'SQUARE', 'SAW', 'SAW+SUB'];
export const F_MIN = 80, F_OCTAVES = 7.8, F_SPREAD = 2.4;

/** Cutoff of one side in Hz. side: -1 left, 1 right. */
export function cutoffHz(cutoff, stereo, side) {
  const hz = F_MIN * Math.pow(2, (cutoff / 99) * F_OCTAVES + side * 0.5 * F_SPREAD * (stereo / 99));
  return hz < 30 ? 30 : hz > 20000 ? 20000 : hz;
}

export default {
  kind: 'engine',
  id: 'dimension',
  name: 'DIMENSION',
  params: [
    { id: 'wave', label: 'WAVEFORM', enc: 0, options: WAVES, def: 3, wrap: true },
    { id: 'stereo', label: 'STEREO', enc: 1, min: 0, max: 99, def: 40 },
    { id: 'cutoff', label: 'FILTER FREQ', enc: 2, min: 0, max: 99, def: 60 },
    { id: 'res', label: 'RES', enc: 3, min: 0, max: 99, def: 30 },
  ],
  presets: [
    {
      name: 'WARM BED',
      params: { wave: 4, stereo: 62, cutoff: 46, res: 18 },
      env: { attack: 34, decay: 60, sustain: 85, release: 55 },
      fx: { type: 'grid', params: { x: 85, y: 92, feedback: 72, mix: 30 } },
    },
    {
      name: 'SQUELCH',
      params: { wave: 2, stereo: 14, cutoff: 34, res: 86 },
      env: { attack: 0, decay: 30, sustain: 60, release: 10, playMode: 2, portamento: 24 },
    },
    {
      name: 'THIN REED',
      params: { wave: 1, stereo: 30, cutoff: 68, res: 42 },
      env: { attack: 6, decay: 40, sustain: 75, release: 20 },
    },
    {
      name: 'SEA SPRAY',
      params: { wave: 0, stereo: 90, cutoff: 72, res: 55 },
      env: { attack: 55, decay: 70, sustain: 80, release: 70 },
      fx: { type: 'delay', params: { range: 4, speed: 50, feedback: 60, level: 44 } },
    },
    {
      name: 'SUB FLOOR',
      params: { wave: 4, stereo: 8, cutoff: 30, res: 34 },
      env: { attack: 0, decay: 42, sustain: 70, release: 12, playMode: 1 },
    },
    {
      name: 'WIDE GLASS',
      params: { wave: 3, stereo: 99, cutoff: 84, res: 26 },
      env: { attack: 2, decay: 52, sustain: 40, release: 46 },
      fx: { type: 'delay', params: { range: 3, speed: 58, feedback: 42, level: 38 } },
    },
    {
      name: 'HOLLOW LOG',
      params: { wave: 2, stereo: 45, cutoff: 50, res: 8 },
      env: { attack: 0, decay: 36, sustain: 0, release: 30 },
    },
    {
      name: 'NIGHT SIREN',
      params: { wave: 1, stereo: 75, cutoff: 56, res: 94 },
      env: { attack: 20, decay: 66, sustain: 88, release: 48, portamento: 40 },
      fx: { type: 'delay', params: { range: 5, speed: 50, feedback: 50, level: 40 } },
    },
  ],
};
