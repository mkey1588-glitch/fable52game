// Rain where it lands: splashes on whatever the visitor sees around them (rain_glsl.js) and water running off
// the eaves of the houses near by. Complements the streaks drawn by world/weather.js.
import * as THREE from 'three';
import { LAYER } from '../render/frame.js';
import { fxMaterial } from './material.js';
import { rainVert, rainFrag } from './rain_glsl.js';
import { fill } from './heights_src.js';
import { courtInner } from '../fabric/far.js';
import { K } from './kinds.js';

const NEAR = 1400, FAR = 1600, RN = 128, RS = 64;         // roof raster: 128 x 128 cells of half a metre
const R = Math.random;

export class Rain {
  constructor(fx) {
    this.fx = fx;
    const n = NEAR + FAR, s = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) s.set([R(), R(), R(), i < NEAR ? 0 : 1], i * 4);
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('aS', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = n; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
    this.roof = new Float32Array(RN * RN).fill(-1e5);
    this.tex = new THREE.DataTexture(this.roof, RN, RN, THREE.RedFormat, THREE.FloatType); this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter; this.tex.needsUpdate = true;
    this.u = { uFxRain: { value: new THREE.Vector4() }, uFxRoof: { value: this.tex }, uFxRoofO: { value: new THREE.Vector4(0, 0, 1 / RS, 0) } };
    this.mesh = new THREE.Mesh(g, fxMaterial(fx.vatmos, rainVert, rainFrag, { uniforms: this.u }));
    this.mesh.frustumCulled = false; this.mesh.layers.set(LAYER.AFTER); this.mesh.renderOrder = 23; this.mesh.matrixAutoUpdate = false; this.mesh.visible = false;
    fx.app.scene.add(this.mesh);
    this.cx = 1e9; this.cz = 1e9; this.eaves = []; this.len = 0; this.acc = 0;       // eaves: x0, z0, x1, z1, y, cumulative length
    this.fwd = new THREE.Vector3();
  }
  // Roof heights and street-side eaves of the lots around (cx, cz).
  survey(plan, cx, cz) {
    const t = this.roof, x0 = Math.round(cx / 8) * 8 - RS / 2, z0 = Math.round(cz / 8) * 8 - RS / 2, ev = this.eaves;
    t.fill(-1e5); ev.length = 0; this.len = 0; this.cx = cx; this.cz = cz;
    plan.lotsNear(cx, cz, RS * 0.75 + 50, (lot) => {
      const k = lot.kind, p = lot.poly, n = p.length; if (k === 'garden' || k === 'court' || k === 'villa') return;
      fill(t, x0, z0, RN, RS / RN, p, lot.top, false);
      if (k === 'domus' || k === 'horreum') { const ci = courtInner(lot); if (ci.inner) fill(t, x0, z0, RN, RS / RN, ci.inner, -1e5, true); return; }
      if (lot.roof === 'flat' || Math.hypot(lot.cx - cx, lot.cz - cz) > 55) return;
      const L = (i) => Math.hypot(p[(i + 1) % n][0] - p[i][0], p[(i + 1) % n][1] - p[i][1]), s = n === 4 && L(0) + L(2) < L(1) + L(3) ? 1 : 0;
      for (let i = 0; i < n; i++) {
        if (lot.edge[i] < 0) continue;
        if (n === 4 && lot.roof === 'gable' && (i - s) % 2 !== 0) continue;           // gable ends shed no water
        if (n === 4 && lot.roof === 'shed' && i !== ((lot.edge[s] >= 0 || !(lot.edge[s + 2] >= 0)) ? s : s + 2)) continue;   // only the low side
        const a = p[i], b = p[(i + 1) % n], l = L(i); if (l < 1) continue;
        const ox = (b[1] - a[1]) / l * 0.44, oz = -(b[0] - a[0]) / l * 0.44;
        this.len += l; ev.push(a[0] + ox, a[1] + oz, b[0] + ox, b[1] + oz, lot.top - 0.15, this.len);
      }
    });
    this.u.uFxRoofO.value.set(x0, z0, 1 / RS, 0); this.tex.needsUpdate = true;
  }
  // One stream of drops from a tile channel of an eave, with its splash below.
  drop(app) {
    const ev = this.eaves, fx = this.fx, pick = R() * this.len; let i = 0; while (i < ev.length - 6 && ev[i + 5] < pick) i += 6;
    const l = Math.hypot(ev[i + 2] - ev[i], ev[i + 3] - ev[i + 1]), u = (Math.floor(R() * l / 0.45) + 0.5) * 0.45 / l; if (u > 1) return;
    const x = ev[i] + (ev[i + 2] - ev[i]) * u, z = ev[i + 1] + (ev[i + 3] - ev[i + 1]) * u, y = ev[i + 4];
    const c = fx.cam, d = Math.hypot(x - c.x, z - c.z); if (d > 42) return;
    const gy = app.world.groundY(x, z, y), h = y - gy; if (h < 1) return;
    const T = Math.sqrt(2 * h / 9.81) * (1 + 0.012 * h), bit = fx.bit, w = fx.wind;
    bit.wx = w[0] * 0.15; bit.wz = w[2] * 0.15; bit.e2 = -1e5; bit.delay = 0;
    for (let k = 0; k < 3; k++) { bit.delay = k * 0.07; bit.spawn(K.drop, x, y, z, 0, -0.4, 0, T, 1.1, 0.75, 0.8, 0.86, 0.8); }
    bit.delay = T; fx.ring.delay = T; fx.ring.e2 = -1e5;
    fx.ring.spawn(K.crown, x, gy, z, 0, 0, 0, 0.18, 1.3, 1, 1, 1, 1);
    for (let k = 0; k < 2; k++) { const a = R() * 6.283, up = 0.6 + 0.8 * R(); bit.spawn(K.droplet, x, gy + 0.01, z, Math.cos(a) * 0.4, up, Math.sin(a) * 0.4, 1.9 * up / 9.81, 0.6, 0.8, 0.86, 0.9, 0.8); }
    bit.delay = 0; fx.ring.delay = 0;
  }
  update(dt, app) {
    const rain = app.weather ? app.weather.rain : 0, wet = app.weather ? app.weather.wet : 0, alt = app.controls.altitude(), c = this.fx.cam;
    const on = rain > 0.02 && alt < 70; this.mesh.visible = on;
    if (!on && !(wet > 0.3 && alt < 70)) return;
    if (app.plan && app.plan.lotsNear && Math.hypot(c.x - this.cx, c.z - this.cz) > 12) this.survey(app.plan, c.x, c.z);
    app.camera.getWorldDirection(this.fwd); const l = Math.hypot(this.fwd.x, this.fwd.z) || 1;
    this.u.uFxRain.value.set(c.y - alt, rain, this.fwd.x / l, this.fwd.z / l);
    if (this.len > 0) {                                           // run-off: heavy in rain, a slow drip after it
      this.acc += dt * Math.min(170, this.len * (1.1 * rain + 0.05 * wet));
      let n = Math.min(8, Math.floor(this.acc)); this.acc -= Math.floor(this.acc);
      while (n-- > 0) this.drop(app);
    }
  }
}
