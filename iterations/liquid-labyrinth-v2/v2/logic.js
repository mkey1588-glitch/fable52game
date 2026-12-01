export const STORAGE_KEYS = {
  settings: 'liquidlab.v2.settings',
  prefs: 'liquidlab.v2.prefs',
  records: 'liquidlab.v2.records'
};

export const DEFAULT_PREFS = {
  lang: 'en',
  onboardingSeen: false,
  touchDpad: 'auto',
  qualityMode: 'auto'
};

export const MEDAL_TIERS = ['clear', 'bronze', 'silver', 'gold'];

const SEED_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

function fnv1a(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function formatDateKey(date = new Date()) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyChallenge(date = new Date()) {
  const dateKey = formatDateKey(date);
  let state = fnv1a(`liquid-labyrinth-daily|${dateKey}`);
  let seed = '';
  for (let i = 0; i < 6; i++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    seed += SEED_ALPHABET[state % SEED_ALPHABET.length];
  }
  const dayOfWeek = date.getUTCDay(); // 0=Sun..6=Sat
  const sizeSchedule = [9, 5, 5, 7, 7, 7, 9];
  const size = sizeSchedule[dayOfWeek] ?? 7;
  return {
    dateKey,
    seed: `day-${seed}`,
    size,
    shape: 'cube',
    difficulty: 'normal'
  };
}

export function computeParThresholds(solutionMoves) {
  const shortest = Number.isFinite(solutionMoves) && solutionMoves > 0
    ? Math.max(1, Math.round(solutionMoves))
    : 1;
  const gold = Math.max(shortest, Math.ceil(shortest * 1.15) + 1);
  const silver = Math.max(gold + 1, Math.ceil(shortest * 1.45) + 3);
  const bronze = Math.max(silver + 1, Math.ceil(shortest * 2.0) + 6);
  return { shortest, gold, silver, bronze };
}

export function medalRank(tier) {
  const idx = MEDAL_TIERS.indexOf(tier);
  return idx >= 0 ? idx : 0;
}

export function evaluateMedal({ moves, solutionMoves, timeMs }) {
  const safeMoves = Number.isFinite(moves) && moves > 0 ? Math.round(moves) : 0;
  const safeTimeMs = Number.isFinite(timeMs) && timeMs >= 0 ? Math.round(timeMs) : 0;
  const par = computeParThresholds(solutionMoves);

  let tier = 'clear';
  if (safeMoves > 0) {
    if (safeMoves <= par.gold) tier = 'gold';
    else if (safeMoves <= par.silver) tier = 'silver';
    else if (safeMoves <= par.bronze) tier = 'bronze';
  }

  const efficiencyPct = safeMoves > 0
    ? Math.min(100, Math.max(1, Math.round((par.shortest / safeMoves) * 100)))
    : 0;

  return {
    tier,
    moves: safeMoves,
    timeMs: safeTimeMs,
    par,
    efficiencyPct,
    moveDelta: safeMoves - par.shortest
  };
}

export function makeRecordKey({ difficulty, shape, size, seed }) {
  const d = difficulty === 'normal' ? 'normal' : 'easy';
  const sh = ['cube', 'sphere', 'diamond'].includes(shape) ? shape : 'cube';
  const sz = Number.isFinite(Number(size)) ? Math.round(Number(size)) : 5;
  const sd = String(seed || '').trim().slice(0, 32);
  return `${d}:${sh}:${sz}:${sd}`;
}

function safeParseJson(raw, fallback) {
  if (typeof raw !== 'string' || !raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function createV2Storage(backingStorage) {
  const getItem = (k) => {
    try {
      return backingStorage?.getItem?.(k) ?? null;
    } catch {
      return null;
    }
  };
  const setItem = (k, v) => {
    try {
      backingStorage?.setItem?.(k, v);
      return true;
    } catch {
      return false;
    }
  };

  function loadPrefs() {
    const parsed = safeParseJson(getItem(STORAGE_KEYS.prefs), {});
    return {
      lang: parsed.lang === 'zh' ? 'zh' : 'en',
      onboardingSeen: Boolean(parsed.onboardingSeen),
      touchDpad: ['auto', 'on', 'off'].includes(parsed.touchDpad) ? parsed.touchDpad : 'auto',
      qualityMode: ['auto', 'high', 'eco'].includes(parsed.qualityMode) ? parsed.qualityMode : 'auto'
    };
  }

  function savePrefs(patch) {
    const next = { ...loadPrefs(), ...patch };
    const clean = {
      lang: next.lang === 'zh' ? 'zh' : 'en',
      onboardingSeen: Boolean(next.onboardingSeen),
      touchDpad: ['auto', 'on', 'off'].includes(next.touchDpad) ? next.touchDpad : 'auto',
      qualityMode: ['auto', 'high', 'eco'].includes(next.qualityMode) ? next.qualityMode : 'auto'
    };
    setItem(STORAGE_KEYS.prefs, JSON.stringify(clean));
    return clean;
  }

  function loadRecords() {
    const parsed = safeParseJson(getItem(STORAGE_KEYS.records), {});
    const entries = parsed.entries && typeof parsed.entries === 'object' ? parsed.entries : {};
    const dailyCompletions = parsed.dailyCompletions && typeof parsed.dailyCompletions === 'object'
      ? parsed.dailyCompletions
      : {};
    return { entries, dailyCompletions };
  }

  function recordRun({ seed, size, shape, difficulty, moves, solutionMoves, timeMs, dateKey = null, now = Date.now() }) {
    const data = loadRecords();
    const key = makeRecordKey({ difficulty, shape, size, seed });
    const evalResult = evaluateMedal({ moves, solutionMoves, timeMs });
    const prev = data.entries[key];

    const bestTimeMs = prev && Number.isFinite(prev.bestTimeMs) && prev.bestTimeMs > 0
      ? Math.min(prev.bestTimeMs, evalResult.timeMs)
      : evalResult.timeMs;

    const bestMoves = prev && Number.isFinite(prev.bestMoves) && prev.bestMoves > 0
      ? Math.min(prev.bestMoves, evalResult.moves)
      : evalResult.moves;

    const bestMedal = prev && medalRank(prev.medal) > medalRank(evalResult.tier)
      ? prev.medal
      : evalResult.tier;

    const updated = {
      seed: String(seed).slice(0, 32),
      size: Number(size),
      shape,
      difficulty,
      bestTimeMs,
      bestMoves,
      solutionMoves: evalResult.par.shortest,
      medal: bestMedal,
      lastMedal: evalResult.tier,
      isDaily: Boolean(dateKey),
      dateKey: dateKey || prev?.dateKey || null,
      updatedAt: Number.isFinite(now) ? now : Date.now()
    };

    data.entries[key] = updated;

    // Trim oldest entries beyond 120 to bound storage usage
    const allKeys = Object.keys(data.entries);
    if (allKeys.length > 120) {
      allKeys
        .sort((a, b) => (data.entries[b]?.updatedAt ?? 0) - (data.entries[a]?.updatedAt ?? 0))
        .slice(120)
        .forEach((k) => {
          delete data.entries[k];
        });
    }

    if (dateKey) {
      const prevDaily = data.dailyCompletions[dateKey];
      data.dailyCompletions[dateKey] = {
        seed: updated.seed,
        bestTimeMs: prevDaily && Number.isFinite(prevDaily.bestTimeMs)
          ? Math.min(prevDaily.bestTimeMs, evalResult.timeMs)
          : evalResult.timeMs,
        bestMoves: prevDaily && Number.isFinite(prevDaily.bestMoves)
          ? Math.min(prevDaily.bestMoves, evalResult.moves)
          : evalResult.moves,
        medal: prevDaily && medalRank(prevDaily.medal) > medalRank(evalResult.tier)
          ? prevDaily.medal
          : evalResult.tier,
        completedAt: updated.updatedAt
      };
    }

    setItem(STORAGE_KEYS.records, JSON.stringify(data));
    return { evaluation: evalResult, record: updated, store: data };
  }

  function getRecentRecords(limit = 6) {
    const data = loadRecords();
    return Object.values(data.entries)
      .filter((r) => r && Number.isFinite(r.bestTimeMs) && Number.isFinite(r.bestMoves))
      .sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0))
      .slice(0, limit);
  }

  function getDailySummary(dateKey) {
    const data = loadRecords();
    const dates = Object.keys(data.dailyCompletions);
    return {
      today: data.dailyCompletions[dateKey] ?? null,
      totalClears: dates.length
    };
  }

  return {
    loadPrefs,
    savePrefs,
    loadRecords,
    recordRun,
    getRecentRecords,
    getDailySummary
  };
}

export class AdaptiveQualityController {
  constructor(initialMode = 'auto') {
    this.mode = ['auto', 'high', 'eco'].includes(initialMode) ? initialMode : 'auto';
    this.levels = [2.0, 1.35, 1.0, 0.75];
    this.levelIdx = this.mode === 'eco' ? 2 : 0;
    this.samples = [];
    this.fps = 60;
    this.lowStreakMs = 0;
    this.highStreakMs = 0;
  }

  setMode(mode) {
    if (!['auto', 'high', 'eco'].includes(mode)) return this.getDprCap();
    this.mode = mode;
    this.lowStreakMs = 0;
    this.highStreakMs = 0;
    if (mode === 'high') this.levelIdx = 0;
    else if (mode === 'eco') this.levelIdx = 2;
    return this.getDprCap();
  }

  getDprCap() {
    if (this.mode === 'high') return 2.0;
    if (this.mode === 'eco') return 0.9;
    return this.levels[this.levelIdx];
  }

  step(deltaMs) {
    if (!Number.isFinite(deltaMs) || deltaMs <= 0 || deltaMs > 250) {
      return { changed: false, dprCap: this.getDprCap(), fps: this.fps };
    }
    this.samples.push(deltaMs);
    if (this.samples.length > 45) this.samples.shift();

    const avgMs = this.samples.reduce((a, b) => a + b, 0) / this.samples.length;
    this.fps = Math.round(Math.min(120, Math.max(1, 1000 / avgMs)));

    if (this.mode !== 'auto' || this.samples.length < 15) {
      return { changed: false, dprCap: this.getDprCap(), fps: this.fps };
    }

    let changed = false;
    if (this.fps < 42) {
      this.lowStreakMs += deltaMs;
      this.highStreakMs = 0;
      if (this.lowStreakMs >= 1400 && this.levelIdx < this.levels.length - 1) {
        this.levelIdx++;
        this.lowStreakMs = 0;
        changed = true;
      }
    } else if (this.fps >= 56) {
      this.highStreakMs += deltaMs;
      this.lowStreakMs = 0;
      if (this.highStreakMs >= 4000 && this.levelIdx > 0) {
        this.levelIdx--;
        this.highStreakMs = 0;
        changed = true;
      }
    } else {
      this.lowStreakMs = Math.max(0, this.lowStreakMs - deltaMs * 0.5);
      this.highStreakMs = Math.max(0, this.highStreakMs - deltaMs * 0.5);
    }

    return { changed, dprCap: this.getDprCap(), fps: this.fps };
  }
}
