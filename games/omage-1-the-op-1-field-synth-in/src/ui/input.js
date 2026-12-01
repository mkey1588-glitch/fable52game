// Turns pointer, touch, wheel and computer-keyboard input on the faceplate into hardware events.
//
//   attachInput(faceplate, handlers) -> { setLit(id, cls, on), setNote(index, on), setVolume(v) }
//   handlers = {
//     key(id, down)          function key pressed / released (ids: shared/constants KEYS)
//     note(index, down, vel) musical key 0..23
//     enc(i, ticks)          encoder i turned by a signed number of detents
//     encTap(i)              encoder i pressed and released without turning
//     encHold(i, down)       optional: encoder i is held (cap grabbed, or one of its computer keys down) / let go
//     encText(i)             optional: what encoder i is set to now, as words for a screen reader
//     volume(delta)          volume knob moved, delta in -1..1 units; may return the new level 0..1
//     getVolume()            optional: the level to show on the knob at start
//     gesture()              user interaction that may unlock audio (called on every press and release, cheap to repeat)
//   }
// Every finger is tracked on its own, so chords, slides across the keys and turning an encoder while
// holding keys all work together. Visual pressed state is handled here (class "down"); lights set by the
// app use the classes "lit" / "latched" (function keys) and "on" (sounding musical keys).
// A control that has the keyboard focus (Tab, or a screen reader) is pressed with Enter or Space; the arrow
// keys move the focus among the keys, and turn a focused encoder or the volume.

const SELECTOR = '[data-note],[data-key],[data-enc],[data-volume]';
const VELOCITY = 0.8;
const TAP_MS = 450;          // longest press that still counts as an encoder tap
const SLOP_PX = 5;           // travel before a press becomes a turn
const PX_PER_TICK = 8;       // slow drag distance for one detent
const DEG_PER_TICK = 15;     // how far the cap turns per detent
const VOLUME_PX = 180;       // drag distance for the full volume range

/** Computer keyboard map (event.code). Notes: Z row is the lower octave, Q row the upper one. */
export const NOTE_CODES = ['KeyZ', 'KeyS', 'KeyX', 'KeyD', 'KeyC', 'KeyF', 'KeyV', 'KeyB', 'KeyH', 'KeyN', 'KeyJ', 'KeyM',
  'KeyQ', 'Digit2', 'KeyW', 'Digit3', 'KeyE', 'Digit4', 'KeyR', 'KeyT', 'Digit6', 'KeyY', 'Digit7', 'KeyU'];
export const KEY_CODES = {
  F1: 'synth', F2: 'drum', F3: 'tape', F4: 'mixer', F5: 't1', F6: 't2', F7: 't3', F8: 't4',
  ShiftLeft: 'shift', ShiftRight: 'shift', Space: 'play', Enter: 'stop', NumpadEnter: 'stop', Backspace: 'rec',
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'lift', ArrowDown: 'drop', Backslash: 'split',
  KeyI: 'help', KeyO: 'tempo', KeyP: 'seq', BracketLeft: 'mic', BracketRight: 'com',
};
/** Encoders on letter pairs: [encoder, direction]. */
export const ENC_CODES = { KeyA: [0, -1], KeyG: [0, 1], KeyK: [1, -1], KeyL: [1, 1], Semicolon: [2, -1], Quote: [2, 1], Comma: [3, -1], Period: [3, 1] };

/** The map above as rows for a cheat sheet: [[groups of key caps], description]. */
export const CHEAT_SHEET = [
  [[['Z', 'S', 'X', 'D', 'C', 'F', 'V'], ['B', 'H', 'N', 'J', 'M']], 'keys, lower octave (F to E)'],
  [[['Q', '2', 'W', '3', 'E', '4', 'R'], ['T', '6', 'Y', '7', 'U']], 'keys, upper octave'],
  [[['F1'], ['F2'], ['F3'], ['F4']], 'synth, drum, tape, mixer'],
  [[['F5'], ['F6'], ['F7'], ['F8']], 'track keys 1 to 4'],
  [[['Alt', '1 … 8']], 'sound keys 1 to 8 (also the number pad)'],
  [[['Shift', '1 … 8']], 'shift + sound key'],
  [[['Shift']], 'shift (tap to latch)'],
  [[['Space'], ['Enter'], ['⌫']], 'play, stop, record'],
  [[['←', '→'], ['↑', '↓'], ['\\']], 'arrows, lift and drop, scissors'],
  [[['I'], ['O'], ['P'], ['['], [']']], 'help, tempo, sequencer, input, com'],
  [[['A', 'G'], ['K', 'L'], [';', '\''], [',', '.']], 'encoders blue, ochre, gray, orange: down and up'],
  [[['/']], 'this panel'],
];

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const editable = (t) => !!(t && t.closest && t.closest('input,textarea,select,[contenteditable=""],[contenteditable="true"]'));

export function attachInput(fp, h) {
  const root = fp.root;
  const toLocal = fp.toLocal || ((dx, dy) => [dx, dy]);

  const noteEls = [], keyEls = {}, encEls = [];
  root.querySelectorAll('[data-note]').forEach((e) => { noteEls[+e.dataset.note] = e; });
  root.querySelectorAll('[data-key]').forEach((e) => { keyEls[e.dataset.key] = e; });
  root.querySelectorAll('[data-enc]').forEach((e) => { encEls[+e.dataset.enc] = e; });
  const volEl = root.querySelector('[data-volume]');

  // audio may only start from certain events (a release on touch screens) and can be taken away at any
  // time (a call, an alarm, a change of output), so every press and release offers to start it
  const wake = () => { if (h.gesture) h.gesture(); };

  // presses are counted, so two fingers (or a finger and the computer keyboard) can share a key
  const noteCount = new Map(), keyCount = new Map();
  function noteOn(i) {
    const n = noteCount.get(i) || 0; noteCount.set(i, n + 1);
    if (n === 0) { if (noteEls[i]) noteEls[i].classList.add('down'); h.note(i, true, VELOCITY); }
  }
  function noteOff(i) {
    const n = noteCount.get(i) || 0; if (n === 0) return;
    noteCount.set(i, n - 1);
    if (n === 1) { if (noteEls[i]) noteEls[i].classList.remove('down'); h.note(i, false, 0); }
  }
  function keyOn(id) {
    const n = keyCount.get(id) || 0; keyCount.set(id, n + 1);
    if (n === 0) { if (keyEls[id]) keyEls[id].classList.add('down'); h.key(id, true); }
  }
  function keyOff(id) {
    const n = keyCount.get(id) || 0; if (n === 0) return;
    keyCount.set(id, n - 1);
    if (n === 1) { if (keyEls[id]) keyEls[id].classList.remove('down'); h.key(id, false); }
  }

  // encoders and volume
  const angle = [0, 0, 0, 0];
  const detent = [0, 0, 0, 0];
  function spin(i, ticks) {
    angle[i] += ticks * DEG_PER_TICK; detent[i] += ticks;
    if (encEls[i]) encEls[i].style.setProperty('--a', `${angle[i].toFixed(1)}deg`);
  }
  // an encoder has no end stops: its position counts detents, its value is what the screen says
  function describeEnc(i) {
    const e = encEls[i]; if (!e) return;
    e.setAttribute('aria-valuenow', String(detent[i]));
    e.setAttribute('aria-valuetext', (h.encText && h.encText(i)) || `position ${detent[i]}`);
  }
  function turnEnc(i, ticks) { if (ticks) { spin(i, ticks); h.enc(i, ticks); describeEnc(i); } }
  function holdEnc(i, down) { if (h.encHold) h.encHold(i, down); }
  let vol = h.getVolume ? clamp(+h.getVolume() || 0, 0, 1) : 0.8;
  function showVolume() {
    if (!volEl) return;
    volEl.style.setProperty('--a', `${((vol - 0.5) * 270).toFixed(1)}deg`);
    volEl.setAttribute('aria-valuenow', String(Math.round(vol * 100)));
    volEl.setAttribute('aria-valuetext', `${Math.round(vol * 100)} percent`);
  }
  function turnVolume(delta) {
    const r = h.volume ? h.volume(delta) : undefined;
    vol = typeof r === 'number' ? r : clamp(vol + delta, 0, 1);
    showVolume();
  }
  showVolume();
  for (let i = 0; i < 4; i++) describeEnc(i);

  // ───────────── pointers ─────────────
  const pointers = new Map(); // pointerId -> state
  let pressT = -1e9;          // when a pointer last pressed a control

  function onDown(ev) {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    const t = ev.target && ev.target.closest ? ev.target.closest(SELECTOR) : null;
    if (!t || !root.contains(t)) return;
    ev.preventDefault();
    wake();
    pressT = ev.timeStamp;
    const f = document.activeElement;
    if (f && f !== document.body && root.contains(f)) f.blur();   // the pointer takes over from the keyboard focus
    if (pointers.has(ev.pointerId)) release(ev.pointerId, false);
    try { root.setPointerCapture(ev.pointerId); } catch (e) { /* pointer already gone */ }
    const st = { el: t, x: ev.clientX, y: ev.clientY, tx: 0, ty: 0, axis: 0, acc: 0, v: 0, t: ev.timeStamp, t0: ev.timeStamp, moved: false };
    if (t.dataset.note !== undefined) { st.kind = 'note'; st.note = +t.dataset.note; noteOn(st.note); }
    else if (t.dataset.key !== undefined) { st.kind = 'key'; st.key = t.dataset.key; keyOn(st.key); }
    else if (t.dataset.enc !== undefined) { st.kind = 'enc'; st.enc = +t.dataset.enc; t.classList.add('down'); holdEnc(st.enc, true); }
    else { st.kind = 'vol'; t.classList.add('down'); }
    pointers.set(ev.pointerId, st);
  }

  // slide across the keyboard: the finger plays whatever musical key it is over
  function glide(st, x, y) {
    const e = document.elementFromPoint(x, y);
    const t = e && e.closest ? e.closest('[data-note]') : null;
    if (!t || !root.contains(t)) return;
    const n = +t.dataset.note;
    if (n === st.note) return;
    noteOff(st.note); st.note = n; st.el = t; noteOn(n);
  }

  // drag along either axis: up or right is clockwise; fast moves count for more
  function turn(st, ev) {
    const [dx, dy] = toLocal(ev.clientX - st.x, ev.clientY - st.y);
    const dt = Math.max(1, ev.timeStamp - st.t);
    st.x = ev.clientX; st.y = ev.clientY; st.t = ev.timeStamp;
    st.tx += dx; st.ty += dy;
    let d;
    if (st.axis) d = st.axis === 1 ? dx : -dy;
    else {
      if (Math.hypot(st.tx, st.ty) < SLOP_PX) return;
      st.axis = Math.abs(st.tx) > Math.abs(st.ty) ? 1 : 2;
      st.moved = true;
      // the travel so far counts, less the slop (a quick flick arrives as one big step)
      d = st.axis === 1 ? st.tx : -st.ty;
      d -= Math.sign(d) * SLOP_PX;
    }
    if (!d) return;
    if (st.kind === 'vol') { turnVolume(d / VOLUME_PX); return; }
    st.v += (Math.hypot(dx, dy) / dt - st.v) * 0.5;             // px per ms, smoothed
    const gain = 1 + clamp(st.v - 0.5, 0, 1.5);
    st.acc += d * gain;
    const ticks = Math.trunc(st.acc / PX_PER_TICK);
    if (ticks) { st.acc -= ticks * PX_PER_TICK; turnEnc(st.enc, ticks); }
  }

  function onMove(ev) {
    const st = pointers.get(ev.pointerId);
    if (!st) return;
    if (st.kind === 'note') {
      const list = ev.getCoalescedEvents ? ev.getCoalescedEvents() : null;
      if (list && list.length > 1) for (const e of list) glide(st, e.clientX, e.clientY);
      else glide(st, ev.clientX, ev.clientY);
    } else if (st.kind === 'enc' || st.kind === 'vol') turn(st, ev);
  }

  function release(id, tap, time) {
    const st = pointers.get(id);
    if (!st) return;
    pointers.delete(id);
    if (st.kind === 'note') noteOff(st.note);
    else if (st.kind === 'key') keyOff(st.key);
    else {
      st.el.classList.remove('down');
      if (st.kind === 'enc' && tap && !st.moved && time - st.t0 < TAP_MS) h.encTap(st.enc);
      if (st.kind === 'enc') holdEnc(st.enc, false);
    }
  }
  const onUp = (ev) => { if (pointers.has(ev.pointerId)) { wake(); pressT = ev.timeStamp; release(ev.pointerId, true, ev.timeStamp); } };
  const onCancel = (ev) => release(ev.pointerId, false);

  root.addEventListener('pointerdown', onDown);
  root.addEventListener('pointermove', onMove);
  root.addEventListener('pointerup', onUp);
  root.addEventListener('pointercancel', onCancel);
  root.addEventListener('lostpointercapture', onCancel);
  root.addEventListener('touchend', wake, { passive: true });

  // a click that no pointer made comes from a screen reader or a switch: one short press
  root.addEventListener('click', (ev) => {
    const t = ev.target && ev.target.closest ? ev.target.closest(SELECTOR) : null;
    if (!t || !root.contains(t) || ev.timeStamp - pressT < 700) return;
    wake();
    if (t.dataset.note !== undefined) { const n = +t.dataset.note; noteOn(n); setTimeout(() => noteOff(n), 250); }
    else if (t.dataset.key !== undefined) { const id = t.dataset.key; keyOn(id); setTimeout(() => keyOff(id), 120); }
    else if (t.dataset.enc !== undefined) h.encTap(+t.dataset.enc);
  });

  // ───────────── keyboard focus ─────────────
  const keyList = Object.values(keyEls);
  function moveFocus(from, to) { if (!to || to === from) return; from.tabIndex = -1; to.tabIndex = 0; to.focus(); }
  /** The nearest function key in a direction of the instrument's own frame. */
  function keyBeside(e, dx, dy) {
    let best = null, bestD = Infinity;
    for (const o of keyList) {
      const x = o.offsetLeft - e.offsetLeft, y = o.offsetTop - e.offsetTop, along = x * dx + y * dy;
      if (o === e || along <= 0) continue;
      const d = along + 3 * (Math.abs(x * dy) + Math.abs(y * dx));
      if (d < bestD) { bestD = d; best = o; }
    }
    return best;
  }
  /** Arrow and paging keys on the focused control `t`: true when the key was used. */
  function focusKey(t, code) {
    const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[code];
    const step = dir ? dir[0] - dir[1] : code === 'PageUp' ? 5 : code === 'PageDown' ? -5 : 0;   // up and right: more
    if (t.dataset.enc !== undefined) { if (step) turnEnc(+t.dataset.enc, step); return !!step; }
    if (t.dataset.volume !== undefined) { if (step) turnVolume(step * 0.02); return !!step; }
    const ends = code === 'Home' ? -1 : code === 'End' ? 1 : 0;
    if (!dir && !ends) return false;
    if (t.dataset.note !== undefined) moveFocus(t, noteEls[ends ? (ends < 0 ? 0 : noteEls.length - 1) : clamp(+t.dataset.note + step, 0, noteEls.length - 1)]);
    else if (dir) moveFocus(t, keyBeside(t, dir[0], dir[1]));
    else moveFocus(t, keyList[ends < 0 ? 0 : keyList.length - 1]);
    return true;
  }
  root.addEventListener('focusin', (ev) => { const t = ev.target; if (t.dataset && t.dataset.enc !== undefined) describeEnc(+t.dataset.enc); });

  // ───────────── wheel ─────────────
  let wheelAcc = 0, wheelT = 0, wheelEl = null;
  root.addEventListener('wheel', (ev) => {
    const t = ev.target.closest ? ev.target.closest('[data-enc],[data-volume]') : null;
    if (!t || ev.ctrlKey) return;
    ev.preventDefault();
    let d = Math.abs(ev.deltaY) >= Math.abs(ev.deltaX) ? ev.deltaY : ev.deltaX;
    if (ev.deltaMode === 1) d *= 32; else if (ev.deltaMode === 2) d *= 240;
    if (!d) return;
    const dt = ev.timeStamp - wheelT; wheelT = ev.timeStamp;
    if (t !== wheelEl || dt > 400) { wheelAcc = 0; wheelEl = t; }
    let ticks;
    if (Math.abs(d) >= 40) ticks = -Math.sign(d) * (dt < 18 ? 3 : dt < 45 ? 2 : 1);   // a wheel notch; quick spins count for more
    else { wheelAcc -= d; ticks = Math.trunc(wheelAcc / 24); wheelAcc -= ticks * 24; } // fine scrolling adds up
    if (!ticks) return;
    if (t.dataset.enc !== undefined) turnEnc(+t.dataset.enc, ticks); else turnVolume(ticks * 0.03);
  }, { passive: false });

  // ───────────── page guards: no scrolling, zooming, selection or menus while playing ─────────────
  const block = (ev) => { if (!editable(ev.target)) ev.preventDefault(); };
  root.addEventListener('touchstart', block, { passive: false });
  document.addEventListener('touchmove', (ev) => { if (!(ev.target.closest && ev.target.closest('.sheet-body'))) ev.preventDefault(); }, { passive: false });
  for (const type of ['contextmenu', 'selectstart', 'dragstart', 'gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(type, block, { passive: false });

  // ───────────── computer keyboard ─────────────
  const held = new Map();   // code -> action that is down
  let repeats = 0;
  let shiftAside = false;   // shift was held for a key that is not part of the instrument
  function actionFor(ev) {
    const code = ev.code;
    // Enter and Space press the control that has the focus
    const t = (code === 'Enter' || code === 'Space') && ev.target.closest ? ev.target.closest(SELECTOR) : null;
    if (t && root.contains(t)) return t.dataset.key !== undefined ? { key: t.dataset.key } : t.dataset.note !== undefined ? { note: +t.dataset.note } : t.dataset.enc !== undefined ? { tap: +t.dataset.enc } : null;
    if (ENC_CODES[code]) return { enc: ENC_CODES[code] };
    if (KEY_CODES[code]) return { key: KEY_CODES[code] };
    const pad = /^Numpad([1-8])$/.exec(code);
    if (pad) return { key: 's' + pad[1] };
    const ni = NOTE_CODES.indexOf(code);
    const digit = /^Digit([1-8])$/.exec(code);
    if (digit && (ev.altKey || ev.shiftKey || ni < 0)) return { key: 's' + digit[1] };
    return ni >= 0 ? { note: ni } : null;
  }
  const lift = (a) => {
    if (a.enc) { holdEnc(a.enc[0], false); return; }
    if (a.note !== undefined) { noteOff(a.note); return; }
    keyOff(a.key);
    // a bare shift tap latches shift on the instrument: tap once more when it was meant for the computer
    if (a.key === 'shift' && shiftAside) { shiftAside = false; keyOn('shift'); keyOff('shift'); }
  };
  function liftAll() { for (const a of held.values()) lift(a); held.clear(); repeats = 0; }

  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Meta' || ev.key === 'OS') { liftAll(); return; }   // key-up events are lost while it is held
    const altDigit = ev.altKey && /^Digit[1-8]$/.test(ev.code);        // alt + digit: a sound key without the instrument's shift
    if (ev.metaKey || ev.ctrlKey || (ev.altKey && !altDigit) || editable(ev.target)) return;
    if ((ev.code === 'Space' || ev.code === 'Enter') && ev.target.closest && ev.target.closest('button,a,summary')) return;
    if (ev.target.closest && ev.target.closest('.sheet') && /^(Arrow|Page|Home|End|Space)/.test(ev.code)) return;   // these scroll the open panel
    const focused = ev.target.closest ? ev.target.closest(SELECTOR) : null;
    if (focused && root.contains(focused) && focusKey(focused, ev.code)) { ev.preventDefault(); return; }
    const a = actionFor(ev);
    if (!a) { if (ev.shiftKey && ev.key !== 'Shift') shiftAside = true; return; }
    ev.preventDefault();
    wake();
    if (a.tap !== undefined) { if (!ev.repeat) h.encTap(a.tap); return; }
    if (a.key === 'shift' && !ev.repeat) shiftAside = false;
    if (a.enc) {
      if (!held.has(ev.code)) { held.set(ev.code, a); holdEnc(a.enc[0], true); }
      repeats = ev.repeat ? repeats + 1 : 0; turnEnc(a.enc[0], a.enc[1] * (1 + Math.min(3, repeats >> 3))); return;
    }
    if (ev.repeat || held.has(ev.code)) return;
    held.set(ev.code, a);
    if (a.key) keyOn(a.key); else noteOn(a.note);
  });
  window.addEventListener('keyup', (ev) => {
    const a = held.get(ev.code);
    if (!a) return;
    held.delete(ev.code);
    lift(a);
    ev.preventDefault();
  });
  window.addEventListener('blur', liftAll);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { liftAll(); for (const id of [...pointers.keys()]) release(id, false); } });

  return {
    /** Light / unlight a function key ('lit': glowing, 'latched': held down, e.g. tapped shift). */
    setLit(id, cls, on) {
      const e = keyEls[id]; if (!e) return;
      e.classList.toggle(cls, !!on);
      const pressed = String(e.classList.contains('lit') || e.classList.contains('latched'));
      if (e.getAttribute('aria-pressed') !== pressed) e.setAttribute('aria-pressed', pressed);
    },
    /** Show sounding notes that were not pressed by the user (sequencers). */
    setNote(i, on) { const e = noteEls[i]; if (e) e.classList.toggle('on', !!on); },
    /** Show the volume knob at a level 0..1. */
    setVolume(v) { vol = clamp(+v || 0, 0, 1); showVolume(); },
  };
}
