export const STORAGE_KEYS = Object.freeze({
  settings: 'hiddenlayers.v2.settings',
  progress: 'hiddenlayers.v2.progress'
});

export const LAYER_IDS = Object.freeze([
  'conservatory',
  'latent',
  'corpus',
  'descent',
  'loom',
  'mirror'
]);

export const LAYER_CHECKPOINTS = Object.freeze([0.25, 0.55, 0.9]);

export const QUALITY_PRESETS = Object.freeze({
  low: Object.freeze({
    id: 'low',
    level: 0,
    dprCap: 1.0,
    scale: 0.62,
    dofEnabled: false,
    dofBlurFactor: 0,
    bloomStrengthFactor: 0.65,
    bloomRadiusFactor: 0.7
  }),
  medium: Object.freeze({
    id: 'medium',
    level: 1,
    dprCap: 1.25,
    scale: 0.8,
    dofEnabled: true,
    dofBlurFactor: 0.55,
    bloomStrengthFactor: 0.85,
    bloomRadiusFactor: 0.85
  }),
  high: Object.freeze({
    id: 'high',
    level: 2,
    dprCap: 2.0,
    scale: null,
    dofEnabled: true,
    dofBlurFactor: 1.0,
    bloomStrengthFactor: 1.0,
    bloomRadiusFactor: 1.0
  })
});

export function clamp(val, min, max) {
  if (!Number.isFinite(val)) return min;
  return val < min ? min : val > max ? max : val;
}

export function normalizeQualityTier(tier) {
  if (tier === 'low' || tier === 'medium' || tier === 'high') return tier;
  return 'medium';
}

export function normalizeLang(lang) {
  return lang === 'zh' ? 'zh' : 'en';
}

export function safeLoadJson(storage, key, fallback) {
  if (!storage || typeof storage.getItem !== 'function') return fallback;
  try {
    const raw = storage.getItem(key);
    if (!raw || typeof raw !== 'string') return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;
    return parsed;
  } catch {
    return fallback;
  }
}

export function safeSaveJson(storage, key, value) {
  if (!storage || typeof storage.setItem !== 'function') return false;
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function sanitizeSettings(raw, defaultTier = 'medium') {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    lang: normalizeLang(src.lang),
    quality: normalizeQualityTier(src.quality || defaultTier),
    exportMode: src.exportMode === 'raw' ? 'raw' : 'card'
  };
}

export function createProgressState(raw = null) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const visited = new Array(LAYER_IDS.length).fill(false);
  const maxProgress = new Array(LAYER_IDS.length).fill(0);
  visited[0] = true;

  if (Array.isArray(src.visited)) {
    for (let i = 0; i < LAYER_IDS.length; i++) {
      if (src.visited[i]) visited[i] = true;
    }
  }
  if (Array.isArray(src.maxProgress)) {
    for (let i = 0; i < LAYER_IDS.length; i++) {
      const n = Number(src.maxProgress[i]);
      if (Number.isFinite(n)) maxProgress[i] = clamp(n, 0, 1);
    }
  }
  const activeLayer =
    Number.isInteger(src.activeLayer) && src.activeLayer >= 0 && src.activeLayer < LAYER_IDS.length
      ? src.activeLayer
      : 0;

  return {
    v: 2,
    activeLayer,
    visited,
    maxProgress
  };
}

export function markLayerVisited(state, layerIndex, progress = 0) {
  const idx = Math.max(0, Math.min(LAYER_IDS.length - 1, layerIndex | 0));
  const next = createProgressState(state);
  next.activeLayer = idx;
  next.visited[idx] = true;
  const p = clamp(Number(progress), 0, 1);
  if (p > next.maxProgress[idx]) next.maxProgress[idx] = Number(p.toFixed(4));
  return next;
}

export function countVisitedLayers(state) {
  if (!state || !Array.isArray(state.visited)) return 1;
  return state.visited.reduce((acc, v) => acc + (v ? 1 : 0), 0);
}

export function parseWingCells(cellString) {
  const cells = new Array(19).fill(false);
  if (typeof cellString !== 'string') return cells;
  for (let i = 0; i < 19 && i < cellString.length; i++) {
    cells[i] = cellString[i] === '1';
  }
  return cells;
}

export function countLitCells(cellString) {
  return parseWingCells(cellString).reduce((acc, lit) => acc + (lit ? 1 : 0), 0);
}

export function layerCellCount(cellString, layerIndex) {
  const cells = parseWingCells(cellString);
  const base = Math.max(0, Math.min(5, layerIndex | 0)) * 3;
  let count = 0;
  for (let i = 0; i < 3; i++) {
    if (cells[base + i]) count++;
  }
  return count;
}

export function computeEffectiveDpr(deviceDpr, tierId) {
  const preset = QUALITY_PRESETS[normalizeQualityTier(tierId)];
  const safeDpr = Number.isFinite(deviceDpr) && deviceDpr > 0 ? deviceDpr : 1;
  const base = Math.min(safeDpr, preset.dprCap);
  const scale = preset.scale ?? 1;
  return Math.max(0.5, Number((base * scale).toFixed(3)));
}

export function applyQualityToPost(postCfg, tierId) {
  if (!postCfg || typeof postCfg !== 'object') return postCfg;
  const preset = QUALITY_PRESETS[normalizeQualityTier(tierId)];
  if (tierId === 'high') return postCfg;

  const clone = { ...postCfg };
  if (!preset.dofEnabled) {
    clone.dof = null;
  } else if (postCfg.dof && typeof postCfg.dof === 'object') {
    const baseBlur = Number.isFinite(postCfg.dof.maxBlur) ? postCfg.dof.maxBlur : 10;
    clone.dof = {
      ...postCfg.dof,
      maxBlur: Number((baseBlur * preset.dofBlurFactor).toFixed(2))
    };
  }

  if (postCfg.bloom && typeof postCfg.bloom === 'object') {
    const baseStrength = Number.isFinite(postCfg.bloom.strength) ? postCfg.bloom.strength : 0.45;
    const baseRadius = Number.isFinite(postCfg.bloom.radius) ? postCfg.bloom.radius : 0.8;
    clone.bloom = {
      ...postCfg.bloom,
      strength: Number((baseStrength * preset.bloomStrengthFactor).toFixed(3)),
      radius: Number((baseRadius * preset.bloomRadiusFactor).toFixed(3))
    };
  }
  return clone;
}

export function computeGlideProgress(startP, deltaY, trackHeight) {
  const h = Number.isFinite(trackHeight) && trackHeight > 20 ? trackHeight : 200;
  const dy = Number.isFinite(deltaY) ? deltaY : 0;
  // Dragging upward (negative deltaY) advances forward into the layer (0 -> 1)
  return clamp(clamp(startP, 0, 1) + (-dy / h), 0, 1);
}

export function formatSpecimenMetadata({
  layerIndex = 0,
  progress = 0,
  cellsString = '',
  lang = 'en',
  qualityTier = 'medium',
  fps = 60
} = {}) {
  const idx = Math.max(0, Math.min(LAYER_IDS.length - 1, layerIndex | 0));
  const id = LAYER_IDS[idx];
  const pct = Math.round(clamp(progress, 0, 1) * 100);
  const lit = countLitCells(cellsString);
  const safeFps = Number.isFinite(fps) && fps > 0 ? Math.round(fps) : 60;
  const number = String(idx + 1).padStart(2, '0');
  return {
    layerIndex: idx,
    layerId: id,
    number,
    progressPct: pct,
    litCells: lit,
    totalCells: 19,
    lang: normalizeLang(lang),
    qualityTier: normalizeQualityTier(qualityTier),
    fps: safeFps,
    filename: `hidden-layers-${number}-${id}-specimen.png`
  };
}
