// Surface shader, composition: how a material sample (RM) becomes the lit surface - relief, wetness and
// puddles, light through leaves and cloth, light thrown up by sunlit ground, the insides of shells.
// (The ground itself is sampled by world/terrain_glsl.js: RM romeTerrain(vec2 worldXZ, vec3 worldNormal, float y).)
// Included by materials.js after glsl_a/glsl_b. (Owner: surface materials.)
//
// Contract with materials.js:
//   GLSL_SURFACE_PARS  functions (may use everything in glsl_a/glsl_b, the varyings and the common uniforms)
//   GLSL_SURFACE_MAIN  statements placed after three's <normal_fragment_maps>. They must declare
//                      `float romeAO` (ambient factor, applied to indirect light afterwards) and
//                      `float romeAlpha` (coverage: 1 opaque; cut-out materials return less), and write
//                      diffuseColor.rgb, roughnessFactor, metalnessFactor, normal, totalEmissiveRadiance.
//   MAT_U              extra uniforms { name: { value } } this file needs; they are added to the shared set.
import { noiseTexture } from './glsl_noise.js';
import { glyphTexture } from './glsl_glyph.js';

export const MAT_U = { uMatN: { value: noiseTexture() }, uMatG: { value: glyphTexture() } };

export const GLSL_SURFACE_PARS = /* glsl */`
vec3 romeBump(vec3 sp, vec3 n, float dhx, float dhy, float fd){
  vec3 dpdx = dFdx(sp), dpdy = dFdy(sp);
  vec3 r1 = cross(dpdy, n), r2 = cross(n, dpdx);
  float det = dot(dpdx, r1) * fd;
  vec3 g = sign(det) * (dhx * r1 + dhy * r2);
  return normalize(abs(det) * n - g);
}
// Rain rings in standing water.
float romeRipple(vec2 p, float t){
  vec2 c = floor(p); vec2 f = fract(p) - 0.5; float s = 0.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    ivec2 cc = ivec2(c) + ivec2(i, j); float h = hI(cc); vec2 o = vec2(hI(cc + 31), hI(cc + 67)) - 0.5;
    float ph = fract(t*0.9 + h); float d = length(f - vec2(float(i), float(j)) - o*0.8);
    s += sin((d - ph*0.7)*52.0) * smoothstep(0.7, 0.0, d) * (1.0 - ph) * smoothstep(0.0, 0.08, ph) * step(abs(d - ph*0.7), 0.09);
  }
  return s;
}
`;

export const GLSL_SURFACE_MAIN = /* glsl */`
int romeId = int(vMat + 0.5);
bool romeBack = !gl_FrontFacing;
rmDx = dFdx(vUvM); rmDy = dFdy(vUvM);
#ifdef ROME_TERRAIN
rmExp = 1.0; rmMoss = 0.35; rmThru = vec3(0.0); wxK = 0.0;
RM rm = romeTerrain(vUvM, vWNrm, vWPos.y);
#else
RM rm = romeSurface(romeId, vUvM, vTint, vAO, romeBack);
#endif
bool romeMetal = romeId == 9 || romeId == 18 || romeId == 20 || romeId == 47 || romeId == 48;
float romeAO = romeMetal ? 1.0 : mix(0.22, 1.0, vAO);
if (romeBack) romeAO *= 0.6;                                         // inside a shell: only what comes in through the openings
#ifdef ROME_TERRAIN
romeAO *= romeTerrainOcc;
#endif
float romeAlpha = rm.alpha;
{
  vec3 nW = romeBack ? -vWNrm : vWNrm;
  float upn = clamp(nW.y, 0.0, 1.0);
  float open = romeBack ? 0.0 : smoothstep(0.45, 0.8, romeMetal ? 1.0 : vAO);        // does rain reach this surface
  float hh = rm.h;
  rmDx = vec2(length(dFdx(vViewPosition)), 0.0); rmDy = vec2(0.0, length(dFdy(vViewPosition)));   // from here on noise is looked up in world metres
  if (uWet > 0.004 && open > 0.0) {
    vec4 wn = nz(vWPos.xz + vWPos.y*0.37, 7.0);
    // ---- wet: rain soaks in unevenly, low and porous places stay dark longest as it dries ----
    float soak = clamp(uWet*1.6 - (1.0 - uRain)*(0.25 + 0.6*wn.g + rm.h*12.0)*(1.3 - rm.por*0.6), 0.0, 1.0);
    float wet = soak * open * (0.25 + 0.75*upn + 0.35*wn.a*(1.0 - upn));            // walls catch it in runs and on the weather side
    // ---- puddles: water stands in the hollows of level ground ----
    float flat_ = smoothstep(0.955, 0.998, upn);
    float hollow = vn(vWPos.xz*0.45 + 3.0)*0.75 + wn.g*0.25 - rm.h*9.0;
    float pud = flat_ * open * smoothstep(0.66 - 0.42*uWet, 0.70 - 0.36*uWet, hollow) * step(0.02, uWet);
    if (romeId == 15 || romeId == 60) { pud = 0.0; wet = 0.0; }
  if (romeId == 44) pud = 0.0;                                           // standing corn (straw) holds no puddles
    float damp = clamp(wet*rm.por + pud*0.6, 0.0, 1.0);
    rm.alb *= mix(vec3(1.0), vec3(0.50, 0.49, 0.47), damp);                           // wet stone and earth darken and deepen
    rm.rough = mix(rm.rough, 0.07 + 0.3*rm.por, wet*0.92);
    if (wet > 0.01 && uRain > 0.01) {
      if (upn > 0.05 && flat_ < 0.5) {                                              // sheets and rivulets running downhill, fastest in the joints
        vec2 dn = normalize(nW.xz + 1e-5); float al = dot(vWPos.xz, dn), ac = dot(vWPos.xz, vec2(-dn.y, dn.x));
        hh += (vn(vec2(ac*5.0, al*0.8 - uTime*2.4)) + 0.6*vn(vec2(ac*17.0, al*1.5 - uTime*3.6))*smoothstep(0.004, -0.004, rm.h)) * 0.002 * uRain;
      } else if (upn <= 0.05) {                                                      // runs down walls
        float ac = dot(vWPos.xz, vec2(nW.z, -nW.x));
        float run = nz2(vec2(ac, vWPos.y + uTime*0.35), vec2(0.6, 2.6)).a * smoothstep(0.3, 0.6, wn.g);
        hh += run*0.0015*uRain; rm.rough = mix(rm.rough, 0.06, run*wet*0.7);
      } else hh += (nz(vWPos.xz + uTime*vec2(0.11, 0.07), 0.35).g - 0.5) * 0.0012 * uRain * flat_;   // rain dancing on the film
    }
    if (pud > 0.001) {
      float rp = uRain > 0.01 ? romeRipple(vWPos.xz*2.2, uTime) * uRain * 0.0035 : 0.0;
      float wind = (nz(vWPos.xz*vec2(1.0, 0.6) + uTime*vec2(0.21, 0.13), 1.7).g - 0.5) * 0.0007;     // a breath of wind on it
      hh = mix(hh, rp + wind, pud); rm.rough = mix(rm.rough, 0.025, pud); rm.metal = mix(rm.metal, 0.0, pud);
      rm.alb *= mix(1.0, 0.72, pud);                                                 // the bottom seen through the water
    }
  }
  diffuseColor.rgb = rm.alb; roughnessFactor = clamp(rm.rough, 0.025, 1.0); metalnessFactor = rm.metal;
  normal = romeBump(-vViewPosition, normal, dFdx(hh)*uBump, dFdy(hh)*uBump, faceDirection);
  // ---- thin leaves and cloth with the sun behind them: lit through, in their own colour ----
  if (rmThru.r + rmThru.g + rmThru.b > 0.0) {
    vec3 sv = (viewMatrix * vec4(uSunDir, 0.0)).xyz;
    if (dot(normal, sv) < 0.0) { normal = -normal; diffuseColor.rgb = rmThru; roughnessFactor = 1.0; }
  }
  // ---- light thrown up by sunlit ground on soffits, vaults and the shaded sides of things ----
  {
    float under = 0.5 - 0.5*nW.y, ao = romeMetal ? 1.0 : vAO;
    float reach = smoothstep(0.15, 0.5, ao) * mix(1.0, 0.45, smoothstep(0.7, 1.0, ao)) * (romeBack ? 0.5 : 1.0);
    vec3 sunE = uSunCol * max(uSunDir.y, 0.0) * (1.0 - uNight) * romeCloudShade(vWPos) * (1.0 - 0.45*uWet);
    totalEmissiveRadiance += rm.alb * (1.0 - rm.metal) * vec3(0.30, 0.245, 0.17) * sunE * (under*under*reach*0.16);
  }
  totalEmissiveRadiance += rm.emis;
  if (uDebug > 0.5) { totalEmissiveRadiance = uDebug > 1.5 ? vec3(-rm.h*100.0, rm.h*100.0, max(fwidth(vUvM.x), fwidth(vUvM.y))*5.0) : rm.alb; diffuseColor.rgb = vec3(0.0); roughnessFactor = 1.0; metalnessFactor = 0.0; }
}
`;
