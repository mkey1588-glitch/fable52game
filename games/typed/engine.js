// The typewriter's mechanism and its sound, both on the audio thread.
//
// Mechanics run every STEP samples: 45 typebars, the carriage and its
// escapement, the shift, the line feed. Nothing here plays a recording.
// Every impact in the mechanism excites a small bank of resonators, with a
// contact pulse that gets shorter (so brighter) the harder the hit.

const STEP = 16;
const ZONE = 0.74; // past this the bars converge on the type guide

// Resonant modes per kind of impact: frequency (Hz), t60 (s), gain.
const M = {
  // A strike is mostly a snap of noise through a dense cluster of short metal modes.
  strike: [180, 0.035, 0.3, 310, 0.03, 0.25, 620, 0.022, 0.4, 980, 0.02, 0.5, 1420, 0.018, 0.55, 1980, 0.016, 0.6,
    2650, 0.014, 0.6, 3400, 0.012, 0.55, 4300, 0.01, 0.5, 5400, 0.008, 0.4, 6800, 0.006, 0.3],
  clack: [800, 0.012, 0.4, 1500, 0.01, 0.4, 2700, 0.008, 0.35, 4200, 0.006, 0.3],
  rest: [140, 0.03, 0.5, 260, 0.025, 0.4, 520, 0.02, 0.35, 1100, 0.012, 0.3, 2100, 0.008, 0.2],
  tick: [800, 0.012, 0.3, 2400, 0.008, 0.5, 3900, 0.006, 0.4, 5600, 0.004, 0.3],
  ratchet: [520, 0.012, 0.3, 1800, 0.006, 0.5, 3100, 0.005, 0.4],
  thunk: [90, 0.09, 0.8, 150, 0.07, 0.7, 320, 0.04, 0.5, 900, 0.02, 0.3, 1900, 0.012, 0.2],
  bell: [2350, 1.5, 1, 2364, 1.3, 0.6, 5420, 0.7, 0.35, 8900, 0.35, 0.15, 1180, 0.25, 0.15],
  space: [130, 0.05, 0.7, 280, 0.04, 0.5, 700, 0.02, 0.4, 1600, 0.012, 0.3, 3000, 0.008, 0.2],
  shift: [110, 0.06, 0.8, 210, 0.05, 0.5, 520, 0.025, 0.3, 1300, 0.012, 0.2],
  drop: [620, 0.02, 0.3, 1300, 0.012, 0.5, 2400, 0.008, 0.5, 3900, 0.006, 0.4],
  clank: [1700, 0.05, 0.5, 2900, 0.04, 0.5, 3600, 0.035, 0.4, 4700, 0.03, 0.3],
};

const MAXM = 12;
function mkVoice() {
  return {
    on: false, m: 0, delay: 0, pos: 0, len: 1, amp: 0, noise: 0, nenv: 0, ndec: 0, life: 0, gl: 0, gr: 0, direct: 0, pr: 0,
    a1: new Float32Array(MAXM), a2: new Float32Array(MAXM), g: new Float32Array(MAXM),
    y1: new Float32Array(MAXM), y2: new Float32Array(MAXM),
  };
}

class TypewriterEngine extends AudioWorkletProcessor {
  constructor(options) {
    super();
    const o = options.processorOptions;
    const N = (this.N = o.bars);
    this.left = o.left; this.right = o.right; this.bellCol = o.right - 7; this.maxLine = o.maxLine;
    this.pan = o.pan;
    this.th = new Float32Array(N); this.om = new Float32Array(N);
    this.st = new Uint8Array(N); // 0 rest, 1 driven, 2 flying, 3 returning, 4 jammed
    this.force = new Float32Array(N);
    this.hold = new Uint8Array(N); // strike without letting the carriage advance
    this.gx = 0; this.seek = 0; this.rain = 0;
    this.tune = new Float32Array(N);
    let s = 1234567;
    for (let i = 0; i < N; i++) { s = (s * 1664525 + 1013904223) >>> 0; this.tune[i] = 0.93 + 0.14 * (s / 4294967296); }
    this.x = o.left; this.v = 0; this.n = o.left; this.mode = 0; // mode 1 = carriage being returned
    this.w = 0; this.wv = 0;
    this.line = 0; this.lineT = 0; this.shift = 0; this.shiftT = 0; this.space = 0;
    this.jam = 0;
    this.voices = []; for (let i = 0; i < 48; i++) this.voices.push(mkVoice());
    this.off = 0; this.blocks = 0; this.active = true;
    // Recorded impacts, sent by the page once decoded. Until then the resonators stand in.
    this.smp = null; this.last = {};
    this.sv = []; for (let i = 0; i < 32; i++) this.sv.push({ on: false, buf: null, pos: 0, rate: 1, gl: 0, gr: 0, a: 1, z: 0, end: 0, delay: 0 });
    const sr = sampleRate;
    this.combs = [1116, 1188, 1277, 1356, 1422, 1491].map((n) => ({ b: new Float32Array(Math.round(n * sr / 44100)), i: 0, lp: 0 }));
    this.snap = new Float32Array(N + 8);
    this.port.onmessage = (e) => this.on(e.data);
  }

  on(d) {
    this.active = true;
    switch (d.t) {
      case 'goto': this.mode = 2; this.gx = d.x; this.lineT = d.line; this.seek = 1; break;
      case 'place': this.x = this.n = d.x; this.line = this.lineT = d.line; this.mode = 0; this.v = 0; break;
      case 'chime': this.play('bell', 0.5, -0.5, 0.74); break;
      case 'rain': this.rain = d.on ? 9 : 0; break; // drops per second on the glass
      case 'nl': this.x = this.n = this.left; this.v = 0; this.mode = 0; this.line = this.lineT = Math.min(this.lineT + d.by, this.maxLine); break; // a hand moves to the next line at once
      case 'quiet': this.quiet = d.on; break; // the mechanism still runs, but makes no sound
      case 'samples': this.smp = d.set; break;
      case 'key': {
        const i = d.bar;
        if (this.st[i] === 0 || (this.st[i] === 3 && this.th[i] < 0.2)) { this.st[i] = 1; this.force[i] = d.force; this.hold[i] = d.hold ? 1 : 0; }
        break;
      }
      case 'space': this.advance(); this.space = 1; this.play('space', 0.75, 0, 0.96 + 0.08 * Math.random()) || this.hit(M.space, 0.55, 0, 0.5, 0.4, 1, 5, 0.2); break;
      case 'tab': { const t = Math.min(this.right, (Math.floor(this.n / 5) + 1) * 5); while (this.n < t) this.advance(); this.play('space', 0.75, 0) || this.hit(M.space, 0.5, 0, 0.7, 0.1); break; }
      case 'back': if (this.mode === 0) { this.n = Math.max(0, this.n - 1); this.play('click', 0.5, 0.5, 0.85) || this.hit(M.clack, 0.5, 0.5, 0.5, 0.1); } break;
      case 'ret': this.play('lever', 0.45, -0.6); this.mode = 1; this.n = this.left; this.lineT = Math.min(this.lineT + 1, this.maxLine); break;
      case 'shift': this.shiftT = d.on ? 1 : 0; break;
      case 'unjam':
        for (let i = 0; i < this.N; i++) if (this.st[i] === 4) { this.st[i] = 3; this.om[i] = -4 - 6 * Math.random(); }
        if (this.jam) this.play('unjam', 0.8, 0);
        this.jam = 0; break;
      case 'sheet': this.line = 0; this.lineT = 0; this.mode = 1; this.n = this.left; this.play('paper', 0.8, 0) || this.hit(M.ratchet, 0.4, 0, 0.3, 0.3); break;
    }
  }

  advance() {
    if (this.mode !== 0 || this.n >= this.right) return;
    this.n++;
    if (this.n === this.bellCol) this.play('bell', 0.6, 0.5) || this.hit(M.bell, 0.45, 0.5, 0.25, 0);
  }

  // Play one recorded impact. Returns false if recordings are not loaded yet.
  play(group, gain, pan, rate = 1, lp = 1, maxLen = 0) {
    const set = this.smp && this.smp[group];
    if (!set || !set.length) return false;
    let k = (Math.random() * set.length) | 0;
    if (set.length > 1 && k === this.last[group]) k = (k + 1) % set.length;
    this.last[group] = k;
    let v = null, far = -1;
    for (const c of this.sv) { if (!c.on) { v = c; break; } if (c.pos > far) { far = c.pos; v = c; } }
    v.on = true; v.buf = set[k]; v.pos = 0; v.rate = rate; v.a = lp; v.z = 0; v.delay = this.off;
    v.end = maxLen ? Math.min(v.buf.length, Math.round(maxLen * sampleRate)) : v.buf.length;
    const p = Math.max(-1, Math.min(1, pan)) * 0.6;
    v.gl = gain * Math.sqrt(0.5 * (1 - p)); v.gr = gain * Math.sqrt(0.5 * (1 + p));
    return true;
  }

  // Start a resonator voice for one impact.
  hit(modes, amp, pan, pulseMs, noise, tune = 1, noiseMs = 2.5, direct = 0.12) {
    let v = null, least = Infinity;
    for (const c of this.voices) { if (!c.on) { v = c; break; } if (c.life < least) { least = c.life; v = c; } }
    const sr = sampleRate, m = modes.length / 3;
    let maxT = 0;
    for (let k = 0; k < m; k++) {
      let f = modes[3 * k]; if (f > 1000) f *= tune;
      const t = modes[3 * k + 1], w = (2 * Math.PI * f) / sr, r = Math.exp(-6.91 / (t * sr));
      v.a1[k] = 2 * r * Math.cos(w); v.a2[k] = -r * r; v.g[k] = modes[3 * k + 2] * Math.sin(w);
      v.y1[k] = 0; v.y2[k] = 0;
      if (t > maxT) maxT = t;
    }
    v.m = m; v.on = true; v.delay = this.off; v.pos = 0;
    v.len = Math.max(2, Math.round((pulseMs * sr) / 1000));
    v.amp = amp; v.noise = noise; v.nenv = noise > 0 ? 1 : 0; v.ndec = Math.exp(-1 / (noiseMs * 0.001 * sr)); v.direct = direct; v.pr = 0;
    v.life = Math.round(Math.max(maxT * 1.3, noiseMs * 0.007) * sr) + v.len;
    const p = Math.max(-1, Math.min(1, pan)) * 0.6;
    v.gl = Math.sqrt(0.5 * (1 - p)); v.gr = Math.sqrt(0.5 * (1 + p));
  }

  strike(i, om) {
    const vel = om / 43;
    this.port.postMessage({ t: 'strike', bar: i, v: vel, x: this.x + this.w, line: this.line, shift: this.shift });
    const a = Math.pow(Math.max(0.2, vel), 1.6);
    if (!this.play('strike', 0.85 * a, this.pan[i] * 0.4, this.tune[i], Math.min(1, 0.25 + 0.75 * vel * vel))) this.hit(M.strike, 0.75 * a, this.pan[i] * 0.4, 0.3 / Math.max(0.4, vel * vel), 0.55, this.tune[i], 4.5, 0.55);
    this.wv -= vel * 3;
    if (!this.hold[i]) this.advance();
  }

  step(dt) {
    const N = this.N, th = this.th, om = this.om, st = this.st;
    let busy = false;
    // Pitter-patter: single drops tapping the window, each a little different.
    if (this.rain && Math.random() < this.rain * dt) {
      const r = Math.random();
      this.hit(M.drop, 0.05 + 0.14 * r * r, Math.random() * 2 - 1, 0.25, 0.25, 0.6 + Math.random(), 1.5, 0.25);
    }
    for (let i = 0; i < N; i++) {
      const s = st[i];
      if (s === 0) continue;
      busy = true;
      if (s === 4) continue;
      const prev = th[i];
      if (s === 1) {
        om[i] += 1367 * this.force[i] * dt; th[i] += om[i] * dt;
        if (th[i] >= 0.7) { st[i] = 2; if (!this.smp) this.hit(M.clack, 0.2, this.pan[i], 0.3, 0.4, this.tune[i], 2.5, 0.2); }
      } else if (s === 2) {
        om[i] -= 150 * dt; th[i] += om[i] * dt;
        if (th[i] >= 1) { th[i] = 1; this.strike(i, om[i]); om[i] = Math.min(-8, -0.3 * om[i]); st[i] = 3; }
      } else if (s === 3) {
        om[i] -= 1500 * dt; th[i] += om[i] * dt;
        if (th[i] <= 0) { th[i] = 0; om[i] = 0; st[i] = 0; if (!this.smp) this.hit(M.rest, 0.3, this.pan[i], 0.5, 0.35, 1, 5, 0.12); }
      }
      // Two bars cannot share the type guide.
      if (st[i] !== 0 && st[i] !== 3 && prev < ZONE && th[i] >= ZONE) {
        for (let k = 0; k < N; k++) {
          if (k === i || th[k] <= ZONE || st[k] === 0) continue;
          st[i] = 4; om[i] = 0; th[i] = 0.78 + 0.06 * Math.random();
          if (st[k] !== 4) { st[k] = 4; om[k] = 0; th[k] = Math.max(0.84, Math.min(0.93, th[k])); }
          if (!this.jam) { this.jam = 1; this.port.postMessage({ t: 'jam' }); this.play('jam', 0.9, 0) || this.hit(M.clank, 0.5, 0, 0.3, 0.2, this.tune[i]); }
          else this.hit(M.clank, 0.35, 0, 0.3, 0.2, this.tune[i]);
          break;
        }
      }
    }

    // Carriage: the mainspring pulls it one escapement tooth at a time.
    if (this.mode === 2) {
      // Being wound by hand to a spot on the page.
      busy = true;
      const d = this.gx - this.x, s = 150 * dt;
      if (Math.abs(d) <= s) {
        if (d !== 0) this.play('click', 0.3, 0, 1.2, 1, 0.06);
        this.x = this.n = this.gx; this.v = 0; this.mode = 0;
      } else {
        const px = this.x; this.x += Math.sign(d) * s;
        if (Math.floor(this.x) !== Math.floor(px) && (Math.floor(this.x) & 1)) this.play('click', 0.16, (42 - this.x) / 40, 1.5, 1, 0.045);
      }
    } else if (this.mode === 0) {
      if (this.x < this.n) {
        busy = true;
        this.v += 6000 * dt; this.x += this.v * dt;
        if (this.x >= this.n) {
          if (!this.smp) this.hit(M.tick, 0.1 + 0.2 * Math.min(1, this.v / 110), 0, 0.3, 0.2);
          this.wv += this.v * 0.12; this.x = this.n; this.v = 0;
        }
      } else if (this.x > this.n) {
        busy = true;
        this.x -= 45 * dt;
        if (this.x <= this.n) { this.x = this.n; this.hit(M.tick, 0.15, 0, 0.4, 0.2); }
      }
    } else {
      busy = true;
      this.v = Math.max(this.v - 1400 * dt, -230);
      const px = this.x; this.x += this.v * dt;
      if (Math.floor(this.x) !== Math.floor(px)) {
        const pan = (42 - this.x) / 40;
        if (!this.smp) this.hit(M.ratchet, 0.14, pan, 0.3, 0.3);
        else if (Math.floor(this.x) & 1) this.play('click', 0.2, pan, 1.5 + 0.2 * Math.random(), 1, 0.045);
      }
      if (this.x <= this.n) {
        const hard = Math.min(1, -this.v / 230);
        this.x = this.n; this.wv += this.v * 0.1; this.v = 0; this.mode = 0;
        if (hard > 0.02 && !this.play('thunk', 0.3 + 0.6 * hard, -0.5)) this.hit(M.thunk, 0.3 + 0.7 * hard, -0.5, 0.6, 0.4, 1, 7, 0.2);
      }
    }
    this.wv += (-63165 * this.w - 75 * this.wv) * dt; this.w += this.wv * dt;
    if (Math.abs(this.w) > 1e-4 || Math.abs(this.wv) > 1e-2) busy = true;

    if (this.line !== this.lineT) {
      busy = true;
      const p = this.line, d = dt / 0.09;
      this.line = this.lineT > p ? Math.min(this.lineT, p + d) : Math.max(this.lineT, p - d);
      if (Math.floor(p * 3 + 1e-6) !== Math.floor(this.line * 3 + 1e-6)) this.play('click', 0.45, -0.4, 1.1, 1, 0.09) || this.hit(M.ratchet, 0.22, -0.4, 0.3, 0.3);
    }
    if (this.shift !== this.shiftT) {
      busy = true;
      const d = dt / 0.05;
      this.shift = this.shiftT > this.shift ? Math.min(1, this.shift + d) : Math.max(0, this.shift - d);
      if (this.shift === this.shiftT && !this.play(this.shiftT ? 'shiftdown' : 'shiftup', 0.55, 0)) this.hit(M.shift, 0.6, 0, 0.6, 0.35, 1, 5, 0.15);
    }
    if (this.space > 0) { busy = true; this.space = Math.max(0, this.space - dt / 0.09); }
    if (this.seek && this.mode === 0 && this.line === this.lineT) { this.seek = 0; this.port.postMessage({ t: 'arrived' }); }
    return busy;
  }

  process(_, outputs) {
    const L = outputs[0][0], R = outputs[0][1] || L, n = L.length, dt = STEP / sampleRate;
    let busy = false;
    for (let s = 0; s < n; s += STEP) { this.off = s; if (this.step(dt)) busy = true; }
    this.off = 0;

    for (const v of this.voices) {
      if (!v.on) continue;
      const m = v.m;
      for (let i = v.delay; i < n; i++) {
        let x = 0;
        if (v.pos < v.len) x = (v.amp * (1 - Math.cos((2 * Math.PI * (v.pos + 0.5)) / v.len))) / v.len;
        let y = 0;
        if (v.nenv > 1e-4) {
          const r = Math.random() * 2 - 1;
          x += v.amp * v.noise * v.nenv * r;
          y = v.amp * v.direct * v.nenv * (r - v.pr); v.pr = r; // the snap itself, unfiltered
          v.nenv *= v.ndec;
        }
        v.pos++;
        for (let k = 0; k < m; k++) {
          const yk = v.a1[k] * v.y1[k] + v.a2[k] * v.y2[k] + v.g[k] * x;
          v.y2[k] = v.y1[k]; v.y1[k] = yk; y += yk;
        }
        L[i] += y * v.gl; R[i] += y * v.gr;
      }
      v.life -= n - v.delay; v.delay = 0;
      if (v.life <= 0) v.on = false;
    }

    for (const v of this.sv) {
      if (!v.on) continue;
      const b = v.buf, end = v.end - 1;
      for (let i = v.delay; i < n; i++) {
        const k = v.pos | 0;
        if (k >= end) { v.on = false; break; }
        const f = v.pos - k, x = b[k] + (b[k + 1] - b[k]) * f;
        v.z += v.a * (x - v.z);
        const y = v.z * Math.min(1, (end - v.pos) / 240);
        L[i] += y * v.gl; R[i] += y * v.gr;
        v.pos += v.rate;
      }
      v.delay = 0;
    }

    if (this.quiet) { L.fill(0); if (R !== L) R.fill(0); }

    // A small room, then a soft limit.
    const c = this.combs;
    for (let i = 0; i < n; i++) {
      const dry = (L[i] + R[i]) * 0.5;
      let wl = 0, wr = 0;
      for (let k = 0; k < 6; k++) {
        const cb = c[k], y = cb.b[cb.i];
        cb.lp = y * 0.6 + cb.lp * 0.4;
        cb.b[cb.i] = dry + cb.lp * 0.7;
        if (++cb.i >= cb.b.length) cb.i = 0;
        if (k & 1) wr += y; else wl += y;
      }
      L[i] = Math.tanh((L[i] + wl * 0.035) * 0.42);
      if (R !== L) R[i] = Math.tanh((R[i] + wr * 0.035) * 0.42);
    }

    // Tell the page where everything is.
    this.blocks++;
    if ((busy || this.active) && (this.blocks & 1) === 0) {
      const sn = this.snap, N = this.N;
      sn.set(this.th);
      sn[N] = this.x; sn[N + 1] = this.w; sn[N + 2] = this.line; sn[N + 3] = this.shift;
      sn[N + 4] = this.space; sn[N + 5] = this.jam; sn[N + 6] = this.n; sn[N + 7] = this.mode;
      this.port.postMessage({ t: 'state', s: sn.slice() });
      this.active = busy;
    }
    return true;
  }
}

registerProcessor('typewriter-engine', TypewriterEngine);
