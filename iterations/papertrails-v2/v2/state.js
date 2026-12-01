import { normalizeLang, DEFAULT_LANG } from './i18n.js';

export const STORAGE_KEYS = {
  lang: 'papertrails.v2.lang',
  cursor: 'papertrails.v2.cursor',
  quality: 'papertrails.v2.quality',
  journal: 'papertrails.v2.journal',
  postcardStamp: 'papertrails.v2.postcardStamp'
};

export const CURSOR_MODES = ['origami', 'system', 'hidden'];
export const QUALITY_MODES = ['auto', 'high', 'med', 'low'];

function getStorage(storageOverride) {
  if (storageOverride) return storageOverride;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function safeReadRaw(key, fallback = null, storageOverride = null) {
  const store = getStorage(storageOverride);
  if (!store) return fallback;
  try {
    const val = store.getItem(key);
    return val === null || val === undefined ? fallback : val;
  } catch {
    return fallback;
  }
}

export function safeWriteRaw(key, value, storageOverride = null) {
  const store = getStorage(storageOverride);
  if (!store) return false;
  try {
    store.setItem(key, String(value));
    return true;
  } catch {
    return false;
  }
}

export function safeReadJSON(key, fallback = null, storageOverride = null) {
  const raw = safeReadRaw(key, null, storageOverride);
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function safeWriteJSON(key, value, storageOverride = null) {
  try {
    return safeWriteRaw(key, JSON.stringify(value), storageOverride);
  } catch {
    return false;
  }
}

export function normalizeCursorMode(mode) {
  return CURSOR_MODES.includes(mode) ? mode : 'origami';
}

export function normalizeQualityMode(mode) {
  return QUALITY_MODES.includes(mode) ? mode : 'auto';
}

export function loadPreferences(storageOverride = null) {
  const lang = normalizeLang(safeReadRaw(STORAGE_KEYS.lang, DEFAULT_LANG, storageOverride));
  const cursor = normalizeCursorMode(safeReadRaw(STORAGE_KEYS.cursor, 'origami', storageOverride));
  const quality = normalizeQualityMode(safeReadRaw(STORAGE_KEYS.quality, 'auto', storageOverride));
  const stampRaw = safeReadRaw(STORAGE_KEYS.postcardStamp, '1', storageOverride);
  const postcardStamp = stampRaw !== '0';
  return { lang, cursor, quality, postcardStamp };
}

export function savePreference(name, value, storageOverride = null) {
  if (name === 'lang') {
    return safeWriteRaw(STORAGE_KEYS.lang, normalizeLang(value), storageOverride);
  }
  if (name === 'cursor') {
    return safeWriteRaw(STORAGE_KEYS.cursor, normalizeCursorMode(value), storageOverride);
  }
  if (name === 'quality') {
    return safeWriteRaw(STORAGE_KEYS.quality, normalizeQualityMode(value), storageOverride);
  }
  if (name === 'postcardStamp') {
    return safeWriteRaw(STORAGE_KEYS.postcardStamp, value ? '1' : '0', storageOverride);
  }
  return false;
}
