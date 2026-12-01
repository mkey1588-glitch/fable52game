#!/usr/bin/env node
/* =====================================================================
   THE TALLOW DEEP V3 — AUTOMATED VERIFICATION SUITE (Node.js)
   1. Static ESM import DAG audit: strictly 0 circular dependencies
   2. UTC Daily Descent seed determinism, Vigil isolation & seeded boons
   3. Floor 10 bossLevel() zero staircold / C_STAIRS leak + Floor 11+ Endless Abyss
   4. Meta.recordRunEnd() won daily record preservation
   5. Sfx.play() decoupled captions & sonar when AudioContext unavailable
   6. Dynamic bilingual pilgrim name resolution (ZH <-> EN)
   ===================================================================== */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const JS_DIR = path.join(ROOT, 'js');

const results = [];
function test(name, fn) {
  try {
    fn();
    results.push({ name, ok: true });
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    results.push({ name, ok: false, err });
    console.error(`  [FAIL] ${name}\n    ${err && err.stack ? err.stack : err}`);
  }
}

console.log('=== The Tallow Deep V3 — Automated Verification Suite ===\n');

/* ---------------------------------------------------------------------
   1. Static ESM Import Graph Cycle Audit (must be 0 cycles)
--------------------------------------------------------------------- */
test('1. Static ESM import graph has 0 circular dependencies', () => {
  const files = fs.readdirSync(JS_DIR).filter(f => f.endsWith('.js')).sort();
  assert.ok(files.length >= 14, `Expected >= 14 JS modules, found ${files.length}`);

  const graph = new Map();
  const importRe = /(?:^|\n)\s*(?:import|export)\s+(?:[\s\S]*?\s+from\s+)?['"](\.\/[^'"]+)['"]/g;
  for (const file of files) {
    const src = fs.readFileSync(path.join(JS_DIR, file), 'utf8');
    const deps = new Set();
    let m;
    while ((m = importRe.exec(src)) !== null) {
      const target = path.basename(m[1]);
      if (files.includes(target)) deps.add(target);
    }
    graph.set(file, [...deps].sort());
  }

  // Enumerate all elementary directed cycles via DFS
  const cycles = [];
  const state = new Map(); // 0=unvisited, 1=visiting, 2=done
  const stack = [];
  function dfs(node) {
    state.set(node, 1);
    stack.push(node);
    for (const next of graph.get(node) || []) {
      const st = state.get(next) || 0;
      if (st === 1) {
        const idx = stack.indexOf(next);
        cycles.push([...stack.slice(idx), next].join(' -> '));
      } else if (st === 0) {
        dfs(next);
      }
    }
    stack.pop();
    state.set(node, 2);
  }
  for (const f of files) if (!state.get(f)) dfs(f);

  console.log(`    Modules scanned: ${files.length}, edges: ${[...graph.values()].reduce((a, b) => a + b.length, 0)}, cycles: ${cycles.length}`);
  assert.equal(cycles.length, 0, `Found circular dependencies:\n${cycles.join('\n')}`);
});

/* ---------------------------------------------------------------------
   Import runtime modules directly in Node (proving zero DOM/WebGL top-level coupling)
--------------------------------------------------------------------- */
const { hashStr, RNG, FINAL_FLOOR, SETTINGS } = await import('../js/core.js');
const { G, Svc } = await import('../js/bus.js');
const { setLang, resolvePilgrimName, locNote, locFloor } = await import('../js/i18n.js');
const { dailySeed, parseCustomSeed, endlessModifier, DIFFS, BOONS, NOTES } = await import('../js/data.js');
const { Gen, C_STAIRS, FLOORS, zoneOf } = await import('../js/level.js');
const { Meta } = await import('../js/meta.js');
const { Sfx } = await import('../js/audio.js');
const { rollBoons, rollShop } = await import('../js/world.js');
const { Player } = await import('../js/player.js');

/* ---------------------------------------------------------------------
   2. UTC Daily Seed & Full Determinism + Fair-Play Vigil Isolation
--------------------------------------------------------------------- */
test('2a. dailySeed() uses UTC date regardless of local timezone offset', () => {
  const lateUtc = new Date('2026-11-25T23:45:00Z');
  const earlyUtc = new Date('2026-11-25T00:10:00Z');
  const nextUtc = new Date('2026-11-26T00:05:00Z');

  const d1 = dailySeed(lateUtc);
  const d2 = dailySeed(earlyUtc);
  const d3 = dailySeed(nextUtc);

  assert.equal(d1.label, '2026-11-25', '23:45Z must still map to UTC 2026-11-25');
  assert.equal(d2.label, '2026-11-25');
  assert.equal(d1.seed, d2.seed);
  assert.equal(d1.code, d2.code);
  assert.equal(d1.omen.id, d2.omen.id);
  assert.equal(d3.label, '2026-11-26');
  assert.notEqual(d1.seed, d3.seed);

  // Custom seed parser matches shared daily date string identically
  const parsedDaily = parseCustomSeed(`${d1.label} ${d1.code}`);
  assert.equal(parsedDaily.seed, d1.seed);
  assert.equal(parsedDaily.omen.id, d1.omen.id);

  const customA = parseCustomSeed('Abyss-Runner-42');
  const customB = parseCustomSeed('  abyss-runner-42 ');
  assert.equal(customA.seed, customB.seed);
});

test('2b. Same Daily seed generates identical Floor 1 layout, spawns, boons, & isolates Vigil upgrades', () => {
  Meta.load();
  // Give Meta maxed-out Vigil upgrades to prove Daily Descent isolates them
  Meta.data.up = { hp: 3, san: 3, oil: 2, tonic: 2, coins: 3, lantern: 2, reroll: 1, boon4: 1, heirloom: 1, credit: 1 };

  const ds = dailySeed(new Date('2026-11-25T12:00:00Z'));
  const makeDailyRun = () => ({
    seed: ds.seed, daily: true, dailyLabel: ds.label, omenId: ds.omen.id,
    floor: 1, diff: DIFFS.standard, boonDraws: 0,
    lootRng: new RNG(hashStr(`loot:${ds.seed}:1`))
  });

  const runA = makeDailyRun();
  const runB = makeDailyRun();

  // Level generation byte-identical
  const L1 = Gen.run(1, hashStr(`${ds.seed}:1`), runA);
  const L2 = Gen.run(1, hashStr(`${ds.seed}:1`), runB);
  assert.deepEqual(Array.from(L1.cell), Array.from(L2.cell), 'Level cell grids must match');
  assert.equal(L1.objective, L2.objective);
  assert.deepEqual(
    L1.spawns.map(s => [s.kind, s.type || s.item || '', Math.round(s.x * 100), Math.round(s.z * 100)]),
    L2.spawns.map(s => [s.kind, s.type || s.item || '', Math.round(s.x * 100), Math.round(s.z * 100)]),
    'Level spawns must match deterministically'
  );

  // Player.fresh daily determinism + Vigil isolation
  const pDataA = Player.fresh('lamplighter', 'standard', 'moth', ds.omen.id, { daily: true, startRng: new RNG(hashStr(`start:${ds.seed}`)) });
  const pDataB = Player.fresh('lamplighter', 'standard', 'moth', ds.omen.id, { daily: true, startRng: new RNG(hashStr(`start:${ds.seed}`)) });
  assert.deepEqual(pDataA, pDataB, 'Player.fresh must be deterministic for daily seed');
  assert.equal(pDataA.coins, 10, 'Daily Descent must isolate Sexton Purse (coins) Vigil upgrade');
  assert.deepEqual(pDataA.relics, ['moth'], 'Daily Descent must isolate Heirloom Vigil upgrade');
  const pInst = new Player(pDataA);
  // Lamplighter base hp=100, grit=3 => 100 + 24 = 124 (ignoring Meta.up.hp=3 => +30)
  assert.equal(pInst.maxHp, 124, 'Daily Descent must isolate Old Wounds (hp) Vigil upgrade');

  // Seeded level-up boons determinism
  G.run = runA;
  const boonsA = rollBoons(BOONS, 3).map(b => b.id);
  G.run = runB;
  const boonsB = rollBoons(BOONS, 3).map(b => b.id);
  assert.deepEqual(boonsA, boonsB, 'Seeded boon offers must match identically');

  // Gilded omen merchant frequency + rarer wares
  let gildedMerchants = 0, normalMerchants = 0;
  for (let i = 1; i <= 24; i++) {
    const floor = (i % 8) + 1;
    const lg = Gen.run(floor, hashStr(`gilded-test:${i}`), { diff: DIFFS.standard, omenId: 'gilded' });
    const ln = Gen.run(floor, hashStr(`gilded-test:${i}`), { diff: DIFFS.standard, omenId: null });
    if (lg.merchant) gildedMerchants++;
    if (ln.merchant) normalMerchants++;
  }
  assert.ok(gildedMerchants > normalMerchants, `Expected gilded omen to spawn more merchants (${gildedMerchants} vs ${normalMerchants})`);

  G.run = { seed: ds.seed, daily: true, omenId: 'gilded', floor: 3, diff: DIFFS.standard, lootRng: new RNG(hashStr(`shop:${ds.seed}`)) };
  G.L = L1;
  G.P = pInst;
  const stock = rollShop();
  const shopWeapon = stock.find(x => x.weapon);
  const shopRelics = stock.filter(x => x.relic);
  assert.ok(shopWeapon && shopWeapon.weapon.rarity >= 2, 'Gilded omen merchant must stock Rare/Cursed weapon');
  assert.equal(shopRelics.length, 2, 'Gilded omen merchant must stock 2 relics');
});

/* ---------------------------------------------------------------------
   3. Floor 10 bossLevel() Zero Blue Light / C_STAIRS Leak + Floor 11+ Endless
--------------------------------------------------------------------- */
test('3a. Floor 10 bossLevel() has 0 staircold lights and 0 C_STAIRS cells', () => {
  const L10 = Gen.run(FINAL_FLOOR, hashStr('boss-floor-10'), { diff: DIFFS.standard });
  assert.equal(L10.boss, true);
  assert.equal(L10.down, null);
  assert.equal(L10.stairLight, null);
  const coldLights = L10.lights.filter(l => l.kind === 'staircold');
  assert.equal(coldLights.length, 0, `Expected 0 staircold lights on Floor 10, found ${coldLights.length}`);
  let stairCells = 0;
  for (let i = 0; i < L10.cell.length; i++) if (L10.cell[i] === C_STAIRS) stairCells++;
  assert.equal(stairCells, 0, `Expected 0 C_STAIRS cells on Floor 10, found ${stairCells}`);
  const downNiches = L10.niches.filter(n => n.type === C_STAIRS);
  assert.equal(downNiches.length, 0, `Expected 0 down-stair niches on Floor 10, found ${downNiches.length}`);
});

test('3b. Floor 11+ Endless Abyss generates procedural floors with escalating modifiers', () => {
  const L11 = Gen.run(11, hashStr('endless-11'), { diff: DIFFS.standard });
  const L14 = Gen.run(14, hashStr('endless-14'), { diff: DIFFS.standard });
  assert.ok(!L11.boss, 'Floor 11 must be a procedural Endless Abyss floor, not Boss arena');
  assert.ok(L11.rooms.length >= 6);
  assert.ok(L11.down !== null && L11.stairLight !== null, 'Endless floor must have descent stairs & staircold guide');
  assert.ok(L11.spawns.some(s => s.kind === 'enemy'), 'Endless floor must spawn enemies');
  assert.equal(zoneOf(11), 0);
  assert.equal(zoneOf(12), 1);
  assert.equal(zoneOf(13), 2);

  const m11 = endlessModifier(11), m14 = endlessModifier(14);
  assert.ok(m11.hpMul > 1 && m14.hpMul > m11.hpMul);
  assert.ok(m11.dmgMul > 1 && m14.dmgMul > m11.dmgMul);
  assert.ok(m14.hunterMul < m11.hunterMul);

  const f11Loc = locFloor(11, FLOORS[11]);
  assert.ok(f11Loc && f11Loc.name && f11Loc.quote, 'locFloor(11) must return valid Endless Abyss name & quote');
});

/* ---------------------------------------------------------------------
   4. Meta.recordRunEnd() Won Daily Record Preservation
--------------------------------------------------------------------- */
test('4. Meta.recordRunEnd() never overwrites won Daily record with a later failed run', () => {
  Meta.data = Meta.defaults();
  const label = '2026-11-25';
  const winRun = { daily: true, dailyLabel: label, cls: 'heretic', startRelic: 'hourglass', floor: 10, time: 420, stats: { kills: 31 } };
  Meta.recordFloorReached(winRun, 10);
  Meta.recordRunEnd({ run: winRun, won: true, endingKind: 'maren' });

  const failRun = { daily: true, dailyLabel: label, cls: 'scavenger', startRelic: 'owl', floor: 10, time: 280, stats: { kills: 19 } };
  Meta.recordFloorReached(failRun, 10);
  Meta.recordRunEnd({ run: failRun, won: false });

  const rec = Meta.getDailyRecord(label);
  assert.equal(rec.won, true);
  assert.equal(rec.cls, 'heretic', 'Failed run must NOT overwrite winning class');
  assert.equal(rec.relic, 'hourglass', 'Failed run must NOT overwrite winning relic');
  assert.equal(rec.time, 420, 'Failed run must NOT overwrite winning time');

  // Faster win DOES update time/class/relic
  const fasterWin = { daily: true, dailyLabel: label, cls: 'lamplighter', startRelic: 'moth', floor: 10, time: 345, stats: { kills: 28 } };
  Meta.recordRunEnd({ run: fasterWin, won: true, endingKind: 'relight' });
  const rec2 = Meta.getDailyRecord(label);
  assert.equal(rec2.time, 345);
  assert.equal(rec2.cls, 'lamplighter');
  assert.equal(rec2.relic, 'moth');

  // Endless floor tracking
  Meta.recordFloorReached({ cls: 'lamplighter', daily: false }, 13);
  assert.equal(Meta.data.bestEndless, 13);
});

/* ---------------------------------------------------------------------
   5. Audio-UI Accessibility Decoupling
--------------------------------------------------------------------- */
test('5. Sfx.play() still emits captions & sonar waves when AudioContext is disabled (!Sfx.ok)', () => {
  const caps = [];
  const sonars = [];
  Sfx.ok = false;
  SETTINGS.subtitles = true;
  G.P = { dead: false, x: 0, z: 0, yaw: 0 };
  Svc.UI = {
    caption: (text, pos) => caps.push({ text, pos }),
    pushSonar: (pos, kind, strength) => sonars.push({ pos, kind, strength })
  };

  Sfx.play('stepEater', { pos: { x: 6, z: -2 } });
  Sfx.play('stairDraft', { pos: { x: -3, z: 4 } });

  assert.equal(caps.length, 2, 'Expected 2 subtitles even when !Sfx.ok');
  assert.equal(sonars.length, 2, 'Expected 2 sonar ripples even when !Sfx.ok');
  assert.equal(sonars[0].kind, 'eater');
  assert.equal(sonars[1].kind, 'stair');
});

/* ---------------------------------------------------------------------
   6. Dynamic Bilingual Pilgrim Name Resolution
--------------------------------------------------------------------- */
test('6. Pilgrim name and Maren letter {sib} dynamically translate on ZH <-> EN switch', () => {
  const marenNote = NOTES.find(n => n.maren === 1);
  setLang('zh');
  assert.equal(resolvePilgrimName(3), '温德尔');
  assert.ok(locNote(marenNote, 3).text.includes('温德尔'));

  setLang('en');
  assert.equal(resolvePilgrimName(3), 'Wendel');
  assert.ok(locNote(marenNote, 3).text.includes('Wendel'));
  // Also resolves legacy saved English/Chinese string names without nameIdx
  assert.equal(resolvePilgrimName(null, '温德尔'), 'Wendel');
  setLang('zh');
  assert.equal(resolvePilgrimName(null, 'Wendel'), '温德尔');
});

const failed = results.filter(r => !r.ok);
console.log(`\n=== Summary: ${results.length - failed.length}/${results.length} passed ===`);
if (failed.length) process.exit(1);
