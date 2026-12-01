// Terrain shader, part 2b: the open country as a patchwork. (Included by terrain_glsl.js after the street part.)
// Two levels, both exact at any distance and nowhere repeating:
//   regions  cells about 540 m across (a bent, staggered grid). Each reads the lie of the land, hill, wet and
//            nearness to the city from uLandGeo at its middle, so that plots run along the nearest road, gardens
//            gather under the walls, vines and olives take the slopes, reeds the flood plain. Region borders are
//            lanes between hedges, belts of trees or ditches.
//   fields   inside a region, bands along its lie cut into plots; every plot has its crop (suburb_glsl_crops.js)
//            and every boundary its hedge, track or baulk.
// suburb_fields.js repeats this arithmetic in JS so that trees and hedges can be built where they are painted.
import { LAND_CROPS_GLSL } from './suburb_glsl_crops.js';
export const LAND_RS = 540;
export const LAND_FIELDS_GLSL = /* glsl */`
// A smooth wave of period 1 between -1 and 1 (cheaper than a sine; suburb_fields.js has the same).
float romeWave(float t){ float f = abs(fract(t) - 0.5)*2.0; return f*f*(3.0 - 2.0*f)*2.0 - 1.0; }
` + LAND_CROPS_GLSL + /* glsl */`
// One jittered cut of a line into cells: returns the index of the cell holding v; lo and hi are its bounds.
int romeCut(float v, int salt, out float lo, out float hi){
  float jv = floor(v); int j = int(jv); float J0 = 0.62*hI(ivec2(j, salt));
  if (v - jv >= J0) { lo = jv + J0; hi = jv + 1.0 + 0.62*hI(ivec2(j + 1, salt)); return j; }
  lo = jv - 1.0 + 0.62*hI(ivec2(j - 1, salt)); hi = jv + J0; return j - 1;
}
int romeCropOf(float t, float hill, float wet, float near){
  if (wet > 0.5) return t < 0.3 ? 10 : t < 0.58 ? 9 : t < 0.8 ? 3 : t < 0.9 ? 8 : 0;
  if (near > 0.55) return t < 0.44 ? 8 : t < 0.62 ? 7 : t < 0.78 ? 5 : t < 0.86 ? 3 : t < 0.92 ? 2 : 0;
  if (hill > 0.5) return t < 0.26 ? 5 : t < 0.5 ? 6 : t < 0.7 ? 9 : t < 0.8 ? 11 : t < 0.9 ? 0 : 2;
  return t < 0.3 ? 0 : t < 0.4 ? 1 : t < 0.62 ? 2 : t < 0.74 ? 3 : t < 0.82 ? 4 : t < 0.89 ? 5 : t < 0.94 ? 6 : 9;
}
RM romeCountry(vec2 P0, vec3 wn, float y, float aaf, float lod){
  // nothing in the country is ruled straight: every line bends a little with the ground
  vec2 P = P0 + 17.0*vec2(romeWave(P0.y*0.0018 + 0.32*romeWave(P0.x*0.00065)), romeWave(P0.x*0.0020 + 0.27 + 0.32*romeWave(P0.y*0.00078)));
  // regions: a grid of squares turned 0.4 rad, each row slid along by its own amount, the whole bent by two slow
  // waves so that no border runs straight: cheap, and nothing in it repeats
  vec2 q = vec2(0.9211*P.x + 0.3894*P.y, -0.3894*P.x + 0.9211*P.y) / ${LAND_RS}.0;
  q += 0.3*vec2(romeWave(q.y*0.19 + 0.3*romeWave(q.x*0.13 + 0.4)), romeWave(q.x*0.17 + 0.6 + 0.3*romeWave(q.y*0.11)));
  float rj = floor(q.y), slide = hI(ivec2(int(rj), 977)), qx = q.x + slide, ri = floor(qx);
  ivec2 i1 = ivec2(int(ri), int(rj)); vec2 fq = vec2(qx - ri, q.y - rj), eq = min(fq, 1.0 - fq);
  float eR = min(eq.x, eq.y) * ${LAND_RS}.0;                                               // metres to the border of the region
  vec2 s1 = vec2(ri + 0.5 - slide, rj + 0.5), site = vec2(0.9211*s1.x - 0.3894*s1.y, 0.3894*s1.x + 0.9211*s1.y) * ${LAND_RS}.0;
  int salt = i1.x*57 + i1.y*131; float rh = hI(i1 + ivec2(41, 7));
  vec4 geo;
  if (max(abs(site.x), abs(site.y)) > 6390.0) { float t = rh*2.0 - 1.0; geo = vec4(0.5 + 0.5*t, 0.5 + 0.5*sqrt(1.0 - t*t), 0.6 + 0.25*fract(rh*29.3), 0.0); }   // beyond the map: as it falls
  else geo = textureLod(uLandGeo, site / 12800.0 + 0.5, 0.0);                             // explicit level: no derivatives are taken inside a branch
  float cs = geo.r*2.0 - 1.0, sn = geo.g*2.0 - 1.0, hw = geo.b*2.0 - 1.0;
  float hill = max(hw, 0.0) + (rh - 0.5)*0.3, wet = max(-hw, 0.0) + (rh - 0.5)*0.3, near = geo.a + (rh - 0.5)*0.25;
  // plots: bands FH deep along the lie of the land, cut into plots about FW wide (smaller near the city)
  vec2 f = P - site; f = vec2(cs*f.x + sn*f.y, -sn*f.x + cs*f.y);
  float g2 = clamp(near*1.5 - 0.3, 0.0, 1.0); g2 *= g2;
  float rs = 0.65 + 0.9*fract(rh*61.7), wild = step(0.86 - 0.3*clamp(hill, 0.0, 1.0) + 0.5*g2, fract(rh*197.3));   // some regions are left to wood and rough grazing
  float FH = mix(150.0, 46.0, g2)*rs*(1.0 + wild), FW = mix(100.0, 26.0, g2)*rs*(1.0 + wild), v = f.y / FH, lo, hi, lou, hiu;
  int k = romeCut(v, salt, lo, hi), s2i = salt*31 + k*7 + 5;
  float hk = hI(ivec2(k, salt + 11)), wk = FW*(0.7 + 0.9*hk), u = f.x / wk + 31.0*fract(hk*43.1);
  int ki = romeCut(u, s2i, lou, hiu);
  float ev0 = (v - lo)*FH, ev1 = (hi - v)*FH, eu0 = (u - lou)*wk, eu1 = (hiu - u)*wk;
  ivec2 fid = ivec2(ki + k*1291, s2i);
  float h1 = hI(fid), h2 = hI(fid + ivec2(1, 7)); vec3 hh = vec3(h1, h2, fract(h1*57.3));         // the plot's own numbers, from two hashes
  int crop = romeCropOf(fract(h2*91.7), hill, wet, near);
  if (wild > 0.5) crop = hh.x < 0.6 ? 11 : 9;
  vec2 fl = (hiu - lou)*wk > (hi - lo)*FH*1.15 ? vec2(f.y, f.x) : f; fl += hh.xy*9.0;      // rows run the long way of the plot
  float big, m2; RM r = romeCrop(crop, fl, P, hh, aaf, big, m2); vec3 tone = r.alb; r.h += 0.06;   // crops stand clear of the wet: rain lies in the tracks, not on the fields
  // boundaries of the plot: hedge, track or grass baulk (both neighbours agree: the hash is the boundary's own).
  // No branching on the kind: far off every pixel has another. Only within reach of a boundary: most of a field is not.
  float m = 0.0, ev = min(ev0, ev1), eu = min(eu0, eu1), e = min(ev, eu);
  if (aaf < 14.0 && e < 2.7 + max(aaf, 1.6)) {
  float al = ev < eu ? f.x : f.y;
  float bh = ev < eu ? hI(ivec2(ev0 < ev1 ? k : k + 1, salt + 301)) : hI(ivec2(eu0 < eu1 ? ki : ki + 1, s2i + 401));
  float nb = aaf < 5.0 ? vn(vec2(al*0.11, bh*97.0)) : 0.5, v4b = aaVis(4.0, aaf);
  float hedge = bh < 0.34 ? 1.0 : 0.0, track = bh >= 0.34 && bh < 0.56 ? 1.0 : 0.0;
  m = lineMask(e, hedge > 0.5 ? 2.4 + 2.8*nb : track > 0.5 ? 2.6 : 1.1, aaf)*(1.0 - smoothstep(9.0, 14.0, aaf));
  if (aaf < 12.0) m *= mix(1.0, smoothstep(0.2, 0.3, vn(vec2(al*0.021, bh*53.0))), hedge); else m *= 1.0 - 0.25*hedge;       // gaps in the hedge
  r.alb = mix(r.alb, hedge > 0.5 ? mix(SRGB(vec3(0.15,0.23,0.11)), SRGB(vec3(0.30,0.39,0.18)), nb) : track > 0.5 ? SRGB(vec3(0.60,0.52,0.38))*(0.9 + 0.2*nb) : SRGB(vec3(0.43,0.47,0.25)), m*0.9);
  r.h = r.h*(1.0 - m*track) + m*hedge*(0.5 + nb)*v4b; r.por = mix(r.por, 1.0, m*track);
  }
  // border of the region: a lane between hedges, a belt of trees, or a ditch full of reeds. The long borders between
  // rows change their kind every 770 m or so, and one stretch in five has nothing but the fields meeting: no hedge
  // runs across the whole country
  float mw = 0.0, mc = 0.0;
  if (eR < 7.2 + max(aaf, 4.3)) {
  float ph = eq.y < eq.x ? hI(ivec2(i1.y + (fq.y > 0.5 ? 1 : 0), 4711 + int(floor(q.x*0.7)))) : hI(ivec2(i1.x + (fq.x > 0.5 ? 1 : 0), i1.y*31 + 5)), nr = aaf < 5.0 ? vn(P*0.09 + ph*31.0) : 0.5, v4 = aaVis(4.0, aaf);
  float lane = ph < 0.4 ? 1.0 : 0.0, ditch = ph >= 0.62 ? 1.0 : 0.0, on = ph < 0.8 ? 1.0 : 0.0;
  mw = on*lineMask(eR, lane > 0.5 ? 10.0 + 4.0*nr : ditch > 0.5 ? 6.0 + 3.0*nr : 7.0 + 6.0*nr, aaf); mc = on*lineMask(eR, lane > 0.5 ? 3.4 : 1.6, aaf)*max(lane, ditch);
  if (aaf < 12.0) mw *= mix(1.0, smoothstep(0.3, 0.45, vn(P*0.016 + ph*9.0)), lane); else mw *= 1.0 - 0.3*lane;
  r.alb = mix(r.alb, ditch > 0.5 ? SRGB(vec3(0.36,0.47,0.20)) : mix(SRGB(vec3(0.14,0.22,0.10)), SRGB(vec3(0.28,0.37,0.17)), nr), mw*0.9);
  r.alb = mix(r.alb, lane > 0.5 ? SRGB(vec3(0.61,0.53,0.39)) : SRGB(vec3(0.08,0.09,0.07)), mc*0.92);
  r.h = r.h*(1.0 - mc) + mw*(1.0 - mc)*(1.0 - ditch)*(0.6 + nr)*v4; r.rough = mix(r.rough, 0.08, mc*ditch);
  }
  // steep banks keep their scrub and bare tufa; far off the patchwork sinks into its mean
  float steep = smoothstep(0.90, 0.72, wn.y);
  if (steep > 0.01) r.alb = mix(r.alb, mix(SRGB(vec3(0.20,0.29,0.14)), SRGB(vec3(0.47,0.40,0.28)), smoothstep(0.45, 0.75, vn(P*0.07) + steep*0.3)), steep*0.9);
  vec3 mean = mix(mix(SRGB(vec3(0.50,0.50,0.28)), SRGB(vec3(0.41,0.44,0.25)), clamp(hill, 0.0, 1.0)), SRGB(vec3(0.41,0.47,0.25)), clamp(max(wet, near), 0.0, 1.0));
  r.alb = mix(r.alb, mean, 0.12 + 0.76*smoothstep(0.12, 0.9, aaf / FW));
  if (aaf < 3.2) {                                               // close enough for rows and trees: only where no hedge or track lies over the crop
    vec3 col = tone; float h = 0.0; romeCropDetail(crop, fl, P, hh, aaf, big, m2, col, h);
    float keep = (1.0 - clamp(m + mw + mc, 0.0, 1.0))*0.88*(1.0 - steep*0.9); r.alb += (col - tone)*keep; r.h += h*keep;
  }
  return r;
}
`;
