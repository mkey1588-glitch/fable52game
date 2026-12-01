// App state and persistence. The state is plain JSON (audio data lives in IndexedDB, see storage.js).
import { DEFS, ORDER } from '../shared/defs/index.js';
import { defaults, sanitize } from '../shared/defs/util.js';
import { defaultPatch, patchFromPreset, sanitizePatch } from '../shared/patch.js';
import { NUM_SLOTS } from '../shared/constants.js';
import { noteAccess } from './storage.js';

const LS_KEY = 'fieldsynth.state.v1', BAD_KEY = LS_KEY + '.bad';
const MODES = ['synth', 'drum', 'tape', 'mixer'];
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const num = (v, lo, hi, d) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);

function factorySlots(kind) {
  const ek = kind === 'drum' ? 'drum' : 'engine', order = ORDER[ek];
  const slots = [];
  for (let i = 0; i < NUM_SLOTS; i++) {
    const type = order[i % order.length], def = DEFS[ek][type];
    // spread factory presets over the slots so every slot starts with a different sound
    const preset = def.presets && def.presets[Math.floor(i / order.length) % Math.max(1, def.presets.length)];
    slots.push(preset ? patchFromPreset(kind, type, preset) : defaultPatch(kind, type));
  }
  return slots;
}

export function factoryState() {
  return {
    v: 1,
    mode: 'synth',                       // 'synth' | 'drum' | 'tape' | 'mixer'
    page: { synth: 0, drum: 0, mixer: 0 }, // T1-T4 page per mode
    octave: { synth: 0, drum: 0 },
    synth: { slot: 0, slots: factorySlots('synth') },
    drum: { slot: 0, slots: factorySlots('drum') },
    seq: {
      synth: { type: 'arpeggio', on: false, params: defaults(DEFS.seq.arpeggio), data: {} },
      drum: { type: 'pattern', on: false, params: defaults(DEFS.seq.pattern), data: {} },
    },
    tempo: { bpm: 120 },
    mixer: {},
    tape: { track: 0 },
    input: {},
    settings: {},
    volume: 0.8,
  };
}

/** A stored sequencer {type, on, params, data, mem} made safe to run, or null when its type is unknown. */
function cleanSeq(q) {
  if (!isObj(q) || !DEFS.seq[q.type]) return null;
  const data = (v) => (v && typeof v === 'object' ? v : {});
  const out = { ...q, on: !!q.on, params: sanitize(DEFS.seq[q.type], isObj(q.params) ? q.params : null), data: data(q.data) };
  if (q.mem !== undefined) {
    out.mem = {};
    if (isObj(q.mem)) for (const t of Object.keys(q.mem)) if (DEFS.seq[t] && isObj(q.mem[t])) out.mem[t] = { params: sanitize(DEFS.seq[t], isObj(q.mem[t].params) ? q.mem[t].params : null), data: data(q.mem[t].data) };
  }
  return out;
}

/**
 * A saved state (own storage or a backup file) made safe to run: groups get the fields they lack, patches are
 * repaired against the current defs, and what has the wrong type or range falls back to the factory value.
 */
export function cleanState(s) {
  const f = factoryState();
  if (!isObj(s) || s.v !== 1) return f;
  const out = { ...f, ...s };
  for (const g of ['page', 'octave', 'tempo', 'mixer', 'tape', 'input', 'settings']) out[g] = { ...f[g], ...(isObj(s[g]) ? s[g] : {}) };
  // groups that features add on first use
  for (const g of ['user', 'output']) if (!isObj(out[g])) delete out[g];
  out.mode = MODES.includes(s.mode) ? s.mode : f.mode;
  if (s.lastInst !== 'synth' && s.lastInst !== 'drum') delete out.lastInst;
  for (const k of Object.keys(out.page)) out.page[k] = Math.round(num(out.page[k], 0, 3, 0));
  for (const k of Object.keys(out.octave)) out.octave[k] = Math.round(num(out.octave[k], -4, 4, 0));
  out.volume = num(s.volume, 0, 1, f.volume);
  out.seq = {};
  for (const kind of ['synth', 'drum']) {
    const src = isObj(s[kind]) ? s[kind] : {};
    out[kind] = { slot: Math.round(num(src.slot, 0, NUM_SLOTS - 1, 0)), slots: f[kind].slots.map((p, i) => (Array.isArray(src.slots) && isObj(src.slots[i]) ? sanitizePatch(kind, src.slots[i]) : p)) };
    out.seq[kind] = cleanSeq(isObj(s.seq) ? s.seq[kind] : null) || f.seq[kind];
  }
  return out;
}

export class Store {
  constructor() {
    this.recovered = false;   // the last saved state could not be run and was set aside
    this.aside = false;
    this.state = this.load();
    this._timer = 0;
    window.addEventListener('pagehide', () => this.flush());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.flush(); });
  }

  load() {
    const f = factoryState();
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) { this.recovered = localStorage.getItem(BAD_KEY) !== null; return f; }
      return cleanState(JSON.parse(raw));
    } catch (e) {
      console.warn('state load failed, using factory state', e);
      if (!(e instanceof SyntaxError)) noteAccess('state', e, false);
      return f;
    }
  }

  /** Schedule a save (debounced). Call after any state mutation. */
  touch() { clearTimeout(this._timer); this._timer = setTimeout(() => this.flush(), 400); }

  flush() {
    clearTimeout(this._timer);
    if (this.aside) return;
    // storage full or blocked: keep running, the screens say that nothing is saved
    try { localStorage.setItem(LS_KEY, JSON.stringify(this.state)); noteAccess('state', null, true); } catch (e) { noteAccess('state', e, true); }
  }

  reset() { this.state = factoryState(); this.flush(); }

  /**
   * The saved state cannot be run: keep it under another key, so that the next start is from the factory
   * state (nothing is saved any more until then). Returns false when there was no saved state to blame.
   */
  setAside() {
    let had = false;
    try {
      const raw = localStorage.getItem(LS_KEY);
      had = raw !== null;
      if (had) {
        try { localStorage.setItem(BAD_KEY, raw); } catch (e) { /* no room for a copy */ }
        localStorage.removeItem(LS_KEY);
      }
    } catch (e) { had = false; }
    this.aside = had;
    return had;
  }

  /** The factory state does not start either, so the state set aside was not to blame: make it the saved one again. */
  putBack() {
    if (!this.recovered) return;
    try {
      localStorage.setItem(LS_KEY, localStorage.getItem(BAD_KEY));
      localStorage.removeItem(BAD_KEY);
      this.aside = true;
    } catch (e) { /* storage blocked */ }
  }
}
