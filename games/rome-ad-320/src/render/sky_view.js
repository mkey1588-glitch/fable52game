// The sky as seen from where the visitor is: a small table of radiance over the upper hemisphere, redrawn
// whenever the light, the haze or the visitor's height changes (the "sky-view" table of Hillaire 2020).
// It is an atlas of two halves so that the sharp glow round the sun can be applied per pixel:
//   left  half: Rayleigh light (with its phase function) + light scattered more than once + the night floor;
//               alpha = how much light from outside the atmosphere arrives along this direction (for the stars)
//   right half: light scattered once by the haze, WITHOUT its phase function
// Across: u = sin(azimuth from the light / 2), so the table is symmetric about the light's vertical plane.
// Up:     v = sqrt(sin elevation); row 0 is the horizon - the same row the fog reads (see fog.js).
import { ATMO_GLSL, ATMO_LOOKUP_GLSL } from './sky_atmo.js';

export const SKY_W = 64, SKY_H = 64;

export const SKY_VIEW_FRAG = /* glsl */`
precision highp float; varying vec2 vUv;
${ATMO_GLSL}
${ATMO_LOOKUP_GLSL}
uniform vec3 uSkyE, uSkyFloor;      // irradiance of the light above the atmosphere; glow of the night sky itself
uniform vec4 uSkyP;                 // sine of the light's altitude, height of the eye (km), share of the haze the light reaches directly, -
const float SW = ${SKY_W.toFixed(1)}, SH = ${SKY_H.toFixed(1)};
void main(){
  float side = step(0.5, vUv.x); vec2 x = vec2(fract(vUv.x*2.0), vUv.y);
  float u = clamp((x.x*SW - 0.5)/(SW - 1.0), 0.0, 1.0), v = clamp((x.y*SH - 0.5)/(SH - 1.0), 0.0, 1.0);
  float cphi = 1.0 - 2.0*u*u, sy = v*v, cy = sqrt(max(0.0, 1.0 - sy*sy));
  vec3 dir = vec3(cy*cphi, sy, cy*sqrt(max(0.0, 1.0 - cphi*cphi)));
  float sl = clamp(uSkyP.x, -1.0, 1.0); vec3 sun = vec3(sqrt(max(0.0, 1.0 - sl*sl)), sl, 0.0);
  float r0 = RG + uSkyP.y, tmax = atmoToTop(r0, dir.y);
  vec3 T = vec3(1.0), SR = vec3(0.0), SM = vec3(0.0), MS = vec3(0.0);
  const int N = 40;
  for (int i = 0; i < N; i++) {
    float a0 = float(i)/float(N), a1 = float(i + 1)/float(N), t0 = tmax*a0*a0, t1 = tmax*a1*a1, dt = t1 - t0;
    vec3 p = vec3(0.0, r0, 0.0) + dir*(0.5*(t0 + t1)); float rp = length(p), muS = dot(p, sun)/rp;
    vec3 den = atmoDen(max(rp - RG, 0.0)), ext = atmoExt(den);
    vec3 Ts = exp(-ext*dt), w = T*(1.0 - Ts)/max(ext, vec3(1e-7)), lit = atmoSun(rp, muS);
    SR += w*den.x*lit; SM += w*den.y*lit;
    MS += w*(BR*den.x + MIE_C*(uAtmo.x*den.y))*atmoMs(rp, muS);
    T *= Ts;
  }
  vec3 A = uSkyE*(BR*SR*atmoPhaseR(dot(dir, sun)) + MS) + uSkyFloor*(1.0 + 1.6*pow(1.0 - sy, 4.0))*(0.35 + 0.65*T.g);
  vec3 B = uSkyE*MIE_C*(uAtmo.x*uSkyP.z)*SM;
  gl_FragColor = side < 0.5 ? vec4(A, T.g) : vec4(B, 1.0);
}`;

// The same table read by direction; shared by the dome, the fog and anything that wants the sky's colour.
// Needs (declared by FOG_GLSL): uniform sampler2D uFogT; uniform vec3 uFogSun; uniform vec4 uFogP, uFogG.
//   u: azimuth coordinate (see above), v: sqrt(sin elevation), c: cosine of the angle to the light
export const SKY_READ_GLSL = /* glsl */`
float romeMie(float c){
  vec2 g = uFogG.xy, q = 1.0 + g*g - 2.0*g*c;
  vec2 p = (1.0 - g*g) / (q*sqrt(q));
  return 0.0795775 * mix(p.x, p.y, uFogG.z);
}
vec4 romeSkyA(float u, float v){ return texture2D(uFogT, vec2((0.5 + u*${(SKY_W - 1).toFixed(1)})/${(2 * SKY_W).toFixed(1)}, (0.5 + v*${(SKY_H - 1).toFixed(1)})/${SKY_H.toFixed(1)})); }
vec3 romeSkyB(float u, float v){ return texture2D(uFogT, vec2((0.5 + u*${(SKY_W - 1).toFixed(1)})/${(2 * SKY_W).toFixed(1)} + 0.5, (0.5 + v*${(SKY_H - 1).toFixed(1)})/${SKY_H.toFixed(1)})).rgb; }
// azimuth coordinate of a direction (not necessarily unit, not vertical)
float romeSkyU(vec3 d){ return sqrt(max(0.0, 0.5 - 0.5*dot(d.xz, uFogP.zw)*inversesqrt(dot(d.xz, d.xz) + 1e-9))); }
`;
