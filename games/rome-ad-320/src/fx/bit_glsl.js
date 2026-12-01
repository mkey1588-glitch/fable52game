// Bits: sparks, embers, water drops, sand grains, chips, leaves, feathers, flies, midges, fireflies. Small quads,
// stretched along their motion or tumbling, lit or glowing; never thinner than a pixel (they fade instead).
import { vertHead, fragHead, PARTICLE_GLSL } from './glsl.js';

const VARY = /* glsl */`
varying vec2 vQ; varying vec4 vCol;      // corner; colour and opacity
varying vec2 vSt;                        // style, 1 = blended / 0 = added (light)
`;
export const bitVert = (vatmos) => vertHead(vatmos) + PARTICLE_GLSL + VARY + /* glsl */`
uniform vec2 uRes;
void main(){
  float age = uFxT - aP0.w, a = age / max(aV0.w, 1e-3);
  if (age < 0.0 || a >= 1.0) { gl_Position = FX_DEAD; return; }
  int kind = int(aK.x + 0.5);
  vec4 k0 = fxK(0, kind), k1 = fxK(1, kind), k2 = fxK(2, kind), k3 = fxK(3, kind), k4 = fxK(4, kind), k5 = fxK(5, kind);
  float seed = aW.w, style = k5.x;
  vec3 c, vel = vec3(0.0);
  if (style > 6.5) {                                               // swarm: aV0 = (radius across, radius up, tempo)
    float t = uFxT * aV0.z + seed * 60.0; vec3 f = 1.0 + fract(seed * vec3(17.3, 31.7, 47.1)) * 1.7;
    c = aP0.xyz + vec3(aV0.x * sin(t * f.x + 2.0 * sin(t * 0.37 * f.z)), aV0.y * sin(t * f.y * 0.8 + seed * 9.0), aV0.x * sin(t * f.z + 2.0 * sin(t * 0.29 * f.x) + 1.7));
  } else {
    c = fxMove(aP0.xyz, aV0.xyz, aW.xy, age, k0.x, k0.y, k0.z);
    vel = fxVel(aV0.xyz, aW.xy, age, k0.x, k0.y, k0.z);
    if (k0.w > 0.0) c += fxTurb(c * k3.x + seed * 20.0, uFxT * k3.y + seed * 30.0) * (k0.w * min(1.0, age * 1.5));
  }
  float rad = mix(k1.x, k1.y, pow(a, k1.z)) * aW.z;
  float al = smoothstep(0.0, k2.x + 1e-4, a) * pow(1.0 - smoothstep(k2.y, 1.0, a), k2.z) * k2.w * aC.a;
  vec4 mv = viewMatrix * vec4(c, 1.0); float vz = -mv.z;
  if (vz < 0.06) { gl_Position = FX_DEAD; return; }
  float px = rad * uRes.y * 0.5 * projectionMatrix[1][1] / vz;     // radius in pixels
  if (px < 0.75) { al *= px / 0.75; rad *= 0.75 / px; }
  if (al < 0.01) { gl_Position = FX_DEAD; return; }
  vec2 ax = vec2(0.0, 1.0); float len = rad, wid = rad;
  if (k5.w > 0.0) {                                                // streak along the motion
    vec2 vv = (viewMatrix * vec4(vel, 0.0)).xy; float sp = length(vv);
    if (sp > 1e-3) { ax = vv / sp; len = max(rad, sp * k5.w * 0.5); }
  } else if (style > 3.5 && style < 6.5) {                         // tumbling flake
    float ang = seed * 40.0 + age * k1.w * (0.6 + 0.8 * fract(seed * 7.3)); ax = vec2(sin(ang), cos(ang));
    wid = rad * (0.2 + 0.8 * abs(cos(age * k1.w * 0.8 + seed * 9.0))) * (style > 4.5 ? 0.55 : 0.8);
  }
  fxAtmos(c);
  float lit = smoothstep(aK.z - 0.8, aK.z + 1.2, c.y), fl = 0.75 + 0.25 * sin(age * 31.0 + seed * 50.0);
  vec3 col;
  if (style < 1.5) { col = k4.rgb * aC.rgb * mix(1.0, 0.12, pow(a, 0.7)) * vec3(1.0, 1.0 - 0.55 * a, 1.0 - 0.85 * a) * fl; vSt = vec2(style, 0.0); }
  else if (style > 8.5) { float fsh = pow(max(0.0, sin(uFxT * (4.4 + 1.5 * fract(seed * 3.1)) + seed * 40.0)), 5.0); col = k4.rgb * aC.rgb * (0.004 + fsh); vSt = vec2(style, 0.0); }
  else {
    #ifdef FX_VATMOS
    float shade = vShade;
    #else
    float shade = 1.0;
    #endif
    vec3 light = style < 2.5 ? uSunCol * (0.7 * lit * shade) + uFxSky * 1.2                   // water glints
      : uSunCol * (0.318 * lit * shade) * (0.6 + 0.4 * fl) + mix(uFxGnd, uFxSky, 0.6);
    col = aC.rgb * light; vSt = vec2(style, 1.0);
  }
  vQ = position.xy; vCol = vec4(col, al);
  mv.xy += ax * (position.y * len) + vec2(ax.y, -ax.x) * (position.x * wid);
  gl_Position = projectionMatrix * mv;
}`;

export const bitFrag = (vatmos) => fragHead(vatmos) + VARY + /* glsl */`
void main(){
  float st = vSt.x, r = length(vQ), m;
  if (st < 0.5 || (st > 1.5 && st < 2.5)) m = 1.0 - smoothstep(0.25, 1.0, r);                    // spark, drop: soft capsule
  else if (st < 1.5 || st > 8.5) m = exp(-r * r * 4.5) * step(r, 1.0);                     // ember, firefly: glow
  else if (st < 3.5 || st > 6.5) m = 1.0 - smoothstep(0.55, 1.0, r);                             // grain, fly, midge: dot
  else if (st < 4.5) m = step(max(abs(vQ.x), abs(vQ.y) * 0.8), 0.8);                       // chip
  else m = step(abs(vQ.x), (1.0 - vQ.y * vQ.y) * (st < 5.5 ? 0.9 : 0.75 - 0.2 * vQ.y));    // leaf, feather
  float alpha = m * vCol.a; if (alpha < 0.004) discard;
  vec3 col = vCol.rgb;
  if (st > 5.5 && st < 6.5) col *= 0.65 + 0.35 * smoothstep(0.0, 0.12, abs(vQ.x));          // the quill
  if (vSt.y > 0.5) gl_FragColor = vec4(fxFog(col) * alpha, alpha);
  else gl_FragColor = vec4(fxFogT(col) * alpha, 0.0);
}`;
