'use strict';
// All sound is synthesised with WebAudio: effects, the engine drone and a tiny
// step-sequenced chiptune per track. Silently does nothing without WebAudio.

const SONGS = {
  title: {
    bpm: 112, root: 60, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 3, 5, 4],
    lead: [[null, null, 4, null, 7, null, 4, null], [null, null, 5, null, 7, null, 5, null], [null, null, 5, null, 9, null, 7, null], [null, null, 6, null, 8, null, 4, null]],
    arp: 2, drums: 'soft', wave: 'triangle',
  },
  meadow: {
    bpm: 152, root: 60, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 4, 5, 3, 0, 4, 3, 4],
    lead: [
      [4, null, 4, 2, 4, null, 7, null], [6, null, 4, null, 1, null, 4, null], [5, null, 5, 4, 5, null, 7, null], [5, null, 3, null, 0, null, 3, 5],
      [7, null, 7, 5, 7, null, 9, null], [8, null, 6, null, 4, null, 6, 8], [7, null, 5, null, 3, null, 5, 7], [8, null, 6, 4, 8, null, null, null],
    ],
    arp: 2, drums: 'rock', wave: 'square',
  },
  desert: {
    bpm: 140, root: 62, scale: [0, 1, 4, 5, 7, 8, 10], prog: [0, 0, 1, 0, 3, 1, 0, 0],
    lead: [
      [0, 1, 2, 1, 0, null, 4, null], [2, 3, 2, 1, 0, null, null, null], [1, 2, 3, 2, 1, null, 5, null], [4, 3, 2, 1, 0, null, null, null],
      [3, null, 5, 4, 3, null, 7, null], [8, 7, 5, 4, 3, null, 1, null], [0, 1, 2, 4, 7, null, 4, 2], [1, 2, 1, 0, 0, null, null, null],
    ],
    arp: 1, drums: 'gallop', wave: 'sawtooth',
  },
  snow: {
    bpm: 134, root: 65, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 5, 3, 4, 0, 2, 3, 4],
    lead: [
      [2, null, 4, null, 7, null, 4, null], [7, null, 5, null, 2, null, 5, null], [5, null, 7, 5, 3, null, 0, null], [4, null, 6, null, 8, null, 6, 4],
      [9, null, 7, null, 4, null, 7, null], [8, null, 6, null, 4, null, 2, null], [7, 5, 3, 5, 7, null, 9, null], [8, null, 6, null, 4, null, null, null],
    ],
    arp: 4, drums: 'soft', wave: 'triangle',
  },
  city: {
    bpm: 128, root: 64, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 2, 6, 0, 5, 2, 6],
    lead: [
      [4, null, null, 2, 4, null, 7, null], [5, null, null, 7, 5, null, 2, null], [4, null, null, 2, 4, null, 6, null], [6, null, 8, null, 6, null, 3, null],
      [7, null, null, 4, 7, null, 9, null], [9, null, 7, null, 5, null, 7, null], [9, null, 6, null, 4, null, 2, null], [6, null, 8, null, 10, null, null, null],
    ],
    arp: 4, drums: 'four', wave: 'sawtooth',
  },
};

const Sfx = {
  ctx: null, ok: false, muted: false,
  master: null, sfxBus: null, musicBus: null, noiseBuf: null,
  listener: { x: 0, y: 0 },
  engine: null,
  song: null, songName: null, step: 0, nextT: 0, tempoMul: 1,

  init() {
    if (this.ctx) return;
    const AC = (typeof window !== 'undefined') && (window.AudioContext || window.webkitAudioContext);
    if (!AC) return;
    try {
      const ctx = this.ctx = new AC();
      this.master = ctx.createGain(); this.master.gain.value = this.muted ? 0 : 0.9; this.master.connect(ctx.destination);
      this.sfxBus = ctx.createGain(); this.sfxBus.gain.value = 0.55; this.sfxBus.connect(this.master);
      this.musicBus = ctx.createGain(); this.musicBus.gain.value = 0.42; this.musicBus.connect(this.master);
      const len = ctx.sampleRate;
      this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this._makeEngine();
      this.ok = true;
    } catch (e) { this.ok = false; }
  },
  resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.9, this.ctx.currentTime, 0.02);
  },

  // ---- primitives
  tone(t, o) {
    const ctx = this.ctx, osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(o.f0, t);
    if (o.f1) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.f1), t + o.dur);
    const v = (o.vol || 0.2), a = o.attack || 0.004;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0008, t + o.dur);
    osc.connect(g); g.connect(o.bus || this.sfxBus);
    osc.start(t); osc.stop(t + o.dur + 0.02);
  },
  noise(t, o) {
    const ctx = this.ctx, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = this.noiseBuf; src.loop = true;
    f.type = o.type || 'lowpass'; f.Q.value = o.q || 0.8;
    f.frequency.setValueAtTime(o.f0, t);
    if (o.f1) f.frequency.exponentialRampToValueAtTime(Math.max(30, o.f1), t + o.dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(o.vol || 0.2, t + (o.attack || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0008, t + o.dur);
    src.connect(f); f.connect(g); g.connect(o.bus || this.sfxBus);
    src.start(t, Math.random() * 0.5); src.stop(t + o.dur + 0.02);
  },
  notes(t, list, o) {
    // list: [semitone offset from A4, start, dur]
    for (const n of list) this.tone(t + n[1], Object.assign({}, o, { f0: 440 * Math.pow(2, n[0] / 12), dur: n[2] }));
  },

  play(name, vol = 1) {
    if (!this.ok || this.muted) return;
    const fn = this.defs[name];
    if (!fn) return;
    try { fn.call(this, this.ctx.currentTime + 0.001, vol); } catch (e) { /* ignore */ }
  },
  at(name, x, y, vol = 1) {
    const d = Math.hypot(x - this.listener.x, y - this.listener.y);
    const v = vol * clamp(1 - d / 560, 0, 1);
    if (v > 0.03) this.play(name, v);
  },

  defs: {
    uiMove(t, v) { this.tone(t, { f0: 660, dur: 0.05, vol: 0.12 * v }); },
    uiSelect(t, v) { this.notes(t, [[3, 0, 0.07], [10, 0.07, 0.14]], { vol: 0.16 * v }); },
    uiBack(t, v) { this.notes(t, [[3, 0, 0.07], [-4, 0.07, 0.12]], { vol: 0.14 * v }); },
    beep(t, v) { this.tone(t, { f0: 440, dur: 0.22, vol: 0.25 * v }); },
    go(t, v) { this.tone(t, { f0: 880, dur: 0.55, vol: 0.28 * v }); this.tone(t, { f0: 1320, dur: 0.55, vol: 0.1 * v, type: 'triangle' }); },
    hop(t, v) { this.tone(t, { f0: 260, f1: 520, dur: 0.09, vol: 0.12 * v, type: 'triangle' }); },
    land(t, v) { this.tone(t, { f0: 120, f1: 60, dur: 0.1, vol: 0.2 * v, type: 'sine' }); this.noise(t, { f0: 500, dur: 0.07, vol: 0.1 * v }); },
    spark1(t, v) { this.tone(t, { f0: 700, f1: 1400, dur: 0.1, vol: 0.12 * v, type: 'triangle' }); },
    spark2(t, v) { this.tone(t, { f0: 900, f1: 1900, dur: 0.12, vol: 0.14 * v, type: 'triangle' }); },
    spark3(t, v) { this.tone(t, { f0: 1100, f1: 2600, dur: 0.16, vol: 0.16 * v, type: 'triangle' }); },
    boost(t, v) {
      this.noise(t, { f0: 400, f1: 3200, dur: 0.5, vol: 0.28 * v, type: 'bandpass', q: 1.2 });
      this.tone(t, { f0: 150, f1: 620, dur: 0.4, vol: 0.14 * v, type: 'sawtooth' });
    },
    pad(t, v) {
      this.notes(t, [[0, 0, 0.06], [7, 0.05, 0.06], [12, 0.1, 0.14]], { vol: 0.14 * v, type: 'square' });
      this.noise(t, { f0: 600, f1: 4000, dur: 0.4, vol: 0.2 * v, type: 'bandpass', q: 1 });
    },
    jump(t, v) { this.tone(t, { f0: 220, f1: 880, dur: 0.3, vol: 0.16 * v, type: 'triangle' }); },
    box(t, v) { this.notes(t, [[5, 0, 0.05], [9, 0.04, 0.05], [12, 0.08, 0.05], [17, 0.12, 0.1]], { vol: 0.13 * v }); this.noise(t, { f0: 5000, dur: 0.12, vol: 0.12 * v, type: 'highpass' }); },
    tick(t, v) { this.tone(t, { f0: 1200, dur: 0.03, vol: 0.09 * v }); },
    item(t, v) { this.notes(t, [[12, 0, 0.08], [16, 0.08, 0.08], [19, 0.16, 0.2]], { vol: 0.16 * v }); },
    bump(t, v) { this.tone(t, { f0: 150, f1: 55, dur: 0.14, vol: 0.3 * v, type: 'sine' }); this.noise(t, { f0: 900, dur: 0.08, vol: 0.16 * v }); },
    crash(t, v) { this.noise(t, { f0: 1800, f1: 200, dur: 0.25, vol: 0.3 * v }); this.tone(t, { f0: 110, f1: 40, dur: 0.22, vol: 0.3 * v, type: 'sine' }); },
    cone(t, v) { this.tone(t, { f0: 520, f1: 260, dur: 0.08, vol: 0.14 * v, type: 'triangle' }); this.noise(t, { f0: 2500, dur: 0.05, vol: 0.1 * v, type: 'highpass' }); },
    spin(t, v) { for (let i = 0; i < 5; i++) this.tone(t + i * 0.09, { f0: 900 - i * 110, f1: 500 - i * 60, dur: 0.09, vol: 0.14 * v, type: 'sawtooth' }); },
    explode(t, v) {
      this.noise(t, { f0: 2600, f1: 90, dur: 0.75, vol: 0.5 * v });
      this.tone(t, { f0: 130, f1: 32, dur: 0.6, vol: 0.45 * v, type: 'sine' });
    },
    rocket(t, v) { this.noise(t, { f0: 500, f1: 5000, dur: 0.45, vol: 0.25 * v, type: 'bandpass', q: 2 }); this.tone(t, { f0: 200, f1: 900, dur: 0.35, vol: 0.12 * v, type: 'sawtooth' }); },
    throw(t, v) { this.noise(t, { f0: 800, f1: 2600, dur: 0.18, vol: 0.2 * v, type: 'bandpass', q: 1.5 }); },
    drop(t, v) { this.tone(t, { f0: 300, f1: 140, dur: 0.14, vol: 0.16 * v, type: 'triangle' }); },
    bounce(t, v) { this.tone(t, { f0: 420, f1: 210, dur: 0.08, vol: 0.18 * v, type: 'sine' }); },
    shield(t, v) { this.notes(t, [[7, 0, 0.1], [12, 0.07, 0.1], [19, 0.14, 0.3]], { vol: 0.13 * v, type: 'sine' }); },
    pop(t, v) { this.noise(t, { f0: 3000, f1: 600, dur: 0.14, vol: 0.3 * v, type: 'bandpass' }); this.tone(t, { f0: 800, f1: 200, dur: 0.12, vol: 0.14 * v, type: 'sine' }); },
    zap(t, v) {
      for (let i = 0; i < 9; i++) this.tone(t + i * 0.035, { f0: 300 + Math.random() * 2200, dur: 0.04, vol: 0.16 * v, type: 'sawtooth' });
      this.noise(t, { f0: 6000, f1: 300, dur: 0.6, vol: 0.4 * v });
    },
    hyper(t, v) { this.notes(t, [[0, 0, 0.06], [4, 0.06, 0.06], [7, 0.12, 0.06], [12, 0.18, 0.06], [16, 0.24, 0.06], [19, 0.3, 0.06], [24, 0.36, 0.25]], { vol: 0.15 * v }); },
    warn(t, v) { this.notes(t, [[10, 0, 0.1], [4, 0.12, 0.1], [10, 0.24, 0.1], [4, 0.36, 0.1]], { vol: 0.16 * v, type: 'sawtooth' }); },
    splash(t, v) { this.noise(t, { f0: 3500, f1: 300, dur: 0.5, vol: 0.32 * v }); },
    lap(t, v) { this.notes(t, [[7, 0, 0.09], [12, 0.09, 0.09], [19, 0.18, 0.25]], { vol: 0.18 * v }); },
    final(t, v) { this.notes(t, [[3, 0, 0.1], [3, 0.12, 0.1], [3, 0.24, 0.1], [10, 0.36, 0.15], [7, 0.52, 0.1], [15, 0.64, 0.4]], { vol: 0.18 * v }); },
    finish(t, v) {
      this.notes(t, [[3, 0, 0.14], [7, 0.14, 0.14], [10, 0.28, 0.14], [15, 0.42, 0.28], [10, 0.72, 0.12], [15, 0.86, 0.6]], { vol: 0.2 * v });
      this.notes(t, [[-9, 0, 0.4], [-2, 0.42, 0.4], [-9, 0.86, 0.6]], { vol: 0.16 * v, type: 'triangle' });
    },
    lose(t, v) { this.notes(t, [[3, 0, 0.2], [2, 0.2, 0.2], [0, 0.4, 0.2], [-4, 0.6, 0.6]], { vol: 0.18 * v, type: 'triangle' }); },
    rescue(t, v) { this.notes(t, [[12, 0, 0.08], [7, 0.1, 0.08], [12, 0.2, 0.08], [7, 0.3, 0.08]], { vol: 0.12 * v, type: 'triangle' }); },
    oil(t, v) { this.tone(t, { f0: 180, f1: 420, dur: 0.18, vol: 0.14 * v, type: 'sine' }); },
    draft(t, v) { this.noise(t, { f0: 900, f1: 2400, dur: 0.3, vol: 0.12 * v, type: 'bandpass', q: 2 }); },
  },

  // ---- engine + tyre squeal, driven every frame by the player's kart
  _makeEngine() {
    const ctx = this.ctx;
    const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    o1.type = 'sawtooth'; o2.type = 'square';
    lp.type = 'lowpass'; lp.frequency.value = 500; g.gain.value = 0;
    const sub = ctx.createGain(); sub.gain.value = 0.4;      // keep the low octave under the main note
    o1.connect(lp); o2.connect(sub); sub.connect(lp); lp.connect(g); g.connect(this.master);
    o1.start(); o2.start();
    const ns = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain();
    ns.buffer = this.noiseBuf; ns.loop = true;
    bp.type = 'bandpass'; bp.frequency.value = 1900; bp.Q.value = 5; ng.gain.value = 0;
    ns.connect(bp); bp.connect(ng); ng.connect(this.master);
    ns.start();
    this.engine = { o1, o2, lp, g, ng, bp };
  },
  updateEngine(on, ratio, throttle, drifting, offroad, boosting) {
    if (!this.ok) return;
    const e = this.engine, t = this.ctx.currentTime;
    if (!on) { e.g.gain.setTargetAtTime(0, t, 0.05); e.ng.gain.setTargetAtTime(0, t, 0.05); return; }
    const gear = Math.min(0.999, Math.max(0, ratio)) * 3;
    const inGear = gear - Math.floor(gear);
    const f = 78 + Math.floor(gear) * 24 + inGear * 62 + (boosting ? 30 : 0);
    e.o1.frequency.setTargetAtTime(f, t, 0.04);
    e.o2.frequency.setTargetAtTime(f * 0.5, t, 0.04);
    e.lp.frequency.setTargetAtTime(380 + ratio * 1300 + throttle * 300, t, 0.05);
    e.g.gain.setTargetAtTime(0.02 + throttle * 0.018 + ratio * 0.012, t, 0.06);
    e.bp.frequency.setTargetAtTime(offroad ? 700 : 1900, t, 0.05);
    e.ng.gain.setTargetAtTime(drifting ? 0.05 : (offroad && ratio > 0.15 ? 0.035 : 0), t, 0.04);
  },

  // ---- music
  music(name, tempoMul = 1) {
    this.tempoMul = tempoMul;
    if (name === this.songName) return;
    this.songName = name;
    this.song = name ? SONGS[name] : null;
    this.step = 0;
    this.nextT = this.ctx ? this.ctx.currentTime + 0.08 : 0;
  },
  tickMusic() {
    if (!this.ok || !this.song) return;
    const ctx = this.ctx, s = this.song;
    if (this.nextT < ctx.currentTime - 0.3) this.nextT = ctx.currentTime + 0.05;
    const stepDur = 60 / (s.bpm * this.tempoMul) / 4;
    while (this.nextT < ctx.currentTime + 0.14) {
      if (!this.muted) this._step(s, this.step, this.nextT, stepDur);
      this.step++;
      this.nextT += stepDur;
    }
  },
  _freq(s, deg, oct) {
    const n = s.scale.length;
    const semi = s.root + s.scale[mod(deg, n)] + 12 * Math.floor(deg / n) + 12 * (oct || 0);
    return 440 * Math.pow(2, (semi - 69) / 12);
  },
  _step(s, step, t, sd) {
    const bars = s.prog.length, bar = Math.floor(step / 16) % bars, st = step % 16;
    const chord = s.prog[bar], bus = this.musicBus;
    // bass
    if (st === 0 || st === 6 || st === 8 || st === 11 || st === 14) {
      const up = (st === 6 || st === 14) ? 1 : 0;
      this.tone(t, { f0: this._freq(s, chord, -2 + up), dur: sd * 2.6, vol: 0.34, type: 'triangle', bus });
    }
    // arpeggio
    if (st % s.arp === 0) {
      const k = (st / s.arp) | 0, tones = [0, 2, 4, 2];
      this.tone(t, { f0: this._freq(s, chord + tones[k % 4], k % 8 >= 4 ? 1 : 0), dur: sd * s.arp * 0.9, vol: 0.07, type: 'square', bus });
    }
    // lead
    if (st % 2 === 0) {
      const lead = s.lead[bar % s.lead.length], d = lead[st / 2];
      if (d !== null && d !== undefined) {
        let hold = 1;
        while (st / 2 + hold < 8 && lead[st / 2 + hold] === null) hold++;
        this.tone(t, { f0: this._freq(s, d, 0), dur: sd * 2 * hold * 0.92, vol: s.wave === 'triangle' ? 0.26 : 0.12, type: s.wave, bus, attack: 0.008 });
      }
    }
    // drums
    const dr = s.drums;
    const kick = dr === 'four' ? (st % 4 === 0) : dr === 'gallop' ? (st === 0 || st === 3 || st === 8 || st === 11) : (st === 0 || st === 8 || (dr === 'rock' && st === 10));
    const snare = dr === 'soft' ? (st === 8) : (st === 4 || st === 12);
    if (kick) this.tone(t, { f0: 150, f1: 42, dur: 0.12, vol: dr === 'soft' ? 0.3 : 0.5, type: 'sine', bus });
    if (snare) this.noise(t, { f0: 2400, dur: 0.09, vol: dr === 'soft' ? 0.1 : 0.22, type: 'bandpass', q: 0.7, bus });
    if (st % 2 === 0) this.noise(t, { f0: 8000, dur: 0.03, vol: st % 4 === 2 ? 0.09 : 0.05, type: 'highpass', bus });
  },
};
