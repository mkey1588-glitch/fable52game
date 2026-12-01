// Surface shader: the painted front of distant housing. uv = (bay, storey); the wall itself is lime render
// (sampled in metres by the caller), this paints what stands in it. The cell decisions - which bays are shops
// or doors, which windows exist, which are shuttered, which are lit - use the same hashes and thresholds as
// fabric/common.js, and the openings keep the frozen rectangles listed there. (Owner: surface materials.)
export const GLSL_FACADE = /* glsl */`
float fBox(vec2 f, vec2 a, vec2 b, float w){ vec2 s = smoothstep(a - w, a + w, f) * (1.0 - smoothstep(b - w, b + w, f)); return s.x*s.y; }
void facadePaint(vec2 uvb, vec3 tint, inout RM r){
  float bay = floor(uvb.x), st = floor(uvb.y); vec2 f = fract(uvb); int ib = int(bay), is = int(st);
  float w = clamp(max(fwidth(uvb.x), fwidth(uvb.y))*0.75, 0.003, 0.5);                  // every painted edge is a pixel wide at least
  float fine = 1.0 - smoothstep(0.02, 0.08, w);                                          // small things fade out with distance
  float h = hI(ivec2(ib, is)), hb = hI(ivec2(ib >> 6, 77)), h2 = hI(ivec2(ib + 7, is + 23));
  vec3 woodC = mix(vec3(0.065, 0.038, 0.022), vec3(0.19, 0.10, 0.045), hb);
  vec3 shutC = hb < 0.6 ? mix(vec3(0.085, 0.052, 0.028), vec3(0.16, 0.085, 0.038), fract(hb*7.0)) : vec3(0.05, 0.068, 0.045);
  vec3 stoneC = vec3(0.60, 0.54, 0.42), c = r.alb * (0.93 + 0.14*hI(ivec2(ib >> 4, is + 500)));   // each floor was last rendered in another year
  float open = 0.0, lit = 0.0, dark = 0.0, rough = r.rough;
  float nightK = smoothstep(0.3, 0.6, uNight);
  if (st < 0.5) {                                                                        // ---- ground floor: shop or street door
    float isShop = step(h, 0.72);
    float dado = step(f.y, 0.30) * step(0.55, hI(ivec2(int(floor(uvb.x/64.0)), 5)));     // red dado, scuffed and splashed
    c = mix(c, c*vec3(0.42, 0.105, 0.065)*1.6*(0.8 + 0.4*f.y/0.3), dado*0.85);
    if (isShop > 0.5) {
      open = fBox(f, vec2(0.14, -1.0), vec2(0.86, 0.70), w);
      float late = step(h2, 0.17);                                                       // taverns and wine shops stay open after dark
      vec3 inC = mix(vec3(0.085, 0.07, 0.055), vec3(0.010, 0.009, 0.008), smoothstep(0.0, 0.42, f.y));   // daylight reaches the floor inside
      float counter = fBox(f, vec2(0.14, -1.0), vec2(0.14 + 0.3 + 0.2*h2, 0.25), w) * fine;               // masonry counter across part of the front
      inC = mix(inC, mix(c*0.55, vec3(0.5, 0.46, 0.38), step(0.22, f.y)), counter);
      vec3 goods = h2 < 0.33 ? vec3(0.45, 0.16, 0.06) : (h2 < 0.66 ? vec3(0.42, 0.33, 0.12) : vec3(0.20, 0.26, 0.10));
      inC = mix(inC, goods, fBox(f, vec2(0.18, 0.25), vec2(0.40 + 0.2*h2, 0.31), w) * fine * 0.8);
      float plank = 0.75 + 0.25*step(0.5, fract(f.x*14.0));                              // boards slotted into the sill at night
      inC = mix(inC, woodC*1.3*mix(1.0, plank, fine), nightK*(1.0 - late));
      c = mix(c, inC, open); dark = open*(1.0 - nightK*(1.0 - late)); lit = open*late*0.8;
      c = mix(c, woodC, fBox(f, vec2(0.11, 0.70), vec2(0.89, 0.755), w));                // timber lintel
      float aw = step(0.55, fract(h2*5.3)) * (1.0 - nightK);                             // an awning let down over the front by day
      vec3 awC = fract(h*9.7) < 0.35 ? vec3(0.32, 0.045, 0.03) : (fract(h*9.7) < 0.6 ? vec3(0.55, 0.36, 0.07) : (fract(h*9.7) < 0.8 ? vec3(0.05, 0.11, 0.19) : vec3(0.62, 0.55, 0.40)));
      float scal = 0.02*abs(sin(f.x*44.0))*fine, awM = fBox(f, vec2(0.10, 0.58 + scal), vec2(0.90, 0.80), w) * aw;
      c = mix(c, c*0.55, fBox(f, vec2(0.12, 0.40), vec2(0.88, 0.60), max(w, 0.06)) * aw * 0.8);          // its shade
      c = mix(c, awC*(0.8 + 0.25*step(0.5, fract(f.x*9.0))*fine)*(0.75 + 0.5*(f.y - 0.58)/0.22), awM);
      dark *= 1.0 - awM; open *= 1.0 - awM; lit *= 1.0 - awM;
      float mz = fBox(f, vec2(0.38, 0.80), vec2(0.62, 0.92), w); c = mix(c, vec3(0.012), mz*0.93); dark = max(dark, mz); open = max(open, mz);
      c = mix(c, stoneC*0.8, fBox(f, vec2(0.36, 0.775), vec2(0.64, 0.80), w) * fine);
    } else {
      float frame = fBox(f, vec2(0.293, -1.0), vec2(0.707, 0.605), w), leaf = fBox(f, vec2(0.34, -1.0), vec2(0.66, 0.56), w);
      c = mix(c, stoneC*(0.85 + 0.15*h2), frame);
      vec3 door = woodC * (0.8 + 0.3*step(0.5, fract(f.x*18.75 + 0.5))*fine) * (1.0 - 0.35*fBox(f, vec2(0.37, 0.06), vec2(0.63, 0.50), 0.01)*fine*step(0.5, h2));
      c = mix(c, door*0.8, leaf); c = mix(c, vec3(0.01), leaf*step(abs(f.x - 0.5), 0.004 + w*0.5)*fine);  // the two leaves meet
    }
    c *= 1.0 - 0.28*smoothstep(0.16, 0.0, f.y)*(1.0 - open);                              // splash and dirt along the pavement
  } else {                                                                               // ---- upper storeys
    c *= 1.0 - 0.14*(1.0 - smoothstep(0.0, 0.035 + w, f.y))*fine;                        // floor line
    if (h < 0.80) {
      float win = fBox(f, vec2(0.35, 0.30), vec2(0.65, 0.74), w);
      float shut = step(0.45, hI(ivec2(ib + 19, is + 3)));
      float run = fBox(f, vec2(0.34, -0.2), vec2(0.66, 0.29), max(w, 0.02)) * smoothstep(0.0, 0.28, f.y) * (0.35 + 0.65*step(0.4, fract(f.x*23.0 + h*9.0)));
      c = mix(c, c*vec3(0.62, 0.58, 0.52), run*0.4*fine + 0.1*run);                       // dirt washed off the sill
      c = mix(c, stoneC, fBox(f, vec2(0.325, 0.272), vec2(0.675, 0.30), w));             // projecting sill, its shadow beneath
      c *= 1.0 - 0.3*fBox(f, vec2(0.33, 0.235), vec2(0.68, 0.272), max(w, 0.012))*fine;
      vec3 leafC = shutC * (0.8 + 0.3*step(0.5, fract(f.x*26.7))*fine) * (0.85 + 0.3*h2);
      float folded = (1.0 - shut) * step(h, 0.5) * (fBox(f, vec2(0.20, 0.30), vec2(0.35, 0.74), w) + fBox(f, vec2(0.65, 0.30), vec2(0.80, 0.74), w));
      c = mix(c, leafC, folded);                                                         // leaves folded back against the wall
      vec3 room = mix(vec3(0.011, 0.010, 0.009), vec3(0.07, 0.058, 0.045), smoothstep(0.62, 0.30, f.y)*smoothstep(0.35, 0.5, f.x)*0.7);   // light falls in on the far jamb and the floor
      vec3 closed = leafC * (1.0 - 0.6*step(abs(f.x - 0.5), 0.004 + w*0.4)*fine) * (0.9 + 0.1*step(0.52, f.y));
      c = mix(c, mix(room, closed, shut), win);
      float cloth = step(h2, 0.09) * fBox(f, vec2(0.37, 0.10), vec2(0.60, 0.285), w) * fine;   // washing over the sill
      c = mix(c, mix(vec3(0.60, 0.55, 0.43), vec3(0.36, 0.10, 0.07), step(0.5, fract(h2*40.0))), cloth);
      open = win*(1.0 - shut); dark = open; lit = open;
    }
  }
  float on = step(hI(ivec2(ib + 41, is + 11)), uLit) * uNight;
  float flick = 0.86 + 0.14*sin(uTime*(5.0 + 4.0*h2) + h*40.0) * sin(uTime*1.3 + h2*20.0);
  vec3 lamp = vec3(1.0, 0.34, 0.065) * (0.6 + 0.9*smoothstep(0.75, 0.25, f.y)*(0.6 + 0.4*sin(f.x*9.0 + h*6.0)));    // brightest low down where the lamp stands
  r.alb = c; r.rough = mix(rough, 1.0, dark); r.emis += lamp * lit * on * flick * 0.42;
}
// First-generation entry, kept for callers outside this file.
void mFacade(vec2 uvb, vec2 Pm, vec3 tint, float aaf, inout RM r){ mPlaster(Pm, tint, aaf, r); facadePaint(uvb, tint, r); }
`;
