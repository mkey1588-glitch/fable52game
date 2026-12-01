// Dimension: band-limited pulse / square / saw / saw + sub oscillator (or key-clocked noise) with a
// little pitch drift, into two 18 dB resonant low-pass filters, one per side. The stereo amount moves
// the two cutoffs apart and sweeps them slowly against each other; a short cross-fed chorus on the
// summed voices adds the rest of the width.
import { polyBlep, sinT, fastTanh, Noise, SVF, Delay } from '../dsp/util.js';
import { cutoffHz } from '../../shared/defs/engine-dimension.js';

const LEVEL = 0.5;
const PULSE_W = 0.12;
const NOISE_RATE = 32;            // noise clock in steps per cycle of the note
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
let serial = 0;

class DimensionPost {
  constructor(sr) {
    this.sr = sr;
    this.dL = new Delay(Math.ceil(sr * 0.02)); this.dR = new Delay(Math.ceil(sr * 0.02));
    this.ph = 0; this.amt = 0;
  }
  process(L, R, n, p) {
    const sr = this.sr, amt1 = 0.5 * clamp01((p.stereo || 0) / 99);
    let amt = this.amt, ph = this.ph;
    const dAmt = (amt1 - amt) / n, base = 0.0092 * sr, depth = 0.0016 * sr, dph = 0.43 / sr;
    const dL = this.dL, dR = this.dR;
    for (let i = 0; i < n; i++) {
      const l = L[i], r = R[i];
      dL.write(l); dR.write(r);
      amt += dAmt;
      if (amt > 1e-4) {
        ph += dph; if (ph >= 1) ph -= 1;
        const m = depth * sinT(ph);
        const wl = dL.read(base + m), wr = dR.read(base - m), dry = 1 - 0.35 * amt;
        L[i] = l * dry + amt * (wl - 0.45 * wr);
        R[i] = r * dry + amt * (wr - 0.45 * wl);
      }
    }
    this.amt = amt1; this.ph = ph;
  }
}

export default class DimensionVoice {
  static Post = DimensionPost;

  constructor(sr) {
    this.sr = sr;
    this.id = serial++;
    this.ph = 0.5; this.sub = 0; this.nph = 0; this.hold = 0;
    this.noise = new Noise(0x51f15e + this.id * 7919);
    this.fL = new SVF(); this.fR = new SVF();
    this.pL = 0; this.pR = 0;                      // extra one-pole per side
    this.g = new Float32Array(5);                  // source levels: noise, pulse, square, saw, sub
    this.cut = -1; this.q = 1;
    this.t = this.id * 1.37;                       // free-running clock for drift and sweep
    this.last = -1; this.fresh = true;
  }

  noteOn(freq, vel, p, ctx) {
    if (ctx && ctx.legato) return;
    const now = (ctx && ctx.time) || 0;
    if (this.last < 0 || now - this.last > 0.02) {
      this.fresh = true;
      this.ph = 0.5; this.sub = 0.25; this.nph = 0;
      this.fL.reset(); this.fR.reset(); this.pL = 0; this.pR = 0;
    }
  }

  noteOff() {}

  render(outL, outR, n, freq, p, ctx) {
    const sr = this.sr, g = this.g;
    const st = clamp01(p.stereo / 99), res = clamp01(p.res / 99);
    const wave = ((Math.round(p.wave) % 5) + 5) % 5;
    this.t += n / sr; if (this.t > 4000) this.t -= 4000;
    const t = this.t;

    // slow drift of a few cents keeps stacked voices from locking together
    const cents = 2.4 * sinT(t * 0.11 + this.id * 0.31) + 1.3 * sinT(t * 0.37 + this.id * 0.53);
    const dt = Math.min(0.45, (freq * (1 + cents * 0.00057779)) / sr);
    const width = PULSE_W + 0.025 * sinT(t * 0.29 + this.id * 0.19);

    // filter: the cutoff setting glides, the two sides sweep against each other
    const cutV = p.cutoff < 0 ? 0 : p.cutoff > 99 ? 99 : p.cutoff;
    if (this.fresh || this.cut < 0) this.cut = cutV; else this.cut += (cutV - this.cut) * 0.3;
    const sweep = 0.22 * st * sinT(t * 0.23 + this.id * 0.41);
    const q1 = 0.62 + res * res * 15;
    if (this.fresh) this.q = q1; else this.q += (q1 - this.q) * 0.3;
    const q = this.q;
    const hzL = cutoffHz(this.cut, p.stereo, -1) * Math.pow(2, sweep), hzR = cutoffHz(this.cut, p.stereo, 1) * Math.pow(2, -sweep);
    this.fL.set(hzL, q, sr); this.fR.set(hzR, q, sr);
    const aL = 1 - Math.exp((-6.2832 * Math.min(hzL * 2.5, sr * 0.45)) / sr), aR = 1 - Math.exp((-6.2832 * Math.min(hzR * 2.5, sr * 0.45)) / sr);
    // resonance is paid for with input level; the output stage saturates softly
    const pre = (q > 1 ? Math.pow(q, -0.35) : 1) * 1.2;

    // source levels (cross-faded when the waveform changes)
    const t0 = wave === 0 ? 0.95 : 0, t1 = wave === 1 ? 1.05 : 0, t2 = wave === 2 ? 0.62 : 0;
    const t3 = wave === 3 ? 1 : wave === 4 ? 0.72 : 0, t4 = wave === 4 ? 0.5 : 0;
    const k = this.fresh ? 1 : 0.35;
    const n0 = g[0] + (t0 - g[0]) * k, n1 = g[1] + (t1 - g[1]) * k, n2 = g[2] + (t2 - g[2]) * k, n3 = g[3] + (t3 - g[3]) * k, n4 = g[4] + (t4 - g[4]) * k;
    let g0 = g[0], g1 = g[1], g2 = g[2], g3 = g[3], g4 = g[4];
    if (this.fresh) { g0 = n0; g1 = n1; g2 = n2; g3 = n3; g4 = n4; }
    const d0 = (n0 - g0) / n, d1 = (n1 - g1) / n, d2 = (n2 - g2) / n, d3 = (n3 - g3) / n, d4 = (n4 - g4) / n;
    const useN = g0 > 1e-4 || n0 > 1e-4, useP = g1 > 1e-4 || n1 > 1e-4, useQ = g2 > 1e-4 || n2 > 1e-4, useS = g3 > 1e-4 || n3 > 1e-4, useB = g4 > 1e-4 || n4 > 1e-4;
    g[0] = n0 < 1e-4 && t0 === 0 ? 0 : n0; g[1] = n1 < 1e-4 && t1 === 0 ? 0 : n1; g[2] = n2 < 1e-4 && t2 === 0 ? 0 : n2;
    g[3] = n3 < 1e-4 && t3 === 0 ? 0 : n3; g[4] = n4 < 1e-4 && t4 === 0 ? 0 : n4;

    const fL = this.fL, fR = this.fR, noise = this.noise;
    const dts = dt * 0.5, dn = Math.min(1, dt * NOISE_RATE);
    let ph = this.ph, sub = this.sub, nph = this.nph, hold = this.hold, pL = this.pL, pR = this.pR;

    for (let i = 0; i < n; i++) {
      ph += dt; if (ph >= 1) ph -= 1;
      g0 += d0; g1 += d1; g2 += d2; g3 += d3; g4 += d4;
      let x = 0;
      if (useS) x += g3 * (ph + ph - 1 - polyBlep(ph, dt));
      if (useQ) {
        let h = ph + 0.5; if (h >= 1) h -= 1;
        x += g2 * ((ph < 0.5 ? 1 : -1) + polyBlep(ph, dt) - polyBlep(h, dt));
      }
      if (useP) {
        let h = ph + 1 - width; if (h >= 1) h -= 1;
        x += g1 * ((ph < width ? 2 - width - width : -width - width) + polyBlep(ph, dt) - polyBlep(h, dt));
      }
      if (useB) {
        sub += dts; if (sub >= 1) sub -= 1;
        let h = sub + 0.5; if (h >= 1) h -= 1;
        x += g4 * ((sub < 0.5 ? 1 : -1) + polyBlep(sub, dts) - polyBlep(h, dts));
      }
      if (useN) {
        nph += dn; if (nph >= 1) { nph -= 1; hold = noise.next(); }
        x += g0 * hold;
      }
      x *= pre;
      fL.tick(x); fR.tick(x);
      pL += aL * (fL.lpv - pL); pR += aR * (fR.lpv - pR);
      outL[i] = fastTanh(pL) * LEVEL; outR[i] = fastTanh(pR) * LEVEL;
    }

    this.ph = ph; this.sub = sub; this.nph = nph; this.hold = hold; this.pL = pL; this.pR = pR;
    this.fresh = false;
    this.last = (ctx && ctx.time) || 0;
  }
}
