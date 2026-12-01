// Shared pieces of the effect shaders: uniforms, how a particle moves, how it is lit and seen through the air.
import * as THREE from 'three';
import { ROME_COMMON_GLSL } from '../render/materials.js';
import { FOG_GLSL } from '../render/fog.js';
import { CLOUD_GLSL } from '../render/cloudshade.js';

// Uniform holders shared by every effect material (values set once per frame by Fx.update).
export const FXU = {
  uFxT: { value: 0 },                          // effect time in seconds; wraps every 2048 s (pools are rebased)
  uFxSky: { value: new THREE.Color() },        // light from the sky on a white surface facing up (radiance)
  uFxGnd: { value: new THREE.Color() },        // light from the ground on a white surface facing down
  uFxSunV: { value: new THREE.Vector3(0, 1, 0) },   // direction towards the sun or moon in view space
  uFxUpV: { value: new THREE.Vector3(0, 1, 0) },    // world up in view space
  uFxWind: { value: new THREE.Vector3() },     // mean wind velocity (m/s), smoothed, for effects without a CPU side
  uFxNoise: { value: null },                   // tiling noise (fx/noise.js)
  uFxKinds: { value: null },                   // particle kind table (fx/kinds.js): one row per kind, seven texels
};

// Can the fog and cloud-shadow chunks be evaluated per vertex? (Cheaper for particles; the chunks belong to
// another owner, so the answer is found by compiling them once.) Otherwise they run per fragment.
export function probeVertexAtmos(renderer) {
  try {
    const gl = renderer.getContext(), sh = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(sh, '#version 300 es\nprecision highp float; precision highp int; precision highp sampler2D;\n#define texture2D texture\n'
      + 'uniform vec3 cameraPosition; uniform mat4 viewMatrix;\n' + ROME_COMMON_GLSL + FOG_GLSL + CLOUD_GLSL
      + 'void main(){ vec3 c = romeFog(vec3(1.0), vec3(1.0, 2.0, 3.0), cameraPosition); gl_Position = vec4(c * romeCloudShade(vec3(1.0)), 1.0); }');
    gl.compileShader(sh); const ok = !!gl.getShaderParameter(sh, gl.COMPILE_STATUS); gl.deleteShader(sh);
    return ok;
  } catch (e) { return false; }
}

// Fog and cloud shadow, per vertex (FX_VATMOS) or per fragment. Vertex: call fxAtmos(worldPos).
// Fragment: fxShade() = cloud-shadow factor on the sun; fxFog(c) = colour seen through the air; fxFogT(c) = only dimmed (lights).
const ATMOS_V = /* glsl */`
#ifdef FX_VATMOS
varying vec3 vFogT, vFogI; varying float vShade;
void fxAtmos(vec3 wp){ vFogI = romeFog(vec3(0.0), wp, cameraPosition); vFogT = romeFog(vec3(1.0), wp, cameraPosition) - vFogI; vShade = romeCloudShade(wp); }
#else
varying vec3 vWPos;
void fxAtmos(vec3 wp){ vWPos = wp; }
#endif
`;
const ATMOS_F = /* glsl */`
#ifdef FX_VATMOS
varying vec3 vFogT, vFogI; varying float vShade;
#define fxShade() vShade
#define fxFog(c) ((c) * vFogT + vFogI)
#define fxFogT(c) ((c) * vFogT)
#else
varying vec3 vWPos;
#define fxShade() romeCloudShade(vWPos)
#define fxFog(c) romeFog(c, vWPos, cameraPosition)
#define fxFogT(c) (romeFog(c, vWPos, cameraPosition) - romeFog(vec3(0.0), vWPos, cameraPosition))
#endif
`;
const FX_PARS = /* glsl */`
uniform float uFxT; uniform vec3 uFxSky, uFxGnd, uFxSunV, uFxUpV, uFxWind; uniform sampler2D uFxNoise, uFxKinds;
`;
// Head of a vertex / fragment shader of an effect material.
export const vertHead = (vatmos) => ROME_COMMON_GLSL + FX_PARS + (vatmos ? FOG_GLSL + CLOUD_GLSL : '') + ATMOS_V;
export const fragHead = (vatmos) => ROME_COMMON_GLSL + FX_PARS + (vatmos ? '' : FOG_GLSL + CLOUD_GLSL) + ATMOS_F;

// Particle instance attributes and stateless motion. A particle is born at aP0.xyz at time aP0.w with velocity
// aV0.xyz and lives aV0.w seconds; aW = (wind x, wind z seen at birth, size scale, seed); aC = colour, alpha;
// aK = (kind row, three free parameters). Drag k takes the birth velocity away, buoyancy or weight gives the
// terminal vertical speed vt, and the wind is picked up at rate kw.
export const PARTICLE_GLSL = /* glsl */`
attribute vec4 aP0, aV0, aW, aC, aK;
vec4 fxK(int col, int kind){ return texelFetch(uFxKinds, ivec2(col, kind), 0); }
vec3 fxMove(vec3 p0, vec3 v0, vec2 w, float age, float k, float vt, float kw){
  float e = (1.0 - exp(-k*age)) / k, g = max(kw, 0.01), ew = age - (1.0 - exp(-g*age)) / g;
  return p0 + vec3(0.0, vt*age, 0.0) + (v0 - vec3(0.0, vt, 0.0))*e + vec3(w.x, 0.0, w.y)*ew;
}
vec3 fxVel(vec3 v0, vec2 w, float age, float k, float vt, float kw){
  return vec3(0.0, vt, 0.0) + (v0 - vec3(0.0, vt, 0.0))*exp(-k*age) + vec3(w.x, 0.0, w.y)*(1.0 - exp(-max(kw, 0.01)*age));
}
// A slowly changing swirl field (unit amplitude): neighbours move together, so plumes billow instead of jittering.
vec3 fxTurb(vec3 q, float t){
  return vec3(sin(q.y*1.7 + t*1.3 + 1.5*sin(q.z*1.1 + t*0.7)), 0.5*sin(q.x*1.3 + q.z*0.9 + t*1.1), sin(q.x*1.9 - t*0.9 + 1.5*sin(q.y*1.3 - t*0.8)));
}
#define FX_DEAD vec4(2.0, 2.0, 2.0, 1.0)
`;
