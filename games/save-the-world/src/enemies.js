import * as THREE from 'three';
import { makeSoldier, animSoldier } from './soldier.js';

// dark gear in a few shades, so they read as a gang and not as an army
const TINTS = [0x7c818c, 0x6f7c92, 0x8b7d6c, 0x77777a, 0x808c80]; // dark clothes, but you can still see the men
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), aimAt = new THREE.Vector3();

class Enemy {
  constructor(game, s, i) {
    this.game = game; this.boss = !!s.boss; this.guard = !!s.guard; this.home = { x: s.x, z: s.z };
    const k = this.boss ? 1.12 : 1;
    this.k = k;
    this.body = { x: s.x, y: s.y, z: s.z, vx: 0, vy: 0, vz: 0, r: 0.3, h: 1.75 * k, onGround: true, ground: null, knock: 0 };
    this.h = makeSoldier({ tint: this.boss ? 0xa8463c : TINTS[i % TINTS.length], scale: k });
    game.scene.add(this.h.root);
    this.hp = this.boss ? 320 : 100; this.alive = true; this.alert = false; this.react = 0;
    this.yaw = Math.random() * 6.28; this.pitch = -0.5; this.shootT = 0.6 + Math.random(); this.burst = 0; this.burstT = 0;
    this.losT = Math.random() * 0.3; this.see = false; this.strafe = Math.random() < 0.5 ? 1 : -1; this.strafeT = 1 + Math.random() * 2;
    this.deadT = 0; this.speed = 0; this.visY = s.y;
    this.h.root.position.set(s.x, s.y, s.z); this.h.root.rotation.y = this.yaw;
    animSoldier(this.h, 0, 0, null);
  }

  wake(delay = 0.5) { if (!this.alert) { this.alert = true; this.react = delay; } }

  hurt(d, why) {
    if (!this.alive) return;
    this.hp -= d; this.wake(0.15);
    if (this.hp <= 0) { this.alive = false; this.deadT = 0; this.game.onKill(this, why); }
  }

  fire(dist) {
    const g = this.game, p = g.player;
    this.h.gun.muzzle.getWorldPosition(v1);
    const chance = Math.max(0.04, Math.min(0.4, 0.5 - dist * 0.014)) * (p.speed > 5 ? 0.6 : 1) * (this.boss ? 1.2 : 1);
    const hit = Math.random() < chance;
    v2.set(p.body.x, p.body.y + 1.25, p.body.z);
    if (!hit) { v2.x += (Math.random() - 0.5) * 2.6; v2.y += (Math.random() - 0.3) * 1.6; v2.z += (Math.random() - 0.5) * 2.6; }
    g.fx.tracer(v1, v2, 0xffb070); g.fx.puff(v1, 0xffd090, 0.16, 1);
    g.sound.enemyShot(dist);
    if (hit) p.hurt(this.boss ? 9 : 6, 'shot');
  }

  update(dt) {
    const g = this.game, b = this.body, h = this.h;
    if (!this.alive) {
      this.deadT += dt;
      const k = Math.min(this.deadT / 0.45, 1);
      h.root.rotation.x = -k * k * Math.PI / 2;
      h.root.position.set(b.x, this.visY + 0.12 * k, b.z);
      if (this.deadT > 12) h.root.visible = false;
      return;
    }
    const p = g.player.body, dx = p.x - b.x, dz = p.z - b.z, dy = (p.y + 1.2) - (b.y + 1.5 * this.k), dist = Math.hypot(dx, dz);
    this.losT -= dt;
    if (this.losT <= 0) {
      this.losT = 0.22 + Math.random() * 0.1; this.see = false;
      if (dist < 70 && g.player.alive) {
        const d3 = Math.hypot(dist, dy);
        this.see = g.physics.raycast(b.x, b.y + 1.5 * this.k, b.z, dx / d3, dy / d3, dz / d3, d3) >= d3 - 0.4;
      }
      if (!this.alert && this.see) {
        const facing = Math.cos(Math.atan2(dx, dz) - this.yaw);
        if (dist < 12 || (dist < 32 && facing > 0.2)) { this.wake(0.6); g.enemies.alarm(b.x, b.z, 16); }
      }
    }
    let mvx = 0, mvz = 0;
    if (this.alert) {
      if (this.react > 0) this.react -= dt;
      let d = Math.atan2(dx, dz) - this.yaw;
      while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
      this.yaw += d * Math.min(1, dt * 7);
      this.pitch += (Math.atan2(dy, Math.max(dist, 0.5)) - this.pitch) * Math.min(1, dt * 8);
      const nx = dx / (dist || 1), nz = dz / (dist || 1);
      this.strafeT -= dt;
      if (this.strafeT <= 0 || b.hitWall) { this.strafeT = 1.2 + Math.random() * 2.2; this.strafe = -this.strafe; }
      if (this.react <= 0) {
        if (this.guard) { // hold the spot and shuffle sideways
          const hx = this.home.x - b.x, hz = this.home.z - b.z, hd = Math.hypot(hx, hz);
          mvx = -nz * this.strafe * 1.2; mvz = nx * this.strafe * 1.2;
          if (hd > 2.2) { mvx = hx / hd * 1.6; mvz = hz / hd * 1.6; }
        } else {
          let f = 0; if (dist > 15 || !this.see) f = 1; else if (dist < 7) f = -0.7;
          mvx = nx * f * 3.4 - nz * this.strafe * 1.5; mvz = nz * f * 3.4 + nx * this.strafe * 1.5;
          // stay off the expressway
          const pz = b.z + mvz * 0.4;
          if (b.y < 1.5 && Math.abs(pz) < 10 && Math.abs(pz) < Math.abs(b.z)) mvz = 0;
        }
        if (this.see && g.player.alive) {
          this.shootT -= dt;
          if (this.shootT <= 0 && this.burst === 0) { this.burst = this.boss ? 5 : 3; this.burstT = 0; this.shootT = (this.boss ? 0.9 : 1.3) + Math.random() * 1.4; }
        }
        if (this.burst > 0) { this.burstT -= dt; if (this.burstT <= 0) { this.burstT = 0.13; this.burst--; this.fire(dist); } }
      }
    } else {
      this.yaw += Math.sin(g.time * 0.4 + this.home.x) * dt * 0.3;
    }
    if (b.knock > 0) b.knock -= dt; else { b.vx = mvx; b.vz = mvz; }
    g.physics.move(b, dt);
    this.speed = Math.hypot(mvx, mvz);
    this.visY += (b.y - this.visY) * Math.min(1, dt * 16);
    this.flinch = Math.max(0, (this.flinch || 0) - dt);
    h.root.position.set(b.x, this.visY, b.z); h.root.rotation.y = this.yaw; h.root.rotation.x = -this.flinch * 1.1;
    const raise = this.alert && this.react <= 0 && this.see;
    if (raise) aimAt.set(p.x, p.y + 1.3, p.z);
    animSoldier(h, dt, this.speed, raise ? aimAt : null);
  }
}

export class Enemies {
  constructor(game, spawns) { this.game = game; this.spawns = spawns; this.list = []; this.reset(); }

  reset() {
    for (const e of this.list) this.game.scene.remove(e.h.root);
    this.list = this.spawns.map((s, i) => new Enemy(this.game, s, i));
  }

  update(dt) { for (const e of this.list) e.update(dt); }

  // animation only, for the title screen
  idle(dt) { for (const e of this.list) if (e.alive) animSoldier(e.h, dt, 0, null); }

  alarm(x, z, r) { for (const e of this.list) if (e.alive && Math.hypot(e.body.x - x, e.body.z - z) < r) e.wake(0.4 + Math.random() * 0.6); }

  get left() { let n = 0; for (const e of this.list) if (e.alive) n++; return n; }

  // nearest enemy hit along a ray, before maxT
  hitscan(o, d, maxT) {
    let best = null, bt = maxT, head = false;
    const ix = 1 / (d.x || 1e-9), iy = 1 / (d.y || 1e-9), iz = 1 / (d.z || 1e-9);
    for (const e of this.list) {
      if (!e.alive) continue;
      const b = e.body, k = e.k;
      let t1 = (b.x - 0.42 - o.x) * ix, t2 = (b.x + 0.42 - o.x) * ix;
      let tmin = Math.min(t1, t2), tmax = Math.max(t1, t2);
      t1 = (b.y - o.y) * iy; t2 = (b.y + 1.48 * k - o.y) * iy;
      tmin = Math.max(tmin, Math.min(t1, t2)); tmax = Math.min(tmax, Math.max(t1, t2));
      t1 = (b.z - 0.42 - o.z) * iz; t2 = (b.z + 0.42 - o.z) * iz;
      tmin = Math.max(tmin, Math.min(t1, t2)); tmax = Math.min(tmax, Math.max(t1, t2));
      if (tmax >= Math.max(tmin, 0) && tmin > 0 && tmin < bt) { bt = tmin; best = e; head = false; }
      const cx = o.x - b.x, cy = o.y - (b.y + 1.62 * k), cz = o.z - b.z;
      const bb = cx * d.x + cy * d.y + cz * d.z, cc = cx * cx + cy * cy + cz * cz - 0.045;
      const disc = bb * bb - cc;
      if (disc >= 0) { const t = -bb - Math.sqrt(disc); if (t > 0 && t < bt) { bt = t; best = e; head = true; } }
    }
    return best ? { enemy: best, t: bt, head } : null;
  }
}
