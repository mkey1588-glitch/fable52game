// The dome: what is drawn behind everything. Above the horizon the sky table, the sun's disc, the night sky
// and the clouds; below it the land beyond the modelled terrain, seen through the same air as everything
// else - so the two meet in one colour. The same shader, with uEnv = 1, paints the reflection environment.
import { FOG_GLSL } from './fog.js';

// uFarZ: clip-space z / w of the far plane (0 with a reversed depth buffer, else 1): the dome lies on it
export const DOME_VERT = /* glsl */`
varying vec3 vDir; uniform float uFarZ;
void main(){ vDir = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0); gl_Position = vec4(p.xy, uFarZ*p.w, p.w); }`;

// Chunks are joined by domeFragment(): pars (functions and uniforms) and body statements that see
//   vec3 d (unit view direction), vec3 col (radiance so far), float cs (cosine to the sky's light).
export const DOME_HEAD = /* glsl */`
precision highp float;
varying vec3 vDir;
uniform vec3 uSun, uMoon, uSunDisc, uGround, uBounce, uEye; uniform float uEnv; uniform vec4 uEnvTint;
${FOG_GLSL}
// the sun: a disc of 0.53 degrees, darker and redder towards the limb
vec3 domeSun(vec3 d){
  float rho = length(cross(d, uSun)) / 0.004653, aa = fwidth(rho) + 1e-4;
  if (dot(d, uSun) < 0.9998) return vec3(0.0);
  float mu = sqrt(max(0.0, 1.0 - rho*rho));
  vec3 limb = 1.0 - vec3(0.42, 0.56, 0.74)*(1.0 - mu);
  return uSunDisc * limb * (1.0 - smoothstep(1.0 - aa, 1.0 + aa, rho));
}
`;
export const DOME_SKY = /* glsl */`
  vec3 d = normalize(vDir); float cs = dot(d, uFogSun), su = romeSkyU(d), sv = sqrt(max(d.y, 0.0));
  vec4 skyA = romeSkyA(su, sv);
  vec3 col = skyA.rgb + romeSkyB(su, sv)*romeMie(cs);
  float space = skyA.a;                                // how clearly what lies beyond the air shows through
`;
export const DOME_GROUND = /* glsl */`
  // as light for the scene the sky is taken half-way to white: shade is cool, not blue (the eye allows for the sky)
  if (uEnv > 0.5) col = mix(col, dot(col, vec3(0.3, 0.55, 0.15))*uEnvTint.rgb, uEnvTint.a);
  if (d.y < 0.0) {                                     // the plain beyond the terrain, out to the horizon
    float t = min((max(uEye.y, 20.0) - 12.0) / max(-d.y, 1e-5), 4.0e5);
    vec3 land = romeFog(uGround, uEye + d*t, uEye);
    col = uEnv > 0.5 ? mix(col, uBounce, smoothstep(0.0, -0.08, d.y)) : land;
  }
`;
// parts: [{ pars, body, late }]: body is drawn between the clear sky and the plain, late after the plain
export function domeFragment(parts = []) {
  return DOME_HEAD + parts.map((p) => p.pars || '').join('\n') + '\nvoid main(){\n' + DOME_SKY
    + '  if (uEnv < 0.5 && d.y > 0.0) col += domeSun(d);\n'
    + parts.map((p) => p.body || '').join('\n') + DOME_GROUND + parts.map((p) => p.late || '').join('\n')
    + '  if (uEnv > 0.5) col *= uEnv;                         // (uEnv: the gain of the skylight at dusk)\n'
    + '  gl_FragColor = vec4(col, 1.0);\n}\n';
}
