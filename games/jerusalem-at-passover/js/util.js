// Small shared helpers: maths, DOM, events, storage, coordinate conversion.

export const DEG = Math.PI / 180;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** Frame-rate independent approach of `current` towards `target`. */
export const damp = (current, target, lambda, dt) => lerp(current, target, 1 - Math.exp(-lambda * dt));

// Project coordinates are x east, y north, z up (metres). three.js is Y up: (x, y, z) -> (x, z, -y).
export const toThree = (x, y, z, out) => out.set(x, z, -y);

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** A device whose main input is a finger. A laptop that merely has a touch screen is not one. */
export const isTouch = () => window.matchMedia('(hover: none) and (pointer: coarse)').matches;

export function formatHour(h) {
  const total = Math.round(h * 60);
  const hh = Math.floor(total / 60) % 24;
  const mm = total % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function formatBytes(n) {
  if (!n) return '';
  if (n < 1e6) return `${Math.max(1, Math.round(n / 1e3))} kB`;
  return `${(n / 1e6).toFixed(n < 1e7 ? 1 : 0)} MB`;
}

export function titleCase(s) {
  return String(s || '').replace(/[_-]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

/** Tiny element builder: el('li', { class: 'x', onclick }, child, 'text'). */
export function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue;
      if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
      else if (k === 'text') node.textContent = v;
      else if (k === 'html') node.innerHTML = v;
      else node.setAttribute(k, v === true ? '' : v);
    }
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    node.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return node;
}

export const $ = (sel, root = document) => root.querySelector(sel);

export class Emitter {
  constructor() { this._l = new Map(); }
  on(type, fn) {
    if (!this._l.has(type)) this._l.set(type, new Set());
    this._l.get(type).add(fn);
    return () => this._l.get(type).delete(fn);
  }
  emit(type, payload) {
    const set = this._l.get(type);
    if (set) for (const fn of [...set]) fn(payload);
  }
}

// localStorage can throw (private mode, blocked storage): never let that break the viewer.
export const storage = {
  get(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch { return fallback; }
  },
  set(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
  },
};

export function throttle(fn, ms) {
  let last = 0;
  let timer = 0;
  return (...args) => {
    const now = performance.now();
    const wait = ms - (now - last);
    clearTimeout(timer);
    if (wait <= 0) { last = now; fn(...args); } else timer = setTimeout(() => { last = performance.now(); fn(...args); }, wait);
  };
}

/** Deterministic 0..1 hash of an integer, for stable per-instance variation. */
export function hash01(i) {
  let x = (i | 0) + 0x9e3779b9;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

export function toast(message, ms = 2400) {
  const node = $('#toast');
  if (!node) return;
  node.textContent = message;
  node.classList.add('on');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => node.classList.remove('on'), ms);
}
