// The rules hub. Owns one race: creates the vehicles, drivers, dummies, props,
// pickups and physical bodywork debris, runs the fixed simulation step, and turns
// simulation events (impacts, knock-downs, blowouts, debris punts, pickups, gates)
// into score, clock time, effects, sounds and localized HUD callouts.
//
// Pure JS: no DOM, no WebGL.

import {
  CARS, RIVALS, RULES, POWERUPS, PICKUP, PROP_TYPES,
  DEFAULT_CAR, MODES, DEFAULT_MODE, PALETTE, CAREER, buildConfiguredCarSpec,
} from './config.js';
import { createBus, toLocal, toWorld } from './kit.js';
import { makeRng, clamp, clamp01 } from '../engine/math.js';
import { toRgb } from '../engine/geom.js';
import { createVehicle, resetVehicle, stepVehicle, collideVehicleWorld, collideVehiclePair, repairVehicle, restoreVehicle } from './vehicle.js';
import { createDriver, resetDriver, stepDriver } from './ai.js';
import { createDummies, stepDummies, respawnGoneDummies } from './dummies.js';
import { createProps, stepProps } from './props.js';
import { createPickups, stepPickups } from './pickups.js';
import { createDebris, spawnDebris, stepDebris } from './debris.js';
import { createFx } from './fx.js';
import { getDict, fmtStr, normalizeLang, DEFAULT_LANG } from '../sys/i18n.js';

const LA = [0, 0], LB = [0, 0], W2 = [0, 0];
const NEAR = {}, SPAWN_PT = {};

/** 12340 -> "12,340". */
function fmt(n) {
  return Math.round(n).toLocaleString('en-US');
}

/** mm:ss for the results table. */
function clockText(sec) {
  const s = Math.max(0, Math.round(sec));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

/**
 * Create a race.
 * @param {object} o
 * @param {object} o.world                 from createWorld()
 * @param {string} [o.carId]               id from CARS
 * @param {object} [o.upgrades]            equipped V3 mods { bullbar, rainTyres, livery }
 * @param {string} [o.lang]                'zh' | 'en'
 * @param {string} [o.mode]                'standard' | 'sandbox' | 'endless'
 * @param {number} [o.seed]                same seed and inputs give the same race
 * @param {boolean} [o.attract]            title-screen mode: the player car is parked, rivals lap, nothing is scored
 * @param {boolean} [o.reducedMotion]      no camera shake
 */
export function createGame({
  world,
  carId = DEFAULT_CAR,
  upgrades = null,
  lang = DEFAULT_LANG,
  mode = DEFAULT_MODE,
  seed = 1,
  attract = false,
  reducedMotion = false,
}) {
  const rng = makeRng(seed);
  const bus = createBus();
  const fx = createFx({ reducedMotion });
  const route = world.route;
  const gates = world.checkpoints;
  const modeDef = MODES.find((m) => m.id === mode) || MODES[0];
  const isSandbox = !attract && modeDef.id === 'sandbox';
  const isEndless = !attract && modeDef.id === 'endless';
  const isWaveMode = isSandbox || isEndless;

  let curLang = normalizeLang(lang);
  let L = getDict(curLang);

  // ---- cast (with player V3 garage upgrades applied)
  const baseSpec = CARS.find((c) => c.id === carId) || CARS[0];
  const spec = buildConfiguredCarSpec(baseSpec, upgrades);
  const sp = world.spawns.player;
  const player = createVehicle(spec, { id: 0, isPlayer: true, x: sp.x, z: sp.z, yaw: sp.yaw });
  resetVehicle(player, world, sp.x, sp.z, sp.yaw);
  const rivals = RIVALS.map((rs, i) => {
    const s = world.spawns.rivals[i % world.spawns.rivals.length];
    const v = createVehicle(rs, { id: i + 1, isPlayer: false, x: s.x, z: s.z, yaw: s.yaw });
    resetVehicle(v, world, s.x, s.z, s.yaw);
    return v;
  });
  const vehicles = [player, ...rivals];
  for (const v of vehicles) { v.boosting = false; v.ramPlate = false; }
  const drivers = rivals.map((v, i) => createDriver(v, world, makeRng(seed * 31 + i * 977 + 5)));
  const dummies = createDummies(world, makeRng(seed + 101));
  const props = createProps(world, makeRng(seed + 202));
  const pickups = createPickups(world, makeRng(seed + 303));
  const debris = createDebris();

  // In attract mode the rivals are given a far-away target so that they simply lap.
  const ghost = createVehicle(spec, { id: 99, isPlayer: true, x: 99999, z: 99999, yaw: 0 });
  const vfx = vehicles.map(() => ({ tyre: 0, smoke: 0, dust: 0, spray: 0, rimSpark: 0 }));
  const lastPlayerHit = rivals.map(() => -99);
  const rivalRespawn = new Float32Array(rivals.length);
  const bodyColor = vehicles.map((v) => toRgb(v.spec.colors.body));
  let rainAcc = 0;
  let dummyCheckCd = 3.0;
  let sandboxRebuildT = 0;

  const g = {
    world, bus, fx, rng, attract, spec, baseSpec,
    lang: curLang,
    mode: modeDef.id, modeDef, wave: 1,
    waveDummyHits: 0,
    player, rivals, vehicles, drivers, dummies, props, pickups, debris,
    /** 'attract' | 'countdown' | 'racing' | 'won' | 'lost' */
    state: attract ? 'attract' : 'countdown',
    won: false,
    /** 'laps' | 'rivals' | 'dummies' | 'sandbox' | 'endless' | 'time' | 'wrecked' */
    outcome: null,
    countdown: isSandbox ? 1.6 : 3.2,
    countdownShown: 4,
    elapsed: 0,
    clock: isSandbox ? 0 : modeDef.startTime,
    score: 0,
    bonus: 0,
    bonusClock: 0,
    bonusGoal: 0,
    lap: 0,
    nextGate: gates.length > 1 ? 1 : 0,
    nitro: RULES.nitro.start,
    combo: { count: 0, timer: 0 },
    power: { ram: 0, magnet: 0 },
    wrongWay: false,
    wrongWayT: 0,
    driftT: 0,
    recoverCd: 0,
    scrapeCd: 0,
    lastTick: -1,
    endT: 0,
    input: { steer: 0, throttle: 0, brake: 0, handbrake: false, boost: false },
    stats: {
      dummies: 0, rivals: 0, rivalsByPlayer: 0, props: 0, gates: 0,
      airTime: 0, topSpeed: 0, timeEarned: 0, bestCombo: 0, driftTime: 0,
      partsTorn: 0, tyresBlown: 0, debrisPunted: 0,
    },
    setLang(nextLang) {
      curLang = normalizeLang(nextLang);
      g.lang = curLang;
      L = getDict(curLang);
    },
  };

  // ---- outgoing events (objects are reused; listeners must not keep them)
  const sfxEvt = { name: '', volume: 1, pitch: 1, pan: 0 };
  const toastEvt = { text: '', kind: 'info', sub: '', color: null, key: null };
  const countEvt = { label: '' };

  function sfx(name, volume = 1, pitch = 1, x, z) {
    let vol = volume, pan = 0;
    if (x !== undefined) {
      toLocal(player.pos[0], player.pos[2], player.yaw, x, z, LA);
      const d2 = LA[0] * LA[0] + LA[1] * LA[1];
      vol *= 1 / (1 + d2 / 900);
      if (vol < 0.03) return;
      pan = clamp(-LA[0] / 18, -1, 1);
    }
    sfxEvt.name = name; sfxEvt.volume = vol; sfxEvt.pitch = pitch; sfxEvt.pan = pan;
    bus.emit('sfx', sfxEvt);
  }
  function toast(text, kind = 'info', sub = '', color = null, key = null) {
    toastEvt.text = text; toastEvt.kind = kind; toastEvt.sub = sub; toastEvt.color = color; toastEvt.key = key;
    bus.emit('toast', toastEvt);
  }
  function addTime(sec, source = 'any') {
    if (isSandbox) return 0;
    if (isEndless && source !== 'dummy' && source !== 'rival' && source !== 'pickup') return 0;
    const cap = modeDef.maxTime || RULES.maxTime;
    g.clock = Math.min(cap, g.clock + sec);
    g.stats.timeEarned += sec;
    return sec;
  }
  function addScore(n) { g.score += n; }
  function addNitro(n) { g.nitro = Math.min(RULES.nitro.max, g.nitro + n); }
  function rivalsLeft() {
    let n = 0;
    for (let i = 0; i < rivals.length; i++) if (!rivals[i].wrecked) n++;
    return n;
  }
  /** Engine bay local Z (+Z nose on front-engine cars, -Z rear deck on 'wedge' TAILGATER). */
  function engineLocalZ(v) {
    return v.spec.body === 'wedge' ? -v.spec.halfLength * 0.56 : v.spec.halfLength * 0.62;
  }

  let pendingEnd = null;
  function requestEnd(won, outcome) {
    if (g.state !== 'racing') return;
    if (!pendingEnd || (won && !pendingEnd.won)) pendingEnd = { won, outcome };
  }

  function finish(won, outcome) {
    if (g.state !== 'racing') return;
    g.state = won ? 'won' : 'lost';
    g.won = won;
    g.outcome = outcome;
    g.endT = 0;
    player.boosting = false;
    if (won) {
      const s = RULES.score;
      g.bonusClock = isSandbox || isEndless ? 0 : Math.round(g.clock * s.finishPerSecondLeft);
      g.bonusGoal = isSandbox || isEndless ? 0 : outcome === 'laps' ? s.allLaps : outcome === 'rivals' ? s.allRivals : s.allDummies;
      g.bonus = g.bonusClock + g.bonusGoal;
      g.score += g.bonus;
      sfx('win');
      for (let i = 0; i < 4; i++) {
        fx.emit('confetti', player.pos[0], player.pos[1] + 3 + i, player.pos[2], { count: 26, spread: 1, speed: 7 });
      }
    } else {
      sfx(isEndless && g.elapsed >= 60 ? 'win' : 'lose');
    }
    bus.emit('finish', g);
  }

  // ---- simulation events
  bus.on('impact', (e) => {
    const v = e.vehicle, s = e.speed;
    fx.emit('sparks', e.x, e.y, e.z, { count: Math.min(24, 4 + s * 0.9), dirX: e.nx, dirY: 0.5, dirZ: e.nz, speed: 3 + s * 0.35 });
    if (s > 8) {
      fx.emit('debris', e.x, e.y, e.z, {
        count: Math.min(9, Math.round(s / 4)), color: bodyColor[vehicles.indexOf(v)] || null,
        dirX: e.nx, dirY: 0.7, dirZ: e.nz, speed: 2 + s * 0.25, vx: v.vel[0] * 0.3, vz: v.vel[2] * 0.3,
      });
    }
    sfx(s > 14 ? 'crashHeavy' : 'crashLight', clamp(s / 22, 0.25, 1.3), 1, e.x, e.z);
    if (v === player || e.other === player) fx.shake(clamp(s / 30, 0.1, 0.9));
    const rammed = e.other === player && v !== player && e.otherInto > 2;
    if (rammed) lastPlayerHit[rivals.indexOf(v)] = g.elapsed;
    if (g.state === 'racing' && rammed && e.damage > 0) {
      const pts = Math.round(e.damage * RULES.score.rivalHitPerDamage);
      addScore(pts);
      addNitro(RULES.nitro.gainRivalHit);
      if (e.damage >= 10) {
        const ramSec = isEndless ? 2.0 : RULES.time.ram;
        const got = addTime(ramSec, 'rival');
        if (!v.wrecked) {
          toast(L.toasts.ram, 'score', v.spec.name + '  +' + fmt(pts) + (got > 0 ? '   +' + got.toFixed(1) + ' s' : ''), null, 'ram');
        }
      }
    }
  });

  bus.on('engineDamaged', (e) => {
    const v = e.vehicle;
    toWorld(v.pos[0], v.pos[2], v.yaw, 0, engineLocalZ(v), W2);
    fx.emit('blackSmoke', W2[0], v.pos[1] + v.spec.height * 0.55, W2[1], { count: 5, speed: 3 });
    fx.emit('sparks', W2[0], v.pos[1] + v.spec.height * 0.55, W2[1], { count: 8, speed: 6, dirY: 0.8 });
    if (v === player && g.state === 'racing') {
      toast(L.toasts.engineTitle, 'warn', L.toasts.engineSub, null, 'engine');
      sfx('scrape', 0.85, 0.75);
    }
  });

  bus.on('partDetached', (e) => {
    const v = e.vehicle;
    const isDoor = e.part === 'leftDoor' || e.part === 'rightDoor';
    const col = bodyColor[vehicles.indexOf(v)] || null;
    const panelColor = isDoor ? col : (!v.isPlayer ? PALETTE.hazardYellow : v.spec.colors.trim);
    const outSpd = Math.min(14, 5 + e.speed * 0.32);
    fx.emit(isDoor ? 'doorPanel' : 'bumperPanel', e.x, e.y, e.z, {
      color: panelColor,
      dirX: e.nx, dirY: 0.46, dirZ: e.nz,
      speed: outSpd,
      vx: v.vel[0] * 0.35, vz: v.vel[2] * 0.35,
    });
    // Spawn persistent collidable panel on the track for secondary punt hits!
    spawnDebris(debris, {
      part: e.part,
      x: e.x, y: e.y + 0.15, z: e.z,
      vx: v.vel[0] * 0.35 + e.nx * outSpd * 0.55,
      vy: 3.4 + Math.min(4, e.speed * 0.12),
      vz: v.vel[2] * 0.35 + e.nz * outSpd * 0.55,
      color: panelColor,
      ownerId: v.id,
    });
    sfx('crashHeavy', 0.9, 1.14, e.x, e.z);
    if (g.state === 'racing') {
      if (v === player || e.by === player) g.stats.partsTorn++;
      if (e.by === player && v !== player) {
        addScore(250);
        toast(isDoor ? L.toasts.doorTorn : L.toasts.bumperRipped, 'score', v.spec.name + '  +250', v.spec.colors.body, 'part');
      } else if (v === player) {
        toast(isDoor ? L.toasts.doorTorn : L.toasts.bumperRipped, 'warn', spec.name, null, 'part');
      }
    }
  });

  bus.on('tyreBlown', (e) => {
    const v = e.vehicle;
    fx.emit('sparks', e.x, e.y, e.z, { count: 16, speed: 7, dirY: 0.55 });
    fx.emit('tireSmoke', e.x, e.y + 0.1, e.z, { count: 6, speed: 3.5 });
    sfx('crashLight', 1.0, 1.32, e.x, e.z);
    if (g.state !== 'racing') return;
    if (v === player) {
      g.stats.tyresBlown++;
      toast(L.toasts.tyreBlownTitle, 'warn', e.side === 'left' ? L.toasts.tyreBlownSubL : L.toasts.tyreBlownSubR, null, 'tyre');
    } else if (e.by === player) {
      g.stats.tyresBlown++;
      addScore(200);
      toast(L.toasts.tyreBlownTitle, 'score', v.spec.name + '  +200', v.spec.colors.body, 'tyre');
    }
  });

  bus.on('debrisPunt', (e) => {
    fx.emit('sparks', e.x, e.y, e.z, { count: 9, speed: 5.5, dirY: 0.6 });
    sfx('propSign', clamp(e.speed / 18, 0.35, 0.95), 1.08, e.x, e.z);
    if (g.state === 'racing' && e.vehicle === player) {
      g.stats.debrisPunted++;
      addScore(75);
      addNitro(4);
      toast(L.toasts.debrisPunt, 'score', '+75', null, 'punt');
    }
  });

  bus.on('scrape', (e) => {
    fx.emit('sparks', e.x, e.y, e.z, { count: 3, speed: 2 + e.speed * 0.15, dirY: 0.4 });
    if (g.scrapeCd <= 0) {
      g.scrapeCd = 0.14;
      sfx('scrape', clamp(e.speed / 25, 0.2, 0.8), 1, e.x, e.z);
    }
  });

  bus.on('land', (e) => {
    const v = e.vehicle;
    const wet = v.surface === 'puddle' || v.surface === 'wetAsphalt' || v.surface === 'wetConcrete';
    const kind = wet ? 'water' : v.surface === 'grass' ? 'grass' : (v.surface === 'dirt' || v.surface === 'gravel') ? 'dirt' : 'dust';
    fx.emit(kind, v.pos[0], v.pos[1] + 0.15, v.pos[2], { count: clamp(Math.round(e.speed * 1.4), 4, 16), speed: 2 + e.speed * 0.2, spread: 1 });
    sfx('land', clamp(e.speed / 10, 0.3, 1.2), 1, v.pos[0], v.pos[2]);
    if (v !== player) return;
    fx.shake(clamp(e.speed / 22, 0.1, 0.6));
    if (g.state === 'racing' && e.airTime >= 0.8) {
      const got = addTime(e.airTime * RULES.time.airPerSec, 'air');
      const pts = Math.round(e.airTime * RULES.score.airPerSec);
      addScore(pts);
      g.stats.airTime += e.airTime;
      toast(L.toasts.airTime, got > 0 ? 'time' : 'score', fmtStr(L.toasts.aloft, { sec: e.airTime.toFixed(1) }) + '   +' + (got > 0 ? got.toFixed(1) + ' s' : fmt(pts)));
      sfx('timeBonus');
    }
  });

  bus.on('wreck', (e) => {
    const v = e.vehicle;
    fx.emit('explosion', v.pos[0], v.pos[1] + 0.8, v.pos[2], { color: bodyColor[vehicles.indexOf(v)] || null });
    sfx('carWrecked', 1.2, 1, v.pos[0], v.pos[2]);
    fx.shake(v === player ? 1 : 0.5);
    if (g.state !== 'racing') return;
    if (v === player) {
      if (isSandbox) {
        sandboxRebuildT = 1.1;
        toast(L.toasts.sandboxRebuildTitle, 'power', L.toasts.sandboxRebuildSub, '#5be36b', 'recover');
        return;
      }
      requestEnd(false, 'wrecked');
      return;
    }
    const rIdx = rivals.indexOf(v);
    if (isWaveMode && rIdx >= 0) rivalRespawn[rIdx] = isSandbox ? 7.0 : 8.5;
    g.stats.rivals++;
    if (g.elapsed - lastPlayerHit[rIdx] < 6) {
      g.stats.rivalsByPlayer++;
      addScore(RULES.score.rivalWreck);
      const sec = isEndless ? 16 : RULES.time.rivalWreck;
      const got = addTime(sec, 'rival');
      toast(fmtStr(L.toasts.writtenOff, { name: v.spec.name }), 'power', (got > 0 ? '+' + got + ' s   ' : '') + '+' + fmt(RULES.score.rivalWreck), v.spec.colors.body, 'wreck');
    } else {
      toast(fmtStr(L.toasts.wroteItselfOff, { name: v.spec.name }), 'info', L.toasts.wroteItselfSub, null, 'wreck');
    }
    if (rivalsLeft() === 0) {
      if (isWaveMode) {
        g.wave++;
        addScore(2500);
        toast(fmtStr(L.toasts.fleetWipe, { wave: g.wave }), 'power', L.toasts.fleetWipeSub, '#ffc61a', 'wave');
        sfx('lap');
        for (let i = 0; i < rivals.length; i++) if (rivalRespawn[i] > 1.8) rivalRespawn[i] = 1.2 + i * 0.45;
      } else {
        requestEnd(true, 'rivals');
      }
    }
  });

  /** Trigger a full 40-dummy wave respawn immediately with zero linger vacuum. */
  function triggerDummyWaveClear() {
    g.waveDummyHits = 0;
    g.wave++;
    addScore(3000);
    respawnGoneDummies(dummies, world, player.pos[0], player.pos[2], { forceAll: true });
    toast(fmtStr(L.toasts.allDummies, { wave: g.wave }), 'power', L.toasts.allDummiesSub, '#3bdacf', 'wave');
    sfx('lap');
  }

  bus.on('dummyHit', (e) => {
    const cv = e.vehicle;
    fx.emit('foam', e.x, e.y + 0.9, e.z, { count: e.first ? 12 : 5, speed: 2 + e.speed * 0.15, vx: cv.vel[0] * 0.35, vz: cv.vel[2] * 0.35 });
    if (e.first) fx.emit('bolts', e.x, e.y + 0.9, e.z, { count: 4, speed: 3 + e.speed * 0.2, vx: cv.vel[0] * 0.4, vz: cv.vel[2] * 0.4 });
    const scored = cv === player && e.first && g.state === 'racing';
    if (!scored) {
      sfx('dummyHit', cv === player ? 0.8 : 0.6, 0.94 + rng.next() * 0.12, e.x, e.z);
    } else {
      const c = g.combo;
      c.count = c.timer > 0 ? c.count + 1 : 1;
      c.timer = isEndless ? 3.6 : RULES.comboWindow;
      if (c.count > g.stats.bestCombo) g.stats.bestCombo = c.count;
      const pts = RULES.score.dummy * c.count;
      const baseT = isEndless ? 2.8 + 0.65 * (c.count - 1) : RULES.time.dummy + RULES.time.comboStep * (c.count - 1);
      const t = Math.min(isEndless ? 7.5 : 6, baseT);
      addScore(pts);
      const got = addTime(t, 'dummy');
      addNitro(RULES.nitro.gainDummy);
      g.stats.dummies++;
      sfx('dummyHit', 1, 0.94 + rng.next() * 0.12);
      const combos = L.toasts.combos;
      if (c.count >= 2) {
        toast(combos[Math.min(c.count - 2, combos.length - 1)], 'combo', 'x' + c.count + '   +' + fmt(pts) + (got > 0 ? '   +' + got.toFixed(1) + ' s' : ''), null, 'combo');
        sfx('dummyCombo', 1, 1 + 0.07 * Math.min(10, c.count - 1));
      } else {
        toast(got > 0 ? '+' + got.toFixed(1) + ' s' : L.toasts.bonk, got > 0 ? 'time' : 'score', L.toasts.bonk + '  +' + pts, null, 'combo');
      }
      fx.shake(0.18);
    }
    if (e.first && g.state === 'racing') {
      if (isWaveMode) {
        g.waveDummyHits++;
        if (g.waveDummyHits >= dummies.total || dummies.remaining === 0) {
          triggerDummyWaveClear();
        }
      } else if (dummies.remaining === 0) {
        requestEnd(true, 'dummies');
      }
    }
  });

  bus.on('propHit', (e) => {
    const def = PROP_TYPES[e.type];
    if (!def) return;
    const cv = e.vehicle;
    if (def.fx && def.fx !== 'none') {
      fx.emit(def.fx, e.x, e.y + 0.4, e.z, { count: e.first ? 8 : 3, speed: 2 + e.speed * 0.2, vx: cv.vel[0] * 0.4, vz: cv.vel[2] * 0.4 });
    }
    sfx(def.sound, clamp(e.speed / 18, 0.3, 1), 0.92 + rng.next() * 0.16, e.x, e.z);
    if (e.first && cv === player && g.state === 'racing') {
      addScore(def.score);
      addNitro(RULES.nitro.gainProp);
      g.stats.props++;
    }
  });

  bus.on('pickup', (e) => {
    if (e.vehicle !== player) return;
    const def = POWERUPS.find((p) => p.id === e.kind);
    if (!def) return;
    fx.emit('pickupBurst', e.pickup.x, e.pickup.y, e.pickup.z, { color: toRgb(def.color), count: 22 });
    sfx('pickup');
    sfx(def.sound);
    if (g.state !== 'racing') return;
    if (def.id === 'nitro') g.nitro = RULES.nitro.max;
    else if (def.id === 'ram') g.power.ram = def.duration;
    else if (def.id === 'magnet') g.power.magnet = def.duration;
    else if (def.id === 'repair') repairVehicle(player, RULES.repairFraction);
    else if (def.id === 'overtime') addTime(def.seconds, 'pickup');
    const pLoc = L.toasts.powerups[def.id] || [def.name, def.hint];
    toast(pLoc[0], 'power', isSandbox && def.id === 'overtime' ? L.toasts.powerups.overtimeSandboxHint : pLoc[1], def.color);
    if (isSandbox && def.id === 'overtime') addScore(1000);
  });

  // ---- rules helpers
  function passGate(gate) {
    const n = gates.length;
    g.stats.gates++;
    g.nextGate = (g.nextGate + 1) % n;
    addNitro(isEndless ? 18 : 6);
    if (gate.index === 0) {
      g.lap++;
      if (!isWaveMode && g.lap >= RULES.laps) { requestEnd(true, 'laps'); return; }
      const got = addTime(RULES.time.lap, 'lap');
      addScore(RULES.score.lap);
      const last = !isWaveMode && g.lap === RULES.laps - 1;
      const lapTitle = isWaveMode
        ? fmtStr(L.toasts.lapComplete, { lap: g.lap })
        : (last ? L.toasts.finalLap : fmtStr(L.toasts.lapProgress, { lap: g.lap + 1, total: RULES.laps }));
      toast(lapTitle, 'info', got > 0 ? '+' + got.toFixed(1) + ' s' : '+' + fmt(RULES.score.lap), null, 'gate');
      sfx(last ? 'finalLap' : 'lap');
    } else {
      const got = addTime(RULES.time.checkpoint, 'gate');
      addScore(RULES.score.checkpoint);
      toast(got > 0 ? '+' + got.toFixed(1) + ' s' : '+' + RULES.score.checkpoint, got > 0 ? 'time' : 'score', fmtStr(L.toasts.gateProgress, { gate: gate.index, total: n }), null, 'gate');
      sfx('checkpoint');
    }
  }

  function checkGate() {
    const gate = gates[g.nextGate];
    toLocal(gate.x, gate.z, gate.yaw, player.prevPos[0], player.prevPos[2], LA);
    toLocal(gate.x, gate.z, gate.yaw, player.pos[0], player.pos[2], LB);
    if (LA[1] < 0 && LB[1] >= 0) {
      const t = LA[1] / (LA[1] - LB[1]);
      const lx = LA[0] + (LB[0] - LA[0]) * t;
      if (Math.abs(lx) <= gate.halfWidth + 1) passGate(gate);
    }
  }

  /** Tyre marks, blown-rim sparks, spray, localized engine black smoke, dust and exhaust. */
  function vehicleFx(v, acc, dt) {
    const surf = v.surface;
    const paved = surf === 'asphalt' || surf === 'concrete' || surf === 'wetAsphalt' || surf === 'wetConcrete' || surf === 'steelDeck';
    const wet = surf === 'wetAsphalt' || surf === 'wetConcrete' || surf === 'puddle';
    const moving = Math.abs(v.speed) + Math.abs(v.yawRate) * 2;
    for (let i = 0; i < 4; i++) {
      const w = v.wheels[i];
      const key = v.id * 4 + i;
      const isBlown = !!(v.blownTyres && v.blownTyres[i]);
      if (w.onGround && (w.slip > 0.5 || isBlown) && moving > 3) {
        toWorld(v.pos[0], v.pos[2], v.yaw, w.x, w.z, W2);
        const wy = world.heightAt(W2[0], W2[1]);
        if (paved) fx.skid.add(key, W2[0], wy, W2[1], isBlown ? 0.16 : 0.24, clamp01(isBlown ? 0.9 : w.slip * (wet ? 0.65 : 1)));
        else fx.skid.end(key);
        acc.tyre += dt * (3 + w.slip * 9);
        if (acc.tyre >= 1) {
          acc.tyre -= 1;
          if (isBlown) {
            fx.emit('sparks', W2[0], wy + 0.08, W2[1], { count: 2, speed: 3.8, dirY: 0.45 });
          } else if (surf === 'puddle') {
            fx.emit('water', W2[0], wy + 0.15, W2[1], { count: 2, speed: 3 + moving * 0.12, vx: v.vel[0] * 0.22, vz: v.vel[2] * 0.22 });
          } else if (surf === 'steelDeck' && w.slip > 0.72) {
            fx.emit('sparks', W2[0], wy + 0.12, W2[1], { count: 2, speed: 3.5, dirY: 0.45 });
          } else {
            const pKind = wet ? 'water' : paved ? 'tireSmoke' : (surf === 'dirt' || surf === 'gravel') ? 'dirt' : 'grass';
            fx.emit(pKind, W2[0], wy + 0.15, W2[1], { count: 1, vx: v.vel[0] * 0.2, vz: v.vel[2] * 0.2 });
          }
        }
      } else {
        fx.skid.end(key);
      }
    }
    const absSpd = Math.abs(v.speed);
    if (surf === 'puddle' && v.onGround && absSpd > 5) {
      acc.spray += dt * 16;
      if (acc.spray >= 1) {
        acc.spray -= 1;
        toWorld(v.pos[0], v.pos[2], v.yaw, 0, -v.spec.halfLength * 0.75, W2);
        fx.emit('water', W2[0], v.pos[1] + 0.18, W2[1], { count: 2, speed: 2.6 + absSpd * 0.12, vx: v.vel[0] * 0.25, vz: v.vel[2] * 0.25 });
      }
    } else if (wet && v.onGround && absSpd > 14) {
      acc.spray += dt * 8;
      if (acc.spray >= 1) {
        acc.spray -= 1;
        toWorld(v.pos[0], v.pos[2], v.yaw, 0, -v.spec.halfLength * 0.8, W2);
        fx.emit('water', W2[0], v.pos[1] + 0.16, W2[1], { count: 1, vx: v.vel[0] * 0.25, vz: v.vel[2] * 0.25 });
      }
    } else if (!paved && !wet && v.onGround && absSpd > 10) {
      acc.dust += dt * 12;
      if (acc.dust >= 1) {
        acc.dust -= 1;
        toWorld(v.pos[0], v.pos[2], v.yaw, 0, -v.spec.halfLength * 0.8, W2);
        fx.emit('dust', W2[0], v.pos[1] + 0.2, W2[1], { count: 1, vx: v.vel[0] * 0.25, vz: v.vel[2] * 0.25 });
      }
    }
    const dmg = 1 - v.hp / v.maxHp;
    const engDmg = v.zones ? v.zones.engine : 0;
    if (v.wrecked || engDmg >= 0.35 || dmg > 0.5) {
      const black = v.wrecked || engDmg >= 0.42;
      acc.smoke += dt * (v.wrecked ? 9.5 : black ? 3.5 + engDmg * 6.5 : 2 + dmg * 5);
      if (acc.smoke >= 1) {
        acc.smoke -= 1;
        toWorld(v.pos[0], v.pos[2], v.yaw, 0, engineLocalZ(v), W2);
        const y = v.pos[1] + v.spec.height * 0.58;
        fx.emit(black ? 'blackSmoke' : 'smoke', W2[0], y, W2[1], { count: 1, vx: v.vel[0] * 0.3, vz: v.vel[2] * 0.3 });
        if (v.wrecked && rng.next() < 0.5) fx.emit('fire', W2[0], y - 0.1, W2[1], { count: 1 });
      }
    }
    if (v.boosting) {
      toWorld(v.pos[0], v.pos[2], v.yaw, 0, -v.spec.halfLength, W2);
      fx.emit('nitro', W2[0], v.pos[1] + 0.4, W2[1], {
        count: 2, dirX: -Math.sin(v.yaw), dirY: 0.05, dirZ: -Math.cos(v.yaw), vx: v.vel[0] * 0.6, vz: v.vel[2] * 0.6,
      });
    }
  }

  const aiCtx = { world, player, vehicles, time: 0 };
  const magnet = { x: 0, z: 0, radius: PICKUP.magnetRadius };
  const simCtx = { world, vehicles, player, bus, time: 0, magnet: null };

  /** One fixed simulation step. */
  g.step = function step(dt) {
    const racing = g.state === 'racing';

    // 1. controls
    const pc = player.controls;
    if (racing) {
      const inp = g.input;
      pc.steer = clamp(inp.steer, -1, 1);
      pc.throttle = clamp(inp.throttle - inp.brake, -1, 1);
      pc.handbrake = !!inp.handbrake;
      pc.boost = !!inp.boost;
    } else {
      pc.steer = 0; pc.throttle = 0; pc.handbrake = true; pc.boost = false;
    }
    const boosting = racing && pc.boost && g.nitro > 0 && !player.wrecked;
    if (boosting && !player.boosting) sfx('nitro', 0.7);
    player.boosting = boosting;
    if (boosting) g.nitro = Math.max(0, g.nitro - RULES.nitro.drainPerSec * dt);
    player.ramPlate = g.power.ram > 0;

    aiCtx.player = g.attract ? ghost : player;
    aiCtx.time = g.elapsed;
    if (g.state === 'countdown' || g.state === 'won' || g.state === 'lost') {
      for (let i = 0; i < rivals.length; i++) {
        const c = rivals[i].controls;
        c.steer = 0; c.throttle = 0; c.handbrake = true; c.boost = false;
      }
    } else {
      for (let i = 0; i < drivers.length; i++) stepDriver(drivers[i], aiCtx, dt);
    }
    if (g.attract) for (let i = 0; i < vehicles.length; i++) vehicles[i].hp = vehicles[i].maxHp;

    // 2. integrate
    for (let i = 0; i < vehicles.length; i++) stepVehicle(vehicles[i], world, dt);

    // 3. collisions
    for (let i = 0; i < vehicles.length; i++) {
      for (let j = i + 1; j < vehicles.length; j++) collideVehiclePair(vehicles[i], vehicles[j], bus);
    }
    for (let i = 0; i < vehicles.length; i++) collideVehicleWorld(vehicles[i], world, bus);

    // 4. inhabitants & collidable bodywork debris
    simCtx.time = g.elapsed;
    if (g.power.magnet > 0) {
      magnet.x = player.pos[0]; magnet.z = player.pos[2];
      simCtx.magnet = magnet;
    } else {
      simCtx.magnet = null;
    }
    stepDummies(dummies, simCtx, dt);
    stepProps(props, simCtx, dt);
    stepPickups(pickups, simCtx, dt);
    stepDebris(debris, world, vehicles, bus, dt);

    // 5. rules
    if (g.recoverCd > 0) g.recoverCd -= dt;
    if (g.scrapeCd > 0) g.scrapeCd -= dt;
    if (g.state === 'countdown') {
      g.countdown -= dt;
      const label = Math.ceil(g.countdown);
      if (g.countdown <= 0) {
        g.state = 'racing';
        countEvt.label = L.toasts.go;
        bus.emit('countdown', countEvt);
        sfx('go');
      } else if (label !== g.countdownShown && label <= 3) {
        g.countdownShown = label;
        countEvt.label = String(label);
        bus.emit('countdown', countEvt);
        sfx('countdown');
      }
    } else if (racing && pendingEnd) {
      finish(pendingEnd.won, pendingEnd.outcome);
      pendingEnd = null;
    } else if (racing) {
      g.elapsed += dt;
      if (isSandbox) {
        g.clock = g.elapsed;
        if (sandboxRebuildT > 0) {
          sandboxRebuildT -= dt;
          if (sandboxRebuildT <= 0) {
            restoreVehicle(player);
            resetVehicle(player, world, player.pos[0], player.pos[2], player.yaw);
            fx.emit('pickupBurst', player.pos[0], player.pos[1] + 0.9, player.pos[2], { color: [0.36, 0.9, 0.45], count: 20 });
            sfx('repair');
          }
        }
      } else {
        g.clock -= dt;
      }
      checkGate();

      if (isWaveMode) {
        for (let i = 0; i < rivals.length; i++) {
          if (rivals[i].wrecked && rivalRespawn[i] > 0) {
            rivalRespawn[i] -= dt;
            if (rivalRespawn[i] <= 0) {
              route.nearest(player.pos[0], player.pos[2], -1, NEAR);
              const offsetS = route.length * (0.38 + (i % 3) * 0.11);
              route.pointAt(NEAR.s + offsetS, SPAWN_PT);
              const rv = rivals[i];
              const rYaw = rv.spec.ai && rv.spec.ai.style === 'wrongway' ? SPAWN_PT.yaw + Math.PI : SPAWN_PT.yaw;
              restoreVehicle(rv);
              resetVehicle(rv, world, SPAWN_PT.x, SPAWN_PT.z, rYaw);
              resetDriver(drivers[i]);
              lastPlayerHit[i] = -99;
              fx.emit('pickupBurst', SPAWN_PT.x, rv.pos[1] + 1.0, SPAWN_PT.z, { color: bodyColor[i + 1], count: 16 });
            }
          }
        }
        // Decoupled replenishment: full wave clear happens immediately at 0 remaining / 40 wave hits;
        // background refill only revives decayed 'gone' dummies without resetting waveDummyHits progress!
        if (dummies.remaining === 0) {
          triggerDummyWaveClear();
        } else {
          dummyCheckCd -= dt;
          if (dummyCheckCd <= 0) {
            dummyCheckCd = 3.0;
            if (dummies.remaining <= 6) {
              const added = respawnGoneDummies(dummies, world, player.pos[0], player.pos[2], { forceAll: false });
              if (added > 0) {
                toast(L.toasts.dummyReinforce, 'info', fmtStr(L.toasts.dummyReinforceSub, { n: added }), null, 'wave');
              }
            }
          }
        }
      }

      if (g.combo.timer > 0) {
        g.combo.timer -= dt;
        if (g.combo.timer <= 0) {
          if (g.combo.count >= 2) sfx('comboBreak', 0.5);
          g.combo.count = 0;
        }
      }
      if (g.power.ram > 0) g.power.ram -= dt;
      if (g.power.magnet > 0) g.power.magnet -= dt;

      const spd = Math.abs(player.speed);
      if (spd > g.stats.topSpeed) g.stats.topSpeed = spd;
      if (player.onGround && player.slip01 > 0.6 && spd > 9) {
        g.driftT += dt;
        g.stats.driftTime += dt;
        addScore(RULES.score.driftPerSec * dt);
        addNitro(RULES.nitro.gainDriftPerSec * dt);
      } else {
        if (g.driftT > 1.2) toast(L.toasts.drift, 'score', g.driftT.toFixed(1) + ' s  +' + fmt(g.driftT * RULES.score.driftPerSec), null, 'drift');
        g.driftT = 0;
      }
      if (!player.onGround) addNitro(RULES.nitro.gainAirPerSec * dt);

      route.nearest(player.pos[0], player.pos[2], -1, NEAR);
      const hs = Math.hypot(player.vel[0], player.vel[2]);
      const along = hs > 0.1 ? (player.vel[0] * Math.sin(NEAR.yaw) + player.vel[2] * Math.cos(NEAR.yaw)) / hs : 1;
      const wrong = NEAR.dist < NEAR.w + 10 && hs > 6 && along < -0.5;
      g.wrongWayT = wrong ? g.wrongWayT + dt : 0;
      const ww = g.wrongWayT > 1.2;
      if (ww && !g.wrongWay) sfx('wrongWay');
      g.wrongWay = ww;

      if (!isSandbox) {
        if (g.clock <= RULES.lowTime) {
          const whole = Math.ceil(g.clock);
          if (whole !== g.lastTick) {
            g.lastTick = whole;
            if (whole > 0) sfx('timeLow');
          }
        }
        if (g.clock <= 0) {
          g.clock = 0;
          if (isEndless && (g.elapsed >= 55 || g.wave >= 2 || g.stats.rivalsByPlayer >= 1 || g.stats.dummies >= 10)) {
            requestEnd(true, 'endless');
          } else {
            requestEnd(false, 'time');
          }
        }
      }

      const py = player.pos[1];
      if (!(py === py) || py < world.heightAt(player.pos[0], player.pos[2]) - 6) g.recover(true);
      if (pendingEnd) {
        finish(pendingEnd.won, pendingEnd.outcome);
        pendingEnd = null;
      }
    } else if (g.state === 'won' || g.state === 'lost') {
      g.endT += dt;
    }

    // 6. effects
    for (let i = 0; i < vehicles.length; i++) vehicleFx(vehicles[i], vfx[i], dt);
    if (world.weather === 'storm') {
      rainAcc += dt * 26;
      while (rainAcc >= 1) {
        rainAcc -= 1;
        fx.emit('rain', player.pos[0] + player.vel[0] * 0.35, player.pos[1] + 13.5, player.pos[2] + player.vel[2] * 0.35, {
          count: 4, dirX: -0.14, dirY: -1, dirZ: -0.08,
        });
      }
    }
    fx.step(dt, world);
  };

  /** Put the player back on the Loop, upright and stopped. Costs clock time unless `free` or Sandbox. */
  g.recover = function recover(free = false) {
    if (g.state !== 'racing') return false;
    if (!free && !isSandbox && g.recoverCd > 0) return false;
    const x = player.pos[0], z = player.pos[2];
    route.nearest(x === x ? x : 0, z === z ? z : 0, -1, NEAR);
    resetVehicle(player, world, NEAR.x, NEAR.z, NEAR.yaw);
    g.recoverCd = isSandbox ? 0.4 : 1.5;
    g.driftT = 0;
    if (!free) {
      if (isSandbox) {
        toast(L.toasts.backOnTrack, 'info', L.toasts.sandboxFreeReset, null, 'recover');
      } else {
        const cost = Math.max(0, Math.min(RULES.cost.recover, g.clock - 0.3));
        g.clock -= cost;
        toast(L.toasts.backOnTrack, 'warn', '-' + cost.toFixed(1) + ' s', null, 'recover');
      }
    }
    sfx('recover');
    return true;
  };

  /** Spend clock time on a quick repair (free full rebuild in Sandbox). */
  g.repair = function repair() {
    if (g.state !== 'racing' || player.wrecked) return false;
    const needsWork = player.hp < player.maxHp - 0.5 || player.zones.engine > 0.05
      || (player.blownCount > 0)
      || player.detached.frontBumper || player.detached.rearBumper
      || player.detached.leftDoor || player.detached.rightDoor;
    if (!needsWork) return false;
    if (isSandbox) {
      restoreVehicle(player);
      toast(L.toasts.fullRebuild, 'power', L.toasts.fullRebuildSub, '#5be36b', 'recover');
      sfx('repair');
      return true;
    }
    if (g.clock <= RULES.cost.repair + 2) {
      toast(L.toasts.noTimeRepair, 'warn');
      return false;
    }
    repairVehicle(player, RULES.repairFraction);
    g.clock -= RULES.cost.repair;
    toast(L.toasts.patchedUp, 'warn', '-' + RULES.cost.repair + ' s', null, 'recover');
    sfx('repair');
    return true;
  };

  /** Voluntarily settle a Sandbox or Endless Overtime shift while actively racing. */
  g.endSession = function endSession() {
    if (g.state !== 'racing') return false;
    finish(true, isSandbox ? 'sandbox' : isEndless ? 'endless' : 'laps');
    return true;
  };

  g.horn = function horn() { sfx('horn', 0.9); };

  // ---- read models for the page (objects reused between calls)
  const comboHud = { count: 0, t01: 0, name: '' };
  const ramDef = POWERUPS.find((p) => p.id === 'ram');
  const magnetDef = POWERUPS.find((p) => p.id === 'magnet');
  const ramHud = { id: 'ram', name: ramDef.name, t01: 0, color: ramDef.color };
  const magnetHud = { id: 'magnet', name: magnetDef.name, t01: 0, color: magnetDef.color };
  const hud = {
    mode: g.mode, modeTag: '', hasClock: modeDef.hasClock, wave: 1,
    mapId: world.mapId || 'bashwell',
    mapShort: world.mapDef ? world.mapDef.short : 'BASHWELL',
    time: 0, timeLow: false, score: 0, lap: 1, lapsDone: 0, laps: RULES.laps, gate: 0, gates: gates.length,
    dummiesLeft: 0, dummiesTotal: dummies.total, rivalsLeft: 0, rivalsTotal: rivals.length,
    speedKmh: 0, damage01: 0, engineDamage01: 0, partsMissing: 0, blownCount: 0, surface: 'asphalt',
    nitro01: 0, boosting: false, combo: null, powerups: [], wrongWay: false,
    rivals: rivals.map((v) => ({ name: v.spec.name, unit: v.spec.unit, hp01: 1, wrecked: false, color: v.spec.colors.body })),
  };

  /** HUD numbers for ui.setHud(). */
  g.hud = function () {
    const mLoc = L.modes[g.mode] || L.modes.standard;
    const mpLoc = L.maps[world.mapId] || L.maps.bashwell;
    hud.mode = g.mode;
    hud.modeTag = mLoc.tag;
    hud.hasClock = modeDef.hasClock;
    hud.wave = g.wave;
    hud.mapId = world.mapId || 'bashwell';
    hud.mapShort = mpLoc.short;
    hud.time = Math.max(0, g.clock);
    hud.timeLow = !isSandbox && g.state === 'racing' && g.clock <= RULES.lowTime;
    hud.score = Math.round(g.score);
    if (isWaveMode) {
      hud.lap = g.lap + 1;
      hud.laps = Math.max(RULES.laps, g.lap + 1);
      hud.lapsDone = g.lap;
      hud.dummiesLeft = Math.max(0, dummies.total - g.waveDummyHits);
    } else {
      hud.lap = Math.min(RULES.laps, g.lap + 1);
      hud.laps = RULES.laps;
      hud.lapsDone = Math.min(RULES.laps, g.lap);
      hud.dummiesLeft = dummies.remaining;
    }
    hud.gate = g.nextGate === 0 ? gates.length - 1 : g.nextGate - 1;
    hud.rivalsLeft = rivalsLeft();
    hud.speedKmh = Math.round(Math.abs(player.speed) * 3.6);
    hud.damage01 = clamp01(1 - player.hp / player.maxHp);
    hud.engineDamage01 = clamp01(player.zones.engine);
    hud.partsMissing = (player.detached.frontBumper ? 1 : 0) + (player.detached.rearBumper ? 1 : 0)
      + (player.detached.leftDoor ? 1 : 0) + (player.detached.rightDoor ? 1 : 0);
    hud.blownCount = player.blownCount || 0;
    hud.surface = player.surface;
    hud.nitro01 = clamp01(g.nitro / RULES.nitro.max);
    hud.boosting = !!player.boosting;
    if (g.combo.count >= 2 && g.combo.timer > 0) {
      const cWin = isEndless ? 3.6 : RULES.comboWindow;
      const combos = L.toasts.combos;
      comboHud.count = g.combo.count;
      comboHud.t01 = clamp01(g.combo.timer / cWin);
      comboHud.name = combos[Math.min(g.combo.count - 2, combos.length - 1)];
      hud.combo = comboHud;
    } else {
      hud.combo = null;
    }
    hud.powerups.length = 0;
    if (g.power.ram > 0) {
      ramHud.name = L.toasts.powerups.ram[0];
      ramHud.t01 = clamp01(g.power.ram / ramDef.duration);
      hud.powerups.push(ramHud);
    }
    if (g.power.magnet > 0) {
      magnetHud.name = L.toasts.powerups.magnet[0];
      magnetHud.t01 = clamp01(g.power.magnet / magnetDef.duration);
      hud.powerups.push(magnetHud);
    }
    hud.wrongWay = g.wrongWay;
    for (let i = 0; i < rivals.length; i++) {
      hud.rivals[i].hp01 = clamp01(rivals[i].hp / rivals[i].maxHp);
      hud.rivals[i].wrecked = !!rivals[i].wrecked;
    }
    return hud;
  };

  const mapPlayer = { x: 0, z: 0, yaw: 0 };
  const mapRivals = rivals.map((v) => ({ x: 0, z: 0, wrecked: false, color: v.spec.colors.body }));
  const dummyPool = dummies.items.map(() => ({ x: 0, z: 0 }));
  const pickupPool = pickups.items.map(() => ({ x: 0, z: 0 }));
  const mapState = { world, player: mapPlayer, rivals: mapRivals, dummies: [], pickups: [], nextGate: null };

  /** Positions for the minimap. */
  g.mapState = function () {
    mapPlayer.x = player.pos[0]; mapPlayer.z = player.pos[2]; mapPlayer.yaw = player.yaw;
    for (let i = 0; i < rivals.length; i++) {
      mapRivals[i].x = rivals[i].pos[0]; mapRivals[i].z = rivals[i].pos[2]; mapRivals[i].wrecked = !!rivals[i].wrecked;
    }
    let n = 0;
    for (let i = 0; i < dummies.items.length; i++) {
      const d = dummies.items[i];
      if (!d.alive) continue;
      const o = dummyPool[n++];
      o.x = d.x; o.z = d.z;
      mapState.dummies[n - 1] = o;
    }
    mapState.dummies.length = n;
    n = 0;
    for (let i = 0; i < pickups.items.length; i++) {
      const p = pickups.items[i];
      if (!p.active) continue;
      const o = pickupPool[n++];
      o.x = p.x; o.z = p.z;
      mapState.pickups[n - 1] = o;
    }
    mapState.pickups.length = n;
    mapState.nextGate = g.state === 'racing' || g.state === 'countdown' ? gates[g.nextGate] : null;
    return mapState;
  };

  /** Data for the results screen (localized via current g.lang). */
  g.results = function () {
    const R = L.results;
    const rows = R.rows;
    const mLoc = L.modes[g.mode] || L.modes.standard;
    const mpLoc = L.maps[world.mapId] || L.maps.bashwell;
    const cLoc = L.cars[baseSpec.id] || { name: baseSpec.name };
    const st = g.stats;
    const knocked = dummies.total - dummies.remaining;
    const wrecked = rivals.length - rivalsLeft();
    const finalScore = Math.round(g.score);
    const creditsEarned = Math.max(CAREER.minShiftCredits, Math.round(finalScore * CAREER.scoreToCredits));
    const stats = [
      { label: rows.mode, value: mLoc.name },
      { label: rows.map, value: mpLoc.name },
      { label: rows.time, value: clockText(g.elapsed) },
      isWaveMode
        ? { label: rows.waves, value: fmtStr(rows.wavesValue, { wave: g.wave, laps: g.lap }) }
        : { label: rows.laps, value: Math.min(RULES.laps, g.lap) + ' / ' + RULES.laps },
      {
        label: rows.rivals,
        value: isWaveMode
          ? st.rivals + (st.rivals > 0 ? fmtStr(rows.byYou, { n: st.rivalsByPlayer }) : '')
          : wrecked + ' / ' + rivals.length + (st.rivalsByPlayer < wrecked ? fmtStr(rows.byYou, { n: st.rivalsByPlayer }) : ''),
      },
      {
        label: rows.dummies,
        value: isWaveMode
          ? String(st.dummies)
          : knocked + ' / ' + dummies.total + (st.dummies < knocked ? fmtStr(rows.byYou, { n: st.dummies }) : ''),
      },
      { label: rows.combo, value: st.bestCombo >= 2 ? 'x' + st.bestCombo : '-' },
      { label: rows.panels, value: String(st.partsTorn) },
      { label: rows.tyres, value: String(st.tyresBlown) },
      { label: rows.debris, value: String(st.debrisPunted) },
      { label: rows.speed, value: Math.round(st.topSpeed * 3.6) + ' km/h' },
      { label: rows.air, value: st.airTime.toFixed(1) + ' s' },
    ];
    if (g.won && !isWaveMode) {
      stats.push({ label: rows.clockBonus, value: '+' + fmt(g.bonusClock) });
      stats.push({ label: rows.goalBonus, value: '+' + fmt(g.bonusGoal) });
    }
    return {
      won: g.won,
      outcome: g.outcome,
      mode: g.mode,
      modeName: mLoc.name,
      mapId: world.mapId || 'bashwell',
      mapName: mpLoc.name,
      title: (g.won ? R.winTitles[g.outcome] : R.loseTitles[g.outcome]) || (g.won ? R.shiftCleared : R.shiftOver),
      sub: R.outcomeSubs[g.outcome] || '',
      score: finalScore,
      creditsEarned,
      carName: cLoc.name,
      stats,
    };
  };

  g.dispose = function () { bus.clear(); };

  return g;
}
