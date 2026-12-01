// Tremolo lfo: pitch and volume from one oscillator, with a fade envelope restarted by each key.
import { tremoloHz, tremoloShape, tremoloSemitones } from '../../shared/defs/lfo-tremolo.js';
import { Fade } from './value.js';

export default class TremoloLfo {
  constructor(sr) {
    this.sr = sr; this.value = 0;
    this.ph = 0; this.sm = 0;
    this.fade = new Fade(sr);
  }

  noteOn(vel, ctx) {
    // a key played into silence starts the shape from the top
    if (ctx && ctx.envLevel < 0.001) { this.ph = 0; this.sm = tremoloShape(this.shape, 0); }
    this.fade.trigger();
  }

  process(n, p, ctx, sink) {
    this.shape = p.shape | 0;
    const s = tremoloShape(this.shape, this.ph);
    let ph = this.ph + (tremoloHz(p.speed, p.fine) * n) / this.sr;
    ph -= Math.floor(ph);
    this.ph = ph;
    const d = this.fade.step(n, p.envelope);
    if (p.pitch) sink.pitch(s * tremoloSemitones(p.pitch) * d);
    // volume: curved fade, and a short slew so square and blip edges do not click
    this.sm += (s - this.sm) * 0.5;
    const v = p.volume / 100;
    if (v) {
      const depth = (v < 0 ? -v : v) * d * d;
      sink.amp(1 - depth * 0.5 * (1 - (v < 0 ? -this.sm : this.sm)));
    }
    this.value = s * d;
  }
}
