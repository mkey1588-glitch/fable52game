// How the ground looks: the terrain is one mesh whose surface is chosen per pixel from the ground-cover
// textures painted from the city plan (world/groundcover.js), from slope and height, and - in the open country -
// from a procedural pattern of fields (suburb_glsl_fields.js). Used when a surface material is compiled with
// ROME_TERRAIN. (Owner: landscape.)
//
// RM romeTerrain(vec2 P, vec3 wn, float y): P = world (x, z) in metres, wn = world normal, y = height above the river.
// May call every material function of render/glsl_ground.js and glsl_pave.js (mBasalt, mFlag, mGround ...), the noise
// helpers (vn, fbm2, fbm3, hI), the common uniforms, romeFog and vWPos. uSplat, uLand, uLandGeo: see groundcover.js.
// It sets the global romeTerrainOcc (1 = open sky; lower in narrow streets and courts) to shade ambient light.
// Beyond the reach of the shadow maps (uLandFx.x, kept by Suburb.update) the shade of street canyons is worked
// out from the sun, the street's axis and its depth, and darkens the ground instead.
// TERRAIN_U: extra uniforms { name: { value } } this file needs.
import * as THREE from 'three';
import { LAND_STREET_GLSL } from './suburb_glsl_street.js';
import { LAND_FIELDS_GLSL } from './suburb_glsl_fields.js';
import { LAND_BANKS_GLSL } from './suburb_glsl_banks.js';
import { RIVER_EXT } from './data.js';

const n = RIVER_EXT.length, far = [0, 1, 2, 3, 4, n - 5, n - 4, n - 3, n - 2, n - 1].map((i) => new THREE.Vector3(...RIVER_EXT[i]));
export const TERRAIN_U = {
  uLand: { value: null }, uLandGeo: { value: null },
  uLandRiv: { value: far },                                   // the Tiber north and south of the lattice: x, z, half-width
  uLandFx: { value: new THREE.Vector4(1500, 0, 0, 0) },      // x: reach of the shadow cascades in metres
};
export const TERRAIN_GLSL = /* glsl */`
float romeTerrainOcc = 1.0;      // set by romeTerrain: how much of the sky this piece of ground sees (ambient light is scaled by it)
#ifdef ROME_TERRAIN
uniform sampler2D uLand, uLandGeo; uniform vec4 uLandFx; uniform vec3 uLandRiv[10];
//LAND_BEGIN
${LAND_STREET_GLSL}
${LAND_FIELDS_GLSL}
${LAND_BANKS_GLSL}
RM romeGround(vec2 P, vec3 wn, float y, vec4 sp, float fr, float aaf, bool beyond){
  float lod = smoothstep(0.3, 0.55, aaf), steep = smoothstep(0.86, 0.66, wn.y);         // beyond this the materials are plain tone
  float country = smoothstep(0.93, 0.995, sp.a), occ = min(sp.a / 0.9216, 1.0), wG = sp.b*(1.0 - country), wF = sp.g*(1.0 - steep);
  vec4 ld = vec4(0.5, 0.5, 0.0, 1.0);                             // street axis and kind: read only on and beside streets (explicit level: no derivatives in a branch)
  if (sp.r > 0.3 || occ < 0.97) ld = textureLod(uLand, P / 6400.0 + 0.5, log2(max(aaf, 6.25)*0.16));
  float e = max(fr*0.75, 0.006), street = smoothstep(0.5 - e, 0.5 + e, sp.r);
  RM r = romeRM();
  if (street < 0.996) {                                          // the ground beside or without a street
  if (country > 0.996) r = romeCountry(P, wn, y, aaf, lod);
  else { r = romeEarthL(P, aaf, lod); if (country > 0.004) romeMix(r, romeCountry(P, wn, y, aaf, lod), country); }
  if (wG > 0.004) {                                              // town grass: paths worn across it, bare where feet leave the street
    RM t = romeGrassL(P, aaf, lod);
    float worn = smoothstep(0.18, 0.5, sp.r)*0.9;
    if (aaf < 3.0) worn = max(worn, (1.0 - smoothstep(0.006, 0.02, abs(vn(P*0.013 + 9.0) - 0.5)))*0.55*aaVis(3.0, aaf))*(0.55 + 0.45*vn(P*0.9));
    t.alb = mix(t.alb, SRGB(vec3(0.55,0.47,0.34)), worn); t.por = mix(t.por, 1.0, worn); t.h += 0.05*(1.0 - worn);   // turf sheds the rain; it lies on the worn paths
    romeMix(r, t, wG);
  }
  if (wF > 0.004) romeMix(r, romeFlagL(P, SRGB(vec3(0.86,0.82,0.72)), aaf, lod), wF);
  }
  if (street > 0.004) romeMix(r, romeStreet(P, aaf, lod, clamp(2.0 - 2.0*sp.r, 0.0, 1.0), max(fr*1.5, 0.012), ld.b, country), street);
  if (steep > 0.01) r.alb = mix(r.alb, SRGB(vec3(0.45,0.38,0.27))*(0.7 + 0.6*fbm3(vec2(P.x*0.08, y*0.5))), steep*0.8*(1.0 - street)*(1.0 - country));
  // the river's banks; beyond the plan, where the mesh is too coarse to carry them, from the river's line
  float yb = y, dr = 1.0;
  if (beyond) { yb = 9.0; if (abs(P.y) > 3190.0 && P.x > -3800.0 && P.x < 800.0) { dr = romeFarRiver(P); yb = dr*0.12 + 0.3; } }
  if (yb < 4.3) romeBank(P, yb, aaf, country, r);
  if (dr < 0.0) { r.alb = SRGB(vec3(0.30,0.29,0.22)); r.rough = 0.08; r.por = 0.0; r.h = 0.0; }
  if (beyond) romeFarEdge(P, r);
  // sky visibility: soft shade in street canyons and courts; their sun shadows where the shadow maps do not reach
  romeTerrainOcc = 0.5 + 0.5*occ;                                 // walls in the sun throw light back into the street
  if (occ < 0.97) {
    float sunUp = max(uSunDir.y, 0.03), cot = sqrt(1.0 - sunUp*sunUp) / sunUp;
    vec2 sh = uSunDir.xz; float sl = max(dot(sh, sh), 1e-6); vec2 s2 = vec2(sh.x*sh.x - sh.y*sh.y, 2.0*sh.x*sh.y) / sl;
    vec2 cv = ld.rg*2.0 - 1.0; float m = min(length(cv)*1.4, 1.0), c2 = m > 0.02 ? dot(normalize(cv), s2) : 0.0;
    float sinD = sqrt(max(0.5 - 0.5*c2, 0.0));                   // sine of the angle between the sun's bearing and the street
    float asp = sqrt(max(1.0 - occ*occ, 0.0)) / (2.0*max(occ, 0.06));   // height of the walls over the width of the street
    float lit = 1.0 - min(1.0, asp*cot*mix(0.64, sinD, m));
    float S = dot(uSunCol, vec3(0.3, 0.6, 0.1))*sunUp, A = mix(1.5, 0.06, uNight)*occ;
    float vd = distance(vWPos, cameraPosition), F = uLandFx.x;
    float an = max(smoothstep(0.8*F, F, vd), smoothstep(700.0, 2200.0, F)*smoothstep(0.15*F, 0.25*F, vd));
    r.alb *= mix(1.0, (A + S*lit) / (A + S), an);
  }
  return r;
}
RM romeTerrain(vec2 P, vec3 wn, float y){
  vec2 uv = P / 6400.0 + 0.5;
  vec2 dx = dFdx(uv), dy = dFdy(uv);
  bool beyond = max(abs(P.x), abs(P.y)) > 3198.0;
  vec4 sp = vec4(0.0, 0.0, 0.0, 1.0);                                                                                 // beyond the plan: open country, and no texture is read
  if (!beyond) sp = textureGrad(uSplat, uv, dx, dy);
  float aaf = max(fwidth(P.x), fwidth(P.y)), fr = beyond ? 0.0 : fwidth(sp.r);
  RM r = romeRM(); r.alb = SRGB(vec3(0.42,0.36,0.28)); romeTerrainOcc = 0.5;                                          // under a roof (sky 0): the housing covers it
  if (sp.a >= 0.03) r = romeGround(P, wn, y, sp, fr, aaf, beyond);
  return r;
}
//LAND_END
#endif
`;
