// The river from within: a screen-filling pass drawn only while the eye is under water or within a hand's
// breadth of it (where the surface itself is cut away by the near plane). Everything seen through water is
// veiled by the silt between it and the eye.
import * as THREE from 'three';
import { LAYER } from '../render/frame.js';
import { ROME_COMMON_GLSL } from '../render/materials.js';
import { FOG_GLSL } from '../render/fog.js';
import { WATER_ENV_GLSL, WATER_BODY_GLSL, WATER_DEPTH_GLSL } from './water_glsl_env.js';

const VERT = /* glsl */`
uniform mat4 uProj, uViewInv; varying vec3 vRay;
void main(){
  vec3 v = vec3(position.x / uProj[0][0], position.y / uProj[1][1], -1.0);   // view ray, one unit deep
  vRay = mat3(uViewInv) * v; gl_Position = vec4(position.xy, 0.5, 1.0);
}`;
const FRAG = /* glsl */`
precision highp float;
varying vec3 vRay;
${WATER_DEPTH_GLSL}${ROME_COMMON_GLSL}${FOG_GLSL}${WATER_BODY_GLSL}${WATER_ENV_GLSL}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes; float raw = wRaw(uv);
  float D = raw > 0.0 ? wLin(raw) : 1e5, y = cameraPosition.y;
  float tp = abs(vRay.y) > 1e-6 ? -y / vRay.y : 1e9, t0 = 0.0, t1 = D;       // crossing of the surface along the ray
  if (y < 0.0) { if (vRay.y > 0.0) t1 = min(D, tp); }
  else { if (vRay.y >= 0.0 || tp > D) discard; t0 = tp; }
  vec3 T = exp(-W_SIGMA * (t1 - t0) * length(vRay) * 1.3);
  vec3 lit = W_BODY * (uSunCol * max(uSunDir.y, 0.0) * 0.318 + wSky(vec3(0.0, 1.0, 0.0), 6.0)) * exp(min(y, 0.0) * 0.5);
  gl_FragColor = vec4(textureLod(tColor, uv, 0.0).rgb * T + lit * (1.0 - T), 1.0);
}`;
export function makeUnderwater(uniforms) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, depthTest: false, depthWrite: false }));
  m.frustumCulled = false; m.layers.set(LAYER.AFTER); m.renderOrder = -101; m.visible = false; m.name = 'tiber-under';
  return m;
}
