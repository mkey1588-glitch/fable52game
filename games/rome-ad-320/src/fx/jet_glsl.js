// Water leaving a spout: a ribbon along the parabola of its fall, turned to the visitor. A clear rod at first
// (the scene shows through it bent, its edges mirror the sky, the sun glints along it), thinning as it speeds
// up, then breaking into beads that travel with the flow.
// aJ0 = spout position, radius (m); aJ1 = velocity at the spout, time of flight (s); aJ2 = (seed, strength, shadow line y, -)
import { FRAME_GLSL } from '../render/frame.js';
import { vertHead, fragHead } from './glsl.js';

const VARY = /* glsl */`
varying vec4 vU;             // across -1..1, seconds since this water left the spout, break-up 0..1, strength
varying vec4 vS;             // ribbon side in view space (xy), seed, sunlit
`;
export const jetVert = (vatmos) => vertHead(vatmos) + VARY + /* glsl */`
attribute vec4 aJ0, aJ1, aJ2;
void main(){
  float t = position.y * aJ1.w;
  vec3 v = aJ1.xyz + vec3(0.0, -9.81 * t, 0.0), c = aJ0.xyz + aJ1.xyz * t + vec3(0.0, -4.905 * t * t, 0.0);
  vec3 toCam = normalize(cameraPosition - c), side = normalize(cross(v, toCam));
  float brk = smoothstep(0.4, 1.0, position.y) , rad = aJ0.w * sqrt(length(aJ1.xyz) / length(v)) * (1.0 + 0.9 * brk);
  rad = max(rad, 0.0012 * distance(cameraPosition, c));                 // never thinner than about a pixel
  c += side * (position.x * rad);
  fxAtmos(c);
  vU = vec4(position.x, t, brk, aJ2.y * min(1.0, aJ0.w / rad * (1.0 + 0.9 * brk)));
  vS = vec4(normalize((viewMatrix * vec4(side, 0.0)).xy), aJ2.x, smoothstep(aJ2.z - 0.8, aJ2.z + 1.2, c.y));
  gl_Position = projectionMatrix * viewMatrix * vec4(c, 1.0);
}`;

export const jetFrag = (vatmos) => fragHead(vatmos) + FRAME_GLSL + VARY + /* glsl */`
void main(){
  float u = vU.x, brk = vU.z, nz = sqrt(max(0.0, 1.0 - u * u));
  float tau = uFxT - vU.y;                                              // the pattern is carried down with the water
  float n = texture2D(uFxNoise, vec2(u * 0.06 + vS.z * 5.0, tau * 5.0)).a;
  float bead = smoothstep(brk * 0.62 - 0.12, brk * 0.62 + 0.14, n);
  float alpha = bead * (1.0 - smoothstep(0.7, 1.0, abs(u))) * vU.w;
  if (alpha < 0.01) discard;
  vec2 suv = gl_FragCoord.xy / uRes;
  vec3 bg = romeSceneColor(suv - vS.xy * (u * 0.014));                  // seen through a rod of water: bent
  vec3 N = vec3(vS.xy * u, nz), H = normalize(uFxSunV + vec3(0.0, 0.0, 1.0));
  float fres = 0.05 + 0.95 * pow(1.0 - nz, 2.5);
  vec3 sun = uSunCol * (fxShade() * vS.w);
  vec3 col = mix(bg * vec3(0.92, 0.96, 0.98), uFxSky * 1.0 + sun * 0.04, fres);
  col += sun * (pow(max(dot(N, H), 0.0), 90.0) * 0.5 + 0.02 * (1.0 + sin(tau * 40.0 + u * 3.0)) * nz);
  col = mix(col, (sun * 0.33 + uFxSky) * 0.95, brk * 0.65 * n);          // broken water is white
  gl_FragColor = vec4(fxFog(col) * alpha, alpha);
}`;
