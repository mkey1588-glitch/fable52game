// The screens with choices on them: the title, the pause (with its controls card), the options, the Boss Trial
// modifiers screen, a confirmation prompt, and the end / Post-Battle Telemetry Debrief card.
import { glyphsFor, esc } from './glyphs.js';
import { CHAPTER_LIST, chapterEntry } from '../core/chapters.js';
import { mountLogo } from './logo.js';
import { t, chapterPlace } from '../core/i18n.js';
import {
  TRIAL_PRESETS,
  TRIAL_PRESET_IDS,
  presetForModifiers,
  sanitizeModifiers,
  formatTime,
} from '../core/v2state.js';

export const TEXT = {
  begin: 'Begin', options: 'Options', resume: 'Resume', restart: 'Start the fight again', toTitle: 'Return to the title',
  paused: 'Paused', back: 'Back', thanks: 'Thank you for playing.',
  askRestart: 'Start the fight again?', askRestartYes: 'Start again', askTitle: 'Return to the title?', askTitleYes: 'Return to the title',
  askNote: 'This fight will be lost.', askNo: 'Keep fighting',
  keys: 'Keyboard and mouse', pad: 'Gamepad', or: 'or', touch: 'On the screen',
  choose: 'Choose', adjust: 'Adjust', select: 'Select', goBack: 'Back',
};

export const CONTROLS = [
  ['Move', 'move', 'ctl_move'],
  ['Turn the camera', 'look', 'ctl_look'],
  ['Lock on, and off', 'lock', 'ctl_lock'],
  ['Light attack', 'attack', 'ctl_attack'],
  ['Heavy attack; hold to charge', 'heavy', 'ctl_heavy'],
  ['Block; hold', 'block', 'ctl_block'],
  ['Roll; hold to sprint', 'roll', 'ctl_roll'],
  ['Jump', 'jump', 'ctl_jump'],
  ['Drink from a flask', 'heal', 'ctl_heal'],
  ['Pause', 'pause', 'ctl_pause'],
];

const TOUCH_HOW = { move: 'touch_how_move', look: 'touch_how_look' };
const LEGEND = [
  ['move', 'leg_move'], ['look', 'leg_look'], ['attack', 'leg_attack'], ['block', 'leg_block'],
  ['roll', 'leg_roll'], ['jump', 'leg_jump'], ['lock', 'leg_lock'], ['heal', 'leg_heal'],
];

export const OPTIONS = [
  { key: 'music', labelKey: 'opt_music', kind: 'slider', min: 0, max: 1, step: 0.05, show: (v) => String(Math.round(v * 100)) },
  { key: 'sfx', labelKey: 'opt_sfx', kind: 'slider', min: 0, max: 1, step: 0.05, show: (v) => String(Math.round(v * 100)) },
  { key: 'voice', labelKey: 'opt_voice', kind: 'slider', min: 0, max: 1, step: 0.05, show: (v) => String(Math.round(v * 100)) },
  { key: 'sensitivity', labelKey: 'opt_sensitivity', kind: 'slider', min: 0.2, max: 2, step: 0.1, show: (v) => v.toFixed(1) },
  { key: 'invertY', labelKey: 'opt_invertY', kind: 'choice', values: [false, true], nameKeys: ['opt_off', 'opt_on'] },
  { key: 'quality', labelKey: 'opt_quality', kind: 'choice', values: ['low', 'medium', 'high', 'ultra'], nameKeys: ['q_low', 'q_medium', 'q_high', 'q_ultra'] },
  { key: 'reducedMotion', labelKey: 'opt_reducedMotion', kind: 'choice', values: [false, true], nameKeys: ['opt_off', 'opt_on'] },
  { key: 'challengeMode', labelKey: 'opt_challengeMode', kind: 'choice', values: ['pilgrim', 'hardcore'], nameKeys: ['mode_pilgrim', 'mode_hardcore'] },
  { key: 'lang', labelKey: 'opt_lang', kind: 'choice', values: ['en', 'zh'], nameKeys: ['langName', 'langNameAlt'] },
];

const TRIAL_ROWS = [
  { key: 'preset', labelKey: 'trialPreset', kind: 'choice', values: TRIAL_PRESET_IDS, nameKeys: TRIAL_PRESET_IDS.map((id) => 'preset_' + id) },
  { key: 'doubleParry', labelKey: 'mod_doubleParry', kind: 'choice', values: [false, true], nameKeys: ['opt_off', 'opt_on'] },
  { key: 'noRescue', labelKey: 'mod_noRescue', kind: 'choice', values: [false, true], nameKeys: ['opt_off', 'opt_on'] },
  { key: 'acceleratedAggression', labelKey: 'mod_acceleratedAggression', kind: 'choice', values: [false, true], nameKeys: ['opt_off', 'opt_on'] },
];

const PANELS = ['title', 'pause', 'ask', 'options', 'trial', 'end'];
const GUARD_MS = 280;
const LEAVE_MS = 400;
const RETURN_MS = 700;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

export class Menus {
  constructor(ui, parent) {
    this.ui = ui; this.panel = null; this.from = 'title'; this.trialFrom = 'title'; this.device = 'keys';
    this.sel = 0; this.pauseSel = 0; this.items = []; this.closing = null; this.closeAt = 0; this.openedAt = 0; this.returnAt = 0;
    this.down = new Set(); this.pa = this.pb = this.ps = false; this.pdir = ''; this.prep = 0;
    this.raf = 0; this.drag = null; this._pad = { x: 0, y: 0, a: false, b: false, s: false, any: false };
    this.askWhat = null;
    this.debrief = null;

    const el = this.el = document.createElement('div'); el.className = 'evs-menus';
    el.innerHTML = `
      <div class="evs-veil vt"></div><div class="evs-veil vp"></div><div class="evs-veil ve"></div>
      <section class="evs-panel evs-title" data-p="title">
        <div class="evs-spot"><div class="logo"></div></div>
        <nav class="evs-list" role="menu"></nav>
        <p class="evs-legend"></p>
      </section>
      <section class="evs-panel evs-pause" data-p="pause">
        <div class="col"><h2></h2><nav class="evs-list" role="menu"></nav></div>
        <div class="evs-card"></div>
        <p class="evs-keys"></p>
      </section>
      <section class="evs-panel evs-ask" data-p="ask">
        <div class="col"><h2></h2><p class="note"></p><nav class="evs-list" role="menu"></nav></div>
        <p class="evs-keys"></p>
      </section>
      <section class="evs-panel evs-options" data-p="options">
        <div class="col"><h2></h2><div class="evs-rows" role="menu"></div></div>
        <p class="evs-keys"></p>
      </section>
      <section class="evs-panel evs-trial" data-p="trial">
        <div class="col"><h2></h2><p class="note"></p><div class="evs-rows" role="menu"></div></div>
        <p class="evs-keys"></p>
      </section>
      <section class="evs-panel evs-end" data-p="end">
        <div class="logo"></div>
        <div class="evs-debrief"></div>
        <p class="thanks"></p>
        <nav class="evs-list" role="menu"></nav>
      </section>`;
    parent.appendChild(el);
    const q = (s) => el.querySelector(s);
    this.n = {
      title: q('.evs-title'), pause: q('.evs-pause'), ask: q('.evs-ask'), options: q('.evs-options'), trial: q('.evs-trial'), end: q('.evs-end'),
      legend: q('.evs-legend'), card: q('.evs-card'), askQ: q('.evs-ask h2'), askNote: q('.evs-ask .note'),
      pauseH: q('.evs-pause h2'), optH: q('.evs-options h2'), trialH: q('.evs-trial h2'), trialNote: q('.evs-trial .note'),
      debrief: q('.evs-end .evs-debrief'), thanks: q('.evs-end .thanks'),
    };
    mountLogo(q('.evs-title .logo')); mountLogo(q('.evs-end .logo'));

    this.built = {};
    this._rebuildAll();

    // ---- listening
    this._onKey = (e) => this._key(e);
    this._onKeyUp = (e) => this.down.delete(e.code);
    this._onBlur = () => { this.down.clear(); this.drag = null; };
    window.addEventListener('keydown', this._onKey);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
    const itemAt = (e) => { const it = e.target.closest ? e.target.closest('.it') : null; return it && it.parentNode === this._host() ? it : null; };
    el.addEventListener('mousemove', (e) => {
      if (!this.panel || this.closing || this.returnAt || (!e.movementX && !e.movementY)) return;
      const it = itemAt(e); if (it) this._select(+it.dataset.i);
      this._device('keys');
    });
    el.addEventListener('click', (e) => {
      if (!this.panel || this.closing || this.returnAt || this._guarded()) return;
      const it = itemAt(e); if (!it) return;
      this._select(+it.dataset.i);
      const item = this.items[this.sel], word = e.target.closest('.ch b');
      if (item.row) {
        if (word) this._set(item.row, item.row.values[+word.dataset.v]);
        else if (item.row.kind === 'choice' && this._byFinger()) this._step(item.row, 1, true);
        return;
      }
      this._confirm();
    });
    el.addEventListener('pointerdown', (e) => {
      const tr = e.target.closest ? e.target.closest('.sl') : null; if (!tr || this.panel !== 'options' || this.closing) return;
      const it = tr.closest('.it'); this._select(+it.dataset.i);
      this.drag = { tr, row: this.items[this.sel].row };
      if (tr.setPointerCapture) { try { tr.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } }
      this._dragTo(e.clientX); e.preventDefault();
    });
    el.addEventListener('pointermove', (e) => { if (this.drag) this._dragTo(e.clientX); });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    const drop = () => { this.drag = null; };
    el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
    this._loop = () => this._frame();
  }

  _lang() { return this.ui.lang || 'en'; }
  _tr(key) { return t(this._lang(), key); }

  _buildSpec() {
    const lang = this._lang();
    const quiet = (fn) => { fn.quiet = true; return fn; };
    const go = (name) => () => this.ui.showScreen(name);
    const leave = (type, extra) => quiet(() => this.leave({ type, ...(extra || {}) }));
    const here = (this.ui.ctx && this.ui.ctx.chapter) || chapterEntry(typeof location !== 'undefined' ? new URLSearchParams(location.search) : null);
    const others = CHAPTER_LIST.filter((c) => c.id !== here.id).map((c) => [chapterPlace(lang, c.id, c.place), quiet(() => this.leave({ type: 'chapter', id: c.id }))]);

    const modeVal = this.ui.settings.challengeMode === 'hardcore' ? 'hardcore' : 'pilgrim';
    const modeLabel = `${this._tr('opt_challengeMode')}: ${this._tr(modeVal === 'hardcore' ? 'mode_hardcore_short' : 'mode_pilgrim_short')}`;
    const toggleMode = () => {
      const next = this.ui.settings.challengeMode === 'hardcore' ? 'pilgrim' : 'hardcore';
      this.ui._setting('challengeMode', next);
      this._rebuildAll();
      this.refresh();
    };
    const toggleLang = () => {
      const next = this._lang() === 'zh' ? 'en' : 'zh';
      this.ui._setting('lang', next);
    };

    this.spec = {
      title: {
        list: [
          [this._tr('begin'), leave('play')],
          [this._tr('bossTrial'), go('trial')],
          ...others,
          [modeLabel, toggleMode],
          [this._tr('langButton'), toggleLang],
          [this._tr('options'), go('options')],
        ],
        start: leave('play'),
      },
      pause: {
        list: [
          [this._tr('resume'), leave('resume')],
          [this._tr('restart'), () => this.ask('restart')],
          [this._tr('bossTrial'), go('trial')],
          [this._tr('langButton'), toggleLang],
          [this._tr('options'), go('options')],
          [this._tr('toTitle'), () => this.ask('title')],
        ],
        back: leave('resume'),
        start: leave('resume'),
      },
      ask: { list: [], back: () => this.open('pause') },
      options: { rows: OPTIONS, list: [[this._tr('back'), quiet(() => this.back())]], back: () => this.ui.showScreen(this.from) },
      trial: {
        rows: TRIAL_ROWS,
        list: [
          [this._tr('trialBegin'), quiet(() => this.leave({ type: 'playTrial', modifiers: sanitizeModifiers(this.ui.settings.modifiers) }))],
          [this._tr('trialReset'), () => this._resetTrial()],
          [this._tr('back'), quiet(() => this.back())],
        ],
        back: () => this.ui.showScreen(this.trialFrom === 'end' ? 'end' : this.trialFrom === 'pause' ? 'pause' : 'title'),
      },
      end: {
        list: [
          [this._tr('debriefAgain'), leave('restart')],
          [this._tr('debriefTrial'), go('trial')],
          [this._tr('toTitle'), leave('title')],
        ],
        start: leave('title'),
      },
    };
  }

  _resetTrial() {
    this.ui._setting('modifiers', { doubleParry: false, noRescue: false, acceleratedAggression: false });
    this.refresh();
  }

  _rebuildAll() {
    const curPanel = this.panel;
    const curSel = this.sel;
    this._buildSpec();
    this.n.pauseH.textContent = this._tr('paused');
    this.n.optH.textContent = this._tr('options');
    this.n.trialH.textContent = this._tr('trialTitle');
    this.n.trialNote.textContent = this._tr('trialSubtitle');
    this.n.thanks.textContent = this._tr('thanks');
    this.n.title.style.setProperty('--more', String(Math.max(0, this.spec.title.list.length - 2)));
    for (const name of ['title', 'pause', 'options', 'trial', 'end']) this._build(name);
    if (this.askWhat) this._populateAsk(this.askWhat);
    this._renderDebrief();
    this._card();
    this._legends();
    if (curPanel && this.built[curPanel]) {
      this.items = this.built[curPanel].items;
      this._select(Math.min(curSel, Math.max(0, this.items.length - 1)), true);
    }
  }

  setLang() {
    this._rebuildAll();
    this.refresh();
  }

  setDebrief(debrief) {
    this.debrief = debrief || null;
    this._renderDebrief();
  }

  _renderDebrief() {
    const host = this.n.debrief;
    if (!host) return;
    const d = this.debrief;
    if (!d) { host.innerHTML = ''; host.classList.remove('on'); return; }
    const m = d.modifiers || {};
    const mods = [];
    if (m.doubleParry) mods.push(this._tr('preset_parry_practice'));
    if (m.noRescue) mods.push(this._tr('preset_no_rescue'));
    if (m.acceleratedAggression) mods.push(this._tr('preset_accelerated'));
    const modText = mods.length ? mods.join(' · ') : this._tr('debriefNone');
    const modeText = this._tr(d.challengeMode === 'hardcore' ? 'mode_hardcore' : 'mode_pilgrim');
    const best = d.chapterBest && d.chapterBest.bestRank
      ? `${d.chapterBest.bestRank} · ${formatTime(d.chapterBest.bestTimeSec || 0)}`
      : `${d.rank} · ${formatTime(d.clearTime)}`;

    host.innerHTML = `
      <div class="d-head">
        <div class="d-title">${esc(this._tr('debriefTitle'))}</div>
        <div class="evs-rank r-${esc(d.rank)}">
          <span class="rk-lb">${esc(this._tr('debriefRank'))}</span>
          <strong class="rk-val">${esc(d.rank)}</strong>
          ${d.isNewBest ? `<em class="rk-new">${esc(this._tr('debriefNewBest'))}</em>` : ''}
        </div>
      </div>
      <div class="d-grid">
        <div><span>${esc(this._tr('debriefClearTime'))}</span><b>${esc(formatTime(d.clearTime))}</b></div>
        <div><span>${esc(this._tr('debriefHitsTaken'))}</span><b>${esc(String(d.hitsTaken))}</b></div>
        <div><span>${esc(this._tr('debriefParries'))}</span><b>${esc(String(d.parriesLanded))}</b></div>
        <div><span>${esc(this._tr('debriefRescues'))}</span><b>${esc(String(d.rescueCount))}</b></div>
        <div><span>${esc(this._tr('debriefMode'))}</span><b>${esc(modeText)}</b></div>
        <div><span>${esc(this._tr('debriefBest'))}</span><b>${esc(best)}</b></div>
        <div class="wide"><span>${esc(this._tr('debriefModifiers'))}</span><b>${esc(modText)}</b></div>
      </div>`;
    host.classList.add('on');
  }

  // ------------------------------------------------------------------ building

  _build(name) {
    const sp = this.spec[name], panel = this.n[name], items = [];
    const host = panel.querySelector(sp.rows ? '.evs-rows' : '.evs-list');
    let html = '';
    if (sp.rows) {
      for (const row of sp.rows) {
        const i = items.length; items.push({ row });
        const label = row.labelKey ? this._tr(row.labelKey) : row.label;
        const ctl = row.kind === 'slider'
          ? `<span class="sl"><i class="fl"></i><i class="kw"><i class="kn"></i></i></span><span class="val"></span>`
          : `<span class="ch">${row.nameKeys.map((nk, v) => `<b data-v="${v}">${esc(this._tr(nk))}</b>`).join('')}</span>`;
        html += `<div class="it ${row.kind}" role="menuitem" data-i="${i}"><span class="lb">${esc(label)}</span>${ctl}</div>`;
      }
    }
    for (const [label, act] of sp.list) {
      const i = items.length; items.push({ act });
      html += `<div class="it${sp.rows ? ' act' : ''}" role="menuitem" data-i="${i}"><span class="lb">${esc(label)}</span></div>`;
    }
    host.innerHTML = html;
    for (let i = 0; i < items.length; i++) items[i].el = host.children[i];
    this.built[name] = { items, host };
    if (sp.rows) for (const it of items) if (it.row) this._paint(it);
  }

  _card() {
    let rows = '';
    for (const [, action, key] of CONTROLS) {
      const alt = glyphsFor(action, 'keys', 'alt'), how = TOUCH_HOW[action];
      rows += `<tr><td>${esc(this._tr(key))}</td><td class="k">${glyphsFor(action, 'keys')}${alt ? `<em>${esc(this._tr('or'))}</em>${alt}` : ''}</td><td class="p">${glyphsFor(action, 'pad')}</td>` +
        `<td class="t">${glyphsFor(action, 'touch')}${how ? `<span>${esc(this._tr(how))}</span>` : ''}</td></tr>`;
    }
    this.n.card.innerHTML = `<table><thead><tr><th></th><th class="k">${esc(this._tr('keys'))}</th><th class="p">${esc(this._tr('pad'))}</th><th class="t">${esc(this._tr('touch'))}</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  _legends() {
    const d = this.device, e = (action, label) => `<span class="e">${glyphsFor(action, d)}${esc(label)}</span>`;
    this.n.legend.innerHTML = LEGEND.map(([a, key]) => e(a, this._tr(key))).join('');
    const line = (adjust) => (d === 'touch' ? '' : e('choose', this._tr('choose')) + (adjust ? e('adjust', this._tr('adjust')) : '') + e('confirm', this._tr('select')) + e('back', this._tr('goBack')));
    this.n.pause.querySelector('.evs-keys').innerHTML = line(false);
    this.n.ask.querySelector('.evs-keys').innerHTML = line(false);
    this.n.options.querySelector('.evs-keys').innerHTML = line(true);
    this.n.trial.querySelector('.evs-keys').innerHTML = line(true);
    this.el.dataset.device = d;
  }
  _device(d) { if (d !== this.device) { this.device = d; this._legends(); } }

  // ------------------------------------------------------------------ opening and closing

  open(name) {
    name = name || null;
    const was = this.panel;
    if (name === was && !this.closing && !this.returnAt) return;
    if (name === 'options' && was !== 'options') this.from = was === 'pause' || was === 'ask' ? 'pause' : 'title';
    if (name === 'trial' && was !== 'trial') this.trialFrom = was === 'pause' || was === 'end' ? was : 'title';
    if (was === 'pause') this.pauseSel = this.sel;
    this.closing = null; this.returnAt = 0; this.drag = null; this.el.classList.remove('leaving');
    this.panel = name;
    for (const k of PANELS) this.n[k].classList.toggle('cur', k === name);
    this.el.classList.toggle('open', !!name);
    if (name) this.el.dataset.panel = name; else delete this.el.dataset.panel;
    if (!name) { this.items = []; return; }
    this.items = this.built[name].items;
    let sel = 0;
    if (name === 'ask') sel = 1;
    else if (name === 'pause' && (was === 'options' || was === 'ask' || was === 'trial')) sel = this.pauseSel;
    else if (name === 'title' && was === 'options') sel = this.spec.title.list.length - 1;
    if (name === 'options' || name === 'trial') this.refresh();
    this._select(sel, true);
    this.openedAt = performance.now(); this._prime(); this._run();
    this._device(this.ui.inputDevice());
  }

  _populateAsk(what) {
    const go = (type) => { const fn = () => this.leave({ type }); fn.quiet = true; return fn; };
    const yes = what === 'restart' ? [this._tr('askRestartYes'), go('restart')] : [this._tr('askTitleYes'), go('title')];
    this.n.askQ.textContent = this._tr(what === 'restart' ? 'askRestart' : 'askTitle');
    this.n.askNote.textContent = this._tr('askNote');
    this.spec.ask.list = [yes, [this._tr('askNo'), () => this.open('pause')]];
    this._build('ask');
  }

  ask(what) {
    this.askWhat = what;
    this._populateAsk(what);
    this.open('ask');
  }

  leave(evt) {
    if (this.closing) return;
    if (this._byFinger() && evt && (evt.type === 'play' || evt.type === 'playTrial' || evt.type === 'resume' || evt.type === 'restart')) this.ui.touch.gesture();
    this.closing = evt; this.closeAt = performance.now() + LEAVE_MS; this.el.classList.add('leaving'); this._run();
  }

  back() { const sp = this.spec[this.panel]; if (sp && sp.back) { if (!sp.back.quiet) this.ui._sound('back'); sp.back(); } }

  _byFinger() { const t = this.ui.touch; return !!t && this.device === 'touch' && performance.now() - t.fingerAt < 1000; }
  _host() { const b = this.built[this.panel]; return b ? b.host : null; }
  _guarded() { return performance.now() - this.openedAt < GUARD_MS; }

  // ------------------------------------------------------------------ choosing

  _select(i, quiet) {
    const n = this.items.length; if (!n) return;
    i = ((i % n) + n) % n;
    if (i === this.sel && !quiet) return;
    for (let k = 0; k < n; k++) {
      const on = k === i, e = this.items[k].el;
      e.classList.toggle('on', on);
      if (on) e.setAttribute('aria-current', 'true'); else e.removeAttribute('aria-current');
    }
    this.sel = i;
    if (!quiet) this.ui._sound('move');
  }
  _move(d) { this._select(this.sel + d); }
  _confirm() {
    const it = this.items[this.sel]; if (!it) return;
    if (it.row) { if (it.row.kind === 'choice') this._step(it.row, 1, true); return; }
    if (!it.act.quiet) this.ui._sound('confirm');
    it.act();
  }
  _adjust(d) { const it = this.items[this.sel]; if (it && it.row) this._step(it.row, d, false); }

  _rowValue(row) {
    if (this.panel === 'trial' || TRIAL_ROWS.includes(row)) {
      const m = sanitizeModifiers(this.ui.settings.modifiers);
      if (row.key === 'preset') return presetForModifiers(m);
      return !!m[row.key];
    }
    return this.ui.settings[row.key];
  }

  _step(row, d, wrap) {
    const cur = this._rowValue(row);
    if (row.kind === 'slider') {
      const n = Math.round((cur - row.min) / row.step) + d, max = Math.round((row.max - row.min) / row.step);
      this._set(row, row.min + Math.max(0, Math.min(max, n)) * row.step);
    } else {
      let idx = row.values.indexOf(cur);
      if (idx < 0) idx = 0;
      let i = idx + d; const n = row.values.length;
      i = wrap ? ((i % n) + n) % n : Math.max(0, Math.min(n - 1, i));
      this._set(row, row.values[i]);
    }
  }

  _set(row, value) {
    if (row.kind === 'slider') value = +value.toFixed(3);
    if (TRIAL_ROWS.includes(row)) {
      let next = sanitizeModifiers(this.ui.settings.modifiers);
      if (row.key === 'preset') {
        const p = TRIAL_PRESETS[value];
        if (!p) return;
        next = Object.assign({}, p.modifiers);
      } else {
        if (next[row.key] === !!value) return;
        next[row.key] = !!value;
      }
      this.ui._setting('modifiers', next);
      this.refresh();
      this.ui._sound('adjust');
      return;
    }
    if (this.ui.settings[row.key] === value) return;
    this.ui._setting(row.key, value);
    this.refresh();
    this.ui._sound('adjust');
  }

  _dragTo(x) {
    const d = this.drag, r = d.tr.getBoundingClientRect(), row = d.row;
    const f = clamp01((x - r.left) / Math.max(1, r.width)), steps = Math.round((row.max - row.min) / row.step);
    this._set(row, row.min + Math.round(f * steps) * row.step);
  }

  _paint(it) {
    const row = it.row, v = this._rowValue(row), e = it.el;
    if (row.kind === 'slider') {
      e.querySelector('.sl').style.setProperty('--v', clamp01((v - row.min) / (row.max - row.min)).toFixed(4));
      e.querySelector('.val').textContent = row.show(v);
    } else {
      const words = e.querySelectorAll('.ch b'), cur = row.values.indexOf(v);
      for (let i = 0; i < words.length; i++) words[i].classList.toggle('cur', i === cur);
    }
  }

  refresh() {
    for (const it of this.built.options.items) if (it.row) this._paint(it);
    if (this.built.trial) for (const it of this.built.trial.items) if (it.row) this._paint(it);
  }

  // ------------------------------------------------------------------ keyboard and gamepad

  _key(e) {
    this.down.add(e.code);
    if (!this.panel || this.closing || this.returnAt || e.metaKey || e.ctrlKey || e.altKey) return;
    const c = e.code; let used = true;
    if (c === 'ArrowUp' || c === 'KeyW') this._move(-1);
    else if (c === 'ArrowDown' || c === 'KeyS') this._move(1);
    else if (c === 'Tab') this._move(e.shiftKey ? -1 : 1);
    else if (c === 'ArrowLeft' || c === 'KeyA') this._adjust(-1);
    else if (c === 'ArrowRight' || c === 'KeyD') this._adjust(1);
    else if (c === 'Enter' || c === 'NumpadEnter' || c === 'Space') { if (!e.repeat && !this._guarded()) this._confirm(); }
    else if (c === 'Escape' || c === 'Backspace') { if (!e.repeat && !this._guarded()) this.back(); }
    else used = false;
    if (used) { e.preventDefault(); this._device('keys'); }
  }

  _readPad() {
    const out = this._pad; out.x = out.y = 0; out.a = out.b = out.s = out.any = false;
    let pads = null;
    try { pads = navigator.getGamepads ? navigator.getGamepads() : null; } catch (e) { pads = null; }
    if (!pads) return out;
    for (let i = 0; i < pads.length; i++) {
      const p = pads[i]; if (!p || !p.connected) continue;
      const bt = p.buttons, ax = p.axes, on = (k) => !!(bt[k] && bt[k].pressed), sx = ax[0] || 0, sy = ax[1] || 0;
      if (on(12) || sy < -0.55) out.y = -1; else if (on(13) || sy > 0.55) out.y = 1;
      if (on(14) || sx < -0.55) out.x = -1; else if (on(15) || sx > 0.55) out.x = 1;
      out.a = on(0); out.b = on(1); out.s = on(9);
      out.any = out.a || out.b || out.s || !!out.x || !!out.y;
      break;
    }
    return out;
  }
  _prime() { const p = this._readPad(); this.pa = p.a; this.pb = p.b; this.ps = p.s; this.pdir = p.y ? (p.y < 0 ? 'u' : 'd') : p.x ? (p.x < 0 ? 'l' : 'r') : ''; this.prep = Infinity; }

  _run() { if (!this.raf) this.raf = requestAnimationFrame(this._loop); }
  _frame() {
    this.raf = 0;
    if (this.ui.syncDevice) this.ui.syncDevice();
    const now = performance.now(), p = this._readPad();
    if (this.closing) {
      if (now >= this.closeAt || (!this.down.size && !p.a && !p.b && !p.s)) {
        const evt = this.closing;
        this.closing = null; this.returnAt = now + RETURN_MS;
        this.ui.emit(evt);
      }
    } else if (this.returnAt) {
      if (now >= this.returnAt) { this.returnAt = 0; this.el.classList.remove('leaving'); this.openedAt = now; this._prime(); }
    } else if (this.panel) {
      if (p.any) this._device('pad');
      const ok = !this._guarded();
      if (p.a && !this.pa && ok) this._confirm();
      else if (p.b && !this.pb && ok) this.back();
      else if (p.s && !this.ps && ok) { const sp = this.spec[this.panel]; if (sp && sp.start) sp.start(); }
      const dir = p.y ? (p.y < 0 ? 'u' : 'd') : p.x ? (p.x < 0 ? 'l' : 'r') : '';
      if (dir !== this.pdir) { this.pdir = dir; this.prep = now + 380; if (dir) this._padDir(dir); }
      else if (dir && now >= this.prep) { this.prep = now + (dir === 'l' || dir === 'r' ? 70 : 130); this._padDir(dir); }
      this.pa = p.a; this.pb = p.b; this.ps = p.s;
    }
    if (this.panel || this.closing) this._run();
  }
  _padDir(d) { if (d === 'u') this._move(-1); else if (d === 'd') this._move(1); else this._adjust(d === 'l' ? -1 : 1); }

  dispose() {
    if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0;
    window.removeEventListener('keydown', this._onKey); window.removeEventListener('keyup', this._onKeyUp); window.removeEventListener('blur', this._onBlur);
    this.el.remove();
  }
}
