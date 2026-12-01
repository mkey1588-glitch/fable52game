// Copy of the opaque scene (colour and depth-buffer value) for the LAYER.AFTER shaders when the scene target
// is not multisampled: its own textures are then attached while those shaders run and cannot be sampled.
import * as THREE from 'three';
import { pass, run } from './common.js';

const FRAG = /* glsl */`
precision highp float; precision highp sampler2D; varying vec2 vUv;
layout(location = 1) out highp vec4 oDepth;
uniform sampler2D tColor, tDepth;
void main(){ gl_FragColor = texture2D(tColor, vUv); oDepth = vec4(texture2D(tDepth, vUv).x, 0.0, 0.0, 1.0); }`;

export class SceneCopy {
  constructor() { this.p = pass(FRAG, { tColor: { value: null }, tDepth: { value: null } }); this.rt = null; this.w = this.h = 0; }
  render(renderer, colorTex, depthTex, w, h) {
    if (!this.rt || this.w !== w || this.h !== h) {
      if (this.rt) this.rt.dispose();
      const rt = new THREE.WebGLRenderTarget(w, h, { count: 2, type: THREE.HalfFloatType, depthBuffer: false, stencilBuffer: false });
      rt.textures[1].type = THREE.FloatType; rt.textures[1].format = THREE.RedFormat;
      for (const t of rt.textures) { t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; }
      rt.textures[0].minFilter = rt.textures[0].magFilter = THREE.LinearFilter;
      this.rt = rt; this.w = w; this.h = h;
    }
    this.p.u.tColor.value = colorTex; this.p.u.tDepth.value = depthTex; run(renderer, this.p, this.rt);
  }
  get color() { return this.rt.textures[0]; }
  get depth() { return this.rt.textures[1]; }
  dispose() { if (this.rt) { this.rt.dispose(); this.rt = null; } }
}
