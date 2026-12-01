// Midi lfo: controllers 1..4 move four parameters upward from where they are set.
// The value reported to the screen packs the controller moved last and its level: (index + level) / 4 on -1..1.
import { route } from './value.js';
import { CONTROLLERS } from '../../shared/defs/lfo-midi.js';

const DEST = ['d1', 'd2', 'd3', 'd4'], PARAM = ['p1', 'p2', 'p3', 'p4'];

export default class MidiLfo {
  constructor(sr) {
    this.sr = sr; this.value = -1;
    this.s = new Float32Array(4); this.last = new Float32Array(4);
    this.moved = new Uint8Array(4);
    this.active = 0;
  }

  process(n, p, ctx, sink) {
    const cc = ctx.cc, s = this.s, last = this.last;
    for (let k = 0; k < 4; k++) {
      let v = cc ? cc[CONTROLLERS[k]] : 0;
      v = v > 0 ? (v < 1 ? v : 1) : 0;
      if (v !== last[k]) { last[k] = v; this.moved[k] = 1; this.active = k; }
      s[k] += (v - s[k]) * 0.35;         // glide over the controller's steps
      const dest = p[DEST[k]] | 0, enc = p[PARAM[k]] | 0;
      if (dest === 3 && enc === 3) {
        // main volume follows the controller once it has been touched
        if (this.moved[k]) sink.amp(s[k]);
      } else if (s[k] > 0) route(sink, dest, enc, s[k], 1, true);
    }
    const a = s[this.active];
    this.value = ((this.active + (a > 0.999 ? 0.999 : a)) / 4) * 2 - 1;
  }
}
