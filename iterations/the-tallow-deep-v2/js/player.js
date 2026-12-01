/* =====================================================================
   THE TALLOW DEEP V2 — PLAYER MODULE
   Decoupled frame controls + 60Hz fixed-timestep movement & collision,
   interpolation for smooth rendering, starting relic & V2 class perks,
   onboarding drill tracking, and complete ZH/EN localization.
   ===================================================================== */
import { CELL, clamp, lerp, smooth, damp, angDiff, FX, rnd, M4, SETTINGS, Input, Touch, actKey } from './core.js';
import { G, Svc } from './bus.js';
import { TL, SPR } from './textures.js';
import { R } from './renderer.js';
import { mkLight } from './level.js';
import { Models } from './models.js';
import { ITEMS, BELT_DEFAULT, WEAPONS, RELICS, RELIC_BY_ID, CLASSES, makeWeapon, weaponFromSave, weaponSave } from './data.js';
import { t, FIRST_NAMES_EN as FIRST_NAMES, FIRST_NAMES_ZH, resolvePilgrimName, locItem, locWeaponName, locRelic } from './i18n.js';
import { collide, pointBlocked, rayWall, makeNoise, Parts, lightLevelAt, Votive, Proj } from './world.js';
import { Sfx } from './audio.js';
import { Meta } from './meta.js';

export { FIRST_NAMES, FIRST_NAMES_ZH };

// V3: Pre-allocated viewmodel scratch matrices to avoid per-frame GC allocations
const _vmM = M4.create();
const _vmLM = M4.create();
const _vmFM = M4.create();

export class Player {
  constructor(data) {
    Object.assign(this, data);
    this.daily = !!data.daily;
    this.x = 0; this.y = 0; this.z = 0;
    this.prevX = 0; this.prevY = 0; this.prevZ = 0;
    this.yaw = 0; this.pitch = 0; this.vx = 0; this.vz = 0; this.radius = 0.32;
    this.eye = 1.62; this.crouchT = 0; this.bobPh = 0; this.bobAmp = 0; this.stepD = 0; this.stamina = 100; this.stamDelay = 0;
    this.iframes = 0; this.dodgeT = 0; this.dodgeCD = 0; this.dodgeDX = 0; this.dodgeDZ = 0; this.lastDodge = -9;
    this.rootT = 0; this.burnT = 0; this.bleedT = 0; this.stunT = 0; this.blurT = 0; this.regenT = 0; this.useT = 0; this.hurtT = 0;
    this.raised = false; this.raiseT = 0; this.flareCD = 0; this.flareT = 0; this.lanternFlick = 0;
    this.atk = { ph: 'idle', t: 0, charge: 0, mirror: false, hit: false, queued: false, dur: 1 };
    this.active = 'melee'; this.swapT = 0; this.reloadT = 0; this.kick = 0;
    this.lsx = 0; this.lsz = 0; this.lvx = 0; this.lvz = 0; this.prevYaw = 0; this.prevPitch = 0;
    this.frameYawRate = 0; this.framePitchRate = 0;
    this._lanternPos = [0, 1.3, 0]; this._censerPos = [0, 1.3, 0];
    this.dead = false; this.deathT = 0; this.trauma = 0; this.visibility = 1; this.lightHere = 0; this.lightT = 0;
    this.dmgTaken = 0; this.litT = 0; this.seenTypes = new Set(); this.madFloor = false;
    this.wardUsed = false; this.ropeUsed = false; this.lastLightUsed = false; this.hpPenalty = this.hpPenalty || 0;
    this.melee = weaponFromSave(this.meleeS) || makeWeapon('cudgel');
    this.ranged = weaponFromSave(this.rangedS);
    this.loaded = this.loaded !== false;
    this.recalc();
    if (this.hp == null) this.hp = this.maxHp;
    if (this.sanity == null) this.sanity = this.maxSan;
    if (this.oil == null) this.oil = 100;
    this.stamina = this.maxStam;
  }

  get displayName() { return resolvePilgrimName(this.nameIdx, this.name); }

  static fresh(cls, diffId, startRelic = null, omenId = null, opts = {}) {
    const C = CLASSES[cls] || CLASSES.lamplighter;
    const inv = {}; for (const k in C.items) inv[k] = C.items[k];
    const daily = !!opts.daily;
    const rng = opts.startRng || FX;
    // V2.1: Isolate Vigil permanent upgrades during Daily Descent for fair-play competition
    const M = daily ? {} : (Meta.data && Meta.data.up ? Meta.data.up : {});
    inv.oil = (inv.oil || 0) + (M.oil || 0) + (omenId === 'earlyBell' ? 1 : 0);
    inv.tonic = (inv.tonic || 0) + (M.tonic || 0);
    const relics = [];
    if (startRelic && RELIC_BY_ID[startRelic]) {
      relics.push(startRelic);
      if (Meta.data) Meta.seeRelic(startRelic);
    }
    if (M.heirloom) {
      const pool = RELICS.filter(r => !r.curse && !relics.includes(r.id) && Meta.relicUnlocked(r.id));
      if (pool.length) {
        const extra = rng.pick(pool).id;
        relics.push(extra);
        if (Meta.data) Meta.seeRelic(extra);
      }
    }
    const belt = [null, null, null, null]; let bi = 0;
    for (const k of BELT_DEFAULT) if (inv[k] && bi < 4) belt[bi++] = k;
    for (const k in inv) if (ITEMS[k] && ITEMS[k].belt && !belt.includes(k) && bi < 4) belt[bi++] = k;
    const nameIdx = rng.int(0, FIRST_NAMES.length - 1);
    return {
      cls, daily, name: resolvePilgrimName(nameIdx), nameIdx,
      level: 1, xp: 0, xpNext: 70, attrs: Object.assign({}, C.attrs), attrPoints: 0, pendingLv: 0,
      boons: {}, relics, inv, belt,
      meleeS: weaponSave(makeWeapon(C.melee)),
      rangedS: C.ranged ? weaponSave(makeWeapon(C.ranged)) : null,
      coins: 10 + (M.coins || 0) * 25, hp: null, sanity: null, oil: 100, sanBonus: 0, loaded: true
    };
  }

  save() {
    return {
      cls: this.cls, daily: !!this.daily, name: this.name, nameIdx: this.nameIdx, level: this.level, xp: this.xp, xpNext: this.xpNext,
      attrs: this.attrs, attrPoints: this.attrPoints, pendingLv: this.pendingLv, boons: this.boons, relics: this.relics,
      inv: this.inv, belt: this.belt, meleeS: weaponSave(this.melee), rangedS: weaponSave(this.ranged),
      coins: this.coins, hp: this.hp, sanity: this.sanity, oil: this.oil, sanBonus: this.sanBonus, loaded: this.loaded, hpPenalty: 0
    };
  }

  snapPos(x, y, z) {
    this.x = this.prevX = x;
    this.y = this.prevY = y;
    this.z = this.prevZ = z;
    this.frameYawRate = 0;
    this.framePitchRate = 0;
  }

  renderPos(alpha) {
    const a = clamp(alpha, 0, 1);
    return { x: lerp(this.prevX, this.x, a), y: lerp(this.prevY, this.y, a), z: lerp(this.prevZ, this.z, a) };
  }

  recalc() {
    const C = CLASSES[this.cls] || CLASSES.lamplighter, A = this.attrs, B = this.boons;
    const M = this.daily ? {} : (Meta.data && Meta.data.up ? Meta.data.up : {});
    const omenId = G.run && G.run.omenId;
    const fx = { oilUse: 0, regen: 0, evade: 0, maxSan: 0, killSan: 0, dmg: 0, maxHpMul: 0, sense: 0, desperate: 0, speed: 0, quiet: 0, loot: 0, flareSan: 0, cheat: 0, leech: 0, crit: 0, trapSight: 0, ward: 0, thorns: 0, coins: 0, throwPow: 0, darkDrain: 0, lantern: 0, hunterDelay: 0, reload: 0, gunDmg: 0, critDmg: 0, burn: 0, stamCost: 0, healPow: 0, horror: 0, execHeal: 0, madHaste: 0, darkStealth: 0 };
    for (const id of this.relics) { const r = RELIC_BY_ID[id]; if (r) for (const k in r.fx) fx[k] += r.fx[k]; }
    if (A.wits >= 6 || (this.cls === 'heretic' && A.wits >= 4)) fx.trapSight = 1;
    this.fx = fx; const b = k => B[k] || 0;
    const oldMax = this.maxHp || 0, oldSan = this.maxSan || 0;
    this.maxHp = Math.round((C.hp + A.grit * 8 + b('hardy') * 15 + (M.hp || 0) * 10) * Math.max(0.3, 1 + fx.maxHpMul) * (1 - (this.hpPenalty || 0)));
    this.maxSan = Math.round(C.san + A.wits * 6 + b('resolute') * 15 + (M.san || 0) * 10 + fx.maxSan + (this.sanBonus || 0));
    this.maxStam = 100 + A.grit * 3;
    this.crit = 0.05 + A.wits * 0.012 + b('steady') * 0.07 + fx.crit;
    this.meleeMul = (1 + A.might * 0.06) * (1 + b('brute') * 0.12) * (1 + fx.dmg);
    this.gunMul = (1 + b('marks') * 0.2) * (1 + fx.gunDmg) * (1 + fx.dmg);
    this.reloadMul = (1 - b('marks') * 0.2) * (1 + fx.reload);
    this.takenMul = (1 - Math.min(0.25, A.grit * 0.01)) * Math.pow(0.92, b('stalwart'));
    this.lanternR = 8.4 * (1 + A.faith * 0.03) * (1 + b('wick') * 0.15) * (1 + fx.lantern) * (1 + (M.lantern || 0) * 0.08);
    this.oilRate = 0.15 * Math.max(0.3, 1 - A.faith * 0.02) * (1 - b('thrift') * 0.2) * (1 + fx.oilUse) * (this.cls === 'lamplighter' ? 0.85 : 1) * (omenId === 'thinOil' ? 1.15 : 1);
    this.flareCost = 16 * (1 - b('flare') * 0.3) * (this.cls === 'lamplighter' ? 0.8 : 1);
    this.flareR = 8 * (1 + A.faith * 0.04) * (1 + b('flare') * 0.3);
    this.speedMul = (1 + b('pace') * 0.07 + fx.speed) * (this.cls === 'scavenger' ? 1.1 : 1);
    this.noiseMul = (1 - b('soft') * 0.35) * (1 - fx.quiet) * (this.cls === 'scavenger' ? 0.78 : 1);
    this.atkSpeed = 1 + b('quick') * 0.08;
    this.healMul = (1 + fx.healPow) * (this.cls === 'physician' ? 1.4 : 1);
    this.drugMul = 1 + b('herbal') * 0.35;
    this.horrorMul = Math.max(0.1, (1 + fx.horror) * (1 - b('unflinch') * 0.3));
    this.darkMul = Math.max(0.1, (1 + fx.darkDrain) * (1 - b('nighteyes') * 0.2) * (omenId === 'clearMind' ? 0.75 : 1));
    this.stamMul = Math.max(0.3, (1 + fx.stamCost) * (1 - b('deep') * 0.3));
    if (oldMax && this.maxHp > oldMax) this.hp += this.maxHp - oldMax;
    if (oldSan && this.maxSan > oldSan) this.sanity += this.maxSan - oldSan;
    if (this.hp != null) this.hp = Math.min(this.hp, this.maxHp);
    if (this.sanity != null) this.sanity = Math.min(this.sanity, this.maxSan);
  }

  get boonsList() { return Object.keys(this.boons); }
  get weapon() { return this.active === 'ranged' && this.ranged ? this.ranged : this.melee; }
  hasItem(k) { return (this.inv[k] || 0) > 0; }
  takeItem(k, n = 1) { this.inv[k] = Math.max(0, (this.inv[k] || 0) - n); if (!this.inv[k]) delete this.inv[k]; Svc.UI?.belt(); }
  addItem(k, n = 1) {
    const it = ITEMS[k]; const cap = it.stack || 99; const cur = this.inv[k] || 0; const add = Math.min(n, cap - cur);
    if (add > 0) { this.inv[k] = cur + add; if (it.belt && !this.belt.includes(k)) { const i = this.belt.indexOf(null); if (i >= 0) this.belt[i] = k; } Svc.UI?.belt(); }
    return n - Math.max(0, add);
  }
  addRelic(id) {
    if (this.relics.includes(id)) return;
    this.relics.push(id); this.recalc();
    const r = locRelic(RELIC_BY_ID[id]);
    Sfx.play('relic'); Svc.UI?.notify(t('notRelicGot', { name: r.name, desc: r.desc }), r.curse ? 'bad' : ''); Svc.UI?.toast(t('toastRelic'), r.name);
    if (this.relics.length >= 5) Meta.achieve('relics5'); Meta.seeRelic(id);
  }
  equipWeapon(w) {
    let old;
    if (w.ranged) { old = this.ranged; this.ranged = w; this.active = 'ranged'; this.loaded = true; }
    else { old = this.melee; this.melee = w; this.active = 'melee'; }
    this.swapT = 0.4; Svc.UI?.notify(t('notEquipped', { name: locWeaponName(w) })); Svc.UI?.weapon(); return old;
  }
  gainXP(n) {
    const mul = G.run && G.run.omenId === 'restless' ? 1.2 : 1;
    this.xp += Math.round(n * mul);
    while (this.xp >= this.xpNext) {
      this.xp -= this.xpNext; this.level++; this.xpNext = Math.round(60 + this.level * 32); this.pendingLv++; this.attrPoints++;
      Sfx.play('levelup'); Svc.UI?.toast(t('toastLevelUp', { n: this.level }), t('toastLevelSub', { k: actKey('journal') }));
      if (this.level >= 10) Meta.achieve('lvl10');
    }
    Svc.UI?.stats();
  }

  /* ---------------------------------------------------------------
     Frame-level discrete controls & camera look (runs once per rAF)
  --------------------------------------------------------------- */
  updateControls(dt) {
    if (this.dead) { this.deathT += dt; return; }
    // Camera look (immediate per rendered frame for crisp mouse feel)
    const inv = SETTINGS.invertY ? -1 : 1;
    const sens = SETTINGS.sens * 0.0021 * (this.raised ? 0.9 : 1);
    this.yaw -= Input.mdx * sens;
    this.pitch -= Input.mdy * sens * inv;
    const gp = Input.gp;
    if (gp.connected) { this.yaw -= gp.rx * 2.7 * SETTINGS.gpSens * dt; this.pitch -= gp.ry * 1.9 * SETTINGS.gpSens * dt * inv; }
    if (Touch.enabled) {
      this.yaw -= Input.touch.lookDX * 0.0022 * SETTINGS.sens;
      this.pitch -= Input.touch.lookDY * 0.0022 * SETTINGS.sens * inv;
      Input.touch.lookDX = Input.touch.lookDY = 0;
    }
    this.pitch = clamp(this.pitch, -1.45, 1.45);
    // V2.1: Compute smoothed angular velocity once per rendered frame so multi-substep 60Hz ticks never spike lantern sway
    const safeDt = Math.max(dt, 1 / 240);
    this.frameYawRate = clamp(angDiff(this.prevYaw, this.yaw) / safeDt, -12, 12);
    this.framePitchRate = clamp((this.pitch - (this.prevPitch || 0)) / safeDt, -10, 10);
    this.prevYaw = this.yaw;
    this.prevPitch = this.pitch;

    // Dodge trigger (edge-triggered, applied in fixed physics step)
    if (Input.wasPressed('dodge') && this.dodgeCD <= 0 && this.rootT <= 0 && this.stunT <= 0) {
      const cost = 22 * this.stamMul;
      if (this.stamina >= cost) {
        const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw), rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw);
        let mx = 0, mz = 0;
        if (Input.isDown('forward')) mz += 1; if (Input.isDown('back')) mz -= 1; if (Input.isDown('right')) mx += 1; if (Input.isDown('left')) mx -= 1;
        mx += gp.lx; mz -= gp.ly; if (Touch.enabled) { mx += Input.touch.mx; mz -= Input.touch.my; }
        let dx = fx * mz + rx * mx, dz = fz * mz + rz * mx;
        const dl = Math.hypot(dx, dz);
        if (dl < 0.1) { dx = -fx; dz = -fz; } else { dx /= dl; dz /= dl; }
        this.dodgeDX = dx; this.dodgeDZ = dz; this.dodgeT = 0.2; this.iframes = 0.32; this.dodgeCD = 0.45;
        this.stamina -= cost; this.stamDelay = 0.6; this.lastDodge = G.t;
        Sfx.play('dodge'); makeNoise(this.x, this.z, 3);
        this.dodgeRoll = (dx * rx + dz * rz) * 0.09;
      } else Svc.UI?.flashStam();
    }

    // Lantern discrete triggers
    if (Input.wasPressed('lantern')) this.toggleLantern();
    this.raised = Input.isDown('raise') && this.lanternOn && this.oil > 0 && this.useT <= 0;
    if (this.raised && G.run && G.run.onboard && !G.run.onboard.raised) {
      G.run.onboard.raised = true;
      Svc.UI?.updateOnboarding(true);
    }
    if (Input.wasPressed('flare')) this.flare();

    // Combat, belt, quick heal, swap, interact
    this.updateCombat(dt);
    for (let i = 0; i < 4; i++) if (Input.wasPressed('belt' + (i + 1))) this.useBelt(i);
    if (Input.wasPressed('heal')) {
      if (this.hasItem('tonic')) this.useItem('tonic');
      else if (this.hasItem('bandage')) this.useItem('bandage');
      else Svc.UI?.notify(t('notNoHeals'), 'bad');
    }
    if (Input.wasPressed('swap') || Input.wheel !== 0) this.swapWeapon();
    this.findTarget();
    if (Input.wasPressed('interact') && G.target && this.useT <= 0) { const tgt = G.target; tgt.interact(this); }
  }

  /* ---------------------------------------------------------------
     Fixed-Timestep Physics & Collision Step (strictly dt = 1/60s)
  --------------------------------------------------------------- */
  stepPhysics(dt) {
    const L = G.L;
    if (this.dead) return;
    this.prevX = this.x; this.prevY = this.y; this.prevZ = this.z;

    this.iframes -= dt; this.flareCD -= dt; this.rootT -= dt; this.stunT -= dt;
    this.dodgeCD -= dt; this.swapT -= dt; this.useT -= dt; this.hurtT -= dt; this.blurT -= dt;
    this.trauma = Math.max(0, this.trauma - dt * 1.6);
    this.kick = damp(this.kick, 0, 10, dt);

    // Continuous movement input
    const gp = Input.gp;
    let mx = 0, mz = 0;
    if (Input.isDown('forward')) mz += 1; if (Input.isDown('back')) mz -= 1;
    if (Input.isDown('right')) mx += 1; if (Input.isDown('left')) mx -= 1;
    mx += gp.lx; mz -= gp.ly;
    if (Touch.enabled) { mx += Input.touch.mx; mz -= Input.touch.my; }
    const ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; }

    const crouch = Input.isDown('crouch');
    this.crouchT = damp(this.crouchT, crouch ? 1 : 0, 10, dt);
    const charging = this.atk.ph === 'charge';
    const sprint = Input.isDown('sprint') && mz > 0.3 && this.stamina > 2 && !crouch && !this.raised && !charging && this.rootT <= 0;
    let speed = sprint ? 5.7 : crouch ? 1.75 : 3.3;
    speed *= this.speedMul * (this.raised ? 0.82 : 1) * (charging ? 0.7 : 1) * (this.stunT > 0 ? 0.35 : 1) * (this.rootT > 0 ? 0 : 1) * (this.useT > 0 ? 0.7 : 1);
    if (this.burnT > 0) speed *= 1.05;

    const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw), rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw);
    const wx = (fx * mz + rx * mx) * speed, wz = (fz * mz + rz * mx) * speed;
    this.vx = damp(this.vx, wx, 11, dt);
    this.vz = damp(this.vz, wz, 11, dt);

    if (this.dodgeT > 0) {
      this.dodgeT -= dt;
      this.vx = this.dodgeDX * 9.2;
      this.vz = this.dodgeDZ * 9.2;
    }
    this.dodgeRoll = damp(this.dodgeRoll || 0, 0, 8, dt);

    // Fixed-step integration & deterministic wall collision (with swept sub-check if moving fast)
    const dx = this.vx * dt, dz = this.vz * dt;
    const stepLen = Math.hypot(dx, dz);
    const subSteps = stepLen > this.radius * 0.45 ? Math.ceil(stepLen / (this.radius * 0.45)) : 1;
    const pos = { x: this.x, z: this.z };
    for (let s = 0; s < subSteps; s++) {
      pos.x += dx / subSteps;
      pos.z += dz / subSteps;
      collide(pos, this.radius, 'player');
    }
    const moved = Math.hypot(pos.x - this.x, pos.z - this.z);
    this.x = pos.x; this.z = pos.z;
    this.y = damp(this.y, L.floorY(this.x, this.z), 14, dt);

    // Stamina
    if (sprint && moved > 0.001) { this.stamina -= 17 * this.stamMul * dt; this.stamDelay = 0.7; }
    this.stamDelay -= dt;
    if (this.stamDelay <= 0) this.stamina = Math.min(this.maxStam, this.stamina + 24 * (1 + (this.boons.wind || 0) * 0.3) * dt);
    if (this.stamina < 8) this.winded = true; else if (this.stamina > this.maxStam * 0.6) this.winded = false;
    if (this.winded) {
      this.pantT = (this.pantT || 0) - dt;
      if (this.pantT <= 0) { this.pantT = rnd(0.8, 1.0); Sfx.play('pant', { vol: 0.7 + 0.3 * (1 - this.stamina / this.maxStam) }); }
    }

    // Head bob & footsteps
    const hs = moved / Math.max(dt, 1e-4);
    this.bobAmp = damp(this.bobAmp, clamp(hs / 5, 0, 1.2), 8, dt);
    this.bobPh += hs * dt * 1.85;
    this.stepD += moved;
    const stride = sprint ? 1.9 : crouch ? 1.2 : 1.55;
    if (this.stepD > stride && this.dodgeT <= 0) {
      this.stepD = 0; const surf = surfaceAt(this.x, this.z);
      Sfx.play('step', { surf, vol: (sprint ? 1 : crouch ? 0.35 : 0.65), run: sprint });
      makeNoise(this.x, this.z, sprint ? 10.5 : crouch ? 1.2 : 4.5);
    }

    // Lantern continuous burn & raise smoothing
    this.raiseT = damp(this.raiseT, this.raised ? 1 : 0, 9, dt);
    this.flareT = Math.max(0, this.flareT - dt * 2.2);
    if (this.lanternOn) {
      this.litT += dt;
      const rate = this.oilRate * (this.raised ? 2.4 : 1);
      this.oil = Math.max(0, this.oil - rate * dt);
      if (this.oil <= 0) {
        if (this.boons.lastlight && !this.lastLightUsed) { this.lastLightUsed = true; this.oil = 25; Svc.UI?.notify(t('notLastLight')); Sfx.play('ignite'); }
        else { this.lanternOn = false; Sfx.play('snuff'); Svc.UI?.notify(t('notLanternOut'), 'bad'); Svc.UI?.hint('noOil', t('hintNoOil')); }
      }
    }

    // Status effects
    this.updateStatus(dt);

    // Lantern pendulum spring physics (uses frame-level angular velocity so multi-substep frames never spike)
    const dyaw = this.frameYawRate || 0;
    const dpit = this.framePitchRate || 0;
    this.swayX = damp(this.swayX || 0, clamp(dyaw * 0.01, -0.04, 0.04), 9, dt);
    this.swayY = damp(this.swayY || 0, clamp(-dpit * 0.008, -0.03, 0.03), 9, dt);
    const k = 38, d = 4.5;
    const lvlx = (this.vx * rx + this.vz * rz), lvlz = (this.vx * fx + this.vz * fz);
    this.lvx += (-k * this.lsx - d * this.lvx - dyaw * 0.5 - lvlx * 0.8) * dt; this.lsx += this.lvx * dt;
    this.lvz += (-k * this.lsz - d * this.lvz + lvlz * 0.6) * dt; this.lsz += this.lvz * dt;
    this.lsx = clamp(this.lsx, -0.7, 0.7); this.lsz = clamp(this.lsz, -0.6, 0.6);
  }

  toggleLantern() {
    if (!this.lanternOn && this.oil <= 0) { Svc.UI?.notify(t('notNoOil'), 'bad'); Sfx.play('click'); return; }
    this.lanternOn = !this.lanternOn;
    Sfx.play(this.lanternOn ? 'lanternOn' : 'lanternOff');
    if (G.run && G.run.onboard && !G.run.onboard.snuffed) {
      G.run.onboard.snuffed = true;
      Svc.UI?.updateOnboarding(true);
    }
    Svc.UI?.stats();
  }

  flare() {
    if (this.flareCD > 0 || !this.lanternOn) { if (!this.lanternOn) Svc.UI?.notify(t('notNeedLitFlare'), 'bad'); return; }
    // V2.1: First onboarding drill flare in Floor 1 safe corridor is completely free (0 oil / 0 sanity)
    const isFreeDrill = !!(G.run && G.run.floor === 1 && G.run.onboard && !G.run.onboard.flared && (G.run.floorTime || 0) < 30);
    if (!isFreeDrill) {
      const sanCost = this.cls === 'heretic' ? 10 : this.fx.flareSan;
      if (sanCost) { if (this.sanity < sanCost + 1) { Svc.UI?.notify(t('notMindCantBear'), 'bad'); return; } this.sanity -= sanCost; }
      else { if (this.oil < this.flareCost) { Svc.UI?.notify(t('notOilFlare'), 'bad'); return; } this.oil -= this.flareCost; }
    } else {
      Svc.UI?.notify(t('notDrillFlareFree'), 'san');
    }
    this.flareCD = 5; this.flareT = 1; Sfx.play('flare'); makeNoise(this.x, this.z, 8);
    const lp = this.lanternPos || [this.x, 1.3, this.z];
    Parts.ring(lp[0], lp[1], lp[2], this.flareR * 0.6, [1, 0.85, 0.5], 0.45);
    for (let i = 0; i < 26; i++) Parts.sparks(lp[0], lp[1], lp[2], 1, [1, 0.8, 0.4], 6);
    for (const e of G.enemies) { if (e.dead) continue; const dd = Math.hypot(e.x - this.x, e.z - this.z); if (dd < this.flareR && G.L.los(this.x, this.z, e.x, e.z)) e.flared(dd); }
    for (const p of G.phantoms) p.vanish();
    R.post.flash = Math.max(R.post.flash, 0.25); R.post.flashC = [1, 0.9, 0.7];
    Svc.UI?.hintDone('flare');
    if (G.run && G.run.onboard && !G.run.onboard.flared) {
      G.run.onboard.flared = true;
      Svc.UI?.updateOnboarding(true);
    }
  }

  swapWeapon() {
    if (!this.ranged) { if (Input.wasPressed('swap')) Svc.UI?.notify(t('notNoFirearm')); return; }
    if (this.atk.ph !== 'idle' || this.swapT > 0) return;
    this.active = this.active === 'melee' ? 'ranged' : 'melee'; this.swapT = 0.4; Sfx.play('equip'); Svc.UI?.weapon();
  }

  useBelt(i) {
    const k = this.belt[i]; if (!k) return;
    if (!this.hasItem(k)) { Svc.UI?.notify(t('notNoItemLeft', { name: locItem(k, ITEMS[k]).name }), 'bad'); return; }
    this.useItem(k); Svc.UI?.beltFlash(i);
  }

  useItem(k) {
    if (this.useT > 0 || !this.hasItem(k)) return false;
    const it = ITEMS[k]; if (!it || !it.use) return false;
    switch (it.use) {
      case 'heal': if (this.hp >= this.maxHp) { Svc.UI?.notify(t('notFullHp')); return false; } this.hp = Math.min(this.maxHp, this.hp + 35 * this.healMul * this.drugMul); Sfx.play('drink'); this.useT = 0.7; break;
      case 'sanity': if (this.sanity >= this.maxSan) { Svc.UI?.notify(t('notFullSan')); return false; } this.sanity = Math.min(this.maxSan, this.sanity + 40 * this.drugMul); this.blurT = 8; Sfx.play('drink'); this.useT = 0.7; break;
      case 'oil': if (this.oil >= 99.5) { Svc.UI?.notify(t('notFullOil')); return false; } this.oil = Math.min(100, this.oil + 35); Sfx.play('oil'); this.useT = 0.8; if (!this.lanternOn) { this.lanternOn = true; Sfx.play('lanternOn'); } break;
      case 'bandage': if (this.bleedT <= 0 && this.hp >= this.maxHp) { Svc.UI?.notify(t('notFullHp')); return false; } this.bleedT = 0; this.regenT = 6; Sfx.play('bandage'); this.useT = 0.9; break;
      case 'salts': this.stamina = this.maxStam; this.stunT = 0; this.rootT = 0; this.sanity = Math.min(this.maxSan, this.sanity + 10); Sfx.play('drink'); this.useT = 0.4; break;
      case 'throw': this.throwItem(k); break;
      case 'place': {
        const px = this.x - Math.sin(this.yaw) * 0.9, pz = this.z - Math.cos(this.yaw) * 0.9;
        if (pointBlocked(px, pz)) { Svc.UI?.notify(t('notNoRoomPlace')); return false; }
        G.ents.push(new Votive(px, pz)); Sfx.play('ignite'); this.useT = 0.5; break;
      }
    }
    this.takeItem(k, 1); G.run.stats.items++; Svc.UI?.stats(); return true;
  }

  throwItem(k) {
    const cp = Math.cos(this.pitch), fx = -Math.sin(this.yaw) * cp, fy = Math.sin(this.pitch), fz = -Math.cos(this.yaw) * cp;
    const sp = 11;
    G.projs.push(new Proj({ kind: k, x: this.x + fx * 0.5, y: this.y + this.eyeH() - 0.15, z: this.z + fz * 0.5, vx: fx * sp + this.vx * 0.5, vy: fy * sp + 2.6, vz: fz * sp + this.vz * 0.5, grav: 12 }));
    Sfx.play('throw'); this.useT = 0.45;
  }

  eyeH() { return lerp(1.62, 1.0, this.crouchT); }

  /* ---- combat ---- */
  updateCombat(dt) {
    const w = this.weapon, A = this.atk;
    if (this.swapT > 0 || this.useT > 0 || this.stunT > 0) { if (A.ph === 'charge') A.ph = 'idle'; return; }
    // V2.1: Pointerlock fallback drag-vs-click disambiguation is handled cleanly in Input (core.js)
    const atkPress = Input.wasPressed('attack');
    const atkDown = Input.isDown('attack');
    if (w.ranged) {
      if (this.reloadT > 0) { this.reloadT -= dt; if (this.reloadT <= 0) { this.loaded = true; this.takeItem('shot', 1); Sfx.play('reloadDone'); } }
      if (atkPress) {
        if (this.loaded) this.fire(w);
        else if (this.reloadT <= 0) { if (this.hasItem('shot')) { this.reloadT = w.reload * this.reloadMul; Sfx.play('reload'); } else { Sfx.play('click'); Svc.UI?.notify(t('notNoAmmo'), 'bad'); } }
      }
      if (!this.loaded && this.reloadT <= 0 && this.hasItem('shot') && !atkDown) { this.reloadT = w.reload * this.reloadMul; Sfx.play('reload'); }
      return;
    }
    const haste = this.atkSpeed * (this.fx.madHaste && this.sanity < this.maxSan * 0.5 ? 1 + this.fx.madHaste : 1);
    const T = w.time / haste;
    if (A.ph === 'idle') {
      if ((atkPress || A.queued) && this.stamina > 3) { A.queued = false; A.ph = 'windup'; A.t = 0; A.charge = 0; A.hit = false; A.mirror = !A.mirror; }
      return;
    }
    A.t += dt;
    if (A.ph === 'windup') { if (A.t >= T * 0.3) { if (atkDown && !Touch.enabled) { A.ph = 'charge'; A.t = 0; } else { this.beginStrike(w); } } }
    else if (A.ph === 'charge') { A.charge = Math.min(1, A.charge + dt / 0.9); if (!atkDown) this.beginStrike(w); }
    else if (A.ph === 'strike') { if (!A.hit && A.t >= T * 0.08) { A.hit = true; this.meleeHit(w); } if (A.t >= T * 0.25) { A.ph = 'recover'; A.t = 0; } }
    else if (A.ph === 'recover') { if (atkPress) A.queued = true; if (A.t >= T * 0.42) { A.ph = 'idle'; A.t = 0; } }
  }

  beginStrike(w) {
    const A = this.atk; const heavy = A.charge > 0.35;
    const cost = w.stam * (heavy ? 1.5 : 1) * this.stamMul; this.stamina = Math.max(0, this.stamina - cost); this.stamDelay = 0.8;
    A.ph = 'strike'; A.t = 0; A.heavy = heavy; A.power = heavy ? 1.45 + A.charge * 0.55 : 1;
    Sfx.play('swing', { heavy }); if (heavy) this.trauma = Math.min(1, this.trauma + 0.15);
  }

  meleeHit(w) {
    const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw); const A = this.atk;
    const cands = [];
    for (const e of [...G.enemies, ...G.phantoms]) {
      if (e.dead) continue;
      const dx = e.x - this.x, dz = e.z - this.z, d = Math.hypot(dx, dz);
      if (d - e.radius * e.scale > w.reach) continue;
      const cos = (dx * fx + dz * fz) / (d || 1); const need = Math.cos(w.arc * 0.5 + Math.atan2(e.radius * e.scale, Math.max(d, 0.3)));
      if (cos < need && d > e.radius * e.scale + 0.2) continue;
      if (!G.L.los(this.x, this.z, e.x, e.z)) continue;
      cands.push([d, e]);
    }
    if (G.boss && !G.boss.dead) { const b = G.boss, dx = b.x - this.x, dz = b.z - this.z, d = Math.hypot(dx, dz); if (d - b.radius < w.reach + 0.3 && (dx * fx + dz * fz) / d > 0.3) cands.push([d, b]); }
    cands.sort((a, b) => a[0] - b[0]);
    const n = Math.min(cands.length, 1 + (w.cleave || 0));
    if (!n) {
      const wd = rayWall(this.x, this.z, fx, fz, w.reach * 0.9);
      if (wd < w.reach * 0.9) { const hx = this.x + fx * wd, hz = this.z + fz * wd; Parts.sparks(hx, this.y + 1.2, hz, 6); Sfx.play('hitWall', { pos: { x: hx, z: hz } }); this.trauma = Math.min(1, this.trauma + 0.12); makeNoise(this.x, this.z, 5); }
      return;
    }
    let anyHit = false;
    for (let i = 0; i < n; i++) {
      const e = cands[i][1];
      let dmg = w.dmg * this.meleeMul * A.power * (1 + rnd(-0.08, 0.08));
      if (this.fx.desperate && this.hp < this.maxHp * 0.3) dmg *= 1 + this.fx.desperate;
      if (this.cls === 'heretic') dmg *= 1 + 0.4 * (1 - this.sanity / this.maxSan);
      if (this.boons.riposte && G.t - this.lastDodge < 1) dmg *= 1.6;
      if (this.boons.exec && e.staggerT > 0) dmg *= 1 + 0.4 * this.boons.exec;
      if (this.boons.pyro && e.burnT > 0) dmg *= 1.25;
      const crit = Math.random() < this.crit + w.crit; if (crit) dmg *= 1.75 + this.fx.critDmg;
      const ambush = (e.dormant || (e.state !== 'hunt' && !e.canSee)) && e.type !== 'boss' && e.type !== 'eater' && e.type !== 'mourner' && !e.phantom;
      if (ambush) { dmg *= 2.5; Svc.UI?.float(e.x, e.height * e.scale + 0.55, e.z, t('floatAmbush'), 'crit'); Svc.UI?.hint('ambush', t('hintAmbush')); }
      const dx = e.x - this.x, dz = e.z - this.z, dl = Math.hypot(dx, dz) || 1;
      const dealt = e.damage(dmg, { dirx: dx / dl, dirz: dz / dl, knock: w.knock * (A.heavy ? 1.6 : 1) * (1 + this.attrs.might * 0.03), stagger: Math.max(w.stagger * (A.heavy ? 2 : 1), ambush ? (e.poise || 0.6) : 0), crit: crit || ambush, bleed: Math.random() < (w.bleed || 0), burn: Math.random() < (w.burn || 0) + this.fx.burn, holy: w.holy, src: 'melee', cursed: w.cursed });
      if (dealt > 0) { anyHit = true; const leech = (w.leech || 0) + this.fx.leech; if (leech) this.hp = Math.min(this.maxHp, this.hp + dealt * leech); }
    }
    if (anyHit) { this.trauma = Math.min(1, this.trauma + (A.heavy ? 0.35 : 0.2)); Svc.Game?.hitstop(A.heavy ? 0.085 : 0.045); Svc.UI?.crossHit(); makeNoise(this.x, this.z, 6); Input.rumble(A.heavy ? 0.55 : 0.25, A.heavy ? 0.4 : 0.3, A.heavy ? 130 : 80); }
  }

  fire(w) {
    this.loaded = false; this.kick = 1; this.trauma = Math.min(1, this.trauma + 0.45);
    Input.rumble(w.pellets > 1 ? 1 : 0.7, 0.8, w.pellets > 1 ? 260 : 180);
    Sfx.play(w.base === 'blunderbuss' ? 'blunder' : 'shot'); makeNoise(this.x, this.z, 30);
    const cp = Math.cos(this.pitch); const f = [-Math.sin(this.yaw) * cp, Math.sin(this.pitch), -Math.cos(this.yaw) * cp];
    const ox = this.x + f[0] * 0.4, oy = this.y + this.eyeH() - 0.08, oz = this.z + f[2] * 0.4;
    const flash = mkLight(ox, oy, oz, 'fire'); flash.base = 6; flash.r = 12; G.dynLights.push(flash);
    if (Svc.Game && Svc.Game.addTimer) Svc.Game.addTimer(0.07, () => { const i = G.dynLights.indexOf(flash); if (i >= 0) G.dynLights.splice(i, 1); }, 'play');
    else setTimeout(() => { const i = G.dynLights.indexOf(flash); if (i >= 0) G.dynLights.splice(i, 1); }, 70);
    Parts.smoke(ox + f[0] * 0.5, oy, oz + f[2] * 0.5, 5, 0.45, 0.5); Parts.sparks(ox + f[0] * 0.6, oy, oz + f[2] * 0.6, 10, [1, 0.8, 0.4], 3);
    let killedAny = false;
    for (let p = 0; p < w.pellets; p++) {
      const s = w.spread; const d = [f[0] + rnd(-s, s), f[1] + rnd(-s, s), f[2] + rnd(-s, s)]; const dl = Math.hypot(...d); d[0] /= dl; d[1] /= dl; d[2] /= dl;
      const hz = Math.hypot(d[0], d[2]) || 1; const wallD = rayWall(ox, oz, d[0] / hz, d[2] / hz, 40) / hz;
      let best = null, bt = wallD;
      const targets = [...G.enemies, ...G.phantoms]; if (G.boss && !G.boss.dead) targets.push(G.boss);
      for (const e of targets) {
        if (e.dead) continue;
        const ex = e.x - ox, ez = e.z - oz; const tt = ex * d[0] + ez * d[2]; if (tt < 0 || tt > bt) continue;
        const cx = ox + d[0] * tt - e.x, cz = oz + d[2] * tt - e.z; const r = e.radius * e.scale + 0.1;
        if (cx * cx + cz * cz > r * r) continue;
        const y = oy + d[1] * tt; const base = e.y || 0; if (y < base - 0.15 || y > base + e.height * e.scale + 0.45) continue;
        best = e; bt = tt;
      }
      if (best) {
        const fall = w.pellets > 1 ? clamp(1.35 - bt / 10, 0.25, 1) : 1;
        let dmg = w.dmg * this.gunMul * fall; const crit = Math.random() < this.crit + w.crit; if (crit) dmg *= 1.75 + this.fx.critDmg;
        best.damage(dmg, { dirx: d[0], dirz: d[2], knock: w.knock, stagger: w.stagger, crit, holy: w.holy, src: 'gun' });
        if (best.dead) killedAny = true;
      } else { const hx = ox + d[0] * wallD, hy = oy + d[1] * wallD, hz2 = oz + d[2] * wallD; Parts.sparks(hx, clamp(hy, 0.1, 3), hz2, 3, [1, 0.8, 0.5], 2); }
    }
    if (killedAny) Meta.achieve('gun');
  }

  findTarget() {
    const cp = Math.cos(this.pitch); const f = [-Math.sin(this.yaw) * cp, Math.sin(this.pitch), -Math.cos(this.yaw) * cp];
    const ex = this.x, ey = this.y + this.eyeH(), ez = this.z;
    let best = null, bs = -1e9;
    const consider = (e) => {
      if (e.dead || !e.label) return;
      const dx = e.x - ex, dy = (e.y || 0.5) - ey, dz = e.z - ez, d = Math.hypot(dx, dy, dz); if (d > 2.7) return;
      if (!e.label()) return;
      const dot = (dx * f[0] + dy * f[1] + dz * f[2]) / (d || 1); const flat = Math.hypot(dx, dz);
      if (dot < 0.72 && !(flat < 1.1 && dot > 0.2)) return;
      if (!G.L.los(ex, ez, e.x, e.z) && flat > 1.3) return;
      const s = dot * 2 - d * 0.35; if (s > bs) { bs = s; best = e; }
    };
    for (const e of G.ents) consider(e);
    for (const e of G.enemies) if (e.dormant) consider(e);
    G.target = best;
  }

  hurt(amount, o = {}) {
    if (this.dead || (Svc.Game && (Svc.Game.state !== 'play' || Svc.Game.endingT > 0))) return 0;
    if (this.iframes > 0 && !o.noEvade) { if (o.type !== 'fire') { Sfx.play('whiff'); Svc.UI?.float(this.x - Math.sin(this.yaw), this.y + 1.5, this.z - Math.cos(this.yaw), t('floatEvaded'), 'crit'); } return 0; }
    if (!o.noEvade && this.fx.evade && Math.random() < this.fx.evade) { Svc.UI?.notify(t('notMirrorEvade')); return 0; }
    const dot = o.type === 'fire' || o.type === 'bleed' || o.type === 'madness';
    if (this.fx.ward && !this.wardUsed && !dot) { this.wardUsed = true; Sfx.play('ward'); Svc.UI?.notify(t('notBellWard')); return 0; }
    let dmg = amount * this.takenMul; if (o.type === 'fire' && this.boons.pyro) return 0;
    this.hp -= dmg; this.dmgTaken += dmg; G.run.stats.dmgTaken += dmg; this.hurtT = 0.3;
    this.sanity = Math.max(0, this.sanity - dmg * 0.08 * this.horrorMul - (o.san || 0));
    if (!dot) {
      this.trauma = Math.min(1, this.trauma + clamp(dmg / 30, 0.2, 0.7)); R.post.dmg = Math.min(1, R.post.dmg + dmg / 25);
      R.post.flash = Math.max(R.post.flash, SETTINGS.reduceFlash ? 0.05 : 0.18); R.post.flashC = [0.5, 0.02, 0.02];
      Sfx.play('hurt'); Input.rumble(clamp(dmg / 30, 0.35, 1), 0.6, 160 + Math.min(200, dmg * 6));
      if (o.x != null) { Svc.UI?.dmgDir(Math.atan2(o.x - this.x, o.z - this.z)); const dx = this.x - o.x, dz = this.z - o.z, dl = Math.hypot(dx, dz) || 1; this.vx += dx / dl * 3; this.vz += dz / dl * 3; }
      Parts.blood(this.x, this.y + 1.2, this.z, 0, 0, 5, 0.6);
      if (o.src && this.fx.thorns && o.src.damage && !o.src.dead) o.src.damage(this.fx.thorns, { dirx: 0, dirz: 0, src: 'thorns' });
      if (this.atk.ph === 'charge') this.atk.ph = 'idle';
    }
    if (o.bleed) this.bleedT = Math.max(this.bleedT, 5);
    if (o.stun) this.stunT = Math.max(this.stunT, o.stun);
    if (this.hp <= 0) {
      if (this.fx.cheat && !this.ropeUsed) { this.ropeUsed = true; this.hp = 1; this.iframes = 1.2; Svc.UI?.notify(t('notRopeCheat'), 'bad'); Sfx.play('bell'); }
      else { this.hp = 0; this.die(o); }
    }
    Svc.UI?.stats(); return dmg;
  }

  die(o) {
    this.dead = true; this.deathT = 0;
    this.cause = o.cause || (o.src && o.src.def ? o.src.def.name : o.type === 'fire' ? 'fire' : o.type === 'bleed' ? 'bleed' : o.type === 'trap' ? 'trap' : o.type === 'madness' ? 'madness' : 'the dark');
    Sfx.play('death'); Svc.Game?.onPlayerDeath();
  }

  updateStatus(dt) {
    const safe = Svc.Game && Svc.Game.endingT > 0; if (safe) { this.burnT = 0; this.bleedT = 0; }
    if (this.burnT > 0 && this.boons.pyro) this.burnT = 0;
    if (this.burnT > 0) { this.burnT -= dt; this.hp -= 6 * dt; if (Math.random() < dt * 14) Parts.fire(this.x + rnd(-0.3, 0.3), this.y + rnd(0.2, 1.2), this.z + rnd(-0.3, 0.3), 0.6); if (this.hp <= 0) this.hurt(1, { type: 'fire', noEvade: true }); }
    if (this.bleedT > 0) { this.bleedT -= dt; this.hp -= 2.5 * dt; if (Math.random() < dt * 3) Parts.blood(this.x, this.y + 1, this.z, 0, 0, 2, 0.2); if (this.hp <= 0) this.hurt(1, { type: 'bleed', noEvade: true }); }
    if (this.regenT > 0) { this.regenT -= dt; this.hp = Math.min(this.maxHp, this.hp + 25 / 6 * this.healMul * dt); }
    if (this.fx.regen) this.hp = Math.min(this.maxHp, this.hp + this.fx.regen * dt);
    this.lightT -= dt; if (this.lightT <= 0) { this.lightT = 0.25; this.lightHere = lightLevelAt(this.x, this.z); }
    const lit = this.lanternOn && this.oil > 0;
    let dS = 0;
    if (this.lightHere > 0.2) dS += 0.9 * this.lightHere * (this.sanity < this.maxSan * 0.8 ? 1 : 0.2);
    else if (!lit) dS -= 1.9 * this.darkMul;
    else dS -= 0.08 * this.darkMul;
    if (G.hunter && !G.hunter.dead) { const d = Math.hypot(G.hunter.x - this.x, G.hunter.z - this.z); if (d < 12) dS -= (1 - d / 12) * 3.2 * this.horrorMul; }
    this.sanity = clamp(this.sanity + dS * dt, 0, this.maxSan);
    if (this.sanity <= 0) {
      if (!this.madFloor) { this.madFloor = true; Svc.UI?.bigMsg(t('bigMadnessTitle'), t('bigMadnessSub')); Sfx.play('stinger'); Svc.Game?.summonHunter(true); }
      if (!safe) { this.hp -= 1.2 * dt; if (this.hp <= 0) this.hurt(1, { type: 'madness', noEvade: true }); }
    }
    let v = lit ? (this.raised ? 1.35 : 1) : 0.3;
    if (!lit && this.fx.darkStealth) v *= 1 - this.fx.darkStealth;
    if (this.lightHere > 0.3) v = Math.max(v, 0.85);
    v *= lerp(1, 0.6, this.crouchT);
    if (this.flareT > 0) v = 1.6;
    this.visibility = v;
  }

  lanternLight() {
    if (!this.lanternOn || this.oil <= 0) return null;
    const oilF = smooth(0, 25, this.oil);
    let flick = 0.92 + 0.08 * Math.sin(G.t * 13.1) * Math.sin(G.t * 7.7);
    if (this.oil < 15) flick *= 0.7 + 0.3 * Math.abs(Math.sin(G.t * 23 + Math.sin(G.t * 3) * 4));
    if (G.hunter && !G.hunter.dead) { const d = Math.hypot(G.hunter.x - this.x, G.hunter.z - this.z); if (d < 11) flick *= clamp(d / 11, 0.45, 1) * (0.7 + 0.3 * Math.random()); }
    if (this.lanternFlick > 0) flick *= 0.3 + 0.7 * Math.random();
    const r = this.lanternR * (0.6 + 0.4 * oilF) * (1 + this.raiseT * 0.35) * (1 + this.flareT * 0.9);
    const i = (1.45 + this.raiseT * 0.9 + this.flareT * 5) * flick * (0.65 + 0.35 * oilF);
    const p = this.lanternPos || [this.x, this.y + 1.2, this.z];
    return { x: p[0], y: p[1], z: p[2], r, cr: 1.0 * i, cg: 0.7 * i, cb: 0.4 * i, k: 0.085 - this.raiseT * 0.03 };
  }

  weaponPose(w) {
    const A = this.atk, anim = WEAPONS[w.base].anim || 'slash', m = A.mirror ? -1 : 1, T = w.time || 0.6;
    const REST = anim === 'thrust' ? [[0.27, -0.3, -0.52], [-1.35, 0, 0.05]] : anim === 'chop' ? [[0.3, -0.34, -0.58], [-0.3, 0, 0.32]] : [[0.3, -0.34, -0.58], [-0.35, 0, 0.42]];
    const WIND = anim === 'thrust' ? [[0.28, -0.28, -0.32], [-1.35, 0, 0.05]] : anim === 'chop' ? [[0.26, 0.04, -0.44], [0.95, 0, 0.12]] : m > 0 ? [[0.42, -0.12, -0.44], [0.35, 0.25, -0.35]] : [[-0.02, -0.1, -0.47], [0.3, -0.3, 0.95]];
    const HIT = anim === 'thrust' ? [[0.2, -0.25, -0.98], [-1.35, 0, 0.05]] : anim === 'chop' ? [[0.12, -0.44, -0.66], [-1.55, 0, 0.1]] : m > 0 ? [[-0.22, -0.4, -0.64], [-1.25, -0.35, 1.25]] : [[0.52, -0.42, -0.62], [-1.2, 0.35, -0.95]];
    const mix = (a, b, k) => [[lerp(a[0][0], b[0][0], k), lerp(a[0][1], b[0][1], k), lerp(a[0][2], b[0][2], k)], [lerp(a[1][0], b[1][0], k), lerp(a[1][1], b[1][1], k), lerp(a[1][2], b[1][2], k)]];
    if (A.ph === 'windup') return mix(REST, WIND, smooth(0, T * 0.3, A.t));
    if (A.ph === 'charge') { const q = mix(REST, WIND, 1); const tr = Math.sin(G.t * 45) * 0.004 * A.charge; q[0][0] += tr; q[0][1] += tr + A.charge * 0.02; return q; }
    if (A.ph === 'strike') { const k = clamp(A.t / (T * 0.25), 0, 1); return mix(WIND, HIT, k * k * (3 - 2 * k)); }
    if (A.ph === 'recover') { const k = clamp(A.t / (T * 0.42), 0, 1); return mix(HIT, REST, 1 - (1 - k) * (1 - k)); }
    return REST;
  }

  drawViewmodel(camM) {
    const M = _vmM, time = G.t;
    const bob = this.bobAmp * SETTINGS.headBob;
    const bx = Math.cos(this.bobPh) * 0.014 * bob, by = Math.abs(Math.sin(this.bobPh)) * 0.02 * bob;
    const idle = Math.sin(time * 1.3) * 0.004, idle2 = Math.cos(time * 0.9) * 0.003;
    const sx = this.swayX || 0, sy = this.swayY || 0;
    const rt = this.raiseT, lx = lerp(-0.36, -0.15, rt) + bx * 0.6 + sx, ly = lerp(-0.02, 0.13, rt) - by + idle + sy, lz = lerp(-0.7, -0.72, rt);
    M4.copy(M, camM); M4.translate(M, lx, ly, lz); M4.rotateY(M, lerp(0.25, 0.05, rt)); M4.rotateZ(M, 0.05);
    R.draw(Models.handL, M);
    const lm = _vmLM; M4.copy(lm, M); M4.rotateZ(lm, this.lsx); M4.rotateX(lm, this.lsz); M4.scale(lm, 1.08, 1.08, 1.08); M4.translate(lm, 0, -0.33, 0);
    R.draw(Models.lantern, lm);
    M4.transformPoint(lm, 0, 0.1, 0, this._lanternPos); this.lanternPos = this._lanternPos;
    if (this.lanternOn && this.oil > 0) {
      const L = this.curLight; const k = L ? clamp(L.cr / 1.25, 0.3, 3.5) : 1;
      const fm = _vmFM; M4.copy(fm, lm); M4.translate(fm, 0, 0.09, 0); M4.scale(fm, 1, 1 + Math.sin(time * 17) * 0.1, 1);
      R.draw(Models.flameGeo, fm, null, [2.2 * k, 1.5 * k, 0.8 * k, 1]);
      R.draw(Models.lanternGlass, lm, [1, 1, 1, 0.5], [0.8 * k, 0.52 * k, 0.26 * k, 1]);
    }
    const w = this.weapon;
    let px, py, pz, rx, ry, rz;
    if (w.ranged) {
      px = 0.22; py = -0.25; pz = -0.52 + this.kick * 0.09;
      rx = 0.04 + this.kick * 0.45; ry = 0; rz = 0;
      if (this.reloadT > 0) { const q = 1 - this.reloadT / (w.reload * this.reloadMul); const k = Math.sin(q * Math.PI); py -= k * 0.15; rz += k * 0.9; rx += k * 0.6; }
    } else {
      const q = this.weaponPose(w);
      px = q[0][0]; py = q[0][1]; pz = q[0][2];
      rx = q[1][0]; ry = q[1][1]; rz = q[1][2];
    }
    if (this.swapT > 0) py -= smooth(0, 0.4, this.swapT) * 0.45;
    if (this.useT > 0) py -= 0.28;
    px += bx + idle2 + sx * 1.2; py += -by + idle + sy * 1.2;
    M4.copy(M, camM); M4.translate(M, px, py, pz); M4.rotateY(M, ry); M4.rotateX(M, rx); M4.rotateZ(M, rz);
    R.draw(Models.handR, M);
    if (w.base === 'cleaver' || w.base === 'axe') M4.rotateY(M, -1.15);
    R.draw(Models.weapons[w.base], M, null, w.base === 'censer' ? [0.5, 0.25, 0.05, 0] : null);
    if (w.light) { M4.transformPoint(M, 0, 0.5, 0, this._censerPos); this.censerPos = this._censerPos; }
  }
}

export function surfaceAt(x, z) {
  const L = G.L; const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL); if (!L.inb(cx, cz)) return 'stone';
  const f = L.fl[L.idx(cx, cz)];
  return f === TL.WOOD ? 'wood' : f === TL.TALLOW ? 'wax' : f === TL.DIRT ? 'dirt' : f === TL.MOSS ? 'wet' : f === TL.TILE ? 'tile' : f === TL.FLESH ? 'wax' : 'stone';
}
