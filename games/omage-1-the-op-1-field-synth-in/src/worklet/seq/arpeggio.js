// Arpeggio: steps through the held notes on the beat grid.
// StepClock and Gates are also used by the other grid sequencers (endless, finger).
import { NOTE_BEATS, TRIGGERS } from '../../shared/defs/seq-arpeggio.js';

const EPS = 1e-9;
/** Shortest note a sequencer plays, in frames. */
export const MIN_GATE = 256;

/** Beat at which grid step k starts: steps of `len` beats, every second one moved by swing (0.5 = straight). */
export function stepBeat(k, len, swing) {
  const odd = k & 1;
  return (k - odd) * len + (odd ? 2 * len * swing : 0);
}

/**
 * Step clock locked to the host beat, so it cannot drift. Per block: begin(), then due() until it
 * returns -1. After restart() the first step fires at once and stands in for the nearest grid step.
 * A jump of the beat (tape sync) or a new step length re-locks without a burst of steps.
 */
export class StepClock {
  constructor() {
    this.next = 0; this.step = -1; this.len = 0; this.swing = 0.5; this.fresh = true; this.now = false;
    this.b0 = 0; this.b1 = 0; this.inc = 0; this.n = 0;
  }
  restart() { this.fresh = true; }
  begin(n, clk, len, swing) {
    if (!(len > 0)) len = 0.25;
    if (!(swing > 0.05 && swing < 0.95)) swing = 0.5;
    const b0 = clk.beat, inc = clk.beatInc > 0 ? clk.beatInc : 0;
    this.b0 = b0; this.b1 = b0 + n * inc; this.inc = inc; this.n = n;
    let k = 2 * Math.floor(b0 / (2 * len));
    while (stepBeat(k, len, swing) < b0 - EPS) k++;          // first step at or after the block start
    if (this.fresh) {
      this.fresh = false; this.len = len; this.swing = swing;
      const early = stepBeat(k, len, swing) - b0 <= b0 - stepBeat(k - 1, len, swing);
      this.step = early ? k : k - 1; this.next = this.step + 1; this.now = true;
    } else if (len !== this.len) { this.len = len; this.swing = swing; this.next = k; }
    else if (swing !== this.swing) { this.swing = swing; this.next = k > this.step ? k : this.step + 1; }
    else if (this.next < k - 1 || this.next > k + 1) this.next = k;
  }
  /** Frame offset of the next step that starts in this block, or -1. `step` is then its grid index. */
  due() {
    if (this.now) { this.now = false; return 0; }
    const at = stepBeat(this.next, this.len, this.swing);
    if (at >= this.b1) return -1;
    this.step = this.next++;
    const off = this.inc > 0 ? Math.floor((at - this.b0) / this.inc) : 0;
    return off < 0 ? 0 : off >= this.n ? this.n - 1 : off;
  }
}

/** The notes a sequencer has started, each with the frames left until its note-off. */
export class Gates {
  constructor(cap = 24) { this.cap = cap; this.note = new Int16Array(cap); this.left = new Float64Array(cap); this.n = 0; }
  _drop(i) { const last = --this.n; this.note[i] = this.note[last]; this.left[i] = this.left[last]; }
  /** Start a note that lasts `frames`. A note that still sounds is released first. */
  on(out, note, vel, frames, offset) {
    if (!(note >= 0 && note <= 127)) return;
    for (let i = 0; i < this.n; i++) if (this.note[i] === note) { out.noteOff(note, offset); this._drop(i); break; }
    if (this.n === this.cap) { out.noteOff(this.note[0], offset); this._drop(0); }
    out.noteOn(note, vel, offset);
    this.note[this.n] = note; this.left[this.n] = frames > MIN_GATE ? frames : MIN_GATE; this.n++;
  }
  /** Advance by n frames and release what has run out. */
  run(out, n) {
    for (let i = this.n - 1; i >= 0; i--) if ((this.left[i] -= n) <= 0) { out.noteOff(this.note[i], 0); this._drop(i); }
  }
  /** Release everything now. */
  clear(out) { for (let i = 0; i < this.n; i++) out.noteOff(this.note[i], 0); this.n = 0; }
}

const MAXN = 16;                  // notes in one arpeggio
const DOWN = 1, UPDN = 2, PLAYED = 3, RANDOM = 4, ALL = 5;
const PAT = TRIGGERS.map((s) => Uint8Array.from(s, (ch) => (ch === 'x' ? 1 : 0)));
const fit = (n) => { while (n > 127) n -= 12; return n; };

export default class Arpeggio {
  constructor(sr) {
    this.sr = sr; this.dirty = false;
    this.clock = new StepClock(); this.gates = new Gates(24);
    this.phys = new Uint8Array(128); this.vel = new Float32Array(128); this.down = 0;   // keys that are down
    this.order = new Int16Array(MAXN); this.sorted = new Int16Array(MAXN); this.count = 0; // the notes, as played and by pitch
    this.hold = false; this.idx = 0; this.pos = 0; this.seed = 0x2f6e2b1; this.last = -1;
    this.cur = -1; this.sound = -1; this.trig = -1;
  }
  setData() {}
  getData() { return null; }

  _has(note) { for (let i = 0; i < this.count; i++) if (this.order[i] === note) return true; return false; }
  _sort() {
    const s = this.sorted, m = this.count;
    for (let i = 0; i < m; i++) {
      const v = this.order[i];
      let j = i - 1;
      while (j >= 0 && s[j] > v) { s[j + 1] = s[j]; j--; }
      s[j + 1] = v;
    }
  }
  _remove(note) {
    let j = 0;
    for (let i = 0; i < this.count; i++) if (this.order[i] !== note) this.order[j++] = this.order[i];
    this.count = j; this._sort();
  }

  keyDown(note, vel) {
    note |= 0;
    if (note < 0 || note > 127) return;
    let replaced = false;
    if (this.hold && this.down === 0 && this.count > 0) { this.count = 0; this.idx = 0; replaced = true; } // a new chord replaces the latched one
    if (!this.phys[note]) { this.phys[note] = 1; this.down++; }
    this.vel[note] = vel > 0 ? vel : 0.8;
    if (this._has(note) || this.count === MAXN) return;
    if (this.count === 0 && !replaced) { this.clock.restart(); this.idx = 0; this.pos = 0; }
    this.order[this.count++] = note; this._sort();
  }
  keyUp(note) {
    note |= 0;
    if (note < 0 || note > 127 || !this.phys[note]) return;
    this.phys[note] = 0; this.down--;
    if (!this.hold) this._remove(note);
  }

  process(n, p, clk, out) {
    const hold = p.hold >= 0.5;
    if (this.hold && !hold) {
      // hold released: only the keys that are still down remain
      let j = 0;
      for (let i = 0; i < this.count; i++) if (this.phys[this.order[i]]) this.order[j++] = this.order[i];
      this.count = j; this._sort();
    }
    this.hold = hold;
    this.gates.run(out, n);
    if (this.count === 0) { this.trig = -1; if (this.gates.n === 0) { this.cur = -1; this.sound = -1; } return; }
    const len = NOTE_BEATS[p.value] || 0.5, swing = (p.swing >= 50 ? p.swing : 50) / 100;
    this.clock.begin(n, clk, len, swing);
    let guard = 8;
    for (let off = this.clock.due(); off >= 0 && guard-- > 0; off = this.clock.due()) this._step(off, len, p, clk, out);
  }

  _rnd() { this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0; return this.seed >>> 8; }

  _step(off, len, p, clk, out) {
    const pat = PAT[p.pattern] || PAT[0], pi = this.pos % pat.length;
    this.pos = (pi + 1) % pat.length; this.trig = pi;
    if (!pat[pi]) { if (p.rest >= 0.5) this.idx++; return; }
    const inc = clk.beatInc > 0 ? clk.beatInc : clk.bpm / 60 / this.sr;
    const frames = ((len / inc) * (p.length >= 1 ? p.length : 12)) / 24;
    const m = this.count, type = p.type | 0, mode = p.mode | 0, idx = this.idx++;
    if (mode === ALL) {
      const oct = type === 4 ? idx & 1 : type > 1 ? idx % type : 0;
      for (let i = 0; i < m; i++) this.gates.on(out, fit(this.sorted[i] + 12 * oct), this.vel[this.sorted[i]], frames, off);
      this.cur = -2; this.sound = fit(this.sorted[0] + 12 * oct);
      return;
    }
    // the notes spread over the octaves of the type, then one position picked by the mode
    const total = type === 4 ? 2 * m : type > 1 ? m * type : m;
    let j;
    if (mode === DOWN) j = total - 1 - (idx % total);
    else if (mode === UPDN) { const per = total > 1 ? 2 * total - 2 : 1; j = idx % per; if (j >= total) j = per - j; }
    else if (mode === RANDOM) { j = this._rnd() % total; if (total > 1 && j === this.last) j = (j + 1) % total; this.last = j; }
    else j = idx % total;
    const list = mode === PLAYED ? this.order : this.sorted;
    const src = type === 4 ? list[j >> 1] : list[j % m];
    const note = fit(src + 12 * (type === 4 ? j & 1 : (j / m) | 0));
    this.gates.on(out, note, this.vel[src], frames, off);
    this.cur = src; this.sound = note;
  }

  /** notes: the arpeggio by pitch; cur: the one playing (-2 all, -1 none); sound: the pitch heard; step: trigger pattern position. */
  view() {
    const notes = new Array(this.count);
    for (let i = 0; i < this.count; i++) notes[i] = this.sorted[i];
    return { notes, cur: this.gates.n ? this.cur : -1, sound: this.gates.n ? this.sound : -1, step: this.trig, latched: this.count > 0 && this.down === 0 };
  }

  stop(out) {
    this.gates.clear(out);
    this.phys.fill(0); this.down = 0; this.count = 0; this.cur = -1; this.sound = -1; this.trig = -1;
  }
}
