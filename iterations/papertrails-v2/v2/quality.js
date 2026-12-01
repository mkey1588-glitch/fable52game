import { normalizeQualityMode } from './state.js';

/**
 * Ladder from lowest GPU cost (0) to highest visual fidelity (3).
 * Level 2 lowers DPR cap before disabling full post-FX so visuals remain rich.
 */
export const QUALITY_LADDER = [
  { level: 0, quality: 'low', dprCap: 1.0 },
  { level: 1, quality: 'med', dprCap: 1.1 },
  { level: 2, quality: 'high', dprCap: 1.25 },
  { level: 3, quality: 'high', dprCap: 2.0 }
];

export function createQualityController({
  mode = 'auto',
  initialLevel = 2,
  targetFps = 60,
  lowThresholdFps = 48,
  highThresholdFps = 57,
  cooldownMs = 2400
} = {}) {
  let currentMode = normalizeQualityMode(mode);
  let level = Math.max(0, Math.min(QUALITY_LADDER.length - 1, initialLevel));
  let samples = [];
  let lastAdjustMs = -Infinity;
  let highFpsStreakMs = 0;

  function resolveSettings() {
    if (currentMode === 'high') return { mode: 'high', quality: 'high', dprCap: 2.0, level: 3 };
    if (currentMode === 'med') return { mode: 'med', quality: 'med', dprCap: 1.25, level: 1 };
    if (currentMode === 'low') return { mode: 'low', quality: 'low', dprCap: 1.0, level: 0 };
    const step = QUALITY_LADDER[level];
    return { mode: 'auto', quality: step.quality, dprCap: step.dprCap, level };
  }

  function setMode(nextMode) {
    currentMode = normalizeQualityMode(nextMode);
    samples = [];
    highFpsStreakMs = 0;
    if (currentMode === 'auto') {
      level = Math.max(0, Math.min(QUALITY_LADDER.length - 1, initialLevel));
    }
    return resolveSettings();
  }

  function resetSamples() {
    samples = [];
    highFpsStreakMs = 0;
  }

  function getAvgFps() {
    if (!samples.length) return targetFps;
    const sum = samples.reduce((acc, v) => acc + v, 0);
    const avgDt = sum / samples.length;
    return avgDt > 0 ? Math.min(240, 1000 / avgDt) : targetFps;
  }

  function recordFrame(dtMs, nowMs = 0) {
    if (!Number.isFinite(dtMs) || dtMs <= 0 || dtMs > 500) {
      return { changed: false, fps: getAvgFps(), ...resolveSettings() };
    }
    samples.push(dtMs);
    if (samples.length > 30) samples.shift();

    const fps = getAvgFps();
    if (currentMode !== 'auto' || samples.length < 18) {
      return { changed: false, fps, ...resolveSettings() };
    }

    let changed = false;
    if (fps < lowThresholdFps && level > 0 && nowMs - lastAdjustMs >= cooldownMs) {
      level -= 1;
      lastAdjustMs = nowMs;
      highFpsStreakMs = 0;
      samples = [];
      changed = true;
    } else if (fps >= highThresholdFps && level < QUALITY_LADDER.length - 1) {
      highFpsStreakMs += dtMs;
      if (highFpsStreakMs >= cooldownMs * 2 && nowMs - lastAdjustMs >= cooldownMs * 2) {
        level += 1;
        lastAdjustMs = nowMs;
        highFpsStreakMs = 0;
        samples = [];
        changed = true;
      }
    } else {
      highFpsStreakMs = 0;
    }

    return { changed, fps, ...resolveSettings() };
  }

  return {
    getMode: () => currentMode,
    getSettings: resolveSettings,
    getAvgFps,
    setMode,
    resetSamples,
    recordFrame
  };
}
