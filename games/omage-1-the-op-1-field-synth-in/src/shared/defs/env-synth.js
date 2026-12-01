// Synth envelope page (T2 in synth mode). Shift layer = play mode page.
export default {
  kind: 'env',
  id: 'synth',
  name: 'ENVELOPE',
  params: [
    { id: 'attack', label: 'ATTACK', enc: 0, min: 0, max: 99, def: 2 },
    { id: 'decay', label: 'DECAY', enc: 1, min: 0, max: 99, def: 40 },
    { id: 'sustain', label: 'SUSTAIN', enc: 2, min: 0, max: 99, def: 70 },
    { id: 'release', label: 'RELEASE', enc: 3, min: 0, max: 99, def: 30 },
    { id: 'playMode', label: 'PLAY MODE', enc: 0, shift: true, options: ['POLY', 'MONO', 'LEGATO', 'UNISON'], def: 0 },
    { id: 'portamento', label: 'PORTAMENTO', enc: 1, shift: true, min: 0, max: 99, def: 0 },
    { id: 'bend', label: 'BEND RANGE', enc: 2, shift: true, min: 1, max: 12, def: 2 },
    { id: 'volume', label: 'VOLUME', enc: 3, shift: true, min: 0, max: 99, def: 80 },
  ],
};
