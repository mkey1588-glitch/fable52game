// Punch: tuned low-end thump + multi-round compressor + drive into a soft ceiling.
//   1. a band at `freq` is added back to the signal; its gain jumps on every onset heard in the low
//      band and falls away within a few tens of milliseconds (the thump)
//   2. `rounds` compressor stages in series, each 4:3 above the threshold set by `punch`. Every
//      extra round is slower than the last and goes first, so more rounds squeeze harder, let more
//      of the attack through and take longer to recover
//   3. make-up gain and `power` push the result into a tanh ceiling
import { SVF, fastTanh } from '../dsp/util.js';
import { punchHz, punchThreshold, MAX_ROUNDS } from '../../shared/defs/fx-punch.js';

const CEIL = 0.95, BAND_Q = 0.9;
const num = (v, d) => (typeof v === 'number' && v === v ? v : d);

export default class Punch {
  constructor(sr) {
    this.sr = sr;
    this.fL = new SVF(); this.fR = new SVF();
    this.env = new Float64Array(MAX_ROUNDS);
    this.att = new Float64Array(MAX_ROUNDS);
    this.rel = new Float64Array(MAX_ROUNDS);
    this.w = new Float64Array(MAX_ROUNDS);
    for (let k = 0; k < MAX_ROUNDS; k++) {
      this.att[k] = 1 - Math.exp(-1 / (0.003 * Math.pow(1.35, k) * sr));
      this.rel[k] = 1 - Math.exp(-1 / (0.05 * Math.pow(1.32, k) * sr));
    }
    this.cFastA = 1 - Math.exp(-1 / (0.001 * sr));
    this.cFastR = 1 - Math.exp(-1 / (0.02 * sr));
    this.cSlow = 1 - Math.exp(-1 / (0.045 * sr));
    this.cHit = 1 - Math.exp(-1 / (0.003 * sr));
    this.fv = 38; this.amt = 0; this.rs = 1; this.bg = 0; this.og = 1;
    this.fast = 0; this.slow = 0; this.hit = 0;
    this.gr = 1;                      // current gain of the compressor stages (for meters)
    this.first = true;
  }

  reset() {
    this.fL.reset(); this.fR.reset(); this.env.fill(0);
    this.fast = 0; this.slow = 0; this.hit = 0; this.gr = 1; this.first = true;
  }

  process(L, R, n, p) {
    const fT = num(p.freq, 38);
    let aT = num(p.punch, 48) / 99; aT = aT < 0 ? 0 : aT > 1 ? 1 : aT;
    let rT = num(p.rounds, 5); rT = rT < 1 ? 1 : rT > MAX_ROUNDS ? MAX_ROUNDS : rT;
    let pw = num(p.power, 30) / 99; pw = pw < 0 ? 0 : pw > 1 ? 1 : pw;
    if (this.first) { this.fv = fT; this.amt = aT; this.rs = rT; }
    else { this.fv += (fT - this.fv) * 0.3; this.amt += (aT - this.amt) * 0.3; this.rs += (rT - this.rs) * 0.15; }
    const amt = this.amt, rs = this.rs;
    const hz = punchHz(this.fv);
    this.fL.set(hz, BAND_Q, this.sr); this.fR.set(hz, BAND_Q, this.sr);

    // compressor: threshold from punch, ratio (4/3)^rounds, make-up referred to a -12 dB peak
    const thrDb = punchThreshold(amt * 99), T = Math.pow(10, thrDb / 20);
    const ratio = Math.pow(4 / 3, rs);
    const over = -12 - thrDb;
    const makeDb = over > 0 ? over * (1 - 1 / ratio) : 0;
    const ogT = Math.pow(10, (makeDb + 15 * pw) / 20) / CEIL;
    const bgT = amt / BAND_Q;
    if (this.first) { this.og = ogT; this.bg = bgT; this.first = false; }
    const dOg = (ogT - this.og) / n, dBg = (bgT - this.bg) / n;
    let og = this.og, bg = this.bg;

    const env = this.env, att = this.att, rel = this.rel, w = this.w;
    let ns = Math.ceil(rs - 1e-6); if (ns > MAX_ROUNDS) ns = MAX_ROUNDS;
    for (let k = 0; k < MAX_ROUNDS; k++) {
      const x = rs - k; w[k] = x <= 0 ? 0 : x >= 1 ? 1 : x;
      if (k >= ns) env[k] = 0;
    }
    const fL = this.fL, fR = this.fR;
    const cFA = this.cFastA, cFR = this.cFastR, cS = this.cSlow, cH = this.cHit;
    let fast = this.fast, slow = this.slow, hit = this.hit, gr = 1;

    for (let i = 0; i < n; i++) {
      let l = L[i] + 1e-18, r = R[i] + 1e-18;
      fL.tick(l); fR.tick(r);
      // onset detector on the low band
      let d = fL.lpv; if (d < 0) d = -d;
      let d2 = fR.lpv; if (d2 < 0) d2 = -d2;
      d += d2;
      fast += (d - fast) * (d > fast ? cFA : cFR);
      slow += (fast - slow) * cS;
      let tr = (fast - slow) / (fast + 1e-4); if (tr < 0) tr = 0;
      hit += (tr - hit) * cH;
      bg += dBg;
      const b = bg * (0.35 + 2.4 * hit);
      l += b * fL.bpv; r += b * fR.bpv;
      // rounds
      gr = 1;
      for (let k = ns - 1; k >= 0; k--) {
        const al = l < 0 ? -l : l, ar = r < 0 ? -r : r, lev = al > ar ? al : ar;
        let e = env[k]; e += (lev - e) * (lev > e ? att[k] : rel[k]); env[k] = e;
        if (e > T) {
          const gk = 1 + w[k] * (Math.sqrt(Math.sqrt(T / e)) - 1);
          l *= gk; r *= gk; gr *= gk;
        }
      }
      og += dOg;
      L[i] = CEIL * fastTanh(l * og);
      R[i] = CEIL * fastTanh(r * og);
    }
    this.fast = fast; this.slow = slow; this.hit = hit < 1e-20 ? 0 : hit; this.gr = gr;
    this.og = ogT; this.bg = bgT;
  }
}
