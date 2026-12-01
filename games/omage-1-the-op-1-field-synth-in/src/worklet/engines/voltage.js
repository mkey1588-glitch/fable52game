// Voltage voice: four master / hard-synced saw pairs (band-limited steps, one sample of latency),
// panned across the stereo field, on a drifting supply. The sum runs through a sine wavefolder
// (evaluated twice per sample), a rumble filter and the "phase filter" on each side: a low-pass pole
// at the filter frequency plus three all-passes with feedback mixed with the dry signal, which put a
// notch just above the corner and a shoulder beyond it.
import { Noise, sinT, fastTanh } from '../dsp/util.js';
import { syncRatio, foldAmount, spreadCents, phaseHz } from '../../shared/defs/engine-voltage.js';

const TAU = Math.PI * 2, NOSC = 4, CENT = 0.00057762, MAINS = 50;
const SPREAD = [-1, -0.36, 0.34, 1];
const PAN_L = [0.86, 0.36, 0.64, 0.2], PAN_R = [0.2, 0.64, 0.36, 0.86];
const OSC_GAIN = 0.4, FOLD_GAIN = 0.5, FEEDBACK = 0.5, NOTCH = 2.08, OUT = 1.25;

let seed = 0x2f6e2b1;

export default class VoltageVoice {
  constructor(sr) {
    this.sr = sr;
    seed = (seed * 1664525 + 1013904223) | 0;
    this.noise = new Noise(seed | 1); this.noiseB = new Noise((seed ^ 0x5bd1e995) | 1);
    this.pm = new Float64Array(NOSC); this.ps = new Float64Array(NOSC);
    this.dtm = new Float64Array(NOSC); this.rat = new Float64Array(NOSC).fill(1);
    this.drift = new Float32Array(NOSC + 1); this.driftT = new Float32Array(NOSC + 1); this.driftN = new Int32Array(NOSC + 1);
    this.warm = new Float32Array(NOSC);
    for (let k = 0; k < NOSC; k++) { this.pm[k] = 0.5 + 0.5 * this.noise.next(); this.ps[k] = this.pm[k]; }
    this.vel = 0.8; this.bite = 0;
    this.jl = 0; this.hp = 0;
    this.yl = 0; this.yr = 0;                    // one-sample delay for the step corrections
    this.fk = 0.25; this.fw = 0; this.ml = 0; this.mr = 0;
    this.dxl = 0; this.dyl = 0; this.dxr = 0; this.dyr = 0;
    this.al = 0; this.ar = 0; this.fbl = 0; this.fbr = 0;
    this.l0 = 0; this.l1 = 0; this.l2 = 0; this.r0 = 0; this.r1 = 0; this.r2 = 0;
    this.kl = 1; this.kr = 1; this.zl = 0; this.zr = 0;
    this.first = true;
  }

  noteOn(freq, vel, p, ctx) {
    if (ctx.legato) return;
    this.vel = vel; this.bite = vel;
    // every pair settles from a slightly wrong voltage
    const o = (p.detune || 0) / 99, gn = (p.ground || 0) / 99, amt = 3 + o * 22 + gn * 20;
    for (let k = 0; k < NOSC; k++) this.warm[k] = this.noise.next() * amt;
  }

  noteOff() {}

  render(outL, outR, n, freq, p, ctx) {
    const sr = this.sr, noise = this.noise, noiseB = this.noiseB;
    const mod = p.mod || 0, m = mod / 99, gn = (p.ground || 0) / 99, o = (p.detune || 0) / 99;
    let f = freq; if (f < 8) f = 8; else if (f > sr * 0.2) f = sr * 0.2;
    const pm = this.pm, ps = this.ps, dtm = this.dtm, rat = this.rat, drift = this.drift;

    // slow supply drift: a new random target every 0.1 .. 0.6 s per pair, plus one for the filter
    const dk = 1 - Math.exp(-n / (0.18 * sr));
    for (let k = 0; k <= NOSC; k++) {
      if (--this.driftN[k] <= 0) { this.driftT[k] = noise.next(); this.driftN[k] = 30 + (((noise.next() + 1) * 90) | 0); }
      drift[k] += (this.driftT[k] - drift[k]) * dk;
    }
    const spread = spreadCents(p.detune || 0), wander = 2 + o * 10 + gn * 14;
    const wk = Math.exp(-n / (0.22 * sr));
    this.bite *= Math.exp(-n / (0.09 * sr));
    const r0 = syncRatio(mod) * (1 + 0.3 * m * this.bite);
    for (let k = 0; k < NOSC; k++) {
      dtm[k] = (f / sr) * (1 + (SPREAD[k] * spread + drift[k] * wander + this.warm[k]) * CENT);
      this.warm[k] *= wk;
      let r = r0 * (1 + 0.014 * m * (k - 1.5) + 0.04 * gn * drift[k]);
      if (r < 1) r = 1;
      const rMax = 0.42 / dtm[k]; if (r > rMax) r = rMax < 1 ? 1 : rMax;
      rat[k] += (r - rat[k]) * (this.first ? 1 : 0.5);
    }
    // wavefolder: depth eased off for high notes
    const fd = foldAmount(mod) * Math.sqrt(f > 500 ? 500 / f : 1);
    const fkT = 0.25 + 0.7 * fd, fwT = fd * 3 > 1 ? 1 : fd * 3;
    const folding = fwT > 0 || this.fw > 1e-4;
    // ground noise: jitter, mains ripple, hum, hiss
    const g2 = gn * Math.sqrt(gn), ja = 1 - Math.exp((-TAU * 250) / sr), jd = g2 * 0.15, dirty = gn > 0;
    const amd = g2 * 0.3, hd = g2 * gn * 0.03, nd = g2 * 0.08, hinc = MAINS / sr;
    // phase filter: key-tracked, a little brighter for harder notes, each side slightly apart
    const wob = 0.03 * drift[NOSC] * (1 + 3 * gn);
    const fc = phaseHz(p.phase ?? 60) * Math.pow(f / 261.6, 0.45) * (0.75 + 0.4 * this.vel);
    let fl = fc * (1 - wob), fr = fc * (1.06 + wob);
    const top = sr * 0.45;
    if (fl < 30) fl = 30; else if (fl > top) fl = top;
    if (fr < 30) fr = 30; else if (fr > top) fr = top;
    const pl2 = fl * NOTCH > top ? top : fl * NOTCH, pr2 = fr * NOTCH > top ? top : fr * NOTCH;
    const tl = Math.tan((Math.PI * pl2) / sr), tr = Math.tan((Math.PI * pr2) / sr);
    const alT = (tl - 1) / (tl + 1), arT = (tr - 1) / (tr + 1);
    const klT = 1 - Math.exp((-TAU * fl) / sr), krT = 1 - Math.exp((-TAU * fr) / sr);
    if (this.first) { this.al = alT; this.ar = arT; this.kl = klT; this.kr = krT; this.fk = fkT; this.fw = fwT; this.first = false; }
    const dcR = 1 - (TAU * 18) / sr;
    // a closed filter is made up a little so the low end of the range stays playable
    const shut = 1 - (p.phase ?? 60) / 99, og = OUT * (1 + 1.6 * shut * shut);

    let jl = this.jl, hp = this.hp, yl = this.yl, yr = this.yr, fk = this.fk, fw = this.fw, ml = this.ml, mr = this.mr;
    let dxl = this.dxl, dyl = this.dyl, dxr = this.dxr, dyr = this.dyr;
    let al = this.al, ar = this.ar, fbl = this.fbl, fbr = this.fbr;
    let l0 = this.l0, l1 = this.l1, l2 = this.l2, q0 = this.r0, q1 = this.r1, q2 = this.r2;
    let kl = this.kl, kr = this.kr, zl = this.zl, zr = this.zr;
    const alI = (alT - al) / n, arI = (arT - ar) / n, fkI = (fkT - fk) / n, fwI = (fwT - fw) / n;
    const klI = (klT - kl) / n, krI = (krT - kr) / n;

    for (let i = 0; i < n; i++) {
      const nz = noise.next();
      jl += ja * (nz - jl);
      const fm = 1 + jl * jd;
      let cl = 0, cr = 0, pl = 0, pr = 0;
      for (let k = 0; k < NOSC; k++) {
        const dm = dtm[k] * fm, ds = dm * rat[k];
        let a = pm[k] + dm, s = ps[k] + ds, v = 0, c = 0;
        if (a >= 1) {
          // master wrap: the slave is reset; band-limit the step it makes
          a -= 1;
          const fr2 = a / dm;
          let sa = s - fr2 * ds;
          if (sa >= 1) {
            sa -= 1;
            let t = fr2 + sa / ds; if (t > 1) t = 1;
            v += (1 - t) * (1 - t); c -= t * t;
          }
          v += sa * (1 - fr2) * (1 - fr2); c -= sa * fr2 * fr2;
          s = fr2 * ds;
        } else if (s >= 1) {
          s -= 1;
          const t = s / ds;
          v += (1 - t) * (1 - t); c -= t * t;
        }
        v += 2 * s - 1;
        pm[k] = a; ps[k] = s;
        cl += PAN_L[k] * v; cr += PAN_R[k] * v; pl += PAN_L[k] * c; pr += PAN_R[k] * c;
      }
      let xl = (yl + pl) * OSC_GAIN, xr = (yr + pr) * OSC_GAIN;
      yl = cl; yr = cr;
      if (dirty) {
        hp += hinc; if (hp >= 1) hp -= 1;
        const h = sinT(hp) + 0.6 * sinT(3 * hp), am = 1 - amd * (1.6 + h);
        xl = xl * am + h * hd + nz * nd; xr = xr * am + h * hd + noiseB.next() * nd;
      }
      if (folding) {
        fk += fkI; fw += fwI;
        const hl = 0.5 * (xl + ml), hr = 0.5 * (xr + mr);
        ml = xl; mr = xr;
        xl += fw * (FOLD_GAIN * (sinT(xl * fk) + sinT(hl * fk)) - xl);
        xr += fw * (FOLD_GAIN * (sinT(xr * fk) + sinT(hr * fk)) - xr);
      }
      // rumble / offset filter
      let y = xl - dxl + dcR * dyl; dxl = xl; dyl = y; xl = y;
      y = xr - dxr + dcR * dyr; dxr = xr; dyr = y; xr = y;
      // phase filter
      al += alI; ar += arI; kl += klI; kr += krI;
      let s = xl + FEEDBACK * fbl, t = al * s + l0;
      l0 = s - al * t; s = al * t + l1; l1 = t - al * s; t = al * s + l2; l2 = s - al * t;
      fbl = t; zl += kl * ((xl + t) * 0.5 - zl);
      outL[i] = fastTanh(zl * og);
      s = xr + FEEDBACK * fbr; t = ar * s + q0;
      q0 = s - ar * t; s = ar * t + q1; q1 = t - ar * s; t = ar * s + q2; q2 = s - ar * t;
      fbr = t; zr += kr * ((xr + t) * 0.5 - zr);
      outR[i] = fastTanh(zr * og);
    }
    this.jl = jl; this.hp = hp; this.yl = yl; this.yr = yr; this.fk = fkT; this.fw = fwT; this.ml = ml; this.mr = mr;
    this.dxl = dxl; this.dyl = dyl; this.dxr = dxr; this.dyr = dyr;
    this.al = alT; this.ar = arT; this.fbl = fbl; this.fbr = fbr;
    this.l0 = l0; this.l1 = l1; this.l2 = l2; this.r0 = q0; this.r1 = q1; this.r2 = q2;
    this.kl = klT; this.kr = krT; this.zl = zl; this.zr = zr;
  }
}
