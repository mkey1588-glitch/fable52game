// Mother: stereo reverb. Four all-pass diffusers per channel feed an eight-line feedback delay
// network (Hadamard mixing, an all-pass and a damping shelf inside every line, half of the lines
// slowly modulated). A gate on the wet signal follows the dry input.
import { TAU, sinT } from '../dsp/util.js';
import { decaySeconds, roomScale, MAX_SCALE, preDelaySeconds, gateHoldSeconds, gateReleaseSeconds, gateThreshold } from '../../shared/defs/fx-mother.js';

const N = 8;
const LINE_MS = [41.3, 47.9, 55.1, 61.7, 68.9, 77.3, 86.9, 97.1];      // at room scale 1
const LOOP_AP_MS = [13.1, 17.3, 19.9, 23.3, 27.1, 29.9, 33.7, 37.9];
const IN_AP_MS = [4.31, 6.17, 9.43, 13.61, 4.73, 6.71, 8.89, 14.27];   // left four, right four
const LFO_HZ = [0.31, 0.43, 0.53, 0.37, 0.61, 0.47, 0.71, 0.41];
const IN_G = 0.62, LOOP_G = 0.5, RT2 = 0.35355339;
const WET = 0.62, EARLY = 0.7;
const pow2 = (n) => { let s = 2; while (s < n) s <<= 1; return s; };
const u = (v) => (v > 0 ? (v < 99 ? v / 99 : 1) : 0);

export default class Mother {
  constructor(sr) {
    this.sr = sr;
    const ms = sr / 1000;
    this.len = new Float64Array(N); this.apN = new Int32Array(N); this.inN = new Int32Array(N);
    for (let k = 0; k < N; k++) {
      this.len[k] = LINE_MS[k] * ms;
      this.apN[k] = Math.round(LOOP_AP_MS[k] * ms) | 1;
      this.inN[k] = Math.round(IN_AP_MS[k] * ms) | 1;
    }
    this.lineSize = pow2(LINE_MS[N - 1] * ms * MAX_SCALE + 0.002 * sr + 8);
    this.apSize = pow2(LOOP_AP_MS[N - 1] * ms + 4);
    this.inSize = pow2(IN_AP_MS[N - 1] * ms + 4);
    this.preSize = pow2(0.03 * sr + 8);
    this.lines = new Float32Array(this.lineSize * N);
    this.aps = new Float32Array(this.apSize * N);
    this.inAp = new Float32Array(this.inSize * N);
    this.pre = new Float32Array(this.preSize * 2);
    this.d = new Float64Array(N); this.dInc = new Float64Array(N); this.g = new Float64Array(N); this.ga = new Float64Array(N);
    this.lp = new Float64Array(N); this.lo = new Float64Array(N); this.v = new Float64Array(N);
    this.ph = new Float64Array(N);
    for (let k = 0; k < N; k++) this.ph[k] = k / N;
    this.envA = 1 - Math.exp(-1 / (0.001 * sr)); this.envR = 1 - Math.exp(-1 / (0.05 * sr));
    this.gateA = 1 - Math.exp(-1 / (0.004 * sr));
    this.started = false;
    this.reset();
  }

  reset() {
    this.lines.fill(0); this.aps.fill(0); this.inAp.fill(0); this.pre.fill(0);
    this.lp.fill(0); this.lo.fill(0);
    this.w = 0; this.aw = 0; this.iw = 0; this.pw = 0;
    this.inL = 0; this.inR = 0; this.inLoL = 0; this.inLoR = 0;
    this.env = 0; this.hold = 0; this.gg = 1;
    this.started = false;
  }

  process(L, R, n, p) {
    const sr = this.sr;
    const colU = u(p.color), mixU = u(p.mix), gate = p.gate > 0 ? p.gate : 0;
    const d = this.d, dInc = this.dInc, g = this.g, ga = this.ga, len = this.len, apN = this.apN, inN = this.inN, ph = this.ph;
    const lp = this.lp, lo = this.lo, v = this.v;
    const dryT = Math.cos(mixU * Math.PI / 2), pdT = preDelaySeconds(p.distance) * sr;
    if (!this.started) {
      // first block after a reset: start on the targets instead of gliding to them
      this.started = true;
      this.size = roomScale(p.distance); this.rt = decaySeconds(p.distance);
      for (let k = 0; k < N; k++) d[k] = len[k] * this.size;
      this.pd = pdT; this.dry = dryT; this.wet = -1;
    }
    const kb = 1 - Math.exp(-n / (0.12 * sr));
    this.size += (roomScale(p.distance) - this.size) * kb;
    this.rt += (decaySeconds(p.distance) - this.rt) * kb;
    const size = this.size, depth = 0.0005 * sr, dec = -6.9078 / (this.rt * sr);
    let g2 = 0;
    for (let k = 0; k < N; k++) {
      let target = len[k] * size;
      if (k & 1) {
        let q = ph[k] + (LFO_HZ[k] * n) / sr; if (q >= 1) q -= 1;
        ph[k] = q; target += depth * sinT(q);
      } else target = Math.round(target);
      dInc[k] = (target - d[k]) / n;
      // every sample of delay loses the same amount, inside the all-pass too, so all modes
      // of the network decay at one rate
      g[k] = Math.exp(dec * target); ga[k] = Math.exp(dec * apN[k]);
      const gk = g[k] * ga[k]; g2 += gk * gk;
    }
    // longer decays build up more level: turn them down so the wet level stays comparable
    g2 /= N;
    const wetT = Math.sin(mixU * Math.PI / 2) * WET * Math.pow(1 - g2, 0.42) / Math.pow(g2, 0.4);
    if (this.wet < 0) this.wet = wetT;
    const dryInc = (dryT - this.dry) / n, wetInc = (wetT - this.wet) / n;
    const pdInc = (pdT - this.pd) / n;

    // tone: shelf inside the loop (how fast the highs die), low cut that rises on the bright side
    const fLP = 1200 * Math.pow(7.5, colU), keep = 0.08 + 0.87 * colU;
    const aL = 1 - Math.exp((-TAU * Math.min(fLP, 0.45 * sr)) / sr);
    const fHP = colU <= 0.5 ? 30 : 30 * Math.pow(12, (colU - 0.5) * 2);
    const aH = 1 - Math.exp((-TAU * fHP) / sr);
    const aIn = 1 - Math.exp((-TAU * Math.min(fLP * 2.2, 0.45 * sr)) / sr);

    const gateOn = gate >= 0.5;
    const thr = gateThreshold(gate), holdN = gateHoldSeconds(gate) * sr;
    const gateR = 1 - Math.exp(-1 / (gateReleaseSeconds(gate) * sr)), gateA = this.gateA;
    const envA = this.envA, envR = this.envR;

    const lines = this.lines, aps = this.aps, inAp = this.inAp, pre = this.pre;
    const lineSize = this.lineSize, lm = lineSize - 1, apSize = this.apSize, am = apSize - 1;
    const inSize = this.inSize, im = inSize - 1, preSize = this.preSize, pm = preSize - 1;
    let w = this.w, aw = this.aw, iw = this.iw, pw = this.pw;
    let inL = this.inL, inR = this.inR, inLoL = this.inLoL, inLoR = this.inLoR;
    let env = this.env, hold = this.hold, gg = this.gg, pd = this.pd, dry = this.dry, wet = this.wet;

    for (let i = 0; i < n; i++) {
      const xl = L[i], xr = R[i];
      // gate follows the dry input
      let e = xl < 0 ? -xl : xl; const er = xr < 0 ? -xr : xr; if (er > e) e = er;
      env += (e > env ? envA : envR) * (e - env);
      if (gateOn) {
        if (env > thr) hold = holdN; else if (hold > 0) hold--;
        if (hold > 0) gg += gateA * (1 - gg); else gg -= gateR * gg;
      } else gg += gateA * (1 - gg);

      // pre-delay
      pre[pw] = xl; pre[preSize + pw] = xr;
      pd += pdInc;
      let rp = pw - pd, ri = Math.floor(rp), f = rp - ri, i0 = ri & pm, i1 = (ri + 1) & pm;
      let il = pre[i0] + (pre[i1] - pre[i0]) * f, ir = pre[preSize + i0] + (pre[preSize + i1] - pre[preSize + i0]) * f;
      pw = (pw + 1) & pm;
      // input tone
      // (the tiny offset keeps the delay memory out of denormals once the tail has died)
      inL += aIn * (il - inL); inLoL += aH * (inL - inLoL); il = inL - inLoL + 1e-18;
      inR += aIn * (ir - inR); inLoR += aH * (inR - inLoR); ir = inR - inLoR + 1e-18;
      // input diffusion
      for (let a = 0; a < 4; a++) {
        const b = a * inSize, z = inAp[b + ((iw - inN[a]) & im)], y = z - IN_G * il;
        inAp[b + iw] = il + IN_G * y; il = y;
      }
      for (let a = 4; a < 8; a++) {
        const b = a * inSize, z = inAp[b + ((iw - inN[a]) & im)], y = z - IN_G * ir;
        inAp[b + iw] = ir + IN_G * y; ir = y;
      }
      iw = (iw + 1) & im;

      // delay network
      for (let k = 0; k < N; k++) {
        const dk = d[k] + dInc[k]; d[k] = dk;
        rp = w - dk; ri = Math.floor(rp); f = rp - ri;
        const b = k * lineSize, s0 = lines[b + (ri & lm)], s1 = lines[b + ((ri + 1) & lm)];
        let x = s0 + (s1 - s0) * f;
        const ab = k * apSize, z = aps[ab + ((aw - apN[k]) & am)] * ga[k], y = z - LOOP_G * x;
        aps[ab + aw] = x + LOOP_G * y;
        const l = lp[k] + aL * (y - lp[k]); lp[k] = l;
        x = l + keep * (y - l);
        const h = lo[k] + aH * (x - lo[k]); lo[k] = h;
        v[k] = (x - h) * g[k];
      }
      // output: four lines per side plus the diffused input as the first reflection
      const wl = v[0] - v[2] + v[4] - v[6] + EARLY * il, wr = v[1] - v[3] + v[5] - v[7] + EARLY * ir;
      const a0 = v[0] + v[1], a1 = v[0] - v[1], a2 = v[2] + v[3], a3 = v[2] - v[3];
      const a4 = v[4] + v[5], a5 = v[4] - v[5], a6 = v[6] + v[7], a7 = v[6] - v[7];
      const b0 = a0 + a2, b1 = a1 + a3, b2 = a0 - a2, b3 = a1 - a3;
      const b4 = a4 + a6, b5 = a5 + a7, b6 = a4 - a6, b7 = a5 - a7;
      lines[w] = (b0 + b4) * RT2 + il;
      lines[lineSize + w] = (b1 + b5) * RT2 + ir;
      lines[2 * lineSize + w] = (b2 + b6) * RT2 - il;
      lines[3 * lineSize + w] = (b3 + b7) * RT2 - ir;
      lines[4 * lineSize + w] = (b0 - b4) * RT2 + il;
      lines[5 * lineSize + w] = (b1 - b5) * RT2 + ir;
      lines[6 * lineSize + w] = (b2 - b6) * RT2 - il;
      lines[7 * lineSize + w] = (b3 - b7) * RT2 - ir;
      w = (w + 1) & lm; aw = (aw + 1) & am;

      dry += dryInc; wet += wetInc;
      const wg = wet * gg;
      L[i] = xl * dry + wl * wg; R[i] = xr * dry + wr * wg;
    }

    for (let k = 0; k < N; k++) {
      if (lp[k] < 1e-30 && lp[k] > -1e-30) lp[k] = 0;
      if (lo[k] < 1e-30 && lo[k] > -1e-30) lo[k] = 0;
    }
    if (inL < 1e-30 && inL > -1e-30) inL = 0; if (inR < 1e-30 && inR > -1e-30) inR = 0;
    if (inLoL < 1e-30 && inLoL > -1e-30) inLoL = 0; if (inLoR < 1e-30 && inLoR > -1e-30) inLoR = 0;
    if (env < 1e-30) env = 0; if (gg < 1e-30) gg = 0;
    this.w = w; this.aw = aw; this.iw = iw; this.pw = pw;
    this.inL = inL; this.inR = inR; this.inLoL = inLoL; this.inLoR = inLoR;
    this.env = env; this.hold = hold; this.gg = gg; this.pd = pdT; this.dry = dryT; this.wet = wetT;
  }
}
