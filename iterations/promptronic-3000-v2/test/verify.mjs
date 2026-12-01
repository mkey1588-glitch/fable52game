import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function logPass(name) {
  console.log(`PASS: ${name}`);
}

async function run() {
  // 1. Check index.html: no external http(s):// links/scripts, all local refs exist, inline scripts valid
  const htmlPath = path.join(ROOT, 'index.html');
  const html = fs.readFileSync(htmlPath, 'utf8');

  const externalTags = [...html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)\s*=\s*["'](https?:\/\/[^"']+)["']/gi)];
  assert.equal(externalTags.length, 0, `index.html must not contain external script/link URLs, found: ${externalTags.map((m) => m[1]).join(', ')}`);

  const localRefs = [...html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]);
  assert.ok(localRefs.length >= 4, 'index.html should reference local scripts/styles/icons');
  for (const ref of localRefs) {
    assert.ok(!/^https?:\/\//i.test(ref), `External URL found in index.html ref: ${ref}`);
    const resolved = path.resolve(ROOT, ref);
    assert.ok(fs.existsSync(resolved), `Missing local asset referenced in index.html: ${ref}`);
  }

  const inlineScripts = [...html.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
  for (let idx = 0; idx < inlineScripts.length; idx++) {
    new vm.Script(inlineScripts[idx][1], { filename: `index.html#inline-${idx}` });
  }
  logPass('index.html offline refs & inline script syntax');

  // 2. Syntax check all JS files in v2/, test/, and assets/
  const jsFiles = [
    ...fs.readdirSync(path.join(ROOT, 'v2')).filter((f) => f.endsWith('.js')).map((f) => path.join(ROOT, 'v2', f)),
    ...fs.readdirSync(path.join(ROOT, 'assets')).filter((f) => f.endsWith('.js')).map((f) => path.join(ROOT, 'assets', f)),
    __filename
  ];
  for (const file of jsFiles) {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  }
  logPass(`node --check syntax verified on ${jsFiles.length} JS files`);

  // 3. Verify zero external non-SVG URLs and local asset/font paths in main bundle & v2/
  const mainBundle = fs.readFileSync(path.join(ROOT, 'assets/index-HzGtoJ_5.js'), 'utf8');
  const bundleUrls = [...mainBundle.matchAll(/https?:\/\/[^\s"'`)>]+/g)].map((m) => m[0]);
  const nonSvgUrls = bundleUrls.filter((u) => !u.startsWith('http://www.w3.org/2000/svg'));
  assert.equal(nonSvgUrls.length, 0, `Main bundle must have zero external URLs, found: ${nonSvgUrls.join(', ')}`);
  assert.ok(!mainBundle.includes('fetch("/api/modules")'), 'Static build must not fire 404 /api/modules fetch on startup');

  for (const mustExist of [
    'assets/worklet-DDP4HHzo.js',
    'assets/meter-worker-CxarS89H.js',
    'assets/harness-Ch2ztyaQ.js',
    'assets/static-assets-CT54cE8f.js',
    'fonts/GeistPixel-Square.woff2',
    'fonts/GeistMono-Variable.woff2',
    'v2/style.css',
    'v2/companion.js'
  ]) {
    assert.ok(fs.existsSync(path.join(ROOT, mustExist)), `Expected local asset missing: ${mustExist}`);
  }
  logPass('offline zero-external-URL & local asset existence');

  // 4. i18n dictionary alignment (EN / ZH)
  const { I18N, t } = await import(pathToFileURL(path.join(ROOT, 'v2/i18n.js')).href);
  const enKeys = Object.keys(I18N.en).sort();
  const zhKeys = Object.keys(I18N.zh).sort();
  assert.deepEqual(enKeys, zhKeys, 'EN and ZH i18n keys must match 100%');
  for (const k of enKeys) {
    const ev = I18N.en[k];
    const zv = I18N.zh[k];
    assert.ok(ev && (typeof ev === 'string' || Array.isArray(ev)), `Empty EN key: ${k}`);
    assert.ok(zv && (typeof zv === 'string' || Array.isArray(zv)), `Empty ZH key: ${k}`);
    if (Array.isArray(ev)) {
      assert.equal(ev.length, zv.length, `Array length mismatch for i18n key ${k}`);
    }
  }
  assert.equal(t('zh', 'patches.loadedToast', { name: 'Acid' }), '已载入预设：Acid');
  logPass(`i18n EN/ZH alignment (${enKeys.length} keys)`);

  // 5. Storage persistence, corrupt JSON resilience, Export & Import
  const storage = await import(pathToFileURL(path.join(ROOT, 'v2/storage.js')).href);
  const mem = new Map();
  const mockStore = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k)
  };

  assert.equal(storage.STORAGE_KEYS.PATCHES, 'promptronic.v2.patches');
  assert.equal(storage.STORAGE_KEYS.PREFS, 'promptronic.v2.prefs');

  // Corrupt JSON recovery
  mockStore.setItem(storage.STORAGE_KEYS.PATCHES, '{corrupt json');
  mockStore.setItem(storage.STORAGE_KEYS.PREFS, '{"lang":"fr","maxDpr":999}');
  assert.deepEqual(storage.loadSavedPatches(mockStore), {});
  const recoveredPrefs = storage.loadPrefs(mockStore);
  assert.equal(recoveredPrefs.lang, 'en');
  assert.equal(recoveredPrefs.maxDpr, 2);

  // Save, load, export, import, delete round-trip
  const samplePatch = {
    name: 'Node Test Synth',
    about: 'Unit test patch',
    modules: [
      { id: 'vco1', type: 'vco', x: 60, y: 60, params: { freq: 0 } },
      { id: 'out1', type: 'output', x: 300, y: 60, params: { vol: 0.6 } }
    ],
    cables: [{ from: ['vco1', 'saw'], to: ['out1', 'l'] }]
  };
  const saved = storage.saveCustomPatch('Node Test Synth', samplePatch, { 'v2-wavefolder': 'export default {}' }, mockStore);
  assert.equal(saved.id, 'node-test-synth');
  const reloaded = storage.loadSavedPatches(mockStore);
  assert.ok(reloaded['node-test-synth']);
  assert.equal(reloaded['node-test-synth'].patch.modules.length, 2);

  const exportedJson = JSON.stringify(storage.buildLibraryExportPayload(Object.values(reloaded)));
  const imported = storage.parseImportedPatchJson(exportedJson);
  assert.equal(imported.entries.length, 1);
  assert.equal(imported.entries[0].patch.name, 'Node Test Synth');

  storage.deleteCustomPatch('node-test-synth', mockStore);
  assert.equal(Object.keys(storage.loadSavedPatches(mockStore)).length, 0);
  logPass('storage promptronic.v2.* persistence, fault-tolerance & JSON export/import');

  // 6. Offline Curated Preset Bank & Reference DSP Module Library harness verification
  const { CURATED_PATCHES, REFERENCE_DSP_MODULES } = await import(pathToFileURL(path.join(ROOT, 'v2/presets.js')).href);
  const { testModule } = await import(pathToFileURL(path.join(ROOT, 'assets/harness-Ch2ztyaQ.js')).href);

  assert.ok(CURATED_PATCHES.length >= 6, 'Should include at least 6 curated offline patches');
  for (const p of CURATED_PATCHES) {
    assert.ok(storage.isValidPatchObject(p.patch), `Curated patch invalid: ${p.id}`);
    const ids = new Set(p.patch.modules.map((m) => m.id));
    for (const c of p.patch.cables) {
      assert.ok(ids.has(c.from[0]) && ids.has(c.to[0]), `Dangling cable in ${p.id}`);
    }
  }

  assert.ok(REFERENCE_DSP_MODULES.length >= 4, 'Should include at least 4 reference DSP templates');
  for (const tpl of REFERENCE_DSP_MODULES) {
    const body = tpl.code.replace(/^\s*export\s+default\s+/m, 'return ');
    const def = new Function(body)();
    assert.equal(def.id, tpl.id);
    const report = testModule(def, 48000);
    assert.ok(report.ok, `Reference DSP module ${tpl.id} failed harness: ${report.issues.join('; ')}`);
  }
  logPass(`curated patches (${CURATED_PATCHES.length}) & DSP module harness (${REFERENCE_DSP_MODULES.length})`);

  // 7. Live WebAudio Stereo Loop Recorder WAV Encoder
  const wav = await import(pathToFileURL(path.join(ROOT, 'v2/wav.js')).href);
  const rec = wav.createStereoRecorderState(48000, 10);
  rec.recording = true;
  rec.targetFrames = 4800;
  const blockL = new Float32Array(2400);
  const blockR = new Float32Array(2400);
  for (let i = 0; i < 2400; i++) {
    blockL[i] = 0.5 * Math.sin((2 * Math.PI * 440 * i) / 48000);
    blockR[i] = 0.5 * Math.cos((2 * Math.PI * 440 * i) / 48000);
  }
  const r1 = wav.pushStereoBlock(rec, blockL, blockR);
  assert.equal(r1.accepted, 2400);
  assert.equal(r1.reachedTarget, false);
  const r2 = wav.pushStereoBlock(rec, blockL, blockR);
  assert.equal(r2.accepted, 2400);
  assert.equal(r2.reachedTarget, true);
  assert.equal(rec.recording, false);

  const merged = wav.mergeStereoBuffers(rec);
  assert.equal(merged.frames, 4800);
  const wav16 = wav.encodeStereoWav(merged.left, merged.right, 48000, 16);
  assert.equal(wav16.length, 44 + 4800 * 4);
  assert.equal(String.fromCharCode(...wav16.slice(0, 4)), 'RIFF');
  assert.equal(String.fromCharCode(...wav16.slice(8, 12)), 'WAVE');
  const wav24 = wav.encodeStereoWav(merged.left, merged.right, 48000, 24);
  assert.equal(wav24.length, 44 + 4800 * 6);
  logPass('stereo loop recorder & 16/24-bit WAV encoding');

  // 8. Adaptive Quality/DPR Scaler & visibilitychange Eco-Pause state machine
  const quality = await import(pathToFileURL(path.join(ROOT, 'v2/quality.js')).href);
  const qc = quality.createQualityController('auto');
  for (let i = 0; i < 20; i++) qc.recordFrameDelta(45, 2); // ~22 FPS
  assert.ok(qc.getState().autoScale < 1.0, 'Auto scaler should downscale DPR under sustained low FPS');
  assert.ok(quality.getEffectiveDpr(2, 'eco', 1) <= 1.0, 'Eco preset should cap DPR <= 1.0');

  const eco = quality.createEcoPauseController(true);
  assert.equal(eco.handleVisibility(true, true), 'suspend');
  assert.equal(eco.handleVisibility(false, false), 'resume');
  eco.setEnabled(false);
  assert.equal(eco.handleVisibility(true, true), 'none');
  logPass('adaptive quality/DPR scaler & visibilitychange Eco-Pause');

  console.log('\nALL V2 VERIFICATION CHECKS PASSED!');
}

run().catch((err) => {
  console.error('VERIFY FAILED:', err);
  process.exit(1);
});
