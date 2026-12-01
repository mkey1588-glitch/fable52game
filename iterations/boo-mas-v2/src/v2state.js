// V2 persistence (boomas.v2.*), Daily Seed challenge, Skins, Palettes, Quality presets, and 60Hz Accumulator.

export const V2_KEYS = {
  lang: 'boomas.v2.lang',
  quality: 'boomas.v2.quality',
  skin: 'boomas.v2.skin',
  palette: 'boomas.v2.palette',
  best: 'boomas.v2.best',
  daily: 'boomas.v2.daily',
  history: 'boomas.v2.history',
  stats: 'boomas.v2.stats',
  muted: 'boomas.v2.muted',
  globe: 'boomas.v2.globe',
};

export const QUALITY_MODES = ['auto', 'high', 'med', 'low'];

export const QUALITY_TIERS = {
  high: {
    id: 'high',
    hdr: true,
    bloom: true,
    finalPass: true,
    shadowSize: 2048,
    dprScale: 1.0,
    snowScale: 1.0,
  },
  med: {
    id: 'med',
    hdr: true,
    bloom: false,
    finalPass: true,
    shadowSize: 1024,
    dprScale: 0.85,
    snowScale: 0.65,
  },
  low: {
    id: 'low',
    hdr: false,
    bloom: false,
    finalPass: false,
    shadowSize: 1024,
    dprScale: 0.72,
    snowScale: 0.4,
  },
};

export const GHOST_SKINS = [
  {
    id: 'classic',
    name: { en: 'Snowy Boo', zh: '雪白小幽灵' },
    desc: { en: 'Classic crimson Santa hat & moonlit sheen', zh: '经典红白圣诞帽与月白微光' },
    unlockText: { en: 'Default', zh: '默认解锁' },
    swatch: '#f4f8ff',
    accent: '#ef3b55',
    body: [0.93, 0.96, 1.0],
    rim: [0.5, 0.78, 1.0],
    halo: [0.28, 0.5, 1.0],
    light: [0.72, 0.85, 1.0],
    pool: [0.17, 0.29, 0.55],
    hatColor: 0xe22438,
    hatEmissive: 0x9a1424,
    unlockedBy: () => true,
  },
  {
    id: 'frost',
    name: { en: 'Frostbite Spirit', zh: '冰晶灵影' },
    desc: { en: 'Glacier-blue glow with sapphire cap', zh: '冰川幽蓝光芒配宝石蓝绒帽' },
    unlockText: { en: 'Default', zh: '默认解锁' },
    swatch: '#c8f0ff',
    accent: '#2b7bff',
    body: [0.78, 0.94, 1.0],
    rim: [0.25, 0.95, 1.0],
    halo: [0.18, 0.78, 1.0],
    light: [0.5, 0.9, 1.0],
    pool: [0.12, 0.34, 0.6],
    hatColor: 0x2b7bff,
    hatEmissive: 0x1048aa,
    unlockedBy: () => true,
  },
  {
    id: 'ginger',
    name: { en: 'Cocoa Ember', zh: '暖炉可可灵' },
    desc: { en: 'Warm hearth glow & spiced berry hat', zh: '暖心炉火余晖与肉桂莓果帽' },
    unlockText: { en: 'Score 4,000+ or close 10 loops', zh: '累计闭环 10 次或单局 4,000 分解锁' },
    swatch: '#ffe4c4',
    accent: '#d9572b',
    body: [1.0, 0.91, 0.8],
    rim: [1.0, 0.65, 0.25],
    halo: [1.0, 0.55, 0.18],
    light: [1.0, 0.8, 0.55],
    pool: [0.52, 0.28, 0.12],
    hatColor: 0xd9482b,
    hatEmissive: 0x8c2210,
    unlockedBy: (s) => s.bestScore >= 4000 || s.totalLoops >= 10,
  },
  {
    id: 'aurora',
    name: { en: 'Aurora Wisp', zh: '极光幻影' },
    desc: { en: 'Northern-lights emerald aura & pine cap', zh: '极光翠绿灵韵配松叶绒帽' },
    unlockText: { en: 'Clear any night (3★) or reach Night 2', zh: '通关任意一夜 (3★) 或抵达第 2 夜解锁' },
    swatch: '#ccffe6',
    accent: '#1fa868',
    body: [0.84, 1.0, 0.92],
    rim: [0.35, 1.0, 0.72],
    halo: [0.22, 0.95, 0.68],
    light: [0.55, 1.0, 0.82],
    pool: [0.12, 0.45, 0.32],
    hatColor: 0x1fa868,
    hatEmissive: 0x0d5c38,
    unlockedBy: (s) => s.wins >= 1 || s.bestNight >= 2,
  },
  {
    id: 'starlight',
    name: { en: 'Starlight Monarch', zh: '星辰精灵' },
    desc: { en: 'Gilded moonlight & royal gold hat', zh: '鎏金月辉配皇室金丝圣诞帽' },
    unlockText: { en: 'Play a Daily Seed or score 12,000+', zh: '完成一局每日挑战或单局 12,000 分解锁' },
    swatch: '#fff3c4',
    accent: '#f2b729',
    body: [0.98, 0.93, 1.0],
    rim: [1.0, 0.82, 0.35],
    halo: [1.0, 0.75, 0.25],
    light: [1.0, 0.9, 0.6],
    pool: [0.52, 0.4, 0.14],
    hatColor: 0xf2b729,
    hatEmissive: 0x9e6a08,
    unlockedBy: (s) => s.dailyPlayed >= 1 || s.bestScore >= 12000,
  },
];

export const GARLAND_PALETTES = [
  {
    id: 'classic',
    name: { en: 'Classic Yule', zh: '经典圣诞' },
    unlockText: { en: 'Default', zh: '默认解锁' },
    css: ['#ff4d63', '#ffd257', '#3fe08a', '#5aa0ff', '#ff7ac0'],
    hdr: [
      [4.2, 0.42, 0.38],
      [3.6, 1.9, 0.2],
      [0.3, 3.0, 0.7],
      [0.42, 1.25, 4.2],
      [3.7, 0.5, 2.0],
    ],
    unlockedBy: () => true,
  },
  {
    id: 'nordic',
    name: { en: 'Nordic Ice', zh: '北欧冰蓝' },
    unlockText: { en: 'Default', zh: '默认解锁' },
    css: ['#7be0ff', '#45a6ff', '#e8f6ff', '#a18cff', '#5ef2c8'],
    hdr: [
      [0.8, 3.0, 4.2],
      [0.4, 1.5, 4.4],
      [3.4, 3.8, 4.4],
      [1.8, 1.0, 4.4],
      [0.5, 3.6, 2.4],
    ],
    unlockedBy: () => true,
  },
  {
    id: 'candy',
    name: { en: 'Candy Cane', zh: '拐杖糖果' },
    unlockText: { en: 'Wrap 3 Humbugs or finish 1 night', zh: '累计打包 3 只扫兴怪或完成 1 夜解锁' },
    css: ['#ff3b58', '#ffffff', '#ff85b3', '#ffd257', '#ff6448'],
    hdr: [
      [4.4, 0.35, 0.55],
      [4.0, 4.0, 4.2],
      [4.0, 0.9, 2.2],
      [3.8, 2.2, 0.3],
      [4.3, 0.65, 0.3],
    ],
    unlockedBy: (s) => s.totalWrapped >= 3 || s.nightsPlayed >= 1,
  },
  {
    id: 'aurora',
    name: { en: 'Northern Lights', zh: '极光霓虹' },
    unlockText: { en: 'Earn 2★+ on any night', zh: '任意一夜获得 2★ 及以上解锁' },
    css: ['#2ef28a', '#26e8e8', '#7d6bff', '#ff5cd6', '#b8ff47'],
    hdr: [
      [0.3, 3.8, 1.1],
      [0.25, 3.2, 3.6],
      [1.2, 0.8, 4.5],
      [4.1, 0.5, 3.0],
      [2.2, 3.8, 0.35],
    ],
    unlockedBy: (s) => s.bestStars >= 2,
  },
  {
    id: 'golden',
    name: { en: 'Midnight Gold', zh: '午夜鎏金' },
    unlockText: { en: 'Clear any night (3★) or Daily Seed', zh: '通关任意一夜 (3★) 或每日挑战通关解锁' },
    css: ['#ffd257', '#ff9f2e', '#fff0a8', '#ff6e5e', '#ffb3d1'],
    hdr: [
      [4.0, 2.5, 0.35],
      [4.2, 1.4, 0.2],
      [4.0, 3.4, 1.3],
      [4.2, 0.75, 0.55],
      [4.0, 1.4, 2.4],
    ],
    unlockedBy: (s) => s.wins >= 1,
  },
];

export function getStorage(customStorage) {
  if (customStorage) return customStorage;
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch (_) {
    return null;
  }
}

export function safeReadJSON(key, fallback, storage = getStorage()) {
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch (_) {
    return fallback;
  }
}

export function safeWriteJSON(key, value, storage = getStorage()) {
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch (_) {
    return false;
  }
}

export function safeReadInt(key, fallback = 0, storage = getStorage(), min = 0, max = 1e12) {
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    if (raw === null || raw === '') return fallback;
    const n = Number(raw);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, Math.trunc(n)));
  } catch (_) {
    return fallback;
  }
}

export function safeWriteStr(key, val, storage = getStorage()) {
  if (!storage) return false;
  try {
    storage.setItem(key, String(val));
    return true;
  } catch (_) {
    return false;
  }
}

export function safeReadStr(key, allowed, fallback, storage = getStorage()) {
  if (!storage) return fallback;
  try {
    const v = storage.getItem(key);
    return allowed.includes(v) ? v : fallback;
  } catch (_) {
    return fallback;
  }
}

export function getTodayDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailySeed(dateKey = getTodayDateKey()) {
  return `daily-${dateKey}`;
}

export function defaultStats() {
  return {
    bestScore: 0,
    bestNight: 1,
    bestStars: 0,
    totalLoops: 0,
    totalWrapped: 0,
    nightsPlayed: 0,
    wins: 0,
    dailyPlayed: 0,
    fastestClearSec: null,
  };
}

export function sanitizeStats(raw) {
  const d = defaultStats();
  if (!raw || typeof raw !== 'object') return d;
  const num = (v, fb = 0) => (Number.isFinite(Number(v)) && Number(v) >= 0 ? Math.trunc(Number(v)) : fb);
  d.bestScore = num(raw.bestScore, 0);
  d.bestNight = Math.max(1, num(raw.bestNight, 1));
  d.bestStars = Math.min(3, num(raw.bestStars, 0));
  d.totalLoops = num(raw.totalLoops, 0);
  d.totalWrapped = num(raw.totalWrapped, 0);
  d.nightsPlayed = num(raw.nightsPlayed, 0);
  d.wins = num(raw.wins, 0);
  d.dailyPlayed = num(raw.dailyPlayed, 0);
  if (raw.fastestClearSec !== null && raw.fastestClearSec !== undefined) {
    const f = Number(raw.fastestClearSec);
    if (Number.isFinite(f) && f > 0 && f < 36000) d.fastestClearSec = +f.toFixed(1);
  }
  return d;
}

export function loadBestScore(storage = getStorage()) {
  const v2 = safeReadInt(V2_KEYS.best, -1, storage, 0, 1e12);
  if (v2 >= 0) return v2;
  return safeReadInt('boomas.best', 0, storage, 0, 1e12);
}

export function loadStats(storage = getStorage()) {
  const s = sanitizeStats(safeReadJSON(V2_KEYS.stats, null, storage));
  const best = loadBestScore(storage);
  if (best > s.bestScore) s.bestScore = best;
  return s;
}

export function isSkinUnlocked(skinId, stats) {
  const skin = GHOST_SKINS.find((x) => x.id === skinId);
  return skin ? skin.unlockedBy(stats) : false;
}

export function isPaletteUnlocked(paletteId, stats) {
  const pal = GARLAND_PALETTES.find((x) => x.id === paletteId);
  return pal ? pal.unlockedBy(stats) : false;
}

export function getSkin(skinId) {
  return GHOST_SKINS.find((x) => x.id === skinId) || GHOST_SKINS[0];
}

export function getPalette(paletteId) {
  return GARLAND_PALETTES.find((x) => x.id === paletteId) || GARLAND_PALETTES[0];
}

export function loadSelectedSkin(stats, storage = getStorage()) {
  const id = safeReadStr(V2_KEYS.skin, GHOST_SKINS.map((s) => s.id), 'classic', storage);
  return isSkinUnlocked(id, stats) ? id : 'classic';
}

export function loadSelectedPalette(stats, storage = getStorage()) {
  const id = safeReadStr(V2_KEYS.palette, GARLAND_PALETTES.map((p) => p.id), 'classic', storage);
  return isPaletteUnlocked(id, stats) ? id : 'classic';
}

export function loadQualityMode(storage = getStorage()) {
  return safeReadStr(V2_KEYS.quality, QUALITY_MODES, 'auto', storage);
}

export function loadDailyRecords(storage = getStorage()) {
  const raw = safeReadJSON(V2_KEYS.daily, {}, storage);
  const out = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [dateKey, rec] of Object.entries(raw)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || !rec || typeof rec !== 'object') continue;
    const score = Number.isFinite(Number(rec.bestScore)) ? Math.max(0, Math.trunc(Number(rec.bestScore))) : 0;
    const night = Number.isFinite(Number(rec.bestNight)) ? Math.max(1, Math.trunc(Number(rec.bestNight))) : 1;
    const stars = Number.isFinite(Number(rec.stars)) ? Math.min(3, Math.max(0, Math.trunc(Number(rec.stars)))) : 0;
    const fast = Number.isFinite(Number(rec.fastestClearSec)) && Number(rec.fastestClearSec) > 0
      ? +Number(rec.fastestClearSec).toFixed(1)
      : null;
    out[dateKey] = {
      date: dateKey,
      seed: typeof rec.seed === 'string' ? rec.seed.slice(0, 40) : getDailySeed(dateKey),
      bestScore: score,
      bestNight: night,
      stars,
      fastestClearSec: fast,
      runs: Number.isFinite(Number(rec.runs)) ? Math.max(1, Math.trunc(Number(rec.runs))) : 1,
    };
  }
  return out;
}

export function loadHistory(storage = getStorage()) {
  const raw = safeReadJSON(V2_KEYS.history, [], storage);
  if (!Array.isArray(raw)) return [];
  const valid = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const score = Number(item.score);
    const night = Number(item.night);
    const spirit = Number(item.spirit);
    const stars = Number(item.stars);
    if (!Number.isFinite(score) || !Number.isFinite(night) || !Number.isFinite(spirit)) continue;
    valid.push({
      mode: item.mode === 'daily' ? 'daily' : 'classic',
      date: typeof item.date === 'string' ? item.date.slice(0, 12) : '',
      seed: typeof item.seed === 'string' ? item.seed.slice(0, 40) : '',
      night: Math.max(1, Math.trunc(night)),
      score: Math.max(0, Math.trunc(score)),
      spirit: Math.min(1, Math.max(0, spirit)),
      stars: Number.isFinite(stars) ? Math.min(3, Math.max(0, Math.trunc(stars))) : 0,
      win: !!item.win,
      clearSec: Number.isFinite(Number(item.clearSec)) && Number(item.clearSec) > 0 ? +Number(item.clearSec).toFixed(1) : null,
      skin: typeof item.skin === 'string' ? item.skin : 'classic',
      palette: typeof item.palette === 'string' ? item.palette : 'classic',
      at: Number.isFinite(Number(item.at)) ? Math.trunc(Number(item.at)) : 0,
    });
  }
  return valid.slice(0, 20);
}

/**
 * Record the completion of a night, update career stats, daily records, history, and return
 * any newly unlocked skins/palettes.
 */
export function recordNightResult(result, storage = getStorage()) {
  const prevStats = loadStats(storage);
  const wasSkinUnlocked = new Set(GHOST_SKINS.filter((s) => s.unlockedBy(prevStats)).map((s) => s.id));
  const wasPalUnlocked = new Set(GARLAND_PALETTES.filter((p) => p.unlockedBy(prevStats)).map((p) => p.id));

  const next = { ...prevStats };
  const score = Math.max(0, Math.trunc(Number(result.score) || 0));
  const night = Math.max(1, Math.trunc(Number(result.night) || 1));
  const stars = Math.min(3, Math.max(0, Math.trunc(Number(result.stars) || 0)));
  const clearSec = result.win && Number.isFinite(Number(result.elapsed)) && Number(result.elapsed) > 0
    ? +Number(result.elapsed).toFixed(1)
    : null;

  next.nightsPlayed += 1;
  next.totalLoops += Math.max(0, Math.trunc(Number(result.loops) || 0));
  next.totalWrapped += Math.max(0, Math.trunc(Number(result.wrapped) || 0));
  if (score > next.bestScore) next.bestScore = score;
  if (night > next.bestNight) next.bestNight = night;
  if (stars > next.bestStars) next.bestStars = stars;
  if (result.win) next.wins += 1;
  if (result.mode === 'daily') next.dailyPlayed += 1;
  if (clearSec !== null && (next.fastestClearSec === null || clearSec < next.fastestClearSec)) {
    next.fastestClearSec = clearSec;
  }

  safeWriteJSON(V2_KEYS.stats, next, storage);
  safeWriteStr(V2_KEYS.best, String(next.bestScore), storage);

  const dateKey = result.dateKey || getTodayDateKey();
  if (result.mode === 'daily') {
    const daily = loadDailyRecords(storage);
    const prevD = daily[dateKey];
    daily[dateKey] = {
      date: dateKey,
      seed: result.seed || getDailySeed(dateKey),
      bestScore: Math.max(prevD ? prevD.bestScore : 0, score),
      bestNight: Math.max(prevD ? prevD.bestNight : 1, night),
      stars: Math.max(prevD ? prevD.stars : 0, stars),
      fastestClearSec: clearSec !== null
        ? (prevD && prevD.fastestClearSec !== null ? Math.min(prevD.fastestClearSec, clearSec) : clearSec)
        : (prevD ? prevD.fastestClearSec : null),
      runs: (prevD ? prevD.runs : 0) + 1,
    };
    // keep latest 30 daily entries
    const keys = Object.keys(daily).sort().slice(-30);
    const pruned = {};
    for (const k of keys) pruned[k] = daily[k];
    safeWriteJSON(V2_KEYS.daily, pruned, storage);
  }

  const history = loadHistory(storage);
  history.unshift({
    mode: result.mode === 'daily' ? 'daily' : 'classic',
    date: dateKey,
    seed: String(result.seed || '').slice(0, 40),
    night,
    score,
    spirit: Math.min(1, Math.max(0, Number(result.spirit) || 0)),
    stars,
    win: !!result.win,
    clearSec,
    skin: result.skin || 'classic',
    palette: result.palette || 'classic',
    at: Date.now(),
  });
  // Keep top 10 by score + recent 10 unique entries (up to 20 total)
  const seen = new Set();
  const deduped = [];
  for (const h of history) {
    const sig = `${h.at}:${h.score}:${h.night}`;
    if (seen.has(sig)) continue;
    seen.add(sig);
    deduped.push(h);
  }
  const top = [...deduped].sort((a, b) => b.score - a.score).slice(0, 10);
  const recent = deduped.slice(0, 10);
  const merged = [...top];
  for (const r of recent) {
    if (!merged.includes(r)) merged.push(r);
  }
  merged.sort((a, b) => b.score - a.score || b.at - a.at);
  safeWriteJSON(V2_KEYS.history, merged.slice(0, 20), storage);

  const newlyUnlockedSkins = GHOST_SKINS.filter((s) => !wasSkinUnlocked.has(s.id) && s.unlockedBy(next));
  const newlyUnlockedPalettes = GARLAND_PALETTES.filter((p) => !wasPalUnlocked.has(p.id) && p.unlockedBy(next));

  return {
    stats: next,
    newlyUnlockedSkins,
    newlyUnlockedPalettes,
  };
}

/**
 * Auto-FPS quality scaler state machine.
 * Drops tier high -> med -> low if sustained FPS < 50 over a sampling window.
 */
export class AutoQualityScaler {
  constructor({ initialTier = 'high', thresholdFps = 50, sampleFrames = 60, cooldownSec = 2.5 } = {}) {
    this.tier = QUALITY_TIERS[initialTier] ? initialTier : 'high';
    this.thresholdFps = thresholdFps;
    this.sampleFrames = sampleFrames;
    this.cooldownSec = cooldownSec;
    this.acc = 0;
    this.frames = 0;
    this.cooldown = 0;
  }

  reset(tier = this.tier) {
    this.tier = QUALITY_TIERS[tier] ? tier : 'high';
    this.acc = 0;
    this.frames = 0;
    this.cooldown = 0;
  }

  /** Feed frame delta (seconds). Returns new tier id if downgraded, else null. */
  record(rawDt) {
    if (!Number.isFinite(rawDt) || rawDt <= 0) return null;
    if (this.cooldown > 0) {
      this.cooldown = Math.max(0, this.cooldown - rawDt);
      return null;
    }
    this.acc += Math.min(0.25, rawDt);
    this.frames += 1;
    if (this.frames < this.sampleFrames) return null;

    const avgDt = this.acc / this.frames;
    const fps = avgDt > 0 ? 1 / avgDt : 60;
    this.acc = 0;
    this.frames = 0;

    if (fps < this.thresholdFps) {
      if (this.tier === 'high') {
        this.tier = 'med';
        this.cooldown = this.cooldownSec;
        return 'med';
      }
      if (this.tier === 'med') {
        this.tier = 'low';
        this.cooldown = this.cooldownSec;
        return 'low';
      }
    }
    return null;
  }
}

/**
 * Clamped 60Hz fixed-timestep accumulator with spiral-of-death cap (<= 5 substeps).
 */
export class FixedStepAccumulator {
  constructor(fixedDt = 1 / 60, maxRawDt = 0.05, maxSubsteps = 5) {
    this.fixedDt = fixedDt;
    this.maxRawDt = maxRawDt;
    this.maxSubsteps = maxSubsteps;
    this.accum = 0;
  }

  reset() {
    this.accum = 0;
  }

  /**
   * Consume rawDt (clamped to maxRawDt) and invoke stepFn(fixedDt) up to maxSubsteps times.
   * Returns { clampedDt, steps }.
   */
  advance(rawDt, stepFn) {
    const clampedDt = Math.min(this.maxRawDt, Math.max(0, Number.isFinite(rawDt) ? rawDt : 0));
    this.accum += clampedDt;
    let steps = 0;
    while (this.accum >= this.fixedDt - 1e-9 && steps < this.maxSubsteps) {
      this.accum -= this.fixedDt;
      if (this.accum < 0) this.accum = 0;
      steps += 1;
      if (stepFn) stepFn(this.fixedDt);
    }
    if (steps >= this.maxSubsteps && this.accum >= this.fixedDt) {
      // Spiral cap: discard excess backlog so simulation stays responsive
      this.accum = 0;
    }
    return { clampedDt, steps };
  }
}
