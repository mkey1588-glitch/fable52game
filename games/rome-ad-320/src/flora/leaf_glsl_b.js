// Leaf cards, part B: patterns that are not leaves on a stem - grass blades, flower heads, rosettes seen from above.
export const LEAF_B = /* glsl */`
// A tuft of grass: blades rise from a narrow base (y = 0) and fan out. sh as in lfSprig.
float lfBlades(vec2 p, float seed, float n, float w0, inout vec3 sh){
  float k = pow(max(p.y, 0.0), 1.5), u = p.x/(0.30 + 1.0*k) + 0.5, i0 = floor(u*n), best = -9.0;
  for (int j = -1; j <= 1; j++) {
    float i = i0 + float(j); if (i < 0.0 || i > n - 0.5) continue;
    float h = lfH(i*3.7 + seed), ui = (i + 0.2 + 0.6*h)/n - 0.5, hh = 0.45 + 0.52*lfH(h*23.0 + 2.0);
    float s = clamp(p.y/hh, 0.0, 1.0), x = ui*0.30 + (ui*1.0 + (h - 0.5)*0.25)*pow(s, 1.5)*hh;
    float e = w0*(1.0 - s*s) + 0.5*lfPx - abs(p.x - x) - step(hh, p.y)*9.0 - step(p.y, 0.0)*9.0;
    if (e > best) { best = e; sh = vec3(s, (p.x - x)/w0, h); }
  }
  return best;
}
// n round flower heads of radius R scattered between heights y0..y1 within +-xr. fl = (distance from the centre
// 0..1, angle, which flower); returns inside-ness with petals notches.
float lfHeads(vec2 p, float n, float seed, float y0, float y1, float xr, float R, float petals, inout vec3 fl){
  float best = -9.0;
  for (int i = 0; i < 4; i++) {
    if (float(i) > n - 0.5) break;
    float h = lfH(float(i)*5.1 + seed), h2 = lfH(h*19.0 + 3.0);
    vec2 r = p - vec2(xr*(2.0*h - 1.0), mix(y0, y1, (float(i) + h2)/n));
    float rr = R*(0.75 + 0.35*h2), a = atan(r.y, r.x), d = length(r);
    float e = rr*(0.62 + 0.38*pow(abs(cos(a*petals*0.5 + h*6.0)), 0.5)) - d;
    if (e > best) { best = e; fl = vec3(d/rr, a, float(i) + h); }
  }
  return best;
}
// A rosette seen from above, centred on c: n leaves radiate from the middle.
float lfRosette(vec2 p, float n, float L, float W, float pt, float seed, inout vec3 sh){
  float a = atan(p.x, p.y), da = 6.2832/n, k = floor(a/da + 0.5), best = -9.0;
  for (int j = -1; j <= 1; j++) {
    float i = k + float(j), h = lfH(mod(i, n)*4.3 + seed), ai = (i + (h - 0.5)*0.5)*da;
    vec2 dir = vec2(sin(ai), cos(ai)); vec2 q = vec2(dot(p, dir), dir.x*p.y - dir.y*p.x);
    float ll = L*(0.7 + 0.3*lfH(h*11.0)), e = lfLeaf(q, ll, W*ll/L, pt, 0.0, 0.3);
    if (e > best) { best = e; sh = vec3((q.x - 0.3*ll)/ll, q.y/(W*ll/L), h); }
  }
  return best;
}
// Colour of a flower head: petal colour pc, eye colour ec inside ri.
vec3 lfPetal(vec3 fl, vec3 pc, vec3 ec, float ri){
  vec3 c = pc * (0.8 + 0.3*fl.x) * (0.9 + 0.2*sin(fl.y*5.0 + fl.z*9.0));
  return mix(ec, c, smoothstep(ri*0.8, ri*1.2, fl.x));
}
`;
