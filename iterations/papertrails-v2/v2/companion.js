import { I18N, t, normalizeLang } from './i18n.js';
import {
  CURSOR_MODES,
  QUALITY_MODES,
  loadPreferences,
  savePreference
} from './state.js';
import {
  BIOMES,
  LANDMARKS,
  MILESTONES,
  loadJournalState,
  saveJournalState,
  recordWorldObservation,
  computeJournalProgress
} from './journal.js';
import { createQualityController } from './quality.js';
import {
  buildPostcardMetadata,
  renderPostcardToDataUrl,
  triggerPngDownload
} from './postcard.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

const ICON_PATHS = {
  map: ['M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6z', 'M9 3v15', 'M15 6v15'],
  sun: [
    'M12 12m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0',
    'M12 2v2', 'M12 20v2', 'M4.93 4.93l1.41 1.41', 'M17.66 17.66l1.41 1.41',
    'M2 12h2', 'M20 12h2', 'M4.93 19.07l1.41-1.41', 'M17.66 6.34l1.41-1.41'
  ],
  moon: ['M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z'],
  music: ['M9 18V5l12-2v13', 'M6 18m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0', 'M18 16m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0'],
  volumeOn: ['M11 5L6 9H2v6h4l5 4V5z', 'M15.54 8.46a5 5 0 0 1 0 7.07', 'M19.07 4.93a10 10 0 0 1 0 14.14'],
  volumeOff: ['M11 5L6 9H2v6h4l5 4V5z', 'M23 9l-6 6', 'M17 9l6 6'],
  camera: ['M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z', 'M12 13m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0'],
  journal: ['M4 19.5A2.5 2.5 0 0 1 6.5 17H20', 'M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z', 'M8 7h8', 'M8 11h6'],
  postcard: ['M3 5h18v14H3z', 'M3 15l5-5 4 4 3-3 6 4', 'M16 9m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0'],
  quality: ['M13 2L3 14h9l-1 8 10-12h-9l1-8z'],
  cursor: ['M4 3l14 7-6 2.5L9.5 19z'],
  lang: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z', 'M2 12h20', 'M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z'],
  close: ['M18 6L6 18', 'M6 6l12 12']
};

function createIcon(name) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const paths = ICON_PATHS[name] || ICON_PATHS.map;
  for (const d of paths) {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
  }
  return svg;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function initCompanion() {
  if (typeof document === 'undefined' || document.getElementById('ptv2-root')) return;

  const prefs = loadPreferences();
  let lang = prefs.lang;
  let cursorMode = prefs.cursor;
  let postcardStamp = prefs.postcardStamp;
  let journalState = loadJournalState();
  let journalOpen = false;
  let activeTab = 'biomes';
  let userPaused = false;
  let hiddenPaused = false;
  let api = window.__PAPERTRAILS_V2__ || null;

  const qualityCtrl = createQualityController({ mode: prefs.quality });

  function applyCursorMode(mode) {
    cursorMode = mode;
    document.body.dataset.ptv2Cursor = mode;
    savePreference('cursor', mode);
  }
  applyCursorMode(cursorMode);

  // Build root container
  const root = el('div', 'ptv2-root');
  root.id = 'ptv2-root';

  // Topbar
  const topbar = el('div', 'ptv2-topbar');
  const pill = el('div', 'ptv2-pill');
  const biomeSwatch = el('span', 'ptv2-swatch');
  const biomeLabel = el('span', 'ptv2-biome-name');
  const sep1 = el('span', 'ptv2-sep', '·');
  const statTiles = el('span', 'ptv2-stat');
  const sep2 = el('span', 'ptv2-sep ptv2-hide-sm', '·');
  const statLanterns = el('span', 'ptv2-stat ptv2-hide-sm');
  const sep3 = el('span', 'ptv2-sep ptv2-hide-sm', '·');
  const statFps = el('span', 'ptv2-stat ptv2-hide-sm');

  pill.append(biomeSwatch, biomeLabel, sep1, statTiles, sep2, statLanterns, sep3, statFps);

  const topActions = el('div', 'ptv2-top-actions');
  const btnQuality = el('button', 'ptv2-btn');
  btnQuality.type = 'button';
  const btnCursor = el('button', 'ptv2-btn');
  btnCursor.type = 'button';
  const btnLang = el('button', 'ptv2-btn');
  btnLang.type = 'button';
  topActions.append(btnQuality, btnCursor, btnLang);

  topbar.append(pill, topActions);

  // Bottom quick-action dock
  const dock = el('div', 'ptv2-dock');
  const btnMap = el('button', 'ptv2-btn');
  const btnNight = el('button', 'ptv2-btn');
  const btnMusic = el('button', 'ptv2-btn');
  const btnMute = el('button', 'ptv2-btn');
  const btnView = el('button', 'ptv2-btn');
  const btnJournal = el('button', 'ptv2-btn');
  const btnPostcard = el('button', 'ptv2-btn is-accent');
  for (const b of [btnMap, btnNight, btnMusic, btnMute, btnView, btnJournal, btnPostcard]) {
    b.type = 'button';
    dock.appendChild(b);
  }

  // Toast stack
  const toastStack = el('div', 'ptv2-toast-stack');

  // Background pause banner
  const pauseBanner = el('div', 'ptv2-pause-banner');
  const pauseText = el('span');
  const pauseResumeBtn = el('button', 'ptv2-btn');
  pauseResumeBtn.type = 'button';
  pauseBanner.append(pauseText, pauseResumeBtn);

  // Journal modal
  const modalBackdrop = el('div', 'ptv2-modal-backdrop');
  modalBackdrop.setAttribute('role', 'dialog');
  modalBackdrop.setAttribute('aria-modal', 'true');
  const modal = el('div', 'ptv2-modal');

  const modalHeader = el('div', 'ptv2-modal-header');
  const modalTitleWrap = el('div');
  const modalTitle = el('h2', 'ptv2-modal-title');
  const modalSub = el('p', 'ptv2-modal-sub');
  modalTitleWrap.append(modalTitle, modalSub);
  const btnCloseModal = el('button', 'ptv2-btn');
  btnCloseModal.type = 'button';
  modalHeader.append(modalTitleWrap, btnCloseModal);

  const modalTabs = el('div', 'ptv2-modal-tabs');
  const tabBtns = {};
  for (const tabKey of ['biomes', 'landmarks', 'milestones', 'controls']) {
    const b = el('button', 'ptv2-tab');
    b.type = 'button';
    b.addEventListener('click', () => {
      activeTab = tabKey;
      renderJournalBody();
      renderTexts();
    });
    tabBtns[tabKey] = b;
    modalTabs.appendChild(b);
  }

  const progressWrap = el('div', 'ptv2-progress-wrap');
  const progressText = el('span');
  const progressBar = el('div', 'ptv2-progress-bar');
  const progressFill = el('div', 'ptv2-progress-fill');
  progressBar.appendChild(progressFill);
  progressWrap.append(progressText, progressBar);
  modalTabs.appendChild(progressWrap);

  const modalBody = el('div', 'ptv2-modal-body');

  const modalFooter = el('div', 'ptv2-modal-footer');
  const stampLabel = el('label', 'ptv2-checkbox');
  const stampCheckbox = document.createElement('input');
  stampCheckbox.type = 'checkbox';
  stampCheckbox.checked = postcardStamp;
  stampCheckbox.addEventListener('change', () => {
    postcardStamp = stampCheckbox.checked;
    savePreference('postcardStamp', postcardStamp);
  });
  const stampText = el('span');
  stampLabel.append(stampCheckbox, stampText);

  const btnExportModal = el('button', 'ptv2-btn is-accent');
  btnExportModal.type = 'button';
  btnExportModal.addEventListener('click', () => handlePostcardExport());
  modalFooter.append(stampLabel, btnExportModal);

  modal.append(modalHeader, modalTabs, modalBody, modalFooter);
  modalBackdrop.appendChild(modal);
  modalBackdrop.addEventListener('click', ev => {
    if (ev.target === modalBackdrop) setJournalOpen(false);
  });

  root.append(topbar, toastStack, pauseBanner, dock, modalBackdrop);
  document.body.appendChild(root);

  function setButtonVisual(btn, iconName, label, badge = '', active = false, tooltip = '') {
    btn.replaceChildren(createIcon(iconName), el('span', '', label));
    if (badge) {
      btn.appendChild(el('span', 'ptv2-badge', badge));
    }
    btn.classList.toggle('is-active', !!active);
    if (tooltip) btn.title = tooltip;
  }

  function showToast(kindLabel, titleLabel, thumbDataUrl = null) {
    const card = el('div', 'ptv2-toast');
    card.append(
      el('div', 'ptv2-toast-kind', kindLabel),
      el('div', 'ptv2-toast-title', titleLabel)
    );
    if (thumbDataUrl) {
      const img = document.createElement('img');
      img.className = 'ptv2-postcard-thumb';
      img.src = thumbDataUrl;
      img.alt = titleLabel;
      card.appendChild(img);
    }
    toastStack.appendChild(card);
    while (toastStack.children.length > 3) {
      toastStack.firstElementChild.remove();
    }
    setTimeout(() => {
      card.remove();
    }, thumbDataUrl ? 5200 : 3400);
  }

  function renderJournalBody() {
    modalBody.replaceChildren();
    const prog = computeJournalProgress(journalState);
    progressText.textContent = `${t(lang, 'progressLabel')} ${prog.percent}%`;
    progressFill.style.width = `${prog.percent}%`;

    if (activeTab === 'biomes') {
      const grid = el('div', 'ptv2-grid');
      for (const b of BIOMES) {
        const visited = !!journalState.biomes[b.id];
        const card = el('div', `ptv2-card${visited ? '' : ' is-locked'}`);
        const top = el('div', 'ptv2-card-top');
        const title = el('div', 'ptv2-card-title');
        const sw = el('span', 'ptv2-swatch');
        sw.style.background = b.swatch;
        title.append(sw, el('span', '', t(lang, `biome_${b.id}_name`)));
        const chip = el('span', `ptv2-chip${visited ? ' is-done' : ''}`, t(lang, visited ? 'visitedBadge' : 'unvisitedBadge'));
        top.append(title, chip);

        const mood = el('div', 'ptv2-card-desc', t(lang, `biome_${b.id}_mood`));
        const flora = el('div', 'ptv2-card-desc', t(lang, `biome_${b.id}_flora`));
        const scrap = el('div', 'ptv2-card-desc', `${t(lang, 'statsScraps')}: ${t(lang, `biome_${b.id}_scrap`)}`);
        card.append(top, mood, flora, scrap);
        grid.appendChild(card);
      }
      modalBody.appendChild(grid);
      return;
    }

    if (activeTab === 'landmarks') {
      const grid = el('div', 'ptv2-grid');
      for (const lm of LANDMARKS) {
        const spotted = !!journalState.landmarks[lm.id];
        const card = el('div', `ptv2-card${spotted ? '' : ' is-locked'}`);
        const top = el('div', 'ptv2-card-top');
        const title = el('div', 'ptv2-card-title', t(lang, `lm_${lm.id}`));
        const chip = el('span', `ptv2-chip${spotted ? ' is-done' : ''}`, t(lang, spotted ? 'discoveredBadge' : 'undiscoveredBadge'));
        top.append(title, chip);
        const biomeTag = el('div', 'ptv2-card-desc', t(lang, `biome_${lm.biome}_name`));
        card.append(top, biomeTag);
        grid.appendChild(card);
      }
      modalBody.appendChild(grid);
      return;
    }

    if (activeTab === 'milestones') {
      const grid = el('div', 'ptv2-grid');
      for (const ms of MILESTONES) {
        const unlocked = !!journalState.milestones[ms.id];
        const card = el('div', `ptv2-card${unlocked ? '' : ' is-locked'}`);
        const top = el('div', 'ptv2-card-top');
        const title = el('div', 'ptv2-card-title', t(lang, `ms_${ms.id}_title`));
        const chip = el('span', `ptv2-chip${unlocked ? ' is-done' : ''}`, t(lang, unlocked ? 'unlockedBadge' : 'lockedBadge'));
        top.append(title, chip);
        const desc = el('div', 'ptv2-card-desc', t(lang, `ms_${ms.id}_desc`));
        card.append(top, desc);
        grid.appendChild(card);
      }
      modalBody.appendChild(grid);
      return;
    }

    // Guide / Controls tab
    const intro = el('p', 'ptv2-card-desc', t(lang, 'guideIntro'));
    intro.style.fontSize = '13.5px';
    const hCtrl = el('h3', '', t(lang, 'guideControlsTitle'));
    hCtrl.style.margin = '12px 0 6px';
    hCtrl.style.fontSize = '14px';
    const list = el('ul', 'ptv2-guide-list');
    const items = I18N[normalizeLang(lang)].guideItems || [];
    for (const item of items) {
      list.appendChild(el('li', '', item));
    }
    const hKeep = el('h3', '', t(lang, 'guideKeepsakesTitle'));
    hKeep.style.margin = '10px 0 6px';
    hKeep.style.fontSize = '14px';
    const pKeep = el('p', 'ptv2-card-desc', t(lang, 'guideKeepsakesBody'));
    pKeep.style.fontSize = '13px';
    modalBody.append(intro, hCtrl, list, hKeep, pKeep);
  }

  function renderTexts() {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    const hintEl = document.getElementById('hint');
    if (hintEl) hintEl.textContent = t(lang, 'hint');

    const world = api ? api.getWorldState() : {
      biome: 'heartland',
      night: false,
      musicOn: true,
      muted: false,
      mapOpen: false,
      camera: 'journey',
      summary: { cells: 0, lanterns: 0, scraps: {} }
    };

    const biomeObj = BIOMES.find(b => b.id === world.biome) || BIOMES[0];
    biomeSwatch.style.background = biomeObj.swatch;
    biomeLabel.textContent = t(lang, `biome_${biomeObj.id}_name`);

    const cells = world.summary ? world.summary.cells : 0;
    const lanterns = world.summary ? world.summary.lanterns : 0;
    statTiles.textContent = `${t(lang, 'statsCells')} ${cells}`;
    statLanterns.textContent = `${t(lang, 'statsLanterns')} ${lanterns}`;
    statFps.textContent = `${Math.round(qualityCtrl.getAvgFps())} ${t(lang, 'statsFps')}`;

    const qSettings = qualityCtrl.getSettings();
    setButtonVisual(btnQuality, 'quality', t(lang, `qual_${qSettings.mode}`), qSettings.mode === 'auto' ? t(lang, `qual_${qSettings.quality}`) : '', false, t(lang, 'tipQuality'));
    setButtonVisual(btnCursor, 'cursor', t(lang, `cur_${cursorMode}`), '', false, t(lang, 'tipCursor'));
    setButtonVisual(btnLang, 'lang', t(lang, 'btnLang'), '', false, t(lang, 'tipLang'));

    setButtonVisual(btnMap, 'map', t(lang, 'btnMap'), '', world.mapOpen, t(lang, 'tipMap'));
    setButtonVisual(btnNight, world.night ? 'moon' : 'sun', t(lang, world.night ? 'btnNight' : 'btnDay'), '', world.night, t(lang, 'tipDayNight'));
    setButtonVisual(btnMusic, 'music', t(lang, 'btnMusic'), '', world.musicOn && !world.muted, t(lang, 'tipMusic'));
    setButtonVisual(btnMute, world.muted ? 'volumeOff' : 'volumeOn', t(lang, world.muted ? 'btnMuted' : 'btnSound'), '', world.muted, t(lang, 'tipMute'));
    setButtonVisual(btnView, 'camera', t(lang, 'btnView'), t(lang, `cam_${world.camera || 'journey'}`), false, t(lang, 'tipView'));

    const prog = computeJournalProgress(journalState);
    setButtonVisual(btnJournal, 'journal', t(lang, 'btnJournal'), `${prog.percent}%`, journalOpen, t(lang, 'tipJournal'));
    setButtonVisual(btnPostcard, 'postcard', t(lang, 'btnPostcard'), '', false, t(lang, 'tipPostcard'));

    // Modal labels
    modalTitle.textContent = t(lang, 'journalTitle');
    modalSub.textContent = t(lang, 'journalSubtitle');
    setButtonVisual(btnCloseModal, 'close', t(lang, 'closeLabel'));
    tabBtns.biomes.textContent = t(lang, 'tabBiomes');
    tabBtns.landmarks.textContent = t(lang, 'tabLandmarks');
    tabBtns.milestones.textContent = t(lang, 'tabMilestones');
    tabBtns.controls.textContent = t(lang, 'tabControls');

    tabBtns.biomes.classList.toggle('is-active', activeTab === 'biomes');
    tabBtns.landmarks.classList.toggle('is-active', activeTab === 'landmarks');
    tabBtns.milestones.classList.toggle('is-active', activeTab === 'milestones');
    tabBtns.controls.classList.toggle('is-active', activeTab === 'controls');

    stampText.textContent = t(lang, 'stampOption');
    stampLabel.title = t(lang, 'tipStampToggle');
    setButtonVisual(btnExportModal, 'postcard', t(lang, 'exportPostcardNow'));

    pauseText.textContent = t(lang, 'pausedBanner');
    pauseResumeBtn.textContent = t(lang, 'btnResume');
  }

  function setJournalOpen(open) {
    journalOpen = !!open;
    modalBackdrop.classList.toggle('is-open', journalOpen);
    if (journalOpen) renderJournalBody();
    renderTexts();
  }

  function applyQualitySettings(settings) {
    if (!api) return;
    api.setQuality(settings.quality, settings.dprCap);
  }

  function recordAndNotify(extraObs = {}) {
    if (!api && !extraObs.postcardExported) return;
    const world = api ? api.getWorldState() : {};
    const scrapsMap = world.summary && world.summary.scraps ? world.summary.scraps : {};
    const totalScraps = Object.values(scrapsMap).reduce((sum, n) => sum + (Number(n) || 0), 0);
    const { state, changed, newlyUnlocked } = recordWorldObservation(journalState, {
      biome: world.biome,
      tileModel: world.tileModel,
      night: world.night,
      cells: world.summary ? world.summary.cells : 0,
      lanterns: world.summary ? world.summary.lanterns : 0,
      scraps: totalScraps,
      moved: (world.time || 0) > 0.5,
      ...extraObs
    });
    if (changed) {
      journalState = state;
      saveJournalState(journalState);
      if (journalOpen) renderJournalBody();
    }
    for (const item of newlyUnlocked) {
      if (item.type === 'biome') {
        showToast(t(lang, 'toastBiome'), t(lang, `biome_${item.id}_name`));
      } else if (item.type === 'landmark') {
        showToast(t(lang, 'toastLandmark'), t(lang, `lm_${item.id}`));
      } else if (item.type === 'milestone') {
        showToast(t(lang, 'toastMilestone'), t(lang, `ms_${item.id}_title`));
      }
    }
  }

  async function handlePostcardExport() {
    if (!api || typeof api.captureCanvasDataUrl !== 'function') {
      showToast(t(lang, 'btnPostcard'), t(lang, 'postcardFailed'));
      return;
    }
    try {
      const world = api.getWorldState();
      const rawUrl = api.captureCanvasDataUrl();
      const meta = buildPostcardMetadata({
        biome: world.biome || 'heartland',
        night: !!world.night,
        cells: world.summary ? world.summary.cells : 0,
        lanterns: world.summary ? world.summary.lanterns : 0,
        seed: world.seed || 7,
        lang,
        withStamp: postcardStamp
      });
      const finalUrl = await renderPostcardToDataUrl(rawUrl, meta);
      triggerPngDownload(finalUrl, meta.filename);
      recordAndNotify({ postcardExported: true });
      showToast(t(lang, 'btnPostcard'), t(lang, 'postcardSaved'), finalUrl);
      renderTexts();
    } catch {
      showToast(t(lang, 'btnPostcard'), t(lang, 'postcardFailed'));
    }
  }

  // Wire UI buttons
  btnMap.addEventListener('click', () => {
    if (!api) return;
    api.toggleMap();
    api.dismissHint();
    renderTexts();
  });

  btnNight.addEventListener('click', () => {
    if (!api) return;
    api.toggleNight();
    recordAndNotify();
    renderTexts();
  });

  btnMusic.addEventListener('click', () => {
    if (!api) return;
    api.toggleMusic();
    renderTexts();
  });

  btnMute.addEventListener('click', () => {
    if (!api) return;
    api.setMuted(!api.isMuted());
    renderTexts();
  });

  btnView.addEventListener('click', () => {
    if (!api) return;
    if (api.isMapOpen()) api.toggleMap();
    api.nextCamera();
    renderTexts();
  });

  btnJournal.addEventListener('click', () => {
    setJournalOpen(!journalOpen);
  });

  btnCloseModal.addEventListener('click', () => {
    setJournalOpen(false);
  });

  btnPostcard.addEventListener('click', () => {
    handlePostcardExport();
  });

  btnQuality.addEventListener('click', () => {
    const cur = qualityCtrl.getMode();
    const next = QUALITY_MODES[(QUALITY_MODES.indexOf(cur) + 1) % QUALITY_MODES.length];
    const settings = qualityCtrl.setMode(next);
    savePreference('quality', next);
    applyQualitySettings(settings);
    renderTexts();
  });

  btnCursor.addEventListener('click', () => {
    const next = CURSOR_MODES[(CURSOR_MODES.indexOf(cursorMode) + 1) % CURSOR_MODES.length];
    applyCursorMode(next);
    renderTexts();
  });

  btnLang.addEventListener('click', () => {
    lang = lang === 'en' ? 'zh' : 'en';
    savePreference('lang', lang);
    if (journalOpen) renderJournalBody();
    renderTexts();
  });

  pauseResumeBtn.addEventListener('click', () => {
    userPaused = false;
    hiddenPaused = false;
    pauseBanner.classList.remove('is-visible');
    if (api) api.resumeLoop();
    qualityCtrl.resetSamples();
  });

  // Keyboard shortcuts for V2 additions (J = Journal, P = Postcard) + sync on Tab/E/N/M/V
  window.addEventListener('keydown', ev => {
    if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.code === 'KeyJ') {
      ev.preventDefault();
      setJournalOpen(!journalOpen);
    } else if (ev.code === 'KeyP') {
      ev.preventDefault();
      handlePostcardExport();
    } else if (ev.code === 'Escape' && journalOpen) {
      ev.preventDefault();
      setJournalOpen(false);
    } else if (['Tab', 'KeyE', 'KeyN', 'KeyM', 'KeyV'].includes(ev.code)) {
      setTimeout(() => {
        recordAndNotify();
        renderTexts();
      }, 40);
    }
  });

  // visibilitychange background pause guard
  function syncVisibilityPause() {
    if (document.hidden) {
      hiddenPaused = true;
      if (api) api.pauseLoop();
      pauseBanner.classList.add('is-visible');
    } else {
      hiddenPaused = false;
      if (!userPaused) {
        pauseBanner.classList.remove('is-visible');
        if (api) api.resumeLoop();
        qualityCtrl.resetSamples();
      }
    }
  }
  document.addEventListener('visibilitychange', syncVisibilityPause);
  window.addEventListener('blur', () => {
    if (document.hidden) syncVisibilityPause();
  });

  // Adaptive FPS monitor loop (lightweight rAF observer)
  let lastRafTs = 0;
  function fpsTick(ts) {
    if (!document.hidden && !hiddenPaused && !userPaused) {
      if (lastRafTs > 0) {
        const dt = ts - lastRafTs;
        const res = qualityCtrl.recordFrame(dt, ts);
        if (res.changed) {
          applyQualitySettings(res);
          renderTexts();
        }
      }
      lastRafTs = ts;
    } else {
      lastRafTs = 0;
    }
    requestAnimationFrame(fpsTick);
  }
  requestAnimationFrame(fpsTick);

  // Periodic journal + HUD sync (low frequency 400ms)
  setInterval(() => {
    if (document.hidden || !api) return;
    recordAndNotify();
    renderTexts();
  }, 400);

  function attachApi(nextApi) {
    api = nextApi;
    if (!api) return;
    applyQualitySettings(qualityCtrl.getSettings());
    api.onBus('game:explore', () => {
      recordAndNotify();
      renderTexts();
    });
    api.onBus('game:collect', () => {
      recordAndNotify();
      renderTexts();
    });
    api.onBus('game:lantern', () => {
      recordAndNotify();
      renderTexts();
    });
    if (document.hidden) {
      syncVisibilityPause();
    }
    recordAndNotify();
    renderTexts();
  }

  if (api) {
    attachApi(api);
  } else {
    window.addEventListener('papertrails:ready', ev => {
      attachApi(ev.detail || window.__PAPERTRAILS_V2__);
    }, { once: true });
    renderTexts();
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCompanion, { once: true });
  } else {
    initCompanion();
  }
}
