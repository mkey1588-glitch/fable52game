// Punch: a tuned low-end thump that jumps out on every hit, a compressor that goes a number of
// rounds (each extra round squeezes a little more and is slower than the one before) and output
// power that drives the result into a soft ceiling.
export const MAX_ROUNDS = 10;

/** Centre of the punch band in Hz for a frequency value (40 Hz .. 1.6 kHz). */
export function punchHz(freq) {
  const u = freq <= 0 ? 0 : freq >= 99 ? 1 : freq / 99;
  return 40 * Math.pow(40, u);
}

/** Compressor threshold in dB for a punch value. */
export function punchThreshold(punch) {
  const u = punch <= 0 ? 0 : punch >= 99 ? 1 : punch / 99;
  return -6 - 24 * u;
}

export default {
  kind: 'fx',
  id: 'punch',
  name: 'PUNCH',
  params: [
    { id: 'freq', label: 'FREQ', enc: 0, min: 0, max: 99, def: 38 },
    { id: 'punch', label: 'PUNCH', enc: 1, min: 0, max: 99, def: 48 },
    { id: 'rounds', label: 'ROUNDS', enc: 2, min: 1, max: MAX_ROUNDS, def: 5, fmt: (v) => String(Math.round(v)).padStart(2, '0') },
    { id: 'power', label: 'POWER', enc: 3, min: 0, max: 99, def: 30 },
  ],
  presets: [],
};
