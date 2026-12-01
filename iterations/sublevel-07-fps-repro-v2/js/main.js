import {
  PI, clamp, lerp, sstep, damp,
  RX, RX2, RZ, RH, HOLES, HOLES_Z2, CAMP_WAVES, TACTICAL_MODS,
  STORE_CFG, STORE_REC, sanitizeCfg, sanitizeRec, rankFor, updateRunRecords,
  FIXED_DT, FixedStepper,
} from './config.js';
import {
  THREE, V3, GPU, SOFT, PR, URLP, R, rr, vn,
  scene, camera, renderer, gl, canvas, noAO,
  Q, FU, bloom, gtao, film, floorMat,
  resize, applyScale, applyQuality, renderFrame, bakeEnv,
} from './engine.js';
import { t, setLang } from './i18n.js';
import {
  audioState, initAudio, syncAudioGain, suspendAudio, resumeAudio, play, updateListener, audioTest,
} from './audio.js';
import {
  colliders, doorState, setBlastDoor, setLiftDoor, resetPressTanks, pressTanks,
  fanSpot, fanSpot2, flood, cone, cone2, tubeLights, z2Lights, dust, updateWorld,
} from './world.js';
import {
  puffs, decals, shells, debris, tracers,
  boltGeo, boltMat, glowMatB, drones, breachers, bosses, bolts,
  puff, resetFxPools, updateFxPools,
  spawnDrone, spawnBreacher, spawnBoss, removeDrone, removeBreacher, clearAllEntities,
  explodeDrone, explodeBreacher, updateEnemies,
} from './entities.js';
import {
  gun, vk9Grp, sg12Grp, sgPumpGrp, magGrp, leftHandGrp, muzzleFlash, lensMat, SIGHT_Y,
  WEAPONS, WP, curWep, applyWeaponMods, resetWeapons, switchWeapon, startReload, fireWeapon, updateWeapons, drawAmmoScreen,
} from './weapons.js';
import {
  hud, fmtTime, banner, clearHudOverlays, feed, showPlErr, triggerHitMarker, updateHitMarker,
  pips, hudScore, hudAmmo, hudHp, updateBossHud, renderModBadges, syncVolumeUI, refreshMenuRecord,
  applyI18nToDOM, showWaveCard, openModPickerUI, closeModPickerUI,
} from './ui.js';

/* ───────────────────────── Persistent Config & Records (Sanitized) ───────────────────────── */
let rawCfg = null, rawRec = null;
try { rawCfg = JSON.parse(localStorage.getItem(STORE_CFG) || 'null'); } catch (e) {}
try { rawRec = JSON.parse(localStorage.getItem(STORE_REC) || 'null'); } catch (e) {}
export const CFG = sanitizeCfg(rawCfg);
export const REC = sanitizeRec(rawRec);

function saveCfg() { try { localStorage.setItem(STORE_CFG, JSON.stringify(CFG)); } catch (e) {} }
function saveRec() { try { localStorage.setItem(STORE_REC, JSON.stringify(REC)); } catch (e) {} }

setLang(CFG.lang);
audioState.vol = CFG.vol;
audioState.muted = CFG.vol <= 0;

Q.level = URLP.has('q') ? clamp(parseInt(URLP.get('q'), 10) || 0, 0, 2) : CFG.gfx;
addEventListener('resize', resize);
resize();
applyQuality(lvl => { CFG.gfx = lvl; saveCfg(); });

/* ───────────────────────── Player, Game & Mod State ───────────────────────── */
const P = {
  pos: new V3(-9.5, 0, 5.6), vel: new V3(), yaw: -PI / 2 - 0.35, pitch: -0.03,
  ground: true, hp: 100, lastHurt: -99, bobT: 0, bob: 0, shake: 0,
  recP: 0, recY: 0, lean: 0, dip: 0, stepT: 0, slideT: 0, slideCD: 0, slideDX: 0, slideDZ: 0, deadT: 0,
};
const G = {
  mode: CFG.mode, winT: 0, wave: 0, toSpawnD: 0, toSpawnB: 0, toSpawnBoss: 0, spawnT: 0,
  inter: 0, breachWait: 0, active: false,
  kills: 0, shots: 0, hits: 0, crits: 0, score: 0, time: 0, waveSize: 0, killed: 0,
  wStart: 0, wShots: 0, wHits: 0, wCrits: 0, wDmg: 0, totalDmg: 0, zone2Entered: false,
  trkVK: 0, trkSG: 0,
  mods: { empChain: 0, fastPump: 0, slideBoost: 0, apCore: 0, cryoSiphon: 0, overCap: 0 },
};

let state = 'menu';
let pauseReasonKey = 'paused_sub';
let locked = false, plBlocked = false, lastMX = null, lastMY = null;
let modPickerOpen = false, modChoices = [];
const keys = {};
let mdx = 0, mdy = 0, mouseL = false, mouseR = false;
let touchMoveX = 0, touchMoveZ = 0;

export const stepper = new FixedStepper(FIXED_DT, 0.1);
const addShake = amt => { P.shake = Math.min(1, P.shake + amt); };

/* ───────────────────────── Core Combat & Wave Callbacks ───────────────────────── */
function awardKill(feedKey, crit, customPts = 0) {
  G.kills++; G.killed++; pips(G.waveSize, G.killed);
  const pts = customPts || (crit ? 180 : 110);
  G.score += pts; hudScore(G.score);
  if (G.mods.cryoSiphon > 0 && P.hp > 0 && P.hp < 100) {
    P.hp = Math.min(100, P.hp + 9 * G.mods.cryoSiphon);
    hudHp(P.hp);
  }
  feed(`${t(feedKey)}  +${pts}`);
}

function hurt(dmg, from) {
  if (state !== 'playing') return;
  P.hp -= dmg; G.wDmg += dmg; G.totalDmg += dmg; P.lastHurt = stepper.time;
  film.uniforms.uDamage.value = Math.min(1, film.uniforms.uDamage.value + 0.55);
  addShake(0.45); play('hurt'); hudHp(P.hp);
  const a = Math.atan2(from.x - P.pos.x, from.z - P.pos.z), rel = P.yaw + PI - a;
  const e = document.createElement('i');
  e.style.transform = `rotate(${rel}rad)`; e.style.opacity = 1; e.style.transition = 'opacity 1.1s';
  hud.dmg.appendChild(e);
  requestAnimationFrame(() => requestAnimationFrame(() => { e.style.opacity = 0; }));
  setTimeout(() => e.remove(), 1200);
  if (P.hp <= 0) {
    state = 'dead'; P.deadT = 0; gun.visible = false;
    setTimeout(() => endScreen(false), 1900);
  }
}

function settleWave() {
  const wt = Math.max(0.5, G.time - G.wStart), par = 16 + G.waveSize * 3.2;
  const acc = G.wShots ? Math.min(100, Math.round((G.wHits / G.wShots) * 100)) : 0;
  const crit = G.wHits ? Math.min(100, Math.round((G.wCrits / G.wHits) * 100)) : 0;
  const rank = rankFor(acc, crit, wt, par, G.wDmg);
  const bonus = Math.round(400 * G.wave + Math.max(0, (par - wt) * 35) + acc * 5 + crit * 7 + (G.wDmg === 0 ? 250 : 0));
  G.score += bonus; hudScore(G.score);
  const sk = `${G.mode}_w${G.wave}`, prevBest = REC.splits[sk];
  const isPB = prevBest === undefined || wt < prevBest;
  if (isPB) { REC.splits[sk] = +wt.toFixed(2); saveRec(); }
  showWaveCard({ wave: G.wave, rank, bonus, wt, acc, crit, flawless: G.wDmg === 0, isPB, prevBest });
}

function triggerModDraft() {
  modPickerOpen = true;
  mouseL = false; mouseR = false; mdx = 0; mdy = 0;
  if (document.pointerLockElement) document.exitPointerLock();
  const pool = [...TACTICAL_MODS];
  for (let i = pool.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp; }
  modChoices = pool.slice(0, 3);
  openModPickerUI(modChoices, pickModIndex);
}

function pickModIndex(idx) {
  if (!modPickerOpen || !modChoices[idx]) return;
  const mod = modChoices[idx];
  G.mods[mod.id] = (G.mods[mod.id] || 0) + 1;
  applyWeaponMods(G.mods);
  if (mod.id === 'overCap') {
    WEAPONS[0].ammo = WEAPONS[0].magMax;
    WEAPONS[1].ammo = WEAPONS[1].magMax;
  }
  modPickerOpen = false;
  closeModPickerUI();
  play('modPick');
  renderModBadges(G.mods);
  hudAmmo();
  feed(t('feed_mod', { name: t(`mod_${mod.id}_n`) }));
  stepper.reset();
  if (!plBlocked) lock();
}

function resetGame() {
  clearAllEntities();
  resetFxPools();
  resetPressTanks();
  resetWeapons();
  clearHudOverlays(true);
  closeModPickerUI();
  modPickerOpen = false;

  P.pos.set(-9.5, 0, 5.6); P.vel.set(0, 0, 0); P.yaw = -PI / 2 - 0.35; P.pitch = -0.03;
  P.hp = 100; P.lastHurt = -99; P.shake = 0; P.recP = 0; P.recY = 0; P.ground = true;
  P.slideT = 0; P.slideCD = 0;

  G.mode = CFG.mode;
  Object.assign(G, {
    winT: 0, wave: 0, toSpawnD: 0, toSpawnB: 0, toSpawnBoss: 0, spawnT: 0,
    inter: 2.0, breachWait: 0, active: false,
    kills: 0, shots: 0, hits: 0, crits: 0, score: 0, time: 0, waveSize: 0, killed: 0,
    wStart: 0, wShots: 0, wHits: 0, wCrits: 0, wDmg: 0, totalDmg: 0, zone2Entered: false,
    trkVK: 0, trkSG: 0,
    mods: { empChain: 0, fastPump: 0, slideBoost: 0, apCore: 0, cryoSiphon: 0, overCap: 0 },
  });
  stepper.time = 0; stepper.reset();
  setBlastDoor(G.mode === 'endless', true);
  setLiftDoor(false, true);
  film.uniforms.uDamage.value = 0; film.uniforms.uLow.value = 0;
  gun.visible = true;
  hud.wv.textContent = t('stand_by');
  hud.zoneTag.textContent = t('z_substation');
  hud._zt = '';
  updateBossHud(bosses);
  renderModBadges(G.mods);
  pips(0, 0); hudAmmo(); hudHp(P.hp); hudScore(0);
}

/* ───────────────────────── State Transitions (Pause / Lock / EndScreen) ───────────────────────── */
function lock() {
  if (plBlocked) return; // Phase 1.6 Fix: never spam requestPointerLock once blocked!
  try {
    const p = canvas.requestPointerLock();
    if (p && p.catch) p.catch(() => { plBlocked = true; showPlErr(t('plerr_fallback')); });
  } catch (e) {
    plBlocked = true; showPlErr(t('plerr_fallback'));
  }
}

function startGame() {
  initAudio(false); resetGame();
  state = 'playing'; plBlocked = false; mdx = mdy = 0;
  syncAudioGain(false);
  hud.menu.classList.remove('paused'); hud.menu.classList.add('hide');
  hud.modes.style.display = 'none'; hud.abortBtn.style.display = 'none';
  hud.root.classList.add('on');
  banner(
    t(G.mode === 'endless' ? 'bn_end_start_h' : 'bn_camp_start_h'),
    t(G.mode === 'endless' ? 'bn_end_start_p' : 'bn_camp_start_p'),
    3000
  );
  lock();
}

function resume() {
  initAudio(false);
  state = 'playing'; mdx = mdy = 0; lastMX = lastMY = null;
  stepper.reset();
  syncAudioGain(false);
  hud.menu.classList.remove('paused'); hud.menu.classList.add('hide');
  lastFrameNow = performance.now();
  lock();
}

// Phase 1.2 Fix: Complete freeze, clear deltas, exit pointer lock, hide banners & blur backdrop!
function pause(reasonKey = 'paused_sub') {
  if (state !== 'playing') return;
  if (modPickerOpen) return;
  state = 'paused';
  pauseReasonKey = reasonKey;
  for (const k in keys) keys[k] = false;
  mouseL = mouseR = false; mdx = mdy = 0; lastMX = lastMY = null;
  WP.pumpSfxT = 0;
  stepper.reset();
  if (document.pointerLockElement) document.exitPointerLock();
  clearHudOverlays(false);
  syncAudioGain(true);
  hud.mt.innerHTML = t('paused_title');
  hud.ms.textContent = t(reasonKey);
  hud.modes.style.display = 'none';
  hud.mstat.style.display = 'none';
  hud.go.textContent = t('resume');
  hud.abortBtn.style.display = 'inline-block';
  refreshMenuRecord(CFG, REC);
  hud.menu.classList.add('paused');
  hud.menu.classList.remove('hide');
}

function toTitleMenu() {
  if (document.pointerLockElement) document.exitPointerLock();
  resetGame();
  state = 'menu';
  syncAudioGain(false);
  hud.root.classList.remove('on');
  hud.menu.classList.remove('paused');
  hud.modes.style.display = 'flex';
  hud.mstat.style.display = 'none';
  hud.abortBtn.style.display = 'none';
  applyI18nToDOM(state, CFG, REC, G, pauseReasonKey, P.pos.x);
  hud.menu.classList.remove('hide');
}

// Phase 1.6 Fix: Pass real totalDmg & mode par time, never let losses or lower ranks corrupt records!
function endScreen(win) {
  state = win ? 'win' : 'over';
  if (document.pointerLockElement) document.exitPointerLock();
  clearHudOverlays(false);
  closeModPickerUI(); modPickerOpen = false;
  syncAudioGain(false);

  const acc = G.shots ? Math.min(100, Math.round((G.hits / G.shots) * 100)) : 0;
  const crit = G.hits ? Math.min(100, Math.round((G.crits / G.hits) * 100)) : 0;
  const { rank, newRec } = updateRunRecords(REC, {
    mode: G.mode, win, score: G.score, time: G.time, wave: G.wave, acc, crit, totalDmg: G.totalDmg,
  });
  saveRec();

  hud.menu.classList.remove('paused');
  hud.modes.style.display = 'flex';
  hud.abortBtn.style.display = 'none';
  hud.mstat.textContent = t('stat_summary', {
    score: G.score.toLocaleString(),
    rank,
    rec: newRec ? t('new_rec_tag') : '',
    kills: G.kills,
    time: fmtTime(G.time),
    acc,
    crit,
  });
  hud.mstat.style.display = 'block';
  applyI18nToDOM(state, CFG, REC, G, pauseReasonKey, P.pos.x);
  hud.menu.classList.remove('hide');
  hud.root.classList.remove('on');
}

/* ───────────────────────── Wave Spawning & Player Movement ───────────────────────── */
function beginNextWave() {
  G.wave++; G.killed = 0; G.wStart = G.time; G.wShots = 0; G.wHits = 0; G.wCrits = 0; G.wDmg = 0;
  if (G.mode === 'campaign') {
    const cfg = CAMP_WAVES[G.wave - 1];
    G.toSpawnD = cfg.d; G.toSpawnB = cfg.b; G.toSpawnBoss = cfg.boss || 0;
    G.waveSize = cfg.d + cfg.b + G.toSpawnBoss;
    hud.wv.innerHTML = t('wave_fmt', { w: G.wave });
    if (G.toSpawnBoss > 0) {
      setLiftDoor(true, false);
      banner(`${t('w5_sub')}`, t('wave_boss_in'), 3200);
    } else {
      banner(`WAVE ${G.wave} · ${t(cfg.key)}`, t('wave_in_fmt', { d: cfg.d, b: cfg.b }), 2800);
    }
  } else {
    resetPressTanks();
    const isBossWave = G.wave % 5 === 0;
    G.toSpawnD = Math.min(8, 2 + Math.ceil(G.wave * 0.75));
    G.toSpawnB = Math.min(8, 1 + Math.floor(G.wave * 0.75));
    G.toSpawnBoss = isBossWave ? 1 : 0;
    if (isBossWave) setLiftDoor(true, false);
    G.waveSize = G.toSpawnD + G.toSpawnB + G.toSpawnBoss;
    hud.wv.innerHTML = t('endless_wave_fmt', { w: G.wave });
    banner(`${t('mode_endless')} · ${G.wave}`, isBossWave ? t('wave_boss_in') : t('endless_in_fmt', { n: G.waveSize }), 2600);
  }
  G.spawnT = 0.25; G.active = true; pips(G.waveSize, 0); play('alarm');
}

function spawnNextHostile() {
  if (G.toSpawnBoss > 0) {
    const hpScale = G.mode === 'endless' ? 1 + (G.wave - 5) * 0.15 : 1;
    spawnBoss(RX2 + 1.8, 0, Math.max(1, hpScale));
    G.toSpawnBoss--;
    return;
  }
  const inZ2 = (G.mode === 'campaign' && G.wave >= 3) || (G.mode === 'endless' && (P.pos.x > 14.2 || R() < 0.5));
  const shafts = inZ2 ? HOLES_Z2 : HOLES;
  if (G.toSpawnD > 0 && (G.toSpawnB === 0 || (G.toSpawnD + G.toSpawnB) % 2 === 1)) {
    const h = shafts[G.toSpawnD % shafts.length];
    spawnDrone(h[0] + rr(-0.35, 0.35), h[1] + rr(-0.35, 0.35));
    G.toSpawnD--;
  } else if (G.toSpawnB > 0) {
    if (G.toSpawnB % 2 === 0) {
      if (inZ2) spawnBreacher(RX2 - 1.15, 0, 5.2 + rr(-0.3, 0.3));
      else spawnBreacher(-RX + 1.15, 0, -0.35 + rr(-0.3, 0.3));
    } else {
      const h = shafts[G.toSpawnB % shafts.length];
      spawnBreacher(h[0] + rr(-0.3, 0.3), 8.2, h[1] + rr(-0.3, 0.3));
    }
    G.toSpawnB--;
  }
}

function triggerSlide() {
  if (!P.ground || P.slideT > 0 || P.slideCD > 0) return;
  const sp = Math.hypot(P.vel.x, P.vel.z);
  if (sp < 2.2) return;
  const boost = 10.5 * (1 + 0.18 * G.mods.slideBoost);
  P.slideDX = (P.vel.x / sp) * boost;
  P.slideDZ = (P.vel.z / sp) * boost;
  P.slideT = 0.42;
  P.slideCD = 1.05;
  play('slide');
}

function movePlayer(dt) {
  P.slideCD = Math.max(0, P.slideCD - dt);
  const f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) + touchMoveZ;
  const s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + touchMoveX;
  const sprint = (keys.ShiftLeft || keys.ShiftRight || touchMoveZ > 0.75) && f > 0.2 && WP.ads < 0.3 && WP.reload <= 0 && !WP.shellReloading;
  const sprintMul = 1 + 0.16 * G.mods.slideBoost;
  const sp = (sprint ? 7.0 * sprintMul : lerp(4.5, 2.5, WP.ads));
  const sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
  let wx = -sy * f + cy * s, wz = -cy * f - sy * s;
  const wl = Math.hypot(wx, wz);
  if (wl > 1e-4) { wx = (wx / Math.max(1, wl)) * sp; wz = (wz / Math.max(1, wl)) * sp; }

  if (P.slideT > 0) {
    P.slideT -= dt;
    const k = P.slideT / 0.42;
    P.vel.x = lerp(wx, P.slideDX, k);
    P.vel.z = lerp(wz, P.slideDZ, k);
  } else {
    const acc = P.ground ? 12 : 2.5;
    P.vel.x = damp(P.vel.x, wx, acc, dt);
    P.vel.z = damp(P.vel.z, wz, acc, dt);
  }

  if (P.ground && keys.Space) { P.vel.y = 5.9; P.ground = false; P.slideT = 0; play('step', null, 0.7); }
  P.vel.y -= 16 * dt;
  const p = P.pos; p.x += P.vel.x * dt; p.z += P.vel.z * dt; p.y += P.vel.y * dt;

  const rad = 0.38;
  for (let it = 0; it < 2; it++) {
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (c[0] >= c[3] || c[4] <= p.y + 0.36 || c[1] >= p.y + 1.75) continue;
      const nx = clamp(p.x, c[0], c[3]), nz_ = clamp(p.z, c[2], c[5]), dx = p.x - nx, dz = p.z - nz_, d2 = dx * dx + dz * dz;
      if (d2 >= rad * rad) continue;
      if (d2 > 1e-8) { const d = Math.sqrt(d2), k = (rad - d) / d; p.x += dx * k; p.z += dz * k; }
      else {
        const l = p.x - c[0], r = c[3] - p.x, n = p.z - c[2], fz = c[5] - p.z, m = Math.min(l, r, n, fz);
        if (m === l) p.x = c[0] - rad; else if (m === r) p.x = c[3] + rad; else if (m === n) p.z = c[2] - rad; else p.z = c[5] + rad;
      }
    }
  }
  let gy = -5;
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    if (c[0] >= c[3] || c[4] > p.y + 0.36) continue;
    if (p.x > c[0] - rad * 0.5 && p.x < c[3] + rad * 0.5 && p.z > c[2] - rad * 0.5 && p.z < c[5] + rad * 0.5 && c[4] > gy) gy = c[4];
  }
  const was = P.ground;
  if (p.y <= gy) {
    if (!was && P.vel.y < -3) { P.dip = Math.min(0.16, -P.vel.y * 0.018); play('land', null, clamp(-P.vel.y / 9, 0.3, 1)); }
    p.y = gy; P.vel.y = 0; P.ground = true;
  } else if (p.y > gy + 0.05) P.ground = false;

  const ceilH = (p.x > 12.6 && p.x < 15.65 && Math.abs(p.z) < 2.68) ? 4.38 : (p.x > RX2 - 0.3 ? 4.45 : RH);
  if (p.y + 1.85 > ceilH && P.vel.y > 0) P.vel.y = 0;

  const hs = Math.hypot(P.vel.x, P.vel.z);
  if (P.ground && hs > 0.8 && P.slideT <= 0) {
    P.bobT += dt * hs * 1.55; P.stepT -= dt * hs;
    if (P.stepT <= 0) { P.stepT = 2.3; play('step', null, sprint ? 0.9 : 0.6); }
  }
  P.bob = damp(P.bob, P.ground && P.slideT <= 0 ? Math.min(1, hs / 4.5) : 0, 8, dt);
  WP.sprint = damp(WP.sprint, sprint && hs > 5 && P.slideT <= 0 ? 1 : 0, 9, dt);
  P.lean = damp(P.lean, -s * 0.012 * Math.min(1, hs / 4), 8, dt);
  P.dip = damp(P.dip, P.slideT > 0 ? 0.55 : 0, 12, dt);

  const zKey = p.x > RX2 - 0.2 ? 'z_sector08' : p.x > 15.6 ? 'z_corridor' : p.x > 12.4 ? 'z_airlock' : 'z_substation';
  const zTxt = t(zKey);
  if (hud._zt !== zTxt) { hud._zt = zTxt; hud.zoneTag.textContent = zTxt; }
}

/* ───────────────────────── Fixed-Step Simulation Tick (Frozen When Paused!) ───────────────────────── */
const _fwd = new V3();
function stepSimulation(dt, simTime) {
  updateWorld(dt, simTime);
  updateFxPools(dt);

  if (state === 'menu') {
    const a = simTime * 0.07 + 2.4;
    camera.position.set(Math.cos(a) * 8.5, 2.1 + Math.sin(simTime * 0.11) * 0.5, Math.sin(a) * 5.4);
    camera.lookAt(0, 1.7, 0); camera.fov = 62; camera.updateProjectionMatrix();
    gun.visible = false;
    return;
  }

  const playing = state === 'playing';
  const w = curWep();

  if (playing) {
    G.time += dt;
    const sens = 0.0021 * CFG.sens * lerp(1, 0.55, WP.ads);
    P.yaw -= mdx * sens;
    P.pitch = clamp(P.pitch - mdy * sens, -1.5, 1.5);
    WP.swx = damp(WP.swx, clamp(mdx * 0.0009, -0.05, 0.05), 14, dt);
    WP.swy = damp(WP.swy, clamp(mdy * 0.0009, -0.05, 0.05), 14, dt);
    mdx = mdy = 0;

    movePlayer(dt);
    updateWeapons(dt, mouseR, G.mods, hudAmmo);
    if (mouseL) {
      fireWeapon({
        P, G, mods: G.mods,
        onHudAmmo: hudAmmo,
        onAwardKill: awardKill,
        onFeed: key => feed(t(key)),
        onHitMarker: triggerHitMarker,
        addShake,
      });
    }

    // Out-of-combat health regen (strictly tied to simTime, which freezes completely during pause!)
    const regenDelay = G.mods.cryoSiphon > 0 ? 2.8 : 4.5;
    if (simTime - P.lastHurt > regenDelay && P.hp < 100) {
      P.hp = Math.min(100, P.hp + 16 * dt);
      hudHp(P.hp);
    }

    // Low-ammo emergency trickle for both VK-9 and SG-12
    if (WEAPONS[0].res < 30) {
      G.trkVK += dt;
      if (G.trkVK > 0.5) { G.trkVK = 0; WEAPONS[0].res++; if (WP.slot === 0) hud.amr.textContent = WEAPONS[0].res; }
    }
    if (WEAPONS[1].res < 6 && WEAPONS[1].ammo === 0) {
      G.trkSG += dt;
      if (G.trkSG > 2.0) { G.trkSG = 0; WEAPONS[1].res++; if (WP.slot === 1) hud.amr.textContent = WEAPONS[1].res; }
    }

    // Breach / Intermission / Wave progression
    if (G.breachWait > 0) {
      G.breachWait -= dt;
      if (P.pos.x > 16.4 || G.breachWait <= 0) {
        G.breachWait = 0; G.zone2Entered = true; G.inter = 0.8;
        if (P.pos.x > 16.4) { G.score += 200; hudScore(G.score); feed(t('feed_zone2')); }
      }
    } else if (G.inter > 0) {
      G.inter -= dt;
      if (G.inter <= 0) beginNextWave();
    }

    if (G.winT > 0) {
      G.winT -= dt;
      if (G.winT <= 0) { endScreen(true); return; }
    }
    if (G.toSpawnD + G.toSpawnB + G.toSpawnBoss > 0) {
      G.spawnT -= dt;
      if (G.spawnT <= 0) { spawnNextHostile(); G.spawnT = 1.25; }
    }

    if (G.active && G.toSpawnD === 0 && G.toSpawnB === 0 && G.toSpawnBoss === 0 && drones.length === 0 && breachers.length === 0 && bosses.length === 0) {
      G.active = false;
      settleWave();
      play('clear');
      const resMul = G.mods.overCap > 0 ? 1 + 0.35 * G.mods.overCap : 1;
      if (G.mode === 'campaign' && G.wave >= 5) {
        banner(t('bn_win_h'), t('bn_win_p'), 3200);
        G.winT = 3.5;
      } else if (G.mode === 'campaign' && G.wave === 2) {
        setBlastDoor(true, false, () => {
          for (let k = -2; k <= 2; k++) puff(new V3(RX - 0.3, 0.4 + Math.abs(k) * 0.6, k * 0.8), new V3(-0.9, 0.35, k * 0.25), 0.25, 1.6, 1.8, 0.28, [0.65, 0.75, 0.8]);
        });
        WEAPONS[0].res = Math.min(WEAPONS[0].resMax, WEAPONS[0].res + Math.round(90 * resMul));
        WEAPONS[1].res = Math.min(WEAPONS[1].resMax, WEAPONS[1].res + Math.round(16 * resMul));
        P.hp = Math.min(100, P.hp + 35); hudHp(P.hp); hudAmmo();
        banner(t('bn_door_h'), t('bn_door_p'), 4200);
        G.breachWait = 13.0;
      } else {
        G.inter = 4.6;
        WEAPONS[0].res = Math.min(WEAPONS[0].resMax, WEAPONS[0].res + Math.round(90 * resMul));
        WEAPONS[1].res = Math.min(WEAPONS[1].resMax, WEAPONS[1].res + Math.round(16 * resMul));
        P.hp = Math.min(100, P.hp + 20); hudHp(P.hp); hudAmmo();
        banner(t('bn_clear_h'), t('bn_clear_p'), 2400);
        if (G.mode === 'endless' && G.wave % 2 === 0) triggerModDraft();
      }
    }
  } else if (state === 'dead') {
    P.deadT += dt;
  }

  updateEnemies(dt, simTime, {
    P, wave: G.wave, playing,
    onHurtPlayer: hurt,
    onSelfDetonate: () => { G.killed++; pips(G.waveSize, G.killed); feed(t('feed_breacher_det')); },
    addShake,
  });
  updateBossHud(bosses);

  // Camera & View-Model Pose
  P.recP = damp(P.recP, 0, 9, dt); P.recY = damp(P.recY, 0, 9, dt); P.shake = Math.max(0, P.shake - dt * 2.2);
  const sh = P.shake * P.shake, bobY = Math.sin(P.bobT * 2) * 0.028 * P.bob, bobX = Math.cos(P.bobT) * 0.02 * P.bob;
  let eye = 1.68 + bobY - P.dip, roll = P.lean + (vn(simTime * 23, 1, 256, 256, 5) - 0.5) * 0.05 * sh + (P.slideT > 0 ? -0.06 : 0);
  if (state === 'dead' || state === 'over') {
    const k = Math.min(1, P.deadT / 1.1), e = k * k * (3 - 2 * k);
    eye = lerp(1.68, 0.32, e); roll += e * 1.1;
  }
  camera.position.set(P.pos.x, P.pos.y + eye, P.pos.z);
  camera.rotation.set(
    P.pitch + P.recP + (vn(simTime * 27, 3, 256, 256, 6) - 0.5) * 0.045 * sh,
    P.yaw + P.recY + (vn(simTime * 25, 7, 256, 256, 7) - 0.5) * 0.045 * sh,
    roll
  );
  const tf = lerp(74 + WP.sprint * 5 + (P.slideT > 0 ? 6 : 0), WP.slot === 1 ? 58 : 50, WP.ads);
  if (Math.abs(tf - camera.fov) > 0.01) { camera.fov = tf; camera.updateProjectionMatrix(); }

  WP.kz = damp(WP.kz, 0, 16, dt); WP.kr = damp(WP.kr, 0, 13, dt);
  const a = WP.ads, ia = 1 - a;
  let gx = lerp(0.1, 0, a), gy = lerp(-0.142, -SIGHT_Y, a), gz = lerp(-0.34, -0.23, a), rx = 0, ry = lerp(0.055, 0, a), rz = 0;
  gx += bobX * 0.5 * (ia * 0.9 + 0.1) - WP.swx * 0.5;
  gy += Math.abs(Math.sin(P.bobT)) * -0.012 * P.bob * (ia * 0.9 + 0.1) + WP.swy * 0.4 - P.dip * 0.15 + (P.ground ? 0 : clamp(P.vel.y * 0.004, -0.02, 0.02));
  gz += WP.kz;
  rx += WP.kr * 0.55 - WP.swy * 0.8; ry += -WP.swx * 1.2; rz += -WP.swx * 1.5 + P.lean * 3;
  gx += WP.sprint * 0.05; gy -= WP.sprint * 0.06; ry += WP.sprint * 0.55; rx -= WP.sprint * 0.25; rz += WP.sprint * 0.25;
  if (WP.swapT > 0) { const sk = Math.sin((WP.swapT / 0.24) * PI); gy -= sk * 0.12; rx -= sk * 0.45; }

  let magY = 0, magA = 0;
  if (WP.shellReloading && WP.slot === 1) {
    rz += 0.35; rx += 0.22; gy -= 0.03 + Math.sin(simTime * 16) * 0.012;
  } else if (WP.reload > 0 && WP.slot === 0) {
    const speedMul = G.mods.fastPump > 0 ? 1 + 0.40 * G.mods.fastPump : 1;
    const dur = w.reloadDur / speedMul;
    const tr = clamp((dur - WP.reload) / dur, 0, 1), inn = sstep(0, 0.14, tr) * (1 - sstep(0.84, 1, tr));
    rz += inn * 0.55; rx += inn * 0.32; gy -= inn * 0.05; gx -= inn * 0.02; ry += inn * 0.15;
    magY = -(sstep(0.1, 0.22, tr) * (1 - sstep(0.48, 0.6, tr))) * 0.4;
    magA = sstep(0.1, 0.2, tr) * (1 - sstep(0.5, 0.6, tr)) * 0.5;
    gz += sstep(0.76, 0.8, tr) * (1 - sstep(0.8, 0.9, tr)) * 0.03;
    gy += sstep(0.57, 0.6, tr) * (1 - sstep(0.6, 0.68, tr)) * 0.012;
  }
  const pumpOff = WP.pumpT > 0 ? Math.sin(clamp((0.42 - WP.pumpT) / 0.32, 0, 1) * PI) * 0.085 : 0;
  sgPumpGrp.position.z = pumpOff;
  leftHandGrp.position.z = WP.slot === 1 ? pumpOff : 0; // Left hand moves with pump forend!
  gun.position.set(gx, gy, gz); gun.rotation.set(rx, ry, rz);
  magGrp.position.y = magY; magGrp.rotation.x = magA;
  gun.updateMatrix();

  if (WP.flashT > 0) { WP.flashT -= dt; if (WP.flashT <= 0) muzzleFlash.visible = false; }
  lensMat.opacity = lerp(0.16, 0.07, a);

  // HUD Crosshair & Context Hints
  const baseSp = WP.slot === 1 ? lerp(0.055, 0.03, WP.ads) : lerp(0.011, 0.0015, WP.ads) + WP.bloom * 0.03;
  const gap = 5 + (baseSp + (Math.hypot(P.vel.x, P.vel.z) > 1.5 ? 0.006 : 0) + (P.ground ? 0 : 0.025)) * 750;
  hud.xh.style.setProperty('--g', gap.toFixed(1) + 'px');
  hud.xh.style.opacity = (1 - WP.ads) * ((WP.reload > 0 || WP.shellReloading) ? 0.35 : 1) * (1 - WP.sprint * 0.7);

  const ht = !playing ? ''
    : WP.shieldHintT > 0 ? t('hint_shield')
    : (!locked && !plBlocked && !hud.touchUI.classList.contains('on')) ? t('hint_capture')
    : (G.breachWait > 0 && P.pos.x < 14) ? t('hint_advance')
    : WP.shellReloading ? t('hint_reloading')
    : WP.reload > 0 ? t('hint_reloading_vk')
    : w.ammo === 0 ? t('hint_reload')
    : (WP.slot === 1 ? w.ammo <= 2 : w.ammo <= 6) ? t('hint_low_ammo')
    : '';
  if (ht !== hud._h) { hud._h = ht; if (ht) hud.hint.textContent = ht; hud.hint.style.opacity = ht ? 1 : 0; }

  updateHitMarker(dt);
  film.uniforms.uDamage.value = Math.max(0, film.uniforms.uDamage.value - dt * 1.6);
  film.uniforms.uLow.value = damp(film.uniforms.uLow.value, state === 'dead' || state === 'over' ? 1 : clamp((40 - P.hp) / 40, 0, 1), 5, dt);
  updateListener(camera, _fwd);
}

/* ───────────────────────── UI, Input & Touch Event Wiring ───────────────────────── */
function toggleLanguage() {
  CFG.lang = setLang(CFG.lang === 'en' ? 'zh' : 'en');
  saveCfg();
  syncVolumeUI(CFG.vol, audioState.muted);
  applyI18nToDOM(state, CFG, REC, G, pauseReasonKey, P.pos.x);
  if (modPickerOpen) openModPickerUI(modChoices, pickModIndex);
}

function cycleGraphics() {
  Q.level = (Q.level + 1) % 3;
  Q.scale = 1; // Phase 1.6 Fix: Reset dynamic resolution scale back to 100% on manual tier cycle!
  resize();
  applyQuality(lvl => { CFG.gfx = lvl; saveCfg(); });
  if (state === 'playing') feed(t('feed_gfx', { q: Q.names[Q.level] }));
}

function toggleMute() {
  audioState.muted = !audioState.muted;
  if (!audioState.muted && CFG.vol === 0) { CFG.vol = 80; audioState.vol = 80; saveCfg(); }
  syncAudioGain(state === 'paused');
  syncVolumeUI(CFG.vol, audioState.muted);
  if (state === 'playing') feed(audioState.muted ? t('feed_mute') : t('feed_unmute', { v: CFG.vol }));
}

hud.go.addEventListener('click', () => { hud.go.blur(); if (state === 'playing' || state === 'dead') return; if (state === 'paused') resume(); else startGame(); });
hud.abortBtn.addEventListener('click', () => { hud.abortBtn.blur(); toTitleMenu(); });
for (const btn of [hud.mdCamp, hud.mdEnd]) {
  btn.addEventListener('click', () => { CFG.mode = btn.dataset.mode; saveCfg(); refreshMenuRecord(CFG, REC); });
}
hud.slSens.value = CFG.sens.toFixed(2); hud.vSens.textContent = CFG.sens.toFixed(2) + '×';
hud.slSens.addEventListener('input', e => {
  CFG.sens = clamp(parseFloat(e.target.value) || 1, 0.3, 2.5);
  hud.vSens.textContent = CFG.sens.toFixed(2) + '×'; saveCfg();
});
syncVolumeUI(CFG.vol, audioState.muted);
hud.slVol.addEventListener('input', e => {
  CFG.vol = clamp(parseInt(e.target.value, 10) || 0, 0, 100);
  audioState.vol = CFG.vol;
  audioState.muted = CFG.vol === 0;
  syncAudioGain(state === 'paused');
  syncVolumeUI(CFG.vol, audioState.muted);
  saveCfg();
});
hud.btnGfx.addEventListener('click', () => { hud.btnGfx.blur(); cycleGraphics(); });
hud.btnLang.addEventListener('click', () => { hud.btnLang.blur(); toggleLanguage(); });

// Phase 1.6 Fix: Do NOT call lock() again if plBlocked is already active, and reset lastMX/Y on mouseleave!
canvas.addEventListener('click', () => { if (state === 'playing' && !locked && !plBlocked && !modPickerOpen) lock(); });
canvas.addEventListener('mouseleave', () => { lastMX = lastMY = null; });

document.addEventListener('pointerlockchange', () => {
  const was = locked; locked = document.pointerLockElement === canvas;
  if (locked) { plBlocked = false; lastMX = lastMY = null; hud.plerr.classList.remove('on'); }
  if (was && !locked && state === 'playing' && !modPickerOpen) pause('paused_sub');
});
document.addEventListener('pointerlockerror', () => {
  if (!plBlocked) { plBlocked = true; showPlErr(t('plerr_fallback')); }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    for (const k in keys) keys[k] = false; mouseL = mouseR = false; lastMX = lastMY = null;
    if (state === 'playing') pause('paused_bg');
    suspendAudio();
  } else {
    lastFrameNow = performance.now();
    if (state === 'playing') resumeAudio();
  }
});

document.addEventListener('mousemove', e => {
  if (state !== 'playing' || modPickerOpen) return;
  if (locked) { mdx += e.movementX; mdy += e.movementY; }
  else if (plBlocked && e.target === canvas) {
    if (lastMX !== null) { mdx += (e.movementX || (e.clientX - lastMX)) * 1.35; mdy += (e.movementY || (e.clientY - lastMY)) * 1.35; }
    lastMX = e.clientX; lastMY = e.clientY;
  }
});
document.addEventListener('mousedown', e => {
  if (state !== 'playing' || modPickerOpen) return;
  if (!locked && e.target !== canvas) return;
  if (!locked && !plBlocked) { lastMX = e.clientX; lastMY = e.clientY; lock(); }
  else if (!locked) { lastMX = e.clientX; lastMY = e.clientY; }
  if (e.button === 0) mouseL = true;
  if (e.button === 2) mouseR = true;
});
document.addEventListener('mouseup', e => { if (e.button === 0) mouseL = false; if (e.button === 2) mouseR = false; });
addEventListener('wheel', e => { if (state === 'playing' && !modPickerOpen && Math.abs(e.deltaY) > 4) switchWeapon(WP.slot === 0 ? 1 : 0, true, hudAmmo); }, { passive: true });
document.addEventListener('contextmenu', e => e.preventDefault());

addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'Space' || e.code === 'Tab' || (e.code === 'Enter' && state === 'playing')) e.preventDefault();
  if (modPickerOpen) {
    if (e.code === 'Digit1') pickModIndex(0);
    if (e.code === 'Digit2') pickModIndex(1);
    if (e.code === 'Digit3') pickModIndex(2);
    return;
  }
  if (e.code === 'Digit1' && !e.repeat) switchWeapon(0, state === 'playing', hudAmmo);
  if (e.code === 'Digit2' && !e.repeat) switchWeapon(1, state === 'playing', hudAmmo);
  if (e.code === 'KeyQ' && !e.repeat) switchWeapon(WP.slot === 0 ? 1 : 0, state === 'playing', hudAmmo);
  if ((e.code === 'KeyC' || e.code === 'ControlLeft') && !e.repeat && state === 'playing') triggerSlide();
  if (e.code === 'KeyF' && state === 'playing') mouseL = true;
  if (e.code === 'KeyR' && state === 'playing') startReload(true, G.mods);
  if (e.code === 'KeyG' && !e.repeat) cycleGraphics();
  if (e.code === 'KeyM' && !e.repeat) toggleMute();
  if (e.code === 'KeyL' && !e.repeat) toggleLanguage();
  if ((e.code === 'KeyP' || e.code === 'Escape') && state === 'playing' && !locked) pause('paused_sub');
});
addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'KeyF') mouseL = false; if (e.code === 'Space' && state === 'playing') e.preventDefault(); });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouseL = mouseR = false; lastMX = lastMY = null; });

// Responsive Mobile Touch Controls
{
  const tMove = document.getElementById('tMove'), tKnob = tMove.querySelector('i');
  let moveId = null, lookId = null, lx = 0, ly = 0;
  addEventListener('touchstart', e => {
    if (state === 'playing') hud.touchUI.classList.add('on');
    for (const ch of e.changedTouches) {
      if (ch.target === canvas && lookId === null) { lookId = ch.identifier; lx = ch.clientX; ly = ch.clientY; }
    }
  }, { passive: true });
  canvas.addEventListener('touchmove', e => {
    for (const ch of e.changedTouches) {
      if (ch.identifier === lookId && state === 'playing') {
        mdx += (ch.clientX - lx) * 2.1; mdy += (ch.clientY - ly) * 2.1;
        lx = ch.clientX; ly = ch.clientY;
      }
    }
  }, { passive: true });
  const endLook = e => { for (const ch of e.changedTouches) if (ch.identifier === lookId) lookId = null; };
  addEventListener('touchend', endLook, { passive: true });
  addEventListener('touchcancel', endLook, { passive: true });

  const updatePad = ch => {
    const r = tMove.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = (ch.clientX - cx) / 48, dz = (cy - ch.clientY) / 48;
    const l = Math.hypot(dx, dz); if (l > 1) { dx /= l; dz /= l; }
    touchMoveX = dx; touchMoveZ = dz;
    tKnob.style.transform = `translate(${dx * 36}px, ${-dz * 36}px)`;
  };
  tMove.addEventListener('touchstart', e => { e.preventDefault(); const ch = e.changedTouches[0]; moveId = ch.identifier; updatePad(ch); }, { passive: false });
  tMove.addEventListener('touchmove', e => { e.preventDefault(); for (const ch of e.changedTouches) if (ch.identifier === moveId) updatePad(ch); }, { passive: false });
  const resetPad = e => { for (const ch of e.changedTouches) if (ch.identifier === moveId) { moveId = null; touchMoveX = touchMoveZ = 0; tKnob.style.transform = ''; } };
  tMove.addEventListener('touchend', resetPad); tMove.addEventListener('touchcancel', resetPad);

  document.getElementById('tbFire').addEventListener('touchstart', e => { e.preventDefault(); mouseL = true; }, { passive: false });
  document.getElementById('tbFire').addEventListener('touchend', () => { mouseL = false; });
  document.getElementById('tbSwap').addEventListener('touchstart', e => { e.preventDefault(); switchWeapon(WP.slot ^ 1, state === 'playing', hudAmmo); }, { passive: false });
  document.getElementById('tbReload').addEventListener('touchstart', e => { e.preventDefault(); startReload(state === 'playing', G.mods); }, { passive: false });
  document.getElementById('tbJump').addEventListener('touchstart', e => { e.preventDefault(); keys.Space = true; setTimeout(() => { keys.Space = false; }, 120); }, { passive: false });
  document.getElementById('tbPause').addEventListener('touchstart', e => { e.preventDefault(); pause('paused_sub'); }, { passive: false });
}

/* ───────────────────────── Environment Bake, Shader Warm-Up & Main Loop ───────────────────────── */
applyI18nToDOM(state, CFG, REC, G, pauseReasonKey);
drawAmmoScreen(30, 30, false);

bakeEnv([cone, cone2]);
{
  const vis = [], show = o => { vis.push([o, o.visible]); o.visible = true; };
  [...puffs, ...decals, ...shells, ...debris, ...tracers, muzzleFlash, vk9Grp, sg12Grp].forEach(show);
  const d = spawnDrone(0, 0); d.pos.set(0, 3, 0);
  const br = spawnBreacher(2, 0, 0);
  const bs = spawnBoss(4, 0);
  const bm = new THREE.Mesh(boltGeo, boltMat); bm.add(new THREE.Sprite(glowMatB)); bm.position.set(1, 3, 0); scene.add(bm);
  camera.position.set(-9, 1.7, 5); camera.lookAt(20, 2, 0); gun.visible = true;
  renderFrame(0);
  scene.remove(bm);
  clearAllEntities();
  for (const [o, v] of vis) o.visible = v;
  sg12Grp.visible = false; vk9Grp.visible = true;
}

let manual = URLP.has('manual'), lastFrameNow = performance.now(), frames = 0, ftAvg = 16.6, slowT = 0, fastT = 0;

function loop(now) {
  requestAnimationFrame(loop);
  if (manual || document.hidden) return;
  const raw = Math.min(0.05, Math.max(0, (now - lastFrameNow) / 1000));
  lastFrameNow = now;

  // Phase 1.2 & Phase 2.1: Completely freeze simulation & TIME when paused or drafting mods!
  const simPaused = state === 'paused' || modPickerOpen;
  stepper.advance(raw, simPaused, stepSimulation);
  renderFrame(stepper.time);
  frames++;

  if (!simPaused && raw > 0.001 && raw < 0.09) ftAvg = lerp(ftAvg, raw * 1000, 0.05);
  // Phase 1.6 Fix: Decoupled dynamic resolution scaling (no shadow dispose!) + smooth recovery!
  if (!SOFT && !URLP.has('noscale') && frames > 120 && !simPaused) {
    if (ftAvg > 24.5) {
      slowT += raw; fastT = 0;
      if (slowT > 2.0 && Q.scale > 0.6) { applyScale(Q.scale - 0.14); slowT = 0; }
    } else if (ftAvg < 14.8 && Q.scale < 1.0) {
      fastT += raw; slowT = 0;
      if (fastT > 3.5) { applyScale(Q.scale + 0.10); fastT = 0; }
    } else {
      slowT = 0; fastT = 0;
    }
  }
}

/* ───────────────────────── Debug & Telemetry API (window.__dbg) ───────────────────────── */
window.__dbg = {
  gpu: GPU, soft: SOFT, THREE, scene, camera, renderer, Q, CFG, REC, WEAPONS, WP, P, G, noAO, stepper, pressTanks,
  x: { FU, bloom, gtao, flood, fanSpot, fanSpot2, cone, cone2, film, floorMat, tubeLights, z2Lights, dust },
  audioTest,
  start(mode) {
    if (mode) { CFG.mode = mode === 'endless' ? 'endless' : 'campaign'; saveCfg(); }
    initAudio(false); resetGame(); state = 'playing'; locked = true; plBlocked = false;
    hud.menu.classList.remove('paused'); hud.menu.classList.add('hide'); hud.root.classList.add('on');
  },
  reset() { resetGame(); },
  set(o) {
    if (o.pos) P.pos.set(...o.pos);
    if (o.yaw !== undefined) P.yaw = o.yaw;
    if (o.pitch !== undefined) P.pitch = o.pitch;
    if (o.ads !== undefined) mouseR = !!o.ads;
    if (o.hp !== undefined) { P.hp = o.hp; hudHp(P.hp); }
    if (o.fire !== undefined) mouseL = !!o.fire;
    if (o.keys) Object.assign(keys, o.keys);
    if (o.inter !== undefined) G.inter = o.inter;
    if (o.wave !== undefined) G.wave = o.wave;
    if (o.door !== undefined) setBlastDoor(!!o.door, true);
  },
  fire() {
    WP.cool = 0; WP.swapT = 0;
    return fireWeapon({ P, G, mods: G.mods, onHudAmmo: hudAmmo, onAwardKill: awardKill, onFeed: k => feed(t(k)), onHitMarker: triggerHitMarker, addShake });
  },
  reload: () => startReload(state === 'playing', G.mods),
  swap: s => switchWeapon(s ?? (WP.slot ^ 1), state === 'playing', hudAmmo),
  toggleLang: () => toggleLanguage(),
  openModDraft: () => triggerModDraft(),
  pickMod: i => pickModIndex(i),
  spawn(n = 1) { for (let i = 0; i < n; i++) { const h = HOLES[i % 2]; spawnDrone(h[0], h[1]); } return drones.length; },
  spawnBreacher(x = 0, z = 0) { spawnBreacher(x, 0, z); return breachers.length; },
  spawnBoss(x = 34, z = 0) { setLiftDoor(true, true); return spawnBoss(x, z, 1); },
  openDoor: (inst = false) => setBlastDoor(true, inst),
  drones: () => drones.map(d => ({ p: d.pos.toArray().map(v => +v.toFixed(2)), hp: +d.hp.toFixed(1), s: d.state, hasHum: !!d.hum })),
  breachers: () => breachers.map(b => ({ p: b.pos.toArray().map(v => +v.toFixed(2)), hp: +b.hp.toFixed(1), s: b.state, hasHum: !!b.hum })),
  bosses: () => bosses.map(b => ({ p: b.pos.toArray().map(v => +v.toFixed(2)), hp: +b.hp.toFixed(1), shield: +b.shieldHp.toFixed(1) })),
  kill(i = 0) { if (drones[i]) explodeDrone(drones[i], P.pos, addShake); else if (breachers[i]) explodeBreacher(breachers[i], { playerPos: P.pos, addShake }); },
  hurt: (n = 20) => hurt(n, new V3(0, 2, 0)),
  end: w => endScreen(w),
  pause: (rk = 'paused_sub') => pause(rk),
  resume: () => resume(),
  step(dt = 1 / 60, n = 1) {
    manual = true;
    const simPaused = state === 'paused' || modPickerOpen;
    for (let i = 0; i < n; i++) {
      if (!simPaused) { stepper.time += dt; stepSimulation(dt, stepper.time); }
    }
    renderFrame(stepper.time);
    return stepper.time;
  },
  auto() { manual = false; lastFrameNow = performance.now(); },
  st: () => ({
    state, lang: CFG.lang, mode: G.mode, hp: +P.hp.toFixed(2), lastHurt: +P.lastHurt.toFixed(2),
    simTime: +stepper.time.toFixed(3), slot: WP.slot, wep: curWep().id,
    ammo: curWep().ammo, res: curWep().res, shellReloading: WP.shellReloading, reload: +WP.reload.toFixed(2),
    wave: G.wave, drones: drones.length, breachers: breachers.length, bosses: bosses.length,
    noAOLen: noAO.length, doorOpen: +doorState.open.toFixed(2), score: G.score, kills: G.kills,
    pos: P.pos.toArray().map(v => +v.toFixed(2)), time: +G.time.toFixed(2), modPickerOpen,
  }),
  lum() {
    renderFrame(stepper.time);
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    let s = 0, clip = 0, dark = 0, n = 0;
    for (let i = 0; i < px.length; i += 16) {
      const l = (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255;
      s += l; if (l > 0.97) clip++; if (l < 0.03) dark++; n++;
    }
    return { mean: +(s / n).toFixed(3), clipped: +((clip / n) * 100).toFixed(2), nearBlack: +((dark / n) * 100).toFixed(2), w, h };
  },
  info: () => ({ gpu: GPU, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, programs: renderer.info.programs.length, ft: +ftAvg.toFixed(1), fps: +(1000 / Math.max(1, ftAvg)).toFixed(1), pr: +(PR * Q.scale).toFixed(2), scale: Q.scale }),
};

document.getElementById('load').classList.add('hide');
hud.menu.classList.remove('hide');
requestAnimationFrame(loop);
