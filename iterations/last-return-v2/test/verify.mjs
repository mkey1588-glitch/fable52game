import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

let passed = 0;
function check(name, fn) {
  try {
    fn();
    passed++;
    console.log('PASS:', name);
  } catch (err) {
    console.error('FAIL:', name);
    console.error(err);
    process.exitCode = 1;
  }
}

const indexPath = path.join(ROOT_DIR, 'index.html');
const corePath = path.join(ROOT_DIR, 'v2', 'core.js');
const html = fs.readFileSync(indexPath, 'utf8');
const coreSource = fs.readFileSync(corePath, 'utf8');

// 1. Syntax checks for v2/core.js and all <script> blocks in index.html
check('v2/core.js syntax valid via vm.Script', () => {
  new vm.Script(coreSource, { filename: 'v2/core.js' });
});

check('All inline <script> blocks in index.html parse cleanly via vm.Script', () => {
  const scriptRe = /<script(\s+[^>]*)?>([\s\S]*?)<\/script>/gi;
  let match;
  let inlineCount = 0;
  let externalSrcCount = 0;
  while ((match = scriptRe.exec(html)) !== null) {
    const attrs = match[1] || '';
    const srcMatch = attrs.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
    if (srcMatch) {
      externalSrcCount++;
      const relPath = srcMatch[1];
      assert(!/^https?:\/\//i.test(relPath), `External script src forbidden: ${relPath}`);
      const fullPath = path.resolve(ROOT_DIR, relPath);
      assert(fs.existsSync(fullPath), `Missing local script asset: ${relPath}`);
    }
    const body = match[2];
    if (body && body.trim().length > 0) {
      inlineCount++;
      new vm.Script(body, { filename: `index-inline-${inlineCount}.js` });
    }
  }
  assert(externalSrcCount >= 1, 'Expected local v2/core.js script tag');
  assert(inlineCount >= 1, 'Expected main inline game script');
});

// 2. Offline-only & security checks
check('Zero external http(s):// URLs in index.html and v2/core.js', () => {
  const htmlUrls = html.match(/https?:\/\/[^\s"'<>`)]+/gi) || [];
  const coreUrls = coreSource.match(/https?:\/\/[^\s"'<>`)]+/gi) || [];
  assert.deepEqual(htmlUrls, [], `Unexpected external URLs in index.html: ${htmlUrls.join(', ')}`);
  assert.deepEqual(coreUrls, [], `Unexpected external URLs in v2/core.js: ${coreUrls.join(', ')}`);
});

check('All relative link/script references resolve to existing local files', () => {
  const refRe = /<(?:script|link)\b[^>]+(?:src|href)\s*=\s*["']([^"']+)["']/gi;
  let m;
  while ((m = refRe.exec(html)) !== null) {
    const ref = m[1];
    if (ref.startsWith('data:') || ref.startsWith('#')) continue;
    assert(!/^https?:\/\//i.test(ref), `External resource link forbidden: ${ref}`);
    const target = path.resolve(ROOT_DIR, ref);
    assert(fs.existsSync(target), `Missing local resource: ${ref}`);
  }
});

check('Safe DOM and localStorage namespace practices', () => {
  assert.equal((html.match(/\.innerHTML\s*=/g) || []).length, 0, 'No innerHTML assignments allowed');
  assert.equal((html.match(/\bdecodeURIComponent\b/g) || []).length, 0, 'No uncaught decodeURIComponent');
  assert(html.includes('visibilitychange'), 'visibilitychange handler present');
  assert(html.includes("window.addEventListener('resize'"), 'window resize listener present');
  assert(html.includes('webglcontextlost'), 'webglcontextlost handler present');
  assert(html.includes('webglcontextrestored'), 'webglcontextrestored handler present');
  assert(html.includes('disposeRendererResources'), 'WebGL resource disposal helper present');
  assert(html.includes("code === 'KeyG'"), 'Acoustic decoy G key binding present');
  assert(html.includes("code === 'KeyV'"), 'LiDAR palette V key binding present');
  assert(html.includes('LastReturnV2.STORAGE_KEYS.settings'), 'Uses lastreturn.v2 settings namespace');
  assert(html.includes('LastReturnV2.STORAGE_KEYS.bestPrefix'), 'Uses lastreturn.v2 best prefix');
});

// 3. Evaluate v2/core.js in clean sandbox (browser global mode, zero DOM) and test all V2 modules
const sandbox = { globalThis: {}, Math, Number, String, Array, Object, JSON, Date };
sandbox.globalThis = sandbox;
vm.runInNewContext(coreSource, sandbox, { filename: 'v2/core.js' });
const v2 = sandbox.LastReturnV2;

check('Storage keys use lastreturn.v2.* namespace', () => {
  assert.equal(v2.STORAGE_KEYS.settings, 'lastreturn.v2.settings');
  assert.equal(v2.STORAGE_KEYS.stats, 'lastreturn.v2.stats');
  assert.equal(v2.STORAGE_KEYS.bestPrefix, 'lastreturn.v2.best.');
});

check('ZH/EN i18n dictionaries are 100% key-aligned across every section', () => {
  const en = v2.I18N.en;
  const zh = v2.I18N.zh;
  const enSections = Object.keys(en).sort();
  const zhSections = Object.keys(zh).sort();
  assert.deepEqual(enSections, zhSections, 'Top-level i18n sections mismatch');

  for (const section of enSections) {
    const enKeys = Object.keys(en[section]).sort();
    const zhKeys = Object.keys(zh[section]).sort();
    assert.deepEqual(enKeys, zhKeys, `Keys mismatch in section "${section}"`);
    for (const key of enKeys) {
      const ev = en[section][key];
      const zv = zh[section][key];
      if (section === 'logs') {
        assert(typeof ev.heading === 'string' && ev.heading.length > 0, `logs.${key}.heading empty in en`);
        assert(typeof zv.heading === 'string' && zv.heading.length > 0, `logs.${key}.heading empty in zh`);
        assert(typeof ev.source === 'string' && ev.source.length > 0, `logs.${key}.source empty in en`);
        assert(typeof zv.source === 'string' && zv.source.length > 0, `logs.${key}.source empty in zh`);
        assert(Array.isArray(ev.paragraphs) && Array.isArray(zv.paragraphs), `logs.${key}.paragraphs must be arrays`);
        assert.equal(ev.paragraphs.length, zv.paragraphs.length, `logs.${key}.paragraphs length mismatch`);
      } else {
        assert(typeof ev === 'string' && ev.length > 0, `${section}.${key} empty in en`);
        assert(typeof zv === 'string' && zv.length > 0, `${section}.${key} empty in zh`);
      }
    }
  }

  assert.equal(v2.t('en', 'messages', 'decoyDeployed', { left: 2 }), 'Acoustic decoy deployed (2 left).');
  assert.equal(v2.t('zh', 'messages', 'decoyDeployed', { left: 2 }), '已投放声学诱饵（剩余 2 发）。');
  assert.equal(v2.translateZone('zh', 'SHAFT 9'), '9 号竖井');
});

check('LiDAR Color Palettes include Cold White, Phosphor Green, Thermal Amber', () => {
  const names = v2.PALETTES.map((p) => p.en);
  assert(names.includes('Cold White'), 'Cold White palette present');
  assert(names.includes('Phosphor Green'), 'Phosphor Green palette present');
  assert(names.includes('Thermal Amber'), 'Thermal Amber palette present');
  assert.equal(v2.normalizePaletteIndex('Cold White'), 0);
  assert.equal(v2.normalizePaletteIndex('Phosphor Green'), 1);
  assert.equal(v2.normalizePaletteIndex('Thermal Amber'), 2);
  assert.equal(v2.normalizePaletteIndex('invalid'), 0);
});

check('Adaptive Quality Governor throttles under slow frames and recovers under 60 FPS', () => {
  const gov = v2.createQualityGovernor('auto');
  const initial = gov.getState();
  assert.equal(initial.presetKey, 'auto');

  // Simulate slow frames (~28ms = ~35 FPS)
  for (let i = 0; i < 40; i++) gov.recordFrame(28);
  const throttled = gov.getState();
  assert(throttled.drawBudget < initial.drawBudget, `Expected drawBudget to drop (${throttled.drawBudget} < ${initial.drawBudget})`);
  assert(throttled.renderScale < initial.renderScale, 'Expected renderScale to drop');
  assert(throttled.pointSizeScale < 1.0, 'Expected pointSizeScale to drop');

  // Simulate smooth 60+ FPS frames (14ms) for > 2s
  for (let i = 0; i < 200; i++) gov.recordFrame(14);
  const recovered = gov.getState();
  assert(recovered.drawBudget > throttled.drawBudget, 'Expected drawBudget to recover');
});

check('Ring buffer draw ranges respect budget across wrapped buffers', () => {
  const norm = (x) => JSON.parse(JSON.stringify(x));
  assert.deepEqual(norm(v2.computeRingBufferDrawRanges(0, 0, 100, 50)), []);
  assert.deepEqual(norm(v2.computeRingBufferDrawRanges(40, 40, 100, 50)), [{ first: 0, count: 40 }]);
  assert.deepEqual(norm(v2.computeRingBufferDrawRanges(80, 80, 100, 50)), [{ first: 30, count: 50 }]);
  // Full wrapped buffer of 100 with writeIndex=20 and budget=50 => [70..100) (30) + [0..20) (20)
  assert.deepEqual(norm(v2.computeRingBufferDrawRanges(100, 20, 100, 50)), [
    { first: 70, count: 30 },
    { first: 0, count: 20 }
  ]);
});

check('Acoustic Decoy Lure deploys, lands, pings, and distracts the Hollow', () => {
  const ds = v2.createDecoyState(3);
  assert.equal(ds.charges, 3);
  const d1 = v2.deployDecoy(ds, { x: 10, y: 1.2, z: 10 }, { x: 0, y: 0, z: -1 }, 0);
  assert(d1 !== null);
  assert.equal(ds.charges, 2);

  let pings = 0;
  for (let step = 0; step < 300; step++) {
    v2.stepDecoys(ds, 0.03, step * 0.03, {
      getFloorY: () => 0,
      onPing: () => { pings++; }
    });
  }
  assert.equal(pings, v2.DECOY_DEFAULTS.pingCount, 'All scheduled decoy pings fired');
  assert.equal(ds.activeDecoys.length, 0, 'Expired decoy cleaned up');

  // Distraction evaluation
  const hit = v2.evaluateHollowDecoyDistraction({ isActive: true, graceTimer: 0, enragedTimer: 0, x: 15, z: 10 }, { x: 10, z: 2 }, 26);
  assert.equal(hit.distracted, true);
  assert.equal(hit.targetX, 10);
  assert.equal(hit.targetZ, 2);

  const enraged = v2.evaluateHollowDecoyDistraction({ isActive: true, graceTimer: 0, enragedTimer: 2, x: 15, z: 10 }, { x: 10, z: 2 }, 26);
  assert.equal(enraged.distracted, false);

  // Exhaustion check
  v2.deployDecoy(ds, { x: 0, y: 1, z: 0 }, { x: 1, y: 0, z: 0 }, 10);
  v2.deployDecoy(ds, { x: 0, y: 1, z: 0 }, { x: 1, y: 0, z: 0 }, 11);
  assert.equal(ds.charges, 0);
  assert.equal(v2.deployDecoy(ds, { x: 0, y: 1, z: 0 }, { x: 1, y: 0, z: 0 }, 12), null);
});

check('Persistent Escape Run Statistics validate, persist, and handle corrupted storage safely', () => {
  const mem = new Map();
  const mockStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v))
  };

  // Corrupted JSON fallback
  mem.set(v2.STORAGE_KEYS.stats, '{not-valid-json');
  let stats = v2.loadStats(mockStorage);
  assert.equal(stats.escapes, 0);
  assert.equal(stats.bestEscapeTimeSeconds, null);

  // NaN / Infinity sanitization
  const dirty = v2.sanitizeStats({
    totalRuns: Infinity,
    escapes: -5,
    bestEscapeTimeSeconds: NaN,
    totalReturnsScanned: 'bad'
  });
  assert.equal(dirty.totalRuns, 0);
  assert.equal(dirty.escapes, 0);
  assert.equal(dirty.bestEscapeTimeSeconds, null);
  assert.equal(dirty.totalReturnsScanned, 0);

  stats = v2.recordRunStart(stats);
  stats = v2.recordRunDeath(stats, { elapsed: 45, returns: 1200, distance: 32, deaths: 1 });
  const res1 = v2.recordRunEscape(stats, { elapsed: 185.4, returns: 24500, distance: 310, deaths: 1, decoysUsed: 2, hunterDistractions: 1 });
  assert.equal(res1.isNewBest, true);
  assert.equal(res1.stats.escapes, 1);
  assert.equal(res1.stats.bestEscapeTimeSeconds, 185.4);
  v2.saveStats(mockStorage, res1.stats);

  const reloaded = v2.loadStats(mockStorage);
  assert.equal(reloaded.escapes, 1);
  assert.equal(reloaded.decoysDeployed, 2);
  assert.equal(reloaded.hunterDistractions, 1);
  assert.equal(reloaded.recentRuns.length, 1);

  const res2 = v2.recordRunEscape(reloaded, { elapsed: 142.1, returns: 19000, distance: 260, deaths: 0, decoysUsed: 1, hunterDistractions: 1 });
  assert.equal(res2.isNewBest, true);
  assert.equal(res2.stats.bestEscapeTimeSeconds, 142.1);

  const reset = v2.resetStats(mockStorage);
  assert.equal(reset.escapes, 0);
  assert.equal(reset.bestEscapeTimeSeconds, null);
});

console.log(`\nSummary: ${passed} checks passed.`);
if (process.exitCode && process.exitCode !== 0) process.exit(process.exitCode);
