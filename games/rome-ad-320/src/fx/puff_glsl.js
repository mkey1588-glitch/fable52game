// Puffs: smoke, steam, dust, flour, mist. Soft where they meet the scene, shaded as rounded volumes by the sun
// (only above the local shadow line), the sky and the ground, eroded at the edges as they age.
import { FRAME_GLSL } from '../render/frame.js';
import { vertHead, fragHead, PARTICLE_GLSL } from './glsl.js';

const VARY = /* glsl */`
varying vec2 vQ;             // corner, -1..1
varying vec4 vP;             // opacity, radius (m), view depth of the centre, edge erosion
varying vec4 vN;             // noise offset, cos and sin of the puff's rotation
varying vec4 vAlb;           // albedo, sunlit fraction
varying vec4 vGlow;          // own light, forward scattering
`;

export const puffVert = (vatmos) => vertHead(vatmos) + PARTICLE_GLSL + VARY + /* glsl */`
void main(){
  float age = uFxT - aP0.w, a = age / max(aV0.w, 1e-3);
  if (age < 0.0 || a >= 1.0) { gl_Position = FX_DEAD; return; }
  int kind = int(aK.x + 0.5);
  vec4 k0 = fxK(0, kind), k1 = fxK(1, kind), k2 = fxK(2, kind), k3 = fxK(3, kind), k4 = fxK(4, kind), k5 = fxK(5, kind);
  float seed = aW.w, sc = aW.z;
  vec3 c = fxMove(aP0.xyz, aV0.xyz, aW.xy, age, k0.x, k0.y, k0.z);
  c += fxTurb(c * k3.x + seed * 2.0, uFxT * k3.y + seed * 3.0) * (k0.w * sc * pow(a, k5.w));
  float r0 = k1.x, r1 = mix(k1.x, k1.y, pow(a, k1.z)), rad = r1 * sc;
  float al = smoothstep(0.0, k2.x, a) * pow(1.0 - smoothstep(k2.y, 1.0, a), k2.z) * k2.w * aC.a * pow(r0 / r1, k5.z);
  vec4 mv = viewMatrix * vec4(c, 1.0);
  al *= smoothstep(0.08, 0.3 + rad * 1.5, -mv.z) * (1.0 - smoothstep(0.16, 0.42, rad / max(-mv.z, 0.01)));   // never wall the camera in, nor fill the screen
  if (al < 0.012) { gl_Position = FX_DEAD; return; }
  fxAtmos(c);
  float ang = seed * 40.0 + age * k1.w * (fract(seed * 7.3) * 2.0 - 1.0);
  vQ = position.xy; vP = vec4(al, rad, -mv.z, mix(k3.z, k3.w, a));
  vN = vec4(fract(seed * vec2(13.7, 5.3)), cos(ang), sin(ang));
  vAlb = vec4(aC.rgb, smoothstep(aK.z - 0.8, aK.z + 1.2, c.y));
  vGlow = vec4(k4.rgb * aK.y * exp(-age / max(k4.w, 0.01)), k5.y);
  vec2 vv = (viewMatrix * vec4(fxVel(aV0.xyz, aW.xy, age, k0.x, k0.y, k0.z), 0.0)).xy; float sp = length(vv), st = fxK(6, kind).x;
  vec2 ax = sp > 1e-3 ? vv / sp : vec2(0.0, 1.0);                     // drawn out along its motion: threads and streamers join up
  mv.xy += ax * (position.y * (rad + sp * st)) + vec2(ax.y, -ax.x) * (position.x * rad);
  gl_Position = projectionMatrix * mv;
}`;

export const puffFrag = (vatmos) => fragHead(vatmos) + FRAME_GLSL + VARY + /* glsl */`
void main(){
  float r2 = dot(vQ, vQ); if (r2 >= 1.0) discard;
  float er = vP.w;
  vec2 q = vec2(vQ.x * vN.z - vQ.y * vN.w, vQ.x * vN.w + vQ.y * vN.z);
  vec4 n = texture2D(uFxNoise, q * 0.3 + vN.xy);
  float nz = n.a * 0.6 + n.b * 0.4, h = sqrt(1.0 - r2);
  float d = clamp((h * (1.0 + er) - er * 1.6 * (1.0 - nz)) * 1.6, 0.0, 1.0);   // a ball of vapour, eaten away where the noise is thin
  d = d * d * (3.0 - 2.0 * d);
  float alpha = d * vP.x;
  float sz = romeSceneZ(gl_FragCoord.xy / uRes);
  alpha *= clamp((sz - vP.z + h * vP.y * 0.5) / (vP.y * 0.7 + 0.02), 0.0, 1.0);    // soft against whatever stands behind or inside
  if (alpha < 0.002) discard;
  vec3 N = normalize(vec3(vQ * 0.9 + (n.rg - 0.5) * 1.4, h + 0.25));
  float dif = clamp(dot(N, uFxSunV) * 0.55 + 0.45, 0.0, 1.0), up = dot(N, uFxUpV);
  float fwd = pow(clamp(-uFxSunV.z, 0.0, 1.0), 3.0) * (1.3 - d) * vGlow.a;        // looking towards the light through the puff
  float sc = min(vGlow.a, 1.0);                                                    // thin stuff is lit all through, thick smoke has a dark side
  vec3 light = uSunCol * (0.318 * fxShade() * vAlb.a) * (dif * dif * 0.85 * (1.0 - 0.7 * sc) + 0.15 + 0.55 * sc + fwd) + mix(uFxGnd, uFxSky, up * 0.5 + 0.5);
  light *= 0.6 + 0.4 * smoothstep(0.15, 0.75, nz);                                  // folds hold less light
  vec3 col = fxFog(vAlb.rgb * light + vGlow.rgb * d * (1.0 - up));                 // glow: lit from the fire below
  gl_FragColor = vec4(col * alpha, alpha);
}`;
