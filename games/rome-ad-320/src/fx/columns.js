// The smoke of the city from the air: a few hundred thin columns over kitchens, bakeries, workshops and bath
// furnaces, placed once from the plan, strongest at the morning and evening meals. Within a couple of hundred
// metres of the visitor a column hands over to a real smoke source on the same roof.
import * as THREE from 'three';
import { LAYER } from '../render/frame.js';
import { hashInt, smoothstep } from '../core/util.js';
import { fxMaterial } from './material.js';
import { colVert, colFrag } from './columns_glsl.js';
import { roofRise } from './heights_src.js';

const SEG = 22, CAP = 640, PROXIES = 10;
const bump = (h, a0, a1, b0, b1) => smoothstep(a0, a1, h) * (1 - smoothstep(b0, b1, h));

export class Columns {
  constructor(fx) {
    this.fx = fx; this.d = new Float32Array(CAP * 8); this.n = 0; this.act = new THREE.Vector4(); this.clock = 0; this.prox = new Map();
    const app = fx.app, pos = new Float32Array((SEG + 1) * 6), idx = [];
    for (let i = 0; i <= SEG; i++) { pos.set([-1, i / SEG, 0, 1, i / SEG, 0], i * 6); if (i < SEG) { const a = i * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); } }
    const g = this.geo = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
    const ib = this.ib = new THREE.InstancedInterleavedBuffer(this.d, 8, 1);
    g.setAttribute('aC0', new THREE.InterleavedBufferAttribute(ib, 4, 0)); g.setAttribute('aC1', new THREE.InterleavedBufferAttribute(ib, 4, 4));
    g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
    this.mesh = new THREE.Mesh(g, fxMaterial(fx.vatmos, colVert, colFrag, { uniforms: { uFxColAct: { value: this.act } } }));
    this.mesh.frustumCulled = false; this.mesh.layers.set(LAYER.AFTER); this.mesh.renderOrder = 20; this.mesh.matrixAutoUpdate = false; this.mesh.visible = false;
    app.scene.add(this.mesh);
    if (app.plan && app.plan.lots) for (const lot of app.plan.lots) {       // which roofs smoke: decided by the lot's own seed
      const k = lot.kind, h = hashInt(lot.seed ^ 0x51ed) / 4294967296;
      const cls = k === 'workshop' ? (h < 0.10 ? 2 : -1) : k === 'insula' ? (h < 0.016 ? 0 : h < 0.0195 ? 1 : -1) : k === 'domus' ? (h < 0.03 ? 0 : -1) : -1;
      if (cls >= 0) this.add(lot.cx, lot.top + roofRise(lot) * 0.6, lot.cz, cls, hashInt(lot.seed ^ 0x77aa) / 4294967296);
    }
    const mons = app.monuments;                                              // bath furnaces, once the baths report in
    if (mons) for (const [id, e] of mons.sites) if (e.site.kind === 'baths') mons.whenReady(id, (A) => {
      (A.furnace || []).slice(0, 3).forEach((p, i) => this.add(p.x, p.y + 5, p.z, 3, ((i + 1) * 0.37 + e.site.x * 0.0131) % 1, 1.5));
    });
  }
  add(x, y, z, cls, seed, width = 1) {
    if (this.n >= CAP) return; const o = this.n++ * 8, d = this.d;
    d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = (cls === 3 ? 30 : 10) + 13 * ((seed * 7.3) % 1);      // kitchen smoke levels off a few metres over the roofs; a bath furnace sends it higher d[o + 4] = seed; d[o + 5] = cls; d[o + 6] = 0.75 + 0.5 * ((seed * 3.7) % 1); d[o + 7] = width * (0.8 + 0.5 * ((seed * 5.1) % 1));
    this.geo.instanceCount = this.n; this.ib.needsUpdate = true;
  }
  update(dt, app) {
    const h = app.clock.hour, a = this.act, wet = 1 - 0.45 * (app.weather ? app.weather.rain : 0);
    a.set(Math.max(0.95 * bump(h, 5.0, 6.4, 8.4, 10.0), bump(h, 15.5, 17.6, 19.9, 21.6), 0.14 * bump(h, 9, 10, 15.5, 16.5)),
      bump(h, 2.5, 4.0, 9.0, 11.0), 0.85 * bump(h, 6.5, 8.0, 16.5, 18.2), bump(h, 10.0, 12.0, 18.6, 20.0)).multiplyScalar(wet);
    this.mesh.visible = this.n > 0 && Math.max(a.x, a.y, a.z, a.w) > 0.01;
    if ((this.clock += dt) < 0.5) return;
    this.clock = 0;
    const d = this.d, c = this.fx.cam, prox = this.prox, low = app.controls.altitude() < 450;
    for (let i = 0; i < this.n; i++) {                                       // hand over to real smoke near the visitor
      const o = i * 8, dist = Math.hypot(d[o] - c.x, d[o + 1] - c.y, d[o + 2] - c.z), cls = d[o + 5], seed = d[o + 4];
      const th = 0.12 + 0.7 * ((seed * 13.7) % 1), act = smoothstep(th - 0.12, th + 0.12, cls < 0.5 ? a.x : cls < 1.5 ? a.y : cls < 2.5 ? a.z : a.w) * d[o + 6];
      const want = low && dist < 270 && act > 0.02; let e = prox.get(i);
      if (want && !e && prox.size < PROXIES) { e = this.fx.sources.add('_plume', [d[o], d[o + 1], d[o + 2]], { s: d[o + 7] }); prox.set(i, e); }
      if (e) { if (!want) { e.stop(); prox.delete(i); } else e.rate = act * (1 - smoothstep(150, 260, dist)); }
    }
  }
}
