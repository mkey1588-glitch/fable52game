// Single source of truth for identity, tuning numbers and content tables.
// Gameplay modules read from here instead of hard-coding values, so balance
// lives in one place.

export const GAME_ID = 'crash-quota-v2-fable';
export const GAME_TITLE = 'Crash Quota';
export const GAME_TAGLINE = 'Proving Ground & Stormharbor · V2 Edition';
/** Every localStorage key must start with this (the arcade shares one origin between games). */
export const STORAGE_PREFIX = GAME_ID + ':';

// ---------------------------------------------------------------- simulation
export const SIM_HZ = 60;
export const SIM_DT = 1 / SIM_HZ;
export const MAX_STEPS_PER_FRAME = 4;
/** m/s^2. Heavier than Earth so jumps feel snappy rather than floaty. */
export const GRAVITY = 20;

// ---------------------------------------------------------------- world
export const WORLD = {
  /** Playable area is the square [-half, +half] on x and z. */
  half: 210,
  seed: 20261120,
  laps: 3,
  checkpointCount: 10,
  /** Every checkpoint gate spans this far to each side of its centre (m). */
  gateHalfWidth: 9,
  dummyCount: 40,
  pickupCount: 8,
};

/** Tyre grip multiplier and rolling drag per surface. */
export const SURFACES = {
  asphalt: { grip: 1.0, drag: 0.0 },
  concrete: { grip: 0.96, drag: 0.0 },
  grass: { grip: 0.7, drag: 0.55 },
  dirt: { grip: 0.78, drag: 0.35 },
  wetAsphalt: { grip: 0.82, drag: 0.04 },
  wetConcrete: { grip: 0.87, drag: 0.02 },
  steelDeck: { grip: 0.68, drag: 0.02 },
  puddle: { grip: 0.55, drag: 0.28 },
  gravel: { grip: 0.74, drag: 0.42 },
};

// ---------------------------------------------------------------- maps & modes (V2)
export const MAPS = [
  {
    id: 'bashwell',
    name: 'BASHWELL PROVING GROUND',
    cnName: '晴空工业试验场',
    short: 'BASHWELL',
    blurb: '晴空高抓地柏油环线、混凝土漂移圆盘与 3 座飞跃跳台。',
    frictionHint: '干地抓地 100% · 草地 70% · 3 跳台',
    weather: 'sunny',
    seedOffset: 0,
    theme: {
      sunDir: [0.42, 0.78, 0.46],
      sunColor: [1.0, 0.95, 0.84],
      ambientSky: [0.62, 0.74, 0.92],
      ambientGround: [0.46, 0.44, 0.36],
      fogColor: '#c9e4f2',
      fogDensity: 0.0021,
      skyTop: '#2f7fd6',
      skyHorizon: '#c4e6f7',
      sunDisk: true,
      shadowRadius: 62,
    },
  },
  {
    id: 'harbor',
    name: 'STORMHARBOR TERMINAL',
    cnName: '暴雨港口集装箱撞击场',
    short: 'STORMHARBOR',
    blurb: '暴雨湿滑码头、低摩擦钢板栈桥、积水打滑区与 5 座飞跃跳台。',
    frictionHint: '湿滑柏油 82% · 钢板 68% · 积水 55% · 5 跳台',
    weather: 'storm',
    seedOffset: 907,
    theme: {
      sunDir: [-0.36, 0.74, 0.56],
      sunColor: [0.78, 0.87, 0.98],
      ambientSky: [0.50, 0.60, 0.74],
      ambientGround: [0.32, 0.36, 0.42],
      fogColor: '#485e72',
      fogDensity: 0.0026,
      skyTop: '#172738',
      skyHorizon: '#4f677c',
      sunDisk: false,
      shadowRadius: 64,
    },
  },
];
export const DEFAULT_MAP = 'bashwell';

export const MODES = [
  {
    id: 'standard',
    name: '60 秒标准考核',
    enName: '60s STANDARD',
    tag: '60s QUOTA',
    blurb: '60 秒倒计时班次：跑完 3 圈、撞毁 5 台原型车或撞飞 40 个假人任一即通关。',
    objectives: [
      '穿过检查门完成 3 圈赛道环线 (3 Laps)',
      '或撞毁全部 5 台失控原型车 (5 Wrecks)',
      '或撞飞全部 40 个逃跑假人 (40 Dummies)',
    ],
    note: '过门、撞车、连击假人与腾空飞跃均可续秒加时。',
    startTime: 60,
    maxTime: 180,
    hasClock: true,
  },
  {
    id: 'sandbox',
    name: '自由破坏沙盒',
    enName: 'FREE SANDBOX',
    tag: '∞ SANDBOX',
    blurb: '解除时限压力！免费无限修复与复位，原型车与假人被清剿后自动波次刷新。',
    objectives: [
      '无倒计时限制 — 自由测试高速碰撞形变与飞跃跳台',
      '失控原型车与假人波次自动补充，永不冷场',
      '按 F 免费修复、按 R 免费复位，暂停菜单可随时结算',
    ],
    note: '沙盒模式：尽情体验引擎冒烟、撞飞车门与多地形漂移。',
    startTime: 0,
    maxTime: 0,
    hasClock: false,
  },
  {
    id: 'endless',
    name: '无尽连击加时',
    enName: 'ENDLESS OVERTIME',
    tag: 'OVERTIME',
    blurb: '45 秒生死时速：仅靠撞毁原型车与连击假人续时，敌车与假人无限波次刷新！',
    objectives: [
      '撞飞假人 (+2.8s + 连击递增奖励) 维持倒计时',
      '猛撞 (+2.0s) 或撞报废 (+16.0s) 原型车大幅续命',
      '检查门仅奖励积分与氮气 — 挑战最高波次与连击纪录！',
    ],
    note: '唯有持续破坏才能续命！达成波次目标将触发全员增援与高额赏金。',
    startTime: 45,
    maxTime: 95,
    hasClock: true,
  },
];
export const DEFAULT_MODE = 'standard';

// ---------------------------------------------------------------- colours (sRGB hex)
export const PALETTE = {
  skyTop: '#2f7fd6',
  skyHorizon: '#c4e6f7',
  fog: '#c9e4f2',
  sun: '#fff3d6',
  grass: '#6fae4a',
  grassDark: '#5c9a3e',
  grassLight: '#86c05a',
  dirt: '#b08a5a',
  asphalt: '#4b5058',
  asphaltLight: '#5e646d',
  concrete: '#bdb8ab',
  concreteDark: '#a39e92',
  paintWhite: '#f2f2ec',
  paintYellow: '#ffd21f',
  hazardYellow: '#ffc61a',
  hazardBlack: '#1d1d21',
  safetyOrange: '#ff6a13',
  barrierRed: '#e03a2e',
  barrierWhite: '#f4f4ee',
  wall: '#e9e5da',
  wallShade: '#cfcabd',
  brand: '#11a39b',
  brandDark: '#0b7d77',
  roof: '#8b949e',
  steel: '#9aa3ad',
  steelDark: '#5f6770',
  glass: '#7fc4e8',
  glassDark: '#1b2a36',
  tyre: '#18181b',
  rim: '#c8cdd3',
  cardboard: '#c49a62',
  wood: '#b98548',
  water: '#3aa0e8',
  dummyYellow: '#ffcf24',
  dummyOrange: '#ff8a1f',
  dummyWhite: '#eeeee8',
  dummyBlue: '#3f8cff',
  dummyMark: '#19191c',
  gate: '#ffc61a',
  gateNext: '#39ff8a',
  crate: '#ffd23a',
};

// ---------------------------------------------------------------- cars
// Dimensions in metres, mass in kg, speeds in m/s, accelerations in m/s^2.
// Model space: origin on the ground under the middle of the car, +Z nose, +Y up, +X the car's LEFT.
// `stats` are 1..5 bars for the car-select screen.
export const CARS = [
  {
    id: 'hornet', name: 'HORNET', blurb: 'Light and twitchy. Fast, fragile, loves a drift.',
    body: 'hatch', number: '5',
    mass: 1050, maxHp: 100, halfWidth: 0.86, halfLength: 1.95, height: 1.42,
    wheelBase: 2.45, track: 1.5, wheelRadius: 0.32,
    topSpeed: 51, accel: 13.5, brake: 24, reverseSpeed: 14, grip: 1.12, steerLock: 0.6, ramPower: 0.8,
    stats: { speed: 5, accel: 5, armour: 2, weight: 2 },
    colors: { body: '#ffd21f', accent: '#1d1d21', trim: '#2a2c31', glass: '#1b2a36' },
  },
  {
    id: 'bruiser', name: 'BRUISER', blurb: 'The all-rounder. Hits hard, turns honest.',
    body: 'coupe', number: '8',
    mass: 1450, maxHp: 125, halfWidth: 0.95, halfLength: 2.3, height: 1.34,
    wheelBase: 2.8, track: 1.62, wheelRadius: 0.36,
    topSpeed: 47.5, accel: 11.5, brake: 22, reverseSpeed: 13, grip: 1.0, steerLock: 0.56, ramPower: 1.0,
    stats: { speed: 4, accel: 3, armour: 3, weight: 3 },
    colors: { body: '#e0322b', accent: '#f4f4ee', trim: '#24262b', glass: '#1b2a36' },
  },
  {
    id: 'mule', name: 'MULE', blurb: 'Two tonnes of pickup. Slow to wake, impossible to stop.',
    body: 'pickup', number: '2',
    mass: 1950, maxHp: 170, halfWidth: 1.02, halfLength: 2.55, height: 1.78,
    wheelBase: 3.2, track: 1.72, wheelRadius: 0.42,
    topSpeed: 42, accel: 9.5, brake: 19, reverseSpeed: 12, grip: 0.92, steerLock: 0.52, ramPower: 1.3,
    stats: { speed: 2, accel: 2, armour: 5, weight: 5 },
    colors: { body: '#2f6fd6', accent: '#f4f4ee', trim: '#23252a', glass: '#1b2a36' },
  },
];
export const DEFAULT_CAR = 'bruiser';

// The feral self-driving prototypes. Same fields as CARS plus `unit` and `ai`.
// ai.style: 'hunter' chases and rams the player; 'cruiser' laps the Loop and gets in the way;
// 'ambusher' waits near the route and T-bones; 'blocker' laps just ahead and brake-checks;
// 'wrongway' laps the Loop in the opposite direction.
export const RIVALS = [
  {
    id: 'tailgater', name: 'TAILGATER', unit: '03', body: 'wedge',
    mass: 1350, maxHp: 80, halfWidth: 0.94, halfLength: 2.2, height: 1.22,
    wheelBase: 2.7, track: 1.6, wheelRadius: 0.35,
    topSpeed: 50, accel: 11.5, brake: 22, reverseSpeed: 13, grip: 1.02, steerLock: 0.56, ramPower: 1.0,
    colors: { body: '#ff6a13', accent: '#1d1d21', trim: '#24262b', glass: '#10161c' },
    ai: { style: 'hunter', aggression: 0.9, skill: 0.75 },
  },
  {
    id: 'sunday', name: 'SUNDAY', unit: '07', body: 'van',
    mass: 2100, maxHp: 135, halfWidth: 1.0, halfLength: 2.45, height: 2.05,
    wheelBase: 3.0, track: 1.68, wheelRadius: 0.38,
    topSpeed: 34, accel: 7.5, brake: 18, reverseSpeed: 10, grip: 0.9, steerLock: 0.5, ramPower: 1.2,
    colors: { body: '#9ed3f0', accent: '#f4f4ee', trim: '#2a2c31', glass: '#10161c' },
    ai: { style: 'cruiser', aggression: 0.2, skill: 0.6 },
  },
  {
    id: 'blindspot', name: 'BLINDSPOT', unit: '11', body: 'hatch',
    mass: 1150, maxHp: 65, halfWidth: 0.86, halfLength: 1.95, height: 1.42,
    wheelBase: 2.45, track: 1.5, wheelRadius: 0.32,
    topSpeed: 49, accel: 12.5, brake: 24, reverseSpeed: 14, grip: 1.08, steerLock: 0.6, ramPower: 1.5,
    colors: { body: '#8d4be0', accent: '#f4f4ee', trim: '#24262b', glass: '#10161c' },
    ai: { style: 'ambusher', aggression: 0.7, skill: 0.7 },
  },
  {
    id: 'brakecheck', name: 'BRAKECHECK', unit: '19', body: 'coupe',
    mass: 1400, maxHp: 85, halfWidth: 0.95, halfLength: 2.3, height: 1.34,
    wheelBase: 2.8, track: 1.62, wheelRadius: 0.36,
    topSpeed: 49, accel: 11.5, brake: 23, reverseSpeed: 13, grip: 1.0, steerLock: 0.56, ramPower: 1.0,
    colors: { body: '#35b85a', accent: '#f4f4ee', trim: '#24262b', glass: '#10161c' },
    ai: { style: 'blocker', aggression: 0.5, skill: 0.8 },
  },
  {
    id: 'roadhog', name: 'ROADHOG', unit: '23', body: 'pickup',
    mass: 2000, maxHp: 120, halfWidth: 1.02, halfLength: 2.55, height: 1.78,
    wheelBase: 3.2, track: 1.72, wheelRadius: 0.42,
    topSpeed: 40, accel: 9, brake: 19, reverseSpeed: 12, grip: 0.92, steerLock: 0.52, ramPower: 1.05,
    colors: { body: '#f2f2ec', accent: '#ffc61a', trim: '#1d1d21', glass: '#10161c' },
    ai: { style: 'wrongway', aggression: 0.6, skill: 0.65 },
  },
];

// ---------------------------------------------------------------- dummies
export const DUMMY = {
  radius: 0.34,
  height: 1.75,
  mass: 30,
  walkSpeed: 1.3,
  jogSpeed: 3.0,
  fleeSpeed: 4.8,
  /** A moving car closer than this (m) makes a dummy panic and run. */
  fleeRadius: 15,
  /** Below this closing speed (m/s) a car only shoves a dummy; at or above it the dummy is knocked flying. */
  knockSpeed: 2.5,
  /** Seconds a knocked-down dummy stays lying around before it is removed. */
  lingerTime: 12,
};

// ---------------------------------------------------------------- props (smashable scenery)
// radius/height: collision cylinder (m). mass (kg): how hard a car is slowed. score: points on first hit.
export const PROP_TYPES = {
  cone: { radius: 0.26, height: 0.72, mass: 3, score: 10, sound: 'propCone', fx: 'none' },
  box: { radius: 0.42, height: 0.7, mass: 4, score: 15, sound: 'propBox', fx: 'cardboard' },
  barrel: { radius: 0.36, height: 1.0, mass: 22, score: 25, sound: 'propBarrel', fx: 'water' },
  tire: { radius: 0.4, height: 0.3, mass: 10, score: 15, sound: 'propTire', fx: 'none' },
  sign: { radius: 0.3, height: 1.6, mass: 8, score: 20, sound: 'propSign', fx: 'sparks' },
  fence: { radius: 0.9, height: 1.1, mass: 14, score: 20, sound: 'propFence', fx: 'splinters' },
};

// ---------------------------------------------------------------- power-ups (found in crates)
// duration 0 = instant effect.
export const POWERUPS = [
  { id: 'nitro', name: 'NITRO REFILL', hint: 'Boost tank filled', weight: 3, duration: 0, color: '#2ad4ff', sound: 'nitro' },
  { id: 'ram', name: 'RAM PLATE', hint: 'Hit harder, hurt less', weight: 2, duration: 12, color: '#ff5a36', sound: 'ramPlate' },
  { id: 'repair', name: 'PATCH KIT', hint: 'Bodywork repaired', weight: 2, duration: 0, color: '#5be36b', sound: 'repair' },
  { id: 'overtime', name: 'OVERTIME', hint: '+15 seconds', weight: 2, duration: 0, color: '#ffd23a', sound: 'overtime', seconds: 15 },
  { id: 'magnet', name: 'DUMMY MAGNET', hint: 'They come to you', weight: 2, duration: 10, color: '#c66bff', sound: 'magnet' },
];
export const PICKUP = { radius: 2.3, respawn: 22, magnetRadius: 30 };

// ---------------------------------------------------------------- rules and scoring
export const RULES = {
  laps: WORLD.laps,
  startTime: 60,
  /** The clock never holds more than this. */
  maxTime: 180,
  lowTime: 15,
  // seconds added to the clock
  time: { checkpoint: 3.5, lap: 6, dummy: 2.5, comboStep: 0.5, rivalWreck: 15, ram: 1, airPerSec: 1 },
  // seconds removed from the clock
  cost: { recover: 3, repair: 8 },
  repairFraction: 0.5,
  /** Seconds between dummy hits that still chain a combo. */
  comboWindow: 3,
  score: {
    dummy: 100,
    checkpoint: 250,
    lap: 1000,
    rivalHitPerDamage: 8,
    rivalWreck: 2500,
    airPerSec: 200,
    driftPerSec: 60,
    finishPerSecondLeft: 60,
    allDummies: 5000,
    allRivals: 5000,
    allLaps: 3000,
  },
  nitro: { max: 100, start: 50, drainPerSec: 28, gainDummy: 14, gainProp: 2, gainAirPerSec: 14, gainDriftPerSec: 7, gainRivalHit: 8, accelBoost: 1.7, topSpeedBoost: 1.28 },
  /**
   * Damage dealt in a collision = closing speed (m/s) above `minSpeed`, times scale and mass ratio terms.
   * playerTaken softens car hits on the player; playerDealt multiplies what the player's own rams do, and
   * playerShunt is the share of the player's own speed that counts when ramming a car from behind;
   * rivalVsRival keeps the fleet from wrecking itself; no single hit removes more than maxHitFraction of a
   * car's health (playerHitFraction for a hit by the player, ramPlateHitFraction for a Ram Plate hit).
   */
  damage: {
    minSpeed: 4, wallScale: 0.55, carScale: 0.85, playerTaken: 0.5, playerDealt: 2.5, playerShunt: 0.45, rivalVsRival: 0.3,
    maxHitFraction: 0.3, playerHitFraction: 0.5, ramPlateHitFraction: 0.6, ramPlateDealt: 2.5, ramPlateTaken: 0.25,
  },
};

/** Names for dummy combo levels (index = chain length - 2, clamped). */
export const COMBO_NAMES = ['DOUBLE BONK', 'TRIPLE BONK', 'BOWLING NIGHT', 'DUMMY STORM', 'FULL RECALL', 'TOTAL WRITE-OFF'];

// ---------------------------------------------------------------- camera
export const CAMERA = {
  fov: 62,
  fovBoost: 10,
  near: 0.3,
  far: 900,
  modes: [
    { id: 'chase', back: 8.2, up: 3.3, lookAhead: 6.5, lookUp: 1.0 },
    { id: 'far', back: 13, up: 5.4, lookAhead: 8, lookUp: 0.6 },
    { id: 'bonnet', back: -0.4, up: 1.25, lookAhead: 12, lookUp: 1.0 },
  ],
};

// ---------------------------------------------------------------- lighting
export const LIGHT = {
  sunDir: [0.42, 0.78, 0.46],
  sunColor: [1.0, 0.95, 0.84],
  ambientSky: [0.62, 0.74, 0.92],
  ambientGround: [0.46, 0.44, 0.36],
  fogDensity: 0.0021,
  shadowRadius: 62,
};

// ---------------------------------------------------------------- career & 3D garage upgrades (V3)
export const CAREER = {
  starterCredits: 600,
  minShiftCredits: 60,
  scoreToCredits: 0.25,
  upgrades: [
    {
      id: 'bullbar',
      cost: 450,
      ramMult: 1.25,
      frontTakenMult: 0.72,
      hpBonus: 15,
    },
    {
      id: 'rainTyres',
      cost: 500,
      gripBonus: 0.08,
      wetCompensate: 0.62,
      wetDragMult: 0.45,
      blowoutResist: 0.65,
      accelBonus: 0.8,
    },
    {
      id: 'livery',
      cost: 300,
      presets: [
        null, // 0: factory stock colors
        { body: '#1f2126', accent: '#ffc61a', trim: '#ff6a13', glass: '#15222d' }, // 1: Hazard Ops
        { body: '#103247', accent: '#3bdacf', trim: '#f4f4ee', glass: '#0f1c26' }, // 2: Cyber Teal
        { body: '#ff551a', accent: '#1d1d21', trim: '#ffd21f', glass: '#1b2630' }, // 3: Prototype Blaze
      ],
    },
  ],
};

/** Build an effective player car spec with equipped V3 garage mods applied. */
export function buildConfiguredCarSpec(baseSpec, equipped = null) {
  if (!baseSpec) return CARS[0];
  const eq = equipped || {};
  const hasBullbar = !!eq.bullbar;
  const hasRain = !!eq.rainTyres;
  const livIdx = eq.livery > 0 && eq.livery < CAREER.upgrades[2].presets.length ? (eq.livery | 0) : 0;
  const preset = CAREER.upgrades[2].presets[livIdx];
  const bullDef = CAREER.upgrades[0];
  const rainDef = CAREER.upgrades[1];
  return Object.assign({}, baseSpec, {
    maxHp: baseSpec.maxHp + (hasBullbar ? bullDef.hpBonus : 0),
    ramPower: +(baseSpec.ramPower * (hasBullbar ? bullDef.ramMult : 1)).toFixed(3),
    grip: +(baseSpec.grip + (hasRain ? rainDef.gripBonus : 0)).toFixed(3),
    accel: +(baseSpec.accel + (hasRain ? rainDef.accelBonus : 0)).toFixed(2),
    colors: preset ? Object.assign({}, baseSpec.colors, preset) : baseSpec.colors,
    mods: {
      bullbar: hasBullbar,
      rainTyres: hasRain,
      livery: livIdx,
      modKey: (hasBullbar ? 'B1' : 'B0') + (hasRain ? 'R1' : 'R0') + 'L' + livIdx,
    },
  });
}

// ---------------------------------------------------------------- text
export const TEXT = {
  premise: 'The self-driving prototypes have gone feral and the crash-test dummies have walked off the job. You are the last human test driver. Clean up before your shift clock runs out.',
  objectives: [
    'Run 3 laps of the Loop through the gates',
    'or write off all 5 feral prototypes',
    'or bonk every last dummy',
  ],
  win: { laps: 'LOOP CLEARED', rivals: 'FLEET WRITTEN OFF', dummies: 'DUMMIES RETIRED', sandbox: 'SANDBOX COMPLETE', endless: 'OVERTIME LEGEND' },
  lose: { time: 'SHIFT OVER', wrecked: 'WRITTEN OFF' },
};
