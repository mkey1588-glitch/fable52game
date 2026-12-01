(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.CWV2 = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const FIXED_DT = 1 / 60;
  const MAX_ACCUM_DT = 0.1;
  const MAX_SUBSTEPS = 12;

  const STORAGE_NS = 'cinderwatch.v2.';
  const STORAGE_KEYS = {
    muted: STORAGE_NS + 'muted',
    lang: STORAGE_NS + 'lang',
    gfx: STORAGE_NS + 'gfx',
    records: STORAGE_NS + 'records',
    telemetry: STORAGE_NS + 'telemetry',
  };

  const GFX_ORDER = ['high', 'med', 'low'];
  const GFX_MODES = {
    high: {
      mode: 'high',
      aoTaps: 10,
      dofEnabled: true,
      dofTaps: 40,
      dofNearCheck: true,
      bloom: true,
      shadowSize: 2048,
      resScale: 1.0,
    },
    med: {
      mode: 'med',
      aoTaps: 4,
      dofEnabled: true,
      dofTaps: 14,
      dofNearCheck: false,
      bloom: true,
      shadowSize: 1024,
      resScale: 0.85,
    },
    low: {
      mode: 'low',
      aoTaps: 0,
      dofEnabled: false,
      dofTaps: 0,
      dofNearCheck: false,
      bloom: true,
      shadowSize: 1024,
      resScale: 0.72,
    },
  };

  const TARGET_MODES = ['first', 'strongest', 'lowest'];

  function normalizeLang(lang) {
    if (lang === 'zh' || lang === 'zh-CN' || lang === 'zh-Hans') return 'zh';
    return 'en';
  }

  function normalizeGfx(mode) {
    return Object.prototype.hasOwnProperty.call(GFX_MODES, mode) ? mode : 'high';
  }

  function nextGfxMode(mode) {
    const idx = GFX_ORDER.indexOf(normalizeGfx(mode));
    return GFX_ORDER[(idx + 1) % GFX_ORDER.length];
  }

  function getGfxConfig(mode, nodof) {
    const cfg = Object.assign({}, GFX_MODES[normalizeGfx(mode)]);
    if (nodof) {
      cfg.dofEnabled = false;
      cfg.dofTaps = 0;
    }
    return cfg;
  }

  function normalizePriority(priority) {
    return TARGET_MODES.indexOf(priority) >= 0 ? priority : 'first';
  }

  function nextPriority(priority) {
    const idx = TARGET_MODES.indexOf(normalizePriority(priority));
    return TARGET_MODES[(idx + 1) % TARGET_MODES.length];
  }

  function clampFiniteInt(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    const i = Math.floor(n);
    if (i < min) return min;
    if (i > max) return max;
    return i;
  }

  function safeJsonParse(raw, fallback) {
    if (typeof raw !== 'string' || !raw.length) return fallback;
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function getStorage(storageObj) {
    if (storageObj) return storageObj;
    try {
      if (typeof localStorage !== 'undefined') return localStorage;
    } catch (e) {}
    return null;
  }

  function safeStorageGet(key, fallback, storageObj) {
    const st = getStorage(storageObj);
    if (!st) return fallback;
    try {
      const val = st.getItem(key);
      return val === null || val === undefined ? fallback : val;
    } catch (e) {
      return fallback;
    }
  }

  function safeStorageSet(key, val, storageObj) {
    const st = getStorage(storageObj);
    if (!st) return false;
    try {
      st.setItem(key, String(val));
      return true;
    } catch (e) {
      return false;
    }
  }

  function defaultRecords() {
    return {
      bestWave: 0,
      bestSlain: 0,
      frostfallCleared: false,
      frostfallWins: 0,
      totalClearedBiomes: 0,
      lastBiome: '',
      lastUpdated: 0,
    };
  }

  function normalizeRecords(raw) {
    const def = defaultRecords();
    if (!raw || typeof raw !== 'object') return def;
    return {
      bestWave: clampFiniteInt(raw.bestWave, 0, 999999, 0),
      bestSlain: clampFiniteInt(raw.bestSlain, 0, 9999999, 0),
      frostfallCleared: !!raw.frostfallCleared,
      frostfallWins: clampFiniteInt(raw.frostfallWins, 0, 999999, 0),
      totalClearedBiomes: clampFiniteInt(raw.totalClearedBiomes, 0, 999999, 0),
      lastBiome: typeof raw.lastBiome === 'string' ? raw.lastBiome.slice(0, 32) : '',
      lastUpdated: clampFiniteInt(raw.lastUpdated, 0, 9999999999999, 0),
    };
  }

  function loadRecords(storageObj) {
    const rawStr = safeStorageGet(STORAGE_KEYS.records, '', storageObj);
    const parsed = safeJsonParse(rawStr, null);
    const rec = normalizeRecords(parsed);
    if (!parsed) {
      const legacyBest = clampFiniteInt(safeStorageGet('cinderwatch.best', '0', storageObj), 0, 999999, 0);
      if (legacyBest > rec.bestWave) rec.bestWave = legacyBest;
    }
    return rec;
  }

  function saveRecords(records, storageObj) {
    const norm = normalizeRecords(records);
    safeStorageSet(STORAGE_KEYS.records, JSON.stringify(norm), storageObj);
    return norm;
  }

  function recordProgress(records, update, storageObj) {
    const next = normalizeRecords(records);
    let changed = false;
    const wave = clampFiniteInt(update && update.wave, 0, 999999, 0);
    const slain = clampFiniteInt(update && update.slain, 0, 9999999, 0);
    if (wave > next.bestWave) {
      next.bestWave = wave;
      changed = true;
    }
    if (slain > next.bestSlain) {
      next.bestSlain = slain;
      changed = true;
    }
    if (update && update.biomeCleared) {
      next.totalClearedBiomes += 1;
      next.lastBiome = String(update.biomeKey || '');
      if (update.biomeKey === 'frost') {
        next.frostfallCleared = true;
        next.frostfallWins += 1;
      }
      changed = true;
    }
    if (changed) {
      next.lastUpdated = Date.now();
      saveRecords(next, storageObj);
    }
    return { records: next, changed };
  }

  function loadPrefs(storageObj) {
    const rawMuted = safeStorageGet(STORAGE_KEYS.muted, '', storageObj);
    const legacyMuted = safeStorageGet('cinderwatch.muted', '0', storageObj);
    const muted = rawMuted !== '' ? rawMuted === '1' : legacyMuted === '1';

    let defaultLang = 'en';
    try {
      if (typeof navigator !== 'undefined' && navigator.language && /^zh/i.test(navigator.language)) {
        defaultLang = 'zh';
      }
    } catch (e) {}
    const lang = normalizeLang(safeStorageGet(STORAGE_KEYS.lang, defaultLang, storageObj));
    const gfx = normalizeGfx(safeStorageGet(STORAGE_KEYS.gfx, 'high', storageObj));
    const telemetryOpen = safeStorageGet(STORAGE_KEYS.telemetry, '0', storageObj) === '1';
    return { muted, lang, gfx, telemetryOpen };
  }

  function createAccumulator() {
    return { acc: 0, totalSteps: 0 };
  }

  function stepAccumulator(state, rawDt, speed, paused) {
    if (!state) return { steps: 0, dt: FIXED_DT, remainder: 0 };
    if (paused) {
      return { steps: 0, dt: FIXED_DT, remainder: state.acc };
    }
    const r = Number(rawDt);
    const dt = Number.isFinite(r) && r > 0 ? Math.min(r, MAX_ACCUM_DT) : 0;
    const sp = speed === 2 ? 2 : speed === 3 ? 3 : 1;
    state.acc = Math.min(MAX_SUBSTEPS * FIXED_DT, state.acc + dt * sp);
    let steps = Math.floor((state.acc + 1e-9) / FIXED_DT);
    if (steps > MAX_SUBSTEPS) steps = MAX_SUBSTEPS;
    state.acc = Math.max(0, state.acc - steps * FIXED_DT);
    state.totalSteps += steps;
    return { steps, dt: FIXED_DT, remainder: state.acc };
  }

  function scoreTarget(m, priority) {
    if (!m) return -Infinity;
    const p = normalizePriority(priority);
    if (p === 'strongest') {
      const hp = Number.isFinite(m.hp) ? m.hp : 0;
      const prog = Number.isFinite(m.prog) ? m.prog : 0;
      return hp * 1000 + prog;
    }
    if (p === 'lowest') {
      const hp = Number.isFinite(m.hp) ? m.hp : 1e9;
      const prog = Number.isFinite(m.prog) ? m.prog : 0;
      return -hp * 1000 + prog;
    }
    const prog = Number.isFinite(m.prog) ? m.prog : 0;
    return prog + (m.fly ? 2 : 0);
  }

  function selectTarget(candidates, priority) {
    if (!Array.isArray(candidates) || !candidates.length) return null;
    const p = normalizePriority(priority);
    let best = null;
    let bestScore = -Infinity;
    for (let i = 0; i < candidates.length; i++) {
      const m = candidates[i];
      if (!m || m.dead || m.hp <= 0) continue;
      const sc = scoreTarget(m, p);
      if (sc > bestScore) {
        bestScore = sc;
        best = m;
      }
    }
    return best;
  }

  function computeTowerTelemetry(towers) {
    const list = [];
    let totalDps = 0;
    let totalKills = 0;
    let totalDamage = 0;
    if (Array.isArray(towers)) {
      for (let i = 0; i < towers.length; i++) {
        const tw = towers[i];
        if (!tw || !tw.alive) continue;
        const dealt = Number.isFinite(tw.dealt) ? tw.dealt : 0;
        const kills = clampFiniteInt(tw.kills, 0, 9999999, 0);
        const age = Number.isFinite(tw.activeAge) && tw.activeAge > 0.5 ? tw.activeAge : 1;
        const liveDps = Number.isFinite(tw.dpsRate) ? tw.dpsRate : (dealt / age);
        const avgDps = dealt / age;
        const dps = Math.max(0, liveDps > 0.05 ? liveDps : avgDps);
        totalDps += dps;
        totalKills += kills;
        totalDamage += dealt;
        list.push({
          idx: tw.idx,
          kind: tw.kind,
          lvl: clampFiniteInt(tw.lvl, 0, 2, 0),
          priority: normalizePriority(tw.priority),
          dps,
          avgDps,
          kills,
          dealt,
        });
      }
    }
    list.sort((a, b) => (b.dps - a.dps) || (b.dealt - a.dealt) || (b.kills - a.kills));
    return {
      towers: list,
      totalDps,
      totalKills,
      totalDamage,
    };
  }

  const I18N = {
    en: {
      title: 'Cinderwatch',
      loadingSub: 'Lighting the beacon',
      webglErrorHead: 'Cinderwatch could not start.',
      webglErrorSub: 'It needs a browser with WebGL 2 turned on.',
      waveLabel: 'Wave {n}',
      waveBossLabel: 'Wave {n} · {boss}',
      nextWaveIn: 'Next wave in {n}',
      tapToCall: 'Tap to call · +{g}',
      callNow: 'Call now · +{g}',
      onTheRoad: '{n} on the road',
      fireDied: 'The fire has died',
      bossDefeated: 'Boss defeated',
      newPassAwaits: 'A new pass awaits',
      youCommand: 'You command',
      aiCommander: 'AI commander',
      tapForAI: 'Tap for the AI',
      tapPadToPlay: 'Tap a pad to play',
      clickForAI: 'Click here for the AI',
      clickPadTakeOver: 'Click a pad to take over',
      resumeTip: 'Resume (P)',
      pauseTip: 'Pause (P)',
      speedTip: 'Speed (Tab)',
      soundOffTip: 'Sound is off (M)',
      soundOnTip: 'Sound is on (M)',
      soundTip: 'Sound',
      tapForSound: 'Tap for sound',
      clickForSound: 'Click for sound',
      fullScreenTip: 'Full screen',
      zoomInTip: 'Zoom in (+)',
      zoomOutTip: 'Zoom out (-)',
      followFight: 'Follow the fight',
      paused: 'Paused',
      pausedTabHidden: 'Paused · Tab hidden (Click/P)',
      bossPrefix: 'Boss: ',
      newPrefix: 'New: ',
      hintTouch1: 'Tap a pad to build',
      hintTouch2: 'Drag to look around',
      hintTouch3: 'Pinch or double-tap to zoom',
      hintDesk1: 'Click a pad to build',
      hintDesk2: '1-4 pick a tower',
      hintDesk3: 'Space calls the next wave',
      hintDesk4: 'Wheel zooms, drag moves the view',
      buildHere: 'Build here',
      chooseTower: 'Choose a tower',
      chooseDescTouch1: 'Tap one to see what it does,',
      chooseDescTouch2: 'then tap it again to build.',
      chooseDescDesk1: 'Hover or press 1 to 4',
      chooseDescDesk2: 'to see what each does.',
      tapAgainToBuild: 'Tap again to build',
      notEnoughGold: 'Not enough gold yet',
      maxLevel: 'Max level',
      upgradeCost: 'Upgrade {cost}',
      confirmSell: 'Confirm +{gold}',
      sellRefund: 'Sell +{gold}',
      guardStat: '{n} footmen · {hp} health',
      rangeDmgStat: 'Range {range} · Damage {dmg}',
      killsStat: '{n} kills · {dps} DPS',
      nextGuardStat: 'Next: {n} footmen · {hp} health',
      nextRangeDmgStat: 'Next: range {range} · damage {dmg}',
      armedClickPad: '{name}: click a pad',
      titleSubtitle: '{biome} · The commander plays until you take over.',
      titleSubLine1: 'The commander plays',
      titleSubLine2: 'until you take over.',
      bestRunWave: 'Best run: wave {n}',
      passHolds: 'The pass holds',
      beaconOut: 'The beacon is out',
      frostfallClearedBanner: 'Frostfall Victory Recorded!',
      gfxHigh: 'GFX:High',
      gfxMed: 'GFX:Med',
      gfxLow: 'GFX:Fast',
      gfxTip: 'Post-FX Quality (G)',
      langLabel: 'EN/中',
      langTip: 'Language: English / 中文',
      telemetryBtn: 'Stats',
      telemetryTip: 'Tower DPS & Records (L)',
      telemetryTitle: 'Battle Telemetry',
      bestWaveLbl: 'Best Wave',
      frostfallLbl: 'Frostfall',
      frostClearedYes: 'Cleared ({n})',
      frostClearedNo: 'Unclaimed',
      totalDpsLbl: 'Total DPS {dps}',
      noTowersYet: 'No active towers',
      colTower: 'Tower',
      colTarget: 'Aim',
      colDps: 'DPS',
      colKills: 'Kills',
      targetLabel: 'Target:',
      prio_first: 'First',
      prio_strongest: 'Strong',
      prio_lowest: 'Low HP',
      prioShort_first: '1st',
      prioShort_strongest: 'Str',
      prioShort_lowest: 'Low',
      prioTip: 'Target Priority (T)',
      previewRangeLine: 'Range {range} · {air}',
      canHitAir: 'Hits Air+Ground',
      groundOnly: 'Ground Only',
      tower_archer_name: 'Archer tower',
      tower_archer_short: 'Archers',
      tower_archer_d1: 'Fast flaming arrows.',
      tower_archer_d2: 'Can hit flyers.',
      tower_bombard_name: 'Bombard',
      tower_bombard_short: 'Bombard',
      tower_bombard_d1: 'Slow shells that burst.',
      tower_bombard_d2: 'Ground targets only.',
      tower_spire_name: 'Storm spire',
      tower_spire_short: 'Spire',
      tower_spire_d1: 'Chain lightning that slows.',
      tower_spire_d2: 'Can hit flyers.',
      tower_guard_name: 'Guard post',
      tower_guard_short: 'Guards',
      tower_guard_d1: 'Footmen who block',
      tower_guard_d2: 'and duel on the road.',
      biome_ashen: 'Ashen Pass',
      biome_frost: 'Frostfall',
      biome_fen: 'Mirefen',
      biome_ember: 'Emberscar',
      biome_dunes: 'Duskmesa',
      mon_skel_name: 'Skeleton',
      mon_rat_name: 'Giant rat',
      mon_rat_tip: 'Fast and frail. Comes in packs.',
      mon_slime_name: 'Slime',
      mon_slime_tip: 'Splits in two when it dies.',
      mon_slimelet_name: 'Slimelet',
      mon_knight_name: 'Skeleton knight',
      mon_knight_tip: 'Its armor turns most arrows.',
      mon_bat_name: 'Bat',
      mon_bat_tip: 'Flies over the road. Only archers and spires reach it.',
      mon_ghoul_name: 'Ghoul',
      mon_ghoul_tip: 'Runs faster the more it is hurt.',
      mon_spider_name: 'Cave spider',
      mon_spider_tip: 'Slips past your footmen.',
      mon_scarab_name: 'Scarab',
      mon_wolf_name: 'Dire wolf',
      mon_wolf_tip: 'Fast, and it bites hard.',
      mon_bomber_name: 'Sapper',
      mon_bomber_tip: 'Its powder keg blows up friend and foe.',
      mon_wraith_name: 'Wraith',
      mon_wraith_tip: 'Arrows and swords miss while it fades.',
      mon_toad_name: 'Bog toad',
      mon_toad_tip: 'Covers ground in long hops.',
      mon_wisp_name: 'Wisp',
      mon_wisp_tip: 'A fast flyer. Easy to kill, hard to catch.',
      mon_drummer_name: 'War drummer',
      mon_drummer_tip: 'Speeds up everything near it.',
      mon_gargoyle_name: 'Gargoyle',
      mon_gargoyle_tip: 'A flyer that shrugs off arrows.',
      mon_necro_name: 'Necromancer',
      mon_necro_tip: 'Raises skeletons as it walks.',
      mon_mummy_name: 'Mummy',
      mon_mummy_tip: 'Bursts into scarabs when it falls.',
      mon_brute_name: 'Troll',
      mon_brute_tip: 'Heals unless you keep hitting it.',
      mon_golem_name: 'Golem',
      mon_golem_tip: 'Shrugs off arrows and is hard to slow.',
      mon_brood_name: 'Brood mother',
      mon_brood_tip: 'Bursts into spiders when it falls.',
      mon_giant_name: 'Bone Giant',
      mon_giant_tip: 'Slow and enormous. Hit it with everything.',
      mon_ogre_name: 'Ogre',
      mon_ogre_tip: 'Smashes footmen aside.',
      mon_jotun_name: 'Frost Jotun',
      mon_jotun_tip: 'Its stomp freezes nearby towers.',
      mon_queen_name: 'Brood Queen',
      mon_queen_tip: 'Keeps hatching spiders.',
      mon_colossus_name: 'Magma Colossus',
      mon_colossus_tip: 'Speeds up when it is nearly dead.',
      mon_king_name: 'The Buried King',
      mon_king_tip: 'Summons mummies to walk with him.',
    },
    zh: {
      title: '余烬守望',
      loadingSub: '正在点燃烽火',
      webglErrorHead: '余烬守望无法启动。',
      webglErrorSub: '需要开启 WebGL 2 的浏览器环境。',
      waveLabel: '第 {n} 波',
      waveBossLabel: '第 {n} 波 · {boss}',
      nextWaveIn: '{n} 秒后下一波',
      tapToCall: '点击出波 · +{g}',
      callNow: '立即出波 · +{g}',
      onTheRoad: '场上 {n} 个敌人',
      fireDied: '烽火已熄灭',
      bossDefeated: '首领已败退',
      newPassAwaits: '新的隘口在前',
      youCommand: '玩家指挥',
      aiCommander: 'AI 指挥官',
      tapForAI: '点击交由 AI',
      tapPadToPlay: '点击塔基接管',
      clickForAI: '点击交由 AI 托管',
      clickPadTakeOver: '点击塔基亲自指挥',
      resumeTip: '继续 (P)',
      pauseTip: '暂停 (P)',
      speedTip: '倍速 (Tab)',
      soundOffTip: '音效已关 (M)',
      soundOnTip: '音效已开 (M)',
      soundTip: '音效',
      tapForSound: '点击开启音效',
      clickForSound: '点击开启音效',
      fullScreenTip: '全屏切换',
      zoomInTip: '放大 (+)',
      zoomOutTip: '缩小 (-)',
      followFight: '跟随战况',
      paused: '已暂停',
      pausedTabHidden: '后台已暂停 (点击/按 P 继续)',
      bossPrefix: '首领：',
      newPrefix: '新敌：',
      hintTouch1: '点击塔基建造防御塔',
      hintTouch2: '单指拖动环顾战场',
      hintTouch3: '双指捏合或双击缩放',
      hintDesk1: '点击塔基建造防御塔',
      hintDesk2: '1-4 快捷键选塔',
      hintDesk3: '空格键提前召唤下一波',
      hintDesk4: '滚轮缩放 · 拖动平移视角',
      buildHere: '在此建造',
      chooseTower: '选择防御塔',
      chooseDescTouch1: '点击查看防御塔属性，',
      chooseDescTouch2: '再次点击即可建造。',
      chooseDescDesk1: '悬停或按 1-4 键',
      chooseDescDesk2: '预览射程与效果。',
      tapAgainToBuild: '再次点击建造',
      notEnoughGold: '金币不足',
      maxLevel: '已满级',
      upgradeCost: '升级 {cost}',
      confirmSell: '确认 +{gold}',
      sellRefund: '出售 +{gold}',
      guardStat: '{n} 名步兵 · {hp} 生命',
      rangeDmgStat: '射程 {range} · 伤害 {dmg}',
      killsStat: '击杀 {n} · {dps} DPS',
      nextGuardStat: '下级：{n} 名步兵 · {hp} 生命',
      nextRangeDmgStat: '下级：射程 {range} · 伤害 {dmg}',
      armedClickPad: '{name}：点击空塔基建造',
      titleSubtitle: '{biome} · AI 指挥官将代为布防，随时点击接管。',
      titleSubLine1: 'AI 指挥官代为布防',
      titleSubLine2: '随时点击塔基接管。',
      bestRunWave: '最高纪录：第 {n} 波',
      passHolds: '隘口守住了',
      beaconOut: '烽火熄灭了',
      frostfallClearedBanner: '霜降雪原通关记录已保存！',
      gfxHigh: '画质:高',
      gfxMed: '画质:中',
      gfxLow: '画质:流畅',
      gfxTip: '后处理画质 (G)',
      langLabel: '中/EN',
      langTip: '语言切换：中文 / EN',
      telemetryBtn: '战况',
      telemetryTip: '实时 DPS 与战绩面板 (L)',
      telemetryTitle: '实时战况与纪录',
      bestWaveLbl: '最高波次',
      frostfallLbl: '霜降雪原',
      frostClearedYes: '已通关 ({n})',
      frostClearedNo: '未通关',
      totalDpsLbl: '总秒伤 {dps}',
      noTowersYet: '暂无活跃防御塔',
      colTower: '防御塔',
      colTarget: '索敌',
      colDps: '秒伤',
      colKills: '击杀',
      targetLabel: '索敌:',
      prio_first: '最前',
      prio_strongest: '最强',
      prio_lowest: '残血',
      prioShort_first: '前',
      prioShort_strongest: '强',
      prioShort_lowest: '残',
      prioTip: '切换索敌优先级 (T)',
      previewRangeLine: '射程 {range} · {air}',
      canHitAir: '对空/对地',
      groundOnly: '仅对地',
      tower_archer_name: '箭塔',
      tower_archer_short: '箭塔',
      tower_archer_d1: '高速发射火焰箭矢。',
      tower_archer_d2: '可攻击飞行单位。',
      tower_bombard_name: '重炮台',
      tower_bombard_short: '重炮',
      tower_bombard_d1: '发射高伤范围爆破炮弹。',
      tower_bombard_d2: '仅限地面目标（有近身盲区）。',
      tower_spire_name: '风暴尖塔',
      tower_spire_short: '尖塔',
      tower_spire_d1: '连锁闪电并减速敌人。',
      tower_spire_d2: '可攻击飞行单位。',
      tower_guard_name: '哨卫营',
      tower_guard_short: '哨卫',
      tower_guard_d1: '派遣步兵拦截道路，',
      tower_guard_d2: '与敌军近战缠斗。',
      biome_ashen: '灰烬隘口',
      biome_frost: '霜降雪原',
      biome_fen: '泥沼泽地',
      biome_ember: '余烬裂谷',
      biome_dunes: '暮色高台',
      mon_skel_name: '骷髅兵',
      mon_rat_name: '巨鼠',
      mon_rat_tip: '行动敏捷但脆弱，常成群出现。',
      mon_slime_name: '史莱姆',
      mon_slime_tip: '死亡时会分裂成两只小史莱姆。',
      mon_slimelet_name: '小史莱姆',
      mon_knight_name: '骷髅骑士',
      mon_knight_tip: '身披重甲，可抵挡大部分箭矢伤害。',
      mon_bat_name: '蝙蝠',
      mon_bat_tip: '低空飞行单位，只有箭塔与尖塔能命中。',
      mon_ghoul_name: '食尸鬼',
      mon_ghoul_tip: '受伤越重，奔跑速度越快。',
      mon_spider_name: '洞穴蜘蛛',
      mon_spider_tip: '会从步兵防线旁溜过去。',
      mon_scarab_name: '圣甲虫',
      mon_wolf_name: '恐狼',
      mon_wolf_tip: '移动迅捷且撕咬伤害极高。',
      mon_bomber_name: '爆破工兵',
      mon_bomber_tip: '火药桶引爆时会炸伤敌我双方。',
      mon_wraith_name: '怨灵',
      mon_wraith_tip: '隐身虚化期间会免疫箭矢与刀剑攻击。',
      mon_toad_name: '沼泽巨蟾',
      mon_toad_tip: '通过长距离跳跃快速推进。',
      mon_wisp_name: '鬼火灵',
      mon_wisp_tip: '高速飞行光球，脆皮但极难捕捉。',
      mon_drummer_name: '战鼓手',
      mon_drummer_tip: '加速周围所有敌军单位。',
      mon_gargoyle_name: '石像鬼',
      mon_gargoyle_tip: '石质翼魔，对箭矢抗性极高。',
      mon_necro_name: '死灵法师',
      mon_necro_tip: '行进途中不断召唤骷髅兵。',
      mon_mummy_name: '木乃伊',
      mon_mummy_tip: '倒下时会爆出一群圣甲虫。',
      mon_brute_name: '巨魔',
      mon_brute_tip: '若不持续攻击便会迅速回血。',
      mon_golem_name: '石魔像',
      mon_golem_tip: '护甲厚重且极难被减速。',
      mon_brood_name: '育母蜘蛛',
      mon_brood_tip: '死亡时会孵出大量洞穴蜘蛛。',
      mon_giant_name: '骸骨巨像',
      mon_giant_tip: '体型庞大、步履沉重，集火消灭它。',
      mon_ogre_name: '食人魔',
      mon_ogre_tip: '挥舞巨棒横扫前排步兵。',
      mon_jotun_name: '冰霜约顿',
      mon_jotun_tip: '重踏地面会冻结附近防御塔。',
      mon_queen_name: '蛛母女王',
      mon_queen_tip: '在战场上源源不断孵化蜘蛛。',
      mon_colossus_name: '熔岩巨像',
      mon_colossus_tip: '濒死时进入狂暴并大幅提速。',
      mon_king_name: '葬墓之王',
      mon_king_tip: '率领并不断召唤木乃伊护卫。',
    },
  };

  function t(lang, key, vars) {
    const l = normalizeLang(lang);
    const dict = I18N[l] || I18N.en;
    let str = Object.prototype.hasOwnProperty.call(dict, key)
      ? dict[key]
      : (Object.prototype.hasOwnProperty.call(I18N.en, key) ? I18N.en[key] : key);
    if (vars && typeof vars === 'object') {
      for (const k in vars) {
        if (Object.prototype.hasOwnProperty.call(vars, k)) {
          str = str.split('{' + k + '}').join(String(vars[k]));
        }
      }
    }
    return str;
  }

  return {
    FIXED_DT,
    MAX_ACCUM_DT,
    MAX_SUBSTEPS,
    STORAGE_NS,
    STORAGE_KEYS,
    GFX_ORDER,
    GFX_MODES,
    TARGET_MODES,
    I18N,
    normalizeLang,
    normalizeGfx,
    nextGfxMode,
    getGfxConfig,
    normalizePriority,
    nextPriority,
    clampFiniteInt,
    safeJsonParse,
    safeStorageGet,
    safeStorageSet,
    defaultRecords,
    normalizeRecords,
    loadRecords,
    saveRecords,
    recordProgress,
    loadPrefs,
    createAccumulator,
    stepAccumulator,
    scoreTarget,
    selectTarget,
    computeTowerTelemetry,
    t,
  };
});
