import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { registerHooks } from 'node:module';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'three') {
      return {
        shortCircuit: true,
        url: pathToFileURL(path.join(ROOT, 'vendor/three/three.module.js')).href,
      };
    }
    return nextResolve(specifier, context);
  },
});

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    clear: () => map.clear(),
    dump: () => Object.fromEntries(map),
  };
}

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log(`  ✓ ${name}`);
}

async function main() {
  console.log('Running Boo-mas V2 verification...');

  const html = read('index.html');
  const css = read('css/style.css');

  // 1. Inline <script> syntax validation via vm.Script
  check('Inline <script> blocks in index.html parse cleanly', () => {
    const scripts = [...html.matchAll(/<script(?:\s+([^>]*))?>([\s\S]*?)<\/script>/gi)];
    assert.ok(scripts.length >= 2, 'Expected importmap and inline script');
    for (const [, attrs = '', body] of scripts) {
      if (/type\s*=\s*["']importmap["']/i.test(attrs)) {
        const parsed = JSON.parse(body);
        assert.ok(parsed.imports && parsed.imports.three, 'Importmap must define three');
        const threePath = path.join(ROOT, parsed.imports.three);
        assert.ok(fs.existsSync(threePath), `Missing importmap target: ${parsed.imports.three}`);
        continue;
      }
      if (/src\s*=/.test(attrs)) continue;
      new vm.Script(body, { filename: 'index.html:inline' });
    }
  });

  // 2. Syntax check all local src/*.js files
  const srcFiles = fs.readdirSync(path.join(ROOT, 'src')).filter((f) => f.endsWith('.js')).sort();
  check(`All ${srcFiles.length} src/*.js modules pass node --check`, () => {
    for (const f of srcFiles) {
      const full = path.join(ROOT, 'src', f);
      const res = spawnSync(process.execPath, ['--check', full], { encoding: 'utf8' });
      assert.equal(res.status, 0, `Syntax error in src/${f}: ${res.stderr}`);
    }
  });

  // 3. Zero external HTTP(S) CDN / script / link references & zero innerHTML usage
  check('Zero external http(s) URLs in HTML, CSS, and src/*.js', () => {
    const files = ['index.html', 'css/style.css', ...srcFiles.map((f) => `src/${f}`)];
    for (const rel of files) {
      const text = read(rel);
      const matches = text.match(/https?:\/\/[^\s"'`)>]+/gi) || [];
      for (const u of matches) {
        assert.ok(u.startsWith('http://www.w3.org/2000/svg'), `Disallowed external URL in ${rel}: ${u}`);
      }
    }
  });

  check('Zero innerHTML assignments in index.html and src/*.js', () => {
    const files = ['index.html', ...srcFiles.map((f) => `src/${f}`)];
    for (const rel of files) {
      const text = read(rel);
      assert.equal(/\.innerHTML\s*=/.test(text), false, `Found innerHTML assignment in ${rel}`);
    }
  });

  // 4. Relative local assets in HTML and CSS exist
  check('All relative local asset references exist on disk', () => {
    const htmlRefs = [...html.matchAll(/(?:href|src)\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]);
    for (const ref of htmlRefs) {
      if (!ref || ref.startsWith('data:') || ref.startsWith('#')) continue;
      assert.ok(fs.existsSync(path.join(ROOT, ref)), `Missing HTML relative asset: ${ref}`);
    }
    const cssRefs = [...css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)].map((m) => m[1]);
    for (const ref of cssRefs) {
      if (!ref || ref.startsWith('data:')) continue;
      const resolved = path.resolve(path.join(ROOT, 'css'), ref);
      assert.ok(fs.existsSync(resolved), `Missing CSS relative asset: ${ref}`);
    }
  });

  // 5. Bilingual EN / 中文 i18n key & placeholder alignment
  const i18n = await import('../src/i18n.js');
  check('I18N.en and I18N.zh keys and {placeholders} are 100% aligned', () => {
    const enKeys = Object.keys(i18n.I18N.en).sort();
    const zhKeys = Object.keys(i18n.I18N.zh).sort();
    assert.deepEqual(zhKeys, enKeys, 'Mismatch between EN and ZH i18n keys');
    for (const k of enKeys) {
      const enVal = i18n.I18N.en[k];
      const zhVal = i18n.I18N.zh[k];
      assert.equal(typeof enVal, 'string');
      assert.equal(typeof zhVal, 'string');
      if (k !== 'weatherNote_flurries') {
        assert.ok(enVal.length > 0, `Empty EN string for ${k}`);
        assert.ok(zhVal.length > 0, `Empty ZH string for ${k}`);
      }
      const enPh = (enVal.match(/\{[^}]+\}/g) || []).sort();
      const zhPh = (zhVal.match(/\{[^}]+\}/g) || []).sort();
      assert.deepEqual(zhPh, enPh, `Placeholder mismatch for key "${k}"`);
    }
  });

  // 6. V2 State: AutoQualityScaler, FixedStepAccumulator, Daily Seed, Unlocks, and localStorage resilience
  const v2 = await import('../src/v2state.js');
  check('AutoQualityScaler drops high -> med -> low when sustained FPS < 50', () => {
    const scaler = new v2.AutoQualityScaler({ initialTier: 'high', thresholdFps: 50, sampleFrames: 30, cooldownSec: 0 });
    for (let i = 0; i < 30; i++) {
      const d = scaler.record(1 / 60);
      assert.equal(d, null);
    }
    assert.equal(scaler.tier, 'high');

    let dropped1 = null;
    for (let i = 0; i < 30; i++) dropped1 = scaler.record(1 / 40) || dropped1;
    assert.equal(dropped1, 'med');
    assert.equal(scaler.tier, 'med');

    let dropped2 = null;
    for (let i = 0; i < 30; i++) dropped2 = scaler.record(1 / 38) || dropped2;
    assert.equal(dropped2, 'low');
    assert.equal(scaler.tier, 'low');
  });

  check('FixedStepAccumulator clamps rawDt <= 0.05 and caps substeps <= 5 at 60Hz', () => {
    const acc = new v2.FixedStepAccumulator(1 / 60, 0.05, 5);
    let stepsTotal = 0;
    const r1 = acc.advance(0.05, () => { stepsTotal++; });
    assert.equal(r1.clampedDt, 0.05);
    assert.equal(r1.steps, 3); // 0.05 / (1/60) = 3

    const r2 = acc.advance(2.5, () => { stepsTotal++; });
    assert.equal(r2.clampedDt, 0.05);
    assert.ok(r2.steps <= 5, 'Substeps must be capped <= 5');
    assert.equal(stepsTotal, 6);
  });

  check('localStorage corruption resilience for boomas.v2.* keys', () => {
    const badStorage = createMemoryStorage({
      [v2.V2_KEYS.best]: 'not-a-number',
      [v2.V2_KEYS.quality]: 'ultra-bogus',
      [v2.V2_KEYS.skin]: 'nonexistent',
      [v2.V2_KEYS.palette]: 'nonexistent',
      [v2.V2_KEYS.stats]: '{broken json',
      [v2.V2_KEYS.daily]: '[]',
      [v2.V2_KEYS.history]: '{"bad":1}',
    });
    assert.equal(v2.loadBestScore(badStorage), 0);
    assert.equal(v2.loadQualityMode(badStorage), 'auto');
    const stats = v2.loadStats(badStorage);
    assert.equal(stats.bestScore, 0);
    assert.equal(stats.bestNight, 1);
    assert.equal(v2.loadSelectedSkin(stats, badStorage), 'classic');
    assert.equal(v2.loadSelectedPalette(stats, badStorage), 'classic');
    assert.deepEqual(v2.loadDailyRecords(badStorage), {});
    assert.deepEqual(v2.loadHistory(badStorage), []);
  });

  check('Daily Seed mode, leaderboard history & skin/palette milestone unlocks work end-to-end', () => {
    const store = createMemoryStorage();
    const dateKey = '2026-12-01';
    const seed = v2.getDailySeed(dateKey);
    assert.equal(seed, 'daily-2026-12-01');

    const res = v2.recordNightResult({
      mode: 'daily',
      dateKey,
      seed,
      night: 1,
      score: 13500,
      spirit: 1,
      stars: 3,
      win: true,
      elapsed: 112.4,
      loops: 14,
      wrapped: 4,
      skin: 'classic',
      palette: 'classic',
    }, store);

    assert.equal(res.stats.bestScore, 13500);
    assert.equal(res.stats.wins, 1);
    assert.equal(res.stats.fastestClearSec, 112.4);
    assert.ok(res.newlyUnlockedSkins.some((s) => s.id === 'starlight'), 'Should unlock starlight skin');
    assert.ok(res.newlyUnlockedSkins.some((s) => s.id === 'aurora'), 'Should unlock aurora skin');
    assert.ok(res.newlyUnlockedPalettes.some((p) => p.id === 'golden'), 'Should unlock golden palette');

    const daily = v2.loadDailyRecords(store);
    assert.equal(daily[dateKey].bestScore, 13500);
    assert.equal(daily[dateKey].fastestClearSec, 112.4);

    const hist = v2.loadHistory(store);
    assert.equal(hist.length, 1);
    assert.equal(hist[0].mode, 'daily');
    assert.equal(hist[0].score, 13500);
  });

  // 7. setRichText safe DOM builder & Config / spherical loop math
  check('setRichText builds safe DOM nodes and treats unknown markup as literal text', () => {
    const makeEl = (tag) => ({
      tagName: tag.toUpperCase(),
      children: [],
      appendChild(c) { this.children.push(c); return c; },
      replaceChildren(...nodes) { this.children = nodes; },
    });
    const prevDoc = globalThis.document;
    globalThis.document = {
      createElement: (tag) => makeEl(tag),
      createTextNode: (text) => ({ nodeType: 3, textContent: String(text) }),
    };
    try {
      const root = makeEl('div');
      i18n.setRichText(root, 'Hello <b>Boo</b> <kbd>Space</kbd> <script>alert(1)</script>');
      assert.equal(root.children.length, 5);
      assert.equal(root.children[1].tagName, 'B');
      assert.equal(root.children[1].children[0].textContent, 'Boo');
      assert.equal(root.children[3].tagName, 'KBD');
      assert.equal(root.children[4].nodeType, 3);
      assert.ok(root.children[4].textContent.includes('<script>alert(1)</script>'));
    } finally {
      globalThis.document = prevDoc;
    }
  });

  const cfgMod = await import('../src/config.js');
  const utilsMod = await import('../src/utils.js');
  const THREE = await import('three');
  check('applyBulbPalette updates CFG.bulbColors and spherical loop math classifies interior points', () => {
    const pal = v2.getPalette('nordic');
    cfgMod.applyBulbPalette(pal.hdr);
    assert.deepEqual(cfgMod.CFG.bulbColors[0], pal.hdr[0]);

    const square = [
      { x: -1, y: -1 },
      { x: 1, y: -1 },
      { x: 1, y: 1 },
      { x: -1, y: 1 },
    ];
    assert.equal(utilsMod.pointInPoly(0, 0, square), true);
    assert.equal(utilsMod.pointInPoly(1.5, 0, square), false);
    assert.equal(Math.abs(utilsMod.polyArea(square)), 4);

    // Gnomonic + great-circle intersection test on unit sphere
    const a = new THREE.Vector3(0, 1, -0.2).normalize();
    const b = new THREE.Vector3(0, 1, 0.2).normalize();
    const c = new THREE.Vector3(-0.2, 1, 0).normalize();
    const d = new THREE.Vector3(0.2, 1, 0).normalize();
    const hit = new THREE.Vector3();
    assert.equal(utilsMod.arcIntersect(a, b, c, d, hit), true);
    assert.ok(hit.y > 0.99);

    const params = cfgMod.nightParams(2, 'daily-2026-12-01');
    assert.ok(params.radius > 30);
    assert.ok(params.humbugCap >= 3);
  });

  console.log(`\nALL ${passed} VERIFICATION CHECKS PASSED.`);
}

main().catch((err) => {
  console.error('\nVERIFICATION FAILED:', err);
  process.exit(1);
});
