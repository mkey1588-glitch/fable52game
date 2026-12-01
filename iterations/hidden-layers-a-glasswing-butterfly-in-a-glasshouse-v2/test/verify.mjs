import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

import { I18N, CAPTION_MAP_ZH, translateCaption, t } from '../v2/i18n.js';
import {
  STORAGE_KEYS,
  LAYER_IDS,
  QUALITY_PRESETS,
  clamp,
  safeLoadJson,
  safeSaveJson,
  sanitizeSettings,
  createProgressState,
  markLayerVisited,
  countVisitedLayers,
  parseWingCells,
  countLitCells,
  layerCellCount,
  computeEffectiveDpr,
  applyQualityToPost,
  computeGlideProgress,
  formatSpecimenMetadata
} from '../v2/state.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function collectKeys(obj, prefix = '') {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...collectKeys(v, full));
    } else {
      keys.push(full);
    }
  }
  return keys.sort();
}

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log(`✓ ${name}`);
}

// 1. JS Syntax Validation (--check on all assets/*.js and v2/*.js + vm.Script on inline scripts)
check('All JS modules pass node --check syntax validation', () => {
  const dirs = ['assets', 'v2'];
  for (const dir of dirs) {
    const absDir = path.join(ROOT, dir);
    for (const entry of fs.readdirSync(absDir)) {
      if (!entry.endsWith('.js')) continue;
      execFileSync(process.execPath, ['--check', path.join(absDir, entry)], { stdio: 'pipe' });
    }
  }
});

check('Inline scripts in index.html (if any) parse cleanly via vm.Script', () => {
  const html = readText('index.html');
  const scriptRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = scriptRegex.exec(html)) !== null) {
    const attrs = match[1];
    const body = match[2].trim();
    if (!/\bsrc\s*=/i.test(attrs) && body.length > 0) {
      new vm.Script(body, { filename: 'index.html:inline-script' });
    }
  }
});

// 2. Offline / Zero External URL Audit
check('index.html and site.webmanifest contain zero http(s):// external URLs', () => {
  const html = readText('index.html');
  const manifestRaw = readText('site.webmanifest');
  assert.equal(/https?:\/\//i.test(html), false, 'index.html must not contain http(s):// URLs');
  assert.equal(/https?:\/\//i.test(manifestRaw), false, 'site.webmanifest must not contain http(s):// URLs');
});

check('All JS and CSS files contain zero non-W3C external http(s):// URLs', () => {
  for (const dir of ['assets', 'v2']) {
    const absDir = path.join(ROOT, dir);
    for (const entry of fs.readdirSync(absDir)) {
      if (!entry.endsWith('.js') && !entry.endsWith('.css')) continue;
      const content = fs.readFileSync(path.join(absDir, entry), 'utf8');
      const matches = content.match(/https?:\/\/[^\s"'`)>]+/g) || [];
      const nonW3c = matches.filter((u) => !u.startsWith('http://www.w3.org/'));
      assert.deepEqual(nonW3c, [], `Unexpected external URLs in ${dir}/${entry}: ${nonW3c.join(', ')}`);
    }
  }
});

// 3. Relative Asset Integrity & PNG Header Verification
check('All relative local references in index.html, site.webmanifest, and CSS exist on disk', () => {
  const html = readText('index.html');
  const refs = [];
  for (const m of html.matchAll(/(?:src|href)=["']([^"']+)["']/gi)) {
    refs.push(m[1]);
  }
  // Also check local image meta tags
  for (const m of html.matchAll(/<meta[^>]+(?:og:image|twitter:image)[^>]+content=["']([^"']+)["']/gi)) {
    refs.push(m[1]);
  }
  for (const ref of refs) {
    assert.ok(ref.startsWith('./'), `index.html path should be relative ./ : ${ref}`);
    assert.ok(fs.existsSync(path.join(ROOT, ref)), `Missing referenced file: ${ref}`);
  }

  const manifest = JSON.parse(readText('site.webmanifest'));
  assert.equal(manifest.start_url, './', 'site.webmanifest start_url must be ./');
  for (const icon of manifest.icons || []) {
    assert.ok(icon.src.startsWith('./'), `manifest icon must use ./ : ${icon.src}`);
    assert.ok(fs.existsSync(path.join(ROOT, icon.src)), `Missing manifest icon: ${icon.src}`);
  }

  const css = fs.readFileSync(path.join(ROOT, 'assets/index-2IyLJIsH.css'), 'utf8');
  for (const m of css.matchAll(/url\(([^)]+)\)/g)) {
    const u = m[1].replace(/['"]/g, '');
    assert.ok(!u.startsWith('/'), `CSS url must be relative: ${u}`);
    const resolved = path.join(ROOT, 'assets', u);
    assert.ok(fs.existsSync(resolved), `Missing CSS font asset: ${resolved}`);
  }
});

check('icon-512.png is a valid 512x512 PNG file', () => {
  const buf = fs.readFileSync(path.join(ROOT, 'icon-512.png'));
  const sig = [137, 80, 78, 71, 13, 10, 26, 10];
  for (let i = 0; i < sig.length; i++) {
    assert.equal(buf[i], sig[i], 'Invalid PNG signature');
  }
  assert.equal(buf.toString('ascii', 12, 16), 'IHDR');
  assert.equal(buf.readUInt32BE(16), 512);
  assert.equal(buf.readUInt32BE(20), 512);
});

// 4. EN / 中文 i18n Dictionary Alignment & Poetic Caption Coverage
check('EN and ZH i18n dictionaries are 100% key-aligned', () => {
  const enKeys = collectKeys(I18N.en);
  const zhKeys = collectKeys(I18N.zh);
  assert.deepEqual(zhKeys, enKeys);

  for (const id of LAYER_IDS) {
    assert.equal(I18N.en.layers[id].cells.length, 3);
    assert.equal(I18N.zh.layers[id].cells.length, 3);
  }
  assert.equal(t('zh', 'v2VisitedCount', { n: 4 }), '已踏足 4 / 6 层');
  assert.equal(t('en', 'v2VisitedCount', { n: 4 }), '4 / 6 Tiers Visited');
});

check('All poetic captions from all 6 world bundles have non-empty Chinese translations', () => {
  const worldFiles = fs
    .readdirSync(path.join(ROOT, 'assets'))
    .filter((f) => /^(conservatory|latent|corpus|descent|loom|mirror)-.+\.js$/.test(f));
  assert.equal(worldFiles.length, 6, 'Expected 6 world bundles');

  const extracted = new Set();
  for (const wf of worldFiles) {
    const src = fs.readFileSync(path.join(ROOT, 'assets', wf), 'utf8');
    for (const m of src.matchAll(/(?:text|says):`([^`]+)`/g)) {
      extracted.add(m[1].trim());
    }
  }
  assert.ok(extracted.size >= 24, `Expected >=24 poetic captions, got ${extracted.size}`);
  for (const enLine of extracted) {
    assert.ok(CAPTION_MAP_ZH[enLine], `Missing ZH translation for caption: "${enLine}"`);
    const zhLine = translateCaption(enLine, 'zh');
    assert.notEqual(zhLine, enLine);
    assert.ok(/[\u4e00-\u9fff]/.test(zhLine), `Expected Chinese characters in "${zhLine}"`);
  }
  assert.equal(translateCaption(null, 'zh'), null);
});

// 5. V2 State, Quality Scaler, Storage Resilience, Glide Bar & PNG Metadata
check('Quality Scaler adjusts DPR and DOF/Bloom post-processing accurately', () => {
  assert.ok(QUALITY_PRESETS.low && QUALITY_PRESETS.medium && QUALITY_PRESETS.high);
  assert.ok(computeEffectiveDpr(2, 'low') < computeEffectiveDpr(2, 'medium'));
  assert.ok(computeEffectiveDpr(2, 'medium') < computeEffectiveDpr(2, 'high'));
  assert.equal(computeEffectiveDpr(NaN, 'low'), 0.62);

  const samplePost = {
    dof: { focus: 4, aperture: 1, maxBlur: 10 },
    bloom: { strength: 0.5, radius: 0.84, threshold: 0.9, knee: 0.6 }
  };
  const lowPost = applyQualityToPost(samplePost, 'low');
  assert.equal(lowPost.dof, null, 'Low quality should disable heavy DOF blur');
  assert.ok(lowPost.bloom.strength < samplePost.bloom.strength);

  const medPost = applyQualityToPost(samplePost, 'medium');
  assert.ok(medPost.dof && medPost.dof.maxBlur < samplePost.dof.maxBlur);

  const highPost = applyQualityToPost(samplePost, 'high');
  assert.equal(highPost.dof.maxBlur, 10);
});

check('localStorage uses hiddenlayers.v2.* and resists malformed JSON & non-finite numbers', () => {
  assert.ok(STORAGE_KEYS.settings.startsWith('hiddenlayers.v2.'));
  assert.ok(STORAGE_KEYS.progress.startsWith('hiddenlayers.v2.'));

  const map = new Map([['hiddenlayers.v2.settings', '{bad-json']]);
  const mockStorage = {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, v)
  };
  const brokenStorage = {
    getItem: () => {
      throw new Error('denied');
    },
    setItem: () => {
      throw new Error('quota');
    }
  };

  assert.deepEqual(safeLoadJson(mockStorage, STORAGE_KEYS.settings, { ok: true }), { ok: true });
  assert.deepEqual(safeLoadJson(brokenStorage, STORAGE_KEYS.settings, { ok: true }), { ok: true });
  assert.equal(safeSaveJson(brokenStorage, STORAGE_KEYS.settings, { a: 1 }), false);
  assert.equal(safeSaveJson(mockStorage, STORAGE_KEYS.settings, { lang: 'zh', quality: 'low' }), true);

  const cleanSettings = sanitizeSettings({ lang: 'jp', quality: 'ultra', exportMode: 'other' }, 'medium');
  assert.deepEqual(cleanSettings, { lang: 'en', quality: 'medium', exportMode: 'card' });

  let prog = createProgressState({ visited: [true, false], maxProgress: [NaN, Infinity, -5], activeLayer: 99 });
  assert.equal(prog.activeLayer, 0);
  assert.equal(prog.maxProgress[0], 0);
  assert.equal(prog.maxProgress[1], 0);
  assert.equal(prog.maxProgress[2], 0);

  prog = markLayerVisited(prog, 2, 0.42);
  assert.equal(prog.visited[2], true);
  assert.equal(prog.maxProgress[2], 0.42);
  assert.equal(countVisitedLayers(prog), 2);
});

check('Wing cells, touch vertical glide math, and specimen PNG metadata behave accurately', () => {
  const cells = '1100001000000000001';
  assert.equal(parseWingCells(cells).length, 19);
  assert.equal(countLitCells(cells), 4);
  assert.equal(layerCellCount(cells, 0), 2);
  assert.equal(layerCellCount(cells, 2), 1);

  assert.equal(clamp(1.5, 0, 1), 1);
  assert.equal(clamp(NaN, 0, 1), 0);
  // Dragging upward (negative deltaY) advances progress toward 1.0
  assert.equal(computeGlideProgress(0.25, -100, 200), 0.75);
  assert.equal(computeGlideProgress(0.25, 100, 200), 0);
  assert.equal(computeGlideProgress(0.8, -100, 200), 1);

  const meta = formatSpecimenMetadata({
    layerIndex: 4,
    progress: 0.625,
    cellsString: cells,
    lang: 'zh',
    qualityTier: 'low',
    fps: 59.8
  });
  assert.equal(meta.number, '05');
  assert.equal(meta.layerId, 'loom');
  assert.equal(meta.progressPct, 63);
  assert.equal(meta.litCells, 4);
  assert.equal(meta.filename, 'hidden-layers-05-loom-specimen.png');
});

// 6. Companion Module Structural Assertions
check('v2/companion.js wires visibilitychange, quality scaler, glide bar, drawer, and PNG export', () => {
  const comp = readText('v2/companion.js');
  for (const token of [
    'visibilitychange',
    'applyQualityToPost',
    'computeGlideProgress',
    'exportSpecimenPng',
    'toBlob',
    'toDataURL',
    'pointerdown',
    'pointermove',
    'HiddenLayersCompanion'
  ]) {
    assert.ok(comp.includes(token), `v2/companion.js missing required capability: ${token}`);
  }
});

console.log(`\nAll ${passed} V2 verification checks passed.`);
