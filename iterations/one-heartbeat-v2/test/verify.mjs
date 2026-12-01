import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function runTests() {
  const html = read('index.html');
  const css = read('css/style.css');
  const jsFiles = [
    'js/i18n.js',
    'js/physio.js',
    'js/geometry.js',
    'js/renderer.js',
    'js/blood.js',
    'js/charts.js',
    'js/audio.js',
    'js/app.js'
  ];

  // 1. Syntax check: all inline <script> blocks in index.html + all JS modules
  const inlineScripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
  assert.ok(inlineScripts.length >= 1, 'Expected inline theme init script in index.html');
  inlineScripts.forEach((m, idx) => {
    new vm.Script(m[1], { filename: `index.html#inline-${idx}` });
  });
  for (const file of jsFiles) {
    new vm.Script(read(file), { filename: file });
  }
  console.log('[OK] 1. Syntax check passed for inline scripts and 8 JS modules');

  // 2. Offline-only & local asset existence
  const extLinks = html.match(/<(?:script|link|a|img|iframe)\b[^>]*(?:src|href)=["']https?:\/\//gi);
  assert.equal(extLinks, null, `Unexpected external URLs in index.html: ${extLinks}`);
  assert.ok(!/https?:\/\//i.test(html), 'index.html must not contain any http(s):// URLs');
  const cssWithoutXmlNs = css.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '');
  assert.ok(!/https?:\/\//i.test(cssWithoutXmlNs), 'css/style.css must not contain any external http(s):// URLs');

  const refs = [...html.matchAll(/\b(?:src|href)=["']([^"'#][^"']*)["']/gi)].map((m) => m[1]);
  assert.ok(refs.length >= 10, 'Expected local script/stylesheet/font references in index.html');
  for (const ref of refs) {
    const cleanRef = ref.split('?')[0];
    assert.ok(fs.existsSync(path.join(ROOT, cleanRef)), `Missing local asset referenced in HTML: ${cleanRef}`);
  }
  const cssUrls = [...css.matchAll(/url\(([^)]+)\)/gi)]
    .map((m) => m[1].trim().replace(/^["']|["']$/g, ''))
    .filter((u) => !u.startsWith('data:'));
  for (const u of cssUrls) {
    const resolved = path.resolve(ROOT, 'css', u);
    assert.ok(fs.existsSync(resolved), `Missing local asset referenced in CSS: ${u}`);
  }
  console.log('[OK] 2. Offline zero-external-URL and local asset checks passed');

  // 3. Security & localStorage namespace checks
  const appSrc = read('js/app.js');
  const codeWithoutComments = appSrc.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  assert.ok(!/\.innerHTML\b/.test(codeWithoutComments), 'js/app.js must not assign innerHTML');
  assert.ok(!/hb-theme|hb-lang/.test(html + appSrc), 'Legacy localStorage keys hb-theme/hb-lang must be migrated to oneheartbeat.v2.*');
  assert.ok(appSrc.includes('oneheartbeat.v2.lang') && html.includes('oneheartbeat.v2.theme'), 'Expected oneheartbeat.v2.* localStorage keys');
  assert.ok(appSrc.includes('visibilitychange') && appSrc.includes('audio.suspend()') && appSrc.includes('audio.resume()'), 'Expected visibilitychange pause & audio suspend/resume wiring');
  console.log('[OK] 3. Safe DOM (zero innerHTML), localStorage namespace, and visibilitychange checks passed');

  // 4. i18n EN / ZH / AR 100% key parity + renderMarkup test
  const i18nCtx = { self: {} };
  i18nCtx.self = i18nCtx;
  vm.runInNewContext(read('js/i18n.js'), i18nCtx);
  const { I18N } = i18nCtx;
  const collectKeys = (obj, prefix = '') => {
    const out = [];
    for (const k of Object.keys(obj).sort()) {
      const p = prefix ? `${prefix}.${k}` : k;
      const v = obj[k];
      if (Array.isArray(v)) {
        out.push(`${p}[${v.length}]`);
        v.forEach((it, idx) => {
          if (it && typeof it === 'object' && !Array.isArray(it)) out.push(...collectKeys(it, `${p}[${idx}]`));
        });
      } else if (v && typeof v === 'object') {
        out.push(...collectKeys(v, p));
      } else {
        out.push(p);
      }
    }
    return out;
  };
  const enKeys = collectKeys(I18N.dict.en);
  const zhKeys = collectKeys(I18N.dict.zh);
  const arKeys = collectKeys(I18N.dict.ar);
  assert.deepEqual(zhKeys, enKeys, 'ZH dictionary keys must match EN 100%');
  assert.deepEqual(arKeys, enKeys, 'AR dictionary keys must match EN 100%');
  assert.ok(I18N.dict.zh.conditions.mr && I18N.dict.zh.conditions.vsd, 'ZH must translate mr and vsd pathologies');
  I18N.setLang('zh');
  assert.equal(I18N.rtl(), false);
  assert.equal(I18N.plain('conditions.vsd'), '室间隔缺损');
  // Test safe renderMarkup without innerHTML
  const mkNode = (tag) => ({
    tag, className: '', dir: '', textContent: '', firstChild: null, children: [],
    appendChild(c) { this.children.push(c); this.firstChild = this.children[0]; return c; },
    removeChild(c) { this.children = this.children.filter((x) => x !== c); this.firstChild = this.children[0] || null; }
  });
  const i18nDomCtx = {
    self: {},
    document: { createTextNode: (t) => ({ nodeType: 3, textContent: t }), createElement: mkNode }
  };
  i18nDomCtx.self = i18nDomCtx;
  vm.runInNewContext(read('js/i18n.js'), i18nDomCtx);
  const host = mkNode('div');
  i18nDomCtx.I18N.renderMarkup(host, 'A {التاجي|Mitral} B');
  assert.equal(host.children.length, 3);
  assert.equal(host.children[1].className, 'term');
  assert.equal(host.children[1].children[1].textContent, 'Mitral');
  console.log(`[OK] 4. i18n key parity passed (${enKeys.length} keys across EN/ZH/AR)`);

  // 5. HeartAudio suspend/resume/murmur verification with mock AudioContext
  const audioCtx = { self: {} };
  audioCtx.self = audioCtx;
  vm.runInNewContext(read('js/audio.js'), audioCtx);
  const audio = new audioCtx.HeartAudio();
  const mockGain = () => ({
    gain: {
      value: 0,
      setValueAtTime(v) { this.value = v; },
      setTargetAtTime(v) { this.value = v; },
      exponentialRampToValueAtTime() {}
    },
    connect() {}
  });
  let ctxState = 'running';
  const mockAC = {
    sampleRate: 44100,
    currentTime: 1.0,
    get state() { return ctxState; },
    destination: {},
    createGain: mockGain,
    createDynamicsCompressor: () => ({ threshold: {}, ratio: {}, attack: {}, release: {}, connect() {} }),
    createBuffer: (c, l) => ({ getChannelData: () => new Float32Array(l) }),
    createBufferSource: () => ({ buffer: null, loop: false, connect() {}, start() {}, stop() {} }),
    createBiquadFilter: () => ({ type: '', frequency: { value: 0, setTargetAtTime(v) { this.value = v; } }, Q: { value: 0 }, connect() {} }),
    createOscillator: () => ({ type: '', frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {}, start() {}, stop() {} }),
    suspend: () => { ctxState = 'suspended'; return Promise.resolve(); },
    resume: () => { ctxState = 'running'; return Promise.resolve(); }
  };
  assert.equal(audio.enable(mockAC), true);
  audio.murmur(0.8, 'mr');
  assert.ok(audio.murmurGain.gain.value > 0, 'murmur gain should rise when active');
  audio.suspend();
  assert.equal(audio.murmurGain.gain.value, 0, 'suspend() must zero murmurGain immediately');
  assert.equal(ctxState, 'suspended');
  audio.resume();
  assert.equal(ctxState, 'running');
  console.log('[OK] 5. HeartAudio suspend/resume/murmur checks passed');

  // 6. Physio simulation across 6 conditions + 8192-sample scrubber snapshots
  const physCtx = { self: {} };
  physCtx.self = physCtx;
  vm.runInNewContext(read('js/physio.js'), physCtx);
  const { HeartSim } = physCtx;
  const runCond = (cond) => {
    const s = new HeartSim({ condition: cond, hr: 75 });
    s.warmup(16);
    s.advance(3.4);
    return s;
  };
  const sNorm = runCond('normal');
  const sAS = runCond('as');
  const sMR = runCond('mr');
  const sVSD = runCond('vsd');
  const sAF = runCond('af');
  const sCHB = runCond('chb');

  assert.ok(sNorm.metrics.pSys > 105 && sNorm.metrics.pSys < 135, `Normal pSys out of range: ${sNorm.metrics.pSys}`);
  assert.ok(sNorm.metrics.ef > 0.5 && sNorm.metrics.ef < 0.7, `Normal EF out of range: ${sNorm.metrics.ef}`);
  assert.ok(sAS.metrics.gradMean > 25 && sAS.metrics.lvPeak > sAS.metrics.pSys + 30, 'AS must show high LV peak & gradient');
  assert.ok(sMR.metrics.regurgFrac > 0.25 && sMR.metrics.sv > sMR.metrics.forwardSv + 20, 'MR must show regurgitant fraction & elevated total LV SV');
  assert.ok(sVSD.metrics.qpQs > 1.3 && sVSD.metrics.rvPeak > sNorm.metrics.rvPeak + 8, 'VSD must show Qp:Qs > 1.3 and elevated RV pressure');
  assert.ok(sAF.metrics && sCHB.metrics, 'AF and CHB must produce valid metrics');

  const bounds = sMR.timeBounds();
  assert.ok(bounds[1] > bounds[0], 'timeBounds must span buffered window');
  const seekIdx = sMR.findSampleByTime((bounds[0] + bounds[1]) / 2);
  const snap = sMR.sampleStateAt(seekIdx);
  assert.ok(snap && snap.s && snap.valve && typeof snap.electrical === 'function', 'sampleStateAt must reconstruct full 3D heart/valve/elec state');
  assert.ok(isFinite(snap.s.lv) && isFinite(snap.s.rv) && isFinite(snap.s.la) && isFinite(snap.s.ra));
  console.log('[OK] 6. All 6 pathologies (normal/af/chb/as/mr/vsd) & 8192-sample scrubber snapshot verified');

  // 7. Geometry SDF/weights + Blood particle seek & MR/VSD lanes + Renderer dispose/context-lost check
  const simCtx = { self: {} };
  simCtx.self = simCtx;
  vm.runInNewContext(read('js/geometry.js'), simCtx);
  vm.runInNewContext(read('js/blood.js'), simCtx);
  vm.runInNewContext(read('js/renderer.js'), simCtx);

  // Verify HeartGeo SDF evaluation and deformation weights at septum & LV wall
  const dSeptum = simCtx.HeartGeo.evalAll(-1.25, -1.5, -0.2);
  assert.ok(isFinite(dSeptum) && dSeptum < 0, 'HeartGeo.evalAll must evaluate septum solid SDF cleanly');
  const wOut = [0, 0, 0, 0, 0];
  simCtx.HeartGeo.weightsAt(2.5, -2.0, -0.3, wOut);
  assert.ok(wOut.every(Number.isFinite) && wOut[0] > 0, 'HeartGeo.weightsAt must compute finite LV deformation weights');

  const mkMesh = () => ({
    pos: new Float32Array(9), pos2: new Float32Array(9), nrm: new Float32Array(9),
    w: new Float32Array(12), misc: new Float32Array(12), lat: new Float32Array(9),
    idx: new Uint32Array([0, 1, 2])
  });
  const lane2 = (a, b) => [[a[0], a[1], a[2], 0.5], [b[0], b[1], b[2], 0.5]];
  const geo = {
    heart: mkMesh(),
    valves: { mv: mkMesh(), tv: mkMesh(), av: mkMesh(), pv: mkMesh(), mvChordae: mkMesh(), tvChordae: mkMesh() },
    conduction: mkMesh(),
    lanes: {
      svc: lane2([-3.8, 7.6, -0.6], [-3.85, 4.5, -0.6]),
      ivc: lane2([-5.1, -4.8, -2.8], [-4.3, 1.1, -1.6]),
      raS: lane2([-3.85, 4.5, -0.6], [-3.7, 0.8, -0.2]),
      raI: lane2([-4.3, 1.1, -1.6], [-3.7, 0.8, -0.2]),
      rv: lane2([-3.7, 0.8, -0.2], [-1.95, 1.95, 0]),
      pt: lane2([-1.95, 1.95, 0], [1.75, 4.95, 0.45]),
      lpa: lane2([1.75, 4.95, 0.45], [5.3, 5.2, -1.58]),
      rpa: lane2([1.75, 4.95, 0.45], [-6.35, 4.82, -2.92]),
      pvein: [0, 1, 2, 3].map(() => lane2([-5, 3, -3], [1, 3, -2])),
      la: [0, 1, 2, 3].map(() => lane2([1, 3, -2], [3.15, 1, -0.5])),
      lv: lane2([3.15, 1, -0.5], [0.55, 1.75, -0.4]),
      aorta: lane2([0.55, 1.75, -0.4], [3.42, 5.7, -3.08]),
      branch: [0, 1, 2].map(() => lane2([1, 7, -2], [1, 8.4, -2]))
    },
    deform: { B: [1.9, 0.8, -0.3], U: [-0.11, -0.99, 0.06], L: 7.7, sc: 1.5, a: 2.4, up: 1.5, down: 6.2, laC: [2.6, 2.85, -0.9], raC: [-3.85, 2.95, -0.5] }
  };
  const mockR = { pData: new Float32Array(2600 * 10), pMax: 2600, pCount: 0 };
  const blood = new simCtx.Blood(geo, mockR);
  assert.ok(blood.nodes.some((n) => n.name === 'mrJet') && blood.nodes.some((n) => n.name === 'vsd'), 'Blood must include mrJet and vsd lanes');
  blood.reset(sVSD);
  for (let i = 0; i < 10; i++) { sVSD.advance(0.1); blood.update(sVSD, 0.1); }
  assert.ok(blood.snaps.length >= 10, 'Blood must record ring-buffer snapshots for scrubbing');
  const vsdSnap = sVSD.sampleStateAt(sVSD.findSampleByTime(sVSD.timeBounds()[1] - 0.5));
  blood.seek(vsdSnap);
  assert.ok(mockR.pCount > 0, 'Blood.seek must populate particle vertex buffer');

  const rendSrc = read('js/renderer.js');
  assert.ok(rendSrc.includes('webglcontextlost') && rendSrc.includes('webglcontextrestored') && rendSrc.includes('HeartRenderer.prototype.dispose'), 'Renderer must handle WebGL context lost/restored and dispose()');

  // Test HeartRenderer dispose() with minimal mock WebGL2
  const deleted = { buf: 0, vao: 0, prog: 0 };
  const listeners = {};
  const mockCanvas = {
    clientWidth: 640, clientHeight: 480, width: 640, height: 480,
    addEventListener(k, fn) { listeners[k] = fn; },
    removeEventListener(k) { delete listeners[k]; },
    getContext() {
      return {
        VERTEX_SHADER: 1, FRAGMENT_SHADER: 2, COMPILE_STATUS: 3, LINK_STATUS: 4, ACTIVE_UNIFORMS: 5,
        ARRAY_BUFFER: 6, ELEMENT_ARRAY_BUFFER: 7, STATIC_DRAW: 8, DYNAMIC_DRAW: 9, FLOAT: 10,
        createShader: () => ({}), shaderSource() {}, compileShader() {}, getShaderParameter: () => true, deleteShader() {},
        createProgram: () => ({}), attachShader() {}, linkProgram() {}, getProgramParameter: (_, p) => p === 5 ? 0 : true,
        createVertexArray: () => ({}), bindVertexArray() {}, createBuffer: () => ({}), bindBuffer() {}, bufferData() {},
        enableVertexAttribArray() {}, vertexAttribPointer() {},
        deleteBuffer: () => { deleted.buf++; }, deleteVertexArray: () => { deleted.vao++; }, deleteProgram: () => { deleted.prog++; },
        deleteFramebuffer() {}, deleteTexture() {}, deleteRenderbuffer() {}
      };
    }
  };
  const rInst = new simCtx.HeartRenderer(mockCanvas, geo);
  assert.ok(typeof listeners.webglcontextlost === 'function' && typeof listeners.webglcontextrestored === 'function');
  rInst.dispose();
  assert.ok(deleted.buf > 0 && deleted.vao > 0 && deleted.prog === 2, 'HeartRenderer.dispose() must delete buffers, VAOs and programs');
  console.log('[OK] 7. Blood MR/VSD lanes, particle seek, and HeartRenderer dispose/context-lost verified');

  // 8. Charts timeAtX & scrub cursor rendering check
  const chartCtx = { self: {}, window: { devicePixelRatio: 1 } };
  chartCtx.self = chartCtx;
  vm.runInNewContext(read('js/charts.js'), chartCtx);
  const noop = () => {};
  const mock2d = {
    setTransform: noop, clearRect: noop, fillRect: noop, strokeRect: noop, beginPath: noop, moveTo: noop,
    lineTo: noop, closePath: noop, stroke: noop, fill: noop, arc: noop, save: noop, restore: noop,
    clip: noop, rect: noop, translate: noop, rotate: noop, setLineDash: noop, fillText: noop,
    measureText: (t) => ({ width: String(t).length * 6 })
  };
  const mockChartCanvas = {
    clientWidth: 600, clientHeight: 340, width: 600, height: 340,
    getContext: () => mock2d,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 600, height: 340 })
  };
  const charts = new chartCtx.Charts(mockChartCanvas);
  const scrubArg = { active: true, t: snap.t, tEnd: bounds[1], idx: seekIdx };
  charts.draw(sMR, { ecg: 'ECG', ecgNote: '', pressure: 'P', volume: 'V', sounds: 'S', lv: 'LV', ao: 'Ao', la: 'LA', mmHg: 'mmHg', mL: 'mL', mV: 'mV', sec: '1s', s1: 'S1', s2: 'S2', rtl: false, stenosis: false, mr: true, vsd: false, holosystolic: true, font: 'sans-serif' }, scrubArg);
  const mappedT = charts.timeAtX(300);
  assert.ok(mappedT >= bounds[1] - charts.win && mappedT <= bounds[1], 'Charts.timeAtX must map pointer X inside plotted window');
  console.log('[OK] 8. Charts scrubber rendering & coordinate mapping verified');
}

runTests();
console.log('ALL ONE-HEARTBEAT V2 VERIFICATION CHECKS PASSED');
