// String voice: two waveguide strings. Each is a delay loop with a one-pole damping filter, three
// first-order all-passes for stiffness and a loop gain set from the wanted ring time. The delay length
// is corrected by the phase delay of the loop filters at the fundamental, so the pitch holds across
// the keyboard. A pluck is a band-limited rectangular wave as wide as the pluck position, a noise
// burst goes in with an inverted copy for the same position, and the bow is a band-limited saw plus
// rosin noise driving the (damped) loop while the key is held.
import { Noise, polyBlep, hermite, sinT, Biquad } from '../dsp/util.js';
import { ringSeconds, detuneCents } from '../../shared/defs/engine-string.js';

const TAU = Math.PI * 2, NAP = 3, LN1000 = 6.9078, OUT = 0.34;
const lin = (x, a, b) => (x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a));
/** Pluck / bow position (fraction of the string) along the impulse range. */
const position = (u) => (u < 0.3 ? 0.4 - 0.9667 * u : u < 0.48 ? 0.11 : u < 0.6 ? 0.11 + (u - 0.48) * 1.1667 : u < 0.74 ? 0.25 : 0.15 - (u - 0.74) * 0.3);

class Str {
  constructor(sr, size, seed) {
    this.sr = sr; this.buf = new Float32Array(size); this.mask = size - 1; this.w = 0;
    this.D = 100; this.g = 0.99; this.bn = 0; this.snap = true;
    this.lp = 0; this.x1 = 0; this.y1 = 0; this.x2 = 0; this.y2 = 0; this.x3 = 0; this.y3 = 0;
    this.ph = (seed & 1023) / 1024; this.sawLp = 0; this.nlp = 0;
    this.noise = new Noise(seed);
    // exciter state, latched at note on
    this.exc = false; this.en = 0; this.eEnd = 0; this.elp = 0; this.ae = 1;
    this.pa = 0; this.pm = 0; this.wp = 1; this.weInv = 1; this.pEnd = 0;
    this.na = 0; this.nHold = 0; this.nDec = 0; this.nEnv = 1;
  }

  clear() {
    this.buf.fill(0);
    this.lp = 0; this.x1 = 0; this.y1 = 0; this.x2 = 0; this.y2 = 0; this.x3 = 0; this.y3 = 0;
    this.sawLp = 0; this.nlp = 0; this.elp = 0; this.bn = 0; this.snap = true;
  }

  pluck(delay, period, v) {
    const sr = this.sr;
    this.exc = true; this.en = -delay; this.nEnv = 1; this.nHold = Math.ceil(period);
    // pluck: width = position, edge = softness; the mean is taken out over one period
    this.wp = Math.max(2, v.xPos * period);
    const we = v.xEdge * period + 1.5;
    this.weInv = 1 / we; this.pEnd = this.wp + we;
    this.pa = v.xPulse; this.pm = (this.pa * this.wp) / this.nHold;
    // noise burst: coloured relative to the pitch, level made up for the colouring; a burst that
    // lasts many periods keeps feeding the loop, so it goes in quieter
    let fe = (sr / period) * v.xColor; if (fe > sr * 0.4) fe = sr * 0.4;
    this.ae = 1 - Math.exp((-TAU * fe) / sr);
    let mk = Math.sqrt((2 - this.ae) / this.ae); if (mk > 3.2) mk = 3.2;
    this.na = v.xNoise * mk * Math.pow(1 + (0.5 * v.xTail * sr) / period, -0.35);
    this.nDec = v.xTail > 0 ? Math.exp(-1 / (v.xTail * sr)) : 0;
    const tail = v.xTail > 0 && this.na > 0 ? LN1000 * v.xTail * sr : 0;
    this.eEnd = this.nHold + tail + 64;
  }

  /** Render n samples of one string at frequency f. v = the voice (block parameters). */
  run(out, n, f, v) {
    const sr = this.sr;
    if (f < 14) f = 14; else if (f > sr * 0.125) f = sr * 0.125;
    const period = sr / f, w0 = TAU / period, cw = Math.cos(w0), sw = Math.sin(w0);
    // damping filter and its gain / delay at the fundamental
    let fc = f * v.ratio; if (fc > sr * 0.45) fc = sr * 0.45;
    const a = 1 - Math.exp((-TAU * fc) / sr), p = 1 - a;
    const mag = a / Math.sqrt(1 - 2 * p * cw + p * p);
    const dlp = Math.atan2(p * sw, 1 - p * cw) / w0;
    // stiffness all-passes (low-frequency delay d each, bounded by the period)
    let d = v.stiff; const dMax = period * v.stiffMax; if (d > dMax) d = dMax; if (d < 0.15) d = 0.15;
    const c = (1 - d) / (1 + d);
    const dap = (Math.atan2(-c * sw, 1 + c * cw) - Math.atan2(-sw, c + cw)) / w0;
    let D = period - dlp - NAP * dap; if (D < 3) D = 3;
    // loop gain for the ring time (higher notes ring a little shorter); the bow damps the string
    let kt = Math.pow(220 / f, 0.3); if (kt > 2) kt = 2; else if (kt < 0.4) kt = 0.4;
    let g = Math.exp(-LN1000 / (v.t60 * kt * f)) / mag; if (g > 0.99997) g = 0.99997;
    let gb = Math.exp(-1 / (0.05 * f)) / mag; if (gb > g) gb = g;
    const gEff = (g + (gb - g) * v.bow) * v.duck;
    // noise / bow position: inverted copy `off` samples away
    let off = Math.round(v.pos * period); if (off > D - 5) off = Math.floor(D - 5);
    const comb = off >= 1;
    let sp = Math.sin(Math.PI * v.pos); if (sp < 0.17) sp = 0.17;
    const bnT = v.bow > 1e-4 ? (v.bow * (1 - mag * (g + (gb - g) * v.bow))) / (comb ? 2 * sp : 1) : 0;
    const bowing = bnT > 0 || this.bn > 1e-6;
    const bs = v.bowSaw, bz = v.bowNoise, dt = f / sr, an = v.bowNz;
    let as = (TAU * f * v.bowTone) / sr; if (as > 0.9) as = 0.9;

    if (this.snap) { this.D = D; this.g = gEff; this.snap = false; }
    const buf = this.buf, mask = this.mask, noise = this.noise;
    let wr = this.w, Dc = this.D, gc = this.g, bn = this.bn, lp = this.lp;
    let x1 = this.x1, y1 = this.y1, x2 = this.x2, y2 = this.y2, x3 = this.x3, y3 = this.y3;
    let ph = this.ph, sawLp = this.sawLp, nlp = this.nlp, elp = this.elp, en = this.en, nEnv = this.nEnv;
    let exc = this.exc;
    const dInc = (D - Dc) / n, gInc = (gEff - gc) / n, bInc = (bnT - bn) / n;
    const pa = this.pa, pm = this.pm, wp = this.wp, weInv = this.weInv, pEnd = this.pEnd;
    const na = this.na, nHold = this.nHold, nDec = this.nDec, ae = this.ae, eEnd = this.eEnd;

    for (let i = 0; i < n; i++) {
      Dc += dInc; gc += gInc;
      const pos = wr - Dc, ip = Math.floor(pos);
      const y = hermite(buf[(ip - 1) & mask], buf[ip & mask], buf[(ip + 1) & mask], buf[(ip + 2) & mask], pos - ip);
      lp += a * (y - lp);
      let t = c * lp + x1 - c * y1; x1 = lp; y1 = t;
      const s = c * t + x2 - c * y2; x2 = t; y2 = s;
      t = c * s + x3 - c * y3; x3 = s; y3 = t;
      let e = 0, ep = 0;
      if (exc) {
        if (en >= 0) {
          if (pa > 0 && en < nHold) {
            ep = -pm;
            if (en < pEnd) {
              const r1 = en * weInv, r2 = (en - wp) * weInv;
              ep += pa * ((r1 >= 1 ? 1 : 0.5 - 0.5 * sinT(0.25 + 0.5 * r1)) - (r2 <= 0 ? 0 : r2 >= 1 ? 1 : 0.5 - 0.5 * sinT(0.25 + 0.5 * r2)));
            }
          }
          if (na > 0) {
            let x = 0;
            if (en >= nHold) nEnv *= nDec;
            if (nEnv > 1e-4) x = na * nEnv * noise.next();
            elp += ae * (x - elp); e = elp;
          }
          if (en > eEnd) { exc = false; elp = 0; }
        }
        en++;
      }
      if (bowing) {
        bn += bInc;
        ph += dt; if (ph >= 1) ph -= 1;
        sawLp += as * (2 * ph - 1 - polyBlep(ph, dt) - sawLp);
        nlp += an * (noise.next() - nlp);
        e += bn * (sawLp * bs + nlp * bz);
      }
      const wv = e + ep + gc * t;
      buf[wr] = wv;
      if (comb && e !== 0) buf[(wr - off) & mask] -= e;
      wr = (wr + 1) & mask;
      out[i] = wv;
    }
    this.w = wr; this.D = D; this.g = gEff; this.bn = bnT; this.lp = lp;
    this.x1 = x1; this.y1 = y1; this.x2 = x2; this.y2 = y2; this.x3 = x3; this.y3 = y3;
    this.ph = ph; this.sawLp = sawLp; this.nlp = nlp; this.elp = elp; this.en = en; this.nEnv = nEnv; this.exc = exc;
  }
}

// Instrument body: two broad resonances and a rumble filter on the summed strings.
class Body {
  constructor(sr) {
    this.f = [];
    for (let ch = 0; ch < 2; ch++) {
      this.f.push(new Biquad().set('peak', ch ? 205 : 190, 1.3, 3.5, sr), new Biquad().set('peak', ch ? 470 : 510, 2.2, 2.5, sr),
        new Biquad().set('highpass', 24, 0.7, 0, sr));
    }
  }
  process(L, R, n) {
    const f = this.f;
    for (let i = 0; i < n; i++) {
      L[i] = f[2].process(f[1].process(f[0].process(L[i])));
      R[i] = f[5].process(f[4].process(f[3].process(R[i])));
    }
    for (let k = 0; k < 6; k++) {
      const q = f[k];
      if (q.z1 > -1e-18 && q.z1 < 1e-18) q.z1 = 0;
      if (q.z2 > -1e-18 && q.z2 < 1e-18) q.z2 = 0;
    }
  }
}

let seed = 0x51ab3;

export default class StringVoice {
  static Post = Body;

  constructor(sr) {
    this.sr = sr;
    let size = 2; while (size < sr / 14 + 16) size <<= 1;
    seed = (seed * 1664525 + 1013904223) | 0;
    this.a = new Str(sr, size, seed | 1); this.b = new Str(sr, size, (seed ^ 0x5bd1e995) | 1);
    this.ta = new Float32Array(128); this.tb = new Float32Array(128);
    this.gate = false; this.vel = 0.8; this.lastT = -1; this.level = 0; this.dead = true; this.quiet = 0;
    this.bend = 0; this.bow = 0; this.duck = 1; this.duckN = 0; this.za = 0; this.zb = 0;
    // block parameters read by the strings
    this.ratio = 20; this.stiff = 0.15; this.stiffMax = 0.03; this.t60 = 2; this.pos = 0.2;
    this.bowSaw = 0; this.bowNoise = 0; this.bowTone = 8; this.bowNz = 0.3;
    this.xPos = 0.2; this.xEdge = 0; this.xPulse = 0; this.xNoise = 0; this.xTail = 0; this.xColor = 30;
  }

  noteOn(freq, vel, p, ctx) {
    this.gate = true;
    if (ctx.legato) return;
    this.dead = false; this.quiet = 0; this.vel = vel;
    const sr = this.sr, t = ctx.time || 0, idle = this.lastT < 0 || t - this.lastT > 0.02;
    let delay = 0;
    if (idle) { this.a.clear(); this.b.clear(); this.level = 0; this.bow = 0; this.duck = 1; this.duckN = 0; }
    else {
      this.a.snap = true; this.b.snap = true;
      // a string that still rings is touched before it is plucked again
      if (this.level > 0.02) { this.duckN = Math.round(0.005 * sr); delay = this.duckN; }
    }
    const u = (p.impulse || 0) / 99, tn = (p.tension ?? 50) / 99, hard = Math.pow(vel, 1.5);
    const soft = 1 - lin(u, 0, 0.3);
    this.xPos = position(u);
    this.xEdge = (0.2 * soft * soft + 0.035 * (1 - hard)) * (1.5 - tn);
    this.xPulse = (1 - lin(u, 0.3, 0.48)) * 0.82 * Math.sqrt(0.4 / this.xPos);
    const tl = lin(u, 0.5, 0.75); this.xTail = tl * tl * 0.08;
    this.xNoise = (lin(u, 0.3, 0.48) - 0.75 * lin(u, 0.74, 0.82)) * (1.41 - 0.41 * lin(tl, 0, 0.4));
    this.xColor = (6 + 60 * hard) * (0.5 + tn);
    const period = sr / (freq < 14 ? 14 : freq);
    this.a.pluck(delay, period, this); this.b.pluck(delay, period, this);
    // a slack string starts sharp and settles
    const slack = 1 - lin(tn, 0, 0.4);
    this.bend = slack * slack * (0.3 + 0.7 * vel) * 0.045;
  }

  noteOff() { this.gate = false; }

  render(outL, outR, n, freq, p, ctx) {
    const sr = this.sr, a = this.a, b = this.b, ta = this.ta, tb = this.tb;
    this.lastT = ctx.time || 0;
    if (this.dead) { for (let i = 0; i < n; i++) { outL[i] = 0; outR[i] = 0; } return; }
    const tn = (p.tension ?? 50) / 99, u = (p.impulse || 0) / 99;
    this.ratio = 5 * Math.pow(2, tn * 4.7);
    const st = lin(tn, 0.55, 1); this.stiff = 0.15 + st * st * 4.6; this.stiffMax = 0.012 + 0.033 * st;
    this.t60 = ringSeconds(p.decay ?? 60);
    this.pos = position(u);
    // bow: fades in above the scrape zone, pressure rises to the top of the range
    const want = this.gate ? lin(u, 0.74, 0.82) : 0, q = lin(u, 0.74, 1);
    this.bow += (want - this.bow) * (1 - Math.exp(-n / ((want > this.bow ? 0.02 : 0.06) * sr)));
    if (this.bow < 1e-5 && want === 0) this.bow = 0;
    this.bowSaw = 0.42 + 0.38 * q; this.bowNoise = 0.9 * (1 - q) + 0.14; this.bowTone = 2.5 + q * q * 40 * (0.4 + 0.6 * this.vel);
    this.bowNz = 0.12 + 0.3 * q;
    // touch before a re-pluck
    if (this.duckN > 0) { this.duckN -= n; this.duck += (0.25 - this.duck) * 0.6; } else this.duck += (1 - this.duck) * 0.6;
    const r = Math.exp(detuneCents(p.detune || 0) * 0.5 * 0.00057762), fb = freq * (1 + this.bend);
    this.bend *= Math.exp(-n / (0.07 * sr)); if (this.bend < 1e-6) this.bend = 0;
    a.run(ta, n, fb * r, this); b.run(tb, n, fb / r, this);
    // a tight string is brighter and thinner at the bridge: key-tracked treble shelf
    const hs = 1.6 * lin(tn, 0.4, 1), og = OUT / (1 + 0.35 * hs);
    let fs = freq * 3; if (fs < 400) fs = 400; else if (fs > 6000) fs = 6000;
    const ks = 1 - Math.exp((-TAU * fs) / sr);
    let pk = 0, za = this.za, zb = this.zb;
    for (let i = 0; i < n; i++) {
      let x = ta[i], y = tb[i];
      const m = x < 0 ? -x : x; if (m > pk) pk = m;
      za += ks * (x - za); zb += ks * (y - zb);
      x += hs * (x - za); y += hs * (y - zb);
      outL[i] = (x * 0.82 + y * 0.42) * og; outR[i] = (x * 0.42 + y * 0.82) * og;
    }
    this.za = za; this.zb = zb; this.level = pk;
    // a string that has rung out is cleared and skipped until the next note
    if (pk < 1e-7 && this.bow === 0 && !a.exc && !b.exc) {
      if (++this.quiet > 8) { a.clear(); b.clear(); this.za = 0; this.zb = 0; this.dead = true; }
    } else this.quiet = 0;
  }
}
