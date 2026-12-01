/**
 * Safe localStorage persistence for Promptronic 3000 V2 under `promptronic.v2.*`.
 * Pure & dependency-free so Node tests can inject a mock Storage object.
 */

export const STORAGE_KEYS = {
  PATCHES: 'promptronic.v2.patches',
  PREFS: 'promptronic.v2.prefs'
};

export const DEFAULT_PREFS = {
  lang: 'en',
  ecoPause: true,
  qualityMode: 'auto',
  maxDpr: 2
};

function getStorage(storage) {
  if (storage) return storage;
  try {
    return typeof globalThis !== 'undefined' && globalThis.localStorage ? globalThis.localStorage : null;
  } catch {
    return null;
  }
}

export function sanitizeSlug(name) {
  const raw = String(name ?? '').trim().toLowerCase();
  const slug = raw.replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
  return slug || `patch-${Date.now().toString(36)}`;
}

export function isValidPatchObject(patch) {
  if (!patch || typeof patch !== 'object') return false;
  if (!Array.isArray(patch.modules) || !Array.isArray(patch.cables)) return false;
  for (const m of patch.modules) {
    if (!m || typeof m !== 'object' || typeof m.id !== 'string' || typeof m.type !== 'string') {
      return false;
    }
    if (!Number.isFinite(m.x) || !Number.isFinite(m.y)) return false;
  }
  for (const c of patch.cables) {
    if (!c || typeof c !== 'object' || !Array.isArray(c.from) || !Array.isArray(c.to)) {
      return false;
    }
    if (c.from.length < 2 || c.to.length < 2) return false;
  }
  return true;
}

export function normalizePatchObject(patch, fallbackName = 'Untitled') {
  const safeName = typeof patch.name === 'string' && patch.name.trim() ? patch.name.trim() : fallbackName;
  const safeAbout = typeof patch.about === 'string' ? patch.about : '';
  const modules = Array.isArray(patch.modules)
    ? patch.modules
        .filter((m) => m && typeof m === 'object' && typeof m.id === 'string' && typeof m.type === 'string')
        .map((m) => ({
          id: m.id,
          type: m.type,
          x: Number.isFinite(m.x) ? Math.round(m.x) : 60,
          y: Number.isFinite(m.y) ? Math.round(m.y) : 60,
          ...(m.params && typeof m.params === 'object' ? { params: { ...m.params } } : {}),
          ...(typeof m.skin === 'string' ? { skin: m.skin } : {}),
          ...(m.data && typeof m.data === 'object' ? { data: { ...m.data } } : {})
        }))
    : [];
  const modIds = new Set(modules.map((m) => m.id));
  const cables = Array.isArray(patch.cables)
    ? patch.cables
        .filter(
          (c) =>
            c &&
            typeof c === 'object' &&
            Array.isArray(c.from) &&
            Array.isArray(c.to) &&
            typeof c.from[0] === 'string' &&
            typeof c.from[1] === 'string' &&
            typeof c.to[0] === 'string' &&
            typeof c.to[1] === 'string' &&
            modIds.has(c.from[0]) &&
            modIds.has(c.to[0])
        )
        .map((c) => ({
          from: [c.from[0], c.from[1]],
          to: [c.to[0], c.to[1]],
          ...(typeof c.color === 'string' ? { color: c.color } : {})
        }))
    : [];
  return { name: safeName, about: safeAbout, modules, cables };
}

export function loadPrefs(storage) {
  const store = getStorage(storage);
  if (!store) return { ...DEFAULT_PREFS };
  try {
    const raw = store.getItem(STORAGE_KEYS.PREFS);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_PREFS };
    const lang = parsed.lang === 'zh' ? 'zh' : 'en';
    const ecoPause = typeof parsed.ecoPause === 'boolean' ? parsed.ecoPause : DEFAULT_PREFS.ecoPause;
    const qualityMode = ['auto', 'high', 'balanced', 'eco'].includes(parsed.qualityMode)
      ? parsed.qualityMode
      : DEFAULT_PREFS.qualityMode;
    const maxDpr = Number.isFinite(parsed.maxDpr) && parsed.maxDpr >= 0.5 && parsed.maxDpr <= 3
      ? parsed.maxDpr
      : DEFAULT_PREFS.maxDpr;
    return { lang, ecoPause, qualityMode, maxDpr };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePrefs(prefs, storage) {
  const store = getStorage(storage);
  const safe = {
    lang: prefs?.lang === 'zh' ? 'zh' : 'en',
    ecoPause: typeof prefs?.ecoPause === 'boolean' ? prefs.ecoPause : true,
    qualityMode: ['auto', 'high', 'balanced', 'eco'].includes(prefs?.qualityMode) ? prefs.qualityMode : 'auto',
    maxDpr: Number.isFinite(prefs?.maxDpr) && prefs.maxDpr >= 0.5 && prefs.maxDpr <= 3 ? prefs.maxDpr : 2
  };
  if (store) {
    try {
      store.setItem(STORAGE_KEYS.PREFS, JSON.stringify(safe));
    } catch {
      // ignore quota / restricted storage
    }
  }
  return safe;
}

export function loadSavedPatches(storage) {
  const store = getStorage(storage);
  if (!store) return {};
  try {
    const raw = store.getItem(STORAGE_KEYS.PATCHES);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const clean = {};
    for (const [id, entry] of Object.entries(parsed)) {
      if (!entry || typeof entry !== 'object') continue;
      const patchObj = entry.patch ?? entry;
      if (!isValidPatchObject(patchObj)) continue;
      clean[id] = {
        id,
        savedAt: Number.isFinite(entry.savedAt) ? entry.savedAt : Date.now(),
        patch: normalizePatchObject(patchObj, id),
        modules: entry.modules && typeof entry.modules === 'object' ? { ...entry.modules } : {}
      };
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveCustomPatch(name, patch, customModules = {}, storage) {
  const store = getStorage(storage);
  const id = sanitizeSlug(name);
  const all = loadSavedPatches(store);
  all[id] = {
    id,
    savedAt: Date.now(),
    patch: normalizePatchObject(patch, name || id),
    modules: customModules && typeof customModules === 'object' ? { ...customModules } : {}
  };
  if (store) {
    try {
      store.setItem(STORAGE_KEYS.PATCHES, JSON.stringify(all));
    } catch {
      // ignore quota errors
    }
  }
  return { id, entry: all[id], all };
}

export function deleteCustomPatch(id, storage) {
  const store = getStorage(storage);
  const all = loadSavedPatches(store);
  delete all[id];
  if (store) {
    try {
      store.setItem(STORAGE_KEYS.PATCHES, JSON.stringify(all));
    } catch {
      // ignore
    }
  }
  return all;
}

/**
 * Parse an imported JSON string: supports single patch JSON, V2 bundle JSON, or library map JSON.
 * @param {string} jsonText
 * @returns {{ entries: Array<{ id: string, patch: object, modules: Record<string, string> }> }}
 */
export function parseImportedPatchJson(jsonText) {
  if (typeof jsonText !== 'string' || !jsonText.trim()) {
    throw new Error('Empty JSON input');
  }
  const parsed = JSON.parse(jsonText);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('JSON must be an object or patch array');
  }

  const entries = [];
  // Case 1: Promptronic V2 library export { format: 'promptronic-v2-library', patches: [...] }
  if (parsed.format === 'promptronic-v2-library' && Array.isArray(parsed.patches)) {
    for (const item of parsed.patches) {
      const p = item?.patch ?? item;
      if (!isValidPatchObject(p)) continue;
      const id = sanitizeSlug(item.id || p.name);
      entries.push({
        id,
        patch: normalizePatchObject(p, id),
        modules: item.modules && typeof item.modules === 'object' ? item.modules : {}
      });
    }
  } else if (parsed.format === 'promptronic' && Array.isArray(parsed.patches)) {
    // Case 2: Promptronic V1 bundle JSON { format: 'promptronic', patches: [{ file, patch }], modules: {} }
    for (const item of parsed.patches) {
      const p = item?.patch;
      if (!isValidPatchObject(p)) continue;
      const id = sanitizeSlug(item.file || p.name);
      entries.push({
        id,
        patch: normalizePatchObject(p, id),
        modules: parsed.modules && typeof parsed.modules === 'object' ? parsed.modules : {}
      });
    }
  } else if (isValidPatchObject(parsed.patch ?? parsed)) {
    // Case 3: Single patch object or { v:1, patch, modules }
    const p = parsed.patch ?? parsed;
    const id = sanitizeSlug(parsed.id || p.name);
    entries.push({
      id,
      patch: normalizePatchObject(p, id),
      modules: parsed.modules && typeof parsed.modules === 'object' ? parsed.modules : {}
    });
  } else if (Array.isArray(parsed)) {
    for (const item of parsed) {
      const p = item?.patch ?? item;
      if (!isValidPatchObject(p)) continue;
      const id = sanitizeSlug(item.id || p.name);
      entries.push({
        id,
        patch: normalizePatchObject(p, id),
        modules: item.modules && typeof item.modules === 'object' ? item.modules : {}
      });
    }
  } else {
    // Case 4: Map of { [id]: { patch, ... } } as stored in promptronic.v2.patches
    for (const [k, v] of Object.entries(parsed)) {
      const p = v?.patch ?? v;
      if (!isValidPatchObject(p)) continue;
      const id = sanitizeSlug(k || p.name);
      entries.push({
        id,
        patch: normalizePatchObject(p, id),
        modules: v?.modules && typeof v.modules === 'object' ? v.modules : {}
      });
    }
  }

  if (entries.length === 0) {
    throw new Error('No valid patch (modules + cables) found in JSON');
  }
  return { entries };
}

export function buildLibraryExportPayload(entries) {
  return {
    format: 'promptronic-v2-library',
    version: 2,
    exportedAt: new Date().toISOString(),
    patches: entries.map((e) => ({
      id: sanitizeSlug(e.id || e.patch?.name),
      patch: normalizePatchObject(e.patch, e.id),
      modules: e.modules && typeof e.modules === 'object' ? e.modules : {}
    }))
  };
}
