// River shader: assembly and main(). The ribbon is drawn a little above the water (uWLift) so that the same
// pass can darken the wet band on banks, quays and piers; the water itself is the plane y = 0 found along the
// view ray. Everything behind comes from the resolved frame (FRAME.tColor / tDepth).
import { ROME_COMMON_GLSL } from '../render/materials.js';
import { FOG_GLSL } from '../render/fog.js';
import { CLOUD_GLSL } from '../render/cloudshade.js';
import { WATER_ENV_GLSL, WATER_BODY_GLSL, WATER_DEPTH_GLSL } from './water_glsl_env.js';
import { WATER_SSR_GLSL } from './water_glsl_ssr.js';
import { WATER_SURF_GLSL } from './water_glsl_surf.js';
import { WATER_SHADOW_GLSL } from './water_glsl_shadow.js';
import { WATER_FOAM_GLSL } from './water_glsl_foam.js';
import { WATER_WAKE_GLSL } from './water_glsl_wake.js';

export const WATER_VERT = /* glsl */`
attribute vec2 aFlow, aDir, aLat;
uniform float uWLift; uniform vec3 uFogCol;
varying vec3 vW; varying vec4 vFlow; varying vec2 vDir;       // vFlow: across -1..1, along m, half-width m, metres from the centreline
varying vec3 vAmb;                                             // skylight falling on the water
${WATER_ENV_GLSL}
void main(){
  vec3 p = position; p.y = uWLift; vW = p; vFlow = vec4(aFlow, aLat); vDir = aDir; vAmb = wSky(vec3(0.0, 1.0, 0.0), 6.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;

const HEAD = /* glsl */`
precision highp float;
varying vec3 vW; varying vec4 vFlow; varying vec2 vDir; varying vec3 vAmb;
uniform float uWLift; uniform mat4 uWVP; uniform vec4 uWK; uniform vec3 uWUp; uniform vec4 uBoats[8]; uniform vec2 uWBoatD[8];
`;

const MAIN = /* glsl */`
// sun or moon glitter: GGX lobe of the slope variance below the pixel
float wGlint(vec3 n, vec3 v, vec3 l, float a2){
  vec3 h = normalize(v + l); float nh = max(dot(n, h), 0.0), nv = max(dot(n, v), 0.02), nl = max(dot(n, l), 0.0);
  float d = nh * nh * (a2 - 1.0) + 1.0, D = a2 / (3.14159 * d * d);
  float vis = 0.5 / (nl * sqrt(nv * nv * (1.0 - a2) + a2) + nv * sqrt(nl * nl * (1.0 - a2) + a2) + 1e-4);
  float F = 0.02 + 0.98 * pow(1.0 - max(dot(v, h), 0.0), 5.0);
  return min(D * vis * F * nl, 40.0);
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec3 ray = vW - cameraPosition;                    // camera + ray * t; t = 1 on the ribbon
  float t0 = uWLift > 0.0 ? cameraPosition.y / (cameraPosition.y - uWLift) : 1.0;   // the water plane
  vec3 P = cameraPosition + ray * t0, V = normalize(ray);
  float dFrag = 1.0 / gl_FragCoord.w, d0 = dFrag * t0;
  float px = d0 * uWK.y / max(-V.y, 0.04);           // metres of water under one pixel
  WSurf S = wSurface(P.xz, vFlow, normalize(vDir), px);
  vec2 hull = wBoats(P.xz, S.slope); S.slope += wRain(P.xz, px);
  if (cameraPosition.y < 0.0) {                      // seen from below: silt, a little light from above
    float up = max(V.y, 0.0), fogU = 1.0 - exp(-d0 * 1.6);
    vec3 lit = uSunCol * max(uSunDir.y, 0.0) * 0.318 + vAmb;
    gl_FragColor = vec4(W_BODY * lit * mix(1.6 + 2.5 * up * up, 0.9, fogU), 1.0); return;
  }
#ifdef W_NOFRAME                                     // the frame cannot be read (no multisampling): deep water, sky only
  float tS = 1e6; vec3 scene = vec3(0.0);
#else
  float raw = wRaw(uv);
  float tS = raw > 0.0 ? wLin(raw) / dFrag : 1e6;    // the opaque scene along this ray
  vec3 scene = textureLod(tColor, uv, 0.0).rgb;
#endif
  float sy = cameraPosition.y + ray.y * tS;          // height of the scene point
  float lap = 0.014 * sin(uTime * 1.7 + P.x * 0.9 + P.z * 0.6) + 0.008 * S.n.z;   // the water's edge breathes
  if (tS < t0 && sy > lap && sy < uWLift + 0.15) {   // bank, wall or hull just above the water: wet and dark
    float wet = 1.0 - clamp((sy - lap) / max(uWLift, 1e-3), 0.0, 1.0); wet *= wet;
    gl_FragColor = vec4(scene * mix(1.0, 0.52, wet), 1.0); return;
  }
  bool sil = tS < t0 && sy > lap;                    // the frame holds something nearer here: an edge in front of the water
  float depth = sil ? 9.0 : max(lap - sy, 0.0);      // water under the surface, metres
  vec3 n = normalize(vec3(-S.slope.x, 1.0, -S.slope.y));
  float cosI = max(dot(n, -V), 0.0), cosT = sqrt(1.0 - 0.5625 * (1.0 - cosI * cosI));
  float path = depth / cosT;
  vec3 T = exp(-W_SIGMA * (path + depth)), Ts = exp(-W_SIGMA * path);
  float shade = romeCloudShade(P) * wShadow(P);
  vec3 sunE = uSunCol * max(uSunDir.y, 0.0) * 0.318 * shade;
  vec3 amb = vAmb;
  vec3 body = mix(W_BODY_BANK, W_BODY_DEEP, smoothstep(0.1, 1.0, S.speed));        // the channel reads darker than the shoals
  body *= 1.0 + 0.05 * S.n.x + 0.03 * S.n.y + 0.12 * S.turb;                       // silt in streaks, stirred up in the eddies
  vec3 col = scene * 0.52 * T + body * (sunE + amb) * (1.0 - Ts);
  vec2 fo = wFoam(S, depth, hull.y); fo.x = max(fo.x, hull.x * smoothstep(-0.6, 0.8, S.n.z) * 0.8);
  vec3 R = reflect(V, n); R.y = abs(R.y) + 0.01;
  float F = (0.02 + 0.98 * pow(1.0 - cosI, 5.0)) * (sil ? 0.3 : 1.0);   // what is mirrored behind an edge cannot be known: keep it quiet
  float a2 = max(2.0 * S.rough, 0.00016), blur = clamp(uWEnvP.z + 2.0 * log2(1.16 * pow(a2, 0.25)), 0.0, 4.0);
  vec3 refl = min(wSky(R, blur), vec3(6.0));
  float edge = smoothstep(0.0, 0.05, depth);
#ifndef W_NOFRAME
  if (uWK.x > 0.0 && F * edge > 0.03 && !sil) {
    float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    vec4 hit = wSSR(R, uv, d0, jit); refl = mix(refl, hit.rgb, hit.a * uWK.x);
  }
#endif
  float gloss = (1.0 - 0.85 * fo.x) * (1.0 - 0.6 * fo.y) * (1.0 - 0.25 * uRain);
  col = mix(col, refl, F * edge * gloss);
  float glint = wGlint(n, -V, uSunDir, a2) * edge * gloss * shade;
  if (glint > 0.004) glint *= 0.35 + 1.3 * smoothstep(-0.2, 1.6, textureLod(uWRip, P.xz * 0.83 + uTime * vec2(0.21, 0.13), 0.0).r);   // the path is made of sparks
  col += uSunCol * glint;
  col = mix(col, vec3(0.25, 0.22, 0.14) * (sunE + amb), fo.y * 0.38);
  col = mix(col, vec3(0.46, 0.43, 0.35) * (sunE + amb), fo.x * 0.55);
  col = romeFog(col, P, cameraPosition);
  gl_FragColor = vec4(col, 1.0);
}`;

export const WATER_FRAG = HEAD + WATER_DEPTH_GLSL + ROME_COMMON_GLSL + FOG_GLSL + CLOUD_GLSL + WATER_BODY_GLSL + WATER_ENV_GLSL + '#ifndef W_NOFRAME\n' + WATER_SSR_GLSL + '#endif\n' + WATER_SURF_GLSL + WATER_SHADOW_GLSL + WATER_FOAM_GLSL + WATER_WAKE_GLSL + MAIN;
