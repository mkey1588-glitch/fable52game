/**
 * Adaptive FPS / DPR Quality Scaler & `visibilitychange` Audio/CPU Eco-Pause Controller
 * for Promptronic 3000 V2.
 */

export const QUALITY_TIERS = {
  high: { id: 'high', dprCap: 2.0, scaleFactor: 1.0 },
  balanced: { id: 'balanced', dprCap: 1.5, scaleFactor: 0.75 },
  eco: { id: 'eco', dprCap: 1.0, scaleFactor: 0.5 }
};

export function getEffectiveDpr(nativeDpr, mode = 'auto', autoScale = 1.0) {
  const dpr = Number.isFinite(nativeDpr) && nativeDpr > 0 ? nativeDpr : 1;
  if (mode === 'high') return Math.min(dpr, QUALITY_TIERS.high.dprCap);
  if (mode === 'balanced') return Math.max(0.75, Math.min(dpr * 0.75, QUALITY_TIERS.balanced.dprCap));
  if (mode === 'eco') return Math.max(0.5, Math.min(dpr * 0.5, QUALITY_TIERS.eco.dprCap));
  // auto mode scales down smoothly while keeping sharp baseline at >= 1x unless constrained
  const scaled = dpr * (Number.isFinite(autoScale) ? Math.max(0.5, Math.min(1.0, autoScale)) : 1.0);
  return Math.max(0.5, Math.min(2.0, Number(scaled.toFixed(2))));
}

export function createQualityController(initialMode = 'auto') {
  const state = {
    mode: ['auto', 'high', 'balanced', 'eco'].includes(initialMode) ? initialMode : 'auto',
    autoScale: 1.0,
    fps: 60,
    lowFpsStreak: 0,
    highFpsStreak: 0,
    samples: []
  };

  return {
    getState() {
      return { ...state };
    },
    setMode(mode) {
      if (['auto', 'high', 'balanced', 'eco'].includes(mode)) {
        state.mode = mode;
        if (mode !== 'auto') {
          state.autoScale = QUALITY_TIERS[mode].scaleFactor;
        } else {
          state.autoScale = 1.0;
          state.lowFpsStreak = 0;
          state.highFpsStreak = 0;
        }
      }
      return this.getState();
    },
    cycleMode() {
      const order = ['auto', 'high', 'balanced', 'eco'];
      const next = order[(order.indexOf(state.mode) + 1) % order.length];
      return this.setMode(next);
    },
    recordFrameDelta(deltaMs, nativeDpr = 1) {
      if (!Number.isFinite(deltaMs) || deltaMs <= 0 || deltaMs > 2000) {
        return { fps: state.fps, effectiveDpr: getEffectiveDpr(nativeDpr, state.mode, state.autoScale), changed: false };
      }
      const instFps = Math.min(144, 1000 / deltaMs);
      state.samples.push(instFps);
      if (state.samples.length > 24) state.samples.shift();
      const avg = state.samples.reduce((a, b) => a + b, 0) / state.samples.length;
      state.fps = Math.round(avg);

      let changed = false;
      if (state.mode === 'auto' && state.samples.length >= 10) {
        if (avg < 36) {
          state.lowFpsStreak++;
          state.highFpsStreak = 0;
          if (state.lowFpsStreak >= 6 && state.autoScale > 0.5) {
            state.autoScale = state.autoScale > 0.75 ? 0.75 : 0.5;
            state.lowFpsStreak = 0;
            changed = true;
          }
        } else if (avg > 54) {
          state.highFpsStreak++;
          state.lowFpsStreak = 0;
          if (state.highFpsStreak >= 16 && state.autoScale < 1.0) {
            state.autoScale = state.autoScale < 0.75 ? 0.75 : 1.0;
            state.highFpsStreak = 0;
            changed = true;
          }
        } else {
          state.lowFpsStreak = Math.max(0, state.lowFpsStreak - 1);
        }
      }

      return {
        fps: state.fps,
        effectiveDpr: getEffectiveDpr(nativeDpr, state.mode, state.autoScale),
        changed
      };
    }
  };
}

/**
 * Pure state machine for `visibilitychange` Audio/CPU Eco-Pause.
 * @param {boolean} initialEnabled
 */
export function createEcoPauseController(initialEnabled = true) {
  const state = {
    enabled: Boolean(initialEnabled),
    hidden: false,
    autoSuspended: false
  };

  return {
    getState() {
      return { ...state };
    },
    setEnabled(enabled) {
      state.enabled = Boolean(enabled);
      if (!state.enabled) state.autoSuspended = false;
      return this.getState();
    },
    toggle() {
      return this.setEnabled(!state.enabled);
    },
    /**
     * Decide whether to suspend or resume WebAudio on `visibilitychange`.
     * @param {boolean} isHidden
     * @param {boolean} isAudioRunning
     * @returns {'suspend'|'resume'|'none'}
     */
    handleVisibility(isHidden, isAudioRunning) {
      state.hidden = Boolean(isHidden);
      if (!state.enabled) {
        state.autoSuspended = false;
        return 'none';
      }
      if (state.hidden) {
        if (isAudioRunning) {
          state.autoSuspended = true;
          return 'suspend';
        }
        return 'none';
      }
      if (state.autoSuspended) {
        state.autoSuspended = false;
        return 'resume';
      }
      return 'none';
    }
  };
}
