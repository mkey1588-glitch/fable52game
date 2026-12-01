// The panorama of the clouds (see sky_march.js), kept in three buffers: two finished ones, A and B, which the
// dome shows faded from the older into the newer, and a third that is being drawn two tiles at a time, every few
// frames, for the eye and the light as they were when it was begun. Each is shown re-aimed from the eye it was
// drawn for to the eye of the moment, taking the clouds to lie at the middle of their layer and to have drifted
// with the wind since - so that nothing tears or pops while the visitor flies, and the clouds change smoothly
// when the hours race. Nothing here copies or reads back a texture: either makes the browser wait for the GPU.
import * as THREE from 'three';
import { fsPass, target } from './sky_lut.js';
import { MARCH_FRAG, BELOW_FRAG, PANO } from './sky_march.js';
import { DOME_VERT } from './sky_dome.js';
import { LAYER } from './frame.js';
import { FOG_U } from './fog.js';

const T = PANO / 8, PER_FRAME = 2, _f = new THREE.Vector3();        // tiles drawn in one pass
const V = () => ({ value: new THREE.Vector3() });
// how brightly, and in what colour, the clouds are lit
const level = (c, out) => out.copy(c.light.uClSun.value).add(c.light.uClAmb.value).addScalar(1e-5);

export class CloudPano {
  constructor(renderer, map, noise) {
    this.renderer = renderer;
    this.bufs = [0, 1, 2].map(() => target(PANO * 2, PANO));
    this.origins = [0, 1, 2].map(() => new THREE.Vector3(0, -1e6, 0));
    this.order = [0, 1, 2];                              // which buffer is A (older), B (newer), C (being drawn)
    // for those who show the clouds: the two panoramas, the eyes they were drawn for, the eye now, the heights
    // at which clouds are taken to lie for rays going up and down, how far B has faded in
    this.uniforms = { tPanoA: { value: this.bufs[0].texture }, tPanoB: { value: this.bufs[1].texture }, uPanoA: V(), uPanoB: V(), uPanoEye: V(), uPanoH: V(),
      uPanoSA: V(), uPanoSB: V() };                      // the light now over the light each was drawn in, by colour (when the hours race the clouds must not lag)
    this.levels = [0, 1, 2].map(() => new THREE.Vector3(1, 1, 1)); this.now = new THREE.Vector3();
    this.drifts = [0, 1, 2].map(() => new THREE.Vector2());                          // how far the field had drifted when each was begun
    this.light = { uClDir: V(), uClSun: V(), uClAmb: V(), uClLand: V(), uClHigh: V() };
    // the air as it was when a panorama was begun (its own copy of the sky's table and of the fog's numbers), so
    // that all the tiles of one panorama are seen through the same haze
    this.airT = target(128, 64);
    this.pCopy = fsPass('precision highp float; varying vec2 vUv; uniform sampler2D tSrc; void main(){ gl_FragColor = texture2D(tSrc, vUv); }', { tSrc: { value: null } });
    this.air = { uFogT: { value: this.airT.texture }, uFogSun: V(), uFogP: { value: new THREE.Vector4() }, uFogG: { value: new THREE.Vector4() },
      uFogCol: FOG_U.uFogCol, uFogSunCol: FOG_U.uFogSunCol, uFogDen: FOG_U.uFogDen };
    this.pMarch = fsPass(MARCH_FRAG, { ...this.air, ...this.light, tCloudMap: { value: map }, tNoise: { value: noise }, uEye: V(),
      uCl: { value: new THREE.Vector4() }, uClO: { value: new THREE.Vector4() }, uClS: { value: new THREE.Vector2() } });
    this.tiles = [];                                     // { x, y (0..7), down, dir: towards its middle }
    for (let down = 0; down < 2; down++) for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const qx = (x + 0.5) / 4 - 1, qy = (y + 0.5) / 4 - 1, r = Math.hypot(qx, qy); if (r > 1.16) continue;
      const e = Math.pow(Math.max(0, 1 - r / 0.985), 4 / 3) * Math.PI / 2, c = Math.cos(e);
      this.tiles.push({ x, y, down, dir: new THREE.Vector3(c * qx / r, Math.sin(e) * (down ? -1 : 1), c * qy / r) });
    }
    // the tiles of a pass are drawn straight into the panorama, as quads
    this.quads = new THREE.BufferGeometry(); this.quads.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PER_FRAME * 18), 3));
    this.quads.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(PER_FRAME * 12), 2));
    const mesh = new THREE.Mesh(this.quads, this.pMarch.material); mesh.frustumCulled = false;
    this.tileScene = new THREE.Scene(); this.tileScene.add(mesh); this.tileCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.queue = []; this.total = 1; this.sides = ''; this.busy = false;
    // the clouds below an eye that is above their base, laid over the finished scene
    this.below = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), new THREE.ShaderMaterial({ uniforms: { ...this.uniforms, uFarZ: { value: 0.5 } },
      vertexShader: DOME_VERT, fragmentShader: BELOW_FRAG, side: THREE.BackSide, depthTest: false, depthWrite: false, fog: false, transparent: true,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
    this.below.frustumCulled = false; this.below.renderOrder = 900; this.below.layers.set(LAYER.AFTER); this.below.visible = false;
  }
  // Begin a panorama in buffer k: fix the eye, the light and the state of the cloud field for all of its tiles.
  _begin(eye, c, k) {
    const u = this.pMarch.uniforms; u.uEye.value.copy(eye); this.origins[k].copy(eye); level(c, this.levels[k]); this.drifts[k].copy(c.drift);
    for (const n in this.light) u[n].value.copy(c.light[n].value);
    this.pCopy.uniforms.tSrc.value = FOG_U.uFogT.value; this.pCopy.render(this.renderer, this.airT);
    u.uFogSun.value.copy(FOG_U.uFogSun.value); u.uFogP.value.copy(FOG_U.uFogP.value); u.uFogG.value.copy(FOG_U.uFogG.value);
    u.uCl.value.set(c.base, c.depth, c.tileInv, c.rise); u.uClO.value.set(c.drift.x, c.drift.y, c.cirrus, 0.0022); u.uClS.value.copy(c.shear);
  }
  // Once per frame, before the scene is drawn. c: the cloud field (SkyClouds); all: draw everything afresh;
  // march: draw the next tiles this frame (the Sky asks for it every second or fourth frame; in between, only the
  // aim is renewed).
  draw(camera, c, all, march = true) {
    const eye = camera.position, r = this.renderer, u = this.pMarch.uniforms, o = this.order;
    const up = eye.y < c.base + c.depth, dn = eye.y > c.base, sides = (up ? 'u' : '') + (dn ? 'd' : '');
    this.below.visible = dn; this.below.position.copy(eye);
    if (all || sides !== this.sides || this.origins[o[1]].distanceToSquared(eye) > 600 * 600) {   // a leap: A and B at once, whole
      this.sides = sides; this.queue = []; this.busy = false;
      for (const k of [o[0], o[1]]) { this._begin(eye, c, k); this.pMarch.render(r, this.bufs[k]); }
    } else if (march) {
      if (!this.queue.length) {
        if (this.busy) o.push(o.shift());                // C is finished: it becomes B, and B becomes A
        const f = camera.getWorldDirection(_f);          // begin the next: the tiles in view first
        this.queue = this.tiles.filter((t) => (t.down ? dn : up)).sort((a, b) => b.dir.dot(f) - a.dir.dot(f));
        this.total = this.queue.length; this.busy = true; this._begin(eye, c, o[2]);
      }
      const n = Math.min(PER_FRAME, this.queue.length), Q = this.quads.attributes.position, W = PANO * 2;
      if (n > 0) {
        for (let i = 0; i < PER_FRAME; i++) {            // (a pass with fewer tiles: the rest are empty quads)
          const t = this.queue[Math.min(i, n - 1)], k = i < n ? 1 : 0;
          const x0 = (t.x * T + t.down * PANO) / W * 2 - 1, y0 = t.y * T / PANO * 2 - 1, x1 = x0 + k * T / W * 2, y1 = y0 + k * T / PANO * 2;
          Q.array.set([x0, y0, 0, x1, y0, 0, x1, y1, 0, x0, y0, 0, x1, y1, 0, x0, y1, 0], i * 18);
        }
        Q.needsUpdate = true;
        const old = r.getRenderTarget(), ac = r.autoClear; r.autoClear = false;
        r.setRenderTarget(this.bufs[o[2]]); r.render(this.tileScene, this.tileCam); r.setRenderTarget(old); r.autoClear = ac;
      }
      this.queue.splice(0, n);
    }
    // show A fading into B as C is drawn; the clouds are taken to lie at these heights when the panoramas are re-aimed
    const P = this.uniforms, A = this.origins[o[0]], B = this.origins[o[1]], top = c.base + c.depth, mid = c.base + 0.35 * c.depth;
    const hi = Math.max(eye.y, A.y, B.y), lo = Math.min(eye.y, A.y, B.y), done = this.total - this.queue.length;
    P.tPanoA.value = this.bufs[o[0]].texture; P.tPanoB.value = this.bufs[o[1]].texture; P.uPanoEye.value.copy(eye);
    // (the field has drifted on since each was drawn: it is as if the eye it was drawn for had drifted with it)
    P.uPanoA.value.set(A.x + c.drift.x - this.drifts[o[0]].x, A.y, A.z + c.drift.y - this.drifts[o[0]].y);
    P.uPanoB.value.set(B.x + c.drift.x - this.drifts[o[1]].x, B.y, B.z + c.drift.y - this.drifts[o[1]].y);
    const now = level(c, this.now), ratio = (k, out) => out.copy(now).divide(this.levels[k]).clampScalar(0.05, 6);
    ratio(o[0], P.uPanoSA.value); ratio(o[1], P.uPanoSB.value);
    P.uPanoH.value.set(Math.max(mid, 0.5 * (hi + top)), Math.min(mid, 0.5 * (lo + c.base)), Math.min(1, Math.max(0, (done - PER_FRAME) / Math.max(1, this.total - PER_FRAME))));
  }
}
