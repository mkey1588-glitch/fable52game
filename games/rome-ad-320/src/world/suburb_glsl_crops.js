// Terrain shader, part 2a: what grows in one field in the middle of May. (Included before suburb_glsl_fields.js.)
// c: 0 wheat  1 barley  2 fallow  3 hay meadow  4 beans  5 vines  6 olives  7 orchard  8 garden beds  9 pasture
//    10 marsh  11 scrub and wood.   fl: metres in the field's own frame (x across the rows, y along them).
// hh: three numbers of the field's own (0..1).
// Far off, neighbouring pixels lie in different fields, so nothing there may branch on the crop: tones come from
// tables. Rows, swathes, beds and blades are worked out only where a pixel is under 2.5 m (aaf) and fields are wide.
export const CROP = { WHEAT: 0, BARLEY: 1, FALLOW: 2, HAY: 3, BEANS: 4, VINES: 5, OLIVES: 6, ORCHARD: 7, BEDS: 8, PASTURE: 9, MARSH: 10, SCRUB: 11 };
// Tones per crop (sRGB): from, to (by the drift of the ground and the field's own number), and a second tone that
// comes in with the drift - weeds in the fallow, dry patches on the pasture, pools in the marsh, thickets.
export const TONE_A = [[0.43, 0.50, 0.25], [0.60, 0.59, 0.34], [0.39, 0.31, 0.23], [0.33, 0.44, 0.20], [0.29, 0.40, 0.21], [0.42, 0.41, 0.27], [0.53, 0.51, 0.37], [0.34, 0.44, 0.21], [0.40, 0.44, 0.28], [0.40, 0.46, 0.24], [0.42, 0.50, 0.24], [0.49, 0.50, 0.29]];
export const TONE_B = [[0.60, 0.58, 0.32], [0.72, 0.66, 0.40], [0.50, 0.43, 0.32], [0.46, 0.51, 0.26], [0.37, 0.46, 0.24], [0.46, 0.44, 0.28], [0.45, 0.47, 0.31], [0.42, 0.47, 0.25], [0.43, 0.46, 0.30], [0.54, 0.52, 0.32], [0.64, 0.58, 0.38], [0.56, 0.49, 0.35]];
const TONE_S = [[0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.42, 0.46, 0.26], [0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.57, 0.52, 0.35], [0.37, 0.40, 0.35], [0.22, 0.31, 0.15]];
// Linear-light literals: the shader mixes in linear light and never raises a variable to a power.
export const lin = (c) => 'vec3(' + c.map((v) => Math.pow(v, 2.2).toFixed(4)).join(', ') + ')';
const table = (name, rows) => `const vec3 ${name}[12] = vec3[12](${rows.map(lin).join(', ')});`;
export const LAND_CROPS_GLSL = /* glsl */`
${table('LCA', TONE_A)}
${table('LCB', TONE_B)}
${table('LCS', TONE_S)}
// The tone of the field: all that can be seen of it from far off. big, m2: the drift of the ground and the second
// tone it brings (pools, thickets, weeds), kept for romeCropDetail.
RM romeCrop(int c, vec2 fl, vec2 P, vec3 hh, float aaf, out float big, out float m2){
  RM r = romeRM();
  big = aaf < 9.0 ? romeMot(P*0.021 + hh.z*31.0, aaf) : 0.5;     // drifts of better and poorer ground, while they can be told apart
  vec3 col = mix(LCA[c], LCB[c], clamp(hh.y*0.8 + big*0.5 - 0.15, 0.0, 1.0));
  // the second tone comes in with the drift: weeds (fallow), dry patches (pasture), pools (marsh), thickets (scrub)
  vec3 M = c == 2 ? vec3(0.45, 0.7, 0.6) : c == 9 ? vec3(0.5, 0.75, 0.6) : c == 10 ? vec3(0.62, 0.72, 0.9) : c == 11 ? vec3(0.41, 0.47, 1.0) : vec3(2.0, 3.0, 0.0);
  m2 = smoothstep(M.x, M.y, big + hh.x*(c == 10 ? 0.1 : 0.3))*M.z; float pool = c == 10 ? m2 : 0.0;
  vec3 T = vec3(c == 2 ? 0.98 : 0.95, c == 2 ? 1.0 : c == 5 || c == 8 ? 0.85 : 0.5, c < 2 ? 1.0 : c == 4 ? 0.3 : 0.0);        // roughness, porosity, sway in the wind
  col = mix(col, LCS[c], m2);
  float along = fl.y*(hh.x > 0.5 ? 1.0 : -1.0) - (hh.y - 0.5)*70.0, mown = c == 3 ? smoothstep(-1.5, 1.5, along) : 0.0;
  col = mix(col, SRGB(vec3(0.55,0.56,0.36)), mown*0.9);                                             // the hay is mown from one end
  col *= 1.0 + 0.05*T.z*romeWave(dot(P, uWind.xy)*0.008 - uTime*(0.095 + 0.024*uWind.z) + big);   // wind running over the corn
  r.rough = mix(T.x, 0.05, pool); r.por = T.y*(1.0 - pool);
  r.alb = col; return r;
}
// Everything finer than the tone: trees, rows, swathes, blades. Called for pixels under 4 m only, and last of all,
// so that the far landscape does not pay for it. col and h come in as the field's tone and relief and go out detailed.
void romeCropDetail(int c, vec2 fl, vec2 P, vec3 hh, float aaf, float big, float m2, inout vec3 col, inout float h){
  float pool = c == 10 ? m2 : 0.0, along = fl.y*(hh.x > 0.5 ? 1.0 : -1.0) - (hh.y - 0.5)*70.0, mown = c == 3 ? smoothstep(-1.5, 1.5, along) : 0.0;
  RM r = romeRM(); r.h = h;
  if (c == 6 || c == 7) {                            // olives thirty feet apart in quincunx, fruit trees closer set
    float sp = c == 6 ? 9.0 : 6.5; vec2 q = fl / sp; q.x += 0.5*mod(floor(q.y), 2.0); ivec2 cq = ivec2(floor(q));
    float d = length(fract(q) - 0.5 - (vec2(hI(cq + 3), hI(cq + 11)) - 0.5)*0.25)*sp, rad = (c == 6 ? 2.7 : 2.0)*(0.75 + 0.5*hI(cq + 29));
    float can = 1.0 - smoothstep(rad - 0.5 - aaf*0.5, rad + aaf*0.5, d), vt = 1.0 - smoothstep(2.0, 3.2, aaf);
    vec3 gr = col*1.14, tree = (c == 6 ? SRGB(vec3(0.37,0.42,0.32)) : SRGB(vec3(0.25,0.37,0.17)))*(0.8 + 0.4*hI(cq + 41));
    col = mix(col, mix(gr*(1.0 - 0.3*(1.0 - smoothstep(rad*0.9, rad*1.9, d))), tree, can), vt); r.h = can*0.5*vt;
  }
  if (c >= 9) {                                                      // thickets, thorn bushes on the pasture, tussocks of the marsh
    float mid = vn(P*0.15 + hh.z*7.0), vm = aaVis(3.0, aaf);
    float bush = c == 9 ? smoothstep(0.64, 0.72, mid)*smoothstep(0.35, 0.6, big) : c == 11 ? m2*mid : c == 10 ? (1.0 - pool)*0.4 : 0.0;
    if (c == 9) col = mix(col, SRGB(vec3(0.23,0.31,0.16)), bush*0.85*vm); else if (c == 11) col *= 1.0 + (mid - 0.5)*0.7*m2*vm;
    r.h += bush*0.5*vm;
  }
  if (aaf < 1.4) {                                                   // rows, swathes, beds: gone by the time a pixel is as wide as they are apart
    float v1 = aaVis(1.2, aaf)*(1.0 - smoothstep(1.0, 1.4, aaf)), v0 = aaVis(0.1, aaf), vr = 1.0 - smoothstep(0.7, 1.4, aaf);
    if (c <= 1 || c == 4) {                                          // a standing crop on ridged lands
      float ridge = 0.5 + 0.5*cos(fl.x*5.236), stalk = vn(vec2(fl.x*31.0, fl.y*7.0));
      col *= (1.0 - 0.14*(1.0 - ridge)*v1)*(1.0 + (stalk - 0.5)*0.5*v0); r.h = ridge*0.03*v1 + stalk*0.02*v0;
    } else if (c == 2) {                                             // ploughed twice since winter
      float fur = cos(fl.x*11.42), clod = vn(P*8.0), vf = aaVis(0.55, aaf);
      col *= (1.0 + 0.16*fur*vf)*(1.0 + (clod - 0.5)*0.3*v0); r.h = fur*0.025*vf + clod*0.01*v0;
    } else if (c == 3 || c == 9 || c == 10) {                        // grass, reeds
      float tuft = vn(P*(c == 10 ? 3.0 : 1.4)), blade = vn(P*38.0), vb = aaVis(0.05, aaf);
      col *= mix(1.0, (0.9 + 0.2*tuft*v1)*(0.86 + 0.28*blade*vb), 1.0 - pool); r.h += (blade*0.01*vb + tuft*0.03*v1)*(1.0 - pool);
      float fw = step(0.9, vn(P*5.3 + 17.0))*step(0.5, vn(P*0.31))*aaVis(0.2, aaf)*(1.0 - mown);    // buttercups, daisies
      col = mix(col, mix(vec3(0.72,0.66,0.2), vec3(0.72,0.7,0.66), step(0.5, hI(ivec2(floor(P*0.2))))), fw*(c == 3 ? 0.6 : 0.2));
      if (c == 3) {                                                  // swathes drying; cocks on the ground mown first
        float sw = smoothstep(0.55, 0.9, 0.5 + 0.5*cos(fl.x*2.094))*aaVis(1.5, aaf)*(1.0 - smoothstep(14.0, 22.0, along))*mown;
        col = mix(col, SRGB(vec3(0.76,0.70,0.47)), sw*0.8);
        vec2 q = fl / 8.0; ivec2 cq = ivec2(floor(q));
        float d = length(fract(q) - 0.5 - (vec2(hI(cq), hI(cq + 7)) - 0.5)*0.4)*8.0, cock = (1.0 - smoothstep(0.75, 1.05, d))*smoothstep(20.0, 26.0, along)*vr;
        col = mix(col, SRGB(vec3(0.67,0.60,0.37))*(1.15 - 0.3*d), cock); r.h += cock*(1.0 - d)*0.6;
      } else if (c == 9) col = mix(col, SRGB(vec3(0.55,0.47,0.34)), (1.0 - smoothstep(0.008, 0.024, abs(vn(P*0.045 + hh.z*20.0) - 0.5)))*0.55*vr);   // sheep walks
    } else if (c == 5) {                                             // vines on stakes, rows eight feet apart, hoed between
      float lump = vn(vec2(floor(fl.x/2.4)*7.3, fl.y*0.85)), band = (1.0 - smoothstep(0.14, 0.23, abs(fract(fl.x/2.4) - 0.5)))*smoothstep(0.12, 0.4, lump);
      vec3 soil = SRGB(vec3(0.46,0.39,0.29))*(0.9 + 0.2*big)*(1.0 + (vn(P*8.0) - 0.5)*0.3*v0);
      col = mix(col, mix(soil, mix(SRGB(vec3(0.32,0.44,0.20)), SRGB(vec3(0.44,0.53,0.25)), lump), band), vr); r.h = band*0.12*vr;
    } else if (c == 8) {                                             // market garden: beds ten feet wide between trodden paths
      vec2 q = vec2(fl.x/3.0, fl.y/8.0), f = fract(q); float k = hI(ivec2(floor(q)) + ivec2(int(hh.z*900.0), 5));
      float bed = smoothstep(0.09, 0.14, f.x)*smoothstep(0.91, 0.86, f.x)*smoothstep(0.03, 0.06, f.y)*smoothstep(0.97, 0.94, f.y);
      vec3 pl = k < 0.2 ? SRGB(vec3(0.33,0.27,0.21)) : k < 0.42 ? SRGB(vec3(0.47,0.59,0.29)) : k < 0.62 ? SRGB(vec3(0.36,0.47,0.30)) : k < 0.82 ? SRGB(vec3(0.42,0.53,0.32)) : SRGB(vec3(0.31,0.43,0.22));
      vec2 pp = fract(fl*vec2(2.2, 2.6) + vec2(0.0, 0.5*floor(fl.x*2.2))) - 0.5;                                // plants set out in staggered rows
      float dots = k < 0.2 ? 1.0 : mix(1.0, 1.0 - smoothstep(0.26, 0.42, length(pp)), aaVis(0.3, aaf));
      col = mix(col, mix(SRGB(vec3(0.55,0.48,0.37)), mix(SRGB(vec3(0.33,0.27,0.21)), pl, 0.45 + 0.55*dots), bed), vr); r.h = bed*0.06*vr;
    }
  }
  h = r.h;
}
`;
