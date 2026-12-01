// Terrain shader, part 1: the ground materials with distance, and the cross-section of streets and roads.
// (Included by terrain_glsl.js; may use everything in render/glsl_core.js, glsl_ground.js and glsl_pave.js.)
export const LAND_STREET_GLSL = /* glsl */`
RM romeRM(){ RM r; r.alb = vec3(0.3); r.rough = 0.95; r.metal = 0.0; r.h = 0.0; r.emis = vec3(0.0); r.por = 0.6; r.alpha = 1.0; return r; }
void romeMix(inout RM r, RM t, float w){ r.alb = mix(r.alb, t.alb, w); r.rough = mix(r.rough, t.rough, w); r.h = mix(r.h, t.h, w); r.por = mix(r.por, t.por, w); }
// Two octaves of mottling close by, one where the second could not be seen (same value as fbm2 until then).
float romeMot(vec2 p, float aaf){
  float a = vn(p); if (aaf > 2.5) return a*0.6667 + 0.1667;
  return (0.5*a + 0.25*mix(0.5, vn(p*2.03 + 11.3), 1.0 - smoothstep(1.5, 2.5, aaf)))*1.3333;
}
// Each material in full close by; beyond the reach of its detail (lod -> 1) its mean tone, with a large mottling as
// long as a pixel can still show it (mot fades it out). The far tones are the measured means of mBasalt, mFlag and
// mGround (render/glsl_pave.js, glsl_ground.js), written in linear light.
float romeFarMot(vec2 p, float aaf, float reach){
  if (aaf >= reach) return 0.5;
  return mix(0.5, romeMot(p, aaf), 1.0 - smoothstep(reach*0.6, reach, aaf));
}
RM romeBasaltL(vec2 P, float aaf, float lod){
  RM r = romeRM();
  if (lod < 0.995) mBasalt(P, vec3(1.0), aaf, r);
  if (lod > 0.005) { r.alb = mix(r.alb, vec3(0.140,0.135,0.129)*(0.875 + 0.25*romeFarMot(P*0.15, aaf, 3.5)), lod); r.rough = mix(r.rough, 0.74, lod); r.h *= 1.0 - lod; r.por = 0.35; }
  return r;
}
RM romeFlagL(vec2 P, vec3 tint, float aaf, float lod){
  RM r = romeRM();
  lod = smoothstep(0.7, 1.05, aaf);                                  // flags show their joints longer than the rest
  if (lod < 0.995) mFlag(P, tint, aaf, r);
  if (lod > 0.005) { r.alb = mix(r.alb, tint*0.74*(0.9 + 0.2*romeFarMot(P*0.09 + 4.0, aaf, 6.0)), lod); r.rough = mix(r.rough, 0.62, lod); r.h *= 1.0 - lod; r.por = 0.5; }
  return r;
}
RM romeEarthL(vec2 P, float aaf, float lod){
  RM r = romeRM();
  if (lod < 0.995) mGround(11, P, vec3(1.0), aaf, r);
  if (lod > 0.005) { vec3 c = mix(vec3(0.185,0.135,0.078)*(0.7 + 0.5*(aaf < 2.0 ? vn(P*0.35) : 0.5)), vec3(0.115,0.095,0.062), smoothstep(0.47, 0.8, romeFarMot(P*0.06, aaf, 9.0))*0.5);
    r.alb = mix(r.alb, c, lod); r.rough = mix(r.rough, 0.98, lod); r.h *= 1.0 - lod; r.por = 1.0; }
  return r;
}
RM romeGrassL(vec2 P, float aaf, float lod){
  RM r = romeRM();
  // town grass in the middle of May: seeding and drying in drifts, so that it sits with the pasture outside the walls
  vec3 tint = mix(vec3(0.98, 1.0, 0.94), vec3(1.22, 1.09, 1.04), romeFarMot(P*0.017 + 3.0, aaf, 30.0));
  if (lod < 0.995) mGround(12, P, tint, aaf, r);
  if (lod > 0.005) { vec3 c = tint*mix(mix(vec3(0.120,0.154,0.033), vec3(0.188,0.204,0.062), aaf < 2.0 ? vn(P*0.5) : 0.5), vec3(0.24,0.19,0.085), smoothstep(0.57, 0.85, romeFarMot(P*0.11 + 7.0, aaf, 6.0))*0.6);
    r.alb = mix(r.alb, c, lod); r.rough = mix(r.rough, 0.95, lod); r.h *= 1.0 - lod; r.por = 0.5; }
  return r;
}
// A carriageway seen across: prof 0 on the centre line .. 1 at the edge of the street. kind: 1 city street (paving,
// gutters, raised sidewalks from 0.68), 0.66 paved from wall to wall, 0.33 country road (paving to 0.46, kerb
// stones, gravel walks), 0 beaten earth. country: 1 in the fields (tracks grow grass), 0 in town (lanes run a drain).
// ae: half the width of one pixel in profile units (worked out by the caller: no derivatives are taken in here).
RM romeStreet(vec2 P, float aaf, float lod, float prof, float ae, float kind, float country){
  float wEarth = 1.0 - smoothstep(0.1, 0.22, kind), wRoad = (1.0 - wEarth)*(1.0 - smoothstep(0.44, 0.56, kind)), wWalk = smoothstep(0.78, 0.9, kind);
  float bEdge = mix(mix(1.4, 0.46, wRoad), 0.56, wWalk);
  float pv = 1.0 - smoothstep(bEdge - ae, bEdge + ae, prof), pn = prof / min(bEdge, 1.0);
  float mid = 1.0 - smoothstep(0.1, 0.6, pn), n1 = aaf < 4.0 ? fbm2(P*0.23 + 3.0) : 0.5, near = 1.0 - lod;
  RM s = romeRM();
  if (wEarth < 0.996) {
    if (pv > 0.004) {                                                  // paving: polished by wheels and feet, dirt trodden in down the middle
      s = romeBasaltL(P, aaf, lod);
      float dirt = smoothstep(0.45, 0.8, n1 + 0.3*mid), rut = (1.0 - smoothstep(0.0, 0.07, abs(pn - 0.37)))*near;
      s.alb = mix(s.alb, SRGB(vec3(0.47,0.41,0.31)), dirt*(0.25 + 0.3*mid)); s.alb *= 1.0 - 0.16*rut;
      s.rough = mix(s.rough*(1.0 - 0.28*mid), 0.95, dirt*0.6); s.por = mix(s.por, 0.9, dirt*0.6); s.h -= rut*0.012;
    }
    if (pv < 0.996) {                                                  // beside the paving
      RM m = romeRM();
      if (wWalk > 0.5) {                                               // gutter, kerb and sidewalk
        m = romeFlagL(P, SRGB(vec3(0.725,0.69,0.627)), aaf, lod);
        float gut = 1.0 - smoothstep(0.68 - ae, 0.68 + ae, prof);
        m.alb = mix(m.alb, SRGB(vec3(0.20,0.18,0.15)), gut*0.85); m.rough = mix(m.rough, 0.5, gut*0.5); m.h -= gut*0.03; m.por = mix(m.por, 1.0, gut);
      } else {                                                         // kerb stones, then a gravel walk running out into the verge
        m = romeEarthL(P, aaf, lod); m.alb *= vec3(1.22, 1.19, 1.14); m.h += 0.03;
        float kerb = 1.0 - smoothstep(0.54 - ae, 0.54 + ae, prof), verge = smoothstep(0.72, 1.0, prof)*smoothstep(0.25, 0.6, n1 + 0.15);
        m.alb = mix(m.alb, SRGB(vec3(0.55,0.54,0.51))*(0.85 + 0.3*n1), kerb); m.h += kerb*0.05; m.rough = mix(m.rough, 0.8, kerb);
        m.alb = mix(m.alb, SRGB(vec3(0.46,0.48,0.25)), verge*0.8);
      }
      romeMix(m, s, pv); s = m;
    }
  }
  if (wEarth > 0.004) {                                                // lane or track of beaten earth
    RM e = romeEarthL(P, aaf, lod);
    float rut = (1.0 - smoothstep(0.03, 0.13, abs(prof - 0.36)))*near, damp = (1.0 - smoothstep(0.0, 0.16, prof))*(1.0 - country);
    float grassy = country*max(1.0 - smoothstep(0.03, 0.2, prof), smoothstep(0.6, 0.95, prof))*smoothstep(0.3, 0.6, n1 + 0.2);
    e.alb *= 1.08 - 0.24*rut - 0.38*damp; e.h -= rut*0.03 + damp*0.02; e.rough = mix(e.rough, 0.55, damp*0.6);
    e.alb = mix(e.alb, SRGB(vec3(0.44,0.47,0.24)), grassy*0.75);
    float foot = smoothstep(0.8, 1.0, prof)*(1.0 - country);          // rubbish and damp at the foot of the walls
    e.alb *= 1.0 - 0.3*foot;
    romeMix(s, e, wEarth);
  }
  return s;
}
`;
