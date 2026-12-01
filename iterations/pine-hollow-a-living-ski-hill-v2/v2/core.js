// v2/core.js -- Pure V2 state, i18n dictionaries, presets, storage, adaptive quality, and camera/postcard helpers.
// Loaded both by index.html (via globalThis.SH_V2) and by Node tests (via module.exports).
(function (root) {
  'use strict';

  const STORAGE_KEY = 'pinehollow.v2.settings';

  const TOD_PRESETS = {
    auto:   { key: 'auto',   tod: null,  labelKey: 'todAuto' },
    dawn:   { key: 'dawn',   tod: 0.055, labelKey: 'todDawn' },
    noon:   { key: 'noon',   tod: 0.380, labelKey: 'todNoon' },
    golden: { key: 'golden', tod: 0.635, labelKey: 'todGolden' },
    night:  { key: 'night',  tod: 0.860, labelKey: 'todNight' }
  };

  const SNOW_PRESETS = {
    clear:    { key: 'clear',    frac: 0.00, speedMul: 0.65, labelKey: 'snowClear' },
    light:    { key: 'light',    frac: 0.25, speedMul: 0.85, labelKey: 'snowLight' },
    steady:   { key: 'steady',   frac: 0.44, speedMul: 1.00, labelKey: 'snowSteady' },
    blizzard: { key: 'blizzard', frac: 1.00, speedMul: 1.45, labelKey: 'snowBlizzard' }
  };

  const RESIDENT_KEYS = ['bea', 'tom', 'rosa', 'nils', 'gus', 'june', 'pip'];

  const I18N = {
    en: {
      pageTitle: 'Pine Hollow - a living ski hill',
      resortName: 'Pine Hollow',
      resortSub: 'a living ski hill',
      loadingTitle: 'Pine Hollow',
      loadingSub: 'Preparing slopes, chairlift & snow shaders...',
      fpsUnit: 'fps',
      soundPrompt: 'Click anywhere for sound',
      soundOn: 'Sound on',
      soundOff: 'Sound off',
      replay: 'REPLAY',
      webglLost1: 'The 3D view was lost (WebGL context lost).',
      webglLost2: 'Reload the page to bring the hill back. If it keeps happening, restart the browser.',
      langBtn: '中文',
      langTooltip: 'Switch language (EN / 中文)',
      dockTitle: 'Hill Atmosphere',
      dockCollapse: 'Hide controls',
      dockExpand: 'Atmosphere',
      todLabel: 'Time of Day',
      todAuto: 'Auto',
      todDawn: 'Dawn',
      todNoon: 'Noon',
      todGolden: 'Golden',
      todNight: 'Night Lights',
      snowLabel: 'Snowfall',
      snowClear: 'Clear',
      snowLight: 'Light',
      snowSteady: 'Steady',
      snowBlizzard: 'Blizzard',
      directorAuto: 'Auto Director',
      directorFollowing: 'Following',
      exitFollow: 'Return to Director',
      followHint: 'Scroll to zoom · Drag or Esc to release',
      postcardBtn: 'Postcard',
      postcardTooltip: 'Export Tilt-Shift Ski Postcard PNG',
      postcardSaved: 'Ski postcard PNG saved!',
      postcardFail: 'Could not export postcard image.',
      postcardStamp: 'PINE HOLLOW SKI RESORT · ELEV 1,840M',
      rosterBtn: 'Residents',
      rosterTooltip: 'Resident Skier Roster & Follow-Cam',
      rosterTitle: 'Hill Regulars',
      rosterSubtitle: 'Click any resident to follow with camera',
      followBtn: 'Follow',
      followingBtn: 'Tracking',
      qualityHigh: 'HQ',
      qualityBalanced: 'BAL',
      qualityEco: 'ECO',
      runNames: {
        main: 'Blue Jay',
        mogul: 'Thunder Bumps',
        park: 'Kicker Lane',
        school: 'Bunny Meadow'
      },
      regNames: {
        bea: 'Bea',
        tom: 'Old Tom',
        rosa: 'Rosa',
        nils: 'Nils',
        gus: 'Gus',
        june: 'June',
        pip: 'Pip'
      },
      regRoles: {
        bea: 'Ski Patrol',
        tom: '1987 Legend',
        rosa: 'Park Boarder',
        nils: 'Eager Novice',
        gus: 'All-Mountain',
        june: 'All-Mountain',
        pip: 'Ski School'
      },
      stateLabels: {
        ski: 'Skiing',
        fall: 'Tumbling',
        air: 'Big Air',
        respond: 'Responding',
        assist: 'Assisting',
        travel: 'Walking',
        timer: 'At Lodge',
        queue: 'In Queue',
        toLoad: 'Boarding',
        ride: 'On Chairlift',
        offload: 'Unloading',
        carpet: 'Magic Carpet',
        waitFor: 'Waiting',
        lineup: 'Ski School',
        post: 'On Duty',
        sledder: 'Sledding',
        builder: 'Snowman'
      },
      captions: {
        wipeout: 'Wipe-out on {run}',
        jump: '{rider} hits the kicker',
        riderSkier: 'Skier',
        riderBoarder: 'Snowboarder',
        chairPair: 'Two friends share a chair',
        unloadHelp: 'A helping hand at the top',
        moguls: 'Through the bumps on {run}',
        patrol: 'Ski patrol checks in',
        firstRunLineup: 'Ski school: first turns on {run}',
        firstRunTumble: 'First run, first tumble',
        snowmanDone: 'The snowman is finished',
        snowmanRoll: 'Rolling a snowman',
        snowcat: 'Snowcat laying fresh corduroy',
        cocoa: 'Hot chocolate stop',
        deck: 'Sun deck at the lodge',
        loading: 'Loading the Pine Hollow quad',
        followRun: '{who} on {run}',
        followAnon: 'Top to bottom',
        regular: 'Catching up with {who}',
        replay: 'Replay'
      }
    },
    zh: {
      pageTitle: '松谷雪场 - 生机勃勃的滑雪山谷',
      resortName: '松谷雪场',
      resortSub: '生机勃勃的滑雪山谷',
      loadingTitle: '松谷雪场',
      loadingSub: '正在编译雪地着色器与初始化索道...',
      fpsUnit: '帧/秒',
      soundPrompt: '点击任意处开启音效',
      soundOn: '音效已开',
      soundOff: '音效静音',
      replay: '精彩回放',
      webglLost1: '3D 画面已中断（WebGL 上下文丢失）。',
      webglLost2: '请刷新页面恢复雪场；若频繁发生，请重启浏览器。',
      langBtn: 'EN',
      langTooltip: '切换语言 (中文 / EN)',
      dockTitle: '雪山气象台',
      dockCollapse: '收起面板',
      dockExpand: '气象控制',
      todLabel: '时段光照',
      todAuto: '昼夜循环',
      todDawn: '拂晓',
      todNoon: '正午',
      todGolden: '金辉',
      todNight: '夜场灯光',
      snowLabel: '降雪密度',
      snowClear: '晴朗',
      snowLight: '微雪',
      snowSteady: '飘雪',
      snowBlizzard: '鹅毛大雪',
      directorAuto: '自动导演',
      directorFollowing: '正在跟随',
      exitFollow: '返回导演视角',
      followHint: '滚轮缩放 · 拖拽或按 Esc 解除跟随',
      postcardBtn: '明信片',
      postcardTooltip: '一键导出移轴滑雪明信片 PNG',
      postcardSaved: '松谷明信片 PNG 已保存！',
      postcardFail: '明信片导出失败，请重试。',
      postcardStamp: '松谷滑雪度假村 · 海拔 1,840米',
      rosterBtn: '雪场熟面孔',
      rosterTooltip: '常驻滑雪者名录与跟随镜头',
      rosterTitle: '常驻雪友名录',
      rosterSubtitle: '点击任意角色切换专属跟随镜头',
      followBtn: '跟随',
      followingBtn: '跟随中',
      qualityHigh: '高画质',
      qualityBalanced: '均衡',
      qualityEco: '省电',
      runNames: {
        main: '蓝松鸦道',
        mogul: '雷鸣猫跳道',
        park: '飞包公园道',
        school: '新手草原道'
      },
      regNames: {
        bea: '贝娅',
        tom: '老汤姆',
        rosa: '罗莎',
        nils: '尼尔斯',
        gus: '格斯',
        june: '琼',
        pip: '皮普'
      },
      regRoles: {
        bea: '雪场巡逻员',
        tom: '1987复古老将',
        rosa: '公园单板高手',
        nils: '快乐新手',
        gus: '全山双板客',
        june: '全山双板客',
        pip: '滑雪学校学员'
      },
      stateLabels: {
        ski: '滑行中',
        fall: '摔跤翻滚',
        air: '腾空飞跃',
        respond: '赶往救援',
        assist: '巡逻照护',
        travel: '雪地步行',
        timer: '木屋小憩',
        queue: '排队候车',
        toLoad: '准备上缆车',
        ride: '乘坐缆车',
        offload: '缆车下站',
        carpet: '魔毯上行',
        waitFor: '等候同伴',
        lineup: '教学列队',
        post: '岗亭值守',
        sledder: '滑雪橇',
        builder: '堆雪人'
      },
      captions: {
        wipeout: '{run} 发生惊险摔跤',
        jump: '{rider} 飞跃跳台',
        riderSkier: '双板滑手',
        riderBoarder: '单板滑手',
        chairPair: '两位好友同乘缆车',
        unloadHelp: '山顶下站台暖心搀扶',
        moguls: '穿梭 {run} 的连续雪包',
        patrol: '雪地巡逻员赶来照应',
        firstRunLineup: '滑雪学校：{run} 的第一堂转弯课',
        firstRunTumble: '人生首滑，难免一摔',
        snowmanDone: '大雪人终于堆好啦',
        snowmanRoll: '孩子们正在滚雪球',
        snowcat: '压雪车正在平整出新鲜雪道纹',
        cocoa: '来一杯热可可暖暖身',
        deck: '木屋阳光露台小聚',
        loading: '松谷四人吊椅站台登车中',
        followRun: '{who} 畅滑 {run}',
        followAnon: '山顶直下全程',
        regular: '镜头追寻 {who} 的身影',
        replay: '慢动作回放'
      }
    }
  };

  function getLang(lang) {
    return lang === 'zh' ? 'zh' : 'en';
  }

  function t(lang, key) {
    const dict = I18N[getLang(lang)];
    return dict[key] !== undefined ? dict[key] : (I18N.en[key] !== undefined ? I18N.en[key] : key);
  }

  function formatRegularName(key, lang, fallback) {
    const dict = I18N[getLang(lang)];
    return (dict.regNames && dict.regNames[key]) || fallback || key;
  }

  function formatRegularLine(p, lang) {
    if (!p || !p.reg) return '';
    const g = p.reg;
    const isZh = getLang(lang) === 'zh';
    const assists = Number.isFinite(g.assists) ? g.assists : 0;
    const laps = Number.isFinite(g.laps) ? g.laps : 0;
    const best = Number.isFinite(g.best) ? g.best : 0;
    const level = Number.isFinite(g.level) ? g.level : 1;
    const falls = Number.isFinite(g.falls) ? g.falls : 0;
    const chairs = Number.isFinite(g.chairs) ? g.chairs : 0;
    const clean = Number.isFinite(g.clean) ? g.clean : 0;
    const partnerName = p.partner && p.partner.reg ? formatRegularName(p.partner.reg.key, lang, p.partner.reg.name) : '';

    if (isZh) {
      switch (g.key) {
        case 'bea': return '雪地巡逻员 · 今日救援 ' + assists + ' 次';
        case 'tom': return '第 ' + (laps + 1) + ' 趟 · 1987年款雪服依旧拉风';
        case 'rosa': return best ? '曾完成 ' + (best * 360) + '° · 冲击 ' + (level * 360) + '°' : '准备挑战 ' + (level * 360) + '° 旋转';
        case 'nils': return falls ? '第 ' + falls + ' 次摔跤 · 依然乐呵呵' : '初次双板试滑';
        case 'gus':
        case 'june': return '与 ' + partnerName + ' 同乘缆车 ' + chairs + ' 次';
        case 'pip': return '滑雪学校 · 安全完滑 ' + clean + ' 趟';
      }
      return '';
    }

    switch (g.key) {
      case 'bea': return 'ski patrol, ' + assists + (assists === 1 ? ' rescue' : ' rescues') + ' today';
      case 'tom': return 'lap ' + (laps + 1) + ', same suit since 1987';
      case 'rosa': return best ? 'landed a ' + (best * 360) + ', going for ' + (level * 360) : 'going for a ' + (level * 360);
      case 'nils': return falls ? 'tumble no. ' + falls + ', still smiling' : 'first day on skis';
      case 'gus':
      case 'june': return chairs + (chairs === 1 ? ' chair' : ' chairs') + ' with ' + partnerName;
      case 'pip': return 'ski school, ' + clean + (clean === 1 ? ' clean run' : ' clean runs');
    }
    return '';
  }

  function formatCaption(shot, lang) {
    if (!shot) return '';
    const dict = I18N[getLang(lang)];
    const caps = dict.captions;
    if (shot.captionKey && caps[shot.captionKey]) {
      let str = caps[shot.captionKey];
      const args = shot.captionArgs || {};
      if (args.run) {
        const runName = (dict.runNames && dict.runNames[args.run]) || args.run;
        str = str.replace('{run}', runName);
      }
      if (args.riderKind) {
        const rider = args.riderKind === 'board' ? caps.riderBoarder : caps.riderSkier;
        str = str.replace('{rider}', rider);
      }
      if (args.regKey) {
        str = str.replace('{who}', formatRegularName(args.regKey, lang, args.regName));
      } else if (args.anon) {
        str = str.replace('{who}', caps.followAnon);
      }
      return str;
    }
    if (shot === 'replay' || shot.caption === 'Replay') return caps.replay;
    return shot.caption || '';
  }

  function defaultSettings() {
    return {
      lang: 'en',
      todPreset: 'auto',
      todCustom: null,
      snowPreset: 'steady',
      dockOpen: true,
      rosterOpen: false
    };
  }

  function sanitizeSettings(raw) {
    const def = defaultSettings();
    if (!raw || typeof raw !== 'object') return def;
    const out = defaultSettings();
    if (raw.lang === 'en' || raw.lang === 'zh') out.lang = raw.lang;
    if (raw.todPreset && Object.prototype.hasOwnProperty.call(TOD_PRESETS, raw.todPreset)) {
      out.todPreset = raw.todPreset;
    }
    if (typeof raw.todCustom === 'number' && Number.isFinite(raw.todCustom)) {
      out.todCustom = ((raw.todCustom % 1) + 1) % 1;
    }
    if (raw.snowPreset && Object.prototype.hasOwnProperty.call(SNOW_PRESETS, raw.snowPreset)) {
      out.snowPreset = raw.snowPreset;
    }
    if (typeof raw.dockOpen === 'boolean') out.dockOpen = raw.dockOpen;
    if (typeof raw.rosterOpen === 'boolean') out.rosterOpen = raw.rosterOpen;
    return out;
  }

  function loadSettings(storage) {
    try {
      const store = storage || (typeof globalThis !== 'undefined' && globalThis.localStorage);
      if (!store || typeof store.getItem !== 'function') return defaultSettings();
      const raw = store.getItem(STORAGE_KEY);
      if (!raw) return defaultSettings();
      return sanitizeSettings(JSON.parse(raw));
    } catch (_) {
      return defaultSettings();
    }
  }

  function saveSettings(settings, storage) {
    try {
      const store = storage || (typeof globalThis !== 'undefined' && globalThis.localStorage);
      if (!store || typeof store.setItem !== 'function') return false;
      store.setItem(STORAGE_KEY, JSON.stringify(sanitizeSettings(settings)));
      return true;
    } catch (_) {
      return false;
    }
  }

  // Shortest-arc circular step on [0, 1) for smooth Time-of-Day preset transitions.
  function stepTodTransition(current, target, dt, speed) {
    const cur = ((current % 1) + 1) % 1;
    const tgt = ((target % 1) + 1) % 1;
    let diff = tgt - cur;
    if (diff > 0.5) diff -= 1;
    if (diff < -0.5) diff += 1;
    const step = Math.min(1, Math.max(0, dt) * (speed || 3.5));
    if (Math.abs(diff) < 0.0005) return { value: tgt, done: true };
    return { value: (((cur + diff * step) % 1) + 1) % 1, done: false };
  }

  // Compute damped follow-cam view toward target person.
  function computeFollowView(view, target, dt) {
    if (!target) return view;
    const k = Math.min(1, Math.max(0, dt) * 6.5);
    const ty = (Number.isFinite(target.y) ? target.y : 0) + 0.9;
    return {
      x: view.x + (target.x - view.x) * k,
      y: view.y + (ty - view.y) * k,
      z: view.z + (target.z - view.z) * k,
      h: Math.max(8, Math.min(64, view.h))
    };
  }

  // Adaptive quality controller: prevents oscillation with hysteresis windows.
  function createQualityController() {
    const TIERS = {
      high:     { key: 'high',     dprScale: 1.00, postEnabled: true,  blurScale: 1.00, labelKey: 'qualityHigh' },
      balanced: { key: 'balanced', dprScale: 0.80, postEnabled: true,  blurScale: 0.72, labelKey: 'qualityBalanced' },
      eco:      { key: 'eco',      dprScale: 0.65, postEnabled: false, blurScale: 0.50, labelKey: 'qualityEco' }
    };
    const ORDER = ['high', 'balanced', 'eco'];
    let idx = 0;
    let lowStreak = 0;
    let highStreak = 0;

    return {
      get tier() { return TIERS[ORDER[idx]]; },
      recordWindow(fps) {
        if (!Number.isFinite(fps) || fps <= 0) return { changed: false, tier: this.tier };
        const prev = idx;
        if (fps < 26) {
          lowStreak++;
          highStreak = 0;
          if (lowStreak >= 2 && idx < ORDER.length - 1) {
            idx++;
            lowStreak = 0;
          }
        } else if (fps >= 52) {
          highStreak++;
          lowStreak = 0;
          if (highStreak >= 4 && idx > 0) {
            idx--;
            highStreak = 0;
          }
        } else {
          lowStreak = 0;
          highStreak = 0;
        }
        return { changed: idx !== prev, tier: this.tier };
      },
      reset() { idx = 0; lowStreak = 0; highStreak = 0; }
    };
  }

  function formatPostcardMeta(opts) {
    const lang = getLang(opts && opts.lang);
    const todKey = (opts && opts.todPreset && TOD_PRESETS[opts.todPreset]) ? opts.todPreset : 'auto';
    const snowKey = (opts && opts.snowPreset && SNOW_PRESETS[opts.snowPreset]) ? opts.snowPreset : 'steady';
    const todLabel = t(lang, TOD_PRESETS[todKey].labelKey);
    const snowLabel = t(lang, SNOW_PRESETS[snowKey].labelKey);
    const title = t(lang, 'resortName');
    const stamp = t(lang, 'postcardStamp');
    const followKey = opts && opts.followRegKey;
    const followLabel = followKey ? (t(lang, 'directorFollowing') + ': ' + formatRegularName(followKey, lang)) : '';
    const subtitle = [todLabel, snowLabel, followLabel].filter(Boolean).join(' · ');
    const safeTod = todKey.replace(/[^a-z0-9_-]/gi, '');
    return {
      title: title,
      subtitle: subtitle,
      stamp: stamp,
      filename: 'pine-hollow-postcard-' + safeTod + '.png'
    };
  }

  const V2 = {
    STORAGE_KEY: STORAGE_KEY,
    TOD_PRESETS: TOD_PRESETS,
    SNOW_PRESETS: SNOW_PRESETS,
    RESIDENT_KEYS: RESIDENT_KEYS,
    I18N: I18N,
    getLang: getLang,
    t: t,
    formatRegularName: formatRegularName,
    formatRegularLine: formatRegularLine,
    formatCaption: formatCaption,
    defaultSettings: defaultSettings,
    sanitizeSettings: sanitizeSettings,
    loadSettings: loadSettings,
    saveSettings: saveSettings,
    stepTodTransition: stepTodTransition,
    computeFollowView: computeFollowView,
    createQualityController: createQualityController,
    formatPostcardMeta: formatPostcardMeta
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = V2;
  }
  if (root) {
    root.SH_V2 = V2;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
