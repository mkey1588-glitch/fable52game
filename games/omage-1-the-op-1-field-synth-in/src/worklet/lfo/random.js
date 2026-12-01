// Random lfo: sample and hold on a tempo-locked clock.
import { Noise } from '../dsp/util.js';
import { cyclesPerBeat } from '../../shared/defs/lfo-value.js';
import { route, BeatPhase, Fade } from './value.js';

export default class RandomLfo {
  constructor(sr) {
    this.sr = sr; this.value = 0;
    this.noise = new Noise(0x2f6e2b1);
    this.clock = new BeatPhase();
    this.fade = new Fade(sr);
    this.level = this.noise.next(); this.out = this.level;
  }

  noteOn() { this.fade.trigger(); }

  process(n, p, ctx, sink) {
    const dest = p.dest | 0, enc = p.param | 0;
    this.clock.step(n, cyclesPerBeat(p.speed, 0), ctx, true);
    if (this.clock.wrapped) this.level = this.noise.next();
    // volume steps are slewed for a few milliseconds; everything else jumps
    if (dest === 3 && enc === 3) this.out += (this.level - this.out) * 0.4; else this.out = this.level;
    const s = this.out * this.fade.step(n, p.envelope);
    route(sink, dest, enc, s, p.amount / 100, false);
    this.value = s;
  }
}
