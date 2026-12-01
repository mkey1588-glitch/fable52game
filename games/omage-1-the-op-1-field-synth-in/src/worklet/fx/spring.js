// Spring reverb: two springs (left, right) modelled at a quarter of the sample rate.
// Each spring is a delay loop that holds a long chain of second-order all-pass sections tuned to
// the spring's cut-off frequency: low frequencies pass almost at once, frequencies close to the
// cut-off are held back, so every trip along the spring turns the sound into an upward chirp and
// later echoes are smeared more than early ones. The loop gain is below one, the loop signal is
// soft-limited and the two springs leak a little into each other.
import { Biquad, SVF, Delay } from '../dsp/util.js';
import { chirpHz, loopSeconds, decaySeconds } from '../../shared/defs/fx-spring.js';

const SECTIONS = 80;                 // all-pass sections per spring
const RIGHT = 1.19, RIGHT_ADD = 0.003;  // the right spring is longer
const LEAK = 0.12;                   // coupling between the springs (a lossless rotation)
const WET = 1.3, LIMIT = 1.4;
const num = (v, d) => (typeof v === 'number' && v === v ? v : d);

class Coil {
  constructor(lowSr, maxSec) {
    this.s = new Float64Array(SECTIONS * 2);
    this.line = new Delay(Math.ceil(maxSec * lowSr) + 8);
    this.clear();
  }
  clear() { this.s.fill(0); this.line.clear(); this.d = 0; this.lp = 0; this.hp = 0; this.ap = 0; this.x = 0; this.a1 = 0; this.a2 = 0; }
  // tap() and run() exchange their numbers through fields (ap, x, a1, a2): passed as arguments or
  // returned, they would be put on the heap at every call.
  /** Far end of the spring: fractional delay through a first-order all-pass (no loss at any frequency). Result in ap. */
  tap() {
    const d = this.d, i = Math.floor(d - 0.1), f = d - i, ln = this.line, buf = ln.buf, at = ln.w - i;
    this.ap = ((1 - f) / (1 + f)) * (buf[at & ln.mask] - this.ap) + buf[(at - 1) & ln.mask];
  }
  /** Send the sample x down the spring: limiter, all-pass chain (a1, a2), into the delay line. */
  run() {
    // soft limit (the fastTanh curve, written out)
    let v = this.x * (1 / LIMIT);
    if (v < -3) v = -1; else if (v > 3) v = 1; else { const v2 = v * v; v = (v * (27 + v2)) / (27 + 9 * v2); }
    v *= LIMIT;
    const s = this.s, a1 = this.a1, a2 = this.a2, ln = this.line;
    for (let j = 0; j < SECTIONS * 2; j += 2) {
      const y = a2 * v + s[j];
      s[j] = a1 * (v - y) + s[j + 1];
      s[j + 1] = v - a2 * y;
      v = y;
    }
    ln.buf[ln.w] = v; ln.w = (ln.w + 1) & ln.mask;
  }
}

function lowpass(n, hz, sr, qs) {
  const a = [];
  for (let i = 0; i < n; i++) a.push(new Biquad().set('lowpass', hz, qs[i], 0, sr));
  return a;
}

export default class Spring {
  constructor(sr) {
    this.sr = sr;
    this.K = Math.max(2, Math.round(sr / 11025));
    const low = this.low = sr / this.K;
    const edge = 0.4 * low, q6 = [0.5176, 0.7071, 1.9319], q4 = [0.5412, 1.3066];
    this.inL = lowpass(3, edge, sr, q6); this.inR = lowpass(3, edge, sr, q6);
    this.upL = lowpass(2, edge, sr, q4); this.upR = lowpass(2, edge, sr, q4);
    const maxSec = loopSeconds(99) * RIGHT + RIGHT_ADD + 0.004;
    this.c0 = new Coil(low, maxSec); this.c1 = new Coil(low, maxSec);
    this.tL = new SVF(); this.tR = new SVF();
    this.hpA = 1 - Math.exp((-2 * Math.PI * 110) / low);
    this.slew = 1 - Math.exp(-1 / (0.09 * low));
    this.first = true;
    this.bl = new Float64Array(128); this.br = new Float64Array(128);   // work buffers for one block
    this.reset();
  }

  reset() {
    const z = (a) => { for (let i = 0; i < a.length; i++) a[i].reset(); };
    z(this.inL); z(this.inR); z(this.upL); z(this.upR);
    this.c0.clear(); this.c1.clear(); this.tL.reset(); this.tR.reset();
    this.ph = 0; this.p0 = 0; this.q0 = 0; this.p1 = 0; this.q1 = 0;
    this.first = true;
  }

  process(L, R, n, p) {
    const low = this.low, K = this.K, invK = 1 / K;
    const tone = num(p.tone, 60), turns = num(p.turns, 50), damping = num(p.damping, 40);
    let mx = num(p.mix, 38) / 99; mx = mx < 0 ? 0 : mx > 1 ? 1 : mx;
    let tn = turns / 99; tn = tn < 0 ? 0 : tn > 1 ? 1 : tn;
    let dn = damping / 99; dn = dn < 0 ? 0 : dn > 1 ? 1 : dn;

    // dispersion: pole angle from tone, pole radius from turns
    let fc = chirpHz(tone); if (fc > 0.39 * low) fc = 0.39 * low;
    const rad = 0.5 + 0.28 * tn;
    const a1T = -2 * rad * Math.cos((2 * Math.PI * fc) / low), a2T = rad * rad;
    // loop lengths, decay, loss
    const sec = loopSeconds(turns);
    const d0 = sec * low, d1 = (sec * RIGHT + RIGHT_ADD) * low;
    const rt = decaySeconds(damping);
    let g0 = Math.pow(10, (-3 * (d0 + 2 * SECTIONS)) / (low * rt)), g1 = Math.pow(10, (-3 * (d1 + 2 * SECTIONS)) / (low * rt));
    if (g0 > 0.97) g0 = 0.97; if (g1 > 0.97) g1 = 0.97;
    const lpA = 1 - Math.exp((-2 * Math.PI * 6000 * Math.pow(0.2, dn)) / low);
    const n0 = WET * Math.sqrt(Math.sqrt(1 - g0 * g0)), n1 = WET * Math.sqrt(Math.sqrt(1 - g1 * g1));
    let top = fc * 1.25; if (top > 0.45 * low) top = 0.45 * low;
    this.tL.set(top, 0.8, low); this.tR.set(top, 0.8, low);
    // mix: dry stays full up to the middle, wet is full from the middle on
    const dryT = mx < 0.5 ? 1 : Math.cos((mx - 0.5) * Math.PI);
    const wetT = mx < 0.5 ? Math.pow(2 * mx, 1.5) : 1;

    const c0 = this.c0, c1 = this.c1;
    if (this.first) {
      this.a1 = a1T; this.a2 = a2T; c0.d = d0; c1.d = d1; this.dry = dryT; this.wet = wetT; this.first = false;
    } else { this.a1 += (a1T - this.a1) * 0.3; this.a2 += (a2T - this.a2) * 0.3; }
    const a1 = this.a1, a2 = this.a2;
    const dDry = (dryT - this.dry) / n, dWet = (wetT - this.wet) / n;
    let dry = this.dry, wet = this.wet, ph = this.ph;
    const i0 = this.inL[0], i1 = this.inL[1], i2 = this.inL[2], j0 = this.inR[0], j1 = this.inR[1], j2 = this.inR[2];
    const u0 = this.upL[0], u1 = this.upL[1], v0 = this.upR[0], v1 = this.upR[1];
    const tL = this.tL, tR = this.tR, hpA = this.hpA, slew = this.slew, own = Math.sqrt(1 - LEAK * LEAK);
    let p0 = this.p0, q0 = this.q0, p1 = this.p1, q1 = this.q1;
    const bl = this.bl, br = this.br;
    if (n > bl.length) n = bl.length;

    // band-limit the input for the low rate, a whole block per filter
    for (let i = 0; i < n; i++) { bl[i] = L[i] + 1e-18; br[i] = R[i] + 1e-18; }
    i0.block(bl, n); i1.block(bl, n); i2.block(bl, n);
    j0.block(br, n); j1.block(br, n); j2.block(br, n);

    // the springs at the low rate; their output, interpolated, replaces the input in the work buffers
    const ta1 = tL.a1, ta2 = tL.a2, ta3 = tL.a3;   // tone filter, the same on both sides
    let l1 = tL.ic1, l2 = tL.ic2, r1 = tR.ic1, r2 = tR.ic2;
    c0.a1 = a1; c0.a2 = a2; c1.a1 = a1; c1.a2 = a2;
    for (let i = 0; i < n; i++) {
      if (++ph >= K) {
        ph = 0;
        const al = bl[i], ar = br[i];
        c0.d += (d0 - c0.d) * slew; c1.d += (d1 - c1.d) * slew;
        c0.tap(); c1.tap();
        const t0 = c0.ap, t1 = c1.ap;
        c0.lp += lpA * (t0 - c0.lp); c1.lp += lpA * (t1 - c1.lp);
        c0.hp += hpA * (al - c0.hp); c1.hp += hpA * (ar - c1.hp);
        c0.x = al - c0.hp + g0 * (own * c0.lp + LEAK * c1.lp) + 1e-15; c0.run();
        c1.x = ar - c1.hp + g1 * (own * c1.lp - LEAK * c0.lp) + 1e-15; c1.run();
        let v3 = t0 - l2, v1 = ta1 * l1 + ta2 * v3, v2 = l2 + ta2 * l1 + ta3 * v3;
        l1 = 2 * v1 - l1; l2 = 2 * v2 - l2;
        p0 = q0; q0 = v2 * n0;
        v3 = t1 - r2; v1 = ta1 * r1 + ta2 * v3; v2 = r2 + ta2 * r1 + ta3 * v3;
        r1 = 2 * v1 - r1; r2 = 2 * v2 - r2;
        p1 = q1; q1 = v2 * n1;
      }
      const f = ph * invK;
      bl[i] = p0 + (q0 - p0) * f; br[i] = p1 + (q1 - p1) * f;
    }
    tL.ic1 = l1; tL.ic2 = l2; tR.ic1 = r1; tR.ic2 = r2;

    // back to the full rate, then the mix
    u0.block(bl, n); u1.block(bl, n); v0.block(br, n); v1.block(br, n);
    for (let i = 0; i < n; i++) {
      dry += dDry; wet += dWet;
      L[i] = L[i] * dry + bl[i] * wet;
      R[i] = R[i] * dry + br[i] * wet;
    }
    this.dry = dryT; this.wet = wetT; this.ph = ph;
    this.p0 = p0; this.q0 = q0; this.p1 = p1; this.q1 = q1;
  }
}
