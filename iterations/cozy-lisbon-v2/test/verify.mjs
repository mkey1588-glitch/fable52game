import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { STRINGS, SUPPORTED_LANGS, t } from '../v2/i18n.js';
import {
  LANDMARKS,
  LANDMARK_MAP,
  CAMERA_PRESETS,
  computeBearingAndDistance,
  computeTeleportPose,
  checkLandmarkProximity
} from '../v2/landmarks.js';
import {
  STORAGE_KEYS,
  createV2Store,
  safeReadJSON,
  safeWriteJSON,
  sanitizePrefs,
  sanitizePassport
} from '../v2/state.js';
import { createScalerState, setScalerMode, stepScaler } from '../v2/scaler.js';
import { computePostcardLayout, formatPostcardFilename } from '../v2/postcard.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function assertFileExists(relPath) {
  const full = path.join(ROOT, relPath);
  assert.ok(fs.existsSync(full), `Expected local asset to exist: ${relPath}`);
}

console.log('1. Checking JS syntax across assets/ and v2/ ...');
const jsFiles = [
  'assets/index-BYpiA--F.js',
  'v2/i18n.js',
  'v2/landmarks.js',
  'v2/state.js',
  'v2/scaler.js',
  'v2/postcard.js',
  'v2/companion.js'
];
for (const file of jsFiles) {
  execFileSync(process.execPath, ['--check', path.join(ROOT, file)], { stdio: 'pipe' });
}

console.log('2. Checking index.html inline scripts, external URLs, and local asset references ...');
const html = readText('index.html');
const inlineScriptRegex = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
let match;
let inlineCount = 0;
while ((match = inlineScriptRegex.exec(html)) !== null) {
  inlineCount++;
  new vm.Script(match[1]);
}

const externalHtmlUrls = html.match(/https?:\/\/[^\s"'<>]+/gi) || [];
assert.equal(externalHtmlUrls.length, 0, `Unexpected external URLs in index.html: ${externalHtmlUrls.join(', ')}`);

const refRegex = /(?:src|href)=["']([^"']+)["']/gi;
while ((match = refRegex.exec(html)) !== null) {
  const ref = match[1];
  assert.ok(!ref.startsWith('/'), `Absolute root path not allowed in index.html: ${ref}`);
  assert.ok(!/^https?:\/\//i.test(ref), `External URL not allowed in index.html: ${ref}`);
  assertFileExists(ref.replace(/^\.\//, ''));
}

console.log('3. Checking manifest.webmanifest and CSS offline relative assets ...');
const manifest = JSON.parse(readText('manifest.webmanifest'));
assert.equal(manifest.start_url, './');
for (const icon of manifest.icons) {
  assert.ok(!icon.src.startsWith('/'), `Manifest icon must be relative: ${icon.src}`);
  assertFileExists(icon.src.replace(/^\.\//, ''));
}

const baseCss = readText('assets/index-Do1JnShh.css');
assert.ok(!baseCss.includes('url(/assets/'), 'Base CSS must not contain root-relative /assets/ font URLs');
const cssFontUrls = [...baseCss.matchAll(/url\(([^)]+)\)/g)]
  .map(m => m[1].replace(/^["']|["']$/g, ''))
  .filter(u => !u.startsWith('data:'));
assert.ok(cssFontUrls.length >= 7, 'Expected local font URLs in base CSS');
for (const u of cssFontUrls) {
  assert.ok(!/^https?:\/\//i.test(u), `External URL in CSS: ${u}`);
  assertFileExists(path.join('assets', u.replace(/^\.\//, '')));
}

const v2Css = readText('v2/style.css');
assert.ok(v2Css.includes('#ui .loading .card'), 'V2 CSS must include high-contrast loading card rule');
assert.ok(v2Css.includes('#ui .title'), 'V2 CSS must include high-contrast title paper card rule');

const baseJs = readText('assets/index-BYpiA--F.js');
const nonXmlUrls = (baseJs.match(/https?:\/\/[^\s`"')<>]+/gi) || [])
  .filter(u => u !== 'http://www.w3.org/1999/xhtml');
assert.equal(nonXmlUrls.length, 0, `Unexpected external URLs in base JS: ${nonXmlUrls.join(', ')}`);
assert.ok(baseJs.includes('window.__cozyLisbon'), 'Expected minimal __cozyLisbon hook in base JS');
assert.ok(baseJs.includes('window.__cozyV2Scaler'), 'Expected minimal __cozyV2Scaler hook in base JS');

console.log('4. Checking EN / 中文 i18n dictionary alignment ...');
assert.deepEqual(SUPPORTED_LANGS, ['en', 'zh']);
const enKeys = Object.keys(STRINGS.en).sort();
const zhKeys = Object.keys(STRINGS.zh).sort();
assert.deepEqual(zhKeys, enKeys, 'ZH and EN dictionaries must have 100% identical keys');
for (const k of enKeys) {
  assert.ok(typeof STRINGS.en[k] === 'string' && STRINGS.en[k].length > 0, `Empty EN key: ${k}`);
  assert.ok(typeof STRINGS.zh[k] === 'string' && STRINGS.zh[k].length > 0, `Empty ZH key: ${k}`);
}
assert.equal(t('zh', 'passportProgress', { visited: 5, total: 44, percent: 11 }), '已打卡 5 / 44 处 (11%)');
assert.equal(t('en', 'teleportedToast', { name: 'Belém Tower' }), 'Approaching Belém Tower');

console.log('5. Checking Landmarks Passport, navigation math, and teleport presets ...');
assert.ok(LANDMARKS.length >= 44, `Expected >= 44 landmarks, got ${LANDMARKS.length}`);
for (const requiredId of ['ponte25', 'torre', 'castelo', 'cristo', 'jeronimos', 'arco', 'roca', 'pena']) {
  assert.ok(LANDMARK_MAP.has(requiredId), `Missing iconic landmark: ${requiredId}`);
}
for (const lm of LANDMARKS) {
  assert.ok(Number.isFinite(lm.x) && Number.isFinite(lm.z) && Number.isFinite(lm.r) && lm.r > 0);
  assert.ok(lm.en?.name && lm.zh?.name, `Missing bilingual names for ${lm.id}`);
  for (const preset of CAMERA_PRESETS) {
    const pose = computeTeleportPose(lm, preset.id, 15);
    assert.ok(
      Number.isFinite(pose.x) &&
      Number.isFinite(pose.y) &&
      Number.isFinite(pose.z) &&
      Number.isFinite(pose.yaw) &&
      Number.isFinite(pose.pitch) &&
      Number.isFinite(pose.fov),
      `Non-finite pose for ${lm.id}/${preset.id}`
    );
    assert.ok(pose.y >= 12 && pose.y <= 920, `Pose altitude out of bounds for ${lm.id}`);
  }
}

const navNorth = computeBearingAndDistance(0, 0, 0, 0, -1000);
assert.equal(navNorth.distanceMeters, 1000);
assert.equal(navNorth.cardinalKey, 'dirN');
assert.ok(Math.abs(navNorth.relativeRad) < 1e-6);

const navEast = computeBearingAndDistance(0, 0, 0, 1000, 0);
assert.equal(navEast.cardinalKey, 'dirE');
assert.ok(Math.abs(navEast.relativeRad - Math.PI / 2) < 1e-6);

const arcoHitsHigh = checkLandmarkProximity(0, -190, 40, LANDMARKS, {});
assert.ok(!arcoHitsHigh.includes('arco'), 'Arco should require AGL <= 26');
const arcoHitsLow = checkLandmarkProximity(0, -190, 12, LANDMARKS, {});
assert.ok(arcoHitsLow.includes('arco'), 'Arco should trigger when flying low');

console.log('6. Checking cozylisbon.v2.* storage safety & state resilience ...');
const mem = new Map();
const mockStorage = {
  getItem: k => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v))
};
assert.ok(STORAGE_KEYS.PREFS.startsWith('cozylisbon.v2.'));
assert.ok(STORAGE_KEYS.PASSPORT.startsWith('cozylisbon.v2.'));

// Corrupt JSON and throwing storage resilience
mockStorage.setItem(STORAGE_KEYS.PREFS, '{bad-json');
assert.deepEqual(safeReadJSON(STORAGE_KEYS.PREFS, { ok: true }, mockStorage), { ok: true });
assert.equal(safeWriteJSON('x', { a: 1 }, { setItem() { throw new Error('quota'); } }), false);

const sanitizedPrefs = sanitizePrefs({ lang: 'fr', qualityMode: 'ultra', postcardFrame: 'bad', showCompassHud: 123 });
assert.deepEqual(sanitizedPrefs, { lang: 'en', qualityMode: 'auto', postcardFrame: 'vintage', showCompassHud: true });

const sanitizedPassport = sanitizePassport(
  {
    visited: {
      ponte25: { firstAt: NaN, count: -5, source: 'flight' },
      fakeId: { firstAt: 1000, count: 2 }
    },
    activeTargetId: 'nonexistent',
    lastPreset: 'invalid'
  },
  new Set(LANDMARKS.map(l => l.id))
);
assert.ok(Number.isFinite(sanitizedPassport.visited.ponte25.firstAt));
assert.equal(sanitizedPassport.visited.ponte25.count, 1);
assert.equal(sanitizedPassport.visited.fakeId, undefined);
assert.equal(sanitizedPassport.activeTargetId, null);
assert.equal(sanitizedPassport.lastPreset, 'flyby');

const store = createV2Store({ landmarks: LANDMARKS, storage: mockStorage });
store.setLang('zh');
store.setQualityMode('eco60');
store.markVisited('ponte25', 'flight', 1234567);
store.syncFromGameFound({ torre: { t: 2345678 } });
assert.equal(store.getPrefs().lang, 'zh');
assert.equal(store.getPrefs().qualityMode, 'eco60');
assert.equal(store.getStats().visited, 2);
assert.equal(store.getStats().total, LANDMARKS.length);

console.log('7. Checking 60FPS Adaptive Scaler & Postcard PNG layout ...');
const scaler = createScalerState('auto');
assert.ok(scaler.maxPr <= 1.25, 'Auto scaler must cap Retina DPR <= 1.25');
const initialScale = scaler.scale;
// Simulate slow 27 FPS frames (~37ms) for 2 seconds
let scaledDown = false;
for (let i = 0; i < 60; i++) {
  if (stepScaler(scaler, 0.037)) scaledDown = true;
}
assert.ok(scaledDown, 'Scaler should step down resolution on sustained 27 FPS');
assert.ok(scaler.scale < initialScale, `Expected scale < ${initialScale}, got ${scaler.scale}`);
assert.equal(scaler.bloomOn, false, 'Bloom should auto-disable under sustained heavy load');

// Simulate fast 90 FPS frames (~11ms) for ~3 seconds to verify recovery
for (let i = 0; i < 280; i++) {
  stepScaler(scaler, 0.011);
}
assert.ok(scaler.scale >= 0.8, `Expected scale recovery >= 0.8, got ${scaler.scale}`);
assert.equal(scaler.bloomOn, true, 'Bloom should recover when FPS is comfortably high');

setScalerMode(scaler, 'eco60');
assert.equal(scaler.maxPr, 1.0);
assert.equal(scaler.bloomOn, false);

const vintageLayout = computePostcardLayout(1280, 720, 'vintage');
assert.ok(vintageLayout.outW > 1280 && vintageLayout.outH > 720 && vintageLayout.footerH > 0);
const rawLayout = computePostcardLayout(1280, 720, 'none');
assert.equal(rawLayout.outW, 1280);
assert.equal(rawLayout.outH, 720);
assert.ok(formatPostcardFilename(new Date('2026-12-01T10:00:00Z')).endsWith('.png'));

console.log('8. Checking V2 modules for safe DOM practices (no innerHTML) ...');
for (const file of ['v2/companion.js', 'v2/i18n.js', 'v2/landmarks.js', 'v2/state.js', 'v2/scaler.js', 'v2/postcard.js']) {
  const src = readText(file);
  assert.ok(!src.includes('innerHTML'), `${file} must not use innerHTML`);
  assert.ok(!src.includes('decodeURIComponent'), `${file} must not use unguarded decodeURIComponent`);
}

console.log(`ALL CHECKS PASSED (${inlineCount} inline scripts, ${jsFiles.length} JS modules, ${LANDMARKS.length} landmarks).`);
