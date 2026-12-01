// Instruments: host the patch modules (engine, envelope, fx, lfo) of the synth and the drum.
// The host owns voice allocation, the amp envelope, play modes, portamento, pitch bend and
// lfo routing, so engines only have to render sound.

import ENGINES from './engines/index.js';
import DRUMS from './drum/index.js';
import LFOS from './lfo/index.js';
import { DEFS } from '../shared/defs/index.js';
import { sanitize, paramForEnc, paramRange } from '../shared/defs/util.js';
import { ADSR } from './envelope.js';
import { FxSlot } from './fxslot.js';
import { BASE_NOTE, NUM_KEYS, clamp } from '../shared/constants.js';

export const BLOCK = 128;
const MAX_VOICES = 8;
const PLAY = { POLY: 0, MONO: 1, LEGATO: 2, UNISON: 3 };
const UNISON_VOICES = 4;
const UNISON_DETUNE = [-0.13, 0.13, -0.05, 0.05]; // semitones
const SWAP_FADE = 0.008;   // seconds the previous engine takes to fade out after an engine change
const RECOVER_GAP = 64;    // blocks between two rebuilds of modules that keep producing garbage

class InstrumentBase {
  constructor(sr, name, engineKind) {
    this.sr = sr; this.name = name; this.engineKind = engineKind;
    this.defs = { engine: null, env: DEFS.env[name], fx: null, lfo: null };
    this.types = { engine: null, fx: null, lfo: null };
    this.base = { engine: {}, env: sanitize(DEFS.env[name], null), fx: {}, lfo: {} };
    this.eff = { engine: {}, env: {}, fx: {} };
    this.encMap = { engine: [], env: [], fx: [] };
    this.fxSlot = new FxSlot(sr);
    this.lfo = null; this.lfoOn = false;
    this.sample = null;
    this.patch = null;
    this.modPitch = 0; this.modAmp = 1; this.ampCur = 1;
    this.peak = 0;
    this.old = null;                 // previous engine, fading out
    this.fadeStep = 1 / (SWAP_FADE * sr); this.fadeInc = 0;
    this.oL = new Float32Array(BLOCK); this.oR = new Float32Array(BLOCK);
    this.cool = 0;
    const self = this;
    // lfo output is used only when it is a sane number
    this.sink = {
      param(mod, enc, amount) {
        const p = self.encMap[mod] && self.encMap[mod][enc];
        if (!p || amount !== amount) return;
        const e = self.eff[mod];
        e[p.id] = clamp(e[p.id] + amount * (p.hi - p.lo), p.lo, p.hi);
      },
      pitch(st) { if (st > -128 && st < 128) self.modPitch += st; },
      amp(g) { if (g >= 0 && g < 16) self.modAmp *= g; },
    };
    this._mapEnc('env');
  }

  get fx() { return this.fxSlot.fx; }
  get fxOn() { return this.fxSlot.on && !!this.fxSlot.fx; }

  _mapEnc(mod) {
    const def = this.defs[mod], map = [];
    for (let e = 0; e < 4; e++) {
      const p = def ? paramForEnc(def, e, false) : null;
      if (p) { const [lo, hi] = paramRange(p); map[e] = { id: p.id, lo, hi }; } else map[e] = null;
    }
    this.encMap[mod] = map;
  }

  /** Replace the whole patch. Modules are rebuilt only when their type changes. */
  setPatch(patch) {
    this.patch = patch;
    const eng = patch.engine || {};
    if (eng.type !== this.types.engine || !this.defs.engine) {
      this.types.engine = eng.type;
      this.defs.engine = DEFS[this.engineKind][eng.type] || null;
      this._buildEngine(eng.type);
      this._mapEnc('engine');
    }
    this.base.engine = this.defs.engine ? sanitize(this.defs.engine, eng.params) : {};
    this.base.env = sanitize(this.defs.env, patch.env && patch.env.params);

    const fx = patch.fx || {};
    if (fx.type !== this.types.fx) {
      this.types.fx = fx.type;
      this.defs.fx = DEFS.fx[fx.type] || null;
      this.fxSlot.setType(fx.type, this.eff.fx);
      this._mapEnc('fx');
    }
    this.base.fx = this.defs.fx ? sanitize(this.defs.fx, fx.params) : {};
    this.fxSlot.setOn(fx.on);

    const lfo = patch.lfo || {};
    if (lfo.type !== this.types.lfo) {
      this.types.lfo = lfo.type;
      this.defs.lfo = DEFS.lfo[lfo.type] || null;
      this.lfo = LFOS[lfo.type] ? new LFOS[lfo.type](this.sr) : null;
    }
    this.base.lfo = this.defs.lfo ? sanitize(this.defs.lfo, lfo.params) : {};
    this.lfoOn = !!lfo.on && !!this.lfo;
    this.eff.engine = { ...this.base.engine };
    this.eff.env = { ...this.base.env };
    this.eff.fx = { ...this.base.fx };
  }

  setParam(mod, id, v) {
    if (id === '$on') {
      if (mod === 'fx') this.fxSlot.setOn(v);
      else if (mod === 'lfo') this.lfoOn = !!v && !!this.lfo;
      return;
    }
    // a value is stored inside the range its definition gives; anything else is dropped
    const def = this.defs[mod], b = this.base[mod];
    if (!def || !b || typeof v !== 'number' || v !== v) return;
    for (const p of def.params) {
      if (p.id !== id) continue;
      const r = paramRange(p);
      b[id] = clamp(v, r[0], r[1]);
      return;
    }
  }

  setSample(s) { this.sample = s; }

  /** Copy base parameters to the effective set and let the lfo modulate them. */
  _applyMods(n, ctx) {
    for (const mod of ['engine', 'env', 'fx']) {
      const b = this.base[mod], e = this.eff[mod];
      for (const k in b) e[k] = b[k];
    }
    this.modPitch = 0; this.modAmp = 1;
    if (this.lfo && this.lfoOn) this.lfo.process(n, this.base.lfo, ctx, this.sink);
  }

  /** Fade factor of the previous engine over the next n frames: returns the start value, sets fadeInc. */
  _fadeOld(n) {
    const o = this.old, f = o.fade;
    let f1 = f - this.fadeStep * n; if (f1 < 0) f1 = 0;
    this.fadeInc = (f1 - f) / n;
    o.fade = f1;
    if (f1 === 0) this.old = null;
    return f;
  }

  /** Rebuild the modules that can hold on to a broken state (subclasses add theirs). */
  _recover() {
    this.fxSlot.rebuild();
    this.old = null;
  }

  _finish(outL, outR, n, ctx) {
    this.fxSlot.process(outL, outR, n, this.eff.fx, ctx);
    // the lfo gain moves across the block instead of stepping at its start
    const g1 = this.modAmp, dg = (g1 - this.ampCur) / n;
    let g = this.ampCur, peak = 0, bad = false;
    for (let i = 0; i < n; i++) {
      g += dg;
      const l = (outL[i] *= g), r = (outR[i] *= g);
      // a module must never poison the mix
      if (!(l > -8 && l < 8)) { outL[i] = 0; if (!(l > -1e4 && l < 1e4)) bad = true; }
      if (!(r > -8 && r < 8)) { outR[i] = 0; if (!(r > -1e4 && r < 1e4)) bad = true; }
      const a = l < 0 ? -l : l; if (a > peak) peak = a;
    }
    this.ampCur = g1;
    this.peak = peak < 8 ? peak : 8;
    if (this.cool > 0) this.cool--;
    else if (bad) { this.cool = RECOVER_GAP; this._recover(); }
  }
}

export class SynthInstrument extends InstrumentBase {
  constructor(sr) {
    super(sr, 'synth', 'engine');
    this.voices = [];
    this.post = null; this.Voice = null;
    this.held = [];        // held notes, oldest first
    this.bend = 0;         // -1..1
    this.tune = 0;         // master tuning, semitones
    this.lastPitch = -1;   // for portamento
    this.age = 0;
    this.tL = new Float32Array(BLOCK); this.tR = new Float32Array(BLOCK); this.envBuf = new Float32Array(BLOCK);
    this.lastVel = 0; this.envLevel = 0;
    this.mode = PLAY.POLY; // play mode the voices are currently laid out for
  }

  /** Voices the play mode drives (all of them in poly, the first ones otherwise). */
  _owned(mode) {
    const n = this.voices.length;
    return mode === PLAY.POLY ? n : mode === PLAY.UNISON ? Math.min(UNISON_VOICES, n) : Math.min(1, n);
  }

  /** After a play mode change: let go of the voices the new mode does not drive. */
  _syncMode(ctx) {
    const mode = this.base.env.playMode | 0;
    if (mode === this.mode) return mode;
    this.mode = mode;
    const vs = this.voices, n = this._owned(mode);
    for (let k = n; k < vs.length; k++) if (vs[k].gate) this._release(vs[k], ctx);
    if (mode !== PLAY.POLY) for (let k = 0; k < n; k++) vs[k].detune = mode === PLAY.UNISON ? UNISON_DETUNE[k] : 0;
    return mode;
  }

  _buildEngine(type) {
    const Voice = ENGINES[type];
    // what is sounding fades out over the next blocks instead of being cut
    const live = [];
    for (const v of this.voices) if (v.env.active) live.push(v);
    this.old = live.length ? { voices: live, post: this.post, p: { ...this.eff.engine }, sample: this.sample, fade: 1 } : null;
    this.voices = [];
    this.post = null; this.Voice = Voice || null;
    if (!Voice) return;
    const count = Math.min(MAX_VOICES, Voice.polyphony || MAX_VOICES);
    for (let i = 0; i < count; i++) {
      this.voices.push({ v: new Voice(this.sr), env: new ADSR(this.sr), note: -1, pitch: 60, target: 60, vel: 0, gate: false, age: 0, detune: 0, g: -1 });
    }
    if (Voice.Post) this.post = new Voice.Post(this.sr);
  }

  /** A voice whose output went non-finite starts over, silent. */
  _resetVoice(v) {
    v.v = new this.Voice(this.sr);
    v.env.reset(); v.note = -1; v.gate = false; v.g = -1;
  }

  _recover() {
    super._recover();
    if (this.post) this.post = new this.Voice.Post(this.sr);
  }

  /** Voices of the previous engine through their own post stage, faded out and added to the output. */
  _renderOld(outL, outR, n, bend, ctx) {
    const o = this.old, oL = this.oL, oR = this.oR, tL = this.tL, tR = this.tR, eb = this.envBuf;
    oL.fill(0, 0, n); oR.fill(0, 0, n);
    ctx.sample = o.sample;
    for (const v of o.voices) {
      if (!v.env.active) continue;
      ctx.vel = v.vel; ctx.note = v.note;
      v.v.render(tL, tR, n, 440 * Math.pow(2, (v.pitch + v.detune + bend - 69) / 12), o.p, ctx);
      v.env.render(eb, n);
      const g = v.g > 0 ? v.g : 0;
      for (let i = 0; i < n; i++) { const e = eb[i] * g; oL[i] += tL[i] * e; oR[i] += tR[i] * e; }
    }
    if (o.post) o.post.process(oL, oR, n, o.p, ctx);
    ctx.sample = this.sample;
    let f = this._fadeOld(n);
    const df = this.fadeInc;
    for (let i = 0; i < n; i++) { outL[i] += oL[i] * f; outR[i] += oR[i] * f; f += df; }
  }

  _alloc(note) {
    const vs = this.voices;
    for (const v of vs) if (v.note === note) return v;
    for (const v of vs) if (!v.env.active) return v;
    let best = null;
    for (const v of vs) if (v.env.releasing && (!best || v.age < best.age)) best = v;
    if (best) return best;
    best = vs[0];
    for (const v of vs) if (v.age < best.age) best = v;
    return best;
  }

  _start(v, note, vel, legato, ctx) {
    const porta = this.base.env.portamento || 0;
    v.target = note;
    if (!(porta > 0 && this.lastPitch >= 0) && !legato) v.pitch = note;
    else if (porta > 0 && this.lastPitch >= 0 && !legato) v.pitch = this.lastPitch;
    v.note = note; v.vel = vel; v.gate = true; v.age = ++this.age;
    if (!v.env.active) v.g = -1;   // a fresh voice starts at its own level
    ctx.legato = legato; ctx.vel = vel; ctx.note = note; ctx.sample = this.sample;
    v.v.noteOn(440 * Math.pow(2, (v.pitch + v.detune - 69) / 12), vel, this.eff.engine, ctx);
    ctx.legato = false;
    v.env.gate(true, !legato);
  }

  noteOn(note, vel, ctx) {
    if (!this.voices.length) return;
    const mode = this._syncMode(ctx);
    this.lastVel = vel;
    if (this.lfo && this.lfoOn && this.lfo.noteOn) this.lfo.noteOn(vel, ctx);
    const wasHeld = this.held.length > 0;
    const i = this.held.indexOf(note); if (i >= 0) this.held.splice(i, 1);
    this.held.push(note);
    if (mode === PLAY.POLY) {
      const v = this._alloc(note); v.detune = 0;
      this._start(v, note, vel, false, ctx);
    } else if (mode === PLAY.UNISON) {
      const n = Math.min(UNISON_VOICES, this.voices.length);
      for (let k = 0; k < n; k++) { const v = this.voices[k]; v.detune = UNISON_DETUNE[k]; this._start(v, note, vel, false, ctx); }
    } else {
      const v = this.voices[0]; v.detune = 0;
      const legato = mode === PLAY.LEGATO && wasHeld && v.env.active;
      if (legato) { v.target = note; v.note = note; v.gate = true; } else this._start(v, note, vel, false, ctx);
    }
    this.lastPitch = note;
  }

  noteOff(note, ctx) {
    const i = this.held.indexOf(note); if (i >= 0) this.held.splice(i, 1);
    const mode = this._syncMode(ctx);
    if (mode === PLAY.POLY) {
      for (const v of this.voices) if (v.note === note && v.gate) this._release(v, ctx);
      return;
    }
    const n = this._owned(mode);
    if (this.held.length) {
      // fall back to the most recent key still held, without retriggering
      const back = this.held[this.held.length - 1];
      for (let k = 0; k < n; k++) { const v = this.voices[k]; if (v.gate) { v.target = back; v.note = back; } }
      this.lastPitch = back;
    } else {
      for (let k = 0; k < n; k++) if (this.voices[k].gate) this._release(this.voices[k], ctx);
    }
  }

  _release(v, ctx) {
    v.gate = false;
    ctx.sample = this.sample;
    v.v.noteOff(this.eff.engine, ctx);
    v.env.gate(false);
  }

  allOff(ctx) {
    this.held.length = 0;
    for (const v of this.voices) if (v.gate) this._release(v, ctx);
  }

  /** Notes currently sounding (for key highlights). */
  activeNotes() {
    const a = [];
    for (const v of this.voices) if (v.gate) a.push(v.note);
    return a;
  }

  process(outL, outR, n, ctx) {
    this._syncMode(ctx);
    this._applyMods(n, ctx);
    outL.fill(0, 0, n); outR.fill(0, 0, n);
    const env = this.eff.env, p = this.eff.engine;
    const porta = env.portamento || 0;
    const glide = porta > 0 ? 1 - Math.exp(-n / ((0.004 + Math.pow(porta / 99, 2) * 1.5) * this.sr)) : 1;
    const bend = this.bend * (env.bend || 2) + this.modPitch + (this.tune || 0);
    // a unison stack is scaled so one key stays near the level of a single voice
    const gain = Math.pow((env.volume ?? 80) / 99, 2) * 1.2 * (this.mode === PLAY.UNISON ? 1 / Math.sqrt(this._owned(PLAY.UNISON) || 1) : 1);
    const tL = this.tL, tR = this.tR, eb = this.envBuf;
    let envLevel = 0;
    ctx.sample = this.sample;
    for (const v of this.voices) {
      if (!v.env.active) continue;
      v.pitch += (v.target - v.pitch) * glide;
      const freq = 440 * Math.pow(2, (v.pitch + v.detune + bend - 69) / 12);
      v.env.set(env.attack, env.decay, env.sustain, env.release);
      ctx.vel = v.vel; ctx.note = v.note;
      v.v.render(tL, tR, n, freq, p, ctx);
      const alive = v.env.render(eb, n);
      const end = tL[n - 1] + tR[n - 1];
      if (!(end > -64 && end < 64)) { this._resetVoice(v); continue; }
      // level changes (patch volume, velocity of a stolen voice) ramp across the block
      const g1 = gain * (0.25 + 0.75 * v.vel), dg = v.g < 0 ? 0 : (g1 - v.g) / n;
      let g = v.g < 0 ? g1 : v.g;
      for (let i = 0; i < n; i++) { g += dg; const e = eb[i] * g; outL[i] += tL[i] * e; outR[i] += tR[i] * e; }
      v.g = g1;
      if (eb[n - 1] > envLevel) envLevel = eb[n - 1];
      if (!alive) { v.note = -1; v.gate = false; }
    }
    this.envLevel = envLevel;
    if (this.post) this.post.process(outL, outR, n, p, ctx);
    if (this.old) this._renderOld(outL, outR, n, bend, ctx);
    this._finish(outL, outR, n, ctx);
  }
}

export class DrumInstrument extends InstrumentBase {
  constructor(sr) {
    super(sr, 'drum', 'drum');
    this.engine = null;
    this.down = new Uint8Array(NUM_KEYS);
    this.lastVel = 0; this.envLevel = 0;
  }

  _buildEngine(type) {
    // the previous engine rings on, fading, instead of being cut
    this.old = this.engine ? { engine: this.engine, p: { ...this.eff.engine }, env: { ...this.eff.env }, sample: this.sample, patch: this.patch, fade: 1 } : null;
    this.engine = DRUMS[type] ? new DRUMS[type](this.sr) : null;
  }

  _recover() {
    super._recover();
    const type = this.types.engine;
    if (this.engine && DRUMS[type]) this.engine = new DRUMS[type](this.sr);
  }

  _ctx(ctx) { ctx.sample = this.sample; ctx.env = this.eff.env; ctx.patch = this.patch; return ctx; }

  static keyOf(note) { return (((note - BASE_NOTE) % NUM_KEYS) + NUM_KEYS) % NUM_KEYS; }

  noteOn(note, vel, ctx) {
    if (!this.engine) return;
    const key = DrumInstrument.keyOf(note);
    this.down[key] = 1; this.lastVel = vel;
    if (this.lfo && this.lfoOn && this.lfo.noteOn) this.lfo.noteOn(vel, ctx);
    this.engine.noteOn(key, vel, this.eff.engine, this._ctx(ctx));
  }

  noteOff(note, ctx) {
    if (!this.engine) return;
    const key = DrumInstrument.keyOf(note);
    this.down[key] = 0;
    this.engine.noteOff(key, this.eff.engine, this._ctx(ctx));
  }

  allOff(ctx) {
    if (!this.engine) return;
    for (let k = 0; k < NUM_KEYS; k++) if (this.down[k]) { this.down[k] = 0; this.engine.noteOff(k, this.eff.engine, this._ctx(ctx)); }
  }

  activeNotes() {
    const a = [];
    for (let k = 0; k < NUM_KEYS; k++) if (this.down[k]) a.push(BASE_NOTE + k);
    return a;
  }

  process(outL, outR, n, ctx) {
    this._applyMods(n, ctx);
    if (this.engine) this.engine.process(outL, outR, n, this.eff.engine, this._ctx(ctx));
    else { outL.fill(0, 0, n); outR.fill(0, 0, n); }
    const o = this.old;
    if (o) {
      const oL = this.oL, oR = this.oR;
      ctx.sample = o.sample; ctx.env = o.env; ctx.patch = o.patch;
      o.engine.process(oL, oR, n, o.p, ctx);
      this._ctx(ctx);
      let f = this._fadeOld(n);
      const df = this.fadeInc;
      for (let i = 0; i < n; i++) { outL[i] += oL[i] * f; outR[i] += oR[i] * f; f += df; }
    }
    this._finish(outL, outR, n, ctx);
  }
}
