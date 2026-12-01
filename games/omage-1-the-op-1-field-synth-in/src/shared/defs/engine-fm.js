// FM: four sine operators that modulate each other's phase. Topology picks who modulates whom,
// frequency picks the operators' ratios, FM amount is the modulation depth (and the feedback),
// detune pulls the operators apart for beating and slow movement.

// frequency ratios of operators 1..4 (operator 1 always carries the played pitch)
export const RATIOS = [
  [1, 1, 1, 1],
  [1, 2, 1, 1],
  [1, 1, 1, 2],
  [1, 2, 1, 3],
  [1, 3, 1, 2],
  [1, 2, 2, 4],
  [1, 3, 2, 5],
  [1, 4, 1, 7],
  [1, 5, 3, 9],
  [1, 1, 1, 14],
  [1, 7, 2, 11],
  [1, 0.5, 1, 1],
  [1, 0.5, 1, 1.5],
  [1, 1.41, 1, 2.83],
  [1, 3.5, 1, 7.07],
  [1, 2.76, 1, 5.4],
];

// mod: depth of operator b into operator a for the pairs 2>1, 3>1, 4>1, 3>2, 4>2, 4>3.
// fb: self feedback, car: heard at the output, pan: place in the stereo field.
export const PAIRS = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
export const TOPOLOGIES = [
  { name: 'STACK', mod: [0.62, 0, 0, 0.62, 0, 0.62], fb: [0, 0, 0, 1], car: [1, 0, 0, 0], pan: [0, 0, 0, 0] },
  { name: 'BRANCH', mod: [0.7, 0.7, 0, 0, 0, 0.7], fb: [0, 0, 0, 1], car: [1, 0, 0, 0], pan: [0, 0, 0, 0] },
  { name: 'TRIDENT', mod: [0.6, 0.6, 0.6, 0, 0, 0], fb: [0, 0, 0, 1], car: [1, 0, 0, 0], pan: [0, 0, 0, 0] },
  { name: 'TWIN', mod: [1, 0, 0, 0, 0, 1], fb: [0, 0, 0, 1], car: [1, 0, 1, 0], pan: [-0.4, 0, 0.4, 0] },
  { name: 'SPLIT', mod: [0, 0.8, 0, 0, 0, 0.8], fb: [0, 0.6, 0, 1], car: [1, 1, 0, 0], pan: [-0.3, 0.3, 0, 0] },
  { name: 'FAN', mod: [0, 0, 0.9, 0, 0.9, 0.9], fb: [0, 0, 0, 1], car: [1, 1, 1, 0], pan: [0, -0.5, 0.5, 0] },
  { name: 'TRIO', mod: [0, 0, 0, 0, 0, 1], fb: [0.5, 0.5, 0, 1], car: [1, 1, 1, 0], pan: [0, -0.5, 0.5, 0] },
  { name: 'ADD', mod: [0, 0, 0, 0, 0, 0], fb: [1, 1, 1, 1], car: [1, 1, 1, 1], pan: [-0.2, 0.2, -0.6, 0.6] },
];

export default {
  kind: 'engine',
  id: 'fm',
  name: 'FM',
  params: [
    { id: 'amount', label: 'FM AMOUNT', enc: 0, min: 0, max: 99, def: 44 },
    { id: 'freq', label: 'FREQUENCY', enc: 1, min: 1, max: RATIOS.length, def: 1 },
    { id: 'topology', label: 'TOPOLOGY', enc: 2, options: TOPOLOGIES.map((t) => t.name), def: 3 },
    { id: 'detune', label: 'DETUNE', enc: 3, min: 0, max: 99, def: 16 },
  ],
  presets: [
    {
      name: 'TINE',
      params: { amount: 40, freq: 10, topology: 3, detune: 18 },
      env: { attack: 0, decay: 64, sustain: 22, release: 36 },
    },
    {
      name: 'BRASS LINE',
      params: { amount: 52, freq: 1, topology: 0, detune: 12 },
      env: { attack: 7, decay: 52, sustain: 76, release: 18 },
    },
    {
      name: 'BELL YARD',
      params: { amount: 56, freq: 15, topology: 3, detune: 30 },
      env: { attack: 0, decay: 82, sustain: 0, release: 72 },
      fx: { type: 'grid', params: { x: 60, y: 80, feedback: 58, mix: 26 } },
    },
    {
      name: 'DRAWBAR',
      params: { amount: 24, freq: 6, topology: 7, detune: 22 },
      env: { attack: 1, decay: 20, sustain: 95, release: 10 },
    },
    {
      name: 'KNOCK BASS',
      params: { amount: 66, freq: 2, topology: 1, detune: 6 },
      env: { attack: 0, decay: 36, sustain: 34, release: 10, playMode: 1, portamento: 5 },
    },
    {
      name: 'GLASS FAN',
      params: { amount: 34, freq: 11, topology: 5, detune: 26 },
      env: { attack: 0, decay: 60, sustain: 12, release: 50 },
      fx: { type: 'delay', params: { range: 3, speed: 52, feedback: 46, level: 30 } },
    },
    {
      name: 'UNDERTOW',
      params: { amount: 48, freq: 13, topology: 4, detune: 40 },
      env: { attack: 34, decay: 70, sustain: 90, release: 56 },
      fx: { type: 'grid', params: { x: 74, y: 88, feedback: 66, mix: 30 } },
    },
    {
      name: 'TIN ROOF',
      params: { amount: 72, freq: 14, topology: 2, detune: 44 },
      env: { attack: 0, decay: 40, sustain: 0, release: 34 },
      fx: { type: 'delay', params: { range: 2, speed: 60, feedback: 40, level: 28 } },
    },
    {
      name: 'SOFT KEYS',
      params: { amount: 30, freq: 3, topology: 6, detune: 24 },
      env: { attack: 2, decay: 58, sustain: 48, release: 40 },
    },
  ],
};
