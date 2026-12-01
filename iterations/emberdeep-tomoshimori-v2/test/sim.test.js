'use strict';
// EMBERDEEP V2.1/V3 — Node.js deterministic simulation & regression test suite (zero DOM, node:test).
const { test } = require('node:test');
const assert = require('node:assert/strict');

assert.strictEqual(typeof window, 'undefined', 'Must run without browser window');
assert.strictEqual(typeof document, 'undefined', 'Must run without DOM document');

const EMB = require('../js/data.js');
require('../js/i18n.js');
require('../js/sim.js');

// ------------------------------------------------------------ P0: Fixed-timestep & input buffering
test('P0: Fixed-timestep accumulator produces identical state at 30Hz, 60Hz, 120Hz, 144Hz', () => {
  function runAtHz(hz) {
    const g = new EMB.Game(null, 424242, { mode: 'campaign' });
    const dt = 1 / hz;
    const totalFrames = hz * 5; // exact 5.0 seconds -> 300 fixed 1/60s ticks
    let rolled = false, attacked1 = false, attacked2 = false;
    for (let f = 0; f < totalFrames; f++) {
      const t = f * dt;
      const inp = { mx: 1, my: -0.15 };
      if (!rolled && t >= 1.0 - 1e-9) { inp.roll = true; rolled = true; }
      if (!attacked1 && t >= 2.0 - 1e-9) { inp.attack = true; inp.aim = 0; attacked1 = true; }
      if (!attacked2 && t >= 3.5 - 1e-9) { inp.attack = true; inp.aim = 0.2; attacked2 = true; }
      g.update(dt, inp);
    }
    return {
      tick: g.tick,
      x: g.p.x, y: g.p.y, hp: g.p.hp, inv: g.p.inv,
      state: g.p.state, combo: g.p.combo, cry: g.p.cry, xp: g.p.xp,
      kills: g.stats.kills,
      enemies: g.z.enemies.slice(0, 4).map(e => [e.x, e.y, e.hp, e.state]),
      nextRng: g.rng()
    };
  }

  const r60 = runAtHz(60);
  assert.strictEqual(r60.tick, 300, '60Hz must run exactly 300 ticks in 5s');
  assert.deepStrictEqual(runAtHz(30), r60, '30Hz state must match 60Hz bit-for-bit');
  assert.deepStrictEqual(runAtHz(120), r60, '120Hz state must match 60Hz bit-for-bit');
  assert.deepStrictEqual(runAtHz(144), r60, '144Hz state must match 60Hz bit-for-bit');
  assert.ok(r60.x > EMB.START.x + 10, 'Player should have traversed east into shaft');
});

test('P0: One-shot input is latched across sub-1/60s frames and never dropped', () => {
  const g = new EMB.Game(null, 1001);
  assert.strictEqual(g.update(1 / 240, { roll: true, mx: 1, my: 0 }), 0);
  assert.strictEqual(g.p.state, 'idle');
  g.update(1 / 240, { mx: 1, my: 0 });
  g.update(1 / 240, { mx: 1, my: 0 });
  assert.strictEqual(g.update(1 / 240, { mx: 1, my: 0 }), 1);
  assert.strictEqual(g.p.state, 'roll');
});

test('P0/V2.1: Hitstop (hs > 0) never swallows buffered roll, attack, or flask inputs', () => {
  // Roll pressed during hitstop
  const g1 = new EMB.Game(null, 1111);
  g1.hs = 0.05; // 3 fixed ticks of hitstop
  g1.update(1 / 60, { roll: true, mx: 1, my: 0 });
  assert.ok(g1.p.bufRoll > 0, 'Roll buffer must be populated during hitstop');
  for (let i = 0; i < 4; i++) g1.update(1 / 60, { mx: 1, my: 0 });
  assert.strictEqual(g1.p.state, 'roll', 'Roll pressed during hitstop must execute immediately once hs ends');

  // Flask pressed during hitstop
  const g2 = new EMB.Game(null, 1112);
  g2.p.hp = 6;
  g2.hs = 0.05;
  g2.update(1 / 60, { flask: true });
  for (let i = 0; i < 4; i++) g2.update(1 / 60, {});
  assert.strictEqual(g2.p.state, 'drink', 'Flask pressed during hitstop must not be eaten');

  // Direct step(inp) during hitstop preserves attack buffer
  const g3 = new EMB.Game(null, 1113);
  g3.hs = 0.03;
  g3.step({ attack: true, aim: 0.5 });
  assert.ok(g3.p.bufAtk > 0, 'Direct step() during hitstop must preserve bufAtk');
  g3.step({});
  g3.step({});
  assert.strictEqual(g3.p.state, 'attack', 'Buffered attack fires cleanly after hitstop');
});

test('P0: Roll invulnerability frames (exact 18 fixed ticks) and 1-tile pit jump', () => {
  const g = new EMB.Game(null, 777);
  const startHp = g.p.hp;
  g.step({ roll: true, mx: 1, my: 0 });
  assert.strictEqual(g.p.state, 'roll');
  assert.ok(g.p.inv > 0.29 && g.p.inv <= 0.3001);

  for (let i = 0; i < 18; i++) {
    assert.strictEqual(g.hurt(5, g.p.x + 1, g.p.y), false, 'Invulnerable on roll tick ' + (i + 1));
    g.step({ mx: 1, my: 0 });
  }
  assert.strictEqual(g.p.hp, startHp);
  assert.strictEqual(g.p.state, 'idle');
  assert.strictEqual(g.p.inv, 0);
  assert.strictEqual(g.hurt(5, g.p.x + 1, g.p.y), true);
  assert.strictEqual(g.p.hp, startHp - 5);

  function pitJump(hz) {
    const gm = new EMB.Game(null, 888);
    gm.p.x = 43.4; gm.p.y = 35.5;
    const dt = 1 / hz;
    for (let f = 0; f < hz; f++) gm.update(dt, f === 0 ? { roll: true, mx: 1, my: 0 } : { mx: 1, my: 0 });
    return { x: gm.p.x, state: gm.p.state, hp: gm.p.hp };
  }
  const pj60 = pitJump(60);
  assert.deepStrictEqual(pj60, pitJump(144), 'Pit jump trajectory identical at 60Hz and 144Hz');
  assert.ok(pj60.x > 45.2 && pj60.state === 'idle');
});

// ------------------------------------------------------------ Core Combat & Traps
test('Core Combat: Shell frontal clang and Hammer guard break', () => {
  const g = new EMB.Game(null, 555);
  const room = g.z.def.rooms.find(r => r.id === 'r1');
  g.p.x = 22.0; g.p.y = 21.5;
  const sh = g.mk('shell', 23, 21, room, { aggro: true });
  sh.x = 23.1; sh.y = 21.5; sh.face = Math.PI;

  let sawClang = false;
  g.step({ attack: true, aim: 0 });
  for (let i = 0; i < 12; i++) {
    g.update(1 / 60, {});
    if (g.ev.some(e => e.t === 'clang')) sawClang = true;
  }
  assert.ok(sawClang, 'Sword strike to Shell front must trigger clang');

  g.p.weapons.push('hammer'); g.p.wi = 1;
  g.p.state = 'idle'; g.p.kx = 0; g.p.ky = 0;
  g.p.x = 22.0; g.p.y = 21.5;
  sh.x = 23.1; sh.y = 21.5; sh.face = Math.PI; sh.stun = 0;
  let sawBreak = false;
  g.update(1 / 60, { attack: true, aim: 0 });
  for (let i = 0; i < 30; i++) {
    g.update(1 / 60, {});
    if (g.ev.some(e => e.t === 'guardbreak')) sawBreak = true;
  }
  assert.ok(sawBreak);
  assert.ok(sh.stun > 0);
});

test('P1 Trap 1: Oil Barrel knocks, detonates, damages enemies, spawns fires & ignites nearby brazier', () => {
  const g = new EMB.Game(null, 2026);
  const barrel = g.z.objs.find(o => o.k === 'barrel' && o.room === 'r1');
  const brazier = g.z.objs.find(o => o.k === 'brazier' && o.room === 'r1');
  assert.ok(barrel && brazier);

  g.p.x = barrel.cx + 1.0; g.p.y = barrel.cy;
  const targetEnemy = g.z.enemies.find(e => e.room && e.room.id === 'r1');
  targetEnemy.x = barrel.cx - 1.0; targetEnemy.y = barrel.cy;
  const origHp = targetEnemy.hp;

  let sawFuse = false, sawBoom = false;
  g.update(1 / 60, { attack: true, aim: Math.PI });
  for (let i = 0; i < 45; i++) {
    g.update(1 / 60, {});
    if (g.ev.some(e => e.t === 'barrel_fuse')) sawFuse = true;
    if (g.ev.some(e => e.t === 'barrel_boom')) sawBoom = true;
  }
  assert.ok(sawFuse && sawBoom);
  assert.strictEqual(g.stats.barrels, 1);
  assert.ok(g.z.fires.length > 0);
  assert.ok(targetEnemy.dead || targetEnemy.hp < origHp);
  assert.strictEqual(brazier.lit, true);
});

test('P1/V2.1 Trap 1 Pitfall: Barrel knocked into a pit detonates without spawning floating fires over pits', () => {
  const g = new EMB.Game(null, 2027);
  // Zone 0 room rs has a vertical pit column at x=44, y=31..40
  const barrel = g.z.objs.find(o => o.k === 'barrel' && o.room === 'rs');
  assert.ok(barrel);
  // Move barrel just west of x=44 pit and knock it east into the pit
  g.z.solid[barrel.y * g.z.w + barrel.x] = 0;
  barrel.x = 43; barrel.y = 35; barrel.cx = 43.5; barrel.cy = 35.5;
  g.p.x = 42.6; g.p.y = 35.5;

  let sawPitfall = false;
  g.update(1 / 60, { attack: true, aim: 0 });
  for (let i = 0; i < 45; i++) {
    g.update(1 / 60, {});
    if (g.ev.some(e => e.t === 'pitfall')) sawPitfall = true;
  }
  assert.ok(sawPitfall, 'Barrel entering pit must trigger pitfall');
  assert.strictEqual(barrel.dead, true, 'Barrel must be destroyed');
  for (const f of g.z.fires) {
    assert.strictEqual(g.tile(Math.floor(f.x), Math.floor(f.y)), EMB.T.FLOOR, 'No lingering fire may float on PIT tiles');
  }
});

test('P1 Trap 2: Minecart trap launches, crushes enemy, triggers barrel, crashes & resets', () => {
  const g = new EMB.Game(null, 3030);
  const cart = g.z.objs.find(o => o.k === 'cart' && o.room === 'rn');
  assert.ok(cart);
  g.p.x = cart.cx - 0.6; g.p.y = cart.cy;

  let launched = false, crushed = false, crashed = false, barrelBoom = false;
  g.update(1 / 60, { interact: true });
  if (g.ev.some(e => e.t === 'cart_launch')) launched = true;
  assert.ok(launched);
  assert.strictEqual(cart.state, 'rolling');

  for (let i = 0; i < 90; i++) {
    g.update(1 / 60, {});
    if (g.ev.some(e => e.t === 'cart_hit')) crushed = true;
    if (g.ev.some(e => e.t === 'cart_crash')) crashed = true;
    if (g.ev.some(e => e.t === 'barrel_boom')) barrelBoom = true;
  }
  assert.ok(crushed && crashed && barrelBoom);
  assert.strictEqual(cart.state, 'cooldown');

  for (let i = 0; i < 270; i++) g.update(1 / 60, {});
  assert.strictEqual(cart.state, 'ready');
  assert.ok(Math.abs(cart.cx - cart.sx) < 0.01);
});

test('P1 Mechanics & V2.1 Lantern Decoupling: Brazier chain-ignite bonus tiers + Lantern not hijacked by nearest()', () => {
  const g = new EMB.Game(null, 4040);
  const brs = g.z.objs.filter(o => o.k === 'brazier' && o.room === 'boss1');
  assert.strictEqual(brs.length, 4);

  // Also verify inp.lantern does NOT get hijacked by a nearby lamp
  const campLamp = g.z.objs.find(o => o.k === 'lamp');
  g.p.x = campLamp.cx; g.p.y = campLamp.cy + 1.0;
  g.update(1 / 60, { lantern: true });
  assert.ok(g.ev.some(e => e.t === 'lantern_spark'), 'Lantern button must cast spark even beside a lamp');
  assert.ok(!g.ev.some(e => e.t === 'rest'), 'Lantern button must NOT hijack into lamp rest menu');

  // Now test 4-brazier chain in boss1
  g.p.lanternCd = 0;
  g.p.hp = 6;
  g.p.x = brs[0].cx - 1.0; g.p.y = brs[0].cy;
  g.update(1 / 60, { lantern: true });
  assert.strictEqual(brs[0].lit, true);
  assert.strictEqual(g.chain.count, 1);

  g.ev.length = 0;
  g.ignite(brs[1]);
  assert.strictEqual(g.chain.count, 2);
  assert.ok(g.p.emberBuff > 0);
  assert.ok(g.ev.some(e => e.t === 'chain' && e.count === 2));

  const hpBefore = g.p.hp;
  g.ev.length = 0;
  g.ignite(brs[2]);
  assert.strictEqual(g.chain.count, 3);
  assert.ok(g.p.hp > hpBefore);

  g.ev.length = 0;
  g.ignite(brs[3]);
  assert.strictEqual(g.chain.count, 4);
  assert.ok(g.ev.some(e => e.t === 'roomlit'));
  assert.strictEqual(g.stats.maxChain, 4);

  for (let i = 0; i < 600; i++) g.update(1 / 60, {});
  assert.strictEqual(g.chain.count, 0);
});

// ------------------------------------------------------------ V2.1 Blocking Regression Assertions
test('V2.1 [High #1]: 100 consecutive days Daily Seed Abyss (500 floors) — ZERO enemy-solid overlaps & ZERO minecart overlaps', () => {
  const SOLID_KINDS = new Set(['brazier', 'barrel', 'crate', 'chest', 'shrine', 'lamp', 'heart', 'crack']);
  const baseDate = new Date('2026-10-01T00:00:00Z');
  let totalFloors = 0, totalEnemies = 0, totalCarts = 0;

  for (let day = 0; day < 100; day++) {
    const dt = new Date(baseDate.getTime() + day * 86400000);
    const dateStr = dt.toISOString().slice(0, 10);
    const seed = EMB.dailySeedFromDate(dateStr);
    const built = EMB.buildDailyAbyss(seed);
    assert.strictEqual(built.zones.length, 5);

    for (let fi = 0; fi < built.zones.length; fi++) {
      const z = built.zones[fi];
      totalFloors++;

      // Collect all solid tiles (static objects + PIT/SHELF/ROCK)
      const solidMap = new Map();
      for (const s of z.spawns) {
        if (SOLID_KINDS.has(s.k)) {
          const key = s.x + ',' + s.y;
          assert.ok(!solidMap.has(key), `${dateStr} F${fi + 1}: duplicate solid ${s.k} and ${solidMap.get(key)} at (${key})`);
          solidMap.set(key, s.k);
        }
      }

      // Collect all minecart rail tiles (start through full length)
      const railSet = new Set();
      for (const s of z.spawns) {
        if (s.k !== 'cart') continue;
        totalCarts++;
        const len = s.len || 8;
        for (let step = 0; step <= len; step++) {
          const tx = s.x + s.dx * step;
          const ty = s.y + s.dy * step;
          const key = tx + ',' + ty;
          railSet.add(key);
          const tile = z.tiles[ty * z.w + tx];
          assert.strictEqual(tile, EMB.T.FLOOR, `${dateStr} F${fi + 1}: minecart rail hits non-floor tile at (${key})`);
          assert.ok(!solidMap.has(key), `${dateStr} F${fi + 1}: minecart rail overlaps ${solidMap.get(key)} at (${key})`);
        }
      }

      // Verify zero static enemy spawns overlap solid tiles, non-floor tiles, or rail tiles
      const enemySet = new Set();
      for (const s of z.spawns) {
        if (s.k !== 'enemy') continue;
        totalEnemies++;
        const key = s.x + ',' + s.y;
        const tile = z.tiles[s.y * z.w + s.x];
        assert.strictEqual(tile, EMB.T.FLOOR, `${dateStr} F${fi + 1}: enemy ${s.type} on non-floor tile (${key})`);
        assert.ok(!solidMap.has(key), `${dateStr} F${fi + 1}: enemy ${s.type} stuck inside ${solidMap.get(key)} at (${key})`);
        assert.ok(!railSet.has(key), `${dateStr} F${fi + 1}: enemy ${s.type} spawned on minecart rail (${key})`);
        assert.ok(!enemySet.has(key), `${dateStr} F${fi + 1}: stacked enemies at (${key})`);
        enemySet.add(key);
      }

      // Verify zero arena wave spawns overlap solid tiles
      for (const rm of z.rooms) {
        if (!rm.waves) continue;
        for (const wave of rm.waves) {
          for (const w of wave) {
            const key = w[1] + ',' + w[2];
            assert.ok(!solidMap.has(key), `${dateStr} F${fi + 1}: wave enemy ${w[0]} overlaps ${solidMap.get(key)} at (${key})`);
          }
        }
      }
    }
  }
  assert.strictEqual(totalFloors, 500);
  assert.ok(totalEnemies > 4000 && totalCarts === 1000);
});

test('V2.1 [High #3]: Stable coordinate IDs & lossless V1 save migration without mutating legacy save', () => {
  const v1Map = EMB.getV1IdMap();
  assert.strictEqual(Object.keys(v1Map).length, 145, 'All 145 V1 campaign spawns must be mapped');
  // Spot-check exact legacy V1 IDs that previously shifted in V2.0
  assert.strictEqual(v1Map['z0.crate1'], 'z0.crate@11,25');
  assert.strictEqual(v1Map['z0.brazier4'], 'z0.brazier@25,21');
  assert.strictEqual(v1Map['z0.chest13'], 'z0.chest@22,11');
  assert.strictEqual(v1Map['z1.brazier5'], 'z1.brazier@21,33');
  assert.strictEqual(v1Map['z1.brazier6'], 'z1.brazier@29,26');

  const v1Save = {
    v: 1,
    flags: {
      lit: { 'z0.brazier4': 1 },
      lamps: { L1: 1, L2: 1 },
      chests: { 'z0.chest13': 1 },
      crates: { 'z0.crate1': 1 },
      cracks: { 'z0.crack11': 1, 'z0.crack12': 1 },
      doors: {},
      cleared: {},
      dead: {},
      seenTypes: { blob: 1 }
    },
    stats: { time: 120, kills: 15, deaths: 1, chests: 1, secrets: 1 },
    seen: ['', '', ''],
    p: { lvl: 3, xp: 5, cry: 42, forge: { blade: 1, cloak: 0 }, weapons: ['sword'], wi: 0, charms: ['iron'], equipped: ['iron'], flaskMax: 2, flare: 0, hasFlare: false, lamp: 'L1' }
  };
  const v1Snapshot = JSON.stringify(v1Save);

  const migrated = EMB.migrateSave(v1Save);
  assert.strictEqual(JSON.stringify(v1Save), v1Snapshot, 'Original V1 save object must remain strictly untouched');
  assert.strictEqual(migrated.v, 2);
  assert.strictEqual(migrated.idFormat, 'coord');
  assert.strictEqual(migrated.flags.lit['z0.brazier@25,21'], 1);
  assert.strictEqual(migrated.flags.chests['z0.chest@22,11'], 1);
  assert.strictEqual(migrated.flags.crates['z0.crate@11,25'], 1);
  assert.strictEqual(migrated.flags.cracks['z0.crack@22,15'], 1);

  // Loading V1 save directly into Game must restore exact world objects
  const g = new EMB.Game(v1Save, 999);
  const r1Brazier = g.z.objs.find(o => o.k === 'brazier' && o.x === 25 && o.y === 21);
  const sec1Chest = g.z.objs.find(o => o.k === 'chest' && o.x === 22 && o.y === 11);
  const brokenCrate = g.z.objs.find(o => o.k === 'crate' && o.x === 11 && o.y === 25);
  const brokenCrack = g.z.objs.find(o => o.k === 'crack' && o.x === 22 && o.y === 15);
  assert.strictEqual(r1Brazier.lit, true, 'V1 lit brazier restored accurately');
  assert.strictEqual(sec1Chest.open, true, 'V1 opened chest restored accurately');
  assert.strictEqual(brokenCrate, undefined, 'V1 broken crate remains removed');
  assert.strictEqual(brokenCrack, undefined, 'V1 broken cracked wall remains opened');
});

test('V2.1 [High #4]: Daily Seed 3-pick draft uses independent RNG — breaking crates never alters shrine pool', () => {
  const dateStr = '2026-11-25';
  const gDirect = new EMB.Game(null, null, { mode: 'daily', dateStr });
  const gAfterCrates = new EMB.Game(null, null, { mode: 'daily', dateStr });

  // Break both camp crates and consume extra combat RNG draws in gAfterCrates
  const crates = gAfterCrates.z.objs.filter(o => o.k === 'crate' && o.room === 'camp');
  assert.ok(crates.length >= 2, 'Camp has crates to smash');
  for (const cr of crates) gAfterCrates.breakCrate(cr);
  for (let i = 0; i < 40; i++) gAfterCrates.rng();

  const d1 = gDirect.openDraft('d0.shrine@9,13');
  const d2 = gAfterCrates.openDraft('d0.shrine@9,13');
  assert.deepStrictEqual(d1.choices, d2.choices, 'Same-day shrine 3-pick pool must be 100% immune to prior crate/combat RNG');

  // Different shrines on same floor should yield distinct independent pools
  const dOther = gDirect.openDraft('d0.shrine@63,15');
  assert.strictEqual(dOther.choices.length, 3);
});

test('V2.1 [High #5]: Boss 5 relight:true braziers cannot be farmed for infinite score, HP, or crystals', () => {
  const g = new EMB.Game(null, null, { mode: 'daily', dateStr: '2026-11-24' });
  // Jump to Daily Floor 5 (index 4) with Eater boss room
  g.enterZone(4, 62.5, 15.5);
  g.p.hasFlare = true; g.p.flare = 0;
  const brs = g.z.objs.filter(o => o.k === 'brazier' && o.room === 'boss');
  assert.strictEqual(brs.length, 4);
  assert.ok(brs.every(b => b.s.relight), 'Floor 5 boss braziers are relight:true');

  // First ignition of all 4 braziers grants normal chain rewards once
  for (const b of brs) g.ignite(b);
  const scoreAfterFirst = g.score;
  const chainAfterFirst = g.chain.count;
  assert.strictEqual(chainAfterFirst, 4);
  assert.ok(scoreAfterFirst > 0);

  // Simulate Eater boss snuffing all 4 braziers, damage player, clear picks, then relight all 4 twice
  g.z.picks.length = 0;
  g.p.hp = 5;
  g.p.flare = 0;
  for (let round = 0; round < 3; round++) {
    for (const b of brs) b.lit = false;
    for (const b of brs) g.ignite(b);
  }
  assert.strictEqual(g.score, scoreAfterFirst, 'Relighting snuffed boss braziers must grant 0 extra score');
  assert.strictEqual(g.chain.count, chainAfterFirst, 'Relighting must not increment chain.count');
  assert.strictEqual(g.p.hp, 5, 'Relighting must not heal HP infinitely');
  assert.strictEqual(g.z.picks.length, 0, 'Relighting must not drop infinite crystals');
  assert.ok(g.p.flare > 0, 'Relighting still grants modest flare energy to help fight Boss');
});

// ------------------------------------------------------------ P1 i18n & P2 Daily/Charms
test('P1 i18n: Simplified Chinese, Japanese, and English dictionaries have 1:1 key parity', () => {
  const I18N = EMB.I18N;
  const zhKeys = Object.keys(I18N.STR.zh).sort();
  const jaKeys = Object.keys(I18N.STR.ja).sort();
  const enKeys = Object.keys(I18N.STR.en).sort();
  assert.deepStrictEqual(jaKeys, zhKeys);
  assert.deepStrictEqual(enKeys, zhKeys);

  for (const lang of ['zh', 'ja', 'en']) {
    I18N.setLang(lang);
    assert.strictEqual(I18N.getLang(), lang);
    for (const wid of Object.keys(EMB.WEAPONS)) assert.notStrictEqual(I18N.weaponName(wid), 'weapon.' + wid + '.name');
    for (const cid of Object.keys(EMB.CHARMS)) assert.notStrictEqual(I18N.charmName(cid), 'charm.' + cid + '.name');
    for (const mut of EMB.DAILY_MUTATORS) assert.notStrictEqual(I18N.mutatorName(mut), 'mut.' + mut + '.name');
  }
});

test('P2 Daily Seed Abyss: Deterministic generation, mutator & 3-pick build draft application', () => {
  const dateA = '2026-11-24', dateB = '2026-11-25';
  assert.strictEqual(EMB.dailySeedFromDate(dateA), EMB.dailySeedFromDate(dateA));
  assert.notStrictEqual(EMB.dailySeedFromDate(dateA), EMB.dailySeedFromDate(dateB));

  const g1 = new EMB.Game(null, null, { mode: 'daily', dateStr: dateA });
  const g2 = new EMB.Game(null, null, { mode: 'daily', dateStr: dateA });
  assert.strictEqual(g1.mutator, g2.mutator);
  assert.strictEqual(g1.maxCharms, 4);

  const d1 = g1.openDraft('daily.start');
  const d2 = g2.openDraft('daily.start');
  assert.strictEqual(d1.choices.length, 3);
  assert.deepStrictEqual(d1.choices, d2.choices);

  const tBefore = g1.tick;
  assert.strictEqual(g1.update(1 / 60, { mx: 1 }), 0, 'Sim pauses while draft is open');
  assert.strictEqual(g1.tick, tBefore);

  assert.strictEqual(g1.chooseDraft(0), true);
  assert.strictEqual(g2.chooseDraft(0), true);
  for (let i = 0; i < 60; i++) {
    g1.update(1 / 60, { mx: 1, my: 0 });
    g2.update(1 / 60, { mx: 1, my: 0 });
  }
  assert.strictEqual(g1.p.x, g2.p.x);
  assert.strictEqual(g1.p.y, g2.p.y);
  assert.strictEqual(g1.score, g2.score);
});

test('P2 Charms & Serialization: V2 charm effects & save/load fidelity', () => {
  const g = new EMB.Game(null, 9090);
  const baseAtk = g.atk();
  g.p.charms.push('keen', 'swift');
  g.p.equipped.push('keen', 'swift');
  assert.ok(g.atk() > baseAtk);

  const gBase = new EMB.Game(null, 9090);
  for (let i = 0; i < 30; i++) { g.step({ mx: 1, my: 0 }); gBase.step({ mx: 1, my: 0 }); }
  assert.ok(g.p.x > gBase.p.x + 0.3);

  g.p.bonusAtk = 3; g.p.bonusHp = 6; g.p.cry = 123;
  const restored = new EMB.Game(g.serialize(), 9090);
  assert.strictEqual(restored.p.cry, 123);
  assert.strictEqual(restored.p.bonusAtk, 3);
  assert.strictEqual(restored.p.bonusHp, 6);
  assert.deepStrictEqual(restored.p.equipped, ['keen', 'swift']);
});

// ------------------------------------------------------------ V3 Core Upgrades Tests
test('V3 [Replay]: Compact RLE Input Replay reproduces Daily Abyss score, HP, position, kills & RNG bit-for-bit', () => {
  const dateStr = '2026-11-25';
  const seed = EMB.dailySeedFromDate(dateStr);
  const g = new EMB.Game(null, seed, { mode: 'daily', dateStr });
  g.startRecording({ startDraft: true });
  g.openDraft('daily.start');
  assert.strictEqual(g.chooseDraft(0), true);

  // Run 260 fixed ticks through Camp -> Chamber 1 with movement, attacks, rolls, lantern spark, and equip op
  for (let tick = 0; tick < 260; tick++) {
    const inp = { mx: 1, my: tick > 100 && tick < 150 ? -0.25 : 0 };
    if (tick === 25 || tick === 145) inp.roll = true;
    if (tick === 95 || tick === 120 || tick === 165 || tick === 190 || tick === 215) {
      inp.attack = true;
      inp.aim = 0.123456;
    }
    if (tick === 130) inp.lantern = true;
    if (tick === 180) inp.flask = true;
    g.update(1 / 60, inp);
    if (tick === 80 && g.p.charms.length > 0) g.toggleCharm(g.p.charms[0]);
    if (tick === 110 && g.p.charms.length > 0) g.toggleCharm(g.p.charms[0]);
  }

  const replay = g.exportReplay();
  assert.ok(replay && replay.totalTicks === 260, 'Recorder captured all 260 ticks');
  assert.ok(replay.rle.length < replay.totalTicks * 0.5, 'RLE compresses steady input runs');
  assert.strictEqual(replay.draftPicks.length, 1);

  const runner = EMB.createReplayRunner(replay);
  assert.ok(runner);
  const rg = runner.runAll();
  assert.strictEqual(runner.isDone(), true);
  assert.strictEqual(rg.tick, g.tick);
  assert.strictEqual(rg.score, g.score, 'Replayed score must match original bit-for-bit');
  assert.strictEqual(rg.p.hp, g.p.hp, 'Replayed HP must match original bit-for-bit');
  assert.strictEqual(rg.p.x, g.p.x, 'Replayed X must match original bit-for-bit');
  assert.strictEqual(rg.p.y, g.p.y, 'Replayed Y must match original bit-for-bit');
  assert.strictEqual(rg.p.cry, g.p.cry, 'Replayed crystals must match original bit-for-bit');
  assert.strictEqual(rg.stats.kills, g.stats.kills);
  assert.strictEqual(rg.stats.barrels, g.stats.barrels);
  assert.strictEqual(rg.rng(), g.rng(), 'Replayed PRNG stream must stay 100% synchronized');
});

test('V3 [Seed Share]: Seed share codes (#seed=YYYY-MM-DD, ED-HEX, custom text) parse deterministically', () => {
  const pDate = EMB.parseSeedCode('#seed=2026-11-25');
  assert.strictEqual(pDate.dateStr, '2026-11-25');
  assert.strictEqual(pDate.custom, false);
  assert.strictEqual(pDate.seed, EMB.dailySeedFromDate('2026-11-25'));

  const pHex = EMB.parseSeedCode('ED-1A2B3C4D');
  assert.strictEqual(pHex.seed, 0x1A2B3C4D);
  assert.strictEqual(pHex.custom, true);
  assert.strictEqual(pHex.shareCode, 'ED-1A2B3C4D');
  assert.strictEqual(EMB.formatShareSeed(pHex.dateStr, pHex.seed, true), 'ED-1A2B3C4D');

  const pCustom1 = EMB.parseSeedCode('ember-speedrun');
  const pCustom2 = EMB.parseSeedCode('#seed=ember-speedrun');
  assert.strictEqual(pCustom1.seed, pCustom2.seed);
  assert.strictEqual(pCustom1.shareCode, pCustom2.shareCode);
  assert.strictEqual(EMB.parseSeedCode(pCustom1.shareCode).seed, pCustom1.seed, 'Share code round-trip preserves exact seed');
});

test('V3 [Synergies]: Wildfire Chain (13.5-tile arc), Flashstep Blaze (post-roll 1.8x crit), Iron Bulwark (retort detonation)', () => {
  // 1) Wildfire synergy (pyro + ember): braziers ~12.65 tiles apart in Campaign room 'rn' ignite via spark arc
  const gW = new EMB.Game(null, 5050);
  gW.p.charms.push('pyro', 'ember');
  gW.p.equipped.push('pyro', 'ember');
  assert.ok(gW.hasSynergy('wildfire'));
  const rnBrs = gW.z.objs.filter(o => o.k === 'brazier' && o.room === 'rn');
  assert.strictEqual(rnBrs.length, 2);
  const distBrs = Math.hypot(rnBrs[0].cx - rnBrs[1].cx, rnBrs[0].cy - rnBrs[1].cy);
  assert.ok(distBrs > 6 && distBrs <= 13.5, 'Campaign rn braziers are ' + distBrs + ' tiles apart (needs Wildfire reach)');
  gW.ignite(rnBrs[0]);
  assert.ok(gW.z.sparks.length >= 1, 'Wildfire spawns flying spark toward distant brazier');
  for (let i = 0; i < 45; i++) gW.step({});
  assert.strictEqual(rnBrs[1].lit, true, 'Distant brazier ignited by Wildfire spark leap');
  assert.strictEqual(gW.chain.count, 2);

  // 2) Flashstep synergy (swift + trail): post-roll attack guarantees 1.8x Burning Crit + flame patch
  const gF = new EMB.Game(null, 5051);
  gF.p.charms.push('swift', 'trail');
  gF.p.equipped.push('swift', 'trail');
  assert.ok(gF.hasSynergy('flashstep'));
  const rm = gF.z.def.rooms.find(r => r.id === 'r1');
  const dummy = gF.mk('knight', 24, 21, rm, { aggro: true });
  dummy.x = 24.5; dummy.y = 21.5;
  gF.p.x = 21.0; gF.p.y = 21.5;
  gF.step({ roll: true, mx: 1, my: 0 });
  for (let i = 0; i < 20; i++) gF.step({ mx: 1, my: 0 });
  assert.ok(gF.p.critReady > 0, 'Flashstep arms critReady when roll finishes');
  // Place player in strike range of dummy
  gF.p.x = dummy.x - 1.0; gF.p.y = dummy.y;
  const hpBefore = dummy.hp;
  let sawCrit = false;
  gF.update(1 / 60, { attack: true, aim: 0 });
  for (let i = 0; i < 15; i++) {
    gF.update(1 / 60, {});
    if (gF.ev.some(e => e.t === 'crit')) sawCrit = true;
  }
  assert.ok(sawCrit, 'Post-roll strike triggers Flashstep Blaze crit event');
  assert.ok(hpBefore - dummy.hp >= Math.round(gF.atk() * 1.8), 'Crit deals >= 1.8x base attack damage');
  assert.strictEqual(gF.p.critReady, 0, 'Crit buff consumed on hit');

  // 3) Bulwark synergy (iron + retort): extra -1 heavy dmg reduction + 3.8-tile retort detonates barrel & lights brazier
  const gB = new EMB.Game(null, 5052);
  gB.p.charms.push('iron', 'retort');
  gB.p.equipped.push('iron', 'retort');
  assert.ok(gB.hasSynergy('bulwark'));
  const barrel = gB.z.objs.find(o => o.k === 'barrel' && o.room === 'r1');
  const brazier = gB.z.objs.find(o => o.k === 'brazier' && o.room === 'r1');
  // Position player 3.0 tiles from barrel (outside normal 2.4 retort, inside 3.8 Bulwark retort)
  gB.p.x = barrel.cx - 2.9; gB.p.y = barrel.cy;
  const startHp = gB.p.hp;
  gB.hurt(6, gB.p.x + 1, gB.p.y); // Iron (-1) + Bulwark heavy (-1) = 4 dmg
  assert.strictEqual(gB.p.hp, startHp - 4, 'Bulwark reduces heavy 6-dmg hit by 2 total');
  assert.ok(barrel.fuse > 0 || barrel.dead, 'Expanded Bulwark retort ignites/detonates nearby barrel');
  // Also verify brazier ignition within 3.8 tiles
  gB.p.inv = 0; gB.p.state = 'idle';
  gB.p.x = brazier.cx - 3.1; gB.p.y = brazier.cy;
  gB.hurt(3, gB.p.x + 1, gB.p.y);
  assert.strictEqual(brazier.lit, true, 'Expanded Bulwark retort lights nearby brazier');
});

test('V3 [Interpolation]: Fixed-timestep snapshotPrev updates prevX/prevY before each tick', () => {
  const g = new EMB.Game(null, 6060);
  const startX = g.p.x;
  g.step({ mx: 1, my: 0 });
  assert.strictEqual(g.p.prevX, startX, 'prevX holds exact pre-step position');
  assert.ok(g.p.x > g.p.prevX, 'x advanced past prevX for smooth sub-frame alpha interpolation');
  const prev2 = g.p.x;
  g.update(1 / 120, { mx: 1, my: 0 }); // half a 60Hz tick
  assert.strictEqual(g.p.x, prev2, 'No sim step on half-tick');
  assert.ok(g.acc > 0 && g.acc < g.fixedDt, 'Accumulator fractional remainder drives alpha = g.acc / g.fixedDt');
});
