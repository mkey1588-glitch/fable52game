// Pulse: two pulses per cycle through a low-pass filter. The second pulse has its own level and
// start time: side by side at full level the pair is a square wave, half a cycle apart it sounds
// an octave up, anything between carves comb notches. Modulation sweeps the widths in stereo.
export default {
  kind: 'engine',
  id: 'pulse',
  name: 'PULSE',
  params: [
    { id: 'filter', label: 'FILTER', enc: 0, min: 0, max: 99, def: 82 },
    { id: 'amp', label: 'AMPLITUDE', enc: 1, min: 0, max: 99, def: 50 },
    { id: 'second', label: 'SECOND PULSE', enc: 2, min: 0, max: 99, def: 28 },
    { id: 'mod', label: 'MODULATION', enc: 3, min: 0, max: 99, def: 0 },
  ],
  presets: [
    {
      name: 'HOLLOW',
      params: { filter: 74, amp: 99, second: 0, mod: 6 },
      env: { attack: 1, decay: 45, sustain: 85, release: 14 },
    },
    {
      name: 'CHIP LEAD',
      params: { filter: 99, amp: 0, second: 0, mod: 0 },
      env: { attack: 0, decay: 30, sustain: 80, release: 8, playMode: 2, portamento: 14 },
      fx: { type: 'delay', params: { range: 3, speed: 38, feedback: 30, level: 24 } },
    },
    {
      name: 'SLOW SWIM',
      params: { filter: 58, amp: 64, second: 41, mod: 46 },
      env: { attack: 42, decay: 70, sustain: 88, release: 58 },
      fx: { type: 'grid', params: { x: 70, y: 84, feedback: 62, mix: 30 } },
    },
    {
      name: 'REED PIPE',
      params: { filter: 49, amp: 42, second: 18, mod: 9 },
      env: { attack: 7, decay: 40, sustain: 82, release: 20 },
    },
    {
      name: 'CLAVI NIP',
      params: { filter: 76, amp: 86, second: 62, mod: 14 },
      env: { attack: 0, decay: 34, sustain: 8, release: 18 },
      fx: { type: 'delay', params: { range: 2, speed: 55, feedback: 34, level: 26 } },
    },
    {
      name: 'GLASS OCT',
      params: { filter: 90, amp: 99, second: 99, mod: 31 },
      env: { attack: 2, decay: 58, sustain: 40, release: 44 },
      fx: { type: 'grid', params: { x: 54, y: 72, feedback: 50, mix: 24 } },
    },
    {
      name: 'RUBBER',
      params: { filter: 27, amp: 99, second: 4, mod: 18 },
      env: { attack: 0, decay: 38, sustain: 46, release: 10, playMode: 1, portamento: 8 },
    },
    {
      name: 'WOBBLER',
      params: { filter: 66, amp: 78, second: 30, mod: 88 },
      env: { attack: 4, decay: 50, sustain: 80, release: 30 },
    },
  ],
};
