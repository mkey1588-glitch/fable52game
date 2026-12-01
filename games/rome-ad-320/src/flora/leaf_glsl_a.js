// Leaf cards, part A: the shared engine - one leaf, leaves along a stem (sprig), twigs along a stem (spray).
// Everything is evaluated by folding the card into a few candidate leaves, so the cost does not grow with
// the number of leaves drawn. Pattern space: +y from the stem to the tip of the card (0..1), x across it.
// Names carry the prefix lf: this chunk is compiled into the surface shader and into the shadow depth shader.
export const LEAF_A = /* glsl */`
// tw twigs a side on the main stem (0: a single stem), ta their angle, tl their length; d spacing of the leaves
// along a stem, la their angle, L length, W half width, pt 0.5 round .. 1.6 lance-shaped, opp 1 opposite / 0
// alternate, lob 0 plain / 3 / 5 palmate lobes, pet bare stalk as a fraction of L
struct LfP { float tw, ta, tl, d, la, L, W, pt, opp, lob, pet; };
bool lfMass = false;                                             // draw each twig as one mass of foliage (middle distance)
float lfPx = 0.002;                                              // size of a pixel in pattern units (set by romeLeaf)
float lfH(float n){ return fract(sin(n*91.345 + 0.7)*47453.5453); }
// A tuft of pine needles fanning out from q = 0 round the +x axis, R long. Needles never get thinner than a pixel.
float lfTuft(vec2 q, float R){
  float r = length(q), th = atan(q.y, q.x), k = floor(th/0.15), h = lfH(k*5.3 + floor(R*977.0));
  float tk = (k + 0.5 + 0.6*(h - 0.5))*0.15, ll = R*(0.6 + 0.4*lfH(h*13.0))*(1.0 - 0.22*abs(th));
  return max(0.0035, 0.7*lfPx) - r*abs(th - tk) - step(ll, r)*9.0 - step(2.0, abs(th))*9.0;
}
float lfLens(float u, float v, float L, float W, float pt){
  float s = clamp(u/L, 0.0, 1.0), e = 1.0 - (2.0*s - 1.0)*(2.0*s - 1.0);
  return W*pow(e, pt) - abs(v) - step(L, u)*9.0 - step(u, 0.0)*9.0;
}
// Inside-ness (> 0 inside, same units as q) of one leaf: q.x along it from its base, q.y across.
float lfLeaf(vec2 q, float L, float W, float pt, float lob, float pet){
  float u = q.x - pet*L, stalk = (0.07*W + 0.0015) - abs(q.y) - step(pet*L + 0.02*L, q.x)*9.0 - step(q.x, 0.0)*9.0;
  if (lob < 0.5) return max(stalk, lfLens(u, q.y, L, W, pt));
  if (lob > 8.5) return lfTuft(q, L);
  vec2 r = vec2(u - 0.16*L, abs(q.y)); float d = max(stalk, 0.25*L - length(r - vec2(0.10*L, 0.0)));
  float da = lob < 4.0 ? 1.05 : 0.86;
  for (int k = 0; k < 3; k++) {
    if (k == 2 && lob < 4.0) break;
    float a = float(k)*da; vec2 dir = vec2(cos(a), sin(a));
    float ll = L*(k == 0 ? 0.84 : k == 1 ? 0.70 : 0.44);
    d = max(d, lfLens(dot(r, dir), dir.x*r.y - dir.y*r.x, ll, W*(k == 2 ? 0.75 : 1.0), pt));
  }
  return d;
}
// Leaves along a stem that runs up +y from the origin for len. sh = (along the winning leaf 0..1, across -1..1,
// a random number per leaf); sh.z < 0 marks the stem.
float lfSprig(vec2 p, float len, LfP P, float seed, inout vec3 sh){
  if (lfMass) { sh = vec3(0.5, 0.0, lfH(seed + 0.3)); return lfLens(p.y + 0.04*len, p.x, len*1.1, P.L*sin(P.la)*0.8 + P.W, 0.6); }
  if (abs(p.x) > P.L*(1.05 + P.pet) + P.W || p.y < -P.L || p.y > len + P.L) return -9.0;      // nothing of this stem reaches here
  float n = max(1.0, floor(len/P.d)), sg = p.x < 0.0 ? -1.0 : 1.0, ax = abs(p.x);
  float off = sg < 0.0 ? 0.5*P.d*(1.0 - P.opp) : 0.0;
  float best = 0.008*(1.0 - 0.6*p.y/len) + 0.002 - ax - step(len, p.y)*9.0 - step(p.y, 0.0)*9.0;
  if (best > -0.004) sh.z = -1.0;
  float t = (p.y - off - ax*cos(P.la)/sin(P.la))/P.d - 0.6, i0 = floor(t + 0.5);
  for (int k = -1; k <= 1; k++) {
    float i = i0 + float(k); if (i < 0.0 || i > n - 0.5) continue;
    float h = lfH(i*7.13 + sg*2.7 + seed), a = P.la + (h - 0.5)*0.9;
    float ll = P.L*(0.62 + 0.5*lfH(h*31.7 + 1.0))*(1.0 - 0.3*i/n), ww = P.W*ll/P.L;
    vec2 dir = vec2(sin(a)*sg, cos(a)), r = p - vec2(0.0, (i + 0.6)*P.d + off);
    vec2 q = vec2(dot(r, dir), dir.x*r.y - dir.y*r.x);
    float e = lfLeaf(q, ll, ww, P.pt, P.lob, P.pet);
    if (e > best) { best = e; sh = vec3((q.x - P.pet*ll)/ll, q.y/ww, h); }
  }
  vec2 r = p - vec2(0.0, len - 0.02); float h = lfH(seed + 5.5);
  float e = lfLeaf(vec2(r.y, r.x), P.L*0.9, P.W*0.9, P.pt, P.lob, P.pet*0.5);
  if (e > best) { best = e; sh = vec3((r.y - P.pet*0.45*P.L)/(P.L*0.9), r.x/(P.W*0.9), h); }
  return best;
}
// A whole card: a main stem up +y (0..1) with twigs on its lower part, each a sprig, and a sprig at its top.
float lfSpray(vec2 p, LfP P, float seed, inout vec3 sh){
  if (P.tw < 0.5) return lfSprig(p, 0.97, P, seed, sh);
  float sg = p.x < 0.0 ? -1.0 : 1.0, ax = abs(p.x), d = 0.66/P.tw, off = sg < 0.0 ? 0.5*d : 0.0;
  float best = 0.011*(1.0 - 0.5*p.y) + 0.002 - ax - step(0.66, p.y)*9.0 - step(p.y, 0.0)*9.0;
  if (best > -0.004) sh.z = -1.0;
  float t = (p.y - off - ax*cos(P.ta)/sin(P.ta))/d - 0.3, j0 = floor(t);
  for (int k = 0; k <= 1; k++) {
    float j = j0 + float(k); if (j < 0.0 || j > P.tw - 0.5) continue;
    float h = lfH(j*3.71 + sg*1.3 + seed*1.7), a = P.ta + (h - 0.5)*0.7, oy = (j + 0.3)*d + off;
    float tl = P.tl*(1.0 - 0.6*oy)*(0.8 + 0.4*lfH(h*17.0));
    vec2 dir = vec2(sin(a)*sg, cos(a)), r = p - vec2(0.0, oy);
    vec3 s2 = sh; float e = lfSprig(vec2(dir.y*r.x - dir.x*r.y, dot(r, dir)), tl, P, seed + j*9.1 + sg*4.0, s2);
    if (e > best) { best = e; sh = s2; }
  }
  if (p.y > 0.6 - P.L) { vec3 s2 = sh; float e = lfSprig(p - vec2(0.0, 0.6), 0.38, P, seed + 77.0, s2); if (e > best) { best = e; sh = s2; } }
  return best;
}
// Shade a leaf from sh: paler midrib and side veins, darker towards the stalk, leaf-to-leaf variation;
// under: colour of the underside shown by a few turned leaves (weight uw); stems take the bark colour.
vec3 lfShade(vec3 col, vec3 sh, float px, vec3 under, float uw){
  if (sh.z < 0.0) return mix(col, vec3(0.16, 0.11, 0.07), 0.8);
  float fine = 1.0 - smoothstep(0.004, 0.02, px);
  float rib = (1.0 - smoothstep(0.03, 0.10, abs(sh.y))) * fine;
  float vein = (1.0 - smoothstep(0.10, 0.22, abs(fract(sh.x*7.0 - abs(sh.y)*1.4) - 0.5))) * fine * (1.0 - smoothstep(0.75, 1.0, abs(sh.y)));
  vec3 c = col * (0.72 + 0.5*sh.z) * (0.78 + 0.3*clamp(sh.x, 0.0, 1.0));
  c = mix(c, under, step(1.0 - uw, fract(sh.z*7.31)));
  c *= 1.0 + 0.30*rib - 0.10*vein;
  return mix(c, c*vec3(1.25, 1.12, 0.55), step(0.94, fract(sh.z*3.17))*0.6);
}
`;
