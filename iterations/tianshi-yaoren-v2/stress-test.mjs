// 天师摇人 V3 · 纯 Node 200 局蒙特卡洛数值压测与机制红线断言（零浏览器依赖）
import assert from 'node:assert/strict';
import { SYM, KEYS, ENEMY, HPS, buildWave, rangeOf } from './data.js';
import { createSim, slotPos } from './simulation.js';
import { createBot } from './bot.js';

function runUnitAssertions() {
  // 1. 镇宅狮 100% 命中测试（含妖雾词缀）
  {
    const sim = createSim({ mode: 'normal', seed: 101, headless: true });
    sim.newGame(false, 'normal', 101);
    sim.S.wave = 3;
    sim.S.affixes = ['fog'];
    sim.S.units[0] = { type: 'lion', layers: 0, awake: false, timer: 0, goldT: 0, goldN: 0, pop: 1, fire: 0, silence: 0, dmgWave: 0, dmgTotal: 0, kills: 0 };
    const p0 = slotPos(0);
    const r = rangeOf(sim.S.units[0], sim.S, 0);
    // 放置一个恰好贴近索敌边缘的敌人
    sim.spawn('coffin', p0.x, p0.y - r + 1);
    sim.step(0.2);
    assert.ok(sim.S.stats.lionCasts >= 1, '镇宅狮应当触发出手');
    assert.equal(sim.S.stats.lionHits, sim.S.stats.lionCasts, '镇宅狮命中率必须为 100%（零空吼）');
    assert.ok(sim.S.dps.totalByType.lion > 0, '镇宅狮必须造成有效伤害');
  }

  // 2. 天师印真实可召唤 + 3层觉醒破甲有效
  {
    const sim = createSim({ mode: 'normal', seed: 202, headless: true });
    sim.newGame(false, 'normal', 202);
    sim.S.wave = 3;
    sim.S.reels = ['seal', 'seal', 'sword', 'rice', 'thunder', 'cat', 'lion', 'mirror', 'bell'];
    sim.evaluate();
    const sealIdx = sim.S.units.findIndex((u) => u && u.type === 'seal');
    assert.ok(sealIdx >= 0, '双印连线必须召唤出真实天师印单位');
    sim.S.units[sealIdx].layers = 3;
    sim.S.units[sealIdx].awake = true;
    sim.S.units[sealIdx].timer = 0;
    sim.spawn('coffin', 300, 300);
    sim.step(0.6);
    assert.ok(sim.S.dps.totalByType.seal > 0, '天师印必须能正常输出');
    assert.ok(sim.S.enemies[0] && sim.S.enemies[0].vuln >= 0.20, '觉醒天师印必须附加 20%+ 易伤');
  }

  // 3. 转轴诅咒下天运/保底不被吞
  {
    const sim = createSim({ mode: 'normal', seed: 303, headless: true });
    sim.newGame(false, 'normal', 303);
    // 8条线全部锁死异符：1,2,3,4,6,7 覆盖所有 8 条线至少含 2 个不同非印符号
    sim.S.reels = ['sword', 'rice', 'thunder', 'lion', 'cat', 'mirror', 'bell', 'brush', 'sword'];
    sim.S.lock = [5, 5, 5, 5, 5, 5, 5, 5, 5];
    sim.S.lucky = 2;
    sim.S.miss = 3;
    sim.spin(false);
    assert.equal(sim.S.lucky, 2, '全锁死时不得消耗双倍天运');
    assert.equal(sim.S.miss, 3, '全锁死时不得清零保底计数');
    assert.equal(sim.S.stats.pityPreserved, 1, '应当记录保底被安全保留');

    // 仅锁部分且存在可行线时，必然成功连线并消耗次数
    sim.S.lock = [5, 0, 0, 0, 5, 0, 0, 0, 0];
    sim.S.reels[0] = 'sword';
    sim.S.reels[4] = 'rice';
    sim.S.spin = null;
    sim.S.lucky = 1;
    sim.spin(false);
    sim.step(1.0);
    assert.equal(sim.S.lucky, 0, '存在可行线时应当正常消耗并触发双倍天运');
    assert.ok(sim.S.stats.lines >= 1, '存在可行线时保底必须 100% 连线成功');
  }

  // 4. 1× 与 3× 倍速同种子确定性一致
  {
    const runWithDt = (dtChunk, totalSec) => {
      const sim = createSim({ mode: 'normal', seed: 404, headless: true });
      sim.setBotFn(createBot());
      sim.newGame(true, 'normal', 404);
      const n = Math.round(totalSec / dtChunk);
      for (let i = 0; i < n; i++) sim.step(dtChunk);
      return {
        hp: sim.S.hp,
        gold: sim.S.gold,
        score: sim.S.score,
        wave: sim.S.wave,
        allTotal: Math.round(sim.S.dps.allTotal),
        kills: sim.S.stats.kills,
      };
    };
    const r1 = runWithDt(1 / 60, 20);
    const r3 = runWithDt(3 / 60, 20);
    assert.deepEqual(r1, r3, '1× 与 3× 倍速在同种子下结果必须完全确定性一致');
  }

  // 5. 每周天机模式固定种子一致性
  {
    const runWeekly = () => {
      const sim = createSim({ mode: 'weekly', headless: true });
      sim.setBotFn(createBot());
      sim.newGame(true, 'weekly');
      for (let i = 0; i < 1800; i++) sim.step(1 / 30);
      return { score: sim.S.score, kills: sim.S.stats.kills, wave: sim.S.wave };
    };
    assert.deepEqual(runWeekly(), runWeekly(), '每周天机固定种子同周必须完全一致');
  }

  // 6. W19 -> W20 总血量跃迁幅度校验（<= +45%）
  {
    const waveHp = (w) => {
      const { groups } = buildWave(w, 'endless');
      const mult = HPS(w, 'endless');
      return groups.reduce((s, g) => s + g.n * ENEMY[g.t].hp * mult, 0);
    };
    const hp19 = waveHp(19);
    const hp20 = waveHp(20);
    const jumpPct = ((hp20 - hp19) / hp19) * 100;
    assert.ok(jumpPct <= 45, `W19->W20 血量增幅过高: ${jumpPct.toFixed(1)}%`);
  }
}

function runMonteCarlo(mode, runs = 200, maxWave = 10) {
  const sim = createSim({ mode, headless: true });
  sim.setBotFn(createBot());
  const results = [];
  const totalByType = {};
  let totalDmgAll = 0;
  let lionCasts = 0;
  let lionHits = 0;

  for (let k = 0; k < runs; k++) {
    const seed = 100000 + k * 7919 + (mode === 'tianjie' ? 17 : mode === 'endless' ? 31 : 0);
    sim.newGame(true, mode, seed);
    let guard = 0;
    let clearedWave = 0;

    while (sim.state === 'play' && guard++ < 75000) {
      const S = sim.S;
      if (!S.active && S.wave > clearedWave) clearedWave = S.wave;
      if (mode === 'endless' && clearedWave >= maxWave) break;
      sim.step(1 / 30);
    }

    const S = sim.S;
    if (S.won) clearedWave = S.wave;
    else if (!S.active && S.wave > clearedWave) clearedWave = S.wave;

    const win = mode === 'endless' ? clearedWave >= maxWave : !!S.won;
    for (const [tp, v] of Object.entries(S.dps.totalByType)) {
      totalByType[tp] = (totalByType[tp] || 0) + v;
      totalDmgAll += v;
    }
    lionCasts += S.stats.lionCasts;
    lionHits += S.stats.lionHits;

    results.push({
      reachedWave: S.wave,
      clearedWave,
      win,
      score: S.score,
      spins: S.stats.spins,
      merges: S.stats.merges,
      sealSummons: S.stats.sealSummons,
    });
  }

  const waveSurvival = [];
  for (let w = 1; w <= maxWave; w++) {
    const cleared = results.filter((r) => r.clearedWave >= w).length;
    waveSurvival.push({
      wave: w,
      clearedPct: Number(((cleared / runs) * 100).toFixed(1)),
    });
  }

  let maxDrop = 0;
  for (let i = 1; i < waveSurvival.length; i++) {
    const drop = waveSurvival[i - 1].clearedPct - waveSurvival[i].clearedPct;
    if (drop > maxDrop) maxDrop = drop;
  }

  const dpsShare = Object.entries(totalByType)
    .map(([type, dmg]) => ({
      type,
      name: (SYM[type] && SYM[type].name) || type,
      sharePct: totalDmgAll > 0 ? Number(((dmg / totalDmgAll) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.sharePct - a.sharePct);

  const clearRate = Number(((results.filter((r) => r.win).length / runs) * 100).toFixed(1));
  const avgClearedWave = Number((results.reduce((s, r) => s + r.clearedWave, 0) / runs).toFixed(2));
  const avgScore = Math.round(results.reduce((s, r) => s + r.score, 0) / runs);
  const lionHitRate = lionCasts > 0 ? Number(((lionHits / lionCasts) * 100).toFixed(2)) : 100;

  return { mode, runs, maxWave, clearRate, avgClearedWave, avgScore, maxDrop, lionHitRate, waveSurvival, dpsShare };
}

const t0 = Date.now();
runUnitAssertions();
console.log('机制单测全部通过 (镇宅狮零空吼 / 天师印可召唤觉醒 / 诅咒保底保留 / 1x=3x确定性 / 周种子 / W20血量平滑)');

const normal = runMonteCarlo('normal', 200, 10);
const tianjie = runMonteCarlo('tianjie', 200, 10);
const endless = runMonteCarlo('endless', 200, 25);

const printReport = (r) => {
  console.log(`\n=== ${r.mode.toUpperCase()} (${r.runs} 局, 目标 ${r.maxWave} 波) ===`);
  console.log({
    clearRate: r.clearRate + '%',
    avgClearedWave: r.avgClearedWave,
    avgScore: r.avgScore,
    maxWaveDrop: r.maxDrop.toFixed(1) + '%',
    lionHitRate: r.lionHitRate + '%',
  });
  console.log('波次存活:', r.waveSurvival.map((x) => `W${x.wave}:${x.clearedPct}%`).join(' | '));
  console.log('DPS分布:', r.dpsShare.map((x) => `${x.name}:${x.sharePct}%`).join(' | '));
};

printReport(normal);
printReport(tianjie);
printReport(endless);
console.log(`\n总耗时: ${((Date.now() - t0) / 1000).toFixed(2)}s`);

// 硬性红线断言
assert.equal(normal.lionHitRate, 100, '标准模式镇宅狮命中率必须为 100%');
assert.equal(tianjie.lionHitRate, 100, '天劫模式镇宅狮命中率必须为 100%');
assert.equal(endless.lionHitRate, 100, '无尽模式镇宅狮命中率必须为 100%');

assert.ok(normal.clearRate >= 65 && normal.clearRate <= 85, `标准 10 波胜率 ${normal.clearRate}% 超出 [65%, 85%]`);
assert.ok(tianjie.clearRate >= 35 && tianjie.clearRate <= 70, `天劫 10 波胜率 ${tianjie.clearRate}% 超出 [35%, 70%]`);
assert.ok(tianjie.clearRate < normal.clearRate, '天劫胜率必须低于标准模式');
assert.ok(endless.maxDrop <= 35, `无尽单波最大存活跌落 ${endless.maxDrop}% 超过 35%`);

for (const k of KEYS) {
  const entry = normal.dpsShare.find((x) => x.type === k);
  assert.ok(entry && entry.sharePct > 0, `标准模式法器 ${k} DPS 占比必须 > 0%`);
}
const lionNorm = normal.dpsShare.find((x) => x.type === 'lion');
assert.ok(lionNorm && lionNorm.sharePct >= 6.0, `镇宅狮标准局 DPS 占比 ${lionNorm?.sharePct}% 低于 6%`);

for (const r of [normal, tianjie, endless]) {
  for (const x of r.dpsShare) {
    assert.ok(x.sharePct <= 30.0, `${r.mode} 中 ${x.name} DPS 占比 ${x.sharePct}% 超过 30% 单体垄断上限`);
  }
}

console.log('\n所有 200 局红线断言全部 PASS!');
