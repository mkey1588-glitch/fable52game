// Renderer and the frame pipeline: HDR multisampled scene target with reversed depth, the two scene passes
// (see frame.js), the screen-space light stage between them, and the end of the frame (post/*).
// As in docs/V2.md: engine.exposure/bloom/fade, setQuality(scale, samples), maxPixels, useAfter(), render(),
// reversed, w, h. New:
//   engine.setEffects(level)   0 first-generation frame .. 3 everything (see LEVELS and post/bench.js for the cost)
//   engine.autoExposure        true: exposure is metered (levels 1+) and engine.exposure is ignored
//   engine.exposureBias        stops added to the metered exposure (for instance -0.5 in a storm)
//   engine.haze                dust and haze that catch the light: 1 a clear day, 3-4 dusty or misty
//   engine.aoStrength, engine.contactStrength   0..1
//   engine.debug               1 occlusion, 2 the factor applied, 3 contact (red) and direct light (green), 4 left half without the light stage
//   engine.bench(), engine.probe(u, v, what)    development aids
import * as THREE from 'three';
import { FRAME, LAYER } from './frame.js';
import { GU } from './materials.js';
import { SHADOW } from './shadows.js';
import { setCamera, readTexel } from './post/common.js';
import { Legacy } from './post/legacy.js';
import { Prep } from './post/prep.js';
import { Light } from './post/light.js';
import { Ambient } from './post/ambient.js';
import { Compose } from './post/compose.js';
import { Bloom } from './post/bloom.js';
import { Exposure } from './post/exposure.js';
import { Final } from './post/final.js';
import { Air } from './post/air.js';
import { bench } from './post/bench.js';
import { SceneCopy } from './post/copy.js';
import { Focus } from './post/focus.js';

// What each level switches on.
const LEVELS = [
  { ao: 0, contact: 0 },
  { ao: 1, contact: 0, slices: 2, steps: 2, bloom: 5, sharpen: 0 },
  { ao: 1, contact: 1, slices: 2, steps: 3, bloom: 7, sharpen: 1 },
  { ao: 1, contact: 1, slices: 2, steps: 3, bloom: 7, sharpen: 1, air: 16, dof: 1 },
];

export class Engine {
  constructor(canvas, opts = {}) {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', reversedDepthBuffer: true, stencil: false, depth: false });
    this.renderer = renderer;
    renderer.setPixelRatio(1); renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.info.autoReset = false;
    this.reversed = !!renderer.capabilities.reversedDepthBuffer; SHADOW.reversed = this.reversed;
    this.floatOK = !!renderer.extensions.get('EXT_color_buffer_float');
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(55, 1, 0.5, 32000);
    this.scale = opts.scale || 1; this.samples = opts.samples ?? 4;
    this.exposure = 1; this.bloom = 0.10; this.fade = 1;
    this.autoExposure = true; this.exposureBias = 0;   // automatic exposure (levels 1+): engine.exposure is then ignored; bias in stops
    this.maxPixels = opts.maxPixels || 3.4e6;         // cap on the internal resolution (retina screens would otherwise shade 8 MP)
    this.after = 0; this.frameNo = 0; this.debug = 0;
    this.aoStrength = 1; this.contactStrength = 1;
    this.legacy = new Legacy(); this.prep = new Prep(); this.light = new Light(); this.ambient = new Ambient(); this.compose = new Compose();
    this.bloomP = new Bloom(); this.meter = new Exposure(); this.final = new Final(); this.air = new Air(); this.copy = new SceneCopy(); this.focus = new Focus();
    this.compose.mul.mesh.layers.set(LAYER.AFTER); this.scene.add(this.compose.mul.mesh);     // applies the light stage to the multisampled scene at the start of the AFTER pass
    this.haze = 1;                                     // dust and haze near the ground that catch the light (1 = a clear day; 3-4 = dusty or misty)
    this._last = 0; this._pos = new THREE.Vector3(); this._sun = new THREE.Vector3(); this._o = {}; this._dof = {};
    this.rt = null;
    this.setEffects(opts.effects ?? 3);
    this.resize();
  }
  // 0: first-generation frame. 1: ambient occlusion, automatic exposure, filmic curve. 2: + contact shadows,
  // wide bloom, sharpening. 3: + light shafts, close-focus blur.
  setEffects(level) {
    this.effects = Math.max(0, Math.min(3, level | 0)); if (!this.floatOK) this.effects = 0; this.fx = LEVELS[this.effects];
    if (this.effects === 0) { this.prep.dispose(); this.light.dispose(); this.compose.dispose(); this.bloomP.dispose(); this.air.dispose(); } else this.legacy.dispose();   // buffers of the other path are given back; each stage allocates when first used
  }
  setQuality(scale, samples) { this.scale = scale; this.samples = samples; this.resize(true); }
  // Call once for each system that puts objects on LAYER.AFTER (see frame.js); enables the second scene pass.
  useAfter() { this.after++; }
  resize(force) {
    const c = this.renderer.domElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 2) * this.scale;
    let w = Math.max(2, Math.floor(c.clientWidth * dpr)), h = Math.max(2, Math.floor(c.clientHeight * dpr));
    if (w * h > this.maxPixels) { const k = Math.sqrt(this.maxPixels / (w * h)); w = Math.max(2, Math.floor(w * k)); h = Math.max(2, Math.floor(h * k)); }
    if (!force && this.rt && this.w === w && this.h === h) return;
    this.w = w; this.h = h; GU.uA2C.value = this.samples > 0 ? 1 : 0;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    if (this.rt) this.rt.dispose();
    this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: this.samples, depthBuffer: true, stencilBuffer: false });
    this.rt.depthTexture = new THREE.DepthTexture(w, h, THREE.FloatType);
    this.rt.texture.minFilter = this.rt.texture.magFilter = THREE.LinearFilter;
    this.hw = Math.ceil(w / 2); this.hh = Math.ceil(h / 2);
  }
  // Development aid: linear scene value at screen uv, before ('opaque') or after the light stage; or the light buffer.
  probe(u, v, what = 'scene') { return readTexel(this.renderer, what === 'opaque' ? this.rt.texture : what === 'light' ? this.light.a.texture : what === 'amb' ? this.ambient.texture : this.compose.color, u, v); }
  // Development aid: measured cost of the scene and of each part of the pipeline, in ms (see post/bench.js).
  bench() { return bench(this, LEVELS); }
  render() {
    const r = this.renderer, cam = this.camera, F = FRAME, fx = this.fx, rt = this.rt;
    r.info.reset();
    F.uRes.value.set(this.w, this.h); F.uDepthInfo.value.set(cam.near, cam.far, this.reversed ? 1 : 0, 0);
    F.uProj.value.copy(cam.projectionMatrix); F.uProjInv.value.copy(cam.projectionMatrixInverse); F.uView.value.copy(cam.matrixWorldInverse); F.uViewInv.value.copy(cam.matrixWorld);
    F.uFrame.value.y = this.frameNo++; F.uFrame.value.z = this.effects > 0 && this.autoExposure ? this.meter.value : this.exposure;
    r.setRenderTarget(rt); r.setClearColor(0x000000, 1); r.clear();
    cam.layers.set(LAYER.MAIN); r.render(this.scene, cam);     // opaque scene; resolved at the end of the call
    F.tColor.value = rt.texture; F.tDepth.value = rt.depthTexture;
    let scene = rt.texture;
    const hw = this.hw, hh = this.hh;
    if (fx.ao || fx.air || fx.dof) { setCamera(cam, this.w, this.h, this.reversed); this.prep.resize(hw, hh); this.prep.render(r, rt.depthTexture); }
    if (fx.ao) {                                                          // light stage: occlusion and contact shadows on the opaque scene
      this.light.resize(hw, hh); this.compose.resize(this.w, this.h, hw, hh);
      const lt = this.light.render(r, this.prep, SHADOW.u, GU.uSunDir.value, cam, fx);
      this.ambient.render(r, this.scene);
      this.compose.render(r, rt.texture, rt.depthTexture, lt, this.prep.tN, this.ambient.texture, GU.uSunCol.value, this.aoStrength, fx.contact ? this.contactStrength : 0, this.debug);
      scene = F.tColor.value = this.compose.color;
    }
    if (this.after > 0) {                                                 // water, particles: may read the finished opaque scene behind them
      if (this.samples === 0) {                                           // no multisampling: the scene's own textures are attached, hand out copies
        this.copy.render(r, scene, rt.depthTexture, this.w, this.h); F.tColor.value = this.copy.color; F.tDepth.value = this.copy.depth;
      }
      const ac = r.autoClear, su = r.shadowMap.autoUpdate; r.autoClear = false; r.shadowMap.autoUpdate = false;
      this.compose.mul.mesh.visible = !!fx.ao;
      r.setRenderTarget(rt); cam.layers.set(LAYER.AFTER); r.render(this.scene, cam); cam.layers.set(LAYER.MAIN);
      r.autoClear = ac; r.shadowMap.autoUpdate = su;
      scene = rt.texture;
    }
    if (fx.none) return;                                                   // benchmark: the scene alone
    if (this.effects === 0) { this.legacy.resize(this.w, this.h); this.legacy.render(r, scene, this.exposure, this.bloom, this.fade); }
    else this._end(scene);
  }
  // End of the frame at levels 1+: bloom, metering, grading by the hour, display transform.
  _end(scene) {
    const r = this.renderer, fx = this.fx, cam = this.camera, u = this.final.u, now = performance.now();
    const dt = Math.min(0.1, Math.max(0.001, (now - this._last) / 1000)); this._last = now;
    if (fx.bloom) this.bloomP.resize(this.w, this.h);
    const bloom = fx.bloom ? this.bloomP.render(r, scene, fx.bloom) : null;
    if (bloom) this.meter.meter(r, this.bloomP.mips[Math.min(3, fx.bloom - 1, this.bloomP.mips.length - 1)].texture);
    const sun = GU.uSunDir.value, cut = cam.position.distanceTo(this._pos) > 25 || sun.dot(this._sun) < 0.9995;
    this._pos.copy(cam.position); this._sun.copy(sun);
    const night = GU.uNight.value, auto = this.meter.update(dt, this.exposureBias - 0.8 * night, cut);
    const exposure = this.autoExposure ? auto : this.exposure;
    FRAME.uFrame.value.z = exposure;
    // grading by the hour: warmer when the sun is low, cooler and less saturated at night (when the eye also stays in a lower key)
    const warm = (1 - night) * THREE.MathUtils.smoothstep(0.5 - sun.y, 0, 0.45);
    u.uWB.value.set(1 + 0.07 * warm, 1, 1 - 0.09 * warm);
    u.uExp.value.set(exposure, bloom ? Math.min(0.5, this.bloom * 0.55) : 0, this.fade, 0.85 * night);
    u.uLook.value.set(1.36, 1.3, 0.62); u.uTint.value.set(0.86, 0.97, 1.14);
    u.uLens.value.w = this.frameNo % 1024;
    let air = null;
    const dens = 0.001 * this.haze * Math.exp(-Math.max(0, cam.position.y - 60) / 220);          // thins out with height: from the air the fog does the work
    if (fx.air && SHADOW.u && dens > 1e-5) this.air.resize(Math.ceil(this.hw / 2), Math.ceil(this.hh / 2), this.hw, this.hh), air = this.air.render(r, this.prep.tZ, SHADOW.u, sun, GU.uSunCol.value, dens, fx.air);
    const o = this._o, d = this._dof;
    if (fx.dof && bloom) { this.focus.render(r, this.prep.tZ); d.focus = this.focus.texture; d.z = this.prep.tZ; d.m0 = this.bloomP.mips[0].texture; d.m1 = this.bloomP.mips[1].texture; }
    o.scene = scene; o.bloom = bloom || scene; o.air = air; o.sharpen = fx.sharpen; o.w = this.w; o.h = this.h; o.dof = fx.dof && bloom ? d : null;
    this.final.render(r, o);
  }
}
