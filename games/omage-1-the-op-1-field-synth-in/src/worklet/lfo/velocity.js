// Velocity lfo: the velocity of the last key moves one parameter and scales the volume.
import { route } from './value.js';

export default class VelocityLfo {
  constructor(sr) { this.sr = sr; this.value = 0; this.vel = 0; this.s = 0; }

  noteOn(vel, ctx) {
    this.vel = vel < 0 ? 0 : vel > 1 ? 1 : vel;
    // nothing sounding: no need to glide from the previous key
    if (ctx && ctx.envLevel < 0.001) this.s = this.vel;
  }

  process(n, p, ctx, sink) {
    this.s += (this.vel - this.s) * 0.3;
    const s = this.s, a = p.amount / 100, v = p.volume / 100;
    if (a) route(sink, p.dest | 0, p.param | 0, s, a, true);
    if (v) sink.amp(v > 0 ? 1 - v * (1 - s) : 1 + v * s);
    this.value = s;
  }
}
