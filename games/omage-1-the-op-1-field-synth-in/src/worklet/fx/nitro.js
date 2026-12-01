// Nitro: driven low cut -> high cut, both resonant state-variable filters whose damping grows
// with the level of their own resonance (so the peak saturates instead of running away), with
// an envelope follower on the cutoff frequencies.
import { fastTanh } from '../dsp/util.js';
import { resonance, FOLLOW_OCT } from '../../shared/defs/fx-nitro.js';

const CR = 16;            // control interval in samples
const BETA = 0.7;         // resonance saturation

export default class Nitro {
  constructor(sr) {
    this.sr = sr;
    this.s = new Float64Array(12);     // per channel: hp ic1, ic2, bp; lp ic1, ic2, bp
    this.envA = 1 - Math.exp(-1 / (0.003 * sr)); this.envR = 1 - Math.exp(-1 / (0.14 * sr));
    this.kc = 1 - Math.exp(-CR / (0.012 * sr));
    this.reset();
  }

  reset() {
    this.s.fill(0); this.env = 0; this.cnt = 0; this.started = false;
    this.gH = 0; this.gL = 0; this.kH = 1.4; this.kL = 1.4; this.dr = 1; this.og = 1;
    this.gHi = 0; this.gLi = 0; this.kHi = 0; this.kLi = 0; this.dri = 0; this.ogi = 0;
  }

  process(L, R, n, p) {
    const sr = this.sr, s = this.s, envA = this.envA, envR = this.envR, kc = this.kc;
    if (!this.started) {
      this.started = true; this.cnt = 0;
      this.lows = p.lows; this.highs = p.highs; this.fb = p.feedback; this.fol = p.follow;
    }
    let env = this.env, cnt = this.cnt;
    let gH = this.gH, gL = this.gL, kH = this.kH, kL = this.kL, dr = this.dr, og = this.og;
    let gHi = this.gHi, gLi = this.gLi, kHi = this.kHi, kLi = this.kLi, dri = this.dri, ogi = this.ogi;
    let h1l = s[0], h2l = s[1], hbl = s[2], l1l = s[3], l2l = s[4], lbl = s[5];
    let h1r = s[6], h2r = s[7], hbr = s[8], l1r = s[9], l2r = s[10], lbr = s[11];

    for (let i = 0; i < n; i++) {
      if (cnt <= 0) {
        cnt = CR;
        const first = gH === 0;
        this.lows += (p.lows - this.lows) * kc; this.highs += (p.highs - this.highs) * kc;
        this.fb += (p.feedback - this.fb) * kc; this.fol += (p.follow - this.fol) * kc;
        let en = env * 2.2; if (en > 1) en = 1;
        const oct = (this.fol / 99) * FOLLOW_OCT * en, top = 0.45 * sr;
        let fh = 16 * Math.pow(2, (this.lows / 99) * 9.3 + oct * 0.5); if (fh > top) fh = top;
        let fl = 60 * Math.pow(2, (this.highs / 99) * 8.3 + oct); if (fl > top) fl = top;
        const gHt = Math.tan((Math.PI * fh) / sr), gLt = Math.tan((Math.PI * fl) / sr);
        // resonance fades out where a filter is parked at the end of its range (fully open)
        const q = resonance(this.fb), fbU = this.fb / 99;
        let eh = this.lows / 12; if (eh > 1) eh = 1;
        let el = (99 - this.highs) / 8; if (el > 1) el = 1;
        const kHt = 1 / (0.7 + (q - 0.7) * eh), kLt = 1 / (0.7 + (q - 0.7) * el);
        const drt = 1 + 2.5 * fbU * fbU, ogt = 1 / Math.sqrt(drt);
        if (first) { gH = gHt; gL = gLt; kH = kHt; kL = kLt; dr = drt; og = ogt; }
        gHi = (gHt - gH) / CR; gLi = (gLt - gL) / CR; kHi = (kHt - kH) / CR; kLi = (kLt - kL) / CR;
        dri = (drt - dr) / CR; ogi = (ogt - og) / CR;
      }
      cnt--;
      gH += gHi; gL += gLi; kH += kHi; kL += kLi; dr += dri; og += ogi;

      const xl = L[i], xr = R[i];
      let e = xl < 0 ? -xl : xl; const er = xr < 0 ? -xr : xr; if (er > e) e = er;
      env += (e > env ? envA : envR) * (e - env);

      // left
      let x = fastTanh(xl * dr);
      let ke = kH + BETA * hbl * hbl, a1 = 1 / (1 + gH * (gH + ke)), a2 = gH * a1;
      let v3 = x - h2l, v1 = a1 * h1l + a2 * v3, v2 = h2l + a2 * h1l + gH * a2 * v3;
      h1l = 2 * v1 - h1l; h2l = 2 * v2 - h2l; hbl = v1;
      x = x - ke * v1 - v2;
      ke = kL + BETA * lbl * lbl; a1 = 1 / (1 + gL * (gL + ke)); a2 = gL * a1;
      v3 = x - l2l; v1 = a1 * l1l + a2 * v3; v2 = l2l + a2 * l1l + gL * a2 * v3;
      l1l = 2 * v1 - l1l; l2l = 2 * v2 - l2l; lbl = v1;
      L[i] = fastTanh(v2 * og * 1.25) * 0.95;

      // right
      x = fastTanh(xr * dr);
      ke = kH + BETA * hbr * hbr; a1 = 1 / (1 + gH * (gH + ke)); a2 = gH * a1;
      v3 = x - h2r; v1 = a1 * h1r + a2 * v3; v2 = h2r + a2 * h1r + gH * a2 * v3;
      h1r = 2 * v1 - h1r; h2r = 2 * v2 - h2r; hbr = v1;
      x = x - ke * v1 - v2;
      ke = kL + BETA * lbr * lbr; a1 = 1 / (1 + gL * (gL + ke)); a2 = gL * a1;
      v3 = x - l2r; v1 = a1 * l1r + a2 * v3; v2 = l2r + a2 * l1r + gL * a2 * v3;
      l1r = 2 * v1 - l1r; l2r = 2 * v2 - l2r; lbr = v1;
      R[i] = fastTanh(v2 * og * 1.25) * 0.95;
    }

    const z = 1e-30;
    if (h1l < z && h1l > -z) h1l = 0; if (h2l < z && h2l > -z) h2l = 0; if (l1l < z && l1l > -z) l1l = 0; if (l2l < z && l2l > -z) l2l = 0;
    if (h1r < z && h1r > -z) h1r = 0; if (h2r < z && h2r > -z) h2r = 0; if (l1r < z && l1r > -z) l1r = 0; if (l2r < z && l2r > -z) l2r = 0;
    if (env < z) env = 0;
    s[0] = h1l; s[1] = h2l; s[2] = hbl; s[3] = l1l; s[4] = l2l; s[5] = lbl;
    s[6] = h1r; s[7] = h2r; s[8] = hbr; s[9] = l1r; s[10] = l2r; s[11] = lbr;
    this.env = env; this.cnt = cnt;
    this.gH = gH; this.gL = gL; this.kH = kH; this.kL = kL; this.dr = dr; this.og = og;
    this.gHi = gHi; this.gLi = gLi; this.kHi = kHi; this.kLi = kLi; this.dri = dri; this.ogi = ogi;
  }
}
