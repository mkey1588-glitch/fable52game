import { format2 } from './i18n.js';
import { safeIconName } from './icons.js';

export const DAY = 140;
export const CAPACITY = 10;
export const SAVE_KEY = 'burrow.sunflower.v2';
export const MAX_PENDING_SECONDS = 600;
export const MAX_LINEAGE_RECORDS = 240;
export const TAU = Math.PI * 2;

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = (list) => list[Math.floor(Math.random() * list.length)];

export const NAMES = [
  'Pip', 'Clover', 'Mochi', 'Biscuit', 'Pebble', 'Maple', 'Fig',
  'Juniper', 'Nori', 'Poppy', 'Acorn', 'Hazel', 'Bean', 'Miso',
  'Olive', 'Sesame', 'Waffle', 'Cedar', 'Nutmeg', 'Coco', 'Honey',
  'Sage', 'Fern', 'Chai', 'Taro', 'Almond', 'Peach', 'Moss'
];

export const COATS = [
  { fur: '#c38a4d', head: '#e0a75e', cream: '#ffddaa', patch: '#9b6238', bg: '#4c3c2d', key: 'golden', rare: false },
  { fur: '#8c8985', head: '#a09e96', cream: '#e3dac9', patch: '#62666b', bg: '#344744', key: 'silver', rare: false },
  { fur: '#ebd5b9', head: '#f5e3c9', cream: '#fff3df', patch: '#c3a88b', bg: '#52473a', key: 'cream', rare: false },
  { fur: '#ae6d40', head: '#d08d54', cream: '#efcfa0', patch: '#874e34', bg: '#463a2f', key: 'cinnamon', rare: false },
  { fur: '#64534d', head: '#857068', cream: '#e4d6bf', patch: '#4d4546', bg: '#47404d', key: 'sable', rare: false },
  { fur: '#cb794a', head: '#e79866', cream: '#f8d8ae', patch: '#a55c38', bg: '#4c3830', key: 'copper', rare: false },
  { fur: '#b5aea4', head: '#cac0b4', cream: '#f7ead5', patch: '#8b837c', bg: '#41413c', key: 'dove', rare: false },
  { fur: '#bdab80', head: '#d6c094', cream: '#f9e5c2', patch: '#988761', bg: '#44412e', key: 'sandy', rare: false },
  { fur: '#df8b4a', head: '#f5efe4', cream: '#fff7ea', patch: '#523c34', bg: '#4b3b42', key: 'calico', rare: true },
  { fur: '#f3cf72', head: '#fae29c', cream: '#fff8db', patch: '#d7a144', bg: '#4e4229', key: 'goldvelvet', rare: true }
];

export const TRAITS = ['Curious', 'Sociable', 'Athletic', 'Easygoing', 'Sleepy', 'Playful'];

export const WHEEL_THEMES = {
  sage: {
    id: 'sage',
    swatch: '#458d80',
    rim: '#458d80',
    rimInner: '#81c7ae',
    rimAccent: '#aedabe',
    spoke: '#5a998a',
    hub: '#417968',
    hubRing: '#d8ae68',
    hubCap: '#f1ca80',
    standBase: '#546f68',
    standTop: '#91b7a2',
    standPost: '#548d83',
    standSpine: '#3b746e',
    slats: ['#d3a264', '#e8be7e', '#d9ad70', '#e2b578'],
    slatRib: '#c1925f'
  },
  coral: {
    id: 'coral',
    swatch: '#d67871',
    rim: '#c46862',
    rimInner: '#e79e95',
    rimAccent: '#f5cdc4',
    spoke: '#d27e76',
    hub: '#9e534e',
    hubRing: '#f0c693',
    hubCap: '#fae0b6',
    standBase: '#6f5355',
    standTop: '#c49691',
    standPost: '#b06b67',
    standSpine: '#874c4a',
    slats: ['#e7bc87', '#f3ce9d', '#dfb078', '#ecc28b'],
    slatRib: '#c8925d'
  },
  amber: {
    id: 'amber',
    swatch: '#d99b43',
    rim: '#c58736',
    rimInner: '#eab76a',
    rimAccent: '#f9d79b',
    spoke: '#d49d4f',
    hub: '#9c6827',
    hubRing: '#e4cf98',
    hubCap: '#f9ecc3',
    standBase: '#695b45',
    standTop: '#cbb381',
    standPost: '#b88b4b',
    standSpine: '#8d6631',
    slats: ['#dfb474', '#ecc88d', '#d5a764', '#e4bc7d'],
    slatRib: '#b98849'
  },
  sky: {
    id: 'sky',
    swatch: '#64a1c7',
    rim: '#528db3',
    rimInner: '#8dc2df',
    rimAccent: '#bde0f2',
    spoke: '#69a2c4',
    hub: '#40718f',
    hubRing: '#d7ca96',
    hubCap: '#f4e8ba',
    standBase: '#4b5f6c',
    standTop: '#91b5c7',
    standPost: '#5e8fab',
    standSpine: '#426d85',
    slats: ['#d8b279', '#ebd09a', '#cfa56d', '#e2c187'],
    slatRib: '#b88e58'
  }
};

export const WHEEL_THEME_ORDER = ['sage', 'coral', 'amber', 'sky'];

export const HABITAT_THEMES = {
  sunflower: {
    id: 'sunflower',
    swatch: '#e3b650',
    shavings: ['#f0c996', '#e6bd88', '#d9ae7c', '#e4c193', '#c99e70', '#f4d6a4', '#ceaa7c', '#dab080'],
    tufts: ['#6c8558', '#91a26f', '#a9b77d', '#8b9d5f', '#768f67'],
    pebbles: ['#b3a487', '#b8ad93', '#c1af93'],
    stem: '#81915a',
    petalA: '#e3b650',
    petalB: '#f4ce65',
    center: '#926b42',
    groundTint: [0.0, 0.0, 0.0],
    moteColorA: [0.81, 0.8, 0.29],
    moteColorB: [1.0, 0.98, 0.68],
    sunTint: '#ffebca',
    rimTint: '#ccece1',
    nestMult: 2.3
  },
  sakura: {
    id: 'sakura',
    swatch: '#ec9ab7',
    shavings: ['#d9c7ab', '#c9d1b5', '#e4cfb6', '#c1caa8', '#edd4c9', '#d2c3a4', '#e5c6cb', '#c8bfa6'],
    tufts: ['#698a63', '#84a678', '#9dbb88', '#75966a', '#5f7e58'],
    pebbles: ['#b8b3ad', '#cac0bb', '#a9a29d'],
    stem: '#766155',
    petalA: '#f2a9c4',
    petalB: '#fbd2e2',
    center: '#e6789f',
    groundTint: [0.06, -0.01, 0.05],
    moteColorA: [0.95, 0.64, 0.78],
    moteColorB: [1.0, 0.89, 0.94],
    sunTint: '#ffe3e6',
    rimTint: '#f4d9e8',
    nestMult: 2.4
  },
  winter: {
    id: 'winter',
    swatch: '#9fd0ee',
    shavings: ['#e8eef2', '#dce5ec', '#f3f6f8', '#cfdce6', '#e2eaef', '#d6e0e7', '#eef3f7', '#c8d6e2'],
    tufts: ['#52756a', '#63897c', '#74988c', '#88a89d', '#496b60'],
    pebbles: ['#9aa8b4', '#b4c1cc', '#8b9aa6'],
    stem: '#5f7268',
    petalA: '#d95c61',
    petalB: '#f2f7fa',
    center: '#b5454b',
    groundTint: [-0.02, 0.04, 0.11],
    moteColorA: [0.76, 0.9, 1.0],
    moteColorB: [0.98, 0.99, 1.0],
    sunTint: '#e2efff',
    rimTint: '#b8dcf2',
    nestMult: 3.1
  }
};

export const HABITAT_THEME_ORDER = ['sunflower', 'sakura', 'winter'];

export const ACTION_COLORS = {
  wait: '#83c6d5',
  wander: '#b8d09b',
  eat: '#e4bf73',
  drink: '#83c6d5',
  wheel: '#8fd3bb',
  sleep: '#beabdb',
  social: '#e0a2a7',
  slide: '#e5b58a',
  groom: '#cbbba1',
  treat: '#f0a8ba',
  tunnel: '#89dfc4'
};

export const ageOf = (state, h) => (state.t - h.born) / DAY;

export const stageKeyOf = (state, h) => {
  const a = ageOf(state, h);
  return a < 2 ? 'pup' : a < 4 ? 'juvenile' : a > h.life * 0.8 ? 'elder' : 'adult';
};

export function newResident(id, name, coat, gen, age, x, z, now, options = {}) {
  const trait = options.trait && TRAITS.includes(options.trait) ? options.trait : pick(TRAITS);
  const altCoat = Number.isInteger(options.altCoat) ? options.altCoat : (coat + 2) % 8;
  return {
    id,
    name,
    coat,
    gen,
    born: now - age * DAY,
    life: options.life ?? rand(22, 31),
    x,
    z,
    ang: options.ang ?? rand(-0.6, 0.6),
    trait,
    parentIds: options.parentIds || [],
    parent: options.parent || null,
    otherParent: options.otherParent || null,
    genes: {
      coatAlleles: options.coatAlleles || [coat, altCoat],
      coatSource: options.coatSource || 'founder',
      traitSource: options.traitSource || 'founder'
    },
    needs: {
      food: rand(52, 84),
      water: rand(52, 88),
      energy: rand(54, 93),
      social: rand(46, 86),
      joy: rand(64, 88)
    },
    action: 'wander',
    phase: 'idle',
    timer: rand(1, 4),
    route: [],
    dest: null,
    partner: null,
    targetTreatId: null,
    tunnelDir: 1,
    anim: 0,
    wheelRunSeconds: 0,
    logAt: now
  };
}

export function createLineageEntry(h, alive = true, diedAt = null) {
  return {
    id: h.id,
    name: h.name,
    coat: h.coat,
    gen: h.gen,
    trait: h.trait,
    parentIds: Array.isArray(h.parentIds) ? [...h.parentIds] : [],
    parent: h.parent || null,
    otherParent: h.otherParent || null,
    genes: {
      coatAlleles: Array.isArray(h.genes?.coatAlleles) ? [...h.genes.coatAlleles] : [h.coat, h.coat],
      coatSource: h.genes?.coatSource || 'founder',
      traitSource: h.genes?.traitSource || 'founder'
    },
    born: h.born,
    life: h.life,
    diedAt,
    alive
  };
}

export function buildCoatAlmanac(rawAlmanac, residents, lineage, simT = 0) {
  const almanac = {};
  for (let i = 0; i < COATS.length; i++) {
    const src = rawAlmanac && typeof rawAlmanac === 'object' ? rawAlmanac[i] || rawAlmanac[String(i)] : null;
    almanac[i] = {
      unlocked: Boolean(src?.unlocked),
      firstDay: Number.isFinite(src?.firstDay) ? Math.max(1, Math.round(src.firstDay)) : null,
      firstName: typeof src?.firstName === 'string' && src.firstName.trim() ? src.firstName.trim().slice(0, 24) : null,
      count: Number.isFinite(src?.count) ? Math.max(0, Math.round(src.count)) : 0
    };
  }
  const allKnown = [...(lineage || []), ...(residents || [])];
  const seenIds = new Set();
  for (const h of allKnown) {
    if (!h || !COATS[h.coat] || seenIds.has(h.id)) continue;
    seenIds.add(h.id);
    const slot = almanac[h.coat];
    if (!slot.unlocked) {
      slot.unlocked = true;
      slot.firstDay = Math.max(1, Math.floor(Math.max(0, h.born ?? simT) / DAY) + 1);
      slot.firstName = h.name;
    }
    if (slot.count < 1) slot.count = 1;
  }
  return almanac;
}

export function initialState() {
  const founders = [
    newResident(1, 'Pebble', 4, 1, 20.5, 0.32, 1.35, 0, {
      trait: 'Easygoing',
      life: 24.8,
      coatAlleles: [4, 0],
      coatSource: 'founder',
      traitSource: 'founder'
    }),
    newResident(2, 'Biscuit', 3, 1, 15.0, -1.61, 1.05, 0, {
      trait: 'Athletic',
      life: 26.2,
      coatAlleles: [3, 5],
      coatSource: 'founder',
      traitSource: 'founder'
    }),
    newResident(3, 'Clover', 1, 1, 13.5, -4.35, -0.87, 0, {
      trait: 'Curious',
      life: 25.5,
      coatAlleles: [1, 2],
      coatSource: 'founder',
      traitSource: 'founder'
    }),
    newResident(4, 'Maple', 5, 1, 12.5, -0.42, -2.13, 0, {
      trait: 'Sociable',
      life: 26.8,
      coatAlleles: [5, 7],
      coatSource: 'founder',
      traitSource: 'founder'
    })
  ];

  const gen2 = [
    newResident(5, 'Pip', 0, 2, 5.2, -4.54, 0.96, 0, {
      trait: 'Athletic',
      life: 27.4,
      parentIds: [1, 2],
      parent: 'Pebble',
      otherParent: 'Biscuit',
      coatAlleles: [0, 3],
      coatSource: 'recessive',
      traitSource: 'parentB'
    }),
    newResident(6, 'Mochi', 2, 2, 4.0, 3.73, 2.53, 0, {
      trait: 'Curious',
      life: 28.0,
      parentIds: [3, 4],
      parent: 'Clover',
      otherParent: 'Maple',
      coatAlleles: [2, 5],
      coatSource: 'recessive',
      traitSource: 'parentA'
    })
  ];

  const residents = [...founders, ...gen2];
  const lineage = residents.map((h) => createLineageEntry(h, true, null));
  const coatAlmanac = buildCoatAlmanac(null, residents, lineage, 0);

  const initEvent = { t: 0, kind: 'life', icon: 'paw', key: 'event.founders', params: {} };

  return {
    version: 3,
    t: 0,
    speed: 1,
    paused: false,
    residents,
    lineage,
    coatAlmanac,
    pairBoost: null,
    nextId: 7,
    nextTreatId: 1,
    nextSpotId: 4,
    births: 0,
    deaths: 0,
    generation: 2,
    food: 84,
    water: 92,
    cleanliness: 82,
    wheelTheme: 'sage',
    habitatTheme: 'sunflower',
    tunnelInstalled: true,
    treats: [],
    soiledSpots: [
      { id: 1, x: -2.4, z: 2.35, r: 0.36 },
      { id: 2, x: 1.85, z: -1.65, r: 0.32 },
      { id: 3, x: 4.55, z: 1.95, r: 0.35 }
    ],
    foodDue: 0,
    waterDue: 0,
    nextBirth: DAY * 1.12,
    events: [initEvent],
    milestones: [initEvent],
    hist: [],
    sample: 0,
    pending: 0,
    stats: {
      totalTreatsGiven: 0,
      totalWheelSeconds: 0
    }
  };
}

const VALID_EVENT_KINDS = new Set(['activity', 'life', 'supplies', 'care']);

export function sanitizeEvent(raw, fallbackT = 0) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const tVal = Number.isFinite(raw.t) && raw.t >= 0 ? raw.t : fallbackT;
  const kind = VALID_EVENT_KINDS.has(raw.kind) ? raw.kind : 'activity';
  const icon = safeIconName(raw.icon, 'paw');
  const key = typeof raw.key === 'string' && /^[a-z0-9.]{1,64}$/i.test(raw.key) ? raw.key : null;

  if (key) {
    const params = {};
    if (raw.params && typeof raw.params === 'object' && !Array.isArray(raw.params)) {
      for (const [pk, pv] of Object.entries(raw.params)) {
        if (!/^[a-z0-9_]{1,24}$/i.test(pk)) continue;
        if (typeof pv === 'string') params[pk] = pv.slice(0, 64);
        else if (typeof pv === 'number' && Number.isFinite(pv)) params[pk] = pv;
        else if (typeof pv === 'boolean') params[pk] = pv;
      }
    }
    return { t: tVal, kind, icon, key, params };
  }

  const text = typeof raw.text === 'string' ? raw.text.slice(0, 240) : '';
  if (!text) return null;
  return { t: tVal, kind, icon, text };
}

export function sanitizeHist(rawHist) {
  if (!Array.isArray(rawHist)) return [];
  const out = [];
  for (const row of rawHist) {
    if (!Array.isArray(row) || row.length !== 3) continue;
    if (!row.every((n) => typeof n === 'number' && Number.isFinite(n))) continue;
    out.push([
      Math.max(0, Math.round(row[0])),
      Math.max(0, Math.round(row[1])),
      Math.max(0, Math.round(row[2]))
    ]);
  }
  return out.slice(-18);
}

function normalizeResident(raw, fallbackId, simT) {
  const coat = Number.isInteger(raw.coat) && COATS[raw.coat] ? raw.coat : 0;
  const trait = TRAITS.includes(raw.trait) ? raw.trait : 'Curious';
  const needs = raw.needs || {};
  const validActions = new Set([
    'wait', 'wander', 'eat', 'drink', 'wheel', 'sleep', 'social', 'slide', 'groom', 'treat', 'tunnel'
  ]);
  const action = validActions.has(raw.action) ? raw.action : 'wander';
  return {
    id: Number.isFinite(raw.id) ? raw.id : fallbackId,
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim().slice(0, 24) : 'Hamster ' + fallbackId,
    coat,
    gen: Number.isFinite(raw.gen) ? clamp(Math.round(raw.gen), 1, 999) : 1,
    born: Number.isFinite(raw.born) ? raw.born : simT - 5 * DAY,
    life: Number.isFinite(raw.life) ? clamp(raw.life, 8, 60) : 25,
    x: Number.isFinite(raw.x) ? clamp(raw.x, -6.5, 6.5) : 0,
    z: Number.isFinite(raw.z) ? clamp(raw.z, -3.5, 3.5) : 0,
    ang: Number.isFinite(raw.ang) ? raw.ang : 0,
    trait,
    parentIds: Array.isArray(raw.parentIds) ? raw.parentIds.filter(Number.isFinite) : [],
    parent: typeof raw.parent === 'string' ? raw.parent.slice(0, 24) : null,
    otherParent: typeof raw.otherParent === 'string' ? raw.otherParent.slice(0, 24) : null,
    genes: {
      coatAlleles:
        Array.isArray(raw.genes?.coatAlleles) && raw.genes.coatAlleles.length === 2
          ? raw.genes.coatAlleles.map((c) => (COATS[c] ? c : coat))
          : [coat, (coat + 2) % 8],
      coatSource: typeof raw.genes?.coatSource === 'string' ? raw.genes.coatSource.slice(0, 24) : raw.parent ? 'parentA' : 'founder',
      traitSource: typeof raw.genes?.traitSource === 'string' ? raw.genes.traitSource.slice(0, 24) : raw.parent ? 'parentA' : 'founder'
    },
    needs: {
      food: clamp(Number(needs.food ?? 70) || 0, 0, 100),
      water: clamp(Number(needs.water ?? 70) || 0, 0, 100),
      energy: clamp(Number(needs.energy ?? 75) || 0, 0, 100),
      social: clamp(Number(needs.social ?? 70) || 0, 0, 100),
      joy: clamp(Number(needs.joy ?? 78) || 0, 0, 100)
    },
    action,
    phase: ['idle', 'travel', 'active', 'waiting'].includes(raw.phase) ? raw.phase : 'idle',
    timer: Number.isFinite(raw.timer) ? raw.timer : 2,
    route: Array.isArray(raw.route)
      ? raw.route.filter((pt) => pt && Number.isFinite(pt.x) && Number.isFinite(pt.z))
      : [],
    dest:
      raw.dest && Number.isFinite(raw.dest.x) && Number.isFinite(raw.dest.z)
        ? { x: raw.dest.x, z: raw.dest.z }
        : null,
    partner: Number.isFinite(raw.partner) ? raw.partner : null,
    targetTreatId: Number.isFinite(raw.targetTreatId) ? raw.targetTreatId : null,
    tunnelDir: raw.tunnelDir === -1 ? -1 : 1,
    anim: Number.isFinite(raw.anim) ? raw.anim : 0,
    progress: Number.isFinite(raw.progress) ? raw.progress : 0,
    travelTime: Number.isFinite(raw.travelTime) ? raw.travelTime : 0,
    requestAt: Number.isFinite(raw.requestAt) ? raw.requestAt : null,
    lastRun: Number.isFinite(raw.lastRun) ? raw.lastRun : -100,
    wheelRunSeconds: Number.isFinite(raw.wheelRunSeconds) ? Math.max(0, raw.wheelRunSeconds) : 0,
    logAt: Number.isFinite(raw.logAt) ? raw.logAt : simT
  };
}

function reconstructLineageFromResidents(residents) {
  const byName = new Map(residents.map((r) => [r.name, r.id]));
  return residents.map((r) => {
    if (!r.parentIds.length && r.parent) {
      const p1 = byName.get(r.parent);
      const p2 = r.otherParent ? byName.get(r.otherParent) : null;
      if (p1) r.parentIds.push(p1);
      if (p2) r.parentIds.push(p2);
    }
    return createLineageEntry(r, true, null);
  });
}

export function normalizeAndValidateState(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  if (!Array.isArray(raw.residents) || raw.residents.length < 1 || raw.residents.length > CAPACITY) return null;
  if (!Number.isFinite(raw.t) || raw.t < 0) return null;
  const allValidShape = raw.residents.every(
    (h) =>
      h &&
      typeof h === 'object' &&
      !Array.isArray(h) &&
      h.needs &&
      typeof h.needs === 'object' &&
      COATS[h.coat] &&
      Number.isFinite(h.x) &&
      Number.isFinite(h.z)
  );
  if (!allValidShape) return null;

  const simT = raw.t;
  const residents = raw.residents.map((h, i) => normalizeResident(h, i + 1, simT));
  const maxResId = residents.reduce((m, h) => Math.max(m, h.id), 0);

  let lineage =
    Array.isArray(raw.lineage) && raw.lineage.length
      ? raw.lineage
          .filter((e) => e && typeof e === 'object' && !Array.isArray(e) && Number.isFinite(e.id) && typeof e.name === 'string' && COATS[e.coat])
          .map((e) => ({
            id: e.id,
            name: e.name.trim().slice(0, 24) || 'Hamster ' + e.id,
            coat: e.coat,
            gen: Number.isFinite(e.gen) ? clamp(Math.round(e.gen), 1, 999) : 1,
            trait: TRAITS.includes(e.trait) ? e.trait : 'Curious',
            parentIds: Array.isArray(e.parentIds) ? e.parentIds.filter(Number.isFinite) : [],
            parent: typeof e.parent === 'string' ? e.parent.slice(0, 24) : null,
            otherParent: typeof e.otherParent === 'string' ? e.otherParent.slice(0, 24) : null,
            genes: {
              coatAlleles:
                Array.isArray(e.genes?.coatAlleles) && e.genes.coatAlleles.length === 2
                  ? e.genes.coatAlleles.map((c) => (COATS[c] ? c : e.coat))
                  : [e.coat, (e.coat + 2) % 8],
              coatSource: typeof e.genes?.coatSource === 'string' ? e.genes.coatSource.slice(0, 24) : e.parent ? 'parentA' : 'founder',
              traitSource: typeof e.genes?.traitSource === 'string' ? e.genes.traitSource.slice(0, 24) : e.parent ? 'parentA' : 'founder'
            },
            born: Number.isFinite(e.born) ? e.born : 0,
            life: Number.isFinite(e.life) ? clamp(e.life, 8, 60) : 25,
            diedAt: Number.isFinite(e.diedAt) ? e.diedAt : null,
            alive: Boolean(e.alive)
          }))
      : reconstructLineageFromResidents(residents);

  const livingIds = new Set(residents.map((r) => r.id));
  const lineageIds = new Set(lineage.map((e) => e.id));
  for (const r of residents) {
    if (!lineageIds.has(r.id)) lineage.push(createLineageEntry(r, true, null));
  }
  for (const e of lineage) {
    e.alive = livingIds.has(e.id);
  }

  const maxLineageId = lineage.reduce((m, e) => Math.max(m, e.id), 0);

  const events = Array.isArray(raw.events)
    ? raw.events.map((e) => sanitizeEvent(e, simT)).filter(Boolean).slice(0, 160)
    : [];
  const milestones = Array.isArray(raw.milestones)
    ? raw.milestones.map((e) => sanitizeEvent(e, simT)).filter(Boolean).slice(0, 160)
    : events.filter((e) => e.kind === 'life');

  const treats = Array.isArray(raw.treats)
    ? raw.treats
        .filter(
          (tr) =>
            tr &&
            typeof tr === 'object' &&
            Number.isFinite(tr.id) &&
            (tr.kind === 'seed' || tr.kind === 'berry') &&
            Number.isFinite(tr.x) &&
            Number.isFinite(tr.z)
        )
        .map((tr) => ({
          id: tr.id,
          kind: tr.kind,
          x: clamp(tr.x, -6.5, 6.5),
          z: clamp(tr.z, -3.5, 3.5),
          createdAt: Number.isFinite(tr.createdAt) ? tr.createdAt : simT,
          claimedBy: Number.isFinite(tr.claimedBy) ? tr.claimedBy : null
        }))
        .slice(0, 8)
    : [];

  const soiledSpots = Array.isArray(raw.soiledSpots)
    ? raw.soiledSpots
        .filter(
          (sp) =>
            sp &&
            typeof sp === 'object' &&
            Number.isFinite(sp.id) &&
            Number.isFinite(sp.x) &&
            Number.isFinite(sp.z)
        )
        .map((sp) => ({
          id: sp.id,
          x: clamp(sp.x, -6.5, 6.5),
          z: clamp(sp.z, -3.5, 3.5),
          r: Number.isFinite(sp.r) ? clamp(sp.r, 0.2, 0.5) : 0.34
        }))
        .slice(0, 12)
    : [];

  const maxTreatId = treats.reduce((m, tr) => Math.max(m, tr.id), 0);
  const maxSpotId = soiledSpots.reduce((m, sp) => Math.max(m, sp.id), 0);

  let pairBoost = null;
  if (
    raw.pairBoost &&
    typeof raw.pairBoost === 'object' &&
    Number.isFinite(raw.pairBoost.idA) &&
    Number.isFinite(raw.pairBoost.idB) &&
    raw.pairBoost.idA !== raw.pairBoost.idB &&
    livingIds.has(raw.pairBoost.idA) &&
    livingIds.has(raw.pairBoost.idB) &&
    Number.isFinite(raw.pairBoost.expiresAt) &&
    raw.pairBoost.expiresAt > simT
  ) {
    pairBoost = {
      idA: raw.pairBoost.idA,
      idB: raw.pairBoost.idB,
      expiresAt: raw.pairBoost.expiresAt
    };
  }

  return {
    version: 3,
    t: simT,
    speed: [0.5, 1, 2, 4].includes(Number(raw.speed)) ? Number(raw.speed) : 1,
    paused: Boolean(raw.paused),
    residents,
    lineage,
    coatAlmanac: buildCoatAlmanac(raw.coatAlmanac, residents, lineage, simT),
    pairBoost,
    nextId: Math.max(Number(raw.nextId) || 1, maxResId + 1, maxLineageId + 1),
    nextTreatId: Math.max(Number(raw.nextTreatId) || 1, maxTreatId + 1),
    nextSpotId: Math.max(Number(raw.nextSpotId) || 1, maxSpotId + 1),
    births: Math.max(0, Math.round(Number(raw.births) || 0)),
    deaths: Math.max(0, Math.round(Number(raw.deaths) || 0)),
    generation: Math.max(
      1,
      Math.round(Number(raw.generation) || residents.reduce((m, h) => Math.max(m, h.gen), 1))
    ),
    food: clamp(Number(raw.food ?? 84) || 0, 0, 100),
    water: clamp(Number(raw.water ?? 92) || 0, 0, 100),
    cleanliness: clamp(Number(raw.cleanliness ?? 85) || 0, 0, 100),
    wheelTheme: WHEEL_THEMES[raw.wheelTheme] ? raw.wheelTheme : 'sage',
    habitatTheme: HABITAT_THEMES[raw.habitatTheme] ? raw.habitatTheme : 'sunflower',
    tunnelInstalled: raw.tunnelInstalled === undefined ? true : Boolean(raw.tunnelInstalled),
    treats,
    soiledSpots,
    foodDue: Number.isFinite(raw.foodDue) ? raw.foodDue : 0,
    waterDue: Number.isFinite(raw.waterDue) ? raw.waterDue : 0,
    nextBirth: Number.isFinite(raw.nextBirth) ? raw.nextBirth : simT + DAY * 1.1,
    events,
    milestones,
    hist: sanitizeHist(raw.hist),
    sample: Number.isFinite(raw.sample) ? raw.sample : simT + DAY * 0.2,
    pending: clamp(Number(raw.pending) || 0, 0, MAX_PENDING_SECONDS),
    stats: {
      totalTreatsGiven: Number.isFinite(raw.stats?.totalTreatsGiven)
        ? Math.max(0, Math.round(raw.stats.totalTreatsGiven))
        : 0,
      totalWheelSeconds: Number.isFinite(raw.stats?.totalWheelSeconds)
        ? Math.max(0, raw.stats.totalWheelSeconds)
        : 0
    }
  };
}

export function loadColony() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return normalizeAndValidateState(parsed);
  } catch {
    return null;
  }
}

export function saveColony(state, pendingSeconds = 0) {
  try {
    state.pending = clamp(
      typeof pendingSeconds === 'number' && Number.isFinite(pendingSeconds) ? pendingSeconds : 0,
      0,
      MAX_PENDING_SECONDS
    );
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function exportSnapshotJSON(state) {
  const payload = {
    format: 'burrow-hamster-colony-snapshot',
    version: 3,
    exportedAt: new Date().toISOString(),
    state
  };
  return JSON.stringify(payload, null, 2);
}

export function parseAndMigrateSnapshot(jsonStr) {
  if (typeof jsonStr !== 'string' || !jsonStr.trim()) {
    return { ok: false, errorKey: 'snap.errEmpty' };
  }
  let parsed;
  try {
    parsed = JSON.parse(jsonStr);
  } catch {
    return { ok: false, errorKey: 'snap.errJson' };
  }
  try {
    const candidate =
      parsed &&
      typeof parsed === 'object' &&
      !Array.isArray(parsed) &&
      parsed.format === 'burrow-hamster-colony-snapshot' &&
      parsed.state
        ? parsed.state
        : parsed;

    const migrated = normalizeAndValidateState(candidate);
    if (!migrated) {
      return { ok: false, errorKey: 'snap.errSchema' };
    }
    return { ok: true, state: migrated };
  } catch {
    return { ok: false, errorKey: 'snap.errSchema' };
  }
}

export function snapshotFileName(dayNum) {
  return 'hamster-colony-v3-day' + format2(dayNum) + '.json';
}
