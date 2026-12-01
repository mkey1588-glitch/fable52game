// Smoke over the roofs seen from the air: one ribbon per column, standing on its roof, wavering as it rises,
// then levelling off and trailing away downwind as a widening streak of haze. Fades out towards the visitor, where particles take over.
// aC0 = base (x, y, z), height (m); aC1 = (seed, class 0 kitchen / 1 bakery / 2 workshop / 3 bath, strength, width)
import { vertHead, fragHead } from './glsl.js';

const VARY = /* glsl */`
varying vec4 vU;             // across -1..1, metres the smoke has risen (moving with it), opacity, height 0..1
varying vec3 vS;             // seed, light on the side towards the sun (per unit across), forward scattering
`;
// How strongly column `seed` of class `cls` smokes now (uFxColAct: activity of the four classes at this hour).
export const COL_ACT_GLSL = /* glsl */`
uniform vec4 uFxColAct;
float colAct(float seed, float cls){
  float a = cls < 0.5 ? uFxColAct.x : cls < 1.5 ? uFxColAct.y : cls < 2.5 ? uFxColAct.z : uFxColAct.w, th = 0.12 + 0.7 * fract(seed * 13.7);
  return smoothstep(th - 0.12, th + 0.12, a);
}`;
export const colVert = (vatmos) => vertHead(vatmos) + COL_ACT_GLSL + VARY + /* glsl */`
attribute vec4 aC0, aC1; uniform vec2 uRes;
// Where the smoke that left the roof s * 64 seconds ago is now: up at first, then levelling off and away downwind.
vec3 colAt(float s, float seed, out float flow){
  float rise = 1.5 + 0.9 * fract(seed * 7.1), age = s * 64.0, lev = 1.0 - exp(-age * rise / aC0.w), h = aC0.w * lev;
  flow = (age - uFxT) * rise;                                            // constant for a given parcel of smoke
  return aC0.xyz + vec3(0.0, h, 0.0) + uFxWind * ((0.4 + 0.8 * lev) * age)
    + vec3(sin(flow * 0.11 + seed * 40.0), 0.0, cos(flow * 0.085 + seed * 30.0)) * ((0.5 + 5.0 * s) * min(1.0, s * 6.0));
}
void main(){
  float s = position.y, seed = aC1.x, act = colAct(seed, aC1.y) * aC1.z, flow, f2;
  float dist = distance(cameraPosition, aC0.xyz), near = smoothstep(150.0, 260.0, dist);   // close by, real smoke takes over
  if (act * near < 0.01) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec3 c = colAt(s, seed, flow), tang = normalize(colAt(s + 0.02, seed, f2) - c);
  vec3 toCam = cameraPosition - c; float dc = length(toCam); vec3 side = normalize(cross(tang, toCam));
  float w = aC1.w * (1.1 + 26.0 * pow(s, 1.15)), al = smoothstep(0.0, 0.09, s) * pow(1.0 - s, 1.3) * act * near * 0.66 / (1.0 + w * 0.07);
  al *= 1.0 + 0.9 * smoothstep(500.0, 2500.0, dc);                       // from far off the plumes run together into a haze
  float px = w * uRes.y * 0.5 * projectionMatrix[1][1] / max(dc, 1.0); if (px < 1.2) { al *= px / 1.2; w *= 1.2 / px; }
  c += side * (position.x * w);
  fxAtmos(c);
  vU = vec4(position.x, flow, al, s);
  vS = vec3(seed, dot(normalize((viewMatrix * vec4(side, 0.0)).xy), uFxSunV.xy), pow(clamp(-uFxSunV.z, 0.0, 1.0), 3.0));
  gl_Position = projectionMatrix * viewMatrix * vec4(c, 1.0);
}`;

export const colFrag = (vatmos) => fragHead(vatmos) + VARY + /* glsl */`
void main(){
  float u = vU.x, s = vU.w;
  float n = texture2D(uFxNoise, vec2(u * (0.16 + 0.3 * s) + vS.x * 9.0, vU.y * 0.011)).a;
  float body = (1.0 - u * u) * exp(-u * u * 2.2);
  float alpha = body * smoothstep(0.15, 0.7, n + 0.4 * (1.0 - s * 0.6)) * vU.z;
  if (alpha < 0.003) discard;
  vec3 light = uSunCol * (0.318 * fxShade()) * (0.6 + 0.4 * u * vS.y + 0.4 * vS.z * (1.0 - body)) + uFxSky;
  gl_FragColor = vec4(fxFog(vec3(0.40, 0.40, 0.41) * light) * alpha, alpha);
}`;
