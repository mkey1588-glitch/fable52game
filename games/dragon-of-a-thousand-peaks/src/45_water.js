// ============================================================================
// 45_water — the turquoise lake, its planar reflection, the waterfalls, spray & mist at their feet,
// travertine pools, and life on the water (leaves, lotus, koi, sampans, floating lanterns, dragonflies).
// Exports K.water = { y, reflection, events, splash(), depthAt(), glslLight, lightUniforms }.
//
// Lake = two passes over one big disc at y = 0 (both in the transparent list, renderOrder −20/−19):
//   A  multiply  : dst *= per-channel transmittance (bed seen through the water, tinted turquoise)
//   B  additive  : inscatter body colour + caustics + Fresnel(reflection) + sun glitter + foam, haze
// Planar reflection: rendered from the lake mesh's onBeforeRender, i.e. INSIDE post's main scene render,
// after every module's update(F) has posed its objects (so the dragon is current), once per frame,
// half resolution HDR, oblique clip plane at y = 0, shadow-map update skipped, far = 6 km.
// ============================================================================
const V3 = THREE.Vector3, W = K.world, U = K.U, R = K.renderer;
const { sat, lerp, smooth } = K;
const TAU = Math.PI * 2;

const water = K.water = { y: 0, reflection: null, events: [], depthAt: null };
// shared uniform arrays (lake passes, particles, splash sheets)
const EVU = Array.from({ length: 4 }, () => new THREE.Vector4()), EVK = Array.from({ length: 4 }, () => new THREE.Vector4());
const CROSS = Array.from({ length: 8 }, () => new THREE.Vector4()), WX = new THREE.Vector4();
// per-event behaviour: enter (a body diving in: cavity, then a jet), the swell before an eruption, how long the lake boils after
function evMeta(e) {
  const T = K.film && K.film.T, near = (a, b) => b !== undefined && Math.abs(a - b) < .05;
  const enter = e.enter ?? (T ? near(e.t0, T.plunge) : false);
  const pre = e.pre ?? (T && near(e.t0, T.rise) ? 1.3 : enter ? 0 : .5);
  const boilEnd = e.boilEnd ?? (enter ? (T && T.burst ? T.burst + .2 : e.t0 + 2.6) : -1e4);
  return { enter: enter ? 1 : 0, pre, boilEnd };
}
// K.water.boil(x, z, t) -> 0..1: how hard the lake is boiling over the fight below (for the fx glow / steam)
water.boil = (x, z, t) => { let b = 0; for (const e of water.events) { const m = evMeta(e); if (!m.enter || t < e.t0 || t > m.boilEnd + .6) continue;
  const r = Math.hypot(x - e.x, z - e.z), S = e.size || 1; b = Math.max(b, smooth(e.t0 + .2, e.t0 + 1, t) * (1 - smooth(m.boilEnd - .4, m.boilEnd + .6, t)) * Math.exp(-r * r / (100 * S * S))); } return b; };
// dragon / film hook: K.water.splash(x, z, t0, size) — size 1 ≈ the loong's head dipping in (crown ~10 m)
water.splash = (x, z, t0, size = 1) => { water.events.push({ x, z, t0, size }); return water.events; };

// ---------------------------------------------------------------- depth / shore map (baked at init)
const MAP = { x0: -560, z0: -500, size: 1120, N: 512 };
let depA, pdA, rawA;   // effective depth (m), distance to nearest pillar waterline (m), raw bed depth
function bakeMap() {
  const N = MAP.N, c = MAP.size / N;
  depA = new Float32Array(N * N); pdA = new Float32Array(N * N).fill(80); rawA = new Float32Array(N * N);
  for (let j = 0; j < N; j++) { const z = MAP.z0 + (j + .5) * c; for (let i = 0; i < N; i++) rawA[j * N + i] = -W.h(MAP.x0 + (i + .5) * c, z); }
  for (const s of W.spires) {
    const rr = s.r * 1.9 + 40;
    const i0 = Math.max(0, Math.floor((s.x - rr - MAP.x0) / c)), i1 = Math.min(N - 1, Math.ceil((s.x + rr - MAP.x0) / c));
    const j0 = Math.max(0, Math.floor((s.z - rr - MAP.z0) / c)), j1 = Math.min(N - 1, Math.ceil((s.z + rr - MAP.z0) / c));
    if (i0 > i1 || j0 > j1) continue;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = MAP.x0 + (i + .5) * c, z = MAP.z0 + (j + .5) * c, dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz);
      if (d > rr) continue;
      const pd = d - W.spireR(s, 0, Math.atan2(dz, dx)); const k = j * N + i; if (pd < pdA[k]) pdA[k] = pd;
    }
  }
  // submerged talus round every pillar foot: the bed rises toward the rock -> aquamarine halo
  for (let k = 0; k < N * N; k++) { const raw = rawA[k]; depA[k] = raw > 0 ? Math.min(raw, .25 + Math.max(0, pdA[k]) * .62) : raw; }
  addPosts();
  const hd = new Uint16Array(N * N * 4), th = THREE.DataUtils.toHalfFloat;
  for (let k = 0; k < N * N; k++) { hd[k * 4] = th(Math.max(-8, Math.min(40, depA[k]))); hd[k * 4 + 1] = th(Math.max(-8, Math.min(80, pdA[k]))); hd[k * 4 + 2] = th(Math.max(-8, Math.min(40, rawA[k]))); hd[k * 4 + 3] = th(0); }
  const t = new THREE.DataTexture(hd, N, N, THREE.RGBAFormat, THREE.HalfFloatType);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true;
  return t;
}
// the lakeside pavilion (30_arch): built near sites.shore but pushed clear of wallR's foot, turned to face away from wallR;
// its jetty runs along local -x on posts at z = ±0.8. 30_arch does not export the frame, so it is recovered from
// K.arch.keepOut (the pavilion's cylinder, r 5..10 m, nearest the site) — fallback: the site itself.
const SHORE = { x: W.sites.shore.x, z: W.sites.shore.z, ry: Math.atan2(W.sites.shore.x - W.wallR.x, W.sites.shore.z - W.wallR.z) };
function findShore() { const ko = K.arch && K.arch.keepOut; if (!ko) return; let best = 45;
  for (const c of ko) { const d = Math.hypot(c.x - W.sites.shore.x, c.z - W.sites.shore.z); if (c.r > 5 && c.r < 10 && c.y0 < 4 && d < best) { best = d; SHORE.x = c.x; SHORE.z = c.z; } } }
let SHORE_RY = SHORE.ry;
const shoreW = (lx, lz, out = new V3()) => { const c = Math.cos(SHORE.ry), sn = Math.sin(SHORE.ry); return out.set(SHORE.x + lx * c + lz * sn, 0, SHORE.z - lx * sn + lz * c); };
function addPosts() {   // jetty posts, pavilion stilts and the walled islet feed the foam / wake field
  // structures standing in the water: K.arch.keepOut cylinders reaching the waterline (big ones -> 2 m foam map, thin ones ->
  // the shader pile list WPOSTS: ring + downwind wake), plus the pavilion's stilts / jetty piles / islet in the recovered SHORE frame.
  const ko = (K.arch && K.arch.keepOut || []).filter(c => c.y0 <= .6 && c.y1 >= -.3);
  const list = [];
  for (const c of ko) { if (c.r >= 1.5) list.push([c.x, c.z, c.r, 1]); else WPOSTS.push([c.x, c.z, c.r]); }
  list.push([17.9, 0, 3.9, 0]);                                                   // the walled islet beyond the moon bridge
  for (const q of POSTS) { const w = shoreW(q[0], q[1]); WPOSTS.push([w.x, w.z, q[2]]); }   // jetty piles + pavilion stilts
  const N = MAP.N, c = MAP.size / N;
  for (const [lx, lz, r, world] of list) { const p = world ? new V3(lx, 0, lz) : shoreW(lx, lz), rr = r + 6;
    const i0 = Math.max(0, Math.floor((p.x - rr - MAP.x0) / c)), i1 = Math.min(N - 1, Math.ceil((p.x + rr - MAP.x0) / c)), j0 = Math.max(0, Math.floor((p.z - rr - MAP.z0) / c)), j1 = Math.min(N - 1, Math.ceil((p.z + rr - MAP.z0) / c));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * N + i, d = Math.hypot(MAP.x0 + (i + .5) * c - p.x, MAP.z0 + (j + .5) * c - p.z) - r; if (d < pdA[k]) pdA[k] = d; } }
}
const POSTS = [], WPOSTS = [];
// is (x, z) inside / within pad of a structure standing at the waterline?
const blocked = (x, z, pad = 0) => { const ko = K.arch && K.arch.keepOut; if (!ko) return false; for (const c of ko) if (c.y0 <= 2.5 && c.y1 >= -.5 && Math.hypot(x - c.x, z - c.z) < c.r + pad) return true; return false; };
for (let i = 0; i < 9; i++) for (const z of [-.8, .8]) POSTS.push([-6 - i * 1.6, z, .12]);
for (let x = -4.5; x <= 4.5; x += 2.25) for (let z = -4.5; z <= 4.5; z += 2.25) if (Math.abs(x) > 2 || Math.abs(z) > 2) POSTS.push([x, z, .2]);
const sampleA = (A, x, z, out) => {
  const N = MAP.N, fx = (x - MAP.x0) / MAP.size * N - .5, fz = (z - MAP.z0) / MAP.size * N - .5;
  if (fx < 0 || fz < 0 || fx >= N - 1 || fz >= N - 1) return out;
  const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * N + i;
  return lerp(lerp(A[k], A[k + 1], u), lerp(A[k + N], A[k + N + 1], u), v);
};
water.depthAt = (x, z) => sampleA(depA, x, z, -W.h(x, z));
const pillarDist = (x, z) => sampleA(pdA, x, z, 80);
// nearest open-water point to (x,z) whose depth is in [d0,d1] and pillar clearance >= pmin
function findWater(x, z, d0, d1, pmin, maxR = 120) {
  for (let r = 0; r < maxR; r += 1.5) {
    const n = Math.max(1, Math.round(r * .9));
    for (let k = 0; k < n; k++) { const a = k / n * TAU + r * .37, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, d = water.depthAt(px, pz), p = pillarDist(px, pz);
      if (d >= d0 && d <= d1 && p >= pmin) return new V3(px, 0, pz); }
  }
  return new V3(x, 0, z);
}

// ---------------------------------------------------------------- baked textures
let tRip, tCaus, tStreak;
function bakeTextures() {
  // tileable ripple field: 40 directional waves with integer wave vectors. rg = slope, b = height
  tRip = K.bake(512, 512, /* glsl */`
    vec4 bake(vec2 uv){ vec2 g = vec2(0.); float h = 0.;
      for(int i=0;i<44;i++){ float fi = float(i); vec2 r = kHash22(vec2(fi*1.37+.5, 7.13));
        float f = floor(2. + pow(r.x, 1.5)*26.); float a = 6.2832*r.y + (r.x-.5)*.0; vec2 k = floor(vec2(cos(a), sin(a))*f + .5);
        if(dot(k,k) < 1.) k = vec2(1.,1.);
        float amp = 1./pow(length(k), 1.45); float ph = kHash12(vec2(fi, 3.3))*6.2832;
        float s = dot(k, uv)*6.2832 + ph; h += amp*sin(s); g += amp*cos(s)*k; }
      return vec4(g*.045 + .5, h*.18 + .5, 1.); }`);
  // tileable caustic network (two independent layers in r and g)
  tCaus = K.bake(512, 512, /* glsl */`
    vec2 vor(vec2 p, float per, float sd){ vec2 n = floor(p), f = fract(p); float d1 = 8., d2 = 8.;
      for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g = vec2(i,j); vec2 o = kHash22(mod(n+g, per) + sd); vec2 r = g + o - f; float d = dot(r,r);
        if(d < d1){ d2 = d1; d1 = d; } else if(d < d2) d2 = d; }
      return vec2(sqrt(d1), sqrt(d2)); }
    vec4 bake(vec2 uv){ vec2 a = vor(uv*7., 7., 0.), b = vor(uv*11. + .3, 11., 9.1);
      float ca = 1. - smoothstep(0., .16, a.y - a.x), cb = 1. - smoothstep(0., .16, b.y - b.x);
      return vec4(ca, cb, a.x, 1.); }`);
  // tileable waterfall streaks: x across (fine), y along the flow (coarse) -> braided threads
  tStreak = K.bake(256, 512, /* glsl */`
    float pn(vec2 p, vec2 per){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
      float a = kHash12(mod(i, per)), b = kHash12(mod(i+vec2(1,0), per)), c = kHash12(mod(i+vec2(0,1), per)), d = kHash12(mod(i+vec2(1,1), per));
      return mix(mix(a,b,f.x), mix(c,d,f.x), f.y); }
    float pf(vec2 uv, vec2 per){ float s = 0., a = .5; for(int i=0;i<5;i++){ s += a*pn(uv*per, per); per *= 2.; a *= .5; } return s/.97; }
    vec4 bake(vec2 uv){
      vec2 w = uv + vec2(pf(uv + .3, vec2(4., 2.))*.08, 0.);
      float s1 = pf(w, vec2(36., 3.)); float s2 = pf(w + .5, vec2(18., 2.)); float bl = pf(uv + .71, vec2(10., 8.));
      float th = pow(1. - abs(2.*pn(w*vec2(64., 4.), vec2(64., 4.)) - 1.), 3.);
      return vec4(s1, s2, bl, th); }`);
}

// ---------------------------------------------------------------- splash events (rise, plunge, bursts, K.water.splash)
// uEv[i]  = (x, z, t0, size)          uEvK[i] = (enter 0/1, pre-swell seconds, boil end time, 0)
// evField(p, t) -> (height, dh/dx, dh/dz): central mound / cavity, three racing wave fronts, the boil heave, late ripples.
// The same closed form displaces the lake vertices and gives the fragment normals, so the surface really heaves.
const EV_GLSL = /* glsl */`
uniform vec4 uEv[4]; uniform vec4 uEvK[4];
float evC(float S, float enter){ return 32.*sqrt(S/1.7)*(1. + .12*enter); }
float evA(float S, float R, float age){ return 2.4*S/(1. + R/22.)*exp(-age*.10)*smoothstep(0., .25, age); }
vec3 evField(vec2 p, float t){ vec3 o = vec3(0.);
  for(int i=0;i<4;i++){ vec4 ev = uEv[i]; vec4 ek = uEvK[i]; if(ev.w <= 0.) continue;
    float S = ev.w, age = t - ev.z; if(age < -ek.y || age > 45.) continue;
    vec2 d = p - ev.xy; float r = length(d); vec2 dn = d/max(r, .001); float h = 0., dh = 0.;
    if(age < 0.){ float k = smoothstep(-ek.y, 0., age); k *= k; float R = 5.5*S, e = exp(-r*r/(R*R));
      float wob = 1. + .25*sin(t*9. + r*.8); h += 1.2*S*k*e*wob; dh += 1.2*S*k*e*wob*(-2.*r/(R*R));
      float rp = r - (ek.y + age)*6.; dh += cos(r*1.6 - t*9.)*.35*k*exp(-r/(9.*S)); }
    else {
      float c = evC(S, ek.x);
      for(int k=0;k<3;k++){ float fk = float(k); float R = c*age*(1. - .27*fk); float w = 2.2 + .10*R + fk;
        float A = evA(S, R, age)*(k == 0 ? 1. : .55 - .15*fk);
        float x = (r - R)/w, g1 = exp(-x*x), x2 = x + 1.3, g2 = exp(-x2*x2);
        h += A*(g1 - .5*g2); dh += A*(-2.*x*g1 + x2*g2)/w; }
      float Rc = 3.2*S, ec = exp(-r*r/(Rc*Rc));
      float m = ek.x > .5 ? -2.6*S*exp(-age*1.6)*smoothstep(0., .12, age) + 1.6*S*smoothstep(.5, 1.1, age)*exp(-max(age - 1.1, 0.)*.9)
                          : 2.4*S*exp(-age*.75)*smoothstep(0., .1, age);
      h += m*ec; dh += m*ec*(-2.*r/(Rc*Rc));
      if(t < ek.z + .6){ float b = smoothstep(ev.z + .3, ev.z + 1.2, t)*smoothstep(ek.z + .6, ek.z - .4, t); float Rb = 10.*S, eb = exp(-r*r/(Rb*Rb));
        float n = texture2D(uNoiseTex, p*.035 + vec2(t*.21, -t*.17)).r - .5, n2 = texture2D(uNoiseTex, p*.09 - vec2(t*.33, t*.27)).a - .5;
        float hb = b*S*(1.1 + .6*sin(t*2.7 + r*.3) + 2.2*n + 1.2*n2)*eb; h += hb; dh += hb*(-2.*r/(Rb*Rb)) + b*S*eb*sin(r*.9 - t*5.)*.8; }
      float R2 = 4.*age + 3., a2 = .3*S*exp(-age*.11)/(1. + R2/40.);
      dh += cos(r*1.4 - age*6.)*1.4*a2*smoothstep(R2 + 6., R2, r)*.5;
    }
    o.x += h; o.yz += dn*dh;
  }
  return o; }
// boil intensity 0..1 at p (the plunge: from entry until the bursts)
float evBoil(vec2 p, float t){ float b = 0.; for(int i=0;i<4;i++){ vec4 ev = uEv[i]; vec4 ek = uEvK[i]; if(ev.w <= 0. || t > ek.z + .6 || t < ev.z) continue;
  float r = length(p - ev.xy); b = max(b, smoothstep(ev.z + .2, ev.z + 1., t)*smoothstep(ek.z + .6, ek.z - .4, t)*exp(-r*r/(100.*ev.w*ev.w))); } return b; }
`;

// ---------------------------------------------------------------- GLSL shared by the lake passes
const LAKE_GLSL = EV_GLSL + /* glsl */`
uniform sampler2D tMap, tRip, tCaus; uniform vec4 uBox;
uniform vec4 uImp[6]; uniform vec3 uPosts[40]; uniform vec4 uPostBox;
uniform vec4 uCross[8];      // dragon bodies piercing the surface: (x, z, body radius, strength)
uniform vec4 uWx;            // x rain, y calm boost (opening), z 0, w 0
varying vec3 vW; varying float vH;
vec4 mapAt(vec2 p){ vec2 uv = (p - uBox.xy)/uBox.z; vec4 m = texture2D(tMap, uv);
  float inb = step(0., uv.x)*step(uv.x, 1.)*step(0., uv.y)*step(uv.y, 1.);
  return mix(vec4(26., 80., 26., 0.), m, inb); }
// foam + extra slope from the falls' impact zones and the dragon's splash events
void disturb(vec2 p, float t, inout vec2 g, inout float foam){
  for(int i=0;i<6;i++){ vec4 im = uImp[i]; if(im.w <= 0.) continue;
    vec2 d = p - im.xy; float r = length(d); vec2 dn = d/max(r, 1e-3); float R0 = im.z;
    float n = texture2D(uNoiseTex, p*.09 + vec2(t*.21, -t*.17)).r;
    float boil = smoothstep(R0*1.05, R0*.25, r + (n - .5)*R0*.7);
    float ph = r*1.25 - t*4.2;
    float ringA = exp(-max(r - R0*.6, 0.)/(R0*1.3)) * smoothstep(R0*.4, R0*.9, r);
    g += dn*cos(ph + n*3.)*.3*ringA*im.w;
    float rings = pow(.5 + .5*sin(ph + n*3.5), 10.)*ringA*.25*smoothstep(.45, .7, texture2D(uNoiseTex, vec2(atan(d.y, d.x)*.9, r*.02)).r + .1);
    float streak = smoothstep(.5, .8, texture2D(uNoiseTex, vec2(atan(d.y, d.x)*.6, r*.05 - t*.08)).a) * exp(-r/(R0*1.5));
    foam = max(foam, (boil*(.65 + .5*n) + rings + streak*.35)*im.w);
    // boiling surface: chaotic slopes
    g += (texture2D(tRip, p*.43 + t*vec2(.31, -.27)).rg - .5)*3.*boil*im.w; }
  // dragon bodies through the surface: white collar + churned trail
  for(int i=0;i<8;i++){ vec4 cr = uCross[i]; if(cr.w <= 0.) continue; vec2 d = p - cr.xy; float r = length(d), R = cr.z;
    float n = texture2D(uNoiseTex, p*.21 + vec2(t*.6, -t*.5)).r, n2 = texture2D(uNoiseTex, p*.07 - t*.11).a;
    float collar = smoothstep(R + 2.6 + 2.*n2, R + .3, r);
    float churn = smoothstep(R + 7. + 4.*n2, R + 1., r)*smoothstep(.45, .7, n);
    foam = max(foam, (collar*(.75 + .35*n) + churn*.6)*cr.w);
    g += normalize(d + 1e-4)*sin(r*2.2 - t*11.)*exp(-max(r - R, 0.)*.18)*1.4*cr.w; }
}
// splash looks: foam fields, the dark shape and glow under the surface before the rise
void evLook(vec2 p, float t, inout float foam, inout float dark, inout vec3 glow){
  for(int i=0;i<4;i++){ vec4 ev = uEv[i]; vec4 ek = uEvK[i]; if(ev.w <= 0.) continue;
    float S = ev.w, age = t - ev.z; if(age < -ek.y || age > 45.) continue;
    vec2 d = p - ev.xy; float r = length(d);
    float n = texture2D(uNoiseTex, p*.06 + vec2(age*.02, -age*.015)).r, n2 = texture2D(uNoiseTex, p*.19 + age*.03).a;
    if(age < 0.){ float k = smoothstep(-ek.y, 0., age);
      float sh = smoothstep(6.*S*(.5 + k), 0., r + (n - .5)*7.); dark = max(dark, sh*sqrt(k)*.95);
      glow += vec3(1., .36, .10)*exp(-r*r/(12.*S*S))*k*k*1.1;
      float rings = pow(.5 + .5*sin(r*1.6 - t*9.), 8.)*exp(-r/(8.*S))*k; foam = max(foam, rings*.45);
      continue; }
    float c = evC(S, ek.x), R = c*age, A = evA(S, R, age);
    float x = (r - R)/(2.2 + .10*R);
    float crest = exp(-x*x*1.6)*smoothstep(.15, .5, n2 + .25)*clamp(A*.7, 0., 1.);
    float Rf = S*(4.5 + 3.5*sqrt(age))*(1. + .25*ek.x);
    float sheet = smoothstep(Rf, Rf*.55, r + (n - .5)*Rf*.5)*exp(-age*.11);
    float patches = smoothstep(.56, .78, n + n2*.25)*smoothstep(Rf*2.2, Rf*.6, r)*smoothstep(45., 12., age);
    float streaks = smoothstep(.45, .75, texture2D(uNoiseTex, vec2(atan(d.y, d.x)*1.3, r*.04 - age*.05)).a + n*.3);
    foam = max(foam, max(crest*.7*streaks, max(sheet*(.25 + .4*streaks)*smoothstep(.3, .6, n2 + .15), patches*.45*streaks)));
    float b = evBoil(p, t);
    foam = max(foam, b*.55*smoothstep(.45, .75, n2 + n*.45));
    glow += vec3(1., .42, .12)*b*b*(.4 + .6*n)*.6*(1. - .5*ek.x);
    dark = max(dark, smoothstep(Rf*.6, 0., r)*exp(-age*3.)*.4);
  }
}
// rain: rings opening on the surface, two staggered cell layers
vec2 rainRings(vec2 p, float t, float dist){ vec2 g = vec2(0.); if(uWx.x <= .01 || dist > 90.) return g;
  for(int l=0;l<2;l++){ float fl = float(l); vec2 q = p*1.7 + fl*vec2(.37, .71); vec2 c = floor(q);
    vec2 f = fract(q) - .5 - (kHash22(c + fl*7.) - .5)*.45; float ph = fract(t*(1.1 + .4*fl) + kHash12(c + fl*3.));
    float on = step(kHash12(c*1.3 + fl), uWx.x*.9); float R = ph*.42, dd = length(f);
    float ring = exp(-pow((dd - R)/.035, 2.))*(1. - ph)*on; g += f/max(dd, .01)*ring*2.2; }
  return g*smoothstep(90., 15., dist); }
vec2 waves(vec2 p, float dist, float t, float shelter, out float calm){
  vec2 wd = uWind.xy; vec2 wp = vec2(-wd.y, wd.x);
  // cat's-paw gusts: large patches of calm (mirror) and ruffled water drifting with the wind
  float c = texture2D(uNoiseTex, p*.0016 - wd*t*.0011).r*.75 + texture2D(uNoiseTex, p*.0051 + wp*t*.0015).a*.35;
  calm = smoothstep(.47, .72, c)*(.2 + .8*shelter);
  vec2 g1 = texture2D(tRip, p/11. - wd*t*.045).rg - .5;
  vec2 g2 = texture2D(tRip, p/4.3 + wp*t*.05 - wd*t*.035).rg - .5;
  vec2 g3 = texture2D(tRip, p/1.55 - wd*t*.12 + wp*t*.03).rg - .5;
  vec2 sw = texture2D(tRip, p/97. + wd*t*.0035).rg - .5;
  float l1 = 1./(1. + dist*.006), l2 = 1./(1. + dist*.02);
  return sw*.7 + (g1*1.0 + g2*.7*l1 + g3*.4*l2)*mix(.06, 1., calm)*(.6 + uWind.z*1.6);
}
`;

// ---------------------------------------------------------------- the lake
let lakeA, lakeB, lakeMatA, lakeMatB, rt, rcam, texM = new THREE.Matrix4(), frameNo = 0, reflDone = -1, crossDone = -1;
// where a dragon's body pierces the lake: spine samples changing sign in y (K.dragon / K.rival.spine, posed by 50_dragon this frame)
const _s0 = new V3(), _s1 = new V3();
function findCrossings() {
  let n = 0;
  for (const D of [K.dragon, K.rival]) { if (!D || !D.spine || n >= 8) continue;
    const L = D.bodyLength || D.length || 150; let prev = null;
    for (let s = 0; s <= L && n < 8; s += 1.5) { D.spine(s, _s1);
      if (prev !== null && (prev < 0) !== (_s1.y < 0)) { const f = prev / (prev - _s1.y), x = lerp(_s0.x, _s1.x, f), z = lerp(_s0.z, _s1.z, f);
        const R = D.radius ? Math.max(.4, D.radius(s)) : 1.5; CROSS[n++].set(x, z, R, 1); }
      prev = _s1.y; _s0.copy(_s1); } }
  for (; n < 8; n++) CROSS[n].set(0, 0, 0, 0);
}
// splash sheets: the crown wall and the column as open, animated sheets of streaked water (one mesh per event slot)
const sheets = [];
function buildSheets() {
  const NU = 96, NV = 28, pos = [], idx = [];
  for (let part = 0; part < 2; part++) { const o = pos.length / 3;
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) pos.push(i / NU, j / NV, part);
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = o + j * (NU + 1) + i, b = a + NU + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.boundingSphere = new THREE.Sphere(new V3(), 1e5);
  for (let slot = 0; slot < 4; slot++) {
    const m = K.shaderMat({ uniforms: { uEv: { value: EVU }, uEvK: { value: EVK }, uSlot: { value: slot }, tStreak: { value: tStreak } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: /* glsl */`uniform vec4 uEv[4]; uniform vec4 uEvK[4]; uniform float uSlot;
        varying vec2 vUv; varying float vPart, vAge, vAl; varying vec3 vW, vN;
        void main(){ int sl = int(uSlot + .5); vec4 ev = uEv[sl], ek = uEvK[sl]; float S = ev.w, age = uTime - ev.z, e = ek.x, sS = sqrt(max(S, 0.));
          float u = position.x, v = position.y, part = position.z, a = u*6.2832;
          float n = texture2D(uNoiseTex, vec2(u*3. + ev.x*.01, v*.6 + age*.12)).r - .5, n2 = texture2D(uNoiseTex, vec2(u*9., v*1.7 - age*.3)).a - .5;
          float r, y, al;
          if(part < .5){ float H = max(0., 15.*sS*(1. + .25*e)*age - 4.9*age*age); float Rb = S*(2.2 + 5.*sqrt(max(age, 0.)));
            r = Rb + v*H*(.3 + .15*age) + (n*1.2 + n2*.5*v)*S; y = v*H*(1. + n*.35); al = smoothstep(0., .08, age)*smoothstep(2.8, 1.1, age)*.85; }
          else { float a2 = age - e*.55, vc = 23.*sS*(1. + .1*e), Hc = max(0., vc*a2 - 4.9*a2*a2), tp = vc/9.8;
            r = S*(e > .5 ? .6 : 1.3)*(1. + .8*v + .35*sin(a*3. + v*5. + age*2.)) + (n*.7 + n2*.4)*S; y = v*Hc*(1. + n2*.08); al = smoothstep(0., .1, a2)*smoothstep(tp*2.1, tp*1.05, a2); }
          if(S <= 0. || age < 0.) al = 0.;
          vec3 p = vec3(ev.x + cos(a)*r, y, ev.y + sin(a)*r);
          vN = normalize(vec3(cos(a), .25, sin(a))); vUv = vec2(u, v); vPart = part; vAge = age; vAl = al; vW = p;
          gl_Position = al > .001 ? projectionMatrix*viewMatrix*vec4(p, 1.) : vec4(0., 0., 2., 1.); }`,
      fragmentShader: /* glsl */`uniform sampler2D tStreak; varying vec2 vUv; varying float vPart, vAge, vAl; varying vec3 vW, vN;
        void main(){ bool crown = vPart < .5; float u = vUv.x, v = vUv.y;
          vec4 a = texture2D(tStreak, vec2(u*(crown ? 11. : 6.), v*(crown ? 1.2 : 2.6) - vAge*1.4));
          vec4 b = texture2D(tStreak, vec2(u*(crown ? 23. : 13.) + .3, v*(crown ? 2. : 4.) - vAge*1.9));
          float st = a.r*.55 + b.g*.45 + a.a*.3;
          float thr = .24 + .42*smoothstep(.55, 1., v) + .12*vAge*(crown ? 1. : .5);      // tears into fingers at the rim, breaks up as it ages
          float al = smoothstep(thr, thr + .16, st)*vAl*smoothstep(0., .05, v)*(crown ? .92 : .78);
          if(al < .01) discard;
          vec3 V = normalize(cameraPosition - vW); vec3 n = normalize(vN); if(dot(n, V) < 0.) n = -n;
          float sunF = .45 + .55*max(dot(n, uSunDir), 0.), back = pow(max(dot(-V, uSunDir), 0.), 4.);
          vec3 E = uSunCol*(sunF*.36 + back*.35) + uSkyCol*.95;
          vec3 col = mix(vec3(.55, .82, .80), vec3(.97, .99, 1.), smoothstep(.2, .7, st + v*.3))*E*(.75 + .35*a.a);
          gl_FragColor = vec4(kFog(col, vW), al); }` });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.userData.slot = slot; mesh.visible = false; K.scene.add(mesh); sheets.push(mesh);
  }
}
const hideInRefl = [];
function postUniforms() {   // up to 40 piles, nearest the jetty first
  const c = shoreW(-6, 0), L = WPOSTS.slice().sort((a, b) => Math.hypot(a[0] - c.x, a[1] - c.z) - Math.hypot(b[0] - c.x, b[1] - c.z)).slice(0, 40);
  return Array.from({ length: 40 }, (_, i) => L[i] ? new V3(L[i][0], L[i][1], L[i][2]) : new V3()); }
function postBox() { const P = postUniforms().filter(v => v.z > 0); if (!P.length) return new THREE.Vector4(0, 0, -1, 0);
  const c = P.reduce((a, v) => a.add(new V3(v.x, 0, v.y)), new V3()).multiplyScalar(1 / P.length); let r = 0; for (const v of P) r = Math.max(r, Math.hypot(v.x - c.x, v.y - c.z));
  return new THREE.Vector4(c.x, c.z, r + 4, 0); }
function buildLake(mapTex) {
  // camera-centred polar grid (dense rings near the lens, 9 km out): the vertex shader places it round the camera and
  // displaces it with evField, so splash waves are real geometry where it matters
  const NR = 190, NA = 256, gp = [0, 0, 0], gi = [];
  for (let i = 1; i <= NR; i++) for (let j = 0; j < NA; j++) gp.push(i / NR, 0, j / NA * TAU);
  for (let j = 0; j < NA; j++) gi.push(0, 1 + (j + 1) % NA, 1 + j);
  for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NA; j++) { const a = 1 + i * NA + j, b = 1 + i * NA + (j + 1) % NA, c = a + NA, d = b + NA; gi.push(a, b, c, b, d, c); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); geo.setIndex(gi);
  geo.boundingSphere = new THREE.Sphere(new V3(), 1e5);
  const common = { tMap: { value: mapTex }, tRip: { value: tRip }, tCaus: { value: tCaus }, uBox: { value: new THREE.Vector4(MAP.x0, MAP.z0, MAP.size, 0) },
    uImp: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) }, uPosts: { value: postUniforms() },
    uPostBox: { value: postBox() }, uEv: { value: EVU }, uEvK: { value: EVK }, uCross: { value: CROSS }, uWx: { value: WX } };
  const VS = LAKE_GLSL + /* glsl */`
    float lakeH(vec2 xz){ vec4 m = mapAt(xz); return evField(xz, uTime).x*smoothstep(.3, 2.5, m.r)*smoothstep(-1., 1.5, m.g); }
    void main(){ float r = position.x > 0. ? .25*pow(36000., position.x) : 0.; vec2 xz = cameraPosition.xz + r*vec2(cos(position.z), sin(position.z));
      float h = r < 1500. ? lakeH(xz) : 0.; vH = h; vW = vec3(xz.x, h, xz.y); gl_Position = projectionMatrix*viewMatrix*vec4(vW, 1.); }`;
  // ---- pass A: multiply the already-rendered bed by the water's transmittance
  lakeMatA = K.shaderMat({ uniforms: common, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
    vertexShader: VS, fragmentShader: LAKE_GLSL + /* glsl */`
    void main(){ vec3 toC = cameraPosition - vW; float dist = length(toC); vec3 V = toC/dist;
      vec4 M = mapAt(vW.xz); float dep = max(M.r, 0.);
      float foam = 0., dark = 0.; vec2 g = vec2(0.); vec3 glow = vec3(0.); disturb(vW.xz, uTime, g, foam); evLook(vW.xz, uTime, foam, dark, glow);
      float cosT = sqrt(1. - (1. - V.y*V.y)/1.7689), sunT = sqrt(1. - (1. - uSunDir.y*uSunDir.y)/1.7689);
      vec3 Tb = exp(-vec3(.36, .075, .062)*dep*(1./cosT + 1./sunT)*1.15);
      float F = .02 + .98*pow(1. - max(V.y, 0.), 5.);
      float shore = smoothstep(.0, .5, dep);
      float fa = kFogAmt(vW);
      gl_FragColor = vec4(mix(vec3(1.), Tb*(1. - F)*(1. - min(foam, 1.))*(1. - dark), shore)*(1. - fa), 1.); }` });
  // ---- pass B: everything the water itself sends to the eye
  lakeMatB = K.shaderMat({ uniforms: Object.assign({}, common, { tRefl: { value: null }, uRM: { value: texM }, uRefl: { value: 0 }, uSkyTop: { value: new THREE.Color() }, uSkyHor: { value: new THREE.Color() } }),
    transparent: true, depthWrite: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    vertexShader: VS, fragmentShader: LAKE_GLSL + /* glsl */`
    uniform sampler2D tRefl; uniform mat4 uRM; uniform float uRefl; uniform vec3 uSkyTop, uSkyHor;
    vec3 skyC(vec3 d){ float h = max(d.y, 0.); vec3 c = mix(uSkyHor, uSkyTop, pow(h, .5))*1.15; return mix(c, kFogColor(d), pow(1. - h, 10.)); }
    void main(){ vec3 toC = cameraPosition - vW; float dist = length(toC); vec3 V = toC/dist; float t = uTime;
      vec4 M = mapAt(vW.xz); float dep = max(M.r, 0.), pd = M.g;
      float shelter = smoothstep(2., 18., pd) * .6 + .4;
      float calm; vec2 g = waves(vW.xz, dist, t, smoothstep(3., 25., pd), calm);
      float rain = uWx.x, storm = uEnv.x, dusk = uEnv.z;
      g *= (1. - .8*uWx.y) * (1. + rain*.9 + storm*.5);   // the opening: mirror-calm; rain and storm: ruffled
      calm *= 1. - .85*uWx.y;
      g += evField(vW.xz, t).yz*smoothstep(.3, 2.5, dep)*smoothstep(-1., 1.5, pd);
      g += rainRings(vW.xz, t, dist)*rain;
      float foam = 0., dark = 0.; vec3 glow = vec3(0.); disturb(vW.xz, t, g, foam); evLook(vW.xz, t, foam, dark, glow);
      // wakes / foam lines round every pillar foot, drawn downwind
      vec2 wd = uWind.xy; float nf = texture2D(uNoiseTex, vW.xz*.035 + vec2(t*.013, -t*.009)).r;
      float pdUp = mapAt(vW.xz - wd*7.).g;
      float inside = smoothstep(-.6, -2.5, pd); float edge = smoothstep(1.4, .0, pd + (nf - .5)*1.6)*(1. - inside);
      float wake = smoothstep(3., .6, pdUp)*smoothstep(.6, 3., pd)*smoothstep(.62, .82, texture2D(uNoiseTex, vec2(dot(vW.xz, vec2(-wd.y, wd.x))*.035, dot(vW.xz, wd)*.008 - t*.02)).a);
      float lace = smoothstep(.75, .95, texture2D(tCaus, vW.xz*.03 + t*.004).r)*smoothstep(3., .8, pd)*nf;
      float shoreF = smoothstep(.55, .05, dep + (nf - .5)*.5)*step(.0, M.r + .2)*(1. - inside);
      foam = max(foam, max(edge*.85, max(wake*.35, max(lace*.3, shoreF*.8))));
      if(length(vW.xz - uPostBox.xy) < uPostBox.z){ vec2 wq = vec2(-wd.y, wd.x);
        for(int i=0;i<40;i++){ vec3 po = uPosts[i]; if(po.z <= 0.) continue; vec2 d = vW.xz - po.xy; float r = length(d) - po.z;
          float along = dot(d, wd), across = dot(d, wq);
          float ring = smoothstep(.32, .04, r + (nf - .5)*.25);
          float wk = step(0., along)*exp(-along/2.5)*smoothstep(.12 + along*.16, .0, abs(across))*smoothstep(.3, .7, nf + .2);
          foam = max(foam, max(ring*.8, wk*.6)); g += normalize(d + 1e-4)*sin(r*9. - t*5.)*exp(-r*1.5)*.25; } }
      // storm: wind streaks and small whitecaps
      if(storm > .02){ vec2 wq = vec2(-wd.y, wd.x);
        float st = smoothstep(.62, .8, texture2D(uNoiseTex, vec2(dot(vW.xz, wq)*.05, dot(vW.xz, wd)*.004 - t*.05)).a);
        float wc = smoothstep(.78, .92, texture2D(uNoiseTex, vW.xz*.045 - wd*t*.12).r*.7 + texture2D(uNoiseTex, vW.xz*.13 - wd*t*.3).a*.45)*smoothstep(4., 15., dep);
        foam = max(foam, (st*.22 + wc*.8)*storm*uWind.z); }
      foam = clamp(foam, 0., 1.);
      vec3 N = normalize(vec3(-g.x*.42, 1., -g.y*.42));
      float NdV = max(dot(N, V), 0.); float F = .02 + .98*pow(1. - NdV, 5.);
      vec3 Rd = reflect(-V, N);
      vec3 refl = skyC(Rd);
      if(uRefl > .5){ vec4 rc = uRM*vec4(vW, 1.); vec2 ruv = rc.xy/rc.w + N.xz*.035*min(1., 25./dist + .15)*(1. + rain*1.5);
        vec3 rr = texture2D(tRefl, clamp(ruv, .001, .999)).rgb; refl = rr; }
      // sun glitter: a hot core plus sparkles on ripple facets
      vec3 H = normalize(uSunDir + V); float nh = max(dot(N, H), 0.);
      vec3 spec = uSunCol*(pow(nh, 1400.)*90. + pow(nh, 160.)*1.2)*(.35 + .65*(1. - calm*.6));
      // golden hour: a wide glitter path of sparkles toward the low sun
      float spk = smoothstep(.55, .9, texture2D(tRip, vW.xz*.6 + t*vec2(.21, -.17)).b);
      spec += uSunCol*pow(nh, 45.)*(.08 + 1.4*spk)*dusk*(1. - storm);
      spec *= 1. - storm*.7;
      // body colour: light scattered inside the water column, saturated turquoise
      float cosT = sqrt(1. - (1. - V.y*V.y)/1.7689), sunT = sqrt(1. - (1. - uSunDir.y*uSunDir.y)/1.7689);
      vec3 sig = vec3(.36, .075, .062);
      vec3 Tv = exp(-sig*dep*(1./cosT + 1./sunT)*1.15);
      vec3 E = uSunCol*max(uSunDir.y, 0.)*.30 + uSkyCol*.85;
      vec3 scat = mix(vec3(.10, .55, .50), vec3(.02, .26, .30), smoothstep(1.5, 16., dep));
      scat = mix(scat, vec3(.05, .12, .15), storm*.75);                      // steel under the storm
      vec3 body = scat*E*(1. - Tv)*.5*(1. - dark*.85);
      // caustics dancing on the shallow bed (light only; the bed colour itself comes through pass A)
      vec2 cp = vW.xz + V.xz*dep*.4;
      cp += (texture2D(tRip, cp*.045 + t*.006).rg - .5)*4.5 + (texture2D(uNoiseTex, cp*.02).ra - .5)*6.;   // organic warp: no tiling grid
      float ca = texture2D(tCaus, cp*.27 + vec2(t*.031, t*.019) + g*.03).r * .6 + texture2D(tCaus, cp*.19 - vec2(t*.027, -t*.033)).g * .6;
      ca = pow(smoothstep(.15, 1.1, ca), 1.6)*1.5*smoothstep(260., 40., dist)*(.55 + .9*texture2D(uNoiseTex, cp*.013 + t*.002).r) + .1;
      vec3 caus = uSunCol*.30*ca*Tv*smoothstep(9., .2, dep)*max(uSunDir.y, 0.);
      float shore = smoothstep(.0, .5, dep);
      vec3 fc = vec3(.92, .96, 1.)*(uSunCol*(.45 + .55*max(uSunDir.y, 0.))*.32 + uSkyCol*.9);
      vec3 col = ((body + caus*(1. - dark))*(1. - F) + refl*F + spec*(1. - foam))*(1. - foam) + fc*foam;
      col += glow*(1. - F*.5)*(1. - foam*.5);
      col *= shore;
      col += fc*shoreF*.0;
      float fa = kFogAmt(vW);
      gl_FragColor = vec4(col*(1. - fa) + kFogColor(-V)*fa, 1.); }` });
  lakeA = new THREE.Mesh(geo, lakeMatA); lakeA.renderOrder = -20; lakeA.frustumCulled = false;
  lakeA.onBeforeRender = (renderer, scene, camera) => { if (camera === K.camera && crossDone !== frameNo) { crossDone = frameNo; findCrossings(); } };
  lakeB = new THREE.Mesh(geo, lakeMatB); lakeB.renderOrder = -19; lakeB.frustumCulled = false;
  K.scene.add(lakeA, lakeB); hideInRefl.push(lakeA, lakeB);
  // reflection target + mirrored camera
  rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
  water.reflection = rt.texture; water._rt = rt; lakeMatB.uniforms.tRefl.value = rt.texture;
  rcam = new THREE.PerspectiveCamera(); rcam.layers.set(0);
  lakeB.onBeforeRender = (renderer, scene, camera) => { if (reflDone !== frameNo && camera === K.camera) { reflDone = frameNo; renderReflection(renderer, camera); } };
}
const _rot = new THREE.Matrix4(), _look = new V3(), _pl = new THREE.Plane(), _cp = new THREE.Vector4(), _q = new THREE.Vector4(), _sz = new THREE.Vector2();
// What the mirror leaves out to stay cheap: props smaller than REFL.minR metres and anything wholly under the lake.
// Built once, lazily, at the first reflection (every module has initialised by then).
const REFL = { div: 3, far: 3000, minR: 8, maxPer: 200, maxInst: 1e5, thin: .15 };
let reflCull = null, reflThin = [], rockProxy = null; const _bs = new THREE.Sphere(), _hp = new V3();
function buildCull() {
  reflCull = [];
  K.scene.traverse(o => { if (o.isInstancedMesh) o.capacity0 = o.instanceMatrix.count; });
  K.scene.traverse(o => {
    if (!(o.isMesh || o.isPoints || o.isLine) || !o.visible || hideInRefl.includes(o) || !o.geometry || o === rockProxy) return;
    // the pillars' full-detail rock (25_rock: meshes named rock_*, materials keyed rock*) is replaced by rockProxy in the mirror
    const key = o.material && o.material.customProgramCacheKey ? String(o.material.customProgramCacheKey()) : '';
    if (rockProxy && ((o.name || '').startsWith('rock_') || /^rock/.test(key))) { reflCull.push(o); return; }
    // lanterns, windows, glows: always mirrored (the dusk lake is full of their reflections)
    if (/glow|lantern|lamp|window/i.test(key + ' ' + (o.name || '')) || (o.material && o.material.emissive && o.material.emissive.getHex && o.material.emissive.getHex() !== 0 && (o.material.emissiveIntensity || 1) > .3)) return;
    if (/^flora/.test(key) && o.isInstancedMesh) { const g = o.geometry, per = (g.index ? g.index.count : g.attributes.position.count) / 3;
      if (per > REFL.maxPer || /Wood/.test(key)) { reflCull.push(o); return; }   // 40_flora's branches: not resolvable in the mirror
      reflThin.push(o); return; }                                                   // its leaf cards: mirror a fraction of the instances
    if (o.isInstancedMesh) { const g = o.geometry, per = (g.index ? g.index.count : g.attributes.position.count) / 3;
      // dense instanced detail (branches, twigs, tiles): millions of triangles that the rippled mirror cannot resolve
      // other dense instanced detail: millions of triangles the rippled mirror cannot resolve -> left out
      if (per > REFL.maxPer && per * o.capacity0 > REFL.maxInst) { reflCull.push(o); return; }
      if (o.frustumCulled === false) return;
      if (!o.boundingSphere) o.computeBoundingSphere(); _bs.copy(o.boundingSphere); }
    else { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingSphere) return; _bs.copy(g.boundingSphere); }
    if (!(_bs.radius >= 0)) return;
    _bs.applyMatrix4(o.matrixWorld);
    if (o.frustumCulled === false) return;
    if (_bs.radius < REFL.minR || _bs.center.y + _bs.radius < 0) reflCull.push(o);
  });
}
const _vis = [];
// every pillar as a plain surface of revolution of K.world.spireR with a cheap limestone shader (mirror only)
function buildRockProxy() {
  const geos = [];
  for (const s of W.spires) {
    const d = Math.hypot(s.x + 14, s.z - 96), NA = d < 400 ? 72 : 28, NY = d < 400 ? 48 : 14, pos = [], idx = [];
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NA; i++) { const th = i / NA * TAU, y = -2 + (s.h + 2) * j / NY, r = W.spireR(s, Math.max(0, y), th); pos.push(s.x + Math.cos(th) * r, Math.min(y, s.h), s.z + Math.sin(th) * r); }
    const c = pos.length / 3; pos.push(s.x, s.h, s.z);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + NA + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    for (let i = 0; i < NA; i++) idx.push(NY * (NA + 1) + i, c, NY * (NA + 1) + i + 1);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); geos.push(g);
  }
  const mat = K.mat({ color: 0xc9b896, roughness: .9, key: 'waterRockProxy',
    frag: /* glsl */`float bed = texture2D(uNoiseTex, vec2(vWPos.x*.004 + vWPos.z*.003, vWPos.y*.06)).r, st = texture2D(uNoiseTex, vec2((vWPos.x + vWPos.z)*.02, vWPos.y*.004)).g;
      diffuseColor.rgb *= (.72 + .45*bed)*(1. - .45*smoothstep(.55, .85, st));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.20,.30,.10), smoothstep(.55, .9, kN.y)*.85);` });
  rockProxy = new THREE.Mesh(K.merge(geos), mat); rockProxy.visible = false; rockProxy.frustumCulled = false; K.scene.add(rockProxy);
}
water._debugReflect = () => { const R = K.renderer; R.info.autoReset = false; R.info.reset(); renderReflection(R, K.camera); const o = { calls: R.info.render.calls, tris: R.info.render.triangles, culled: reflCull ? reflCull.length : 0 }; R.info.autoReset = true; return o; };
function renderReflection(renderer, camera) {
  const cur = renderer.getRenderTarget();
  let w, h; if (cur) { w = cur.width; h = cur.height; } else { renderer.getDrawingBufferSize(_sz); w = _sz.x; h = _sz.y; }
  const dv = K.SHOT ? 2 : (camera.position.y > 40 ? 4 : REFL.div);   // full-quality mirror when frames are captured for the MP4 w = Math.max(2, Math.round(w / dv)); h = Math.max(2, Math.round(h / dv));
  if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
  const cp = camera.position;
  if (cp.y < .05) { lakeMatB.uniforms.uRefl.value = 0; return; }
  // only the part of the frame below the horizon can show the lake: scissor the mirror pass to it
  _rot.extractRotation(camera.matrixWorld); _look.set(0, 0, -1).applyMatrix4(_rot);
  let yTop = 1;
  const fh = Math.hypot(_look.x, _look.z);
  if (fh > 1e-3) { _hp.set(cp.x + _look.x / fh * 1e5, cp.y, cp.z + _look.z / fh * 1e5).project(camera); if (_hp.z < 1) yTop = Math.min(1, _hp.y + .08); }
  if (yTop < -1) { lakeMatB.uniforms.uRefl.value = 0; return; }
  const sh = Math.max(1, Math.min(h, Math.ceil((yTop * .5 + .5) * h)));
  rt.scissor.set(0, 0, w, sh); rt.scissorTest = true;
  if (!reflCull) buildCull();
  _rot.extractRotation(camera.matrixWorld);
  _look.set(0, 0, -1).applyMatrix4(_rot).add(cp); _look.y = -_look.y;
  rcam.position.set(cp.x, -cp.y, cp.z);
  rcam.up.set(0, 1, 0).applyMatrix4(_rot); rcam.up.y = -rcam.up.y;
  rcam.lookAt(_look);
  rcam.fov = camera.fov; rcam.aspect = camera.aspect; rcam.near = camera.near; rcam.far = REFL.far; rcam.updateProjectionMatrix();
  rcam.updateMatrixWorld(); rcam.matrixWorldInverse.copy(rcam.matrixWorld).invert();
  texM.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(rcam.projectionMatrix).multiply(rcam.matrixWorldInverse);
  // oblique near plane = the water plane (clip everything below y = 0)
  _pl.set(new V3(0, 1, 0), -0.05).applyMatrix4(rcam.matrixWorldInverse);
  _cp.set(_pl.normal.x, _pl.normal.y, _pl.normal.z, _pl.constant);
  const P = rcam.projectionMatrix.elements;
  _q.x = (Math.sign(_cp.x) + P[8]) / P[0]; _q.y = (Math.sign(_cp.y) + P[9]) / P[5]; _q.z = -1; _q.w = (1 + P[10]) / P[14];
  _cp.multiplyScalar(2 / _cp.dot(_q));
  P[2] = _cp.x; P[6] = _cp.y; P[10] = _cp.z + 1; P[14] = _cp.w;
  rcam.projectionMatrixInverse.copy(rcam.projectionMatrix).invert();
  for (const o of hideInRefl) o.visible = false;
  for (let i = 0; i < reflCull.length; i++) { _vis[i] = reflCull[i].visible; reflCull[i].visible = false; }
  if (rockProxy) rockProxy.visible = true;
  for (const o of reflThin) { o.userData._wc = o.count; o.count = Math.ceil(o.count * REFL.thin); }
  const sAU = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(rt); renderer.state.buffers.depth.setMask(true); renderer.clear();
  renderer.render(K.scene, rcam);
  renderer.shadowMap.autoUpdate = sAU;
  for (const o of hideInRefl) o.visible = true;
  for (let i = 0; i < reflCull.length; i++) reflCull[i].visible = _vis[i];
  if (rockProxy) rockProxy.visible = false;
  for (const o of reflThin) o.count = o.userData._wc;
  renderer.setRenderTarget(cur);
  lakeMatB.uniforms.uRefl.value = 1;
}

// ---------------------------------------------------------------- waterfalls
// rows: [{ at(u) -> V3, tau, s, white, wM, nrm }]  ->  ribbon mesh (u across, rows along the flow)
let fallMat;
function fallMaterial() {
  fallMat = K.shaderMat({ uniforms: { tStreak: { value: tStreak } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: /* glsl */`attribute vec4 aF; attribute vec3 aN; varying vec4 vF; varying vec2 vUv; varying vec3 vW; varying vec3 vN;
      varying float vOp; void main(){ vF = aF; float k = floor(uv.y/1000. + .00001); vUv = vec2(uv.x, uv.y - k*1000.); vOp = clamp(k/100., 0., 1.); vN = aN; vec4 w = modelMatrix*vec4(position, 1.);
        float sway = vUv.y*vUv.y*.00025*(.6 + uWind.z)/(1. + aF.w*.15); w.xz += uWind.xy*sway*(sin(uTime*.7 + vUv.y*.05 + aF.z*9.) + .6);
        vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: /* glsl */`uniform sampler2D tStreak; varying vec4 vF; varying vec2 vUv; varying vec3 vW; varying vec3 vN; varying float vOp;
      void main(){ float t = uTime; float tau = vF.x, white = vF.y, sd = vF.z, wM = vF.w;
        float dist = length(cameraPosition - vW);
        float x = vUv.x*wM/16. + sd;
        float y = tau*1.5 - t*1.5;
        vec4 a = texture2D(tStreak, vec2(x, y*.35));
        vec4 b = texture2D(tStreak, vec2(x*1.7 + .37, y*.55 + .21));
        vec4 c = texture2D(tStreak, vec2(x*.45 + .13, y*.22 + sd));
        // threads + travelling clumps of white water (the blob channel scrolls with the flow)
        float st = a.r*.5 + b.g*.4 + a.a*.45*(.4 + white) + (c.b - .5)*.5;
        float fw = clamp(fwidth(x)*28. - .3, 0., 1.);
        st = mix(st, .45 + (c.r - .5)*1.4 + (c.b - .5)*.9 + white*.15, fw);
        float clumps = smoothstep(.35, .7, c.b + white*.35);
        float fray = (c.r - .5)*.5;
        float edge = smoothstep(0., .2 + fray*.25, vUv.x + fray*.1)*smoothstep(1., .8 - fray*.25, vUv.x - fray*.1);
        float topFade = smoothstep(0., 1.2, vUv.y);
        float lo = mix(.48, .22, white), hi = lo + .22 + .1*smoothstep(80., 300., dist);
        float dens = smoothstep(lo, hi, st*(.75 + .45*clumps));
        float alpha = clamp(dens*edge*topFade*(.62 + .38*white), 0., 1.)*vOp*(1. - fw*.3);
        if(alpha < .01) discard;
        vec3 V = normalize(cameraPosition - vW); vec3 n = normalize(vN); if(dot(n, V) < 0.) n = -n;
        float sunF = .40 + .60*max(dot(n, uSunDir), 0.); float back = pow(max(dot(-V, uSunDir), 0.), 4.);
        vec3 E = uSunCol*(sunF*.36 + back*.25) + uSkyCol*.95;
        vec3 glass = mix(vec3(.26, .56, .55), vec3(.95, .98, 1.), smoothstep(.05, .6, white + a.a*.35 + clumps*.2));
        vec3 col = glass*E*(.62 + .5*a.a*clumps + .18*b.g);
        col = kFog(col, vW);
        gl_FragColor = vec4(col, alpha); }` });
}
function ribbon(rows, NC, seed) {
  const pos = [], uv = [], aF = [], aN = [], idx = [];
  for (let j = 0; j < rows.length; j++) { const r = rows[j];
    for (let i = 0; i <= NC; i++) { const u = i / NC, p = r.at(u); pos.push(p.x, p.y, p.z); uv.push(u, r.s + Math.round((r.op ?? 1) * 100) * 1000); aF.push(r.tau, r.white, seed, r.wM); const n = r.nrm(u); aN.push(n.x, n.y, n.z); } }
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < NC; i++) { const a = j * (NC + 1) + i, b = a + NC + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aF', new THREE.Float32BufferAttribute(aF, 4)); g.setAttribute('aN', new THREE.Float32BufferAttribute(aN, 3)); g.setIndex(idx); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, fallMat); m.renderOrder = 2; K.scene.add(m); return m;
}
// a fall down a pillar face: free fall from a lip, breaks wherever the face steps out (ledges, talus), fans out at the foot
function pillarFall(o) {
  const s = o.s, th = o.th, G = 9.81, dt = .01;
  const face = (y, a) => W.spireR(s, Math.max(0, y), a) + (o.gap ?? .45);
  let y = o.y0, r = face(o.y0, th) + .3, vr = o.v0, vy = 0, tau = 0, sArc = 0, contact = false, lastRow = -1;
  const pts = [], impacts = [];
  let white = .05;
  while (y > -1.5 && tau < 30) {
    vy -= G * dt; y += vy * dt; r += vr * dt; tau += dt;
    const f = face(y, th);
    if (r < f) {
      if (!contact && vy < -3.5) { impacts.push({ y, r: f, v: -vy, th }); vy *= .42; vr = 1.2 + .6 * Math.abs(vy) * .1; white = Math.min(1, white + .45); }
      else { vy = Math.max(vy, -(o.slide ?? 7)); vr = Math.max(vr * .98, .4); }
      r = f; contact = true;
    } else contact = false;
    white = Math.min(1, white + dt * (contact ? .5 : .045));
    const sp = Math.hypot(vr, vy); sArc += sp * dt;
    if (sArc - lastRow >= (o.step ?? .7) || y <= -1.4) { lastRow = sArc; pts.push({ y, r, tau, s: sArc, white, contact }); }
  }
  const total = o.y0, rows = [];
  for (const p of pts) {
    const fall = sat((o.y0 - p.y) / total);
    const wM = lerp(o.w0, o.w1, Math.pow(fall, o.fan ?? 2.2));
    const fr0 = face(p.y, th);
    const at = u => { const a = th + (u - .5) * wM / Math.max(p.r, 1); const fa = face(p.y, a); const rr = Math.max(p.r + (fa - fr0) * .85, fa + .15);
      return new V3(s.x + Math.cos(a) * rr, p.y, s.z + Math.sin(a) * rr); };
    const nrm = u => { const a = th + (u - .5) * wM / Math.max(p.r, 1); return new V3(Math.cos(a), .15, Math.sin(a)).normalize(); };
    rows.push({ at, nrm, tau: p.tau, s: p.s, white: Math.min(p.white, o.maxWhite ?? 1), wM, y: p.y, r: p.r, op: o.op ?? 1 });
  }
  const mesh = ribbon(rows, o.nc ?? 14, o.seed ?? 0);
  // a second, thinner sheet slightly outside the first one: depth and braiding
  if (o.layers !== 1) { const rows2 = rows.map(r => ({ ...r, at: u => { const p = r.at(u * .8 + .1); const d = new V3(p.x - s.x, 0, p.z - s.z).normalize(); return p.addScaledVector(d, .55); }, wM: r.wM * .8, tau: r.tau * 1.07 })); ribbon(rows2, o.nc ?? 14, (o.seed ?? 0) + .37); }
  const last = rows[rows.length - 1], foot = new V3(s.x + Math.cos(th) * last.r, 0, s.z + Math.sin(th) * last.r);
  return { rows, impacts, foot, wFoot: last.wM, th, s, mesh };
}

// ---------------------------------------------------------------- spray, mist, splash particles (one instanced draw)
const EMIT = [];   // { p:V3, dir:[dx,dz], w, power, drops, mist, spray }
function particles() {
  const A = [], B = [], C = [], rnd = K.rng(4242);
  for (const e of EMIT) {
    if (blocked(e.p.x, e.p.z, .5) && e.p.y < 3) { e.drops = Math.round((e.drops || 0) * .3); e.mist = Math.round((e.mist || 0) * .5); }   // spray source under a structure: thin it out
    for (let i = 0; i < (e.drops || 0); i++) { A.push(e.p.x, e.p.y, e.p.z, 0); B.push(e.dir[0], e.dir[1], e.w, e.power); C.push(rnd(), rnd(), rnd(), rnd()); }
    for (let i = 0; i < (e.mist || 0); i++) { A.push(e.p.x, e.p.y, e.p.z, 1); B.push(e.dir[0], e.dir[1], e.w, e.mistSize || 1); C.push(rnd(), rnd(), rnd(), rnd()); }
  }
  const add = (kind, slot, n) => { for (let i = 0; i < n; i++) { A.push(0, 0, 0, kind); B.push(slot, 0, 0, 0); C.push(rnd(), rnd(), rnd(), rnd()); } };
  // per splash slot: beads, fingers, column blobs, pour-back, mist, the wave-crest spray that races toward the camera
  for (let slot = 0; slot < 4; slot++) { add(2, slot, 1800); add(6, slot, 300); add(3, slot, 600); add(7, slot, 600); add(4, slot, 230); add(5, slot, 900); }
  for (let slot = 0; slot < 8; slot++) add(8, slot, 80);    // spray round a dragon body piercing the surface
  add(9, 0, 2200); add(10, 0, 70);                          // rain splashes round the camera, rain mist
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('aD', new THREE.InstancedBufferAttribute(new Float32Array(B), 4)); g.setAttribute('aR', new THREE.InstancedBufferAttribute(new Float32Array(C), 4));
  g.instanceCount = A.length / 4;
  const m = K.shaderMat({ uniforms: { uEv: { value: EVU }, uEvK: { value: EVK }, uCross: { value: CROSS }, uWx: { value: WX } }, transparent: true, depthWrite: false,
    vertexShader: /* glsl */`attribute vec4 aP, aD, aR; uniform vec4 uEv[4]; uniform vec4 uEvK[4]; uniform vec4 uCross[8]; uniform vec4 uWx;
      varying vec2 vQ; varying float vA; varying float vK; varying vec3 vWP; varying float vS;
      void main(){ float kind = aP.w, t = uTime; vec3 pos = aP.xyz; vec3 vel = vec3(0., 1., 0.); float size = 0., alpha = 0., stretch = 1.;
        vec2 dir = aD.xy, tg = vec2(-dir.y, dir.x); vec3 D = vec3(dir.x, 0., dir.y), Tg = vec3(tg.x, 0., tg.y), Wd = vec3(uWind.x, 0., uWind.y);
        if(kind < .5){ // spray droplets thrown off the rock / the foot
          float L = 1.0 + aR.x*1.3, age = fract(t/L + aR.y)*L;
          vec3 p0 = pos + Tg*(aR.z - .5)*aD.z;
          vec3 v0 = D*(1. + aR.w*5.5)*aD.w + vec3(0., (1.5 + aR.x*6.)*aD.w, 0.) + Tg*(fract(aR.y*7.3) - .5)*5.*aD.w;
          pos = p0 + v0*age + vec3(0., -4.6, 0.)*age*age + Wd*age*.8; vel = v0 + vec3(0., -9.2, 0.)*age;
          size = (.05 + .16*fract(aR.z*13.1))*(.7 + .5*aD.w); stretch = 1.5 + length(vel)*.2;
          alpha = .85*smoothstep(0., .08, age)*smoothstep(L, L*.6, age)*step(-.1, pos.y);
        } else if(kind < 1.5){ // mist rising and drifting from the foot
          float L = 7. + aR.x*6., age = fract(t/L + aR.y)*L, u = age/L;
          vec3 p0 = pos + Tg*(aR.z - .5)*aD.z*1.2 + D*(aR.w - .2)*aD.z*.5;
          pos = p0 + D*age*(.6 + aR.w*1.4) + Wd*age*(.6 + uWind.z*3.) + vec3(0., age*(.35 + aR.x*.9) + 1.5*aD.w, 0.);
          size = (3. + 9.*sqrt(u))*aD.w*(.7 + .6*aR.z);
          alpha = .26*smoothstep(0., .18, u)*smoothstep(1., .45, u);
        } else if(kind < 7.5){ // splash events, slot = aD.x
          int sl = int(aD.x + .5); vec4 ev = uEv[sl], ek = uEvK[sl];
          float S = ev.w, age0 = t - ev.z, e = ek.x; vec3 c0 = vec3(ev.x, 0., ev.y);
          if(S > 0. && age0 > 0. && age0 < 30.){ float sS = sqrt(S); float a = aR.y*6.2832; vec3 rd = vec3(cos(a), 0., sin(a));
            if(kind < 2.5){ // beads off the crown
              float age = age0 - aR.x*.45; vec3 v0 = rd*(2.5 + 9.*aR.w*aR.w)*sS + vec3(0., (6. + 12.*aR.z)*sS*(1. + .25*e), 0.);
              pos = c0 + rd*S*(2. + 2.5*aR.z) + v0*age + vec3(0., -4.9, 0.)*age*age + Wd*age*.6; vel = v0 + vec3(0., -9.8, 0.)*age;
              size = (.035 + .16*aR.w*aR.w)*sS; stretch = 1.2 + length(vel)*.07; alpha = .85*step(0., age)*step(-.2, pos.y);
            } else if(kind < 3.5){ // the column: blobs thrown straight up (a jet after the cavity closes when entering)
              float age = age0 - e*.55 - aR.x*.7; vec3 v0 = rd*(.4 + 1.8*aR.w)*sS + vec3(0., (11. + 21.*aR.z)*sS*(1. + .1*e), 0.);
              pos = c0 + rd*aR.w*S*1.3 + v0*age + vec3(0., -4.9, 0.)*age*age + Wd*age*.8; vel = v0 + vec3(0., -9.8, 0.)*age;
              size = (.15 + .55*aR.w*aR.w)*sS; stretch = 1.15 + length(vel)*.035; alpha = .6*step(0., age)*step(-.2, pos.y);
            } else if(kind < 4.5){ // spray cloud: low and wide, plus mist torn off the top of the column
              float hi = step(.68, aR.z); float age = age0 - .3 - aR.x*1.5 - hi*(.8 + e*.5), L = 11.; float u = age/L;
              pos = c0 + rd*S*(2. + 6.*aR.w)*(.4 + sqrt(max(u, 0.))) + vec3(0., 1. + hi*(14. + 30.*aR.w)*S/1.7 + age*(.6 + aR.z)*sS, 0.) + Wd*age*1.5;
              size = S*(6. + 12.*sqrt(max(u, 0.)))*(1. - .4*hi); alpha = .24*step(0., age)*smoothstep(0., .08, u)*smoothstep(1., .35, u);
            } else if(kind < 5.5){ // spray riding the wave crest, concentrated toward the camera (it washes past the lens)
              float c = 32.*sqrt(S/1.7)*(1. + .12*e), R = c*age0; float A = 2.4*S/(1. + R/22.)*exp(-age0*.10);
              float ac = atan(cameraPosition.z - ev.y, cameraPosition.x - ev.x) + (aR.y - .5)*1.5; vec3 rc = vec3(cos(ac), 0., sin(ac));
              float L = .55 + .45*aR.x, la = fract(t/L + aR.z)*L; float up = (2.5 + 6.*aR.w)*sqrt(A/2.4);
              pos = c0 + rc*(R + (aR.w - .5)*4. + c*la*.3) + vec3(0., A*.85 + up*la - 4.9*la*la, 0.); vel = rc*c*.3 + vec3(0., up - 9.8*la, 0.);
              size = (.03 + .16*aR.w*aR.w)*(.6 + .4*A); stretch = 1.2 + length(vel)*.05;
              alpha = .85*smoothstep(.25, 1.1, A)*step(-.1, pos.y)*smoothstep(.1, .35, age0)*smoothstep(160., 90., R);
            } else if(kind < 6.5){ // fingers: long jets thrown up and out from the crown rim
              float age = age0 - aR.x*.3; vec3 v0 = rd*(3. + 5.*aR.w)*sS + vec3(0., (12. + 12.*aR.z)*sS*(1. + .2*e), 0.);
              pos = c0 + rd*S*(2.6 + 2.*aR.z) + v0*age + vec3(0., -4.9, 0.)*age*age + Wd*age*.5; vel = v0 + vec3(0., -9.8, 0.)*age;
              size = (.12 + .22*aR.w)*sS; stretch = 1.3 + length(vel)*.12; alpha = .65*step(0., age)*step(-.2, pos.y);
            } else { // pour-back: water falling out of the column in streaks
              float tr = e*.55 + 1. + aR.x*2.8, age = age0 - tr; float y0 = (8. + 42.*aR.z)*S/1.7*(1. + .25*e);
              vec3 v0 = rd*(.8 + 3.*aR.w)*sS + vec3(0., -1. - 2.*aR.w, 0.);
              pos = c0 + rd*S*(.8 + 2.*aR.w) + vec3(0., y0, 0.) + v0*age + vec3(0., -4.9, 0.)*age*age + Wd*age; vel = v0 + vec3(0., -9.8, 0.)*age;
              size = (.08 + .22*aR.w)*sS; stretch = 1.3 + length(vel)*.1; alpha = .55*step(0., age)*step(-.2, pos.y);
            }
          }
        } else if(kind < 8.5){ // spray round a dragon body crossing the surface
          vec4 cr = uCross[int(aD.x + .5)];
          if(cr.w > 0.){ float L = .7 + .6*aR.x, age = fract(t/L + aR.y)*L; float a = aR.z*6.2832; vec3 rd = vec3(cos(a), 0., sin(a));
            vec3 v0 = rd*(1. + 4.*aR.w)*(.6 + cr.w) + vec3(0., (2. + 7.*aR.w)*(.5 + cr.w), 0.);
            pos = vec3(cr.x, 0., cr.y) + rd*(cr.z + .4) + v0*age + vec3(0., -4.9, 0.)*age*age; vel = v0 + vec3(0., -9.8, 0.)*age;
            size = (.08 + .35*aR.w*aR.w)*(.7 + .5*cr.w); stretch = 1.4 + length(vel)*.15; alpha = .85*cr.w*step(-.1, pos.y)*smoothstep(L, L*.7, age); }
        } else if(kind < 9.5){ // rain splashes: tiny crowns on a 26 m tile that follows the camera (world-fixed positions)
          float Lt = 26., P = .3 + .3*aR.z, age = fract(t/P + aR.w)*P;
          vec2 b = aR.xy*Lt, q = cameraPosition.xz + (fract((b - cameraPosition.xz)/Lt) - .5)*Lt;
          float a = fract(aR.w*13.7)*6.2832; vec3 v0 = vec3(cos(a)*.5, 1.3 + aR.z*1.2, sin(a)*.5);
          pos = vec3(q.x, 0., q.y) + v0*age + vec3(0., -4.9, 0.)*age*age; vel = v0 + vec3(0., -9.8, 0.)*age;
          size = .035; stretch = 2.5; alpha = .75*uWx.x*step(0., pos.y)*step(cameraPosition.y, 30.);
        } else { // rain mist lifting off the lake
          float Lt = 170.; vec2 b = aR.xy*Lt, q = cameraPosition.xz + (fract((b + Wd.xz*t*1.5 - cameraPosition.xz)/Lt) - .5)*Lt;
          pos = vec3(q.x, 1.5 + 5.*aR.z + sin(t*.3 + aR.w*6.)*.8, q.y); size = 20. + 20.*aR.w; alpha = .09*uWx.x;
        }
        vK = kind; vA = alpha; vQ = position.xy; vWP = pos; vS = aR.z*7.1 + aR.w;
        vec4 mv = viewMatrix*vec4(pos, 1.);
        vec3 vv = mat3(viewMatrix)*vel; vec2 ax = length(vv.xy) > 1e-4 ? normalize(vv.xy) : vec2(0., 1.); if(kind > .5 && kind < 1.5 || kind > 3.5 && kind < 4.5 || kind > 9.5){ ax = vec2(0., 1.); stretch = 1.; }
        vec2 px = vec2(ax.y, -ax.x);
        float dcam = -mv.z; alpha *= smoothstep(1.5, 6., dcam);
        if(alpha < .003) size = 0.;
        mv.xy += px*position.x*size + ax*position.y*size*stretch;
        gl_Position = projectionMatrix*mv; }`,
    fragmentShader: /* glsl */`varying vec2 vQ; varying float vA; varying float vK; varying vec3 vWP; varying float vS;
      vec3 hue(float h){ return clamp(abs(fract(h + vec3(0., 2./3., 1./3.))*6. - 3.) - 1., 0., 1.); }
      void main(){ float r = length(vQ)*2.; if(r > 1.) discard;
        bool puff = (vK > .5 && vK < 1.5) || (vK > 3.5 && vK < 4.5) || vK > 9.5;
        float shape;
        if(puff){ float n = texture2D(uNoiseTex, vQ*.45 + vec2(vS, vS*.7) + uTime*.006).r*.65 + texture2D(uNoiseTex, vQ*1.3 + vec2(vS*.3, vS) - uTime*.01).a*.35; shape = smoothstep(1., .0, r)*smoothstep(.3, .8, n + (1. - r)*.3); }
        else shape = smoothstep(1., .2, r);
        float a = vA*shape; if(a < .004) discard;
        vec3 rd = normalize(vWP - cameraPosition); float cs = dot(rd, uSunDir);
        float phase = .55 + 1.6*pow(max(cs, 0.), 6.) + .25*max(-cs, 0.);
        vec3 col = uSunCol*phase*.30 + uSkyCol*.95;
        // rainbow: 40.6° (violet) .. 42.4° (red) from the antisolar point
        float ang = degrees(acos(clamp(dot(rd, -uSunDir), -1., 1.)));
        float x = (ang - 40.3)/2.4;
        vec3 bow = hue((1. - clamp(x, 0., 1.))*.78)*smoothstep(-.1, .12, x)*smoothstep(1.12, .9, x);
        col += bow*uSunCol*(puff ? (vK > 9.5 ? .0 : .55) : .06);
        col = kFog(col, vWP);
        gl_FragColor = vec4(col, a); }` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 6; K.scene.add(mesh); hideInRefl.push(mesh);
  return mesh;
}

// ---------------------------------------------------------------- travertine pools on the talus beside the main fall
function travertine(s, th0) {
  // Huanglong-style rimstone terraces: scalloped pools stepping down the talus into the lake;
  // a thin film of water slides over every outer lip as a wide translucent curtain.
  const tiers = [{ y: 6.2, rP: 4.2 }, { y: 4.4, rP: 5.0 }, { y: 2.7, rP: 4.6 }, { y: 1.15, rP: 5.6 }, { y: .25, rP: 3.6 }];
  const rockG = [], waterG = [], rnd = K.rng(919);
  const centres = [];
  tiers.forEach((tr, k) => {
    const a = th0 + Math.sin(k * 1.9) * .05, fr = W.spireR(s, tr.y, a);
    const R0 = fr + tr.rP * .75 + (k ? 0 : -.5);
    centres.push({ x: s.x + Math.cos(a) * R0, z: s.z + Math.sin(a) * R0, a });
  });
  tiers.forEach((tr, k) => {
    const { x: cx, z: cz, a } = centres[k], out = new V3(Math.cos(a), 0, Math.sin(a));
    const nextY = k < tiers.length - 1 ? tiers[k + 1].y : -1.2, drop = tr.y - nextY;
    const ph = rnd() * 6, rim = ang => tr.rP * (1 + .13 * Math.sin(ang * 3 + ph) + .07 * Math.sin(ang * 7 + 2 * ph) + .03 * Math.sin(ang * 17 + ph));
    // rock: lip -> bulging drapery wall -> down into the next pool / under the lake
    const NA = 160, prof = [[-.04, .02], [.04, .07], [.11, .09], [.18, .04], [.3, -.14], [.55, -drop * .3], [.95, -drop * .66], [1.45, -drop - .2], [1.6, -drop - 4]];
    const pos = [], uv = [], idx = [], P = prof.length;
    for (let i = 0; i <= NA; i++) { const ang = i / NA * TAU, rr0 = rim(ang);
      for (let j = 0; j < P; j++) { const drape = j >= 4 ? (.16 * Math.sin(ang * rr0 * 6.5 + ph) + .08 * Math.sin(ang * rr0 * 15 + 2.1 * ph) + .05 * Math.sin(ang * rr0 * 31)) * Math.min(1, (j - 3) / 3) : 0; const rr = rr0 + prof[j][0] + drape;
        pos.push(cx + Math.cos(ang) * rr, tr.y + prof[j][1], cz + Math.sin(ang) * rr); uv.push(i / NA, j / (P - 1)); } }
    for (let i = 0; i < NA; i++) for (let j = 0; j < P - 1; j++) { const a0 = i * P + j, b0 = a0 + P; idx.push(a0, a0 + 1, b0, b0, a0 + 1, b0 + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); rockG.push(g);
    // pool water: radial uv.x (0 centre .. 1 rim) for the shallow-edge colour
    const wg = new THREE.CircleGeometry(1, 64, 0, TAU).rotateX(-Math.PI / 2); const wp = wg.attributes.position, wl = new Float32Array(wp.count);
    for (let i = 0; i < wp.count; i++) { const x = wp.getX(i), z = wp.getZ(i), ang = Math.atan2(z, x), l = Math.hypot(x, z), rr = rim(ang) + .02;
      wp.setXYZ(i, cx + Math.cos(ang) * l * rr, tr.y + .035, cz + Math.sin(ang) * l * rr); wl[i] = l; }
    wg.setAttribute('aL', new THREE.BufferAttribute(wl, 1)); wg.deleteAttribute('uv'); wg.deleteAttribute('normal'); wg.computeVertexNormals(); waterG.push(wg);
    // the overflow film: rows go down the drop, columns run along the outer arc
    const arcs = [[-1.05 + rnd() * .3, -.15 - rnd() * .2], [.15 + rnd() * .2, 1.0 + rnd() * .3]];
    if (k === tiers.length - 1) arcs.splice(0, 2, [-1.2, 1.2]);
    for (const [a0, a1] of arcs) {
      const rows = [], N = 9, arc = (a1 - a0) * tr.rP;
      for (let j = 0; j <= N; j++) { const f = j / N, yy = tr.y + .1 - (drop + .4) * f;
        const dy = yy - tr.y; let wo = prof[0][0]; for (let q = 0; q < P - 1; q++) if (dy <= prof[q][1] && dy >= prof[q + 1][1]) { const ff = (dy - prof[q][1]) / (prof[q + 1][1] - prof[q][1]); wo = lerp(prof[q][0], prof[q + 1][0], ff); break; }
        if (dy > prof[0][1]) wo = .1;
        rows.push({ at: u => { const ang = a + a0 + (a1 - a0) * u, rr0 = rim(ang), d = j > 3 ? (.16 * Math.sin(ang * rr0 * 6.5 + ph) + .08 * Math.sin(ang * rr0 * 15 + 2.1 * ph)) : 0, rr = rr0 + Math.max(wo, .1) + d + .09; return new V3(cx + Math.cos(ang) * rr, yy, cz + Math.sin(ang) * rr); },
          nrm: u => { const ang = a + a0 + (a1 - a0) * u; return new V3(Math.cos(ang), .3, Math.sin(ang)).normalize(); }, tau: Math.sqrt(2 * Math.max(0, drop * f) / 9.81) * 2.5 + .2, s: drop * f, white: .08 + .4 * f * f, wM: arc, op: .6 }); }
      ribbon(rows, Math.max(6, Math.round(arc * 2)), .21 + k * .13 + a0);
      const am = a + (a0 + a1) * .5; EMIT.push({ p: new V3(cx + Math.cos(am) * (tr.rP + .9), Math.max(nextY, 0) + .15, cz + Math.sin(am) * (tr.rP + .9)), dir: [Math.cos(am), Math.sin(am)], w: arc * .8, power: .22, drops: 18 });
    }
  });
  const mat = K.mat({ color: 0xe8dcc0, roughness: .62, key: 'travertine', side: THREE.DoubleSide,
    frag: /* glsl */`float n1 = texture2D(uNoiseTex, vWPos.xz*.17 + vWPos.y*.05).r, n2 = texture2D(uNoiseTex, vec2(atan(vWPos.z, vWPos.x)*14., vWPos.y*.7)).a, n3 = texture2D(uNoiseTex, vWPos.xz*1.3 + vWPos.y*.6).a;
      float bands = .5 + .5*sin(vWPos.y*14. + n1*7.);
      float wall = smoothstep(.25, -.4, kN.y);
      vec3 cream = vec3(1.,.86,.62), ochre = vec3(.86,.58,.28), algae = vec3(.58,.55,.20);
      vec3 c = mix(cream, ochre, smoothstep(.35, .8, n1)*.6 + wall*.25);
      c = mix(c, algae, smoothstep(.6, .85, n2)*wall*.5);
      c *= .82 + .22*bands*wall + .14*n3;
      float wet = wall*.8 + smoothstep(.3, .0, vWPos.y - floor(vWPos.y))*0.;
      diffuseColor.rgb = c*(1. - wet*.32);
      roughnessFactor = mix(.8, .18, wet);
      normal = kBump(-vViewPosition, normal, bands*.5*wall + n2*.9 + n3*.6, .045);` });
  const rm = new THREE.Mesh(K.merge(rockG), mat); rm.castShadow = rm.receiveShadow = true; K.scene.add(rm);
  const wmat = K.mat({ color: 0x5fd8cc, roughness: .03, metalness: 0, envMapIntensity: 1.3, key: 'poolwater',
    frag: /* glsl */`vec2 g = texture2D(tRipP, vWPos.xz*.21 + uTime*vec2(.03,.017)).rg - .5; g += texture2D(tRipP, vWPos.xz*.6 - uTime*vec2(.05,.02)).rg - .5;
      normal = normalize(normal + (viewMatrix*vec4(g.x*.35, 0., g.y*.35, 0.)).xyz);
      float l = vL; float n = texture2D(uNoiseTex, vWPos.xz*.25).r;
      diffuseColor.rgb = mix(vec3(.03,.32,.38), vec3(.38,.74,.62), smoothstep(.4, 1., l + (n - .5)*.3));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.85,.85,.75), smoothstep(.93, 1., l)*.6);`,
    fragPars: 'uniform sampler2D tRipP; varying float vL;', vertPars: 'attribute float aL; varying float vL;', vert: 'vL = aL;', uniforms: { tRipP: { value: tRip } } });
 const wm = new THREE.Mesh(K.merge(waterG), wmat); wm.receiveShadow = true; K.scene.add(wm);
}

// ---------------------------------------------------------------- mossy boulders (stepped cascade)
function boulders(list) {
  const base = new THREE.IcosahedronGeometry(1, 3), p = base.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = .78 + .38 * K.noise3(x * 1.4 + 3, y * 1.4, z * 1.4) + .1 * K.noise3(x * 4, y * 4 + 9, z * 4); p.setXYZ(i, x * n, y * n * .72, z * n); }
  base.computeVertexNormals();
  const mat = K.mat({ color: 0x8d877a, roughness: .85, key: 'boulder',
    frag: /* glsl */`float n = texture2D(uNoiseTex, vWPos.xz*.31 + vWPos.y*.17).r, n2 = texture2D(uNoiseTex, vWPos.xy*.9 + vWPos.z*.3).a;
      diffuseColor.rgb *= .7 + .55*n2;
      float moss = smoothstep(.05, .55, kN.y + (n - .5)*.9);
      diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.16,.30,.07), vec3(.36,.46,.12), n2), moss);
      float wet = smoothstep(2.5, .0, vWPos.y - uWaterY); diffuseColor.rgb *= 1. - wet*.35; roughnessFactor = mix(roughnessFactor, .3, wet*(1.-moss));
      normal = kBump(-vViewPosition, normal, n2*1.4 + n, .06);`, fragPars: 'uniform float uWaterY;', uniforms: { uWaterY: { value: 0 } } });
  const m = new THREE.InstancedMesh(base, mat, list.length), o = new THREE.Object3D();
  list.forEach((b, i) => { o.position.copy(b.p); o.scale.set(b.s * b.sx, b.s, b.s * b.sz); o.rotation.set(b.rx, b.ry, b.rz); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  m.castShadow = m.receiveShadow = true; K.scene.add(m); return m;
}
function cascade(s, th, yTop, steps, seed) {
  const rnd = K.rng(seed), rocks = []; let y = yTop, a = th;
  for (let k = 0; k < steps; k++) {
    const drop = y / (steps - k) * (.8 + .4 * rnd()), y1 = Math.max(-.5, y - drop);
    const fr = W.spireR(s, Math.max(0, y), a) + 1.2, fr1 = W.spireR(s, Math.max(0, y1), a) + 1.2;
    const lipR = fr + 1.0, footR = Math.max(fr1, lipR + 1.2) + 1.0;
    const c = (r, yy, aa = a) => new V3(s.x + Math.cos(aa) * r, yy, s.z + Math.sin(aa) * r);
    const lip = c(lipR, y), wM = 3 + rnd() * 2.5 + k * .4, rows = [], N = 9;
    const tg = new V3(-Math.sin(a), 0, Math.cos(a)), out = new V3(Math.cos(a), 0, Math.sin(a));
    for (let j = 0; j <= N; j++) { const f = j / N, yy = y - (y - y1) * f, rr = lerp(lipR, footR, Math.sqrt(f)), cc = c(rr, yy);
      rows.push({ at: u => cc.clone().addScaledVector(tg, (u - .5) * wM * (1 + .3 * f)), nrm: () => out.clone().setY(.4).normalize(), tau: Math.sqrt(2 * (y - yy) / 9.81) + k * .6, s: (y - yy) + k * 4, white: .35 + .5 * f, wM: wM * (1 + .3 * f) }); }
    ribbon(rows, 8, seed * .1 + k * .17);
    // boulders framing the lip and the plunge pool
    for (let b = 0; b < 6; b++) { const side = b < 3 ? -1 : 1, off = (wM * .5 + .8 + rnd() * 1.5) * side, yb = b % 3 === 0 ? y - .4 : y1 + rnd() * 1.2;
      const rr = (b % 3 === 0 ? lipR - .6 : footR - .5 + rnd() * 1.5); const p = c(rr, yb).addScaledVector(tg, off);
      rocks.push({ p, s: 1.1 + rnd() * 1.8, sx: 1 + rnd() * .5, sz: 1 + rnd() * .5, rx: rnd() * 3, ry: rnd() * 6, rz: rnd() * 3 }); }
    rocks.push({ p: c(lipR - 1.2, y - 1.0), s: 1.8 + rnd(), sx: 1.6, sz: 1.2, rx: 0, ry: a, rz: 0 });
    EMIT.push({ p: c(footR + .5, Math.max(y1, 0) + .3), dir: [out.x, out.z], w: wM, power: .55, drops: 45, mist: y1 < .5 ? 26 : 6, mistSize: .5 });
    y = y1; a += (rnd() - .5) * .05;
    if (y <= -.4) break;
  }
  boulders(rocks);
  return c => c;
}

// ---------------------------------------------------------------- cave mouth behind the veil fall
function caveMouth(s, th, y0, y1, wM) {
  const NA = 24, NY = 16, pos = [], uv = [], idx = [];
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NA; i++) { const u = i / NA, v = j / NY, y = lerp(y0, y1, v), a = th + (u - .5) * wM / W.spireR(s, y, th);
    const r = W.spireR(s, Math.max(0, y), a) + 1.45; pos.push(s.x + Math.cos(a) * r, y, s.z + Math.sin(a) * r); uv.push(u, v); }
  for (let j = 0; j < NY; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + NA + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = K.shaderMat({ uniforms: {}, vertexShader: `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: /* glsl */`varying vec2 vUv; varying vec3 vW;
      void main(){ vec2 p = vUv*2. - 1.; float n = texture2D(uNoiseTex, vUv*vec2(1.3, 2.1)).r, n2 = texture2D(uNoiseTex, vUv*vec2(4., 6.) + .3).a;
        // arched mouth: rectangle below, ellipse above, ragged rim
        float d = p.y < .1 ? abs(p.x) : length(vec2(p.x, (p.y - .1)/.95));
        float rim = .82 + (n - .5)*.35 + (n2 - .5)*.12;
        if(d > rim || p.y < -.98) discard;
        float k = smoothstep(rim, rim - .45, d);
        vec3 col = mix(vec3(.10,.10,.085), vec3(.012,.018,.016), k) + vec3(.02,.05,.03)*n2*(1. - k);
        col *= 1. + .5*smoothstep(-.6, -1., p.y);        // wet floor catches a little light
        gl_FragColor = vec4(kFog(col, vW), 1.); }` });
  const mesh = new THREE.Mesh(g, m); K.scene.add(mesh); return mesh;
}

// ---------------------------------------------------------------- life on the water
let leaves, lilies, lotus, koi, boats = [], lanterns, flies, flyWings;
const leafData = [], koiData = [], lanternData = [], flyData = [];
let lanternSpawn, lanternDir, koiC;
function life() {
  const rnd = K.rng(5150), o = new THREE.Object3D();
  // ---- fallen maple leaves: near pillar feet and banks
  const leafGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const leafMat = K.mat({ roughness: .55, side: THREE.DoubleSide, key: 'leaf', alphaTest: .5,
    frag: /* glsl */`vec2 q = vOPos.xz*2.; float a = atan(q.x, -q.y), r = length(q);
      float lobes = .55 + .45*pow(abs(cos(a*2.5)), 1.6); float stem = step(abs(q.x), .04)*step(0., q.y)*step(q.y, .9);
      if(r > lobes*.92 && stem < .5) discard;
      float vein = smoothstep(.06, .0, abs(fract(a*2.5/3.1416 + .5) - .5)*r*3.);
      diffuseColor.rgb *= .85 + .3*vein; diffuseColor.rgb *= .8 + .4*texture2D(uNoiseTex, vOPos.xz*.7 + vWPos.xz*.1).a;` });
  const NL = 600; leaves = new THREE.InstancedMesh(leafGeo, leafMat, NL); leaves.receiveShadow = true;
  const cols = [[.75, .12, .04], [.85, .30, .05], [.92, .55, .08], [.62, .08, .05], [.80, .42, .10]], col = new THREE.Color();
  let n = 0, guard = 0;
  while (n < NL && guard++ < 20000) {
    const x = -200 + rnd() * 400, z = -120 + rnd() * 380, pd = pillarDist(x, z), d = water.depthAt(x, z);
    if (d < .15 || pd < .8 || blocked(x, z, .3)) continue;
    const want = Math.exp(-pd / 7) + (d < 2 ? .7 : 0);
    if (rnd() > want) continue;
    leafData.push({ x, z, a: rnd() * TAU, s: .14 + rnd() * .12, ph: rnd() * TAU, sp: .03 + rnd() * .06 });
    const c = cols[(rnd() * cols.length) | 0]; col.setRGB(c[0], c[1], c[2]); leaves.setColorAt(n, col); n++;
  }
  for (let i = 0; i < 70 && n < NL; i++) { const a = rnd() * TAU, r = 3 + rnd() * 16, x = -18 + Math.cos(a) * r, z = 138 + Math.sin(a) * r * .8;
    leafData.push({ x, z, a: rnd() * TAU, s: .12 + rnd() * .1, ph: rnd() * TAU, sp: .03 + rnd() * .05 });
    if (rnd() < .45) col.setRGB(.95, .55, .70); else { const c = cols[(rnd() * cols.length) | 0]; col.setRGB(c[0], c[1], c[2]); } leaves.setColorAt(n, col); n++; }
  leaves.count = n; K.scene.add(leaves); hideInRefl.push(leaves);
  // ---- lotus pads + flowers in sheltered water at pillar feet (lee side, away from the falls)
  const padGeo = new THREE.CircleGeometry(.5, 24).rotateX(-Math.PI / 2);
  const padMat = K.mat({ color: 0x3f7a2a, roughness: .45, key: 'lilypad',
    frag: /* glsl */`vec2 q = vOPos.xz; float a = atan(q.y, q.x); if(a > -.18 && a < .18 && length(q) > .03) discard;
      float r = length(q)*2.; float vein = smoothstep(.08, .0, abs(fract(a*7./3.1416) - .5))*smoothstep(.1,.5,r);
      float n = texture2D(uNoiseTex, vWPos.xz*.9).a;
      diffuseColor.rgb = mix(vec3(.06,.17,.04), vec3(.20,.34,.07), n)*(1. + .35*vein); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.55,.30,.12), smoothstep(.92,1.,r)*.6);
      roughnessFactor = .35 + .3*n;` });
  const pads = [], flowers = [];
  const clusterAt = (cx, cz, R, np, nf) => { for (let i = 0; i < np; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * R, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (pillarDist(x, z) < .8 || water.depthAt(x, z) < .2 || blocked(x, z, 1.2)) continue; pads.push({ x, z, s: .9 + rnd() * 1.4, a: rnd() * TAU, ph: rnd() * TAU }); if (flowers.length < 60 && i < nf) flowers.push({ x: x + .2, z: z + .1, s: .7 + rnd() * .5, a: rnd() * TAU, ph: rnd() * TAU }); } };
  const isle = W.isle, gate = W.gate, wR = W.wallR, wL = W.wallL;
  for (const [s, a, R] of [[isle, 2.3, 9], [isle, -.6, 6], [gate, -1.2, 10], [wR, 2.2, 8], [wR, 1.4, 7], [wL, .2, 8], [W.temple, 1.4, 9], [W.temple, .4, 7]]) {
    const r0 = W.spireR(s, 0, a) + R * .6 + 1, p = findWater(s.x + Math.cos(a) * r0, s.z + Math.sin(a) * r0, .3, 6, 1.0, 20);
    clusterAt(p.x, p.z, R, Math.round(R * 4.5), 6);
  }
  // the opening shot's foreground (camera 1.5-3 m over the water at (-22, 150) looking north)
  clusterAt(-17.5, 141, 5.5, 30, 14); clusterAt(-26, 136, 4, 14, 5); clusterAt(-12, 145, 3, 9, 4);
  lilies = new THREE.InstancedMesh(padGeo, padMat, pads.length); lilies.receiveShadow = true;
  pads.forEach((p, i) => { o.position.set(p.x, .025, p.z); o.rotation.set(0, p.a, 0); o.scale.setScalar(p.s); o.updateMatrix(); lilies.setMatrixAt(i, o.matrix); });
  lilies.userData.pads = pads; K.scene.add(lilies); hideInRefl.push(lilies);
  // lotus flower: two rings of cupped petals
  const petals = [];
  for (let ring = 0; ring < 3; ring++) { const nP = [6, 8, 10][ring]; for (let i = 0; i < nP; i++) { const a = i / nP * TAU + ring * .4; const pg = new THREE.SphereGeometry(.5, 8, 6, 0, TAU, 0, Math.PI * .5);
    pg.scale(.10, .22 - ring * .02, .05); pg.rotateX(-.25 - ring * .32); pg.translate(0, .03, .03 + ring * .02); pg.rotateY(-a + Math.PI / 2); petals.push(pg); } }
  const cg = new THREE.CylinderGeometry(.035, .03, .04, 10).translate(0, .05, 0); petals.push(cg);
  const fGeo = K.merge(petals.map(g => g.toNonIndexed ? g : g)); fGeo.computeVertexNormals();
  const fMat = K.mat({ color: 0xf2a0c0, roughness: .5, side: THREE.DoubleSide, key: 'lotus',
    frag: /* glsl */`float h = smoothstep(.0, .09, vOPos.y); float rr = length(vOPos.xz);
      diffuseColor.rgb = mix(vec3(1.,.90,.90), vec3(.93,.30,.55), h); if(rr < .045 && vOPos.y > .03) diffuseColor.rgb = vec3(.95,.78,.2);
      totalEmissiveRadiance += diffuseColor.rgb*kTrans(kN, kV)*uSunCol*.08;` });
  lotus = new THREE.InstancedMesh(fGeo, fMat, flowers.length); lotus.castShadow = true;
  flowers.forEach((p, i) => { o.position.set(p.x, .03, p.z); o.rotation.set(0, p.a, 0); o.scale.setScalar(p.s * 2.4); o.updateMatrix(); lotus.setMatrixAt(i, o.matrix); });
  K.scene.add(lotus);
  // ---- jetty bay: the lakeside pavilion site
  const shore = W.sites.shore;
  koiC = findWater(shoreW(-12, 7).x, shoreW(-12, 7).z, 1.1, 2.6, 2.2, 70);
  // ---- koi under the surface
  const kb = new THREE.SphereGeometry(.5, 14, 10); kb.scale(.16, .10, .62);
  const tail = new THREE.PlaneGeometry(.26, .22).rotateX(-Math.PI / 2).translate(0, 0, -.38);
  const fin = new THREE.PlaneGeometry(.22, .08).rotateX(-Math.PI / 2).translate(0, -.01, .06);
  const kGeo = K.merge([kb.toNonIndexed(), tail.toNonIndexed(), fin.toNonIndexed()]); kGeo.computeVertexNormals();
  const kMat = K.mat({ roughness: .35, side: THREE.DoubleSide, key: 'koi',
    frag: /* glsl */`float n = texture2D(uNoiseTex, vOPos.xz*2.1 + vec2(vWPos.x*.0, 0.) + diffuseColor.r*.37).r;
      vec3 base = diffuseColor.rgb; diffuseColor.rgb = mix(base, vec3(.95,.93,.88), smoothstep(.48,.56, n)*step(.5, base.g + .3));
      if(vOPos.z < -.3) diffuseColor.rgb *= .9;
      // the koi are drawn flattened just under the lake's depth (see update): they carry their own 'seen through 30 cm of water' look
      float wob = texture2D(uNoiseTex, vWPos.xz*.7 + uTime*.05).r;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.05,.42,.42), .32 + .1*wob); roughnessFactor = 1.;
      totalEmissiveRadiance += diffuseColor.rgb*.12;` });
  const NK = 11; koi = new THREE.InstancedMesh(kGeo, kMat, NK);
  const kc = [[.95, .35, .05], [.95, .55, .12], [.92, .90, .85], [.85, .20, .05], [.98, .70, .25]];
  for (let i = 0; i < NK; i++) { const c = kc[i % kc.length]; col.setRGB(c[0], c[1], c[2]); koi.setColorAt(i, col);
    const op = i >= NK - 2;   // the last two: a pair gliding through the opening's foreground
    koiData.push({ r: op ? 3.5 : 2 + rnd() * 5, w: op ? .16 : (.08 + rnd() * .12) * (rnd() < .5 ? -1 : 1), ph: op ? i * .5 : rnd() * TAU, d: .22 + rnd() * .3, s: op ? 1.2 : .8 + rnd() * .6,
      ox: op ? -16 - koiC.x : (rnd() - .5) * 5, oz: op ? 141 - koiC.z : (rnd() - .5) * 5 }); }
  K.scene.add(koi);
  // ---- moored sampans with a red lantern
  const wood = K.mat({ color: 0x6e3c1a, roughness: .7, side: THREE.DoubleSide, key: 'sampanwood',
    frag: /* glsl */`float g = texture2D(uNoiseTex, vec2(vOPos.x*.05, vOPos.y*3. + vOPos.z*3.)).a; float pl = smoothstep(.0,.05, abs(fract(vOPos.y*7.) - .5));
      diffuseColor.rgb *= (.65 + .6*g)*(.75 + .25*pl); float wl = smoothstep(.12, -.02, vWPos.y); diffuseColor.rgb *= 1. - wl*.45;` });
  const weave = K.mat({ color: 0x5c4524, roughness: .9, side: THREE.DoubleSide, key: 'sampanweave',
    frag: /* glsl */`vec2 q = vec2(vOPos.x*12., atan(vOPos.y, vOPos.z)*14.); float w = step(.5, fract(q.x))*step(.5, fract(q.y)) + step(fract(q.x), .5)*step(fract(q.y), .5);
      diffuseColor.rgb *= .6 + .35*w + .25*texture2D(uNoiseTex, q*.05).a; normal = kBump(-vViewPosition, normal, w, .01);` });
  const lantM = K.mat({ color: 0xd8301c, roughness: .6, emissive: 0xff4a1a, emissiveIntensity: 1.6, key: 'sampanlantern',
    frag: `float r = fract(vOPos.y*9.); diffuseColor.rgb *= .8 + .2*step(.15, r); totalEmissiveRadiance *= .55 + .45*step(.15, r);` });
  const hull = sampanHull(), canopy = new THREE.CylinderGeometry(.78, .78, 2.3, 18, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2).translate(.4, .32, 0);
  canopy.rotateY(0);
  const pole = new THREE.CylinderGeometry(.035, .035, 1.5, 6).translate(0, .75, 0).rotateZ(.25).translate(-2.5, .3, 0);
  const lanternG = new THREE.SphereGeometry(.27, 14, 10).scale(1, 1.3, 1).translate(-2.88, 1.62, 0);
  for (let b = 0; b < 2; b++) {
    const p = shoreW(b ? -15.5 : -10.5, b ? -2.7 : 2.6), side = shoreW(0, b ? -1 : 1).sub(shoreW(0, 0)).normalize();
    for (let k = 0; k < 20 && (blocked(p.x, p.z, .9) || blocked(p.x + Math.cos(SHORE_RY) * 3, p.z - Math.sin(SHORE_RY) * 3, .9) || blocked(p.x - Math.cos(SHORE_RY) * 3, p.z + Math.sin(SHORE_RY) * 3, .9)); k++) p.addScaledVector(side, .4);
    const g = new THREE.Group(); g.add(new THREE.Mesh(hull, wood), new THREE.Mesh(canopy, weave), new THREE.Mesh(pole, wood), new THREE.Mesh(lanternG, lantM));
    g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    g.position.copy(p); g.userData = { y0: 0, yaw: SHORE_RY + (b ? Math.PI + .06 : -.05), ph: b * 2.1 };
    K.scene.add(g); boats.push(g);
  }
  // ---- floating lanterns / flower offerings drifting out from the pavilion
  const lpet = []; for (let i = 0; i < 8; i++) { const pg = new THREE.SphereGeometry(.5, 6, 4, 0, TAU, 0, Math.PI * .5); pg.scale(.09, .16, .05); pg.rotateX(-.55); pg.translate(0, .02, .07); pg.rotateY(i / 8 * TAU); lpet.push(pg.toNonIndexed()); }
  lpet.push(new THREE.CylinderGeometry(.05, .06, .09, 10).translate(0, .05, 0).toNonIndexed()); lpet.push(new THREE.CircleGeometry(.24, 12).rotateX(-Math.PI / 2).translate(0, .01, 0).toNonIndexed());
  const lg = K.merge(lpet); lg.computeVertexNormals();
  const lmat = K.mat({ color: 0xffd9c0, roughness: .6, side: THREE.DoubleSide, key: 'floatlantern', emissive: 0xffa040, emissiveIntensity: 1,
    frag: /* glsl */`float h = smoothstep(.0, .14, vOPos.y); diffuseColor.rgb = mix(vec3(.25,.45,.15), vec3(1.,.72,.78), step(.012, vOPos.y));
      float core = smoothstep(.12, .0, length(vOPos.xz))*step(.03, vOPos.y);
      totalEmissiveRadiance = vec3(1.,.55,.2)*(core*5. + h*.6*step(.012, vOPos.y));` });
  lanterns = new THREE.InstancedMesh(lg, lmat, 14);
  lanternSpawn = shoreW(-20.5, 0);
  lanternDir = shoreW(-21.5, 0).sub(lanternSpawn).normalize().lerp(new V3(-14 - lanternSpawn.x, 0, 96 - lanternSpawn.z).normalize(), .35).normalize();
  for (let i = 0; i < 14; i++) lanternData.push({ ph: i / 14 + rnd() * .03, lat: (rnd() - .5) * 2, sp: .9 + rnd() * .3, a: rnd() * TAU, s: 1.1 + rnd() * .4 });
  K.scene.add(lanterns); hideInRefl.push(lanterns);
  // ---- dragonflies over the lily pads
  const body = new THREE.CylinderGeometry(.008, .005, .11, 5).rotateX(Math.PI / 2).toNonIndexed();
  const head = new THREE.SphereGeometry(.014, 6, 4).translate(0, 0, .058).toNonIndexed();
  const fl = K.merge([body, head]); fl.computeVertexNormals();
  flies = new THREE.InstancedMesh(fl, K.mat({ color: 0x1f8fa0, roughness: .3, metalness: .5, key: 'dragonfly' }), 8);
  const wg = []; for (const [z, sx] of [[.025, 1], [.025, -1], [.0, 1], [.0, -1]]) wg.push(new THREE.PlaneGeometry(.075, .018).rotateX(-Math.PI / 2).translate(sx * .04, .004, z).toNonIndexed());
  flyWings = new THREE.InstancedMesh(K.merge(wg), K.mat({ color: 0xd8eef0, roughness: .2, transparent: true, opacity: .45, side: THREE.DoubleSide, depthWrite: false, key: 'dfwing' }), 8);
  for (let i = 0; i < 8; i++) { const p = i < 3 ? { x: -17 + i * 2, z: 141 - i } : pads[(rnd() * pads.length) | 0] || { x: koiC.x, z: koiC.z }; flyData.push({ x: p.x, z: p.z, ph: rnd() * 100, r: 1.5 + rnd() * 3, h: .5 + rnd() * .8 }); }
  K.scene.add(flies, flyWings);
}
function sampanHull() {
  const L = 6.4, B = 1.35, NL = 28, NS = 12, pos = [], idx = [];
  for (let i = 0; i <= NL; i++) { const u = i / NL * 2 - 1, x = u * L / 2, w = B / 2 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.4)), .55) + .02, d = .38 * (1 - Math.pow(Math.abs(u), 5)) + .02, gH = .30 + .55 * Math.pow(Math.abs(u), 3.2);
    for (let j = 0; j <= NS; j++) { const a = j / NS * Math.PI, z = -Math.cos(a) * w, y = gH - (gH + d) * Math.pow(Math.sin(a), .6); pos.push(x, y, z); } }
  for (let i = 0; i < NL; i++) for (let j = 0; j < NS; j++) { const a = i * (NS + 1) + j, b = a + NS + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const deck = new THREE.PlaneGeometry(4.6, .95).rotateX(-Math.PI / 2).translate(0, .08, 0);
  const g2 = K.merge([g.toNonIndexed(), deck.toNonIndexed()]); g2.computeVertexNormals(); return g2;
}

// ---------------------------------------------------------------- light reflected off the water onto rock feet (and a GLSL hook for others)
// K.water.glslLight: `float kWaterLight(vec3 wp, vec3 n)` -> 0..~1.5 dancing light-ripple intensity at a surface point above the lake.
// Add `albedo * kWaterLight(vWPos, kN) * uSunCol * 0.25` to totalEmissiveRadiance (needs uniform tWaterCaus = K.water.lightUniforms.tWaterCaus).
water.glslLight = /* glsl */`
uniform sampler2D tWaterCaus;
float kWaterLight(vec3 wp, vec3 n){
  float h = wp.y; if(h < 0. || h > 26.) return 0.;
  vec3 rl = reflect(-uSunDir, vec3(0., 1., 0.)); rl.y = abs(rl.y); // sunlight bounced up off the lake
  float facing = max(dot(n, -normalize(vec3(rl.x, rl.y, rl.z))), 0.)*.6 + max(-n.y, 0.)*.8 + .15;
  float hz = (wp.x + wp.z)*.7071;
  float c1 = texture2D(tWaterCaus, vec2(hz*.018 + uTime*.021, wp.y*.11 - uTime*.017)).r, c2 = texture2D(tWaterCaus, vec2(hz*.013 - uTime*.016, wp.y*.085 + uTime*.012)).g;
  float c = pow((c1 + c2)*.5, 2.)*2.2;
  return c*facing*exp(-h*.16)*smoothstep(0., .6, h); }`;
function lightBands() {
  const near = W.spires.filter(s => Math.hypot(s.x + 14, s.z - 96) < 380 && s.h > 15);
  const geos = [];
  for (const s of near) { const NA = 160, NY = 9, H = Math.min(14, s.h * .5), pos = [], idx = [];
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NA; i++) { const th = i / NA * TAU, y = .05 + H * Math.pow(j / NY, 1.4), r = W.spireR(s, y, th) + .12; pos.push(s.x + Math.cos(th) * r, y, s.z + Math.sin(th) * r); }
    for (let j = 0; j < NY; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + NA + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); geos.push(g); }
  const m = K.shaderMat({ uniforms: { tWaterCaus: { value: tCaus } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vW; varying vec3 vN; void main(){ vN = normal; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: water.glslLight + /* glsl */`varying vec3 vW; varying vec3 vN;
      void main(){ vec3 n = normalize(vN); float l = kWaterLight(vW, n); float fa = kFogAmt(vW);
        gl_FragColor = vec4(uSunCol*vec3(.85,1.,.95)*l*.07*(1. - fa), 1.); }` });
  const mesh = new THREE.Mesh(K.merge(geos), m); mesh.renderOrder = 1; K.scene.add(mesh); hideInRefl.push(mesh);
  water.lightUniforms = { tWaterCaus: { value: tCaus } };
}

// ---------------------------------------------------------------- module
const IMPACTS = [];
K.reg('water', {
  init() {
    // the terrain blockout carries a placeholder lake plane (colour 0x1f6f78) that is being removed; hide it if it is still there
    K.scene.traverse(o => { if (o.isMesh && o !== lakeA && o.material && o.material.color && o.material.color.getHex && o.material.color.getHex() === 0x1f6f78 && o.geometry && o.geometry.type === 'PlaneGeometry') o.visible = false; });
    findShore();
    bakeTextures();
    const mapTex = bakeMap();
    buildLake(mapTex);
    fallMaterial();
    const T = W.temple, site = W.sites.falls;
    // 1. the main fall: from the cleft on Temple Peak's SW face, 72 m, breaks on the ledges, fans out over the talus
    const thM = Math.atan2(site.z - T.z, site.x - T.x);
    const main = pillarFall({ s: T, th: thM, y0: site.y, v0: 1.1, w0: 5, w1: 16, fan: 2.6, seed: .11, nc: 18, slide: 8 });
    this.main = main;
    for (const im of main.impacts) { const p = new V3(T.x + Math.cos(thM) * (im.r + .4), im.y + .3, T.z + Math.sin(thM) * (im.r + .4));
      EMIT.push({ p, dir: [Math.cos(thM), Math.sin(thM)], w: 4 + im.y * .03, power: Math.min(1.3, im.v / 9), drops: 260 }); }
    { const f = main.foot, d = [Math.cos(thM), Math.sin(thM)];
      EMIT.push({ p: f.clone().setY(.2), dir: d, w: main.wFoot, power: 1.0, drops: 900, mist: 120, mistSize: 1.0 });
      IMPACTS.push([f.x + d[0] * 2.5, f.z + d[1] * 2.5, main.wFoot * .55, 1]); }
    // 2. the broad veil over a cave mouth on wallR (facing the key camera / the lake)
    const wR = W.wallR, thV = Math.atan2(96 - wR.z, -14 - wR.x) + .1;
    const veil = pillarFall({ s: wR, th: thV, y0: 25, v0: 4.2, w0: 14, w1: 18, fan: 1.2, seed: .53, nc: 24, gap: 1.6, slide: 6, maxWhite: .45, op: .62 });
    caveMouth(wR, thV, 1.5, 17, 10);
    { const f = veil.foot, d = [Math.cos(thV), Math.sin(thV)];
      EMIT.push({ p: f.clone().setY(.2), dir: d, w: veil.wFoot, power: .7, drops: 380, mist: 90, mistSize: .75 }); IMPACTS.push([f.x + d[0] * 2, f.z + d[1] * 2, veil.wFoot * .45, .85]); }
    // 3. stepped cascade through mossy boulders down wallL's talus into the lake
    const wL = W.wallL, thC = Math.atan2(184 - wL.z, -58 - wL.x) + .32;
    cascade(wL, thC, 26, 6, 31);
    { const r0 = W.spireR(wL, 0, thC) + 4; IMPACTS.push([wL.x + Math.cos(thC) * r0, wL.z + Math.sin(thC) * r0, 4, .6]); }
    // 4. a thin thread from high on 'shelf', 5. a far ribbon on a background pillar
    const sh = W.shelf, thS = Math.atan2(184 - sh.z, -58 - sh.x);
    const thin = pillarFall({ s: sh, th: thS, y0: 88, v0: 1.6, w0: 2.2, w1: 7, fan: 2, seed: .77, nc: 8, layers: 1, step: 1.2, op: .8, maxWhite: .45 });
    { const f = thin.foot, d = [Math.cos(thS), Math.sin(thS)]; EMIT.push({ p: f.clone().setY(.2), dir: d, w: 4, power: .55, drops: 120, mist: 40, mistSize: .6 }); IMPACTS.push([f.x + d[0] * 1.5, f.z + d[1] * 1.5, 3, .7]); }
    for (const im of thin.impacts) EMIT.push({ p: new V3(sh.x + Math.cos(thS) * (im.r + .4), im.y, sh.z + Math.sin(thS) * (im.r + .4)), dir: [Math.cos(thS), Math.sin(thS)], w: 2, power: .7, drops: 60 });
    let far = null, best = 1e9; const kd = new V3(-4 + 58, 86 - 66.4, 60 - 184).normalize();
    for (const s of W.spires) { if (s.name[0] !== 'p') continue; const v = new V3(s.x + 58, s.h * .5 - 66, s.z - 184), d = v.length(); if (d < 350 || d > 1100) continue; v.normalize(); const sc = (1 - v.dot(kd)) * 10 + Math.abs(d - 600) / 600 + (v.x < 0 ? 1 : 0); if (sc < best) { best = sc; far = s; } }
    if (far) { const thF = Math.atan2(184 - far.z, -58 - far.x); const ff = pillarFall({ s: far, th: thF, y0: far.h * .72, v0: 2, w0: 3, w1: 10, fan: 1.6, seed: .91, nc: 8, layers: 1, step: 2.5, op: .75 });
      EMIT.push({ p: ff.foot.clone().setY(.2), dir: [Math.cos(thF), Math.sin(thF)], w: 9, power: .8, mist: 30, mistSize: 1.5 }); this.far = far.name; }
    // travertine terraces on Temple Peak's talus beside the main fall
    travertine(T, thM - .36);
    for (let i = 0; i < IMPACTS.length && i < 6; i++) lakeMatB.uniforms.uImp.value[i].fromArray(IMPACTS[i]);
    particles();
    buildSheets();
    buildRockProxy();
    lightBands();
    life();
    hideInRefl.push(koi);
  },
  update(F) {
    frameNo++;
    const t = F.t, u = lakeMatB.uniforms;
    u.uSkyTop.value.copy(K.env.skyTop); u.uSkyHor.value.copy(K.env.skyHorizon);
    // splash events -> 4 slots (most recent active ones)
    let k = 0;
    for (let i = water.events.length - 1; i >= 0 && k < 4; i--) { const e = water.events[i], m = evMeta(e), age = t - e.t0; if (age < -m.pre - .01 || age > 45) continue;
      EVU[k].set(e.x, e.z, e.t0, e.size || 1); EVK[k].set(m.enter, m.pre, m.boilEnd, 0); k++; }
    for (; k < 4; k++) { EVU[k].set(0, 0, 0, 0); EVK[k].set(0, 0, -1e4, 0); }
    WX.set(K.env.rain || 0, t < 2.4 ? .92 * (1 - smooth(1.1, 2.2, t)) : 0, 0, 0);
    for (const sh of sheets) sh.visible = EVU[sh.userData.slot].w > 0 && t - EVU[sh.userData.slot].z > -.1 && t - EVU[sh.userData.slot].z < 7;
    const o = this._o || (this._o = new THREE.Object3D());
    // leaves drift with the wind, bob and turn
    const wd = K.env.windDir;
    for (let i = 0; i < leaves.count; i++) { const L = leafData[i], dx = wd.x * L.sp * t + Math.sin(t * .13 + L.ph) * .6, dz = wd.y * L.sp * t + Math.cos(t * .11 + L.ph) * .6;
      o.position.set(L.x + dx, .02 + .015 * Math.sin(t * 1.3 + L.ph), L.z + dz); o.rotation.set(.06 * Math.sin(t * 1.1 + L.ph), L.a + t * .05 * Math.sin(L.ph), .06 * Math.cos(t * .9 + L.ph)); o.scale.setScalar(L.s * 2); o.updateMatrix(); leaves.setMatrixAt(i, o.matrix); }
    leaves.instanceMatrix.needsUpdate = true;
    // koi cruise in loose loops under the jetty
    for (let i = 0; i < koiData.length; i++) { const q = koiData[i], a = q.ph + q.w * t + .3 * Math.sin(t * .21 + q.ph);
      const x = koiC.x + q.ox + Math.cos(a) * q.r, z = koiC.z + q.oz + Math.sin(a) * q.r * .7, dx = -Math.sin(a) * q.r * Math.sign(q.w), dz = Math.cos(a) * q.r * .7 * Math.sign(q.w);
      o.position.set(x, .012, z); o.rotation.set(0, Math.atan2(dx, dz) + .25 * Math.sin(t * 5 * q.s + q.ph), 0); o.scale.set(q.s, .05, q.s); o.updateMatrix(); koi.setMatrixAt(i, o.matrix); }
    koi.instanceMatrix.needsUpdate = true;
    // sampans bob on the swell
    for (const b of boats) { const d = b.userData; b.position.y = .04 * Math.sin(t * .9 + d.ph) - .02; b.rotation.set(.025 * Math.sin(t * .7 + d.ph), d.yaw + .03 * Math.sin(t * .13 + d.ph), .04 * Math.sin(t * 1.1 + d.ph * 1.3)); }
    // floating lanterns: born at the pavilion, drift out over 180 s
    for (let i = 0; i < lanternData.length; i++) { const L = lanternData[i], P = 180, age = ((t / P + L.ph) % 1) * P, d = age * .22 * L.sp;
      const side = new V3(-lanternDir.z, 0, lanternDir.x);
      const x = lanternSpawn.x + lanternDir.x * d + side.x * (L.lat * (2 + d * .25) + Math.sin(age * .05 + L.a) * 1.5), z = lanternSpawn.z + lanternDir.z * d + side.z * (L.lat * (2 + d * .25) + Math.sin(age * .05 + L.a) * 1.5);
      const vis = smooth(0, 4, age) * (1 - smooth(P - 10, P, age));
      o.position.set(x, .01 + .02 * Math.sin(t * 1.4 + L.a), z); o.rotation.set(0, L.a + age * .02, 0); o.scale.setScalar(L.s * vis + 1e-4); o.updateMatrix(); lanterns.setMatrixAt(i, o.matrix); }
    lanterns.instanceMatrix.needsUpdate = true;
    // dragonflies dart and hover
    for (let i = 0; i < flyData.length; i++) { const f = flyData[i], tt = t + f.ph, seg = Math.floor(tt / 1.7), fr = smooth(.0, .35, tt / 1.7 - seg);
      const p0x = (K.hash(seg, i) - .5) * 2 * f.r, p0z = (K.hash(seg, i + 50) - .5) * 2 * f.r, p1x = (K.hash(seg + 1, i) - .5) * 2 * f.r, p1z = (K.hash(seg + 1, i + 50) - .5) * 2 * f.r;
      const x = f.x + lerp(p0x, p1x, fr), z = f.z + lerp(p0z, p1z, fr), y = f.h + .15 * Math.sin(tt * 2.3);
      o.position.set(x, y, z); o.rotation.set(0, Math.atan2(p1x - p0x, p1z - p0z), 0); o.scale.setScalar(1); o.updateMatrix(); flies.setMatrixAt(i, o.matrix);
      o.scale.set(1, 1 + .0, 1); o.rotation.z = .5 * Math.sin(t * 90 + i); o.updateMatrix(); flyWings.setMatrixAt(i, o.matrix); }
    flies.instanceMatrix.needsUpdate = true; flyWings.instanceMatrix.needsUpdate = true;
  }
});
