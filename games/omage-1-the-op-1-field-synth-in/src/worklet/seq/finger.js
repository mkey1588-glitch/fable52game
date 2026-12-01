// Finger: every key holds a pattern of sixteenth-note steps. A key plays its pattern for as long as it is
// held; a second key adds a second pattern (players A and B). The synth has twelve patterns, one per key
// of the octave, transposed by the octave they are played in; the drum has one per key.
//
// Commands: init {inst}        tell the sequencer which instrument it serves (loads that set of starter patterns)
//           put {step, note}   add the note to that step of the selected pattern, or remove it when present
//           erase {step}       empty that step of the selected pattern
import { STEPS, POLY, SLOTS } from '../../shared/defs/seq-finger.js';
import { BASE_NOTE } from '../../shared/constants.js';
import { StepClock, Gates } from './arpeggio.js';

const LEN = 0.25;                 // a step is a sixteenth note
const GATE = 0.7;
const fold = (n) => { while (n > 127) n -= 12; while (n < 0) n += 12; return n; };

// starter patterns: [step, semitones above the key, ...] for the synth, rhythms of the key's own sound for the drum
const SYNTH_FIGS = [
  [0, 0, 4, 0, 8, 0, 12, 0],
  [0, 0, 2, 12, 4, 0, 6, 12, 8, 0, 10, 12, 12, 0, 14, 12],
  [0, 0, 2, 7, 4, 12, 6, 7, 8, 0, 10, 7, 12, 12, 14, 7],
  [0, 0, 3, 0, 6, 0, 8, 12, 11, 0, 14, 7],
  [0, 0, 1, 0, 4, 12, 6, 0, 8, 0, 9, 0, 12, 12, 14, 7],
  [0, 0, 4, 7, 7, 12, 8, 0, 10, 7, 12, 12, 15, 7],
];
const DRUM_FIGS = [
  'x...x...x...x...', '....x.......x...', 'x.x.x.x.x.x.x.x.', 'xxxxxxxxxxxxxxxx', '..x...x...x...x.', 'x..x..x.x..x..x.',
  'x.....x...x.....', 'x..x..x...x.x...', '....x..x.x..x...', 'x.xx.x.xx.xx.x.x', 'x.......x.......', '..xx..xx..xx..xx',
];

class Player {
  constructor() {
    this.clock = new StepClock();
    this.on = false; this.latched = false; this.key = -1; this.slot = 0; this.tr = 0; this.vel = 0.8;
    this.pos = 0; this.step = -1; this.hits = 0; this.age = 0;
  }
}

export default class Finger {
  constructor(sr) {
    this.sr = sr; this.dirty = false;
    this.gates = new Gates(24);
    this.pats = new Int16Array(SLOTS * STEPS * POLY);
    this.a = new Player(); this.b = new Player();
    this.phys = new Uint8Array(128); this.down = 0;
    this.drum = false; this.stock = true; this.sel = 0; this.selTr = 0;
    this.hold = false; this.seen = false; this.age = 0; this.cursor = 0; this.muted = null;
    this._factory(false);
  }

  _factory(drum) {
    this.pats.fill(-1); this.drum = drum; this.stock = true;
    for (let s = 0; s < (drum ? SLOTS : 12); s++) {
      if (drum) {
        const fig = DRUM_FIGS[s % DRUM_FIGS.length];
        for (let i = 0; i < STEPS; i++) if (fig[i % fig.length] === 'x') this._add(s, i, BASE_NOTE + s);
      } else {
        const fig = SYNTH_FIGS[s % SYNTH_FIGS.length];
        for (let i = 0; i < fig.length; i += 2) {
          let iv = fig[i + 1];
          if (s >= 6) iv = iv === 7 ? 12 : iv === 12 ? 7 : iv;       // the upper six keys swap fifth and octave
          this._add(s, fig[i], BASE_NOTE + s + iv); this._add(s, fig[i] + 16, BASE_NOTE + s + iv);
        }
      }
    }
  }
  /** Put a note on a step; false when it was already there. */
  _add(slot, step, note) {
    const base = (slot * STEPS + step) * POLY;
    for (let i = 0; i < POLY; i++) if (this.pats[base + i] === note) return false;
    for (let i = 0; i < POLY; i++) if (this.pats[base + i] < 0) { this.pats[base + i] = note; return true; }
    for (let i = 1; i < POLY; i++) this.pats[base + i - 1] = this.pats[base + i];     // full: the oldest makes room
    this.pats[base + POLY - 1] = note;
    return true;
  }
  _clearStep(slot, step) { const base = (slot * STEPS + step) * POLY; for (let i = 0; i < POLY; i++) this.pats[base + i] = -1; }

  setData(d) {
    if (!d || !Array.isArray(d.pats)) { this._factory(false); return; }
    this.pats.fill(-1); this.drum = !!d.drum; this.stock = false;
    for (let s = 0; s < SLOTS && s < d.pats.length; s++) {
      const a = d.pats[s];
      if (!Array.isArray(a)) continue;
      for (let i = 0; i + 1 < a.length; i += 2) {
        const step = a[i], note = a[i + 1];
        if (step >= 0 && step < STEPS && note >= 0 && note <= 127) this._add(s, step | 0, note | 0);
      }
    }
  }
  /** {drum, pats: one flat [step, note, step, note ...] list per key} */
  getData() {
    const pats = [];
    for (let s = 0; s < SLOTS; s++) {
      const a = [];
      for (let i = 0; i < STEPS; i++) for (let j = 0; j < POLY; j++) { const v = this.pats[(s * STEPS + i) * POLY + j]; if (v >= 0) a.push(i, v); }
      pats.push(a);
    }
    return { drum: this.drum, pats };
  }

  keyDown(note, vel) {
    note |= 0;
    if (note < 0 || note > 127) return;
    const k = note - BASE_NOTE;
    let slot, tr = 0;
    if (this.drum) slot = ((k % SLOTS) + SLOTS) % SLOTS;
    else { slot = ((k % 12) + 12) % 12; tr = 12 * Math.floor(k / 12); }
    this.sel = slot; this.selTr = tr;
    const a = this.a, b = this.b;
    if (this.hold && this.down === 0) { a.on = false; b.on = false; }     // a new touch replaces what was latched
    if (!this.phys[note]) { this.phys[note] = 1; this.down++; }
    const pl = a.on && a.key === note ? a : b.on && b.key === note ? b : !a.on ? a : !b.on ? b : a.age < b.age ? a : b;
    pl.on = true; pl.latched = false; pl.key = note; pl.slot = slot; pl.tr = tr; pl.vel = vel > 0 ? vel : 0.8;
    pl.pos = 0; pl.step = -1; pl.age = ++this.age; pl.clock.restart();
  }
  keyUp(note) {
    note |= 0;
    if (note < 0 || note > 127 || !this.phys[note]) return;
    this.phys[note] = 0; this.down--;
    this._lift(this.a, note); this._lift(this.b, note);
  }
  _lift(pl, note) {
    if (!pl.on || pl.key !== note || pl.latched) return;
    if (this.hold) pl.latched = true; else pl.on = false;
  }

  process(n, p, clk, out) {
    this.seen = true; this.cursor = p.cursor | 0;
    const a = this.a, b = this.b, hold = p.hold >= 0.5;
    if (!hold && this.hold) {
      if (a.latched) { a.on = false; a.latched = false; }
      if (b.latched) { b.on = false; b.latched = false; }
    }
    this.hold = hold;
    this.gates.run(out, n);
    if (!a.on) a.step = -1;
    if (!b.on) b.step = -1;
    this.muted = null;
    if (!a.on && !b.on) return;
    const swing = (p.swing >= 25 && p.swing <= 75 ? p.swing : 50) / 100;
    const length = p.length >= 1 && p.length <= STEPS ? p.length | 0 : 16;
    // REPLACE: the newest key is heard, the other keeps counting silently
    if (p.mode >= 0.5 && a.on && b.on) this.muted = a.age < b.age ? a : b;
    const inc = clk.beatInc > 0 ? clk.beatInc : clk.bpm / 60 / this.sr;
    const frames = (LEN / inc) * GATE;
    this._run(a, n, clk, swing, length, frames, out);
    this._run(b, n, clk, swing, length, frames, out);
  }

  _run(pl, n, clk, swing, length, frames, out) {
    if (!pl.on) return;
    pl.clock.begin(n, clk, LEN, swing);
    let guard = 8;
    for (let off = pl.clock.due(); off >= 0 && guard-- > 0; off = pl.clock.due()) {
      const s = pl.pos < length ? pl.pos : 0;
      pl.pos = s + 1 < length ? s + 1 : 0; pl.step = s;
      if (pl === this.muted) continue;
      const base = (pl.slot * STEPS + s) * POLY;
      let hit = false;
      for (let i = 0; i < POLY; i++) {
        const v = this.pats[base + i];
        if (v >= 0) { this.gates.on(out, fold(v + pl.tr), pl.vel, frames, off); hit = true; }
      }
      if (hit) pl.hits++;
    }
  }

  command(name, msg, out) {
    if (name === 'init') {
      const drum = msg.inst === 'drum';
      if (drum === this.drum) return;
      // keys map to patterns differently now: start clean
      if (out) this.gates.clear(out);
      this.a.on = false; this.a.latched = false; this.b.on = false; this.b.latched = false;
      this.sel = 0; this.selTr = 0;
      if (this.stock) this._factory(drum); else this.drum = drum;
      this.dirty = true;
    } else if (name === 'put') {
      const step = msg.step | 0, note = (msg.note | 0) - this.selTr;
      if (!(step >= 0 && step < STEPS) || !(msg.note >= 0 && msg.note <= 127) || note < 0 || note > 127) return;
      const base = (this.sel * STEPS + step) * POLY;
      let had = false;
      for (let i = 0; i < POLY; i++) if (this.pats[base + i] === note) { this.pats[base + i] = -1; had = true; }
      if (!had) {
        this._add(this.sel, step, note);
        if (this.seen && out) this.gates.on(out, msg.note | 0, 0.8, 0.2 * this.sr, 0);
      }
      this.stock = false; this.dirty = true;
    } else if (name === 'erase') {
      const step = msg.step | 0;
      if (!(step >= 0 && step < STEPS)) return;
      this._clearStep(this.sel, step);
      this.stock = false; this.dirty = true;
    }
  }

  _view(pl) {
    return { on: pl.on, slot: pl.slot, step: pl.step, hits: pl.hits, oct: this.drum ? (pl.slot / 12) | 0 : pl.tr / 12, mute: pl === this.muted };
  }
  /** sel: selected pattern; mask: its steps that hold notes (bit per step); cell: the notes under the cursor; a, b: the players. */
  view() {
    let mask = 0;
    const base = this.sel * STEPS * POLY;
    for (let s = 0; s < STEPS; s++) for (let j = 0; j < POLY; j++) if (this.pats[base + s * POLY + j] >= 0) { mask |= 1 << s; break; }
    const cell = [], cb = base + (this.cursor % STEPS) * POLY;
    for (let j = 0; j < POLY; j++) if (this.pats[cb + j] >= 0) cell.push(this.pats[cb + j] + this.selTr);
    return { sel: this.sel, oct: this.drum ? (this.sel / 12) | 0 : this.selTr / 12, mask: mask >>> 0, cell, drum: this.drum, a: this._view(this.a), b: this._view(this.b) };
  }

  stop(out) {
    this.gates.clear(out);
    this.phys.fill(0); this.down = 0; this.seen = false; this.muted = null;
    this.a.on = false; this.a.latched = false; this.a.step = -1;
    this.b.on = false; this.b.latched = false; this.b.step = -1;
  }
}
