// 天师摇人 V3 · 调试接口与浏览器内压测桥接（仅 ?debug=1 加载）
import { K, SYM, MODES } from './data.js';
import { createSim } from './simulation.js';
import { createBot } from './bot.js';

export function mountDebug({ sim, getL, startNewGame, goTitle, drawNow, setSimming, getClips, getAudioState }) {
  const botFn = createBot();
  sim.setBotFn(botFn);

  function browserSim(opts = 20) {
    const cfg = typeof opts === 'number' ? { runs: opts } : (opts || {});
    const mode = MODES[cfg.mode] ? cfg.mode : 'normal';
    const maxWave = cfg.maxWave || (mode === 'endless' ? 25 : 10);
    const runs = cfg.runs || 30;

    setSimming(true);
    const hd = createSim({ mode, headless: true });
    hd.setBotFn(createBot());
    const results = [];
    const totalByType = {};
    let totalDmgAll = 0;

    for (let k = 0; k < runs; k++) {
      hd.newGame(true, mode, cfg.seed != null ? cfg.seed + k : null);
      let guard = 0;
      let clearedWave = 0;
      while (hd.state === 'play' && guard++ < 75000) {
        const S = hd.S;
        if (!S.active && S.wave > clearedWave) clearedWave = S.wave;
        if (mode === 'endless' && clearedWave >= maxWave) break;
        hd.step(1 / 30);
      }
      const S = hd.S;
      if (S.won) clearedWave = S.wave;
      else if (!S.active && S.wave > clearedWave) clearedWave = S.wave;
      const win = mode === 'endless' ? clearedWave >= maxWave : !!S.won;
      for (const [tp, v] of Object.entries(S.dps.totalByType)) {
        totalByType[tp] = (totalByType[tp] || 0) + v;
        totalDmgAll += v;
      }
      results.push({ mode, clearedWave, win, hp: S.hp, score: S.score, spins: S.stats.spins, merges: S.stats.merges });
    }
    setSimming(false);

    const dpsShare = Object.entries(totalByType)
      .map(([type, dmg]) => ({
        type,
        name: (SYM[type] && SYM[type].name) || type,
        avgDmg: Math.round(dmg / runs),
        sharePct: totalDmgAll > 0 ? Number(((dmg / totalDmgAll) * 100).toFixed(1)) : 0,
      }))
      .sort((a, b) => b.avgDmg - a.avgDmg);

    return {
      mode,
      runs,
      maxWave,
      clearRate: Number(((results.filter((r) => r.win).length / runs) * 100).toFixed(1)),
      avgScore: Math.round(results.reduce((s, r) => s + r.score, 0) / runs),
      dpsShare,
    };
  }

  window.__merit = {
    K,
    get S() { return sim.S; },
    get L() { return getL(); },
    state: () => sim.state,
    start: (auto, mode) => startNewGame(!!auto, mode),
    title: goTitle,
    spin: sim.spin,
    startWave: sim.startWave,
    merge: sim.merge,
    chooseRelic: sim.chooseRelic,
    jackpot: () => sim.spin(true),
    give: (n = 200) => { sim.S.gold += n; },
    spawn: sim.spawn,
    summon: sim.summon,
    clips: getClips(),
    audioState: getAudioState,
    step: (sec, dt = 1 / 60) => {
      for (let t = 0; t < sec && sim.state === 'play'; t += dt) sim.step(dt);
      drawNow();
      return { wave: sim.S.wave, hp: sim.S.hp, gold: sim.S.gold, state: sim.state };
    },
    sim: browserSim,
  };
}
