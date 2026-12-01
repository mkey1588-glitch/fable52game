import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);

let passed = 0;
function check(name, fn) {
  try {
    fn();
    passed++;
    console.log(`PASS: ${name}`);
  } catch (err) {
    console.error(`FAIL: ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

const indexPath = path.join(ROOT, 'index.html');
const corePath = path.join(ROOT, 'v2', 'core.js');
const html = fs.readFileSync(indexPath, 'utf8');
const coreSrc = fs.readFileSync(corePath, 'utf8');

// 1. Script & JS syntax validation
check('All inline <script> blocks in index.html and v2/core.js parse cleanly', () => {
  new vm.Script(coreSrc, { filename: 'v2/core.js' });
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m;
  let count = 0;
  while ((m = re.exec(html)) !== null) {
    count++;
    const code = m[2];
    if (code.trim()) {
      new vm.Script(code, { filename: `index-inline-${count}.js` });
    }
  }
  assert.ok(count >= 3, `Expected at least 3 script tags, got ${count}`);
});

// 2. Offline & zero-external-URL checks
check('Zero external CDN/URLs and all local relative assets exist', () => {
  const forbidden = [
    /discourse\.threejs\.org/i,
    /fonts\.googleapis\.com/i,
    /fonts\.gstatic\.com/i,
    /guscastillo\.com/i,
    /gus-pulse\.vercel\.app/i,
    /unpkg\.com/i,
    /jsdelivr\.net/i,
    /cdnjs\.cloudflare\.com/i
  ];
  for (const rx of forbidden) {
    assert.equal(rx.test(html), false, `Forbidden reference matched ${rx} in index.html`);
    assert.equal(rx.test(coreSrc), false, `Forbidden reference matched ${rx} in v2/core.js`);
  }

  // Check <script src> and <link href>
  const attrRe = /<(?:script|link)\b[^>]*\b(?:src|href)=["']([^"']+)["'][^>]*>/gi;
  let m;
  while ((m = attrRe.exec(html)) !== null) {
    const ref = m[1];
    if (ref.startsWith('data:')) continue;
    assert.equal(/^https?:\/\//i.test(ref), false, `External script/link URL found: ${ref}`);
    const resolved = path.resolve(ROOT, ref);
    assert.equal(fs.existsSync(resolved), true, `Missing local asset: ${ref}`);
  }

  // Check any remaining http(s):// in HTML (allow only standard XHTML/SVG XML namespaces)
  const urls = html.match(/https?:\/\/[^\s"'`)<>]+/gi) || [];
  const nonNs = urls.filter((u) => !u.startsWith('http://www.w3.org/1999/xhtml') && !u.startsWith('http://www.w3.org/2000/svg'));
  assert.deepEqual(nonNs, [], `Unexpected external URLs found: ${nonNs.join(', ')}`);

  // Ensure unused 'audio/' path probe is gone
  assert.equal(/new SH\.Audio\(['"]audio\//.test(html), false, 'Unused audio/ probe should be removed');
});

// 3. P0/P1 DOM & code safety checks
check('P0/P1 DOM hooks, visibilitychange, curtain, safe textContent, and pinehollow.v2 namespace', () => {
  assert.equal(html.includes('visibilitychange'), true, 'Missing document.visibilitychange handler');
  assert.equal(html.includes('audio.setPaused'), true, 'Missing audio.setPaused call');
  assert.equal(html.includes('id="curtain"'), true, 'Missing smooth fade-in curtain');
  assert.equal(html.includes('id="v2-env-dock"'), true, 'Missing Time-of-Day & Snowfall dock');
  assert.equal(html.includes('id="v2-roster"'), true, 'Missing Resident Skier Roster panel');
  assert.equal(html.includes('id="v2-postcard-btn"'), true, 'Missing Postcard PNG export button');
  assert.equal(html.includes('id="v2-lang-btn"'), true, 'Missing EN/中文 toggle button');
  assert.equal(coreSrc.includes('pinehollow.v2.settings'), true, 'Missing pinehollow.v2.* storage key');

  // Ensure custom business code (after line 200 where Three.js bundle ends) never writes .innerHTML
  const lines = html.split('\n');
  const appCode = lines.slice(180).join('\n');
  assert.equal(/\.innerHTML\s*=/.test(appCode), false, 'Business code must not use innerHTML');
  assert.equal(/decodeURIComponent\s*\(/.test(appCode), false, 'Business code should not use raw decodeURIComponent');
});

// 4. v2/core.js i18n alignment & logic tests (loaded in a clean sandbox like browser <script>)
const v2Box = { globalThis: null };
v2Box.globalThis = v2Box;
vm.createContext(v2Box);
vm.runInContext(coreSrc, v2Box, { filename: 'v2/core.js' });
const V2 = v2Box.SH_V2;

function collectKeys(obj, prefix = '') {
  const out = [];
  for (const k of Object.keys(obj).sort()) {
    const p = prefix ? `${prefix}.${k}` : k;
    const v = obj[k];
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      out.push(...collectKeys(v, p));
    } else {
      assert.equal(typeof v, 'string', `Expected string at ${p}`);
      assert.ok(v.length > 0, `Empty string at ${p}`);
      out.push(p);
    }
  }
  return out;
}

check('ZH/EN i18n dictionaries are 100% key-aligned with non-empty strings', () => {
  const enKeys = collectKeys(V2.I18N.en);
  const zhKeys = collectKeys(V2.I18N.zh);
  assert.deepEqual(enKeys, zhKeys);
  assert.ok(enKeys.length >= 60, `Expected rich dictionary, found ${enKeys.length} keys`);
});

check('localStorage loadSettings/saveSettings tolerate invalid JSON, bad values, and storage errors', () => {
  const badStore = {
    getItem() { return '{not-valid-json'; },
    setItem() { throw new Error('quota exceeded'); }
  };
  const def = V2.loadSettings(badStore);
  assert.deepEqual(def, V2.defaultSettings());
  assert.equal(V2.saveSettings(def, badStore), false);

  const mem = new Map();
  const mockStore = {
    getItem: (k) => mem.get(k) ?? null,
    setItem: (k, v) => mem.set(k, v)
  };
  const weird = V2.sanitizeSettings({
    lang: 'fr',
    todPreset: 'midnight',
    todCustom: NaN,
    snowPreset: 'hail',
    dockOpen: 'yes',
    rosterOpen: true
  });
  assert.equal(weird.lang, 'en');
  assert.equal(weird.todPreset, 'auto');
  assert.equal(weird.todCustom, null);
  assert.equal(weird.snowPreset, 'steady');
  assert.equal(weird.dockOpen, true);
  assert.equal(weird.rosterOpen, true);

  assert.equal(V2.saveSettings({ lang: 'zh', todPreset: 'golden', todCustom: 0.635, snowPreset: 'blizzard', dockOpen: false, rosterOpen: true }, mockStore), true);
  const loaded = V2.loadSettings(mockStore);
  assert.equal(loaded.lang, 'zh');
  assert.equal(loaded.todPreset, 'golden');
  assert.equal(loaded.snowPreset, 'blizzard');
  assert.equal(loaded.dockOpen, false);
  assert.equal(loaded.rosterOpen, true);
});

check('Time-of-day circular transition, follow-cam damping, quality hysteresis, and postcard metadata', () => {
  // Wrap across 1.0 -> 0.0 shortest arc (0.95 to 0.055 should go forward past 0, not backward through noon)
  const step1 = V2.stepTodTransition(0.95, 0.055, 0.1, 3.0);
  assert.ok(step1.value > 0.95 || step1.value < 0.06, `Expected shortest arc forward, got ${step1.value}`);

  // Follow-cam damping & zoom clamp
  const fv = V2.computeFollowView({ x: 0, y: 0, z: 0, h: 120 }, { x: 20, y: 10, z: -30 }, 0.1);
  assert.ok(fv.x > 0 && fv.y > 0 && fv.z < 0);
  assert.equal(fv.h, 64);

  // Adaptive quality hysteresis
  const qc = V2.createQualityController();
  assert.equal(qc.tier.key, 'high');
  qc.recordWindow(20);
  assert.equal(qc.tier.key, 'high'); // 1 low window should not drop immediately
  qc.recordWindow(20);
  assert.equal(qc.tier.key, 'balanced');
  qc.recordWindow(22);
  qc.recordWindow(21);
  assert.equal(qc.tier.key, 'eco');
  for (let i = 0; i < 4; i++) qc.recordWindow(58);
  assert.equal(qc.tier.key, 'balanced');

  const metaZh = V2.formatPostcardMeta({ todPreset: 'night', snowPreset: 'blizzard', followRegKey: 'rosa', lang: 'zh' });
  assert.equal(metaZh.filename, 'pine-hollow-postcard-night.png');
  assert.ok(metaZh.subtitle.includes('夜场灯光'));
  assert.ok(metaZh.subtitle.includes('鹅毛大雪'));
  assert.ok(metaZh.subtitle.includes('罗莎'));
});

// 5. Run the actual Pine Hollow simulation + director inside Node VM and test V2 integration
check('Live simulation (a00..a08) + Director + V2 bilingual regularLine & captions run cleanly in Node', () => {
  const lines = html.split('\n');
  const simStart = lines.findIndex((l) => l.includes('// ---- a00_config.js'));
  const simEnd = lines.findIndex((l) => l.includes('// ---- r10_core.js'));
  assert.ok(simStart > 0 && simEnd > simStart, 'Could not locate simulation block a00..a08');

  const simLines = lines.slice(simStart, simEnd);
  simLines[0] = simLines[0].replace(/^<script>/, '');
  const simCode = simLines.join('\n');
  const sandbox = {
    globalThis: null,
    console: console,
    Math: Math,
    Float32Array: Float32Array,
    Uint8Array: Uint8Array,
    Set: Set,
    Map: Map
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(coreSrc, sandbox, { filename: 'v2/core.js' });
  vm.runInContext(simCode, sandbox, { filename: 'sim-a00-a08.js' });

  const SH = sandbox.SH;
  const SV2 = sandbox.SH_V2;
  const world = new SH.World();
  const director = new SH.Director(world);

  for (let i = 0; i < 180; i++) {
    world.step();
    director.step(SH.CONFIG.dt);
    world.events.length = 0;
  }

  assert.equal(world.regulars.length, 7, 'Expected 7 resident regulars');
  const keys = world.regulars.map((r) => r.reg.key);
  for (const k of SV2.RESIDENT_KEYS) {
    assert.equal(keys.includes(k), true, `Missing resident key: ${k}`);
  }

  for (const p of world.regulars) {
    const lineEn = SV2.formatRegularLine(p, 'en');
    const lineZh = SV2.formatRegularLine(p, 'zh');
    assert.ok(lineEn.length > 3, `Empty EN regularLine for ${p.reg.key}`);
    assert.ok(lineZh.length > 3, `Empty ZH regularLine for ${p.reg.key}`);
  }

  // Verify every story captionKey resolves cleanly without leftover {placeholders}
  const cands = director.candidates();
  assert.ok(cands.length > 0, 'Expected director candidates during simulation');
  for (const c of cands) {
    const enCap = SV2.formatCaption(c, 'en');
    const zhCap = SV2.formatCaption(c, 'zh');
    assert.ok(enCap.length > 0 && !/\{[a-z]+\}/i.test(enCap), `Bad EN caption: ${enCap}`);
    assert.ok(zhCap.length > 0 && !/\{[a-z]+\}/i.test(zhCap), `Bad ZH caption: ${zhCap}`);
  }
});

if (process.exitCode && process.exitCode !== 0) {
  console.error('Verification failed.');
} else {
  console.log(`\nALL ${passed} CHECKS PASSED.`);
}
