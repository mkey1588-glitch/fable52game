// Drum sampler: one stereo buffer holds the kit, each key plays its own region with its own tuning,
// direction, play mode, fades, pan and gain (patch.keys[key], or the kit's own map when the patch has
// none). A key that is hit again chokes its previous hit. Engine parameters offset the whole kit.
import { fastTanh } from '../dsp/util.js';
import { defaultDrumKeys } from '../../shared/factory-drums.js';

const NK = 24, NV = NK * 2;
const KNEE = 0.7, HEAD = 0.3;
const num = (v, d) => (typeof v === 'number' && v === v ? v : d);
const unit = (v) => (v > 0 ? (v < 1 ? v : 1) : 0);

/**
 * Drum envelope (transient shaper) -> per-hit constants, written into `o`:
 *   A, ca    extra level on the transient (1 + A at the start) and its decay per sample
 *   hold     samples before the tail starts to be shortened
 *   cr       tail decay per sample (1 = the sound's own tail)
 */
export function hitEnv(env, sr, o) {
  const at = unit(num(env && env.attack, 0) / 99), rl = unit(num(env && env.release, 99) / 99), tm = unit(num(env && env.timing, 50) / 99);
  const ts = Math.pow(4, tm * 2 - 1);
  o.A = at * 3;
  o.ca = Math.exp(-1 / (0.012 * ts * sr));
  o.hold = Math.round(0.02 * ts * sr);
  o.cr = rl > 0.985 ? 1 : Math.exp(-1 / (0.012 * ts * Math.pow(1000, rl) * sr));
  return o;
}

/** Overall level of the drum envelope (60 = unity). */
export function envGain(env) { const g = num(env && env.gain, 60) / 60; return g < 0 ? 0 : g * g; }

/** Apply the overall gain (ramped from g0 to g1) and round off peaks above the knee. Returns g1. */
export function finishDrums(outL, outR, n, g0, g1) {
  const dg = (g1 - g0) / n, k = 1 / HEAD;
  let g = g0;
  for (let i = 0; i < n; i++) {
    g += dg;
    let x = outL[i] * g;
    if (x > KNEE) x = KNEE + HEAD * fastTanh((x - KNEE) * k); else if (x < -KNEE) x = -KNEE + HEAD * fastTanh((x + KNEE) * k);
    outL[i] = x;
    x = outR[i] * g;
    if (x > KNEE) x = KNEE + HEAD * fastTanh((x - KNEE) * k); else if (x < -KNEE) x = -KNEE + HEAD * fastTanh((x + KNEE) * k);
    outR[i] = x;
  }
  return g1;
}

export default class DrumSampler {
  constructor(sr) {
    this.sr = sr;
    this.smp = null; this.fallback = null;
    // slot k = the current hit of key k, slot k + 24 = its previous hit fading out
    this.on = new Uint8Array(NV);
    this.pos = new Float64Array(NV); this.rate = new Float64Array(NV);
    this.a = new Int32Array(NV); this.b = new Int32Array(NV);
    this.dir = new Int8Array(NV); this.mode = new Uint8Array(NV); this.stack = new Uint8Array(NV);
    this.kin = new Float32Array(NV); this.kout = new Float32Array(NV);
    this.gl = new Float32Array(NV); this.gr = new Float32Array(NV);
    this.A = new Float32Array(NV); this.ca = new Float32Array(NV); this.ea = new Float32Array(NV);
    this.cr = new Float32Array(NV); this.er = new Float32Array(NV); this.th = new Int32Array(NV);
    this.rel = new Float32Array(NV); this.drel = new Float32Array(NV);
    this.env = { A: 0, ca: 0, hold: 0, cr: 1 };
    this.g = -1; this.active = 0;
    this.lastTune = 0; this.tuneMul = 1;
  }

  _sample(s) {
    this.smp = s || null; this.fallback = null;
    this.on.fill(0); this.active = 0;
  }

  /** Settings of one key: from the patch, else from the kit's own map (24 slices for other samples). */
  _key(key, ctx) {
    const pk = ctx.patch && ctx.patch.keys, K = pk ? pk[key] : null;
    if (K && typeof K === 'object') return K;
    const s = this.smp;
    if (!this.fallback) this.fallback = defaultDrumKeys(s.id, s.length / (s.sr || this.sr));
    return this.fallback[key] || null;
  }

  _move(from, to) {
    this.on[to] = 1;
    this.pos[to] = this.pos[from]; this.rate[to] = this.rate[from];
    this.a[to] = this.a[from]; this.b[to] = this.b[from];
    this.dir[to] = this.dir[from]; this.mode[to] = this.mode[from]; this.stack[to] = this.stack[from];
    this.kin[to] = this.kin[from]; this.kout[to] = this.kout[from];
    this.gl[to] = this.gl[from]; this.gr[to] = this.gr[from];
    this.A[to] = this.A[from]; this.ca[to] = this.ca[from]; this.ea[to] = this.ea[from];
    this.cr[to] = this.cr[from]; this.er[to] = this.er[from]; this.th[to] = this.th[from];
    this.rel[to] = this.rel[from]; this.drel[to] = this.drel[from];
  }

  noteOn(key, vel, p, ctx) {
    const s = ctx.sample;
    if (s !== this.smp) this._sample(s);
    if (!s || !s.L || s.length < 16 || key < 0 || key >= NK) return;
    const K = this._key(key, ctx);
    if (!K) return;
    const sr = this.sr, ssr = s.sr || sr, N = s.length;
    // region in source samples; the engine parameters shift every key's in and out point
    const t0 = num(K.in, 0) + Math.max(0, num(p.in, 0)), t1 = num(K.out, 0) + Math.min(0, num(p.out, 12) - 12);
    let a = Math.round(t0 * ssr), b = Math.round(t1 * ssr);
    b = b > N ? N : b < 16 ? 16 : b;
    a = a < 0 ? 0 : a > b - 16 ? b - 16 : a;
    const len = b - a;

    // choke: the sounding hit of this key moves to the fade slot and dies within a few milliseconds
    if (this.on[key]) {
      const j = key + NK;
      this._move(key, j);
      this.mode[j] = 0;
      const d = 1 / (0.004 * sr);
      if (this.drel[j] < d) this.drel[j] = d;
    } else this.active++;

    const rev = num(K.rev, 0) >= 0.5;
    this.dir[key] = rev ? -1 : 1;
    this.pos[key] = rev ? b - 1 : a;
    this.rate[key] = (Math.pow(2, num(K.tune, 0) / 12) * ssr) / sr;
    this.a[key] = a; this.b[key] = b;
    const m = Math.round(num(K.mode, 0));
    this.mode[key] = m < 0 ? 0 : m > 2 ? 2 : m;
    this.stack[key] = num(K.stack, 0) >= 0.5 ? 1 : 0;

    let fi = (unit(num(K.fadeIn, 0) / 99)) * len, fo = (unit(num(K.fadeOut, 0) / 99)) * len;
    if (fi < 8) fi = 8; if (fo < 48) fo = 48;
    if (fi + fo > len) { const q = len / (fi + fo); fi *= q; fo *= q; }
    this.kin[key] = 1 / fi; this.kout[key] = 1 / fo;

    const v = vel > 1 ? 1 : vel > 0 ? vel : 0;
    let g = (0.2 + 0.8 * v * v) * Math.pow(10, (num(K.gain, 0) + num(p.gain, 0)) / 20);
    if (this.stack[key]) g *= 0.7071;
    let x = (num(K.pan, 0) + num(p.pan, 0)) / 50; x = x < -1 ? -1 : x > 1 ? 1 : x;
    this.gl[key] = g * (x > 0 ? 1 - x : 1); this.gr[key] = g * (x < 0 ? 1 + x : 1);

    const e = hitEnv(ctx.env, sr, this.env);
    this.A[key] = e.A; this.ca[key] = e.ca; this.ea[key] = 1;
    this.cr[key] = e.cr; this.er[key] = 1; this.th[key] = e.hold;
    this.rel[key] = 1; this.drel[key] = 0;
    this.on[key] = 1;
  }

  noteOff(key) {
    if (key < 0 || key >= NK || !this.on[key] || this.mode[key] === 0 || this.drel[key] > 0) return;
    // held and looped keys fade out over their release fade (at least a few milliseconds)
    let n = 1 / (this.kout[key] * (this.rate[key] > 0.01 ? this.rate[key] : 0.01));
    const lo = 0.006 * this.sr, hi = 0.6 * this.sr;
    n = n < lo ? lo : n > hi ? hi : n;
    this.drel[key] = 1 / n;
  }

  process(outL, outR, n, p, ctx) {
    outL.fill(0, 0, n); outR.fill(0, 0, n);
    const s = ctx.sample;
    if (s !== this.smp) this._sample(s);
    const gt = envGain(ctx.env);
    if (this.g < 0) this.g = gt;
    if (!s || this.active <= 0) { this.g = gt; this.active = 0; return; }
    const tune = num(p.tune, 0);
    if (tune !== this.lastTune) { this.lastTune = tune; this.tuneMul = Math.pow(2, tune / 12); }
    let alive = 0;
    for (let v = 0; v < NV; v++) {
      if (!this.on[v]) continue;
      this._voice(v, outL, outR, n, s);
      if (this.on[v]) alive++;
    }
    this.active = alive;
    this.g = finishDrums(outL, outR, n, this.g, gt);
  }

  _voice(v, outL, outR, n, s) {
    const L = s.L, R = s.R || L, mono = R === L, last = s.length - 1;
    const a = this.a[v], b = this.b[v], len = b - a, dir = this.dir[v];
    let inc = this.rate[v] * this.tuneMul;
    if (inc > len * 0.5) inc = len * 0.5;
    inc *= dir;
    const kin = this.kin[v], kout = this.kout[v], gl = this.gl[v], gr = this.gr[v];
    const stack = this.stack[v] === 1, loop = this.mode[v] === 2;
    const A = this.A[v], ca = this.ca[v], cr = this.cr[v], drel = this.drel[v];
    let pos = this.pos[v], ea = this.ea[v], er = this.er[v], th = this.th[v], rel = this.rel[v];
    let alive = true;
    for (let i = 0; i < n; i++) {
      const ip = pos | 0, f = pos - ip;
      // the four frames around the position, clamped at the ends of the buffer
      let im = ip - 1, i0 = ip, i1 = ip + 1, i2 = ip + 2;
      if (!(ip > 0 && ip < last - 1)) {
        i0 = ip < 0 ? 0 : ip > last ? last : ip; im = i0 > 0 ? i0 - 1 : 0; i1 = i0 < last ? i0 + 1 : last; i2 = i1 < last ? i1 + 1 : last;
      }
      // 4-point Hermite interpolation, written out: as a function call per sample it would put its
      // numbers on the heap whenever the call is not inlined
      let x0 = L[i0], hc = (L[i1] - L[im]) * 0.5, hv = x0 - L[i1], hw = hc + hv, ha = hw + hv + (L[i2] - x0) * 0.5;
      const xl = ((ha * f - (hw + ha)) * f + hc) * f + x0;
      let xr = xl;
      if (!mono) {
        x0 = R[i0]; hc = (R[i1] - R[im]) * 0.5; hv = x0 - R[i1]; hw = hc + hv; ha = hw + hv + (R[i2] - x0) * 0.5;
        xr = ((ha * f - (hw + ha)) * f + hc) * f + x0;
      }
      // fades follow the position, so every pass of a loop is clean as well
      const d0 = dir > 0 ? pos - a : b - pos, d1 = dir > 0 ? b - pos : pos - a;
      let e = d0 * kin;
      const e1 = d1 * kout;
      if (e1 < e) e = e1;
      e = e > 1 ? 1 : e < 0 ? 0 : e;
      e *= (1 + A * ea) * er * rel;
      ea *= ca;
      if (th > 0) th--; else er *= cr;
      if (stack) { const m = (xl + xr) * e; outL[i] += m * gl; outR[i] += m * gr; }
      else { outL[i] += xl * e * gl; outR[i] += xr * e * gr; }
      pos += inc;
      if (pos >= b || pos < a) {
        if (loop) pos = a + (pos - a) - len * Math.floor((pos - a) / len);
        else { alive = false; break; }
      }
      if (drel > 0) { rel -= drel; if (rel <= 0) { alive = false; break; } }
    }
    if (er < 1e-4) alive = false;
    this.pos[v] = pos; this.ea[v] = ea < 1e-12 ? 0 : ea; this.er[v] = er; this.th[v] = th; this.rel[v] = rel;
    if (!alive) this.on[v] = 0;
  }
}
