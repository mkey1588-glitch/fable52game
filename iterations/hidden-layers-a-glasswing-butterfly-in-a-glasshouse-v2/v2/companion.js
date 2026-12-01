import { I18N, translateCaption, t } from './i18n.js';
import {
  STORAGE_KEYS,
  LAYER_IDS,
  LAYER_CHECKPOINTS,
  QUALITY_PRESETS,
  clamp,
  normalizeQualityTier,
  normalizeLang,
  safeLoadJson,
  safeSaveJson,
  sanitizeSettings,
  createProgressState,
  markLayerVisited,
  countVisitedLayers,
  parseWingCells,
  countLitCells,
  layerCellCount,
  applyQualityToPost,
  computeGlideProgress,
  formatSpecimenMetadata
} from './state.js';

const WING_SVG = {
  w: 33.03,
  h: 30.36,
  outline: [
    'M4.76 12.76L5.05 12.16L5.98 11.16L7 10.23L8.63 8.98L10.9 7.44L13.86 5.69L16.88 4.07L19.99 2.61L22.53 1.59L24.5 0.97L26.51 0.52L27.87 0.4L29.24 0.48L30.58 0.78L31.21 1.06L31.78 1.43L32.26 1.93L32.57 2.53L32.63 3.21L32.46 3.87L32.11 4.46L28.7 7.84L24.62 12.49L23.61 13.41L22.4 14.04L21.74 14.22L20.37 14.33L12.83 13.94L8.05 13.47L5.34 13.04Z',
    'M4.66 14.16L5.21 13.96L5.8 13.93L8.17 14.03L9.92 14.35L11.64 14.83L13.3 15.48L14.88 16.3L16.38 17.26L18.24 18.73L19.48 20.01L20.16 20.98L20.7 22.04L21.04 23.17L21.1 24.36L20.88 25.52L20.4 26.6L19.69 27.56L19.28 27.98L18.33 28.7L16.73 29.46L15.58 29.77L14.41 29.93L13.22 29.96L12.04 29.88L9.7 29.44L8.57 29.08L6.94 28.37L5.44 27.41L3.12 25.57L1.82 24.35L1.05 23.45L0.52 22.39L0.4 21.81L0.42 21.22L0.78 20.09L1.3 19.02L2.63 17.06L3.76 15.68L4.28 14.62Z'
  ],
  veins:
    'M5.24 12.14L8.82 9.41L16.25 4.59 M5.33 12.35L8.96 9.78L11.59 8.26L14.3 6.85L17.13 5.52L18.55 4.92L20.27 4.37 M15.17 6.42L21.07 2.45 M19.02 4.75L24.67 1.29 M20.27 4.37L22.51 3.23L24.73 2.31 M24.73 2.31L26.36 1.36L27.91 0.7 M24.73 2.31L27.87 1.57L31.08 1.25 M24.73 2.31L28.59 2.32L32.26 2.46 M20.27 4.37L26.95 3.88L28.96 3.9L31.27 4.04 M20.27 4.37L20.4 5.39L20.39 6.47 M20.39 6.47L20.1 8.08L20.15 9.57 M20.39 6.47L17.99 7.62 M20.39 6.47L22.63 6.19L24.01 6.1L29.73 6.14 M20.15 9.57L24.23 8.78L28.06 8.26 M5.45 12.67L9.74 11.79L15.5 10.76L20.15 9.57 M17.72 10.24L21.29 10.11L26.03 10.32 M13.77 11.1L16.25 11.08L18.5 11.26L20.94 11.62L23.85 12.26 M6.59 12.96L13.54 13.07L17.54 13.25L20.05 13.47L22.16 13.88 M5.05 14.32L7.56 15.35L9.52 16.28L11.39 17.26L13.4 18.46 M13.4 18.46L17.81 20.83L19.57 21.96L20.61 22.81 M13.4 18.46L13.23 19.54L12.66 20.49 M12.66 20.49L11.53 21.25L10.21 21.6 M13.23 19.54L15.4 21.16L16.5 22.09L18.51 24.06L20.15 25.88 M12.66 20.49L14.63 23.3L17.78 28.42 M10.21 21.6L14.46 29.63 M5.02 14.73L10.21 21.6 M9.27 20.39L9.85 22.78L10.1 24.17L10.44 27.06L10.53 29.13 M7.71 18.34L7.97 20.8L7.91 23.38L7.51 25.5L6.72 28.01 M4.54 14.88L4.92 17.97L4.92 20.22L4.59 22.79L3.86 25.85 M3.66 16.09L1.64 20.01L1.25 20.92L0.74 22.5',
  cells: [
    'M30.39 5.59L30.63 5.52L31.11 5.12L32.09 4.01L32.24 3.61L32.32 2.72L32.26 2.39L32.08 2.1L31.3 1.43L30.26 0.97L29.42 0.78L28.09 0.65L26.66 0.73L25.84 0.83L25.52 0.96L25.42 1.07L25.45 1.39L26.13 2.98L26.59 3.36L28.27 4.11L28.62 4.36L29.74 4.61L29.97 4.81Z',
    'M29.16 6.9L29.34 6.81L29.91 6.14L29.89 5.67L29.64 5.2L28.39 4.87L26 3.63L25.71 3.68L25.35 3.98L24.46 4.33L22.26 4.42L21.59 4.53L21.33 4.42L20.9 3.71L20.75 3.81L20.52 4.33L20.69 5.96L21.35 6.13L22.68 5.93L25.36 5.79L27.81 5.84L28.74 6.2Z',
    'M24.53 3.82L24.84 3.75L25.5 3.27L25.62 3.02L25.07 1.54L24.76 1.18L24.47 1.15L24.11 1.27L21.31 2.36L21.06 2.55L21.09 2.88L21.37 3.62L21.68 3.98Z',
    'M26.76 9.55L27.04 9.36L27.35 8.88L28.72 7.32L28.61 6.84L28.26 6.57L27.59 6.35L25.13 6.31L22.45 6.44L21.28 6.64L20.74 6.54L20.58 6.67L20.49 8.33L20.53 8.93L20.67 9.09L21.78 9.02L22.31 8.86L22.78 8.84L23.5 8.61L24.79 8.49L25.48 8.32L26.26 8.66Z',
    'M25.56 10.88L26.23 10.24L26.34 9.82L26.03 9.18L25.26 8.84L20.4 9.68L20.64 9.84L21.09 9.88L24.17 9.91L25.2 10.36Z',
    'M18.1 4.82L18.95 4.56L19.46 4.17L19.99 4.06L20.48 3.23L20.43 2.94L20.18 2.82L18.92 3.31L18.81 3.57L18.86 4.21L18.66 4.43L18.17 4.67Z',
    'M24.06 12.54L24.82 11.94L25.14 11.3L24.98 10.88L24.08 10.46L20.56 10.37L19.77 10.06L19.24 10.22L17.95 10.34L16.98 10.76L17.11 10.86L19.92 11.12L23.19 11.79L23.7 12.02Z',
    'M12.24 7.53L12.94 7.32L13.62 6.85L14.89 6.33L15.25 6.02L16.98 5.09L17.64 4.45L18.27 4.11L18.36 3.72L18.22 3.66L17.84 3.92L16.54 4.43L16.02 4.82L14.96 5.28L14.6 5.58L13.73 5.97L13.37 6.28L12.68 6.59L11.73 7.25L11.81 7.46Z',
    'M21.42 14.04L21.94 13.91L23.34 13.29L23.62 12.95L23.63 12.8L23.36 12.45L22.96 12.3L19.7 11.64L16.73 11.36L16.09 11.07L14.01 11.23L12.47 11.56L8.98 12.11L8.26 12.34L7.79 12.36L7.44 12.47L6.89 12.97L7.02 13.06L8.47 13.28L13.81 13.78L14.29 13.74L18.19 14.01Z',
    'M17.56 27.58L18.24 28.18L18.39 28.21L18.8 28.06L19.81 27.19L19.97 26.75L20.41 26.14L20.43 25.71L19.91 25.2L19.16 24.84L17.92 23.84L17.55 23.31L16.03 22.05L15.52 21.4L14.78 21.04L13.54 20.08L13.26 20.11L13.1 20.37L13.13 20.65L16.28 25.44L16.54 25.98Z',
    'M18.27 23.52L19.26 24.38L19.7 24.54L20.47 25.1L20.72 25.07L20.85 24.24L20.8 23.53L20.7 22.83L20.4 22.05L19.14 21.97L18.37 21.38L17.77 21.12L17 20.56L15.65 19.93L14.29 19.14L13.85 19.02L13.67 19.07L13.73 19.59L13.94 19.86L14.72 20.48L15.31 20.74L16.08 21.33L16.46 21.86L17.98 23.12Z',
    'M14.31 29.06L14.68 29.44L15.12 29.61L16.92 29.11L17.73 28.74L17.86 28.54L17 27.64L13.59 22.17L12.75 21.01L12.49 20.94L11.01 21.69L10.84 22.04L11.43 23.4L14.02 28.24Z',
    'M10.09 29.2L11.42 29.56L13 29.69L14.13 29.61L13.75 29.12L13.46 28.3L10.86 23.46L10.21 21.82L10.04 21.69L9.97 21.99L10.18 22.67L10.3 23.66L10.49 24.21L10.85 27.58L10.68 28.31Z',
    'M6.66 27.74L7 28.13L7.9 28.58L8.64 28.86L9.51 29.02L9.78 28.83L10.12 28.37L10.28 27.78L9.92 24.27L9.73 23.72L9.31 21.2L8.91 20.25L8.23 19.46L8.16 19.62L8.34 21.45L8.07 24.46L7.51 26.52L6.79 27.45Z',
    'M7.25 14.85L10.9 16.66L13.79 18.42L16.94 19.99L17.71 20.56L18.31 20.82L19.08 21.41L19.98 21.45L19.77 20.8L18.4 19.1L16.23 17.34L15.63 17.08L14.86 16.52L14.42 16.36L13.96 16.05L11.29 14.97L9.38 14.47L7.51 14.24L7.09 14.26L6.95 14.38Z',
    'M9.72 20.73L10.09 21.09L10.38 21.16L11.08 21.06L11.89 20.69L12.56 20.26L13.03 19.67L13.13 18.55L10.96 17.22L8.86 16.24L8.4 15.93L7.21 15.42L6.78 15.07L6.2 14.24L5.14 14.35L5.16 14.54L5.56 14.92L6.15 15.85L7.89 18.08L8.16 18.77L8.88 19.4L9.47 20.19Z',
    'M3.58 25.51L3.77 25.78L5.78 27.41L6.08 27.53L6.22 27.47L7 26.43L7.48 24.67L7.67 23.37L7.78 21.51L7.57 19.4L7.6 18.97L7.41 18.28L5.59 15.91L5 14.98L4.58 14.73L4.41 14.9L4.34 15.33L5.05 16.11L5.3 18.22L5.23 18.79L5.28 19.64L5.09 21.8L4.55 24.13L3.71 25.21Z',
    'M1.99 24.26L2.83 25.02L3.12 25.14L3.39 24.96L4.05 24.04L4.53 21.86L4.73 19.56L4.66 18.85L4.74 18.28L4.53 16.31L4.4 16.04L4.12 15.82L3.98 15.79L3.71 15.97L2.58 17.37L2.33 17.97L1.51 19.05L0.88 20.54L0.69 21.41L0.78 22.25L1.34 23.48Z',
    'M19.31 9.71L19.74 9.54L19.98 8.88L20.03 6.58L20.14 6.01L20.06 4.78L19.83 4.68L18.16 5.29L17.52 5.36L16.98 5.55L16.46 5.94L15.77 6.25L15.41 6.56L14.14 7.08L13.46 7.55L12.34 7.98L12.01 8.04L11.58 7.97L11.25 7.65L10.78 7.76L8.08 9.67L6.5 10.98L5.3 12.3L5.2 12.54L5.58 12.81L6.14 12.88L6.76 12.33L8.02 11.84L8.49 11.82L9.21 11.59L9.68 11.57L14.23 10.71L15.96 10.63L16.62 10.21L17.09 10.2L18.18 9.82Z'
  ],
  centres: [
    [28.5, 3.1], [24.2, 5.2], [23.4, 3.6], [23.8, 7.5], [23.4, 9.5], [18.9, 4.3],
    [21.2, 10.9], [15.4, 5.7], [16.2, 12.3], [16.4, 23.9], [17.2, 21.6], [13.8, 24.9],
    [11.5, 26.2], [8.9, 24.5], [14, 17.7], [9.8, 18.3], [6.2, 21.4], [3.3, 20.6], [14.7, 8.8]
  ]
};

function createEl(tag, className, text = null) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text != null) el.textContent = text;
  return el;
}

class HiddenLayersCompanion {
  constructor(app) {
    this.app = app;
    this.storage = (() => {
      try {
        return window.localStorage;
      } catch {
        return null;
      }
    })();

    const defaultTier = app.quality?.tier || 'medium';
    this.settings = sanitizeSettings(
      safeLoadJson(this.storage, STORAGE_KEYS.settings, null),
      defaultTier
    );
    this.progress = createProgressState(
      safeLoadJson(this.storage, STORAGE_KEYS.progress, null)
    );

    this.paused = false;
    this.drawerOpen = false;
    this.activeTab = 'layers';
    this.inspectedLayer = app.cur ? app.cur.index : this.progress.activeLayer;
    this.rawCaption = null;
    this.rawSay = null;
    this.lastFps = 60;
    this.lastGlideP = -1;
    this.toastUrl = null;
    this.toastFilename = 'hidden-layers-specimen.png';

    this._installGuardsAndHooks();
    this._buildDom();
    this.applyQuality(this.settings.quality, { persist: false });
    this.applyLanguage(this.settings.lang, { persist: false });
    this._bindEvents();
    this._startSyncLoop();
  }

  _installGuardsAndHooks() {
    const app = this.app;
    const self = this;

    // 1) Wrap post-processor for real-time Quality Scaler DOF/Bloom load control
    if (app.post && typeof app.post.process === 'function') {
      const origProcess = app.post.process.bind(app.post);
      app.post.process = (rt, postCfg, cam, out) => {
        const scaledCfg = applyQualityToPost(postCfg, self.settings.quality);
        return origProcess(rt, scaledCfg, cam, out);
      };
    }

    // 2) Wrap app.frame for document.visibilitychange background pause & delta clamp
    const origFrame = app.frame.bind(app);
    app.frame = (dt) => {
      if (document.hidden || self.paused) return;
      return origFrame(dt);
    };

    // 3) Intercept HUD captions, world titles, speed, coach, and end hints for EN/中文
    const hud = app.hud;
    if (hud) {
      const origSetCaption = hud.setCaption.bind(hud);
      hud.setCaption = (text) => {
        self.rawCaption = text || null;
        return origSetCaption(translateCaption(self.rawCaption, self.settings.lang));
      };

      const origSay = hud.say.bind(hud);
      hud.say = (text, dur = 6) => {
        self.rawSay = text || null;
        return origSay(translateCaption(self.rawSay, self.settings.lang), dur);
      };

      // Support character-level poetic blur reveal for Chinese captions
      const origShowCaption = hud._showCaption.bind(hud);
      hud._showCaption = (text) => {
        if (self.settings.lang !== 'zh' || !text) {
          return origShowCaption(text);
        }
        const normalized = text || null;
        if (normalized === hud._caption) return;
        hud._caption = normalized;
        clearTimeout(hud._capT);
        const capEl = hud.caption;
        const now = performance.now();
        if (capEl.classList.contains('is-in')) {
          capEl.classList.remove('is-in');
          hud._capOut = now;
        }
        const delay = Math.max(normalized ? 60 : 0, 620 - (now - (hud._capOut ?? -1e9)));
        const renderZh = () => {
          if (!normalized) {
            hud.captionIn.textContent = '';
            hud.spoken.textContent = '';
            return;
          }
          const chars = Array.from(normalized.trim());
          const step = Math.min(34, 860 / Math.max(1, chars.length));
          const frag = document.createDocumentFragment();
          chars.forEach((ch, i) => {
            const span = document.createElement('span');
            span.textContent = ch;
            span.style.setProperty('--hl-wd', `${Math.round(i * step)}ms`);
            frag.append(span);
          });
          hud.captionIn.replaceChildren(frag);
          void capEl.offsetWidth;
          capEl.classList.add('is-in');
          hud.spoken.textContent = normalized;
        };
        if (hud.still) renderZh();
        else hud._capT = setTimeout(renderZh, delay);
      };

      const origSetWorld = hud.setWorld.bind(hud);
      hud.setWorld = (idx, meta) => {
        const layerId = meta?.id || LAYER_IDS[idx] || 'conservatory';
        const layerInfo = I18N[self.settings.lang]?.layers?.[layerId];
        const localizedMeta = layerInfo
          ? { ...meta, title: layerInfo.title, theme: layerInfo.theme }
          : meta;
        origSetWorld(idx, localizedMeta);
        self._syncProgressFromApp();
      };

      const origSetSpeed = hud.setSpeed.bind(hud);
      hud.setSpeed = (gear, on = true) => {
        origSetSpeed(gear, on);
        if (self.settings.lang === 'zh') {
          const factor = [1, 2, 4][gear] || 1;
          hud.speedBtn.setAttribute('aria-label', `${factor} 倍飞行速度，点击切换`);
        }
      };

      const origSetCoach = hud.setCoach.bind(hud);
      hud.setCoach = (kind) => {
        const res = origSetCoach(kind);
        self._translateCoach(kind);
        return res;
      };

      const origRenderEnd = hud._renderEnd.bind(hud);
      hud._renderEnd = () => {
        origRenderEnd();
        self._translateEnd();
      };

      const origSetLoading = hud.setLoading.bind(hud);
      hud.setLoading = (loading) => {
        origSetLoading(loading);
        if (loading && self.settings.lang === 'zh') {
          const isBoot = hud.root.dataset.state === 'boot';
          hud.loadingText.textContent = t('zh', isBoot ? 'loadingFirst' : 'loadingNext');
        }
      };

      const origToggleHidden = hud.toggleHidden.bind(hud);
      hud.toggleHidden = () => {
        origToggleHidden();
        self._syncHudVisibility();
      };
    }
  }

  _buildDom() {
    this.root = createEl('div', 'v2-root');
    this.root.dataset.ui = '';

    // 1) Top-Center Companion Dock
    this.dock = createEl('div', 'v2-dock');

    this.langBtn = createEl('button', 'v2-btn', t(this.settings.lang, 'v2LangLabel'));
    this.langBtn.type = 'button';
    this.langBtn.setAttribute('aria-keyshortcuts', 'L');

    this.qualityGroup = createEl('div', 'v2-quality-group');
    this.qualityBtns = {};
    for (const tier of ['low', 'medium', 'high']) {
      const btn = createEl('button', 'v2-q-btn');
      btn.type = 'button';
      btn.dataset.tier = tier;
      this.qualityBtns[tier] = btn;
      this.qualityGroup.append(btn);
    }

    this.fpsBadge = createEl('span', 'v2-fps', '60 fps');

    this.sep1 = createEl('span', 'v2-sep v2-live-only');
    this.notesBtn = createEl('button', 'v2-btn v2-live-only');
    this.notesBtn.type = 'button';
    this.notesBtn.setAttribute('aria-keyshortcuts', 'N');

    this.exportBtn = createEl('button', 'v2-btn v2-btn-accent v2-live-only');
    this.exportBtn.type = 'button';
    this.exportBtn.setAttribute('aria-keyshortcuts', 'P');

    this.exportModeBtn = createEl('button', 'v2-btn v2-live-only');
    this.exportModeBtn.type = 'button';

    this.dock.append(
      this.langBtn,
      createEl('span', 'v2-sep'),
      this.qualityGroup,
      this.fpsBadge,
      this.sep1,
      this.notesBtn,
      this.exportBtn,
      this.exportModeBtn
    );

    // 2) Background Paused Pill
    this.pausedPill = createEl('div', 'v2-paused-pill');

    // 3) Left-Edge Smooth Touch Vertical Glide Bar
    this.glideWrap = createEl('aside', 'v2-glide');
    this.glideLabel = createEl('span', 'v2-glide-label');
    this.glideTrack = createEl('div', 'v2-glide-track');
    this.glideTrack.setAttribute('role', 'slider');
    this.glideTrack.setAttribute('aria-valuemin', '0');
    this.glideTrack.setAttribute('aria-valuemax', '100');
    this.glideTrack.setAttribute('aria-valuenow', '0');
    this.glideTrack.tabIndex = 0;

    this.glideRail = createEl('div', 'v2-glide-rail');
    this.glideFill = createEl('div', 'v2-glide-fill');
    this.glideThumb = createEl('div', 'v2-glide-thumb');
    this.glideTrack.append(this.glideRail, this.glideFill);
    for (const cp of LAYER_CHECKPOINTS) {
      const tick = createEl('span', 'v2-glide-tick');
      tick.style.bottom = `calc(12px + (100% - 24px) * ${cp})`;
      this.glideTrack.append(tick);
    }
    this.glideTrack.append(this.glideThumb);
    this.glidePct = createEl('span', 'v2-glide-pct', '0%');
    this.glideWrap.append(this.glideLabel, this.glideTrack, this.glidePct);

    // 4) 01-06 Layer Quick-Navigator & Specimen Field Note Drawer
    this.backdrop = createEl('div', 'v2-drawer-backdrop');
    this.drawer = createEl('section', 'v2-drawer');
    this.drawer.setAttribute('role', 'dialog');
    this.drawer.setAttribute('aria-modal', 'true');

    const dHead = createEl('header', 'v2-drawer-head');
    const dTitleWrap = createEl('div');
    this.drawerTitle = createEl('h2', 'v2-drawer-title');
    this.drawerSub = createEl('p', 'v2-drawer-sub');
    dTitleWrap.append(this.drawerTitle, this.drawerSub);

    const dStats = createEl('div', 'v2-drawer-stats');
    this.visitedPill = createEl('span', 'v2-pill');
    this.cellsPill = createEl('span', 'v2-pill');
    this.closeBtn = createEl('button', 'v2-close-btn', '×');
    this.closeBtn.type = 'button';
    dStats.append(this.visitedPill, this.cellsPill, this.closeBtn);
    dHead.append(dTitleWrap, dStats);

    const dTabs = createEl('div', 'v2-drawer-tabs');
    this.tabLayersBtn = createEl('button', 'v2-tab-btn is-active');
    this.tabLayersBtn.type = 'button';
    this.tabSpecimenBtn = createEl('button', 'v2-tab-btn');
    this.tabSpecimenBtn.type = 'button';
    dTabs.append(this.tabLayersBtn, this.tabSpecimenBtn);

    this.drawerBody = createEl('div', 'v2-drawer-body');
    this.drawer.append(dHead, dTabs, this.drawerBody);

    // 5) PNG Export Toast Preview
    this.toast = createEl('div', 'v2-toast');
    const tHead = createEl('div', 'v2-toast-head');
    this.toastMsg = createEl('span');
    this.toastClose = createEl('button', 'v2-close-btn', '×');
    this.toastClose.type = 'button';
    tHead.append(this.toastMsg, this.toastClose);
    this.toastImg = createEl('img', 'v2-toast-thumb');
    this.toastImg.alt = 'Specimen PNG preview';
    const tActions = createEl('div', 'v2-toast-actions');
    this.toastMeta = createEl('span', 'v2-fps');
    this.toastDownload = createEl('button', 'v2-secondary-btn');
    this.toastDownload.type = 'button';
    tActions.append(this.toastMeta, this.toastDownload);
    this.toast.append(tHead, this.toastImg, tActions);

    this.root.append(
      this.dock,
      this.pausedPill,
      this.glideWrap,
      this.backdrop,
      this.drawer,
      this.toast
    );
    document.body.append(this.root);
  }

  _bindEvents() {
    this.langBtn.addEventListener('click', () => {
      const next = this.settings.lang === 'en' ? 'zh' : 'en';
      this.applyLanguage(next, { persist: true });
    });

    for (const [tier, btn] of Object.entries(this.qualityBtns)) {
      btn.addEventListener('click', () => {
        this.applyQuality(tier, { persist: true });
      });
    }

    this.notesBtn.addEventListener('click', () => this.toggleDrawer());
    this.closeBtn.addEventListener('click', () => this.toggleDrawer(false));
    this.backdrop.addEventListener('click', () => this.toggleDrawer(false));

    this.tabLayersBtn.addEventListener('click', () => {
      this.activeTab = 'layers';
      this._renderDrawer();
    });
    this.tabSpecimenBtn.addEventListener('click', () => {
      this.activeTab = 'specimen';
      this._renderDrawer();
    });

    this.exportBtn.addEventListener('click', () => this.exportSpecimenPng());
    this.exportModeBtn.addEventListener('click', () => {
      this.settings.exportMode = this.settings.exportMode === 'card' ? 'raw' : 'card';
      this._saveSettings();
      this._refreshStaticTexts();
    });

    this.toastClose.addEventListener('click', () => {
      this.toast.classList.remove('is-open');
    });
    this.toastDownload.addEventListener('click', () => {
      if (this.toastUrl) this._triggerDownload(this.toastUrl, this.toastFilename);
    });

    // Smooth Touch Vertical Glide Bar (Pointer + Touch friendly)
    let dragging = false;
    let startY = 0;
    let startP = 0;

    const applyGlide = (nextP) => {
      const cur = this.app.cur;
      if (!cur) return;
      const p = clamp(nextP, 0, 1);
      cur.pTarget = p;
      this.app.play?.markPassed?.(cur, p);
      this.app.idleScroll = 0;
      this.app.sinceScroll = 0;
      this._updateGlideVisual(p);
    };

    this.glideTrack.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });

    this.glideTrack.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      const cur = this.app.cur;
      if (!cur) return;
      dragging = true;
      this.glideTrack.classList.add('is-dragging');
      try {
        this.glideTrack.setPointerCapture(e.pointerId);
      } catch {}

      const rect = this.glideTrack.getBoundingClientRect();
      const ratio = clamp(1 - (e.clientY - rect.top - 12) / Math.max(20, rect.height - 24), 0, 1);
      startY = e.clientY;
      startP = cur.p;
      // Direct tap jumps smoothly to touched position, then drag scrubs continuously
      if (Math.abs(ratio - cur.p) > 0.04) {
        startP = ratio;
        applyGlide(ratio);
      }
    });

    this.glideTrack.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      e.preventDefault();
      e.stopPropagation();
      const rect = this.glideTrack.getBoundingClientRect();
      const nextP = computeGlideProgress(startP, e.clientY - startY, Math.max(20, rect.height - 24));
      applyGlide(nextP);
    });

    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      this.glideTrack.classList.remove('is-dragging');
      try {
        if (e?.pointerId != null) this.glideTrack.releasePointerCapture(e.pointerId);
      } catch {}
    };
    this.glideTrack.addEventListener('pointerup', endDrag);
    this.glideTrack.addEventListener('pointercancel', endDrag);

    this.glideTrack.addEventListener('keydown', (e) => {
      const cur = this.app.cur;
      if (!cur) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        applyGlide(cur.p + 0.05);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        applyGlide(cur.p - 0.05);
      }
    });

    // Global keyboard shortcuts (L language, N field notes, P export PNG, Escape close)
    window.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      const key = e.key.toLowerCase();
      if (key === 'l') {
        e.preventDefault();
        this.applyLanguage(this.settings.lang === 'en' ? 'zh' : 'en', { persist: true });
      } else if (key === 'n' && this.app.started) {
        e.preventDefault();
        this.toggleDrawer();
      } else if (key === 'p' && this.app.started) {
        e.preventDefault();
        this.exportSpecimenPng();
      } else if (key === 'escape' && this.drawerOpen) {
        e.preventDefault();
        this.toggleDrawer(false);
      }
    });

    // Visibility & focus guard
    const onVisChange = () => {
      if (document.hidden) {
        this._pauseBackground();
      } else {
        this._resumeForeground();
      }
    };
    document.addEventListener('visibilitychange', onVisChange);
    window.addEventListener('blur', () => {
      this.app.input?.releaseAll?.();
    });
    window.addEventListener('orientationchange', () => {
      setTimeout(() => this.app.resize?.(), 120);
    });
  }

  _pauseBackground() {
    this.paused = true;
    this.app.input?.releaseAll?.();
    const audio = this.app.audio;
    if (audio?.ctx && audio.ctx.state === 'running') {
      audio.ctx.suspend().catch(() => {});
    }
    this.pausedPill.classList.add('is-visible');
  }

  _resumeForeground() {
    this.paused = false;
    this.app._last = performance.now();
    const audio = this.app.audio;
    if (audio?.enabled && audio.ctx && audio.ctx.state !== 'running') {
      audio.ctx.resume().catch(() => {});
    }
    this.pausedPill.classList.remove('is-visible');
  }

  _saveSettings() {
    safeSaveJson(this.storage, STORAGE_KEYS.settings, this.settings);
  }

  applyQuality(tierId, { persist = true } = {}) {
    const tier = normalizeQualityTier(tierId);
    this.settings.quality = tier;
    if (persist) this._saveSettings();

    const preset = QUALITY_PRESETS[tier];
    const app = this.app;
    if (app.quality) {
      app.quality.tier = preset.id;
      app.quality.level = preset.level;
    }
    if (!app.params?.has?.('dpr')) {
      app.dprOverride = tier === 'high' ? null : preset.dprCap;
    }
    if (!app.params?.has?.('scale')) {
      app.fixedScale = preset.scale;
    }
    if (app.post) {
      app.post.levels = preset.level >= 2 ? 7 : 5;
    }
    app.resize?.();

    for (const [k, btn] of Object.entries(this.qualityBtns)) {
      btn.classList.toggle('is-active', k === tier);
      btn.setAttribute('aria-pressed', String(k === tier));
    }
  }

  applyLanguage(lang, { persist = true } = {}) {
    const next = normalizeLang(lang);
    this.settings.lang = next;
    if (persist) this._saveSettings();
    document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en';
    this._refreshStaticTexts();

    // Refresh active HUD strings
    const app = this.app;
    const hud = app.hud;
    if (hud) {
      if (app.cur) {
        const layerInfo = I18N[next].layers[app.cur.def.id];
        if (layerInfo) {
          hud._worldTitle = null;
          hud.setWorld(app.cur.index, { ...app.cur.meta, title: layerInfo.title, theme: layerInfo.theme });
        }
      }
      if (this.rawSay && hud._sayLeft > 0) {
        hud.say(this.rawSay, hud._sayLeft);
      } else if (this.rawCaption) {
        hud.setCaption(this.rawCaption);
      }
      hud._renderEnd?.();
      this._translateIndexAndLayers();
      this._translateIntro();
    }
    if (this.drawerOpen) this._renderDrawer();
  }

  _refreshStaticTexts() {
    const lang = this.settings.lang;
    this.langBtn.textContent = t(lang, 'v2LangLabel');
    this.qualityBtns.low.textContent = t(lang, 'v2QualityLow');
    this.qualityBtns.medium.textContent = t(lang, 'v2QualityMed');
    this.qualityBtns.high.textContent = t(lang, 'v2QualityHigh');
    this.qualityGroup.title = t(lang, 'v2QualityHint');

    this.notesBtn.textContent = t(lang, 'v2FieldNotes');
    this.exportBtn.textContent =
      this.settings.exportMode === 'raw' ? t(lang, 'v2ExportRaw') : t(lang, 'v2ExportCard');
    this.exportModeBtn.textContent =
      this.settings.exportMode === 'raw' ? t(lang, 'v2ExportModeRaw') : t(lang, 'v2ExportModeCard');

    this.pausedPill.textContent = t(lang, 'v2PausedBadge');
    this.glideLabel.textContent = t(lang, 'v2GlideLabel');
    this.glideTrack.setAttribute('aria-label', t(lang, 'v2GlideTip'));
    this.glideTrack.title = t(lang, 'v2GlideTip');

    this.drawerTitle.textContent = t(lang, 'v2DrawerTitle');
    this.drawerSub.textContent = t(lang, 'v2DrawerSubtitle');
    this.tabLayersBtn.textContent = t(lang, 'v2TabNavigator');
    this.tabSpecimenBtn.textContent = t(lang, 'v2TabSpecimen');
    this.closeBtn.setAttribute('aria-label', t(lang, 'v2Close'));
    this.toastDownload.textContent = t(lang, 'v2DownloadAgain');

    const hud = this.app.hud;
    if (hud) {
      const watchSpan = hud.autoBtn?.querySelector('span');
      const soundSpan = hud.soundBtn?.querySelector('span');
      const keysSpan = hud.keysBtn?.querySelector('span');
      const markSpan = hud.mark;
      if (watchSpan) watchSpan.textContent = t(lang, 'watch');
      if (soundSpan) soundSpan.textContent = t(lang, 'sound');
      if (keysSpan) keysSpan.textContent = t(lang, 'keys');
      if (markSpan) markSpan.textContent = t(lang, 'brand');
      if (hud.autoBtn) hud.autoBtn.querySelector('i').textContent = hud.auto ? t(lang, 'on') : t(lang, 'off');
      if (hud.soundBtn) hud.soundBtn.querySelector('i').textContent = hud.sound ? t(lang, 'on') : t(lang, 'off');
      if (hud.note) {
        hud.note.textContent = t(lang, 'hiddenNote');
      }
    }
  }

  _translateIntro() {
    const hud = this.app.hud;
    if (!hud?.introEl) return;
    const lang = this.settings.lang;
    const titleEl = hud.introEl.querySelector('.hl-intro-title');
    const ledeEl = hud.introEl.querySelector('.hl-intro-lede');
    const enterSpan = hud.introEl.querySelector('[data-act="enter"] span');
    const soundBtn = hud.introEl.querySelector('[data-act="intro-sound"]');
    const altEl = hud.introEl.querySelector('.hl-intro-alt');
    const watchBtn = hud.introEl.querySelector('[data-act="watch"]');

    if (titleEl) titleEl.textContent = t(lang, 'introTitle');
    if (ledeEl) ledeEl.textContent = t(lang, 'introLede');
    if (enterSpan) enterSpan.textContent = t(lang, 'introEnter');
    if (soundBtn) {
      const sp = soundBtn.querySelector('span');
      const iv = soundBtn.querySelector('i');
      if (sp) sp.textContent = t(lang, 'sound');
      if (iv) {
        const pressed = soundBtn.getAttribute('aria-pressed') === 'true';
        iv.textContent = pressed ? t(lang, 'on') : t(lang, 'off');
      }
    }
    if (altEl && watchBtn) {
      altEl.firstChild.textContent = `${t(lang, 'introOr')} `;
      watchBtn.textContent = t(lang, 'introWatch');
    }
    const howItems = hud.introEl.querySelectorAll('.hl-intro-how li span');
    const coarse = hud.coarse;
    if (hud.scroll) {
      if (howItems[0]) howItems[0].textContent = t(lang, coarse ? 'coachScrollTouch' : 'coachScrollDesktop');
      if (howItems[1]) howItems[1].textContent = t(lang, coarse ? 'coachSideTouch' : 'coachSideDesktop');
    } else {
      if (howItems[0]) howItems[0].textContent = t(lang, 'coachHold');
      if (howItems[1]) howItems[1].textContent = t(lang, coarse ? 'coachSteerTouch' : 'coachSteerDesktop');
      if (howItems[2]) howItems[2].textContent = t(lang, coarse ? 'coachFasterTouch' : 'coachFasterDesktop');
    }
  }

  _translateIndexAndLayers() {
    const hud = this.app.hud;
    if (!hud) return;
    const lang = this.settings.lang;
    const layers = I18N[lang].layers;
    LAYER_IDS.forEach((id, idx) => {
      const info = layers[id];
      if (!info) return;
      const idxBtn = hud.indexBtns?.[idx];
      if (idxBtn) {
        const tEl = idxBtn.querySelector('.hl-index-t');
        const thEl = idxBtn.querySelector('.hl-index-th');
        if (tEl) tEl.textContent = info.title;
        if (thEl) thEl.textContent = info.theme;
      }
      const layBtn = hud.layerBtns?.[idx];
      if (layBtn) {
        const spans = layBtn.querySelectorAll('span');
        if (spans[1]) spans[1].textContent = info.title;
      }
    });
  }

  _translateCoach(kind) {
    const hud = this.app.hud;
    if (!hud || this.settings.lang !== 'zh' || !kind) return;
    const coarse = hud.coarse;
    if (kind === 'speed') {
      const factor = [1, 2, 4][hud._gear] || 1;
      hud.coachText.textContent = t('zh', 'speedTimes', { n: factor });
    } else if (kind === 'scroll') {
      hud.coachText.textContent = t('zh', coarse ? 'coachScrollTouch' : 'coachScrollDesktop');
    } else if (kind === 'hold') {
      hud.coachText.textContent = t('zh', 'coachHold');
    } else if (kind === 'steer') {
      hud.coachText.textContent = t('zh', coarse ? 'coachSteerTouch' : 'coachSteerDesktop');
    } else if (kind === 'side') {
      hud.coachText.textContent = t('zh', coarse ? 'coachSideTouch' : 'coachSideDesktop');
    } else if (kind === 'faster') {
      hud.coachText.textContent = t('zh', coarse ? 'coachFasterTouch' : 'coachFasterDesktop');
    }
  }

  _translateEnd() {
    const hud = this.app.hud;
    if (!hud || hud._current < 0 || this.settings.lang !== 'zh') return;
    const nextIdx = (hud._current + 1) % LAYER_IDS.length;
    const nextInfo = I18N.zh.layers[LAYER_IDS[nextIdx]];
    const verbKey = hud.auto
      ? 'next'
      : hud.scroll
      ? hud.coarse
        ? 'keepSwiping'
        : 'keepScrolling'
      : 'keepFlying';
    hud.endVerb.textContent = t('zh', verbKey);
    if (nextInfo) hud.endName.textContent = nextInfo.title;
  }

  _syncHudVisibility() {
    const hudHidden = this.app.hud?.hidden;
    this.root.classList.toggle('is-hud-hidden', !!hudHidden);
  }

  _syncProgressFromApp() {
    const cur = this.app.cur;
    if (!cur) return;
    this.progress = markLayerVisited(this.progress, cur.index, cur.p);
    safeSaveJson(this.storage, STORAGE_KEYS.progress, this.progress);
  }

  _updateGlideVisual(p) {
    const clamped = clamp(p, 0, 1);
    if (Math.abs(clamped - this.lastGlideP) < 0.002) return;
    this.lastGlideP = clamped;
    this.glideTrack.style.setProperty('--v2-glide-p', clamped.toFixed(4));
    const pct = Math.round(clamped * 100);
    this.glideTrack.setAttribute('aria-valuenow', String(pct));
    this.glidePct.textContent = `${pct}%`;
  }

  _startSyncLoop() {
    let lastUi = 0;
    const tick = (now) => {
      requestAnimationFrame(tick);
      if (this.paused || document.hidden) return;
      const hudState = this.app.hud?.root?.dataset?.state || 'boot';
      this.root.classList.toggle('is-intro', hudState !== 'live');
      this._syncHudVisibility();

      if (now - lastUi < 120) return;
      lastUi = now;

      const cur = this.app.cur;
      if (cur) {
        this._updateGlideVisual(cur.p);
        this.progress = markLayerVisited(this.progress, cur.index, cur.p);
      }

      const ema = this.app.perf?.ema;
      if (Number.isFinite(ema) && ema > 0) {
        const fps = Math.max(1, Math.min(240, Math.round(1000 / ema)));
        this.lastFps = fps;
        this.fpsBadge.textContent = `${fps} ${t(this.settings.lang, 'v2FpsUnit')}`;
      }
    };
    requestAnimationFrame(tick);
  }

  toggleDrawer(forceState = null) {
    this.drawerOpen = forceState === null ? !this.drawerOpen : !!forceState;
    if (this.drawerOpen && this.app.cur) {
      this.inspectedLayer = this.app.cur.index;
      this._syncProgressFromApp();
      this._renderDrawer();
    }
    this.drawer.classList.toggle('is-open', this.drawerOpen);
    this.backdrop.classList.toggle('is-open', this.drawerOpen);
    this.notesBtn.classList.toggle('is-active', this.drawerOpen);
  }

  _renderDrawer() {
    const lang = this.settings.lang;
    const cellsStr = this.app.play?.cellString?.() || '';
    const litTotal = countLitCells(cellsStr);
    const visitedTotal = countVisitedLayers(this.progress);
    const currentIdx = this.app.cur ? this.app.cur.index : 0;

    this.visitedPill.textContent = t(lang, 'v2VisitedCount', { n: visitedTotal });
    this.cellsPill.textContent = t(lang, 'v2CellsCount', { n: litTotal });

    this.tabLayersBtn.classList.toggle('is-active', this.activeTab === 'layers');
    this.tabSpecimenBtn.classList.toggle('is-active', this.activeTab === 'specimen');

    this.drawerBody.textContent = '';
    if (this.activeTab === 'layers') {
      this._renderLayersTab(lang, cellsStr, currentIdx);
    } else {
      this._renderSpecimenTab(lang, cellsStr, currentIdx);
    }
  }

  _renderLayersTab(lang, cellsStr, currentIdx) {
    const grid = createEl('div', 'v2-layer-grid');
    LAYER_IDS.forEach((id, idx) => {
      const info = I18N[lang].layers[id];
      const visited = !!this.progress.visited[idx];
      const maxP = Math.round((this.progress.maxProgress[idx] || 0) * 100);
      const lit = layerCellCount(cellsStr, idx);

      const card = createEl('button', 'v2-layer-card');
      card.type = 'button';
      if (idx === this.inspectedLayer) card.classList.add('is-inspected');

      const top = createEl('div', 'v2-layer-card-top');
      const num = createEl('span', '', `${info.number} · ${lit}/3`);
      const badgeText =
        idx === currentIdx
          ? t(lang, 'v2CurrentLayer')
          : visited
          ? t(lang, 'v2Explored')
          : t(lang, 'v2Unlocked');
      const badge = createEl('span', idx === currentIdx ? 'v2-badge-active' : '', badgeText);
      top.append(num, badge);

      const title = createEl('div', 'v2-layer-card-title', info.title);
      const theme = createEl('div', 'v2-layer-card-theme', `${info.theme} · ${maxP}%`);
      const bar = createEl('div', 'v2-layer-card-bar');
      const fill = createEl('i');
      fill.style.width = `${Math.max(4, maxP)}%`;
      bar.append(fill);

      card.append(top, title, theme, bar);
      card.addEventListener('click', () => {
        this.inspectedLayer = idx;
        this._renderDrawer();
      });
      grid.append(card);
    });

    // Inspected layer botanical & optical lore panel
    const selId = LAYER_IDS[this.inspectedLayer] || 'conservatory';
    const selInfo = I18N[lang].layers[selId];
    const cells = parseWingCells(cellsStr);

    const lorePanel = createEl('div', 'v2-lore-panel');
    const left = createEl('div');
    left.append(
      createEl('p', 'v2-lore-latin', `${selInfo.number} · ${selInfo.title} — ${selInfo.latin}`),
      createEl('p', 'v2-lore-quote', selInfo.lore)
    );

    const optSpec = createEl('div', 'v2-lore-spec');
    optSpec.append(createEl('h4', '', t(lang, 'v2OpticalLabel')), createEl('p', '', selInfo.optical));
    const botSpec = createEl('div', 'v2-lore-spec');
    botSpec.append(createEl('h4', '', t(lang, 'v2BotanicalLabel')), createEl('p', '', selInfo.botanical));
    left.append(optSpec, botSpec);

    const right = createEl('div', 'v2-lore-actions');
    const cellList = createEl('div', 'v2-cell-list');
    selInfo.cells.forEach((cellName, cIdx) => {
      const globalCell = this.inspectedLayer * 3 + cIdx;
      const isLit = !!cells[globalCell];
      const chip = createEl('div', `v2-cell-chip${isLit ? ' is-lit' : ''}`);
      chip.append(createEl('span', 'v2-cell-dot'), createEl('span', '', `${globalCell + 1}. ${cellName}`));
      cellList.append(chip);
    });

    const btnRow = createEl('div', 'v2-cell-list');
    const jumpBtn = createEl('button', 'v2-primary-btn', `${t(lang, 'v2JumpLayer')} · ${selInfo.number}`);
    jumpBtn.type = 'button';
    jumpBtn.addEventListener('click', () => {
      this.app.go?.(this.inspectedLayer);
      this.toggleDrawer(false);
    });
    const cardBtn = createEl('button', 'v2-secondary-btn', t(lang, 'v2ExportCard'));
    cardBtn.type = 'button';
    cardBtn.addEventListener('click', () => {
      this.toggleDrawer(false);
      this.exportSpecimenPng();
    });
    btnRow.append(jumpBtn, cardBtn);

    right.append(cellList, btnRow);
    lorePanel.append(left, right);
    this.drawerBody.append(grid, lorePanel);
  }

  _renderSpecimenTab(lang, cellsStr, currentIdx) {
    const cells = parseWingCells(cellsStr);
    const wrap = createEl('div', 'v2-specimen-grid');

    const plate = createEl('div', 'v2-wing-plate');
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'v2-wing-svg');
    svg.setAttribute('viewBox', `0 0 ${WING_SVG.w} ${WING_SVG.h}`);

    WING_SVG.cells.forEach((d, i) => {
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', d);
      const isHere = i >= currentIdx * 3 && i < currentIdx * 3 + 3;
      path.setAttribute('class', `v2-w-cell${cells[i] ? ' is-lit' : ''}${isHere ? ' is-here' : ''}`);
      svg.append(path);
    });
    const veins = document.createElementNS(ns, 'path');
    veins.setAttribute('d', WING_SVG.veins);
    veins.setAttribute('class', 'v2-w-veins');
    svg.append(veins);

    WING_SVG.outline.forEach((d) => {
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', d);
      svg.append(path);
    });

    const legend = createEl('p', 'v2-drawer-sub', t(lang, 'v2WingLegend'));
    plate.append(svg, legend);

    const details = createEl('div');
    details.append(
      createEl('p', 'v2-lore-latin', 'Greta oto · Nymphalidae'),
      createEl('h3', 'v2-drawer-title', t(lang, 'v2WingSpecsTitle')),
      createEl('p', 'v2-lore-quote', t(lang, 'v2WingSpecsBody'))
    );
    if (cells[18]) {
      details.append(createEl('span', 'v2-pill v2-badge-active', t(lang, 'v2LoopClosed')));
    }

    wrap.append(plate, details);
    this.drawerBody.append(wrap);
  }

  exportSpecimenPng() {
    const app = this.app;
    const stage = app.canvas || document.getElementById('stage');
    if (!stage || !app.cur?.ready) {
      this._showToast(null, t(this.settings.lang, 'v2CaptureFailed'), '');
      return null;
    }

    // Force synchronous render before buffer clears (preserveDrawingBuffer: false)
    try {
      app.frame(0);
    } catch {}

    const w = stage.width || 1280;
    const h = stage.height || 720;
    const mode = this.settings.exportMode;
    const meta = formatSpecimenMetadata({
      layerIndex: app.cur.index,
      progress: app.cur.p,
      cellsString: app.play?.cellString?.() || '',
      lang: this.settings.lang,
      qualityTier: this.settings.quality,
      fps: this.lastFps
    });

    const out = document.createElement('canvas');
    const ctx = out.getContext('2d');
    if (!ctx) return null;

    if (mode === 'raw') {
      out.width = w;
      out.height = h;
      ctx.drawImage(stage, 0, 0, w, h);
    } else {
      const pad = Math.round(Math.max(24, w * 0.032));
      const footerH = Math.round(Math.max(78, h * 0.12));
      out.width = w + pad * 2;
      out.height = h + pad * 2 + footerH;

      // Archival dark conservatory plate background
      ctx.fillStyle = '#080a0d';
      ctx.fillRect(0, 0, out.width, out.height);

      // Subtle hairline border
      ctx.strokeStyle = 'rgba(242, 242, 240, 0.2)';
      ctx.lineWidth = 1;
      ctx.strokeRect(pad - 0.5, pad - 0.5, w + 1, h + 1);

      // Pure HUD-Free WebGL frame
      ctx.drawImage(stage, pad, pad, w, h);

      // Specimen Plate Footer
      const lang = this.settings.lang;
      const info = I18N[lang].layers[meta.layerId];
      const baseTop = pad + h + Math.round(footerH * 0.38);

      ctx.fillStyle = '#f2f2f0';
      ctx.font = `500 ${Math.round(Math.max(16, out.width * 0.015))}px "Geist Variable", system-ui, sans-serif`;
      ctx.fillText(`${meta.number} / 06 · ${info.title} (${info.theme})`, pad, baseTop);

      ctx.fillStyle = 'rgba(242, 242, 240, 0.66)';
      ctx.font = `italic 400 ${Math.round(Math.max(12, out.width * 0.0105))}px "Newsreader Variable", Georgia, serif`;
      ctx.fillText(`${info.latin}  ·  ${meta.progressPct}%`, pad, baseTop + Math.round(footerH * 0.34));

      // Right side: 19-cell wing indicator strip + signature
      const rightX = out.width - pad;
      const cells = parseWingCells(app.play?.cellString?.() || '');
      const boxW = Math.max(5, Math.round(out.width * 0.005));
      const gap = 3;
      const stripW = 19 * (boxW + gap) - gap;
      for (let i = 0; i < 19; i++) {
        ctx.fillStyle = cells[i] ? '#e2a266' : 'rgba(242, 242, 240, 0.18)';
        ctx.fillRect(rightX - stripW + i * (boxW + gap), baseTop - boxW * 1.4, boxW, boxW * 1.4);
      }

      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(242, 242, 240, 0.56)';
      ctx.font = `400 ${Math.round(Math.max(11, out.width * 0.0095))}px "Geist Mono Variable", monospace`;
      ctx.fillText(
        `${meta.litCells}/19 CELLS · HIDDEN LAYERS`,
        rightX,
        baseTop + Math.round(footerH * 0.34)
      );
      ctx.textAlign = 'left';
    }

    const filename = mode === 'raw' ? meta.filename.replace('-specimen.png', '-raw.png') : meta.filename;
    const msg = mode === 'raw' ? t(this.settings.lang, 'v2CaptureRawSuccess') : t(this.settings.lang, 'v2CaptureSuccess');

    if (typeof out.toBlob === 'function') {
      out.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        this._triggerDownload(url, filename);
        this._showToast(url, msg, `${out.width}×${out.height}`, filename);
      }, 'image/png');
    } else {
      const url = out.toDataURL('image/png');
      this._triggerDownload(url, filename);
      this._showToast(url, msg, `${out.width}×${out.height}`, filename);
    }
    return meta;
  }

  _triggerDownload(url, filename) {
    try {
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.append(a);
      a.click();
      a.remove();
    } catch {}
  }

  _showToast(url, message, dims, filename = 'hidden-layers-specimen.png') {
    if (this.toastUrl && this.toastUrl.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(this.toastUrl);
      } catch {}
    }
    this.toastUrl = url;
    this.toastFilename = filename;
    this.toastMsg.textContent = message;
    this.toastMeta.textContent = dims;
    if (url) {
      this.toastImg.src = url;
      this.toastImg.style.display = 'block';
      this.toastDownload.style.display = 'inline-flex';
    } else {
      this.toastImg.style.display = 'none';
      this.toastDownload.style.display = 'none';
    }
    this.toast.classList.add('is-open');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      this.toast.classList.remove('is-open');
    }, 6500);
  }
}

function bootCompanion() {
  const wait = () => {
    const app = window.__hl?.app;
    if (!app) {
      requestAnimationFrame(wait);
      return;
    }
    if (!window.__hlV2) {
      window.__hlV2 = new HiddenLayersCompanion(app);
    }
  };
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', wait, { once: true });
    } else {
      wait();
    }
  }
}

bootCompanion();

export { HiddenLayersCompanion, bootCompanion };
