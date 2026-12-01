// Terminal: the sound output of an old computer. The signal is sampled at a low rate, pushed
// through the converter of the chosen model and smoothed by an output filter.
//   rate    sampling rate in kHz
//   filter  output filter cut-off in kHz (24 dB / octave)
//   model   converter: from a one-bit beeper to a clean sampler
//   mix     dry / wet
// kind: 'bit' one-bit pulse stream, 'lin' linear steps, 'mu' companded steps, 'clean' no steps
// and a band-limited input.
export const MODELS = [
  { name: '1.0', kind: 'bit', bits: 1, text: '1 BIT' },
  { name: '2.0', kind: 'lin', bits: 3, text: '3 BIT' },
  { name: '3.0', kind: 'lin', bits: 4, text: '4 BIT' },
  { name: '4.0', kind: 'lin', bits: 6, text: '6 BIT' },
  { name: '5.0', kind: 'lin', bits: 8, text: '8 BIT' },
  { name: '6.0', kind: 'mu', bits: 8, text: '8 BIT LOG' },
  { name: '7.0', kind: 'lin', bits: 12, text: '12 BIT' },
  { name: '8.0', kind: 'clean', bits: 16, text: 'CLEAN' },
];

export function modelOf(v) {
  let i = Math.round(v) - 1;
  if (!(i >= 0)) i = 0; else if (i >= MODELS.length) i = MODELS.length - 1;
  return MODELS[i];
}

export default {
  kind: 'fx',
  id: 'terminal',
  name: 'TERMINAL',
  params: [
    { id: 'rate', label: 'KHZ', enc: 0, min: 0.4, max: 24, def: 12.4, step: 0.2, fine: 0.1 },
    { id: 'filter', label: 'KHZ', enc: 1, min: 0.2, max: 16, def: 4.2, step: 0.2, fine: 0.1 },
    { id: 'model', label: 'MODEL', enc: 2, min: 1, max: MODELS.length, def: 5, fmt: (v) => modelOf(v).name },
    { id: 'mix', label: 'MIX', enc: 3, min: 0, max: 99, def: 50 },
  ],
  presets: [],
};
