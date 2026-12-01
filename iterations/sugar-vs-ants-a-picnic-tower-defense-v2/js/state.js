export const SAVE_KEY = 'sugarants.v2.save';
export const LEGACY_SAVE_KEY = 'sva.save';

export function defaultSave() {
  return {
    v: 2,
    unlocked: 1,
    stars: [],
    scores: [],
    best: 0,
    endlessBestScore: 0,
    totalEarlyBonus: 0,
    seenTut: false,
    seenCrumb: false,
    seenPin: false,
    seenSpell: false,
    done: false,
  };
}

function clampInt(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function sanitizeSave(raw, totalLevels = 20) {
  const base = defaultSave();
  if (!raw || typeof raw !== 'object') return base;
  base.unlocked = clampInt(raw.unlocked, 1, totalLevels, 1);
  base.best = clampInt(raw.best, 0, 99999, 0);
  base.endlessBestScore = clampInt(raw.endlessBestScore, 0, 99999999, 0);
  base.totalEarlyBonus = clampInt(raw.totalEarlyBonus, 0, 99999999, 0);
  base.seenTut = Boolean(raw.seenTut);
  base.seenCrumb = Boolean(raw.seenCrumb);
  base.seenPin = Boolean(raw.seenPin);
  base.seenSpell = Boolean(raw.seenSpell);
  base.done = Boolean(raw.done);
  if (Array.isArray(raw.stars)) {
    base.stars = raw.stars.slice(0, totalLevels).map((s) => clampInt(s, 0, 3, 0));
  }
  if (Array.isArray(raw.scores)) {
    base.scores = raw.scores.slice(0, totalLevels).map((s) => clampInt(s, 0, 99999999, 0));
  }
  return base;
}

export function loadSave(storage, totalLevels = 20) {
  if (!storage) return defaultSave();
  try {
    let rawStr = storage.getItem(SAVE_KEY);
    if (!rawStr) rawStr = storage.getItem(LEGACY_SAVE_KEY);
    if (!rawStr) return defaultSave();
    const parsed = JSON.parse(rawStr);
    return sanitizeSave(parsed, totalLevels);
  } catch (e) {
    return defaultSave();
  }
}

export function writeSave(storage, save, totalLevels = 20) {
  const clean = sanitizeSave(save, totalLevels);
  if (!storage) return clean;
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(clean));
  } catch (e) { /* storage quota / private mode */ }
  return clean;
}

/**
 * Computes Early-Wave Sugar Bonus proportional to remaining wave countdown.
 * Returns 0 if countdown is already <= 0.4s, otherwise [10..75] in steps of 5.
 */
export function calcEarlyWaveBonus(waveT) {
  const t = Number(waveT);
  if (!Number.isFinite(t) || t <= 0.4) return 0;
  const raw = Math.round(t) * 5;
  return Math.max(10, Math.min(75, raw));
}

/**
 * Computes deterministic level score from combat & economy performance.
 */
export function computeLevelScore({ stars = 0, killed = 0, earlyBonusTotal = 0, sugarLeft = 0, pinsUsed = 0, wave = 0, won = false } = {}) {
  const k = Math.max(0, Number.isFinite(killed) ? killed : 0);
  const eb = Math.max(0, Number.isFinite(earlyBonusTotal) ? earlyBonusTotal : 0);
  const sl = Math.max(0, Number.isFinite(sugarLeft) ? sugarLeft : 0);
  const st = clampInt(stars, 0, 3, 0);
  const pu = Math.max(0, Number.isFinite(pinsUsed) ? pinsUsed : 0);
  const wv = Math.max(0, Number.isFinite(wave) ? wave : 0);

  let score = k * 15 + eb * 4 + Math.round(sl * 0.5);
  if (won) {
    score += st * 500 + (pu === 0 ? 300 : 0) + (wv + 1) * 40;
  } else {
    score += (wv + 1) * 60;
  }
  return Math.max(0, Math.round(score));
}

export function recordWin(save, { idx, stars, score, totalLevels = 20, earlyBonus = 0 }) {
  if (typeof idx !== 'number' || idx < 0 || idx >= totalLevels) return save;
  save.stars[idx] = Math.max(save.stars[idx] || 0, clampInt(stars, 1, 3, 1));
  save.scores[idx] = Math.max(save.scores[idx] || 0, Math.max(0, Math.round(score || 0)));
  save.unlocked = Math.max(save.unlocked || 1, Math.min(totalLevels, idx + 2));
  save.totalEarlyBonus = (save.totalEarlyBonus || 0) + Math.max(0, Math.round(earlyBonus || 0));
  if (idx === totalLevels - 1) save.done = true;
  return save;
}

export function recordEndless(save, { wave, score, earlyBonus = 0 }) {
  const w = Math.max(0, Math.round(wave || 0));
  const sc = Math.max(0, Math.round(score || 0));
  save.best = Math.max(save.best || 0, w);
  save.endlessBestScore = Math.max(save.endlessBestScore || 0, sc);
  save.totalEarlyBonus = (save.totalEarlyBonus || 0) + Math.max(0, Math.round(earlyBonus || 0));
  return save;
}

export function getCampaignSummary(save, totalLevels = 20) {
  let totalStars = 0;
  let totalScore = 0;
  for (let i = 0; i < totalLevels; i++) {
    totalStars += clampInt(save.stars?.[i], 0, 3, 0);
    totalScore += clampInt(save.scores?.[i], 0, 99999999, 0);
  }
  return {
    totalStars,
    maxStars: totalLevels * 3,
    totalScore,
  };
}

/**
 * Fixed-timestep accumulator ensuring identical simulation ticks at 60Hz, 120Hz, or 144Hz.
 */
export function createTimestepper(fixedDt = 1 / 60, maxRawDt = 0.05, maxSteps = 8) {
  let accum = 0;
  return {
    get accum() { return accum; },
    reset() { accum = 0; },
    step(rawDt, speed, updateFn) {
      const clampedRaw = Math.min(Math.max(Number(rawDt) || 0, 0), maxRawDt);
      const sp = Math.max(0, Number(speed) || 1);
      accum = Math.min(accum + clampedRaw * sp, fixedDt * maxSteps);
      let steps = 0;
      while (accum >= fixedDt && steps < maxSteps) {
        updateFn(fixedDt);
        accum -= fixedDt;
        steps++;
      }
      return steps;
    },
  };
}

/**
 * Adaptive quality scaler that lowers DPR cap and decorative particle density when FPS dips.
 */
export function createPerfScaler() {
  const samples = [];
  let tier = 'high'; // 'high' | 'medium' | 'low'
  let cooldown = 0;

  return {
    get tier() { return tier; },
    get dprCap() { return tier === 'high' ? 2 : tier === 'medium' ? 1.5 : 1; },
    get particleScale() { return tier === 'high' ? 1 : tier === 'medium' ? 0.7 : 0.45; },
    sample(frameMs) {
      if (!Number.isFinite(frameMs) || frameMs <= 0 || frameMs > 250) return false;
      samples.push(frameMs);
      if (samples.length > 45) samples.shift();
      if (cooldown > 0) { cooldown--; return false; }
      if (samples.length < 25) return false;
      const avg = samples.reduce((a, b) => a + b, 0) / samples.length;
      const prev = tier;
      if (avg > 28 && tier !== 'low') {
        tier = tier === 'high' ? 'medium' : 'low';
        cooldown = 90;
      } else if (avg < 17.5 && tier !== 'high') {
        tier = tier === 'low' ? 'medium' : 'high';
        cooldown = 120;
      }
      return tier !== prev;
    },
    reset() {
      samples.length = 0;
      tier = 'high';
      cooldown = 0;
    },
  };
}
