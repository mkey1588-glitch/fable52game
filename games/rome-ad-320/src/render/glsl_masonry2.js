// Surface shader: squared stone (travertine, tufa), reticulate facing and bare concrete. (Owner: surface materials.)
export const GLSL_MASONRY2 = /* glsl */`
// --- generic ashlar: blocks bh x bl; returns metres to the nearest joint -------------------------------------
float ashlar(vec2 P, float bh, float bl, out ivec2 id, out vec2 f){
  float rowf = P.y/bh; float row = floor(rowf);
  float xo = P.x/bl + 0.5*mod(row,2.0) + (hI(ivec2(int(row), 3)) - 0.5)*0.3;
  float bi = floor(xo); id = ivec2(int(bi), int(row)); f = vec2(xo - bi, rowf - row);
  vec2 e = min(f, 1.0 - f) * vec2(bl, bh);
  return min(e.x, e.y);
}
// --- travertine: bedded, strung with voids, close-jointed -----------------------------------------------------
void mTravertine(vec2 P, vec3 tint, float aaf, inout RM r){
  ivec2 id; vec2 f; float e = ashlar(P, 0.59, 1.48, id, f);
  float rnd = hI(id), rnd2 = hI(id + 37), vis = aaVis(0.5, aaf);
  vec2 Pb = P + vec2(rnd*7.0, rnd2*3.0);                                // every block comes from another bed of the quarry
  vec4 nm = nzr(P, 1.7), nb = nz2(Pb, vec2(2.6, 0.33)), nv = nz2(Pb, vec2(0.52, 0.15)), nf = nzr(P*1.37, 0.26);
  float joint = lineMask(e + (nm.g - 0.5)*0.004, 0.005, aaf) * vis;
  float chip = smoothstep(0.02, 0.0, e) * smoothstep(0.5, 0.8, nf.g + 0.3*nm.g) * vis;                 // knocked arrises
  float vt = 0.04 + 0.34*nv.g, voids = smoothstep(vt, vt - 0.12, nv.b) * smoothstep(0.38, 0.62, nb.g + 0.25*nb.a);    // pores strung along certain beds
  float fine = smoothstep(0.10, 0.04, nf.b) * smoothstep(0.45, 0.7, nm.g) * 0.6;
  vec3 c = tint * (0.82 + 0.14*(rnd - 0.5) + 0.24*(nb.g - 0.5) + 0.10*(nm.g - 0.5) + 0.06*(nf.g - 0.5));
  c = mix(c, c*vec3(1.05, 0.95, 0.80), smoothstep(0.35, 0.8, nb.a)*0.45);                    // honey-coloured seams
  c *= (1.0 - 0.62*voids) * (1.0 - 0.3*fine); c = mix(c, c*0.38, joint); c = mix(c, c*1.12, chip*(1.0 - joint));
  float age = vn(P*0.047 + 17.0), rough = 0.74;
  wxN = nb; wxM = nm; wxF = nf; wxAge = age; wxK = 1.0;
  float patina = smoothstep(0.35, 0.75, nb.g*0.5 + nm.g*0.3 + age*0.5) * rmExp;              // grey skin where rain and dust work on it
  c = mix(c, dot(c, vec3(0.33))*vec3(0.80, 0.79, 0.76), patina*0.4);
  r.alb = c; r.rough = rough + 0.2*voids; r.por = 0.6;
  r.h = -joint*0.004 - chip*0.002 - voids*0.0045 - fine*0.0008 + (nb.g - 0.5)*0.0008*vis + (nf.g - 0.5)*0.0005;
}
// --- tufa in squared blocks: soft, granular, full of lapilli; arrises rounded, joints weathered open ----------
void mTufa(vec2 P, vec3 tint, float aaf, inout RM r){
  ivec2 id; vec2 f; float e = ashlar(P, 0.59, 1.18, id, f);
  float rnd = hI(id), vis = aaVis(0.5, aaf);
  vec4 nc = nz(P, 19.0), nm = nzr(P + rnd*5.0, 1.7), nf = nzr(P*1.37, 0.26);
  float ee = e + (nm.g - 0.5)*0.034 + (nf.g - 0.5)*0.006;
  float joint = (1.0 - smoothstep(0.003, 0.026, ee)) * vis;
  float clast = smoothstep(0.30, 0.12, nm.b), dark = step(0.5, nm.r);                          // scoria and pumice in the matrix
  float pore = smoothstep(0.13, 0.04, nf.b) * (0.3 + 0.7*smoothstep(0.35, 0.65, nm.g));
  float cav = smoothstep(0.60, 0.80, nm.g) * smoothstep(0.45, 0.7, nc.g);                     // hollows eaten out by weather
  vec3 c = tint * (0.80 + 0.30*(rnd - 0.5) + 0.34*(nm.g - 0.5) + 0.22*(nf.g - 0.5));
  c = mix(c, mix(c*1.45 + 0.03, c*0.42, dark), clast*0.7);
  c *= (1.0 - 0.45*pore) * (1.0 - 0.35*cav); c = mix(c, c*0.34, joint);
  float age = 0.35 + 0.65*vn(P*0.047 + 17.0), rough = 0.96;
  wxN = nc; wxM = nm; wxF = nf; wxAge = age; wxK = 1.0;
  float lichen = smoothstep(0.52, 0.66, nc.g*0.55 + nm.a*0.6) * rmMoss * rmExp;               // crusts of lichen, moss in the joints
  c = mix(c, mix(vec3(0.33, 0.31, 0.16), vec3(0.46, 0.45, 0.38), nm.r), lichen*0.55);
  c = mix(c, vec3(0.085, 0.11, 0.045), joint*rmMoss*rmExp*smoothstep(3.0, 0.2, P.y)*0.7);
  r.alb = c; r.rough = rough; r.por = 0.9;
  r.h = -joint*0.014 - cav*0.006 - pore*0.0015 + clast*0.0012 + (nm.g - 0.5)*0.004*vis + (nf.g - 0.5)*0.0012;
}
// --- opus reticulatum: 7 cm tufa pyramids set on the diagonal -------------------------------------------------
void mRetic(vec2 P, vec3 tint, float aaf, inout RM r){
  vec2 q = vec2(P.x + P.y, P.x - P.y) / 0.099;
  ivec2 id = ivec2(floor(q)); vec2 f = fract(q); vec2 e2 = min(f, 1.0 - f);
  vec4 nc = nz(P, 19.0), nm = nzr(P, 1.7), nf = nzr(P*1.37, 0.26);
  float vis = 1.0 - smoothstep(0.012, 0.035, aaf), rnd = hI(id);
  float e = min(e2.x, e2.y)*0.07 + (nf.g - 0.5)*0.004;
  float w = max(0.0015, aaf*0.75), joint = (1.0 - smoothstep(0.004 - w, 0.007 + w, e)) * vis;
  vec3 stone = tint * mix(vec3(0.72, 0.74, 0.76), vec3(1.2, 1.12, 0.98), rnd) * (0.9 + 0.3*(nf.g - 0.5) - 0.3*smoothstep(0.11, 0.04, nf.b)*smoothstep(0.4, 0.65, nm.g));
  vec3 c = mix(stone, vec3(0.44, 0.41, 0.34)*(0.8 + 0.4*nf.r), joint) * (0.88 + 0.24*(nc.g - 0.5) + 0.1*(nm.g - 0.5));
  float age = vn(P*0.047 + 17.0), rough = 0.95;
  wxN = nc; wxM = nm; wxF = nf; wxAge = age; wxK = 1.0;
  r.alb = c; r.rough = rough; r.por = 0.85;
  r.h = (smoothstep(0.004, 0.012, e)*0.004 + (nf.g - 0.5)*0.001) * vis;
}
// --- opus caementicium: fist-sized rubble in lime mortar, laid in lifts ---------------------------------------
void mConcrete(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 nc = nz(P, 19.0), nm = nzr(P, 3.1), nf = nzr(P*1.37, 0.26);
  float stone = smoothstep(0.42, 0.20, nm.b), kind = nm.r;                                    // caementa: tufa, tile, travertine chips
  float lift = (1.0 - smoothstep(0.0, 0.025, abs(fract(P.y/0.9 + 0.1*nc.g) - 0.5))) * aaVis(0.4, aaf);
  vec3 mort = tint * (0.80 + 0.24*(nc.g - 0.5) + 0.2*(nf.r - 0.5));
  vec3 sc = kind < 0.6 ? vec3(0.30, 0.25, 0.16) : (kind < 0.75 ? vec3(0.33, 0.14, 0.075) : vec3(0.50, 0.46, 0.38));
  vec3 c = mix(mort, sc*(0.8 + 0.5*nf.g), stone*0.6); c *= 1.0 - lift*0.22 - 0.25*smoothstep(0.11, 0.04, nf.b)*smoothstep(0.4, 0.65, nm.g);
  float age = vn(P*0.047 + 17.0), rough = 0.95;
  wxN = nc; wxM = nm; wxF = nf; wxAge = age; wxK = 1.0;
  r.alb = c; r.rough = rough; r.por = 0.8;
  r.h = stone*0.004 - lift*0.003 + (nf.g - 0.5)*0.0015 + (nm.g - 0.5)*0.003;
}
`;
