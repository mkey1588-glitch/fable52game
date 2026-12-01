// Connectivity and system settings (shift + com).
//   com screen: T1 system settings, T2 controller mode, T3 midi device list, T4 storage.
//   Web MIDI in: notes, pitch bend, program change, clock / start / continue / stop, song position and the
//   control changes of the midi table. Out: clock, transport and the notes played on the keys, when enabled.
// state.settings = { velocity 0..3 (off = fixed, soft, linear, hard), fixedVel 1..127, detune (cents),
//   transpose (notes), brightness 20..100, midiChannel 1..16, clock / notes / other 0..3 (bit 0 in, bit 1 out),
//   devices {NAME: {clock, notes, other}}, ctrl {channel, relative, octave} }
// API: app.midi = { status, devices, sent, monitor, request(), handle(bytes, deviceName, time) },
//      app.openCom(page)   page: 'main' | 'sys' | 'ctrl' | 'list' | 'disk'
import { BASE_NOTE, KEY_IS_BLACK, TAPE_SECONDS, clamp } from '../../shared/constants.js';
import { DEFS } from '../../shared/defs/index.js';
import { paramForEnc, paramRange } from '../../shared/defs/util.js';
import { storage, health } from '../storage.js';
import { mixerState } from '../modes/mixer.js';
import { tapeState, tapeRt, setTape } from '../modes/tape.js';

const DIRS = ['OFF', 'IN', 'OUT', 'BOTH'];
const VELOCITY = ['OFF', 'SOFT', 'LINEAR', 'HARD'];
const MOTION = ['off', 'on', 'mouse'];
const CATS = ['KEYBOARD', 'SYSTEM', 'MIDI', 'CLOCK', 'BATTERY', 'MONITOR'];
const KINDS = ['clock', 'notes', 'other'];
const MASTER = ['left', 'right', 'drive', 'release'];
const EQ = ['low', 'mid', 'high'];
const LAMPS = [['CLOCK', 'clock'], ['SENSE', 'sense'], ['SYSEX', 'sysex']];
const STATUS_LABEL = { idle: 'CONNECT', pending: 'WAITING', on: 'MIDI ON', denied: 'BLOCKED', unsupported: 'NO MIDI' };
const ALL = Object.freeze({ clock: 3, notes: 3, other: 3 });
const BLACK_AFTER = [0, 1, 2, 4, 5, 7, 8, 9, 11, 12];   // black keys sit after these white keys (F to E, twice)
const MON_ROWS = 12;
const PILL_X = [33.5, 118, 204, 286.5], PILL_Y = 144.5;
const ROW0 = 17.6, ROW = 14.4;
const BODY = '#b7b9b4', CAP = '#dadcd3', INK = '#0c0c0c';

const int = (v, lo, hi, def) => (typeof v === 'number' && v === v ? clamp(Math.round(v), lo, hi) : def);
const pad2 = (n) => String(n).padStart(2, '0');
const signed = (n) => (n > 0 ? '+' + n : String(n));
const checked = new WeakSet();

/** state.settings with every key of this feature present and in range. */
export function comSettings(app) {
  const s = app.state.settings || (app.state.settings = {});
  if (checked.has(s)) return s;
  s.velocity = int(s.velocity, 0, 3, 2);
  s.fixedVel = int(s.fixedVel, 1, 127, 100);
  s.detune = int(s.detune, -50, 50, 0);
  s.transpose = int(s.transpose, -12, 12, 0);
  s.brightness = int(s.brightness, 20, 100, 100);
  s.midiChannel = int(s.midiChannel, 1, 16, 1);
  s.clock = int(s.clock, 0, 3, 1);
  s.notes = int(s.notes, 0, 3, 1);
  s.other = int(s.other, 0, 3, 1);
  s.devices = s.devices && typeof s.devices === 'object' ? s.devices : {};
  const c = s.ctrl && typeof s.ctrl === 'object' ? s.ctrl : {};
  s.ctrl = { channel: int(c.channel, 1, 16, 1), relative: c.relative !== false, octave: int(c.octave, -4, 4, 0) };
  checked.add(s);
  return s;
}

/** Control change 80: 0-5 = 40-50 bpm, 6-120 = 52-166 bpm, 121-127 = 168-180 bpm. */
export const ccTempo = (v) => (v <= 5 ? 40 + 2 * v : v <= 120 ? 46 + v : 168 + 2 * (v - 121));

function fmtBytes(n) {
  if (!(n >= 0)) return '-';
  if (n < 1024) return Math.round(n) + ' B';
  if (n < 1048576) return Math.round(n / 1024) + ' KB';
  if (n < 1073741824) return (n / 1048576).toFixed(1) + ' MB';
  return (n / 1073741824).toFixed(1) + ' GB';
}

// ───────────── drawing ─────────────

function fit(g, str, x, y, size, maxW, color, align = 'left') {
  const w = g.textWidth(str, size);
  g.text(str, x, y, { size: w > maxW ? (size * maxW) / w : size, color, align });
}

const clipped = new Map();
function clip(g, str, size, maxW) {
  const key = size + '|' + maxW + '|' + str;
  let out = clipped.get(key);
  if (out !== undefined) return out;
  out = String(str);
  if (g.textWidth(out, size) > maxW) {
    while (out.length > 1 && g.textWidth(out + '…', size) > maxW) out = out.slice(0, -1);
    out += '…';
  }
  if (clipped.size > 200) clipped.clear();
  clipped.set(key, out);
  return out;
}

function pill(g, i, label, bg, fg) {
  g.rect(PILL_X[i] - 23.5, PILL_Y - 6.5, 47, 13, bg, { fill: true, r: 6.5 });
  fit(g, label, PILL_X[i], PILL_Y, 6.5, 37, fg, 'center');
}

/** The instrument seen from above. Returns its height; the unit cell is (w - 4) / 17. */
function drawDevice(g, x, y, w) {
  const c = (w - 4) / 17, h = c * 6 + 4, x0 = x + 2, y0 = y + 2, gap = Math.min(0.5, c * 0.07);
  const cell = (col, row, cw, ch) => g.rect(x0 + col * c + gap, y0 + row * c + gap, cw * c - 2 * gap, ch * c - 2 * gap, CAP, { fill: true, r: c * 0.12 });
  g.rect(x, y, w, h, BODY, { fill: true, r: c * 0.45 });
  cell(0, 0, 2, 2);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) g.rect(x0 + (0.36 + i * 0.29) * c, y0 + (0.36 + j * 0.29) * c, c * 0.13, c * 0.13, '#7d8386', { fill: true });
  cell(2, 0, 1, 1); cell(2, 1, 1, 1); cell(3, 0, 1, 1); cell(3, 1, 1, 1);
  g.circle(x0 + 2.5 * c, y0 + 0.5 * c, c * 0.34, '#f6f6f0', { fill: true });
  g.rect(x0 + 4 * c, y0 + gap, 4 * c, 2 * c - 2 * gap, INK, { fill: true });
  g.poly([x0 + 4 * c, y0 + gap, x0 + 5.9 * c, y0 + gap, x0 + 4.6 * c, y0 + 2 * c - gap, x0 + 4 * c, y0 + 2 * c - gap], g.pal.slate, { fill: true });
  for (let i = 0; i < 4; i++) {
    const ex = x0 + (9 + i * 2) * c, ey = y0 + c;
    cell(8 + i * 2, 0, 2, 2);
    g.circle(ex, ey, c * 0.66, '#c3c5bf', { fill: true });
    g.circle(ex, ey, c * 0.36, g.enc(i), { fill: true });
  }
  cell(16, 0, 1, 1); cell(16, 1, 1, 1);
  for (let col = 0; col < 17; col++) cell(col, 2, 1, 1);
  for (let col = 0; col < 3; col++) { cell(col, 3, 1, 1); cell(col, 4, 1, 1); cell(col, 5, 1, 1); }
  cell(3, 3, 14, 1);
  for (const k of BLACK_AFTER) g.circle(x0 + (4 + k) * c, y0 + 3.5 * c, c * 0.35, '#000', { fill: true });
  for (let k = 0; k < 14; k++) cell(3 + k, 4, 1, 2);
  return h;
}

/** A laptop seen from above: lid with the screen, base with keys and trackpad. */
function drawLaptop(g, x, y, w) {
  const lid = w * 0.66, base = w * 0.7, by = y + lid + 1.5;
  g.rect(x, y, w, lid, BODY, { fill: true, r: 2 });
  g.rect(x + 2.5, y + 2.5, w - 5, lid - 5, INK, { fill: true, r: 1 });
  g.poly([x + 2.5, y + 2.5, x + w * 0.42, y + 2.5, x + w * 0.2, y + lid - 2.5, x + 2.5, y + lid - 2.5], g.pal.slate, { fill: true });
  g.rect(x + w - 9.5, y + lid - 9.5, 4, 4, CAP, { fill: true });
  g.rect(x, by, w, base, BODY, { fill: true, r: 2 });
  const kx = x + 3.5, kw = w - 7, ky = by + 3.5, kh = base * 0.5;
  g.rect(kx, ky, kw, kh, INK, { fill: true, r: 1 });
  for (let r = 1; r < 4; r++) g.line(kx, ky + (kh * r) / 4, kx + kw, ky + (kh * r) / 4, BODY, 0.6);
  for (let k = 1; k < 10; k++) g.line(kx + (kw * k) / 10, ky, kx + (kw * k) / 10, ky + kh * 0.75, BODY, 0.6);
  g.line(kx + kw * 0.22, ky + kh * 0.75, kx + kw * 0.22, ky + kh, BODY, 0.6);
  g.line(kx + kw * 0.78, ky + kh * 0.75, kx + kw * 0.78, ky + kh, BODY, 0.6);
  g.rect(x + w * 0.32, ky + kh + 3, w * 0.36, base - kh - 9.5, CAP, { fill: true, r: 1 });
}

/** Two octaves of piano keys, F to E. held: a collection with has(keyIndex) for the keys that are down. */
function drawPiano(g, x, y, w, h, held) {
  const kw = w / 14;
  let wi = 0;
  for (let i = 0; i < 24; i++) {
    if (KEY_IS_BLACK[i]) continue;
    g.rect(x + wi * kw + 0.35, y, kw - 0.7, h, held && held.has(i) ? g.pal.red : g.pal.white, { fill: true, r: 0.8 });
    wi++;
  }
  wi = 0;
  for (let i = 0; i < 24; i++) {
    if (!KEY_IS_BLACK[i]) { wi++; continue; }
    g.rect(x + wi * kw - kw * 0.3, y - 0.4, kw * 0.6, h * 0.6, held && held.has(i) ? g.pal.red : '#000', { fill: true });
  }
}

/** Picture of a connected device over a dark grid (box 41 x 59). */
function drawPort(g, x, y, d) {
  const P = g.pal, cw = 41 / 7, ch = 59 / 9;
  for (let i = 0; i <= 7; i++) g.line(x + i * cw, y, x + i * cw, y + 59, '#1f262c', 0.8);
  for (let j = 0; j <= 9; j++) g.line(x, y + j * ch, x + 41, y + j * ch, '#1f262c', 0.8);
  g.rect(x + 7, y + 9, 27, 41, P.white, { r: 2, w: 1.1 });
  for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) g.circle(x + 11.5 + k * 4.4, y + 14.5 + r * 5, 0.8, P.white, { fill: true });
  g.rect(x + 28.2, y + 13, 3, 6.5, d.output ? P.white : P.slate, { fill: true });
  for (let k = 0; k < 4; k++) {
    const fx = x + 11.5 + k * 4.4;
    g.line(fx, y + 25, fx, y + 38, P.white, 0.9);
    g.circle(fx, y + 28 + ((k * 7) % 9), 1.3, '#000', { fill: true });
    g.circle(fx, y + 28 + ((k * 7) % 9), 1.3, P.white, { w: 0.8 });
  }
  g.circle(x + 29.7, y + 27, 1.7, d.input ? P.white : P.slate, { w: 0.9 });
  g.circle(x + 29.7, y + 33, 1.7, P.white, { w: 0.9 });
  for (let k = 0; k < 6; k++) g.line(x + 10.5 + k * 3.2, y + 43, x + 10.5 + k * 3.2, y + 46, P.white, 0.9);
  g.rect(x + 29.5, y + 44, 2.5, 2, P.white, { fill: true });
}

// ───────────── the feature ─────────────

export function install(app) {
  const s = () => comSettings(app);
  const rawSend = app.send.bind(app);
  const now = () => performance.now();
  s();

  // ── midi ports ──
  const midi = {
    status: typeof navigator !== 'undefined' && navigator.requestMIDIAccess ? 'idle' : 'unsupported',   // idle | pending | on | denied | unsupported
    access: null, promise: null,
    devices: [],                              // [{name, input, output}]
    sent: [],                                 // the last messages sent out (newest last)
    monitor: [],                              // the last incoming messages: {m, ch, v}
    lamps: { clock: -1e9, sense: -1e9, sysex: -1e9 },
  };
  const devCfg = (name) => s().devices[name] || ALL;
  const allowIn = (kind, name) => !!(s()[kind] & 1) && (!name || !!(devCfg(name)[kind] & 1));
  const hasOut = (kind) => midi.devices.some((d) => d.output && devCfg(d.name)[kind] & 2);

  function refresh() {
    const acc = midi.access, byName = new Map();
    if (!acc) return;
    const dev = (port) => {
      const name = String(port.name || port.manufacturer || 'MIDI DEVICE').toUpperCase().trim() || 'MIDI DEVICE';
      let d = byName.get(name);
      if (!d) byName.set(name, d = { name, input: null, output: null });
      return d;
    };
    acc.inputs.forEach((port) => {
      if (port.state === 'disconnected') return;
      const d = dev(port);
      d.input = port;
      port.onmidimessage = (e) => handle(e.data, d.name, e.timeStamp);
    });
    acc.outputs.forEach((port) => { if (port.state !== 'disconnected') dev(port).output = port; });
    midi.devices = [...byName.values()];
    syncPump();
  }

  /** Ask the browser for the midi ports. Safe to call again; resolves to the status. */
  function request() {
    if (midi.status === 'unsupported' || midi.status === 'on') return Promise.resolve(midi.status);
    if (midi.status === 'pending') return midi.promise;
    midi.status = 'pending';
    let p;
    try { p = navigator.requestMIDIAccess({ sysex: false }); } catch (e) { p = Promise.reject(e); }
    midi.promise = Promise.resolve(p).then((access) => {
      midi.access = access; midi.status = 'on';
      access.onstatechange = refresh;
      refresh();
      return midi.status;
    }, () => { midi.status = 'denied'; return midi.status; });
    return midi.promise;
  }

  /** Send bytes to every output whose filter lets this kind of message ('clock' | 'notes' | 'other') out. */
  function out(bytes, kind, time) {
    if (kind !== 'clock' || bytes[0] !== 0xf8) { midi.sent.push(bytes); if (midi.sent.length > 64) midi.sent.shift(); }
    for (const d of midi.devices) {
      if (!d.output || !(devCfg(d.name)[kind] & 2)) continue;
      try { if (time) d.output.send(bytes, time); else d.output.send(bytes); } catch (e) { /* port went away */ }
    }
  }

  function log(m, ch, v) {
    const mon = midi.monitor;
    mon.push({ m, ch: ch < 0 ? '' : pad2(ch + 1), v });
    if (mon.length > MON_ROWS) mon.shift();
  }

  // ── notes: transpose, velocity curve, sustain pedal and midi out, for every note the app plays ──
  const live = new Map();        // 'inst:note' as played -> {note: what the host got, local}
  const down = new Set();        // keys held right now
  const deferred = new Set();    // keys released while the pedal is down
  const midiHeld = new Map();    // incoming note -> instrument it started on
  let sustain = false, fromMidi = false, lastVel;

  function curve(vel) {
    const st = s();
    if (st.velocity === 0) return st.fixedVel / 127;
    if (typeof vel !== 'number' || vel !== vel) return vel;
    const v = clamp(vel, 0, 1);
    return st.velocity === 1 ? Math.pow(v, 0.55) : st.velocity === 3 ? Math.pow(v, 1.8) : v;
  }
  const velByte = (vel) => (typeof vel === 'number' && vel === vel ? clamp(Math.round(vel * 127), 1, 127) : 100);
  const chan = () => s().midiChannel - 1;
  const notesOut = () => (s().notes & 2) !== 0;

  function noteOn(msg) {
    const st = s(), key = msg.inst + ':' + msg.note;
    const note = msg.inst === 'synth' ? clamp(msg.note + st.transpose, 0, 127) : msg.note;
    const vel = fromMidi ? msg.vel : curve(msg.vel);
    const was = live.get(key);
    if (was && was.note !== note) rawSend({ t: 'noteOff', inst: msg.inst, note: was.note });
    live.set(key, { note, local: !fromMidi });
    down.add(key); deferred.delete(key);
    if (!fromMidi && notesOut()) out([0x90 | chan(), note, velByte(vel)], 'notes');
    return note === msg.note && vel === msg.vel ? msg : { ...msg, note, vel };
  }

  function noteOff(msg) {
    const key = msg.inst + ':' + msg.note, e = live.get(key);
    down.delete(key);
    if (sustain && e) { deferred.add(key); return null; }
    live.delete(key);
    const note = e ? e.note : msg.note;
    if (e && e.local && notesOut()) out([0x80 | chan(), note, 0], 'notes');
    return note === msg.note ? msg : { ...msg, note };
  }

  function setSustain(on) {
    sustain = on;
    if (on) return;
    for (const key of deferred) {
      const e = live.get(key);
      if (!e || down.has(key)) continue;
      live.delete(key);
      rawSend({ t: 'noteOff', inst: key.slice(0, key.indexOf(':')), note: e.note });
      if (e.local && notesOut()) out([0x80 | chan(), e.note, 0], 'notes');
    }
    deferred.clear();
  }

  app.send = (msg, transfer) => {
    if (msg && msg.t === 'noteOn') msg = noteOn(msg);
    else if (msg && msg.t === 'noteOff') { msg = noteOff(msg); if (!msg) return; }
    else if (msg && msg.t === 'allOff') {
      live.clear(); down.clear(); deferred.clear(); midiHeld.clear();
      if (notesOut()) out([0xb0 | chan(), 123, 0], 'notes');
    }
    rawSend(msg, transfer);
  };

  // remember how hard the last key was hit (controller mode sends it on)
  const note0 = app.note;
  app.note = function (index, isDown, vel) { if (isDown) lastVel = vel; return note0.call(app, index, isDown, vel); };

  function noteIn(note, vel) {
    const held = midiHeld.get(note);
    fromMidi = true;
    try {
      if (held) { midiHeld.delete(note); app.send({ t: 'noteOff', inst: held, note }); }
      if (vel > 0) { const inst = app.inst; midiHeld.set(note, inst); app.send({ t: 'noteOn', inst, note, vel: vel / 127 }); }
    } finally { fromMidi = false; }
  }

  // ── incoming control changes ──
  function scale(p, f) {
    const [lo, hi] = paramRange(p), step = p.options ? 1 : p.step || 1;
    return clamp(Math.round((lo + f * (hi - lo)) / step) * step, lo, hi);
  }
  /** Parameter on encoder i of a module of the active sound. */
  function patchParam(mod, i, f) {
    const inst = app.inst, patch = app.patch(inst);
    if (!patch || !patch[mod]) return;
    const def = mod === 'env' ? DEFS.env[inst] : DEFS[mod === 'engine' ? (inst === 'drum' ? 'drum' : 'engine') : mod][patch[mod].type];
    const p = def && paramForEnc(def, i, false);
    if (p) app.setParam(inst, mod, p.id, scale(p, f));
  }
  function mixerPut(group, key, v) {
    const m = mixerState(app);
    m[group][key] = v;
    app.send({ t: 'set', path: `mixer.${group}.${key}`, v });
    app.store.touch();
  }
  const tape = (cmd, args) => app.send({ t: 'tape', cmd, ...(args || {}) });
  function tapeEnd() {
    let end = 0;
    for (const track of tapeRt(app).takes || []) for (const k of track) if (k.end > end) end = k.end;
    return Math.min(end, TAPE_SECONDS);
  }

  function cc(ch, n, v) {
    const f = v / 127, on = v >= 64, inst = app.inst;
    rawSend({ t: 'set', path: 'cc.' + n, v: f });           // raw value for the midi lfo
    if (n === 7 || n === 9 || n === 10) {
      if (ch > 3) return;
      if (n === 7) mixerPut('level', ch, Math.round(f * 99));
      else if (n === 9) mixerPut('mute', ch, on);
      else mixerPut('pan', ch, Math.round(f * 100) - 50);
    }
    else if (n >= 46 && n <= 49) patchParam('engine', n - 46, f);
    else if (n >= 50 && n <= 53) patchParam('env', n - 50, f);
    else if (n >= 54 && n <= 57) patchParam('fx', n - 54, f);
    else if (n >= 58 && n <= 61) patchParam('lfo', n - 58, f);
    else if (n === 62) { if (on && app.presets) app.presets.randomize(inst); }
    else if (n === 63) { if (on && app.presets) app.presets.revert(inst); }
    else if (n === 64) setSustain(on);
    else if (n >= 70 && n <= 73) {
      const m = mixerState(app), p = paramForEnc(DEFS.fx[m.fx.type], n - 70, false);
      if (!p) return;
      m.fx.params[p.id] = scale(p, f);
      app.send({ t: 'set', path: 'mixer.fx.param.' + p.id, v: m.fx.params[p.id] });
      app.store.touch();
    }
    else if (n >= 74 && n <= 77) {
      // master levels are absolute here: the link must not drag the other side along
      const m = mixerState(app), key = MASTER[n - 74], link = m.master.link;
      if (link && n < 76) app.send({ t: 'set', path: 'mixer.master.link', v: false });
      mixerPut('master', key, Math.round(f * 99));
      if (link && n < 76) app.send({ t: 'set', path: 'mixer.master.link', v: true });
    }
    else if (n === 78) setTape(app, 'recLevel', f);
    else if (n === 79) app.shiftOctave(inst, on ? 1 : -1);
    else if (n === 80) app.set('tempo.bpm', ccTempo(v));
    else if (n === 81) app.set('tempo.metro', Math.round(f * 99));
    else if (n === 82) { if (on) tape('jump', { dir: -1 }); }
    else if (n === 83) { if (on) tape('jump', { dir: 1 }); }
    else if (n === 84) { if (on) tape('seek', { sec: 0 }); }
    else if (n === 85) { if (on) tape('seek', { sec: tapeEnd() }); }
    else if (n === 86) { if (on) tape('loopIn'); }
    else if (n === 87) { if (on) tape('loopOut'); }
    else if (n === 88) { if (on) setTape(app, 'loop', !tapeState(app).loop); }
    else if (n >= 90 && n <= 92) mixerPut('eq', EQ[n - 90], Math.round(f * 18) - 9);
    else if (n === 93) { const mode = on ? 'drum' : 'synth'; if (app.state.mode !== mode) app.setMode(mode); }
    else if (n === 102) { if (on && ch < 8) app.selectSlot(inst, ch); }
    else if (n === 104) { if (on) { tape('stop'); app.send({ t: 'allOff' }); } }
    else if (n === 105) { if (on) tape('play'); }
    else if (n === 123) app.send({ t: 'allOff' });
  }

  // ── incoming clock: tempo from the spacing of the last two beats ──
  const ticks = new Float64Array(49);
  let tickN = 0, tickI = 0, tickAt = 0;
  function clockIn(t) {
    if (t - tickAt > 500 || t < tickAt) tickN = 0;
    tickAt = t; ticks[tickI] = t; tickI = (tickI + 1) % 49;
    if (tickN < 49) tickN++;
    if (tickN < 13 || tickI % 6) return;
    const tempo = app.state.tempo || {};
    if (tempo.sync !== 'midi') return;
    const span = t - ticks[(tickI - tickN + 49) % 49];
    if (!(span > 0)) return;
    const bpm = clamp(Math.round((25000 * (tickN - 1)) / span) / 10, 40, 200);
    if (Math.abs(bpm - tempo.bpm) >= 0.1) app.set('tempo.bpm', bpm);
  }

  function system(st, data, name, t) {
    if (st === 0xf8) { midi.lamps.clock = now(); if (allowIn('clock', name)) clockIn(t); return; }
    if (st === 0xfe) { midi.lamps.sense = now(); return; }
    if (st === 0xf0) { midi.lamps.sysex = now(); return; }
    if (st === 0xfa || st === 0xfb || st === 0xfc) {
      log(st === 0xfa ? 'START' : st === 0xfb ? 'CONTINUE' : 'STOP', -1, '');
      if (!allowIn('clock', name)) return;
      if (st === 0xfc) tape('stop'); else { tickN = 0; tape('play'); }
    } else if (st === 0xf2) {
      const pos = (data[1] & 127) | ((data[2] & 127) << 7);    // in 16th notes
      log('SONG POS', -1, String(pos));
      const bpm = (app.state.tempo && app.state.tempo.bpm) || 120;
      if (allowIn('clock', name)) tape('seek', { sec: Math.min(TAPE_SECONDS, (pos * 15) / bpm) });
    }
  }

  /** One incoming midi message. name = the device it came from (its filters apply), time in ms. */
  function handle(data, name, time) {
    if (!data || !data.length) return;
    const st = data[0];
    if (st >= 0xf0) { system(st, data, name, typeof time === 'number' ? time : now()); return; }
    const type = st & 0xf0, ch = st & 15, a = (data[1] || 0) & 127, b = (data[2] || 0) & 127;
    if (type === 0x90 || type === 0x80) {
      const off = type === 0x80 || b === 0;
      log(off ? 'NOTE OFF' : 'NOTE ON', ch, a + ' ' + b);
      if (allowIn('notes', name)) noteIn(a, off ? 0 : b);
    } else if (type === 0xb0) {
      log('CC', ch, a + ' ' + b);
      if (allowIn('other', name)) cc(ch, a, b);
    } else if (type === 0xc0) {
      log('PROGRAM', ch, String(a));
      if (allowIn('other', name) && a < 16) app.selectSlot(a < 8 ? 'synth' : 'drum', a & 7);
    } else if (type === 0xe0) {
      const v = ((b << 7) | a) - 8192;
      log('BEND', ch, String(v));
      if (allowIn('notes', name)) app.send({ t: 'bend', v: clamp(v / 8191, -1, 1) });
    } else if (type === 0xd0) log('PRESSURE', ch, String(a));
    else if (type === 0xa0) log('AFTERTOUCH', ch, a + ' ' + b);
  }

  // ── clock and transport out ──
  let pumpTimer = 0, nextTick = 0, wasPlaying = false;
  const clockOut = () => (s().clock & 2) !== 0 && hasOut('clock');
  function pump() {
    const bpm = (app.tele && app.tele.bpm > 0 ? app.tele.bpm : app.state.tempo && app.state.tempo.bpm) || 120;
    const step = 2500 / bpm, t = now();
    if (!nextTick || nextTick < t - 200) nextTick = t;
    while (nextTick < t + 60) { out([0xf8], 'clock', nextTick); nextTick += step; }
  }
  function syncPump() {
    const need = clockOut();
    if (need && !pumpTimer) pumpTimer = setInterval(pump, 20);
    else if (!need && pumpTimer) { clearInterval(pumpTimer); pumpTimer = 0; nextTick = 0; }
  }
  app.teleHooks.push((tele) => {
    const tp = tele && tele.tape, playing = !!(tp && tp.playing);
    if (playing === wasPlaying) return;
    wasPlaying = playing;
    if (!clockOut()) return;
    out([playing ? (tp.sec > 0.05 ? 0xfb : 0xfa) : 0xfc], 'clock');
    if (playing) nextTick = 0;
  });

  // ── system things ──
  function applyBrightness() {
    const el = typeof document !== 'undefined' && document.getElementById('display');
    if (el) el.style.filter = s().brightness < 100 ? `brightness(${s().brightness / 100})` : '';
  }
  applyBrightness();

  let battery = null, batteryAsked = false;
  function wantBattery() {
    if (batteryAsked) return;
    batteryAsked = true;
    try { if (navigator.getBattery) navigator.getBattery().then((b) => { battery = b; }, () => {}); } catch (e) { /* not available */ }
  }

  // ── storage ──
  const disk = { usage: -1, quota: -1, tape: -1, samples: -1, state: -1, msg: '', msgUntil: 0, arm: 0 };
  const say = (msg, sec = 4) => { disk.msg = msg; disk.msgUntil = now() + sec * 1000; };
  // a failed save is said once, after whatever the failed action reports itself; the storage page keeps showing it
  health.onFail = (what, why) => setTimeout(() => app.flash(why === 'full' ? 'NOT SAVED: STORAGE FULL' : 'NOT SAVED: STORAGE OFF', 4), 0);
  const diskTrouble = () => {
    const db = health.db !== 'ok', why = db ? health.db : health.state;
    return why === 'ok' ? '' : `STORAGE ${why.toUpperCase()}: ${db ? 'RECORDINGS' : 'SOUNDS AND SETTINGS'} ARE NOT SAVED`;
  };
  function refreshDisk() {
    try { disk.state = JSON.stringify(app.state).length; } catch (e) { disk.state = -1; }
    try {
      if (navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then((e) => { disk.usage = e.usage; disk.quota = e.quota; }, () => {});
      if (navigator.storage && navigator.storage.persisted) navigator.storage.persisted().then((ok) => { health.kept = !!ok; }, () => {});
      storage.keys('tape').then((k) => { disk.tape = k.length; }, () => {});
      storage.keys('samples').then((k) => { disk.samples = k.length; }, () => {});
    } catch (e) { /* storage blocked */ }
  }
  function filesCall(names, fallback) {
    const f = app.files;
    for (const n of names) if (f && typeof f[n] === 'function') return f[n]();
    return fallback();
  }
  // backup files are those of the files feature (sounds, settings and user samples), also taken by drag and drop
  async function restore() {
    const file = await app.files.pickFile('.json,application/json');   // opens the picker right away, inside the key press
    if (file && !(await app.files.importState(file))) throw new Error('not a backup');
  }
  async function wipe() {
    for (const store of ['tape', 'samples', 'misc']) { try { await storage.delPrefix(store, ''); } catch (e) { /* keep going */ } }
    app.store.reset();
    location.reload();
  }
  function diskAction(what) {
    let p;
    try {
      if (what === 'backup') { say('SAVING A BACKUP'); p = app.files.exportState(); }
      else if (what === 'restore') { say('CHOOSE A BACKUP FILE'); p = restore(); }
      else {
        if (now() > disk.arm) { disk.arm = now() + 4000; say('PRESS RESET AGAIN TO ERASE EVERYTHING'); return; }
        disk.arm = 0; say('ERASING', 10);
        p = filesCall(['factoryReset', 'reset'], wipe);
      }
    } catch (e) { p = Promise.reject(e); }
    Promise.resolve(p).then(() => { if (what === 'backup') say('BACKUP SAVED'); refreshDisk(); }, () => say(what.toUpperCase() + ' FAILED'));
  }

  // ───────────── views ─────────────
  const views = {};
  const sys = { cat: 0, row: [0, 0, 0] };
  const list = { dev: 0, row: 0 };
  const ctrl = { held: new Map(), abs: [64, 64, 64, 64], last: '' };

  function releaseCtrl() {
    const ch = s().ctrl.channel - 1;
    for (const n of ctrl.held.values()) out([0x80 | ch, n, 0], 'notes');
    ctrl.held.clear();
  }

  function open(page = 'main') {
    const v = views[page] || views.main;
    if (app.overlay === views.ctrl && v !== views.ctrl) releaseCtrl();
    app.openOverlay(v);
    if (midi.status === 'idle') request();
    if (v === views.sys) wantBattery();
    if (v === views.disk) { disk.arm = 0; refreshDisk(); }
  }
  const back = (id, isDown) => { if (!/^t[1-4]$/.test(id)) return false; if (isDown && id === 't1') open('main'); return true; };
  const motionText = () => {
    const m = app.sensors;
    if (!m) return 'N/A';
    if (m.mode !== 'on') return m.mode.toUpperCase();
    return m.status === 'denied' ? 'DENIED' : m.status === 'none' ? 'NO SENSOR' : m.status === 'waiting' ? 'NO DATA' : 'ON';
  };

  // ── com: the device, its connections and the four pages ──
  views.main = {
    com: true, page: 'main',
    help: {
      title: 'COM',
      enc: ['TAP: CONNECT MIDI', '', '', 'TAP: MOTION SENSOR ON / OFF'],
      keys: ['SYSTEM SETTINGS', 'MIDI CONTROLLER', 'DEVICE LIST', 'STORAGE'],
      tips: ['SHIFT + COM CLOSES THIS SCREEN'],
    },
    draw(g) {
      const P = g.pal, dx = 54, dy = 46, dw = 144, c = (dw - 4) / 17;
      const h = drawDevice(g, dx, dy, dw), bx = dx + 2 + 9 * c, my = dy + h / 2, on = midi.status === 'on';
      const label = STATUS_LABEL[midi.status], lw = Math.max(46, g.textWidth(label, 7) + 12);
      g.rect(bx - lw / 2, 20, lw, 13, g.enc(0), { fill: true, r: 2 });
      g.text(label, bx, 26.5, { size: 7, color: '#000', align: 'center', w: 1.1 });
      g.poly([bx - 4.5, 36, bx + 4.5, 36, bx, 42.5], g.enc(0), { fill: true });
      // cable: one branch to the midi ports, one to the motion sensor
      const px = dx + dw;
      g.rect(px, my - 3, 9, 6, CAP, { fill: true, r: 0.8 });
      g.rect(px + 9, my - 1.5, 3.5, 3, P.slate, { fill: true });
      g.poly([px + 12.5, my, 221, my, 226, 66, 243, 66], P.light, { w: 1.2 });
      g.poly([221, my, 226, 85, 243, 85], P.light, { w: 1.2 });
      const ic = on ? P.white : P.slate;
      g.rect(243, 58, 32, 16, P.darker, { fill: true });
      g.rect(246.5, 61.5, 13, 9, ic, { fill: true });
      for (let k = 1; k < 4; k++) g.rect(246.5 + k * 3.25 - 0.9, 61.5, 1.8, 5.4, P.darker, { fill: true });
      g.rect(263, 61, 8.5, 10, ic, { r: 4.25, w: 1.4 });
      if (on) {
        let ins = 0, outs = 0;
        for (const d of midi.devices) { if (d.input) ins++; if (d.output) outs++; }
        g.text(ins + ' IN', 281, 62, { size: 5, color: P.slate });
        g.text(outs + ' OUT', 281, 70, { size: 5, color: P.slate });
      }
      const m = app.sensors, mOn = !!m && m.mode !== 'off';
      if (mOn) g.rect(243, 77, 13.5, 16, P.red, { fill: true }); else g.rect(243.5, 77.5, 12.5, 15, g.enc(3, 'encDim'));
      // a little device that leans with the sensor
      const a = 0.35 + (mOn && m.values ? clamp(m.values.ax, -1, 1) * 0.6 : 0), ca = Math.cos(a), sa = Math.sin(a), cx = 249.75, cy = 85;
      const pt = (x, y) => [cx + x * ca - y * sa, cy + x * sa + y * ca];
      g.poly([...pt(-2.2, -4.2), ...pt(2.2, -4.2), ...pt(2.2, 4.2), ...pt(-2.2, 4.2)], mOn ? P.white : g.enc(3, 'encDim'), { closed: true, w: 1.1 });
      g.text('MOTION', 262, 81, { size: 5, color: P.slate });
      g.text(motionText(), 262, 89, { size: 5, color: mOn ? P.red : P.slate });
      pill(g, 0, 'SYS', g.enc(0, 'encDim'), P.white);
      pill(g, 1, 'CTRL', g.enc(1), P.white);
      pill(g, 2, 'LIST', P.white, '#000');
      pill(g, 3, 'DISK', P.red, P.white);
    },
    encTap(i) {
      if (i === 0) request();
      else if (i === 3 && app.sensors) {
        const m = app.sensors;
        if (m.mode === 'off') { m.setMode('on'); m.request(); app.flash('MOTION ON', 0.7); } else { m.setMode('off'); app.flash('MOTION OFF', 0.7); }
      }
    },
    key(id, isDown) {
      const m = /^t([1-4])$/.exec(id);
      if (!m) return false;
      if (isDown) open(['sys', 'ctrl', 'list', 'disk'][+m[1] - 1]);
      return true;
    },
  };

  // ── system settings ──
  const option = (label, key, options, after) => ({
    label, text: (st) => options[st[key]],
    turn(st, d) { const v = clamp(st[key] + d, 0, options.length - 1); if (v !== st[key]) { st[key] = v; if (after) after(st); } },
  });
  const number = (label, key, lo, hi, step, after) => ({
    label, text: (st) => String(st[key]),
    turn(st, d) { const v = clamp(st[key] + d * step, lo, hi); if (v !== st[key]) { st[key] = v; if (after) after(st); } },
  });
  const ITEMS = [
    [
      option('VELOCITY', 'velocity', VELOCITY),
      number('FIXED VEL', 'fixedVel', 1, 127, 1),
      number('DETUNE CENTS:', 'detune', -50, 50, 1, (st) => app.send({ t: 'set', path: 'settings.detune', v: st.detune })),
      number('DETUNE NOTES:', 'transpose', -12, 12, 1),
    ],
    [
      number('BRIGHTNESS', 'brightness', 20, 100, 5, applyBrightness),
      { label: 'COUNT IN', text: () => (tapeState(app).countIn ? 'ON' : 'OFF'), turn: (st, d) => { if (tapeState(app).countIn !== d > 0) setTape(app, 'countIn', d > 0); } },
      {
        label: 'MOTION', text: motionText,
        turn(st, d) { const m = app.sensors; if (m) m.setMode(MOTION[clamp(MOTION.indexOf(m.mode) + d, 0, 2)]); },
        tap() { const m = app.sensors; if (m) { if (m.mode === 'off') m.setMode('on'); m.request(); } },
      },
    ],
    [
      {
        label: 'PORTS', tap: request, turn: () => { if (midi.status !== 'pending') request(); },
        text() {
          if (midi.status !== 'on') return STATUS_LABEL[midi.status];
          let ins = 0, outs = 0;
          for (const d of midi.devices) { if (d.input) ins++; if (d.output) outs++; }
          return `${ins} IN ${outs} OUT`;
        },
      },
      number('CHANNEL', 'midiChannel', 1, 16, 1),
      option('CLOCK', 'clock', DIRS, syncPump),
      option('NOTES', 'notes', DIRS),
      option('OTHER', 'other', DIRS),
    ],
  ];

  function drawClock(g) {
    const P = g.pal, d = new Date(), cx = 205, size = 10, gapW = 5;
    const parts = [String(d.getFullYear()), pad2(d.getMonth() + 1), pad2(d.getDate())];
    const dash = g.textWidth('-', size);
    let w = 2 * (dash + 2 * gapW);
    for (const p of parts) w += g.textWidth(p, size);
    let x = cx - w / 2;
    parts.forEach((p, i) => {
      g.text(p, x, 59, { size, color: g.enc(1) });
      x += g.textWidth(p, size);
      if (i < 2) { g.text('-', x + gapW, 59, { size, color: g.enc(0) }); x += dash + 2 * gapW; }
    });
    const time = pad2(d.getHours()) + ':' + pad2(d.getMinutes()), tw = g.textWidth(time, 9), bw = tw + 30;
    g.rect(cx - bw / 2, 76, bw, 21, P.white, { r: 5, w: 1.1 });
    const ix = cx - bw / 2 + 11, iy = 86.5, sec = (d.getSeconds() / 60) * Math.PI * 2;
    g.circle(ix, iy, 5.2, P.white, { w: 1.1 });
    g.line(ix, iy, ix, iy - 3.4, P.white, 1.1);
    g.line(ix, iy, ix + Math.sin(sec) * 3.6, iy - Math.cos(sec) * 3.6, P.white, 0.9);
    g.text(time, ix + 10, iy, { size: 9, color: P.white });
  }

  function drawBattery(g) {
    const blue = g.enc(0), rows = [];
    const hm = (sec) => Math.floor(sec / 3600) + ':' + pad2(Math.floor((sec % 3600) / 60));
    if (!battery) rows.push(['BATTERY', typeof navigator !== 'undefined' && navigator.getBattery ? '...' : 'N/A']);
    else {
      rows.push(['BATTERY', Math.round(battery.level * 100) + '%'], ['CHARGING', battery.charging ? 'YES' : 'NO']);
      if (!battery.charging && battery.dischargingTime > 0 && battery.dischargingTime < 1e7) rows.push(['TIME LEFT', hm(battery.dischargingTime)]);
      if (battery.charging && battery.chargingTime > 0 && battery.chargingTime < 1e7) rows.push(['FULL IN', hm(battery.chargingTime)]);
    }
    rows.forEach(([k, v], i) => {
      g.text(k, 109, ROW0 + i * ROW, { size: 7, color: blue });
      g.text(v, 234, ROW0 + i * ROW, { size: 7, color: blue });
    });
    if (battery) {
      // charge as a bar
      g.rect(109, 78, 150, 10, blue, { r: 2 });
      g.rect(111, 80, 146 * clamp(battery.level, 0, 1), 6, blue, { fill: true, r: 1 });
      g.rect(260, 81, 2.5, 4, blue, { fill: true });
    }
  }

  function drawMonitor(g) {
    const P = g.pal, mon = midi.monitor, t = now();
    g.text('INCOMING MIDI', 109, 12.5, { size: 5, color: P.slate });
    g.text('CH', 198, 12.5, { size: 5, color: P.slate });
    g.text('VAL', 218, 12.5, { size: 5, color: P.slate });
    LAMPS.forEach(([name, key], i) => {
      const y = 12.5 + i * 9.4, lit = t - midi.lamps[key] < 150;
      g.text(name, 300, y, { size: 5, color: lit ? P.white : P.purple, align: 'right' });
      g.circle(305.5, y, 1.7, lit ? P.red : P.purple, { fill: true });
    });
    for (let i = 0; i < mon.length; i++) {
      const y = 21.9 + i * 9.4, e = mon[i];
      g.line(105, y - 4.7, 262, y - 4.7, P.darker, 0.7);
      g.text(e.m, 109, y, { size: 5, color: P.white });
      g.text(e.ch, 198, y, { size: 5, color: P.white });
      g.text(e.v, 218, y, { size: 5, color: P.white });
    }
    if (!mon.length) {
      const hint = { idle: 'TAP ORANGE TO CONNECT MIDI', pending: 'WAITING FOR THE BROWSER', on: 'NO MESSAGES YET', denied: 'MIDI ACCESS IS BLOCKED', unsupported: 'NO WEB MIDI IN THIS BROWSER' }[midi.status];
      g.text(hint, 109, 26, { size: 5, color: P.slate });
    }
  }

  views.sys = {
    com: true, page: 'sys',
    help: {
      title: 'SYSTEM SETTINGS',
      enc: ['SETTING', 'PARAMETER', '', 'VALUE'],
      keys: ['BACK', '', '', ''],
      tips: ['KEYBOARD, SYSTEM, MIDI, CLOCK, BATTERY, MONITOR', 'DETUNE AND VELOCITY APPLY TO THE KEYS'],
    },
    draw(g) {
      const P = g.pal, st = s(), cat = sys.cat;
      for (let i = 0; i < 6; i++) {
        const y = ROW0 + i * ROW;
        if (i === cat) g.rect(10, y - 6.4, 86, 12.8, '#303940', { fill: true });
        g.text(CATS[i], 16, y, { size: 7, color: i === cat ? P.white : g.enc(0) });
      }
      g.line(99.5, 10, 99.5, 134, P.dark);
      if (cat === 3) drawClock(g);
      else if (cat === 4) drawBattery(g);
      else if (cat === 5) drawMonitor(g);
      else {
        const items = ITEMS[cat], sel = clamp(sys.row[cat], 0, items.length - 1);
        items.forEach((it, i) => {
          const y = ROW0 + i * ROW, on = i === sel;
          fit(g, it.label, 109, y, 7, 118, on ? P.white : g.enc(1));
          fit(g, it.text(st), 234, y, 7, 78, on ? P.red : '#781f12');
        });
      }
      pill(g, 0, 'BACK', g.enc(0, 'encDim'), P.white);
    },
    enc(i, t) {
      if (i === 0) { sys.cat = clamp(sys.cat + t, 0, 5); return; }
      if (sys.cat > 2) return;
      const items = ITEMS[sys.cat];
      if (i === 1) sys.row[sys.cat] = clamp(sys.row[sys.cat] + t, 0, items.length - 1);
      else if (i === 3) { items[sys.row[sys.cat]].turn(s(), t); app.store.touch(); }
    },
    encTap(i) {
      if (sys.cat === 5 && i === 3) { request(); return; }
      if (i !== 3 || sys.cat > 2) return;
      const it = ITEMS[sys.cat][sys.row[sys.cat]];
      if (it.tap) it.tap();
    },
    key: back,
  };

  // ── controller mode: keys and encoders go out as midi ──
  views.ctrl = {
    com: true, page: 'ctrl',
    help: {
      title: 'CONTROLLER',
      enc: ['SENDS CC 1', 'SENDS CC 2', 'SENDS CC 3', 'SENDS CC 4'],
      shift: ['MIDI CHANNEL 1-16', 'RELATIVE / ABSOLUTE', 'OCTAVE', ''],
      keys: ['BACK', '', '', ''],
      tips: ['THE KEYS PLAY NOTES ON THE MIDI OUTPUTS', 'ARROWS SHIFT THE OCTAVE'],
    },
    draw(g) {
      const P = g.pal, c = s().ctrl, sh = app.shift, v = sh ? 'encBright' : 'enc';
      const dx = 64, dy = 61, dw = 90, h = drawDevice(g, dx, dy, dw), my = dy + h / 2;
      drawPiano(g, 64, 104, 87, 19, ctrl.held);
      g.rect(dx + dw, my - 2.5, 7, 5, CAP, { fill: true, r: 0.6 });
      g.line(dx + dw + 7, my, 191, my, P.light, 1.2);
      g.rect(191, my - 2.5, 7, 5, CAP, { fill: true, r: 0.6 });
      drawLaptop(g, 198, 34, 52);
      g.text('CH ' + c.channel, 64, 16, { size: 6, color: g.enc(0, v) });
      g.text(c.relative ? 'RELATIVE' : 'ABSOLUTE', 64, 28, { size: 6, color: g.enc(1, v) });
      g.text('OCTAVE ' + signed(c.octave), 64, 40, { size: 6, color: g.enc(2, v) });
      if (sh) g.text('SHIFTED', 130, 16, { size: 5, color: P.slate });
      const ready = hasOut('notes');
      fit(g, ready ? ctrl.last || 'READY' : midi.status === 'on' ? 'NO MIDI OUTPUT' : STATUS_LABEL[midi.status], 224, 118, 5, 84, ready ? P.white : P.slate, 'center');
      pill(g, 0, 'BACK', g.enc(0, 'encDim'), P.white);
    },
    enc(i, t) {
      const c = s().ctrl, ch = c.channel - 1;
      if (app.shift) {
        if (i === 0) { releaseCtrl(); c.channel = clamp(c.channel + t, 1, 16); }
        else if (i === 1) c.relative = t < 0;
        else if (i === 2) { releaseCtrl(); c.octave = clamp(c.octave + t, -4, 4); }
        app.store.touch();
        return;
      }
      let v;
      if (c.relative) v = t > 0 ? Math.min(t, 63) : 128 + Math.max(t, -64);
      else v = ctrl.abs[i] = clamp(ctrl.abs[i] + t, 0, 127);
      out([0xb0 | ch, 1 + i, v], 'other');
      ctrl.last = `CC ${1 + i}  ${v}`;
    },
    encTap(i) {
      const ch = s().ctrl.channel - 1;
      out([0xb0 | ch, 64 + i, 127], 'other'); out([0xb0 | ch, 64 + i, 0], 'other');
      ctrl.last = `CC ${64 + i}  127`;
    },
    note(index, isDown) {
      const c = s().ctrl, ch = c.channel - 1;
      if (isDown) {
        const n = clamp(BASE_NOTE + index + 12 * c.octave, 0, 127), v = velByte(curve(lastVel));
        ctrl.held.set(index, n);
        out([0x90 | ch, n, v], 'notes');
        ctrl.last = `NOTE ${n}  ${v}`;
      } else {
        const n = ctrl.held.get(index);
        if (n !== undefined) { ctrl.held.delete(index); out([0x80 | ch, n, 0], 'notes'); }
      }
      return true;
    },
    key(id, isDown) {
      if (id === 'left' || id === 'right') {
        if (isDown) { const c = s().ctrl; releaseCtrl(); c.octave = clamp(c.octave + (id === 'left' ? -1 : 1), -4, 4); app.store.touch(); }
        return true;
      }
      return back(id, isDown);
    },
  };

  // ── device list ──
  views.list = {
    com: true, page: 'list',
    help: {
      title: 'MIDI DEVICES',
      enc: ['DEVICE', 'PARAMETER', '', 'VALUE'],
      keys: ['BACK', '', '', ''],
      tips: ['CLOCK, NOTES AND OTHER MESSAGES PER DEVICE', 'TAP BLUE TO ASK THE BROWSER FOR MIDI'],
    },
    draw(g) {
      const P = g.pal, devs = midi.devices;
      g.rect(13, 11, 109, 16, g.enc(0, 'encDim'), { fill: true, r: 2 });
      g.text('DEVICES', 20, 19, { size: 8, color: P.white });
      const sel = clamp(list.dev, 0, Math.max(0, devs.length - 1)), first = clamp(sel - 5, 0, Math.max(0, devs.length - 6));
      for (let r = 0; r < 6 && first + r < devs.length; r++) {
        const i = first + r, y = 41.6 + r * ROW;
        if (i === sel) g.rect(15, y - 6.5, 105, 13, '#1f262c', { fill: true });
        g.text(clip(g, devs[i].name, 7, 96), 20, y, { size: 7, color: g.enc(0) });
      }
      g.line(124.5, 35, 124.5, 134, g.enc(0));
      const d = devs[sel];
      if (!d) {
        const lines = {
          idle: ['NOT CONNECTED', 'TAP BLUE TO ASK THE BROWSER', 'FOR THE MIDI DEVICES'],
          pending: ['WAITING', 'ALLOW MIDI IN THE BROWSER'],
          on: ['NO DEVICES', 'PLUG IN A USB OR BLUETOOTH', 'MIDI DEVICE'],
          denied: ['BLOCKED', 'MIDI IS SWITCHED OFF FOR THIS', 'PAGE IN THE BROWSER SETTINGS'],
          unsupported: ['NO WEB MIDI', 'THIS BROWSER CANNOT REACH', 'MIDI DEVICES'],
        }[midi.status];
        g.text(lines[0], 134, 19, { size: 10, color: P.white });
        for (let i = 1; i < lines.length; i++) g.text(lines[i], 134, 30 + i * 11, { size: 5.5, color: P.slate });
      } else {
        fit(g, d.name, 134, 19, 10, 108, P.white);
        g.text('STATUS', 134, 41.6, { size: 5, color: P.slate });
        g.rect(131, 48, 66, 13, g.enc(0), { fill: true, r: 3 });
        g.text('CONNECTED', 164, 54.5, { size: 6, color: '#000', align: 'center', w: 1 });
        g.text(d.input && d.output ? 'IN + OUT' : d.input ? 'IN' : 'OUT', 203, 54.5, { size: 5, color: P.slate });
        drawPort(g, 250, 13, d);
        const c = devCfg(d.name);
        KINDS.forEach((k, i) => {
          const y = 84.8 + i * ROW, on = i === list.row;
          if (on) g.rect(128, y - 6.5, 176, 13, '#231e1e', { fill: true });
          g.text(k.toUpperCase(), 134, y, { size: 7, color: on ? P.white : g.enc(1) });
          g.text(DIRS[c[k]], 250, y, { size: 7, color: on ? P.white : '#e42e26' });
        });
        g.line(307.5, 77, 307.5, 134, g.enc(1));
      }
      pill(g, 0, 'BACK', g.enc(0, 'encDim'), P.white);
    },
    enc(i, t) {
      const devs = midi.devices;
      if (i === 0) list.dev = clamp(clamp(list.dev, 0, Math.max(0, devs.length - 1)) + t, 0, Math.max(0, devs.length - 1));
      else if (i === 1) list.row = clamp(list.row + t, 0, 2);
      else if (i === 3) {
        const d = devs[clamp(list.dev, 0, devs.length - 1)];
        if (!d) return;
        const all = s().devices, c = all[d.name] || (all[d.name] = { ...ALL }), k = KINDS[list.row];
        c[k] = clamp(int(c[k], 0, 3, 3) + t, 0, 3);
        app.store.touch(); syncPump();
      }
    },
    encTap(i) { if (i === 0) request(); },
    key: back,
  };

  // ── storage ──
  views.disk = {
    com: true, page: 'disk',
    help: {
      title: 'STORAGE',
      enc: ['', '', '', ''],
      keys: ['BACK', 'SAVE A BACKUP FILE', 'LOAD A BACKUP FILE', 'FACTORY RESET (PRESS TWICE)'],
      tips: ['A BACKUP FILE HOLDS SOUNDS AND SAMPLES', 'TAPE AUDIO STAYS IN THIS BROWSER ONLY'],
    },
    draw(g) {
      const P = g.pal, t = now();
      g.rect(13, 11, 109, 16, g.enc(0, 'encDim'), { fill: true, r: 2 });
      g.text('STORAGE', 20, 19, { size: 8, color: P.white });
      // PROTECTED: the browser has promised not to clear the data when space runs short
      const rows = [['TAPE', disk.tape < 0 ? '-' : String(disk.tape)], ['SAMPLES', disk.samples < 0 ? '-' : String(disk.samples)], ['SOUNDS', fmtBytes(disk.state)], ['PROTECTED', health.kept === null ? '-' : health.kept ? 'YES' : 'NO']];
      rows.forEach(([k, v], i) => {
        const y = 41.6 + i * ROW;
        g.text(k, 20, y, { size: 7, color: g.enc(0) });
        g.text(v, 116, y, { size: 7, color: P.white, align: 'right' });
      });
      g.line(124.5, 35, 124.5, 134, g.enc(0));
      // the device, its cable and the computer the files go to
      const h = drawDevice(g, 134, 16, 84), my = 16 + h / 2;
      g.rect(218, my - 2.5, 7, 5, CAP, { fill: true, r: 0.6 });
      g.line(225, my, 253, my, P.light, 1.2);
      g.rect(253, my - 2.5, 7, 5, CAP, { fill: true, r: 0.6 });
      drawLaptop(g, 260, 8, 44);
      // space used in this browser
      const known = disk.usage >= 0 && disk.quota > 0, frac = known ? clamp(disk.usage / disk.quota, 0, 1) : 0;
      g.text('USED', 134, 82, { size: 5, color: P.slate });
      g.text(known ? fmtBytes(disk.usage) : '-', 134, 92, { size: 8, color: P.white });
      g.text('FREE', 304, 82, { size: 5, color: P.slate, align: 'right' });
      g.text(known ? fmtBytes(disk.quota - disk.usage) : '-', 304, 92, { size: 8, color: g.enc(1), align: 'right' });
      g.rect(134, 101, 170, 7, P.dark, { r: 2 });
      if (known) g.rect(135.5, 102.5, Math.max(1.5, 167 * frac), 4, frac > 0.9 ? P.red : g.enc(1), { fill: true, r: 1 });
      if (t < disk.msgUntil) fit(g, disk.msg, 134, 122, 5.5, 172, t < disk.arm ? P.red : P.white);
      else if (diskTrouble()) fit(g, diskTrouble(), 134, 122, 5.5, 172, P.red);
      const armed = t < disk.arm;
      pill(g, 0, 'BACK', g.enc(0, 'encDim'), P.white);
      pill(g, 1, 'BACKUP', g.enc(1), P.white);
      pill(g, 2, 'RESTORE', P.white, '#000');
      if (!armed || Math.floor(t / 250) % 2) pill(g, 3, armed ? 'SURE?' : 'RESET', P.red, P.white);
    },
    key(id, isDown) {
      if (!/^t[1-4]$/.test(id)) return false;
      if (!isDown) return true;
      if (id === 't1') open('main');
      else diskAction(id === 't2' ? 'backup' : id === 't3' ? 'restore' : 'reset');
      return true;
    },
  };

  // ───────────── keys, lights, start ─────────────
  let comDown = false;
  app.keyHooks.unshift((id, isDown) => {
    if (id !== 'com') return false;
    if (!isDown) { const mine = comDown; comDown = false; return mine; }
    if (!app.shift) return false;
    comDown = true;
    const cur = app.overlay && app.overlay.com ? app.overlay : null;
    if (!cur) open('main');
    else if (cur === views.main) app.closeOverlay();
    else open('main');
    return true;
  });

  let lit = false;
  app.drawHooks.push(() => {
    const on = !!(app.overlay && app.overlay.com);
    if (on !== lit) { lit = on; app.lights.setLit('com', 'lit', on); }
    if (ctrl.held.size && app.overlay !== views.ctrl) releaseCtrl();
  });

  app.midi = {
    get status() { return midi.status; },
    get devices() { return midi.devices; },
    get sent() { return midi.sent; },
    get monitor() { return midi.monitor; },
    get sustain() { return sustain; },
    request, handle, out,
  };
  app.openCom = open;

  // connect without asking when the browser already allows it
  try {
    if (midi.status === 'idle' && navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'midi' }).then((p) => { if (p && p.state === 'granted') request(); }, () => {});
    }
  } catch (e) { /* the permission is not known to this browser */ }
}
