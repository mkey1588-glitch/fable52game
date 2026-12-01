// Element lfo: device motion, input level, amp envelope or the overall level moves one parameter.
// Motion is expected in g (about 1 at rest): tilting left / right sweeps both ways, a shake pushes up.
import { route } from './value.js';

export default class ElementLfo {
  constructor(sr) {
    this.sr = sr; this.value = 0;
    this.s = 0;          // smoothed source
    this.mag = -1; this.shake = 0;   // mag < 0: no sensor reading yet
  }

  process(n, p, ctx, sink) {
    const src = p.source | 0;
    let x, uni = true;
    if (src === 0) {
      const se = ctx.sensors, ax = se.ax || 0, ay = se.ay || 0, az = se.az || 0;
      const mag = Math.sqrt(ax * ax + ay * ay + az * az);
      // all zero means no reading: the first real one must not count as a shake
      if (this.mag < 0 || mag === 0) this.mag = mag;
      let d = mag - this.mag; if (d < 0) d = -d;
      this.mag = mag > 0 ? mag : -1;
      // shake: jumps in the acceleration, held for about a third of a second
      d *= 2.5;
      this.shake = d > this.shake ? d : this.shake * (1 - (n / this.sr) * 6);
      x = ax + (this.shake > 1 ? 1 : this.shake);
      x = x < -1 ? -1 : x > 1 ? 1 : x;
      this.s += (x - this.s) * 0.12;
      uni = false;
    } else if (src === 2) {
      x = ctx.envLevel || 0;
      this.s += ((x > 1 ? 1 : x) - this.s) * 0.5;
    } else {
      // audio levels: fast up, slow down
      let lv = ctx.inputLevel || 0;
      if (src === 3) lv = typeof ctx.outLevel === 'number' ? ctx.outLevel : lv + (ctx.envLevel || 0) * 0.7;
      x = lv >= 1 ? 1 : Math.sqrt(lv);
      if (x > this.s) this.s += (x - this.s) * 0.6; else this.s += (x - this.s) * (n / this.sr) * 9;
    }
    route(sink, p.dest | 0, p.param | 0, this.s, p.amount / 100, uni);
    this.value = this.s;
  }
}
