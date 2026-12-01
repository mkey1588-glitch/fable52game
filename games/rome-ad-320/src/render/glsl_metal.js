// Surface shader: metals, fired clay and glass. For metals the vertex "ao" is polish: 1 = bright from handling,
// 0.3 = left to the weather. (Owner: surface materials.)
export const GLSL_METAL = /* glsl */`
// kind: 0 bronze, 1 gold leaf over bronze, 2 iron, 3 lead, 4 silver
void mMetalK(vec2 P, int kind, float polish, float aaf, inout RM r){
  vec4 n = nzr(P, 0.9), f = nzr(P*1.37, 0.15);
  vec4 run = nz2(P, vec2(0.5, 9.0));                                           // what rain carries down a standing surface
  float p = clamp(polish*1.3 - 0.3 + (n.g - 0.5)*0.5 + (f.g - 0.5)*0.2, 0.0, 1.0);
  vec3 bright, pat; float pr = 0.62, br = 0.2, bump = 0.0003;
  if (kind == 0) {                                                             // bronze: bright gold-brown, liver-brown skin, green where water stands
    bright = vec3(0.66, 0.36, 0.115); pat = vec3(0.060, 0.038, 0.022) * (0.7 + 0.8*n.g);
    float green = smoothstep(0.45, 0.8, run.a*0.8 + n.g*0.5 + f.g*0.2) * rmExp * (1.0 - p);
    pat = mix(pat, vec3(0.10, 0.23, 0.17)*(0.7 + 0.6*f.g), green*0.8); pr += 0.2*green;
  } else if (kind == 1) {                                                      // gilding: leaf worn through on the high places to the bronze
    bright = vec3(1.0, 0.72, 0.26); pat = mix(vec3(0.42, 0.26, 0.07), vec3(0.085, 0.05, 0.028), smoothstep(0.4, 0.7, n.a + f.g*0.4)); pr = 0.5; br = 0.16;
    p = clamp(polish*1.15 + (n.g - 0.5)*0.35, 0.0, 1.0);
  } else if (kind == 2) {                                                      // iron: black scale and oil, rust where it is left wet
    bright = vec3(0.30, 0.30, 0.32); pat = vec3(0.022, 0.020, 0.019);
    float rust = smoothstep(0.35, 0.7, n.g*0.6 + f.g*0.3 + (1.0 - n.b)*0.3 + rmExp*0.25) * (1.0 - p);
    pat = mix(pat, mix(vec3(0.16, 0.055, 0.02), vec3(0.33, 0.14, 0.04), f.r), rust*0.85); pr = 0.7 + 0.25*rust; br = 0.34; bump = 0.0003 + 0.0012*rust;
  } else if (kind == 3) {                                                      // lead: soft grey, a pale bloom, bright only where just scraped
    bright = vec3(0.36, 0.38, 0.42); pat = mix(vec3(0.085, 0.09, 0.10), vec3(0.33, 0.34, 0.34), smoothstep(0.35, 0.75, n.g*0.6 + f.g*0.5)); pr = 0.78; br = 0.38;
    p *= p;
  } else {                                                                     // silver: white, tarnished brown-black in the hollows
    bright = vec3(0.90, 0.89, 0.86); pat = mix(vec3(0.045, 0.036, 0.03), vec3(0.20, 0.17, 0.13), n.g); pr = 0.5; br = 0.12;
  }
  r.alb = mix(pat, bright, p); r.rough = clamp(mix(pr, br, p) + 0.12*(f.g - 0.5), 0.06, 1.0); r.metal = mix(kind == 1 ? 0.8 : 0.45, 1.0, p);
  r.rough = max(r.rough, 0.5*smoothstep(0.004, 0.06, aaf));                    // from afar the dents and joints of a metal roof spread its glint into a sheen (a mirror-flat plane blazes, most of all by moonlight)
  r.h = (f.g - 0.5)*bump*(1.0 - 0.6*p) - smoothstep(0.16, 0.06, f.b)*0.0004; r.por = 0.0;
}
// First-generation entry, kept for callers outside this file.
void mMetal(vec2 P, vec3 bright, vec3 patina, float polish, float aaf, inout RM r){
  vec4 n = nzr(P, 0.9); float p = clamp(polish*1.25 - 0.25 + (n.g - 0.5)*0.5, 0.0, 1.0);
  r.alb = mix(patina*(0.7 + 0.6*n.g), bright, p); r.rough = mix(0.62, 0.2, p); r.metal = mix(0.55, 1.0, p); r.h = (1.0 - p)*n.g*0.0006; r.por = 0.0;
}
// --- wheel-thrown pottery: rilling across uv.y; red-slipped and black-glazed wares shine, amphora clay is matt ---
void mPottery(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 n = nzr(P, 0.6), f = nzr(P*1.37, 0.11), b = nz2(P, vec2(1.7, 0.05));
  float mx = max(tint.r, max(tint.g, tint.b)), sat = (mx - min(tint.r, min(tint.g, tint.b)))/max(mx, 1e-3);
  float gloss = max(smoothstep(0.75, 0.9, sat)*step(mx, 0.4), smoothstep(0.05, 0.02, mx));       // terra sigillata, black glaze
  float vis = 1.0 - smoothstep(0.0015, 0.004, aaf);
  float rill = (sin(P.y*1047.0 + b.g*5.0)*0.5 + 0.5) * vis;                                       // the potter's fingers, 6 mm apart
  vec3 c = tint * (0.86 + 0.2*(b.g - 0.5) + 0.14*(n.g - 0.5) + 0.06*rill);
  c = mix(c, c*1.5 + 0.04, smoothstep(0.55, 0.8, n.a + f.g*0.3)*0.35*(1.0 - gloss));               // pale scum of salts on coarse ware
  c *= 1.0 - 0.35*smoothstep(0.14, 0.05, f.b)*(1.0 - gloss);                                       // grits in the clay
  c = mix(c, c*0.4, smoothstep(0.62, 0.8, n.g)*0.5*gloss);                                         // slip thinned and worn dull
  r.alb = c; r.rough = mix(0.84, 0.26 + 0.3*smoothstep(0.5, 0.8, n.g), gloss) + 0.08*(f.g - 0.5); r.por = mix(0.65, 0.1, gloss);
  r.h = rill*0.0005 + (b.g - 0.5)*0.0012 + (f.g - 0.5)*0.0004*(1.0 - gloss);
}
// --- terracotta: fired clay left bare ---------------------------------------------------------------------------
void mTerracotta(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 n = nzr(P, 1.3), f = nzr(P*1.37, 0.19), c0 = nz(P, 17.0);
  vec3 c = tint * (0.84 + 0.24*(c0.g - 0.5) + 0.2*(n.g - 0.5) + 0.12*(f.g - 0.5)) * (1.0 - 0.3*smoothstep(0.10, 0.04, f.b)*smoothstep(0.45, 0.7, n.g));
  c = mix(c, c*1.35 + 0.03, smoothstep(0.6, 0.85, n.a + 0.3*f.g)*0.3);                             // lime and salts
  float lich = smoothstep(0.56, 0.7, c0.g*0.5 + n.a*0.5) * rmMoss * rmExp;
  c = mix(c, vec3(0.30, 0.30, 0.17), lich*0.45);
  r.alb = c; r.rough = 0.88; r.por = 0.7; r.h = (n.g - 0.5)*0.0015 + (f.g - 0.5)*0.0008;
}
// --- glass: blown, greenish, full of seeds; it is drawn opaque, so the light it lets through is added as a glow ---
void mGlass(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 n = nzr(P, 0.5), f = nzr(P*1.37, 0.08);
  float seed = smoothstep(0.10, 0.04, f.b), swirl = n.a;
  vec3 c = tint*tint * (0.5 + 0.5*n.g);
  r.alb = c*0.35 + 0.05*seed; r.rough = 0.05 + 0.25*smoothstep(0.55, 0.85, n.g*0.7 + f.g*0.4);       // weathered dull in patches
  r.emis = c * (uSunCol*0.045 + vec3(0.05, 0.07, 0.10)*(1.0 - uNight)) * (0.7 + 0.6*swirl) * (1.0 - 0.5*seed);
  r.h = (n.g - 0.5)*0.0008 - seed*0.0004; r.por = 0.0;
}
`;
