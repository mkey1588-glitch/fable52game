// Flames: one upright card per flame, turned to the visitor, leaning with the wind. The fragment shader draws
// a teardrop of fire whose tip wavers and tears (lamp: barely; torch, brazier: a lot), a blue root, and a soft
// halo of lit air around it. aF0 = position of the wick, height (m); aF1 = (kind 0 lamp / 1 torch / 2 coals,
// seed, strength 0..1, wind reaching it 0..1).
import { FRAME_GLSL } from '../render/frame.js';
import { vertHead, fragHead } from './glsl.js';

const VARY = /* glsl */`
varying vec2 vQ; varying vec4 vF;        // card coordinates (x across in flame widths, y 0 wick .. 1 tip); kind, seed, strength, view depth
varying float vH;                        // height of the flame in metres
`;
export const flameVert = (vatmos) => vertHead(vatmos) + VARY + /* glsl */`
attribute vec4 aF0, aF1; uniform vec2 uRes;
void main(){
  float h = aF0.w, kind = aF1.x;
  vec3 base = aF0.xyz, toCam = cameraPosition - base; float dist = length(toCam);
  float px = h * uRes.y * 0.5 * projectionMatrix[1][1] / dist, k = 1.0;        // height in pixels
  if (px < 3.0) { k = pow(px / 3.0, 1.5); h *= 3.0 / px; }
  vec3 up = normalize(vec3(uFxWind.x, 0.0, uFxWind.z) * (0.09 * aF1.w * (0.6 + 0.4 * sin(uFxT * 3.25 + aF1.y * 40.0))) + vec3(0.0, 1.0, 0.0));
  vec3 right = normalize(cross(up, toCam));
  float wide = kind > 1.5 ? 2.6 : kind > 0.5 ? 1.45 : 1.0;
  vQ = vec2(position.x * 5.5, position.y * 2.6 - 0.8);                         // room for the halo
  vec3 wp = base + right * (vQ.x * h * 0.21 * wide) + up * (vQ.y * h) + normalize(toCam) * (h * 0.08);
  vec4 mv = viewMatrix * vec4(wp, 1.0);
  vF = vec4(kind, aF1.y, aF1.z * k, -mv.z); vH = h;
  fxAtmos(base);
  gl_Position = projectionMatrix * mv;
}`;

export const flameFrag = (vatmos) => fragHead(vatmos) + FRAME_GLSL + VARY + /* glsl */`
void main(){
  float kind = vF.x, seed = vF.y, turb = kind < 0.5 ? 0.16 : kind < 1.5 ? 0.8 : 1.0;
  float t = uFxT * (kind < 0.5 ? 0.75 : 1.5);
  vec2 p = vQ; if (kind > 1.5) p.y = p.y * 2.2;                               // coals: low tongues
  float fq = kind < 0.5 ? 1.0 : 2.6;
  vec2 q = vec2(p.x * 0.11 * fq + seed * 7.0, p.y * 0.3 * fq - t);
  float n1 = texture2D(uFxNoise, q).a, n2 = texture2D(uFxNoise, q * 2.3 + 0.37).r;
  float y = p.y * (1.0 + (n2 - 0.5) * turb * 0.7);
  float x = p.x + (n1 - 0.5) * 2.2 * turb * max(y, 0.0);
  float w = sqrt(clamp(y, 0.0, 1.0)) * pow(clamp(1.0 - y, 0.0, 1.0), 0.7) * 2.0;
  float d = 1.0 - abs(x) / max(w, 1e-3) - (1.0 - n1) * turb * y * 0.9;
  d = (y > 0.0 && y < 1.0) ? clamp(d, 0.0, 1.0) : 0.0;
  float body = smoothstep(0.0, 0.35, d), core = smoothstep(0.3, 0.85, d) * (1.0 - smoothstep(0.45, 0.95, y));
  vec3 fire = mix(vec3(1.0, 0.22, 0.03), vec3(1.0, 0.55, 0.12), smoothstep(0.1, 0.5, d));
  fire = mix(fire, vec3(1.0, 0.86, 0.55), core) * (0.5 + 1.1 * core + 0.5 * body) * (1.0 - 0.55 * smoothstep(0.5, 1.0, y));
  if (kind < 0.5) fire = mix(fire, vec3(0.12, 0.3, 1.0) * 0.6, (1.0 - smoothstep(0.03, 0.16, y)) * (1.0 - core));   // blue root
  vec3 col = fire * body * 3.6;
  if (kind > 1.5) {                                                           // the bed of coals breathes
    float bed = exp(-(p.x * p.x * 0.5 + p.y * p.y * 9.0)) * (0.5 + 0.7 * n2);
    col = col * 0.55 + vec3(1.0, 0.3, 0.05) * bed * 2.2;
  }
  vec2 hq = vec2(vQ.x * 0.21, vQ.y - 0.4); float hr = dot(hq, hq);
  float flick = 0.85 + 0.3 * (texture2D(uFxNoise, vec2(seed, uFxT * 0.375)).r - 0.5);
  float hk = max(0.0, 1.0 - hr / 1.2); col += vec3(1.0, 0.5, 0.16) * hk * hk * hk * exp(-hr * 2.0) * 0.05 * flick;   // halo
  float sz = romeSceneZ(gl_FragCoord.xy / uRes);
  col *= vF.z * flick * clamp((sz - vF.w) / (vH * 0.5) + 0.6, 0.0, 1.0);
  if (max(col.r, col.g) < 0.0002) discard;
  gl_FragColor = vec4(fxFogT(col), 0.0);
}`;
