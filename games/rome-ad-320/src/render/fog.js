// Aerial perspective. Every lit surface, the water and the particles call romeFog() so that distance,
// haze and weather read the same everywhere. (Owner: sky and atmosphere.)
// The air thins with height; its glow is read from the horizon row of the sky's own table (sky_view.js), with
// the haze's forward glow round the sun applied per pixel - so ground that reaches the horizon ends in exactly
// the colour the sky has there, at every hour. Beyond 11 km from the Forum the land dissolves into that haze.
import * as THREE from 'three';
import { SKY_READ_GLSL } from './sky_view.js';

const grey = new THREE.DataTexture(new Uint8Array([120, 140, 160, 255]), 1, 1); grey.needsUpdate = true;
export const FOG_U = {
  uFogT: { value: grey },                                // the sky-view atlas (set by the Sky)
  uFogSun: { value: new THREE.Vector3(0, 1, 0) },        // direction towards the light of the sky (sun; the moon deep in the night)
  uFogP: { value: new THREE.Vector4(1e-4, 1 / 1200, 1, 0) },   // haze scattering per metre at y = 0, 1 / scale height, the light's azimuth (x, z, unit)
  uFogG: { value: new THREE.Vector4(0.72, 0.94, 0.25, 1) },    // forward glow of the haze: two lobes (g1, g2, weight of the second), strength of the far dissolve
  uFogCol: { value: new THREE.Color(0.6, 0.7, 0.8) },    // mean colour of the haze away from the sun (for shaders that want one colour)
  uFogSunCol: { value: new THREE.Color(1, 1, 1) },       // colour x intensity of the light that casts shadows
  uFogDen: { value: 0.00016 },                           // density for three's own exp2 fog (what updateFog returns)
};
// vec3 romeFog(vec3 colour, vec3 worldPos, vec3 cameraPos): colour seen through the air between the two points.
// Also: vec3 romeAirT(dir, dist, cameraY) transmittance; romeHaze(dir) the glow of a long path in direction dir.
export const FOG_GLSL = /* glsl */`
uniform sampler2D uFogT; uniform vec3 uFogCol, uFogSun, uFogSunCol; uniform float uFogDen; uniform vec4 uFogP, uFogG;
${SKY_READ_GLSL}
vec3 romeAirT(vec3 v, float d, float camY){
  float k = uFogP.y*v.y*d;
  float hf = exp(-uFogP.y*max(camY, 0.0)) * (abs(k) > 0.002 ? (1.0 - exp(-k))/k : 1.0 - 0.5*k);
  return exp(-(vec3(5.802e-6, 13.558e-6, 33.1e-6) + vec3(0.925, 1.075, 1.258)*(uFogP.x*hf))*d);
}
vec3 romeHaze(vec3 v){ float u = romeSkyU(v); return romeSkyA(u, 0.0).rgb + romeSkyB(u, 0.0)*romeMie(dot(v, uFogSun)); }
vec3 romeFog(vec3 col, vec3 wpos, vec3 cam){
  vec3 v = wpos - cam; float d = length(v); v /= max(d, 1e-4);
  vec3 T = romeAirT(v, d, cam.y) * (1.0 - uFogG.w*smoothstep(1.2e8, 3.4e8, dot(wpos.xz, wpos.xz)));
  return col*T + romeHaze(v)*(1.0 - T);
}
`;
const _az = new THREE.Vector2();
// The fog's uniforms from the state of the sky (the Sky calls this itself before it measures and reflects the sky).
export function setFogUniforms(sky) {
  const air = sky.air;
  _az.set(air.light.x, air.light.z); if (_az.lengthSq() < 1e-8) _az.set(1, 0); _az.normalize();
  FOG_U.uFogT.value = air.table; FOG_U.uFogSun.value.copy(air.light);
  FOG_U.uFogP.value.set(air.haze * 1e-3, 1 / (air.hazeH * 1000), _az.x, _az.y);
  FOG_U.uFogG.value.set(air.g1, air.g2, air.gMix, 1);
  FOG_U.uFogCol.value.copy(sky.fogColor); FOG_U.uFogSunCol.value.copy(sky.lightColor).multiplyScalar(sky.lightIntensity);
  FOG_U.uFogDen.value = Math.sqrt(air.haze * 1e-3 * 0.8 / 2000);
}
// Called once per frame before rendering (after sky.update). Also keeps scene.fog in step for materials that use
// three's own fog. Returns the density of an exp2 fog that matches the haze at about 2 km.
export function updateFog(app) {
  const sky = app.sky;
  if (sky.air) setFogUniforms(sky);
  if (sky.thunder) { if (app.audio && app.audio.event) app.audio.event('thunder', sky.thunder.pos, { delay: sky.thunder.delay }); sky.thunder = null; }
  const den = FOG_U.uFogDen.value;
  if (app.scene && app.scene.fog) { app.scene.fog.density = den; app.scene.fog.color.copy(sky.fogColor); }
  return den;
}
