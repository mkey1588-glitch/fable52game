// Phone: band-pass -> data-tone ring modulation -> sample-rate hold -> companded quantiser ->
// frame loss (20 ms frames replaced by a short buzzing loop of the last good audio, or by
// silence) -> reconstruction filter with a small-speaker peak.
import { Biquad, Noise, sinT, fastTanh } from '../dsp/util.js';
import { toneHz, BAND, baudHz, symbolsPerBeat, gsmBits, gsmLoss } from '../../shared/defs/fx-phone.js';

const FSK = [1070, 1270, 2025, 2225, 980, 1180, 1650, 1850];   // carrier steps at the neutral tone
const REF_HZ = 1120;
const OUT = 1.6;
const pow2 = (n) => { let s = 2; while (s < n) s <<= 1; return s; };
const u = (v) => (v > 0 ? (v < 99 ? v / 99 : 1) : 0);

export default class Phone {
  constructor(sr) {
    this.sr = sr;
    this.f = [];
    for (let i = 0; i < 8; i++) this.f.push(new Biquad());   // per channel: hp, lp, post lp, peak
    this.hSize = pow2(0.06 * sr);
    this.hL = new Float32Array(this.hSize); this.hR = new Float32Array(this.hSize);
    this.noise = new Noise(0x51f7a3c9);
    this.pattern = new Uint8Array(16);
    const seq = new Noise(0x2545f491);
    for (let i = 0; i < 16; i++) this.pattern[i] = Math.floor((seq.next() * 0.5 + 0.5) * 7.999);
    this.frameLen = Math.round(0.02 * sr);
    this.envA = 1 - Math.exp(-1 / (0.002 * sr)); this.envR = 1 - Math.exp(-1 / (0.06 * sr));
    this.xfA = 1 - Math.exp(-1 / (0.0012 * sr));
    this.bl = new Float64Array(128); this.br = new Float64Array(128);   // work buffers for one block
    this.reset();
  }

  reset() {
    for (let i = 0; i < 8; i++) this.f[i].reset();
    this.hL.fill(0); this.hR.fill(0); this.hw = 0;
    this.tone = -1; this.setTone = -1; this.tm = -1;
    this.env = 0; this.ph = 1; this.heldL = 0; this.heldR = 0;
    this.cph = 0; this.cInc = 0; this.symCnt = 0; this.symIdx = 0;
    this.frameCnt = 0; this.lost = 0; this.mute = 0; this.lossGain = 1; this.xf = 0;
    this.loopStart = 0; this.loopLen = 0; this.loopPos = 0;
  }

  process(L, R, n, p, ctx) {
    const sr = this.sr, f = this.f;
    // tone glides; filters are redrawn when it has moved
    if (this.tone < 0) this.tone = p.tone; else this.tone += (p.tone - this.tone) * 0.3;
    if (Math.abs(this.tone - this.setTone) > 0.02) {
      this.setTone = this.tone;
      const c = toneHz(this.tone);
      for (let ch = 0; ch < 2; ch++) {
        f[ch * 4].set('highpass', c / BAND, 0.8, 0, sr);
        f[ch * 4 + 1].set('lowpass', c * BAND, 0.8, 0, sr);
        f[ch * 4 + 2].set('lowpass', c * BAND, 0.9, 0, sr);
        f[ch * 4 + 3].set('peak', c, 1.0, 5, sr);
      }
    }
    const hpL = f[0], lpL = f[1], poL = f[2], pkL = f[3], hpR = f[4], lpR = f[5], poR = f[6], pkR = f[7];
    let inc = baudHz(p.baud) / sr; if (inc > 1) inc = 1;
    const levels = Math.pow(2, gsmBits(p.gsm) - 1), inv = 1 / levels;
    const pLoss = gsmLoss(p.gsm);
    const tmT = u(p.telemetry); if (this.tm < 0) this.tm = tmT;
    const tmInc = (tmT - this.tm) / n;
    const bpm = ctx && ctx.bpm > 20 ? ctx.bpm : 120;
    const symLen = (sr * 60) / (bpm * symbolsPerBeat(p.baud));
    const fsk = toneHz(this.tone) / REF_HZ / sr;
    const hL = this.hL, hR = this.hR, hm = this.hSize - 1, pattern = this.pattern, noise = this.noise;
    const envA = this.envA, envR = this.envR, xfA = this.xfA, frameLen = this.frameLen;
    let hw = this.hw, env = this.env, ph = this.ph, heldL = this.heldL, heldR = this.heldR, tm = this.tm;
    let cph = this.cph, cInc = this.cInc, symCnt = this.symCnt, symIdx = this.symIdx;
    let frameCnt = this.frameCnt, lost = this.lost, mute = this.mute, lossGain = this.lossGain, xf = this.xf;
    let loopStart = this.loopStart, loopLen = this.loopLen, loopPos = this.loopPos;

    // the filters run over whole blocks, before and after the sample loop
    const bl = this.bl, br = this.br;
    if (n > bl.length) n = bl.length;
    for (let i = 0; i < n; i++) { bl[i] = L[i]; br[i] = R[i]; }
    hpL.block(bl, n); lpL.block(bl, n); hpR.block(br, n); lpR.block(br, n);

    for (let i = 0; i < n; i++) {
      const xl = L[i], xr = R[i];
      let e = xl < 0 ? -xl : xl; const er = xr < 0 ? -xr : xr; if (er > e) e = er;
      env += (e > env ? envA : envR) * (e - env);

      let a = bl[i], b = br[i];

      // data tones: the carrier steps through a fixed 16-symbol word in time with the tempo
      symCnt -= 1;
      if (symCnt <= 0) {
        symCnt += symLen; symIdx = (symIdx + 1) & 15;
        cInc = FSK[pattern[symIdx]] * fsk; if (cInc > 0.45) cInc = 0.45;
      }
      cph += cInc; if (cph >= 1) cph -= 1;
      tm += tmInc;
      const car = sinT(cph), ring = 1 - tm + tm * 1.5 * car, leak = tm * tm * 0.3 * env * car;
      a = a * ring + leak; b = b * ring + leak;

      // line rate and word length
      ph += inc;
      if (ph >= 1) {
        ph -= 1;
        let q = Math.round(Math.sqrt(a < 0 ? -a : a) * levels) * inv; heldL = a < 0 ? -q * q : q * q;
        q = Math.round(Math.sqrt(b < 0 ? -b : b) * levels) * inv; heldR = b < 0 ? -q * q : q * q;
      }
      hL[hw] = heldL; hR[hw] = heldR;

      // frame loss
      frameCnt -= 1;
      if (frameCnt <= 0) {
        frameCnt = frameLen;
        if (noise.next() * 0.5 + 0.5 < pLoss) {
          if (lost) lossGain *= 0.7;
          else {
            lost = 1; lossGain = 1; mute = noise.next() > 0.5 ? 1 : 0;
            loopLen = Math.round(sr * (0.002 + 0.0035 * (noise.next() + 1)));
            loopStart = hw - loopLen; loopPos = 0;
          }
        } else lost = 0;
      }
      xf += xfA * (lost - xf);
      let ol = heldL, or = heldR;
      if (xf > 0.0005) {
        let al = 0, ar = 0;
        if (!mute) {
          const k = (loopStart + loopPos) & hm;
          al = hL[k] * lossGain; ar = hR[k] * lossGain;
          if (++loopPos >= loopLen) loopPos = 0;
        }
        ol += (al - ol) * xf; or += (ar - or) * xf;
      }
      hw = (hw + 1) & hm;
      bl[i] = ol; br[i] = or;
    }
    poL.block(bl, n); pkL.block(bl, n); poR.block(br, n); pkR.block(br, n);
    for (let i = 0; i < n; i++) { L[i] = fastTanh(bl[i] * OUT); R[i] = fastTanh(br[i] * OUT); }

    if (env < 1e-30) env = 0; if (xf < 1e-30) xf = 0;
    for (let i = 0; i < 8; i++) {
      const q = f[i];
      if (q.z1 < 1e-30 && q.z1 > -1e-30) q.z1 = 0;
      if (q.z2 < 1e-30 && q.z2 > -1e-30) q.z2 = 0;
    }
    this.hw = hw; this.env = env; this.ph = ph; this.heldL = heldL; this.heldR = heldR; this.tm = tmT;
    this.cph = cph; this.cInc = cInc; this.symCnt = symCnt; this.symIdx = symIdx;
    this.frameCnt = frameCnt; this.lost = lost; this.mute = mute; this.lossGain = lossGain; this.xf = xf;
    this.loopStart = loopStart; this.loopLen = loopLen; this.loopPos = loopPos;
  }
}
