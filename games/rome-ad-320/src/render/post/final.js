// The last pass: light in the air and bloom are added to the scene, then exposure, white balance, the
// filmic curve, grading, vignette, grain, and the sRGB encoding. Mild sharpening works on tone-compressed
// luminance and is limited to the range of the neighbours, so it cannot ring around bright edges.
import * as THREE from 'three';
import { pass, run, NOISE_GLSL } from './common.js';
import { TONE_GLSL } from './tone_glsl.js';

const FRAG = /* glsl */`
precision highp float; varying vec2 vUv;
uniform sampler2D tScene, tBloom, tAir, tFocus, tZ, tM0, tM1; uniform vec2 uTexel; uniform vec4 uExp, uLens; uniform vec3 uWB, uLook, uTint;
${NOISE_GLSL}
${TONE_GLSL}
float comp(vec3 c){ float l = luma(c) * uExp.x; return l / (1.0 + l); }
void main(){
  vec3 c = texture2D(tScene, vUv).rgb;
  #ifdef SHARPEN
  float m = comp(c), a = comp(texture2D(tScene, vUv + vec2(uTexel.x, 0.0)).rgb), b = comp(texture2D(tScene, vUv - vec2(uTexel.x, 0.0)).rgb);
  float d = comp(texture2D(tScene, vUv + vec2(0.0, uTexel.y)).rgb), e = comp(texture2D(tScene, vUv - vec2(0.0, uTexel.y)).rgb);
  float lo = min(m, min(min(a, b), min(d, e))), hi = max(m, max(max(a, b), max(d, e)));
  float s = clamp(m + (m - 0.25 * (a + b + d + e)) * uLens.z, lo, hi);
  c *= (s / (1.0 - s + 1e-5)) / max(m / (1.0 - m + 1e-5), 1e-6);
  #endif
  #ifdef DOF
  float focus = texture2D(tFocus, vec2(0.5)).r;
  if (focus < 1.5) {                                                    // looking at something at arm's reach: let the distance go soft
    float r = 2.6 * max(1.0 / focus - 1.0 / texture2D(tZ, vUv).x, 0.0) * smoothstep(1.5, 0.7, focus);     // blur radius in pixels
    vec3 m0 = texture2D(tM0, vUv).rgb;
    c = r < 2.0 ? mix(c, m0, r * 0.5) : mix(m0, texture2D(tM1, vUv).rgb, min((r - 2.0) * 0.3333, 1.0));
  }
  #endif
  #ifdef AIR
  c += texture2D(tAir, vUv).rgb;
  #endif
  c = mix(c, texture2D(tBloom, vUv).rgb, uExp.y);
  c *= uExp.x * uWB;
  vec2 q = vUv - 0.5; c *= 1.0 - uLens.x * smoothstep(0.08, 0.75, dot(q, q) * 1.7);
  c = romeTone(c, uLook);
  float dark = uExp.w * (1.0 - smoothstep(0.015, 0.22, luma(c)));               // night: what the lamps do not reach turns cool and loses colour
  c = mix(c, mix(vec3(luma(c)), c, 0.72) * uTint, dark);
  c = toSRGB(c);
  float g = h21(gl_FragCoord.xy + fract(uLens.w * 0.618) * 289.0) + h21(gl_FragCoord.yx * 1.31 + fract(uLens.w * 0.383) * 173.0) - 1.0;   // triangular
  c += g * (uLens.y * (0.35 + 0.65 * (1.0 - luma(c))) + 1.0 / 255.0);
  gl_FragColor = vec4(c * uExp.z, 1.0);
}`;

export class Final {
  constructor() {
    this.u = { tScene: { value: null }, tBloom: { value: null }, tAir: { value: null }, tFocus: { value: null }, tZ: { value: null }, tM0: { value: null }, tM1: { value: null }, uTexel: { value: new THREE.Vector2() },
      uExp: { value: new THREE.Vector4(1, 0.05, 1, 0) },        // exposure, bloom mix, fade, tint amount
      uLens: { value: new THREE.Vector4(0.28, 0.012, 0.5, 0) },  // vignette, grain, sharpening, frame
      uWB: { value: new THREE.Vector3(1, 1, 1) }, uLook: { value: new THREE.Vector3(1.22, 1.18, 0) }, uTint: { value: new THREE.Vector3(1, 1, 1) } };
    this.p = null; this.key = '';
  }
  // o: { scene, bloom, air (or null), sharpen, w, h, dof: null or { focus, z, m0, m1 } }
  render(renderer, o) {
    const key = (o.sharpen ? 's' : '') + (o.air ? 'a' : '') + (o.dof ? 'd' : '');
    if (key !== this.key) { this.key = key; if (this.p) this.p.m.dispose(); const defines = {}; if (o.sharpen) defines.SHARPEN = 1; if (o.air) defines.AIR = 1; if (o.dof) defines.DOF = 1; this.p = pass(FRAG, this.u, { defines }); }
    const u = this.u; u.tScene.value = o.scene; u.tBloom.value = o.bloom; u.tAir.value = o.air; u.uTexel.value.set(1 / o.w, 1 / o.h);
    if (o.dof) { u.tFocus.value = o.dof.focus; u.tZ.value = o.dof.z; u.tM0.value = o.dof.m0; u.tM1.value = o.dof.m1; }
    run(renderer, this.p, null);
  }
}
