// V2 gameplay state: Challenge Mode ('pilgrim' vs 'hardcore'), Boss Trial Modifiers,
// parry window scaling, combat telemetry, S/A/B/C ranking, and safe evensong.v2.stats persistence.

export const STORAGE_SETTINGS_KEY = 'evensong.v2.settings';
export const STORAGE_STATS_KEY = 'evensong.v2.stats';
export const LEGACY_SETTINGS_KEY = 'evensong.settings';

export const CHALLENGE_MODES = ['pilgrim', 'hardcore'];
export const PARRY_WINDOW_BASE = 0.22;
export const PARRY_WINDOW_DOUBLE = 0.44;
export const PARRY_POISE_DAMAGE = 22;
export const PARRY_STAMINA_GAIN = 10;

export const DEFAULT_MODIFIERS = Object.freeze({
  doubleParry: false,
  noRescue: false,
  acceleratedAggression: false,
});

export const TRIAL_PRESETS = Object.freeze({
  standard: Object.freeze({ id: 'standard', modifiers: { doubleParry: false, noRescue: false, acceleratedAggression: false } }),
  parry_practice: Object.freeze({ id: 'parry_practice', modifiers: { doubleParry: true, noRescue: false, acceleratedAggression: false } }),
  no_rescue: Object.freeze({ id: 'no_rescue', modifiers: { doubleParry: false, noRescue: true, acceleratedAggression: false } }),
  accelerated: Object.freeze({ id: 'accelerated', modifiers: { doubleParry: false, noRescue: false, acceleratedAggression: true } }),
  ascetic: Object.freeze({ id: 'ascetic', modifiers: { doubleParry: false, noRescue: true, acceleratedAggression: true } }),
});

export const TRIAL_PRESET_IDS = ['standard', 'parry_practice', 'no_rescue', 'accelerated', 'ascetic'];

const RANK_ORDER = { S: 4, A: 3, B: 2, C: 1 };

export function normalizeChallengeMode(mode) {
  return mode === 'hardcore' ? 'hardcore' : 'pilgrim';
}

export function sanitizeModifiers(mod) {
  const m = mod && typeof mod === 'object' ? mod : {};
  return {
    doubleParry: !!m.doubleParry,
    noRescue: !!m.noRescue,
    acceleratedAggression: !!m.acceleratedAggression,
  };
}

export function presetForModifiers(mod) {
  const m = sanitizeModifiers(mod);
  for (const id of TRIAL_PRESET_IDS) {
    const p = TRIAL_PRESETS[id].modifiers;
    if (p.doubleParry === m.doubleParry && p.noRescue === m.noRescue && p.acceleratedAggression === m.acceleratedAggression) {
      return id;
    }
  }
  return 'custom';
}

export function parryWindowFor(mod) {
  const m = sanitizeModifiers(mod);
  return m.doubleParry ? PARRY_WINDOW_DOUBLE : PARRY_WINDOW_BASE;
}

export function isRescueEnabled(challengeMode, mod) {
  const m = sanitizeModifiers(mod);
  return normalizeChallengeMode(challengeMode) !== 'hardcore' && !m.noRescue;
}

export function effectiveRules(baseRules, { challengeMode = 'pilgrim', modifiers = DEFAULT_MODIFIERS } = {}) {
  const r = Object.assign({}, baseRules);
  const m = sanitizeModifiers(modifiers);
  if (m.acceleratedAggression) {
    r.rest = +(Math.max(0.45, (r.rest || 1) * 0.65)).toFixed(3);
    r.quick = +(Math.min(1.6, (r.quick || 1) * 1.18)).toFixed(3);
    r.punish = Math.max(r.punish || 0, 1.4);
  }
  r.rescueEnabled = isRescueEnabled(challengeMode, m);
  r.parryWindow = parryWindowFor(m);
  return r;
}

export function createTelemetry({ chapterId = 'choir', challengeMode = 'pilgrim', modifiers = DEFAULT_MODIFIERS } = {}) {
  return {
    chapterId: String(chapterId || 'choir'),
    challengeMode: normalizeChallengeMode(challengeMode),
    modifiers: sanitizeModifiers(modifiers),
    elapsedTime: 0,
    hitsTaken: 0,
    hitsBlocked: 0,
    parriesLanded: 0,
    damageDealt: 0,
    rescueCount: 0,
    deathsCount: 0,
    flasksUsed: 0,
  };
}

export function computeRank(telemetry) {
  const tel = telemetry || {};
  const clearTime = Math.max(0, Number.isFinite(tel.elapsedTime) ? tel.elapsedTime : 0);
  const hitsTaken = Math.max(0, Math.floor(Number.isFinite(tel.hitsTaken) ? tel.hitsTaken : 0));
  const parriesLanded = Math.max(0, Math.floor(Number.isFinite(tel.parriesLanded) ? tel.parriesLanded : 0));
  const rescueCount = Math.max(0, Math.floor(Number.isFinite(tel.rescueCount) ? tel.rescueCount : 0));
  const mod = sanitizeModifiers(tel.modifiers);

  let score = 100;
  score -= hitsTaken * 7;
  score -= rescueCount * 25;
  if (clearTime > 120) score -= Math.min(24, Math.floor((clearTime - 120) / 15) * 3);
  score += Math.min(20, parriesLanded * 4);
  if (mod.noRescue || normalizeChallengeMode(tel.challengeMode) === 'hardcore') score += 5;
  if (mod.acceleratedAggression) score += 8;
  score = Math.max(0, Math.min(130, Math.round(score)));

  let rank = 'C';
  if (score >= 90 && rescueCount === 0 && hitsTaken <= 2) rank = 'S';
  else if (score >= 75 && rescueCount <= 1) rank = 'A';
  else if (score >= 55) rank = 'B';

  return {
    rank,
    score,
    clearTime: +clearTime.toFixed(2),
    hitsTaken,
    parriesLanded,
    rescueCount,
    challengeMode: normalizeChallengeMode(tel.challengeMode),
    modifiers: mod,
  };
}

export function formatTime(seconds) {
  const s = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  const mins = Math.floor(s / 60);
  const rem = s - mins * 60;
  const whole = Math.floor(rem);
  const tenths = Math.floor((rem - whole) * 10);
  return `${String(mins).padStart(2, '0')}:${String(whole).padStart(2, '0')}.${tenths}`;
}

export function emptyStats() {
  return {
    version: 2,
    totalClears: 0,
    bestRank: null,
    bestTimeSec: null,
    totalParries: 0,
    totalHitsTaken: 0,
    totalRescues: 0,
    bestByChapter: {},
    recentRuns: [],
  };
}

function getStorage(storage) {
  if (storage) return storage;
  if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
  return null;
}

function sanitizeChapterBest(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const rank = RANK_ORDER[raw.bestRank] ? raw.bestRank : null;
  const bestTimeSec = typeof raw.bestTimeSec === 'number' && Number.isFinite(raw.bestTimeSec) && raw.bestTimeSec >= 0 ? raw.bestTimeSec : null;
  const clears = typeof raw.clears === 'number' && Number.isFinite(raw.clears) && raw.clears >= 0 ? Math.floor(raw.clears) : 0;
  return { bestRank: rank, bestTimeSec, clears };
}

export function sanitizeStats(raw) {
  const out = emptyStats();
  if (!raw || typeof raw !== 'object') return out;
  if (typeof raw.totalClears === 'number' && Number.isFinite(raw.totalClears) && raw.totalClears >= 0) out.totalClears = Math.floor(raw.totalClears);
  if (RANK_ORDER[raw.bestRank]) out.bestRank = raw.bestRank;
  if (typeof raw.bestTimeSec === 'number' && Number.isFinite(raw.bestTimeSec) && raw.bestTimeSec >= 0) out.bestTimeSec = raw.bestTimeSec;
  if (typeof raw.totalParries === 'number' && Number.isFinite(raw.totalParries) && raw.totalParries >= 0) out.totalParries = Math.floor(raw.totalParries);
  if (typeof raw.totalHitsTaken === 'number' && Number.isFinite(raw.totalHitsTaken) && raw.totalHitsTaken >= 0) out.totalHitsTaken = Math.floor(raw.totalHitsTaken);
  if (typeof raw.totalRescues === 'number' && Number.isFinite(raw.totalRescues) && raw.totalRescues >= 0) out.totalRescues = Math.floor(raw.totalRescues);
  if (raw.bestByChapter && typeof raw.bestByChapter === 'object') {
    for (const k of Object.keys(raw.bestByChapter)) {
      if (k !== 'choir' && k !== 'briar') continue;
      const b = sanitizeChapterBest(raw.bestByChapter[k]);
      if (b) out.bestByChapter[k] = b;
    }
  }
  if (Array.isArray(raw.recentRuns)) {
    for (const item of raw.recentRuns.slice(0, 8)) {
      if (!item || typeof item !== 'object') continue;
      if (!RANK_ORDER[item.rank]) continue;
      const clearTime = typeof item.clearTime === 'number' && Number.isFinite(item.clearTime) && item.clearTime >= 0 ? +item.clearTime.toFixed(2) : 0;
      out.recentRuns.push({
        chapterId: item.chapterId === 'briar' ? 'briar' : 'choir',
        rank: item.rank,
        score: typeof item.score === 'number' && Number.isFinite(item.score) ? Math.max(0, Math.round(item.score)) : 0,
        clearTime,
        hitsTaken: typeof item.hitsTaken === 'number' && Number.isFinite(item.hitsTaken) ? Math.max(0, Math.floor(item.hitsTaken)) : 0,
        parriesLanded: typeof item.parriesLanded === 'number' && Number.isFinite(item.parriesLanded) ? Math.max(0, Math.floor(item.parriesLanded)) : 0,
        rescueCount: typeof item.rescueCount === 'number' && Number.isFinite(item.rescueCount) ? Math.max(0, Math.floor(item.rescueCount)) : 0,
        challengeMode: normalizeChallengeMode(item.challengeMode),
        modifiers: sanitizeModifiers(item.modifiers),
      });
    }
  }
  return out;
}

export function readStats(storage) {
  const s = getStorage(storage);
  if (!s) return emptyStats();
  try {
    const raw = s.getItem(STORAGE_STATS_KEY);
    return raw ? sanitizeStats(JSON.parse(raw)) : emptyStats();
  } catch (e) {
    return emptyStats();
  }
}

export function saveStats(stats, storage) {
  const s = getStorage(storage);
  const clean = sanitizeStats(stats);
  if (!s) return clean;
  try {
    s.setItem(STORAGE_STATS_KEY, JSON.stringify(clean));
  } catch (e) { /* storage disabled or quota full */ }
  return clean;
}

export function recordVictory(telemetry, storage) {
  const prev = readStats(storage);
  const graded = computeRank(telemetry);
  const chapterId = telemetry && telemetry.chapterId === 'briar' ? 'briar' : 'choir';

  const prevBest = prev.bestByChapter[chapterId] || { bestRank: null, bestTimeSec: null, clears: 0 };
  const improvedRank = !prevBest.bestRank || RANK_ORDER[graded.rank] > RANK_ORDER[prevBest.bestRank];
  const improvedTime = prevBest.bestTimeSec === null || graded.clearTime < prevBest.bestTimeSec;
  const isNewBest = improvedRank || improvedTime;

  prev.totalClears += 1;
  prev.totalParries += graded.parriesLanded;
  prev.totalHitsTaken += graded.hitsTaken;
  prev.totalRescues += graded.rescueCount;
  if (!prev.bestRank || RANK_ORDER[graded.rank] > RANK_ORDER[prev.bestRank]) prev.bestRank = graded.rank;
  if (prev.bestTimeSec === null || graded.clearTime < prev.bestTimeSec) prev.bestTimeSec = graded.clearTime;

  prev.bestByChapter[chapterId] = {
    bestRank: improvedRank ? graded.rank : prevBest.bestRank,
    bestTimeSec: improvedTime ? graded.clearTime : prevBest.bestTimeSec,
    clears: prevBest.clears + 1,
  };

  prev.recentRuns.unshift({
    chapterId,
    rank: graded.rank,
    score: graded.score,
    clearTime: graded.clearTime,
    hitsTaken: graded.hitsTaken,
    parriesLanded: graded.parriesLanded,
    rescueCount: graded.rescueCount,
    challengeMode: graded.challengeMode,
    modifiers: graded.modifiers,
  });
  if (prev.recentRuns.length > 8) prev.recentRuns.length = 8;

  const saved = saveStats(prev, storage);
  return {
    ...graded,
    chapterId,
    isNewBest,
    chapterBest: saved.bestByChapter[chapterId],
    stats: saved,
  };
}
