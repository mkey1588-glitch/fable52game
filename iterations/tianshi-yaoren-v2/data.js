// 天师摇人 V3 · 数值、法器、妖怪、法宝、八卦阵位、羁绊与四模式配置
export const FW = 600;
export const FH = 840;
export const COLS = 4;
export const ROWS = 3;
export const CW = 130;
export const CH = 92;
export const GX = (FW - COLS * CW) / 2;
export const BAR = 806;
export const GY = BAR - 16 - ROWS * CH;
export const SPIN_COST = 20;
export const MAXL = 9;
export const FIXED_DT = 1 / 60;
export const MAX_STEP = FIXED_DT;

export const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export const KEYS = ['sword', 'rice', 'thunder', 'lion', 'cat', 'mirror', 'bell', 'brush', 'seal'];

export const SYM = {
  sword: {
    name: '桃木剑', col: '#00e5ff', w: 17, atk: 20, cd: 0.50, range: 520, crit: 0.12, critDmg: 1.75,
    tip: '高频单体+暴击，觉醒双剑齐发',
    awakeTip: '冷却-38%（攻速+61%）· 双剑齐发 · 暴击率12%→28% · 暴伤1.75×→2.05×',
  },
  rice: {
    name: '糯米炮', col: '#7dff3a', w: 16, atk: 20, cd: 1.15, range: 560, splash: 85, slow: 0.60,
    tip: '溅射群伤并减速妖怪',
    awakeTip: '冷却-38%（攻速+61%）· 溅射半径+35% · 减速40%→52%（3.0秒）',
  },
  thunder: {
    name: '雷公符', col: '#ffd400', w: 15, atk: 22, cd: 1.15, range: 600, chain: 3, crit: 0.08, critDmg: 1.65,
    tip: '高压闪电在妖群中弹跳连锁',
    awakeTip: '冷却-38%（攻速+61%）· 雷链数3→5 · 暴击率8%→18%',
  },
  lion: {
    name: '镇宅狮', col: '#ff3b5c', w: 15, atk: 36, cd: 1.22, range: 275, rad: 275, knock: 50,
    tip: '近身怒吼震退身边群妖（索敌=震波半径，绝不空吼）',
    awakeTip: '冷却-38%（攻速+61%）· 怒吼半径275→358 · 击退+35%并眩晕0.45秒',
  },
  cat: {
    name: '招财猫', col: '#ff8ad0', w: 13, atk: 12, cd: 0.90, range: 520, goldCap: 5, crit: 0.05, critDmg: 1.60,
    tip: '每波生财5次香火并掷铜钱',
    awakeTip: '冷却-38%（攻速+61%）· 每波生财6次 · 每次额外+2香火且25%双倍暴击',
  },
  mirror: {
    name: '八卦镜', col: '#4fffe0', w: 15, atk: 19, cd: 1.25, range: 620, bounces: 1, crit: 0.12, critDmg: 1.75,
    tip: '穿透激光并在妖身折射弹射',
    awakeTip: '冷却-38%（攻速+61%）· 折射次数1→3 · 暴击率12%→32% · 暴伤1.75×→2.05×',
  },
  bell: {
    name: '镇魂铃', col: '#ff9f2e', w: 14, atk: 18, cd: 1.60, range: 480, rad: 160, stun: 0.75, vuln: 0.15,
    tip: '梵音声波群体眩晕并挂易伤',
    awakeTip: '冷却-38%（攻速+61%）· 范围160→211 · 眩晕0.75s→1.25s · 易伤15%→30%',
  },
  brush: {
    name: '朱砂笔', col: '#ff4769', w: 14, atk: 10, cd: 2.55, range: 580, zoneRad: 92, zoneDur: 2.8, zoneSlow: 0.78,
    tip: '落笔绘朱砂结界持续灼烧+减速（叠阵按梯度衰减）',
    awakeTip: '冷却-38%（攻速+61%）· 半径92→124 · 持续+1.0s · 减速22%→38% · 阵亡血符爆燃',
  },
  seal: {
    name: '天师印', col: '#c05cff', w: 10, atk: 56, cd: 1.10, range: 680, rad: 88, crit: 0.10, critDmg: 1.80,
    tip: '双印连线请出天师印，三印召钟馗；炼化可百搭',
    awakeTip: '冷却-38%（攻速+61%）· 印范围88→123 · 附加3秒+20%破甲易伤',
  },
  zhongkui: {
    name: '钟馗', col: '#ffd24a', w: 0, atk: 102, cd: 0.90, range: 760, rad: 125, crit: 0.18, critDmg: 1.90,
    tip: '三印连珠请出天师，大刀斩妖',
    awakeTip: '冷却-38%（攻速+61%）· 斩击半径125→165 · 暴击率33% · 斩杀15%残血小妖',
  },
};

export const ENEMY = {
  ghost: { name: '游魂', hp: 70, sp: 62, reward: 6, dmg: 6, r: 24 },
  paper: { name: '纸人', hp: 42, sp: 98, reward: 4, dmg: 4, r: 23 },
  jiangshi: { name: '跳僵', hp: 170, sp: 46, reward: 10, dmg: 10, r: 28, hop: 2.6 },
  maojiang: { name: '毛僵', hp: 330, sp: 52, reward: 14, dmg: 12, r: 29, hop: 2.9 },
  flyer: { name: '飞头蛮', hp: 105, sp: 108, reward: 9, dmg: 8, r: 24 },
  coffin: { name: '铁棺尸', hp: 640, sp: 34, reward: 20, dmg: 18, r: 32, hop: 1.7 },
  wuchang: { name: '白无常', hp: 900, sp: 44, reward: 40, dmg: 20, r: 34, elite: true, skill: 'lock' },
  heiwuchang: { name: '黑无常', hp: 1080, sp: 40, reward: 45, dmg: 22, r: 35, elite: true, skill: 'silence' },
  bride: { name: '鬼新娘', hp: 1300, sp: 30, reward: 60, dmg: 25, r: 38, boss: true, skill: 'summon' },
  hanba: { name: '千年旱魃', hp: 6200, sp: 21, reward: 200, dmg: 55, r: 54, boss: true, final: true, skill: 'both', hop: 1.3 },
};

export const WAVES = [
  [{ t: 'ghost', n: 8, gap: 1.2 }],
  [{ t: 'ghost', n: 7, gap: 1.1 }, { t: 'paper', n: 8, gap: 0.8, at: 3 }],
  [{ t: 'jiangshi', n: 6, gap: 1.5 }, { t: 'ghost', n: 8, gap: 1, at: 2 }],
  [{ t: 'paper', n: 14, gap: 0.55 }, { t: 'jiangshi', n: 7, gap: 1.4, at: 2 }, { t: 'flyer', n: 5, gap: 1.3, at: 7 }],
  [{ t: 'bride', n: 1, gap: 1, at: 3 }, { t: 'jiangshi', n: 7, gap: 1.5 }, { t: 'ghost', n: 9, gap: 1, at: 5 }],
  [{ t: 'coffin', n: 4, gap: 3 }, { t: 'flyer', n: 11, gap: 0.9, at: 2 }, { t: 'paper', n: 10, gap: 0.6, at: 8 }],
  [{ t: 'maojiang', n: 8, gap: 1.5 }, { t: 'paper', n: 16, gap: 0.5, at: 3 }, { t: 'wuchang', n: 1, gap: 1, at: 6 }],
  [{ t: 'coffin', n: 6, gap: 2.4 }, { t: 'flyer', n: 12, gap: 0.8, at: 2 }, { t: 'wuchang', n: 1, gap: 6, at: 5 }, { t: 'heiwuchang', n: 1, gap: 6, at: 10 }, { t: 'maojiang', n: 6, gap: 1.6, at: 8 }],
  [{ t: 'bride', n: 2, gap: 9, at: 2 }, { t: 'maojiang', n: 10, gap: 1.3 }, { t: 'coffin', n: 5, gap: 2.6, at: 4 }, { t: 'paper', n: 16, gap: 0.5, at: 6 }],
  [{ t: 'hanba', n: 1, gap: 1, at: 4 }, { t: 'maojiang', n: 10, gap: 1.6 }, { t: 'wuchang', n: 1, gap: 9, at: 8 }, { t: 'heiwuchang', n: 1, gap: 9, at: 12 }, { t: 'flyer', n: 14, gap: 0.9, at: 5 }, { t: 'coffin', n: 4, gap: 3.5, at: 10 }],
];

// 八卦阵位加成（按 4×3 格子行号：0 前排、1 中排、2 后排）
export const ROW_ROLES = [
  { id: 'front', row: 0, name: '前阵·镇煞位', short: '镇煞', col: '#ff7088', desc: '近身/范围（狮/铃/米/印）伤害 +10%，控制时长 +15%' },
  { id: 'mid', row: 1, name: '中阵·聚灵位', short: '聚灵', col: '#7df0ff', desc: '出手冷却 -8%，招财猫每次生财 +1 香火' },
  { id: 'back', row: 2, name: '后阵·增幅位', short: '增幅', col: '#ffd24a', desc: '有效射程 +10%，暴击率 +6%' },
];

// 4 组流派双羁绊
export const BONDS = [
  { id: 'electroMirror', name: '感电折射', pair: ['thunder', 'mirror'], col: '#4fffe0', desc: '雷公符连锁 +1，八卦镜暴伤 +25%' },
  { id: 'soulBurn', name: '灼魂定身', pair: ['brush', 'bell'], col: '#ff9f2e', desc: '朱砂结界减速额外 +8%，结界内受铃波震荡额外触发 35% 灼烧爆裂' },
  { id: 'heavenSeal', name: '天威破甲', pair: ['seal', 'zhongkui'], col: '#ffd24a', desc: '天师印范围 +18% 且破甲额外 +10%，钟馗暴击率 +12%' },
  { id: 'roarBlade', name: '震慑斩妖', pair: ['sword', 'lion'], col: '#ff5c7a', desc: '镇宅狮怒吼半径 +15%，桃木剑对减速/眩晕/击退妖怪伤害 +15% 且暴击率 +20%' },
];

export const K = { hp: 1.72, grow: 0.58, exp: 1.415, pay: 0.44, layer: 1.34 };

export function HPS(w, mode = 'normal') {
  const base10 = K.hp * (1 + 9 * K.grow) * (K.exp ** 9);
  let mult;
  if (w <= 10) {
    mult = K.hp * (1 + (w - 1) * K.grow) * (K.exp ** (w - 1));
  } else {
    const d = w - 10;
    mult = base10 * (1.19 ** d) * (1 + d * 0.04);
  }
  if (mode === 'tianjie') {
    // 天劫 10 波平滑递增倍率：W1 1.06× -> W10 1.42×
    const scale = 1.06 + (Math.min(10, Math.max(1, w)) - 1) * (0.36 / 9);
    mult *= scale;
  } else if (mode === 'weekly') {
    const scale = 1.05 + (Math.min(10, Math.max(1, w)) - 1) * (0.30 / 9);
    mult *= scale;
  }
  return mult;
}

export function getWeeklyInfo(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  const key = `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return { key, seed: (h >>> 0) || 1337 };
}

export const MODES = {
  normal: { id: 'normal', name: '标准镇妖', tag: '10 波正统', sub: '10 波原汁原味镇妖 · 通关可续打无尽', maxWave: 10 },
  tianjie: { id: 'tianjie', name: '天劫词缀', tag: '高难递增', sub: '平滑递增天劫 · 妖雾/诅咒 + W5/W10 黑白双煞', maxWave: 10 },
  endless: { id: 'endless', name: '无尽镇妖', tag: '无限爬塔', sub: 'W5/15/25 黑白双煞 · W10/20/30 千年旱魃', maxWave: Infinity },
  weekly: { id: 'weekly', name: '每周天机', tag: '固定种子', sub: '每周同源随机盘面与法宝池 · 公平冲榜', maxWave: 10 },
};

export const AFFIXES = {
  fog: { id: 'fog', name: '妖雾蔽目', desc: '战场紫雾弥漫，法器有效射程 -18%', col: '#c09bff' },
  curse: { id: 'curse', name: '转轴诅咒', desc: '每 9 秒封印 2 格转轴 5.5 秒，摇人 +5 香火；击杀香火 +35%', col: '#ff5277' },
  twins: { id: 'twins', name: '黑白双煞', desc: '黑白无常双 Boss 联袂降临，同场互相减伤 20%，先倒其一则另一方狂怒加速 +25%', col: '#ffd24a' },
  haste: { id: 'haste', name: '阴风疾行', desc: '妖怪移动速度 +15%，击杀香火 +15%', col: '#5cf2c8' },
  armor: { id: 'armor', name: '煞气护体', desc: '妖怪生命上限 +18%，击杀香火 +20%', col: '#ff9a3c' },
};

export function getWaveAffixes(w, mode) {
  if (mode === 'normal' && w <= 10) return [];
  if (mode === 'tianjie' || mode === 'weekly') {
    if (w === 3) return ['haste'];
    if (w === 5) return ['fog', 'twins'];
    if (w === 7) return ['armor'];
    if (w === 8) return ['curse'];
    if (w === 9) return ['haste', 'armor'];
    if (w === 10) return ['curse', 'twins'];
    return [];
  }
  // 无尽模式（或标准通关后转入无尽）：单5波双煞，整10波单旱魃（拆开防止断崖）
  if (w % 10 === 5) {
    return w >= 15 ? ['fog', 'curse', 'twins'] : ['fog', 'twins'];
  }
  if (w % 10 === 0) {
    return w >= 20 ? ['fog', 'curse'] : ['curse'];
  }
  if (w > 10) {
    if (w % 3 === 1 && w >= 13) return ['haste'];
    if (w % 3 === 2 && w >= 14) return ['armor'];
  }
  return [];
}

export function buildWave(w, mode) {
  const affixes = getWaveAffixes(w, mode);
  if (w <= WAVES.length) {
    const groups = WAVES[w - 1].map((g) => ({ ...g }));
    if (affixes.includes('twins')) {
      const hasWhite = groups.some((g) => g.t === 'wuchang');
      const hasBlack = groups.some((g) => g.t === 'heiwuchang');
      if (w === 5) {
        const filtered = groups.filter((g) => g.t !== 'bride');
        filtered.unshift(
          { t: 'wuchang', n: 1, gap: 1, at: 3.0, twin: true },
          { t: 'heiwuchang', n: 1, gap: 1, at: 3.6, twin: true }
        );
        return { groups: filtered, affixes };
      }
      if (!hasWhite) groups.push({ t: 'wuchang', n: 1, gap: 1, at: 7.5, twin: true });
      if (!hasBlack) groups.push({ t: 'heiwuchang', n: 1, gap: 1, at: 8.5, twin: true });
      groups.forEach((g) => {
        if (g.t === 'wuchang' || g.t === 'heiwuchang') { g.n = 1; g.twin = true; }
      });
    }
    return { groups, affixes };
  }

  // 无尽第 11 波起：拆开 W15/W25 双煞与 W20/W30 旱魃，控制每波总血量增长平滑（<= +45%）
  const d = w - 10;
  if (w % 10 === 0) {
    // 整十波（W20, W30...）：单旱魃 + 适度护卫，绝不叠加双煞
    const groups = [
      { t: 'hanba', n: 1, gap: 1, at: 4.5 },
      { t: 'paper', n: Math.min(18, 10 + Math.floor(d * 0.4)), gap: 0.55, at: 0.4 },
      { t: 'maojiang', n: Math.min(10, 5 + Math.floor(d * 0.25)), gap: 1.25, at: 2.2 },
      { t: 'flyer', n: Math.min(12, 6 + Math.floor(d * 0.3)), gap: 0.8, at: 4.0 },
      { t: 'coffin', n: Math.min(6, 2 + Math.floor(d * 0.15)), gap: 2.5, at: 6.5 },
    ];
    return { groups, affixes };
  }

  const groups = [
    { t: d % 2 ? 'ghost' : 'paper', n: Math.min(24, 12 + Math.floor(d * 0.9)), gap: Math.max(0.34, 0.72 - d * 0.018), at: 0.4 },
    { t: 'maojiang', n: Math.min(16, 7 + Math.floor(d * 0.6)), gap: Math.max(0.8, 1.35 - d * 0.02), at: 1.8 },
    { t: 'flyer', n: Math.min(18, 8 + Math.floor(d * 0.7)), gap: Math.max(0.5, 0.9 - d * 0.018), at: 3.5 },
    { t: 'coffin', n: Math.min(10, 4 + Math.floor(d * 0.4)), gap: Math.max(1.4, 2.4 - d * 0.035), at: 4.5 },
  ];
  if (affixes.includes('twins')) {
    groups.push(
      { t: 'wuchang', n: 1, gap: 1, at: 3.2, twin: true },
      { t: 'heiwuchang', n: 1, gap: 1, at: 3.9, twin: true }
    );
  } else if (w % 5 === 3) {
    groups.push({ t: 'bride', n: Math.min(2, 1 + Math.floor(d / 12)), gap: 7, at: 4 });
  } else if (w >= 14 && w % 2 === 0) {
    groups.push({ t: w % 4 === 0 ? 'heiwuchang' : 'wuchang', n: 1, gap: 1, at: 6 });
  }
  return { groups, affixes };
}

export const RELICS = [
  { id: 'thunder', name: '天雷灌顶', tag: '改盘面', max: 2, desc: '转轴上的雷公符变多，雷公符伤害 +30%，多连锁 1 个敌人。', apply: (s) => { s.w.thunder += 12; s.mod.thunder *= 1.3; s.mod.chain++; } },
  { id: 'sword', name: '七星剑阵', tag: '改盘面', max: 2, desc: '转轴上的桃木剑变多，桃木剑出手快 20%。', apply: (s) => { s.w.sword += 12; s.mod.swordCd *= 0.8; } },
  { id: 'rice', name: '糯米加量', tag: '改盘面', max: 2, desc: '转轴上的糯米炮变多，溅射范围 +30%，粘得更牢。', apply: (s) => { s.w.rice += 12; s.mod.splash *= 1.3; s.mod.slow = Math.max(0.32, s.mod.slow - 0.12); } },
  { id: 'lion', name: '石狮开光', tag: '改盘面', max: 2, desc: '转轴上的镇宅狮变多，怒吼范围 +22%，震得更远。', apply: (s) => { s.w.lion += 12; s.mod.lionR *= 1.22; s.mod.knock *= 1.28; } },
  { id: 'cat', name: '财源广进', tag: '经济', max: 2, desc: '转轴上的招财猫变多，立刻到手 60 香火。', apply: (s) => { s.w.cat += 10; s.gold += 60; } },
  { id: 'seal', name: '金印加持', tag: '欧皇', max: 1, desc: '转轴上的天师印权重 +8，立刻送 2 次免费摇人。', apply: (s) => { s.w.seal += 8; s.free += 2; } },
  { id: 'mirror', name: '照妖宝镜', tag: '改盘面', max: 2, desc: '转轴上的八卦镜变多，激光多折射 1 次，全体暴击率 +10%。', apply: (s) => { s.w.mirror += 12; s.mod.mirrorBounce++; s.mod.crit += 0.10; } },
  { id: 'bell', name: '勾魂梵音', tag: '改盘面', max: 2, desc: '转轴上的镇魂铃变多，眩晕时长 +30%，声波范围 +25%。', apply: (s) => { s.w.bell += 12; s.mod.bellStun *= 1.3; s.mod.bellR *= 1.25; } },
  { id: 'brush', name: '丹青画符', tag: '改盘面', max: 2, desc: '转轴上的朱砂笔变多，结界范围 +25%、持续 +1.2 秒、灼烧 +25%。', apply: (s) => { s.w.brush += 12; s.mod.brushR *= 1.25; s.mod.brushDur += 1.2; s.mod.brushDmg *= 1.25; } },
  { id: 'crit', name: '紫微破煞', tag: '暴击', max: 2, desc: '全体法器暴击率 +12%，暴击伤害 +35%。', apply: (s) => { s.mod.crit += 0.12; s.mod.critDmg += 0.35; } },
  { id: 'bagua', name: '八卦归元', tag: '阵法', max: 2, desc: '场上每有 1 种不同法器（最多计 5 种），全体法器攻击 +5%、冷却 -2%。', apply: (s) => { s.mod.synergyAtk += 0.05; s.mod.synergyCd += 0.02; } },
  { id: 'ascend', name: '渡劫丹炉', tag: '改规则', max: 1, desc: '已觉醒法器伤害额外 +25%，手动炼化有 35% 概率额外 +1 层。', apply: (s) => { s.mod.awakeDmg *= 1.25; s.mod.mergeBonus = true; } },
  { id: 'lucky', name: '双倍天运', tag: '必中', max: 99, desc: '接下来 3 次摇人必中一条线。', apply: (s) => { s.lucky += 3; } },
  { id: 'heal', name: '功德修复', tag: '防守', max: 99, desc: '结界回复 35%，全体法器伤害 +18%。', apply: (s) => { s.hp = Math.min(s.maxHp, s.hp + Math.round(s.maxHp * 0.35)); s.mod.all *= 1.18; } },
  { id: 'wall', name: '结界加固', tag: '防守', max: 3, desc: '结界上限 +40，并回复 40。', apply: (s) => { s.maxHp += 40; s.hp = Math.min(s.maxHp, s.hp + 40); } },
  { id: 'merge', name: '炼化返利', tag: '改规则', max: 1, desc: '此后每次手动炼化，返还 8 香火。', apply: (s) => { s.mod.mergeSpin = true; } },
  { id: 'reward', name: '香火鼎盛', tag: '经济', max: 2, desc: '此后击杀妖怪得到的香火 +35%。', apply: (s) => { s.mod.reward *= 1.35; } },
  { id: 'refund', name: '贼不走空', tag: '改规则', max: 1, desc: '没连上线时返还的香火从 5 提到 12。', apply: (s) => { s.mod.refund = 12; } },
];

export const RANKS = [
  [55000, '万法道尊'],
  [33500, '镇妖天师'],
  [24000, '正一道长'],
  [14000, '持符道士'],
  [6000, '看坛道童'],
  [0, '上香香客'],
];

export function getSlotRow(idx) {
  return idx >= 0 ? Math.floor(idx / COLS) : -1;
}

export function synergyTypesCount(s) {
  const set = new Set();
  for (const u of s.units) if (u) set.add(u.type);
  return Math.min(5, set.size);
}

export function getActiveBonds(s) {
  if (!s || !s.units) return [];
  const present = new Set();
  for (const u of s.units) if (u) present.add(u.type);
  return BONDS.filter((b) => b.pair.every((t) => present.has(t)));
}

export function hasBond(s, id) {
  if (!s || !s.units) return false;
  const b = BONDS.find((x) => x.id === id);
  if (!b) return false;
  let has0 = false;
  let has1 = false;
  for (const u of s.units) {
    if (!u) continue;
    if (u.type === b.pair[0]) has0 = true;
    if (u.type === b.pair[1]) has1 = true;
    if (has0 && has1) return true;
  }
  return false;
}

const FRONT_AOE_TYPES = new Set(['lion', 'bell', 'rice', 'seal']);

export function atkOf(u, s, slotIdx = -1) {
  const base = SYM[u.type].atk * (K.layer ** u.layers);
  const syn = 1 + synergyTypesCount(s) * s.mod.synergyAtk;
  const spec = u.type === 'thunder' ? s.mod.thunder : u.type === 'brush' ? s.mod.brushDmg : 1;
  const aw = u.awake ? s.mod.awakeDmg : 1;
  const rowBonus = getSlotRow(slotIdx) === 0 && FRONT_AOE_TYPES.has(u.type) ? 1.10 : 1;
  return base * s.mod.all * syn * spec * aw * rowBonus;
}

export function cdOf(u, s, slotIdx = -1) {
  const syn = Math.max(0.80, 1 - synergyTypesCount(s) * s.mod.synergyCd);
  const rowMul = getSlotRow(slotIdx) === 1 ? 0.92 : 1;
  return SYM[u.type].cd * (u.awake ? 0.62 : 1) * (u.type === 'sword' ? s.mod.swordCd : 1) * syn * rowMul;
}

export function critOf(u, s, slotIdx = -1) {
  const d = SYM[u.type];
  let c = (d.crit || 0) + s.mod.crit;
  if (u.awake) {
    if (u.type === 'sword') c += 0.16;
    else if (u.type === 'mirror') c += 0.20;
    else if (u.type === 'thunder') c += 0.10;
    else if (u.type === 'zhongkui') c += 0.15;
    else c += 0.08;
  }
  if (getSlotRow(slotIdx) === 2) c += 0.06;
  if (u.type === 'zhongkui' && hasBond(s, 'heavenSeal')) c += 0.12;
  if (u.type === 'sword' && hasBond(s, 'roarBlade')) c += 0.20;

  let mul = (d.critDmg || 1.65) + s.mod.critDmg + (u.awake && (u.type === 'sword' || u.type === 'mirror') ? 0.30 : 0);
  if (u.type === 'mirror' && hasBond(s, 'electroMirror')) mul += 0.25;
  return { rate: Math.min(0.85, c), mul };
}

export function lionRadiusOf(u, s) {
  return SYM.lion.rad * s.mod.lionR * (u.awake ? 1.3 : 1) * (hasBond(s, 'roarBlade') ? 1.15 : 1);
}

export function rangeOf(u, s, slotIdx = -1) {
  const fogMul = s.affixes && s.affixes.includes('fog') ? 0.82 : 1;
  const rowMul = getSlotRow(slotIdx) === 2 ? 1.10 : 1;
  if (u.type === 'lion') {
    // 铁律：索敌半径恒 <= 实际震波半径，彻底杜绝空吼
    return Math.max(120, Math.floor(lionRadiusOf(u, s) * fogMul) - 6);
  }
  return Math.round(SYM[u.type].range * fogMul * rowMul);
}

export function getUnitDetail(u, s, slotIdx = -1) {
  const d = SYM[u.type];
  const atk = Math.round(atkOf(u, s, slotIdx));
  const cd = cdOf(u, s, slotIdx);
  const range = rangeOf(u, s, slotIdx);
  const cr = critOf(u, s, slotIdx);
  const critFactor = 1 + cr.rate * (cr.mul - 1);
  let multHit = 1;
  if (u.type === 'sword' && u.awake) multHit = 1.85;
  if (u.type === 'rice') multHit = u.awake ? 2.4 : 1.9;
  if (u.type === 'lion') multHit = 2.2;
  if (u.type === 'bell') multHit = 2.4;
  if (u.type === 'seal') multHit = 2.2;
  if (u.type === 'zhongkui') multHit = 2.5;
  if (u.type === 'thunder') multHit = ((u.awake ? 5 : 3) + s.mod.chain + (hasBond(s, 'electroMirror') ? 1 : 0)) * 0.82;
  if (u.type === 'mirror') multHit = (1 + (u.awake ? 3 : 1) + s.mod.mirrorBounce) * 0.72;
  if (u.type === 'brush') multHit = Math.max(1, Math.floor((d.zoneDur + s.mod.brushDur + (u.awake ? 1.0 : 0)) / 0.50) * 0.75);
  const dpsEst = Math.round((atk * critFactor * multHit) / cd);

  const specials = [];
  if (u.type === 'sword') {
    specials.push({ label: '弹道数', cur: u.awake ? '2 剑齐发' : '1 剑' });
    specials.push({ label: '暴击率/暴伤', cur: `${Math.round(cr.rate * 100)}% / ${cr.mul.toFixed(2)}×` });
  } else if (u.type === 'rice') {
    const rad = Math.round(d.splash * s.mod.splash * (u.awake ? 1.35 : 1));
    const slowVal = u.awake ? Math.max(0.30, s.mod.slow - 0.12) : s.mod.slow;
    specials.push({ label: '溅射半径', cur: `${rad} px` });
    specials.push({ label: '减速强度', cur: `${Math.round((1 - slowVal) * 100)}% (${u.awake ? '3.0' : '2.4'}s)` });
  } else if (u.type === 'thunder') {
    const ch = (u.awake ? 5 : 3) + s.mod.chain + (hasBond(s, 'electroMirror') ? 1 : 0);
    specials.push({ label: '雷链弹跳', cur: `${ch} 目标` });
    specials.push({ label: '暴击率', cur: `${Math.round(cr.rate * 100)}%` });
  } else if (u.type === 'lion') {
    const rad = Math.round(lionRadiusOf(u, s));
    specials.push({ label: '怒吼/索敌半径', cur: `${rad} px (零空吼)` });
    specials.push({ label: '震退/眩晕', cur: u.awake ? '强震退 + 0.45s 眩晕' : '群体震退' });
  } else if (u.type === 'cat') {
    const cap = u.awake ? 6 : 5;
    const rowExtra = getSlotRow(slotIdx) === 1 ? 1 : 0;
    const per = (u.awake ? 5 : 3) + u.layers + rowExtra;
    specials.push({ label: '生财效率', cur: `${per} 香火 × ${cap} 次/波` });
  } else if (u.type === 'mirror') {
    const bn = (u.awake ? 3 : 1) + s.mod.mirrorBounce;
    specials.push({ label: '激光折射', cur: `穿透 + ${bn} 次折射` });
    specials.push({ label: '暴击率/暴伤', cur: `${Math.round(cr.rate * 100)}% / ${cr.mul.toFixed(2)}×` });
  } else if (u.type === 'bell') {
    const rad = Math.round(d.rad * s.mod.bellR * (u.awake ? 1.32 : 1));
    const rowCtrl = getSlotRow(slotIdx) === 0 ? 1.15 : 1;
    const stun = ((u.awake ? 1.25 : 0.75) * s.mod.bellStun * rowCtrl).toFixed(2);
    const vuln = u.awake ? 30 : 15;
    specials.push({ label: '声波眩晕', cur: `${stun}s (半径 ${rad})` });
    specials.push({ label: '群体易伤', cur: `+${vuln}% 受伤 (${u.awake ? '4.0' : '3.0'}s)` });
  } else if (u.type === 'brush') {
    const rad = Math.round(d.zoneRad * s.mod.brushR * (u.awake ? 1.35 : 1));
    const dur = (d.zoneDur + s.mod.brushDur + (u.awake ? 1.0 : 0)).toFixed(1);
    const slowPct = (u.awake ? 38 : 22) + (hasBond(s, 'soulBurn') ? 8 : 0);
    specials.push({ label: '朱砂结界', cur: `半径 ${rad} · ${dur}s · 减速 ${slowPct}%` });
  } else if (u.type === 'seal') {
    const rad = Math.round((u.awake ? 123 : 88) * (hasBond(s, 'heavenSeal') ? 1.18 : 1));
    const vulnPct = (u.awake ? 20 : 0) + (hasBond(s, 'heavenSeal') ? 10 : 0);
    specials.push({ label: '法印范围', cur: `${rad} px${vulnPct ? ` (+${vulnPct}% 破甲)` : ''}` });
  } else if (u.type === 'zhongkui') {
    const rad = u.awake ? 165 : 125;
    specials.push({ label: '斩妖半径', cur: `${rad} px` });
  }

  const rIdx = getSlotRow(slotIdx);
  const rowRole = rIdx >= 0 ? ROW_ROLES[rIdx] : null;
  const activeBonds = getActiveBonds(s).filter((b) => b.pair.includes(u.type));

  return {
    name: d.name,
    col: d.col,
    layers: u.layers,
    awake: u.awake,
    silenced: u.silence > 0,
    atk,
    cd,
    range,
    critRate: Math.round(cr.rate * 100),
    critMul: cr.mul,
    dpsEst,
    dmgWave: Math.round(u.dmgWave || 0),
    dmgTotal: Math.round(u.dmgTotal || 0),
    kills: u.kills || 0,
    specials,
    rowRole,
    activeBonds,
    awakeTip: d.awakeTip,
    tip: d.tip,
  };
}
