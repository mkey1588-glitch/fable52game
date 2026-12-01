// A pool of stateless GPU particles: one instanced quad per particle, one draw call per pool. The CPU writes a
// particle once, when it is born, into a ring buffer; the vertex shader works out where it is now. Slots are
// drawn in a fixed order, so nothing changes place from frame to frame.
import * as THREE from 'three';
import { LAYER } from '../render/frame.js';

export const STRIDE = 20;      // floats per particle: aP0 aV0 aW aC aK (see fx/glsl.js)

export class Pool {
  constructor(cap, material, renderOrder) {
    this.cap = cap; this.data = new Float32Array(cap * STRIDE); this.head = 0; this.used = 0; this.lost = 0;
    for (let i = 0; i < cap; i++) this.data[i * STRIDE + 3] = -1e6;                // born long ago, life 0: dead
    this.first = 0; this.n = 0; this.uploaded = true; this.span = 0; this.dt = 0;
    this.now = 0; this.delay = 0; this.wx = 0; this.wz = 0; this.e1 = 0; this.e2 = 0; this.e3 = 0;
    const ib = new THREE.InstancedInterleavedBuffer(this.data, STRIDE, 1); ib.setUsage(THREE.DynamicDrawUsage);
    ib.onUpload(() => { this.uploaded = true; });
    this.ib = ib; this.r0 = { start: 0, count: 0 }; this.r1 = { start: 0, count: 0 };
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    ['aP0', 'aV0', 'aW', 'aC', 'aK'].forEach((n, i) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(ib, 4, i * 4)));
    g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
    this.geo = g;
    this.mesh = new THREE.Mesh(g, material); this.mesh.frustumCulled = false; this.mesh.layers.set(LAYER.AFTER);
    this.mesh.renderOrder = renderOrder; this.mesh.matrixAutoUpdate = false; this.mesh.visible = false;
  }
  // One particle. Wind (wx, wz), birth delay and the three free parameters are taken from the pool's fields.
  spawn(kind, x, y, z, vx, vy, vz, life, size, r, g, b, a) {
    const d = this.data, o = this.head * STRIDE;
    if (d[o + 3] + d[o + 7] > this.now) this.lost++;                               // overwrote a living particle: pool too small
    d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = this.now + this.delay;
    d[o + 4] = vx; d[o + 5] = vy; d[o + 6] = vz; d[o + 7] = life;
    d[o + 8] = this.wx; d[o + 9] = this.wz; d[o + 10] = size; d[o + 11] = Math.random();
    d[o + 12] = r; d[o + 13] = g; d[o + 14] = b; d[o + 15] = a;
    d[o + 16] = kind; d[o + 17] = this.e1; d[o + 18] = this.e2; d[o + 19] = this.e3;
    if (this.n === 0) this.first = this.head;
    this.n++; this.head = (this.head + 1) % this.cap; if (this.used < this.cap) this.used++;
    if (life + this.delay > this.span) this.span = life + this.delay;
  }
  // Send this frame's births to the GPU.
  flush() {
    this.span = Math.max(0, this.span - this.dt);                                  // seconds until the last particle has died
    this.mesh.visible = this.span > 0;
    if (this.n === 0) return;
    const ib = this.ib, ur = ib.updateRanges;
    ur.length = 0;
    if (this.uploaded && this.n < this.cap) {                                      // otherwise: the whole buffer
      const r0 = this.r0, r1 = this.r1, end = this.first + this.n;
      r0.start = this.first * STRIDE; r0.count = (Math.min(end, this.cap) - this.first) * STRIDE; ur.push(r0);
      if (end > this.cap) { r1.start = 0; r1.count = (end - this.cap) * STRIDE; ur.push(r1); }
    }
    this.uploaded = false; ib.needsUpdate = true; this.n = 0; this.geo.instanceCount = this.used;
  }
  // The clock was set back by `by` seconds: move every birth time with it.
  rebase(by) {
    const d = this.data; for (let i = 3; i < d.length; i += STRIDE) d[i] -= by;
    this.ib.updateRanges.length = 0; this.uploaded = false; this.ib.needsUpdate = true; this.n = 0;
  }
}
