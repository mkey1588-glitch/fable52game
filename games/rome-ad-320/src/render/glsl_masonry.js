// Surface shader: brick-faced concrete and the weathering shared by every wall. (Owner: surface materials.)
// uv in metres; uv.y is the height above the foot of the wall, which is what puts damp, splash and wear in place.
export const GLSL_MASONRY = /* glsl */`
// What weather and people do to a wall. n: coarse noise (nz 19 m), m: middle noise (1.7 m), f: fine noise;
// age 0 fresh .. 1 neglected, k = how much of it applies. Returns the damp at the foot (0..1). Materials leave
// their samples in wxN, wxM, wxF, wxAge, wxK and the dispatcher calls this once.
float wallWeather(vec2 P, vec4 n, vec4 m, vec4 f, float age, float k, inout vec3 c, inout float rough){
  float y = P.y; vec3 c0 = c; float r0 = rough;
  vec4 ns = nz2(P, vec2(1.6, 33.0));                                    // dust washed down in streaks where rain reaches
  float streak = (smoothstep(0.5, 0.95, ns.g)*0.12 + ns.a*0.9) * smoothstep(0.15, 0.6, n.a + 0.25*age) * rmExp;
  c = mix(c, c*vec3(0.58, 0.55, 0.50), min(streak, 1.0)*0.4);
  float dh = (0.25 + 1.1*age) * (0.6 + 0.8*n.g) * (0.35 + 0.65*rmExp);  // rising damp and splash-back at the foot
  float damp = 1.0 - smoothstep(dh*0.35, dh, y + (m.g - 0.5)*0.25);
  c = mix(c, c*vec3(0.62, 0.58, 0.52), damp*0.6);
  c = mix(c, vec3(0.105, 0.125, 0.055)*(0.6 + 0.8*m.g), damp*rmMoss*smoothstep(0.42, 0.7, n.g + m.g*0.3)*0.55);   // algae where it stays wet
  float tide = exp(-pow((y - dh)/(0.05 + 0.1*age), 2.0)) * smoothstep(0.4, 0.62, m.g) * age;   // salt blooms along the tide line
  c = mix(c, vec3(0.62, 0.61, 0.56), tide*0.45);
  float splash = smoothstep(0.55, 0.04, y) * (1.0 - smoothstep(0.10, 0.34, f.b)) * rmExp;       // mud thrown up by rain and feet
  c = mix(c, vec3(0.055, 0.045, 0.035), splash*0.55);
  float rub = exp(-pow((y - 1.05)/0.36, 2.0)) * (0.35 + 0.65*n.g);       // passers-by brush along it between hip and shoulder
  c *= 1.0 - rub*0.11; rough -= rub*0.12;
  c = mix(c0, c, k); rough = mix(r0, rough, k);
  return damp;
}

// --- opus testaceum: thin bricks sawn from tiles, mortar beds as thick as the bricks, bonding courses of bipedales ---
void mBrick(vec2 P, vec3 tint, float aaf, inout RM r){
  const float CH = 0.068;                                               // one brick and one bed
  vec4 nc = nz(P, 19.0), nm = nzr(P, 1.7), nf = nzr(P*1.37, 0.26);
  float rowf = P.y/CH, row = floor(rowf), fy = rowf - row; int ir = int(row);
  float bonding = step(0.955, hI(ivec2(ir >> 4, 31))) * step(float(ir & 15), 0.5);
  float len = mix(0.27, 0.59, bonding);
  float xo = P.x/len + 0.5*float(ir & 1) + hI(ivec2(ir, 7))*0.35;
  float bi = floor(xo), fx = xo - bi; int ib = int(bi);
  float j0 = hI(ivec2(ib, ir + 4001))*0.42;                             // bricks differ in length: each joint is shifted
  if (fx < j0) { ib -= 1; fx += 1.0; j0 = hI(ivec2(ib, ir + 4001))*0.42; }
  float j1 = 1.0 + hI(ivec2(ib + 1, ir + 4001))*0.42;
  float rnd = hI(ivec2(ib, ir)), rnd2 = hI(ivec2(ib + 77, ir));
  float ex = (min(fx - j0, j1 - fx))*len - 0.006, ey = (0.30 + 0.03*rnd2 - abs(fy - 0.5))*CH;
  float e = min(ex, ey) + (nm.g - 0.5)*0.004 + (nf.g - 0.5)*0.003;      // metres inside the brick, edges chipped
  float w = max(0.0012, aaf*0.9), inB = smoothstep(-w, w, e);
  float vis = 1.0 - smoothstep(CH*0.07, CH*0.26, aaf);                  // courses under about three pixels beat against the pixel grid: gone before that
  vec3 bcol = mix(vec3(0.385, 0.107, 0.040), vec3(0.604, 0.275, 0.089), rnd);
  bcol = mix(bcol, vec3(0.212, 0.047, 0.024), step(0.84, rnd2)*0.75);   // overfired
  bcol = mix(bcol, vec3(0.672, 0.445, 0.160), max(bonding*0.6, step(rnd2, 0.12)*0.8));   // yellow tile clay
  bcol *= 0.86 + 0.3*(nm.g - 0.5) + 0.22*(nf.g - 0.5) - 0.3*smoothstep(0.11, 0.04, nf.b)*smoothstep(0.4, 0.7, nm.g + 0.4*rnd);
  float grit = nf.r;                                                    // lime mortar with dark and red pozzolana grit
  vec3 mcol = vec3(0.50, 0.45, 0.36)*(0.8 + 0.3*nm.g); mcol = mix(mcol, vec3(0.16, 0.07, 0.05), smoothstep(0.72, 0.85, grit)*0.7);
  mcol = mix(mcol, vec3(0.78, 0.76, 0.70), smoothstep(0.25, 0.1, grit)*0.5);
  vec3 avg = mix(vec3(0.43, 0.17, 0.065), vec3(0.47, 0.42, 0.34), 0.45);
  vec3 c = mix(avg, mix(mcol, bcol, inB), vis) * tint * (0.86 + 0.26*(nc.g - 0.5));
  float age = vn(P*0.047 + 17.0), rough = 0.93;
  wxN = nc; wxM = nm; wxF = nf; wxAge = age; wxK = 1.0;
  float bloom = smoothstep(0.5, 0.8, nc.a + 0.4*age) * smoothstep(0.3, 1.6, P.y) * inB * vis;   // salts drying out on the brick faces
  c = mix(c, vec3(0.55, 0.53, 0.49), bloom*0.3);
  r.alb = c; r.rough = rough - 0.05*inB; r.por = 0.75;
  r.h = (smoothstep(-0.002, 0.005, e)*0.0045 + (nf.g - 0.5)*0.0012*inB + (grit - 0.5)*0.0012*(1.0 - inB)) * vis;
}
`;
