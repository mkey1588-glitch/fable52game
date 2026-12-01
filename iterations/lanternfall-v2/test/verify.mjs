import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const indexPath = path.join(ROOT, 'index.html');
const corePath = path.join(ROOT, 'v2', 'core.js');
const indexHtml = fs.readFileSync(indexPath, 'utf8');
const coreSrc = fs.readFileSync(corePath, 'utf8');

// Load v2/core.js via classic browser-global execution in a fresh VM sandbox
const sandbox = { console, Math, Date, Number, String, Array, Object, RegExp, Set, Map, JSON, localStorage: undefined };
sandbox.globalThis = sandbox;
sandbox.window = sandbox;
vm.runInNewContext(coreSrc, sandbox, { filename: 'v2/core.js' });
const V2 = sandbox.LF_V2;
assert.ok(V2 && typeof V2 === 'object', 'v2/core.js must attach LF_V2 to globalThis/window');

const results = [];
function test(name, fn) {
  try {
    fn();
    results.push({ name, ok: true });
    console.log('PASS:', name);
  } catch (err) {
    results.push({ name, ok: false, err });
    console.error('FAIL:', name, '\n', err);
    process.exitCode = 1;
  }
}

test('1. Syntax check v2/core.js and all inline <script> blocks in index.html via vm.Script', () => {
  new vm.Script(coreSrc, { filename: 'v2/core.js' });
  const scriptMatches = [...indexHtml.matchAll(/<script(\s+[^>]*)?>([\s\S]*?)<\/script>/gi)];
  assert.ok(scriptMatches.length >= 2, 'Expected inline and external script tags in index.html');
  scriptMatches.forEach((m, idx) => {
    const attrs = m[1] || '';
    const srcMatch = attrs.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
    if (srcMatch) {
      const relSrc = srcMatch[1];
      assert.ok(!/^https?:\/\//i.test(relSrc), `External script src disallowed: ${relSrc}`);
      const resolved = path.resolve(ROOT, relSrc);
      assert.ok(fs.existsSync(resolved), `Local script asset missing: ${relSrc}`);
      return;
    }
    const code = m[2];
    if (code.trim()) {
      new vm.Script(code, { filename: `index.html#script-${idx}` });
    }
  });
});

test('2. 100% offline audit: zero https:// URLs, zero external links/fetches, only XHTML XML namespace', () => {
  const scriptMatches = [...indexHtml.matchAll(/<script(\s+[^>]*)?>([\s\S]*?)<\/script>/gi)];
  const appScript = scriptMatches.slice(2).map(m => m[2]).join('\n');
  for (const [label, text] of [['index.html', indexHtml], ['v2/core.js', coreSrc]]) {
    const httpsUrls = [...text.matchAll(/https:\/\/[^\s"'<>`)]+/gi)].map(m => m[0]);
    assert.deepEqual(httpsUrls, [], `Unexpected https:// URLs in ${label}: ${httpsUrls.join(', ')}`);

    const httpUrls = [...text.matchAll(/http:\/\/[^\s"'<>`)]+/gi)].map(m => m[0]);
    const disallowedHttp = httpUrls.filter(u => u !== 'http://www.w3.org/1999/xhtml');
    assert.deepEqual(disallowedHttp, [], `Unexpected http:// URLs in ${label}: ${disallowedHttp.join(', ')}`);
  }
  for (const [label, text] of [['appScript', appScript], ['v2/core.js', coreSrc]]) {
    assert.equal(/\bfetch\s*\(/.test(text), false, `Disallowed fetch() call in ${label}`);
    assert.equal(/\bXMLHttpRequest\b/.test(text), false, `Disallowed XMLHttpRequest in ${label}`);
  }
  const extLinks = [...indexHtml.matchAll(/<link\b[^>]*\bhref\s*=\s*["'](https?:\/\/[^"']+)["']/gi)];
  assert.equal(extLinks.length, 0, 'External <link> tags must be removed');
});

test('3. Storage namespace migration and XSS / NaN defensive helpers', () => {
  assert.equal(indexHtml.includes('lanternfall.v1'), false, 'Old lanternfall.v1 key must not remain');
  assert.equal(coreSrc.includes('lanternfall.v1'), false, 'Old lanternfall.v1 key must not remain in core.js');

  for (const [k, v] of Object.entries(V2.STORAGE_KEYS)) {
    assert.ok(v.startsWith('lanternfall.v2.'), `Key ${k} must use lanternfall.v2.* prefix, got ${v}`);
  }

  assert.equal(V2.escapeHTML('<script>alert("x&y\'z")</script>'), '&lt;script&gt;alert(&quot;x&amp;y&#39;z&quot;)&lt;/script&gt;');
  assert.equal(V2.safeParseJSON('{corrupt json', 'fallback'), 'fallback');
  assert.equal(V2.safeParseJSON('', 123), 123);
  assert.equal(V2.finiteNum(NaN, 5), 5);
  assert.equal(V2.finiteNum(Infinity, 5), 5);
  assert.equal(V2.finiteNum(99, 5, 0, 10), 10);
  assert.equal(V2.finiteNum(-3, 5, 0, 10), 0);
});

test('4. Complete EN <-> ZH i18n dictionary alignment and index.html key verification', () => {
  function compareShape(a, b, trail) {
    assert.equal(typeof a, typeof b, `Type mismatch at ${trail}`);
    if (a && typeof a === 'object' && !Array.isArray(a)) {
      const ka = Object.keys(a).sort();
      const kb = Object.keys(b).sort();
      assert.deepEqual(ka, kb, `Dictionary key mismatch at ${trail}`);
      for (const k of ka) compareShape(a[k], b[k], `${trail}.${k}`);
    } else if (typeof a === 'string') {
      assert.ok(a.trim().length > 0, `Empty EN string at ${trail}`);
      assert.ok(b.trim().length > 0, `Empty ZH string at ${trail}`);
    }
  }
  compareShape(V2.I18N.en, V2.I18N.zh, 'I18N');

  const expectedHeroes = ['warden', 'reaver', 'fletcher', 'lamplighter', 'apothecary', 'rimebinder'];
  for (const cls of expectedHeroes) {
    assert.ok(V2.I18N.en.heroes[cls], `Missing EN hero ${cls}`);
    assert.ok(V2.I18N.zh.heroes[cls], `Missing ZH hero ${cls}`);
    assert.notEqual(V2.I18N.en.heroes[cls].name, V2.I18N.zh.heroes[cls].name);
  }
  const expectedSkills = [
    'bash', 'hold', 'riposte',
    'cleave', 'sunder', 'wind',
    'aimed', 'volley', 'pin',
    'flare', 'kindle', 'cinder',
    'tonic', 'firepot', 'quick',
    'lance', 'hoar', 'shatter'
  ];
  for (const sk of expectedSkills) {
    assert.ok(V2.I18N.en.skills[sk], `Missing EN skill ${sk}`);
    assert.ok(V2.I18N.zh.skills[sk], `Missing ZH skill ${sk}`);
  }
  for (const b of V2.CAMPFIRE_BLESSINGS) {
    assert.ok(V2.I18N.en.blessings[b.id], `Missing EN blessing ${b.id}`);
    assert.ok(V2.I18N.zh.blessings[b.id], `Missing ZH blessing ${b.id}`);
  }

  // Verify every static T('key') and V2.t(..., 'key') literal in index.html exists in both EN and ZH UI dicts
  const keyMatches = [
    ...indexHtml.matchAll(/\bT\(\s*'([a-zA-Z0-9_]+)'/g),
    ...indexHtml.matchAll(/V2\.t\(\s*[^,]+,\s*'([a-zA-Z0-9_]+)'/g)
  ];
  assert.ok(keyMatches.length > 30, 'Expected UI translation key calls in index.html');
  for (const m of keyMatches) {
    const k = m[1];
    assert.ok(Object.prototype.hasOwnProperty.call(V2.I18N.en.ui, k), `Missing EN ui key used in index.html: ${k}`);
    assert.ok(Object.prototype.hasOwnProperty.call(V2.I18N.zh.ui, k), `Missing ZH ui key used in index.html: ${k}`);
  }
});

test('5. Quality presets (high / balanced / performance) and adaptive DPR scaling', () => {
  assert.deepEqual([...V2.QUALITY_ORDER], ['high', 'balanced', 'performance']);
  const hi = V2.getQualityPreset('high');
  const bal = V2.getQualityPreset('balanced');
  const perf = V2.getQualityPreset('performance');
  assert.equal(hi.msaa, 4);
  assert.equal(hi.apertureMul, 1);
  assert.equal(bal.msaa, 2);
  assert.equal(bal.apertureMul, 0);
  assert.equal(perf.msaa, 0);
  assert.equal(perf.bloomPass, false);
  assert.equal(perf.shadows, false);

  const rHi = V2.computeRenderScale(1920, 1080, 2, 'high', 1.0);
  const rBal = V2.computeRenderScale(1920, 1080, 2, 'balanced', 1.0);
  const rPerf = V2.computeRenderScale(1920, 1080, 2, 'performance', 1.0);
  assert.ok(rHi.width * rHi.height <= hi.cap + 5000);
  assert.ok(rBal.width * rBal.height <= bal.cap + 5000);
  assert.ok(rPerf.width * rPerf.height <= perf.cap + 5000);
  assert.ok(rPerf.scale <= rBal.scale && rBal.scale <= rHi.scale);

  const stepped = V2.stepAdaptiveScale(1.0, 44, 'balanced');
  assert.ok(stepped < 1.0 && stepped >= 0.72, `Expected adaptive downscale on 44 FPS, got ${stepped}`);
  assert.equal(V2.stepAdaptiveScale(1.0, 40, 'performance'), 1.0);
});

test('6. Tactical Squad Formations (wedge / circle / spread) positioning & buffs', () => {
  assert.deepEqual([...V2.FORMATION_ORDER], ['wedge', 'circle', 'spread']);
  assert.ok(V2.getFormationModifiers('wedge', 'warden', false).dmgMul > 1);
  assert.ok(V2.getFormationModifiers('circle', 'warden', false).armorBonus > 0);
  assert.ok(V2.getFormationModifiers('circle', 'lamplighter', true).regenMul > 1);
  assert.ok(V2.getFormationModifiers('spread', 'fletcher', true).atkSpeedMul > 1);
  assert.ok(V2.getFormationModifiers('spread', 'warden', false).aoeTakenMul < 1);

  const party = [
    { cls: 'warden', C: { ranged: false } },
    { cls: 'reaver', C: { ranged: false } },
    { cls: 'fletcher', C: { ranged: true } },
    { cls: 'lamplighter', C: { ranged: true } }
  ];
  const anchorX = 10;
  const pathZ = () => 0;

  for (const fid of V2.FORMATION_ORDER) {
    const coords = party.map(h => V2.computeFormationSlot(h, party, anchorX, pathZ, null, fid));
    coords.forEach(([sx, sz]) => {
      assert.ok(Number.isFinite(sx) && Number.isFinite(sz));
    });
    // Ensure all 4 heroes occupy distinct positions
    const unique = new Set(coords.map(([sx, sz]) => `${sx.toFixed(2)},${sz.toFixed(2)}`));
    assert.equal(unique.size, 4, `Formation ${fid} should assign 4 distinct positions`);
  }

  // In Circle formation, Lamplighter stays near center while guards stay on perimeter ~2.05m
  const lampPos = V2.computeFormationSlot(party[3], party, anchorX, pathZ, null, 'circle');
  const wardenPos = V2.computeFormationSlot(party[0], party, anchorX, pathZ, null, 'circle');
  assert.ok(Math.hypot(lampPos[0] - anchorX, lampPos[1]) < 0.5);
  assert.ok(Math.hypot(wardenPos[0] - anchorX, wardenPos[1]) > 1.5);
});

test('7. Campfire 3-Pick-1 Relic / Blessing draft and stat aggregation', () => {
  assert.equal(V2.CAMPFIRE_BLESSINGS.length, 12);
  let seed = 0.13;
  const rng = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const offer = V2.offerCampfireBlessings(rng, {});
  assert.equal(offer.length, 3);
  assert.equal(new Set(offer.map(b => b.id)).size, 3);

  const stats = V2.aggregateBlessingStats({
    bl_cinder_oil: 2,
    bl_bright_wick: 1,
    bl_hawkeye_charm: 2,
    bl_hearth_brew: 1
  });
  assert.ok(Math.abs(stats.fireDmgMul - 1.44) < 1e-6);
  assert.ok(Math.abs(stats.flareGainMul - 1.25) < 1e-6);
  assert.ok(Math.abs(stats.lightMul - 1.15) < 1e-6);
  assert.ok(Math.abs(stats.critChance - 0.20) < 1e-6);
  assert.equal(stats.maxTonicBonus, 1);

  const pickIdx = V2.pickStewardBlessing(offer, {});
  assert.ok(pickIdx >= 0 && pickIdx < offer.length);
});

test('8. Persistent Run Chronicle & Best Depth records (lanternfall.v2.records)', () => {
  const mem = new Map();
  const mockStorage = {
    getItem: k => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v))
  };

  mem.set(V2.STORAGE_KEYS.records, '{corrupt json!!!');
  const recovered = V2.loadRecords(mockStorage);
  assert.equal(recovered.bestDepth, 0);
  assert.deepEqual([...recovered.chronicle], []);

  let rec = V2.updateBestDepth(recovered, 4, 7, 125);
  assert.equal(rec.bestDepth, 4);
  assert.equal(rec.bestLevel, 7);

  rec = V2.recordRunEntry(rec, {
    stage: 6,
    reach: 'ASH FEN',
    level: 11,
    time: 412,
    kills: 84,
    lit: 5,
    embers: 36,
    party: ['warden', 'reaver', 'fletcher', 'lamplighter'],
    blessings: ['bl_cinder_oil', 'bl_bright_wick'],
    formation: 'circle',
    reason: 'fallen'
  });
  assert.equal(rec.bestDepth, 6);
  assert.equal(rec.totalRuns, 1);
  assert.equal(rec.totalKills, 84);
  assert.equal(rec.totalWaylights, 5);
  assert.equal(rec.chronicle.length, 1);
  assert.equal(rec.chronicle[0].formation, 'circle');

  const saved = V2.saveRecords(mockStorage, rec);
  assert.equal(saved.bestDepth, 6);
  const reloaded = V2.loadRecords(mockStorage);
  assert.equal(reloaded.bestDepth, 6);
  assert.equal(reloaded.chronicle[0].kills, 84);
});

test('9. Lifecycle hooks in index.html (visibilitychange pause, Web Audio suspend/resume, P1 flows)', () => {
  assert.ok(indexHtml.includes("document.addEventListener('visibilitychange'"));
  assert.ok(indexHtml.includes('LF.onVisibilityChange'));
  assert.ok(indexHtml.includes('LF.audio.suspend'));
  assert.ok(indexHtml.includes('LF.audio.resume'));
  assert.ok(indexHtml.includes('LF.clearTransientInputs'));
  assert.ok(indexHtml.includes('V2.stepAdaptiveScale'));
  assert.ok(indexHtml.includes('G.openCampfireDraft'));
  assert.ok(indexHtml.includes("G.state = 'campfire'"));
  assert.ok(indexHtml.includes('G.cycleFormation'));
  assert.ok(indexHtml.includes('G.cycleQuality'));
  assert.ok(indexHtml.includes('G.toggleLang'));
  assert.ok(indexHtml.includes('G.togglePause'));
  assert.ok(indexHtml.includes('pauseOverlay'));
});

if (process.exitCode) {
  console.error(`\nVerification failed: ${results.filter(r => !r.ok).length} test(s) failed.`);
  process.exit(1);
}
console.log(`\nAll ${results.length} Lanternfall V2 verification checks passed cleanly.`);
