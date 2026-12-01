// The app controller: turns hardware events into state changes and audio messages, and decides
// what the display shows. Mode-specific behaviour lives in app/modes/*.js.
import { BASE_NOTE, clamp } from '../shared/constants.js';
import { DEFS } from '../shared/defs/index.js';
import { defaults } from '../shared/defs/util.js';
import { defaultPatch } from '../shared/patch.js';
import { instrumentMode } from './modes/synth.js';
import { tapeMode } from './modes/tape.js';
import { mixerMode } from './modes/mixer.js';
import { installFeatures } from './features/index.js';
import { Anim } from './anim.js';

const MODE_KEYS = ['synth', 'drum', 'tape', 'mixer'];
const LATCH_MS = 500;        // a latched shift outlasts the last detent of a free-running encoder (wheel) by this

export class App {
  constructor({ store, audio, display, lights }) {
    this.store = store; this.audio = audio; this.display = display;
    this.lights = lights || { setLit() {}, setNote() {} };
    this.modes = { synth: instrumentMode('synth'), drum: instrumentMode('drum'), tape: tapeMode, mixer: mixerMode };
    this.shiftDown = false; this.shiftLatched = false; this.shiftUsed = false;
    this.latchTurned = false; this.latchTimer = 0; this.encHeld = 0;   // a latched shift in use by an encoder gesture
    this.overlay = null;       // a view shown on top of the mode (browsers, tempo, ...)
    this.tele = null;
    this.heldNotes = new Map(); // key index -> {inst, note}
    this.toast = null;
    this.announce = () => {};   // (text) => void: has a screen reader speak it (set by main.js)
    audio.onEvt = (m) => this.onEvent(m);
    display.setRenderer((g, t) => this.render(g, t));
    // Features (app/features/*.js) extend the app without editing this file:
    this.keyHooks = [];     // (id, down) => handled?   run before the global keys and the mode
    this.eventHooks = [];   // (evt) => void            messages from the audio host ({t:'evt', name, ...})
    this.teleHooks = [];    // (tele) => void           every telemetry frame
    this.drawHooks = [];    // (g, t) => void           drawn on top of the current view
    this.lightHooks = [];   // () => void               called from refreshLights()
    this.initHooks = [];    // (init) => void           may add to the worklet init snapshot
    this.patchHooks = [];   // (inst) => void           a whole patch was (re)sent to the audio host
    this.readyHooks = [];   // () => void               the audio engine just became ready
    this.anim = new Anim(this);   // per-frame animation signals for the display (see app/anim.js)
    this._animView = null;
    audio.onTele = (t) => { this.tele = t; this.anim.onTele(t); for (const h of this.teleHooks) h(t); };
    installFeatures(this);
    this.refreshLights();
  }

  get state() { return this.store.state; }
  get shift() { return this.shiftDown || this.shiftLatched; }
  /** The instrument the keyboard plays: the last of synth / drum that was selected. */
  get inst() { return this.state.mode === 'drum' ? 'drum' : this.state.mode === 'synth' ? 'synth' : this.state.lastInst || 'synth'; }
  patch(inst = this.inst) { const s = this.state[inst]; return s.slots[s.slot]; }
  send(msg, transfer) { this.audio.send(msg, transfer); }

  /** Snapshot for the worklet's init message. */
  initState() {
    const s = this.state;
    const init = { active: this.inst, synth: this.patch('synth'), drum: this.patch('drum'), seq: s.seq, tempo: s.tempo, mixer: s.mixer, tape: s.tape, input: s.input, settings: s.settings, volume: s.volume };
    for (const h of this.initHooks) h(init);
    return init;
  }

  // ───────────── state changes (always go through these so audio and storage stay in sync) ─────────────
  setParam(inst, mod, id, v) {
    this.patch(inst)[mod].params[id] = v;
    this.send({ t: 'param', inst, mod, id, v });
    this.store.touch();
  }
  setModuleOn(inst, mod, on) {
    this.patch(inst)[mod].on = !!on;
    this.send({ t: 'param', inst, mod, id: '$on', v: !!on });
    this.store.touch();
  }
  /** Send the current patch of an instrument to the audio host (after any whole-patch change). */
  sendPatch(inst) {
    this.send({ t: 'patch', inst, patch: this.patch(inst) });
    for (const h of this.patchHooks) h(inst);
    this.store.touch();
  }
  setModuleType(inst, mod, type) {
    const p = this.patch(inst), kind = mod === 'engine' ? (inst === 'drum' ? 'drum' : 'engine') : mod;
    if (!DEFS[kind][type]) return;
    if (mod === 'engine') { p.engine = { type, params: defaults(DEFS[kind][type]) }; p.sampleId = DEFS[kind][type].defaultSample || null; delete p.keys; }
    else p[mod] = { type, on: true, params: defaults(DEFS[kind][type]) };
    this.sendPatch(inst);
  }
  setPatch(inst, patch) {
    const s = this.state[inst]; s.slots[s.slot] = patch;
    this.sendPatch(inst);
  }
  selectSlot(inst, slot) {
    this.state[inst].slot = clamp(slot, 0, 7);
    this.sendPatch(inst); this.refreshLights();
  }
  /** Called by main.js once the audio engine is loaded. */
  audioReady() {
    for (const h of this.readyHooks) h();
    // keys that went down while the engine was loading
    for (const h of this.heldNotes.values()) this.send({ t: 'noteOn', inst: h.inst, note: h.note, vel: h.vel });
  }
  shiftOctave(inst, d) {
    this.state.octave[inst] = clamp((this.state.octave[inst] || 0) + d, -4, 4);
    this.flash(`OCTAVE ${this.state.octave[inst] > 0 ? '+' : ''}${this.state.octave[inst]}`);
    this.store.touch();
  }
  setMode(mode) {
    if (!MODE_KEYS.includes(mode)) return;
    this.state.mode = mode;
    if (mode === 'synth' || mode === 'drum') { this.state.lastInst = mode; this.send({ t: 'active', inst: mode }); }
    this.closeOverlay(); this.store.touch(); this.refreshLights();
    this.announce(mode);
  }
  set(path, v) {
    const [group, key] = path.split('.');
    if (key === undefined) this.state[group] = v; else this.state[group][key] = v;
    this.send({ t: 'set', path, v });
    this.store.touch();
  }

  openOverlay(view) { this.overlay = view; }
  closeOverlay() { this.overlay = null; }
  flash(text, seconds = 0.9) { this.toast = { text, until: performance.now() / 1000 + seconds }; this.announce(text); }

  // ───────────── hardware events ─────────────
  key(id, down) {
    if (down && this.latchTurned) this.endLatch();   // the encoder gesture that used the latch is over
    if (id === 'shift') {
      if (down) { this.shiftDown = true; this.shiftUsed = false; if (this.shiftLatched) { this.shiftLatched = false; this.shiftUsed = true; } }
      else { this.shiftDown = false; if (!this.shiftUsed) this.shiftLatched = true; } // tap = latch for the next key
      this.refreshLights();
      return;
    }
    if (down) this.shiftUsed = true;
    this.handleKey(id, down);
    if (down && this.shiftLatched && !this.shiftDown) { this.shiftLatched = false; this.refreshLights(); }
  }

  handleKey(id, down) {
    // 1. overlay gets first refusal, then feature hooks (they see every release, to let go of what the key held)
    const taken = !!(this.overlay && this.overlay.key && this.overlay.key(id, down));
    if (taken && down) return;
    for (const h of this.keyHooks) if (h(id, down)) return;
    if (taken) return;
    // 2. global keys
    if (MODE_KEYS.includes(id)) { if (down) this.setMode(id); return; }
    if (id === 'rec') { this.send({ t: 'tape', cmd: 'rec', on: down }); this.lights.setLit('rec', 'lit', down); return; }
    if (id === 'play') { if (down) this.send({ t: 'tape', cmd: 'play' }); return; }
    if (id === 'stop') { if (down) { this.send({ t: 'tape', cmd: 'stop' }); this.send({ t: 'allOff' }); } return; }
    // 3. the current view, then the mode
    const view = this.view();
    if (view.key && view.key(id, down)) return;
    this.modes[this.state.mode].key(this, id, down);
  }

  note(index, down, vel) {
    if (down) { if (this.shiftDown) this.shiftUsed = true; if (this.latchTurned) this.endLatch(); }   // shift held for notes is no tap
    // the note-off belongs to whoever took the note-on: a view opened in between does not swallow it
    const h = down ? null : this.heldNotes.get(index);
    if (h) { this.heldNotes.delete(index); this.send({ t: 'noteOff', inst: h.inst, note: h.note }); }
    const view = this.view();
    if (view.note && view.note(index, down)) return;
    if (!down) return;
    const inst = this.inst;
    const note = BASE_NOTE + index + (inst === 'synth' ? 12 * (this.state.octave.synth || 0) : 0);
    this.heldNotes.set(index, { inst, note, vel });
    this.anim.noteOn(note, vel);
    this.send({ t: 'noteOn', inst, note, vel });
  }

  enc(i, ticks) { this.shiftUsed = true; const v = this.view(); this.anim.turned(i, ticks); if (v.enc) v.enc(i, ticks); this.afterEnc(); }
  encTap(i) { this.shiftUsed = true; const v = this.view(); if (v.encTap) v.encTap(i); this.endLatch(); }
  /** What encoder i is set to on the current view, in words ('' when the view cannot say). */
  encText(i) { const v = this.view(); try { return (v.encText && v.encText(i)) || ''; } catch (e) { return ''; } }
  /** A latched shift lasts for one whole encoder gesture: until the encoder is let go, or a moment after the last detent. */
  afterEnc() {
    if (!this.shiftLatched) return;
    this.latchTurned = true;
    clearTimeout(this.latchTimer);
    if (!this.encHeld) this.latchTimer = setTimeout(() => this.endLatch(), LATCH_MS);
  }
  /** An encoder is held (cap grabbed, its computer key down) or let go again. */
  encHold(i, down) {
    this.encHeld = Math.max(0, this.encHeld + (down ? 1 : -1));
    if (!this.encHeld && this.latchTurned) this.endLatch();
  }
  endLatch() {
    clearTimeout(this.latchTimer); this.latchTurned = false;
    if (this.shiftLatched) { this.shiftLatched = false; this.refreshLights(); }
  }

  volume(delta) { this.set('volume', clamp(this.state.volume + delta, 0, 1)); }

  onEvent(m) {
    if (m.t !== 'evt') return;
    for (const h of this.eventHooks) h(m);
    if (m.name === 'seqData') { const q = this.state.seq[m.inst]; if (q && q.type === m.type) { q.data = m.data; this.store.touch(); } }
  }

  // ───────────── display ─────────────
  view() { return this.overlay || this.modes[this.state.mode].view(this); }

  render(g, t) {
    const view = this.view();
    const animKey = view.animKey ? view.animKey() : '';
    if (view !== this._animView || animKey !== this._animKey) { this._animView = view; this._animKey = animKey; this.anim.reset(); }
    this.anim.frame();
    view.draw(g, t);
    for (const h of this.drawHooks) h(g, t);
    if (this.toast) {
      if (t > this.toast.until) this.toast = null;
      else {
        const w = Math.max(120, Math.min(300, g.textWidth(this.toast.text, 8) + 24)), x = 160 - w / 2;   // the box grows with a long text
        g.rect(x, 66, w, 28, '#000', { fill: true, r: 4 }); g.rect(x, 66, w, 28, g.pal.slate, { r: 4 }); g.text(this.toast.text, 160, 80, { size: 8, align: 'center' });
      }
    }
    const a = this.audio;
    if (!a.ready && a.starting) g.arc(312, 8, 2.6, t * 6, t * 6 + 4, g.pal.slate, 1.2);                           // the audio engine is loading
    else if (!(a.ready && a.running) && Math.floor(t * 1.5) % 2 === 0) g.circle(312, 8, 2.2, g.pal.red, { fill: true }); // audio is not running: any key starts it
  }

  refreshLights() {
    this.lights.setLit('shift', 'latched', this.shiftLatched);
    for (const h of this.lightHooks) h();
  }
}
