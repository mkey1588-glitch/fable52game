// DNA: a strand of hex digits read as a staircase waveform. Each cycle reads a run of digits starting
// at the wave number; the modifier sets how many digits fit in one cycle (the last one is cut short by
// the cycle reset). Noise swaps part of every step for a fresh random level, separately per channel, so
// the tone frays into clocked stereo noise. Every step edge is band-limited; a resonant low-pass follows.
import { SVF, Noise, fastTanh } from '../dsp/util.js';
import { STRAND, readLength } from '../../shared/defs/engine-dna.js';

const N = STRAND.length;
const LEVELS = new Float32Array(N);
for (let i = 0; i < N; i++) LEVELS[i] = STRAND[i] / 7.5 - 1;

const OUT = 0.8;
let seed = 0x2f6e2b1;

export default class DnaVoice {
  constructor(sr) {
    this.sr = sr;
    this.ph = 1; this.j = 0;
    this.curL = 0; this.curR = 0;
    this.aL = 0; this.bL = 0; this.nL = 0; this.aR = 0; this.bR = 0; this.nR = 0;
    this.fL = new SVF(); this.fR = new SVF();
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    this.noise = new Noise(seed);
    this.vel = 1; this.fc = 0;
  }

  noteOn(freq, vel, p, ctx) {
    this.vel = vel;
    if (ctx && ctx.legato) return;
    this.ph = 1;                // the first sample starts a new cycle; the edge is band-limited like any other
  }

  noteOff() {}

  render(outL, outR, n, freq, p) {
    const sr = this.sr;
    const f0 = freq < 8 ? 8 : freq > sr * 0.45 ? sr * 0.45 : freq;
    const dt = f0 / sr;
    const wave = (((Math.round(p.wave) - 1) % N) + N) % N;
    // at most three steps in four samples: very high notes read fewer digits
    let S = readLength(p.modifier);
    if (S * dt > 0.75) S = 0.75 / dt < 2 ? 2 : 0.75 / dt;
    const invS = 1 / S;

    // mean and spread of the digits in the read window, for a centred wave of even loudness
    const full = Math.floor(S), part = S - full;
    let sum = 0, sq = 0;
    for (let k = 0; k < full; k++) { const v = LEVELS[(wave + k) % N]; sum += v; sq += v * v; }
    if (part > 0) { const v = LEVELS[(wave + full) % N]; sum += v * part; sq += v * v * part; }
    const mean = sum * invS;
    const dev = Math.sqrt(Math.max(1e-6, sq * invS - mean * mean));
    const nz = p.noise <= 0 ? 0 : p.noise >= 99 ? 1 : p.noise / 99;
    const a = nz * Math.sqrt(nz), an = a * 0.85;
    const g = ((1 - a) * 0.5) / (dev < 0.2 ? 0.2 : dev);

    // low-pass: follows the keyboard halfway, opens a little with velocity, rings more when closed
    const x = Math.max(0, Math.min(1, p.filter / 99));
    let fc = 170 * Math.pow(2, 6.8 * x + 0.6 * (this.vel - 0.8)) * Math.sqrt(f0 / 261.6);
    fc = fc < 30 ? 30 : fc > sr * 0.45 ? sr * 0.45 : fc;
    this.fc = this.fc > 0 ? this.fc + (fc - this.fc) * 0.4 : fc;
    const q = 0.9 + 1.5 * (1 - x);
    const fL = this.fL, fR = this.fR, noise = this.noise;
    fL.set(this.fc, q, sr); fR.set(this.fc, q, sr);

    // every edge becomes a four-point band-limited step (integrated cubic B-spline) spread over the
    // two samples before and after it, so the output runs two samples late
    let ph = this.ph, j = this.j, curL = this.curL, curR = this.curR;
    let aL = this.aL, bL = this.bL, nL = this.nL, aR = this.aR, bR = this.bR, nR = this.nR;
    for (let i = 0; i < n; i++) {
      ph += dt;
      let d = -1;
      if (ph >= 1) { ph -= 1; d = ph / dt; j = (ph * S) | 0; }
      else { const k = (ph * S) | 0; if (k !== j) { j = k; d = (ph - k * invS) / dt; } }
      let vL = curL + nL, vR = curR + nR;
      nL = 0; nR = 0;
      if (d >= 0) {
        if (d > 1) d = 1;
        const pat = (LEVELS[(wave + j) % N] - mean) * g;
        const tL = pat + an * noise.next(), tR = pat + an * noise.next();
        const hL = tL - curL, hR = tR - curR;
        const d2 = d * d, e = d - 1, e2 = e * e, f = 1 - d, f2 = f * f;
        const r0 = d2 * d2 * 0.041666667, r1 = 0.5 + 0.66666667 * e - e2 * e * 0.33333333 - e2 * e2 * 0.125;
        const r2 = 0.5 + 0.66666667 * d - d2 * d * 0.33333333 + d2 * d2 * 0.125, r3 = -f2 * f2 * 0.041666667;
        aL += hL * r0; bL += hL * r1; vL += hL * r2; nL = hL * r3;
        aR += hR * r0; bR += hR * r1; vR += hR * r2; nR = hR * r3;
        curL = tL; curR = tR;
      }
      outL[i] = fastTanh(fL.lp(aL)) * OUT;
      outR[i] = fastTanh(fR.lp(aR)) * OUT;
      aL = bL; bL = vL; aR = bR; bR = vR;
    }
    this.ph = ph; this.j = j; this.curL = curL; this.curR = curR;
    this.aL = aL; this.bL = bL; this.nL = nL; this.aR = aR; this.bR = bR; this.nR = nR;
  }
}
