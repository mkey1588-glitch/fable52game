// 天师摇人 V3 · 纯无头战斗/摇奖/炼化状态机（零 DOM/Canvas/Audio 依赖）
import {
  FW, FH, COLS, ROWS, CW, CH, GX, BAR, GY, SPIN_COST, MAXL, FIXED_DT,
  LINES, KEYS, SYM, ENEMY, ROW_ROLES, HPS, MODES, AFFIXES,
  buildWave, RELICS, getSlotRow, hasBond, getActiveBonds,
  atkOf, cdOf, critOf, lionRadiusOf, rangeOf, getWeeklyInfo,
} from './data.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const slotPos = (i) => ({
  x: GX + ((i % COLS) + 0.5) * CW,
  y: GY + (Math.floor(i / COLS) + 0.5) * CH,
});

export const hitSlot = (x, y) => (
  x < GX || x >= GX + COLS * CW || y < GY || y >= GY + ROWS * CH
    ? -1
    : Math.floor((y - GY) / CH) * COLS + Math.floor((x - GX) / CW)
);

export const wild = (u) => u.type === 'seal' || u.type === 'zhongkui';
export const canMerge = (a, b) => !!(a && b && a !== b && b.layers < MAXL && (a.type === b.type || wild(a) || wild(b)));
export const currentSpinCost = (S) => (S.affixes && S.affixes.includes('curse') ? SPIN_COST + 5 : SPIN_COST);

export function distPointToSegment(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const l2 = vx * vx + vy * vy;
  if (l2 <= 1e-6) return Math.hypot(px - x1, py - y1);
  const t = clamp(((px - x1) * vx + (py - y1) * vy) / l2, 0, 1);
  return Math.hypot(px - (x1 + t * vx), py - (y1 + t * vy));
}

export function liveDpsValue(S) {
  if (!S || !S.dps || !S.dps.buckets) return 0;
  let sum = 0;
  const b = S.dps.buckets;
  for (let i = 0; i < b.length; i++) sum += b[i];
  const win = S.active ? Math.min(5, Math.max(0.5, S.waveElapsed)) : 5;
  return sum / win;
}

export function createFreshState(mode = 'normal', seed = null) {
  const weeklyInfo = mode === 'weekly' ? getWeeklyInfo() : null;
  return {
    mode,
    seed,
    weeklyKey: weeklyInfo ? weeklyInfo.key : null,
    wave: 0,
    active: false,
    won: false,
    hp: 100,
    maxHp: 100,
    gold: 100,
    free: 1,
    lucky: 0,
    speed: 1,
    auto: false,
    time: 0,
    animTime: 0,
    acc: 0,
    waveElapsed: 0,
    score: 0,
    miss: 0,
    affixes: [],
    curseTimer: 0,
    twinDied: false,
    reels: ['sword', 'rice', 'thunder', 'mirror', 'seal', 'bell', 'brush', 'cat', 'lion'],
    lock: Array(9).fill(0),
    pop: Array(9).fill(0),
    w: Object.fromEntries(KEYS.map((k) => [k, SYM[k].w])),
    mod: {
      all: 1,
      thunder: 1,
      chain: 0,
      swordCd: 1,
      splash: 1,
      slow: 0.6,
      lionR: 1,
      knock: 1,
      mirrorBounce: 0,
      bellR: 1,
      bellStun: 1,
      brushR: 1,
      brushDur: 0,
      brushDmg: 1,
      crit: 0,
      critDmg: 0,
      synergyAtk: 0,
      synergyCd: 0,
      awakeDmg: 1,
      mergeBonus: false,
      reward: 1,
      refund: 5,
      mergeSpin: false,
    },
    units: Array(COLS * ROWS).fill(null),
    enemies: [],
    shots: [],
    beams: [],
    zones: [],
    queue: [],
    qt: 0,
    pending: [],
    parts: [],
    rings: [],
    texts: [],
    bolts: [],
    corpses: [],
    decals: [],
    comets: [],
    spin: null,
    win: null,
    shake: 0,
    hurt: 0,
    sel: -1,
    drag: -1,
    dx: 0,
    dy: 0,
    moved: false,
    cut: 0,
    relics: {},
    choice: null,
    lowSaid: false,
    lastBonds: [],
    dps: {
      waveByType: {},
      totalByType: {},
      waveTotal: 0,
      allTotal: 0,
      buckets: new Float64Array(20),
      bucketIdx: 0,
      bucketT: 0,
    },
    stats: {
      spins: 0,
      merges: 0,
      kills: 0,
      maxDmg: 0,
      lines: 0,
      lionCasts: 0,
      lionHits: 0,
      sealSummons: 0,
      pityPreserved: 0,
    },
  };
}

export function createSim({ mode = 'normal', seed = null, headless = false, onEvent = null } = {}) {
  let state = 'title';
  let S = createFreshState(mode, seed);
  let rand = Math.random;
  const cosRand = Math.random;
  let botFn = null;

  const emit = (type, payload) => {
    if (onEvent && !headless) onEvent(type, payload);
  };

  const syncRng = (m, explicitSeed) => {
    if (explicitSeed !== null && explicitSeed !== undefined) {
      rand = mulberry32(explicitSeed);
    } else if (m === 'weekly') {
      rand = mulberry32(getWeeklyInfo().seed);
    } else {
      rand = Math.random;
    }
  };

  function burst(x, y, col, n = 10, sp = 150, kind = 0) {
    if (headless) return;
    for (let i = 0; i < n; i++) {
      const a = cosRand() * TAU;
      const v = sp * (0.3 + cosRand() * 0.8);
      S.parts.push({
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - (kind ? 40 : 0),
        col,
        size: 2 + cosRand() * 4,
        life: 0,
        max: 0.35 + cosRand() * 0.4,
        kind,
        rot: cosRand() * 6,
      });
    }
    if (S.parts.length > 500) S.parts.splice(0, S.parts.length - 500);
  }

  function ring(x, y, r, col, max = 0.3, w = 4) {
    if (!headless) S.rings.push({ x, y, r, col, life: 0, max, w });
  }

  function text(x, y, t, col, size = 15) {
    if (!headless) {
      S.texts.push({ x, y, t, col, size, life: 0, max: 0.8 });
      if (S.texts.length > 70) S.texts.shift();
    }
  }

  function pick() {
    let tot = 0;
    for (const k of KEYS) tot += S.w[k];
    let r = rand() * tot;
    for (const k of KEYS) {
      r -= S.w[k];
      if (r <= 0) return k;
    }
    return 'sword';
  }

  function checkBondsAnnounce() {
    const active = getActiveBonds(S).map((b) => b.id);
    for (const id of active) {
      if (!S.lastBonds.includes(id)) {
        const b = getActiveBonds(S).find((x) => x.id === id);
        if (b) emit('banner', { text: `羁绊激活【${b.name}】！`, ms: 2000 });
      }
    }
    S.lastBonds = active;
  }

  function rollCrit(u, baseDmg, slotIdx = -1) {
    const cr = critOf(u, S, slotIdx);
    if (rand() < cr.rate) {
      return { dmg: baseDmg * cr.mul, isCrit: true };
    }
    return { dmg: baseDmg, isCrit: false };
  }

  function recordDamage(amount, srcUnit, srcType) {
    if (amount <= 0) return;
    const key = srcType || (srcUnit && srcUnit.type) || 'other';
    S.dps.waveByType[key] = (S.dps.waveByType[key] || 0) + amount;
    S.dps.totalByType[key] = (S.dps.totalByType[key] || 0) + amount;
    S.dps.waveTotal += amount;
    S.dps.allTotal += amount;
    S.dps.buckets[S.dps.bucketIdx] += amount;
    if (srcUnit) {
      srcUnit.dmgWave = (srcUnit.dmgWave || 0) + amount;
      srcUnit.dmgTotal = (srcUnit.dmgTotal || 0) + amount;
    }
  }

  function damage(e, dmg, col = '#fff', srcUnit = null, srcType = null, isCrit = false, fromBlight = false) {
    if (e.hp <= 0) return 0;
    let mul = 1;
    if (e.vulnT > 0) mul *= 1 + e.vuln;
    if (e.twinShield) mul *= 0.8;
    const d = Math.max(1, Math.round(dmg * mul));
    const actual = Math.min(e.hp, d);
    e.hp -= d;
    e.flash = 0.09;
    if (d > S.stats.maxDmg) S.stats.maxDmg = d;
    recordDamage(actual, srcUnit, srcType);

    if (!headless) {
      const label = isCrit ? `暴! ${d}` : '' + d;
      const size = isCrit ? (d > 300 ? 22 : 18) : (d > 400 ? 21 : d > 120 ? 17 : 14);
      text(e.x + (cosRand() - 0.5) * 18, e.y - e.r - 6, label, isCrit ? '#fff3a0' : col, size);
      emit('sfx', isCrit ? 'crit' : 'hit');
    }

    if (e.hp <= 0) kill(e, srcUnit, fromBlight);
    return actual;
  }

  function kill(e, srcUnit = null, fromBlight = false) {
    const i = S.enemies.indexOf(e);
    if (i < 0) return;
    S.enemies.splice(i, 1);
    if (srcUnit) srcUnit.kills = (srcUnit.kills || 0) + 1;

    const affixPay = (S.affixes.includes('curse') ? 1.35 : 1)
      * (S.affixes.includes('haste') ? 1.15 : 1)
      * (S.affixes.includes('armor') ? 1.20 : 1);
    const gain = Math.round(e.def.reward * S.mod.reward * (S.mode === 'normal' ? 0.44 : 0.45) * affixPay);
    S.gold += gain;
    S.score += e.def.reward * 10;
    S.stats.kills++;
    if (e.twin) S.twinDied = true;

    // 觉醒朱砂笔：结界内阵亡触发血符爆燃
    if (!fromBlight && e.brushMark > 0) {
      const src = e.brushAwakeSrc || { type: 'brush', layers: 3, awake: true };
      const boomDmg = atkOf(src, S, e.brushAwakeSlot ?? -1) * 1.35;
      const rad = 84;
      ring(e.x, e.y, rad, '#ff4769', 0.34, 6);
      burst(e.x, e.y, '#ff5277', 14, 160, 1);
      text(e.x, e.y - e.r - 18, '血符爆燃！', '#ff7a92', 15);
      emit('sfx', 'thud');
      for (const o of S.enemies.slice()) {
        if (Math.hypot(o.x - e.x, o.y - e.y) <= rad + o.r * 0.4) {
          damage(o, boomDmg, '#ff7a92', src, 'brush', false, true);
        }
      }
    }

    if (!headless) {
      S.corpses.push({ type: e.type, x: e.x, y: e.y, r: e.r, t: 0 });
      burst(e.x, e.y, '#f5c63a', e.isBoss ? 40 : 9, 170, 1);
      burst(e.x, e.y, '#9aa', 6, 90);
      text(e.x, e.y - e.r - 22, '+' + gain, '#ffd24a', 14);
      if (e.isBoss) {
        S.shake = 16;
        ring(e.x, e.y, 260, '#ffd24a', 0.6, 8);
      }
      emit('sfx', 'coin');
      emit('hud');
    }
  }

  function layerUp(u, idx, n) {
    u.layers = Math.min(MAXL, u.layers + n);
    u.pop = 1.5;
    const p = slotPos(idx);
    burst(p.x, p.y, '#ffd24a', 22);
    ring(p.x, p.y, 70, '#ffd24a');
    emit('sfx', 'merge');
    if (!u.awake && u.layers >= 3) {
      u.awake = true;
      S.shake = 10;
      emit('banner', { text: `【${SYM[u.type].name}】渡劫觉醒！` });
      burst(p.x, p.y, '#7df0ff', 34, 240);
      ring(p.x, p.y, 140, '#7df0ff', 0.5, 6);
      emit('sfx', 'awake');
      emit('say', { text: '渡劫成功', gap: 5000 });
      emit('codex', { type: u.type, awake: true });
    }
  }

  function summon(type, bonus = 0, cell) {
    if (type === 'seal') S.stats.sealSummons++;
    emit('codex', { type, awake: false });

    const free = [];
    S.units.forEach((u, i) => { if (!u) free.push(i); });
    if (free.length) {
      const front = free.filter((i) => i < COLS);
      const mid = free.filter((i) => i >= COLS && i < COLS * 2);
      const back = free.filter((i) => i >= COLS * 2);
      let pool = free;
      if (type === 'lion' || type === 'bell') pool = front.length ? front : free;
      else if (type === 'cat' || type === 'thunder') pool = mid.length ? mid : (back.length ? back : free);
      else pool = back.length ? back : (mid.length ? mid : free);

      const idx = pool[Math.floor(rand() * pool.length)];
      const u = {
        type,
        layers: 0,
        awake: false,
        timer: 0.35,
        goldT: 0,
        goldN: 0,
        pop: 0,
        fire: 0,
        silence: 0,
        dmgWave: 0,
        dmgTotal: 0,
        kills: 0,
      };
      S.units[idx] = u;
      const p = slotPos(idx);
      if (!headless && cell !== undefined) emit('comet', { cell, p, col: SYM[type].col });
      burst(p.x, p.y, SYM[type].col, 18);
      if (bonus) layerUp(u, idx, bonus);
      checkBondsAnnounce();
      return idx;
    }

    let ti = -1;
    S.units.forEach((u, i) => {
      if (u.layers < MAXL && (u.type === type || wild({ type })) && (ti < 0 || u.layers > S.units[ti].layers)) ti = i;
    });
    if (ti >= 0) {
      layerUp(S.units[ti], ti, 1 + bonus);
      const p = slotPos(ti);
      text(p.x, p.y - 44, '阵满，自动炼化', '#ffd24a');
      checkBondsAnnounce();
      return ti;
    }
    S.gold += 8;
    text(FW / 2, GY - 20, `阵地满了，【${SYM[type].name}】化作 8 香火`, '#ffd24a');
    return -1;
  }

  function merge(from, to) {
    const a = S.units[from];
    const b = S.units[to];
    if (!canMerge(a, b)) return false;
    S.units[from] = null;
    S.stats.merges++;
    let add = 1 + a.layers + (a.type === 'zhongkui' ? 1 : 0);
    let bonusTriggered = false;
    if (S.mod.mergeBonus && rand() < 0.35 && b.layers + add < MAXL) {
      add++;
      bonusTriggered = true;
    }
    b.dmgTotal += a.dmgTotal || 0;
    b.dmgWave += a.dmgWave || 0;
    b.kills += a.kills || 0;
    layerUp(b, to, add);
    const p = slotPos(to);
    if (S.mod.mergeSpin) {
      S.gold += 8;
      text(p.x, p.y - 46, bonusTriggered ? '丹炉+1层 · 返利+8香火' : '炼化返利 +8 香火', '#7df0ff');
    } else {
      text(p.x, p.y - 46, bonusTriggered ? `丹炉爆发！升至 ${b.layers} 层` : `炼化成功 ${b.layers} 层`, '#ffd24a');
    }
    if (S.sel === from) S.sel = to;
    checkBondsAnnounce();
    emit('merged');
    emit('hud');
    return true;
  }

  function moveOrSwapUnit(from, to) {
    if (from === to || from < 0 || to < 0 || !S.units[from]) return false;
    const tmp = S.units[to];
    S.units[to] = S.units[from];
    S.units[from] = tmp;
    S.sel = -1;
    emit('hud');
    return true;
  }

  function spin(force = false) {
    if (state !== 'play' || S.spin || S.choice) return false;
    const cost = currentSpinCost(S);
    if (!force) {
      if (S.free > 0) S.free--;
      else if (S.gold >= cost) S.gold -= cost;
      else {
        emit('status', '香火不够！打妖怪或等招财猫生财');
        emit('sfx', 'deny');
        emit('say', { text: '香火不够啦', gap: 9000 });
        return false;
      }
    }
    S.stats.spins++;
    S.win = null;
    const tg = S.reels.map((r, i) => (S.lock[i] > 0 ? r : pick()));

    let pityBlocked = false;
    if (force) {
      tg[3] = tg[4] = tg[5] = 'seal';
    } else if (S.lucky > 0 || S.miss >= 3) {
      // 筛选所有在当前锁定下仍可合法连线的候选线，防止封印吞掉双倍天运/3连空保底
      const candidates = [];
      for (const ln of LINES) {
        const lockedNonSeal = [];
        for (const idx of ln) {
          if (S.lock[idx] > 0 && tg[idx] !== 'seal' && !lockedNonSeal.includes(tg[idx])) {
            lockedNonSeal.push(tg[idx]);
          }
        }
        if (lockedNonSeal.length <= 1) {
          candidates.push({ ln, fixedSym: lockedNonSeal[0] || null });
        }
      }
      if (candidates.length > 0) {
        if (S.lucky > 0) S.lucky--;
        else S.miss = 0;
        const chosen = candidates[Math.floor(rand() * candidates.length)];
        const sym = chosen.fixedSym || pick();
        for (const idx of chosen.ln) {
          if (S.lock[idx] <= 0) tg[idx] = sym;
        }
      } else {
        // 全部 8 条线均被异种符号锁死，保留天运/保底次数至解锁后触发
        pityBlocked = true;
        S.stats.pityPreserved++;
      }
    }

    S.spin = { t: 0, tg, stop: [0.36, 0.56, 0.78], done: [false, false, false] };
    emit('status', pityBlocked ? '转轴被异符锁死，天运/保底次数已为您保留！' : '八卦转轴急转中……');
    emit('sfx', 'pull');
    emit('hud');
    return true;
  }

  function evaluate() {
    const wins = [];
    let sealSummonedThisSpin = false;
    for (const ln of LINES) {
      const sy = ln.map((i) => S.reels[i]);
      const seals = sy.filter((s) => s === 'seal').length;
      const nw = sy.filter((s) => s !== 'seal');
      if (seals === 3) {
        wins.push({ ln, type: 'zhongkui', jp: true });
      } else if (seals === 2) {
        // 盘活天师印：双印成线时召唤真实可作战天师印单位（单次摇奖至多 1 个）
        const t = !sealSummonedThisSpin ? 'seal' : nw[0];
        if (t === 'seal') sealSummonedThisSpin = true;
        wins.push({ ln, type: t });
      } else if (nw.every((s) => s === nw[0])) {
        wins.push({ ln, type: nw[0] });
      }
    }

    if (!wins.length) {
      S.gold += S.mod.refund;
      S.miss++;
      emit('status', `没连上，返还 ${S.mod.refund} 香火${S.miss >= 3 ? '（下次必中！）' : ''}`);
      if (S.miss >= 3) emit('say', { text: '又没中', gap: 12000 });
      return;
    }

    S.miss = 0;
    S.win = { wins, t: 0 };
    S.stats.lines += wins.length;
    const bonus = wins.length >= 2 ? 1 : 0;
    for (const w of wins) summon(w.type, bonus, w.ln[1]);
    if (wins.some((w) => w.jp)) {
      jackpot();
    } else {
      emit('sfx', 'win');
      S.shake = 6;
      emit('status', wins.length > 1 ? `连中 ${wins.length} 条线！法器自带 1 层` : `连上了！请出【${SYM[wins[0].type].name}】`);
      emit('say', { text: '中了中了', gap: 8000 });
    }
  }

  function jackpot() {
    emit('sfx', 'jackpot');
    S.shake = 18;
    S.cut = 1.5;
    emit('banner', { text: '天师降临！钟馗清场！', ms: 2800 });
    emit('status', '三印连珠！钟馗到！');
    emit('say', { text: '天师来啦', gap: 0 });
    for (const e of S.enemies.slice()) {
      const dmg = e.def.boss || e.isBoss ? e.max * 0.12 + 220 : e.max * 0.36 + 220;
      damage(e, dmg, '#ffd24a', null, 'zhongkui', true);
    }
    ring(FW / 2, FH / 2, 700, '#ffd24a', 0.7, 10);
  }

  function offerRelics() {
    let pool = RELICS.filter((r) => (S.relics[r.id] || 0) < r.max);
    if (pool.length < 3) {
      pool = RELICS.filter((r) => r.id === 'heal' || r.id === 'lucky' || (S.relics[r.id] || 0) < r.max);
    }
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    S.choice = pool.slice(0, 3);
    emit('relic', S.choice);
  }

  function chooseRelic(i) {
    const r = S.choice && S.choice[i];
    if (!r) return;
    S.relics[r.id] = (S.relics[r.id] || 0) + 1;
    r.apply(S);
    S.choice = null;
    emit('relicClosed');
    emit('sfx', 'win');
    emit('status', `请到【${r.name}】。香火够就接着摇，准备好了开下一波`);
    emit('hud');
  }

  function spawn(type, x, y, opts = {}) {
    const d = ENEMY[type];
    const armorMul = S.affixes.includes('armor') ? 1.18 : 1;
    const hp = Math.round(d.hp * HPS(S.wave, S.mode) * armorMul);
    const isBoss = !!d.boss || !!opts.twin;
    S.enemies.push({
      type,
      def: d,
      hp,
      max: hp,
      x: x ?? (50 + rand() * (FW - 100)),
      y: y ?? -30,
      r: d.r,
      slow: 0,
      slowMul: 1,
      zoneSlow: 1,
      zoneHitCount: 0,
      stun: 0,
      stunImmune: 0,
      vuln: 0,
      vulnT: 0,
      flash: 0,
      skill: 4.5,
      kb: 0,
      kbN: 0,
      seed: rand() * 10,
      sway: rand() * TAU,
      twin: !!opts.twin,
      isBoss,
      twinShield: false,
      enraged: false,
      brushMark: 0,
      brushAwakeSrc: null,
      brushAwakeSlot: -1,
    });
  }

  function startWave() {
    const maxW = MODES[S.mode].maxWave;
    if (state !== 'play' || S.active || S.choice || S.wave >= maxW) return false;
    S.wave++;
    S.active = true;
    S.waveElapsed = 0;
    S.twinDied = false;
    S.queue = [];
    S.qt = 0;
    S.zones = [];
    S.dps.waveByType = {};
    S.dps.waveTotal = 0;
    S.dps.buckets.fill(0);
    S.dps.bucketIdx = 0;
    S.dps.bucketT = 0;
    for (const u of S.units) {
      if (u) {
        u.goldN = 0;
        u.dmgWave = 0;
      }
    }

    const { groups, affixes } = buildWave(S.wave, S.mode);
    S.affixes = affixes;
    S.curseTimer = affixes.includes('curse') ? 5.5 : 0;

    for (const gp of groups) {
      for (let i = 0; i < gp.n; i++) {
        S.queue.push({ type: gp.t, t: (gp.at || 0) + 0.4 + i * gp.gap, twin: !!gp.twin });
      }
    }
    S.queue.sort((a, b) => a.t - b.t);

    const hasBoss = groups.find((gp) => ENEMY[gp.t].boss || ENEMY[gp.t].elite);
    if (affixes.includes('twins')) {
      emit('banner', { text: `第 ${S.wave} 波天劫 · 黑白双煞降临！`, ms: 2800 });
      emit('sfx', 'tribulation');
      emit('say', { text: '黑白双煞', gap: 0 });
    } else if (affixes.length > 0) {
      const names = affixes.map((id) => AFFIXES[id].name).join(' · ');
      emit('banner', { text: `第 ${S.wave} 波天劫：${names}`, ms: 2600 });
      emit('sfx', 'tribulation');
      emit('say', { text: '天劫降临', gap: 0 });
    } else if (hasBoss) {
      emit('banner', { text: `${ENEMY[hasBoss.t].name}来了！`, ms: 2600 });
      emit('sfx', 'boss');
      if (ENEMY[hasBoss.t].boss) emit('say', { text: '大家伙来啦', gap: 0 });
    } else {
      emit('sfx', { name: 'wood', arg: 1.3 });
    }

    emit('status', `第 ${S.wave} 波来了，边打边摇！`);
    emit('affix');
    emit('hud');
    return true;
  }

  function finish(ok) {
    state = 'over';
    S.won = ok;
    if (ok) S.score += S.hp * 20 + 1000;
    S.score = Math.round(S.score);
    emit('finish', { ok, S });
  }

  function updateTick(dt) {
    S.time += dt;
    S.animTime += dt;

    for (let i = 0; i < 9; i++) {
      if (S.lock[i] > 0) S.lock[i] = Math.max(0, S.lock[i] - dt);
      if (S.pop[i] > 0) S.pop[i] = Math.max(0, S.pop[i] - dt * 4);
    }
    if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * 30);
    if (S.hurt > 0) S.hurt = Math.max(0, S.hurt - dt * 2);
    if (S.cut > 0) S.cut = Math.max(0, S.cut - dt);
    if (S.win) {
      S.win.t += dt;
      if (S.win.t > 2) S.win = null;
    }

    // 转轴固定步长推进：确保 1× 与 3× 完全确定性一致
    if (S.spin) {
      const sp = S.spin;
      sp.t += dt;
      for (let c = 0; c < 3; c++) {
        if (!sp.done[c] && sp.t >= sp.stop[c]) {
          sp.done[c] = true;
          for (let r = 0; r < 3; r++) {
            const i = r * 3 + c;
            S.reels[i] = sp.tg[i];
            S.pop[i] = 1;
          }
          emit('sfx', { name: 'stop', arg: c });
        }
      }
      if (sp.done[2]) {
        S.spin = null;
        evaluate();
        emit('hud');
      }
    }

    // 实时 DPS 5 秒滑动桶轮转 + 出怪 + 转轴诅咒
    if (S.active) {
      S.waveElapsed += dt;
      S.dps.bucketT += dt;
      while (S.dps.bucketT >= 0.25) {
        S.dps.bucketT -= 0.25;
        S.dps.bucketIdx = (S.dps.bucketIdx + 1) % 20;
        S.dps.buckets[S.dps.bucketIdx] = 0;
      }

      S.qt += dt;
      while (S.queue.length && S.queue[0].t <= S.qt) {
        const q = S.queue.shift();
        spawn(q.type, undefined, undefined, { twin: q.twin });
      }
      if (S.affixes.includes('curse')) {
        S.curseTimer -= dt;
        if (S.curseTimer <= 0) {
          S.curseTimer = 9.0;
          const unlocked = [];
          for (let k = 0; k < 9; k++) if (S.lock[k] <= 0.5) unlocked.push(k);
          for (let c = 0; c < 2 && unlocked.length; c++) {
            const idx = Math.floor(rand() * unlocked.length);
            S.lock[unlocked.splice(idx, 1)[0]] = 5.5;
          }
          emit('sfx', 'lock');
          emit('say', { text: '转轴受咒', gap: 3000 });
          emit('banner', { text: '转轴诅咒！两格转轴被封印！', ms: 1600 });
        }
      }
      if (!S.queue.length && !S.enemies.length) {
        S.active = false;
        S.affixes = [];
        S.zones = [];
        S.gold += 30 + Math.min(25, S.wave * 2);
        S.score += 200 + S.wave * 30;
        emit('affix');
        const maxW = MODES[S.mode].maxWave;
        if (S.wave >= maxW) return finish(true);
        offerRelics();
        emit('hud');
      }
    }

    // 黑白双煞阴阳羁绊
    const activeTwins = S.enemies.filter((e) => e.twin);
    const hasWhite = activeTwins.some((e) => e.type === 'wuchang');
    const hasBlack = activeTwins.some((e) => e.type === 'heiwuchang');
    for (const e of activeTwins) {
      e.twinShield = hasWhite && hasBlack;
      if (S.twinDied && !(hasWhite && hasBlack) && !e.enraged) {
        e.enraged = true;
        emit('banner', { text: `阴阳失衡！【${e.def.name}】狂怒加速！`, ms: 1800 });
        ring(e.x, e.y, 120, '#ff3b5c', 0.45, 5);
      }
    }

    // 朱砂结界（限制最多 6 阵 + 同目标多阵叠烧梯度衰减）
    const soulBurnActive = hasBond(S, 'soulBurn');
    for (const e of S.enemies) {
      e.zoneSlow = 1;
      e.zoneHitCount = 0;
    }
    for (let i = S.zones.length - 1; i >= 0; i--) {
      const z = S.zones[i];
      z.life += dt;
      if (z.life >= z.max) {
        S.zones.splice(i, 1);
        continue;
      }
      z.tick -= dt;
      const doTick = z.tick <= 0;
      if (doTick) z.tick += 0.50;

      const slowVal = soulBurnActive ? Math.max(0.45, z.slow - 0.08) : z.slow;
      for (const e of S.enemies.slice()) {
        if (Math.hypot(e.x - z.x, e.y - z.y) <= z.rad + e.r * 0.35) {
          e.zoneSlow = Math.min(e.zoneSlow, slowVal);
          if (z.awake) {
            e.brushMark = 0.6;
            e.brushAwakeSrc = z.src;
            e.brushAwakeSlot = z.slotIdx;
          }
          if (doTick) {
            const stack = e.zoneHitCount || 0;
            e.zoneHitCount = stack + 1;
            const decay = 1 / (1 + stack * 0.85);
            const r = rollCrit(z.src, z.dmg * decay, z.slotIdx);
            damage(e, r.dmg, '#ff6f88', z.src, 'brush', r.isCrit);
          }
        }
      }
    }

    const electroBond = hasBond(S, 'electroMirror');
    const heavenBond = hasBond(S, 'heavenSeal');
    const roarBond = hasBond(S, 'roarBlade');

    // 法器出手
    for (let i = 0; i < S.units.length; i++) {
      const u = S.units[i];
      if (!u) continue;
      const p = slotPos(i);
      const rowIdx = getSlotRow(i);
      const ctrlMul = rowIdx === 0 ? 1.15 : 1;

      if (u.pop < 1) u.pop = Math.min(1, u.pop + dt * 5);
      else if (u.pop > 1) u.pop = Math.max(1, u.pop - dt * 2.5);
      if (u.fire > 0) u.fire = Math.max(0, u.fire - dt * 5);
      if (u.silence > 0) {
        u.silence = Math.max(0, u.silence - dt);
        continue;
      }

      const goldCap = u.awake ? 6 : 5;
      if (u.type === 'cat' && S.active && u.goldN < goldCap) {
        u.goldT += dt;
        if (u.goldT >= 4) {
          u.goldT = 0;
          u.goldN++;
          let n = 3 + u.layers + (u.awake ? 2 : 0) + (rowIdx === 1 ? 1 : 0);
          const doubled = u.awake && rand() < 0.25;
          if (doubled) n *= 2;
          S.gold += n;
          text(p.x, p.y - 40, doubled ? `暴富 +${n} 香火` : `+${n} 香火`, '#ffd24a');
          emit('sfx', 'coin');
          emit('hud');
        }
      }

      u.timer -= dt;
      if (u.timer > 0 || !S.enemies.length) continue;
      const range = rangeOf(u, S, i);
      let tg = null;
      let by = -1e9;
      let tg2 = null;
      for (const e of S.enemies) {
        if (e.y > -10 && Math.hypot(e.x - p.x, e.y - p.y) <= range) {
          if (e.y > by) {
            tg2 = tg;
            by = e.y;
            tg = e;
          } else if (!tg2 || e.y > tg2.y) {
            tg2 = e;
          }
        }
      }
      if (!tg) continue;

      u.timer = cdOf(u, S, i);
      u.fire = 1;
      const atk = atkOf(u, S, i);
      const col = SYM[u.type].col;

      if (u.type === 'thunder') {
        const hits = [tg];
        const n = (u.awake ? 5 : 3) + S.mod.chain + (electroBond ? 1 : 0);
        let cur = tg;
        for (let h = 1; h < n; h++) {
          let nx = null;
          let bd = 215;
          for (const e of S.enemies) {
            if (hits.includes(e)) continue;
            const d = Math.hypot(e.x - cur.x, e.y - cur.y);
            if (d < bd) { bd = d; nx = e; }
          }
          if (!nx) break;
          hits.push(nx);
          cur = nx;
        }
        if (!headless) {
          S.bolts.push({
            pts: [{ x: p.x, y: p.y - 20 }, ...hits.map((e) => ({ x: e.x, y: e.y }))],
            col: u.awake ? '#9ff' : '#ffe14a',
            life: 0,
            max: 0.24,
            seed: cosRand() * 99,
          });
        }
        hits.forEach((e, k) => {
          const r = rollCrit(u, atk * (1 - k * 0.08), i);
          damage(e, r.dmg, '#ffe14a', u, 'thunder', r.isCrit);
          burst(e.x, e.y, '#ffe14a', 4, 120);
        });
        emit('sfx', 'zap');
      } else if (u.type === 'lion') {
        // 铁律：索敌半径恒 <= 实际震波半径，100% 命中
        const rad = lionRadiusOf(u, S);
        ring(p.x, p.y, rad, '#ff3b5c', 0.32, 6);
        ring(p.x, p.y, rad * 0.6, '#ffd24a', 0.26, 3);
        S.stats.lionCasts++;
        let hitCnt = 0;
        for (const e of S.enemies.slice()) {
          if (Math.hypot(e.x - p.x, e.y - p.y) <= rad + e.r * 0.5) {
            hitCnt++;
            if (e.kb <= 0) {
              const kbDist = (e.isBoss ? 12 : e.def.elite ? 24 : SYM.lion.knock) * (u.awake ? 1.35 : 1) * S.mod.knock * ctrlMul / (1 + e.kbN * 0.6);
              e.y = Math.max(-10, e.y - kbDist);
              e.kb = 2.2;
              e.kbN++;
            }
            if (u.awake && e.stunImmune <= 0) {
              const st = (e.isBoss || e.def.elite ? 0.24 : 0.45) * ctrlMul;
              e.stun = Math.max(e.stun, st);
              e.stunImmune = st + 1.2;
            }
            const r = rollCrit(u, atk, i);
            damage(e, r.dmg, '#ff6a7a', u, 'lion', r.isCrit);
          }
        }
        if (hitCnt > 0) S.stats.lionHits++;
        emit('sfx', 'thud');
        S.shake = Math.max(S.shake, 3);
      } else if (u.type === 'mirror') {
        const sx = p.x;
        const sy = p.y - 16;
        const dx = tg.x - sx;
        const dy = tg.y - sy;
        const dist = Math.max(1, Math.hypot(dx, dy));
        const rayLen = Math.min(range, dist + 145);
        const ex = sx + (dx / dist) * rayLen;
        const ey = sy + (dy / dist) * rayLen;

        const hitSet = new Set();
        const segs = [{ x0: sx, y0: sy, x1: ex, y1: ey }];
        for (const e of S.enemies.slice()) {
          if (distPointToSegment(e.x, e.y, sx, sy, ex, ey) <= e.r + 14) {
            hitSet.add(e);
            const r = rollCrit(u, atk, i);
            damage(e, r.dmg, '#6dffea', u, 'mirror', r.isCrit);
            burst(e.x, e.y, '#6dffea', 5, 130);
          }
        }
        const bounces = (u.awake ? 3 : 1) + S.mod.mirrorBounce;
        let anchor = tg;
        for (let b = 0; b < bounces; b++) {
          let nx = null;
          let bd = 270;
          for (const e of S.enemies) {
            if (e.hp <= 0 || hitSet.has(e)) continue;
            const d = Math.hypot(e.x - anchor.x, e.y - anchor.y);
            if (d < bd) { bd = d; nx = e; }
          }
          if (!nx) break;
          segs.push({ x0: anchor.x, y0: anchor.y, x1: nx.x, y1: nx.y });
          for (const e of S.enemies.slice()) {
            if (e.hp <= 0 || hitSet.has(e)) continue;
            if (distPointToSegment(e.x, e.y, anchor.x, anchor.y, nx.x, nx.y) <= e.r + 12) {
              hitSet.add(e);
              const r = rollCrit(u, atk * (0.75 ** (b + 1)), i);
              damage(e, r.dmg, '#6dffea', u, 'mirror', r.isCrit);
              burst(e.x, e.y, '#a8fff2', 4, 120);
            }
          }
          anchor = nx;
        }
        if (!headless) S.beams.push({ segs, col: u.awake ? '#b5fff4' : col, life: 0, max: 0.22 });
        emit('sfx', 'mirror');
      } else if (u.type === 'bell') {
        const rad = SYM.bell.rad * S.mod.bellR * (u.awake ? 1.32 : 1);
        const vuln = u.awake ? 0.30 : SYM.bell.vuln;
        const vulnDur = (u.awake ? 4.0 : 3.0) * ctrlMul;
        const stunBase = (u.awake ? 1.25 : SYM.bell.stun) * S.mod.bellStun * ctrlMul;
        ring(tg.x, tg.y, rad, '#ffae42', 0.42, 7);
        ring(tg.x, tg.y, rad * 0.58, '#fff0b0', 0.3, 4);
        if (!headless) S.decals.push({ kind: 'bell', x: tg.x, y: tg.y, t: 0, max: 0.55, r: rad });
        for (const e of S.enemies.slice()) {
          if (Math.hypot(e.x - tg.x, e.y - tg.y) <= rad + e.r * 0.5) {
            e.vuln = Math.max(e.vuln, vuln);
            e.vulnT = Math.max(e.vulnT, vulnDur);
            if (e.stunImmune <= 0) {
              const st = e.isBoss || e.def.elite ? stunBase * 0.42 : stunBase;
              e.stun = Math.max(e.stun, st);
              e.stunImmune = e.isBoss || e.def.elite ? 2.8 : st + 0.4;
            }
            let bellDmg = atk;
            if (soulBurnActive && e.zoneSlow < 1) {
              bellDmg *= 1.35;
              text(e.x, e.y - e.r - 18, '灼魂爆裂！', '#ff9f2e', 14);
            }
            const r = rollCrit(u, bellDmg, i);
            damage(e, r.dmg, '#ffbe55', u, 'bell', r.isCrit);
          }
        }
        emit('sfx', 'bellWave');
      } else if (u.type === 'brush') {
        const rad = SYM.brush.zoneRad * S.mod.brushR * (u.awake ? 1.35 : 1);
        const dur = SYM.brush.zoneDur + S.mod.brushDur + (u.awake ? 1.0 : 0);
        const slow = u.awake ? 0.62 : SYM.brush.zoneSlow;
        if (S.zones.length >= 6) S.zones.shift();
        S.zones.push({
          x: tg.x,
          y: clamp(tg.y, 120, BAR - 20),
          rad,
          life: 0,
          max: dur,
          tick: 0.02,
          dmg: atk,
          slow,
          awake: u.awake,
          src: u,
          slotIdx: i,
        });
        ring(tg.x, tg.y, rad, '#ff4769', 0.3, 4);
        emit('sfx', 'brushSeal');
      } else if (u.type === 'seal') {
        const sealRad = (u.awake ? 123 : 88) * (heavenBond ? 1.18 : 1);
        S.pending.push({
          x: tg.x,
          y: tg.y,
          t: 0.2,
          rad: sealRad,
          dmg: atk,
          col: '#ff5a5a',
          awake: u.awake,
          heaven: heavenBond,
          ctrlMul,
          src: u,
          slotIdx: i,
        });
      } else if (u.type === 'zhongkui') {
        const rad = u.awake ? 165 : 125;
        if (!headless) S.decals.push({ kind: 'slash', x: tg.x, y: tg.y, t: 0, max: 0.3, rot: cosRand() * TAU });
        ring(tg.x, tg.y, rad, '#ffd24a', 0.3, 6);
        for (const e of S.enemies.slice()) {
          if (Math.hypot(e.x - tg.x, e.y - tg.y) <= rad) {
            const r = rollCrit(u, atk, i);
            damage(e, r.dmg, '#ffd24a', u, 'zhongkui', r.isCrit);
            if (u.awake && e.hp > 0 && !e.isBoss && e.hp <= e.max * 0.15) {
              damage(e, e.hp + 10, '#fff3b0', u, 'zhongkui', true);
            }
          }
        }
        emit('sfx', 'thud');
      } else {
        const shoot = (t) => S.shots.push({
          x: p.x,
          y: p.y - 14,
          tx: t.x,
          ty: t.y,
          tg: t,
          sp: u.type === 'sword' ? 980 : u.type === 'rice' ? 560 : 660,
          dmg: atk,
          type: u.type,
          awake: u.awake,
          col,
          rot: 0,
          src: u,
          slotIdx: i,
          ctrlMul,
          roarBond,
        });
        shoot(tg);
        if (u.type === 'sword' && u.awake && tg2) shoot(tg2);
        if (u.type === 'rice') emit('sfx', 'thud');
        else emit('sfx', { name: 'shoot', type: u.type });
      }
    }

    // 天师印延迟落印
    for (let i = S.pending.length - 1; i >= 0; i--) {
      const q = S.pending[i];
      q.t -= dt;
      if (q.t > 0) continue;
      S.pending.splice(i, 1);
      if (!headless) S.decals.push({ kind: 'stamp', x: q.x, y: q.y, t: 0, max: 0.9, r: q.rad });
      ring(q.x, q.y, q.rad, q.col, 0.28, 5);
      burst(q.x, q.y, '#ffd24a', 10, 160);
      S.shake = Math.max(S.shake, 4);
      emit('sfx', 'thud');
      for (const e of S.enemies.slice()) {
        if (Math.hypot(e.x - q.x, e.y - q.y) <= q.rad + e.r * 0.4) {
          if (q.awake || q.heaven) {
            const v = (q.awake ? 0.20 : 0) + (q.heaven ? 0.10 : 0);
            e.vuln = Math.max(e.vuln, v);
            e.vulnT = Math.max(e.vulnT, 3.0 * (q.ctrlMul || 1));
          }
          const r = q.src ? rollCrit(q.src, q.dmg, q.slotIdx) : { dmg: q.dmg, isCrit: false };
          damage(e, r.dmg, q.col, q.src, 'seal', r.isCrit);
        }
      }
    }

    // 飞行物连续线段判定
    for (let i = S.shots.length - 1; i >= 0; i--) {
      const s = S.shots[i];
      if (s.tg && s.tg.hp > 0) {
        s.tx = s.tg.x;
        s.ty = s.tg.y;
      } else {
        s.tg = null;
      }
      const prevX = s.x;
      const prevY = s.y;
      const dx = s.tx - prevX;
      const dy = s.ty - prevY;
      const d = Math.hypot(dx, dy);
      const mv = s.sp * dt;
      s.rot += dt * 14;

      let hit = false;
      if (d <= mv + 14) {
        hit = true;
      } else {
        const nx = prevX + (dx / d) * mv;
        const ny = prevY + (dy / d) * mv;
        const hitRad = 14 + (s.tg ? s.tg.r * 0.35 : 0);
        if (distPointToSegment(s.tx, s.ty, prevX, prevY, nx, ny) <= hitRad) hit = true;
        else { s.x = nx; s.y = ny; }
      }
      if (!hit) continue;

      S.shots.splice(i, 1);
      if (s.type === 'rice') {
        const rad = SYM.rice.splash * S.mod.splash * (s.awake ? 1.35 : 1);
        const slowDur = (s.awake ? 3.0 : 2.4) * (s.ctrlMul || 1);
        const slowVal = s.awake ? Math.max(0.30, S.mod.slow - 0.12) : S.mod.slow;
        ring(s.tx, s.ty, rad, s.col, 0.28, 4);
        burst(s.tx, s.ty, '#efffd8', 12, 140);
        for (const e of S.enemies.slice()) {
          if (Math.hypot(e.x - s.tx, e.y - s.ty) <= rad + e.r * 0.4) {
            e.slow = Math.max(e.slow, slowDur);
            e.slowMul = Math.min(e.slowMul || 1, slowVal);
            const r = s.src ? rollCrit(s.src, s.dmg, s.slotIdx) : { dmg: s.dmg, isCrit: false };
            damage(e, r.dmg, '#c8ff9a', s.src, 'rice', r.isCrit);
          }
        }
      } else if (s.tg && s.tg.hp > 0) {
        burst(s.tx, s.ty, s.col, 5, 110);
        let dmg = s.dmg;
        if (s.type === 'sword' && s.roarBond && (s.tg.slow > 0 || s.tg.zoneSlow < 1 || s.tg.stun > 0 || s.tg.kb > 0)) {
          dmg *= 1.15;
        }
        const r = s.src ? rollCrit(s.src, dmg, s.slotIdx) : { dmg, isCrit: false };
        damage(s.tg, r.dmg, s.col, s.src, s.type, r.isCrit);
      }
    }

    // 妖怪行进与首领技能
    const hasteMul = S.affixes.includes('haste') ? 1.15 : 1;
    for (let i = S.enemies.length - 1; i >= 0; i--) {
      const e = S.enemies[i];
      const d = e.def;
      if (e.flash > 0) e.flash -= dt;
      if (e.slow > 0) e.slow -= dt;
      else e.slowMul = 1;
      if (e.stun > 0) e.stun -= dt;
      if (e.stunImmune > 0) e.stunImmune -= dt;
      if (e.vulnT > 0) e.vulnT -= dt;
      else e.vuln = 0;
      if (e.kb > 0) e.kb -= dt;
      if (e.brushMark > 0) e.brushMark -= dt;

      if (e.stun <= 0) {
        let v = d.sp * hasteMul * (e.enraged ? 1.25 : 1);
        const sm = e.slow > 0 ? Math.min(e.slowMul || S.mod.slow, e.zoneSlow) : e.zoneSlow;
        v *= sm;
        if (d.hop) v *= 1.57 * Math.abs(Math.sin((S.time * d.hop + e.seed) * Math.PI));
        e.y += v * dt;
        if (e.type === 'flyer' || e.type === 'ghost') {
          e.x = clamp(e.x + Math.cos(S.time * (e.type === 'flyer' ? 2.6 : 1.3) + e.sway) * (e.type === 'flyer' ? 46 : 16) * dt, 30, FW - 30);
        }

        if (d.skill && e.y > 40) {
          e.skill -= dt;
          if (e.skill <= 0) {
            if (d.skill === 'silence') {
              e.skill = 6.5;
              const cands = [];
              S.units.forEach((u, idx) => { if (u && u.silence <= 0) cands.push(idx); });
              if (cands.length) {
                const ti = cands[Math.floor(rand() * cands.length)];
                S.units[ti].silence = 3.5;
                const pp = slotPos(ti);
                if (!headless) {
                  S.bolts.push({ pts: [{ x: e.x, y: e.y }, { x: pp.x, y: pp.y }], col: '#b388ff', life: 0, max: 0.36, seed: cosRand() * 99 });
                }
                text(pp.x, pp.y - 38, '勾魂沉默 3.5s', '#d8b4ff', 14);
                emit('sfx', 'silence');
                emit('banner', { text: '黑无常锁魂沉默了一座法器！', ms: 1600 });
              }
            } else {
              if (d.skill !== 'lock') {
                e.skill = d.final ? 7 : 5.5;
                const t = d.final ? 'jiangshi' : 'ghost';
                for (const sd of [-1, 1]) spawn(t, clamp(e.x + sd * 70, 30, FW - 30), e.y + 10);
                text(e.x, e.y - e.r - 30, d.final ? '尸变！' : '招魂！', '#ff6a7a', 18);
                ring(e.x, e.y, 110, '#ff2a55', 0.4, 5);
              }
              if (d.skill !== 'summon') {
                if (d.skill === 'lock') e.skill = 6.5;
                const n = d.final ? 2 : 1;
                for (let k = 0; k < n; k++) S.lock[Math.floor(rand() * 9)] = 5;
                emit('sfx', 'lock');
                emit('banner', { text: d.final ? '旱魃封印了转轴！' : '白无常勾住了一格转轴！', ms: 1700 });
              }
            }
          }
        }
      }

      if (e.y >= BAR - e.r * 0.5) {
        S.enemies.splice(i, 1);
        S.hp = Math.max(0, S.hp - d.dmg);
        S.shake = 12;
        S.hurt = 1;
        burst(e.x, BAR, '#ff2a55', 18, 200);
        ring(e.x, BAR, 90, '#ff2a55');
        emit('sfx', 'hurt');
        emit('hud');
        if (S.hp <= 0) return finish(false);
        if (S.hp < S.maxHp * 0.35 && !S.lowSaid) {
          S.lowSaid = true;
          emit('say', { text: '顶住顶住', gap: 0 });
        }
      }
    }

    if (headless) return;
    const age = (a, k = 'life') => {
      for (let i = a.length - 1; i >= 0; i--) {
        a[i][k] += dt;
        if (a[i][k] >= (a[i].max || 0.45)) a.splice(i, 1);
      }
    };
    age(S.bolts);
    age(S.beams);
    age(S.rings);
    age(S.decals, 't');
    age(S.corpses, 't');

    const damp = Math.pow(0.96, dt * 60);
    for (let i = S.parts.length - 1; i >= 0; i--) {
      const p = S.parts[i];
      p.life += dt;
      if (p.life >= p.max) { S.parts.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind) {
        p.vy += 260 * dt;
        p.rot += dt * 8;
      } else {
        p.vx *= damp;
        p.vy *= damp;
      }
    }
    for (let i = S.texts.length - 1; i >= 0; i--) {
      const f = S.texts[i];
      f.life += dt;
      f.y -= 34 * dt;
      if (f.life >= f.max) S.texts.splice(i, 1);
    }
    for (let i = S.comets.length - 1; i >= 0; i--) {
      S.comets[i].t += dt * 3.2;
      if (S.comets[i].t >= 1) S.comets.splice(i, 1);
    }
  }

  function step(totalDt) {
    if (state !== 'play') return;
    S.acc += totalDt;
    let steps = 0;
    while (S.acc >= FIXED_DT - 1e-9 && steps < 64) {
      if (state !== 'play') break;
      S.acc -= FIXED_DT;
      steps++;
      if (S.auto && botFn) botFn(FIXED_DT, simApi);
      if (state === 'play') updateTick(FIXED_DT);
    }
  }

  function newGame(auto = false, nextMode = S.mode, explicitSeed = null) {
    S = createFreshState(MODES[nextMode] ? nextMode : 'normal', explicitSeed);
    S.auto = !!auto;
    syncRng(S.mode, explicitSeed);
    state = 'play';
    emit('newGame', S);
  }

  function continueEndless() {
    S.mode = 'endless';
    state = 'play';
    S.won = false;
    offerRelics();
    emit('status', '已踏入无尽镇妖！先择一法宝，迎战第 11 波');
    emit('hud');
  }

  function setTitleState(nextMode = S.mode) {
    state = 'title';
    S = createFreshState(MODES[nextMode] ? nextMode : 'normal', null);
    ['sword', 'cat', 'thunder', 'rice', 'lion', 'mirror', 'bell', 'brush', 'seal', 'zhongkui'].forEach((t, i) => {
      const slot = [0, 5, 6, 9, 2, 1, 4, 8, 11, 7][i];
      if (slot < COLS * ROWS) {
        S.units[slot] = { type: t, layers: i % 3, awake: t === 'zhongkui', timer: 9, goldT: 0, goldN: 0, pop: 1, fire: 0, silence: 0 };
      }
    });
  }

  const simApi = {
    get state() { return state; },
    set state(v) { state = v; },
    get S() { return S; },
    setBotFn: (fn) => { botFn = fn; },
    newGame,
    continueEndless,
    setTitleState,
    spin,
    evaluate,
    startWave,
    summon,
    merge,
    moveOrSwapUnit,
    chooseRelic,
    spawn,
    step,
    jackpot: () => spin(true),
  };

  return simApi;
}
