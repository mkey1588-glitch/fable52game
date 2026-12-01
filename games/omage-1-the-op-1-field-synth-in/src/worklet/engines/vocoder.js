// Vocoder. Each voice is only the carrier: a blend of band-limited saw, detuned saw pair, pulse,
// sub square, octave saw and noise chosen by the waveform parameter. The vocoding itself runs once on the
// summed voices (Post): the modulator goes through a bank of 4th-order band-pass filters with envelope
// followers, and each envelope sets the gain of the matching band of the carrier.
// The modulator is the external input; while that is digitally silent a built-in talker stands in.
import { polyBlep, sinT, Noise, TAU } from '../dsp/util.js';
import { CARRIERS, MIN_BANDS, MAX_BANDS, BAND_LO, BAND_HI } from '../../shared/defs/engine-vocoder.js';

const NW = CARRIERS.length, NC = 7, BUF = 256;
const DETUNE = Math.pow(2, 9 / 1200);
let seed = 0x2545f491;

export default class VocoderVoice {
  constructor(sr) {
    this.sr = sr;
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    this.noise = new Noise(seed);
    const r = Math.abs(this.noise.next());
    this.pa = r; this.pb = (r * 3.7) % 1; this.pd = (r * 7.3) % 1; this.ps = 0;
    this.w = new Float32Array(NC); this.w.set(CARRIERS[0]);
    this.wt = new Float32Array(NC);
  }

  noteOn() {}   // phases run free: nothing to reset, nothing to click
  noteOff() {}

  render(outL, outR, n, freq, p) {
    const w = this.w, wt = this.wt, noise = this.noise;
    // recipe for a (possibly fractional) waveform value
    let wv = (p.waveform || 1) - 1;
    wv = wv < 0 ? 0 : wv > NW - 1 ? NW - 1 : wv;
    const i0 = wv | 0, i1 = i0 < NW - 1 ? i0 + 1 : i0, fr = wv - i0, A = CARRIERS[i0], B = CARRIERS[i1];
    for (let j = 0; j < NC; j++) wt[j] = (A[j] + (B[j] - A[j]) * fr - w[j]) / n;

    let dt = freq / this.sr;
    if (dt > 0.45) dt = 0.45;
    const dtB = dt * DETUNE, dtD = dt / DETUNE, dtS = dt * 0.5, dtO = dt * 2 > 0.49 ? 0.49 : dt * 2;
    let pa = this.pa, pb = this.pb, pd = this.pd, ps = this.ps;
    let wSaw = w[0], wPair = w[1], wPulse = w[2], wSub = w[3], wOct = w[4], wNoise = w[5], width = w[6];

    for (let i = 0; i < n; i++) {
      wSaw += wt[0]; wPair += wt[1]; wPulse += wt[2]; wSub += wt[3]; wOct += wt[4]; wNoise += wt[5]; width += wt[6];
      pa += dt; if (pa >= 1) pa -= 1;
      pb += dtB; if (pb >= 1) pb -= 1;
      pd += dtD; if (pd >= 1) pd -= 1;
      ps += dtS; if (ps >= 1) ps -= 1;
      const saw = 2 * pa - 1 - polyBlep(pa, dt);
      let l = wSaw * saw, r = l;
      if (wPair > 0.001) {
        const sb = 2 * pb - 1 - polyBlep(pb, dtB), sd = 2 * pd - 1 - polyBlep(pd, dtD);
        l += wPair * (0.85 * sd + 0.25 * sb); r += wPair * (0.25 * sd + 0.85 * sb);
      }
      if (wPulse > 0.001) {
        let pc = pa + width; if (pc >= 1) pc -= 1;
        const x = wPulse * 0.5 * (saw - (2 * pc - 1 - polyBlep(pc, dt)));
        l += x; r += x;
      }
      if (wSub > 0.001) {
        let pq = ps + 0.5; if (pq >= 1) pq -= 1;
        const x = wSub * ((ps < 0.5 ? 1 : -1) + polyBlep(ps, dtS) - polyBlep(pq, dtS));
        l += x; r += x;
      }
      if (wOct > 0.001) {
        let po = pa * 2; if (po >= 1) po -= 1;
        const x = wOct * (2 * po - 1 - polyBlep(po, dtO));
        l += x; r += x;
      }
      if (wNoise > 0.001) { l += wNoise * noise.next() * 1.4; r += wNoise * noise.next() * 1.4; }
      outL[i] = l * 0.3; outR[i] = r * 0.3;
    }
    this.pa = pa; this.pb = pb; this.pd = pd; this.ps = ps;
    w[0] = wSaw; w[1] = wPair; w[2] = wPulse; w[3] = wSub; w[4] = wOct; w[5] = wNoise; w[6] = width;
  }
}

// ───────────── built-in modulator ─────────────

// vowel formants: a o e i u ae
const VOWELS = [[730, 1090, 2440], [570, 840, 2410], [530, 1840, 2480], [270, 2290, 3010], [300, 870, 2240], [660, 1720, 2410]];
const SYLLABLES = [0, 2, 1, 3, 0, 4, 5, 2, 1, 0, 3, 4];
const HISS = [0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0];
const FQ = [6, 9, 10], FAMP = [1, 0.7, 0.45];

/** A buzzing source through three gliding formants, two syllables per beat, with the odd hissed consonant. */
class Talker {
  constructor(sr) {
    this.sr = sr; this.ph = 0; this.syl = 0; this.idx = 0; this.time = 0; this.lp = 0;
    this.f = new Float32Array(VOWELS[0]);
    this.z = new Float32Array(6); this.co = new Float32Array(12);
    this.noise = new Noise(0x51ab);
  }

  render(out, n, bpm) {
    const sr = this.sr, f = this.f, z = this.z, co = this.co, noise = this.noise;
    const rate = (bpm > 30 ? (bpm < 300 ? bpm : 300) : 30) / 30, inc = rate / sr;
    const tgt = VOWELS[SYLLABLES[this.idx]], glide = 1 - Math.exp(-n / (0.03 * sr));
    for (let k = 0; k < 3; k++) {
      f[k] += (tgt[k] - f[k]) * glide;
      const g = Math.tan((Math.PI * f[k]) / sr), kq = 1 / FQ[k], a1 = 1 / (1 + g * (g + kq));
      co[k * 4] = a1; co[k * 4 + 1] = g * a1; co[k * 4 + 2] = g * g * a1; co[k * 4 + 3] = kq * FAMP[k];
    }
    let syl = this.syl, idx = this.idx, ph = this.ph, lp = this.lp;
    const f0 = 112 * (1 + 0.07 * sinT(this.time * 0.29) + 0.035 * sinT(this.time * 0.83)) * (1.06 - 0.1 * syl), dt = f0 / sr;
    for (let i = 0; i < n; i++) {
      ph += dt; if (ph >= 1) ph -= 1;
      const nz = noise.next(), src = 2 * ph - 1 - polyBlep(ph, dt) + nz * 0.04;
      let s = 0;
      for (let k = 0; k < 3; k++) {
        const o = k * 4, s1 = z[k * 2], s2 = z[k * 2 + 1], v3 = src - s2, v1 = co[o] * s1 + co[o + 1] * v3, v2 = s2 + co[o + 1] * s1 + co[o + 2] * v3;
        z[k * 2] = 2 * v1 - s1; z[k * 2 + 1] = 2 * v2 - s2;
        s += v1 * co[o + 3];
      }
      let a = syl < 0.08 ? syl * 12.5 : syl > 0.78 ? 1 - (syl - 0.78) * 3.6 : 1, c = 0;
      lp += 0.3 * (nz - lp);
      if (HISS[idx] && syl < 0.16) { const t = syl * 6.25; c = (nz - lp) * (1 - t) * 0.55; a *= t; }
      out[i] = s * a * 0.8 + c;
      syl += inc;
      if (syl >= 1) { syl -= 1; idx = idx + 1 < SYLLABLES.length ? idx + 1 : 0; }
    }
    this.syl = syl; this.idx = idx; this.ph = ph; this.lp = lp; this.time += n / sr;
  }
}

// ───────────── filter bank on the summed voices ─────────────

const MAKEUP = 18, DRY = 0.7, GATE = 0.004, HISS_HZ = 3000;

/** Constant-peak band-pass coefficients (b0, a1, a2; b1 = 0, b2 = -b0) into out[o..o+2]. */
function bpf(out, o, hz, q, sr) {
  const w = (TAU * hz) / sr, al = Math.sin(w) / (2 * q), a0 = 1 + al;
  out[o] = al / a0; out[o + 1] = (-2 * Math.cos(w)) / a0; out[o + 2] = (1 - al) / a0;
}

function soft(x) {
  if (x > 0.8) { const d = (x - 0.8) * 5; return 0.8 + (0.2 * d) / (1 + d); }
  if (x < -0.8) { const d = (-x - 0.8) * 5; return -0.8 - (0.2 * d) / (1 + d); }
  return x;
}

class VocoderPost {
  constructor(sr) {
    this.sr = sr;
    const M = MAX_BANDS, f32 = (k) => new Float32Array(k);
    this.aC = f32(M * 3); this.sC = f32(M * 3); this.sG = f32(M); this.hz = f32(M); this.hiss = new Uint8Array(M);
    this.aZ = f32(M * 4); this.lZ = f32(M * 4); this.rZ = f32(M * 4); this.env = f32(M);
    this.m = f32(BUF); this.tk = f32(BUF); this.eb = f32(BUF); this.gate = f32(BUF);
    this.hL = f32(BUF); this.hR = f32(BUF); this.accL = f32(BUF); this.accR = f32(BUF);
    this.nb = 0; this.q = 1; this.shift = 0; this.cfg = NaN;
    this.talker = new Talker(sr); this.noise = new Noise(0x7f4a11);
    this.fb = 1; this.live = 0; this.pk = 0.3; this.agc = 3.3; this.lev = 0; this.idle = 0;
    this.wet = 1; this.dry = 0;
    this.atk = 1 - Math.exp(-1 / (0.003 * sr)); this.rel = 1 - Math.exp(-1 / (0.02 * sr));
  }

  /** Analysis bank for n bands: log spaced, band width equal to the spacing. */
  layout(n) {
    const r = Math.pow(BAND_HI / BAND_LO, 1 / n);
    this.q = (0.644 * Math.sqrt(r)) / (r - 1);
    for (let k = 0; k < n; k++) {
      const hz = BAND_LO * Math.pow(r, k + 0.5);
      this.hz[k] = hz; this.hiss[k] = hz > HISS_HZ ? 1 : 0;
      bpf(this.aC, k * 3, Math.min(hz, this.sr * 0.45), this.q, this.sr);
    }
    this.nb = n;
  }

  /** Synthesis bank: the analysis centres moved by `semi` semitones. Bands pushed out of range are muted. */
  retune(semi) {
    const k2 = Math.pow(2, semi / 12), top = this.sr * 0.42, nb = this.nb;
    for (let k = 0; k < nb; k++) {
      const hz = this.hz[k] * k2;
      this.sG[k] = hz > top || hz < 30 ? 0 : 1;
      bpf(this.sC, k * 3, hz > top ? top : hz < 30 ? 30 : hz, this.q, this.sr);
    }
  }

  process(L, R, n, p, ctx) {
    if (n > BUF) n = BUF;
    let cpk = 0;
    for (let i = 0; i < n; i++) { const a = L[i] < 0 ? -L[i] : L[i], b = R[i] < 0 ? -R[i] : R[i]; if (a > cpk) cpk = a; if (b > cpk) cpk = b; }
    if (cpk < 1e-6) { if (this.idle > 160) return; this.idle++; } else this.idle = 0;

    const sr = this.sr;
    let nb = Math.round(p.bands || 16);
    nb = nb < MIN_BANDS ? MIN_BANDS : nb > MAX_BANDS ? MAX_BANDS : nb;
    if (nb !== this.nb) { this.layout(nb); this.cfg = NaN; }
    let ft = p.formant || 0;
    ft = ft < -12 ? -12 : ft > 12 ? 12 : ft;
    this.shift += (ft - this.shift) * 0.35;
    if (this.shift - ft < 0.01 && ft - this.shift < 0.01) this.shift = ft;
    if (this.shift !== this.cfg) { this.retune(this.shift); this.cfg = this.shift; }

    // modulator: external input, or the talker while the input is silent
    const m = this.m, tk = this.tk, inp = ctx.input, inL = inp && inp[0], inR = (inp && inp[1]) || inL;
    let ipk = 0;
    if (inL) for (let i = 0; i < n; i++) { const x = inL[i] + inR[i]; if (x > ipk) ipk = x; else if (-x > ipk) ipk = -x; }
    if (ipk > 2e-5) this.live = Math.round((4 * sr) / n); else if (this.live > 0) this.live--;
    const fb0 = this.fb, step = n / (0.2 * sr);
    let fb1 = this.live > 0 ? fb0 - step : fb0 + step;
    fb1 = fb1 < 0 ? 0 : fb1 > 1 ? 1 : fb1;
    this.fb = fb1;
    if (fb0 > 0 || fb1 > 0) this.talker.render(tk, n, ctx.bpm);
    let mpk = 0;
    const fbs = (fb1 - fb0) / n;
    for (let i = 0; i < n; i++) {
      const fb = fb0 + fbs * i, x = (inL ? 0.5 * (inL[i] + inR[i]) * (1 - fb) : 0) + (fb > 0 ? tk[i] * fb : 0);
      m[i] = x;
      if (x > mpk) mpk = x; else if (-x > mpk) mpk = -x;
    }
    // level the modulator so quiet and loud sources drive the bands alike
    const pk = this.pk * Math.exp(-n / (1.5 * sr));
    this.pk = mpk > pk ? mpk : pk;
    const gT = 1 / (this.pk > 0.04 ? this.pk : 0.04);
    const g0 = this.agc, gs = (gT - g0) / n;
    for (let i = 0; i < n; i++) m[i] *= g0 + gs * i;
    this.agc = gT;

    // carrier level (gates the hiss and the dry voice), noise added for the top bands
    const gate = this.gate, hL = this.hL, hR = this.hR, accL = this.accL, accR = this.accR, eb = this.eb, noise = this.noise;
    let lev = this.lev;
    for (let i = 0; i < n; i++) {
      const l = L[i], r = R[i], a = l < 0 ? -l : l, b = r < 0 ? -r : r, c = a > b ? a : b;
      lev += (c > lev ? 0.05 : 0.0007) * (c - lev);
      gate[i] = lev > 0.2 ? 1 : lev * 5;
      hL[i] = l + noise.next() * lev * 0.6; hR[i] = r + noise.next() * lev * 0.6;
      accL[i] = 0; accR[i] = 0;
    }
    this.lev = lev < 1e-9 ? 0 : lev;

    const aC = this.aC, sC = this.sC, aZ = this.aZ, lZ = this.lZ, rZ = this.rZ, env = this.env, atk = this.atk, rel = this.rel;
    for (let b = 0; b < nb; b++) {
      const o = b * 3, s = b * 4;
      // analysis: two band-pass sections, rectifier, follower
      let b0 = aC[o], a1 = aC[o + 1], a2 = aC[o + 2];
      let z1 = aZ[s], z2 = aZ[s + 1], z3 = aZ[s + 2], z4 = aZ[s + 3], e = env[b];
      for (let i = 0; i < n; i++) {
        const x = m[i], y = b0 * x + z1;
        z1 = z2 - a1 * y; z2 = -b0 * x - a2 * y;
        const y2 = b0 * y + z3;
        z3 = z4 - a1 * y2; z4 = -b0 * y - a2 * y2;
        const r = y2 < 0 ? -y2 : y2;
        e += (r > e ? atk : rel) * (r - e);
        eb[i] = (e * e) / (e + GATE);
      }
      aZ[s] = z1; aZ[s + 1] = z2; aZ[s + 2] = z3; aZ[s + 3] = z4; env[b] = e < 1e-12 ? 0 : e;
      if (this.sG[b] === 0) continue;
      // synthesis: the same band of the carrier, a little to one side per band
      b0 = sC[o]; a1 = sC[o + 1]; a2 = sC[o + 2];
      const srcL = this.hiss[b] ? hL : L, srcR = this.hiss[b] ? hR : R, side = b & 1 ? 0.3 : -0.3;
      const gl = 1 - side, gr = 1 + side;
      z1 = lZ[s]; z2 = lZ[s + 1]; z3 = lZ[s + 2]; z4 = lZ[s + 3];
      for (let i = 0; i < n; i++) {
        const x = srcL[i], y = b0 * x + z1;
        z1 = z2 - a1 * y; z2 = -b0 * x - a2 * y;
        const y2 = b0 * y + z3;
        z3 = z4 - a1 * y2; z4 = -b0 * y - a2 * y2;
        accL[i] += y2 * eb[i] * gl;
      }
      lZ[s] = z1; lZ[s + 1] = z2; lZ[s + 2] = z3; lZ[s + 3] = z4;
      z1 = rZ[s]; z2 = rZ[s + 1]; z3 = rZ[s + 2]; z4 = rZ[s + 3];
      for (let i = 0; i < n; i++) {
        const x = srcR[i], y = b0 * x + z1;
        z1 = z2 - a1 * y; z2 = -b0 * x - a2 * y;
        const y2 = b0 * y + z3;
        z3 = z4 - a1 * y2; z4 = -b0 * y - a2 * y2;
        accR[i] += y2 * eb[i] * gr;
      }
      rZ[s] = z1; rZ[s + 1] = z2; rZ[s + 2] = z3; rZ[s + 3] = z4;
    }

    // fewer, wider bands pass more of the carrier: keep the loudness level
    let mx = (p.mix || 0) / 99;
    mx = mx < 0 ? 0 : mx > 1 ? 1 : mx;
    const wT = sinT(0.25 + mx * 0.25) * MAKEUP * Math.sqrt(nb / 16), dT = sinT(mx * 0.25) * DRY;
    const w0 = this.wet, ws = (wT - w0) / n, d0 = this.dry, ds = (dT - d0) / n;
    for (let i = 0; i < n; i++) {
      const wet = w0 + ws * i, dry = (d0 + ds * i) * m[i] * gate[i];
      L[i] = soft(accL[i] * wet + dry); R[i] = soft(accR[i] * wet + dry);
    }
    this.wet = wT; this.dry = dT;
  }
}

VocoderVoice.Post = VocoderPost;
