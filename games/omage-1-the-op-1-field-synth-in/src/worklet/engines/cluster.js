// Cluster: up to six free-running band-limited saws, each with an optional detuned twin ("unitor").
// The wave envelope staggers the entry of the outer waves and opens a gentle low-pass, so the stack
// blooms from one mellow wave into the full cluster.
import { sinT } from '../dsp/util.js';

const MAXW = 6;
// detune position of each wave, centre first then alternating outwards (-1..1)
const POS = [0, 0.4, -0.42, 0.78, -0.7, -1];
const PAN = [-0.12, 0.55, -0.6, 0.95, -0.9, 0.3];
// order in which the waves arrive during the bloom (fraction of the bloom time)
const STAG = [0, 0.16, 0.3, 0.48, 0.66, 0.84];
const DRIFT_HZ = [0.19, 0.31, 0.23, 0.41, 0.29, 0.37];
const LEVEL = 0.55;

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

export default class ClusterVoice {
  constructor(sr) {
    this.sr = sr;
    this.ph = new Float64Array(MAXW);
    this.ph2 = new Float64Array(MAXW);
    this.g = new Float32Array(MAXW);    // current gain of each wave
    this.g2 = new Float32Array(MAXW);   // current gain of each twin
    for (let k = 0; k < MAXW; k++) { this.ph[k] = (k * 0.6180339) % 1; this.ph2[k] = (0.37 + k * 0.7548777) % 1; }
    this.g[0] = 1;
    this.t = 0; this.bright = 1; this.a = 1; this.norm = LEVEL;
    this.l1 = 0; this.l2 = 0; this.r1 = 0; this.r2 = 0;
    this.lfo = 0; this.last = -1; this.fresh = true;
  }

  noteOn(freq, vel, p, ctx) {
    if (ctx && ctx.legato) return;
    const now = (ctx && ctx.time) || 0;
    // an idle voice restarts cleanly; a sounding one is retriggered without a jump
    this.fresh = this.last < 0 || now - this.last > 0.02;
    this.t = 0;
    this.bright = (p.waveEnv || 0) < 1 ? 1 : 0;
  }

  noteOff() {}

  render(outL, outR, n, freq, p, ctx) {
    const sr = this.sr;
    const wavesF = p.waves < 1 ? 1 : p.waves > MAXW ? MAXW : p.waves;
    const w = clamp01(p.waveEnv / 99), s = clamp01(p.spread / 99), u = clamp01(p.unitor / 99);
    const T = 6 * Math.pow(w, 2.2);                          // bloom time in seconds
    const spreadCents = 0.6 + 100 * s * s;
    const twinLevel = sinT(Math.min(1, u * 1.6) * 0.25);     // quarter sine: full from about 60
    const twinCents = 5 + 24 * u, driftCents = 2 + 7 * u;
    const width = Math.min(1, 0.3 + 1.2 * s + 0.8 * u);
    const blockSec = n / sr;
    this.lfo += blockSec; if (this.lfo > 1000) this.lfo -= 1000;

    // brightness contour and filter coefficient
    if (T < 0.003) this.bright = 1;
    else this.bright += (1 - this.bright) * (1 - Math.exp(-blockSec / (T * 0.45)));
    const hi = sr * 0.45, lo = Math.min(hi, freq * 2 + 180);
    const fc = lo * Math.pow(hi / lo, this.bright);
    const a1 = 1 - Math.exp((-6.2832 * fc) / sr);
    if (this.fresh) { this.a = a1; this.l1 = this.l2 = this.r1 = this.r2 = 0; }
    const a0 = this.a, da = (a1 - a0) / n;
    this.a = a1;

    for (let i = 0; i < n; i++) { outL[i] = 0; outR[i] = 0; }

    // keep the centre of the cluster on pitch whatever the number of waves
    let power = 0, mean = 0, count = 0;
    for (let k = 0; k < MAXW; k++) { const a = clamp01(wavesF - k); mean += a * POS[k]; count += a; }
    mean /= count;
    const g = this.g, g2 = this.g2;
    for (let k = 0; k < MAXW; k++) {
      const active = clamp01(wavesF - k);
      let bloom = 1;
      if (k > 0 && T >= 0.003) {
        const x = clamp01((this.t - STAG[k] * T) / (T * 0.22 + 0.004));
        bloom = x * x * (3 - 2 * x);
      }
      power += active * active * (1 + twinLevel * twinLevel);
      const target = active * bloom, target2 = target * twinLevel;
      const gA = this.fresh ? target : g[k], gB = gA + (target - gA) * (this.fresh ? 1 : 0.3);
      const hA = this.fresh ? target2 : g2[k], hB = hA + (target2 - hA) * (this.fresh ? 1 : 0.3);
      g[k] = gB < 1e-5 && target === 0 ? 0 : gB;
      g2[k] = hB < 1e-5 && target2 === 0 ? 0 : hB;
      const sign = k & 1 ? -1 : 1;
      const pan = PAN[k] * width;

      if (gA > 0 || gB > 0) {
        const dt = Math.min(0.45, (freq * Math.pow(2, ((POS[k] - mean) * spreadCents - sign * twinCents * 0.5 * twinLevel) / 1200)) / sr);
        const gl = Math.sqrt(0.5 * (1 - pan)), gr = Math.sqrt(0.5 * (1 + pan));
        const dg = (gB - gA) / n;
        let ph = this.ph[k], gg = gA;
        for (let i = 0; i < n; i++) {
          ph += dt; if (ph >= 1) ph -= 1;
          let v = ph + ph - 1;
          if (ph < dt) { const x = ph / dt; v -= x + x - x * x - 1; } else if (ph > 1 - dt) { const x = (ph - 1) / dt; v -= x * x + x + x + 1; }
          gg += dg; v *= gg;
          outL[i] += v * gl; outR[i] += v * gr;
        }
        this.ph[k] = ph;
      }
      if (hA > 0 || hB > 0) {
        const drift = driftCents * sinT(this.lfo * DRIFT_HZ[k] + k * 0.17);
        const dt = Math.min(0.45, (freq * Math.pow(2, ((POS[k] - mean) * spreadCents + sign * (twinCents * 0.5 + drift)) / 1200)) / sr);
        const pan2 = -pan * 0.85 + (k === 0 ? 0.2 * width : 0);
        const gl = Math.sqrt(0.5 * (1 - pan2)), gr = Math.sqrt(0.5 * (1 + pan2));
        const dg = (hB - hA) / n;
        let ph = this.ph2[k], gg = hA;
        for (let i = 0; i < n; i++) {
          ph += dt; if (ph >= 1) ph -= 1;
          let v = ph + ph - 1;
          if (ph < dt) { const x = ph / dt; v -= x + x - x * x - 1; } else if (ph > 1 - dt) { const x = (ph - 1) / dt; v -= x * x + x + x + 1; }
          gg += dg; v *= gg;
          outL[i] += v * gl; outR[i] += v * gr;
        }
        this.ph2[k] = ph;
      }
    }

    // level follows the size of the full cluster, so the bloom also swells
    const norm1 = LEVEL / Math.sqrt(power < 1 ? 1 : power);
    const norm0 = this.fresh ? norm1 : this.norm, dn = (norm1 - norm0) / n;
    this.norm = norm1;
    let l1 = this.l1, l2 = this.l2, r1 = this.r1, r2 = this.r2, a = a0, nm = norm0;
    for (let i = 0; i < n; i++) {
      a += da; nm += dn;
      l1 += a * (outL[i] * nm - l1); l2 += a * (l1 - l2);
      r1 += a * (outR[i] * nm - r1); r2 += a * (r1 - r2);
      outL[i] = l2; outR[i] = r2;
    }
    this.l1 = l1; this.l2 = l2; this.r1 = r1; this.r2 = r2;

    this.t += blockSec;
    this.fresh = false;
    this.last = (ctx && ctx.time) || 0;
  }
}
