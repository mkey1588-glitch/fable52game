// Drum envelope page (T2 in drum mode): per-hit attack, gain, release and transient timing.
export default {
  kind: 'env',
  id: 'drum',
  name: 'ENVELOPE',
  params: [
    { id: 'attack', label: 'ATTACK', enc: 0, min: 0, max: 99, def: 0 },
    { id: 'gain', label: 'GAIN', enc: 1, min: 0, max: 99, def: 60 },
    { id: 'release', label: 'RELEASE', enc: 2, min: 0, max: 99, def: 99 },
    { id: 'timing', label: 'TIMING', enc: 3, min: 0, max: 99, def: 50 },
  ],
};
