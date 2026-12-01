import { STORAGE_KEYS, safeReadJSON, safeWriteJSON } from './state.js';

export const BIOMES = [
  { id: 'heartland', swatch: '#8ab072', accent: '#c97834', scrap: 'leaf' },
  { id: 'desert', swatch: '#dfbe7f', accent: '#b85b35', scrap: 'shell' },
  { id: 'snow', swatch: '#d6e3ec', accent: '#6992b3', scrap: 'snowflake' },
  { id: 'blossom', swatch: '#ecc0cc', accent: '#c96283', scrap: 'petal' },
  { id: 'pinewood', swatch: '#4f7357', accent: '#a89652', scrap: 'feather' }
];

export const LANDMARKS = [
  { id: 'windmill', biome: 'heartland' },
  { id: 'church', biome: 'heartland' },
  { id: 'manor', biome: 'heartland' },
  { id: 'market_square', biome: 'heartland' },
  { id: 'barn_farm', biome: 'heartland' },
  { id: 'village', biome: 'heartland' },
  { id: 'village_green', biome: 'heartland' },
  { id: 'bridge', biome: 'heartland' },
  { id: 'pond', biome: 'heartland' },
  { id: 'lantern_post', biome: 'heartland' },
  { id: 'desert_ruin', biome: 'desert' },
  { id: 'desert_oasis', biome: 'desert' },
  { id: 'desert_market', biome: 'desert' },
  { id: 'desert_camp', biome: 'desert' },
  { id: 'snow_cabin', biome: 'snow' },
  { id: 'snow_hamlet', biome: 'snow' },
  { id: 'frozen_pond', biome: 'snow' },
  { id: 'blossom_gazebo', biome: 'blossom' },
  { id: 'blossom_orchard', biome: 'blossom' },
  { id: 'watchtower', biome: 'pinewood' },
  { id: 'mushroom_glade', biome: 'pinewood' },
  { id: 'fallen_log', biome: 'pinewood' }
];

export const MILESTONES = [
  { id: 'first_step' },
  { id: 'nightfall' },
  { id: 'daybreak' },
  { id: 'all_biomes' },
  { id: 'first_scrap' },
  { id: 'first_lantern' },
  { id: 'landmark_spotter' },
  { id: 'cartographer_25' },
  { id: 'postcard_maker' }
];

const VALID_BIOMES = new Set(BIOMES.map(b => b.id));
const VALID_LANDMARKS = new Set(LANDMARKS.map(l => l.id));
const VALID_MILESTONES = new Set(MILESTONES.map(m => m.id));

export function createInitialJournalState() {
  return {
    version: 2,
    biomes: {},
    landmarks: {},
    milestones: {},
    maxCells: 0,
    maxScraps: 0,
    maxLanterns: 0,
    postcardsExported: 0
  };
}

function sanitizeMap(obj, validSet) {
  const out = {};
  if (!obj || typeof obj !== 'object') return out;
  for (const key of Object.keys(obj)) {
    if (!validSet.has(key)) continue;
    const ts = Number(obj[key]);
    out[key] = Number.isFinite(ts) && ts > 0 ? Math.floor(ts) : 1;
  }
  return out;
}

export function sanitizeJournalState(raw) {
  const base = createInitialJournalState();
  if (!raw || typeof raw !== 'object') return base;
  base.biomes = sanitizeMap(raw.biomes, VALID_BIOMES);
  base.landmarks = sanitizeMap(raw.landmarks, VALID_LANDMARKS);
  base.milestones = sanitizeMap(raw.milestones, VALID_MILESTONES);
  base.maxCells = Number.isFinite(raw.maxCells) && raw.maxCells >= 0 ? Math.floor(raw.maxCells) : 0;
  base.maxScraps = Number.isFinite(raw.maxScraps) && raw.maxScraps >= 0 ? Math.floor(raw.maxScraps) : 0;
  base.maxLanterns = Number.isFinite(raw.maxLanterns) && raw.maxLanterns >= 0 ? Math.floor(raw.maxLanterns) : 0;
  base.postcardsExported = Number.isFinite(raw.postcardsExported) && raw.postcardsExported >= 0
    ? Math.floor(raw.postcardsExported)
    : 0;
  return base;
}

export function loadJournalState(storageOverride = null) {
  const raw = safeReadJSON(STORAGE_KEYS.journal, null, storageOverride);
  return sanitizeJournalState(raw);
}

export function saveJournalState(state, storageOverride = null) {
  return safeWriteJSON(STORAGE_KEYS.journal, sanitizeJournalState(state), storageOverride);
}

/**
 * Pure reducer updating discovery records from a world observation.
 * Returns { state, changed, newlyUnlocked: Array<{ type: 'biome'|'landmark'|'milestone', id: string }> }.
 */
export function recordWorldObservation(prevState, obs = {}, nowMs = Date.now()) {
  const state = sanitizeJournalState(prevState);
  const ts = Number.isFinite(nowMs) && nowMs > 0 ? Math.floor(nowMs) : Date.now();
  const newlyUnlocked = [];
  let changed = false;

  const unlockMilestone = id => {
    if (VALID_MILESTONES.has(id) && !state.milestones[id]) {
      state.milestones[id] = ts;
      newlyUnlocked.push({ type: 'milestone', id });
      changed = true;
    }
  };

  if (obs.biome && VALID_BIOMES.has(obs.biome) && !state.biomes[obs.biome]) {
    state.biomes[obs.biome] = ts;
    newlyUnlocked.push({ type: 'biome', id: obs.biome });
    changed = true;
  }

  // Handle village_b alias cleanly as village
  const rawTile = obs.tileModel === 'village_b' ? 'village' : obs.tileModel;
  if (rawTile && VALID_LANDMARKS.has(rawTile) && !state.landmarks[rawTile]) {
    state.landmarks[rawTile] = ts;
    newlyUnlocked.push({ type: 'landmark', id: rawTile });
    changed = true;
  }

  const cells = Number.isFinite(obs.cells) ? Math.max(0, Math.floor(obs.cells)) : 0;
  const lanterns = Number.isFinite(obs.lanterns) ? Math.max(0, Math.floor(obs.lanterns)) : 0;
  const scraps = Number.isFinite(obs.scraps) ? Math.max(0, Math.floor(obs.scraps)) : 0;

  if (cells > state.maxCells) {
    state.maxCells = cells;
    changed = true;
  }
  if (lanterns > state.maxLanterns) {
    state.maxLanterns = lanterns;
    changed = true;
  }
  if (scraps > state.maxScraps) {
    state.maxScraps = scraps;
    changed = true;
  }

  if (obs.moved || cells >= 1) {
    unlockMilestone('first_step');
  }
  if (obs.night === true) {
    unlockMilestone('nightfall');
  }
  if (obs.night === false && (cells >= 1 || Object.keys(state.biomes).length >= 1)) {
    unlockMilestone('daybreak');
  }
  if (Object.keys(state.biomes).length >= BIOMES.length) {
    unlockMilestone('all_biomes');
  }
  if (state.maxScraps >= 1) {
    unlockMilestone('first_scrap');
  }
  if (state.maxLanterns >= 1) {
    unlockMilestone('first_lantern');
  }
  if (Object.keys(state.landmarks).length >= 5) {
    unlockMilestone('landmark_spotter');
  }
  if (state.maxCells >= 25) {
    unlockMilestone('cartographer_25');
  }
  if (obs.postcardExported) {
    state.postcardsExported += 1;
    changed = true;
    unlockMilestone('postcard_maker');
  }

  return { state, changed, newlyUnlocked };
}

export function computeJournalProgress(state) {
  const safe = sanitizeJournalState(state);
  const biomesCount = Object.keys(safe.biomes).length;
  const landmarksCount = Object.keys(safe.landmarks).length;
  const milestonesCount = Object.keys(safe.milestones).length;
  const total = BIOMES.length + LANDMARKS.length + MILESTONES.length;
  const done = biomesCount + landmarksCount + milestonesCount;
  return {
    biomesCount,
    biomesTotal: BIOMES.length,
    landmarksCount,
    landmarksTotal: LANDMARKS.length,
    milestonesCount,
    milestonesTotal: MILESTONES.length,
    percent: total > 0 ? Math.round((done / total) * 100) : 0
  };
}
