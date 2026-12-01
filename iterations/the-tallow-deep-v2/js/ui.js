/* =====================================================================
   THE TALLOW DEEP V2 — USER INTERFACE MODULE
   Complete real-time ZH/EN localization, Floor 1 30s onboarding guide,
   pointerlockerror fallback banner, Wick-Eater visual heartbeat &
   directional sonar edge ripples, Daily Descent + 3 Starting Classes &
   3 Starting Relics selector, and rich localStorage statistics views.
   ===================================================================== */
import {
  VERSION, CELL, TAU, FINAL_FLOOR, clamp, smooth, angDiff, roman,
  escapeHTML, fmtTime, FX, SETTINGS, BINDS, DEFAULT_BINDS, BIND_LABELS,
  saveSettings, resetSettings, keyLabel, actKey, kb, once, Input, Touch, $, h, Store
} from './core.js';
import { G, Svc } from './bus.js';
import { ZONES, FLOORS, zoneOf, C_SOLID, C_ROOM, C_CORR, C_DOOR, C_STAIRS, DIRS } from './level.js';
import {
  ITEMS, WEAPONS, RELICS, RELIC_BY_ID, STARTER_RELICS, BOONS, ATTRS, CLASSES, DIFFS,
  ENEMIES, NOTES, NOTE_BY_ID, ACHIEVEMENTS, UPGRADES, Icons, weaponLine, weaponDesc, dailySeed, parseCustomSeed
} from './data.js';
import {
  t, getLang, setLang, isZh, onLangChange, resolvePilgrimName, locBindLabel, locZone, locFloor, locItem,
  locWeaponName, locRelic, locBoon, locAttr, locClass, locDiff, locOmen, locEnemy,
  locEnemyDisplayName, locNote, locAch, locUpgrade, locShrine, locCause, formatFloorOrder
} from './i18n.js';
import { R } from './renderer.js';
import { lightLevelAt, Pickup, rollBoons } from './world.js';
import { Sfx } from './audio.js';
import { Meta } from './meta.js';

function copyTextFallback(str) {
  try {
    const ta = document.createElement('textarea');
    ta.value = str;
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  } catch (e) { }
}
function copyText(str) {
  if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(str).catch(() => copyTextFallback(str));
  }
  return Promise.resolve(copyTextFallback(str));
}
function formatRunReport(sum) {
  const cname = CLASSES[sum.cls] ? locClass(sum.cls, CLASSES[sum.cls]).name : (sum.cls || '');
  const rname = sum.startRelic && RELIC_BY_ID[sum.startRelic] ? locRelic(RELIC_BY_ID[sum.startRelic]).name : '';
  const pname = resolvePilgrimName(sum.nameIdx, sum.name);
  const outcome = sum.won ? t('recOutcomeWin') : t('recOutcomeDead');
  const tag = sum.daily ? `[${t('recDailyTag')}] ` : '';
  return `${tag}${t('gameTitleFull')} · ${outcome}\n${pname} (${cname}${rname ? ' / ' + rname : ''})\n${t('deadStats').floor}: ${roman(sum.floor)} · Lv.${sum.level} · ${t('deadStats').kills}: ${sum.kills} · ${t('deadStats').time}: ${fmtTime(sum.time)}\n${t('statSeed')}: ${sum.seedLabel || '—'}`;
}

export const UI = {
  cur: null, stack: [], last: {}, floatPool: [], hpPool: [], hintQ: [], hintEl: null,
  _screenState: null,
  sonarWaves: [],
  heartPulse: 0,
  _senseCv: null,
  _senseCtx: null,
  _obRenderedKey: '',

  init() {
    this.hudEl = $('hud');
    this._senseCv = $('sense-canvas');
    if (this._senseCv) this._senseCtx = this._senseCv.getContext('2d');

    document.addEventListener('mouseover', e => {
      const b = e.target.closest && e.target.closest('.btn,.card,.ccard,.rcard,.icard,.tab,.note-li');
      if (b && b !== this._hov && this.cur) { this._hov = b; Sfx.play('uiHover'); }
    });
    document.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('.btn,.card,.ccard,.rcard,.tab');
      if (b && this.cur) Sfx.play('uiClick');
    });
    addEventListener('keydown', e => this.navKey(e));

    // Language switcher pill
    const ls = $('lang-switch');
    if (ls) {
      ls.querySelectorAll('button[data-lang]').forEach(btn => {
        btn.onclick = (ev) => {
          ev.stopPropagation();
          setLang(btn.dataset.lang);
          Sfx.play('uiClick');
        };
      });
    }

    onLangChange(() => {
      this.applyStaticI18n();
      Touch.refreshLabels();
      this.refreshCurrentScreen();
      if (Svc.Game?.state === 'play') {
        this.stats(true); this.weapon(); this.belt(); this.objective();
        this.updateOnboarding(true);
        this.updateLockHint(true);
      }
    });

    this.mapCanvas = document.createElement('canvas');
    this.mapCanvas.id = 'map-canvas';
    this.applyStaticI18n();
  },

  applyStaticI18n() {
    const lang = getLang();
    document.documentElement.lang = lang;
    document.title = lang === 'zh' ? '烛油深渊 · The Tallow Deep' : 'The Tallow Deep';
    const ls = $('lang-switch');
    if (ls) ls.querySelectorAll('button[data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
    const setText = (id, key) => { const el = $(id); if (el) el.textContent = t(key); };
    setText('h-hp-lbl', 'hudVitality');
    setText('h-san-lbl', 'hudSanity');
    setText('h-lvl-lbl', 'hudLevel');
    setText('load-title', 'gameTitleFull');
    setText('err-title', 'errTitle');
    setText('err-reload', 'btnReload');
    const pa = $('press-any'); if (pa) pa.textContent = t('pressAny');
    const ew = $('epilepsy-warn'); if (ew) ew.innerHTML = t('epilepsyWarn');
  },

  refreshCurrentScreen() {
    const s = this._screenState;
    if (!s || !this.cur) return;
    switch (s.id) {
      case 'title': this.title(); break;
      case 'class': this.classSelect(s.daily, s.state); break;
      case 'vigil': this.vigil(); break;
      case 'codex': this.codex(s.tab); break;
      case 'howto': this.howto(s.onBack); break;
      case 'credits': this.credits(); break;
      case 'settings': this.settings(s.onBack, s.tab); break;
      case 'pause': this.pause(s.reason); break;
      case 'journal': this.journal(s.tab, s.onBack); break;
      case 'levelup': this.levelUp(); break;
      case 'shop': this.openShop(s.merchant, true); break;
      case 'shrine': this.openShrine(s.shrine, true); break;
      case 'note': this.showNote(s.note, true); break;
      case 'transition': this.transition(s.floor, s.onGo); break;
      case 'dead': this.dead(s.sum); break;
      case 'ending': if (s.endingKind) this.endingText(s.endingKind, s.sum); else this.endingChoice(); break;
      case 'intro': this.intro(s.onDone); break;
      case 'confirm': this.confirm(s.titleKey, s.textKey, s.yes, s.no); break;
    }
  },

  /* ---------------- screens ---------------- */
  open(id, html, opts = {}) {
    for (const el of document.querySelectorAll('.screen.on')) if (el.id !== 'scr-' + id) el.classList.remove('on');
    const el = $('scr-' + id); if (html != null) el.innerHTML = html; el.classList.add('on');
    this.cur = id; this.back = opts.back || null;
    this.focusIdx = -1; setTimeout(() => this.autoFocus(), 30);
    document.body.classList.remove('hide-cursor');
    document.body.classList.toggle('modal-open', id !== 'title' && id !== 'loading');
    const ls = $('lang-switch'); if (ls) ls.classList.remove('hud-quiet');
    return el;
  },
  close() {
    for (const el of document.querySelectorAll('.screen.on')) el.classList.remove('on');
    document.body.classList.remove('modal-open');
    this.cur = null; this.back = null; this._screenState = null;
  },
  autoFocus() { if (Input.lastDevice === 'pad') { const f = this.focusables(); if (f.length) this.setFocus(f[0]); } },
  focusables() {
    if (!this.cur) return [];
    const el = $('scr-' + this.cur);
    return [...el.querySelectorAll('.btn:not([disabled]),.card,.ccard:not(.locked),.rcard,.tab,.icard[data-act],.note-li:not(.locked),.bind,.tog,input[type=range],select')].filter(e => e.offsetParent !== null);
  },
  setFocus(el) {
    for (const e of document.querySelectorAll('.focus')) e.classList.remove('focus');
    if (el) { el.classList.add('focus'); if (el.focus) el.focus({ preventScroll: false }); el.scrollIntoView && el.scrollIntoView({ block: 'nearest' }); }
    this._focus = el;
  },
  moveFocus(dx, dy) {
    const f = this.focusables(); if (!f.length) return;
    const cur = this._focus && f.includes(this._focus) ? this._focus : null;
    if (!cur) { this.setFocus(f[0]); return; }
    const r0 = cur.getBoundingClientRect(), cx = r0.left + r0.width / 2, cy = r0.top + r0.height / 2; let best = null, bs = 1e9;
    for (const e of f) {
      if (e === cur) continue;
      const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      const ddx = x - cx, ddy = y - cy; const along = ddx * dx + ddy * dy; if (along <= 4) continue;
      const perp = Math.abs(ddx * dy) + Math.abs(ddy * dx); const s = along + perp * 2.5;
      if (s < bs) { bs = s; best = e; }
    }
    if (best) { this.setFocus(best); Sfx.play('uiHover'); }
  },
  activate() { const el = this._focus; if (!el) return; if (el.classList.contains('tog')) el.click(); else if (el.tagName !== 'INPUT') el.click(); },
  navKey(e) {
    if (!this.cur || Input.capture) return;
    const k = e.code;
    if (k === 'ArrowUp') { this.moveFocus(0, -1); e.preventDefault(); }
    else if (k === 'ArrowDown') { this.moveFocus(0, 1); e.preventDefault(); }
    else if (k === 'ArrowLeft') { if (this._focus && this._focus.tagName === 'INPUT') return; this.moveFocus(-1, 0); e.preventDefault(); }
    else if (k === 'ArrowRight') { if (this._focus && this._focus.tagName === 'INPUT') return; this.moveFocus(1, 0); e.preventDefault(); }
    else if ((k === 'Enter' || k === 'NumpadEnter') && this._focus) { if (!e.repeat) this.activate(); e.preventDefault(); }
    else if (k === 'Escape' || (k === 'Tab' && this.cur === 'journal') || (k === 'KeyE' && this.cur === 'note') || (k === 'KeyM' && this.cur === 'journal')) {
      if (this.back) { e.preventDefault(); Sfx.play('uiBack'); this.back(); }
    }
  },
  padNav(dt) {
    if (!this.cur) return; const gp = Input.gp; this._padT = (this._padT || 0) - dt;
    const ax = gp.lx || (Input.gpDown(15) ? 1 : Input.gpDown(14) ? -1 : 0), ay = gp.ly || (Input.gpDown(13) ? 1 : Input.gpDown(12) ? -1 : 0);
    if ((Math.abs(ax) > 0.5 || Math.abs(ay) > 0.5) && this._padT <= 0) {
      this._padT = 0.22;
      if (Math.abs(ax) > Math.abs(ay)) this.moveFocus(Math.sign(ax), 0); else this.moveFocus(0, Math.sign(ay));
    }
    if (Math.abs(ax) < 0.3 && Math.abs(ay) < 0.3) this._padT = 0;
    if (Input.gpPressed(0)) this.activate();
    if (Input.gpPressed(1) && this.back) { Sfx.play('uiBack'); this.back(); }
    if (Input.gpPressed(9) && this.cur === 'pause' && this.back) this.back();
    const sr = gp.ry; if (Math.abs(sr) > 0.3) { const el = $('scr-' + this.cur).querySelector('.jbody,.panel'); if (el) el.scrollTop += sr * 600 * dt; }
  },

  /* ---------------- HUD & Spatial Sense ---------------- */
  showHud(on) {
    this.hudEl.classList.toggle('hidden', !on); Touch.show(on);
    if (!on) document.body.classList.remove('onboard-on');
    const ls = $('lang-switch'); if (ls) ls.classList.toggle('hud-quiet', on);
    if (on) {
      this.applyStaticI18n();
      this.stats(true); this.belt(); this.weapon(); this.objective();
      this.updateOnboarding(true);
      this.updateLockHint(true);
    }
  },
  set(id, prop, v) {
    const key = id + prop; if (this.last[key] === v) return; this.last[key] = v;
    const el = $(id); if (!el) return;
    if (prop === 'text') el.textContent = v; else if (prop === 'html') el.innerHTML = v; else el.style[prop] = v;
  },

  stats(force) {
    const P = G.P; if (!P) return; if (force) this.last = {};
    const hp = clamp(P.hp / P.maxHp, 0, 1), sn = clamp(P.sanity / P.maxSan, 0, 1);
    this.set('h-hp', 'width', (hp * 100).toFixed(1) + '%'); this.set('h-hplag', 'width', (hp * 100).toFixed(1) + '%'); this.set('h-hpt', 'text', `${Math.ceil(P.hp)} / ${P.maxHp}`);
    this.set('h-san', 'width', (sn * 100).toFixed(1) + '%'); this.set('h-sanlag', 'width', (sn * 100).toFixed(1) + '%'); this.set('h-sant', 'text', `${Math.ceil(P.sanity)} / ${P.maxSan}`);
    this.set('h-st', 'width', (clamp(P.stamina / P.maxStam, 0, 1) * 100).toFixed(1) + '%');
    this.set('h-oil', 'height', clamp(P.oil, 0, 100).toFixed(1) + '%'); this.set('h-oilt', 'text', `${t('hudOil')} ${Math.ceil(P.oil)}%`);
    const lamp = $('h-lamp'); const off = !P.lanternOn || P.oil <= 0; if (this.last.lampOff !== off) { this.last.lampOff = off; lamp.classList.toggle('off', off); }
    const lowHp = hp < 0.3, lowSan = sn < 0.3;
    if (this.last.lowHp !== lowHp) { this.last.lowHp = lowHp; $('h-hpbar').classList.toggle('low', lowHp); }
    if (this.last.lowSan !== lowSan) { this.last.lowSan = lowSan; $('h-sanbar').classList.toggle('low', lowSan); }
    this.set('h-lvl', 'text', String(P.level)); this.set('h-xp', 'width', (P.xp / P.xpNext * 100).toFixed(1) + '%');
    this.set('h-coins', 'text', t('hudShillings', { n: P.coins }));
    const st = [];
    if (P.pendingLv) st.push(['good', t('hudStatusLevelUp', { k: actKey('journal') })]);
    if (P.burnT > 0) st.push(['bad', t('hudStatusBurning')]);
    if (P.bleedT > 0) st.push(['bad', t('hudStatusBleeding')]);
    if (P.rootT > 0) st.push(['bad', t('hudStatusTrapped')]);
    if (P.stunT > 0) st.push(['bad', t('hudStatusStunned')]);
    if (P.sanity <= 0) st.push(['bad', t('hudStatusMadness')]); else if (sn < 0.35) st.push(['bad', t('hudStatusUnraveling')]);
    if (P.blurT > 0) st.push(['', t('hudStatusLaudanum')]);
    if (P.regenT > 0) st.push(['good', t('hudStatusMending')]);
    if (P.lightHere > 0.3) st.push(['good', t('hudStatusInLight')]);
    if (G.run && G.run.hunterUp) st.push(['bad', t('hudStatusHunted')]);
    this.set('h-status', 'html', st.map(([c, txt]) => `<span class="stat-i ${c}">${txt}</span>`).join(''));
    const w = P.weapon;
    if (w.ranged) this.set('h-wa', 'text', (P.reloadT > 0 ? t('hudReloading') : (P.loaded ? t('hudLoaded') : t('hudEmpty'))) + ` · ${t('hudShotCount', { n: P.inv.shot || 0 })}`);
    else this.set('h-wa', 'text', '');
  },

  weapon() {
    const P = G.P; if (!P) return; const w = P.weapon;
    this.set('h-wn', 'html', `<span class="rar-${w.rarity} in">${escapeHTML(locWeaponName(w))}</span>`);
    this.set('h-ws', 'text', P.ranged ? t('hudSwapHint', { k: actKey('swap'), w: locWeaponName(P.active === 'melee' ? P.ranged : P.melee) }) : '');
    this.stats();
  },

  belt() {
    const P = G.P; if (!P) return; const el = $('h-belt'); let html = '';
    for (let i = 0; i < 4; i++) {
      const k = P.belt[i]; const n = k ? (P.inv[k] || 0) : 0;
      const nm = k ? locItem(k, ITEMS[k]).name : '';
      html += `<div class="slot ${!k || !n ? 'empty' : ''}" id="slot${i}" title="${escapeHTML(nm)}"><span class="k">${escapeHTML(actKey('belt' + (i + 1)))}</span>${k ? `<img src="${Icons.get(k)}" alt="">` : ''}${k ? `<span class="n">${n}</span>` : ''}</div>`;
    }
    if (this.last.belt !== html) {
      this.last.belt = html; el.innerHTML = html;
      for (let i = 0; i < 4; i++) { const s = $('slot' + i); if (s) s.onclick = () => { if (Svc.Game?.state === 'play' && G.P) G.P.useBelt(i); }; }
    }
  },
  beltFlash(i) { const s = $('slot' + i); if (s) { s.classList.remove('flash'); void s.offsetWidth; s.classList.add('flash'); } },
  flashStam() { const e = $('h-st'); if (e) { e.parentElement.style.outline = '1px solid #c33'; setTimeout(() => e.parentElement.style.outline = '', 250); } },

  objective() {
    const L = G.L, P = G.P; if (!L || !P) return; let txt = '', done = false;
    const gate = G.ents.find(e => e.kind === 'gate');
    if (L.objective === 'boss') {
      if (G.boss && G.boss.dead) { txt = t('objBossGutter'); done = true; }
      else txt = G.boss && G.boss.awake ? t('objBossFight') : t('objBossFace');
    } else if (gate && gate.opened) { txt = t('objDescendStair'); done = true; }
    else if (L.objective === 'key') txt = P.hasItem('sextonKey') ? t('objUnlockGate') : t('objFindKey');
    else if (L.objective === 'braziers') {
      const n = G.ents.filter(e => e.kind === 'brazier' && e.ritual && e.lit).length;
      txt = n >= 3 ? t('objOpenGate') : t('objKindleBraziers', { n });
    }
    this.set('h-obj', 'text', txt); $('h-obj').classList.toggle('done', done);
    const fl = locFloor(G.run.floor, FLOORS[G.run.floor]);
    const abyssTag = G.run.floor > FINAL_FLOOR ? ` · ${t('hudAbyssTag', { n: G.run.floor - FINAL_FLOOR })}` : '';
    this.set('h-floor', 'text', t('hudFloorPrefix', { r: roman(G.run.floor), name: fl.name }) + abyssTag);
  },

  hunterTimer(txt) { const el = $('h-hunt'); if (!txt) { el.classList.add('hidden'); return; } el.classList.remove('hidden'); this.set('h-hunt', 'text', txt); },

  stairCue(txt) {
    const el = $('h-stair-cue'); if (!el) return;
    if (!txt) { el.classList.add('hidden'); return; }
    el.classList.remove('hidden'); this.set('h-stair-cue', 'text', txt);
  },

  /* P0: Pointerlock fallback banner (dynamic keybind placeholders) */
  updateLockHint(force = false) {
    const el = $('lockhint'); if (!el) return;
    const P = G.P;
    const lockMiss = Svc.Game?.state === 'play' && !Input.locked && !Touch.enabled && !Svc.Game?.dying && P && !P.dead;
    const err = !!Input.lockError;
    const bindSig = `${actKey('attack')}|${actKey('raise')}|${actKey('lantern')}|${actKey('flare')}|${actKey('pause')}`;
    const key = `${lockMiss}|${err}|${getLang()}|${bindSig}`;
    if (!force && this._lockKey === key) return;
    this._lockKey = key;
    el.classList.toggle('hidden', !lockMiss);
    el.classList.toggle('pl-err', err);
    if (!lockMiss) return;
    if (err) {
      const atkKey = (BINDS.attack || []).find(c => c !== 'Mouse0');
      const sub = t('hudLockErrSub', {
        attack: atkKey ? keyLabel(atkKey) : actKey('attack'), raise: actKey('raise'), lantern: actKey('lantern'),
        flare: actKey('flare'), pause: actKey('pause')
      });
      el.innerHTML = `${escapeHTML(t('hudLockErrTitle'))}<small>${escapeHTML(sub)}</small>`;
    } else {
      el.textContent = t('hudClickLock');
    }
  },

  /* P0: Layer 1 Safe Corridor 30s Lightweight Fading Onboarding Guide (incremental DOM updates) */
  updateOnboarding(force = false) {
    const el = $('onboard-guide'); if (!el) return;
    const run = G.run;
    const ob = run && run.onboard;
    if (!SETTINGS.hints || !run || run.floor !== 1 || !ob || Svc.Game?.state !== 'play') {
      el.classList.add('hidden'); el.classList.remove('on', 'fading');
      document.body.classList.remove('onboard-on');
      return;
    }
    const elapsed = run.floorTime || 0;
    const allDone = !!(ob.raised && ob.snuffed && ob.flared);
    if (allDone && ob.doneAt == null) ob.doneAt = elapsed;
    const endTime = ob.doneAt != null ? Math.min(30, ob.doneAt + 3.2) : 30;
    const rem = Math.max(0, endTime - elapsed);
    if (rem <= 0) {
      el.classList.add('hidden'); el.classList.remove('on', 'fading');
      document.body.classList.remove('onboard-on');
      return;
    }
    el.classList.remove('hidden');
    document.body.classList.add('onboard-on');
    const fading = rem < 2.2;
    el.classList.toggle('on', !fading);
    el.classList.toggle('fading', fading);
    const sec = Math.ceil(rem);
    const pct = clamp((rem / 30) * 100, 0, 100).toFixed(2);
    const structKey = `${getLang()}|${ob.raised ? 1 : 0}|${ob.snuffed ? 1 : 0}|${ob.flared ? 1 : 0}|${allDone ? 1 : 0}`;
    if (force || this._obRenderedKey !== structKey) {
      this._obRenderedKey = structKey;
      this._obLastSec = sec;
      const item = (done, title, keyHtml, desc) =>
        `<div class="ob-item ${done ? 'done' : ''}"><div class="ob-top"><span>${done ? '✓ ' : ''}${escapeHTML(title)}</span>${keyHtml}</div><div class="ob-desc">${escapeHTML(desc)}</div></div>`;
      el.innerHTML = `<div class="ob-head"><span>${escapeHTML(allDone ? t('obCompleteAll') : t('obHeader'))}</span><span id="ob-timer-txt">${escapeHTML(t('obTimer', { s: sec }))}</span></div>
        <div class="ob-items">
          ${item(ob.raised, t('obRaiseTitle'), kb('raise'), t('obRaiseDesc'))}
          ${item(ob.snuffed, t('obSnuffTitle'), kb('lantern'), t('obSnuffDesc'))}
          ${item(ob.flared, t('obFlareTitle'), kb('flare'), t('obFlareDesc'))}
        </div>
        <div class="ob-bar"><i id="ob-bar-fill" style="width:${pct}%"></i></div>`;
      return;
    }
    if (this._obLastSec !== sec) {
      this._obLastSec = sec;
      const tm = $('ob-timer-txt'); if (tm) tm.textContent = t('obTimer', { s: sec });
    }
    const bar = $('ob-bar-fill'); if (bar) bar.style.width = pct + '%';
  },

  /* P1: Visual Heartbeat & Spatial Sonar Edge Ripples (HiDPI crisp canvas) */
  pushSonar(pos, kind = 'eater', strength = 0.85) {
    if (!pos) return;
    this.sonarWaves.push({ x: pos.x, z: pos.z, kind, strength, age: 0, maxAge: kind === 'eater' ? 1.55 : kind === 'stair' ? 2.1 : 1.1 });
    if (this.sonarWaves.length > 14) this.sonarWaves.shift();
  },
  triggerHeartbeat(intensity = 0.6) {
    this.heartPulse = Math.max(this.heartPulse, clamp(intensity, 0.15, 1));
  },
  renderSenseOverlay(dt) {
    const cv = this._senseCv, g = this._senseCtx;
    if (!cv || !g) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = innerWidth, ht = innerHeight;
    const bw = Math.max(1, Math.round(w * dpr)), bh = Math.max(1, Math.round(ht * dpr));
    if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, ht);
    const P = G.P;
    if (!P || P.dead || Svc.Game?.state !== 'play') { this.sonarWaves.length = 0; this.heartPulse = 0; return; }
    const rf = SETTINGS.reduceFlash ? 0.5 : 1.0;

    // 1. Heartbeat edge pulse vignette
    this.heartPulse = Math.max(0, this.heartPulse - dt * 1.9);
    let hunterProx = 0;
    if (G.hunter && !G.hunter.dead) {
      const hd = Math.hypot(G.hunter.x - P.x, G.hunter.z - P.z);
      hunterProx = clamp(1 - (hd - 2.5) / 28, 0, 1);
    }
    const hbAlpha = (this.heartPulse * 0.34 + hunterProx * 0.12) * rf;
    if (hbAlpha > 0.01) {
      const rad = g.createRadialGradient(w * 0.5, ht * 0.5, Math.min(w, ht) * 0.28, w * 0.5, ht * 0.5, Math.hypot(w, ht) * 0.56);
      rad.addColorStop(0, 'rgba(0,0,0,0)');
      rad.addColorStop(0.68, `rgba(95,8,8,${(hbAlpha * 0.38).toFixed(3)})`);
      rad.addColorStop(1, `rgba(170,18,16,${hbAlpha.toFixed(3)})`);
      g.fillStyle = rad;
      g.fillRect(0, 0, w, ht);
    }

    const fw = Math.atan2(-Math.sin(P.yaw), -Math.cos(P.yaw));
    const drawEdgeCue = (relAng, colorRgb, alpha, spreadArc, radiusPx, rings = 2) => {
      // relAng: 0 = ahead (top), +PI/2 = left, -PI/2 = right, PI = behind (bottom)
      const sx = -Math.sin(relAng), sy = -Math.cos(relAng);
      const cx = w * 0.5 + sx * (w * 0.495);
      const cy = ht * 0.5 + sy * (ht * 0.495);
      const inward = Math.atan2(ht * 0.5 - cy, w * 0.5 - cx);
      // Soft radial glow at screen edge
      const gr = g.createRadialGradient(cx, cy, 4, cx, cy, radiusPx);
      gr.addColorStop(0, `rgba(${colorRgb},${(alpha * 0.55).toFixed(3)})`);
      gr.addColorStop(0.55, `rgba(${colorRgb},${(alpha * 0.18).toFixed(3)})`);
      gr.addColorStop(1, `rgba(${colorRgb},0)`);
      g.fillStyle = gr;
      g.beginPath(); g.arc(cx, cy, radiusPx, 0, TAU); g.fill();
      // Concentric sonar ripple arcs
      g.strokeStyle = `rgba(${colorRgb},${(alpha * 0.78).toFixed(3)})`;
      for (let i = 0; i < rings; i++) {
        const rr = radiusPx * (0.36 + i * 0.28);
        g.lineWidth = Math.max(1, 2.2 - i * 0.6);
        g.beginPath();
        g.arc(cx, cy, rr, inward - spreadArc, inward + spreadArc);
        g.stroke();
      }
    };

    // 2. Continuous subtle directional aura for active Wick-Eater
    if (hunterProx > 0.04 && G.hunter && !G.hunter.dead) {
      const a = Math.atan2(G.hunter.x - P.x, G.hunter.z - P.z);
      const rel = angDiff(fw, a);
      const throb = 0.72 + 0.28 * Math.sin(G.t * (4 + hunterProx * 7));
      drawEdgeCue(rel, '215,52,36', hunterProx * 0.42 * throb * rf, 0.85, 75 + hunterProx * 85, 2);
    }

    // 3. Expanding discrete sonar waves (Wick-Eater footsteps/breath, stair cold draft, hunting foes)
    let write = 0;
    for (let i = 0; i < this.sonarWaves.length; i++) {
      const sw = this.sonarWaves[i];
      sw.age += dt;
      if (sw.age >= sw.maxAge) continue;
      this.sonarWaves[write++] = sw;
      const k = sw.age / sw.maxAge;
      const d = Math.hypot(sw.x - P.x, sw.z - P.z);
      const maxRange = sw.kind === 'eater' ? 42 : sw.kind === 'stair' ? 28 : 24;
      if (d > maxRange) continue;
      const prox = clamp(1 - d / maxRange, 0.12, 1);
      const fade = Math.sin(k * Math.PI) * (1 - k * 0.45);
      const rel = angDiff(fw, Math.atan2(sw.x - P.x, sw.z - P.z));
      const rgb = sw.kind === 'eater' ? '235,68,44' : sw.kind === 'stair' ? '122,190,250' : '212,165,94';
      const rad = (50 + k * (sw.kind === 'eater' ? 155 : 115)) * (0.75 + prox * 0.45);
      drawEdgeCue(rel, rgb, fade * prox * sw.strength * 0.65 * rf, 0.7 + k * 0.35, rad, sw.kind === 'eater' ? 3 : 2);
    }
    this.sonarWaves.length = write;
  },

  prompt(tgt) {
    let html = '';
    if (tgt) {
      const lab = tgt.label();
      if (lab) { const key = actKey('interact'); html = `<kbd>${escapeHTML(key)}</kbd> ${lab[0]}${lab[1] ? `<span class="sub">${lab[1]}</span>` : ''}`; }
    }
    this.set('prompt', 'html', html);
    const ch = $('crosshair'); const want = html ? 'int' : '';
    if (this.last.ch !== want) { this.last.ch = want; ch.className = want; }
    ch.style.display = SETTINGS.crosshair ? '' : 'none';
  },
  crossHit() { const ch = $('crosshair'); ch.className = 'hit'; this.last.ch = 'hit'; clearTimeout(this._chT); this._chT = setTimeout(() => { ch.className = ''; this.last.ch = ''; }, 120); },
  charge(k) { const c = $('charge'); c.style.opacity = k > 0 ? 1 : 0; $('charge-c').setAttribute('stroke-dashoffset', String(88 - 88 * k)); },
  notify(text, cls = '') {
    const el = h('div', { class: 'note-i ' + cls, html: text }); const box = $('notify'); box.appendChild(el);
    while (box.children.length > 6) box.removeChild(box.firstChild);
    setTimeout(() => el.classList.add('out'), 3600); setTimeout(() => el.remove(), 4300);
  },
  toast(title, text) { const el = h('div', { class: 'toast-i', html: `<b>${escapeHTML(title)}</b>${escapeHTML(text)}` }); $('toast').appendChild(el); setTimeout(() => el.classList.add('out'), 3800); setTimeout(() => el.remove(), 4400); },
  bigMsg(title, sub) { const el = $('bigmsg'); el.innerHTML = `${escapeHTML(title)}${sub ? `<small>${escapeHTML(sub)}</small>` : ''}`; el.classList.add('on'); clearTimeout(this._bmT); this._bmT = setTimeout(() => el.classList.remove('on'), 3600); },
  sub(text) { if (!SETTINGS.subtitles) return; const el = h('div', { class: 'sub-i', html: escapeHTML(text) }); const box = $('subs'); box.appendChild(el); while (box.children.length > 3) box.removeChild(box.firstChild); setTimeout(() => el.classList.add('out'), 3000); setTimeout(() => el.remove(), 3600); },
  caption(text, pos) {
    const P = G.P; if (!P) return; const now = performance.now();
    if (this._capT && now - this._capT < 900 && this._capLast === text) return;
    this._capT = now; this._capLast = text;
    const a = Math.atan2(pos.x - P.x, pos.z - P.z);
    const rel = angDiff(Math.atan2(-Math.sin(P.yaw), -Math.cos(P.yaw)), a);
    const dir = Math.abs(rel) < 0.6 ? t('dirAhead') : Math.abs(rel) > 2.4 ? t('dirBehind') : rel > 0 ? t('dirLeft') : t('dirRight');
    const d = Math.hypot(pos.x - P.x, pos.z - P.z); if (d > 34) return;
    this.sub(`[${text}${d > 14 ? (isZh() ? '，远处' : ', ' + t('dirDistant')) : ''} — ${dir}]`);
  },
  dmgDir(worldAng) {
    const P = G.P; const fw = Math.atan2(-Math.sin(P.yaw), -Math.cos(P.yaw)); const rel = angDiff(fw, worldAng);
    const el = h('div', { class: 'dd', style: `transform:rotate(${-rel}rad)` }, h('i')); $('dmgdir').appendChild(el); setTimeout(() => el.remove(), 1000);
  },
  hint(id, html) {
    if (!SETTINGS.hints || !Meta.hint(id)) return;
    this.hintQ.push(html); if (!this.hintEl) this.nextHint();
  },
  hintDone(id) { Meta.hint(id); },
  nextHint() {
    const html = this.hintQ.shift(); if (!html) { this.hintEl = null; return; }
    const el = h('div', { class: 'hint-i', html }); $('hints').appendChild(el); this.hintEl = el;
    setTimeout(() => el.classList.add('out'), 7000); setTimeout(() => { el.remove(); this.nextHint(); }, 7700);
  },
  float(x, y, z, text, cls = '') {
    const el = this.floatPool.find(f => !f.live) || (() => { const e = { el: h('div', { class: 'floaty' }) }; $('floaties').appendChild(e.el); this.floatPool.push(e); return e; })();
    el.live = true; el.t = 0; el.x = x; el.y = y; el.z = z; el.el.textContent = text; el.el.className = 'floaty ' + cls; el.el.style.display = '';
  },
  updateFloats(dt) {
    const out = {};
    for (const f of this.floatPool) {
      if (!f.live) continue; f.t += dt; if (f.t > 0.9) { f.live = false; f.el.style.display = 'none'; continue; }
      const p = R.project(f.x, f.y + f.t * 0.6, f.z, out); if (!p) { f.el.style.display = 'none'; continue; }
      f.el.style.display = ''; f.el.style.left = p.x + 'px'; f.el.style.top = p.y + 'px'; f.el.style.opacity = String(1 - smooth(0.5, 0.9, f.t));
    }
    let i = 0; const P = G.P;
    const lampR = P.lanternOn && P.oil > 0 ? P.lanternR * 0.8 : 3;
    const list = G.enemies.filter(e => {
      if (e.dead || e.phantom || e.dormant) return false;
      const d = Math.hypot(e.x - P.x, e.z - P.z);
      return (e.hpShowT > 0 && d < 16) || (e.elite && (d < lampR || lightLevelAt(e.x, e.z) > 0.3) && d < 14);
    });
    for (const e of list) {
      const p = R.project(e.x, (e.y || 0) + e.height * e.scale + 0.35, e.z, out); if (!p || !G.L.los(P.x, P.z, e.x, e.z)) continue;
      let b = this.hpPool[i]; if (!b) { b = { bar: h('div', { class: 'ehp' }, h('i')), name: h('div', { class: 'ehp-n' }) }; $('floaties').append(b.bar, b.name); this.hpPool.push(b); }
      b.bar.style.display = ''; b.bar.className = 'ehp' + (e.elite ? ' elite' : ''); b.bar.style.left = p.x + 'px'; b.bar.style.top = p.y + 'px'; b.bar.firstChild.style.width = clamp(e.hp / e.maxHp * 100, 0, 100) + '%';
      b.bar.style.opacity = String(e.elite && e.hpShowT <= 0 ? 0.5 : 1);
      if (e.elite) { b.name.style.display = ''; b.name.textContent = locEnemyDisplayName(e); b.name.style.left = p.x + 'px'; b.name.style.top = p.y + 'px'; } else b.name.style.display = 'none';
      i++;
    }
    for (; i < this.hpPool.length; i++) { this.hpPool[i].bar.style.display = 'none'; this.hpPool[i].name.style.display = 'none'; }
  },
  bossBar(b) {
    const el = $('bossbar'); if (!b) { el.classList.add('hidden'); return; }
    el.classList.remove('hidden'); this.set('boss-name', 'text', locEnemy('boss', ENEMIES.boss).name);
    const f = clamp(b.hp / b.maxHp, 0, 1) * 100 + '%'; this.set('boss-fill', 'width', f); this.set('boss-lag', 'width', f);
  },

  /* ---------------- title ---------------- */
  title() {
    this._screenState = { id: 'title' };
    const s0 = Store.get('run', null), save = s0 && CLASSES[s0.cls] && s0.floor ? s0 : null;
    const M = Meta.data;
    const ds = dailySeed();
    const dRec = Meta.getDailyRecord(ds.label);
    const omen = locOmen(ds.omen);
    const dailyMetaTxt = dRec
      ? (dRec.won ? t('dailyYourWin', { t: fmtTime(dRec.time) }) : t('dailyYourBest', { r: roman(dRec.floor) }))
      : t('dailyNoAttempt');
    const html = `<div class="logo"><div class="pre">${escapeHTML(t('titlePre'))}</div><div class="name">${escapeHTML(t('gameTitle'))}</div><div class="sub">${escapeHTML(t('titleSub'))}</div></div>
      <div class="title-low"><div class="menu" id="title-menu">
        ${save ? `<button class="btn" data-a="continue">${escapeHTML(t('btnContinue'))} <span class="small dim">— ${escapeHTML(locClass(save.cls, CLASSES[save.cls]).name)} · ${escapeHTML(t('hudFloorShort', { r: roman(save.floor) }))}</span></button>` : ''}
        <button class="btn" data-a="new">${escapeHTML(t('btnNewDescent'))}</button>
        <button class="btn" data-a="daily">${escapeHTML(t('btnDailyDescent'))} <span class="small gold">${escapeHTML(ds.code)}</span></button>
        <button class="btn" data-a="vigil">${escapeHTML(t('btnVigil'))} <span class="small gold">${escapeHTML(t('hudEmbers', { n: M.embers }))}</span></button>
        <button class="btn" data-a="codex">${escapeHTML(t('btnCodex'))}</button>
        <button class="btn" data-a="howto">${escapeHTML(t('btnHowto'))}</button>
        <button class="btn" data-a="settings">${escapeHTML(t('btnSettings'))}</button>
        <button class="btn" data-a="credits">${escapeHTML(t('btnCredits'))}</button>
      </div>
      <div class="title-daily-pill">${escapeHTML(t('dailySeedLabel'))} <b>${escapeHTML(ds.label)}</b> · ${escapeHTML(t('dailyOmenLabel'))} <b>${escapeHTML(omen.name)}</b> · ${escapeHTML(dailyMetaTxt)}</div>
      <div class="meta-strip">
        <span>${escapeHTML(t('metaDescents'))} <b>${M.runs}</b></span>
        <span>${escapeHTML(t('metaDeepest'))} <b>${M.bestFloor ? roman(M.bestFloor) : '—'}</b></span>
        <span>${escapeHTML(t('metaWins'))} <b>${M.wins}</b></span>
        <span>${escapeHTML(t('metaPages'))} <b>${M.notes.length}/${NOTES.length}</b></span>
      </div></div>
      <div class="title-foot"><span>${escapeHTML(t('footLeft', { v: VERSION }))}</span><span>${escapeHTML(Input.gp.connected ? t('footPad') : t('footKbm'))}</span></div>`;
    const el = this.open('title', html);
    const cont = once(() => Svc.Game?.continueRun());
    el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
      const a = b.dataset.a;
      if (a === 'continue') cont();
      else if (a === 'new') this.classSelect(false);
      else if (a === 'daily') this.classSelect(true);
      else if (a === 'vigil') this.vigil();
      else if (a === 'codex') this.codex();
      else if (a === 'howto') this.howto(() => this.title());
      else if (a === 'settings') this.settings(() => this.title());
      else if (a === 'credits') this.credits();
    });
    this.back = null;
  },

  /* ---------------- class & starting relic select (P2 + V3 Custom Seed / Copy Daily) ---------------- */
  classSelect(daily, preservedState = null) {
    const M = Meta.data;
    const st = preservedState || {
      sel: (M.flags.lastCls && CLASSES[M.flags.lastCls] && M.unlocked[M.flags.lastCls]) ? M.flags.lastCls : 'lamplighter',
      relic: (M.flags.lastRelic && STARTER_RELICS.includes(M.flags.lastRelic)) ? M.flags.lastRelic : STARTER_RELICS[0],
      diff: M.flags.lastDiff && (M.flags.lastDiff !== 'nightmare' || M.wins) ? M.flags.lastDiff : 'standard',
      customSeed: ''
    };
    const render = () => {
      this._screenState = { id: 'class', daily, state: st };
      const cards = Object.entries(CLASSES).map(([k, C0]) => {
        const C = locClass(k, C0);
        const locked = !M.unlocked[k];
        const statsHtml = `<div class="cstats"><span>${escapeHTML(t('hudVitality'))} <b>${C0.hp}</b></span><span>${escapeHTML(t('hudSanity'))} <b>${C0.san}</b></span>${Object.entries(C0.attrs).map(([a, v]) => `<span>${escapeHTML(locAttr(a, ATTRS[a]).name)} <b>${v}</b></span>`).join('')}</div>`;
        const kit = [
          locWeaponName({ base: C0.melee, name: WEAPONS[C0.melee].name, affixes: [] }),
          C0.ranged ? locWeaponName({ base: C0.ranged, name: WEAPONS[C0.ranged].name, affixes: [] }) : null,
          ...Object.entries(C0.items).map(([i, n]) => `${locItem(i, ITEMS[i]).name}${n > 1 ? ' ×' + n : ''}`)
        ].filter(Boolean).join(' · ');
        return `<div class="ccard ${st.sel === k ? 'sel' : ''} ${locked ? 'locked' : ''}" data-c="${k}"><div class="cname">${escapeHTML(C.name)}</div><div class="ctag">${escapeHTML(C.tag)}</div><div class="cdesc">${escapeHTML(C.desc)}</div>${statsHtml}<div class="ckit">${escapeHTML(kit)}</div>${locked ? `<div class="lock">${escapeHTML(t('sealedLabel'))}<br><span class="gold">${escapeHTML(t('sealedCost', { n: C0.unlock }))}</span></div>` : ''}</div>`;
      }).join('');

      const relicCards = STARTER_RELICS.map(id => {
        const r = locRelic(RELIC_BY_ID[id]);
        return `<div class="rcard ${st.relic === id ? 'sel' : ''}" data-r="${id}"><img src="${Icons.get('relic_' + id)}" alt=""><div><div class="rn">${escapeHTML(r.name)}</div><div class="rd">${escapeHTML(r.desc)}</div></div></div>`;
      }).join('');

      const diffs = Object.entries(DIFFS).map(([k, D0]) => {
        const D = locDiff(k, D0);
        return `<button class="${st.diff === k ? 'on' : ''}" data-d="${k}" ${k === 'nightmare' && !M.wins ? `disabled title="${escapeHTML(t('nightmareLock'))}"` : ''}>${escapeHTML(D.name)}${k === 'nightmare' && !M.wins ? ' 🔒' : ''}</button>`;
      }).join('');

      const ds = daily ? dailySeed() : null;
      const omen = ds ? locOmen(ds.omen) : null;
      const dRec = ds ? Meta.getDailyRecord(ds.label) : null;
      const dailyBanner = ds ? `<div class="daily-banner">
        <div>
          <div class="db-seed">${escapeHTML(t('dailySeedLabel'))}: ${escapeHTML(ds.label)} · ${escapeHTML(ds.code)}</div>
          <div class="db-omen">✦ ${escapeHTML(t('dailyOmenLabel'))}: <b>${escapeHTML(omen.name)}</b> — ${escapeHTML(omen.desc)}</div>
          <div class="small dim" style="margin-top:4px">${escapeHTML(t('dailyFairNotice'))}</div>
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px">
          <div class="db-best">${escapeHTML(dRec ? (dRec.won ? t('dailyYourWin', { t: fmtTime(dRec.time) }) : t('dailyYourBest', { r: roman(dRec.floor) })) : t('dailyNoAttempt'))}</div>
          <button type="button" class="btn box sm" data-a="copyseed">${escapeHTML(t('btnCopyDailySeed'))}</button>
        </div>
      </div>` : '';

      const parsedPreview = !daily && st.customSeed ? parseCustomSeed(st.customSeed) : null;
      const seedBar = !daily ? `<div class="seed-bar">
        <input type="text" id="custom-seed-in" class="seed-input" maxlength="48" value="${escapeHTML(st.customSeed || '')}" placeholder="${escapeHTML(t('customSeedPlaceholder'))}">
        ${parsedPreview ? `<span class="small gold">${escapeHTML(parsedPreview.code)}</span>` : ''}
      </div>` : '';

      const html = `<div class="panel" style="width:min(1040px,96vw)"><h2>${escapeHTML(daily ? t('dailyTitle') : t('choosePilgrim'))}</h2>
        ${daily ? `<p class="dim small" style="margin-top:-6px">${escapeHTML(t('dailyDesc'))}</p>${dailyBanner}` : ''}
        <div class="class-grid">${cards}</div>
        <div class="relic-sec-title"><span>${escapeHTML(t('relicPickHeader'))}</span><span class="small dim" style="font-family:var(--serif);text-transform:none;letter-spacing:0">${escapeHTML(t('relicPickSub'))}</span></div>
        <div class="relic-pick-grid">${relicCards}</div>
        <div class="diff-row"><div class="seg" id="diffseg">${diffs}</div></div>
        <p class="dim small" style="text-align:center;margin:0">${escapeHTML(locDiff(st.diff, DIFFS[st.diff]).desc)}</p>
        ${seedBar}
        <div class="row center" style="margin-top:14px"><button class="btn box" data-a="back">${escapeHTML(t('btnBack'))}</button><button class="btn box" data-a="go" style="border-color:var(--gold)">${escapeHTML(parsedPreview ? t('btnCustomSeed') : t('btnBeginDescent'))}</button></div></div>`;
      const el = this.open('class', html, { back: () => this.title() });
      el.querySelectorAll('.ccard').forEach(c => c.onclick = () => { if (c.classList.contains('locked')) return; st.sel = c.dataset.c; render(); });
      el.querySelectorAll('.rcard').forEach(c => c.onclick = () => { st.relic = c.dataset.r; render(); });
      el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { if (b.disabled) return; st.diff = b.dataset.d; render(); });
      const csi = el.querySelector('#custom-seed-in');
      if (csi) {
        csi.oninput = () => { st.customSeed = csi.value; };
      }
      const cpBtn = el.querySelector('[data-a=copyseed]');
      if (cpBtn && ds) {
        cpBtn.onclick = () => {
          copyText(`${ds.label} ${ds.code}`).then(() => {
            this.toast(t('toastCopiedTitle'), t('toastCopiedSeed', { code: `${ds.label} ${ds.code}` }));
          });
        };
      }
      el.querySelector('[data-a=back]').onclick = () => this.title();
      el.querySelector('[data-a=go]').onclick = once(() => {
        M.flags.lastDiff = st.diff; M.flags.lastCls = st.sel; M.flags.lastRelic = st.relic; Meta.save();
        Svc.Game?.newRun(st.sel, st.diff, daily, st.relic, daily ? null : st.customSeed);
      });
    };
    render();
  },

  /* ---------------- vigil ---------------- */
  vigil() {
    const M = Meta.data;
    const render = () => {
      this._screenState = { id: 'vigil' };
      const ups = UPGRADES.map(u0 => {
        const u = locUpgrade(u0);
        const rank = M.up[u0.id] || 0, max = u0.costs.length, cost = u0.costs[rank];
        return `<div class="upg"><div class="un">${escapeHTML(u.name)}</div><div class="ud">${escapeHTML(u.desc)}</div><div class="pips">${u0.costs.map((_, i) => `<i class="${i < rank ? 'f' : ''}"></i>`).join('')}</div>
          ${rank < max ? `<button class="btn box sm" data-u="${u0.id}" ${M.embers < cost ? 'disabled' : ''}>${escapeHTML(t('btnKindle', { n: cost }))}</button>` : `<span class="small gold">${escapeHTML(t('vigilMaxed'))}</span>`}</div>`;
      }).join('');
      const cls = Object.entries(CLASSES).filter(([, C]) => C.unlock > 0).map(([k, C0]) => {
        const C = locClass(k, C0);
        return `<div class="upg"><div class="un">${escapeHTML(C.name)}</div><div class="ud">${escapeHTML(C.desc)}</div>${M.unlocked[k] ? `<span class="small gold">${escapeHTML(t('vigilUnsealed'))}</span>` : `<button class="btn box sm" data-cl="${k}" ${M.embers < C0.unlock ? 'disabled' : ''}>${escapeHTML(t('btnUnseal', { n: C0.unlock }))}</button>`}</div>`;
      }).join('');
      const html = `<div class="panel" style="width:min(1000px,96vw)"><h2>${escapeHTML(t('vigilTitle'))}</h2><p class="dim" style="margin-top:-8px">${escapeHTML(t('vigilDesc'))} <span class="gold">${escapeHTML(t('hudEmbersHeld', { n: M.embers }))}</span></p>
        <h3>${escapeHTML(t('vigilPilgrims'))}</h3><div class="up-grid">${cls}</div><div class="rule"></div><h3>${escapeHTML(t('vigilBlessings'))}</h3><div class="up-grid">${ups}</div>
        <div class="row center" style="margin-top:14px"><button class="btn box" data-a="back">${escapeHTML(t('btnBack'))}</button></div></div>`;
      const el = this.open('vigil', html, { back: () => this.title() });
      el.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { const u = UPGRADES.find(x => x.id === b.dataset.u); const r = M.up[u.id] || 0; const c = u.costs[r]; if (M.embers >= c) { M.embers -= c; M.up[u.id] = r + 1; Meta.save(); Sfx.play('relic'); render(); } });
      el.querySelectorAll('[data-cl]').forEach(b => b.onclick = () => { const C0 = CLASSES[b.dataset.cl]; if (M.embers >= C0.unlock) { M.embers -= C0.unlock; M.unlocked[b.dataset.cl] = 1; Meta.save(); Sfx.play('relic'); UI.toast(t('vigilToastUnsealed'), locClass(b.dataset.cl, C0).name); render(); } });
      el.querySelector('[data-a=back]').onclick = () => this.title();
    };
    render();
  },

  /* ---------------- codex & localStorage record (P2) ---------------- */
  codex(tab = 'notes') {
    this._screenState = { id: 'codex', tab };
    const M = Meta.data;
    const tabs = [['notes', t('tabNotes')], ['beasts', t('tabBeasts')], ['relics', t('tabRelics')], ['epitaphs', t('tabEpitaphs')], ['record', t('tabRecord')]];
    let body = '';
    if (tab === 'notes') {
      const list = NOTES.map(n => {
        if (!M.notes.includes(n.id)) return `<div class="note-li locked">${escapeHTML(t('missingPage'))}</div>`;
        const ln = locNote(n, M.noteNameIdx && M.noteNameIdx[n.id], M.noteNames[n.id]);
        return `<div class="note-li" data-n="${n.id}">${n.maren ? '<span class="gold">✦</span> ' : ''}${escapeHTML(ln.title)}</div>`;
      }).join('');
      body = `<div class="two-col"><div class="note-list">${list}</div><div id="note-view" class="note-body dim">${escapeHTML(t('selectPageHint'))}${Meta.marenFound() ? `<br><br><span class="gold">${escapeHTML(t('marenLettersProgress', { n: Meta.marenFound() }))}</span>` : ''}</div></div>`;
    } else if (tab === 'beasts') {
      body = Object.entries(ENEMIES).map(([k, E0]) => {
        const E = locEnemy(k, E0);
        return M.seen[k]
          ? `<div class="attr" style="margin-bottom:8px"><div class="an">${escapeHTML(E.name)}</div><div class="ad">${escapeHTML(E.lore)}</div><div class="ad">${escapeHTML(t('beastSlain'))}: <b>${M.kills[k] || 0}</b></div></div>`
          : `<div class="attr dim" style="margin-bottom:8px"><div class="an">???</div><div class="ad">${escapeHTML(t('beastUnknown'))}</div></div>`;
      }).join('');
    } else if (tab === 'relics') {
      body = `<div class="inv-grid">${RELICS.map(r0 => {
        const r = locRelic(r0);
        return M.relicsSeen.includes(r0.id)
          ? `<div class="icard"><img src="${Icons.get('relic_' + r0.id)}" alt=""><div><div class="in">${escapeHTML(r.name)}</div><div class="id">${escapeHTML(r.desc)}</div></div></div>`
          : `<div class="icard" style="opacity:.4"><img src="${Icons.get('relic')}" style="filter:brightness(.2)" alt=""><div><div class="in">${escapeHTML(t('relicUnknown'))}</div></div></div>`;
      }).join('')}</div>`;
    } else if (tab === 'epitaphs') {
      body = `<div class="ach-grid">${ACHIEVEMENTS.map(a0 => {
        const a = locAch(a0);
        return `<div class="ach ${M.ach[a0.id] ? 'got' : ''}"><div class="an">${M.ach[a0.id] ? '✦ ' : ''}${escapeHTML(a.name)}</div><div class="ad">${escapeHTML(a.desc)}</div></div>`;
      }).join('')}</div><p class="dim small" style="text-align:center">${escapeHTML(t('epitaphCount', { n: Object.keys(M.ach).length, tot: ACHIEVEMENTS.length }))}</p>`;
    } else {
      const totalKills = Object.values(M.kills).reduce((a, b) => a + b, 0);
      const classRows = Object.entries(CLASSES).map(([k, C0]) => {
        const cs = M.classStats[k] || { runs: 0, wins: 0, bestFloor: 0 };
        return `<div class="rec-box"><b>${cs.bestFloor ? roman(cs.bestFloor) : '—'}</b><span>${escapeHTML(locClass(k, C0).name)}<br>${cs.runs} / ${cs.wins} ${escapeHTML(t('recOutcomeWin'))}</span></div>`;
      }).join('');
      const activeSave = Store.get('run', null);
      const dailyEntries = Object.entries(M.dailyBest || {}).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 7);
      const dailyHtml = dailyEntries.length
        ? dailyEntries.map(([dtStr, raw]) => {
          const rec = typeof raw === 'number' ? { floor: raw, won: false, time: 0 } : raw;
          const cname = rec.cls && CLASSES[rec.cls] ? locClass(rec.cls, CLASSES[rec.cls]).name : '—';
          const inProg = !rec.won && activeSave && activeSave.daily && activeSave.dailyLabel === dtStr;
          const statusCls = rec.won ? 'up' : inProg ? 'gold' : 'dim';
          const statusTxt = rec.won ? `${t('recOutcomeWin')} · ${fmtTime(rec.time)}` : inProg ? t('recOutcomeProgress') : t('recOutcomeDead');
          return `<div class="recent-row ${rec.won ? 'win' : ''}"><span class="badge-v2">${escapeHTML(dtStr)}</span><span>${escapeHTML(cname)}</span><span>${escapeHTML(t('hudFloorShort', { r: roman(rec.floor || 1) }))}</span><span class="${statusCls}">${escapeHTML(statusTxt)}</span></div>`;
        }).join('')
        : `<p class="dim small">${escapeHTML(t('recNoRecent'))}</p>`;
      const recentHtml = M.recentRuns && M.recentRuns.length
        ? M.recentRuns.map(rr => {
          const cname = CLASSES[rr.cls] ? locClass(rr.cls, CLASSES[rr.cls]).name : rr.cls;
          const rname = rr.relic && RELIC_BY_ID[rr.relic] ? ' · ' + locRelic(RELIC_BY_ID[rr.relic]).name : '';
          return `<div class="recent-row ${rr.won ? 'win' : ''}"><span>${rr.daily ? `<span class="badge-v2">${escapeHTML(t('recDailyTag'))}</span> ` : ''}${escapeHTML(rr.date)}</span><span>${escapeHTML(cname + rname)}</span><span>${escapeHTML(t('hudFloorShort', { r: roman(rr.floor) }))} · ${fmtTime(rr.time)}</span><span class="${rr.won ? 'up' : 'down'}">${escapeHTML(rr.won ? t('recOutcomeWin') : t('recOutcomeDead'))}</span></div>`;
        }).join('')
        : `<p class="dim small">${escapeHTML(t('recNoRecent'))}</p>`;

      body = `<div class="record-grid">
          <div class="rec-box"><b>${M.bestFloor ? roman(M.bestFloor) : '—'}</b><span>${escapeHTML(t('recDeepest'))}</span></div>
          <div class="rec-box"><b>${M.bestEndless > FINAL_FLOOR ? roman(M.bestEndless) : '—'}</b><span>${escapeHTML(t('recBestEndless'))}</span></div>
          <div class="rec-box"><b>${M.wins}</b><span>${escapeHTML(t('recWins'))}</span></div>
          <div class="rec-box"><b>${M.runs}</b><span>${escapeHTML(t('recRuns'))}</span></div>
          <div class="rec-box"><b>${M.fastest ? fmtTime(M.fastest) : '—'}</b><span>${escapeHTML(t('recFastest'))}</span></div>
          <div class="rec-box"><b>${M.dailyWins || 0}</b><span>${escapeHTML(t('recDailyWins'))}</span></div>
          <div class="rec-box"><b>${totalKills}</b><span>${escapeHTML(t('recKills'))}</span></div>
          <div class="rec-box"><b>${M.totalEmbers}</b><span>${escapeHTML(t('recEmbers'))}</span></div>
          <div class="rec-box"><b>${M.deaths}</b><span>${escapeHTML(t('recDeaths'))}</span></div>
        </div>
        <h3>${escapeHTML(t('recByClass'))}</h3><div class="record-grid">${classRows}</div>
        <h3>${escapeHTML(t('recDailyArchive'))}</h3><div class="recent-list">${dailyHtml}</div>
        <h3 style="margin-top:12px">${escapeHTML(t('recRecentRuns'))}</h3><div class="recent-list">${recentHtml}</div>
        <div class="row center" style="margin-top:18px"><button class="btn box sm danger" data-a="wipe">${escapeHTML(t('btnWipeSave'))}</button></div>`;
    }
    const html = `<div class="panel" style="width:min(1000px,96vw);height:min(720px,92vh);display:flex;flex-direction:column"><h2>${escapeHTML(t('codexTitle'))}</h2><div class="set-tabs">${tabs.map(([k, n]) => `<button class="tab ${k === tab ? 'on' : ''}" data-t="${k}">${escapeHTML(n)}</button>`).join('')}</div><div class="jbody">${body}</div><div class="row center" style="margin-top:10px"><button class="btn box" data-a="back">${escapeHTML(t('btnBack'))}</button></div></div>`;
    const el = this.open('codex', html, { back: () => this.title() });
    el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => this.codex(b.dataset.t));
    el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => {
      const n = NOTE_BY_ID[b.dataset.n]; const ln = locNote(n, M.noteNameIdx && M.noteNameIdx[n.id], M.noteNames[n.id]);
      $('note-view').innerHTML = `<h3>${escapeHTML(ln.title)}</h3>${escapeHTML(ln.text)}`;
      $('note-view').classList.remove('dim');
    });
    el.querySelector('[data-a=back]').onclick = () => this.title();
    const wipe = el.querySelector('[data-a=wipe]');
    if (wipe) wipe.onclick = () => this.confirm('wipeConfirmTitle', 'wipeConfirmText', () => { Store.del('meta'); Store.del('run'); Meta.load(); this.title(); }, () => this.codex('record'));
  },

  /* ---------------- howto & credits & confirm ---------------- */
  howto(onBack) {
    this._screenState = { id: 'howto', onBack };
    const k = kb;
    const subKeys = s => s
      .replace(/\{raise\}/g, k('raise')).replace(/\{flare\}/g, k('flare')).replace(/\{lantern\}/g, k('lantern'))
      .replace(/\{attack\}/g, k('attack')).replace(/\{dodge\}/g, k('dodge')).replace(/\{interact\}/g, k('interact'))
      .replace(/\{sprint\}/g, k('sprint')).replace(/\{crouch\}/g, k('crouch')).replace(/\{heal\}/g, k('heal'))
      .replace(/\{swap\}/g, k('swap')).replace(/\{journal\}/g, k('journal')).replace(/\{map\}/g, k('map'))
      .replace(/\{move\}/g, `${k('forward')}${k('left')}${k('back')}${k('right')}`)
      .replace(/\{belt\}/g, `${k('belt1')}${k('belt2')}${k('belt3')}${k('belt4')}`);
    const secs = t('howtoSections').map(([title, ...ps]) => `<div><h3>${escapeHTML(title)}</h3>${ps.map(p => `<p>${subKeys(p)}</p>`).join('')}</div>`).join('');
    const keys = t('howtoKeys').map(([a, b]) => `<span>${escapeHTML(a)}</span><div>${subKeys(b)}</div>`).join('');
    const html = `<div class="panel" style="width:min(960px,96vw)"><h2>${escapeHTML(t('howtoTitle'))}</h2><div class="howto">${secs}<div class="full"><h3>${escapeHTML(t('howtoControlsHeader'))}</h3><div class="keys">${keys}</div></div></div><div class="row center" style="margin-top:14px"><button class="btn box" data-a="back">${escapeHTML(t('btnBack'))}</button></div></div>`;
    const el = this.open('howto', html, { back: onBack }); el.querySelector('[data-a=back]').onclick = onBack;
  },

  credits() {
    this._screenState = { id: 'credits' };
    const html = `<div class="panel" style="max-width:640px;text-align:center"><h2>${escapeHTML(t('gameTitleFull'))}</h2>
      <p class="dim">${escapeHTML(t('creditsSub'))}</p><div class="rule"></div>
      <p>${t('creditsP1')}</p>
      <p class="small dim">${t('creditsP2')}</p>
      <div class="rule"></div><p class="small"><i>${escapeHTML(t('creditsQuote'))}</i></p>
      <div class="row center"><button class="btn box" data-a="back">${escapeHTML(t('btnBack'))}</button></div></div>`;
    const el = this.open('credits', html, { back: () => this.title() }); el.querySelector('[data-a=back]').onclick = () => this.title();
  },

  confirm(titleKey, textKey, yes, no) {
    this._screenState = { id: 'confirm', titleKey, textKey, yes, no };
    const title = t(titleKey) !== titleKey ? t(titleKey) : titleKey;
    const text = t(textKey) !== textKey ? t(textKey) : textKey;
    const html = `<div class="panel" style="max-width:480px;text-align:center"><h2>${escapeHTML(title)}</h2><p class="dim">${escapeHTML(text)}</p><div class="row center"><button class="btn box" data-a="no">${escapeHTML(t('btnNo'))}</button><button class="btn box danger" data-a="yes">${escapeHTML(t('btnYes'))}</button></div></div>`;
    const el = this.open('confirm', html, { back: no }); el.querySelector('[data-a=yes]').onclick = yes; el.querySelector('[data-a=no]').onclick = no;
  },

  /* ---------------- settings ---------------- */
  settings(onBack, tab = 'video') {
    this._screenState = { id: 'settings', onBack, tab };
    const S = SETTINGS;
    const slider = (key, label, min, max, step, f = v => v, hint = '') => `<label for="s-${key}">${escapeHTML(label)}</label><div class="set-ctl"><input type="range" id="s-${key}" data-k="${key}" min="${min}" max="${max}" step="${step}" value="${S[key]}"><output>${f(S[key])}</output></div>${hint ? `<div class="hint">${escapeHTML(hint)}</div>` : ''}`;
    const tog = (key, label, hint = '') => `<label>${escapeHTML(label)}</label><div class="set-ctl"><div class="tog ${S[key] ? 'on' : ''}" data-t="${key}" role="switch" tabindex="0" aria-checked="${!!S[key]}"></div></div>${hint ? `<div class="hint">${escapeHTML(hint)}</div>` : ''}`;
    const pct = v => Math.round(v * 100) + '%';
    let body = '';
    if (tab === 'video') {
      body = slider('renderScale', t('setRenderScale'), 0.25, 1, 0.05, v => Math.round(v * 100) + '%', t('setRenderScaleHint'))
        + slider('fov', t('setFov'), 60, 100, 1, v => v + '°')
        + slider('brightness', t('setBrightness'), 0.5, 1.8, 0.05, pct, t('setBrightnessHint'))
        + slider('gamma', t('setGamma'), 0.7, 1.4, 0.05, v => v.toFixed(2))
        + `<label>${escapeHTML(t('setLightingQuality'))}</label><div class="set-ctl"><select data-sel="quality"><option value="low" ${S.quality === 'low' ? 'selected' : ''}>${escapeHTML(t('setQualLow'))}</option><option value="medium" ${S.quality === 'medium' ? 'selected' : ''}>${escapeHTML(t('setQualMed'))}</option><option value="high" ${S.quality === 'high' ? 'selected' : ''}>${escapeHTML(t('setQualHigh'))}</option></select></div>`
        + `<label>${escapeHTML(t('setFullscreen'))}</label><div class="set-ctl"><button class="btn box sm" data-a="fullscreen">${escapeHTML(document.fullscreenElement ? t('btnFullscreenLeave') : t('btnFullscreenEnter'))}</button></div>`
        + tog('autoQ', t('setAutoQ'), t('setAutoQHint')) + tog('bloom', t('setBloom')) + tog('grain', t('setGrain'))
        + tog('dither', t('setDither')) + tog('aberration', t('setAberration')) + tog('vertexJitter', t('setVertexJitter'), t('setVertexJitterHint'))
        + tog('showFps', t('setShowFps'));
    } else if (tab === 'audio') {
      body = slider('master', t('setMaster'), 0, 1, 0.01, pct) + slider('music', t('setMusic'), 0, 1, 0.01, pct)
        + slider('sfx', t('setSfx'), 0, 1, 0.01, pct) + slider('amb', t('setAmb'), 0, 1, 0.01, pct)
        + slider('ui', t('setUi'), 0, 1, 0.01, pct) + tog('subtitles', t('setSubtitles'), t('setSubtitlesHint'));
    } else if (tab === 'controls') {
      body = slider('sens', t('setSens'), 0.2, 3, 0.05, v => v.toFixed(2)) + tog('invertY', t('setInvertY'))
        + slider('gpSens', t('setGpSens'), 0.3, 2.5, 0.05, v => v.toFixed(2)) + tog('rumble', t('setRumble'))
        + `<label>${escapeHTML(t('setTouch'))}</label><div class="set-ctl"><select data-sel="touch"><option value="auto" ${S.touch === 'auto' ? 'selected' : ''}>${escapeHTML(t('setTouchAuto'))}</option><option value="on" ${S.touch === 'on' ? 'selected' : ''}>${escapeHTML(t('setTouchOn'))}</option><option value="off" ${S.touch === 'off' ? 'selected' : ''}>${escapeHTML(t('setTouchOff'))}</option></select></div><div class="hint">${escapeHTML(t('setTouchHint'))}</div>`
        + Object.keys(DEFAULT_BINDS).map(a => `<label>${escapeHTML(locBindLabel(a, BIND_LABELS[a]))}</label><div class="set-ctl"><button class="bind" data-b="${a}" data-i="0">${escapeHTML(keyLabel(BINDS[a][0]))}</button><button class="bind" data-b="${a}" data-i="1">${escapeHTML(keyLabel(BINDS[a][1]) || '—')}</button></div>`).join('')
        + `<div class="hint">${escapeHTML(t('setBindHint'))}</div>`;
    } else {
      body = `<label>${escapeHTML(t('setLanguage'))}</label><div class="set-ctl"><div class="seg"><button type="button" data-setlang="zh" class="${getLang() === 'zh' ? 'on' : ''}">简体中文</button><button type="button" data-setlang="en" class="${getLang() === 'en' ? 'on' : ''}">English</button></div></div><div class="hint">${escapeHTML(t('setLanguageHint'))}</div>`
        + tog('hints', t('setHints')) + tog('crosshair', t('setCrosshair')) + tog('dmgNumbers', t('setDmgNumbers'))
        + slider('headBob', t('setHeadBob'), 0, 1.5, 0.05, pct) + slider('shake', t('setShake'), 0, 1.5, 0.05, pct)
        + tog('reduceFlash', t('setReduceFlash'), t('setReduceFlashHint')) + slider('uiScale', t('setUiScale'), 0.8, 1.4, 0.05, pct)
        + `<div class="hint">${escapeHTML(t('setResetHintsHint'))}</div><label></label><div class="set-ctl"><button class="btn box sm" data-a="resethints">${escapeHTML(t('btnResetHints'))}</button></div>`;
    }
    const tabs = [['video', t('setTabVideo')], ['audio', t('setTabAudio')], ['controls', t('setTabControls')], ['game', t('setTabGame')]];
    const html = `<div class="panel" style="width:min(820px,96vw)"><h2>${escapeHTML(t('settingsTitle'))}</h2><div class="set-tabs">${tabs.map(([k, n]) => `<button class="tab ${k === tab ? 'on' : ''}" data-t="${k}">${escapeHTML(n)}</button>`).join('')}</div>
      ${tab === 'video' ? `<div style="display:flex;gap:14px;align-items:center;margin-bottom:10px"><div id="bright-test" style="width:46px;height:46px;background:#000;display:flex;align-items:center;justify-content:center;font-size:26px;color:#0c0b0a">✦</div><span class="small dim">${escapeHTML(t('setCalibration'))}</span></div>` : ''}
      <div class="set-list">${body}</div><div class="row center" style="margin-top:16px"><button class="btn box sm" data-a="defaults">${escapeHTML(t('btnRestoreDefaults'))}</button><button class="btn box" data-a="back">${escapeHTML(t('btnDone'))}</button></div></div>`;
    const el = this.open('settings', html, { back: () => { saveSettings(); onBack(); } });
    const bt = $('bright-test'); if (bt) { const upd = () => { const v = Math.round(10 * (0.5 + SETTINGS.brightness)); bt.style.color = `rgb(${v},${v - 1},${v - 2})`; }; upd(); this._btUpd = upd; }
    el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { saveSettings(); this.settings(onBack, b.dataset.t); });
    el.querySelectorAll('[data-setlang]').forEach(b => b.onclick = () => setLang(b.dataset.setlang));
    el.querySelectorAll('input[type=range]').forEach(r => r.oninput = () => {
      const k = r.dataset.k; SETTINGS[k] = parseFloat(r.value);
      const f = { renderScale: v => Math.round(v * 100) + '%', fov: v => v + '°', gamma: v => v.toFixed(2), sens: v => v.toFixed(2), gpSens: v => v.toFixed(2) }[k] || pct;
      r.nextElementSibling.textContent = f(SETTINGS[k]);
      if (k === 'renderScale') R.resize();
      if (['master', 'music', 'sfx', 'amb', 'ui'].includes(k)) Sfx.setVolumes();
      if (k === 'uiScale') document.documentElement.style.setProperty('--ui-scale', SETTINGS.uiScale);
      if (k === 'brightness' && this._btUpd) this._btUpd();
    });
    el.querySelectorAll('.tog').forEach(tg => tg.onclick = () => {
      const k = tg.dataset.t; SETTINGS[k] = !SETTINGS[k]; tg.classList.toggle('on', SETTINGS[k]); tg.setAttribute('aria-checked', SETTINGS[k]);
      if (k === 'showFps') $('fps').classList.toggle('hidden', !SETTINGS.showFps);
    });
    el.querySelectorAll('select').forEach(s => s.onchange = () => { SETTINGS[s.dataset.sel] = s.value; });
    el.querySelectorAll('.bind').forEach(b => b.onclick = (ev) => {
      ev.stopPropagation(); if (Input.capture) return; b.classList.add('wait'); b.textContent = t('btnPressKey');
      setTimeout(() => {
        Input.capture = code => {
          Input.capture = null; b.classList.remove('wait');
          if (code !== 'Escape') {
            const a = b.dataset.b, i = +b.dataset.i;
            for (const k in BINDS) BINDS[k] = BINDS[k].map(c => c === code ? null : c);
            BINDS[a][i] = code;
            for (const k in BINDS) BINDS[k] = BINDS[k].filter(Boolean);
            saveSettings();
          }
          this.settings(onBack, 'controls');
        };
      }, 50);
    });
    el.querySelector('[data-a=back]').onclick = () => { saveSettings(); onBack(); };
    el.querySelector('[data-a=defaults]').onclick = () => { resetSettings(); Sfx.setVolumes(); R.resize(); document.documentElement.style.setProperty('--ui-scale', 1); this.settings(onBack, tab); };
    const fs = el.querySelector('[data-a=fullscreen]'); if (fs) fs.onclick = () => { const d = document, p = d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen && d.documentElement.requestFullscreen(); if (p && p.then) p.then(() => this.settings(onBack, 'video'), () => { }); };
    const rh = el.querySelector('[data-a=resethints]'); if (rh) rh.onclick = () => { Meta.data.hints = {}; Meta.save(); UI.toast(t('toastHintsTitle'), t('toastHintsBody')); };
  },

  /* ---------------- pause ---------------- */
  pause(reason = null) {
    this._screenState = { id: 'pause', reason };
    const fl = locFloor(G.run.floor, FLOORS[G.run.floor]);
    const html = `<div class="panel" style="min-width:340px;text-align:center"><h2>${escapeHTML(t('pauseTitle'))}</h2>
      <div class="dim small" style="margin:-4px 0 10px">${escapeHTML(t('hudFloorPrefix', { r: roman(G.run.floor), name: fl.name }))} · ${fmtTime(G.run.time)}</div>
      ${reason === 'tab' ? `<p class="small gold" style="margin:0 0 10px">${escapeHTML(t('hudTabAutoPaused'))}</p>` : ''}
      <div class="menu">
        <button class="btn" data-a="resume">${escapeHTML(t('btnResume'))}</button>
        <button class="btn" data-a="journal">${escapeHTML(t('btnJournal'))}</button>
        <button class="btn" data-a="howto">${escapeHTML(t('btnHowto'))}</button>
        <button class="btn" data-a="settings">${escapeHTML(t('btnSettings'))}</button>
        <button class="btn" data-a="title">${escapeHTML(t('btnSaveQuit'))}</button>
        <button class="btn danger" data-a="abandon">${escapeHTML(t('btnAbandon'))}</button>
      </div>
      <p class="small dim" style="margin-top:12px">${escapeHTML(t('pauseNote'))}</p></div>`;
    const el = this.open('pause', html, { back: () => Svc.Game?.resume() });
    el.querySelector('[data-a=resume]').onclick = () => Svc.Game?.resume();
    el.querySelector('[data-a=journal]').onclick = () => this.journal('satchel', () => this.pause(reason));
    el.querySelector('[data-a=settings]').onclick = () => this.settings(() => this.pause(reason));
    el.querySelector('[data-a=howto]').onclick = () => this.howto(() => this.pause(reason));
    el.querySelector('[data-a=title]').onclick = () => Svc.Game?.quitToTitle();
    el.querySelector('[data-a=abandon]').onclick = () => this.confirm('abandonConfirmTitle', 'abandonConfirmText', once(() => Svc.Game?.abandon()), () => this.pause(reason));
  },

  /* ---------------- journal ---------------- */
  journal(tab = 'satchel', onBack = null) {
    this._screenState = { id: 'journal', tab, onBack };
    const P = G.P; const back = onBack || (() => Svc.Game?.resume());
    if (P.pendingLv > 0 && tab === 'satchel' && !onBack) { this.levelUp(); return; }
    const tabs = [['satchel', t('jTabSatchel')], ['pilgrim', t('jTabPilgrim')], ['relics', t('jTabRelics', { n: P.relics.length })], ['map', t('jTabMap')], ['notes', t('jTabNotes')]];
    let body = '';
    if (tab === 'satchel') {
      const wcard = (w, slot) => w
        ? `<div class="icard rar-${w.rarity}"><img src="${Icons.get(w.base)}" alt=""><div><div class="ic">${escapeHTML(slot)}</div><div class="in">${escapeHTML(locWeaponName(w))}</div><div class="id">${escapeHTML(weaponLine(w))}${weaponDesc(w) ? '<br>' + escapeHTML(weaponDesc(w)) : ''}</div></div></div>`
        : `<div class="icard" style="opacity:.5"><img src="${Icons.get('pistol')}" style="filter:brightness(.2)" alt=""><div><div class="ic">${escapeHTML(slot)}</div><div class="in dim">${escapeHTML(t('slotNone'))}</div><div class="id">${escapeHTML(t('slotRangedHint'))}</div></div></div>`;
      const items = Object.keys(P.inv).filter(k => P.inv[k] > 0);
      const icards = items.map(k => {
        const it = locItem(k, ITEMS[k]); const bi = P.belt.indexOf(k);
        return `<div class="icard" data-act="${k}"><img src="${Icons.get(k)}" alt=""><div style="flex:1"><div class="in">${escapeHTML(it.name)} <span class="ic">×${P.inv[k]}</span></div><div class="id">${escapeHTML(it.desc)}</div>${ITEMS[k].use ? `<div class="row" style="gap:4px;margin-top:5px"><button class="btn box sm" data-use="${k}">${escapeHTML(t('btnUse'))}</button>${ITEMS[k].belt ? [0, 1, 2, 3].map(i => `<button class="btn box sm ${bi === i ? 'focus' : ''}" data-belt="${k}" data-i="${i}" title="${escapeHTML(t('assignBeltTitle', { n: i + 1 }))}">${i + 1}</button>`).join('') : ''}</div>` : ''}</div></div>`;
      }).join('') || `<p class="dim">${escapeHTML(t('satchelEmpty'))}</p>`;
      body = `<div class="equip-row">${wcard(P.melee, t('slotMelee'))}${wcard(P.ranged, t('slotRanged'))}</div><h3>${escapeHTML(t('satchelHeader'))} <span class="small dim">· ${escapeHTML(t('hudShillings', { n: P.coins }))}</span></h3><div class="inv-grid">${icards}</div>`;
    } else if (tab === 'pilgrim') {
      const C = locClass(P.cls, CLASSES[P.cls]);
      const attrs = Object.entries(ATTRS).map(([k, A0]) => {
        const A = locAttr(k, A0);
        return `<div class="attr"><span class="av">${P.attrs[k]}</span><div class="an">${escapeHTML(A.name)}</div><div class="ad">${escapeHTML(A.desc)}</div>${P.attrPoints > 0 ? `<button class="btn box sm plus" data-attr="${k}">${escapeHTML(t('btnRaiseAttr'))}</button>` : ''}</div>`;
      }).join('');
      const boons = Object.entries(P.boons).map(([id, n]) => {
        const b0 = BOONS.find(x => x.id === id); if (!b0) return '';
        const b = locBoon(b0);
        return `<span class="boon-t" title="${escapeHTML(b.desc)}">${escapeHTML(b.name)}${n > 1 ? ' ×' + n : ''}</span>`;
      }).join('') || `<span class="dim small">${escapeHTML(t('boonsNone'))}</span>`;
      const flareCostTxt = P.cls === 'heretic' ? t('statSanCost', { n: 10 }) : P.fx.flareSan ? t('statSanCost', { n: P.fx.flareSan }) : t('statOilCost', { n: Math.round(P.flareCost) });
      body = `<div class="row"><h3 style="margin:0">${escapeHTML(P.displayName)} · ${escapeHTML(C.name)}</h3><span class="spacer"></span><span class="gold">${escapeHTML(t('hudLevel'))} ${P.level}</span><span class="dim small">${escapeHTML(t('insightProgress', { cur: P.xp, next: P.xpNext }))}</span></div>
        ${P.attrPoints ? `<p class="gold small">${escapeHTML(t('attrPointsLeft', { n: P.attrPoints }))}</p>` : ''}<div class="attr-grid" style="margin-top:10px">${attrs}</div>
        <div class="stat-table" style="max-width:520px">
          <span>${escapeHTML(t('hudVitality'))}</span><span>${Math.ceil(P.hp)} / ${P.maxHp}</span>
          <span>${escapeHTML(t('hudSanity'))}</span><span>${Math.ceil(P.sanity)} / ${P.maxSan}</span>
          <span>${escapeHTML(t('statMeleeMul'))}</span><span>×${P.meleeMul.toFixed(2)}</span>
          <span>${escapeHTML(t('statCritChance'))}</span><span>${Math.round((P.crit + P.melee.crit) * 100)}%</span>
          <span>${escapeHTML(t('statTakenMul'))}</span><span>×${P.takenMul.toFixed(2)}</span>
          <span>${escapeHTML(t('statLanternR'))}</span><span>${P.lanternR.toFixed(1)} m</span>
          <span>${escapeHTML(t('statOilBurn'))}</span><span>${escapeHTML(t('statOilPerMin', { n: (P.oilRate * 60).toFixed(1) }))}</span>
          <span>${escapeHTML(t('statFlareCost'))}</span><span>${escapeHTML(flareCostTxt)}</span>
        </div>
        <h3 style="margin-top:14px">${escapeHTML(t('boonsHeader'))}</h3><div class="boon-list">${boons}</div>
        <h3 style="margin-top:14px">${escapeHTML(t('thisDescentHeader'))}</h3><div class="stat-table" style="max-width:520px">
          <span>${escapeHTML(t('statTimeBelow'))}</span><span>${fmtTime(G.run.time)}</span>
          <span>${escapeHTML(t('statKills'))}</span><span>${G.run.stats.kills}</span>
          <span>${escapeHTML(t('statDmgDealt'))}</span><span>${Math.round(G.run.stats.dmgDealt)}</span>
          <span>${escapeHTML(t('statDmgTaken'))}</span><span>${Math.round(G.run.stats.dmgTaken)}</span>
          <span>${escapeHTML(t('statSeed'))}</span><span>${escapeHTML(G.run.seedLabel)}</span>
        </div>`;
    } else if (tab === 'relics') {
      body = P.relics.length
        ? `<div class="inv-grid">${P.relics.map(id => { const r = locRelic(RELIC_BY_ID[id]); return `<div class="icard ${r.curse ? 'cursed' : ''}"><img src="${Icons.get('relic_' + id)}" alt=""><div><div class="in">${escapeHTML(r.name)}</div><div class="id">${escapeHTML(r.desc)}</div></div></div>`; }).join('')}</div>`
        : `<p class="dim">${escapeHTML(t('noRelicsHeld'))}</p>`;
    } else if (tab === 'map') {
      body = `<div id="map-host"></div><p class="small dim" style="text-align:center">${t('mapLegend')}</p>`;
    } else {
      const list = G.run.notes.map(id => `<div class="note-li" data-n="${id}">${escapeHTML(locNote(NOTE_BY_ID[id], P.nameIdx, P.name).title)}</div>`).join('') || `<p class="dim">${escapeHTML(t('noNotesRun'))}</p>`;
      body = `<div class="two-col"><div class="note-list">${list}</div><div id="note-view" class="note-body dim">${escapeHTML(t('selectPageShort'))}</div></div>`;
    }
    const html = `<div class="panel"><div class="row"><h2 style="margin:0">${escapeHTML(t('journalTitle'))}</h2><span class="spacer"></span><span class="small dim">${escapeHTML(t('hudCloseHint', { k: actKey('journal') }))}</span></div>
      <div class="set-tabs" style="margin-top:10px">${tabs.map(([k, n]) => `<button class="tab ${k === tab ? 'on' : ''}" data-t="${k}">${escapeHTML(n)}</button>`).join('')}</div><div class="jbody">${body}</div></div>`;
    const el = this.open('journal', html, { back });
    el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => this.journal(b.dataset.t, onBack));
    el.querySelectorAll('[data-use]').forEach(b => b.onclick = (e) => { e.stopPropagation(); if (P.useItem(b.dataset.use)) this.journal('satchel', onBack); });
    el.querySelectorAll('[data-belt]').forEach(b => b.onclick = (e) => { e.stopPropagation(); const k = b.dataset.belt, i = +b.dataset.i; const old = P.belt.indexOf(k); if (old >= 0) P.belt[old] = P.belt[i]; P.belt[i] = k; this.belt(); this.journal('satchel', onBack); });
    el.querySelectorAll('[data-attr]').forEach(b => b.onclick = () => { if (P.attrPoints > 0) { P.attrs[b.dataset.attr]++; P.attrPoints--; P.recalc(); Sfx.play('pickup'); this.journal('pilgrim', onBack); } });
    el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { const n = NOTE_BY_ID[b.dataset.n]; const ln = locNote(n, P.nameIdx, P.name); $('note-view').innerHTML = `<h3>${escapeHTML(ln.title)}</h3>${escapeHTML(ln.text)}`; $('note-view').classList.remove('dim'); });
    if (tab === 'map') { $('map-host').appendChild(this.mapCanvas); this.drawMap(); }
  },

  drawMap() {
    const L = G.L, P = G.P, cv = this.mapCanvas;
    let x0 = L.W, y0 = L.H, x1 = 0, y1 = 0; const all = !!P.boons.reader;
    for (let y = 0; y < L.H; y++) for (let x = 0; x < L.W; x++) if (all ? L.cell[L.idx(x, y)] : L.explored[L.idx(x, y)]) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const pcx = Math.floor(P.x / CELL), pcz = Math.floor(P.z / CELL); x0 = Math.min(x0, pcx); y0 = Math.min(y0, pcz); x1 = Math.max(x1, pcx); y1 = Math.max(y1, pcz);
    let span = Math.max(x1 - x0, y1 - y0) + 7; span = Math.max(span, 16); const cxm = (x0 + x1) / 2, cym = (y0 + y1) / 2;
    const s = Math.floor(640 / span); cv.width = cv.height = span * s; const g = cv.getContext('2d');
    g.fillStyle = '#050403'; g.fillRect(0, 0, cv.width, cv.height);
    g.save(); g.translate(Math.round((span / 2 - cxm - 0.5) * s), Math.round((span / 2 - cym - 0.5) * s));
    for (let y = 0; y < L.H; y++) for (let x = 0; x < L.W; x++) {
      const k = L.idx(x, y); if (!L.explored[k] && !P.boons.reader) continue; const ct = L.cell[k];
      if (ct === C_SOLID) { let edge = false; for (const [dx, dy] of DIRS) if (L.open(x + dx, y + dy) && (L.explored[L.idx(clamp(x + dx, 0, L.W - 1), clamp(y + dy, 0, L.H - 1))] || P.boons.reader)) edge = true; if (edge) { g.fillStyle = '#3a3128'; g.fillRect(x * s, y * s, s, s); } continue; }
      g.fillStyle = ct === C_ROOM ? (L.explored[k] ? '#6d5f4b' : '#2e2820') : ct === C_CORR ? (L.explored[k] ? '#54483a' : '#28221c') : ct === C_DOOR ? '#8a6a3a' : ct === C_STAIRS ? '#b33' : '#555';
      g.fillRect(x * s, y * s, s, s);
    }
    const gate = G.ents.find(e => e.kind === 'gate'); if (gate && L.down && (L.explored[L.idx(L.down.x, L.down.y)] || L.explored[L.idx(L.down.ix, L.down.iy)])) { g.fillStyle = gate.opened ? '#6c6' : '#b33'; g.fillRect(L.down.x * s, L.down.y * s, s, s); }
    for (const e of G.ents) if ((e.kind === 'brazier' && e.ritual) || e.kind === 'merchant' || e.kind === 'shrine') { const cx = Math.floor(e.x / CELL), cz = Math.floor(e.z / CELL); if (!L.explored[L.idx(cx, cz)]) continue; g.fillStyle = e.kind === 'brazier' ? (e.lit ? '#f5a030' : '#7a4a20') : e.kind === 'merchant' ? '#cfc' : '#ccf'; g.beginPath(); g.arc(e.x / CELL * s, e.z / CELL * s, s * 0.35, 0, TAU); g.fill(); }
    const px = P.x / CELL * s, pz = P.z / CELL * s; const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
    g.fillStyle = '#e2c16a'; g.beginPath(); g.moveTo(px + fx * s * 0.9, pz + fz * s * 0.9); g.lineTo(px - fx * s * 0.5 + fz * s * 0.55, pz - fz * s * 0.5 - fx * s * 0.55); g.lineTo(px - fx * s * 0.5 - fz * s * 0.55, pz - fz * s * 0.5 + fx * s * 0.55); g.fill();
    g.restore();
  },

  levelUp() {
    this._screenState = { id: 'levelup' };
    const P = G.P; if (P.pendingLv <= 0) { Svc.Game?.resume(); return; }
    const allowMeta = !(G.run && G.run.daily);
    const count = (allowMeta && Meta.up('boon4')) ? 4 : 3;
    const pool = BOONS.filter(b => (P.boons[b.id] || 0) < b.max && !(b.id === 'marks' && !P.ranged));
    const offerLv = P.level - P.pendingLv + 1;
    const offer = this._offer && this._offerLv === offerLv ? this._offer : rollBoons(pool, count);
    this._offer = offer; this._offerLv = offerLv;
    const html = `<div class="panel" style="width:min(1000px,96vw);text-align:center"><h2>${escapeHTML(t('levelUpTitle'))}</h2>
      <p class="dim" style="margin-top:-6px">${escapeHTML(t('levelUpSub', { lv: this._offerLv, attr: P.attrPoints ? t('levelUpSubAttr') : '' }))}</p>
      ${P.attrPoints ? `<div class="attr-pick">${Object.entries(ATTRS).map(([k, A0]) => { const A = locAttr(k, A0); return `<button class="btn box sm" data-attr="${k}" title="${escapeHTML(A.desc)}">${escapeHTML(A.name)} ${P.attrs[k]} → ${P.attrs[k] + 1}</button>`; }).join('')}</div><p class="small dim">${escapeHTML(t('attrPointsLater', { n: P.attrPoints }))}</p>` : ''}
      <div class="cards">${offer.map(b0 => { const b = locBoon(b0); return `<div class="card" data-b="${b0.id}"><img src="${Icons.get('boon' + b0.kind)}" alt=""><div class="cn">${escapeHTML(b.name)}</div><div class="ck">${escapeHTML(b.kind)}${P.boons[b0.id] ? ` · ${P.boons[b0.id]}/${b0.max}` : ''}</div><div class="cd">${escapeHTML(b.desc)}</div></div>`; }).join('')}</div>
      ${allowMeta && Meta.up('reroll') && !this._rerolled ? `<button class="btn box sm" data-a="reroll">${escapeHTML(t('btnRerollBoons'))}</button>` : ''}</div>`;
    const el = this.open('levelup', html, { back: null });
    el.querySelectorAll('[data-attr]').forEach(b => b.onclick = () => { if (P.attrPoints > 0) { P.attrs[b.dataset.attr]++; P.attrPoints--; P.recalc(); Sfx.play('pickup'); this.levelUp(); } });
    el.querySelectorAll('[data-b]').forEach(c => c.onclick = () => {
      const id = c.dataset.b; P.boons[id] = (P.boons[id] || 0) + 1; P.pendingLv--; P.recalc();
      this._offer = null; this._rerolled = false; Sfx.play('relic');
      UI.notify(t('boonNotify', { name: locBoon(BOONS.find(b => b.id === id)).name }));
      if (P.pendingLv > 0) this.levelUp(); else Svc.Game?.resume();
    });
    const rr = el.querySelector('[data-a=reroll]'); if (rr) rr.onclick = () => { this._rerolled = true; this._offer = null; this.levelUp(); };
  },

  openShop(m, skipPause = false) {
    if (!skipPause) Svc.Game?.pauseFor('shop');
    const P = G.P;
    const render = () => {
      this._screenState = { id: 'shop', merchant: m };
      const rows = m.stock.map((s, i) => {
        let name, desc, icon, rar = '';
        if (s.weapon) { name = locWeaponName(s.weapon); desc = weaponLine(s.weapon) + (weaponDesc(s.weapon) ? ' · ' + weaponDesc(s.weapon) : ''); icon = s.weapon.base; rar = 'rar-' + s.weapon.rarity; }
        else if (s.relic) { const r = locRelic(RELIC_BY_ID[s.relic]); name = r.name; desc = r.desc; icon = 'relic_' + s.relic; rar = 'rar-2'; }
        else { const it = locItem(s.item, ITEMS[s.item]); name = it.name + (s.n > 1 ? ' ×' + s.n : ''); desc = it.desc; icon = s.item; }
        const can = s.qty > 0 && P.coins >= s.price;
        return `<div class="icard ${rar} ${can ? '' : 'cant'}" data-act="buy" data-i="${i}"><img src="${Icons.get(icon)}" alt=""><div style="flex:1"><div class="in">${escapeHTML(name)}</div><div class="id">${escapeHTML(desc)}</div></div><div class="price">${s.qty > 0 ? escapeHTML(t('hudShillingsShort', { n: s.price })) : escapeHTML(t('merchantSold'))}${s.qty > 1 ? `<br><span class="dim">×${s.qty}</span>` : ''}</div></div>`;
      }).join('');
      const html = `<div class="panel" style="width:min(900px,96vw)"><div class="row"><h2 style="margin:0">${escapeHTML(t('merchantTitle'))}</h2><span class="spacer"></span><span class="gold">${escapeHTML(t('hudShillings', { n: P.coins }))}</span></div>
        <p class="dim" style="margin:6px 0"><i>${escapeHTML(t('merchantQuote'))}</i></p><div class="shop-grid">${rows}</div>
        <div class="row center" style="margin-top:14px"><button class="btn box" data-a="leave">${escapeHTML(t('btnLeave'))}</button></div></div>`;
      const el = this.open('shop', html, { back: () => Svc.Game?.resume() });
      el.querySelectorAll('[data-act=buy]').forEach(c => c.onclick = () => {
        const s = m.stock[+c.dataset.i]; if (s.qty <= 0 || P.coins < s.price) { Sfx.play('locked', {}); return; }
        if (s.item) { const left = P.addItem(s.item, s.n); if (left >= s.n) { UI.toast(t('merchantSatchelFull'), t('merchantCantCarry', { name: locItem(s.item, ITEMS[s.item]).name })); return; } }
        else if (s.weapon) { const old = P.equipWeapon(s.weapon); if (old) G.ents.push(new Pickup('weapon', P.x, P.z, { weapon: old, pop: true })); }
        else if (s.relic) P.addRelic(s.relic);
        P.coins -= s.price; s.qty--; Sfx.play('coin'); Meta.achieve('merchant'); render();
      });
      el.querySelector('[data-a=leave]').onclick = () => Svc.Game?.resume();
    };
    render();
  },

  openShrine(sh, skipPause = false) {
    if (!skipPause) Svc.Game?.pauseFor('shrine');
    this._screenState = { id: 'shrine', shrine: sh };
    const P = G.P;
    const html = `<div class="panel" style="width:min(760px,96vw);text-align:center"><h2>${escapeHTML(t('shrineTitle'))}</h2><p class="dim"><i>${escapeHTML(t('shrineQuote'))}</i></p>
      <div class="cards">${sh.offers.map((o0, i) => {
        const o = locShrine(o0);
        return `<div class="card ${o0.can(P) ? '' : 'cant'}" data-o="${i}" style="${o0.can(P) ? '' : 'opacity:.45'}"><img src="${Icons.get(o0.id === 'blood' ? 'heart' : o0.id === 'mind' ? 'wits' : o0.id === 'oil' ? 'oil' : o0.id === 'coin' ? 'coins' : o0.id === 'relic' ? 'relic' : 'faith')}" alt=""><div class="cn">${escapeHTML(o.name)}</div><div class="cd">${escapeHTML(o.desc)}</div></div>`;
      }).join('')}</div>
      <button class="btn box" data-a="leave">${escapeHTML(t('shrineLeave'))}</button></div>`;
    const el = this.open('shrine', html, { back: () => Svc.Game?.resume() });
    el.querySelectorAll('[data-o]').forEach(c => c.onclick = () => {
      const o = sh.offers[+c.dataset.o]; if (!o.can(P)) { Sfx.play('locked', {}); return; }
      sh.used = true; o.apply(P); Sfx.play('bell', { near: true, pitch: 1.5, vol: 0.6 }); Meta.achieve('shrine'); UI.stats(); Svc.Game?.resume();
      if (P.attrPoints) UI.notify(t('shrineUnspentAttrs', { k: actKey('journal') }));
    });
    el.querySelector('[data-a=leave]').onclick = () => Svc.Game?.resume();
  },

  showNote(n, skipPause = false) {
    if (!skipPause) Svc.Game?.pauseFor('note');
    this._screenState = { id: 'note', note: n };
    const ln = locNote(n, G.P && G.P.nameIdx, G.P && G.P.name);
    const html = `<div class="panel" style="max-width:680px"><h3 style="text-align:center">${escapeHTML(ln.title)}</h3><div class="note-body">${escapeHTML(ln.text)}</div>${n.maren ? `<p class="small gold" style="text-align:center;margin-top:16px">${escapeHTML(t('marenLettersProgress', { n: Meta.marenFound() }))}</p>` : ''}<div class="row center" style="margin-top:14px"><button class="btn box" data-a="close">${escapeHTML(t('btnClose'))} <kbd>${escapeHTML(actKey('interact'))}</kbd></button></div></div>`;
    const el = this.open('note', html, { back: () => Svc.Game?.resume() }); el.querySelector('[data-a=close]').onclick = () => Svc.Game?.resume();
  },

  transition(floor, onGo) {
    this._screenState = { id: 'transition', floor, onGo };
    const F = locFloor(floor, FLOORS[floor]); const Z = locZone(ZONES[zoneOf(floor)]); const P = G.P;
    const isAbyss = floor > FINAL_FLOOR;
    const numTxt = floor === FINAL_FLOOR ? t('hudLastFloor') : isAbyss ? `${t('hudFloorNum', { r: roman(floor) })} · ${t('hudAbyssTag', { n: floor - FINAL_FLOOR })}` : t('hudFloorNum', { r: roman(floor) });
    const html = `<div class="fl-num">${escapeHTML(numTxt)}</div><div class="fl-name">${escapeHTML(F.name)}</div><div class="fl-quote">${escapeHTML(F.quote)}</div>
      <div class="dim small" style="margin-top:22px;letter-spacing:.2em;text-transform:uppercase">${escapeHTML(Z)}</div>
      ${P && P.pendingLv ? `<button class="btn box" data-a="lvl" style="margin-top:22px">${escapeHTML(t('btnGrowStronger', { n: P.pendingLv }))}</button>` : ''}
      <button class="btn" data-a="go" style="margin-top:${P && P.pendingLv ? 6 : 26}px">${escapeHTML(t('btnDescend'))}</button>`;
    const el = this.open('transition', html, { back: null });
    const go = once(onGo); el.querySelector('[data-a=go]').onclick = go;
    const lv = el.querySelector('[data-a=lvl]'); if (lv) lv.onclick = () => { if (Svc.Game) Svc.Game.afterLevel = () => this.transition(floor, onGo); this.levelUp(); };
  },

  dead(sum) {
    this._screenState = { id: 'dead', sum };
    const C = locClass(sum.cls || 'lamplighter', CLASSES[sum.cls || 'lamplighter']);
    const pname = resolvePilgrimName(sum.nameIdx, sum.name);
    const epitaph = t('deadEpitaph', {
      name: pname, cls: isZh() ? C.name : C.name.replace(/^The /, '').toLowerCase(),
      floor: formatFloorOrder(sum.floor), cause: locCause(sum.cause), time: fmtTime(sum.time)
    });
    const unlockHint = sum.nextUnlockCls ? t('deadUnlockHint', { cls: locClass(sum.nextUnlockCls, CLASSES[sum.nextUnlockCls]).name }) : '';
    const ds = t('deadStats');
    const html = `<h1>${escapeHTML(t('deadTitle'))}</h1><div class="epitaph">${escapeHTML(epitaph)}</div>
      <div class="run-stats">${[[ds.floor, roman(sum.floor)], [ds.level, sum.level], [ds.time, fmtTime(sum.time)], [ds.kills, sum.kills], [ds.relics, sum.relics], [ds.notes, sum.notes]].map(([k, v]) => `<div class="rs"><b>${v}</b><span>${escapeHTML(k)}</span></div>`).join('')}</div>
      <div class="embers-gain">+${escapeHTML(t('hudEmbers', { n: sum.embers }))} <span class="dim small">(${escapeHTML(t('hudEmbersHeld', { n: Meta.data.embers }))})</span></div>
      ${unlockHint ? `<p class="small dim" style="text-align:center">${escapeHTML(unlockHint)}</p>` : ''}
      <div class="menu" style="margin-top:16px">
        <button class="btn" data-a="again">${escapeHTML(t('btnDescendAgain'))}</button>
        <button class="btn" data-a="copyrep">${escapeHTML(t('btnCopyReport'))}</button>
        <button class="btn" data-a="vigil">${escapeHTML(t('btnVigil'))}</button>
        <button class="btn" data-a="title">${escapeHTML(t('btnReturnSurface'))}</button>
      </div>`;
    const el = this.open('dead', html);
    el.querySelector('[data-a=again]').onclick = () => { Svc.Game?.toTitle(true); this.classSelect(!!sum.daily); };
    el.querySelector('[data-a=copyrep]').onclick = () => copyText(formatRunReport(sum)).then(() => this.toast(t('toastCopiedTitle'), t('toastCopiedReport')));
    el.querySelector('[data-a=vigil]').onclick = () => { Svc.Game?.toTitle(true); this.vigil(); };
    el.querySelector('[data-a=title]').onclick = () => Svc.Game?.toTitle();
  },

  endingChoice() {
    this._screenState = { id: 'ending' };
    const mf = Meta.marenFound();
    const html = `<div class="story"><p>${escapeHTML(t('endingChoiceP1'))}</p><p class="dim">${escapeHTML(t('endingChoiceP2'))}</p></div>
      <div class="menu" style="margin-top:20px">
        <button class="btn" data-e="relight">${escapeHTML(t('endingRelightBtn'))}</button>
        <button class="btn" data-e="snuff">${escapeHTML(t('endingSnuffBtn'))}</button>
        ${mf >= 5 ? `<button class="btn" data-e="maren" style="color:var(--gold-hi)">${escapeHTML(t('endingMarenBtn'))}</button>` : `<p class="small dim" style="margin-top:12px">${mf ? escapeHTML(t('endingMarenHint', { n: mf })) : ''}</p>`}
        <button class="btn" data-a="endless" style="margin-top:10px;color:var(--gold)">${escapeHTML(t('btnEnterEndless'))}</button>
      </div>`;
    const el = this.open('ending', html);
    const pick = once(k => Svc.Game?.ending(k)); el.querySelectorAll('[data-e]').forEach(b => b.onclick = () => pick(b.dataset.e));
    const endBtn = el.querySelector('[data-a=endless]'); if (endBtn) endBtn.onclick = once(() => Svc.Game?.enterEndless());
  },

  endingText(kind, sum) {
    this._screenState = { id: 'ending', endingKind: kind, sum };
    const endMap = t('endings');
    const T = endMap[kind] || endMap.relight;
    const ds = t('deadStats');
    const canEndless = !!(G.run && G.P && !G.P.dead && G.run.floor === FINAL_FLOOR);
    const html = `<h1 style="font-size:clamp(26px,4vw,48px);letter-spacing:.2em;text-transform:uppercase;text-align:center">${escapeHTML(T[0])}</h1>
      <div class="story">${T[1].map((p, i) => `<p style="animation-delay:${i * 1.6}s">${escapeHTML(p)}</p>`).join('')}</div>
      <div class="run-stats" style="animation:rise 1s ${T[1].length * 1.6}s both">${[[ds.time, fmtTime(sum.time)], [ds.level, sum.level], [ds.kills, sum.kills], [ds.relics, sum.relics], [ds.notes, sum.notes]].map(([k, v]) => `<div class="rs"><b>${v}</b><span>${escapeHTML(k)}</span></div>`).join('')}</div>
      <div class="embers-gain" style="animation:rise 1s ${T[1].length * 1.6 + 0.4}s both">+${escapeHTML(t('hudEmbers', { n: sum.embers }))}</div>
      <div class="menu" style="animation:rise 1s ${T[1].length * 1.6 + 0.8}s both">
        ${canEndless ? `<button class="btn" data-a="endless" style="color:var(--gold-hi)">${escapeHTML(t('btnEnterEndless'))}</button>` : ''}
        <button class="btn" data-a="copyrep">${escapeHTML(t('btnCopyReport'))}</button>
        <button class="btn" data-a="title">${escapeHTML(t('btnReturnSurface'))}</button>
        <button class="btn" data-a="credits">${escapeHTML(t('btnCredits'))}</button>
      </div>`;
    const el = this.open('ending', html);
    const endBtn = el.querySelector('[data-a=endless]'); if (endBtn) endBtn.onclick = once(() => Svc.Game?.enterEndless());
    el.querySelector('[data-a=copyrep]').onclick = () => copyText(formatRunReport(sum)).then(() => this.toast(t('toastCopiedTitle'), t('toastCopiedReport')));
    el.querySelector('[data-a=title]').onclick = () => Svc.Game?.toTitle();
    el.querySelector('[data-a=credits]').onclick = () => { Svc.Game?.toTitle(true); this.credits(); };
  },

  intro(onDone) {
    this._screenState = { id: 'intro', onDone };
    const lines = t('introLines');
    const html = `<div class="story">${lines.map((l, i) => `<p style="animation-delay:${i * 1.8}s">${escapeHTML(l)}</p>`).join('')}</div><button class="btn" data-a="go" style="animation:rise 1s ${lines.length * 1.8}s both">${escapeHTML(t('btnTakeLantern'))}</button>`;
    const go = once(onDone); const el = this.open('intro', html, { back: go }); el.querySelector('[data-a=go]').onclick = go;
  },
};
