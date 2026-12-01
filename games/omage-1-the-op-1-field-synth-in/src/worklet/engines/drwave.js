// Dr Wave: windowed hard sync. A short wave restarts on every cycle of the note and a window fades it
// out before the restart, so the spectrum is a formant at (ratio x note) sampled at the harmonics.
// The window is a raised cosine for long waves and sharpens to a fourth-power decay for short ones,
// which widens the formant and keeps a body under it. A second copy of the same tone, shifted in
// phase, is added: harmonic k is scaled by cos(pi k phase), a comb locked to the pitch. Steps of the
// saw and square are band-limited. A resonant low-pass follows; the chorus (three modulated taps)
// runs once on the summed voices.
import { SVF, Delay, sinT, fastTanh } from '../dsp/util.js';
import { waveType, waveRatio, windowBlend } from '../../shared/defs/engine-drwave.js';

const OUT = 0.3;
const POWER = [0.5, 0.3333, 0.3333, 1];      // mean square of each short wave
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

// One sample of the windowed-sync oscillator, two samples late: every step of the short wave is
// replaced by a four-point band-limited step (integrated cubic B-spline) spread over the two samples
// before and after it. s[o] half-cycle index of the short wave, s[o + 1] last phase, s[o + 2] and
// s[o + 3] the two samples still open to correction, s[o + 4] correction waiting for the next sample.
// Phase, increment, ratio and window blend are read from s[IN ..] and the sample is left in s[IN + 4]:
// numbers passed to or returned from a call this size would land on the heap, twice per sample.
const IN = 10;
function osc(type, s, o) {
  const ph = s[IN], dt = s[IN + 1], R = s[IN + 2], m = s[IN + 3];
  const wrapped = ph < s[o + 1];
  s[o + 1] = ph;
  const sp = ph * R, k2 = sp * 2, k = k2 | 0, x = sp - (sp | 0);
  const u = (1 - ph) * (1 - ph), wc = 0.5 + 0.5 * sinT(0.25 + 0.5 * ph), w = wc + m * (u * u - wc);
  let v, H = 0, d = 0;
  if (type === 0) v = sinT(sp);
  else if (type === 1) v = x < 0.25 ? 4 * x : x < 0.75 ? 2 - 4 * x : 4 * x - 4;
  else if (type === 2) {
    v = x < 0.5 ? 2 * x : 2 * x - 2;
    if (!wrapped && k !== s[o] && (k & 1)) { H = -2 * w; d = (k2 - k) / (2 * dt * R); }
  } else {
    v = x < 0.5 ? 1 : -1;
    if (wrapped) { H = 1; d = ph / dt; }                      // the faded-out tail restarts at +1
    else if (k !== s[o]) { H = k & 1 ? -2 * w : 2 * w; d = (k2 - k) / (2 * dt * R); }
  }
  s[o] = k;
  v = v * w + s[o + 4];
  let a = s[o + 2], b = s[o + 3], next = 0;
  if (H !== 0) {
    if (d > 1) d = 1;
    const d2 = d * d, e = d - 1, e2 = e * e, f = 1 - d, f2 = f * f;
    a += H * d2 * d2 * 0.041666667;
    b += H * (0.5 + 0.66666667 * e - e2 * e * 0.33333333 - e2 * e2 * 0.125);
    v += H * (-0.5 + 0.66666667 * d - d2 * d * 0.33333333 + d2 * d2 * 0.125);
    next = -H * f2 * f2 * 0.041666667;
  }
  s[o + 2] = b; s[o + 3] = v; s[o + 4] = next;
  s[IN + 4] = a;
}

class Chorus {
  constructor(sr) {
    this.sr = sr;
    this.d = new Delay(Math.ceil(sr * 0.03));
    this.p1 = 0; this.p2 = 0; this.amt = 0;
  }

  process(L, R, n, p) {
    const sr = this.sr, d = this.d, c = clamp01(p.chorus / 99);
    if (c <= 0 && this.amt < 1e-4) {
      this.amt = 0;
      for (let i = 0; i < n; i++) d.write((L[i] + R[i]) * 0.5);
      return;
    }
    const base = 0.009 * sr, dep = (0.0005 + 0.0036 * c) * sr, dep2 = 0.00016 * sr * c;
    const i1 = (0.27 + 0.55 * c) / sr, i2 = 5.6 / sr, da = (c - this.amt) / n;
    let amt = this.amt, p1 = this.p1, p2 = this.p2;
    for (let i = 0; i < n; i++) {
      amt += da;
      const l = L[i], r = R[i];
      d.write((l + r) * 0.5);
      p1 += i1; if (p1 >= 1) p1 -= 1;
      p2 += i2; if (p2 >= 1) p2 -= 1;
      const a = d.read(base + dep * sinT(p1) + dep2 * sinT(p2));
      const b = d.read(base + dep * sinT(p1 + 0.3333) + dep2 * sinT(p2 + 0.3333));
      const e = d.read(base + dep * sinT(p1 + 0.6667) + dep2 * sinT(p2 + 0.6667));
      const wet = amt * 0.6, dry = 1 - 0.3 * amt;
      L[i] = l * dry + wet * (a + 0.4 * b);
      R[i] = r * dry + wet * (e + 0.4 * b);
    }
    this.amt = amt; this.p1 = p1; this.p2 = p2;
  }
}

export default class DrWaveVoice {
  constructor(sr) {
    this.sr = sr;
    this.ph = 0; this.R = 1; this.phi = 0; this.fc = 0; this.dc = 0; this.g = 0;
    this.s = new Float64Array(IN + 5);
    this.flt = new SVF();
    this.kSmooth = 1 - Math.exp(-1 / (0.012 * sr));
    this.kDc = 1 - Math.exp((-6.2832 * 12) / sr);
    this.vel = 1; this.fresh = true; this.last = -1;
  }

  noteOn(freq, vel, p, ctx) {
    this.vel = vel;
    if (ctx && ctx.legato) return;
    const now = (ctx && ctx.time) || 0;
    if (this.last < 0 || now - this.last > 0.02) {
      // the voice was idle: start the cycle from rest (a sounding voice keeps running, click-free)
      this.fresh = true;
      this.ph = 0; this.dc = 0; this.g = 0; this.fc = 0;
      this.s.fill(0);
      this.flt.reset();
    }
  }

  noteOff() {}

  render(outL, outR, n, freq, p, ctx) {
    const sr = this.sr, s = this.s, flt = this.flt;
    if (ctx) this.last = ctx.time;
    const f0 = freq < 8 ? 8 : freq > sr * 0.45 ? sr * 0.45 : freq;
    const dt = f0 / sr;
    const type = waveType(p.wave);
    // keep the short wave below a ninth of the sample rate (its step correction needs the room)
    let Rt = waveRatio(p.wave);
    const rmax = sr / (9 * f0);
    if (Rt > rmax) Rt = rmax < 1 ? 1 : rmax;
    const phiT = clamp01(p.phase / 99) * 0.5;
    if (this.fresh) { this.R = Rt; this.phi = phiT; this.fresh = false; }

    const x = clamp01(p.filter / 99);
    let fc = 200 * Math.pow(2, 6.6 * x + 0.5 * (this.vel - 0.8)) * Math.sqrt(f0 / 261.6);
    fc = fc < 30 ? 30 : fc > sr * 0.45 ? sr * 0.45 : fc;
    this.fc = this.fc > 0 ? this.fc + (fc - this.fc) * 0.4 : fc;
    flt.set(this.fc, 2.3, sr);

    // level: the window and wave set the power of one copy; two copies add in phase at phase 0 and
    // as unrelated signals further out
    const mb = windowBlend(this.R), near = 1 - this.phi * 7;
    const w2 = 0.375 * (1 - mb) * (1 - mb) + 0.359 * mb * (1 - mb) + 0.111 * mb * mb;
    const gT = OUT / (Math.sqrt(POWER[type] * w2) * (1.3 + 0.7 * (near > 0 ? near : 0)));
    if (this.g <= 0) this.g = gT;
    const dg = (gT - this.g) / n;
    const ks = this.kSmooth, kDc = this.kDc, lim = 0.5 * dt;
    const fa1 = flt.a1, fa2 = flt.a2, fa3 = flt.a3;
    let ph = this.ph, R = this.R, phi = this.phi, dc = this.dc, g = this.g, ic1 = flt.ic1, ic2 = flt.ic2;
    s[IN + 1] = dt;
    for (let i = 0; i < n; i++) {
      ph += dt; if (ph >= 1) ph -= 1;
      // glide ratio and phase slowly enough that neither oscillator ever runs backwards
      let dR = (Rt - R) * ks; const limR = lim * R;
      if (dR > limR) dR = limR; else if (dR < -limR) dR = -limR;
      R += dR;
      let dp = (phiT - phi) * ks;
      if (dp > lim) dp = lim; else if (dp < -lim) dp = -lim;
      phi += dp;
      let pb = ph + phi; if (pb >= 1) pb -= 1;
      const m = R >= 4 ? 1 : (R - 1) * 0.33333;
      g += dg;
      s[IN] = ph; s[IN + 2] = R; s[IN + 3] = m;
      osc(type, s, 0);
      const first = s[IN + 4];
      s[IN] = pb;
      osc(type, s, 5);
      // resonant low-pass, state in locals
      const v3 = (first + s[IN + 4]) * g - ic2, v1 = fa1 * ic1 + fa2 * v3, v2 = ic2 + fa2 * ic1 + fa3 * v3;
      ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2;
      let y = v2;
      dc += kDc * (y - dc);
      y = fastTanh(y - dc);        // soft ceiling for the settings where formant and resonance meet
      outL[i] = y; outR[i] = y;
    }
    this.ph = ph; this.R = R; this.phi = phi; this.dc = dc; this.g = g;
    flt.ic1 = ic1; flt.ic2 = ic2;
  }
}

DrWaveVoice.Post = Chorus;
