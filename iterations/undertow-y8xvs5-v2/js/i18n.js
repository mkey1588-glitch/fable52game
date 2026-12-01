/* Undertow V3 — S/A/B rating & Top-5 persistence, Settings, Daily Seed, and EN/ZH/Bilingual i18n. */
(() => {
  'use strict';

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const VALID_GRADES = new Set(['S', 'A', 'B']);
  const VALID_VESSELS = new Set(['petrel', 'titan', 'aegis']);
  const VALID_QUALITIES = new Set(['low', 'medium', 'high']);
  const CHAPTER_IDS = ['castoff', 'flotsam', 'knock', 'channel', 'lee'];

  function safeNum(v, min, max, fallback) {
    const n = +v;
    return Number.isFinite(n) ? clamp(n, min, max) : fallback;
  }

  /* ================================================================== UTDaily */
  window.UTDaily = {
    todayKey() {
      const d = new Date();
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    },
    hashSeed(str) {
      let h = 2166136261 >>> 0;
      const s = String(str || '2026-01-01');
      for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619) >>> 0;
      }
      return h || 1;
    },
    createRng(seed) {
      let a = (seed >>> 0) || 1;
      return function next() {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
  };

  /* ================================================================== UTSettings */
  const SETTINGS_KEY = 'undertow.v2.settings';
  const DEFAULT_SETTINGS = { masterVol: 0.8, engineVol: 0.85, radioVol: 0.9, quality: 'medium' };

  window.UTSettings = {
    load() {
      try {
        const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null');
        if (raw && typeof raw === 'object') {
          return {
            masterVol: safeNum(raw.masterVol, 0, 1, DEFAULT_SETTINGS.masterVol),
            engineVol: safeNum(raw.engineVol, 0, 1, DEFAULT_SETTINGS.engineVol),
            radioVol: safeNum(raw.radioVol, 0, 1, DEFAULT_SETTINGS.radioVol),
            quality: VALID_QUALITIES.has(raw.quality) ? raw.quality : DEFAULT_SETTINGS.quality
          };
        }
      } catch (e) {}
      return Object.assign({}, DEFAULT_SETTINGS);
    },
    save(s) {
      try {
        const clean = {
          masterVol: safeNum(s.masterVol, 0, 1, DEFAULT_SETTINGS.masterVol),
          engineVol: safeNum(s.engineVol, 0, 1, DEFAULT_SETTINGS.engineVol),
          radioVol: safeNum(s.radioVol, 0, 1, DEFAULT_SETTINGS.radioVol),
          quality: VALID_QUALITIES.has(s.quality) ? s.quality : DEFAULT_SETTINGS.quality
        };
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(clean));
        return clean;
      } catch (e) { return Object.assign({}, DEFAULT_SETTINGS); }
    }
  };

  /* ================================================================== UTRating */
  const RATING_KEY = 'undertow.v2.ratings';
  const HISTORY_KEY = 'undertow.v2.history';
  const PAR_TIMES = {
    castoff: { parS: 55, parA: 90 },
    flotsam: { parS: 150, parA: 230 },
    knock: { parS: 140, parA: 220 },
    channel: { parS: 155, parA: 210 },
    lee: { parS: 75, parA: 115 }
  };

  function rankValue(g) { return g === 'S' ? 3 : g === 'A' ? 2 : g === 'B' ? 1 : 0; }

  function sanitizeChapterEntry(e) {
    if (!e || typeof e !== 'object' || !VALID_GRADES.has(e.grade)) return null;
    if (!Number.isFinite(+e.score) || !Number.isFinite(+e.time)) return null;
    return {
      grade: e.grade,
      score: Math.round(safeNum(e.score, 0, 100, 0)),
      hull: Math.round(safeNum(e.hull, 0, 100, 100)),
      snaps: Math.round(safeNum(e.snaps, 0, 999, 0)),
      time: +safeNum(e.time, 0, 86400, 0).toFixed(1),
      vessel: VALID_VESSELS.has(e.vessel) ? e.vessel : 'petrel',
      updatedAt: Number.isFinite(+e.updatedAt) ? +e.updatedAt : Date.now()
    };
  }

  function sanitizeShiftEntry(e) {
    if (!e || typeof e !== 'object' || !VALID_GRADES.has(e.grade)) return null;
    if (!Number.isFinite(+e.score) || !Number.isFinite(+e.boxesSaved)) return null;
    const score = Math.round(safeNum(e.score, 0, 100, 0));
    const boxesSaved = Math.round(safeNum(e.boxesSaved, 0, 9999, 0));
    const bestGrade = VALID_GRADES.has(e.bestGrade) ? e.bestGrade : e.grade;
    return {
      grade: e.grade,
      score,
      boxesSaved,
      hull: Math.round(safeNum(e.hull, 0, 100, 0)),
      snaps: Math.round(safeNum(e.snaps, 0, 999, 0)),
      time: +safeNum(e.time, 0, 86400, 0).toFixed(1),
      eventsSurvived: Math.round(safeNum(e.eventsSurvived, 0, 999, 0)),
      vessel: VALID_VESSELS.has(e.vessel) ? e.vessel : 'petrel',
      daily: !!e.daily,
      bestScore: Math.round(safeNum(e.bestScore, 0, 9999, boxesSaved)),
      bestGrade,
      bestRatingScore: Math.round(safeNum(e.bestRatingScore ?? e.score, 0, 100, score)),
      updatedAt: Number.isFinite(+e.updatedAt) ? +e.updatedAt : Date.now()
    };
  }

  function loadAllRatings() {
    const out = { chapters: {}, shift: null };
    try {
      const raw = JSON.parse(localStorage.getItem(RATING_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        if (raw.chapters && typeof raw.chapters === 'object') {
          for (const id of CHAPTER_IDS) {
            const clean = sanitizeChapterEntry(raw.chapters[id]);
            if (clean) out.chapters[id] = clean;
          }
        }
        out.shift = sanitizeShiftEntry(raw.shift);
      }
    } catch (e) {}
    return out;
  }

  function writeAllRatings(data) {
    try { localStorage.setItem(RATING_KEY, JSON.stringify(data)); } catch (e) {}
  }

  function loadHistory() {
    try {
      const raw = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      const clean = [];
      for (const r of raw) {
        if (!r || typeof r !== 'object' || !VALID_GRADES.has(r.grade)) continue;
        if (!Number.isFinite(+r.boxesSaved) || !Number.isFinite(+r.score)) continue;
        clean.push({
          date: typeof r.date === 'string' ? r.date.slice(0, 16) : '',
          daily: !!r.daily,
          boxesSaved: Math.round(safeNum(r.boxesSaved, 0, 9999, 0)),
          score: Math.round(safeNum(r.score, 0, 100, 0)),
          grade: r.grade,
          time: +safeNum(r.time, 0, 86400, 0).toFixed(1),
          snaps: Math.round(safeNum(r.snaps, 0, 999, 0)),
          vessel: VALID_VESSELS.has(r.vessel) ? r.vessel : 'petrel'
        });
      }
      return clean.slice(0, 5);
    } catch (e) { return []; }
  }

  window.UTRating = {
    rankValue,
    loadAll: loadAllRatings,
    getHistory: loadHistory,
    evaluateChapter(chId, opts) {
      const par = PAR_TIMES[chId] || { parS: 120, parA: 200 };
      const hull = safeNum(opts && opts.hull, 0, 100, 100);
      const snaps = Math.round(safeNum(opts && opts.snaps, 0, 999, 0));
      const time = safeNum(opts && opts.time, 0.1, 86400, 1);
      const vessel = VALID_VESSELS.has(opts && opts.vessel) ? opts.vessel : 'petrel';

      const hullPts = Math.round(hull * 0.4);
      const snapPts = Math.max(0, 30 - snaps * 12);
      const timePts = time <= par.parS
        ? 30
        : time <= par.parA
          ? Math.round(30 - ((time - par.parS) / Math.max(1, par.parA - par.parS)) * 12)
          : Math.max(5, Math.round(18 - (time - par.parA) / 15));
      const score = clamp(hullPts + snapPts + timePts, 0, 100);
      const grade = (score >= 86 && snaps === 0 && hull >= 75) ? 'S' : (score >= 66 ? 'A' : 'B');
      return { grade, score, hull: Math.round(hull), snaps, time: +time.toFixed(1), vessel };
    },
    evaluateShift(opts) {
      const boxesSaved = Math.round(safeNum(opts && opts.boxesSaved, 0, 9999, 0));
      const hull = safeNum(opts && opts.hull, 0, 100, 0);
      const snaps = Math.round(safeNum(opts && opts.snaps, 0, 999, 0));
      const time = safeNum(opts && opts.time, 0.1, 86400, 0.1);
      const eventsSurvived = Math.round(safeNum(opts && opts.eventsSurvived, 0, 999, 0));
      const vessel = VALID_VESSELS.has(opts && opts.vessel) ? opts.vessel : 'petrel';
      const daily = !!(opts && opts.daily);

      const score = clamp(
        Math.round(
          Math.min(60, boxesSaved * 7.5) +
          Math.min(18, time / 15) +
          hull * 0.14 -
          snaps * 7 +
          Math.min(8, eventsSurvived * 2.5)
        ),
        0,
        100
      );
      const grade = (boxesSaved >= 8 && snaps <= 1 && score >= 78)
        ? 'S'
        : (boxesSaved >= 4 && score >= 52 ? 'A' : 'B');
      return {
        grade, score, boxesSaved, hull: Math.round(hull),
        snaps, time: +time.toFixed(1), eventsSurvived, vessel, daily
      };
    },
    saveChapter(chId, res) {
      if (!CHAPTER_IDS.includes(chId)) return null;
      const clean = sanitizeChapterEntry(res);
      if (!clean) return null;
      const data = loadAllRatings();
      const prev = data.chapters[chId];
      const keepNew = !prev ||
        rankValue(clean.grade) > rankValue(prev.grade) ||
        (rankValue(clean.grade) === rankValue(prev.grade) && clean.score >= prev.score);
      if (keepNew) {
        data.chapters[chId] = Object.assign({}, clean, { updatedAt: Date.now() });
        writeAllRatings(data);
      }
      return data.chapters[chId];
    },
    saveShift(res) {
      const clean = sanitizeShiftEntry(res);
      if (!clean) return null;
      const data = loadAllRatings();
      const prev = data.shift;
      const bestScore = Math.max(clean.boxesSaved, prev ? prev.bestScore : 0);
      const bestGrade = (!prev || rankValue(clean.grade) >= rankValue(prev.bestGrade))
        ? clean.grade
        : prev.bestGrade;
      const prevBestRating = prev ? safeNum(prev.bestRatingScore ?? prev.score, 0, 100, 0) : 0;
      const bestRatingScore = Math.max(clean.score, prevBestRating);
      data.shift = Object.assign({}, clean, {
        bestScore,
        bestGrade,
        bestRatingScore,
        updatedAt: Date.now()
      });
      writeAllRatings(data);
      return data.shift;
    },
    recordShiftRun(res) {
      const clean = sanitizeShiftEntry(res);
      if (!clean) return loadHistory();
      const list = loadHistory();
      list.push({
        date: window.UTDaily.todayKey(),
        daily: !!clean.daily,
        boxesSaved: clean.boxesSaved,
        score: clean.score,
        grade: clean.grade,
        time: clean.time,
        snaps: clean.snaps,
        vessel: clean.vessel
      });
      list.sort((a, b) => (b.boxesSaved - a.boxesSaved) || (b.score - a.score) || (b.time - a.time));
      const top5 = list.slice(0, 5);
      try { localStorage.setItem(HISTORY_KEY, JSON.stringify(top5)); } catch (e) {}
      return top5;
    },
    getChapter(chId) { return loadAllRatings().chapters[chId] || null; },
    getShift() { return loadAllRatings().shift || null; },
    getOverallGrade(chaptersObj) {
      const chs = chaptersObj || loadAllRatings().chapters;
      let sum = 0;
      for (const id of CHAPTER_IDS) {
        if (!chs[id] || !VALID_GRADES.has(chs[id].grade)) return null;
        sum += chs[id].score;
      }
      const avg = sum / CHAPTER_IDS.length;
      return avg >= 86 ? 'S' : avg >= 66 ? 'A' : 'B';
    },
    getCampaignSummary(chaptersObj) {
      const chs = chaptersObj || loadAllRatings().chapters;
      let sum = 0, completed = 0;
      for (const id of CHAPTER_IDS) {
        if (chs[id] && VALID_GRADES.has(chs[id].grade)) {
          sum += chs[id].score;
          completed++;
        }
      }
      const grade = completed === CHAPTER_IDS.length
        ? (sum / CHAPTER_IDS.length >= 86 ? 'S' : sum / CHAPTER_IDS.length >= 66 ? 'A' : 'B')
        : null;
      return { completed, total: CHAPTER_IDS.length, grade, avgScore: completed ? Math.round(sum / completed) : 0 };
    }
  };

  /* ================================================================== UTI18n */
  const LANG_KEY = 'undertow.v2.lang';
  const MODES = ['bi', 'zh', 'en'];
  let mode = (() => {
    try {
      const v = localStorage.getItem(LANG_KEY);
      return MODES.includes(v) ? v : 'bi';
    } catch (e) { return 'bi'; }
  })();

  const UI = {
    en: {
      bootMsg: 'Lighting the harbour',
      begin: 'Begin',
      chapters: 'Chapters',
      shift: 'Storm Shift',
      dailyShift: 'Daily Storm',
      dailyTag: 'SEED {d}',
      historyBtn: 'Top 5 Log',
      settingsBtn: 'Settings',
      close: 'Close',
      resume: 'Resume',
      restartChapter: 'Restart chapter',
      quitTitle: 'Quit to title',
      tryAgain: 'Try again',
      nextChapter: 'Next chapter',
      dawnSummary: 'Dawn summary',
      replayChapter: 'Replay chapter',
      titleBtn: 'Title',
      paused: 'PAUSED',
      autoPaused: 'Auto-paused in background (tab hidden)',
      lost: 'LOST',
      shiftOver: 'SHIFT OVER',
      chapterClear: 'CHAPTER CLEAR',
      dawn: 'DAWN',
      hull: 'HULL',
      heat: 'HEAT',
      line: 'LINE',
      kn: 'KN',
      critWarn: 'STRAIN!',
      hook: 'Hook',
      release: 'Release',
      bestTag: 'best {n}',
      bestShift: 'best {n} · {g}',
      vesselLabel: 'ACTIVE TUG',
      torque: 'Torque',
      agility: 'Agility',
      towCap: 'Tow Cap',
      rating: 'RATING',
      score: 'Score',
      hullRemain: 'Hull integrity',
      lineSnaps: 'Line snaps',
      elapsed: 'Time',
      secUnit: 's',
      vesselUsed: 'Vessel',
      boxesSaved: 'Boxes saved',
      eventsSurvived: 'Incidents',
      boxesOnBarge: 'Boxes on barge',
      stowawayHome: 'Stowaway home',
      ferryPassengers: 'Ferry passengers',
      totalSnaps: 'Total snaps',
      totalTime: 'Minutes',
      campaignGrade: 'CAMPAIGN GRADE',
      campaignProgress: 'CAMPAIGN {c}/{t}',
      shiftLabel: 'STORM SHIFT',
      dailyShiftLabel: 'DAILY STORM · {d}',
      penMark: 'PEN',
      medicsMark: 'MEDICS',
      ferryMark: 'ALBATROSS',
      fireMark: 'FIRE',
      keyThrottle: 'Throttle',
      keyRudder: 'Rudder',
      keyBoost: 'Full ahead',
      keyHook: 'Hook / release',
      keyStrafe: 'Thruster (Aegis)',
      keyCannon: 'Water cannon',
      keyHorn: 'Horn',
      keyLang: 'Language',
      keyLook: 'Drag',
      keyLookDesc: 'Look',
      keyPause: 'Pause',
      touchHook: 'HOOK',
      touchBoost: 'BOOST',
      touchHorn: 'HORN',
      touchWater: 'JET',
      chClearSub: '{n} · {t}',
      shiftWhySummary: '{why} · {n} boxes saved',
      objProgress: '{cur} / {max}',
      objGates: 'Run the gates',
      objFlotsam: 'Tow boxes into the pen',
      objFindKnock: 'Find the knocking box',
      objFollowPings: 'Follow the pings',
      objMedics: 'Bring the box to the medics',
      objSlack: 'Keep the line slack',
      objChannel: 'Clear the ferry channel',
      objLaneBoxes: '{n} boxes in the lane',
      objLaneBoxOne: '1 box in the lane',
      objLaneClear: 'Lane clear',
      objLee: 'Keep the Albatross off the breakwater',
      objLeeSub: 'Engines {p}%  ·  {d} m to the rocks',
      objLeeInit: 'Push her north',
      objShift: 'Boxes saved: {n}',
      objShiftLives: 'Lives {n}',
      evFogTitle: 'HARBOUR HAZARD · DENSE FOG',
      evFogSub: 'Visibility dropping — sound horn [H] to ping radar',
      evBuoysTitle: 'HARBOUR HAZARD · BUOY BLACKOUT',
      evBuoysSub: 'Beacons offline — navigate by radar',
      evTwinTitle: 'HARBOUR HAZARD · CHAINED CONTAINERS',
      evTwinSub: 'Twin linked containers drifting — tow carefully',
      evFireTitle: 'HARBOUR HAZARD · CONTAINER FIRE',
      evFireSub: 'Blazing cargo — douse with water jet [R] or close pass',
      evCurrentTitle: 'HARBOUR HAZARD · TIDAL CROSS-CURRENT',
      evCurrentSub: 'Strong harbour surge shifting drift vectors',
      setTitle: 'SETTINGS',
      setMaster: 'Master Volume',
      setEngine: 'Engine Volume',
      setRadio: 'Radio & Cues',
      setQuality: 'Graphics Quality',
      qLow: 'Low',
      qMed: 'Medium',
      qHigh: 'High',
      histTitle: 'TOP 5 SHIFTS',
      histEmpty: 'No completed Storm Shift logs yet.',
      histRow: '#{idx}  {boxes} boxes · {score} pts · {grade} · {vessel}',
      failHull: 'The tug is holed and taking on water.',
      failBoxes: 'Too many boxes on the seabed.',
      failNico: 'The box with Nico in it went under.',
      failChannel: 'The Albatross ran onto a box in the channel.',
      failBreakwater: 'The Albatross went onto the breakwater.',
      failFerryHit: 'The Albatross hit one too many boxes.'
    },
    zh: {
      bootMsg: '正在点亮港湾灯火',
      begin: '开始航行',
      chapters: '章节选择',
      shift: '风暴值班',
      dailyShift: '每日风暴',
      dailyTag: '种子 {d}',
      historyBtn: '航次榜 Top 5',
      settingsBtn: '设置',
      close: '关闭',
      resume: '继续航行',
      restartChapter: '重开本章节',
      quitTitle: '返回主界面',
      tryAgain: '再次尝试',
      nextChapter: '下一章节',
      dawnSummary: '查看破晓总评',
      replayChapter: '重玩本章节',
      titleBtn: '返回主菜单',
      paused: '航行暂停',
      autoPaused: '已自动暂停（标签页转入后台）',
      lost: '救援失败',
      shiftOver: '值班结束',
      chapterClear: '章节完成',
      dawn: '黎明破晓',
      hull: '船体',
      heat: '过热',
      line: '拖缆',
      kn: '节',
      critWarn: '即将断缆!',
      hook: '挂缆',
      release: '解缆',
      bestTag: '最高 {n}',
      bestShift: '最高 {n} · {g}级',
      vesselLabel: '出港拖船配置',
      torque: '推力扭矩',
      agility: '舵效敏捷',
      towCap: '拖缆承重',
      rating: '综合评级',
      score: '综合评分',
      hullRemain: '剩余耐久',
      lineSnaps: '断缆次数',
      elapsed: '救援耗时',
      secUnit: '秒',
      vesselUsed: '执勤拖船',
      boxesSaved: '回收货柜',
      eventsSurvived: '突发事件',
      boxesOnBarge: '驳船装载',
      stowawayHome: '获救少年',
      ferryPassengers: '渡轮乘客',
      totalSnaps: '累计断缆',
      totalTime: '总耗时(分)',
      campaignGrade: '战役总评',
      campaignProgress: '进度 {c}/{t} 章',
      shiftLabel: '风暴值班 · 无尽模式',
      dailyShiftLabel: '每日风暴 · {d}',
      penMark: '打捞围栏',
      medicsMark: '医疗码头',
      ferryMark: '信天翁号',
      fireMark: '起火',
      keyThrottle: '推力进退',
      keyRudder: '操舵转向',
      keyBoost: '全速加压',
      keyHook: '挂缆 / 解缆',
      keyStrafe: '侧推横移(神盾)',
      keyCannon: '消防水炮',
      keyHorn: '鸣笛',
      keyLang: '语言切换',
      keyLook: '拖拽',
      keyLookDesc: '环顾视角',
      keyPause: '暂停',
      touchHook: '挂缆',
      touchBoost: '加速',
      touchHorn: '鸣笛',
      touchWater: '水炮',
      chClearSub: '{n} · {t}',
      shiftWhySummary: '{why} · 累计救回 {n} 个集装箱',
      objProgress: '{cur} / {max}',
      objGates: '穿越领航浮标门',
      objFlotsam: '将漂流货柜拖入打捞围栏',
      objFindKnock: '寻找发出敲击声的货柜',
      objFollowPings: '跟随水听声纳脉冲定位',
      objMedics: '将货柜拖往医疗浮码头',
      objSlack: '控制油门防止拖缆过载',
      objChannel: '清理渡轮主航道',
      objLaneBoxes: '航道内剩余 {n} 个货柜',
      objLaneBoxOne: '航道内剩余 1 个货柜',
      objLaneClear: '航道已清空',
      objLee: '顶住信天翁号，别让它撞上防波堤',
      objLeeSub: '主机恢复 {p}%  ·  距礁石 {d} 米',
      objLeeInit: '顶住南侧船舷向北推',
      objShift: '已回收货柜：{n}',
      objShiftLives: '容错次数 {n}',
      evFogTitle: '港口突发 · 浓雾锁港',
      evFogSub: '能见度骤降 — 鸣笛 [H] 触发雷达脉冲',
      evBuoysTitle: '港口突发 · 航标灯熄灭',
      evBuoysSub: '航道灯塔断电 — 依靠雷达导航',
      evTwinTitle: '港口突发 · 双箱连锁漂流',
      evTwinSub: '两箱铁链缠绕 — 注意拖曳载荷',
      evFireTitle: '港口突发 · 货柜起火',
      evFireSub: '危化货柜起火 — 消防水炮 [R] 或贴近压制',
      evCurrentTitle: '港口突发 · 潮汐强横流',
      evCurrentSub: '港区水流转向增强 — 注意修舵抗漂',
      setTitle: '系统设置',
      setMaster: '主音量',
      setEngine: '主机引擎音量',
      setRadio: '电台与信号音',
      setQuality: '画面画质档位',
      qLow: '低',
      qMed: '中',
      qHigh: '高',
      histTitle: '历史前五航次',
      histEmpty: '暂无风暴值班航次记录。',
      histRow: '#{idx}  {boxes}箱 · {score}分 · {grade}级 · {vessel}',
      failHull: '拖船船体破损严重，正在进水下沉。',
      failBoxes: '太多集装箱沉入海底，港口封航失败。',
      failNico: '困着尼科的集装箱沉入了海底。',
      failChannel: '信天翁号撞上了航道中残留的集装箱。',
      failBreakwater: '信天翁号搁浅撞上了防波堤。',
      failFerryHit: '信天翁号撞击货柜次数过多。'
    }
  };

  const CHAPTERS_I18N = {
    castoff: { en: 'Cast Off', zh: '启航试舵' },
    flotsam: { en: 'Flotsam', zh: '港湾打捞' },
    knock: { en: 'Knocking', zh: '舱内敲击' },
    channel: { en: 'The Channel', zh: '清理航道' },
    lee: { en: 'Lee Shore', zh: '背风险岸' }
  };

  const SPEAKERS = {
    HARBOUR: { en: 'HARBOUR', zh: '港务调度' },
    NICO: { en: 'NICO', zh: '尼科' },
    ALBATROSS: { en: 'ALBATROSS', zh: '信天翁号' }
  };

  const CARGO = [
    { en: 'Two thousand rubber ducks. Of course it is.', zh: '两千只橡皮鸭。果真什么奇葩货物都有。' },
    { en: 'Frozen prawns. Smells like it, too.', zh: '冷冻对虾。隔着几海里都能闻到味。' },
    { en: 'Somebody ordered a grand piano.', zh: '有人订了一架三角钢琴，希望没进水。' },
    { en: 'Tractor tyres. Forty of them.', zh: '四十条拖拉机轮胎，怪不得这么沉。' },
    { en: 'Office chairs. Four hundred office chairs.', zh: '四百把办公转椅。' },
    { en: 'Wedding dresses, bound for the islands.', zh: '运往离岛的婚纱礼服。' },
    { en: 'Bicycle frames. Somebody will be happy.', zh: '一批自行车架，收货人会感激你的。' },
    { en: 'Coffee beans. Imogen says keep that one dry.', zh: '咖啡豆。伊莫金特意嘱咐别让它受潮。' },
    { en: 'Garden gnomes. I am not joking.', zh: '一整柜花园小矮人雕像，真没开玩笑。' },
    { en: 'Medical saline. That one matters.', zh: '医用生理盐水。这箱可太关键了。' },
    { en: 'Christmas lights in November.', zh: '十一月就运来的圣诞彩灯。' },
    { en: 'School desks for the north shore.', zh: '送往北岸小学的课桌椅。' }
  ];

  const LINES = {
    snap: [
      { en: 'Line’s parted! Ease off and hook her again.', zh: '拖缆断了！松一松油门再重新挂缆。' },
      { en: 'You snapped it. Gentler this time.', zh: '缆绳崩断了，这次推力温和些。' },
      { en: 'Line gone. Throttle down when it sings.', zh: '断缆了！听到钢缆尖啸记得收油。' }
    ],
    sink: [
      { en: 'We lost one. It went straight down.', zh: '沉了一箱，直接没入海底了。' },
      { en: 'Box gone. That’s money on the seabed.', zh: '货柜沉没了，损失全喂鱼了。' },
      { en: 'Another one sank.', zh: '又一个集装箱沉下去了。' }
    ],
    bounds: {
      en: 'Captain, you’re outside the harbour. Come back in.',
      zh: '船长，你已经驶出港界了，立刻掉头返航！'
    },
    castoffIntro1: {
      en: 'Harbour Control calling. The Meridian Ash rolled off the breakwater and dropped her deck stack.',
      zh: '港务台呼叫：子午线号在防波堤外侧倾，甲板集装箱全部滑落入海。'
    },
    castoffIntro2: {
      en: 'Boxes are drifting in on the tide. Slip your lines and run the yellow gates, let me see you still steer.',
      zh: '货柜正随涨潮漂进港内。解缆出泊，先穿过那三组黄色航标门热热舵感。'
    },
    castoffDone: {
      en: 'Still got it. The spill is east of the barge. Let’s go fishing.',
      zh: '舵感宝刀未老。落水货柜就在打捞驳船东侧，准备开工打捞！'
    },
    flotsamIntro1: {
      en: 'Hook gear is live. Get a line on a box and drag it into the barrel pen by the salvage barge.',
      zh: '绞盘挂钩已就绪。靠近货柜挂上拖缆，将它们拖进驳船旁的浮筒围栏。'
    },
    flotsamIntro2: {
      en: 'The crane will do the rest. Mind your speed, a snapped line goes nowhere.',
      zh: '吊机自会起吊。留意拖缆张力表，崩断了可就前功尽弃。'
    },
    flotsamHooked: {
      en: 'That’s a line. Easy on the throttle when it starts to sing.',
      zh: '挂稳了！钢缆绷紧预警时记得及时减油。'
    },
    flotsamSunk: {
      en: 'That one’s gone. Plenty more out there.',
      zh: '那箱沉了，外海还有不少漂浮货柜。'
    },
    flotsamDone: {
      en: 'That’s three on the barge. Wait… do you hear that?',
      zh: '三箱顺利上船。等一下……你听见什么声音了吗？'
    },
    knockIntro1: {
      en: 'The hydrophone is picking up knocking. Three short, three long, three short.',
      zh: '水听器捕捉到求救敲击声！三短、三长、三短——是 SOS！'
    },
    knockIntro2: {
      en: 'Someone is inside one of those boxes. Follow the pings, they get louder when you’re close.',
      zh: '有人被困在货柜里！顺着声纳脉冲靠近，距离越近信号越响。'
    },
    knockNicoFound: {
      en: 'Hello? Is someone there? The water’s coming in at the doors—',
      zh: '有人吗？外面有人吗？海水从门缝里灌进来了——'
    },
    knockFoundHarbour: {
      en: 'Easy, easy. That box can’t take a hard pull. Bring it to the medic pontoon by the quay.',
      zh: '慢点慢点！这只货柜经不起猛拽，轻拉着拖去码头旁的医疗浮桥。'
    },
    knockWrong: {
      en: 'Not that one. Listen for the knocking.',
      zh: '不是这箱。静下心听水听器的敲击声。'
    },
    knockRescuedHarbour: {
      en: 'Medics have the doors open… we’ve got him. A kid, frozen half to death, but breathing.',
      zh: '医护人员撬开柜门了……救出来了！是个半冻僵的孩子，还有呼吸！'
    },
    knockRescuedNico: {
      en: 'Thank you. Thank you. I’m Nico.',
      zh: '谢谢你……谢谢！我叫尼科。'
    },
    channelAlbatross1: {
      en: 'Harbour, Albatross. Inbound with three hundred souls, ETA four minutes.',
      zh: '港务台，这里是信天翁号渡轮。载客三百人进港，预计四分钟后抵达。'
    },
    channelHarbour1: {
      en: 'Five boxes are sitting in her channel. Drag them out of the lane, anywhere outside the buoys.',
      zh: '航道里横着五个漂流货柜！趁渡轮进港前，把它们全部拖出浮标线外。'
    },
    channelWarn60: {
      en: 'Albatross, one minute out. I can see the breakwater light.',
      zh: '信天翁号报告：还有一分钟进航道，我已看到防波堤灯塔。'
    },
    channelOneLeft: {
      en: 'One left in the lane!',
      zh: '航道里只剩最后一个货柜了！'
    },
    channelDoneHarbour: {
      en: 'Channel’s clear. Albatross, you’re good to come in.',
      zh: '航道清空！信天翁号，可以安全进港。'
    },
    channelDoneFerry: {
      en: 'Thank you, little tug. We owe you a pint.',
      zh: '多谢你，小拖船！回头请你们喝一杯。'
    },
    leeAlbatross: {
      en: 'Harbour, Albatross! Total blackout. No engines, no steering!',
      zh: '港务台！信天翁号全船断电！主机熄火，舵机完全失灵！'
    },
    leeHarbour: {
      en: 'She’s being set onto the breakwater. Get your bow on her south side and push!',
      zh: '风浪正把她推向防波堤！用船首抵住她的南侧船舷死命顶住！'
    },
    leeR1: {
      en: 'Chief has one generator turning over. Keep her off!',
      zh: '轮机长刚盘活一台发电机！再顶一会儿，别让她触礁！'
    },
    leeR2: {
      en: 'Gust coming through. Lean on her, full power!',
      zh: '强阵风袭来！全功率顶紧船舷！'
    },
    leeDoneFerry: {
      en: 'We have power! Steering answers! You beautiful little boat.',
      zh: '恢复供电了！舵效响应正常！你真是一艘了不起的好拖船！'
    },
    leeDoneHarbour: {
      en: 'That’s the night. Nico’s asking for the captain who found him. Bring her home.',
      zh: '今夜化险为夷了。尼科还在码头等着见救他的船长，返航回家吧。'
    },
    shiftIntro: {
      en: 'The Ash is still shedding boxes. Pen them, keep the channel clear. Ferry every two minutes.',
      zh: '子午线号仍在散落货柜！打捞入栏、保持航道畅通，渡轮每两分钟进港一次。'
    },
    shiftFerryIn: {
      en: 'Albatross inbound. Keep that lane clear!',
      zh: '信天翁号进港中，务必保持主航道畅通！'
    },
    shiftFerryHit: {
      en: 'We hit something! That lane was supposed to be clear!',
      zh: '我们撞到货柜了！航道不是说好清空的吗！'
    },
    shiftPenCleared: {
      en: 'Penned. That’s out of her way too.',
      zh: '顺利入栏，航道又安全了一分。'
    },
    evFogStart: {
      en: 'Dense sea fog rolling across the apron! Sound your horn [H] to boost radar echoes.',
      zh: '强海雾骤然笼罩港湾！鸣笛 [H] 可发送声纳脉冲点亮雷达回波。'
    },
    evFogEnd: {
      en: 'Wind’s tearing the fog bank apart. Visual range returning.',
      zh: '阵风正吹散浓雾，港湾能见度逐步恢复。'
    },
    evBuoysStart: {
      en: 'Substation trip! Channel buoys and lighthouse are dark — rely on your radar screen!',
      zh: '岸电变电站跳闸！航道浮标灯与灯塔全部熄灭，请紧盯雷达导航！'
    },
    evBuoysEnd: {
      en: 'Backup grid online. Channel beacons and breakwater light restored.',
      zh: '备用电网合闸！航道浮标与防波堤灯塔重新点亮。'
    },
    evTwinStart: {
      en: 'Two containers fouled together by mooring chain! Watch your hawser load when towing.',
      zh: '两只集装箱被系泊铁链缠在一起漂来了！拖拽双箱时注意控制张力。'
    },
    evTwinClear: {
      en: 'Chained pair broken and hauled clear. Good seamanship!',
      zh: '连锁双箱已拆解脱险，漂亮的操船技术！'
    },
    evFireStart: {
      en: 'Chemical container burning! Fire water cannon [R] or tow it straight into the pen!',
      zh: '危化货柜甲板起火！使用水炮 [R] 压制火势或迅速拖入围栏！'
    },
    evFireOut: {
      en: 'Container fire extinguished! Hull crew reports +15% salvage bonus.',
      zh: '火势已成功扑灭！抢险小队传回消息：船体修复 +15%。'
    },
    evCurrentStart: {
      en: 'Tidal cross-current surging through the harbour! Compensate with rudder or thrusters.',
      zh: '港区潮汐强横流来袭！注意观察雷达流向箭头及时修正航向。'
    },
    evCurrentEnd: {
      en: 'Tidal surge subsiding. Harbour drift stabilizing.',
      zh: '潮汐横流正在减弱，港区水流恢复平稳。'
    }
  };

  function getMode() { return mode; }
  function setMode(m) {
    if (!MODES.includes(m)) return;
    mode = m;
    try { localStorage.setItem(LANG_KEY, m); } catch (e) {}
  }
  function cycleMode() {
    const next = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
    setMode(next);
    return next;
  }
  function uiLang() { return mode === 'en' ? 'en' : 'zh'; }

  function t(key, params) {
    const dict = UI[uiLang()] || UI.en;
    let s = dict[key] !== undefined ? dict[key] : (UI.en[key] !== undefined ? UI.en[key] : key);
    if (params) {
      for (const k in params) s = s.replaceAll('{' + k + '}', String(params[k]));
    }
    return s;
  }

  function fmtSec(n) {
    return (+n).toFixed(1) + t('secUnit');
  }

  function speaker(k) {
    const e = SPEAKERS[k];
    if (!e) return k;
    return mode === 'en' ? e.en : mode === 'zh' ? e.zh : (e.zh + ' · ' + e.en);
  }

  function radio(entry) {
    if (!entry) return { primary: '', secondary: '' };
    if (mode === 'en') return { primary: entry.en, secondary: '' };
    if (mode === 'zh') return { primary: entry.zh, secondary: '' };
    return { primary: entry.zh, secondary: entry.en };
  }

  function chapterTitle(id) {
    const c = CHAPTERS_I18N[id];
    if (!c) return id;
    return mode === 'en' ? c.en : mode === 'zh' ? c.zh : (c.zh + ' · ' + c.en);
  }

  window.UTI18n = {
    MODES,
    getMode,
    setMode,
    cycleMode,
    uiLang,
    t,
    fmtSec,
    speaker,
    radio,
    chapterTitle,
    CARGO,
    LINES
  };
})();
