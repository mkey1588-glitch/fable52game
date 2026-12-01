// Rome AD 320 — application entry.
import * as THREE from 'three';
import { Engine } from './render/engine.js';
import { Sky } from './render/sky.js';
import { Shadows } from './render/shadows.js';
import { GU } from './render/materials.js';
import { FRAME } from './render/frame.js';
import { updateFog } from './render/fog.js';
import { updateCloudShade } from './render/cloudshade.js';
import { World } from './world/world.js';
import { TerrainMesh } from './world/terrainMesh.js';
import { Water } from './world/water.js';
import { Controls } from './ui/controls.js';
import { clamp } from './core/util.js';

const q = new URLSearchParams(location.search);
const num = (k, d) => (q.has(k) ? Number(q.get(k)) : d);
const vec = (k) => (q.has(k) ? q.get(k).split(',').map(Number) : null);

export class App {
  constructor() {
    this.canvas = document.getElementById('scene');
    this.engine = new Engine(this.canvas, { samples: num('msaa', 4), scale: num('scale', 1), maxPixels: num('px', 3.4) * 1e6, effects: num('fx', 3) });
    const { scene, camera, renderer } = this.engine;
    this.scene = scene; this.camera = camera; this.renderer = renderer;
    this.clock = { hour: num('t', 13.5), rate: num('rate', 1 / 180), paused: q.has('pause'), time: 0 };  // rate: game hours per real second
    this.weather = { cloud: num('cloud', 0.25), storm: num('storm', 0), wet: num('wet', 0), rain: num('rain', 0), auto: !q.has('storm') && !q.has('rain') };
    this.systems = []; this.frame = 0; this.ready = false; this.fps = 60; this.frameMs = [];
    this.ui = null; this.places = []; this.lapse = null; this.audio = null; this.districtNames = [];
    const mobile = matchMedia('(pointer: coarse)').matches;
    this.quality = { nearR: num('near', mobile ? 200 : 260), closeR: num('close', mobile ? 60 : 80), people: num('people', mobile ? 0.55 : 1) };
  }
  // ---- travel and time ------------------------------------------------------------------
  goHome() { if (this.places.length) this.goTo(this.places[0], 0); }
  goTo(place, vi = 0) {
    const v = place.views[vi] || place.views[0], view = v && v.get(this); if (!view) return;
    this.currentPlace = place; if (this.city) this.city.extraFocus = [view.pos];
    if (this.ui) { this.ui.setCaption(place.title + (place.views.length > 1 && v.name ? ' — ' + v.name : '')); this.ui.setEvent(place.event || null); }
    const done = () => { if (this.city) this.city.extraFocus = []; };
    if (place.event && place.event.approach) place.event.approach();
    this.controls.flyTo(view, { via: view.via, onArrive: () => { done(); if (place.event) place.event.arrive(); if (place.id === 'overview') this.controls.autoOrbit = null; }, onCancel: done });
  }
  jump(id, vi = 0) { const p = this.places.find((x) => x.id === id); if (!p) return false; const was = this.controls.instant; this.controls.instant = true; this.goTo(p, vi); this.controls.instant = was; return true; }
  flyNear(x, z) {
    const y = this.world.roofY(x, z, 30) + 70, d = new THREE.Vector3(x - this.camera.position.x, 0, z - this.camera.position.z).normalize();
    this.controls.flyTo({ pos: new THREE.Vector3(x - d.x * 110, y, z - d.z * 110), target: new THREE.Vector3(x, this.world.terrainY(x, z) + 6, z) });
  }
  setHour(h, user) { this.clock.hour = ((h % 24) + 24) % 24; if (user) this.lapse = null; if (this.ui) this.ui.sync(); }
  togglePause() { this.clock.paused = !this.clock.paused; this.lapse = null; if (this.ui) this.ui.sync(); }
  dayLapse() { this.lapse = this.lapse ? null : { left: 24 }; if (this.ui) this.ui.sync(); }
  toggleSound() { if (this.audio) this.audio.toggle(); if (this.ui) this.ui.sync(); }
  async init(progress = () => {}) {
    const { scene, camera, renderer } = this;
    progress(0.05, 'Surveying the seven hills');
    await tick();
    this.world = new World();
    this.sky = new Sky(scene, renderer);
    this.shadows = new Shadows(scene, camera, { maxFar: 1500, mapSize: num('shadow', 2048) });
    scene.fog = new THREE.FogExp2(0xffffff, 0.00016);
    progress(0.15, 'Raising the ground');
    await tick();
    this.terrain = new TerrainMesh(this.world.H, scene);
    this.water = new Water(scene, this.engine);
    this.controls = new Controls(camera, this.canvas, this.world);
    if (!this.engine.reversed) { this.controls.minNear = 0.16; camera.far = 22000; camera.updateProjectionMatrix(); }   // no reversed depth: trade a little closeness for depth precision
    const cam = vec('cam'), look = vec('look');
    if (cam) { this.controls.setPose(new THREE.Vector3(...cam), 0, 0); if (look) this.controls.lookAt(new THREE.Vector3(...look)); }
    else {
      this.controls.setPose(new THREE.Vector3(-420, 1150, 2350), 0, 0); this.controls.lookAt(new THREE.Vector3(-60, 0, 150));
      if (!this.controls.reducedMotion) this.controls.autoOrbit = { pivot: new THREE.Vector3(-60, 20, 150), rate: 0.012 };   // drift round the city until the visitor takes over
    }
    const mods = await import('./boot.js');
    await mods.boot(this, progress);
    addEventListener('resize', () => this.engine.resize());
    this.last = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }
  loop(now) {
    requestAnimationFrame((t) => this.loop(t));
    const raw = (now - this.last) / 1000; this.last = now;
    const dt = Math.min(0.1, Math.max(0.0005, raw));
    this.frameMs.push(raw * 1000); if (this.frameMs.length > 240) this.frameMs.shift();
    this.fps += (1 / Math.max(raw, 1e-3) - this.fps) * 0.05;
    const c = this.clock; c.time += dt;
    if (this.lapse) { const step = Math.min(this.lapse.left, 0.8 * dt); c.hour = (c.hour + step) % 24; this.lapse.left -= step; if (this.lapse.left <= 1e-6) { this.lapse = null; if (this.ui) this.ui.sync(); } }
    else if (!c.paused) c.hour = (c.hour + c.rate * dt + 24) % 24;
    this.engine.resize();
    this.controls.update(dt);
    const prof = this.prof || (this.prof = {});                        // main-thread time per system (ms, smoothed)
    for (const s of this.systems) if (s.update) { const t0 = performance.now(); s.update(dt, this); const k = s.constructor.name, ms = performance.now() - t0; prof[k] = (prof[k] || 0) * 0.95 + ms * 0.05; }
    const w = this.weather;
    GU.uTime.value = c.time; GU.uWet.value = w.wet; GU.uRain.value = w.rain;
    this.sky.update(c.hour, w, dt, c.time); this.sky.follow(this.camera);
    const alt = Math.max(1, this.controls.altitude());
    this.shadows.setRange(clamp(alt * 3.2 + 420, 420, 7000));
    this.shadows.update(this.sky.lightDir, this.sky.lightColor, this.sky.lightIntensity);
    const fogD = updateFog(this); updateCloudShade(this); FRAME.uFrame.value.x = c.time;
    this.terrain.update(this.camera.position);
    this.water.update(c.time, this.sky, fogD, w.rain, this.boats ? this.boats.wakes() : null);
    for (const s of this.systems) if (s.late) s.late(dt, this);
    if (this.ui) this.ui.update();
    const night = this.sky.night;
    const dim = (1 - Math.min(1, this.sky.lightIntensity / 4)) * (1 - night);        // twilight: the eye opens up before full night
    this.engine.exposure = 0.62 * (1 + night * 2.9 + dim * 1.5) * (1 + 0.25 * w.storm);
    this.engine.bloom = 0.08 + night * 0.22;
    this.engine.exposureBias = -0.4 * w.storm; this.engine.haze = this.sky.air ? this.sky.air.haze * 6 : 1 + 2 * w.storm;      // the dust that catches the light follows the sky's own haze (thick at dawn and in storms, thin at noon) this.shadows.softness = 1 + 3 * w.storm;   // overcast: dimmer, hazier, softer shadows
    this.engine.render();
    this.frame++; this.tune(raw);
    if (this.frame === 4) { this.ready = true; }
    if (this.ready && (!this.streamBusy || !this.streamBusy()) && (!this.events || this.events.done)) window.__romeReady = true;
  }
  // Keep motion fluid. If frames run long for some seconds, give things up in the order a visitor notices least:
  // light shafts, resolution, contact shadows, the radius of fine detail and the size of the crowd, smoothing of
  // edges. The middle frame of each 90 decides, so that a hitch while streaming does not count. A display that
  // caps the frame rate hides any headroom, so after a long steady spell one step is tried again, with growing patience.
  tune(raw) {
    const q = this.autoQ || (this.autoQ = { win: [], slow: 0, calm: 0, step: 0, wait: 600, patience: 30, since: 99, off: !num('auto', 1), base: null });
    if (document.hidden || q.wait-- > 0 || q.off) return;
    q.win.push(raw * 1000); if (q.win.length < 90) return;
    const med = q.win.sort((a, b) => a - b)[45]; q.win.length = 0; q.since++;
    if (med > 22) { q.calm = 0; if (++q.slow >= 3 && q.step < TUNE.length - 1) { q.slow = 0; if (q.since < 8) q.patience = Math.min(240, q.patience * 2); this.setTune(q.step + 1); } }
    else if (med < 17.6) { q.slow = 0; if (++q.calm >= q.patience && q.step > 0) { q.calm = 0; q.since = 0; this.setTune(q.step - 1); } }
    else { q.slow = Math.max(0, q.slow - 1); q.calm = 0; }
  }
  setTune(step) {
    const q = this.autoQ, e = this.engine;
    if (!q.base) q.base = { fx: e.effects, scale: e.scale, samples: e.samples, nearR: this.city ? this.city.nearR : 0, closeR: this.city ? this.city.closeR : 0, max: this.street ? this.street.max : 0 };
    const b = q.base, [fx, k, cut, aa] = TUNE[q.step = Math.max(0, Math.min(TUNE.length - 1, step))];
    if (e.effects !== Math.min(b.fx, fx)) e.setEffects(Math.min(b.fx, fx));
    const sc = b.scale * k, sm = aa ? b.samples : 0; if (e.scale !== sc || e.samples !== sm) e.setQuality(sc, sm);
    if (this.city) { this.city.nearR = b.nearR - 40 * cut; this.city.closeR = Math.max(50, b.closeR - 10 * cut); }
    if (this.street && b.max) this.street.max = Math.round(b.max * Math.pow(0.8, cut));
  }
  stats() {
    const r = this.renderer.info, f = this.frameMs.slice().sort((a, b) => a - b);
    const rec = this.frameMs.slice(-90), now = rec.reduce((a, b) => a + b, 0) / Math.max(1, rec.length);
    return { fps: Math.round(this.fps), ms: +now.toFixed(1), ms50: +(f[f.length >> 1] || 0).toFixed(1), ms95: +(f[Math.floor(f.length * 0.95)] || 0).toFixed(1),
      calls: r.render.calls, tris: r.render.triangles, geos: r.memory.geometries, tex: r.memory.textures,
      heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : 0, hour: +this.clock.hour.toFixed(2),
      cpu: Object.fromEntries(Object.entries(this.prof || {}).filter((e) => e[1] > 0.05).map((e) => [e[0], +e[1].toFixed(2)])), tune: this.autoQ ? this.autoQ.step : 0, figs: this.figures ? this.figures.lastDrawn : 0, lods: this.figures ? this.figures.lods.join('/') : '' };
  }
}
const tick = () => new Promise((r) => setTimeout(r, 0));
// Steps of the automatic quality control: [effects level at most, resolution factor, cuts of the detail radius, edge smoothing]
const TUNE = [[3, 1, 0, 1], [2, 1, 0, 1], [2, 0.86, 0, 1], [2, 0.74, 0, 1], [1, 0.74, 0, 1], [1, 0.62, 0, 1], [1, 0.62, 1, 1], [1, 0.62, 2, 1], [1, 0.62, 2, 0]];
// Development: where the triangles of the scene are (visible meshes, one pass), grouped by the nearest named ancestor.
App.prototype.triangles = function (top = 14, detail = false) {
  const sum = {}; let all = 0;
  this.scene.traverseVisible((o) => {
    if (!o.isMesh || !o.geometry) return; const g = o.geometry, dr = g.drawRange;
    let n = g.index ? g.index.count : (g.attributes.position ? g.attributes.position.count : 0);
    if (dr && Number.isFinite(dr.count)) n = Math.min(n, dr.count);
    if (g.groups && g.groups.length && Array.isArray(o.material)) { n = 0; for (const gr of g.groups) if (o.material[gr.materialIndex] && o.material[gr.materialIndex].visible !== false) n += gr.count; }
    n = n / 3 * (o.isInstancedMesh ? o.count : (g.isInstancedBufferGeometry ? Math.min(g.instanceCount, 1e9) : 1));
    let p = o, name = ''; while (p && !name) { name = p.name; p = p.parent; }
    if (!detail) name = name.split(':')[0]; else if (!this.camera.position || !o.geometry.boundingSphere) name += '';
    name = (name || o.material.name || 'unnamed') + (o.castShadow ? ' *' : ''); sum[name] = (sum[name] || 0) + n; all += n;
  });
  return { all: Math.round(all), top: Object.entries(sum).sort((a, b) => b[1] - a[1]).slice(0, top).map((e) => [e[0], Math.round(e[1])]) };
};

const app = new App();
window.rome = app; window.__romeStats = () => app.stats();
// test hooks (tools/shot.mjs): place the camera, set the hour
window.__romePose = (x, y, z, lx, ly, lz) => { const c = app.controls, V = app.camera.position.constructor; c.cancelFlight(); c.autoOrbit = null; c.setPose(new V(x, y, z), c.yaw, c.pitch); if (lx !== undefined) c.lookAt(new V(lx, ly, lz)); };
window.__romeHour = (h) => app.setHour(h, true);
const bar = document.getElementById('loadbar'), msg = document.getElementById('loadmsg'), veil = document.getElementById('loading');
app.init((p, text) => { if (bar) bar.style.transform = `scaleX(${p})`; if (msg && text) msg.textContent = text; })
  .then(() => { if (veil) { veil.classList.add('done'); setTimeout(() => veil.remove(), 1400); } })
  .catch((e) => { console.error(e); if (msg) msg.textContent = 'Rome could not be built: ' + e.message; });
