// Rings: things that lie flat on a surface where water lands - ripples (light and dark concentric lines, so
// they read on any water whoever draws it), foam, the crown of a drop on stone.
import { vertHead, fragHead, PARTICLE_GLSL } from './glsl.js';

const VARY = /* glsl */`
varying vec2 vQ; varying vec4 vP;        // corner; opacity, style, age 0..1, seed
varying vec3 vLight;                     // light on a white surface here
`;
export const ringVert = (vatmos) => vertHead(vatmos) + PARTICLE_GLSL + VARY + /* glsl */`
void main(){
  float age = uFxT - aP0.w, a = age / max(aV0.w, 1e-3);
  if (age < 0.0 || a >= 1.0) { gl_Position = FX_DEAD; return; }
  int kind = int(aK.x + 0.5);
  vec4 k1 = fxK(1, kind), k2 = fxK(2, kind), k5 = fxK(5, kind);
  float rad = mix(k1.x, k1.y, pow(a, k1.z)) * aW.z;
  float al = smoothstep(0.0, k2.x, a) * pow(1.0 - smoothstep(k2.y, 1.0, a), k2.z) * k2.w * aC.a;
  vec3 c = aP0.xyz + vec3(position.x, 0.0, position.y) * rad;
  vec3 toCam = cameraPosition - c; float dist = length(toCam);
  al *= 1.0 - smoothstep(40.0, 90.0, dist);
  if (al < 0.01) { gl_Position = FX_DEAD; return; }
  fxAtmos(c);
  #ifdef FX_VATMOS
  float shade = vShade;
  #else
  float shade = 1.0;
  #endif
  vLight = uSunCol * (0.318 * shade * smoothstep(aK.z - 0.8, aK.z + 1.2, c.y + 0.5)) + uFxSky;
  vQ = position.xy; vP = vec4(al, k5.x, a, aW.w);
  c += toCam / dist * (0.012 + 0.004 * dist);                      // sit just proud of the surface
  gl_Position = projectionMatrix * viewMatrix * vec4(c, 1.0);
}`;

export const ringFrag = (vatmos) => fragHead(vatmos) + VARY + /* glsl */`
void main(){
  float r = length(vQ); if (r >= 1.0) discard;
  float st = vP.y; vec3 add = vec3(0.0); float cover = 0.0;
  if (st < 0.5) {                                                  // ripple: a short train of waves behind the front
    float env = (1.0 - smoothstep(0.92, 1.0, r)) * smoothstep(0.35 + 0.3 * vP.z, 0.92, r), w = sin((r - 0.92) * (16.0 + 14.0 * vP.z));
    float hi = max(w, 0.0); hi *= hi * hi;
    add = (uFxSky * 0.9 + vLight * 0.25) * hi * env * 0.3; cover = max(-w, 0.0) * env * 0.22;
  } else if (st < 1.5) {                                           // foam: broken white
    float n = texture2D(uFxNoise, vQ * 0.7 + vP.w * 7.0).a;
    cover = (1.0 - smoothstep(0.5, 1.0, r)) * smoothstep(0.42, 0.62, n + (1.0 - r) * 0.35) * 0.85;
    add = vLight * 0.8 * cover;
  } else {                                                         // crown: a thin bright ring
    cover = (1.0 - smoothstep(0.0, 0.22, abs(r - 0.76))) * 0.7; add = vLight * 0.7 * cover;
  }
  float al = vP.x;
  if ((cover + add.g) * al < 0.003) discard;
  gl_FragColor = vec4(fxFog(add / max(cover, 1e-3)) * cover * al, cover * al);
  if (st < 0.5) gl_FragColor = vec4(fxFogT(add) * al, cover * al);
}`;
