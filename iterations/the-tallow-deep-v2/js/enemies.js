import { CELL, TAU, clamp, lerp, smooth, angDiff, FX, rnd, M4, SETTINGS, Input } from './core.js';
import { G, Svc } from './bus.js';
import { SPR } from './textures.js';
import { R } from './renderer.js';
import { mkLight } from './level.js';
import { RIGS } from './models.js';
import { ENEMIES, ELITES, endlessModifier } from './data.js';
import { t } from './i18n.js';
import { tmpM, collide, pointBlocked, Path, Parts, addDecal, addFire, flameSprite, Proj, rollLoot, lightLevelAt, snuffLightsNear } from './world.js';
import { Sfx } from './audio.js';
import { Meta } from './meta.js';

// V3: Pre-allocated scratch root matrices for zero-GC enemy & boss rendering
const _enRoot = M4.create();
const _bossRoot = M4.create();

/* =====================================================================
   ENEMIES & AI
   ===================================================================== */
class Enemy {
  constructor(type, x, z, elite = false, o = {}) {
    const D = ENEMIES[type]; this.type = type; this.def = D; this.x = x; this.z = z; this.y = 0;
    this.rig = RIGS[type]; this.pose = this.rig.pose(); this.yaw = o.rot != null ? o.rot : rnd(0, TAU);
    this.prevX = x; this.prevY = 0; this.prevZ = z; this.prevYaw = this.yaw;
    const f = G.run.floor, diff = G.run.diff, em = endlessModifier(f);
    const fBase = Math.min(f, 10);
    this.maxHp = D.hp * (type === 'eater' ? 1 : (1 + (fBase - 1) * 0.14) * diff.hp * em.hpMul);
    this.dmg = D.dmg * (1 + (fBase - 1) * 0.085) * diff.dmg * em.dmgMul;
    this.speedMul = em.speedMul; this.scale = o.scale || 1; this.radius = D.radius; this.height = D.height; this.name = D.name;
    if (elite && type !== 'eater' && type !== 'mimic' && type !== 'mourner') {
      const E = typeof elite === 'object' ? elite : FX.pick(ELITES);
      this.elite = E; this.maxHp *= E.hp; this.dmg *= E.dmg; this.speedMul *= E.speed; this.scale *= E.scale; this.name = E.name + ' ' + D.name.replace(/^The /, '');
    }
    this.hp = this.maxHp; this.state = o.state || 'idle'; this.aware = 0; this.thinkT = rnd(0, 0.3); this.path = null; this.pathT = 0; this.pi = 0;
    this.home = { x, z }; this.walkPh = rnd(0, 6); this.speed = 0; this.atk = null; this.atkT = 0; this.cool = rnd(0.5, 1.5);
    this.burnT = 0; this.bleedT = 0; this.stunT = 0; this.staggerT = 0; this.flinchT = 0; this.rootT = 0; this.meltT = 0;
    this.dead = false; this.deathT = 0; this.vx = 0; this.vz = 0; this.lastSeen = null; this.seeT = -99; this.canSee = false;
    this.idleT = rnd(1, 5); this.sndT = rnd(2, 8); this.twitchT = rnd(1, 5); this.twitch = [0, 0]; this.hpShowT = 0; this.stuckT = 0; this.lastPos = { x, z };
    this.goal = null; this.searchT = 0; this.phantom = !!o.phantom; this.dormant = false; this.flying = type === 'choir'; this.poise = type === 'wretch' ? 1.1 : type === 'crawler' ? 0.3 : 0.6;
    if (type === 'crawler') { this.fleeT = 0; this.dartT = rnd(2, 4); this.orbit = FX.chance(0.5) ? 1 : -1; }
    if (type === 'mourner') { this.banishT = 0; this.creep = 0; this.wasObserved = false; this.state = 'dormant'; }
    if (type === 'choir') { this.y = 0; this.hymnCD = rnd(3, 6); this.shotCD = rnd(1, 3); }
    if (type === 'wretch') { this.fireCD = rnd(4, 8); this.light = mkLight(x, 2.4, z, 'candle'); this.light.r = 6; this.light.base = 1.8; this.light.hostile = true; G.dynLights.push(this.light); }
    if (type === 'mimic') { this.dormant = true; this.state = 'dormant'; this.hopT = 0; }
    if (type === 'eater') { this.state = 'hunt'; this.aware = 2; this.snuffT = 0; this.restT = 0; this.light = mkLight(x, 2.6, z, 'fire'); this.light.cr = 1.0; this.light.cg = 0.22; this.light.cb = 0.06; this.light.r = 5.5; this.light.base = 1.3; this.light.k = 0.35; this.light.fl = 0.3; this.light.kind = 'maw'; this.light.hostile = true; G.dynLights.push(this.light); }
    if (this.phantom) { this.hp = this.maxHp = 1; this.state = 'hunt'; this.aware = 2; this.life = rnd(9, 14); }
  }
  get elitePrefix() { return this.elite ? this.elite.name : ''; }
  /* ---------------- perception ---------------- */
  perceive() {
    const P = G.P; if (P.dead) { this.canSee = false; if (this.state === 'hunt') this.state = 'idle'; return; }
    const dx = P.x - this.x, dz = P.z - this.z, d = Math.hypot(dx, dz);
    const range = this.def.sight * P.visibility * (this.state === 'hunt' ? 1.35 : 1) * (G.run && G.run.omenId === 'restless' ? 1.15 : 1);
    let see = false;
    if (d < range) {
      const ang = Math.abs(angDiff(this.yaw, Math.atan2(dx, dz)));
      if (this.state === 'hunt' || ang < this.def.fov / 2 || d < 2.4) see = G.L.los(this.x, this.z, P.x, P.z);
    }
    if (see) {
      const gain = 0.24 * (this.state === 'hunt' ? 4 : 1) * (1 + (range - d) / range * 3) * P.visibility;
      this.aware = Math.min(1.6, this.aware + gain); this.lastSeen = { x: P.x, z: P.z }; this.seeT = G.t;
    } else this.aware = Math.max(0, this.aware - 0.04);
    this.canSee = see;
    if (this.aware >= 1 && this.state !== 'hunt') this.startHunt();
    if (this.state === 'hunt' && !see && G.t - this.seeT > 7 && this.type !== 'eater') { this.state = 'search'; this.goal = this.lastSeen || { x: P.x, z: P.z }; this.searchT = 8; this.path = null; }
  }
  hear(x, z, radius, src) {
    if (this.phantom || this.dormant || this.type === 'eater' || this.type === 'mourner') return;
    const d = Math.hypot(x - this.x, z - this.z); if (d > radius) return;
    const heard = G.L.los(this.x, this.z, x, z) ? d < radius : d < radius * 0.6; if (!heard) return;
    if (this.state === 'hunt') { if (src === 'player' && !this.canSee) { this.lastSeen = { x, z }; this.seeT = G.t - 3; } return; }
    if (d < radius * 0.35 && src === 'player') { this.lastSeen = { x, z }; this.startHunt(); return; }
    this.state = 'investigate'; this.goal = { x, z }; this.path = null; this.searchT = 0;
    if (Math.random() < 0.5) this.vocal('alert');
  }
  lure(x, z, r) { if (this.dormant || this.type === 'eater' || this.type === 'mourner' || this.phantom) return; if (Math.hypot(x - this.x, z - this.z) < r) { this.state = 'investigate'; this.goal = { x, z }; this.path = null; this.aware = 0; this.lureT = 6; } }
  startHunt() {
    const first = this.state !== 'hunt';
    this.state = 'hunt'; this.aware = Math.max(this.aware, 1.2); this.path = null;
    // a hunt begun by a blow or a noise counts as fresh contact, so it isn't abandoned on the next thought
    if (first) this.seeT = Math.max(this.seeT, G.t);
    if (first && !this.phantom) {
      if (G.t - (this.alertT == null ? -99 : this.alertT) > 4) { this.alertT = G.t; this.vocal('alert'); }
      const P = G.P; if (!P.seenTypes.has(this.type) && this.canSee) {
        P.seenTypes.add(this.type); const h = (this.type === 'mourner' || this.type === 'eater' ? 10 : this.type === 'wretch' ? 6 : 4) * P.horrorMul;
        P.sanity = Math.max(0, P.sanity - h); Meta.seeEnemy(this.type);
        if (Math.hypot(P.x - this.x, P.z - this.z) < 12) Sfx.play('stinger', { vol: 0.6 });
      }
      Svc.Game?.onAlert(this);
    }
  }
  vocal(kind) {
    if (this.phantom) { if (kind === 'alert') Sfx.play('whisper', { pos: this }); return; }
    const t = this.type; const s = { hollow: 'groan', crawler: 'skitter', choir: 'choir', wretch: 'wretch', eater: 'eater', mourner: 'moan', mimic: 'mimic' }[t];
    Sfx.play(kind === 'alert' ? (t === 'crawler' ? 'shriek' : t === 'hollow' ? 'growl' : s) : s, { pos: this, pitch: this.elite ? 0.85 : 1 });
  }
  flared(d) {
    const P = G.P;
    switch (this.type) {
      case 'crawler': this.stunT = 2.6; this.fleeT = 4; this.vocal('alert'); break;
      case 'hollow': this.stunT = 1.4; break;
      case 'choir': this.atk = null; this.stunT = 2; this.hymnCD = Math.max(this.hymnCD, 4); break;
      case 'wretch': this.meltT = 6; this.stunT = 0.8; Svc.UI?.float(this.x, 2.2, this.z, t('floatMelting'), 'crit'); break;
      case 'mourner': if (this.state !== 'dormant' || d < 10) { this.banish(); Meta.achieve('banish'); Svc.UI?.notify(t('notMournerBanish')); } break;
      case 'eater': this.stunT = 3.5; this.atk = null; Sfx.play('eaterHurt', { pos: this }); Svc.UI?.notify(t('notEaterBlind')); break;
      case 'mimic': if (!this.dormant) this.stunT = 1.5; break;
    }
    if (this.type !== 'mourner' && this.type !== 'eater' && this.state !== 'hunt') this.startHunt();
  }
  /* ---------------- damage ---------------- */
  damage(amount, o = {}) {
    if (this.dead) return 0;
    if (this.phantom) { this.vanish(); return 0; }
    if (this.dormant) { this.wake(); }
    if (this.type === 'mourner' && !o.holy) { Parts.sparks(this.x, 1.3, this.z, 6, [0.7, 0.7, 0.9], 2); Sfx.play('clang', { pos: this }); if (o.src === 'melee') Svc.UI?.float(this.x, 2.2, this.z, t('floatImmune')); return 0; }
    if (this.type === 'eater') { Parts.sparks(this.x, 1.8, this.z, 4, [0.6, 0.3, 0.2], 2); this.flinchT = 0.2; if (o.src === 'melee') Svc.UI?.float(this.x, 3, this.z, t('floatImmune')); return 0; }
    let dmg = amount * (this.meltT > 0 ? 1.5 : 1) * (o.src === 'fire' && G.P.boons.pyro ? 1.5 : 1);
    if (this.type === 'wretch' && o.src === 'fire') dmg *= 0.2;
    this.hp -= dmg; this.hpShowT = 3.5; G.run.stats.dmgDealt += dmg;
    if (o.src !== 'burn' && o.src !== 'bleed') {
      const col = this.type === 'wretch' ? [0.8, 0.65, 0.3] : this.type === 'choir' ? [0.8, 0.75, 0.6] : null;
      if (col) for (let i = 0; i < 8; i++) Parts.add({ x: this.x, y: 1.2, z: this.z, vx: rnd(-2, 2) + (o.dirx || 0) * 2, vy: rnd(0.5, 3), vz: rnd(-2, 2) + (o.dirz || 0) * 2, life: 0.8, size: 0.05, size2: 0.02, r: col[0], g: col[1], b: col[2], a: 1, a2: 1, spr: SPR.DROP, grav: 9.8, lit: 1, add: 0, floor: 'stick' });
      else Parts.blood(this.x, this.height * this.scale * 0.6, this.z, o.dirx || 0, o.dirz || 0, o.crit ? 16 : 9);
      Sfx.play(o.crit ? 'hitCrit' : 'hit', { pos: this, wax: this.type === 'wretch', bone: this.type === 'choir' });
      if (Math.random() < 0.35 && this.type !== 'choir') addDecal(this.x + (o.dirx || 0) * 0.6, this.z + (o.dirz || 0) * 0.6, rnd(0.5, 1.0));
      this.flinchT = 0.25;
      if ((o.stagger || 0) >= this.poise || o.crit) { this.staggerT = 0.45 + (o.stagger || 0) * 0.35; if (this.atk && this.type !== 'wretch') this.atk = null; }
      const kb = (o.knock || 0) * 3.2 / this.scale / (this.type === 'wretch' ? 2 : 1); this.vx += (o.dirx || 0) * kb; this.vz += (o.dirz || 0) * kb;
      if (SETTINGS.dmgNumbers) Svc.UI?.float(this.x, this.height * this.scale + 0.2, this.z, Math.round(dmg) + (o.crit ? '!' : ''), o.crit ? 'crit' : '');
    }
    if (o.bleed) this.bleedT = 4; if (o.burn) { this.burnT = Math.max(this.burnT, 4); this.burnSrc = 'player'; }
    if (this.state !== 'hunt') { this.lastSeen = { x: G.P.x, z: G.P.z }; this.startHunt(); }
    if (this.hp <= 0) this.die(o);
    return dmg;
  }
  flinch() { this.flinchT = 0.2; }
  die(o = {}) {
    if (this.dead) return; this.dead = true; this.deathT = 0; this.atk = null;
    const P = G.P, run = G.run;
    if (this.phantom) return;
    run.stats.kills++; run.stats.killsBy[this.type] = (run.stats.killsBy[this.type] || 0) + 1;
    P.gainXP(this.def.xp * (1 + run.floor * 0.06) * (this.elite ? 2.5 : 1));
    Meta.killEnemy(this.type); if (run.stats.kills === 1 || this.type === 'hollow') Meta.achieve('kill1');
    if (this.type === 'mimic') Meta.achieve('mimic');
    if (o.src === 'fire' || o.src === 'burn') { run.stats.burned++; if (run.stats.burned >= 3) Meta.achieve('pyre'); }
    if (P.boons.blood) P.hp = Math.min(P.maxHp, P.hp + 4 * P.boons.blood);
    if (P.cls === 'penitent') P.hp = Math.min(P.maxHp, P.hp + 3);
    if (P.fx.killSan) P.sanity = Math.min(P.maxSan, P.sanity + P.fx.killSan);
    if (P.fx.execHeal && this.staggerT > 0) P.hp = Math.min(P.maxHp, P.hp + P.fx.execHeal);
    const kw = o.src === 'melee' ? P.melee : o.src === 'gun' ? P.ranged : null; if (kw && kw.cursed) P.sanity = Math.max(0, P.sanity - 3);
    Sfx.play('death_' + (this.type === 'crawler' ? 'crawler' : this.type === 'choir' ? 'choir' : 'generic'), { pos: this });
    addDecal(this.x, this.z, this.type === 'choir' ? 0.8 : 1.7 * this.scale);
    if (this.light) { this.light.on = false; const i = G.dynLights.indexOf(this.light); if (i >= 0) G.dynLights.splice(i, 1); }
    const loot = rollLoot(this.type === 'mimic' ? 'mimic' : this.elite ? 'elite' : 'enemy', P); Svc.Game?.grantLoot(loot, this.x, this.z, true);
    if (this.type === 'wretch') { this.boomT = 1.1; Sfx.play('wretchBurst', { pos: this }); }
    if (this.type === 'choir') { for (let i = 0; i < 5; i++) Parts.add({ x: this.x, y: 1.5, z: this.z, vx: rnd(-2, 2), vy: rnd(0, 2), vz: rnd(-2, 2), life: 2, size: 0.12, size2: 0.12, r: 0.8, g: 0.75, b: 0.6, a: 1, a2: 1, spr: SPR.DUST, grav: 9.8, lit: 1, add: 0, floor: 'stick' }); }
    Svc.UI?.stats();
  }
  vanish() { if (this.dead) return; this.dead = true; this.deathT = 99; Parts.smoke(this.x, 1, this.z, 6, 0.08, 0.8); Sfx.play('whisper', { pos: this, vol: 0.5 }); }
  wake() { if (!this.dormant) return; this.dormant = false; if (this.box) this.box.on = false; this.state = 'hunt'; this.aware = 2; this.lastSeen = { x: G.P.x, z: G.P.z }; Sfx.play('mimic', { pos: this }); Meta.seeEnemy('mimic'); }
  banish() {
    this.banishT = 28; this.state = 'banished'; Parts.smoke(this.x, 1.2, this.z, 10, 0.05, 1.2);
    // teleport far away, out of sight
    const L = G.L; let best = null, bd = 0;
    for (let i = 0; i < 60; i++) { const k = FX.int(0, L.W * L.H - 1); if (!L.walk[k]) continue; const x = (k % L.W + 0.5) * CELL, z = ((k / L.W | 0) + 0.5) * CELL; const d = Math.hypot(x - G.P.x, z - G.P.z); if (d > bd && !L.los(x, z, G.P.x, G.P.z)) { bd = d; best = { x, z }; } }
    if (best) { this.x = this.prevX = best.x; this.z = this.prevZ = best.z; }
  }
  // label/interact when dormant (mimic pretends to be a chest)
  label() { if (!this.dormant) return null; return [t('actOpenChest'), G.P.fx.trapSight ? `<span class="blood">${t('actMimicBreath')}</span>` : null]; }
  interact() { if (!this.dormant) return; this.wake(); const P = G.P; P.hurt(this.dmg * 0.8, { x: this.x, z: this.z, src: this, san: 6 }); Svc.UI?.notify(t('notMimicBite'), 'bad'); }
  /* ---------------- movement ---------------- */
  faceTo(x, z, rate, dt) { const want = Math.atan2(x - this.x, z - this.z); this.yaw += clamp(angDiff(this.yaw, want), -rate * dt, rate * dt); }
  steer(tx, tz, speed, dt, face = true) {
    const dx = tx - this.x, dz = tz - this.z, d = Math.hypot(dx, dz); if (d < 0.05) { this.speed = 0; return; }
    let wx = dx / d, wz = dz / d;
    for (const o of G.enemies) { if (o === this || o.dead || o.flying !== this.flying) continue; const ox = this.x - o.x, oz = this.z - o.z, od = Math.hypot(ox, oz), min = (this.radius + o.radius) * 1.1; if (od < min && od > 0.001) { wx += ox / od * (min - od) * 2.5; wz += oz / od * (min - od) * 2.5; } }
    const wl = Math.hypot(wx, wz) || 1; wx /= wl; wz /= wl;
    const step = Math.min(speed * dt, d);
    this.x += wx * step; this.z += wz * step; this.speed = speed;
    if (face) this.faceTo(this.x + wx, this.z + wz, 7, dt);
  }
  // Follow a planned route to (tx, tz). Sets this.arrived once there (or as close as the room allows).
  pathTo(tx, tz, speed, dt, repath = 0.7) {
    this.arrived = false; this.directT = (this.directT || 0) - dt;
    if (this.directT <= 0 || Math.abs(tx - this.dtx) + Math.abs(tz - this.dtz) > 1.2) {
      this.directT = 0.18 + rnd(0, 0.1); this.dtx = tx; this.dtz = tz;
      this.direct = Math.hypot(tx - this.x, tz - this.z) < 16 && G.L.los(this.x, this.z, tx, tz, false) && this.clearLine(tx, tz);
    }
    if (this.direct) { this.path = null; if (Math.hypot(tx - this.x, tz - this.z) < 0.45) { this.arrived = true; this.speed = 0; } else this.steer(tx, tz, speed, dt); return; }
    this.pathT -= dt;
    const key = (tx / CELL | 0) + ',' + (tz / CELL | 0);
    if (!this.path || this.pathT <= 0 || this.goalKey !== key) {
      this.pathT = repath + rnd(0, 0.3); this.goalKey = key; this.pi = 0;
      // fine routes thread between furniture; long hauls (or goals the fine search gave up on) use the cell graph
      const fine = this.fineMiss !== key && Math.hypot(tx - this.x, tz - this.z) < 30 ? Path.fine(this.x, this.z, tx, tz) : null;
      if (!fine) this.fineMiss = key;
      this.path = fine || Path.find(this.x, this.z, tx, tz);
      if (this.path) { // skip nodes we can see past
        while (this.path.length - this.pi > 1 && G.L.los(this.x, this.z, this.path[this.pi + 1][0], this.path[this.pi + 1][1], false) && this.clearLine(this.path[this.pi + 1][0], this.path[this.pi + 1][1])) this.pi++;
      }
    }
    if (!this.path) { this.steer(tx, tz, speed, dt); return; }
    if (this.pi < this.path.length) { const n = this.path[this.pi]; if (Math.hypot(n[0] - this.x, n[1] - this.z) < 0.45) this.pi++; }
    if (this.pi >= this.path.length) {
      // end of the route: close the last gap if it is open ground, otherwise we are as near as we can get
      if (Math.hypot(tx - this.x, tz - this.z) > 0.45 && !pointBlocked(tx, tz)) this.steer(tx, tz, speed, dt); else { this.arrived = true; this.speed = 0; }
      this.pathT = Math.min(this.pathT, 0.25); return;
    }
    const m = this.path[this.pi]; this.steer(m[0], m[1], speed, dt);
  }
  // is the straight line to (tx, tz) clear for our body? (three parallel rays, body-width apart)
  clearLine(tx, tz) {
    const dx = tx - this.x, dz = tz - this.z, d = Math.hypot(dx, dz); if (d < 0.05) return true;
    const r = Math.min(this.radius * this.scale, 0.3), px = -dz / d * r, pz = dx / d * r, n = Math.ceil(d / 0.45);
    for (let i = 1; i < n; i++) { const t = i / n, x = this.x + dx * t, z = this.z + dz * t; if (pointBlocked(x, z) || pointBlocked(x + px, z + pz) || pointBlocked(x - px, z - pz)) return false; }
    return true;
  }
  wander(dt) {
    this.idleT -= dt;
    if (this.goal) { this.pathTo(this.goal.x, this.goal.z, this.def.speed * this.speedMul * 0.7, dt, 2); if (this.arrived || Math.hypot(this.goal.x - this.x, this.goal.z - this.z) < 0.6) { this.goal = null; this.idleT = rnd(3, 8); } }
    else if (this.idleT <= 0) {
      const L = G.L; for (let i = 0; i < 12; i++) { const gx = Math.floor(this.home.x / CELL) + FX.int(-3, 3), gz = Math.floor(this.home.z / CELL) + FX.int(-3, 3); if (L.inb(gx, gz) && L.walk[L.idx(gx, gz)]) { this.goal = { x: (gx + rnd(0.3, 0.7)) * CELL, z: (gz + rnd(0.3, 0.7)) * CELL }; break; } }
      this.idleT = rnd(2, 5);
    } else this.speed = 0;
  }
  /* ---------------- attacks ---------------- */
  startAttack(kind = 'melee') { this.atk = kind; this.atkT = 0; this.atkHit = false; if (kind === 'melee') Sfx.play(this.type === 'wretch' ? 'wretch' : this.type === 'crawler' ? 'skitter' : this.type === 'eater' ? 'eater' : 'attack', { pos: this, vol: 0.9 }); }
  updateMelee(dt, P, d) {
    const D = this.def; this.atkT += dt;
    const wind = D.windup * (this.elite && this.elite.id === 'swift' ? 0.8 : 1);
    if (this.atkT < wind) { this.faceTo(P.x, P.z, this.type === 'crawler' ? 10 : 4, dt); if (this.type === 'hollow' && d > 1.2) this.steer(P.x, P.z, 1.6, dt, false); if (this.type === 'crawler' && d > 1.0) this.steer(P.x, P.z, 6, dt, false); }
    else if (!this.atkHit) {
      this.atkHit = true;
      const ang = Math.abs(angDiff(this.yaw, Math.atan2(P.x - this.x, P.z - this.z)));
      if (d < D.reach * this.scale + P.radius + 0.25 && ang < 1.25 && G.L.los(this.x, this.z, P.x, P.z)) {
        const o = { x: this.x, z: this.z, src: this, bleed: (this.elite && this.elite.bleed) || (this.type === 'crawler' && Math.random() < 0.3) };
        if (this.type === 'eater') { o.san = 22; o.stun = 0.4; }
        const dealt = P.hurt(this.dmg * (this.phantom ? 0 : 1), o);
        if (this.phantom) { P.sanity = Math.max(0, P.sanity - 9); this.vanish(); }
        if (dealt && this.elite && this.elite.burn) P.burnT = Math.max(P.burnT, 2);
        if (this.type === 'eater') { this.restT = 2.2; }
      } else if (this.type === 'eater') this.restT = 0.5;
      Sfx.play('swingE', { pos: this });
    } else if (this.atkT > wind + D.recover) { this.atk = null; this.cool = rnd(0.3, 1.0); }
  }
  /* ---------------- main update ---------------- */
  update(dt) {
    this.prevX = this.x; this.prevY = this.y; this.prevZ = this.z; this.prevYaw = this.yaw;
    const P = G.P;
    if (this.dead) {
      this.deathT += dt;
      if (this.boomT > 0) { this.boomT -= dt; if (Math.random() < 0.5) Parts.fire(this.x, 1.0, this.z, 1.2); if (this.boomT <= 0) { Sfx.play('explode', { pos: this }); addFire(this.x, this.z, 2.4, 5, 12, 'enemy'); for (let i = 0; i < 30; i++) Parts.fire(this.x, 0.8, this.z, 2); const d = Math.hypot(P.x - this.x, P.z - this.z); if (d < 2.8) P.hurt(20 * G.run.diff.dmg, { x: this.x, z: this.z, type: 'explode', cause: 'a bursting Wretch' }); for (const e of G.enemies) if (e !== this && !e.dead && Math.hypot(e.x - this.x, e.z - this.z) < 2.8) e.damage(25, { src: 'fire' }); P.trauma = Math.min(1, P.trauma + 0.5); } }
      if (this.deathT > 22 && this.deathT < 90) this.fade = clamp((this.deathT - 22) / 3, 0, 1);
      if (this.deathT > 25) this.remove = true;
      this.animate(dt); return;
    }
    // timers & status
    this.thinkT -= dt; this.cool -= dt; this.staggerT -= dt; this.flinchT -= dt; this.stunT -= dt; this.rootT -= dt; this.meltT -= dt; this.hpShowT -= dt;
    if (this.burnT > 0) { this.burnT -= dt; const bd = 7 * dt * (P.boons.pyro ? 1.5 : 1); if (this.type !== 'wretch') { this.hp -= bd; this.hpShowT = 2; if (Math.random() < dt * 18) Parts.fire(this.x + rnd(-0.3, 0.3), rnd(0.3, this.height * this.scale), this.z + rnd(-0.3, 0.3), 0.7); if (this.hp <= 0) this.die({ src: 'burn' }); } }
    if (this.bleedT > 0) { this.bleedT -= dt; this.hp -= 3 * dt; if (Math.random() < dt * 4) Parts.blood(this.x, 1, this.z, 0, 0, 1, 0.3); if (this.hp <= 0) this.die({ src: 'bleed' }); }
    if (this.dead) return;
    if (this.phantom) { this.life -= dt; if (this.life <= 0) { this.vanish(); return; } }
    const d = Math.hypot(P.x - this.x, P.z - this.z);
    // an apparition only stands and watches, and is gone when you come close or lift the light to it
    if (this.apparition) { this.speed = 0; this.faceTo(P.x, P.z, 3, dt); if (d < 5.5 || (P.raised && P.lanternOn && d < P.lanternR)) this.vanish(); this.animate(dt); return; }
    if (this.stunT > 0 || this.staggerT > 0 || this.rootT > 0) { this.speed = 0; if (this.type === 'crawler' && this.fleeT > 0 && this.stunT <= 0 && this.rootT <= 0) { } else { this.physics(dt); this.animate(dt); return; } }
    const B = BEHAVIOR[this.type] || BEHAVIOR.hollow;
    B(this, dt, P, d);
    this.physics(dt);
    this.animate(dt);
    // ambient vocalization
    this.sndT -= dt; if (this.sndT <= 0) { this.sndT = this.state === 'hunt' ? rnd(2.5, 5) : rnd(6, 14); if (d < 22 && this.type !== 'mourner' && !this.dormant) this.vocal('idle'); }
    // stuck detection
    const mv = Math.hypot(this.x - this.lastPos.x, this.z - this.lastPos.z);
    if (this.speed > 0.5 && mv < this.speed * dt * 0.15) { this.stuckT += dt; if (this.stuckT > 0.8) { this.stuckT = 0; this.path = null; this.x += rnd(-0.3, 0.3); this.z += rnd(-0.3, 0.3); } } else this.stuckT = 0;
    // footfalls (the Mourner makes no sound at all; the Choir floats)
    if (!this.flying && this.type !== 'mourner' && mv > 0.002 && mv < 1) {
      this.stepAcc = (this.stepAcc || 0) + mv; const stride = { crawler: 0.75, eater: 1.7, wretch: 1.25, mimic: 1.1 }[this.type] || 1.05;
      if (this.stepAcc > stride) { this.stepAcc = 0; this.stepN = (this.stepN || 0) + 1; if (this.type === 'eater' && d < 40) Sfx.play('stepEater', { pos: this }); else if (d < 28) Sfx.play('stepE', { pos: this, low: true, kind: this.type, drag: this.type === 'hollow' && this.stepN % 2 === 0, vol: this.state === 'hunt' ? 1 : 0.7 }); }
    }
    this.lastPos.x = this.x; this.lastPos.z = this.z;
  }
  physics(dt) {
    if (Math.abs(this.vx) + Math.abs(this.vz) > 0.01) { this.x += this.vx * dt; this.z += this.vz * dt; const k = Math.exp(-7 * dt); this.vx *= k; this.vz *= k; }
    const p = { x: this.x, z: this.z };
    collide(p, this.radius * Math.min(this.scale, 1.1), 'enemy', b => { if (b.kind === 'door' && b.ref && this.type !== 'mourner') b.ref.openBy(this); });
    this.x = p.x; this.z = p.z;
    if (this.light) { this.light.x = this.x; this.light.z = this.z; this.light.y = (this.type === 'eater' ? 2.7 : 2.3) * this.scale; this.light.dim = this.meltT > 0 ? 1.4 : this.stunT > 0 && this.type === 'eater' ? 0.3 : 1; }
  }
  /* ---------------- animation ---------------- */
  animate(dt) { (POSES[this.type] || POSES.humanoid)(this, dt); }
  draw(alpha = 1) {
    if (this.type === 'mourner' && this.state === 'banished') return;
    const a = clamp(alpha, 0, 1);
    const rx = lerp(this.prevX, this.x, a), ry = lerp(this.prevY, this.y, a), rz = lerp(this.prevZ, this.z, a);
    const ryaw = this.prevYaw + angDiff(this.prevYaw, this.yaw) * a;
    M4.identity(_enRoot); M4.translate(_enRoot, rx, ry, rz); M4.rotateY(_enRoot, ryaw);
    if (this.dead && this.type !== 'mimic' && this.type !== 'choir') { const k = smooth(0, 0.7, this.deathT); M4.translate(_enRoot, 0, 0, -k * 0.3 * this.height * 0.3); M4.rotateX(_enRoot, -k * Math.PI / 2 * (this.type === 'crawler' ? 0.2 : 1)); }
    if (this.scale !== 1) M4.scale(_enRoot, this.scale, this.scale, this.scale);
    let dis = 0; if (this.fade) dis = this.fade; if (this.phantom) dis = 0.45 + 0.2 * Math.sin(G.t * 9); if (this.elite && this.elite.shroud) dis = Math.max(dis, 0.55 * smooth(3, 9, Math.hypot(G.P.x - rx, G.P.z - rz)));
    const tint = dis > 0 || this.flinchT > 0 || this.meltT > 0 ? [this.flinchT > 0 ? 1.8 : this.meltT > 0 ? 1.3 : 1, this.flinchT > 0 ? 1.2 : 1, this.flinchT > 0 ? 1.2 : 0.9, dis] : null;
    if (this.type === 'mimic') { const j = this.rig.j; this.rig.parts[j.eyeL].hide = this.rig.parts[j.eyeR].hide = !!this.eyesHidden; this.rig.parts[j.tongue].hide = !!this.eyesHidden; }
    this.rig.draw(_enRoot, this.pose, tint, null, this.occIdx != null ? this.occIdx : -1);
    if (this.light) { const h = this.type === 'eater' ? this.rig.worldPos(this.rig.j.maw, 0, 0, 0.25) : this.rig.worldPos(this.rig.j.wick, 0, 0.15, 0); this.light.x = h[0]; this.light.y = h[1]; this.light.z = h[2]; }
    // eye glints — visible in darkness
    if (!this.dead || this.deathT < 0.5) {
      const eyeCol = this.type === 'crawler' ? [1.4, 1.2, 0.4] : this.type === 'hollow' ? [0.7, 0.6, 0.45] : this.type === 'choir' ? [0.5, 0.8, 1.5] : null;
      const wind = this.atk === 'melee' && this.atkT < this.def.windup ? this.atkT / this.def.windup : 0;
      if (eyeCol && this.rig.j.eyes) for (const ei of this.rig.j.eyes) { const p = this.rig.worldPos(ei); R.sprite(p[0], p[1], p[2], 0.09 * this.scale * (1 + wind * 1.6), eyeCol[0] * (1 + wind * 1.4), eyeCol[1] * (1 - wind * 0.55), eyeCol[2] * (1 - wind * 0.75), 0.9 * (1 - dis), SPR.GLOW, 0, 0, 1); }
      if (this.type === 'choir' && !this.dead) for (let k = 0; k < 5; k++) { const p = this.rig.worldPos(6 + k, 0, 0, 0.17); R.sprite(p[0], p[1], p[2], 0.12, 0.3, 0.5, 1.1, 0.9, SPR.EYES, 0, 0, 1); }
      if (this.type === 'wretch') { const p = this.rig.worldPos(this.rig.j.wick, 0, 0.12, 0); flameSprite(p[0], p[1], p[2], 2.2, 1); }
      if (this.type === 'eater' && !this.dead) { const p = this.rig.worldPos(this.rig.j.maw, 0, 0, 0.03); R.sprite(p[0], p[1], p[2], 0.25, 0.6, 0.1, 0.02, 0.8, SPR.GLOW, 0, 0, 1); if (Math.random() < 0.3) Parts.add({ x: this.x + rnd(-0.4, 0.4), y: rnd(0.5, 3), z: this.z + rnd(-0.4, 0.4), vy: rnd(0.1, 0.4), life: 1.6, size: 0.3, size2: 1.0, r: 0.02, g: 0.015, b: 0.015, a: 0.5, a2: 0, spr: SPR.SMOKE, add: 0 }); }
      if (this.burnT > 0 && Math.random() < 0.3) Parts.fire(this.x + rnd(-0.2, 0.2), rnd(0.3, 1.5) * this.scale, this.z + rnd(-0.2, 0.2), 0.6);
    }
  }
}

/* ---------------- behaviors ---------------- */
const BEHAVIOR = {
  hollow(e, dt, P, d) {
    if (e.thinkT <= 0) { e.thinkT = 0.18 + rnd(0, 0.12); e.perceive(); }
    if (e.atk) { e.updateMelee(dt, P, d); return; }
    if (e.state === 'hunt') {
      const tgt = e.canSee ? P : e.lastSeen || P;
      if (e.canSee && d < e.def.reach * e.scale + 0.35 && e.cool <= 0) { e.startAttack(); return; }
      let sp = e.def.hunt * e.speedMul;
      if (e.type === 'hollow' && e.canSee && d > 2.2 && d < 4.5 && (e.lunge || 0) <= 0 && Math.random() < dt * 0.9) { e.lunge = 0.55; }
      if ((e.lunge || 0) > 0) { e.lunge -= dt; sp *= 2.1; }
      if (e.meltT > 0) sp *= 0.6;
      e.pathTo(tgt.x, tgt.z, sp, dt);
      if (!e.canSee && e.lastSeen && (e.arrived || Math.hypot(e.lastSeen.x - e.x, e.lastSeen.z - e.z) < 0.8)) { e.state = 'search'; e.goal = null; e.searchT = 5; }
    } else if (e.state === 'investigate' || e.state === 'search') {
      if (e.goal) { e.pathTo(e.goal.x, e.goal.z, e.def.speed * e.speedMul * 1.15, dt, 1.2); if (e.arrived || Math.hypot(e.goal.x - e.x, e.goal.z - e.z) < 0.8) { e.goal = null; e.searchT = rnd(3, 6); } }
      else { e.searchT -= dt; e.yaw += Math.sin(G.t * 1.3 + e.x) * dt * 1.5; e.speed = 0; if (e.searchT <= 0) { e.state = 'idle'; e.home = { x: e.x, z: e.z }; } }
    } else e.wander(dt);
    if (e.type === 'wretch' && e.state === 'hunt') { e.fireCD -= dt; if (e.fireCD <= 0) { e.fireCD = rnd(5, 9); addFire(e.x, e.z, 1.1, 5, 9, 'enemy'); } }
  },
  wretch(e, dt, P, d) { BEHAVIOR.hollow(e, dt, P, d); },
  crawler(e, dt, P, d) {
    if (e.thinkT <= 0) { e.thinkT = 0.15 + rnd(0, 0.1); e.perceive(); }
    e.fleeT -= dt; e.dartT -= dt; e.dartIn = (e.dartIn || 0) - dt;
    if (e.atk) { e.updateMelee(dt, P, d); if (!e.atk) { e.fleeT = rnd(0.6, 1.4); } return; }
    if (e.state !== 'hunt') { BEHAVIOR.hollow(e, dt, P, d); return; }
    const lampR = P.lanternOn && P.oil > 0 ? P.lanternR * (P.raised ? 0.75 : 0.55) : 0;
    const inLight = lampR > 0 && d < lampR && e.canSee;
    if (P.raised && inLight && e.fleeT <= 0 && (e.lastScreech || 0) < G.t - 2) { e.fleeT = rnd(1.5, 2.5); e.lastScreech = G.t; e.vocal('alert'); }
    if (e.fleeT > 0) { const ax = e.x - P.x, az = e.z - P.z, al = Math.hypot(ax, az) || 1; e.pathTo(e.x + ax / al * 3, e.z + az / al * 3, e.def.hunt * e.speedMul * 1.1, dt, 0.4); return; }
    const facingAway = Math.abs(angDiff(Math.atan2(e.x - P.x, e.z - P.z), Math.atan2(-Math.sin(P.yaw), -Math.cos(P.yaw)))) > 1.9;
    // every few seconds it darts in to bite; otherwise it circles at the edge of the light
    if (e.dartT <= 0) { e.dartT = rnd(2.5, 5); e.dartIn = rnd(0.9, 1.5); if (d < lampR + 4) e.vocal('idle'); }
    if (lampR > 0 && d < lampR + 2.5 && !facingAway && e.dartIn <= 0 && e.canSee) {
      // circle at the edge of the light
      const ang = Math.atan2(e.x - P.x, e.z - P.z) + e.orbit * 0.9 * dt * 2; const r = lampR + 0.6;
      e.steer(P.x + Math.sin(ang) * r, P.z + Math.cos(ang) * r, e.def.hunt * e.speedMul * 0.8, dt, false); e.faceTo(P.x, P.z, 8, dt);
      if (Math.random() < dt * 0.4) e.orbit *= -1;
      return;
    }
    const tgt = e.canSee ? P : e.lastSeen || P;
    if (e.canSee && d < e.def.reach + 0.4 && e.cool <= 0) { e.startAttack(); return; }
    e.pathTo(tgt.x, tgt.z, e.def.hunt * e.speedMul * (e.dartIn > 0 ? 1.15 : 1), dt, 0.5);
  },
  mourner(e, dt, P, d) {
    if (e.state === 'banished') { e.banishT -= dt; if (e.banishT <= 0) { e.state = 'hunt'; } return; }
    const cp = Math.cos(P.pitch), fx = -Math.sin(P.yaw) * cp, fz = -Math.cos(P.yaw) * cp;
    const dx = e.x - P.x, dz = e.z - P.z; const cos = (dx * fx + dz * fz) / (d || 1);
    const halfFov = (SETTINGS.fov * Math.PI / 180) * 0.5 * (R.w / R.h) * 0.62;
    const inView = cos > Math.cos(Math.min(1.35, halfFov + 0.1)) && G.L.los(P.x, P.z, e.x, e.z);
    const litSee = (P.lanternOn && P.oil > 0 && d < P.lanternR * 1.1) || lightLevelAt(e.x, e.z) > 0.25 || d < 2.2;
    const observed = inView && litSee && !P.dead;
    if (e.state === 'dormant') { if (observed && d < 16) { e.state = 'hunt'; Meta.seeEnemy('mourner'); if (!P.seenTypes.has('mourner')) { P.seenTypes.add('mourner'); P.sanity = Math.max(0, P.sanity - 10 * P.horrorMul); Sfx.play('stinger'); Svc.UI?.hint('mourner', t('hintMourner')); } } e.speed = 0; return; }
    if (observed) { if (!e.wasObserved && d < 8) { Sfx.play('moan', { pos: e, vol: 0.8 }); if (d < 4) Sfx.play('stinger', { vol: 0.5 }); } e.wasObserved = true; e.speed = 0; return; }
    e.wasObserved = false;
    if (d > 40) return;
    e.creep = clamp(1 - d / 12, 0, 1);
    if (d < e.def.reach + P.radius) {
      P.hurt(e.dmg, { x: e.x, z: e.z, src: e, san: 18, cause: 'the Mourner' }); Sfx.play('scream', { pos: e }); e.banish(); return;
    }
    e.pathTo(P.x, P.z, e.def.hunt * (d < 6 ? 0.8 : 1), dt, 0.4); e.faceTo(P.x, P.z, 20, dt);
  },
  choir(e, dt, P, d) {
    if (e.thinkT <= 0) { e.thinkT = 0.2; e.perceive(); }
    e.hymnCD -= dt; e.shotCD -= dt;
    if (e.atk === 'hymn') {
      e.atkT += dt; e.faceTo(P.x, P.z, 3, dt);
      if (!e.canSee) { e.atk = null; e.hymnCD = 3; return; }
      if (e.atkT > 1.6) { e.atk = null; e.hymnCD = rnd(7, 11); const k = clamp(1 - d / 14, 0.3, 1); P.sanity = Math.max(0, P.sanity - 13 * k * P.horrorMul); R.post.insane = Math.min(1, R.post.insane + 0.4); Svc.UI?.notify(t('notChoirClaw'), 'san'); for (const o of G.enemies) if (o !== e && !o.dead && Math.hypot(o.x - e.x, o.z - e.z) < 16) { o.lastSeen = { x: P.x, z: P.z }; o.startHunt(); } }
      return;
    }
    if (e.atk === 'shards') {
      e.atkT += dt; e.faceTo(P.x, P.z, 5, dt);
      if (e.atkT > 0.7 && !e.atkHit) { e.atkHit = true; for (let i = -1; i <= 1; i++) { const a = Math.atan2(P.x - e.x, P.z - e.z) + i * 0.12; const sp = 11; const dy = (P.y + 1.3 - 1.6) / Math.max(d, 1); G.projs.push(new Proj({ kind: 'shard', hostile: true, dmg: e.dmg, x: e.x + Math.sin(a) * 0.4, y: 1.6, z: e.z + Math.cos(a) * 0.4, vx: Math.sin(a) * sp, vy: dy * sp, vz: Math.cos(a) * sp, grav: 0, r: 0.08, life: 3 })); } Sfx.play('shard', { pos: e }); }
      if (e.atkT > 1.2) { e.atk = null; e.shotCD = rnd(2.2, 3.5); }
      return;
    }
    if (e.state === 'hunt' && e.canSee) {
      if (e.hymnCD <= 0 && d < 14) { e.atk = 'hymn'; e.atkT = 0; Sfx.play('hymn', { pos: e }); return; }
      if (e.shotCD <= 0 && d < 12) { e.atk = 'shards'; e.atkT = 0; e.atkHit = false; return; }
      const want = 6.5; if (d < want - 1.5) { const ax = e.x - P.x, az = e.z - P.z, al = Math.hypot(ax, az) || 1; e.pathTo(e.x + ax / al * 2, e.z + az / al * 2, e.def.hunt, dt, 0.5); } else if (d > want + 2) e.pathTo(P.x, P.z, e.def.hunt, dt); else { e.speed = 0; e.faceTo(P.x, P.z, 4, dt); }
    } else if (e.state === 'hunt') { e.pathTo((e.lastSeen || P).x, (e.lastSeen || P).z, e.def.hunt, dt); }
    else BEHAVIOR.hollow(e, dt, P, d);
  },
  mimic(e, dt, P, d) {
    if (e.dormant) { e.speed = 0; return; }
    if (e.thinkT <= 0) { e.thinkT = 0.2; e.perceive(); e.canSee = e.canSee || d < 8; }
    if (e.atk) { e.updateMelee(dt, P, d); return; }
    if (d < e.def.reach + 0.3 && e.cool <= 0) { e.startAttack(); return; }
    e.hopT += dt * 3; e.pathTo(P.x, P.z, e.def.hunt * (0.5 + 0.5 * Math.abs(Math.sin(e.hopT))), dt, 0.5);
  },
  eater(e, dt, P, d) {
    e.restT -= dt; e.snuffT -= dt;
    if (e.snuffT <= 0) { e.snuffT = 0.4; snuffLightsNear(e.x, e.z, 7.5); }
    // V2: spatial directional sonar/breath pulse when hunting
    e.pulseT = (e.pulseT || 0) - dt;
    if (e.pulseT <= 0 && d < 38 && !P.dead && e.stunT <= 0) {
      e.pulseT = lerp(1.05, 2.4, clamp(d / 34, 0, 1));
      Sfx.play('eaterPulse', { pos: e, vol: clamp(1.2 - d / 38, 0.35, 1.1) });
    }
    // it drinks at your lantern too when it comes close
    if (d < 5 && P.lanternOn && P.oil > 0 && e.stunT <= 0 && !P.dead) P.oil = Math.max(0, P.oil - dt * 3 * (1 - d / 5));
    if (e.atk) { e.updateMelee(dt, P, d); return; }
    if (e.restT > 0) { e.speed = 0; e.faceTo(P.x, P.z, 1, dt); return; }
    if (P.dead) { e.speed = 0; return; }
    if (d < e.def.reach + 0.4 && e.cool <= 0) { e.startAttack(); return; }
    const em = endlessModifier(G.run.floor);
    e.pathTo(P.x, P.z, e.def.hunt * em.speedMul * (G.run.diff.hunter < 1 ? 1.08 : 1) * (d > 25 ? 1.35 : 1), dt, 0.5);
  },
};

/* ---------------- poses ---------------- */
function tw(e, dt) { e.twitchT -= dt; if (e.twitchT <= 0) { e.twitchT = rnd(0.8, 4); e.twitch = [rnd(-0.5, 0.5), rnd(-0.6, 0.6)]; } e.twitch[0] *= Math.exp(-4 * dt); e.twitch[1] *= Math.exp(-4 * dt); }
const POSES = {
  humanoid(e, dt) {
    const j = e.rig.j, p = e.pose; tw(e, dt);
    const sp = e.speed || 0; e.walkPh += sp * dt * (e.type === 'eater' ? 1.6 : 3.1); const ph = e.walkPh; const amp = clamp(sp / 2.2, 0, 1);
    const lean = e.type === 'hollow' ? 0.32 : e.type === 'eater' ? 0.42 : e.type === 'wretch' ? 0.15 : 0.2;
    for (const q of p) { q[0] = 0; q[1] = 0; q[2] = 0; }
    p[j.hips][1] = Math.sin(ph) * 0.12 * amp;
    p[j.torso][0] = lean + Math.sin(G.t * 1.3 + e.x) * 0.03; p[j.torso][2] = Math.sin(ph) * 0.06 * amp + (e.type === 'hollow' ? 0.12 : 0);
    p[j.head][0] = -lean * 0.7 + e.twitch[0] * 0.4; p[j.head][2] = e.twitch[1] + (e.type === 'hollow' ? 0.3 : e.type === 'eater' ? -0.2 : 0);
    p[j.thL][0] = -Math.sin(ph) * 0.55 * amp; p[j.thR][0] = Math.sin(ph) * 0.55 * amp;
    p[j.shL][0] = (0.15 + Math.max(0, Math.cos(ph)) * 0.8) * amp + 0.05; p[j.shR][0] = (0.15 + Math.max(0, -Math.cos(ph)) * 0.8) * amp + 0.05;
    const armBase = e.type === 'hollow' ? -0.45 : e.type === 'eater' ? -0.2 : -0.1;
    p[j.armL][0] = armBase + Math.sin(ph) * 0.35 * amp; p[j.armR][0] = armBase - Math.sin(ph) * 0.35 * amp;
    p[j.armL][2] = -0.12; p[j.armR][2] = 0.12;
    p[j.farmL][0] = -0.35; p[j.farmR][0] = -0.35;
    if (j.jaw >= 0) p[j.jaw][0] = (e.type === 'hollow' ? 0.35 : e.type === 'eater' ? 0.5 : 0.15) + Math.sin(G.t * 3 + e.z) * 0.08 + (e.atk ? 0.3 : 0);
    // attack
    if (e.atk && !e.dead) {
      const w = e.def.windup, t = e.atkT; const k = t < w ? smooth(0, w, t) : 1 - smooth(w, w + 0.18, t) * 0.8;
      const slam = t >= w ? 1 : 0;
      p[j.armL][0] = lerp(armBase, slam ? -0.7 : -2.7, k); p[j.armR][0] = lerp(armBase, slam ? -0.7 : -2.7, k);
      p[j.farmL][0] = lerp(-0.35, -0.6, k); p[j.farmR][0] = lerp(-0.35, -0.6, k);
      p[j.torso][0] = lean + (slam ? 0.35 : -0.25) * k;
      p[j.head][0] -= 0.2 * k;
    }
    if (e.staggerT > 0) { p[j.torso][0] -= 0.45 * smooth(0, 0.3, e.staggerT); p[j.head][0] -= 0.4; p[j.armL][0] = 0.3; p[j.armR][0] = 0.2; }
    if (e.stunT > 0) { p[j.armL][0] = -1.6; p[j.armR][0] = -1.7; p[j.farmL][0] = -1.3; p[j.farmR][0] = -1.3; p[j.head][0] = 0.4; p[j.torso][0] = lean + 0.3; }
    if (e.dead) { const k = smooth(0, 0.7, e.deathT); p[j.armL][0] = lerp(p[j.armL][0], -2.6, k); p[j.armR][0] = lerp(p[j.armR][0], -2.4, k); p[j.head][0] = lerp(p[j.head][0], -0.6, k); p[j.thL][0] = -0.3 * k; p[j.shL][0] = 0.6 * k; }
    e.y = e.type === 'eater' ? 0 : -Math.abs(Math.sin(ph)) * 0.04 * amp;
  },
  hollow(e, dt) { POSES.humanoid(e, dt); },
  wretch(e, dt) { POSES.humanoid(e, dt); },
  eater(e, dt) { POSES.humanoid(e, dt); const j = e.rig.j, p = e.pose; if (e.restT > 0 && !e.atk) { p[j.head][2] = 0.6 + Math.sin(G.t * 9) * 0.1; p[j.torso][0] = 0.7; } },
  crawler(e, dt) {
    const j = e.rig.j, p = e.pose; tw(e, dt);
    const sp = e.speed || 0; e.walkPh += sp * dt * 4.2; const ph = e.walkPh, amp = clamp(sp / 3, 0.15, 1);
    for (const q of p) { q[0] = 0; q[1] = 0; q[2] = 0; }
    p[j.torso][0] = 1.42 + Math.sin(ph * 2) * 0.05;
    p[j.head][0] = -1.35 + e.twitch[0] * 0.5; p[j.head][2] = e.twitch[1] * 1.5 + Math.sin(G.t * 2) * 0.1;
    p[j.armL][0] = -1.55 + Math.sin(ph) * 0.6 * amp; p[j.armR][0] = -1.55 - Math.sin(ph) * 0.6 * amp;
    p[j.armL][2] = -0.25; p[j.armR][2] = 0.25;
    p[j.farmL][0] = 0.4 + Math.max(0, Math.sin(ph)) * 0.5 * amp; p[j.farmR][0] = 0.4 + Math.max(0, -Math.sin(ph)) * 0.5 * amp;
    p[j.thL][0] = -0.5 - Math.sin(ph) * 0.45 * amp; p[j.thR][0] = -0.5 + Math.sin(ph) * 0.45 * amp; p[j.thL][2] = 0.3; p[j.thR][2] = -0.3;
    p[j.shL][0] = 1.7; p[j.shR][0] = 1.7;
    if (j.jaw >= 0) p[j.jaw][0] = 0.3 + (e.atk ? 0.5 : 0) + Math.abs(Math.sin(G.t * 11)) * 0.1;
    if (e.atk && !e.dead) { const k = e.atkT < e.def.windup ? smooth(0, e.def.windup, e.atkT) : 1 - smooth(e.def.windup, e.def.windup + 0.2, e.atkT); p[j.torso][0] -= 0.5 * k; p[j.armL][0] -= 0.9 * k; p[j.armR][0] -= 0.9 * k; p[j.head][0] += 0.3 * k; }
    if (e.dead) { const k = smooth(0, 0.5, e.deathT); p[j.torso][0] = lerp(p[j.torso][0], 1.6, k); p[j.armL][2] = -1.2 * k; p[j.armR][2] = 1.2 * k; }
    e.y = -0.1 + Math.abs(Math.sin(ph)) * 0.03;
  },
  mourner(e, dt) {
    const j = e.rig.j, p = e.pose; const c = e.creep || 0;
    if (e.speed > 0 || !e.wasObserved) { p[j.armL][0] = -0.2 - c * 1.2; p[j.armR][0] = -0.25 - c * 1.3; p[j.armL][2] = -0.1; p[j.armR][2] = 0.1; p[j.head][2] = 0.35 + c * 0.3; p[j.head][0] = 0.2 + c * 0.2; }
    p[j.body][2] = Math.sin(G.t * 0.5 + e.x) * 0.015;
  },
  choir(e, dt) {
    const p = e.pose; const t = G.t + e.x;
    e.y = e.dead ? Math.max(-1.3, (e.y || 0) - dt * 3) : Math.sin(t * 1.4) * 0.12;
    p[0][1] = t * 0.5;
    for (let k = 0; k < 5; k++) { const a = t * (0.9 + k * 0.13) + k * TAU / 5, r = e.atk === 'hymn' ? 0.55 + Math.sin(t * 20 + k) * 0.05 : 0.42; p[1 + k] = [Math.sin(t * 2 + k) * 0.3, -p[0][1] + (e.faceYaw || 0), Math.sin(t * 1.3 + k) * 0.2, Math.cos(a) * r, Math.sin(a * 1.3) * 0.2 + (e.dead ? -1 : 0), Math.sin(a) * r]; }
    // skulls face the player
    const P = G.P; e.faceYaw = Math.atan2(P.x - e.x, P.z - e.z) - e.yaw;
    for (let k = 0; k < 5; k++) p[6 + k] = [0, 0, 0];
  },
  mimic(e, dt) {
    const j = e.rig.j, p = e.pose;
    if (e.dormant) { p[j.lid][0] = -0.02 - Math.max(0, Math.sin(G.t * 0.9)) * 0.03; e.eyesHidden = true; p[j.tongue][0] = 0; e.y = 0; return; }
    e.eyesHidden = false;
    const open = e.atk ? (e.atkT < e.def.windup ? smooth(0, e.def.windup, e.atkT) * 1.3 : 0.2) : 0.6 + Math.sin(G.t * 6) * 0.15;
    p[j.lid][0] = -open; p[j.tongue][0] = Math.sin(G.t * 8) * 0.3 - open * 0.3;
    e.y = e.dead ? 0 : Math.abs(Math.sin(e.hopT || 0)) * 0.25;
  },
};

/* ---------------- hallucinations ---------------- */
function spawnPhantom() {
  const P = G.P, L = G.L;
  for (let i = 0; i < 20; i++) {
    const a = P.yaw + Math.PI + rnd(-1.2, 1.2), d = rnd(7, 12); const x = P.x - Math.sin(a) * d, z = P.z - Math.cos(a) * d;
    const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL); if (!L.inb(cx, cz) || !L.walk[L.idx(cx, cz)]) continue;
    const e = new Enemy(FX.chance(0.6) ? 'hollow' : 'crawler', x, z, false, { phantom: true }); e.dmg = 0; G.phantoms.push(e); return e;
  }
}

/* =====================================================================
   THE MOTHER OF TALLOW (boss)
   ===================================================================== */
class Boss {
  constructor(x, z) {
    this.type = 'boss'; this.def = ENEMIES.boss; this.name = this.def.name; this.x = x; this.z = z; this.y = 0; this.yaw = Math.PI;
    this.prevX = x; this.prevY = 0; this.prevZ = z; this.prevYaw = this.yaw;
    this.rig = RIGS.boss; this.pose = this.rig.pose();
    this.maxHp = this.def.hp * G.run.diff.hp; this.hp = this.maxHp; this.radius = 2.2; this.height = 6.2; this.scale = 1.35; this.dead = false; this.deathT = 0;
    this.phase = 0; this.atk = null; this.atkT = 0; this.cool = 3; this.searT = 0; this.stunT = 0; this.flinchT = 0; this.awake = false; this.adds = 0; this.meltT = 0;
    this.home = { x, z }; this.slamPos = null; this.lights = [];
    for (let k = 0; k < 3; k++) { const l = mkLight(x, 5, z, 'candle'); l.r = 9; l.base = 2.4; l.hostile = true; G.dynLights.push(l); this.lights.push(l); }
  }
  get staggerT() { return this.stunT; }
  flared() { if (this.atk === 'scream') { this.atk = null; this.cool = 2; } this.flinchT = 0.4; }
  sear(br) { this.searT = 9; this.stunT = 4.5; this.atk = null; Sfx.play('bossHurt', { pos: this }); Svc.UI?.notify(t('notBossSear')); Svc.UI?.bigMsg('', t('bigBossVuln')); for (let i = 0; i < 30; i++) Parts.fire(this.x + rnd(-1.5, 1.5), rnd(1, 5), this.z + rnd(-1.5, 1.5), 1.5); }
  damage(amount, o = {}) {
    if (this.dead || !this.awake) return 0;
    let dmg = amount * (this.searT > 0 ? 2.2 : 0.8); this.hp -= dmg; this.flinchT = 0.15; G.run.stats.dmgDealt += dmg;
    for (let i = 0; i < 6; i++) Parts.add({ x: this.x + (o.dirx || 0) * -1.8, y: rnd(1.5, 3.5), z: this.z + (o.dirz || 0) * -1.8, vx: rnd(-2, 2), vy: rnd(1, 3), vz: rnd(-2, 2), life: 1, size: 0.07, size2: 0.03, r: 0.85, g: 0.7, b: 0.35, a: 1, a2: 1, spr: SPR.DROP, grav: 9.8, lit: 1, add: 0, floor: 'stick' });
    Sfx.play('hit', { pos: this, wax: true }); if (SETTINGS.dmgNumbers) Svc.UI?.float(this.x + rnd(-1, 1), 4, this.z + rnd(-1, 1), Math.round(dmg) + (o.crit ? '!' : ''), o.crit ? 'crit' : '');
    const f = this.hp / this.maxHp;
    if (this.phase === 0 && f < 0.66) { this.phase = 1; Svc.UI?.bigMsg('', t('bigBossP1')); Sfx.play('bossRoar', { pos: this }); this.cool = 2; }
    if (this.phase === 1 && f < 0.33) { this.phase = 2; Svc.UI?.bigMsg('', t('bigBossP2')); Sfx.play('bossRoar', { pos: this }); this.cool = 2; }
    if (this.hp <= 0) this.die();
    return dmg;
  }
  die() { this.dead = true; this.deathT = 0; this.hp = 0; Sfx.play('bossDeath', { pos: this }); G.run.stats.kills++; Meta.killEnemy('boss'); for (const e of G.enemies) if (!e.dead) e.die({}); Svc.Game?.onBossDead(); }
  update(dt) {
    this.prevX = this.x; this.prevY = this.y; this.prevZ = this.z; this.prevYaw = this.yaw;
    const P = G.P, d = Math.hypot(P.x - this.x, P.z - this.z);
    for (let k = 0; k < this.lights.length; k++) { const p = this.rig.worldPos(2, Math.sin(k * 2.1) * 0.4, 0.8, 0.2); const l = this.lights[k]; l.x = p[0]; l.y = p[1]; l.z = p[2]; l.on = !this.dead || this.deathT < 3; l.dim = this.searT > 0 ? 1.6 : 1; }
    if (this.dead) { this.deathT += dt; this.y = -smooth(0, 6, this.deathT) * 5; if (Math.random() < 0.6) Parts.fire(this.x + rnd(-2, 2), rnd(0, 4) + this.y, this.z + rnd(-2, 2), 2); if (Math.random() < 0.2) Parts.smoke(this.x + rnd(-2, 2), 3, this.z + rnd(-2, 2), 2, 0.2, 2); this.animate(dt); return; }
    if (!this.awake) { if (d < 17) { this.awake = true; Svc.Game?.bossAwake(this); } this.animate(dt); return; }
    this.searT -= dt; this.stunT -= dt; this.flinchT -= dt; this.cool -= dt;
    if (this.stunT > 0) { this.animate(dt); return; }
    const want = Math.atan2(P.x - this.x, P.z - this.z); this.yaw += clamp(angDiff(this.yaw, want), -dt * (this.atk ? 0.4 : 0.9), dt * (this.atk ? 0.4 : 0.9));
    if (this.phase >= 1 && !this.atk && d > 6) { const sp = 0.7 * dt; const nx = this.x + Math.sin(want) * sp, nz = this.z + Math.cos(want) * sp; if (Math.hypot(nx - this.home.x, nz - this.home.z) < 9) { this.x = nx; this.z = nz; } }
    if (this.phase >= 2 && Math.random() < dt * 0.9) { const a = rnd(0, TAU), r = rnd(0, 14); const x = this.home.x + Math.cos(a) * r, z = this.home.z + Math.sin(a) * r; if (!pointBlocked(x, z)) G.projs.push(new Proj({ kind: 'glob', hostile: true, dmg: 10 * G.run.diff.dmg, x, y: 7, z, vx: 0, vy: -1, vz: 0, grav: 9, r: 0.2 })); }
    if (this.atk) { this.updateAttack(dt, P, d); }
    else if (this.cool <= 0) {
      const opts = [];
      if (d < 7) opts.push('sweep', 'sweep'); opts.push('slam'); if (d > 5) opts.push('globs');
      if (this.phase >= 1 && G.enemies.filter(e => !e.dead).length < 4) opts.push('adds');
      if (this.phase >= 2) opts.push('scream');
      this.atk = FX.pick(opts); this.atkT = 0; this.atkHit = false;
      if (this.atk === 'slam') { this.slamPos = { x: P.x, z: P.z }; Sfx.play('bossWind', { pos: this }); }
      if (this.atk === 'sweep') Sfx.play('bossWind', { pos: this });
      if (this.atk === 'scream') Sfx.play('hymn', { pos: this, pitch: 0.5 });
    }
    this.animate(dt);
  }
  updateAttack(dt, P, d) {
    this.atkT += dt; const a = this.atk;
    if (a === 'slam') {
      const w = 1.25; if (this.atkT < w) { if (Math.random() < 0.6) Parts.add({ x: this.slamPos.x + rnd(-2, 2), y: 0.05, z: this.slamPos.z + rnd(-2, 2), vy: 0.5, life: 0.4, size: 0.15, size2: 0, r: 1.5, g: 0.5, b: 0.2, a: 1, a2: 0, spr: SPR.EMBER, add: 1 }); if (this.atkT % 0.25 < dt) Parts.ring(this.slamPos.x, 0.08, this.slamPos.z, 2.6, [1, 0.35, 0.1], 0.3, true); }
      else if (!this.atkHit) { this.atkHit = true; Sfx.play('bossSlam', { pos: this.slamPos }); P.trauma = 1; Input.rumble(1, 1, 420); for (let i = 0; i < 30; i++) Parts.fire(this.slamPos.x + rnd(-2, 2), 0.2, this.slamPos.z + rnd(-2, 2), 1.4); Parts.ring(this.slamPos.x, 0.1, this.slamPos.z, 4, [1, 0.6, 0.3], 0.6, true); if (Math.hypot(P.x - this.slamPos.x, P.z - this.slamPos.z) < 2.5) P.hurt(this.def.dmg * 1.1 * G.run.diff.dmg, { x: this.slamPos.x, z: this.slamPos.z, src: this, stun: 0.5 }); addFire(this.slamPos.x, this.slamPos.z, 1.5, 4, 10, 'enemy'); }
      else if (this.atkT > w + 1.1) { this.atk = null; this.cool = [2.4, 1.8, 1.3][this.phase]; }
    } else if (a === 'sweep') {
      const w = 1.0; if (this.atkT >= w && !this.atkHit) { this.atkHit = true; Sfx.play('swingE', { pos: this, heavy: true }); const ang = Math.abs(angDiff(this.yaw, Math.atan2(P.x - this.x, P.z - this.z))); if (d < 7.2 && ang < 1.3) P.hurt(this.def.dmg * G.run.diff.dmg, { x: this.x, z: this.z, src: this }); P.trauma = Math.min(1, P.trauma + 0.4); }
      else if (this.atkT > w + 1.0) { this.atk = null; this.cool = [2.2, 1.6, 1.2][this.phase]; }
    } else if (a === 'globs') {
      if (this.atkT > 0.8 && !this.atkHit) { this.atkHit = true; const n = 3 + this.phase; for (let i = 0; i < n; i++) { const tx = P.x + rnd(-2.5, 2.5), tz = P.z + rnd(-2.5, 2.5); const ox = this.x, oz = this.z, oy = 5.5; const T = 1.1 + rnd(0, 0.3); G.projs.push(new Proj({ kind: 'glob', hostile: true, dmg: 12 * G.run.diff.dmg, x: ox, y: oy, z: oz, vx: (tx - ox) / T, vy: (0 - oy + 0.5 * 12 * T * T) / T, vz: (tz - oz) / T, grav: 12, r: 0.2 })); } Sfx.play('throw', { pos: this }); }
      if (this.atkT > 1.8) { this.atk = null; this.cool = 2; }
    } else if (a === 'adds') {
      if (this.atkT > 1.2 && !this.atkHit) { this.atkHit = true; for (let i = 0; i < 2; i++) { const an = rnd(0, TAU); const x = this.x + Math.cos(an) * 3.2, z = this.z + Math.sin(an) * 3.2; if (pointBlocked(x, z)) continue; const e = new Enemy('wretch', x, z, false, { scale: 0.72, state: 'hunt' }); e.maxHp = e.hp = 45 * G.run.diff.hp; e.aware = 2; e.lastSeen = { x: P.x, z: P.z }; G.enemies.push(e); for (let k = 0; k < 10; k++) Parts.fire(x, 0.3, z, 1.2); } Sfx.play('wretch', { pos: this }); }
      if (this.atkT > 2) { this.atk = null; this.cool = 2.5; }
    } else if (a === 'scream') {
      if (this.atkT > 1.6 && !this.atkHit) { this.atkHit = true; Sfx.play('bossRoar', { pos: this }); if (d < 16) { P.sanity = Math.max(0, P.sanity - 16 * P.horrorMul); R.post.insane = 1; P.trauma = 0.8; Svc.UI?.notify(t('notBossScream'), 'san'); } for (const l of G.L.lights) if (l.kind === 'candle' && Math.random() < 0.5) { l.on = false; l.snuffT = 1; } }
      if (this.atkT > 2.6) { this.atk = null; this.cool = 2.5; }
    }
  }
  animate(dt) {
    const p = this.pose, j = this.rig.j, t = G.t;
    for (const q of p) { q[0] = 0; q[1] = 0; q[2] = 0; }
    p[j.torso][0] = 0.15 + Math.sin(t * 0.6) * 0.05; p[j.torso][2] = Math.sin(t * 0.4) * 0.06;
    p[j.head][0] = 0.25 + Math.sin(t * 0.9) * 0.08; p[j.head][2] = Math.sin(t * 0.7) * 0.15;
    p[j.armL][0] = -0.5 + Math.sin(t * 0.8) * 0.1; p[j.armR][0] = -0.5 + Math.sin(t * 0.8 + 1) * 0.1; p[j.armL][2] = -0.4; p[j.armR][2] = 0.4; p[j.farmL][0] = -0.8; p[j.farmR][0] = -0.8;
    if (!this.awake) { p[j.head][0] = 0.9; p[j.torso][0] = 0.5; p[j.armL][0] = 0.2; p[j.armR][0] = 0.2; }
    if (this.stunT > 0) { p[j.head][0] = 1.0 + Math.sin(t * 12) * 0.05; p[j.torso][0] = 0.55; p[j.armL][0] = 0.1; p[j.armR][0] = 0.1; }
    if (this.atk && !this.dead) {
      const k = this.atk === 'slam' ? (this.atkT < 1.25 ? smooth(0, 1.25, this.atkT) : 1 - smooth(1.25, 1.45, this.atkT)) : this.atk === 'sweep' ? (this.atkT < 1.0 ? smooth(0, 1.0, this.atkT) : 1 - smooth(1.0, 1.3, this.atkT)) : smooth(0, 0.8, Math.min(this.atkT, 0.8));
      if (this.atk === 'slam') { p[j.armR][0] = lerp(-0.5, this.atkT < 1.25 ? -2.8 : -1.0, k); p[j.farmR][0] = lerp(-0.8, -0.3, k); p[j.torso][0] += this.atkT >= 1.25 ? 0.35 : -0.2 * k; }
      else if (this.atk === 'sweep') { p[j.armL][0] = -1.4 * k - 0.3; p[j.armL][1] = this.atkT < 1.0 ? 1.2 * k : lerp(1.2, -1.4, smooth(1.0, 1.3, this.atkT)); p[j.torso][1] = this.atkT < 1.0 ? 0.3 * k : -0.4; }
      else if (this.atk === 'scream') { p[j.head][0] = -0.5 * k; p[j.armL][0] = -2.2 * k; p[j.armR][0] = -2.2 * k; p[j.armL][2] = -1.0 * k; p[j.armR][2] = 1.0 * k; }
      else { p[j.armR][0] = -1.8 * k; p[j.armL][0] = -1.2 * k; }
    }
    if (this.dead) { const k = smooth(0, 3, this.deathT); p[j.torso][0] = lerp(p[j.torso][0], 1.1, k); p[j.head][0] = 1.2 * k; p[j.armL][0] = 0.4 * k; p[j.armR][0] = 0.4 * k; }
  }
  draw(alpha = 1) {
    const a = clamp(alpha, 0, 1);
    const rx = lerp(this.prevX, this.x, a), ry = lerp(this.prevY, this.y, a), rz = lerp(this.prevZ, this.z, a);
    const ryaw = this.prevYaw + angDiff(this.prevYaw, this.yaw) * a;
    M4.identity(_bossRoot); M4.translate(_bossRoot, rx, ry, rz); M4.rotateY(_bossRoot, ryaw); M4.scale(_bossRoot, this.scale, this.scale, this.scale);
    const tint = this.searT > 0 ? [1.5, 1.05, 0.8, 0] : this.flinchT > 0 ? [1.6, 1.3, 1.1, 0] : null;
    this.rig.draw(_bossRoot, this.pose, tint, () => [2.0 * (this.searT > 0 ? 1.6 : 1), 1.3, 0.5, 1], this.occIdx != null ? this.occIdx : -1);
    for (let k = 0; k < 9; k++) { const a = (k - 4) * 0.22; const p = this.rig.worldPos(2, Math.sin(a) * 0.45, 0.95 + Math.cos(a * 2) * 0.1 + (k % 3) * 0.12, Math.cos(a) * 0.3); flameSprite(p[0], p[1], p[2], 2.2, this.dead ? clamp(1 - this.deathT / 3, 0, 1) : 1); }
    if (this.atk === 'slam' && !this.atkHit && this.slamPos) { const k = clamp(this.atkT / 1.25, 0, 1); R.sprite(this.slamPos.x, 0.06, this.slamPos.z, 2.5, 0.9 * k + 0.2, 0.2 * k, 0.03, 0.9, SPR.RING, 0, 2, 1); R.sprite(this.slamPos.x, 0.05, this.slamPos.z, 2.5 * k, 0.5 * k, 0.1 * k, 0.02, 0.7, SPR.GLOW, 0, 2, 1); }
  }
}


export { Enemy, BEHAVIOR, POSES, spawnPhantom, Boss };
