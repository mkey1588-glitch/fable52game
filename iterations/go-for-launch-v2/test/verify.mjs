import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const indexPath = path.join(ROOT, 'index.html');
const corePath = path.join(ROOT, 'v2', 'core.js');

const html = fs.readFileSync(indexPath, 'utf8');

// 1. Syntax checks on v2/core.js and all inline <script> blocks in index.html
execFileSync(process.execPath, ['--check', corePath], { stdio: 'pipe' });

const scriptTags = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
assert.ok(scriptTags.length >= 8, `Expected at least 8 <script> tags, got ${scriptTags.length}`);

let externalScriptCount = 0;
let inlineScriptCount = 0;
for (let i = 0; i < scriptTags.length; i++) {
  const attrs = scriptTags[i][1] || '';
  const body = scriptTags[i][2] || '';
  const srcMatch = /\bsrc\s*=\s*["']([^"']+)["']/i.exec(attrs);
  if (srcMatch) {
    externalScriptCount++;
    const src = srcMatch[1];
    assert.ok(!/^https?:\/\//i.test(src) && !src.startsWith('//'), `Disallowed external script src: ${src}`);
    const resolved = path.resolve(ROOT, src);
    assert.ok(fs.existsSync(resolved), `Referenced local script does not exist: ${src}`);
  } else if (body.trim()) {
    inlineScriptCount++;
    new vm.Script(body, { filename: `index.html#script-${i}` });
  }
}
assert.ok(externalScriptCount >= 1, 'Expected local script src="v2/core.js"');
assert.ok(inlineScriptCount >= 7, 'Expected inline script blocks in index.html');

// 2. Zero external URLs / offline safety / relative asset existence
const externalUrls = html.match(/https?:\/\/[^\s"'<>]+/gi) || [];
assert.equal(externalUrls.length, 0, `Found external URLs in index.html: ${externalUrls.join(', ')}`);

const linkTags = [...html.matchAll(/<link\b([^>]*)>/gi)];
for (const m of linkTags) {
  const hrefMatch = /\bhref\s*=\s*["']([^"']+)["']/i.exec(m[1] || '');
  if (hrefMatch) {
    const href = hrefMatch[1];
    assert.ok(!/^https?:\/\//i.test(href) && !href.startsWith('//'), `Disallowed external link href: ${href}`);
    assert.ok(fs.existsSync(path.resolve(ROOT, href)), `Missing local link href: ${href}`);
  }
}

assert.equal((html.match(/decodeURIComponent/g) || []).length, 0, 'Uncaught decodeURIComponent must not be used');
assert.equal((html.match(/localStorage\.getItem\(['"]gfl\./g) || []).length, 0, 'Legacy gfl.* localStorage key must not be used');

// 3. Structural checks for P0 / P1 features in index.html
assert.ok(html.includes('Cockpit.dispose()') || html.includes('dispose() {'), 'Cockpit.dispose() must be implemented');
assert.ok(/this\.body\.width\s*=\s*0;\s*this\.body\.height\s*=\s*0/.test(html), 'Offscreen body canvas dimensions must be zeroed on dispose');
assert.ok(/this\.glowCv\.width\s*=\s*0;\s*this\.glowCv\.height\s*=\s*0/.test(html), 'Offscreen glowCv canvas dimensions must be zeroed on dispose');
assert.ok(html.includes('visibilitychange') && html.includes('Snd.suspend()') && html.includes('Input.clear()'), 'visibilitychange must clear held keys and suspend AudioContext');
assert.ok(html.includes('id="langBtn"') && html.includes('toggleLang'), 'Bilingual EN/ZH toggle must be present');
assert.ok(html.includes('id="cadetBtn"') && html.includes('drawCadetOverlay'), 'Cadet interactive spotlight overlay must be present');
assert.ok(html.includes('pThrusterStuck') && html.includes('drillGen'), 'Emergency fault drill scenarios must be implemented');
assert.ok(html.includes('goforlaunch.v2.') || fs.readFileSync(corePath, 'utf8').includes('goforlaunch.v2.'), 'Storage must use goforlaunch.v2. namespace');

// 4. Pure-Node unit tests on v2/core.js (executed in isolated classic-script VM sandbox, matching browser <script src="v2/core.js">)
const coreCode = fs.readFileSync(corePath, 'utf8');
const sandbox = { globalThis: {} };
sandbox.globalThis = sandbox;
vm.runInNewContext(coreCode, sandbox, { filename: 'v2/core.js' });
const Core = sandbox.GFLCore;
assert.ok(Core && typeof Core === 'object', 'GFLCore must attach to global scope');

// 4a. I18N 100% key parity & non-empty values
const enKeys = Object.keys(Core.I18N.en).sort();
const zhKeys = Object.keys(Core.I18N.zh).sort();
assert.deepEqual(enKeys, zhKeys, 'I18N.en and I18N.zh keys must match 100%');
for (const k of enKeys) {
  assert.ok(typeof Core.I18N.en[k] === 'string' && Core.I18N.en[k].trim().length > 0, `Empty EN key: ${k}`);
  assert.ok(typeof Core.I18N.zh[k] === 'string' && Core.I18N.zh[k].trim().length > 0, `Empty ZH key: ${k}`);
}
assert.ok(enKeys.length >= 120, `Expected rich i18n dictionary, got ${enKeys.length} keys`);

// 4b. Dynamic & static radio/event translation
assert.equal(Core.trText('Copy.', 'en'), 'Copy.');
assert.notEqual(Core.trText('Copy.', 'zh'), 'Copy.');
assert.ok(Core.trText('Midcourse solution is up. Burn time 2.4 seconds.', 'zh').includes('2.4'));
assert.ok(Core.trText('Site 2. Good eyes. Take her down.', 'zh').includes('2'));
assert.ok(Core.trText('Hard landing at 5.1 m/s', 'zh').includes('5.1'));
assert.ok(Core.trText('Touched down at 1.4 m/s. Soft.', 'zh').includes('1.4'));

// 4c. Stage & Fault definitions
assert.equal(Core.STAGE_META.length, 8, 'Must define all 8 mission stages');
const faultIds = Array.from(Core.FAULT_DEFS, f => f.id);
assert.deepEqual(faultIds, ['random', 'bus_drop', 'cabin_leak', 'thruster_stuck']);

// 4d. Safe localStorage ('goforlaunch.v2.*') & sanitization
const mem = new Map();
const mockStorage = {
  getItem: k => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => { mem.set(k, String(v)); },
};
const store = Core.createStore(mockStorage);
assert.equal(store.prefix, 'goforlaunch.v2.');

// Corrupted JSON fallback
mockStorage.setItem('goforlaunch.v2.records', '{not-json');
assert.equal(store.getRecords().length, 0);

// Sanitize bad numbers & XSS payloads
const sSet = Core.sanitizeSettings({ diff: 99, voice: 'bad', lang: 'xx', quality: 'ultra' }, 'zh-CN');
assert.equal(sSet.diff, 2);
assert.equal(sSet.voice, 'synth');
assert.equal(sSet.lang, 'zh');
assert.equal(sSet.quality, 'auto');

store.appendRecord({
  id: 'r1', ts: 1000, date: '2026-12-01', diff: 'pilot', stage: 7, mode: 'mission',
  rank: 'S', grade: 'TEXTBOOK', score: 4200, flightTimeSec: 312.4, fuelMarginPct: 44,
  alarmCount: 3, tdv: 1.42, hit: 28, total: 29, outcome: 'landed',
});
assert.ok(mem.has('goforlaunch.v2.records'), 'Records must be saved under goforlaunch.v2.records');
const recs = store.getRecords();
assert.equal(recs.length, 1);
assert.equal(recs[0].rank, 'S');
assert.equal(recs[0].fuelMarginPct, 44);
assert.equal(recs[0].alarmCount, 3);
assert.equal(recs[0].tdv, 1.42);
assert.ok(Core.escapeHtml('<script>alert(1)</script>').includes('&lt;script&gt;'));

// 4e. Adaptive PerfMonitor
const perf = Core.createPerfMonitor(2);
assert.equal(perf.dprCap(), 1.6);
let downgraded = false;
for (let i = 0; i < 60; i++) {
  if (perf.recordFrame(1 / 25, 'auto')) downgraded = true;
}
assert.ok(downgraded && perf.tier === 1, `Expected tier downgrade to 1 on low FPS, got ${perf.tier}`);
assert.equal(perf.dprCap(), 1.2);

// 4f. Blackbox Telemetry & S/A/B/C/F Rating Engine
const tasksPerfect = Array.from({ length: 20 }, () => ({ kind: 'switch', ok: true, q: 0.95, rt: 0.6, timed: true }));
const repS = Core.computeBlackboxReport({
  tasks: tasksPerfect,
  resources: { hull: 100, o2: 100, fuel: 58, course: 98 },
  landing: { tdv: 1.5, tdx: 0.1, haz: 0.1, cutOk: true, off: false },
  diff: { score: 1.0 },
  retries: 0,
  flightTimeSec: 420,
  alarmCount: 4,
  outcome: 'landed',
});
assert.equal(repS.rank, 'S');
assert.equal(repS.grade, 'TEXTBOOK');
assert.equal(repS.fuelMarginPct, 58);
assert.equal(repS.alarmCount, 4);
assert.equal(repS.tdv, 1.5);

const tasksMixed = [
  ...Array.from({ length: 12 }, () => ({ kind: 'switch', ok: true, q: 0.7, rt: 1.5, timed: true })),
  ...Array.from({ length: 8 }, () => ({ kind: 'switch', ok: false, q: 0, rt: 4.0, timed: true })),
];
const repB = Core.computeBlackboxReport({
  tasks: tasksMixed,
  resources: { hull: 65, o2: 70, fuel: 22, course: 60 },
  landing: { tdv: 2.9, tdx: 0.3, haz: 0.2, cutOk: true, off: false },
  diff: { score: 1.0 },
  retries: 0,
  flightTimeSec: 510,
  alarmCount: 9,
  outcome: 'landed',
});
assert.ok(repB.rank === 'B' || repB.rank === 'C', `Expected B or C for mixed run, got ${repB.rank}`);

const repFail = Core.computeBlackboxReport({
  tasks: tasksMixed,
  resources: { hull: 0, o2: 40, fuel: 10, course: 50 },
  landing: null,
  diff: { score: 1.0 },
  retries: 1,
  flightTimeSec: 180,
  alarmCount: 5,
  outcome: 'failed',
});
assert.equal(repFail.rank, 'F');
assert.equal(repFail.grade, 'ABORTED');
assert.equal(repFail.tdv, null);

// 5. Headless runtime integration smoke test of index.html scripts in stubbed DOM VM
function makeMockCtx() {
  const grad = { addColorStop() {} };
  return new Proxy({}, {
    get(target, prop) {
      if (prop === 'measureText') return s => ({ width: String(s || '').length * 8 });
      if (prop === 'createLinearGradient' || prop === 'createRadialGradient') return () => grad;
      if (prop === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
      if (!(prop in target)) target[prop] = () => {};
      return target[prop];
    },
    set(target, prop, val) { target[prop] = val; return true; },
  });
}
function makeMockEl(tag) {
  const cls = new Set();
  const el = {
    tagName: String(tag || 'DIV').toUpperCase(),
    style: {},
    dataset: {},
    width: 0,
    height: 0,
    textContent: '',
    innerHTML: '',
    scrollTop: 0,
    classList: {
      add: c => cls.add(c),
      remove: c => cls.delete(c),
      toggle: (c, force) => { if (force === undefined) { if (cls.has(c)) cls.delete(c); else cls.add(c); } else if (force) cls.add(c); else cls.delete(c); },
      contains: c => cls.has(c),
    },
    getContext: () => makeMockCtx(),
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1600, height: 900 }),
    addEventListener: () => {},
    setPointerCapture: () => {},
    querySelector: () => makeMockEl('span'),
    querySelectorAll: () => [],
    appendChild: () => {},
    remove: () => {},
    click: () => {},
  };
  return el;
}

const domEls = new Map();
const getEl = id => { if (!domEls.has(id)) domEls.set(id, makeMockEl(id === 'c' ? 'canvas' : 'div')); return domEls.get(id); };
const listeners = { win: {}, doc: {} };
const createdCanvases = [];
let suspendedCount = 0;

const domSandbox = {
  console,
  Math,
  Date,
  Set,
  Map,
  Array,
  Object,
  Number,
  String,
  Boolean,
  JSON,
  RegExp,
  Error,
  Float32Array,
  URLSearchParams,
  navigator: { language: 'en-US' },
  location: { search: '?auto=good&speed=4&mute=1' },
  localStorage: mockStorage,
  performance: { now: () => 1000 },
  requestAnimationFrame: () => 1,
  cancelAnimationFrame: () => {},
  document: {
    hidden: false,
    documentElement: { lang: 'en' },
    title: 'Go for Launch',
    getElementById: getEl,
    createElement: tag => {
      const el = makeMockEl(tag);
      if (tag === 'canvas') createdCanvases.push(el);
      return el;
    },
    querySelectorAll: () => [],
    addEventListener: (ev, fn) => { (listeners.doc[ev] = listeners.doc[ev] || []).push(fn); },
    body: makeMockEl('body'),
  },
  window: null,
  AudioContext: class MockAC {
    constructor() { this.state = 'running'; this.currentTime = 0; this.sampleRate = 44100; this.destination = {}; }
    createGain() { return { gain: { value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} }, connect() {} }; }
    createDynamicsCompressor() { return { threshold: {}, ratio: {}, attack: {}, release: {}, connect() {} }; }
    createBufferSource() { return { buffer: null, loop: false, playbackRate: { value: 1 }, connect() {}, start() {}, stop() {}, disconnect() {} }; }
    createBiquadFilter() { return { type: 'lowpass', frequency: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, Q: { value: 1 }, connect() {} }; }
    createWaveShaper() { return { curve: null, connect() {} }; }
    createBuffer(ch, len) { return { getChannelData: () => new Float32Array(len) }; }
    createOscillator() { return { type: 'sine', frequency: { value: 440, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {}, start() {}, stop() {}, disconnect() {} }; }
    suspend() { this.state = 'suspended'; suspendedCount++; return Promise.resolve(); }
    resume() { this.state = 'running'; return Promise.resolve(); }
    close() { this.state = 'closed'; return Promise.resolve(); }
  },
  Blob,
  URL: { createObjectURL: () => 'blob:mock', revokeObjectURL: () => {} },
};
domSandbox.window = domSandbox;
domSandbox.globalThis = domSandbox;
domSandbox.addEventListener = (ev, fn) => { (listeners.win[ev] = listeners.win[ev] || []).push(fn); };

vm.runInNewContext(coreCode, domSandbox, { filename: 'v2/core.js' });
for (let i = 0; i < scriptTags.length; i++) {
  const body = scriptTags[i][2] || '';
  if (body.trim()) vm.runInNewContext(body, domSandbox, { filename: `index.html#script-${i}` });
}

assert.ok(domSandbox.GFL && domSandbox.GFL.Game, 'window.GFL runtime must boot cleanly');
const oldCanvasCount = createdCanvases.length;
assert.ok(oldCanvasCount >= 2, 'Cockpit.build must allocate body and glowCv offscreen canvases');
const prevBody = createdCanvases[0];
const prevGlow = createdCanvases[1];

// Test Cockpit.build resize releases previous offscreen canvases (width=0, height=0)
domSandbox.innerWidth = 1280;
domSandbox.innerHeight = 720;
for (const fn of listeners.win.resize || []) fn();
assert.equal(prevBody.width, 0, 'Previous body canvas width must be zeroed on rebuild');
assert.equal(prevBody.height, 0, 'Previous body canvas height must be zeroed on rebuild');
assert.equal(prevGlow.width, 0, 'Previous glowCv canvas width must be zeroed on rebuild');
assert.equal(prevGlow.height, 0, 'Previous glowCv canvas height must be zeroed on rebuild');

// Test live mission advance, language toggle, Cadet toggle, Fault Drill, and visibilitychange
domSandbox.GFL.Game.begin();
assert.equal(domSandbox.GFL.G.mode, 'play');
const st1 = domSandbox.GFL.advance(4);
assert.equal(st1.err, null, `Unexpected script error during advance: ${st1.err}`);
assert.ok(st1.t > 3, 'Mission simulation must advance');

domSandbox.GFL.Game.toggleLang();
assert.equal(domSandbox.document.documentElement.lang, 'zh-CN');
domSandbox.GFL.Game.toggleCadet();
domSandbox.GFL.advance(1);

// Test fault drill execution
domSandbox.GFL.Game.startDrill('thruster_stuck');
const stDrill = domSandbox.GFL.advance(3);
assert.equal(stDrill.err, null, `Unexpected script error in fault drill: ${stDrill.err}`);
assert.equal(stDrill.mode, 'play');

// Test visibilitychange clears held keys & suspends AudioContext
domSandbox.GFL.Input.down('ArrowUp');
assert.equal(domSandbox.GFL.Input.held.has('ArrowUp'), true);
domSandbox.GFL.G.noAutoPause = false;
domSandbox.document.hidden = true;
for (const fn of listeners.doc.visibilitychange || []) fn();
assert.equal(domSandbox.GFL.Input.held.size, 0, 'visibilitychange hidden must clear all held keys');
assert.equal(domSandbox.GFL.G.mode, 'paused', 'visibilitychange hidden must pause gameplay');
assert.ok(suspendedCount >= 1, 'visibilitychange hidden must suspend AudioContext');

console.log(JSON.stringify({
  ok: true,
  inlineScriptsChecked: inlineScriptCount,
  externalScriptsChecked: externalScriptCount,
  i18nKeys: enKeys.length,
  stages: Core.STAGE_META.length,
  faults: Core.FAULT_DEFS.length,
  sampleRatings: { S: repS.rank, mixed: repB.rank, fail: repFail.rank },
  headlessSmoke: { missionOk: true, drillOk: true, disposeVerified: true, visibilityPauseVerified: true },
}, null, 2));
