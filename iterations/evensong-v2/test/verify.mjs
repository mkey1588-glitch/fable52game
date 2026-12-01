import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function walkFiles(dir, predicate) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full, predicate));
    else if (predicate(full)) out.push(full);
  }
  return out;
}

// 1. HTML & JS Syntax Verification
const htmlPath = path.join(ROOT, 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');

const scriptRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
let match;
let inlineCount = 0;
while ((match = scriptRegex.exec(html)) !== null) {
  const attrs = match[1] || '';
  const body = (match[2] || '').trim();
  if (/type\s*=\s*["']importmap["']/i.test(attrs)) {
    const map = JSON.parse(body);
    assert.ok(map.imports && map.imports.three, 'importmap must define three');
    const threeTarget = path.join(ROOT, map.imports.three);
    assert.ok(fs.existsSync(threeTarget), `importmap target missing: ${map.imports.three}`);
  } else if (body) {
    inlineCount++;
    new vm.Script(body, { filename: 'index.html#inline-script' });
  }
}

const jsFiles = [
  ...walkFiles(path.join(ROOT, 'src'), (f) => f.endsWith('.js')),
  ...walkFiles(path.join(ROOT, 'vendor'), (f) => f.endsWith('.js')),
];
assert.ok(jsFiles.length >= 90, `Expected >= 90 JS files, got ${jsFiles.length}`);
for (const file of jsFiles) {
  execFileSync(process.execPath, ['--check', file]);
}

// 2. 100% Offline & Local Asset Integrity
assert.ok(!/https?:\/\//i.test(html), 'index.html must not contain any http(s):// external URLs');
const manifestPath = path.join(ROOT, 'site.webmanifest');
const manifestText = fs.readFileSync(manifestPath, 'utf8');
assert.ok(!/https?:\/\//i.test(manifestText), 'site.webmanifest must not contain external URLs');
const webManifest = JSON.parse(manifestText);
for (const icon of webManifest.icons || []) {
  const iconPath = path.join(ROOT, icon.src);
  assert.ok(fs.existsSync(iconPath), `Manifest icon missing: ${icon.src}`);
}

const htmlRefs = [];
for (const m of html.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/gi)) {
  const ref = m[1].split('?')[0].split('#')[0];
  if (ref && !ref.startsWith('data:')) htmlRefs.push(ref);
}
for (const ref of htmlRefs) {
  assert.ok(!/^https?:\/\//i.test(ref), `External HTML ref forbidden: ${ref}`);
  assert.ok(fs.existsSync(path.join(ROOT, ref)), `HTML referenced local asset missing: ${ref}`);
}

for (const file of walkFiles(path.join(ROOT, 'src'), (f) => f.endsWith('.js'))) {
  const srcText = fs.readFileSync(file, 'utf8');
  assert.ok(!/https?:\/\//i.test(srcText), `External URL found in ${path.relative(ROOT, file)}`);
  const assetRefs = srcText.match(/assets\/[a-zA-Z0-9_.\-\/]+\.(glb|gltf|webp|png|jpg|ogg|m4a|json|svg|woff2)/g) || [];
  for (const ref of assetRefs) {
    assert.ok(fs.existsSync(path.join(ROOT, ref)), `Asset missing (${path.relative(ROOT, file)}): ${ref}`);
  }
}

// 3. Bilingual i18n Alignment
const i18n = await import('../src/core/i18n.js');
const enKeys = Object.keys(i18n.DICT.en).sort();
const zhKeys = Object.keys(i18n.DICT.zh).sort();
assert.deepEqual(enKeys, zhKeys, 'EN and ZH i18n dictionaries must have identical keys');
for (const k of enKeys) {
  assert.ok(typeof i18n.DICT.en[k] === 'string' && i18n.DICT.en[k].length > 0, `Empty EN translation for ${k}`);
  assert.ok(typeof i18n.DICT.zh[k] === 'string' && i18n.DICT.zh[k].length > 0, `Empty ZH translation for ${k}`);
}
for (const lineKey of ['cantor_intro', 'cantor_phase', 'cantor_end', 'voice_save', 'voice_fries', 'king_intro', 'king_phase', 'king_end']) {
  assert.notEqual(i18n.subtitleText('en', lineKey), i18n.subtitleText('zh', lineKey), `Subtitle ${lineKey} must be localized`);
}
assert.notEqual(i18n.bossDisplayName('en', 'choir'), i18n.bossDisplayName('zh', 'choir'));
assert.notEqual(i18n.bossDisplayName('en', 'briar'), i18n.bossDisplayName('zh', 'briar'));

// 4. V2 State, Modifiers, Parry Window, Telemetry, S/A/B/C Ranking & Storage Resilience
const v2 = await import('../src/core/v2state.js');
assert.equal(v2.STORAGE_SETTINGS_KEY, 'evensong.v2.settings');
assert.equal(v2.STORAGE_STATS_KEY, 'evensong.v2.stats');

assert.equal(v2.isRescueEnabled('pilgrim', { noRescue: false }), true);
assert.equal(v2.isRescueEnabled('hardcore', { noRescue: false }), false);
assert.equal(v2.isRescueEnabled('pilgrim', { noRescue: true }), false);

assert.equal(v2.parryWindowFor({ doubleParry: false }), v2.PARRY_WINDOW_BASE);
assert.equal(v2.parryWindowFor({ doubleParry: true }), v2.PARRY_WINDOW_DOUBLE);
assert.equal(v2.PARRY_WINDOW_DOUBLE, v2.PARRY_WINDOW_BASE * 2);

const accel = v2.effectiveRules({ health: 130, rest: 1.3, quick: 1, punish: 0 }, {
  challengeMode: 'hardcore',
  modifiers: { doubleParry: false, noRescue: true, acceleratedAggression: true },
});
assert.ok(accel.rest < 1.3, 'acceleratedAggression should shorten boss rest');
assert.ok(accel.quick > 1, 'acceleratedAggression should speed up boss phase2 windups');
assert.ok(accel.punish >= 1.4, 'acceleratedAggression should enable heal punish');
assert.equal(accel.rescueEnabled, false);

const rankS = v2.computeRank({ elapsedTime: 78.4, hitsTaken: 1, parriesLanded: 4, rescueCount: 0, challengeMode: 'hardcore', modifiers: { noRescue: true } });
assert.equal(rankS.rank, 'S');
const rankA = v2.computeRank({ elapsedTime: 110, hitsTaken: 3, parriesLanded: 1, rescueCount: 0, challengeMode: 'pilgrim', modifiers: {} });
assert.equal(rankA.rank, 'A');
const rankB = v2.computeRank({ elapsedTime: 130, hitsTaken: 2, parriesLanded: 0, rescueCount: 1, challengeMode: 'pilgrim', modifiers: {} });
assert.equal(rankB.rank, 'B');
const rankC = v2.computeRank({ elapsedTime: 220, hitsTaken: 10, parriesLanded: 0, rescueCount: 2, challengeMode: 'pilgrim', modifiers: {} });
assert.equal(rankC.rank, 'C');

// Mock localStorage & corrupt JSON handling
function makeMockStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
  };
}
const corruptStorage = makeMockStorage({ [v2.STORAGE_STATS_KEY]: '{not-valid-json' });
const fallbackStats = v2.readStats(corruptStorage);
assert.equal(fallbackStats.totalClears, 0);
assert.equal(fallbackStats.bestRank, null);

const nanStats = v2.sanitizeStats({ totalClears: NaN, bestTimeSec: Infinity, bestRank: 'Z', recentRuns: [{ rank: 'S', clearTime: NaN }] });
assert.equal(nanStats.totalClears, 0);
assert.equal(nanStats.bestTimeSec, null);
assert.equal(nanStats.bestRank, null);
assert.equal(nanStats.recentRuns[0].clearTime, 0);

const memStorage = makeMockStorage();
const rec1 = v2.recordVictory({ chapterId: 'choir', elapsedTime: 95.2, hitsTaken: 3, parriesLanded: 2, rescueCount: 0, challengeMode: 'pilgrim', modifiers: {} }, memStorage);
assert.equal(rec1.rank, 'A');
assert.equal(rec1.isNewBest, true);
assert.equal(rec1.stats.totalClears, 1);

const rec2 = v2.recordVictory({ chapterId: 'choir', elapsedTime: 65.0, hitsTaken: 0, parriesLanded: 5, rescueCount: 0, challengeMode: 'hardcore', modifiers: { acceleratedAggression: true } }, memStorage);
assert.equal(rec2.rank, 'S');
assert.equal(rec2.isNewBest, true);
assert.equal(rec2.stats.bestRank, 'S');
assert.equal(rec2.stats.totalClears, 2);
assert.equal(rec2.stats.bestByChapter.choir.clears, 2);

// 5. Core Loop & Bus checks
const { Loop } = await import('../src/core/loop.js');
const { Bus } = await import('../src/core/events.js');
let stepped = 0;
const loop = new Loop({ step: () => { stepped++; }, frame: () => {} });
loop.advance(1 / 30);
assert.equal(stepped, 2, 'Loop should advance 2 fixed steps for 1/30s');
loop.stop();

const bus = new Bus();
let heard = 0;
const off = bus.on('parry', (d) => { heard += d.ok ? 1 : 0; });
bus.emit('parry', { ok: true });
off();
bus.emit('parry', { ok: true });
assert.equal(heard, 1);

// 6. Structural V2 integration checks across key modules
const gameSrc = fs.readFileSync(path.join(ROOT, 'src/game.js'), 'utf8');
const audioSrc = fs.readFileSync(path.join(ROOT, 'src/audio/audio.js'), 'utf8');
const playerSrc = fs.readFileSync(path.join(ROOT, 'src/chars/player.js'), 'utf8');
const uiSrc = fs.readFileSync(path.join(ROOT, 'src/ui/ui.js'), 'utf8');
const menusSrc = fs.readFileSync(path.join(ROOT, 'src/ui/menus.js'), 'utf8');

assert.ok(gameSrc.includes("visibilitychange"), 'game.js must listen for visibilitychange');
assert.ok(audioSrc.includes("visibilitychange") && audioSrc.includes("suspend()"), 'audio.js must suspend AudioContext on visibilitychange');
assert.ok(gameSrc.includes("playTrial") && gameSrc.includes("recordVictory"), 'game.js must wire Boss Trial and Post-Battle Telemetry Debrief');
assert.ok(playerSrc.includes("hit.parried = true") && playerSrc.includes("bus.emit('parry'"), 'player.js must implement timed parry');
assert.ok(uiSrc.includes("STORAGE_SETTINGS_KEY") && uiSrc.includes("evs-load-meta"), 'ui.js must use STORAGE_SETTINGS_KEY (evensong.v2.settings) and explicit loading progress indicator');
assert.ok(menusSrc.includes("evs-trial") && menusSrc.includes("evs-debrief"), 'menus.js must render Boss Trial and Debrief screens');

console.log(JSON.stringify({
  ok: true,
  jsChecked: jsFiles.length,
  inlineScriptsChecked: inlineCount,
  i18nKeys: enKeys.length,
  v2TestsPassed: true,
}));
