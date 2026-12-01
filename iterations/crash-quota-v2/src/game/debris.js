// Collidable detached bodywork debris (doors & bumpers) left on the track.
//
// When a heavy crash rips off a door or bumper, a physical rigid-body panel is spawned here
// in addition to visual sparks. It tumbles onto the road, comes to rest for up to 20 seconds,
// and can be punted flying again when a speeding car ploughs through it ('debrisPunt' event).
// Pure JS, fixed-size pool, zero per-step allocations.

import { GRAVITY } from './config.js';
import { m4, quat, clamp } from '../engine/math.js';
import { toRgb } from '../engine/geom.js';

const MAX_DEBRIS = 24;
const DEBRIS_LIFE = 22;
const PUNT_MIN_SPEED = 3.5;

const HITS = [];
const Q_STEP = [0, 0, 0, 1];
const puntEvt = { vehicle: null, part: '', x: 0, y: 0, z: 0, speed: 0, hits: 0 };

export function createDebris() {
  const items = [];
  for (let i = 0; i < MAX_DEBRIS; i++) {
    items.push({
      active: false,
      part: 'door',
      x: 0, y: 0, z: 0,
      vx: 0, vy: 0, vz: 0,
      wx: 0, wy: 0, wz: 0,
      quat: quat.create(),
      hx: 0.1, hy: 0.34, hz: 0.55,
      radius: 0.65,
      r: 1, g: 0.78, b: 0.1,
      age: 0,
      life: DEBRIS_LIFE,
      grace: 0,
      ownerId: -1,
      resting: false,
      hits: 0,
    });
  }
  return { items, head: 0, activeCount: 0 };
}

/** Spawn a physical door or bumper panel onto the track. */
export function spawnDebris(D, { part = 'leftDoor', x = 0, y = 0.6, z = 0, vx = 0, vy = 3.5, vz = 0, color = '#ffc61a', ownerId = -1 } = {}) {
  const d = D.items[D.head];
  D.head = (D.head + 1) % MAX_DEBRIS;
  const isDoor = part === 'leftDoor' || part === 'rightDoor';
  d.active = true;
  d.part = part;
  d.x = x; d.y = y; d.z = z;
  d.vx = vx; d.vy = vy; d.vz = vz;
  d.wx = (part.charCodeAt(0) % 5 - 2) * 3.2;
  d.wy = isDoor ? 6.5 : -5.2;
  d.wz = isDoor ? -4.4 : 5.8;
  quat.fromEuler(d.quat, Math.atan2(vx, vz), 0.25, isDoor ? 0.4 : 0.1);
  if (isDoor) {
    d.hx = 0.055; d.hy = 0.34; d.hz = 0.56; d.radius = 0.68;
  } else {
    d.hx = 0.72; d.hy = 0.13; d.hz = 0.16; d.radius = 0.76;
  }
  const rgb = typeof color === 'string' ? toRgb(color) : Array.isArray(color) || ArrayBuffer.isView(color) ? color : [1, 0.78, 0.1];
  d.r = rgb[0]; d.g = rgb[1]; d.b = rgb[2];
  d.age = 0;
  d.life = DEBRIS_LIFE;
  d.grace = 0.42;
  d.ownerId = ownerId;
  d.resting = false;
  d.hits = 0;
  return d;
}

/** Step all active debris panels and resolve secondary car punts. */
export function stepDebris(D, world, vehicles, bus, dt) {
  if (!(dt > 0)) return;
  const items = D.items;
  const b = world.bounds;
  let active = 0;

  for (let i = 0; i < items.length; i++) {
    const d = items[i];
    if (!d.active) continue;
    d.age += dt;
    if (d.age >= d.life) {
      d.active = false;
      continue;
    }
    active++;
    if (d.grace > 0) d.grace -= dt;

    if (!d.resting) {
      d.vy -= GRAVITY * 0.92 * dt;
      const air = Math.max(0, 1 - 0.35 * dt);
      d.vx *= air; d.vz *= air;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.z += d.vz * dt;

      // Integrate angular spin
      const wLen = Math.hypot(d.wx, d.wy, d.wz);
      if (wLen > 1e-3) {
        const ha = 0.5 * wLen * dt, s = Math.sin(ha) / wLen;
        Q_STEP[0] = d.wx * s; Q_STEP[1] = d.wy * s; Q_STEP[2] = d.wz * s; Q_STEP[3] = Math.cos(ha);
        quat.multiply(d.quat, Q_STEP, d.quat);
        quat.normalize(d.quat, d.quat);
      }

      // Keep inside world bounds & bounce off static walls
      if (d.x < b.minX + 1) { d.x = b.minX + 1; d.vx = Math.abs(d.vx) * 0.45; }
      else if (d.x > b.maxX - 1) { d.x = b.maxX - 1; d.vx = -Math.abs(d.vx) * 0.45; }
      if (d.z < b.minZ + 1) { d.z = b.minZ + 1; d.vz = Math.abs(d.vz) * 0.45; }
      else if (d.z > b.maxZ - 1) { d.z = b.maxZ - 1; d.vz = -Math.abs(d.vz) * 0.45; }

      const nCol = world.queryColliders(d.x, d.z, d.radius + 0.4, HITS);
      for (let cIdx = 0; cIdx < nCol; cIdx++) {
        const c = HITS[cIdx];
        if (c.kind === 'ramp' || d.y > c.y1) continue;
        const dx = d.x - c.x, dz = d.z - c.z;
        const lx = dx * c.cos - dz * c.sin, lz = dx * c.sin + dz * c.cos;
        const ox = c.hx + 0.25 - Math.abs(lx), oz = c.hz + 0.25 - Math.abs(lz);
        if (ox > 0 && oz > 0) {
          if (ox < oz) {
            const sgn = lx >= 0 ? 1 : -1;
            d.x += c.cos * ox * sgn; d.z -= c.sin * ox * sgn;
            d.vx *= -0.4; d.vz *= 0.7;
          } else {
            const sgn = lz >= 0 ? 1 : -1;
            d.x += c.sin * oz * sgn; d.z += c.cos * oz * sgn;
            d.vx *= 0.7; d.vz *= -0.4;
          }
        }
      }

      const gy = world.heightAt(d.x, d.z) + 0.11;
      if (d.y <= gy) {
        d.y = gy;
        if (d.vy < -2.2) {
          d.vy = -d.vy * 0.34;
          d.vx *= 0.68; d.vz *= 0.68;
          d.wx *= 0.65; d.wy *= 0.65; d.wz *= 0.65;
        } else {
          d.vy = 0;
          const slide = Math.max(0, 1 - 7.5 * dt);
          d.vx *= slide; d.vz *= slide;
          d.wx *= slide; d.wy *= slide; d.wz *= slide;
          if (d.vx * d.vx + d.vz * d.vz < 0.12) {
            d.vx = 0; d.vz = 0; d.wx = 0; d.wy = 0; d.wz = 0;
            // Lay flat on road so cars clearly spot and punt it
            const yaw = Math.atan2(2 * (d.quat[3] * d.quat[1] + d.quat[0] * d.quat[2]), 1 - 2 * (d.quat[1] * d.quat[1] + d.quat[2] * d.quat[2]));
            const isDoor = d.part === 'leftDoor' || d.part === 'rightDoor';
            quat.fromEuler(d.quat, yaw, 0, isDoor ? Math.PI / 2 : 0);
            d.resting = true;
          }
        }
      }
    }

    // Secondary vehicle collision: punt debris skyward when run over at speed!
    if (d.grace <= 0 && d.y < world.heightAt(d.x, d.z) + 1.35) {
      for (let vi = 0; vi < vehicles.length; vi++) {
        const v = vehicles[vi];
        const dx = d.x - v.pos[0], dz = d.z - v.pos[2];
        const reach = v.radius + d.radius * 0.75;
        if (dx * dx + dz * dz > reach * reach) continue;
        // Check inside car box grown by debris radius
        const cy = Math.cos(v.yaw), sy = Math.sin(v.yaw);
        const lx = dx * cy - dz * sy, lz = dx * sy + dz * cy;
        if (Math.abs(lx) > v.spec.halfWidth + 0.48 || Math.abs(lz) > v.spec.halfLength + 0.48) continue;
        const vSpd = Math.hypot(v.vel[0], v.vel[2]);
        if (vSpd < PUNT_MIN_SPEED) continue;

        const dist = Math.hypot(dx, dz) || 1;
        const ux = dx / dist, uz = dz / dist;
        const kick = clamp(vSpd * 0.85 + 4, 6, 26);
        d.vx = v.vel[0] * 0.65 + ux * kick * 0.55;
        d.vz = v.vel[2] * 0.65 + uz * kick * 0.55;
        d.vy = clamp(3.8 + vSpd * 0.22, 4.2, 10.5);
        d.wx = (lz >= 0 ? -1 : 1) * 11;
        d.wy = (lx >= 0 ? 1 : -1) * 9;
        d.wz = 7.5;
        d.y += 0.18;
        d.resting = false;
        d.grace = 0.45;
        d.hits++;
        d.age = Math.max(0, d.age - 4); // keep lively after a punt
        // Tiny tactile speed bleed on the car (never destabilises trajectory)
        v.vel[0] *= 0.985;
        v.vel[2] *= 0.985;

        if (bus) {
          puntEvt.vehicle = v;
          puntEvt.part = d.part;
          puntEvt.x = d.x; puntEvt.y = d.y + 0.25; puntEvt.z = d.z;
          puntEvt.speed = vSpd;
          puntEvt.hits = d.hits;
          bus.emit('debrisPunt', puntEvt);
        }
        break;
      }
    }
  }
  D.activeCount = active;
}

const M_TMP = m4.create();
const S_TMP = m4.create();

/** Write instanced unit-cube transforms + RGBA colors for view.js. */
export function writeDebrisInstances(D, matrices, colors) {
  const items = D.items;
  let n = 0;
  for (let i = 0; i < items.length; i++) {
    const d = items[i];
    if (!d.active) continue;
    const fade = d.life - d.age < 1.5 ? clamp((d.life - d.age) / 1.5, 0, 1) : 1;
    m4.fromQuatPos(M_TMP, d.quat, d.x, d.y, d.z);
    const sx = d.hx * 2 * fade, sy = d.hy * 2 * fade, sz = d.hz * 2 * fade;
    S_TMP[0] = M_TMP[0] * sx; S_TMP[1] = M_TMP[1] * sx; S_TMP[2] = M_TMP[2] * sx; S_TMP[3] = 0;
    S_TMP[4] = M_TMP[4] * sy; S_TMP[5] = M_TMP[5] * sy; S_TMP[6] = M_TMP[6] * sy; S_TMP[7] = 0;
    S_TMP[8] = M_TMP[8] * sz; S_TMP[9] = M_TMP[9] * sz; S_TMP[10] = M_TMP[10] * sz; S_TMP[11] = 0;
    S_TMP[12] = M_TMP[12]; S_TMP[13] = M_TMP[13]; S_TMP[14] = M_TMP[14]; S_TMP[15] = 1;
    matrices.set(S_TMP, n * 16);
    const c = n * 4;
    colors[c] = d.r; colors[c + 1] = d.g; colors[c + 2] = d.b; colors[c + 3] = 1;
    n++;
  }
  return n;
}
