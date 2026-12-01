// Surface material: MeshStandardMaterial patched with the procedural Roman surface shader, plus the hooks
// every lit material in the city shares: wind on flexible vertices, cut-out coverage, cloud shadow on the
// sun, aerial perspective. The shading itself lives in glsl_a/glsl_b/glsl_main.
import * as THREE from 'three';
import { GLSL_A } from './glsl_a.js';
import { GLSL_B } from './glsl_b.js';
import { GLSL_SURFACE_PARS, GLSL_SURFACE_MAIN, MAT_U } from './glsl_main.js';
import { FOG_U, FOG_GLSL } from './fog.js';
import { CLOUD_U, CLOUD_GLSL } from './cloudshade.js';
import { LEAF_GLSL } from '../flora/leaf_glsl.js';
import { TERRAIN_GLSL, TERRAIN_U } from '../world/terrain_glsl.js';

// Shared uniform objects: every patched material references these same holders.
export const GU = {
  uTime: { value: 0 },
  uWet: { value: 0 },        // 0 dry .. 1 soaked
  uRain: { value: 0 },       // rain intensity now
  uNight: { value: 0 },      // 0 day .. 1 night
  uLit: { value: 0.3 },      // fraction of windows with a lamp behind them
  uCrowd: { value: new THREE.Vector2(0.85, 0) }, // seats filled, excitement
  uCrowdF: { value: new THREE.Vector3(0, 0, 60) }, // where the action is (x, z) and how far its pull reaches
  uBump: { value: 1 },
  uDebug: { value: 0 },      // 1: unlit albedo
  uSplat: { value: null },   // ground cover weights for the terrain (r basalt, g flagstone, b grass)
  uSunDir: { value: new THREE.Vector3(0.3, 0.8, 0.5) },   // towards the sun or moon, whichever lights the scene
  uSunCol: { value: new THREE.Color(1, 1, 1) },           // its colour x intensity
  uWind: { value: new THREE.Vector4(0.93, 0.37, 1.6, 0.4) },   // direction the wind blows towards (x, z, unit), speed m/s, gustiness 0..1
  uA2C: { value: 1 },        // 1 when multisampling is on (cut-outs use alpha to coverage), else 0 (alpha test)
  ...FOG_U, ...CLOUD_U, ...MAT_U, ...TERRAIN_U,
};

// Uniforms every hook chunk may rely on (and must not redeclare). Valid in vertex and fragment shaders.
export const ROME_COMMON_GLSL = /* glsl */`
uniform float uTime, uWet, uRain, uNight; uniform vec3 uSunDir, uSunCol; uniform vec4 uWind;
`;
// vec3 romeWind(worldPos, flex): displacement in metres of a flexible vertex. flex 1 = a leaf tip or the free
// middle of a hanging cloth; 0.2 = a stiff branch. Gusts travel downwind; flutter rides on top.
export const WIND_GLSL = /* glsl */`
vec3 romeWind(vec3 wp, float flex){
  vec2 d = uWind.xy; float sp = uWind.z, t = uTime;
  float along = dot(wp.xz, d), across = dot(wp.xz, vec2(-d.y, d.x));
  float gust = 0.55 + 0.45*sin(along*0.19 - t*(0.8 + sp*0.14)) * (0.6 + 0.4*sin(across*0.11 + t*0.37));
  gust = mix(0.6, gust, uWind.w);
  float flut = sin(wp.x*3.1 + wp.y*2.3 + t*(2.6 + sp*0.5)) * 0.5 + sin(wp.z*4.7 - wp.y*1.9 + t*(3.9 + sp*0.6)) * 0.5;
  float amp = flex * (0.010 + 0.022*sp);
  vec3 o = vec3(d.x, 0.0, d.y) * (gust*amp*1.5 + flut*amp*0.45);
  o.y = flut*amp*0.3 - gust*amp*0.2;
  return o;
}
`;

// ---- hooks shared by every lit material ---------------------------------------------------------------
// Patch any MeshStandardMaterial-style shader: world position varying (vWPos), cloud shadow on the sun,
// aerial perspective instead of three's fog. Call from onBeforeCompile (after CSM's own hook, if used).
export function patchLit(shader) {
  for (const k in GU) shader.uniforms[k] = GU[k];
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;\n' + ROME_COMMON_GLSL + WIND_GLSL)
    .replace('#include <project_vertex>', `#include <project_vertex>
#ifdef USE_INSTANCING
  vWPos = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
#else
  vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
#endif
`);
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;\n' + ROME_COMMON_GLSL + FOG_GLSL + CLOUD_GLSL + '\n#define ROME_SUN_SHADE romeCloudShade(vWPos)\n//ROME_LIT_END\n')
    .replace('#include <fog_fragment>', 'gl_FragColor.rgb = romeFog(gl_FragColor.rgb, vWPos, cameraPosition);');
}
// three's light loop asks for the sun's colour through this chunk: let materials scale it (cloud shadow).
export function patchSunShade() {
  const c = THREE.ShaderChunk.lights_pars_begin;
  if (c.includes('ROME_SUN_SHADE')) return;
  THREE.ShaderChunk.lights_pars_begin = '#ifndef ROME_SUN_SHADE\n#define ROME_SUN_SHADE 1.0\n#endif\n' + c.replace('light.color = directionalLight.color;', 'light.color = directionalLight.color * ROME_SUN_SHADE;');
  if (!THREE.ShaderChunk.lights_pars_begin.includes('* ROME_SUN_SHADE')) console.warn('sun shade hook not installed');
}

const VERT_PARS = /* glsl */`
attribute vec4 aCol; attribute vec2 aUv; attribute vec4 aN4;
varying vec2 vUvM; varying vec3 vTint; varying float vMat; varying float vAO; varying vec3 vWNrm;
`;
// ambient occlusion and wind flex are packed in the fourth normal component (see core/geo.js)
const VERT_BEGIN = /* glsl */`
float romeAOv = aN4.w, romeFlex = 0.0;
if (romeAOv < 0.0) { float romeQ = floor(-romeAOv * 127.0 + 0.5); romeFlex = mod(romeQ, 16.0) / 15.0; romeAOv = floor(romeQ / 16.0) / 7.0; }
if (romeFlex > 0.0) {
  #ifdef USE_INSTANCING
  vec3 romeWP = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
  #else
  vec3 romeWP = (modelMatrix * vec4(transformed, 1.0)).xyz;
  #endif
  transformed += romeWind(romeWP, romeFlex) * mat3(modelMatrix);
}
`;
const VERT_MAIN = /* glsl */`
#ifdef USE_INSTANCING
  vWNrm = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal);
#else
  vWNrm = normalize(mat3(modelMatrix) * objectNormal);
#endif
vUvM = aUv; vTint = pow(aCol.rgb, vec3(2.2)); vMat = aCol.a * 255.0; vAO = clamp(romeAOv, 0.0, 1.0);
`;
const FRAG_PARS = /* glsl */`
uniform float uLit, uBump, uDebug, uA2C; uniform sampler2D uSplat; uniform vec3 uCrowdF; uniform vec2 uCrowd;
varying vec2 vUvM; varying vec3 vTint; varying float vMat; varying float vAO; varying vec3 vWNrm;
${LEAF_GLSL}
${GLSL_A}
${GLSL_B}
${TERRAIN_GLSL}
${GLSL_SURFACE_PARS}
`;
const FRAG_AFTER = /* glsl */`
if (uA2C > 0.5) { romeAlpha = clamp((romeAlpha - 0.5) / max(fwidth(romeAlpha), 1e-4) + 0.5, 0.0, 1.0); if (romeAlpha < 0.02) discard; }
else if (romeAlpha < 0.5) discard;
diffuseColor.a = romeAlpha;
`;

function patch(shader) {
  patchLit(shader);
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\n' + VERT_PARS)
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + VERT_BEGIN)
    .replace('#include <project_vertex>', '#include <project_vertex>\n' + VERT_MAIN);
  shader.fragmentShader = shader.fragmentShader
    .replace('//ROME_LIT_END', FRAG_PARS)
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + GLSL_SURFACE_MAIN + FRAG_AFTER)
    .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= romeAO; reflectedLight.indirectSpecular *= romeAO * romeAO;');
}

let csmRef = null;
const made = [];
export function setCSM(csm) { csmRef = csm; patchSunShade(); for (const m of made) hook(m); }
function hook(mat) {
  let csmCompile = null;
  if (csmRef) { csmRef.setupMaterial(mat); csmCompile = mat.onBeforeCompile; }
  mat.onBeforeCompile = (shader, renderer) => { if (csmCompile) csmCompile(shader, renderer); patch(shader); };
  mat.customProgramCacheKey = () => 'rome-surface' + (csmRef ? '-csm' : '') + (mat.userData.key || '');
  if (!GU.uSplat.value) { GU.uSplat.value = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); GU.uSplat.value.needsUpdate = true; }
  mat.needsUpdate = true;
}

// opts: { doubleSide (default true), envMapIntensity, key }
export function makeSurfaceMaterial(opts = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 1, metalness: 0,
    side: opts.doubleSide === false ? THREE.FrontSide : THREE.DoubleSide,
    envMapIntensity: opts.envMapIntensity ?? 1,
  });
  mat.shadowSide = THREE.DoubleSide; mat.alphaToCoverage = true;
  mat.userData.key = opts.key || '';
  made.push(mat); hook(mat);
  return mat;
}

// Depth material for shadow casting by surface meshes: flexible vertices sway, leaves are cut out, lettering casts nothing.
let depthMat = null;
export function surfaceDepthMaterial() {
  if (depthMat) return depthMat;
  depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depthMat.onBeforeCompile = (shader) => {
    for (const k in GU) shader.uniforms[k] = GU[k];
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\n' + ROME_COMMON_GLSL + WIND_GLSL + 'attribute vec4 aCol; attribute vec2 aUv; attribute vec4 aN4; varying vec2 vUvM; varying float vMat;\n')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + VERT_BEGIN + 'vUvM = aUv; vMat = aCol.a * 255.0;\n');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vUvM; varying float vMat;\n' + LEAF_GLSL)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n{ int m = int(vMat + 0.5); if (m == 35 || m == 36) discard; if (m == 37) { vec3 c = vec3(1.0); if (romeLeaf(vUvM, c) < 0.5) discard; } }\n');
  };
  depthMat.customProgramCacheKey = () => 'rome-surface-depth';
  return depthMat;
}

// Wrap a packed Geo ({pos,nrm,uv,col,idx}) as a BufferGeometry.
export function geometryFromPack(p) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p.pos, 3));
  const n = new THREE.BufferAttribute(p.nrm, 4, true);
  g.setAttribute('normal', n); g.setAttribute('aN4', n);
  g.setAttribute('aUv', new THREE.BufferAttribute(p.uv, 2));
  g.setAttribute('aCol', new THREE.BufferAttribute(p.col, 4, true));
  g.setIndex(new THREE.BufferAttribute(p.idx, 1));
  g.computeBoundingSphere(); g.computeBoundingBox();
  return g;
}
// A surface mesh from a pack, set up to cast correct shadows (cut-outs, wind).
export function surfaceMesh(pack, material, cast = true) {
  const m = new THREE.Mesh(geometryFromPack(pack), material); m.castShadow = cast; m.receiveShadow = true;
  m.customDepthMaterial = surfaceDepthMaterial(); return m;
}
