// Digital: two phase-locked sine oscillators pushed through a folding wave shaper. The second one sits
// a number of octaves away, is detuned and then ring-modulated against the first; digitalness lowers
// the resolution of the result in time (steps per cycle) and in level (bits).
const signed = (v) => (v > 0 ? '+' : '') + Math.round(v);

export default {
  kind: 'engine',
  id: 'digital',
  name: 'DIGITAL',
  params: [
    { id: 'shaper', label: 'WAVE SHAPER', enc: 0, min: 0, max: 99, def: 40 },
    { id: 'octave', label: 'OCTAVE', enc: 1, min: -2, max: 3, def: 1, fmt: signed },
    { id: 'ring', label: 'DETUNE RING', enc: 2, min: 0, max: 99, def: 18 },
    { id: 'digital', label: 'DIGITALNESS', enc: 3, min: 0, max: 99, def: 20 },
  ],
  presets: [
    {
      name: 'BIT CHOIR',
      params: { shaper: 34, octave: 1, ring: 26, digital: 30 },
      env: { attack: 12, decay: 55, sustain: 80, release: 40 },
    },
    {
      name: 'TIN BELL',
      params: { shaper: 22, octave: 2, ring: 86, digital: 8 },
      env: { attack: 0, decay: 62, sustain: 0, release: 58 },
      fx: { type: 'grid', params: { x: 60, y: 74, feedback: 62, mix: 30 } },
    },
    {
      name: 'STAIRCASE',
      params: { shaper: 8, octave: 0, ring: 0, digital: 88 },
      env: { attack: 0, decay: 28, sustain: 62, release: 14 },
    },
    {
      name: 'SUB ZERO',
      params: { shaper: 52, octave: -1, ring: 10, digital: 46 },
      env: { attack: 0, decay: 40, sustain: 70, release: 12, playMode: 1 },
    },
    {
      name: 'MODEM',
      params: { shaper: 78, octave: 3, ring: 70, digital: 64 },
      env: { attack: 0, decay: 22, sustain: 45, release: 10 },
      fx: { type: 'cwo', params: { freq: 36, delay: 58, feedback: 40, sideband: 85 } },
    },
    {
      name: 'GLASS WIRE',
      params: { shaper: 60, octave: 2, ring: 34, digital: 0 },
      env: { attack: 2, decay: 50, sustain: 30, release: 44 },
      fx: { type: 'delay', params: { range: 2, speed: 50, feedback: 42, level: 36 } },
    },
    {
      name: 'ROBOT ORGAN',
      params: { shaper: 15, octave: 1, ring: 55, digital: 38 },
      env: { attack: 4, decay: 30, sustain: 95, release: 18 },
    },
    {
      name: 'CRUSHED VELVET',
      params: { shaper: 90, octave: -2, ring: 20, digital: 76 },
      env: { attack: 35, decay: 70, sustain: 85, release: 52 },
      fx: { type: 'grid', params: { x: 90, y: 96, feedback: 80, mix: 38 } },
    },
  ],
};
