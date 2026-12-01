import { t } from './i18n.js';
import {
  loadPrefs,
  savePrefs,
  loadSavedPatches,
  saveCustomPatch,
  deleteCustomPatch,
  parseImportedPatchJson,
  buildLibraryExportPayload,
  sanitizeSlug
} from './storage.js';
import { CURATED_PATCHES, REFERENCE_DSP_MODULES } from './presets.js';
import {
  createStereoRecorderState,
  pushStereoBlock,
  mergeStereoBuffers,
  estimateWavByteSize,
  encodeStereoWav
} from './wav.js';
import { createQualityController, createEcoPauseController } from './quality.js';

const TOOLTIP_MAP = [
  ['#btn-add', 'tooltip.btnAdd'],
  ['#btn-power', 'tooltip.btnPower'],
  ['#btn-save', 'tooltip.btnSave'],
  ['#btn-patches', 'tooltip.btnPatches'],
  ['#cable-op', 'tooltip.cableOp'],
  ['#btn-share', 'tooltip.btnShare'],
  ['#btn-keys', 'tooltip.btnKeys'],
  ['#btn-rec', 'tooltip.btnRec'],
  ['#btn-help', 'tooltip.btnHelp'],
  ['#patch-name', 'tooltip.patchName'],
  ['#cpu-pill', 'tooltip.cpuPill']
];

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null) continue;
    if (k === 'className') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else {
      node.setAttribute(k, String(v));
    }
  }
  for (const c of children) {
    if (c == null) continue;
    node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return node;
}

function downloadBlob(filename, blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function parseModuleSource(src) {
  const body = String(src).replace(/^\s*export\s+default\s+/m, 'return ');
  const def = new Function(body)();
  if (!def || typeof def !== 'object') {
    throw new Error('Source must `export default` a module object');
  }
  if (!/^[a-z0-9][a-z0-9-]*$/.test(def.id || '')) {
    throw new Error('Module id must be lowercase kebab-case');
  }
  if (typeof def.init !== 'function') {
    throw new Error('Module requires init(sr)');
  }
  if (typeof def.tick !== 'function' && typeof def.process !== 'function') {
    throw new Error('Module requires tick(i, o, p, s) or process(...)');
  }
  if (!Array.isArray(def.inputs) || !Array.isArray(def.outputs) || !Array.isArray(def.params)) {
    throw new Error('inputs, outputs, and params must be arrays');
  }
  return def;
}

function waitForHronir(timeoutMs = 8000) {
  return new Promise((resolve) => {
    if (window.hronir) return resolve(window.hronir);
    const start = performance.now();
    const timer = setInterval(() => {
      if (window.hronir || performance.now() - start > timeoutMs) {
        clearInterval(timer);
        resolve(window.hronir || null);
      }
    }, 50);
  });
}

function formatDuration(sec) {
  const s = Math.max(0, sec);
  return `${s.toFixed(1)}s`;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(2)} MB`;
}

async function initCompanion() {
  const hronir = await waitForHronir();
  if (!hronir) return;

  let prefs = loadPrefs();
  let lang = prefs.lang;
  let activeTab = 'patches';
  let activeGuideTab = 'start';
  let selectedTemplateId = REFERENCE_DSP_MODULES[0].id;
  let templateCodeCache = Object.fromEntries(REFERENCE_DSP_MODULES.map((m) => [m.id, m.code]));
  let dspStatus = { kind: 'info', text: '' };
  let importBoxOpen = false;

  const qualityCtrl = createQualityController(prefs.qualityMode);
  const ecoCtrl = createEcoPauseController(prefs.ecoPause);

  // Live Stereo Loop Recorder runtime state
  let recState = createStereoRecorderState(48000, 60);
  let recModeSec = 0; // 0 = free, 4, 8, 16
  let recBitDepth = 16;
  let tapNode = null;
  let tapMuteGain = null;
  let tappedSourceNode = null;
  let auditionSource = null;
  let vuL = 0;
  let vuR = 0;

  function notifyToast(msg, isErr = false) {
    if (typeof hronir.toast === 'function') {
      hronir.toast(msg, isErr);
    }
  }

  function applyTooltips() {
    for (const [selector, key] of TOOLTIP_MAP) {
      const node = document.querySelector(selector);
      if (node) node.setAttribute('title', t(lang, key));
    }
  }

  function applyEffectiveDpr(dpr) {
    window.__v2MaxDpr = dpr;
    document.documentElement.dataset.v2Quality = qualityCtrl.getState().mode;
  }

  applyEffectiveDpr(
    qualityCtrl.recordFrameDelta(16.6, window.devicePixelRatio || 1).effectiveDpr
  );

  // --- Build DOM: V2 Dock, Drawer, Guide Modal ---
  const dock = el('div', { id: 'v2-dock', role: 'toolbar', 'aria-label': 'Promptronic V2 Studio' });
  const badgeEl = el('span', { className: 'v2-badge' });
  const btnStudio = el('button', { className: 'v2-btn primary', id: 'v2-btn-studio' });
  const btnRec = el('button', { className: 'v2-btn', id: 'v2-btn-rec' }, [
    el('span', { className: 'v2-dot' }),
    el('span', { className: 'v2-rec-label' })
  ]);
  const btnEco = el('button', { className: 'v2-btn', id: 'v2-btn-eco' }, [
    el('span', { className: 'v2-dot' }),
    el('span', { className: 'v2-eco-label' })
  ]);
  const btnQual = el('button', { className: 'v2-btn', id: 'v2-btn-qual' });
  const fpsTag = el('span', { className: 'v2-fps-tag', id: 'v2-fps-tag', text: '60 FPS' });
  const btnGuide = el('button', { className: 'v2-btn', id: 'v2-btn-guide' });
  const btnLang = el('button', { className: 'v2-btn', id: 'v2-btn-lang' });

  dock.append(badgeEl, btnStudio, btnRec, btnEco, btnQual, fpsTag, btnGuide, btnLang);

  const drawer = el('aside', { id: 'v2-drawer', 'aria-label': 'V2 Studio Drawer' });
  const drawerTitleEl = el('div', { className: 'v2-drawer-title' });
  const drawerSubEl = el('div', { className: 'v2-drawer-sub' });
  const btnDrawerClose = el('button', { className: 'v2-btn', id: 'v2-drawer-close' });
  const drawerHead = el('div', { className: 'v2-drawer-head' }, [
    el('div', {}, [drawerTitleEl, drawerSubEl]),
    btnDrawerClose
  ]);

  const tabPatches = el('button', { className: 'v2-tab', 'data-tab': 'patches' });
  const tabDsp = el('button', { className: 'v2-tab', 'data-tab': 'dsp' });
  const tabRecorder = el('button', { className: 'v2-tab', 'data-tab': 'recorder' });
  const tabsBar = el('div', { className: 'v2-tabs' }, [tabPatches, tabDsp, tabRecorder]);
  const drawerBody = el('div', { className: 'v2-drawer-body' });

  drawer.append(drawerHead, tabsBar, drawerBody);

  // Quick-Start Guide Modal
  const guideModal = el('div', { id: 'v2-guide-modal', role: 'dialog', 'aria-modal': 'true' });
  const guideTitleEl = el('div', { className: 'v2-drawer-title' });
  const guideSubEl = el('div', { className: 'v2-drawer-sub' });
  const btnGuideClose = el('button', { className: 'v2-btn', id: 'v2-guide-close' });
  const guideTabStart = el('button', { className: 'v2-tab' });
  const guideTabControls = el('button', { className: 'v2-tab' });
  const guideTabTools = el('button', { className: 'v2-tab' });
  const guideBody = el('div', { className: 'v2-modal-body' });
  const guideCard = el('div', { className: 'v2-modal-card' }, [
    el('div', { className: 'v2-drawer-head' }, [
      el('div', {}, [guideTitleEl, guideSubEl]),
      btnGuideClose
    ]),
    el('div', { className: 'v2-tabs' }, [guideTabStart, guideTabControls, guideTabTools]),
    guideBody
  ]);
  guideModal.appendChild(guideCard);

  document.body.append(dock, drawer, guideModal);

  // --- Audio Tap & Loop Recorder Engine ---
  function ensureAudioTap() {
    const audio = hronir.audio;
    if (!audio || !audio.ctx || !audio.node) return false;
    if (tappedSourceNode === audio.node && tapNode) return true;

    try {
      if (tapNode) {
        try { tapNode.disconnect(); } catch {}
      }
      if (tapMuteGain) {
        try { tapMuteGain.disconnect(); } catch {}
      }
      const ctx = audio.ctx;
      const proc = ctx.createScriptProcessor(2048, 2, 2);
      const mute = ctx.createGain();
      mute.gain.value = 0;

      proc.onaudioprocess = (ev) => {
        const inL = ev.inputBuffer.getChannelData(0);
        const inR = ev.inputBuffer.numberOfChannels > 1 ? ev.inputBuffer.getChannelData(1) : inL;
        // Compute instantaneous meter levels
        let maxL = 0;
        let maxR = 0;
        for (let i = 0; i < inL.length; i += 8) {
          const al = Math.abs(inL[i]);
          const ar = Math.abs(inR[i]);
          if (al > maxL) maxL = al;
          if (ar > maxR) maxR = ar;
        }
        vuL = Math.max(maxL, vuL * 0.82);
        vuR = Math.max(maxR, vuR * 0.82);

        if (recState.recording) {
          const res = pushStereoBlock(recState, inL, inR);
          if (res.reachedTarget) {
            updateDockLabels();
            if (drawer.classList.contains('open') && activeTab === 'recorder') {
              renderDrawerBody();
            }
          }
        }
      };

      audio.node.connect(proc);
      proc.connect(mute);
      mute.connect(ctx.destination);
      tapNode = proc;
      tapMuteGain = mute;
      tappedSourceNode = audio.node;
      return true;
    } catch {
      return false;
    }
  }

  async function toggleLoopRecording() {
    const audio = hronir.audio;
    if (recState.recording) {
      recState.recording = false;
      updateDockLabels();
      if (drawer.classList.contains('open') && activeTab === 'recorder') renderDrawerBody();
      return;
    }
    if (!audio?.running) {
      if (typeof hronir.startAudio === 'function') {
        await hronir.startAudio();
      } else {
        const pBtn = document.querySelector('#btn-power');
        if (pBtn) pBtn.click();
      }
    }
    if (!ensureAudioTap()) {
      notifyToast(t(lang, 'rec.noAudioToast'), true);
      return;
    }
    const sr = audio.ctx?.sampleRate || 48000;
    recState = createStereoRecorderState(sr, 60);
    recState.targetFrames = recModeSec > 0 ? Math.round(sr * recModeSec) : 0;
    recState.recording = true;
    updateDockLabels();
    if (drawer.classList.contains('open') && activeTab === 'recorder') renderDrawerBody();
  }

  function stopAudition() {
    if (auditionSource) {
      try { auditionSource.stop(); } catch {}
      try { auditionSource.disconnect(); } catch {}
      auditionSource = null;
    }
  }

  async function toggleAudition() {
    if (auditionSource) {
      stopAudition();
      if (drawer.classList.contains('open') && activeTab === 'recorder') renderDrawerBody();
      return;
    }
    if (recState.totalFrames <= 0) {
      notifyToast(t(lang, 'rec.noAudioToast'), true);
      return;
    }
    const audio = hronir.audio;
    if (!audio?.ctx && typeof hronir.startAudio === 'function') {
      await hronir.startAudio();
    }
    const ctx = hronir.audio?.ctx;
    if (!ctx) {
      notifyToast(t(lang, 'rec.noAudioToast'), true);
      return;
    }
    if (ctx.state === 'suspended') await ctx.resume();

    const merged = mergeStereoBuffers(recState);
    const buf = ctx.createBuffer(2, merged.frames, merged.sampleRate);
    buf.copyToChannel(merged.left, 0);
    buf.copyToChannel(merged.right, 1);

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(ctx.destination);
    src.onended = () => {
      if (auditionSource === src) {
        auditionSource = null;
        if (drawer.classList.contains('open') && activeTab === 'recorder') renderDrawerBody();
      }
    };
    src.start();
    auditionSource = src;
    if (drawer.classList.contains('open') && activeTab === 'recorder') renderDrawerBody();
  }

  function downloadRecordedWav() {
    if (recState.totalFrames <= 0) {
      notifyToast(t(lang, 'rec.noAudioToast'), true);
      return;
    }
    const merged = mergeStereoBuffers(recState);
    const wavBytes = encodeStereoWav(merged.left, merged.right, merged.sampleRate, recBitDepth);
    const slug = sanitizeSlug(hronir.state?.patch?.name || hronir.state?.patchName || 'loop');
    const stamp = new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-');
    const file = `${slug}-loop-${stamp}.wav`;
    downloadBlob(file, new Blob([wavBytes], { type: 'audio/wav' }));
    notifyToast(t(lang, 'rec.wavSavedToast', { file }));
  }

  function exportRackSnapshotPng() {
    const patch = hronir.state?.patch || { name: 'Untitled', modules: [], cables: [] };
    const mods = patch.modules || [];
    const cables = patch.cables || [];
    const canvas = document.createElement('canvas');
    const w = 1200;
    const h = 700;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, w, h);

    // Subtle grid
    ctx.strokeStyle = '#141d30';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Header
    ctx.fillStyle = '#14308f';
    ctx.fillRect(0, 0, w, 54);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(`PROMPTRONIC 3000 V2 · ${String(patch.name || 'Untitled').toUpperCase()}`, 24, 34);
    ctx.fillStyle = '#cfe2ff';
    ctx.font = '14px monospace';
    ctx.fillText(`${mods.length} MODULES · ${cables.length} CABLES`, w - 260, 34);

    if (mods.length > 0) {
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const m of mods) {
        if (m.x < minX) minX = m.x;
        if (m.y < minY) minY = m.y;
        if (m.x + 180 > maxX) maxX = m.x + 180;
        if (m.y + 400 > maxY) maxY = m.y + 400;
      }
      const spanX = Math.max(200, maxX - minX);
      const spanY = Math.max(200, maxY - minY);
      const pad = 60;
      const scale = Math.min((w - pad * 2) / spanX, (h - 90 - pad) / spanY, 0.85);
      const ox = pad + (w - pad * 2 - spanX * scale) / 2 - minX * scale;
      const oy = 74 + (h - 94 - spanY * scale) / 2 - minY * scale;

      const byId = new Map();
      for (const m of mods) {
        const rx = ox + m.x * scale;
        const ry = oy + m.y * scale;
        const rw = Math.max(70, 150 * scale);
        const rh = Math.max(95, 360 * scale);
        byId.set(m.id, { rx, ry, rw, rh });
        ctx.fillStyle = '#182136';
        ctx.fillRect(rx, ry, rw, rh);
        ctx.strokeStyle = '#4e78d4';
        ctx.lineWidth = 2;
        ctx.strokeRect(rx, ry, rw, rh);
        ctx.fillStyle = '#f6c81c';
        ctx.font = 'bold 12px monospace';
        ctx.fillText(String(m.type).toUpperCase(), rx + 8, ry + 20);
        ctx.fillStyle = '#8fa6d4';
        ctx.font = '10px monospace';
        ctx.fillText(String(m.id), rx + 8, ry + 36);
      }

      ctx.lineWidth = 2.5;
      cables.forEach((c, idx) => {
        const a = byId.get(c.from?.[0]);
        const b = byId.get(c.to?.[0]);
        if (!a || !b) return;
        const x1 = a.rx + a.rw * 0.72;
        const y1 = a.ry + a.rh * 0.78;
        const x2 = b.rx + b.rw * 0.28;
        const y2 = b.ry + b.rh * 0.78;
        const sag = 36 + (idx % 4) * 14;
        ctx.strokeStyle = c.color || ['#00a9c9', '#ff7a1a', '#a6e22e', '#ff3f6c'][idx % 4];
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.bezierCurveTo(x1, y1 + sag, x2, y2 + sag, x2, y2);
        ctx.stroke();
      });
    }

    canvas.toBlob((blob) => {
      if (!blob) return;
      const slug = sanitizeSlug(patch.name || 'rack');
      const file = `${slug}-rack.png`;
      downloadBlob(file, blob);
      notifyToast(t(lang, 'rec.pngSavedToast', { file }));
    }, 'image/png');
  }

  // --- Load & Save Patches Helpers ---
  async function loadPatchIntoRack(patchObj, customModules = {}, displayName = '') {
    if (customModules && typeof customModules === 'object') {
      for (const [, src] of Object.entries(customModules)) {
        if (typeof src === 'string' && typeof hronir.installModule === 'function') {
          try {
            await hronir.installModule(src);
          } catch {
            // ignore if already core or invalid
          }
        }
      }
    }
    hronir.loadPatch(patchObj, true);
    if (typeof hronir.fitView === 'function') hronir.fitView();
    if (typeof hronir.recompile === 'function') hronir.recompile();
    notifyToast(t(lang, 'patches.loadedToast', { name: displayName || patchObj.name || 'Patch' }));
  }

  function collectCustomModulesForCurrentPatch() {
    const out = {};
    const state = hronir.state;
    if (!state || !state.patch) return out;
    for (const m of state.patch.modules || []) {
      if (state.user?.has?.(m.type) && state.sources?.[m.type]) {
        out[m.type] = state.sources[m.type];
      }
    }
    return out;
  }

  // --- Render Tabs ---
  function renderPatchesTab() {
    const wrap = el('div');

    // 1. Curated Offline Preset Bank
    const curSec = el('div', { className: 'v2-section' }, [
      el('h4', { text: t(lang, 'patches.curatedHeading') }),
      el('p', { className: 'v2-muted', text: t(lang, 'patches.curatedDesc') })
    ]);
    const curList = el('div', { className: 'v2-card-list' });
    for (const item of CURATED_PATCHES) {
      const card = el('div', { className: 'v2-card' }, [
        el('div', { className: 'v2-card-top' }, [
          el('span', { className: 'v2-card-title', text: item.name[lang] || item.name.en }),
          el('span', { className: 'v2-tag', text: item.category[lang] || item.category.en })
        ]),
        el('p', { className: 'v2-muted', text: item.about[lang] || item.about.en }),
        el('div', { className: 'v2-card-actions' }, [
          el('span', {
            className: 'v2-muted',
            text: t(lang, 'patches.modulesCount', {
              n: item.patch.modules.length,
              c: item.patch.cables.length
            })
          }),
          el('button', {
            className: 'v2-btn primary',
            text: t(lang, 'patches.loadBtn'),
            onClick: () => loadPatchIntoRack(item.patch, {}, item.name[lang] || item.name.en)
          })
        ])
      ]);
      curList.appendChild(card);
    }
    curSec.appendChild(curList);

    // 2. Saved Custom Patches (promptronic.v2.patches) + JSON Export/Import
    const savedSec = el('div', { className: 'v2-section' }, [
      el('h4', { text: t(lang, 'patches.savedHeading') })
    ]);

    const nameInput = el('input', {
      className: 'v2-input v2-input-inline',
      placeholder: t(lang, 'patches.saveNamePlaceholder'),
      value: hronir.state?.patch?.name || ''
    });
    const saveBtn = el('button', {
      className: 'v2-btn primary',
      text: t(lang, 'patches.saveBtn'),
      onClick: () => {
        const label = nameInput.value.trim() || hronir.state?.patch?.name || 'Custom Patch';
        const patchClone = JSON.parse(JSON.stringify(hronir.state.patch));
        patchClone.name = label;
        const customMods = collectCustomModulesForCurrentPatch();
        saveCustomPatch(label, patchClone, customMods);
        notifyToast(t(lang, 'patches.savedToast', { name: label }));
        renderDrawerBody();
      }
    });
    savedSec.appendChild(el('div', { className: 'v2-row' }, [nameInput, saveBtn]));

    const savedMap = loadSavedPatches();
    const savedEntries = Object.values(savedMap).sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));

    const ioRow = el('div', { className: 'v2-row' }, [
      el('button', {
        className: 'v2-btn',
        text: t(lang, 'patches.exportCurBtn'),
        onClick: () => {
          const patchClone = JSON.parse(JSON.stringify(hronir.state.patch));
          const customMods = collectCustomModulesForCurrentPatch();
          const payload = buildLibraryExportPayload([
            { id: patchClone.name, patch: patchClone, modules: customMods }
          ]);
          const file = `${sanitizeSlug(patchClone.name || 'patch')}.v2.json`;
          downloadBlob(file, new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
          notifyToast(t(lang, 'patches.exportedToast', { count: 1 }));
        }
      }),
      el('button', {
        className: 'v2-btn',
        text: t(lang, 'patches.exportAllBtn'),
        onClick: () => {
          const allEntries =
            savedEntries.length > 0
              ? savedEntries
              : CURATED_PATCHES.map((c) => ({ id: c.id, patch: c.patch, modules: {} }));
          const payload = buildLibraryExportPayload(allEntries);
          downloadBlob(
            'promptronic-v2-patches.json',
            new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
          );
          notifyToast(t(lang, 'patches.exportedToast', { count: allEntries.length }));
        }
      }),
      el('button', {
        className: 'v2-btn',
        text: t(lang, 'patches.importFileBtn'),
        onClick: () => {
          const picker = document.createElement('input');
          picker.type = 'file';
          picker.accept = '.json,application/json';
          picker.onchange = async () => {
            const file = picker.files?.[0];
            if (!file) return;
            try {
              const txt = await file.text();
              await handleJsonImport(txt);
            } catch (err) {
              notifyToast(t(lang, 'patches.invalidJsonToast', { err: err.message }), true);
            }
          };
          picker.click();
        }
      }),
      el('button', {
        className: 'v2-btn',
        text: t(lang, 'patches.importPasteBtn'),
        onClick: () => {
          importBoxOpen = !importBoxOpen;
          renderDrawerBody();
        }
      })
    ]);
    savedSec.appendChild(ioRow);

    if (importBoxOpen) {
      const pasteArea = el('textarea', {
        className: 'v2-textarea',
        placeholder: t(lang, 'patches.importPlaceholder'),
        style: 'min-height: 95px;'
      });
      const applyBtn = el('button', {
        className: 'v2-btn primary',
        text: t(lang, 'patches.applyImportBtn'),
        onClick: async () => {
          try {
            await handleJsonImport(pasteArea.value);
            importBoxOpen = false;
            renderDrawerBody();
          } catch (err) {
            notifyToast(t(lang, 'patches.invalidJsonToast', { err: err.message }), true);
          }
        }
      });
      savedSec.append(pasteArea, applyBtn);
    }

    if (savedEntries.length === 0) {
      savedSec.appendChild(el('p', { className: 'v2-muted', text: t(lang, 'patches.savedEmpty') }));
    } else {
      const savedList = el('div', { className: 'v2-card-list' });
      for (const entry of savedEntries) {
        const card = el('div', { className: 'v2-card' }, [
          el('div', { className: 'v2-card-top' }, [
            el('span', { className: 'v2-card-title', text: entry.patch.name || entry.id }),
            el('span', {
              className: 'v2-muted',
              text: t(lang, 'patches.modulesCount', {
                n: entry.patch.modules.length,
                c: entry.patch.cables.length
              })
            })
          ]),
          el('div', { className: 'v2-row' }, [
            el('button', {
              className: 'v2-btn primary',
              text: t(lang, 'patches.loadBtn'),
              onClick: () => loadPatchIntoRack(entry.patch, entry.modules, entry.patch.name)
            }),
            el('button', {
              className: 'v2-btn danger',
              text: t(lang, 'patches.deleteBtn'),
              onClick: () => {
                deleteCustomPatch(entry.id);
                notifyToast(t(lang, 'patches.deletedToast', { name: entry.patch.name || entry.id }));
                renderDrawerBody();
              }
            })
          ])
        ]);
        savedList.appendChild(card);
      }
      savedSec.appendChild(savedList);
    }

    wrap.append(curSec, el('div', { style: 'height:10px' }), savedSec);
    return wrap;
  }

  async function handleJsonImport(jsonText) {
    const { entries } = parseImportedPatchJson(jsonText);
    for (const item of entries) {
      saveCustomPatch(item.patch.name || item.id, item.patch, item.modules);
    }
    const first = entries[0];
    if (first) {
      await loadPatchIntoRack(first.patch, first.modules, first.patch.name);
    }
    notifyToast(t(lang, 'patches.importedToast', { count: entries.length }));
    renderDrawerBody();
  }

  function renderDspTab() {
    const tpl = REFERENCE_DSP_MODULES.find((m) => m.id === selectedTemplateId) || REFERENCE_DSP_MODULES[0];
    const sec = el('div', { className: 'v2-section' }, [
      el('h4', { text: t(lang, 'dsp.heading') }),
      el('p', { className: 'v2-muted', text: t(lang, 'dsp.desc') })
    ]);

    const select = el('select', { className: 'v2-select' });
    for (const m of REFERENCE_DSP_MODULES) {
      const opt = el('option', { value: m.id, text: m.name[lang] || m.name.en });
      if (m.id === tpl.id) opt.selected = true;
      select.appendChild(opt);
    }
    select.addEventListener('change', () => {
      selectedTemplateId = select.value;
      dspStatus = { kind: 'info', text: '' };
      renderDrawerBody();
    });

    const tplDesc = el('p', { className: 'v2-muted', text: tpl.description[lang] || tpl.description.en });
    const codeArea = el('textarea', {
      className: 'v2-textarea',
      spellcheck: 'false'
    });
    codeArea.value = templateCodeCache[tpl.id] ?? tpl.code;
    codeArea.addEventListener('input', () => {
      templateCodeCache[tpl.id] = codeArea.value;
    });

    const statusBox = el('div', {
      className:
        'v2-status-box' +
        (dspStatus.kind === 'ok' ? ' ok' : dspStatus.kind === 'err' ? ' err' : ''),
      text: dspStatus.text || t(lang, 'dsp.statusReady')
    });

    const runHarness = async () => {
      const { testModule } = await import('../assets/harness-Ch2ztyaQ.js');
      const def = parseModuleSource(codeArea.value);
      const report = testModule(def);
      if (!report.ok) {
        dspStatus = {
          kind: 'err',
          text: t(lang, 'dsp.testFail', { issues: report.issues.join('; ') })
        };
        return { ok: false, def };
      }
      dspStatus = {
        kind: 'ok',
        text: t(lang, 'dsp.testPass', { notes: (report.notes || []).join(' · ') || 'OK' })
      };
      return { ok: true, def };
    };

    const btnTest = el('button', {
      className: 'v2-btn',
      text: t(lang, 'dsp.testBtn'),
      onClick: async () => {
        try {
          await runHarness();
        } catch (err) {
          dspStatus = { kind: 'err', text: String(err.message || err) };
        }
        renderDrawerBody();
      }
    });

    const btnInstall = el('button', {
      className: 'v2-btn primary',
      text: t(lang, 'dsp.installBtn'),
      onClick: async () => {
        try {
          const check = await runHarness();
          if (!check.ok) {
            renderDrawerBody();
            return;
          }
          if (typeof hronir.installModule === 'function') {
            const installed = await hronir.installModule(codeArea.value);
            hronir.addModule(installed.id);
            hronir.recompile();
            notifyToast(t(lang, 'dsp.installedToast', { id: installed.id }));
          }
        } catch (err) {
          dspStatus = { kind: 'err', text: String(err.message || err) };
        }
        renderDrawerBody();
      }
    });

    const btnReset = el('button', {
      className: 'v2-btn',
      text: t(lang, 'dsp.resetBtn'),
      onClick: () => {
        templateCodeCache[tpl.id] = tpl.code;
        dspStatus = { kind: 'info', text: '' };
        renderDrawerBody();
      }
    });

    sec.append(
      el('label', { className: 'v2-muted', text: t(lang, 'dsp.templateLabel') }),
      select,
      tplDesc,
      el('label', { className: 'v2-muted', text: t(lang, 'dsp.codeLabel') }),
      codeArea,
      el('div', { className: 'v2-row' }, [btnTest, btnInstall, btnReset]),
      statusBox
    );
    return sec;
  }

  function renderRecorderTab() {
    const sec = el('div', { className: 'v2-section' }, [
      el('h4', { text: t(lang, 'rec.heading') }),
      el('p', { className: 'v2-muted', text: t(lang, 'rec.desc') })
    ]);

    const durSec = recState.totalFrames / (recState.sampleRate || 48000);
    const wavBytes = estimateWavByteSize(recState.totalFrames, recBitDepth);
    const stateLabel = recState.recording
      ? t(lang, 'rec.stateRecording')
      : auditionSource
      ? t(lang, 'rec.statePlaying')
      : recState.totalFrames > 0
      ? t(lang, 'rec.stateReady')
      : t(lang, 'rec.stateIdle');

    const lcdTimeVal = el('b', { id: 'v2-rec-stat-time', text: `${formatDuration(durSec)} (${stateLabel})` });
    const lcdRateVal = el('b', { text: `${recState.sampleRate} Hz` });
    const lcdPeakVal = el('b', {
      id: 'v2-rec-stat-peak',
      text: `${recState.peakL.toFixed(2)} / ${recState.peakR.toFixed(2)}`
    });
    const lcdSizeVal = el('b', { id: 'v2-rec-stat-size', text: formatBytes(wavBytes) });

    const lcd = el('div', { className: 'v2-rec-lcd' }, [
      el('div', { className: 'v2-stat' }, [el('span', { text: t(lang, 'rec.statTime') }), lcdTimeVal]),
      el('div', { className: 'v2-stat' }, [el('span', { text: t(lang, 'rec.statRate') }), lcdRateVal]),
      el('div', { className: 'v2-stat' }, [el('span', { text: t(lang, 'rec.statPeak') }), lcdPeakVal]),
      el('div', { className: 'v2-stat' }, [el('span', { text: t(lang, 'rec.statSize') }), lcdSizeVal])
    ]);

    const vuFillL = el('div', { className: 'v2-vu-fill', id: 'v2-vu-l' });
    const vuFillR = el('div', { className: 'v2-vu-fill', id: 'v2-vu-r' });
    const vuWrap = el('div', { className: 'v2-vu-wrap' }, [
      el('div', { className: 'v2-vu-row' }, [el('span', { text: 'L' }), el('div', { className: 'v2-vu-track' }, [vuFillL])]),
      el('div', { className: 'v2-vu-row' }, [el('span', { text: 'R' }), el('div', { className: 'v2-vu-track' }, [vuFillR])])
    ]);

    const modeSelect = el('select', { className: 'v2-select' }, [
      el('option', { value: '0', text: t(lang, 'rec.modeFree') }),
      el('option', { value: '4', text: t(lang, 'rec.mode4s') }),
      el('option', { value: '8', text: t(lang, 'rec.mode8s') }),
      el('option', { value: '16', text: t(lang, 'rec.mode16s') })
    ]);
    modeSelect.value = String(recModeSec);
    modeSelect.addEventListener('change', () => {
      recModeSec = Number(modeSelect.value) || 0;
    });

    const bitSelect = el('select', { className: 'v2-select' }, [
      el('option', { value: '16', text: t(lang, 'rec.bit16') }),
      el('option', { value: '24', text: t(lang, 'rec.bit24') })
    ]);
    bitSelect.value = String(recBitDepth);
    bitSelect.addEventListener('change', () => {
      recBitDepth = Number(bitSelect.value) === 24 ? 24 : 16;
      renderDrawerBody();
    });

    const controls = el('div', { className: 'v2-row' }, [
      el('button', {
        className: 'v2-btn ' + (recState.recording ? 'rec-live' : 'primary'),
        text: recState.recording ? t(lang, 'rec.stopBtn') : t(lang, 'rec.startBtn'),
        onClick: toggleLoopRecording
      }),
      el('button', {
        className: 'v2-btn' + (auditionSource ? ' active' : ''),
        text: auditionSource ? t(lang, 'rec.stopAuditionBtn') : t(lang, 'rec.auditionBtn'),
        onClick: toggleAudition
      }),
      el('button', {
        className: 'v2-btn primary',
        text: t(lang, 'rec.downloadWavBtn'),
        onClick: downloadRecordedWav
      }),
      el('button', {
        className: 'v2-btn',
        text: t(lang, 'rec.exportPngBtn'),
        onClick: exportRackSnapshotPng
      }),
      el('button', {
        className: 'v2-btn danger',
        text: t(lang, 'rec.clearBtn'),
        onClick: () => {
          stopAudition();
          recState = createStereoRecorderState(hronir.audio?.ctx?.sampleRate || 48000, 60);
          updateDockLabels();
          renderDrawerBody();
        }
      })
    ]);

    sec.append(
      lcd,
      vuWrap,
      el('label', { className: 'v2-muted', text: t(lang, 'rec.durationLabel') }),
      modeSelect,
      el('label', { className: 'v2-muted', text: t(lang, 'rec.bitDepthLabel') }),
      bitSelect,
      controls
    );
    return sec;
  }

  function renderDrawerBody() {
    tabPatches.textContent = t(lang, 'tab.patches');
    tabDsp.textContent = t(lang, 'tab.dsp');
    tabRecorder.textContent = t(lang, 'tab.recorder');
    tabPatches.classList.toggle('active', activeTab === 'patches');
    tabDsp.classList.toggle('active', activeTab === 'dsp');
    tabRecorder.classList.toggle('active', activeTab === 'recorder');

    drawerBody.innerHTML = '';
    if (activeTab === 'patches') drawerBody.appendChild(renderPatchesTab());
    else if (activeTab === 'dsp') drawerBody.appendChild(renderDspTab());
    else drawerBody.appendChild(renderRecorderTab());
  }

  function renderGuideModal() {
    guideTitleEl.textContent = t(lang, 'guide.title');
    guideSubEl.textContent = t(lang, 'guide.subtitle');
    btnGuideClose.textContent = t(lang, 'drawer.close');
    guideTabStart.textContent = t(lang, 'guide.tabStart');
    guideTabControls.textContent = t(lang, 'guide.tabControls');
    guideTabTools.textContent = t(lang, 'guide.tabTools');

    guideTabStart.classList.toggle('active', activeGuideTab === 'start');
    guideTabControls.classList.toggle('active', activeGuideTab === 'controls');
    guideTabTools.classList.toggle('active', activeGuideTab === 'tools');

    guideBody.innerHTML = '';
    if (activeGuideTab === 'start') {
      guideBody.appendChild(el('p', { className: 'v2-muted', text: t(lang, 'guide.startLead') }));
      const grid = el('div', { className: 'v2-step-grid' }, [
        el('div', { className: 'v2-step-card' }, [
          el('h5', { text: t(lang, 'guide.step1Title') }),
          el('p', { text: t(lang, 'guide.step1Body') })
        ]),
        el('div', { className: 'v2-step-card' }, [
          el('h5', { text: t(lang, 'guide.step2Title') }),
          el('p', { text: t(lang, 'guide.step2Body') })
        ]),
        el('div', { className: 'v2-step-card' }, [
          el('h5', { text: t(lang, 'guide.step3Title') }),
          el('p', { text: t(lang, 'guide.step3Body') })
        ]),
        el('div', { className: 'v2-step-card' }, [
          el('h5', { text: t(lang, 'guide.step4Title') }),
          el('p', { text: t(lang, 'guide.step4Body') })
        ])
      ]);
      guideBody.appendChild(grid);
    } else if (activeGuideTab === 'controls') {
      const table = el('table', { className: 'v2-kv-table' });
      for (const [k, v] of t(lang, 'guide.controlsList')) {
        table.appendChild(el('tr', {}, [el('td', { text: k }), el('td', { text: v })]));
      }
      guideBody.appendChild(table);
    } else {
      const table = el('table', { className: 'v2-kv-table' });
      for (const [k, v] of t(lang, 'guide.toolsDesc')) {
        table.appendChild(el('tr', {}, [el('td', { text: k }), el('td', { text: v })]));
      }
      guideBody.appendChild(table);
    }
  }

  function updateDockLabels() {
    badgeEl.textContent = t(lang, 'v2.badge');
    btnStudio.textContent = t(lang, 'v2.studioBtn');
    btnStudio.title = t(lang, 'v2.studioTitle');
    btnStudio.classList.toggle('active', drawer.classList.contains('open'));

    const recLabel = btnRec.querySelector('.v2-rec-label');
    if (recLabel) {
      recLabel.textContent = recState.recording ? t(lang, 'v2.recStopBtn') : t(lang, 'v2.recBtn');
    }
    btnRec.title = t(lang, 'v2.recTitle');
    btnRec.classList.toggle('rec-live', recState.recording);

    const ecoState = ecoCtrl.getState();
    const ecoLabel = btnEco.querySelector('.v2-eco-label');
    if (ecoLabel) {
      ecoLabel.textContent = ecoState.autoSuspended
        ? t(lang, 'v2.ecoPaused')
        : ecoState.enabled
        ? t(lang, 'v2.ecoOn')
        : t(lang, 'v2.ecoOff');
    }
    btnEco.title = t(lang, 'v2.ecoTitle');
    btnEco.classList.toggle('on', ecoState.enabled);

    const qMode = qualityCtrl.getState().mode;
    const qKey =
      qMode === 'high'
        ? 'v2.qualHigh'
        : qMode === 'balanced'
        ? 'v2.qualBalanced'
        : qMode === 'eco'
        ? 'v2.qualEco'
        : 'v2.qualAuto';
    btnQual.textContent = t(lang, qKey);
    btnQual.title = t(lang, 'v2.qualTitle');

    btnGuide.textContent = t(lang, 'v2.guideBtn');
    btnGuide.title = t(lang, 'v2.guideTitle');
    btnGuide.classList.toggle('active', guideModal.classList.contains('open'));

    btnLang.textContent = t(lang, 'v2.langToggle');
    btnLang.title = t(lang, 'v2.langTitle');

    drawerTitleEl.textContent = t(lang, 'drawer.title');
    drawerSubEl.textContent = t(lang, 'drawer.subtitle');
    btnDrawerClose.textContent = t(lang, 'drawer.close');

    applyTooltips();
  }

  // --- Wire UI Events ---
  btnStudio.addEventListener('click', () => {
    drawer.classList.toggle('open');
    if (drawer.classList.contains('open')) renderDrawerBody();
    updateDockLabels();
  });

  btnDrawerClose.addEventListener('click', () => {
    drawer.classList.remove('open');
    updateDockLabels();
  });

  for (const tabBtn of [tabPatches, tabDsp, tabRecorder]) {
    tabBtn.addEventListener('click', () => {
      activeTab = tabBtn.dataset.tab;
      renderDrawerBody();
    });
  }

  btnRec.addEventListener('click', () => {
    if (!drawer.classList.contains('open')) {
      activeTab = 'recorder';
      drawer.classList.add('open');
    }
    toggleLoopRecording();
    updateDockLabels();
  });

  btnEco.addEventListener('click', () => {
    const next = ecoCtrl.toggle();
    prefs = savePrefs({ ...prefs, ecoPause: next.enabled });
    updateDockLabels();
  });

  btnQual.addEventListener('click', () => {
    const next = qualityCtrl.cycleMode();
    prefs = savePrefs({ ...prefs, qualityMode: next.mode });
    const res = qualityCtrl.recordFrameDelta(16.6, window.devicePixelRatio || 1);
    applyEffectiveDpr(res.effectiveDpr);
    updateDockLabels();
  });

  btnGuide.addEventListener('click', () => {
    guideModal.classList.toggle('open');
    if (guideModal.classList.contains('open')) renderGuideModal();
    updateDockLabels();
  });

  btnGuideClose.addEventListener('click', () => {
    guideModal.classList.remove('open');
    updateDockLabels();
  });

  guideModal.addEventListener('pointerdown', (ev) => {
    if (ev.target === guideModal) {
      guideModal.classList.remove('open');
      updateDockLabels();
    }
  });

  guideTabStart.addEventListener('click', () => {
    activeGuideTab = 'start';
    renderGuideModal();
  });
  guideTabControls.addEventListener('click', () => {
    activeGuideTab = 'controls';
    renderGuideModal();
  });
  guideTabTools.addEventListener('click', () => {
    activeGuideTab = 'tools';
    renderGuideModal();
  });

  btnLang.addEventListener('click', () => {
    lang = lang === 'en' ? 'zh' : 'en';
    prefs = savePrefs({ ...prefs, lang });
    updateDockLabels();
    if (drawer.classList.contains('open')) renderDrawerBody();
    if (guideModal.classList.contains('open')) renderGuideModal();
  });

  // --- visibilitychange Eco-Pause ---
  document.addEventListener('visibilitychange', async () => {
    const audio = hronir.audio;
    const action = ecoCtrl.handleVisibility(document.hidden, Boolean(audio?.running));
    if (action === 'suspend' && audio?.ctx) {
      try {
        await audio.ctx.suspend();
        document.querySelector('#btn-power')?.classList.remove('on');
        if (typeof hronir.setPowered === 'function') hronir.setPowered(false);
      } catch {}
    } else if (action === 'resume' && audio?.ctx) {
      try {
        await audio.ctx.resume();
        document.querySelector('#btn-power')?.classList.add('on');
        if (typeof hronir.setPowered === 'function') hronir.setPowered(true);
      } catch {}
    }
    updateDockLabels();
  });

  // --- Adaptive FPS / DPR Loop + Live Recorder Meter Refresh ---
  let lastFrameTs = performance.now();
  let lastUiUpdateTs = 0;

  function tickMonitor(now) {
    if (!document.hidden) {
      const delta = now - lastFrameTs;
      lastFrameTs = now;
      const res = qualityCtrl.recordFrameDelta(delta, window.devicePixelRatio || 1);
      if (res.changed) {
        applyEffectiveDpr(res.effectiveDpr);
      }
      if (now - lastUiUpdateTs > 180) {
        lastUiUpdateTs = now;
        fpsTag.textContent = `${res.fps} FPS · ${res.effectiveDpr.toFixed(2).replace(/\.00$/, '')}x`;
        if (hronir.audio?.running) ensureAudioTap();

        if (drawer.classList.contains('open') && activeTab === 'recorder') {
          const fillL = document.querySelector('#v2-vu-l');
          const fillR = document.querySelector('#v2-vu-r');
          if (fillL) fillL.style.width = `${Math.min(100, Math.round(vuL * 100))}%`;
          if (fillR) fillR.style.width = `${Math.min(100, Math.round(vuR * 100))}%`;
          if (recState.recording) {
            const tEl = document.querySelector('#v2-rec-stat-time');
            const pEl = document.querySelector('#v2-rec-stat-peak');
            const sEl = document.querySelector('#v2-rec-stat-size');
            if (tEl) {
              const sec = recState.totalFrames / (recState.sampleRate || 48000);
              tEl.textContent = `${formatDuration(sec)} (${t(lang, 'rec.stateRecording')})`;
            }
            if (pEl) pEl.textContent = `${recState.peakL.toFixed(2)} / ${recState.peakR.toFixed(2)}`;
            if (sEl) sEl.textContent = formatBytes(estimateWavByteSize(recState.totalFrames, recBitDepth));
          }
        }
      }
    } else {
      lastFrameTs = now;
    }
    requestAnimationFrame(tickMonitor);
  }

  updateDockLabels();
  requestAnimationFrame(tickMonitor);
}

initCompanion();
