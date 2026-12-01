// Terminal: sample-and-hold at a low rate, a model-dependent converter and a four-pole output filter.
//   bit    one-bit pulse stream (first-order noise shaping) whose pulse height follows the input level
//   lin    linear steps, n bits, hard clip at full scale
//   mu     eight-bit logarithmic companding: fine steps for quiet sound, coarse steps for loud sound
//   clean  no steps; the input is band-limited before sampling, so nothing folds back
import { SVF } from '../dsp/util.js';
import { modelOf } from '../../shared/defs/fx-terminal.js';

const LN256 = Math.log(256), MU_STEPS = 127;
const KIND = { bit: 0, lin: 1, mu: 2, clean: 3 };
const num = (v, d) => (typeof v === 'number' && v === v ? v : d);

export default class Terminal {
  constructor(sr) {
    this.sr = sr;
    this.a0 = new SVF(); this.a1 = new SVF(); this.b0 = new SVF(); this.b1 = new SVF();
    this.preL = new SVF(); this.preR = new SVF();
    this.envRel = Math.exp(-1 / (0.12 * sr));
    this.rate = 12400; this.cut = 4200; this.mix = 0.5;
    this.first = true;
    this.wl = new Float64Array(128); this.wr = new Float64Array(128);   // work buffers for one block
    this.reset();
  }

  reset() {
    this.a0.reset(); this.a1.reset(); this.b0.reset(); this.b1.reset(); this.preL.reset(); this.preR.reset();
    this.ph = 1; this.hl = 0; this.hr = 0; this.il = 0; this.ir = 0; this.env = 0;
    this.first = true;
  }

  process(L, R, n, p) {
    const sr = this.sr;
    let rT = num(p.rate, 12.4) * 1000; rT = rT < 200 ? 200 : rT;
    let cT = num(p.filter, 4.2) * 1000; cT = cT < 100 ? 100 : cT;
    let mT = num(p.mix, 50) / 99; mT = mT < 0 ? 0 : mT > 1 ? 1 : mT;
    if (this.first) { this.rate = rT; this.cut = cT; this.mix = mT; this.first = false; }
    else { this.rate += (rT - this.rate) * 0.35; this.cut += (cT - this.cut) * 0.35; }
    const m = modelOf(num(p.model, 5)), kind = KIND[m.kind];
    const S = Math.pow(2, m.bits - 1), invS = 1 / S;
    const inc = this.rate >= sr ? 1 : this.rate / sr;
    const a0 = this.a0, a1 = this.a1, b0 = this.b0, b1 = this.b1, preL = this.preL, preR = this.preR;
    a0.set(this.cut, 0.5412, sr); a1.set(this.cut, 1.3066, sr);
    b0.set(this.cut, 0.5412, sr); b1.set(this.cut, 1.3066, sr);
    if (kind === 3) { const f = 0.45 * inc * sr; preL.set(f, 0.7071, sr); preR.set(f, 0.7071, sr); }
    const wl = this.wl, wr = this.wr;
    if (n > wl.length) n = wl.length;
    const dM = (mT - this.mix) / n;
    let mix = this.mix, ph = this.ph, hl = this.hl, hr = this.hr, il = this.il, ir = this.ir, env = this.env;
    const rel = this.envRel;

    // The filters run a block at a time on the work buffers and the converter is written out in the loop:
    // a number passed to a function per sample would be put on the heap whenever the call is not inlined.
    if (kind === 3) {
      for (let i = 0; i < n; i++) { wl[i] = L[i]; wr[i] = R[i]; }
      preL.lpBlock(wl, n); preR.lpBlock(wr, n);
    }
    for (let i = 0; i < n; i++) {
      let sl = L[i], sr2 = R[i];
      if (kind === 3) { sl = wl[i]; sr2 = wr[i]; }
      else if (kind === 0) {
        const al = sl < 0 ? -sl : sl, ar = sr2 < 0 ? -sr2 : sr2, pk = al > ar ? al : ar;
        env = pk > env ? pk : env * rel;
      }
      ph += inc;
      if (ph >= 1) {
        ph -= 1;
        if (kind === 1) {
          sl = sl > 1 ? 1 : sl < -1 ? -1 : sl; sr2 = sr2 > 1 ? 1 : sr2 < -1 ? -1 : sr2;
          hl = Math.round(sl * S) * invS; hr = Math.round(sr2 * S) * invS;
        } else if (kind === 0) {
          const a = env * 1.4 + 1e-12;
          il += sl - hl; hl = il >= 0 ? a : -a;
          ir += sr2 - hr; hr = ir >= 0 ? a : -a;
          if (il > 4) il = 4; else if (il < -4) il = -4;
          if (ir > 4) ir = 4; else if (ir < -4) ir = -4;
        } else if (kind === 2) {
          // logarithmic companding: quantise the compressed value, expand again
          let a = sl < 0 ? -sl : sl; if (a > 1) a = 1;
          let v = (Math.exp((Math.round((Math.log(1 + 255 * a) / LN256) * MU_STEPS) / MU_STEPS) * LN256) - 1) / 255;
          hl = sl < 0 ? -v : v;
          a = sr2 < 0 ? -sr2 : sr2; if (a > 1) a = 1;
          v = (Math.exp((Math.round((Math.log(1 + 255 * a) / LN256) * MU_STEPS) / MU_STEPS) * LN256) - 1) / 255;
          hr = sr2 < 0 ? -v : v;
        } else { hl = sl; hr = sr2; }
      }
      wl[i] = hl + 1e-18; wr[i] = hr + 1e-18;
    }
    // output filter, then the mix
    a0.lpBlock(wl, n); a1.lpBlock(wl, n); b0.lpBlock(wr, n); b1.lpBlock(wr, n);
    for (let i = 0; i < n; i++) {
      mix += dM;
      const xl = L[i], xr = R[i];
      L[i] = xl + (wl[i] - xl) * mix;
      R[i] = xr + (wr[i] - xr) * mix;
    }
    this.mix = mT; this.ph = ph; this.hl = hl; this.hr = hr; this.il = il; this.ir = ir; this.env = env;
  }
}
