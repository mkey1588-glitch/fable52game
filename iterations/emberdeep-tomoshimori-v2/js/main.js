// EMBERDEEP V3 — main loop, lifecycle, HUD, RLE Replay playback, Seed sharing, visibility pause & semantic action wiring.
(function () {
  'use strict';
  const EMB = window.EMB, R = EMB.R, A = EMB.A, I18N = EMB.I18N, W = R.W, H = R.H, TAU = Math.PI * 2;
  const FONT = '"PingFang SC","Noto Sans SC","Microsoft YaHei","Hiragino Sans","Yu Gothic UI","Segoe UI",sans-serif';
  const SAVE_KEY = 'emberdeep.save.v2';
  const LEGACY_SAVE_KEY = 'emberdeep.save.v1';
  const DAILY_KEY = 'emberdeep.daily.v2';
  const stage = document.getElementById('stage');
  const cv = document.getElementById('game'), ctx = cv.getContext('2d');

  function t(key, params) { return I18N.t(key, params); }

  const S = EMB.S = {
    mode: 'title', g: null, menu: null, toasts: [], banner: null, cards: [],
    fade: 0, t: 0, titleSel: 0, draftSel: 0, introT: 0, endT: 0,
    pendingLamp: false, bossName: '', bossType: '', cardT: 0, autoPaused: false,
    touchPref: 'auto', touchDetected: false,
    lastReplay: null, replay: null, replaySpeed: 1, replayReturnG: null, seedModalOpen: false
  };
  const keys = {}, pressed = {};
  const mouse = { x: W / 2, y: H / 2, down: false, clicked: false, rclicked: false, moved: 0 };
  const touch = { mx: 0, my: 0, pid: null, atkHold: false, atkCd: 0 };

  function hasSave() {
    try { return !!(localStorage.getItem(SAVE_KEY) || localStorage.getItem(LEGACY_SAVE_KEY)); } catch (e) { return false; }
  }
  function loadDailyBest(dateStr) {
    try {
      const raw = localStorage.getItem(DAILY_KEY);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      return obj && obj[dateStr] ? obj[dateStr] : null;
    } catch (e) { return null; }
  }
  function saveDailyBest(g) {
    try {
      const raw = localStorage.getItem(DAILY_KEY);
      const obj = raw ? JSON.parse(raw) : {};
      const d = g.dailyDate;
      const floor = g.dailyVictory ? g.defs.length : g.z.i + 1;
      const prev = obj[d];
      if (!prev || g.score > prev.score || (g.score === prev.score && floor > prev.floor)) {
        obj[d] = { floor: floor, score: g.score, victory: !!g.dailyVictory, code: g.seedCode };
        localStorage.setItem(DAILY_KEY, JSON.stringify(obj));
      }
    } catch (e) { }
  }
  function save() {
    if (!S.g || S.g.mode === 'daily' || S.mode === 'replay') return;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(S.g.serialize())); } catch (e) { }
  }

  // Initialize modular Touch & UI controllers
  const Touch = EMB.Touch.init({ S: S, A: A, I18N: I18N, pressed: pressed, touch: touch, cv: cv });
  const UI = EMB.UI.init({
    ctx: ctx, W: W, H: H, FONT: FONT, EMB: EMB, R: R, A: A, I18N: I18N, S: S, pressed: pressed, mouse: mouse,
    actions: {
      drain: drain, save: save, hasSave: hasSave, loadDailyBest: loadDailyBest,
      resetTouch: Touch.resetTouch, updateTouchVisibility: Touch.updateVisibility
    }
  });

  let scale = 1, lastW = 0, lastH = 0;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2), ww = window.innerWidth, wh = window.innerHeight;
    const k = Math.min(ww / W, wh / H);
    const cssW = Math.floor(W * k), cssH = Math.floor(H * k);
    cv.style.width = cssW + 'px'; cv.style.height = cssH + 'px';
    if (stage) {
      stage.style.width = cssW + 'px'; stage.style.height = cssH + 'px';
      stage.style.setProperty('--s', k.toFixed(4));
    }
    cv.width = Math.floor(cssW * dpr); cv.height = Math.floor(cssH * dpr);
    scale = cv.width / W;
    Touch.updateVisibility();
  }

  // ------------------------------------------------------------ lifecycle
  function afterStart() {
    S.toasts = []; S.cards = []; S.banner = null; S.menu = null; S.autoPaused = false;
    S.replay = null; S.replayReturnG = null;
    R.clearParticles(); R.slashes.length = 0; R.nums.length = 0; R.rings.length = 0; R.flashes.length = 0;
    R.cam.x = S.g.p.x; R.cam.y = S.g.p.y;
    drain();
  }
  function newGame() {
    closeSeedModal();
    S.g = new EMB.Game(null, (Date.now() & 0xffff) + 1, { mode: 'campaign' });
    S.g.flags.hints = {};
    S.g.startRecording({ startDraft: false });
    afterStart(); S.mode = 'intro'; S.introT = 0;
  }
  function loadGame() {
    closeSeedModal();
    try {
      const v2Raw = localStorage.getItem(SAVE_KEY);
      const fromLegacy = !v2Raw;
      const raw = v2Raw || localStorage.getItem(LEGACY_SAVE_KEY);
      const parsed = JSON.parse(raw);
      const migrated = EMB.migrateSave ? EMB.migrateSave(parsed) : parsed;
      S.g = new EMB.Game(migrated, (Date.now() & 0xffff) + 1, { mode: 'campaign' });
      if (!S.g.flags.hints) S.g.flags.hints = {};
      if (fromLegacy || !parsed.idFormat) save();
      afterStart(); S.mode = 'play'; S.fade = 1;
    } catch (e) { newGame(); }
  }
  function startDaily(seedInput) {
    closeSeedModal();
    const parsed = EMB.parseSeedCode(seedInput || EMB.todayDateStr());
    S.g = new EMB.Game(null, parsed.seed, { mode: 'daily', dateStr: parsed.dateStr, customSeed: parsed.custom });
    S.g.flags.hints = { move: 1, attack: 1 };
    S.g.startRecording({ startDraft: true });
    afterStart();
    S.g.openDraft('daily.start');
    drain();
    S.mode = 'draft'; S.draftSel = 0; S.fade = 1;
  }
  function startReplay() {
    const rep = S.lastReplay || (S.g && S.g.exportReplay ? S.g.exportReplay() : null);
    if (!rep || !rep.totalTicks) return false;
    S.replayReturnG = S.g;
    S.replay = EMB.createReplayRunner(rep);
    if (!S.replay) return false;
    S.g = S.replay.g;
    S.replaySpeed = 1;
    S.toasts = []; S.cards = []; S.banner = null; S.menu = null; S.autoPaused = false;
    R.clearParticles(); R.slashes.length = 0; R.nums.length = 0; R.rings.length = 0; R.flashes.length = 0;
    R.cam.x = S.g.p.x; R.cam.y = S.g.p.y;
    S.mode = 'replay'; S.fade = 0.7;
    syncReplayBar();
    return true;
  }
  function exitReplay() {
    if (S.mode !== 'replay') return;
    S.replay = null;
    if (S.replayReturnG) {
      S.g = S.replayReturnG;
      S.replayReturnG = null;
      S.mode = 'daily_end'; S.endT = 1;
    } else {
      S.mode = 'title';
    }
    Touch.updateVisibility();
  }
  function shareSeed() {
    if (!S.g) return;
    const code = S.g.shareCode || S.g.dailyDate;
    const url = (window.location.href.split('#')[0]) + '#seed=' + encodeURIComponent(code);
    try { history.replaceState(null, '', '#seed=' + encodeURIComponent(code)); } catch (e) { }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).catch(() => { });
    }
    toast(t('seed.copied', { code: code }), true);
  }

  // Custom seed modal
  const elSeedModal = document.getElementById('seed-modal');
  const elSeedInput = document.getElementById('seed-input');
  function openSeedModal() {
    S.seedModalOpen = true;
    if (elSeedModal) elSeedModal.classList.add('open');
    if (elSeedInput) { elSeedInput.value = EMB.todayDateStr(); elSeedInput.focus(); elSeedInput.select(); }
  }
  function closeSeedModal() {
    S.seedModalOpen = false;
    if (elSeedModal) elSeedModal.classList.remove('open');
    if (cv) cv.focus();
  }

  // Semantic DOM action buttons wiring
  const titleBtnOrder = ['new-game', 'continue', 'daily-abyss', 'custom-seed'];
  function syncTitleDom() {
    const canCont = hasSave();
    titleBtnOrder.forEach((act, idx) => {
      const btn = document.querySelector('[data-action="' + act + '"]');
      if (!btn) return;
      if (act === 'continue') btn.disabled = !canCont;
      btn.classList.toggle('selected', S.mode === 'title' && S.titleSel === idx);
    });
    const repBtn = document.querySelector('[data-action="watch-replay"]');
    if (repBtn) repBtn.disabled = !(S.lastReplay && S.lastReplay.totalTicks > 0);
  }
  function syncReplayBar() {
    const elProg = document.getElementById('replay-progress');
    if (elProg && S.replay) elProg.textContent = Math.round(S.replay.progress() * 100) + '%';
    const spBtn = document.querySelector('[data-action="replay-speed"]');
    if (spBtn) spBtn.textContent = t('replay.speed', { v: S.replaySpeed });
  }
  document.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      A.init();
      const act = btn.dataset.action;
      if (act === 'new-game') { A.ev({ t: 'ui', ok: true }); newGame(); }
      else if (act === 'continue') { if (hasSave()) { A.ev({ t: 'ui', ok: true }); loadGame(); } else A.ev({ t: 'deny' }); }
      else if (act === 'daily-abyss') { A.ev({ t: 'ui', ok: true }); startDaily(); }
      else if (act === 'custom-seed') { A.ev({ t: 'ui', ok: true }); openSeedModal(); }
      else if (act === 'seed-launch') { A.ev({ t: 'ui', ok: true }); startDaily(elSeedInput ? elSeedInput.value : ''); }
      else if (act === 'seed-cancel') { A.ev({ t: 'ui' }); closeSeedModal(); }
      else if (act === 'watch-replay') { A.ev({ t: 'ui', ok: true }); startReplay(); }
      else if (act === 'share-seed') { A.ev({ t: 'ui', ok: true }); shareSeed(); }
      else if (act === 'back-title') { A.ev({ t: 'ui' }); S.mode = 'title'; S.titleSel = 2; }
      else if (act === 'replay-speed') { S.replaySpeed = S.replaySpeed === 1 ? 2 : 1; syncReplayBar(); A.ev({ t: 'ui' }); }
      else if (act === 'replay-exit') { A.ev({ t: 'ui' }); exitReplay(); }
      syncTitleDom();
    });
  });
  if (elSeedInput) {
    elSeedInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); A.init(); startDaily(elSeedInput.value); }
      else if (e.key === 'Escape') { e.preventDefault(); closeSeedModal(); }
    });
  }

  S.titleSel = hasSave() ? 1 : 0;
  I18N.onChange(() => {
    Touch.syncI18n();
    if (S.mode === 'menu' && S.menu) {
      const sel = S.menu.sel, sc = S.menu.scroll || 0;
      if (S.menu.kind === 'pause') UI.openPause(S.autoPaused);
      else if (S.menu.kind === 'lamp') UI.openLamp();
      else if (S.menu.kind === 'equip') UI.openEquip(!!S.menu.fromLamp);
      if (S.menu) { S.menu.sel = Math.min(sel, S.menu.items.length - 1); S.menu.scroll = sc; }
    }
  });
  window.addEventListener('resize', resize);
  resize();
  Touch.syncI18n();
  syncTitleDom();

  // Check URL #seed=... on startup and on same-tab hashchange
  function checkHashSeed() {
    if (window.location.hash && window.location.hash.toLowerCase().startsWith('#seed=')) {
      startDaily(window.location.hash);
    }
  }
  window.addEventListener('hashchange', checkHashSeed);
  checkHashSeed();

  // ------------------------------------------------------------ keyboard, wheel, pointer & visibility pause
  const MAP = {
    KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
    KeyJ: 'attack', KeyZ: 'attack', Space: 'roll', KeyK: 'roll', KeyX: 'roll', KeyL: 'flare', KeyC: 'flare', ShiftLeft: 'flare', ShiftRight: 'flare',
    KeyF: 'flask', KeyV: 'flask', KeyR: 'flask', KeyE: 'interact', Enter: 'interact', KeyQ: 'swap', Tab: 'equip', KeyI: 'equip', KeyM: 'map', Escape: 'pause', KeyP: 'pause',
    Digit1: 'd1', Digit2: 'd2', Digit3: 'd3', KeyU: 'lang'
  };
  window.addEventListener('keydown', e => {
    if (S.seedModalOpen) return;
    const k = MAP[e.code]; if (!k) return; e.preventDefault(); A.init();
    if (k === 'lang') { I18N.nextLang(); A.ev({ t: 'ui', ok: true }); return; }
    if (!keys[k]) pressed[k] = true; keys[k] = true;
  });
  window.addEventListener('keyup', e => { const k = MAP[e.code]; if (k) keys[k] = false; });

  function clearInputs() {
    for (const k in keys) keys[k] = false;
    for (const k in pressed) pressed[k] = false;
    mouse.down = false; mouse.clicked = false; mouse.rclicked = false;
    Touch.resetTouch();
    if (S.g && S.g.clearLatch) S.g.clearLatch();
  }
  window.addEventListener('blur', () => {
    clearInputs();
    if (S.mode === 'play') UI.openPause(true);
    if (A.suspend) A.suspend();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearInputs();
      if (S.mode === 'play') UI.openPause(true);
      if (A.suspend) A.suspend();
    } else {
      last = performance.now();
      if (S.mode !== 'menu' && A.resume) A.resume();
    }
  });

  function mpos(e) {
    const r = cv.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) / r.width * W;
    mouse.y = (e.clientY - r.top) / r.height * H;
  }
  let menuDrag = { pid: null, lastY: 0, moved: 0 };
  cv.addEventListener('wheel', e => {
    if (S.mode === 'menu' && S.menu) { e.preventDefault(); UI.scrollMenuBy(S.menu, e.deltaY * 0.6); }
  }, { passive: false });
  cv.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') {
      if (S.mode === 'menu' && S.menu && e.pointerId === menuDrag.pid) {
        mpos(e);
        const dy = e.clientY - menuDrag.lastY;
        menuDrag.lastY = e.clientY;
        menuDrag.moved += Math.abs(dy);
        if (menuDrag.moved > 6) UI.scrollMenuBy(S.menu, -dy * (H / Math.max(1, cv.getBoundingClientRect().height)));
      }
      return;
    }
    mpos(e); mouse.moved = 2;
  });
  cv.addEventListener('pointerdown', e => {
    if (S.seedModalOpen) return;
    mpos(e); A.init(); e.preventDefault();
    if (e.pointerType === 'touch') {
      S.touchDetected = true; Touch.updateVisibility();
      if (S.mode === 'menu' && S.menu) { menuDrag.pid = e.pointerId; menuDrag.lastY = e.clientY; menuDrag.moved = 0; return; }
      if (S.mode !== 'play') mouse.clicked = true;
      return;
    }
    if (e.button === 0) { mouse.clicked = true; mouse.down = true; }
    else if (e.button === 2) mouse.rclicked = true;
  });
  window.addEventListener('pointerup', e => {
    if (e.pointerType === 'touch' && e.pointerId === menuDrag.pid) {
      if (S.mode === 'menu' && menuDrag.moved <= 8) { mpos(e); mouse.clicked = true; }
      menuDrag.pid = null; menuDrag.moved = 0;
    }
    mouse.down = false;
  });
  cv.addEventListener('contextmenu', e => e.preventDefault());

  // ------------------------------------------------------------ events
  function toast(text, gold) { S.toasts.push({ text: text, t: 0, gold: gold }); if (S.toasts.length > 3) S.toasts.shift(); }
  function banner(big, small, col) { S.banner = { big: big, small: small || '', t: 0, col: col || '#ffe2a0' }; }
  function drain() {
    const g = S.g; if (!g) return; let dirty = false;
    const isRep = S.mode === 'replay';
    for (const e of g.ev) {
      R.onEvent(e, g); A.ev(e);
      switch (e.t) {
        case 'msg': toast(e.key ? t(e.key, e.params) : e.text); break;
        case 'item': if (!isRep) S.cards.push(e.item); dirty = true; break;
        case 'lamp': banner(t('ev.lampLit'), I18N.lampName(e.id, e.name), '#ffd98a'); dirty = true; break;
        case 'zone': banner(I18N.zoneName(g.z.def), g.mutator ? I18N.mutatorName(g.mutator) : '', '#d8d4f0'); S.fade = 1; break;
        case 'rest': if (!isRep && e.menu) S.pendingLamp = true; dirty = true; break;
        case 'respawn': S.fade = 1; toast(t('ev.respawn')); break;
        case 'warp': S.fade = 1; break;
        case 'boss':
          S.bossType = e.type; S.bossName = I18N.enemyName(e.type);
          banner(S.bossName, t(e.type === 'eater' ? 'ev.bossEaterSub' : 'ev.bossBroodSub'), '#ff7aa8'); break;
        case 'arena': if (!e.boss) toast(t('ev.arenaLocked')); break;
        case 'cleared':
          if (e.boss) banner(t('ev.bossCleared'), I18N.enemyName(S.bossType || 'brood'), '#ffe27a');
          else if (e.dailyFloor) toast(t('ev.dailyFloorClear', { n: e.dailyFloor }), true);
          else toast(t('ev.arenaCleared'));
          dirty = true; break;
        case 'roomlit': toast(t('ev.roomLit'), true); dirty = true; break;
        case 'crack': toast(t('ev.crackBroken'), true); dirty = true; break;
        case 'door':
          if (e.open && e.mode === 'seal') toast(t('ev.sealOpen'), true);
          if (e.open && e.mode === 'gate') banner(t('ev.gateOpen'), '', '#ffd98a');
          break;
        case 'draft': if (!isRep) { S.mode = 'draft'; S.draftSel = 0; } break;
        case 'draft_pick': dirty = true; break;
        case 'forge': case 'chest': dirty = true; break;
        case 'roll': g.flags.hints.roll = 1; break;
        case 'heal': g.flags.hints.flask = 1; break;
        case 'flare': g.flags.hints.flare = 1; break;
        case 'barrel_boom': g.flags.hints.barrel = 1; break;
        case 'cart_launch': g.flags.hints.cart = 1; break;
        case 'swap': g.flags.hints.swap = 1; toast(I18N.weaponName(e.w)); break;
        case 'ending': if (!isRep) { S.lastReplay = g.exportReplay ? g.exportReplay() : null; S.mode = 'ending'; S.endT = 0; dirty = true; } break;
        case 'daily_end':
          if (!isRep) {
            S.lastReplay = g.exportReplay ? g.exportReplay() : null;
            saveDailyBest(g); S.mode = 'daily_end'; S.endT = 0; syncTitleDom();
          }
          break;
      }
    }
    g.ev.length = 0;
    if (dirty && !isRep) save();
  }

  // ------------------------------------------------------------ hints & HUD
  function hint() {
    const g = S.g, p = g.p, hf = g.flags.hints, z = g.z;
    const near = (k, d, f) => z.objs.some(o => o.k === k && !o.dead && Math.hypot(o.cx - p.x, o.cy - p.y) < d && (!f || f(o)));
    if (!hf.move) { if (Math.hypot(p.x - EMB.START.x, p.y - EMB.START.y) > 2.5) hf.move = 1; else return [t('hint.move.k'), t('hint.move.v')]; }
    if (!hf.attack) { if (Object.keys(g.flags.crates).length || Object.keys(g.flags.lit).length || g.stats.barrels) hf.attack = 1; else if (near('crate', 4.5)) return [t('hint.attack.k'), t('hint.attack.v')]; }
    if (!hf.barrel && near('barrel', 4.5)) return [t('hint.barrel.k'), t('hint.barrel.v')];
    if (!hf.cart && near('cart', 4.0, o => o.state === 'ready')) return [t('hint.cart.k'), t('hint.cart.v')];
    if (!hf.brazier) { if (Object.keys(g.flags.lit).length) hf.brazier = 1; else if (near('brazier', 5, o => !o.lit)) return [t('hint.brazier.k'), t('hint.brazier.v')]; }
    if (!hf.roll && z.enemies.some(e => e.aggro)) return [t('hint.roll.k'), t('hint.roll.v')];
    if (!hf.pit && g.mode !== 'daily' && z.i === 0 && hf.roll) { const r = g.roomOf(p.x, p.y); if (r && r.id === 'rs') { if (p.x > 45.2) hf.pit = 1; else if (g.nearPit(p.x, p.y) || p.x > 41) return [t('hint.pit.k'), t('hint.pit.v')]; } }
    if (!hf.flask && p.hp < g.maxhp() * 0.5 && p.flasks > 0) return [t('hint.flask.k'), t('hint.flask.v')];
    if (!hf.flare && p.hasFlare && p.flare >= 100) return [t('hint.flare.k'), t('hint.flare.v')];
    if (g.arena || z.enemies.some(e => e.aggro)) return null;
    if (!hf.swap && p.weapons.length > 1) return [t('hint.swap.k'), t('hint.swap.v')];
    if (!hf.charm && p.charms.length > g.maxCharms) return [t('hint.charm.k'), t('hint.charm.v')];
    if (!hf.map && Object.keys(g.flags.lamps).length > 1) { if (pressed.map) hf.map = 1; return [t('hint.map.k'), t('hint.map.v')]; }
    return null;
  }

  function drawHUD(g) {
    const p = g.p, mh = g.maxhp(), rr = UI.rr, icon = UI.icon;
    const bw = Math.min(420, 90 + mh * 7), x = 24, y = 20;
    ctx.fillStyle = 'rgba(10,8,22,0.7)'; rr(x - 4, y - 4, bw + 8, 30, 8); ctx.fill();
    ctx.fillStyle = '#3a1826'; rr(x, y, bw, 22, 5); ctx.fill();
    const f = Math.max(0, p.hp / mh);
    if (f > 0) { const gr = ctx.createLinearGradient(x, 0, x + bw, 0); gr.addColorStop(0, '#ff5a5a'); gr.addColorStop(1, '#ff9a5a'); ctx.fillStyle = gr; rr(x, y, Math.max(8, bw * f), 22, 5); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(x + 3, y + 3, Math.max(2, bw * f - 6), 5); }
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '700 15px ' + FONT; ctx.fillText('HP ' + p.hp + ' / ' + mh, x + 8, y + 17);
    for (let i = 0; i < p.flaskMax; i++) { const fx = x + bw + 22 + i * 26, fy = y + 12, full = i < p.flasks; ctx.fillStyle = full ? '#8dffb0' : 'rgba(80,90,90,0.7)'; ctx.beginPath(); ctx.arc(fx, fy + 3, 8, 0, TAU); ctx.fill(); ctx.fillRect(fx - 3, fy - 11, 6, 8); ctx.strokeStyle = 'rgba(10,8,22,0.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(fx, fy + 3, 8, 0, TAU); ctx.stroke(); }
    if (p.flaskMax) { ctx.fillStyle = '#9a94ac'; ctx.font = '500 12px ' + FONT; ctx.fillText('F', x + bw + 22 + p.flaskMax * 26 - 6, y + 20); }
    const need = EMB.xpNeed(p.lvl), xw = 210;
    ctx.fillStyle = 'rgba(10,8,22,0.7)'; rr(x - 4, y + 32, xw + 70, 22, 6); ctx.fill();
    ctx.fillStyle = '#ffe27a'; ctx.font = '700 15px ' + FONT; ctx.fillText('Lv ' + p.lvl, x + 4, y + 48);
    ctx.fillStyle = '#3a3020'; ctx.fillRect(x + 58, y + 39, xw, 8); ctx.fillStyle = '#ffb347'; ctx.fillRect(x + 58, y + 39, xw * Math.min(1, p.xp / need), 8);
    ctx.fillStyle = 'rgba(10,8,22,0.7)'; rr(x + xw + 76, y + 32, 90, 22, 6); ctx.fill();
    ctx.fillStyle = '#5ad8ff'; ctx.beginPath(); ctx.moveTo(x + xw + 90, y + 36); ctx.lineTo(x + xw + 96, y + 43); ctx.lineTo(x + xw + 90, y + 50); ctx.lineTo(x + xw + 84, y + 43); ctx.fill();
    ctx.fillStyle = '#d0f6ff'; ctx.font = '700 15px ' + FONT; ctx.fillText(String(p.cry), x + xw + 104, y + 48);

    let hudY = y + 58;
    if (p.hasFlare) {
      const full = p.flare >= 100, fw = 210; ctx.fillStyle = 'rgba(10,8,22,0.7)'; rr(x - 4, hudY, fw + 70, 22, 6); ctx.fill();
      ctx.fillStyle = full ? (Math.sin(S.t * 10) > 0 ? '#fff2b0' : '#ffb347') : '#c88a50'; ctx.font = '700 14px ' + FONT; ctx.fillText(t('hud.flare'), x + 4, hudY + 16);
      ctx.fillStyle = '#3a2418'; ctx.fillRect(x + 58, hudY + 7, fw, 8); ctx.fillStyle = full ? '#fff2b0' : '#ff8a3a'; ctx.fillRect(x + 58, hudY + 7, fw * p.flare / 100, 8);
      if (full) { ctx.fillStyle = '#fff2b0'; ctx.font = '700 13px ' + FONT; ctx.fillText('L / Shift', x + fw + 76, hudY + 16); }
      hudY += 26;
    }
    if (g.chain.count > 0 && g.chain.timer > 0) {
      const cw = 210, frac = Math.max(0, g.chain.timer / g.chain.maxTime);
      ctx.fillStyle = 'rgba(22,12,18,0.8)'; rr(x - 4, hudY, cw + 70, 24, 6); ctx.fill();
      ctx.strokeStyle = 'rgba(255,190,80,0.65)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#ffe27a'; ctx.font = '700 13px ' + FONT; ctx.fillText(t('hud.chain', { n: g.chain.count }), x + 4, hudY + 16);
      ctx.fillStyle = '#3a2016'; ctx.fillRect(x + 120, hudY + 8, cw - 60, 8);
      ctx.fillStyle = '#ff9a3a'; ctx.fillRect(x + 120, hudY + 8, (cw - 60) * frac, 8);
      hudY += 28;
    }
    if (p.emberBuff > 0) {
      const ebTxt = t('hud.emberBuff', { pct: g.has('ember') ? 40 : 20 }) + ' ' + p.emberBuff.toFixed(1) + 's';
      ctx.font = '700 13px ' + FONT;
      const ebW = Math.max(174, Math.ceil(ctx.measureText(ebTxt).width) + 22);
      ctx.fillStyle = 'rgba(40,18,12,0.82)'; rr(x - 4, hudY, ebW, 22, 6); ctx.fill();
      ctx.fillStyle = '#ffcf6b'; ctx.textAlign = 'left'; ctx.fillText(ebTxt, x + 6, hudY + 15);
      hudY += 26;
    }
    // Active Synergy Resonance badges in HUD
    const syns = g.activeSynergies();
    if (syns.length) {
      let sx = x - 4;
      ctx.font = '700 12px ' + FONT;
      for (const sid of syns) {
        const syn = EMB.SYNERGIES[sid];
        const txt = '★ ' + I18N.synergyName(sid);
        const sw = Math.ceil(ctx.measureText(txt).width) + 18;
        ctx.fillStyle = 'rgba(26,16,38,0.84)'; rr(sx, hudY, sw, 21, 10); ctx.fill();
        ctx.strokeStyle = syn.col; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = syn.col; ctx.textAlign = 'left'; ctx.fillText(txt, sx + 9, hudY + 15);
        sx += sw + 6;
      }
      hudY += 25;
    }

    // Dynamic-width weapon panel (docked below top-left HUD in touch mode)
    const touchOn = document.body.classList.contains('touch-active');
    const w = g.weapon();
    const wName = I18N.weaponName(w.id);
    const wSub = t('hud.atk', { n: Math.round(g.atk() * w.mult) }) + (p.weapons.length > 1 ? t('hud.swapHint') : '');
    ctx.font = '700 16px ' + FONT; const wNameW = ctx.measureText(wName).width;
    ctx.font = '500 13px ' + FONT; const wSubW = ctx.measureText(wSub).width;
    const wpW = Math.max(250, Math.ceil(Math.max(wNameW, wSubW)) + 108);
    const wpH = touchOn ? 56 : 64;
    const wy = touchOn ? Math.max(106, hudY + 8) : H - 84;
    ctx.fillStyle = 'rgba(10,8,22,0.72)'; rr(20, wy, wpW, wpH, 10); ctx.fill();
    ctx.strokeStyle = p.critReady > 0 ? '#6ce0d8' : 'rgba(180,150,100,0.5)'; ctx.lineWidth = p.critReady > 0 ? 2 : 1.5; ctx.stroke();
    icon(w.id, 54, wy + wpH / 2, touchOn ? 0.82 : 0.9);
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff4d8'; ctx.font = '700 16px ' + FONT; ctx.fillText(wName, 90, wy + (touchOn ? 24 : 28));
    ctx.fillStyle = '#9a94ac'; ctx.font = '500 13px ' + FONT; ctx.fillText(wSub, 90, wy + (touchOn ? 44 : 48));
    if (p.equipped.length) {
      ctx.fillStyle = '#c8b48a'; ctx.font = '500 13px ' + FONT;
      ctx.fillText(p.equipped.map(c => I18N.charmShort(c)).join(' · '), 24, touchOn ? wy + wpH + 18 : wy - 10);
    }

    UI.drawMini(g);
    const boss = g.z.enemies.find(e => e.d.boss && !e.dead);
    if (boss) {
      const bw2 = 560, bx = W / 2 - bw2 / 2, by = H - 64;
      ctx.fillStyle = 'rgba(10,8,22,0.75)'; rr(bx - 6, by - 26, bw2 + 12, 50, 8); ctx.fill();
      ctx.textAlign = 'center'; ctx.fillStyle = '#ffd0e0'; ctx.font = '700 15px ' + FONT;
      const bSub = boss.type === 'eater' ? t(boss.state === 'scorch' ? 'hud.bossEaterScorch' : boss.shroud ? 'hud.bossEaterShroud' : 'hud.bossEaterExposed') : '';
      ctx.fillText(I18N.enemyName(boss.type) + bSub, W / 2, by - 8, bw2 + 40);
      ctx.fillStyle = '#3a1830'; ctx.fillRect(bx, by, bw2, 14); ctx.fillStyle = boss.type === 'eater' && boss.shroud ? '#6a5a9a' : '#ff5a8e'; ctx.fillRect(bx, by, bw2 * Math.max(0, boss.hp / boss.maxhp), 14);
      if (boss.type === 'eater') for (let i = 0; i < 4; i++) { ctx.fillStyle = i < (boss.lit || 0) ? '#ffb347' : '#3d3846'; ctx.beginPath(); ctx.arc(W / 2 - 30 + i * 20, by + 28, 6, 0, TAU); ctx.fill(); }
    }
    if (g.prompt && S.mode === 'play') {
      const pText = t(g.prompt.key);
      const px = R.sx(g.prompt.x), py = R.sy(g.prompt.y) - (g.prompt.o.k === 'lamp' ? 120 : 52) + Math.sin(S.t * 4) * 3;
      ctx.font = '700 16px ' + FONT; const tw = ctx.measureText(pText).width + 56;
      ctx.fillStyle = 'rgba(10,8,22,0.85)'; rr(px - tw / 2, py - 18, tw, 32, 16); ctx.fill(); ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#ffb347'; rr(px - tw / 2 + 6, py - 13, 24, 22, 6); ctx.fill(); ctx.fillStyle = '#1a1020'; ctx.textAlign = 'center'; ctx.fillText('E', px - tw / 2 + 18, py + 4);
      ctx.fillStyle = '#fff4d8'; ctx.textAlign = 'left'; ctx.fillText(pText, px - tw / 2 + 38, py + 4);
    }
    const h = S.mode === 'play' && !touchOn ? hint() : null;
    if (h) {
      ctx.font = '700 17px ' + FONT; const kw = ctx.measureText(h[0]).width + 24;
      ctx.font = '500 17px ' + FONT; const tw = Math.min(720, ctx.measureText(h[1]).width), tot = kw + tw + 40, hx = W / 2 - tot / 2, hy = H - (boss ? 150 : 100);
      ctx.fillStyle = 'rgba(10,8,22,0.82)'; rr(hx, hy, tot, 40, 20); ctx.fill();
      ctx.fillStyle = '#ffe2a0'; rr(hx + 8, hy + 6, kw, 28, 8); ctx.fill(); ctx.fillStyle = '#1a1020'; ctx.font = '700 17px ' + FONT; ctx.textAlign = 'center'; ctx.fillText(h[0], hx + 8 + kw / 2, hy + 26);
      ctx.fillStyle = '#f0ecf8'; ctx.font = '500 17px ' + FONT; ctx.textAlign = 'left'; ctx.fillText(h[1], hx + kw + 20, hy + 26, tw);
    }
    ctx.textAlign = 'center';
    S.toasts.forEach((ts, i) => {
      const a = ts.t < 0.2 ? ts.t / 0.2 : ts.t > 3.4 ? Math.max(0, (4 - ts.t) / 0.6) : 1, ty = (S.banner ? 230 : 150) + i * 40;
      ctx.font = '600 18px ' + FONT; const tw = Math.min(W - 80, ctx.measureText(ts.text).width + 44); ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(10,8,22,0.82)'; rr(W / 2 - tw / 2, ty - 24, tw, 34, 17); ctx.fill(); if (ts.gold) { ctx.strokeStyle = 'rgba(255,190,100,0.7)'; ctx.lineWidth = 1.5; ctx.stroke(); }
      ctx.fillStyle = ts.gold ? '#ffe2a0' : '#f0ecf8'; ctx.fillText(ts.text, W / 2, ty, tw - 24); ctx.globalAlpha = 1;
    });
    if (S.banner) {
      const b = S.banner, a = b.t < 0.4 ? b.t / 0.4 : b.t > 2.6 ? Math.max(0, (3.2 - b.t) / 0.6) : 1;
      ctx.globalAlpha = a; ctx.fillStyle = 'rgba(6,4,14,0.55)'; ctx.fillRect(0, 96, W, b.small ? 96 : 72);
      ctx.fillStyle = b.col; ctx.font = '700 38px ' + FONT; ctx.fillText(b.big, W / 2, 146);
      if (b.small) { ctx.fillStyle = '#e0dcec'; ctx.font = '500 19px ' + FONT; ctx.fillText(b.small, W / 2, 178); }
      ctx.globalAlpha = 1;
    }
    if (p.state === 'dead') {
      const a = Math.min(1, p.t / 1.2); ctx.fillStyle = 'rgba(10,2,10,' + a * 0.75 + ')'; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = a; ctx.fillStyle = '#ff8aa0'; ctx.font = '700 46px ' + FONT; ctx.fillText(t('hud.deadTitle'), W / 2, H / 2);
      ctx.fillStyle = '#d8d0e8'; ctx.font = '500 18px ' + FONT; ctx.fillText(t(g.mode === 'daily' ? 'hud.dailyDeadSub' : 'hud.deadSub'), W / 2, H / 2 + 44);
      ctx.globalAlpha = 1;
    }
  }

  // ------------------------------------------------------------ main loop
  let last = performance.now();
  function frame(now, manual) {
    if (EMB.debug.hold && manual !== true) { last = now; requestAnimationFrame(frame); return; }
    let dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; S.t += dt;
    if (window.innerWidth !== lastW || window.innerHeight !== lastH) { lastW = window.innerWidth; lastH = window.innerHeight; resize(); }
    if (mouse.moved > 0) mouse.moved--;
    const g = S.g, confirm = pressed.interact || pressed.attack || mouse.clicked || pressed.roll;
    if (S.mode !== 'play' && g && g.clearLatch) g.clearLatch();

    if (S.mode === 'title' && !S.seedModalOpen) {
      if (pressed.up) { S.titleSel = (S.titleSel + 3) % 4; A.ev({ t: 'ui' }); }
      if (pressed.down) { S.titleSel = (S.titleSel + 1) % 4; A.ev({ t: 'ui' }); }
      if (pressed.interact || pressed.attack || pressed.roll) {
        A.init(); A.ev({ t: 'ui', ok: true });
        if (S.titleSel === 0) newGame();
        else if (S.titleSel === 1 && hasSave()) loadGame();
        else if (S.titleSel === 2) startDaily();
        else if (S.titleSel === 3) openSeedModal();
        else A.ev({ t: 'deny' });
      }
      syncTitleDom();
    } else if (S.mode === 'intro') {
      S.introT += dt;
      if (confirm && S.introT > 0.4) {
        if (S.introT < 6) S.introT = 7;
        else { S.mode = 'play'; S.fade = 1; banner(I18N.zoneName(g.z.def), '', '#d8d4f0'); }
      }
    } else if (S.mode === 'ending') {
      S.endT += dt; R.update(dt, g);
      if (S.endT > 10.5 && confirm) { S.mode = 'title'; S.titleSel = 1; }
    } else if (S.mode === 'daily_end') {
      S.endT += dt;
      for (const ts of S.toasts) ts.t += dt; S.toasts = S.toasts.filter(ts => ts.t < 4);
      if (S.endT > 0.8 && (pressed.pause || pressed.interact)) { S.mode = 'title'; S.titleSel = 2; }
      syncTitleDom();
    } else if (S.mode === 'replay' && S.replay) {
      if (pressed.pause) { exitReplay(); }
      else {
        S.replay.update(dt, S.replaySpeed);
        drain();
        R.update(dt * S.replaySpeed, S.g);
        for (const ts of S.toasts) ts.t += dt; S.toasts = S.toasts.filter(ts => ts.t < 4);
        if (S.banner) { S.banner.t += dt; if (S.banner.t > 3.2) S.banner = null; }
        syncReplayBar();
        if (S.replay.isDone()) { toast(t('replay.done'), true); exitReplay(); }
      }
    } else if (S.mode === 'menu') {
      UI.menuInput();
    } else if (S.mode === 'draft') {
      UI.draftInput();
    } else if (S.mode === 'map') {
      if (pressed.map || pressed.pause || confirm) S.mode = 'play';
    } else if (S.mode === 'card') {
      S.cardT += dt;
      if (S.cardT > 0.5 && (pressed.interact || pressed.attack || mouse.clicked)) {
        S.cards.shift(); S.cardT = 0; if (!S.cards.length) S.mode = 'play';
      }
    } else if (S.mode === 'play') {
      if (g.draft) { S.mode = 'draft'; S.draftSel = 0; }
      else if (S.cards.length) { S.mode = 'card'; S.cardT = 0; }
      else if (S.pendingLamp) { S.pendingLamp = false; UI.openLamp(); }
      else if (pressed.pause) UI.openPause(false);
      else if (pressed.equip && g.p.state !== 'dead') UI.openEquip(false);
      else if (pressed.map) { S.mode = 'map'; g.flags.hints.map = 1; }
      else {
        const wx = (mouse.x - W / 2) / R.TS + R.cam.x, wy = (mouse.y - H / 2) / R.TS + R.cam.y;
        let mx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
        let my = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
        if (Math.hypot(touch.mx, touch.my) > 0.05) { mx = touch.mx; my = touch.my; }
        const inp = { mx: mx, my: my };
        if (touch.atkHold) { touch.atkCd -= dt; if (touch.atkCd <= 0) { pressed.attack = true; touch.atkCd = 0.24; } }
        if (mouse.clicked) { inp.attack = true; inp.aim = Math.atan2(wy - g.p.y, wx - g.p.x); }
        else if (pressed.attack) { inp.attack = true; inp.aim = undefined; }
        if (pressed.roll || mouse.rclicked) inp.roll = true;
        if (pressed.flare) inp.flare = true;
        if (pressed.lantern) inp.lantern = true;
        if (pressed.flask) inp.flask = true;
        if (pressed.interact) inp.interact = true;
        if (pressed.swap) inp.swap = true;

        const bot = EMB.debug.bot;
        g.update(dt, bot ? bot.step() : inp);
        if (bot) bot.onEvents(g.ev);
        drain();

        R.update(dt, g);
        for (const ts of S.toasts) ts.t += dt; S.toasts = S.toasts.filter(ts => ts.t < 4);
        if (S.banner) { S.banner.t += dt; if (S.banner.t > 3.2) S.banner = null; }
        A.danger = g.z.enemies.filter(e => e.aggro && !e.dead).length;
        A.boss = !!(g.arena && g.arena.room.boss); A.zone = g.z.i;
        const rm = g.roomOf(g.p.x, g.p.y); A.bright = rm && g.groupLit(rm.group) ? 1 : 0;
        Touch.updateHudState(g);
      }
    }

    Touch.updateVisibility();
    if (S.mode !== 'menu' && !document.hidden) A.tick();
    S.fade = Math.max(0, S.fade - dt * 1.6);

    // Always read latest S.g before draw
    const dg = S.g;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    if (S.mode === 'title') UI.drawTitle();
    else if (S.mode === 'intro') UI.drawIntro();
    else if (S.mode === 'ending' && dg) UI.drawEnding();
    else if (S.mode === 'daily_end' && dg) {
      UI.drawDailyEnd();
      // Draw toasts (e.g. seed copied confirmation) over daily_end
      ctx.textAlign = 'center';
      S.toasts.forEach((ts, i) => {
        const a = ts.t < 0.2 ? ts.t / 0.2 : ts.t > 3.4 ? Math.max(0, (4 - ts.t) / 0.6) : 1, ty = 72 + i * 38;
        ctx.font = '600 16px ' + FONT; const tw = Math.min(W - 80, ctx.measureText(ts.text).width + 40); ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(10,8,22,0.88)'; UI.rr(W / 2 - tw / 2, ty - 22, tw, 32, 16); ctx.fill();
        ctx.strokeStyle = 'rgba(255,190,100,0.75)'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#ffe2a0'; ctx.fillText(ts.text, W / 2, ty, tw - 24); ctx.globalAlpha = 1;
      });
    } else if (dg) {
      R.draw(ctx, dg); drawHUD(dg);
      if (S.mode === 'menu') UI.drawMenu();
      else if (S.mode === 'draft') UI.drawDraft();
      else if (S.mode === 'map') UI.drawFullMap(dg);
      else if (S.mode === 'card') UI.drawCard();
    }
    if (S.fade > 0) { ctx.fillStyle = 'rgba(6,4,14,' + S.fade + ')'; ctx.fillRect(0, 0, W, H); }
    for (const k in pressed) pressed[k] = false; mouse.clicked = false; mouse.rclicked = false;
    if (manual !== true) requestAnimationFrame(frame);
  }

  EMB.debug = {
    S: S, R: R, A: A, I18N: I18N, Touch: Touch, UI: UI,
    save: save, drain: drain, keys: keys, pressed: pressed, mouse: mouse, touch: touch,
    newGame: newGame, startDaily: startDaily, startReplay: startReplay, exitReplay: exitReplay,
    openPause: UI.openPause, openEquip: UI.openEquip, openLamp: UI.openLamp,
    setLang: function (l) { return I18N.setLang(l); },
    setTouchPref: function (p) { S.touchPref = p; Touch.updateVisibility(); },
    run: function (n) { for (let i = 0; i < n; i++) frame(last + 1000 / 60, true); }
  };
  requestAnimationFrame(frame);
})();
