// Sketch sequencer: a line drawing on a lattice of 64 columns x 24 semitones, read like a piano roll.
//
// The pen moves one lattice unit at a time, so the drawing is a set of unit edges. A horizontal edge
// at height y over column x is a note in that column: pitch = held key + (y - 12) semitones. Edges
// that follow each other at one height tie into a longer note; vertical edges only connect (no sound),
// a column without ink is a rest. The playhead loops over the part of the canvas that holds ink
// (rounded out to lattice cells of 8 columns), one column per step of the divider, on the clock's
// step boundaries. It runs while a key is held (or latched with hold); with an empty canvas the keys
// play straight through.
// Commands: pen {dx, dy, draw, erase, grid}   move the pen (erase: wipe the columns it passes along x)
//           clear
// Data: { w, h, hz: [2 x 32 bits per row, 25 rows], vt: [24 bits per column line, 65 lines], x, y (pen) }

const W = 64, H = 24, ROWS = H + 1, CELL_X = 8, CELL_Y = 4, MID = 12, POLY = 6, HELD = 16;
const SPB = [1, 2, 4, 8];   // steps per beat for 1/4, 1/8, 1/16, 1/32

export default class SketchSeq {
  constructor(sr) {
    this.sr = sr; this.dirty = false;
    this.hz = new Uint32Array(ROWS * 2);   // bit x of row y: edge (x, y) - (x + 1, y)
    this.vt = new Uint32Array(W + 1);      // bit y of line x: edge (x, y) - (x, y + 1)
    this.col = new Uint32Array(W);         // rows that sound in each column
    this.px = W / 2; this.py = MID; this.lo = 0; this.hi = W; this.empty = true;
    this.held = new Int16Array(HELD); this.thru = new Uint8Array(HELD); this.heldC = 0;
    this.snd = new Int16Array(ROWS).fill(-1);
    this.root = 60; this.vel = 0.8; this.playing = false; this.hold = false;
    this.spb = 4; this.next = 0; this.pos = 0; this.cur = -1; this.frac = 0; this.expect = 0;
    this._view = { col: -1, f: 0, lo: 0, hi: W, x: 0, y: 0, root: 60 };
    this._default();
  }

  /** Starting drawing: a staircase up and down a minor chord with a rest at the end (one bar at 1/16). */
  _default() {
    this.hz.fill(0); this.vt.fill(0);
    this.px = 16; this.py = MID;
    const rise = [3, 4, 5, -5, -4, -3];
    this._travel(2, true, true, false, false);
    for (let i = 0; i < rise.length; i++) { this._travel(rise[i], false, true, false, false); this._travel(2, true, true, false, false); }
    this._scan();
    this.dirty = true;
  }

  setData(d) {
    if (!d || !Array.isArray(d.hz) || !Array.isArray(d.vt)) { this._default(); return; }
    for (let i = 0; i < this.hz.length; i++) this.hz[i] = typeof d.hz[i] === 'number' && d.hz[i] === d.hz[i] ? d.hz[i] >>> 0 : 0;
    for (let i = 0; i < this.vt.length; i++) this.vt[i] = typeof d.vt[i] === 'number' && d.vt[i] === d.vt[i] ? (d.vt[i] >>> 0) & 0xffffff : 0;
    this.px = Number.isInteger(d.x) ? Math.max(0, Math.min(W, d.x)) : W / 2;
    this.py = Number.isInteger(d.y) ? Math.max(0, Math.min(H, d.y)) : MID;
    this._scan();
  }

  getData() { return { w: W, h: H, hz: Array.from(this.hz), vt: Array.from(this.vt), x: this.px, y: this.py }; }

  /** Rebuild the per-column note masks and the loop range from the edges. */
  _scan() {
    let min = W, max = -1;
    for (let x = 0; x < W; x++) {
      const i = x >> 5, b = x & 31;
      let m = 0;
      for (let y = 0; y < ROWS; y++) if ((this.hz[y * 2 + i] >>> b) & 1) m |= 1 << y;
      this.col[x] = m;
      if (m) { if (x < min) min = x; max = x; }
    }
    this.empty = max < 0;
    this.lo = this.empty ? 0 : Math.floor(min / CELL_X) * CELL_X;
    this.hi = this.empty ? W : Math.ceil((max + 1) / CELL_X) * CELL_X;
    if (this.pos < this.lo || this.pos >= this.hi) this.pos = this.lo;
  }

  /** Move the pen d detents along one axis. Returns true when it moved. */
  _travel(d, alongX, draw, erase, grid) {
    const cur = alongX ? this.px : this.py, cell = alongX ? CELL_X : CELL_Y, max = alongX ? W : H;
    let target = cur + d;
    if (grid) target = (d > 0 ? Math.floor(cur / cell) : Math.ceil(cur / cell)) * cell + d * cell;
    if (target < 0) target = 0; else if (target > max) target = max;
    const dir = target > cur ? 1 : -1, steps = Math.abs(target - cur);
    for (let s = 0; s < steps; s++) {
      const x = this.px, y = this.py;
      if (alongX) {
        const c = dir > 0 ? x : x - 1, i = c >> 5, bit = 1 << (c & 31);
        if (erase) {
          for (let r = 0; r < ROWS; r++) this.hz[r * 2 + i] &= ~bit;
          this.vt[x] = 0; this.vt[x + dir] = 0;
        } else if (draw) this.hz[y * 2 + i] |= bit;
        this.px = x + dir;
      } else {
        if (draw) this.vt[x] |= 1 << (dir > 0 ? y : y - 1);
        this.py = y + dir;
      }
    }
    return steps > 0;
  }

  _halt(out) {
    for (let y = 0; y < ROWS; y++) if (this.snd[y] >= 0) { out.noteOff(this.snd[y]); this.snd[y] = -1; }
    this.playing = false; this.cur = -1;
  }

  keyDown(note, vel, out, clk) {
    if (this.heldC >= HELD) return;
    const i = this.heldC++;
    this.held[i] = note; this.thru[i] = 0;
    this.root = note; this.vel = vel;
    if (this.empty) { this.thru[i] = 1; out.noteOn(note, vel); return; }
    if (!this.playing) {
      // start on the step grid: a key just after a boundary still plays that step
      const b = clk.beat * this.spb, k = Math.floor(b);
      this.next = b - k < 0.25 ? k : k + 1;
      this.pos = this.lo; this.playing = true; this.expect = b; this.frac = 0;
    } else {
      // new key while the line sounds: move the sounding notes at once
      for (let y = 0; y < ROWS; y++) {
        if (this.snd[y] < 0) continue;
        const n = note + y - MID;
        out.noteOff(this.snd[y]);
        if (n >= 0 && n <= 127) { out.noteOn(n, vel); this.snd[y] = n; } else this.snd[y] = -1;
      }
    }
  }

  keyUp(note, out) {
    for (let i = this.heldC - 1; i >= 0; i--) {
      if (this.held[i] !== note) continue;
      if (this.thru[i]) out.noteOff(note);
      for (let j = i + 1; j < this.heldC; j++) { this.held[j - 1] = this.held[j]; this.thru[j - 1] = this.thru[j]; }
      this.heldC--;
      break;
    }
    if (this.heldC > 0) this.root = this.held[this.heldC - 1];
    else if (!this.hold && this.playing) this._halt(out);
  }

  _fire(off, out) {
    const x = this.pos, mask = this.col[x], retrig = x === this.lo, root = this.root;
    let cnt = 0;
    for (let y = 0; y < ROWS; y++) {
      const s = this.snd[y];
      if (s < 0) continue;
      if (retrig || !((mask >>> y) & 1) || s !== root + y - MID) { out.noteOff(s, off); this.snd[y] = -1; } else cnt++;
    }
    for (let y = 0; y < ROWS && cnt < POLY; y++) {
      if (!((mask >>> y) & 1) || this.snd[y] >= 0) continue;
      const n = root + y - MID;
      if (n < 0 || n > 127) continue;
      out.noteOn(n, this.vel, off); this.snd[y] = n; cnt++;
    }
    this.cur = x; this.pos = x + 1 >= this.hi ? this.lo : x + 1;
  }

  process(n, p, clk, out) {
    const spb = SPB[p.div | 0] || 4;
    this.hold = p.hold >= 0.5;
    const inc = clk.beatInc * spb, b0 = clk.beat * spb, b1 = b0 + inc * n;
    if (this.playing && (this.empty || (!this.hold && this.heldC === 0))) this._halt(out);
    if (!this.playing) { this.spb = spb; this.expect = b1; return; }
    if (spb !== this.spb || b0 < this.expect - 1 || b0 > this.expect + 1) { this.spb = spb; this.next = Math.ceil(b0 - 1e-9); }
    this.expect = b1;
    let guard = 0;
    while (this.next < b1 && guard++ < 8) {
      let off = inc > 0 ? Math.floor((this.next - b0) / inc) : 0;
      if (off < 0) off = 0; else if (off > n - 1) off = n - 1;
      this._fire(off, out);
      this.next++;
    }
    const f = b1 - (this.next - 1);
    this.frac = f < 0 ? 0 : f > 1 ? 1 : f;
  }

  command(name, m) {
    if (name === 'pen') {
      const grid = m.grid === true || m.grid >= 0.5, erase = !!m.erase, draw = !!m.draw && !erase;
      let moved = false;
      if (m.dx) moved = this._travel(m.dx | 0, true, draw, erase, grid);
      if (m.dy && !erase) moved = this._travel(m.dy | 0, false, draw, false, grid) || moved;
      if (moved) { this._scan(); this.dirty = true; }
    } else if (name === 'clear') {
      this.hz.fill(0); this.vt.fill(0); this._scan(); this.dirty = true;
    }
  }

  view() {
    const v = this._view;
    v.col = this.playing ? this.cur : -1; v.f = Math.round(this.frac * 100) / 100;
    v.lo = this.lo; v.hi = this.hi; v.x = this.px; v.y = this.py; v.root = this.root;
    return v;
  }

  stop(out) {
    this._halt(out);
    for (let i = 0; i < this.heldC; i++) if (this.thru[i]) out.noteOff(this.held[i]);
    this.heldC = 0;
  }
}
