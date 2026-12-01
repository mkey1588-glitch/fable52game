// Bloom without a threshold: the scene is filtered down a pyramid (first step weighted against single very
// bright pixels, then 13-tap) and blended back up level by level, so the result is a wide, normalised blur
// of the whole image that the final pass mixes in by a few per cent. Energy is conserved: nothing gets
// milky, and only what is far brighter than its surroundings (the sun on water, a flame, a gilded roof) glows.
import * as THREE from 'three';
import { pass, run, target } from './common.js';

// First step: 4x4 source pixels through four bilinear taps, each weighted down by its own brightness.
const FIRST = /* glsl */`
precision highp float; varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uTexel;
void main(){
  vec3 a = texture2D(tSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb, b = texture2D(tSrc, vUv + uTexel * vec2(1.0, -1.0)).rgb;
  vec3 c = texture2D(tSrc, vUv + uTexel * vec2(-1.0, 1.0)).rgb, d = texture2D(tSrc, vUv + uTexel * vec2(1.0, 1.0)).rgb;
  vec4 w = 1.0 / (1.0 + vec4(max(a.r, max(a.g, a.b)), max(b.r, max(b.g, b.b)), max(c.r, max(c.g, c.b)), max(d.r, max(d.g, d.b))));
  gl_FragColor = vec4(min((a*w.x + b*w.y + c*w.z + d*w.w) / (w.x + w.y + w.z + w.w), vec3(4000.0)), 1.0);
}`;
const DOWN = /* glsl */`
precision highp float; varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uTexel;
vec3 tap(float x, float y){ return texture2D(tSrc, vUv + uTexel * vec2(x, y)).rgb; }
void main(){
  vec3 a = tap(-2.0, 2.0), b = tap(0.0, 2.0), c = tap(2.0, 2.0), d = tap(-2.0, 0.0), e = tap(0.0, 0.0), f = tap(2.0, 0.0);
  vec3 g = tap(-2.0, -2.0), h = tap(0.0, -2.0), i = tap(2.0, -2.0), j = tap(-1.0, 1.0), k = tap(1.0, 1.0), l = tap(-1.0, -1.0), m = tap(1.0, -1.0);
  gl_FragColor = vec4((j + k + l + m) * 0.125 + (a + c + g + i) * 0.03125 + (b + d + f + h) * 0.0625 + e * 0.125, 1.0);
}`;
const UP = /* glsl */`
precision highp float; varying vec2 vUv; uniform sampler2D tSrc, tSelf; uniform vec2 uTexel; uniform float uSpread;
void main(){
  vec3 s = texture2D(tSrc, vUv).rgb * 4.0;
  s += (texture2D(tSrc, vUv + uTexel*vec2(-1.0, 0.0)).rgb + texture2D(tSrc, vUv + uTexel*vec2(1.0, 0.0)).rgb + texture2D(tSrc, vUv + uTexel*vec2(0.0, -1.0)).rgb + texture2D(tSrc, vUv + uTexel*vec2(0.0, 1.0)).rgb) * 2.0;
  s += texture2D(tSrc, vUv + uTexel*vec2(-1.0, -1.0)).rgb + texture2D(tSrc, vUv + uTexel*vec2(1.0, -1.0)).rgb + texture2D(tSrc, vUv + uTexel*vec2(-1.0, 1.0)).rgb + texture2D(tSrc, vUv + uTexel*vec2(1.0, 1.0)).rgb;
  gl_FragColor = vec4(mix(texture2D(tSelf, vUv).rgb, s * 0.0625, uSpread), 1.0);
}`;

export class Bloom {
  constructor() {
    const du = { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() } };
    this.first = pass(FIRST, du); this.down = pass(DOWN, du);
    this.up = pass(UP, { tSrc: { value: null }, tSelf: { value: null }, uTexel: { value: new THREE.Vector2() }, uSpread: { value: 0.7 } });
    this.mips = []; this.ups = []; this.spread = 0.72;
  }
  resize(w, h) {
    if (this.w === w && this.h === h) return;
    this.dispose(); this.w = w; this.h = h;
    let mw = w >> 1, mh = h >> 1;
    for (let i = 0; i < 7 && mw > 8 && mh > 8; i++) { this.mips.push(target(mw, mh)); this.ups.push(target(mw, mh)); mw >>= 1; mh >>= 1; }
  }
  dispose() { for (const m of this.mips) m.dispose(); for (const m of this.ups) m.dispose(); this.mips = []; this.ups = []; this.w = 0; }
  // levels: how many pyramid levels to use (fewer = cheaper, narrower; at least 2). Returns the texture to mix into the scene.
  render(renderer, scene, levels = 7) {
    const n = Math.min(levels, this.mips.length), d = this.down.u, u = this.up.u;
    let src = scene, sw = this.mips[0].width * 2, sh = this.mips[0].height * 2;
    for (let i = 0; i < n; i++) {
      const m = this.mips[i];
      d.tSrc.value = src; d.uTexel.value.set(1 / sw, 1 / sh);
      run(renderer, i === 0 ? this.first : this.down, m); src = m.texture; sw = m.width; sh = m.height;
    }
    let acc = this.mips[n - 1];
    for (let i = n - 2; i >= 1; i--) {                 // stops at quarter resolution: the result is a blur, the final pass stretches it
      u.tSrc.value = acc.texture; u.tSelf.value = this.mips[i].texture; u.uTexel.value.set(1 / acc.width, 1 / acc.height); u.uSpread.value = this.spread;
      run(renderer, this.up, this.ups[i]); acc = this.ups[i];
    }
    return acc.texture;
  }
}
