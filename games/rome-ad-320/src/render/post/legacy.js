// The first-generation end of the frame (effects level 0): thresholded bloom and one tone-mapping pass with
// the exposure the app sets. Kept as the cheapest path.
import * as THREE from 'three';
import { pass, run, target } from './common.js';

const DOWN = /* glsl */`
precision highp float; varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThresh;
void main(){
  vec3 c = texture2D(tSrc, vUv).rgb * 0.5;
  c += texture2D(tSrc, vUv + uTexel*vec2(-1.0, -1.0)).rgb * 0.125; c += texture2D(tSrc, vUv + uTexel*vec2(1.0, -1.0)).rgb * 0.125;
  c += texture2D(tSrc, vUv + uTexel*vec2(-1.0, 1.0)).rgb * 0.125; c += texture2D(tSrc, vUv + uTexel*vec2(1.0, 1.0)).rgb * 0.125;
  if (uThresh > 0.0) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(uThresh, uThresh*2.2, l); c = min(c, vec3(24.0)); }
  gl_FragColor = vec4(c, 1.0);
}`;
const UP = /* glsl */`
precision highp float; varying vec2 vUv; uniform sampler2D tSrc, tAdd; uniform vec2 uTexel;
void main(){
  vec3 c = texture2D(tSrc, vUv + uTexel*vec2(-1.0, -1.0)).rgb + texture2D(tSrc, vUv + uTexel*vec2(1.0, -1.0)).rgb
         + texture2D(tSrc, vUv + uTexel*vec2(-1.0, 1.0)).rgb + texture2D(tSrc, vUv + uTexel*vec2(1.0, 1.0)).rgb;
  gl_FragColor = vec4(c*0.25 + texture2D(tAdd, vUv).rgb, 1.0);
}`;
const FINAL = /* glsl */`
precision highp float; varying vec2 vUv; uniform sampler2D tScene, tBloom; uniform float uExposure, uBloom, uVignette, uSat, uFade;
vec3 aces(vec3 x){ x *= 0.6; return clamp((x*(2.51*x + 0.03)) / (x*(2.43*x + 0.59) + 0.14), 0.0, 1.0); }
float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
void main(){
  vec3 c = texture2D(tScene, vUv).rgb; vec3 b = texture2D(tBloom, vUv).rgb;
  c = aces((c + b*uBloom) * uExposure);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, uSat);
  vec2 q = vUv - 0.5; c *= 1.0 - uVignette * dot(q, q) * 1.6;
  c = pow(c, vec3(1.0/2.2));
  c += (h21(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(c * uFade, 1.0);
}`;

export class Legacy {
  constructor() {
    this.down = pass(DOWN, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uThresh: { value: 0 } });
    this.up = pass(UP, { tSrc: { value: null }, tAdd: { value: null }, uTexel: { value: new THREE.Vector2() } });
    this.final = pass(FINAL, { tScene: { value: null }, tBloom: { value: null }, uExposure: { value: 1 }, uBloom: { value: 0.1 }, uVignette: { value: 0.35 }, uSat: { value: 1.06 }, uFade: { value: 1 } });
    this.mips = []; this.ups = [];
  }
  // Allocates on first use and when the size changes.
  resize(w, h) {
    if (this.w === w && this.h === h) return;
    this.dispose(); this.w = w; this.h = h;
    let mw = w >> 1, mh = h >> 1;
    for (let i = 0; i < 5 && mw > 4 && mh > 4; i++) { this.mips.push(target(mw, mh)); this.ups.push(target(mw, mh)); mw >>= 1; mh >>= 1; }
  }
  dispose() { for (const m of this.mips) m.dispose(); for (const m of this.ups) m.dispose(); this.mips = []; this.ups = []; this.w = 0; }
  render(renderer, scene, exposure, bloom, fade) {
    let src = scene;
    for (let i = 0; i < this.mips.length; i++) {
      const m = this.mips[i], d = this.down.u;
      d.tSrc.value = src; d.uTexel.value.set(0.5 / m.width, 0.5 / m.height); d.uThresh.value = i === 0 ? 1.35 : 0;
      run(renderer, this.down, m); src = m.texture;
    }
    let acc = this.mips[this.mips.length - 1].texture;
    for (let i = this.mips.length - 2; i >= 0; i--) {
      const dst = this.ups[i], u = this.up.u;
      u.tSrc.value = acc; u.tAdd.value = this.mips[i].texture; u.uTexel.value.set(1 / dst.width, 1 / dst.height);
      run(renderer, this.up, dst); acc = dst.texture;
    }
    const f = this.final.u;
    f.tScene.value = scene; f.tBloom.value = acc; f.uExposure.value = exposure; f.uBloom.value = bloom; f.uFade.value = fade;
    run(renderer, this.final, null);
  }
}
