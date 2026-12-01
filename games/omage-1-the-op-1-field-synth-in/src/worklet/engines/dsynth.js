// Dsynth: two band-limited oscillators (sine > square > saw morph), each shaped by its own one-knob
// envelope, crossfaded into a four-pole low-pass. Oscillator 2 runs at a fraction of the note and its
// enveloped output cross-modulates oscillator 1: linear FM, ring, hard sync (with an envelope sweep),
// audio-rate filter FM, wave folding, or FM, ring and folding together.
import { SVF, sinT, polyBlep, fastTanh } from '../dsp/util.js';
import { RATIOS, envAttack, envDecay } from '../../shared/defs/engine-dsynth.js';

//             OFF  FM    FM+   RING SYNC FLT  FOLD MAX
const FM =    [0,   0.42, 0.95, 0,   0,   0,   0,   0.95];
const RING =  [0,   0,    0,    1,   0,   0,   0,   0.7];
const SYNC =  [0,   0,    0,    0,   1,   0,   0,   0];
const FFM =   [0,   0,    0,    0,   0,   1,   0,   0];
const FOLD =  [0,   0,    0,    0,   0,   0,   1,   1];

const DRIVE = 0.6, OUT = 0.8;   // gentle saturation: stacked oscillators and resonance stay bounded
const DETUNE = 1.0012;        // oscillator 2 drifts slowly against oscillator 1
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

// wave value 0..99 -> weights of -sine, saw and the half-cycle-shifted saw (their difference is a square)
function weights(v, w, o) {
  const x = clamp01(v / 99);
  if (x < 0.5) { const t = x * 2; w[o] = 1 - t; w[o + 1] = 0.72 * t; w[o + 2] = 0.72 * t; }
  else { const t = (x - 0.5) * 2; w[o] = 0; w[o + 1] = 0.72 + 0.38 * t; w[o + 2] = 0.72 * (1 - t); }
}

// One oscillator sample is -cs * sine + ca * saw - cb * (saw half a cycle on), with band-limited steps.
// The render loop computes it inline: nothing in there may cross a function call as a number per sample.

// the same without step correction on the main saw (used at a sync restart, which is corrected explicitly)
function raw(ph, dt, cs, ca, cb) {
  let v = ca * (2 * ph - 1);
  if (cs !== 0) v -= cs * sinT(ph);
  if (cb !== 0) { let q = ph + 0.5; if (q >= 1) q -= 1; v -= cb * (2 * q - 1 - polyBlep(q, dt)); }
  return v;
}

export default class DSynthVoice {
  constructor(sr) {
    this.sr = sr;
    this.ph1 = 0; this.ph2 = 0;
    this.e1 = 0; this.e2 = 0; this.st1 = 1; this.st2 = 1;      // envelope levels and stages (0 attack, 1 decay)
    this.fA = new SVF(); this.fB = new SVF();
    this.w = new Float64Array(6);
    this.v1 = -1; this.v2 = -1; this.fc = 0;
    this.o1 = 0; this.pend = 0; this.dc = 0;
    this.kDc = 1 - Math.exp((-6.2832 * 12) / sr);
    this.vel = 1; this.last = -1;
  }

  noteOn(freq, vel, p, ctx) {
    this.vel = vel;
    if (ctx && ctx.legato) return;
    const now = (ctx && ctx.time) || 0;
    if (this.last < 0 || now - this.last > 0.02) {
      // the voice was idle: start from rest
      this.ph1 = 0; this.ph2 = 0; this.e1 = 0; this.e2 = 0; this.o1 = 0; this.pend = 0; this.dc = 0;
      this.fA.reset(); this.fB.reset(); this.v1 = -1; this.v2 = -1; this.fc = 0;
    }
    this.st1 = 0; this.st2 = 0;
  }

  noteOff() {}

  render(outL, outR, n, freq, p, ctx) {
    const sr = this.sr, w = this.w, fA = this.fA, fB = this.fB;
    if (ctx) this.last = ctx.time;
    const f0 = freq < 8 ? 8 : freq > sr * 0.3 ? sr * 0.3 : freq;
    const mode = Math.max(0, Math.min(7, Math.round(p.mode)));
    const ri = Math.max(0, Math.min(RATIOS.length - 1, Math.round(p.freq2)));
    const dt1 = f0 / sr, dt2 = (f0 * RATIOS[ri] * DETUNE) / sr;

    this.v1 = this.v1 < 0 ? p.wave1 : this.v1 + (p.wave1 - this.v1) * 0.5;
    this.v2 = this.v2 < 0 ? p.wave2 : this.v2 + (p.wave2 - this.v2) * 0.5;
    weights(this.v1, w, 0); weights(this.v2, w, 3);
    const cs1 = w[0], ca1 = w[1], cb1 = w[2], cs2 = w[3], ca2 = w[4], cb2 = w[5];

    const a1 = 1 / (envAttack(p.env1) * sr), d1 = Math.exp(-1 / (envDecay(p.env1) * sr));
    const a2 = 1 / (envAttack(p.env2) * sr), d2 = Math.exp(-1 / (envDecay(p.env2) * sr));
    // equal-power crossfade, exactly 0 at either end
    const xf = clamp01(p.xfade / 99), g1 = xf >= 1 ? 0 : sinT(0.25 + 0.25 * xf), g2 = xf <= 0 ? 0 : sinT(0.25 * xf);

    const fm = FM[mode], ring = RING[mode], sync = SYNC[mode] > 0, ffm = FFM[mode] > 0, fold = FOLD[mode] > 0;

    // filter: half keyboard tracking, a little velocity, and the envelopes open it by up to 1.5 octaves
    let e1 = this.e1, e2 = this.e2;
    if (e1 < 1e-7 && this.st1 === 1) e1 = 0;      // a finished decay stops instead of drifting into denormals
    if (e2 < 1e-7 && this.st2 === 1) e2 = 0;
    const eMix = e1 * g1 * g1 + e2 * g2 * g2;
    let fc = 50 * Math.pow(2, 8.6 * clamp01(p.cutoff / 99) + 1.5 * (eMix - 0.6) + 0.6 * (this.vel - 0.8)) * Math.pow(f0 / 261.6, 0.4);
    fc = fc < 30 ? 30 : fc > sr * 0.42 ? sr * 0.42 : fc;
    this.fc = this.fc > 0 ? this.fc + (fc - this.fc) * 0.4 : fc;
    fc = this.fc;
    fA.set(fc, 0.7, sr); fB.set(fc, 2.1, sr);
    const wn = (Math.PI * fc) / sr, kA = fA.k, kB = fB.k;

    const kDc = this.kDc;
    let ph1 = this.ph1, ph2 = this.ph2, st1 = this.st1, st2 = this.st2, o1 = this.o1, pend = this.pend, dc = this.dc;
    // both filter stages: coefficients and state in locals
    let fa1 = fA.a1, fa2 = fA.a2, fa3 = fA.a3, fb1 = fB.a1, fb2 = fB.a2, fb3 = fB.a3;
    let sA1 = fA.ic1, sA2 = fA.ic2, sB1 = fB.ic1, sB2 = fB.ic2;
    if (e1 === 0 && e2 === 0 && st1 === 1 && st2 === 1 && dc === 0 && sA1 === 0 && sA2 === 0 && sB1 === 0 && sB2 === 0) {
      // both envelopes have run out and the filters are at rest: a held voice is silent
      outL.fill(0, 0, n); outR.fill(0, 0, n);
      return;
    }
    for (let i = 0; i < n; i++) {
      if (st1 === 0) { e1 += a1; if (e1 >= 1) { e1 = 1; st1 = 1; } } else e1 *= d1;
      if (st2 === 0) { e2 += a2; if (e2 >= 1) { e2 = 1; st2 = 1; } } else e2 *= d2;

      // oscillator 2
      ph2 += dt2;
      let restart = -1;
      if (ph2 >= 1) { ph2 -= 1; if (sync) restart = ph2 / dt2; }
      let o2 = 0;
      if (cs2 !== 0) o2 -= cs2 * sinT(ph2);
      if (ca2 !== 0) o2 += ca2 * (2 * ph2 - 1 - polyBlep(ph2, dt2));
      if (cb2 !== 0) { let q = ph2 + 0.5; if (q >= 1) q -= 1; o2 -= cb2 * (2 * q - 1 - polyBlep(q, dt2)); }
      const mod = o2 * e2;

      // oscillator 1, one sample late so a sync restart can correct the sample before it
      let i1 = dt1;
      if (fm !== 0) { i1 = dt1 * (1 + fm * mod); if (i1 < 0) i1 = 0; else if (i1 > 0.45) i1 = 0.45; }
      else if (sync) { i1 = dt1 * (1 + 3 * e2); if (i1 > 0.45) i1 = 0.45; }
      ph1 += i1; if (ph1 >= 1) ph1 -= 1;
      let now;
      o1 = pend;
      if (restart >= 0) {
        if (restart > 1) restart = 1;
        let before = ph1 - restart * i1; if (before < 0) before += 1;
        ph1 = restart * i1;
        const h = (raw(0, i1, cs1, ca1, cb1) - raw(before, i1, cs1, ca1, cb1)) * 0.5;
        o1 += h * restart * restart;
        now = raw(ph1, i1, cs1, ca1, cb1) - h * (1 - restart) * (1 - restart);
      } else {
        now = 0;
        if (cs1 !== 0) now -= cs1 * sinT(ph1);
        if (ca1 !== 0) now += ca1 * (2 * ph1 - 1 - polyBlep(ph1, i1));
        if (cb1 !== 0) { let q = ph1 + 0.5; if (q >= 1) q -= 1; now -= cb1 * (2 * q - 1 - polyBlep(q, i1)); }
      }
      pend = now;

      let s1 = o1;
      if (ring !== 0) { const r = ring * e2; s1 = o1 * (1 + r * (1.5 * o2 - 1)); }
      let y = g1 * e1 * s1 + g2 * mod;
      if (fold) y = sinT(y * (0.28 + 0.95 * e2)) * 0.9;

      if (ffm) {
        const m = 1 + 0.85 * mod;
        let x = wn * m * m; if (x > 1.1) x = 1.1;
        const x2 = x * x, gg = x * (1 + x2 * (0.33333 + x2 * (0.13333 + x2 * 0.05397)));
        fa1 = 1 / (1 + gg * (gg + kA)); fa2 = gg * fa1; fa3 = gg * fa2;
        fb1 = 1 / (1 + gg * (gg + kB)); fb2 = gg * fb1; fb3 = gg * fb2;
      }
      // two low-pass stages (state variable, zero-delay feedback)
      let v3 = y - sA2, v1 = fa1 * sA1 + fa2 * v3, v2 = sA2 + fa2 * sA1 + fa3 * v3;
      sA1 = 2 * v1 - sA1; sA2 = 2 * v2 - sA2;
      v3 = v2 - sB2; v1 = fb1 * sB1 + fb2 * v3; v2 = sB2 + fb2 * sB1 + fb3 * v3;
      sB1 = 2 * v1 - sB1; sB2 = 2 * v2 - sB2;
      y = v2;
      dc += kDc * (y - dc);
      y = fastTanh((y - dc) * DRIVE) * OUT;
      outL[i] = y; outR[i] = y;
    }
    this.ph1 = ph1; this.ph2 = ph2; this.e1 = e1; this.e2 = e2; this.st1 = st1; this.st2 = st2;
    fA.ic1 = sA1; fA.ic2 = sA2; fB.ic1 = sB1; fB.ic2 = sB2;
    fA.flush(); fB.flush();
    this.o1 = o1; this.pend = pend; this.dc = dc < 1e-15 && dc > -1e-15 ? 0 : dc;
  }
}
