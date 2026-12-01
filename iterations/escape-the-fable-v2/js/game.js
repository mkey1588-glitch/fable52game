// A play session: first-person exploration, interaction, inventory, notebook, hints, touch controls, splits & debrief.
import * as THREE from 'three';
import { CATALOG } from './catalog.js';
import { THEMES } from './themes.js';
import { propById, thingsFor, thingsAt, photoDiff, canSecret, readable } from './levelops.js';
import { notebookUI, pending } from './notebook.js';
import { thingInfo, propName, lockSummary, newProgress, canUnlock, possibleActions, checkLevel, encodeShare } from './manifest.js';
import { World } from './world.js';
import { Player } from './player.js';
import { el, $, openModal, closeModal, modalOpen, toast, thingIcon, symbolSVG, sfx, ambience } from './ui.js';
import { digitsUI, dialUI, wheelUI } from './lockui.js';
import { mergeUI } from './mergeui.js';
import { parrotUI } from './parrotui.js';
import { t, getLang, toggleLang, onLangChange, locTheme, locSymbolName, locPropName, locPropDesc, locPropHide } from './i18n.js';
import { SplitTracker, recordDailyCompletion } from './v2.js';

const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const fmtSplit = (s) => `+${fmtTime(s)}`;

function detectTouch() {
  try {
    return ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  } catch (e) {
    return false;
  }
}

export class Game {
  constructor(app, level, opts = {}) {
    this.app = app; this.level = level; this.opts = opts;
    this.rawTheme = THEMES[level.theme];
    this.theme = locTheme(this.rawTheme);
    this.world = new World(level, app.qualityPreset);
    this.camera = new THREE.PerspectiveCamera(68, 1, 0.05, 60);
    this.player = new Player(this.camera, app.canvas);
    this.player.place(checkLevel(level).spawn);
    this.ray = new THREE.Raycaster();
    this.prog = newProgress();
    this.carry = []; this.notes = []; this.lockState = {}; this.hintLevel = {}; this.hints = 0;
    // notebook work: solved code-breakers, pieced notes, joined halves, crossed-out words, photograph
    this.worked = new Set(); this.pieced = new Set(); this.joined = new Set(); this.struck = {}; this.sheet = {}; this.photoFound = new Set(); this.photoDone = false; this.revealed = new Set();
    this.splits = new SplitTracker();
    app.look(this.rawTheme);
    this.player.sway = this.rawTheme.mood.sway || 0;
    this.time = 0; this.won = false; this.started = false; this.paused = false; this.target = null;
    this.touchActive = detectTouch();
    this.totalLocks = level.props.filter((p) => p.lock).length;
    this.handlers = [];
    const on = (tEl, ev, fn, opt) => { tEl.addEventListener(ev, fn, opt); this.handlers.push(() => tEl.removeEventListener(ev, fn, opt)); };
    on(document, 'keydown', (e) => this.key(e));
    on(app.canvas, 'click', () => this.click());
    on(document, 'pointerlockchange', () => this.refreshHud());
    on(window, 'touchstart', () => {
      if (!this.touchActive) {
        this.touchActive = true;
        this.refreshHud();
      }
    }, { passive: true });
    this.bindTouchLook(on);
    this.handlers.push(onLangChange(() => {
      this.theme = locTheme(this.rawTheme);
      this.buildHud();
    }));
    this.buildHud();
    this.showIntro();
  }

  blankInfo() {
    return {
      name: t('blank.title'),
      title: t('blank.title'),
      lines: [t('blank.line')],
    };
  }

  bindTouchLook(on) {
    let lookTouchId = null;
    let lastX = 0, lastY = 0;
    let moved = false;
    on(this.app.canvas, 'touchstart', (e) => {
      if (!this.started || this.won || this.paused || modalOpen()) return;
      if (lookTouchId !== null) return;
      const touch = e.changedTouches[0];
      if (!touch) return;
      lookTouchId = touch.identifier;
      lastX = touch.clientX;
      lastY = touch.clientY;
      moved = false;
      this.player.enabled = true;
    }, { passive: true });
    on(this.app.canvas, 'touchmove', (e) => {
      if (lookTouchId === null || !this.started || this.won || this.paused || modalOpen()) return;
      for (const touch of e.changedTouches) {
        if (touch.identifier === lookTouchId) {
          const dx = touch.clientX - lastX;
          const dy = touch.clientY - lastY;
          if (Math.hypot(dx, dy) > 4) moved = true;
          lastX = touch.clientX;
          lastY = touch.clientY;
          this.player.lookBy(dx, dy, 0.005);
          e.preventDefault();
          break;
        }
      }
    }, { passive: false });
    const endTouch = (e) => {
      for (const touch of e.changedTouches) {
        if (touch.identifier === lookTouchId) {
          lookTouchId = null;
          if (!moved && this.started && !this.won && !this.paused && !modalOpen() && this.target) {
            this.interact();
          }
          break;
        }
      }
    };
    on(this.app.canvas, 'touchend', endTouch, { passive: true });
    on(this.app.canvas, 'touchcancel', endTouch, { passive: true });
  }

  onPause() {
    this.paused = true;
    this.player.clearInput();
    this.resetStickVisual();
    this.refreshHud();
  }

  onResume() {
    this.paused = false;
    this.refreshHud();
  }

  // ---------------------------------------------------------------- HUD
  buildHud() {
    const hud = $('#hud');
    hud.hidden = false;
    const resumeTitle = el('b', {}, t('hud.clickLookTitle'));
    const resumeSub = el('span', {}, t('hud.clickLookSub'));
    const touchPrompt = el('span', { class: 'touch-prompt' }, '');
    const touchInteractBtn = el('button', {
      id: 'btn-touch-interact',
      class: 'touch-btn interact',
      type: 'button',
      onclick: () => this.interact(),
    }, el('b', {}, 'E'), el('span', {}, t('hud.touchInteract')), touchPrompt);

    const stickKnob = el('div', { id: 'touch-knob' });
    const stickPad = el('div', { id: 'touch-stick', 'aria-label': 'Movement joystick' }, stickKnob);
    this.bindVirtualStick(stickPad, stickKnob);

    const touchOverlay = el('div', { id: 'touch-ui', hidden: !this.touchActive },
      stickPad,
      el('div', { id: 'touch-actions' },
        el('div', { class: 'touch-pills' },
          el('button', { class: 'touch-pill', type: 'button', onclick: () => this.notebook() }, t('hud.touchNotebook')),
          el('button', { class: 'touch-pill', type: 'button', onclick: () => this.notebook('items') }, t('hud.touchInventory')),
          el('button', { class: 'touch-pill', type: 'button', onclick: () => this.hint() }, t('hud.touchHint'))
        ),
        touchInteractBtn
      )
    );

    this.ui = {
      prompt: el('div', { id: 'prompt' }),
      inv: el('div', { id: 'inv' }),
      timer: el('span', { class: 'timer' }, fmtTime(this.time)),
      locks: el('span', { class: 'locks' }),
      resume: el('div', { id: 'resume' }, el('div', {}, resumeTitle, resumeSub)),
      resumeTitle,
      resumeSub,
      qualityBtn: el('button', {
        id: 'btn-hud-quality',
        class: 'btn small',
        onclick: () => {
          const q = this.app.cycleQuality();
          toast(t('quality.toast', { label: t('quality.' + q) }), 2000);
          this.refreshHud();
        },
      }),
      langBtn: el('button', {
        id: 'btn-hud-lang',
        class: 'btn small',
        onclick: () => toggleLang(),
      }, t('menu.langLabel')),
      touchOverlay,
      touchInteractBtn,
      touchPrompt,
      stickKnob,
    };

    const dailyBadge = this.opts.dailyDate
      ? el('span', { class: 'daily-pill' }, t('daily.hudBadge', { date: this.opts.dailyDate }))
      : null;

    hud.replaceChildren(
      el('div', { id: 'topbar' },
        el('div', { class: 'title' }, el('b', {}, this.level.name), el('span', {}, `${this.theme.name}, ${this.rawTheme.year}`)),
        dailyBadge,
        this.ui.locks,
        this.ui.timer,
        (this.ui.nb = el('button', { class: 'btn small', onclick: () => this.notebook() }, t('hud.notebook'))),
        (this.ui.ib = el('button', { class: 'btn small', onclick: () => this.notebook('items') }, t('hud.inventory'))),
        el('button', { class: 'btn small', onclick: () => this.hint() }, t('hud.hint')),
        this.ui.qualityBtn,
        this.ui.langBtn,
        el('button', { class: 'btn small', onclick: () => this.quitPrompt() }, this.opts.fromEditor ? t('hud.backWorkshop') : t('hud.menu'))
      ),
      el('div', { id: 'crosshair' }),
      this.ui.prompt,
      this.ui.inv,
      this.ui.resume,
      this.ui.touchOverlay
    );
    this.refreshHud();
  }

  bindVirtualStick(pad, knob) {
    let activePointer = null;
    const maxR = 44;
    const updateFromClient = (cx, cy) => {
      const r = pad.getBoundingClientRect();
      const ox = r.left + r.width / 2;
      const oy = r.top + r.height / 2;
      let dx = cx - ox;
      let dy = cy - oy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
      knob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      this.player.setVirtualMove(dx / maxR, -dy / maxR);
    };
    const reset = () => {
      activePointer = null;
      this.resetStickVisual();
      this.player.setVirtualMove(0, 0);
    };
    pad.addEventListener('pointerdown', (e) => {
      if (!this.started || this.won || this.paused || modalOpen()) return;
      e.preventDefault();
      e.stopPropagation();
      activePointer = e.pointerId;
      this.player.enabled = true;
      if (pad.setPointerCapture) { try { pad.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } }
      updateFromClient(e.clientX, e.clientY);
    });
    pad.addEventListener('pointermove', (e) => {
      if (e.pointerId !== activePointer) return;
      e.preventDefault();
      updateFromClient(e.clientX, e.clientY);
    });
    pad.addEventListener('pointerup', (e) => { if (e.pointerId === activePointer) reset(); });
    pad.addEventListener('pointercancel', (e) => { if (e.pointerId === activePointer) reset(); });
  }

  resetStickVisual() {
    if (this.ui && this.ui.stickKnob) {
      this.ui.stickKnob.style.transform = 'translate(0px, 0px)';
    }
  }

  refreshHud() {
    if (!this.ui || this.dead) return;
    const done = this.level.props.filter((p) => p.lock && this.prog.opened.has(p.id)).length;
    this.ui.locks.textContent = t('hud.locks', { done, total: this.totalLocks });
    this.ui.qualityBtn.textContent = `${t('menu.quality')}: ${t('quality.short.' + this.app.quality)}`;
    const items = this.items(), todo = pending(this);
    this.ui.inv.replaceChildren(...(items.length
      ? items.map((it) => el('button', {
        class: 'chip' + (it.partner ? ' can' : ''),
        title: it.partner ? t('hud.canJoin', { name: it.partner.name.toLowerCase() }) : it.info.lines[0],
        onclick: () => this.notebook('items'),
      }, el('span', { svg: thingIcon(it.t, it.info, 30) }), it.info.name, it.partner ? el('i', {}, '⚙') : null))
      : [el('span', { class: 'empty' }, t('hud.emptyPockets'))]));
    this.ui.nb.classList.toggle('ping', todo.notes > 0);
    this.ui.ib.classList.toggle('ping', todo.items > 0);

    if (this.paused) {
      this.ui.resumeTitle.textContent = t('hud.pausedTitle');
      this.ui.resumeSub.textContent = t('hud.pausedSub');
    } else {
      this.ui.resumeTitle.textContent = t('hud.clickLookTitle');
      this.ui.resumeSub.textContent = t('hud.clickLookSub');
    }

    const showResume = this.started && !this.won && !modalOpen() && (this.paused || (!this.player.locked && !this.touchActive));
    this.ui.resume.hidden = !showResume;
    this.ui.touchOverlay.hidden = !this.touchActive || !this.started || this.won || modalOpen();
    $('#crosshair').hidden = !this.started || this.won || modalOpen() || (!this.player.locked && !this.touchActive);
  }

  thing(id) { return this.level.things.find((tItem) => tItem.id === id); }

  // What the player is carrying, as shown: joined halves appear as the whole object.
  items() {
    const out = [];
    const held = this.carry.map((id) => this.thing(id));
    const matches = held.find((tItem) => tItem.kind === 'aid' && tItem.aid === 'matches');
    const blank = held.find((tItem) => tItem.kind === 'clue');
    const blankMeta = this.blankInfo();
    for (const tItem of held) {
      // a note in invisible ink sits in the pocket as a blank sheet until it is warmed
      if (tItem.kind === 'clue') {
        out.push({
          t: { ...tItem, blank: true },
          info: blankMeta,
          partner: matches ? thingInfo(this.level, matches) : null,
          verb: t('blank.verb'),
          act: () => this.reveal(tItem),
          idle: t('blank.idle'),
        });
        continue;
      }
      if (tItem.kind === 'aid') {
        const use = tItem.aid === 'matches' && blank;
        out.push({
          t: tItem,
          info: thingInfo(this.level, tItem),
          partner: use ? blankMeta : null,
          verb: t('matches.verb'),
          act: () => this.reveal(blank),
          idle: tItem.aid === 'lens' ? t('lens.idle') : t('matches.idle'),
        });
        continue;
      }
      if (tItem.half && this.joined.has(tItem.for)) {
        if (tItem.half === 'a') { const whole = { ...tItem, half: undefined }; out.push({ t: whole, info: thingInfo(this.level, whole) }); }
        continue;
      }
      const mate = tItem.half && this.carry.map((x) => this.thing(x)).find((o) => o.for === tItem.for && o.kind === tItem.kind && o.half && o.half !== tItem.half);
      out.push({ t: tItem, info: thingInfo(this.level, tItem), partner: mate ? thingInfo(this.level, mate) : null, act: () => this.join(tItem.for) });
    }
    return out;
  }

  reveal(tItem) {
    this.revealed.add(tItem.id);
    this.carry = this.carry.filter((id) => id !== tItem.id);
    this.notes.push(tItem.id);
    sfx('found');
    toast(t('say.warmed'), 5000);
    this.refreshHud();
  }

  join(pid) {
    this.joined.add(pid);
    sfx('merge');
    const tItem = thingsFor(this.level, pid).find((x) => x.half === 'a');
    const name = thingInfo(this.level, { ...tItem, half: undefined }).name;
    toast(t('say.joined', { name: getLang() === 'zh' ? name : name.toLowerCase() }));
    this.refreshHud();
  }

  say(msg) { toast(msg); }

  // ---------------------------------------------------------------- modals
  modal(content, o = {}) {
    this.player.enabled = false;
    this.player.clearInput();
    this.resetStickVisual();
    this.player.unlock();
    openModal(content, { ...o, onClose: () => { if (o.onClose) o.onClose(); this.resume(); } });
    this.refreshHud();
  }

  resume() {
    if (this.won || modalOpen()) return;
    this.player.enabled = true;
    if (!this.touchActive) this.player.lock();
    setTimeout(() => this.refreshHud(), 60);
  }

  showIntro() {
    const ok = () => { this.started = true; ambience(this.rawTheme.mood.sound); closeModal(); };
    this.modal(el('div', { class: 'intro' },
      el('p', { class: 'kicker' }, `${this.theme.name} · ${this.rawTheme.year}`),
      el('h1', {}, this.level.name),
      el('p', { class: 'story' }, this.level.intro || this.theme.intro),
      el('ul', { class: 'howto' },
        el('li', {}, el('b', {}, t('intro.rule1')), ' ', t('intro.rule1b')),
        el('li', {}, el('b', {}, t('intro.rule2')), ' ', t('intro.rule2b'), ' ', el('span', { svg: symbolSVG('star', 16) }), ' ', el('span', { svg: symbolSVG('moon', 16) })),
        el('li', {}, el('b', {}, t('intro.rule3')), ' ', t('intro.rule3b')),
        el('li', {}, t('intro.rule4'))
      ),
      el('button', { class: 'btn primary big', autofocus: true, onclick: ok }, t('intro.begin'))), { sticky: true, onClose: () => { this.started = true; } });
  }

  paper(tItem, extra) {
    const blank = tItem.needs === 'matches' && !this.revealed.has(tItem.id);
    if (blank) {
      const bInfo = this.blankInfo();
      return el('div', { class: 'paper' }, el('span', { class: 'bigicon', svg: thingIcon({ blank: true }, bInfo, 64) }), el('h3', {}, bInfo.title), el('p', {}, bInfo.lines[0]));
    }
    const info = thingInfo(this.level, tItem);
    return el('div', { class: 'paper' + (tItem.kind === 'clue' && tItem.at.slot !== 'shown' ? ' note' : '') + (tItem.style === 'logic' ? ' mono' : '') },
      info.symbol ? el('span', { class: 'stamp', svg: symbolSVG(info.symbol, 44), title: locSymbolName(info.symbol) }) : null,
      tItem.kind !== 'clue' ? el('span', { class: 'bigicon', svg: thingIcon(tItem, info, 64) }) : null,
      el('h3', {}, info.title),
      ...info.lines.map((l) => el('p', {}, l)),
      extra || null);
  }

  showThing(tItem) { this.modal(el('div', {}, this.paper(tItem), el('button', { class: 'btn primary', autofocus: true, onclick: () => closeModal() }, t('common.ok')))); }

  found(things, heading) {
    sfx('found');
    const subKey = things.some((x) => x.needs === 'matches') ? 'found.subBlank'
      : things.some((x) => x.kind === 'photo') ? 'found.subPhoto'
        : things.some((x) => x.style === 'logic') ? 'found.subLogic'
          : things.some((x) => x.kind === 'clue') ? 'found.subClue'
            : things.some((x) => x.half) ? 'found.subHalf'
              : 'found.subPocket';
    this.modal(el('div', { class: 'found' },
      el('p', { class: 'kicker' }, heading),
      el('h2', {}, things.length > 1 ? t('found.many') : t('found.one')),
      el('div', { class: 'papers' }, things.map((x) => this.paper(x))),
      el('p', { class: 'sub' }, t(subKey)),
      el('button', { class: 'btn primary', autofocus: true, onclick: () => closeModal() }, t('found.take'))));
  }

  notebook(tab = 'clues') {
    if (!this.started || this.won) return;
    this.modal(notebookUI(this, tab), { wide: true });
  }

  // ---------------------------------------------------------------- interaction
  key(e) {
    if (this.won) return;
    if (modalOpen()) {
      if ((e.code === 'KeyN' || e.code === 'KeyI' || e.code === 'Tab') && $('#panel .notebook')) { e.preventDefault(); return closeModal(); }
      if (e.code === 'Escape' || ((e.code === 'KeyE' || e.code === 'Enter') && !e.target.closest('.lockui') && !$('#panel .notebook'))) {
        if ($('#modal').dataset.sticky && e.code === 'Escape') return;
        e.preventDefault();
        if (e.code !== 'Escape') { const b = $('#panel .btn.primary'); if (b) return b.click(); }
        closeModal();
      }
      return;
    }
    if (!this.started) return;
    if (e.code === 'KeyE' || e.code === 'Space') { e.preventDefault(); this.interact(); }
    else if (e.code === 'KeyN' || e.code === 'Tab') { e.preventDefault(); this.notebook(); }
    else if (e.code === 'KeyI') this.notebook('items');
    else if (e.code === 'KeyH') this.hint();
  }

  click() {
    if (!this.started || this.won || modalOpen()) return;
    if (this.paused) { this.paused = false; this.refreshHud(); }
    if (this.touchActive) {
      if (this.target) this.interact();
      return;
    }
    if (!this.player.locked) { this.player.enabled = true; this.player.lock(); setTimeout(() => this.refreshHud(), 60); return; }
    this.interact();
  }

  promptFor(p) {
    const { def, cat } = p;
    const name = propName(def);
    if (cat.parrot) return t('prompt.parrot');
    if (cat.container) return this.prog.opened.has(def.id) ? null : def.lock ? t('prompt.inspectLock', { name }) : t('prompt.open', { name });
    if (cat.hide) return this.prog.searched.has(def.id) ? null : locPropHide(def.type, cat.hide);
    if (this.disturbed(def)) return t('prompt.search', { name });
    if (thingsAt(this.level, def.id, 'shown').length) return t('prompt.examine', { name });
    return t('prompt.look', { name });
  }

  // furniture the photograph has given away, not yet searched
  disturbed(def) { return this.photoDone && canSecret(CATALOG[def.type]) && photoDiff(this.level, def.id) && !this.prog.searched.has(def.id); }

  interact() {
    const p = this.target;
    if (!p) return;
    const { def, cat } = p, level = this.level;
    const name = propName(def);
    sfx('click');
    if (this.disturbed(def)) {
      this.prog.searched.add(def.id);
      const got = thingsAt(level, def.id, 'secret');
      return got.length ? this.collect(got, t('say.disturbedSearch', { name })) : this.say(t('say.disturbedEmpty', { name }));
    }
    if (cat.parrot) {
      const spoken = thingsAt(level, def.id, 'spoken')[0], st = (this.lockState[def.id] = this.lockState[def.id] || {});
      const secret = spoken ? { symbol: propById(level, spoken.for).lock.symbol, line: thingInfo(level, spoken).lines[0] } : null;
      return this.modal(parrotUI(this.rawTheme, def.id, st, secret, () => { if (!this.prog.known.has(spoken.id)) { this.prog.known.add(spoken.id); this.notes.push(spoken.id); this.refreshHud(); } }));
    }
    if (cat.container) {
      if (this.prog.opened.has(def.id)) return this.say(t('say.openEmpty', { name }));
      return def.lock ? this.tryLock(def) : this.open(def);
    }
    if (cat.hide) {
      if (this.prog.searched.has(def.id)) return this.say(t('say.nothingElse'));
      this.prog.searched.add(def.id);
      this.world.animate(def.id, 'search');
      const got = thingsAt(level, def.id, 'hidden');
      const verb = locPropHide(def.type, cat.hide);
      return got.length ? this.collect(got, verb + '…') : this.say(t('say.nothingDust', { verb }));
    }
    const shown = thingsAt(level, def.id, 'shown')[0];
    if (shown && !readable(level, shown, this.prog.known)) {
      const sym = locSymbolName(propById(level, shown.for).lock.symbol).toLowerCase();
      return this.say(t('say.tooTiny', { name, sym }));
    }
    if (shown) {
      const fresh = !this.prog.known.has(shown.id);
      if (fresh) { this.prog.known.add(shown.id); this.notes.push(shown.id); }
      return this.modal(el('div', {},
        el('p', { class: 'kicker' }, locPropName(def.type, cat.name)),
        this.paper(shown),
        fresh ? el('p', { class: 'sub' }, t('found.copied')) : null,
        el('button', { class: 'btn primary', autofocus: true, onclick: () => closeModal() }, t('common.ok'))));
    }
    this.say(locPropDesc(def.type, cat.desc));
  }

  collect(things, heading) {
    for (const x of things) {
      this.prog.known.add(x.id);
      ((x.kind === 'clue' && x.needs !== 'matches') || x.kind === 'photo' ? this.notes : this.carry).push(x.id);
    }
    this.refreshHud();
    if (things.some((x) => x.half || x.kind === 'aid' || x.needs) && this.items().some((i) => i.partner)) {
      setTimeout(() => toast(t('say.joinReady'), 5000), 400);
    }
    this.found(things, heading);
  }

  tryLock(def) {
    const lock = def.lock, level = this.level, st = (this.lockState[def.id] = this.lockState[def.id] || {});
    this.lockState[def.id + '/seen'] = true;
    const solved = () => { closeModal(); this.open(def); };
    if (lock.type === 'key' || lock.type === 'tool') {
      const r = canUnlock(level, def, this.prog.known);
      if (!r.ok) {
        sfx('wrong');
        const sym = locSymbolName(lock.symbol).toLowerCase();
        return this.say(lock.type === 'key' ? t('say.needKey', { sym }) : def.type === 'crate' ? t('say.needCrowbar') : t('say.needScrewdriver'));
      }
      if (lock.split && !this.joined.has(def.id)) { sfx('wrong'); return this.say(t('say.needJoin')); }
      const used = { ...thingsFor(level, def.id).find((x) => x.kind === lock.type), half: undefined };
      this.carry = this.carry.filter((id) => { const x = this.thing(id); return !(x.for === def.id && x.kind === lock.type); });
      sfx('unlock');
      const sym = locSymbolName(lock.symbol).toLowerCase();
      const usedName = thingInfo(level, used).name;
      this.say(lock.type === 'key' ? t('say.keyTurned', { sym }) : t('say.toolUsed', { name: getLang() === 'zh' ? usedName : usedName.toLowerCase() }));
      return this.open(def);
    }
    if (lock.type === 'digits') return this.modal(digitsUI(lock, st, solved));
    if (lock.type === 'dial') return this.modal(dialUI(lock, st, solved));
    if (lock.type === 'wheel') return this.modal(wheelUI(lock, st, solved));
    if (lock.type === 'merge') {
      const owned = new Set(thingsFor(level, def.id).filter((x) => x.kind === 'shape' && this.prog.known.has(x.id)).map((x) => x.piece));
      return this.modal(mergeUI(lock, st, owned, () => {
        this.carry = this.carry.filter((id) => this.thing(id).for !== def.id);
        solved();
      }, () => {
        this.hints++;
        this.splits.recordHint('merge', def.id);
      }), { wide: true });
    }
  }

  open(def) {
    this.prog.opened.add(def.id);
    if (def.lock) {
      this.splits.recordUnlock({
        propId: def.id,
        propType: def.type,
        lockType: def.lock.type,
        symbol: def.lock.symbol || null,
        isExit: !!(CATALOG[def.type].container && CATALOG[def.type].container.exit),
      }, this.time);
    }
    this.world.animate(def.id, 'open');
    this.refreshHud();
    if (CATALOG[def.type].container.exit) return this.win();
    const got = thingsAt(this.level, def.id, 'holds');
    if (got.length) setTimeout(() => this.collect(got, t('found.inside', { name: propName(def) })), def.lock ? 650 : 450);
    else this.say(t('say.isEmpty', { name: propName(def) }));
  }

  // ---------------------------------------------------------------- hints
  hint() {
    if (!this.started || this.won) return;
    const zh = getLang() === 'zh';
    const acts = possibleActions(this.level, this.prog);
    const a = acts.find((x) => x.type === 'open' && x.prop.lock) || acts.find((x) => x.type !== 'open') || acts[0];
    const names = this.level.photo ? this.level.photo.diffs.map((d) => propName(propById(this.level, d.prop))) : [];
    let text = t('hint.done'), lvl = 1;
    let hintKind = 'discovery';
    let hintLockId = null;
    const combo = this.items().find((i) => i.partner);
    if (combo) {
      hintKind = 'combine';
      hintLockId = (combo.t && combo.t.for) || null;
      lvl = this.hintLevel.combine = Math.min(3, (this.hintLevel.combine || 0) + 1);
      text = [
        t('hint.combo1'),
        t('hint.combo2'),
        t('hint.combo3', { a: zh ? combo.info.name : combo.info.name.toLowerCase(), b: zh ? combo.partner.name : combo.partner.name.toLowerCase() }),
      ][lvl - 1];
    } else if (a) {
      const k = a.type + a.prop.id;
      lvl = this.hintLevel[k] = Math.min(3, (this.hintLevel[k] || 0) + 1);
      const name = propName(a.prop), lock = a.prop.lock, cat = CATALOG[a.prop.type];
      if (a.type === 'open' && lock) {
        hintKind = 'lock';
        hintLockId = a.prop.id;
        const sym = lock.symbol ? locSymbolName(lock.symbol).toLowerCase() : null;
        if (zh) {
          const halves = lock.split && !this.joined.has(a.prop.id) ? '先在物品栏 (I) 里把断成两半的部件组合起来，然后：' : '';
          const how = halves + {
            key: '使用带有相同印记的钥匙。',
            tool: '使用你携带的工具打开它。',
            digits: {
              logic: '在笔记本里核对密码推理卡。先看标着“全错”的那一行，排除那些数字。',
              clock: '把停走的时钟读作数字密码：小时，然后分钟。',
              books: '按书架铜铭牌上的顺序数出对应颜色书本的数量。',
              radio: '收音机指针停留的频率就是密码。',
              plain: '密码已经直接记在你的笔记本里了。',
              torn: '在笔记本里把撕成两半的纸条拼合起来。',
            }[lock.style],
            dial: lock.style === 'torn' ? '在笔记本里把撕成两半的纸条拼合起来。' : '三步旋转的刻度已经写在笔记本里。',
            wheel: '逐一核对候选词并划掉违反线索的单词，最后只剩下一个正确答案。',
            merge: '放齐木雕块后滑动合并相同的几何体，直到只剩最后一枚；托盘内也自带提示按钮。',
          }[lock.type];
          text = [
            sym ? `你已经找齐了打开「${sym}」印记锁具所需的一切。` : '你身上带着能打开某个障碍的物品。',
            `目标正是${name}。${how}`,
            `打开${name}：${lockSummary(this.level, a.prop)}。`,
          ][lvl - 1];
        } else {
          const halves = lock.split && !this.joined.has(a.prop.id) ? 'Join the two broken halves in your inventory first (I). Then: ' : '';
          const how = halves + { key: 'Use the key with the matching mark.', tool: 'Use the tool you are carrying.', digits: { logic: 'Work through the code-breaker lines in your notebook. Start with a line that scores "none": those digits are out.', clock: 'Read the stopped clock as digits: hour, then minutes.', books: 'Count the books of each colour, in the order shown on the plaque.', radio: 'The radio frequency is the combination.', plain: 'The combination is written in your notebook.', torn: 'Put the two halves of the torn note together.' }[lock.style], dial: lock.style === 'torn' ? 'Put the two halves of the torn note together.' : 'The three turns are written in your notebook.', wheel: 'Go through the code words one at a time and cross out every word that breaks one of the clues. Only one survives.', merge: 'Place the carved pieces, then fuse identical solids until one remains. The tray has its own hint button.' }[lock.type];
          text = [sym ? `You already hold everything needed for the lock marked with the ${sym}.` : 'Something you are carrying can open one of the obstacles in this room.', `It is the ${name}. ${how}`, `Open the ${name}: ${lockSummary(this.level, a.prop)}.`][lvl - 1];
        }
      } else if (a.type === 'open') {
        hintKind = 'discovery';
        text = zh
          ? ['并非屋里所有东西都上了锁。', `你试过打开${name}了吗？`, `去打开${name}。`][lvl - 1]
          : ['Not everything in this room is locked.', `Have you opened the ${name}?`, `Open the ${name}.`][lvl - 1];
      } else if (a.type === 'secret') {
        hintKind = 'photo';
        hintLockId = (a.gains && a.gains[0] && a.gains[0].for) || null;
        text = this.photoDone
          ? (zh
            ? ['老照片指出了哪些家具被挪动过。你都搜查一遍了吗？', `仔细检查一下${name}。`, `去搜查${name}。`][lvl - 1]
            : ['The photograph showed you which furniture was disturbed. Have you searched all of it?', `Take a closer look at the ${name}.`, `Search the ${name}.`][lvl - 1])
          : (zh
            ? ['你的笔记本里有件东西值得仔细看看。', '打开笔记本查看老照片，对比现在的房间摆设找出不同。', `老照片里，${names.join('、')}的位置和现在不一样。在照片上点出它们，然后去搜查${name}。`][lvl - 1]
            : ['Something in your notebook deserves a closer look.', 'Study the old photograph in your notebook and compare it with the room as it is now.', `In the photograph, the ${names.join(', the ')} are not where they are now. Click them, then search the ${name}.`][lvl - 1]);
      } else if (a.type === 'talk') {
        hintKind = 'discovery';
        hintLockId = (a.gains && a.gains[0] && a.gains[0].for) || null;
        text = zh
          ? ['并不是所有线索都写在纸上。', `${this.theme.parrot.name}好像知道点什么，问它秘密并跟着敲响铜铃旋律。`, '与鹦鹉对话，按“倾听旋律”，然后连续三轮按同样顺序敲响铜铃。'][lvl - 1]
          : ['Not every clue in this room is written down.', `The ${this.rawTheme.parrot.name ? 'parrot' : name} knows something. Ask for its secret and ring its bell song back to it.`, 'Talk to the parrot, press Listen, then ring the same bells in the same order, three rounds running.'][lvl - 1];
      } else if (a.type === 'search') {
        hintKind = 'discovery';
        hintLockId = (a.gains && a.gains[0] && a.gains[0].for) || null;
        text = zh
          ? ['房间里还有藏起来的物品，多翻找家具。', `去仔细看看${name}。`, `${locPropHide(a.prop.type, cat.hide)}。`][lvl - 1]
          : ['Something is still hidden in the room. Search the furniture.', `Take a closer look at the ${name}.`, `${cat.hide}.`][lvl - 1];
      } else {
        hintKind = 'discovery';
        hintLockId = (a.gains && a.gains[0] && a.gains[0].for) || null;
        text = zh
          ? ['房间明面上还有一条线索你还没有查看。', `走近看看${name}。`, `查看${name}。`][lvl - 1]
          : ['A clue is sitting in plain sight that you have not examined yet.', `Take a closer look at the ${name}.`, `Examine the ${name}.`][lvl - 1];
      }
    }
    this.hints++;
    this.splits.recordHint(hintKind, hintLockId);
    this.modal(el('div', { class: 'hint' },
      el('p', { class: 'kicker' }, t('hint.kicker', { lvl })),
      el('h2', {}, text),
      el('p', { class: 'sub' }, lvl < 3 ? t('hint.more') : t('hint.max')),
      el('button', { class: 'btn primary', autofocus: true, onclick: () => closeModal() }, t('common.thanks'))));
  }

  buildDebriefSection() {
    const sum = this.splits.summary();
    const rows = sum.splits.map((s, idx) => {
      const pName = locPropName(s.propType, CATALOG[s.propType].name);
      const lType = t('lockType.' + s.lockType);
      const tag = idx === sum.fastestIdx ? el('span', { class: 'split-tag fast' }, t('debrief.fastest'))
        : idx === sum.slowestIdx ? el('span', { class: 'split-tag slow' }, t('debrief.slowest'))
          : null;
      return el('div', { class: 'split-row' },
        el('div', { class: 'split-lock' },
          s.symbol ? el('span', { svg: symbolSVG(s.symbol, 18) }) : el('span', {}, '🔧'),
          el('span', {}, `${pName} · ${lType}`),
          tag
        ),
        el('span', { class: 'split-dur' }, fmtSplit(s.splitTime)),
        el('span', { class: 'split-tot' }, fmtTime(s.totalTime)),
        el('span', { class: 'split-hints' }, String(s.hints))
      );
    });

    const hk = sum.hints.byKind;
    const hintParts = [
      ['lock', hk.lock],
      ['combine', hk.combine],
      ['photo', hk.photo],
      ['discovery', hk.discovery],
      ['merge', hk.merge],
    ].filter(([, count]) => count > 0);

    return el('div', { class: 'debrief' },
      el('div', { class: 'debrief-block' },
        el('h3', {}, t('debrief.splitsTitle')),
        rows.length
          ? el('div', { class: 'split-table' },
            el('div', { class: 'split-head' },
              el('span', {}, t('debrief.lockCol')),
              el('span', {}, t('debrief.splitCol')),
              el('span', {}, t('debrief.totalCol')),
              el('span', {}, t('debrief.hintsCol'))
            ),
            ...rows
          )
          : el('p', { class: 'tiny' }, t('debrief.noLocks'))
      ),
      el('div', { class: 'debrief-block' },
        el('h3', {}, t('debrief.hintsTitle')),
        hintParts.length
          ? el('div', { class: 'hint-breakdown' }, hintParts.map(([kind, count]) =>
            el('div', { class: 'hb-pill' }, el('span', {}, t('debrief.hint.' + kind)), el('b', {}, String(count)))
          ))
          : el('p', { class: 'tiny worked' }, t('debrief.noHints'))
      )
    );
  }

  // ---------------------------------------------------------------- end
  win() {
    this.won = true;
    this.player.enabled = false;
    this.player.clearInput();
    this.resetStickVisual();
    sfx('win');

    let dailyResult = null;
    if (this.opts.dailyDate) {
      dailyResult = recordDailyCompletion(this.opts.dailyDate, this.time, this.hints, this.totalLocks);
      if (this.app.refreshDailyCard) this.app.refreshDailyCard();
    }

    setTimeout(async () => {
      this.player.unlock();
      const link = location.origin + location.pathname + '#' + (await encodeShare(this.level));
      const dailyBanner = dailyResult
        ? el('div', { class: 'daily-win-banner' },
          el('b', {}, t('daily.newStreak', { n: dailyResult.state.streak })),
          dailyResult.isNewBest ? el('span', { class: 'split-tag fast' }, t('daily.newBest')) : null
        )
        : null;

      openModal(el('div', { class: 'intro win' },
        el('p', { class: 'kicker' }, t('win.kicker')),
        el('h1', {}, this.level.name),
        el('p', { class: 'story' }, this.theme.outro),
        dailyBanner,
        el('div', { class: 'stats' },
          el('div', {}, el('b', {}, fmtTime(this.time)), t('win.stat.time')),
          el('div', {}, el('b', {}, String(this.totalLocks)), t('win.stat.locks')),
          el('div', {}, el('b', {}, String(this.hints)), t('win.stat.hints'))
        ),
        this.buildDebriefSection(),
        el('div', { class: 'row' },
          this.opts.fromEditor ? null : el('button', { class: 'btn primary big', autofocus: true, onclick: () => { closeModal(); this.app.surprise(); } }, t('win.another')),
          el('button', { class: 'btn big', onclick: () => { navigator.clipboard && navigator.clipboard.writeText(link); toast(t('win.copied')); } }, t('win.copyShare')),
          el('button', { class: 'btn big', onclick: () => { closeModal(); this.opts.onExit(); } }, this.opts.fromEditor ? t('hud.backWorkshop') : t('hud.menu')))), { sticky: true });
    }, 1300);
  }

  quitPrompt() {
    this.modal(el('div', {},
      el('h2', {}, t('quit.title')),
      el('p', { class: 'sub' }, t('quit.sub')),
      el('div', { class: 'row' },
        el('button', { class: 'btn', autofocus: true, onclick: () => closeModal() }, t('common.keepPlaying')),
        el('button', { class: 'btn primary', onclick: () => { closeModal(); this.opts.onExit(); } }, t('common.leave')))));
  }

  frame(dt) {
    const { w, h } = this.app.size;
    if (this.camera.aspect !== w / h) { this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); }
    if (this.started && !this.won && !this.paused && !modalOpen()) this.time += dt;
    if (!this.paused) this.player.update(dt, this.level.room, this.world.colliders);
    this.world.update(dt);
    let target = null;
    if (this.started && !this.won && !this.paused && !modalOpen()) {
      this.ray.setFromCamera(new THREE.Vector2(0, 0), this.camera);
      target = this.world.pick(this.ray);
    }
    const label = target && this.promptFor(target);
    this.target = target;
    // only things worth interacting with glow; plain decoration just gets its label
    const c = target && target.cat, live = c && (c.container || c.hide || c.parrot || this.disturbed(target.def) || thingsAt(this.level, target.def.id, 'shown').length);
    this.world.highlight(target && label && live ? target.def.id : null);
    this.ui.prompt.textContent = label || '';
    this.ui.prompt.hidden = !label;
    if (this.ui.touchInteractBtn) {
      this.ui.touchInteractBtn.classList.toggle('ready', !!label);
      this.ui.touchPrompt.textContent = label || '';
      this.ui.touchPrompt.hidden = !label;
    }
    this.ui.timer.textContent = fmtTime(this.time);
    this.app.renderer.render(this.world.scene, this.camera);
  }

  dispose() {
    this.dead = true;
    ambience(null);
    this.handlers.forEach((off) => off());
    this.player.dispose();
    this.world.dispose();
    closeModal();
    $('#hud').hidden = true;
    $('#hud').replaceChildren();
  }
}
