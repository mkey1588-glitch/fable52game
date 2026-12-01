/* =====================================================================
   THE TALLOW DEEP V2 — COMPLETE BILINGUAL I18N (简体中文 / English)
   Covers all UI strings, game entities, Gothic lore notes, endings,
   captions, controls, onboarding, daily omens, and statistics.
   ===================================================================== */
import { SETTINGS, saveSettings, roman, ordinal, fmtTime } from './core.js';

export const LANG_LISTENERS = [];
export function onLangChange(fn) { LANG_LISTENERS.push(fn); }
export function getLang() { return SETTINGS.lang === 'en' ? 'en' : 'zh'; }
export function isZh() { return getLang() === 'zh'; }

export function setLang(lang) {
  const next = lang === 'en' ? 'en' : 'zh';
  if (SETTINGS.lang === next) return;
  SETTINGS.lang = next;
  saveSettings();
  if (typeof document !== 'undefined') {
    document.documentElement.lang = next;
    document.title = next === 'zh' ? '烛油深渊 · The Tallow Deep' : 'The Tallow Deep';
  }
  for (const fn of LANG_LISTENERS) {
    try { fn(next); } catch (e) { console.error('lang listener', e); }
  }
}

export const FIRST_NAMES_EN = ['Thom', 'Gideon', 'Edric', 'Wendel', 'Osric', 'Tobias', 'Hale', 'Corwin', 'Jory', 'Matthias', 'Piers', 'Lowen', 'Brand', 'Emory', 'Rook', 'Silas'];
export const FIRST_NAMES_ZH = ['汤姆', '吉迪恩', '埃德里克', '温德尔', '奥斯里克', '托比亚斯', '黑尔', '科温', '乔里', '马蒂亚斯', '皮尔斯', '洛温', '布兰德', '埃默里', '鲁克', '塞拉斯'];

export function resolvePilgrimName(nameIdx, fallbackName = null) {
  if (typeof nameIdx === 'number' && nameIdx >= 0 && nameIdx < FIRST_NAMES_EN.length) {
    return isZh() ? FIRST_NAMES_ZH[nameIdx] : FIRST_NAMES_EN[nameIdx];
  }
  if (fallbackName) {
    const ei = FIRST_NAMES_EN.indexOf(fallbackName);
    if (ei >= 0) return isZh() ? FIRST_NAMES_ZH[ei] : FIRST_NAMES_EN[ei];
    const zi = FIRST_NAMES_ZH.indexOf(fallbackName);
    if (zi >= 0) return isZh() ? FIRST_NAMES_ZH[zi] : FIRST_NAMES_EN[zi];
    return fallbackName;
  }
  return isZh() ? FIRST_NAMES_ZH[0] : FIRST_NAMES_EN[0];
}

/* ---------------- Core UI strings ---------------- */
const UI_DICT = {
  zh: {
    gameTitle: '烛油深渊',
    gameTitleFull: '烛油深渊 · THE TALLOW DEEP',
    titlePre: '步入圣奥德里克济贫院的地下深渊',
    titleSub: '护住你的微光。守住你的理智。不断向下。',
    loadingInitial: '正在熬炼烛油…',
    loadingSteps: ['砌筑阴冷石壁…', '熬煮染污亚麻…', '垒砌亡者骸骨…', '撇去油釜浮沫…', '修剪提灯灯芯…'],
    loadingShapes: '塑形沉睡亡骸…',
    loadingFirstCandle: '点燃第一支烛火…',
    pressAny: '点击画面或按任意键进入',
    epilepsyWarn: '本游戏包含闪烁光线、突发巨响与令人不安的恐怖意象。<br>可在「设置」中减弱闪烁与扭曲效果。',
    btnContinue: '继续前行',
    btnNewDescent: '新的降临',
    btnDailyDescent: '每日降临挑战',
    btnVigil: '守夜祭坛',
    btnCodex: '典籍与墓志铭',
    btnHowto: '生存指南',
    btnSettings: '系统设置',
    btnCredits: '制作鸣谢',
    btnBack: '返回',
    btnDone: '完成',
    btnYes: '确认',
    btnNo: '取消',
    btnLeave: '离开',
    btnClose: '关闭',
    btnUse: '使用',
    btnReload: '重新载入',
    btnBeginDescent: '开启降临',
    btnDescend: '向下步入',
    btnTakeLantern: '执起提灯',
    btnDescendAgain: '再次降临',
    btnReturnSurface: '重返地面',
    btnResume: '继续探索',
    btnJournal: '行囊与日志',
    btnSaveQuit: '保存并返回主菜单',
    btnAbandon: '放弃本次降临',
    btnRestoreDefaults: '恢复默认设置',
    btnResetHints: '重置教学提示',
    btnWipeSave: '清除所有存档进度',
    btnRerollBoons: '重掷恩赐（三思后行）',
    btnGrowStronger: '汲取洞见（可升级 {n} 次）',
    btnRaiseAttr: '+ 提升',
    btnFullscreenEnter: '进入全屏',
    btnFullscreenLeave: '退出全屏',
    btnUnseal: '解封 · {n} 余烬',
    btnKindle: '点燃 · {n} 余烬',
    btnPressKey: '请按键…',

    // HUD & Status
    hudVitality: '生命',
    hudSanity: '理智',
    hudOil: '灯油',
    hudLevel: '等级',
    hudShillings: '{n} 先令',
    hudShillingsShort: '{n} 先令',
    hudEmbers: '{n} 余烬',
    hudEmbersHeld: '持有 {n} 余烬',
    hudLoaded: '已装填',
    hudEmpty: '空膛',
    hudReloading: '装填中…',
    hudShotCount: '{n} 发弹药',
    hudSwapHint: '{k} · 切换 {w}',
    hudFloorPrefix: '第 {r} 层 — {name}',
    hudFloorShort: '第 {r} 层',
    hudLastFloor: '最终层',
    hudFloorNum: '第 {r} 层',
    hudCloseHint: '{k} / Esc 关闭',
    hudStatusLevelUp: '可升级 · {k}',
    hudStatusBurning: '灼烧',
    hudStatusBleeding: '流血',
    hudStatusTrapped: '受困',
    hudStatusStunned: '眩晕',
    hudStatusMadness: '癫狂',
    hudStatusUnraveling: '理智崩解',
    hudStatusLaudanum: '鸦片酊',
    hudStatusMending: '愈合中',
    hudStatusInLight: '沐浴烛光',
    hudStatusHunted: '被猎杀中',
    hudHunterWarn: '钟声已响',
    hudHunterActive: '食芯者正在追猎你',
    hudStairCueFar: '微弱寒风自下层阶梯渗出',
    hudStairCueNear: '寒光隐现 · 阶梯就在近处',
    hudClickLock: '点击画面执起提灯',
    hudLockErrTitle: '未能锁定鼠标指针（已启用平滑回退操控）',
    hudLockErrSub: '按住左键拖拽环顾四周 · 点按左键/{attack} 攻击 · {raise} 举灯 · {lantern} 熄灯 · {flare} 耀斑 · {pause} 暂停',
    hudTabAutoPaused: '检测到标签页切出，已为你自动暂停。',

    // Layer 1 30s Safe Corridor Onboarding Guide
    obHeader: '第一层安全走廊 · 提灯生存要领',
    obTimer: '{s}秒后隐去',
    obRaiseTitle: '举起提灯',
    obRaiseDesc: '长按照亮远处，逼退畏光的匍匐者',
    obSnuffTitle: '熄灯省油',
    obSnuffDesc: '安全或潜行时熄灭提灯以节省灯油',
    obFlareTitle: '信号耀斑',
    obFlareDesc: '爆发强光致盲怪物（首次演练免费）',
    obCompleteAll: '要领已悉数掌握，愿微光护佑你。',
    notDrillFlareFree: '安全走廊演练耀斑：未消耗灯油或理智。',

    // V3 Custom Seed, Copy Share & Endless Abyss
    customSeedPlaceholder: '粘贴自定义种子码（选填）',
    btnCustomSeed: '以种子启程',
    btnCopyDailySeed: '复制今日种子',
    btnCopyReport: '复制战报摘要',
    toastCopiedTitle: '已复制到剪贴板',
    toastCopiedSeed: '今日种子 {code} 已复制，可分享给好友同图竞速。',
    toastCopiedReport: '本次降临战报摘要已复制。',
    dailyFairNotice: '公平竞技：每日降临隔离守夜祭坛永久加成，全球共享 UTC 固定种子与恩赐序列。',
    btnEnterEndless: '深入无尽深渊（第 XI 层起）',
    endlessSub: '圣母已逝，更深处的「空洞」正等待不朽行者。',
    hudAbyssTag: '狂化深度 +{n}',
    recBestEndless: '无尽最深层',

    // Title Meta Strip & Footer
    metaDescents: '降临次数',
    metaDeepest: '最深层数',
    metaWins: '通关守夜',
    metaPages: '文献残页',
    metaDailyBest: '今日最深',
    footLeft: 'v{v} · 建议佩戴耳机体验空间声效',
    footPad: '已连接手柄 · 支持键鼠与手柄',
    footKbm: '支持键鼠与手柄 · 固定步长物理引擎',

    // Class & Relic Select & Daily
    choosePilgrim: '选择你的朝圣者',
    dailyTitle: '每日降临挑战',
    dailyDesc: '今日所有行者共享完全相同的深渊种子与预兆。',
    dailySeedLabel: '今日种子',
    dailyOmenLabel: '今日预兆',
    dailyYourBest: '今日最佳：第 {r} 层',
    dailyYourWin: '今日已通关（用时 {t}）',
    dailyNoAttempt: '今日尚未启程',
    relicPickHeader: '选择开局遗物（三选一）',
    relicPickSub: '遗物将随你步入第一层，塑造你的生存流派',
    sealedLabel: '尚未解封',
    sealedCost: '在守夜祭坛消耗 {n} 余烬解封',
    nightmareLock: '通关一次降临后解锁',

    // Vigil
    vigilTitle: '守夜祭坛',
    vigilDesc: '自黑暗中带回之物绝不虚掷。燃尽过往陨落留下的余烬，换取长存的赐福。',
    vigilPilgrims: '解封职业',
    vigilBlessings: '永久赐福',
    vigilUnsealed: '已解封',
    vigilMaxed: '已臻圆满',
    vigilToastUnsealed: '新行者已解封',

    // Codex
    codexTitle: '深渊典籍',
    tabNotes: '残页日志',
    tabBeasts: '亡骸图鉴',
    tabRelics: '遗物谱',
    tabEpitaphs: '墓志铭',
    tabRecord: '历战统计',
    missingPage: '— 缺失残页 —',
    selectPageHint: '选择一份已寻回的残页以阅读。',
    marenLettersProgress: '已寻回玛莲的未寄信件：{n} / 5',
    beastUnknown: '尚未遭遇。',
    beastSlain: '已超度次数',
    relicUnknown: '未知遗物',
    epitaphCount: '已镌刻 {n} / {tot}',
    recRuns: '总降临次数',
    recDeaths: '陨落次数',
    recWins: '通关次数',
    recDeepest: '历史最深层数',
    recFastest: '最快通关耗时',
    recDailyWins: '每日挑战通关',
    recEmbers: '累计获得余烬',
    recKills: '超度亡骸总数',
    recByClass: '各职业战绩',
    recDailyArchive: '每日降临记录',
    recRecentRuns: '近期降临档案',
    recNoRecent: '尚无降临记录。',
    recOutcomeWin: '通关',
    recOutcomeDead: '陨落',
    recOutcomeProgress: '探索中',
    recDailyTag: '每日',
    wipeConfirmTitle: '确定清除所有存档进度？',
    wipeConfirmText: '所有余烬、已解封职业、残页、墓志铭与通关统计都将永久抹除（系统设置会保留）。',

    // Pause
    pauseTitle: '已暂停',
    pauseNote: '进度已自动保存于本层起点。',
    abandonConfirmTitle: '确定放弃本次降临？',
    abandonConfirmText: '你的行者将陨落于黑暗之中，但本次积累的余烬仍会结算保留。',

    // Settings
    settingsTitle: '系统设置',
    setTabVideo: '画面',
    setTabAudio: '音频',
    setTabControls: '操控与键位',
    setTabGame: '游戏与语言',
    setCalibration: '暗部校准徽记',
    setRenderScale: '渲染分辨率比例',
    setRenderScaleHint: '调低可呈现更粗糙的复古颗粒质感并显著提升帧率。',
    setFov: '视野角度 (FOV)',
    setBrightness: '亮度',
    setBrightnessHint: '调节直至上方暗部徽记在漆黑中若隐若现。',
    setGamma: '伽马值',
    setLightingQuality: '光照质量',
    setQualLow: '低（7 盏动态光源）',
    setQualMed: '中（11 盏动态光源）',
    setQualHigh: '高（16 盏动态光源）',
    setFullscreen: '全屏显示',
    setAutoQ: '自适应画质降级',
    setAutoQHint: '当帧率持续偏低时自动调低画质档位。',
    setBloom: 'HDR 泛光 (Bloom)',
    setGrain: '胶片噪点',
    setDither: '复古色阶抖动',
    setAberration: '色差畸变',
    setVertexJitter: 'PS1 顶点抖动',
    setVertexJitterHint: '纯正复古风味，但部分玩家可能会感到眩晕。',
    setShowFps: '显示帧率与渲染统计',
    setMaster: '主音量',
    setMusic: '配乐音量',
    setSfx: '音效音量',
    setAmb: '环境音音量',
    setUi: '界面音效',
    setSubtitles: '空间声效字幕',
    setSubtitlesHint: '在屏幕下方提示关键声响及其相对方位。',
    setSens: '鼠标灵敏度',
    setInvertY: '反转垂直视角',
    setGpSens: '手柄灵敏度',
    setRumble: '手柄震动反馈',
    setTouch: '触控虚拟按键',
    setTouchAuto: '自动检测',
    setTouchOn: '始终开启',
    setTouchOff: '关闭',
    setTouchHint: '重新打开页面后生效。',
    setBindHint: '点击键位框后按下键盘或鼠标按键即可绑定，按 Esc 取消。手柄：左摇杆移动，右摇杆视角，RT 攻击，LT 举灯，A 交互，B 闪避，X 疗伤，Y 耀斑，LB 提灯开关，RB 切换武器。',
    setLanguage: '界面与文本语言',
    setLanguageHint: '即时切换简体中文与英文，无需重新加载。',
    setHints: '开启教学与走廊引导',
    setCrosshair: '显示准星',
    setDmgNumbers: '显示伤害跳字',
    setHeadBob: '行走晃动幅度',
    setShake: '受击画面震动',
    setReduceFlash: '减弱闪烁与视觉扭曲',
    setReduceFlashHint: '缓和强光闪烁、低理智扭曲及心跳边缘脉动。',
    setUiScale: '界面缩放比例',
    setResetHintsHint: '可在下方重置已触发过的教学提示。',
    toastHintsTitle: '教学提示',
    toastHintsBody: '所有教学提示将在下次触发时重新显示。',

    // Journal
    journalTitle: '行囊与日志',
    jTabSatchel: '行囊',
    jTabPilgrim: '行者属性',
    jTabRelics: '遗物 ({n})',
    jTabMap: '地牢地图',
    jTabNotes: '本局残页',
    slotMelee: '近战武器',
    slotRanged: '远程火器',
    slotNone: '空缺',
    slotRangedHint: '火器可在宝箱中寻获，或向苍白商贩购得。',
    satchelEmpty: '你的行囊空空如也。',
    satchelHeader: '随身行囊',
    insightProgress: '{cur} / {next} 洞见',
    attrPointsLeft: '你有 {n} 点属性点尚未分配。',
    attrPointsLater: '剩余 {n} 点属性点（也可稍后在行囊日志中分配）。',
    statMeleeMul: '近战伤害倍率',
    statCritChance: '暴击几率',
    statTakenMul: '承受伤害倍率',
    statLanternR: '提灯光照半径',
    statOilBurn: '灯油消耗速率',
    statFlareCost: '耀斑消耗',
    statOilPerMin: '{n} / 分钟',
    statSanCost: '{n} 点理智',
    statOilCost: '{n} 点灯油',
    boonsHeader: '已获恩赐',
    boonsNone: '尚无恩赐。提升等级即可抉择恩赐。',
    thisDescentHeader: '本次降临统计',
    statTimeBelow: '深渊耗时',
    statKills: '已超度亡骸',
    statDmgDealt: '造成伤害',
    statDmgTaken: '承受伤害',
    statSeed: '地牢种子',
    noRelicsHeld: '尚未持有任何遗物。它们潜藏在圣匣、密室与噬人圣匣的腹中。',
    mapLegend: '仅记录你曾踏足或目睹之地。<span style="color:#e2c16a">▲</span> 你的位置 · <span style="color:#b33">■</span> 封印铁门 · <span style="color:#6c6">■</span> 已开启阶梯',
    noNotesRun: '本次降临尚未拾获任何残页。',
    selectPageShort: '选择一份残页。',
    assignBeltTitle: '配置至快捷栏 {n}',

    // Level Up
    levelUpTitle: '黑暗的启示',
    levelUpSub: '第 {lv} 级。抉择一项恩赐{attr}。',
    levelUpSubAttr: '，并可提升属性',
    boonNotify: '获得恩赐：{name}',

    // Shop & Shrine
    merchantTitle: '苍白商贩',
    merchantQuote: '「贩卖光明。光明，以及一切维系光明之物。」',
    merchantSold: '售罄',
    merchantSatchelFull: '行囊已满',
    merchantCantCarry: '你无法携带更多「{name}」。',
    merchantGreetSub: '「贩卖光明……有人买灯火吗……」',
    shrineTitle: '圣奥德里克神龛',
    shrineQuote: '圣人的面容早已被千百双手摩挲得光滑无纹，祭碗中沉淀着暗红的血渍。',
    shrineLeave: '起身离开',
    shrineUnspentAttrs: '你还有未分配的属性点（按 {k} 打开日志）。',

    // Objectives & Prompts
    objBossGutter: '圣母巨烛正在熄灭',
    objBossFight: '点燃四座祭祀火盆 · 灼烧她的蜡躯',
    objBossFace: '直面烛脂圣母',
    objDescendStair: '走下通往深处的阶梯',
    objUnlockGate: '开启通往下层的铁门',
    objFindKey: '寻找司墓人钥匙',
    objOpenGate: '开启通往下层的铁门',
    objKindleBraziers: '点燃三座祭祀火盆 ({n}/3)',
    objHintKey: '铁门紧锁。本层某处藏着「司墓人钥匙」。',
    objHintBraziers: '铁门被仪式封印。点燃本层的三座祭祀火盆以破除封印。',
    enterFloorBossSub: '她正在黑暗深处等候。',
    enterFloorKeySub: '寻获司墓人钥匙。',
    enterFloorBrazierSub: '点燃三座祭祀火盆。',

    // Interact labels
    actUnlock: '解锁',
    actUseIronKey: '使用铁钥匙',
    actLocked: '已上锁',
    actNeedIronKey: '沉重的铁锁。本层必有对应的钥匙。',
    actOpen: '打开',
    actClose: '关闭',
    actOpenGate: '开启铁门',
    actStairDescends: '阶梯通往更深的黑暗',
    actSealedGate: '封印铁门',
    actTake: '拾取 {name}',
    actTakeShillings: '拾取 {n} 先令',
    actCursedTag: '（诅咒）',
    actOpenReliquary: '开启圣匣',
    actOpenChest: '开启宝箱',
    actSearchBody: '搜寻遗骸',
    actSmouldering: '余烬未息',
    actTooHot: '太过滚烫，暂无法重燃',
    actLightRitualBrazier: '点燃祭祀火盆',
    actLightBrazier: '点燃火盆',
    actCostOil: '消耗 5 点灯油',
    actNotEnoughOil: '灯油不足',
    actShrineQuiet: '神龛已归沉寂',
    actKneelShrine: '跪拜神龛',
    actOfferingPrompt: '可献上祭品以换取回响',
    actTradeMerchant: '与苍白商贩交易',
    actCarryShillings: '你随身带着 {n} 先令',
    actDisarmTrap: '拆除捕兽夹',
    actCarefully: '小心翼翼……',
    actReadPage: '阅读残页',
    actMimicBreath: '……你听见箱内传出缓慢的呼吸声',

    // Notifications & Toasts
    notVaultOpen: '铁钥匙转动，密室石门缓缓开启。',
    notLocked: '门锁纹丝不动。',
    notGateOpen: '铁门发出刺耳摩擦声升起。下层阶梯已敞开。',
    notKeyWarm: '钥匙隐约发烫，仿佛片刻前刚被握在掌心。',
    notSatchelFull: '你的行囊装不下了。',
    notCorpseEmpty: '除冰冷僵硬的皮肉外一无所有。',
    notRitualLit: '已点燃第 {n} / 3 座祭祀火盆。',
    notRitualDone: '远处的阶梯铁门发出沉重呻吟，封印已解。',
    notTrapDisarm: '你用靴跟谨慎地触发了捕兽夹。',
    notTrapBite: '捕兽夹狠狠咬进了你的小腿！',
    notPageRuined: '这张纸页已被污水泡烂，无法辨认。',
    notLastLight: '灯芯拒绝熄灭！（余光再燃）',
    notLanternOut: '提灯耗尽灯油熄灭了！快寻找灯油。',
    notNoOil: '提灯里已没有灯油。',
    notNeedLitFlare: '必须点亮提灯才能释放耀斑。',
    notMindCantBear: '你的理智已无法承受这次耀斑。',
    notOilFlare: '灯油不足，无法释放耀斑。',
    notNoFirearm: '你未携带任何火器。',
    notNoItemLeft: '已没有剩余的「{name}」。',
    notNoHeals: '没有苦药水或绷带了。',
    notFullHp: '你并未受伤。',
    notFullSan: '你的神智依然清明。',
    notFullOil: '提灯的灯油已满。',
    notNoRoomPlace: '前方空间不足，无法安放蜡烛。',
    notNoAmmo: '没有弹药与火药了。',
    notMirrorEvade: '攻击竟穿透了你的躯体。（裂痕铜镜）',
    notBellWard: '护佑铜铃轻响，化解了致命一击。',
    notRopeCheat: '绞刑绳骤然绷紧——死期未至！',
    notRelicGot: '遗物：{name} — {desc}',
    toastRelic: '寻获遗物',
    notEquipped: '已装备：{name}',
    toastLevelUp: '升至第 {n} 级',
    toastLevelSub: '按 {k} 打开日志抉择恩赐',
    notChoirClaw: '白骨唱诗班的圣咏撕扯着你的神智。',
    notMournerBanish: '哀悼者畏惧强光，遁入阴影深处。',
    notEaterBlind: '食芯者被耀斑刺盲，痛苦后退！',
    notMimicBite: '宝箱猛然张开了布满尖牙的巨口！',
    notBossSear: '祭祀烈焰灼痛了圣母的蜡躯，她发出凄厉尖啸！',
    bigBossVuln: '她露出了破绽！',
    bigBossP1: '烛脂圣母挣脱了地面的蜡层！',
    bigBossP2: '穹顶渗下滚烫燃烧的烛泪！',
    notBossScream: '成百上千道声音在你颅骨中齐声尖啸。',
    notBellOnce: '高处深渊传来一声孤寂的丧钟。',
    bigHunterTitle: '食芯者已降临',
    bigHunterSub: '它吞噬一切光亮。立刻寻找阶梯！',
    bigMadnessTitle: '陷入癫狂',
    bigMadnessSub: '黑暗已彻底渗入你的心智。',
    bigBossAwakeSub: '点燃四周的祭祀火盆以灼烧她的蜡躯。',
    notGlintRemains: '残骸之中有什么东西闪烁微光。',
    notAttrGrow: '你的「{name}」获得了提升。',
    notPrayerBell: '上方的丧钟骤然敲响——有某种存在听见了你的祈祷。',
    notRelicAsh: '「{name}」化作了灰烬。',
    notAutoQuality: '检测到帧率较低，已自动调低画质档位（设置 › 画面）。',
    toastEpitaph: '墓志铭已镌刻',
    floatAmbush: '偷袭！',
    floatEvaded: '闪避',
    floatImmune: '免疫',
    floatMelting: '融化',

    // Directional captions
    dirAhead: '正前方',
    dirBehind: '身后',
    dirLeft: '左侧',
    dirRight: '右侧',
    dirDistant: '远处',

    // Weapon line & compare
    wpnDmg: '伤害',
    wpnReload: '装填',
    wpnReach: '距离',
    wpnVs: '对比 {name}：',
    wpnDps: '每秒伤害',
    wpnTighterSpread: '弹丸散布更集中',
    wpnHarmsSpectral: '可伤及灵体存在',
    wpnShedsLight: '散发微弱火光',
    wpnCleaves: '横扫至多 {n} 名敌人',
    wpnBleedChance: '{n}% 几率造成流血',
    wpnIgniteChance: '{n}% 几率点燃目标',

    // Hints
    hintMoveTouch: '左手摇杆移动，右手滑动转动视角。按住 <kbd>奔跑</kbd> 冲刺，<kbd>潜行</kbd> 降低声响。',
    hintMovePad: '左摇杆移动，右摇杆视角。按下 <kbd>L3</kbd> 奔跑，<kbd>R3</kbd> 潜行。',
    hintMoveKbm: '<kbd>{f}</kbd><kbd>{l}</kbd><kbd>{b}</kbd><kbd>{r}</kbd> 移动 · 按住 {sp} 奔跑 · 按住 {cr} 潜行',
    hintLantern: '提灯即你的性命。按 {la} 点燃或熄灭提灯；长按 {ra} 举高照明。<b>灯油会不断燃尽。</b>',
    hintNoOil: '你的提灯已经枯竭。搜寻尸体与宝箱寻找<b>灯油</b>，并靠近点燃的蜡烛或火盆稳住理智。',
    hintAmbush: '尚未察觉你的敌人会承受<b>偷袭</b>重创。熄灯与潜行能让你隐匿于暗处。',
    hintMourner: '黑暗中有什么东西纹丝不动。<b>始终用灯光注视着它，切勿背身。</b>',
    hintBell: '当丧钟敲响，<b>某种存在便会前来猎杀久留之人</b>。尽快找到下层阶梯。',
    hintHunter: '食芯者无法被杀死。按 {fl} 释放耀斑可短暂致盲它。<b>立刻寻找冷光阶梯下楼！</b>',
    hintFlare: '畏惧光明的怪物会畏缩于提灯耀斑——按 {fl}。举高提灯（{ra}）可逼退匍匐者。',
    hintCombat: '按 {at} 攻击（长按蓄力重击），{dg} 闪避，{hl} 快速使用苦药水。',
    hintBoss: '圣母的蜡壳厚重难伤。<b>点燃大厅四周的四座祭祀火盆</b>——每点燃一座都将灼烧并瘫痪她。',
    hintSanity: '黑暗会持续啃噬你的<b>理智</b>。靠近烛火与火盆，或饮用鸦片酊以恢复清明。',
    hintOilLow: '灯油即将耗尽。使用快捷栏或行囊补充灯油，并在安全处按 {la} 熄灯节油。',
    hintInteract: '按 {it} 进行交互。',
    hintLevel: '你已汲取足够洞见。按 {jn} 打开日志选择一项恩赐。',

    // How to play
    howtoTitle: '深渊生存指南',
    howtoSections: [
      ['你的微光', '提灯消耗<b>灯油</b>燃烧。长按 {raise} 举高提灯可照亮更远并逼退畏光的匍匐者；按 {flare} 释放信号耀斑，瞬间致盲附近怪物。', '在安全或潜行时按 {lantern} 熄灭提灯可节省灯油，但置身纯黑会迅速侵蚀理智。'],
      ['你的理智', '黑暗与直面恐怖会令理智流逝，靠近蜡烛、祈福烛与火盆则能安抚心神。理智濒危时世界会扭曲并浮现幻影；归零后生命将开始衰竭。'],
      ['步步向下', '每层通往地下的阶梯铁门皆被封印。寻获<b>司墓人钥匙</b>，或点燃<b>三座祭祀火盆</b>即可开启铁门。下层阶梯散发出极微弱的冷光与寒风声响。'],
      ['切莫久留', '在一层滞留过久会敲响丧钟，随后不可杀死的<b>食芯者</b>将现身追猎，吞噬沿途一切火光。聆听空间方位与边缘脉动，用耀斑致盲它并奔向阶梯。'],
      ['战斗与潜行', '按 {attack} 挥击，长按可蓄力重击；{dodge} 闪避穿招。从暗处潜行偷袭未警觉的敌人可造成巨额<b>偷袭</b>伤害。'],
      ['轮回与成长', '升级可获取恩赐与属性点。每日降临共享固定种子与预兆，陨落结算的余烬可在守夜祭坛换取永久赐福与新职业。']
    ],
    howtoControlsHeader: '按键总览',
    howtoKeys: [
      ['移动', '{move}'], ['攻击（长按蓄力）', '{attack}'], ['举高提灯', '{raise}'],
      ['提灯耀斑', '{flare}'], ['提灯开关', '{lantern}'], ['交互', '{interact}'],
      ['闪避', '{dodge}'], ['奔跑 / 潜行', '{sprint} {crouch}'], ['快速疗伤', '{heal}'],
      ['腰带快捷栏', '{belt}'], ['切换武器', '{swap}'], ['日志 / 地图', '{journal} {map}']
    ],

    // Credits
    creditsSub: '零外部资源的原生 WebGL2 哥特恐怖 Roguelike · V2 深度迭代版',
    creditsP1: '你所见到的每一块石砖、每一具骸骨、每一缕摇曳烛火与每一声空间回响，<br>皆在你按下启程的瞬间由程序实时生成。无外部贴图、无录音文件、零重型依赖。',
    creditsP2: 'WebGL2 HDR 泛光渲染 · Web Audio HRTF 空间音频 · 固定 60Hz 物理步长<br>全双语中英本地化 · 每日固定种子挑战 · 职业与开局遗物构筑',
    creditsQuote: '献给每一个曾为他人留下一盏灯的人。',

    // Intro, Death, Endings
    introLines: [
      '莫罗镇，瘟疫肆虐的寒冬。',
      '你的妹妹玛莲曾走入圣奥德里克济贫院照料临终病患。深秋之后，她的来信戛然而止。',
      '修士们不知所踪。镇上每户窗前的油灯都在入夜后无故摇曳欲熄，而济贫院地底的呼吸声却一夜比一夜沉重。',
      '你提起了油灯，独自走入地窖。'
    ],
    deadTitle: '烛火熄灭',
    deadEpitaph: '此处长眠着{cls}{name}。在圣奥德里克地底苦熬 {time} 后，于第 {floor} 层陨落于{cause}。',
    deadUnlockHint: '你已积攒足够余烬，可前往守夜祭坛解封「{cls}」。',
    deadStats: { floor: '抵达层数', level: '等级', time: '耗时', kills: '超度亡骸', relics: '遗物', notes: '残页' },
    causes: {
      fire: '烈焰焚身', bleed: '失血过多', trap: '铁齿捕兽夹', madness: '彻底癫狂',
      'the dark': '无尽黑暗', despair: '绝望自弃', 'the Mourner': '哀悼者', 'a bursting Wretch': '爆裂的烛脂孽物'
    },
    endingChoiceP1: '圣母巨烛在你面前摇曳将熄，化作一座残蜡垒就的肉山。她那百张面容渐趋松弛。蜡层深处，成百道声音同时低语——其中有一道，唤着你的名字。',
    endingChoiceP2: '她的火焰正在死去。一旦熄灭，地底更深处的「空洞」便会苏醒。',
    endingRelightBtn: '倾注提灯之火，重燃圣母',
    endingSnuffBtn: '亲手掐灭最后一缕灯芯',
    endingMarenBtn: '轻声呼唤她的名字',
    endingMarenHint: '你已寻回玛莲的 {n} / 5 封信件。',
    endings: {
      relight: [
        '长夜守灯',
        [
          '你掀开提灯灯罩，将摇曳的火焰倾入冰冷的蜡髓之中。',
          '圣母怀着感激啜饮了火苗，随即也温柔地啜饮了你——缓慢、暖融，犹如睡意拥抱疲惫的孩童。',
          '地面之上，莫罗镇每扇窗前的烛火在那一夜都烧得格外明亮。无人知晓缘由。',
          '地底深处，百道低语中多了一道崭新的声音。它正代替世人守望长夜。'
        ]
      ],
      snuff: [
        '永夜降临',
        [
          '你合拢手掌，狠狠掐灭了她最后半寸灯芯。烛蜡发出撕裂般的尖啸，随后万籁俱寂。',
          '上百道灵魂如烟囱中的火星般穿透岩层升腾。有那么一瞬，深渊被璀璨光明填满。',
          '旋即光华散尽，地底某个庞然无匹的存在在沉睡中翻了个身，缓缓睁开了眼。',
          '你攀爬了漫长到仿佛没有尽头的阶梯。当你重返地面，全镇的灯火正一盏接一盏地熄灭。'
        ]
      ],
      maren: [
        '玛莲的慈悲',
        [
          '「玛莲，」你轻声唤道——恰如童年她畏惧黑夜时，你在床边呼唤她的模样。',
          '厚重的蜡层微微颤动。一只手——她的手——穿透温热的烛脂握住了你。「你果然来了，」她说，「帮我放大家走吧。」',
          '你们一同如推开窗扉般敞开了圣母巨烛。被窃取的百道光亮纷纷升起消散；而在原处，你放下了自己的提灯——一盏心甘情愿赠予的微光，那是空洞唯一无法吞噬之火。',
          '黑暗重归沉睡。你坐在提灯旁静候黎明。玛莲安静地坐在你身侧，她再也不害怕黑暗了。'
        ]
      ]
    },
    errTitle: '微光熄灭',
    errNoWebGL: '你的浏览器或设备不支持 WebGL 2，《烛油深渊》需要它来渲染实时光影世界。',
    errNoWebGLDetail: '请使用最新版 Chrome、Edge、Firefox 或 Safari，并确认已开启硬件加速。',
    errInitFail: '渲染器无法在此设备上启动。',
    errContextLost: '图形设备已重置。',
    errContextLostDetail: '请重新载入页面以继续——你的进度已自动保存于每层起点。',
    errRuntime: '黑暗中发生了意外异常。',
  },

  en: {
    gameTitle: 'The Tallow Deep',
    gameTitleFull: 'THE TALLOW DEEP',
    titlePre: "A descent beneath Saint Aldric's",
    titleSub: 'Keep your light. Keep your wits. Keep going down.',
    loadingInitial: 'Rendering tallow…',
    loadingSteps: ['Laying the stones…', 'Boiling the linens…', 'Stacking the bones…', 'Skimming the vats…', 'Trimming the wicks…'],
    loadingShapes: 'Shaping the dead…',
    loadingFirstCandle: 'Lighting the first candle…',
    pressAny: 'Click or press any key',
    epilepsyWarn: 'This game contains flashing lights, sudden loud sounds and disturbing imagery.<br>Flashing and distortion can be reduced in Settings.',
    btnContinue: 'Continue',
    btnNewDescent: 'New Descent',
    btnDailyDescent: 'Daily Descent',
    btnVigil: 'The Vigil',
    btnCodex: 'Codex & Epitaphs',
    btnHowto: 'How to Play',
    btnSettings: 'Settings',
    btnCredits: 'Credits',
    btnBack: 'Back',
    btnDone: 'Done',
    btnYes: 'Yes',
    btnNo: 'No',
    btnLeave: 'Leave',
    btnClose: 'Close',
    btnUse: 'Use',
    btnReload: 'Reload',
    btnBeginDescent: 'Begin the descent',
    btnDescend: 'Descend',
    btnTakeLantern: 'Take up the lantern',
    btnDescendAgain: 'Descend again',
    btnReturnSurface: 'Return to the surface',
    btnResume: 'Resume',
    btnJournal: 'Journal',
    btnSaveQuit: 'Save & quit to title',
    btnAbandon: 'Abandon descent',
    btnRestoreDefaults: 'Restore defaults',
    btnResetHints: 'Reset hints',
    btnWipeSave: 'Erase all progress',
    btnRerollBoons: 'Reroll boons (Second Thoughts)',
    btnGrowStronger: 'Grow stronger ({n} level)',
    btnRaiseAttr: '+ Raise',
    btnFullscreenEnter: 'Enter fullscreen',
    btnFullscreenLeave: 'Leave fullscreen',
    btnUnseal: 'Unseal · {n} embers',
    btnKindle: 'Kindle · {n} embers',
    btnPressKey: 'press…',

    hudVitality: 'Vitality',
    hudSanity: 'Sanity',
    hudOil: 'Oil',
    hudLevel: 'Level',
    hudShillings: '{n} shillings',
    hudShillingsShort: '{n} s.',
    hudEmbers: '{n} embers',
    hudEmbersHeld: '{n} held',
    hudLoaded: 'Loaded',
    hudEmpty: 'Empty',
    hudReloading: 'Reloading…',
    hudShotCount: '{n} shot',
    hudSwapHint: '{k} · swap to {w}',
    hudFloorPrefix: '{r} — {name}',
    hudFloorShort: 'Floor {r}',
    hudLastFloor: 'The Last Floor',
    hudFloorNum: 'Floor {r}',
    hudCloseHint: '{k} / Esc to close',
    hudStatusLevelUp: 'Level up · {k}',
    hudStatusBurning: 'Burning',
    hudStatusBleeding: 'Bleeding',
    hudStatusTrapped: 'Trapped',
    hudStatusStunned: 'Stunned',
    hudStatusMadness: 'Madness',
    hudStatusUnraveling: 'Unraveling',
    hudStatusLaudanum: 'Laudanum',
    hudStatusMending: 'Mending',
    hudStatusInLight: 'In the light',
    hudStatusHunted: 'Hunted',
    hudHunterWarn: 'The bell has tolled',
    hudHunterActive: 'The Wick-Eater hunts you',
    hudStairCueFar: 'A faint cold draft rises from the stair',
    hudStairCueNear: 'Cold pale light · the stair is near',
    hudClickLock: 'Click to take up the lantern',
    hudLockErrTitle: 'Pointer lock unavailable (fallback controls active)',
    hudLockErrSub: 'Drag LMB to look · Tap LMB/{attack} Strike · {raise} Raise · {lantern} Snuff · {flare} Flare · {pause} Pause',
    hudTabAutoPaused: 'Auto-paused when tab lost visibility.',

    obHeader: 'Floor I Safe Corridor · Lantern Essentials',
    obTimer: 'Fades in {s}s',
    obRaiseTitle: 'Raise Lantern',
    obRaiseDesc: 'Hold to pierce the dark and keep Crawlers back',
    obSnuffTitle: 'Snuff Lantern',
    obSnuffDesc: 'Toggle flame off to save oil and stay unseen',
    obFlareTitle: 'Lantern Flare',
    obFlareDesc: 'Blind stalkers & Wick-Eater (first drill free)',
    obCompleteAll: 'Lantern drills mastered. May your flame endure.',
    notDrillFlareFree: 'Corridor drill flare — no oil or sanity spent.',

    customSeedPlaceholder: 'Paste custom seed (optional)',
    btnCustomSeed: 'Descend Seed',
    btnCopyDailySeed: 'Copy Daily Seed',
    btnCopyReport: 'Copy Run Summary',
    toastCopiedTitle: 'Copied to clipboard',
    toastCopiedSeed: 'Daily seed {code} copied for sharing.',
    toastCopiedReport: 'Descent summary copied to clipboard.',
    dailyFairNotice: 'Fair play: Vigil meta upgrades are disabled in Daily Descent; UTC seed & boon sequence shared worldwide.',
    btnEnterEndless: 'Descend into Endless Abyss (Floor XI+)',
    endlessSub: 'Beyond the Mother Candle, the Hollow wakes for those who press on.',
    hudAbyssTag: 'Abyss +{n}',
    recBestEndless: 'Deepest Abyss',

    metaDescents: 'Descents',
    metaDeepest: 'Deepest',
    metaWins: 'Vigils kept',
    metaPages: 'Pages',
    metaDailyBest: 'Today best',
    footLeft: 'v{v} · headphones recommended',
    footPad: 'Gamepad connected · KB/M & pad supported',
    footKbm: 'Mouse & keyboard · fixed 60Hz physics',

    choosePilgrim: 'Choose your pilgrim',
    dailyTitle: 'The Daily Descent',
    dailyDesc: 'Everyone descends the exact same seeded floors and omen today.',
    dailySeedLabel: 'Daily Seed',
    dailyOmenLabel: "Today's Omen",
    dailyYourBest: 'Your best today: Floor {r}',
    dailyYourWin: 'Cleared today ({t})',
    dailyNoAttempt: 'No attempt yet today',
    relicPickHeader: 'Choose a Starting Relic',
    relicPickSub: 'Carried into Floor I to shape your build from the first step',
    sealedLabel: 'Sealed',
    sealedCost: '{n} embers at the Vigil',
    nightmareLock: 'Finish a descent to unlock',

    vigilTitle: 'The Vigil',
    vigilDesc: 'What is carried up from the dark is not lost. Spend the embers of your failed descents.',
    vigilPilgrims: 'Pilgrims',
    vigilBlessings: 'Blessings',
    vigilUnsealed: 'Unsealed',
    vigilMaxed: 'Fully kindled',
    vigilToastUnsealed: 'Pilgrim unsealed',

    codexTitle: 'Codex',
    tabNotes: 'Pages',
    tabBeasts: 'Bestiary',
    tabRelics: 'Relics',
    tabEpitaphs: 'Epitaphs',
    tabRecord: 'Record',
    missingPage: '— missing page —',
    selectPageHint: 'Select a recovered page.',
    marenLettersProgress: "Maren's letters found: {n} / 5",
    beastUnknown: 'Not yet encountered.',
    beastSlain: 'Put to rest',
    relicUnknown: 'Unknown relic',
    epitaphCount: '{n} / {tot} carved',
    recRuns: 'Descents begun',
    recDeaths: 'Deaths',
    recWins: 'Vigils kept (wins)',
    recDeepest: 'Deepest floor',
    recFastest: 'Fastest victory',
    recDailyWins: 'Daily victories',
    recEmbers: 'Embers earned',
    recKills: 'Things put to rest',
    recByClass: 'Record by Pilgrim',
    recDailyArchive: 'Daily Descent Archive',
    recRecentRuns: 'Recent Descents',
    recNoRecent: 'No descents recorded yet.',
    recOutcomeWin: 'Cleared',
    recOutcomeDead: 'Fallen',
    recOutcomeProgress: 'In Progress',
    recDailyTag: 'Daily',
    wipeConfirmTitle: 'Erase all progress?',
    wipeConfirmText: 'Embers, unlocks, pages, records and epitaphs will be lost forever. Settings are kept.',

    pauseTitle: 'Paused',
    pauseNote: 'Progress is kept from the start of the current floor.',
    abandonConfirmTitle: 'Abandon this descent?',
    abandonConfirmText: 'Your pilgrim will be lost, as if the dark had taken them. Embers are still earned.',

    settingsTitle: 'Settings',
    setTabVideo: 'Video',
    setTabAudio: 'Audio',
    setTabControls: 'Controls',
    setTabGame: 'Gameplay & Language',
    setCalibration: 'Calibration symbol',
    setRenderScale: 'Render scale',
    setRenderScaleHint: 'Lower values give a chunkier, retro image and higher framerates.',
    setFov: 'Field of view',
    setBrightness: 'Brightness',
    setBrightnessHint: 'Adjust until the symbol on the left is barely visible in darkness.',
    setGamma: 'Gamma',
    setLightingQuality: 'Lighting quality',
    setQualLow: 'Low (7 lights)',
    setQualMed: 'Medium (11 lights)',
    setQualHigh: 'High (16 lights)',
    setFullscreen: 'Fullscreen',
    setAutoQ: 'Adaptive quality',
    setAutoQHint: 'Lowers detail automatically if the framerate stays low.',
    setBloom: 'Bloom',
    setGrain: 'Film grain',
    setDither: 'Retro dithering',
    setAberration: 'Chromatic aberration',
    setVertexJitter: 'PS1 vertex wobble',
    setVertexJitterHint: 'Authentic, but some find it uncomfortable.',
    setShowFps: 'Show framerate',
    setMaster: 'Master volume',
    setMusic: 'Music',
    setSfx: 'Effects',
    setAmb: 'Ambience',
    setUi: 'Interface',
    setSubtitles: 'Spatial Captions',
    setSubtitlesHint: 'Describes important sounds and their direction.',
    setSens: 'Mouse sensitivity',
    setInvertY: 'Invert look',
    setGpSens: 'Gamepad sensitivity',
    setRumble: 'Controller vibration',
    setTouch: 'Touch controls',
    setTouchAuto: 'Automatic',
    setTouchOn: 'Always',
    setTouchOff: 'Never',
    setTouchHint: 'Takes effect the next time the game is opened.',
    setBindHint: 'Click a binding, then press a key or mouse button. Esc cancels. Gamepad: left stick moves, right stick looks, RT strike, LT raise lantern, A use, B dodge, X heal, Y flare, LB lantern, RB swap.',
    setLanguage: 'Interface & Lore Language',
    setLanguageHint: 'Switches between Simplified Chinese and English instantaneously.',
    setHints: 'Tutorial & onboarding hints',
    setCrosshair: 'Crosshair',
    setDmgNumbers: 'Damage numbers',
    setHeadBob: 'Head bob',
    setShake: 'Screen shake',
    setReduceFlash: 'Reduce flashing & distortion',
    setReduceFlashHint: 'Softens flashes, sanity warping, and heartbeat pulses.',
    setUiScale: 'Interface scale',
    setResetHintsHint: 'Hints already shown can be reset below.',
    toastHintsTitle: 'Hints',
    toastHintsBody: 'Tutorial hints will be shown again.',

    journalTitle: 'Journal',
    jTabSatchel: 'Satchel',
    jTabPilgrim: 'Pilgrim',
    jTabRelics: 'Relics ({n})',
    jTabMap: 'Map',
    jTabNotes: 'Pages',
    slotMelee: 'Melee',
    slotRanged: 'Firearm',
    slotNone: 'None',
    slotRangedHint: 'Firearms may be found in chests or bought.',
    satchelEmpty: 'Your satchel is empty.',
    satchelHeader: 'Satchel',
    insightProgress: '{cur} / {next} insight',
    attrPointsLeft: 'You have {n} attribute point(s) to spend.',
    attrPointsLater: '{n} attribute point(s) remaining (you may also spend them later in the journal).',
    statMeleeMul: 'Melee damage',
    statCritChance: 'Critical chance',
    statTakenMul: 'Damage taken',
    statLanternR: 'Lantern reach',
    statOilBurn: 'Oil burn',
    statFlareCost: 'Flare cost',
    statOilPerMin: '{n} / min',
    statSanCost: '{n} sanity',
    statOilCost: '{n} oil',
    boonsHeader: 'Boons',
    boonsNone: 'None yet. Boons are chosen as you grow.',
    thisDescentHeader: 'This descent',
    statTimeBelow: 'Time below',
    statKills: 'Foes put to rest',
    statDmgDealt: 'Damage dealt',
    statDmgTaken: 'Damage taken',
    statSeed: 'Seed',
    noRelicsHeld: 'You carry no relics. They may be found in chests, vaults, and the bellies of hungry things.',
    mapLegend: 'Only what you have seen is remembered. <span style="color:#e2c16a">▲</span> you · <span style="color:#b33">■</span> sealed gate · <span style="color:#6c6">■</span> open gate',
    noNotesRun: 'No pages found on this descent.',
    selectPageShort: 'Select a page.',
    assignBeltTitle: 'Assign to belt slot {n}',

    levelUpTitle: 'The dark teaches',
    levelUpSub: 'Level {lv}. Choose a boon{attr}.',
    levelUpSubAttr: ', and raise an attribute',
    boonNotify: 'Boon: {name}',

    merchantTitle: 'The Pale Merchant',
    merchantQuote: '"Light for sale. Light, and the things that keep it."',
    merchantSold: 'sold',
    merchantSatchelFull: 'Satchel full',
    merchantCantCarry: 'You cannot carry more {name}.',
    merchantGreetSub: '"Light for sale. Light for sale..."',
    shrineTitle: 'A Shrine to Saint Aldric',
    shrineQuote: "The saint's face has been worn smooth by a thousand hands. The bowl before it is stained dark.",
    shrineLeave: 'Rise and leave',
    shrineUnspentAttrs: 'You have unspent attribute points ({k}).',

    objBossGutter: 'The Mother Candle gutters',
    objBossFight: 'Kindle the braziers · sear her wax',
    objBossFace: 'Face the Mother of Tallow',
    objDescendStair: 'Descend the stair',
    objUnlockGate: 'Unlock the stair gate',
    objFindKey: "Find the Sexton's Key",
    objOpenGate: 'Open the stair gate',
    objKindleBraziers: 'Kindle the ritual braziers ({n}/3)',
    objHintKey: "The gate is locked. The Sexton's Key is somewhere on this floor.",
    objHintBraziers: 'The gate is sealed by ritual. Kindle the three braziers on this floor.',
    enterFloorBossSub: 'She is waiting.',
    enterFloorKeySub: "Find the Sexton's Key.",
    enterFloorBrazierSub: 'Kindle the three ritual braziers.',

    actUnlock: 'Unlock',
    actUseIronKey: 'Use the Iron Key',
    actLocked: 'Locked',
    actNeedIronKey: 'A heavy lock. There must be a key on this floor.',
    actOpen: 'Open',
    actClose: 'Close',
    actOpenGate: 'Open the gate',
    actStairDescends: 'The stair descends into the dark',
    actSealedGate: 'Sealed gate',
    actTake: 'Take {name}',
    actTakeShillings: 'Take {n} shillings',
    actCursedTag: '(Cursed)',
    actOpenReliquary: 'Open the reliquary',
    actOpenChest: 'Open the chest',
    actSearchBody: 'Search the body',
    actSmouldering: 'Smouldering',
    actTooHot: 'Too hot to relight yet',
    actLightRitualBrazier: 'Light the ritual brazier',
    actLightBrazier: 'Light the brazier',
    actCostOil: 'Costs 5 oil',
    actNotEnoughOil: 'Not enough oil',
    actShrineQuiet: 'The shrine is quiet',
    actKneelShrine: 'Kneel at the shrine',
    actOfferingPrompt: 'An offering may be made',
    actTradeMerchant: 'Trade with the Pale Merchant',
    actCarryShillings: 'You carry {n} shillings',
    actDisarmTrap: 'Disarm the trap',
    actCarefully: 'Carefully...',
    actReadPage: 'Read the page',
    actMimicBreath: '...you hear slow breathing',

    notVaultOpen: 'The Iron Key turns. The vault opens.',
    notLocked: 'Locked.',
    notGateOpen: 'The gate grinds open. The stair awaits.',
    notKeyWarm: 'The key is warm, as if held until a moment ago.',
    notSatchelFull: 'Your satchel cannot hold more.',
    notCorpseEmpty: 'Nothing but cold skin.',
    notRitualLit: 'Ritual fire {n} of 3 kindled.',
    notRitualDone: 'Somewhere, the stair gate groans as its seal breaks.',
    notTrapDisarm: 'You spring the trap with your boot heel. Carefully.',
    notTrapBite: 'A bear trap bites into your leg!',
    notPageRuined: 'The page is too water-damaged to read.',
    notLastLight: 'The wick refuses to die. (Last Light)',
    notLanternOut: 'Your lantern gutters out. Find oil.',
    notNoOil: 'No oil in the lantern.',
    notNeedLitFlare: 'Your lantern must be lit to flare.',
    notMindCantBear: 'Your mind cannot bear it.',
    notOilFlare: 'Not enough oil to flare.',
    notNoFirearm: 'You carry no firearm.',
    notNoItemLeft: 'No {name} left.',
    notNoHeals: 'No tonics or bandages.',
    notFullHp: 'You are not wounded.',
    notFullSan: 'Your mind is clear.',
    notFullOil: 'Your lantern is full.',
    notNoRoomPlace: 'No room to set it down.',
    notNoAmmo: 'No shot & powder.',
    notMirrorEvade: 'The blow passes through you. (Cracked Mirror)',
    notBellWard: 'The Bell of Warding rings. The blow is turned aside.',
    notRopeCheat: "The Hangman's Rope pulls taut. Not yet.",
    notRelicGot: 'Relic: {name} — {desc}',
    toastRelic: 'Relic acquired',
    notEquipped: 'Equipped {name}',
    toastLevelUp: 'Level {n}',
    toastLevelSub: 'Press {k} to grow stronger',
    notChoirClaw: "The Choir's hymn claws at your mind.",
    notMournerBanish: 'The Mourner shrinks from the light and is gone.',
    notEaterBlind: 'The Wick-Eater recoils, blinded!',
    notMimicBite: 'The chest opens its mouth!',
    notBossSear: 'The Mother shrieks as the ritual fire sears her wax!',
    bigBossVuln: 'She is vulnerable!',
    bigBossP1: 'The Mother tears herself free of the floor.',
    bigBossP2: 'The ceiling weeps burning wax.',
    notBossScream: 'A hundred voices scream inside your skull.',
    notBellOnce: 'Somewhere far above, a bell tolls once.',
    bigHunterTitle: 'The Wick-Eater has come',
    bigHunterSub: 'It drinks every light. Find the stair.',
    bigMadnessTitle: 'Madness',
    bigMadnessSub: 'The dark is inside you now.',
    bigBossAwakeSub: 'Kindle the ritual braziers to sear her wax.',
    notGlintRemains: 'Something glints among the remains.',
    notAttrGrow: 'Your {name} grows.',
    notPrayerBell: 'The bell above tolls once. Something heard your prayer.',
    notRelicAsh: '{name} crumbles to ash.',
    notAutoQuality: 'Graphics detail lowered to keep the game smooth (Settings › Video).',
    toastEpitaph: 'Epitaph carved',
    floatAmbush: 'ambush',
    floatEvaded: 'evaded',
    floatImmune: 'immune',
    floatMelting: 'melting',

    dirAhead: 'ahead',
    dirBehind: 'behind',
    dirLeft: 'left',
    dirRight: 'right',
    dirDistant: 'distant',

    wpnDmg: 'dmg',
    wpnReload: 'reload',
    wpnReach: 'reach',
    wpnVs: 'vs {name}: ',
    wpnDps: 'damage/sec',
    wpnTighterSpread: 'Tighter spread',
    wpnHarmsSpectral: 'Harms spectral things',
    wpnShedsLight: 'Sheds light',
    wpnCleaves: 'Strikes up to {n} foes',
    wpnBleedChance: '{n}% bleed chance',
    wpnIgniteChance: '{n}% ignite chance',

    hintMoveTouch: 'Left thumb moves, right thumb looks. Hold <kbd>Run</kbd> to sprint, <kbd>Sneak</kbd> to creep.',
    hintMovePad: 'Left stick moves, right stick looks. Click <kbd>L3</kbd> to run, <kbd>R3</kbd> to sneak.',
    hintMoveKbm: '<kbd>{f}</kbd><kbd>{l}</kbd><kbd>{b}</kbd><kbd>{r}</kbd> move · hold {sp} to run · hold {cr} to sneak',
    hintLantern: 'Your lantern is your life. {la} lights or douses it; hold {ra} to raise it high. <b>Oil burns away.</b>',
    hintNoOil: 'Your lantern is dry. Search corpses and chests for <b>Lamp Oil</b>, and stay near lit candles and braziers to steady your mind.',
    hintAmbush: 'Foes that have not noticed you take <b>ambush</b> damage. Darkness and a crouch keep you unseen.',
    hintMourner: 'Something stands very still in the dark. <b>Keep your light on it.</b>',
    hintBell: 'When the bell tolls, <b>something comes for those who linger.</b> Find the stair.',
    hintHunter: 'The Wick-Eater cannot be killed. A {fl} flare blinds it briefly. <b>Follow the cold draft to the stair and descend.</b>',
    hintFlare: 'Things that fear light recoil from a lantern flare — press {fl}. Raising your lantern ({ra}) keeps Crawlers at bay.',
    hintCombat: '{at} strikes — hold it to charge a heavy blow. {dg} dodges. {hl} drinks a tonic.',
    hintBoss: 'Her wax is too thick to cut. <b>Light the four ritual braziers</b> around the chamber — each one sears her and leaves her vulnerable.',
    hintSanity: 'Darkness gnaws at your <b>sanity</b>. Stand near candles and braziers, or drink laudanum, to steady yourself.',
    hintOilLow: 'Oil is running low. Refill it from your belt or satchel, and douse the lantern ({la}) when you can bear the dark.',
    hintInteract: '{it} to interact.',
    hintLevel: 'You have grown. Open your journal ({jn}) to choose a boon.',

    howtoTitle: 'How to Play',
    howtoSections: [
      ['Your light', 'The lantern burns <b>oil</b>. Hold {raise} to raise it — things that fear the light keep their distance — and press {flare} to flare, blinding what is near.', 'Dousing it ({lantern}) saves oil, but the dark wears at your mind.'],
      ['Your mind', 'Sanity falls in darkness and before horrors, and returns near candles and braziers. As it frays the world warps and false things walk. At nothing, your body begins to fail.'],
      ['Each floor', "The stair gate is sealed. Find the <b>Sexton's Key</b>, or kindle the <b>three ritual braziers</b>, then open the gate and follow the faint cold light down the stair."],
      ['Do not linger', 'Stay too long and a bell tolls. Then the <b>Wick-Eater</b> comes: it cannot be killed, it drinks every light, and a flare only blinds it for a moment. Track its direction by sound and edge ripples, and find the stair.'],
      ['Fighting', 'Strike with {attack}; hold it for a heavy blow. {dodge} dodges through attacks. A foe that has not noticed you takes an <b>ambush</b> blow — darkness and a crouch keep you unseen.'],
      ['Growing', 'Levels bring a boon and an attribute point. Daily Descents share a fixed seed and omen. Embers buy lasting blessings at the Vigil, and progress is saved at the start of each floor.']
    ],
    howtoControlsHeader: 'Controls',
    howtoKeys: [
      ['Move', '{move}'], ['Strike (hold to charge)', '{attack}'], ['Raise lantern', '{raise}'],
      ['Flare', '{flare}'], ['Lantern on / off', '{lantern}'], ['Interact', '{interact}'],
      ['Dodge', '{dodge}'], ['Sprint / sneak', '{sprint} {crouch}'], ['Quick heal', '{heal}'],
      ['Belt', '{belt}'], ['Swap weapon', '{swap}'], ['Journal / map', '{journal} {map}']
    ],

    creditsSub: 'Zero-Asset Procedural WebGL2 Gothic Horror Roguelike · V2 Edition',
    creditsP1: 'Every wall, every creature, every flicker of candlelight and every sound you hear<br>is built by code the moment you press play. No images. No recordings. No external assets.',
    creditsP2: 'WebGL2 HDR Bloom Renderer · Web Audio HRTF Spatial Sound · Fixed 60Hz Physics<br>Full Bilingual ZH/EN Localization · Daily Descent · Starting Archetypes & Relics',
    creditsQuote: 'For everyone who ever left a light on for someone.',

    introLines: [
      "Morrow's End, in the winter of the fever.",
      "Your sister Maren went down to nurse the dying at Saint Aldric's Hospice. Her letters stopped coming in the autumn.",
      'The monks are gone. The lamps in the town gutter every night, and every night something below the hospice breathes a little louder.',
      'You take your lantern, and you go down.'
    ],
    deadTitle: 'Snuffed Out',
    deadEpitaph: "Here lies {name}, {cls}. Snuffed out on the {floor} floor by {cause}, after {time} beneath Saint Aldric's.",
    deadUnlockHint: 'You hold enough embers to unseal {cls} at the Vigil.',
    deadStats: { floor: 'Floor', level: 'Level', time: 'Time', kills: 'Put to rest', relics: 'Relics', notes: 'Pages' },
    causes: {
      fire: 'fire', bleed: 'blood loss', trap: 'a bear trap', madness: 'madness',
      'the dark': 'the dark', despair: 'despair', 'the Mourner': 'the Mourner', 'a bursting Wretch': 'a bursting Wretch'
    },
    endingChoiceP1: 'The Mother Candle gutters before you, a mountain of spent wax. Her hundred faces slacken. Somewhere inside, a hundred voices whisper at once — and one of them knows your name.',
    endingChoiceP2: 'Her flame is dying. When it goes out, the Hollow beneath will wake.',
    endingRelightBtn: 'Relight her with your lantern',
    endingSnuffBtn: 'Snuff her out',
    endingMarenBtn: 'Say her name',
    endingMarenHint: "You have found {n} of Maren's 5 letters.",
    endings: {
      relight: [
        'The Vigil Endures',
        [
          'You open your lantern and tip its flame into the wax.',
          'The Mother drinks it gratefully, and then she drinks you — slowly, warmly, the way sleep drinks a tired child.',
          "Above, in Morrow's End, the candles in every window burn a little brighter that night. No one knows why.",
          'Below, a new voice joins the hundred. It is keeping watch.'
        ]
      ],
      snuff: [
        'The Long Dark',
        [
          'You close your hand around the last of her wick. The wax screams, and then it is quiet.',
          'A hundred souls rise through the stone like sparks up a chimney. For a moment the deep is full of light.',
          'Then the light is gone, and something vast beneath you turns over in its sleep, and opens.',
          'You climb for a very long time. When you reach the surface, every lamp in the town is going out, one by one.'
        ]
      ],
      maren: [
        "Maren's Mercy",
        [
          '"Maren," you say — the way you did when you were small, when she was afraid of the dark.',
          'The wax stirs. A hand, her hand, presses up through it to find yours. "There you are," she says. "Help me let them go."',
          'Together you open the Mother like a window. The stolen lights rise and scatter, and in their place you set your own lantern — given freely, the one light the Hollow cannot drink.',
          'The dark settles back into sleep. You sit beside the lantern and wait for morning. Maren sits with you. She is not afraid anymore.'
        ]
      ]
    },
    errTitle: 'The light has failed',
    errNoWebGL: 'Your browser or device does not support WebGL 2, which The Tallow Deep needs to render its world.',
    errNoWebGLDetail: 'Try a recent version of Chrome, Edge, Firefox or Safari, and make sure hardware acceleration is enabled.',
    errInitFail: 'The renderer could not start on this device.',
    errContextLost: 'The graphics device was reset.',
    errContextLostDetail: 'Reload to continue — your descent is saved at the start of each floor.',
    errRuntime: 'Something went wrong in the dark.',
  }
};

export function t(key, vars = null) {
  const dict = UI_DICT[getLang()] || UI_DICT.zh;
  let val = dict[key];
  if (val === undefined) val = UI_DICT.en[key] ?? key;
  if (typeof val !== 'string' || !vars) return val;
  return val.replace(/\{(\w+)\}/g, (_, k) => vars[k] != null ? String(vars[k]) : `{${k}}`);
}

/* ---------------- Bind Labels ---------------- */
const ZH_BINDS = {
  forward: '向前移动', back: '向后移动', left: '向左平移', right: '向右平移',
  sprint: '奔跑冲刺', crouch: '下蹲 / 潜行', dodge: '闪避',
  attack: '攻击（长按蓄力）', raise: '举高提灯（长按）', flare: '提灯耀斑', lantern: '提灯开 / 关',
  interact: '交互', heal: '快速疗伤', swap: '切换武器',
  belt1: '腰带快捷栏 1', belt2: '腰带快捷栏 2', belt3: '腰带快捷栏 3', belt4: '腰带快捷栏 4',
  journal: '行囊与日志', map: '地牢地图', pause: '暂停菜单'
};
export function locBindLabel(action, enFallback) { return isZh() ? (ZH_BINDS[action] || enFallback) : enFallback; }

/* ---------------- Sound Captions ---------------- */
const ZH_CAPTIONS = {
  growl: '低沉咆哮', shriek: '凄厉尖啸', skitter: '急促爬行声', moan: '幽咽哭泣',
  hymn: '白骨唱诗班低吟', eater: '沉重喘息', doorOpen: '木门吱呀作响', slam: '木门轰然摔合',
  scream: '凄厉惨叫', wretch: '湿粘沸腾声', bell: '丧钟敲响', gate: '石门轰鸣研磨',
  whisper: '阴冷低语', mimic: '某种东西发出嘶吼', footBehind: '身后传来脚步声',
  bossRoar: '圣母震天怒吼', stepEater: '沉重巨步逼近', stairDraft: '下层阶梯渗出冷风低鸣'
};
export function locCaption(name, enFallback) { return isZh() ? (ZH_CAPTIONS[name] || enFallback) : enFallback; }

/* ---------------- Zones & Floors ---------------- */
const ZH_ZONES = [
  '济贫院地窖', '骸骨堂', '炼油地窟', '圣母巨烛'
];
const ZH_FLOORS = [null,
  { name: '地窖病房', quote: '病危之人被抬入此间，却鲜有人能再被抬出。' },
  { name: '圣奥德里克洗衣房', quote: '床单反复沸煮三遍，那诡异的黄渍却永不褪去。' },
  { name: '司墓人的阶梯', quote: '他掌管着钥匙、账册，以及深埋地下的缄默。' },
  { name: '上层骸骨堂', quote: '旧日修士在此将虔诚亡者垒砌成墙，股骨叠着股骨，颅骨映着颅骨。' },
  { name: '白骨唱诗班', quote: '他们唱至喉舌腐朽，至今仍未停歇。' },
  { name: '淹没墓穴', quote: '瘟疫之年积水倒灌于此，自此再未退去。' },
  { name: '炼油地窟', quote: '绝无半分浪费——这是制烛者铁一般的第一戒律。' },
  { name: '制烛工坊', quote: '一缕魂魄一支烛，一支明烛一缕魂。' },
  { name: '灯芯回廊', quote: '在最后一盏灯火之下，黑暗学会了倾听。' },
  { name: '圣母巨烛', quote: '她为我等所有人燃烧，亦因我等所有人而燃烧。' }
];
const ZH_ENDLESS_QUOTES = [
  '圣母已成余灰，而地底的饥渴才刚刚苏醒。',
  '此处早已超出济贫院的图纸，唯有蜡壁与回声无限延展。',
  '丧钟不再等待迟疑者——食芯者已嗅见你的灯油。',
  '每深一层，火焰便愈发微弱，却也愈发珍贵。'
];
const EN_ENDLESS_QUOTES = [
  'The Mother is ash, yet the hunger beneath has only just woken.',
  'Beyond every blueprint of Saint Aldric, wax walls stretch without end.',
  'The bell no longer waits — the Wick-Eater already scents your oil.',
  'Each deeper stair thins the flame, yet makes every spark worth more.'
];
export function locZone(zoneObj) { return isZh() ? (ZH_ZONES[zoneObj.id] || zoneObj.name) : zoneObj.name; }
export function locFloor(floorNum, floorObj) {
  if (floorNum > 10) {
    const depth = floorNum - 10;
    const qi = (depth - 1) % ZH_ENDLESS_QUOTES.length;
    return isZh()
      ? { name: `无尽深渊 · 深层 ${roman(depth)}`, quote: ZH_ENDLESS_QUOTES[qi] }
      : { name: `The Endless Abyss · Depth ${roman(depth)}`, quote: EN_ENDLESS_QUOTES[qi] };
  }
  if (!isZh()) return floorObj;
  return ZH_FLOORS[floorNum] || floorObj;
}

/* ---------------- Items ---------------- */
const ZH_ITEMS = {
  tonic: { name: '苦药水', desc: '恢复 35 点生命值。' },
  laudanum: { name: '鸦片酊', desc: '恢复 40 点理智值，但会使视线边缘短暂迷离。' },
  oil: { name: '提灯油', desc: '为提灯补充 35 点灯油。' },
  bandage: { name: '亚麻绷带', desc: '止住流血，并在 6 秒内缓慢恢复 25 点生命值。' },
  smelling: { name: '嗅盐', desc: '恢复全部体力，解除眩晕与受困，并恢复 10 点理智。' },
  firebomb: { name: '燃烧瓶', desc: '投掷碎裂后点燃大片区域。空壳病患极易燃烧。' },
  salt: { name: '圣化粗盐', desc: '投掷绘出辟邪盐阵，12 秒内一切邪秽不得越界。' },
  rattle: { name: '白骨响板', desc: '投掷制造刺耳响动，将游荡的亡骸引离你的方向。' },
  votive: { name: '祈福烛', desc: '在地面安放一支可燃烧 90 秒的蜡烛，其微光可安抚心神。' },
  shot: { name: '铅弹与火药', desc: '燧发手枪与喇叭枪所使用的弹药。' },
  sextonKey: { name: '司墓人钥匙', desc: '沉重而冰冷，可开启通往下一层的阶梯铁门。' },
  ironKey: { name: '铁钥匙', desc: '可开启本层某间上锁的圣匣密室。' },
};
export function locItem(k, fallbackObj) {
  if (!isZh()) return fallbackObj;
  return ZH_ITEMS[k] ? Object.assign({}, fallbackObj, ZH_ITEMS[k]) : fallbackObj;
}

/* ---------------- Weapons & Affixes ---------------- */
const ZH_WEAPONS = {
  knife: '生锈短刀', cudgel: '铁头短棒', cleaver: '屠夫切肉刀', staff: '朝圣长杖',
  sickle: '镀银镰刀', censer: '燃火香炉', axe: '掘墓人战斧', pistol: '燧发手枪', blunderbuss: '喇叭火铳'
};
const ZH_AFFIXES = {
  honed: { name: '锋锐的', desc: '伤害 +15%' },
  heavy: { name: '沉重的', desc: '伤害 +25%，击退 +40%，攻速减慢 12%' },
  swift: { name: '迅捷的', desc: '攻速 / 装填加快 15%' },
  serrated: { name: '锯齿的', desc: '+25% 几率造成流血' },
  blessed: { name: '祝圣的', desc: '可伤及灵体；暴击率 +8%' },
  burning: { name: '阴燃的', desc: '+30% 几率点燃敌人' },
  hungering: { name: '嗜血的', desc: '攻击汲取 6% 伤害转化为生命' },
  keen: { name: '致命的', desc: '暴击率 +12%' },
  long: { name: '修长的', desc: '攻击距离 +15%' },
  cursed: { name: '受诅咒的', desc: '伤害 +45%，但每次击杀消耗 3 点理智' }
};
export function locWeaponName(w) {
  if (!w) return '';
  if (!isZh()) return w.name;
  const baseName = ZH_WEAPONS[w.base] || w.name;
  if (!w.affixes || !w.affixes.length) return baseName;
  const pre = w.affixes.map(id => ZH_AFFIXES[id] ? ZH_AFFIXES[id].name : id).join('');
  return pre + baseName;
}
export function locAffixDesc(id, enDesc) {
  return isZh() && ZH_AFFIXES[id] ? ZH_AFFIXES[id].desc : enDesc;
}

/* ---------------- Relics ---------------- */
const ZH_RELICS = {
  moth: { name: '蛾影铜像', desc: '提灯的灯油消耗降低 30%。' },
  knuckle: { name: '圣人指骨', desc: '每 4 秒缓慢恢复 1 点生命值。' },
  mirror: { name: '裂痕铜镜', desc: '12% 几率使敌人的攻击直接穿透你的躯体。' },
  rosary: { name: '铁制念珠', desc: '最大理智值 +20。' },
  ash: { name: '骨灰小瓶', desc: '每次超度亡骸恢复 5 点理智值。' },
  pact: { name: '鲜血契约', desc: '造成伤害 +35%，但最大生命值降低 20%。' },
  owl: { name: '枭羽护符', desc: '可隔墙感知附近敌人的微弱余烬光点。' },
  tallowheart: { name: '烛脂之心', desc: '生命值低于 30% 时，你的攻击伤害 +40%。' },
  boots: { name: '朝圣者长靴', desc: '移动速度提升 10%，且脚步声更加轻盈隐蔽。' },
  luck: { name: '掘墓人的好运', desc: '宝箱与遗骸中可搜获更多物资。' },
  blackcandle: { name: '黑蜡烛', desc: '释放耀斑不再消耗灯油，改为消耗 8 点理智。' },
  rope: { name: '绞刑绳', desc: '每层限一次：承受致命一击时保留 1 点生命存活。' },
  leech: { name: '水蛭玻璃罐', desc: '攻击汲取 7% 造成伤害转化为生命值。' },
  glasseye: { name: '玻璃义眼', desc: '暴击率 +10%；暗处的捕兽夹会闪烁微光。' },
  bell: { name: '护佑铜铃', desc: '每层首次承受的直接打击将被完全化解。' },
  thorns: { name: '荆棘王冠', desc: '攻击你的敌人将承受 8 点反伤；最大理智 -10。' },
  coin: { name: '泣血银币', desc: '拾获的先令数量增加 50%。' },
  saltcircle: { name: '盐渍手套', desc: '投掷物品的威力与持续效果增强 40%。' },
  choirtooth: { name: '唱诗班臼齿', desc: '黑暗对理智的侵蚀速度减缓 40%。' },
  wick: { name: '圣奥德里克灯芯', desc: '提灯的照耀范围与亮度提升 25%。' },
  hourglass: { name: '沙塞漏壶', desc: '食芯者循迹而来的时间推迟 60 秒。' },
  powderhorn: { name: '火药角筒', desc: '火器装填速度加快 30%，伤害提升 20%。' },
  bonedice: { name: '白骨骰子', desc: '暴击率 +6%，暴击伤害额外提升 35%。' },
  emberheart: { name: '琉璃余烬', desc: '你的攻击有 15% 几率点燃目标。' },
  lungs: { name: '溺水者之肺', desc: '奔跑、闪避与挥击的体力消耗降低 30%。' },
  milk: { name: '圣母乳汁', desc: '苦药水与绷带的疗伤效果增强 50%。' },
  eyelid: { name: '缝合眼睑', desc: '恐怖存在对你造成的理智冲击降低 50%。' },
  lastrites: { name: '临终圣礼', desc: '击杀处于硬直状态的敌人可恢复 8 点生命。' },
  fever: { name: '狂热护符', desc: '理智低于 50% 时，你的攻击速度加快 20%。' },
  lampblack: { name: '灯烟面纱', desc: '熄灭提灯时，亡骸察觉你的距离大幅降低 40%。' },
};
export function locRelic(r) {
  if (!r || !isZh()) return r;
  return ZH_RELICS[r.id] ? Object.assign({}, r, ZH_RELICS[r.id]) : r;
}

/* ---------------- Boons ---------------- */
const ZH_BOONS = {
  brute: { name: '蛮力挥击', desc: '近战伤害 +12%。', kind: '体魄' },
  hardy: { name: '千锤百炼', desc: '最大生命值 +15。', kind: '体魄' },
  resolute: { name: '坚定意志', desc: '最大理智值 +15。', kind: '心智' },
  steady: { name: '沉稳之手', desc: '暴击率 +7%。', kind: '心智' },
  wick: { name: '明耀灯芯', desc: '提灯光照范围增加 15%。', kind: '灯火' },
  thrift: { name: '节俭之焰', desc: '提灯灯油续航延长 20%。', kind: '灯火' },
  soft: { name: '无声步履', desc: '亡骸听见你脚步声的范围缩小 35%。', kind: '暗影' },
  blood: { name: '放血疗法', desc: '每次击杀恢复 4 点生命值。', kind: '体魄' },
  nighteyes: { name: '夜视之瞳', desc: '提升暗处视力；黑暗侵蚀理智减缓 20%。', kind: '心智' },
  wind: { name: '回光喘息', desc: '体力恢复速度加快 30%。', kind: '体魄' },
  pace: { name: '朝圣疾步', desc: '移动速度提升 7%。', kind: '暗影' },
  flare: { name: '耀斑大师', desc: '耀斑消耗降低 30%，致盲范围扩大 30%。', kind: '灯火' },
  scav: { name: '暗影拾荒', desc: '在黑暗中更容易搜获灯油与先令。', kind: '暗影' },
  marks: { name: '神射手', desc: '火器装填加快 20%，伤害提升 20%。', kind: '体魄' },
  exec: { name: '处决者', desc: '对陷入硬直的敌人造成 +40% 伤害。', kind: '体魄' },
  riposte: { name: '灵巧反击', desc: '闪避后 1 秒内的下一次攻击伤害 +60%。', kind: '暗影' },
  stalwart: { name: '坚忍不拔', desc: '承受的所有伤害降低 8%。', kind: '体魄' },
  lastlight: { name: '余光再燃', desc: '每层限一次：灯油耗尽时自动复燃至 25 点。', kind: '灯火' },
  unflinch: { name: '面不改色', desc: '恐怖冲击造成的理智损失降低 30%。', kind: '心智' },
  herbal: { name: '草药学徒', desc: '苦药水与鸦片酊的效果增强 35%。', kind: '心智' },
  pyro: { name: '纵火狂热', desc: '火焰伤害 +50%，且自身免疫火焰灼烧。', kind: '灯火' },
  reader: { name: '冷眼洞悉', desc: '踏入每层伊始即显现整层地牢的地形轮廓。', kind: '心智' },
  deep: { name: '深沉吐纳', desc: '奔跑、闪避与攻击的体力消耗降低 30%。', kind: '体魄' },
  quick: { name: '迅疾出招', desc: '近战攻击速度加快 8%。', kind: '体魄' },
};
export function locBoon(b) {
  if (!b || !isZh()) return b;
  return ZH_BOONS[b.id] ? Object.assign({}, b, ZH_BOONS[b.id]) : b;
}

/* ---------------- Attributes ---------------- */
const ZH_ATTRS = {
  might: { name: '力量', desc: '每点 +6% 近战伤害，并增强击退效果。' },
  grit: { name: '坚韧', desc: '每点 +8 生命、+3 体力与 1% 伤害减免。' },
  wits: { name: '敏锐', desc: '每点 +6 理智与 +1.2% 暴击率。达到 6 点可察觉陷阱与噬人圣匣。' },
  faith: { name: '虔信', desc: '每点 +3% 提灯照距与 2% 灯油效率，并强化耀斑威力。' },
};
export function locAttr(k, fallback) {
  return isZh() && ZH_ATTRS[k] ? Object.assign({}, fallback, ZH_ATTRS[k]) : fallback;
}

/* ---------------- Classes & Difficulties ---------------- */
const ZH_CLASSES = {
  lamplighter: { name: '守灯人', tag: '微弱火苗的守望者', desc: '沉稳之手与修剪得当的灯芯。提灯续航延长 15%，释放耀斑消耗更少灯油。' },
  scavenger: { name: '拾荒者', tag: '穿行废墟的寻宝影', desc: '身手矫健且熟稔暗道。移速 +10%、脚步更轻，搜刮物资与先令增加 35%，并自带燧发手枪。' },
  heretic: { name: '异端学者', tag: '黑暗亦有回响', desc: '深谙禁忌仪轨的叛教者。耀斑改为消耗理智而非灯油；理智越低，攻击伤害最高提升 40%。' },
  penitent: { name: '忏悔者', tag: '血肉皆是罪债', desc: '历尽鞭笞而无所畏惧。生命浑厚但理智较低，每次超度亡骸恢复 3 点生命。' },
  physician: { name: '医师', tag: '苦涩药剂与沉稳枪口', desc: '携带燧发手枪与完备药箱。所有疗伤效果提升 40%，但体格较为孱弱。' },
};
const ZH_DIFFS = {
  pilgrim: { name: '朝圣者', desc: '敌人较温和，灯油更充裕，食芯者更有耐心。' },
  standard: { name: '守夜人', desc: '标准深渊体验，推荐由此启程。' },
  nightmare: { name: '梦魇', desc: '冷酷无情。献给曾直视过深渊尽头的行者。' },
};
export function locClass(k, fallback) {
  return isZh() && ZH_CLASSES[k] ? Object.assign({}, fallback, ZH_CLASSES[k]) : fallback;
}
export function locDiff(k, fallback) {
  return isZh() && ZH_DIFFS[k] ? Object.assign({}, fallback, ZH_DIFFS[k]) : fallback;
}

/* ---------------- Daily Omens ---------------- */
export const DAILY_OMENS = [
  { id: 'thinOil', zh: { name: '稀薄灯油', desc: '提灯耗油速度 +15%，但宝箱额外掉落物资。' }, en: { name: 'Thin Oil', desc: 'Lantern burns 15% faster, but chests yield richer loot.' } },
  { id: 'restless', zh: { name: '躁动亡骸', desc: '敌怪感知更敏锐，但超度后获得 +20% 洞见。' }, en: { name: 'Restless Dead', desc: 'Foes are sharper, yet grant +20% insight.' } },
  { id: 'gilded', zh: { name: '镀金圣匣', desc: '全层先令产出 +35%，苍白商贩更常现身且携高稀有度珍品。' }, en: { name: 'Gilded Vaults', desc: '+35% shillings found, and the Pale Merchant appears oftener with rarer wares.' } },
  { id: 'earlyBell', zh: { name: '早鸣丧钟', desc: '食芯者提早 35 秒降临，但开局额外获赠一瓶灯油。' }, en: { name: 'Early Bell', desc: 'The Wick-Eater comes 35s sooner, but you begin with an extra flask of oil.' } },
  { id: 'clearMind', zh: { name: '清明守心', desc: '黑暗对理智的侵蚀减缓 25%，适合潜行熄灯探索。' }, en: { name: 'Clear Mind', desc: 'Darkness drains sanity 25% slower — ideal for stealth.' } },
];
export function locOmen(omen) {
  if (!omen) return { name: '', desc: '' };
  return isZh() ? omen.zh : omen.en;
}

/* ---------------- Enemies & Elites ---------------- */
const ZH_ENEMIES = {
  hollow: { name: '空壳病患', lore: '在躯壳停止呼吸前，内在微光便已被榨干的病患。他们循着暖意与声响在死去之地徘徊，徒劳摸索着再也握不住的火焰。' },
  crawler: { name: '匍匐者', lore: '学会在黑暗中四肢着地疾行的扭曲之物。它憎恶光明——只要举高提灯，它便会嘶嘶环绕而不敢轻进，静候你失神的刹那。' },
  mourner: { name: '哀悼者', lore: '被注视时绝不移动一步。将灯光锁在它身上，它便如披纱石像般凝固；一旦移开视线，它转瞬便至你肩侧。唯有耀斑能将其暂时驱散。' },
  choir: { name: '白骨唱诗班', lore: '自骸骨堂墙壁剥落却仍吟唱守夜圣咏的颅骨群。歌声会啃噬神智并唤来四方亡骸——切断视线，歌声便会失去你的踪迹。' },
  wretch: { name: '烛脂孽物', lore: '油釜粗劣撇沫后的残渣，仅如蜡块记住模具般残留着人的记忆。它自内而外燃烧，临死之际更会猛烈爆裂。' },
  mimic: { name: '噬人圣匣', lore: '生出獠牙的圣骨匣。敏锐之人贴近时能听见箱中缓缓起伏的呼吸声。它腹中确实守着真正的珍宝。' },
  eater: { name: '食芯者', lore: '专为久留之人而来。它吞噬途经的一切火光——蜡烛、火盆、提灯乃至双眸。它无法被杀死，只能借耀斑短暂致盲；若知晓阶梯方位，尚可逃出生天。' },
  boss: { name: '烛脂圣母', lore: '由数百灵魂熬炼而成的圣母巨烛。她以窃取的微光照看深渊。在她的百道齐鸣之中，有一道声音酷似你的妹妹。' },
};
const ZH_ELITES = {
  hulking: '魁梧的', swift: '迅疾的', burning: '灼燃的', shrouded: '幽影的', rabid: '狂暴的'
};
export function locEnemy(type, fallback) {
  return isZh() && ZH_ENEMIES[type] ? Object.assign({}, fallback, ZH_ENEMIES[type]) : fallback;
}
export function locEnemyDisplayName(e) {
  if (!isZh()) return e.name;
  const base = ZH_ENEMIES[e.type] ? ZH_ENEMIES[e.type].name : e.def.name;
  return e.elite ? (ZH_ELITES[e.elite.id] || e.elite.name) + base : base;
}

/* ---------------- All 22 Gothic Lore Notes ---------------- */
const ZH_NOTES = {
  1: {
    title: '入院登记簿，第 212 页',
    text: '本周自下城区收容九人。高热、痢疾，另有一人灼伤（灯油所致）。\n\n赫斯克修士请求将濒死病患转入地窖病房「以求清静」。奥尔德斯神父准许了。\n\n我实在不解，教堂墓园尚有大片空地，地窖为何却需要如此之多的病床。\n\n—— A.'
  },
  2: {
    title: '一封未寄出的信（其一）',
    text: '亲爱的{sib}：\n\n修女们都说我有安抚临终之人的天赋。只要我握住他们的手，他们便不再恐惧。济贫院里很暖和，处处飘着蜂蜡的香气。\n\n奥尔德斯神父说，这里的蜡烛非同寻常——全由我们亲手熬炼而成。我学到了好多东西。\n\n别让母亲担心。\n\n—— 你的妹妹 玛莲'
  },
  3: {
    title: '洗衣值班表（残页）',
    text: '丙号病房之床单须沸煮三遍。\n\n严禁将丙号病房亚麻布送交镇上洗衣妇。凡洗不净之污渍，一律焚毁。\n\n若有修女追问为何污渍呈蜡黄色且散发烛油气味，即刻令其向赫斯克修士禀报。'
  },
  4: {
    title: '安塞尔修士的忏悔书',
    text: '是我亲手把老温娜抬下去的。她还没有死。神父说她只是沉睡了，不会感到丝毫痛苦。\n\n制烛者将她抬下了底层的阶梯，紧接着我便听见油釜开始咕嘟沸腾。\n\n主啊宽恕我——用她熬炼出的那支蜡烛，燃得竟那样明亮。'
  },
  5: {
    title: '司墓人的警示',
    text: '致在我之后拾起这串钥匙之人：\n\n每层通往地下的阶梯铁门皆自上而锁。我将钥匙藏于空壳病患把守的房间——它们总会聚拢在尚存我掌心余温的钥匙周围。\n\n若你正读到这页纸，说明这里的灯火已经熄灭。\n\n别停下脚步。切莫久留。'
  },
  6: {
    title: '一封未寄出的信（其二）',
    text: '{sib}：\n\n地窖里的病患很不对劲。他们没有死去。他们先是停止了呼吸，可几个钟头后，竟又直挺挺地坐了起来。\n\n奥尔德斯神父称他们为「空壳病患」。他说，他们的光已经走了，只是躯壳还不自知。\n\n神父严令我不许写下这些。可我偏要写。\n\n—— 玛莲'
  },
  7: {
    title: '一幅孩童的炭笔画',
    text: '（画在一张赞美诗谱的背面。画面中一个小小的身影捧着蜡烛，身后矗立着一个极其高大、没有五官、双臂垂地的人影。）\n\n画纸下方，以孩童一笔一划的字迹写着：\n\n高个子吃蜡烛。\n钟声一响他就来了。\n别留下。别留下。别留下。'
  },
  8: {
    title: '安塞尔修士的日记',
    text: '在这深处，旧日修士们将亡者骸骨垒砌成墙。我曾觉得那庄严而美丽。\n\n如今每当烛火摇曳，我总能听见那些颅骨在吟唱。赫斯克修士说那只是风穿过眼窝的声音。\n\n这么深的地底，哪来的风。'
  },
  9: {
    title: '一封未寄出的信（其三）',
    text: '{sib}——\n\n我找到了通往更下层的阶梯。底下有一种光，可那不是火焰。它在低鸣。空壳病患像飞蛾一样朝它走去。\n\n我突然明白，这些蜡烛根本不是为了驱赶什么东西。\n\n它们是在喂养着什么。'
  },
  10: {
    title: '批注过的赞美诗集',
    text: '「只要圣母犹燃，白骨唱诗班便永唱守夜圣咏。」\n\n书页边缘被人用力潦草地刻画，笔尖几乎划破纸背：\n\n他们不是唱给圣母听的。他们是在唱醒「祂」。\n捂住耳朵。打断他们的视线。歌声追不上它看不见的人。'
  },
  11: {
    title: '阿加特修女的日记',
    text: '哀悼者被注视时不会迈步。我想它们生性羞怯，正如悲伤本身一样羞怯。\n\n只要将提灯照在它们身上，它们便如雕塑般伫立不动。可只要你转过身，它们转眼就在你肩头低泣。\n\n骤然迸发的强光能将它们彻底惊退——至少能换来片刻安宁。'
  },
  12: {
    title: '淹没墓穴账册',
    text: '瘟疫之年洪水倒灌。下葬四十一人。捞出以供熬炼者，四十一人。\n\n此间积水按理早该结冰，却始终未曾冻结。\n\n地底有什么东西一直在下面温热着它。'
  },
  13: {
    title: '一封未寄出的信（其四）',
    text: '{sib}，如果你来找我——我知道你一定会来，你从来不听劝——多带些灯油。比你以为需要的还要多。\n\n这里的黑暗不是空的，它会沉甸甸地压在你肩上。刚才我的灯熄灭了一瞬，我听见黑暗在呼吸，那声音竟像极了如释重负的叹息。\n\n—— 玛莲'
  },
  14: {
    title: '布道残篇',
    text: '我等脚下沉睡着「空洞」，它先于诸圣而生，亦将晚于诸圣而存。\n\n它是无口之饥渴，吞噬世间一切光亮——唯有一光例外。\n\n出于爱意、心甘情愿赠予之光，是它无法吞噬的。\n\n于是我们熬炼。于是我们献上。于是我们得救。\n\n—— 奥尔德斯·维恩神父'
  },
  15: {
    title: '制烛者戒律',
    text: '依圣奥德里克之规制熬炼法：\n\n取初归沉寂之魂一缕。置入底层油釜七个时辰。待金光浮现之时撇取烛脂。\n\n切勿撇取嘶鸣的那一层，那会毁了灯芯。\n\n灌模、凝蜡、祝圣。一支上等好烛可燃四十个长夜。'
  },
  16: {
    title: '赫斯克修士的笔记',
    text: '孽物是油釜撇沫草率后残留的废料。它们记住自己曾为人，就像蜡块勉强记住模具的轮廓。\n\n火焰吓不倒它们。\n\n它们本身就是蛰伏的烈焰。当其中一只倒下时，务必退到远处。'
  },
  17: {
    title: '安塞尔修士的绝笔',
    text: '我绝不再熬炼任何一个人。\n\n奥尔德斯神父竟亲自走入了圣母巨烛之中——「从内里照看她，」他是这样说的。如今她动了起来。如今她用他的声音说话，用温娜的声音说话，用上百人的声音齐声说话。\n\n主啊救我。我好像听见了玛莲的声音。'
  },
  18: {
    title: '一封未寄出的信（其五）',
    text: '{sib}。\n\n我如今在蜡里面了。已经不再痛了。这里有那么多人，大家都太累了。\n\n如果你走到了圣母面前，请叫我的名字。就像小时候我怕黑时，你在床边呼唤我的那样。\n\n我会听见的。我会帮你放我们大家离开。'
  },
  19: {
    title: '司墓人的最后记述',
    text: '如今每一层都有食芯者在游荡。凡是久留不前的人，它都会步步紧逼。\n\n我已把自己连同账册与最后一支蜡烛反锁在室内。\n\n无论你是谁：深渊奖赏迅捷者，吞噬迟疑者。丧钟一响，立刻寻找阶梯。'
  },
  20: {
    title: '钉在木箱上的字条',
    text: '「苍白商贩不收任何货，却出售一切物。只认先令。」\n\n下方换了另一种笔迹写着：\n\n济贫院建起之前他就在这儿了，济贫院化为废墟后他也仍会在。别问他的名字。别让他看见你在数钱。'
  },
  21: {
    title: '刻在床架上的抓痕',
    text: '我数了数这里的蜡烛。\n\n蜡烛的数量，比收容过的病患还要多。\n\n多出来的蜡烛是从哪来的？多出来的蜡烛是从哪来的？多出来的蜡烛是'
  },
  22: {
    title: '丙号病房护理记录',
    text: '4 号病床——病患恳求夜间留灯。已驳回（灯油短缺）。\n\n黎明时发现该病患十指磨至见骨，正试图徒手凿穿墙壁爬向礼拜堂的烛台。\n\n4 号病床已重新分配。'
  },
};
export function locNote(n, sibNameOrIdx, fallbackName = null) {
  const name = typeof sibNameOrIdx === 'number'
    ? resolvePilgrimName(sibNameOrIdx, fallbackName)
    : resolvePilgrimName(null, sibNameOrIdx || fallbackName);
  if (!isZh()) return { title: n.title, text: n.text.replace(/\{sib\}/g, name) };
  const zn = ZH_NOTES[n.id];
  if (!zn) return { title: n.title, text: n.text.replace(/\{sib\}/g, name) };
  return { title: zn.title, text: zn.text.replace(/\{sib\}/g, name) };
}

/* ---------------- Achievements & Upgrades & Shrine Offers ---------------- */
const ZH_ACH = {
  kill1: { name: '初现微光', desc: '超度第一具游荡亡骸。' },
  floor2: { name: '步步深入', desc: '抵达第二层地窖。' },
  floor4: { name: '置身骸骨', desc: '踏入骸骨堂。' },
  floor7: { name: '油釜深处', desc: '踏入炼油地窟。' },
  floor10: { name: '最后阶梯', desc: '伫立于圣母巨烛面前。' },
  win: { name: '旅途终章', desc: '亲手为这场降临画上句号。' },
  winlight: { name: '长夜守灯', desc: '以提灯重燃圣母巨烛。' },
  windark: { name: '永夜降临', desc: '亲手掐灭圣母巨烛。' },
  wintrue: { name: '玛莲的慈悲', desc: '呼唤她的名字，达成真结局。' },
  nightmare: { name: '永恒守夜', desc: '在梦魇难度下通关降临。' },
  eater: { name: '死神擦肩', desc: '在食芯者追猎下成功踏下阶梯。' },
  lightless: { name: '无光行者', desc: '开局熄灯并在黑暗中走完一整层。' },
  untouched: { name: '纤尘不染', desc: '毫发无伤地通过一整层。' },
  quick: { name: '疾燃之芯', desc: '在三分钟内通过一整层。' },
  mimic: { name: '贪婪圣匣', desc: '斩杀一只噬人圣匣。' },
  banish: { name: '目不转睛', desc: '用耀斑驱散哀悼者。' },
  relics5: { name: '圣物行囊', desc: '同时携带五件遗物。' },
  lvl10: { name: '深渊大悟', desc: '角色等级达到 10 级。' },
  pyre: { name: '焚葬火堆', desc: '单次降临中烧死三名敌人。' },
  gun: { name: '火药与祈祷', desc: '使用火器击杀一名敌人。' },
  notes10: { name: '档案学者', desc: '累计寻回十页文献残页。' },
  notesall: { name: '全部真相', desc: '寻回深渊中全部二十二页残页。' },
  shrine: { name: '鲜血祭品', desc: '在圣奥德里克神龛献祭。' },
  merchant: { name: '苍白交易', desc: '向苍白商贩购买一件物品。' },
  madness: { name: '癫狂余生', desc: '在理智归零陷入癫狂后仍成功下楼。' },
  keeper: { name: '守焰之人', desc: '单次降临中点燃十座火盆。' },
};
export function locAch(a) { return isZh() && ZH_ACH[a.id] ? Object.assign({}, a, ZH_ACH[a.id]) : a; }

const ZH_UPGRADES = {
  hp: { name: '旧日伤疤', desc: '最大生命值 +10。' },
  san: { name: '钢铁意志', desc: '最大理智值 +10。' },
  oil: { name: '深腹油壶', desc: '每次降临开局额外携带一瓶提灯油。' },
  tonic: { name: '行旅备粮', desc: '每次降临开局额外携带一瓶苦药水。' },
  coins: { name: '司墓人钱袋', desc: '开局额外携带 25 枚先令。' },
  lantern: { name: '精修灯芯', desc: '提灯光照范围永久提升 8%。' },
  reroll: { name: '三思后行', desc: '每次升级可重掷一次恩赐选项。' },
  boon4: { name: '深渊垂青', desc: '升级时可从四项恩赐中抉择。' },
  heirloom: { name: '家传信物', desc: '每次降临开局随机额外获赠一件遗物。' },
  credit: { name: '苍白赊账', desc: '苍白商贩的商品价格降低 15%。' },
};
export function locUpgrade(u) { return isZh() && ZH_UPGRADES[u.id] ? Object.assign({}, u, ZH_UPGRADES[u.id]) : u; }

const ZH_SHRINES = {
  blood: { name: '滴血祭石', desc: '本层最大生命值降低 25%，换取一件遗物。' },
  mind: { name: '敞开心智', desc: '消耗 35 点理智值，立即获得足够升至下一级的洞见。' },
  oil: { name: '以油饲焰', desc: '倾倒 30 点灯油，立即回满理智并永久 +10 最大理智。' },
  coin: { name: '什一奉献', desc: '支付 45 先令，换取苦药水、鸦片酊与提灯油各一瓶。' },
  pray: { name: '低声祈祷', desc: '圣人或许回应（随机属性 +1）——但黑暗中别的存在也可能听见。' },
  relic: { name: '献出遗物', desc: '交出最近获得的一件遗物，换取 2 点属性点。' },
};
export function locShrine(o) { return isZh() && ZH_SHRINES[o.id] ? Object.assign({}, o, ZH_SHRINES[o.id]) : o; }

export function locCause(cause) {
  if (!isZh()) return cause;
  const map = UI_DICT.zh.causes;
  if (map[cause]) return map[cause];
  // Also match English enemy names if set on cause
  for (const [k, v] of Object.entries(ZH_ENEMIES)) {
    if (cause && cause.toLowerCase().includes(k)) return v.name;
  }
  const enToZh = {
    'The Hollowed': '空壳病患', 'Crawler': '匍匐者', 'The Mourner': '哀悼者',
    'Bone Choir': '白骨唱诗班', 'Tallow Wretch': '烛脂孽物', 'Hungering Reliquary': '噬人圣匣',
    'The Wick-Eater': '食芯者', 'The Mother of Tallow': '烛脂圣母'
  };
  return enToZh[cause] || cause;
}

export function formatFloorOrder(n) { return isZh() ? String(n) : ordinal(n); }
export function formatRomanFloor(n) { return isZh() ? `第 ${roman(n)} 层` : `Floor ${roman(n)}`; }
export { fmtTime };
