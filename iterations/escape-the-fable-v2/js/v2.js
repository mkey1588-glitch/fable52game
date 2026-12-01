// V2 Systems: safe localStorage helpers, Lighting/Shadow quality presets,
// adaptive FPS/DPR monitor, Daily Seeded Escape Room manager, and Per-Lock Split Timer + Hint Breakdown.
import { RNG, hashStr } from './rng.js';
import { THEME_IDS } from './themes.js';

export const QUALITY_STORE = 'escapefable.v2.quality';
export const DAILY_STORE = 'escapefable.v2.daily';
export const WORKSHOP_STORE = 'escapefable.v2.workshop';

// ---------------------------------------------------------------- safe storage
export function safeReadStr(key, fallback = null) {
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const v = localStorage.getItem(key);
    return v === null ? fallback : v;
  } catch (e) {
    return fallback;
  }
}

export function safeWriteStr(key, value) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, String(value));
    return true;
  } catch (e) {
    return false;
  }
}

export function safeReadJSON(key, fallback = null) {
  const raw = safeReadStr(key, null);
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch (e) {
    return fallback;
  }
}

export function safeWriteJSON(key, value) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    return false;
  }
}

// ---------------------------------------------------------------- Lighting / Shadow Quality
export const QUALITY_ORDER = ['high', 'balanced', 'fast'];

export const QUALITY_PRESETS = {
  high: {
    id: 'high',
    shadowMapSize: 1024,
    castShadow: true,
    shadowRadius: 4,
    maxExtraLights: 3,
    windowLight: true,
    dprCap: 2,
  },
  balanced: {
    id: 'balanced',
    shadowMapSize: 512,
    castShadow: true,
    shadowRadius: 2,
    maxExtraLights: 1,
    windowLight: true,
    dprCap: 1.5,
  },
  fast: {
    id: 'fast',
    shadowMapSize: 256,
    castShadow: false,
    shadowRadius: 1,
    maxExtraLights: 0,
    windowLight: false,
    dprCap: 1.15,
  },
};

export function getQuality() {
  const saved = safeReadStr(QUALITY_STORE, 'balanced');
  return QUALITY_PRESETS[saved] ? saved : 'balanced';
}

export function setQuality(id) {
  const valid = QUALITY_PRESETS[id] ? id : 'balanced';
  safeWriteStr(QUALITY_STORE, valid);
  return valid;
}

export function nextQuality(id) {
  const idx = QUALITY_ORDER.indexOf(id);
  return QUALITY_ORDER[(idx + 1) % QUALITY_ORDER.length];
}

export function getQualityPreset(id = getQuality()) {
  return QUALITY_PRESETS[id] || QUALITY_PRESETS.balanced;
}

// ---------------------------------------------------------------- Adaptive FPS / DPR Monitor
export class FpsMonitor {
  constructor({ onScaleChange } = {}) {
    this.onScaleChange = onScaleChange || null;
    this.frames = 0;
    this.elapsed = 0;
    this.lowWindows = 0;
    this.highWindows = 0;
    this.dprScale = 1.0;
    this.fps = 60;
  }
  reset() {
    this.frames = 0;
    this.elapsed = 0;
    this.lowWindows = 0;
    this.highWindows = 0;
  }
  tick(dt) {
    if (!(dt > 0 && dt < 0.25)) return;
    this.frames++;
    this.elapsed += dt;
    if (this.elapsed < 2.0) return;
    this.fps = this.frames / this.elapsed;
    this.frames = 0;
    this.elapsed = 0;
    if (this.fps < 38) {
      this.lowWindows++;
      this.highWindows = 0;
      if (this.lowWindows >= 2 && this.dprScale > 0.7) {
        this.dprScale = Math.max(0.7, +(this.dprScale - 0.15).toFixed(2));
        this.lowWindows = 0;
        if (this.onScaleChange) this.onScaleChange(this.dprScale, this.fps);
      }
    } else if (this.fps >= 55) {
      this.highWindows++;
      this.lowWindows = 0;
      if (this.highWindows >= 3 && this.dprScale < 1.0) {
        this.dprScale = Math.min(1.0, +(this.dprScale + 0.15).toFixed(2));
        this.highWindows = 0;
        if (this.onScaleChange) this.onScaleChange(this.dprScale, this.fps);
      }
    } else {
      this.lowWindows = 0;
      this.highWindows = 0;
    }
  }
}

// ---------------------------------------------------------------- Daily Seeded Escape Room
export function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function yesterdayKey(dateKey) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateKey || ''));
  if (!m) return null;
  const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  dt.setDate(dt.getDate() - 1);
  return getLocalDateKey(dt);
}

export function dailyConfig(dateKey = getLocalDateKey()) {
  const rng = new RNG(hashStr('escapefable.daily/' + dateKey));
  const seed = rng.int(100000, 999999);
  const theme = rng.pick(THEME_IDS);
  const difficulty = rng.pick(['medium', 'medium', 'hard']);
  return { date: dateKey, seed, theme, difficulty };
}

export function sanitizeDailyState(raw) {
  const clean = { streak: 0, lastCompletedDate: null, bestTime: null, completedDates: {} };
  if (!raw || typeof raw !== 'object') return clean;
  if (Number.isFinite(raw.streak) && raw.streak >= 0) clean.streak = Math.floor(raw.streak);
  if (typeof raw.lastCompletedDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.lastCompletedDate)) {
    clean.lastCompletedDate = raw.lastCompletedDate;
  }
  if (Number.isFinite(raw.bestTime) && raw.bestTime > 0) {
    clean.bestTime = +Number(raw.bestTime).toFixed(2);
  }
  if (raw.completedDates && typeof raw.completedDates === 'object') {
    const keys = Object.keys(raw.completedDates).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k)).sort().slice(-60);
    for (const k of keys) {
      const entry = raw.completedDates[k];
      if (entry && Number.isFinite(entry.time) && entry.time >= 0) {
        clean.completedDates[k] = {
          time: +Number(entry.time).toFixed(2),
          hints: Number.isFinite(entry.hints) && entry.hints >= 0 ? Math.floor(entry.hints) : 0,
          locks: Number.isFinite(entry.locks) && entry.locks >= 0 ? Math.floor(entry.locks) : 0,
        };
      }
    }
  }
  return clean;
}

export function loadDailyState() {
  return sanitizeDailyState(safeReadJSON(DAILY_STORE, null));
}

export function saveDailyState(state) {
  const clean = sanitizeDailyState(state);
  safeWriteJSON(DAILY_STORE, clean);
  return clean;
}

export function recordDailyCompletion(dateKey, elapsedSec, hintsUsed = 0, locksCount = 0) {
  const state = loadDailyState();
  const safeTime = Number.isFinite(elapsedSec) && elapsedSec > 0 ? +Number(elapsedSec).toFixed(2) : 0.1;
  const safeHints = Number.isFinite(hintsUsed) && hintsUsed >= 0 ? Math.floor(hintsUsed) : 0;
  const safeLocks = Number.isFinite(locksCount) && locksCount >= 0 ? Math.floor(locksCount) : 0;

  const prevToday = state.completedDates[dateKey];
  const isNewToday = !prevToday;
  let isNewBest = false;

  if (isNewToday) {
    const prevDay = yesterdayKey(dateKey);
    state.streak = state.lastCompletedDate === prevDay ? state.streak + 1 : 1;
    state.lastCompletedDate = dateKey;
    state.completedDates[dateKey] = { time: safeTime, hints: safeHints, locks: safeLocks };
  } else if (safeTime < prevToday.time) {
    state.completedDates[dateKey] = { time: safeTime, hints: safeHints, locks: safeLocks };
  }

  if (state.bestTime === null || safeTime < state.bestTime) {
    state.bestTime = safeTime;
    isNewBest = true;
  }

  const saved = saveDailyState(state);
  return { state: saved, isNewToday, isNewBest };
}

// ---------------------------------------------------------------- Per-Lock Split Timer & Hint Breakdown
export class SplitTracker {
  constructor() {
    this.lastSplitTime = 0;
    this.splits = [];
    this.hintCounts = {
      total: 0,
      byLock: {},
      byKind: { lock: 0, combine: 0, photo: 0, discovery: 0, merge: 0 },
    };
  }

  recordHint(kind = 'lock', lockId = null) {
    const k = this.hintCounts.byKind[kind] !== undefined ? kind : 'lock';
    this.hintCounts.total++;
    this.hintCounts.byKind[k]++;
    if (lockId) {
      this.hintCounts.byLock[lockId] = (this.hintCounts.byLock[lockId] || 0) + 1;
    }
  }

  recordUnlock({ propId, propType, lockType, symbol = null, isExit = false }, elapsedTime) {
    const t = Number.isFinite(elapsedTime) && elapsedTime >= 0 ? elapsedTime : this.lastSplitTime;
    const splitTime = Math.max(0, +(t - this.lastSplitTime).toFixed(2));
    this.lastSplitTime = t;
    const entry = {
      propId,
      propType,
      lockType,
      symbol,
      isExit: !!isExit,
      splitTime,
      totalTime: +t.toFixed(2),
      hints: this.hintCounts.byLock[propId] || 0,
    };
    this.splits.push(entry);
    return entry;
  }

  summary() {
    let fastestIdx = -1;
    let slowestIdx = -1;
    if (this.splits.length > 1) {
      let minT = Infinity;
      let maxT = -1;
      this.splits.forEach((s, i) => {
        if (s.splitTime < minT) { minT = s.splitTime; fastestIdx = i; }
        if (s.splitTime > maxT) { maxT = s.splitTime; slowestIdx = i; }
      });
    }
    return {
      splits: this.splits,
      fastestIdx,
      slowestIdx,
      hints: {
        total: this.hintCounts.total,
        byKind: { ...this.hintCounts.byKind },
        byLock: { ...this.hintCounts.byLock },
      },
    };
  }
}
