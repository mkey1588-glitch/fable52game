// Sampler: plays the patch's sample (stereo, the first six seconds) chromatically from the start point,
// repeats the loop region while the key is held and runs on to the end point after release.
// Base note: A4 (MIDI 69, 440 Hz) plays the sample at its recorded speed; the factory samples are tuned to it.
// Positions (start, loop in, loop out, end) are thousandths of the sample, fractions allowed.
// The loop is off when loop in meets loop out. Loop fade is the cross-fade as a share of the loop length.
import { FACTORY_SYNTH_INFO } from '../factory-synth.js';

export const BASE_HZ = 440;
export const BASE_MIDI = 69;
export const MAX_SECONDS = 6;
export const SPAN = 1000;
export const POINTS = ['start', 'loopIn', 'loopOut', 'end'];

const lim = (v) => (v > 0 ? (v < SPAN ? v : SPAN) : 0);

/** Ordered play region of a parameter set, in position units. Fills and returns `out`. */
export function region(p, out = {}) {
  const a = lim(p.start), b = Math.max(a, lim(p.end));
  const li = Math.min(Math.max(lim(p.loopIn), a), b), lo = Math.min(Math.max(lim(p.loopOut), li), b);
  out.a = a; out.b = b; out.li = li; out.lo = lo; out.rev = p.direction >= 0.5;
  return out;
}

/** Cross-fade length in position units: the blended audio comes from just outside the loop. */
export function fadeSpan(p, r) {
  const want = ((p.fade || 0) / 99) * (r.lo - r.li), room = r.rev ? SPAN - r.lo : r.li;
  return Math.max(0, Math.min(want, room, r.lo - r.li));
}

/** Playback speed relative to the recording for a key frequency. */
export function speed(freq, p) {
  return (freq / BASE_HZ) * Math.pow(2, ((p.tune || 0) + (p.fine || 0) / 100) / 12);
}

/** Loop points of a factory sample in position units (both at the end = no loop). */
function loopOf(key) {
  const i = FACTORY_SYNTH_INFO[key];
  return i && i.loop ? { loopIn: (i.loop[0] / i.seconds) * SPAN, loopOut: (i.loop[1] / i.seconds) * SPAN } : { loopIn: SPAN, loopOut: SPAN };
}

const sound = (key, over) => ({ start: 0, end: SPAN, direction: 0, tune: 0, fine: 0, fade: 8, gain: 0, ...loopOf(key), ...over });
const signed = (v) => (v > 0 ? '+' : '') + Math.round(v);

export default {
  kind: 'engine',
  id: 'sampler',
  name: 'SAMPLER',
  defaultSample: 'factory:choir',
  params: [
    { id: 'start', label: 'START', enc: 0, min: 0, max: SPAN, step: 5, def: 0 },
    { id: 'loopIn', label: 'LOOP IN', enc: 1, min: 0, max: SPAN, step: 5, def: loopOf('choir').loopIn },
    { id: 'loopOut', label: 'LOOP OUT', enc: 2, min: 0, max: SPAN, step: 5, def: loopOf('choir').loopOut },
    { id: 'end', label: 'END', enc: 3, min: 0, max: SPAN, step: 5, def: SPAN },
    { id: 'direction', label: 'DIRECTION', enc: 0, shift: true, options: ['FWD', 'REV'], def: 0 },
    { id: 'tune', label: 'TUNE', enc: 1, shift: true, min: -24, max: 24, def: 0, fmt: signed },
    { id: 'fade', label: 'LOOP FADE', enc: 2, shift: true, min: 0, max: 99, def: 8 },
    { id: 'gain', label: 'GAIN', enc: 3, shift: true, min: -12, max: 12, def: 0, fmt: signed },
    // cents; edited on the tune encoder after tapping it with shift held ("finer tune")
    { id: 'fine', label: 'FINE TUNE', enc: 1, shift: true, min: -50, max: 50, def: 0, fmt: signed },
  ],
  presets: [
    {
      name: 'HALL CHOIR', sampleId: 'factory:choir',
      params: sound('choir', { fade: 12 }),
      env: { attack: 26, decay: 50, sustain: 99, release: 56 },
      fx: { type: 'spring', params: { tone: 56, turns: 62, damping: 34, mix: 30 } },
    },
    {
      name: 'ROSEWOOD', sampleId: 'factory:mallet',
      params: sound('mallet', { fade: 0, gain: 2 }),
      env: { attack: 0, decay: 70, sustain: 99, release: 64 },
      fx: { type: 'delay', params: { range: 3, speed: 50, feedback: 24, level: 16 } },
    },
    {
      name: 'OPEN STRING', sampleId: 'factory:pluck',
      params: sound('pluck', { fade: 0, gain: 2 }),
      env: { attack: 0, decay: 70, sustain: 99, release: 58 },
      fx: { type: 'spring', params: { tone: 64, turns: 40, damping: 50, mix: 18 } },
    },
    {
      name: 'ROTOR ORGAN', sampleId: 'factory:organ',
      params: sound('organ', { fade: 4, gain: -2 }),
      env: { attack: 0, decay: 40, sustain: 99, release: 10 },
    },
    {
      name: 'BOTTLE FOG', sampleId: 'factory:wind',
      params: sound('wind', { fade: 30, gain: 5 }),
      env: { attack: 48, decay: 50, sustain: 99, release: 72 },
      fx: { type: 'delay', params: { range: 4, speed: 50, feedback: 46, level: 30 } },
    },
    {
      name: 'TOWER BELL', sampleId: 'factory:bell',
      params: sound('bell', { fade: 0 }),
      env: { attack: 0, decay: 80, sustain: 99, release: 86 },
    },
    {
      name: 'BELL BLOOM', sampleId: 'factory:bell',
      params: sound('bell', { direction: 1, end: 480, loopIn: 480, loopOut: 480, fade: 0, gain: 3 }),
      env: { attack: 8, decay: 60, sustain: 99, release: 40 },
      fx: { type: 'spring', params: { tone: 50, turns: 70, damping: 30, mix: 40 } },
    },
    {
      name: 'TINE ROOM', sampleId: 'factory:tine',
      params: sound('tine', { fade: 0, gain: 1 }),
      env: { attack: 0, decay: 70, sustain: 99, release: 50 },
      lfo: { type: 'tremolo', params: { speed: 56, pitch: 0, volume: 44, envelope: 0 } },
    },
    {
      name: 'SILK SECTION', sampleId: 'factory:strings',
      params: sound('strings', { fade: 10, gain: -1 }),
      env: { attack: 36, decay: 50, sustain: 99, release: 52 },
    },
    {
      // eleven cycles of the choir held as a 25 ms loop, an octave down
      name: 'FROZEN GRAIN', sampleId: 'factory:choir',
      params: sound('choir', { start: 480, loopIn: 500, loopOut: 506.25, fade: 60, tune: -12, gain: 2 }),
      env: { attack: 12, decay: 50, sustain: 99, release: 60 },
      fx: { type: 'delay', params: { range: 3, speed: 50, feedback: 40, level: 26 } },
    },
  ],
};
