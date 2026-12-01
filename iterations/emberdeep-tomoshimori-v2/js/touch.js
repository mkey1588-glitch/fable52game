// EMBERDEEP V3 — mobile virtual joystick, touch buttons & top-bar controller.
(function (root) {
  'use strict';
  const EMB = root.EMB = root.EMB || {};

  function init(cfg) {
    const S = cfg.S, A = cfg.A, I18N = cfg.I18N, pressed = cfg.pressed, touch = cfg.touch, cv = cfg.cv;
    function t(key, params) { return I18N.t(key, params); }

    const elTopLangBtns = Array.from(document.querySelectorAll('.lang-btn'));
    const elUtilMap = document.getElementById('util-map');
    const elUtilEquip = document.getElementById('util-equip');
    const elUtilPause = document.getElementById('util-pause');
    const elJoyZone = document.getElementById('joy-zone');
    const elJoyKnob = document.getElementById('joy-knob');
    const elBtnAtk = document.getElementById('btn-atk');
    const elBtnRoll = document.getElementById('btn-roll');
    const elBtnLantern = document.getElementById('btn-lantern');
    const elBtnFlask = document.getElementById('btn-flask');
    const elBtnSwap = document.getElementById('btn-swap');
    const elBtnInteract = document.getElementById('btn-interact');
    const elFlaskBadge = document.getElementById('flask-badge');
    const elRotateHint = document.getElementById('rotate-hint');

    function isTouchEnvironment() {
      if (S.touchPref === 'on') return true;
      if (S.touchPref === 'off') return false;
      const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
      const hasTouch = 'ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0;
      return S.touchDetected || coarse || (hasTouch && window.innerWidth <= 1180);
    }

    function resetTouch() {
      touch.mx = 0; touch.my = 0; touch.pid = null; touch.atkHold = false; touch.atkCd = 0;
      if (elJoyZone) elJoyZone.classList.remove('active');
      if (elJoyKnob) elJoyKnob.style.transform = 'translate(-50%, -50%)';
      document.querySelectorAll('.tbtn.pressed').forEach(b => b.classList.remove('pressed'));
    }

    let prevBodyMode = S.mode;
    function updateVisibility() {
      const active = isTouchEnvironment();
      if (prevBodyMode === 'play' && S.mode !== 'play') resetTouch();
      prevBodyMode = S.mode;
      const cl = document.body.classList;
      cl.toggle('touch-active', active);
      cl.toggle('mode-play', S.mode === 'play');
      cl.toggle('mode-title', S.mode === 'title');
      cl.toggle('mode-map', S.mode === 'map');
      cl.toggle('mode-menu', S.mode === 'menu');
      cl.toggle('mode-draft', S.mode === 'draft');
      cl.toggle('mode-daily-end', S.mode === 'daily_end');
      cl.toggle('mode-replay', S.mode === 'replay');
    }

    function syncI18n() {
      const lang = I18N.getLang();
      document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
      document.title = t('title.doc');
      elTopLangBtns.forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
      const setTxt = (id, key, params) => { const el = document.getElementById(id); if (el) el.textContent = t(key, params); };
      setTxt('util-map', 'touch.map');
      setTxt('util-equip', 'touch.equip');
      setTxt('util-pause', 'touch.pause');
      setTxt('lbl-atk', 'touch.atk');
      setTxt('lbl-roll', 'touch.roll');
      setTxt('lbl-lantern', 'touch.lantern');
      setTxt('lbl-flask', 'touch.flask');
      setTxt('lbl-swap', 'touch.swap');
      setTxt('lbl-interact', 'touch.interact');
      if (elRotateHint) elRotateHint.textContent = t('touch.rotate');
      // Semantic DOM actions
      const setAct = (act, key, params) => {
        const el = document.querySelector('[data-action="' + act + '"]');
        if (el) el.textContent = t(key, params);
      };
      setAct('new-game', 'title.new');
      setAct('continue', 'title.cont');
      setAct('daily-abyss', 'title.daily');
      setAct('custom-seed', 'seed.custom');
      setAct('watch-replay', 'replay.watch');
      setAct('share-seed', 'seed.share');
      setAct('back-title', 'menu.toTitle');
      setAct('seed-launch', 'seed.go');
      setAct('seed-cancel', 'seed.cancel');
      setAct('replay-exit', 'replay.exit');
      setTxt('seed-modal-label', 'seed.prompt');
      setTxt('replay-badge-txt', 'replay.badge');
      const spBtn = document.querySelector('[data-action="replay-speed"]');
      if (spBtn) spBtn.textContent = t('replay.speed', { v: S.replaySpeed || 1 });
    }

    function updateHudState(g) {
      if (!g) return;
      const p = g.p;
      if (elFlaskBadge) elFlaskBadge.textContent = String(p.flasks);
      if (elBtnLantern) {
        const flareReady = p.hasFlare && p.flare >= 100;
        elBtnLantern.classList.toggle('flare-ready', flareReady);
        elBtnLantern.classList.toggle('cooling', !flareReady && p.lanternCd > 0);
        const lbl = document.getElementById('lbl-lantern');
        if (lbl) lbl.textContent = t(flareReady ? 'touch.flare' : 'touch.lantern');
      }
      if (elBtnInteract) {
        if (g.prompt && S.mode === 'play') {
          elBtnInteract.classList.add('show');
          const lbl = document.getElementById('lbl-interact');
          if (lbl) lbl.textContent = t(g.prompt.key);
        } else {
          elBtnInteract.classList.remove('show');
        }
      }
      if (elBtnSwap) elBtnSwap.style.opacity = p.weapons.length > 1 ? '1' : '0.42';
    }

    elTopLangBtns.forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        A.init();
        I18N.setLang(btn.dataset.lang);
        A.ev({ t: 'ui', ok: true });
        if (cv) cv.focus();
      });
    });
    if (elUtilMap) elUtilMap.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); A.init(); pressed.map = true; });
    if (elUtilEquip) elUtilEquip.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); A.init(); pressed.equip = true; });
    if (elUtilPause) elUtilPause.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); A.init(); pressed.pause = true; });

    if (elJoyZone) {
      const updateJoy = (clientX, clientY) => {
        const r = elJoyZone.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const maxR = Math.min(r.width, r.height) * 0.34;
        let dx = clientX - cx, dy = clientY - cy;
        const d = Math.hypot(dx, dy);
        if (d > maxR) { dx = dx / d * maxR; dy = dy / d * maxR; }
        const norm = d < maxR * 0.14 ? 0 : Math.min(1, d / maxR);
        if (norm === 0) { touch.mx = 0; touch.my = 0; }
        else { const ang = Math.atan2(dy, dx); touch.mx = Math.cos(ang) * norm; touch.my = Math.sin(ang) * norm; }
        elJoyKnob.style.transform = 'translate(calc(-50% + ' + dx.toFixed(1) + 'px), calc(-50% + ' + dy.toFixed(1) + 'px))';
      };
      elJoyZone.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation(); A.init();
        S.touchDetected = true; updateVisibility();
        touch.pid = e.pointerId;
        elJoyZone.classList.add('active');
        try { elJoyZone.setPointerCapture(e.pointerId); } catch (err) { }
        updateJoy(e.clientX, e.clientY);
      });
      elJoyZone.addEventListener('pointermove', e => {
        if (e.pointerId !== touch.pid) return;
        e.preventDefault();
        updateJoy(e.clientX, e.clientY);
      });
      const endJoy = e => {
        if (e.pointerId !== touch.pid) return;
        touch.pid = null; touch.mx = 0; touch.my = 0;
        elJoyZone.classList.remove('active');
        elJoyKnob.style.transform = 'translate(-50%, -50%)';
      };
      elJoyZone.addEventListener('pointerup', endJoy);
      elJoyZone.addEventListener('pointercancel', endJoy);
    }

    function bindTouchBtn(el, onDown, onUp) {
      if (!el) return;
      el.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation(); A.init();
        S.touchDetected = true; updateVisibility();
        el.classList.add('pressed');
        if (onDown) onDown();
      });
      const up = () => {
        el.classList.remove('pressed');
        if (onUp) onUp();
      };
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
      el.addEventListener('pointerleave', up);
    }
    bindTouchBtn(elBtnAtk, () => { pressed.attack = true; touch.atkHold = true; touch.atkCd = 0.24; }, () => { touch.atkHold = false; });
    bindTouchBtn(elBtnRoll, () => { pressed.roll = true; });
    bindTouchBtn(elBtnLantern, () => { pressed.lantern = true; });
    bindTouchBtn(elBtnFlask, () => { pressed.flask = true; });
    bindTouchBtn(elBtnSwap, () => { pressed.swap = true; });
    bindTouchBtn(elBtnInteract, () => { pressed.interact = true; });

    return {
      isTouchEnvironment: isTouchEnvironment,
      resetTouch: resetTouch,
      updateVisibility: updateVisibility,
      syncI18n: syncI18n,
      updateHudState: updateHudState
    };
  }

  EMB.Touch = { init: init };
})(window);
