// Frequency-shifting delay. Signal path per channel:
//   input + feedback -> delay line (length wobbles slowly) -> Hilbert pair -> single-sideband
//   modulator -> loop filter -> output, and across to the other channel's delay line.
// The right channel's carrier runs a quarter turn ahead of the left one, which spreads the odd
// repeats across the stereo field; the crossed feedback brings the even repeats back to the centre.
import { fastTanh, sinT } from '../dsp/util.js';
import { shiftHz, loopSeconds } from '../../shared/defs/fx-cwo.js';

// Two all-pass chains whose outputs stay 90 degrees apart over almost the whole audio band.
const A0 = 0.6923878 ** 2, A1 = 0.9360654322959 ** 2, A2 = 0.988229522686 ** 2, A3 = 0.9987488452737 ** 2;
const B0 = 0.4021921162426 ** 2, B1 = 0.856171088242 ** 2, B2 = 0.9722909545651 ** 2, B3 = 0.9952884791278 ** 2;

class Hilbert {
  constructor() { this.s = new Float64Array(20); this.x = 0; this.i = 0; this.q = 0; }
  reset() { this.s.fill(0); this.x = 0; this.i = 0; this.q = 0; }
  /** Call once per block: states that have died away rest at 0 instead of sinking into denormals. */
  flush() {
    const s = this.s;
    for (let k = 0; k < 20; k++) if (s[k] < 1e-20 && s[k] > -1e-20) s[k] = 0;
  }
  /** Sets this.i (in phase) and this.q (quadrature) for the input this.x (fields, so no number is passed per sample). */
  run() {
    const s = this.s, x = this.x;
    let v = x, u;
    u = A0 * (v + s[3]) - s[1]; s[1] = s[0]; s[0] = v; v = u;
    u = A1 * (v + s[5]) - s[3]; s[3] = s[2]; s[2] = v; v = u;
    u = A2 * (v + s[7]) - s[5]; s[5] = s[4]; s[4] = v; v = u;
    u = A3 * (v + s[9]) - s[7]; s[7] = s[6]; s[6] = v; v = u;
    this.i = s[8]; s[9] = s[8]; s[8] = v;
    v = x;
    u = B0 * (v + s[13]) - s[11]; s[11] = s[10]; s[10] = v; v = u;
    u = B1 * (v + s[15]) - s[13]; s[13] = s[12]; s[12] = v; v = u;
    u = B2 * (v + s[17]) - s[15]; s[15] = s[14]; s[14] = v; v = u;
    u = B3 * (v + s[19]) - s[17]; s[17] = s[16]; s[16] = v; v = u;
    s[19] = s[18]; s[18] = v;
    this.q = v;
  }
}

const WET = 0.55;
const WOBBLE_HZ = 0.6, FLUTTER_HZ = 2.3;

export default class CwoFx {
  constructor(sr) {
    this.sr = sr;
    let n = 2; while (n < sr * 0.86 + 8) n <<= 1;
    this.bl = new Float32Array(n); this.br = new Float32Array(n); this.mask = n - 1;
    this.hl = new Hilbert(); this.hr = new Hilbert();
    this.slew = 1 - Math.exp(-1 / (0.08 * sr));
    this.aLp = 1 - Math.exp((-2 * Math.PI * 5200) / sr);
    this.aHp = 1 - Math.exp((-2 * Math.PI * 70) / sr);
    this.reset();
  }

  reset() {
    this.bl.fill(0); this.br.fill(0); this.w = 0;
    this.hl.reset(); this.hr.reset();
    this.c = 1; this.s = 0;
    this.d = -1; this.g = 0; this.m = 0; this.norm = 1; this.depth = 0;
    this.wp = 0; this.fp = 0.31;
    this.lpL = 0; this.lpR = 0; this.hpL = 0; this.hpR = 0;
  }

  process(L, R, n, p) {
    const sr = this.sr, bl = this.bl, br = this.br, mask = this.mask, hl = this.hl, hr = this.hr;
    const w0 = (2 * Math.PI * shiftHz(p.freq)) / sr, cw = Math.cos(w0), sw = Math.sin(w0);
    const fb = p.feedback <= 0 ? 0 : p.feedback >= 99 ? 1 : p.feedback / 99;
    const gT = 0.93 * Math.pow(fb, 0.7);
    const sb = p.sideband <= 0 ? 0 : p.sideband >= 99 ? 1 : p.sideband / 99;
    const mT = 2 * sb - 1, normT = 1.4142 / Math.sqrt(1 + mT * mT);
    const sec = loopSeconds(p.delay), tgt = sec * sr;
    const depthT = Math.min(0.0012, sec * 0.25) * sr;
    if (this.d < 0) { this.d = tgt; this.g = gT; this.m = mT; this.norm = normT; this.depth = depthT; }
    const gInc = (gT - this.g) / n, mInc = (mT - this.m) / n, normInc = (normT - this.norm) / n, depthInc = (depthT - this.depth) / n;
    const k = this.slew, aLp = this.aLp, aHp = this.aHp;
    const wInc = WOBBLE_HZ / sr, fInc = FLUTTER_HZ / sr;
    let d = this.d, g = this.g, m = this.m, norm = this.norm, depth = this.depth, w = this.w, c = this.c, s = this.s;
    let wp = this.wp, fp = this.fp;
    let lpL = this.lpL, lpR = this.lpR, hpL = this.hpL, hpR = this.hpR;

    for (let i = 0; i < n; i++) {
      // loop length glides to its target; the wobble sits on top, a little apart left / right
      let st = (tgt - d) * k;
      if (st > 0.5) st = 0.5; else if (st < -0.5) st = -0.5;
      d += st; depth += depthInc;
      const fl = 0.08 * sinT(fp);
      let dl = d + depth * (sinT(wp) + fl), dr = d + depth * (sinT(wp + 0.1) - fl);
      wp += wInc; fp += fInc;
      if (dl < 2) dl = 2;
      if (dr < 2) dr = 2;
      let rp = w - dl, i0 = Math.floor(rp), f = rp - i0, a = bl[i0 & mask];
      const yl = a + (bl[(i0 + 1) & mask] - a) * f;
      rp = w - dr; i0 = Math.floor(rp); f = rp - i0; a = br[i0 & mask];
      const yr = a + (br[(i0 + 1) & mask] - a) * f;

      // single-sideband modulation: m = -1 lower sideband, 0 both (ring modulation), +1 upper
      m += mInc; g += gInc; norm += normInc;
      hl.x = yl; hl.run(); hr.x = yr; hr.run();
      const sl = (hl.i * c + m * hl.q * s) * norm;
      const sr2 = (-hr.i * s + m * hr.q * c) * norm;
      const nc = c * cw - s * sw; s = s * cw + c * sw; c = nc;

      lpL += aLp * (sl - lpL); hpL += aHp * (lpL - hpL);
      lpR += aLp * (sr2 - lpR); hpR += aHp * (lpR - hpR);
      const ol = lpL - hpL, outR = lpR - hpR;

      bl[w] = 1.5 * fastTanh((L[i] + g * outR) * 0.6667);
      br[w] = 1.5 * fastTanh((R[i] + g * ol) * 0.6667);
      w = (w + 1) & mask;
      L[i] += WET * ol;
      R[i] += WET * outR;
    }

    // keep the carrier on the unit circle
    const r = 1.5 - 0.5 * (c * c + s * s);
    this.c = c * r; this.s = s * r;
    this.wp = wp - Math.floor(wp); this.fp = fp - Math.floor(fp);
    this.d = d; this.g = gT; this.m = mT; this.norm = normT; this.depth = depthT; this.w = w;
    hl.flush(); hr.flush();
    if (lpL < 1e-20 && lpL > -1e-20) lpL = 0; if (lpR < 1e-20 && lpR > -1e-20) lpR = 0; if (hpL < 1e-20 && hpL > -1e-20) hpL = 0; if (hpR < 1e-20 && hpR > -1e-20) hpR = 0;
    this.lpL = lpL; this.lpR = lpR; this.hpL = hpL; this.hpR = hpR;
  }
}
