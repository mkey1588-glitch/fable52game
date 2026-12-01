// Small DSP building blocks for the audio worklet. No allocations inside process loops.
// Everything here is plain JS so it can also be imported from Node for offline tests.

export const TAU = Math.PI * 2;

/** Cheap tanh-like saturator, accurate to ~1% for |x| < 3 and hard-limited beyond. */
export function fastTanh(x) {
  if (x < -3) return -1;
  if (x > 3) return 1;
  const x2 = x * x;
  return (x * (27 + x2)) / (27 + 9 * x2);
}

/** PolyBLEP residual for band-limited steps. t = phase 0..1, dt = phase increment per sample. */
export function polyBlep(t, dt) {
  if (t < dt) { t /= dt; return t + t - t * t - 1; }
  if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; }
  return 0;
}

/** 2048-point sine table with linear interpolation. phase in cycles (any real number). */
const SINE_N = 2048;
const SINE = new Float32Array(SINE_N + 1);
for (let i = 0; i <= SINE_N; i++) SINE[i] = Math.sin((i / SINE_N) * TAU);
export function sinT(phase) {
  let p = (phase - Math.floor(phase)) * SINE_N;
  let i = p | 0;
  if (i >= SINE_N) { i = 0; p = 0; }   // a tiny negative phase rounds up to a whole cycle
  return SINE[i] + (SINE[i + 1] - SINE[i]) * (p - i);
}

/** xorshift32 noise source, output -1..1. Deterministic per seed (useful for tests). */
export class Noise {
  constructor(seed = 0x9e3779b9) { this.s = seed | 0 || 1; }
  next() {
    let s = this.s;
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    this.s = s;
    return (s | 0) / 2147483648;
  }
}

/** One-pole low-pass / smoother. */
export class OnePole {
  constructor() { this.z = 0; this.a = 1; }
  setCutoff(hz, sr) { this.a = 1 - Math.exp((-TAU * hz) / sr); return this; }
  setTime(seconds, sr) { this.a = seconds <= 0 ? 1 : 1 - Math.exp(-1 / (seconds * sr)); return this; }
  lp(x) { this.z += this.a * (x - this.z); return this.z; }
  hp(x) { this.z += this.a * (x - this.z); return x - this.z; }
  reset(v = 0) { this.z = v; }
}

/** DC blocker. */
export class DCBlock {
  constructor(r = 0.995) { this.r = r; this.x1 = 0; this.y1 = 0; }
  process(x) { const y = x - this.x1 + this.r * this.y1; this.x1 = x; this.y1 = y; return y; }
}

/**
 * Zero-delay-feedback state variable filter (Zavalishin / Simper).
 * Call set() at control rate, then lp/bp/hp/notch per sample (each call advances the state:
 * use tick() + read the taps when more than one output is needed).
 * In a large sample loop prefer lpBlock(), or keep the state in locals: a call that is not inlined
 * puts its number argument and result on the heap.
 */
export class SVF {
  constructor() { this.ic1 = 0; this.ic2 = 0; this.g = 0.1; this.k = 1; this.a1 = 0; this.a2 = 0; this.a3 = 0; this.lpv = 0; this.bpv = 0; this.hpv = 0; this.set(1000, 0.707, 44100); }
  /** q: 0.5 (no resonance) .. ~20 (self-oscillation territory) */
  set(hz, q, sr) {
    const f = hz < 10 ? 10 : hz > sr * 0.45 ? sr * 0.45 : hz;
    this.g = Math.tan((Math.PI * f) / sr);
    this.k = 1 / (q < 0.3 ? 0.3 : q);
    this.a1 = 1 / (1 + this.g * (this.g + this.k));
    this.a2 = this.g * this.a1;
    this.a3 = this.g * this.a2;
  }
  tick(x) {
    const v3 = x - this.ic2;
    const v1 = this.a1 * this.ic1 + this.a2 * v3;
    const v2 = this.ic2 + this.a2 * this.ic1 + this.a3 * v3;
    this.ic1 = 2 * v1 - this.ic1;
    this.ic2 = 2 * v2 - this.ic2;
    this.lpv = v2; this.bpv = v1; this.hpv = x - this.k * v1 - v2;
  }
  lp(x) { this.tick(x); return this.lpv; }
  bp(x) { this.tick(x); return this.bpv; }
  hp(x) { this.tick(x); return this.hpv; }
  notch(x) { this.tick(x); return this.lpv + this.hpv; }
  /** Low-pass n samples of x in place. */
  lpBlock(x, n) {
    const a1 = this.a1, a2 = this.a2, a3 = this.a3;
    let ic1 = this.ic1, ic2 = this.ic2;
    for (let i = 0; i < n; i++) {
      const v3 = x[i] - ic2, v1 = a1 * ic1 + a2 * v3, v2 = ic2 + a2 * ic1 + a3 * v3;
      ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2;
      x[i] = v2;
    }
    if (ic1 < 1e-15 && ic1 > -1e-15) ic1 = 0;
    if (ic2 < 1e-15 && ic2 > -1e-15) ic2 = 0;
    this.ic1 = ic1; this.ic2 = ic2;
  }
  reset() { this.ic1 = 0; this.ic2 = 0; }
  /** Call once per block: a state that has rung down to nothing rests at 0 instead of sinking into denormals. */
  flush() {
    if (this.ic1 < 1e-15 && this.ic1 > -1e-15) this.ic1 = 0;
    if (this.ic2 < 1e-15 && this.ic2 > -1e-15) this.ic2 = 0;
  }
}

/** RBJ biquad (transposed direct form II). Types: lowpass, highpass, bandpass, peak, lowshelf, highshelf, notch, allpass. */
export class Biquad {
  constructor() { this.b0 = 1; this.b1 = 0; this.b2 = 0; this.a1 = 0; this.a2 = 0; this.z1 = 0; this.z2 = 0; }
  set(type, hz, q, gainDb, sr) {
    const w = (TAU * Math.min(Math.max(hz, 10), sr * 0.49)) / sr, cs = Math.cos(w), sn = Math.sin(w);
    const A = Math.pow(10, (gainDb || 0) / 40), alpha = sn / (2 * Math.max(q, 0.05));
    let b0, b1, b2, a0, a1, a2;
    switch (type) {
      case 'highpass': b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = (1 + cs) / 2; a0 = 1 + alpha; a1 = -2 * cs; a2 = 1 - alpha; break;
      case 'bandpass': b0 = alpha; b1 = 0; b2 = -alpha; a0 = 1 + alpha; a1 = -2 * cs; a2 = 1 - alpha; break;
      case 'notch': b0 = 1; b1 = -2 * cs; b2 = 1; a0 = 1 + alpha; a1 = -2 * cs; a2 = 1 - alpha; break;
      case 'allpass': b0 = 1 - alpha; b1 = -2 * cs; b2 = 1 + alpha; a0 = 1 + alpha; a1 = -2 * cs; a2 = 1 - alpha; break;
      case 'peak': b0 = 1 + alpha * A; b1 = -2 * cs; b2 = 1 - alpha * A; a0 = 1 + alpha / A; a1 = -2 * cs; a2 = 1 - alpha / A; break;
      case 'lowshelf': {
        const s = 2 * Math.sqrt(A) * alpha;
        b0 = A * (A + 1 - (A - 1) * cs + s); b1 = 2 * A * (A - 1 - (A + 1) * cs); b2 = A * (A + 1 - (A - 1) * cs - s);
        a0 = A + 1 + (A - 1) * cs + s; a1 = -2 * (A - 1 + (A + 1) * cs); a2 = A + 1 + (A - 1) * cs - s; break;
      }
      case 'highshelf': {
        const s = 2 * Math.sqrt(A) * alpha;
        b0 = A * (A + 1 + (A - 1) * cs + s); b1 = -2 * A * (A - 1 + (A + 1) * cs); b2 = A * (A + 1 + (A - 1) * cs - s);
        a0 = A + 1 - (A - 1) * cs + s; a1 = 2 * (A - 1 - (A + 1) * cs); a2 = A + 1 - (A - 1) * cs - s; break;
      }
      default: b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = (1 - cs) / 2; a0 = 1 + alpha; a1 = -2 * cs; a2 = 1 - alpha;
    }
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0;
    return this;
  }
  process(x) {
    const y = this.b0 * x + this.z1;
    this.z1 = this.b1 * x - this.a1 * y + this.z2;
    this.z2 = this.b2 * x - this.a2 * y;
    return y;
  }
  /** Filter n samples of x in place. */
  block(x, n) {
    const b0 = this.b0, b1 = this.b1, b2 = this.b2, a1 = this.a1, a2 = this.a2;
    let z1 = this.z1, z2 = this.z2;
    for (let i = 0; i < n; i++) {
      const v = x[i], y = b0 * v + z1;
      z1 = b1 * v - a1 * y + z2;
      z2 = b2 * v - a2 * y;
      x[i] = y;
    }
    this.z1 = z1; this.z2 = z2;
  }
  reset() { this.z1 = 0; this.z2 = 0; }
}

/** Fractional delay line (power-of-two ring buffer, linear interpolation). */
export class Delay {
  constructor(maxSamples) {
    let n = 2; while (n < maxSamples + 4) n <<= 1;
    this.buf = new Float32Array(n); this.mask = n - 1; this.w = 0;
  }
  write(x) { this.buf[this.w] = x; this.w = (this.w + 1) & this.mask; }
  /** Read `d` samples behind the write head (d >= 1, may be fractional). */
  read(d) {
    const p = this.w - d, i = Math.floor(p), f = p - i;
    const a = this.buf[i & this.mask], b = this.buf[(i + 1) & this.mask];
    return a + (b - a) * f;
  }
  readInt(d) { return this.buf[(this.w - d) & this.mask]; }
  clear() { this.buf.fill(0); }
}

/** Schroeder all-pass on an integer delay. */
export class Allpass {
  constructor(samples, g = 0.5) { this.d = new Delay(samples + 1); this.n = samples; this.g = g; }
  process(x) {
    const z = this.d.readInt(this.n);
    const y = -this.g * x + z;
    this.d.write(x + this.g * y);
    return y;
  }
}

/** 4-point, 3rd-order Hermite interpolation. */
export function hermite(xm1, x0, x1, x2, f) {
  const c = (x1 - xm1) * 0.5, v = x0 - x1, w = c + v, a = w + v + (x2 - x0) * 0.5, b = w + a;
  return ((a * f - b) * f + c) * f + x0;
}

/** Linear parameter smoother for per-block updates: call target(v) once per block, next() per sample. */
export class Smooth {
  constructor(v = 0) { this.v = v; this.inc = 0; this.n = 0; }
  target(v, n) { this.inc = (v - this.v) / n; this.n = n; }
  next() { if (this.n > 0) { this.v += this.inc; this.n--; } return this.v; }
  set(v) { this.v = v; this.n = 0; }
}

export const dbToGain = (db) => Math.pow(10, db / 20);
export const semitones = (st) => Math.pow(2, st / 12);
