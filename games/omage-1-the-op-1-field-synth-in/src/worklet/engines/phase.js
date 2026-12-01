// Phase voice: two phase-distortion waves, the second shifted and subtracted from the first.
// Each wave is -cos of a phase ramp that is bent at a knee (the distortion), steepened so the
// cycle finishes early and rests (the tilt), plus a decaying ripple that runs several times inside
// the cycle (the phase filter). The right channel uses a slightly different shift for width.
import { sinT } from '../dsp/util.js';

const c01 = (x) => (x > 0 ? (x < 1 ? x : 1) : 0);
const SPREAD = 0.018;

export default class PhaseVoice {
  constructor(sr) {
    this.sr = sr; this.ph = 0;
    this.s = 0.3; this.x = 0.5; this.c = 1; this.R = 1; this.q = 0; this.g = 0.2; this.fresh = true;
  }

  noteOn() {}
  noteOff() {}

  render(outL, outR, n, freq, p) {
    const sr = this.sr;
    let dt = freq / sr; if (dt > 0.2) dt = 0.2; else if (!(dt > 0)) dt = 0.0001;
    const sv = c01(p.shift / 99), dv = c01(p.dist / 99), fv = c01(p.filter / 99), tv = c01(p.tilt / 99);

    const cT = 1 + 3 * tv;                      // slope of the ramp: the cycle takes 1 / c of the period
    const sT = 0.06 + 0.44 * sv;
    // knee of the ramp: 0.5 is a plain cosine, small is a sharp edge (kept wider than two samples)
    let xT = 0.5 * Math.exp(-3.9 * dv);
    const xMin = 2.2 * dt * cT;
    if (xT < xMin) xT = xMin < 0.5 ? xMin : 0.5;
    // ripple: cycles per wave and level, limited so it stays well below Nyquist
    let RT = Math.exp(2.7726 * fv);
    const rMax = 0.27 / (dt * cT);
    if (RT > rMax) RT = rMax > 1 ? rMax : 1;
    const qr = fv * 3.5 < 1 ? fv * 3.5 : 1;
    const qT = 1.4 * qr * qr * (3 - 2 * qr);
    // level: the pair cancels when the shift is small against the width of a wave, narrow waves
    // carry less energy, the ripple adds some
    const ov = sT * cT < 0.5 ? sT * cT : 0.5;
    const gT = (0.23 * Math.sqrt(Math.sqrt(cT))) / ((0.45 + 0.55 * sinT(ov * 0.5)) * (1 + 0.5 * qT));

    if (this.fresh) { this.s = sT; this.x = xT; this.c = cT; this.R = RT; this.q = qT; this.g = gT; this.fresh = false; }
    const k = 1 / n;
    let s = this.s, x = this.x, c = this.c, R = this.R, q = this.q, g = this.g;
    const is = (sT - s) * k, ix = (xT - x) * k, ic = (cT - c) * k, iR = (RT - R) * k, iq = (qT - q) * k, ig = (gT - g) * k;
    let ph = this.ph;
    for (let i = 0; i < n; i++) {
      ph += dt; if (ph >= 1) ph -= 1;
      s += is; x += ix; c += ic; R += iR; q += iq; g += ig;
      const ka = 0.5 / x, kb = 0.5 / (1 - x);

      let u = ph * c; if (u > 1) u = 1;
      let v = u < x ? u * ka : 0.5 + (u - x) * kb;
      let w = 1 - u;
      const a = q * w * w * (1 - sinT(R * u + 0.25)) - sinT(v + 0.25);

      let pb = ph + s + SPREAD; if (pb >= 1) pb -= 1;
      u = pb * c; if (u > 1) u = 1;
      v = u < x ? u * ka : 0.5 + (u - x) * kb;
      w = 1 - u;
      outL[i] = (a - q * w * w * (1 - sinT(R * u + 0.25)) + sinT(v + 0.25)) * g;

      pb = ph + s - SPREAD; if (pb >= 1) pb -= 1;
      u = pb * c; if (u > 1) u = 1;
      v = u < x ? u * ka : 0.5 + (u - x) * kb;
      w = 1 - u;
      outR[i] = (a - q * w * w * (1 - sinT(R * u + 0.25)) + sinT(v + 0.25)) * g;
    }
    this.ph = ph;
    this.s = sT; this.x = xT; this.c = cT; this.R = RT; this.q = qT; this.g = gT;
  }
}
