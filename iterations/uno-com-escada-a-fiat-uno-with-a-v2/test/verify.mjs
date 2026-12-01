import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function run() {
  const htmlPath = path.join(ROOT, 'index.html');
  const corePath = path.join(ROOT, 'v2', 'core.js');

  assert.ok(fs.existsSync(htmlPath), 'index.html must exist');
  assert.ok(fs.existsSync(corePath), 'v2/core.js must exist');

  // 1. Node syntax check on v2/core.js
  execFileSync(process.execPath, ['--check', corePath], { stdio: 'pipe' });

  const html = fs.readFileSync(htmlPath, 'utf8');

  // 2. Extract and syntax-verify every inline <script> block using vm.Script
  const scriptRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let match;
  let inlineCount = 0;
  const externalRefs = [];

  while ((match = scriptRegex.exec(html)) !== null) {
    const attrs = match[1] || '';
    const body = match[2] || '';
    const srcMatch = /\bsrc\s*=\s*["']([^"']+)["']/i.exec(attrs);
    if (srcMatch) {
      const src = srcMatch[1];
      if (/^https?:\/\//i.test(src) || src.startsWith('//')) {
        externalRefs.push(src);
      } else {
        const resolved = path.resolve(ROOT, src);
        assert.ok(fs.existsSync(resolved), `Local script asset missing: ${src}`);
      }
      continue;
    }
    if (body.trim()) {
      inlineCount += 1;
      new vm.Script(body, { filename: `index.html#inline-${inlineCount}.js` });
    }
  }
  assert.ok(inlineCount >= 1, 'Expected at least 1 inline <script> block in index.html');
  assert.equal(externalRefs.length, 0, `External script refs forbidden: ${externalRefs.join(', ')}`);

  // 3. Assert zero external http(s):// URLs or <link href> external CDNs in index.html & v2/core.js
  const coreSrc = fs.readFileSync(corePath, 'utf8');
  const urlMatchesHtml = html.match(/https?:\/\/[^\s"'<>)]+/gi) || [];
  const urlMatchesCore = coreSrc.match(/https?:\/\/[^\s"'<>)]+/gi) || [];
  assert.equal(urlMatchesHtml.length, 0, `Found external URLs in index.html: ${urlMatchesHtml.join(', ')}`);
  assert.equal(urlMatchesCore.length, 0, `Found external URLs in v2/core.js: ${urlMatchesCore.join(', ')}`);

  // Check relative <link href="..."> if any exist
  const linkRegex = /<link\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>/gi;
  while ((match = linkRegex.exec(html)) !== null) {
    const href = match[1];
    assert.ok(!/^https?:\/\//i.test(href) && !href.startsWith('//'), `External link forbidden: ${href}`);
    const resolved = path.resolve(ROOT, href);
    assert.ok(fs.existsSync(resolved), `Local link asset missing: ${href}`);
  }

  // 4. Execute v2/core.js in a zero-DOM VM context and test i18n parity, persistence, physics, fallback & perf
  const sandbox = {
    globalThis: {},
    module: { exports: {} },
    Number, Math, Object, Array, String, JSON,
  };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(coreSrc, sandbox, { filename: 'v2/core.js' });
  const V2 = sandbox.UNO_V2;
  assert.ok(V2 && typeof V2 === 'object', 'v2/core.js must populate globalThis.UNO_V2');
  assert.equal(sandbox.module.exports, V2, 'v2/core.js must also export via module.exports when present');

  assert.equal(V2.STORAGE_KEY_LAPS, 'unoescada.v2.laps');
  assert.equal(V2.STORAGE_KEY_PREFS, 'unoescada.v2.prefs');

  // 4a. ZH / EN / PT i18n 100% key parity
  const ptKeys = Object.keys(V2.I18N.pt).sort();
  const zhKeys = Object.keys(V2.I18N.zh).sort();
  const enKeys = Object.keys(V2.I18N.en).sort();
  assert.deepEqual(zhKeys, ptKeys, 'ZH i18n keys must match PT keys 100%');
  assert.deepEqual(enKeys, ptKeys, 'EN i18n keys must match PT keys 100%');
  for (const k of ptKeys) {
    for (const lang of ['pt', 'zh', 'en']) {
      const val = V2.I18N[lang][k];
      if (Array.isArray(val)) {
        assert.equal(val.length, V2.I18N.pt[k].length, `Array length mismatch for ${lang}.${k}`);
      } else {
        assert.equal(typeof val, 'string', `Expected string for ${lang}.${k}`);
        assert.ok(val.length > 0, `Empty string for ${lang}.${k}`);
      }
    }
  }
  assert.ok(V2.t('zh', 'hudLadder').includes('14.5%'));
  assert.ok(V2.t('en', 'tagPose', { n: 2, name: 'rear' }).includes('Pose 2'));

  // 4b. localStorage persistence & fault tolerance
  function makeMockStorage(initial = {}) {
    const map = new Map(Object.entries(initial));
    return {
      getItem: k => (map.has(k) ? map.get(k) : null),
      setItem: (k, v) => map.set(k, String(v)),
      _map: map,
    };
  }

  const corruptStorage = makeMockStorage({
    [V2.STORAGE_KEY_LAPS]: '{bad json!!',
    [V2.STORAGE_KEY_PREFS]: 'not-json',
  });
  const recCorrupt = V2.loadRecords(corruptStorage);
  assert.deepEqual(JSON.parse(JSON.stringify(recCorrupt)), JSON.parse(JSON.stringify(V2.createEmptyRecords())));
  const prefsCorrupt = V2.loadPrefs(corruptStorage, 'zh-CN');
  assert.equal(prefsCorrupt.lang, 'zh');
  assert.equal(prefsCorrupt.condition, 'dry');
  assert.equal(prefsCorrupt.rivalMode, 'off');

  // Legacy migration
  const legacyStorage = makeMockStorage({ 'uno-melhor': '58.432' });
  const recLegacy = V2.loadRecords(legacyStorage);
  assert.equal(recLegacy.dry.bestLap, 58.432);
  assert.equal(recLegacy.wet.bestLap, 0);

  // Per-condition lap & top speed persistence
  const store = makeMockStorage();
  let recs = V2.loadRecords(store);
  const r1 = V2.recordLapAndSpeed(recs, 'dry', { lapTime: 61.25, topSpeedKmh: 164.3 });
  assert.equal(r1.isNewBestLap, true);
  assert.equal(r1.isNewTopSpeed, true);
  recs = r1.records;
  const r2 = V2.recordLapAndSpeed(recs, 'wet', { lapTime: 68.91, topSpeedKmh: 147.8 });
  assert.equal(r2.isNewBestLap, true);
  assert.equal(r2.isNewTopSpeed, true);
  recs = r2.records;
  const r3 = V2.recordLapAndSpeed(recs, 'dry', { lapTime: 63.1, topSpeedKmh: 160.0 });
  assert.equal(r3.isNewBestLap, false);
  assert.equal(r3.isNewTopSpeed, false);
  assert.equal(r3.records.dry.lapsCount, 2);
  assert.equal(r3.records.wet.lapsCount, 1);

  assert.equal(V2.saveRecords(store, r3.records), true);
  const reloaded = V2.loadRecords(store);
  assert.equal(reloaded.dry.bestLap, 61.25);
  assert.equal(reloaded.dry.topSpeed, 164.3);
  assert.equal(reloaded.wet.bestLap, 68.91);
  assert.equal(reloaded.wet.topSpeed, 147.8);

  // Prefs roundtrip
  assert.equal(V2.savePrefs(store, { lang: 'en', condition: 'wet', rivalMode: 'ghost', quality: 'eco', touchOverride: true }), true);
  const pLoaded = V2.loadPrefs(store, 'pt-BR');
  assert.deepEqual(JSON.parse(JSON.stringify(pLoaded)), { lang: 'en', condition: 'wet', rivalMode: 'ghost', quality: 'eco', touchOverride: true });

  // 4c. Physics helpers: Roof-ladder drag & Dry/Wet grip
  const d0 = V2.computeLadderDrag(0);
  const d30 = V2.computeLadderDrag(30);
  assert.equal(d0.ladderDragN, 0);
  assert.ok(d30.ladderDragN > 40 && d30.ladderDragN < 60, `Unexpected ladder drag at 30 m/s: ${d30.ladderDragN}`);
  assert.equal(d30.ladderPct, 14.5);

  assert.equal(V2.computeTrackGripMultiplier('dry', 1.0), 1.0);
  const wetGripBase = V2.computeTrackGripMultiplier('wet', 0.0);
  const wetGripPuddle = V2.computeTrackGripMultiplier('wet', 1.0);
  assert.ok(wetGripBase < 0.85 && wetGripBase > 0.75);
  assert.ok(wetGripPuddle <= wetGripBase);

  // 4d. Time formatters & WebGPU error diagnosis & adaptive perf
  assert.equal(V2.formatLapTime(0), '-:--.--');
  assert.equal(V2.formatLapTime(62.345), '1:02.35');
  assert.equal(V2.formatGapTime(-0.42), '-0.42s');
  assert.equal(V2.formatGapTime(1.25), '+1.25s');

  assert.equal(V2.diagnoseWebGpuError(new Error('WebGPU indisponível neste navegador.'), false).code, 'no_api');
  assert.equal(V2.diagnoseWebGpuError(new Error('Nenhum adaptador WebGPU.'), true).code, 'no_adapter');
  assert.equal(V2.diagnoseWebGpuError(new Error('GPU sem float32-filterable.'), true).code, 'missing_feature');

  const perf = V2.createAdaptivePerf('auto');
  assert.equal(perf.ecoActive, false);
  for (let i = 0; i < 65; i++) V2.stepAdaptivePerf(perf, 32);
  assert.equal(perf.ecoActive, true, 'Adaptive perf should switch to eco mode on sustained slow frames');
  for (let i = 0; i < 160; i++) V2.stepAdaptivePerf(perf, 12);
  assert.equal(perf.ecoActive, false, 'Adaptive perf should recover on sustained fast frames');

  // 5. Structural checks on index.html for P0/P1 wiring
  const requiredTokens = [
    'v2/core.js',
    'gpuFallback',
    'rallyHud',
    'touchControls',
    'visibilitychange',
    'v2ShowGpuFallback',
    'v2SetCondition',
    'v2SetRival',
    'v2SetLang',
    'RIVAL',
    'F.car2.y',
    'O.p0.w',
    'v2OnLapComplete',
  ];
  for (const tok of requiredTokens) {
    assert.ok(html.includes(tok), `index.html missing required V2 token: ${tok}`);
  }

  console.log(JSON.stringify({
    ok: true,
    inlineScriptsChecked: inlineCount,
    i18nKeysPerLang: ptKeys.length,
    externalUrls: 0,
    recordsTest: 'pass',
    physicsTest: 'pass',
    adaptivePerfTest: 'pass',
  }));
}

run();
