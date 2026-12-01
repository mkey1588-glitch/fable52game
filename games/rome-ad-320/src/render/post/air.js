// Light in the air: sunlight (or moonlight) scattered towards the eye by haze and dust, marched through the
// shadow cascades at quarter resolution so that shade cuts shafts out of it - between buildings, under
// porticoes, through the eye of the Pantheon. Jittered in a 4x4 pattern, blurred depth-aware, and upsampled
// depth-aware to half resolution. Result (RGBA16F, half-res): radiance to add to the finished scene.
import * as THREE from 'three';
import { pass, run, target, CAM, CAM_GLSL, NOISE_GLSL } from './common.js';
import { BLUR } from './light.js';

const FRAG = /* glsl */`
precision highp float; precision highp sampler2D;
uniform sampler2D tZ, tRoof; uniform vec4 uQ; uniform vec3 uSunW, uSunCol; uniform vec4 uAir;      // uAir: density per m, reach m, forward share, extra scattering of beams in shade
uniform highp sampler2DShadow uShD0, uShD1, uShD2, uShD3; uniform mat4 romeShM[4]; uniform vec4 romeShP[4]; uniform vec4 romeShK;
${CAM_GLSL}
${NOISE_GLSL}
float tapAt(int i, vec3 q){ return i == 0 ? texture(uShD0, q) : i == 1 ? texture(uShD1, q) : i == 2 ? texture(uShD2, q) : texture(uShD3, q); }
void main(){
  vec2 uv = gl_FragCoord.xy * uQ.zw;
  float z = texture2D(tZ, uv).x;
  vec3 dir = mat3(uViewInv) * viewAt(uv, 1.0);                      // world ray, one unit of view depth long
  float len = length(dir), reach = min(z, uAir.y / len);            // marched in view depth
  float mu = dot(dir / len, uSunW), g = 0.72;
  float phase = mix(0.0796, 0.0796 * (1.0 - g*g) / pow(1.0 + g*g - 2.0*g*mu, 1.5), uAir.z);
  vec3 c0[4], dc[4];
  for (int i = 0; i < 4; i++) { c0[i] = romeShM[i][3].xyz; dc[i] = (romeShM[i] * vec4(dir, 0.0)).xyz; }
  float sgn = romeShK.w > 0.5 ? 1.0 : -1.0, jit = bayer4(gl_FragCoord.xy), sum = 0.0, lit = 0.0;
  for (int k = 0; k < AIR_STEPS; k++) {
    float s = (float(k) + jit) / float(AIR_STEPS), s1 = s + 1.0 / float(AIR_STEPS), t = reach * s * sqrt(s), dt = min(reach * s1 * sqrt(s1), reach) - t;
    float vis = 1.0;
    for (int i = 0; i < 4; i++) {
      vec3 c = c0[i] + dc[i] * t;
      if (length(c.xy - 0.5) < 0.47 && c.z > 0.0 && c.z < 1.0) {
        vec3 q = vec3(c.xy, c.z + sgn * romeShP[i].z * 3.0);
        vis = tapAt(i, q);
        break;
      }
    }
    lit += vis * dt; sum += vis * dt * exp(-uAir.x * 0.5 * t * len);
  }
  // dust shows where light enters shade: lit air on a ray that is mostly in shadow scatters up to uAir.w times
  // more, and more again inside a hall (still, dusty air; the eye is adapted to the dark)
  float shade = 1.0 - lit / max(reach, 1e-4);
  float boost = (1.0 + uAir.w * smoothstep(0.5, 0.95, shade)) * (1.0 + 1.7 * smoothstep(0.6, 1.0, texture2D(tRoof, vec2(0.5)).r));
  gl_FragColor = vec4(uSunCol * (sum * len * uAir.x * boost * phase), z);
}`;

// One pixel: 1 when the camera stands in a large roofed space (the sun cannot reach the air 5 to 23 m above
// and around it). Blended over about half a second so the beams do not jump when the camera moves.
const ROOF = /* glsl */`
precision highp float;
uniform highp sampler2DShadow uShD0, uShD1, uShD2, uShD3; uniform mat4 romeShM[4]; uniform vec4 romeShP[4]; uniform vec4 romeShK; uniform float uBlend;
float tapAt(int i, vec3 q){ return i == 0 ? texture(uShD0, q) : i == 1 ? texture(uShD1, q) : i == 2 ? texture(uShD2, q) : texture(uShD3, q); }
void main(){
  float sgn = romeShK.w > 0.5 ? 1.0 : -1.0, n = 0.0;
  for (int j = 0; j < 12; j++) {
    float a = float(j) * 2.618; vec3 p = vec3(cos(a) * 5.0, 5.0 + 6.0 * float(j / 3), sin(a) * 5.0); float v = 1.0;
    for (int i = 0; i < 4; i++) { vec3 c = (romeShM[i] * vec4(p, 1.0)).xyz; if (length(c.xy - 0.5) < 0.47 && c.z > 0.0 && c.z < 1.0) { v = tapAt(i, vec3(c.xy, c.z + sgn * romeShP[i].z * 3.0)); break; } }
    n += 1.0 - v;
  }
  gl_FragColor = vec4(vec3(n / 12.0), uBlend);
}`;

const UP = /* glsl */`
precision highp float; precision highp sampler2D;
uniform sampler2D tAir, tZ; uniform vec4 uQ, uH;
void main(){
  float z = texture2D(tZ, gl_FragCoord.xy * uH.zw).x;
  vec2 qp = gl_FragCoord.xy * 0.5 - 0.5, f = fract(qp), base = (floor(qp) + 0.5) * uQ.zw;
  vec4 a = texture2D(tAir, base), b = texture2D(tAir, base + vec2(uQ.z, 0.0)), c = texture2D(tAir, base + vec2(0.0, uQ.w)), d = texture2D(tAir, base + uQ.zw);
  vec4 w = vec4((1.0 - f.x)*(1.0 - f.y), f.x*(1.0 - f.y), (1.0 - f.x)*f.y, f.x*f.y) * max(1.0 - abs(vec4(a.a, b.a, c.a, d.a) - z) / (0.06*z + 0.05), 0.0) + 1e-4;
  gl_FragColor = vec4((a.rgb*w.x + b.rgb*w.y + c.rgb*w.z + d.rgb*w.w) / (w.x + w.y + w.z + w.w), 1.0);
}`;

export class Air {
  constructor() {
    this.roofRT = target(1, 1);
    this.u = { tZ: { value: null }, tRoof: { value: this.roofRT.texture }, uQ: { value: new THREE.Vector4() }, uSunW: { value: new THREE.Vector3() }, uSunCol: { value: new THREE.Color() },
      uAir: { value: new THREE.Vector4(0.002, 160, 0.6, 30) }, ...CAM };
    this.blur = pass(BLUR, { tSrc: { value: null }, uStep: { value: new THREE.Vector2() }, uTexel: { value: new THREE.Vector2() } });
    this.up = pass(UP, { tAir: { value: null }, tZ: { value: null }, uQ: this.u.uQ, uH: { value: new THREE.Vector4() } });
    this.p = null; this.a = this.b = this.h = null; this.roof = null; this.last = 0;
  }
  resize(qw, qh, hw, hh) {
    if (this.a && this.qw === qw && this.qh === qh) return;
    this.dispose();
    this.h = target(hw, hh, THREE.HalfFloatType, THREE.RGBAFormat, true); this.up.u.uH.value.set(hw, hh, 1 / hw, 1 / hh);
    this.a = target(qw, qh, THREE.HalfFloatType, THREE.RGBAFormat, false); this.b = target(qw, qh, THREE.HalfFloatType, THREE.RGBAFormat, false);
    this.u.uQ.value.set(qw, qh, 1 / qw, 1 / qh); this.qw = qw; this.qh = qh;
  }
  dispose() { if (this.a) { this.a.dispose(); this.b.dispose(); this.h.dispose(); this.a = this.b = this.h = null; } }
  // tZ: half-res distance; shadowU: SHADOW.u; density per metre. Returns the texture for the final pass.
  render(renderer, tZ, shadowU, sunDir, sunCol, density, steps) {
    if (!this.p) {
      const d = shadowU.romeShD.value;
      Object.assign(this.u, { uShD0: { value: d[0] }, uShD1: { value: d[1] }, uShD2: { value: d[2] }, uShD3: { value: d[3] }, romeShM: shadowU.romeShM, romeShP: shadowU.romeShP, romeShK: shadowU.romeShK });
      this.p = pass(FRAG, this.u, { defines: { AIR_STEPS: steps } });
      this.roof = pass(ROOF, { uShD0: this.u.uShD0, uShD1: this.u.uShD1, uShD2: this.u.uShD2, uShD3: this.u.uShD3, romeShM: shadowU.romeShM, romeShP: shadowU.romeShP, romeShK: shadowU.romeShK, uBlend: { value: 1 } }, { blending: THREE.NormalBlending, transparent: true });
    }
    const now = performance.now(), ac = renderer.autoClear;
    this.roof.u.uBlend.value = this.last ? 1 - Math.exp(-Math.min(0.2, (now - this.last) / 1000) / 0.4) : 1; this.last = now;
    renderer.autoClear = false; run(renderer, this.roof, this.roofRT); renderer.autoClear = ac;
    const u = this.u; u.tZ.value = tZ; u.uSunW.value.copy(sunDir); u.uSunCol.value.copy(sunCol); u.uAir.value.x = density;
    run(renderer, this.p, this.a);
    const b = this.blur.u; b.uTexel.value.set(1 / this.qw, 1 / this.qh);
    b.tSrc.value = this.a.texture; b.uStep.value.set(1 / this.qw, 0); run(renderer, this.blur, this.b);
    b.tSrc.value = this.b.texture; b.uStep.value.set(0, 1 / this.qh); run(renderer, this.blur, this.a);
    b.tSrc.value = this.a.texture; b.uStep.value.set(2 / this.qw, 0); run(renderer, this.blur, this.b);          // second, wider round
    b.tSrc.value = this.b.texture; b.uStep.value.set(0, 2 / this.qh); run(renderer, this.blur, this.a);
    this.up.u.tAir.value = this.a.texture; this.up.u.tZ.value = tZ; run(renderer, this.up, this.h);
    return this.h.texture;
  }
}
