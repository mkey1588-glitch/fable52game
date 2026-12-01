// うしろのハニワ V3 ― ゲーム本体（V2.1状態機械修正 · Web Worker · #code=挑戦/再生 · 陰風W · ARIA層）
(function () {
  'use strict';
  var R = window.HB_RULES;
  var LEVELS = window.HB_LEVELS;
  var AU = window.HB_AUDIO;
  var I18N = window.HB_I18N;
  var EDITOR = window.HB_EDITOR;

  var W = 1280, H = 720, VW = 640, VH = 360;
  var SAVE_KEY = 'ushiro_no_haniwa_v2';
  var MOVE_T = 0.17, TURN_T = 0.15;

  var stage = document.getElementById('stage');
  var viewCv = document.getElementById('view3d'), vctx = viewCv.getContext('2d');
  var hudCv = document.getElementById('hud'), ctx = hudCv.getContext('2d');
  var ariaLayer = document.getElementById('aria-layer');
  var touchDock = document.getElementById('touch-dock');
  var dpr = Math.min(window.devicePixelRatio || 1, 2);

  var T = window.HB_TEX.build();
  var REN = window.HB_RENDER.create(VW, VH);
  var PARSED = LEVELS.map(function (d) { return R.parse(d); });
  var ENDING = R.parse(LEVELS.ending);
  var CLASSIC_COUNT = LEVELS.filter(function (d) { return !d.advanced; }).length;

  var save = loadSave();
  I18N.setLang(save.lang);

  var G = {
    mode: 'title', time: 0, floor: 0, L: null, s: null, undo: [], history: [], seen: [], hd: [],
    view: { x: 0, y: 0, ang: 0 }, vt: null, queue: [], explored: null,
    caption: null, flashes: [], ripples: [], banner: 0, bigMap: false, menu: 0, sel: 0,
    caughtT: 0, clearT: 0, clearInfo: null, fade: 0,
    mirrorTex: null, mirrorCell: null, mirrorDirty: false, mirrorTick: -1,
    titleStep: 0, titleT: 0, ending: false, customMode: false,
    shake: -9, lastHint: null, pauseSel: 0, bumpT: -9, bumpDir: 0,
    rulesReturn: 'title', editorReturn: 'title', btnPress: {},
    windDim: 0, replay: null, challenge: null
  };
  var dbg = { hold: false, fps: 60, _fc: 0, _ft: 0 };

  // ---- 保存・設定・触屏ドック ----------------------------------------
  function loadSave() {
    var defLang = I18N.detectDefaultLang();
    try {
      var o = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (o && typeof o.cleared === 'number') {
        o.best = o.best || {}; o.gems = o.gems || {}; o.told = o.told || {}; o.stars = o.stars || {};
        if (I18N.LANGS.indexOf(o.lang) < 0) o.lang = defLang;
        if (typeof o.ripples !== 'boolean') o.ripples = true;
        return o;
      }
    } catch (e) { /* ignore */ }
    return { cleared: 0, best: {}, gems: {}, told: {}, stars: {}, finished: false, lang: defLang, ripples: true };
  }
  function writeSave() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ }
  }

  function isPortraitDock() {
    return window.innerWidth <= 760 && window.innerHeight > window.innerWidth;
  }

  var lastDockShow = '';
  function syncDockLabels() {
    if (!touchDock) return;
    var els = touchDock.querySelectorAll('[data-lbl]');
    for (var i = 0; i < els.length; i++) {
      var k = els[i].getAttribute('data-lbl');
      els[i].textContent = k === 'actWait' ? '␣ ' + I18N.t(k) : I18N.t(k);
    }
  }
  if (touchDock) {
    touchDock.hidden = false;
    var dockBtns = touchDock.querySelectorAll('[data-act]');
    for (var db = 0; db < dockBtns.length; db++) {
      (function (btn) {
        btn.addEventListener('pointerdown', function (e) {
          e.preventDefault();
          AU.unlock();
          if (G.replay) return;
          var a = btn.getAttribute('data-act');
          G.btnPress[a] = G.time;
          if (a === 'undo') undo();
          else if (a === 'restart') restart();
          else if (a === 'map') { AU.play('ui'); G.bigMap = !G.bigMap; }
          else if (G.mode === 'play' && G.queue.length < 2) G.queue.push(a);
        });
      })(dockBtns[db]);
    }
  }

  function syncDocMeta() {
    var lang = I18N.getLang();
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
    document.title = I18N.t('docTitle');
    if (ariaLayer) ariaLayer.setAttribute('aria-label', I18N.t('ariaCanvasRegion'));
    syncDockLabels();
  }
  syncDocMeta();

  function setLang(lang) {
    I18N.setLang(lang);
    save.lang = I18N.getLang();
    writeSave();
    syncDocMeta();
    if (EDITOR) EDITOR.refreshLang();
  }
  function cycleLang() {
    setLang(I18N.cycleLang());
    AU.play('ui');
  }
  function toggleRipples(silent) {
    save.ripples = !save.ripples;
    writeSave();
    if (!silent) {
      AU.play('ui');
      if (G.mode === 'play') sayKey(save.ripples ? 'ripplesOnMsg' : 'ripplesOffMsg', null, 5);
    }
    return save.ripples;
  }

  // ---- ことば・字幕 ---------------------------------------------------
  function resolveCap(c) {
    if (!c) return '';
    if (c.floorDef) return I18N.floorHint(c.floorDef);
    if (c.key) return I18N.t(c.key, c.vars);
    return c.text || '';
  }
  function sayKey(key, vars, dur) {
    var o = { key: key, vars: vars || null, t0: G.time, dur: dur || 7 };
    G.caption = o; G.lastHint = { key: key, vars: vars || null };
  }
  function sayFloorHint(def, dur) {
    var o = { floorDef: def, t0: G.time, dur: dur || 9 };
    G.caption = o; G.lastHint = { floorDef: def };
  }
  function tellOnce(toldKey, capKey, dur) {
    if (save.told[toldKey]) return false;
    save.told[toldKey] = 1; writeSave();
    sayKey(capKey, null, dur || 8);
    return true;
  }

  // ---- 階のはじまり・再生・挑戦 ----------------------------------------
  function startParsedFloor(L, floorIndex, opts) {
    opts = opts || {};
    G.ending = !!opts.ending;
    G.customMode = !!opts.custom;
    G.replay = opts.replay || null;
    G.floor = floorIndex;
    G.L = L;
    G.s = R.initState(G.L);
    G.undo = []; G.history = []; G.queue = []; G.flashes = []; G.ripples = [];
    G.vt = null; G.bigMap = false;
    G.explored = new Uint8Array(G.L.w * G.L.h);
    G.hd = G.s.h.map(function (o) {
      return { x: o.x, y: o.y, fx: o.x, fy: o.y, t0: -9, wob: -9, pose: 0, known: false, stuck: -9, glow: -9 };
    });
    G.view.x = G.s.px + 0.5; G.view.y = G.s.py + 0.5; G.view.ang = G.s.pd * Math.PI / 2;
    G.windDim = (G.L.wind && G.L.wind[G.s.py * G.L.w + G.s.px]) ? 1 : 0;
    G.mode = 'play'; G.banner = G.time; G.caption = null;
    G.an = (G.ending || G.replay) ? null : new R.Analyzer(G.L);
    G.dead = false;
    afterChange();
    if (!G.replay && L.def.hint) sayFloorHint(L.def, 9);
    fit();
  }
  function startFloor(i, ending) {
    var L = ending ? ENDING : PARSED[i];
    startParsedFloor(L, i, { ending: !!ending, custom: false });
  }
  function startCustomFloor(def) {
    var L = R.parse(def);
    startParsedFloor(L, -1, { ending: false, custom: true });
  }
  function startReplay(def, path, returnMode) {
    var L = R.parse(def);
    startParsedFloor(L, G.floor, {
      ending: false,
      custom: def.id === 'custom',
      replay: {
        def: def,
        path: String(path || ''),
        idx: 0,
        nextT: G.time + 0.45,
        paused: false,
        done: false,
        returnMode: returnMode || 'clear'
      }
    });
  }
  function stopReplay() {
    if (!G.replay) return;
    var ret = G.replay.returnMode || 'title';
    G.replay = null;
    if (ret === 'editor') openEditor();
    else if (ret === 'clear' && G.clearInfo) G.mode = 'clear';
    else { G.mode = 'select'; G.sel = 0; }
  }

  function openEditor() {
    if (!EDITOR) return;
    if (G.mode !== 'editor') {
      G.editorReturn = (G.mode === 'caught' || G.mode === 'clear' || G.mode === 'challenge') ? 'title' : G.mode;
    }
    G.mode = 'editor';
    syncAria([]);
    EDITOR.open(G.customMode && G.L ? G.L.def : null);
  }

  // ---- 状態更新・死局検知 ---------------------------------------------
  function afterChange() {
    var L = G.L, s = G.s, key = R.visKey(L, s);
    G.seen = R.seenFlags(L, s);
    var vis = R.visibleCells(L, key, s.px, s.py, s.pd);
    G.visNow = vis;
    for (var i = 0; i < vis.length; i++) G.explored[vis[i]] = 1;
    G.explored[s.py * L.w + s.px] = 1;
    for (i = 0; i < s.h.length; i++) if (G.seen[i]) G.hd[i].known = true;
    var m = R.mirrorAhead(L, key, s.px, s.py, s.pd);
    G.mirrorCell = m;
    G.mirrorDirty = true;
    checkDead();
  }
  function checkDead() {
    var was = G.dead;
    G.dead = !!(G.an && G.mode === 'play' && !G.replay && !G.s.won && G.s.caught < 0 && !G.an.isAlive(G.s));
    if (G.dead && !was) sayKey('capDead', null, 9);
  }

  // ---- 1手 -----------------------------------------------------------
  function act(a) {
    if (G.mode !== 'play') return;
    G.btnPress[a] = G.time;
    var L = G.L, s = G.s, before = R.clone(s);
    var ev = R.tick(L, s, a);
    if (ev.length && ev[0].t === 'bump') {
      AU.play('bump'); G.bumpT = G.time; G.bumpDir = a === 'B' ? -1 : 1;
      if (ev[0].haniwa >= 0 && L.haniwa[ev[0].haniwa].type === 'r' && !G.ending && !G.replay) {
        tellOnce('bumpH', 'capBumpH', 5);
      }
      return;
    }
    G.undo.push(before);
    if (G.undo.length > 600) G.undo.shift();
    G.history.push(a);
    var ta = G.view.ang;
    if (a === 'L') ta -= Math.PI / 2; else if (a === 'R') ta += Math.PI / 2;
    G.vt = {
      fx: G.view.x, fy: G.view.y, fa: G.view.ang,
      tx: s.px + 0.5, ty: s.py + 0.5, ta: ta,
      t0: G.time, dur: (a === 'L' || a === 'R') ? TURN_T : MOVE_T
    };
    AU.play(a === 'F' ? 'step' : a === 'B' ? 'back' : a === 'W' ? 'wait' : 'turn');
    var wasSeen = G.seen.slice();
    afterChange();
    handleEvents(ev, wasSeen);
  }

  function relOf(x, y) {
    var s = G.s, dx = x - s.px, dy = y - s.py;
    return {
      fwd: dx * R.DX[s.pd] + dy * R.DY[s.pd],
      lat: dx * R.DX[(s.pd + 1) % 4] + dy * R.DY[(s.pd + 1) % 4],
      dist: Math.abs(dx) + Math.abs(dy)
    };
  }

  // Phase 1 Medium #5b: 正前方(fwd > 0 && |lat| <= fwd) は上辺 'T'、横は 'L'/'R'、背後は 'B'
  function pushRipple(rel, near, type) {
    var side, pos = 0;
    if (Math.abs(rel.lat) > Math.abs(rel.fwd)) {
      side = rel.lat < 0 ? 'L' : 'R';
      pos = Math.max(-0.65, Math.min(0.65, -rel.fwd / (Math.abs(rel.lat) + 1)));
    } else if (rel.fwd <= 0) {
      side = 'B';
      pos = Math.max(-0.7, Math.min(0.7, rel.lat / (Math.abs(rel.fwd) + 1)));
    } else {
      side = 'T';
      pos = Math.max(-0.65, Math.min(0.65, rel.lat / (rel.fwd + 1)));
    }
    G.ripples.push({ side: side, pos: pos, near: near, type: type, t0: G.time, dur: type === 'r' ? 1.25 : 1.05 });
  }

  function handleEvents(ev, wasSeen) {
    var L = G.L, s = G.s, movedUnseen = false, i;
    ev.forEach(function (e) {
      var d, rel, pan, near;
      if (e.t === 'move') {
        d = G.hd[e.i];
        d.fx = e.fx; d.fy = e.fy; d.t0 = G.time; d.pose ^= 1;
        rel = relOf(e.tx, e.ty);
        pan = rel.lat / (Math.abs(rel.lat) + Math.abs(rel.fwd) + 0.5);
        near = 1 / (1 + rel.dist * 0.45);
        if (L.haniwa[e.i].type === 'r') {
          d.wob = G.time;
          AU.play('goto', pan, near, rel.fwd < 0);
          movedUnseen = true;
          var side = Math.abs(rel.lat) > Math.abs(rel.fwd) ? (rel.lat < 0 ? 'L' : 'R') : (rel.fwd <= 0 ? 'B' : 'F');
          G.flashes.push({ side: side, t0: G.time, near: near });
          pushRipple(rel, near, 'r');
        } else {
          AU.play('koto', pan, near);
          if (rel.fwd < 0 || Math.abs(rel.lat) > Math.abs(rel.fwd)) pushRipple(rel, near, 'b');
          if (!G.replay) tellOnce('push', 'capPush', 9);
        }
      } else if (e.t === 'stuck') {
        if (G.time - G.hd[e.i].stuck > 1.2) AU.play('stuck', 0);
        G.hd[e.i].stuck = G.time;
      } else if (e.t === 'wake') {
        AU.play('wake'); G.hd[e.i].glow = G.time;
        if (!G.replay) tellOnce('wake', 'capWake', 7);
      } else if (e.t === 'settle') {
        AU.play('settle'); G.hd[e.i].glow = G.time;
        if (!G.replay) tellOnce('settle', 'capSettle', 8);
      } else if (e.t === 'door') {
        setTimeout(function () { AU.play('door'); }, 350);
      } else if (e.t === 'exitopen') {
        setTimeout(function () { AU.play('exitopen'); }, 500);
        if (!G.ending && !G.replay) sayKey('capExitOpen', null, 7);
      } else if (e.t === 'gem') {
        AU.play('gem'); if (!G.replay) tellOnce('gem', 'capGem', 5);
      } else if (e.t === 'pivot') {
        AU.play('pivot'); G.shake = G.time;
        if (!G.replay) sayKey('capPivot', null, 8);
      } else if (e.t === 'wind_on') {
        AU.play('wind');
        if (!G.replay) tellOnce('wind', 'capWind', 9);
      } else if (e.t === 'caught') {
        G.mode = 'caught'; G.caughtT = G.time; G.shake = G.time; AU.play('caught');
        G.caughtBy = e.i;
      } else if (e.t === 'win') {
        onWin();
      }
    });
    if (G.mode !== 'play' || G.replay) return;
    if (movedUnseen) tellOnce('goto', 'capGoto', 7);
    for (i = 0; i < s.h.length; i++) {
      if (L.haniwa[i].type === 'r' && s.h[i].st === R.AWAKE && G.seen[i] && !wasSeen[i] && save.told.goto && G.undo.length > 2) {
        tellOnce('freeze', 'capFreeze', 9);
      }
    }
    if (G.mirrorCell && !G.ending) {
      tellOnce('mirror', 'capMirror', 11);
    }
    if (G.visNow) {
      if (!save.told.ped) {
        for (i = 0; i < G.visNow.length; i++) {
          if (L.ped[G.visNow[i]] >= 0) { tellOnce('ped', 'capPed', 9); break; }
        }
      }
      if (!save.told.pivotHint && L.msw) {
        for (i = 0; i < G.visNow.length; i++) {
          if (L.msw[G.visNow[i]]) { tellOnce('pivotHint', 'capPivotHint', 9); break; }
        }
      }
    }
  }

  function onWin() {
    if (G.replay) {
      G.replay.done = true;
      sayKey('replayDone', null, 4);
      setTimeout(function () { if (G.replay && G.replay.done) stopReplay(); }, 1100);
      return;
    }
    if (G.ending) { G.mode = 'fadeout'; G.fade = G.time; save.finished = true; writeSave(); return; }
    var runPath = G.history.join('');
    if (G.customMode) {
      var cpar = G.s.gem && G.L.def.parGem ? G.L.def.parGem : G.L.def.par || 0;
      G.clearInfo = { steps: G.s.steps, par: cpar, gem: G.s.gem, hasGem: !!G.L.gem, newBest: false, stars: starsFor(G.s.steps, cpar), runPath: runPath, def: G.L.def };
      G.mode = 'clear'; G.clearT = G.time;
      AU.play('clear');
      return;
    }
    var def = G.L.def, steps = G.s.steps, prev = save.best[def.id];
    var par = G.s.gem && def.parGem ? def.parGem : def.par || 0, st = starsFor(steps, par);
    var info = { steps: steps, par: par, gem: G.s.gem, hasGem: !!G.L.gem, newBest: !prev || steps < prev, stars: st, runPath: runPath, def: def };
    if (info.newBest) save.best[def.id] = steps;
    if (!(save.stars[def.id] >= st)) save.stars[def.id] = st;
    if (G.s.gem) save.gems[def.id] = 1;
    if (!def.advanced && save.cleared < G.floor + 1) save.cleared = G.floor + 1;
    writeSave();
    G.clearInfo = info; G.mode = 'clear'; G.clearT = G.time;
    AU.play('clear');
  }
  function starsFor(steps, par) {
    if (!par) return 1;
    return steps <= Math.ceil(par * 1.25) ? 3 : steps <= par * 2 ? 2 : 1;
  }

  function undo() {
    if (!G.undo.length || G.replay) return;
    G.btnPress.undo = G.time;
    G.s = G.undo.pop();
    if (G.history.length) G.history.pop();
    G.mode = 'play'; G.vt = null; G.queue = [];
    G.view.x = G.s.px + 0.5; G.view.y = G.s.py + 0.5; G.view.ang = G.s.pd * Math.PI / 2;
    G.s.h.forEach(function (o, i) { var d = G.hd[i]; d.x = o.x; d.y = o.y; d.t0 = -9; d.wob = -9; });
    AU.play('undo');
    afterChange();
  }
  function restart() {
    AU.play('ui');
    AU.resume();
    if (G.replay) {
      startReplay(G.replay.def, G.replay.path, G.replay.returnMode);
      return;
    }
    if (G.customMode && G.L) startCustomFloor(G.L.def);
    else startFloor(G.floor, G.ending);
  }

  // ---- 入力・バックグラウンド制御 ------------------------------------
  var KEYMAP = {
    ArrowUp: 'F', KeyW: 'F', ArrowDown: 'B', KeyS: 'B',
    ArrowLeft: 'L', KeyA: 'L', ArrowRight: 'R', KeyD: 'R', Space: 'W'
  };
  window.addEventListener('keydown', function (e) {
    if (G.mode === 'editor' || (EDITOR && EDITOR.isOpen())) {
      if (e.code === 'Escape') { e.preventDefault(); EDITOR.close(); }
      return;
    }
    AU.unlock();
    var c = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Backspace'].indexOf(c) >= 0) e.preventDefault();
    if (c === 'KeyN' && !e.repeat) { AU.toggleMute(); AU.play('ui'); return; }
    if (c === 'KeyV' && !e.repeat) { toggleRipples(); return; }
    if (G.mode === 'rules') {
      if (c === 'Escape' || c === 'Enter' || c === 'Space' || c === 'KeyI') { AU.play('ui'); G.mode = G.rulesReturn; }
      return;
    }
    if (G.mode === 'challenge') {
      if (c === 'Enter' || c === 'Space') { AU.play('ui'); startCustomFloor(G.challenge.def); }
      else if (c === 'KeyE') { AU.play('ui'); G.customMode = true; G.L = R.parse(G.challenge.def); openEditor(); }
      else if (c === 'Escape') { AU.play('ui'); G.challenge = null; G.mode = 'title'; G.menu = 0; }
      return;
    }
    if (c === 'KeyI' && !e.repeat && (G.mode === 'title' || G.mode === 'play' || G.mode === 'select' || G.mode === 'pause')) {
      AU.play('ui'); G.rulesReturn = G.mode; G.mode = 'rules'; return;
    }
    if (G.mode === 'title') return titleKey(c);
    if (G.mode === 'select') return selectKey(c);
    if (G.mode === 'pause') return pauseKey(c);
    if (G.mode === 'clear') {
      if (c === 'KeyP' && G.clearInfo && G.clearInfo.runPath) { AU.play('ui'); startReplay(G.clearInfo.def, G.clearInfo.runPath, 'clear'); }
      else if ((c === 'Enter' || c === 'Space') && G.time - G.clearT > 0.6) nextFloor();
      else if (c === 'KeyR') restart();
      return;
    }
    if (G.mode === 'result') { if (c === 'Enter' || c === 'Space' || c === 'Escape') { AU.play('ui'); G.mode = 'select'; G.sel = 0; } return; }
    if (G.mode === 'caught') {
      if (G.time - G.caughtT < 0.5) return;
      if (c === 'KeyZ' || c === 'Backspace' || c === 'Enter' || c === 'Space') undo();
      else if (c === 'KeyR') restart();
      return;
    }
    if (G.mode !== 'play') return;
    if (G.replay) {
      if (c === 'Escape') { AU.play('ui'); stopReplay(); return; }
      if (c === 'Space') { G.replay.paused = !G.replay.paused; AU.play('ui'); return; }
      return;
    }
    if (c === 'Escape') { G.mode = 'pause'; G.pauseSel = 0; AU.play('ui'); return; }
    if (c === 'KeyZ' || c === 'Backspace') { undo(); return; }
    if (c === 'KeyR' && !e.repeat) { restart(); return; }
    if (c === 'KeyM' && !e.repeat) { G.bigMap = !G.bigMap; AU.play('ui'); return; }
    if (c === 'KeyH' && G.lastHint) {
      if (G.lastHint.floorDef) sayFloorHint(G.lastHint.floorDef, 7);
      else if (G.lastHint.key) sayKey(G.lastHint.key, G.lastHint.vars, 7);
      return;
    }
    var a = KEYMAP[c];
    if (a) { if (G.queue.length < 2) G.queue.push(a); }
  });

  // Phase 1 Medium #5a: 切回前台仅在非 pause / editor 状态才恢复音频
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (G.mode === 'play') {
        G.mode = 'pause';
        G.pauseSel = 0;
        G.queue = [];
      }
      AU.suspend();
    } else {
      last = performance.now();
      if (G.mode !== 'pause' && G.mode !== 'editor') {
        AU.resume();
      }
    }
  });

  // Phase 1 Medium #5e: 分离主线结局与 EX 挑战塔
  function nextFloor() {
    AU.play('ui');
    if (G.customMode) { openEditor(); return; }
    if (!G.L.def.advanced && G.floor === CLASSIC_COUNT - 1) {
      startFloor(0, true);
      return;
    }
    if (G.floor + 1 < PARSED.length) startFloor(G.floor + 1);
    else { G.mode = 'select'; G.sel = CLASSIC_COUNT; }
  }

  function nextUnclearedExIndex() {
    for (var i = CLASSIC_COUNT; i < LEVELS.length; i++) {
      if (!save.best[LEVELS[i].id]) return i;
    }
    return -1;
  }

  var TITLE_ITEMS = [];
  function titleItems() {
    var it = [];
    if (save.cleared > 0 && save.cleared < CLASSIC_COUNT) {
      it.push({ k: 'cont', label: I18N.t('titleCont', { n: save.cleared + 1 }) });
    } else if (save.cleared >= CLASSIC_COUNT) {
      var exNext = nextUnclearedExIndex();
      if (exNext >= CLASSIC_COUNT) {
        it.push({ k: 'cont_ex', idx: exNext, label: I18N.t('titleContEx', { n: exNext - CLASSIC_COUNT + 1 }) });
      }
    }
    it.push({ k: 'new', label: I18N.t('titleNew') });
    it.push({ k: 'select', label: I18N.t('titleSelect') });
    it.push({ k: 'workshop', label: I18N.t('titleWorkshop') });
    it.push({ k: 'rules', label: I18N.t('titleRules') });
    return it;
  }
  function titleKey(c) {
    TITLE_ITEMS = titleItems();
    if (c === 'ArrowUp' || c === 'KeyW') { G.menu = (G.menu + TITLE_ITEMS.length - 1) % TITLE_ITEMS.length; AU.play('ui'); }
    else if (c === 'ArrowDown' || c === 'KeyS') { G.menu = (G.menu + 1) % TITLE_ITEMS.length; AU.play('ui'); }
    else if (c === 'Enter' || c === 'Space') titleGo(TITLE_ITEMS[G.menu].k, TITLE_ITEMS[G.menu]);
  }
  function titleGo(k, item) {
    AU.unlock(); AU.play('ui');
    if (k === 'cont') startFloor(save.cleared);
    else if (k === 'cont_ex') startFloor(item ? item.idx : CLASSIC_COUNT);
    else if (k === 'new') { save.told = {}; writeSave(); startFloor(0); }
    else if (k === 'select') { G.mode = 'select'; G.sel = Math.min(save.cleared, PARSED.length - 1); }
    else if (k === 'workshop') { openEditor(); }
    else if (k === 'rules') { G.rulesReturn = 'title'; G.mode = 'rules'; }
  }

  function isFloorUnlocked(idx) {
    return idx <= save.cleared || !!(LEVELS[idx] && LEVELS[idx].advanced);
  }

  function selectKey(c) {
    var n = PARSED.length, cols = 5;
    if (c === 'Escape') { G.mode = 'title'; G.menu = 0; AU.play('ui'); return; }
    if (c === 'KeyE') { AU.play('ui'); openEditor(); return; }
    if (c === 'ArrowLeft' || c === 'KeyA') G.sel = (G.sel + n - 1) % n;
    else if (c === 'ArrowRight' || c === 'KeyD') G.sel = (G.sel + 1) % n;
    else if (c === 'ArrowUp' || c === 'KeyW') G.sel = (G.sel + n - cols) % n;
    else if (c === 'ArrowDown' || c === 'KeyS') G.sel = (G.sel + cols) % n;
    else if (c === 'Enter' || c === 'Space') {
      if (isFloorUnlocked(G.sel)) { AU.play('ui'); startFloor(G.sel); }
      else AU.play('bump');
      return;
    } else return;
    AU.play('ui');
  }

  function pauseItems() {
    var items = [
      { k: 'resume', label: I18N.t('pauseResume') },
      { k: 'restart', label: I18N.t('pauseRestart') },
      { k: 'rules', label: I18N.t('pauseRules') },
      { k: 'ripples', label: I18N.t('pauseRipples', { state: I18N.t(save.ripples ? 'on' : 'off') }) },
      { k: 'lang', label: I18N.t('pauseLang', { lang: I18N.t('langName') }) }
    ];
    if (G.customMode) items.push({ k: 'editor', label: I18N.t('pauseEditor') });
    items.push({ k: 'title', label: I18N.t('pauseTitleBtn') });
    return items;
  }
  function pauseKey(c) {
    var items = pauseItems(), n = items.length;
    if (c === 'Escape') { G.mode = 'play'; AU.play('ui'); AU.resume(); return; }
    if (c === 'ArrowUp' || c === 'KeyW') { G.pauseSel = (G.pauseSel + n - 1) % n; AU.play('ui'); }
    else if (c === 'ArrowDown' || c === 'KeyS') { G.pauseSel = (G.pauseSel + 1) % n; AU.play('ui'); }
    else if (c === 'Enter' || c === 'Space') pauseGo(items[G.pauseSel].k);
  }
  // Phase 1 High #3: 返回标题时清理 G.L / G.s / G.an
  function pauseGo(k) {
    AU.play('ui');
    if (k === 'resume') { G.mode = 'play'; AU.resume(); }
    else if (k === 'restart') restart();
    else if (k === 'rules') { G.rulesReturn = 'pause'; G.mode = 'rules'; }
    else if (k === 'ripples') { toggleRipples(true); }
    else if (k === 'lang') { setLang(I18N.cycleLang()); }
    else if (k === 'editor') { openEditor(); }
    else {
      G.L = null; G.s = null; G.an = null; G.vt = null;
      G.queue = []; G.history = []; G.replay = null;
      G.customMode = false; G.mode = 'title'; G.menu = 0;
    }
  }

  // ---- ヒット＆セマンティック ARIA 層 ----------------------------------
  var hits = [], ariaEntries = [], lastAriaSig = '';
  function hit(x, y, w, h, fn) { hits.push({ x: x, y: y, w: w, h: h, fn: fn }); }
  function ariaBtn(id, x, y, w, h, label, fn, pressed) {
    ariaEntries.push({ id: id, x: x, y: y, w: w, h: h, label: label, fn: fn, pressed: pressed });
  }
  function syncAria(entries) {
    if (!ariaLayer) return;
    var sig = entries.map(function (e) {
      return e.id + ':' + Math.round(e.x) + ',' + Math.round(e.y) + ',' + Math.round(e.w) + ',' + Math.round(e.h) + ':' + e.label + ':' + (e.pressed ? '1' : '0');
    }).join('|');
    if (sig === lastAriaSig) return;
    lastAriaSig = sig;
    var activeFocusId = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.ariaId;
    while (ariaLayer.firstChild) ariaLayer.removeChild(ariaLayer.firstChild);
    entries.forEach(function (e) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'aria-btn';
      b.dataset.ariaId = e.id;
      b.setAttribute('aria-label', e.label);
      if (e.pressed !== undefined) b.setAttribute('aria-pressed', e.pressed ? 'true' : 'false');
      b.textContent = e.label;
      b.style.left = (e.x / W * 100).toFixed(3) + '%';
      b.style.top = (e.y / H * 100).toFixed(3) + '%';
      b.style.width = (e.w / W * 100).toFixed(3) + '%';
      b.style.height = (e.h / H * 100).toFixed(3) + '%';
      b.addEventListener('click', function (ev) {
        ev.preventDefault();
        AU.unlock();
        e.fn();
      });
      ariaLayer.appendChild(b);
      if (activeFocusId && activeFocusId === e.id) {
        try { b.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
      }
    });
  }

  hudCv.addEventListener('pointerdown', function (e) {
    if (G.mode === 'editor' || (EDITOR && EDITOR.isOpen())) return;
    AU.unlock();
    var r = hudCv.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
    for (var i = hits.length - 1; i >= 0; i--) {
      var b = hits[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        b.fn(); e.preventDefault(); return;
      }
    }
  });

  // ---- 更新 ----------------------------------------------------------
  function ease(p) { return p < 0 ? 0 : p > 1 ? 1 : p * p * (3 - 2 * p); }
  function update() {
    if (G.vt) {
      var p = (G.time - G.vt.t0) / G.vt.dur, e = ease(p);
      G.view.x = G.vt.fx + (G.vt.tx - G.vt.fx) * e;
      G.view.y = G.vt.fy + (G.vt.ty - G.vt.fy) * e;
      G.view.ang = G.vt.fa + (G.vt.ta - G.vt.fa) * e;
      if (p >= 1) { G.view.ang = G.vt.ta; G.vt = null; }
    }
    if (G.mode === 'play' && G.replay && !G.replay.paused && !G.replay.done && !G.vt && G.time >= G.replay.nextT) {
      if (G.replay.idx < G.replay.path.length) {
        var stepAct = G.replay.path[G.replay.idx++];
        G.replay.nextT = G.time + 0.28;
        act(stepAct);
      } else {
        G.replay.done = true;
        sayKey('replayDone', null, 4);
      }
    }
    if (G.mode === 'play' && !G.replay && G.queue.length && (!G.vt || (G.time - G.vt.t0) / G.vt.dur > 0.72)) {
      if (G.vt) { G.view.x = G.vt.tx; G.view.y = G.vt.ty; G.view.ang = G.vt.ta; G.vt = null; }
      act(G.queue.shift());
    }
    if (G.mode === 'play' && G.L && G.s) {
      var inWind = (G.L.wind && G.L.wind[G.s.py * G.L.w + G.s.px]) ? 1 : 0;
      G.windDim += (inWind - G.windDim) * 0.14;
    }
    if (G.mode === 'fadeout' && G.time - G.fade > 2.2) { G.mode = 'result'; }
    if (G.an && !G.an.done && G.an.step(5)) checkDead();
    if (G.mode === 'title') {
      if (G.time - G.titleT > 4.2) { G.titleT = G.time; G.titleStep = (G.titleStep + 1) % 4; }
    }
    G.flashes = G.flashes.filter(function (f) { return G.time - f.t0 < 0.9; });
    G.ripples = G.ripples.filter(function (rp) { return G.time - rp.t0 < rp.dur; });
  }

  // ---- 3Dの場面 -------------------------------------------------------
  function hash(x, y) { var n = (x * 73856093) ^ (y * 19349663); return (n >>> 0) % 6; }
  function poseOf(i) {
    var L = G.L, o = G.s.h[i], d = G.hd[i];
    if (o.st === R.SETTLED) return 'settled';
    if (L.haniwa[i].type === 'r') {
      if (o.st === R.ASLEEP) return 'sleep';
      var dist = Math.abs(o.x - G.s.px) + Math.abs(o.y - G.s.py);
      return dist <= 1 ? 'near' : d.pose ? 'b' : 'a';
    }
    if (G.time - d.stuck < 0.8) return 'stuck';
    return d.pose ? 'b' : 'a';
  }

  function buildScene() {
    var L = G.L, s = G.s, key = R.visKey(L, s), t = G.time;
    var mc = G.mirrorCell;
    if (mc && (G.mirrorDirty || ((t * 8) | 0) !== G.mirrorTick)) {
      G.mirrorTick = (t * 8) | 0; G.mirrorDirty = false;
      var behind = [], len = 0;
      for (var b = 1; b < 14; b++) {
        var bx = s.px - R.DX[s.pd] * b, by = s.py - R.DY[s.pd] * b;
        if (R.opaque(L, key, bx, by)) break;
        len = b;
        var hi = R.haniwaAt(s, bx, by);
        if (hi >= 0) behind.push({ dist: b, type: L.haniwa[hi].type, mark: L.haniwa[hi].mark, st: s.h[hi].st });
      }
      var mcTile = L.tile[mc.y * L.w + mc.x];
      G.mirrorTex = T.mirrorActive(behind, len, t, mcTile !== R.T_MIRROR);
    }
    var sprites = [], i, x, y;
    for (y = 0; y < L.h; y++) for (x = 0; x < L.w; x++) {
      var idx = y * L.w + x, m = L.ped[idx];
      if (m >= 0) {
        var lit = R.isPedSettled(L, s, x, y);
        sprites.push({ x: x + 0.5, y: y + 0.5, data: T.ped(m, lit).data, scale: 1, bright: lit ? 0.25 : 0.55 });
      }
      if (L.msw && L.msw[idx]) {
        sprites.push({ x: x + 0.5, y: y + 0.5, data: T.pivotSwitch(!!s.sw).data, scale: 1, bright: s.sw ? 0.15 : 0.65 });
      }
      if (L.wind && L.wind[idx]) {
        sprites.push({
          x: x + 0.5, y: y + 0.5, data: T.wind().data,
          scale: 0.92, z: 0.04 + Math.sin(t * 3.1 + x + y) * 0.03,
          sway: Math.sin(t * 2.4 + x * 1.7) * 0.05, bright: 0.45, alpha: 0.72
        });
      }
    }
    if (L.decor) L.decor.forEach(function (d) {
      sprites.push({ x: d.x + 0.5, y: d.y + 0.5, data: T.sprite(d.type, d.mark, 'settled').data, scale: d.type === 'r' ? 0.84 : 0.76, z: 0.02 });
    });
    for (i = 0; i < s.h.length; i++) {
      var o = s.h[i], d = G.hd[i], type = L.haniwa[i].type;
      var p = Math.min(1, (t - d.t0) / 0.16), e = ease(p);
      d.x = d.fx + (o.x - d.fx) * e; d.y = d.fy + (o.y - d.fy) * e;
      if (p >= 1) { d.fx = o.x; d.fy = o.y; }
      var wob = t - d.wob, sway = 0;
      if (wob < 0.55) sway = Math.sin(wob * 40) * 0.035 * (1 - wob / 0.55);
      if (type === 'b' && t - d.stuck < 0.4) sway = Math.sin((t - d.stuck) * 60) * 0.02;
      var gl = Math.max(0, 1 - (t - d.glow) / 0.9);
      sprites.push({
        x: d.x + 0.5, y: d.y + 0.5, data: T.sprite(type, L.haniwa[i].mark, poseOf(i)).data,
        scale: type === 'r' ? 0.84 : 0.76, z: 0.02 + Math.sin(Math.PI * p) * (p < 1 ? 0.05 : 0), sway: sway, bright: gl * 0.7
      });
    }
    if (L.gem && !s.gem) sprites.push({ x: L.gem.x + 0.5, y: L.gem.y + 0.5, data: T.gem().data, scale: 0.5, z: 0.22 + Math.sin(t * 2.4) * 0.04, bright: 0.85 });
    var exitOpen = !R.opaque(L, key, L.exit.x, L.exit.y);
    if (exitOpen) sprites.push({ x: L.exit.x + 0.5, y: L.exit.y + 0.5, data: T.stair().data, scale: 1, bright: 1 });
    var flicker = G.windDim * (0.14 + Math.sin(t * 17) * 0.07);
    return {
      floor: T.floor, floorWind: T.floorWind, ceil: T.ceil, sprites: sprites,
      wind: L.wind, mapW: L.w, mapH: L.h, cold: G.windDim,
      light: 1.22 - G.windDim * 0.46 - flicker + Math.sin(t * 7.3) * 0.03 + Math.sin(t * 13.7) * 0.02,
      wallAt: function (cx, cy) {
        if (cx < 0 || cy < 0 || cx >= L.w || cy >= L.h) return T.walls[0];
        var k = cy * L.w + cx, tl = L.tile[k];
        if (tl === R.T_WALL) return T.walls[hash(cx, cy)];
        if (tl === R.T_MIRROR || tl === R.T_MIRROR_OFF || tl === R.T_MIRROR_ON) {
          if (mc && mc.x === cx && mc.y === cy && G.mirrorTex) return G.mirrorTex;
          if (tl === R.T_MIRROR) return T.mirror;
          return R.isMirrorTile(tl, key) ? T.mirrorPivot : T.mirrorBack;
        }
        if (tl === 3) return null;
        var dm = L.door[k];
        if (dm >= 0 && !(key & (1 << dm))) return T.door[dm];
        if (L.exit.x === cx && L.exit.y === cy && !(key & 8)) return T.exit;
        return null;
      }
    };
  }

  // ---- 描画の部品 -----------------------------------------------------
  function sans() { return I18N.fonts().sans; }
  function serif() { return I18N.fonts().serif; }

  function text(str, x, y, size, col, align, font, weight) {
    ctx.font = (weight || '600') + ' ' + size + 'px ' + (font || sans());
    ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = col; ctx.fillText(str, x, y);
  }
  function textFit(str, x, y, size, maxW, col, align, font, weight) {
    ctx.font = (weight || '600') + ' ' + size + 'px ' + (font || sans());
    ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = col;
    ctx.fillText(str, x, y, maxW);
  }
  function outlined(str, x, y, size, col, align, font, maxW) {
    ctx.font = '700 ' + size + 'px ' + (font || sans());
    ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(4, size * 0.2); ctx.strokeStyle = 'rgba(16,10,8,0.9)';
    if (maxW) {
      ctx.strokeText(str, x, y, maxW); ctx.fillStyle = col; ctx.fillText(str, x, y, maxW);
    } else {
      ctx.strokeText(str, x, y); ctx.fillStyle = col; ctx.fillText(str, x, y);
    }
  }
  function wrapLines(str, maxW, size, font, weight) {
    ctx.font = (weight || '600') + ' ' + size + 'px ' + (font || sans());
    if (ctx.measureText(str).width <= maxW) return [str];
    var lines = [], cur = '', i = 0;
    while (i < str.length) {
      var ch = str[i], test = cur + ch;
      if (ctx.measureText(test).width > maxW && cur.length > 0) {
        var sp = cur.lastIndexOf(' ');
        if (sp > cur.length * 0.45) {
          lines.push(cur.slice(0, sp));
          cur = cur.slice(sp + 1) + ch;
        } else {
          lines.push(cur);
          cur = ch === ' ' ? '' : ch;
        }
      } else {
        cur = test;
      }
      i++;
    }
    if (cur) lines.push(cur);
    return lines;
  }
  function panel(x, y, w, h, a, r, borderCol) {
    ctx.fillStyle = 'rgba(18,12,10,' + (a === undefined ? 0.72 : a) + ')';
    rrect(x, y, w, h, r || 12); ctx.fill();
    ctx.strokeStyle = borderCol || 'rgba(234,215,168,0.28)'; ctx.lineWidth = 2;
    rrect(x + 1, y + 1, w - 2, h - 2, r || 12); ctx.stroke();
  }
  function rrect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  function eyeIcon(x, y, open, col) {
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.quadraticCurveTo(x, y - (open ? 9 : -6), x + 11, y);
    if (open) { ctx.quadraticCurveTo(x, y + 9, x - 11, y); }
    ctx.stroke();
    if (open) { ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 7); ctx.fill(); }
  }
  function drawStars(x, y, n, size) {
    for (var i = 0; i < 3; i++) text('★', x + i * size * 1.1, y, size, i < n ? '#f2c24e' : 'rgba(255,255,255,0.18)', 'center');
  }

  function drawLangPills(x0, y0) {
    var pw = 66, ph = 32, gap = 6;
    I18N.LANGS.forEach(function (lg, idx) {
      var x = x0 + idx * (pw + gap), on = I18N.getLang() === lg;
      ctx.fillStyle = on ? 'rgba(232,198,106,0.28)' : 'rgba(18,12,10,0.68)';
      rrect(x, y0, pw, ph, 16); ctx.fill();
      ctx.strokeStyle = on ? '#e8c66a' : 'rgba(234,215,168,0.28)'; ctx.lineWidth = 1.5;
      rrect(x + 0.5, y0 + 0.5, pw - 1, ph - 1, 16); ctx.stroke();
      text(I18N.STR[lg].langPill, x + pw / 2, y0 + ph / 2 + 1, 14, on ? '#fff4d2' : '#b9a98a', 'center');
      var fn = function () { AU.play('ui'); setLang(lg); };
      hit(x, y0, pw, ph, fn);
      ariaBtn('lang-' + lg, x, y0, pw, ph, I18N.STR[lg].langName, fn, on);
    });
  }

  // ---- 3D 描画 -------------------------------------------------------
  function draw3D() {
    var scene = buildScene();
    var cam = { x: G.view.x, y: G.view.y, ang: G.view.ang };
    var bump = G.time - G.bumpT;
    if (bump < 0.14) {
      var k = Math.sin(bump / 0.14 * Math.PI) * 0.07 * G.bumpDir;
      cam.x += Math.sin(cam.ang) * k; cam.y -= Math.cos(cam.ang) * k;
    }
    REN.draw(cam, scene);
    var bob = 0, sx = 0;
    if (G.vt && G.vt.dur === MOVE_T) bob = Math.sin(Math.min(1, (G.time - G.vt.t0) / G.vt.dur) * Math.PI) * 7;
    if (G.time - G.shake < 0.4) { sx = Math.sin(G.time * 90) * 10 * (1 - (G.time - G.shake) / 0.4); }
    vctx.imageSmoothingEnabled = false;
    vctx.drawImage(REN.canvas, -6 + sx * 0.5, -4 + bob * 0.5, VW + 12, VH + 8);

    var vg = vctx.createRadialGradient(VW / 2, VH / 2 + 15, 120 - G.windDim * 45, VW / 2, VH / 2, 380 - G.windDim * 60);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, G.windDim > 0.05 ? 'rgba(6,12,24,0.85)' : 'rgba(6,4,10,0.78)');
    vctx.fillStyle = vg; vctx.fillRect(0, 0, VW, VH);
    var warm = vctx.createRadialGradient(VW / 2, VH + 40, 20, VW / 2, VH + 40, 260);
    warm.addColorStop(0, G.windDim > 0.3 ? 'rgba(130,200,245,0.10)' : 'rgba(255,170,70,0.13)');
    warm.addColorStop(1, 'rgba(0,0,0,0)');
    vctx.fillStyle = warm; vctx.fillRect(0, 0, VW, VH);
  }

  // ---- 地図 ----------------------------------------------------------
  function drawMap(x0, y0, maxW, maxH, big) {
    var L = G.L, s = G.s, key = R.visKey(L, s);
    var cs = Math.floor(Math.min(maxW / L.w, maxH / L.h, big ? 40 : 18));
    var mw = cs * L.w, mh = cs * L.h, ox = x0 + (maxW - mw), oy = y0;
    if (big) { ox = x0 + (maxW - mw) / 2; oy = y0 + (maxH - mh) / 2; }
    panel(ox - 10, oy - 10, mw + 20, mh + 20, big ? 0.92 : 0.62);
    var x, y, i, vis = {};
    if (G.visNow) for (i = 0; i < G.visNow.length; i++) vis[G.visNow[i]] = 1;
    for (y = 0; y < L.h; y++) for (x = 0; x < L.w; x++) {
      i = y * L.w + x;
      var px = ox + x * cs, py = oy + y * cs;
      if (G.explored[i]) {
        if (L.wind && L.wind[i]) ctx.fillStyle = vis[i] ? '#6690a8' : '#3d5868';
        else ctx.fillStyle = vis[i] ? '#b9a27c' : '#7c6c58';
        ctx.fillRect(px, py, cs - 1, cs - 1);
        var pm = L.ped[i];
        if (pm >= 0) {
          var lit = R.isPedSettled(L, s, x, y);
          ctx.fillStyle = lit ? '#5c4a30' : '#fff0c0';
          ctx.beginPath(); ctx.arc(px + cs / 2, py + cs / 2, cs * 0.42, 0, 7); ctx.fill();
          T.drawMark(ctx, pm, px + cs / 2 - 0.5, py + cs / 2 - 0.5, cs * 0.22, lit ? '#b9a27c' : '#7c2414', Math.max(1.5, cs * 0.1));
        }
        if (L.msw && L.msw[i]) {
          var cx = px + cs / 2, cy = py + cs / 2, r = cs * 0.28;
          ctx.fillStyle = s.sw ? '#635339' : '#f2c24e';
          ctx.beginPath();
          ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r, cy); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r, cy);
          ctx.closePath(); ctx.fill();
        }
        if (L.gem && !s.gem && L.gem.x === x && L.gem.y === y) {
          ctx.fillStyle = '#4fe0b0'; ctx.beginPath(); ctx.arc(px + cs / 2, py + cs / 2, cs * 0.22, 0, 7); ctx.fill();
        }
      } else {
        var near = false;
        for (var d = 0; d < 4; d++) {
          var nx = x + R.DX[d], ny = y + R.DY[d];
          if (nx >= 0 && ny >= 0 && nx < L.w && ny < L.h && G.explored[ny * L.w + nx]) near = true;
        }
        if (!near) continue;
        var dm = L.door[i], tl = L.tile[i];
        if (L.exit.x === x && L.exit.y === y) {
          ctx.fillStyle = '#e8c66a'; ctx.fillRect(px + 1, py + 1, cs - 3, cs - 3);
        } else if (dm >= 0) {
          ctx.fillStyle = '#a03a22'; ctx.fillRect(px + 1, py + 1, cs - 3, cs - 3);
          T.drawMark(ctx, dm, px + cs / 2 - 0.5, py + cs / 2 - 0.5, cs * 0.22, '#ead7a8', Math.max(1.5, cs * 0.1));
        } else if (tl === R.T_MIRROR || tl === R.T_MIRROR_OFF || tl === R.T_MIRROR_ON) {
          ctx.fillStyle = '#2c241e'; ctx.fillRect(px, py, cs - 1, cs - 1);
          var activeM = R.isMirrorTile(tl, key);
          ctx.fillStyle = activeM ? '#9fd0b0' : '#586250';
          ctx.beginPath(); ctx.arc(px + cs / 2, py + cs / 2, cs * 0.3, 0, 7); ctx.fill();
          if (tl !== R.T_MIRROR) {
            ctx.strokeStyle = activeM ? '#f2c24e' : '#353d30';
            ctx.lineWidth = Math.max(1.2, cs * 0.1);
            ctx.stroke();
          }
        } else if (tl === R.T_WALL) {
          ctx.fillStyle = '#2c241e'; ctx.fillRect(px, py, cs - 1, cs - 1);
        }
      }
    }
    if (!R.opaque(L, key, L.exit.x, L.exit.y)) {
      ctx.fillStyle = '#fff3c4'; ctx.fillRect(ox + L.exit.x * cs + 1, oy + L.exit.y * cs + 1, cs - 3, cs - 3);
    }
    for (i = 0; i < s.h.length; i++) {
      if (!G.hd[i].known) continue;
      var o = s.h[i], d2 = G.hd[i], hx = ox + (d2.x + 0.5) * cs, hy = oy + (d2.y + 0.5) * cs;
      var red = L.haniwa[i].type === 'r';
      ctx.fillStyle = o.st === R.SETTLED ? '#8d7a62' : red ? '#d2603a' : '#7fa2c4';
      ctx.beginPath(); ctx.arc(hx, hy, cs * 0.4, 0, 7); ctx.fill();
      ctx.strokeStyle = '#1a1310'; ctx.lineWidth = 1.5; ctx.stroke();
      T.drawMark(ctx, L.haniwa[i].mark, hx, hy, cs * 0.19, '#fff3d6', Math.max(1.5, cs * 0.09));
      if (red && o.st === R.AWAKE && !G.seen[i]) {
        var pu = (G.time * 1.6) % 1;
        ctx.strokeStyle = 'rgba(255,120,80,' + (1 - pu) + ')'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(hx, hy, cs * (0.45 + pu * 0.5), 0, 7); ctx.stroke();
      }
    }
    var ax = ox + G.view.x * cs, ay = oy + G.view.y * cs;
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(G.view.ang);
    ctx.fillStyle = '#fff6da'; ctx.strokeStyle = '#1a1310'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, -cs * 0.46); ctx.lineTo(cs * 0.36, cs * 0.36); ctx.lineTo(0, cs * 0.16); ctx.lineTo(-cs * 0.36, cs * 0.36); ctx.closePath();
    ctx.fill(); ctx.stroke(); ctx.restore();
    return { x: ox - 10, y: oy - 10, w: mw + 20, h: mh + 20 };
  }

  function floorTagText() {
    if (G.customMode) return I18N.t('customFloor');
    if (G.L && G.L.def && G.L.def.advanced) return I18N.t('exNum', { n: G.floor - CLASSIC_COUNT + 1 });
    return I18N.t('floorNum', { n: G.floor + 1 });
  }

  // ---- 聴覚視覚化波紋（T / L / R / B） --------------------------------
  function drawRipples() {
    if (!save.ripples || !G.ripples.length) return;
    G.ripples.forEach(function (rp) {
      var p = (G.time - rp.t0) / rp.dur;
      if (p < 0 || p > 1) return;
      var isRed = rp.type === 'r';
      var baseCol = isRed ? '255,126,74' : '128,196,245';
      var cx, cy, sa, ea;
      if (rp.side === 'L') {
        cx = 2; cy = H * (0.5 + rp.pos * 0.3); sa = -Math.PI * 0.48; ea = Math.PI * 0.48;
      } else if (rp.side === 'R') {
        cx = W - 2; cy = H * (0.5 + rp.pos * 0.3); sa = Math.PI * 0.52; ea = Math.PI * 1.48;
      } else if (rp.side === 'T') {
        cx = W * (0.5 + rp.pos * 0.28); cy = 2; sa = Math.PI * 0.04; ea = Math.PI * 0.96;
      } else {
        cx = W * (0.5 + rp.pos * 0.32); cy = H - 2; sa = Math.PI * 1.04; ea = Math.PI * 1.96;
      }
      var maxR = 72 + rp.near * 130;
      for (var w = 0; w < 3; w++) {
        var wp = p - w * 0.16;
        if (wp <= 0 || wp >= 1) continue;
        var rad = 14 + wp * maxR;
        var al = (1 - wp) * (0.28 + rp.near * 0.48) * (1 - w * 0.18);
        ctx.strokeStyle = 'rgba(' + baseCol + ',' + al.toFixed(3) + ')';
        ctx.lineWidth = Math.max(1.5, (3.6 - w * 0.8) * (1 - wp * 0.45));
        ctx.beginPath();
        ctx.arc(cx, cy, rad, sa, ea);
        ctx.stroke();
      }
    });
  }

  // ---- HUD -----------------------------------------------------------
  function drawHUD() {
    var L = G.L, s = G.s, i;
    var fname = I18N.floorName(L.def);
    var portrait = isPortraitDock();

    // 左上：階・歩数・Analyzer 状態アイコン（勾玉と非干渉）
    panel(18, 16, 352, 84, 0.64);
    if (G.ending) {
      textFit(I18N.t('endingTitle'), 36, 44, 24, 310, '#ead7a8', 'left', serif(), '700');
      textFit(I18N.t('endingSub'), 36, 78, 17, 310, '#cdbb96');
    } else {
      var ftag = floorTagText();
      text(ftag, 34, 42, 18, '#cdbb96');
      ctx.font = '600 18px ' + sans();
      var ftagW = ctx.measureText(ftag).width;
      var nameMaxW = Math.max(70, (L.gem ? 240 : 292) - ftagW);
      textFit(fname, 34 + ftagW + 12, 42, 22, nameMaxW, '#ead7a8', 'left', serif(), '700');

      var stepTxt = I18N.t('stepsLabel', { n: s.steps });
      text(stepTxt, 34, 78, 19, '#f4ead0');
      var parNow = s.gem && L.def.parGem ? L.def.parGem : L.def.par;
      if (parNow) {
        ctx.font = '600 19px ' + sans();
        var stepW = ctx.measureText(stepTxt).width;
        text(I18N.t('parLabel', { n: parNow }), 34 + stepW + 16, 78, 17, '#a8987a');
      }
      if (L.gem) {
        ctx.imageSmoothingEnabled = true;
        ctx.globalAlpha = s.gem ? 1 : 0.36;
        ctx.drawImage(T.gem().canvas, 290, 30, 58, 58);
        ctx.globalAlpha = 1;
      }
      if (G.an) {
        var dx = 354, dy = 28;
        if (!G.an.done) {
          var scanA = 0.45 + 0.4 * Math.sin(G.time * 6);
          ctx.fillStyle = 'rgba(150,198,240,' + scanA.toFixed(2) + ')';
          ctx.beginPath(); ctx.arc(dx, dy, 4.5, 0, 7); ctx.fill();
        } else if (G.an.failed) {
          ctx.fillStyle = '#f0b354';
          ctx.beginPath(); ctx.arc(dx, dy, 5, 0, 7); ctx.fill();
        } else {
          ctx.fillStyle = '#72d4a2';
          ctx.beginPath(); ctx.arc(dx, dy, 4.5, 0, 7); ctx.fill();
        }
      }

      var pillY = 106;
      if (G.dead) {
        var da = 0.78 + Math.sin(G.time * 5) * 0.18;
        ctx.fillStyle = 'rgba(128,32,18,' + da.toFixed(2) + ')'; rrect(18, pillY, 352, 38, 10); ctx.fill();
        ctx.strokeStyle = 'rgba(255,160,120,0.45)'; ctx.lineWidth = 1.5; rrect(18.5, pillY + 0.5, 351, 37, 10); ctx.stroke();
        textFit(I18N.t('deadBanner'), 194, pillY + 20, 16, 330, '#ffe2cc', 'center');
        hit(18, pillY, 352, 38, undo);
        pillY += 44;
      } else if (G.an && G.an.failed) {
        panel(18, pillY, 352, 34, 0.84, 9, 'rgba(232,179,74,0.55)');
        ctx.fillStyle = '#e8b34a';
        ctx.beginPath(); ctx.arc(36, pillY + 17, 8, 0, 7); ctx.fill();
        text('!', 36, pillY + 18, 12, '#1d1208', 'center', sans(), '800');
        textFit(I18N.t('capPaused'), 52, pillY + 18, 14, 306, '#ffe7b3', 'left');
        hit(18, pillY, 352, 34, function () { AU.play('ui'); sayKey('capExplain', null, 9); });
        pillY += 40;
      }
      if (L.wind && L.wind[s.py * L.w + s.px]) {
        panel(18, pillY, 220, 30, 0.78, 9, 'rgba(120,210,245,0.55)');
        textFit('≈ ' + I18N.t('windBadge'), 32, pillY + 16, 13.5, 194, '#b8ecff', 'left');
      }
    }

    // 上中央：向きコンパス（または再生バー）
    if (G.replay) {
      panel(W / 2 - 220, 14, 440, 44, 0.84, 22, 'rgba(232,198,106,0.58)');
      textFit(I18N.t('replayBanner', { cur: G.replay.idx, tot: G.replay.path.length }), W / 2, 37, 15.5, 412, '#ffe9a8', 'center');
      hit(W / 2 - 220, 14, 440, 44, function () { G.replay.paused = !G.replay.paused; AU.play('ui'); });
    } else {
      var a = ((G.view.ang / (Math.PI / 2)) % 4 + 4) % 4;
      var dirs = I18N.dirNames();
      panel(W / 2 - 110, 14, 220, 52, 0.58, 26);
      for (i = -2; i <= 2; i++) {
        var di = Math.round(a) + i, off = (di - a) * 62;
        if (Math.abs(off) > 96) continue;
        var al = 1 - Math.abs(off) / 110;
        text(dirs[((di % 4) + 4) % 4], W / 2 + off, 41, Math.abs(off) < 20 ? 27 : 19, 'rgba(244,234,208,' + al.toFixed(2) + ')', 'center', serif(), '700');
      }
      ctx.fillStyle = '#e8c66a'; ctx.beginPath(); ctx.moveTo(W / 2 - 7, 66); ctx.lineTo(W / 2 + 7, 66); ctx.lineTo(W / 2, 58); ctx.closePath(); ctx.fill();
    }

    // 右上：ユーティリティバー（言語・視覚波紋・音・ルール・メニュー）
    var utilX = W - 18, utilY = 14, uh = 34;
    function utilBtn(id, w, label, active, col, ariaLbl, fn) {
      utilX -= w;
      panel(utilX, utilY, w, uh, active ? 0.78 : 0.58, 9, active ? 'rgba(232,198,106,0.58)' : 'rgba(234,215,168,0.26)');
      textFit(label, utilX + w / 2, utilY + uh / 2 + 1, 14, w - 10, col || (active ? '#fff3d0' : '#cdbb96'), 'center');
      hit(utilX, utilY, w, uh, fn);
      ariaBtn(id, utilX, utilY, w, uh, ariaLbl, fn, active);
      utilX -= 6;
    }
    if (G.replay) {
      utilBtn('hud-exit-replay', 96, 'Esc', false, '#ffe49e', I18N.t('edClose'), stopReplay);
    } else {
      utilBtn('hud-pause', 40, '☰', false, '#ead7a8', I18N.t('tipPause'), function () { AU.play('ui'); G.mode = 'pause'; G.pauseSel = 0; });
      utilBtn('hud-rules', 40, '?', false, '#ead7a8', I18N.t('tipRules'), function () { AU.play('ui'); G.rulesReturn = 'play'; G.mode = 'rules'; });
      utilBtn('hud-mute', 40, AU.isMuted() ? '✕♪' : '♪', !AU.isMuted(), AU.isMuted() ? '#9b8970' : '#ead7a8', I18N.t(AU.isMuted() ? 'tipSoundOff' : 'tipSoundOn'), function () { AU.toggleMute(); AU.play('ui'); });
      utilBtn('hud-ripples', 46, '〰', save.ripples, save.ripples ? '#8ff0cc' : '#8f8068', I18N.t(save.ripples ? 'tipRipplesOn' : 'tipRipplesOff'), function () { toggleRipples(); });
      utilBtn('hud-lang', 66, I18N.t('langPill'), true, '#f4ead0', I18N.t('tipLang'), cycleLang);
      if (G.customMode) {
        utilBtn('hud-editor', 104, I18N.t('backToEditor'), false, '#ffe49e', I18N.t('backToEditor'), function () { AU.play('ui'); openEditor(); });
      }
    }

    // 右上：小地図
    if (!G.bigMap) {
      var mbox = drawMap(W - 18 - 250, 58, 250, 198, false);
      hit(mbox.x, mbox.y, mbox.w, mbox.h, function () { AU.play('ui'); G.bigMap = true; });
    }

    // 左下：ハニワ状態カード（多尊数自動縮尺・2行折り返しで D-pad 非干渉）
    if (s.h.length) {
      var cnt = s.h.length;
      var maxRowW = portrait ? (W - 36) : 920;
      var cols = cnt <= 6 ? cnt : Math.ceil(cnt / 2);
      var rows = cnt <= 6 ? 1 : 2;
      var bw = Math.min(126, Math.floor((maxRowW - (cols - 1) * 8) / cols));
      var bh = rows === 1 ? 136 : 94;
      var gapH = 8, bx0 = 18;
      var totalH = rows * bh + (rows - 1) * gapH;
      var byStart = H - 18 - totalH;
      for (i = 0; i < cnt; i++) {
        var o = s.h[i], hw = L.haniwa[i];
        var colIdx = i % cols, rowIdx = (i / cols) | 0;
        var x = bx0 + colIdx * (bw + 8), y = byStart + rowIdx * (bh + gapH);
        var red = hw.type === 'r', danger = red && o.st === R.AWAKE && !G.seen[i];
        panel(x, y, bw, bh, 0.64, 11);
        if (danger) {
          var pu = 0.45 + Math.sin(G.time * 7) * 0.3;
          ctx.strokeStyle = 'rgba(255,110,70,' + pu.toFixed(2) + ')'; ctx.lineWidth = 3;
          rrect(x + 1, y + 1, bw - 2, bh - 2, 11); ctx.stroke();
        }
        var unknown = !G.hd[i].known;
        ctx.globalAlpha = unknown ? 0.25 : 1;
        ctx.imageSmoothingEnabled = true;
        var spSize = rows === 1 ? Math.min(80, bw - 20) : 52;
        ctx.drawImage(T.sprite(hw.type, hw.mark, unknown ? (red ? 'sleep' : 'a') : poseOf(i)).canvas, x + (bw - spSize) / 2, y + 3, spSize, spSize);
        ctx.globalAlpha = 1;
        var label, col, open = false, showEye = false;
        if (unknown) { label = I18N.t('hwUnknown'); col = '#8f8068'; }
        else if (o.st === R.SETTLED) { label = I18N.t('hwSettled'); col = '#e8c66a'; }
        else if (red && o.st === R.ASLEEP) { label = I18N.t('hwAsleep'); col = '#b9a98a'; }
        else if (red) {
          showEye = true; open = G.seen[i];
          label = I18N.t(open ? 'hwRedWatch' : 'hwRedMove');
          col = open ? '#f4ead0' : '#ff8a66';
        } else {
          showEye = true; open = G.seen[i];
          label = I18N.t(open ? 'hwBlueWatch' : 'hwBlueMove');
          col = open ? '#bfe0ff' : '#b9a98a';
        }
        if (showEye) eyeIcon(x + bw / 2, y + (rows === 1 ? 92 : 62), open, col);
        textFit(label, x + bw / 2, y + bh - 16, rows === 1 ? 13 : 11.5, bw - 12, col, 'center');
      }
    }

    // 聴覚視覚化波紋 + 擬音フラッシュ
    drawRipples();
    var thudWord = I18N.t('thud');
    G.flashes.forEach(function (f) {
      var p = (G.time - f.t0) / 0.9, al = (1 - p) * (0.35 + f.near * 0.6), g;
      if (f.side === 'L' || f.side === 'R') {
        var lx = f.side === 'L' ? 0 : W - 150;
        g = ctx.createLinearGradient(f.side === 'L' ? 0 : W, 0, f.side === 'L' ? 150 : W - 150, 0);
        g.addColorStop(0, 'rgba(255,110,60,' + al.toFixed(2) + ')'); g.addColorStop(1, 'rgba(255,110,60,0)');
        ctx.fillStyle = g; ctx.fillRect(lx, 0, 150, H);
        outlined(thudWord, f.side === 'L' ? 70 : W - 70, H / 2 - p * 20, 32 + f.near * 15, 'rgba(255,220,190,' + (1 - p).toFixed(2) + ')', 'center', serif());
      } else if (f.side === 'B') {
        g = ctx.createLinearGradient(0, H, 0, H - 150);
        g.addColorStop(0, 'rgba(255,110,60,' + al.toFixed(2) + ')'); g.addColorStop(1, 'rgba(255,110,60,0)');
        ctx.fillStyle = g; ctx.fillRect(0, H - 150, W, 150);
        outlined(thudWord, W / 2, H - 64 - p * 16, 32 + f.near * 15, 'rgba(255,220,190,' + (1 - p).toFixed(2) + ')', 'center', serif());
      }
    });

    // 下中央：字幕（最大3行対応・D-pad 非干渉 Y=434）
    if (G.caption && G.mode !== 'caught' && G.mode !== 'clear') {
      var ct = G.time - G.caption.t0;
      if (ct > G.caption.dur) G.caption = null;
      else {
        var cstr = resolveCap(G.caption);
        var ca = Math.min(1, ct / 0.3) * Math.min(1, (G.caption.dur - ct) / 0.6);
        ctx.globalAlpha = ca;
        var lines = wrapLines(cstr, 740, 20, sans(), '600').slice(0, 3);
        var maxLineW = 0;
        ctx.font = '600 20px ' + sans();
        lines.forEach(function (ln) { maxLineW = Math.max(maxLineW, ctx.measureText(ln).width); });
        var cw = Math.min(800, maxLineW + 50);
        var ch = lines.length === 1 ? 44 : (lines.length === 2 ? 64 : 84);
        var cy = 442 - ch / 2;
        panel(W / 2 - cw / 2, cy, cw, ch, 0.82, 20);
        lines.forEach(function (ln, li) {
          var ly = lines.length === 1 ? cy + ch / 2 + 1 : cy + 18 + li * 23;
          textFit(ln, W / 2, ly, lines.length === 1 ? 20 : 18.5, cw - 28, '#f7efd8', 'center');
        });
        ctx.globalAlpha = 1;
      }
    }

    // 右下：横画面/デスクトップのみキャンバス内操作板を描画（縦長モバイルは下部 #touch-dock に一本化）
    if (!portrait && !G.replay) {
      var dx0 = 1054, dy0 = 516, bw2 = 66, bh2 = 56, gap2 = 6;
      panel(958, 504, 304, 200, 0.56, 16);

      function drawPadBtn(bx, by, bw3, bh3, sym, sub, actKey, optsBtn) {
        optsBtn = optsBtn || {};
        var pressed = G.time - (G.btnPress[actKey] || -9) < 0.16;
        var bg = pressed ? 'rgba(232,198,106,0.38)' : optsBtn.highlight ? 'rgba(190,62,36,0.42)' : optsBtn.center ? 'rgba(232,198,106,0.16)' : 'rgba(234,215,168,0.10)';
        var br = pressed || optsBtn.center ? '#e8c66a' : optsBtn.highlight ? '#ff9670' : 'rgba(234,215,168,0.28)';
        ctx.fillStyle = bg; rrect(bx, by, bw3, bh3, 11); ctx.fill();
        ctx.strokeStyle = br; ctx.lineWidth = optsBtn.center ? 2 : 1.5; rrect(bx + 0.5, by + 0.5, bw3 - 1, bh3 - 1, 11); ctx.stroke();
        text(sym, bx + bw3 / 2, by + bh3 * 0.38, 19, optsBtn.center ? '#ffe9a8' : '#f4ead0', 'center');
        textFit(sub, bx + bw3 / 2, by + bh3 * 0.74, 11.5, bw3 - 8, optsBtn.center ? '#ead7a8' : '#b9a98a', 'center');
        hit(bx, by, bw3, bh3, optsBtn.fn);
      }

      drawPadBtn(dx0 + bw2 + gap2, dy0, bw2, bh2, '▲', 'W · ' + I18N.t('actFwd'), 'F', {
        fn: function () { if (G.queue.length < 2) G.queue.push('F'); }
      });
      drawPadBtn(dx0, dy0 + bh2 + gap2, bw2, bh2, '↶', 'A · ' + I18N.t('actTurnL'), 'L', {
        fn: function () { if (G.queue.length < 2) G.queue.push('L'); }
      });
      drawPadBtn(dx0 + bw2 + gap2, dy0 + bh2 + gap2, bw2, bh2, '◉', 'Space · ' + I18N.t('actWait'), 'W', {
        center: true,
        fn: function () { if (G.queue.length < 2) G.queue.push('W'); }
      });
      drawPadBtn(dx0 + (bw2 + gap2) * 2, dy0 + bh2 + gap2, bw2, bh2, '↷', 'D · ' + I18N.t('actTurnR'), 'R', {
        fn: function () { if (G.queue.length < 2) G.queue.push('R'); }
      });
      drawPadBtn(dx0 + bw2 + gap2, dy0 + (bh2 + gap2) * 2, bw2, bh2, '▼', 'S · ' + I18N.t('actBack'), 'B', {
        fn: function () { if (G.queue.length < 2) G.queue.push('B'); }
      });

      drawPadBtn(970, 516, 74, 56, '↺', 'Z · ' + I18N.t('actUndo'), 'undo', {
        highlight: G.dead,
        fn: undo
      });
      drawPadBtn(970, 578, 74, 56, '⟳', 'R · ' + I18N.t('actRestart'), 'restart', {
        fn: restart
      });
      drawPadBtn(970, 640, 74, 54, '⊞', 'M', 'map', {
        fn: function () { AU.play('ui'); G.bigMap = !G.bigMap; }
      });

      textFit(I18N.t('keyGuide'), 680, H - 18, 13.5, 490, 'rgba(205,187,150,0.82)', 'center');
    }

    // 階の名前バナー
    var bt = G.time - G.banner;
    if (bt < 2.6 && !G.ending && G.mode === 'play' && !G.replay) {
      var ba = Math.min(1, bt / 0.4) * Math.min(1, (2.6 - bt) / 0.7);
      ctx.globalAlpha = ba;
      outlined(floorTagText(), W / 2, 196, 26, '#cdbb96', 'center', serif());
      outlined(fname, W / 2, 252, 54, '#f4ead0', 'center', serif(), 900);
      ctx.globalAlpha = 1;
    }

    // 拡大地図
    if (G.bigMap) {
      hits = [];
      ctx.fillStyle = 'rgba(8,6,8,0.68)'; ctx.fillRect(0, 0, W, H);
      drawMap(240, 96, 800, 510, true);
      textFit(I18N.t('bigMapHint'), W / 2, 656, 19, 900, '#cdbb96', 'center');
      var closeBig = function () { AU.play('ui'); G.bigMap = false; };
      hit(0, 0, W, H, closeBig);
      ariaEntries = [{ id: 'bigmap-close', x: 0, y: 0, w: W, h: H, label: I18N.t('bigMapHint'), fn: closeBig }];
    }
  }

  // ---- つかまった / クリア / ポーズ / 挑戦 / 図鑑 --------------------
  function drawCaught() {
    var t = G.time - G.caughtT, L = G.L;
    ctx.fillStyle = 'rgba(40,8,4,' + Math.min(0.58, t * 2) + ')'; ctx.fillRect(0, 0, W, H);
    var hw = L.haniwa[G.caughtBy], sc = 300 + ease(Math.min(1, t / 0.3)) * 260;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(T.sprite(hw.type, hw.mark, 'near').canvas, W / 2 - sc / 2, H / 2 - sc * 0.52 + Math.sin(t * 5) * 6, sc, sc);
    if (t > 0.3) {
      outlined(I18N.t('caughtTitle'), W / 2, 96, 64, '#ffd9a8', 'center', serif(), 900);
      panel(W / 2 - 320, H - 142, 640, 108, 0.88);
      textFit(I18N.t('caughtDesc'), W / 2, H - 112, 19, 600, '#f4ead0', 'center');
      panel(W / 2 - 260, H - 86, 240, 38, 0.72, 9, 'rgba(232,198,106,0.6)');
      textFit('Z · ' + I18N.t('actUndo'), W / 2 - 140, H - 66, 17, 220, '#ffe9a8', 'center');
      hit(W / 2 - 260, H - 86, 240, 38, undo);
      ariaBtn('caught-undo', W / 2 - 260, H - 86, 240, 38, I18N.t('actUndo'), undo);

      panel(W / 2 + 20, H - 86, 240, 38, 0.72, 9);
      textFit('R · ' + I18N.t('actRestart'), W / 2 + 140, H - 66, 17, 220, '#ead7a8', 'center');
      hit(W / 2 + 20, H - 86, 240, 38, restart);
      ariaBtn('caught-restart', W / 2 + 20, H - 86, 240, 38, I18N.t('actRestart'), restart);
    }
  }

  function drawClear() {
    var t = G.time - G.clearT, info = G.clearInfo, L = G.L;
    ctx.fillStyle = 'rgba(255,236,190,' + Math.max(0, 0.5 - t) + ')'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(10,7,8,' + Math.min(0.62, t) + ')'; ctx.fillRect(0, 0, W, H);
    var a = Math.min(1, t / 0.4);
    ctx.globalAlpha = a;
    panel(W / 2 - 330, 134, 660, 444, 0.92, 18);
    textFit(floorTagText() + '　' + I18N.floorName(L.def), W / 2, 180, 21, 600, '#cdbb96', 'center');
    textFit(I18N.t('clearHeadline'), W / 2, 234, 42, 600, '#f4ead0', 'center', serif(), '700');
    drawStars(W / 2 - 55, 302, info.stars, 50);
    var stepLine = I18N.t('stepsLabel', { n: info.steps }) +
      (info.par ? '  /  ' + I18N.t('parLabel', { n: info.par }) + (info.gem && info.hasGem ? I18N.t('clearWithGem') : '') : '') +
      (info.newBest ? '  ·  ' + I18N.t('clearNewBest') : '');
    textFit(stepLine, W / 2, 368, 20, 600, '#f4ead0', 'center');
    if (info.hasGem) {
      ctx.globalAlpha = a * (info.gem ? 1 : 0.3);
      ctx.drawImage(T.gem().canvas, W / 2 - 155, 386, 60, 60);
      ctx.globalAlpha = a;
      textFit(I18N.t(info.gem ? 'clearGemOk' : 'clearGemNo'), W / 2 - 84, 418, 19, 320, info.gem ? '#8ff0cc' : '#8f8068');
    }
    var footKey = G.customMode ? 'clearCustom' : (!G.L.def.advanced && G.floor === CLASSIC_COUNT - 1 ? 'clearLast' : (G.floor + 1 < PARSED.length ? 'clearNext' : 'clearExDone'));
    var goNext = function () { if (G.time - G.clearT > 0.6) nextFloor(); };
    panel(W / 2 - 280, 466, 260, 44, 0.78, 10, 'rgba(232,198,106,0.72)');
    textFit(I18N.t(footKey).split('　')[0].split('  ')[0], W / 2 - 150, 489, 16, 240, '#ffe9a8', 'center');
    hit(W / 2 - 280, 466, 260, 44, goNext);
    ariaBtn('clear-next', W / 2 - 280, 466, 260, 44, I18N.t(footKey), goNext);

    panel(W / 2 + 20, 466, 260, 44, 0.72, 10);
    textFit(I18N.t('clearReplay'), W / 2 + 150, 489, 16, 240, '#8ff0cc', 'center');
    var goRep = function () { if (info.runPath) { AU.play('ui'); startReplay(info.def, info.runPath, 'clear'); } };
    hit(W / 2 + 20, 466, 260, 44, goRep);
    ariaBtn('clear-replay', W / 2 + 20, 466, 260, 44, I18N.t('clearReplay'), goRep);

    textFit(I18N.t(footKey), W / 2, 544, 17, 610, '#cdbb96', 'center');
    ctx.globalAlpha = 1;
  }

  function drawPause() {
    ctx.fillStyle = 'rgba(8,6,8,0.72)'; ctx.fillRect(0, 0, W, H);
    var items = pauseItems();
    var ph = 112 + items.length * 52, py = (H - ph) / 2;
    panel(W / 2 - 240, py, 480, ph, 0.92, 18);
    textFit(I18N.t('pauseTitle'), W / 2, py + 44, 28, 420, '#ead7a8', 'center', serif(), '700');
    items.forEach(function (it, i) {
      var y = py + 102 + i * 52, on = i === G.pauseSel;
      if (on) { ctx.fillStyle = 'rgba(232,198,106,0.18)'; rrect(W / 2 - 205, y - 22, 410, 44, 10); ctx.fill(); }
      textFit(it.label, W / 2, y, 21, 390, on ? '#fff3d0' : '#b9a98a', 'center');
      var fn = function () { G.pauseSel = i; pauseGo(it.k); };
      hit(W / 2 - 205, y - 22, 410, 44, fn);
      ariaBtn('pause-' + it.k, W / 2 - 205, y - 22, 410, 44, it.label, fn);
    });
  }

  function drawChallenge() {
    var ch = G.challenge;
    if (!ch) return;
    vctx.fillStyle = '#0b0809'; vctx.fillRect(0, 0, VW, VH);
    ctx.fillStyle = 'rgba(10,7,8,0.92)'; ctx.fillRect(0, 0, W, H);
    panel(W / 2 - 330, 140, 660, 440, 0.94, 18, 'rgba(232,198,106,0.55)');
    textFit(I18N.t('challengeTitle'), W / 2, 190, 32, 600, '#f4e3b4', 'center', serif(), '700');
    textFit(I18N.t('challengeSub'), W / 2, 228, 17, 600, '#a8987a', 'center');
    textFit(ch.def.name || I18N.t('customFloor'), W / 2, 294, 34, 580, '#ffe9a8', 'center', serif(), '700');
    var infoLine = I18N.t('challengeSize', { w: ch.def.map[0].length, h: ch.def.map.length }) + '   ·   ' +
      (ch.par ? I18N.t('challengeAuthorPar', { n: ch.par }) : I18N.t('challengeNoPar'));
    textFit(infoLine, W / 2, 352, 20, 600, '#8ff0cc', 'center');

    var startFn = function () { AU.play('ui'); var d = ch.def; G.challenge = null; startCustomFloor(d); };
    var editFn = function () { AU.play('ui'); var d = ch.def; G.challenge = null; EDITOR.loadDef(d); G.customMode = true; G.L = R.parse(d); openEditor(); };
    var backFn = function () { AU.play('ui'); G.challenge = null; G.mode = 'title'; G.menu = 0; };

    panel(W / 2 - 210, 414, 420, 48, 0.85, 12, '#e8c66a');
    textFit(I18N.t('challengeStart'), W / 2, 439, 21, 390, '#fff4d2', 'center');
    hit(W / 2 - 210, 414, 420, 48, startFn);
    ariaBtn('ch-start', W / 2 - 210, 414, 420, 48, I18N.t('challengeStart'), startFn);

    panel(W / 2 - 210, 476, 202, 42, 0.72, 10);
    textFit(I18N.t('challengeEdit'), W / 2 - 109, 498, 16, 186, '#cdbb96', 'center');
    hit(W / 2 - 210, 476, 202, 42, editFn);
    ariaBtn('ch-edit', W / 2 - 210, 476, 202, 42, I18N.t('challengeEdit'), editFn);

    panel(W / 2 + 8, 476, 202, 42, 0.72, 10);
    textFit(I18N.t('challengeBack'), W / 2 + 109, 498, 16, 186, '#cdbb96', 'center');
    hit(W / 2 + 8, 476, 202, 42, backFn);
    ariaBtn('ch-back', W / 2 + 8, 476, 202, 42, I18N.t('challengeBack'), backFn);
  }

  var mirrorIconCanvas = null;
  function getMirrorIconCanvas() {
    if (mirrorIconCanvas) return mirrorIconCanvas;
    var mc = document.createElement('canvas'); mc.width = T.TS; mc.height = T.TS;
    var mg = mc.getContext('2d'), im = mg.createImageData(T.TS, T.TS);
    new Uint32Array(im.data.buffer).set(T.mirror);
    mg.putImageData(im, 0, 0);
    mirrorIconCanvas = mc;
    return mc;
  }

  var windIconCanvas = null;
  function getWindIconCanvas() {
    if (windIconCanvas) return windIconCanvas;
    var mc = document.createElement('canvas'); mc.width = T.TS; mc.height = T.TS;
    var mg = mc.getContext('2d'), im = mg.createImageData(T.TS, T.TS);
    new Uint32Array(im.data.buffer).set(T.floorWind);
    mg.putImageData(im, 0, 0);
    mg.drawImage(T.wind().canvas, 0, 0);
    windIconCanvas = mc;
    return mc;
  }

  function drawRulesModal() {
    ctx.fillStyle = 'rgba(8,6,8,0.80)'; ctx.fillRect(0, 0, W, H);
    panel(110, 34, 1060, 652, 0.95, 18);
    textFit(I18N.t('rulesTitle'), W / 2, 74, 28, 700, '#f4e3b4', 'center', serif(), '700');
    drawLangPills(146, 56);
    var closeRules = function () { AU.play('ui'); G.mode = G.rulesReturn; };
    panel(1002, 54, 140, 34, 0.72, 10, 'rgba(232,198,106,0.5)');
    textFit(I18N.t('rulesClose'), 1072, 72, 14, 128, '#e8c66a', 'center');
    hit(1002, 54, 140, 34, closeRules);
    ariaBtn('rules-close', 1002, 54, 140, 34, I18N.t('rulesClose'), closeRules);

    var cards = [
      { title: 'ruleRedTitle', desc: 'ruleRedDesc', tex: T.sprite('r', 0, 'a').canvas },
      { title: 'ruleBlueTitle', desc: 'ruleBlueDesc', tex: T.sprite('b', 1, 'a').canvas },
      { title: 'ruleMirrorTitle', desc: 'ruleMirrorDesc', tex: getMirrorIconCanvas() },
      { title: 'rulePedTitle', desc: 'rulePedDesc', tex: T.ped(0, false).canvas },
      { title: 'rulePivotTitle', desc: 'rulePivotDesc', tex: T.pivotSwitch(false).canvas },
      { title: 'ruleWindTitle', desc: 'ruleWindDesc', tex: getWindIconCanvas() }
    ];

    cards.forEach(function (c, idx) {
      var y = 108 + idx * 86;
      panel(142, y, 996, 78, 0.62, 11);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(c.tex, 156, y + 8, 62, 62);
      textFit(I18N.t(c.title), 234, y + 22, 17.5, 880, '#f4e3b4', 'left', serif(), '700');
      var lines = wrapLines(I18N.t(c.desc), 880, 14.5, sans(), '500').slice(0, 2);
      lines.forEach(function (ln, li) {
        textFit(ln, 234, y + 44 + li * 18, 14.5, 880, '#d8c9a8', 'left', sans(), '500');
      });
    });

    textFit(I18N.t('rulesRippleNote'), W / 2, 650, 15, 980, '#8ff0cc', 'center');
    hit(0, 0, 110, H, closeRules);
    hit(1170, 0, 110, H, closeRules);
    hit(110, 0, 1060, 34, closeRules);
    hit(110, 686, 1060, 34, closeRules);
  }

  // ---- タイトル -------------------------------------------------------
  function drawTitle() {
    var L = PARSED[0], st = G.titleStep, t = G.time - G.titleT;
    var hy = [1, 2, 3, 3][st], scene, sp = [];
    sp.push({
      x: 3.5, y: hy + 0.5 + (st === 3 ? -0.15 : 0),
      data: T.sprite('r', 0, st === 3 ? 'near' : (st % 2 ? 'b' : 'a')).data, scale: 0.84, z: 0.02,
      sway: t < 0.9 ? Math.sin(t * 40) * 0.03 * Math.max(0, 1 - (t - 0.35) / 0.55) : 0
    });
    scene = {
      floor: T.floor, ceil: T.ceil, sprites: sp, light: 1.25 + Math.sin(G.time * 7.3) * 0.03,
      wallAt: function (cx, cy) {
        if (cx < 0 || cy < 0 || cx >= L.w || cy >= L.h) return T.walls[0];
        return L.tile[cy * L.w + cx] === R.T_WALL ? T.walls[hash(cx, cy)] : null;
      }
    };
    REN.draw({ x: 3.5, y: 4.62, ang: Math.sin(G.time * 0.4) * 0.03 }, scene);
    vctx.imageSmoothingEnabled = false;
    vctx.drawImage(REN.canvas, -6, -4, VW + 12, VH + 8);
    var vg = vctx.createRadialGradient(VW / 2, VH / 2, 100, VW / 2, VH / 2, 380);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(6,4,10,0.85)');
    vctx.fillStyle = vg; vctx.fillRect(0, 0, VW, VH);
    if (t < 0.34) {
      ctx.fillStyle = 'rgba(4,3,6,' + (1 - Math.abs(t - 0.12) / 0.22).toFixed(2) + ')';
      ctx.fillRect(0, 0, W, H);
    }
    var g = ctx.createLinearGradient(0, 0, 0, 250);
    g.addColorStop(0, 'rgba(8,5,8,0.86)'); g.addColorStop(1, 'rgba(8,5,8,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 250);

    drawLangPills(W - 230, 22);

    outlined(I18N.t('titleMain'), W / 2, 106, 86, '#f4e3b4', 'center', serif(), 960);
    outlined(I18N.t('titleSub'), W / 2, 182, 25, '#e0c9a0', 'center', serif(), 900);

    TITLE_ITEMS = titleItems();
    if (G.menu >= TITLE_ITEMS.length) G.menu = 0;
    var rowH = 48, boxH = TITLE_ITEMS.length * rowH + 24;
    var y0 = H - 64 - TITLE_ITEMS.length * rowH;
    panel(W / 2 - 245, y0 - 20, 490, boxH, 0.74, 16);
    TITLE_ITEMS.forEach(function (it, i) {
      var y = y0 + 16 + i * rowH, on = i === G.menu;
      if (on) { ctx.fillStyle = 'rgba(232,198,106,0.22)'; rrect(W / 2 - 225, y - 21, 450, 42, 10); ctx.fill(); }
      textFit(it.label, W / 2, y, 22, 430, on ? '#fff3d0' : '#b9a98a', 'center');
      var fn = function () { G.menu = i; titleGo(it.k, it); };
      hit(W / 2 - 225, y - 21, 450, 42, fn);
      ariaBtn('title-' + it.k, W / 2 - 225, y - 21, 450, 42, it.label, fn);
    });
    textFit(I18N.t('titleFoot'), W / 2, H - 26, 15.5, 980, 'rgba(205,187,150,0.85)', 'center');
  }

  // ---- 階えらび（主線 B1F-B9F + 結末 + EX-1..5 挑戦塔） ----------------
  function totals() {
    var st = 0, gm = 0, gmAll = 0;
    PARSED.forEach(function (L) {
      var b = save.best[L.def.id];
      if (b) st += save.stars[L.def.id] || starsFor(b, L.def.par);
      if (L.gem) { gmAll++; if (save.gems[L.def.id]) gm++; }
    });
    return { stars: st, gems: gm, gemsAll: gmAll };
  }

  function drawSelect() {
    vctx.fillStyle = '#0b0809'; vctx.fillRect(0, 0, VW, VH);
    ctx.fillStyle = '#120d0c'; ctx.fillRect(0, 0, W, H);
    var g = ctx.createRadialGradient(W / 2, 200, 60, W / 2, 300, 800);
    g.addColorStop(0, 'rgba(178,58,30,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    var backFn = function () { AU.play('ui'); G.mode = 'title'; G.menu = 0; };
    panel(24, 22, 148, 38, 0.72, 10);
    textFit(I18N.t('selectBack'), 98, 42, 16, 130, '#ead7a8', 'center');
    hit(24, 22, 148, 38, backFn);
    ariaBtn('sel-back', 24, 22, 148, 38, I18N.t('selectBack'), backFn);

    var shopFn = function () { AU.play('ui'); openEditor(); };
    panel(W - 210, 22, 186, 38, 0.78, 10, 'rgba(232,198,106,0.6)');
    textFit(I18N.t('selectWorkshop'), W - 117, 42, 16, 170, '#ffe9a8', 'center');
    hit(W - 210, 22, 186, 38, shopFn);
    ariaBtn('sel-workshop', W - 210, 22, 186, 38, I18N.t('selectWorkshop'), shopFn);

    textFit(I18N.t('selectTitle'), W / 2, 46, 36, 600, '#f4e3b4', 'center', serif(), '700');
    var tt = totals();
    textFit(I18N.t('selectSubtitle', { stars: tt.stars, starsAll: PARSED.length * 3, gems: tt.gems, gemsAll: tt.gemsAll }), W / 2, 88, 19, 700, '#cdbb96', 'center');

    var cols = 5, cw = 236, ch = 136, x0 = (W - cols * cw) / 2 + 6;
    textFit(I18N.t('selectMainSec'), x0, 122, 14.5, 420, '#a8987a', 'left');
    textFit(I18N.t('selectExSec'), x0, 444, 14.5, 420, '#e8c66a', 'left');

    function drawCard(L, i, slotIdx, yBase, adv) {
      var x = x0 + (slotIdx % cols) * cw, y = yBase + ((slotIdx / cols) | 0) * (ch + 12);
      var open = isFloorUnlocked(i), on = i === G.sel;
      panel(x, y, cw - 12, ch, on ? 0.94 : 0.62, 12, adv ? 'rgba(232,198,106,0.44)' : undefined);
      if (on) { ctx.strokeStyle = '#e8c66a'; ctx.lineWidth = 3; rrect(x + 1, y + 1, cw - 14, ch - 2, 12); ctx.stroke(); }
      ctx.globalAlpha = open ? 1 : 0.35;

      var tag = adv ? I18N.t('exNum', { n: i - CLASSIC_COUNT + 1 }) : I18N.t('floorNum', { n: i + 1 });
      text(tag, x + 14, y + 24, 15, adv ? '#e8c66a' : '#cdbb96');
      if (adv) {
        ctx.fillStyle = 'rgba(232,198,106,0.16)'; rrect(x + cw - 102, y + 12, 78, 20, 7); ctx.fill();
        textFit(I18N.t('selectExTag'), x + cw - 63, y + 22, 11.5, 70, '#f2c24e', 'center');
      }
      var nm = open ? I18N.floorName(L.def) : '？？？';
      textFit(nm, x + 14, y + 54, 19.5, cw - 34, '#f4ead0', 'left', serif(), '700');

      var b = save.best[L.def.id];
      if (b) {
        drawStars(x + 28, y + 88, save.stars[L.def.id] || starsFor(b, L.def.par), 22);
        var pg = L.def.parGem !== L.def.par ? I18N.t('selectBestGem', { pg: L.def.parGem }) : '';
        textFit(I18N.t('selectBest', { b: b, p: L.def.par, pg: pg }), x + 14, y + 118, 12.5, cw - 28, '#cdbb96');
      } else {
        text(open ? I18N.t('selectNotYet') : '', x + 14, y + 92, 15, '#8f8068');
      }
      if (L.gem) {
        ctx.globalAlpha = (open ? 1 : 0.35) * (save.gems[L.def.id] ? 1 : 0.25);
        ctx.drawImage(T.gem().canvas, x + cw - 68, y + 58, 46, 46);
      }
      ctx.globalAlpha = 1;
      var fn = function () { G.sel = i; if (open) { AU.play('ui'); startFloor(i); } };
      hit(x, y, cw - 12, ch, fn);
      if (open) ariaBtn('sel-floor-' + L.def.id, x, y, cw - 12, ch, tag + ' ' + nm, fn);
    }

    for (var i = 0; i < CLASSIC_COUNT; i++) drawCard(PARSED[i], i, i, 138, false);

    // 主線第10枠（結末の朝）
    var endOpen = save.cleared >= CLASSIC_COUNT || save.finished;
    var ex = x0 + 4 * cw, ey = 138 + ch + 12;
    panel(ex, ey, cw - 12, ch, 0.56, 12, endOpen ? 'rgba(244,227,180,0.45)' : undefined);
    ctx.globalAlpha = endOpen ? 1 : 0.3;
    textFit(I18N.t('endingTitle'), ex + (cw - 12) / 2, ey + 56, 19, cw - 28, '#f4e3b4', 'center', serif(), '700');
    textFit(endOpen ? I18N.t('endingSub') : 'B9F', ex + (cw - 12) / 2, ey + 92, 13, cw - 28, '#cdbb96', 'center');
    ctx.globalAlpha = 1;
    if (endOpen) {
      var endFn = function () { AU.play('ui'); startFloor(0, true); };
      hit(ex, ey, cw - 12, ch, endFn);
      ariaBtn('sel-ending', ex, ey, cw - 12, ch, I18N.t('endingTitle'), endFn);
    }

    for (i = CLASSIC_COUNT; i < PARSED.length; i++) {
      drawCard(PARSED[i], i, i - CLASSIC_COUNT, 462, true);
    }

    textFit(I18N.t('selectFooter'), W / 2, H - 24, 16.5, 980, '#cdbb96', 'center');
    if (save.finished) textFit(I18N.t('selectAllDone'), W / 2, H - 50, 15, 980, '#a8987a', 'center');
  }

  function drawResult() {
    vctx.fillStyle = '#0b0809'; vctx.fillRect(0, 0, VW, VH);
    ctx.fillStyle = '#f6ecd2'; ctx.fillRect(0, 0, W, H);
    var g = ctx.createRadialGradient(W / 2, -100, 50, W / 2, 200, 900);
    g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(240,200,130,0.55)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    textFit(I18N.t('resultTitle'), W / 2, 130, 56, 1000, '#5a3a22', 'center', serif(), '700');
    textFit(I18N.t('resultSub'), W / 2, 206, 24, 1000, '#6b4a30', 'center', serif());
    var tt = totals(), n = PARSED.length;
    ctx.imageSmoothingEnabled = false;
    var names = [['r', 0, 'settled'], ['b', 1, 'settled'], ['r', 2, 'settled'], ['b', 0, 'settled'], ['r', 1, 'settled']];
    names.forEach(function (s, i) {
      ctx.drawImage(T.sprite(s[0], s[1], s[2]).canvas, W / 2 - 400 + i * 160, 250 + Math.sin(G.time * 1.2 + i) * 4, 160, 160);
    });
    text('★ ' + tt.stars + ' / ' + n * 3, W / 2 - 150, 470, 32, '#8a5a1e', 'center', serif(), '700');
    text(I18N.t('resultGemsCount', { g: tt.gems, all: tt.gemsAll }), W / 2 + 150, 470, 32, '#1f7a5e', 'center', serif(), '700');
    var msgKey = tt.gems >= tt.gemsAll && tt.stars >= n * 3 ? 'resultAll' : tt.gems >= tt.gemsAll ? 'resultGems' : 'resultMore';
    textFit(I18N.t(msgKey), W / 2, 540, 21, 980, '#6b4a30', 'center');
    textFit(I18N.t('resultBack'), W / 2, 628, 22, 900, '#8a5a1e', 'center');
    var fn = function () { AU.play('ui'); G.mode = 'select'; G.sel = 0; };
    hit(0, 0, W, H, fn);
    ariaBtn('result-back', W / 2 - 220, 600, 440, 56, I18N.t('resultBack'), fn);
  }

  // ---- 1フレーム（Critical #1 & High #2 対策済み） ---------------------
  function render() {
    var wantShow = (G.mode === 'play' && !G.bigMap && !G.replay) ? '1' : '0';
    if (touchDock && wantShow !== lastDockShow) {
      lastDockShow = wantShow;
      touchDock.dataset.show = wantShow;
      fit();
    }
    if (G.mode === 'editor') {
      syncAria([]);
      return;
    }

    hits = [];
    ariaEntries = [];
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var tw = Math.round(W * dpr), th = Math.round(H * dpr);
    if (hudCv.width !== tw || hudCv.height !== th) { hudCv.width = tw; hudCv.height = th; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    if (G.mode === 'title') { drawTitle(); syncAria(ariaEntries); return; }
    if (G.mode === 'select') { drawSelect(); syncAria(ariaEntries); return; }
    if (G.mode === 'result') { drawResult(); syncAria(ariaEntries); return; }
    if (G.mode === 'challenge') { drawChallenge(); syncAria(ariaEntries); return; }
    if (G.mode === 'rules') {
      if (G.rulesReturn === 'title') drawTitle();
      else if (G.rulesReturn === 'select') drawSelect();
      else { draw3D(); drawHUD(); }
      hits = []; ariaEntries = [];
      drawRulesModal();
      syncAria(ariaEntries);
      return;
    }

    draw3D();
    drawHUD();
    if (G.mode === 'caught') {
      hits = []; ariaEntries = [];
      drawCaught();
    } else if (G.mode === 'clear') {
      hits = []; ariaEntries = [];
      drawClear();
    } else if (G.mode === 'pause') {
      hits = []; ariaEntries = [];
      drawPause();
    } else if (G.mode === 'fadeout') {
      hits = []; ariaEntries = [];
      ctx.fillStyle = 'rgba(255,244,214,' + Math.min(1, (G.time - G.fade) / 1.8).toFixed(2) + ')'; ctx.fillRect(0, 0, W, H);
    }
    syncAria(ariaEntries);
  }

  var last = 0;
  function frame(ts) {
    requestAnimationFrame(frame);
    if (dbg.hold) return;
    var dt = Math.max(0, Math.min(0.05, last ? (ts - last) / 1000 : 0.016));
    last = ts;
    dbg._fc++;
    if (ts - dbg._ft >= 1000) {
      dbg.fps = dbg._fc;
      dbg._fc = 0;
      dbg._ft = ts;
    }
    try {
      if (G.mode !== 'pause' && G.mode !== 'rules' && G.mode !== 'editor' && G.mode !== 'challenge') {
        G.time += dt;
        update();
      }
      render();
    } catch (err) {
      if (window.console && console.error) console.error(err);
    }
  }

  function fit() {
    var availH = window.innerHeight;
    if (isPortraitDock() && G.mode === 'play' && !G.bigMap && !G.replay) {
      availH = Math.max(180, window.innerHeight - 210);
    }
    var s = Math.min(window.innerWidth / W, availH / H);
    stage.style.width = Math.floor(W * s) + 'px';
    stage.style.height = Math.floor(H * s) + 'px';
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var tw = Math.round(W * dpr), th = Math.round(H * dpr);
    if (hudCv.width !== tw || hudCv.height !== th) {
      hudCv.width = tw; hudCv.height = th;
    }
  }
  window.addEventListener('resize', fit);
  fit();

  // ダンジョン工房の初期化
  if (EDITOR) {
    EDITOR.init({
      modal: document.getElementById('editor-modal'),
      onCycleLang: cycleLang,
      onPlay: function (def) { startCustomFloor(def); },
      onReplay: function (def, path) { startReplay(def, path, 'editor'); },
      onClose: function () {
        if (G.mode === 'editor') {
          var ret = G.editorReturn || 'title';
          if ((ret === 'play' || ret === 'pause') && !G.L) ret = 'title';
          G.mode = ret;
          fit();
        }
      }
    });
  }

  // URL #code=... / ?code=... チャレンジ起動
  function checkIncomingChallenge() {
    if (!EDITOR) return;
    try {
      var hashStr = (window.location.hash || '').replace(/^#/, '');
      var hp = new URLSearchParams(hashStr);
      var qp = new URLSearchParams(window.location.search || '');
      var rawCode = hp.get('code') || qp.get('code');
      if (!rawCode) return;
      var sharedDef = EDITOR.decodeCode(rawCode);
      EDITOR.validateMapDef(sharedDef, R);
      var parNum = parseInt(hp.get('par') || qp.get('par') || '0', 10) || 0;
      if (parNum > 0) sharedDef.par = parNum;
      G.challenge = { def: sharedDef, code: rawCode, par: parNum };
      G.mode = 'challenge';
    } catch (e) { /* invalid code in URL safely ignored without touching draft */ }
  }
  window.addEventListener('hashchange', checkIncomingChallenge);
  checkIncomingChallenge();

  requestAnimationFrame(frame);

  // 検証・テスト用の入口
  window.__hb = {
    G: G, R: R, I18N: I18N, EDITOR: EDITOR, AU: AU,
    viewCv: viewCv, hudCv: hudCv, dpr: function () { return dpr; },
    fps: function () { return dbg.fps; },
    save: function () { return save; },
    setLang: setLang,
    toggleRipples: function () { return toggleRipples(false); },
    openEditor: openEditor,
    startCustomFloor: startCustomFloor,
    startReplay: startReplay,
    forceAnalyzerCap: function () {
      if (!G.an) return;
      G.an.done = true; G.an.failed = true; G.an.queue = [];
      G.dead = false;
    },
    step: function (n, dt) { for (var i = 0; i < (n || 1); i++) { G.time += dt || 1 / 60; update(); } render(); },
    act: function (seq) { for (var i = 0; i < seq.length; i++) { if (G.vt) { G.view.x = G.vt.tx; G.view.y = G.vt.ty; G.view.ang = G.vt.ta; G.vt = null; } act(seq[i]); } },
    goto: function (i, ending) { startFloor(i, ending); },
    undo: undo,
    reset: function () { localStorage.removeItem(SAVE_KEY); save = loadSave(); I18N.setLang(save.lang); syncDocMeta(); }
  };
})();
