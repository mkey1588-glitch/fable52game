/**
 * V2 Persistent State & Safe `cozylisbon.v2.*` Storage Layer.
 * Pure JS, zero DOM dependencies, injectable storage for Node unit tests.
 */

export const STORAGE_KEYS = {
  PREFS: 'cozylisbon.v2.prefs',
  PASSPORT: 'cozylisbon.v2.passport'
};

const VALID_LANGS = new Set(['en', 'zh']);
const VALID_QUALITY = new Set(['auto', 'eco60', 'balanced', 'crisp']);
const VALID_FRAMES = new Set(['vintage', 'minimal', 'none']);
const VALID_PRESETS = new Set(['flyby', 'orbit', 'high', 'low']);

export function getDefaultPrefs() {
  return {
    lang: 'en',
    qualityMode: 'auto',
    postcardFrame: 'vintage',
    showCompassHud: true
  };
}

export function getDefaultPassport() {
  return {
    visited: {},
    activeTargetId: null,
    lastPreset: 'flyby'
  };
}

function getDefaultStorage() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }
  return null;
}

export function safeReadJSON(key, fallback, storage = getDefaultStorage()) {
  if (!storage || typeof storage.getItem !== 'function') return fallback;
  try {
    const raw = storage.getItem(key);
    if (!raw || typeof raw !== 'string') return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return fallback;
    return parsed;
  } catch {
    return fallback;
  }
}

export function safeWriteJSON(key, value, storage = getDefaultStorage()) {
  if (!storage || typeof storage.setItem !== 'function') return false;
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function sanitizePrefs(raw) {
  const def = getDefaultPrefs();
  if (!raw || typeof raw !== 'object') return def;
  return {
    lang: VALID_LANGS.has(raw.lang) ? raw.lang : def.lang,
    qualityMode: VALID_QUALITY.has(raw.qualityMode) ? raw.qualityMode : def.qualityMode,
    postcardFrame: VALID_FRAMES.has(raw.postcardFrame) ? raw.postcardFrame : def.postcardFrame,
    showCompassHud: typeof raw.showCompassHud === 'boolean' ? raw.showCompassHud : def.showCompassHud
  };
}

export function sanitizePassport(raw, validLandmarkIds = null) {
  const def = getDefaultPassport();
  if (!raw || typeof raw !== 'object') return def;
  const visited = {};
  if (raw.visited && typeof raw.visited === 'object' && !Array.isArray(raw.visited)) {
    for (const [id, rec] of Object.entries(raw.visited)) {
      if (validLandmarkIds && !validLandmarkIds.has(id)) continue;
      if (!rec || typeof rec !== 'object') continue;
      const firstAt = Number.isFinite(rec.firstAt) && rec.firstAt > 0 ? rec.firstAt : Date.now();
      const count = Number.isFinite(rec.count) && rec.count >= 1 ? Math.floor(rec.count) : 1;
      const source = rec.source === 'teleport' ? 'teleport' : 'flight';
      visited[id] = { firstAt, count, source };
    }
  }
  const activeTargetId =
    typeof raw.activeTargetId === 'string' && (!validLandmarkIds || validLandmarkIds.has(raw.activeTargetId))
      ? raw.activeTargetId
      : null;
  const lastPreset = VALID_PRESETS.has(raw.lastPreset) ? raw.lastPreset : def.lastPreset;
  return { visited, activeTargetId, lastPreset };
}

export function createV2Store({ landmarks, storage = getDefaultStorage() } = {}) {
  const validIds = landmarks ? new Set(landmarks.map(l => l.id)) : null;
  let prefs = sanitizePrefs(safeReadJSON(STORAGE_KEYS.PREFS, null, storage));
  let passport = sanitizePassport(safeReadJSON(STORAGE_KEYS.PASSPORT, null, storage), validIds);

  function savePrefs() {
    safeWriteJSON(STORAGE_KEYS.PREFS, prefs, storage);
  }

  function savePassport() {
    safeWriteJSON(STORAGE_KEYS.PASSPORT, passport, storage);
  }

  return {
    getPrefs: () => ({ ...prefs }),
    getPassport: () => ({
      visited: { ...passport.visited },
      activeTargetId: passport.activeTargetId,
      lastPreset: passport.lastPreset
    }),
    setLang(lang) {
      if (!VALID_LANGS.has(lang)) return prefs.lang;
      prefs = { ...prefs, lang };
      savePrefs();
      return prefs.lang;
    },
    setQualityMode(qualityMode) {
      if (!VALID_QUALITY.has(qualityMode)) return prefs.qualityMode;
      prefs = { ...prefs, qualityMode };
      savePrefs();
      return prefs.qualityMode;
    },
    setPostcardFrame(postcardFrame) {
      if (!VALID_FRAMES.has(postcardFrame)) return prefs.postcardFrame;
      prefs = { ...prefs, postcardFrame };
      savePrefs();
      return prefs.postcardFrame;
    },
    setActiveTarget(id) {
      if (id !== null && validIds && !validIds.has(id)) return passport.activeTargetId;
      passport = { ...passport, activeTargetId: id };
      savePassport();
      return passport.activeTargetId;
    },
    setPreset(presetId) {
      if (!VALID_PRESETS.has(presetId)) return passport.lastPreset;
      passport = { ...passport, lastPreset: presetId };
      savePassport();
      return passport.lastPreset;
    },
    markVisited(id, source = 'flight', timestamp = Date.now()) {
      if (validIds && !validIds.has(id)) return false;
      const ts = Number.isFinite(timestamp) && timestamp > 0 ? timestamp : Date.now();
      const prev = passport.visited[id];
      const isNew = !prev;
      passport = {
        ...passport,
        visited: {
          ...passport.visited,
          [id]: {
            firstAt: prev ? prev.firstAt : ts,
            count: prev ? prev.count + 1 : 1,
            source: prev ? prev.source : (source === 'teleport' ? 'teleport' : 'flight')
          }
        }
      };
      savePassport();
      return isNew;
    },
    syncFromGameFound(foundMap) {
      if (!foundMap || typeof foundMap !== 'object') return 0;
      let added = 0;
      const nextVisited = { ...passport.visited };
      for (const [id, entry] of Object.entries(foundMap)) {
        if (validIds && !validIds.has(id)) continue;
        if (!nextVisited[id]) {
          const ts = entry && Number.isFinite(entry.t) ? entry.t : Date.now();
          nextVisited[id] = { firstAt: ts, count: 1, source: 'flight' };
          added++;
        }
      }
      if (added > 0) {
        passport = { ...passport, visited: nextVisited };
        savePassport();
      }
      return added;
    },
    resetVisited() {
      passport = { ...passport, visited: {} };
      savePassport();
    },
    getStats() {
      const total = landmarks ? landmarks.length : Object.keys(passport.visited).length;
      const visited = Object.keys(passport.visited).length;
      const percent = total > 0 ? Math.round((visited / total) * 100) : 0;
      return { visited, total, percent };
    }
  };
}
