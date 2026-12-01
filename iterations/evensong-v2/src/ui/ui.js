// The interface: the title and its logo, the HUD, banners, the furniture of cutscenes (bars, subtitles, the name
// card, the skip hint, the fade), pause, options, Boss Trial, and the Post-Battle Debrief end card.
import { installStyle, removeStyle } from './style.js';
import { Hud } from './hud.js';
import { Menus, CONTROLS } from './menus.js';
import { Touch } from './touch.js';
import { mountLogo } from './logo.js';
import { ICON, glyphsFor, esc } from './glyphs.js';
import { HEADLESS, walk } from './devhold.js';
import { t as i18nT, normalizeLang } from '../core/i18n.js';
import {
  STORAGE_SETTINGS_KEY,
  LEGACY_SETTINGS_KEY,
  DEFAULT_MODIFIERS,
  normalizeChallengeMode,
  sanitizeModifiers,
} from '../core/v2state.js';

export const ASSETS = {};

const STORE = STORAGE_SETTINGS_KEY;
const CARD = ['move', 'look', 'attack', 'heavy', 'block', 'roll', 'jump', 'lock', 'heal', 'pause'];
const CARD_FROM = 0.5, CARD_FOR = 10;
const CARD_AFTER = 2.5, CARD_MOVED = 0.4;
const CARD_IN = 0.6, CARD_OUT = 1.2;
const DEFAULTS = {
  music: 0.8,
  sfx: 0.9,
  voice: 1,
  sensitivity: 1,
  invertY: false,
  quality: 'high',
  reducedMotion: false,
  challengeMode: 'pilgrim',
  lang: 'en',
  modifiers: Object.assign({}, DEFAULT_MODIFIERS),
};
const QUALITIES = ['low', 'medium', 'high', 'ultra'];
const SCREENS = { title: 1, hud: 1, pause: 1, options: 1, trial: 1, end: 1, none: 1 };
const MENUS = { title: 1, pause: 1, options: 1, trial: 1, end: 1 };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

function readSaved() {
  let o = null;
  try {
    let raw = window.localStorage.getItem(STORE);
    if (!raw) raw = window.localStorage.getItem(LEGACY_SETTINGS_KEY);
    o = raw ? JSON.parse(raw) : null;
  } catch (e) { o = null; }
  const out = {};
  if (!o || typeof o !== 'object') return out;
  for (const k of ['music', 'sfx', 'voice']) if (typeof o[k] === 'number' && Number.isFinite(o[k])) out[k] = clamp(o[k], 0, 1);
  if (typeof o.sensitivity === 'number' && Number.isFinite(o.sensitivity)) out.sensitivity = clamp(o.sensitivity, 0.2, 2);
  if (typeof o.invertY === 'boolean') out.invertY = o.invertY;
  if (QUALITIES.includes(o.quality)) out.quality = o.quality;
  if (typeof o.reducedMotion === 'boolean') out.reducedMotion = o.reducedMotion;
  if (o.challengeMode === 'pilgrim' || o.challengeMode === 'hardcore') out.challengeMode = o.challengeMode;
  if (o.lang === 'en' || o.lang === 'zh') out.lang = o.lang;
  if (o.modifiers && typeof o.modifiers === 'object') out.modifiers = sanitizeModifiers(o.modifiers);
  return out;
}

export class UI {
  constructor(ctx, root) {
    this.ctx = ctx; this.root = root; this.screen = 'none'; this.listeners = []; this.offs = [];
    this.saved = readSaved();
    const calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    this.settings = Object.assign({}, DEFAULTS, { reducedMotion: calm }, this.saved, {
      modifiers: sanitizeModifiers(this.saved.modifiers || DEFAULTS.modifiers),
      challengeMode: normalizeChallengeMode(this.saved.challengeMode || DEFAULTS.challengeMode),
      lang: normalizeLang(this.saved.lang || DEFAULTS.lang),
    });

    installStyle();
    root.classList.add('evs'); root.innerHTML = '';
    root.dataset.lang = this.settings.lang;
    this.device = this.inputDevice(); root.dataset.input = this.device;
    this.cineOn = false;
    const add = (html) => root.insertAdjacentHTML('beforeend', html);
    add('<div class="evs-lbx t"></div><div class="evs-lbx b"></div>');
    this.hud = new Hud(this, root);
    this.touch = new Touch(this, root);
    add(`<div class="evs-fade"></div>
      <div class="evs-banner"><i class="band"></i><i class="ru"></i><span class="tx"></span><i class="ru"></i></div>
      <div class="evs-name"><span class="tx"></span><i class="ru"></i></div>
      <div class="evs-sub"></div>
      <div class="evs-skip">${ICON.ring}<span class="lb"></span></div>
      <div class="evs-load"><div class="evs-spot"><div class="logo"></div><div class="line"><i></i></div><div class="evs-load-meta"><span class="tx"></span><span class="pct">0%</span></div></div></div>`);
    this.menus = new Menus(this, root);
    add('<div class="evs-live" role="status" aria-live="polite"></div>');
    root.appendChild(this.touch.turn);
    const q = (s) => root.querySelector(s);
    this.n = {
      lbt: q('.evs-lbx.t'), lbb: q('.evs-lbx.b'), fade: q('.evs-fade'),
      banner: q('.evs-banner'), band: q('.evs-banner .band'), bannerText: q('.evs-banner .tx'), ru1: root.querySelectorAll('.evs-banner .ru')[0], ru2: root.querySelectorAll('.evs-banner .ru')[1],
      name: q('.evs-name'), nameText: q('.evs-name .tx'), nameRule: q('.evs-name .ru'),
      sub: q('.evs-sub'), skip: q('.evs-skip'), skipRing: q('.evs-skip .v'), skipLabel: q('.evs-skip .lb'),
      load: q('.evs-load'), line: q('.evs-load .line i'), loadText: q('.evs-load-meta .tx'), loadPct: q('.evs-load-meta .pct'), live: q('.evs-live'),
    };
    mountLogo(q('.evs-load .logo'));

    this.bn = { on: false, kind: 'death', t: 0, a: 0 };
    this.sb = { on: false, text: null, left: 0, a: 0 };
    this.nc = { on: false, text: null, t: 0, len: 0 };
    this.lb = { cur: 0, want: 0 };
    this.skipK = 0; this.skipLinger = 0;
    this.card = { done: !this._cardWanted(), t: 0, a: 0, moved: 0, movedAt: Infinity };
    this.w = { banner: -1, bannerTx: -1, bannerSc: -1, bannerRu: -1, sub: -1, name: -1, nameRu: -1, lb: -1, fade: -1, load: -1, loadStage: '', skipOn: null, skipV: -1, card: -1 };
    this.isLoaded = false; this.revealed = false; this.firstT = 0;
    this.hud.setDevice(this.device); this._skipWords(); this._cardWords(); this._motion();
    this.setLoading(0, 'assets');

    const p = ctx.params;
    this.freezeAt = ctx.dev && p && p.has('uifreeze') && p.get('uifreeze') !== '' ? +p.get('uifreeze') : -1;
    if (HEADLESS && !(p && p.get('motion') === '1')) root.classList.add('still');
    this._walk = walk(ctx);

    this._onKey = (e) => { if (this.cineOn && !e.repeat) this.skipLinger = Math.max(this.skipLinger, 2.4); };
    window.addEventListener('keydown', this._onKey);
    const bus = ctx.bus;
    if (bus && bus.on) {
      this.offs.push(bus.on('cine', (e) => {
        this.cineOn = !!(e && e.on);
        if (!this.cineOn) this.skipLinger = 0;
        else if (this.device === 'touch') this.skipLinger = Math.max(this.skipLinger, 6);
        this.touch.sync();
      }));
      this.offs.push(bus.on('subtitle', (e) => { if (e) this.subtitle(e.text, e.seconds); }));
      this.offs.push(bus.on('parry', () => { this.hud.showParry(); }));
    }
    if (document.fonts && document.fonts.load) for (const f of ['400 1em "Evs Caslon"', 'italic 400 1em "Evs Caslon"', '500 1em "Evs Ysabeau"']) document.fonts.load(f).catch(() => {});
  }

  get lang() { return this.settings.lang || 'en'; }
  t(key) { return i18nT(this.lang, key); }

  on(fn) { this.listeners.push(fn); }
  emit(e) {
    for (let i = 0; i < this.listeners.length; i++) {
      try { this.listeners[i](e); } catch (err) { console.error('a listener of the interface failed on "' + (e && e.type) + '"', err); }
    }
  }

  // ------------------------------------------------------------------ loading

  setLoading(f, stage = 'assets') {
    f = Math.round(clamp(+f || 0, 0, 1) * 500) / 500;
    if (f !== this.w.load) {
      this.w.load = f;
      this.n.line.style.transform = 'scaleX(' + f + ')';
      if (this.n.loadPct) this.n.loadPct.textContent = Math.round(f * 100) + '%';
    }
    if (stage !== this.w.loadStage && this.n.loadText) {
      this.w.loadStage = stage;
      const key = stage === 'shaders' ? 'loadingShaders' : stage === 'ready' ? 'loadingReady' : 'loadingAssets';
      this.n.loadText.textContent = this.t(key);
    }
  }
  loaded() {
    if (this.isLoaded) return;
    this.isLoaded = true; this.setLoading(1, 'ready');
    if (this._walk) { this._walk(); this._walk = null; }
    for (const key of ['music', 'sfx', 'voice', 'sensitivity', 'invertY', 'reducedMotion', 'challengeMode', 'lang', 'modifiers']) {
      this.emit({ type: 'setting', key, value: this.settings[key] });
    }
  }
  _reveal() {
    if (!this.isLoaded || this.revealed) return;
    this.revealed = true;
    const slow = this.screen === 'title';
    this.n.load.classList.add(slow ? 'slow' : 'quick');
    this.n.load.classList.add('gone');
    this.root.classList.toggle('first', slow); this.firstT = slow ? 7 : 0;
  }

  // ------------------------------------------------------------------ screens

  /** 'title' | 'hud' | 'pause' | 'options' | 'trial' | 'end' | 'none' */
  showScreen(name) {
    if (!SCREENS[name]) name = 'none';
    const was = this.screen; this.screen = name;
    this.root.dataset.screen = name;
    if (name === 'hud' && was !== 'hud' && was !== 'pause' && was !== 'options' && was !== 'trial') this.hud.snap();
    if (name !== 'title') this.root.classList.remove('first');
    this.menus.open(MENUS[name] ? name : null);
    this._reveal();
    this.touch.sync();
    if (name !== was && name === 'pause') this._say(this.t('paused'));
  }

  // ------------------------------------------------------------------ the HUD (see hud.js)

  setPlayer(p) { this.hud.setPlayer(p); }
  setBoss(b) { this.hud.setBoss(b); }
  setLock(x, y, visible) { this.hud.setLock(x, y, visible); }
  setTrialStatus(status) { this.hud.setTrialStatus(status); }
  setDebrief(debrief) { this.menus.setDebrief(debrief); }
  prompt(text) { this.hud.prompt(text); }

  // ------------------------------------------------------------------ banners, cutscenes

  banner(kind, text) {
    const b = this.bn;
    if (!kind || !text) { b.on = false; return; }
    b.on = true; b.t = 0; b.kind = kind === 'victory' ? 'victory' : 'death';
    this.n.banner.className = 'evs-banner live ' + b.kind;
    if (this.n.bannerText.textContent !== text) this.n.bannerText.textContent = text;
    this._say(text);
  }

  subtitle(text, seconds = 3) {
    const s = this.sb;
    if (!text) { s.left = 0; return; }
    if (text !== s.text) { s.text = text; this.n.sub.textContent = text; }
    s.left = Math.max(0.4, +seconds || 3); s.on = true;
  }

  nameCard(text, seconds = 5) {
    const c = this.nc;
    if (!text) { c.on = false; c.text = null; this._op('name', this.n.name, 0); return; }
    if (text !== c.text) { c.text = text; this.n.nameText.textContent = text; }
    c.t = 0; c.len = Math.max(1.2, +seconds || 5); c.on = true;
  }

  letterbox(k) { this.lb.want = clamp(+k || 0, 0, 1); }

  fade(k) { k = Math.round(clamp(+k || 0, 0, 1) * 200) / 200; if (k !== this.w.fade) { this.w.fade = k; this.n.fade.style.opacity = k; } }

  skip(k) { this.skipK = clamp(+k || 0, 0, 1); if (this.skipK > 0) this.skipLinger = Math.max(this.skipLinger, 1.6); }

  // ------------------------------------------------------------------ the game's clock

  update(dt) {
    if (this.freezeAt >= 0 && this.ctx.game && this.ctx.game.time >= this.freezeAt) return;
    const n = this.n, w = this.w;
    this._reveal();
    if (this.firstT > 0) { this.firstT -= dt; if (this.firstT <= 0) this.root.classList.remove('first'); }
    this.syncDevice();
    this.hud.update(dt);
    this.touch.update(dt);

    const k = this.card;
    if (!k.done) {
      const g = this.ctx.game, fighting = this.screen === 'hud' && !this.cineOn && (!g || g.state === 'fight');
      if (fighting) {
        k.t += dt;
        const mv = this.ctx.input && this.ctx.input.move;
        if (k.movedAt === Infinity && mv && Math.hypot(mv.x, mv.y) > 0.2) { k.moved += dt; if (k.moved >= CARD_MOVED) k.movedAt = k.t; }
        const end = Math.max(CARD_FOR, k.movedAt + CARD_AFTER), want = k.t >= CARD_FROM && k.t < end;
        k.a = want ? Math.min(1, k.a + dt / CARD_IN) : Math.max(0, k.a - dt / CARD_OUT);
        if (k.t >= end && k.a === 0) k.done = true;
        const touch = this.device === 'touch';
        this._op('card', this.hud.n.ctl, touch ? 0 : smooth(k.a)); this.touch.labels(touch && want);
      } else if (k.t > 0) { k.done = true; k.a = 0; }
      if (k.done) { this._op('card', this.hud.n.ctl, 0); this.touch.labels(false); }
    }

    const b = this.bn;
    if (b.on || b.a > 0) {
      if (b.on) { b.t += dt; b.a = Math.min(1, b.a + dt / (b.kind === 'death' ? 1.5 : 2.1)); }
      else { b.a = Math.max(0, b.a - dt / 0.8); if (b.a === 0) n.banner.classList.remove('live'); }
      const e = smooth(b.a);
      this._op('banner', n.band, e);
      this._op('bannerTx', n.bannerText, smooth((b.a - 0.18) / 0.82));
      const sc = this.settings.reducedMotion ? 1 : Math.round((1 + 0.05 * (1 - Math.exp(-b.t / 3.2))) * 2000) / 2000;
      if (sc !== w.bannerSc) { w.bannerSc = sc; n.bannerText.style.transform = 'scale(' + sc + ')'; }
      const ru = Math.round((0.5 + 0.5 * e) * 200) / 200;
      if (ru !== w.bannerRu) { w.bannerRu = ru; const t = 'scaleX(' + ru + ')'; n.ru1.style.transform = t; n.ru2.style.transform = t; n.ru1.style.opacity = n.ru2.style.opacity = (e * 0.55).toFixed(2); }
    }

    const s = this.sb;
    if (s.on) {
      s.left -= dt;
      s.a = s.left > 0 ? Math.min(1, s.a + dt / 0.22) : Math.max(0, s.a - dt / 0.4);
      this._op('sub', n.sub, s.a);
      if (s.left <= 0 && s.a === 0) { s.on = false; s.text = null; }
    }

    const c = this.nc;
    if (c.on) {
      c.t += dt;
      const fin = Math.min(1.5, c.len * 0.3), fout = Math.min(1.6, c.len * 0.3);
      const a = c.t >= c.len ? 0 : c.t < fin ? smooth(c.t / fin) : c.t > c.len - fout ? smooth((c.len - c.t) / fout) : 1;
      this._op('name', n.name, a);
      const ru = Math.round((0.25 + 0.75 * smooth(c.t / (fin * 1.6))) * 200) / 200;
      if (ru !== w.nameRu) { w.nameRu = ru; n.nameRule.style.transform = 'scaleX(' + ru + ')'; }
      if (c.t >= c.len) { c.on = false; c.text = null; }
    }

    const l = this.lb;
    if (l.cur !== l.want) {
      const d = l.want - l.cur;
      l.cur = Math.abs(d) < 0.05 ? l.want : l.cur + d * Math.min(1, dt * 7);
      const pc = Math.round((1 - l.cur) * 1010) / 10;
      if (pc !== w.lb) { w.lb = pc; n.lbt.style.transform = 'translateY(' + -pc + '%)'; n.lbb.style.transform = 'translateY(' + pc + '%)'; }
    }

    if (this.skipK <= 0 && this.skipLinger > 0) this.skipLinger -= dt;
    const on = this.skipK > 0 || this.skipLinger > 0;
    if (on !== w.skipOn) { w.skipOn = on; n.skip.classList.toggle('on', on); }
    const v = Math.round(this.skipK * 200) / 2;
    if (v !== w.skipV) { w.skipV = v; n.skipRing.style.strokeDashoffset = String(100 - v); }
  }

  _op(k, node, v) { const q = Math.round(v * 100) / 100; if (this.w[k] !== q) { this.w[k] = q; node.style.opacity = q; } }

  // ------------------------------------------------------------------ inside

  inputDevice() { const i = this.ctx.input, d = i && i.device; return d === 'pad' || d === 'touch' ? d : 'keys'; }
  syncDevice() {
    const dev = this.inputDevice(); if (dev === this.device) return;
    this.device = dev; this.root.dataset.input = dev;
    this.hud.setDevice(dev); this._skipWords(); this._cardWords(); this.touch.sync();
    if (this.menus.panel) this.menus._device(dev);
  }
  _skipWords() {
    this.n.skipLabel.innerHTML = this.device === 'touch'
      ? esc(this.t('skipTouch'))
      : esc(this.t('skipHoldPrefix')) + glyphsFor('skip', this.device) + esc(this.t('skipHoldSuffix'));
  }
  _cardWords() {
    const d = this.device === 'pad' ? 'pad' : 'keys', label = (a) => { const row = CONTROLS.find((r) => r[1] === a); return row ? this.t(row[2]) : a; };
    this.hud.n.ctl.innerHTML = `<h3>${esc(this.t('controlsTitle'))}</h3>` + CARD.map((a) => `<div class="r"><span class="k">${glyphsFor(a, d)}</span><span>${esc(label(a))}</span></div>`).join('');
  }
  _cardWanted() {
    const p = this.ctx.params, get = (name) => (p && p.get ? p.get(name) : null), g = this.ctx.game;
    if (p && p.has && p.has('capture')) return false;
    if (get('card') === '1') return true;
    if (get('card') === '0') return false;
    return !(HEADLESS || (g && g.auto));
  }
  _motion() { this.root.classList.toggle('rm', !!this.settings.reducedMotion); }
  _say(text) { this.n.live.textContent = text || ''; }

  applyLang() {
    const lang = this.lang;
    this.root.dataset.lang = lang;
    this._skipWords();
    this._cardWords();
    this.hud.setLang(lang);
    this.touch.setLang(lang);
    this.menus.setLang(lang);
    const stageKey = this.w.loadStage === 'shaders' ? 'loadingShaders' : this.w.loadStage === 'ready' ? 'loadingReady' : 'loadingAssets';
    if (this.n.loadText) this.n.loadText.textContent = this.t(stageKey);
  }

  _setting(key, value) {
    if (key === 'lang') value = normalizeLang(value);
    else if (key === 'challengeMode') value = normalizeChallengeMode(value);
    else if (key === 'modifiers') value = sanitizeModifiers(value);

    this.settings[key] = value; this.saved[key] = value;
    try { window.localStorage.setItem(STORE, JSON.stringify(this.saved)); } catch (e) { /* no storage */ }
    if (key === 'reducedMotion') this._motion();
    if (key === 'lang') this.applyLang();
    if (key === 'challengeMode') {
      this.menus._rebuildAll();
      this.menus.refresh();
    }
    this.emit({ type: 'setting', key, value });
  }

  _sound(kind) {
    const a = this.ctx.audio, name = kind === 'move' ? 'ui_move' : kind === 'back' ? 'ui_back' : kind === 'confirm' ? 'ui_select' : null;
    if (name && a && typeof a.play === 'function') { try { a.play(name); } catch (e) { /* ignore */ } }
  }

  dispose() {
    window.removeEventListener('keydown', this._onKey);
    for (const off of this.offs) if (typeof off === 'function') off();
    if (this._walk) { this._walk(); this._walk = null; }
    this.menus.dispose(); this.touch.dispose(); this.hud.dispose();
    this.root.innerHTML = ''; this.root.classList.remove('evs', 'rm', 'first', 'still', 'upright');
    delete this.root.dataset.screen; delete this.root.dataset.input; delete this.root.dataset.lang;
    for (const v of ['--sl', '--st', '--sr', '--sb']) this.root.style.removeProperty(v);
    this.listeners.length = 0;
    removeStyle();
  }
}
