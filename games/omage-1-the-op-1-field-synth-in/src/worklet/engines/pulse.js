// Pulse voice: two band-limited pulses per cycle (polyBLEP edges), summed and low-passed.
// The modulation LFO runs free per voice and moves the widths differently left and right.
import { polyBlep, sinT, SVF, Noise } from '../dsp/util.js';

const W0 = 0.25;              // resting pulse width, fraction of a cycle
const seeds = new Noise(0x51f15e);
const c01 = (x) => (x > 0 ? (x < 1 ? x : 1) : 0);

export default class PulseVoice {
  constructor(sr) {
    this.sr = sr; this.ph = 0;
    this.lfo = seeds.next() * 0.5 + 0.5;
    this.fl = new SVF(); this.fr = new SVF();
    this.w1l = W0; this.w1r = W0; this.w2l = W0; this.w2r = W0;
    this.dl = 0.32; this.dr = 0.32; this.a = 0.5; this.g = 0.4;
    this.cut = 0; this.fresh = true;
  }

  noteOn() {}
  noteOff() {}

  render(outL, outR, n, freq, p) {
    const sr = this.sr;
    let dt = freq / sr; if (dt > 0.24) dt = 0.24; else if (!(dt > 0)) dt = 0.0001;
    const m = c01(p.mod / 99), aT = c01(p.amp / 99), tT = c01(p.second / 99), fT = c01(p.filter / 99);

    // modulation: rate and depth rise together
    const depth = m > 0 ? 0.85 * Math.pow(m, 0.7) : 0;
    this.lfo += ((0.15 + 5 * m * m) * n) / sr; if (this.lfo >= 1) this.lfo -= 1;
    const la = sinT(this.lfo), lb = sinT(this.lfo + 0.25);
    const wMin = dt * 2 > 0.03 ? dt * 2 : 0.03;
    const lim = (w) => (w < wMin ? wMin : w > 0.48 ? 0.48 : w);
    const d0 = W0 + (0.5 - W0) * tT;
    const w1l = lim(W0 * (1 + depth * la)), w1r = lim(W0 * (1 + depth * lb));
    const w2l = lim(W0 * (1 - 0.7 * depth * lb)), w2r = lim(W0 * (1 - 0.7 * depth * la));
    const dl = d0 + 0.04 * depth * lb, dr = d0 - 0.04 * depth * la;
    const gT = 0.75 / Math.sqrt(1 + aT);

    // filter: from just over the fundamental up to fully open, a little resonance when closed
    if (this.fresh) { this.cut = fT; this.w1l = w1l; this.w1r = w1r; this.w2l = w2l; this.w2r = w2r; this.dl = dl; this.dr = dr; this.a = aT; this.g = gT; this.fresh = false; }
    this.cut += 0.5 * (fT - this.cut);
    const lo = Math.max(40, freq * 1.3), hi = Math.min(18000, sr * 0.45);
    const fc = hi > lo ? lo * Math.pow(hi / lo, this.cut) : hi;
    const q = 0.75 + (1 - this.cut);
    this.fl.set(fc, q, sr); this.fr.set(fc, q, sr);

    const k = 1 / n;
    let cw1l = this.w1l, cw1r = this.w1r, cw2l = this.w2l, cw2r = this.w2r, cdl = this.dl, cdr = this.dr, a = this.a, g = this.g;
    const iw1l = (w1l - cw1l) * k, iw1r = (w1r - cw1r) * k, iw2l = (w2l - cw2l) * k, iw2r = (w2r - cw2r) * k;
    const idl = (dl - cdl) * k, idr = (dr - cdr) * k, ia = (aT - a) * k, ig = (gT - g) * k;
    const fl = this.fl, fr = this.fr;
    let ph = this.ph;
    for (let i = 0; i < n; i++) {
      ph += dt; if (ph >= 1) ph -= 1;
      cw1l += iw1l; cw1r += iw1r; cw2l += iw2l; cw2r += iw2r; cdl += idl; cdr += idr; a += ia; g += ig;
      const up = 0.5 * polyBlep(ph, dt);          // both channels share the first rising edge

      let t1 = ph - cw1l; if (t1 < 0) t1 += 1;
      let t2 = ph - cdl; if (t2 < 0) t2 += 1;
      let t3 = t2 - cw2l; if (t3 < 0) t3 += 1;
      const l = (ph < cw1l ? 1 : 0) + up - 0.5 * polyBlep(t1, dt)
        + a * ((t2 < cw2l ? 1 : 0) + 0.5 * (polyBlep(t2, dt) - polyBlep(t3, dt))) - cw1l - a * cw2l;

      t1 = ph - cw1r; if (t1 < 0) t1 += 1;
      t2 = ph - cdr; if (t2 < 0) t2 += 1;
      t3 = t2 - cw2r; if (t3 < 0) t3 += 1;
      const r = (ph < cw1r ? 1 : 0) + up - 0.5 * polyBlep(t1, dt)
        + a * ((t2 < cw2r ? 1 : 0) + 0.5 * (polyBlep(t2, dt) - polyBlep(t3, dt))) - cw1r - a * cw2r;

      outL[i] = l * g;
      outR[i] = r * g;
    }
    fl.lpBlock(outL, n); fr.lpBlock(outR, n);
    this.ph = ph;
    this.w1l = w1l; this.w1r = w1r; this.w2l = w2l; this.w2r = w2r; this.dl = dl; this.dr = dr; this.a = aT; this.g = gT;
  }
}
