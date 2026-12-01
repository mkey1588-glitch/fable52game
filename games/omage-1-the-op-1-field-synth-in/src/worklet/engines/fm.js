// FM voice: four sine operators joined by a small modulation matrix, so a topology is just a set
// of matrix targets and switching one glides instead of clicking. The core runs at twice the
// sample rate and is decimated with a half-band filter; the modulation depth is also reined in
// when the estimated bandwidth would pass the oversampled Nyquist. The depth has a short built-in
// decay after each key strike and follows key velocity.
import { sinT } from '../dsp/util.js';
import { RATIOS, TOPOLOGIES } from '../../shared/defs/engine-fm.js';

const INV_TAU = 1 / (Math.PI * 2);
const DET = [0, 1, -0.8, 0.55];                     // how far each operator follows the detune
const MODSRC = [1, 2, 3, 2, 3, 3];                  // modulating operator of each matrix pair
const LEVEL = RATIOS.map((r) => r.map((v) => (v > 1 ? Math.pow(v, -0.6) : 1)));      // carriers: higher is quieter
const DEPTH = RATIOS.map((r) => r.map((v) => 1 / (1 + 0.1 * Math.max(0, v - 1))));  // modulators: higher is shallower
const c01 = (x) => (x > 0 ? (x < 1 ? x : 1) : 0);

// half-band decimator taps at distance 1, 3, 5 from the centre (centre tap 0.5)
const HB = [0, 0, 0];
{
  let s = 0;
  for (let i = 0; i < 3; i++) { const k = 2 * i + 1; HB[i] = (Math.sin((Math.PI * k) / 2) / (Math.PI * k)) * (0.54 + 0.46 * Math.cos((Math.PI * k) / 6)); s += 2 * HB[i]; }
  for (let i = 0; i < 3; i++) HB[i] *= 0.5 / s;
}
const H1 = HB[0], H3 = HB[1], H5 = HB[2];

export default class FmVoice {
  constructor(sr) {
    this.sr = sr;
    this.p1 = 0; this.p2 = 0; this.p3 = 0; this.p4 = 0;
    this.o1 = 0; this.o2 = 0; this.o3 = 0; this.o4 = 0;
    this.q1 = 0; this.q2 = 0; this.q3 = 0; this.q4 = 0;
    this.m = new Float32Array(6); this.fb = new Float32Array(4); this.cl = new Float32Array(4); this.cr = new Float32Array(4);
    this.tm = new Float32Array(6); this.f = new Float32Array(4);
    this.zl = new Float32Array(16); this.zr = new Float32Array(16); this.w = 0;
    this.xl = 0; this.yl = 0; this.xr = 0; this.yr = 0;
    this.hp = 1 - (6.2832 * 20) / sr;
    this.pluck = 0; this.vel = 1; this.fresh = true; this.last = -1;
  }

  noteOn(freq, vel, p, ctx) {
    if (ctx.legato) return;
    this.vel = vel; this.pluck = 1;
    // a voice that has been silent starts from zero phase so every strike has the same attack
    if (this.last < 0 || ctx.time - this.last > 0.004 || ctx.time < this.last) {
      this.p1 = this.p2 = this.p3 = this.p4 = 0;
      this.o1 = this.o2 = this.o3 = this.o4 = 0; this.q1 = this.q2 = this.q3 = this.q4 = 0;
      this.zl.fill(0); this.zr.fill(0);
      this.xl = this.yl = this.xr = this.yr = 0;
      this.fresh = true;
    }
  }

  noteOff() {}

  render(outL, outR, n, freq, p, ctx) {
    const sr = this.sr;
    this.last = ctx.time;
    const amt = c01(p.amount / 99), det = c01(p.detune / 99);
    let ri = Math.round(p.freq) - 1; if (!(ri >= 0)) ri = 0; else if (ri >= RATIOS.length) ri = RATIOS.length - 1;
    let ti = Math.round(p.topology); if (!(ti >= 0)) ti = 0; else if (ti >= TOPOLOGIES.length) ti = TOPOLOGIES.length - 1;
    const rat = RATIOS[ri], topo = TOPOLOGIES[ti], mod = topo.mod, tfb = topo.fb, car = topo.car, depth = DEPTH[ri], level = LEVEL[ri];

    // operator frequencies: a ratio in cents plus a little fixed beating
    const dk = Math.pow(2, (3 * det + 45 * det * det) / 1200) - 1, dh = 0.3 * det;
    const f = this.f;
    for (let i = 0; i < 4; i++) f[i] = freq * rat[i] * (1 + dk * DET[i]) + dh * DET[i];

    // modulation depth in radians: velocity, the strike decay and less of it up the keyboard
    this.pluck *= Math.exp(-n / (0.3 * sr));
    const ks = freq > 440 ? Math.pow(440 / freq, 0.4) : 1;
    const beta = 6.2 * amt * Math.sqrt(amt) * (0.55 + 0.45 * this.vel) * (0.62 + 0.38 * this.pluck) * ks;
    const bfb = 1.15 * amt;
    const tm = this.tm;
    for (let k = 0; k < 6; k++) tm[k] = beta * mod[k] * depth[MODSRC[k]];

    // Carson-style bandwidth of each operator, modulators first; back the depth off until it fits
    const limit = 0.92 * sr;
    let sc = 1;
    for (let it = 0; it < 12; it++) {
      const w4 = f[3] * (1 + bfb * tfb[3] * sc);
      const w3 = f[2] * (1 + bfb * tfb[2] * sc) + (tm[5] > 0 ? (tm[5] * sc + 1) * w4 : 0);
      const w2 = f[1] * (1 + bfb * tfb[1] * sc) + (tm[3] > 0 ? (tm[3] * sc + 1) * w3 : 0) + (tm[4] > 0 ? (tm[4] * sc + 1) * w4 : 0);
      const w1 = f[0] * (1 + bfb * tfb[0] * sc) + (tm[0] > 0 ? (tm[0] * sc + 1) * w2 : 0) + (tm[1] > 0 ? (tm[1] * sc + 1) * w3 : 0) + (tm[2] > 0 ? (tm[2] * sc + 1) * w4 : 0);
      let b = car[0] ? w1 : 0;
      if (car[1] && w2 > b) b = w2;
      if (car[2] && w3 > b) b = w3;
      if (car[3] && w4 > b) b = w4;
      if (b <= limit) break;
      sc *= 0.8;
    }

    // glide the matrix, feedback and output gains to their targets
    const a = this.fresh ? 1 : 0.3;
    const m = this.m, fb = this.fb, cl = this.cl, cr = this.cr;
    for (let k = 0; k < 6; k++) m[k] += a * (tm[k] * sc * INV_TAU - m[k]);
    let sum = 0, sq = 0;
    for (let i = 0; i < 4; i++) {
      const fade = c01((0.47 * sr - f[i]) / (0.07 * sr));
      const lv = car[i] * level[i] * fade;
      sum += lv; sq += lv * lv;
      fb[i] += a * (tfb[i] * bfb * sc * INV_TAU * 0.5 - fb[i]);
    }
    // between the gain that suits carriers adding in phase and the one for unrelated carriers
    const norm = sum > 0 ? 0.5 / Math.sqrt(sum * Math.sqrt(sq)) : 0, wide = 0.5 + 0.5 * det;
    for (let i = 0; i < 4; i++) {
      const fade = c01((0.47 * sr - f[i]) / (0.07 * sr));
      const lv = car[i] * level[i] * fade * norm, pw = topo.pan[i] * wide;
      cl[i] += a * (lv * (pw > 0 ? 1 - pw : 1) - cl[i]);
      cr[i] += a * (lv * (pw < 0 ? 1 + pw : 1) - cr[i]);
    }
    this.fresh = false;

    const os = 0.5 / sr;
    const i1 = f[0] * os, i2 = f[1] * os, i3 = f[2] * os, i4 = f[3] * os;
    const m12 = m[0], m13 = m[1], m14 = m[2], m23 = m[3], m24 = m[4], m34 = m[5];
    const b1 = fb[0], b2 = fb[1], b3 = fb[2], b4 = fb[3];
    const l1 = cl[0], l2 = cl[1], l3 = cl[2], l4 = cl[3], r1 = cr[0], r2 = cr[1], r3 = cr[2], r4 = cr[3];
    const zl = this.zl, zr = this.zr, hp = this.hp;
    let p1 = this.p1, p2 = this.p2, p3 = this.p3, p4 = this.p4;
    let o1 = this.o1, o2 = this.o2, o3 = this.o3, o4 = this.o4, q1 = this.q1, q2 = this.q2, q3 = this.q3, q4 = this.q4;
    let w = this.w, xl = this.xl, yl = this.yl, xr = this.xr, yr = this.yr;
    for (let i = 0; i < n; i++) {
      for (let h = 0; h < 2; h++) {
        p1 += i1; if (p1 >= 1) p1 -= 1;
        p2 += i2; if (p2 >= 1) p2 -= 1;
        p3 += i3; if (p3 >= 1) p3 -= 1;
        p4 += i4; if (p4 >= 1) p4 -= 1;
        let y = sinT(p4 + b4 * (o4 + q4)); q4 = o4; o4 = y;
        y = sinT(p3 + m34 * o4 + b3 * (o3 + q3)); q3 = o3; o3 = y;
        y = sinT(p2 + m23 * o3 + m24 * o4 + b2 * (o2 + q2)); q2 = o2; o2 = y;
        y = sinT(p1 + m12 * o2 + m13 * o3 + m14 * o4 + b1 * (o1 + q1)); q1 = o1; o1 = y;
        zl[w] = l1 * o1 + l2 * o2 + l3 * o3 + l4 * o4;
        zr[w] = r1 * o1 + r2 * o2 + r3 * o3 + r4 * o4;
        w = (w + 1) & 15;
      }
      // newest sample is at w - 1; the filter spans the last eleven
      const c5 = (w - 6) & 15, a4 = (w - 5) & 15, a6 = (w - 7) & 15, a2 = (w - 3) & 15, a8 = (w - 9) & 15, a0 = (w - 1) & 15, a10 = (w - 11) & 15;
      const l = 0.5 * zl[c5] + H1 * (zl[a4] + zl[a6]) + H3 * (zl[a2] + zl[a8]) + H5 * (zl[a0] + zl[a10]);
      const r = 0.5 * zr[c5] + H1 * (zr[a4] + zr[a6]) + H3 * (zr[a2] + zr[a8]) + H5 * (zr[a0] + zr[a10]);
      yl = l - xl + hp * yl; xl = l; outL[i] = yl;
      yr = r - xr + hp * yr; xr = r; outR[i] = yr;
    }
    this.p1 = p1; this.p2 = p2; this.p3 = p3; this.p4 = p4;
    this.o1 = o1; this.o2 = o2; this.o3 = o3; this.o4 = o4; this.q1 = q1; this.q2 = q2; this.q3 = q3; this.q4 = q4;
    this.w = w; this.xl = xl; this.yl = yl; this.xr = xr; this.yr = yr;
  }
}
