// DNA: a fixed strand of 24 hex digits is read as a stepped waveform, one digit per step. The wave
// number picks the digit where reading starts, the modifier how many digits are read per cycle, and
// noise replaces more and more of each digit with a random level (stereo), up to clocked noise.
// A resonant low-pass follows.

/** The strand, shared by the voice (levels) and the screen (digits). */
export const STRAND = [0xf, 0xc, 0x5, 0x2, 0x0, 0x5, 0x4, 0x0, 0x6, 0xf, 0x4, 0x0, 0x5, 0x2, 0xb, 0x5, 0x1, 0x0, 0x8, 0x5, 0xa, 0xd, 0x8, 0x7];

/** Digits read per cycle for a modifier value (display units). */
export const readLength = (modifier) => 3 + 21 * Math.max(0, Math.min(1, modifier / 99));

export default {
  kind: 'engine',
  id: 'dna',
  name: 'DNA',
  params: [
    { id: 'filter', label: 'FILTER', enc: 0, min: 0, max: 99, def: 72 },
    { id: 'wave', label: 'WAVE NUMBER', enc: 1, min: 1, max: 24, def: 1, wrap: true },
    { id: 'modifier', label: 'WAVE MODIFIER', enc: 2, min: 0, max: 99, def: 40 },
    { id: 'noise', label: 'NOISE', enc: 3, min: 0, max: 99, def: 12 },
  ],
  presets: [
    {
      name: 'HELIX',
      params: { filter: 72, wave: 1, modifier: 40, noise: 12 },
      env: { attack: 1, decay: 45, sustain: 72, release: 28 },
    },
    {
      name: 'MUTANT BASS',
      params: { filter: 40, wave: 9, modifier: 14, noise: 8 },
      env: { attack: 0, decay: 42, sustain: 60, release: 14, playMode: 1, portamento: 12 },
    },
    {
      name: 'STATIC CHOIR',
      params: { filter: 58, wave: 17, modifier: 82, noise: 52 },
      env: { attack: 30, decay: 60, sustain: 82, release: 52 },
      fx: { type: 'grid', params: { x: 72, y: 80, feedback: 70, mix: 36 } },
    },
    {
      name: 'GENE PLUCK',
      params: { filter: 86, wave: 5, modifier: 62, noise: 18 },
      env: { attack: 0, decay: 34, sustain: 0, release: 32 },
      fx: { type: 'delay', params: { range: 2, speed: 46, feedback: 48, level: 40 } },
    },
    {
      name: 'RIBOSOME',
      params: { filter: 52, wave: 21, modifier: 99, noise: 0 },
      env: { attack: 3, decay: 30, sustain: 92, release: 20 },
    },
    {
      name: 'ACID RAIN',
      params: { filter: 96, wave: 12, modifier: 30, noise: 99 },
      env: { attack: 0, decay: 36, sustain: 0, release: 30 },
      fx: { type: 'grid', params: { x: 30, y: 44, feedback: 40, mix: 24 } },
    },
    {
      name: 'CODON LEAD',
      params: { filter: 66, wave: 14, modifier: 48, noise: 28 },
      env: { attack: 0, decay: 38, sustain: 66, release: 18, playMode: 2, portamento: 22 },
      fx: { type: 'cwo', params: { freq: 30, delay: 52, feedback: 36, sideband: 78 } },
    },
    {
      name: 'TELOMERE',
      params: { filter: 30, wave: 3, modifier: 90, noise: 40 },
      env: { attack: 34, decay: 70, sustain: 88, release: 60 },
      fx: { type: 'delay', params: { range: 3, speed: 60, feedback: 55, level: 34 } },
    },
  ],
};
