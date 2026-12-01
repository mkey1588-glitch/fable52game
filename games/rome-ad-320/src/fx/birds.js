// Birds: one instanced mesh for all of them, steered on the CPU. This file keeps the birds themselves (where
// they are, how they point, what the wings do); who flies where is decided by the species files.
import * as THREE from 'three';
import { birdMesh } from './bird_mesh.js';
import { birdMaterials } from './bird_mat.js';
import { Batch } from './batch.js';
import { fxMaterial } from './material.js';
import { blobVert, blobFrag } from './blob_glsl.js';
import { GU } from '../render/materials.js';

export const CAP = 320;
export const PIGEON = 0, SWIFT = 1, SWALLOW = 2, KITE = 3, SPARROW = 4;
export const SIZE = [0.33, 0.17, 0.18, 0.58, 0.15];            // body length (m)

export class Birds {
  constructor(fx) {
    this.fx = fx; const app = fx.app, f = () => new Float32Array(CAP);
    Object.assign(this, { x: f(), y: f(), z: f(), vx: f(), vy: f(), vz: f(), fx_: f(), fy: f(), fz: f(), bank: f(), ph: f(), amp: f(), fold: f(), size: f(), sp: f(),
      t: f(), tx: f(), ty: f(), tz: f(), u: f(), w: f(), on: new Uint8Array(CAP), st: new Uint8Array(CAP) });
    this.free = []; for (let i = CAP - 1; i >= 0; i--) this.free.push(i);
    this.count = 0; this.dark = 0; this.kinds = [];                           // species behaviours: { update(dt, app, day, dry), clear(), scare(x, y, z, r)? }
    const m = birdMesh(), g = this.geo = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(m.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(m.nrm, 3));
    g.setAttribute('aB', new THREE.BufferAttribute(m.ab, 4)); g.setAttribute('aFold', new THREE.BufferAttribute(m.fold, 3)); g.setIndex(new THREE.BufferAttribute(m.idx, 1));
    this.inst = new Float32Array(CAP * 12);
    const ib = this.ib = new THREE.InstancedInterleavedBuffer(this.inst, 12, 1); ib.setUsage(THREE.DynamicDrawUsage);
    ['aI0', 'aI1', 'aI2'].forEach((n, i) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(ib, 4, i * 4)));
    g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
    const { mat, depth } = birdMaterials(app.shadows && app.shadows.csm);
    const mesh = this.mesh = new THREE.Mesh(g, mat); mesh.customDepthMaterial = depth; mesh.castShadow = true; mesh.receiveShadow = true;
    mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.visible = false; mesh.name = 'birds';
    app.scene.add(mesh);
    this.blobs = new Batch(app.scene, 160, ['aS0', 'aS1'], new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), [0, 1, 2, 0, 2, 3], fxMaterial(false, blobVert, blobFrag), 19);
  }
  // A new bird of a species at a place, standing still. Returns its index or -1 when all are in use.
  spawn(species, x, y, z) {
    const i = this.free.pop(); if (i === undefined) return -1;
    this.on[i] = 1; this.x[i] = x; this.y[i] = y; this.z[i] = z; this.vx[i] = this.vy[i] = this.vz[i] = 0;
    const a = Math.random() * 6.283; this.fx_[i] = Math.sin(a); this.fy[i] = 0; this.fz[i] = Math.cos(a);
    this.bank[i] = 0; this.ph[i] = Math.random() * 6.283; this.amp[i] = 0; this.fold[i] = 1; this.size[i] = SIZE[species] * (0.92 + 0.16 * Math.random());
    this.sp[i] = species + Math.random() * 0.99; this.st[i] = 0; this.t[i] = 0; this.u[i] = Math.random(); this.w[i] = Math.random();
    return i;
  }
  remove(i) { if (this.on[i]) { this.on[i] = 0; this.free.push(i); } }
  // Fly bird i towards a point: speed (m/s), agility (m/s2), wing-beat rate (rad/s) and strength.
  fly(i, tx, ty, tz, speed, acc, beat, amp, dt) {
    let dx = tx - this.x[i], dy = ty - this.y[i], dz = tz - this.z[i]; const d = Math.hypot(dx, dy, dz) || 1;
    dx = dx / d * speed - this.vx[i]; dy = dy / d * speed - this.vy[i]; dz = dz / d * speed - this.vz[i];
    const a = Math.hypot(dx, dy, dz), k = a > acc * dt ? acc * dt / a : 1;
    const ax = dx * k, az = dz * k;
    this.vx[i] += ax; this.vy[i] += dy * k; this.vz[i] += az;
    this.x[i] += this.vx[i] * dt; this.y[i] += this.vy[i] * dt; this.z[i] += this.vz[i] * dt;
    const v = Math.hypot(this.vx[i], this.vy[i], this.vz[i]);
    if (v > 0.3) {
      const fx = this.vx[i] / v, fy = this.vy[i] / v, fz = this.vz[i] / v;
      const lat = (ax * fz - az * fx) / Math.max(dt, 1e-3);     // sideways pull: bank into the turn
      this.bank[i] += (Math.max(-1.2, Math.min(1.2, lat * 0.09)) - this.bank[i]) * Math.min(1, dt * 5);
      this.fx_[i] = fx; this.fy[i] = fy; this.fz[i] = fz;
    }
    this.ph[i] += beat * dt; this.amp[i] += (amp - this.amp[i]) * Math.min(1, dt * 6); this.fold[i] += (0 - this.fold[i]) * Math.min(1, dt * 9);
    return d;
  }
  scare(x, y, z, r) { for (const k of this.kinds) if (k.scare) k.scare(x, y, z, r); }
  update(dt, app) {
    const night = app.sky ? app.sky.night : 0, rain = app.weather ? app.weather.rain : 0;
    const day = 1 - Math.min(1, Math.max(0, (night - 0.3) / 0.3)), dry = 1 - Math.min(1, Math.max(0, (rain - 0.08) / 0.3));
    this.dark = day > 0 ? 0 : this.dark + dt;                    // well after dark nothing is left in the air
    if (this.dark > 4) { if (this.count > 0) for (const k of this.kinds) k.clear(); } else for (const k of this.kinds) k.update(dt, app, day, dry);
    const d = this.inst, bl = this.blobs, bd = bl.data, c = this.fx.cam; let n = 0;
    const L = GU.uSunDir.value, sc = GU.uSunCol.value, hl = Math.hypot(L.x, L.z) || 1e-3, sx = -L.x / hl, sz = -L.z / hl;
    const len = Math.min(2.2, hl / Math.max(L.y, 0.08)), dark = 0.28 + 0.34 * Math.min(1, (sc.r + sc.g + sc.b) / 9);
    bl.begin();
    for (let i = 0; i < CAP; i++) {
      if (!this.on[i]) continue;
      const o = n++ * 12;
      d[o] = this.x[i]; d[o + 1] = this.y[i]; d[o + 2] = this.z[i]; d[o + 3] = this.size[i];
      d[o + 4] = this.fx_[i]; d[o + 5] = this.fy[i]; d[o + 6] = this.fz[i]; d[o + 7] = this.bank[i];
      d[o + 8] = this.ph[i]; d[o + 9] = this.amp[i]; d[o + 10] = this.fold[i]; d[o + 11] = this.sp[i];
      if (this.fold[i] > 0.4 && Math.abs(this.x[i] - c.x) < 30 && Math.abs(this.z[i] - c.z) < 30) {      // standing: a patch of shade under it
        const b = bl.slot(); if (b < 0) continue;
        const r = this.size[i] * 0.5;
        bd[b] = this.x[i] + sx * r * 0.3; bd[b + 1] = this.y[i]; bd[b + 2] = this.z[i] + sz * r * 0.3; bd[b + 3] = r;
        bd[b + 4] = sx; bd[b + 5] = sz; bd[b + 6] = 1 + 0.45 * len; bd[b + 7] = dark * this.fold[i];
      }
    }
    bl.end();
    this.count = n; this.geo.instanceCount = n; this.mesh.visible = n > 0;
    if (n > 0) { this.ib.updateRanges.length = 0; this.ib.needsUpdate = true; }
  }
}
