// Endless: notes are step-recorded into one long line; holding a key plays the line on the beat grid,
// transposed so that the first recorded note lands on the key. With nothing recorded the key itself repeats.
//
// Commands: rec {note, start?}  append a note (start: begin a new line)
//           manual {ticks}      step through the line by hand
//           clear               forget the line
import { NOTE_BEATS } from '../../shared/defs/seq-arpeggio.js';
import { PATTERNS, MAX_NOTES } from '../../shared/defs/seq-endless.js';
import { StepClock, Gates } from './arpeggio.js';

const REV = 1, PEND = 2, RND = 3;
const KEYS = 16;
const GATE = 0.5;                 // note length as a part of the step
const PAT = PATTERNS.map((s) => Uint8Array.from(s, (ch) => (ch === 'x' ? 1 : 0)));
const fold = (n) => { while (n > 127) n -= 12; while (n < 0) n += 12; return n; };

export default class Endless {
  constructor(sr) {
    this.sr = sr; this.dirty = false;
    this.clock = new StepClock(); this.gates = new Gates(16);
    this.seq = new Int16Array(MAX_NOTES); this.count = 0;
    this.keys = new Int16Array(KEYS); this.nkeys = 0;      // keys that are down, newest last
    this.key = 60; this.vel = 0.8; this.tr = 0;
    this.running = false; this.latched = false; this.hold = false; this.begin = false; this.seen = false;
    this.pos = 0; this.dir = 1; this.ppos = 0; this.seed = 0x51f15e7;
    this.at = -1; this.note = -1; this.trig = -1;
  }

  setData(d) {
    this.count = 0; this.pos = 0; this.at = -1;
    const a = d && Array.isArray(d.notes) ? d.notes : null;
    if (!a) return;
    for (let i = 0; i < a.length && this.count < MAX_NOTES; i++) {
      const v = a[i];
      if (typeof v === 'number' && v >= 0 && v <= 127) this.seq[this.count++] = v | 0;
    }
  }
  getData() { return { notes: Array.from(this.seq.subarray(0, this.count)) }; }

  _transpose() { this.tr = this.count ? this.key - this.seq[0] : 0; }

  keyDown(note, vel) {
    note |= 0;
    if (note < 0 || note > 127) return;
    for (let i = 0; i < this.nkeys; i++) if (this.keys[i] === note) return;
    if (this.nkeys === KEYS) { for (let i = 1; i < KEYS; i++) this.keys[i - 1] = this.keys[i]; this.nkeys--; }
    this.keys[this.nkeys++] = note;
    this.key = note; this.vel = vel > 0 ? vel : 0.8; this._transpose();
    this.latched = false;
    if (!this.running) { this.running = true; this.begin = true; this.clock.restart(); }
  }
  keyUp(note) {
    note |= 0;
    let j = 0;
    for (let i = 0; i < this.nkeys; i++) if (this.keys[i] !== note) this.keys[j++] = this.keys[i];
    if (j === this.nkeys) return;
    this.nkeys = j;
    if (j > 0) { this.key = this.keys[j - 1]; this._transpose(); }
    else if (this.hold && this.running) this.latched = true;
    else this.running = false;
  }

  process(n, p, clk, out) {
    this.seen = true;
    const hold = p.hold >= 0.5;
    if (!hold && this.latched) { this.latched = false; this.running = false; }
    this.hold = hold;
    this.gates.run(out, n);
    if (!this.running) { this.trig = -1; return; }
    if (this.begin) {
      this.begin = false; this.ppos = 0; this.dir = 1;
      this.pos = (p.direction | 0) === REV && this.count ? this.count - 1 : 0;
    }
    const len = NOTE_BEATS[p.value] || 0.5, swing = (p.swing >= 50 ? p.swing : 50) / 100;
    this.clock.begin(n, clk, len, swing);
    let guard = 8;
    for (let off = this.clock.due(); off >= 0 && guard-- > 0; off = this.clock.due()) this._step(off, len, p, clk, out);
  }

  _step(off, len, p, clk, out) {
    const pat = PAT[p.pattern] || PAT[0], L = pat.length, pi = this.ppos % L;
    this.ppos = (pi + 1) % L; this.trig = pi;
    if (!pat[(pi + (p.rotate | 0)) % L]) return;             // a rest: the line waits
    const cnt = this.count;
    let note = this.key;
    if (cnt > 0) {
      const i = this.pos < cnt ? this.pos : 0, d = p.direction | 0;
      note = this.seq[i] + this.tr; this.at = i;
      if (d === REV) this.pos = i > 0 ? i - 1 : cnt - 1;
      else if (d === PEND) {
        if (cnt < 2) this.pos = 0;
        else { if (i + this.dir >= cnt || i + this.dir < 0) this.dir = -this.dir; this.pos = i + this.dir; }
      } else if (d === RND) { this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0; this.pos = (this.seed >>> 8) % cnt; }
      else this.pos = i + 1 < cnt ? i + 1 : 0;
    } else this.at = -1;
    const inc = clk.beatInc > 0 ? clk.beatInc : clk.bpm / 60 / this.sr;
    note = fold(note);
    this.gates.on(out, note, this.vel, (len / inc) * GATE, off);
    this.note = note;
  }

  command(name, msg, out) {
    if (name === 'rec') {
      const note = msg.note | 0;
      if (!(msg.note >= 0 && msg.note <= 127)) return;
      if (msg.start) { this.count = 0; this.pos = 0; this.running = false; this.latched = false; }
      if (this.count < MAX_NOTES) { this.seq[this.count++] = note; this.at = this.count - 1; }
      this.dirty = true;
      if (this.seen && out) { this.gates.on(out, note, 0.8, 0.22 * this.sr, 0); this.note = note; }
    } else if (name === 'manual') {
      const cnt = this.count, t = msg.ticks | 0;
      if (!cnt || !t) return;
      const i = (((this.at + t) % cnt) + cnt) % cnt;
      this.at = i; this.pos = i + 1 < cnt ? i + 1 : 0;
      if (this.seen && out) { this.note = fold(this.seq[i] + this.tr); this.gates.on(out, this.note, this.vel, 0.3 * this.sr, 0); }
    } else if (name === 'clear') {
      this.count = 0; this.pos = 0; this.at = -1; this.dirty = true;
    }
  }

  /** n: notes recorded; at: index of the note last played; note: pitch heard now (-1 none); step: trigger pattern position. */
  view() {
    return { n: this.count, at: this.at, note: this.gates.n ? this.note : -1, run: this.running, step: this.trig, tr: this.tr, latched: this.latched };
  }

  stop(out) {
    this.gates.clear(out);
    this.nkeys = 0; this.running = false; this.latched = false; this.trig = -1; this.seen = false;
  }
}
