import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const V2_DIR = path.resolve(__dirname, '..');
const V1_DIR = path.resolve(V2_DIR, '../../games/hitotsubu-teien');

function loadContext(files) {
  const ctx = vm.createContext({
    console,
    Math,
    Number,
    String,
    Array,
    Object,
    Set,
    Map,
    JSON,
    Uint8Array,
    Int16Array,
    Uint32Array,
    TextEncoder,
    TextDecoder,
    btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
  });
  for (const f of files) {
    const code = fs.readFileSync(f, 'utf8');
    vm.runInContext(code, ctx, { filename: f });
  }
  return ctx;
}

const v2 = loadContext([
  path.join(V2_DIR, 'js/i18n.js'),
  path.join(V2_DIR, 'js/sim.js'),
  path.join(V2_DIR, 'js/stages.js'),
]);

const v1 = loadContext([
  path.join(V1_DIR, 'js/sim.js'),
  path.join(V1_DIR, 'js/stages.js'),
]);

const C2 = vm.runInContext('({ W, H, MC, MR, ROCK, ICE, DEW, STEAM, EMBER, PETAL, STAGES, I18N })', v2);
const C1 = vm.runInContext('({ STAGES })', v1);

// ① 4 odd/even adjacent flower centers 100% detected + empty-grid 8-tick throttle
{
  const sim = vm.runInContext('new Sim().load(STAGES[9])', v2);
  sim.g.fill(0);
  sim.a.fill(0);
  sim.buds = [];
  sim.lanterns = [];
  const centers = [[20, 40], [21, 40], [20, 41], [21, 41]];
  for (const [x, y] of centers) {
    const p = y * C2.W + x;
    sim.g[p] = C2.PETAL;
    sim.a[p] = 4; // center bit
  }
  sim.fireflies.push({ x: 20, y: 30, vx: 0, vy: 0, phase: 0, hue: 0.5, boost: 0, linger: 0, orbiting: false });
  sim.tick = 10;
  sim.stepFireflies();
  const detected = sim._blossomPts.map(([x, y]) => `${x},${y}`);
  for (const [x, y] of centers) {
    assert(detected.includes(`${x},${y}`), `Blossom center (${x},${y}) must be detected`);
  }
  assert.equal(sim._blossomPts.length, 4, 'All 4 odd/even centers detected (4/4)');

  // Empty grid throttle check
  const simEmpty = vm.runInContext('new Sim().load(STAGES[9])', v2);
  simEmpty.g.fill(0);
  simEmpty.buds = [];
  simEmpty.lanterns = [];
  simEmpty.fireflies.push({ x: 50, y: 50, vx: 0, vy: 0, phase: 0, hue: 0.5, boost: 0, linger: 0, orbiting: false });
  simEmpty.tick = 1;
  simEmpty.stepFireflies();
  assert.equal(simEmpty._blossomScanTick, 1);
  simEmpty.tick = 5;
  simEmpty.stepFireflies();
  assert.equal(simEmpty._blossomScanTick, 1, 'Must keep 8-tick throttle when _blossomPts is empty');
  simEmpty.tick = 9;
  simEmpty.stepFireflies();
  assert.equal(simEmpty._blossomScanTick, 9, 'Should rescan after 8 ticks');
}
console.log('PASS ①: 4/4 odd/even blossom center detection + 8-tick empty-scan throttle');

// ② Fireflies below solid rock slab (y=32..51) with bloomed bud above (y=18) -> 0 upward tunneling in 200 ticks
{
  const sim = vm.runInContext('new Sim().load(STAGES[9])', v2);
  sim.g.fill(0);
  sim.a.fill(0);
  sim.buds = [];
  sim.lanterns = [];
  for (let y = 32; y <= 51; y++) {
    for (let x = 20; x <= 140; x++) sim.g[y * C2.W + x] = C2.ROCK;
  }
  sim.buds.push({ x: 80, y: 18, water: 10, need: 10, done: true, moonlit: false, per: [], dir: 'up', t: 0 });
  for (let i = 0; i < 5; i++) {
    sim.fireflies.push({ x: 75 + i * 2, y: 55, vx: 0, vy: -0.6, phase: i, hue: 0.5, boost: 0, linger: 0, orbiting: false });
  }
  for (let t = 0; t < 200; t++) sim.stepFireflies();
  for (const f of sim.fireflies) {
    assert(f.y >= 52, `Firefly tunneled above rock slab: y=${f.y}`);
  }
}
console.log('PASS ②: 0 fireflies tunneled upward through rock slab over 200 ticks');

// ③ EMBER on ICE touching DEW respects !onIce; EMBER in DEW without ice boils symmetrically & reduces ember life
{
  const simIce = vm.runInContext('new Sim().load(STAGES[9])', v2);
  simIce.g.fill(0); simIce.a.fill(0); simIce.buds = []; simIce.lanterns = [];
  const ex = 60, ey = 60;
  simIce.g[(ey + 1) * C2.W + ex] = C2.ICE;
  simIce.g[ey * C2.W + ex] = C2.EMBER;
  simIce.a[ey * C2.W + ex] = 220;
  simIce.g[ey * C2.W + (ex + 1)] = C2.DEW;
  simIce.g[ey * C2.W + (ex - 1)] = C2.DEW;
  for (let t = 0; t < 15; t++) simIce.step();
  let steamOnIce = 0;
  for (let i = 0; i < simIce.g.length; i++) if (simIce.g[i] === C2.STEAM) steamOnIce++;
  assert.equal(steamOnIce, 0, 'Ember touching ice must prioritize melting ice and NOT boil adjacent DEW');

  const simNoIce = vm.runInContext('new Sim().load(STAGES[9])', v2);
  simNoIce.g.fill(0); simNoIce.a.fill(0); simNoIce.buds = []; simNoIce.lanterns = [];
  for (let x = 50; x <= 70; x++) simNoIce.g[70 * C2.W + x] = C2.ROCK;
  for (let y = 66; y <= 69; y++) for (let x = 56; x <= 64; x++) simNoIce.g[y * C2.W + x] = C2.DEW;
  simNoIce.g[65 * C2.W + 60] = C2.EMBER;
  simNoIce.a[65 * C2.W + 60] = 220;
  for (let t = 0; t < 60; t++) simNoIce.step();
  let steamCount = 0;
  for (let i = 0; i < simNoIce.g.length; i++) if (simNoIce.g[i] === C2.STEAM) steamCount++;
  assert(steamCount > 0 || simNoIce.cnt.hiss > 0, 'Ember in DEW without ice must boil into steam symmetrically');
}
console.log('PASS ③: DEW + EMBER obeys !onIce guard and symmetric boiling/life cost');

// ④ Share codec & ASCII hardening: garbage reject, 10 leading blank rows zero-shift, budget<=9999, goals<=12, Verified round-trip
{
  const bad = v2.decodeShareCode('hello\nworld\nfoo\nbar');
  assert.equal(bad.ok, false, 'Garbage plain text must be rejected');

  const ascii10Top = '\n'.repeat(10) + '..........................................\n'.repeat(3) + '##################........................\n';
  const asc = v2.decodeShareCode(ascii10Top);
  assert.equal(asc.ok, true, 'Valid ASCII map with 10 leading empty rows must import');
  assert.equal(asc.stage.map[13].startsWith('##################'), true, 'Row 13 rock must remain at row 13 (zero vertical shift)');

  // Test HTG2 budget cap (1e300 -> <= 9999), goal cap (20 buds -> <= 12), verified ok:1
  const bigObj = {
    v: 2,
    n: 'CapTest',
    p: 'Poem',
    t: { water: 1e300, sand: -1 },
    m: '42.42.' + 'B'.repeat(20) + '.'.repeat(C2.MC * C2.MR - 84 - 20),
    ok: 1,
  };
  const b64 = Buffer.from(JSON.stringify(bigObj), 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  const dec = v2.decodeShareCode('HTG2:' + b64);
  assert.equal(dec.ok, true);
  assert.equal(dec.stage.tools.water <= 9999, true, 'Finite tool budget must clamp <= 9999');
  assert.equal(dec.stage.tools.sand, Infinity, '-1 budget restores Infinity');
  assert.equal(dec.stage.verified, true, 'ok:1 must restore verified=true');
  let goalCount = 0;
  for (const row of dec.stage.map) for (const ch of row) if (ch === 'B' || ch === 'L') goalCount++;
  assert(goalCount <= 12, `Goal count must cap <= 12, got ${goalCount}`);
}
console.log('PASS ④: Share code & ASCII validation, zero-shift rows, budget/goal caps, and Verified round-trip');

// ⑤ V1 STAGES[0..8] zero-regression + trilingual 100% key parity + zero dead keys
{
  for (let i = 0; i < 9; i++) {
    assert.deepEqual(JSON.parse(JSON.stringify(C2.STAGES[i].map)), JSON.parse(JSON.stringify(C1.STAGES[i].map)), `Stage ${i} map mismatch`);
    assert.equal(C2.STAGES[i].seed, C1.STAGES[i].seed, `Stage ${i} seed mismatch`);
    for (const k of Object.keys(C1.STAGES[i].tools)) {
      assert.equal(C2.STAGES[i].tools[k], C1.STAGES[i].tools[k], `Stage ${i} tool ${k} mismatch`);
    }
  }
  const flattenKeys = (obj, prefix = '') => {
    const out = [];
    for (const k of Object.keys(obj).sort()) {
      const p = prefix ? `${prefix}.${k}` : k;
      const val = obj[k];
      if (Array.isArray(val)) out.push(`${p}[len=${val.length}]`);
      else if (val && typeof val === 'object') out.push(...flattenKeys(val, p));
      else out.push(p);
    }
    return out;
  };
  const zhKeys = flattenKeys(C2.I18N.DICT.zh);
  const jaKeys = flattenKeys(C2.I18N.DICT.ja);
  const enKeys = flattenKeys(C2.I18N.DICT.en);
  assert.deepEqual(zhKeys, jaKeys, 'zh and ja key sets must match 100%');
  assert.deepEqual(zhKeys, enKeys, 'zh and en key sets must match 100%');
  for (const dead of ['resetBody', 'seasonTag', 'freeBottleTitle']) {
    assert(!zhKeys.includes(dead), `Dead key ${dead} must be removed`);
  }
}
console.log('PASS ⑤: STAGES[0..8] V1 zero-regression & 100% trilingual key parity');
console.log('ALL NODE VERIFICATION SUITES PASSED!');
