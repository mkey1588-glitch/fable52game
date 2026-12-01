#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
let passed = 0;
function check(name, fn) {
  try {
    const res = fn();
    if (res && typeof res.then === 'function') {
      return res.then(() => {
        passed++;
        console.log('PASS  ' + name);
      });
    }
    passed++;
    console.log('PASS  ' + name);
  } catch (err) {
    console.error('FAIL  ' + name + ': ' + (err && err.stack || err));
    process.exitCode = 1;
  }
}

async function main() {
  const indexPath = path.join(ROOT, 'index.html');
  const pelicanPath = path.join(ROOT, 'pelican.html');
  const srcDir = path.join(ROOT, 'src');

  const indexHtml = fs.readFileSync(indexPath, 'utf8');
  const pelicanHtml = fs.readFileSync(pelicanPath, 'utf8');
  const srcFiles = fs.readdirSync(srcDir).filter(f => f.endsWith('.js')).sort();

  await check('index.html and pelican.html exist and are synchronized', () => {
    assert.ok(indexHtml.length > 500000, 'index.html seems too small');
    assert.equal(indexHtml, pelicanHtml, 'index.html and pelican.html must match');
    assert.ok(indexHtml.includes('85-v2-i18n.js'), 'index.html must include 85-v2-i18n.js');
    assert.ok(indexHtml.includes('90-player.js'), 'index.html must include 90-player.js');
    assert.ok(indexHtml.includes('visibilitychange'), 'index.html must include V2 visibilitychange handler');
  });

  await check('All src/*.js modules parse cleanly with vm.Script', () => {
    assert.ok(srcFiles.length >= 15, 'Expected at least 15 src modules');
    for (const f of srcFiles) {
      const code = fs.readFileSync(path.join(srcDir, f), 'utf8');
      new vm.Script(code, { filename: 'src/' + f });
    }
  });

  await check('All inline <script> blocks in index.html & pelican.html parse cleanly', () => {
    for (const [label, html] of [['index.html', indexHtml], ['pelican.html', pelicanHtml]]) {
      const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
      let m, count = 0;
      while ((m = re.exec(html)) !== null) {
        const attrs = m[1] || '';
        assert.ok(!/\bsrc\s*=/i.test(attrs), `${label} must not reference external <script src>`);
        new vm.Script(m[2], { filename: `${label}#script-${count}` });
        count++;
      }
      assert.equal(count, srcFiles.length, `${label} script count should match src/*.js`);
    }
  });

  await check('100% offline: zero external URLs, zero network APIs, valid relative refs', () => {
    const forbidden = [
      /https?:\/\//i,
      /<link\b[^>]*href\s*=/i,
      /<script\b[^>]*src\s*=/i,
      /@import\b/i,
      /\bfetch\s*\(/,
      /\bXMLHttpRequest\b/,
      /\bWebSocket\b/,
      /\bnavigator\.sendBeacon\b/,
      /\.innerHTML\s*=/
    ];
    for (const [label, text] of [['index.html', indexHtml], ['pelican.html', pelicanHtml], ...srcFiles.map(f => ['src/' + f, fs.readFileSync(path.join(srcDir, f), 'utf8')])]) {
      for (const rx of forbidden) {
        assert.equal(rx.test(text), false, `${label} matched forbidden pattern ${rx}`);
      }
    }
    const refRe = /\b(?:src|href)\s*=\s*["']([^"']+)["']/gi;
    let m;
    while ((m = refRe.exec(indexHtml)) !== null) {
      const ref = m[1];
      if (ref.startsWith('#') || ref.startsWith('data:')) continue;
      assert.ok(fs.existsSync(path.join(ROOT, ref)), `Missing relative asset: ${ref}`);
    }
  });

  await check('Core + Stage + Staging + V2 i18n runtime contract & dictionary alignment', () => {
    const store = new Map();
    const ctx = {
      console,
      Math,
      Number,
      String,
      Boolean,
      Array,
      Object,
      Map,
      Set,
      Float32Array,
      Uint8ClampedArray,
      Promise,
      URLSearchParams,
      localStorage: {
        getItem: k => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => store.set(k, String(v))
      }
    };
    ctx.window = ctx;
    vm.createContext(ctx);
    for (const f of ['00-core.js', '05-stage.js', '06-staging.js', '85-v2-i18n.js']) {
      vm.runInContext(fs.readFileSync(path.join(srcDir, f), 'utf8'), ctx, { filename: f });
    }
    const PEL = ctx.PEL;
    assert.equal(PEL.DUR, 60);
    assert.equal(PEL.FPS, 60);
    assert.equal(PEL.TWOS, 12);
    assert.equal(PEL.SHOTS.length, 18);
    assert.equal(PEL.CUTS.length, 19);

    const enKeys = Object.keys(PEL.i18n.en).sort();
    const zhKeys = Object.keys(PEL.i18n.zh).sort();
    assert.deepEqual(enKeys, zhKeys, 'EN and ZH i18n keys must match 100%');
    for (const k of enKeys) {
      assert.equal(typeof PEL.i18n.en[k], 'string');
      assert.equal(typeof PEL.i18n.zh[k], 'string');
      assert.ok(PEL.i18n.en[k].length > 0, `Empty EN key: ${k}`);
      assert.ok(PEL.i18n.zh[k].length > 0, `Empty ZH key: ${k}`);
    }

    for (const sh of PEL.SHOTS) {
      const meta = PEL.getShotMeta(sh.id);
      assert.equal(meta.swatch.length, 2, `Missing swatch for ${sh.id}`);
      assert.ok(meta.title.en && meta.title.zh, `Missing bilingual title for ${sh.id}`);
      assert.ok(meta.framing.en && meta.framing.zh, `Missing bilingual framing for ${sh.id}`);
      assert.ok(meta.note.en && meta.note.zh, `Missing bilingual note for ${sh.id}`);
      assert.ok(meta.caption.en && meta.caption.zh, `Missing bilingual caption for ${sh.id}`);

      const subEn = PEL.getSubtitleAt(sh.t0 + 0.1, 'en');
      const subZh = PEL.getSubtitleAt(sh.t0 + 0.1, 'zh');
      assert.equal(subEn.shotId, sh.id);
      assert.equal(subZh.shotId, sh.id);
      assert.ok(subEn.text.length > 0 && subZh.text.length > 0);
    }

    // Inspect key story moments
    for (const t of [0.5, 19.5, 31.2, 44.0, 52.0, 58.0]) {
      const info = PEL.inspectShot(t);
      assert.ok(info.shot && info.shot.id);
      assert.ok(Number.isFinite(info.frame));
      assert.ok(Number.isFinite(info.speed));
      assert.ok(Number.isFinite(info.gust));
      assert.ok(Array.isArray(info.beats));
    }
    assert.equal(PEL.inspectShot(44.0).shot.id, 's14');
    assert.ok(PEL.inspectShot(44.0).beats.some(b => b.name === 'contact'));

    // Storage namespace + corruption/SecurityError resilience
    assert.equal(PEL.storage.PREFIX, 'pelican.v2.');
    PEL.setLang('zh');
    assert.equal(store.get('pelican.v2.lang'), 'zh');
    assert.equal(PEL.getLang(), 'zh');
    store.set('pelican.v2.lang', 'invalid');
    assert.equal(PEL.getLang(), 'en');
    store.set('pelican.v2.speed', 'NaN');
    assert.equal(PEL.storage.readNumPref('speed', 1, 0.5, 2, [0.5, 1, 1.5, 2]), 1);
    store.set('pelican.v2.speed', '999');
    assert.equal(PEL.storage.readNumPref('speed', 1, 0.5, 2, [0.5, 1, 1.5, 2]), 1);
  });

  await check('Storage try/catch survives throwing localStorage', () => {
    const ctx = {
      console,
      Math,
      Number,
      String,
      Object,
      Array,
      localStorage: {
        getItem() { throw new Error('SecurityError'); },
        setItem() { throw new Error('QuotaExceededError'); }
      },
      PEL: { clamp: (x, a, b) => Math.max(a, Math.min(b, x)), shotAt: () => ({ id: 's01', t0: 0, t1: 2.6, i: 0 }) }
    };
    vm.createContext(ctx);
    vm.runInContext(fs.readFileSync(path.join(srcDir, '85-v2-i18n.js'), 'utf8'), ctx);
    assert.equal(ctx.PEL.getLang(), 'en');
    assert.equal(ctx.PEL.storage.writePref('lang', 'zh'), false);
  });

  await check('Player V2 behavioral suite (visibilitychange, suspend, chapters, inspector, PNG export)', async () => {
    const store = new Map();
    const docListeners = {};
    const winListeners = {};
    let suspendCalls = 0;
    let resumeCalls = 0;
    let downloads = [];
    let rafCallbacks = [];

    function makeCtx2d() {
      return {
        setTransform() {}, save() {}, restore() {}, transform() {}, translate() {}, scale() {},
        beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, quadraticCurveTo() {},
        ellipse() {}, rect() {}, clip() {}, fill() {}, stroke() {}, clearRect() {}, fillRect() {},
        drawImage() {}, createPattern() { return {}; }, getTransform() { return { a: 1 }; },
        globalAlpha: 1, globalCompositeOperation: 'source-over', fillStyle: '#000', strokeStyle: '#000',
        lineWidth: 1, imageSmoothingEnabled: true, imageSmoothingQuality: 'high'
      };
    }

    function makeNode(tag) {
      const clsSet = new Set();
      const children = [];
      const listeners = {};
      const node = {
        tagName: String(tag).toUpperCase(),
        style: {},
        dataset: {},
        children,
        textContent: '',
        value: '',
        type: '',
        min: '',
        max: '',
        step: '',
        href: '',
        download: '',
        width: 1920,
        height: 1080,
        classList: {
          add: (...c) => c.forEach(x => clsSet.add(x)),
          remove: (...c) => c.forEach(x => clsSet.delete(x)),
          toggle: (c, force) => {
            const on = force === undefined ? !clsSet.has(c) : !!force;
            if (on) clsSet.add(c); else clsSet.delete(c);
            return on;
          },
          contains: c => clsSet.has(c)
        },
        setAttribute(k, v) { this['attr_' + k] = String(v); },
        getAttribute(k) { return this['attr_' + k] || null; },
        appendChild(ch) { children.push(ch); return ch; },
        remove() {},
        scrollIntoView() {},
        addEventListener(ev, fn) { (listeners[ev] || (listeners[ev] = [])).push(fn); },
        dispatchEvent(ev) {
          const list = listeners[ev.type] || [];
          for (const fn of list) fn(ev);
        },
        click() {
          if (this.tagName === 'A' && this.download) downloads.push({ download: this.download, href: this.href });
          this.dispatchEvent({ type: 'click' });
        },
        getContext() { return makeCtx2d(); },
        toBlob(cb) { cb({ size: 123, type: 'image/png' }); },
        toDataURL() { return 'data:image/png;base64,MOCK'; }
      };
      return node;
    }

    const filmCanvas = makeNode('canvas');
    filmCanvas.id = 'film';
    const doc = {
      hidden: false,
      fullscreenElement: null,
      activeElement: null,
      head: makeNode('head'),
      body: makeNode('body'),
      documentElement: makeNode('html'),
      title: 'The Last Good Pelican',
      getElementById(id) { return id === 'film' ? filmCanvas : null; },
      createElement: tag => makeNode(tag),
      addEventListener(ev, fn) { (docListeners[ev] || (docListeners[ev] = [])).push(fn); }
    };

    function MockGain() {
      return {
        gain: {
          value: 1,
          cancelScheduledValues() {},
          setValueAtTime() {},
          setTargetAtTime(v) { this.value = v; },
          linearRampToValueAtTime() {}
        },
        connect() {}
      };
    }
    class MockAudioContext {
      constructor() {
        this.state = 'running';
        this.currentTime = 1.0;
        this.outputLatency = 0;
        this.destination = {};
      }
      createGain() { return MockGain(); }
      suspend() { suspendCalls++; this.state = 'suspended'; return Promise.resolve(); }
      resume() { resumeCalls++; this.state = 'running'; return Promise.resolve(); }
    }

    const sandbox = {
      console, Math, Number, String, Boolean, Array, Object, Map, Set, Promise,
      Float32Array, Uint8ClampedArray, URLSearchParams,
      innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1,
      location: { search: '' },
      performance: { now: () => 1000 },
      setTimeout, clearTimeout,
      requestAnimationFrame: fn => { rafCallbacks.push(fn); return rafCallbacks.length; },
      AudioContext: MockAudioContext,
      URL: { createObjectURL: () => 'blob:mock-png', revokeObjectURL() {} },
      localStorage: {
        getItem: k => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => store.set(k, String(v))
      },
      document: doc,
      addEventListener(ev, fn) { (winListeners[ev] || (winListeners[ev] = [])).push(fn); }
    };
    sandbox.window = sandbox;
    vm.createContext(sandbox);

    for (const f of ['00-core.js', '05-stage.js', '06-staging.js', '85-v2-i18n.js']) {
      vm.runInContext(fs.readFileSync(path.join(srcDir, f), 'utf8'), sandbox, { filename: f });
    }
    // Stub PEL.render, PEL.bg, PEL.sound for fast player verification
    let renderCalls = 0;
    sandbox.PEL.render = (c, t) => { renderCalls++; };
    sandbox.PEL.bg = { sets: { town: { layers: [{ name: 'sky', d: 0, pass: 'back', w: 2240, h: 1200 }] } } };
    sandbox.PEL.sound = { create: () => ({ schedule() {}, stop() {} }) };
    sandbox.PEL.init = async () => {};

    vm.runInContext(fs.readFileSync(path.join(srcDir, '90-player.js'), 'utf8'), sandbox, { filename: '90-player.js' });
    // Flush microtasks so PEL.init().then(...) runs
    await new Promise(r => setTimeout(r, 20));

    const film = sandbox.window.__film;
    assert.ok(film && film.ready === true, '__film.ready must become true');
    assert.match(film.state(), /^title/);

    // Play and test visibilitychange auto-pause + Web Audio suspend
    film.play(12);
    assert.match(film.state(), /^play/);
    doc.hidden = true;
    for (const fn of (docListeners.visibilitychange || [])) fn();
    assert.match(film.state(), /^paused/, 'visibilitychange hidden must pause playback');
    assert.ok(suspendCalls >= 1, 'AudioContext.suspend must be called on hidden tab');

    // Bilingual switch + persistence
    film.setLang('zh');
    assert.equal(film.getLang(), 'zh');
    assert.equal(store.get('pelican.v2.lang'), 'zh');

    // Jump to shot 14 (s14) & verify Storyboard Shot Inspector
    film.jumpShot(13);
    assert.equal(film.time(), 41.4);
    const insp = film.inspect();
    assert.equal(insp.shot.id, 's14');
    assert.equal(insp.meta.title.zh, '触碰');

    // Toggle chapters & inspector panels cleanly
    film.toggleChapters(true);
    film.toggleInspector(true);

    // 1-Click PNG snapshot export
    const prevRenders = renderCalls;
    film.exportPng();
    assert.ok(renderCalls > prevRenders, 'exportPng must invoke PEL.render on 1920x1080 canvas');
    assert.equal(downloads.length, 1, 'exportPng must trigger PNG download');
    assert.match(downloads[0].download, /^the-last-good-pelican-s14-f\d{4}\.png$/);

    // Verify deltaTime clamping in 90-player.js source
    const p90 = fs.readFileSync(path.join(srcDir, '90-player.js'), 'utf8');
    assert.ok(p90.includes('Math.min(rawDt, 0.1)'), '90-player.js must clamp deltaTime');
  });

  console.log(`\nSummary: ${passed} checks passed.`);
  if (process.exitCode && process.exitCode !== 0) process.exit(process.exitCode);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
