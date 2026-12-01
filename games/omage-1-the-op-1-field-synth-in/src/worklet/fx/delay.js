// Stereo ping-pong tape echo. The input is summed into the left line, the left line feeds the right
// line and the right line feeds back, so repeats alternate sides. Every pass goes through a
// band-limiting loop filter and a soft saturator, so repeats get darker and can never run away.
// Speed and tempo changes glide like a tape changing speed; range changes crossfade.
import { fastTanh, sinT } from '../dsp/util.js';
import { RANGES, echoSeconds, speedZone, echoGain } from '../../shared/defs/fx-delay.js';

const MAX_SEC = 4.6;
const SPREAD = 0.3;        // part of each side's echo that leaks to the other side
const XFADE = 0.03;        // range crossfade, seconds
const MODE_FADE = 0.008;   // forward <-> backward switch fade, seconds

export default class DelayFx {
  constructor(sr) {
    this.sr = sr;
    let n = 2; while (n < sr * MAX_SEC + 8) n <<= 1;
    this.bl = new Float32Array(n); this.br = new Float32Array(n);
    this.mask = n - 1; this.maxD = n - 8;
    this.slew = 1 - Math.exp(-1 / (0.12 * sr));
    this.aHp = 1 - Math.exp((-2 * Math.PI * 90) / sr);
    this.reset();
  }

  reset() {
    this.bl.fill(0); this.br.fill(0);
    this.w = 0;
    this.key = -1; this.ri = 0; this.rev = false;
    this.d = 1; this.dOld = 1; this.xf = 1; this.fade = 1;
    this.pA = 0;
    this.g = -1; this.lev = -1;
    this.lpL = 0; this.lpR = 0; this.hpL = 0; this.hpR = 0;
  }

  /** Echo length in samples for a range index (kept in sync with the tempo when it has to be shortened). */
  _samples(ri, speed, bpm, limit) {
    let s = echoSeconds(ri, speed, bpm) * this.sr;
    if (RANGES[ri].ms) { if (s > limit) s = limit; } else while (s > limit) s *= 0.5;
    return s < 2 ? 2 : Math.round(s);
  }

  process(L, R, n, p, ctx) {
    const sr = this.sr, bl = this.bl, br = this.br, mask = this.mask;
    let ri = Math.round(p.range);
    if (!(ri >= 0)) ri = 0; else if (ri >= RANGES.length) ri = RANGES.length - 1;
    const speed = p.speed < 0 ? 0 : p.speed > 99 ? 99 : p.speed;
    const bpm = ctx && ctx.bpm ? ctx.bpm : 120;
    const wantRev = RANGES[ri].reverse === true;
    const free = RANGES[ri].ms !== undefined;
    const key = ri * 4 + (free ? 0 : speedZone(speed)) + 1;

    if (this.key < 0) {
      this.key = key; this.ri = ri; this.rev = wantRev; this.xf = 1; this.fade = 1;
      this.d = this._samples(ri, speed, bpm, this.maxD);
    } else if (wantRev !== this.rev) {
      // fade the taps out, swap direction, fade back in
      if (this.fade <= 0) {
        this.rev = wantRev; this.key = key; this.ri = ri; this.xf = 1; this.pA = 0;
        this.d = this._samples(ri, speed, bpm, this.maxD);
      }
    } else if (key !== this.key && this.xf >= 1) {
      if (this.rev) { this.key = key; this.ri = ri; } else {
        this.dOld = Math.round(this.d);
        this.key = key; this.ri = ri; this.xf = 0;
        this.d = this._samples(ri, speed, bpm, this.maxD);
      }
    }

    const gT = echoGain(p.feedback);
    const lv = p.level <= 0 ? 0 : p.level >= 99 ? 1 : p.level / 99;
    const levT = lv * Math.sqrt(lv);
    if (this.g < 0) { this.g = gT; this.lev = levT; }
    const gInc = (gT - this.g) / n, levInc = (levT - this.lev) / n;
    let g = this.g, lev = this.lev;

    // slower tape sounds darker
    const rate = free && !this.rev ? Math.pow(2, (speed - 50) / 50) : 1;
    const aLp = 1 - Math.exp((-2 * Math.PI * Math.min(6500 * Math.pow(rate, 0.6), sr * 0.4)) / sr);
    const aHp = this.aHp;

    const fadeT = wantRev !== this.rev ? 0 : 1;
    const fadeStep = 1 / (MODE_FADE * sr);
    let fade = this.fade, w = this.w;
    let lpL = this.lpL, lpR = this.lpR, hpL = this.hpL, hpR = this.hpR;

    if (!this.rev) {
      const tgt = this._samples(this.ri, speed, bpm, this.maxD);
      const k = this.slew, dOld = this.dOld, xfInc = 1 / (XFADE * sr);
      let d = this.d, xf = this.xf;
      for (let i = 0; i < n; i++) {
        if (d !== tgt) {
          let st = (tgt - d) * k;
          if (st > 0.5) st = 0.5; else if (st < -0.5) st = -0.5;
          d += st;
          if (tgt - d < 0.01 && d - tgt < 0.01) d = tgt;
        }
        const rp = w - d, i0 = Math.floor(rp), f = rp - i0, ia = i0 & mask, ib = (i0 + 1) & mask;
        let yl = bl[ia] + (bl[ib] - bl[ia]) * f, yr = br[ia] + (br[ib] - br[ia]) * f;
        if (xf < 1) {
          const io = (w - dOld) & mask;
          yl = bl[io] + (yl - bl[io]) * xf; yr = br[io] + (yr - br[io]) * xf;
          xf += xfInc;
        }
        if (fade !== fadeT) { fade += fadeT > fade ? fadeStep : -fadeStep; if (fade > 1) fade = 1; else if (fade < 0) fade = 0; }
        lpL += aLp * (yl * fade - lpL); hpL += aHp * (lpL - hpL);
        lpR += aLp * (yr * fade - lpR); hpR += aHp * (lpR - hpR);
        const fl = lpL - hpL, fr = lpR - hpR;
        g += gInc; lev += levInc;
        bl[w] = 2 * fastTanh(0.5 * ((L[i] + R[i]) * 0.5 + g * fr));
        br[w] = 2 * fastTanh(0.5 * g * fl);
        w = (w + 1) & mask;
        L[i] += lev * (fl + SPREAD * fr);
        R[i] += lev * (fr + SPREAD * fl);
      }
      this.d = d; this.xf = xf;
    } else {
      // backward echoes: two read heads run against the tape, half a chunk apart, each under a sin^2 window
      let N = this._samples(this.ri, speed, bpm, (this.maxD >> 1) - 4);
      N += N & 1;
      const half = N >> 1, inv = 0.5 / N;
      let pA = this.pA;
      if (pA >= N) pA = 0;
      for (let i = 0; i < n; i++) {
        let pB = pA + half; if (pB >= N) pB -= N;
        const s = sinT(pA * inv), wa = s * s, wb = 1 - wa;
        const ia = (w - 2 * pA - 2) & mask, ib = (w - 2 * pB - 2) & mask;
        if (fade !== fadeT) { fade += fadeT > fade ? fadeStep : -fadeStep; if (fade > 1) fade = 1; else if (fade < 0) fade = 0; }
        const yl = (bl[ia] * wa + bl[ib] * wb) * fade, yr = (br[ia] * wa + br[ib] * wb) * fade;
        if (++pA >= N) pA = 0;
        lpL += aLp * (yl - lpL); hpL += aHp * (lpL - hpL);
        lpR += aLp * (yr - lpR); hpR += aHp * (lpR - hpR);
        const fl = lpL - hpL, fr = lpR - hpR;
        g += gInc; lev += levInc;
        bl[w] = 2 * fastTanh(0.5 * ((L[i] + R[i]) * 0.5 + g * fr));
        br[w] = 2 * fastTanh(0.5 * g * fl);
        w = (w + 1) & mask;
        L[i] += lev * (fl + SPREAD * fr);
        R[i] += lev * (fr + SPREAD * fl);
      }
      this.pA = pA;
    }
    this.fade = fade; this.w = w; this.g = gT; this.lev = levT;
    // a tail that has died away rests at 0 instead of sinking into denormals
    if (lpL < 1e-20 && lpL > -1e-20) lpL = 0; if (lpR < 1e-20 && lpR > -1e-20) lpR = 0; if (hpL < 1e-20 && hpL > -1e-20) hpL = 0; if (hpR < 1e-20 && hpR > -1e-20) hpR = 0;
    this.lpL = lpL; this.lpR = lpR; this.hpL = hpL; this.hpR = hpR;
  }
}
