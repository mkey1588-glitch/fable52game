// 天师摇人 V3 · 纯 JS 智能代打策略（仅供 Node 无头压测与 ?debug=1 调试使用）
import { COLS, MAXL, SPIN_COST } from './data.js';

export const BOT_RELIC_PRIORITY = [
  'heal', 'bagua', 'ascend', 'crit', 'heavenSeal', 'mirror', 'thunder', 'bell',
  'lion', 'brush', 'rice', 'seal', 'sword', 'lucky', 'wall', 'reward', 'cat', 'refund', 'merge',
];

function preferredRow(type) {
  if (type === 'lion' || type === 'bell' || type === 'rice') return 0; // 前阵镇煞
  if (type === 'cat' || type === 'thunder') return 1; // 中阵聚灵
  return 2; // 后阵增幅（剑/镜/笔/印/钟馗）
}

export function createBot() {
  let botT = 0;

  return function bot(dt, sim) {
    const S = sim.S;
    botT -= dt;
    if (botT > 0) return;
    botT = 0.18;

    if (S.choice) {
      let bi = 0;
      S.choice.forEach((r, i) => {
        const pi = BOT_RELIC_PRIORITY.indexOf(r.id);
        const pb = BOT_RELIC_PRIORITY.indexOf(S.choice[bi].id);
        if ((pi >= 0 ? pi : 99) < (pb >= 0 ? pb : 99)) bi = i;
      });
      if (S.hp > S.maxHp * 0.74 && S.choice[bi].id === 'heal' && S.choice.length > 1) {
        bi = (bi + 1) % S.choice.length;
      }
      sim.chooseRelic(bi);
      return;
    }

    const by = {};
    let used = 0;
    S.units.forEach((u, i) => {
      if (u) {
        used++;
        (by[u.type] = by[u.type] || []).push(i);
      }
    });
    const full = used >= S.units.length;

    // 阵位优化：若存在空位，偶尔将低配阵位的核心输出调往推荐阵位
    if (!full && !S.active) {
      for (let i = 0; i < S.units.length; i++) {
        const u = S.units[i];
        if (!u) continue;
        const wantRow = preferredRow(u.type);
        if (Math.floor(i / COLS) !== wantRow) {
          for (let c = 0; c < COLS; c++) {
            const targetIdx = wantRow * COLS + c;
            if (!S.units[targetIdx]) {
              sim.moveOrSwapUnit(i, targetIdx);
              return;
            }
          }
        }
      }
    }

    // 同类炼化合成
    for (const tp in by) {
      const a = by[tp].sort((p, q) => S.units[q].layers - S.units[p].layers);
      const top = S.units[a[0]];
      if (a.length < 2 || top.layers >= MAXL) continue;
      const sum = a.reduce((n, i) => n + 1 + S.units[i].layers, 0) - 1;
      if (full || (!top.awake && sum >= 3) || (top.awake && a.length >= 3) || (used >= 9 && top.layers >= 2)) {
        sim.merge(a[a.length - 1], a[0]);
        return;
      }
    }

    // 阵满时才允许消耗多余的百搭印（至少保留 1 座天师印/钟馗触发天威破甲羁绊）
    if (full) {
      const sealCount = (by.seal ? by.seal.length : 0);
      const wi = S.units.findIndex((u) => (u.type === 'seal' && sealCount > 1) || (u.type === 'zhongkui' && (by.zhongkui ? by.zhongkui.length : 0) > 1));
      let ti = -1;
      S.units.forEach((u, i) => {
        if (i !== wi && u.layers < MAXL && (ti < 0 || u.layers > S.units[ti].layers)) ti = i;
      });
      if (wi >= 0 && ti >= 0) {
        sim.merge(wi, ti);
        return;
      }
    }

    const cost = S.affixes && S.affixes.includes('curse') ? SPIN_COST + 5 : SPIN_COST;
    if (!S.spin && (S.free > 0 || S.gold >= cost)) {
      sim.spin();
      return;
    }
    if (!S.active && !S.spin) {
      sim.startWave();
    }
  };
}
