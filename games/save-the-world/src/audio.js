// All sound is made on the fly with WebAudio, so there are no files to load.
export class Sound {
  constructor() { this.ctx = null; }

  init() {
    if (this.ctx) return;
    const C = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.out = C.createGain(); this.out.gain.value = 0.8;
    const comp = C.createDynamicsCompressor();
    this.out.connect(comp); comp.connect(C.destination);
    const len = C.sampleRate * 2;
    this.noise = C.createBuffer(1, len, C.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    // city bed: a low traffic rumble under everything
    this.samples = {};
    for (const n of ['keys', 'hop', 'send', 'done']) fetch(`assets/sfx/${n}.wav`).then(r => r.arrayBuffer()).then(b => C.decodeAudioData(b)).then(b => { this.samples[n] = b; }).catch(() => {});
    this.bed = C.createGain(); this.bed.connect(this.out);
    for (const [f, q, gain] of [[180, 0.7, 0.16], [900, 0.6, 0.018]]) {
      const s = C.createBufferSource(); s.buffer = this.noise; s.loop = true;
      const fl = C.createBiquadFilter(); fl.type = f < 400 ? 'lowpass' : 'bandpass'; fl.frequency.value = f; fl.Q.value = q;
      const gn = C.createGain(); gn.gain.value = gain;
      s.connect(fl); fl.connect(gn); gn.connect(this.bed); s.start();
    }
  }

  // How much of the street you hear: faint from inside the room, full outside.
  setBed(v) { if (this.ctx) this.bed.gain.setTargetAtTime(v, this.ctx.currentTime, 0.4); }

  _noise(dur, f0, f1, gain, type = 'lowpass') {
    const C = this.ctx; if (!C) return;
    const t = C.currentTime;
    const s = C.createBufferSource(); s.buffer = this.noise;
    const fl = C.createBiquadFilter(); fl.type = type;
    fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(f1, 30), t + dur);
    const g = C.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(this.out);
    s.start(t, Math.random()); s.stop(t + dur + 0.02);
  }

  _tone(f0, f1, dur, gain, type = 'square', delay = 0) {
    const C = this.ctx; if (!C) return;
    const t = C.currentTime + delay;
    const o = C.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(f1, 20), t + dur);
    const g = C.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.out); o.start(t); o.stop(t + dur + 0.02);
  }

  // Room sounds are real recordings from Mercy's own SFX library (assets/sfx).
  // keys.wav holds 16 single keystrokes cut from a real typing take, one every 0.2 s.
  _play(name, gain, offset = 0, dur, rate = 1) {
    const C = this.ctx, b = this.samples[name]; if (!C || !b) return;
    const s = C.createBufferSource(); s.buffer = b; s.playbackRate.value = rate;
    const g = C.createGain(); g.gain.value = gain;
    s.connect(g); g.connect(this.out); s.start(C.currentTime, offset, dur);
  }
  key(ch) { this._play('keys', ch === ' ' || ch === '\n' ? 1 : 0.8, (Math.random() * 16 | 0) * 0.2, 0.19, 0.95 + Math.random() * 0.1); }
  hop(h = 0.03) { this._play('hop', Math.min(0.5, 0.15 + h * 3), 0, undefined, 1.1 + Math.random() * 0.2); }
  send() { this._play('send', 0.5); }
  done() { this._play('done', 0.7); }
  clang() { const r = Math.random(); this._tone(1500 + r * 900, 700, 0.07, 0.13, 'triangle'); this._noise(0.05, 5000, 1500, 0.16, 'bandpass'); }
  glass() { this._noise(0.22, 9000, 3500, 0.3, 'highpass'); [3100, 4300, 5200].forEach((f, i) => this._tone(f + Math.random() * 500, f * 0.8, 0.09, 0.05, 'triangle', i * 0.025)); }
  smash() { this._noise(0.5, 2600, 150, 0.9); this._noise(0.35, 9000, 2500, 0.35, 'highpass'); this._tone(110, 38, 0.4, 0.6, 'sine'); }
  shot() { this._noise(0.17, 4200, 400, 0.9); this._tone(160, 45, 0.12, 0.5, 'sine'); }
  enemyShot(d) { const g = Math.min(0.55, 1.4 / (1 + d * 0.14)); this._noise(0.2, 2600, 300, g); this._tone(120, 40, 0.1, g * 0.5, 'sine'); }
  horn(d) { const g = Math.min(0.22, 1.2 / (1 + d * 0.2)); this._tone(392, 388, 0.32, g); this._tone(494, 490, 0.32, g * 0.8); }
  step() { this._noise(0.05, 520, 200, 0.1); }
  hit() { this._tone(1500, 900, 0.05, 0.16, 'triangle'); }
  kill() { this._tone(700, 1200, 0.1, 0.2, 'triangle'); }
  hurt() { this._noise(0.14, 320, 100, 0.6); }
  empty() { this._tone(900, 700, 0.03, 0.1, 'square'); }
  reload() { this._tone(520, 300, 0.04, 0.14); this._tone(700, 420, 0.05, 0.16, 'square', 0.9); }
  pickup() { this._tone(660, 660, 0.09, 0.16, 'triangle'); this._tone(990, 990, 0.14, 0.16, 'triangle', 0.09); }
  win() { [523, 659, 784, 1047].forEach((f, i) => this._tone(f, f, 0.3, 0.18, 'triangle', i * 0.14)); }
}
