import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

// Mock localStorage in Node before importing V2 modules
const memStore = new Map();
let throwStorage = false;
globalThis.localStorage = {
  getItem(k) { if (throwStorage) throw new Error('storage blocked'); return memStore.has(k) ? memStore.get(k) : null; },
  setItem(k, v) { if (throwStorage) throw new Error('storage blocked'); memStore.set(k, String(v)); },
  removeItem(k) { memStore.delete(k); },
  clear() { memStore.clear(); },
};

const { DICT, LANGS, getLang, setLang, toggleLang, THEME_ZH, SYMBOL_ZH, PROP_ZH, TIER_ZH, TOOL_ZH } = await import('../js/i18n.js');
const {
  QUALITY_PRESETS, QUALITY_ORDER, getQuality, setQuality, nextQuality,
  FpsMonitor, getLocalDateKey, yesterdayKey, dailyConfig, loadDailyState,
  recordDailyCompletion, SplitTracker, safeReadJSON, QUALITY_STORE, DAILY_STORE,
} = await import('../js/v2.js');
const { THEMES, THEME_IDS } = await import('../js/themes.js');
const { SYMBOL_IDS } = await import('../js/symbols.js');
const { CATALOG, TOOLS } = await import('../js/catalog.js');
const { TIERS } = await import('../js/mergepuzzle.js');
const { generate } = await import('../js/generator.js');
const { checkLevel, thingInfo } = await import('../js/manifest.js');
const { textC } = await import('../js/words.js');

let checks = 0;
const ok = (name, fn) => {
  fn();
  checks++;
  console.log(`  ✓ ${name}`);
};

console.log('Running Escape the Fable V2 verification...');

// 1. Syntax check for all JS modules & inline scripts in index.html
ok('All js/*.js pass node --check syntax validation', () => {
  const jsDir = path.join(ROOT, 'js');
  const files = fs.readdirSync(jsDir).filter((f) => f.endsWith('.js')).sort();
  assert.ok(files.length >= 20, 'Expected at least 20 js modules');
  for (const f of files) {
    execFileSync(process.execPath, ['--check', path.join(jsDir, f)], { stdio: 'pipe' });
  }
});

const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const styleCss = fs.readFileSync(path.join(ROOT, 'css', 'style.css'), 'utf8');

ok('index.html inline scripts and importmap parse cleanly', () => {
  const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m;
  let foundImportMap = false;
  while ((m = scriptRe.exec(indexHtml)) !== null) {
    const attrs = m[1] || '';
    const body = (m[2] || '').trim();
    if (/type\s*=\s*["']importmap["']/i.test(attrs)) {
      foundImportMap = true;
      const map = JSON.parse(body);
      assert.ok(map.imports && map.imports.three, 'importmap has three');
      const target = path.resolve(ROOT, map.imports.three);
      assert.ok(fs.existsSync(target), `importmap target exists: ${map.imports.three}`);
    } else if (body.length > 0) {
      new vm.Script(body);
    }
  }
  assert.ok(foundImportMap, 'importmap must be present');
});

// 2. Offline & zero-404 asset checks
ok('Zero external http(s):// URLs in index.html, css/style.css, and js/*.js', () => {
  const files = [
    path.join(ROOT, 'index.html'),
    path.join(ROOT, 'css', 'style.css'),
    ...fs.readdirSync(path.join(ROOT, 'js')).filter((f) => f.endsWith('.js')).map((f) => path.join(ROOT, 'js', f)),
  ];
  for (const fp of files) {
    const text = fs.readFileSync(fp, 'utf8').replaceAll('http://www.w3.org/2000/svg', '');
    assert.ok(!/https?:\/\//i.test(text), `External URL found in ${path.relative(ROOT, fp)}`);
  }
});

ok('All relative asset references in index.html exist locally', () => {
  const refRe = /\b(?:src|href)\s*=\s*["']([^"']+)["']/gi;
  let m;
  while ((m = refRe.exec(indexHtml)) !== null) {
    const ref = m[1];
    if (ref.startsWith('data:')) continue;
    assert.ok(!ref.startsWith('http://') && !ref.startsWith('https://'), `Unexpected external ref: ${ref}`);
    const full = path.resolve(ROOT, ref);
    assert.ok(fs.existsSync(full), `Missing local asset: ${ref}`);
  }
  assert.ok(fs.existsSync(path.join(ROOT, 'vendor', 'three.core.js')), 'vendor/three.core.js exists');
});

ok('Zero innerHTML / outerHTML / insertAdjacentHTML / html: / decodeURIComponent in js/*.js and index.html', () => {
  const files = [
    path.join(ROOT, 'index.html'),
    ...fs.readdirSync(path.join(ROOT, 'js')).filter((f) => f.endsWith('.js')).map((f) => path.join(ROOT, 'js', f)),
  ];
  for (const fp of files) {
    const text = fs.readFileSync(fp, 'utf8');
    assert.ok(!/\binnerHTML\b|\bouterHTML\b|\binsertAdjacentHTML\b|\bdecodeURIComponent\b/.test(text), `Unsafe DOM/URI API in ${path.relative(ROOT, fp)}`);
    assert.ok(!/\bhtml\s*:/.test(text), `el({ html: ... }) splice in ${path.relative(ROOT, fp)}`);
  }
});

// 3. i18n EN / 中文 alignment
ok('i18n EN and ZH dictionaries have 100% aligned keys and non-empty strings', () => {
  assert.deepEqual(LANGS, ['en', 'zh']);
  const enKeys = Object.keys(DICT.en).sort();
  const zhKeys = Object.keys(DICT.zh).sort();
  assert.deepEqual(enKeys, zhKeys, 'EN and ZH key sets must match identically');
  for (const k of enKeys) {
    assert.ok(typeof DICT.en[k] === 'string' && DICT.en[k].length > 0, `Empty EN key: ${k}`);
    assert.ok(typeof DICT.zh[k] === 'string' && DICT.zh[k].length > 0, `Empty ZH key: ${k}`);
  }
  for (const id of THEME_IDS) assert.ok(THEME_ZH[id] && THEME_ZH[id].name, `THEME_ZH missing ${id}`);
  for (const id of SYMBOL_IDS) assert.ok(SYMBOL_ZH[id], `SYMBOL_ZH missing ${id}`);
  for (const id of Object.keys(CATALOG)) assert.ok(PROP_ZH[id] && PROP_ZH[id].name, `PROP_ZH missing ${id}`);
  for (const id of Object.keys(TOOLS)) assert.ok(TOOL_ZH[id], `TOOL_ZH missing ${id}`);
  assert.equal(TIER_ZH.length, TIERS.length, 'TIER_ZH matches TIERS length');
});

ok('i18n setLang / toggleLang persists in escapefable.v2.lang and handles storage errors safely', () => {
  memStore.clear();
  setLang('zh');
  assert.equal(getLang(), 'zh');
  assert.equal(memStore.get('escapefable.v2.lang'), 'zh');
  toggleLang();
  assert.equal(getLang(), 'en');
  assert.equal(memStore.get('escapefable.v2.lang'), 'en');
  throwStorage = true;
  assert.doesNotThrow(() => setLang('zh'));
  throwStorage = false;
  setLang('en');
});

// 4. Lighting / Shadow quality & Adaptive FPS Monitor
ok('Lighting/Shadow quality presets (high 1024px, balanced 512px, fast no extra shadows) cycle & persist', () => {
  memStore.clear();
  assert.equal(getQuality(), 'balanced');
  assert.equal(QUALITY_PRESETS.high.shadowMapSize, 1024);
  assert.equal(QUALITY_PRESETS.balanced.shadowMapSize, 512);
  assert.equal(QUALITY_PRESETS.fast.castShadow, false);
  assert.equal(QUALITY_PRESETS.fast.maxExtraLights, 0);
  assert.equal(nextQuality('high'), 'balanced');
  assert.equal(nextQuality('balanced'), 'fast');
  assert.equal(nextQuality('fast'), 'high');
  setQuality('fast');
  assert.equal(memStore.get(QUALITY_STORE), 'fast');
  assert.equal(getQuality(), 'fast');
  memStore.set(QUALITY_STORE, 'invalid_tier');
  assert.equal(getQuality(), 'balanced');
});

ok('FpsMonitor scales DPR down on sustained low FPS and recovers on high FPS', () => {
  const scales = [];
  const mon = new FpsMonitor({ onScaleChange: (s) => scales.push(s) });
  // Simulate 2 low-FPS windows (~25 fps -> dt = 0.04)
  for (let w = 0; w < 2; w++) {
    for (let i = 0; i < 52; i++) mon.tick(0.04);
  }
  assert.ok(scales.length === 1 && scales[0] < 1.0, 'DPR scaled down after sustained low FPS');
  // Simulate 3 high-FPS windows (~62 fps -> dt = 0.016)
  for (let w = 0; w < 3; w++) {
    for (let i = 0; i < 130; i++) mon.tick(0.016);
  }
  assert.ok(scales.length === 2 && scales[1] === 1.0, 'DPR recovered after sustained 60 FPS');
});

// 5. Daily Seeded Escape Room & localStorage fault tolerance
ok('Daily Seeded Escape Room determinism, streak progression, best time, and corrupted storage resilience', () => {
  memStore.clear();
  const d1 = dailyConfig('2026-12-01');
  const d1Again = dailyConfig('2026-12-01');
  const d2 = dailyConfig('2026-12-02');
  assert.deepEqual(d1, d1Again, 'Same date produces identical daily config');
  assert.notEqual(d1.seed, d2.seed, 'Different dates produce distinct daily seeds');
  assert.equal(yesterdayKey('2026-12-01'), '2026-11-30');
  assert.equal(getLocalDateKey(new Date(2026, 11, 1)), '2026-12-01');

  // Corrupted JSON and invalid values in storage
  memStore.set(DAILY_STORE, '{not valid json');
  assert.deepEqual(loadDailyState(), { streak: 0, lastCompletedDate: null, bestTime: null, completedDates: {} });
  assert.equal(safeReadJSON(DAILY_STORE, null), null);
  memStore.set(DAILY_STORE, JSON.stringify({ streak: -5, bestTime: 'NaN', lastCompletedDate: 'bad', completedDates: { bad: { time: 10 } } }));
  assert.deepEqual(loadDailyState(), { streak: 0, lastCompletedDate: null, bestTime: null, completedDates: {} });

  // Streak progression
  memStore.clear();
  const r1 = recordDailyCompletion('2026-11-30', 142.5, 1, 4);
  assert.equal(r1.state.streak, 1);
  assert.equal(r1.state.bestTime, 142.5);
  assert.equal(r1.isNewToday, true);

  const r2 = recordDailyCompletion('2026-12-01', 98.2, 0, 5);
  assert.equal(r2.state.streak, 2);
  assert.equal(r2.state.bestTime, 98.2);
  assert.equal(r2.isNewBest, true);

  // Replaying same day improves today time without double-counting streak
  const r2Replay = recordDailyCompletion('2026-12-01', 90.0, 0, 5);
  assert.equal(r2Replay.state.streak, 2);
  assert.equal(r2Replay.state.bestTime, 90.0);
  assert.equal(r2Replay.isNewToday, false);

  // Skipping a day resets streak to 1 while retaining bestTime
  const r4 = recordDailyCompletion('2026-12-03', 110.0, 2, 4);
  assert.equal(r4.state.streak, 1);
  assert.equal(r4.state.bestTime, 90.0);
});

// 6. Per-Lock Split Timer & Hint Breakdown
ok('SplitTracker records per-lock splits, fastest/slowest indices, and hint breakdown', () => {
  const st = new SplitTracker();
  st.recordHint('lock', 'p2');
  st.recordHint('combine', 'p3');
  st.recordHint('merge', 'p4');
  st.recordUnlock({ propId: 'p2', propType: 'safe', lockType: 'dial', symbol: 'star' }, 30.5);
  st.recordUnlock({ propId: 'p3', propType: 'desk', lockType: 'key', symbol: 'moon' }, 50.0);
  st.recordUnlock({ propId: 'p4', propType: 'door', lockType: 'wheel', symbol: 'heart', isExit: true }, 120.0);

  const sum = st.summary();
  assert.equal(sum.splits.length, 3);
  assert.equal(sum.splits[0].splitTime, 30.5);
  assert.equal(sum.splits[0].hints, 1);
  assert.equal(sum.splits[1].splitTime, 19.5);
  assert.equal(sum.splits[2].splitTime, 70.0);
  assert.equal(sum.fastestIdx, 1);
  assert.equal(sum.slowestIdx, 2);
  assert.equal(sum.hints.total, 3);
  assert.equal(sum.hints.byKind.lock, 1);
  assert.equal(sum.hints.byKind.combine, 1);
  assert.equal(sum.hints.byKind.merge, 1);
});

// 7. Generator + Solver + Bilingual clue formatting end-to-end
ok('Daily & randomized levels generate, solve 100%, and format clues cleanly in EN and ZH', () => {
  const cfg = dailyConfig('2026-12-01');
  const levels = [
    generate({ seed: cfg.seed, theme: cfg.theme, difficulty: cfg.difficulty }),
    generate({ seed: 246810, difficulty: 'easy' }),
    generate({ seed: 135791, difficulty: 'hard' }),
  ];
  for (const lvl of levels) {
    const res = checkLevel(lvl);
    assert.equal(res.ok, true, `Level ${lvl.name} solvable: ${res.errors.join('; ')}`);
    for (const lang of ['en', 'zh']) {
      setLang(lang);
      for (const th of lvl.things) {
        const info = thingInfo(lvl, th);
        assert.ok(info && info.name && Array.isArray(info.lines) && info.lines.length > 0);
      }
    }
  }
  setLang('zh');
  assert.ok(textC({ t: 'has', l: 'A' }).includes('A'));
  setLang('en');
  assert.ok(textC({ t: 'has', l: 'A' }).includes('letter A'));
});

// 8. Source wiring checks for visibilitychange, touch overlay, and V2 hooks
ok('main.js, game.js, player.js, and world.js wire visibilitychange, quality toggle, and touch controls', () => {
  const mainJs = fs.readFileSync(path.join(ROOT, 'js', 'main.js'), 'utf8');
  const gameJs = fs.readFileSync(path.join(ROOT, 'js', 'game.js'), 'utf8');
  const playerJs = fs.readFileSync(path.join(ROOT, 'js', 'player.js'), 'utf8');
  const worldJs = fs.readFileSync(path.join(ROOT, 'js', 'world.js'), 'utf8');
  assert.ok(mainJs.includes('visibilitychange') && mainJs.includes('pauseAudio') && mainJs.includes('resumeAudio'));
  assert.ok(gameJs.includes('touch-stick') && gameJs.includes('btn-touch-interact') && gameJs.includes('SplitTracker'));
  assert.ok(playerJs.includes('setVirtualMove') && playerJs.includes('lookBy'));
  assert.ok(worldJs.includes('applyQuality') && worldJs.includes('shadowMapSize'));
  assert.ok(styleCss.includes('#touch-stick') && styleCss.includes('.split-table'));
});

console.log(`All ${checks} verification checks passed!`);
