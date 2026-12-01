// CWO: a frequency shifter inside a wobbling delay loop. Every repeat is moved by the same number
// of hertz (not by a musical interval), so echoes spiral up or down and go out of tune.
//   freq      shift per repeat, 0.1 Hz .. 1 kHz (logarithmic)
//   delay     loop length, 2 ms .. 800 ms (logarithmic)
//   feedback  how much of the shifted echo goes round again
//   sideband  0 = lower sideband only (falling), 50 = both (ring modulation), 99 = upper only (rising)

/** Shift in hertz for a freq value. */
export function shiftHz(freq) {
  const v = freq <= 0 ? 0 : freq >= 99 ? 1 : freq / 99;
  return 0.1 * Math.pow(10, v * 4);
}

/** Loop length in seconds for a delay value. */
export function loopSeconds(delay) {
  const v = delay <= 0 ? 0 : delay >= 99 ? 1 : delay / 99;
  return 0.002 * Math.pow(400, v);
}

export default {
  kind: 'fx',
  id: 'cwo',
  name: 'CWO',
  params: [
    { id: 'freq', label: 'FREQ', enc: 0, min: 0, max: 99, def: 44 },
    { id: 'delay', label: 'DELAY', enc: 1, min: 0, max: 99, def: 70 },
    { id: 'feedback', label: 'FEEDBACK', enc: 2, min: 0, max: 99, def: 52 },
    { id: 'sideband', label: 'SIDEBAND', enc: 3, min: 0, max: 99, def: 80 },
  ],
  presets: [],
};
