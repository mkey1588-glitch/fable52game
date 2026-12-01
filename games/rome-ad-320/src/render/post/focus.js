// Where the eye rests: the nearest surface around the centre of the view, followed over a quarter of a
// second (one pixel, kept on the GPU). The final pass softens the background a little when this is at
// arm's reach - a face, a loaf, an inscription - and does nothing otherwise.
import * as THREE from 'three';
import { pass, run, target } from './common.js';

const FRAG = /* glsl */`
precision highp float; precision highp sampler2D;
uniform sampler2D tZ; uniform float uBlend;
void main(){
  float z = 1e6;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) z = min(z, texture2D(tZ, vec2(0.5) + vec2(float(i), float(j)) * vec2(0.035, 0.05)).x);
  gl_FragColor = vec4(vec3(min(z, 1000.0)), uBlend);
}`;

export class Focus {
  constructor() {
    this.rt = target(1, 1, THREE.HalfFloatType, THREE.RGBAFormat, false);
    this.p = pass(FRAG, { tZ: { value: null }, uBlend: { value: 1 } }, { blending: THREE.NormalBlending, transparent: true });
    this.last = 0;
  }
  get texture() { return this.rt.texture; }
  // tZ: half-res distance
  render(renderer, tZ) {
    const now = performance.now(), ac = renderer.autoClear, u = this.p.u;
    u.tZ.value = tZ; u.uBlend.value = this.last ? 1 - Math.exp(-Math.min(0.2, (now - this.last) / 1000) / 0.25) : 1; this.last = now;
    renderer.autoClear = false; run(renderer, this.p, this.rt); renderer.autoClear = ac;
  }
}
