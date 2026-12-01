// Feedback delay network: eight delay lines, an 8 x 8 Hadamard matrix (energy preserving) scaled by
// the loop gain, high-frequency damping in proportion to each line's length (so a small box rings
// bright and a large one decays like a plate). Lines 0..3 follow the X size, lines 4..7 the Y size. Line lengths settle on whole samples so the loop loses nothing to interpolation;
// while a size is moving the lengths glide and the pitch of the box bends with them.
import { fastTanh } from '../dsp/util.js';
import { X_RATIOS, Y_RATIOS, sizeSeconds, loopGain } from '../../shared/defs/fx-grid.js';

const LINES = 8;
const MAX_RING = 12;       // seconds: longest allowed 60 dB decay
const DAMP_PER_SEC = 9;     // share of a line that goes through the damping low-pass, per second of length
const DAMP_MAX = 0.4;
const NORM = 0.35355339;   // 1 / sqrt(8)

export default class GridFx {
  constructor(sr) {
    this.sr = sr;
    let n = 2; while (n < sr * 0.054 * 2.06 + 8) n <<= 1;
    this.size = n; this.mask = n - 1;
    this.buf = new Float32Array(n * LINES);
    this.d = new Float64Array(LINES); this.tgt = new Float64Array(LINES); this.inc = new Float64Array(LINES);
    this.lp = new Float64Array(LINES); this.h = new Float64Array(LINES);
    this.aLp = 1 - Math.exp((-2 * Math.PI * 5000) / sr);
    this.aHp = 1 - Math.exp((-2 * Math.PI * 90) / sr);
    this.reset();
  }

  reset() {
    this.buf.fill(0); this.lp.fill(0); this.w = 0;
    this.hpL = 0; this.hpR = 0;
    this.g = -1; this.wet = 0; this.dry = 1; this.norm = 1;
  }

  process(L, R, n, p) {
    const sr = this.sr, buf = this.buf, mask = this.mask, size = this.size;
    const d = this.d, tgt = this.tgt, inc = this.inc, lp = this.lp, h = this.h;
    const sx = sizeSeconds(p.x) * sr, sy = sizeSeconds(p.y) * sr;
    let mean = 0;
    for (let k = 0; k < 4; k++) {
      tgt[k] = Math.round(sx * X_RATIOS[k]); tgt[k + 4] = Math.round(sy * Y_RATIOS[k]);
      mean += tgt[k] + tgt[k + 4];
    }
    mean /= LINES * sr;
    // loop gain, capped so the box never rings longer than MAX_RING
    let gT = loopGain(p.feedback);
    const cap = Math.pow(10, (-3 * mean) / MAX_RING);
    if (gT > cap) gT = cap;
    const mx = p.mix <= 0 ? 0 : p.mix >= 99 ? 1 : p.mix / 99;
    // wet level follows the energy stored in the loop, so long decays are not much louder than short ones
    const normT = Math.pow(1 - gT * gT, 0.38) * 0.6667;
    // the dry signal stays close to full level over the first half of the mix range
    const wetT = 1.5 * Math.sin(mx * Math.PI * 0.5), dryT = Math.cos(mx * Math.sqrt(mx) * Math.PI * 0.5);
    if (this.g < 0) {
      this.g = gT; this.wet = wetT; this.dry = dryT; this.norm = normT;
      for (let k = 0; k < LINES; k++) d[k] = tgt[k];
    }
    for (let k = 0; k < LINES; k++) {
      // glide a fifth of the way per block (never faster than half speed), then land exactly
      let step = (tgt[k] - d[k]) * 0.2;
      if (step < 0.02 && step > -0.02) step = tgt[k] - d[k];
      else if (step > 0.5 * n) step = 0.5 * n; else if (step < -0.5 * n) step = -0.5 * n;
      inc[k] = step / n;
      const hk = (DAMP_PER_SEC * tgt[k]) / sr;
      h[k] = hk > DAMP_MAX ? DAMP_MAX : hk;
    }
    const gInc = (gT - this.g) / n, wetInc = (wetT - this.wet) / n, dryInc = (dryT - this.dry) / n, normInc = (normT - this.norm) / n;
    let g = this.g, wet = this.wet, dry = this.dry, norm = this.norm, w = this.w, hpL = this.hpL, hpR = this.hpR;
    let d0 = d[0], d1 = d[1], d2 = d[2], d3 = d[3], d4 = d[4], d5 = d[5], d6 = d[6], d7 = d[7];
    let l0 = lp[0], l1 = lp[1], l2 = lp[2], l3 = lp[3], l4 = lp[4], l5 = lp[5], l6 = lp[6], l7 = lp[7];
    const i0 = inc[0], i1 = inc[1], i2 = inc[2], i3 = inc[3], i4 = inc[4], i5 = inc[5], i6 = inc[6], i7 = inc[7];
    const aLp = this.aLp, aHp = this.aHp;
    const h0 = h[0], h1 = h[1], h2 = h[2], h3 = h[3], h4 = h[4], h5 = h[5], h6 = h[6], h7 = h[7];
    const o1 = size, o2 = size * 2, o3 = size * 3, o4 = size * 4, o5 = size * 5, o6 = size * 6, o7 = size * 7;

    for (let i = 0; i < n; i++) {
      // read the eight lines (linear interpolation only matters while a size is moving)
      let rp, j, f, a;
      rp = w - d0; j = Math.floor(rp); f = rp - j; a = buf[j & mask]; let y0 = a + (buf[(j + 1) & mask] - a) * f;
      rp = w - d1; j = Math.floor(rp); f = rp - j; a = buf[o1 + (j & mask)]; let y1 = a + (buf[o1 + ((j + 1) & mask)] - a) * f;
      rp = w - d2; j = Math.floor(rp); f = rp - j; a = buf[o2 + (j & mask)]; let y2 = a + (buf[o2 + ((j + 1) & mask)] - a) * f;
      rp = w - d3; j = Math.floor(rp); f = rp - j; a = buf[o3 + (j & mask)]; let y3 = a + (buf[o3 + ((j + 1) & mask)] - a) * f;
      rp = w - d4; j = Math.floor(rp); f = rp - j; a = buf[o4 + (j & mask)]; let y4 = a + (buf[o4 + ((j + 1) & mask)] - a) * f;
      rp = w - d5; j = Math.floor(rp); f = rp - j; a = buf[o5 + (j & mask)]; let y5 = a + (buf[o5 + ((j + 1) & mask)] - a) * f;
      rp = w - d6; j = Math.floor(rp); f = rp - j; a = buf[o6 + (j & mask)]; let y6 = a + (buf[o6 + ((j + 1) & mask)] - a) * f;
      rp = w - d7; j = Math.floor(rp); f = rp - j; a = buf[o7 + (j & mask)]; let y7 = a + (buf[o7 + ((j + 1) & mask)] - a) * f;
      d0 += i0; d1 += i1; d2 += i2; d3 += i3; d4 += i4; d5 += i5; d6 += i6; d7 += i7;

      // damping
      l0 += aLp * (y0 - l0); y0 += h0 * (l0 - y0);
      l1 += aLp * (y1 - l1); y1 += h1 * (l1 - y1);
      l2 += aLp * (y2 - l2); y2 += h2 * (l2 - y2);
      l3 += aLp * (y3 - l3); y3 += h3 * (l3 - y3);
      l4 += aLp * (y4 - l4); y4 += h4 * (l4 - y4);
      l5 += aLp * (y5 - l5); y5 += h5 * (l5 - y5);
      l6 += aLp * (y6 - l6); y6 += h6 * (l6 - y6);
      l7 += aLp * (y7 - l7); y7 += h7 * (l7 - y7);

      // input without its lowest octaves; left drives the even lines, right the odd ones
      const xl = L[i], xr = R[i];
      hpL += aHp * (xl - hpL); hpR += aHp * (xr - hpR);
      const inL = (xl - hpL) * 0.5 + 1e-18, inR = (xr - hpR) * 0.5 + 1e-18;   // offset: the lines never rest in denormals

      // outputs: two X lines and two Y lines per side, alternating sign
      g += gInc; wet += wetInc; dry += dryInc; norm += normInc;
      L[i] = xl * dry + wet * fastTanh((y0 - y2 + y4 - y6) * norm);
      R[i] = xr * dry + wet * fastTanh((y1 - y3 + y5 - y7) * norm);

      // Hadamard mix (three butterfly stages), loop gain, write back
      let t0 = y0 + y1, t1 = y0 - y1, t2 = y2 + y3, t3 = y2 - y3, t4 = y4 + y5, t5 = y4 - y5, t6 = y6 + y7, t7 = y6 - y7;
      y0 = t0 + t2; y1 = t1 + t3; y2 = t0 - t2; y3 = t1 - t3; y4 = t4 + t6; y5 = t5 + t7; y6 = t4 - t6; y7 = t5 - t7;
      const s = g * NORM;
      buf[w] = inL + s * (y0 + y4);
      buf[o1 + w] = inR + s * (y1 + y5);
      buf[o2 + w] = inL + s * (y2 + y6);
      buf[o3 + w] = inR + s * (y3 + y7);
      buf[o4 + w] = inL + s * (y0 - y4);
      buf[o5 + w] = inR + s * (y1 - y5);
      buf[o6 + w] = inL + s * (y2 - y6);
      buf[o7 + w] = inR + s * (y3 - y7);
      w = (w + 1) & mask;
    }

    d[0] = d0; d[1] = d1; d[2] = d2; d[3] = d3; d[4] = d4; d[5] = d5; d[6] = d6; d[7] = d7;
    for (let k = 0; k < LINES; k++) if (inc[k] !== 0 && Math.abs(tgt[k] - d[k]) < 1e-6) d[k] = tgt[k];
    lp[0] = l0; lp[1] = l1; lp[2] = l2; lp[3] = l3; lp[4] = l4; lp[5] = l5; lp[6] = l6; lp[7] = l7;
    if (hpL < 1e-20 && hpL > -1e-20) hpL = 0; if (hpR < 1e-20 && hpR > -1e-20) hpR = 0;
    this.g = gT; this.wet = wetT; this.dry = dryT; this.norm = normT; this.w = w; this.hpL = hpL; this.hpR = hpR;
  }
}
