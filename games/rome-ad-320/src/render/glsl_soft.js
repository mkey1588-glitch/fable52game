// Surface shader: cloth, basketry, rope, straw, fleece, feathers, leather, skin, writing materials.
// rmThru: what a thin sheet lets through when the sun stands behind it (used by the composition). (Owner: surface materials.)
export const GLSL_SOFT = /* glsl */`
vec3 rmThru = vec3(0.0);
// plain weave of threads 0.9 mm apart, yarn uneven along both ways, faded and rain-marked where it hangs outdoors
void clothBase(vec2 P, vec3 tint, float aaf, inout RM r, out vec4 n){
  n = nzr(P, 1.4); vec4 wa = nz2(P, vec2(0.012, 0.9)), we = nz2(P, vec2(0.9, 0.012));
  float vis = 1.0 - smoothstep(0.00025, 0.0007, aaf);
  float weave = sin(P.x*6981.0)*sin(P.y*6981.0) * vis;
  float slub = (wa.g - 0.5) + (we.g - 0.5);
  vec3 c = tint * (0.90 + 0.10*slub + 0.05*weave + 0.14*(n.g - 0.5));
  float fade = smoothstep(0.35, 0.9, n.g*0.6 + n.a*0.5) * rmExp;                   // sun-bleached and streaked by rain
  c = mix(c, mix(c, vec3(dot(c, vec3(0.35))), 0.35)*1.08 + 0.008, fade*0.3);
  r.alb = c; r.rough = 0.95; r.por = 0.9; r.h = weave*0.00012 + slub*0.00015;
  rmThru = tint * 0.4;
}
void mCloth(vec2 P, vec3 tint, float aaf, inout RM r){ vec4 n; clothBase(P, tint, aaf, r, n); }
// woven stripes (awnings, blankets) or checks; the second colour is undyed wool on a dyed ground, brown on a pale one
void mStriped(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 n; clothBase(P, tint, aaf, r, n);
  float lum = dot(tint, vec3(0.3, 0.55, 0.15)), k = fract(dot(tint, vec3(7.3, 11.7, 5.1)));
  vec3 second = lum > 0.35 ? vec3(0.21, 0.065, 0.04) : vec3(0.70, 0.63, 0.47);
  float per = 0.16 + 0.12*fract(k*3.7), w = max(aaf/per, 0.012);
  float u = fract(P.y/per), band = smoothstep(0.5 - w, 0.5 + w, u) - smoothstep(0.86 - w, 0.86 + w, u);
  band += (smoothstep(0.18 - w, 0.18 + w, u) - smoothstep(0.22 - w, 0.22 + w, u)) * 0.8;      // a thin companion stripe
  if (k < 0.3) { float v = fract(P.x/per); band = max(band, smoothstep(0.5 - w, 0.5 + w, v) - smoothstep(0.86 - w, 0.86 + w, v)) * 0.85; }
  band *= 1.0 - smoothstep(per*0.25, per*0.6, aaf); float flat_ = smoothstep(per*0.25, per*0.6, aaf)*0.4;
  r.alb = mix(r.alb, second*(r.alb/max(tint, vec3(1e-3))), clamp(band + flat_, 0.0, 1.0));
  rmThru = mix(tint, second, clamp(band + flat_, 0.0, 1.0)) * 0.4;
}
// basketry: withies woven over and under upright stakes 3 cm apart
void mWicker(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 n = nzr(P, 0.7);
  float vis = 1.0 - smoothstep(0.003, 0.009, aaf);
  float sx = P.x/0.03, col = floor(sx), fx = sx - col, ry = P.y/0.009 + 0.5*mod(col, 2.0), fy = fract(ry);
  float over = sin(fx*3.1416);                                                     // the weaver arches over one stake, dips behind the next
  float rod = sin(fy*3.1416);
  float hgt = (over*0.6 + 0.4) * pow(rod, 0.6);
  vec3 c = tint * (0.55 + 0.6*hgt*vis + 0.25*(1.0 - vis)) * (0.85 + 0.3*(n.g - 0.5) + 0.25*(hI(ivec2(int(col), int(floor(ry)))) - 0.5)*vis);
  r.alb = c; r.rough = 0.8; r.por = 0.7; r.h = hgt*0.004*vis;
}
// rope: three strands laid up, hairy
void mRope(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 n = nzr(P, 0.3);
  float vis = 1.0 - smoothstep(0.002, 0.006, aaf), s = P.y*150.0 + P.x*190.0;
  float strand = abs(sin(s)), yarn = 0.5 + 0.5*sin(s*7.0 + P.x*900.0);
  r.alb = tint * (0.55 + (0.5*strand + 0.14*yarn)*vis + 0.3*(1.0 - vis)) * (0.85 + 0.3*(n.g - 0.5)); r.rough = 0.95; r.por = 0.8;
  r.h = strand*0.003*vis;
}
// straw, hay, reed, thatch: stalks lying along uv.x, bright where they catch the light, dark between
void mStraw(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 a = nz2(P, vec2(0.9, 0.035)), b = nz2(P + 3.7, vec2(0.5, 0.012)), n = nzr(P, 1.7);
  float stalk = a.a*0.8 + b.a*0.7 + (b.g - 0.5)*0.6, gap = smoothstep(0.62, 0.3, a.g + 0.4*(b.g - 0.5));
  vec3 c = tint * (0.62 + 0.55*clamp(stalk, 0.0, 1.0)) * (1.0 - 0.6*gap) * (0.85 + 0.3*(n.g - 0.5));
  c = mix(c, c*vec3(0.55, 0.5, 0.42), smoothstep(0.5, 0.8, n.a + n.g*0.4)*0.5*rmExp);          // old thatch goes grey-brown
  r.alb = c; r.rough = 0.72; r.por = 0.8; r.h = (stalk*0.0025 - gap*0.004) * aaVis(0.012, aaf);
}
// raw wool, sheepskin, fur: curled locks
void mFleece(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 m = nzr(P, 0.5), f = nzr(P*1.37, 0.09);
  float lock = smoothstep(0.5, 0.05, m.b), curl = f.a*0.7 + (f.g - 0.5)*0.6;
  r.alb = tint * (0.5 + 0.45*lock + 0.3*curl) * (0.9 + 0.2*(m.g - 0.5)); r.rough = 1.0; r.por = 0.9;
  r.h = lock*0.012*aaVis(0.02, aaf) + curl*0.002*aaVis(0.004, aaf);
}
// feathers and fine fur: overlapping rows of small feathers, each with its shaft, a soft sheen
void mPlumage(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 n = nzr(P, 0.4);
  float vis = 1.0 - smoothstep(0.004, 0.012, aaf);
  vec2 q = vec2(P.x/0.022, P.y/0.016); q.x += 0.5*mod(floor(q.y), 2.0); vec2 f = fract(q) - vec2(0.5, 0.0);
  float tip = smoothstep(0.0, 0.5, f.y - 0.9*f.x*f.x*2.0), shaft = 1.0 - smoothstep(0.0, 0.07, abs(f.x));
  float barb = 0.5 + 0.5*sin((f.x*1.5 + f.y)*60.0);
  vec3 c = tint * (0.62 + (0.45*tip + 0.12*barb - 0.2*shaft)*vis + 0.2*(1.0 - vis)) * (0.85 + 0.35*(n.g - 0.5) + 0.3*(hI(ivec2(floor(q))) - 0.5)*vis);
  r.alb = c; r.rough = 0.62; r.por = 0.5; r.h = tip*0.0015*vis;
}
// leather and hide: creased grain, scuffed pale at the edges of wear
void mHide(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 m = nzr(P, 0.45), f = nzr(P*1.37, 0.07), n = nz(P, 4.0);
  float crease = smoothstep(0.55, 0.9, m.a) + 0.6*smoothstep(0.6, 0.9, f.a), scuff = smoothstep(0.55, 0.8, n.g*0.6 + m.g*0.5);
  vec3 c = tint * (0.86 + 0.2*(n.g - 0.5) + 0.14*(m.g - 0.5)) * (1.0 - 0.35*min(crease, 1.0)); c = mix(c, c*1.5 + 0.03, scuff*0.4);
  r.alb = c; r.rough = 0.55 + 0.25*scuff + 0.1*(f.g - 0.5); r.por = 0.4; r.h = -min(crease, 1.0)*0.0006 + (f.g - 0.5)*0.0003;
}
void mSkin(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 m = nzr(P, 0.3), f = nzr(P*1.37, 0.05);
  r.alb = tint * (0.95 + 0.10*(m.g - 0.5) + 0.05*(f.g - 0.5)) * mix(vec3(1.0), vec3(1.06, 0.94, 0.9), smoothstep(0.4, 0.8, m.g)*0.5);
  r.rough = 0.56 + 0.12*(f.g - 0.5); r.por = 0.1; r.h = (f.g - 0.5)*0.00025 - smoothstep(0.8, 0.95, f.a)*0.0002;
}
`;
