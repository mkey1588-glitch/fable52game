'use strict';
(() => {
  const cv = document.getElementById('c'), ctx = cv.getContext('2d');
  const stageWrap = document.getElementById('stage-wrap');
  const a11yLayer = document.getElementById('a11y-layer');
  const mobileHeader = document.getElementById('mobile-header');
  const mobileTitle = document.getElementById('mh-title');
  const mobileLangs = document.getElementById('mh-langs');
  const mobileDock = document.getElementById('mobile-dock');

  const VW = 1280, VH = 720, S = 5, JX = 220, JY = 118, JW = W * S, JH = H * S;
  const MV_X = 180, MV_Y = 52, MV_W = 920, MV_H = 643; // Mobile zoomed jar viewport
  const FONT = '"Zen Maru Gothic","Hiragino Maru Gothic ProN","PingFang SC","Microsoft YaHei","BIZ UDPGothic","Yu Gothic UI","Meiryo",sans-serif';
  let K = 1, mobilePortrait = false;

  // ---------- Save & i18n ----------
  const KEY = 'hitotsubu-teien.v2';
  const defaultSave = () => ({ done: [], disc: {}, thumbs: {}, ended: false, muted: false, lang: '', customs: [] });
  let save = defaultSave();
  try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
  if (!Array.isArray(save.done)) save.done = [];
  if (!save.disc || typeof save.disc !== 'object') save.disc = {};
  if (!save.thumbs || typeof save.thumbs !== 'object') save.thumbs = {};
  if (!Array.isArray(save.customs)) save.customs = [];
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { } }
  Sound.setMuted(!!save.muted);

  const initialLang = I18N.detect(save.lang);
  I18N.setLang(initialLang);
  if (!save.lang) { save.lang = initialLang; persist(); }

  // ---------- Game State ----------
  let mode = 'shelf'; // 'shelf' | 'play' | 'editor'
  let sim = null, stageIdx = 0, tool = 'water', pouring = false, cursorX = W >> 1, cursorIn = false;
  let frame = 0, winT = -1, outT = 0;
  let hintOpen = false, journalOpen = false, journalTab = 'core', endingOpen = false, resetConfirmOpen = false;
  let cardModalOpen = false, cardWithPoem = true, cardResIdx = 0, cardPreviewDirty = true;
  let paused = false, rafId = 0, prevSimActive = false, openedFromHash = false;
  let everPoured = false, toasts = [], parts = [], buttons = [], mouse = { x: 0, y: 0 }, shake = 0;
  let lastPointerType = 'mouse', touchPointerY = 0;
  let a11ySig = '', mobileDockSig = '';
  const thumbs = [];
  const cardPreviewCv = document.createElement('canvas');

  function isMobileJarView() {
    return mobilePortrait && (mode === 'play' || mode === 'editor') && !journalOpen && !cardModalOpen && !resetConfirmOpen;
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    mobilePortrait = innerWidth < 768 && innerHeight > innerWidth;
    document.body.classList.toggle('mobile-portrait', mobilePortrait);

    if (mobilePortrait) {
      const targetW = Math.max(280, innerWidth);
      const jarMode = isMobileJarView();
      const aspectW = jarMode ? MV_W : VW;
      const aspectH = jarMode ? MV_H : VH;
      const maxH = Math.floor(innerHeight * 0.44);
      let cssW = targetW;
      let cssH = Math.round(cssW * (aspectH / aspectW));
      if (cssH > maxH) {
        cssH = maxH;
        cssW = Math.round(cssH * (aspectW / aspectH));
      }
      cv.style.width = cssW + 'px';
      cv.style.height = cssH + 'px';
      cv.width = Math.round(cssW * dpr);
      cv.height = Math.round(cssH * dpr);
      K = cv.width / aspectW;
      stageWrap.style.width = '100%';
    } else {
      const sc = Math.min(innerWidth / VW, innerHeight / VH);
      const cssW = Math.floor(VW * sc);
      const cssH = Math.floor(VH * sc);
      cv.style.width = cssW + 'px';
      cv.style.height = cssH + 'px';
      cv.width = Math.round(VW * sc * dpr);
      cv.height = Math.round(VH * sc * dpr);
      K = cv.width / VW;
      stageWrap.style.width = cssW + 'px';
      stageWrap.style.height = cssH + 'px';
    }
    mobileDockSig = '';
    a11ySig = '';
  }
  addEventListener('resize', resize);
  resize();

  // ---------- Cell & Lightmap Rendering ----------
  const C = (r, g, b, a = 255) => (a << 24 | b << 16 | g << 8 | r) >>> 0;
  const SANDC = [C(232, 205, 146), C(222, 192, 130), C(240, 216, 160), C(210, 180, 120)];
  const PLANTC = [C(64, 150, 78), C(78, 170, 88), C(54, 128, 70), C(92, 184, 96)];
  const RICHC = [C(120, 180, 70), C(140, 196, 80), C(104, 160, 60), C(156, 206, 90)];
  const BRAMC = [C(116, 82, 56), C(92, 62, 44), C(138, 100, 64), C(74, 50, 38)];
  const ASHC = [C(150, 150, 158), C(128, 128, 138), C(170, 170, 176), C(110, 110, 122)];
  const WATC = [C(58, 140, 214, 205), C(64, 150, 222, 205), C(52, 130, 206, 205), C(70, 158, 226, 205)];
  const DEWC = [C(92, 216, 236, 215), C(112, 230, 245, 220), C(78, 198, 226, 215), C(132, 242, 252, 220)];
  const PSEED_C = [C(245, 190, 205), C(155, 190, 235), C(238, 175, 115), C(225, 232, 245)];
  const SEASON_PAL = [
    [C(255, 178, 212), C(255, 198, 224), C(245, 148, 192)],
    [C(116, 172, 255), C(152, 162, 255), C(96, 196, 245)],
    [C(255, 168, 72), C(242, 112, 68), C(255, 206, 86)],
    [C(238, 246, 255), C(216, 232, 250), C(255, 160, 186)],
  ];
  const SEASON_CENTER = [C(255, 240, 170), C(235, 248, 255), C(255, 244, 180), C(255, 214, 118)];
  const SEASON_SPARK = ['255,190,220', '145,195,255', '255,180,100', '235,245,255'];

  const cellCv = document.createElement('canvas'); cellCv.width = W; cellCv.height = H;
  const cellCtx = cellCv.getContext('2d'), cellImg = cellCtx.createImageData(W, H), cell32 = new Uint32Array(cellImg.data.buffer);
  const lightCv = document.createElement('canvas'); lightCv.width = W; lightCv.height = H;
  const lightCtx = lightCv.getContext('2d'), lightImg = lightCtx.createImageData(W, H), light32 = new Uint32Array(lightImg.data.buffer);
  const blurCv = document.createElement('canvas'); blurCv.width = W * 2; blurCv.height = H * 2;
  const blurCtx = blurCv.getContext('2d');

  function addLightPixel(idx, r, g, b, a) {
    const cur = light32[idx];
    if (!cur) { light32[idx] = C(r, g, b, a); return; }
    const cr = cur & 255, cg = (cur >>> 8) & 255, cb = (cur >>> 16) & 255, ca = (cur >>> 24) & 255;
    light32[idx] = C(Math.min(255, cr + r), Math.min(255, cg + g), Math.min(255, cb + b), Math.min(255, Math.max(ca, a)));
  }

  function renderCells(sObj, fr) {
    const g = sObj.g, a = sObj.a, d = sObj.d, n = W * H, sh = (fr >> 2) * 37;
    const moonBoost = sObj.stage && sObj.stage.free ? (sObj.moonPhase === 2 ? 1.22 : (sObj.moonPhase === 0 ? 0.65 : 1)) : 1;
    for (let p = 0; p < n; p++) {
      const t = g[p]; let c = 0, l = 0; const nz = NOISE[p];
      switch (t) {
        case ROCK: c = sObj.rock[p]; break;
        case SAND: c = SANDC[nz & 3]; break;
        case WATER: {
          const up = p >= W ? g[p - W] : EMPTY;
          if (up === EMPTY || up === STEAM || up === FLAME) c = C(170, 226, 250, 235);
          else c = (NOISE[(p + sh) % n] & 15) === 0 ? C(110, 190, 240, 215) : WATC[nz & 3];
          break;
        }
        case DEW: {
          const up = p >= W ? g[p - W] : EMPTY;
          if (up === EMPTY || up === STEAM || up === FLAME) c = C(195, 252, 255, 245);
          else c = (NOISE[(p + sh) % n] & 7) === 0 ? C(170, 248, 255, 235) : DEWC[nz & 3];
          l = C(80, 195, 225, Math.min(90, Math.round(42 * moonBoost)));
          break;
        }
        case SEED: c = (nz & 1) ? C(214, 178, 120) : C(190, 150, 96); break;
        case PSEED: c = PSEED_C[(a[p] >> 4) & 3]; break;
        case PLANT: {
          const av = a[p];
          if (av & 4) {
            c = (av & 8) ? C(215, 245, 255) : C(255, 160, 200);
            l = (av & 8) ? C(130, 225, 245, 105) : C(255, 150, 200, 95);
          } else if (av & 8) {
            c = (av & 1) ? C(156, 248, 232) : C(110, 218, 198);
            l = C(90, 200, 215, 28);
          } else if (av & 1) {
            c = C(132, 222, 128);
          } else {
            c = (av & 2 ? RICHC : PLANTC)[(nz + d[p]) & 3];
          }
          break;
        }
        case PETAL: {
          const ssn = a[p] & 3, isCenter = a[p] & 4, isMoon = a[p] & 8;
          if (isCenter) {
            c = SEASON_CENTER[ssn];
            l = isMoon ? C(130, 215, 240, 62) : C(255, 215, 160, 42);
          } else {
            c = SEASON_PAL[ssn][(nz + p) % 3];
            if (isMoon) l = C(100, 195, 230, 26);
          }
          break;
        }
        case FLAME: { const life = a[p]; c = life > 9 ? C(255, 244, 170) : life > 4 ? C(255, 176, 64) : C(232, 84, 40, 220); l = C(255, 150, 60, 255); break; }
        case BURN: c = ((nz + fr) & 3) < 2 ? C(255, 208, 90) : C(255, 120, 40); l = C(255, 140, 50, 255); break;
        case EMBER: c = ((nz + (fr >> 1)) & 3) ? C(255, 120, 50) : C(255, 200, 100); l = C(255, 110, 40, 255); break;
        case ASH: c = ASHC[nz & 3]; break;
        case STEAM: {
          const isDew = a[p] & 128;
          c = isDew ? C(205, 246, 255, 105 + (nz & 63)) : C(236, 244, 252, 90 + (nz & 63));
          if (isDew) l = C(130, 228, 255, 70);
          break;
        }
        case BRAMBLE: c = BRAMC[(nz + ((p % W) >> 1) + ((p / W) | 0)) & 3]; break;
        case ICE: c = nz < 36 ? C(240, 252, 255, 245) : (nz & 1 ? C(176, 222, 246, 235) : C(160, 212, 242, 235)); break;
        case BUD: {
          const b = sObj.buds[d[p]];
          if (b && b.done) {
            c = b.moonlit ? C(210, 246, 255) : C(255, 190, 220);
            l = b.moonlit ? C(145, 232, 255, 170) : C(255, 170, 210, 190);
          } else c = C(70, 140, 90);
          break;
        }
        case LANTERN: {
          const L = sObj.lanterns[d[p]];
          if (L && L.lit) { c = C(255, 214, 120); l = C(255, 190, 90, 255); }
          else c = C(84, 78, 110);
          break;
        }
      }
      cell32[p] = c; light32[p] = l;
    }

    // Cosmetic vine leaves
    for (let p = W; p < n - W; p++) {
      if (g[p] !== PLANT) continue;
      const h = (NOISE[p] + d[p] * 7) & 15;
      if (h > 3) continue;
      const q = p + ((h & 1) ? 1 : -1);
      if (g[q] === EMPTY) {
        const av = a[p];
        cell32[q] = (av & 8) ? C(138, 235, 220, 235) : ((av & 2) ? C(150, 200, 84, 235) : C(96, 190, 104, 235));
        if (h < 2 && g[q - W] === EMPTY) cell32[q - W] = (av & 8) ? C(110, 205, 205, 200) : C(70, 160, 86, 200);
      }
    }

    // Fireflies as dynamic lightmap sources
    if (sObj.fireflies && sObj.fireflies.length) {
      for (const f of sObj.fireflies) {
        const fx = f.x | 0, fy = f.y | 0;
        const pulse = (0.65 + 0.35 * Math.sin(f.phase)) * (f.linger > 0 ? 1.15 : 1);
        const rr = f.boost > 0 ? 130 : 225, gg = f.boost > 0 ? 235 : 245, bb = f.boost > 0 ? 255 : 120;
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > 10) continue;
          const x = fx + dx, y = fy + dy;
          if (x < 0 || x >= W || y < 0 || y >= H) continue;
          const al = Math.min(240, Math.round(145 * pulse * (1 - d2 / 11)));
          addLightPixel(y * W + x, rr, gg, bb, al);
        }
      }
    }

    cellCtx.putImageData(cellImg, 0, 0);
    lightCtx.putImageData(lightImg, 0, 0);
    blurCtx.clearRect(0, 0, blurCv.width, blurCv.height);
    blurCtx.save();
    blurCtx.filter = 'blur(3px)';
    blurCtx.drawImage(lightCv, 0, 0, blurCv.width, blurCv.height);
    blurCtx.restore();
  }

  const TOOLCOL = {
    sand: '#e8cd92',
    water: '#5fb4ea',
    seed: '#c9a26b',
    ember: '#ff7a3c',
    dew: '#7af0ff',
    firefly: '#e6ff7a',
    petal: '#ff9ec8',
  };
  const TOOLORDER = ['sand', 'water', 'seed', 'ember', 'dew', 'firefly', 'petal'];
  const SEASON_KEYS = ['auto', 'spring', 'summer', 'autumn', 'winter'];
  const SEASON_DOTS = ['#d8c4ff', '#ffa8cf', '#78b8ff', '#ff9e52', '#eef6ff'];
  const MOON_KEYS = ['new', 'half', 'full'];
  const MOON_ICONS = ['🌒', '🌓', '🌕'];

  const stageTools = () => TOOLORDER.filter(k => k in sim.stage.tools);
  const unlocked = (i) => i === 0 || i === 9 || !!save.done[i - 1];

  function makeThumb(i) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; thumbs[i] = c;
    const cx = c.getContext('2d');
    if (save.thumbs[i]) {
      const im = new Image();
      im.onload = () => { cx.clearRect(0, 0, W, H); cx.drawImage(im, 0, 0); };
      im.src = save.thumbs[i];
    } else {
      const s = new Sim().load(STAGES[i]);
      renderCells(s, 0);
      cx.drawImage(cellCv, 0, 0);
    }
  }
  for (let i = 0; i < STAGES.length; i++) makeThumb(i);

  function getStageText(stage, idx) {
    if (!stage || stage.custom || idx < 0 || idx >= STAGES.length) {
      return {
        name: (stage && stage.name) || I18N.t('defaultCustomTitle'),
        poem: (stage && stage.poem) || I18N.t('defaultCustomPoem'),
        hint: (stage && stage.hint) || '',
      };
    }
    return I18N.stage(idx);
  }

  function startStage(i) {
    Sound.stopPours();
    openedFromHash = false;
    stageIdx = i;
    sim = new Sim().load(STAGES[i]);
    const ts = stageTools();
    tool = ts.includes('water') ? 'water' : ts[0];
    mode = 'play'; winT = -1; outT = 0; hintOpen = false; cardModalOpen = false; journalOpen = false; resetConfirmOpen = false;
    pouring = false; parts = []; toasts = [];
    resize();
  }

  function startCustomStage(stageObj, opts = {}) {
    Sound.stopPours();
    openedFromHash = !!opts.fromHash;
    stageIdx = -1;
    sim = new Sim().load(stageObj);
    const ts = stageTools();
    tool = ts.includes('water') ? 'water' : ts[0];
    mode = 'play'; winT = -1; outT = 0; hintOpen = false; cardModalOpen = false; journalOpen = false; resetConfirmOpen = false;
    pouring = false; parts = []; toasts = [];
    resize();
  }

  function clearUrlHash() {
    if (location.hash && location.hash.startsWith('#code=')) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { location.hash = ''; }
    }
  }

  function leaveStage(forceShelf = false) {
    Sound.stopPours();
    const wasCustom = sim && sim.stage && sim.stage.custom;
    if (sim && !wasCustom && stageIdx >= 0 && stageIdx < STAGES.length) {
      renderCells(sim, frame);
      const cx = thumbs[stageIdx].getContext('2d'); cx.clearRect(0, 0, W, H); cx.drawImage(cellCv, 0, 0);
      if (save.done[stageIdx] && sim.won) { try { save.thumbs[stageIdx] = cellCv.toDataURL(); } catch (e) { } persist(); }
      else if (!save.thumbs[stageIdx]) makeThumb(stageIdx);
    }
    pouring = false; parts = []; toasts = []; cardModalOpen = false; hintOpen = false;
    if (forceShelf || !wasCustom) {
      if (openedFromHash) { clearUrlHash(); openedFromHash = false; }
      mode = 'shelf';
    } else {
      mode = 'editor';
      Editor.invalidateRender();
    }
    if (!wasCustom && !save.ended && [0, 1, 2, 3, 4, 5, 6, 7, 8].every(i => save.done[i])) {
      endingOpen = true; save.ended = true; persist(); Sound.win();
    }
    resize();
  }

  function openWorkshop() {
    Sound.stopPours();
    pouring = false; toasts = [];
    mode = 'editor';
    Editor.invalidateRender();
    resize();
  }

  function openJournal() {
    Sound.stopPours();
    pouring = false;
    journalOpen = true;
    resize();
  }

  function openResetConfirm() {
    Sound.stopPours();
    pouring = false;
    resetConfirmOpen = true;
    resize();
  }

  function openCardModal() {
    Sound.stopPours();
    cardModalOpen = true;
    cardPreviewDirty = true;
    pouring = false;
    Sound.click();
    resize();
  }

  function toast(title, sub = '', tag = '', meta = null) {
    toasts.push(Object.assign({ title, sub, tag, t: 0 }, meta || {}));
  }

  function refreshToastTranslations() {
    for (const t of toasts) {
      if (t.discId) {
        const d = I18N.disc(t.discId);
        if (d) { t.title = d.name; t.sub = d.formula; t.tag = I18N.t('toastPrefix'); }
      } else {
        if (t.titleKey) t.title = I18N.t(t.titleKey, t.titleParams);
        if (t.subKey) t.sub = I18N.t(t.subKey, t.subParams);
        if (t.tagKey) t.tag = I18N.t(t.tagKey);
      }
    }
  }

  const sx = (x) => JX + (x + 0.5) * S, sy = (y) => JY + (y + 0.5) * S;
  function spark(x, y, n, col, sp = 2.2, life = 60) {
    for (let i = 0; i < n; i++) {
      const an = Math.random() * 6.283, v = Math.random() * sp;
      parts.push({ x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v - 0.6, life: life * (0.5 + Math.random()), max: life, col, size: 1.5 + Math.random() * 2.5, g: 0.01 });
    }
  }

  function handleEvents() {
    for (const ev of sim.events) {
      switch (ev[0]) {
        case 'disc':
          if (!save.disc[ev[1]]) {
            save.disc[ev[1]] = 1; persist();
            const D = I18N.disc(ev[1]);
            if (D) toast(D.name, D.formula, I18N.t('toastPrefix'), { discId: ev[1] });
            Sound.disc();
          }
          break;
        case 'sprout': Sound.sprout(); spark(sx(ev[1]), sy(ev[2]), 8, '180,255,160', 1.6, 40); break;
        case 'feed': Sound.feed(ev[1].water); spark(sx(ev[1].x), sy(ev[1].y), 2, ev[1].src === 3 ? '150,245,255' : '170,230,255', 1.2, 30); break;
        case 'bloom':
          Sound.bloom();
          spark(sx(ev[1].x), sy(ev[1].y), 46, '255,200,230', 3.4, 90);
          spark(sx(ev[1].x), sy(ev[1].y), 20, '255,240,170', 2, 70);
          break;
        case 'dew_bloom':
          Sound.dewBloom();
          spark(sx(ev[1].x), sy(ev[1].y), 34, '150,245,255', 3.0, 80);
          spark(sx(ev[1].x), sy(ev[1].y), 14, '255,244,185', 2.0, 65);
          break;
        case 'petal_bloom':
          Sound.petalBloom(ev[3]);
          spark(sx(ev[1]), sy(ev[2]), 18, SEASON_SPARK[ev[3] & 3], 2.1, 60);
          if (ev[4]) spark(sx(ev[1]), sy(ev[2]), 10, '160,245,255', 1.8, 55);
          break;
        case 'firefly_spawn':
          Sound.fireflySpawn();
          spark(sx(ev[1]), sy(ev[2]), 5, '230,255,150', 1.2, 25);
          break;
        case 'nectar_sip':
          Sound.nectarSip();
          spark(sx(ev[1]), sy(ev[2]), 6, '255,240,165', 1.1, 28);
          break;
        case 'lit': Sound.lit(); spark(sx(ev[1].x), sy(ev[1].y), 40, '255,200,110', 3, 80); break;
        case 'win':
          winT = 0;
          if (sim.stage.custom && sim.stage.sig && !sim.stage.free) {
            if (Editor.markVerified(sim.stage.sig)) {
              sim.stage.verified = true;
              toast(I18N.t('verifiedToast'), sim.stage.name || I18N.t('defaultCustomTitle'), I18N.t('noticeTag'), { titleKey: 'verifiedToast', tagKey: 'noticeTag' });
            }
          } else if (!sim.stage.custom && stageIdx >= 0) {
            save.done[stageIdx] = true; persist();
          }
          Sound.win();
          break;
      }
    }
    sim.events.length = 0;
  }

  function tickSim() {
    let poured = 0;
    if (pouring && !journalOpen && !cardModalOpen && !resetConfirmOpen) {
      poured = sim.pour(tool, cursorX);
      if (poured) everPoured = true;
      if (!(sim.budget[tool] > 0) && !poured) { if (frame % 20 === 0) { Sound.empty(); shake = 10; } }
    }
    sim.step(); handleEvents();
    Sound.frame(tool, poured > 0 || (pouring && sim.budget[tool] > 0), sim.cnt);
    const c = sim.cnt;
    c.grow = c.hiss = c.drip = c.melt = c.dewGlow = c.fireflyOrbit = 0; c.growDepth = 0;
    if (winT >= 0) winT++;
    let out = false;
    for (const k in sim.budget) if (sim.budget0[k] !== Infinity && sim.budget[k] <= 0) out = true;
    outT = out && !sim.won && !sim.stage.free ? outT + 1 : 0;
  }

  // ---------- Drawing Helpers ----------
  function rr(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function text(s, x, y, size, col, align = 'left', weight = 600) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.fillStyle = col;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
  }
  function wrap(s, x, y, maxW, size, col, lh, align = 'left', maxLines = 0) {
    ctx.font = `600 ${size}px ${FONT}`; ctx.fillStyle = col;
    ctx.textAlign = align; ctx.textBaseline = 'middle';
    const lines = I18N.wrapLines(ctx, s, maxW);
    const shown = maxLines > 0 ? lines.slice(0, maxLines) : lines;
    if (maxLines > 0 && lines.length > maxLines) {
      shown[maxLines - 1] = I18N.fitText(ctx, shown[maxLines - 1].replace(/[….]$/, '') + '…', maxW);
    }
    let yy = y;
    for (const line of shown) { ctx.fillText(line, x, yy); yy += lh; }
    return yy;
  }
  function button(x, y, w, h, label, fn, o = {}) {
    const hov = !o.disabled && mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
    rr(x, y, w, h, Math.min(14, h / 2));
    if (o.disabled) {
      ctx.fillStyle = 'rgba(100,115,175,0.08)';
    } else if (o.danger) {
      ctx.fillStyle = hov ? 'rgba(180,68,84,0.85)' : 'rgba(128,44,58,0.75)';
    } else if (o.primary) {
      ctx.fillStyle = hov ? '#ffd98a' : '#f2c46a';
    } else {
      ctx.fillStyle = hov ? 'rgba(150,180,255,0.30)' : 'rgba(120,150,230,0.16)';
    }
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = o.disabled
      ? 'rgba(160,175,220,0.16)'
      : o.danger
        ? 'rgba(255,156,144,0.75)'
        : (o.pulse ? `rgba(255,220,140,${0.5 + 0.5 * Math.sin(frame * 0.15)})` : 'rgba(190,210,255,0.35)');
    ctx.stroke();
    const col = o.disabled ? 'rgba(165,180,225,0.4)' : (o.primary ? '#3a2a10' : (o.danger ? '#fff0ee' : '#e6ecff'));
    text(label, x + w / 2, y + h / 2 + 1, o.size || 15, col, 'center', o.primary ? 700 : 600);
    if (!o.disabled) buttons.push({ x, y, w, h, fn });
  }

  function setActiveLang(lg) {
    I18N.setLang(lg);
    save.lang = lg;
    persist();
    cardPreviewDirty = true;
    Editor.invalidateRender();
    refreshToastTranslations();
    Sound.click();
    mobileDockSig = '';
    a11ySig = '';
  }

  function drawLangSwitcher(x, y, w, h) {
    rr(x, y, w, h, h / 2);
    ctx.fillStyle = 'rgba(24,30,66,0.78)'; ctx.fill();
    ctx.strokeStyle = 'rgba(190,210,255,0.3)'; ctx.lineWidth = 1.2; ctx.stroke();
    const segW = w / I18N.langs.length;
    I18N.langs.forEach((lg, idx) => {
      const sx0 = x + idx * segW, act = I18N.lang === lg;
      const hov = mouse.x >= sx0 && mouse.x <= sx0 + segW && mouse.y >= y && mouse.y <= y + h;
      if (act || hov) {
        rr(sx0 + 2, y + 2, segW - 4, h - 4, (h - 4) / 2);
        ctx.fillStyle = act ? 'rgba(242,196,106,0.28)' : 'rgba(150,180,255,0.16)';
        ctx.fill();
        if (act) { ctx.strokeStyle = 'rgba(255,226,160,0.75)'; ctx.lineWidth = 1; ctx.stroke(); }
      }
      text(I18N.labels[lg], sx0 + segW / 2, y + h / 2 + 1, h > 30 ? 12 : 11, act ? '#fff2c8' : '#b4c2ee', 'center', act ? 700 : 600);
      buttons.push({ x: sx0, y, w: segW, h, fn: () => setActiveLang(lg) });
    });
  }

  const stars = []; { const r = mulberry32(5); for (let i = 0; i < 90; i++) stars.push([r() * VW, r() * 420, r() * 1.4 + 0.4, r() * 6.28]); }
  function drawBG(moonX, moonY, moonR, phase = 2) {
    const gr = ctx.createLinearGradient(0, 0, 0, VH);
    if (phase === 0) {
      gr.addColorStop(0, '#070b20'); gr.addColorStop(0.6, '#101534'); gr.addColorStop(1, '#171430');
    } else if (phase === 1) {
      gr.addColorStop(0, '#0a0f28'); gr.addColorStop(0.6, '#13183b'); gr.addColorStop(1, '#1b1836');
    } else {
      gr.addColorStop(0, '#0d1230'); gr.addColorStop(0.6, '#161c40'); gr.addColorStop(1, '#1d1b3a');
    }
    ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, VH);
    for (const s of stars) { ctx.globalAlpha = 0.35 + 0.3 * Math.sin(frame * 0.02 + s[3]); ctx.fillStyle = '#dfe8ff'; ctx.beginPath(); ctx.arc(s[0], s[1], s[2], 0, 6.3); ctx.fill(); }
    ctx.globalAlpha = 1;

    const haloAl = phase === 2 ? 0.30 : (phase === 1 ? 0.21 : 0.12);
    const haloScale = phase === 2 ? 5.2 : (phase === 1 ? 4.2 : 3.2);
    const mg = ctx.createRadialGradient(moonX, moonY, moonR * 0.5, moonX, moonY, moonR * haloScale);
    mg.addColorStop(0, `rgba(200,215,255,${haloAl})`); mg.addColorStop(1, 'rgba(200,215,255,0)');
    ctx.fillStyle = mg; ctx.fillRect(moonX - moonR * haloScale, moonY - moonR * haloScale, moonR * haloScale * 2, moonR * haloScale * 2);

    if (phase === 0) {
      ctx.save(); ctx.beginPath(); ctx.arc(moonX, moonY, moonR, 0, 6.3); ctx.clip();
      ctx.fillStyle = 'rgba(40,52,95,0.42)'; ctx.fillRect(moonX - moonR, moonY - moonR, moonR * 2, moonR * 2);
      ctx.fillStyle = '#dce7ff'; ctx.beginPath(); ctx.arc(moonX, moonY, moonR, 0, 6.3); ctx.fill();
      ctx.fillStyle = '#0c112d'; ctx.beginPath(); ctx.arc(moonX - moonR * 0.38, moonY - moonR * 0.12, moonR * 0.92, 0, 6.3); ctx.fill();
      ctx.restore();
    } else if (phase === 1) {
      ctx.save(); ctx.beginPath(); ctx.arc(moonX, moonY, moonR, 0, 6.3); ctx.clip();
      ctx.fillStyle = 'rgba(32,42,82,0.5)'; ctx.fillRect(moonX - moonR, moonY - moonR, moonR * 2, moonR * 2);
      ctx.fillStyle = '#eaf1ff'; ctx.fillRect(moonX, moonY - moonR, moonR, moonR * 2);
      ctx.restore();
    } else {
      ctx.fillStyle = '#eef2ff'; ctx.beginPath(); ctx.arc(moonX, moonY, moonR, 0, 6.3); ctx.fill();
      ctx.fillStyle = 'rgba(180,195,235,0.5)'; ctx.beginPath(); ctx.arc(moonX - moonR * 0.3, moonY - moonR * 0.2, moonR * 0.18, 0, 6.3); ctx.arc(moonX + moonR * 0.25, moonY + moonR * 0.3, moonR * 0.25, 0, 6.3); ctx.fill();
    }
  }
  function wood(x, y, w, h) {
    const gr = ctx.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#7a563d'); gr.addColorStop(0.15, '#5e4130'); gr.addColorStop(1, '#3a2820');
    ctx.fillStyle = gr; ctx.fillRect(x, y, w, h); ctx.fillStyle = 'rgba(255,220,180,0.18)'; ctx.fillRect(x, y, w, 2);
  }
  function drawParts() {
    ctx.globalCompositeOperation = 'lighter';
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life--; if (p.life <= 0) { parts.splice(i, 1); continue; }
      if (p.fly) { p.vx += (Math.random() - 0.5) * 0.12; p.vy += (Math.random() - 0.5) * 0.12 - 0.002; p.vx *= 0.97; p.vy *= 0.97; if (p.x < JX + 10 || p.x > JX + JW - 10) p.vx *= -1; if (p.y < 40) p.vy += 0.05; }
      else { p.vy += p.g; p.vx *= 0.98; p.vy *= 0.98; }
      p.x += p.vx; p.y += p.vy;
      const al = p.fly ? (0.5 + 0.5 * Math.sin(p.life * 0.12 + p.size * 9)) * Math.min(1, p.life / 40) : p.life / p.max;
      ctx.fillStyle = `rgba(${p.col},${al.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 6.3); ctx.fill();
      if (p.fly) { ctx.fillStyle = `rgba(${p.col},${(al * 0.25).toFixed(3)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 4, 0, 6.3); ctx.fill(); }
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  function glow(x, y, r, col, al) {
    const gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},${al})`); gr.addColorStop(1, `rgba(${col},0)`);
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.globalCompositeOperation = 'source-over';
  }
  function drawBud(b) {
    const x = sx(b.x), y = sy(b.y), ang = { up: 0, down: Math.PI, right: Math.PI / 2, left: -Math.PI / 2 }[b.dir];
    const f = Math.min(1, b.water / b.need);
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang + Math.sin(frame * 0.03 + b.x) * 0.06); ctx.scale(1.3, 1.3);
    ctx.strokeStyle = '#3c8a58'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 15); ctx.lineTo(0, 4); ctx.stroke();
    ctx.fillStyle = '#4c9c62'; ctx.beginPath(); ctx.ellipse(-7, 11, 7, 3, -0.5, 0, 6.3); ctx.ellipse(7, 11, 7, 3, 0.5, 0, 6.3); ctx.fill();
    if (!b.done) {
      const w = 8 + f * 4, h = 13 + f * 3;
      ctx.fillStyle = b.moonlit ? `rgb(${120 + f * 120 | 0},${215 + f * 35 | 0},${225 + f * 30 | 0})` : `rgb(${104 + f * 130 | 0},${190 + f * 30 | 0},${128 + f * 70 | 0})`;
      ctx.beginPath(); ctx.moveTo(0, -h); ctx.bezierCurveTo(w * 1.2, -h * 0.3, w, 8, 0, 9); ctx.bezierCurveTo(-w, 8, -w * 1.2, -h * 0.3, 0, -h); ctx.fill();
      ctx.strokeStyle = 'rgba(20,60,40,0.45)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, -h + 2); ctx.quadraticCurveTo(w * 0.4, 0, 0, 8); ctx.stroke();
      ctx.fillStyle = b.moonlit ? '#bff8ff' : '#ffb8d6'; ctx.beginPath(); ctx.ellipse(0, -h + 3, 2.6, 3.6, 0, 0, 6.3); ctx.fill();
      ctx.restore();
      if (b.water > 0) {
        ctx.strokeStyle = b.moonlit ? 'rgba(160,248,255,0.95)' : 'rgba(150,220,255,0.9)';
        ctx.lineWidth = 3.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(x, y, 24, -Math.PI / 2, -Math.PI / 2 + f * 6.283); ctx.stroke();
      } else {
        ctx.strokeStyle = `rgba(150,220,255,${0.3 + 0.2 * Math.sin(frame * 0.06)})`; ctx.lineWidth = 2; ctx.setLineDash([4, 6]);
        ctx.beginPath(); ctx.arc(x, y, 24, frame * 0.01, frame * 0.01 + 6.3); ctx.stroke(); ctx.setLineDash([]);
      }
    } else {
      const age = (sim.tick - b.t) / 50, o = age >= 1 ? 1 : Math.max(0.05, 1 + 2.2 * Math.pow(age - 1, 3) + 1.2 * Math.pow(age - 1, 2));
      for (let i = 0; i < 6; i++) {
        ctx.save(); ctx.rotate(i * Math.PI / 3 + 0.2); ctx.translate(0, -9 * o);
        ctx.fillStyle = b.moonlit ? (i & 1 ? '#e2f4ff' : '#ffb8de') : (i & 1 ? '#ffc4dd' : '#ffa8cc');
        ctx.beginPath(); ctx.ellipse(0, 0, 6 * o, 11 * o, 0, 0, 6.3); ctx.fill(); ctx.restore();
      }
      ctx.fillStyle = b.moonlit ? '#e8fbff' : '#fff2b0';
      ctx.beginPath(); ctx.arc(0, 0, 5 * o, 0, 6.3); ctx.fill();
      ctx.restore();
      glow(x, y, 70 + Math.sin(frame * 0.05 + b.x) * 6, b.moonlit ? '160,235,255' : '255,190,220', b.moonlit ? 0.44 : 0.35);
    }
  }
  function drawLantern(l) {
    const x = sx(l.x), y = sy(l.y) - 2;
    ctx.strokeStyle = '#2c2840'; ctx.lineWidth = 2.5; ctx.beginPath();
    if (l.hang) { ctx.moveTo(x, y - 16); ctx.lineTo(x, y - 11); } else { ctx.moveTo(x - 6, y + 12); ctx.lineTo(x + 6, y + 12); }
    ctx.stroke();
    rr(x - 8, y - 11, 16, 22, 5); ctx.fillStyle = l.lit ? '#ffdc8c' : '#57507a'; ctx.fill();
    ctx.strokeStyle = l.lit ? 'rgba(200,120,40,0.6)' : 'rgba(30,26,50,0.7)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = -1; i <= 1; i++) { ctx.moveTo(x - 8, y + i * 5.5); ctx.lineTo(x + 8, y + i * 5.5); } ctx.stroke();
    ctx.fillStyle = '#2c2840'; ctx.fillRect(x - 6, y - 13, 12, 3); ctx.fillRect(x - 6, y + 10, 12, 3);
    if (l.lit) glow(x, y, 86 + Math.sin(frame * 0.3) * 5 + Math.sin(frame * 0.11) * 5, '255,180,90', 0.5);
    else { ctx.strokeStyle = `rgba(255,190,110,${0.3 + 0.2 * Math.sin(frame * 0.06)})`; ctx.lineWidth = 2; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.arc(x, y, 24, frame * 0.01, frame * 0.01 + 6.3); ctx.stroke(); ctx.setLineDash([]); }
  }
  function drawNectar(sObj) {
    if (!sObj.nectar || !sObj.nectar.length) return;
    for (const m of sObj.nectar) {
      const mx = sx(m.x), my = sy(m.y);
      const pulse = 0.5 + 0.45 * Math.sin(m.phase);
      const col = m.tone === 4 ? '170,245,255' : '255,222,150';
      glow(mx, my, 10, col, 0.34 * pulse);
      ctx.fillStyle = `rgba(255,248,210,${(0.75 * pulse).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(mx, my, 1.5, 0, 6.3); ctx.fill();
    }
  }
  function drawFireflies(sObj) {
    if (!sObj.fireflies || !sObj.fireflies.length) return;
    for (const f of sObj.fireflies) {
      const fx = sx(f.x), fy = sy(f.y);
      const pulse = (0.65 + 0.35 * Math.sin(f.phase)) * (f.linger > 0 ? 1.15 : 1);
      const col = f.boost > 0 ? '145,245,255' : (f.orbiting ? '255,242,155' : '225,255,135');
      glow(fx, fy, (f.boost > 0 ? 28 : 20) * pulse, col, 0.5);
      ctx.fillStyle = `rgba(255,255,225,${Math.min(1, pulse).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(fx, fy, f.boost > 0 ? 3.2 : 2.5, 0, 6.3); ctx.fill();
    }
  }
  function jarPath(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h - r); ctx.arcTo(x, y + h, x + r, y + h, r); ctx.lineTo(x + w - r, y + h); ctx.arcTo(x + w, y + h, x + w, y + h - r, r); ctx.lineTo(x + w, y); }

  // ---------- Play Screen ----------
  function drawPlay() {
    const phase = sim.stage.free ? sim.moonPhase : 2;
    drawBG(1010, 62, 26, phase);
    wood(0, 690, VW, 30);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(JX + JW / 2, 694, JW / 2 + 30, 9, 0, 0, 6.3); ctx.fill();

    // Jar interior
    jarPath(JX, JY, JW, JH, 45); ctx.closePath();
    const jg = ctx.createLinearGradient(0, JY, 0, JY + JH); jg.addColorStop(0, 'rgba(34,48,98,0.55)'); jg.addColorStop(1, 'rgba(14,20,48,0.8)'); ctx.fillStyle = jg; ctx.fill();
    renderCells(sim, frame);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(cellCv, JX, JY, JW, JH);
    ctx.imageSmoothingEnabled = true;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.85; ctx.drawImage(blurCv, JX, JY, JW, JH); ctx.restore();
    for (const b of sim.buds) drawBud(b);
    for (const l of sim.lanterns) drawLantern(l);
    drawNectar(sim);
    drawFireflies(sim);
    drawParts();

    // Glass highlight
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    jarPath(JX - 4, JY - 14, JW + 8, JH + 18, 50); ctx.strokeStyle = 'rgba(170,215,255,0.5)'; ctx.lineWidth = 7; ctx.stroke();
    jarPath(JX - 4, JY - 14, JW + 8, JH + 18, 50); ctx.strokeStyle = 'rgba(235,248,255,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(200,230,255,0.75)'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(JX - 16, JY - 16); ctx.lineTo(JX - 2, JY - 16); ctx.moveTo(JX + JW + 2, JY - 16); ctx.lineTo(JX + JW + 16, JY - 16); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(JX + 22, JY + 40); ctx.lineTo(JX + 22, JY + JH - 120); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(JX + JW - 18, JY + 90); ctx.lineTo(JX + JW - 18, JY + 260); ctx.stroke();

    const overlay = journalOpen || cardModalOpen || resetConfirmOpen;
    if ((cursorIn || (lastPointerType === 'touch' && pouring)) && !overlay) {
      const x = sx(cursorX), col = TOOLCOL[tool], have = sim.budget[tool] > 0;
      let ly = 1; while (ly < H - 1 && sim.g[ly * W + cursorX] === EMPTY) ly++;
      ctx.setLineDash([3, 7]); ctx.strokeStyle = 'rgba(255,255,255,0.24)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, JY + 4); ctx.lineTo(x, JY + ly * S); ctx.stroke(); ctx.setLineDash([]);
      ctx.save(); ctx.translate(x + 16, JY - 40 + (pouring ? 3 : 0) + Math.sin(frame * 0.08) * 1.5); ctx.rotate(pouring ? -2.2 : -1.9);
      rr(-22, -11, 40, 22, 9); ctx.fillStyle = 'rgba(200,230,255,0.22)'; ctx.fill(); ctx.strokeStyle = 'rgba(220,240,255,0.8)'; ctx.lineWidth = 2; ctx.stroke();
      if (have) { rr(-4, -8, 19, 16, 6); ctx.fillStyle = col; ctx.fill(); }
      ctx.fillStyle = '#8a6244'; ctx.fillRect(-27, -8, 6, 16);
      ctx.restore();
      ctx.fillStyle = have ? col : 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.moveTo(x - 6, JY - 12); ctx.lineTo(x + 6, JY - 12); ctx.lineTo(x, JY - 3); ctx.fill();

      // Finger-offset elevated reticle for touch users so thumb never obscures drop column
      if (lastPointerType === 'touch' && pouring) {
        const retY = Math.max(JY + 28, Math.min(JY + JH - 20, touchPointerY - 56));
        ctx.strokeStyle = have ? col : 'rgba(255,255,255,0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x, retY, 16, 0, 6.3); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, retY, 3.5, 0, 6.3); ctx.fill();
      }
    }

    // Desktop side HUDs (skipped when cropped mobile jar view is active)
    if (!isMobileJarView()) {
      const stText = getStageText(sim.stage, stageIdx);
      const badge = sim.stage.custom ? (sim.stage.verified ? '✓' : '✎') : (sim.stage.free ? '∞' : `${stageIdx + 1} / 9`);
      text(badge, 24, 34, 15, sim.stage.verified ? '#ffe2a0' : '#9fb0e6');
      ctx.font = `700 ${stText.name.length > 9 ? 17 : 21}px ${FONT}`;
      const titleLines = I18N.wrapLines(ctx, stText.name, 172).slice(0, 2);
      if (titleLines.length > 1) titleLines[1] = I18N.fitText(ctx, titleLines[1], 172);
      let hdrY = 58;
      for (const ln of titleLines) { text(ln, 24, hdrY, stText.name.length > 9 ? 17 : 21, '#f2f4ff', 'left', 700); hdrY += 24; }
      wrap(stText.poem, 24, hdrY + 8, 172, 12.5, '#aab6e8', 18, 'left', 3);

      const ts = stageTools();
      const compact = ts.length > 4;
      const baseY = compact ? 198 : 228, stepY = compact ? 64 : 96, cardH = compact ? 56 : 82;
      ts.forEach((k, i) => {
        const x = 22 + (k === tool && shake > 0 ? Math.sin(shake * 2) * 4 : 0), y = baseY + i * stepY, w = 176, h = cardH, sel = k === tool;
        const b0 = sim.budget0[k], b = sim.budget[k], f = b0 === Infinity ? 1 : b / b0;
        rr(x, y, w, h, compact ? 14 : 18);
        ctx.fillStyle = sel ? 'rgba(150,180,255,0.24)' : 'rgba(120,150,230,0.10)'; ctx.fill();
        ctx.lineWidth = sel ? 2.5 : 1.5; ctx.strokeStyle = sel ? '#ffe2a0' : 'rgba(190,210,255,0.3)'; ctx.stroke();

        const vx = x + (compact ? 11 : 16), vy = y + (compact ? 8 : 14), vw = compact ? 30 : 44, vh = compact ? 40 : 54;
        ctx.save(); rr(vx, vy, vw, vh, compact ? 8 : 12); ctx.clip();
        ctx.fillStyle = 'rgba(20,28,60,0.8)'; ctx.fillRect(vx, vy, vw, vh);
        ctx.fillStyle = TOOLCOL[k]; ctx.fillRect(vx, vy + vh * (1 - f * 0.92), vw, vh);
        if (k === 'ember') { ctx.fillStyle = 'rgba(255,230,150,0.5)'; for (let j = 0; j < 4; j++) ctx.fillRect(vx + ((j * 13 + frame / 6) % vw), vy + vh - 8 - j * 7, 3, 3); }
        if (k === 'dew') { ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(vx + 5, vy + 8, 3, 3); ctx.fillRect(vx + vw - 9, vy + 18, 2, 2); }
        if (k === 'firefly') { ctx.fillStyle = '#ffffff'; ctx.fillRect(vx + vw / 2 - 2, vy + vh / 2 - 2, 4, 4); }
        ctx.restore();
        rr(vx, vy, vw, vh, compact ? 8 : 12); ctx.strokeStyle = 'rgba(220,240,255,0.7)'; ctx.lineWidth = 1.8; ctx.stroke();

        const tx = x + (compact ? 52 : 74);
        text(I18N.t('tools.' + k), tx, y + (compact ? 20 : 30), compact ? 15 : 19, f > 0 ? '#f2f4ff' : '#7b84ad');
        const qtyTxt = b0 === Infinity ? I18N.t('plenty') : (b <= 0 ? I18N.t('empty') : I18N.t('leftPct', { pct: Math.ceil(f * 100) }));
        text(qtyTxt, tx, y + (compact ? 40 : 56), compact ? 11.5 : 13, b <= 0 ? '#ff9a8a' : '#aab6e8');
        text(String(i + 1), x + w - 14, y + 14, 11, 'rgba(200,215,255,0.6)', 'center');
        buttons.push({ x, y, w, h, fn: () => { tool = k; Sound.select(i); } });
      });
      if (shake > 0) shake--;

      if (tool === 'petal') {
        const py = 656, px0 = 22, pw = 176, ph = 28;
        rr(px0, py, pw, ph, 14); ctx.fillStyle = 'rgba(22,28,62,0.86)'; ctx.fill();
        ctx.strokeStyle = 'rgba(255,190,220,0.45)'; ctx.lineWidth = 1.2; ctx.stroke();
        const ssnName = I18N.t('seasons.' + SEASON_KEYS[sim.petalSeason + 1]);
        text(ssnName, px0 + 12, py + 15, 11, '#ffd9ec');
        for (let sIdx = -1; sIdx <= 3; sIdx++) {
          const dx = px0 + 82 + (sIdx + 1) * 18, dy = py + 14, act = sim.petalSeason === sIdx;
          ctx.fillStyle = SEASON_DOTS[sIdx + 1];
          ctx.beginPath(); ctx.arc(dx, dy, act ? 6.5 : 5, 0, 6.3); ctx.fill();
          if (act) { ctx.strokeStyle = '#fff2c8'; ctx.lineWidth = 1.8; ctx.stroke(); }
          buttons.push({ x: dx - 9, y: py, w: 18, h: ph, fn: () => { sim.petalSeason = sIdx; Sound.click(); } });
        }
      }

      const px = 1082;
      drawLangSwitcher(px, 14, 176, 28);

      if (!sim.stage.free) {
        text(sim.stage.custom ? I18N.t('customHeader') : I18N.t('awakenHeader'), px, 64, 13, '#9fb0e6');
        let gi = 0;
        for (const b of sim.buds) {
          const col = gi % 4, row = (gi / 4) | 0, ix = px + 14 + col * 42, iy = 96 + row * 34;
          ctx.fillStyle = b.done ? (b.moonlit ? '#bfefff' : '#ffa8cc') : 'rgba(120,150,130,0.6)'; ctx.beginPath();
          for (let i = 0; i < 5; i++) ctx.ellipse(ix + Math.cos(i * 1.257) * 7, iy + Math.sin(i * 1.257) * 7, 6, 6, 0, 0, 6.3); ctx.fill();
          ctx.fillStyle = b.done ? '#fff2b0' : 'rgba(60,80,70,0.9)'; ctx.beginPath(); ctx.arc(ix, iy, 4, 0, 6.3); ctx.fill();
          if (b.done) glow(ix, iy, 26, b.moonlit ? '150,240,255' : '255,190,220', 0.35);
          gi++;
        }
        for (const l of sim.lanterns) {
          const col = gi % 4, row = (gi / 4) | 0, ix = px + 14 + col * 42, iy = 96 + row * 34;
          rr(ix - 9, iy - 12, 18, 24, 5); ctx.fillStyle = l.lit ? '#ffdc8c' : 'rgba(87,80,122,0.9)'; ctx.fill();
          if (l.lit) glow(ix, iy, 28, '255,180,90', 0.45);
          gi++;
        }
      } else {
        text(sim.stage.custom ? I18N.t('customHeader') : I18N.t('freeHeader'), px, 58, 13, '#9fb0e6');
        const mKey = MOON_KEYS[sim.moonPhase];
        button(px, 78, 176, 34, `${MOON_ICONS[sim.moonPhase]} ${I18N.t('moonLabel')}: ${I18N.t('moonPhases.' + mKey)}`, () => {
          sim.moonPhase = (sim.moonPhase + 1) % 3;
          Sound.moonPhase(sim.moonPhase);
        }, { size: 12 });
      }

      if (sim.stage.custom) {
        button(px, 404, 176, 38, openedFromHash ? I18N.t('editInWorkshopBtn') : I18N.t('backEditorBtn'), () => {
          Sound.click();
          if (openedFromHash) { clearUrlHash(); openedFromHash = false; }
          openWorkshop();
        }, { size: 13 });
      }
      button(px, 452, 176, 38, I18N.t('cardBtn'), openCardModal, { size: 13 });
      button(px, 500, 176, 38, I18N.t('hintBtn'), () => { hintOpen = !hintOpen; Sound.click(); }, { size: 13 });
      button(px, 548, 176, 38, I18N.t('retryBtn'), () => {
        if (sim.stage.custom) startCustomStage(sim.stage, { fromHash: openedFromHash }); else startStage(stageIdx);
        Sound.click();
      }, { pulse: outT > 300, size: 13 });
      button(px, 596, 176, 38, I18N.t('journalShort'), () => { openJournal(); Sound.click(); }, { size: 13 });
      button(px, 644, 176, 38, I18N.t('backShelfBtn'), () => {
        Sound.click();
        leaveStage(true);
      }, { size: 13 });
      if (outT > 300) wrap(I18N.t('outOfGrains'), px, 354, 176, 12.5, '#ffcf9a', 18);
    }

    // First-bottle gentle prompt (strictly hidden when hintOpen to eliminate ghost overlap)
    if (stageIdx === 0 && !save.done[0] && !everPoured && !hintOpen) {
      rr(JX + JW / 2 - 245, JY + 58, 490, 52, 16); ctx.fillStyle = 'rgba(10,14,36,0.74)'; ctx.fill();
      text(I18N.t('firstGuide'), JX + JW / 2, JY + 85, 17, '#f2f4ff', 'center');
    }

    if (hintOpen) {
      const stText = getStageText(sim.stage, stageIdx);
      const hintTxt = stText.hint || I18N.t('stages.9.hint');
      rr(JX + 96, JY + 22, JW - 192, 114, 18); ctx.fillStyle = 'rgba(10,14,36,0.92)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,140,0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
      wrap(hintTxt, JX + 122, JY + 52, JW - 244, 15.5, '#fff0cf', 24, 'left', 4);
    }

    // Victory celebration
    if (winT >= 0 && !sim.stage.free) {
      if (winT === 1 || (winT < 400 && winT % 14 === 0 && parts.length < 160)) {
        for (let i = 0; i < (winT === 1 ? 14 : 2); i++) {
          parts.push({ x: JX + 40 + Math.random() * (JW - 80), y: JY + JH - 30 - Math.random() * 200, vx: 0, vy: -0.3, life: 600 + Math.random() * 600, max: 1, col: '220,255,150', size: 1.6 + Math.random(), fly: true });
        }
      }
      const a1 = Math.min(1, winT / 30) * (winT > 170 ? Math.max(0, 1 - (winT - 170) / 40) : 1);
      if (a1 > 0) {
        ctx.globalAlpha = a1;
        text(I18N.t('fullBloom'), JX + JW / 2, JY + 290 - Math.min(20, winT * 0.4), 56, '#fff2c8', 'center', 700);
        ctx.globalAlpha = 1;
      }
      if (winT > 190 && !isMobileJarView()) {
        const isLast = stageIdx === 8 || sim.stage.custom;
        const w = isLast ? 454 : 580, x0 = JX + JW / 2 - w / 2;
        rr(x0, JY + 16, w, 108, 20); ctx.fillStyle = 'rgba(10,14,36,0.88)'; ctx.fill();
        ctx.strokeStyle = 'rgba(255,226,160,0.45)'; ctx.lineWidth = 1.2; ctx.stroke();
        if (!isLast) {
          button(x0 + 16, JY + 28, 198, 52, I18N.t('nextBottleBtn'), nextFromPanel, { primary: true, size: 16 });
          button(x0 + 224, JY + 28, 184, 52, I18N.t('stayMomentBtn'), () => { Sound.click(); winT = -1; }, { size: 14 });
          button(x0 + 418, JY + 28, 146, 52, I18N.t('cardQuickBtn'), openCardModal, { size: 13 });
        } else {
          const backLbl = sim.stage.custom ? (openedFromHash ? I18N.t('editInWorkshopBtn') : I18N.t('backEditorBtn')) : I18N.t('returnShelfBtn');
          button(x0 + 16, JY + 28, 224, 52, backLbl, nextFromPanel, { primary: true, size: 16 });
          button(x0 + 252, JY + 28, 186, 52, I18N.t('cardQuickBtn'), openCardModal, { size: 14 });
        }
        const subLine = sim.stage.custom && sim.stage.verified ? I18N.t('verifiedBadge') : I18N.t('enterContinue');
        text(subLine, x0 + w / 2, JY + 101, 12.5, sim.stage.verified ? '#ffe2a0' : 'rgba(210,222,255,0.72)', 'center');
      }
    }
    if (!isMobileJarView()) drawToasts();
  }

  function drawToasts() {
    while (toasts.length > 3) toasts.shift();
    if (mode === 'editor') {
      // Bottom-center compact horizontal cards so right-column action buttons & left brushes are 100% unobstructed
      for (let i = toasts.length - 1; i >= 0; i--) {
        const t = toasts[i]; t.t++; if (t.t > 240) { toasts.splice(i, 1); continue; }
        const al = Math.min(1, t.t / 14) * Math.min(1, (240 - t.t) / 28);
        const w = 320, h = 44, x = JX + JW / 2 - w / 2, y = 626 - i * 50;
        ctx.globalAlpha = al; rr(x, y, w, h, 14); ctx.fillStyle = 'rgba(24,29,64,0.96)'; ctx.fill();
        ctx.strokeStyle = '#ffe2a0'; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.font = `600 13px ${FONT}`;
        const label = I18N.fitText(ctx, `${t.tag || '✦'} ${t.title}${t.sub ? ' · ' + t.sub : ''}`, w - 24);
        text(label, x + w / 2, y + h / 2 + 1, 13, '#fff0cf', 'center');
        ctx.globalAlpha = 1;
      }
      return;
    }

    for (let i = toasts.length - 1; i >= 0; i--) {
      const t = toasts[i]; t.t++; if (t.t > 260) { toasts.splice(i, 1); continue; }
      const al = Math.min(1, t.t / 18) * Math.min(1, (260 - t.t) / 30), x = 1082 + (1 - Math.min(1, t.t / 18)) * 30, y = 132 + i * 74;
      ctx.globalAlpha = al; rr(x, y, 176, 66, 16); ctx.fillStyle = 'rgba(30,34,72,0.95)'; ctx.fill(); ctx.strokeStyle = '#ffe2a0'; ctx.lineWidth = 1.5; ctx.stroke();
      text(t.tag || '✦', x + 12, y + 17, 11, '#ffd98a');
      ctx.font = `600 13.5px ${FONT}`;
      text(I18N.fitText(ctx, t.title, 152), x + 12, y + 40, 13.5, '#fff0cf');
      ctx.font = `600 10px ${FONT}`;
      text(I18N.fitText(ctx, t.sub, 92), x + 164, y + 17, 10, '#b9c6f2', 'right');
      ctx.globalAlpha = 1;
    }
  }

  // ---------- Shelf Screen ----------
  function drawShelf() {
    drawBG(1132, 130, 38, 2);
    text(I18N.t('appTitle'), 64, 72, 48, '#f4f1ff', 'left', 700);
    text(I18N.t('appSub'), 68, 118, 15, '#aab6e8');
    const nd = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(i => save.done[i]).length;
    const nj = ALL_DISCOVERIES.filter(d => save.disc[d.id]).length;
    text(`${I18N.t('bloomedCount', { n: nd })}     ${I18N.t('discCount', { n: nj, total: ALL_DISCOVERIES.length })}`, 68, 146, 14, '#8fa0d8');

    drawLangSwitcher(984, 24, 246, 32);

    const next = [0, 1, 2, 3, 4, 5, 6, 7, 8].find(i => !save.done[i]);
    for (let row = 0; row < 2; row++) wood(50, 338 + row * 204, VW - 100, 17);

    for (let i = 0; i < 10; i++) {
      const row = (i / 5) | 0, cxp = 190 + (i % 5) * 225, by = 338 + row * 204, w = 168, h = 108, x = cxp - w / 2;
      const un = unlocked(i), hov = un && mouse.x > x - 10 && mouse.x < x + w + 10 && mouse.y > by - h - 26 && mouse.y < by + 44;
      const y = by - h - 5 - (hov ? 6 : 0);
      if (save.done[i]) glow(cxp, y + h / 2, 126, '255,200,150', 0.22 + 0.05 * Math.sin(frame * 0.04 + i));
      else if (i === 9) glow(cxp, y + h / 2, 116, '140,225,255', 0.14 + 0.04 * Math.sin(frame * 0.05));

      ctx.save(); jarPath(x, y, w, h, 12); ctx.closePath(); ctx.clip();
      ctx.fillStyle = 'rgba(24,32,70,0.9)'; ctx.fillRect(x, y, w, h);
      ctx.imageSmoothingEnabled = false; ctx.drawImage(thumbs[i], x, y, w, h); ctx.imageSmoothingEnabled = true;
      if (!un) { ctx.fillStyle = 'rgba(8,10,26,0.82)'; ctx.fillRect(x, y, w, h); }
      ctx.restore();

      jarPath(x - 2, y - 8, w + 4, h + 10, 14);
      ctx.strokeStyle = i === 9 ? 'rgba(155,235,255,0.68)' : (un ? 'rgba(190,225,255,0.6)' : 'rgba(150,170,220,0.25)');
      ctx.lineWidth = 3.5; ctx.stroke();
      if (i === next && un) {
        jarPath(x - 2, y - 8, w + 4, h + 10, 14);
        ctx.strokeStyle = `rgba(255,226,160,${0.45 + 0.4 * Math.sin(frame * 0.08)})`; ctx.lineWidth = 2.5; ctx.stroke();
      }
      if (!un) {
        ctx.fillStyle = '#7a563d'; rr(x + 30, y - 16, w - 60, 14, 5); ctx.fill();
        text('？', cxp, y + h / 2, 28, 'rgba(180,195,240,0.5)', 'center');
      }
      const stName = I18N.stage(i).name;
      text(un ? (i === 9 ? '∞  ' : `${i + 1}  `) + stName : I18N.t('lockedName'), cxp, by + 35, 14.5, un ? (hov ? '#fff2c8' : '#dfe6ff') : '#66709c', 'center');
      if (save.done[i]) text('✿', x + w - 4, y - 2, 18, '#ffb4d4', 'center');
      if (un) buttons.push({ x: x - 10, y: by - h - 26, w: w + 20, h: h + 70, fn: () => { Sound.click(); startStage(i); } });
    }

    button(50, 628, 170, 44, I18N.t('workshopBtn'), () => { Sound.click(); openWorkshop(); }, { size: 14 });

    const targetIdx = next !== undefined ? next : 9;
    let ctaLabel = '';
    if (next === 0 && !save.done[0]) ctaLabel = I18N.t('startFirst', { name: I18N.stage(0).name });
    else if (next !== undefined) ctaLabel = I18N.t('continueStage', { n: next + 1, name: I18N.stage(next).name });
    else ctaLabel = I18N.t('openFree');
    button(430, 622, 420, 54, ctaLabel, () => { Sound.click(); startStage(targetIdx); }, { primary: true, pulse: true, size: 17 });

    button(874, 628, 148, 44, I18N.t('journalBtn'), () => { Sound.click(); openJournal(); }, { size: 14 });
    button(1032, 628, 108, 44, I18N.t(save.muted ? 'soundOff' : 'soundOn'), () => {
      save.muted = !save.muted; Sound.setMuted(save.muted); persist(); Sound.click();
    }, { size: 13 });
    button(1150, 628, 80, 44, I18N.t('resetBtn'), () => { Sound.click(); openResetConfirm(); }, { size: 13 });

    text(I18N.t('shelfHint'), 50, 694, 12, '#6f7cae');

    if (endingOpen) {
      ctx.fillStyle = 'rgba(6,8,22,0.62)'; ctx.fillRect(0, 0, VW, VH);
      if (frame % 10 === 0 && parts.length < 120) parts.push({ x: 200 + Math.random() * 880, y: 200 + Math.random() * 400, vx: 0, vy: 0, life: 500, max: 1, col: '220,255,150', size: 2, fly: true });
      drawParts();
      rr(320, 195, 640, 330, 28); ctx.fillStyle = 'rgba(18,22,54,0.96)'; ctx.fill(); ctx.strokeStyle = '#ffe2a0'; ctx.lineWidth = 2; ctx.stroke();
      text(I18N.t('endingTitle'), 640, 255, 24, '#fff2c8', 'center', 700);
      text(I18N.t('endingL1'), 640, 306, 15.5, '#cdd6ff', 'center');
      text(I18N.t('endingL2'), 640, 332, 15.5, '#cdd6ff', 'center');
      const dKey = nj < ALL_DISCOVERIES.length ? 'endingDiscSome' : 'endingDiscAll';
      text(I18N.t(dKey, { n: nj, total: ALL_DISCOVERIES.length }), 640, 382, 14.5, '#ffcfa0', 'center');
      text(I18N.t('endingFreeNote'), 640, 412, 14, '#9fe6ff', 'center');
      button(550, 452, 180, 44, I18N.t('close'), () => { endingOpen = false; parts = []; Sound.click(); }, { primary: true, size: 17 });
    }
  }

  // ---------- In-Canvas Reset Confirm Overlay ----------
  function drawResetConfirm() {
    ctx.fillStyle = 'rgba(6,8,22,0.74)'; ctx.fillRect(0, 0, VW, VH);
    rr(390, 224, 500, 272, 24);
    ctx.fillStyle = 'rgba(20,24,58,0.97)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,180,150,0.65)'; ctx.lineWidth = 1.8; ctx.stroke();
    text(I18N.t('resetTitle'), 640, 276, 22, '#fff2c8', 'center', 700);
    wrap(I18N.t('resetBodyFull'), 640, 326, 420, 14.5, '#cdd6ff', 22, 'center');
    button(442, 422, 180, 44, I18N.t('cancel'), () => { resetConfirmOpen = false; Sound.click(); resize(); }, { size: 15 });
    button(658, 422, 180, 44, I18N.t('confirmReset'), () => {
      const keepLang = I18N.lang;
      const keepMuted = save.muted;
      save = defaultSave();
      save.lang = keepLang;
      save.muted = keepMuted;
      try { localStorage.removeItem(KEY); } catch (e) { }
      persist();
      for (let i = 0; i < STAGES.length; i++) makeThumb(i);
      everPoured = false;
      resetConfirmOpen = false;
      Sound.click();
      resize();
    }, { danger: true, size: 15 });
  }

  // ---------- Trilingual Discovery Journal ----------
  function drawJournal() {
    ctx.fillStyle = 'rgba(6,8,22,0.74)'; ctx.fillRect(0, 0, VW, VH);
    const x0 = 150, y0 = 48, w = 980, h = 624;
    rr(x0, y0, w, h, 26); ctx.fillStyle = 'rgba(20,24,58,0.97)'; ctx.fill();
    ctx.strokeStyle = 'rgba(190,210,255,0.42)'; ctx.lineWidth = 1.5; ctx.stroke();

    const coreGot = DISCOVERIES.filter(d => save.disc[d.id]).length;
    const sbGot = SANDBOX_DISCOVERIES.filter(d => save.disc[d.id]).length;
    text(I18N.t('journalTitle'), x0 + 36, y0 + 42, 26, '#f4f1ff', 'left', 700);
    text(`${coreGot + sbGot} / ${ALL_DISCOVERIES.length}`, x0 + 220, y0 + 45, 15, '#9fb0e6');

    button(x0 + 340, y0 + 22, 210, 38, I18N.t('coreTab', { n: coreGot }), () => { journalTab = 'core'; Sound.click(); }, { primary: journalTab === 'core', size: 13 });
    button(x0 + 564, y0 + 22, 210, 38, I18N.t('sandboxTab', { n: sbGot }), () => { journalTab = 'sandbox'; Sound.click(); }, { primary: journalTab === 'sandbox', size: 13 });
    button(x0 + w - 150, y0 + 22, 120, 38, I18N.t('close'), () => { journalOpen = false; Sound.click(); resize(); }, { size: 14 });

    if (journalTab === 'core') {
      DISCOVERIES.forEach((d, i) => {
        const col = i % 2, row = (i / 2) | 0, x = x0 + 30 + col * 465, y = y0 + 82 + row * 74, f = save.disc[d.id];
        const tr = I18N.disc(d.id);
        rr(x, y, 452, 66, 14); ctx.fillStyle = f ? 'rgba(130,160,240,0.16)' : 'rgba(120,130,180,0.07)'; ctx.fill();
        if (f) {
          text(tr.name, x + 16, y + 20, 16, '#ffe9b8');
          text(tr.formula, x + 436, y + 20, 12, '#9fd0ff', 'right');
          ctx.font = `500 12px ${FONT}`;
          const descLines = I18N.wrapLines(ctx, tr.desc, 420);
          ctx.fillStyle = '#c6cff5'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          descLines.slice(0, 2).forEach((ln, li) => ctx.fillText(ln, x + 16, y + (descLines.length > 1 ? 40 + li * 15 : 46)));
        } else {
          text(I18N.t('unknownName'), x + 16, y + 20, 16, '#6a75a6');
          text(tr.q, x + 16, y + 46, 12.5, '#5d6796');
        }
      });
    } else {
      SANDBOX_DISCOVERIES.forEach((d, i) => {
        const x = x0 + 48, y = y0 + 100 + i * 156, cw = w - 96, ch = 134, f = save.disc[d.id];
        const tr = I18N.disc(d.id);
        rr(x, y, cw, ch, 18);
        ctx.fillStyle = f ? 'rgba(120,190,245,0.15)' : 'rgba(120,130,180,0.07)'; ctx.fill();
        ctx.strokeStyle = f ? 'rgba(145,235,255,0.45)' : 'rgba(150,170,220,0.16)'; ctx.lineWidth = 1.2; ctx.stroke();
        if (f) {
          text('✦  ' + tr.name, x + 24, y + 34, 21, '#dff8ff', 'left', 700);
          text(tr.formula, x + cw - 24, y + 34, 15, '#ffe2a0', 'right');
          wrap(tr.desc, x + 24, y + 76, cw - 48, 15, '#cdd6ff', 22);
        } else {
          text(I18N.t('unknownName'), x + 24, y + 40, 21, '#6a75a6', 'left', 700);
          text(tr.q, x + 24, y + 84, 15, '#5d6796');
        }
      });
    }
  }

  // ---------- Memorial Card PNG Preview Modal ----------
  function drawCardModal() {
    ctx.fillStyle = 'rgba(6,8,22,0.78)'; ctx.fillRect(0, 0, VW, VH);
    const x0 = 200, y0 = 58, w = 880, h = 604;
    rr(x0, y0, w, h, 26); ctx.fillStyle = 'rgba(20,24,58,0.97)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,226,160,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();

    text(I18N.t('cardModalTitle'), x0 + 34, y0 + 38, 22, '#fff2c8', 'left', 700);
    button(x0 + w - 144, y0 + 18, 114, 38, I18N.t('close'), () => { cardModalOpen = false; Sound.click(); resize(); }, { size: 14 });

    const stText = getStageText(sim.stage, stageIdx);
    if (cardPreviewDirty) {
      renderCells(sim, frame);
      MemorialCard.render({
        sim, cellCv, lightCv,
        stageName: stText.name,
        stagePoem: stText.poem,
        withPoem: cardWithPoem,
        width: 768, height: 432, frame,
        targetCanvas: cardPreviewCv,
      });
      cardPreviewDirty = false;
    }

    const px = x0 + 56, py = y0 + 74, pw = 768, ph = 432;
    ctx.save(); rr(px, py, pw, ph, 14); ctx.clip();
    ctx.drawImage(cardPreviewCv, px, py, pw, ph);
    ctx.restore();
    rr(px, py, pw, ph, 14); ctx.strokeStyle = 'rgba(190,210,255,0.4)'; ctx.lineWidth = 1.5; ctx.stroke();

    button(px, y0 + 528, 210, 44, I18N.t(cardWithPoem ? 'cardPoemOn' : 'cardPoemOff'), () => {
      cardWithPoem = !cardWithPoem; cardPreviewDirty = true; Sound.click();
    }, { size: 13 });

    const resLabel = cardResIdx === 0 ? I18N.t('cardRes1080') : I18N.t('cardRes1440');
    button(px + 224, y0 + 528, 170, 44, resLabel, () => {
      cardResIdx = cardResIdx === 0 ? 1 : 0; Sound.click();
    }, { size: 13 });

    button(px + pw - 270, y0 + 528, 270, 44, I18N.t('cardDownload'), () => {
      const dims = cardResIdx === 0 ? [1920, 1080] : [2560, 1440];
      renderCells(sim, frame);
      MemorialCard.download({
        sim, cellCv, lightCv,
        stageName: stText.name,
        stagePoem: stText.poem,
        withPoem: cardWithPoem,
        width: dims[0], height: dims[1], frame,
      }).then((res) => {
        Sound.card();
        toast(I18N.t('cardSavedToast'), `${res.width}×${res.height}`, I18N.t('noticeTag'), { titleKey: 'cardSavedToast', tagKey: 'noticeTag' });
      });
    }, { primary: true, size: 15 });
  }

  // ---------- Semantic Desktop Accessibility Overlay & Mobile Touch Dock ----------
  function syncDesktopA11y() {
    const show = !mobilePortrait && mode === 'shelf' && !journalOpen && !resetConfirmOpen && !endingOpen && !cardModalOpen && !Editor.isModalOpen;
    if (!show) {
      if (!a11yLayer.hidden) { a11yLayer.hidden = true; a11yLayer.innerHTML = ''; a11ySig = ''; }
      return;
    }
    const next = [0, 1, 2, 3, 4, 5, 6, 7, 8].find(i => !save.done[i]);
    const targetIdx = next !== undefined ? next : 9;
    let ctaLabel = '';
    if (next === 0 && !save.done[0]) ctaLabel = I18N.t('startFirst', { name: I18N.stage(0).name });
    else if (next !== undefined) ctaLabel = I18N.t('continueStage', { n: next + 1, name: I18N.stage(next).name });
    else ctaLabel = I18N.t('openFree');

    const sig = `${I18N.lang}|${targetIdx}|${save.muted}|${ctaLabel}`;
    a11yLayer.hidden = false;
    if (sig === a11ySig) return;
    a11ySig = sig;
    a11yLayer.innerHTML = '';

    const mk = (x, y, w, h, label, roleDesc, fn, id) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'a11y-btn';
      b.style.left = (x / VW * 100) + '%';
      b.style.top = (y / VH * 100) + '%';
      b.style.width = (w / VW * 100) + '%';
      b.style.height = (h / VH * 100) + '%';
      b.textContent = label;
      b.setAttribute('aria-label', roleDesc || label);
      if (id) b.dataset.a11y = id;
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        Sound.init();
        fn();
      });
      a11yLayer.appendChild(b);
    };

    mk(430, 622, 420, 54, ctaLabel, I18N.t('a11y.start'), () => { Sound.click(); startStage(targetIdx); }, 'start');
    mk(50, 628, 170, 44, I18N.t('workshopBtn'), I18N.t('a11y.workshop'), () => { Sound.click(); openWorkshop(); }, 'workshop');
    mk(874, 628, 148, 44, I18N.t('journalBtn'), I18N.t('a11y.journal'), () => { Sound.click(); openJournal(); }, 'journal');
    mk(1032, 628, 108, 44, I18N.t(save.muted ? 'soundOff' : 'soundOn'), I18N.t('a11y.sound'), () => {
      save.muted = !save.muted; Sound.setMuted(save.muted); persist(); Sound.click(); a11ySig = '';
    }, 'sound');
    mk(1150, 628, 80, 44, I18N.t('resetBtn'), I18N.t('a11y.reset'), () => { Sound.click(); openResetConfirm(); }, 'reset');
    mk(1006, 434, 168, 108, I18N.stage(9).name, I18N.t('a11y.freeBottle'), () => { Sound.click(); startStage(9); }, 'free');

    I18N.langs.forEach((lg, idx) => {
      mk(984 + idx * 82, 24, 82, 32, I18N.labels[lg], I18N.labels[lg], () => setActiveLang(lg), `lang-${lg}`);
    });
  }

  function syncMobileUI() {
    if (!mobilePortrait) return;

    // Header title + language pills
    let headerText = I18N.t('appTitle');
    if (mode === 'play' && sim) headerText = getStageText(sim.stage, stageIdx).name;
    else if (mode === 'editor') headerText = I18N.t('editorTitle');
    mobileTitle.textContent = headerText;

    const hdrSig = `${I18N.lang}|${mode}|${stageIdx}`;
    if (mobileLangs.dataset.sig !== hdrSig) {
      mobileLangs.dataset.sig = hdrSig;
      mobileLangs.innerHTML = '';
      for (const lg of I18N.langs) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'mh-lang' + (I18N.lang === lg ? ' active' : '');
        b.textContent = I18N.labels[lg];
        b.addEventListener('click', () => { Sound.init(); setActiveLang(lg); });
        mobileLangs.appendChild(b);
      }
    }

    const overlayOpen = journalOpen || cardModalOpen || resetConfirmOpen || endingOpen;
    const dockSig = overlayOpen
      ? `overlay|${I18N.lang}|${journalOpen}|${cardModalOpen}|${resetConfirmOpen}|${endingOpen}`
      : mode === 'shelf'
        ? `shelf|${I18N.lang}|${save.done.join(',')}|${save.muted}`
        : mode === 'play' && sim
          ? `play|${I18N.lang}|${stageIdx}|${tool}|${sim.petalSeason}|${sim.moonPhase}|${winT > 190}|${Object.values(sim.budget).join(',')}|${sim.stage.custom}|${openedFromHash}`
          : `editor|${I18N.lang}|${Editor.brush}|${Editor.brushSize}|${Editor.showGrid}|${Editor.includeSandbox}|${Editor.canUndo}|${Editor.canRedo}|${Editor.verified}|${Object.values(Editor.tools).join(',')}`;

    if (dockSig === mobileDockSig) return;
    mobileDockSig = dockSig;
    mobileDock.innerHTML = '';

    const mkBtn = (label, fn, cls = '') => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'md-btn' + (cls ? ' ' + cls : '');
      b.textContent = label;
      b.addEventListener('click', () => { Sound.init(); fn(); mobileDockSig = ''; });
      return b;
    };

    if (overlayOpen) {
      const r = document.createElement('div');
      r.className = 'md-row';
      r.appendChild(mkBtn(I18N.t('close'), () => {
        journalOpen = false; cardModalOpen = false; resetConfirmOpen = false; endingOpen = false;
        Sound.click(); resize();
      }, 'primary'));
      mobileDock.appendChild(r);
      return;
    }

    if (mode === 'shelf') {
      const next = [0, 1, 2, 3, 4, 5, 6, 7, 8].find(i => !save.done[i]);
      const targetIdx = next !== undefined ? next : 9;
      let ctaLabel = '';
      if (next === 0 && !save.done[0]) ctaLabel = I18N.t('startFirst', { name: I18N.stage(0).name });
      else if (next !== undefined) ctaLabel = I18N.t('continueStage', { n: next + 1, name: I18N.stage(next).name });
      else ctaLabel = I18N.t('openFree');

      const cta = mkBtn(ctaLabel, () => { Sound.click(); startStage(targetIdx); }, 'primary');
      cta.style.width = '100%';
      mobileDock.appendChild(cta);

      const grid5 = document.createElement('div');
      grid5.className = 'md-grid-5';
      for (let i = 0; i < 10; i++) {
        const un = unlocked(i);
        const lbl = un ? (i === 9 ? '∞' : `${i + 1}${save.done[i] ? '✿' : ''}`) : '🔒';
        const b = mkBtn(lbl, () => { if (un) { Sound.click(); startStage(i); } }, i === targetIdx ? 'selected' : '');
        if (!un) b.disabled = true;
        grid5.appendChild(b);
      }
      mobileDock.appendChild(grid5);

      const actions = document.createElement('div');
      actions.className = 'md-grid-2';
      actions.appendChild(mkBtn(I18N.t('workshopBtn'), () => { Sound.click(); openWorkshop(); }));
      actions.appendChild(mkBtn(I18N.t('journalBtn'), () => { Sound.click(); openJournal(); }));
      actions.appendChild(mkBtn(I18N.t(save.muted ? 'soundOff' : 'soundOn'), () => {
        save.muted = !save.muted; Sound.setMuted(save.muted); persist(); Sound.click();
      }));
      actions.appendChild(mkBtn(I18N.t('resetBtn'), () => { Sound.click(); openResetConfirm(); }, 'danger'));
      mobileDock.appendChild(actions);
      return;
    }

    if (mode === 'play' && sim) {
      if (winT > 190 && !sim.stage.free) {
        const winRow = document.createElement('div');
        winRow.className = 'md-grid-2';
        const isLast = stageIdx === 8 || sim.stage.custom;
        if (!isLast) winRow.appendChild(mkBtn(I18N.t('nextBottleBtn'), nextFromPanel, 'primary'));
        else winRow.appendChild(mkBtn(sim.stage.custom ? I18N.t('backEditorBtn') : I18N.t('returnShelfBtn'), nextFromPanel, 'primary'));
        winRow.appendChild(mkBtn(I18N.t('cardQuickBtn'), openCardModal));
        mobileDock.appendChild(winRow);
      }

      const ts = stageTools();
      const toolGrid = document.createElement('div');
      toolGrid.className = 'md-grid-2';
      ts.forEach((k, idx) => {
        const b0 = sim.budget0[k], b = sim.budget[k], pct = b0 === Infinity ? I18N.t('plenty') : (b <= 0 ? I18N.t('empty') : `${Math.ceil((b / b0) * 100)}%`);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'md-btn' + (tool === k ? ' selected' : '');
        btn.style.justifyContent = 'flex-start';
        const sw = document.createElement('span');
        sw.className = 'md-swatch'; sw.style.background = TOOLCOL[k];
        const col = document.createElement('span');
        col.className = 'md-tool-col';
        const nm = document.createElement('span'); nm.textContent = I18N.t('tools.' + k);
        const qt = document.createElement('span'); qt.className = 'md-sub'; qt.textContent = pct;
        col.appendChild(nm); col.appendChild(qt);
        btn.appendChild(sw); btn.appendChild(col);
        btn.addEventListener('click', () => { Sound.init(); tool = k; Sound.select(idx); mobileDockSig = ''; });
        toolGrid.appendChild(btn);
      });
      mobileDock.appendChild(toolGrid);

      if (tool === 'petal') {
        const sRow = document.createElement('div');
        sRow.className = 'md-grid-5';
        for (let sIdx = -1; sIdx <= 3; sIdx++) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'md-btn' + (sim.petalSeason === sIdx ? ' selected' : '');
          const dot = document.createElement('span');
          dot.className = 'md-season-dot'; dot.style.background = SEASON_DOTS[sIdx + 1];
          btn.appendChild(dot);
          btn.setAttribute('aria-label', I18N.t('seasons.' + SEASON_KEYS[sIdx + 1]));
          btn.addEventListener('click', () => { Sound.init(); sim.petalSeason = sIdx; Sound.click(); mobileDockSig = ''; });
          sRow.appendChild(btn);
        }
        mobileDock.appendChild(sRow);
      }

      if (sim.stage.free) {
        const mKey = MOON_KEYS[sim.moonPhase];
        const mBtn = mkBtn(`${MOON_ICONS[sim.moonPhase]} ${I18N.t('moonLabel')}: ${I18N.t('moonPhases.' + mKey)}`, () => {
          sim.moonPhase = (sim.moonPhase + 1) % 3;
          Sound.moonPhase(sim.moonPhase);
        });
        mBtn.style.width = '100%';
        mobileDock.appendChild(mBtn);
      }

      const act = document.createElement('div');
      act.className = 'md-grid-2';
      act.appendChild(mkBtn(I18N.t('hintBtn'), () => { hintOpen = !hintOpen; Sound.click(); }));
      act.appendChild(mkBtn(I18N.t('retryBtn'), () => {
        if (sim.stage.custom) startCustomStage(sim.stage, { fromHash: openedFromHash }); else startStage(stageIdx);
        Sound.click();
      }));
      act.appendChild(mkBtn(I18N.t('cardBtn'), openCardModal));
      act.appendChild(mkBtn(I18N.t('journalBtn'), () => { Sound.click(); openJournal(); }));
      if (sim.stage.custom) {
        act.appendChild(mkBtn(openedFromHash ? I18N.t('editInWorkshopBtn') : I18N.t('backEditorBtn'), () => {
          Sound.click();
          if (openedFromHash) { clearUrlHash(); openedFromHash = false; }
          openWorkshop();
        }));
      }
      act.appendChild(mkBtn(I18N.t('backShelfBtn'), () => { Sound.click(); leaveStage(true); }));
      mobileDock.appendChild(act);
      return;
    }

    if (mode === 'editor') {
      const brushes = ['#', 'x', 'I', '~', 's', 'B', 'L', '.'];
      const bCol = { '#': '#5b8f68', 'x': '#825a3c', 'I': '#a8dcf6', '~': '#4ea6e2', 's': '#e8cd92', 'B': '#ff9cc6', 'L': '#ffd87c', '.': '#2c3460' };
      const bGrid = document.createElement('div');
      bGrid.className = 'md-grid-4';
      for (const ch of brushes) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'md-btn' + (Editor.brush === ch ? ' selected' : '');
        const sw = document.createElement('span'); sw.className = 'md-swatch'; sw.style.background = bCol[ch];
        const sp = document.createElement('span'); sp.textContent = I18N.t('brushes.' + (ch === '.' ? 'erase' : ch));
        btn.appendChild(sw); btn.appendChild(sp);
        btn.addEventListener('click', () => { Sound.init(); Editor.brush = ch; Sound.click(); mobileDockSig = ''; });
        bGrid.appendChild(btn);
      }
      mobileDock.appendChild(bGrid);

      const toolsRow = document.createElement('div');
      toolsRow.className = 'md-grid-4';
      const uBtn = mkBtn(`↶ ${I18N.t('undoBtn')}`, () => { Editor.undo(); }); if (!Editor.canUndo) uBtn.disabled = true;
      const rBtn = mkBtn(`↷ ${I18N.t('redoBtn')}`, () => { Editor.redo(); }); if (!Editor.canRedo) rBtn.disabled = true;
      toolsRow.appendChild(uBtn);
      toolsRow.appendChild(rBtn);
      toolsRow.appendChild(mkBtn(`${Editor.brushSize}×${Editor.brushSize}`, () => { Editor.brushSize = Editor.brushSize === 1 ? 2 : 1; Sound.click(); }));
      toolsRow.appendChild(mkBtn(I18N.t(Editor.showGrid ? 'gridOn' : 'gridOff'), () => { Editor.showGrid = !Editor.showGrid; Sound.click(); }));
      mobileDock.appendChild(toolsRow);

      const budgetsBox = document.createElement('div');
      budgetsBox.className = 'md-grid-2';
      for (const k of ['sand', 'water', 'seed', 'ember']) {
        const row = document.createElement('div');
        row.className = 'md-budget-row';
        const val = Editor.tools[k];
        const lbl = document.createElement('span');
        lbl.style.fontSize = '12px';
        lbl.textContent = `${I18N.t('tools.' + k)}: ${val === Infinity ? '∞' : (val || 0)}`;
        const ctrls = document.createElement('span');
        ctrls.style.display = 'flex'; ctrls.style.gap = '4px';
        ctrls.appendChild(mkBtn('−', () => Editor.stepBudget(k, -1)));
        ctrls.appendChild(mkBtn('+', () => Editor.stepBudget(k, 1)));
        row.appendChild(lbl); row.appendChild(ctrls);
        budgetsBox.appendChild(row);
      }
      mobileDock.appendChild(budgetsBox);

      const act = document.createElement('div');
      act.className = 'md-grid-2';
      act.appendChild(mkBtn(I18N.t('testPlayBtn'), () => { Sound.click(); startCustomStage(Editor.buildStage()); }, 'primary'));
      act.appendChild(mkBtn(I18N.t('saveSlotBtn'), () => Editor.saveToSlot(save, persist, (t1, t2) => toast(t1, t2, I18N.t('noticeTag')))));
      act.appendChild(mkBtn(I18N.t('shareCodeBtn'), () => { Sound.click(); Editor.openCodeModal((t1, t2) => toast(t1, t2, I18N.t('noticeTag'))); }));
      act.appendChild(mkBtn(I18N.t(Editor.includeSandbox ? 'sandboxToolsOn' : 'sandboxToolsOff'), () => Editor.toggleSandbox()));
      act.appendChild(mkBtn(I18N.t('clearGridBtn'), () => { Editor.clearGrid(); Sound.click(); }));
      act.appendChild(mkBtn(I18N.t('backShelfBtn'), () => { Sound.click(); mode = 'shelf'; resize(); }));
      mobileDock.appendChild(act);
    }
  }

  // ---------- Main Loop & Visibility Pause ----------
  let lastT = performance.now(), acc = 0;
  function loop(now) {
    if (paused) return;
    rafId = requestAnimationFrame(loop);
    acc = Math.min(acc + Math.min(100, now - lastT), 50);
    lastT = now;
    let steps = 0;
    const simPaused = journalOpen || cardModalOpen || resetConfirmOpen;
    const simActive = mode === 'play' && !simPaused;
    if (prevSimActive && !simActive) Sound.stopPours();
    prevSimActive = simActive;

    while (acc >= 16.6 && steps < 3) {
      acc -= 16.6; steps++; frame++;
      if (simActive) tickSim();
    }
    if (steps === 3 && acc > 16.6) acc = 0;
    if (!steps) return;

    buttons = [];
    if (isMobileJarView()) {
      ctx.setTransform(K, 0, 0, K, -MV_X * K, -MV_Y * K);
    } else {
      ctx.setTransform(K, 0, 0, K, 0, 0);
    }

    if (mode === 'play') drawPlay();
    else if (mode === 'editor') {
      Editor.draw(ctx, {
        frame, mouse, buttons, save, persist,
        mobileJar: isMobileJarView(),
        rr, text, button, drawBG, wood, jarPath, renderCells, cellCv, drawBud, drawLantern,
        onPlayTest: (st) => startCustomStage(st),
        onBackShelf: () => { mode = 'shelf'; toasts = []; resize(); },
        onToast: (t1, t2) => toast(t1, t2, I18N.t('noticeTag'), { tagKey: 'noticeTag' }),
      });
      if (!isMobileJarView()) {
        drawLangSwitcher(1082, 14, 176, 28);
        drawToasts();
      }
    } else {
      drawShelf();
    }

    if (journalOpen) { buttons = []; drawJournal(); }
    else if (cardModalOpen) { buttons = []; drawCardModal(); }
    else if (resetConfirmOpen) { buttons = []; drawResetConfirm(); }
    else if (endingOpen && mode === 'shelf') buttons = buttons.slice(-1);

    updCursor();
    const onBtn = buttons.some(b => mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h);
    cv.style.cursor = onBtn ? 'pointer' : (mode === 'play' && cursorIn && !journalOpen && !cardModalOpen ? 'none' : 'default');

    syncDesktopA11y();
    syncMobileUI();
  }
  rafId = requestAnimationFrame(loop);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      paused = true;
      pouring = false;
      Editor.handlePointerUp();
      Sound.suspend();
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    } else {
      paused = false;
      lastT = performance.now();
      acc = 0;
      Sound.resume();
      if (!rafId) rafId = requestAnimationFrame(loop);
    }
  });
  addEventListener('blur', () => { pouring = false; Editor.handlePointerUp(); Sound.stopPours(); });

  // ---------- Input ----------
  function pos(e) {
    const r = cv.getBoundingClientRect();
    if (isMobileJarView()) {
      mouse.x = MV_X + (e.clientX - r.left) / r.width * MV_W;
      mouse.y = MV_Y + (e.clientY - r.top) / r.height * MV_H;
    } else {
      mouse.x = (e.clientX - r.left) / r.width * VW;
      mouse.y = (e.clientY - r.top) / r.height * VH;
    }
    lastPointerType = e.pointerType || 'mouse';
    touchPointerY = mouse.y;
  }
  function panelUp() { return mode === 'play' && sim && winT > 190 && !sim.stage.free && !isMobileJarView(); }
  function nextFromPanel() {
    Sound.click();
    if (sim && sim.stage.custom) { leaveStage(false); return; }
    const last = stageIdx === 8;
    leaveStage(true);
    if (!last) startStage(stageIdx + 1);
  }
  function updCursor() {
    if (panelUp() || journalOpen || cardModalOpen || resetConfirmOpen) { cursorIn = false; pouring = false; return; }
    cursorIn = mode === 'play' && mouse.x > JX - 12 && mouse.x < JX + JW + 12 && mouse.y > 20 && mouse.y < JY + JH + 10;
    if (cursorIn || pouring) cursorX = Math.max(3, Math.min(W - 4, Math.floor((mouse.x - JX) / S)));
  }

  const onGoalLimit = () => toast(I18N.t('goalLimitToast'), '', I18N.t('noticeTag'), { titleKey: 'goalLimitToast', tagKey: 'noticeTag' });

  cv.addEventListener('pointermove', (e) => {
    pos(e);
    if (mode === 'editor' && !journalOpen && !resetConfirmOpen && !Editor.isModalOpen) {
      Editor.handlePointerMove(mouse.x, mouse.y, onGoalLimit);
      return;
    }
    updCursor();
  });
  cv.addEventListener('pointerdown', (e) => {
    if (Editor.isModalOpen) return;
    e.preventDefault(); Sound.init(); pos(e); updCursor();
    for (let i = buttons.length - 1; i >= 0; i--) {
      const b = buttons[i];
      if (mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h) { b.fn(); return; }
    }
    if (journalOpen || endingOpen || cardModalOpen || resetConfirmOpen) return;
    if (mode === 'editor') {
      if (Editor.handlePointerDown(mouse.x, mouse.y, e.button, onGoalLimit)) {
        try { cv.setPointerCapture(e.pointerId); } catch (er) { }
      }
      return;
    }
    if (hintOpen) { hintOpen = false; }
    if (mode === 'play' && cursorIn) { pouring = true; try { cv.setPointerCapture(e.pointerId); } catch (er) { } }
  });
  const stop = () => { pouring = false; Editor.handlePointerUp(); };
  cv.addEventListener('pointerup', stop); cv.addEventListener('pointercancel', stop);
  cv.addEventListener('pointerleave', () => { if (!pouring) cursorIn = false; Editor.handlePointerUp(); });
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('wheel', (e) => {
    if (mode !== 'play' || journalOpen || cardModalOpen) return;
    e.preventDefault();
    const ts = stageTools();
    const i = (ts.indexOf(tool) + (e.deltaY > 0 ? 1 : ts.length - 1)) % ts.length;
    tool = ts[i]; Sound.select(i);
  }, { passive: false });

  addEventListener('keydown', (e) => {
    if (Editor.isModalOpen) {
      if (e.key === 'Escape') Editor.closeCodeModal();
      return;
    }
    const k = e.key.toLowerCase();
    if (k === 'm') { save.muted = !save.muted; Sound.setMuted(save.muted); persist(); return; }
    if (resetConfirmOpen) { if (k === 'escape') { resetConfirmOpen = false; resize(); } return; }
    if (cardModalOpen) { if (k === 'escape' || k === 'c') { cardModalOpen = false; resize(); } return; }
    if (journalOpen) { if (k === 'escape' || k === 'n' || k === 'j') { journalOpen = false; resize(); } return; }
    if (endingOpen) { if (k === 'escape' || k === 'enter') { endingOpen = false; parts = []; } return; }
    if (k === 'n' || k === 'j') { if (mode !== 'editor') openJournal(); return; }

    if (mode === 'shelf' && (k === 'enter' || k === ' ')) {
      e.preventDefault();
      const next = [0, 1, 2, 3, 4, 5, 6, 7, 8].find(i => !save.done[i]);
      Sound.init(); Sound.click(); startStage(next !== undefined ? next : 9);
      return;
    }
    if (mode === 'editor') {
      if ((e.ctrlKey || e.metaKey) && k === 'z') {
        e.preventDefault();
        if (e.shiftKey) Editor.redo(); else Editor.undo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && k === 'y') {
        e.preventDefault(); Editor.redo(); return;
      }
      if (k === 'escape') { mode = 'shelf'; toasts = []; Sound.click(); resize(); }
      return;
    }
    if (mode !== 'play') return;

    if (panelUp() && (k === 'enter' || k === ' ')) { e.preventDefault(); nextFromPanel(); return; }
    const ts = stageTools();
    if (k >= '1' && k <= '7' && ts[+k - 1]) { tool = ts[+k - 1]; Sound.init(); Sound.select(+k - 1); }
    else if (k === 'r') { if (sim.stage.custom) startCustomStage(sim.stage, { fromHash: openedFromHash }); else startStage(stageIdx); }
    else if (k === 'h') hintOpen = !hintOpen;
    else if (k === 'c') openCardModal();
    else if (k === 'escape') { if (hintOpen) hintOpen = false; else leaveStage(true); }
  });

  // ---------- URL Hash Direct Launch (#code=HTG2:...) ----------
  function checkHashLaunch() {
    const h = location.hash || '';
    if (!h.startsWith('#code=')) return false;
    let rawCode = h.slice(6);
    try { rawCode = decodeURIComponent(rawCode); } catch (e) { }
    const res = decodeShareCode(rawCode);
    if (!res.ok) return false;
    Editor.applyDecodedStage(res.stage, false);
    startCustomStage(Editor.buildStage(), { fromHash: true });
    return true;
  }
  addEventListener('hashchange', checkHashLaunch);
  checkHashLaunch();

  // ---------- Debug Hook (only exposed with ?debug=1) ----------
  if (new URLSearchParams(location.search).get('debug') === '1') {
    window.__t = {
      get mode() { return mode; },
      get sim() { return sim; },
      get save() { return save; },
      get paused() { return paused; },
      get lang() { return I18N.lang; },
      get pouring() { return pouring; },
      get buttons() { return buttons.map(b => ({ x: b.x, y: b.y, w: b.w, h: b.h })); },
      pourGains() { return Sound.getPourGains(); },
      audioState() { return Sound.state; },
      editorState() {
        return {
          canUndo: Editor.canUndo, canRedo: Editor.canRedo,
          verified: Editor.verified, brush: Editor.brush,
          code: encodeShareCode(Editor.buildStage()),
        };
      },
      start(i) { startStage(i); },
      pour(tl, x, n) { for (let i = 0; i < n; i++) { sim.pour(tl, x); sim.step(); handleEvents(); if (winT >= 0) winT++; } },
      run(n) { for (let i = 0; i < n; i++) { sim.step(); handleEvents(); if (winT >= 0) winT++; } },
      state() {
        return sim ? {
          tick: sim.tick, won: sim.won,
          moonPhase: sim.moonPhase,
          nectar: sim.nectar.length,
          buds: sim.buds.map(b => [b.x, b.y, b.water, b.done, b.moonlit]),
          lanterns: sim.lanterns.map(l => [l.x, l.y, l.lit]),
          fireflies: sim.fireflies.length,
          budget: sim.budget, found: Object.keys(sim.found),
        } : null;
      },
      count(t) { if (!sim) return 0; let n = 0; for (let i = 0; i < W * H; i++) if (sim.g[i] === t) n++; return n; },
    };
  }
})();
