// River shader, part: the shape of the surface. Slopes (dh/dx, dh/dz in world axes) are the sum of
//   wind chop   - short waves running downwind, strong in the gust patches that also bend the trees
//   current     - slow swells and boils carried along the channel, faster midstream than by the banks
//   obstacles   - standing V-wakes and boils behind piers and the island, from the baked river map
// (hull wakes, oar rings and rain are added in water_glsl_wake.js). Texture mips calm the distance; the
// slope variance they remove comes back as roughness.
export const WATER_SURF_GLSL = /* glsl */`
uniform sampler2D uWRip, uWRipC, uWMap; uniform vec4 uWMapP;   // map: along origin, 1 / length, 0.5 / half-width
struct WSurf { vec2 slope; float rough; float speed; float turb; vec2 arms; vec3 n; };
float wH21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float wVn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(wH21(i), wH21(i + vec2(1.0, 0.0)), f.x), mix(wH21(i + vec2(0.0, 1.0)), wH21(i + vec2(1.0, 1.0)), f.x), f.y); }
// the gust field of WIND_GLSL (render/materials.js), so cat's paws cross the river with the gusts in the trees
float wGust(vec2 p){
  vec2 d = uWind.xy; float sp = uWind.z, t = uTime;
  float al = dot(p, d), ac = dot(p, vec2(-d.y, d.x));
  float g = 0.55 + 0.45 * sin(al * 0.19 - t * (0.8 + sp * 0.14)) * (0.6 + 0.4 * sin(ac * 0.11 + t * 0.37));
  g *= 0.75 + 0.25 * sin(al * 0.043 + ac * 0.031 - t * 0.21);
  return mix(0.6, g, uWind.w);
}
// p: world xz; fl: (across -1..1, along m, half-width m, metres from the centreline); dir: unit tangent of the
// channel; px: metres per pixel
WSurf wSurface(vec2 p, vec4 fl, vec2 dir, float px){
  WSurf S; float t = uTime;
  vec2 wd = uWind.xy, q = vec2(dot(p, wd), dot(p, vec2(-wd.y, wd.x)));          // downwind, crosswind
  float sp = uWind.z;
  vec2 a1 = texture2D(uWRip, q / 5.3 - vec2(t * (0.050 + 0.012 * sp), t * 0.004)).rg;
  vec2 q2 = mat2(0.94, 0.34, -0.34, 0.94) * q;
  vec2 a2 = texture2D(uWRip, q2 / 13.7 - vec2(t * (0.031 + 0.008 * sp), -t * 0.003) + 0.37).rg;
  a2 = vec2(0.94 * a2.x - 0.34 * a2.y, 0.34 * a2.x + 0.94 * a2.y);
  vec4 m = texture2D(uWMap, vec2(fl.w * uWMapP.z + 0.5, (fl.y - uWMapP.x) * uWMapP.y));
  float mid = m.a;                                                               // current: 0 slack, 1 midstream
  float fine = 1.0 - smoothstep(0.4, 2.0, px);                                   // wakes and eddies are lost in the distance
  S.speed = mid; S.turb = m.b * fine; S.arms = m.rg * fine; m.rgb *= fine;
  float shelter = 0.35 + 0.65 * smoothstep(0.0, 0.5, mid);                       // the banks break the wind
  float gust = wGust(p) * shelter;
  float chop = (0.030 + 0.012 * sp) * (0.25 + 1.5 * gust * gust) + 0.035 * uRain;   // r.m.s. slope: a river, not the sea
  vec2 sw = (a1 * 0.62 + a2 * 0.78) * chop;                                      // in (downwind, crosswind)
  vec2 slope = wd * sw.x + vec2(-wd.y, wd.x) * sw.y;
  // current: two sheets of the same field sliding at different speeds; which one shows depends on the place
  vec2 f = fl.wy;
  vec2 c1 = texture2D(uWRipC, vec2(f.x / 9.0, (f.y - t * 0.30) / 14.0)).rg;
  vec2 c2 = texture2D(uWRipC, vec2(f.x / 17.0 + 0.5, (f.y - t * 1.05) / 31.0)).rg;
  vec2 sc = c1 * (0.020 * (1.0 - 0.6 * mid) + 0.075 * m.b) + c2 * (0.034 * mid + 0.05 * m.b);
  sc.y *= 0.6;                                                                    // stretched along the flow
  // standing V-wakes: crests parallel to the two arms that leave each pier, fixed in place, trembling a little
  float tr = 0.5 * sin(t * 1.7 + f.y * 0.31);
  float pl = 6.6 * (f.x + 0.38 * f.y) + tr, pr = 6.6 * (f.x - 0.38 * f.y) - tr;
  float wl = m.r * (cos(pl) + 0.4 * cos(2.3 * pl + 1.0)), wr = m.g * (cos(pr) + 0.4 * cos(2.3 * pr + 2.0));
  sc += 0.12 * (wl * vec2(1.0, 0.38) + wr * vec2(1.0, -0.38));
  slope += vec2(-dir.y, dir.x) * sc.x + dir * sc.y;
  // slope variance lost to filtering returns as roughness (wavelengths from ~8 cm: gone by ~0.3 m per pixel)
  float lost = smoothstep(0.03, 0.6, px);
  S.rough = chop * chop * lost * 1.2 + 0.0004 * lost + 0.004 * uRain;            // rain pits the surface: it goes dull
  // carriers for what floats and for the silt: slow wide patches, fast streaks drawn out along the stream, fine grain
  S.n = vec3(wVn(vec2(f.x * 0.19, (f.y - t * 0.10) * 0.043)) * 4.0 - 2.0, wVn(vec2(f.x * 2.3, (f.y - t * 1.0) * 0.21)) * 4.0 - 2.0, a1.x + 0.6 * a2.y);
  S.slope = slope;
  return S;
}
`;
