// Spring: a two-spring reverb tank (one spring per side). Every pass along a spring smears the
// sound into an upward chirp, so echoes arrive as the familiar boing.
//   tone     where the chirp sits (the spring's cut-off frequency) and how bright the tank is
//   turns    length of the springs: longer echoes and longer chirps
//   damping  how fast the springs come to rest (and how fast the top end dies)
//   mix      dry / wet
const unit = (v) => (v <= 0 ? 0 : v >= 99 ? 1 : v / 99);

/** Frequency the chirps rise towards, in Hz. */
export function chirpHz(tone) { return 1100 * Math.pow(3.8, unit(tone)); }

/** Travel time along the left spring in seconds (the right one is a little longer). */
export function loopSeconds(turns) { return 0.02 + 0.05 * unit(turns); }

/** Time for the tank to fall by 60 dB, in seconds. */
export function decaySeconds(damping) { return 5 * Math.pow(0.06, unit(damping)); }

export default {
  kind: 'fx',
  id: 'spring',
  name: 'SPRING',
  params: [
    { id: 'tone', label: 'TONE', enc: 0, min: 0, max: 99, def: 60 },
    { id: 'turns', label: 'TURNS', enc: 1, min: 0, max: 99, def: 50 },
    { id: 'damping', label: 'DAMPING', enc: 2, min: 0, max: 99, def: 40 },
    { id: 'mix', label: 'MIX', enc: 3, min: 0, max: 99, def: 38 },
  ],
  presets: [],
};
