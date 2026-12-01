// Dsynth: two oscillators, each with its own one-knob envelope, crossfaded and sent through a
// low-pass filter. Oscillator 2 runs at a fraction of the played pitch and can modulate oscillator 1
// in eight ways (the cross modulation mode); its envelope sets how deep the modulation goes.
// The shift layer holds everything that belongs to oscillator 2, and the filter cutoff.

/** Oscillator 2 frequency as a fraction of the note. */
export const RATIOS = [1 / 8, 1 / 7, 1 / 6, 1 / 5, 1 / 4, 1 / 3, 1 / 2, 3 / 5, 2 / 3, 3 / 4, 4 / 5, 5 / 6, 1];
export const RATIO_LABELS = ['1/8', '1/7', '1/6', '1/5', '1/4', '1/3', '1/2', '3/5', '2/3', '3/4', '4/5', '5/6', '1/1'];

/** Cross modulation modes, position 0..7 of the rotary switch. */
export const MODES = ['OFF', 'FM', 'FM+', 'RING', 'SYNC', 'FLT FM', 'FOLD', 'MAX'];

// One-knob envelope: 0 = short decay, 50 = long decay, above 50 the attack grows.
/** Attack time in seconds. */
export const envAttack = (v) => (v <= 50 ? 0.002 : 0.002 + 2 * Math.pow(Math.min(1, (v - 50) / 49), 1.8));
/** Decay time constant in seconds. */
export const envDecay = (v) => (v >= 50 ? 60 : 0.03 * Math.pow(2000, Math.max(0, v) / 50));
/** Envelope level `t` seconds after a note starts. */
export function envLevel(v, t) {
  const a = envAttack(v);
  return t < a ? t / a : Math.exp(-(t - a) / envDecay(v));
}

export default {
  kind: 'engine',
  id: 'dsynth',
  name: 'DSYNTH',
  params: [
    { id: 'xfade', label: 'ENV XFADE', enc: 0, min: 0, max: 99, def: 40 },
    { id: 'wave1', label: 'OSC 1 WAVE', enc: 1, min: 0, max: 99, def: 86 },
    { id: 'env1', label: 'ENV 1', enc: 2, min: 0, max: 99, def: 50 },
    { id: 'mode', label: 'CROSS MOD', enc: 3, options: MODES, def: 0, wrap: true },
    { id: 'freq2', label: 'OSC 2 FREQ', enc: 0, shift: true, options: RATIO_LABELS, def: 6 },
    { id: 'wave2', label: 'OSC 2 WAVE', enc: 1, shift: true, min: 0, max: 99, def: 50 },
    { id: 'env2', label: 'ENV 2', enc: 2, shift: true, min: 0, max: 99, def: 50 },
    { id: 'cutoff', label: 'FILTER CUTOFF', enc: 3, shift: true, min: 0, max: 99, def: 66 },
  ],
  presets: [
    {
      name: 'TWIN SAW',
      params: { xfade: 46, wave1: 99, env1: 50, mode: 0, freq2: 12, wave2: 94, env2: 50, cutoff: 70 },
      env: { attack: 1, decay: 50, sustain: 78, release: 30 },
    },
    {
      name: 'UNDERTOW',
      params: { xfade: 56, wave1: 84, env1: 36, mode: 0, freq2: 6, wave2: 50, env2: 42, cutoff: 44 },
      env: { attack: 0, decay: 46, sustain: 70, release: 14, playMode: 1, portamento: 10 },
    },
    {
      name: 'TIN BELL',
      params: { xfade: 8, wave1: 0, env1: 40, mode: 2, freq2: 5, wave2: 0, env2: 30, cutoff: 92 },
      env: { attack: 0, decay: 70, sustain: 60, release: 56 },
      fx: { type: 'delay', params: { range: 3, speed: 48, feedback: 40, level: 30 } },
    },
    {
      name: 'SYNC SWEEP',
      params: { xfade: 4, wave1: 99, env1: 50, mode: 4, freq2: 12, wave2: 99, env2: 34, cutoff: 86 },
      env: { attack: 0, decay: 50, sustain: 80, release: 20, playMode: 2, portamento: 16 },
    },
    {
      name: 'RING CHIME',
      params: { xfade: 22, wave1: 4, env1: 41, mode: 3, freq2: 8, wave2: 0, env2: 45, cutoff: 90 },
      env: { attack: 0, decay: 66, sustain: 50, release: 54 },
      fx: { type: 'grid', params: { x: 70, y: 84, feedback: 68, mix: 32 } },
    },
    {
      name: 'SLOW BRASS',
      params: { xfade: 50, wave1: 96, env1: 61, mode: 0, freq2: 12, wave2: 88, env2: 66, cutoff: 56 },
      env: { attack: 4, decay: 60, sustain: 88, release: 36 },
    },
    {
      name: 'FOLD ORGAN',
      params: { xfade: 38, wave1: 8, env1: 50, mode: 6, freq2: 6, wave2: 14, env2: 44, cutoff: 80 },
      env: { attack: 2, decay: 30, sustain: 92, release: 18 },
    },
    {
      name: 'GROWLER',
      params: { xfade: 24, wave1: 99, env1: 50, mode: 5, freq2: 4, wave2: 50, env2: 50, cutoff: 52 },
      env: { attack: 0, decay: 44, sustain: 76, release: 16, playMode: 1 },
    },
    {
      name: 'SOFT KEYS',
      params: { xfade: 30, wave1: 22, env1: 38, mode: 1, freq2: 6, wave2: 0, env2: 26, cutoff: 74 },
      env: { attack: 0, decay: 60, sustain: 40, release: 40 },
      fx: { type: 'cwo', params: { freq: 18, delay: 40, feedback: 20, sideband: 60 } },
    },
    {
      name: 'SHORTWAVE',
      params: { xfade: 34, wave1: 70, env1: 50, mode: 7, freq2: 9, wave2: 60, env2: 58, cutoff: 62 },
      env: { attack: 6, decay: 60, sustain: 80, release: 44 },
      fx: { type: 'delay', params: { range: 2, speed: 62, feedback: 52, level: 32 } },
    },
  ],
};
