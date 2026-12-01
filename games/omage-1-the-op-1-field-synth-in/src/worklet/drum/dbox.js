// dbox: two-oscillator drum synthesizer. Oscillator 2 runs at a fraction of oscillator 1 and bends
// it (fm), ring modulates it and brings noise in as the cross modulation rises. Every key is its own
// voice: pitch follows the key, low keys sweep like kicks, high keys are shorter, brighter, noisier.
import { Noise, sinT, polyBlep } from '../dsp/util.js';
import { hitEnv, envGain, finishDrums } from './sampler.js';
import { dboxRatio, dboxEnv } from '../../shared/defs/drum-dbox.js';

const NV = 12, NK = 24;
const F_KEY0 = 87.307;          // F2: the lowest key with pitch at 50
const num = (v, d) => (typeof v === 'number' && v === v ? v : d);
const lim = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

// waveform mix: weights of sine, square and sawtooth for 0 (sine) .. 50 (square) .. 99 (saw)
function waveMix(v, w) {
  const x = lim(v, 0, 99);
  if (x <= 50) { const t = x / 50; w[0] = 1 - t; w[1] = t * 0.8; w[2] = 0; }
  else { const t = (x - 50) / 49; w[0] = 0; w[1] = (1 - t) * 0.8; w[2] = t * 0.9; }
}

class Voice {
  constructor(seed) {
    this.noise = new Noise(seed);
    this.on = false; this.key = -1; this.x = 0; this.age = 0;
    this.ph1 = 0; this.ph2 = 0; this.pe = 0; this.cp = 0; this.D = 0;
    this.e1 = 0; this.s1 = 0; this.a1 = 0; this.d1 = 0;
    this.e2 = 0; this.s2 = 0; this.a2 = 0; this.d2 = 0;
    this.ic1 = 0; this.ic2 = 0; this.nl = 0; this.nl2 = 0; this.nc = 0;
    this.A = 0; this.ca = 0; this.ea = 0; this.cr = 1; this.er = 1; this.th = 0;
    this.kill = 1; this.dk = 0; this.gl = 0; this.gr = 0;
  }
}

export default class DBox {
  constructor(sr) {
    this.sr = sr;
    this.voices = [];
    for (let i = 0; i < NV; i++) this.voices.push(new Voice(0x51ed27 + i * 7919));
    this.keyMul = new Float64Array(NK);
    for (let k = 0; k < NK; k++) this.keyMul[k] = Math.pow(2, k / 12);
    this.w1 = new Float32Array(3); this.w2 = new Float32Array(3);
    this.env = { A: 0, ca: 0, hold: 0, cr: 1 };
    this.tm = { att: 0, dec: 0 };
    this.g = -1; this.clock = 0;
    // per block
    this.f0 = 0; this.ratio = 0.5; this.fmI = 0; this.rm = 0; this.nz = 0; this.cut = 1000;
  }

  noteOn(key, vel, p, ctx) {
    if (key < 0 || key >= NK) return;
    const sr = this.sr, vs = this.voices;
    let pick = null, low = 1e9;
    for (let i = 0; i < NV; i++) {
      const v = vs[i];
      if (v.on && v.key === key && v.dk === 0) v.dk = 1 / (0.004 * sr);   // choke the previous hit of this key
    }
    for (let i = 0; i < NV; i++) {
      const v = vs[i];
      if (!v.on) { pick = v; break; }
      const lvl = (v.e1 + v.e2) * v.er * v.kill + (v.s1 > 0 || v.s2 > 0 ? 1 : 0);
      if (lvl < low) { low = lvl; pick = v; }
    }
    const v = pick, x = key / (NK - 1), vl = lim(vel, 0, 1);
    v.on = true; v.key = key; v.x = x; v.age = ++this.clock;
    v.ph1 = 0; v.ph2 = 0;
    v.pe = 1; v.cp = Math.exp(-1 / (0.03 * (1 - 0.55 * x) * sr));
    v.D = (2.2 * (1 - x) * (1 - x) * (1 - x) + 0.1) * (0.6 + 0.4 * vl);
    const t = this.tm;
    dboxEnv(num(p.env1, 22), x, t);
    v.s1 = Math.max(8, Math.round(t.att * sr)); v.a1 = 1 / v.s1; v.e1 = 0; v.d1 = Math.exp(-1 / (t.dec * sr));
    dboxEnv(num(p.env2, 26), x, t);
    v.s2 = Math.max(8, Math.round(t.att * sr)); v.a2 = 1 / v.s2; v.e2 = 0; v.d2 = Math.exp(-1 / (t.dec * sr));
    v.ic1 = 0; v.ic2 = 0; v.nl = 0; v.nl2 = 0;
    v.nc = 1 - Math.exp((-6.2832 * Math.min(150 * Math.pow(2, x * 5.3), sr * 0.3)) / sr);
    const e = hitEnv(ctx.env, sr, this.env);
    v.A = e.A; v.ca = e.ca; v.ea = 1; v.cr = e.cr; v.er = 1; v.th = e.hold;
    v.kill = 1; v.dk = 0;
    const g = 0.36 * (0.2 + 0.8 * vl * vl), pan = Math.sin(key * 2.4) * 0.3 * x;
    v.gl = g * (pan > 0 ? 1 - pan : 1); v.gr = g * (pan < 0 ? 1 + pan : 1);
  }

  noteOff() {}

  process(outL, outR, n, p, ctx) {
    outL.fill(0, 0, n); outR.fill(0, 0, n);
    const gt = envGain(ctx.env);
    if (this.g < 0) this.g = gt;
    const vs = this.voices, sr = this.sr;
    let any = false;
    for (let i = 0; i < NV; i++) if (vs[i].on) { any = true; break; }
    if (!any) { this.g = gt; return; }
    this.f0 = (F_KEY0 * Math.pow(2, (lim(num(p.pitch, 50), 0, 99) - 50) / 24)) / sr;
    this.ratio = dboxRatio(num(p.freq2, 50));
    waveMix(num(p.wave1, 30), this.w1); waveMix(num(p.wave2, 53), this.w2);
    const xv = (lim(num(p.xmod, 57), 0, 99) * 7) / 99;
    this.fmI = xv < 3 ? xv * 1.2 : 3.6 + (xv - 3) * 0.5;
    this.rm = lim((xv - 2) / 3, 0, 1) * 0.6;
    this.nz = lim((xv - 1) / 3.5, 0, 1);
    this.cut = 100 * Math.pow(2, (lim(num(p.filter, 57), 0, 99) / 99) * 7.6);
    for (let i = 0; i < NV; i++) if (vs[i].on) this._voice(vs[i], outL, outR, n);
    this.g = finishDrums(outL, outR, n, this.g, gt);
  }

  _voice(v, outL, outR, n) {
    const sr = this.sr, x = v.x, noise = v.noise;
    const inc1 = this.f0 * this.keyMul[v.key], inc2 = inc1 * this.ratio;
    const w1s = this.w1[0], w1q = this.w1[1], w1w = this.w1[2], w2s = this.w2[0], w2q = this.w2[1], w2w = this.w2[2];
    // the key decides how much of the cross modulation a voice takes
    const kx = 0.08 + 0.92 * x * Math.sqrt(x), nW = this.nz * (0.04 + 0.96 * x * Math.sqrt(x));
    const I = this.fmI * kx, rm = this.rm * (0.2 + 0.8 * x), dry = 1 - rm, nfm = nW * 0.5;
    const tone = 1 - 0.85 * nW, mix2 = 0.7 * tone, nA = nW * 2.4;
    // low-pass: cutoff follows the key
    let fc = this.cut * Math.pow(2, x * 2.5);
    if (fc > sr * 0.42) fc = sr * 0.42;
    const fg = Math.tan((Math.PI * fc) / sr), fk = 0.85, fa1 = 1 / (1 + fg * (fg + fk)), fa2 = fg * fa1, fa3 = fg * fa2;
    const D = v.D, cp = v.cp, d1 = v.d1, d2 = v.d2, a1 = v.a1, a2 = v.a2, nc = v.nc;
    const A = v.A, ca = v.ca, cr = v.cr, dk = v.dk, gl = v.gl, gr = v.gr;
    let ph1 = v.ph1, ph2 = v.ph2, pe = v.pe, e1 = v.e1, e2 = v.e2, s1 = v.s1, s2 = v.s2;
    let ic1 = v.ic1, ic2 = v.ic2, nl = v.nl, nl2 = v.nl2, ea = v.ea, er = v.er, th = v.th, kill = v.kill;
    let alive = true;
    for (let i = 0; i < n; i++) {
      if (s1 > 0) { e1 += a1; if (--s1 === 0) e1 = 1; } else e1 *= d1;
      if (s2 > 0) { e2 += a2; if (--s2 === 0) e2 = 1; } else e2 *= d2;
      pe *= cp;
      const sw = 1 + D * pe;
      // oscillator 2
      const dt2 = inc2 * sw;
      ph2 += dt2; if (ph2 >= 1) ph2 -= 1;
      let o2 = 0;
      if (w2s > 0) o2 = w2s * sinT(ph2);
      if (w2q > 0) { let t = ph2 + 0.5; if (t >= 1) t -= 1; o2 += w2q * ((ph2 < 0.5 ? 1 : -1) + polyBlep(ph2, dt2) - polyBlep(t, dt2)); }
      if (w2w > 0) o2 += w2w * (2 * ph2 - 1 - polyBlep(ph2, dt2));
      const m = o2 * e2;
      // noise, brighter on higher keys
      let z = noise.next();
      nl += nc * (z - nl); z -= nl;
      nl2 += nc * (z - nl2); z -= nl2;
      // oscillator 1, bent by oscillator 2 and the noise
      let dt1 = inc1 * sw * (1 + I * m + nfm * z);
      ph1 += dt1; ph1 -= Math.floor(ph1);
      if (dt1 < 0) dt1 = -dt1;
      if (dt1 > 0.5) dt1 = 0.5;
      let o1 = 0;
      if (w1s > 0) o1 = w1s * sinT(ph1);
      if (w1q > 0) { let t = ph1 + 0.5; if (t >= 1) t -= 1; o1 += w1q * ((ph1 < 0.5 ? 1 : -1) + polyBlep(ph1, dt1) - polyBlep(t, dt1)); }
      if (w1w > 0) o1 += w1w * (2 * ph1 - 1 - polyBlep(ph1, dt1));
      let s = e1 * tone * (o1 * dry + o1 * o2 * rm * 1.5) + m * mix2 + z * e2 * nA;
      const v3 = s - ic2, v1 = fa1 * ic1 + fa2 * v3, v2 = ic2 + fa2 * ic1 + fa3 * v3;
      ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2;
      s = v2 * (1 + A * ea) * er * kill;
      ea *= ca;
      if (th > 0) th--; else er *= cr;
      if (dk > 0) { kill -= dk; if (kill <= 0) { kill = 0; alive = false; } }
      outL[i] += s * gl; outR[i] += s * gr;
    }
    if (s1 === 0 && s2 === 0 && (e1 + e2) * er < 2e-4) alive = false;
    v.ph1 = ph1; v.ph2 = ph2; v.pe = pe < 1e-9 ? 0 : pe; v.e1 = e1 < 1e-9 ? 0 : e1; v.e2 = e2 < 1e-9 ? 0 : e2; v.s1 = s1; v.s2 = s2;
    v.ic1 = ic1; v.ic2 = ic2; v.nl = nl; v.nl2 = nl2; v.ea = ea < 1e-9 ? 0 : ea; v.er = er; v.th = th; v.kill = kill;
    if (!alive) { v.on = false; v.ic1 = 0; v.ic2 = 0; }
  }
}
