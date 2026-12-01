// うしろのハニワ V3 ― ブラウザ・ダンジョン工房 2.0（Pointer拖拽・差分更新・Web Worker検証・#code=挑戦リンク・最適再生）
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(null, null, null);
  else root.HB_EDITOR = factory(root.HB_RULES, root.HB_LEVELS, root.HB_I18N);
})(typeof self !== 'undefined' ? self : this, function (R, LEVELS, I18N) {
  'use strict';

  var SYMBOLS = '#.MSX*abcpqr123ABCmnKW';
  var MIN_W = 5, MAX_W = 15, MIN_H = 5, MAX_H = 15;
  var DRAFT_KEY = 'ushiro_no_haniwa_workshop_v2';
  var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

  // ---- Pure UTF-8 & Base64URL helpers (browser + Node safe) -------------
  function utf8ByteLen(cp) {
    return cp < 0x80 ? 1 : cp < 0x800 ? 2 : cp < 0x10000 ? 3 : 4;
  }

  function utf8Truncate(str, maxBytes) {
    var used = 0, i = 0;
    while (i < str.length) {
      var c = str.charCodeAt(i), step = 1, cp = c;
      if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
        var c2 = str.charCodeAt(i + 1);
        if (c2 >= 0xdc00 && c2 <= 0xdfff) {
          cp = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
          step = 2;
        }
      }
      var bl = utf8ByteLen(cp);
      if (used + bl > maxBytes) break;
      used += bl;
      i += step;
    }
    return str.slice(0, i);
  }

  function utf8Encode(str) {
    var out = [], i, c;
    for (i = 0; i < str.length; i++) {
      c = str.charCodeAt(i);
      if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
        var c2 = str.charCodeAt(++i);
        c = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
      }
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return out;
  }

  function utf8Decode(bytes) {
    var out = '', i = 0;
    while (i < bytes.length) {
      var b0 = bytes[i++], cp;
      if (b0 < 0x80) cp = b0;
      else if ((b0 & 0xe0) === 0xc0 && i < bytes.length) cp = ((b0 & 31) << 6) | (bytes[i++] & 63);
      else if ((b0 & 0xf0) === 0xe0 && i + 1 < bytes.length) cp = ((b0 & 15) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63);
      else if ((b0 & 0xf8) === 0xf0 && i + 2 < bytes.length) cp = ((b0 & 7) << 18) | ((bytes[i++] & 63) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63);
      else cp = 63;
      if (cp <= 0xffff) out += String.fromCharCode(cp);
      else {
        cp -= 0x10000;
        out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
      }
    }
    return out;
  }

  function bytesToB64Url(bytes) {
    var out = '', i;
    for (i = 0; i < bytes.length; i += 3) {
      var b0 = bytes[i], b1 = i + 1 < bytes.length ? bytes[i + 1] : 0, b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
      var n = (b0 << 16) | (b1 << 8) | b2;
      out += B64[(n >> 18) & 63] + B64[(n >> 12) & 63];
      out += (i + 1 < bytes.length) ? B64[(n >> 6) & 63] : '';
      out += (i + 2 < bytes.length) ? B64[n & 63] : '';
    }
    return out;
  }

  function b64UrlToBytes(str) {
    var clean = str.replace(/\s+/g, '');
    if (!clean || clean.length % 4 === 1) throw new Error('Bad base64url length');
    var out = [], i;
    for (i = 0; i < clean.length; i += 4) {
      var c0 = B64.indexOf(clean[i]), c1 = B64.indexOf(clean[i + 1]);
      var c2 = i + 2 < clean.length ? B64.indexOf(clean[i + 2]) : -2;
      var c3 = i + 3 < clean.length ? B64.indexOf(clean[i + 3]) : -2;
      if (c0 < 0 || c1 < 0 || c2 === -1 || c3 === -1) throw new Error('Bad base64url char');
      var n = (c0 << 18) | (c1 << 12) | ((c2 >= 0 ? c2 : 0) << 6) | (c3 >= 0 ? c3 : 0);
      out.push((n >> 16) & 255);
      if (c2 >= 0) out.push((n >> 8) & 255);
      if (c3 >= 0) out.push(n & 255);
    }
    return out;
  }

  // ---- Short Share Code Codec (H2-...) ---------------------------------
  function encodeCode(def) {
    if (!def || !def.map || !def.map.length) throw new Error('Invalid level def');
    var h = def.map.length, w = def.map[0].length, dir = (def.dir || 0) & 3;
    if (w < MIN_W || w > MAX_W || h < MIN_H || h > MAX_H) throw new Error('Dimensions out of bounds');
    var flat = [];
    for (var y = 0; y < h; y++) {
      if (def.map[y].length !== w) throw new Error('Uneven map row');
      for (var x = 0; x < w; x++) {
        var idx = SYMBOLS.indexOf(def.map[y][x]);
        if (idx < 0) throw new Error('Unknown symbol: ' + def.map[y][x]);
        flat.push(idx);
      }
    }
    var bytes = [0x02, w, ((h & 0x3f) << 2) | dir];
    var i = 0;
    while (i < flat.length) {
      var sym = flat[i], run = 1;
      while (i + run < flat.length && flat[i + run] === sym && run < 10) run++;
      bytes.push((run - 1) * 24 + sym);
      i += run;
    }
    var name = utf8Truncate((def.name || '').trim(), 32);
    if (name) {
      var nb = utf8Encode(name);
      bytes.push(0xff);
      for (i = 0; i < nb.length; i++) bytes.push(nb[i]);
    }
    return 'H2-' + bytesToB64Url(bytes);
  }

  function decodeCode(codeStr) {
    if (typeof codeStr !== 'string') throw new Error('Code must be string');
    var s = codeStr.trim();
    if (s.indexOf('H2-') !== 0) throw new Error('Missing H2- prefix');
    var bytes = b64UrlToBytes(s.slice(3));
    if (bytes.length < 4 || bytes[0] !== 0x02) throw new Error('Unsupported version');
    var w = bytes[1], h = (bytes[2] >> 2) & 0x3f, dir = bytes[2] & 3;
    if (w < MIN_W || w > MAX_W || h < MIN_H || h > MAX_H) throw new Error('Invalid size');
    var tiles = [], idx = 3;
    while (idx < bytes.length && bytes[idx] !== 0xff) {
      var v = bytes[idx++], cnt = ((v / 24) | 0) + 1, sym = v % 24;
      if (sym >= SYMBOLS.length || cnt < 1 || cnt > 10) throw new Error('Corrupt RLE byte');
      for (var k = 0; k < cnt; k++) tiles.push(SYMBOLS[sym]);
    }
    if (tiles.length !== w * h) throw new Error('Tile count mismatch');
    var name = '';
    if (idx < bytes.length && bytes[idx] === 0xff) {
      name = utf8Decode(bytes.slice(idx + 1));
    }
    var rows = [];
    for (var y = 0; y < h; y++) rows.push(tiles.slice(y * w, (y + 1) * w).join(''));
    return { id: 'custom', name: name, dir: dir, map: rows };
  }

  function formatRuleError(err, rulesModule) {
    var code = err && err.code;
    var detail = (err && err.detail) || '';
    if (I18N) {
      if (code === 'ERR_EMPTY') return I18N.t('edErrEmpty');
      if (code === 'ERR_ROW_LEN') return I18N.t('edErrRowLen', { d: detail });
      if (code === 'ERR_UNKNOWN_SYM') return I18N.t('edErrUnknownSym', { d: detail });
      if (code === 'ERR_NO_START_EXIT') return I18N.t('edErrNoSX');
      if (code === 'ERR_DUP_START_EXIT') return I18N.t('edErrDupSX');
    }
    void rulesModule;
    return (err && err.message) || 'Invalid map';
  }

  function validateMapDef(def, rulesOverride) {
    var rulesMod = rulesOverride || R;
    if (!def || !def.map || !def.map.length) {
      var emptyErr = new Error(I18N ? I18N.t('edErrEmpty') : 'Empty map');
      emptyErr.code = 'ERR_EMPTY';
      throw emptyErr;
    }
    var h = def.map.length, w = def.map[0].length;
    if (w < MIN_W || w > MAX_W || h < MIN_H || h > MAX_H) {
      throw new Error(MIN_W + 'x' + MIN_H + '..' + MAX_W + 'x' + MAX_H);
    }
    var sCount = 0, xCount = 0;
    for (var y = 0; y < h; y++) {
      if (def.map[y].length !== w) {
        var rErr = new Error('Row ' + (y + 1)); rErr.code = 'ERR_ROW_LEN'; rErr.detail = String(y + 1);
        throw rErr;
      }
      for (var x = 0; x < w; x++) {
        var ch = def.map[y][x];
        if (SYMBOLS.indexOf(ch) < 0) {
          var sErr = new Error(ch); sErr.code = 'ERR_UNKNOWN_SYM'; sErr.detail = ch;
          throw sErr;
        }
        if (ch === 'S') sCount++;
        if (ch === 'X') xCount++;
      }
    }
    if (sCount === 0 || xCount === 0) {
      var noErr = new Error('Missing S/X'); noErr.code = 'ERR_NO_START_EXIT';
      throw noErr;
    }
    if (sCount > 1 || xCount > 1) {
      var dupErr = new Error('Duplicate S/X'); dupErr.code = 'ERR_DUP_START_EXIT';
      throw dupErr;
    }
    var L = rulesMod.parse(def);
    return { def: def, L: L };
  }

  // ---- Interactive DOM Workshop 2.0 ------------------------------------
  var modal = null, opts = null, isOpenFlag = false;
  var rafId = 0, activeAn = null, worker = null, verifySeq = 0;
  var state = {
    name: '',
    dir: 1,
    w: 9,
    h: 7,
    grid: [],
    tool: 'a',
    painting: false,
    eraseMode: false,
    par: 0,
    parGem: 0,
    bestPath: null,
    bestGemPath: null,
    verifyState: null, // null | 'running' | 'ok' | 'bad' | 'cap' | 'err'
    verifyInfo: null,
    asciiOpen: false
  };

  var UI = { cells: [] };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function t(key, vars) { return I18N ? I18N.t(key, vars) : key; }

  function starterDef() {
    return {
      id: 'custom',
      name: t('edDefaultName'),
      dir: 1,
      map: [
        '#########',
        '#a..1...#',
        '#.#####.#',
        '#S..*...X',
        '#.#####.#',
        '#M.2..q.#',
        '#########'
      ]
    };
  }

  function pivotTemplateDef() {
    return {
      id: 'custom',
      name: t('edPresetPivot').split('：').pop().split(':').pop().trim(),
      dir: 1,
      map: [
        '#########',
        '#K....#X#',
        '#.###.#.#',
        'm.S..p.*#',
        '####.####',
        '####1####',
        '#########'
      ]
    };
  }

  function windTemplateDef() {
    return {
      id: 'custom',
      name: t('edPresetWind').split('：').pop().split(':').pop().trim(),
      dir: 2,
      map: [
        '#############',
        '##2##S####1##',
        '##.##.####.##',
        '#.q..WWW..p.#',
        '##.####.##.##',
        '##.........##',
        '#####*#X#####',
        '#############'
      ]
    };
  }

  function blankDef(w, h) {
    w = Math.max(MIN_W, Math.min(MAX_W, w || 9));
    h = Math.max(MIN_H, Math.min(MAX_H, h || 7));
    var rows = [], y, x;
    for (y = 0; y < h; y++) {
      var row = '';
      for (x = 0; x < w; x++) {
        row += (y === 0 || x === 0 || y === h - 1 || x === w - 1) ? '#' : '.';
      }
      rows.push(row);
    }
    var rMid = rows[Math.floor(h / 2)].split('');
    rMid[1] = 'S';
    rows[Math.floor(h / 2)] = rMid.join('');
    var rExit = rows[h - 1].split('');
    rExit[Math.floor(w / 2)] = 'X';
    rows[h - 1] = rExit.join('');
    return { id: 'custom', name: t('edDefaultName'), dir: 1, map: rows };
  }

  function stopVerify() {
    verifySeq++;
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    activeAn = null;
    if (worker) {
      try { worker.terminate(); } catch (e) { /* ignore */ }
      worker = null;
    }
  }

  function syncReplayBtn() {
    if (!UI.replayBtn) return;
    var ok = !!state.bestPath;
    UI.replayBtn.disabled = !ok;
    UI.replayBtn.style.opacity = ok ? '1' : '0.45';
  }

  function invalidateVerify() {
    stopVerify();
    state.par = 0; state.parGem = 0;
    state.bestPath = null; state.bestGemPath = null;
    state.verifyState = null; state.verifyInfo = null;
    syncReplayBtn();
  }

  function loadDef(def) {
    invalidateVerify();
    var h = Math.max(MIN_H, Math.min(MAX_H, def.map.length));
    var w = Math.max(MIN_W, Math.min(MAX_W, def.map[0].length));
    state.w = w; state.h = h;
    state.dir = (def.dir || 0) & 3;
    state.name = def.name || t('edDefaultName');
    state.par = def.par || 0;
    state.parGem = def.parGem || 0;
    state.grid = [];
    for (var y = 0; y < h; y++) {
      var row = [];
      for (var x = 0; x < w; x++) {
        var ch = (def.map[y] && def.map[y][x]) || '.';
        if (SYMBOLS.indexOf(ch) < 0) ch = '.';
        row.push(ch);
      }
      state.grid.push(row);
    }
    if (UI.grid) renderEditorAll();
  }

  function getDef() {
    var rows = state.grid.map(function (r) { return r.join(''); });
    var def = {
      id: 'custom',
      name: (state.name || '').trim() || t('edDefaultName'),
      dir: state.dir,
      map: rows
    };
    if (state.par) def.par = state.par;
    if (state.parGem) def.parGem = state.parGem;
    return def;
  }

  function resizeGrid(nw, nh) {
    invalidateVerify();
    nw = Math.max(MIN_W, Math.min(MAX_W, nw));
    nh = Math.max(MIN_H, Math.min(MAX_H, nh));
    var ng = [], y, x;
    for (y = 0; y < nh; y++) {
      var row = [];
      for (x = 0; x < nw; x++) {
        var isEdge = (y === 0 || x === 0 || y === nh - 1 || x === nw - 1);
        if (y < state.h && x < state.w) {
          var prev = state.grid[y][x];
          row.push(isEdge && prev === '.' ? '#' : prev);
        } else {
          row.push(isEdge ? '#' : '.');
        }
      }
      ng.push(row);
    }
    var hasS = false, hasX = false;
    for (y = 0; y < nh; y++) for (x = 0; x < nw; x++) {
      if (ng[y][x] === 'S') hasS = true;
      if (ng[y][x] === 'X') hasX = true;
    }
    if (!hasS) ng[1][1] = 'S';
    if (!hasX) ng[nh - 1][Math.floor(nw / 2)] = 'X';
    state.w = nw; state.h = nh; state.grid = ng;
    renderEditorAll();
  }

  function cellVisual(ch, dir) {
    var arrows = ['↑', '→', '↓', '←'];
    var map = {
      '#': { cls: 'wall', lbl: '' },
      '.': { cls: 'floor', lbl: '' },
      'S': { cls: 'start', lbl: 'S' + arrows[dir & 3] },
      'X': { cls: 'exit', lbl: 'X' },
      '*': { cls: 'gem', lbl: '✦' },
      'M': { cls: 'mirror', lbl: 'M' },
      'm': { cls: 'mirror-off', lbl: 'm' },
      'n': { cls: 'mirror-on', lbl: 'n' },
      'K': { cls: 'pivot', lbl: 'K↻' },
      'W': { cls: 'wind', lbl: 'W≈' },
      'a': { cls: 'red', lbl: '○' },
      'b': { cls: 'red', lbl: '△' },
      'c': { cls: 'red', lbl: '□' },
      'p': { cls: 'blue', lbl: '○' },
      'q': { cls: 'blue', lbl: '△' },
      'r': { cls: 'blue', lbl: '□' },
      '1': { cls: 'ped', lbl: '○' },
      '2': { cls: 'ped', lbl: '△' },
      '3': { cls: 'ped', lbl: '□' },
      'A': { cls: 'door', lbl: '○' },
      'B': { cls: 'door', lbl: '△' },
      'C': { cls: 'door', lbl: '□' }
    };
    return map[ch] || { cls: 'floor', lbl: ch };
  }

  function updateCellDOM(x, y) {
    var row = UI.cells[y];
    if (!row || !row[x]) return;
    var btn = row[x], ch = state.grid[y][x], vis = cellVisual(ch, state.dir);
    btn.className = 'ed-cell ed-t-' + vis.cls;
    btn.textContent = vis.lbl;
    btn.title = '(' + x + ',' + y + ') ' + (I18N ? I18N.toolName(ch) : ch);
  }

  function paintCell(x, y, sym) {
    if (x < 0 || y < 0 || x >= state.w || y >= state.h) return;
    var changed = [];
    if (sym === 'S' || sym === 'X' || sym === '*') {
      for (var yy = 0; yy < state.h; yy++) for (var xx = 0; xx < state.w; xx++) {
        if (state.grid[yy][xx] === sym && (xx !== x || yy !== y)) {
          var edge = yy === 0 || xx === 0 || yy === state.h - 1 || xx === state.w - 1;
          state.grid[yy][xx] = edge ? '#' : '.';
          changed.push([xx, yy]);
        }
      }
    }
    if (state.grid[y][x] === sym && !changed.length) return;
    state.grid[y][x] = sym;
    changed.push([x, y]);
    invalidateVerify();
    for (var i = 0; i < changed.length; i++) updateCellDOM(changed[i][0], changed[i][1]);
    syncAsciiFromGrid();
    renderVerifyStatus();
  }

  function renderGrid() {
    var g = UI.grid;
    if (!g) return;
    while (g.firstChild) g.removeChild(g.firstChild);
    UI.cells = [];
    g.style.gridTemplateColumns = 'repeat(' + state.w + ', 1fr)';
    var cellPx = Math.min(34, Math.floor(460 / Math.max(state.w, state.h)));
    g.style.width = (cellPx * state.w + (state.w - 1) * 2) + 'px';
    var fSize = Math.max(11, Math.floor(cellPx * 0.44)) + 'px';
    for (var y = 0; y < state.h; y++) {
      var rowCells = [];
      for (var x = 0; x < state.w; x++) {
        var btn = el('button', 'ed-cell');
        btn.type = 'button';
        btn.dataset.x = String(x);
        btn.dataset.y = String(y);
        btn.style.height = cellPx + 'px';
        btn.style.fontSize = fSize;
        g.appendChild(btn);
        rowCells.push(btn);
      }
      UI.cells.push(rowCells);
    }
    for (y = 0; y < state.h; y++) for (x = 0; x < state.w; x++) updateCellDOM(x, y);
  }

  function syncAsciiFromGrid() {
    if (UI.asciiArea) UI.asciiArea.value = state.grid.map(function (r) { return r.join(''); }).join('\n');
  }

  function renderVerifyStatus() {
    var box = UI.verifyBox;
    if (!box) return;
    box.className = 'ed-verify-box';
    if (!state.verifyState) {
      box.textContent = t('edTip');
      return;
    }
    var inf = state.verifyInfo || {};
    if (state.verifyState === 'running') {
      box.classList.add('is-wait');
      box.textContent = t(inf.worker ? 'edWorkerVerifying' : 'edVerifying', { n: inf.states || 0 });
    } else if (state.verifyState === 'ok') {
      box.classList.add('is-ok');
      var gemStr = inf.hasGem && inf.minGemSteps ? t('edGemShort', { g: inf.minGemSteps }) : '';
      box.textContent = t('edSolvable', { steps: inf.minSteps, gem: gemStr, states: inf.states });
    } else if (state.verifyState === 'bad') {
      box.classList.add('is-bad');
      box.textContent = t('edUnsolvable', { states: inf.states || 0 });
    } else if (state.verifyState === 'cap') {
      box.classList.add('is-warn');
      var extra = inf.minSteps !== null ? t('edCapWin', { steps: inf.minSteps }) : '';
      box.textContent = t('edCapHit') + extra;
    } else if (state.verifyState === 'err') {
      box.classList.add('is-bad');
      box.textContent = inf.msg || '';
    }
  }

  function renderPalette() {
    if (!UI.palette) return;
    while (UI.palette.firstChild) UI.palette.removeChild(UI.palette.firstChild);
    var cats = [
      { key: 'edCatStruct', tools: ['#', '.', 'S', 'X', '*'] },
      { key: 'edCatMirror', tools: ['M', 'm', 'n', 'K', 'W'] },
      { key: 'edCatRed', tools: ['a', 'b', 'c'] },
      { key: 'edCatBlue', tools: ['p', 'q', 'r'] },
      { key: 'edCatPedDoor', tools: ['1', '2', '3', 'A', 'B', 'C'] }
    ];
    cats.forEach(function (cat) {
      var group = el('div', 'ed-cat');
      group.appendChild(el('div', 'ed-cat-title', t(cat.key)));
      var wrap = el('div', 'ed-cat-tools');
      cat.tools.forEach(function (sym) {
        var vis = cellVisual(sym, state.dir);
        var b = el('button', 'ed-tool' + (state.tool === sym ? ' active' : ''));
        b.type = 'button';
        var sw = el('span', 'ed-swatch ed-t-' + vis.cls, vis.lbl);
        var lb = el('span', 'ed-tname', I18N ? I18N.toolName(sym) : sym);
        b.appendChild(sw); b.appendChild(lb);
        b.addEventListener('click', function () {
          state.tool = sym;
          renderPalette();
        });
        wrap.appendChild(b);
      });
      group.appendChild(wrap);
      UI.palette.appendChild(group);
    });
  }

  function renderPresets() {
    if (!UI.presetSel) return;
    while (UI.presetSel.firstChild) UI.presetSel.removeChild(UI.presetSel.firstChild);
    var base = [
      { v: 'starter', label: t('edPresetStarter') },
      { v: 'pivot', label: t('edPresetPivot') },
      { v: 'wind', label: t('edPresetWind') },
      { v: 'blank', label: t('edPresetBlank') }
    ];
    base.forEach(function (o) {
      var opt = el('option', '', o.label);
      opt.value = o.v;
      UI.presetSel.appendChild(opt);
    });
    if (LEVELS && LEVELS.length) {
      var exIdx = 0;
      LEVELS.forEach(function (d, idx) {
        var nm = I18N ? I18N.floorName(d) : d.name;
        var tag = d.advanced ? (exIdx++, t('exNum', { n: exIdx })) : t('floorNum', { n: idx + 1 });
        var opt = el('option', '', t('edPresetOfficial', { name: tag + ' ' + nm }));
        opt.value = 'lv:' + idx;
        UI.presetSel.appendChild(opt);
      });
    }
  }

  function refreshLang() {
    if (!modal) return;
    if (I18N) {
      var isDef = !state.name || I18N.LANGS.some(function (lg) { return I18N.STR[lg].edDefaultName === state.name; });
      if (isDef) {
        state.name = t('edDefaultName');
        if (UI.nameInput) UI.nameInput.value = state.name;
      }
    }
    UI.title.textContent = t('edTitle');
    UI.subtitle.textContent = t('edSubtitle');
    UI.closeBtn.textContent = t('edClose');
    UI.langBtn.textContent = t('langPill');
    UI.nameLbl.textContent = t('edName');
    UI.wLbl.textContent = t('edWidth');
    UI.hLbl.textContent = t('edHeight');
    UI.dirLbl.textContent = t('edDir');
    UI.presetLbl.textContent = t('edPreset');
    var dirs = I18N ? I18N.dirNames() : ['N', 'E', 'S', 'W'];
    Array.prototype.forEach.call(UI.dirSel.options, function (op, i) { op.textContent = dirs[i]; });
    UI.paletteTitle.textContent = t('edTitle');
    UI.verifyBtn.textContent = t('edVerify');
    UI.playBtn.textContent = t('edPlay');
    UI.replayBtn.textContent = t('edWatchOptimal');
    UI.asciiToggle.textContent = t('edAsciiToggle');
    UI.asciiApply.textContent = t('edAsciiApply');
    UI.codeTitle.textContent = t('edCodeTitle');
    UI.codeGen.textContent = t('edCodeGen');
    UI.codeImp.textContent = t('edCodeImp');
    UI.copyLinkBtn.textContent = t('edCopyLink');
    UI.codeInput.placeholder = t('edCodePh');
    renderPresets();
    renderPalette();
    for (var y = 0; y < state.h; y++) for (var x = 0; x < state.w; x++) updateCellDOM(x, y);
    renderVerifyStatus();
    syncReplayBtn();
  }

  function renderEditorAll() {
    UI.nameInput.value = state.name;
    UI.wInput.value = state.w;
    UI.hInput.value = state.h;
    UI.dirSel.value = String(state.dir);
    renderPalette();
    renderGrid();
    syncAsciiFromGrid();
    renderVerifyStatus();
    syncReplayBtn();
  }

  function parseAndValidate() {
    try {
      return validateMapDef(getDef(), R);
    } catch (err) {
      throw new Error(formatRuleError(err, R));
    }
  }

  function applyVerifyResult(res) {
    state.verifyInfo = {
      states: res.states,
      minSteps: res.minSteps,
      minGemSteps: res.minGemSteps,
      hasGem: res.hasGem
    };
    if (res.failed) {
      state.verifyState = 'cap';
      if (res.minSteps !== null) {
        state.par = res.minSteps;
        state.parGem = res.minGemSteps || res.minSteps;
        state.bestPath = res.bestPath || null;
        state.bestGemPath = res.bestGemPath || null;
      }
    } else if (res.solvable) {
      state.verifyState = 'ok';
      state.par = res.minSteps;
      state.parGem = res.minGemSteps || res.minSteps;
      state.bestPath = res.bestPath || null;
      state.bestGemPath = res.bestGemPath || null;
    } else {
      state.verifyState = 'bad';
      state.bestPath = null;
      state.bestGemPath = null;
    }
    syncReplayBtn();
    renderVerifyStatus();
  }

  function runVerifyFallback(parsed, seq) {
    var L = parsed.L;
    activeAn = new R.Analyzer(L, 200000, { recordPath: true });
    state.verifyState = 'running';
    state.verifyInfo = { states: activeAn.states, worker: false };
    renderVerifyStatus();

    function pump() {
      if (!activeAn || verifySeq !== seq) return;
      var done = activeAn.step(12);
      if (!done) {
        state.verifyInfo = { states: activeAn.states, worker: false };
        renderVerifyStatus();
        rafId = requestAnimationFrame(pump);
        return;
      }
      var res = {
        failed: activeAn.failed,
        solvable: activeAn.isSolvable(),
        states: activeAn.states,
        minSteps: activeAn.minSteps,
        minGemSteps: activeAn.minGemSteps,
        hasGem: !!L.gem,
        bestPath: activeAn.bestPath,
        bestGemPath: activeAn.bestGemPath
      };
      activeAn = null; rafId = 0;
      applyVerifyResult(res);
    }
    rafId = requestAnimationFrame(pump);
  }

  function runVerify() {
    stopVerify();
    var parsed;
    try { parsed = parseAndValidate(); }
    catch (e) {
      state.verifyState = 'err';
      state.verifyInfo = { msg: e.message };
      renderVerifyStatus();
      return;
    }
    var seq = verifySeq;
    if (typeof Worker !== 'undefined') {
      try {
        worker = new Worker('js/verify-worker.js');
        state.verifyState = 'running';
        state.verifyInfo = { states: 1, worker: true };
        renderVerifyStatus();

        worker.onmessage = function (ev) {
          if (verifySeq !== seq) return;
          var m = ev.data || {};
          if (m.type === 'progress') {
            state.verifyInfo = { states: m.states, worker: true };
            renderVerifyStatus();
          } else if (m.type === 'done') {
            stopVerify();
            applyVerifyResult(m);
          } else if (m.type === 'error') {
            stopVerify();
            state.verifyState = 'err';
            state.verifyInfo = { msg: formatRuleError(m, R) };
            renderVerifyStatus();
          }
        };
        worker.onerror = function () {
          if (verifySeq !== seq) return;
          stopVerify();
          runVerifyFallback(parsed, seq);
        };
        worker.postMessage({ id: seq, def: parsed.def, cap: 200000, recordPath: true });
        return;
      } catch (err) {
        stopVerify();
      }
    }
    runVerifyFallback(parsed, seq);
  }

  function saveDraft(def) {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ def: def, code: encodeCode(def) }));
    } catch (e) { /* ignore storage failure */ }
  }

  function loadDraft() {
    try {
      var o = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
      if (o && o.def && o.def.map && o.def.map.length) return o.def;
    } catch (e) { /* ignore */ }
    return null;
  }

  function paintFromPoint(clientX, clientY) {
    var hitEl = document.elementFromPoint(clientX, clientY);
    if (!hitEl || !hitEl.dataset || hitEl.dataset.x === undefined) return;
    var cx = parseInt(hitEl.dataset.x, 10), cy = parseInt(hitEl.dataset.y, 10);
    if (isNaN(cx) || isNaN(cy)) return;
    var isEdge = cy === 0 || cx === 0 || cy === state.h - 1 || cx === state.w - 1;
    paintCell(cx, cy, state.eraseMode ? (isEdge ? '#' : '.') : state.tool);
  }

  function buildDOM() {
    while (modal.firstChild) modal.removeChild(modal.firstChild);
    var shell = el('div', 'ed-shell');

    // Header
    var head = el('div', 'ed-head');
    var hLeft = el('div', 'ed-head-l');
    UI.title = el('h2', 'ed-title');
    UI.subtitle = el('div', 'ed-sub');
    hLeft.appendChild(UI.title); hLeft.appendChild(UI.subtitle);
    var hRight = el('div', 'ed-head-r');
    UI.langBtn = el('button', 'ed-btn ed-btn-ghost'); UI.langBtn.type = 'button';
    UI.langBtn.addEventListener('click', function () {
      if (opts && opts.onCycleLang) opts.onCycleLang();
      else if (I18N) { I18N.cycleLang(); refreshLang(); }
    });
    UI.closeBtn = el('button', 'ed-btn ed-btn-ghost'); UI.closeBtn.type = 'button';
    UI.closeBtn.addEventListener('click', close);
    hRight.appendChild(UI.langBtn); hRight.appendChild(UI.closeBtn);
    head.appendChild(hLeft); head.appendChild(hRight);
    shell.appendChild(head);

    // Body
    var body = el('div', 'ed-body');
    var left = el('div', 'ed-left');
    var right = el('div', 'ed-right');

    // Meta bar
    var meta = el('div', 'ed-meta');
    var fName = el('label', 'ed-field ed-field-grow');
    UI.nameLbl = el('span', 'ed-lbl');
    UI.nameInput = el('input', 'ed-input'); UI.nameInput.type = 'text'; UI.nameInput.maxLength = 24;
    UI.nameInput.addEventListener('input', function () { state.name = UI.nameInput.value; });
    fName.appendChild(UI.nameLbl); fName.appendChild(UI.nameInput);

    var fW = el('label', 'ed-field ed-field-sm');
    UI.wLbl = el('span', 'ed-lbl');
    UI.wInput = el('input', 'ed-input'); UI.wInput.type = 'number'; UI.wInput.min = MIN_W; UI.wInput.max = MAX_W;
    UI.wInput.addEventListener('change', function () { resizeGrid(parseInt(UI.wInput.value, 10) || state.w, state.h); });
    fW.appendChild(UI.wLbl); fW.appendChild(UI.wInput);

    var fH = el('label', 'ed-field ed-field-sm');
    UI.hLbl = el('span', 'ed-lbl');
    UI.hInput = el('input', 'ed-input'); UI.hInput.type = 'number'; UI.hInput.min = MIN_H; UI.hInput.max = MAX_H;
    UI.hInput.addEventListener('change', function () { resizeGrid(state.w, parseInt(UI.hInput.value, 10) || state.h); });
    fH.appendChild(UI.hLbl); fH.appendChild(UI.hInput);

    var fD = el('label', 'ed-field ed-field-sm');
    UI.dirLbl = el('span', 'ed-lbl');
    UI.dirSel = el('select', 'ed-input');
    for (var d = 0; d < 4; d++) {
      var dop = el('option', '', String(d)); dop.value = String(d);
      UI.dirSel.appendChild(dop);
    }
    UI.dirSel.addEventListener('change', function () {
      state.dir = parseInt(UI.dirSel.value, 10) || 0;
      invalidateVerify();
      for (var y = 0; y < state.h; y++) for (var x = 0; x < state.w; x++) {
        if (state.grid[y][x] === 'S') updateCellDOM(x, y);
      }
      renderVerifyStatus();
    });
    fD.appendChild(UI.dirLbl); fD.appendChild(UI.dirSel);

    var fP = el('label', 'ed-field ed-field-med');
    UI.presetLbl = el('span', 'ed-lbl');
    UI.presetSel = el('select', 'ed-input');
    UI.presetSel.addEventListener('change', function () {
      var v = UI.presetSel.value;
      if (v === 'starter') loadDef(starterDef());
      else if (v === 'pivot') loadDef(pivotTemplateDef());
      else if (v === 'wind') loadDef(windTemplateDef());
      else if (v === 'blank') loadDef(blankDef(state.w, state.h));
      else if (v.indexOf('lv:') === 0 && LEVELS) {
        var lv = LEVELS[parseInt(v.slice(3), 10)];
        if (lv) loadDef({ id: 'custom', name: I18N ? I18N.floorName(lv) : lv.name, dir: lv.dir, map: lv.map.slice(), par: lv.par, parGem: lv.parGem });
      }
    });
    fP.appendChild(UI.presetLbl); fP.appendChild(UI.presetSel);

    meta.appendChild(fName); meta.appendChild(fW); meta.appendChild(fH); meta.appendChild(fD); meta.appendChild(fP);
    left.appendChild(meta);

    // Visual Grid with delegated Pointer Events
    var gridWrap = el('div', 'ed-grid-wrap');
    UI.grid = el('div', 'ed-grid');
    UI.grid.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      state.painting = true;
      state.eraseMode = e.button === 2;
      paintFromPoint(e.clientX, e.clientY);
    });
    UI.grid.addEventListener('pointermove', function (e) {
      if (!state.painting) return;
      paintFromPoint(e.clientX, e.clientY);
    });
    UI.grid.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    gridWrap.appendChild(UI.grid);
    left.appendChild(gridWrap);

    // Collapsible ASCII drawer
    var asciiHead = el('div', 'ed-ascii-bar');
    UI.asciiToggle = el('button', 'ed-btn ed-btn-ghost ed-btn-sm'); UI.asciiToggle.type = 'button';
    UI.asciiApply = el('button', 'ed-btn ed-btn-ghost ed-btn-sm'); UI.asciiApply.type = 'button';
    UI.asciiWrap = el('div', 'ed-ascii-wrap'); UI.asciiWrap.hidden = true;
    UI.asciiArea = el('textarea', 'ed-ascii'); UI.asciiArea.spellcheck = false;
    UI.asciiToggle.addEventListener('click', function () {
      state.asciiOpen = !state.asciiOpen;
      UI.asciiWrap.hidden = !state.asciiOpen;
      UI.asciiApply.hidden = !state.asciiOpen;
    });
    UI.asciiApply.hidden = true;
    UI.asciiApply.addEventListener('click', function () {
      try {
        var lines = UI.asciiArea.value.replace(/\r/g, '').split('\n').filter(function (l) { return l.length > 0; });
        var cand = { id: 'custom', name: state.name, dir: state.dir, map: lines };
        validateMapDef(cand, R);
        loadDef(cand);
      } catch (err) {
        state.verifyState = 'err';
        state.verifyInfo = { msg: t('edErrParse', { msg: formatRuleError(err, R) }) };
        renderVerifyStatus();
      }
    });
    asciiHead.appendChild(UI.asciiToggle); asciiHead.appendChild(UI.asciiApply);
    UI.asciiWrap.appendChild(UI.asciiArea);
    left.appendChild(asciiHead); left.appendChild(UI.asciiWrap);

    // Right column: Palette, Verify/Play/Demo, Share code & Challenge link
    UI.paletteTitle = el('div', 'ed-sec-title'); UI.paletteTitle.style.display = 'none';
    UI.palette = el('div', 'ed-palette');
    right.appendChild(UI.paletteTitle); right.appendChild(UI.palette);

    var actRow = el('div', 'ed-actions');
    UI.verifyBtn = el('button', 'ed-btn ed-btn-accent'); UI.verifyBtn.type = 'button';
    UI.verifyBtn.addEventListener('click', runVerify);
    UI.replayBtn = el('button', 'ed-btn ed-btn-ghost'); UI.replayBtn.type = 'button';
    UI.replayBtn.addEventListener('click', function () {
      if (!state.bestPath) return;
      var parsed;
      try { parsed = parseAndValidate(); } catch (e) { return; }
      saveDraft(parsed.def);
      var path = state.bestPath;
      close();
      if (opts && opts.onReplay) opts.onReplay(parsed.def, path);
    });
    UI.playBtn = el('button', 'ed-btn ed-btn-gold'); UI.playBtn.type = 'button';
    UI.playBtn.addEventListener('click', function () {
      var parsed;
      try { parsed = parseAndValidate(); }
      catch (e) {
        state.verifyState = 'err'; state.verifyInfo = { msg: e.message };
        renderVerifyStatus(); return;
      }
      saveDraft(parsed.def);
      close();
      if (opts && opts.onPlay) opts.onPlay(parsed.def);
    });
    actRow.appendChild(UI.verifyBtn); actRow.appendChild(UI.replayBtn); actRow.appendChild(UI.playBtn);
    right.appendChild(actRow);

    UI.verifyBox = el('div', 'ed-verify-box');
    right.appendChild(UI.verifyBox);

    var codeBox = el('div', 'ed-code-box');
    UI.codeTitle = el('div', 'ed-cat-title');
    UI.codeInput = el('input', 'ed-input ed-code-input'); UI.codeInput.type = 'text';
    var codeBtns = el('div', 'ed-code-btns');
    UI.codeGen = el('button', 'ed-btn ed-btn-ghost ed-btn-sm'); UI.codeGen.type = 'button';
    UI.codeImp = el('button', 'ed-btn ed-btn-ghost ed-btn-sm'); UI.codeImp.type = 'button';
    UI.copyLinkBtn = el('button', 'ed-btn ed-btn-ghost ed-btn-sm'); UI.copyLinkBtn.type = 'button';
    UI.codeMsg = el('div', 'ed-code-msg');

    UI.codeGen.addEventListener('click', function () {
      try {
        var parsed = parseAndValidate();
        var code = encodeCode(parsed.def);
        UI.codeInput.value = code;
        saveDraft(parsed.def);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).then(function () {
            UI.codeMsg.textContent = t('edCodeCopied');
          }, function () {
            UI.codeMsg.textContent = t('edCodeReady');
          });
        } else {
          UI.codeMsg.textContent = t('edCodeReady');
        }
      } catch (e) {
        UI.codeMsg.textContent = t('edErrParse', { msg: e.message });
      }
    });

    UI.codeImp.addEventListener('click', function () {
      try {
        var def = decodeCode(UI.codeInput.value);
        validateMapDef(def, R);
        loadDef(def);
        UI.codeMsg.textContent = t('edCodeImported');
      } catch (e) {
        UI.codeMsg.textContent = t('edErrCode');
      }
    });

    UI.copyLinkBtn.addEventListener('click', function () {
      try {
        var parsed = parseAndValidate();
        var code = encodeCode(parsed.def);
        UI.codeInput.value = code;
        saveDraft(parsed.def);
        var url = window.location.origin + window.location.pathname + '#code=' + encodeURIComponent(code) + (parsed.def.par ? '&par=' + parsed.def.par : '');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () {
            UI.codeMsg.textContent = t('edLinkCopied');
          }, function () {
            UI.codeInput.value = url;
            UI.codeMsg.textContent = t('edLinkCopied');
          });
        } else {
          UI.codeInput.value = url;
          UI.codeMsg.textContent = t('edLinkCopied');
        }
      } catch (e) {
        UI.codeMsg.textContent = t('edErrParse', { msg: e.message });
      }
    });

    codeBtns.appendChild(UI.codeGen); codeBtns.appendChild(UI.codeImp); codeBtns.appendChild(UI.copyLinkBtn);
    codeBox.appendChild(UI.codeTitle); codeBox.appendChild(UI.codeInput); codeBox.appendChild(codeBtns); codeBox.appendChild(UI.codeMsg);
    right.appendChild(codeBox);

    body.appendChild(left); body.appendChild(right);
    shell.appendChild(body);
    modal.appendChild(shell);

    window.addEventListener('pointerup', function () { state.painting = false; });
    window.addEventListener('pointercancel', function () { state.painting = false; });
    window.addEventListener('blur', function () { state.painting = false; });
  }

  function init(options) {
    opts = options || {};
    modal = opts.modal;
    if (!modal || typeof document === 'undefined') return;
    buildDOM();
    var saved = loadDraft();
    loadDef(saved || starterDef());
    refreshLang();
  }

  function open(initialDef) {
    if (!modal) return;
    if (initialDef) loadDef(initialDef);
    isOpenFlag = true;
    modal.hidden = false;
    refreshLang();
  }

  function close() {
    if (!modal) return;
    stopVerify();
    isOpenFlag = false;
    modal.hidden = true;
    if (opts && opts.onClose) opts.onClose();
  }

  function isOpen() { return isOpenFlag; }

  return {
    SYMBOLS: SYMBOLS,
    encodeCode: encodeCode,
    decodeCode: decodeCode,
    validateMapDef: validateMapDef,
    init: init,
    open: open,
    close: close,
    isOpen: isOpen,
    refreshLang: refreshLang,
    getDef: getDef,
    loadDef: loadDef
  };
});
