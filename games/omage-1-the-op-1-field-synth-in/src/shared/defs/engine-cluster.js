// Cluster: a stack of detuned saw waves. The wave envelope lets the stack bloom open after the key
// is struck, spread pulls the waves apart in pitch and across the stereo field, unitor doubles them.
export default {
  kind: 'engine',
  id: 'cluster',
  name: 'CLUSTER',
  params: [
    { id: 'waves', label: 'WAVES', enc: 0, min: 1, max: 6, def: 3 },
    { id: 'waveEnv', label: 'WAVE ENV', enc: 1, min: 0, max: 99, def: 18 },
    { id: 'spread', label: 'SPREAD', enc: 2, min: 0, max: 99, def: 40 },
    { id: 'unitor', label: 'UNITOR', enc: 3, min: 0, max: 99, def: 30 },
  ],
  presets: [
    {
      name: 'SWARM',
      params: { waves: 6, waveEnv: 6, spread: 47, unitor: 55 },
      env: { attack: 3, decay: 55, sustain: 80, release: 38 },
    },
    {
      name: 'SLOW BLOOM',
      params: { waves: 5, waveEnv: 68, spread: 36, unitor: 70 },
      env: { attack: 30, decay: 60, sustain: 90, release: 62 },
      fx: { type: 'grid', params: { x: 88, y: 95, feedback: 76, mix: 36 } },
    },
    {
      name: 'BRASS FOG',
      params: { waves: 3, waveEnv: 27, spread: 22, unitor: 18 },
      env: { attack: 8, decay: 48, sustain: 72, release: 26 },
    },
    {
      name: 'NEEDLE',
      params: { waves: 1, waveEnv: 0, spread: 0, unitor: 0 },
      env: { attack: 0, decay: 30, sustain: 55, release: 12 },
    },
    {
      name: 'TINSEL',
      params: { waves: 4, waveEnv: 3, spread: 58, unitor: 90 },
      env: { attack: 0, decay: 34, sustain: 0, release: 34 },
      fx: { type: 'delay', params: { range: 3, speed: 50, feedback: 48, level: 40 } },
    },
    {
      name: 'MONOLITH',
      params: { waves: 2, waveEnv: 12, spread: 9, unitor: 36 },
      env: { attack: 1, decay: 44, sustain: 85, release: 16, playMode: 1, portamento: 22 },
    },
    {
      name: 'SOUR CHOIR',
      params: { waves: 6, waveEnv: 44, spread: 88, unitor: 40 },
      env: { attack: 22, decay: 70, sustain: 78, release: 55 },
      fx: { type: 'grid', params: { x: 62, y: 78, feedback: 58, mix: 26 } },
    },
    {
      name: 'TIDEPOOL',
      params: { waves: 4, waveEnv: 85, spread: 30, unitor: 99 },
      env: { attack: 45, decay: 80, sustain: 99, release: 75 },
      fx: { type: 'delay', params: { range: 4, speed: 44, feedback: 55, level: 34 } },
    },
  ],
};
