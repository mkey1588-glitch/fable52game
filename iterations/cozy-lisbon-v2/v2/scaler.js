/**
 * Performance / 60FPS Adaptive Canvas & Pipeline Scaler.
 * Caps DPR and dynamically adjusts MRT render scale so integrated GPUs
 * sustain 50-60 FPS without sacrificing Cozy Lisbon's ink aesthetic.
 */

export const QUALITY_PRESETS = {
  auto: { maxPr: 1.25, baseScale: 0.85, minScale: 0.56, maxScale: 1.0, bloomOn: true, shadowOn: true },
  eco60: { maxPr: 1.0, baseScale: 0.72, minScale: 0.72, maxScale: 0.72, bloomOn: false, shadowOn: true },
  balanced: { maxPr: 1.35, baseScale: 0.9, minScale: 0.9, maxScale: 0.9, bloomOn: true, shadowOn: true },
  crisp: { maxPr: 2.0, baseScale: 1.0, minScale: 1.0, maxScale: 1.0, bloomOn: true, shadowOn: true }
};

export function createScalerState(mode = 'auto') {
  const preset = QUALITY_PRESETS[mode] || QUALITY_PRESETS.auto;
  return {
    mode: QUALITY_PRESETS[mode] ? mode : 'auto',
    maxPr: preset.maxPr,
    scale: preset.baseScale,
    bloomOn: preset.bloomOn,
    shadowOn: preset.shadowOn,
    emaFrameMs: 16.67,
    fps: 60,
    accumSec: 0,
    paused: false
  };
}

export function setScalerMode(state, mode) {
  const preset = QUALITY_PRESETS[mode] || QUALITY_PRESETS.auto;
  state.mode = QUALITY_PRESETS[mode] ? mode : 'auto';
  state.maxPr = preset.maxPr;
  state.scale = preset.baseScale;
  state.bloomOn = preset.bloomOn;
  state.shadowOn = preset.shadowOn;
  state.accumSec = 0;
  return state;
}

/**
 * Sample frame delta time (seconds). Returns true if rendering parameters changed.
 */
export function stepScaler(state, dtSeconds) {
  if (!Number.isFinite(dtSeconds) || dtSeconds <= 0 || dtSeconds > 0.25 || state.paused) {
    return false;
  }
  const ms = dtSeconds * 1000;
  state.emaFrameMs += (ms - state.emaFrameMs) * 0.12;
  state.fps = Math.max(1, Math.min(240, Math.round(1000 / Math.max(1, state.emaFrameMs))));

  if (state.mode !== 'auto') {
    return false;
  }

  state.accumSec += dtSeconds;
  if (state.accumSec < 0.9) {
    return false;
  }
  state.accumSec = 0;

  const preset = QUALITY_PRESETS.auto;
  const prevScale = state.scale;
  const prevBloom = state.bloomOn;

  // Target <= 18.5 ms (~54+ FPS). Scale down smoothly when GPU fill-rate struggles.
  if (state.emaFrameMs > 20.0) {
    state.scale = Math.max(preset.minScale, +(state.scale - 0.08).toFixed(2));
    if (state.emaFrameMs > 27.0) {
      state.bloomOn = false;
    }
  } else if (state.emaFrameMs < 14.0) {
    state.scale = Math.min(preset.maxScale, +(state.scale + 0.05).toFixed(2));
    if (state.scale >= 0.8) {
      state.bloomOn = true;
    }
  }

  return state.scale !== prevScale || state.bloomOn !== prevBloom;
}
