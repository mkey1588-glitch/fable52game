// Audio host: owns every audio subsystem and runs one render block at a time.
// Plain class (no AudioWorklet globals) so tests can drive it from Node.
//
// Signal path (matches the instrument's "sound path"):
//   keyboard / sequencer -> synth or drum -> patch fx ─┬─> tape track (while recording)
//                                                      └─> mixer channel of the selected track (monitor)
//   tape tracks 1-4 -> mixer channels -> sum -> eq -> master fx -> drive / master
//                                                      -> (+ metronome) -> volume -> out
//
// Clock: host.clk = { bpm, running, beat, beatInc, sr }. With tempo.sync 'beat' the beat follows the tape
// position while the tape moves (beat = tape.sec * bpm / 60); in every other case it runs free.
// The metronome clicks on whole beats while the tape plays, records or counts in. With sync 'po' / '16th'
// the output is dual mono: left carries sync pulses (2 / 4 per beat), right the mono mix.
//
// Messages handled here besides the patch / note ones (see shared/protocol.js):
//   {t:'set', path:'tempo.bpm' | 'tempo.sync' | 'tempo.metro' | 'tempo.metroSound', v}
//   {t:'set', path:'input.gain' | 'input.monitor' | 'input.threshold' | 'input.source', v}
//   {t:'sampler', cmd:'start', inst, seconds, source:'input' | 'out', threshold?}   record up to `seconds`;
//       with a threshold > 0 recording waits for the signal to reach it (default: input.threshold)
//   {t:'sampler', cmd:'stop'}        -> {t:'evt', name:'sampled', inst, L, R, sr}   (also sent when full)
//   {t:'sampler', cmd:'cancel'}      drop the recording
//   {t:'mixdown', cmd:'start' | 'stop'} -> {t:'evt', name:'mixdown', L, R, last?}   master in ~0.5 s blocks

import { SynthInstrument, DrumInstrument, BLOCK } from './instrument.js';
import { Tape, tapeClip } from './tape.js';
import { Mixer } from './mixer.js';
import SEQS from './seq/index.js';
import { DEFS } from '../shared/defs/index.js';
import { sanitize } from '../shared/defs/util.js';
import { NUM_TRACKS } from '../shared/constants.js';
import { TELE_BLOCKS } from '../shared/protocol.js';
import { sinT, fastTanh, Noise } from './dsp/util.js';

const SCOPE_N = 96;
const BAR = 4;                    // beats per bar (metronome accent, count-in)
const IDLE = 0, ARMED = 1, REC = 2;
const SAMPLER_STATE = ['idle', 'armed', 'rec'];
const RESAMPLE = { out: 1, ear: 1, resample: 1, outin: 1, 'out-in': 1 };
const PULSE = 0.9;                // sync pulse height
const OUT_KNEE = 0.9, OUT_SPAN = 0.099;

const finite = (v) => typeof v === 'number' && v === v && v !== Infinity && v !== -Infinity;
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

/** One sequencer slot per instrument. Routes keys either straight to the instrument or through the sequencer. */
class SeqSlot {
  constructor(host, inst) {
    this.host = host; this.inst = inst; this.type = null; this.on = false; this.seq = null; this.params = {}; this.def = null;
    this.direct = new Set();   // keys that went straight to the instrument: their key-up goes there too
    this.out = {
      noteOn(note, vel) { host[inst].noteOn(note, vel, host.ctx); host.noteEvents.push(inst, note, 1); },
      noteOff(note) { host[inst].noteOff(note, host.ctx); host.noteEvents.push(inst, note, 0); },
    };
  }
  configure(cfg) {
    if (!cfg) return;
    if (cfg.type !== undefined && cfg.type !== this.type) {
      if (this.seq) this.seq.stop(this.out);
      this.type = cfg.type; this.def = DEFS.seq[cfg.type] || null;
      this.seq = SEQS[cfg.type] ? new SEQS[cfg.type](this.host.sr) : null;
      if (this.seq && cfg.data !== undefined) this.seq.setData(cfg.data);
    } else if (this.seq && cfg.data !== undefined) this.seq.setData(cfg.data);
    if (cfg.params) this.params = this.def ? sanitize(this.def, cfg.params) : {};
    if (cfg.on !== undefined) this.setOn(cfg.on);
  }
  setOn(on) {
    on = !!on && !!this.seq;
    if (this.on && !on && this.seq) this.seq.stop(this.out);
    this.on = on;
  }
  /** Let go of everything the sequencer is holding (it stays switched on). */
  release() { this.direct.clear(); if (this.on && this.seq) this.seq.stop(this.out); }
  keyDown(note, vel) { if (this.on) this.seq.keyDown(note, vel, this.out, this.host.clk); else { this.direct.add(note); this.out.noteOn(note, vel); } }
  keyUp(note) { if (this.direct.delete(note) || !this.on) this.out.noteOff(note); else this.seq.keyUp(note, this.out, this.host.clk); }
  process(n) {
    if (!this.on) return;
    this.seq.process(n, this.params, this.host.clk, this.out);
    if (this.seq.dirty) { this.seq.dirty = false; this.host.post({ t: 'evt', name: 'seqData', inst: this.inst, type: this.type, data: this.seq.getData() }); }
  }
}

/** Metronome voice: four short synthesized sounds, mono. */
class Click {
  constructor(sr) {
    this.sr = sr; this.buf = new Float32Array(BLOCK); this.noise = new Noise(0x2545f491);
    this.on = false; this.start = 0; this.kind = 0; this.env = 0; this.t = 0;
    this.ph = 0; this.ph2 = 0; this.inc = 0; this.inc2 = 0; this.dec = 0; this.amp = 0; this.hold = 0; this.lp = 0;
    this.att = 0.0006 * sr;
  }
  /** sound 0 wood, 1 beep, 2 tick, 3 bell. offset = frame inside the next rendered block. */
  trigger(sound, accent, level, offset) {
    const sr = this.sr, g = level / 99;
    let f = 1000, f2 = 0, tau = 0.014, hold = 0, amp = accent ? 0.5 : 0.3;
    if (sound === 1) { f = accent ? 2093 : 1046.5; tau = 0.004; hold = 0.022; amp *= 0.8; }
    else if (sound === 2) { tau = accent ? 0.01 : 0.005; amp *= 1.5; }
    else if (sound === 3) { f = accent ? 830.6 : 554.4; f2 = f * 1.504; tau = 0.05; amp *= 0.8; }
    else { f = accent ? 1760 : 1174.7; }
    this.kind = sound; this.on = true; this.start = offset; this.env = 1; this.t = 0; this.ph = 0; this.ph2 = 0; this.lp = 0;
    this.inc = f / sr; this.inc2 = f2 / sr; this.dec = Math.exp(-1 / (tau * sr)); this.hold = hold * sr; this.amp = g * g * amp;
  }
  /** Fill buf with the next n frames. Returns false when silent (buf is then stale). */
  render(n) {
    if (!this.on) return false;
    const b = this.buf, kind = this.kind, inc = this.inc, inc2 = this.inc2, dec = this.dec, amp = this.amp, hold = this.hold, att = this.att;
    let i = 0, env = this.env, t = this.t, ph = this.ph, ph2 = this.ph2, lp = this.lp;
    for (const s = this.start < n ? this.start : n; i < s; i++) b[i] = 0;
    this.start = 0;
    for (; i < n; i++) {
      let s;
      if (kind === 2) { const w = this.noise.next(); s = w - lp; lp += (w - lp) * 0.4; }
      else if (kind === 3) s = fastTanh(2.2 * (sinT(ph) + 0.7 * sinT(ph2)));
      else s = sinT(ph);
      ph += inc; ph2 += inc2;
      b[i] = s * env * amp * (t < att ? t / att : 1);
      if (t >= hold) env *= dec;
      t++;
    }
    this.env = env; this.t = t; this.ph = ph - Math.floor(ph); this.ph2 = ph2 - Math.floor(ph2); this.lp = lp;
    if (env < 1e-4) this.on = false;
    return true;
  }
}

export class Host {
  constructor(sr, post) {
    this.sr = sr; this.post = post;
    this.synth = new SynthInstrument(sr);
    this.drum = new DrumInstrument(sr);
    this.active = 'synth';
    this.seq = { synth: new SeqSlot(this, 'synth'), drum: new SeqSlot(this, 'drum') };
    this.tape = new Tape(sr, post);
    this.mixer = new Mixer(sr);
    this.volume = 0.8; this.volCur = 0.64;   // listening volume and the gain it currently gives
    this.monClip = 0;                        // how much of the tape's record clip the monitor carries (0..1)
    this.time = 0; this.blocks = 0;
    this.clk = { bpm: 120, running: true, beat: 0, beatInc: 120 / 60 / sr, sr };
    this.ctx = {
      sr, bpm: 120, time: 0, beat: 0, legato: false, vel: 0, note: 0, sample: null, env: null, patch: null,
      input: [new Float32Array(BLOCK), new Float32Array(BLOCK)], inputLevel: 0, envLevel: 0,
      sensors: { ax: 0, ay: 0, az: 0, gx: 0, gy: 0, gz: 0 }, cc: new Float32Array(128),
    };
    const buf = () => new Float32Array(BLOCK);
    this.sL = buf(); this.sR = buf(); this.dL = buf(); this.dR = buf(); this.liveL = buf(); this.liveR = buf();
    this.tracks = []; for (let t = 0; t < NUM_TRACKS; t++) this.tracks.push([buf(), buf()]);
    this.scope = new Float32Array(SCOPE_N); this.scopeW = 0;
    this.noteEvents = [];
    this.outPeak = [0, 0];

    // input
    this.inputGain = 1; this.inputMonitor = false; this.inputThreshold = 0; this.inputSource = null;
    this.resample = false; this.prevL = buf(); this.prevR = buf(); this.inPeak = 0;

    // clock, metronome, sync pulses
    this.sync = 'free'; this.following = false; this.lastDelta = 0; this.wasCounting = false;
    this.metroLevel = 0; this.metroSound = 0; this.metroOn = false;
    this.click = new Click(sr); this.clickGap = 1e9; this.clickMin = 0.04 * sr; this.clicks = 0;
    this.pulseLen = Math.round(0.0025 * sr); this.pulseLeft = 0; this.pulseAt = 0; this.pulseGap = 1e9;
    this.crossK = 0;
    this.zero = buf();

    // sampling and mixdown
    this.sampler = { state: IDLE, inst: null, source: 'input', threshold: 0, L: null, R: null, len: 0, pos: 0 };
    this.mix = { on: false, L: null, R: null, pos: 0, total: 0, size: Math.max(1, Math.round((sr * 0.5) / BLOCK)) * BLOCK };
  }

  // ───────────── messages ─────────────
  /** A malformed message is dropped: it must not throw into the audio thread or leave bad numbers behind. */
  onMessage(m) {
    if (!m || typeof m !== 'object') return;
    try { this._message(m); } catch (e) { /* dropped */ }
  }

  /** The instrument a message names, or null. */
  _inst(name) { return name === 'synth' || name === 'drum' ? this[name] : null; }

  _message(m) {
    switch (m.t) {
      case 'init': this.init(m.state); break;
      case 'active': this.setActive(m.inst); break;
      case 'patch': { const inst = this._inst(m.inst); if (inst && m.patch && typeof m.patch === 'object') inst.setPatch(m.patch); break; }
      case 'param': { const inst = this._inst(m.inst); if (inst) inst.setParam(m.mod, m.id, m.v); break; }
      case 'noteOn': {
        const inst = this.seq[m.inst] ? m.inst : this.active;
        const note = Number(m.note), vel = m.vel === undefined || m.vel === null ? 0.8 : Number(m.vel);
        if (!finite(note) || !finite(vel)) break;
        if (inst === this.active) this.seq[inst].keyDown(note, clamp(vel, 0, 1)); else this.seq[inst].out.noteOn(note, clamp(vel, 0, 1));
        break;
      }
      case 'noteOff': {
        const inst = this.seq[m.inst] ? m.inst : this.active;
        const note = Number(m.note);
        if (!finite(note)) break;
        if (inst === this.active) this.seq[inst].keyUp(note); else this.seq[inst].out.noteOff(note);
        break;
      }
      case 'allOff':
        this.seq.synth.release(); this.seq.drum.release();
        this.synth.allOff(this.ctx); this.drum.allOff(this.ctx);
        break;
      case 'bend': { const v = Number(m.v); if (finite(v)) this.synth.bend = clamp(v, -1, 1); break; }
      case 'sample': {
        const inst = this._inst(m.inst);
        if (inst && m.L && m.L.length >= 0) inst.setSample({ id: m.id, L: m.L, R: m.R || m.L, sr: finite(m.sr) && m.sr > 0 ? m.sr : this.sr, length: m.L.length });
        break;
      }
      case 'set': this.set(m.path, m.v); break;
      case 'tape': this.tape.command(m.cmd, m); break;
      case 'seq': {
        const slot = this.seq[m.inst] || this.seq[this.active];
        if (m.cmd === 'config') slot.configure(m);
        else if (m.cmd === 'param') { slot.params[m.id] = m.v; }
        else if (slot.seq) slot.seq.command(m.cmd, m, slot.out);
        break;
      }
      case 'sampler': this.samplerCommand(m); break;
      case 'mixdown': this.mixdownCommand(m); break;
      case 'sensors': { const s = this.ctx.sensors; for (const k in s) if (finite(m[k])) s[k] = m[k]; break; }
      case 'cc': if (m.n >= 0 && m.n < 128) this.ctx.cc[m.n | 0] = m.v < 0 ? 0 : m.v > 1 ? 1 : +m.v || 0; break;
      default: break;
    }
  }

  /** state: { active, synth: patch, drum: patch, seq: {synth, drum}, tempo, mixer, tape, input, settings, volume } */
  init(s) {
    if (!s) return;
    if (s.synth) this.synth.setPatch(s.synth);
    if (s.drum) this.drum.setPatch(s.drum);
    if (s.active) this.active = s.active === 'drum' ? 'drum' : 'synth';
    if (s.seq) { this.seq.synth.configure(s.seq.synth); this.seq.drum.configure(s.seq.drum); }
    if (s.volume !== undefined) { this.set('volume', s.volume); this.volCur = this.volume * this.volume; }
    if (s.mixer) this.mixer.set('', s.mixer);
    for (const group of ['tempo', 'tape', 'input', 'settings']) {
      if (s[group]) for (const k in s[group]) this.set(`${group}.${k}`, s[group][k]);
    }
  }

  set(path, v) {
    const dot = path.indexOf('.');
    const group = dot < 0 ? path : path.slice(0, dot), key = dot < 0 ? '' : path.slice(dot + 1);
    if (group === 'volume') { if (finite(v)) this.volume = clamp(v, 0, 1); }
    else if (group === 'tempo') {
      if (key === 'bpm') { if (finite(v)) { const bpm = clamp(v, 20, 400); this.clk.bpm = bpm; this.clk.beatInc = bpm / 60 / this.sr; this.ctx.bpm = bpm; } }
      else if (key === 'sync') this.sync = typeof v === 'string' ? v : 'free';
      else if (key === 'metro') this.metroLevel = finite(v) ? clamp(v, 0, 99) : 0;
      else if (key === 'metroSound') this.metroSound = finite(v) ? clamp(v | 0, 0, 3) : 0;
    }
    else if (group === 'mixer') this.mixer.set(key, v);
    else if (group === 'tape') this.tape.set(key, v);
    else if (group === 'input') {
      if (key === 'gain') this.inputGain = finite(v) ? clamp(v, 0, 64) : 1;
      else if (key === 'monitor') this.inputMonitor = !!v;
      else if (key === 'threshold') this.inputThreshold = finite(v) ? clamp(v, 0, 1) : 0;
      else if (key === 'source') { this.inputSource = v; this.resample = RESAMPLE[v] === 1; }
    }
    else if (group === 'cc') { const n = key | 0; if (n >= 0 && n < 128 && finite(v)) this.ctx.cc[n] = clamp(v, 0, 1); } // midi controllers for the midi lfo
    else if (group === 'settings') {
      if (key === 'detune') this.synth.tune = finite(v) ? clamp(v, -100, 100) / 100 : 0; // master tuning in cents
    }
  }

  /** The keyboard moves to the other instrument: its sequencer pauses and everything it held is released. */
  setActive(inst) {
    inst = inst === 'drum' ? 'drum' : 'synth';
    if (inst === this.active) return;
    this.seq[this.active].release();
    this[this.active].allOff(this.ctx);
    this.active = inst;
  }

  samplerCommand(m) {
    const s = this.sampler;
    if (m.cmd === 'start') {
      const len = Math.max(1, Math.round(clamp(finite(m.seconds) ? m.seconds : 6, 0.01, 120) * this.sr));
      const th = finite(m.threshold) ? m.threshold : this.inputThreshold;
      s.L = new Float32Array(len); s.R = new Float32Array(len); s.len = len; s.pos = 0;
      s.inst = m.inst; s.source = m.source === 'out' ? 'out' : 'input';
      s.threshold = th > 0 ? Math.min(th, 1) : 0;
      s.state = s.threshold > 0 ? ARMED : REC;
    } else if (m.cmd === 'stop') this.samplerFinish();
    else if (m.cmd === 'cancel') { s.state = IDLE; s.L = null; s.R = null; s.pos = 0; }
  }

  samplerFinish() {
    const s = this.sampler;
    if (s.state === IDLE) return;
    let L = s.L, R = s.R;
    if (s.pos < s.len) { L = L.slice(0, s.pos); R = R.slice(0, s.pos); }
    s.state = IDLE; s.L = null; s.R = null;
    this.post({ t: 'evt', name: 'sampled', inst: s.inst, L, R, sr: this.sr }, [L.buffer, R.buffer]);
  }

  mixdownCommand(m) {
    const d = this.mix;
    if (m.cmd === 'start') {
      if (d.on) return;
      d.L = new Float32Array(d.size); d.R = new Float32Array(d.size); d.pos = 0; d.total = 0; d.on = true;
    } else if (m.cmd === 'stop' && d.on) {
      d.on = false;
      this._mixPost(true);
      d.L = null; d.R = null;
    }
  }

  _mixPost(last) {
    const d = this.mix;
    let L = d.L, R = d.R;
    if (d.pos < d.size) { L = L.slice(0, d.pos); R = R.slice(0, d.pos); }
    d.pos = 0;
    this.post(last ? { t: 'evt', name: 'mixdown', L, R, last: true } : { t: 'evt', name: 'mixdown', L, R }, [L.buffer, R.buffer]);
    if (!last) { d.L = new Float32Array(d.size); d.R = new Float32Array(d.size); }
  }

  // ───────────── audio ─────────────
  _tapeSec() {
    const t = this.tape, s = t.sec;
    if (finite(s)) return s;
    return finite(t.pos) ? t.pos / this.sr : 0;
  }

  /**
   * Frame at which the clock passes a multiple of 1 / ppq beats while going from beat b0 to b1 in n frames,
   * or -1. The division index is left in crossK. `nominal` = beats per frame at normal speed.
   */
  _cross(b0, b1, ppq, n, nominal) {
    const x0 = b0 * ppq, x1 = b1 * ppq, d = x1 - x0, step = nominal * ppq * n;
    if (d >= 0 && d <= step * 8) {
      const k = Math.ceil(x0);
      if (!(k < x1)) return -1;
      this.crossK = k;
      const o = (((k - x0) / d) * n) | 0;
      return o < n ? o : n - 1;
    }
    if (d < 0 && d >= -step * 8) {
      const k = Math.floor(x0);
      if (!(k > x1)) return -1;
      this.crossK = k;
      const o = (((x0 - k) / -d) * n) | 0;
      return o < n ? o : n - 1;
    }
    // the clock jumped (seek, loop, tape start): fire when it landed on a division
    const k = Math.floor(x1);
    if (x1 - k < step * 4) { this.crossK = k; return 0; }
    return -1;
  }

  _sample(n, srcL, srcR) {
    const s = this.sampler;
    let from = 0;
    if (s.state === ARMED) {
      const th = s.threshold;
      let hit = -1;
      for (let i = 0; i < n; i++) {
        const a = srcL[i], b = srcR[i];
        if (a >= th || -a >= th || b >= th || -b >= th) { hit = i; break; }
      }
      if (hit < 0) return;
      s.state = REC; from = hit > 32 ? hit - 32 : 0;
    }
    const L = s.L, R = s.R, len = s.len;
    let pos = s.pos;
    for (let i = from; i < n && pos < len; i++, pos++) { L[pos] = srcL[i]; R[pos] = srcR[i]; }
    s.pos = pos;
    if (pos >= len) this.samplerFinish();
  }

  /** input: [L, R] or [] (external audio), outL / outR: Float32Array(n) to fill. */
  process(input, outL, outR) {
    const n = outL.length;
    if (n > BLOCK) {
      // larger render quanta are cut into blocks
      for (let o = 0; o < n; o += BLOCK) {
        const e = o + BLOCK < n ? o + BLOCK : n, a = input && input[0], b = (input && input[1]) || a;
        this.process(a ? [a.subarray(o, e), b.subarray(o, e)] : null, outL.subarray(o, e), outR.subarray(o, e));
      }
      return;
    }
    const ctx = this.ctx, clk = this.clk, tape = this.tape;

    // input bus: external audio, or the previous master block when resampling
    const iL = ctx.input[0], iR = ctx.input[1], resample = this.resample && this.inputMonitor;
    let inPeak = 0;
    if (resample || (input && input[0] && input[0].length >= n)) {
      const a = resample ? this.prevL : input[0], b = resample ? this.prevR : input[1] && input[1].length >= n ? input[1] : a, g = this.inputGain;
      for (let i = 0; i < n; i++) {
        const l = a[i] * g, r = b[i] * g;
        iL[i] = l; iR[i] = r;
        if (l > inPeak) inPeak = l; else if (-l > inPeak) inPeak = -l;
        if (r > inPeak) inPeak = r; else if (-r > inPeak) inPeak = -r;
      }
    } else { iL.fill(0, 0, n); iR.fill(0, 0, n); }
    ctx.inputLevel = inPeak;
    ctx.outLevel = this.lastOut || 0; // master peak of the previous block (element lfo 'sum' source)
    if (inPeak > this.inPeak) this.inPeak = inPeak;
    ctx.envLevel = this[this.active].envLevel;

    // clock at the start of the block
    const nominal = clk.bpm / 60 / this.sr;
    const counting = !!tape.counting;
    const moving = !!tape.moving || !!tape.playing;
    if (counting && !this.wasCounting) clk.beat = Math.ceil(clk.beat / BAR) * BAR; // the count-in starts on "one"
    this.wasCounting = counting;
    const follow = this.sync === 'beat' && moving && !counting;
    if (follow) {
      clk.beat = (this._tapeSec() * clk.bpm) / 60;
      const d = this.lastDelta;
      // sequencers get the speed measured over the previous block; they stand still while the tape reverses
      if (this.following && d <= nominal * n * 8) clk.beatInc = d > 0 ? d / n : 0;
      else clk.beatInc = tape.reverse ? 0 : nominal * (finite(tape.speed) ? clamp(tape.speed, 0, 8) : 1);
    } else clk.beatInc = nominal;
    const beat0 = clk.beat;
    ctx.time = this.time; ctx.beat = beat0;

    // sequencer of the instrument under the keyboard, then both instruments
    this.seq[this.active].process(n);
    this.synth.process(this.sL, this.sR, n, ctx);
    this.drum.process(this.dL, this.dR, n, ctx);
    const lL = this.liveL, lR = this.liveR;
    let recL = lL, recR = lR;
    if (resample) {
      // the master goes to tape; only the instruments are monitored, so nothing feeds back
      for (let i = 0; i < n; i++) { lL[i] = this.sL[i] + this.dL[i]; lR[i] = this.sR[i] + this.dR[i]; }
      recL = iL; recR = iR;
    } else {
      const mon = this.inputMonitor ? 1 : 0;
      for (let i = 0; i < n; i++) { lL[i] = this.sL[i] + this.dL[i] + iL[i] * mon; lR[i] = this.sR[i] + this.dR[i] + iR[i] * mon; }
    }

    // tape, then the clock at the end of the block
    tape.process(n, recL, recR, this.tracks, ctx);
    // while recording, the monitor gets the soft clip the tape applies: what is heard is what goes on tape
    const clipT = tape.recording && !resample && tape.recLevel > 0.001 ? 1 : 0;
    if (clipT !== 0 || this.monClip !== 0) {
      tapeClip(lL, lR, n, tape.recLevel > 0.001 ? tape.recLevel : 1, this.monClip, clipT);
      this.monClip = clipT;
    }
    let beat1 = beat0 + n * nominal;
    if (follow) { beat1 = (this._tapeSec() * clk.bpm) / 60; this.lastDelta = beat1 - beat0; }
    const locked = follow && !(this.following && this.metroOn); // the metronome just joined the tape clock
    this.following = follow;

    // metronome and sync pulses
    const run = this.metroLevel > 0 && (!!tape.playing || !!tape.recording || !!tape.counting);
    this.metroOn = run;
    if (run) {
      let o = -1;
      if (locked) {
        // a start on a beat, or a hair past it, sounds that beat
        const k = Math.round(beat0), d = beat0 - k;
        if (d >= 0 && d < nominal * n * 4) { this.crossK = k; o = 0; }
      }
      if (o < 0) o = this._cross(beat0, beat1, 1, n, nominal);
      if (o >= 0 && this.clickGap + o >= this.clickMin) {
        const k = this.crossK;
        this.click.trigger(this.metroSound, ((k % BAR) + BAR) % BAR === 0, this.metroLevel, o);
        this.clickGap = -o; this.clicks++;
      }
    }
    if (this.clickGap < 1e9) this.clickGap += n;
    const ppq = this.sync === 'po' ? 2 : this.sync === '16th' ? 4 : 0;
    if (ppq) {
      const o = this._cross(beat0, beat1, ppq, n, nominal);
      if (o >= 0 && this.pulseGap + o >= this.pulseLen * 2) { this.pulseAt = o; this.pulseLeft = this.pulseLen; this.pulseGap = -o; }
      if (this.pulseGap < 1e9) this.pulseGap += n;
    }

    // mixer: the master mix, before the listening volume
    this.mixer.process(n, this.tracks, lL, lR, tape.track | 0, outL, outR, ctx);
    if (this.resample) { this.prevL.set(outL); this.prevR.set(outR); }
    if (this.sampler.state !== IDLE) { if (this.sampler.source === 'out') this._sample(n, outL, outR); else this._sample(n, iL, iR); }
    const md = this.mix;
    if (md.on) {
      if (md.pos + n > md.size) this._mixPost(false);
      md.L.set(outL, md.pos); md.R.set(outR, md.pos); md.pos += n; md.total += n;
      if (md.pos >= md.size) this._mixPost(false);
    }

    // metronome, volume, soft ceiling, meters
    const cb = this.click.render(n) ? this.click.buf : this.zero;
    // a volume change is spread over the block
    const vol1 = this.volume * this.volume, dVol = (vol1 - this.volCur) / n, top = 1 / OUT_SPAN;
    let vol = this.volCur;
    this.volCur = vol1;
    for (let i = 0; i < n; i++) {
      const c = cb[i];
      vol += dVol;
      let l = (outL[i] + c) * vol, r = (outR[i] + c) * vol;
      if (l > OUT_KNEE) l = OUT_KNEE + OUT_SPAN * fastTanh((l - OUT_KNEE) * top);
      else if (l < -OUT_KNEE) l = -OUT_KNEE - OUT_SPAN * fastTanh((-l - OUT_KNEE) * top);
      else if (l !== l) l = 0;
      if (r > OUT_KNEE) r = OUT_KNEE + OUT_SPAN * fastTanh((r - OUT_KNEE) * top);
      else if (r < -OUT_KNEE) r = -OUT_KNEE - OUT_SPAN * fastTanh((-r - OUT_KNEE) * top);
      else if (r !== r) r = 0;
      outL[i] = l; outR[i] = r;
    }
    if (ppq) {
      // dual mono: sync pulses left, the mix right
      let left = this.pulseLeft;
      const at = this.pulseAt;
      for (let i = 0; i < n; i++) {
        outR[i] = (outL[i] + outR[i]) * 0.5;
        if (i >= at && left > 0) { outL[i] = PULSE; left--; } else outL[i] = 0;
      }
      this.pulseLeft = left; this.pulseAt = 0;
    }
    let pL = 0, pR = 0;
    for (let i = 0; i < n; i++) {
      const l = outL[i], r = outR[i];
      if (l > pL) pL = l; else if (-l > pL) pL = -l;
      if (r > pR) pR = r; else if (-r > pR) pR = -r;
    }
    this.lastOut = pL > pR ? pL : pR;
    if (pL > this.outPeak[0]) this.outPeak[0] = pL;
    if (pR > this.outPeak[1]) this.outPeak[1] = pR;
    // scope: the live instrument, decimated
    for (let i = 0; i < n; i += 4) { this.scope[this.scopeW] = (lL[i] + lR[i]) * 0.5; this.scopeW = (this.scopeW + 1) % SCOPE_N; }

    clk.beat = beat1;
    this.time += n / this.sr;
    if (++this.blocks % TELE_BLOCKS === 0) this.post(this.telemetry());
  }

  telemetry() {
    const inst = this[this.active];
    const scope = new Array(SCOPE_N);
    for (let i = 0; i < SCOPE_N; i++) scope[i] = this.scope[(this.scopeW + i) % SCOPE_N];
    const notes = this.noteEvents; this.noteEvents = [];
    const smp = this.sampler, md = this.mix;
    const t = {
      t: 'tele', time: this.time, beat: this.clk.beat, bpm: this.clk.bpm,
      out: [this.outPeak[0], this.outPeak[1]],
      active: this.active,
      notes: inst.activeNotes(), noteEvents: notes,
      lfo: inst.lfo && inst.lfoOn ? inst.lfo.value || 0 : 0,
      env: inst.envLevel, instPeak: inst.peak,
      scope,
      input: this.inPeak,
      tape: this.tape.tele(),
      mixer: this.mixer.tele(),
      seq: { synth: this.seq.synth.on && this.seq.synth.seq ? this.seq.synth.seq.view() : null, drum: this.seq.drum.on && this.seq.drum.seq ? this.seq.drum.seq.view() : null },
      // clock: sync mode, whether the beat currently follows the tape, metronome running, clicks so far
      sync: this.sync, follow: this.following, metro: this.metroOn, clicks: this.clicks,
      sampler: { state: SAMPLER_STATE[smp.state], inst: smp.inst, source: smp.source, sec: smp.pos / this.sr, max: smp.len / this.sr },
      mixdown: { on: md.on, sec: md.total / this.sr },
    };
    this.outPeak[0] = 0; this.outPeak[1] = 0; this.inPeak = 0;
    return t;
  }
}
