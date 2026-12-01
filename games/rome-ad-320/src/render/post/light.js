// Half-resolution light pass over the opaque scene: ambient occlusion, how much direct sun or moon each
// pixel was given by the cascades, and (level 2+) screen-space contact shadows; then a 4-wide depth-aware
// blur in two directions. Result (RGBA16F): r visibility of the sky, g contact occlusion, b direct light
// received (cosine x cascade shadow), a distance.
import * as THREE from 'three';
import { pass, run, target, CAM, CAM_GLSL, NOISE_GLSL, OCT_GLSL } from './common.js';
import { GTAO_GLSL } from './ao_glsl.js';
import { CONTACT_GLSL } from './contact_glsl.js';
import { SUN_VIS_GLSL, shadowPassUniforms } from './shadow_glsl.js';
import { GU, ROME_COMMON_GLSL } from '../materials.js';
import { CLOUD_GLSL } from '../cloudshade.js';

const FRAG = /* glsl */`
precision highp float; precision highp sampler2D;
uniform sampler2D tZ, tN; uniform vec4 uHalf, uAO; uniform vec3 uCS; uniform vec3 uSunV, uFadeAO; uniform float uFar;
${CAM_GLSL}
${NOISE_GLSL}
${OCT_GLSL}
${GTAO_GLSL}
#ifdef USE_SHADOWS
${SUN_VIS_GLSL}
#endif
${CONTACT_GLSL}
${ROME_COMMON_GLSL}
${CLOUD_GLSL}
void main(){
  vec2 uv = gl_FragCoord.xy * uHalf.zw;
  float z = texture2D(tZ, uv).x;
  if (isSky(z)) { gl_FragColor = vec4(1.0, 0.0, 0.0, z); return; }
  vec3 N = octDec(texture2D(tN, uv).xy), P = viewAt(uv, z);
  float fade = smoothstep(uFadeAO.x, uFadeAO.y, z);
  float ao = fade < 1.0 ? mix(pow(gtao(uv, P, N, z, gl_FragCoord.xy), uFadeAO.z), 1.0, fade) : 1.0;
  float ndl = dot(N, uSunV), lit = 0.0, contact = 0.0;
  if (ndl > 0.0) {
    vec3 rel = mat3(uViewInv) * P;
    lit = ndl * romeCloudShade(rel + uCamPos);                        // as the materials shade it: cosine, cloud shadow, cascades
    #ifdef USE_SHADOWS
    lit *= romeSunVis(rel, mat3(uViewInv) * N * (0.3 + sqrt(max(1.0 - ndl*ndl, 0.0))));
    #endif
    #ifdef USE_CONTACT
    if (lit > 0.01 && z < uCS.z) contact = contactShadow(uv, P, N, z, gl_FragCoord.xy) * (1.0 - smoothstep(uCS.z * 0.6, uCS.z, z));
    #endif
  }
  gl_FragColor = vec4(ao, contact, lit, z);
}`;

// Depth-aware 4-wide blur along uStep (rgb; a = distance). Shared with the light-in-the-air pass.
export const BLUR = /* glsl */`
precision highp float; precision highp sampler2D;
uniform sampler2D tSrc; uniform vec2 uStep, uTexel;
void main(){
  vec2 uv = gl_FragCoord.xy * uTexel;
  vec4 c = texture2D(tSrc, uv), m1 = texture2D(tSrc, uv - uStep), p1 = texture2D(tSrc, uv + uStep);
  vec4 m2 = texture2D(tSrc, uv - 2.0*uStep), p2 = texture2D(tSrc, uv + 2.0*uStep);
  // neighbours count when they lie on the plane through this pixel (slope from the flatter side)
  float sl = abs(p1.a - c.a) < abs(c.a - m1.a) ? p1.a - c.a : c.a - m1.a, tol = 1.0 / (0.006 * c.a + 0.004 + 0.35 * abs(sl));
  vec4 w = vec4(1.0, 1.0, 0.5, 0.5) * clamp(1.0 - abs(vec4(m1.a + sl, p1.a - sl, m2.a + 2.0*sl, p2.a - 2.0*sl) - c.a) * tol, 0.0, 1.0);
  vec3 sum = c.rgb + m1.rgb*w.x + p1.rgb*w.y + m2.rgb*w.z + p2.rgb*w.w; float ws = 1.0 + w.x + w.y + w.z + w.w;
  gl_FragColor = vec4(sum / ws, c.a);
}`;

export class Light {
  constructor() {
    this.u = { tZ: { value: null }, tN: { value: null }, uHalf: { value: new THREE.Vector4() }, uAO: { value: new THREE.Vector4(0.4, 2.5, 0.2, 72) },
      uCS: { value: new THREE.Vector3(0.5, 0.2, 60) }, uSunV: { value: new THREE.Vector3() }, uFadeAO: { value: new THREE.Vector3(3500, 6500, 1.9) }, uFar: { value: 0.0045 }, ...GU, ...CAM };
    this.blur = pass(BLUR, { tSrc: { value: null }, uStep: { value: new THREE.Vector2() }, uTexel: { value: new THREE.Vector2() } });
    this.p = null; this.key = ''; this.a = this.b = null;
  }
  resize(hw, hh) {
    if (this.a && this.hw === hw && this.hh === hh) return;
    this.dispose();
    this.a = target(hw, hh, THREE.HalfFloatType, THREE.RGBAFormat, false); this.b = target(hw, hh, THREE.HalfFloatType, THREE.RGBAFormat, false);
    this.u.uHalf.value.set(hw, hh, 1 / hw, 1 / hh); this.hw = hw; this.hh = hh;
  }
  dispose() { if (this.a) { this.a.dispose(); this.b.dispose(); this.a = this.b = null; } }
  // prep: Prep; shadowU: SHADOW.u or null; sunDir: world direction towards the light; opts: { contact, slices, steps }
  render(renderer, prep, shadowU, sunDir, cam, opts) {
    const key = (shadowU ? 's' : '') + (opts.contact ? 'c' : '') + opts.slices + opts.steps;
    if (key !== this.key) {
      this.key = key; if (this.p) this.p.m.dispose();
      const defines = { AO_SLICES: opts.slices, AO_STEPS: opts.steps };
      if (shadowU) { defines.USE_SHADOWS = 1; Object.assign(this.u, shadowPassUniforms(shadowU)); }
      if (opts.contact) defines.USE_CONTACT = 1;
      this.p = pass(FRAG, this.u, { defines });
    }
    this.u.tZ.value = prep.tZ; this.u.tN.value = prep.tN;
    this.u.uSunV.value.copy(sunDir).transformDirection(cam.matrixWorldInverse);
    run(renderer, this.p, this.a);
    const b = this.blur.u; b.uTexel.value.set(1 / this.hw, 1 / this.hh);
    b.tSrc.value = this.a.texture; b.uStep.value.set(1 / this.hw, 0); run(renderer, this.blur, this.b);
    b.tSrc.value = this.b.texture; b.uStep.value.set(0, 1 / this.hh); run(renderer, this.blur, this.a);
    return this.a.texture;
  }
}
