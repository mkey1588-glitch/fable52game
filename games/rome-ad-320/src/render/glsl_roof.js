// Surface shader: roof tiles and timber. (Owner: surface materials.)
export const GLSL_ROOF = /* glsl */`
// --- tegulae (flat pans, 44 x 52 cm) and imbrices (half-round covers over their joints) --------------------
// uv.x across the slope, uv.y along it; which way is downhill is read from the surface itself.
void mTile(vec2 P, vec3 tint, float aaf, inout RM r){
  const float W = 0.44, L = 0.52;
  float up = dFdx(P.y)*dFdx(vWPos.y) + dFdy(P.y)*dFdy(vWPos.y);           // > 0: uv.y climbs the slope
  float py = up < 0.0 ? -P.y : P.y;
  float cx = P.x/W, ci = floor(cx), fx = cx - ci - 0.5;
  float ry = py/L, ri = floor(ry), fy = ry - ri;
  ivec2 id = ivec2(int(ci), int(ri));
  float cover = 1.0 - smoothstep(0.205 - aaf/W, 0.215 + aaf/W, abs(fx)), rnd = hI(id), rnd2 = hI(id + ivec2(211, int(cover)*7));
  float vis = 1.0 - smoothstep(W*0.12, W*0.42, aaf);
  vec4 nc = nz(P, 21.0), nm = nzr(P, 1.9), nf = nzr(P*1.37, 0.23);
  float ridge = sqrt(max(0.0, 1.0 - fx*fx/0.045));                         // round back of the cover
  vec3 base = mix(vec3(0.342, 0.119, 0.060), vec3(0.523, 0.254, 0.125), rnd2);          // kiln to kiln, orange to buff
  base = mix(base, vec3(0.178, 0.078, 0.051), step(0.9, rnd)*0.5);                      // overfired
  float newer = smoothstep(0.66, 0.672 + aaf*0.3, vn(P*0.13 + 37.0));                   // patch re-laid with new tiles
  base = mix(base, vec3(0.604, 0.215, 0.089), newer*0.75);
  base *= 0.9 + 0.3*(nm.g - 0.5) + 0.2*(nf.g - 0.5);
  float old = (1.0 - newer) * (0.4 + 0.6*nc.g);
  float lichen = smoothstep(0.52, 0.72, nm.a*0.45 + nf.g*0.25 + nc.g*0.45 + 0.1*rmMoss) * old * rmExp;   // grey-gold crusts on old tile
  base = mix(base, mix(vec3(0.30, 0.29, 0.20), vec3(0.36, 0.30, 0.13), nm.r), lichen*0.42);
  float chan = (1.0 - cover) * smoothstep(0.28, 0.5, abs(fx));                           // dirt and moss lodge beside the covers
  float lapd = 1.0 - smoothstep(0.0, 0.10, fy);                                          // and under each overlap
  float moss = max(chan, lapd*(1.0 - cover)) * smoothstep(0.35, 0.65, nm.g*0.6 + nc.g*0.5) * rmMoss * old;
  base *= 1.0 - chan*0.3*(0.5 + nm.g);
  base = mix(base, vec3(0.085, 0.115, 0.045), moss*0.75);
  float shade = mix(0.74 + 0.26*smoothstep(0.212, 0.34, abs(fx)), 0.90 + 0.2*ridge, cover) * (0.66 + 0.34*smoothstep(0.0, 0.07, fy));
  vec3 avg = mix(vec3(0.36, 0.165, 0.085), vec3(0.34, 0.30, 0.15), lichen*0.22) * mix(1.0, 0.82, moss);
  r.alb = mix(avg*(0.92 + 0.2*(nc.g - 0.5)), base*shade, vis) * tint;
  r.rough = 0.86 + 0.08*lichen; r.por = 0.7;
  r.h = (cover*ridge*0.055 + (1.0 - fy)*0.022 + (1.0 - cover)*abs(fx)*0.03 + (nf.g - 0.5)*0.0015 + (rnd - 0.5)*0.006) * vis;
}
// --- timber: boards 19 cm wide, grain along uv.x; silvered by weather, darkened by hands and damp ------------
void woodGrain(vec2 P, float aaf, out vec3 c, out float h, out float joint, out vec4 g1){
  float board = P.y/0.19, bi = floor(board), fb = board - bi, rnd = hI(ivec2(int(bi), 17));
  vec2 Q = P + vec2(rnd*31.0, 0.0);
  g1 = nz2(Q, vec2(2.3, 0.14)); vec4 g2 = nz2(Q, vec2(0.6, 0.035)), k = nz(Q, 1.3);
  float knot = smoothstep(0.16, 0.0, k.b) * step(0.6, k.r);                             // a knot here and there, the grain bends round it
  float rings = 0.5 + 0.5*sin((k.b*38.0 + g1.g*6.0));
  float grain = mix(g1.a*0.7 + g2.a*0.5 + (g2.g - 0.5)*0.5, rings, smoothstep(0.3, 0.05, k.b)*step(0.6, k.r));
  joint = (1.0 - smoothstep(0.0, 0.035 + aaf/0.19, min(fb, 1.0 - fb))) * aaVis(0.19, aaf);
  float check = smoothstep(0.82, 0.97, g1.a) * smoothstep(0.4, 0.7, g2.g);              // drying cracks along the grain
  c = vec3(0.78 + 0.3*(g1.g - 0.5) + 0.3*(rnd - 0.5)) * (1.0 - 0.38*clamp(grain, 0.0, 1.0)) * (1.0 - 0.55*knot) * (1.0 - 0.5*check);
  c = mix(c, c*0.28, joint);
  h = -grain*0.0009 - joint*0.004 - check*0.0015 + knot*0.0006;
}
void mWood(vec2 P, vec3 tint, float aaf, inout RM r){
  vec3 c; float h, joint; vec4 g1; woodGrain(P, aaf, c, h, joint, g1);
  c *= tint;
  float grey = smoothstep(0.25, 0.75, g1.g*0.5 + vn(P*0.9 + 2.0)*0.6) * rmExp;         // sun and rain silver bare wood
  c = mix(c, vec3(dot(c, vec3(0.4)))*vec3(1.0, 1.0, 1.04) + 0.02, grey*0.55);
  r.alb = c; r.rough = 0.8 + 0.1*grey; r.h = h; r.por = 0.8;
}
// --- painted timber: paint brushed along the grain, crazed and flaking, worn to the wood at edges and where hands go ---
void mPaintWood(vec2 P, vec3 tint, float aaf, inout RM r){
  vec3 c; float h, joint; vec4 g1; woodGrain(P, aaf, c, h, joint, g1);
  vec4 m = nzr(P, 1.1), n = nz(P, 9.0);
  float board = P.y/0.19, fb = abs(fract(board) - 0.5)*2.0;
  float hand = P.y > -0.2 && P.y < 3.2 ? exp(-pow((P.y - 1.05)/0.3, 2.0)) : 0.0;         // uv.y read as the height above the sill
  float foot = P.y > -0.2 && P.y < 3.2 ? smoothstep(0.45, 0.0, P.y) : 0.0;
  float wearK = 0.30 + 0.5*n.g + 0.5*smoothstep(0.8, 1.0, fb) + 0.55*hand*(0.5 + n.g) + 0.5*foot + 0.25*rmExp;
  float gone = smoothstep(1.0, 1.1, wearK*0.75 + m.a*0.5 + (m.g - 0.5)*0.5 + g1.a*0.2);
  float craze = smoothstep(0.75, 0.95, m.a) * (1.0 - gone);
  vec3 paint = tint * (0.86 + 0.18*(g1.g - 0.5) + 0.14*(m.g - 0.5)) * (1.0 - 0.3*craze) * (1.0 - 0.25*hand*n.g);
  paint = mix(paint, paint*0.3, joint);
  vec3 wood = c * vec3(0.30, 0.215, 0.14) * (1.0 - 0.3*hand);                             // bare and dark with handling
  r.alb = mix(paint, wood, gone); r.rough = mix(0.58 - 0.15*hand, 0.82, gone); r.por = mix(0.25, 0.8, gone);
  r.h = mix(h*0.35 + 0.0005 - craze*0.0004, h, gone);
}
// --- bark: furrowed along the trunk (uv.y), plated, lichen on the weather side ---------------------------------
void mBark(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 g = nz2(P, vec2(0.33, 2.1)), f = nz2(P, vec2(0.09, 0.4)), n = nz(P, 5.0);
  float fur = smoothstep(0.25, 0.8, g.a + 0.5*f.a), plate = g.g*0.6 + f.g*0.4;
  vec3 c = tint * (0.55 + 0.9*plate) * (1.0 - 0.6*fur);
  float lich = smoothstep(0.55, 0.72, n.g*0.6 + f.g*0.5) * (0.3 + 0.7*rmMoss) * (1.0 - fur);
  c = mix(c, mix(vec3(0.36, 0.38, 0.27), vec3(0.20, 0.27, 0.10), n.r), lich*0.6);
  r.alb = c; r.rough = 0.95; r.por = 0.85; r.h = (plate*0.012 - fur*0.014) * aaVis(0.04, aaf);
}
`;
