// Four-track stereo tape recorder.
//
//   class Tape {
//     constructor(sr, post)             post(msg, transfer?) sends a message to the main thread
//     command(cmd, m)                   {t:'tape', cmd, ...}: play stop rec arm seek scrub wind jump lift drop split
//                                       join slide undo redo break reverse chop loopIn loopOut clear load dump
//     set(key, v)                       {t:'set', path:'tape.<key>', v}: track speed recLevel recPan loopIn loopOut
//                                       loop style grid countIn
//     process(n, recL, recR, outs, ctx) advance n frames. outs = [[L, R] x 4] is OVERWRITTEN with each track's
//                                       playback; recL / recR is the live signal recorded on the selected track.
//     tele()                            plain object merged into telemetry as `tape`
//     track, playing, recording, counting, sec, moving, reverse, speed      read by the host
//   }
//
// Positions are tape frames at normal speed (one frame = 1 / sr seconds of tape). Audio lives in sparse chunks
// of interleaved Int16 stereo, allocated on first write. The transport moves the tape with a velocity in frames
// per output sample: playback reads with Hermite interpolation, recording resamples the input onto the frames
// the head passes over (so it works at any speed and in reverse) and sums with what is already there.
//
// Events: tapeTakes {tracks:[[{start, end}] x 4]}, tapeChunk {track, index, data: Int16Array | null (erased)},
// tapeSaved. Chunks modified since the last save are posted after the transport stops, every couple of
// seconds while the tape rolls, and on 'dump'.

import { NUM_TRACKS, TAPE_SECONDS } from '../shared/constants.js';
import { Noise, Biquad, sinT } from './dsp/util.js';

const CSH = 16, CH = 1 << CSH, CMASK = CH - 1, CLEN = CH * 2, CBYTES = CLEN * 2;
const INV = 1 / 32768;
const KNEE = 26000, HEAD = 32767 - KNEE;   // record soft clip: linear below the knee
const VMAX = 16;                           // hard limit on tape velocity
const LEAD = 2;                            // the read head sits this many frames ahead of the record head
const GATE = 0.02, GATE_LO = 0.0005, GATE_INV = 1 / (GATE - GATE_LO);   // head output fades out as the tape comes to rest
const WIND_X = 8, WIND_GAIN = 0.3;
const SCRUB_MAX = 12, SCRUB_END = GATE_LO;
const UNDO_OPS = 8, UNDO_BYTES = 64 * 1024 * 1024;
const TAIL = 16;
const PUNCH = 0.004;                       // seconds a recording takes to fade in and out on tape
const SAVE_EVERY = 4;                      // blocks between two chunks of a save
const DROP_NOW = CH;                       // frames from the head on that a drop writes at once; the rest follows,
const DROP_SUM = CH >> 2;                  // per block one chunk of blank tape or this many frames summed with what is there
const DROP_GUARD = CH >> 1;                // frames kept between the head and tape a drop has still to write
const NEEDS_TAPE = { lift: 1, drop: 1, split: 1, join: 1, slide: 1, undo: 1, redo: 1, dump: 1 };
const byStart = (a, b) => a.s - b.s;
const AUTOSAVE = 2;                        // seconds between two saves while the tape rolls
const STYLE_IDS = { studio: 0, vintage: 1, porta: 2, disc: 3 };
const STYLE_NAMES = ['studio', 'vintage', 'porta', 'disc'];
const WF_HZ = [0.6, 6.7, 12.9];            // wow, flutter, scrape
const WF_DEPTH = [[0, 0, 0], [0.001, 0.0004, 0.00015], [0.0022, 0.001, 0.0005], [0, 0, 0]];
const SAT = [0.08, 0.16, 0.2, 0];
const HISS = [0, 0, 0.0012, 0];
const LP_HZ = [0, 10000, 7500, 0];

function sat16(v) {
  if (v > KNEE) {
    const x = (v - KNEE) / HEAD;
    return Math.round(KNEE + HEAD * (x >= 3 ? 1 : (x * (27 + x * x)) / (27 + 9 * x * x)));
  }
  if (v < -KNEE) {
    const x = (-v - KNEE) / HEAD;
    return -Math.round(KNEE + HEAD * (x >= 3 ? 1 : (x * (27 + x * x)) / (27 + 9 * x * x)));
  }
  return Math.round(v);
}

/**
 * The record soft clip on n float samples of L and R in place: what a signal recorded at `level` looks like
 * once it is on tape (seen at its own level). `from` .. `to` blends it in or out across the block
 * (0 = untouched, 1 = fully clipped).
 */
export function tapeClip(L, R, n, level, from, to) {
  const k = (KNEE * INV) / level, h = (HEAD * INV) / level, d = (to - from) / n;
  for (let side = 0; side < 2; side++) {
    const b = side ? R : L;
    let c = from;
    for (let i = 0; i < n; i++) {
      const x = b[i];
      c += d;
      if (x > k) { const y = (x - k) / h; b[i] = x + (k + h * (y >= 3 ? 1 : (y * (27 + y * y)) / (27 + 9 * y * y)) - x) * c; }
      else if (x < -k) { const y = (-x - k) / h; b[i] = x + (-k - h * (y >= 3 ? 1 : (y * (27 + y * y)) / (27 + 9 * y * y)) - x) * c; }
    }
  }
}

function isSilent(c) {
  for (let i = 0; i < CLEN; i++) if (c[i] !== 0) return false;
  return true;
}

const clampN = (v, lo, hi, def) => { v = +v; return v !== v ? def : v < lo ? lo : v > hi ? hi : v; };

export class Tape {
  constructor(sr, post) {
    this.sr = sr; this.post = post || (() => {});
    this.frames = Math.round(TAPE_SECONDS * sr);
    this.nChunks = Math.ceil(this.frames / CH);
    this.chunks = []; this.dirty = []; this.takes = []; this.ts = [];
    for (let t = 0; t < NUM_TRACKS; t++) {
      this.chunks.push(new Array(this.nChunks).fill(null));
      this.dirty.push(new Uint8Array(this.nChunks));
      this.takes.push([]);
      this.ts.push({ fw: 0, fL: 0, fR: 0, lastL: 0, lastR: 0, z1l: 0, z1r: 0, z2l: 0, z2r: 0, hl: 0, hr: 0, tail: 0, nz: new Noise(0x1234567 + t * 7919) });
    }
    this.used = new Int32Array(NUM_TRACKS);
    this.any = new Uint8Array(NUM_TRACKS);
    this.peaks = [0, 0, 0, 0];

    // settings
    this.track = 0; this.speed = 1; this.recLevel = 1; this.recPan = 0;
    this.loop = false; this.loopIn = 0; this.loopOut = 8; this.li = 0; this.lo = 0; this.loopOk = false;
    this.style = 'studio'; this.styleId = 0; this.grid = 4; this.countIn = true; this.bpm = 120;
    this.gLL = 1; this.gRR = 1; this.gLR = 0; this.gRL = 0;

    // transport
    this.pos = 0; this.vel = 0; this.dir = 1; this.sec = 0;
    this.playing = false; this.recording = false; this.armed = false; this.counting = false; this.moving = false;
    this.reverse = false;
    this.recHeld = false; this.wind = 0; this.scrubRem = 0; this.brk = false; this.rev = false; this.chop = false;
    this.countLeft = 0; this.endHit = false; this.aligned = false;
    this.tv = 0; this.ka = 1; this.km = 0; this.g = 0; this.gT = 0;
    this.gUp = 1 / (0.005 * sr); this.gDn = 1 / (0.012 * sr);
    const kf = (tau) => 1 - Math.exp(-1 / (tau * sr));
    this.kPlay = kf(0.09); this.mPlay = 1.5 / sr;
    this.kBreak = kf(0.16); this.mBreak = 0.5 / sr;
    this.kStop = kf(0.004); this.mStop = 30 / sr;
    this.kWind = kf(0.5); this.mWind = 1 / sr;
    this.ks = kf(0.05);
    this.loopOn = false;

    // read heads: head 1 follows the tape, head 2 is the outgoing side of a crossfade (or the previous grain)
    this.h1 = 0; this.hv = 0; this.h2 = 0; this.h2v = 0; this.w = 1; this.wInc = 0; this.x2 = 0; this.ds = 1;
    this.xfInc = 1 / Math.max(16, Math.round(0.003 * sr));
    this.granInc = 1 / Math.max(64, Math.round(0.025 * sr));
    this.gran = false; this.granExit = false; this.gv = 1;
    this.jumped = false; this.tapeJump = false;
    this.cp = 0; this.cs = 0; this.ce = 0;

    // wow and flutter
    this.wA = [0, 0, 0]; this.wT = [0, 0, 0]; this.wPh = [0, 0.31, 0.67];
    this.off = LEAD; this.offT = LEAD; this.offInc = 0;

    // playback colour
    this.lpA = 0; this.hpA = 1 - Math.exp((-2 * Math.PI * 45) / sr); this.satK = SAT[0]; this.hissA = 0;
    this.declick = false; this.dkMask = 0; this.touched = 0; this.dkInc = 1 / Math.max(16, Math.round(0.003 * sr));

    // recording
    this.rpPos = 0; this.rpL = 0; this.rpR = 0; this.rpV = 0; this.rpValid = false;
    this.recLo = Infinity; this.recHi = -Infinity; this.recTrack = 0; this.recTick = 0;
    this.rf = [new Biquad(), new Biquad(), new Biquad(), new Biquad()]; this.rfOn = false; this.rfV = 0;
    this.rg = 0;                                            // record gain: ramps up when a recording starts
    this.punchN = Math.max(16, Math.round(PUNCH * sr)); this.rgInc = 1 / this.punchN;

    // takes, clipboard, undo, persistence
    this.takesRev = 0; this.takesDirty = false; this.takesWait = 0;
    this.takesBlocks = Math.max(1, Math.round((0.1 * sr) / 128));
    this.clip = null; this.tmp = null;
    this.clipSet = new Set();        // chunks the clipboard shares with the tape or its history: never written to
    this.op = null; this.undo = []; this.redo = [];
    this.job = null;                 // a drop that is still being written: {op, w: its writes, i, at, ordered, lo, hi}
    this.saveIn = -1; this.saveT = 0; this.saveC = 0; this.saveN = 0; this.saveForce = false;
    this.saveDelay = Math.round((0.6 * sr) / 128); this.saveTick = 0;
    this.autoBlocks = Math.round((AUTOSAVE * sr) / 128); this.autoTick = 0;
    this.tag = undefined;

    this._ensure(128);
    this._loopUpdate();
  }

  _ensure(n) {
    this.cap = n;
    this.P1 = new Float64Array(n); this.P2 = new Float64Array(n); this.PT = new Float64Array(n);
    this.V = new Float64Array(n); this.W1 = new Float32Array(n); this.G = new Float32Array(n);
    this.span = n * VMAX + 512;
    this.sL = new Float32Array(this.span); this.sR = new Float32Array(this.span);
  }

  // ───────────── messages ─────────────
  set(key, v) {
    switch (key) {
      case 'track': {
        const t = clampN(v, 0, NUM_TRACKS - 1, 0) | 0;
        if (t !== this.track) { if (this.recording) this._recEnd(); this.track = t; }
        break;
      }
      case 'speed': this.speed = clampN(v, -4, 4, 1); break;
      case 'recLevel': this.recLevel = clampN(v, 0, 2, 1); this._recGains(); break;
      case 'recPan': this.recPan = clampN(v, -1, 1, 0); this._recGains(); break;
      case 'loopIn': this.loopIn = clampN(v, 0, TAPE_SECONDS, 0); this._loopUpdate(); break;
      case 'loopOut': this.loopOut = clampN(v, 0, TAPE_SECONDS, 0); this._loopUpdate(); break;
      case 'loop': this.loop = !!v; break;
      case 'style': {
        const id = typeof v === 'number' ? v & 3 : STYLE_IDS[v] || 0;
        this.styleId = id; this.style = STYLE_NAMES[id];
        for (let k = 0; k < 3; k++) this.wT[k] = (WF_DEPTH[id][k] * this.sr) / (2 * Math.PI * WF_HZ[k]);
        this.lpA = LP_HZ[id] ? 1 - Math.exp((-2 * Math.PI * LP_HZ[id]) / this.sr) : 0;
        this.satK = SAT[id]; this.hissA = HISS[id];
        break;
      }
      case 'grid': this.grid = clampN(v, 0.125, 64, 4); break;
      case 'countIn': this.countIn = !!v; break;
      default: break;
    }
  }

  command(cmd, m) {
    m = m || {};
    // a drop still being written is completed before anything else works on the tape
    if (this.job && NEEDS_TAPE[cmd] === 1) this._jobRun(Infinity);
    switch (cmd) {
      case 'play': this._play(!!m.reverse); break;
      case 'stop': this._stop(); break;
      case 'rec': this.recHeld = m.on === undefined ? !this.recHeld : !!m.on; break;
      case 'arm':
        this.armed = m.on === undefined ? !this.armed : !!m.on;
        if (!this.armed) this.counting = false;
        break;
      case 'track': this.set('track', m.n); break;
      case 'seek': this._seek((m.sec !== undefined ? +m.sec : (+m.pos || 0) / this.sr) * this.sr); break;
      case 'scrub': {
        let r = this.scrubRem + (+m.delta || 0) * this.sr;
        if (this.pos + r < 0) r = -this.pos; else if (this.pos + r > this.frames) r = this.frames - this.pos;
        this.scrubRem = r;
        break;
      }
      case 'wind': this.wind = m.dir > 0 ? 1 : m.dir < 0 ? -1 : 0; break;
      case 'jump': this._jump(m.dir < 0 ? -1 : 1); break;
      case 'lift': this._lift(!!m.all); break;
      case 'drop': this._drop(!!m.merge); break;
      case 'split': this._split(); break;
      case 'join': this._join(); break;
      case 'slide': this._slide(+m.delta || 0); break;
      case 'undo': this._undo(this.undo, this.redo); break;
      case 'redo': this._undo(this.redo, this.undo); break;
      case 'break': this.brk = m.on === undefined ? !this.brk : !!m.on; break;
      case 'reverse': this.rev = m.on === undefined ? !this.rev : !!m.on; break;
      case 'chop': this._chop(m.on === undefined ? !this.chop : !!m.on); break;
      case 'loopIn': this._loopPoint(true); break;
      case 'loopOut': this._loopPoint(false); break;
      case 'clear': this._clear(); break;
      case 'load': this._load(m); break;
      case 'dump': this._dump(m); break;
      default: break;
    }
  }

  tele() {
    const pk = this.peaks, peaks = [pk[0], pk[1], pk[2], pk[3]];
    pk[0] = pk[1] = pk[2] = pk[3] = 0;
    const beat = (60 / this.bpm) * this.sr;
    return {
      sec: this.sec, pos: this.pos, playing: this.playing, recording: this.recording, armed: this.armed,
      counting: this.counting, reverse: this._reversed(), speed: this.speed, track: this.track,
      loop: this.loop, loopIn: this.loopIn, loopOut: this.loopOut, length: TAPE_SECONDS, style: this.style,
      peaks, takesRev: this.takesRev,
      moving: this.moving, vel: this.vel, rec: this.recHeld, grid: this.grid,
      count: this.counting ? Math.ceil(this.countLeft / beat) : 0,
      clip: !!this.clip, undo: this.undo.length, redo: this.redo.length,
    };
  }

  // ───────────── transport ─────────────
  /** Direction the transport is set to run in (reverse play, the reverse trick or a negative speed). */
  _reversed() { return ((this.dir < 0) !== this.rev) !== (this.speed < 0); }

  _play(reverse) {
    if (this.counting) return;
    this.dir = reverse ? -1 : 1; this.reverse = this._reversed();
    if (this.playing) return;
    if (this.armed && this.countIn) {
      this.counting = true;
      this.countLeft = Math.round(((4 * 60) / this.bpm) * this.sr);
      return;
    }
    this._startPlay();
  }

  _startPlay() {
    this.playing = true;
    if (this.wind === 0) {
      // motor start is immediate: the level ramp makes it click-free
      this.scrubRem = 0;
      this.pos = Math.round(this.pos);
      this.vel = this.brk ? 0 : this.rev ? -this.dir * this.speed : this.dir * this.speed;
      this.jumped = true; this.aligned = false;
    }
  }

  _stop() {
    const was = this.playing || this.counting;
    if (this.recording) this._recEnd();
    this.playing = false; this.counting = false; this.armed = false; this.scrubRem = 0;
    if (this.chop) { this.chop = false; this.jumped = true; }
    if (was || this.saveIn > 0) this.saveIn = 0;
  }

  _seek(f) {
    if (this.recording) this._recBreak(true);
    this.pos = f !== f ? 0 : f < 0 ? 0 : f > this.frames ? this.frames : f;
    this.sec = this.pos / this.sr;
    this.scrubRem = 0; this.jumped = true; this.aligned = false;
    if (this.chop) this.chop = false;
  }

  _jump(dir) {
    const m = ((this.grid * 60) / this.bpm) * this.sr;
    const cur = this.pos / m;
    let k;
    if (dir > 0) k = Math.floor(cur + 1e-6) + 1;
    else {
      k = Math.ceil(cur - 1e-6) - 1;
      // while the tape runs, a marker just passed counts as the current one
      if (this.playing && this.vel > 0 && this.pos - k * m < 0.25 * this.sr * this.vel) k--;
    }
    if (k < 0) k = 0;
    this._seek(Math.round(k * m));
  }

  /** Put one loop point at the tape position. A point that would cross the other one takes it along, keeping the loop length. */
  _loopPoint(isIn) {
    const p = this.pos / this.sr;
    const a = this.loopIn < this.loopOut ? this.loopIn : this.loopOut, b = this.loopIn < this.loopOut ? this.loopOut : this.loopIn;
    if (isIn) { this.loopIn = p; this.loopOut = p >= b ? Math.min(TAPE_SECONDS, p + b - a) : b; }
    else { this.loopOut = p; this.loopIn = p <= a ? Math.max(0, p - (b - a)) : a; }
    this._loopUpdate();
  }

  _loopUpdate() {
    const a = Math.round(this.loopIn * this.sr), b = Math.round(this.loopOut * this.sr);
    this.li = a < b ? a : b; this.lo = a < b ? b : a;
    this.loopOk = this.lo - this.li >= 1024;
  }

  _chop(on) {
    if (on === this.chop) return;
    if (!on) { this.chop = false; this.jumped = true; return; }
    const sp = Math.abs(this.speed);
    if (!this.playing || sp < 0.01) return;
    const cl = Math.max(256, Math.round((60 / this.bpm / 4) * this.sr * sp));
    const p = Math.round(this.pos);
    let cs, ce;
    if (this.vel >= 0) {
      ce = p; cs = p - cl;
      if (cs < 0) { cs = 0; ce = cl; }
      this.cp = cs;
    } else {
      cs = p; ce = p + cl;
      if (ce > this.frames) { ce = this.frames; cs = ce - cl; }
      this.cp = ce;
    }
    this.cs = cs; this.ce = ce; this.chop = true; this.jumped = true;
  }

  _recGains() {
    const p = this.recPan, lv = this.recLevel;
    this.gLL = lv * (p > 0 ? 1 - p : 1); this.gRR = lv * (p < 0 ? 1 + p : 1);
    this.gLR = p > 0 ? lv * 0.414 * p : 0;   // left folded into right when panned right
    this.gRL = p < 0 ? lv * 0.414 * -p : 0;
  }

  // ───────────── audio ─────────────
  process(n, recL, recR, outs, ctx) {
    if (n > this.cap) this._ensure(n);
    if (ctx && ctx.bpm > 0) this.bpm = ctx.bpm;
    if (this.counting) {
      this.countLeft -= n;
      if (this.countLeft <= 0) { this.counting = false; this._startPlay(); }
    }
    const want = this.playing && this.wind === 0 && (this.recHeld || this.armed);
    if (want !== this.recording) { if (want) this._recStart(); else this._recEnd(); }
    if (this.job) this._jobStep();
    this._control(n);

    const any = this.any;
    any[0] = any[1] = any[2] = any[3] = 0;
    let a = 0;
    while (a < n) {
      const b = this._advance(a, n);
      this._render(a, b, outs);
      if (this.recording && recL) this._record(a, b, recL, recR || recL);
      a = b;
    }
    this.off = this.offT;
    this._colour(n, outs);

    if (this.endHit) { this.endHit = false; if (this.playing) this._stop(); }
    if (this.g === 0 && this.gT === 0) { this.w = 1; if (this.gran && this.granExit) this.gran = false; }
    this.sec = this.pos / this.sr;
    this.moving = this.playing || this.wind !== 0 || this.scrubRem !== 0 || this.vel !== 0;
    this.reverse = this._reversed();
    if (this.recording && ++this.recTick >= this.takesBlocks) { this.recTick = 0; this._recRegion(); }
    if (this.takesDirty && --this.takesWait <= 0) this._postTakes();
    // a rolling tape is saved as it goes, so a page that goes away loses seconds and not the take
    if (!this.playing) this.autoTick = 0;
    else if (++this.autoTick >= this.autoBlocks) { this.autoTick = 0; if (this.saveIn < 0) this.saveIn = 0; }
    // saving is paced: one chunk every few blocks
    if (this.saveIn >= 0) { if (this.saveIn > 0) this.saveIn--; else if (++this.saveTick >= SAVE_EVERY) { this.saveTick = 0; this._drain(1); } }
  }

  /** Per-block targets: motor speed and inertia, output level, granular heads, wow and flutter. */
  _control(n) {
    const disc = this.styleId === 3;
    let tv = 0, ka = this.kStop, km = this.mStop, gT = 0;
    if (this.wind !== 0) { tv = this.wind * WIND_X; ka = this.kWind; km = this.mWind; gT = WIND_GAIN; }
    else if (this.playing) {
      tv = this.rev ? -this.dir * this.speed : this.dir * this.speed; gT = 1;
      if (disc) { ka = 1; km = 0; if (this.brk) { gT = 0; if (this.g <= 0) tv = 0; } }   // digital: pause, no inertia
      else if (this.brk) { tv = 0; ka = this.kBreak; km = this.mBreak; }
      else { ka = this.kPlay; km = this.mPlay; }
    } else if (this.scrubRem !== 0) gT = 1;
    this.tv = tv; this.ka = ka; this.km = km; this.gT = gT;
    this.loopOn = this.loop && this.loopOk && this.playing && this.wind === 0;
    this.gv = this.dir < 0 ? -1 : 1;

    const wantGran = disc && (this.scrubRem !== 0 || this.wind !== 0);
    if (this.gran) this.granExit = !wantGran;
    else if (wantGran) {
      const src = this.chop ? this.cp : this.pos;
      if (this.g <= 0) { this.gran = true; this.granExit = false; this.h1 = src; this.w = 1; }
      else if (this.w >= 1) {
        this.gran = true; this.granExit = false;
        this.h2 = this.h1; this.h2v = this.hv; this.h1 = src; this.w = 0; this.wInc = this.granInc;
      }
    }
    if (this.jumped) {
      this.jumped = false;
      if (!this.gran && this.g > 0) { this.h2 = this.h1; this.h2v = this.hv; this.w = 0; this.wInc = this.xfInc; }
    }

    const adv = (n * (this.vel < 0 ? -this.vel : this.vel)) / this.sr;
    let o = LEAD;
    for (let k = 0; k < 3; k++) {
      let a = this.wA[k];
      const tg = this.wT[k];
      if (a !== tg) { a += (tg - a) * 0.03; if (a - tg < 1e-3 && tg - a < 1e-3) a = tg; this.wA[k] = a; }
      if (a !== 0) {
        let ph = this.wPh[k] + adv * WF_HZ[k];
        ph -= Math.floor(ph); this.wPh[k] = ph;
        o += a * (1 + sinT(ph));
      }
    }
    this.offT = o; this.offInc = (o - this.off) / n;
  }

  /** Move the tape sample by sample from index a. Stops after a discontinuity; returns the end index. */
  _advance(a, n) {
    const P1 = this.P1, P2 = this.P2, PT = this.PT, V = this.V, W1 = this.W1, G = this.G;
    const tv = this.tv, ka = this.ka, km = this.km, gT = this.gT, gUp = this.gUp, gDn = this.gDn, ks = this.ks;
    const wInc = this.wInc, h2v = this.h2v, offInc = this.offInc, gv = this.gv;
    const gran = this.gran, chop = this.chop, loopOn = this.loopOn;
    const li = this.li, lo = this.lo, ll = lo - li, end = this.frames, cs = this.cs, ce = this.ce, cl = ce - cs;
    let pos = this.pos, vel = this.vel, srem = this.scrubRem, g = this.g, w = this.w;
    let h1 = this.h1, h2 = this.h2, cp = this.cp, off = this.off, ds = this.ds, aligned = this.aligned;
    let x2 = a, i = a, v = 0;
    this.tapeJump = false;
    for (; i < n; i++) {
      const d = tv - vel;
      if (d !== 0) {
        aligned = false;
        if (ka >= 1) vel = tv;
        else {
          const st = d * ka;
          if (st < km && st > -km) { if (d <= km && d >= -km) vel = tv; else vel += d > 0 ? km : -km; }
          else vel += st;
        }
      }
      v = vel;
      let snap = false;
      if (srem !== 0) {
        let sv = srem * ks;
        if (sv > SCRUB_MAX) sv = SCRUB_MAX; else if (sv < -SCRUB_MAX) sv = -SCRUB_MAX;
        if (sv < SCRUB_END && sv > -SCRUB_END) { sv = 0; srem = 0; } else srem -= sv;
        v += sv; aligned = false;
      } else if (!aligned && vel === tv && (tv === 1 || tv === -1)) {
        // ease back onto whole frames so steady playback needs no interpolation
        const fr = pos - Math.round(pos);
        if (fr === 0) aligned = true;
        else if (fr > 0.001) v -= 0.001;
        else if (fr < -0.001) v += 0.001;
        else snap = true;
      }
      if (v > VMAX) v = VMAX; else if (v < -VMAX) v = -VMAX;
      if (g !== gT) {
        if (g < gT) { g += gUp; if (g > gT) g = gT; } else { g -= gDn; if (g < gT) g = gT; }
      }
      PT[i] = pos; V[i] = v;
      if (gran) { P1[i] = h1; h1 += gv; G[i] = g; }
      else {
        if (v > 0) ds = 1; else if (v < 0) ds = -1;
        const p1 = (chop ? cp : pos) + (ds > 0 ? off : -off);
        P1[i] = p1; h1 = p1 + v; off += offInc;
        const av = v < 0 ? -v : v;
        G[i] = av < GATE ? (av > GATE_LO ? g * (av - GATE_LO) * GATE_INV : 0) : g;
      }
      if (w < 1) { W1[i] = w; P2[i] = h2; h2 += h2v; w += wInc; x2 = i + 1; if (w > 1) w = 1; }
      else W1[i] = 1;

      let np = pos + v, jump = false;
      if (snap) { np = Math.round(np); aligned = true; }
      if (np <= 0 && v < 0) { np = 0; vel = 0; srem = 0; this.endHit = true; }
      else if (np >= end && v > 0) { np = end; vel = 0; srem = 0; this.endHit = true; }
      else if (loopOn) {
        if (v > 0) { if (pos < lo && np >= lo) { np -= ll; jump = true; this.tapeJump = true; } }
        else if (v < 0 && pos > li && np <= li) { np += ll; jump = true; this.tapeJump = true; }
      }
      pos = np;
      if (chop) {
        jump = false;
        cp += v;
        if (v > 0) { if (cp >= ce) { cp -= cl; jump = true; } }
        else if (v < 0 && cp <= cs) { cp += cl; jump = true; }
      }
      let brk = this.tapeJump;
      if (gran) {
        if (w >= 1) {
          // next grain: the current one becomes the outgoing head
          h2 = h1; this.h2v = gv; h1 = chop ? cp : pos; w = 0; brk = true;
          // leave the grains only for a moving tape: at rest they play on until the level has faded
          if (this.granExit && (v >= GATE || v <= -GATE)) { this.gran = false; this.wInc = this.xfInc; } else this.wInc = this.granInc;
        }
      } else if (jump) { h2 = h1; this.h2v = v; w = 0; this.wInc = this.xfInc; brk = true; }
      if (brk) { i++; break; }
    }
    this.pos = pos; this.vel = vel; this.scrubRem = srem; this.g = g; this.w = w;
    this.h1 = h1; this.h2 = h2; this.cp = cp; this.off = off; this.ds = ds; this.aligned = aligned; this.hv = v;
    this.x2 = x2;
    return i;
  }

  /** Copy frames [lo, lo + cnt) of a track into the float scratch buffers. Returns false when all are blank. */
  _fetch(t, lo, cnt) {
    const ch = this.chunks[t], sL = this.sL, sR = this.sR, nC = this.nChunks;
    let any = false, j = 0, k = lo;
    if (k < 0) {
      const z = -k < cnt ? -k : cnt;
      sL.fill(0, 0, z); sR.fill(0, 0, z); j = z; k = 0;
    }
    while (j < cnt) {
      const ci = k >> CSH;
      if (ci >= nC) { sL.fill(0, j, cnt); sR.fill(0, j, cnt); break; }
      const o = k & CMASK;
      let m = CH - o;
      if (m > cnt - j) m = cnt - j;
      const c = ch[ci];
      if (c) {
        any = true;
        let q = o << 1;
        for (const e = j + m; j < e; j++, q += 2) { sL[j] = c[q] * INV; sR[j] = c[q + 1] * INV; }
      } else { sL.fill(0, j, j + m); sR.fill(0, j, j + m); j += m; }
      k += m;
    }
    return any;
  }

  /** Read both heads for samples [a, b) of every track. */
  _render(a, b, outs) {
    const P1 = this.P1, P2 = this.P2, W1 = this.W1, sL = this.sL, sR = this.sR, x2 = this.x2;
    let mn = P1[a], mx = mn;
    for (let i = a + 1; i < b; i++) { const p = P1[i]; if (p < mn) mn = p; else if (p > mx) mx = p; }
    const lo1 = Math.floor(mn) - 1, c1 = Math.floor(mx) + 3 - lo1;
    let lo2 = 0, c2 = 0;
    if (x2 > a) {
      mn = P2[a]; mx = mn;
      for (let i = a + 1; i < x2; i++) { const p = P2[i]; if (p < mn) mn = p; else if (p > mx) mx = p; }
      lo2 = Math.floor(mn) - 1; c2 = Math.floor(mx) + 3 - lo2;
    }
    for (let t = 0; t < NUM_TRACKS; t++) {
      const L = outs[t][0], R = outs[t][1];
      if (this.used[t] === 0) { L.fill(0, a, b); R.fill(0, a, b); continue; }
      if (c1 <= this.span && this._fetch(t, lo1, c1)) {
        this.any[t] = 1;
        for (let i = a; i < b; i++) {
          const p = P1[i] - lo1, k = p | 0, f = p - k, wt = W1[i];
          if (f === 0) { L[i] = sL[k] * wt; R[i] = sR[k] * wt; continue; }
          let xm = sL[k - 1], x0 = sL[k], x1 = sL[k + 1], xp = sL[k + 2];
          let c = (x1 - xm) * 0.5, v = x0 - x1, u = c + v, q = u + v + (xp - x0) * 0.5;
          L[i] = (((q * f - (u + q)) * f + c) * f + x0) * wt;
          xm = sR[k - 1]; x0 = sR[k]; x1 = sR[k + 1]; xp = sR[k + 2];
          c = (x1 - xm) * 0.5; v = x0 - x1; u = c + v; q = u + v + (xp - x0) * 0.5;
          R[i] = (((q * f - (u + q)) * f + c) * f + x0) * wt;
        }
      } else { L.fill(0, a, b); R.fill(0, a, b); }
      if (x2 > a && c2 <= this.span && this._fetch(t, lo2, c2)) {
        this.any[t] = 1;
        for (let i = a; i < x2; i++) {
          const p = P2[i] - lo2, k = p | 0, f = p - k, wt = 1 - W1[i];
          let xm = sL[k - 1], x0 = sL[k], x1 = sL[k + 1], xp = sL[k + 2];
          let c = (x1 - xm) * 0.5, v = x0 - x1, u = c + v, q = u + v + (xp - x0) * 0.5;
          L[i] += (((q * f - (u + q)) * f + c) * f + x0) * wt;
          xm = sR[k - 1]; x0 = sR[k]; x1 = sR[k + 1]; xp = sR[k + 2];
          c = (x1 - xm) * 0.5; v = x0 - x1; u = c + v; q = u + v + (xp - x0) * 0.5;
          R[i] += (((q * f - (u + q)) * f + c) * f + x0) * wt;
        }
      }
    }
  }

  /** Transport level, edit de-click and the tape style's colour, per track. */
  _colour(n, outs) {
    const G = this.G, dk = this.declick ? this.dkMask : 0, fInc = this.dkInc, st = this.styleId;
    const lpOn = st === 1 || st === 2, lp2 = st === 2, hpOn = st === 2;
    const al = this.lpA, ah = this.hpA, k3 = this.satK, hissA = this.hissA, live = this.g > 0 || G[0] > 0;
    this.declick = false; this.dkMask = 0;
    for (let t = 0; t < NUM_TRACKS; t++) {
      const L = outs[t][0], R = outs[t][1], S = this.ts[t];
      // an edit under the head: fade from the last output value into the new audio
      let fw = S.fw, fL = S.fL, fR = S.fR;
      if (dk & (1 << t)) { fL = S.lastL; fR = S.lastR; fw = fL !== 0 || fR !== 0 || this.any[t] !== 0 ? 1 : 0; }
      const hiss = hissA !== 0 && live && this.used[t] > 0 ? hissA : 0;
      if ((live && this.any[t] !== 0) || hiss !== 0 || fw > 0) S.tail = TAIL;
      else if (S.tail > 0) S.tail--;
      else {
        S.lastL = 0; S.lastR = 0; S.z1l = 0; S.z1r = 0; S.z2l = 0; S.z2r = 0; S.hl = 0; S.hr = 0;
        if (this.any[t] !== 0) { L.fill(0, 0, n); R.fill(0, 0, n); }
        continue;
      }
      const nz = S.nz;
      let z1l = S.z1l, z1r = S.z1r, z2l = S.z2l, z2r = S.z2r, hl = S.hl, hr = S.hr;
      let pk = this.peaks[t], rl = 0, rr = 0;
      for (let i = 0; i < n; i++) {
        const gi = G[i];
        let l = L[i] * gi, r = R[i] * gi;
        if (fw > 0) { l += (fL - l) * fw; r += (fR - r) * fw; fw -= fInc; }
        rl = l; rr = r;
        if (hiss !== 0) { const hg = hiss * gi; l += nz.next() * hg; r += nz.next() * hg; }
        if (hpOn) { hl += ah * (l - hl); l -= hl; hr += ah * (r - hr); r -= hr; }
        if (lpOn) {
          z1l += al * (l - z1l); l = z1l; z1r += al * (r - z1r); r = z1r;
          if (lp2) { z2l += al * (l - z2l); l = z2l; z2r += al * (r - z2r); r = z2r; }
        }
        if (k3 !== 0) {
          if (l > 1.25) l = 1.25; else if (l < -1.25) l = -1.25;
          if (r > 1.25) r = 1.25; else if (r < -1.25) r = -1.25;
          l -= k3 * l * l * l; r -= k3 * r * r * r;
        }
        L[i] = l; R[i] = r;
        if (l > pk) pk = l; else if (-l > pk) pk = -l;
        if (r > pk) pk = r; else if (-r > pk) pk = -r;
      }
      // keep the filter states out of the denormal range
      if (z1l < 1e-18 && z1l > -1e-18) z1l = 0;
      if (z1r < 1e-18 && z1r > -1e-18) z1r = 0;
      if (z2l < 1e-18 && z2l > -1e-18) z2l = 0;
      if (z2r < 1e-18 && z2r > -1e-18) z2r = 0;
      if (hl < 1e-18 && hl > -1e-18) hl = 0;
      if (hr < 1e-18 && hr > -1e-18) hr = 0;
      S.fw = fw > 0 ? fw : 0; S.fL = fL; S.fR = fR; S.lastL = rl; S.lastR = rr;
      S.z1l = z1l; S.z1r = z1r; S.z2l = z2l; S.z2r = z2r; S.hl = hl; S.hr = hr;
      this.peaks[t] = pk;
    }
  }

  // ───────────── recording ─────────────
  _recStart() {
    if (this.job) this._jobRun(Infinity);
    this.recording = true; this.recTrack = this.track; this.recTick = 0;
    this._begin('rec');
    this.rpValid = false; this.rfOn = false;
    this.recLo = Infinity; this.recHi = -Infinity;
    this.rg = 0;
  }

  _recEnd() {
    if (!this.recording) return;
    this._recBreak(true);
    this.recording = false;
    this._commit();
    if (this.takesDirty) this._postTakes();
  }

  /**
   * Close the running stretch of recording. With `leave` the head is about to leave it for good: the end of
   * what was just recorded fades out, and whatever is recorded next fades in again.
   */
  _recBreak(leave) {
    if (this.rpValid) {
      const p0 = this.rpPos, v = this.rpV;
      if (v > 0) this._recConst(Math.ceil(p0), Math.ceil(p0 + v) - 1);
      else if (v < 0) this._recConst(Math.floor(p0 + v) + 1, Math.floor(p0));
      this.rpValid = false;
    }
    if (leave) { this._recFade(this.rpV < 0); this.rg = 0; }
    this._recRegion();
    this.recLo = Infinity; this.recHi = -Infinity;
  }

  /** Fold what has been recorded so far into the track's takes. */
  _recRegion() {
    if (this.recHi > this.recLo && this._mergeRegion(this.recTrack, this.recLo, this.recHi)) this.takesDirty = true;
  }

  /**
   * Punch out: fade the newest end of the stretch that was just recorded. Only what this recording added is
   * faded; what was on tape before (kept for undo) stays as it was.
   */
  _recFade(backward) {
    const op = this.op, t = this.recTrack, ch = this.chunks[t];
    let n = this.recHi - this.recLo;
    if (!op || op.over || !(n > 0)) return;
    if (n > this.punchN) n = this.punchN;
    const inv = 1 / (n + 1);
    let k = backward ? this.recLo : this.recHi - n;
    for (let j = 0; j < n; j++, k++) {
      const ci = k >> CSH, c = ch[ci], old = op.map.get((t << 12) | ci);
      if (!c || old === undefined) continue;
      this.dirty[t][ci] = 1;
      const o = (k & CMASK) << 1, g = (backward ? j + 1 : n - j) * inv;
      const a = old ? old[o] : 0, b = old ? old[o + 1] : 0;
      c[o] = Math.round(a + (c[o] - a) * g); c[o + 1] = Math.round(b + (c[o + 1] - b) * g);
    }
  }

  /** Overdub the last input sample onto frames k0..k1. */
  _recConst(k0, k1) {
    if (k0 < 0) k0 = 0;
    if (k1 >= this.frames) k1 = this.frames - 1;
    if (k1 < k0) return;
    const t = this.recTrack, l = this.rpL, r = this.rpR;
    let ci = -1, c = null;
    for (let k = k0; k <= k1; k++) {
      const cc = k >> CSH;
      if (cc !== ci) { ci = cc; c = this._touch(t, cc, false); }
      const o = (k & CMASK) << 1;
      let v = c[o] + l; c[o] = v > KNEE || v < -KNEE ? sat16(v) : Math.round(v);
      v = c[o + 1] + r; c[o + 1] = v > KNEE || v < -KNEE ? sat16(v) : Math.round(v);
    }
    if (k0 < this.recLo) this.recLo = k0;
    if (k1 + 1 > this.recHi) this.recHi = k1 + 1;
  }

  /** Write input samples [a, b) at tape rate onto the frames between consecutive head positions. */
  _record(a, b, inL, inR) {
    const PT = this.PT, t = this.recTrack, end = this.frames;
    const gll = this.gLL * 32768, grr = this.gRR * 32768, glr = this.gLR * 32768, grl = this.gRL * 32768;
    let p0 = this.rpPos, l0 = this.rpL, r0 = this.rpR, valid = this.rpValid;
    let lo = this.recLo, hi = this.recHi, ci = -1, c = null;
    let rg = this.rg;
    const rgInc = this.rgInc;

    // slower than normal speed: band-limit the input to what the tape can hold
    const av = Math.abs(this.V[a]), rf = this.rf;
    const filt = av < 0.97 && av > 0;
    if (filt) {
      if (!this.rfOn || Math.abs(av - this.rfV) > this.rfV * 0.03) {
        const hz = Math.max(20, 0.38 * this.sr * av);
        for (let k = 0; k < 4; k++) rf[k].set('lowpass', hz, k & 1 ? 1.3 : 0.54, 0, this.sr);
        this.rfV = av;
      }
      if (!this.rfOn) { for (let k = 0; k < 4; k++) rf[k].reset(); this.rfOn = true; }
    } else this.rfOn = false;

    for (let i = a; i < b; i++) {
      let xl = inL[i], xr = inR[i];
      if (!(xl === xl)) xl = 0;
      if (!(xr === xr)) xr = 0;
      let l = xl * gll + xr * grl, r = xr * grr + xl * glr;
      if (filt) { l = rf[1].process(rf[0].process(l)); r = rf[3].process(rf[2].process(r)); }
      if (rg < 1) { rg += rgInc; if (rg > 1) rg = 1; l *= rg; r *= rg; }   // punch in
      const p = PT[i];
      if (valid && p !== p0) {
        if (p > p0) {
          let k = Math.ceil(p0);
          if (k < p && k < end) {
            const inv = 1 / (p - p0);
            if (k < lo) lo = k;
            for (; k < p && k < end; k++) {
              const f = (k - p0) * inv, cc = k >> CSH;
              if (cc !== ci) { ci = cc; c = this._touch(t, cc, false); }
              const o = (k & CMASK) << 1;
              let v = c[o] + l0 + (l - l0) * f; c[o] = v > KNEE || v < -KNEE ? sat16(v) : Math.round(v);
              v = c[o + 1] + r0 + (r - r0) * f; c[o + 1] = v > KNEE || v < -KNEE ? sat16(v) : Math.round(v);
            }
            if (k > hi) hi = k;
          }
        } else {
          let k = Math.floor(p0);
          if (k >= end) k = end - 1;
          if (k > p && k >= 0) {
            const inv = 1 / (p0 - p);
            if (k + 1 > hi) hi = k + 1;
            for (; k > p && k >= 0; k--) {
              const f = (p0 - k) * inv, cc = k >> CSH;
              if (cc !== ci) { ci = cc; c = this._touch(t, cc, false); }
              const o = (k & CMASK) << 1;
              let v = c[o] + l0 + (l - l0) * f; c[o] = v > KNEE || v < -KNEE ? sat16(v) : Math.round(v);
              v = c[o + 1] + r0 + (r - r0) * f; c[o + 1] = v > KNEE || v < -KNEE ? sat16(v) : Math.round(v);
            }
            if (k + 1 < lo) lo = k + 1;
          }
        }
      }
      p0 = p; l0 = l; r0 = r; valid = true;
    }
    this.rpPos = p0; this.rpL = l0; this.rpR = r0; this.rpValid = valid; this.rpV = this.V[b - 1];
    this.recLo = lo; this.recHi = hi; this.rg = rg;

    if (this.tapeJump) {
      // loop wrap: finish up to the loop edge, then cover the stretch from the other edge to the new position
      const v = this.rpV;
      if (v > 0) { this._recConst(Math.ceil(p0), this.lo - 1); this._recRegion(); this.recLo = Infinity; this.recHi = -Infinity; this._recConst(this.li, Math.ceil(this.pos) - 1); }
      else { this._recConst(this.li + 1, Math.floor(p0)); this._recRegion(); this.recLo = Infinity; this.recHi = -Infinity; this._recConst(Math.floor(this.pos) + 1, this.lo); }
      this.rpValid = false;
    }
  }

  // ───────────── storage ─────────────
  _begin(kind) { this.touched = 0; this.op = { kind, takes: this._cloneTakes(), map: new Map(), bytes: 0, over: false }; }

  /**
   * Get a chunk for writing: marks it dirty, keeps its previous content for undo (once per operation) and
   * allocates it when blank. With release the chunk is handed to the undo record and the slot is blanked.
   * A chunk the clipboard holds is left as it is: the tape continues on a copy.
   */
  _touch(t, ci, release) {
    const ch = this.chunks[t], key = (t << 12) | ci, op = this.op;
    let c = ch[ci];
    const held = c !== null && this.clipSet.has(c);
    this.dirty[t][ci] = 1; this.touched |= 1 << t;
    if (op && !op.over && !op.map.has(key)) {
      if (release) { op.map.set(key, c); if (c) { op.bytes += CBYTES; this.used[t]--; } ch[ci] = null; return null; }
      if (held) { op.map.set(key, c); c = ch[ci] = c.slice(); } else op.map.set(key, c ? c.slice() : null);
      if (c) { op.bytes += CBYTES; if (op.bytes > UNDO_BYTES * 2) { op.over = true; op.map.clear(); } }
    } else if (release) { if (c) this.used[t]--; ch[ci] = null; return null; }
    else if (held) c = ch[ci] = c.slice();
    if (!c) { c = ch[ci] = new Int16Array(CLEN); this.used[t]++; }
    return c;
  }

  _commit() {
    const op = this.op;
    this.op = null;
    if (!op) return;
    if (op.over) { this.undo.length = 0; this.redo.length = 0; return; }
    if (op.map.size === 0 && this._sameTakes(op.takes)) return;
    this.undo.push(op); this.redo.length = 0;
    while (this.undo.length > UNDO_OPS) this.undo.shift();
    let total = 0;
    for (let i = 0; i < this.undo.length; i++) total += this.undo[i].bytes;
    while (total > UNDO_BYTES && this.undo.length > 1) total -= this.undo.shift().bytes;
  }

  _undo(from, to) {
    if (this.recording || !from.length) return false;
    const op = from.pop();
    let bytes = 0;
    this.touched = 0;
    for (const [key, saved] of op.map) {
      const ch = this.chunks[key >> 12], ci = key & 4095, cur = ch[ci];
      op.map.set(key, cur); ch[ci] = saved; this.dirty[key >> 12][ci] = 1; this.touched |= 1 << (key >> 12);
      if (cur) bytes += CBYTES;
    }
    op.bytes = bytes;
    const tk = this.takes; this.takes = op.takes; op.takes = tk;
    to.push(op);
    this._edited();
    return true;
  }

  _cloneTakes() {
    const out = [];
    for (let t = 0; t < NUM_TRACKS; t++) {
      const a = [], tk = this.takes[t];
      for (let i = 0; i < tk.length; i++) a.push({ s: tk[i].s, e: tk[i].e });
      out.push(a);
    }
    return out;
  }

  _sameTakes(o) {
    for (let t = 0; t < NUM_TRACKS; t++) {
      const a = this.takes[t], b = o[t];
      if (a.length !== b.length) return false;
      for (let i = 0; i < a.length; i++) if (a[i].s !== b[i].s || a[i].e !== b[i].e) return false;
    }
    return true;
  }

  _recount() {
    for (let t = 0; t < NUM_TRACKS; t++) {
      const ch = this.chunks[t];
      let u = 0;
      for (let i = 0; i < ch.length; i++) if (ch[i]) u++;
      this.used[t] = u;
    }
  }

  _hasData(t, s, n) {
    const ch = this.chunks[t], c1 = (s + n - 1) >> CSH;
    for (let ci = s >> CSH; ci <= c1; ci++) if (ch[ci]) return true;
    return false;
  }

  _readInt(t, s, n, dst, d) {
    const ch = this.chunks[t];
    let k = s, left = n;
    while (left > 0) {
      const o = k & CMASK, c = ch[k >> CSH];
      let m = CH - o;
      if (m > left) m = left;
      if (c) dst.set(c.subarray(o << 1, (o + m) << 1), d); else dst.fill(0, d, d + (m << 1));
      k += m; left -= m; d += m << 1;
    }
  }

  _zero(t, s, n, free) {
    const ch = this.chunks[t];
    let k = s, left = n;
    while (left > 0) {
      const ci = k >> CSH, o = k & CMASK;
      let m = CH - o;
      if (m > left) m = left;
      if (ch[ci]) {
        if (free && m === CH) this._touch(t, ci, true);
        else this._touch(t, ci, false).fill(0, o << 1, (o + m) << 1);
      }
      k += m; left -= m;
    }
  }

  /**
   * Write n frames from src[j ..] at frame s: replacing, or with `sum` added to what is there. `fresh` says
   * that this operation has not written to these frames before: tape that was blank when the operation
   * began then takes a plain copy.
   */
  _writeInt(t, s, n, src, j, sum, fresh) {
    const op = this.op, copy = fresh && op && !op.over;
    let k = s, left = n;
    while (left > 0) {
      const o = k & CMASK;
      let m = CH - o;
      if (m > left) m = left;
      const c = this._touch(t, k >> CSH, false);
      if (sum && !(copy && op.map.get((t << 12) | (k >> CSH)) === null)) {
        let q = o << 1;
        for (const e = q + (m << 1); q < e; q++, j++) { const v = c[q] + src[j]; c[q] = v > KNEE || v < -KNEE ? sat16(v) : v; }
      } else { c.set(src.subarray(j, j + (m << 1)), o << 1); j += m << 1; }
      k += m; left -= m;
    }
  }

  // ───────────── takes ─────────────
  /** Index of the take under frame p (a take's end counts when nothing starts there). */
  _takeAt(t, p) {
    const tk = this.takes[t];
    let hit = -1;
    for (let i = 0; i < tk.length; i++) {
      if (p >= tk[i].s && p < tk[i].e) return i;
      if (p === tk[i].e) hit = i;
    }
    return hit;
  }

  /** Add [s, e) to a track's takes. Takes it overlaps are merged with it; takes it only touches stay apart. */
  _mergeRegion(t, s, e) {
    const tk = this.takes[t];
    for (let i = 0; i < tk.length; i++) if (tk[i].s <= s && tk[i].e >= e) return false;
    const out = [];
    let placed = false;
    for (let i = 0; i < tk.length; i++) {
      const k = tk[i];
      if (k.e <= s) out.push(k);
      else if (k.s >= e) { if (!placed) { out.push({ s, e }); placed = true; } out.push(k); }
      else { if (k.s < s) s = k.s; if (k.e > e) e = k.e; }
    }
    if (!placed) out.push({ s, e });
    this.takes[t] = out;
    return true;
  }

  /** Remove [s, e) from a track's takes, trimming or splitting the ones that straddle it. */
  _cutTakes(t, s, e) {
    const tk = this.takes[t], out = [];
    for (let i = 0; i < tk.length; i++) {
      const k = tk[i];
      if (k.e <= s || k.s >= e) { out.push(k); continue; }
      if (k.s < s) out.push({ s: k.s, e: s });
      if (k.e > e) out.push({ s: e, e: k.e });
    }
    this.takes[t] = out;
  }

  _postTakes() {
    const tracks = [];
    for (let t = 0; t < NUM_TRACKS; t++) {
      const a = [], tk = this.takes[t];
      for (let i = 0; i < tk.length; i++) a.push({ start: tk[i].s / this.sr, end: tk[i].e / this.sr });
      tracks.push(a);
    }
    this.takesRev++; this.takesDirty = false; this.takesWait = this.takesBlocks;
    this.post({ t: 'evt', name: 'tapeTakes', tracks, rev: this.takesRev, tape: this.tag });
  }

  /** After any edit: refresh bookkeeping, tell the main thread, smooth the output, schedule a save. */
  _edited() {
    this._recount();
    this._postTakes();
    if (this.g > 0) { this.declick = true; this.dkMask |= this.touched; }
    if (!this.playing) this.saveIn = this.saveDelay;
  }

  // ───────────── edits ─────────────
  _lift(all) {
    if (this.recording) this._recEnd();
    const p = Math.round(this.pos), rs = [-1, -1, -1, -1], re = [0, 0, 0, 0];
    let s = Infinity, n = 0;
    if (all && this.loop && this.loopOk) {
      for (let t = 0; t < NUM_TRACKS; t++) if (this._hasData(t, this.li, this.lo - this.li)) { rs[t] = this.li; re[t] = this.lo; n++; }
      s = this.li;
    } else {
      for (let t = 0; t < NUM_TRACKS; t++) {
        if (!all && t !== this.track) continue;
        const i = this._takeAt(t, p);
        if (i < 0) continue;
        rs[t] = this.takes[t][i].s; re[t] = this.takes[t][i].e; n++;
        if (rs[t] < s) s = rs[t];
      }
    }
    if (!n) return false;
    this._begin('lift');
    const clip = { tracks: [null, null, null, null], n }, refs = new Set();
    for (let t = 0; t < NUM_TRACKS; t++) {
      if (rs[t] < 0) continue;
      const len = re[t] - rs[t];
      clip.tracks[t] = { parts: this._cut(t, rs[t], len, refs), off: rs[t] - s, len };
      this._zero(t, rs[t], len, true);
      this._cutTakes(t, rs[t], re[t]);
    }
    this.clip = clip; this.clipSet = refs;
    this._commit();
    this._edited();
    return true;
  }

  /**
   * Frames [s, s + n) of a track as clipboard parts {d, at, len} (at = offset in frames, d = interleaved
   * audio). A chunk that lies wholly inside is taken as it is, without copying, and noted in `refs`;
   * the ends are copied; blank tape gives no part.
   */
  _cut(t, s, n, refs) {
    const ch = this.chunks[t], parts = [];
    let k = s, left = n;
    while (left > 0) {
      const o = k & CMASK, c = ch[k >> CSH];
      let m = CH - o;
      if (m > left) m = left;
      if (c) {
        if (m === CH) { parts.push({ d: c, at: k - s, len: m }); refs.add(c); }
        else parts.push({ d: c.slice(o << 1, (o + m) << 1), at: k - s, len: m });
      }
      k += m; left -= m;
    }
    return parts;
  }

  _drop(merge) {
    const clip = this.clip;
    if (!clip) return false;
    if (this.recording) this._recEnd();
    const p = Math.round(this.pos), single = merge || clip.n === 1;
    const w = [];
    let endAt = p, fresh = true;
    this._begin('drop');
    for (let t = 0; t < NUM_TRACKS; t++) {
      const c = clip.tracks[t];
      if (!c) continue;
      const to = single ? this.track : t, s = p + c.off;
      let len = c.len;
      if (s + len > this.frames) len = this.frames - s;
      if (len <= 0) continue;
      for (let i = 0; i < c.parts.length; i++) {
        const part = c.parts[i], m = part.at + part.len > len ? len - part.at : part.len;
        if (m > 0) w.push({ t: to, s: s + part.at, n: m, d: part.d, fresh });
      }
      if (single) fresh = false;   // further clipboard tracks land on the same tape
      this._mergeRegion(to, s, s + len);
      this.touched |= 1 << to;
      if (s + len > endAt) endAt = s + len;
    }
    // the audio is written from the head on: the start now, the rest chunk by chunk over the next blocks,
    // so a long clip does not hold up the audio thread. Tracks merged onto one tape keep their order instead.
    const ordered = !single || clip.n === 1;
    if (ordered) w.sort(byStart);
    let now = 0;
    while (now < w.length && w[now].s < p + DROP_NOW) now++;
    this.job = { op: this.op, w, i: 0, at: 0, ordered, lo: p, hi: endAt };
    this.op = null;
    if (!this.playing && endAt > p) { this.pos = endAt; this.sec = endAt / this.sr; this.aligned = false; }
    this._jobRun(0);
    while (this.job && this.job.i < now) this._jobRun(1);
    this._edited();
    return true;
  }

  /** Continue the drop in progress with `max` writes inside one chunk of tape each; the last one completes the operation. */
  _jobRun(max) {
    const j = this.job, w = j.w, map = j.op.map;
    let i = j.i, at = j.at;
    this.op = j.op;
    for (; i < w.length && max > 0; max--) {
      const x = w[i], k = x.s + at, ci = k >> CSH, key = (x.t << 12) | ci;
      // blank tape takes a plain copy (cheap); summing is done in smaller pieces
      const plain = x.fresh && !j.op.over && (map.has(key) ? map.get(key) === null : this.chunks[x.t][ci] === null);
      let m = x.n - at, room = CH - (k & CMASK);
      if (!plain && room > DROP_SUM) room = DROP_SUM;
      if (m > room) m = room;
      this._writeInt(x.t, x.s + at, m, x.d, at << 1, true, x.fresh);
      at += m;
      if (at >= x.n) { i++; at = 0; }
    }
    j.i = i; j.at = at;
    if (i < w.length) { this.op = null; if (j.ordered) j.lo = w[i].s; return; }
    this.job = null;
    this._commit();
    this.saveT = 0; this.saveC = 0;
    if (!this.playing) this.saveIn = this.saveDelay;
  }

  /**
   * Once per block while a drop is being written: one more piece, or all of it at once when something that
   * can be heard (the tape position, a read head, the chopped slice, a loop point) is close to unwritten tape.
   */
  _jobStep() {
    const j = this.job, lo = j.lo - DROP_GUARD, hi = j.hi + DROP_GUARD;
    let near = false;
    if (this.playing || this.wind !== 0 || this.scrubRem !== 0 || this.vel !== 0 || this.g > 0) {
      const p = this.pos, a = this.h1, b = this.h2;
      near = (p > lo && p < hi) || (a > lo && a < hi) || (this.w < 1 && b > lo && b < hi)
        || (this.chop && this.ce > lo && this.cs < hi)
        || (this.loop && this.loopOk && ((this.li > lo && this.li < hi) || (this.lo > lo && this.lo < hi)));
    }
    this._jobRun(near ? Infinity : 1);
  }

  _split() {
    if (this.recording) this._recEnd();
    const p = Math.round(this.pos), tk = this.takes[this.track];
    for (let i = 0; i < tk.length; i++) {
      const k = tk[i];
      if (p > k.s && p < k.e) {
        this._begin('split');
        tk.splice(i, 1, { s: k.s, e: p }, { s: p, e: k.e });
        this._commit();
        this._edited();
        return true;
      }
    }
    return false;
  }

  _join() {
    if (this.recording) this._recEnd();
    const p = Math.round(this.pos), tk = this.takes[this.track];
    if (tk.length < 2) return false;
    let a = -1;
    const i = this._takeAt(this.track, p);
    if (i >= 0) {
      // the playhead is on a take: join it with the neighbour on the nearer side
      if (i === 0) a = 0;
      else if (i === tk.length - 1) a = i - 1;
      else a = p - tk[i].s <= tk[i].e - p ? i - 1 : i;
    } else {
      for (let k = 0; k + 1 < tk.length; k++) if (tk[k].e <= p && tk[k + 1].s >= p) a = k;
    }
    if (a < 0) return false;
    this._begin('join');
    tk.splice(a, 2, { s: tk[a].s, e: tk[a + 1].e });
    this._commit();
    this._edited();
    return true;
  }

  _slide(delta) {
    if (this.recording) this._recEnd();
    const t = this.track, tk = this.takes[t], i = this._takeAt(t, Math.round(this.pos));
    if (i < 0) return false;
    const k = tk[i], lo = i > 0 ? tk[i - 1].e : 0, hi = i + 1 < tk.length ? tk[i + 1].s : this.frames;
    let d = Math.round(delta * this.sr);
    if (k.s + d < lo) d = lo - k.s; else if (k.e + d > hi) d = hi - k.e;
    if (d === 0) return false;
    // consecutive slides of the same take share one undo step
    const last = this.undo[this.undo.length - 1];
    if (last && last.kind === 'slide' && last.track === t && last.at === k.s && this.redo.length === 0) { this.op = this.undo.pop(); this.touched = 0; }
    else this._begin('slide');
    const n = k.e - k.s;
    if (!this.tmp || this.tmp.length < n * 2) this.tmp = new Int16Array(n * 2);
    this._readInt(t, k.s, n, this.tmp, 0);
    this._zero(t, k.s, n, false);
    this._writeInt(t, k.s + d, n, this.tmp, 0, false);
    tk[i] = { s: k.s + d, e: k.e + d };
    this.op.track = t; this.op.at = k.s + d;
    this._commit();
    if (!this.playing) {
      const np = this.pos + d;
      this.pos = np < 0 ? 0 : np > this.frames ? this.frames : np;
      this.sec = this.pos / this.sr;
    }
    this._edited();
    return true;
  }

  // ───────────── persistence ─────────────
  _postChunk(t, ci) {
    const ch = this.chunks[t], c = ch[ci];
    let data = null;
    this.dirty[t][ci] = 0;
    if (c) { if (isSilent(c)) { ch[ci] = null; this.used[t]--; } else data = c.slice(); }
    this.post({ t: 'evt', name: 'tapeChunk', track: t, index: ci, data, tape: this.tag }, data ? [data.buffer] : undefined);
  }

  /** Post up to `max` modified chunks; tapeSaved follows the last one. */
  _drain(max) {
    let t = this.saveT, ci = this.saveC, sent = 0;
    for (; t < NUM_TRACKS; t++, ci = 0) {
      const d = this.dirty[t];
      for (; ci < this.nChunks; ci++) {
        if (!d[ci]) continue;
        this._postChunk(t, ci); this.saveN++;
        if (++sent >= max) { this.saveT = t; this.saveC = ci + 1; return; }
      }
    }
    this.saveT = 0; this.saveC = 0; this.saveIn = -1;
    if (this.saveN > 0 || this.saveForce) this.post({ t: 'evt', name: 'tapeSaved', chunks: this.saveN, tape: this.tag });
    this.saveN = 0; this.saveForce = false;
  }

  _dump(m) {
    if (m.tape !== undefined && typeof m.tape !== 'object') this.tag = m.tape;
    if (this.recording) this._recBreak();
    if (m.all) for (let t = 0; t < NUM_TRACKS; t++) for (let ci = 0; ci < this.nChunks; ci++) if (this.chunks[t][ci]) this.dirty[t][ci] = 1;
    this.saveT = 0; this.saveC = 0; this.saveForce = true;
    this._drain(Infinity);
  }

  _halt() {
    if (this.recording) this._recEnd();
    this.op = null; this.job = null;
    this.playing = false; this.counting = false; this.armed = false;
    this.vel = 0; this.scrubRem = 0; this.chop = false; this.jumped = true; this.aligned = false;
    this.undo.length = 0; this.redo.length = 0;
    this.saveIn = -1; this.saveT = 0; this.saveC = 0; this.saveN = 0; this.saveForce = false;
    if (this.g > 0) { this.declick = true; this.dkMask = 15; }
  }

  _clear() {
    this._halt();
    for (let t = 0; t < NUM_TRACKS; t++) {
      const ch = this.chunks[t];
      for (let ci = 0; ci < this.nChunks; ci++) {
        if (ch[ci] || this.dirty[t][ci]) { ch[ci] = null; this._postChunk(t, ci); }
      }
      this.takes[t] = []; this.used[t] = 0;
    }
    this.pos = 0; this.sec = 0;
    this._postTakes();
    this.post({ t: 'evt', name: 'tapeSaved', chunks: 0, tape: this.tag });
  }

  /** Replace the tape: {chunks: [{track, index, data}], takes: [[{start, end}] x 4]}. */
  _load(m) {
    this._halt();
    const meta = m.tape && typeof m.tape === 'object' ? m.tape : null;
    this.tag = meta ? meta.id : m.tape;
    const chunks = m.chunks || (meta && meta.chunks) || [], takes = m.takes || (meta && meta.takes) || [];
    for (let t = 0; t < NUM_TRACKS; t++) { this.chunks[t].fill(null); this.dirty[t].fill(0); this.takes[t] = []; }
    for (let i = 0; i < chunks.length; i++) {
      const c = chunks[i];
      if (!c || !c.data) continue;
      const t = c.track | 0, ci = c.index | 0;
      if (t < 0 || t >= NUM_TRACKS || ci < 0 || ci >= this.nChunks) continue;
      let d = c.data;
      if (d instanceof ArrayBuffer) d = new Int16Array(d, 0, d.byteLength >> 1);
      else if (!(d instanceof Int16Array)) d = ArrayBuffer.isView(d) ? new Int16Array(d.buffer, d.byteOffset, d.byteLength >> 1) : Int16Array.from(d);
      if (d.length !== CLEN) { const full = new Int16Array(CLEN); full.set(d.length > CLEN ? d.subarray(0, CLEN) : d); d = full; }
      this.chunks[t][ci] = d;
    }
    for (let t = 0; t < NUM_TRACKS; t++) {
      const src = takes[t] || [], out = [];
      for (let i = 0; i < src.length; i++) {
        if (!src[i]) continue;
        let s = Math.round(src[i].start * this.sr), e = Math.round(src[i].end * this.sr);
        if (s < 0) s = 0;
        if (e > this.frames) e = this.frames;
        if (e > s) out.push({ s, e });
      }
      out.sort((x, y) => x.s - y.s);
      this.takes[t] = out;
    }
    const sec = m.sec !== undefined ? +m.sec : meta && meta.sec !== undefined ? +meta.sec : 0;
    this.pos = sec > 0 ? Math.min(this.frames, sec * this.sr) : 0;
    this.sec = this.pos / this.sr;
    this._recount();
    this._postTakes();
  }
}
