// Surface shader: bare ground and poured floors. mGround is also called by the terrain shader (inside
// per-pixel branches: no screen derivatives in here). (Owner: surface materials.)
export const GLSL_GROUND = /* glsl */`
void mGround(int m, vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 nc = nz(P, 23.0), nm = nzr(P, 2.1), nf = nzr(P*1.37, 0.27);
  float big = vn(P*0.06 + 5.0);
  if (m == 11) {                                           // trodden earth: stones working up, hollows that hold water, chaff and dung
    float peb = smoothstep(0.17, 0.07, nf.b) * step(0.3, nm.r), stone = smoothstep(0.12, 0.05, nm.b);
    vec3 c = vec3(0.235, 0.165, 0.092) * (0.78 + 0.4*(nc.g - 0.5) + 0.3*(nm.g - 0.5) + 0.22*(nf.g - 0.5));
    c = mix(c, vec3(0.125, 0.115, 0.075), smoothstep(0.45, 0.8, big)*0.5);                        // darker, damper stretches
    c = mix(c, vec3(0.30, 0.28, 0.24)*(0.7 + 0.6*nf.r), max(peb*0.8, stone*0.85));
    c = mix(c, vec3(0.36, 0.30, 0.16), smoothstep(0.72, 0.9, nf.a)*smoothstep(0.4, 0.6, nm.g)*0.5);  // chaff
    float crackle = smoothstep(0.5, 0.75, nm.a) * smoothstep(0.55, 0.8, nc.a);                      // dried mud crazes
    r.alb = c*(1.0 - 0.3*crackle)*tint; r.rough = 0.97; r.por = 1.0;
    r.h = (nm.g - 0.5)*0.012 + (nc.g - 0.5)*0.03 + peb*0.003 + stone*0.008 + (nf.g - 0.5)*0.002 - crackle*0.002;
  } else if (m == 12) {                                    // grass in May: blades, clover, bare patches, daisies
    float blade = nf.a*0.8 + (nf.g - 0.5)*0.7, bare = smoothstep(0.62, 0.82, nc.g*0.6 + nm.g*0.5 + (big - 0.5)*0.3);
    vec3 c = mix(vec3(0.115, 0.165, 0.035), vec3(0.235, 0.24, 0.06), nm.g*0.6 + nc.g*0.4);
    c = mix(c, vec3(0.06, 0.12, 0.03), smoothstep(0.55, 0.75, nm.a)*0.5);                          // clover and darker tufts
    c *= 0.72 + 0.6*clamp(blade, 0.0, 1.0);
    c = mix(c, vec3(0.80, 0.80, 0.72), smoothstep(0.075, 0.03, nf.b)*step(0.62, nm.r)*(1.0 - bare)*0.9);   // daisies
    c = mix(c, vec3(0.26, 0.20, 0.115)*(0.8 + 0.4*nf.g), bare*0.8);
    r.alb = c*tint; r.rough = 0.92; r.por = 0.5; r.h = clamp(blade, 0.0, 1.0)*0.012*(1.0 - bare) + (nm.g - 0.5)*0.02;
  } else {                                                 // sand: wind and rake ripples, footprints, damp patches
    float damp = smoothstep(0.55, 0.8, nc.g*0.6 + big*0.5), foot = smoothstep(0.30, 0.12, nm.b);
    float grain = nf.r - 0.5;
    vec3 c = vec3(0.70, 0.565, 0.32) * (0.9 + 0.16*(nm.g - 0.5) + 0.16*grain + 0.1*(nc.g - 0.5));
    c = mix(c, c*vec3(0.80, 0.78, 0.74), damp*0.55); c *= 1.0 - 0.12*foot;
    r.alb = c*tint; r.rough = 0.97; r.por = 0.9; r.h = (nm.g - 0.5)*0.014 + (nm.a - 0.3)*0.006 - foot*0.012 + grain*0.0012;
  }
}
// --- wet dirt, dung and refuse --------------------------------------------------------------------------------
void mMud(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 nm = nzr(P, 1.5), nf = nzr(P*1.37, 0.21);
  float wetK = smoothstep(0.35, 0.65, nm.g), lump = smoothstep(0.3, 0.1, nm.b), straw = smoothstep(0.75, 0.92, nf.a);
  vec3 c = tint * (0.7 + 0.5*(nm.g - 0.5) + 0.3*(nf.g - 0.5)) * (1.0 - 0.35*wetK);
  c = mix(c, vec3(0.36, 0.30, 0.15), straw*0.6);
  r.alb = c; r.rough = mix(0.9, 0.28, wetK*(1.0 - straw)); r.por = 1.0; r.h = (nm.g - 0.5)*0.02 + lump*0.01 + (nf.g - 0.5)*0.002;
}
// --- charcoal under ash -----------------------------------------------------------------------------------------
void mAsh(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 nm = nzr(P, 0.7), nf = nzr(P*1.37, 0.12);
  float coal = smoothstep(0.42, 0.16, nm.b), crack = smoothstep(0.6, 0.9, nf.a)*coal, dust = smoothstep(0.35, 0.7, nm.g*0.6 + nf.g*0.5);
  vec3 c = mix(tint*(0.5 + 0.8*nf.g), vec3(0.012, 0.012, 0.014), coal*0.85); c = mix(c, vec3(0.42, 0.41, 0.40), dust*0.6*(1.0 - 0.6*coal));
  r.alb = c*(1.0 - 0.5*crack); r.rough = mix(0.98, 0.6, coal*(1.0 - dust)); r.por = 0.9; r.h = coal*0.012 - crack*0.002 + (nf.g - 0.5)*0.002;
}
// --- rammed gravel: river pebbles and chips beaten into earth ----------------------------------------------------
void mGravel(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 nc = nz(P, 19.0), nm = nzr(P, 1.1), nf = nzr(P*1.37, 0.3);
  float big = smoothstep(0.34, 0.14, nm.b), small = smoothstep(0.30, 0.12, nf.b);
  float kind = fract(nm.g*5.0 + nf.g*2.0);
  vec3 sc = kind < 0.4 ? vec3(0.33, 0.31, 0.28) : (kind < 0.7 ? vec3(0.22, 0.16, 0.10) : (kind < 0.88 ? vec3(0.55, 0.52, 0.46) : vec3(0.09, 0.09, 0.10)));
  vec3 c = vec3(0.21, 0.165, 0.10) * (0.8 + 0.4*(nc.g - 0.5) + 0.3*(nf.g - 0.5));
  c = mix(c, sc*(0.75 + 0.5*nf.g), max(big, small*0.85));
  r.alb = c*tint; r.rough = 0.92 - 0.2*big; r.por = 0.8; r.h = big*0.006 + small*0.003 + (nm.g - 0.5)*0.008 + (nc.g - 0.5)*0.02;
}
// --- cocciopesto (opus signinum): lime mortar reddened with crushed tile, rubbed smooth -------------------------
void mCoccio(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 nc = nz(P, 17.0), nm = nzr(P, 1.0), nf = nzr(P*1.37, 0.22);
  float chip = smoothstep(0.26, 0.12, nm.b + (nf.g - 0.5)*0.1), bit = smoothstep(0.22, 0.10, nf.b);
  vec3 c = vec3(0.50, 0.265, 0.19) * (0.86 + 0.24*(nc.g - 0.5) + 0.14*(nm.g - 0.5));
  c = mix(c, mix(vec3(0.42, 0.11, 0.05), vec3(0.60, 0.30, 0.12), nm.r)*(0.8 + 0.4*nf.g), max(chip, bit)*0.85);
  c = mix(c, vec3(0.62, 0.60, 0.55), smoothstep(0.1, 0.05, nf.b)*step(0.8, nm.r));                 // a white chip of marble now and then
  float worn = smoothstep(0.3, 0.7, nc.g), dirt = smoothstep(0.55, 0.85, nc.a*0.6 + nm.g*0.5)*(1.0 - worn);
  c = mix(c, c*vec3(0.55, 0.5, 0.45), dirt*0.6);
  float crack = smoothstep(0.86, 0.97, nc.a + 0.15*(nm.g - 0.5));
  r.alb = c*(1.0 - 0.5*crack)*tint; r.rough = mix(0.8, 0.45, worn) + 0.2*dirt; r.por = 0.45;
  r.h = (max(chip, bit)*0.0006 - crack*0.002 + (nf.g - 0.5)*0.0005) * (1.0 - 0.5*worn);
}
// --- opus spicatum: small bricks (11 x 2.6 cm) on edge, laid herringbone -----------------------------------------
void mSpicatum(vec2 P, vec3 tint, float aaf, inout RM r){
  const float L = 0.11, T = 0.026;
  vec4 nc = nz(P, 17.0), nf = nzr(P*1.37, 0.22);
  vec2 d = vec2(P.x + P.y, P.x - P.y)*0.7071;                                // the pattern runs on the diagonal
  float bi = floor(d.x/T), odd = mod(bi, 2.0);
  vec2 q = odd < 0.5 ? vec2(d.x, d.y + bi*T) : vec2(d.y - bi*T + 0.5*L, d.x);  // alternate rows turned a quarter turn
  vec2 cell = odd < 0.5 ? vec2(T, L) : vec2(L, T);
  vec2 ci = floor(q/cell), fq = q/cell - ci, e2 = min(fq, 1.0 - fq)*cell;
  float e = min(e2.x, e2.y) + (nf.g - 0.5)*0.002, vis = 1.0 - smoothstep(T*0.16, T*0.5, aaf);
  float w = max(0.0008, aaf*0.75), joint = (1.0 - smoothstep(0.0015 - w, 0.003 + w, e)) * vis;
  float rnd = hI(ivec2(ci) + ivec2(int(bi)*31, int(odd)*7));
  vec3 b = mix(vec3(0.42, 0.14, 0.055), vec3(0.62, 0.36, 0.13), rnd) * (0.85 + 0.3*(nf.g - 0.5));
  vec3 c = mix(mix(b, vec3(0.30, 0.26, 0.20), joint), vec3(0.48, 0.24, 0.10), 1.0 - vis) * (0.85 + 0.3*(nc.g - 0.5));
  c = mix(c, c*vec3(0.6, 0.55, 0.5), smoothstep(0.5, 0.8, nc.a)*0.45);
  r.alb = c*tint; r.rough = 0.8 - 0.25*smoothstep(0.35, 0.7, nc.g)*(1.0 - joint); r.por = 0.6; r.h = (smoothstep(0.0, 0.005, e)*0.002 + (rnd - 0.5)*0.0015)*vis;
}
`;
