// Phase: phase-distortion synthesis. Two cosine waves are read with bent phase ramps and the
// second, shifted in phase, is taken from the first, which leaves a pulse-like wave whose width
// is the phase shift. Distortion sharpens the bend (sine to bright), the phase filter adds a
// resonant ripple that sweeps upward like a filter, tilt leans the two ramps opposite ways.
export default {
  kind: 'engine',
  id: 'phase',
  name: 'PHASE',
  params: [
    { id: 'shift', label: 'PHASE SHIFT', enc: 0, min: 0, max: 99, def: 64 },
    { id: 'dist', label: 'DISTORTION', enc: 1, min: 0, max: 99, def: 52 },
    { id: 'filter', label: 'PHASE FILTER', enc: 2, min: 0, max: 99, def: 22 },
    { id: 'tilt', label: 'PHASE TILT', enc: 3, min: 0, max: 99, def: 10 },
  ],
  presets: [
    {
      name: 'INK BASS',
      params: { shift: 99, dist: 58, filter: 0, tilt: 0 },
      env: { attack: 0, decay: 36, sustain: 50, release: 10, playMode: 1, portamento: 6 },
    },
    {
      name: 'THIN WIRE',
      params: { shift: 9, dist: 80, filter: 14, tilt: 4 },
      env: { attack: 0, decay: 42, sustain: 30, release: 22 },
      fx: { type: 'delay', params: { range: 3, speed: 46, feedback: 38, level: 28 } },
    },
    {
      name: 'VOWEL PAD',
      params: { shift: 70, dist: 30, filter: 55, tilt: 46 },
      env: { attack: 38, decay: 70, sustain: 86, release: 60 },
      fx: { type: 'grid', params: { x: 66, y: 82, feedback: 64, mix: 32 } },
    },
    {
      name: 'ZAP LEAD',
      params: { shift: 40, dist: 66, filter: 78, tilt: 20 },
      env: { attack: 0, decay: 44, sustain: 70, release: 14, playMode: 2, portamento: 18 },
    },
    {
      name: 'WOOD PIPE',
      params: { shift: 99, dist: 16, filter: 8, tilt: 30 },
      env: { attack: 9, decay: 40, sustain: 88, release: 24 },
    },
    {
      name: 'GLASS PICK',
      params: { shift: 26, dist: 44, filter: 92, tilt: 62 },
      env: { attack: 0, decay: 46, sustain: 0, release: 40 },
      fx: { type: 'delay', params: { range: 3, speed: 60, feedback: 44, level: 32 } },
    },
    {
      name: 'RAZOR',
      params: { shift: 55, dist: 99, filter: 36, tilt: 80 },
      env: { attack: 1, decay: 50, sustain: 78, release: 18 },
    },
    {
      name: 'DUSK ORGAN',
      params: { shift: 82, dist: 38, filter: 30, tilt: 99 },
      env: { attack: 3, decay: 30, sustain: 92, release: 16 },
      fx: { type: 'cwo', params: { freq: 30, delay: 40, feedback: 30, sideband: 60 } },
    },
  ],
};
