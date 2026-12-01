// Mother: a large stereo reverb.
//   distance  how far away the walls are: room size, decay time and pre-delay grow together
//   gate      a door on the reverb: 0 leaves it open; higher values shut the tail sooner and harder
//             once the sound in front of it stops, and need a louder sound to open it again
//   color     tone of the room: low = dark, 50 = neutral, high = bright and thin
//   mix       dry / wet balance
const u = (v) => (v > 0 ? (v < 99 ? v / 99 : 1) : 0);

/** Decay time (60 dB) in seconds. */
export function decaySeconds(distance) { return 0.4 * Math.pow(25, u(distance)); }

/** Room scale: multiplier on the delay lengths of the network, 0.38 .. 1.3. */
export const MAX_SCALE = 1.3;
export function roomScale(distance) { return 0.38 + (MAX_SCALE - 0.38) * Math.pow(u(distance), 1.5); }

/** Time before the first reflection, in seconds. */
export function preDelaySeconds(distance) { const d = u(distance); return 0.001 + 0.025 * d * d; }

/** How long the door stays open after the input falls below the threshold (seconds). */
export function gateHoldSeconds(gate) { return 4 * Math.pow(0.005, u(gate)); }

/** How fast the door shuts (seconds). */
export function gateReleaseSeconds(gate) { return 1.2 * Math.pow(0.0125, u(gate)); }

/** Input level (linear) that opens the door. */
export function gateThreshold(gate) { return Math.pow(10, (-60 + 42 * u(gate)) / 20); }

export default {
  kind: 'fx',
  id: 'mother',
  name: 'MOTHER',
  params: [
    { id: 'distance', label: 'DISTANCE', enc: 0, min: 0, max: 99, def: 48 },
    { id: 'gate', label: 'GATE', enc: 1, min: 0, max: 99, def: 0 },
    { id: 'color', label: 'COLOR', enc: 2, min: 0, max: 99, def: 50 },
    { id: 'mix', label: 'MIX', enc: 3, min: 0, max: 99, def: 35 },
  ],
  presets: [],
};
