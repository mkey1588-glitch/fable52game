// ============================================================================
// 40_flora — every plant in the film. Trees with real branch skeletons and thousands of alpha-tested
// leaf-cluster cards (baked atlas: alpha as a distance field, normal map, translucency mask), lit with
// sun-through-leaf transmission, baked crown occlusion and leaf-shaped shadows; wind in the vertex shader.
// Species: maples, ginkgos (incl. the thousand-year ginkgo on Temple Peak), Huangshan pines, bamboo, plum,
// magnolia, azalea / berry shrubs, wisteria, ivy and crimson creepers, ferns, grass, silver-grass, lotus.
// Stateless: update(F) only re-bins instances into distance LODs as a pure function of the camera position.
// ============================================================================
const V3 = THREE.Vector3, M4 = THREE.Matrix4, Q4 = THREE.Quaternion;
const { sat, lerp, smooth, rng, clamp } = K;
const W = K.world, S = W.sites, TAU = Math.PI * 2;
const CX = 6, CY = 4;
const C = { mapleA: 0, mapleB: 1, mapleC: 2, mapleD: 3, mapleS: 4, ginkgoA: 5, ginkgoD: 6, pine: 7, pineD: 8, bamboo: 9, broad: 10, broadD: 11,
  fern: 12, grass: 13, reed: 14, blossom: 15, wist: 16, berry: 17, lotus: 18, blossomD: 19, ginkgoB: 20, magnolia: 21, ribbon: 22, ivy: 23 };
const DENSE = { 0: 3, 1: 3, 2: 3, 5: 6, 20: 6, 7: 8, 10: 11, 17: 11, 23: 11, 15: 19, 9: 9 };

// ---------------------------------------------------------------- leaf atlas (6 x 4 cells of 512 px)
const ATLAS = /* glsl */`
#define PI 3.14159265
uniform float uOut;
struct L { float d; float sh; float id; float mt; vec2 n; float tr; };
float h1(float x){ return kHash11(x * 1.731 + 3.7); }
vec2 h2(float x){ return vec2(kHash11(x * 1.317 + 1.1), kHash11(x * 2.171 + 7.3)); }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float sdSeg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba)/dot(ba, ba), 0., 1.); return length(pa - ba*h); }
// layer a shape over what is already there (later shapes lie on top and cast a contact shadow)
void put(inout L a, float d, float sh, float id, float mt, vec2 n, float tr){
  if (d < 0. || d < a.d) { a.sh = sh; a.id = id; a.mt = mt; a.n = n; a.tr = tr; }
  else if (a.d < 0.) a.sh *= .58 + .42*smoothstep(0., .03, d);
  a.d = min(a.d, d);
}
// lanceolate lobe along +x: length len, half-width w*len, serration teeth, tipk < 1 draws the tip out to a point
float lobe(vec2 q, float len, float w, float teeth, float tipk){
  float t = q.x/len, tc = clamp(t, 0., 1.);
  float prof = pow(sin(PI*pow(tc, .6)), .8)*mix(1., tipk, smoothstep(.4, 1., tc));
  float saw = teeth > 0. ? (fract(tc*teeth) - .5)*step(.1, tc)*.34 : 0.;
  float d = abs(q.y) - w*len*prof*(1. + saw);
  if (t < 0.) d = max(d, -q.x);
  if (t > 1.) d = max(d, q.x - len);
  return d;
}
// palmate leaf, base at the origin, tip toward +y, central lobe length 1. nl = 3 -> seven lobes, 2 -> five
float palmate(vec2 q, float sd, float nl, float w, float teeth, out float vein, out vec2 cup){
  float d = 1e3; vein = 0.; cup = vec2(0.);
  for (float i = -3.; i <= 3.; i++) {
    float ai = abs(i); if (ai > nl) continue;
    float ang = i*(.66 + .1*(h1(sd + ai) - .5));
    float len = (1. - .05*ai - .055*ai*ai)*(.9 + .2*h1(sd*1.7 + i + 5.));
    vec2 dir = vec2(sin(ang), cos(ang)), prp = vec2(dir.y, -dir.x);
    vec2 lq = vec2(dot(q, dir), dot(q, prp));
    float dl = lobe(lq, len, w, teeth, .5);
    if (dl < d) { d = dl; cup = prp*clamp(lq.y/(w*len), -1., 1.); }
    float inl = step(0., lq.x)*step(lq.x, len*.96);
    vein = max(vein, inl*smoothstep(.02, .006, abs(lq.y)));
    float sv = abs(fract((lq.x - abs(lq.y)*1.5)/len*6.5 + .5) - .5);
    vein = max(vein, inl*.5*smoothstep(.13, .04, sv)*step(abs(lq.y), w*len*.9));
  }
  d = min(d, length(q - vec2(0., .1)) - .12 - w*.5);
  return d;
}
void drawPalm(inout L a, vec2 p, vec2 base, float ang, float S, float sd, float dmg, float nl, float w, float teeth){
  vec2 ax = vec2(sin(ang), cos(ang)), px = vec2(ax.y, -ax.x);
  vec2 q = vec2(dot(p - base, px), dot(p - base, ax))/S;
  if (dot(q, q) > 2.4) return;
  float curl = step(.8, dmg); q.x *= 1. + .9*curl; q.x += curl*.25*q.y*q.y;
  float vein; vec2 cup;
  float d = palmate(q, sd, nl, w, teeth, vein, cup);
  float sh = .8 + .24*vein + .2*(kNoise(q*7. + sd*3.1) - .5) + .1*(kNoise(q*31. + sd) - .5);
  sh *= 1. - .22*smoothstep(-.06, 0., d);
  sh *= 1. - .3*curl*smoothstep(-.1, .3, q.x);
  if (dmg > .3) for (float k = 0.; k < 3.; k++) {
    vec2 c = vec2((h1(sd + k*3.3) - .5)*.9, .2 + .65*h1(sd*2.1 + k));
    float dh = .05 + .08*h1(sd*4.7 + k) - length(q - c) + .05*(kNoise(q*19. + k*7.) - .5);
    d = max(d, dh); sh *= .42 + .58*smoothstep(0., .08, -dh);
  }
  vec2 n = (h2(sd*3.1) - .5)*(.9 + .5*curl) + (px*cup.x + ax*cup.y)*.38;
  put(a, d*S/(1. + .5*curl), sh, h1(sd*9.3 + .5), 1., n, 1. - .5*vein);
}
void drawMaple(inout L a, vec2 p, vec2 base, float ang, float S, float sd, float dmg){ drawPalm(a, p, base, ang, S, sd, dmg, 3., .15, 8.); }
void twig(inout L a, vec2 p, vec2 b0, float bend, float tl, float w){
  float d = 1e3; vec2 prev = b0;
  for (float i = 1.; i <= 6.; i++){ float t = i/6.; vec2 c = b0 + vec2(bend*t*t, tl*t); d = min(d, sdSeg(p, prev, c) - w*(1. - .6*t)); prev = c; }
  put(a, d, .9, .3, 0., vec2(0.), 0.);
}
void mapleCluster(inout L a, vec2 p, float sd, float np, float S, float bend, float tl, float dmgAmt){
  vec2 b0 = vec2(.5, .03);
  twig(a, p, b0, bend, tl, .008);
  for (float i = 0.; i <= np; i++){
    float t = i < np ? (i + 1.1)/(np + .9) : 1.;
    vec2 c = b0 + vec2(bend*t*t, tl*t); float ta = atan(2.*bend*t, tl);
    for (float s = -1.; s <= 1.; s += 2.){
      float k = sd + i*7.13 + s*2.71;
      float ang = ta + s*(i < np ? .8 + .4*h1(k) : .3 + .22*h1(k));
      float pl = .05 + .05*h1(k + 1.);
      vec2 lb = c + vec2(sin(ang), cos(ang))*pl;
      put(a, sdSeg(p, c, lb) - .0042, .95, .2, 0., vec2(0.), 0.);
      float dm = h1(k + 2.) < dmgAmt ? .35 + .65*h1(k + 3.) : 0.;
      drawMaple(a, p, lb, ang + s*.3*(h1(k + 4.) - .3), S*(.8 + .35*h1(k + 5.))*(1. - .1*t), k, dm);
    }
  }
}
void mapleDense(inout L a, vec2 p, float sd){
  for (float j = 0.; j < 5.; j++) for (float i = 0.; i < 5.; i++){
    float h = kHash12(vec2(i, j) + sd); vec2 hh = kHash22(vec2(i, j)*1.7 + sd);
    vec2 c = (vec2(i, j) + .5 + (hh - .5)*.85)/5.; c = .5 + (c - .5)*.8;
    if (length(c - .5) > .42 + .1*h) continue;
    float ang = h*6.283, S = .13 + .05*hh.x;
    drawMaple(a, p, c - vec2(sin(ang), cos(ang))*S*.35, ang, S, sd*3. + i*5. + j*11., 0.);
  }
}
void drawGinkgo(inout L a, vec2 p, vec2 base, float ang, float S, float sd);
void drawOval(inout L a, vec2 p, vec2 base, float ang, float len, float w, float sd, float mt, float teeth, float tipk);
// loose leaves, one per quadrant: maple, torn maple, ginkgo fan, petal
void mapleSingles(inout L a, vec2 p, float sd){
  for (float j = 0.; j < 2.; j++) for (float i = 0.; i < 2.; i++){
    float k = sd + i*3. + j*7.; float ang = h1(k)*6.283, S = .2 + .03*h1(k + 1.);
    vec2 c = vec2(.25 + .5*i, .25 + .5*j), ax = vec2(sin(ang), cos(ang));
    if (j < .5) { put(a, sdSeg(p, c - ax*S*.42, c - ax*S*.8) - .004, .95, .2, 0., vec2(0.), 0.); drawMaple(a, p, c - ax*S*.42, ang, S, k, i > .5 ? .5 : 0.); }
    else if (i < .5) { put(a, sdSeg(p, c - ax*.1, c - ax*.19) - .004, .95, .2, 0., vec2(0.), 0.); drawGinkgo(a, p, c - ax*.1, ang, .22, k); }
    else drawOval(a, p, c - ax*.13, ang, .26, .33, k, 1., 0., .85);
  }
}
void drawGinkgo(inout L a, vec2 p, vec2 base, float ang, float S, float sd){
  vec2 ax = vec2(sin(ang), cos(ang)), px = vec2(ax.y, -ax.x);
  vec2 q = vec2(dot(p - base, px), dot(p - base, ax))/S;
  if (dot(q, q) > 1.7) return;
  float r = length(q), th = atan(q.x, q.y), tm = .95 + .3*h1(sd);
  float R = 1. - .12*pow(abs(th)/tm, 2.) + .03*sin(th*21. + sd*9.) + .012*sin(th*57.);
  R *= 1. - .34*exp(-pow(th/.07, 2.))*step(.25, h1(sd*2.3));
  float d = max(r - R, (abs(th) - tm)*r);
  float vein = .5 + .5*sin(th*110.);
  float sh = .78 + .1*vein*smoothstep(.15, .5, r) + .14*r + .14*(kNoise(q*6. + sd) - .5) - .12*smoothstep(-.05, 0., d);
  vec2 n = (h2(sd*3.1) - .5)*.9 + (px*q.x + ax*q.y)*(r - .45)*.6;
  put(a, d*S, sh, h1(sd*9.3), 1., n, 1.);
}
void ginkgoSpur(inout L a, vec2 p, vec2 c, float dir, float sd, float S, float n){
  for (float i = 0.; i < n; i++){
    float k = sd + i*3.7; float ang = dir + (i - (n - 1.)*.5)*(2.6/n) + (h1(k) - .5)*.3; float pl = S*(.55 + .5*h1(k + 1.));
    vec2 lb = c + vec2(sin(ang), cos(ang))*pl;
    put(a, sdSeg(p, c, lb) - .0038, .95, .2, 0., vec2(0.), 0.);
    drawGinkgo(a, p, lb, ang + (h1(k + 2.) - .5)*.5, S*(.8 + .35*h1(k + 3.)), k);
  }
}
void ginkgoDense(inout L a, vec2 p, float sd){
  for (float j = 0.; j < 5.; j++) for (float i = 0.; i < 5.; i++){
    float h = kHash12(vec2(i, j) + sd); vec2 hh = kHash22(vec2(i, j)*1.7 + sd);
    vec2 c = (vec2(i, j) + .5 + (hh - .5)*.85)/5.; c = .5 + (c - .5)*.8;
    if (length(c - .5) > .42 + .1*h) continue;
    float ang = h*6.283, S = .15 + .05*hh.x;
    drawGinkgo(a, p, c - vec2(sin(ang), cos(ang))*S*.5, ang, S, sd*3. + i*5. + j*11.);
  }
}
// pine: a brush of needles
void drawTuft(inout L a, vec2 p, vec2 c, float ang, float len, float sd){
  vec2 q = p - c; float r = length(q); if (r > len*1.05) return;
  vec2 ax = vec2(sin(ang), cos(ang));
  float th = atan(q.x*ax.y - q.y*ax.x, dot(q, ax));
  const float span = 2.4; float dth = span*2./34.;
  float i = floor(th/dth + .5), thi = i*dth, h = h1(i*3.7 + sd);
  float l = len*(.66 + .34*h)*(1. - .3*abs(thi)/span);
  float d = max(r*abs(sin(th - thi)) - .0036*(1. - .45*r/l), r - l);
  d = max(d, (abs(thi) - span)*.01);
  float dir = thi + ang;
  put(a, d, .5 + .7*pow(r/len, 1.6) + .14*(h - .5), h, 1., vec2(cos(dir), -sin(dir))*(h - .5)*.9, .7);
}
void pinePad(inout L a, vec2 p, float sd){
  twig(a, p, vec2(.5, .03), .03, .62, .011);
  for (float i = 0.; i < 7.; i++){
    float t = .16 + .125*i, s = mod(i, 2.)*2. - 1.; vec2 c = vec2(.5 + .03*t*t, .03 + .62*t);
    vec2 e = c + vec2(s*(.17 + .07*h1(sd + i*3.)), .1 + .08*h1(sd + i*7.))*(1. - .3*t);
    put(a, sdSeg(p, c, e) - .0055, .9, .3, 0., vec2(0.), 0.);
    drawTuft(a, p, mix(c, e, .45), s*1.1, .1, sd + i*5.);
    drawTuft(a, p, e, s*(.5 + .5*h1(sd + i)), .12 + .03*h1(sd + i*2.), sd + i*9. + 3.);
    drawTuft(a, p, e + vec2(s*.05, .07), s*.2, .1, sd + i*17. + 5.);
    drawTuft(a, p, c, s*-.6, .095, sd + i*13. + 1.);
  }
  drawTuft(a, p, vec2(.515, .7), 0., .15, sd + 77.);
}
void pineDense(inout L a, vec2 p, float sd){
  for (float j = 0.; j < 4.; j++) for (float i = 0.; i < 5.; i++){
    vec2 hh = kHash22(vec2(i, j)*1.7 + sd);
    vec2 c = (vec2(i + .5*mod(j, 2.), j) + .5 + (hh - .5)*.7)/vec2(5.5, 4.); c = .5 + (c - .5)*.72;
    drawTuft(a, p, c, hh.x*6.283, .17 + .05*hh.y, sd + i*5. + j*11.);
  }
}
// plain leaf (ovate / lanceolate) with midrib and side veins
void drawOval(inout L a, vec2 p, vec2 base, float ang, float len, float w, float sd, float mt, float teeth, float tipk){
  vec2 ax = vec2(sin(ang), cos(ang)), px = vec2(ax.y, -ax.x);
  vec2 q = vec2(dot(p - base, ax), dot(p - base, px));
  if (q.x < -.03 || q.x > len + .03 || abs(q.y) > len*w*1.5 + .03) return;
  float d = lobe(q, len, w, teeth, tipk);
  float mid = smoothstep(.01, .003, abs(q.y)), sv = abs(fract((q.x - abs(q.y)*.9)/len*7.) - .5);
  float vein = max(mid, .45*smoothstep(.12, .04, sv));
  float sh = .8 + .2*vein + .14*(kNoise(q*40. + sd) - .5) - .2*smoothstep(-.012, 0., d);
  vec2 n = (h2(sd*3.1) - .5)*.9 + px*clamp(q.y/(w*len), -1., 1.)*.4;
  put(a, d, sh, h1(sd*9.3), mt, n, 1. - .4*vein);
}
void bambooSpray(inout L a, vec2 p, float sd){
  twig(a, p, vec2(.5, .03), .05, .5, .005);
  for (float k = 0.; k < 3.; k++){
    float t = k < 2. ? .45 + .28*k : 1.; vec2 c = vec2(.5 + .05*t*t, .03 + .5*t); float dir = k < 2. ? (k*2. - 1.)*-1.05 : .1;
    vec2 e = c + vec2(sin(dir), cos(dir))*(k < 2. ? .1 : 0.);
    put(a, sdSeg(p, c, e) - .0035, .9, .3, 0., vec2(0.), 0.);
    for (float j = 0.; j < 5.; j++){ float kk = sd + k*7. + j*3.; drawOval(a, p, e, dir + (j - 2.)*.4 + (h1(kk) - .5)*.2, .28 + .14*h1(kk + 1.), .085, kk, 1., 0., .3); }
  }
}
void broadCluster(inout L a, vec2 p, float sd, float n, float len, float w, float tl){
  twig(a, p, vec2(.5, .03), .07, tl, .006);
  for (float i = 0.; i < n; i++){
    float t = (i + 1.)/n, s = mod(i, 2.)*2. - 1.; vec2 c = vec2(.5 + .07*t*t, .03 + tl*t); float k = sd + i*4.3;
    float ang = (i == n - 1. ? 0. : s*(.75 + .45*h1(k))) + atan(.14*t, tl);
    drawOval(a, p, c, ang, len*(.75 + .4*h1(k + 1.)), w, k, 1., 0., .6);
  }
}
void broadDense(inout L a, vec2 p, float sd){
  for (float j = 0.; j < 5.; j++) for (float i = 0.; i < 5.; i++){
    float h = kHash12(vec2(i, j) + sd); vec2 hh = kHash22(vec2(i, j)*1.7 + sd);
    vec2 c = (vec2(i, j) + .5 + (hh - .5)*.85)/5.; c = .5 + (c - .5)*.8;
    if (length(c - .5) > .42 + .1*h) continue;
    float ang = h*6.283, len = .2 + .08*hh.x;
    drawOval(a, p, c - vec2(sin(ang), cos(ang))*len*.5, ang, len, .22, sd*3. + i*5. + j*11., 1., 0., .6);
  }
}
float rx(float y){ return .5 + .03*sin((y - .03)*5.); }
void fern(inout L a, vec2 p, float sd){
  const float y0 = .03, y1 = .96, sp = .042;
  float t = clamp((p.y - y0)/(y1 - y0), 0., 1.);
  put(a, max(abs(p.x - rx(p.y)) - .006*(1.2 - t), max(y0 - p.y, p.y - y1)), .8, .3, 1., vec2(0.), .5);
  float j0 = floor((p.y - y0)/sp);
  for (float k = -4.; k <= 0.; k++) for (float s = -1.; s <= 1.; s += 2.){
    float j = j0 + k; if (j < 1.) continue; float yb = y0 + j*sp + (s > 0. ? sp*.5 : 0.); if (yb > y1 - .02) continue;
    float tj = (yb - y0)/(y1 - y0);
    float len = .37*smoothstep(0., .14, tj)*pow(1. - tj, .75) + .012;
    drawOval(a, p, vec2(rx(yb), yb), s*(1.12 - .25*tj), len, .15, sd + j*2. + s, 1., 9., .55);
  }
}
float blade(vec2 p, vec2 b, float h, float o1, float o2, float w, out float u){
  u = (p.y - b.y)/h; float uc = clamp(u, 0., 1.);
  float cx = b.x + o1*uc + o2*uc*uc, sl = (o1 + 2.*o2*uc)/h;
  float d = abs(p.x - cx)/sqrt(1. + sl*sl) - w*(1. - .92*uc);
  return max(d, (abs(u - .5) - .5)*h);
}
void grass(inout L a, vec2 p, float sd, float n, float wd, float spread){
  for (float i = 0.; i < n; i++){
    vec2 hh = h2(sd + i*3.17); float h3 = h1(sd*2. + i);
    float bx = .5 + (hh.x - .5)*spread, ht = .42 + .52*h3, lean = ((hh.y - .5)*.9 + (bx - .5)*2.)*.8;
    float u; float d = blade(p, vec2(bx, .025), ht, lean*.12, lean*.5*ht, wd*(.7 + .6*hh.y), u);
    put(a, d, .5 + .65*clamp(u, 0., 1.), h3, 1., vec2(clamp(lean, -.8, .8)*clamp(u, 0., 1.), 0.), 1.);
  }
}
void reed(inout L a, vec2 p, float sd){
  for (float k = 0.; k < 3.; k++){
    float top = .64 + .2*h1(sd + k*3.1), bx = .5 + (k - 1.)*.09 + (h1(sd + k) - .5)*.04, lean = (h1(sd + k*7.) - .5)*.2;
    float u;
    for (float j = 0.; j < 5.; j++){
      float yb = .04 + .1*j + .04*h1(sd + k*5. + j), s = mod(j + k, 2.)*2. - 1.;
      float bh = .26 + .22*h1(sd + j*2.3 + k), o2 = s*(.12 + .2*h1(sd + j + k*7.));
      float d = blade(p, vec2(bx + lean*pow(yb/top, 2.), yb), bh, s*.02, o2, .012, u);
      put(a, d, .55 + .55*clamp(u, 0., 1.), h1(sd + j*1.3 + k*4.), 1., vec2(s*clamp(u, 0., 1.)*.7, 0.), 1.);
    }
    float ds = blade(p, vec2(bx, .025), top, 0., lean, .0065, u);
    put(a, ds, .8, .5, 1., vec2(0.), .6);
    vec2 pa = vec2(bx + lean, top - .01), pb = pa + vec2(lean*1.2 + (h1(sd + k*9.) - .5)*.12, .2 + .06*h1(sd + k*11.));
    vec2 ba = pb - pa; float hh = clamp(dot(p - pa, ba)/dot(ba, ba), 0., 1.);
    float dp = length(p - pa - ba*hh) - (.006 + .034*sin(PI*pow(hh, .7))) + .03*(kNoise(p*vec2(170., 60.) + k*9.) - .5);
    put(a, dp, .55 + .7*kNoise(p*vec2(260., 40.)), h1(sd + k*13.), .5, vec2(kNoise(p*120.) - .5, 0.), 1.);
  }
}
void drawFlower(inout L a, vec2 p, vec2 c, float R, float sd, float np){
  vec2 q = (p - c)/R; float r = length(q); if (r > 1.3) return;
  float th = atan(q.x, q.y) + sd, seg = 6.2832/np, i = floor(th/seg + .5), tl = th - i*seg;
  vec2 lq = r*vec2(sin(tl), cos(tl));
  float d = length((lq - vec2(0., .58))*vec2(1., .82)) - .43;
  d = max(d, -(length(lq - vec2(0., 1.06)) - .1));
  d = min(d, r - .22);
  float sh = .8 + .3*smoothstep(.15, .9, r) + .06*sin(tl*11.);
  sh = mix(sh, .5 + .5*step(.6, kNoise(q*14. + sd)), smoothstep(.24, .14, r));
  float pa = i*seg - sd;
  put(a, d*R, sh, fract(h1(sd)*.7 + h1(sd + i*.37)*.3), .5, vec2(sin(pa), cos(pa))*.45*smoothstep(.1, .5, r) + (h2(sd) - .5)*.5, 1.);
}
vec2 zz(float t){ return vec2(.5 + .06*sin(t*8.), .03 + .86*t); }
void blossom(inout L a, vec2 p, float sd){
  float d = 1e3; vec2 prev = zz(0.);
  for (float i = 1.; i <= 9.; i++){ vec2 c = zz(i/9.); d = min(d, sdSeg(p, prev, c) - .007*(1.3 - i/9.)); prev = c; }
  d = min(d, sdSeg(p, zz(.3), zz(.3) + vec2(-.22, .16)) - .005); d = min(d, sdSeg(p, zz(.55), zz(.55) + vec2(.24, .13)) - .005);
  put(a, d, .8, .3, 0., vec2(0.), 0.);
  for (float i = 0.; i < 3.; i++){ float k = sd + i*9.; drawOval(a, p, zz(.2 + .3*i), (mod(i, 2.)*2. - 1.)*1.1, .13, .2, k, 1., 0., .6); }
  for (float i = 0.; i < 11.; i++){
    float k = sd + i*4.7; vec2 c = i < 7. ? zz(.14 + .14*i) + (h2(k) - .5)*.1 : (i < 9. ? zz(.3) + vec2(-.22, .16)*(.5 + .5*(i - 7.)) : zz(.55) + vec2(.24, .13)*(.5 + .5*(i - 9.)));
    if (h1(k + 2.) < .2) put(a, length(p - c) - .028, .7, h1(k), .5, vec2(0.), .6);
    else drawFlower(a, p, c, .085 + .035*h1(k + 1.), k, 5.);
  }
}
void blossomDense(inout L a, vec2 p, float sd){
  for (float j = 0.; j < 4.; j++) for (float i = 0.; i < 4.; i++){
    vec2 hh = kHash22(vec2(i, j)*1.7 + sd); vec2 c = (vec2(i, j) + .5 + (hh - .5)*.8)/4.; c = .5 + (c - .5)*.8;
    put(a, sdSeg(p, c, c + (hh.yx - .5)*.3) - .005, .8, .3, 0., vec2(0.), 0.);
    if (hh.x < .8) drawFlower(a, p, c, .1 + .04*hh.y, sd + i*5. + j*11., 5.);
  }
}
void wisteria(inout L a, vec2 p, float sd){
  twig(a, p, vec2(.5, .03), .03, .9, .004);
  for (float j = 0.; j < 56.; j++){
    float t = pow(j/56., .9); vec2 hh = h2(sd + j*1.71);
    float wd = .19*pow(1. - t, .6) + .012;
    vec2 c = vec2(.5 + .03*t*t + (hh.x - .5)*2.*wd, .055 + .88*t + (hh.y - .5)*.03);
    float R = .044*(1. - .68*t)*(.8 + .4*hh.y);
    vec2 q = (p - c)/R; if (dot(q, q) > 4.) continue;
    q = rot((hh.x - .5)*2.5)*q;
    put(a, (length(q*vec2(1., .8) - vec2(0., .15)) - .85)*R, .9 + .2*clamp(q.y, -1., 1.), hh.y, .5, q*.4, 1.);
    put(a, (length(q - vec2(0., -.5)) - .45)*R, .6, hh.y, .5, q*.3, .8);
  }
}
void berries(inout L a, vec2 p, float sd){
  broadCluster(a, p, sd, 6., .24, .2, .7);
  for (float k = 0.; k < 3.; k++){
    float t = .3 + .3*k; vec2 c0 = vec2(.5 + .07*t*t + (mod(k, 2.)*2. - 1.)*.1, .03 + .7*t - .03);
    for (float j = 0.; j < 9.; j++){
      vec2 c = c0 + (h2(sd + k*11. + j*3.1) - .5)*.13; float R = .024 + .008*h1(sd + j + k);
      vec2 q = (p - c)/R; float r = length(q); if (r > 1.6) continue;
      put(a, (r - 1.)*R, .7 + .4*(1. - r*r) + .5*smoothstep(.35, .1, length(q - vec2(-.35, .35))), h1(sd + j*.7 + k), .5, q*.8, .2);
    }
  }
}
void lotus(inout L a, vec2 p){
  vec2 q = p - .5; float r = length(q), th = atan(q.x, q.y);
  float R = .44 + .012*sin(th*9. + 1.) + .006*sin(th*23.);
  float d = max(r - R, -((abs(th - 2.2) - .07)*r));
  float vein = pow(abs(cos(th*11.)), 26.)*smoothstep(.03, .2, r);
  float sh = .74 + .24*vein + .25*smoothstep(.08, 0., r) - .15*smoothstep(-.03, 0., d) + .1*(kNoise(q*20.) - .5);
  put(a, d, sh, .5, 1., -q/R*.5, .9);
}
void magnolia(inout L a, vec2 p, float sd){
  vec2 q0 = p - .5;
  for (float ring = 0.; ring < 2.; ring++) for (float i = 0.; i < 6.; i++){
    float ang = i*1.0472 + ring*.5236 + (h1(sd + i + ring*7.) - .5)*.25;
    float len = (ring < .5 ? .43 : .3)*(.9 + .2*h1(sd*3. + i + ring*5.));
    vec2 ax = vec2(sin(ang), cos(ang)), px = vec2(ax.y, -ax.x);
    vec2 q = vec2(dot(q0, ax), dot(q0, px));
    float d = lobe(q, len, .27, 0., .75), t = clamp(q.x/len, 0., 1.);
    float sh = .55 + .55*t - .12*smoothstep(-.015, 0., d) + .05*sin(q.y*90.);
    put(a, d, sh, .3 + .5*h1(sd + i*3. + ring), .5, ax*(.5 - .3*ring) + px*clamp(q.y/(.27*len), -1., 1.)*.3, 1.);
  }
  put(a, length(q0) - .06, .7, .9, .5, vec2(0.), .3);
}
void ribbon(inout L a, vec2 p){
  float x = p.x - .5 - .06*sin(p.y*9.), w = .26 + .02*sin(p.y*23.);
  float d = max(abs(x) - w, max(.03 - p.y, p.y - .97));
  d = max(d, (p.y - (.97 - .1*(1. - abs(x)/w)))*.7);
  put(a, d, .8 + .2*sin(p.y*31. + x*20.), .5, .5, vec2(cos(p.y*31.)*.5, 0.), 1.);
}
void ivy(inout L a, vec2 p, float sd){
  vec2 prev = vec2(.5, .03); float d = 1e3;
  for (float i = 1.; i <= 8.; i++){ float t = i/8.; vec2 c = vec2(.5 + .05*sin(t*7. + sd), .03 + .9*t); d = min(d, sdSeg(p, prev, c) - .005); prev = c; }
  put(a, d, .9, .3, 0., vec2(0.), 0.);
  for (float i = 0.; i < 8.; i++){
    float t = (i + .5)/8.5, s = mod(i, 2.)*2. - 1., k = sd + i*5.3; vec2 c = vec2(.5 + .05*sin(t*7. + sd), .03 + .9*t);
    float ang = s*(1.2 + .5*h1(k)), pl = .05 + .05*h1(k + 1.);
    vec2 lb = c + vec2(sin(ang), cos(ang))*pl;
    put(a, sdSeg(p, c, lb) - .0035, .95, .2, 0., vec2(0.), 0.);
    drawPalm(a, p, lb, ang + s*.4 + (h1(k + 2.) - .5)*.6, .15 + .05*h1(k + 3.), k, 0., 2., .3, 4.);
  }
}
vec4 bake(vec2 uv){
  vec2 g = uv*vec2(6., 4.), ci = floor(g), p = fract(g); int id = int(ci.x + ci.y*6. + .5);
  L a = L(1., 1., 0., 1., vec2(0.), 1.);
  if (id == 0) mapleCluster(a, p, 11., 3., .21, .06, .52, 0.);
  else if (id == 1) mapleCluster(a, p, 23., 2., .25, -.07, .46, .34);
  else if (id == 2) mapleCluster(a, p, 37., 4., .175, .09, .58, .1);
  else if (id == 3) mapleDense(a, p, 5.);
  else if (id == 4) mapleSingles(a, p, 3.);
  else if (id == 5) { twig(a, p, vec2(.5, .03), .04, .5, .008); ginkgoSpur(a, p, vec2(.505, .2), -1.2, 3., .15, 4.); ginkgoSpur(a, p, vec2(.52, .37), 1.2, 9., .15, 4.); ginkgoSpur(a, p, vec2(.54, .53), 0., 17., .17, 5.); }
  else if (id == 6) ginkgoDense(a, p, 7.);
  else if (id == 7) pinePad(a, p, 3.);
  else if (id == 8) pineDense(a, p, 9.);
  else if (id == 9) bambooSpray(a, p, 5.);
  else if (id == 10) broadCluster(a, p, 13., 9., .25, .21, .68);
  else if (id == 11) broadDense(a, p, 21.);
  else if (id == 12) fern(a, p, 4.);
  else if (id == 13) grass(a, p, 2., 30., .012, .16);
  else if (id == 14) reed(a, p, 6.);
  else if (id == 15) blossom(a, p, 8.);
  else if (id == 16) wisteria(a, p, 2.);
  else if (id == 17) berries(a, p, 31.);
  else if (id == 18) lotus(a, p);
  else if (id == 19) blossomDense(a, p, 12.);
  else if (id == 20) { twig(a, p, vec2(.5, .03), -.05, .42, .008); ginkgoSpur(a, p, vec2(.49, .25), 1.1, 41., .16, 4.); ginkgoSpur(a, p, vec2(.45, .45), -.2, 47., .18, 6.); }
  else if (id == 21) magnolia(a, p, 14.);
  else if (id == 22) ribbon(a, p);
  else ivy(a, p, 19.);
  float bd = min(min(p.x, 1. - p.x), min(p.y, 1. - p.y)); a.d = max(a.d, .018 - bd);
  if (uOut < .5) return vec4(clamp(a.sh*.6, 0., 1.), a.id, a.mt > .75 ? 1. : a.mt > .25 ? 0. : .5, clamp(.5 - a.d*42., 0., 1.));
  vec2 n = a.n; float l = length(n); if (l > .85) n *= .85/l;
  return vec4(n*.5 + .5, sqrt(1. - dot(n, n))*.5 + .5, a.tr);
}`;

// ---------------------------------------------------------------- bark
const BARK = /* glsl */`
float pn(vec2 p, vec2 per){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f);
  return mix(mix(kHash12(mod(i, per)), kHash12(mod(i + vec2(1, 0), per)), f.x), mix(kHash12(mod(i + vec2(0, 1), per)), kHash12(mod(i + vec2(1, 1), per)), f.x), f.y); }
float pf(vec2 p, vec2 per){ float s = 0., a = .5; for (int i = 0; i < 5; i++){ s += a*pn(p*per, per); per *= 2.; a *= .5; } return s/.97; }
float barkH(vec2 uv){
  float x = uv.x*9. + (pf(uv + .3, vec2(3., 6.)) - .5)*7.;
  float r = abs(fract(x) - .5)*2.;
  float h = (1. - r*r)*(.55 + .45*pf(uv, vec2(8., 20.)));
  h -= .4*smoothstep(.56, .7, pf(uv + .7, vec2(5., 14.)));
  return clamp(h + .18*pf(uv + .1, vec2(32., 48.)), 0., 1.);
}
vec4 bake(vec2 uv){
  float h = barkH(uv);
  vec3 c = mix(vec3(.085, .068, .055), vec3(.27, .22, .175), smoothstep(.05, .9, h));
  c *= .75 + .5*pf(uv + .5, vec2(6., 9.));
  float lich = smoothstep(.62, .74, pf(uv + .21, vec2(3., 3.)))*smoothstep(.35, .6, h);
  c = mix(c, vec3(.4, .42, .36), lich*.55);
  float moss = smoothstep(.66, .8, pf(uv + .63, vec2(2., 2.)));
  c = mix(c, vec3(.1, .17, .04)*(.6 + .8*h), moss*.6);
  return vec4(c, h);
}`;

// ---------------------------------------------------------------- shaders
const SWAY = /* glsl */`
vec3 kSway(vec3 p, mat4 im){
  float sc = length(im[0].xyz); vec3 ip = im[3].xyz;
  vec3 wl = normalize(vec3(uWind.x, 0., uWind.y)*mat3(im));
  float h = abs(p.y)*sc, rad = length(p.xz)*sc;
  float ph = uWind.w*1.7 + dot(ip.xz, uWind.xy)*.05;
  float g = .6 + .4*sin(ph) + .22*sin(ph*2.7 + 1.3);
  vec3 d = wl*(uWind.z*g*(.004*h*h + .02*rad));
  float bp = uWind.w*3.1 + p.x*1.3 + p.z*1.7 + ip.x;
  d.y += sin(bp)*uWind.z*.035*rad;
  d += cross(vec3(0., 1., 0.), wl)*(cos(bp*1.3)*uWind.z*.025*rad);
  return d/sc;
}`;
const LEAF_VP = /* glsl */`
attribute vec4 aCard; attribute vec3 aNg; attribute vec3 iCol; attribute vec3 iCol2; attribute vec4 iVar;
varying vec3 vCol; varying vec3 vCol2; varying vec4 vLeaf; varying vec2 vVar; varying vec3 vNg;
` + SWAY;
const LEAF_V = /* glsl */`
  float kr = kHash13(aCard.xyz*31.7 + iVar.x);
  float kAcc = step(1.5, aCard.w);
  vec3 kRel = transformed - aCard.xyz; float kl = length(kRel);
  float kfl = iVar.w > 0. ? sin(uTime*(2.6 + 3.4*kr) + kr*47.)*.6 + sin(uTime*6.1 + kr*19.)*.4 : 0.;
  if (iVar.w > 0.) transformed += kSway(aCard.xyz, instanceMatrix) + (normal*.6 + vec3(sin(kr*40.), 0., cos(kr*40.))*.7)*(kfl*uWind.z*.2*iVar.w*kl);
  vCol = iCol; vCol2 = iCol2; vLeaf = vec4(kr, aCard.w - 2.*kAcc, kAcc, 0.); vVar = iVar.yz;
  vNg = normalize(mat3(instanceMatrix)*aNg);
`;
const LEAF_FP = /* glsl */`
varying vec3 vCol; varying vec3 vCol2; varying vec4 vLeaf; varying vec2 vVar; varying vec3 vNg;
float kLeafAO = 1., kLeafT = 0., kLeafGloss = 1.; vec3 kLeafNg = vec3(0., 0., 1.), kLeafTc = vec3(0.);
`;
const LEAF_F = /* glsl */`
  {
    float shade = diffuseColor.r/.6, lid = diffuseColor.g, mid = diffuseColor.b;
    float trn = texture2D(normalMap, vNormalMapUv).a;
    float r1 = fract(lid*7.31 + vLeaf.x*3.71), r2 = fract(lid*13.7 + vLeaf.x*9.13), r3 = fract(lid*29.3 + vLeaf.x*17.7);
    vec3 lc = mix(vCol, vCol2, vLeaf.z)*(.68 + .64*r1)*(.72 + .56*vLeaf.x);
    lc.g += (r2 - .5)*vVar.x*.55*lc.r;
    lc = mix(lc, vec3(.2, .09, .035), step(1. - vVar.y*.6, r3)*.85);
    lc = mix(lc, vec3(.3, .38, .06), step(r3, vVar.y*.4)*.8);
    lc = max(lc, vec3(0.));
    float isLeaf = clamp(mid*2. - 1., 0., 1.), isAcc = clamp(1. - mid*2., 0., 1.);
    vec3 alb = mix(vec3(.1, .07, .045), lc, isLeaf); alb = mix(alb, vCol2*(.75 + .5*r1), isAcc);
    alb *= shade*(.62 + .38*vLeaf.y);
    diffuseColor.rgb = alb;
    kLeafAO = .16 + .84*vLeaf.y; kLeafT = trn*max(isLeaf, isAcc); kLeafGloss = isLeaf;
    kLeafTc = pow(alb, vec3(.72))*vec3(1.15, 1.1, .8);
    kLeafNg = normalize((viewMatrix*vec4(vNg, 0.)).xyz);
    totalEmissiveRadiance += kLeafTc*uSunCol*(.034*kLeafT*(.5 + .5*vLeaf.y));   // sunlight scattered down through the canopy: shaded leaves still glow
    roughnessFactor = .62;
  }
`;
const LEAF_ALPHA = /* glsl */`
  { float kd = length(vWPos - cameraPosition); if (diffuseColor.a < mix(.5, .34, smoothstep(30., 170., kd))) discard; }
`;
const LEAF_LIGHT = /* glsl */`
void RE_Direct_Leaf( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
  float nl = dot(geometryNormal, directLight.direction);
  float form = clamp(dot(kLeafNg, directLight.direction)*.55 + .6, .26, 1.);
  float front = clamp(nl*.75 + .25, 0., 1.), back = clamp(-nl, 0., 1.);
  float glow = pow(clamp(dot(geometryViewDir, -directLight.direction), 0., 1.), 3.);
  vec3 irr = directLight.color;
  reflectedLight.directDiffuse += irr*material.diffuseColor*(RECIPROCAL_PI*front*form);
  reflectedLight.directDiffuse += irr*kLeafTc*(RECIPROCAL_PI*kLeafT*(back*1.25 + glow*.7)*(.45 + .55*form));
  vec3 hv = normalize(directLight.direction + geometryViewDir);
  reflectedLight.directSpecular += irr*(pow(clamp(dot(geometryNormal, hv), 0., 1.), 26.)*.2*clamp(nl*3., 0., 1.)*kLeafGloss);
}`;
// falling leaves: closed-form particles f(seed, time)
const FALL_VP = /* glsl */`
attribute vec4 aSeed; attribute vec4 aVel; attribute vec4 aPar; attribute vec3 iCol;   // aSeed: start xyz + seed · aVel: velocity xyz, birth time (< 0 = periodic) · aPar: half size, leaf shape 0..3, period / life, fall distance
varying vec3 vCol; varying vec3 vCol2; varying vec4 vLeaf; varying vec2 vVar; varying vec3 vNg;
mat3 kRotA(vec3 a, float t){ float c = cos(t), s = sin(t), o = 1. - c; return mat3(o*a.x*a.x + c, o*a.x*a.y + a.z*s, o*a.z*a.x - a.y*s, o*a.x*a.y - a.z*s, o*a.y*a.y + c, o*a.y*a.z + a.x*s, o*a.z*a.x + a.y*s, o*a.y*a.z - a.x*s, o*a.z*a.z + c); }
`;
const FALL_VN = /* glsl */`
  float fs = aSeed.w, fper = aPar.z, fage, life;
  if (aVel.w < 0.) { life = fract(uTime/fper + fs*13.7); fage = life*fper; } else { fage = uTime - aVel.w; life = fage/fper; }
  float fvis = step(0., life)*step(life, 1.)*smoothstep(0., .05, life)*(1. - smoothstep(.88, 1., life));
  mat3 fr = kRotA(normalize(vec3(sin(fs*91.), .5, cos(fs*57.))), fage*(1.5 + 3.*fract(fs*3.7)) + fs*60.)*kRotA(vec3(0., 1., 0.), fage*(.8 + 1.4*fract(fs*5.3)) + fs*31.);
  objectNormal = fr*objectNormal;
`;
const FALL_V = /* glsl */`
  vec3 fo = aSeed.xyz;
  if (aVel.w < 0.) {          // peeling off a crown and drifting down the wind
    fo += aVel.xyz*fage; fo.y -= aPar.w*life*(.55 + .45*life);
    fo.x += sin(fage*.9 + fs*40.)*1.3; fo.z += cos(fage*.75 + fs*23.)*1.3; fo.y += sin(fage*1.7 + fs*11.)*.35;
  } else {                    // torn off by the dragon: dragged along its path, spiralling outward in the wake, then sinking
    float fk = (1. - exp(-fage*.45))/.45; vec3 vd = normalize(aVel.xyz), fu = normalize(cross(vd, vec3(0., 1., 0.))), fw = cross(vd, fu);
    float fa = fs*80. + fage*(1.1 + 2.*fract(fs*9.1))*(fract(fs*2.3) < .5 ? 1. : -1.), frad = 3. + 8.*fract(fs*6.7) + 2.4*fage;
    fo += aVel.xyz*fk + (fu*cos(fa) + fw*sin(fa))*frad + vec3(uWind.x, 0., uWind.y)*(1.6*fage);
    fo.y -= 1.1*fage + .12*fage*fage;
  }
  float fd = length(fo - cameraPosition);
  float fq = mix(min(aPar.x, .075), aPar.x, smoothstep(8., 40., fd)); fq = max(fq, min(fd*.0026, .8));   // true size near the lens, never smaller than ~5 px far away
  transformed = fr*(transformed*(fq*fvis*smoothstep(.9, 1.7, fd))) + fo;
  vMapUv = (vec2(4., 0.) + (vec2(mod(aPar.y, 2.), floor(aPar.y*.5)) + uv)*.5)/vec2(6., 4.); vNormalMapUv = vMapUv;
  vCol = iCol; vCol2 = iCol; vLeaf = vec4(fract(fs*3.3), 1., 0., 0.); vVar = vec2(.5, .08); vNg = vec3(0., 1., 0.);
`;

let atlasA, atlasN, barkA, barkN, leafMat, groundMat, fallMat, woodMat, depthMat;
function mkLeafMat(key, o = {}) {
  const m = K.mat({ key, map: atlasA, normalMap: atlasN, side: THREE.DoubleSide, alphaTest: .42, roughness: .62, metalness: 0, envMapIntensity: .9,
    vertPars: o.fall ? FALL_VP : LEAF_VP, vertNormal: o.fall ? FALL_VN : '', vert: o.fall ? FALL_V : LEAF_V, fragPars: LEAF_FP, frag: LEAF_F });
  const obc = m.onBeforeCompile;
  m.onBeforeCompile = sh => {
    obc(sh);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <alphatest_fragment>', LEAF_ALPHA)
      .replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n' + LEAF_LIGHT)
      .replace('#include <lights_fragment_begin>', '#undef RE_Direct\n#define RE_Direct RE_Direct_Leaf\n#include <lights_fragment_begin>')
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= kLeafAO; reflectedLight.indirectSpecular *= kLeafAO*kLeafAO; reflectedLight.directDiffuse *= mix(.66, 1., kLeafAO); reflectedLight.directSpecular *= kLeafAO;');
  };
  return m;
}
function mkMaterials() {
  atlasA = K.bake(512 * CX, 512 * CY, ATLAS, { repeat: false, uniforms: { uOut: { value: 0 } } });
  atlasN = K.bake(512 * CX, 512 * CY, ATLAS, { repeat: false, uniforms: { uOut: { value: 1 } } });
  barkA = K.bake(512, 1024, BARK);
  barkN = K.bake(512, 1024, /* glsl */`uniform sampler2D tH; vec4 bake(vec2 uv){ vec2 e = vec2(1./512., 1./1024.);
    float hx = texture2D(tH, uv + vec2(e.x, 0.)).a - texture2D(tH, uv - vec2(e.x, 0.)).a, hy = texture2D(tH, uv + vec2(0., e.y)).a - texture2D(tH, uv - vec2(0., e.y)).a;
    return vec4(normalize(vec3(-hx*6., -hy*3., 1.))*.5 + .5, 1.); }`, { uniforms: { tH: { value: barkA } } });
  leafMat = mkLeafMat('floraLeaf');
  groundMat = mkLeafMat('floraLeaf'); groundMat.polygonOffset = true; groundMat.polygonOffsetFactor = -2; groundMat.polygonOffsetUnits = -2;
  fallMat = mkLeafMat('floraFall', { fall: true });
  woodMat = K.mat({ key: 'floraWood', map: barkA, normalMap: barkN, normalScale: new THREE.Vector2(1.5, 1.5), roughness: .9, metalness: 0, vertexColors: true, envMapIntensity: .5,
    vertPars: 'attribute vec3 iBark; varying vec3 vBark;' + SWAY, vert: 'transformed += kSway(transformed, instanceMatrix); vBark = iBark;',
    fragPars: 'varying vec3 vBark;', frag: 'diffuseColor.rgb *= vBark;' });
  depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: atlasA, alphaTest: .42, side: THREE.DoubleSide });
  depthMat.onBeforeCompile = sh => {
    sh.uniforms.uTime = K.U.uTime; sh.uniforms.uWind = K.U.uWind;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform vec4 uWind; attribute vec4 aCard;\n' + SWAY)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += kSway(aCard.xyz, instanceMatrix);');
  };
  depthMat.customProgramCacheKey = () => 'floraDepth';
}

// ---------------------------------------------------------------- geometry: cards and tubes
const rv = R => { const z = R() * 2 - 1, a = R() * TAU, s = Math.sqrt(1 - z * z); return new V3(Math.cos(a) * s, z, Math.sin(a) * s); };
// a card: { p base (pivot), a axis (unit, base -> tip), n plane normal (unit), w, h, cell, flip, acc, a2 (second-half axis: bent card), occ, occB, sn shading normal, ng crown normal }
function leafGeo(cards) {
  let nq = 0; for (const c of cards) nq += c.a2 ? 2 : 1;
  const P = new Float32Array(nq * 12), N = new Float32Array(nq * 12), UV = new Float32Array(nq * 8), CD = new Float32Array(nq * 16), G = new Float32Array(nq * 12), I = new Uint32Array(nq * 6);
  const s = new V3(); let q = 0;
  for (const c of cards) {
    const cx = c.cell % CX, cy = (c.cell / CX) | 0; let u0 = cx / CX, u1 = (cx + 1) / CX; const v0 = cy / CY, v1 = (cy + 1) / CY; if (c.flip) { const t = u0; u0 = u1; u1 = t; }
    s.crossVectors(c.a, c.n).normalize().multiplyScalar(c.w * .5);
    const segs = c.a2 ? 2 : 1, sn = c.sn || c.n, ng = c.ng || c.n, oT = c.occ ?? 1, oB = c.occB ?? oT, acc = c.acc ? 2 : 0;
    let bx = c.p.x, by = c.p.y, bz = c.p.z;
    for (let k = 0; k < segs; k++) {
      const ax = k ? c.a2 : c.a, hh = c.h / segs, va = lerp(v0, v1, k / segs), vb = lerp(v0, v1, (k + 1) / segs), oa = lerp(oB, oT, k / segs), ob = lerp(oB, oT, (k + 1) / segs);
      const ex = bx + ax.x * hh, ey = by + ax.y * hh, ez = bz + ax.z * hh, o = q * 12;
      P[o] = bx - s.x; P[o + 1] = by - s.y; P[o + 2] = bz - s.z; P[o + 3] = bx + s.x; P[o + 4] = by + s.y; P[o + 5] = bz + s.z;
      P[o + 6] = ex + s.x; P[o + 7] = ey + s.y; P[o + 8] = ez + s.z; P[o + 9] = ex - s.x; P[o + 10] = ey - s.y; P[o + 11] = ez - s.z;
      UV.set([u0, va, u1, va, u1, vb, u0, vb], q * 8);
      for (let v = 0; v < 4; v++) {
        N[o + v * 3] = sn.x; N[o + v * 3 + 1] = sn.y; N[o + v * 3 + 2] = sn.z; G[o + v * 3] = ng.x; G[o + v * 3 + 1] = ng.y; G[o + v * 3 + 2] = ng.z;
        const cc = q * 16 + v * 4; CD[cc] = c.p.x; CD[cc + 1] = c.p.y; CD[cc + 2] = c.p.z; CD[cc + 3] = (v < 2 ? oa : ob) + acc;
      }
      const i0 = q * 4; I.set([i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3], q * 6);
      bx = ex; by = ey; bz = ez; q++;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(UV, 2));
  g.setAttribute('aCard', new THREE.BufferAttribute(CD, 4)); g.setAttribute('aNg', new THREE.BufferAttribute(G, 3)); g.setIndex(new THREE.BufferAttribute(I, 1));
  return g;
}
// branches -> tubes. br: { pts: [V3], rad: [], lvl, sides, lobe, col }; extra: { pos, nor, uv, col, idx } raw triangles appended (fungi…)
function woodGeo(brs0, maxLvl, sideMul = 1, extra, stride = 1) {
  const brs = stride < 2 ? brs0 : brs0.map(b => { const ix = b.pts.map((p, i) => i).filter(i => i % stride === 0 || i === b.pts.length - 1); return Object.assign({}, b, { pts: ix.map(i => b.pts[i]), rad: ix.map(i => b.rad[i]) }); });
  const pos = [], nor = [], uv = [], col = [], idx = [];
  const t = new V3(), n = new V3(), b = new V3(), t2 = new V3(), q = new Q4();
  for (const br of brs) {
    if (br.lvl > maxLvl) continue;
    const sides = Math.max(3, Math.round(br.sides * sideMul)), np = br.pts.length, base = pos.length / 3;
    t.subVectors(br.pts[1], br.pts[0]).normalize();
    n.set(1, 0, 0); if (Math.abs(t.x) > .9) n.set(0, 0, 1); n.addScaledVector(t, -n.dot(t)).normalize();
    let len = 0; const ur = Math.max(1, Math.round(TAU * br.rad[0] / 1.1)), bc = br.col || [1, 1, 1];
    for (let i = 0; i < np; i++) {
      if (i > 0) { t2.subVectors(br.pts[Math.min(i + 1, np - 1)], br.pts[i - 1]).normalize(); q.setFromUnitVectors(t, t2); n.applyQuaternion(q); t.copy(t2); n.addScaledVector(t, -n.dot(t)).normalize(); len += br.pts[i].distanceTo(br.pts[i - 1]); }
      b.crossVectors(t, n);
      const p = br.pts[i], r = br.rad[i];
      for (let j = 0; j <= sides; j++) {
        const a = j / sides * TAU, ca = Math.cos(a), sa = Math.sin(a), rr = r * (1 + (br.lobe || 0) * (Math.sin(3 * a + i * .8) + .6 * Math.sin(5 * a - i * 1.3)));
        const nx = n.x * ca + b.x * sa, ny = n.y * ca + b.y * sa, nz = n.z * ca + b.z * sa;
        pos.push(p.x + nx * rr, p.y + ny * rr, p.z + nz * rr); nor.push(nx, ny, nz); uv.push(j / sides * ur, len / 1.6); col.push(bc[0], bc[1], bc[2]);
      }
    }
    for (let i = 0; i < np - 1; i++) for (let j = 0; j < sides; j++) { const a = base + i * (sides + 1) + j, d = a + sides + 1; idx.push(a, a + 1, d, a + 1, d + 1, d); }
  }
  if (extra) { const base = pos.length / 3; for (const v of extra.pos) pos.push(v); for (const v of extra.nor) nor.push(v); for (const v of extra.uv) uv.push(v); for (const v of extra.col) col.push(v); for (const v of extra.idx) idx.push(v + base); }
  if (!pos.length) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  return g;
}
// bracket fungus: a half-disc shelf growing out of a trunk at p, pointing along dir
function fungus(ex, p, dir, size, c) {
  const side = new V3(-dir.z, 0, dir.x).normalize(), b = ex.pos.length / 3, N = 6;
  ex.pos.push(p.x, p.y + size * .12, p.z); ex.nor.push(0, 1, 0); ex.uv.push(.5, .5); ex.col.push(c[0] * .6, c[1] * .6, c[2] * .6);
  for (let i = 0; i <= N; i++) { const a = i / N * Math.PI, x = Math.cos(a) * size, y = Math.sin(a) * size * .8; ex.pos.push(p.x + side.x * x + dir.x * y, p.y, p.z + side.z * x + dir.z * y); ex.nor.push(dir.x * .5, .85, dir.z * .5); ex.uv.push(.5 + .1 * Math.cos(a), .5 + .1 * Math.sin(a)); ex.col.push(c[0] * 1.5, c[1] * 1.5, c[2] * 1.5); }
  ex.pos.push(p.x, p.y - size * .3, p.z); ex.nor.push(0, -1, 0); ex.uv.push(.5, .5); ex.col.push(c[0] * 1.2, c[1] * 1.1, c[2] * .9);
  for (let i = 0; i < N; i++) { ex.idx.push(b, b + 2 + i, b + 1 + i); ex.idx.push(b + N + 2, b + 1 + i, b + 2 + i); }
}
// baked crown occlusion: how much sky each card sees through the rest of the crown (voxel march)
function occlude(cards, kk = 1) {
  if (!cards.length) return;
  const mn = new V3(1e9, 1e9, 1e9), mx = new V3(-1e9, -1e9, -1e9), cc = cards.map(c => c.p.clone().addScaledVector(c.a, c.h * .5));
  for (const p of cc) { mn.min(p); mx.max(p); }
  const cs = Math.max(.45, Math.max(mx.x - mn.x, mx.y - mn.y, mx.z - mn.z) / 30), nx = Math.ceil((mx.x - mn.x) / cs) + 1, ny = Math.ceil((mx.y - mn.y) / cs) + 1, nz = Math.ceil((mx.z - mn.z) / cs) + 1;
  const D = new Float32Array(nx * ny * nz), vi = p => ((p.x - mn.x) / cs | 0) + nx * (((p.y - mn.y) / cs | 0) + ny * ((p.z - mn.z) / cs | 0));
  cards.forEach((c, i) => { D[vi(cc[i])] += c.w * c.h; });
  const dirs = [[0, 1, 0], [.64, .77, 0], [-.64, .77, 0], [0, .77, .64], [0, .77, -.64]], k = kk * .1 / (cs * cs);
  cards.forEach((c, i) => {
    let T = 0; const p = cc[i];
    for (const d of dirs) { let s = D[vi(p)] * .3, x = p.x - mn.x, y = p.y - mn.y, z = p.z - mn.z; for (let st = 0; st < 40; st++) { x += d[0] * cs; y += d[1] * cs; z += d[2] * cs; const ix = x / cs | 0, iy = y / cs | 0, iz = z / cs | 0; if (ix < 0 || iy < 0 || iz < 0 || ix >= nx || iy >= ny || iz >= nz) break; s += D[ix + nx * (iy + ny * iz)]; } T += Math.exp(-s * k); }
    c.occ = .15 + .85 * Math.pow(T / 5, .7);
  });
}
// shuffle, crown normals, shading normals, occlusion
function finish(cards, R, o = {}) {
  for (let i = cards.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0, t = cards[i]; cards[i] = cards[j]; cards[j] = t; }
  const c0 = new V3(), mn = new V3(1e9, 1e9, 1e9), mx = new V3(-1e9, -1e9, -1e9), t = new V3();
  for (const c of cards) { t.copy(c.p).addScaledVector(c.a, c.h * .5); mn.min(t); mx.max(t); }
  c0.addVectors(mn, mx).multiplyScalar(.5); c0.y -= (mx.y - mn.y) * (o.low ?? .15); const ext = mx.clone().sub(mn).multiplyScalar(.5).addScalar(.3);
  for (const c of cards) {
    t.copy(c.p).addScaledVector(c.a, c.h * .5).sub(c0).divide(ext); t.y += o.ngUp ?? .2; c.ng = t.clone().normalize();
    if (c.keepN) { c.sn = c.n; continue; }
    if (c.n.dot(c.ng) < 0) c.n.negate();
    c.sn = c.n.clone().multiplyScalar(1 - (o.blend ?? .45)).addScaledVector(c.ng, o.blend ?? .45).normalize();
  }
  if (o.occ !== false) occlude(cards, o.occK ?? 1);
  return { c0, r: Math.max(ext.x, ext.z), h: mx.y, cy: c0.y, ext, cen: mn.clone().add(mx).multiplyScalar(.5) };
}
// fewer, larger cards for distance
function lodCards(cards, keep, mul, dense = true, vol = 0) {
  const out = [], n = Math.max(3, Math.round(cards.length * keep)), R = rng(cards.length * 7 + n);
  for (let i = 0; i < n; i++) {
    const c = cards[(i * cards.length / n) | 0], m = c.fixed ? 1 : mul, shell = vol > 0 && (c.occ ?? 1) > .6 && i % 2;   // leafy cells on the outside keep the silhouette sparkling
    const o = Object.assign({}, c, { w: c.w * m, h: c.h * m, p: c.p.clone().addScaledVector(c.a, c.h * .5 * (1 - m)), cell: c.fixed || !dense || shell ? c.cell : (DENSE[c.cell] ?? c.cell), a2: null });
    if (!c.fixed && c.ng && R() < vol) {      // turn the card to face outward / sideways so the crown has sides and depth, and shade it with the crown normal
      const cen = c.p.clone().addScaledVector(c.a, c.h * .5), nn = rv(R).multiplyScalar(.8).addScaledVector(c.ng, .6); nn.y *= .5; nn.normalize();
      const a = new V3((R() - .5) * .9, 1, (R() - .5) * .9); a.addScaledVector(nn, -a.dot(nn)).normalize(); if (R() < .5) a.negate();
      o.n = nn; o.a = a; o.p = cen.addScaledVector(a, -o.h * .5); o.sn = nn.clone().multiplyScalar(.3).addScaledVector(c.ng, .7).normalize();
    }
    out.push(o);
  }
  if (out.length > 12) { const old = out.map(c => c.occ); occlude(out, 1); out.forEach((c, i) => { if (c.fixed) c.occ = old[i]; }); } else for (const c of out) c.occ = lerp(c.occ ?? 1, 1, .6);
  return out;
}
// the farthest level: three crossed cards the size of the crown
function impostor(info, cell, flat = 1) {
  const c = info.cen, h = (info.ext.y * 2 + .6) * flat, w = Math.min(info.ext.x + info.ext.z + .6, h * (flat < 1 ? 3 : 1.5)), mk = (a, n, ww, hh) => ({ p: c.clone().addScaledVector(a, -hh * .5), a, n, sn: n, ng: n, w: ww, h: hh, cell, occ: .9 });
  return [mk(new V3(0, 1, 0), new V3(1, 0, 0), w, h), mk(new V3(0, 1, 0), new V3(0, 0, 1), w, h), mk(new V3(1, 0, 0), new V3(0, 1, 0), w, w)];
}
// spec: one entry per level after the first: [keep (0 = impostor), size multiplier, dense cells?, deepest branch level kept (-1 none), tube side multiplier]
function mkLods(cards, sk, spec, info, extra) {
  const out = [{ cards, brs: sk.br, maxLvl: 9, extra }];
  for (const [keep, mul, dense, maxLvl, sideMul, vol] of spec) out.push({ cards: keep > 0 ? lodCards(cards, keep, mul, dense, vol || 0) : impostor(info, DENSE[cards[0].cell] ?? cards[0].cell, mul), brs: maxLvl < 0 ? null : sk.br, maxLvl, sideMul, stride: keep < .1 ? 2 : 1 });
  return out;
}
const TREE_LODS = [[.25, 1.95, false, 2, .6, .3], [.15, 2.6, true, 1, .45, 1], [.032, 5, true, 1, .34, 1], [0, 1, true, -1, 0]], TREE_DIST = [34, 78, 160, 300];

// ---------------------------------------------------------------- skeletons
function limb(sk, R, o) {
  const pts = [o.p.clone()], rad = [o.r0], d = o.d.clone().normalize(); let p = o.p.clone();
  for (let i = 1; i <= o.n; i++) {
    const u = i / o.n;
    d.x += (R() - .5) * o.wob; d.y += (R() - .5) * o.wob * .7 + (o.up || 0) - (o.droop || 0) * u; d.z += (R() - .5) * o.wob;
    if (o.pull) d.addScaledVector(o.pull, u);
    if (o.flat) d.y *= 1 - o.flat;
    d.normalize(); p = p.clone().addScaledVector(d, o.len / o.n); pts.push(p);
    let r = lerp(o.r0, o.r1, Math.pow(u, o.tp || 1)); if (o.knot) r *= 1 + o.knot * (R() - .3);
    rad.push(r);
  }
  if (o.flare) { rad[0] *= 1 + o.flare; rad[1] *= 1 + o.flare * .35; }
  const b = { pts, rad, lvl: o.lvl, sides: o.sides || 5, lobe: o.lobe || 0, col: o.col };
  sk.br.push(b); return b;
}
function atB(b, u) {
  const f = clamp(u, 0, 1) * (b.pts.length - 1), i = Math.min(b.pts.length - 2, f | 0), k = f - i;
  return { p: b.pts[i].clone().lerp(b.pts[i + 1], k), d: b.pts[i + 1].clone().sub(b.pts[i]).normalize(), r: lerp(b.rad[i], b.rad[i + 1], k) };
}
function splay(d, tilt, az) {
  const u = new V3(0, 1, 0).cross(d); if (u.lengthSq() < 1e-4) u.set(1, 0, 0); u.normalize(); const v = new V3().crossVectors(d, u);
  return d.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(u, Math.sin(tilt) * Math.cos(az)).addScaledVector(v, Math.sin(tilt) * Math.sin(az)).normalize();
}
// recursive branching by level description P.lv[k]
function grow(sk, R, par, k, P, sc) {
  const lv = P.lv[k]; if (!lv) return;
  const n = lv.n[0] + (R() * (lv.n[1] - lv.n[0] + 1) | 0), az0 = lv.az0 ?? R() * TAU;
  for (let i = 0; i < n; i++) {
    const u = lv.abs && i === n - 1 ? 1 : lv.from + (1 - lv.from) * (i + R() * .7) / n, A = atB(par, Math.min(1, u)), tilt = lv.tilts ? lv.tilts[i] : lerp(lv.tilt[0], lv.tilt[1], R());
    let d;
    if (lv.abs) { const az = lv.azs ? lv.azs[i] : az0 + (lv.gold ? i * 2.39996 : i / n * TAU) + (R() - .5) * .6; d = new V3(Math.cos(az) * Math.sin(tilt), Math.cos(tilt), Math.sin(az) * Math.sin(tilt)); }
    else if (lv.lead && i === n - 1) d = A.d.clone();
    else d = splay(A.d, tilt, lv.fan != null ? (i % 2 ? 0 : Math.PI) + (R() - .5) * lv.fan : az0 + i * 2.4);
    const len = lerp(lv.len[0], lv.len[1], R()) * sc * (1 - (lv.fall || 0) * u) * (lv.lens ? lv.lens[i] : 1);
    const b = limb(sk, R, { p: A.p, d, len, r0: Math.max((lv.rmin || .008) * sc, A.r * lv.rr), r1: (lv.r1 || .008) * sc, n: lv.seg, wob: lv.wob, up: lv.up, flat: lv.flat, droop: lv.droop, lvl: k, sides: lv.sides, knot: lv.knot, lobe: lv.lobe });
    if (P.keep && k >= 2) { const kn = P.keep(b); if (kn < 3) { sk.br.pop(); continue; } if (kn < b.pts.length) { b.pts.length = kn; b.rad.length = kn; b.rad[kn - 1] *= .4; } }
    if (lv.an) for (const ua of lv.an) sk.an.push(atB(b, ua));
    if (lv.pad) sk.pads.push({ p: atB(b, 1).p, r: lerp(lv.pad[0], lv.pad[1], R()) * sc, d: atB(b, 1).d });
    grow(sk, R, b, k + 1, P, sc);
  }
}
function leafCards(R, an, o) {
  const cards = [];
  for (const A of an) for (let i = 0; i < o.n; i++) {
    const a = A.d.clone().multiplyScalar(o.along ?? .6).addScaledVector(rv(R), o.spread ?? .7); a.y -= o.droop ?? .3; a.normalize();
    const n = rv(R).multiplyScalar(o.nrand ?? .7); n.y += o.nup ?? .7; n.addScaledVector(a, -n.dot(a)).normalize();
    const h = lerp(o.size[0], o.size[1], R());
    cards.push({ p: A.p.clone().addScaledVector(rv(R), o.jit ?? .12), a, n, w: h * (o.aspect || 1), h, cell: o.cells[(R() * o.cells.length) | 0], flip: R() < .5, acc: o.acc });
  }
  return cards;
}

// ---------------------------------------------------------------- species
const MODELS = [], MI = {};
// lods: [{ cards, brs, maxLvl, sideMul, extra }] ; o: { dist: [d0, d1, …] distance / scale at which each level hands over to the next, cull }
function addModel(name, lods, info, o = {}) {
  const M = { name, lods: lods.map(l => ({ leaf: l.cards && l.cards.length ? leafGeo(l.cards) : null, wood: l.brs ? woodGeo(l.brs, l.maxLvl ?? 9, l.sideMul ?? 1, l.extra, l.stride || 1) : null })), info, dist: o.dist || TREE_DIST, cull: o.cull || 1e9, trees: [], kind: o.kind || name };
  M.big = ['maple', 'ginkgo', 'pine', 'ancient', 'plum', 'magnolia'].includes(M.kind);
  MI[name] = MODELS.length; MODELS.push(M); return M;
}
const MAPLE_P = { lv: [null,
  { n: [4, 6], from: .6, abs: true, tilt: [.45, 1.1], len: [3.8, 6], rr: .62, r1: .035, seg: 8, wob: .2, up: .05, flat: .03, droop: .05, sides: 6, lobe: .05 },
  { n: [5, 7], from: .28, tilt: [.55, 1.05], fan: 1.6, lead: true, len: [1.9, 3.3], fall: .45, rr: .6, r1: .012, seg: 5, wob: .28, flat: .1, droop: .06, sides: 4, an: [.8, 1] },
  { n: [4, 6], from: .25, tilt: [.5, 1.1], fan: 1.2, len: [.8, 1.5], rr: .5, rmin: .011, r1: .004, seg: 3, wob: .3, flat: .15, droop: .12, sides: 3, an: [.35, .6, .8, 1] }] };
function trunkOf(sk, R, sc, tl, r0, lean, o = {}) {
  return limb(sk, R, Object.assign({ p: new V3(0, -1.2 * sc, 0), d: new V3((R() - .5) * .3 + lean, 1, (R() - .5) * .3), len: tl + 1.2 * sc, r0: r0 * 1.15, r1: r0 * .5, tp: 2.2, n: 7, wob: .14, lvl: 0, sides: 9, lobe: .07, flare: .5 }, o));
}
function roots(sk, R, n, r0, len, droop = .12) {
  for (let i = 0; i < n; i++) { const az = i / n * TAU + R() * .6; limb(sk, R, { p: new V3(0, .35 * r0 / .3, 0), d: new V3(Math.cos(az), -.12, Math.sin(az)), len: len * (.7 + R() * .6), r0: r0 * .55, r1: r0 * .12, n: 5, wob: .35, droop, lvl: 0, sides: 5 }); }
}
function mkMaple(name, seed, sc, o = {}) {
  const R = rng(seed), sk = { br: [], an: [], pads: [] };
  const tk = trunkOf(sk, R, sc, o.tl || (2.3 + R() * 1.2) * sc, (.2 + R() * .1) * sc * (o.thick || 1), o.lean || 0);
  grow(sk, R, tk, 1, o.P || MAPLE_P, sc);
  if (o.roots) roots(sk, R, 6, .3 * sc, 2.2 * sc);
  let cards = leafCards(R, sk.an, { n: o.n || 4, size: o.size || [.5, .78], cells: o.cells || [C.mapleA, C.mapleA, C.mapleB, C.mapleC], along: .55, spread: .75, droop: o.droop || .35, nup: .75, nrand: .75, jit: .14 });
  if (o.keepCard) cards = cards.filter(o.keepCard);
  const info = finish(cards, R, { low: .2, ngUp: .25 });
  let extra = null;
  if (o.fungi) { extra = { pos: [], nor: [], uv: [], col: [], idx: [] }; for (let i = 0; i < o.fungi; i++) { const A = atB(tk, .3 + .5 * R()), az = R() * TAU, d = new V3(Math.cos(az), 0, Math.sin(az)); fungus(extra, A.p.clone().addScaledVector(d, A.r * .85), d, (.1 + R() * .12) * sc, [.75, .5, .28]); } }
  return addModel(name, o.solo ? [{ cards, brs: sk.br, maxLvl: 9, extra }] : mkLods(cards, sk, TREE_LODS, info, extra), info, { kind: 'maple' });
}
function mkGinkgo(name, seed, sc) {
  const R = rng(seed), sk = { br: [], an: [], pads: [] };
  const H = (9 + R() * 5) * sc, tk = trunkOf(sk, R, sc, H, (.24 + R() * .1) * sc, 0, { n: 10, wob: .06, up: .05, r1: .05 * sc });
  grow(sk, R, tk, 1, { lv: [null,
    { n: [12, 16], from: .24, abs: true, gold: true, tilt: [.6, .95], len: [2.4, 4.6], fall: .55, rr: .5, r1: .015, seg: 6, wob: .15, up: .05, sides: 5, an: [.3, .42, .55, .68, .8, .9, 1] },
    { n: [3, 4], from: .3, tilt: [.5, .9], len: [1, 2.1], fall: .3, rr: .5, r1: .008, seg: 3, wob: .2, up: .04, sides: 3, an: [.4, .7, 1] }] }, sc);
  sk.an.push(atB(tk, .85), atB(tk, .93), atB(tk, 1));
  const cards = leafCards(R, sk.an, { n: 4, size: [.55, .82], cells: [C.ginkgoA, C.ginkgoB], along: .3, spread: .9, droop: .25, nup: .35, nrand: 1, jit: .22 });
  const info = finish(cards, R, { low: .05, ngUp: .15 });
  return addModel(name, mkLods(cards, sk, TREE_LODS, info), info, { kind: 'ginkgo' });
}
// the thousand-year ginkgo on Temple Peak: massive gnarled trunk, roots, bracket fungi, prayer ribbons
function mkAncient(name, seed) {
  const R = rng(seed), sk = { br: [], an: [], pads: [] }, sc = 1;
  const tk = limb(sk, R, { p: new V3(0, -2, 0), d: new V3(.06, 1, -.04), len: 12, r0: 1.75, r1: 1.2, n: 8, wob: .12, lvl: 0, sides: 14, lobe: .11, flare: .7, knot: .12 });
  grow(sk, R, tk, 1, { lv: [null,
    { n: [8, 8], from: .55, abs: true, tilt: [.3, 1.2], len: [10, 14], rr: .44, r1: .09, seg: 9, wob: .24, up: .035, flat: .04, sides: 8, lobe: .06, knot: .15 },
    { n: [6, 8], from: .22, tilt: [.5, 1.0], fan: 1.6, lead: true, len: [3.4, 6], fall: .4, rr: .55, r1: .03, seg: 5, wob: .3, up: .02, sides: 5, an: [.5, .7, .9, 1] },
    { n: [5, 7], from: .2, tilt: [.5, 1.1], len: [1.3, 2.4], rr: .5, r1: .01, seg: 3, wob: .3, droop: .05, sides: 3, an: [.3, .5, .7, .85, 1] }] }, sc);
  roots(sk, R, 9, 1.5, 3.6, .3);
  const cards = leafCards(R, sk.an, { n: 6, size: [.75, 1.1], cells: [C.ginkgoA, C.ginkgoB], along: .3, spread: .9, droop: .3, nup: .35, nrand: 1, jit: .3 });
  // prayer ribbons tied into the lower branches
  const rib = [];
  for (const b of sk.br) if (b.lvl === 2 || b.lvl === 1) for (let i = 0; i < (b.lvl === 1 ? 5 : 2); i++) {
    const A = atB(b, .15 + R() * .8); if (A.p.y > 19 || R() < .5) continue; const az = R() * TAU;
    rib.push({ p: A.p.clone(), a: new V3((R() - .5) * .15, -1, (R() - .5) * .15).normalize(), n: new V3(Math.cos(az), 0, Math.sin(az)), w: .2, h: 1.1 + R() * 1.2, cell: C.ribbon, acc: true, fixed: true, keepN: true });
  }
  const info = finish(cards, R, { low: .1, ngUp: .2 });
  for (const c of rib) { c.sn = c.n; c.ng = new V3(c.n.x, .4, c.n.z).normalize(); c.occ = .8; }
  const all = cards.concat(rib);
  const extra = { pos: [], nor: [], uv: [], col: [], idx: [] };
  for (let i = 0; i < 26; i++) { const A = atB(tk, .28 + .5 * R()), az = R() * TAU, d = new V3(Math.cos(az), 0, Math.sin(az)); fungus(extra, A.p.clone().addScaledVector(d, A.r * .9), d, .18 + R() * .3, [.8, .55, .3]); }
  const lods = mkLods(cards, sk, [[.3, 1.8, false, 2, .7], [.08, 3.4, true, 1, .5], [.015, 7, true, 0, .4]], info, extra);
  lods[0].cards = all; lods[1].cards = lods[1].cards.concat(rib); lods[1].extra = extra;
  return addModel(name, lods, info, { kind: 'ancient', dist: [330, 700, 1500] });
}
function mkPine(name, seed, sc, o = {}) {
  const R = rng(seed), sk = { br: [], an: [], pads: [], epi: [] }, cl = o.cliff || 0, bc = [1.25, .8, .62];
  const H = o.H || (5 + R() * 3) * sc * (cl ? .75 : 1), r0 = (.17 + R() * .08) * sc;
  const tk = limb(sk, R, { p: cl ? new V3(-1.4, -.4, 0) : new V3(0, -1.2, 0), d: o.d0 ? o.d0 : cl ? new V3(.97, .22, (R() - .5) * .3) : new V3((o.lean || 0) + (R() - .5) * .3, 1, (R() - .5) * .3),
    len: H + 1.2, r0: r0 * 1.3 * (o.thick || 1), r1: r0 * .32 * (o.thick || 1), n: 11, wob: o.twist || .3, up: o.up ?? (cl ? .2 : .05), lvl: 0, sides: 7, lobe: .07, col: bc, flare: cl ? 0 : .4 });
  const nl = 5 + (R() * 3 | 0);
  for (let i = 0; i < nl; i++) {
    const u = .42 + .58 * i / (nl - 1), A = atB(tk, u), az = i * 2.4 + R() * .8, top = i === nl - 1;
    const d = top ? A.d.clone().lerp(new V3(Math.cos(az), .25, Math.sin(az)), .65).normalize() : new V3(Math.cos(az), .02 + R() * .22, Math.sin(az)).normalize();
    const lb = limb(sk, R, { p: A.p, d, len: (2.2 + R() * 2.2) * sc * (1 - .35 * u) * (top ? .65 : 1), r0: Math.max(.03, A.r * .55), r1: .02 * sc, n: 6, wob: .28, flat: .25, up: .03, lvl: 1, sides: 5, col: bc });
    const n2 = 2 + (R() * 2 | 0);
    for (let j = 0; j < n2; j++) {
      const B = atB(lb, .42 + .5 * j / n2 + R() * .1);
      const sb = limb(sk, R, { p: B.p, d: splay(B.d, .6 + R() * .5, (j % 2 ? 0 : Math.PI) + (R() - .5) * .6), len: (.9 + R() * .9) * sc, r0: Math.max(.02, B.r * .6), r1: .012 * sc, n: 3, wob: .25, flat: .4, lvl: 2, sides: 4, col: bc });
      sk.pads.push({ p: atB(sb, 1).p, r: (.75 + R() * .5) * sc });
    }
    sk.pads.push({ p: atB(lb, 1).p, r: (1 + R() * .6) * sc });
    if (o.epi) for (let e = 0; e < 2; e++) sk.epi.push(atB(lb, .15 + R() * .5));
  }
  const cards = [];
  for (const pd of sk.pads) {
    const n = 38 + (R() * 16 | 0);
    for (let i = 0; i < n; i++) {                                    // a shallow dome of small sprays pointing every way: upright in the middle, flat at the rim
      const ang = R() * TAU, q = Math.sqrt(R()), rr = q * pd.r, h = (.42 + R() * .36) * sc, lift = .75 - .6 * q + (R() - .5) * .3, dir = ang + (R() - .5) * 3.4;
      const a = new V3(Math.cos(dir), lift, Math.sin(dir)).normalize();
      const n0 = new V3(-Math.cos(ang) * q * .5 + (R() - .5) * .6, 1, -Math.sin(ang) * q * .5 + (R() - .5) * .6); n0.addScaledVector(a, -n0.dot(a)).normalize();
      const c = pd.p.clone().add(new V3(Math.cos(ang) * rr, .3 * pd.r * (1 - q * q) + (R() - .5) * .18, Math.sin(ang) * rr));
      cards.push({ p: c.addScaledVector(a, -h * .5), a, n: n0, w: h, h, cell: C.pine, flip: R() < .5 });
    }
    for (let i = 0; i < 13; i++) {                                   // upright sprays give the pad thickness from the side
      const ang = R() * TAU, rr = Math.sqrt(R()) * pd.r * .85, yaw = R() * TAU, h = (.5 + R() * .3) * sc;
      const a = new V3(Math.cos(ang) * .35, 1, Math.sin(ang) * .35).normalize(), n0 = new V3(Math.cos(yaw), 0, Math.sin(yaw)); n0.addScaledVector(a, -n0.dot(a)).normalize();
      cards.push({ p: pd.p.clone().add(new V3(Math.cos(ang) * rr, -.12, Math.sin(ang) * rr)), a, n: n0, w: h, h, cell: C.pine, flip: R() < .5 });
    }
  }
  // epiphytes on the limbs: little fern rosettes on top, beards of moss below
  const epi = [];
  for (const E of sk.epi) {
    for (let i = 0; i < 4; i++) { const az = R() * TAU, a = new V3(Math.cos(az), .7, Math.sin(az)).normalize(); epi.push({ p: E.p.clone(), a, n: new V3(-a.x * .6, 1, -a.z * .6).normalize(), w: .16 * sc, h: (.4 + R() * .25) * sc, cell: C.fern, acc: true, fixed: true }); }
    const az = R() * TAU; epi.push({ p: E.p.clone(), a: new V3(0, -1, 0), n: new V3(Math.cos(az), 0, Math.sin(az)), w: .45 * sc, h: (.5 + R() * .5) * sc, cell: C.grass, acc: true, fixed: true });
  }
  const info = finish(cards.concat(epi), R, { low: .3, ngUp: 1.1, blend: .35, occK: .4 }); for (const c of cards) c.occ = .4 + .6 * c.occ;
  const all = cards.concat(epi);
  const lods = mkLods(cards, sk, [[.36, 1.55, false, 2, .6], [.16, 2.3, true, 1, .45, .15], [.045, 3.9, true, 1, .34, .2], [0, .55, true, -1, 0]], info); lods[0].cards = all;
  return addModel(name, lods, info, { kind: 'pine' });
}
function mkBamboo(name, seed) {
  const R = rng(seed), sk = { br: [], an: [], pads: [] }, H = 7.5 + R() * 3.5, gc = [.75, 1.5, .5];
  const tk = limb(sk, R, { p: new V3(0, -.6, 0), d: new V3(.04, 1, 0), len: H + .6, r0: .05, r1: .012, n: 12, wob: .03, pull: new V3(.07, -.02, 0), lvl: 0, sides: 5, col: gc });
  for (let u = .32; u < 1; u += .045) { const A = atB(tk, u), b = limb(sk, R, { p: A.p, d: splay(A.d, .9 + R() * .5, R() * TAU), len: .5 + R() * .6, r0: .008, r1: .003, n: 2, wob: .2, droop: .2, lvl: 2, sides: 3, col: gc }); sk.an.push(atB(b, .6), atB(b, 1)); }
  sk.an.push(atB(tk, 1), atB(tk, .97));
  const cards = leafCards(R, sk.an, { n: 2, size: [.75, 1.1], cells: [C.bamboo], along: .7, spread: .5, droop: .55, nup: .5, nrand: .8, jit: .1 });
  const info = finish(cards, R, { low: 0, ngUp: .3, occK: .6 });
  return addModel(name, mkLods(cards, sk, [[.3, 1.8, false, 0, .8], [.08, 3.2, true, 0, .6], [0, 1, true, -1, 0]], info), info, { kind: 'bamboo', dist: [34, 100, 260] });
}
// small flowering trees and shrubs
function mkSmall(name, seed, sc, o) {
  const R = rng(seed), sk = { br: [], an: [], pads: [] };
  const tk = trunkOf(sk, R, sc, o.tl * sc, o.r0 * sc, o.lean || 0, { wob: o.twob ?? .3, sides: 6, n: 4, col: o.bark });
  grow(sk, R, tk, 1, o.P, sc);
  let cards = leafCards(R, sk.an, o.leaf);
  if (o.leaf2) cards = cards.concat(leafCards(R, sk.an.filter((a, i) => i % o.leaf2.every === 0), o.leaf2));
  const info = finish(cards, R, { low: .1, ngUp: .3, occK: o.occK ?? .8 });
  return addModel(name, mkLods(cards, sk, o.lods || [[.5, 1.4, false, 2, .6], [.25, 2, true, 1, .5], [.1, 3, true, 0, .34]], info), info, { kind: o.kind, dist: o.dist || [36, 90, 220], cull: o.cull });
}
const PLUM_P = { lv: [null,
  { n: [3, 4], from: .6, abs: true, tilt: [.55, 1.0], len: [1.9, 2.8], rr: .62, r1: .02, seg: 5, wob: .5, up: .04, sides: 5 },
  { n: [3, 5], from: .25, tilt: [.6, 1.1], lead: true, len: [.9, 1.6], fall: .3, rr: .6, r1: .01, seg: 3, wob: .5, up: .03, sides: 4, an: [.6, 1] },
  { n: [3, 4], from: .2, tilt: [.5, 1.1], len: [.5, .9], rr: .5, r1: .004, seg: 2, wob: .4, sides: 3, an: [.4, .7, 1] }] };
const SHRUB_P = { lv: [null,
  { n: [6, 9], from: .3, abs: true, tilt: [.35, 1.15], len: [.8, 1.4], rr: .5, r1: .008, seg: 3, wob: .4, up: .05, sides: 3, an: [.45, .7, .9, 1] },
  { n: [2, 3], from: .3, tilt: [.5, 1], len: [.35, .6], rr: .6, r1: .004, seg: 2, wob: .4, sides: 3, an: [.6, 1] }] };
// hanging strands (pivot at the top, model +X points away from the cliff)
function mkVine(name, seed, len, o) {
  const R = rng(seed), sk = { br: [] }, cards = [];
  const nS = o.strands || 3;
  for (let s = 0; s < nS; s++) {
    const z0 = (s - (nS - 1) / 2) * (o.spacing || .5) + (R() - .5) * .3, L = len * (.55 + R() * .45);
    const b = limb(sk, R, { p: new V3(-.15, .25, z0), d: new V3(.25, -1, (R() - .5) * .2), len: L, r0: .016, r1: .005, n: Math.max(4, L / .9 | 0), wob: .1, droop: 0, up: -.06, lvl: 0, sides: 3, col: [.8, .75, .6] });
    for (let d = .15; d < L; d += o.step || .24) {
      const A = atB(b, d / L), az = (R() - .5) * 2.4, h = lerp(o.size[0], o.size[1], R());
      const a = new V3((R() - .5) * .5 + .1, -1, (R() - .5) * .6).normalize(), n = new V3(Math.cos(az), .15, Math.sin(az)); n.addScaledVector(a, -n.dot(a)).normalize();
      const fl = o.flower && R() < o.flower;
      cards.push({ p: A.p.clone().add(new V3(R() * .1, 0, (R() - .5) * .15)), a, n, w: h * (fl ? .5 : 1), h: h * (fl ? 1.5 : 1), cell: fl ? C.wist : o.cells[(R() * o.cells.length) | 0], flip: R() < .5, fixed: fl });
    }
  }
  const info = finish(cards, R, { low: 0, ngUp: .1, blend: .3, occ: false });
  for (const c of cards) { c.ng = new V3(.9, .35, 0).normalize(); c.occ = .6 + .4 * R(); c.sn = c.n.clone().multiplyScalar(.6).addScaledVector(c.ng, .4).normalize(); }
  return addModel(name, mkLods(cards, sk, [[.3, 1.8, false, -1, 0], [.1, 3, true, -1, 0]], info), info, { kind: 'vine', dist: [40, 110], cull: 330 });
}
// wisteria: a woody rope along z with racemes hanging in a curtain; post = a twisted trunk carrying an umbrella of flowers
function mkWisteria(name, seed, o = {}) {
  const R = rng(seed), sk = { br: [] }, cards = [], bc = [.9, .8, .7];
  const hang = [];
  if (o.post) {
    for (let k = 0; k < 2; k++) { const b = limb(sk, R, { p: new V3(k * .16 - .08, -.5, 0), d: new V3((R() - .5) * .3, 1, (R() - .5) * .3), len: 3.9, r0: .1, r1: .06, n: 8, wob: .45, up: .25, lvl: 0, sides: 5, col: bc, knot: .2 });
      for (let i = 0; i < 5; i++) { const az = R() * TAU, A = atB(b, .85 + R() * .15), arm = limb(sk, R, { p: A.p, d: new V3(Math.cos(az), .35, Math.sin(az)), len: 1.4 + R() * 1.5, r0: .04, r1: .012, n: 5, wob: .3, droop: .22, lvl: 1, sides: 4, col: bc }); for (let u = .2; u <= 1; u += .09) hang.push(atB(arm, u)); } }
  } else {
    const b = limb(sk, R, { p: new V3(0, .3, -3), d: new V3(.05, -.12, 1), len: 6, r0: .06, r1: .035, n: 9, wob: .22, up: .03, lvl: 0, sides: 4, col: bc, knot: .2 });
    for (let u = 0; u <= 1; u += .022) hang.push(atB(b, u));
    for (let i = 0; i < 5; i++) { const A = atB(b, R()), sb = limb(sk, R, { p: A.p, d: new V3(.4, -1, (R() - .5) * .5), len: 1 + R() * 2.2, r0: .02, r1: .006, n: 4, wob: .15, up: -.05, lvl: 1, sides: 3, col: bc }); for (let u = .2; u <= 1; u += .12) hang.push(atB(sb, u)); }
  }
  for (const A of hang) {
    const nr = o.post ? 2 : 2;
    for (let i = 0; i < nr; i++) { const az = R() * TAU, h = .6 + R() * .55; cards.push({ p: A.p.clone().add(new V3((R() - .5) * .25 + .1, -.05, (R() - .5) * .25)), a: new V3((R() - .5) * .12, -1, (R() - .5) * .12).normalize(), n: new V3(Math.cos(az), 0, Math.sin(az)), w: h * .5, h, cell: C.wist, flip: R() < .5, fixed: true }); }
    const az = R() * TAU, a = new V3(Math.cos(az), .1 - R() * .5, Math.sin(az)).normalize(), n = new V3(0, 1, 0); n.addScaledVector(a, -n.dot(a)).normalize();
    cards.push({ p: A.p.clone(), a, n, w: .5, h: .5 + R() * .2, cell: C.broad, flip: R() < .5 });
  }
  const info = finish(cards, R, { low: -.2, ngUp: .5, blend: .35, occK: .5 });
  return addModel(name, mkLods(cards, sk, [[.4, 1.5, false, 0, .7], [.12, 2.6, true, -1, 0]], info), info, { kind: 'wisteria', dist: [50, 140], cull: 420 });
}

function buildModels() {
  mkMaple('maple0', 11, 1); mkMaple('maple1', 12, 1.12); mkMaple('maple2', 13, .82);
  // the old maple beside the key camera: big, limbs placed by hand (model space = world axes, yaw 0)
  const hk = b => { let i = 0; while (i < b.pts.length && heroKeep(b.pts[i].x, b.pts[i].y, b.pts[i].z)) i++; return i; };
  mkMaple('mapleHero', 21, 1.6, { roots: true, fungi: 9, tl: 11.5, thick: 1.4, lean: .1, n: 11, droop: .5, size: [.36, .56], cells: [C.mapleA, C.mapleB, C.mapleB, C.mapleC, C.mapleC], solo: true,
    keepCard: c => heroKeep(c.p.x + c.a.x * c.h * .5, c.p.y + c.a.y * c.h * .5, c.p.z + c.a.z * c.h * .5),
    P: { keep: hk, lv: [null, Object.assign({}, MAPLE_P.lv[1], { from: .72, len: [4.2, 6.4], up: .015, flat: .07, an: [.45, .55, .65, .75, .85, .95], n: [6, 6], azs: [3.05, 2.0, .7, -.5, -1.4, -1.96], tilts: [1.0, .9, .85, .9, 1.05, 1.25], lens: [.9, .9, .85, .9, 1.05, 1.3] }),
      Object.assign({}, MAPLE_P.lv[2], { n: [8, 10], droop: .13, fan: .8, flat: .2 }), Object.assign({}, MAPLE_P.lv[3], { n: [5, 7], droop: .22, len: [1, 1.8] })] } });
  mkGinkgo('ginkgo0', 31, 1); mkGinkgo('ginkgo1', 32, .85);
  mkAncient('ancient', 41);
  mkPine('pine0', 51, 1, { epi: true }); mkPine('pine1', 52, 1.1, { lean: .45, epi: true }); mkPine('pine2', 53, .85, { lean: -.2 });
  mkPine('pineCliff0', 54, .9, { cliff: 1, epi: true }); mkPine('pineCliff1', 55, .7, { cliff: 1 }); mkPine('pineHero', 56, .72, { cliff: 1, epi: true, H: 6.6, up: .1, thick: 2, twist: .75, d0: new V3(.6, .8, 0) });
  mkBamboo('bamboo0', 61); mkBamboo('bamboo1', 62);
  mkSmall('plum', 71, 1, { kind: 'plum', tl: 1.3, r0: .13, P: PLUM_P, bark: [.55, .45, .45], leaf: { n: 2, size: [.42, .6], cells: [C.blossom], along: .7, spread: .5, droop: .1, nup: .4, nrand: 1, jit: .08 }, occK: .5 });
  mkSmall('magnolia', 72, 1.15, { kind: 'magnolia', tl: 1.6, r0: .13, twob: .15, bark: [1.2, 1.15, 1.1], P: { lv: [null,
    { n: [4, 6], from: .5, abs: true, tilt: [.4, .8], len: [2.2, 3.2], rr: .6, r1: .02, seg: 5, wob: .2, up: .09, sides: 5, an: [1] },
    { n: [3, 4], from: .3, tilt: [.4, .8], len: [.9, 1.5], rr: .6, r1: .01, seg: 3, wob: .25, up: .1, sides: 3, an: [.55, 1] }] },
    leaf: { n: 4, size: [.24, .34], cells: [C.magnolia], along: 0, spread: 1, droop: 0, nup: 1.2, nrand: .7, jit: .22 }, leaf2: { every: 5, n: 1, size: [.4, .5], cells: [C.broad], along: .6, spread: .6, droop: .2, nup: .6, nrand: .8, jit: .1 }, occK: .4 });
  const shrub = (name, seed, cells, n, size) => mkSmall(name, seed, 1, { kind: 'shrub', tl: .25, r0: .035, P: SHRUB_P, nl: 3, leaf: { n, size, cells, along: .5, spread: .8, droop: .15, nup: .7, nrand: .9, jit: .12 }, lods: [[.3, 1.8, false, -1, 0], [.08, 3.2, true, -1, 0]], dist: [30, 90], cull: 300 });
  shrub('azalea', 81, [C.blossom, C.blossomD, C.broad], 2, [.36, .5]); shrub('bush', 82, [C.broad, C.broad, C.broadD], 2, [.4, .55]); shrub('berry', 83, [C.berry, C.berry, C.broad], 2, [.4, .55]);
  mkVine('ivyLong', 91, 9, { size: [.5, .7], cells: [C.ivy, C.ivy, C.broad], strands: 4, spacing: .45 });
  mkVine('ivyShort', 92, 4.5, { size: [.45, .65], cells: [C.ivy], strands: 3, spacing: .5 });
  mkVine('roots', 96, 3.2, { size: [.5, .9], cells: [C.grass], strands: 5, spacing: .22, step: .45 });
  mkVine('wistVine', 93, 5, { size: [.5, .65], cells: [C.broad], strands: 3, spacing: .6, flower: .45 });
  mkWisteria('wistCurtain', 94); mkWisteria('wistPost', 95, { post: true });
}

// ---------------------------------------------------------------- placement
const TREES = [];           // { mi, x, y, z, yaw, s, lean, laz, col, col2, v, bark }
const _q = new Q4(), _q2 = new Q4(), _ax = new V3(), _m = new M4(), _p = new V3(), _s = new V3(), UP = new V3(0, 1, 0);
function add(name, x, y, z, o = {}) {
  const mi = MI[name], M = MODELS[mi], s = o.s || 1;
  const t = { mi, x, y, z, yaw: o.yaw ?? 0, s, lean: o.lean || 0, laz: o.laz || 0, col: o.col || [.2, .4, .1], col2: o.col2 || [.2, .4, .1], v: o.v || [0, .5, 0, 1], bark: o.bark || [1, 1, 1], lodS: Math.min(s, 1.25) * (o.lodS || 1) * LODK };
  M.trees.push(TREES.length); TREES.push(t); return t;
}
const jit = (c, R, a = .12) => [c[0] * (1 + (R() - .5) * a * 2), c[1] * (1 + (R() - .5) * a * 2), c[2] * (1 + (R() - .5) * a * 2)];
const PAL = {
  crimson: [.7, .05, .03], scarlet: [.92, .11, .03], orange: [1, .3, .035], gold: [1, .6, .05], ginkgo: [1.15, .84, .06],
  pine: [.085, .19, .06], pineEpi: [.2, .36, .08], bamboo: [.22, .4, .09], bush: [.1, .23, .06], azalea: [.72, .05, .09], berry: [.8, .03, .02],
  plum: [1, .62, .7], magnolia: [1, .9, .93], violet: [.5, .32, .95], white: [.95, .93, 1], wleaf: [.25, .42, .1], ivy: [.09, .22, .05], creeper: [.62, .05, .04],
  fern: [.16, .34, .07], grass: [.17, .36, .06], dry: [.5, .44, .16], reed: [.34, .42, .12], plume: [.8, .72, .55], lotus: [.1, .33, .13], lotusF: [1, .6, .72], ribbon: [.9, .05, .03],
};
// the real rock surface when the rock module is present (ledge treads, relief, soil caps)
let useRock = false;
const RR = (s, y, th) => useRock ? K.rock.R(s, y, th) : W.spireR(s, y, th);
const topY = (s, x, z) => useRock ? K.rock.topY(s, x, z) : s.h;
// key camera (for keeping the view open)
const KC = { p: new V3(-58, 66.4, 184), f: new V3(-4, 86, 60).sub(new V3(-58, 66.4, 184)).normalize() };
KC.r = new V3().crossVectors(KC.f, UP).normalize(); KC.u = new V3().crossVectors(KC.r, KC.f);
const keyUV = (x, y, z) => { _p.set(x, y, z).sub(KC.p); const zf = _p.dot(KC.f); return [_p.dot(KC.r) / zf, _p.dot(KC.u) / zf, zf, _p.length()]; };
function blocksKey(x, y, z, r) {
  const [tx, ty, zf, d] = keyUV(x, y, z);
  if (d < r + 2.5) return true; if (zf < 1 || zf > 90) return false;
  const rr = r / zf;
  return tx + rr > -.5 && tx - rr < .76 && ty + rr > -.33 && ty - rr < .45;
}
const segD = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1); return [Math.hypot(x - ax - dx * t, z - az - dz * t), t]; };
// the masonry terrace of the gate pavilion (approximate footprint; plants stay off it)
const GATE_T = [[-65.3, 171.6], [-57.4, 173.2], [-55.2, 175.6], [-50.4, 177.4], [-49.4, 184], [-53, 190], [-63, 192.5], [-70.5, 186.5], [-66.3, 176.4]];
function polyD(poly, x, z) {   // < 0 inside, else distance to the outline
  let inside = false, dm = 1e9;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
    dm = Math.min(dm, segD(x, z, a[0], a[1], b[0], b[1])[0]);
  }
  return inside ? -dm : dm;
}
let KEEP = [];
// is a plant rooted at (x, y, z) with crown radius r and height h clear of the buildings?
function siteOK(x, y, z, r = 0, h = 6) {
  for (const k of KEEP) if (y + h > k.y0 && y < k.y1 && Math.hypot(x - k.x, z - k.z) < k.r + r * .7) return false;
  if (y > 132 && Math.hypot(x - S.summit.x, z - S.summit.z) < 16.5 + r * .3) return false;
  if (y + h > 46 && y < 84 && Math.abs(x - S.mid.x) < S.mid.w / 2 + 2.5 + r * .5 && z > S.mid.z - S.mid.d / 2 - 14 && z < S.mid.z + S.mid.d / 2 + 4 + r * .5) return false;
  if (y < 78 && Math.hypot(x - S.falls.x, z - S.falls.z) < 7 + r * .4) return false;
  if (y + h > 54 && y < 80 && polyD(GATE_T, x, z) < 1 + r * .5) return false;
  const [bd, bt] = segD(x, z, S.bridgeA.x, S.bridgeA.z, S.bridgeB.x, S.bridgeB.z), by = lerp(S.bridgeA.y, S.bridgeB.y, bt) - 7.5 * 4 * bt * (1 - bt);
  if (bd < 3.2 + r * .8 && y > by - h - r * .5 && y < by + 8) return false;
  if (y > 56 && y < 80) { const [pd] = segD(x, z, -50.6, 181.7, S.bridgeA.x, S.bridgeA.z); if (pd < 3.2 + r * .3) return false; }
  if (y < 30 && Math.hypot(x - S.shore.x, z - S.shore.z) < 14 + r * .5) return false;
  return true;
}
const FLORA = { trees: [], maples: [], pines: [], meshes: [] };
const reg = (t, kind, h, r) => { const e = { x: t.x, y: t.y, z: t.z, h: h * t.s, r: r * t.s, kind }; FLORA.trees.push(e); if (kind === 'maple') FLORA.maples.push(e); if (kind === 'pine') FLORA.pines.push(e); return e; };
const MAPLES = ['maple0', 'maple1', 'maple2'], PINES = ['pine0', 'pine1', 'pine2'], MCOL = ['crimson', 'scarlet', 'orange', 'gold'];
function maple(R, x, y, z, s, ci, o = {}) {
  const t = add(MAPLES[(R() * 3) | 0], x, y, z, Object.assign({ yaw: R() * TAU, s, col: jit(PAL[MCOL[ci]], R, .1), v: [R() * 100, ci > 2 ? .55 : .8, .16, 1], bark: [.75, .68, .62] }, o));
  const e = reg(t, 'maple', 9, 5.5); e.col = t.col; e.gy = o.gy; e.sl = o.sl; return e;
}
function pine(R, x, y, z, s, o = {}, m) {
  const t = add(m || PINES[(R() * 3) | 0], x, y, z, Object.assign({ yaw: R() * TAU, s, col: jit(PAL.pine, R, .15), col2: PAL.pineEpi, v: [R() * 100, .5, .03, .5], bark: [.8, .62, .5] }, o));
  return reg(t, 'pine', 8, 4);
}
function ginkgo(R, x, y, z, s, o = {}) {
  const t = add(R() < .5 ? 'ginkgo0' : 'ginkgo1', x, y, z, Object.assign({ yaw: R() * TAU, s, col: jit(PAL.ginkgo, R, .06), v: [R() * 100, .3, .08, 1.2], bark: [.85, .8, .72] }, o));
  return reg(t, 'ginkgo', 13, 4);
}
function bamboo(R, x, y, z, n, rad, sc = 1) {
  for (let i = 0; i < n; i++) { const a = R() * TAU, r = Math.sqrt(R()) * rad; add(R() < .5 ? 'bamboo0' : 'bamboo1', x + Math.cos(a) * r, y, z + Math.sin(a) * r, { yaw: R() * TAU, s: sc * (.75 + R() * .5), lean: .05 + R() * .12, laz: a, col: jit(PAL.bamboo, R, .15), v: [R() * 100, .6, .05, 1.6], bark: [.9, 1, .8] }); }
}
function shrub(R, x, y, z, s, kind) {
  kind = kind ?? (R() < .1 ? 0 : R() < .34 ? 1 : 2);
  if (kind === 0) add('azalea', x, y, z, { yaw: R() * TAU, s, col: jit(PAL.bush, R), col2: jit(PAL.azalea, R, .1), v: [R() * 100, .5, .02, 1] });
  else if (kind === 1) add('berry', x, y, z, { yaw: R() * TAU, s, col: jit(PAL.bush, R), col2: PAL.berry, v: [R() * 100, .5, .05, 1] });
  else add('bush', x, y, z, { yaw: R() * TAU, s, col: jit(R() < .25 ? PAL.orange : PAL.bush, R), v: [R() * 100, .7, .1, 1] });
}
const plum = (R, x, y, z, s, o = {}) => add('plum', x, y, z, Object.assign({ yaw: R() * TAU, s, col: [.3, .45, .12], col2: jit(PAL.plum, R, .05), v: [R() * 100, .2, 0, 1], bark: [.45, .36, .36] }, o));
const magnolia = (R, x, y, z, s, o = {}) => add('magnolia', x, y, z, Object.assign({ yaw: R() * TAU, s, col: [.2, .38, .1], col2: jit(PAL.magnolia, R, .03), v: [R() * 100, .15, 0, .8], bark: [1.1, 1.05, 1] }, o));
// a point on a pillar's surface
const surf = (s, th, y, inset = 0) => { const r = RR(s, y, th) - inset; return { x: s.x + Math.cos(th) * r, z: s.z + Math.sin(th) * r, r }; };
// direction (azimuth) from a pillar toward the key camera, for composing what faces the lens
const camTh = s => Math.atan2(KC.p.z - s.z, KC.p.x - s.x);
const angD = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

const HERO = { x: -49.9, y: 57.6, z: 188.75 }, ANC = { x: 19, z: -2.5 };
function plantSpire(s, hero) {
  const R = rng(s.seed * 977 + 5), dist = Math.hypot(s.x + 14, s.z - 96), big = hero ? 1.85 : clamp(dist / 420, 1.4, 3), isT = s.name === 'temple', isG = s.name === 'gate';
  const scheme = (s.seed * 7 + 1) % 4, mc = () => { const r = R(); return r < .72 ? scheme : r < .88 ? (scheme + 1) % 4 : (scheme + 3) % 4; };
  const placed = [];
  const free = (x, z, d) => { for (const p of placed) if (Math.hypot(p[0] - x, p[1] - z) < d) return false; return true; };
  const ok = (x, y, z, r, h) => !hero || (siteOK(x, y, z, r, h) && !blocksKey(x, y + h * .6, z, r));
  // ---- summit
  const nTop = hero ? Math.round(Math.PI * s.topR * s.topR / (30 * big * big)) + 2 : Math.min(40, Math.round(Math.PI * s.topR * s.topR / (26 * big * big)) + 3);
  for (let i = 0, n = 0; i < nTop * 8 && n < nTop; i++) {
    const th = R() * TAU, Rt = RR(s, s.h - .02, th), r = isT ? Rt - .35 - R() * .5 : Math.sqrt(R()) * .9 * Rt, x = s.x + Math.cos(th) * r, z = s.z + Math.sin(th) * r, y = (isT ? s.h : topY(s, x, z)) - .25;
    if (!free(x, z, (isT ? 4.2 : 4.4) * big)) continue;
    if (isT && (angD(th, 1.2) < 1.75 || Math.hypot(x - ANC.x, z - ANC.z) < 11)) continue;   // keep the monastery open toward the lens, and room for the old ginkgo
    const sc = big * (.8 + R() * .45) * (isT ? .85 : 1);
    if (!isT && !ok(x, y, z, 5 * sc, 9 * sc)) continue;
    placed.push([x, z]); n++;
    const k = R(), out = { lean: r > Rt * .72 ? .12 + R() * .2 : 0, laz: th, gy: isT ? null : y + .25 };
    if (k < .42) pine(R, x, y, z, sc * (hero ? .8 : 1), out); else if (k < (scheme === 3 ? .7 : .94)) maple(R, x, y, z, sc, mc(), out); else ginkgo(R, x, y, z, sc * .9);
  }
  // ---- ledges (the rock module squeezes each step into a flat tread at the ledge height)
  const e = useRock ? .3 : .014 * s.h;
  for (const yl of W.spireLedges(s)) {
    const circ = TAU * W.spireR(s, yl, 0), n = hero ? Math.round(circ / (3 * big)) : Math.round(circ / (11 * big)), lc = mc();
    for (let i = 0; i < n; i++) {
      const th = (i + R()) / n * TAU, ri = RR(s, yl + e, th), ro = RR(s, yl - e, th), wd = ro - ri;
      if (wd < .8) { if (hero && R() < .6) { const r = ro - .3, x = s.x + Math.cos(th) * r, z = s.z + Math.sin(th) * r; if (siteOK(x, yl, z, 1, 2) && !blocksKey(x, yl, z, 1.5)) shrub(R, x, yl - .3, z, 1 + R() * .7); } continue; }
      const r = ri + wd * (.3 + R() * .4), x = s.x + Math.cos(th) * r, z = s.z + Math.sin(th) * r, y = yl - .25, sc = big * clamp(.6 + wd * .14, .65, 1.1) * (.8 + R() * .4);
      let sc1 = sc; if (!ok(x, y, z, 4.5 * sc, 8 * sc)) { sc1 = sc * .55; if (!ok(x, y, z, 4.5 * sc1, 8 * sc1)) continue; }
      const k = R(), out = { lean: .1 + R() * .22, laz: th };
      if (k < .4) pine(R, x, y, z, sc1 * (hero ? .8 : 1), out, R() < .5 ? 'pine1' : null); else if (k < (scheme === 3 ? .72 : .96)) maple(R, x, y, z, sc1 * .9, R() < .85 ? lc : mc(), out); else ginkgo(R, x, y, z, sc1 * .75, out);
      if (hero && R() < .2) { const fc = R() < .45 ? PAL.azalea : R() < .5 ? [1, .7, .08] : [.95, .9, .85]; for (let j = 0; j < 5; j++) { const t2 = th + (R() - .5) * 6 / r, r2 = ri + .3 + R() * Math.max(.2, wd - .6), x2 = s.x + Math.cos(t2) * r2, z2 = s.z + Math.sin(t2) * r2; if (siteOK(x2, yl, z2, 1, 2) && !blocksKey(x2, yl, z2, 1.5)) add('azalea', x2, yl - .2, z2, { yaw: R() * TAU, s: .9 + R() * .6, col: jit(PAL.bush, R), col2: jit(fc, R, .08), v: [R() * 100, .5, .02, 1] }); } }
      if (hero) for (let j = 0; j < 2; j++) { const t2 = th + (j ? 1 : -1) * (1.6 + R()) / r, r2 = RR(s, yl + e, t2) + .3 + R() * Math.max(0, RR(s, yl - e, t2) - RR(s, yl + e, t2) - .6), x2 = s.x + Math.cos(t2) * r2, z2 = s.z + Math.sin(t2) * r2; if (siteOK(x2, yl, z2, 1, 2) && !blocksKey(x2, yl, z2, 1.5)) shrub(R, x2, yl - .2, z2, 1 + R() * .8); }
    }
  }
  // ---- pines growing out of the cliff faces
  const area = TAU * s.r * s.h * .85, nC = hero ? Math.round(area / 150) : Math.round(area / (1500 * big));
  for (let i = 0; i < nC; i++) {
    const th = R() * TAU, y = s.h * (.14 + .82 * R()), p = surf(s, th, y, .35), sc = (hero ? 1.4 : big) * (.55 + R() * .5);
    if (!ok(p.x + Math.cos(th) * 2, y, p.z + Math.sin(th) * 2, 3.5 * sc, 6 * sc)) continue;
    const k = R();
    if (k < .5) pine(R, p.x, y, p.z, sc, { yaw: -th }, R() < .6 ? 'pineCliff0' : 'pineCliff1');
    else if (k < .68) maple(R, p.x, y, p.z, sc * .6, mc(), { lean: .5 + R() * .3, laz: th });
    else if (hero) { shrub(R, p.x, y, p.z, 1.2 + R()); add(R() < .5 ? 'ivyLong' : 'ivyShort', p.x + Math.cos(th) * .5, y, p.z + Math.sin(th) * .5, { yaw: -th, s: .9 + R() * .6, lean: .05, laz: th, col: jit(R() < .2 ? PAL.creeper : PAL.ivy, R, .2), v: [R() * 100, .8, .1, 1.3] }); }
  }
  // ---- forest on the talus skirt down to the water
  const nS = hero ? Math.round(TAU * s.r * 1.3 * s.h * .13 / (34 * big)) : Math.round(TAU * s.r * 1.3 * s.h * .13 / (90 * big * big));
  for (let i = 0; i < nS; i++) {
    const th = R() * TAU, y = Math.max(.7, s.h * .15 * Math.pow(R(), 1.3)), p = surf(s, th, y, .5), sc = big * (.75 + R() * .5);
    if (W.h(p.x, p.z) > y) continue;
    if (hero && (!siteOK(p.x, y, p.z, 3 * sc, 9 * sc) || !free(p.x, p.z, 3.4))) continue;
    placed.push([p.x, p.z]);
    const k = R();
    if (hero && y < 6 && k < .3) bamboo(R, p.x, y, p.z, 4 + (R() * 5 | 0), 2.4, 1.3);
    else if (k < .66) maple(R, p.x, y, p.z, sc, mc(), { lean: .1, laz: th }); else if (k < .9) pine(R, p.x, y, p.z, sc * .85); else ginkgo(R, p.x, y, p.z, sc * .85);
  }
  if (!hero) return;
  // ---- creepers, ivy and wisteria hanging from every ledge and from the rim
  const lips = W.spireLedges(s).map(y => [y - e - .1, 1]).concat([[s.h - 1.2, 0]]);
  for (const [yl, isL] of lips) {
    const circ = TAU * W.spireR(s, yl, 0), n = Math.round(circ / 3.2);
    for (let i = 0; i < n; i++) {
      if (R() < .3) continue;
      const th = (i + R()) / n * TAU, p = surf(s, th, yl, -.3), L = R() < .5 ? 9 : 4.5, below = RR(s, Math.max(0, yl - L * .7), th) - p.r + .3;
      if (!siteOK(p.x, yl - L, p.z, 1.5, L + 1) || blocksKey(p.x, yl - 3, p.z, 2)) continue;
      const k = R(), lean = clamp(Math.atan2(below, L * .7), -.05, .6), o = { yaw: -th, lean, laz: th, s: .9 + R() * .6 };
      if (isL && R() < .3) add('roots', p.x - Math.cos(th) * .5, yl - .25, p.z - Math.sin(th) * .5, { yaw: -th, s: .8 + R() * .9, col: jit([.3, .22, .13], R, .2), v: [R() * 100, .2, 0, .7] });
      const facing = angD(th, camTh(s)) < 1.7;
      if (k < .22 && facing) add('wistCurtain', p.x, yl + .15, p.z, Object.assign(o, { s: 1 + R() * .5, col: jit(PAL.wleaf, R), col2: R() < .78 ? jit(PAL.violet, R, .08) : PAL.white, v: [R() * 100, .4, 0, 1.4] }));
      else if (k < .32) add('wistVine', p.x, yl, p.z, Object.assign(o, { col: jit(PAL.wleaf, R), col2: R() < .7 ? jit(PAL.violet, R, .08) : PAL.white, v: [R() * 100, .4, 0, 1.5] }));
      else if (k < .44) add(L > 5 ? 'ivyLong' : 'ivyShort', p.x, yl, p.z, Object.assign(o, { col: jit(PAL.creeper, R, .15), v: [R() * 100, .9, .12, 1.3] }));
      else add(L > 5 ? 'ivyLong' : 'ivyShort', p.x, yl, p.z, Object.assign(o, { col: jit(PAL.ivy, R, .2), v: [R() * 100, .6, .06, 1.3] }));
    }
  }
}

function plantBanks() {
  const R = rng(4242), cx = -14, cz = 96; LODK = .55;   // the bank forest hands over to its cheap levels sooner than the trees on the hero pillars
  const ring = (r0, r1, g, big) => {
    for (let x = cx - r1; x < cx + r1; x += g) for (let z = cz - r1; z < cz + r1; z += g) {
      const px = x + R() * g, pz = z + R() * g, d = Math.hypot(px - cx, pz - cz); if (d < r0 || d >= r1) continue;
      const y = W.h(px, pz); if (y < .5) continue;
      if (W.inSpire(px, Math.max(1, y), pz, 3) || !siteOK(px, y, pz, 4, 12)) continue;
      const grove = K.fbm2(px * .0052 + 3.1, pz * .0052 - 7.7, 3), hue = K.fbm2(px * .009 - 5, pz * .009 + 2, 2), sc = big * (.8 + R() * .5), k = R();
      if (y < 3.5 && d < 700 && K.noise2(px * .03, pz * .03) > .6) { bamboo(R, px, y, pz, 4 + (R() * 4 | 0), 2.6, 1.35); continue; }
      const ci = hue < .42 ? 0 : hue < .52 ? 1 : hue < .62 ? 2 : 3;
      if (grove < .42) { if (k < .8) pine(R, px, y, pz, sc * 1.1); else maple(R, px, y, pz, sc, ci, { gy: y, sl: 1 }); }
      else if (grove < .62) { if (k < .78) maple(R, px, y, pz, sc, k < .08 ? (ci + 1) % 4 : ci, { gy: y, sl: 1 }); else if (k < .93) pine(R, px, y, pz, sc); else ginkgo(R, px, y, pz, sc * .9); }
      else { if (k < .66) ginkgo(R, px, y, pz, sc); else if (k < .86) maple(R, px, y, pz, sc, 3, { gy: y, sl: 1 }); else pine(R, px, y, pz, sc); }
      if (d < 520 && R() < .25) shrub(R, px + 3, y, pz + 2, 1.2 + R() * .8);
    }
  };
  ring(0, 640, 11.5, 1.5); ring(640, 1750, 42, 4.4);
  // a denser, more colourful belt right at the water's edge
  for (let a = 0; a < TAU; a += .016) {
    let r = 140; while (r < 480 && W.h(cx + Math.cos(a) * r, cz + Math.sin(a) * r) < .6) r += 2.5; if (r >= 480) continue;
    for (let k = 0; k < 2; k++) {
      const rr = r + 2 + k * 9 + R() * 8, aa = a + (R() - .5) * .012, px = cx + Math.cos(aa) * rr, pz = cz + Math.sin(aa) * rr, y = W.h(px, pz); if (y < .5) continue;
      if (W.inSpire(px, Math.max(1, y), pz, 3) || !siteOK(px, y, pz, 4, 12)) continue;
      const hue = K.fbm2(px * .009 - 5, pz * .009 + 2, 2), ci = hue < .42 ? 0 : hue < .52 ? 1 : hue < .62 ? 2 : 3, sc = 1.3 + R() * .7, q = R();
      if (q < .6) maple(R, px, y, pz, sc, ci, { gy: y, sl: 1 }); else if (q < .8) ginkgo(R, px, y, pz, sc); else pine(R, px, y, pz, sc);
    }
  }

}

// the old maple beside the key camera: where its branches may grow (never across the view of Temple Peak and the dragon, never into the lens)
function heroKeep(px, py, pz) {
  const [tx, ty, zf, d] = keyUV(px + HERO.x, py + HERO.y, pz + HERO.z);
  if (d < 3.4) return false; if (zf < .4 || tx > .8 || ty > .52 || ty < -.5) return true;
  const n = (K.noise2(px * .6 + 3, pz * .6 + py * .4) - .5) * .12;
  if (tx < .2 + n) return false;
  if (tx < .47 + n && ty < .13 + n + smooth(.34, .2, tx) * .1) return false;
  return true;
}
// hand-placed plants: the key shot's foreground, the ancient ginkgo, blossom by the buildings, wisteria at the bridge
let LODK = 1;
function plantHero() {
  LODK = 1;
  const R = rng(99), G = W.gate, T = W.temple;
  const hm = add('mapleHero', HERO.x, HERO.y, HERO.z, { yaw: 0, s: 1, col: [.78, .065, .03], v: [7, .95, .2, 1], bark: [.7, .62, .56] });
  FLORA.hero = reg(hm, 'maple', 14, 10); FLORA.hero.col = [.7, .06, .03];
  // the pine leaning out over the void on the left, below the pavilion eave
  pine(R, -57.8, 60.3, 173.0, 1, { yaw: Math.PI / 2, col: [.1, .22, .07] }, 'pineHero');   // rooted in the terrace wall, rising into the gap between the eave and Temple Peak
  // the thousand-year ginkgo crowning Temple Peak, beside the pagoda
  const an = add('ancient', ANC.x, 142.3, ANC.z, { yaw: 1.1, s: 1.12, col: [1.3, .95, .07], col2: PAL.ribbon, v: [3, .28, .06, 1.3], bark: [.8, .74, .66] });
  FLORA.ancient = reg(an, 'ancient', 27, 16);
  // blossom beside the buildings: on the cliff at either end of the mid terrace …
  for (const [x, dy, m, s] of [[-17.5, 1.2, 0, 1.6], [26, 1.5, 1, 1.5], [-21, 5, 1, 1.3], [30, 6, 0, 1.4]]) {
    const y = S.mid.y + dy; let th = Math.acos(clamp((x - T.x) / 31, -1, 1)); for (let i = 0; i < 4; i++) th = Math.acos(clamp((x - T.x) / RR(T, y, th), -1, 1));
    const p = surf(T, th, y, .5); (m ? magnolia : plum)(R, p.x, y, p.z, s, { lean: .4, laz: th });
  }
  // … around the gate terrace, on the summit court, by the shore pavilion
  for (const [x, z, m] of [[-47.5, 192.5, 0], [-55, 195.5, 1], [-71.5, 192, 0], [-73.5, 181, 1]]) if (!blocksKey(x, 65, z, 3)) (m ? magnolia : plum)(R, x, topY(G, x, z) - .15, z, 1.3 + R() * .3);
  for (const [a, m] of [[.25, 1], [2.9, 0], [3.9, 1], [5.5, 0]]) { const r = RR(T, T.h - .02, a) - 2.6, x = T.x + Math.cos(a) * r, z = T.z + Math.sin(a) * r; (m ? magnolia : plum)(R, x, T.h + .35, z, 1.3 + R() * .3); }
  for (const [dx, dz] of [[-12, 9], [11, -12], [-4, -15]]) plum(R, S.shore.x + dx, Math.max(.6, W.h(S.shore.x + dx, S.shore.z + dz)), S.shore.z + dz, 1.3);
  // wisteria climbing the bridge posts at both ends
  const bd = new V3(S.bridgeB.x - S.bridgeA.x, 0, S.bridgeB.z - S.bridgeA.z).normalize(), bs = new V3(-bd.z, 0, bd.x);
  for (const [P, k] of [[S.bridgeA, 1], [S.bridgeB, -1]]) for (const sd of [-1, 1]) {
    const x = P.x + bs.x * sd * 1.55 - bd.x * k * .45, z = P.z + bs.z * sd * 1.55 - bd.z * k * .45;
    add('wistPost', x, P.y - .1, z, { yaw: R() * TAU, s: 1 + R() * .15, col: PAL.wleaf, col2: sd * k > 0 ? PAL.violet : [.62, .45, .98], v: [R() * 100, .4, 0, 1.4], bark: [.7, .62, .55] });
  }
  // wisteria spilling from the galleries and hanging halls of Temple Peak (their keep-out cylinders mark where they stand)
  for (const k of KEEP) {
    if (k.r < 3 || k.r > 9 || k.y0 < 70 || k.y0 > 130 || Math.hypot(k.x, k.z) < 24 || R() < .3) continue;
    const th = Math.atan2(k.z - T.z, k.x - T.x), n = 2 + (R() * 3 | 0);
    for (let i = 0; i < n; i++) { const a = th + (R() - .5) * 1.6, x = k.x + Math.cos(a) * k.r * .95, z = k.z + Math.sin(a) * k.r * .95;
      add('wistVine', x, k.y0 + .9, z, { yaw: -a, s: 1 + R() * .5, col: jit(PAL.wleaf, R), col2: R() < .7 ? jit(PAL.violet, R, .08) : PAL.white, v: [R() * 100, .4, 0, 1.5] }); }
  }
  // planting on the free rock of Gate Rock around the terrace: azalea, berries
  for (let i = 0; i < 70; i++) {
    const th = R() * TAU, rr = RR(G, G.h - .02, th), r = rr - .5 - R() * R() * 9, x = G.x + Math.cos(th) * r, z = G.z + Math.sin(th) * r;
    if (!siteOK(x, G.h, z, 1, 2) || blocksKey(x, G.h + 1, z, 1.6)) continue;
    shrub(R, x, topY(G, x, z) - .15, z, 1 + R() * .8);
  }
}

// ---------------------------------------------------------------- instanced meshes + LOD binning
let TM, TP, TLS, TC, binKey = '';
function buildMeshes() {
  const n = TREES.length; TM = new Float32Array(n * 16); TP = new Float32Array(n * 3); TLS = new Float32Array(n); TC = new Float32Array(n * 13);
  TREES.forEach((t, i) => {
    _q.setFromAxisAngle(UP, t.yaw);
    if (t.lean) { _ax.set(Math.sin(t.laz), 0, -Math.cos(t.laz)); _q2.setFromAxisAngle(_ax, t.lean); _q.premultiply(_q2); }
    _m.compose(_p.set(t.x, t.y, t.z), _q, _s.set(t.s, t.s, t.s)); _m.toArray(TM, i * 16);
    TC.set(t.col, i * 13); TC.set(t.col2, i * 13 + 3); TC.set(t.v, i * 13 + 6); TC.set(t.bark, i * 13 + 10);
    TP[i * 3] = t.x; TP[i * 3 + 1] = t.y + MODELS[t.mi].info.cy * t.s; TP[i * 3 + 2] = t.z; TLS[i] = t.lodS;
  });
  const CAP = [48, 170, 1300, 9000, 1e9];
  for (const M of MODELS) {
    const nt = M.trees.length; if (!nt) continue;
    M.lods.forEach((l, li) => {
      const cap = l.cap = li === M.lods.length - 1 ? nt : Math.min(nt, CAP[li]);
      l.im = new THREE.InstancedBufferAttribute(new Float32Array(cap * 16), 16); l.im.setUsage(THREE.DynamicDrawUsage);
      const mk = (geo, mat, isLeaf) => {
        const m = new THREE.InstancedMesh(geo, mat, cap); m.instanceMatrix = l.im; m.frustumCulled = false; m.count = 0; m.receiveShadow = li < 3;   // the far levels skip the shadow lookup (they lie at or beyond the edge of the shadow map)
        m.castShadow = li < 2 && (isLeaf || li < 1); if (isLeaf) m.customDepthMaterial = depthMat;
        m.onBeforeShadow = function () { this.count = l.nc; }; m.onAfterShadow = function () { this.count = l.n; };
        m.userData.tag = 'L' + li + (isLeaf ? 'leaf' : 'wood') + ' ' + M.name; m.renderOrder = 2 + li; /* after the rock and the buildings, near levels first: hidden leaves fail the depth test before they are shaded */ K.scene.add(m); FLORA.meshes.push(m); return m;
      };
      if (l.leaf) {
        l.ic = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); l.ic2 = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); l.iv = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4);
        l.leaf.setAttribute('iCol', l.ic); l.leaf.setAttribute('iCol2', l.ic2); l.leaf.setAttribute('iVar', l.iv); l.lm = mk(l.leaf, leafMat, true);
      }
      if (l.wood) { l.ib = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); l.wood.setAttribute('iBark', l.ib); l.wm = mk(l.wood, woodMat, false); }
    });
  }
}
const _lod = [];
function bin(cx, cy, cz, fx, fy, fz, fr, vx, vy, vz) {
  for (const M of MODELS) {
    const nt = M.trees.length; if (!nt) continue;
    const L = M.lods, nl = L.length, D = M.dist; for (const l of L) { l.n = 0; l.nc = 0; }
    for (let i = 0; i < nt; i++) {
      const ti = M.trees[i], x = TP[ti * 3], y = TP[ti * 3 + 1], z = TP[ti * 3 + 2], d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy) + (z - cz) * (z - cz)) / TLS[ti];
      let lod = 0; while (lod < nl - 1 && d >= D[lod]) lod++; if (d >= M.cull) lod = 9;
      if (lod === 0 && nl > 2) { const dx = x - cx, dy = y - cy, dz = z - cz, al = dx * vx + dy * vy + dz * vz, rr = M.info.r * TLS[ti] + 4; if (al < -rr || dx * dx + dy * dy + dz * dz - al * al > Math.pow(Math.max(al, 0) * 1.25 + rr, 2)) lod = 1; }   // out of view: fewer leaves, still casts its shadow
      const cast = lod < (M.big ? 2 : 1) && (x - fx) * (x - fx) + (z - fz) * (z - fz) < fr * fr && Math.abs(y - fy) < fr * 1.6;
      _lod[i] = lod + (cast ? 0 : 16);
    }
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < nt; i++) {
        const code = _lod[i]; if ((code >= 16) !== (pass === 1)) continue;
        let lod = code & 15; while (lod < nl && L[lod].n >= L[lod].cap) lod++; if (lod >= nl) continue;
        const l = L[lod], k = l.n++, ti = M.trees[i], c = ti * 13;
        const a = l.im.array, o = k * 16, s = ti * 16; for (let j = 0; j < 16; j++) a[o + j] = TM[s + j];
        if (l.ic) { const A = l.ic.array, B = l.ic2.array, V = l.iv.array, k3 = k * 3, k4 = k * 4; A[k3] = TC[c]; A[k3 + 1] = TC[c + 1]; A[k3 + 2] = TC[c + 2]; B[k3] = TC[c + 3]; B[k3 + 1] = TC[c + 4]; B[k3 + 2] = TC[c + 5]; V[k4] = TC[c + 6]; V[k4 + 1] = TC[c + 7]; V[k4 + 2] = TC[c + 8]; V[k4 + 3] = lod > 1 ? 0 : TC[c + 9]; }   // no wind beyond the near levels
        if (l.ib) { const A = l.ib.array, k3 = k * 3; A[k3] = TC[c + 10]; A[k3 + 1] = TC[c + 11]; A[k3 + 2] = TC[c + 12]; }
      }
      if (pass === 0) for (const l of L) l.nc = l.n;
    }
    L.forEach((l, li) => {
      if (!l.n && !l.n0) return; l.n0 = l.n;
      const up = (a, k) => { a.clearUpdateRanges(); a.addUpdateRange(0, l.n * k); a.needsUpdate = true; };
      up(l.im, 16);
      if (l.lm) { l.lm.count = l.n; up(l.ic, 3); up(l.ic2, 3); up(l.iv, 4); l.lm.castShadow = li < 2 && l.nc > 0; }
      if (l.wm) { l.wm.count = l.n; up(l.ib, 3); l.wm.castShadow = li < 1 && l.nc > 0; }
    });
  }
}

// ---------------------------------------------------------------- ground cover: grass, ferns, silver-grass, lotus, moss, fallen leaves
// Static instanced sets grouped by zone (a pillar, a stretch of shore); each zone is frustum-culled and switched off beyond its range.
const SETS = {}, SETMESH = [];
const crossCards = (n, w, h, cell, o = {}) => { const out = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI + (o.jit || 0) * i, nn = new V3(Math.cos(a), 0, Math.sin(a)); out.push({ p: new V3(0, 0, 0), a: new V3(0, 1, 0), a2: o.bend ? new V3(-nn.z * o.bend * (i % 2 ? 1 : -1), 1, nn.x * o.bend * (i % 2 ? 1 : -1)).normalize() : null, n: nn, sn: new V3(nn.x * .35, 1, nn.z * .35).normalize(), ng: UP, w, h, cell, occ: 1, occB: .45 }); } return out; };
function buildSetModels() {
  const R = rng(777);
  SETS.grass = { cards: crossCards(3, .75, .6, C.grass), far: 150 };
  SETS.reed = { cards: crossCards(3, 1.3, 2.5, C.reed, { bend: .22 }), far: 420 };
  { const cards = []; for (let i = 0; i < 4; i++) { const az = i / 4 * TAU + R() * .7, a = new V3(Math.cos(az) * .8, .62 + R() * .2, Math.sin(az) * .8).normalize(), a2 = new V3(Math.cos(az), -.35, Math.sin(az)).normalize(), n = new V3(-Math.cos(az) * .5, 1, -Math.sin(az) * .5); n.addScaledVector(a, -n.dot(a)).normalize();
      cards.push({ p: new V3(0, 0, 0), a, a2, n, sn: new V3(n.x * .5, 1, n.z * .5).normalize(), ng: UP, w: .3, h: .95 + R() * .25, cell: C.fern, occ: 1, occB: .5, flip: R() < .5 }); }
    SETS.fern = { cards, far: 170 }; }
  { const cards = []; for (let i = 0; i < 6; i++) { const az = R() * TAU, rr = .25 + Math.sqrt(R()) * 1.3, s = .7 + R() * .6, y = i < 3 ? .03 + i * .004 : .25 + R() * .45, a = new V3(Math.cos(az * 3), 0, Math.sin(az * 3)), n = new V3((R() - .5) * (i < 3 ? 0 : .4), 1, (R() - .5) * (i < 3 ? 0 : .4)); n.addScaledVector(a, -n.dot(a)).normalize();
      cards.push({ p: new V3(Math.cos(az) * rr, y, Math.sin(az) * rr).addScaledVector(a, -s * .5), a, n, sn: n, ng: UP, w: s, h: s, cell: C.lotus, occ: 1 }); }
    for (let k = 0; k < 2; k++) { const c = new V3(.5 - k * 1.1, .55 + k * .2, .2 + k * .6); for (let i = 0; i < 2; i++) { const nn = new V3(i, 0, 1 - i); cards.push({ p: c.clone().add(new V3(0, -.24, 0)), a: new V3(0, 1, 0), n: nn, sn: new V3(nn.x * .5, .8, nn.z * .5).normalize(), ng: UP, w: .5, h: .5, cell: C.magnolia, occ: 1, acc: false }); }
      cards.push({ p: c.clone().add(new V3(-.25, 0, 0)), a: new V3(1, 0, 0), n: UP, sn: UP, ng: UP, w: .5, h: .5, cell: C.magnolia, occ: 1 }); }
    SETS.lotus = { cards, far: 420 }; }
  SETS.litter = { cards: [{ p: new V3(-.5, 0, 0), a: new V3(1, 0, 0), n: UP, sn: UP, ng: UP, w: 1, h: 1, cell: C.mapleS, occ: 1 }], far: 130, mat: 1 };
  SETS.carpet = { cards: [{ p: new V3(-.5, 0, 0), a: new V3(1, 0, 0), n: UP, sn: UP, ng: UP, w: 1, h: 1, cell: C.mapleD, occ: .8 }], far: 260, mat: 1 };
  for (const k in SETS) { SETS[k].geo = leafGeo(SETS[k].cards); SETS[k].zones = {}; }
  // moss cushions use the bark material, tinted
  const g = new THREE.SphereGeometry(1, 7, 3, 0, TAU, 0, Math.PI * .5); g.scale(1, .45, 1); K.tint(g, 1, 1, 1); SETS.moss = { geo: g, zones: {}, far: 190, wood: true };
  const pg = new THREE.LatheGeometry([[.001, .3], [.2, .3], [.2, .34], [.25, .34], [.26, .3], [.22, .1], [.16, .02], [.17, 0], [.001, 0]].map(p => new THREE.Vector2(p[0], p[1])), 12); K.tint(pg, 1, 1, 1);
  { const u = pg.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, .31, .43); } SETS.pot = { geo: pg, zones: {}, far: 160, wood: true, cast: true };
}
function strew(name, zone, x, y, z, yaw, s, col, col2, v, lean = 0, laz = 0) { (SETS[name].zones[zone] || (SETS[name].zones[zone] = [])).push([x, y, z, yaw, s, col, col2 || col, v, lean, laz]); }
function buildSets() {
  for (const name in SETS) {
    const S0 = SETS[name];
    for (const zone in S0.zones) {
      const it = S0.zones[zone], n = it.length, g = new THREE.BufferGeometry(); for (const k in S0.geo.attributes) g.setAttribute(k, S0.geo.attributes[k]); g.setIndex(S0.geo.index);
      const m = new THREE.InstancedMesh(g, S0.wood ? woodMat : S0.mat ? groundMat : leafMat, n), ic = new Float32Array(n * 3), ic2 = new Float32Array(n * 3), iv = new Float32Array(n * 4);
      let cx = 0, cy = 0, cz = 0; for (const t of it) { cx += t[0] / n; cy += t[1] / n; cz += t[2] / n; } let rad = 0;
      it.forEach((t, i) => {
        _q.setFromAxisAngle(UP, t[3]); if (t[8]) { _ax.set(Math.sin(t[9]), 0, -Math.cos(t[9])); _q2.setFromAxisAngle(_ax, t[8]); _q.premultiply(_q2); }
        _m.compose(_p.set(t[0], t[1], t[2]), _q, _s.set(t[4], t[4], t[4])); m.setMatrixAt(i, _m); ic.set(t[5], i * 3); ic2.set(t[6], i * 3); iv.set(t[7] || [0, 0, 0, 0], i * 4);
        rad = Math.max(rad, Math.hypot(t[0] - cx, t[1] - cy, t[2] - cz));
      });
      if (S0.wood) g.setAttribute('iBark', new THREE.InstancedBufferAttribute(ic, 3));
      else { g.setAttribute('iCol', new THREE.InstancedBufferAttribute(ic, 3)); g.setAttribute('iCol2', new THREE.InstancedBufferAttribute(ic2, 3)); g.setAttribute('iVar', new THREE.InstancedBufferAttribute(iv, 4)); }
      m.receiveShadow = true; m.castShadow = !!S0.cast; m.renderOrder = 3; m.userData = { c: new V3(cx, cy, cz), far: S0.far + rad, tag: 'set ' + name }; K.scene.add(m); SETMESH.push(m); FLORA.meshes.push(m);
    }
  }
}
function plantGround() {
  const R = rng(31337), G = W.gate, T = W.temple;
  const gcol = () => jit(R() < .22 ? PAL.dry : PAL.grass, R, .2), gv = f => [R() * 100, .7, .22, f];
  const tuft = (zone, x, y, z, s = 1) => {
    const k = R();
    if (k < .68) strew('grass', zone, x, y - .03, z, R() * TAU, s * (1 + R() * 1.3), gcol(), null, gv(2.6));
    else if (k < .9) strew('fern', zone, x, y - .02, z, R() * TAU, s * (.6 + R() * .7), jit(PAL.fern, R, .2), null, gv(1.6));
    else strew('moss', zone, x, y - .05, z, R() * TAU, s * (.14 + R() * .3), jit([.2, .5, .08], R, .25));
  };
  W.spires.slice(0, 8).forEach(s => {
    const zone = s.name, isT = s.name === 'temple', isG = s.name === 'gate';
    // summit
    const nTop = isT ? 0 : Math.round(Math.PI * s.topR * s.topR * (isG ? 3.2 : 1.6));
    for (let i = 0; i < nTop; i++) {
      const th = R() * TAU, Rt = RR(s, s.h - .02, th), r = Math.sqrt(R()) * Rt * .97, x = s.x + Math.cos(th) * r, z = s.z + Math.sin(th) * r, y = topY(s, x, z);
      if (isG && (polyD(GATE_T, x, z) < .5 || segD(x, z, -50.6, 181.7, S.bridgeA.x, S.bridgeA.z)[0] < 1.6)) continue;
      if (!isG && !siteOK(x, y, z, .3, 1)) continue;
      if (r > Rt - 3.5 && R() < .16) strew('reed', zone, x, y - .05, z, R() * TAU, .7 + R() * .5, jit(PAL.reed, R, .2), PAL.plume, gv(3.5)); else tuft(zone, x, y, z);
    }
    // ledge treads
    const e = useRock ? .3 : .014 * s.h;
    for (const yl of W.spireLedges(s)) {
      const n = Math.round(TAU * W.spireR(s, yl, 0) / .8);
      for (let i = 0; i < n; i++) {
        const th = (i + R()) / n * TAU, ri = RR(s, yl + e, th), ro = RR(s, yl - e, th), wd = ro - ri; if (wd < .45) continue;
        const r = ri + .15 + R() * (wd - .3), x = s.x + Math.cos(th) * r, z = s.z + Math.sin(th) * r; if (!siteOK(x, yl, z, .3, 1)) continue;
        if (R() < .08 && wd > 1.2) strew('reed', zone, x, yl - .05, z, R() * TAU, .6 + R() * .4, jit(PAL.reed, R, .2), PAL.plume, gv(3.5)); else tuft(zone, x, yl, z, 1.1);
        if (R() < .3) { const x2 = s.x + Math.cos(th) * (ro + .05), z2 = s.z + Math.sin(th) * (ro + .05); strew('fern', zone, x2, yl - .15, z2, R() * TAU, .8 + R() * .7, jit(PAL.fern, R, .2), null, gv(1.6), .9, th); }   // ferns spilling over the lip
      }
    }
    // every small shelf and crack of the faces (found on the rock relief itself): tufts, ferns, dwarf pines, shrubs, creepers
    const nF = Math.round(TAU * s.r * s.h / 19);
    for (let i = 0; i < nF; i++) {
      const th = R() * TAU, y = s.h * (.03 + .95 * R()), ro = RR(s, y - .3, th), ri = RR(s, y + .5, th), wd = ro - ri;
      if (wd > .4) {
        const r = ri + .15 + R() * (wd - .25), x = s.x + Math.cos(th) * r, z = s.z + Math.sin(th) * r, k = R(); if (!siteOK(x, y, z, .5, 1.5)) continue;
        if (k < .09) { if (!blocksKey(x, y + 1, z, 2.5)) pine(R, x, y - .2, z, .28 + R() * .3, { lean: .25, laz: th, lodS: 1.4 }, 'pine2'); }
        else if (k < .2) { if (!blocksKey(x, y + .5, z, 1.5)) shrub(R, x, y - .15, z, .6 + R() * .5); }
        else tuft(zone, x, y - .08, z, 1.1);
      } else {
        const p = surf(s, th, y, .12), k = R(); if (!siteOK(p.x, y, p.z, .5, 1)) continue;
        if (k < .6) strew('fern', zone, p.x, y, p.z, R() * TAU, .8 + R() * .9, jit(PAL.fern, R, .25), null, gv(1.6), 1.1 + R() * .3, th);
        else if (k < .86) strew('moss', zone, p.x, y, p.z, R() * TAU, .25 + R() * .5, jit([.2, .5, .08], R, .25), null, null, 1.3, th);
        else if (!blocksKey(p.x, y - 2, p.z, 2)) add(R() < .5 ? 'ivyLong' : 'ivyShort', p.x + Math.cos(th) * .35, y, p.z + Math.sin(th) * .35, { yaw: -th, s: .8 + R() * .7, lean: .04, laz: th, col: jit(R() < .25 ? PAL.creeper : PAL.ivy, R, .2), v: [R() * 100, .8, .1, 1.3] });
      }
    }
    // lichen-grey dwarf shrubs along the rim
    for (let i = 0, n = Math.round(TAU * s.topR / 1.5); i < n; i++) {
      if (R() < .3) continue; const th = (i + R()) / n * TAU, r = RR(s, s.h - .02, th) - .3 - R() * .5, x = s.x + Math.cos(th) * r, z = s.z + Math.sin(th) * r;
      if (siteOK(x, s.h, z, .5, 1) && !blocksKey(x, s.h + .5, z, 1.2)) add('bush', x, s.h - .1, z, { yaw: R() * TAU, s: .4 + R() * .4, col: jit([.4, .44, .24], R, .15), v: [R() * 100, .3, .05, 1] });
    }
    // the water's edge: reeds on the rock, lotus on the water
    const nW = Math.round(TAU * s.r * 1.5 / 1.6);
    for (let i = 0; i < nW; i++) {
      const th = (i + R()) / nW * TAU, r0 = RR(s, .25, th), dens = K.noise2(Math.cos(th) * 2.2 + s.seed, Math.sin(th) * 2.2);
      if (W.h(s.x + Math.cos(th) * r0, s.z + Math.sin(th) * r0) > .3) continue;
      if (dens > .42) { const r = r0 - .4 + R() * 1.3; strew('reed', zone + 'w', s.x + Math.cos(th) * r, .05, s.z + Math.sin(th) * r, R() * TAU, .75 + R() * .6, jit(PAL.reed, R, .2), PAL.plume, gv(3.5)); }
      if (dens < .5 && R() < .55) { const r = r0 + 1.8 + R() * 6; strew('lotus', zone + 'w', s.x + Math.cos(th) * r, .02, s.z + Math.sin(th) * r, R() * TAU, .8 + R() * .7, jit(PAL.lotus, R, .15), jit(PAL.lotusF, R, .06), [R() * 100, .4, .1, .5]); }
    }
  });
  // the banks of the lake
  for (let a = 0; a < TAU; a += .009) {
    let r = 140; while (r < 480 && W.h(-14 + Math.cos(a) * r, 96 + Math.sin(a) * r) < .05) r += 2.5; if (r >= 480) continue;
    const zone = 'bank' + (a / TAU * 10 | 0), dens = K.noise2(Math.cos(a) * 5 + 9, Math.sin(a) * 5);
    for (let k = 0; k < 3; k++) {
      const rr = r - 6 + R() * 9, x = -14 + Math.cos(a + (R() - .5) * .01) * rr, z = 96 + Math.sin(a + (R() - .5) * .01) * rr, h = W.h(x, z);
      if (W.inSpire(x, 1, z, 2) || !siteOK(x, 0, z, 1, 3)) continue;
      if (h > -.5 && h < 1.2 && dens > .35) strew('reed', zone, x, Math.max(0, h) - .03, z, R() * TAU, .8 + R() * .7, jit(PAL.reed, R, .2), PAL.plume, gv(3.5));
      else if (h < -.4 && h > -3.5 && dens < .55 && R() < .6) strew('lotus', zone, x, .02, z, R() * TAU, .8 + R() * .8, jit(PAL.lotus, R, .15), jit(PAL.lotusF, R, .06), [R() * 100, .4, .1, .5]);
    }
  }
  // a carpet of fallen leaves under every maple that stands on level ground
  for (const m of FLORA.maples) {
    if (m.gy == null || Math.hypot(m.x + 14, m.z - 96) > 560) continue;
    const zone = 'c' + Math.round(m.x / 160) + '_' + Math.round(m.z / 160), n = 9 + (R() * 5 | 0), c = [m.col[0] * .85, m.col[1] * .85 + .01, m.col[2] * .85];
    for (let i = 0; i < n; i++) { const a = R() * TAU, r = Math.sqrt(R()) * m.r * 1.05, x = m.x + Math.cos(a) * r, z = m.z + Math.sin(a) * r; strew('carpet', zone, x, m.gy + .05 + (m.sl ? (W.h(x, z) - m.gy) : 0), z, R() * TAU, 1.5 + R() * 1.6, jit(c, R, .2), null, [R() * 100, 1, .35, 0]); }
  }
  // a skirt of moss cushions at the foot of every tree near the hero set
  for (const t of FLORA.trees) { if (Math.hypot(t.x + 14, t.z - 96) > 190 || t.kind === 'ancient' || t.r < 1.5) continue; for (let i = 0; i < 2; i++) { const a = R() * TAU, r = .35 + R() * 1.1; strew('moss', 'mk' + Math.round(t.x / 80) + '_' + Math.round(t.z / 80), t.x + Math.cos(a) * r, t.y + .1, t.z + Math.sin(a) * r, R() * TAU, .28 + R() * .45, jit([.2, .5, .08], R, .25)); } }
  // the gate terrace: potted bonsai pines and chrysanthemums along the balustrade, leaves gathered against the balusters, moss and ferns in the paving joints
  { const yT = 64.76, N = GATE_T.length, fix = [[-50.6, 181.7, 2.2], [-56.5, 189.6, 1.3], [-51.6, 187.3, 1], [-61.5, 189.8, 1.2], [-50, 179.6, .8], [-49.3, 184.6, .8], [KC.p.x, KC.p.z, 1.6]]; let gx = 0, gz = 0; for (const p of GATE_T) { gx += p[0] / N; gz += p[1] / N; }
    const free = (x, z, pad) => { for (const f of fix) if (Math.hypot(x - f[0], z - f[1]) < f[2] + pad) return false; for (const k of KEEP) if (k.r < 6.5 && k.y1 > 68 && Math.hypot(x - k.x, z - k.z) < 3.6 + pad && Math.hypot(k.x + 58, k.z - 184) > 9) return false; return polyD(GATE_T, x, z) < -.3; };
    const mum = [[1, .72, .06], [.96, .93, .86], [.78, .2, .05], [.9, .45, .6]];
    for (let i = 0, np = 0; i < N; i++) { const a = GATE_T[i], b = GATE_T[(i + 1) % N], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L; if ((gx - a[0]) * nx + (gz - a[1]) * nz < 0) { nx = -nx; nz = -nz; }
      for (let d = 1; d < L - .7; d += 1.75) { const x = a[0] + (b[0] - a[0]) * d / L + nx * .95, z = a[1] + (b[1] - a[1]) * d / L + nz * .95; if (!free(x, z, .2)) continue; np++;
        strew('pot', 'gateT', x, yT, z, R() * TAU, .9 + R() * .25, np % 3 ? [1.6, 3.4, 3.3] : [3.6, 1.7, 1.1]);
        if (np % 2) pine(R, x, yT + .3, z, .12 + R() * .04, { lodS: 7, lean: .15 + R() * .2, laz: R() * TAU }, 'pine2');
        else add('azalea', x, yT + .28, z, { yaw: R() * TAU, s: .5 + R() * .12, lodS: 2.6, col: jit(PAL.bush, R), col2: jit(mum[(np >> 1) % 4], R, .06), v: [R() * 100, .4, .02, 1] }); }
      for (let k = 0; k < L * 9; k++) { const d = R() * L, o = .4 + R() * R() * 1.1, x = a[0] + (b[0] - a[0]) * d / L + nx * o, z = a[1] + (b[1] - a[1]) * d / L + nz * o; if (free(x, z, -.4)) strew('litter', 'gateT', x, yT + .015, z, R() * TAU, .4 + R() * .35, jit(R() < .7 ? PAL.scarlet : R() < .5 ? PAL.orange : PAL.gold, R, .2), null, [R() * 100, 1, .4, 0]); } }
    for (let i = 0; i < 420; i++) { const x = -71 + R() * 22, z = 171 + R() * 22; if (!free(x, z, 0)) continue; const k = R();
      if (k < .6) strew('moss', 'gateT', x, yT - .012, z, R() * TAU, .05 + R() * .08, jit([.2, .5, .08], R, .25)); else if (k < .8) strew('fern', 'gateT', x, yT, z, R() * TAU, .13 + R() * .12, jit(PAL.fern, R, .2), null, gv(1.6)); else strew('grass', 'gateT', x, yT, z, R() * TAU, .22 + R() * .2, gcol(), null, gv(2.6)); } }
  // leaves blown across the paving of the gate terrace, and thick under the old maple
  for (let i = 0; i < 520; i++) {
    const x = -71 + R() * 22, z = 171 + R() * 22; if (polyD(GATE_T, x, z) > -.35) continue; let ok = true; for (const k of KEEP) if (k.r < 6.5 && k.y1 > 68 && Math.hypot(x - k.x, z - k.z) < 3.4 && Math.hypot(k.x + 58, k.z - 184) > 9) ok = false; if (!ok) continue;
    if (R() > .12 + .88 * sat(1.5 - Math.hypot(x - HERO.x, z - HERO.z) / 10)) continue;
    strew('litter', 'gateT', x, 64.775, z, R() * TAU, .45 + R() * .35, jit(R() < .8 ? PAL.scarlet : PAL.orange, R, .2), null, [R() * 100, 1, .4, 0]);
  }
  for (let i = 0; i < 90; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 10, x = HERO.x + Math.cos(a) * r, z = HERO.z + Math.sin(a) * r; if (polyD(GATE_T, x, z) < .3 || Math.hypot(x - G.x, z - G.z) > RR(G, G.h - .02, Math.atan2(z - G.z, x - G.x)) - .3) continue; strew('carpet', 'gate', x, topY(G, x, z) + .05, z, R() * TAU, 1.4 + R() * 1.4, jit([.5, .05, .03], R, .25), null, [R() * 100, 1, .35, 0]); }
}
// falling foliage, all closed-form in the vertex shader: streams peeling off the crowns, a rain from the old maple in front of the lens,
// petals from the plum and magnolia trees, and gusts torn loose along the dragon's path (born when its body passes — a fixed time per leaf)
function buildFalling() {
  const R = rng(555), P = [], wx = .8, wz = .6;
  const put = (x, y, z, vx, vy, vz, b, size, sub, per, fall, c) => P.push(x, y, z, R(), vx, vy, vz, b, size, sub, per, fall, c[0], c[1], c[2]);
  const shape = c => c[1] > .4 ? 2 : R() < .3 ? 1 : 0, lc = c => { const o = jit(c, R, .22); o[1] += R() * .06; return o; };
  const src = FLORA.trees.filter(m => (m.kind === 'maple' || m.kind === 'ginkgo' || m.kind === 'ancient') && Math.hypot(m.x + 14, m.z - 96) < 250 && m.y > 18);
  for (let i = 0; i < 7000 && src.length; i++) { const m = src[(R() * src.length) | 0], a = R() * TAU, r = Math.sqrt(R()) * m.r * .8, sp = 3 + R() * 7, c = m.col || PAL.ginkgo;
    put(m.x + Math.cos(a) * r, m.y + m.h * (.4 + R() * .5), m.z + Math.sin(a) * r, wx * sp + (R() - .5) * 2, (R() - .3) * .8, wz * sp + (R() - .5) * 2, -1, .1 + R() * .13, shape(c), 9 + R() * 9, 14 + R() * 30, lc(c)); }
  for (let i = 0; i < 700; i++) { const zf = 3 + R() * 40, tx = (i < 350 ? .1 : -.55) + R() * (i < 350 ? .6 : 1.2), ty = .12 + R() * .5, p = KC.p.clone().addScaledVector(KC.f, zf).addScaledVector(KC.r, tx * zf).addScaledVector(KC.u, ty * zf);
    put(p.x, p.y, p.z, wx * (.3 + R()) * .7, 0, wz * (.3 + R()) * .4, -1, .058 + R() * .03, R() < .3 ? 1 : 0, 7 + R() * 6, zf * (.45 + R() * .6) + 1, lc([.85, .08, .03])); }
  const bl = TREES.filter(t => MODELS[t.mi].kind === 'plum' || MODELS[t.mi].kind === 'magnolia');
  for (let i = 0; i < 1300 && bl.length; i++) { const t = bl[(R() * bl.length) | 0], a = R() * TAU, r = Math.sqrt(R()) * 2.5 * t.s;
    put(t.x + Math.cos(a) * r, t.y + (2 + R() * 2.5) * t.s, t.z + Math.sin(a) * r, wx * (1.5 + R() * 3), 0, wz * (1.5 + R() * 3), -1, .05 + R() * .04, 3, 7 + R() * 7, 6 + R() * 14, jit(t.col2, R, .06)); }
  const pa = new V3(), pb = new V3(), times = [];
  if (K.film && K.film.dragonPos) for (let t = 0; t < K.DUR; t += .2) { K.film.dragonPos(t, pa); if (Math.hypot(pa.x + 14, pa.z - 96) < 420 && pa.y < 260) times.push(t); }
  for (let i = 0; i < 11000 && times.length; i++) { const tau = times[(R() * times.length) | 0] + R() * .2; K.film.dragonPos(tau, pa); K.film.dragonPos(tau + .05, pb); pb.sub(pa).multiplyScalar(20); if (pb.length() < 5) continue;
    const c = R() < .6 ? PAL.scarlet : R() < .55 ? PAL.gold : PAL.orange;
    put(pa.x, pa.y, pa.z, pb.x * .3, pb.y * .3, pb.z * .3, tau + R() * 2.4, .17 + R() * .2, shape(c), 5 + R() * 5, 0, lc(c)); }
  const N = P.length / 15, g = new THREE.InstancedBufferGeometry(), A = new Float32Array(N * 4), B = new Float32Array(N * 4), Cc = new Float32Array(N * 4), D = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const o = i * 15; A.set(P.slice(o, o + 4), i * 4); B.set(P.slice(o + 4, o + 8), i * 4); Cc.set(P.slice(o + 8, o + 12), i * 4); D.set(P.slice(o + 12, o + 15), i * 3); }
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('aVel', new THREE.InstancedBufferAttribute(B, 4)); g.setAttribute('aPar', new THREE.InstancedBufferAttribute(Cc, 4)); g.setAttribute('iCol', new THREE.InstancedBufferAttribute(D, 3)); g.instanceCount = N;
  const m = new THREE.Mesh(g, fallMat); m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true; m.userData.tag = 'falling'; K.scene.add(m); FLORA.meshes.push(m); FLORA.falling = N;
}

// ---------------------------------------------------------------- module
K.reg('flora', {
  init() {
    const t0 = performance.now(), ms = {};
    const lap = k => { ms[k] = Math.round(performance.now() - t0); };
    try { K.rock.R(W.temple, 50, 0); K.rock.topY(W.temple, 1, 1); useRock = true; } catch (e) { useRock = false; }
    KEEP = (K.arch && K.arch.keepOut) || [];
    mkMaterials(); lap('mat');
    buildModels(); lap('models');
    W.spires.forEach((s, i) => plantSpire(s, i < 8)); lap('spires');
    plantBanks(); lap('banks');
    plantHero(); lap('hero');
    buildSetModels(); plantGround(); lap('ground');
    buildMeshes(); buildSets(); lap('meshes');
    buildFalling(); lap('fall');
    K.flora = FLORA; FLORA.ms = ms; FLORA.count = TREES.length;
    FLORA.stats = () => { const o = { lv: [0, 0, 0, 0, 0], wv: [0, 0, 0, 0, 0], n: [0, 0, 0, 0, 0], sh: [0, 0, 0, 0, 0], by: {} }; for (const M of MODELS) M.lods.forEach((l, i) => { if (!l.n) return; const a = l.leaf ? l.leaf.attributes.position.count * l.n : 0, b = l.wood ? l.wood.attributes.position.count * l.n : 0; o.lv[i] += a; o.wv[i] += b; o.n[i] += l.n; o.sh[i] += l.nc; o.by[M.name] = (o.by[M.name] || 0) + a + b; }); return o; };
    FLORA.dbg = MODELS.map(M => M.name + ':' + M.trees.length + '/' + M.lods.map(l => l.leaf ? l.leaf.index.count / 6 : 0).join(',')).join(' ');
  },
  update(F) {
    const c = F.cam.pos, e = K.env, Q = 3, v = _p.copy(F.cam.tgt).sub(c).normalize();
    const kx = Math.round(c.x / Q) * Q, ky = Math.round(c.y / Q) * Q, kz = Math.round(c.z / Q) * Q, qx = Math.round(v.x * 8), qy = Math.round(v.y * 8), qz = Math.round(v.z * 8), ql = Math.hypot(qx, qy, qz) || 1;
    const key = kx + ',' + ky + ',' + kz + ',' + qx + ',' + qy + ',' + qz + ',' + e.shadowFocus.x + ',' + e.shadowFocus.z + ',' + e.shadowSize;
    for (const m of SETMESH) m.visible = c.distanceTo(m.userData.c) < m.userData.far;
    if (key !== binKey) { binKey = key; bin(kx, ky, kz, e.shadowFocus.x, e.shadowFocus.y, e.shadowFocus.z, e.shadowSize * 1.08, qx / ql, qy / ql, qz / ql); }
  }
});
