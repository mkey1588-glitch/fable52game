// Hold: keys below the break point stay on after they are released. A new note (MONO) or a new chord
// (POLY: the next key pressed after all were let go) replaces what was held. Held notes follow the
// transpose value; keys at or above the break point play normally. Not clocked.
//
// Commands: clear   let go of everything that is held
const NONE = -1;

export default class Hold {
  constructor(sr) {
    this.sr = sr; this.dirty = false;
    this.phys = new Uint8Array(128);            // key is down
    this.zone = new Uint8Array(128);            // ... and was pressed inside the hold zone
    this.latched = new Uint8Array(128);         // key belongs to the held set
    this.snd = new Int16Array(128).fill(NONE);  // pitch each key is sounding
    this.cnt = new Uint8Array(128);             // keys sounding each pitch
    this.vel = new Float32Array(128);
    this.zoneDown = 0;
    this.brk = 77; this.mono = false; this.tr = 0; this.hold = true;
  }
  setData() {}
  getData() { return null; }

  _start(key, pitch, out) {
    if (pitch < 0 || pitch > 127) return;
    if (this.cnt[pitch] > 0) out.noteOff(pitch);          // already sounding: strike it again
    this.cnt[pitch]++; this.snd[key] = pitch;
    out.noteOn(pitch, this.vel[key]);
  }
  _end(key, out) {
    const pitch = this.snd[key];
    if (pitch < 0) return;
    this.snd[key] = NONE;
    if (this.cnt[pitch] > 0 && --this.cnt[pitch] === 0) out.noteOff(pitch);
  }
  /** Let go of the held set. Keys that are still down keep sounding (until released) unless `all`. */
  _release(out, all) {
    for (let k = 0; k < 128; k++) {
      if (!this.latched[k]) continue;
      this.latched[k] = 0;
      if (all || !this.phys[k]) this._end(k, out);
    }
  }

  keyDown(note, vel, out) {
    note |= 0;
    if (note < 0 || note > 127 || this.phys[note]) return;
    this.vel[note] = vel > 0 ? vel : 0.8;
    if (this.hold && note < this.brk) {
      if (this.mono) this._release(out, true);
      else if (this.zoneDown === 0) this._release(out, false);
      this.phys[note] = 1; this.zone[note] = 1; this.zoneDown++;
      this._end(note, out);
      this.latched[note] = 1;
      this._start(note, note + this.tr, out);
    } else {
      this.phys[note] = 1;
      this._end(note, out); this.latched[note] = 0;
      this._start(note, note, out);
    }
  }
  keyUp(note, out) {
    note |= 0;
    if (note < 0 || note > 127 || !this.phys[note]) return;
    this.phys[note] = 0;
    if (this.zone[note]) { this.zone[note] = 0; this.zoneDown--; }
    if (this.latched[note] && this.hold) return;
    this.latched[note] = 0; this._end(note, out);
  }

  process(n, p, clk, out) {
    const hold = !(p.hold < 0.5), tr = p.transpose | 0;
    if (p.break >= 0) this.brk = p.break;
    this.mono = p.mode < 0.5;
    if (this.hold && !hold) this._release(out, false);
    this.hold = hold;
    if (tr !== this.tr) {
      this.tr = tr;
      for (let k = 0; k < 128; k++) if (this.latched[k]) { this._end(k, out); this._start(k, k + tr, out); }
    }
  }

  command(name, msg, out) { if (name === 'clear' && out) this._release(out, false); }

  /** held: keys in the held set; out: pitches sounding; down: keys that are down. */
  view() {
    const held = [], out = [], down = [];
    for (let k = 0; k < 128; k++) {
      if (this.latched[k]) held.push(k);
      if (this.cnt[k]) out.push(k);
      if (this.phys[k]) down.push(k);
    }
    return { held, out, down };
  }

  stop(out) {
    for (let k = 0; k < 128; k++) if (this.cnt[k]) out.noteOff(k);
    this.phys.fill(0); this.zone.fill(0); this.latched.fill(0); this.cnt.fill(0); this.snd.fill(NONE); this.zoneDown = 0;
  }
}
