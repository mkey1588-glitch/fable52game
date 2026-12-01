// Synthesized factory drum kits. Every sound is built from oscillators, noise and filters.
// FACTORY_DRUMS[key](sr) renders one kit as a single stereo buffer with 24 sounds laid end to end:
//   { L: Float32Array, R: Float32Array, keys }
// FACTORY_DRUM_KEYS[key] is the kit's key map (no audio needed): 24 entries
//   { name, in, out, tune, mode, rev, pan, fadeIn, fadeOut, gain, stack }   in / out in seconds
// Referenced from patches as sampleId 'factory:<key>'.

const TAU = Math.PI * 2;
const f32 = (n) => new Float32Array(Math.max(1, n | 0));

/** Deterministic noise source, -1..1. */
function makeRng(seed) {
  let s = (Math.imul(seed | 0, 2654435761) >>> 0) || 0x9e3779b9;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 2147483648 - 1; };
}

// ───────────── building blocks (offline, whole buffers) ─────────────

function white(n, rnd) { const b = f32(n); for (let i = 0; i < n; i++) b[i] = rnd(); return b; }

/** State variable filter in place. With tau > 0 the cutoff glides from hz to hzEnd (time constant tau seconds). */
function filt(b, sr, type, hz, q = 0.707, hzEnd = 0, tau = 0) {
  const n = b.length, k = 1 / q, top = sr * 0.45;
  const c = tau > 0 ? Math.exp(-32 / (tau * sr)) : 1;
  let s1 = 0, s2 = 0, a1 = 0, a2 = 0, a3 = 0, e = 1;
  for (let i = 0; i < n; i++) {
    if ((i & 31) === 0) {
      const f = tau > 0 ? hzEnd + (hz - hzEnd) * e : hz;
      const g = Math.tan((Math.PI * Math.min(Math.max(f, 10), top)) / sr);
      a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; e *= c;
    }
    const x = b[i], v3 = x - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3;
    s1 = 2 * v1 - s1; s2 = 2 * v2 - s2;
    b[i] = type === 'lp' ? v2 : type === 'bp' ? v1 : x - k * v1 - v2;
  }
  return b;
}

/** Linear attack, optional hold, exponential decay. */
function amp(b, sr, tau, att = 0.0005, hold = 0) {
  const n = b.length, na = Math.max(1, att * sr), nh = na + hold * sr, c = Math.exp(-1 / (tau * sr));
  let e = 1;
  for (let i = 0; i < n; i++) { if (i > nh) e *= c; b[i] *= (i < na ? i / na : 1) * e; }
  return b;
}

/** Two decays summed: a fast "snap" on top of the main tail. */
function amp2(b, sr, tau1, g1, tau2, g2, att = 0.0004) {
  const n = b.length, na = Math.max(1, att * sr), c1 = Math.exp(-1 / (tau1 * sr)), c2 = Math.exp(-1 / (tau2 * sr)), norm = 1 / (g1 + g2);
  let e1 = g1, e2 = g2;
  for (let i = 0; i < n; i++) { b[i] *= (i < na ? i / na : 1) * (e1 + e2) * norm; e1 *= c1; e2 *= c2; }
  return b;
}

/** Sine whose pitch falls from f * (1 + depth + depth2) to f. */
function tone(n, sr, f, o = {}) {
  const { depth = 0, tp = 0.03, depth2 = 0, tp2 = 0.1, ph = 0 } = o;
  const b = f32(n), c1 = Math.exp(-1 / (tp * sr)), c2 = Math.exp(-1 / (tp2 * sr)), w = (TAU * f) / sr;
  let p = ph, e1 = depth, e2 = depth2;
  for (let i = 0; i < n; i++) { b[i] = Math.sin(p); p += w * (1 + e1 + e2); e1 *= c1; e2 *= c2; }
  return b;
}

/** Sum of decaying sine partials. parts: [freq, amp, tau, phase]. */
function modal(n, sr, parts) {
  const b = f32(n);
  for (const [f, a, tau, ph = 0] of parts) {
    if (f >= sr * 0.47) continue;
    const w = (TAU * f) / sr, r = Math.exp(-1 / (tau * sr)), c = Math.cos(w) * r, s = Math.sin(w) * r;
    let x = Math.cos(ph) * a, y = Math.sin(ph) * a;
    const m = Math.min(n, Math.ceil(tau * sr * 10));
    for (let i = 0; i < m; i++) { b[i] += y; const t = x * c - y * s; y = x * s + y * c; x = t; }
  }
  return b;
}

/** Sum of square waves (the raw material of metallic hats and bells). */
function squares(n, sr, freqs, rnd) {
  const b = f32(n), g = 1 / freqs.length;
  for (const f of freqs) {
    let ph = rnd ? (rnd() + 1) / 2 : 0;
    const inc = f / sr;
    for (let i = 0; i < n; i++) { b[i] += ph < 0.5 ? g : -g; ph += inc; if (ph >= 1) ph -= 1; }
  }
  return b;
}

/** Band-limited sawtooth, or a pulse of width pw when pw > 0. */
function saw(n, sr, f, ph = 0.5, pw = 0) {
  const b = f32(n), dt = f / sr;
  const blep = (t) => (t < dt ? (t / dt) * (2 - t / dt) - 1 : t > 1 - dt ? ((t - 1) / dt) * ((t - 1) / dt + 2) + 1 : 0);
  for (let i = 0; i < n; i++) {
    let v = 2 * ph - 1 - blep(ph);
    if (pw > 0) { let p2 = ph + pw; if (p2 >= 1) p2 -= 1; v -= 2 * p2 - 1 - blep(p2); }
    b[i] = v; ph += dt; if (ph >= 1) ph -= 1;
  }
  return b;
}

function add(dst, src, g = 1, at = 0) {
  const n = Math.min(src.length, dst.length - at);
  for (let i = 0; i < n; i++) dst[at + i] += src[i] * g;
  return dst;
}

function drive(b, d) {
  if (!(d > 0)) return b;
  const k = 1 / Math.tanh(d);
  for (let i = 0; i < b.length; i++) b[i] = Math.tanh(b[i] * d) * k;
  return b;
}

function peakOf(a, b) {
  let p = 0;
  for (let i = 0; i < a.length; i++) { const x = Math.abs(a[i]), y = b ? Math.abs(b[i]) : 0; if (x > p) p = x; if (y > p) p = y; }
  return p;
}

// ───────────── kit colours ─────────────

/** Short early reflections: puts a sound in a small room. */
function room(b, sr, rnd, amt = 0.22, size = 0.045) {
  const n = b.length, wet = filt(Float32Array.from(b), sr, 'lp', 4200, 0.7), out = Float32Array.from(b);
  for (let k = 0; k < 14; k++) {
    const t = 0.004 + (rnd() + 1) * 0.5 * size, d = Math.floor(t * sr), g = amt * (rnd() > 0 ? 1 : -1) * Math.exp(-t / (size * 0.7));
    for (let i = d; i < n; i++) out[i] += wet[i - d] * g;
  }
  return out;
}

/** Worn sampler: tape wow, saturation, low sample rate and bit depth, dull top, hiss and dust. */
function dust(b, sr, rnd, o = {}) {
  const { rate = 13500, bits = 10, lp = 6200, wow = 1 } = o;
  const n = b.length, src = Float32Array.from(b);
  const D = 0.0009 * sr * wow, w = (TAU * 1.3) / sr, p0 = rnd() * 3;
  for (let i = 0; i < n; i++) {
    const d = D * (1 + Math.sin(p0 + w * i)), p = i - d, i0 = Math.floor(p), fr = p - i0;
    b[i] = i0 < 0 ? 0 : src[i0] * (1 - fr) + (i0 + 1 < n ? src[i0 + 1] : 0) * fr;
  }
  drive(b, 1.7);
  const step = sr / rate, q = Math.pow(2, bits - 1);
  let acc = step, held = 0;
  for (let i = 0; i < n; i++) { acc += 1; if (acc >= step) { acc -= step; held = Math.round(b[i] * q) / q; } b[i] = held; }
  filt(b, sr, 'lp', lp, 0.8); filt(b, sr, 'hp', 40, 0.7);
  const hiss = filt(white(n, rnd), sr, 'lp', 5000, 0.7), pc = 28 / sr;
  for (let i = 0; i < n; i++) {
    b[i] += hiss[i] * 0.007;
    if (Math.abs(rnd()) < pc) b[i] += rnd() * 0.05;
  }
  return b;
}

// ───────────── sounds: each builder returns (sr, n, rnd) => Float32Array ─────────────

const kick = (o = {}) => (sr, n, rnd) => {
  const { f = 50, depth = 4, tp = 0.025, depth2 = 0.6, tp2 = 0.09, dec = 0.16, hold = 0.03, drv = 1.6,
    click = 0.5, clickLp = 8000, clickHp = 1500, clickDec = 0.002, shell = null } = o;
  const b = tone(n, sr, f, { depth, tp, depth2, tp2 });
  amp(b, sr, dec, 0.0008, hold);
  if (shell) add(b, modal(n, sr, shell));
  drive(b, drv);
  if (click > 0) {
    const c = white(Math.min(n, (sr * 0.04) | 0), rnd);
    filt(c, sr, 'lp', clickLp, 0.7); filt(c, sr, 'hp', clickHp, 0.7); amp(c, sr, clickDec, 0.0002);
    add(b, c, click);
  }
  return b;
};

const snare = (o = {}) => (sr, n, rnd) => {
  const { f = 185, depth = 0.45, bodyDec = 0.08, body = 0.9, noise = 0.9, noiseDec = 0.12, hp = 1400, lp = 9500, res = 4000, snap = 0.6 } = o;
  const b = tone(n, sr, f, { depth, tp: 0.012 }); amp(b, sr, bodyDec);
  const b2 = tone(n, sr, f * 1.593, { depth: depth * 0.5, tp: 0.01 }); amp(b2, sr, bodyDec * 0.55);
  const w = filt(filt(white(n, rnd), sr, 'hp', hp, 0.8), sr, 'lp', lp, 0.7);
  const wr = filt(Float32Array.from(w), sr, 'bp', res, 1.4);
  for (let i = 0; i < n; i++) w[i] += wr[i] * 0.8;
  amp2(w, sr, 0.009, snap, noiseDec, 1);
  for (let i = 0; i < n; i++) b[i] = (b[i] + 0.4 * b2[i]) * body + w[i] * noise * 1.5;
  return b;
};

/** Struck object: a few decaying partials plus a click. modes: [freq, amp, tau]. */
const mode = (o = {}) => (sr, n, rnd) => {
  const { modes, click = 0.3, clickHp = 2500, clickDec = 0.0015, spread = 0 } = o;
  const b = modal(n, sr, modes.map(([fr, a, tau]) => [fr * (1 + spread * rnd()), a, tau, 0]));
  if (click > 0) {
    const c = white(Math.min(n, (sr * 0.012) | 0), rnd);
    filt(c, sr, 'hp', clickHp, 0.7); amp(c, sr, clickDec, 0.0001);
    add(b, c, click);
  }
  return b;
};
const bar = (f, dec) => [[f, 1, dec], [f * 2.756, 0.45, dec * 0.45], [f * 5.404, 0.22, dec * 0.22], [f * 8.933, 0.1, dec * 0.12]];
const bellModes = (f, dec) => [[f * 0.5, 0.3, dec * 1.3], [f, 1, dec], [f * 1.183, 0.45, dec * 0.8], [f * 1.506, 0.5, dec * 0.7], [f * 2, 0.6, dec * 0.6],
  [f * 2.514, 0.3, dec * 0.45], [f * 2.662, 0.25, dec * 0.4], [f * 3.011, 0.3, dec * 0.35], [f * 4.166, 0.2, dec * 0.25], [f * 5.433, 0.12, dec * 0.18]];

const clap = (o = {}) => (sr, n, rnd) => {
  const { bp = 1150, q = 1.6, bp2 = 2600, tail = 0.085, bursts = 3, gap = 0.0105 } = o;
  const w = white(n, rnd), b = filt(Float32Array.from(w), sr, 'bp', bp, q), b2 = filt(w, sr, 'bp', bp2, 1.1);
  const starts = [];
  for (let k = 0; k <= bursts; k++) starts.push(Math.floor((k * gap * (1 + 0.12 * rnd())) * sr));
  let k = 0;
  for (let i = 0; i < n; i++) {
    while (k < bursts && i >= starts[k + 1]) k++;
    const last = k === bursts, t = (i - starts[k]) / sr;
    const e = last ? Math.exp(-t / tail) : (0.7 + 0.1 * k) * Math.exp(-t / 0.0042);
    b[i] = (b[i] + 0.55 * b2[i]) * e;
  }
  return filt(b, sr, 'hp', 420, 0.7);
};

const HAT = [205.3, 304.4, 369.6, 522.7, 540, 800];
const hat = (o = {}) => (sr, n, rnd) => {
  const { scale = 1, dec = 0.03, snap = 0.5, hp = 5600, bp = 8200, noise = 0.35, att = 0.0003, lp = 13000 } = o;
  const b = squares(n, sr, HAT.map((f) => f * scale), rnd);
  const m = filt(Float32Array.from(b), sr, 'bp', bp, 1.6), w = white(n, rnd);
  for (let i = 0; i < n; i++) b[i] = b[i] * 0.5 + m[i] * 1.2 + w[i] * noise;
  filt(b, sr, 'hp', hp, 0.9); filt(b, sr, 'hp', hp * 0.7, 0.7);
  if (lp) filt(b, sr, 'lp', lp, 0.6);
  return amp2(b, sr, 0.004, snap, dec, 1, att);
};

const tom = (o = {}) => (sr, n, rnd) => {
  const { f = 110, depth = 0.7, tp = 0.035, dec = 0.18, stick = 0.3, skin = 0.25, drv = 1.2 } = o;
  const b = tone(n, sr, f, { depth, tp }); amp(b, sr, dec, 0.001, 0.012);
  const b2 = tone(n, sr, f * 1.52, { depth: depth * 0.6, tp: tp * 0.7 }); amp(b2, sr, dec * 0.45, 0.001);
  const c = white(Math.min(n, (sr * 0.05) | 0), rnd);
  filt(c, sr, 'lp', 3500, 0.7); filt(c, sr, 'hp', 300, 0.7); amp(c, sr, 0.006, 0.0003);
  add(b, b2, skin); add(b, c, stick * 1.5);
  return drive(b, drv);
};

const cymbal = (o = {}) => (sr, n, rnd) => {
  const { seed = 11, parts = 36, lo = 340, hi = 12500, dec = 0.6, tilt = 0.5, noise = 0.5, noiseDec = 0.25, hp = 2500, att = 0.002,
    metal = 0.5, bell = 0, bellF = 560, stick = 0 } = o;
  const pr = makeRng(seed), list = [];
  for (let i = 0; i < parts; i++) {
    const f = lo * Math.pow(hi / lo, (i + 0.5 + 0.45 * pr()) / parts);
    list.push([f, (0.55 + 0.45 * pr()) * Math.pow(f / lo, 0.3), dec * Math.pow(lo / f, tilt) * (1 + 0.3 * pr()), rnd() * Math.PI]);
  }
  const b = modal(n, sr, list), scale = 1 / Math.sqrt(parts);
  for (let i = 0; i < n; i++) b[i] *= scale;
  if (metal > 0) {
    const m = squares(n, sr, HAT.map((f) => f * 1.47 * (1 + 0.01 * pr())), rnd);
    filt(m, sr, 'hp', hp * 1.2, 0.8); amp(m, sr, dec * 0.45, att);
    add(b, m, metal * 1.6);
  }
  if (noise > 0) {
    const w = filt(white(n, rnd), sr, 'hp', hp * 1.5, 0.8);
    amp(w, sr, noiseDec, att * 2);
    add(b, w, noise * 0.5);
  }
  filt(b, sr, 'hp', hp * 0.2, 0.7);
  const na = att * sr;
  for (let i = 0; i < na && i < n; i++) b[i] *= i / na;
  if (bell > 0) add(b, modal(n, sr, [[bellF, 1, dec * 0.9], [bellF * 1.48, 0.7, dec * 0.7], [bellF * 2.07, 0.5, dec * 0.5], [bellF * 2.91, 0.3, dec * 0.35]]), bell * 0.35);
  if (stick > 0) { const c = white(Math.min(n, (sr * 0.01) | 0), rnd); filt(c, sr, 'bp', 5200, 1); amp(c, sr, 0.002, 0.0001); add(b, c, stick); }
  return b;
};

const cowbell = (o = {}) => (sr, n) => {
  const { scale = 1, dec = 0.085 } = o;
  const b = squares(n, sr, [540 * scale, 800 * scale]);
  const m = filt(Float32Array.from(b), sr, 'bp', 1340 * scale, 2.2);
  for (let i = 0; i < n; i++) b[i] = b[i] * 0.3 + m[i];
  filt(b, sr, 'hp', 320 * scale, 0.7);
  return amp2(b, sr, 0.012, 1.1, dec, 0.9, 0.0004);
};

const shaker = (o = {}) => (sr, n, rnd) => {
  const { hp = 4800, lp = 11000, att = 0.018, dec = 0.04, grain = 0.4 } = o;
  const b = filt(filt(white(n, rnd), sr, 'hp', hp, 0.9), sr, 'lp', lp, 0.7);
  const na = att * sr, c = Math.exp(-1 / (dec * sr));
  let e = 1;
  for (let i = 0; i < n; i++) { const g = i < na ? Math.pow(i / na, 1.6) : (e *= c); b[i] *= g * (1 - grain + grain * Math.abs(rnd())); }
  return b;
};

const tamb = (o = {}) => (sr, n, rnd) => {
  const { seed = 5, dec = 0.1, hp = 6000, jingle = 0.6 } = o;
  const pr = makeRng(seed), list = [];
  for (let i = 0; i < 10; i++) list.push([5600 + 640 * i + 260 * pr(), 0.5 + 0.3 * pr(), dec * (1 + 0.4 * pr()), rnd() * 3]);
  const b = modal(n, sr, list);
  const w = filt(white(n, rnd), sr, 'hp', hp, 0.8); amp2(w, sr, 0.006, 0.8, dec * 0.7, 1, 0.001);
  for (let i = 0; i < n; i++) b[i] = b[i] * jingle * 0.3 + w[i] * 0.7;
  return b;
};

const conga = (o = {}) => (sr, n, rnd) => {
  const { f = 240, dec = 0.13, slap = 0.4, depth = 0.1 } = o;
  const b = tone(n, sr, f, { depth, tp: 0.02 }); amp(b, sr, dec, 0.0008);
  add(b, modal(n, sr, [[f * 1.56, 0.3, dec * 0.4], [f * 2.3, 0.15, dec * 0.25]]));
  const c = white(Math.min(n, (sr * 0.03) | 0), rnd);
  filt(c, sr, 'bp', 2800, 1.2); amp(c, sr, 0.004, 0.0002);
  return add(b, c, slap * 2);
};

/** Two-operator FM voice with decaying modulation, an optional second modulator and pitch drop. */
const fm = (o = {}) => (sr, n, rnd) => {
  const { f = 440, ratio = 3.5, index = 2, itau = 0.1, dec = 0.25, att = 0.001, hold = 0, ratio2 = 0, index2 = 0, itau2 = 0.02,
    depth = 0, tp = 0.03, spread = 0 } = o;
  const b = f32(n), w = (TAU * f * (1 + spread * rnd())) / sr;
  const ci = Math.exp(-1 / (itau * sr)), ci2 = Math.exp(-1 / (itau2 * sr)), cp = Math.exp(-1 / (tp * sr));
  let p = 0, m1 = 0, m2 = 0, i1 = index, i2 = index2, pe = depth;
  for (let i = 0; i < n; i++) {
    b[i] = Math.sin(p + i1 * Math.sin(m1) + i2 * Math.sin(m2));
    const k = w * (1 + pe);
    p += k; m1 += k * ratio; m2 += k * ratio2; i1 *= ci; i2 *= ci2; pe *= cp;
  }
  return amp(b, sr, dec, att, hold);
};
const epiano = (f, dec = 0.3) => fm({ f, ratio: 1, index: 1.1, itau: dec * 0.8, ratio2: 14, index2: 0.5, itau2: 0.025, dec, att: 0.0015, hold: 0.02, spread: 0.0015 });

const bass = (o = {}) => (sr, n) => {
  const { f = 87.31, dec = 0.2, hold = 0.04, cut = 2600, cutEnd = 170, ctau = 0.06, q = 2, drv = 1.6, sub = 0.5, pw = 0 } = o;
  const b = saw(n, sr, f, 0.5, pw);
  filt(b, sr, 'lp', cut, q, cutEnd, ctau);
  if (sub) add(b, tone(n, sr, f), sub);
  amp(b, sr, dec, 0.002, hold);
  return drive(b, drv);
};

const stab = (o = {}) => (sr, n, rnd) => {
  const { notes = [174.61, 207.65, 261.63, 311.13], dec = 0.22, cut = 5200, cutEnd = 450, ctau = 0.09, q = 1.4, detune = 0.004, pw = 0 } = o;
  const b = f32(n), g = 1 / (notes.length * 2);
  for (const f of notes) for (const d of [-1, 1]) add(b, saw(n, sr, f * (1 + d * detune * (0.7 + 0.3 * rnd())), (rnd() + 1) / 2, pw), g);
  filt(b, sr, 'lp', cut, q, cutEnd, ctau);
  return amp(b, sr, dec, 0.002, 0.03);
};

/** Plucked string (noise burst circulating in a damped delay line). */
const pluck = (o = {}) => (sr, n, rnd) => {
  const { f = 261.63, damp = 0.4, fb = 0.996, bright = 4000 } = o;
  const len = sr / f, N = Math.ceil(len) + 2, d = filt(white(N, rnd), sr, 'lp', bright, 0.7), b = f32(n);
  let w = 0, prev = 0;
  for (let i = 0; i < n; i++) {
    const rp = w - len + N, i0 = Math.floor(rp), fr = rp - i0;
    const y = d[i0 % N] * (1 - fr) + d[(i0 + 1) % N] * fr;
    prev = y * (1 - damp) + prev * damp;
    d[w] = prev * fb; b[i] = y;
    w = (w + 1) % N;
  }
  const na = Math.min(n, (0.0015 * sr) | 0);
  for (let i = 0; i < na; i++) b[i] *= i / na;
  return b;
};

const zap = (o = {}) => (sr, n) => {
  const { f = 62, depth = 85, tp = 0.028, dec = 0.11, drv = 1.5 } = o;
  return drive(amp(tone(n, sr, f, { depth, tp }), sr, dec, 0.001, 0.03), drv);
};

/** Record surface: dust pops over rumble. */
const crackle = (o = {}) => (sr, n, rnd) => {
  const { rate = 70, rumble = 0.4 } = o;
  const b = f32(n), pc = rate / sr;
  for (let i = 0; i < n; i++) if (Math.abs(rnd()) < pc) b[i] = rnd() * (0.3 + 0.7 * Math.abs(rnd()));
  filt(b, sr, 'bp', 2400, 0.6);
  const w = filt(white(n, rnd), sr, 'lp', 260, 0.7), h = filt(white(n, rnd), sr, 'hp', 3000, 0.7);
  for (let i = 0; i < n; i++) b[i] = b[i] * 6 + w[i] * rumble + h[i] * 0.03;
  const nf = Math.min(n >> 2, (sr * 0.02) | 0);
  for (let i = 0; i < nf; i++) { b[i] *= i / nf; b[n - 1 - i] *= i / nf; }
  return b;
};

/** Chord that slows to a halt like a stopped tape. */
const tapestop = (o = {}) => (sr, n, rnd) => {
  const { notes = [174.61, 261.63, 349.23], curve = 1.6 } = o;
  const b = f32(n), ph = notes.map(() => (rnd() + 1) / 2);
  for (let i = 0; i < n; i++) {
    const m = Math.pow(1 - i / n, curve);
    let v = 0;
    for (let k = 0; k < notes.length; k++) { ph[k] += (notes[k] * m) / sr; if (ph[k] >= 1) ph[k] -= 1; v += 2 * ph[k] - 1; }
    b[i] = (v / notes.length) * (0.3 + 0.7 * m);
  }
  return filt(b, sr, 'lp', 3600, 0.8);
};

const layer = (...parts) => (sr, n, rnd) => {
  const b = f32(n);
  for (const [fn, g = 1, delay = 0] of parts) add(b, fn(sr, n, rnd), g, Math.round(delay * sr));
  return b;
};
const chord = (notes, mk, strum = 0) => (sr, n, rnd) => {
  const b = f32(n), g = 1 / Math.sqrt(notes.length);
  notes.forEach((f, k) => add(b, mk(f)(sr, n, rnd), g, Math.round(k * strum * sr)));
  return b;
};
const noiseHit = (hp, dec, lp = 12000) => (sr, n, rnd) => amp(filt(filt(white(n, rnd), sr, 'hp', hp, 0.8), sr, 'lp', lp, 0.7), sr, dec, 0.0005);
const sine = (f, depth, tp, dec, att = 0.0005, hold = 0, drv = 0) => (sr, n) => drive(amp(tone(n, sr, f, { depth, tp }), sr, dec, att, hold), drv);

// ───────────── kits ─────────────
// One row per key, lowest F first: [name, seconds, builder, level, pan (-50..50), stereo width 0..1]
// The key order is the same in every kit.

const KITS = {
  punch: {
    name: 'PUNCH',
    sounds: [
      ['KICK', 0.5, kick({ f: 49, depth: 5.5, tp: 0.019, depth2: 0.8, tp2: 0.07, dec: 0.13, hold: 0.035, click: 0.5, drv: 2.4 }), 0.88, 0, 0],
      ['KICK LONG', 0.7, kick({ f: 44, depth: 2.6, tp: 0.014, depth2: 0.35, tp2: 0.12, dec: 0.19, hold: 0.07, click: 0.18, drv: 1.3 }), 0.85, 0, 0],
      ['SNARE', 0.38, snare({ f: 188, depth: 0.5, bodyDec: 0.07, noise: 0.9, noiseDec: 0.1, hp: 1500, res: 4200, snap: 0.7 }), 0.8, 0, 0.4],
      ['SNARE TIGHT', 0.34, snare({ f: 232, depth: 0.3, bodyDec: 0.045, body: 0.7, noise: 1.1, noiseDec: 0.07, hp: 2200, res: 5600, snap: 1 }), 0.78, 0, 0.4],
      ['RIM', 0.14, mode({ modes: [[470, 0.5, 0.02], [1130, 0.4, 0.012], [1790, 1, 0.022], [2840, 0.3, 0.008]], click: 0.6 }), 0.62, -8, 0.2],
      ['CLAP', 0.44, clap(), 0.72, 6, 0.9],
      ['TOM LOW', 0.55, tom({ f: 82, depth: 0.8, dec: 0.17 }), 0.78, -20, 0.15],
      ['HAT CLOSED', 0.11, hat({ dec: 0.022, snap: 0.6 }), 0.46, -12, 0.5],
      ['TOM MID', 0.5, tom({ f: 118, dec: 0.15 }), 0.76, 4, 0.15],
      ['HAT HALF', 0.16, hat({ dec: 0.05, scale: 0.93, snap: 0.3, hp: 6500 }), 0.44, -12, 0.5],
      ['TOM HIGH', 0.44, tom({ f: 162, depth: 0.6, dec: 0.13 }), 0.74, 22, 0.15],
      ['HAT OPEN', 0.6, hat({ dec: 0.2, snap: 0.25, noise: 0.3 }), 0.46, -14, 0.6],
      ['CRASH', 1.4, cymbal({ seed: 3, dec: 0.75, noise: 0.7, noiseDec: 0.3, hp: 2600 }), 0.6, 18, 1],
      ['RIDE', 1.0, cymbal({ seed: 9, dec: 0.6, lo: 420, parts: 30, noise: 0.25, metal: 0.3, bell: 0.5, bellF: 590, stick: 0.5, hp: 1800 }), 0.5, -22, 0.9],
      ['COWBELL', 0.3, cowbell(), 0.52, 14, 0],
      ['SHAKER', 0.22, shaker(), 0.4, -26, 0.7],
      ['CLAVE', 0.14, mode({ modes: [[2480, 1, 0.024], [4985, 0.18, 0.01]], click: 0.25 }), 0.52, 26, 0],
      ['CONGA LOW', 0.34, conga({ f: 196, dec: 0.13 }), 0.66, -16, 0.1],
      ['CONGA HIGH', 0.28, conga({ f: 294, dec: 0.1, slap: 0.6 }), 0.64, 16, 0.1],
      ['ZAP', 0.38, zap(), 0.55, 0, 0],
      ['BASS', 0.55, bass({ f: 87.31 }), 0.78, 0, 0],
      ['STAB', 0.6, stab(), 0.6, 0, 0.9],
      ['PLUCK', 0.65, bass({ f: 349.23, cut: 6500, cutEnd: 700, ctau: 0.035, dec: 0.15, hold: 0.01, sub: 0, drv: 1.1, pw: 0.3 }), 0.58, 0, 0],
      ['BELL', 0.6, fm({ f: 698.46, ratio: 3.5, index: 2.2, itau: 0.1, dec: 0.17, spread: 0.002 }), 0.55, 0, 0.5],
    ],
  },
  studio: {
    name: 'STUDIO',
    post: (b, sr, rnd, name) => (/HAT|CRASH|RIDE|TAMB/.test(name) ? room(b, sr, rnd, 0.1, 0.03) : room(b, sr, rnd, 0.24, 0.05)),
    sounds: [
      ['KICK', 0.5, kick({ f: 60, depth: 1.5, tp: 0.011, depth2: 0.25, tp2: 0.05, dec: 0.1, hold: 0.02, drv: 1.1, click: 0.9, clickLp: 4500, clickHp: 500, clickDec: 0.004, shell: [[121, 0.22, 0.05], [208, 0.1, 0.035]] }), 0.86, 0, 0],
      ['KICK SOFT', 0.55, kick({ f: 54, depth: 1.1, tp: 0.016, depth2: 0.2, tp2: 0.06, dec: 0.14, hold: 0.02, drv: 1, click: 0.4, clickLp: 2200, clickHp: 300, clickDec: 0.005 }), 0.8, 0, 0],
      ['SNARE', 0.42, snare({ f: 196, depth: 0.22, bodyDec: 0.075, body: 0.8, noise: 1.2, noiseDec: 0.12, hp: 1100, lp: 11000, res: 3400, snap: 0.5 }), 0.8, 0, 0.4],
      ['SNARE SOFT', 0.36, snare({ f: 205, depth: 0.15, bodyDec: 0.05, body: 0.55, noise: 1.2, noiseDec: 0.085, hp: 1800, lp: 8000, res: 3000, snap: 0.2 }), 0.58, 0, 0.4],
      ['SIDESTICK', 0.16, mode({ modes: [[395, 0.5, 0.022], [912, 0.6, 0.016], [1705, 1, 0.024], [2420, 0.35, 0.01]], click: 0.7, clickHp: 1800 }), 0.62, -8, 0.2],
      ['CLAP', 0.46, clap({ bp: 1300, q: 1.1, bp2: 2900, tail: 0.07, bursts: 4, gap: 0.0085 }), 0.7, 6, 0.9],
      ['TOM FLOOR', 0.6, tom({ f: 78, depth: 0.35, tp: 0.05, dec: 0.2, stick: 0.55, skin: 0.5, drv: 1 }), 0.78, -22, 0.2],
      ['HAT CLOSED', 0.11, hat({ scale: 1.34, dec: 0.02, noise: 0.9, hp: 6200, bp: 8200, snap: 0.7 }), 0.45, -12, 0.5],
      ['TOM MID', 0.52, tom({ f: 112, depth: 0.3, tp: 0.045, dec: 0.17, stick: 0.55, skin: 0.5, drv: 1 }), 0.76, 4, 0.2],
      ['HAT PEDAL', 0.15, hat({ scale: 1.34, dec: 0.035, noise: 0.8, hp: 5200, bp: 7000, snap: 0.2, att: 0.002 }), 0.4, -12, 0.5],
      ['TOM HIGH', 0.46, tom({ f: 150, depth: 0.28, tp: 0.04, dec: 0.14, stick: 0.55, skin: 0.5, drv: 1 }), 0.74, 22, 0.2],
      ['HAT OPEN', 0.62, hat({ scale: 1.34, dec: 0.22, noise: 0.8, hp: 5800, snap: 0.2 }), 0.45, -14, 0.6],
      ['CRASH', 1.4, cymbal({ seed: 21, dec: 0.85, lo: 300, parts: 40, noise: 0.85, noiseDec: 0.35, metal: 0.3, hp: 2200 }), 0.6, 18, 1],
      ['RIDE', 1.0, cymbal({ seed: 27, dec: 0.7, lo: 380, parts: 34, noise: 0.2, metal: 0.2, bell: 0.35, bellF: 510, stick: 0.8, hp: 1600 }), 0.5, -22, 0.9],
      ['COWBELL', 0.3, mode({ modes: [[562, 1, 0.09], [845, 0.8, 0.07], [1318, 0.35, 0.04], [2210, 0.2, 0.02]], click: 0.5 }), 0.52, 14, 0],
      ['TAMBOURINE', 0.28, tamb(), 0.42, -26, 0.8],
      ['WOODBLOCK', 0.14, mode({ modes: [[830, 1, 0.028], [1265, 0.55, 0.02], [2140, 0.25, 0.01]], click: 0.5 }), 0.55, 26, 0],
      ['CONGA LOW', 0.36, conga({ f: 185, dec: 0.15, slap: 0.3 }), 0.66, -16, 0.1],
      ['CONGA HIGH', 0.3, conga({ f: 262, dec: 0.12, slap: 0.7 }), 0.64, 16, 0.1],
      ['STICKS', 0.14, mode({ modes: [[1820, 1, 0.012], [2760, 0.7, 0.01], [4300, 0.3, 0.006]], click: 0.9 }), 0.5, 0, 0.2],
      ['UPRIGHT', 0.6, pluck({ f: 87.31, damp: 0.55, fb: 0.992, bright: 1400 }), 0.78, 0, 0],
      ['KEYS CHORD', 0.7, chord([174.61, 261.63, 311.13, 415.3], (f) => epiano(f, 0.26), 0.006), 0.6, 0, 0.6],
      ['GUITAR', 0.6, pluck({ f: 349.23, damp: 0.3, fb: 0.995, bright: 5000 }), 0.6, 0, 0.3],
      ['MARIMBA', 0.5, mode({ modes: [[523.25, 1, 0.14], [523.25 * 3.93, 0.3, 0.045], [523.25 * 9.2, 0.1, 0.02]], click: 0.2, clickHp: 800 }), 0.6, 0, 0],
    ],
  },
  dusty: {
    name: 'DUSTY',
    post: (b, sr, rnd, name) => dust(b, sr, rnd, /HAT|CRASH|RIDE|SHAKER/.test(name) ? { rate: 15000, bits: 9, lp: 7000, wow: 0.3 } : { rate: 12500, bits: 10, lp: 5800 }),
    sounds: [
      ['KICK', 0.5, kick({ f: 56, depth: 2.4, tp: 0.024, depth2: 0.5, tp2: 0.08, dec: 0.12, hold: 0.03, click: 0.4, clickLp: 3000, clickHp: 600, drv: 3 }), 0.86, 0, 0],
      ['KICK BOOM', 0.5, kick({ f: 47, depth: 1.6, tp: 0.03, depth2: 0.2, tp2: 0.1, dec: 0.13, hold: 0.06, click: 0.15, clickLp: 1500, clickHp: 300, drv: 1.8 }), 0.84, 0, 0],
      ['SNARE', 0.4, snare({ f: 172, depth: 0.3, bodyDec: 0.09, body: 1, noise: 1, noiseDec: 0.11, hp: 900, lp: 6500, res: 2600, snap: 0.4 }), 0.8, 0, 0.3],
      ['SNARE CRUNCH', 0.34, snare({ f: 215, depth: 0.25, bodyDec: 0.05, body: 0.8, noise: 1.3, noiseDec: 0.075, hp: 1300, lp: 6000, res: 3100, snap: 0.9 }), 0.78, 0, 0.3],
      ['RIM', 0.14, mode({ modes: [[430, 0.6, 0.02], [990, 0.5, 0.014], [1560, 1, 0.02]], click: 0.5 }), 0.62, -8, 0.1],
      ['CLAP', 0.42, clap({ bp: 980, q: 1.3, bp2: 2100, tail: 0.075 }), 0.72, 6, 0.7],
      ['TOM LOW', 0.5, tom({ f: 88, depth: 0.6, dec: 0.15, drv: 2 }), 0.78, -18, 0.1],
      ['HAT CLOSED', 0.11, hat({ scale: 0.82, dec: 0.026, noise: 0.7, hp: 4800, bp: 6500 }), 0.46, -10, 0.4],
      ['TOM MID', 0.46, tom({ f: 124, depth: 0.55, dec: 0.13, drv: 2 }), 0.76, 4, 0.1],
      ['HAT HALF', 0.15, hat({ scale: 0.82, dec: 0.05, noise: 0.7, hp: 4500, bp: 6000, snap: 0.2 }), 0.44, -10, 0.4],
      ['TOM HIGH', 0.42, tom({ f: 168, depth: 0.5, dec: 0.12, drv: 2 }), 0.74, 20, 0.1],
      ['HAT OPEN', 0.55, hat({ scale: 0.82, dec: 0.18, noise: 0.6, hp: 4600, snap: 0.2 }), 0.46, -12, 0.5],
      ['CRASH', 1.2, cymbal({ seed: 41, dec: 0.6, lo: 300, hi: 8000, noise: 0.7, hp: 1800 }), 0.58, 16, 0.9],
      ['RIDE', 0.9, cymbal({ seed: 43, dec: 0.5, hi: 8000, noise: 0.2, metal: 0.3, bell: 0.5, bellF: 540, stick: 0.6, hp: 1500 }), 0.5, -20, 0.8],
      ['COWBELL', 0.28, cowbell({ scale: 0.9, dec: 0.07 }), 0.5, 14, 0],
      ['SHAKER', 0.24, shaker({ hp: 3800, lp: 8000 }), 0.42, -24, 0.6],
      ['BLOCK', 0.14, mode({ modes: [[690, 1, 0.03], [1040, 0.5, 0.02], [1730, 0.2, 0.01]], click: 0.4 }), 0.55, 24, 0],
      ['BONGO LOW', 0.34, conga({ f: 220, dec: 0.12, slap: 0.3 }), 0.66, -14, 0.1],
      ['BONGO HIGH', 0.28, conga({ f: 330, dec: 0.09, slap: 0.5 }), 0.64, 14, 0.1],
      ['VINYL', 0.5, crackle(), 0.5, 0, 0.9],
      ['SUB', 0.6, sine(87.31, 0.5, 0.02, 0.16, 0.003, 0.08, 1.4), 0.8, 0, 0],
      ['KEYS CHORD', 0.7, chord([174.61, 207.65, 261.63, 392.0], (f) => epiano(f, 0.28), 0.008), 0.6, 0, 0.6],
      ['KEY', 0.55, epiano(415.3, 0.24), 0.58, 0, 0.4],
      ['TAPE STOP', 0.6, tapestop(), 0.55, 0, 0.6],
    ],
  },
  metal: {
    name: 'METAL',
    sounds: [
      ['GONG KICK', 0.55, kick({ f: 52, depth: 2.5, tp: 0.03, depth2: 0.3, tp2: 0.09, dec: 0.14, hold: 0.03, click: 0.3, drv: 1.3, shell: [[142, 0.25, 0.11], [217, 0.18, 0.08], [331, 0.1, 0.05]] }), 0.86, 0, 0],
      ['STEEL KICK', 0.5, fm({ f: 58, ratio: 1.47, index: 4, itau: 0.03, dec: 0.12, hold: 0.03, depth: 2.2, tp: 0.02 }), 0.84, 0, 0],
      ['FM SNARE', 0.36, layer([fm({ f: 208, ratio: 1.82, index: 5, itau: 0.05, dec: 0.08, depth: 0.4, tp: 0.015 }), 1], [noiseHit(2400, 0.085), 1.1]), 0.8, 0, 0.4],
      ['TRASH', 0.4, layer([cymbal({ seed: 51, dec: 0.13, lo: 520, hi: 9000, parts: 28, noise: 0.9, noiseDec: 0.09, metal: 0.8, hp: 1500 }), 1], [sine(236, 0.3, 0.01, 0.05), 0.5]), 0.76, 0, 0.6],
      ['ANVIL', 0.3, mode({ modes: [[1260, 1, 0.07], [2105, 0.7, 0.055], [3410, 0.5, 0.04], [5230, 0.3, 0.025]], click: 0.8 }), 0.6, -8, 0.1],
      ['CHAIN', 0.4, clap({ bp: 3200, q: 2.4, bp2: 6500, tail: 0.065, bursts: 4, gap: 0.013 }), 0.66, 6, 0.9],
      ['LOG LOW', 0.5, fm({ f: 98, ratio: 1.41, index: 2.6, itau: 0.04, dec: 0.15, depth: 0.35, tp: 0.03 }), 0.78, -20, 0],
      ['HAT CLOSED', 0.1, hat({ scale: 1.7, dec: 0.018, noise: 0.1, hp: 7800, bp: 10500, snap: 0.7 }), 0.46, -12, 0.5],
      ['LOG MID', 0.45, fm({ f: 147, ratio: 1.41, index: 2.4, itau: 0.035, dec: 0.13, depth: 0.3, tp: 0.03 }), 0.76, 4, 0],
      ['TICK', 0.12, mode({ modes: [[3200, 1, 0.012], [5150, 0.8, 0.01], [8300, 0.5, 0.007]], click: 0.7, clickHp: 5000 }), 0.42, -12, 0.2],
      ['LOG HIGH', 0.4, fm({ f: 196, ratio: 1.41, index: 2.2, itau: 0.03, dec: 0.11, depth: 0.25, tp: 0.03 }), 0.74, 22, 0],
      ['SIZZLE', 0.55, hat({ scale: 1.7, dec: 0.19, noise: 0.15, hp: 6800, bp: 9500, snap: 0.2 }), 0.46, -14, 0.6],
      ['CHINA', 1.1, cymbal({ seed: 61, dec: 0.5, lo: 260, hi: 9000, parts: 40, noise: 0.6, noiseDec: 0.2, metal: 0.9, hp: 1700 }), 0.6, 18, 1],
      ['BELL RIDE', 0.9, cymbal({ seed: 67, dec: 0.5, lo: 450, parts: 26, noise: 0.1, metal: 0.25, bell: 1.2, bellF: 640, stick: 0.6, hp: 1500 }), 0.52, -22, 0.8],
      ['COWBELL', 0.3, cowbell({ dec: 0.1 }), 0.52, 14, 0],
      ['TAMBOURINE', 0.3, tamb({ seed: 8, dec: 0.12, jingle: 1 }), 0.42, -26, 0.8],
      ['TRIANGLE', 0.55, mode({ modes: [[3980, 0.6, 0.2], [5310, 1, 0.18], [7940, 0.5, 0.12], [10560, 0.3, 0.08]], click: 0.15, clickHp: 6000 }), 0.42, 26, 0.2],
      ['AGOGO LOW', 0.3, mode({ modes: [[587, 1, 0.1], [587 * 1.48, 0.5, 0.07], [587 * 2.71, 0.4, 0.06], [587 * 3.97, 0.2, 0.035]], click: 0.4 }), 0.58, -16, 0],
      ['AGOGO HIGH', 0.3, mode({ modes: [[880, 1, 0.09], [880 * 1.48, 0.5, 0.065], [880 * 2.71, 0.4, 0.05], [880 * 3.97, 0.2, 0.03]], click: 0.4 }), 0.56, 16, 0],
      ['LASER', 0.4, layer([zap({ f: 180, depth: 28, tp: 0.05, dec: 0.1, drv: 1 }), 1], [zap({ f: 180, depth: 28, tp: 0.05, dec: 0.07, drv: 1 }), 0.4, 0.09]), 0.52, 0, 0],
      ['TUBE BELL', 0.8, mode({ modes: bellModes(349.23, 0.24), click: 0.25, spread: 0.001 }), 0.6, 0, 0.4],
      ['GAMELAN', 0.7, layer([mode({ modes: bar(523.25, 0.2), click: 0.2 }), 1], [mode({ modes: bar(530.4, 0.2), click: 0 }), 0.8], [mode({ modes: bar(783.99, 0.15), click: 0 }), 0.5, 0.012]), 0.58, 0, 0.3],
      ['GLASS', 0.5, fm({ f: 1046.5, ratio: 3.53, index: 2, itau: 0.2, dec: 0.13, spread: 0.002 }), 0.5, 0, 0.5],
      ['GONG', 0.9, layer([cymbal({ seed: 71, dec: 0.26, lo: 110, hi: 3200, parts: 26, tilt: 0.3, noise: 0.08, metal: 0, hp: 300, att: 0.004 }), 1], [mode({ modes: [[98, 1, 0.24], [147.5, 0.5, 0.2]], click: 0 }), 0.35]), 0.66, 0, 0.8],
    ],
  },
};

const round4 = (x) => Math.round(x * 1e4) / 1e4;

function keyMap(kit) {
  let t = 0;
  return kit.sounds.map(([name, dur, , , pan]) => {
    const k = { name, in: round4(t), out: round4(t + dur), tune: 0, mode: 0, rev: 0, pan, fadeIn: 0, fadeOut: 0, gain: 0, stack: 0 };
    t += dur;
    return k;
  });
}

function renderKit(id, sr) {
  const kit = KITS[id], keys = FACTORY_DRUM_KEYS[id];
  const total = Math.round(keys[keys.length - 1].out * sr);
  const L = f32(total), R = f32(total);
  kit.sounds.forEach(([name, , fn, level, , wide], k) => {
    const at = Math.round(keys[k].in * sr), n = Math.round(keys[k].out * sr) - at, seed = (k + 1) * 97 + id.length * 13;
    let a = fn(sr, n, makeRng(seed)), b = a;
    if (wide > 0) {
      const c = fn(sr, n, makeRng(seed + 7919)), w = wide;
      b = f32(n);
      for (let i = 0; i < n; i++) { const x = a[i], y = c[i]; a[i] = (x * (1 + w) + y * (1 - w)) * 0.5; b[i] = (y * (1 + w) + x * (1 - w)) * 0.5; }
    }
    if (kit.post) {
      const p = peakOf(a, b) || 1;
      for (let i = 0; i < n; i++) { a[i] /= p; if (b !== a) b[i] /= p; }
      const dry = a;
      a = kit.post(Float32Array.from(dry), sr, makeRng(seed + 1), name);
      b = kit.post(Float32Array.from(b === dry ? dry : b), sr, makeRng(seed + 2), name);
    }
    // clean edges, then level with headroom
    const nIn = Math.min(n >> 2, Math.round(sr * 0.0002)), nOut = Math.min(n >> 2, Math.round(sr * Math.min(0.03, (n / sr) * 0.08)));
    for (let i = 0; i < nIn; i++) { a[i] *= i / nIn; if (b !== a) b[i] *= i / nIn; }
    for (let i = 0; i < nOut; i++) { a[n - 1 - i] *= i / nOut; if (b !== a) b[n - 1 - i] *= i / nOut; }
    const g = level / (peakOf(a, b) || 1);
    for (let i = 0; i < n; i++) { L[at + i] = a[i] * g; R[at + i] = b[i] * g; }
  });
  return { L, R, keys };
}

/** Kit key maps (regions in seconds and default per-key settings). */
export const FACTORY_DRUM_KEYS = {};
/** Display names, in menu order. */
export const FACTORY_DRUM_NAMES = {};
/** Kit generators: (sr) => { L, R, keys }. The last few renders are kept so repeated requests are free. */
export const FACTORY_DRUMS = {};

const cache = new Map();
for (const id of Object.keys(KITS)) {
  FACTORY_DRUM_KEYS[id] = keyMap(KITS[id]);
  FACTORY_DRUM_NAMES[id] = KITS[id].name;
  FACTORY_DRUMS[id] = (sr) => {
    const rate = sr > 0 ? sr : 44100, tag = id + '@' + rate;
    let r = cache.get(tag);
    if (!r) {
      r = renderKit(id, rate);
      if (cache.size >= 3) cache.delete(cache.keys().next().value);
      cache.set(tag, r);
    }
    return r;
  };
}

/** Settings of a key that has never been edited. */
export const blankDrumKey = (t0 = 0, t1 = 0) => ({ name: '', in: t0, out: t1, tune: 0, mode: 0, rev: 0, pan: 0, fadeIn: 0, fadeOut: 0, gain: 0, stack: 0 });

/**
 * Key map used when a patch has none of its own: the factory kit's layout, or 24 equal slices
 * of any other sample (`seconds` long).
 */
export function defaultDrumKeys(sampleId, seconds) {
  const id = typeof sampleId === 'string' && sampleId.startsWith('factory:') ? sampleId.slice(8) : '';
  if (FACTORY_DRUM_KEYS[id]) return FACTORY_DRUM_KEYS[id];
  const len = seconds > 0 ? seconds : 12, keys = [];
  for (let k = 0; k < 24; k++) keys.push(blankDrumKey(round4((len * k) / 24), round4((len * (k + 1)) / 24)));
  return keys;
}
