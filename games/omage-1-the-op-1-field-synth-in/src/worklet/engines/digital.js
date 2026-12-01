// Digital: two sine oscillators locked to one master phase, each folded by a sine wave shaper.
// Oscillator B runs whole octaves away from A and is detuned against it; the pair is mixed or
// ring-modulated. "Digitalness" resamples the result as a staircase with a whole number of steps per
// cycle (band-limited at every step) and rounds it to fewer and fewer bits.
import { sinT } from '../dsp/util.js';

const LEVEL = 0.5;
const WIDTH = 0.5;
const PH0 = 4;
const INV_TAU = 0.15915494;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

// The shaper is sin(index * (s + asym * (s^2 - 1/2))) * norm with s the oscillator's sine: odd harmonics
// from the fold, even ones from the asymmetry. Table phases are kept positive (the +4, PH0 at the
// oscillator). The render loop spells it out: nothing in there is passed through a call per sample.
const asymOf = (index) => 0.35 * (index < 2 ? index * 0.5 : 1);
const normOf = (index, asym) => { const x = index * (1 + 0.5 * asym); return 1 / sinT(x < 1.5708 ? x * INV_TAU : 0.25); };

export default class DigitalVoice {
  constructor(sr) {
    this.sr = sr;
    this.m = 0;                 // master phase, one cycle per four cycles of the note
    this.offA = 0; this.offB = 0;
    this.ratio = 8; this.vel = 1;
    this.iA = 1; this.iB = 1; this.rm = 0; this.wet = 0;
    this.stepIdx = 0; this.holdL = 0; this.holdR = 0; this.pendL = 0; this.pendR = 0; this.cleanL = 0; this.cleanR = 0;
    this.dxL = 0; this.dyL = 0; this.dxR = 0; this.dyR = 0;
    this.last = -1; this.fresh = true;
  }

  noteOn(freq, vel, p, ctx) {
    this.vel = vel;
    if (ctx && ctx.legato) return;
    const now = (ctx && ctx.time) || 0;
    if (this.last < 0 || now - this.last > 0.02) {
      this.fresh = true;
      this.m = 0; this.offA = 0; this.offB = 0; this.stepIdx = 0;
      this.holdL = this.holdR = this.pendL = this.pendR = this.cleanL = this.cleanR = 0;
      this.dxL = this.dyL = this.dxR = this.dyR = 0;
    }
  }

  noteOff() {}

  render(outL, outR, n, freq, p, ctx) {
    const sr = this.sr;
    const f0 = freq < 8 ? 8 : freq > sr * 0.4 ? sr * 0.4 : freq;
    const oct = Math.round(p.octave < -2 ? -2 : p.octave > 3 ? 3 : p.octave);
    const wantRatio = Math.pow(2, oct + 2);
    if (this.fresh) this.ratio = wantRatio;
    let ratio = this.ratio;
    const fB = f0 * Math.max(ratio, wantRatio) * 0.25;

    const r = clamp01(p.ring / 99), d = clamp01(p.digital / 99);
    // lower half of the range detunes, the upper half fades the ring product in and the detune back out
    const rx = clamp01((r - 0.45) / 0.5), rm1 = rx * rx * (3 - 2 * rx);
    const fall = clamp01((r - 0.5) / 0.5);
    const cents = r <= 0.5 ? 35 * Math.pow(r * 2, 1.5) : 35 - 31 * fall * fall * (3 - 2 * fall);

    // fold depth, limited so the partials of each oscillator (and of their product) stay below Nyquist
    const want = (0.05 + 9.5 * Math.pow(clamp01(p.shaper / 99), 1.25)) * (0.7 + 0.3 * this.vel);
    const band = 0.45 * sr * (1 - 0.5 * rm1);
    const limA = (band / f0 - 3) / 1.35, limB = (band / fB - 3) / 1.35;
    const iA1 = Math.max(0.05, Math.min(want, limA)), iB1 = Math.max(0.05, Math.min(want, limB));

    // staircase: steps per cycle of A and word length
    let steps = Math.round(6 * Math.pow(2, (1 - d) * 4.4));
    const maxSteps = Math.floor((0.4 * sr) / f0);
    if (steps > maxSteps) steps = maxSteps;
    const wet1 = steps < 2 ? 0 : Math.min(1, d * 8);
    const q = Math.pow(2, 13 - 11 * Math.pow(d, 1.5)), invQ = 1 / q;

    if (this.fresh) { this.iA = iA1; this.iB = iB1; this.rm = rm1; this.wet = wet1; }
    let iA = this.iA, iB = this.iB, rm = this.rm, wet = this.wet;
    const dIA = (iA1 - iA) / n, dIB = (iB1 - iB) / n, dRm = (rm1 - rm) / n, dWet = (wet1 - wet) / n;
    // asymmetry and normalisation belong to the fold depth: they move with it while it ramps
    const ramp = iA !== iA1 || iB !== iB1;
    let asA = asymOf(iA1), asB = asymOf(iB1), nA = normOf(iA1, asA), nB = normOf(iB1, asB);

    // A stays on the played pitch and B goes sharp; at unison they part symmetrically
    const dm = f0 / sr / 4;
    const rel = Math.pow(2, cents / 1200) - 1;
    const dOffA = oct === 0 ? (f0 / sr) * rel * -0.5 : 0;
    const dOffBu = (f0 / sr / 4) * rel * (oct === 0 ? 0.5 : 1);   // per unit of ratio
    let offA = this.offA, offB = this.offB;
    if (cents < 0.05) {
      // no detune: pull the oscillators back into lock
      offA -= Math.round(offA); offB -= Math.round(offB);
      offA *= 0.9; offB *= 0.9;
    }

    const stepRate = 4 * steps, dStep = stepRate * dm;
    const wA = 0.5 * (1 + WIDTH), wB = 0.5 * (1 - WIDTH);
    const dcR = 1 - (6.2832 * 12) / sr;
    let m = this.m, stepIdx = this.stepIdx;
    let holdL = this.holdL, holdR = this.holdR, pendL = this.pendL, pendR = this.pendR, cleanL = this.cleanL, cleanR = this.cleanR;
    let dxL = this.dxL, dyL = this.dyL, dxR = this.dxR, dyR = this.dyR;
    const stepped = wet > 0 || wet1 > 0, clean = wet < 1 || wet1 < 1;

    for (let i = 0; i < n; i++) {
      m += dm;
      if (m >= 1) { m -= 1; ratio = wantRatio; }   // every octave of B is at phase zero here
      offA += dOffA; offB += dOffBu * ratio;
      iA += dIA; iB += dIB; rm += dRm; wet += dWet;
      if (ramp) {
        asA = 0.35 * (iA < 2 ? iA * 0.5 : 1); asB = 0.35 * (iB < 2 ? iB * 0.5 : 1);
        const xa = iA * (1 + 0.5 * asA), xb = iB * (1 + 0.5 * asB);
        nA = 1 / sinT(xa < 1.5708 ? xa * INV_TAU : 0.25); nB = 1 / sinT(xb < 1.5708 ? xb * INV_TAU : 0.25);
      }

      let l = 0, rr = 0;
      if (clean) {
        const sa = sinT(PH0 + 4 * m + offA), sb = sinT(PH0 + m * ratio + offB);
        const a = sinT(4 + iA * INV_TAU * (sa + asA * (sa * sa - 0.5))) * nA, b = sinT(4 + iB * INV_TAU * (sb + asB * (sb * sb - 0.5))) * nB;
        const prod = a * b * rm, k = 1 - rm;
        // one sample late, like the staircase path
        l = cleanL; rr = cleanR;
        cleanL = (a * wA + b * wB) * k + prod; cleanR = (a * wB + b * wA) * k + prod;
      }
      if (stepped) {
        const sv = m * stepRate, idx = Math.floor(sv);
        let sl = holdL, sr2 = holdR;
        if (idx !== stepIdx) {
          stepIdx = idx;
          let fr = (sv - idx) / dStep; if (fr > 1) fr = 1;
          const mm = m - fr * dm;
          const sa = sinT(PH0 + 4 * mm + offA), sb = sinT(PH0 + mm * ratio + offB);
          const a = sinT(4 + iA * INV_TAU * (sa + asA * (sa * sa - 0.5))) * nA, b = sinT(4 + iB * INV_TAU * (sb + asB * (sb * sb - 0.5))) * nB;
          const prod = a * b * rm, k = 1 - rm;
          const nl = Math.round(((a * wA + b * wB) * k + prod) * q) * invQ, nr = Math.round(((a * wB + b * wA) * k + prod) * q) * invQ;
          const hl = nl - holdL, hr = nr - holdR;
          const after = 0.5 * (1 - fr) * (1 - fr), before = 0.5 * fr * fr;
          sl = nl - hl * after; sr2 = nr - hr * after;
          pendL += hl * before; pendR += hr * before;
          holdL = nl; holdR = nr;
        }
        l += (pendL - l) * wet; rr += (pendR - rr) * wet;
        pendL = sl; pendR = sr2;
      }
      // dc blocker (the ring product of equal frequencies has a constant term)
      dyL = l - dxL + dcR * dyL; dxL = l;
      dyR = rr - dxR + dcR * dyR; dxR = rr;
      outL[i] = dyL * LEVEL; outR[i] = dyR * LEVEL;
    }

    if (offA > 1 || offA < -1) offA -= Math.round(offA);
    if (offB > 1 || offB < -1) offB -= Math.round(offB);
    this.m = m; this.ratio = ratio; this.offA = offA; this.offB = offB; this.stepIdx = stepIdx;
    this.iA = iA1; this.iB = iB1; this.rm = rm1; this.wet = wet1;
    this.holdL = holdL; this.holdR = holdR; this.pendL = pendL; this.pendR = pendR; this.cleanL = cleanL; this.cleanR = cleanR;
    this.dxL = dxL; this.dyL = dyL; this.dxR = dxR; this.dyR = dyR;
    this.fresh = false;
    this.last = (ctx && ctx.time) || 0;
  }
}
