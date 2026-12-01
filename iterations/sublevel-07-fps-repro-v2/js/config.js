/* Pure ES module (zero DOM/WebGL globals at import time) — shared by game runtime & Node test/verify.mjs */

export const PI = Math.PI;
export const TAU = PI * 2;
export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));

export function mulberry(a) {
  return () => {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ───────────────────────── World & Spawn Layout Constants ───────────────────────── */
export const RX = 13;
export const RX2 = 39;
export const RZ = 9;
export const RH = 6;
export const WORLD_W = 52;

// Zone 1 & Zone 2 overhead spawn shafts: [x, z, halfSize]
// HOLES_Z2 placed on clear corridor midline [19.2, 0] & [35.2, 0], >= 2.8m clear of all columns & props
export const HOLES = [[-7.5, 0, 1.2], [7.5, 0, 1.2]];
export const HOLES_Z2 = [[19.2, 0, 1.2], [35.2, 0, 1.2]];
export const ALL_HOLES = [...HOLES, ...HOLES_Z2];

// Ground maintenance hatch spawn points: [x, z]
export const GROUND_SPAWNS = [
  [-RX + 1.15, -0.35],
  [RX2 - 1.15, 5.2],
];

// Structural columns [x, z, label]
export const COLUMNS = [
  [-6, -4.5, 'C1'], [-6, 4.5, 'C2'], [6, -4.5, 'C3'], [6, 4.5, 'C4'],
  [21.5, -4.4, 'P1'], [21.5, 4.4, 'P2'], [32.8, -4.4, 'P3'], [32.8, 4.4, 'P4'],
];

// Explodable Red Cryo-Coolant Pressure Tanks [x, z]
export const PRESS_TANK_SPOTS = [
  [-3.2, -1.8],
  [8.2, 2.8],
  [22.6, 1.8],
  [31.6, -1.8],
];

// Single-source-of-truth static prop layout (shared by world.js & Node test/verify.mjs)
export const CRATE_DEFS = [
  // Zone 1
  [-3.6, 0, -5.3, 1.25, 1.0, 1.25, 'pOlive', 0],
  [-3.55, 1.0, -5.35, 0.85, 0.7, 0.85, 'pOrange', 0],
  [-2.2, 0, -5.75, 1.0, 0.8, 1.0, 'pOlive', 0],
  [4.1, 0, 5.9, 1.5, 1.1, 1.0, 'pOlive', 0],
  [2.75, 0, 6.3, 0.9, 0.75, 0.9, 'pOrange', 0],
  [8.7, 0, -4.3, 1.25, 1.0, 1.25, 'pOrange', 0],
  [8.7, 1.0, -4.3, 1.25, 1.0, 1.25, 'pOlive', 0],
  [-9.6, 0, -2.8, 1.25, 1.0, 1.25, 'pOlive', 0],
  [0.6, 0, -7.6, 1.5, 1.1, 1.0, 'pOrange', 0],
  // Zone 2 (all clear of HOLES_Z2 [19.2, 0] & [35.2, 0])
  [18.8, 0, 5.6, 1.35, 1.05, 1.15, 'pOlive', 0],
  [18.85, 1.05, 5.6, 0.9, 0.75, 0.9, 'pOrange', 0],
  [27.2, 0, -3.1, 1.5, 1.1, 1.1, 'pOrange', 0],
  [28.6, 0, -3.2, 1.0, 0.85, 1.0, 'pOlive', 0],
  [35.2, 0, -5.8, 1.3, 1.0, 1.3, 'pOlive', 0],
  [35.2, 1.0, -5.8, 0.95, 0.8, 0.95, 'pOrange', 0],
];

export const BARRIER_DEFS = [
  [-1.7, 4.3, 2.6, PI / 2],
  [2.8, -3.5, 2.6, PI / 2],
  [-9.8, 2.6, 2.4, 0],
  [9.3, 4.4, 2.4, 0],
  [22.4, -2.1, 2.4, 0.25],
  [25.4, 2.5, 2.6, PI / 2],
  [30.2, -2.1, 2.6, PI / 2],
  [32.0, 2.3, 2.4, -0.2],
];

export const BARREL_DEFS = [
  [5.6, 6.3, 'pBlue'], [6.25, 5.85, 'pBlue'], [5.95, 7.0, 'pYellow'],
  [-10.6, -7.9, 'pPipe'], [-11.3, -7.7, 'pBlue'], [11.6, 7.6, 'pYellow'], [11.9, 6.9, 'pBlue'],
  [17.2, -7.2, 'pBlue'], [17.9, -7.5, 'pYellow'], [26.2, 7.3, 'pPipe'],
  [33.4, -7.4, 'pBlue'], [34.1, -7.1, 'pYellow'],
];

export const PUMP_DEFS = [
  [24.5, -6.4, -1],
  [29.8, 6.4, 1],
];

export function buildStaticInteriorColliders() {
  const cols = [];
  // Wall pilasters
  for (const s of [-1, 1]) {
    for (const x of [-6.5, 0, 6.5, 21.0, 27.2, 33.5]) {
      cols.push([x - 0.35, 0, s > 0 ? RZ - 0.35 : -RZ, x + 0.35, 6, s > 0 ? RZ : -RZ + 0.35]);
    }
  }
  // Columns
  for (const [x, z] of COLUMNS) cols.push([x - 0.48, 0, z - 0.48, x + 0.48, 6, z + 0.48]);
  // Bulkhead side walls
  cols.push([12.65, -1, -11, 15.65, 8, -2.68], [12.65, -1, 2.68, 15.65, 8, 11]);
  // Cabinets & consoles
  cols.push([-RX, 0, -7.06, -RX + 0.76, 2.15, -1.67]);
  cols.push([-RX, 0, 2.95, -RX + 0.98, 1.0, 5.65]);
  cols.push([RX2 - 0.96, 0, -6.28, RX2, 1.0, -4.12]);
  // Pumps
  for (const [px, pz] of PUMP_DEFS) cols.push([px - 1.92, 0, pz - 1.04, px + 1.92, 1.85, pz + 1.04]);
  // Crates
  for (const [x, y, z, w, h, d, , ry] of CRATE_DEFS) {
    const c = Math.abs(Math.cos(ry)), s = Math.abs(Math.sin(ry)), ex = (w * c + d * s) / 2, ez = (w * s + d * c) / 2;
    cols.push([x - ex, y, z - ez, x + ex, y + h, z + ez]);
  }
  // Barriers
  for (const [x, z, len, ry] of BARRIER_DEFS) {
    const c = Math.abs(Math.cos(ry)), sn = Math.abs(Math.sin(ry)), ex = (0.5 * c + len * sn) / 2, ez = (0.5 * sn + len * c) / 2;
    cols.push([x - ex, 0, z - ez, x + ex, 0.86, z + ez]);
  }
  // Barrels
  for (const [x, z] of BARREL_DEFS) cols.push([x - 0.27, 0, z - 0.27, x + 0.27, 0.89, z + 0.27]);
  // Pressure tanks
  for (const [x, z] of PRESS_TANK_SPOTS) cols.push([x - 0.34, 0, z - 0.34, x + 0.34, 1.25, z + 0.34]);
  return cols;
}

// Campaign 5-Wave Definition (Wave 5 deploys Sector 08 Boss AEGIS-09)
export const CAMP_WAVES = [
  { d: 3, b: 2, boss: 0, zone: 1, key: 'w1_sub' },
  { d: 4, b: 3, boss: 0, zone: 1, key: 'w2_sub' },
  { d: 4, b: 4, boss: 0, zone: 2, key: 'w3_sub' },
  { d: 5, b: 5, boss: 0, zone: 2, key: 'w4_sub' },
  { d: 3, b: 3, boss: 1, zone: 2, key: 'w5_sub' },
];

// Endless Mode 3-of-6 Tactical Modulations
export const TACTICAL_MODS = [
  { id: 'empChain', icon: '⚡' },
  { id: 'fastPump', icon: '⏩' },
  { id: 'slideBoost', icon: '💨' },
  { id: 'apCore', icon: '🎯' },
  { id: 'cryoSiphon', icon: '🩸' },
  { id: 'overCap', icon: '🔋' },
];

/* ───────────────────────── Spawn Clearance Validator ───────────────────────── */
export function distPointToRect2D(px, pz, x0, z0, x1, z1) {
  const cx = clamp(px, x0, x1);
  const cz = clamp(pz, z0, z1);
  return Math.hypot(px - cx, pz - cz);
}

/**
 * Validates that every overhead shaft & ground spawn has zero AABB overlap with interior
 * obstacles (columns, crates, barriers, pumps) and maintains >= minClearance center distance.
 */
export function validateSpawnClearance(interiorColliders, minClearance = 1.6) {
  const violations = [];
  for (const [hx, hz, hs] of ALL_HOLES) {
    for (let i = 0; i < interiorColliders.length; i++) {
      const c = interiorColliders[i];
      if (c[4] <= 0.05 || c[1] >= RH - 0.05) continue;
      // Check 2D overlap against shaft opening [hx-hs, hz-hs, hx+hs, hz+hs]
      const overlapX = Math.min(hx + hs, c[3]) - Math.max(hx - hs, c[0]);
      const overlapZ = Math.min(hz + hs, c[5]) - Math.max(hz - hs, c[2]);
      const centerDist = distPointToRect2D(hx, hz, c[0], c[2], c[3], c[5]);
      if ((overlapX > 0 && overlapZ > 0) || centerDist < minClearance) {
        violations.push({ type: 'shaft', spawn: [hx, hz], colliderIndex: i, collider: c, centerDist: +centerDist.toFixed(3) });
      }
    }
  }
  for (const [gx, gz] of GROUND_SPAWNS) {
    for (let i = 0; i < interiorColliders.length; i++) {
      const c = interiorColliders[i];
      if (c[4] <= 0.05 || c[1] >= 1.5) continue;
      const centerDist = distPointToRect2D(gx, gz, c[0], c[2], c[3], c[5]);
      if (centerDist < 0.75) {
        violations.push({ type: 'ground', spawn: [gx, gz], colliderIndex: i, collider: c, centerDist: +centerDist.toFixed(3) });
      }
    }
  }
  return { ok: violations.length === 0, violations };
}

/* ───────────────────────── Save Sanitization & Rank Logic ───────────────────────── */
export const STORE_CFG = 'sublevel07_v2_cfg';
export const STORE_REC = 'sublevel07_v2_rec';
export const RANK_ORDER = { '—': 0, C: 1, B: 2, A: 3, S: 4 };

export function defaultCfg() {
  return { sens: 1.0, vol: 80, gfx: 0, mode: 'campaign', lang: 'en' };
}

export function sanitizeCfg(raw) {
  const def = defaultCfg();
  if (!raw || typeof raw !== 'object') return def;
  const sens = Number(raw.sens);
  const vol = Number(raw.vol);
  const gfx = Number(raw.gfx);
  return {
    sens: Number.isFinite(sens) ? +clamp(sens, 0.3, 2.5).toFixed(2) : def.sens,
    vol: Number.isFinite(vol) ? Math.round(clamp(vol, 0, 100)) : def.vol,
    gfx: Number.isFinite(gfx) ? clamp(Math.round(gfx), 0, 2) : def.gfx,
    mode: raw.mode === 'endless' ? 'endless' : 'campaign',
    lang: raw.lang === 'zh' ? 'zh' : 'en',
  };
}

export function defaultRec() {
  return {
    campaign: { bestScore: 0, bestTime: null, bestAcc: 0, bestCrit: 0, bestRank: '—', clears: 0 },
    endless: { bestScore: 0, bestWave: 0, bestAcc: 0, bestCrit: 0, bestRank: '—' },
    splits: {},
  };
}

const cleanInt = (v, max = 1e9) => (Number.isFinite(Number(v)) ? Math.round(clamp(Number(v), 0, max)) : 0);
const cleanRank = r => (RANK_ORDER[r] ? r : '—');

export function sanitizeRec(raw) {
  const def = defaultRec();
  if (!raw || typeof raw !== 'object') return def;
  if (raw.campaign && typeof raw.campaign === 'object') {
    const c = raw.campaign;
    const bt = Number(c.bestTime);
    def.campaign = {
      bestScore: cleanInt(c.bestScore),
      bestTime: c.bestTime !== null && c.bestTime !== undefined && Number.isFinite(bt) && bt > 0 ? +bt.toFixed(2) : null,
      bestAcc: cleanInt(c.bestAcc, 100),
      bestCrit: cleanInt(c.bestCrit, 100),
      bestRank: cleanRank(c.bestRank),
      clears: cleanInt(c.clears, 1e6),
    };
  }
  if (raw.endless && typeof raw.endless === 'object') {
    const e = raw.endless;
    def.endless = {
      bestScore: cleanInt(e.bestScore),
      bestWave: cleanInt(e.bestWave, 1e5),
      bestAcc: cleanInt(e.bestAcc, 100),
      bestCrit: cleanInt(e.bestCrit, 100),
      bestRank: cleanRank(e.bestRank),
    };
  }
  if (raw.splits && typeof raw.splits === 'object') {
    for (const [k, v] of Object.entries(raw.splits)) {
      const nv = Number(v);
      if (typeof k === 'string' && k.length < 32 && Number.isFinite(nv) && nv > 0) {
        def.splits[k] = +nv.toFixed(2);
      }
    }
  }
  return def;
}

export function rankFor(acc, crit, timeSec, par, dmg) {
  let s = 0;
  if (par > 0) {
    if (timeSec <= par) s += 2;
    else if (timeSec <= par * 1.35) s += 1;
  } else {
    s += 1;
  }
  if (acc >= 55) s += 2;
  else if (acc >= 35) s += 1;
  if (crit >= 35) s += 2;
  else if (crit >= 18) s += 1;
  if (dmg <= 0) s += 1;
  return s >= 6 ? 'S' : s >= 4 ? 'A' : s >= 2 ? 'B' : 'C';
}

export function betterRank(prevRank, nextRank) {
  return (RANK_ORDER[nextRank] || 0) >= (RANK_ORDER[prevRank] || 0) ? nextRank : prevRank;
}

export function updateRunRecords(rec, run) {
  const { mode, win, score, time, wave, acc, crit, totalDmg } = run;
  const par = mode === 'campaign' ? 145 : Math.max(25, wave * 28);
  const rank = rankFor(acc, crit, time, par, totalDmg);
  let newRec = false;
  if (mode === 'campaign') {
    const r = rec.campaign;
    if (win) {
      r.clears++;
      if (score > r.bestScore) { r.bestScore = score; newRec = true; }
      const nextBestRank = betterRank(r.bestRank, rank);
      if (nextBestRank !== r.bestRank) { r.bestRank = nextBestRank; newRec = true; }
      if (r.bestTime === null || time < r.bestTime) { r.bestTime = +time.toFixed(2); newRec = true; }
      if (acc > r.bestAcc) r.bestAcc = acc;
      if (crit > r.bestCrit) r.bestCrit = crit;
    }
  } else {
    const r = rec.endless;
    if (score > r.bestScore) { r.bestScore = score; newRec = true; }
    if (wave > r.bestWave) { r.bestWave = wave; newRec = true; }
    const nextBestRank = betterRank(r.bestRank, rank);
    if (nextBestRank !== r.bestRank) r.bestRank = nextBestRank;
    if (acc > r.bestAcc) r.bestAcc = acc;
    if (crit > r.bestCrit) r.bestCrit = crit;
  }
  return { rank, newRec };
}

/* ───────────────────────── 60Hz Fixed-Step Physics Accumulator ───────────────────────── */
export const FIXED_DT = 1 / 60;
export const MAX_FRAME_DT = 0.1;

export class FixedStepper {
  constructor(stepDt = FIXED_DT, maxDt = MAX_FRAME_DT) {
    this.stepDt = stepDt;
    this.maxDt = maxDt;
    this.acc = 0;
    this.time = 0;
  }
  reset() {
    this.acc = 0;
  }
  advance(rawDt, paused, onStep) {
    if (paused || !(rawDt > 0)) {
      if (paused) this.acc = 0;
      return 0;
    }
    this.acc += Math.min(this.maxDt, rawDt);
    let steps = 0;
    while (this.acc >= this.stepDt && steps < 8) {
      this.acc -= this.stepDt;
      this.time += this.stepDt;
      onStep(this.stepDt, this.time);
      steps++;
    }
    return steps;
  }
}
