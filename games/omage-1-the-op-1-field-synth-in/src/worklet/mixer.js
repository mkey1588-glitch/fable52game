// Mixer: the last stage of the sound path.
//
//   tape track 1-4 (+ the live instrument on the selected track's channel)
//     -> channel level / pan / mute -> sum -> three band eq -> master effect
//     -> drive (compressor + saturation) -> master left / right -> limiter
//
//   class Mixer {
//     constructor(sr)
//     set(key, v)       {t:'set', path:'mixer.<key>', v}. Keys (display units):
//                       level.<n> 0..99 (80 = unity), pan.<n> -50..50, mute.<n> bool
//                       eq.low | eq.mid | eq.high -9..9, eq.amount 0..99, eq.lowOn | eq.midOn | eq.highOn | eq.on
//                       fx.type, fx.on, fx.param.<id>
//                       master.left | master.right 0..99 (80 = unity), master.drive, master.release 0..99, master.link
//                       A nested object (the whole mixer state or one group) is accepted too.
//     process(n, tracks, liveL, liveR, liveTrack, outL, outR, ctx)
//                       tracks = [[L, R] x 4] tape playback; live = instrument (+ input) signal, monitored
//                       through channel `liveTrack`. Writes the master mix to outL / outR (never above 0.98).
//     tele()            {peaks:[4], vu:[L, R], peak:[L, R], gr, limit}
//                       peaks: post-fader channel peaks, vu: master rms, peak: master peak (all linear,
//                       held since the previous call); gr / limit: gain reduction of drive / limiter in dB.
//   }
import { FxSlot } from './fxslot.js';
import { DEFS } from '../shared/defs/index.js';
import { sanitize, paramRange } from '../shared/defs/util.js';
import { NUM_TRACKS } from '../shared/constants.js';
import { Biquad, fastTanh } from './dsp/util.js';

const MAXN = 128;
const SUB = 16;                 // compressor control interval in frames
const EQ_DB = 12 / 9;           // dB per eq step at full amount
const EQ_TYPE = ['lowshelf', 'peak', 'highshelf'];
const EQ_HZ = [100, 1000, 10000];
const EQ_Q = [0.707, 0.9, 0.707];
const LIM_THR = 0.9, LIM_KNEE = 0.9, LIM_SPAN = 0.08; // ceiling = knee + span
const FX_ORDER = ['type', 'params', 'param', 'on'];
const MASTER_ORDER = ['left', 'right', 'drive', 'release'];

const num = (v, d) => { const x = typeof v === 'number' ? v : parseFloat(v); return x === x && x !== Infinity && x !== -Infinity ? x : d; };
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
/** Fader law for 0..99 controls: silent at 0, unity at 80, about +5 dB at 99. */
export const taper = (v) => (v <= 0 ? 0 : Math.pow(v / 80, 2.5));
const toDb = (g) => (g >= 1 ? 0 : -20 * Math.log10(g < 1e-6 ? 1e-6 : g));

export class Mixer {
  constructor(sr) {
    this.sr = sr;
    this.level = [80, 80, 80, 80]; this.pan = [0, 0, 0, 0]; this.mute = [false, false, false, false];
    this.eq = { low: 0, mid: 0, high: 0, amount: 99, lowOn: true, midOn: true, highOn: true, on: true };
    this.master = { left: 80, right: 80, drive: 0, release: 40, link: false };
    this.fxType = null; this.fxOn = false; this.fxDef = null; this.fxParams = {};
    this.slot = new FxSlot(sr);      // runs the master effect; switching crossfades
    this.liveAt = -1;                // channel the live signal went through in the previous block

    // channel gain matrix per track: L->L, R->L, L->R, R->R (current and target)
    this.cg = new Float64Array(NUM_TRACKS * 4); this.tg = new Float64Array(NUM_TRACKS * 4);
    for (let t = 0; t < NUM_TRACKS; t++) this._chan(t);
    this.cg.set(this.tg);
    this.kGain = 1 - Math.exp(-MAXN / (0.008 * sr));
    this.zero = new Float32Array(MAXN);

    // eq: gain per band in dB (current and target), one biquad per band and side
    this.eqCur = [0, 0, 0]; this.eqTgt = [0, 0, 0];
    this.bq = [];
    for (let b = 0; b < 3; b++) this.bq.push([new Biquad(), new Biquad()]);
    this.kEq = 1 - Math.exp(-MAXN / (0.02 * sr));

    // drive
    this.dTgt = 0; this.dCur = 0;
    this.cPre = 1; this.cThr = 0.5; this.cSlope = 0; this.cMake = 1; this.cSat = 0; this.cSatK = 1; this.cSatN = 1;
    this.cGain = 1; this.cDet = 0;
    this.cAtk = 1 - Math.exp(-1 / (0.0008 * sr));
    this.cDetRel = 1 - Math.exp(-SUB / (0.01 * sr));
    this.cRel = 0; this._release();

    // master level and limiter
    this.mlCur = 1; this.mrCur = 1; this.mlTgt = 1; this.mrTgt = 1;
    this.lGain = 1;
    this.lAtk = 1 - Math.exp(-1 / (0.0002 * sr));
    this.lRel = 1 - Math.exp(-1 / (0.12 * sr));

    // meters
    this.peaks = [0, 0, 0, 0];
    this.msL = 0; this.msR = 0; this.kVu = 1 - Math.exp(-MAXN / (0.12 * sr));
    this.pkL = 0; this.pkR = 0; this.grMin = 1; this.limMin = 1;
  }

  // ───────────── state ─────────────
  set(key, v) {
    if (v !== null && typeof v === 'object') { this._setGroup(key, v); return; }
    const parts = String(key).split('.'), a = parts[0], b = parts[1];
    if (a === 'level' || a === 'pan' || a === 'mute') {
      const t = b | 0;
      if (b === undefined || t < 0 || t >= NUM_TRACKS) return;
      if (a === 'level') this.level[t] = clamp(num(v, 80), 0, 99);
      else if (a === 'pan') this.pan[t] = clamp(num(v, 0), -50, 50);
      else this.mute[t] = !!v;
      this._chan(t);
    } else if (a === 'eq') {
      const e = this.eq;
      if (b === 'low' || b === 'mid' || b === 'high') e[b] = clamp(num(v, 0), -9, 9);
      else if (b === 'amount') e.amount = clamp(num(v, 99), 0, 99);
      else if (b === 'lowOn' || b === 'midOn' || b === 'highOn' || b === 'on') e[b] = !!v;
      else return;
      const amt = e.on ? (e.amount / 99) * EQ_DB : 0;
      this.eqTgt[0] = e.lowOn ? e.low * amt : 0;
      this.eqTgt[1] = e.midOn ? e.mid * amt : 0;
      this.eqTgt[2] = e.highOn ? e.high * amt : 0;
    } else if (a === 'fx') {
      if (b === 'type') this._fxType(v);
      else if (b === 'on') { this.fxOn = !!v; this.slot.setOn(this.fxOn); }
      else if ((b === 'param' || b === 'params') && parts.length > 2) this._fxParam(parts.slice(2).join('.'), v);
    } else if (a === 'master') {
      const m = this.master;
      if (b === 'left' || b === 'right') {
        const x = clamp(num(v, 80), 0, 99), other = b === 'left' ? 'right' : 'left';
        if (m.link) m[other] = clamp(m[other] + x - m[b], 0, 99);
        m[b] = x;
        this.mlTgt = taper(m.left); this.mrTgt = taper(m.right);
      } else if (b === 'drive') { m.drive = clamp(num(v, 0), 0, 99); this.dTgt = m.drive / 99; }
      else if (b === 'release') { m.release = clamp(num(v, 40), 0, 99); this._release(); }
      else if (b === 'link') m.link = !!v;
    }
  }

  /** Nested state: apply in an order that does not depend on how the object was built. */
  _setGroup(key, o) {
    const pre = key ? key + '.' : '';
    if (key === 'fx.params' || key === 'fx.param') {
      if (this.fxDef) this.fxParams = sanitize(this.fxDef, o);
      return;
    }
    const first = key === 'fx' ? FX_ORDER : key === 'master' ? MASTER_ORDER : null;
    // the two master levels are absolute here: the link must not drag one after the other
    const link = this.master.link;
    if (key === 'master') this.master.link = false;
    if (first) for (const k of first) if (o[k] !== undefined) this.set(pre + k, o[k]);
    if (key === 'master') this.master.link = link;
    for (const k in o) {
      if (first && first.indexOf(k) >= 0) continue;
      this.set(pre + k, o[k]);
    }
  }

  _chan(t) {
    const g = this.mute[t] ? 0 : taper(this.level[t]);
    const p = this.pan[t] / 50, th = ((p + 1) * Math.PI) / 4;
    // equal power between the sides; the stereo image folds to mono towards the ends
    const gl = Math.SQRT2 * Math.cos(th), gr = Math.SQRT2 * Math.sin(th), w = 1 - Math.abs(p);
    const o = t * 4, T = this.tg;
    T[o] = g * gl * (1 + w) * 0.5; T[o + 1] = g * gl * (1 - w) * 0.5;
    T[o + 2] = g * gr * (1 - w) * 0.5; T[o + 3] = g * gr * (1 + w) * 0.5;
  }

  _fxType(type) {
    type = typeof type === 'string' && type ? type : null;
    if (type === this.fxType) return;
    this.fxType = type;
    this.fxDef = (type && DEFS.fx[type]) || null;
    this.slot.setType(type, this.fxParams);
    this.fxParams = this.fxDef ? sanitize(this.fxDef, null) : {};
  }

  /** The master effect instance (null when the type is unknown or none is selected). */
  get fx() { return this.slot.fx; }

  _fxParam(id, v) {
    const def = this.fxDef;
    if (!def) return;
    for (const p of def.params) {
      if (p.id !== id) continue;
      const r = paramRange(p);
      this.fxParams[id] = clamp(num(v, p.def ?? r[0]), r[0], r[1]);
      return;
    }
  }

  _release() {
    const sec = 0.015 * Math.pow(100, this.master.release / 99); // 15 ms .. 1.5 s
    this.cRel = 1 - Math.exp(-1 / (sec * this.sr));
  }

  _drive(a) {
    const preDb = 10 * a, thrDb = -6 - 10 * a, ratio = 1 + 3 * a;
    const full = thrDb + (preDb - thrDb) / ratio;   // where a full-scale input ends up
    this.cPre = Math.pow(10, preDb / 20);
    this.cThr = Math.pow(10, thrDb / 20);
    this.cSlope = 1 / ratio - 1;
    this.cMake = Math.pow(10, (-4.5 * a - full) / 20);
    // saturation after the compressor: blended in and pushed harder as drive rises
    this.cSat = a; this.cSatK = 1 + 1.5 * a; this.cSatN = 1 / Math.tanh(this.cSatK);
  }

  // ───────────── audio ─────────────
  process(n, tracks, liveL, liveR, liveTrack, outL, outR, ctx) {
    if (n > MAXN) n = MAXN;
    const inv = 1 / n;
    liveTrack = liveTrack | 0;
    if (liveTrack < 0 || liveTrack >= NUM_TRACKS) liveTrack = 0;
    // when the live signal moves to another channel it crosses over within this block
    const liveWas = this.liveAt < 0 ? liveTrack : this.liveAt;
    this.liveAt = liveTrack;

    // channels
    outL.fill(0, 0, n); outR.fill(0, 0, n);
    const C = this.cg, T = this.tg, kg = this.kGain;
    for (let t = 0; t < NUM_TRACKS; t++) {
      const o = t * 4;
      let a = C[o], b = C[o + 1], c = C[o + 2], d = C[o + 3];
      let na = a + (T[o] - a) * kg, nb = b + (T[o + 1] - b) * kg, nc = c + (T[o + 2] - c) * kg, nd = d + (T[o + 3] - d) * kg;
      if (Math.abs(T[o] - na) < 1e-5) na = T[o];
      if (Math.abs(T[o + 1] - nb) < 1e-5) nb = T[o + 1];
      if (Math.abs(T[o + 2] - nc) < 1e-5) nc = T[o + 2];
      if (Math.abs(T[o + 3] - nd) < 1e-5) nd = T[o + 3];
      C[o] = na; C[o + 1] = nb; C[o + 2] = nc; C[o + 3] = nd;
      if (a === 0 && b === 0 && c === 0 && d === 0 && na === 0 && nb === 0 && nc === 0 && nd === 0) continue;
      const tr = tracks && tracks[t];
      const L = tr ? tr[0] : this.zero, R = tr ? tr[1] : this.zero;
      const da = (na - a) * inv, db = (nb - b) * inv, dc = (nc - c) * inv, dd = (nd - d) * inv;
      let pk = 0;
      if ((t === liveTrack || t === liveWas) && liveL) {
        let w = t === liveWas ? 1 : 0;
        const dw = t === liveTrack ? (1 - w) * inv : -inv;
        for (let i = 0; i < n; i++) {
          const x = L[i] + liveL[i] * w, y = R[i] + liveR[i] * w;
          w += dw;
          const l = a * x + b * y, r = c * x + d * y;
          outL[i] += l; outR[i] += r;
          const al = l < 0 ? -l : l, ar = r < 0 ? -r : r;
          if (al > pk) pk = al;
          if (ar > pk) pk = ar;
          a += da; b += db; c += dc; d += dd;
        }
      } else {
        for (let i = 0; i < n; i++) {
          const x = L[i], y = R[i];
          const l = a * x + b * y, r = c * x + d * y;
          outL[i] += l; outR[i] += r;
          const al = l < 0 ? -l : l, ar = r < 0 ? -r : r;
          if (al > pk) pk = al;
          if (ar > pk) pk = ar;
          a += da; b += db; c += dc; d += dd;
        }
      }
      if (pk > this.peaks[t] && pk < 64) this.peaks[t] = pk;
    }
    this._clean(outL, outR, n);

    // equalizer
    for (let b = 0; b < 3; b++) {
      let g = this.eqCur[b];
      const tg = this.eqTgt[b], f = this.bq[b];
      if (g !== tg) {
        g += (tg - g) * this.kEq;
        if (Math.abs(tg - g) < 0.02) g = tg;
        this.eqCur[b] = g;
        if (g === 0) { f[0].reset(); f[1].reset(); } else {
          const p = f[0].set(EQ_TYPE[b], EQ_HZ[b], EQ_Q[b], g, this.sr), q = f[1];
          q.b0 = p.b0; q.b1 = p.b1; q.b2 = p.b2; q.a1 = p.a1; q.a2 = p.a2;
        }
      }
      if (g === 0) continue;
      this._biquad(f[0], outL, n);
      this._biquad(f[1], outR, n);
    }

    // master effect
    const slot = this.slot, busy = slot.mix > 0 || (slot.on && !!slot.fx);
    // a failing effect is dropped instead of taking the whole mix down
    try { slot.process(outL, outR, n, this.fxParams, ctx); } catch (e) { slot.fail(); }
    if (busy && this._clean(outL, outR, n)) slot.rebuild();

    // drive
    let drv = this.dCur;
    if (drv !== this.dTgt) {
      drv += (this.dTgt - drv) * 0.25;
      if (Math.abs(this.dTgt - drv) < 1e-4) drv = this.dTgt;
      this.dCur = drv; this._drive(drv);
    }
    if (drv > 0 || this.cGain < 0.9999) {
      const pre = this.cPre, thr = this.cThr, slope = this.cSlope, pm = pre * this.cMake, sat = this.cSat, SAT_K = this.cSatK, SAT_N = this.cSatN;
      const atk = this.cAtk, rel = this.cRel, detRel = this.cDetRel;
      let g = this.cGain, det = this.cDet, minG = this.grMin;
      for (let i0 = 0; i0 < n; i0 += SUB) {
        const i1 = i0 + SUB < n ? i0 + SUB : n;
        let pk = 0;
        for (let i = i0; i < i1; i++) {
          const l = outL[i], r = outR[i], al = l < 0 ? -l : l, ar = r < 0 ? -r : r;
          if (al > pk) pk = al;
          if (ar > pk) pk = ar;
        }
        pk *= pre;
        det = pk > det ? pk : det + (pk - det) * detRel;
        const tg = det > thr ? Math.pow(det / thr, slope) : 1;
        for (let i = i0; i < i1; i++) {
          g += (tg - g) * (tg < g ? atk : rel);
          const m = g * pm;
          let l = outL[i] * m, r = outR[i] * m;
          l += sat * (fastTanh(l * SAT_K) * SAT_N - l);
          r += sat * (fastTanh(r * SAT_K) * SAT_N - r);
          outL[i] = l; outR[i] = r;
        }
        if (g < minG) minG = g;
      }
      this.cGain = g; this.cDet = det < 1e-9 ? 0 : det; this.grMin = minG;
    }

    // master level, limiter, meters
    let ml = this.mlCur, mr = this.mrCur;
    let nl = ml + (this.mlTgt - ml) * kg, nr = mr + (this.mrTgt - mr) * kg;
    if (Math.abs(this.mlTgt - nl) < 1e-5) nl = this.mlTgt;
    if (Math.abs(this.mrTgt - nr) < 1e-5) nr = this.mrTgt;
    this.mlCur = nl; this.mrCur = nr;
    const dl = (nl - ml) * inv, dr = (nr - mr) * inv;
    const lAtk = this.lAtk, lRel = this.lRel, top = 1 / LIM_SPAN;
    let lg = this.lGain, minL = this.limMin, sl = 0, sr2 = 0, pL = this.pkL, pR = this.pkR;
    for (let i = 0; i < n; i++) {
      let l = outL[i] * ml, r = outR[i] * mr;
      ml += dl; mr += dr;
      let al = l < 0 ? -l : l, ar = r < 0 ? -r : r;
      const p = al > ar ? al : ar;
      const tg = p > LIM_THR ? LIM_THR / p : 1;
      lg += (tg - lg) * (tg < lg ? lAtk : lRel);
      if (lg < minL) minL = lg;
      l *= lg; r *= lg;
      // what the attack lets through meets a soft ceiling
      if (l > LIM_KNEE) l = LIM_KNEE + LIM_SPAN * fastTanh((l - LIM_KNEE) * top);
      else if (l < -LIM_KNEE) l = -LIM_KNEE - LIM_SPAN * fastTanh((-l - LIM_KNEE) * top);
      if (r > LIM_KNEE) r = LIM_KNEE + LIM_SPAN * fastTanh((r - LIM_KNEE) * top);
      else if (r < -LIM_KNEE) r = -LIM_KNEE - LIM_SPAN * fastTanh((-r - LIM_KNEE) * top);
      outL[i] = l; outR[i] = r;
      al = l < 0 ? -l : l; ar = r < 0 ? -r : r;
      if (al > pL) pL = al;
      if (ar > pR) pR = ar;
      sl += l * l; sr2 += r * r;
    }
    this.lGain = lg; this.limMin = minL; this.pkL = pL; this.pkR = pR;
    this.msL += (sl * inv - this.msL) * this.kVu;
    this.msR += (sr2 * inv - this.msR) * this.kVu;
    if (this.msL < 1e-12) this.msL = 0;
    if (this.msR < 1e-12) this.msR = 0;
  }

  _biquad(f, x, n) {
    const b0 = f.b0, b1 = f.b1, b2 = f.b2, a1 = f.a1, a2 = f.a2;
    let z1 = f.z1, z2 = f.z2;
    for (let i = 0; i < n; i++) {
      const v = x[i], y = b0 * v + z1;
      z1 = b1 * v - a1 * y + z2;
      z2 = b2 * v - a2 * y;
      x[i] = y;
    }
    if (!(z1 > -1e6 && z1 < 1e6 && z2 > -1e6 && z2 < 1e6)) { z1 = 0; z2 = 0; x.fill(0, 0, n); }
    else { if (z1 < 1e-20 && z1 > -1e-20) z1 = 0; if (z2 < 1e-20 && z2 > -1e-20) z2 = 0; }
    f.z1 = z1; f.z2 = z2;
  }

  /** Remove NaN / runaway samples so one stage can never poison the rest. Returns true when it had to. */
  _clean(L, R, n) {
    let bad = false;
    for (let i = 0; i < n; i++) {
      const l = L[i], r = R[i];
      if (!(l > -16 && l < 16)) { L[i] = l >= 16 ? 16 : l <= -16 ? -16 : 0; bad = true; }
      if (!(r > -16 && r < 16)) { R[i] = r >= 16 ? 16 : r <= -16 ? -16 : 0; bad = true; }
    }
    return bad;
  }

  tele() {
    const p = this.peaks;
    const t = {
      peaks: [p[0], p[1], p[2], p[3]],
      vu: [Math.sqrt(this.msL), Math.sqrt(this.msR)],
      peak: [this.pkL, this.pkR],
      gr: toDb(this.grMin), limit: toDb(this.limMin),
      fx: this.fxOn && this.fx ? this.fxType : null,
    };
    p[0] = 0; p[1] = 0; p[2] = 0; p[3] = 0;
    this.pkL = 0; this.pkR = 0; this.grMin = this.cGain < 1 ? this.cGain : 1; this.limMin = this.lGain < 1 ? this.lGain : 1;
    return t;
  }
}
