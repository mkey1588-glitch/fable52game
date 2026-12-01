// Vocoder: the played notes are the carrier. The selected input is split into bands, and the loudness of
// each band opens the same band of the carrier, so the synth speaks with the input's articulation.
// With no input signal at all a built-in talking voice (vowels and hisses in time with the tempo)
// takes the input's place, so the engine always sounds.
// Waveform picks the carrier, formant slides the carrier's bands against the analysed ones (semitones),
// bands is how many bands share the spectrum, mix lets the input itself through beside the vocoded sound.

export const WAVES = ['SAW', 'WIDE', 'PULSE', 'SQUARE', 'SUB', 'OCTAVE', 'BUZZ', 'BREATH'];

/** Carrier recipes per waveform: levels of [saw, detuned pair, pulse, sub square, octave saw, noise] and the pulse width. */
export const CARRIERS = [
  [1, 0, 0, 0, 0, 0, 0.5],
  [0.55, 0.75, 0, 0, 0, 0, 0.5],
  [0, 0, 1.25, 0, 0, 0, 0.25],
  [0, 0, 1.1, 0, 0, 0, 0.5],
  [0.8, 0, 0, 0.6, 0, 0, 0.5],
  [0.62, 0.2, 0, 0, 0.62, 0, 0.5],
  [0, 0, 2.3, 0, 0, 0, 0.06],
  [0.3, 0, 0, 0, 0, 1.5, 0.5],
];

export const MIN_BANDS = 4;
export const MAX_BANDS = 20;
export const BAND_LO = 110;
export const BAND_HI = 8200;

/** One sample of a carrier recipe at phase 0..1, not band-limited (for drawing). */
export function carrierShape(wave, ph) {
  const i = Math.max(0, Math.min(CARRIERS.length - 1, Math.round(wave) - 1)), c = CARRIERS[i];
  const saw = 2 * ph - 1, p2 = (ph * 2) % 1, w = c[6];
  const pair = (((ph * 1.5 + 0.3) % 1) * 2 - 1) * 0.5 + (((ph * 0.75 + 0.6) % 1) * 2 - 1) * 0.5;
  const pulse = ph < w ? 1 - w : -w;
  const grit = Math.sin(ph * 131) * Math.sin(ph * 377 + 1);
  return (c[0] * saw + c[1] * pair + c[2] * pulse + c[3] * (ph < 0.5 ? 0.6 : -0.6) + c[4] * (2 * p2 - 1) + c[5] * grit) / (c[0] + c[1] + c[2] * 0.8 + c[3] + c[4] + c[5]);
}

const signed = (v) => (v > 0 ? '+' : '') + Math.round(v);

export default {
  kind: 'engine',
  id: 'vocoder',
  name: 'VOCODER',
  params: [
    { id: 'waveform', label: 'WAVEFORM', enc: 0, min: 1, max: WAVES.length, def: 1 },
    { id: 'formant', label: 'FORMANT', enc: 1, min: -12, max: 12, def: 0, fmt: signed },
    { id: 'bands', label: 'BANDS', enc: 2, min: MIN_BANDS, max: MAX_BANDS, def: 16 },
    { id: 'mix', label: 'MIX', enc: 3, min: 0, max: 99, def: 0 },
  ],
  presets: [
    {
      name: 'ROBOT CHOIR',
      params: { waveform: 2, formant: 0, bands: 16, mix: 0 },
      env: { attack: 10, decay: 50, sustain: 99, release: 42 },
      fx: { type: 'spring', params: { tone: 58, turns: 50, damping: 40, mix: 22 } },
    },
    {
      name: 'TIN TELEGRAM',
      params: { waveform: 3, formant: 7, bands: 8, mix: 0 },
      env: { attack: 0, decay: 40, sustain: 99, release: 18 },
      fx: { type: 'delay', params: { range: 3, speed: 50, feedback: 28, level: 20 } },
    },
    {
      name: 'DEEP ORACLE',
      params: { waveform: 5, formant: -7, bands: 20, mix: 0 },
      env: { attack: 14, decay: 50, sustain: 99, release: 56 },
      fx: { type: 'spring', params: { tone: 40, turns: 72, damping: 30, mix: 36 } },
    },
    {
      name: 'WHISPER WIRE',
      params: { waveform: 8, formant: 3, bands: 14, mix: 12 },
      env: { attack: 6, decay: 50, sustain: 99, release: 34 },
    },
    {
      name: 'BUZZ TALKER',
      params: { waveform: 7, formant: 0, bands: 12, mix: 0 },
      env: { attack: 0, decay: 50, sustain: 99, release: 24 },
      lfo: { type: 'value', params: { speed: 30, amount: 40, dest: 0, param: 1, shape: 3 } },
    },
    {
      name: 'OCTAVE CHANT',
      params: { waveform: 6, formant: -2, bands: 10, mix: 22 },
      env: { attack: 18, decay: 50, sustain: 99, release: 48 },
    },
    {
      name: 'FOUR BAND FUNK',
      params: { waveform: 4, formant: 2, bands: 4, mix: 0 },
      env: { attack: 0, decay: 36, sustain: 80, release: 14 },
      fx: { type: 'delay', params: { range: 2, speed: 50, feedback: 20, level: 14 } },
    },
    {
      name: 'HALF HUMAN',
      params: { waveform: 1, formant: 0, bands: 18, mix: 55 },
      env: { attack: 4, decay: 50, sustain: 99, release: 30 },
    },
  ],
};
