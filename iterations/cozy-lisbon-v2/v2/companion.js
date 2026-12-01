import { t } from './i18n.js';
import {
  LANDMARKS,
  LANDMARK_MAP,
  CAMERA_PRESETS,
  computeBearingAndDistance,
  computeTeleportPose,
  checkLandmarkProximity
} from './landmarks.js';
import { createV2Store } from './state.js';
import { createScalerState, setScalerMode, stepScaler } from './scaler.js';
import { composePostcardCanvas, triggerPngDownload, formatPostcardFilename } from './postcard.js';

function el(tag, className, text = null) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== null) node.textContent = text;
  return node;
}

function formatDistance(meters, lang) {
  if (!Number.isFinite(meters)) return '--';
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(1)} ${t(lang, 'compassKm')}`;
  }
  return `${Math.round(meters)} ${t(lang, 'compassMeters')}`;
}

function initCompanion() {
  const store = createV2Store({ landmarks: LANDMARKS });
  let prefs = store.getPrefs();
  let passport = store.getPassport();
  const scaler = createScalerState(prefs.qualityMode);

  let activeModal = null; // null | 'passport' | 'studio'
  let scopeFeaturedOnly = true;
  let visitedFilter = 'all'; // 'all' | 'unvisited' | 'visited'
  let categoryFilter = 'all'; // 'all' | 'bridge' | 'monument' | 'district' | 'coast' | 'viewpoint'
  let lastHudSync = 0;
  let lastProximityCheck = 0;
  let lastKnownGameState = '';

  const tr = (key, vars = null) => t(prefs.lang, key, vars);

  function getGame() {
    return window.__cozyLisbon || null;
  }

  // Register adaptive 60FPS scaler hook early so initial resize caps Retina DPR.
  window.__cozyV2Scaler = {
    get maxPr() {
      return scaler.maxPr;
    },
    get scale() {
      return scaler.scale;
    },
    sample(dt) {
      const changed = stepScaler(scaler, dt);
      const game = getGame();
      if (changed && game) {
        if (game.pipe) {
          game.pipe.bloomOn = scaler.bloomOn;
        }
        game.resize?.();
      }
    }
  };

  function applyQualityToGame() {
    setScalerMode(scaler, prefs.qualityMode);
    const game = getGame();
    if (game) {
      if (game.pipe) {
        game.pipe.bloomOn = scaler.bloomOn;
      }
      game.resize?.();
    }
  }

  // --- Build V2 DOM (safe createElement and textContent APIs only) ---
  const titleBar = el('div', 'v2-title-bar');
  const titleLangBtn = el('button', 'v2-pill');
  titleLangBtn.type = 'button';
  const titlePerfBtn = el('button', 'v2-pill');
  titlePerfBtn.type = 'button';
  titleBar.append(titleLangBtn, titlePerfBtn);

  const dock = el('div', 'v2-dock v2-hidden');
  const dockPassportBtn = el('button', 'v2-pill v2-accent');
  dockPassportBtn.type = 'button';
  const dockPostcardBtn = el('button', 'v2-pill');
  dockPostcardBtn.type = 'button';
  const dockPerfBtn = el('button', 'v2-pill');
  dockPerfBtn.type = 'button';
  const fpsDot = el('span', 'v2-fps-dot');
  const dockPerfText = el('span');
  dockPerfBtn.append(fpsDot, dockPerfText);
  const dockLangBtn = el('button', 'v2-pill v2-cobalt');
  dockLangBtn.type = 'button';
  dock.append(dockPassportBtn, dockPostcardBtn, dockPerfBtn, dockLangBtn);

  // Guided Bearing Compass strip
  const bearingBar = el('div', 'v2-bearing v2-hidden');
  const bearingArrow = el('span', 'v2-bearing-arrow', '↑');
  const bearingName = el('span', 'v2-bearing-name');
  const bearingMeta = el('span', 'v2-bearing-meta');
  const bearingClearBtn = el('button', 'v2-bearing-clear');
  bearingClearBtn.type = 'button';
  bearingBar.append(bearingArrow, bearingName, bearingMeta, bearingClearBtn);

  // Passport Modal
  const passportSheet = el('section', 'v2-sheet');
  passportSheet.setAttribute('role', 'dialog');
  passportSheet.setAttribute('aria-modal', 'true');
  const passportPanel = el('div', 'v2-panel');
  const passportHeader = el('header', 'v2-panel-header');
  const passportTitles = el('div', 'v2-panel-titles');
  const passportH2 = el('h2');
  const passportSub = el('p');
  passportTitles.append(passportH2, passportSub);
  const passportBadge = el('span', 'v2-progress-badge');
  const passportCloseBtn = el('button', 'v2-close-btn', '×');
  passportCloseBtn.type = 'button';
  passportHeader.append(passportTitles, passportBadge, passportCloseBtn);

  const passportToolbar = el('div', 'v2-toolbar');
  const scopeGroup = el('div', 'v2-chip-group');
  const filterGroup = el('div', 'v2-chip-group');
  const categoryGroup = el('div', 'v2-chip-group');
  const presetGroup = el('div', 'v2-chip-group');
  passportToolbar.append(scopeGroup, filterGroup, categoryGroup, presetGroup);

  const passportBody = el('div', 'v2-panel-body');
  const passportGrid = el('div', 'v2-passport-grid');
  passportBody.append(passportGrid);
  passportPanel.append(passportHeader, passportToolbar, passportBody);
  passportSheet.append(passportPanel);

  // Perf & Postcard Studio Modal
  const studioSheet = el('section', 'v2-sheet');
  studioSheet.setAttribute('role', 'dialog');
  studioSheet.setAttribute('aria-modal', 'true');
  const studioPanel = el('div', 'v2-panel v2-panel-narrow');
  const studioHeader = el('header', 'v2-panel-header');
  const studioTitles = el('div', 'v2-panel-titles');
  const studioH2 = el('h2');
  studioTitles.append(studioH2);
  const studioCloseBtn = el('button', 'v2-close-btn', '×');
  studioCloseBtn.type = 'button';
  studioHeader.append(studioTitles, studioCloseBtn);

  const studioBody = el('div', 'v2-panel-body');

  // Perf section
  const perfSec = el('div', 'v2-studio-section');
  const perfSecH3 = el('h3');
  const statsRow = el('div', 'v2-stats-row');
  const statFps = el('div', 'v2-stat-box');
  const statFpsLabel = el('small');
  const statFpsVal = el('b', null, '60');
  statFps.append(statFpsLabel, statFpsVal);

  const statDpr = el('div', 'v2-stat-box');
  const statDprLabel = el('small');
  const statDprVal = el('b', null, '1.25x');
  statDpr.append(statDprLabel, statDprVal);

  const statScale = el('div', 'v2-stat-box');
  const statScaleLabel = el('small');
  const statScaleVal = el('b', null, '85%');
  statScale.append(statScaleLabel, statScaleVal);

  const statBloom = el('div', 'v2-stat-box');
  const statBloomLabel = el('small');
  const statBloomVal = el('b', null, 'On');
  statBloom.append(statBloomLabel, statBloomVal);

  statsRow.append(statFps, statDpr, statScale, statBloom);

  const qualityChips = el('div', 'v2-chip-group');
  const perfDesc = el('p', 'v2-studio-desc');
  perfSec.append(perfSecH3, statsRow, qualityChips, perfDesc);

  // Postcard section
  const cardSec = el('div', 'v2-studio-section');
  const cardSecH3 = el('h3');
  const frameChips = el('div', 'v2-chip-group');
  const exportBtn = el('button', 'v2-export-btn');
  exportBtn.type = 'button';
  cardSec.append(cardSecH3, frameChips, exportBtn);

  studioBody.append(perfSec, cardSec);
  studioPanel.append(studioHeader, studioBody);
  studioSheet.append(studioPanel);

  // Title card badge (inserted cleanly inside #ui .title when available)
  const titleBadge = el('div', 'v2-title-badge');

  document.body.append(titleBar, dock, bearingBar, passportSheet, studioSheet);

  // --- Bilingual Overlay Patching for Existing #ui ---
  function syncBaseGameLocale() {
    const uiRoot = document.getElementById('ui');
    if (!uiRoot) return;
    document.documentElement.lang = prefs.lang === 'zh' ? 'zh-CN' : 'en';

    const loadTitle = uiRoot.querySelector('.loading h2');
    if (loadTitle) loadTitle.textContent = tr('loadingTitle');
    const loadP = uiRoot.querySelector('.loading p');
    if (loadP && (uiRoot.dataset.state === 'loading' || prefs.lang === 'zh')) {
      if (loadP.textContent === 'Warming up the engine' || loadP.textContent === '正在预热双翼机引擎') {
        loadP.textContent = tr('loadingWarmup');
      }
    }

    const titleSection = uiRoot.querySelector('.title');
    if (titleSection) {
      if (!titleBadge.parentElement) {
        titleSection.prepend(titleBadge);
      }
      titleBadge.textContent = tr('titleBadge');
      const tagline = titleSection.querySelector('.tagline');
      if (tagline) tagline.textContent = tr('titleTagline');
      const goBtn = titleSection.querySelector('.go');
      if (goBtn) goBtn.textContent = tr('titleTakeOff');
      const how = titleSection.querySelector('.how');
      if (how) how.textContent = tr('titleHow');
    }

    const tPastel = uiRoot.querySelector('.t-pastel');
    if (tPastel) tPastel.setAttribute('aria-label', tr('hudPastelsAria'));
    const tCard = uiRoot.querySelector('.t-card');
    if (tCard) tCard.setAttribute('aria-label', tr('hudCardsAria'));
    const bTime = uiRoot.querySelector('.b-time');
    if (bTime) bTime.setAttribute('aria-label', tr('hudTimeAria'));
    const bRadio = uiRoot.querySelector('.b-radio');
    if (bRadio) bRadio.setAttribute('aria-label', tr('hudRadioAria'));
    const bSound = uiRoot.querySelector('.b-sound');
    if (bSound) bSound.setAttribute('aria-label', tr('hudSoundAria'));
    const bPause = uiRoot.querySelector('.b-pause');
    if (bPause) bPause.setAttribute('aria-label', tr('hudPauseAria'));

    const pausePanel = uiRoot.querySelector('.pause .panel');
    if (pausePanel) {
      const h2 = pausePanel.querySelector('header h2');
      if (h2) h2.textContent = tr('pauseTitle');
      const optRows = pausePanel.querySelectorAll('.opts li');
      const optMap = ['pauseSound', 'pauseRadio', 'pauseInvert', 'pauseFlow', 'pauseDetail'];
      optRows.forEach((li, idx) => {
        const labelSpan = li.firstElementChild;
        if (labelSpan && optMap[idx]) {
          labelSpan.textContent = tr(optMap[idx]);
        }
      });
      const btnTextMap = {
        'sound:on': 'pauseSoundOn',
        'sound:off': 'pauseSoundOff',
        'invert:no': 'pauseInvertNo',
        'invert:yes': 'pauseInvertYes',
        'flow:yes': 'pauseFlowYes',
        'flow:no': 'pauseFlowNo',
        'detail:auto': 'pauseDetailAuto',
        'detail:light': 'pauseDetailLight',
        'detail:full': 'pauseDetailFull'
      };
      pausePanel.querySelectorAll('.seg[data-opt]').forEach(seg => {
        const opt = seg.dataset.opt;
        seg.querySelectorAll('button[data-v]').forEach(btn => {
          const key = btnTextMap[`${opt}:${btn.dataset.v}`];
          if (key) btn.textContent = tr(key);
        });
      });
      const keysP = pausePanel.querySelector('.keys');
      if (keysP) keysP.textContent = tr('pauseKeys');
      const resetBtn = pausePanel.querySelector('.reset');
      if (resetBtn && !resetBtn.dataset.sure) resetBtn.textContent = tr('pauseReset');
      const resumeBtn = pausePanel.querySelector('.resume');
      if (resumeBtn) resumeBtn.textContent = tr('pauseResume');
    }

    const albumPanel = uiRoot.querySelector('.album .panel');
    if (albumPanel) {
      const h2 = albumPanel.querySelector('header h2');
      if (h2) h2.textContent = tr('albumTitle');
      const game = getGame();
      if (game?.collect) {
        const c = game.collect;
        const countEl = albumPanel.querySelector('header .count');
        if (countEl) {
          countEl.textContent = tr('albumCount', {
            found: c.foundCount,
            places: c.places.length,
            pasteis: c.got.size,
            totalPasteis: c.total
          });
        }
      }
    }
  }

  function renderChips() {
    // Scope chips
    scopeGroup.textContent = '';
    const bFeat = el('button', 'v2-chip', tr('passportFeaturedOnly'));
    bFeat.type = 'button';
    bFeat.setAttribute('aria-pressed', String(scopeFeaturedOnly));
    bFeat.addEventListener('click', () => {
      scopeFeaturedOnly = true;
      renderPassport();
    });
    const bAll = el('button', 'v2-chip', tr('passportAllSights'));
    bAll.type = 'button';
    bAll.setAttribute('aria-pressed', String(!scopeFeaturedOnly));
    bAll.addEventListener('click', () => {
      scopeFeaturedOnly = false;
      renderPassport();
    });
    scopeGroup.append(bFeat, bAll);

    // Visited filter chips
    filterGroup.textContent = '';
    for (const [id, key] of [
      ['all', 'passportFilterAll'],
      ['unvisited', 'passportFilterUnvisited'],
      ['visited', 'passportFilterVisited']
    ]) {
      const btn = el('button', 'v2-chip', tr(key));
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(visitedFilter === id));
      btn.addEventListener('click', () => {
        visitedFilter = id;
        renderPassport();
      });
      filterGroup.append(btn);
    }

    // Category chips
    categoryGroup.textContent = '';
    for (const [id, key] of [
      ['all', 'catAll'],
      ['bridge', 'catBridge'],
      ['monument', 'catMonument'],
      ['district', 'catDistrict'],
      ['coast', 'catCoast'],
      ['viewpoint', 'catViewpoint']
    ]) {
      const btn = el('button', 'v2-chip', tr(key));
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(categoryFilter === id));
      btn.addEventListener('click', () => {
        categoryFilter = id;
        renderPassport();
      });
      categoryGroup.append(btn);
    }

    // Approach camera presets
    presetGroup.textContent = '';
    const pLbl = el('span', 'v2-lm-meta', `${tr('presetLabel')}:`);
    presetGroup.append(pLbl);
    for (const p of CAMERA_PRESETS) {
      const btn = el('button', 'v2-chip', tr(p.labelKey));
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(passport.lastPreset === p.id));
      btn.addEventListener('click', () => {
        store.setPreset(p.id);
        passport = store.getPassport();
        renderPassport();
      });
      presetGroup.append(btn);
    }
  }

  function renderPassport() {
    passport = store.getPassport();
    const stats = store.getStats();
    passportH2.textContent = tr('passportTitle');
    passportSub.textContent = tr('passportSubtitle');
    passportCloseBtn.setAttribute('aria-label', tr('closeAria'));
    passportBadge.textContent = tr('passportProgress', stats);
    renderChips();

    const game = getGame();
    const px = game?.flight ? game.flight.pos.x : -2650;
    const pz = game?.flight ? game.flight.pos.z : 520;
    const pyaw = game?.flight ? game.flight.yaw : 0;

    const list = LANDMARKS.filter(lm => {
      if (scopeFeaturedOnly && !lm.featured) return false;
      if (categoryFilter !== 'all' && lm.category !== categoryFilter) return false;
      const isVis = !!passport.visited[lm.id];
      if (visitedFilter === 'visited' && !isVis) return false;
      if (visitedFilter === 'unvisited' && isVis) return false;
      return true;
    });

    passportGrid.textContent = '';
    for (const lm of list) {
      const isVis = !!passport.visited[lm.id];
      const isTracked = passport.activeTargetId === lm.id;
      const loc = lm[prefs.lang] || lm.en;
      const nav = computeBearingAndDistance(px, pz, pyaw, lm.x, lm.z);

      const card = el('article', `v2-lm-card${isVis ? ' visited' : ''}`);
      const top = el('div', 'v2-lm-top');
      const titles = el('div');
      const h3 = el('h3', null, loc.name);
      const distEl = el('div', 'v2-lm-district', loc.district);
      titles.append(h3, distEl);

      const stamp = el('span', `v2-stamp ${isVis ? 'done' : 'todo'}`, isVis ? tr('visitedBadge') : tr('unvisitedBadge'));
      top.append(titles, stamp);

      const note = el('p', 'v2-lm-note', loc.note);
      const meta = el(
        'div',
        'v2-lm-meta',
        `${tr('compassDistance')}: ${formatDistance(nav.distanceMeters, prefs.lang)} · ${tr('compassBearing')}: ${tr(nav.cardinalKey)}`
      );

      const actions = el('div', 'v2-lm-actions');
      const trackBtn = el(
        'button',
        `v2-btn-sm${isTracked ? ' active-track' : ''}`,
        isTracked ? tr('trackingBtn') : tr('trackBtn')
      );
      trackBtn.type = 'button';
      trackBtn.addEventListener('click', () => {
        const nextId = passport.activeTargetId === lm.id ? null : lm.id;
        store.setActiveTarget(nextId);
        passport = store.getPassport();
        if (nextId) {
          game?.ui?.showToast(tr('trackingToast', { name: loc.name }), 2600);
        }
        updateBearingHud();
        renderPassport();
      });

      const tpBtn = el('button', 'v2-btn-sm primary', tr('teleportBtn'));
      tpBtn.type = 'button';
      tpBtn.addEventListener('click', () => {
        teleportToLandmark(lm);
      });

      actions.append(trackBtn, tpBtn);
      card.append(top, note, meta, actions);
      passportGrid.append(card);
    }
  }

  function renderStudio() {
    studioH2.textContent = tr('perfModalTitle');
    studioCloseBtn.setAttribute('aria-label', tr('closeAria'));
    perfSecH3.textContent = tr('perfModeLabel');
    statFpsLabel.textContent = tr('perfLiveFps');
    statDprLabel.textContent = tr('perfLiveDpr');
    statScaleLabel.textContent = tr('perfLiveScale');
    statBloomLabel.textContent = tr('perfLiveBloom');

    statFpsVal.textContent = String(scaler.fps);
    const effectiveDpr = Math.min(window.devicePixelRatio || 1, scaler.maxPr);
    statDprVal.textContent = `${effectiveDpr.toFixed(2)}x`;
    statScaleVal.textContent = `${Math.round(scaler.scale * 100)}%`;
    statBloomVal.textContent = scaler.bloomOn ? tr('perfOn') : tr('perfOff');

    qualityChips.textContent = '';
    for (const [id, key] of [
      ['auto', 'perfModeAuto'],
      ['eco60', 'perfModeEco'],
      ['balanced', 'perfModeBalanced'],
      ['crisp', 'perfModeCrisp']
    ]) {
      const btn = el('button', 'v2-chip', tr(key));
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(prefs.qualityMode === id));
      btn.addEventListener('click', () => {
        store.setQualityMode(id);
        prefs = store.getPrefs();
        applyQualityToGame();
        updateAllUiText();
        renderStudio();
      });
      qualityChips.append(btn);
    }

    const descMap = {
      auto: 'perfDescAuto',
      eco60: 'perfDescEco',
      balanced: 'perfDescBalanced',
      crisp: 'perfDescCrisp'
    };
    perfDesc.textContent = tr(descMap[prefs.qualityMode] || 'perfDescAuto');

    cardSecH3.textContent = tr('postcardTitle');
    frameChips.textContent = '';
    for (const [id, key] of [
      ['vintage', 'postcardFrameVintage'],
      ['minimal', 'postcardFrameMinimal'],
      ['none', 'postcardFrameNone']
    ]) {
      const btn = el('button', 'v2-chip', tr(key));
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(prefs.postcardFrame === id));
      btn.addEventListener('click', () => {
        store.setPostcardFrame(id);
        prefs = store.getPrefs();
        renderStudio();
      });
      frameChips.append(btn);
    }
    exportBtn.textContent = tr('postcardExportBtn');
  }

  function teleportToLandmark(lm) {
    const game = getGame();
    if (!game) return;
    const terrainY = typeof game.heightAt === 'function' ? game.heightAt(lm.x, lm.z) : null;
    const pose = computeTeleportPose(lm, passport.lastPreset, terrainY);

    if (game.state === 'title') {
      game.takeOff?.();
    } else if (game.state !== 'flying') {
      game.setState?.('flying');
    }

    game.tp(pose.x, pose.y, pose.z, pose.yaw, pose.pitch);
    game.setFov?.(pose.fov);
    store.setActiveTarget(lm.id);
    passport = store.getPassport();
    closeModal();

    const loc = lm[prefs.lang] || lm.en;
    game.ui?.showToast(tr('teleportedToast', { name: loc.name }), 3000);
    updateBearingHud();
  }

  function findNearestLandmarkName(px, pz) {
    let best = null;
    let bestD = 550;
    for (const lm of LANDMARKS) {
      const d = Math.hypot(px - lm.x, pz - lm.z);
      if (d < bestD) {
        bestD = d;
        best = lm;
      }
    }
    if (!best && passport.activeTargetId) {
      best = LANDMARK_MAP.get(passport.activeTargetId) || null;
    }
    if (!best) return '';
    return (best[prefs.lang] || best.en).name;
  }

  function exportPostcardPng() {
    const game = getGame();
    const fallbackCanvas = document.getElementById('scene');
    if (!fallbackCanvas) return;

    const doComposeAndSave = (canvasEl) => {
      try {
        const px = game?.flight ? game.flight.pos.x : 0;
        const pz = game?.flight ? game.flight.pos.z : 0;
        const agl = game?.flight ? game.flight.agl : null;
        const caption = findNearestLandmarkName(px, pz);
        const composed = composePostcardCanvas(canvasEl, {
          frameStyle: prefs.postcardFrame,
          title: 'Cozy Lisbon',
          subtitle: tr('postcardStampSub'),
          caption,
          altitudeMeters: agl
        });
        const dataUrl = triggerPngDownload(composed, formatPostcardFilename());
        window.__cozyCompanion.lastPostcard = {
          width: composed.width,
          height: composed.height,
          frameStyle: prefs.postcardFrame,
          bytes: dataUrl.length
        };
        game?.sound?.shutter?.();
        game?.ui?.showToast(tr('postcardSavedToast'), 2600);
      } catch {
        game?.ui?.showToast(tr('postcardErrorToast'), 2600);
      }
    };

    if (game && typeof game.captureFrame === 'function' && !game.hibernated) {
      game.captureFrame(doComposeAndSave);
    } else {
      doComposeAndSave(fallbackCanvas);
    }
  }

  function openModal(name) {
    activeModal = name;
    passportSheet.classList.toggle('open', name === 'passport');
    studioSheet.classList.toggle('open', name === 'studio');
    const game = getGame();
    if (game?.input) {
      game.input.enabled = false;
      game.input.release?.();
    }
    if (name === 'passport') renderPassport();
    if (name === 'studio') renderStudio();
  }

  function closeModal() {
    activeModal = null;
    passportSheet.classList.remove('open');
    studioSheet.classList.remove('open');
    const game = getGame();
    if (game?.input) {
      game.input.enabled = game.state === 'flying';
    }
  }

  function toggleLanguage() {
    const next = prefs.lang === 'en' ? 'zh' : 'en';
    store.setLang(next);
    prefs = store.getPrefs();
    updateAllUiText();
    if (activeModal === 'passport') renderPassport();
    if (activeModal === 'studio') renderStudio();
  }

  function updateBearingHud() {
    const game = getGame();
    const isFlying = game?.state === 'flying';
    const target = passport.activeTargetId ? LANDMARK_MAP.get(passport.activeTargetId) : null;
    if (!isFlying || !target || !game?.flight) {
      bearingBar.classList.add('v2-hidden');
      return;
    }
    bearingBar.classList.remove('v2-hidden');
    const loc = target[prefs.lang] || target.en;
    const nav = computeBearingAndDistance(
      game.flight.pos.x,
      game.flight.pos.z,
      game.flight.yaw,
      target.x,
      target.z
    );
    const deg = Math.round((nav.relativeRad * 180) / Math.PI);
    bearingArrow.style.transform = `rotate(${deg}deg)`;
    bearingName.textContent = loc.name;
    bearingMeta.textContent = `${formatDistance(nav.distanceMeters, prefs.lang)} · ${tr(nav.cardinalKey)} · ${Math.round(game.flight.agl)}${tr('compassMeters')}`;
    bearingClearBtn.textContent = tr('compassClearTarget');
  }

  function updateAllUiText() {
    const stats = store.getStats();
    titleLangBtn.textContent = tr('langToggleLabel');
    titleLangBtn.setAttribute('aria-label', tr('langSwitchAria'));
    titlePerfBtn.textContent = `${tr('dockQuality')}: ${scaler.fps} FPS`;

    dockPassportBtn.textContent = `${tr('dockPassport')} (${stats.visited}/${stats.total})`;
    dockPostcardBtn.textContent = tr('dockPostcard');
    dockPerfText.textContent = `${scaler.fps} FPS`;
    fpsDot.className = `v2-fps-dot${scaler.fps < 32 ? ' low' : scaler.fps < 48 ? ' warn' : ''}`;
    dockLangBtn.textContent = tr('dockLang');
    dockLangBtn.setAttribute('aria-label', tr('langSwitchAria'));

    syncBaseGameLocale();
    updateBearingHud();
  }

  function updateStateVisibility() {
    const uiRoot = document.getElementById('ui');
    const game = getGame();
    const state = game?.state || uiRoot?.dataset?.state || 'loading';
    const nohud = uiRoot?.classList.contains('nohud');
    titleBar.classList.toggle('v2-hidden', state !== 'title');
    dock.classList.toggle('v2-hidden', state !== 'flying' || !!nohud);
    if (state !== 'flying' || nohud) {
      bearingBar.classList.add('v2-hidden');
    }
    if (state !== lastKnownGameState) {
      lastKnownGameState = state;
      syncBaseGameLocale();
    }
  }

  // Event bindings
  titleLangBtn.addEventListener('click', toggleLanguage);
  dockLangBtn.addEventListener('click', toggleLanguage);
  titlePerfBtn.addEventListener('click', () => openModal('studio'));
  dockPerfBtn.addEventListener('click', () => openModal('studio'));
  dockPassportBtn.addEventListener('click', () => openModal('passport'));
  dockPostcardBtn.addEventListener('click', exportPostcardPng);
  exportBtn.addEventListener('click', exportPostcardPng);

  bearingClearBtn.addEventListener('click', () => {
    store.setActiveTarget(null);
    passport = store.getPassport();
    updateBearingHud();
  });

  passportCloseBtn.addEventListener('click', closeModal);
  studioCloseBtn.addEventListener('click', closeModal);
  passportSheet.addEventListener('click', e => {
    if (e.target === passportSheet) closeModal();
  });
  studioSheet.addEventListener('click', e => {
    if (e.target === studioSheet) closeModal();
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', e => {
    if (e.repeat) return;
    if (e.code === 'Escape' && activeModal) {
      e.stopPropagation();
      closeModal();
      return;
    }
    const game = getGame();
    if (!game || game.state === 'loading') return;
    if (e.code === 'KeyK') {
      if (activeModal === 'passport') closeModal();
      else openModal('passport');
    } else if (e.code === 'KeyG' && (game.state === 'flying' || game.state === 'pause')) {
      exportPostcardPng();
    }
  }, true);

  // P0: Background tab visibilitychange hibernation & audio mute guard
  document.addEventListener('visibilitychange', () => {
    const game = getGame();
    if (!game) return;
    if (document.hidden) {
      game.hibernated = true;
      scaler.paused = true;
      game.sound?.suspend?.(true);
      if (game.state === 'flying' && !window.__director) {
        game.setState?.('pause');
      }
    } else {
      game.hibernated = false;
      scaler.paused = false;
      if (game.sound && !game.sound.muted) {
        game.sound.suspend?.(false);
      }
    }
  });

  // Periodic frame hook for proximity passport stamping, HUD telemetry, and compass updates
  function attachGameLoopHook() {
    const game = getGame();
    if (!game) {
      requestAnimationFrame(attachGameLoopHook);
      return;
    }

    if (game.collect?.found) {
      store.syncFromGameFound(game.collect.found);
      passport = store.getPassport();
    }
    applyQualityToGame();
    updateAllUiText();
    updateStateVisibility();

    game.onFrame = dt => {
      const now = performance.now();
      updateStateVisibility();

      if (game.state === 'flying' && game.flight && now - lastProximityCheck > 380) {
        lastProximityCheck = now;
        if (game.collect?.found) {
          store.syncFromGameFound(game.collect.found);
        }
        const newly = checkLandmarkProximity(
          game.flight.pos.x,
          game.flight.pos.z,
          game.flight.agl,
          LANDMARKS,
          store.getPassport().visited
        );
        for (const id of newly) {
          const isNew = store.markVisited(id, 'flight');
          if (isNew) {
            const lm = LANDMARK_MAP.get(id);
            const loc = lm ? (lm[prefs.lang] || lm.en) : null;
            if (loc) {
              game.ui?.showToast(tr('visitedToast', { name: loc.name }), 3200);
            }
          }
        }
        passport = store.getPassport();
      }

      if (now - lastHudSync > 450) {
        lastHudSync = now;
        updateAllUiText();
        if (activeModal === 'studio') {
          statFpsVal.textContent = String(scaler.fps);
          const effectiveDpr = Math.min(window.devicePixelRatio || 1, scaler.maxPr);
          statDprVal.textContent = `${effectiveDpr.toFixed(2)}x`;
          statScaleVal.textContent = `${Math.round(scaler.scale * 100)}%`;
          statBloomVal.textContent = scaler.bloomOn ? tr('perfOn') : tr('perfOff');
        }
      }
    };
  }

  attachGameLoopHook();

  window.__cozyCompanion = {
    store,
    scaler,
    landmarks: LANDMARKS,
    toggleLanguage,
    openPassport: () => openModal('passport'),
    openStudio: () => openModal('studio'),
    closeModal,
    teleportTo: id => {
      const lm = LANDMARK_MAP.get(id);
      if (lm) teleportToLandmark(lm);
    },
    exportPostcardPng,
    lastPostcard: null
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCompanion);
} else {
  initCompanion();
}
