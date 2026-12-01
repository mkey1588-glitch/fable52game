// Terrain shader, part 3: the Tiber's banks, the river beyond the plan, and the far edge of the land.
// (Included by terrain_glsl.js; uniform vec3 uLandRiv[10] holds the river's line north and south of the lattice.)
export const LAND_BANKS_GLSL = /* glsl */`
// Metres to the bank of the Tiber where the plan (and the fine mesh) stop; negative in the water.
float romeFarRiver(vec2 P){
  float d = 1e9; int o = P.y < 0.0 ? 0 : 5;
  for (int i = 0; i < 4; i++) {
    vec3 a = uLandRiv[o + i], b = uLandRiv[o + i + 1]; vec2 e = b.xy - a.xy; float t = clamp(dot(P - a.xy, e) / dot(e, e), 0.0, 1.0);
    d = min(d, length(P - a.xy - e*t) - mix(a.z, b.z, t));
  }
  return d;
}
// Between the water and the top of the bank. yb: metres above the river; wild: 1 where nobody keeps the bank clear.
// Wet silt at the edge with the lines the falling water left, drying paler; then reeds in drifts, green
// shoots through last year's dead stems.
void romeBank(vec2 P, float yb, float aaf, float wild, inout RM r){
  float mud = 1.0 - smoothstep(0.3, 2.4, yb), dry = smoothstep(0.2, 1.8, yb);
  float lines = aaf < 0.6 ? 0.5 + 0.5*sin(yb*26.0 + 3.0*vn(P*0.4)) : 0.5;
  r.alb = mix(r.alb, mix(SRGB(vec3(0.25,0.22,0.17)), SRGB(vec3(0.52,0.47,0.36)), dry)*(0.9 + 0.2*lines), mud);
  r.rough = mix(r.rough, mix(0.3, 0.9, dry), mud); r.por = mix(r.por, 1.0, mud); r.h *= 1.0 - mud;
  float reed = smoothstep(1.3, 2.0, yb)*(1.0 - smoothstep(3.1, 4.2, yb))*wild;
  if (reed > 0.01) {
    reed *= smoothstep(0.3, 0.55, vn(P*0.06 + 5.0));
    r.alb = mix(r.alb, mix(SRGB(vec3(0.40,0.50,0.22)), SRGB(vec3(0.64,0.58,0.38)), vn(P*0.31)), reed*0.85); r.h += reed*0.3*aaVis(3.0, aaf);
  }
}
// The land runs out twenty kilometres from the city. Well before that it goes over into the colour of the air
// itself, so that its edge can never be seen: fade is 0 inside 11 km and 1 at the rim.
void romeFarEdge(vec2 P, inout RM r){
  float fade = smoothstep(11000.0, 19500.0, max(abs(P.x), abs(P.y)));
  if (fade > 0.001) {
    vec3 air = romeFog(vec3(0.0), cameraPosition + normalize(vWPos - cameraPosition)*2.0e5, cameraPosition);
    r.alb *= 1.0 - fade; r.emis = air*fade; r.rough = mix(r.rough, 1.0, fade); r.h *= 1.0 - fade;
  }
}
`;
