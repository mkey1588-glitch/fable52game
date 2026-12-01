// Helpers for module definitions ("defs"). Shared by the main thread and the worklet.
//
// A def describes one module (a synth engine, drum engine, effect, lfo, sequencer or a fixed
// page such as the envelope). It is pure data:
//
//   export default {
//     kind: 'engine',                 // 'engine' | 'drum' | 'fx' | 'lfo' | 'seq' | 'env'
//     id: 'cluster',                  // unique within its kind; file name is <kind>-<id>.js
//     name: 'CLUSTER',                // name shown in lists (uppercase)
//     params: [
//       // enc: which encoder edits it (0 blue, 1 ochre, 2 gray, 3 orange)
//       // shift: true -> second layer, edited while shift is held
//       // min/max/def in display units (what the screen shows). step defaults to 1.
//       // options: ['POLY','MONO'] -> value is an index into the list (min/max implied)
//       // wrap: true -> value wraps around at the ends.  fine: step used for shift+rotate when
//       // the encoder has no shift-layer parameter (defaults to step / 10 for non-integer params).
//       { id: 'waves', label: 'WAVES', enc: 0, min: 1, max: 6, def: 3 },
//     ],
//     presets: [ { name: 'INIT', params: {...}, env: {...}, fx: {type, params}, lfo: {type, params} } ],
//   };

import { clamp } from '../constants.js';

export function paramRange(p) {
  if (p.options) return [0, p.options.length - 1];
  return [p.min ?? 0, p.max ?? 99];
}

/** Default parameter values of a def as {id: value}. */
export function defaults(def) {
  const o = {};
  for (const p of def.params) o[p.id] = p.def ?? paramRange(p)[0];
  return o;
}

/** Find the parameter an encoder edits. Falls back to the unshifted layer when no shift param exists. */
export function paramForEnc(def, enc, shift = false) {
  let hit = null;
  for (const p of def.params) {
    if (p.enc !== enc) continue;
    if (!!p.shift === !!shift) return p;
    if (!p.shift) hit = hit || p;
  }
  return shift ? null : hit;
}

/** True when the def has any parameter on the shift layer. */
export function hasShiftLayer(def) {
  return def.params.some((p) => p.shift);
}

/** Apply an encoder movement of `ticks` detents to a value. Returns the new value. */
export function stepParam(p, value, ticks, fine = false) {
  const [lo, hi] = paramRange(p);
  const step = fine ? (p.fine ?? (Number.isInteger(p.step ?? 1) ? (p.step ?? 1) : (p.step ?? 1) / 10)) : (p.step ?? 1);
  let v = value + ticks * step;
  if (p.wrap) {
    const span = hi - lo + (p.options || Number.isInteger(step) ? 1 : 0);
    v = lo + ((((v - lo) % span) + span) % span);
  } else {
    v = clamp(v, lo, hi);
  }
  // avoid float drift for fractional steps
  return Math.round(v * 1e6) / 1e6;
}

/** Normalise a parameter value to 0..1. */
export function norm(p, value) {
  const [lo, hi] = paramRange(p);
  return hi === lo ? 0 : (value - lo) / (hi - lo);
}

/** Fill in missing values / clamp a params object against a def. */
export function sanitize(def, params) {
  const o = {};
  for (const p of def.params) {
    const [lo, hi] = paramRange(p);
    const v = params && typeof params[p.id] === 'number' && Number.isFinite(params[p.id]) ? params[p.id] : (p.def ?? lo);
    o[p.id] = clamp(v, lo, hi);
  }
  return o;
}

/** Text shown for a parameter value. */
export function formatParam(p, value) {
  if (p.options) return String(p.options[Math.round(value)] ?? '');
  if (p.fmt) return p.fmt(value);
  return Number.isInteger(p.step ?? 1) ? String(Math.round(value)) : value.toFixed(1);
}
