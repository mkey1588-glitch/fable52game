// Pattern sequencer: 16 steps, up to 8 notes per step (MIDI notes; the 24 keys are the rows).
//
// Timing is derived from the clock, never counted: 16th number k = floor(beat * 4) always plays the
// same pattern position, so the pattern cannot drift and both instruments stay in phase. Swing delays
// the odd 16ths. The pattern runs while hold is on.
//   stopped: a key toggles its note on the cursor step (and sounds while held)
//   running: a key is recorded on the nearest step (and sounds while held)
// Commands: cursor {from, d, erase}  move the cursor d steps; erase clears every step it visits,
//                                    otherwise held keys are painted onto the steps it visits
//           offset {d, start, length} rotate the notes of the active section by d steps
//           toggle {step, note}, clear
// Data: { steps: [[note, ...] x 16] }
import { BASE_NOTE, NUM_KEYS } from '../../shared/constants.js';

const STEPS = 16, POLY = 8, ACTIVE = 32, HELD = 16;
const GATE = 0.5;          // note length in steps
const SWING = 0.66;        // delay of the odd 16ths at swing 100, in steps
const VEL = 0.8;

const wrap = (v, n) => ((v % n) + n) % n;

function hash(k) {
  k = (k ^ 61) ^ (k >>> 16); k = (k + (k << 3)) | 0; k ^= k >>> 4; k = Math.imul(k, 0x27d4eb2d); k ^= k >>> 15;
  return k >>> 0;
}

export default class PatternSeq {
  constructor(sr) {
    this.sr = sr; this.dirty = false;
    this.notes = new Int16Array(STEPS * POLY).fill(-1);
    this.count = new Uint8Array(STEPS);
    this.tmpN = new Int16Array(STEPS * POLY); this.tmpC = new Uint8Array(STEPS);
    this.held = new Int16Array(HELD); this.heldC = 0;
    this.actNote = new Int16Array(ACTIVE); this.actOff = new Float64Array(ACTIVE); this.actC = 0;
    this.skip = new Int16Array(HELD); this.skipC = 0; this.skipAt = -1;
    this.cursor = 0; this.pCursor = -1; this.row = 0;
    this.len = STEPS; this.start = 0; this.mode = 0; this.sw = 0;
    this.running = false; this.next = 0; this.expect = 0; this.step = -1;
    this._view = { step: -1, cur: 0, run: 0, row: 0 };
  }

  setData(data) {
    this.notes.fill(-1); this.count.fill(0);
    const steps = data && Array.isArray(data.steps) ? data.steps : null;
    if (!steps) return;
    for (let s = 0; s < STEPS; s++) {
      const a = steps[s];
      if (!Array.isArray(a)) continue;
      for (let i = 0; i < a.length; i++) { const n = a[i]; if (Number.isInteger(n) && n >= 0 && n <= 127) this._add(s, n); }
    }
  }

  getData() {
    const steps = [];
    for (let s = 0; s < STEPS; s++) {
      const a = [];
      for (let i = 0; i < this.count[s]; i++) a.push(this.notes[s * POLY + i]);
      steps.push(a);
    }
    return { steps };
  }

  _has(s, note) {
    const b = s * POLY;
    for (let i = 0; i < this.count[s]; i++) if (this.notes[b + i] === note) return true;
    return false;
  }

  /** Add a note to a step (a full step drops its oldest note). Returns false when it was already there. */
  _add(s, note) {
    if (this._has(s, note)) return false;
    const b = s * POLY;
    if (this.count[s] >= POLY) { for (let i = 1; i < POLY; i++) this.notes[b + i - 1] = this.notes[b + i]; this.count[s] = POLY - 1; }
    this.notes[b + this.count[s]++] = note;
    return true;
  }

  _remove(s, note) {
    const b = s * POLY, c = this.count[s];
    for (let i = 0; i < c; i++) {
      if (this.notes[b + i] !== note) continue;
      for (let j = i + 1; j < c; j++) this.notes[b + j - 1] = this.notes[b + j];
      this.notes[b + c - 1] = -1; this.count[s] = c - 1;
      return true;
    }
    return false;
  }

  _clear(s) { if (!this.count[s]) return false; this.count[s] = 0; return true; }

  /** Time of 16th number k, in 16ths. */
  _time(k) { return (k & 1) ? k + this.sw : k; }

  /** Grid step played by 16th number k. */
  _stepOf(k) {
    const len = this.len, mode = this.mode, m = ((k % len) + len) % len;
    let pos = m;
    if (mode === 1) pos = len - 1 - m;
    else if (mode === 2) { const per = len > 1 ? 2 * len - 2 : 1, q = ((k % per) + per) % per; pos = q < len ? q : per - q; }
    else if (mode === 3) pos = hash(k) % len;
    return (this.start + pos) % STEPS;
  }

  _release(out) {
    for (let i = 0; i < this.actC; i++) out.noteOff(this.actNote[i]);
    this.actC = 0;
  }

  keyDown(note, vel, out, clk) {
    if (this.heldC < HELD) this.held[this.heldC++] = note;
    this.row = wrap(note - BASE_NOTE, NUM_KEYS);
    if (this.running) {
      // nearest step: the one just played, or the coming one (which then must not play the note twice)
      const b = clk.beat * 4, prev = this.next - 1;
      let k = prev;
      if (this._time(this.next) - b < b - this._time(prev)) {
        k = this.next;
        if (this.skipAt !== k) { this.skipAt = k; this.skipC = 0; }
        if (this.skipC < HELD) this.skip[this.skipC++] = note;
      }
      if (this._add(this._stepOf(k), note)) this.dirty = true;
    } else {
      if (!this._remove(this.cursor, note)) this._add(this.cursor, note);
      this.dirty = true;
    }
    out.noteOn(note, vel);
  }

  keyUp(note, out) {
    for (let i = this.heldC - 1; i >= 0; i--) {
      if (this.held[i] !== note) continue;
      for (let j = i + 1; j < this.heldC; j++) this.held[j - 1] = this.held[j];
      this.heldC--;
      break;
    }
    out.noteOff(note);
  }

  process(n, p, clk, out) {
    this.len = p.length >= 1 ? Math.min(STEPS, p.length | 0) : STEPS;
    this.start = wrap(p.start | 0, STEPS); this.mode = p.mode | 0;
    this.sw = (p.swing > 0 ? Math.min(99, p.swing) : 0) * 0.01 * SWING;
    if (p.cursor !== this.pCursor) { this.pCursor = p.cursor; this.cursor = wrap(p.cursor | 0, STEPS); }
    const inc = clk.beatInc * 4, b0 = clk.beat * 4, b1 = b0 + inc * n;
    if (!(p.hold >= 0.5) || !(inc > 0)) {
      if (this.running) { this.running = false; this._release(out); this.step = -1; }
      return;
    }
    if (!this.running || b0 < this.expect - 1 || b0 > this.expect + 1) {
      // start, or the clock jumped: pick up at the next 16th
      this._release(out);
      let k = Math.floor(b0);
      if (this._time(k) < b0 - 1e-9) k++;
      this.next = k; this.running = true; this.skipAt = -1;
    }
    this.expect = b1;
    for (let i = this.actC - 1; i >= 0; i--) {
      const t = this.actOff[i];
      if (t >= b1) continue;
      let off = Math.floor((t - b0) / inc); if (off < 0) off = 0; else if (off > n - 1) off = n - 1;
      out.noteOff(this.actNote[i], off);
      this.actC--; this.actNote[i] = this.actNote[this.actC]; this.actOff[i] = this.actOff[this.actC];
    }
    let guard = 0;
    while (this._time(this.next) < b1 && guard++ < 8) {
      const k = this.next, t = this._time(k), s = this._stepOf(k), base = s * POLY;
      let off = Math.floor((t - b0) / inc); if (off < 0) off = 0; else if (off > n - 1) off = n - 1;
      const end = t + ((k & 1) ? Math.max(0.15, GATE * (1 - this.sw)) : GATE);
      for (let i = 0; i < this.count[s]; i++) {
        const note = this.notes[base + i];
        if (k === this.skipAt) {
          let hit = false;
          for (let q = 0; q < this.skipC; q++) if (this.skip[q] === note) hit = true;
          if (hit) continue;
        }
        let j = 0;
        while (j < this.actC && this.actNote[j] !== note) j++;
        if (j < this.actC) out.noteOff(note, off);        // still sounding: retrigger
        else if (this.actC < ACTIVE) this.actC++;
        else continue;
        this.actNote[j] = note; this.actOff[j] = end;
        out.noteOn(note, VEL, off);
      }
      this.step = s; this.next = k + 1;
    }
  }

  command(name, m) {
    if (name === 'cursor') {
      const d = m.d | 0, dir = d < 0 ? -1 : 1, erase = !!m.erase;
      let s = wrap((m.from === undefined ? this.cursor : m.from) | 0, STEPS), changed = false;
      if (erase && d) changed = this._clear(s);
      for (let i = 0, c = Math.min(64, Math.abs(d)); i < c; i++) {
        s = wrap(s + dir, STEPS);
        if (erase) changed = this._clear(s) || changed;
        else for (let h = 0; h < this.heldC; h++) changed = this._add(s, this.held[h]) || changed;
      }
      this.cursor = s;
      if (changed) this.dirty = true;
    } else if (name === 'offset') {
      const len = m.length >= 1 ? Math.min(STEPS, m.length | 0) : this.len, start = m.start === undefined ? this.start : wrap(m.start | 0, STEPS);
      const d = wrap(m.d | 0, len);
      if (!d) return;
      this.tmpN.set(this.notes); this.tmpC.set(this.count);
      for (let j = 0; j < len; j++) {
        const from = (start + j) % STEPS, to = (start + ((j + d) % len)) % STEPS;
        this.count[to] = this.tmpC[from];
        for (let i = 0; i < POLY; i++) this.notes[to * POLY + i] = this.tmpN[from * POLY + i];
      }
      this.dirty = true;
    } else if (name === 'toggle') {
      const s = wrap(m.step | 0, STEPS), note = m.note | 0;
      if (note < 0 || note > 127) return;
      if (!this._remove(s, note)) this._add(s, note);
      this.dirty = true;
    } else if (name === 'clear') {
      this.count.fill(0); this.notes.fill(-1); this.dirty = true;
    }
  }

  view() {
    const v = this._view;
    v.step = this.running ? this.step : -1; v.cur = this.cursor; v.run = this.running ? 1 : 0; v.row = this.row;
    return v;
  }

  stop(out) {
    this._release(out);
    for (let i = 0; i < this.heldC; i++) out.noteOff(this.held[i]);
    this.heldC = 0; this.running = false; this.step = -1;
  }
}
