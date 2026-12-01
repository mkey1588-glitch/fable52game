// Weather and night: passing showers (cloud, rain streaks, wet surfaces that dry again), the lamps
// that come on after dusk, and how many windows show a light as the evening goes on.
import * as THREE from 'three';
import { GU } from '../render/materials.js';
import { clamp, smoothstep } from '../core/util.js';
import { setWind } from './wind.js';

const RAIN_VERT = /* glsl */`
attribute vec3 aSeed; attribute float aEnd;
uniform float uTime, uRainK; uniform vec3 uCam, uWind; uniform vec4 uDry; uniform float uDryTop;
varying float vA;
void main(){
  vec3 box = vec3(44.0, 30.0, 44.0);
  vec3 p = aSeed * box; float speed = 13.0 + aSeed.x * 5.0;
  p.y = mod(p.y - uTime * speed, box.y); p.xz += uWind.xz * (box.y - p.y) * 0.06;
  p.xz = mod(p.xz - uCam.xz, box.xz) - box.xz * 0.5; p.y -= box.y * 0.35;
  vec3 w = uCam + p; w.y += aEnd * 0.75; w.xz -= uWind.xz * aEnd * 0.05;
  float d = distance(w.xz, uDry.xy);                               // keep rain out of roofed rotundas except under the open eye
  float dry = step(d, uDry.z) * step(uDry.w, d) * step(w.y, uDryTop);
  vA = uRainK * (0.25 + 0.35 * aSeed.z) * (1.0 - dry) * step(aSeed.z, uRainK * 1.2);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const RAIN_FRAG = 'precision highp float; varying float vA; uniform vec3 uCol; void main(){ if (vA < 0.01) discard; gl_FragColor = vec4(uCol, vA); }';

export class Weather {
  constructor(app) {
    this.app = app; this.w = app.weather; this.phase = 'fair'; this.t = 0; this.next = 420 + Math.random() * 500; this.base = this.w.cloud;
    const N = 9000, seed = new Float32Array(N * 2 * 3), end = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) { const a = Math.random(), b = Math.random(), c = Math.random(); for (let k = 0; k < 2; k++) { seed.set([a, b, c], (i * 2 + k) * 3); end[i * 2 + k] = k; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 2 * 3), 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 3)); g.setAttribute('aEnd', new THREE.BufferAttribute(end, 1));
    this.u = { uTime: { value: 0 }, uRainK: { value: 0 }, uCam: { value: new THREE.Vector3() }, uWind: { value: new THREE.Vector3(1.5, 0, 0.6) }, uDry: { value: new THREE.Vector4(0, 0, 0, 0) }, uDryTop: { value: 0 }, uCol: { value: new THREE.Color(0.75, 0.8, 0.86) } };
    this.rain = new THREE.LineSegments(g, new THREE.ShaderMaterial({ vertexShader: RAIN_VERT, fragmentShader: RAIN_FRAG, uniforms: this.u, transparent: true, depthWrite: false }));
    this.rain.frustumCulled = false; this.rain.visible = false; this.rain.renderOrder = 10; this.rain.layers.set(1); app.scene.add(this.rain);      // layer 1 = LAYER.AFTER: drawn after the river, not painted over by it
    this.dry = [];                                   // { x, z, R, r, top }: roofed round spaces with an open eye
    // a few real lights for the lamps nearest the visitor
    this.lamps = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xffa24a, 0, 15, 1.8); app.scene.add(l); return l; });
    this.sources = [];                               // { p: Vector3, s }: fixed lamps (monuments, events)
    this.local = [];                                 // lamps of the housing at arm's reach (replaced as the visitor moves)
    if (this.w.rain > 0 || this.w.storm > 0) this.phase = 'held';
  }
  shower() { if (this.phase === 'fair') { this.phase = 'build'; this.t = 0; if (this.app.ui) this.app.ui.setCaption('Clouds from the west: a shower is coming', 4500); } }
  update(dt, app) {
    const w = this.w; this.t += dt;
    if (this.phase === 'fair') { this.next -= dt; w.cloud += (this.base - w.cloud) * dt * 0.05; w.storm = Math.max(0, w.storm - dt * 0.05); w.rain = Math.max(0, w.rain - dt * 0.1); w.wet = Math.max(0, w.wet - dt / 150);
      if (this.next < 0 && w.auto && app.clock.hour > 7 && app.clock.hour < 18 && !app.lapse) { this.next = 700 + Math.random() * 700; this.shower(); } }
    else if (this.phase === 'build') { w.cloud = Math.min(0.97, w.cloud + dt * 0.07); w.storm = Math.min(0.72, w.storm + dt * 0.055); if (this.t > 11) { this.phase = 'rain'; this.t = 0; } }
    else if (this.phase === 'rain') { const k = this.t < 8 ? this.t / 8 : this.t > 42 ? Math.max(0, 1 - (this.t - 42) / 14) : 1; w.rain = k; w.wet = Math.min(1, w.wet + dt * 0.11 * k); if (this.t > 56) { this.phase = 'fair'; this.next = 600 + Math.random() * 600; } }
    { const a = 1.19 + 0.25 * Math.sin(app.clock.time * 0.011); setWind(Math.sin(a), Math.cos(a), 1.4 + 4.5 * w.storm + 1.5 * w.rain, 0.4 + 0.4 * w.storm); const gw = GU.uWind.value; this.u.uWind.value.set(gw.x * (0.6 + gw.z * 0.5), 0, gw.y * (0.6 + gw.z * 0.5)); }   // from the west, veering a little
    const cam = app.camera.position, u = this.u;
    this.rain.visible = w.rain > 0.01 && app.controls.altitude() < 400;
    u.uTime.value = app.clock.time; u.uRainK.value = w.rain; u.uCam.value.copy(cam); u.uCol.value.setRGB(0.75, 0.8, 0.86).multiplyScalar(0.25 + 0.75 * (1 - app.sky.night));
    let best = null, bd = 1e9; for (const d of this.dry) { const dd = Math.hypot(d.x - cam.x, d.z - cam.z); if (dd < bd) { bd = dd; best = d; } }
    if (best && bd < 200) { u.uDry.value.set(best.x, best.z, best.R, best.r); u.uDryTop.value = best.top; } else u.uDry.value.set(0, 0, 0, 0);
    // windows and lamps: most at dusk, few in the small hours
    const h = app.clock.hour, night = app.sky.night;
    GU.uLit.value = night < 0.05 ? 0.1 : h > 12 ? clamp(0.5 - (h - 20.5) * 0.11, 0.1, 0.5) : clamp(0.05 + smoothstep(3.8, 5, h) * 0.3, 0.05, 0.4);
    if (night > 0.2 && (this.sources.length || this.local.length)) {
      const near = this.sources.concat(this.local).map((s) => [s, s.p.distanceToSquared(cam)]).sort((a, b) => a[1] - b[1]);
      this.lamps.forEach((l, i) => { const s = near[i]; if (s && s[1] < 90 * 90) { l.position.copy(s[0].p); l.intensity = 16 * night * (s[0].s || 1) * (0.92 + 0.08 * Math.sin(app.clock.time * (7 + i * 2.3))); } else l.intensity = 0; });
    } else this.lamps.forEach((l) => { l.intensity = 0; });
  }
}
