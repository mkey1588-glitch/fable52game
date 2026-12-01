// dbox: a two-oscillator drum synthesizer. Every key is its own drum: pitch follows the key, the low
// keys sweep like kicks and toms, the high keys get shorter, brighter and noisier.
//   pitch    oscillator 1 tuning, half semitones around 50 (50 = lowest key at F2)
//   wave     0 sine .. 50 square .. 99 sawtooth
//   env      0 short .. 50 long decay .. 99 slow attack
//   xmod     cross modulation: oscillator 2 bends oscillator 1 (fm), then ring modulation and noise join in
//   freq2    oscillator 2 as a fraction of oscillator 1: 0 = 1/8, 50 = 1/2, 99 = 1/1
//   filter   low-pass cutoff (follows the key)
const lim = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

/** Oscillator 2 as a fraction of oscillator 1: 1/8 at 0, 1/2 at 50, 1/1 at 99. */
export function dboxRatio(v) {
  const x = lim(v, 0, 99);
  return Math.pow(2, x <= 50 ? -3 + x / 25 : -1 + (x - 50) / 49);
}

/** Envelope setting -> attack and decay in seconds: short .. long decay (50) .. slow attack. */
export function dboxEnv(v, x, o) {
  const e = lim(v, 0, 99);
  if (e <= 50) { o.att = 0.0006; o.dec = 0.02 * Math.pow(60, e / 50); }
  else { const u = (e - 50) / 49; o.att = 0.0006 + u * u * 0.35; o.dec = 1.2 * (1 - 0.6 * u); }
  o.dec *= 1.25 - 0.85 * x;
  return o;
}

export default {
  kind: 'drum',
  id: 'dbox',
  name: 'DBOX',
  params: [
    { id: 'pitch', label: 'PITCH', enc: 0, min: 0, max: 99, def: 50 },
    { id: 'wave1', label: 'WAVE 1', enc: 1, min: 0, max: 99, def: 30 },
    { id: 'env1', label: 'ENV 1', enc: 2, min: 0, max: 99, def: 22 },
    { id: 'xmod', label: 'X-MOD', enc: 3, min: 0, max: 99, def: 57 },
    { id: 'freq2', label: 'FREQ 2', enc: 0, shift: true, min: 0, max: 99, def: 50 },
    { id: 'wave2', label: 'WAVE 2', enc: 1, shift: true, min: 0, max: 99, def: 53 },
    { id: 'env2', label: 'ENV 2', enc: 2, shift: true, min: 0, max: 99, def: 26 },
    { id: 'filter', label: 'FILTER', enc: 3, shift: true, min: 0, max: 99, def: 57 },
  ],
  presets: [
    { name: 'BOX ONE', params: { pitch: 50, wave1: 30, env1: 22, xmod: 57, freq2: 50, wave2: 53, env2: 26, filter: 57 } },
    { name: 'ROUND TOMS', params: { pitch: 50, wave1: 0, env1: 34, xmod: 6, freq2: 50, wave2: 0, env2: 16, filter: 74 } },
    { name: 'TIN CAN', params: { pitch: 58, wave1: 52, env1: 24, xmod: 72, freq2: 80, wave2: 50, env2: 27, filter: 82 }, env: { attack: 25, gain: 58, release: 99, timing: 40 } },
    { name: 'HISS KIT', params: { pitch: 46, wave1: 70, env1: 16, xmod: 99, freq2: 67, wave2: 85, env2: 24, filter: 92 }, env: { attack: 20, gain: 72, release: 99, timing: 50 } },
    { name: 'ZAPPER', params: { pitch: 66, wave1: 99, env1: 20, xmod: 34, freq2: 99, wave2: 99, env2: 8, filter: 68 }, env: { attack: 40, gain: 56, release: 80, timing: 30 } },
    { name: 'SUB FLOOR', params: { pitch: 36, wave1: 8, env1: 40, xmod: 20, freq2: 50, wave2: 0, env2: 20, filter: 44 }, env: { attack: 15, gain: 66, release: 99, timing: 60 } },
    { name: 'SWELLS', params: { pitch: 54, wave1: 20, env1: 78, xmod: 46, freq2: 71, wave2: 30, env2: 64, filter: 60 } },
  ],
};
