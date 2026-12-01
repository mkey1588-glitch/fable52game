import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { MESSAGES, SUPPORTED_LANGS, t, verifyI18nAlignment } from '../v2/i18n.js';
import {
  AdaptiveQualityController,
  STORAGE_KEYS,
  computeParThresholds,
  createV2Storage,
  evaluateMedal,
  getDailyChallenge,
  medalRank
} from '../v2/logic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function assertFileExists(relPath) {
  const full = path.join(ROOT, relPath);
  assert.ok(fs.existsSync(full), `Missing local asset: ${relPath}`);
}

// 1. Syntax check all JS modules and inline scripts
const jsFiles = [
  'assets/index-Sj6uXun5.js',
  'v2/i18n.js',
  'v2/logic.js',
  'v2/companion.js',
  'test/verify.mjs'
];

for (const file of jsFiles) {
  execFileSync(process.execPath, ['--check', path.join(ROOT, file)], { stdio: 'pipe' });
}

const html = readText('index.html');
const inlineScriptMatches = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
for (const m of inlineScriptMatches) {
  new vm.Script(m[1], { filename: 'inline-script.js' });
}

// 2. Offline check: zero external http(s) links in HTML, CSS, and v2 JS
const allowedNs = new Set([
  'http://www.w3.org/2000/svg',
  'http://www.w3.org/1999/xhtml'
]);

const checkNoExternalUrls = (relPath, content) => {
  const urls = content.match(/https?:\/\/[^\s"'`<>)]+/g) || [];
  const external = urls.filter((u) => !allowedNs.has(u));
  assert.equal(external.length, 0, `${relPath} contains external URL(s): ${external.join(', ')}`);
};

checkNoExternalUrls('index.html', html);
checkNoExternalUrls('assets/index-DqJ3yy5c.css', readText('assets/index-DqJ3yy5c.css'));
checkNoExternalUrls('v2/style.css', readText('v2/style.css'));
checkNoExternalUrls('v2/i18n.js', readText('v2/i18n.js'));
checkNoExternalUrls('v2/logic.js', readText('v2/logic.js'));
checkNoExternalUrls('v2/companion.js', readText('v2/companion.js'));

// 3. Verify all relative asset references exist on disk
const assetRefs = [
  ...[...html.matchAll(/(?:src|href)=["'](\.\/[^"']+)["']/g)].map((m) => m[1].slice(2)),
  ...[...readText('assets/index-DqJ3yy5c.css').matchAll(/url\((\.\/[^)]+)\)/g)].map((m) => `assets/${m[1].slice(2)}`)
];
assert.ok(assetRefs.length >= 4, 'Expected relative asset references in index.html & CSS');
for (const rel of assetRefs) {
  assertFileExists(rel);
}

// Ensure CSS has no root-relative /assets/ font urls
assert.ok(!readText('assets/index-DqJ3yy5c.css').includes('/assets/'), 'CSS still contains root-relative /assets/ path');

// 4. Security & V2 Engine Hook checks
const companionSrc = readText('v2/companion.js');
assert.ok(!companionSrc.includes('innerHTML'), 'v2/companion.js must not use innerHTML');

const bundleSrc = readText('assets/index-Sj6uXun5.js');
for (const marker of ['visibilitychange', 'document.hidden', 'liquidlab.v2.settings', 'liquidlab.v2.best:', 'window.__LL_V2__']) {
  assert.ok(bundleSrc.includes(marker), `Bundle missing V2 hook marker: ${marker}`);
}

// 5. Bilingual i18n alignment
assert.deepEqual(SUPPORTED_LANGS, ['en', 'zh']);
const align = verifyI18nAlignment();
assert.equal(align.ok, true, `i18n keys misaligned: zh missing [${align.missingInZh}], en missing [${align.missingInEn}]`);
assert.ok(align.enCount >= 65, `Expected comprehensive i18n dictionary, got ${align.enCount} keys`);
for (const key of Object.keys(MESSAGES.en)) {
  assert.ok(typeof MESSAGES.en[key] === 'string' && MESSAGES.en[key].length > 0, `Empty en value for ${key}`);
  assert.ok(typeof MESSAGES.zh[key] === 'string' && MESSAGES.zh[key].length > 0, `Empty zh value for ${key}`);
}
assert.equal(t('zh', 'hud.moves', { count: 12 }), '12 步');
assert.equal(t('en', 'hud.moves', { count: 12 }), '12 moves');

// 6. Daily Cube Seed determinism & schedule
const d1 = getDailyChallenge(new Date('2026-12-01T01:00:00Z'));
const d1Repeat = getDailyChallenge(new Date('2026-12-01T23:59:00Z'));
const d2 = getDailyChallenge(new Date('2026-12-02T12:00:00Z'));
assert.deepEqual(d1, d1Repeat);
assert.notEqual(d1.seed, d2.seed);
assert.equal(d1.shape, 'cube');
assert.ok([3, 5, 7, 9, 11, 13].includes(d1.size));
assert.ok(d1.seed.startsWith('day-'));

// 7. Par-Move Medal calculations
const par = computeParThresholds(20);
assert.deepEqual(par, { shortest: 20, gold: 24, silver: 32, bronze: 46 });
assert.equal(evaluateMedal({ moves: 24, solutionMoves: 20, timeMs: 12000 }).tier, 'gold');
assert.equal(evaluateMedal({ moves: 30, solutionMoves: 20, timeMs: 15000 }).tier, 'silver');
assert.equal(evaluateMedal({ moves: 45, solutionMoves: 20, timeMs: 25000 }).tier, 'bronze');
assert.equal(evaluateMedal({ moves: 60, solutionMoves: 20, timeMs: 40000 }).tier, 'clear');
assert.equal(evaluateMedal({ moves: NaN, solutionMoves: 20, timeMs: -1 }).tier, 'clear');
assert.ok(medalRank('gold') > medalRank('silver') && medalRank('silver') > medalRank('bronze'));

// 8. Safe localStorage (liquidlab.v2.*) resilience, record promotion, and capping
class MockStorage {
  constructor(initial = {}) {
    this.map = new Map(Object.entries(initial));
  }
  getItem(k) { return this.map.has(k) ? this.map.get(k) : null; }
  setItem(k, v) { this.map.set(k, String(v)); }
}

const corruptStore = createV2Storage(new MockStorage({
  [STORAGE_KEYS.prefs]: '{broken json',
  [STORAGE_KEYS.records]: 'null'
}));
assert.deepEqual(corruptStore.loadPrefs(), {
  lang: 'en',
  onboardingSeen: false,
  touchDpad: 'auto',
  qualityMode: 'auto'
});
assert.deepEqual(corruptStore.loadRecords(), { entries: {}, dailyCompletions: {} });

const throwingStore = createV2Storage({
  getItem() { throw new Error('SecurityError'); },
  setItem() { throw new Error('QuotaExceededError'); }
});
assert.equal(throwingStore.loadPrefs().lang, 'en');
assert.equal(throwingStore.savePrefs({ lang: 'zh' }).lang, 'zh');

const memStore = createV2Storage(new MockStorage());
memStore.recordRun({
  seed: d1.seed,
  size: d1.size,
  shape: 'cube',
  difficulty: 'normal',
  moves: 22,
  solutionMoves: 20,
  timeMs: 18500,
  dateKey: d1.dateKey,
  now: 1000
});
// Later slower run with bronze should NOT downgrade bestTimeMs or gold medal
const res2 = memStore.recordRun({
  seed: d1.seed,
  size: d1.size,
  shape: 'cube',
  difficulty: 'normal',
  moves: 40,
  solutionMoves: 20,
  timeMs: 31000,
  dateKey: d1.dateKey,
  now: 2000
});
assert.equal(res2.record.bestTimeMs, 18500);
assert.equal(res2.record.bestMoves, 22);
assert.equal(res2.record.medal, 'gold');
assert.equal(res2.record.lastMedal, 'bronze');
assert.equal(memStore.getDailySummary(d1.dateKey).totalClears, 1);

// 9. Adaptive Quality Controller hysteresis & bounds
const qc = new AdaptiveQualityController('auto');
assert.equal(qc.getDprCap(), 2.0);
// Simulate 2 seconds of ~30 FPS (33.3ms frames)
let steppedDown = false;
for (let i = 0; i < 65; i++) {
  const out = qc.step(33.3);
  if (out.changed) steppedDown = true;
}
assert.equal(steppedDown, true, 'Expected DPR step-down under sustained <42 FPS');
assert.ok(qc.getDprCap() < 2.0);

// Simulate 5 seconds of 60 FPS (16.6ms frames) to recover
let steppedUp = false;
for (let i = 0; i < 300; i++) {
  const out = qc.step(16.6);
  if (out.changed) steppedUp = true;
}
assert.equal(steppedUp, true, 'Expected DPR recovery under sustained >=56 FPS');
assert.equal(qc.setMode('eco'), 0.9);
assert.equal(qc.setMode('high'), 2.0);

console.log(JSON.stringify({
  ok: true,
  jsChecked: jsFiles.length,
  assetsVerified: assetRefs.length,
  i18nKeys: align.enCount,
  dailySample: d1
}));
