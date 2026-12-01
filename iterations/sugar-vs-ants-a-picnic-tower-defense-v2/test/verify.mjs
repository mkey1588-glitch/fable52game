import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function read(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function exists(relPath) {
  return fs.existsSync(path.join(ROOT, relPath));
}

// 1. Syntax check all JS modules and inline scripts
const jsFiles = [
  'js/data.js',
  'js/audio.js',
  'js/i18n.js',
  'js/state.js',
  'js/guide.js',
  'js/main.js',
  'test/verify.mjs',
];

for (const f of jsFiles) {
  execFileSync(process.execPath, ['--check', path.join(ROOT, f)], { stdio: 'pipe' });
}

const html = read('index.html');
const inlineScripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
for (const [, code] of inlineScripts) {
  if (code.trim()) new vm.Script(code);
}

// 2. Offline-only audit: zero external URLs & all local relative assets exist
const textFiles = ['index.html', ...jsFiles.filter((f) => f !== 'test/verify.mjs')];
for (const f of textFiles) {
  const content = read(f);
  const extMatches = [...content.matchAll(/https?:\/\/[^\s'"<>`]+/gi)];
  assert.equal(extMatches.length, 0, `${f} must not contain external URLs, found: ${extMatches.map((m) => m[0]).join(', ')}`);
  assert.equal(/\binnerHTML\s*=/.test(content), false, `${f} must not assign innerHTML`);
  assert.equal(/insertAdjacentHTML/.test(content), false, `${f} must not use insertAdjacentHTML`);
}

// Check index.html local refs
const htmlRefs = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/gi)].map((m) => m[1]);
for (const ref of htmlRefs) {
  assert.equal(exists(ref), true, `Missing index.html referenced asset: ${ref}`);
}

// Check fonts referenced in CSS
const fontRefs = [...html.matchAll(/url\(([^)]+)\)/gi)].map((m) => m[1].replace(/['"]/g, ''));
for (const ref of fontRefs) {
  assert.equal(exists(ref), true, `Missing font asset: ${ref}`);
}

// Check atlas & grounds
const atlas = JSON.parse(read('assets/atlas.json'));
for (let i = 0; i < atlas.pages; i++) {
  assert.equal(exists(`assets/atlas-${i}.webp`), true, `Missing atlas page ${i}`);
}
for (const b of ['dusk', 'ember', 'moon', 'court', 'fern', 'candy']) {
  assert.equal(exists(`assets/ground-${b}.webp`), true, `Missing ground-${b}.webp`);
}
assert.equal(exists('assets/logo.webp'), true, 'Missing assets/logo.webp');
assert.equal(exists('assets/paper.webp'), true, 'Missing assets/paper.webp');

// Check all 50 audio samples
const samples = JSON.parse(read('audio/samples.json'));
const sampleNames = [...samples.perc];
for (const [inst, notes] of Object.entries(samples.inst)) {
  for (const n of notes) sampleNames.push(`${inst}_${n}`);
}
for (const n of sampleNames) {
  assert.equal(exists(`audio/${n}.m4a`), true, `Missing audio sample: audio/${n}.m4a`);
}

// 3. Data & i18n dictionary alignment
const dataMod = await import('../js/data.js');
const i18nMod = await import('../js/i18n.js');
const stateMod = await import('../js/state.js');

assert.equal(dataMod.SWEET_ORDER.length, 8, 'Expected 8 candy towers');
assert.equal(dataMod.ANT_ORDER.length, 13, 'Expected 13 ant invaders');
assert.equal(dataMod.SPELL_ORDER.length, 3, 'Expected 3 spells');
assert.equal(dataMod.LEVELS.length, 20, 'Expected 20 campaign levels');

for (const id of dataMod.SWEET_ORDER) assert.ok(dataMod.SWEETS[id], `Missing sweet ${id}`);
for (const id of dataMod.ANT_ORDER) assert.ok(dataMod.ANTS[id], `Missing ant ${id}`);

const enKeys = Object.keys(i18nMod.DICT.en).sort();
const zhKeys = Object.keys(i18nMod.DICT.zh).sort();
assert.deepEqual(enKeys, zhKeys, 'EN and ZH i18n dictionary keys must match 100%');

for (const k of enKeys) {
  assert.ok(String(i18nMod.DICT.en[k]).trim().length > 0, `Empty EN string for key ${k}`);
  assert.ok(String(i18nMod.DICT.zh[k]).trim().length > 0, `Empty ZH string for key ${k}`);
}
for (const id of dataMod.SWEET_ORDER) {
  for (const suffix of ['name', 'role', 'desc', 'counter', 'tip']) {
    assert.ok(i18nMod.DICT.en[`sweet_${id}_${suffix}`], `Missing sweet i18n: sweet_${id}_${suffix}`);
  }
}
for (const id of dataMod.ANT_ORDER) {
  for (const suffix of ['name', 'desc', 'counter', 'tip']) {
    assert.ok(i18nMod.DICT.en[`ant_${id}_${suffix}`], `Missing ant i18n: ant_${id}_${suffix}`);
  }
}
for (let i = 0; i < dataMod.LEVELS.length; i++) {
  assert.ok(i18nMod.DICT.en[`lv_${i}`], `Missing level title lv_${i}`);
}

i18nMod.setLang('zh');
assert.equal(i18nMod.getLang(), 'zh');
assert.equal(i18nMod.t('waveLabel', { n: 3 }), '第 3 波');
i18nMod.setLang('en');
assert.equal(i18nMod.t('waveLabel', { n: 3 }), 'Wave 3');

// 4. Fixed-timestep 60Hz vs 120Hz consistency & dt clamp
const stepper60 = stateMod.createTimestepper(1 / 60, 0.05, 8);
const stepper120 = stateMod.createTimestepper(1 / 60, 0.05, 8);
let ticks60 = 0;
let ticks120 = 0;
for (let i = 0; i < 60; i++) ticks60 += stepper60.step(1 / 60, 1, () => {});
for (let i = 0; i < 120; i++) ticks120 += stepper120.step(1 / 120, 1, () => {});
assert.equal(ticks60, 60, '60Hz over 1s must run 60 ticks');
assert.equal(ticks120, 60, '120Hz over 1s must run 60 fixed ticks');

// 2x speed test
stepper60.reset();
let fastTicks = 0;
for (let i = 0; i < 60; i++) fastTicks += stepper60.step(1 / 60, 2, () => {});
assert.equal(fastTicks, 120, '2x speed over 1s must run 120 fixed ticks');

// dt clamping test (huge 5s spike gets clamped to 0.05s = 3 fixed steps)
stepper60.reset();
const spikedSteps = stepper60.step(5.0, 1, () => {});
assert.equal(spikedSteps, 3, 'Raw dt > 0.05s must clamp to 0.05s (3 fixed ticks)');

// 5. Early-wave sugar bonus & scoring & save persistence
assert.equal(stateMod.calcEarlyWaveBonus(0.2), 0);
assert.equal(stateMod.calcEarlyWaveBonus(1.0), 10);
assert.equal(stateMod.calcEarlyWaveBonus(6.0), 30);
assert.equal(stateMod.calcEarlyWaveBonus(30.0), 75);

const score3Star = stateMod.computeLevelScore({ stars: 3, killed: 20, earlyBonusTotal: 35, sugarLeft: 100, pinsUsed: 0, wave: 5, won: true });
const score1Star = stateMod.computeLevelScore({ stars: 1, killed: 20, earlyBonusTotal: 0, sugarLeft: 100, pinsUsed: 2, wave: 5, won: true });
assert.ok(score3Star > score1Star, '3-star + early bonus score should exceed 1-star score');

// Mock localStorage tests
function makeStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
  };
}

const corruptStore = makeStorage({ [stateMod.SAVE_KEY]: '{not-valid-json' });
const recovered = stateMod.loadSave(corruptStore, 20);
assert.equal(recovered.unlocked, 1);
assert.deepEqual(recovered.stars, []);

const nanStore = makeStorage({ [stateMod.SAVE_KEY]: JSON.stringify({ unlocked: 'NaN', stars: [99, -2, 'bad'], scores: [Infinity, 450], best: -10 }) });
const sanitized = stateMod.loadSave(nanStore, 20);
assert.equal(sanitized.unlocked, 1);
assert.deepEqual(sanitized.stars, [3, 0, 0]);
assert.deepEqual(sanitized.scores, [0, 450]);
assert.equal(sanitized.best, 0);

const liveStore = makeStorage();
const saveObj = stateMod.loadSave(liveStore, 20);
stateMod.recordWin(saveObj, { idx: 0, stars: 3, score: score3Star, totalLevels: 20, earlyBonus: 35 });
stateMod.recordWin(saveObj, { idx: 0, stars: 2, score: 100, totalLevels: 20, earlyBonus: 0 }); // should not downgrade best star/score
stateMod.recordEndless(saveObj, { wave: 14, score: 2400, earlyBonus: 50 });
stateMod.writeSave(liveStore, saveObj, 20);

const reloaded = stateMod.loadSave(liveStore, 20);
assert.equal(reloaded.unlocked, 2);
assert.equal(reloaded.stars[0], 3);
assert.equal(reloaded.scores[0], score3Star);
assert.equal(reloaded.best, 14);
assert.equal(reloaded.endlessBestScore, 2400);
assert.equal(reloaded.totalEarlyBonus, 85);

const summary = stateMod.getCampaignSummary(reloaded, 20);
assert.equal(summary.totalStars, 3);
assert.equal(summary.maxStars, 60);
assert.equal(summary.totalScore, score3Star);

// 6. Adaptive perf scaler
const perf = stateMod.createPerfScaler();
assert.equal(perf.tier, 'high');
assert.equal(perf.dprCap, 2);
for (let i = 0; i < 30; i++) perf.sample(36);
assert.equal(perf.tier, 'medium');
assert.equal(perf.dprCap, 1.5);
for (let i = 0; i < 95; i++) perf.sample(36);
assert.equal(perf.tier, 'low');
assert.equal(perf.dprCap, 1);

// 7. Verify visibilitychange & key shortcuts exist in main.js
const mainSrc = read('js/main.js');
assert.ok(mainSrc.includes('visibilitychange'), 'main.js must handle visibilitychange');
assert.ok(mainSrc.includes('audio.suspend()'), 'main.js must suspend audio when hidden');
assert.ok(mainSrc.includes('audio.resume()'), 'main.js must resume audio when visible');
assert.ok(mainSrc.includes("e.key === '1'") && mainSrc.includes("e.key === '2'"), 'main.js must handle 1/2 speed shortcuts');
assert.ok(mainSrc.includes("e.key === 'm'"), 'main.js must handle M mute shortcut');

console.log('ALL VERIFY CHECKS PASSED: sugar-vs-ants-a-picnic-tower-defense-v2');
