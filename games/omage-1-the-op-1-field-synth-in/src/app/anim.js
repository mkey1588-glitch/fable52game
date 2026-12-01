// Shared animation signals for the display. Telemetry arrives about 34 times a second and in steps;
// screens draw at the display rate, so everything here is smoothed or extrapolated per frame.
// One instance lives at app.anim; module and sequencer screens also receive it as c.a with helpers
// (c.ease, c.spring, c.hl) scoped to the screen.
//
//   a.t, a.dt            time and frame delta in seconds
//   a.level              level of the live instrument, 0..1, fast attack / slow release (follows the sound)
//   a.out                master output level, same ballistics
//   a.env                amp envelope of the newest voice, 0..1, smoothed
//   a.lfo                lfo output -1..1, smoothed
//   a.beat               beat position in quarter notes, extrapolated between telemetry frames
//   a.bpm
//   a.notes              MIDI notes currently sounding (array, read only)
//   a.hit                seconds since the last note-on (Infinity before the first); a.hitVel 0..1; a.hitNote
//   a.kick               1 at a note-on, decaying to 0 in about 150 ms (for flashes, punches, plucks)
//   a.scope              Float array of the latest live waveform (may be null before audio starts)
//   a.tapeSec            tape position in seconds, extrapolated while the tape moves
//   a.touch[i]           seconds since encoder i was last turned (Infinity if never on this screen)
//   a.hl[i]              1 right after encoder i is turned, easing to 0 over about a second (value highlight)
//   a.dir[i]             direction of the last turn of encoder i: -1, 0, 1
//   a.ease(key, target, tau = 0.08)                value gliding towards target (exponential, tau seconds)
//   a.spring(key, target, freq = 6, damp = 0.5)    value following target like a needle: lag and overshoot
//   a.pulse(period, phase = 0)                     0..1 sawtooth locked to the beat (period in quarter notes)

const now = () => performance.now() / 1000;

export class Anim {
  constructor(app) {
    this.app = app;
    this.t = 0; this.dt = 0.016;
    this.level = 0; this.out = 0; this.env = 0; this.lfo = 0;
    this.beat = 0; this.bpm = 120;
    this.notes = []; this.hit = Infinity; this.hitVel = 0; this.hitNote = 60; this.kick = 0;
    this.scope = null; this.tapeSec = 0;
    this.touch = [Infinity, Infinity, Infinity, Infinity];
    this.hl = [0, 0, 0, 0]; this.dir = [0, 0, 0, 0];
    this._hitAt = -Infinity; this._touchAt = [-Infinity, -Infinity, -Infinity, -Infinity];
    this._eased = new Map(); this._springs = new Map();
    this._teleAt = 0; this._tele = null; this._last = 0;
    this._scopeKey = null;
  }

  /** Telemetry frame arrived (called by the controller). */
  onTele(tele) {
    this._tele = tele; this._teleAt = now();
    const ev = tele.noteEvents;
    if (ev) for (let i = 0; i + 2 < ev.length; i += 3) if (ev[i + 2] === 1) this.noteOn(ev[i + 1], 0.8); // sequencer notes
  }

  noteOn(note, vel = 0.8) { this._hitAt = now(); this.hitVel = vel; this.hitNote = note; this.kick = 1; }

  /** Encoder i was turned on the current screen. */
  turned(i, ticks) { this._touchAt[i] = now(); this.hl[i] = 1; this.dir[i] = ticks > 0 ? 1 : ticks < 0 ? -1 : 0; }

  /** The screen changed: forget per-screen state so highlights and eased values do not leak across screens. */
  reset() {
    for (let i = 0; i < 4; i++) { this._touchAt[i] = -Infinity; this.hl[i] = 0; this.dir[i] = 0; }
    this._eased.clear(); this._springs.clear();
  }

  /** Advance one display frame. */
  frame() {
    const n = now();
    const dt = this._last ? Math.min(0.1, Math.max(0.001, n - this._last)) : 0.016;
    this._last = n; this.t = n; this.dt = dt;
    const tele = this._tele, age = Math.min(0.25, n - this._teleAt);
    const follow = (cur, target, up, down) => cur + (target - cur) * (1 - Math.exp(-dt / (target > cur ? up : down)));
    if (tele) {
      this.level = follow(this.level, Math.min(1, tele.instPeak || 0), 0.008, 0.18);
      this.out = follow(this.out, Math.min(1, Math.max(tele.out[0], tele.out[1])), 0.008, 0.25);
      this.env = follow(this.env, tele.env || 0, 0.02, 0.06);
      this.lfo = follow(this.lfo, tele.lfo || 0, 0.03, 0.03);
      this.bpm = tele.bpm || 120;
      this.beat = (tele.beat || 0) + (age * this.bpm) / 60;
      this.notes = tele.notes || this.notes;
      this.scope = tele.scope || this.scope;
      const tp = tele.tape;
      if (tp) this.tapeSec = (tp.sec || 0) + (tp.playing ? age * (tp.speed || 1) * (tp.reverse ? -1 : 1) : 0);
    } else {
      this.level = follow(this.level, 0, 0.01, 0.18); this.out = follow(this.out, 0, 0.01, 0.25); this.env = follow(this.env, 0, 0.02, 0.06);
    }
    this.hit = n - this._hitAt;
    this.kick = this.hit < 1 ? Math.exp(-this.hit / 0.05) : 0;
    for (let i = 0; i < 4; i++) {
      this.touch[i] = n - this._touchAt[i];
      // hold the highlight for a moment, then ease out
      this.hl[i] = this.touch[i] < 0.45 ? 1 : Math.max(0, 1 - (this.touch[i] - 0.45) / 0.6);
    }
  }

  ease(key, target, tau = 0.08) {
    const m = this._eased;
    let v = m.get(key);
    if (v === undefined || !Number.isFinite(v)) v = target;
    else v += (target - v) * (1 - Math.exp(-this.dt / tau));
    if (Math.abs(target - v) < 1e-4) v = target;
    m.set(key, v);
    return v;
  }

  spring(key, target, freq = 6, damp = 0.5) {
    const m = this._springs;
    let s = m.get(key);
    if (!s) { s = { x: target, v: 0 }; m.set(key, s); }
    // semi-implicit Euler, sub-stepped so it stays stable on slow frames
    const w = 2 * Math.PI * freq, steps = Math.max(1, Math.ceil(this.dt / 0.008)), h = this.dt / steps;
    for (let i = 0; i < steps; i++) { s.v += (-w * w * (s.x - target) - 2 * damp * w * s.v) * h; s.x += s.v * h; }
    if (!Number.isFinite(s.x)) { s.x = target; s.v = 0; }
    return s.x;
  }

  pulse(period = 1, phase = 0) {
    const x = this.beat / period + phase;
    return x - Math.floor(x);
  }
}
