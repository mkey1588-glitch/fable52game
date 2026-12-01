// Node regression verification for うしろのハニワ V3
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function loadCtx() {
  const ctx = { self: {}, console };
  ctx.self = ctx;
  for (const rel of ['js/i18n.js', 'js/rules.js', 'js/levels.js', 'js/editor.js']) {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    vm.runInNewContext(code, ctx, { filename: rel });
  }
  return ctx;
}

const ctx = loadCtx();
const R = ctx.HB_RULES;
const LV = ctx.HB_LEVELS;
const I18N = ctx.HB_I18N;
const ED = ctx.HB_EDITOR;

// 1. All 9 classic floors + EX-1..EX-5 + ending: 100% solvable with exact par / parGem
const expectedStates = {
  f1: 79, f2: 152, f3: 564, f4: 3643, f5: 601,
  f6: 848, f7: 1180, f8: 356, f9: 10758,
  ex1: 1653, ex2: 37730, ex3: 40191, ex4: 3084, ex5: 10968
};

assert.equal(LV.length, 14, 'Expected 9 classic + 5 EX floors');
for (const d of LV) {
  const L = R.parse(d);
  const an = new R.Analyzer(L, 200000, { recordPath: true });
  an.step(0);
  assert.equal(an.states, expectedStates[d.id], `${d.id} state count`);
  assert.equal(an.failed, false, `${d.id} should not hit cap`);
  assert.equal(an.isSolvable(), true, `${d.id} must be solvable`);
  assert.equal(an.minSteps, d.par, `${d.id} par mismatch`);
  if (d.parGem) assert.equal(an.minGemSteps, d.parGem, `${d.id} parGem mismatch`);
  assert(an.bestPath && an.bestPath.length === an.minSteps, `${d.id} bestPath length`);

  // Verify bestPath actually wins in minSteps!
  const sim = R.initState(L);
  for (const act of an.bestPath) {
    const ev = R.tick(L, sim, act);
    assert(!ev.length || ev[0].t !== 'bump', `${d.id} bestPath bumped`);
  }
  assert.equal(sim.won, true, `${d.id} bestPath wins`);
  assert.equal(sim.steps, d.par, `${d.id} bestPath steps`);

  // Gate 4 check: completed Analyzer releases intermediate graph arrays
  assert.equal(an.pred, null, `${d.id} pred released`);
  assert.equal(an.winning, null, `${d.id} winning released`);
  assert.equal(an.queue, null, `${d.id} queue released`);
}
R.parse(LV.ending);
console.log('1) All 14 floors (f1-f9, ex1-ex5) + ending + bestPath + memory cleanup: PASS');

// Verify per-pedestal settledMask (2 pedestals of mark 0 require BOTH settled to open door A)
{
  const multiPed = R.parse({
    id: 'mp', name: 'MultiPed', dir: 1,
    map: [
      '#########',
      '#S.1..1.#',
      '#a...p.AX',
      '#########'
    ]
  });
  const st = R.initState(multiPed);
  st.h[0].x = 3; st.h[0].y = 1; st.h[0].st = R.SETTLED; // only 1st pedestal filled
  assert.equal(R.settledMask(multiPed, st) & 1, 0, 'Door A must stay closed with 1/2 pedestals');
  assert.equal(R.isPedSettled(multiPed, st, 3, 1), true);
  assert.equal(R.isPedSettled(multiPed, st, 6, 1), false);
  st.h[1].x = 6; st.h[1].y = 1; st.h[1].st = R.SETTLED; // both filled
  assert.equal(R.settledMask(multiPed, st) & 1, 1, 'Door A opens when 2/2 pedestals filled');
}
console.log('1b) Per-pedestal settledMask multi-mark test: PASS');

// 2. 20-char Chinese & Japanese level names round-trip without mojibake
for (const longName of [
  '地下深处古代铜镜旋转机关迷宫二十字测试', // 19 chars = 57 UTF-8 bytes
  '古墳最深部の陰風と回転銅鏡が織りなす試練の間', // 22 chars = 66 UTF-8 bytes
  'テストEmoji古墳🏯と日本語二十文字'
]) {
  const code = ED.encodeCode({ name: longName, dir: 2, map: LV[12].map }); // ex4 with W tiles
  assert(code.startsWith('H2-'));
  const dec = ED.decodeCode(code);
  assert(!dec.name.includes('\uFFFD') && !dec.name.includes('?'), `Mojibake in decoded name: ${dec.name}`);
  assert(longName.startsWith(dec.name), `Decoded prefix mismatch: ${dec.name}`);
  assert.deepEqual(dec.map, LV[12].map);
  assert.equal(dec.dir, 2);
}
console.log('2) UTF-8 code-point safe truncation for 20-char ZH/JA names: PASS');

// 3. Invalid maps (0 S, 2 S, 0 X, 2 X, uneven row, unknown symbol) rejected
const badMaps = [
  ['#####', '#...#', '#..X#', '#####'], // 0 S
  ['#####', '#S.S#', '#..X#', '#####'], // 2 S
  ['#####', '#S..#', '#...#', '#####'], // 0 X
  ['#####', '#S.X#', '#..X#', '#####'], // 2 X
  ['#####', '#S.X', '#...#', '#####'],  // uneven row
  ['#####', '#S?X#', '#...#', '#####']  // unknown symbol
];
for (const m of badMaps) {
  assert.throws(() => R.parse({ id: 'bad', name: 'bad', map: m }));
  assert.throws(() => ED.validateMapDef({ id: 'bad', name: 'bad', map: m }, R));
}
console.log('3) Invalid map rejection (0/2 S, 0/2 X, uneven, unknown): PASS');

// 4. Analyzer cap releases all large intermediate structures (ids/pred/winning/queue)
{
  const bigEmpty = R.parse({
    id: 'captest', name: 'CapTest', dir: 1,
    map: [
      '###############',
      '#S..a...p....b#',
      '#.............#',
      '#..1....2....3#',
      '#.............#',
      '#....q...c...X#',
      '###############'
    ]
  });
  const anCap = new R.Analyzer(bigEmpty, 500);
  anCap.step(0);
  assert.equal(anCap.done, true);
  assert.equal(anCap.failed, true);
  assert.equal(anCap.ids, null, 'ids must be released on cap');
  assert.equal(anCap.pred, null, 'pred must be released on cap');
  assert.equal(anCap.winning, null, 'winning must be released on cap');
  assert.equal(anCap.queue, null, 'queue must be released on cap');
  assert.equal(anCap.isAlive(R.initState(bigEmpty)), true);
}
console.log('4) Analyzer cap memory release: PASS');

// 5. Trilingual i18n 100% key parity across zh / ja / en
const baseKeys = Object.keys(I18N.STR.ja);
for (const lang of I18N.LANGS) {
  for (const k of baseKeys) {
    assert(I18N.STR[lang][k] !== undefined, `Missing key ${k} in ${lang}`);
  }
  for (const sym of ED.SYMBOLS) {
    assert(I18N.STR[lang].edTools[sym], `Missing edTools[${sym}] in ${lang}`);
  }
  for (const d of [...LV, LV.ending]) {
    assert(I18N.FLOORS[d.id] && I18N.FLOORS[d.id][lang], `Missing FLOORS[${d.id}][${lang}]`);
    assert(I18N.FLOORS[d.id][lang].name && I18N.FLOORS[d.id][lang].hint);
  }
}
console.log('5) Trilingual i18n 100% key parity: PASS');
