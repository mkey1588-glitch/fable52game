// The display transform: AgX (Troy Sobotka; constants as in three.js) with a look applied in its log space.
// Bright saturated colours move towards white instead of clipping channel by channel, so sunlit plaster,
// gilding and the sky keep their hue all the way into the shoulder.
//   vec3 romeTone(vec3 c, vec3 look): c = exposed linear sRGB; look = (contrast power, saturation, how far colours are drawn
//   together before the curve: 1 = AgX, less keeps flames and painted walls more saturated)
//   returns display-linear sRGB in 0..1 (encode to sRGB afterwards).
export const TONE_GLSL = /* glsl */`
const mat3 R2020_TO_SRGB = mat3(vec3(1.6605, -0.1246, -0.0182), vec3(-0.5876, 1.1329, -0.1006), vec3(-0.0728, -0.0083, 1.1187));
const mat3 SRGB_TO_R2020 = mat3(vec3(0.6274, 0.0691, 0.0164), vec3(0.3293, 0.9195, 0.0880), vec3(0.0433, 0.0113, 0.8956));
const mat3 AGX_IN = mat3(vec3(0.856627153315983, 0.137318972929847, 0.11189821299995), vec3(0.0951212405381588, 0.761241990602591, 0.0767994186031903), vec3(0.0482516061458583, 0.101439036467562, 0.811302368396859));
const mat3 AGX_OUT = mat3(vec3(1.1271005818144368, -0.1413297634984383, -0.14132976349843826), vec3(-0.11060664309660323, 1.157823702216272, -0.11060664309660294), vec3(-0.016493938717834573, -0.016493938717834257, 1.2519364065950405));
vec3 agxCurve(vec3 x){ vec3 x2 = x*x, x4 = x2*x2; return 15.5*x4*x2 - 40.14*x4*x + 31.96*x4 - 6.868*x2*x + 0.4298*x2 + 0.1191*x - 0.00232; }
vec3 romeTone(vec3 c, vec3 look){
  mat3 I = mat3(1.0);
  c = (I + (AGX_IN - I) * look.z) * (SRGB_TO_R2020 * c);
  c = clamp((log2(max(c, 1e-10)) + 12.47393) / 16.5, 0.0, 1.0);
  c = agxCurve(c);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = pow(max(c, 0.0), vec3(look.x));
  c = max(mix(vec3(pow(max(l, 0.0), look.x)), c, look.y), 0.0);
  c = (I + (AGX_OUT - I) * look.z) * c;
  c = pow(max(c, 0.0), vec3(2.2));
  return clamp(R2020_TO_SRGB * c, 0.0, 1.0);
}
vec3 toSRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); }
`;
