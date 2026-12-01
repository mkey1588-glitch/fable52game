// Rain at the ground: the little crowns and rings where drops strike. No CPU side: every instance picks a new
// place around the visitor a couple of times a second, looks up in the depth buffer what surface is seen there,
// and sits on it - paving, steps, roofs, a cart - provided it faces the sky and no roof of the plan is above it.
// aS = (three random numbers, layer: 0 near and dense, 1 farther and sparse)
import { FRAME_GLSL } from '../render/frame.js';
import { vertHead, fragHead } from './glsl.js';

const VARY = /* glsl */`
varying vec2 vQ; varying vec4 vP;        // corner; age 0..1, how flat the ring is seen, opacity, seed
varying vec3 vLight;
`;
export const rainVert = (vatmos) => vertHead(vatmos) + FRAME_GLSL + VARY + /* glsl */`
attribute vec4 aS;
uniform vec4 uFxRain;                     // guessed ground level, rain 0..1, look direction x, z
uniform sampler2D uFxRoof; uniform vec4 uFxRoofO;   // roof heights around the visitor: origin x, z, 1 / size, -
float h11(float p){ p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
void main(){
  gl_Position = FX_DEAD_R;
  float box = aS.w < 0.5 ? 10.0 : 34.0, per = 0.42 + 0.3 * aS.z;
  float cyc = uFxT / per + aS.x * 31.0, k = floor(cyc), pn = fract(cyc) * per / 0.2;         // each splash lasts a fifth of a second
  if (pn >= 1.0 || h11(k * 7.13 + aS.y * 71.0) > uFxRain.y) return;
  vec2 h2 = vec2(h11(k * 3.7 + aS.x * 977.0), h11(k * 5.3 + aS.y * 731.0));
  vec2 cen = cameraPosition.xz + uFxRain.zw * (box * 0.36), xz = mod(h2 * box - cen, box) - box * 0.5 + cen;
  vec4 clip = uProj * (uView * vec4(xz.x, uFxRain.x, xz.y, 1.0));
  if (clip.w < 0.3 || abs(clip.x) > clip.w || abs(clip.y) > clip.w) return;
  vec2 uv = clip.xy / clip.w * 0.5 + 0.5, px = 2.5 / uRes;
  vec3 w0 = romeSceneWorld(uv), w1 = romeSceneWorld(uv + vec2(px.x, 0.0)), w2 = romeSceneWorld(uv + vec2(0.0, px.y));
  vec3 toCam = cameraPosition - w0; float dist = length(toCam);
  if (dist > 46.0 || abs(normalize(cross(w1 - w0, w2 - w0)).y) < 0.8) return;                // walls take no splashes
  vec2 ruv = (w0.xz - uFxRoofO.xy) * uFxRoofO.z;
  if (ruv.x > 0.0 && ruv.x < 1.0 && ruv.y > 0.0 && ruv.y < 1.0 && w0.y < texture2D(uFxRoof, ruv).r - 0.8) return;   // under a roof
  float rad = (0.035 + 0.035 * aS.z) * (0.45 + 0.55 * sqrt(pn)), al = (1.0 - pn * pn) * (1.0 - smoothstep(30.0, 46.0, dist));
  float pxr = rad * uRes.y * 0.5 * uProj[1][1] / dist; if (pxr < 1.0) { al *= pxr; rad /= pxr; }
  fxAtmos(w0);
  #ifdef FX_VATMOS
  float shade = vShade;
  #else
  float shade = 1.0;
  #endif
  vLight = uSunCol * (0.25 * shade) + uFxSky * 1.3;
  vQ = position.xy; vP = vec4(pn, max(0.16, abs(toCam.y) / dist), al, aS.x);
  vec4 mv = uView * vec4(w0 + toCam / dist * (0.02 + 0.01 * dist), 1.0);
  mv.xy += position.xy * rad + vec2(0.0, rad * 0.45);
  gl_Position = uProj * mv;
}`.replace(/FX_DEAD_R/g, 'vec4(2.0, 2.0, 2.0, 1.0)');

export const rainFrag = (vatmos) => fragHead(vatmos) + VARY + /* glsl */`
void main(){
  float pn = vP.x, y = vQ.y + 0.45;                                                           // y = 0 at the surface
  float e = length(vec2(vQ.x, y / vP.y)), rr = 0.35 + 0.6 * pn;
  float ring = (1.0 - smoothstep(0.0, 0.14, abs(e - rr))) * (1.0 - pn);                       // the ring running out, seen flat
  float hgt = 1.3 * sin(pn * 3.1416) * (0.6 + 0.4 * fract(vP.w * 17.0));
  float jet = (1.0 - smoothstep(0.03, 0.13, abs(vQ.x))) * step(0.0, y) * (1.0 - smoothstep(hgt * 0.6, hgt, y));   // the rebound in the middle
  float a = max(ring * 0.55, jet * 0.8) * vP.z;
  if (a < 0.01) discard;
  gl_FragColor = vec4(fxFog(vLight) * a, a * 0.5);
}`;
