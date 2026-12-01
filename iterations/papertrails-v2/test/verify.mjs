import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function readText(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function exists(rel) {
  return fs.existsSync(path.join(ROOT, rel));
}

// 1. JS syntax checks across bundle, v2 modules, and any inline <script>
const jsFiles = [
  'assets/index-D1PC4J-z.js',
  'v2/i18n.js',
  'v2/state.js',
  'v2/journal.js',
  'v2/quality.js',
  'v2/postcard.js',
  'v2/companion.js',
  'test/verify.mjs'
];

for (const rel of jsFiles) {
  assert.ok(exists(rel), `Missing JS file: ${rel}`);
  execFileSync(process.execPath, ['--check', path.join(ROOT, rel)], { stdio: 'pipe' });
}

const html = readText('index.html');
const inlineScripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
for (const m of inlineScripts) {
  new vm.Script(m[1], { filename: 'index.html#inline' });
}
console.log('[OK] Syntax verified for all JS files and inline scripts.');

// 2. Offline check: zero external http(s):// references in HTML and v2/*
assert.equal(/https?:\/\//i.test(html), false, 'index.html must not contain any external http(s):// URLs');
for (const rel of ['v2/style.css', 'v2/i18n.js', 'v2/state.js', 'v2/journal.js', 'v2/quality.js', 'v2/postcard.js', 'v2/companion.js']) {
  const src = readText(rel);
  const nonXmlns = src.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '');
  assert.equal(/https?:\/\//i.test(nonXmlns), false, `${rel} must not contain external http(s):// URLs`);
}
console.log('[OK] 100% offline check passed (zero external URLs).');

// 3. Relative local asset references exist
const refMatches = [...html.matchAll(/(?:src|href)=["'](\.[^"']+)["']/gi)].map(m => m[1]);
for (const ref of refMatches) {
  assert.ok(exists(ref), `Missing HTML referenced local asset: ${ref}`);
}

const manifest = JSON.parse(readText('textures/manifest.json'));
for (const [key, entry] of Object.entries(manifest)) {
  if (entry && entry.file) {
    assert.ok(exists(path.join('textures', entry.file)), `Missing manifest texture for ${key}: ${entry.file}`);
  }
}

const bundle = readText('assets/index-D1PC4J-z.js');
const bundleAssetRefs = [
  'models/tiles.glb',
  'models/traveller.glb',
  'models/assets_meta.json',
  'textures/manifest.json',
  'textures/art/atlas.json',
  'textures/art/atlas.webp',
  'textures/art/animals.json',
  'textures/art/animals.png',
  'textures/art/game_icons.json',
  'textures/art/game_icons.png'
];
for (const ref of bundleAssetRefs) {
  assert.ok(exists(ref), `Missing bundle asset: ${ref}`);
}
assert.ok(bundle.includes('window.__PAPERTRAILS_V2__'), 'Bundle hook window.__PAPERTRAILS_V2__ missing');
assert.ok(bundle.includes('papertrails:ready'), 'Bundle readiness event missing');
assert.ok(!/html,body\{cursor:none/i.test(html), 'index.html must not lock global cursor:none');
console.log('[OK] Local asset integrity and bundle hooks verified.');

// 4. EN / ZH i18n dictionary alignment
const { I18N, t, normalizeLang } = await import('../v2/i18n.js');
const { BIOMES, LANDMARKS, MILESTONES, createInitialJournalState, sanitizeJournalState, recordWorldObservation, computeJournalProgress } = await import('../v2/journal.js');
const { STORAGE_KEYS, loadPreferences, savePreference, safeReadJSON, safeWriteJSON } = await import('../v2/state.js');
const { createQualityController } = await import('../v2/quality.js');
const { buildPostcardMetadata } = await import('../v2/postcard.js');

const enKeys = Object.keys(I18N.en).sort();
const zhKeys = Object.keys(I18N.zh).sort();
assert.deepEqual(enKeys, zhKeys, 'EN and ZH i18n dictionary keys must match 100%');
for (const k of enKeys) {
  if (Array.isArray(I18N.en[k])) {
    assert.equal(Array.isArray(I18N.zh[k]), true, `ZH key ${k} must be an array`);
    assert.equal(I18N.en[k].length, I18N.zh[k].length, `Array length mismatch for ${k}`);
  } else {
    assert.ok(typeof I18N.en[k] === 'string' && I18N.en[k].length > 0, `Empty EN string for ${k}`);
    assert.ok(typeof I18N.zh[k] === 'string' && I18N.zh[k].length > 0, `Empty ZH string for ${k}`);
  }
}
for (const b of BIOMES) {
  assert.ok(I18N.en[`biome_${b.id}_name`] && I18N.zh[`biome_${b.id}_name`], `Missing biome translation: ${b.id}`);
}
for (const lm of LANDMARKS) {
  assert.ok(I18N.en[`lm_${lm.id}`] && I18N.zh[`lm_${lm.id}`], `Missing landmark translation: ${lm.id}`);
}
for (const ms of MILESTONES) {
  assert.ok(I18N.en[`ms_${ms.id}_title`] && I18N.zh[`ms_${ms.id}_title`], `Missing milestone translation: ${ms.id}`);
}
assert.equal(normalizeLang('fr'), 'en');
assert.equal(t('zh', 'btnMap'), '地图');
console.log('[OK] Bilingual EN/ZH dictionary 100% aligned.');

// 5. Safe localStorage & preference persistence under papertrails.v2.*
function makeMockStorage(initial = {}, shouldThrow = false) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(k) {
      if (shouldThrow) throw new Error('Quota/Security error');
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      if (shouldThrow) throw new Error('QuotaExceededError');
      map.set(k, String(v));
    }
  };
}

const corruptStore = makeMockStorage({
  [STORAGE_KEYS.lang]: 'xx',
  [STORAGE_KEYS.cursor]: 'laser',
  [STORAGE_KEYS.quality]: 'ultra999',
  [STORAGE_KEYS.journal]: '{bad json'
});
const prefs = loadPreferences(corruptStore);
assert.deepEqual(prefs, { lang: 'en', cursor: 'origami', quality: 'auto', postcardStamp: true });
assert.equal(safeReadJSON(STORAGE_KEYS.journal, null, corruptStore), null);

const throwingStore = makeMockStorage({}, true);
assert.equal(savePreference('lang', 'zh', throwingStore), false);
assert.equal(safeWriteJSON(STORAGE_KEYS.journal, { ok: 1 }, throwingStore), false);

const goodStore = makeMockStorage();
assert.equal(savePreference('lang', 'zh', goodStore), true);
assert.equal(savePreference('cursor', 'system', goodStore), true);
assert.equal(savePreference('quality', 'med', goodStore), true);
assert.equal(savePreference('postcardStamp', false, goodStore), true);
assert.deepEqual(loadPreferences(goodStore), { lang: 'zh', cursor: 'system', quality: 'med', postcardStamp: false });
console.log('[OK] Safe localStorage (papertrails.v2.*) and corruption resilience verified.');

// 6. Field Journal & Discovery Tracker logic
let jState = createInitialJournalState();
let res = recordWorldObservation(jState, {
  biome: 'heartland',
  tileModel: 'windmill',
  night: false,
  cells: 5,
  lanterns: 1,
  scraps: 1,
  moved: true
}, 1000);
jState = res.state;
assert.ok(jState.biomes.heartland);
assert.ok(jState.landmarks.windmill);
assert.ok(jState.milestones.first_step);
assert.ok(jState.milestones.daybreak);
assert.ok(jState.milestones.first_scrap);
assert.ok(jState.milestones.first_lantern);

// Visit remaining biomes + 4 more landmarks + night + 25 tiles + postcard
for (const [biome, tile] of [
  ['desert', 'desert_ruin'],
  ['snow', 'snow_cabin'],
  ['blossom', 'blossom_gazebo'],
  ['pinewood', 'watchtower']
]) {
  res = recordWorldObservation(jState, {
    biome,
    tileModel: tile,
    night: true,
    cells: 26,
    lanterns: 2,
    scraps: 2,
    postcardExported: biome === 'pinewood'
  }, 2000);
  jState = res.state;
}
assert.ok(jState.milestones.all_biomes, 'all_biomes milestone should unlock');
assert.ok(jState.milestones.nightfall, 'nightfall milestone should unlock');
assert.ok(jState.milestones.landmark_spotter, 'landmark_spotter milestone should unlock at 5 landmarks');
assert.ok(jState.milestones.cartographer_25, 'cartographer_25 milestone should unlock');
assert.ok(jState.milestones.postcard_maker, 'postcard_maker milestone should unlock');

const prog = computeJournalProgress(jState);
assert.equal(prog.biomesCount, 5);
assert.equal(prog.landmarksCount, 5);
assert.equal(prog.milestonesCount, 9);
assert.ok(prog.percent > 50);

const sanitized = sanitizeJournalState({ biomes: { heartland: -5, invalid_zone: 123 }, maxCells: NaN });
assert.equal(sanitized.biomes.heartland, 1);
assert.equal(sanitized.biomes.invalid_zone, undefined);
assert.equal(sanitized.maxCells, 0);
console.log('[OK] Origami Biome Field Journal & Discovery Tracker verified.');

// 7. Adaptive 60FPS Quality & DPR Scaler logic
const qCtrl = createQualityController({ mode: 'auto', initialLevel: 2 });
assert.equal(qCtrl.getSettings().quality, 'high');
assert.equal(qCtrl.getSettings().dprCap, 1.25);

let stepDownResult = null;
for (let i = 1; i <= 25; i++) {
  stepDownResult = qCtrl.recordFrame(30, i * 30); // ~33 FPS
  if (stepDownResult.changed) break;
}
assert.equal(stepDownResult.changed, true, 'Should step down when FPS drops to ~33');
assert.equal(stepDownResult.quality, 'med');
assert.equal(stepDownResult.level, 1);

let stepUpResult = null;
for (let i = 1; i <= 350; i++) {
  stepUpResult = qCtrl.recordFrame(16.2, 5000 + i * 16.2); // ~61.7 FPS sustained
  if (stepUpResult.changed) break;
}
assert.equal(stepUpResult.changed, true, 'Should recover quality under sustained ~60 FPS');
assert.equal(stepUpResult.level, 2);

const manual = qCtrl.setMode('low');
assert.equal(manual.quality, 'low');
assert.equal(manual.dprCap, 1.0);
console.log('[OK] Quality/60FPS adaptive scaler verified.');

// 8. Postcard metadata builder + visibilitychange guard check
const metaZh = buildPostcardMetadata({
  biome: 'blossom',
  night: true,
  cells: 18,
  lanterns: 4,
  seed: 7,
  lang: 'zh',
  withStamp: true,
  now: new Date('2026-12-01T00:00:00Z')
});
assert.equal(metaZh.filename, 'papertrails-postcard-blossom-7.png');
assert.ok(metaZh.statsLine.includes('落樱芳谷'));
assert.ok(metaZh.statsLine.includes('夜色'));
assert.equal(metaZh.stampTitle, '纸境邮戳');

const companionSrc = readText('v2/companion.js');
assert.ok(companionSrc.includes('visibilitychange'), 'visibilitychange pause guard missing in companion.js');
console.log('[OK] Postcard export metadata and visibilitychange guard verified.');
console.log('ALL PAPERTRAILS V2 VERIFICATIONS PASSED.');
