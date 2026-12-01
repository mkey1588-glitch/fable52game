// Leaf cards, part D: romeLeaf itself - picks the pattern, shades it and closes the card up at a distance.
const SPECIAL = /* glsl */`
// Patterns that are not built by the stem-and-leaf engine. Returns inside-ness; hull: 1 disc, 2 fan.
float lfSpecial(int ip, vec2 p, float var, float seed, inout vec3 sh, inout vec3 fl, inout bool flower, out float feat, out int hull){
  float e = -9.0; feat = 0.03; hull = 0;
  if (ip == 0) {
    vec2 q = vec2(p.y - 0.01, p.x); e = lfLeaf(q, 0.98, 0.2, 0.9, 0.0, 0.12);
    sh = vec3((q.x - 0.12)/0.98, q.y/0.2, 0.5 + 0.4*lfH(seed)); feat = 0.2;
  } else if (ip == 1) {
    for (int k = 0; k < 3; k++) {
      float a = float(k)*0.62 + (lfH(seed + float(k)) - 0.5)*0.2, ll = 0.92 - 0.2*float(k);
      vec2 dir = vec2(sin(a), cos(a)), r = vec2(abs(p.x), p.y - 0.03), q = vec2(dot(r, dir), dir.x*r.y - dir.y*r.x);
      float d = lfLeaf(q, ll, 0.13, 0.9, 0.0, 0.1);
      if (d > e) { e = d; sh = vec3((q.x - 0.1*ll)/ll, q.y/0.13, lfH(seed + float(k)*3.0 + step(p.x, 0.0))); }
    }
    feat = 0.13;
  } else if (ip == 7) { e = lfBlades(p, seed, 9.0, 0.022, sh); hull = 2; }
  else if (ip == 8) {
    e = lfBlades(vec2(p.x, p.y*2.4), seed + 9.0, 6.0, 0.03, sh);
    vec3 s2 = sh; float st = lfBlades(p*vec2(1.0, 1.12), seed, 4.0, 0.006, s2); if (st > e) { e = st; sh = s2; }
    float v = mod(var, 5.0), np = v < 1.0 ? 4.0 : (v < 2.0 || (v >= 3.0 && v < 4.0)) ? 13.0 : 5.0;
    for (int i = 0; i < 4; i++) {                                  // heads on the stalk tips (same numbers as lfBlades)
      float h = lfH(float(i)*3.7 + seed), ui = (float(i) + 0.2 + 0.6*h)/4.0 - 0.5, hh = 0.45 + 0.52*lfH(h*23.0 + 2.0);
      vec2 r = p - vec2(ui*0.30 + (ui + (h - 0.5)*0.25)*hh, hh/1.12); float a = atan(r.y, r.x), d = length(r), R = 0.06 + 0.03*h;
      float d2 = R*(0.6 + 0.4*pow(abs(cos(a*np*0.5 + h*6.0)), 0.5)) - d;
      if (d2 > 0.0) { e = max(e, d2); fl = vec3(d/R, a, 1.0 + h); flower = true; }
    }
    hull = 2;
  } else if (ip == 21) {
    vec2 c = vec2(p.x, p.y - 0.5); e = lfRosette(c, 8.0, 0.48, 0.2, 0.55, seed, sh);
    for (int i = 0; i < 3; i++) {
      float h = lfH(float(i)*5.1 + seed), a0 = h*6.2832; vec2 r = c - (0.14 + 0.12*lfH(h*7.0))*vec2(cos(a0), sin(a0));
      float a = atan(r.y, r.x), d = length(r), d2 = 0.055*(0.6 + 0.4*pow(abs(cos(a*2.5 + h*6.0)), 0.5)) - d;
      if (d2 > 0.0) { e = max(e, d2); fl = vec3(d/0.055, a, 1.0 + h); flower = true; }
    }
    feat = 0.1; hull = 1;
  } else if (ip == 24) {                                           // a carpet of small rosettes with flowers among them
    vec2 q = vec2(p.x + 0.5, p.y)*6.0, id = floor(q); float h = lfH(id.x*7.7 + id.y*3.1 + seed);
    vec2 c = q - id - 0.5 - (vec2(h, lfH(h*9.0)) - 0.5)*0.12; e = lfRosette(c, 6.0, 0.42, 0.17, 0.55, h*50.0, sh)/6.0;
    vec2 r = c - (vec2(lfH(h*5.0), lfH(h*3.0)) - 0.5)*0.5; float a = atan(r.y, r.x), d = length(r);
    float d2 = (0.13*(0.6 + 0.4*pow(abs(cos(a*2.5 + h*6.0)), 0.5)) - d)/6.0;
    if (d2 > 0.0 && h > 0.35) { e = max(e, d2); fl = vec3(d/0.13, a, 1.0 + h); flower = true; }
    feat = 0.03; hull = 3;
  } else {                                                         // 23: one tuft of pine needles on its shoot
    float stalk = 0.012 - abs(p.x) - step(0.32, p.y)*9.0 - step(p.y, 0.0)*9.0;
    e = lfTuft(vec2(p.y - 0.3, p.x), 0.62); sh = vec3(length(vec2(p.x, p.y - 0.3))/0.62, 0.0, 0.5);
    if (stalk > e) { e = stalk; sh.z = -1.0; }
    feat = 0.06; hull = 1;
  }
  return e;
}
`;
const MAIN = /* glsl */`
float romeLeaf(vec2 uv, inout vec3 col){
  vec2 fw = fwidth(uv);
  float pat = floor(uv.x), var = floor(uv.y*0.5), y = uv.y - 2.0*var;
  int ip = int(clamp(pat, 0.0, 25.0)); float asp = lfAsp[ip];
  vec2 p = vec2((uv.x - pat - 0.5)*asp, y);
  lfPx = max(max(fw.x*asp, fw.y), 1e-5);
  float pxm = max(sqrt(fw.x*asp*fw.y), 1e-5);                      // mean pixel size: cards seen at a slant keep their leaves
  float seed = var*13.7 + pat*3.1, e, feat, uw = 0.0; int hull = 0;
  vec3 sh = vec3(0.5, 0.0, 0.5), fl = vec3(0.0), base = col, eye = vec3(0.0), under = col; bool flower = false;
  if (ip < 2 || ip == 7 || ip == 8 || ip == 21 || ip >= 23) e = lfSpecial(ip, p, var, seed, sh, fl, flower, feat, hull);
  else {
    LfP P = lfParams(ip);
    if (var >= 8.0) { float k = P.tw > 0.5 ? 2.2 : 1.7; P.tw = 0.0; P.d *= k; P.L *= k; P.W *= k; }   // variants 8+: one twig of the spray, for a card that much smaller
    feat = P.W; float t1 = smoothstep(feat*0.7, feat*2.6, pxm); e = -9.0;
    if (t1 < 1.0) e = lfSpray(p, P, seed, sh);
    if (t1 > 0.0) {                                                 // leaves too small to see: the twigs become masses
      vec3 s2 = sh; lfMass = true; float em = lfSpray(p, P, seed, s2); lfMass = false;
      e = mix(clamp(e, -lfPx, lfPx), clamp(em, -lfPx, lfPx), t1); sh = mix(sh, s2, t1); sh.z = abs(sh.z);
      feat = P.tw > 0.5 ? (P.L*sin(P.la)*0.8 + P.W)*0.6 : 99.0*t1 + feat*(1.0 - t1);
    }
    float hd = -9.0;
    if (ip == 14) hd = lfHeads(p, 3.0, seed, 0.35, 0.9, 0.25, 0.035, 6.0, fl);
    else if (ip == 16 && mod(var, 3.0) > 0.5) hd = lfHeads(p, 4.0, seed, 0.86, 0.97, 0.10, 0.045, 5.0, fl);
    else if (ip == 19) hd = lfHeads(p, 3.0, seed, 0.45, 0.92, 0.26, 0.06, 9.0, fl);
    else if (ip == 20) hd = lfHeads(p, 3.0, seed, 0.80, 0.94, 0.09, 0.075, 6.0, fl);
    else if (ip == 22 && mod(var, 2.0) > 0.5) { hd = lfLens(p.y - 0.70, p.x + 0.012*sin(p.y*40.0), 0.29, 0.028, 1.0); fl = vec3(0.6, p.y*30.0, 1.0); }
    if (hd > 0.0) { e = max(e, hd); flower = true; }
    if (ip == 11) { under = vec3(0.40, 0.45, 0.38); uw = 0.3; } else if (ip == 10) { under = vec3(0.2, 0.22, 0.17); uw = 0.08; }
  }
  float t = smoothstep(feat*0.7, feat*2.6, pxm);
  vec3 c;
  if (flower) c = lfPetal(fl, lfBloom(ip, var, eye), eye, 0.3);
  else if (hull == 2) c = col * (0.55 + 0.65*sh.x) * (0.8 + 0.4*sh.z) * mix(vec3(1.0), vec3(1.5, 1.3, 0.7), step(0.8, sh.z)*sh.x);
  else c = lfShade(col, sh, lfPx, under, uw);
  if (hull == 0) c *= 0.82 + 0.3*y;
  col = mix(c, flower ? mix(c, base, 0.5) : base*0.92, t);
  float a = clamp(0.5 + e/(1.2*lfPx), 0.0, 1.0), hw;
  if (hull == 3) hw = 0.47;
  else if (hull == 1) hw = 0.42*sqrt(max(1.0 - (2.0*y - 1.0)*(2.0*y - 1.0), 0.0));
  else if (hull == 2) hw = (0.10 + 0.34*y)*(1.0 - smoothstep(0.62, 0.95, y));
  else hw = asp*0.42*pow(max(4.0*y*(1.0 - y), 0.0), 0.55);
  return mix(a, clamp(0.5 + (hw - abs(p.x))/(0.6*hw + 1e-4), 0.0, 1.0), t) * step(y, 1.0);
}
`;
export const LEAF_D = SPECIAL + MAIN;
