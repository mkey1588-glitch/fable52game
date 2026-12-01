// Applies the half-res light pass to the opaque scene at full resolution, with depth-aware upsampling.
// The scene colour is taken apart per pixel into skylight and direct sun (from the measured ambient, the
// sun's colour and the cascade result), so that occlusion dims only the skylight - tinted by the surface's
// own bounce - and contact shadows remove only the sun. Lamps, lit windows and highlights are left alone.
//   attachment 0 (RGBA16F): the scene with the factor applied (what LAYER.AFTER shaders and the post chain read)
//   attachment 1 (RGBA8):   the factor itself, multiplied into the multisampled scene before the AFTER pass
import * as THREE from 'three';
import { pass, run, CAM, CAM_GLSL, OCT_GLSL } from './common.js';

const FRAG = /* glsl */`
precision highp float; precision highp sampler2D;
layout(location = 1) out highp vec4 oFactor;
uniform sampler2D tColor, tDepth, tLight, tN, tAmb; uniform vec4 uHalf; uniform vec3 uSunCol, uK;
${CAM_GLSL}
${OCT_GLSL}
void main(){
  vec2 uv = gl_FragCoord.xy * uFull.zw;
  vec3 col = texture2D(tColor, uv).rgb;
  float z = linZ(texture2D(tDepth, uv).x);
  if (isSky(z)) { gl_FragColor = vec4(col, 1.0); oFactor = vec4(1.0); return; }
  vec2 hp = gl_FragCoord.xy * 0.5 - 0.5, f = fract(hp), base = (floor(hp) + 0.5) * uHalf.zw;
  vec4 s00 = texture2D(tLight, base), s10 = texture2D(tLight, base + vec2(uHalf.z, 0.0));
  vec4 s01 = texture2D(tLight, base + vec2(0.0, uHalf.w)), s11 = texture2D(tLight, base + uHalf.zw);
  vec4 w = vec4((1.0 - f.x)*(1.0 - f.y), f.x*(1.0 - f.y), (1.0 - f.x)*f.y, f.x*f.y);
  // half-res samples count when they lie on this pixel's own plane (slope from the screen derivatives of depth)
  vec2 dz = vec2(dFdx(z), dFdy(z)), o = (0.5 - f) * 2.0 - 0.5;           // offset of the lower-left sample in full-res pixels
  vec4 pz = z + vec4(dot(dz, o), dot(dz, o + vec2(2.0, 0.0)), dot(dz, o + vec2(0.0, 2.0)), dot(dz, o + 2.0));
  w *= max(1.0 - abs(vec4(s00.a, s10.a, s01.a, s11.a) - pz) / (0.006*z + 0.004 + 1.5*(abs(dz.x) + abs(dz.y))), 0.0); w += 1e-4;
  vec3 L = (s00.rgb*w.x + s10.rgb*w.y + s01.rgb*w.z + s11.rgb*w.w) / (w.x + w.y + w.z + w.w);
  vec2 best = w.x >= max(w.y, max(w.z, w.w)) ? vec2(0.0) : w.y >= max(w.z, w.w) ? vec2(1.0, 0.0) : w.z >= w.w ? vec2(0.0, 1.0) : vec2(1.0);
  float ny = (mat3(uViewInv) * octDec(texture2D(tN, base + best * uHalf.zw).xy)).y;
  vec3 amb = ny >= 0.0 ? mix(texture2D(tAmb, vec2(0.5, 0.5)).rgb, texture2D(tAmb, vec2(0.1667, 0.5)).rgb, ny)
                       : mix(texture2D(tAmb, vec2(0.5, 0.5)).rgb, texture2D(tAmb, vec2(0.8333, 0.5)).rgb, -ny);
  vec3 sun = uSunCol * (L.b * 0.31830989), total = amb + sun + 1e-6;
  vec3 q = col / total;                                         // apparent albedo; above 1 the pixel shines by itself
  float own = smoothstep(1.4, 3.2, max(q.r, max(q.g, q.b)));
  vec3 alb = clamp(q, 0.0, 1.0);
  float ao = mix(1.0, L.r, uK.x);
  vec3 mb = max(vec3(ao), ((ao*(2.0404*alb - 0.3324) + (0.6417 - 4.7951*alb))*ao + (2.7552*alb + 0.6903))*ao);
  vec3 fac = (amb*mb + sun*(1.0 - L.g*uK.y)) / total;
  fac = mix(fac, vec3(1.0), own);
  if (uK.z > 3.5) { if (uv.x < 0.5) fac = vec3(1.0); }                 // development: left half without the light stage
  else if (uK.z > 0.5) { gl_FragColor = vec4(uK.z > 2.5 ? vec3(L.g, L.b, 0.0) : uK.z > 1.5 ? fac : vec3(L.r), 1.0); oFactor = vec4(1.0); return; }
  gl_FragColor = vec4(col * fac, 1.0); oFactor = vec4(fac, 1.0);
}`;

export class Compose {
  constructor() {
    this.u = { tColor: { value: null }, tDepth: { value: null }, tLight: { value: null }, tN: { value: null }, tAmb: { value: null },
      uHalf: { value: new THREE.Vector4() }, uSunCol: { value: new THREE.Color() }, uK: { value: new THREE.Vector3(1, 1, 0) }, ...CAM };
    this.p = pass(FRAG, this.u);
    // multiplies what is already in the target by the factor: a mesh the engine puts first on LAYER.AFTER,
    // so it is drawn straight into the multisampled scene inside the AFTER pass
    this.mul = pass('precision highp float; uniform sampler2D tFac; uniform vec2 uTexel; void main(){ gl_FragColor = vec4(texture2D(tFac, gl_FragCoord.xy * uTexel).rgb, 1.0); }',
      { tFac: { value: null }, uTexel: { value: new THREE.Vector2() } }, { blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
    this.mul.mesh.renderOrder = -1e9; this.mul.mesh.visible = false;
    this.rt = null;
  }
  resize(w, h, hw, hh) {
    if (this.rt && this.w === w && this.h === h) return;
    this.dispose(); this.w = w; this.h = h;
    const rt = new THREE.WebGLRenderTarget(w, h, { count: 2, type: THREE.HalfFloatType, depthBuffer: false, stencilBuffer: false });
    rt.textures[1].type = THREE.UnsignedByteType;
    for (const t of rt.textures) { t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; }
    this.rt = rt; this.u.uHalf.value.set(hw, hh, 1 / hw, 1 / hh); this.mul.u.uTexel.value.set(1 / w, 1 / h); this.mul.u.tFac.value = rt.textures[1];
  }
  dispose() { if (this.rt) { this.rt.dispose(); this.rt = null; } }
  get color() { return this.rt.textures[0]; }
  render(renderer, colorTex, depthTex, lightTex, normalTex, ambTex, sunCol, ao, contact, debug) {
    const u = this.u; u.tColor.value = colorTex; u.tDepth.value = depthTex; u.tLight.value = lightTex; u.tN.value = normalTex; u.tAmb.value = ambTex;
    u.uSunCol.value.copy(sunCol); u.uK.value.set(ao, contact, debug || 0);
    run(renderer, this.p, this.rt);
  }
}
