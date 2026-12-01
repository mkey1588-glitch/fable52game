/* =====================================================================
   THE TALLOW DEEP V3 — CORE MODULE (Layer 0, Node-safe)
   Math, seeded RNG, M4, storage, settings, input (clean pointerlockerror
   drag-look without accidental fire, full resetAll for visibilitychange),
   touch controls, DOM helpers.
   ===================================================================== */

export const VERSION = '3.0.0';
export const SAVE_PREFIX = 'tallowdeep.v2.';
export const CELL = 2.5;
export const FINAL_FLOOR = 10;
export const TAU = Math.PI * 2;
export const FIXED_DT = 1 / 60;

/* ---------------------------------------------------------------------
   Small math helpers
--------------------------------------------------------------------- */
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => clamp((v - a) / (b - a), 0, 1);
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const damp = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt));
export const sign = v => v < 0 ? -1 : 1;
export function angDiff(a, b) { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }
export function dist2(ax, az, bx, bz) { const dx = ax - bx, dz = az - bz; return Math.sqrt(dx * dx + dz * dz); }
export function v3(x = 0, y = 0, z = 0) { return { x, y, z }; }
export function fmt(n) { return Math.round(n).toString(); }
export function roman(n) {
  const m = [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let s = ''; let v = Math.max(0, Math.floor(n));
  for (const [num, r] of m) while (v >= num) { s += r; v -= num; }
  return s || '0';
}
export function escapeHTML(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
export function ordinal(n) { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
export function fmtTime(s) {
  s = Math.max(0, Math.floor(s || 0));
  const m = Math.floor(s / 60), hr = Math.floor(m / 60);
  return hr ? `${hr}:${String(m % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : `${m}:${String(s % 60).padStart(2, '0')}`;
}

/* ---------------------------------------------------------------------
   Seeded RNG
--------------------------------------------------------------------- */
export function hashStr(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export class RNG {
  constructor(seed) { this.s = (seed >>> 0) || 1; }
  next() {
    let t = (this.s = (this.s + 0x6D2B79F5) | 0);
    t = Math.imul(t ^ (t >>> 15), 1 | t);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(a, b) { return a + (b - a) * this.next(); }
  int(a, b) { return a + Math.floor(this.next() * (b - a + 1)); }
  pick(arr) { return arr[Math.floor(this.next() * arr.length)]; }
  chance(p) { return this.next() < p; }
  shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  weighted(list, wf) {
    let tot = 0;
    for (const it of list) tot += Math.max(0, wf(it));
    let r = this.next() * tot;
    for (const it of list) { r -= Math.max(0, wf(it)); if (r <= 0) return it; }
    return list[list.length - 1];
  }
  fork(salt) { return new RNG(Math.imul((this.s ^ hashStr(String(salt))) >>> 0, 2654435761) >>> 0); }
}

export const FX = new RNG((Date.now() ^ 0x5bd1e995) >>> 0);
export const rnd = (a = 0, b = 1) => a + (b - a) * FX.next();

/* ---------------------------------------------------------------------
   4x4 matrices (column-major, gl-matrix conventions)
--------------------------------------------------------------------- */
export const M4 = {
  create() { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; },
  identity(m) { m.fill(0); m[0] = m[5] = m[10] = m[15] = 1; return m; },
  copy(o, a) { o.set(a); return o; },
  perspective(m, fovy, aspect, near, far) {
    const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
    m.fill(0); m[0] = f / aspect; m[5] = f; m[10] = (far + near) * nf; m[11] = -1; m[14] = 2 * far * near * nf;
    return m;
  },
  mul(out, a, b) {
    const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3], a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7],
      a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11], a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
    let b0 = b[0], b1 = b[1], b2 = b[2], b3 = b[3];
    out[0] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30; out[1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31; out[2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32; out[3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
    b0 = b[4]; b1 = b[5]; b2 = b[6]; b3 = b[7];
    out[4] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30; out[5] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31; out[6] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32; out[7] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
    b0 = b[8]; b1 = b[9]; b2 = b[10]; b3 = b[11];
    out[8] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30; out[9] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31; out[10] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32; out[11] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
    b0 = b[12]; b1 = b[13]; b2 = b[14]; b3 = b[15];
    out[12] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30; out[13] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31; out[14] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32; out[15] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
    return out;
  },
  translate(m, x, y, z) { m[12] += m[0] * x + m[4] * y + m[8] * z; m[13] += m[1] * x + m[5] * y + m[9] * z; m[14] += m[2] * x + m[6] * y + m[10] * z; m[15] += m[3] * x + m[7] * y + m[11] * z; return m; },
  rotateX(m, r) {
    const s = Math.sin(r), c = Math.cos(r), a10 = m[4], a11 = m[5], a12 = m[6], a13 = m[7], a20 = m[8], a21 = m[9], a22 = m[10], a23 = m[11];
    m[4] = a10 * c + a20 * s; m[5] = a11 * c + a21 * s; m[6] = a12 * c + a22 * s; m[7] = a13 * c + a23 * s;
    m[8] = a20 * c - a10 * s; m[9] = a21 * c - a11 * s; m[10] = a22 * c - a12 * s; m[11] = a23 * c - a13 * s;
    return m;
  },
  rotateY(m, r) {
    const s = Math.sin(r), c = Math.cos(r), a00 = m[0], a01 = m[1], a02 = m[2], a03 = m[3], a20 = m[8], a21 = m[9], a22 = m[10], a23 = m[11];
    m[0] = a00 * c - a20 * s; m[1] = a01 * c - a21 * s; m[2] = a02 * c - a22 * s; m[3] = a03 * c - a23 * s;
    m[8] = a00 * s + a20 * c; m[9] = a01 * s + a21 * c; m[10] = a02 * s + a22 * c; m[11] = a03 * s + a23 * c;
    return m;
  },
  rotateZ(m, r) {
    const s = Math.sin(r), c = Math.cos(r), a00 = m[0], a01 = m[1], a02 = m[2], a03 = m[3], a10 = m[4], a11 = m[5], a12 = m[6], a13 = m[7];
    m[0] = a00 * c + a10 * s; m[1] = a01 * c + a11 * s; m[2] = a02 * c + a12 * s; m[3] = a03 * c + a13 * s;
    m[4] = a10 * c - a00 * s; m[5] = a11 * c - a01 * s; m[6] = a12 * c - a02 * s; m[7] = a13 * c - a03 * s;
    return m;
  },
  scale(m, x, y, z) { m[0] *= x; m[1] *= x; m[2] *= x; m[3] *= x; m[4] *= y; m[5] *= y; m[6] *= y; m[7] *= y; m[8] *= z; m[9] *= z; m[10] *= z; m[11] *= z; return m; },
  lookAt(out, ex, ey, ez, cx, cy, cz, ux = 0, uy = 1, uz = 0) {
    let z0 = ex - cx, z1 = ey - cy, z2 = ez - cz; let len = 1 / (Math.hypot(z0, z1, z2) || 1); z0 *= len; z1 *= len; z2 *= len;
    let x0 = uy * z2 - uz * z1, x1 = uz * z0 - ux * z2, x2 = ux * z1 - uy * z0; len = Math.hypot(x0, x1, x2); if (len) { len = 1 / len; x0 *= len; x1 *= len; x2 *= len; }
    let y0 = z1 * x2 - z2 * x1, y1 = z2 * x0 - z0 * x2, y2 = z0 * x1 - z1 * x0; len = Math.hypot(y0, y1, y2); if (len) { len = 1 / len; y0 *= len; y1 *= len; y2 *= len; }
    out[0] = x0; out[1] = y0; out[2] = z0; out[3] = 0; out[4] = x1; out[5] = y1; out[6] = z1; out[7] = 0; out[8] = x2; out[9] = y2; out[10] = z2; out[11] = 0;
    out[12] = -(x0 * ex + x1 * ey + x2 * ez); out[13] = -(y0 * ex + y1 * ey + y2 * ez); out[14] = -(z0 * ex + z1 * ey + z2 * ez); out[15] = 1;
    return out;
  },
  transformPoint(m, x, y, z, out) {
    const w = m[3] * x + m[7] * y + m[11] * z + m[15] || 1;
    out[0] = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w;
    out[1] = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w;
    out[2] = (m[2] * x + m[6] * y + m[10] * z + m[14]) / w;
    return out;
  }
};

/* ---------------------------------------------------------------------
   Persistent storage (safe in Node & private browsing)
--------------------------------------------------------------------- */
export const Store = {
  ok: (() => { try { if (typeof localStorage === 'undefined') return false; const k = SAVE_PREFIX + 'probe'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return true; } catch (e) { return false; } })(),
  mem: {},
  get(k, def) { try { const v = this.ok ? localStorage.getItem(SAVE_PREFIX + k) : this.mem[k]; return v != null ? JSON.parse(v) : def; } catch (e) { return def; } },
  set(k, v) { const s = JSON.stringify(v); try { if (this.ok) localStorage.setItem(SAVE_PREFIX + k, s); else this.mem[k] = s; } catch (e) { this.mem[k] = s; } },
  del(k) { try { if (this.ok) localStorage.removeItem(SAVE_PREFIX + k); delete this.mem[k]; } catch (e) { } }
};

/* ---------------------------------------------------------------------
   Settings & Keybindings (live mutated objects)
--------------------------------------------------------------------- */
export const DEFAULT_BINDS = {
  forward: ['KeyW', 'ArrowUp'], back: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'],
  sprint: ['ShiftLeft', 'ShiftRight'], crouch: ['ControlLeft', 'KeyC'], dodge: ['Space'],
  attack: ['Mouse0', 'KeyJ'], raise: ['Mouse2'], flare: ['KeyR'], lantern: ['KeyF'],
  interact: ['KeyE'], heal: ['KeyQ'], swap: ['KeyX'],
  belt1: ['Digit1'], belt2: ['Digit2'], belt3: ['Digit3'], belt4: ['Digit4'],
  journal: ['Tab', 'KeyI'], map: ['KeyM'], pause: ['Escape', 'KeyP']
};

export const BIND_LABELS = {
  forward: 'Move forward', back: 'Move back', left: 'Strafe left', right: 'Strafe right', sprint: 'Sprint', crouch: 'Crouch / sneak', dodge: 'Dodge',
  attack: 'Attack (hold to charge)', raise: 'Raise lantern (hold)', flare: 'Lantern flare', lantern: 'Lantern on / off', interact: 'Interact',
  heal: 'Quick heal', swap: 'Swap weapon', belt1: 'Belt slot 1', belt2: 'Belt slot 2', belt3: 'Belt slot 3', belt4: 'Belt slot 4',
  journal: 'Journal / satchel', map: 'Map', pause: 'Pause'
};

export const DEFAULT_SETTINGS = {
  lang: 'zh',
  master: 0.85, music: 0.7, sfx: 0.9, amb: 0.85, ui: 0.7,
  sens: 1.0, invertY: false, fov: 78, renderScale: 0.5, brightness: 1.0, gamma: 1.0,
  grain: true, dither: true, bloom: true, aberration: true, vertexJitter: false,
  headBob: 1.0, shake: 1.0, reduceFlash: false, subtitles: true, crosshair: true, dmgNumbers: true,
  showFps: false, quality: 'high', hints: true, uiScale: 1.0, gpSens: 1.0, touch: 'auto', rumble: true, autoQ: true,
  binds: null
};

export const SETTINGS = Object.assign({}, DEFAULT_SETTINGS, Store.get('settings', {}));
if (SETTINGS.lang !== 'zh' && SETTINGS.lang !== 'en') SETTINGS.lang = 'zh';

export const BINDS = {};
export function reloadBinds() {
  const saved = SETTINGS.binds || {};
  for (const k in DEFAULT_BINDS) {
    BINDS[k] = Array.isArray(saved[k]) ? saved[k].slice() : DEFAULT_BINDS[k].slice();
  }
}
reloadBinds();

export function saveSettings() {
  SETTINGS.binds = BINDS;
  Store.set('settings', SETTINGS);
}

export function resetSettings() {
  const keepLang = SETTINGS.lang;
  Object.assign(SETTINGS, DEFAULT_SETTINGS, { lang: keepLang, binds: null });
  reloadBinds();
  saveSettings();
}

export function keyLabel(code) {
  if (!code) return '—';
  const isZh = SETTINGS.lang === 'zh';
  const map = {
    Mouse0: isZh ? '左键' : 'LMB', Mouse1: isZh ? '中键' : 'MMB', Mouse2: isZh ? '右键' : 'RMB',
    Mouse3: 'M4', Mouse4: 'M5', Space: isZh ? '空格' : 'Space', ShiftLeft: 'Shift', ShiftRight: 'R-Shift',
    ControlLeft: 'Ctrl', ControlRight: 'R-Ctrl', AltLeft: 'Alt', AltRight: 'R-Alt', Escape: 'Esc',
    Tab: 'Tab', Enter: 'Enter', Backspace: 'Bksp', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
    CapsLock: 'Caps', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']',
    Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\', WheelUp: 'Wheel↑', WheelDown: 'Wheel↓'
  };
  if (map[code]) return map[code];
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return 'Num' + code.slice(6);
  return code;
}

export const PAD_LABELS = { forward: 'L-Stick', back: 'L-Stick', left: 'L-Stick', right: 'L-Stick', sprint: 'L3', crouch: 'R3', dodge: 'B', attack: 'RT', raise: 'LT', flare: 'Y', lantern: 'LB', interact: 'A', heal: 'X', swap: 'RB', belt1: 'D-Up', belt2: 'D-Right', belt3: 'D-Down', belt4: 'D-Left', journal: 'View', map: 'View', pause: 'Menu' };
export const TOUCH_LABELS_EN = { forward: 'Stick', back: 'Stick', left: 'Stick', right: 'Stick', sprint: 'Run', crouch: 'Sneak', dodge: 'Dodge', attack: 'Strike', raise: 'Raise', flare: 'Flare', lantern: 'Lamp', interact: 'Use', heal: 'Heal', swap: 'Swap', belt1: 'Slot 1', belt2: 'Slot 2', belt3: 'Slot 3', belt4: 'Slot 4', journal: 'Bag', map: 'Bag', pause: 'II' };
export const TOUCH_LABELS_ZH = { forward: '摇杆', back: '摇杆', left: '摇杆', right: '摇杆', sprint: '奔跑', crouch: '潜行', dodge: '闪避', attack: '挥击', raise: '举灯', flare: '耀斑', lantern: '提灯', interact: '交互', heal: '疗伤', swap: '切换', belt1: '栏1', belt2: '栏2', belt3: '栏3', belt4: '栏4', journal: '行囊', map: '行囊', pause: 'II' };

export function actKey(action) {
  if (Touch.enabled) return (SETTINGS.lang === 'zh' ? TOUCH_LABELS_ZH : TOUCH_LABELS_EN)[action] || '—';
  if (Input.lastDevice === 'pad') return PAD_LABELS[action] || '—';
  const b = BINDS[action];
  return b && b.length ? keyLabel(b[0]) : '—';
}

export function kb(action) { return `<kbd>${escapeHTML(actKey(action))}</kbd>`; }
export const once = fn => { let done = false; return (...a) => { if (done) return; done = true; return fn(...a); }; };

/* ---------------------------------------------------------------------
   Input: keyboard, mouse (pointer lock + clean pointerlockerror fallback),
   gamepad, touch
--------------------------------------------------------------------- */
export const Input = {
  down: new Set(), pressed: new Set(), released: new Set(),
  mdx: 0, mdy: 0, wheel: 0, locked: false, lastDevice: 'kbm',
  lockError: false, lockFallback: false, dragging: false, dragX: 0, dragY: 0, dragMoved: 0, lastDragWasLook: false,
  gp: { lx: 0, ly: 0, rx: 0, ry: 0, btn: [], prev: [], connected: false },
  touch: { active: false, mx: 0, my: 0, lookDX: 0, lookDY: 0 },
  capture: null,
  canvas: null,
  isPlaying: null,
  onPointerUnlock: null,
  onPointerLockError: null,
  onGamepadDisconnect: null,

  init(canvas) {
    this.canvas = canvas;
    addEventListener('keydown', e => {
      if (this.capture) { e.preventDefault(); e.stopImmediatePropagation(); this.capture(e.code); return; }
      if (e.code === 'Tab' || e.code === 'Space' || e.code.startsWith('Arrow') || (e.ctrlKey && e.code === 'KeyW')) e.preventDefault();
      if (e.code === 'F5' || e.code === 'F12' || e.code === 'F11') return;
      if (!e.repeat) { this.down.add(e.code); this.pressed.add(e.code); }
      this.lastDevice = 'kbm';
    });
    addEventListener('keyup', e => { this.down.delete(e.code); this.released.add(e.code); });

    addEventListener('mousedown', e => {
      const c = 'Mouse' + e.button;
      if (this.capture && e.target && e.target.classList && e.target.classList.contains('bind')) { e.preventDefault(); this.capture(c); return; }
      const playing = this.isPlaying ? this.isPlaying() : false;
      const onCanvas = e.target === canvas;
      if (this.locked) {
        this.down.add(c); this.pressed.add(c); e.preventDefault();
      } else if (playing && onCanvas) {
        // V2.1 P0 fix: Right-click raises lantern directly; in lockFallback mode,
        // left-click ONLY starts drag-look tracking and NEVER fires Mouse0 on mousedown.
        // A clean click (dragMoved <= 8 on mouseup) triggers a single tap attack.
        if (e.button === 2) {
          this.down.add(c); this.pressed.add(c); e.preventDefault();
        } else if (e.button === 0 && this.lockFallback) {
          this.dragging = true;
          this.dragX = e.clientX;
          this.dragY = e.clientY;
          this.dragMoved = 0;
          this.lastDragWasLook = false;
          e.preventDefault();
        }
      }
      this.lastDevice = 'kbm';
    });

    addEventListener('mouseup', e => {
      const c = 'Mouse' + e.button;
      const playing = this.isPlaying ? this.isPlaying() : false;
      if (e.button === 0 && this.dragging) {
        const moved = this.dragMoved;
        this.dragging = false;
        this.lastDragWasLook = moved > 8;
        if (this.lockFallback && playing && moved <= 8) {
          // True tap click in fallback mode -> dispatch single click attack without charge-hold
          this.pressed.add('Mouse0');
        }
      }
      if (this.down.has(c)) { this.down.delete(c); this.released.add(c); }
    });

    addEventListener('mousemove', e => {
      if (this.locked) {
        this.mdx += e.movementX || 0;
        this.mdy += e.movementY || 0;
      } else if (this.dragging && this.lockFallback && this.isPlaying && this.isPlaying()) {
        const dx = e.clientX - this.dragX, dy = e.clientY - this.dragY;
        this.dragX = e.clientX; this.dragY = e.clientY;
        this.dragMoved += Math.hypot(dx, dy);
        if (this.dragMoved > 8) this.lastDragWasLook = true;
        this.mdx += dx * 1.4;
        this.mdy += dy * 1.4;
      }
    });

    addEventListener('wheel', e => {
      if (this.locked || (this.lockFallback && this.isPlaying && this.isPlaying())) {
        this.wheel += Math.sign(e.deltaY);
      }
    }, { passive: true });
    addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('blur', () => { this.resetAll(); });

    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement === canvas;
      if (this.locked) {
        this.lockError = false;
        this.lockFallback = false;
        this.dragging = false;
        this.dragMoved = 0;
        this.lastDragWasLook = false;
      } else {
        this.down.clear();
        this.dragging = false;
        if (this.onPointerUnlock) this.onPointerUnlock();
      }
    });

    document.addEventListener('pointerlockerror', () => {
      this.locked = false;
      this.lockError = true;
      this.lockFallback = true;
      if (this.onPointerLockError) this.onPointerLockError();
    });

    addEventListener('gamepadconnected', () => { this.gp.connected = true; });
    addEventListener('gamepaddisconnected', () => {
      this.gp.connected = false;
      if (this.lastDevice === 'pad' && this.onGamepadDisconnect) this.onGamepadDisconnect();
    });
  },

  resetAll() {
    this.down.clear();
    this.pressed.clear();
    this.released.clear();
    this.dragging = false;
    this.dragMoved = 0;
    this.lastDragWasLook = false;
    this.mdx = 0; this.mdy = 0; this.wheel = 0;
    Touch.reset();
  },

  lock(canvas) {
    if (this.locked || Touch.enabled || !canvas) return;
    const onFail = () => {
      this.lockError = true;
      this.lockFallback = true;
      if (this.onPointerLockError) this.onPointerLockError();
    };
    if (typeof canvas.requestPointerLock !== 'function') { onFail(); return; }
    try {
      const p = canvas.requestPointerLock({ unadjustedMovement: false });
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          try {
            const p2 = canvas.requestPointerLock();
            if (p2 && typeof p2.catch === 'function') p2.catch(onFail);
          } catch (e2) { onFail(); }
        });
      }
    } catch (e) {
      try {
        const p2 = canvas.requestPointerLock();
        if (p2 && typeof p2.catch === 'function') p2.catch(onFail);
      } catch (e2) { onFail(); }
    }
  },

  unlock() { if (typeof document !== 'undefined' && document.pointerLockElement) document.exitPointerLock(); },

  pollGamepad() {
    const pads = (typeof navigator !== 'undefined' && navigator.getGamepads) ? navigator.getGamepads() : [];
    let pad = null; for (const p of pads) if (p && p.connected) { pad = p; break; }
    const g = this.gp; g.prev = g.btn; g.btn = [];
    if (!pad) { g.lx = g.ly = g.rx = g.ry = 0; g.connected = false; return; }
    g.connected = true;
    const dz = (v) => Math.abs(v) < 0.15 ? 0 : (v - Math.sign(v) * 0.15) / 0.85;
    g.lx = dz(pad.axes[0] || 0); g.ly = dz(pad.axes[1] || 0); g.rx = dz(pad.axes[2] || 0); g.ry = dz(pad.axes[3] || 0);
    for (let i = 0; i < pad.buttons.length; i++) g.btn[i] = pad.buttons[i].pressed || pad.buttons[i].value > 0.45;
    if (g.btn.some(Boolean) || Math.abs(g.lx) + Math.abs(g.ly) + Math.abs(g.rx) + Math.abs(g.ry) > 0.2) this.lastDevice = 'pad';
  },

  rumble(strong, weak = strong, ms = 120) {
    if (!SETTINGS.rumble || this.lastDevice !== 'pad' || typeof navigator === 'undefined' || !navigator.getGamepads) return;
    for (const p of navigator.getGamepads()) if (p && p.connected) {
      const a = p.vibrationActuator;
      if (a && a.playEffect) a.playEffect('dual-rumble', { duration: ms, strongMagnitude: clamp(strong, 0, 1), weakMagnitude: clamp(weak, 0, 1) }).catch(() => { });
      break;
    }
  },

  gpDown(i) { return !!this.gp.btn[i]; },
  gpPressed(i) { return !!this.gp.btn[i] && !this.gp.prev[i]; },
  GP: { forward: -1, attack: 7, raise: 6, interact: 0, dodge: 1, heal: 2, flare: 3, swap: 5, lantern: 4, journal: 8, pause: 9, sprint: 10, crouch: 11, belt1: 12, belt2: 15, belt3: 13, belt4: 14, map: -1 },

  isDown(action) {
    const b = BINDS[action]; if (b) for (const c of b) if (this.down.has(c)) return true;
    const gi = this.GP[action]; if (gi >= 0 && this.gpDown(gi)) return true;
    if (Touch.enabled && Touch.btnDown(action)) return true;
    return false;
  },
  wasPressed(action) {
    const b = BINDS[action]; if (b) for (const c of b) if (this.pressed.has(c)) return true;
    const gi = this.GP[action]; if (gi >= 0 && this.gpPressed(gi)) return true;
    if (Touch.enabled && Touch.btnPressed(action)) return true;
    return false;
  },
  wasReleased(action) {
    const b = BINDS[action]; if (b) for (const c of b) if (this.released.has(c)) return true;
    const gi = this.GP[action]; if (gi >= 0 && !this.gpDown(gi) && this.gp.prev[gi]) return true;
    if (Touch.enabled && Touch.btnReleased(action)) return true;
    return false;
  },
  endFrame() { this.pressed.clear(); this.released.clear(); this.mdx = 0; this.mdy = 0; this.wheel = 0; Touch.endFrame(); }
};

/* Touch controls (virtual stick + look + buttons) */
export const Touch = {
  enabled: false, el: null, stick: null, knob: null, sid: null, lid: null, sx: 0, sy: 0, lx: 0, ly: 0,
  btns: {}, state: {}, prev: {}, pend: {},
  detect() { return (SETTINGS.touch === 'on') || (SETTINGS.touch === 'auto' && typeof window !== 'undefined' && ('ontouchstart' in window) && matchMedia('(pointer: coarse)').matches); },
  init() {
    this.el = document.getElementById('touch');
    if (!this.detect()) return;
    this.enabled = true; document.body.classList.add('touch');
    this.el.innerHTML = '';
    this.stick = document.createElement('div'); this.stick.className = 'tstick hidden'; this.knob = document.createElement('i'); this.stick.appendChild(this.knob); this.el.appendChild(this.stick);
    const defs = [['attack', 'right:22px;bottom:96px;width:86px;height:86px'], ['dodge', 'right:122px;bottom:26px'], ['raise', 'right:118px;bottom:120px'],
      ['interact', 'right:200px;bottom:70px'], ['flare', 'right:30px;bottom:196px'], ['heal', 'right:196px;bottom:156px'], ['lantern', 'right:112px;bottom:212px'],
      ['swap', 'right:198px;bottom:238px;width:52px;height:52px'], ['sprint', 'left:22px;bottom:186px'], ['crouch', 'left:96px;bottom:214px'], ['journal', 'right:22px;top:14px;width:52px;height:52px'], ['pause', 'right:84px;top:14px;width:52px;height:52px']];
    for (const [a, css] of defs) {
      const b = document.createElement('div'); b.className = 'tbtn'; b.style.cssText = css; b.dataset.act = a; this.el.appendChild(b); this.btns[a] = b;
    }
    this.refreshLabels();
    const onStart = e => {
      if (!document.getElementById('hud') || document.getElementById('hud').classList.contains('hidden')) return;
      for (const t of e.changedTouches) {
        const tgt = document.elementFromPoint(t.clientX, t.clientY);
        if (tgt && tgt.dataset && tgt.dataset.act) { const a = tgt.dataset.act; this.state[a] = t.identifier; this.pend[a] = true; tgt.classList.add('act'); continue; }
        if (t.clientX < innerWidth * 0.45 && this.sid === null) { this.sid = t.identifier; this.sx = t.clientX; this.sy = t.clientY; this.stick.classList.remove('hidden'); this.stick.style.left = (t.clientX - 65) + 'px'; this.stick.style.top = (t.clientY - 65) + 'px'; this.knob.style.transform = ''; }
        else if (this.lid === null) { this.lid = t.identifier; this.lx = t.clientX; this.ly = t.clientY; }
      }
      e.preventDefault();
    };
    const onMove = e => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.sid) { let dx = t.clientX - this.sx, dy = t.clientY - this.sy; const l = Math.hypot(dx, dy), m = 55; if (l > m) { dx *= m / l; dy *= m / l; } Input.touch.mx = dx / m; Input.touch.my = dy / m; this.knob.style.transform = `translate(${dx}px,${dy}px)`; }
        else if (t.identifier === this.lid) { Input.touch.lookDX += (t.clientX - this.lx) * 2.2; Input.touch.lookDY += (t.clientY - this.ly) * 2.2; this.lx = t.clientX; this.ly = t.clientY; }
      }
      e.preventDefault();
    };
    const onEnd = e => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.sid) { this.sid = null; Input.touch.mx = Input.touch.my = 0; this.stick.classList.add('hidden'); }
        if (t.identifier === this.lid) this.lid = null;
        for (const a in this.state) if (this.state[a] === t.identifier) { delete this.state[a]; if (this.btns[a]) this.btns[a].classList.remove('act'); }
      }
    };
    this.el.addEventListener('touchstart', onStart, { passive: false });
    this.el.addEventListener('touchmove', onMove, { passive: false });
    this.el.addEventListener('touchend', onEnd); this.el.addEventListener('touchcancel', onEnd);
  },
  reset() {
    this.sid = null; this.lid = null;
    this.state = {}; this.prev = {}; this.pend = {};
    Input.touch.mx = 0; Input.touch.my = 0; Input.touch.lookDX = 0; Input.touch.lookDY = 0;
    if (this.stick) this.stick.classList.add('hidden');
    if (this.knob) this.knob.style.transform = '';
    for (const a in this.btns) if (this.btns[a]) this.btns[a].classList.remove('act');
  },
  refreshLabels() {
    const map = SETTINGS.lang === 'zh' ? TOUCH_LABELS_ZH : TOUCH_LABELS_EN;
    for (const a in this.btns) this.btns[a].textContent = map[a] || a;
  },
  show(on) { if (!this.enabled) return; this.el.classList.toggle('on', on); this.el.style.display = on ? '' : 'none'; },
  btnDown(a) { return this.state[a] !== undefined || !!this.pend[a]; },
  btnPressed(a) { return !!this.pend[a]; },
  btnReleased(a) { return this.prev[a] && this.state[a] === undefined; },
  endFrame() { this.prev = {}; for (const a in this.state) this.prev[a] = true; for (const a in this.pend) this.prev[a] = true; this.pend = {}; }
};

/* ---------------------------------------------------------------------
   DOM helpers
--------------------------------------------------------------------- */
export const $ = id => typeof document !== 'undefined' ? document.getElementById(id) : null;
export function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    if (k === 'class') e.className = attrs[k];
    else if (k === 'html') e.innerHTML = attrs[k];
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]);
    else if (k === 'style') e.style.cssText = attrs[k];
    else e.setAttribute(k, attrs[k]);
  }
  for (const c of kids) if (c != null) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
}

export function fatal(msg, detail) {
  try { Input.unlock(); } catch (e) { }
  const em = $('err-msg'), ed = $('err-detail'), er = $('err');
  if (em) em.textContent = msg;
  if (ed) ed.textContent = detail || '';
  if (er) er.classList.add('on');
}

if (typeof window !== 'undefined') {
  window.addEventListener('error', e => {
    if (!e.error || (e.filename && !e.filename.startsWith(location.origin))) { console.warn(e.message); return; }
    if (!window.__fatalShown) {
      window.__fatalShown = true;
      console.error(e.error || e.message);
      fatal(
        SETTINGS.lang === 'zh'
          ? '发生了意外错误。每层开端的进度已自动保存。'
          : 'An unexpected error occurred. Your progress between floors has been saved.',
        String((e.error && e.error.stack) || e.message)
      );
    }
  });
  window.addEventListener('unhandledrejection', e => { console.error(e.reason); });
}
