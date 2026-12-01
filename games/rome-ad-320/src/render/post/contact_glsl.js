// Screen-space contact shadows: a short march through the depth buffer towards the sun or moon, for the fine
// contact the cascades cannot resolve at a distance (feet, pots, mouldings, reveals).
// Needs tZ, uHalf, uSunV (view-space direction to the light), uCS (longest ray m, thickness m, fade distance m).
export const CONTACT_GLSL = /* glsl */`
#ifdef USE_CONTACT
float contactShadow(vec2 uv, vec3 P, vec3 N, float z, vec2 fc){
  float pix = 2.0 * z * uTan.y / uHalf.y;                               // size of a half-res pixel at this distance
  float len = clamp(0.04 * z + 0.05, 0.08, uCS.x);
  float slope = sqrt(max(1.0 - N.z*N.z, 0.0)) / max(abs(N.z), 0.12);
  float tol = pix * (0.6 + 0.9 * slope) + 0.0015 * z;
  vec3 O = P + N * pix * 1.2;
  float jit = ign(fc), occ = 0.0;
  for (int i = 0; i < 8; i++) {
    float t = pix * 1.5 + (float(i) + jit) * 0.125 * len;
    vec3 S = O + uSunV * t;
    if (S.z > -0.05) break;
    vec2 su = uvOf(S);
    if (su.x < 0.0 || su.x > 1.0 || su.y < 0.0 || su.y > 1.0) break;
    float d = -S.z - texture2D(tZ, su).x;                               // how far the ray is behind what is drawn there
    if (d > tol && d < uCS.y + tol * 2.0) { occ = 1.0 - smoothstep(0.55, 1.0, t / (len + pix * 1.5)); break; }
  }
  return occ;
}
#endif
`;
