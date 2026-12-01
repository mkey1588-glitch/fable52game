'use strict';
// Built-in 42x28 Bottle Puzzle Workshop 2.0 (Undo/Redo, Verified Seal, Share Code & #code Link)
const Editor = (() => {
  const VW = 1280, VH = 720, S = 5, JX = 220, JY = 118, JW = W * S, JH = H * S;
  const MAX_HISTORY = 40;
  const BRUSHES = ['#', 'x', 'I', '~', 's', 'B', 'L', '.'];
  const BRUSH_COL = {
    '#': '#5b8f68',
    'x': '#825a3c',
    'I': '#a8dcf6',
    '~': '#4ea6e2',
    's': '#e8cd92',
    'B': '#ff9cc6',
    'L': '#ffd87c',
    '.': '#2c3460',
  };
  const BUDGET_STEPS = {
    sand: [0, 300, 600, 1200, INF],
    water: [0, 400, 700, 1000, 1500, INF],
    seed: [0, 20, 40, 80, INF],
    ember: [0, 30, 60, 100, INF],
  };

  let grid = [];
  let brush = '#';
  let brushSize = 2;
  let showGrid = true;
  let tools = { sand: INF, water: 800, seed: 40, ember: 40 };
  let includeSandbox = false;
  let customName = '';
  let customPoem = '';
  let verifiedSig = '';
  let dirty = true;
  let renderDirty = true;
  let previewSim = null;
  let hoverCol = -1, hoverRow = -1;
  let painting = false, paintErase = false;
  let lastPaintKey = '';
  let strokeSnapshotPushed = false;
  let modalOpen = false;
  let modalBound = false;
  const undoStack = [];
  const redoStack = [];

  function snapshot() {
    return {
      grid: grid.map(r => r.join('')),
      tools: Object.assign({}, tools),
      includeSandbox,
      customName,
      customPoem,
      verifiedSig,
    };
  }

  function restoreSnapshot(snap) {
    if (!snap) return;
    grid = snap.grid.map(r => r.split(''));
    tools = Object.assign({ sand: 0, water: 0, seed: 0, ember: 0 }, snap.tools);
    includeSandbox = !!snap.includeSandbox;
    customName = snap.customName || '';
    customPoem = snap.customPoem || '';
    verifiedSig = snap.verifiedSig || '';
    dirty = true;
    renderDirty = true;
  }

  function pushHistory() {
    if (!grid.length) return;
    undoStack.push(snapshot());
    if (undoStack.length > MAX_HISTORY) undoStack.shift();
    redoStack.length = 0;
  }

  function undo() {
    if (!undoStack.length) return false;
    redoStack.push(snapshot());
    restoreSnapshot(undoStack.pop());
    Sound.click();
    return true;
  }

  function redo() {
    if (!redoStack.length) return false;
    undoStack.push(snapshot());
    restoreSnapshot(redoStack.pop());
    Sound.click();
    return true;
  }

  function loadRows(mapArr) {
    const norm = normalizeMap(mapArr);
    grid = norm.map(r => r.split(''));
    dirty = true;
    renderDirty = true;
  }

  function loadPreset(idx, recordHistory = true) {
    if (recordHistory) pushHistory();
    const p = EDITOR_PRESETS[idx] || EDITOR_PRESETS[0];
    loadRows(p.map);
    tools = Object.assign({ sand: 0, water: 0, seed: 0, ember: 0 }, p.tools);
    verifiedSig = '';
    dirty = true;
    renderDirty = true;
  }

  function clearGrid() {
    pushHistory();
    grid = Array.from({ length: MR }, () => Array(MC).fill('.'));
    verifiedSig = '';
    dirty = true;
    renderDirty = true;
  }

  loadPreset(0, false);

  function countGoals() {
    let n = 0;
    for (let r = 0; r < MR; r++) for (let c = 0; c < MC; c++) {
      if (grid[r][c] === 'B' || grid[r][c] === 'L') n++;
    }
    return n;
  }

  function getSignature(st) {
    const mapStr = normalizeMap(st.map).join('');
    const tKeys = ['sand', 'water', 'seed', 'ember', 'dew', 'firefly', 'petal'];
    const tStr = tKeys.map(k => `${k}:${st.tools[k] === Infinity ? 'INF' : (st.tools[k] || 0)}`).join('|');
    return `${mapStr}#${tStr}`;
  }

  function isVerified() {
    if (!verifiedSig) return false;
    return verifiedSig === getSignature(buildStageRaw());
  }

  function markVerified(sig) {
    if (sig && sig === getSignature(buildStageRaw())) {
      verifiedSig = sig;
      return true;
    }
    return false;
  }

  function buildStageRaw() {
    const map = grid.map(r => r.join(''));
    const tOut = {};
    for (const k of ['sand', 'water', 'seed', 'ember']) {
      if (tools[k] > 0 || tools[k] === INF) tOut[k] = tools[k];
    }
    if (includeSandbox) {
      tOut.dew = INF;
      tOut.firefly = INF;
      tOut.petal = INF;
    }
    if (Object.keys(tOut).length === 0) tOut.water = 600;

    let buds = 0, lanterns = 0;
    for (let r = 0; r < MR; r++) for (let c = 0; c < MC; c++) {
      if (grid[r][c] === 'B') buds++;
      else if (grid[r][c] === 'L') lanterns++;
    }
    return {
      name: customName.trim() || I18N.t('defaultCustomTitle'),
      poem: customPoem.trim() || I18N.t('defaultCustomPoem'),
      hint: '',
      tools: tOut,
      seed: 101,
      map,
      custom: true,
      free: buds === 0 && lanterns === 0,
    };
  }

  function buildStage() {
    const st = buildStageRaw();
    st.verified = !st.free && verifiedSig !== '' && verifiedSig === getSignature(st);
    st.sig = getSignature(st);
    return st;
  }

  function ensurePreview() {
    if (!dirty && previewSim) return previewSim;
    previewSim = new Sim().load(buildStage());
    dirty = false;
    renderDirty = true;
    return previewSim;
  }

  function paintAt(col, row, erase = false, onGoalLimit = null) {
    const ch = erase ? '.' : brush;
    const sz = (ch === 'B' || ch === 'L') ? 1 : brushSize;
    let changed = false;
    if (ch === 'B' || ch === 'L') {
      const cc = Math.max(1, Math.min(MC - 2, col));
      const rr = Math.max(1, Math.min(MR - 2, row));
      if (grid[rr][cc] !== ch) {
        let clearedInRange = 0;
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          const r2 = rr + dr, c2 = cc + dc;
          if (r2 >= 0 && r2 < MR && c2 >= 0 && c2 < MC && (grid[r2][c2] === 'B' || grid[r2][c2] === 'L')) {
            clearedInRange++;
          }
        }
        if (countGoals() - clearedInRange >= MAX_GOALS) {
          Sound.empty();
          if (onGoalLimit) onGoalLimit();
          return false;
        }
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          const r2 = rr + dr, c2 = cc + dc;
          if (r2 >= 0 && r2 < MR && c2 >= 0 && c2 < MC && (grid[r2][c2] === 'B' || grid[r2][c2] === 'L')) {
            grid[r2][c2] = '.';
          }
        }
        grid[rr][cc] = ch;
        changed = true;
      }
    } else {
      for (let dr = 0; dr < sz; dr++) for (let dc = 0; dc < sz; dc++) {
        const r = row + dr, c = col + dc;
        if (r < 0 || r >= MR || c < 0 || c >= MC) continue;
        if (grid[r][c] !== ch) { grid[r][c] = ch; changed = true; }
      }
    }
    if (changed) {
      verifiedSig = '';
      dirty = true;
      renderDirty = true;
      Sound.paint();
    }
    return changed;
  }

  function stepBudget(k, dir) {
    pushHistory();
    const list = BUDGET_STEPS[k];
    const cur = tools[k] === undefined ? 0 : tools[k];
    let idx = list.indexOf(cur);
    if (idx < 0) {
      idx = list.findIndex(v => v >= cur);
      if (idx < 0) idx = list.length - 1;
    }
    idx = (idx + dir + list.length) % list.length;
    tools[k] = list[idx];
    verifiedSig = '';
    dirty = true;
    renderDirty = true;
    Sound.click();
  }

  function toggleSandbox() {
    pushHistory();
    includeSandbox = !includeSandbox;
    verifiedSig = '';
    dirty = true;
    renderDirty = true;
    Sound.click();
  }

  function formatBudget(v) {
    if (v === INF || v === Infinity) return '∞';
    if (!v || v <= 0) return '0';
    return String(v);
  }

  function saveToSlot(save, persist, toastFn) {
    const st = buildStage();
    const code = encodeShareCode(st);
    if (!Array.isArray(save.customs)) save.customs = [];
    const existing = save.customs.findIndex(it => it.code === code);
    if (existing >= 0) save.customs.splice(existing, 1);
    save.customs.unshift({
      name: st.name,
      code,
      verified: !!st.verified,
      at: Date.now(),
    });
    if (save.customs.length > 5) save.customs.length = 5;
    persist();
    if (toastFn) toastFn(I18N.t('savedToast'), st.name);
    Sound.click();
  }

  function applyDecodedStage(st, recordHistory = false) {
    if (recordHistory) pushHistory();
    loadRows(st.map);
    tools = {
      sand: st.tools.sand || 0,
      water: st.tools.water || 0,
      seed: st.tools.seed || 0,
      ember: st.tools.ember || 0,
    };
    includeSandbox = Boolean(st.tools.dew || st.tools.firefly || st.tools.petal);
    customName = st.name || '';
    customPoem = st.poem || '';
    verifiedSig = st.verified ? getSignature(buildStageRaw()) : '';
    dirty = true;
    renderDirty = true;
  }

  async function copyTextSafe(val, textEl) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(val);
        return true;
      }
    } catch (e) { }
    try {
      const prev = textEl.value;
      if (textEl.value !== val) textEl.value = val;
      textEl.focus();
      textEl.select();
      const ok = document.execCommand && document.execCommand('copy');
      if (textEl.value !== prev) textEl.value = prev;
      return !!ok;
    } catch (e) {
      return false;
    }
  }

  function bindModalEvents(onNotice) {
    if (modalBound) return;
    modalBound = true;
    const modal = document.getElementById('code-modal');
    const nameIn = document.getElementById('code-name');
    const poemIn = document.getElementById('code-poem');
    const textIn = document.getElementById('code-text');
    const statusEl = document.getElementById('code-status');
    const verifiedEl = document.getElementById('code-verified');
    const copyBtn = document.getElementById('code-copy');
    const copyLinkBtn = document.getElementById('code-copy-link');
    const importBtn = document.getElementById('code-import');
    const closeBtn = document.getElementById('code-close');

    const refreshModalMeta = () => {
      const st = buildStage();
      textIn.value = encodeShareCode(st);
      if (verifiedEl) {
        verifiedEl.textContent = st.verified ? I18N.t('verifiedBadge') : I18N.t('unverifiedHint');
        verifiedEl.className = 'cm-badge ' + (st.verified ? 'cm-badge-ok' : 'cm-badge-dim');
      }
    };

    const syncFromInputs = () => {
      customName = nameIn.value;
      customPoem = poemIn.value;
      dirty = true;
      refreshModalMeta();
    };
    nameIn.addEventListener('input', syncFromInputs);
    poemIn.addEventListener('input', syncFromInputs);

    copyBtn.addEventListener('click', async () => {
      syncFromInputs();
      const copied = await copyTextSafe(textIn.value, textIn);
      if (copied) {
        statusEl.textContent = I18N.t('codeCopied');
        statusEl.style.color = '#a6f0c6';
        Sound.click();
      } else {
        statusEl.textContent = I18N.t('codeCopyFailed');
        statusEl.style.color = '#ff9a8a';
        Sound.empty();
      }
    });

    if (copyLinkBtn) {
      copyLinkBtn.addEventListener('click', async () => {
        syncFromInputs();
        const url = `${location.origin}${location.pathname}#code=${textIn.value}`;
        const copied = await copyTextSafe(url, textIn);
        if (copied) {
          statusEl.textContent = I18N.t('linkCopied');
          statusEl.style.color = '#a6f0c6';
          Sound.click();
        } else {
          statusEl.textContent = I18N.t('codeCopyFailed');
          statusEl.style.color = '#ff9a8a';
          Sound.empty();
        }
      });
    }

    importBtn.addEventListener('click', () => {
      const res = decodeShareCode(textIn.value);
      if (!res.ok) {
        statusEl.textContent = I18N.t('codeInvalid');
        statusEl.style.color = '#ff9a8a';
        Sound.empty();
        return;
      }
      applyDecodedStage(res.stage, true);
      const st = buildStage();
      nameIn.value = customName || st.name;
      poemIn.value = customPoem || st.poem;
      refreshModalMeta();
      statusEl.textContent = I18N.t('codeImported');
      statusEl.style.color = '#a6f0c6';
      Sound.disc();
      if (onNotice) onNotice(I18N.t('codeImported'), st.name);
    });

    closeBtn.addEventListener('click', () => closeCodeModal());
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeCodeModal();
    });
  }

  function openCodeModal(onNotice) {
    bindModalEvents(onNotice);
    const modal = document.getElementById('code-modal');
    const titleEl = document.getElementById('code-modal-title');
    const nameLbl = document.getElementById('code-name-label');
    const poemLbl = document.getElementById('code-poem-label');
    const textLbl = document.getElementById('code-text-label');
    const nameIn = document.getElementById('code-name');
    const poemIn = document.getElementById('code-poem');
    const textIn = document.getElementById('code-text');
    const statusEl = document.getElementById('code-status');
    const verifiedEl = document.getElementById('code-verified');
    const copyBtn = document.getElementById('code-copy');
    const copyLinkBtn = document.getElementById('code-copy-link');
    const importBtn = document.getElementById('code-import');
    const closeBtn = document.getElementById('code-close');

    titleEl.textContent = I18N.t('codeModalTitle');
    nameLbl.textContent = I18N.t('codeNameLabel');
    poemLbl.textContent = I18N.t('codePoemLabel');
    textLbl.textContent = I18N.t('codeTextLabel');
    copyBtn.textContent = I18N.t('codeCopyBtn');
    if (copyLinkBtn) copyLinkBtn.textContent = I18N.t('copyLinkBtn');
    importBtn.textContent = I18N.t('codeImportBtn');
    closeBtn.textContent = I18N.t('codeCloseBtn');

    const st = buildStage();
    nameIn.value = customName || st.name;
    poemIn.value = customPoem || st.poem;
    textIn.value = encodeShareCode(st);
    statusEl.textContent = '';
    if (verifiedEl) {
      verifiedEl.textContent = st.verified ? I18N.t('verifiedBadge') : I18N.t('unverifiedHint');
      verifiedEl.className = 'cm-badge ' + (st.verified ? 'cm-badge-ok' : 'cm-badge-dim');
    }

    modal.hidden = false;
    modalOpen = true;
  }

  function closeCodeModal() {
    const modal = document.getElementById('code-modal');
    if (modal) modal.hidden = true;
    modalOpen = false;
    Sound.click();
  }

  function updateHover(mx, my) {
    if (mx >= JX && mx < JX + JW && my >= JY && my < JY + JH) {
      hoverCol = Math.max(0, Math.min(MC - 1, Math.floor((mx - JX) / (CH * S))));
      hoverRow = Math.max(0, Math.min(MR - 1, Math.floor((my - JY) / (CH * S))));
    } else {
      hoverCol = -1;
      hoverRow = -1;
    }
  }

  function handlePointerDown(mx, my, buttonCode, onGoalLimit = null) {
    updateHover(mx, my);
    if (hoverCol >= 0 && hoverRow >= 0) {
      painting = true;
      paintErase = buttonCode === 2;
      strokeSnapshotPushed = false;
      lastPaintKey = `${hoverCol},${hoverRow},${paintErase}`;
      pushHistory();
      strokeSnapshotPushed = true;
      if (!paintAt(hoverCol, hoverRow, paintErase, onGoalLimit) && undoStack.length) {
        // Nothing changed on initial click; keep undo clean if user releases immediately
        const top = undoStack[undoStack.length - 1];
        if (top && top.grid.join('') === grid.map(r => r.join('')).join('')) {
          strokeSnapshotPushed = false;
          undoStack.pop();
        }
      }
      return true;
    }
    return false;
  }

  function handlePointerMove(mx, my, onGoalLimit = null) {
    updateHover(mx, my);
    if (painting && hoverCol >= 0 && hoverRow >= 0) {
      const key = `${hoverCol},${hoverRow},${paintErase}`;
      if (key !== lastPaintKey) {
        lastPaintKey = key;
        if (!strokeSnapshotPushed) { pushHistory(); strokeSnapshotPushed = true; }
        paintAt(hoverCol, hoverRow, paintErase, onGoalLimit);
      }
    }
  }

  function handlePointerUp() {
    painting = false;
    strokeSnapshotPushed = false;
    lastPaintKey = '';
  }

  function draw(ctx, api) {
    const {
      frame, mouse, buttons, save, persist, mobileJar,
      rr, text, button, drawBG, wood, jarPath, renderCells, cellCv, drawBud, drawLantern,
      onPlayTest, onBackShelf, onToast,
    } = api;

    drawBG(1010, 62, 26);
    wood(0, 690, VW, 30);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(JX + JW / 2, 694, JW / 2 + 30, 9, 0, 0, 6.283); ctx.fill();

    // Header & presets above jar
    if (!mobileJar) {
      text(I18N.t('editorTitle'), 24, 34, 24, '#f4f1ff', 'left', 700);
      text(I18N.t('editorSub'), 24, 62, 12, '#9fb0e6');
      text(I18N.t('presetLabel') + ':', 440, 48, 12, '#9fb0e6');
      EDITOR_PRESETS.forEach((p, idx) => {
        button(518 + idx * 136, 32, 128, 32, I18N.t('presets.' + p.id), () => {
          loadPreset(idx, true);
          onToast(I18N.t('loadedToast'), I18N.t('presets.' + p.id));
          Sound.click();
        }, { size: 12 });
      });

      if (isVerified()) {
        rr(936, 32, 124, 32, 12);
        ctx.fillStyle = 'rgba(242,196,106,0.22)'; ctx.fill();
        ctx.strokeStyle = '#ffe2a0'; ctx.lineWidth = 1.2; ctx.stroke();
        text(I18N.t('verifiedBadge'), 998, 49, 12, '#fff2c8', 'center', 700);
      }
    }

    // Center jar canvas (renderCells only when dirty — zero wasted idle CPU!)
    const sim = ensurePreview();
    jarPath(JX, JY, JW, JH, 45); ctx.closePath();
    const jg = ctx.createLinearGradient(0, JY, 0, JY + JH);
    jg.addColorStop(0, 'rgba(34,48,98,0.58)'); jg.addColorStop(1, 'rgba(14,20,48,0.84)');
    ctx.fillStyle = jg; ctx.fill();

    if (renderDirty) {
      renderCells(sim, 0);
      renderDirty = false;
    }
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(cellCv, JX, JY, JW, JH);
    ctx.imageSmoothingEnabled = true;
    for (const b of sim.buds) drawBud(b);
    for (const l of sim.lanterns) drawLantern(l);

    // Optional 42x28 grid overlay
    if (showGrid) {
      const tile = CH * S;
      ctx.strokeStyle = 'rgba(190,210,255,0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let c = 1; c < MC; c++) {
        const x = JX + c * tile;
        ctx.moveTo(x, JY); ctx.lineTo(x, JY + JH);
      }
      for (let r = 1; r < MR; r++) {
        const y = JY + r * tile;
        ctx.moveTo(JX, y); ctx.lineTo(JX + JW, y);
      }
      ctx.stroke();
    }

    // Hover brush preview inside jar
    if (hoverCol >= 0 && hoverRow >= 0 && !modalOpen) {
      const tile = CH * S;
      const sz = (brush === 'B' || brush === 'L') ? 1 : brushSize;
      const hx = JX + hoverCol * tile, hy = JY + hoverRow * tile;
      ctx.strokeStyle = brush === '.' ? '#ff9a8a' : '#ffe2a0';
      ctx.lineWidth = 2;
      ctx.strokeRect(hx + 1, hy + 1, tile * sz - 2, tile * sz - 2);
    }

    // Glass outline
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    jarPath(JX - 4, JY - 14, JW + 8, JH + 18, 50);
    ctx.strokeStyle = 'rgba(170,215,255,0.48)'; ctx.lineWidth = 6; ctx.stroke();
    jarPath(JX - 4, JY - 14, JW + 8, JH + 18, 50);
    ctx.strokeStyle = 'rgba(235,248,255,0.52)'; ctx.lineWidth = 1.5; ctx.stroke();

    if (mobileJar) return;

    // Left palette: widened 8 brushes in 2x4 grid (w = 94 each)
    BRUSHES.forEach((ch, i) => {
      const col = i % 2, row = (i / 2) | 0;
      const x = 12 + col * 100, y = 114 + row * 52, w = 94, h = 44;
      const sel = brush === ch;
      const hov = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
      rr(x, y, w, h, 12);
      ctx.fillStyle = sel ? 'rgba(150,180,255,0.28)' : (hov ? 'rgba(140,170,240,0.18)' : 'rgba(120,150,230,0.10)');
      ctx.fill();
      ctx.lineWidth = sel ? 2.5 : 1.2;
      ctx.strokeStyle = sel ? '#ffe2a0' : 'rgba(190,210,255,0.3)';
      ctx.stroke();

      rr(x + 8, y + 13, 18, 18, 5);
      ctx.fillStyle = BRUSH_COL[ch]; ctx.fill();
      if (ch === '.') {
        ctx.strokeStyle = '#ff9a8a'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x + 11, y + 16); ctx.lineTo(x + 23, y + 28); ctx.moveTo(x + 23, y + 16); ctx.lineTo(x + 11, y + 28); ctx.stroke();
      }
      const lbl = I18N.t('brushes.' + (ch === '.' ? 'erase' : ch));
      text(lbl, x + 31, y + 23, 12, sel ? '#fff2c8' : '#dde5ff');
      buttons.push({ x, y, w, h, fn: () => { brush = ch; Sound.click(); } });
    });

    // Brush size & grid toggles
    button(12, 330, 94, 32, `${I18N.t('brushSize')} ${brushSize}×${brushSize}`, () => {
      brushSize = brushSize === 1 ? 2 : 1; Sound.click();
    }, { size: 12 });
    button(112, 330, 94, 32, I18N.t(showGrid ? 'gridOn' : 'gridOff'), () => {
      showGrid = !showGrid; Sound.click();
    }, { size: 12 });

    // Grain budgets (widened row w=194 so 4-digit numbers have ample margin)
    text(I18N.t('budgetsLabel'), 12, 382, 11, '#9fb0e6');
    ['sand', 'water', 'seed', 'ember'].forEach((k, i) => {
      const y = 398 + i * 38, x = 12, w = 194, h = 33;
      rr(x, y, w, h, 10);
      ctx.fillStyle = 'rgba(120,150,230,0.10)'; ctx.fill();
      ctx.strokeStyle = 'rgba(190,210,255,0.22)'; ctx.lineWidth = 1; ctx.stroke();
      text(I18N.t('tools.' + k), x + 10, y + 17, 12, '#dfe6ff');
      text(formatBudget(tools[k]), x + 130, y + 17, 13, '#ffe2a0', 'right');
      button(x + 138, y + 4, 24, 25, '−', () => stepBudget(k, -1), { size: 13 });
      button(x + 165, y + 4, 24, 25, '+', () => stepBudget(k, 1), { size: 13 });
    });

    // Sandbox tools toggle
    button(12, 558, 194, 34, I18N.t(includeSandbox ? 'sandboxToolsOn' : 'sandboxToolsOff'), toggleSandbox, { size: 11, pulse: includeSandbox });

    // Undo / Redo buttons
    button(12, 602, 94, 34, `↶ ${I18N.t('undoBtn')}`, () => undo(), { size: 12, disabled: !undoStack.length });
    button(112, 602, 94, 34, `↷ ${I18N.t('redoBtn')}`, () => redo(), { size: 12, disabled: !redoStack.length });

    // Right panel: Saved local custom slots
    const px = 1082;
    text(I18N.t('savedSlotsLabel'), px, 104, 13, '#9fb0e6');
    const customs = Array.isArray(save.customs) ? save.customs : [];
    if (customs.length === 0) {
      rr(px, 124, 176, 86, 14);
      ctx.fillStyle = 'rgba(120,150,230,0.08)'; ctx.fill();
      ctx.font = '600 12px "Zen Maru Gothic","Hiragino Maru Gothic ProN","PingFang SC","Microsoft YaHei",sans-serif';
      ctx.fillStyle = '#7b88b8';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const lines = I18N.wrapLines(ctx, I18N.t('noSlotsText'), 152);
      lines.slice(0, 3).forEach((ln, li) => ctx.fillText(ln, px + 12, 150 + li * 20));
    } else {
      ctx.font = '600 12px "Zen Maru Gothic","Hiragino Maru Gothic ProN","PingFang SC","Microsoft YaHei",sans-serif';
      customs.forEach((slot, idx) => {
        const y = 124 + idx * 44, w = 144, h = 36;
        const prefix = slot.verified ? '✓ ' : '';
        const rawName = slot.name || I18N.t('defaultCustomTitle');
        const label = I18N.fitText(ctx, prefix + rawName, w - 18);
        button(px, y, w, h, label, () => {
          const res = decodeShareCode(slot.code);
          if (res.ok) {
            applyDecodedStage(res.stage, true);
            onToast(I18N.t('loadedToast'), res.stage.name || I18N.t('defaultCustomTitle'));
            Sound.click();
          }
        }, { size: 12 });
        button(px + 148, y, 28, h, '×', () => {
          save.customs.splice(idx, 1);
          persist();
          Sound.click();
        }, { size: 14 });
      });
    }

    // Right panel actions
    button(px, 444, 176, 42, I18N.t('testPlayBtn'), () => {
      Sound.click();
      onPlayTest(buildStage());
    }, { primary: true, size: 15 });
    button(px, 496, 176, 38, I18N.t('saveSlotBtn'), () => saveToSlot(save, persist, onToast), { size: 13 });
    button(px, 542, 176, 38, I18N.t('shareCodeBtn'), () => {
      Sound.click();
      openCodeModal(onToast);
    }, { size: 13 });
    button(px, 588, 176, 38, I18N.t('clearGridBtn'), () => { clearGrid(); Sound.click(); }, { size: 13 });
    button(px, 636, 176, 40, I18N.t('backShelfBtn'), () => { Sound.click(); onBackShelf(); }, { size: 13 });
  }

  return {
    get isModalOpen() { return modalOpen; },
    get canUndo() { return undoStack.length > 0; },
    get canRedo() { return redoStack.length > 0; },
    get brush() { return brush; },
    set brush(b) { if (BRUSHES.includes(b)) brush = b; },
    get brushSize() { return brushSize; },
    set brushSize(sz) { brushSize = sz === 1 ? 1 : 2; },
    get showGrid() { return showGrid; },
    set showGrid(v) { showGrid = !!v; },
    get includeSandbox() { return includeSandbox; },
    get tools() { return tools; },
    get verified() { return isVerified(); },
    invalidateRender() { renderDirty = true; },
    getSignature,
    markVerified,
    buildStage,
    loadPreset,
    clearGrid,
    undo,
    redo,
    stepBudget,
    toggleSandbox,
    saveToSlot,
    applyDecodedStage,
    openCodeModal,
    closeCodeModal,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    draw,
  };
})();
