// Value lfo: square, ramp, saw or sine at a tempo-relative speed, sent to one parameter.
// Also exports what the other lfos share: the destination router, the beat clock and the fade.
import { cyclesPerBeat, shapeAt, fadeSeconds } from '../../shared/defs/lfo-value.js';

const MODS = ['engine', 'env', 'fx'];

/**
 * Send a modulation to a destination.
 *   dest 0..2: parameter `enc` of the engine, envelope or effect; dest 3 (main): pitch, pitch in
 *   semitone steps, fine pitch, volume.
 *   s: signal, -1..1 (or 0..1 when uni); a: amount -1..1.
 */
export function route(sink, dest, enc, s, a, uni) {
  if (dest < 3) { sink.param(MODS[dest], enc, s * a * (uni ? 1 : 0.5)); return; }
  if (enc === 0) sink.pitch(s * a * 12);
  else if (enc === 1) sink.pitch(Math.round(s * a * 12));
  else if (enc === 2) sink.pitch(s * a);
  else {
    let g;
    if (uni) g = a >= 0 ? 1 - a * (1 - s) : 1 + a * s;
    else g = 1 - (a < 0 ? -a : a) * 0.5 * (1 - (a < 0 ? -s : s));
    sink.amp(g < 0 ? 0 : g > 1 ? 1 : g);
  }
}

/** Phase that runs at a number of cycles per beat and can lean on the song position to stay on the grid. */
export class BeatPhase {
  constructor() { this.ph = 0; this.lastBeat = -1; this.wrapped = false; this.started = false; }
  reset() { this.ph = 0; this.started = true; }
  /** Call once per block. Returns the phase (0..1) for this block; `wrapped` tells that a new cycle began. */
  step(n, cpb, ctx, lock) {
    let ph = this.ph, wrapped = this.pending;
    this.pending = false;
    const beat = ctx.beat;
    if (lock && beat !== this.lastBeat && beat === beat) {
      let target = beat * cpb; target -= Math.floor(target);
      if (!this.started) { ph = target; wrapped = true; } else {
        let err = target - ph;
        if (err > 0.5) err -= 1; else if (err < -0.5) err += 1;
        ph += err * 0.25;
        if (ph < 0) ph = 0; else if (ph >= 1) { ph -= 1; wrapped = true; }
      }
    }
    this.started = true;
    this.lastBeat = beat;
    const bpm = ctx.bpm > 0 ? ctx.bpm : 120;
    let next = ph + (cpb * bpm * n) / (60 * ctx.sr);
    if (next >= 1) { next -= Math.floor(next); this.pending = true; }
    this.ph = next;
    this.wrapped = wrapped;
    return ph;
  }
}

/** Depth envelope restarted by each key: fades the modulation in (env > 0) or out (env < 0); 0 leaves it on. */
export class Fade {
  constructor(sr) { this.sr = sr; this.t = 1e6; }
  trigger() { this.t = 0; }
  step(n, env) {
    const t = this.t;
    if (t < 1e6) this.t = t + n / this.sr;
    if (!env) return 1;
    const x = t / fadeSeconds(env), u = x >= 1 ? 1 : x;
    return env > 0 ? u : 1 - u;
  }
}

export default class ValueLfo {
  constructor(sr) {
    this.sr = sr; this.value = 0;
    this.clock = new BeatPhase();
    this.trig = false; this.out = 0;
  }

  noteOn() { this.trig = true; }

  process(n, p, ctx, sink) {
    const d = p.dest | 0, key = d >= 4, dest = d & 3, enc = p.param | 0;
    if (key && this.trig) this.clock.reset();
    this.trig = false;
    const ph = this.clock.step(n, cyclesPerBeat(p.speed, p.fine), ctx, !key);
    const s = shapeAt(p.shape, ph);
    // volume gets a short slew so the edges of a square do not click
    if (dest === 3 && enc === 3) this.out += (s - this.out) * 0.5; else this.out = s;
    route(sink, dest, enc, this.out, p.amount / 100, false);
    this.value = this.out;
  }
}
