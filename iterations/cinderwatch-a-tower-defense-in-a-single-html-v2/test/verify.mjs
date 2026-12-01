import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function logOk(msg) {
  console.log('  [PASS] ' + msg);
}

console.log('Cinderwatch V2 Verification Suite');

// 1. Check required files exist
const indexPath = path.join(ROOT, 'index.html');
const corePath = path.join(ROOT, 'v2', 'core.js');
assert.ok(fs.existsSync(indexPath), 'index.html must exist');
assert.ok(fs.existsSync(corePath), 'v2/core.js must exist');
logOk('Core files exist');

// 2. Syntax check v2/core.js via node --check
execFileSync(process.execPath, ['--check', corePath], { stdio: 'pipe' });
logOk('v2/core.js passed node --check');

// 3. Extract and syntax-check every inline <script> block in index.html & verify local <script src>
const html = fs.readFileSync(indexPath, 'utf8');
const scriptRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
let scriptCount = 0;
let inlineCount = 0;
let match;
while ((match = scriptRegex.exec(html)) !== null) {
  scriptCount++;
  const attrs = match[1] || '';
  const body = match[2] || '';
  const srcMatch = attrs.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
  if (srcMatch) {
    const src = srcMatch[1];
    assert.ok(!/^https?:\/\//i.test(src), 'External script src forbidden: ' + src);
    const localRef = path.resolve(ROOT, src);
    assert.ok(fs.existsSync(localRef), 'Relative script reference missing: ' + src);
    execFileSync(process.execPath, ['--check', localRef], { stdio: 'pipe' });
  }
  if (body.trim().length > 0) {
    inlineCount++;
    new vm.Script(body, { filename: 'index.html#inline-script-' + inlineCount });
  }
}
assert.ok(scriptCount >= 3, 'Expected at least 3 script tags (v2/core.js, THREE, game)');
assert.ok(inlineCount >= 2, 'Expected at least 2 inline script blocks');
logOk(`Syntax validated ${inlineCount} inline <script> blocks via vm.Script and local <script src> files`);

// 4. Offline & Zero External URL audit
const linkRegex = /<link\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>/gi;
while ((match = linkRegex.exec(html)) !== null) {
  const href = match[1];
  assert.ok(!/^https?:\/\//i.test(href), 'External <link href> forbidden: ' + href);
  if (!href.startsWith('data:')) {
    assert.ok(fs.existsSync(path.resolve(ROOT, href)), 'Relative <link href> missing: ' + href);
  }
}
const allUrls = html.match(/https?:\/\/[^\s"'<>)]+/gi) || [];
const allowedNamespaces = new Set(['http://www.w3.org/2000/svg', 'http://www.w3.org/1999/xhtml']);
const badUrls = allUrls.filter(u => !allowedNamespaces.has(u));
assert.equal(badUrls.length, 0, 'Unexpected external URLs in index.html: ' + badUrls.join(', '));

const coreSrc = fs.readFileSync(corePath, 'utf8');
const coreUrls = coreSrc.match(/https?:\/\/[^\s"'<>)]+/gi) || [];
assert.equal(coreUrls.length, 0, 'Unexpected external URLs in v2/core.js: ' + coreUrls.join(', '));
logOk('100% offline verified (0 external URLs, 0 broken relative assets)');

// 5. Load v2/core.js in a zero-DOM sandbox and test P0 / P1 / P2 logic
const sandbox = {
  console,
  Date,
  Math,
  Number,
  String,
  Boolean,
  Array,
  Object,
  JSON,
  RegExp,
  Map,
  Set,
  Error,
  module: { exports: {} },
  exports: {},
};
sandbox.globalThis = sandbox;
vm.runInNewContext(coreSrc, sandbox, { filename: corePath });
const V2 = sandbox.module.exports;
assert.ok(V2 && V2.I18N && V2.I18N.en && V2.I18N.zh, 'v2/core.js must export CWV2 API');

// 5a. i18n dictionary alignment
const enKeys = Object.keys(V2.I18N.en).sort();
const zhKeys = Object.keys(V2.I18N.zh).sort();
assert.deepEqual(enKeys, zhKeys, 'EN and ZH i18n dictionaries must have 100% matching keys');
for (const k of enKeys) {
  assert.ok(typeof V2.I18N.en[k] === 'string' && V2.I18N.en[k].length > 0, 'Empty EN key: ' + k);
  assert.ok(typeof V2.I18N.zh[k] === 'string' && V2.I18N.zh[k].length > 0, 'Empty ZH key: ' + k);
}
assert.equal(V2.t('zh', 'waveLabel', { n: 5 }), '第 5 波');
assert.equal(V2.t('en', 'waveLabel', { n: 5 }), 'Wave 5');
assert.equal(V2.t('zh', 'prio_strongest'), '最强');
assert.equal(V2.t('en', 'prio_lowest'), 'Low HP');

// Cross-check all static tr(), MON, BIOMES, and TOWER keys in index.html against I18N
const staticTr = [...html.matchAll(/\btr\(\s*'([a-zA-Z0-9_]+)'\s*[,)]/g)].map(m => m[1]);
for (const key of staticTr) {
  assert.ok(V2.I18N.en[key] && V2.I18N.zh[key], 'Missing i18n key referenced in index.html: ' + key);
}
const monBlockMatch = html.match(/const MON = \{([\s\S]*?)\n\};/);
assert.ok(monBlockMatch, 'MON block must exist');
const monTypes = [...monBlockMatch[1].matchAll(/^\s{2}([a-z]+): \{/gm)].map(m => m[1]);
const monTips = [...monBlockMatch[1].matchAll(/^\s{2}([a-z]+): \{[^\n]*\btip:/gm)].map(m => m[1]);
for (const ty of monTypes) assert.ok(V2.I18N.en['mon_' + ty + '_name'] && V2.I18N.zh['mon_' + ty + '_name'], 'Missing mon name: ' + ty);
for (const ty of monTips) assert.ok(V2.I18N.en['mon_' + ty + '_tip'] && V2.I18N.zh['mon_' + ty + '_tip'], 'Missing mon tip: ' + ty);
for (const b of ['ashen', 'frost', 'fen', 'ember', 'dunes']) assert.ok(V2.I18N.en['biome_' + b] && V2.I18N.zh['biome_' + b], 'Missing biome: ' + b);
for (const twk of ['archer', 'bombard', 'spire', 'guard']) {
  for (const suf of ['_name', '_short', '_d1', '_d2']) {
    assert.ok(V2.I18N.en['tower_' + twk + suf] && V2.I18N.zh['tower_' + twk + suf], 'Missing tower key: ' + twk + suf);
  }
}
logOk(`i18n EN/ZH dictionaries aligned (${enKeys.length} keys) and cross-checked against index.html`);

// 5b. P0.1 Post-Processing Quality Presets
assert.equal(V2.getGfxConfig('high').aoTaps, 10);
assert.equal(V2.getGfxConfig('high').dofTaps, 40);
assert.equal(V2.getGfxConfig('high').dofEnabled, true);
assert.equal(V2.getGfxConfig('med').aoTaps, 4);
assert.equal(V2.getGfxConfig('med').dofTaps, 14);
assert.equal(V2.getGfxConfig('low').aoTaps, 0);
assert.equal(V2.getGfxConfig('low').dofTaps, 0);
assert.equal(V2.getGfxConfig('low').dofEnabled, false);
assert.equal(V2.getGfxConfig('high', true).dofEnabled, false);
assert.equal(V2.nextGfxMode('high'), 'med');
assert.equal(V2.nextGfxMode('med'), 'low');
assert.equal(V2.nextGfxMode('low'), 'high');
assert.ok(html.includes('uniform float uAOTaps;'), 'M.atmo shader must expose uAOTaps');
assert.ok(html.includes('uniform float uDofTaps;'), 'M.dof shader must expose uDofTaps');
assert.ok(html.includes('if (gfxCfg.dofEnabled && gfxCfg.dofTaps > 0)'), 'renderFrame must bypass M.dof when disabled');
logOk('P0.1 Post-Processing Quality presets & shader bypass verified');

// 5c. P0.2 Deterministic 60Hz Fixed-Timestep Accumulator
assert.ok(Math.abs(V2.FIXED_DT - 1 / 60) < 1e-12, 'FIXED_DT must be 1/60');
for (const speed of [1, 2, 3]) {
  const acc = V2.createAccumulator();
  let steps = 0;
  // Simulate 60 frames at 1/60s each -> should produce exactly 60 * speed deterministic steps
  for (let i = 0; i < 60; i++) {
    const res = V2.stepAccumulator(acc, 1 / 60, speed, false);
    assert.equal(res.dt, V2.FIXED_DT);
    steps += res.steps;
  }
  assert.equal(steps, 60 * speed, `Expected ${60 * speed} steps over 1s at ${speed}x`);
}
{
  const acc = V2.createAccumulator();
  const pausedRes = V2.stepAccumulator(acc, 0.05, 3, true);
  assert.equal(pausedRes.steps, 0, 'Paused accumulator must emit 0 steps');
  const spikeRes = V2.stepAccumulator(acc, 99, 1, false);
  assert.ok(spikeRes.steps <= V2.MAX_SUBSTEPS, 'Huge dt spike must be clamped');
}
logOk('P0.2 Deterministic 60Hz fixed-timestep accumulator verified across 1x/2x/3x');

// 5d. P0.3 Visibility auto-pause & Audio suspend/resume wiring
assert.ok(html.includes("document.addEventListener('visibilitychange'"), 'visibilitychange handler must exist');
assert.ok(html.includes('AU.setPaused(hidden)'), 'visibilitychange must suspend/resume Web Audio');
assert.ok(html.includes('G.autoPaused = true'), 'visibilitychange must trigger auto-pause');
logOk('P0.3 visibilitychange auto-pause + Web Audio suspend/resume wiring verified');

// 5e. P1.1 Target Priority & Range Preview Rings
const cands = [
  { id: 'front', hp: 50, prog: 0.9, fly: false, dead: false },
  { id: 'tank', hp: 500, prog: 0.4, fly: false, dead: false },
  { id: 'weak', hp: 8, prog: 0.2, fly: false, dead: false },
  { id: 'dead', hp: 0, prog: 0.99, fly: false, dead: true },
];
assert.equal(V2.selectTarget(cands, 'first').id, 'front');
assert.equal(V2.selectTarget(cands, 'strongest').id, 'tank');
assert.equal(V2.selectTarget(cands, 'lowest').id, 'weak');
assert.equal(V2.nextPriority('first'), 'strongest');
assert.equal(V2.nextPriority('strongest'), 'lowest');
assert.equal(V2.nextPriority('lowest'), 'first');
assert.ok(html.includes('U.minRangeMesh') && html.includes('U.upRangeMesh'), 'Interactive min/upgrade preview rings must exist');
logOk('P1.1 Target Priority (First/Strongest/Lowest HP) & range preview rings verified');

// 5f. P1.2 Telemetry & Persistent Records (cinderwatch.v2.records)
const memStore = (() => {
  const map = new Map();
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
  };
})();
memStore.setItem(V2.STORAGE_KEYS.records, '{corrupt json!!!');
let rec = V2.loadRecords(memStore);
assert.equal(rec.bestWave, 0);
assert.equal(rec.frostfallCleared, false);

let up = V2.recordProgress(rec, { wave: 7, slain: 120 }, memStore);
rec = up.records;
assert.equal(rec.bestWave, 7);
assert.equal(rec.bestSlain, 120);
assert.equal(rec.frostfallCleared, false);

up = V2.recordProgress(rec, { wave: 10, slain: 240, biomeCleared: true, biomeKey: 'frost' }, memStore);
rec = up.records;
assert.equal(rec.bestWave, 10);
assert.equal(rec.frostfallCleared, true);
assert.equal(rec.frostfallWins, 1);

const reloaded = V2.loadRecords(memStore);
assert.equal(reloaded.bestWave, 10);
assert.equal(reloaded.frostfallCleared, true);
assert.equal(reloaded.frostfallWins, 1);

const tel = V2.computeTowerTelemetry([
  { idx: 0, kind: 'archer', lvl: 1, priority: 'first', dealt: 300, kills: 12, activeAge: 30, dpsRate: 15, alive: true },
  { idx: 1, kind: 'bombard', lvl: 2, priority: 'strongest', dealt: 900, kills: 25, activeAge: 30, dpsRate: 42, alive: true },
  { idx: 2, kind: 'spire', lvl: 0, priority: 'lowest', dealt: 100, kills: 2, activeAge: 10, dpsRate: 5, alive: false },
]);
assert.equal(tel.towers.length, 2);
assert.equal(tel.towers[0].kind, 'bombard');
assert.equal(Math.round(tel.totalDps), 57);
assert.equal(tel.totalKills, 37);
assert.ok(!html.includes("localStorage.setItem('cinderwatch.best'") && !html.includes("localStorage.setItem('cinderwatch.muted'"), 'All writes must use cinderwatch.v2.* namespace');
logOk('P1.2 Live Telemetry calculation & cinderwatch.v2.records persistence verified');

console.log('ALL VERIFICATIONS PASSED!');
