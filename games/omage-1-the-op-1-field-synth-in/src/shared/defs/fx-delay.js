// Delay: stereo ping-pong tape echo. Range picks the echo time, either in milliseconds or as a note
// value locked to the tempo; the last range plays the echoes backwards.
//   speed, millisecond ranges: tape speed, 50 = nominal, 0 = half speed (twice the time), 99 = double speed
//   speed, note ranges:        0..33 dotted, 34..66 straight, 67..99 triplet
export const RANGES = [
  { label: '31 MS', ms: 31.25 },
  { label: '62 MS', ms: 62.5 },
  { label: '125 MS', ms: 125 },
  { label: '250 MS', ms: 250 },
  { label: '500 MS', ms: 500 },
  { label: '1 S', ms: 1000 },
  { label: '1/32', beats: 0.125 },
  { label: '1/16', beats: 0.25 },
  { label: '1/8', beats: 0.5 },
  { label: '1/4', beats: 1 },
  { label: '1/2', beats: 2 },
  { label: '???', beats: 1, reverse: true },
];

/** -1 dotted, 0 straight, 1 triplet. */
export function speedZone(speed) { return speed < 33.5 ? -1 : speed > 66.5 ? 1 : 0; }

/** Echo time in seconds for a range index, a speed value and a tempo. */
export function echoSeconds(range, speed, bpm) {
  const r = RANGES[range] || RANGES[0];
  if (r.ms) return r.ms * 0.001 * Math.pow(2, (50 - speed) / 50);
  const z = speedZone(speed);
  return (60 / (bpm > 20 ? bpm : 120)) * r.beats * (z < 0 ? 1.5 : z > 0 ? 2 / 3 : 1);
}

/** Gain from one echo to the next for a feedback value. */
export function echoGain(feedback) {
  const f = feedback <= 0 ? 0 : feedback >= 99 ? 1 : feedback / 99;
  return 0.92 * Math.pow(f, 0.8);
}

export default {
  kind: 'fx',
  id: 'delay',
  name: 'DELAY',
  params: [
    { id: 'range', label: 'RANGE', enc: 0, options: RANGES.map((r) => r.label), def: 3 },
    { id: 'speed', label: 'SPEED', enc: 1, min: 0, max: 99, def: 50 },
    { id: 'feedback', label: 'FEEDBACK', enc: 2, min: 0, max: 99, def: 45 },
    { id: 'level', label: 'LEVEL', enc: 3, min: 0, max: 99, def: 45 },
  ],
  presets: [],
};
