/**
 * INFALL V2 Core Module
 * Pure, DOM-independent state, i18n (EN/中文), scale formatting,
 * safe localStorage persistence (infall.v2.*), lensing/accessibility presets,
 * Nearest-Edible Gravitational Compass math, and Cosmic Scale Speedrun splits.
 */

export const LY = 9460730472580800;
export const AU = 149597870700;
export const RS_START = 0.005; // 1 cm diameter
export const NS = 22e8 * LY;   // Observable universe final radius
export const VR = 2.2;         // Swallow ratio threshold (r < VR * rs)
export const H2 = 12;          // Drain ratio threshold (rs >= r / H2)

export const STORAGE_KEYS = {
  save: "infall.v2.save",
  splits: "infall.v2.splits",
  legacyV1: "infall-save-v1"
};

export const LENSING_PRESETS = {
  high: { id: "high", uSteps: 110, uStepK: 0.11 },
  med:  { id: "med",  uSteps: 76,  uStepK: 0.15 },
  low:  { id: "low",  uSteps: 48,  uStepK: 0.22 }
};

export const LENSING_ORDER = ["high", "med", "low"];

export const SPEEDRUN_TIERS = [
  { id: "station",   rs: 50,         diam: 100 },
  { id: "planetary", rs: 5e5,        diam: 1e6 },
  { id: "stellar",   rs: 5e8,        diam: 1e9 },
  { id: "nebular",   rs: 0.5 * LY,   diam: 1 * LY },
  { id: "galactic",  rs: 5000 * LY,  diam: 1e4 * LY },
  { id: "cosmic",    rs: 2.5e8 * LY, diam: 5e8 * LY },
  { id: "complete",  rs: NS,         diam: 2 * NS }
];

export const LANDMARK_I18N = {
  en: {
    hubble:     { name: "Hubble Space Telescope" },
    iss:        { name: "International Space Station" },
    bennu:      { name: "Asteroid Bennu" },
    halley:     { name: "Halley's Comet" },
    phobos:     { name: "Phobos" },
    cygx1:      { name: "Cygnus X-1" },
    vesta:      { name: "Vesta" },
    ceres:      { name: "Ceres" },
    pluto:      { name: "Pluto" },
    moon:       { name: "The Moon" },
    mercury:    { name: "Mercury" },
    titan:      { name: "Titan" },
    mars:       { name: "Mars" },
    siriusb:    { name: "Sirius B", note: "a dead star the size of Earth" },
    venus:      { name: "Venus" },
    earth:      { name: "Earth" },
    neptune:    { name: "Neptune" },
    uranus:     { name: "Uranus" },
    saturn:     { name: "Saturn" },
    jupiter:    { name: "Jupiter" },
    proxima:    { name: "Proxima Centauri" },
    sun:        { name: "The Sun" },
    sirius:     { name: "Sirius" },
    vega:       { name: "Vega" },
    sgra:       { name: "Sagittarius A*" },
    arcturus:   { name: "Arcturus" },
    aldebaran:  { name: "Aldebaran" },
    rigel:      { name: "Rigel" },
    betelgeuse: { name: "Betelgeuse" },
    vycma:      { name: "VY Canis Majoris" },
    m87:        { name: "M87*" },
    ton618:     { name: "TON 618" },
    helix:      { name: "Helix Nebula" },
    crab:       { name: "Crab Nebula" },
    pleiades:   { name: "The Pleiades" },
    orion:      { name: "Orion Nebula" },
    omegacen:   { name: "Omega Centauri" },
    carina:     { name: "Carina Nebula" },
    smc:        { name: "Small Magellanic Cloud" },
    lmc:        { name: "Large Magellanic Cloud" },
    milkyway:   { name: "The Milky Way" },
    andromeda:  { name: "Andromeda Galaxy" },
    ic1101:     { name: "IC 1101" },
    virgo:      { name: "Virgo Cluster" },
    laniakea:   { name: "Laniakea Supercluster" },
    sloan:      { name: "Sloan Great Wall" }
  },
  zh: {
    hubble:     { name: "哈勃空间望远镜" },
    iss:        { name: "国际空间站" },
    bennu:      { name: "小行星贝努" },
    halley:     { name: "哈雷彗星" },
    phobos:     { name: "火卫一" },
    cygx1:      { name: "天鹅座 X-1" },
    vesta:      { name: "灶神星" },
    ceres:      { name: "谷神星" },
    pluto:      { name: "冥王星" },
    moon:       { name: "月球" },
    mercury:    { name: "水星" },
    titan:      { name: "土卫六（泰坦）" },
    mars:       { name: "火星" },
    siriusb:    { name: "天狼星 B", note: "一颗与地球相当的致密白矮星" },
    venus:      { name: "金星" },
    earth:      { name: "地球" },
    neptune:    { name: "海王星" },
    uranus:     { name: "天王星" },
    saturn:     { name: "土星" },
    jupiter:    { name: "木星" },
    proxima:    { name: "比邻星" },
    sun:        { name: "太阳" },
    sirius:     { name: "天狼星" },
    vega:       { name: "织女星" },
    sgra:       { name: "人马座 A*" },
    arcturus:   { name: "大角星" },
    aldebaran:  { name: "毕宿五" },
    rigel:      { name: "参宿七" },
    betelgeuse: { name: "参宿四" },
    vycma:      { name: "大犬座 VY" },
    m87:        { name: "M87* 黑洞" },
    ton618:     { name: "TON 618" },
    helix:      { name: "螺旋星云" },
    crab:       { name: "蟹状星云" },
    pleiades:   { name: "昴星团" },
    orion:      { name: "猎户座大星云" },
    omegacen:   { name: "半人马座 ω 星团" },
    carina:     { name: "船底座星云" },
    smc:        { name: "小麦哲伦星系" },
    lmc:        { name: "大麦哲伦星系" },
    milkyway:   { name: "银河系" },
    andromeda:  { name: "仙女座星系" },
    ic1101:     { name: "IC 1101 星系" },
    virgo:      { name: "室女座星系团" },
    laniakea:   { name: "拉尼亚凯亚超星系团" },
    sloan:      { name: "史隆长城" }
  }
};

export const MICRO_I18N = {
  en: {
    micrometeoroid: "a micrometeoroid",
    white_paint:    "a fleck of white paint",
    grey_primer:    "a fleck of grey primer",
    slag:           "a bead of rocket-motor slag",
    coolant:        "a frozen droplet of reactor coolant",
    ice_crystal:    "an ice crystal",
    shaving:        "a metal shaving",
    gold_foil:      "a scrap of gold foil",
    screw:          "a lost screw",
    solar_cell:     "a chip of solar cell"
  },
  zh: {
    micrometeoroid: "一颗微陨石",
    white_paint:    "一片白色漆屑",
    grey_primer:    "一片灰色底漆屑",
    slag:           "一粒火箭发动机熔渣",
    coolant:        "一滴冻结的反应堆冷却剂",
    ice_crystal:    "一颗冰晶",
    shaving:        "一缕金属碎屑",
    gold_foil:      "一片金箔碎片",
    screw:          "一颗遗失的螺丝",
    solar_cell:     "一块太阳能电池碎片"
  }
};

export const POOL_NAMES = {
  en: {
    rock:      "Asteroid",
    rocky:     "Planet",
    gas:       "Gas Giant",
    star:      "Star",
    moon:      "Moon",
    sprite:    "Cosmic Structure",
    comsat:    "Satellite",
    cubesat:   "CubeSat",
    shard0:    "Debris",
    shard1:    "Debris",
    shard2:    "Debris",
    bolt:      "Debris",
    foil:      "Foil",
    frag:      "Solar Fragment",
    station:   "Station",
    telescope: "Telescope",
    hole:      "Black Hole"
  },
  zh: {
    rock:      "小天体",
    rocky:     "岩质行星",
    gas:       "气态巨行星",
    star:      "恒星",
    moon:      "卫星",
    sprite:    "深空天体",
    comsat:    "通信卫星",
    cubesat:   "立方星",
    shard0:    "轨道碎片",
    shard1:    "轨道碎片",
    shard2:    "轨道碎片",
    bolt:      "轨道零件",
    foil:      "金属箔",
    frag:      "电池碎片",
    station:   "空间站",
    telescope: "望远镜",
    hole:      "黑洞"
  }
};

export const COMPARISONS = [
  [0.0127,                 "a marble",          "一颗弹珠"],
  [0.22,                   "a football",        "一只足球"],
  [1.8,                    "a person",          "一个成年人"],
  [12,                     "a bus",             "一辆巴士"],
  [109,                    "the Space Station", "国际空间站"],
  [828,                    "the tallest building","世界最高楼"],
  [8849,                   "Mount Everest",     "珠穆朗玛峰"],
  [42e3,                   "a marathon",        "马拉松全程"],
  [3474800,                "the Moon",          "月球"],
  [12742e3,                "Earth",             "地球"],
  [139822e3,               "Jupiter",           "木星"],
  [13914e5,                "the Sun",           "太阳"],
  [2 * AU,                 "Earth's orbit",     "地球公转轨道"],
  [60.1 * AU,              "Neptune's orbit",   "海王星公转轨道"],
  [1 * LY,                 "a light-year",      "一光年"],
  [8.6 * LY,               "the gap to Sirius", "到天狼星的距离"],
  [105700 * LY,            "the Milky Way",     "银河系"],
  [25e5 * LY,              "the gap to Andromeda","到仙女座星系的距离"],
  [52e7 * LY,              "Laniakea",          "拉尼亚凯亚超星系团"]
];

export const I18N = {
  en: {
    pageTitle: "INFALL: you are the black hole",
    titleH1: "INFALL",
    titleDesc: "You are a black hole one centimetre wide, in orbit above Earth. Everything smaller than you falls in. Everything else is next.",
    titleFootnote: "Sizes are real. Distances are squeezed so there is always something to eat.",
    begin: "Begin",
    starting: "Starting",
    startOver: "Start over",
    continueAt: "Continue at {size}",
    everythingEaten: "Everything eaten",
    soundOn: "Sound on",
    soundOff: "Sound off",
    fullScreen: "Full screen",
    exitFullScreen: "Exit full screen",
    iosFullscreen: "For full screen: Share, then Add to Home Screen",
    langButton: "Language: EN / 中文",
    yourBest: "Your best: {size}",
    bestClear: "Best speedrun: {time}",
    beatTarget: "Beat {size}",
    paused: "Paused",
    pauseLabel: "Pause",
    keepEating: "Keep eating",
    endRun: "End run",
    back: "Back",
    eatenHeading: "Eaten: {n} of {total}",
    rulerStart: "1 cm",
    rulerEnd: "the largest things known",
    widerThan: "wider than {thing}",
    ateLine: "ate {name}, {size}",
    swallowedYou: "{name} swallowed you",
    biggerThanYou: ", bigger than you",
    dimLong: "{size} long",
    dimWide: "{size} wide",
    dimEventHorizon: "event horizon {size} wide",
    dimApproxWide: "about {size} wide",
    dimExactWide: "{size} wide",
    hintMovePre: "Move with ",
    hintMoveOr: " or the arrow keys",
    hintDrag: "Drag to move",
    hintRun: "{name} is bigger than you. Move away from it.",
    hintDrain: "Too big to swallow whole. Stay close and drain it.",
    hintLost: "Fly into anything smaller than you",
    nothingLeft: "Nothing is left",
    youAteAllIn: "You ate everything in",
    timeLabel: "Time",
    thingsSwallowed: "Things swallowed",
    thenYouWaited: "Then you waited",
    biggestEaten: "Biggest thing eaten",
    nothingYet: "Nothing yet",
    retry: "Retry",
    share: "Share / Export",
    shareDone: "Card exported",
    endLine1: "Nothing is left to eat.",
    endLine2: "Black holes do not last forever. They leak, slowly. So now you wait.",
    yearsUnit: "years",
    runSummary: "1 cm to {size} in {time}",
    cardBiggest: "Biggest thing eaten: {name}",
    cardPrompt: "Can you beat it?",
    cardFooter: "INFALL · V2",
    settingsTitle: "Settings",
    lensingLabel: "Lensing Quality",
    lensing_high: "High (110)",
    lensing_med: "Med (76)",
    lensing_low: "Low (48)",
    flashLabel: "Reduced Flash",
    speedrunHudLabel: "Speedrun HUD",
    on: "On",
    off: "Off",
    splitsTitle: "Cosmic Scale Splits",
    splitsBestCol: "PB",
    splitsCurCol: "Run",
    resetSplits: "Reset PBs",
    nextTierPrefix: "Next: {tier}",
    splitHit: "{tier} {time}",
    newPB: "PB!",
    compassDrain: "Drain",
    tier_station:   "100 m · Station",
    tier_planetary: "1,000 km · Planetary",
    tier_stellar:   "1M km · Stellar",
    tier_nebular:   "1 ly · Nebular",
    tier_galactic:  "10k ly · Galactic",
    tier_cosmic:    "500M ly · Cosmic Web",
    tier_complete:  "Universe · Complete",
    unit_mm: "mm",
    unit_cm: "cm",
    unit_m: "m",
    unit_km: "km",
    unit_mkm: "million km",
    unit_au: "AU",
    unit_ly_one: "light-year",
    unit_ly_many: "light-years",
    unit_kly: "thousand light-years",
    unit_mly: "million light-years",
    unit_bly: "billion light-years"
  },
  zh: {
    pageTitle: "INFALL · 坠入：你是黑洞",
    titleH1: "INFALL",
    titleDesc: "你是近地轨道上一枚一厘米宽的黑洞。所有比你小的物体都会坠入视界；其余万物，只是迟早而已。",
    titleFootnote: "天体尺度严格真实；间距经过压缩，让你随时都有目标可吞噬。",
    begin: "开始吞噬",
    starting: "正在进入",
    startOver: "重新开始",
    continueAt: "从 {size} 继续",
    everythingEaten: "已吞噬图鉴",
    soundOn: "声音：开",
    soundOff: "声音：关",
    fullScreen: "全屏",
    exitFullScreen: "退出全屏",
    iosFullscreen: "全屏提示：点击“分享”，然后选择“添加到主屏幕”",
    langButton: "语言：中文 / EN",
    yourBest: "历史最大：{size}",
    bestClear: "最快通关：{time}",
    beatTarget: "挑战目标：{size}",
    paused: "已暂停",
    pauseLabel: "暂停",
    keepEating: "继续吞噬",
    endRun: "结束本局",
    back: "返回",
    eatenHeading: "已吞噬：{n} / {total}",
    rulerStart: "1 厘米",
    rulerEnd: "已知宇宙最大尺度",
    widerThan: "已宽于{thing}",
    ateLine: "吞噬了{name}（{size}）",
    swallowedYou: "你被{name}吞噬了",
    biggerThanYou: "，比你更大",
    dimLong: "长 {size}",
    dimWide: "宽 {size}",
    dimEventHorizon: "事件视界宽 {size}",
    dimApproxWide: "约 {size} 宽",
    dimExactWide: "{size} 宽",
    hintMovePre: "按 ",
    hintMoveOr: " 或方向键移动",
    hintDrag: "拖动以移动",
    hintRun: "{name}比你更大，快远离它！",
    hintDrain: "体积太大无法整颗吞下，靠近持续吸积。",
    hintLost: "飞向任何比你小的天体",
    nothingLeft: "万物归零",
    youAteAllIn: "吞尽万物用时",
    timeLabel: "本局用时",
    thingsSwallowed: "吞噬天体总数",
    thenYouWaited: "而后你等待了",
    biggestEaten: "吞噬的最大天体",
    nothingYet: "尚无",
    retry: "再来一局",
    share: "导出战报图",
    shareDone: "已导出战报",
    endLine1: "宇宙已再无一物可吞。",
    endLine2: "黑洞并非永恒。它们会极其缓慢地通过霍金辐射蒸发。于是，你开始了漫长的等待。",
    yearsUnit: "年",
    runSummary: "在 {time} 内从 1 厘米成长至 {size}",
    cardBiggest: "吞噬的最大天体：{name}",
    cardPrompt: "你能超越这个纪录吗？",
    cardFooter: "INFALL · V2",
    settingsTitle: "系统设置",
    lensingLabel: "引力透镜步数",
    lensing_high: "高 (110)",
    lensing_med: "中 (76)",
    lensing_low: "低 (48)",
    flashLabel: "减弱闪烁",
    speedrunHudLabel: "速通分段 HUD",
    on: "开",
    off: "关",
    splitsTitle: "宇宙尺度速通分段",
    splitsBestCol: "最佳",
    splitsCurCol: "当前",
    resetSplits: "重置分段纪录",
    nextTierPrefix: "下一阶：{tier}",
    splitHit: "{tier} {time}",
    newPB: "新纪录!",
    compassDrain: "可吸积",
    tier_station:   "100 米 · 空间站",
    tier_planetary: "1,000 千米 · 行星",
    tier_stellar:   "100万千米 · 恒星",
    tier_nebular:   "1 光年 · 星云",
    tier_galactic:  "1万光年 · 星系",
    tier_cosmic:    "5亿光年 · 宇宙网",
    tier_complete:  "宇宙终点 · 归零",
    unit_mm: "毫米",
    unit_cm: "厘米",
    unit_m: "米",
    unit_km: "千米",
    unit_mkm: "百万千米",
    unit_au: "天文单位",
    unit_ly_one: "光年",
    unit_ly_many: "光年",
    unit_kly: "千光年",
    unit_mly: "百万光年",
    unit_bly: "十亿光年"
  }
};

export function normalizeLang(lang) {
  return lang === "zh" ? "zh" : "en";
}

export function t(lang, key, vars = null) {
  const l = normalizeLang(lang);
  const dict = I18N[l];
  let str = dict[key];
  if (str === undefined) str = I18N.en[key] ?? key;
  if (!vars) return str;
  return str.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : ""));
}

export function landmarkName(id, lang = "en", fallback = "") {
  const l = normalizeLang(lang);
  return LANDMARK_I18N[l][id]?.name ?? LANDMARK_I18N.en[id]?.name ?? fallback ?? id;
}

export function landmarkNote(id, lang = "en") {
  const l = normalizeLang(lang);
  return LANDMARK_I18N[l][id]?.note ?? LANDMARK_I18N.en[id]?.note ?? "";
}

export function microName(id, lang = "en", fallback = "") {
  const l = normalizeLang(lang);
  return MICRO_I18N[l][id] ?? MICRO_I18N.en[id] ?? fallback ?? id;
}

export function poolLabel(pool, lang = "en") {
  const l = normalizeLang(lang);
  return POOL_NAMES[l][pool] ?? POOL_NAMES.en[pool] ?? pool;
}

export function formatNumber(val, maxFrac = 2, minFrac = 0) {
  if (!Number.isFinite(val)) return "0";
  return val.toLocaleString("en-US", {
    maximumFractionDigits: maxFrac,
    minimumFractionDigits: minFrac
  });
}

export function formatLengthParts(meters, lang = "en", fixedDecimals = false) {
  const l = normalizeLang(lang);
  const fmt = (n) => {
    if (n >= 100) return formatNumber(Math.round(n), 0, 0);
    if (n >= 10) return formatNumber(n, 1, fixedDecimals ? 1 : 0);
    return formatNumber(n, 2, fixedDecimals ? 2 : 0);
  };
  if (meters < 0.01) return [fmt(meters * 1e3), t(l, "unit_mm")];
  if (meters < 1) return [fmt(meters * 100), t(l, "unit_cm")];
  if (meters < 1e3) return [fmt(meters), t(l, "unit_m")];
  const km = meters / 1e3;
  if (km < 1e6) return [fmt(km), t(l, "unit_km")];
  if (meters < 0.1 * AU) return [fmt(km / 1e6), t(l, "unit_mkm")];
  if (meters < 1e3 * AU) return [fmt(meters / AU), t(l, "unit_au")];
  const ly = meters / LY;
  if (ly < 1e3) return [fmt(ly), ly === 1 ? t(l, "unit_ly_one") : t(l, "unit_ly_many")];
  if (ly < 1e6) return [fmt(ly / 1e3), t(l, "unit_kly")];
  if (ly < 1e9) return [fmt(ly / 1e6), t(l, "unit_mly")];
  return [fmt(ly / 1e9), t(l, "unit_bly")];
}

export function formatLength(meters, lang = "en") {
  const l = normalizeLang(lang);
  const [num, unit] = formatLengthParts(meters, l, false);
  return `${num} ${unit}`;
}

export function formatObjectDimension(lm, lang = "en") {
  const l = normalizeLang(lang);
  if (lm.dim) {
    const size = formatLength(lm.dim[0], l);
    return lm.dim[1] === "long" ? t(l, "dimLong", { size }) : t(l, "dimWide", { size });
  }
  const size = formatLength(lm.r * 2, l);
  if (lm.kind === "hole") return t(l, "dimEventHorizon", { size });
  return lm.approx ? t(l, "dimApproxWide", { size }) : t(l, "dimExactWide", { size });
}

export function comparisonForDiam(diam, lang = "en") {
  const l = normalizeLang(lang);
  let out = "";
  for (const [minDiam, enName, zhName] of COMPARISONS) {
    if (diam >= minDiam) out = l === "zh" ? zhName : enName;
  }
  return out;
}

export function formatTime(seconds, showTenths = false) {
  if (!Number.isFinite(seconds) || seconds < 0) return showTenths ? "0:00.0" : "0:00";
  const totalTenths = Math.floor(seconds * 10);
  const tenths = totalTenths % 10;
  const whole = Math.floor(seconds);
  const h = Math.floor(whole / 3600);
  const m = Math.floor(whole / 60) % 60;
  const s = whole % 60;
  const base = (h ? `${h}:${String(m).padStart(2, "0")}` : String(m)) + ":" + String(s).padStart(2, "0");
  return showTenths ? `${base}.${tenths}` : base;
}

export function formatDelta(deltaSec) {
  if (!Number.isFinite(deltaSec)) return "";
  const sign = deltaSec <= 0 ? "-" : "+";
  const abs = Math.abs(deltaSec);
  if (abs < 60) return `${sign}${abs.toFixed(1)}s`;
  return `${sign}${formatTime(abs, true)}`;
}

export function runSummaryText(peakRs, timeSec, lang = "en") {
  const l = normalizeLang(lang);
  return t(l, "runSummary", {
    size: formatLength(peakRs * 2, l),
    time: formatTime(timeSec)
  });
}

// ---------- Safe Storage & Validation ----------

function getStorage(storageArg) {
  if (storageArg !== undefined) return storageArg;
  try {
    return typeof globalThis !== "undefined" && globalThis.localStorage ? globalThis.localStorage : null;
  } catch {
    return null;
  }
}

export function defaultSave({ defaultLensing = "high", defaultReducedFlash = false, defaultLang = "en" } = {}) {
  return {
    v: 2,
    best: 0,
    bestSize: 0,
    bestSizeT: 0,
    cat: {},
    run: null,
    mute: false,
    drains: 0,
    lang: normalizeLang(defaultLang),
    lensing: LENSING_PRESETS[defaultLensing] ? defaultLensing : "high",
    reducedFlash: Boolean(defaultReducedFlash),
    speedrunHud: true
  };
}

function finiteNonNeg(val, fallback = 0) {
  return typeof val === "number" && Number.isFinite(val) && val >= 0 ? val : fallback;
}

function sanitizeCat(cat) {
  const out = {};
  if (!cat || typeof cat !== "object" || Array.isArray(cat)) return out;
  for (const [k, v] of Object.entries(cat)) {
    if (typeof k === "string" && k.length > 0 && k.length < 40 && typeof v === "number" && Number.isFinite(v) && v >= 0) {
      out[k] = Math.floor(v);
    }
  }
  return out;
}

function sanitizeRun(run) {
  if (!run || typeof run !== "object" || Array.isArray(run)) return null;
  const rs = typeof run.rs === "number" && Number.isFinite(run.rs) && run.rs >= 1e-4 && run.rs <= NS * 10 ? run.rs : null;
  if (rs === null) return null;
  const eaten = Array.isArray(run.eaten) ? run.eaten.filter((id) => typeof id === "string" && id.length < 40) : [];
  const splits = {};
  if (run.splits && typeof run.splits === "object" && !Array.isArray(run.splits)) {
    for (const [k, v] of Object.entries(run.splits)) {
      if (typeof v === "number" && Number.isFinite(v) && v >= 0) splits[k] = v;
    }
  }
  let biggest = null;
  if (run.biggest && typeof run.biggest === "object") {
    const r = finiteNonNeg(run.biggest.r, 0);
    if (r > 0 && typeof run.biggest.name === "string") {
      biggest = {
        id: typeof run.biggest.id === "string" ? run.biggest.id : null,
        name: run.biggest.name,
        r,
        lm: run.biggest.lm ? 1 : 0
      };
    }
  }
  return {
    rs,
    t: finiteNonNeg(run.t, 0),
    eaten,
    count: Math.floor(finiteNonNeg(run.count, 0)),
    deaths: Math.floor(finiteNonNeg(run.deaths, 0)),
    biggest,
    peak: Math.max(rs, finiteNonNeg(run.peak, rs)),
    splits,
    cheated: Boolean(run.cheated)
  };
}

export function sanitizeSave(raw, defaults = {}) {
  const base = defaultSave(defaults);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base;
  return {
    v: 2,
    best: Math.floor(finiteNonNeg(raw.best, base.best)),
    bestSize: finiteNonNeg(raw.bestSize, base.bestSize),
    bestSizeT: Math.floor(finiteNonNeg(raw.bestSizeT, base.bestSizeT)),
    cat: sanitizeCat(raw.cat),
    run: sanitizeRun(raw.run),
    mute: Boolean(raw.mute),
    drains: Math.floor(finiteNonNeg(raw.drains, 0)),
    lang: raw.lang === "zh" || raw.lang === "en" ? raw.lang : base.lang,
    lensing: LENSING_PRESETS[raw.lensing] ? raw.lensing : base.lensing,
    reducedFlash: typeof raw.reducedFlash === "boolean" ? raw.reducedFlash : base.reducedFlash,
    speedrunHud: typeof raw.speedrunHud === "boolean" ? raw.speedrunHud : base.speedrunHud
  };
}

export function loadSave(storageArg, defaults = {}) {
  const storage = getStorage(storageArg);
  const base = defaultSave(defaults);
  if (!storage) return base;
  try {
    const rawStr = storage.getItem(STORAGE_KEYS.save);
    if (rawStr) {
      const parsed = JSON.parse(rawStr);
      if (parsed && (parsed.v === 2 || parsed.v === 1)) {
        return sanitizeSave(parsed, defaults);
      }
    }
    const legacyStr = storage.getItem(STORAGE_KEYS.legacyV1);
    if (legacyStr) {
      const parsedV1 = JSON.parse(legacyStr);
      if (parsedV1 && parsedV1.v === 1) {
        return sanitizeSave(parsedV1, defaults);
      }
    }
  } catch {
    // Corrupted storage falls back safely to defaults
  }
  return base;
}

export function persistSave(save, storageArg) {
  const storage = getStorage(storageArg);
  if (!storage) return false;
  try {
    const clean = sanitizeSave(save);
    storage.setItem(STORAGE_KEYS.save, JSON.stringify(clean));
    return true;
  } catch {
    return false;
  }
}

export function defaultSplits() {
  return {
    v: 2,
    bestRunTime: null,
    tiers: {},
    lastRun: null
  };
}

export function sanitizeSplits(raw) {
  const base = defaultSplits();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base;
  const bestRunTime = typeof raw.bestRunTime === "number" && Number.isFinite(raw.bestRunTime) && raw.bestRunTime > 0
    ? raw.bestRunTime
    : null;
  const tiers = {};
  if (raw.tiers && typeof raw.tiers === "object" && !Array.isArray(raw.tiers)) {
    for (const tier of SPEEDRUN_TIERS) {
      const entry = raw.tiers[tier.id];
      if (entry && typeof entry === "object" && typeof entry.best === "number" && Number.isFinite(entry.best) && entry.best >= 0) {
        tiers[tier.id] = { best: entry.best };
      }
    }
  }
  let lastRun = null;
  if (raw.lastRun && typeof raw.lastRun === "object" && !Array.isArray(raw.lastRun)) {
    const cleaned = {};
    for (const tier of SPEEDRUN_TIERS) {
      const v = raw.lastRun[tier.id];
      if (typeof v === "number" && Number.isFinite(v) && v >= 0) cleaned[tier.id] = v;
    }
    if (Object.keys(cleaned).length > 0) lastRun = cleaned;
  }
  return { v: 2, bestRunTime, tiers, lastRun };
}

export function loadSplits(storageArg) {
  const storage = getStorage(storageArg);
  if (!storage) return defaultSplits();
  try {
    const rawStr = storage.getItem(STORAGE_KEYS.splits);
    if (!rawStr) return defaultSplits();
    const parsed = JSON.parse(rawStr);
    if (parsed && parsed.v === 2) return sanitizeSplits(parsed);
  } catch {
    // Ignore malformed splits JSON
  }
  return defaultSplits();
}

export function persistSplits(splits, storageArg) {
  const storage = getStorage(storageArg);
  if (!storage) return false;
  try {
    const clean = sanitizeSplits(splits);
    storage.setItem(STORAGE_KEYS.splits, JSON.stringify(clean));
    return true;
  } catch {
    return false;
  }
}

export function createSplitTracker(splitsStore, initialRunSplits = null, storageArg = undefined) {
  const store = sanitizeSplits(splitsStore);
  const runSplits = {};
  if (initialRunSplits && typeof initialRunSplits === "object") {
    for (const tier of SPEEDRUN_TIERS) {
      const v = initialRunSplits[tier.id];
      if (typeof v === "number" && Number.isFinite(v) && v >= 0) runSplits[tier.id] = v;
    }
  }
  return {
    store,
    runSplits,
    evaluate(rs, t, isCheated = false) {
      if (!Number.isFinite(rs) || !Number.isFinite(t) || t < 0) return [];
      const achieved = [];
      let dirty = false;
      for (const tier of SPEEDRUN_TIERS) {
        if (rs >= tier.rs && runSplits[tier.id] === undefined) {
          const splitTime = Math.round(t * 10) / 10;
          runSplits[tier.id] = splitTime;
          const prevBest = store.tiers[tier.id]?.best ?? null;
          const delta = prevBest !== null ? splitTime - prevBest : null;
          let isPB = false;
          if (!isCheated && (prevBest === null || splitTime < prevBest)) {
            store.tiers[tier.id] = { best: splitTime };
            isPB = true;
            dirty = true;
          }
          if (!isCheated && tier.id === "complete" && (store.bestRunTime === null || splitTime < store.bestRunTime)) {
            store.bestRunTime = splitTime;
            dirty = true;
          }
          achieved.push({ tier, time: splitTime, prevBest, delta, isPB });
        }
      }
      if (achieved.length > 0 && !isCheated) {
        store.lastRun = { ...runSplits };
        dirty = true;
      }
      if (dirty) persistSplits(store, storageArg);
      return achieved;
    },
    getNextTier(rs) {
      for (const tier of SPEEDRUN_TIERS) {
        if (rs < tier.rs) return tier;
      }
      return null;
    },
    resetAll() {
      store.bestRunTime = null;
      store.tiers = {};
      store.lastRun = null;
      for (const k of Object.keys(runSplits)) delete runSplits[k];
      persistSplits(store, storageArg);
      return store;
    }
  };
}

// ---------- Nearest-Edible Mass Gravitational Compass ----------

/**
 * Finds the nearest growable target for the player black hole.
 * Activates at sparse stellar/galactic scales (rs >= 5e7 m) or when the player
 * has gone several seconds without eating.
 */
export function findNearestEdibleTarget(player, ents, opts = {}) {
  if (!player || !Array.isArray(ents)) return null;
  const {
    sparseScaleRs = 5e7,
    alwaysWhenLostSec = 7,
    vr = VR,
    h2 = H2
  } = opts;
  const rs = player.rs;
  if (!Number.isFinite(rs) || rs <= 0) return null;
  const active = rs >= sparseScaleRs || (player.sinceEat ?? 0) >= alwaysWhenLostSec;
  if (!active) return null;

  const pickBest = (minRatio) => {
    let best = null;
    let bestScore = Infinity;
    for (const e of ents) {
      if (!e || e.state !== 0) continue;
      if (e.kind === "hole" && e.r >= rs) continue; // Never point into a lethal bigger black hole
      if (!(e.r < h2 * rs && e.r >= minRatio * rs)) continue;
      const dx = e.x - player.x;
      const dy = e.y || 0;
      const dz = e.z - player.z;
      const dist = Math.hypot(dx, dy, dz);
      const swallowable = e.r < vr * rs;
      const isLandmark = Boolean(e.lm);
      const weight = (swallowable ? 0.85 : 1.15) * (isLandmark ? 0.85 : 1);
      const score = dist * weight;
      if (score < bestScore) {
        bestScore = score;
        best = {
          ent: e,
          dist,
          distS: player.S > 0 ? dist / player.S : dist,
          ratio: e.r / rs,
          swallowable,
          isLandmark,
          angleXZ: Math.atan2(dz, dx)
        };
      }
    }
    return best;
  };

  return pickBest(0.12) || pickBest(0.03);
}

export function assertI18nParity() {
  const enKeys = Object.keys(I18N.en).sort();
  const zhKeys = Object.keys(I18N.zh).sort();
  const missingInZh = enKeys.filter((k) => !Object.prototype.hasOwnProperty.call(I18N.zh, k));
  const missingInEn = zhKeys.filter((k) => !Object.prototype.hasOwnProperty.call(I18N.en, k));

  const enLm = Object.keys(LANDMARK_I18N.en).sort();
  const zhLm = Object.keys(LANDMARK_I18N.zh).sort();
  const missingLmZh = enLm.filter((k) => !Object.prototype.hasOwnProperty.call(LANDMARK_I18N.zh, k));
  const missingLmEn = zhLm.filter((k) => !Object.prototype.hasOwnProperty.call(LANDMARK_I18N.en, k));

  const enMicro = Object.keys(MICRO_I18N.en).sort();
  const zhMicro = Object.keys(MICRO_I18N.zh).sort();
  const missingMicroZh = enMicro.filter((k) => !Object.prototype.hasOwnProperty.call(MICRO_I18N.zh, k));
  const missingMicroEn = zhMicro.filter((k) => !Object.prototype.hasOwnProperty.call(MICRO_I18N.en, k));

  return {
    ok:
      missingInZh.length === 0 &&
      missingInEn.length === 0 &&
      missingLmZh.length === 0 &&
      missingLmEn.length === 0 &&
      missingMicroZh.length === 0 &&
      missingMicroEn.length === 0,
    missingInZh,
    missingInEn,
    missingLmZh,
    missingLmEn,
    missingMicroZh,
    missingMicroEn
  };
}
