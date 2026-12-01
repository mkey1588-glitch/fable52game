// River shader, part: what the surface reflects. The sky comes from the scene's environment (the PMREM
// cube-uv texture every lit surface uses, clouds included); the banks, bridges and hulls from the frame itself.
// The frame's depth, read the same way whether the buffer is reversed (1 = near) or not: wRaw() gives what a
// reversed buffer holds (0 = far away), wLin() the distance in front of the camera for such a value.
export const WATER_DEPTH_GLSL = /* glsl */`
uniform sampler2D tColor, tDepth; uniform vec2 uRes; uniform vec4 uDepthInfo;   // near, far, 1 if reversed
#define W_C (uDepthInfo.x / (uDepthInfo.y - uDepthInfo.x))
#define W_D (uDepthInfo.y * W_C)
float wRaw(vec2 uv){ float r = textureLod(tDepth, uv, 0.0).x; return uDepthInfo.z > 0.5 ? r : 1.0 - r; }
float wLin(float raw){ return W_D / (raw + W_C); }
`;
// The water itself: flavus Tiberis, yellow with the silt it carries.
export const WATER_BODY_GLSL = /* glsl */`
const vec3 W_SIGMA = vec3(1.7, 2.3, 4.0);            // extinction of the silty water, per metre
const vec3 W_BODY = vec3(0.150, 0.122, 0.060);       // light the water column sends back: tawny
const vec3 W_BODY_BANK = vec3(0.178, 0.146, 0.070);  // over the shoals by the banks: paler, yellower
const vec3 W_BODY_DEEP = vec3(0.130, 0.111, 0.054);  // in the channel: darker, greener
`;
export const WATER_ENV_GLSL = /* glsl */`
uniform sampler2D uWEnv; uniform vec4 uWEnvP;        // texel w, texel h, max mip, 1 when present
// One bilinear tap of the cube-uv atlas at an integer mip (layout as in three's cube_uv_reflection_fragment).
vec3 wEnvTap(vec3 d, float mipInt){
  vec3 a = abs(d); float face; vec2 uv;
  if (a.x > a.z && a.x > a.y) { face = d.x > 0.0 ? 0.0 : 3.0; uv = vec2(d.x > 0.0 ? d.z : -d.z, d.y) / a.x; }
  else if (a.z > a.y) { face = d.z > 0.0 ? 2.0 : 5.0; uv = vec2(d.z > 0.0 ? -d.x : d.x, d.y) / a.z; }
  else { face = d.y > 0.0 ? 1.0 : 4.0; uv = vec2(-d.x, d.y > 0.0 ? -d.z : d.z) / a.y; }
  float filterInt = max(4.0 - mipInt, 0.0); mipInt = max(mipInt, 4.0);
  float faceSize = exp2(mipInt);
  uv = (0.5 * uv + 0.5) * (faceSize - 2.0) + 1.0;
  if (face > 2.0) { uv.y += faceSize; face -= 3.0; }
  uv.x += face * faceSize + filterInt * 48.0;
  uv.y += 4.0 * (exp2(uWEnvP.z) - faceSize);
  return textureLod(uWEnv, uv * uWEnvP.xy, 0.0).rgb;
}
// Sky seen in direction d (upper hemisphere), blurred by 'blur' mip levels (0 = sharp).
vec3 wSky(vec3 d, float blur){
  if (uWEnvP.w < 0.5) return uFogCol;
  d.y = max(d.y, 0.02);
  float mip = uWEnvP.z - clamp(blur, 0.0, uWEnvP.z + 2.0), f = fract(mip), m0 = floor(mip);
  vec3 c = wEnvTap(d, m0);
  if (f > 0.001) c = mix(c, wEnvTap(d, m0 + 1.0), f);
  return c;
}
`;
