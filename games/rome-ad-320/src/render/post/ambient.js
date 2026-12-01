// What the materials receive as ambient light, measured from the scene itself (its HemisphereLight and its
// reflection environment) so the frame passes can tell direct sun from skylight whatever the sky does.
// Result: a 3x1 texture - radiance leaving a white surface that faces up, sideways, down.
import * as THREE from 'three';
import { pass, run, target } from './common.js';

const FRAG = /* glsl */`
precision highp float; precision highp sampler2D;
uniform sampler2D tEnv; uniform vec3 uSky, uGround; uniform float uEnvK;
#ifdef ENVMAP_TYPE_CUBE_UV
#include <cube_uv_reflection_fragment>
vec3 env(vec3 d){ return textureCubeUV(tEnv, d, 1.0).rgb * uEnvK; }
#else
vec3 env(vec3 d){ return vec3(0.0); }
#endif
vec3 amb(vec3 d){ return mix(uGround, uSky, 0.5 + 0.5*d.y) * 0.31830989 + env(d); }
void main(){
  vec3 c;
  if (gl_FragCoord.x < 1.0) c = amb(vec3(0.0, 1.0, 0.0));
  else if (gl_FragCoord.x < 2.0) c = 0.25 * (amb(vec3(1.0, 0.0, 0.0)) + amb(vec3(-1.0, 0.0, 0.0)) + amb(vec3(0.0, 0.0, 1.0)) + amb(vec3(0.0, 0.0, -1.0)));
  else c = amb(vec3(0.0, -1.0, 0.0));
  gl_FragColor = vec4(c, 1.0);
}`;

export class Ambient {
  constructor() {
    this.rt = target(3, 1, THREE.HalfFloatType, THREE.RGBAFormat, true);
    this.rt.texture.wrapS = THREE.ClampToEdgeWrapping;
    this.u = { tEnv: { value: null }, uSky: { value: new THREE.Color() }, uGround: { value: new THREE.Color() }, uEnvK: { value: 1 } };
    this.p = null; this.key = null; this.hemi = null;
  }
  get texture() { return this.rt.texture; }
  render(renderer, scene) {
    if (!this.hemi || this.hemi.parent !== scene) { this.hemi = null; for (const o of scene.children) if (o.isHemisphereLight) { this.hemi = o; break; } }
    const h = this.hemi, u = this.u, env = scene.environment && scene.environment.mapping === THREE.CubeUVReflectionMapping ? scene.environment : null;
    if (h) { u.uSky.value.copy(h.color).multiplyScalar(h.intensity); u.uGround.value.copy(h.groundColor).multiplyScalar(h.intensity); } else { u.uSky.value.setScalar(0); u.uGround.value.setScalar(0); }
    const height = env && env.image ? env.image.height : 0, key = height || 'none';
    if (key !== this.key) {
      this.key = key; if (this.p) this.p.m.dispose();
      const defines = {};
      if (height) { const maxMip = Math.log2(height) - 2; Object.assign(defines, { ENVMAP_TYPE_CUBE_UV: 1, CUBEUV_TEXEL_WIDTH: 1 / (3 * Math.max(Math.pow(2, maxMip), 7 * 16)), CUBEUV_TEXEL_HEIGHT: 1 / height, CUBEUV_MAX_MIP: maxMip.toFixed(1) }); }
      this.p = pass(FRAG, u, { defines });
    }
    u.tEnv.value = env; u.uEnvK.value = scene.environmentIntensity ?? 1;
    run(renderer, this.p, this.rt);
  }
}
