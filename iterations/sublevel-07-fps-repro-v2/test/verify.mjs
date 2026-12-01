import assert from 'node:assert/strict';
import {
  RX, RX2, RZ, ALL_HOLES, HOLES, HOLES_Z2, GROUND_SPAWNS, COLUMNS,
  buildStaticInteriorColliders, validateSpawnClearance, distPointToRect2D,
  sanitizeCfg, sanitizeRec, defaultRec, rankFor, betterRank, updateRunRecords,
  FIXED_DT, MAX_FRAME_DT, FixedStepper,
} from '../js/config.js';
import { STRINGS, setLang, getLang, t } from '../js/i18n.js';

const results = [];
function suite(name, fn) {
  fn();
  results.push({ name, status: 'PASS' });
}

/* ───────────────────────── ① Spawn Clearance & Collider Non-Overlap ───────────────────────── */
suite('1. Spawn shafts & ground hatches have zero overlap with columns/props/walls', () => {
  const colliders = buildStaticInteriorColliders();
  assert.ok(colliders.length >= 45, `Expected >= 45 interior colliders, got ${colliders.length}`);

  const check = validateSpawnClearance(colliders, 1.6);
  assert.equal(
    check.ok,
    true,
    `Spawn clearance violation(s): ${JSON.stringify(check.violations)}`
  );
  assert.equal(check.violations.length, 0);

  // Verify Zone 2 shafts specifically avoid P1..P4 & corridor walls
  assert.equal(HOLES.length, 2);
  assert.equal(HOLES_Z2.length, 2);
  for (const [hx, hz, hs] of ALL_HOLES) {
    assert.ok(hx - hs > -RX + 0.5 && hx + hs < RX2 - 0.5, `Shaft [${hx},${hz}] out of X room bounds`);
    assert.ok(Math.abs(hz) + hs < RZ - 0.5, `Shaft [${hx},${hz}] out of Z room bounds`);
    for (const [cx, cz, label] of COLUMNS) {
      const d = distPointToRect2D(hx, hz, cx - 0.48, cz - 0.48, cx + 0.48, cz + 0.48);
      assert.ok(d >= 2.0, `Shaft [${hx},${hz}] too close to column ${label} (${d.toFixed(2)}m < 2.0m)`);
    }
  }

  for (const [gx, gz] of GROUND_SPAWNS) {
    assert.ok(gx > -RX + 0.4 && gx < RX2 - 0.4, `Ground spawn [${gx},${gz}] out of X bounds`);
    assert.ok(Math.abs(gz) < RZ - 0.4, `Ground spawn [${gx},${gz}] out of Z bounds`);
  }
});

/* ───────────────────────── ② Save Sanitization & Rank Monotonicity ───────────────────────── */
suite('2. CFG / REC corrupted save sanitization & rankFor / bestRank monotonicity', () => {
  // Corrupted & non-object CFG inputs
  for (const bad of [null, undefined, 'corrupted_json', 12345, []]) {
    const c = sanitizeCfg(bad);
    assert.deepEqual(c, { sens: 1.0, vol: 80, gfx: 0, mode: 'campaign', lang: 'en' });
  }

  // Out-of-range / NaN / Infinity CFG fields
  const clampedHigh = sanitizeCfg({ sens: 999, vol: 500, gfx: 99, mode: 'endless', lang: 'zh' });
  assert.deepEqual(clampedHigh, { sens: 2.5, vol: 100, gfx: 2, mode: 'endless', lang: 'zh' });

  const clampedNaN = sanitizeCfg({ sens: NaN, vol: -40, gfx: -5, mode: 'hacked', lang: 'fr' });
  assert.deepEqual(clampedNaN, { sens: 1.0, vol: 0, gfx: 0, mode: 'campaign', lang: 'en' });

  // Corrupted REC inputs
  const recClean = sanitizeRec({
    campaign: { bestScore: -500, bestTime: -12, bestAcc: 999, bestCrit: 'NaN', bestRank: 'SSS+', clears: Infinity },
    endless: 'invalid',
    splits: { campaign_w1: '19.456', bad_neg: -3, bad_nan: 'abc' },
  });
  assert.equal(recClean.campaign.bestScore, 0);
  assert.equal(recClean.campaign.bestTime, null);
  assert.equal(recClean.campaign.bestAcc, 100);
  assert.equal(recClean.campaign.bestCrit, 0);
  assert.equal(recClean.campaign.bestRank, '—');
  assert.equal(recClean.campaign.clears, 0);
  assert.equal(recClean.endless.bestRank, '—');
  assert.equal(recClean.splits.campaign_w1, 19.46);
  assert.equal(recClean.splits.bad_neg, undefined);
  assert.equal(recClean.splits.bad_nan, undefined);

  // rankFor accuracy, crit, par time, and real damage checks
  assert.equal(rankFor(68, 42, 118, 145, 0), 'S');
  assert.equal(rankFor(56, 36, 130, 145, 45), 'S'); // 2+2+2+0 = 6 -> S
  assert.equal(rankFor(42, 22, 160, 145, 35), 'B'); // 1+1+1+0 = 3 -> B
  assert.equal(rankFor(18, 5, 240, 145, 95), 'C');  // 0+0+0+0 = 0 -> C

  // Campaign defeat must NEVER overwrite bestRank/bestScore/bestTime, and lower rank must NEVER downgrade bestRank
  const rec = defaultRec();
  const lossRes = updateRunRecords(rec, {
    mode: 'campaign', win: false, score: 5000, time: 45, wave: 3, acc: 80, crit: 50, totalDmg: 100,
  });
  assert.equal(lossRes.newRec, false);
  assert.equal(rec.campaign.clears, 0);
  assert.equal(rec.campaign.bestRank, '—');
  assert.equal(rec.campaign.bestScore, 0);
  assert.equal(rec.campaign.bestTime, null);

  // Win #1: S-rank clear with 6200 pts
  const win1 = updateRunRecords(rec, {
    mode: 'campaign', win: true, score: 6200, time: 120, wave: 5, acc: 70, crit: 45, totalDmg: 0,
  });
  assert.equal(win1.rank, 'S');
  assert.equal(win1.newRec, true);
  assert.equal(rec.campaign.bestRank, 'S');
  assert.equal(rec.campaign.bestScore, 6200);
  assert.equal(rec.campaign.bestTime, 120);

  // Win #2: Higher score (8800) but slower & heavy damage (C-rank) -> score updates, S-rank preserved!
  const win2 = updateRunRecords(rec, {
    mode: 'campaign', win: true, score: 8800, time: 290, wave: 5, acc: 20, crit: 8, totalDmg: 180,
  });
  assert.equal(win2.rank, 'C');
  assert.equal(rec.campaign.bestScore, 8800);
  assert.equal(rec.campaign.bestRank, 'S');
  assert.equal(rec.campaign.bestTime, 120);
  assert.equal(betterRank('S', 'A'), 'S');
  assert.equal(betterRank('B', 'A'), 'A');
});

/* ───────────────────────── ③ Fixed-Step Accumulator & Pause Time Freeze ───────────────────────── */
suite('3. 60Hz FixedStepper determinism, spiral-of-death cap & paused time freeze', () => {
  const stepper = new FixedStepper(FIXED_DT, MAX_FRAME_DT);

  // Exact single 60Hz frame
  let count = 0;
  const s1 = stepper.advance(FIXED_DT, false, dt => {
    assert.equal(dt, FIXED_DT);
    count++;
  });
  assert.equal(s1, 1);
  assert.equal(count, 1);
  assert.ok(Math.abs(stepper.time - FIXED_DT) < 1e-12);

  // 144Hz simulation for 1 full second (144 * 1/144s)
  const s144 = new FixedStepper(FIXED_DT, MAX_FRAME_DT);
  let steps144 = 0;
  for (let i = 0; i < 144; i++) {
    steps144 += s144.advance(1 / 144, false, () => {});
  }
  assert.ok(steps144 === 59 || steps144 === 60, `Expected 59-60 fixed steps in 1s @ 144Hz, got ${steps144}`);
  assert.ok(s144.acc < FIXED_DT);

  // Spiral-of-death clamp on 2.5s lag spike
  const lagStepper = new FixedStepper(FIXED_DT, MAX_FRAME_DT);
  const lagSteps = lagStepper.advance(2.5, false, () => {});
  assert.ok(lagSteps <= 6, `Expected <= 6 steps on 2.5s spike (0.1s cap), got ${lagSteps}`);
  assert.ok(lagStepper.time <= MAX_FRAME_DT + 1e-9);

  // Pause time-freeze regression (blocks "hurt -> pause 6s -> instant heal" exploit)
  const gameStepper = new FixedStepper(FIXED_DT, MAX_FRAME_DT);
  for (let i = 0; i < 60; i++) gameStepper.advance(FIXED_DT, false, () => {});
  const hurtAt = gameStepper.time; // ~1.0s
  let hp = 60;

  // Player pauses for 6.5 seconds of wall-clock frames
  for (let i = 0; i < 65; i++) {
    const st = gameStepper.advance(0.1, true, (_, simTime) => {
      if (simTime - hurtAt > 4.5) hp = Math.min(100, hp + 16 * FIXED_DT);
    });
    assert.equal(st, 0, 'Zero simulation steps may run while paused');
  }
  assert.equal(gameStepper.acc, 0, 'Accumulator must be zeroed while paused');
  assert.equal(gameStepper.time, hurtAt, 'Simulation time must not advance during pause');
  assert.equal(hp, 60, 'HP must not regenerate during pause');

  // Resume for 1 frame (16.7ms): elapsed simTime since hurt is only 16.7ms (< 4.5s regen delay)
  gameStepper.advance(FIXED_DT, false, (_, simTime) => {
    if (simTime - hurtAt > 4.5) hp = Math.min(100, hp + 16 * FIXED_DT);
  });
  assert.equal(hp, 60, 'HP must still be 60 immediately after unpausing from a 6.5s pause');
});

/* ───────────────────────── ④ EN / ZH i18n Dictionary 100% Key & Token Parity ───────────────────────── */
suite('4. Bilingual i18n dictionary (EN/ZH) 100% key & placeholder alignment', () => {
  const enKeys = Object.keys(STRINGS.en).sort();
  const zhKeys = Object.keys(STRINGS.zh).sort();
  assert.ok(enKeys.length >= 90, `Expected >= 90 i18n keys, got ${enKeys.length}`);

  const missingInZh = enKeys.filter(k => !(k in STRINGS.zh));
  const missingInEn = zhKeys.filter(k => !(k in STRINGS.en));
  assert.deepEqual(missingInZh, [], `Keys missing in STRINGS.zh: ${missingInZh.join(', ')}`);
  assert.deepEqual(missingInEn, [], `Keys missing in STRINGS.en: ${missingInEn.join(', ')}`);
  assert.deepEqual(enKeys, zhKeys);

  const tokenRe = /\{([a-zA-Z0-9_]+)\}/g;
  for (const k of enKeys) {
    assert.equal(typeof STRINGS.en[k], 'string', `EN[${k}] must be string`);
    assert.equal(typeof STRINGS.zh[k], 'string', `ZH[${k}] must be string`);
    assert.ok(STRINGS.en[k].length > 0, `EN[${k}] must be non-empty`);
    assert.ok(STRINGS.zh[k].length > 0, `ZH[${k}] must be non-empty`);

    const enTokens = [...STRINGS.en[k].matchAll(tokenRe)].map(m => m[1]).sort();
    const zhTokens = [...STRINGS.zh[k].matchAll(tokenRe)].map(m => m[1]).sort();
    assert.deepEqual(enTokens, zhTokens, `Placeholder mismatch on key "${k}": EN=${enTokens} vs ZH=${zhTokens}`);
  }

  setLang('zh');
  assert.equal(getLang(), 'zh');
  assert.ok(t('wave_in_fmt', { d: 3, b: 2 }).includes('3') && t('wave_in_fmt', { d: 3, b: 2 }).includes('2'));
  setLang('en');
  assert.equal(getLang(), 'en');
  assert.equal(t('wave_in_fmt', { d: 3, b: 2 }), '3 SENTRIES  +  2 BREACHERS INBOUND');
});

console.log('====================================================');
console.log('SUBLEVEL 07 V3 — Node Unit Verification (verify.mjs)');
console.log('====================================================');
for (const r of results) {
  console.log(`[${r.status}] ${r.name}`);
}
console.log(`TOTAL: ${results.length}/${results.length} SUITES PASSED`);
