// Synthesized factory samples for the synth sampler. Every sound is built here from sine partials,
// wavetables, noise and filters; nothing is recorded.
//   FACTORY_SYNTH[key](sr)   -> { L, R, loopStart?, loopEnd? }   loop points in frames, absent for one-shots
//   FACTORY_SYNTH_INFO[key]  =  { name, seconds, loop: [in, out] | null }   seconds; needs no audio
// All samples are tuned to A4 = 440 Hz (the sampler's base note) and normalised to the same peak.
// Loop regions hold a whole number of cycles of every pitched component, so they repeat without a seam;
// noise layers get the seam cross-faded into the audio itself.
// Referenced from patches as sampleId 'factory:<key>'.

const TAU = Math.PI * 2, F0 = 440;
const f64 = (n) => new Float64Array(Math.max(1, Math.round(n)));

export const FACTORY_SYNTH_INFO = {
  choir: { name: 'CHOIR', seconds: 4, loop: [1.5, 3.5] },
  strings: { name: 'STRINGS', seconds: 4, loop: [1.5, 3.5] },
  organ: { name: 'ORGAN', seconds: 3, loop: [0.5, 2.5] },
  wind: { name: 'WIND', seconds: 5, loop: [1, 4.5] },
  mallet: { name: 'MALLET', seconds: 2.5, loop: null },
  pluck: { name: 'PLUCK', seconds: 4, loop: null },
  tine: { name: 'TINE', seconds: 4, loop: null },
  bell: { name: 'BELL', seconds: 6, loop: null },
};

/** Deterministic noise, -1..1. */
function makeRng(seed) {
  let s = (Math.imul(seed | 0, 0x9e3779b1) >>> 0) || 0x1234567;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 2147483648 - 1; };
}

/** Add amp * exp(-t / tau) * sin(2 pi f t + ph) to buf (rotating phasor; tau <= 0 means no decay). */
function partial(buf, sr, f, amp, tau = 0, ph = 0) {
  if (f >= sr * 0.45) return;
  const w = (TAU * f) / sr, r = tau > 0 ? Math.exp(-1 / (tau * sr)) : 1, c = Math.cos(w) * r, s = Math.sin(w) * r;
  let re = amp * Math.sin(ph), im = amp * Math.cos(ph);
  for (let i = 0, n = buf.length; i < n; i++) { buf[i] += re; const t = re * c + im * s; im = im * c - re * s; re = t; }
}

/** State variable filter in place. mode: 0 low-pass, 1 band-pass, 2 high-pass. */
function svf(buf, sr, hz, q, mode) {
  const g = Math.tan((Math.PI * Math.min(hz, sr * 0.45)) / sr), k = 1 / q, a1 = 1 / (1 + g * (g + k)), a2 = g * a1, a3 = g * a2;
  let s1 = 0, s2 = 0;
  for (let i = 0, n = buf.length; i < n; i++) {
    const x = buf[i], v3 = x - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3;
    s1 = 2 * v1 - s1; s2 = 2 * v2 - s2;
    buf[i] = mode === 0 ? v2 : mode === 1 ? v1 : x - k * v1 - v2;
  }
  return buf;
}

function noise(n, rnd) { const b = f64(n); for (let i = 0; i < b.length; i++) b[i] = rnd(); return b; }

function scaleToRms(buf, target) {
  let e = 0; for (let i = 0; i < buf.length; i++) e += buf[i] * buf[i];
  const k = target / Math.sqrt(e / buf.length + 1e-18);
  for (let i = 0; i < buf.length; i++) buf[i] *= k;
  return buf;
}

/** Blend the audio before the loop start into the end of the loop so that [a, b) repeats seamlessly. */
function bakeLoop(buf, a, b, x) {
  const len = b - a;
  for (let i = 0; i < x; i++) {
    const t = ((i + 1) / x) * Math.PI * 0.5, j = b - x + i;
    buf[j] = buf[j] * Math.cos(t) + buf[j - len] * Math.sin(t);
  }
}

/** One cycle of a harmonic spectrum. amp(h) gives the level of harmonic h. */
function harmonicTable(harmonics, amp, seed) {
  const T = 4096, tbl = f64(T), rnd = makeRng(seed);
  for (let h = 1; h <= harmonics; h++) {
    const a = amp(h), ph = rnd() * Math.PI;
    if (a <= 0) continue;
    for (let i = 0; i < T; i++) tbl[i] += a * Math.sin((TAU * h * i) / T + ph);
  }
  return tbl;
}

/**
 * Several detuned, panned players of one wavetable with delayed vibrato.
 * voices: [{hz, pan (-1..1), vib (Hz), depth (fraction of pitch), amp, ph}]
 */
function ensemble(sr, seconds, table, voices) {
  const n = Math.round(seconds * sr), L = f64(n), R = f64(n), T = table.length, mask = T - 1;
  for (const v of voices) {
    const gl = v.amp * Math.sqrt(0.5 * (1 - v.pan)), gr = v.amp * Math.sqrt(0.5 * (1 + v.pan));
    const dv = (v.hz * v.depth) / (TAU * v.vib);
    for (let i = 0; i < n; i++) {
      const t = i / sr, on = t < 0.25 ? 0 : t > 1.1 ? 1 : 0.5 - 0.5 * Math.cos((Math.PI * (t - 0.25)) / 0.85);
      let ph = v.ph + v.hz * t + dv * on * Math.sin(TAU * v.vib * t);
      ph = (ph - Math.floor(ph)) * T;
      const k = ph | 0, s = table[k] + (table[(k + 1) & mask] - table[k]) * (ph - k);
      L[i] += s * gl; R[i] += s * gr;
    }
  }
  return [L, R];
}

function fadeIn(L, R, sr, seconds) {
  const n = Math.min(L.length, Math.round(seconds * sr));
  for (let i = 0; i < n; i++) { const g = Math.sin((Math.PI * 0.5 * i) / n); L[i] *= g * g; R[i] *= g * g; }
}

/** Short safety ramp at the start, fade to zero at the end, peak normalise, attach loop points. */
function finish(L, R, sr, key, tail = 0.08) {
  const n = L.length, a = Math.min(n, Math.round(0.0015 * sr)), z = Math.min(n, Math.round(tail * sr));
  for (let i = 0; i < a; i++) { const g = i / a; L[i] *= g; R[i] *= g; }
  for (let i = 0; i < z; i++) { const g = 0.5 - 0.5 * Math.cos((Math.PI * i) / z); L[n - 1 - i] *= g; R[n - 1 - i] *= g; }
  let pk = 1e-9;
  for (let i = 0; i < n; i++) { const x = Math.abs(L[i]), y = Math.abs(R[i]); if (x > pk) pk = x; if (y > pk) pk = y; }
  const k = 0.9 / pk, out = { L: new Float32Array(n), R: new Float32Array(n) };
  for (let i = 0; i < n; i++) { out.L[i] = L[i] * k; out.R[i] = R[i] * k; }
  const info = FACTORY_SYNTH_INFO[key];
  if (info && info.loop) { out.loopStart = Math.round(info.loop[0] * sr); out.loopEnd = Math.round(info.loop[1] * sr); }
  return out;
}

/** Sum of resonance peaks [hz, width, level] at frequency f. */
function formants(f, list, floor) {
  let g = floor;
  for (const [hz, bw, a] of list) { const d = (f - hz) / bw; g += a / (1 + d * d); }
  return g;
}

/** Decaying struck / plucked partials [ratio, amp, tau] with a slightly different copy per channel. */
function struck(L, R, sr, list, rnd, spread) {
  for (const [ratio, amp, tau] of list) {
    const f = F0 * ratio, d = spread * (0.5 + 0.5 * Math.abs(rnd())), ph = Math.PI * 0.5 + rnd() * 0.4;
    partial(L, sr, f - d, amp * 0.8, tau, ph); partial(L, sr, f + d, amp * 0.45, tau * 0.9, ph + 0.5);
    partial(R, sr, f - d, amp * 0.45, tau * 0.9, ph + 0.3); partial(R, sr, f + d, amp * 0.8, tau, ph + 0.2);
  }
}

/** Filtered noise burst for a hammer, pick or key click. */
function thump(L, R, sr, rnd, seconds, hz, q, mode, amp) {
  const n = Math.round(seconds * 6 * sr);
  for (const out of [L, R]) {
    const b = noise(n, rnd);
    for (let i = 0; i < n; i++) b[i] *= Math.exp(-i / (seconds * sr));
    svf(b, sr, hz, q, mode);
    for (let i = 0; i < n && i < out.length; i++) out[i] += b[i] * amp;
  }
}

export const FACTORY_SYNTH = {
  // sung "ah": five detuned voices of a formant-shaped harmonic wave, with breath
  choir(sr) {
    const AH = [[800, 200, 1], [1150, 130, 0.5], [2900, 190, 0.2], [3900, 240, 0.1], [4950, 300, 0.03]];
    const tbl = harmonicTable(18, (h) => formants(F0 * h, AH, 0.12) / h, 3);
    const rnd = makeRng(5), voices = [];
    const det = [-2, -1, 0, 1, 2], pan = [-0.8, 0.45, 0, -0.4, 0.8], vib = [5, 5.5, 4.5, 6, 5];
    for (let i = 0; i < 5; i++) voices.push({ hz: F0 + det[i], pan: pan[i], vib: vib[i], depth: 0.0045, amp: i === 2 ? 1 : 0.8, ph: Math.abs(rnd()) });
    const [L, R] = ensemble(sr, 4, tbl, voices);
    scaleToRms(L, 0.2); scaleToRms(R, 0.2);
    for (const out of [L, R]) {
      const air = scaleToRms(svf(noise(out.length, rnd), sr, 2600, 0.9, 1), 0.012);
      bakeLoop(air, Math.round(1.5 * sr), Math.round(3.5 * sr), Math.round(0.3 * sr));
      for (let i = 0; i < out.length; i++) out[i] += air[i];
    }
    fadeIn(L, R, sr, 0.07);
    return finish(L, R, sr, 'choir', 0.4);
  },

  // string section: seven detuned saw-like players
  strings(sr) {
    const tbl = harmonicTable(18, (h) => 1 / (h * (1 + Math.pow((F0 * h) / 5200, 2))), 7);
    const rnd = makeRng(9), voices = [];
    const det = [-2.5, -1.5, -0.5, 0, 0.5, 1.5, 2.5], pan = [-0.9, 0.6, -0.3, 0, 0.3, -0.6, 0.9], vib = [5.5, 6, 5, 4.5, 6.5, 5, 5.5];
    for (let i = 0; i < 7; i++) voices.push({ hz: F0 + det[i], pan: pan[i], vib: vib[i], depth: 0.003, amp: 1, ph: Math.abs(rnd()) });
    const [L, R] = ensemble(sr, 4, tbl, voices);
    fadeIn(L, R, sr, 0.12);
    return finish(L, R, sr, 'strings', 0.4);
  },

  // drawbar organ through a spinning speaker, with key click
  organ(sr) {
    const n = 3 * sr, L = f64(n), R = f64(n), rnd = makeRng(11);
    const bars = [[1, 1], [2, 0.62], [3, 0.5], [4, 0.36], [5, 0.1], [6, 0.2], [8, 0.24]];
    for (const [h, a] of bars) {
      const horn = h >= 3, fr = horn ? 6.5 : 6, am = horn ? 0.3 : 0.12, pm = h * F0 * (horn ? 0.00016 : 0.00006), th = rnd() * Math.PI;
      for (let c = 0; c < 2; c++) {
        const out = c ? R : L, off = c ? Math.PI * 0.6 : 0;
        for (let i = 0; i < n; i++) {
          const t = i / sr, rot = TAU * fr * t + off;
          out[i] += a * (1 + am * Math.cos(rot)) * Math.sin(TAU * (h * F0 * t + pm * Math.sin(rot)) + th);
        }
      }
    }
    thump(L, R, sr, rnd, 0.0015, 3200, 0.8, 2, 0.9);
    return finish(L, R, sr, 'organ', 0.05);
  },

  // breath over tuned pipes: noise through narrow resonators on the harmonics
  wind(sr) {
    const n = 5 * sr, a = Math.round(1 * sr), b = Math.round(4.5 * sr), x = Math.round(0.6 * sr);
    const res = [[1, 45, 1], [2, 55, 0.5], [3, 60, 0.34], [4, 60, 0.2], [6, 50, 0.1]];
    const rnd = makeRng(17), chans = [];
    for (let c = 0; c < 2; c++) {
      const out = f64(n);
      for (const [ratio, q, amp] of res) {
        const band = scaleToRms(svf(noise(n, rnd), sr, F0 * ratio, q, 1), amp * 0.2);
        const rate = 0.13 + 0.21 * Math.abs(rnd()), ph = rnd() * Math.PI;
        for (let i = 0; i < n; i++) out[i] += band[i] * (0.62 + 0.38 * Math.sin((TAU * rate * i) / sr + ph));
      }
      const air = scaleToRms(svf(noise(n, rnd), sr, 3000, 0.7, 1), 0.02);
      for (let i = 0; i < n; i++) out[i] += air[i];
      bakeLoop(out, a, b, x);
      partial(out, sr, F0, 0.05, 0, c * 0.7); partial(out, sr, F0 * 2, 0.014, 0, 1 + c);
      chans.push(out);
    }
    fadeIn(chans[0], chans[1], sr, 0.3);
    return finish(chans[0], chans[1], sr, 'wind', 0.45);
  },

  // wooden bar struck with a soft mallet over a resonator
  mallet(sr) {
    const n = 2.5 * sr, L = f64(n), R = f64(n), rnd = makeRng(23);
    struck(L, R, sr, [[1, 1, 0.75], [2, 0.05, 0.3], [3.93, 0.3, 0.13], [9.6, 0.08, 0.04]], rnd, 0.15);
    thump(L, R, sr, rnd, 0.004, 1500, 0.7, 0, 0.5);
    return finish(L, R, sr, 'mallet', 0.2);
  },

  // plucked string: harmonics shaped by the pick position, the high ones dying first
  pluck(sr) {
    const n = 4 * sr, L = f64(n), R = f64(n), rnd = makeRng(29);
    for (let h = 1; h <= 24; h++) {
      const f = F0 * h * Math.sqrt(1 + 0.00008 * h * h), tau = 1.3 / (1 + 0.035 * h * h), ph = Math.PI * 0.5 + rnd() * 0.3;
      partial(L, sr, f, Math.sin(Math.PI * h * 0.17) / Math.pow(h, 1.15), tau, ph);
      partial(R, sr, f * 1.0003, Math.sin(Math.PI * h * 0.21) / Math.pow(h, 1.15), tau, ph);
    }
    thump(L, R, sr, rnd, 0.006, 220, 1.2, 1, 0.25);
    return finish(L, R, sr, 'pluck', 0.3);
  },

  // electric piano: a tine's bright clang over a slowly fading fundamental
  tine(sr) {
    const n = 4 * sr, L = f64(n), R = f64(n), rnd = makeRng(31);
    struck(L, R, sr, [[1, 1, 2.1], [2, 0.2, 1.3], [3, 0.07, 0.8], [6.27, 0.34, 0.09], [9.8, 0.12, 0.04], [14.9, 0.05, 0.02]], rnd, 0.2);
    thump(L, R, sr, rnd, 0.003, 900, 0.7, 0, 0.3);
    return finish(L, R, sr, 'tine', 0.3);
  },

  // cast bell: hum, prime, tierce, quint, nominal and upper partials, each a slowly beating pair
  bell(sr) {
    const n = 6 * sr, L = f64(n), R = f64(n), rnd = makeRng(37);
    const list = [[0.5, 0.45, 5.5], [1, 1, 3.6], [1.2, 0.6, 2.6], [1.5, 0.25, 2], [2, 0.7, 1.7], [2.51, 0.3, 1.2],
      [2.66, 0.25, 1], [3.01, 0.3, 0.9], [4.1, 0.25, 0.6], [5.43, 0.18, 0.4], [6.8, 0.12, 0.3], [8.2, 0.08, 0.2]];
    struck(L, R, sr, list, rnd, 0.7);
    thump(L, R, sr, rnd, 0.002, 4000, 0.7, 2, 0.25);
    return finish(L, R, sr, 'bell', 0.5);
  },
};
