import { normalizeLang, t } from './i18n.js';
import {
  AdaptiveQualityController,
  createV2Storage,
  evaluateMedal,
  getDailyChallenge
} from './logic.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null) continue;
    if (k === 'className') node.className = v;
    else if (k === 'textContent') node.textContent = v;
    else node.setAttribute(k, String(v));
  }
  for (const child of children) {
    if (child !== null && child !== undefined) node.append(child);
  }
  return node;
}

function svgIcon(paths, viewBox = '0 0 24 24') {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', viewBox);
  svg.setAttribute('aria-hidden', 'true');
  for (const d of paths) {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', d);
    svg.append(p);
  }
  return svg;
}

const ICONS = {
  soundOn: ['M11 5 6 9H3v6h3l5 4z', 'M15.5 8.5a5 5 0 0 1 0 7', 'M18.5 5.5a9 9 0 0 1 0 13'],
  soundOff: ['M11 5 6 9H3v6h3l5 4z', 'M16 9l5 6M21 9l-5 6'],
  pause: ['M8 5h3v14H8zM13 5h3v14h-3z'],
  play: ['M7 5l12 7-12 7z'],
  daily: ['M4 8h16M7 4v4M17 4v4M5 6h14v14H5z', 'M12 11l1.4 2.8 3.1.4-2.2 2.2.5 3-2.8-1.5-2.8 1.5.5-3-2.2-2.2 3.1-.4z'],
  guide: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M9.5 9.2a2.6 2.6 0 0 1 5 .8c0 1.8-2.5 2.2-2.5 3.8', 'M12 17h.01'],
  dpad: ['M12 3v5M12 16v5M3 12h5M16 12h5', 'M10 5l2-2 2 2M10 19l2 2 2-2M5 10l-2 2 2 2M19 10l2 2-2 2'],
  lang: ['M4 7h10M9 4v3M6 7c.5 3.5 2.5 6 6 7.5', 'M12 7c-.8 3-2.8 5.5-6 7.5', 'M14 19l3-8 3 8M15 16.5h4'],
  close: ['M7 7l10 10M17 7 7 17']
};

function formatMs(ms) {
  const sec = Math.max(0, ms) / 1000;
  const mins = Math.floor(sec / 60);
  const rem = sec - mins * 60;
  return `${String(mins).padStart(2, '0')}:${rem.toFixed(2).padStart(5, '0')}`;
}

function getBridge() {
  return window.__LL_V2__ ?? null;
}

function initCompanion() {
  const storage = createV2Storage(window.localStorage);
  let prefs = storage.loadPrefs();
  let lang = normalizeLang(prefs.lang);
  let lastAutoPaused = false;
  let lastWinPayload = null;
  let lastMazePayload = getBridge()?.getState()?.maze ?? null;

  const isCoarsePointer = typeof window.matchMedia === 'function'
    && window.matchMedia('(pointer: coarse)').matches;

  const quality = new AdaptiveQualityController(prefs.qualityMode);
  const bridge = getBridge();
  if (bridge) {
    bridge.setDprCap(quality.getDprCap());
  }

  // --- Build Top-Bar Controls ---
  const muteIconWrap = el('span', { className: 'v2-icon-wrap' });
  const muteLabel = el('span', { className: 'v2-pill-text' });
  const muteBtn = el('button', {
    id: 'v2MuteBtn',
    className: 'v2-pill',
    type: 'button',
    'aria-pressed': 'false'
  }, [muteIconWrap, muteLabel]);

  const pauseIconWrap = el('span', { className: 'v2-icon-wrap' });
  const pauseLabel = el('span', { className: 'v2-pill-text' });
  const pauseBtn = el('button', {
    id: 'v2PauseBtn',
    className: 'v2-pill',
    type: 'button',
    'aria-pressed': 'false'
  }, [pauseIconWrap, pauseLabel]);

  const dailyLabel = el('span', { className: 'v2-pill-text' });
  const dailyBtn = el('button', {
    id: 'v2DailyBtn',
    className: 'v2-pill is-daily',
    type: 'button'
  }, [svgIcon(ICONS.daily), dailyLabel]);

  const guideLabel = el('span', { className: 'v2-pill-text' });
  const guideBtn = el('button', {
    id: 'v2GuideBtn',
    className: 'v2-pill',
    type: 'button'
  }, [svgIcon(ICONS.guide), guideLabel]);

  const dpadLabel = el('span', { className: 'v2-pill-text' });
  const dpadBtn = el('button', {
    id: 'v2DpadBtn',
    className: 'v2-pill',
    type: 'button',
    'aria-pressed': 'false'
  }, [svgIcon(ICONS.dpad), dpadLabel]);

  const langLabel = el('span', { className: 'v2-pill-text' });
  const langBtn = el('button', {
    id: 'v2LangBtn',
    className: 'v2-pill v2-lang',
    type: 'button'
  }, [svgIcon(ICONS.lang), langLabel]);

  const topBar = el('div', { id: 'v2TopBar' }, [
    muteBtn,
    pauseBtn,
    dailyBtn,
    guideBtn,
    dpadBtn,
    langBtn
  ]);
  document.body.append(topBar);

  // --- Pause Overlay ---
  const pauseTitle = el('h2');
  const pauseSub = el('p', { className: 'note' });
  const pauseResumeBtn = el('button', { className: 'cta facet', type: 'button' });
  const pauseResetViewBtn = el('button', { className: 'btn facet', type: 'button' });
  const pauseGuideBtn = el('button', { className: 'btn facet', type: 'button' });
  const pauseOverlay = el('div', { id: 'v2PauseOverlay', hidden: '' }, [
    el('div', { className: 'v2-modal-card' }, [
      pauseTitle,
      pauseSub,
      pauseResumeBtn,
      el('div', { className: 'row' }, [pauseResetViewBtn, pauseGuideBtn])
    ])
  ]);
  document.body.append(pauseOverlay);

  // --- Roll-Axis Onboarding Overlay ---
  const onboardTitle = el('h2');
  const onboardCloseBtn = el('button', { className: 'x', type: 'button', 'aria-label': 'Close' }, [
    svgIcon(ICONS.close)
  ]);
  const onboardLead = el('p', { className: 'note' });
  const onboardTiltTitle = el('strong');
  const onboardTiltDesc = el('span');
  const onboardRollTitle = el('strong');
  const onboardRollDesc = el('span');
  const onboardTryLabel = el('span', { className: 'label' });
  const tryRollLeftBtn = el('button', { className: 'btn facet', type: 'button' });
  const tryRollRightBtn = el('button', { className: 'btn facet', type: 'button' });
  const tryTiltBtn = el('button', { className: 'btn facet', type: 'button' });
  const tryResetBtn = el('button', { className: 'btn facet', type: 'button' });
  const onboardGotItBtn = el('button', { className: 'cta facet', type: 'button' });

  const onboardingModal = el('div', { id: 'v2Onboarding', hidden: '' }, [
    el('div', { className: 'v2-modal-card' }, [
      onboardCloseBtn,
      onboardTitle,
      onboardLead,
      el('div', { className: 'v2-onboard-grid' }, [
        el('div', { className: 'v2-tip-box' }, [onboardTiltTitle, onboardTiltDesc]),
        el('div', { className: 'v2-tip-box is-roll' }, [onboardRollTitle, onboardRollDesc])
      ]),
      onboardTryLabel,
      el('div', { className: 'v2-try-row' }, [
        tryRollLeftBtn,
        tryRollRightBtn,
        tryTiltBtn,
        tryResetBtn
      ]),
      onboardGotItBtn
    ])
  ]);
  document.body.append(onboardingModal);

  // --- Daily Cube Seed & Medal Tracker Modal ---
  const dailyTitle = el('h2');
  const dailyBadge = el('span', { className: 'v2-badge-sun', hidden: '' });
  const dailyCloseBtn = el('button', { className: 'x', type: 'button', 'aria-label': 'Close' }, [
    svgIcon(ICONS.close)
  ]);
  const dailySub = el('p', { className: 'note' });
  const dailyDateLabel = el('span', { className: 'label' });
  const dailyDateVal = el('b');
  const dailySizeLabel = el('span', { className: 'label' });
  const dailySizeVal = el('b');
  const dailySeedLabel = el('span', { className: 'label' });
  const dailySeedVal = el('b');
  const dailyStreakLabel = el('span', { className: 'label' });
  const dailyStreakVal = el('b');
  const dailyPlayBtn = el('button', { className: 'cta facet', type: 'button' });
  const recentRecordsLabel = el('span', { className: 'label' });
  const recentRecordsList = el('div', { className: 'v2-records-list' });

  const dailyModal = el('div', { id: 'v2DailyModal', hidden: '' }, [
    el('div', { className: 'v2-modal-card' }, [
      dailyCloseBtn,
      el('div', { className: 'v2-daily-head' }, [dailyTitle, dailyBadge]),
      dailySub,
      el('div', { className: 'stats' }, [
        el('div', {}, [dailyDateLabel, dailyDateVal]),
        el('div', {}, [dailySizeLabel, dailySizeVal]),
        el('div', {}, [dailySeedLabel, dailySeedVal]),
        el('div', {}, [dailyStreakLabel, dailyStreakVal])
      ]),
      dailyPlayBtn,
      recentRecordsLabel,
      recentRecordsList
    ])
  ]);
  document.body.append(dailyModal);

  // --- Touch Rotate & Roll D-Pad ---
  const dpadTitle = el('span');
  const dpadRollQ = el('button', { className: 'v2-dpad-btn is-roll', type: 'button', 'data-rot': '0,0,1' }, ['↺ Q']);
  const dpadUp = el('button', { className: 'v2-dpad-btn', type: 'button', 'data-rot': '-1,0,0' }, ['▲']);
  const dpadRollE = el('button', { className: 'v2-dpad-btn is-roll', type: 'button', 'data-rot': '0,0,-1' }, ['↻ E']);
  const dpadLeft = el('button', { className: 'v2-dpad-btn', type: 'button', 'data-rot': '0,-1,0' }, ['◀']);
  const dpadReset = el('button', { className: 'v2-dpad-btn', type: 'button', 'data-action': 'reset' }, ['⌖']);
  const dpadRight = el('button', { className: 'v2-dpad-btn', type: 'button', 'data-rot': '0,1,0' }, ['▶']);
  const dpadDown = el('button', { className: 'v2-dpad-btn', type: 'button', 'data-rot': '1,0,0' }, ['▼']);

  const dpadBox = el('div', { id: 'v2Dpad', hidden: '' }, [
    el('div', { className: 'v2-dpad-head' }, [dpadTitle]),
    el('div', { className: 'v2-dpad-grid' }, [
      dpadRollQ,
      dpadUp,
      dpadRollE,
      dpadLeft,
      dpadReset,
      dpadRight,
      el('span'),
      dpadDown,
      el('span')
    ])
  ]);
  document.body.append(dpadBox);

  // --- Inject Result Medal Banner & Snapshot Button ---
  const resultPanel = document.getElementById('result');
  const resultMedalMain = el('div', { className: 'v2-medal-main' });
  const resultMedalSub = el('div', { className: 'v2-medal-sub' });
  const resultMedalBox = el('div', { id: 'v2ResultMedal', hidden: '' }, [
    resultMedalMain,
    resultMedalSub
  ]);
  if (resultPanel) {
    const resultTop = resultPanel.querySelector('.result-top');
    if (resultTop && resultTop.nextSibling) {
      resultPanel.insertBefore(resultMedalBox, resultTop.nextSibling);
    } else {
      resultPanel.prepend(resultMedalBox);
    }
    const row = resultPanel.querySelector('.row');
    if (row) {
      const snapBtn = el('button', { id: 'v2ResSnap', className: 'btn facet', type: 'button' });
      row.append(snapBtn);
      snapBtn.addEventListener('click', () => {
        const dataUrl = getBridge()?.captureCompositeDataUrl?.();
        if (!dataUrl) return;
        const link = el('a', {
          href: dataUrl,
          download: `liquid-labyrinth-${lastMazePayload?.seed || 'maze'}.png`
        });
        document.body.append(link);
        link.click();
        link.remove();
        const toast = document.getElementById('toast');
        if (toast) {
          toast.textContent = t(lang, 'result.snapshotSaved');
          toast.hidden = false;
          setTimeout(() => { toast.hidden = true; }, 1800);
        }
      });
    }
  }

  // --- Inject Quality Control inside #settings ---
  const settingsPanel = document.getElementById('settings');
  const qualityLabel = el('span', { className: 'label' });
  const qAutoBtn = el('button', { 'data-value': 'auto', type: 'button' });
  const qHighBtn = el('button', { 'data-value': 'high', type: 'button' });
  const qEcoBtn = el('button', { 'data-value': 'eco', type: 'button' });
  const qualitySeg = el('div', { className: 'seg', id: 'v2QualitySeg' }, [qAutoBtn, qHighBtn, qEcoBtn]);
  const fpsReadout = el('div', { className: 'v2-fps-note', id: 'v2FpsNote' });

  if (settingsPanel) {
    const qualityField = el('div', { className: 'field', id: 'v2QualityField' }, [
      qualityLabel,
      qualitySeg,
      fpsReadout
    ]);
    settingsPanel.append(qualityField);
  }

  function syncQualityButtons() {
    for (const btn of qualitySeg.querySelectorAll('button')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.value === quality.mode));
    }
    fpsReadout.textContent = t(lang, 'settings.fpsLabel', {
      fps: quality.fps,
      dpr: quality.getDprCap().toFixed(2).replace(/\.00$/, '')
    });
  }

  qualitySeg.addEventListener('click', (ev) => {
    const btn = ev.target.closest('button');
    const mode = btn?.dataset?.value;
    if (!mode) return;
    const cap = quality.setMode(mode);
    prefs = storage.savePrefs({ qualityMode: mode });
    getBridge()?.setDprCap(cap);
    syncQualityButtons();
  });

  // --- D-Pad Visibility & Continuous Hold Rotation ---
  function isDpadVisible() {
    if (prefs.touchDpad === 'on') return true;
    if (prefs.touchDpad === 'off') return false;
    return isCoarsePointer;
  }

  function syncDpadUI() {
    const visible = isDpadVisible();
    dpadBox.hidden = !visible;
    dpadBtn.setAttribute('aria-pressed', String(visible));
  }

  let activeRotVec = null;
  let holdRaf = 0;
  let lastHoldTs = 0;

  function stepHoldRotation(ts) {
    if (!activeRotVec) {
      holdRaf = 0;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.008, (ts - lastHoldTs) / 1000));
    lastHoldTs = ts;
    const speed = 1.9 * dt;
    getBridge()?.rotateStep(
      activeRotVec[0] * speed,
      activeRotVec[1] * speed,
      activeRotVec[2] * speed
    );
    holdRaf = requestAnimationFrame(stepHoldRotation);
  }

  dpadBox.addEventListener('pointerdown', (ev) => {
    const btn = ev.target.closest('button');
    if (!btn) return;
    ev.preventDefault();
    if (btn.dataset.action === 'reset') {
      getBridge()?.resetOrientation();
      return;
    }
    const rotStr = btn.dataset.rot;
    if (!rotStr) return;
    const parts = rotStr.split(',').map(Number);
    if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return;
    btn.classList.add('is-active');
    try { btn.setPointerCapture(ev.pointerId); } catch {}
    activeRotVec = parts;
    lastHoldTs = performance.now();
    getBridge()?.rotateStep(parts[0] * 0.08, parts[1] * 0.08, parts[2] * 0.08);
    if (!holdRaf) holdRaf = requestAnimationFrame(stepHoldRotation);
  });

  const stopHold = (ev) => {
    activeRotVec = null;
    for (const b of dpadBox.querySelectorAll('.is-active')) {
      b.classList.remove('is-active');
    }
    if (ev?.target?.releasePointerCapture) {
      try { ev.target.releasePointerCapture(ev.pointerId); } catch {}
    }
  };
  dpadBox.addEventListener('pointerup', stopHold);
  dpadBox.addEventListener('pointercancel', stopHold);

  // --- Sync Top-Bar Mute & Pause ---
  function syncMuteUI() {
    const soundOn = getBridge()?.getState()?.sound ?? true;
    muteIconWrap.replaceChildren(svgIcon(soundOn ? ICONS.soundOn : ICONS.soundOff));
    muteLabel.textContent = t(lang, soundOn ? 'v2.soundOn' : 'v2.soundOff');
    muteBtn.setAttribute('aria-pressed', String(!soundOn));
    muteBtn.title = t(lang, soundOn ? 'v2.soundOn' : 'v2.soundOff');
  }

  function syncPauseUI() {
    const st = getBridge()?.getState();
    const paused = Boolean(st?.paused);
    const menuOpen = Boolean(st?.menuOpen);
    const inactive = Boolean(!st || menuOpen || st.status === 'won' || st.status === 'replay');
    pauseIconWrap.replaceChildren(svgIcon(paused ? ICONS.play : ICONS.pause));
    pauseLabel.textContent = t(lang, paused ? 'v2.resume' : 'v2.pause');
    pauseBtn.setAttribute('aria-pressed', String(paused));
    pauseBtn.disabled = inactive;
    pauseOverlay.hidden = !(paused && !menuOpen);
    pauseSub.textContent = t(lang, lastAutoPaused ? 'v2.autoPausedSub' : 'v2.pausedSub');
  }

  // --- Daily Modal Renderer ---
  function renderDailyModal() {
    const daily = getDailyChallenge(new Date());
    const summary = storage.getDailySummary(daily.dateKey);
    const clearedToday = Boolean(summary.today);

    dailyBtn.dataset.cleared = clearedToday ? 'true' : 'false';
    dailyBadge.hidden = !clearedToday;
    dailyBadge.textContent = t(lang, 'v2.dailyDoneBadge');

    dailyTitle.textContent = t(lang, 'v2.dailyTitle');
    dailySub.textContent = t(lang, 'v2.dailySub');
    dailyDateLabel.textContent = t(lang, 'v2.dailyDate');
    dailyDateVal.textContent = daily.dateKey;
    dailySizeLabel.textContent = t(lang, 'v2.dailySize');
    dailySizeVal.textContent = `${daily.size}×${daily.size}×${daily.size} ${t(lang, 'menu.cube')}`;
    dailySeedLabel.textContent = t(lang, 'v2.dailySeed');
    dailySeedVal.textContent = daily.seed;
    dailyStreakLabel.textContent = t(lang, 'v2.dailyStreak');
    dailyStreakVal.textContent = String(summary.totalClears);
    dailyPlayBtn.textContent = t(lang, 'v2.dailyPlay');
    recentRecordsLabel.textContent = t(lang, 'v2.recentRecords');

    const recList = storage.getRecentRecords(6);
    recentRecordsList.replaceChildren();
    if (recList.length === 0) {
      recentRecordsList.append(el('p', { className: 'note', textContent: t(lang, 'v2.noRecords') }));
    } else {
      for (const rec of recList) {
        const tierKey = rec.medal === 'gold'
          ? 'v2.medalGold'
          : rec.medal === 'silver'
            ? 'v2.medalSilver'
            : rec.medal === 'bronze'
              ? 'v2.medalBronze'
              : 'v2.medalClear';
        const shapeKey = rec.shape === 'sphere'
          ? 'menu.sphere'
          : rec.shape === 'diamond'
            ? 'menu.diamond'
            : 'menu.cube';
        const item = el('div', { className: 'v2-rec-item' }, [
          el('div', { className: 'v2-rec-meta' }, [
            el('strong', { textContent: `${rec.seed} · ${rec.size}×${rec.size}×${rec.size} ${t(lang, shapeKey)}` }),
            el('span', { textContent: `${formatMs(rec.bestTimeMs)} · ${rec.bestMoves}/${rec.solutionMoves} ${t(lang, 'result.moves')}` })
          ]),
          el('span', { className: 'v2-medal-tag', 'data-tier': rec.medal, textContent: t(lang, tierKey) })
        ]);
        recentRecordsList.append(item);
      }
    }
  }

  function renderResultMedal(winDetail) {
    if (!winDetail) {
      resultMedalBox.hidden = true;
      return;
    }
    const ev = evaluateMedal({
      moves: winDetail.moves,
      solutionMoves: winDetail.solutionMoves,
      timeMs: winDetail.timeMs
    });
    const tierKey = ev.tier === 'gold'
      ? 'v2.medalGold'
      : ev.tier === 'silver'
        ? 'v2.medalSilver'
        : ev.tier === 'bronze'
          ? 'v2.medalBronze'
          : 'v2.medalClear';
    resultMedalBox.hidden = false;
    resultMedalBox.dataset.tier = ev.tier;
    resultMedalMain.textContent = t(lang, 'v2.medalSummary', {
      tier: t(lang, tierKey),
      moves: ev.moves,
      goldMax: ev.par.gold,
      eff: ev.efficiencyPct
    });
    resultMedalSub.textContent = t(lang, 'v2.parBreakdown', {
      gold: ev.par.gold,
      silver: ev.par.silver,
      bronze: ev.par.bronze
    });
  }

  // --- Full EN / 中文 Localization Applier ---
  function setSegLabels(containerId, map) {
    const root = document.getElementById(containerId);
    if (!root) return;
    for (const btn of root.querySelectorAll('button')) {
      const k = map[btn.dataset.value];
      if (k) btn.textContent = t(lang, k);
    }
  }

  function applyLocalization() {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = t(lang, 'app.title');

    const setText = (sel, key) => {
      const node = document.querySelector(sel);
      if (node) node.textContent = t(lang, key);
    };

    // Menu & Header
    const wm = document.querySelector('.wordmark');
    if (wm) {
      const b = wm.querySelector('b');
      const s = wm.querySelector('span');
      if (lang === 'zh') {
        if (b) b.textContent = '流体';
        if (s) s.textContent = '迷宫 · LABYRINTH';
      } else {
        if (b) b.textContent = 'Liquid';
        if (s) s.textContent = 'Labyrinth';
      }
    }
    setText('#menu .lead', 'app.lead');
    setText('#menu .field:nth-of-type(1) .label', 'menu.difficulty');
    setText('#menu .field:nth-of-type(2) .label', 'menu.size');
    setText('#menu .field:nth-of-type(3) .label', 'menu.shape');
    const seedLabel = document.querySelector('label[for="seed"]');
    if (seedLabel) {
      seedLabel.replaceChildren(
        document.createTextNode(`${t(lang, 'menu.seed')} `),
        el('i', { textContent: t(lang, 'menu.seedHint') })
      );
    }
    setText('#seedRandom', 'menu.shuffle');
    setText('#play span', 'menu.play');
    setText('#share', 'menu.share');

    setSegLabels('difficulty', { easy: 'menu.easy', normal: 'menu.normal' });
    setSegLabels('shape', { cube: 'menu.cube', sphere: 'menu.sphere', diamond: 'menu.diamond' });

    const st = getBridge()?.getState();
    const diff = st?.difficulty || 'easy';
    const diffNote = document.getElementById('diffNote');
    if (diffNote) diffNote.textContent = t(lang, diff === 'normal' ? 'menu.diffNormal' : 'menu.diffEasy');

    // Side Rail
    setText('#btnRestart span', 'rail.restart');
    setText('#btnNew span', 'rail.new');
    setText('#btnMenu span', 'rail.mazes');
    setText('#btnSettings span', 'rail.display');
    const railExpanded = document.getElementById('railToggle')?.getAttribute('aria-expanded') === 'true';
    const railLabel = document.getElementById('railLabel');
    if (railLabel) railLabel.textContent = t(lang, railExpanded ? 'rail.close' : 'rail.menu');

    // Hint
    setText('#hint strong', 'hud.hintTitle');
    setText('#hintKeys', isCoarsePointer ? 'hud.hintKeysTouch' : 'hud.hintKeysDesktop');

    // Settings
    setText('#settings h2', 'settings.title');
    setText('#settings .field:nth-of-type(1) .label', 'settings.look');
    setText('#settings .field:nth-of-type(2) .label', 'settings.trail');
    setText('#settings .field:nth-of-type(3) .label', 'settings.gfx');
    const recentLabel = document.querySelector('label[for="recent"]');
    const recentInput = document.getElementById('recent');
    if (recentLabel && recentInput) {
      let out = document.getElementById('recentOut');
      if (!out) out = el('output', { id: 'recentOut' });
      out.textContent = recentInput.value;
      recentLabel.replaceChildren(
        document.createTextNode(t(lang, 'settings.recentPrefix')),
        out,
        document.createTextNode(t(lang, 'settings.recentSuffix'))
      );
    }
    setText('#settings .field:nth-of-type(5) .label', 'settings.sound');

    setSegLabels('style', { glass: 'settings.glass', frost: 'settings.frost', xray: 'settings.xray' });
    setSegLabels('trail', { slide: 'settings.slide', line: 'settings.line' });
    setSegLabels('gfx', { standard: 'settings.standard', dot: 'settings.dot' });
    setSegLabels('sound', { on: 'settings.on', off: 'settings.off' });

    qualityLabel.textContent = t(lang, 'settings.quality');
    qAutoBtn.textContent = t(lang, 'settings.qAuto');
    qHighBtn.textContent = t(lang, 'settings.qHigh');
    qEcoBtn.textContent = t(lang, 'settings.qEco');
    syncQualityButtons();

    // Result panel
    setText('#result .result-top .label', 'result.escaped');
    setText('#record', 'result.newRecord');
    setText('#result .stats > div:nth-child(1) .label', 'result.moves');
    setText('#result .stats > div:nth-child(2) .label', 'result.shortest');
    setText('#result .stats > div:nth-child(3) .label', 'result.bestTime');
    setText('#result .stats > div:nth-child(4) .label', 'result.seed');
    setText('#result .stats > div:nth-child(5) .label', 'result.maze');
    setText('#resNext span', 'result.nextMaze');
    setText('#resReplay', 'result.replay');
    setText('#resRetry', 'result.retry');
    setText('#resShare', 'result.share');
    setText('#v2ResSnap', 'result.snapshot');

    // Replay dock
    setText('#repBack', 'replay.done');

    // V2 Top Bar & Modals
    dailyLabel.textContent = t(lang, 'v2.daily');
    guideLabel.textContent = t(lang, 'v2.guide');
    dpadLabel.textContent = t(lang, 'v2.dpad');
    langLabel.textContent = t(lang, 'v2.langLabel');

    pauseTitle.textContent = t(lang, 'v2.pausedTitle');
    pauseResumeBtn.textContent = t(lang, 'v2.resume');
    pauseResetViewBtn.textContent = t(lang, 'v2.resetView');
    pauseGuideBtn.textContent = t(lang, 'v2.guide');

    onboardTitle.textContent = t(lang, 'v2.onboardTitle');
    onboardLead.textContent = t(lang, 'v2.onboardLead');
    onboardTiltTitle.textContent = t(lang, 'v2.onboardTilt');
    onboardTiltDesc.textContent = t(lang, 'v2.onboardTiltDesc');
    onboardRollTitle.textContent = t(lang, 'v2.onboardRoll');
    onboardRollDesc.textContent = t(lang, 'v2.onboardRollDesc');
    onboardTryLabel.textContent = t(lang, 'v2.onboardTry');
    tryRollLeftBtn.textContent = t(lang, 'v2.onboardRollLeft');
    tryRollRightBtn.textContent = t(lang, 'v2.onboardRollRight');
    tryTiltBtn.textContent = t(lang, 'v2.onboardTiltTest');
    tryResetBtn.textContent = t(lang, 'v2.onboardReset');
    onboardGotItBtn.textContent = t(lang, 'v2.onboardGotIt');

    dpadTitle.textContent = t(lang, 'v2.dpadTitle');
    dpadRollQ.textContent = `↺ ${t(lang, 'v2.dpadRollLeft')}`;
    dpadRollE.textContent = `↻ ${t(lang, 'v2.dpadRollRight')}`;

    syncMuteUI();
    syncPauseUI();
    syncDynamicHudText();
    renderDailyModal();
    renderResultMedal(lastWinPayload);
  }

  function syncDynamicHudText() {
    const st = getBridge()?.getState();
    if (!st) return;
    const movesEl = document.getElementById('moves');
    if (movesEl && lang === 'zh') {
      const target = t(lang, 'hud.moves', { count: st.moves ?? 0 });
      if (movesEl.textContent !== target) movesEl.textContent = target;
    } else if (movesEl && lang === 'en') {
      const target = `${st.moves ?? 0} moves`;
      if (movesEl.textContent !== target) movesEl.textContent = target;
    }

    const infoEl = document.getElementById('info');
    if (infoEl && st.maze) {
      const diffLabel = t(lang, st.difficulty === 'normal' ? 'menu.normal' : 'menu.easy');
      const target = t(lang, 'hud.info', {
        diff: diffLabel,
        n: st.maze.size,
        seed: st.maze.seed
      });
      if (infoEl.textContent !== target) infoEl.textContent = target;
    }

    const resModeEl = document.getElementById('resMode');
    if (resModeEl && lastWinPayload) {
      const diffLabel = t(lang, lastWinPayload.difficulty === 'normal' ? 'menu.normal' : 'menu.easy');
      const shapeKey = lastWinPayload.shape === 'sphere'
        ? 'menu.sphere'
        : lastWinPayload.shape === 'diamond'
          ? 'menu.diamond'
          : 'menu.cube';
      resModeEl.textContent = t(lang, 'result.modeLine', {
        diff: diffLabel,
        n: lastWinPayload.size,
        shape: t(lang, shapeKey)
      });
    }

    const repPlayEl = document.getElementById('repPlay');
    if (repPlayEl && lang === 'zh') {
      if (repPlayEl.textContent === 'Pause') repPlayEl.textContent = t('zh', 'replay.pause');
      else if (repPlayEl.textContent === 'Play') repPlayEl.textContent = t('zh', 'replay.play');
    } else if (repPlayEl && lang === 'en') {
      if (repPlayEl.textContent === t('zh', 'replay.pause')) repPlayEl.textContent = 'Pause';
      else if (repPlayEl.textContent === t('zh', 'replay.play')) repPlayEl.textContent = 'Play';
    }
  }

  // --- Wire Interactions ---
  muteBtn.addEventListener('click', () => {
    const current = getBridge()?.getState()?.sound ?? true;
    getBridge()?.setSound(!current);
    syncMuteUI();
  });

  document.getElementById('sound')?.addEventListener('click', () => {
    setTimeout(syncMuteUI, 0);
  });

  document.getElementById('difficulty')?.addEventListener('click', () => {
    setTimeout(() => {
      const diff = getBridge()?.getState()?.difficulty || 'easy';
      const diffNote = document.getElementById('diffNote');
      if (diffNote) diffNote.textContent = t(lang, diff === 'normal' ? 'menu.diffNormal' : 'menu.diffEasy');
    }, 0);
  });

  document.getElementById('railToggle')?.addEventListener('click', () => {
    setTimeout(() => {
      const railExpanded = document.getElementById('railToggle')?.getAttribute('aria-expanded') === 'true';
      const railLabel = document.getElementById('railLabel');
      if (railLabel) railLabel.textContent = t(lang, railExpanded ? 'rail.close' : 'rail.menu');
    }, 0);
  });

  const togglePause = (forceVal) => {
    const st = getBridge()?.getState();
    if (!st || st.menuOpen || st.status === 'won' || st.status === 'replay') return;
    lastAutoPaused = false;
    const next = forceVal === undefined ? !st.paused : Boolean(forceVal);
    getBridge()?.setPaused(next);
    syncPauseUI();
  };

  pauseBtn.addEventListener('click', () => togglePause());
  pauseResumeBtn.addEventListener('click', () => togglePause(false));
  pauseResetViewBtn.addEventListener('click', () => {
    getBridge()?.resetOrientation();
  });
  pauseGuideBtn.addEventListener('click', () => {
    onboardingModal.hidden = false;
  });

  guideBtn.addEventListener('click', () => {
    onboardingModal.hidden = false;
  });

  const closeOnboarding = () => {
    onboardingModal.hidden = true;
    if (!prefs.onboardingSeen) {
      prefs = storage.savePrefs({ onboardingSeen: true });
    }
  };
  onboardCloseBtn.addEventListener('click', closeOnboarding);
  onboardGotItBtn.addEventListener('click', closeOnboarding);
  onboardingModal.addEventListener('click', (ev) => {
    if (ev.target === onboardingModal) closeOnboarding();
  });

  tryRollLeftBtn.addEventListener('click', () => getBridge()?.rotateStep(0, 0, 0.35));
  tryRollRightBtn.addEventListener('click', () => getBridge()?.rotateStep(0, 0, -0.35));
  tryTiltBtn.addEventListener('click', () => getBridge()?.rotateStep(0.35, 0.2, 0));
  tryResetBtn.addEventListener('click', () => getBridge()?.resetOrientation());

  dailyBtn.addEventListener('click', () => {
    renderDailyModal();
    dailyModal.hidden = false;
  });
  dailyCloseBtn.addEventListener('click', () => { dailyModal.hidden = true; });
  dailyModal.addEventListener('click', (ev) => {
    if (ev.target === dailyModal) dailyModal.hidden = true;
  });
  dailyPlayBtn.addEventListener('click', () => {
    const daily = getDailyChallenge(new Date());
    dailyModal.hidden = true;
    getBridge()?.startMaze({
      seed: daily.seed,
      size: daily.size,
      shape: daily.shape,
      difficulty: daily.difficulty
    });
  });

  dpadBtn.addEventListener('click', () => {
    const nextVisible = !isDpadVisible();
    prefs = storage.savePrefs({ touchDpad: nextVisible ? 'on' : 'off' });
    syncDpadUI();
  });

  langBtn.addEventListener('click', () => {
    lang = lang === 'en' ? 'zh' : 'en';
    prefs = storage.savePrefs({ lang });
    applyLocalization();
  });

  // --- Engine Lifecycle Listeners ---
  window.addEventListener('ll:maze', (ev) => {
    lastMazePayload = ev.detail;
    lastWinPayload = null;
    lastAutoPaused = false;
    resultMedalBox.hidden = true;
    syncPauseUI();
    syncDynamicHudText();
  });

  window.addEventListener('ll:won', (ev) => {
    lastWinPayload = ev.detail;
    const daily = getDailyChallenge(new Date());
    const isDaily = ev.detail.seed === daily.seed && ev.detail.shape === 'cube' && ev.detail.size === daily.size;
    storage.recordRun({
      seed: ev.detail.seed,
      size: ev.detail.size,
      shape: ev.detail.shape,
      difficulty: ev.detail.difficulty,
      moves: ev.detail.moves,
      solutionMoves: ev.detail.solutionMoves,
      timeMs: ev.detail.timeMs,
      dateKey: isDaily ? daily.dateKey : null
    });
    renderDailyModal();
    renderResultMedal(ev.detail);
    syncDynamicHudText();
  });

  window.addEventListener('ll:menu', (ev) => {
    const open = Boolean(ev.detail?.open);
    if (!open && !prefs.onboardingSeen) {
      onboardingModal.hidden = false;
    }
    syncPauseUI();
  });

  window.addEventListener('ll:pause', syncPauseUI);
  window.addEventListener('ll:sound', syncMuteUI);

  window.addEventListener('ll:visibility', (ev) => {
    const hidden = Boolean(ev.detail?.hidden);
    const st = getBridge()?.getState();
    if (hidden && st && st.status === 'playing' && !st.menuOpen && !st.paused) {
      lastAutoPaused = true;
      getBridge()?.setPaused(true);
      syncPauseUI();
    }
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.target instanceof HTMLInputElement || ev.target instanceof HTMLSelectElement || ev.metaKey || ev.ctrlKey) return;
    const k = ev.key.toLowerCase();
    if (k === 'p') {
      togglePause();
    } else if (k === 'escape') {
      if (!onboardingModal.hidden) closeOnboarding();
      else if (!dailyModal.hidden) dailyModal.hidden = true;
    }
  });

  // Observe dynamic moves/replay text updates cleanly
  const movesEl = document.getElementById('moves');
  if (movesEl) {
    new MutationObserver(() => syncDynamicHudText()).observe(movesEl, { childList: true, characterData: true, subtree: true });
  }
  const repPlayEl = document.getElementById('repPlay');
  if (repPlayEl) {
    new MutationObserver(() => syncDynamicHudText()).observe(repPlayEl, { childList: true, characterData: true, subtree: true });
  }

  // Adaptive Quality RAF Monitor (lightweight, paused when document.hidden)
  let lastMonitorTs = performance.now();
  let lastHudSyncTs = 0;
  function monitorFrame(ts) {
    if (!document.hidden) {
      const dt = ts - lastMonitorTs;
      const res = quality.step(dt);
      if (res.changed) {
        getBridge()?.setDprCap(res.dprCap);
      }
      if (ts - lastHudSyncTs > 750) {
        lastHudSyncTs = ts;
        if (!settingsPanel?.hidden) {
          syncQualityButtons();
        }
      }
    }
    lastMonitorTs = ts;
    requestAnimationFrame(monitorFrame);
  }
  requestAnimationFrame(monitorFrame);

  // Initial sync
  syncDpadUI();
  applyLocalization();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCompanion);
} else {
  initCompanion();
}
