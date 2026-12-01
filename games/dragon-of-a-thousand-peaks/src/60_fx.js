// ============================================================================
// 60_fx — the fight: fire, golden lightning, the clash, the plunge, the storm collision, storm lightning,
// the sun shower and its rainbow, and the four point lights. Everything is a closed-form function of film time.
//
//   beams     two ray-marched volumes bent along a quadratic Bezier from the jaws (mouth.dir) to the aim:
//             the red loong's fire (white-gold core, rolling orange body, crimson tongues, smoke) and the
//             golden loong's torrent of light (blinding core, ionised mist, filaments)
//   balls     ray-marched spheres: the clash plasma (fire one side, lightning the other, rotating shells),
//             the detonation fireball; analytic shock shells
//   bolts     CPU-built fractal polylines -> one instanced ribbon buffer (breath arcs, clash arcs to the bodies,
//             storm lightning, the forked bolts of the collision), each with glow and after-image decay
//   glints    GPU particles (additive): sparks, star motes, spark rain, embers, droplets with rainbow glints
//   soft      GPU sprites (premultiplied, lit): smoke, steam, mist curtains, falling water sheets, spray, vapour ring
//   water     light under the surface while they fight below
//   rain      streaks at several depths, far veils, splashes / drips / warm-stone mist on a baked top-down
//             height map of the set, and a physically placed primary + secondary rainbow
//   lights    K.lights.pt[0..3]: fire, gold breath, clash / glow / impact, lightning
//
// Exports K.fx = { flash 0..1 (lightning this frame), bolt:{pos, amt}, heat:[{pos, r, amt}] (hot air, for a post shimmer),
//                 rainbow 0..1, height:{tex, box} (top-down height map of the set), addGlow(), parts, off (debug: { beams: 1, ... }) }.
// No depth texture exists in the main pass, so nothing here is soft-clipped against the scene: volumes are depth-tested hulls,
// sprites fade near the lens, and light under the lake is drawn as shallow domes that ride just above the water.
// ============================================================================
const V3 = THREE.Vector3, V4 = THREE.Vector4, V2 = THREE.Vector2;
const { sat, lerp, smooth, clamp } = K, W = K.world, R = K.renderer, TAU = Math.PI * 2;
const film = K.film, T = film.T, P = film.P;
const fx = K.fx = { flash: 0, bolt: { pos: new V3(), amt: 0 }, heat: [], height: null, parts: {} };
// everything is drawn premultiplied: (rgb, a) -> dst*(1-a) + rgb. Light is (rgb, 0).
const PRE = { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
const parts = [];
const part = (name, p) => { p.name = name; parts.push(p); fx.parts[name] = p; return p; };
const h1 = (a, b = 0) => K.hash(a, b);                       // integer hash -> [0,1)
const _v = [new V3(), new V3(), new V3(), new V3(), new V3(), new V3()];
const uRes = { value: new V2(1920, 1080) };

// ---------------------------------------------------------------- per-frame state shared by all parts
const mkBeam = () => ({ bh: new Float32Array(12), on: false, A: new V3(), C: new V3(), E: new V3(), N: new V3(0, 1, 0), d0: new V3(0, 0, 1), L: 1, r0: .5, r1: 3, tail: 0, front: 0, pow: 0, b: 0, fixed: 0, flare: 0, trail: false, hist: Array.from({ length: 12 }, () => new V3()) });   // hist[k]: where the jaws were k*HDT s ago, relative to now · bh[k]: the breath then
const S = fx.S = {
  t: 0, beam: [mkBeam(), mkBeam()],
  ball: { on: false, c: new V3(), R: 1, pow: 0, axis: new V3(1, 0, 0), burst: 0 },
  mR: new V3(), mG: new V3(), dR: new V3(0, 0, 1), dG: new V3(0, 0, 1), hasD: false,
  tb: -1e3,                                                    // seconds since the collision
  light: [0, 1, 2, 3].map(() => ({ p: new V3(), c: new THREE.Color(), i: 0 })),
};
const heatPool = Array.from({ length: 6 }, () => ({ pos: new V3(), r: 1, amt: 0 })); let nHeat = 0;
const addHeat = (p, r, amt) => { if (nHeat >= heatPool.length) return; const h = heatPool[nHeat++]; h.pos.copy(p); h.r = r; h.amt = amt; fx.heat.push(h); };   // K.fx.heat: where the air is hot this frame (for a post-process shimmer)
const HDT = .25;                                            // spacing of the head-path history (s)
// breath of both dragons sampled once from the film's curves (20 Hz): cheap look-ups for "was it breathing a moment ago / will it be"
let BR = null;
function breathAt(key, t) { if (!BR) { BR = { r: new Float32Array(1802), g: new Float32Array(1802) }; const D = film.dragonState(0); for (let i = 0; i < 1802; i++) { BR.r[i] = film.dragonState(i * .05, D).breath; BR.g[i] = film.rivalState(i * .05, D).breath; } }
  const f = clamp(t * 20, 0, 1800), i = f | 0; return lerp(BR[key][i], BR[key][i + 1], f - i); }
function state(F) {
  const t = S.t = F.t, Rd = F.dragon, Gd = F.rival, hasD = S.hasD = !!(K.dragon && K.mod.dragon && K.mod.dragon.ok);
  if (hasD) { S.mR.copy(K.dragon.mouth.pos); S.dR.copy(K.dragon.mouth.dir); S.mG.copy(K.rival.mouth.pos); S.dG.copy(K.rival.mouth.dir); }
  else { S.mR.copy(Rd.p).addScaledVector(Rd.fwd, 7); S.dR.copy(Rd.fwd); S.mG.copy(Gd.p).addScaledVector(Gd.fwd, 7); S.dG.copy(Gd.fwd); }
  if (S.mG.lengthSq() < 1e-6) { S.mG.copy(Gd.p).addScaledVector(Gd.fwd, 7); S.dG.copy(Gd.fwd); }
  S.tb = t - T.impact;
  const clash = t > 46.5 && t < 52, charge = t > 66 && t < T.impact + .2;
  // the ball where the breaths meet
  const B = S.ball; B.on = false; B.pow = 0; B.burst = 0;
  if (clash) {
    const k = smooth(T.clash0 + .25, T.clash1, t), tau = t - T.clash1;
    B.c.copy(P.ring); B.R = 1.4 + 7.2 * Math.pow(k, .8) + .35 * Math.sin(t * 9.) * k; B.pow = smooth(T.clash0 + .12, T.clash0 + .5, t);
    if (tau > 0) { B.burst = tau; B.R *= 1 + 1.1 * (1 - Math.exp(-tau * 4.5)); B.pow *= Math.exp(-tau * 5.5); }
    B.on = B.pow > .02;
  } else if (charge) {
    B.c.copy(S.mR).add(S.mG).multiplyScalar(.5); const k = smooth(T.charge + .2, T.impact, t);
    B.R = 1.2 + 4.6 * k + .25 * Math.sin(t * 13.) * k; B.pow = smooth(T.charge + .15, T.charge + .45, t) * (1 - smooth(T.impact, T.impact + .08, t)); B.on = B.pow > .004;
  }
  B.axis.copy(S.mG).sub(S.mR).normalize();
  for (let i = 0; i < 2; i++) {
    const b = S.beam[i], D = i ? Gd : Rd, key = i ? 'g' : 'r', A = i ? S.mG : S.mR, d0 = i ? S.dG : S.dR, br = D.breath;
    b.on = false; b.b = br;
    { let any = br > .004; for (let k = 0; k < 12; k++) { b.bh[k] = breathAt(key, t - k * HDT); if (b.bh[k] > .004) any = true; } b.trail = any; }
    if (b.trail) { const hp = i ? film.rivalPos : film.dragonPos, now = hp(t, _v[4]); for (let k = 0; k < 12; k++) hp(t - k * HDT, b.hist[k]).sub(now); }
    if (!b.trail || D.vis === false) continue;        // the jet's geometry is laid out for as long as its sparks and smoke are in the air, so they never read a stale frame
    let pk = Math.max(br, 1e-3); for (let k = -5; k <= 5; k++) if (k) pk = Math.max(pk, breathAt(key, t + k * .2));
    const rising = breathAt(key, t + .04) >= breathAt(key, t - .04) - 1e-5, bn = sat(br / pk);
    b.d0.copy(d0); b.A.copy(A).addScaledVector(d0, -.9);
    const aimD = _v[0].copy(D.aim).sub(A).normalize();
    if (clash || charge) { const toC = _v[1].copy(B.c).sub(b.A), L = toC.length(); b.E.copy(B.c).addScaledVector(toC, -Math.min(.5, B.R * .45 / Math.max(L, 1e-3))); b.fixed = 1; b.flare = 1; }
    else { const L = lerp(9, 46, smooth(.3, .8, pk)); b.E.copy(d0).multiplyScalar(.86).addScaledVector(aimD, .14).normalize(); b.E.y += .05 + .3 * smooth(.4, .7, pk); b.E.normalize().multiplyScalar(L).add(b.A); b.fixed = 0; b.flare = 0; }   // a full breath in open air climbs: flame rises
    const ch = _v[1].copy(b.E).sub(b.A), L = ch.length(); if (L < .5) continue;
    b.C.copy(b.A).addScaledVector(d0, Math.min(.46 * L, 26));
    b.N.crossVectors(_v[2].copy(b.C).sub(b.A), ch); if (b.N.lengthSq() < 1e-4 * L * L) b.N.crossVectors(ch, Math.abs(ch.y) < .9 * L ? _v[3].set(0, 1, 0) : _v[3].set(1, 0, 0)); b.N.normalize();
    b.L = .5 * (b.C.distanceTo(b.A) + b.C.distanceTo(b.E) + L);
    b.r0 = i ? .42 : .5; b.r1 = i ? .75 + .05 * b.L : Math.max(2.3, .7 + .11 * b.L); b.pk = pk;
    if (rising) { b.front = sat(bn / .82); b.tail = 0; } else { b.front = 1; b.tail = 1 - sat(bn * 1.02); }
    b.pow = smooth(0, .12, bn) * (charge ? 1 - smooth(T.impact - .03, T.impact + .05, t) : 1); b.on = br > .004 && b.pow > .003 && b.front - b.tail > .01;
  }
  for (const l of S.light) l.i = 0;
  fx.heat.length = 0; nHeat = 0; nSeg = 0; nGlow = 0;
}

// ---------------------------------------------------------------- baked textures
const FSV = 'varying vec2 vUv; void main(){ vUv = position.xy*.5+.5; gl_Position = vec4(position.xy, 0., 1.); }';
const tex = fx.tex = {};
// 3D tileable noise 64³: r = perlin fbm (period 4), g = billows (inverted worley fbm 4/8/16), b = fine perlin fbm (period 8), a = filaments (worley edges F3-F1, period 5)
function bakeNoise3D() {
  const N = 64, rt = new THREE.WebGL3DRenderTarget(N, N, N, { type: THREE.UnsignedByteType, depthBuffer: false });
  const tx = rt.texture; tx.wrapS = tx.wrapT = tx.wrapR = THREE.RepeatWrapping; tx.minFilter = THREE.LinearFilter; tx.magFilter = THREE.LinearFilter; tx.generateMipmaps = false;
  const sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const m = new THREE.ShaderMaterial({ uniforms: { uZ: { value: 0 } }, depthTest: false, depthWrite: false, vertexShader: FSV, fragmentShader: K.GLSL.noise + /* glsl */`
    uniform float uZ; varying vec2 vUv;
    float hh(vec3 i, float per){ return kHash13(mod(i, per) + per*1.3); }
    float vn(vec3 p, float per){ p *= per; vec3 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.);
      return mix(mix(mix(hh(i,per),hh(i+vec3(1,0,0),per),f.x), mix(hh(i+vec3(0,1,0),per),hh(i+vec3(1,1,0),per),f.x), f.y),
                 mix(mix(hh(i+vec3(0,0,1),per),hh(i+vec3(1,0,1),per),f.x), mix(hh(i+vec3(0,1,1),per),hh(i+vec3(1,1,1),per),f.x), f.y), f.z); }
    float pf(vec3 p, float per){ float s = 0., a = .5; for(int i=0;i<4;i++){ s += a*vn(p + float(i)*.371, per); per *= 2.; a *= .5; } return s/.9375; }
    vec3 wor(vec3 p, float per){ p *= per; vec3 i = floor(p), f = fract(p); vec3 d = vec3(9.);
      for(int z=-1;z<=1;z++) for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec3 g = vec3(float(x),float(y),float(z)); vec3 r = g + kHash33(mod(i+g, per) + per*3.1) - f; float q = dot(r,r);
        if(q < d.x){ d.z = d.y; d.y = d.x; d.x = q; } else if(q < d.y){ d.z = d.y; d.y = q; } else if(q < d.z) d.z = q; }
      return sqrt(d); }
    void main(){ vec3 p = vec3(vUv, uZ);
      float r = clamp((pf(p, 4.) - .5)*1.9 + .5, 0., 1.);
      float g = 1. - clamp((wor(p,4.).x*.58 + wor(p,8.).x*.28 + wor(p,16.).x*.14)*1.45, 0., 1.);
      float b = clamp((pf(p + .5, 8.) - .5)*1.9 + .5, 0., 1.);
      vec3 w = wor(p + .25, 5.); float a = pow(clamp(1. - (w.z - w.x)*2.6, 0., 1.), 3.);
      gl_FragColor = vec4(r, g, b, a); }` });
  const q = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), m); q.frustumCulled = false; sc.add(q);
  const prev = R.getRenderTarget();
  for (let z = 0; z < N; z++) { m.uniforms.uZ.value = (z + .5) / N; R.setRenderTarget(rt, z); R.render(sc, cam); }
  R.setRenderTarget(prev); m.dispose(); return tx;
}

// ---------------------------------------------------------------- GLSL shared by the volumes
const VOL_GLSL = /* glsl */`
precision highp sampler3D;
uniform sampler3D tN3;
#define N3(p) textureLod(tN3, p, 0.)
// black-body-ish ramp for the red loong's fire: T 0 (smoke) .. 1+ (white-gold)
vec3 fireCol(float T){
  vec3 c = vec3(.50, .022, .008)*smoothstep(.03, .2, T);
  c = mix(c, vec3(1., .12, .014)*1.5, smoothstep(.16, .4, T));
  c = mix(c, vec3(1., .33, .045)*3.3, smoothstep(.36, .62, T));
  c = mix(c, vec3(1., .60, .17)*7.5, smoothstep(.58, .86, T));
  c = mix(c, vec3(1., .89, .64)*22., smoothstep(.84, 1.2, T));
  return c; }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(.06711056, .00583715)))); }
`;

// ---------------------------------------------------------------- 1 + 2. the breaths: ray-marched bent jets
const BEAM_VERT = /* glsl */`
uniform vec3 uA, uC, uE, uNrm; uniform vec4 uRad; uniform vec4 uRange;                       // uRange: tail, front, flare, swell of the radius at the far end
varying vec3 vW; varying float vU;
vec3 bez(float u){ float v = 1. - u; return v*v*uA + 2.*u*v*uC + u*u*uE; }
vec3 bezD(float u){ return 2.*(1. - u)*(uC - uA) + 2.*u*(uE - uC); }
float radius(float u){ return mix(uRad.x, uRad.y, pow(u, uRad.z))*(1. + uRange.w*smoothstep(.78, 1., u)); }
void main(){ float u = mix(uRange.x, min(uRange.y + .03, 1.), position.x);
  vec3 c = bez(u), Tn = normalize(bezD(u)), B = normalize(cross(uNrm, Tn)), N2 = cross(Tn, B);
  float rr = radius(u)*uRad.w*position.z;
  vec3 p = c + (B*cos(position.y) + N2*sin(position.y))*rr + Tn*(position.x < .001 ? -.6 : position.x > .999 ? radius(u)*.9 : 0.);
  vW = p; vU = u; gl_Position = projectionMatrix*viewMatrix*vec4(p, 1.); }`;
const beamFrag = (steps, field) => VOL_GLSL + /* glsl */`
uniform vec3 uA, uC, uE, uNrm; uniform vec4 uRad; uniform vec4 uRange; uniform vec4 uP;   // uRange: tail, front, flare, 0 · uP: power, length, seed, breath
varying vec3 vW; varying float vU;
vec3 bez(float u){ float v = 1. - u; return v*v*uA + 2.*u*v*uC + u*u*uE; }
vec3 bezD(float u){ return 2.*(1. - u)*(uC - uA) + 2.*u*(uE - uC); }
float radius(float u){ return mix(uRad.x, uRad.y, pow(u, uRad.z))*(1. + uRange.w*smoothstep(.78, 1., u)); }
float closestU(vec3 p, float u){ vec3 d2 = 2.*(uA - 2.*uC + uE);
  for(int i=0;i<2;i++){ vec3 d1 = bezD(u), q = bez(u) - p; float g = dot(d1, d1); u = clamp(u - dot(q, d1)/max(g + dot(q, d2), .35*g), 0., 1.); } return u; }
${field}
void main(){
  vec3 ro = cameraPosition, rd = normalize(vW - ro); float t = length(vW - ro), u = vU, tt = uTime;
  float jit = ign(gl_FragCoord.xy + fract(tt*7.31)*61.);
  vec3 col = vec3(0.); float Tr = 1.; float h = max(.05, radius(u)*STEPK); t += h*jit;
  for(int i=0;i<${steps};i++){
    vec3 p = ro + rd*t; u = closestU(p, u);
    vec3 c = bez(u), Tn = normalize(bezD(u)), B = normalize(cross(uNrm, Tn)), N2 = cross(Tn, B), q = p - c;
    float Rl = radius(u), r = length(q), rn = r/Rl;
    if(rn > uRad.w*1.03){ if(i > 1) break; }
    else { vec3 e; float s; field(vec3(dot(q, B), dot(q, N2), dot(q, Tn)), u, Rl, rn, tt, e, s);
      float a = 1. - exp(-s*h); col += Tr*e*h; Tr *= 1. - a; if(Tr < .015) break; }
    h = max(.05, Rl*STEPK); t += h; }
  float fg = kFogAmt(vW); col *= 1. - fg*.85;
  gl_FragColor = vec4(col*uP.x, (1. - Tr)*min(uP.x*1.5, 1.)); }`;
// fire: a pressurised jet — streaked and narrow at the jaws, breaking into rolling billows and curling tongues; cools outward and downstream
const FIRE_FIELD = /* glsl */`
#define STEPK .11
void field(vec3 l, float u, float Rl, float rn, float tt, out vec3 e, out float s){
  float a = u*uP.y, sc = 1./mix(1., Rl, .7), uu = (u - uRange.x)/max(uRange.y - uRange.x, 1e-3);
  vec2 xy = l.xy*sc;
  float fq = uP.w;
  vec4 n1 = N3(vec3(xy*.16*fq, a*.028*fq - tt*1.1) + uP.z);                                 // big rolling billows carried down the jet
  vec3 wv = (n1.rgb - .5);
  vec4 n2 = N3(vec3(xy*.5*fq, a*.07*fq - tt*2.6) + wv*.3 + uP.z*1.7);                          // tongues, warped by the billows (curl)
  vec4 n3 = N3(vec3(xy*1.9*fq, a*.15*fq - tt*6.5) + wv*.3 + .31);                                 // fine streaks drawn out along the flow
  float grow = smoothstep(0., .4, u);
  float turb = n1.g*.52 + n2.g*.36 + n3.b*.12;
  float shape = 1. - rn*rn*mix(1.7, 1., grow);
  float d = shape + (turb - .47)*mix(.5, 3., grow) + (n3.r - .5)*.3;
  d -= smoothstep(.45, 1., uu)*(1.25 - turb)*2.*(1. - uRange.z);                           // the front breaks up into separate tongues
  d -= uRange.z*smoothstep(.93, 1., u)*1.5;
  d -= (1. - smoothstep(0., .1, uu))*step(.001, uRange.x)*2.5;                             // a jet that has been shut off: its tail tears away
  d -= (1. - smoothstep(-1.2, 0., l.z))*3.*step(u, .001);
  float dens = smoothstep(0., .5, d);
  float hot = mix(1.25, .6, smoothstep(.0, .85, u)) + uRange.z*smoothstep(.72, 1., u)*.5;  // white-hot at the jaws; brightens again where it is rammed into the clash
  float temp = clamp(d, 0., 1.5)*hot*(.42 + .8*exp(-rn*rn*mix(5., 2.6, grow)))*(.72 + .56*n3.b);
  temp *= 1. - .5*smoothstep(.55, 1., uu)*(1. - uRange.z);
  float sig = dens*1.7/pow(Rl, .55);                                                        // optically thick: you see the hot skin of the billows, not a washed-out sum
  float smoke = smoothstep(-.3, .1, d)*(1. - smoothstep(.03, .26, temp))*smoothstep(.2, .6, u)*(1. - .7*uRange.z*smoothstep(.6, .9, u))*smoothstep(.2, .9, n2.r)*.8;   // sooty rind between the tongues
  e = fireCol(temp)*sig + vec3(.05, .036, .03)*smoke*.45*(uSunCol*.3 + uSkyCol);
  s = sig*.8 + smoke*.45; }`;
// golden breath: a blinding core, a sheath of filaments (lightning seen in depth) and ionised mist coiling round it
const GOLD_FIELD = /* glsl */`
#define STEPK .125
void field(vec3 l, float u, float Rl, float rn, float tt, out vec3 e, out float s){
  float a = u*uP.y, sc = 1./mix(1., Rl, .6), uu = (u - uRange.x)/max(uRange.y - uRange.x, 1e-3);
  float an = a*.16 - tt*2.2 + rn*1.3; float ca = cos(an), sa = sin(an); vec2 xy = vec2(ca*l.x - sa*l.y, sa*l.x + ca*l.y)*sc;   // the sheath coils
  vec4 n1 = N3(vec3(xy*.17, a*.03 - tt*1.1) + uP.z);
  vec4 n2 = N3(vec3(xy*.42, a*.06 - tt*3.4) + (n1.rgb - .5)*.2 + uP.z*2.3);
  vec4 n3 = N3(vec3(l.xy*sc*1.1, a*.17 - tt*8.) + .57);
  float env = smoothstep(0., .06, uu)*(1. - smoothstep(.86, 1., uu)*(1. - uRange.z))*smoothstep(-1., 0., l.z + step(.001, u));
  vec2 wob = (n1.rb - .5)*.55*smoothstep(0., .3, u);                                         // the core wanders inside its sheath
  float rc = length(l.xy/Rl - wob);
  float core = exp(-rc*rc*mix(60., 130., smoothstep(0., .5, u)))*(.7 + .6*n3.b)*(1. - .8*uRange.z*smoothstep(.82, 1., u));
  float sheath = exp(-rn*rn*2.6);
  float fil = pow(n2.a, 2.2)*2.2 + pow(n3.a, 2.6)*1.3;                                       // crackling filaments (seen in depth)
  float mist = smoothstep(.5, .9, n1.g*.6 + n2.r*.5 + (1. - rn)*.15)*(1. - smoothstep(.7, 1.45, rn));
  float pulse = .8 + .2*sin(tt*31. + a*.4);
  e = vec3(1., .93, .72)*110.*core*pulse/pow(Rl, .5)
    + mix(vec3(1., .74, .26), vec3(1., .93, .7), sheath)*4.2*sheath*fil
    + mix(vec3(1., .80, .42), vec3(.55, .66, 1.), smoothstep(.45, 1.2, rn))*.55*mist*(.35 + sheath)
    + vec3(1., .8, .4)*.08*sheath*sheath*sheath;
  e *= env; s = (mist*.1 + core*.6)*env; }`;
function tubeGeo(NU, NS) {
  const pos = [], idx = [];
  for (let i = 0; i <= NU; i++) for (let j = 0; j < NS; j++) pos.push(i / NU, j / NS * TAU, 1);
  const c0 = pos.length / 3; pos.push(0, 0, 0); const c1 = c0 + 1; pos.push(1, 0, 0);
  for (let i = 0; i < NU; i++) for (let j = 0; j < NS; j++) { const a = i * NS + j, b = i * NS + (j + 1) % NS, c = a + NS, d = b + NS; idx.push(a, b, c, b, d, c); }
  for (let j = 0; j < NS; j++) { idx.push(c0, (j + 1) % NS, j); idx.push(c1, NU * NS + j, NU * NS + (j + 1) % NS); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}
part('beams', {
  init() {
    tex.n3 = bakeNoise3D();
    const g = tubeGeo(40, 12);
    this.m = [0, 1].map(i => {
      const u = { tN3: { value: tex.n3 }, uA: { value: new V3() }, uC: { value: new V3() }, uE: { value: new V3() }, uNrm: { value: new V3(0, 1, 0) }, uRad: { value: new V4(.5, 3, .8, 1.75) }, uRange: { value: new V4(0, 1, 0, 0) }, uP: { value: new V4(1, 30, i * 3.7, 1) } };
      const mat = K.shaderMat(Object.assign({ uniforms: u, vertexShader: BEAM_VERT, fragmentShader: beamFrag(i ? 34 : 42, i ? GOLD_FIELD : FIRE_FIELD) }, PRE, { side: THREE.FrontSide }));
      // front faces of the hull only, depth-tested: pillars and bodies in front hide the jet; the march starts at the hull and runs through it
      const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = 30 + i; mesh.visible = false; K.scene.add(mesh); return mesh;
    });
  },
  update(F) {
    for (let i = 0; i < 2; i++) { const b = S.beam[i], m = this.m[i]; m.visible = b.on; if (!b.on) continue;
      const u = m.material.uniforms; u.uA.value.copy(b.A); u.uC.value.copy(b.C); u.uE.value.copy(b.E); u.uNrm.value.copy(b.N);
      u.uRad.value.set(b.r0, b.r1, i ? .8 : .72, i ? 1.6 : 1.8); u.uRange.value.set(b.tail, b.front, b.flare, b.flare * (i ? .25 : 1.1)); u.uP.value.set(b.pow, b.L, i * 3.7 + .13, Math.pow(clamp(46 / b.L, 1, 4), .55));
      // light: a third of the way down the jet
      const l = S.light[i], uu = lerp(b.tail, b.front, .45), v = 1 - uu; l.p.copy(b.A).multiplyScalar(v * v).addScaledVector(b.C, 2 * uu * v).addScaledVector(b.E, uu * uu);
      const fl = .82 + .18 * Math.sin(F.t * 23 + i * 2) * Math.sin(F.t * 37.3 + 1) + .1 * (K.noise2(F.t * 9, 5 + i) - .5);
      if (i) l.c.setRGB(1, .86, .55); else l.c.setRGB(1, .5, .16);
      l.i = b.pow * fl * (4 + 9 * b.L) * Math.min(1, b.pk * 1.2) * (b.front - b.tail) * (i ? 1.1 : 1);
      addHeat(l.p, b.r1 * 2.2, b.pow * (i ? .3 : 1));
    }
  }
});

// ---------------------------------------------------------------- 3 + 5. spheres: the clash plasma, the detonation fireball, shock shells
const SPH_VERT = /* glsl */`uniform vec4 uCen; varying vec3 vW; void main(){ vW = position*uCen.w + uCen.xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vW, 1.); }`;
const sphFrag = (steps, field) => VOL_GLSL + /* glsl */`
uniform vec4 uCen; uniform vec4 uB; uniform vec3 uAxis; uniform mat3 uRot[3]; varying vec3 vW;
${field}
void main(){
  vec3 ro = cameraPosition, rd = normalize(vW - ro), oc = ro - uCen.xyz; float b = dot(oc, rd), c = dot(oc, oc) - uCen.w*uCen.w, h = b*b - c; if(h < 0.) discard;
  h = sqrt(h); float t0 = max(-b - h, 0.), t1 = -b + h; if(t1 <= t0) discard;
  float dt = (t1 - t0)/${steps}., t = t0 + dt*ign(gl_FragCoord.xy + fract(uTime*5.3)*47.);
  vec3 col = vec3(0.); float Tr = 1.;
  for(int i=0;i<${steps};i++){ vec3 e; float s; field(ro + rd*t - uCen.xyz, e, s); col += Tr*e*dt; Tr *= exp(-s*dt); if(Tr < .015) break; t += dt; }
  col *= 1. - kFogAmt(uCen.xyz)*.85;
  gl_FragColor = vec4(col, 1. - Tr); }`;
// plasma where the breaths meet: white-gold heart, three shells turning on different axes — flame on the red loong's side, filaments on the golden one's
const BALL_FIELD = /* glsl */`
void field(vec3 q, out vec3 e, out float s){
  float Rb = uB.x; vec3 x = q/Rb; float r = length(x); vec3 dir = x/max(r, 1e-3);
  vec4 nA = N3(uRot[0]*x*.13 + uB.w);
  float sd = smoothstep(-.35, .35, dot(dir, uAxis) + (nA.r - .5)*1.5 + (nA.b - .5)*.6);     // 0 fire side .. 1 lightning side; the border swirls
  float core = exp(-r*r*42.);
  e = vec3(1., .94, .78)*42.*core*(.8 + .4*nA.b);
  float occ = core*2.;
  for(int k=0;k<3;k++){ float fk = float(k), rk = .36 + .28*fk; vec3 xk = uRot[k]*x;
    vec4 n = N3(xk*(.2 + .05*fk) + (nA.rgb - .5)*.14 + fk*.37);
    vec4 nf = N3(xk*(.6 + .1*fk) + (n.rgb - .5)*.12 + fk*.71);
    float sh = exp(-pow((r - rk - (n.r - .5)*.2)/(.07 + .03*fk), 2.));
    float fire = smoothstep(.3, .72, n.g*.7 + nf.g*.45);
    float arc = pow(n.a, 3.)*9. + pow(nf.a, 4.)*9.;
    vec3 cf = fireCol(.28 + .7*fire*(1. - .22*fk) + .25*nf.b*fire)*(fire*1.1 + .05);
    vec3 cg = mix(vec3(1., .62, .16), vec3(1., .95, .8), smoothstep(.3, 2.5, arc))*(arc*2.6 + .035) + vec3(.25, .35, 1.)*.05*n.b;
    e += mix(cf, cg, sd)*sh; occ += sh*mix(fire*1.4, .1 + arc*.15, sd); }
  float co = exp(-max(r - 1., 0.)*3.)*smoothstep(.72, 1.05, r)*smoothstep(.3, .7, nA.g + .2)*(1. - smoothstep(1.3, 1.6, r));   // ragged corona
  e += mix(vec3(1., .3, .04)*.6, vec3(1., .82, .5)*.35, sd)*co;
  e *= uB.y*2.4/pow(Rb, .9); s = occ*2.4/Rb*uB.y; }`;
// the collision: a boiling ball of gold and crimson that swells, cools and tears into smoke. uB = (radius, age, heat, seed)
const BOOM_FIELD = /* glsl */`
void field(vec3 q, out vec3 e, out float s){
  float Rf = uB.x, tau = uB.y; vec3 x = q/Rf; float r = length(x); vec3 dir = x/max(r, 1e-3);
  vec4 n1 = N3(x*.19 - dir*tau*.035 + uB.w);
  vec4 n2 = N3(x*.52 - dir*tau*.06 + (n1.rgb - .5)*.2 + uB.w*1.9);
  vec4 n3 = N3(x*1.5 - dir*tau*.09 + (n1.rgb - .5)*.25);
  float turb = n1.g*.52 + n2.g*.34 + n3.b*.14;
  float d = (1. - r*r) + (turb - .5)*(1.5 + tau*.5) - smoothstep(.5, 3.6, tau)*1.5;
  float dens = smoothstep(0., .45, d);
  float temp = clamp(d, 0., 1.5)*uB.z*(.5 + .9*exp(-r*r*2.2))*(.7 + .6*n3.b);
  vec3 c = fireCol(temp);
  c += vec3(1., .78, .3)*pow(n2.a, 2.)*9.*uB.z*smoothstep(.2, .6, temp);                    // veins of gold through the crimson
  float sig = dens*5.5/Rf;
  float smoke = dens*(1. - smoothstep(.04, .3, temp));
  e = c*sig + vec3(.07, .055, .05)*smoke*3./Rf*(uSunCol*.3 + uSkyCol*1.2);
  s = sig*.8*smoothstep(.0, .2, temp) + smoke*3.2/Rf*(1. - smoothstep(2.5, 5., tau)); }`;
const SHELL_FRAG = VOL_GLSL + /* glsl */`
uniform vec4 uCen; uniform vec4 uSh; uniform vec3 uCol; varying vec3 vW;      // uCen: xyz, outer radius · uSh: shell radius, width, intensity, seed
float chord(vec3 oc, vec3 rd, float rad){ float b = dot(oc, rd), h = b*b - dot(oc, oc) + rad*rad; if(h <= 0.) return 0.; h = sqrt(h); return max(-b + h, 0.) - max(-b - h, 0.); }
void main(){ vec3 ro = cameraPosition, rd = normalize(vW - ro), oc = ro - uCen.xyz; float Rs = uSh.x, w = uSh.y;
  float L = chord(oc, rd, Rs + w*.5) - chord(oc, rd, max(Rs - w*.5, 0.));
  float I = L/(2.*sqrt(2.*Rs*w)); I = I*I*(.4 + .6*I);                                       // limb-brightened: reads as a thin expanding bubble
  vec3 cp = oc - rd*dot(oc, rd); vec3 dir = normalize(cp + rd*.001);
  float n = N3(dir*.45 + uSh.w).r, n2 = N3(dir*1.3 + uSh.w*2.).g; I *= smoothstep(.3, .85, n*.75 + n2*.5)*1.9;
  gl_FragColor = vec4(uCol*I*uSh.z*(1. - kFogAmt(uCen.xyz)*.8), 0.); }`;
const NSHELL = 5;
part('balls', {
  init() {
    const g = new THREE.IcosahedronGeometry(1, 3), rot = () => ({ value: [new THREE.Matrix3(), new THREE.Matrix3(), new THREE.Matrix3()] });
    const mk = (frag, o = {}) => { const u = Object.assign({ tN3: { value: tex.n3 }, uCen: { value: new V4(0, 0, 0, 1) }, uB: { value: new V4(1, 1, 0, 0) }, uAxis: { value: new V3(1, 0, 0) }, uRot: rot() }, o.uniforms || {});
      const mat = K.shaderMat(Object.assign({ uniforms: u, vertexShader: SPH_VERT, fragmentShader: frag }, PRE, { side: o.side || THREE.FrontSide }));
      const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.visible = false; m.renderOrder = o.ro || 34; K.scene.add(m); return m; };
    this.ball = mk(sphFrag(28, BALL_FIELD));
    this.boom = mk(sphFrag(44, BOOM_FIELD), { ro: 33 });
    this.shells = []; for (let i = 0; i < NSHELL; i++) this.shells.push(mk(SHELL_FRAG, { side: THREE.BackSide, ro: 35, uniforms: { uSh: { value: new V4(1, 1, 0, i * .37) }, uCol: { value: new THREE.Color(1, 1, 1) } } }));
    this.m4 = new THREE.Matrix4(); this.eu = new THREE.Euler();
  },
  rot(u, t, w) { const R3 = u.uRot.value, m4 = this.m4, e = this.eu; e.set(t * .9 * w, t * 1.3 * w, .3); R3[0].setFromMatrix4(m4.makeRotationFromEuler(e)); e.set(1.1 - t * 1.7 * w, .4, t * 1.1 * w); R3[1].setFromMatrix4(m4.makeRotationFromEuler(e)); e.set(t * .6 * w, 2.2 + t * .8 * w, -t * 1.9 * w); R3[2].setFromMatrix4(m4.makeRotationFromEuler(e)); },
  shell(k, c, Rs, w, I, r, g, b) { const m = this.shells[k]; if (!(I > .003) || k >= NSHELL) return; m.visible = true; const u = m.material.uniforms; u.uCen.value.set(c.x, c.y, c.z, Rs + w * .5 + .1); u.uSh.value.x = Rs; u.uSh.value.y = w; u.uSh.value.z = I; u.uCol.value.setRGB(r, g, b); },
  update(F) {
    const t = F.t, B = S.ball, tb = S.tb, L = S.light[2];
    for (const m of this.shells) m.visible = false;
    // ---- the clash ball (also the knot of light between the jaws during the last charge)
    this.ball.visible = B.on;
    if (B.on) { const u = this.ball.material.uniforms; u.uCen.value.set(B.c.x, B.c.y, B.c.z, B.R * 1.6); u.uB.value.set(B.R, B.pow, B.burst, .37); u.uAxis.value.copy(B.axis); this.rot(u, t, 1);
      L.p.copy(B.c); L.c.setRGB(1, .82, .56); L.i = B.pow * (1500 + 1500 * B.R) * (.85 + .15 * Math.sin(t * 29) * Math.sin(t * 17.7));
      addHeat(B.c, B.R * 3, B.pow); }
    // shock rings off the clash: one every .6 s while the breaths grind, a bigger one when it bursts
    if (t > T.clash0 && t < T.clash1 + 2.2) { let k = 0;
      for (let j = 0; j < 6; j++) { const tj = T.clash0 + .55 + j * .6, a = t - tj; if (a < 0 || a > 1.5 || tj > T.clash1 - .2) continue; this.shell(k++, P.ring, 6 + 70 * (1 - Math.exp(-a * 1.7)), 5 + 14 * a, .3 * Math.exp(-a * 2.6) * smooth(0, .06, a), 1, .86, .6); }
      const a = t - T.clash1; if (a > 0) this.shell(k++, P.ring, 10 + 150 * (1 - Math.exp(-a * 1.5)), 6 + 20 * a, .42 * Math.exp(-a * 1.9), 1, .9, .72); }
    // ---- the collision
    const on = tb > -.02 && tb < 6.5; this.boom.visible = on;
    if (on) { const tau = Math.max(tb, 0), u = this.boom.material.uniforms, Rf = 5 + 38 * (1 - Math.exp(-tau * 1.9)) + 4.5 * tau;
      u.uCen.value.set(P.impact.x, P.impact.y + 2.2 * tau * tau, P.impact.z, Rf * 1.45); u.uB.value.set(Rf, tau, 1.75 * Math.exp(-tau * .62) + .1, 1.7);
      this.shell(0, P.impact, 12 + 520 * (1 - Math.exp(-tau * 1.25)), 4 + 16 * tau, 2.2 * Math.exp(-tau * 1.7), .86, .92, 1);              // the fast shock
      this.shell(1, P.impact, 8 + 190 * (1 - Math.exp(-tau * .95)), 5 + 12 * tau, 1.3 * Math.exp(-tau * 1.5), 1, .78, .42);                 // a slower golden one
      this.shell(2, P.impact, 6 + 90 * (1 - Math.exp(-Math.max(tau - .35, 0) * 1.1)), 4 + 9 * tau, .9 * Math.exp(-tau * 1.3) * smooth(.35, .5, tau), 1, .42, .2);
      L.p.set(P.impact.x, P.impact.y - 6, P.impact.z); L.c.setRGB(1, .72, .42); L.i = (260000 * Math.exp(-tau * 2.4) + 42000 * Math.exp(-tau * .7)) * smooth(-.02, .03, tb); }
  }
});

// ---------------------------------------------------------------- bolts: fractal polylines built on the CPU -> one instanced ribbon buffer
const MAXSEG = 7000, boltArr = new Float32Array(MAXSEG * 16); let nSeg = 0;
const pathPool = [0, 1, 2, 3].map(() => new Float32Array(129 * 3));
const _ba = new V3(), _bb = new V3(), _bd = new V3();
function mkPath(seed, A, B, lv, disp, rough, p) { const N = 1 << lv; p[0] = A.x; p[1] = A.y; p[2] = A.z; p[N * 3] = B.x; p[N * 3 + 1] = B.y; p[N * 3 + 2] = B.z; let amp = A.distanceTo(B) * disp;
  for (let st = N; st > 1; st >>= 1) { const hf = st >> 1; for (let i = hf; i < N; i += st) { const a = (i - hf) * 3, b = (i + hf) * 3, m = i * 3; for (let c = 0; c < 3; c++) p[m + c] = .5 * (p[a + c] + p[b + c]) + (h1(seed * 131 + i, c + 11) - .5) * 2 * amp; } amp *= rough; } return N; }
// o: { lv, disp, rough, w (m), I, col (0 gold · 1 blue-white · 2 fire · 3 violet), taper, br, brLen, grav }
function addBolt(seed, A, B, o, depth = 0) {
  const p = pathPool[depth], N = mkPath(seed, A, B, o.lv, o.disp, o.rough || .52, p), tp = o.taper || 0, a = boltArr;
  for (let k = 0; k < N && nSeg < MAXSEG; k++) { const q = nSeg++ * 16, i0 = Math.max(k - 1, 0) * 3, i1 = k * 3, i2 = (k + 1) * 3, i3 = Math.min(k + 2, N) * 3, f = (k + .5) / N, wk = 1 - tp * f;
    a[q] = p[i0]; a[q + 1] = p[i0 + 1]; a[q + 2] = p[i0 + 2]; a[q + 3] = o.w * (.35 + .65 * wk);
    a[q + 4] = p[i1]; a[q + 5] = p[i1 + 1]; a[q + 6] = p[i1 + 2]; a[q + 7] = o.I * wk * wk;
    a[q + 8] = p[i2]; a[q + 9] = p[i2 + 1]; a[q + 10] = p[i2 + 2]; a[q + 11] = o.col || 0;
    a[q + 12] = p[i3]; a[q + 13] = p[i3 + 1]; a[q + 14] = p[i3 + 2]; a[q + 15] = o.glow == null ? 1 : o.glow; }
  if (o.br && depth < 3) { const len = A.distanceTo(B);
    for (let j = 0; j < o.br; j++) { const i = Math.min(N - 1, Math.max(1, Math.floor(N * (.12 + .76 * h1(seed * 17 + j, 3))))), s = _ba.set(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]).clone();
      const d = _bd.set(p[i * 3 + 3] - p[i * 3 - 3], p[i * 3 + 4] - p[i * 3 - 2], p[i * 3 + 5] - p[i * 3 - 1]).normalize();
      d.x += (h1(seed * 29 + j, 5) - .5) * 1.7; d.y += (h1(seed * 29 + j, 6) - .5) * 1.7 - (o.grav || 0); d.z += (h1(seed * 29 + j, 7) - .5) * 1.7; d.normalize();
      const e = s.clone().addScaledVector(d, len * (o.brLen || .3) * (.45 + .9 * h1(seed * 31 + j, 8)) * (1 - .5 * i / N));
      addBolt(seed * 7 + j * 13 + 5, s, e, { lv: Math.max(2, o.lv - 1 - depth), disp: o.disp * 1.25, rough: o.rough, w: o.w * .6, I: o.I * .42, col: o.col, taper: 1, br: depth < 1 ? Math.min(2, o.br) : 0, brLen: .45, grav: o.grav, glow: o.glow }, depth + 1); } }
}
part('bolts', {
  init() {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const ib = this.ib = new THREE.InstancedInterleavedBuffer(boltArr, 16); ib.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < 4; i++) g.setAttribute('a' + i, new THREE.InterleavedBufferAttribute(ib, 4, i * 4));
    const m = K.shaderMat(Object.assign({ uniforms: { uRes }, vertexShader: /* glsl */`
      attribute vec4 a0, a1, a2, a3; uniform vec2 uRes; varying vec3 vC; varying vec3 vP;
      vec2 scr(vec4 c){ return c.xy/max(c.w, .05)*uRes*.5; }
      void main(){ mat4 PV = projectionMatrix*viewMatrix; vec4 c0 = PV*vec4(a0.xyz, 1.), c1 = PV*vec4(a1.xyz, 1.), c2 = PV*vec4(a2.xyz, 1.), c3 = PV*vec4(a3.xyz, 1.);
        float e = position.x; vec4 cc = mix(c1, c2, e);
        vec2 dA = scr(c2) - scr(c0), dB = scr(c3) - scr(c1), d = normalize(mix(dA, dB, e) + 1e-4), n = vec2(-d.y, d.x);
        float px = min(a0.w*projectionMatrix[1][1]*uRes.y*.5/max(cc.w, .05), 1.5);          // core half-width in pixels (a bolt close to the lens stays a line)
        float gl = a3.w, half_ = max(px, .55)*mix(2., 7., gl) + 1.5;                       // the ribbon carries the glow
        cc.xy += n*position.y*half_*2./uRes*cc.w;
        vP = vec3(position.y*half_, max(px, .55), gl);
        vec3 col = a2.w < .5 ? vec3(1., .80, .42) : a2.w < 1.5 ? vec3(.62, .76, 1.) : a2.w < 2.5 ? vec3(1., .42, .12) : vec3(.74, .55, 1.);
        vC = col*a1.w*min(px/.55, 1.)*step(.05, c1.w)*step(.05, c2.w);
        gl_Position = cc; }`,
      fragmentShader: /* glsl */`varying vec3 vC; varying vec3 vP;
      void main(){ float x = abs(vP.x), c = vP.y; float core = exp(-x*x/(c*c)*1.4); float g1 = exp(-x/(c*2.6 + 1.)), g2 = 1./(1. + x*x/(c*c*30. + 6.));
        float edge = 1. - smoothstep(.6, 1., x/(c*mix(2., 7., vP.z) + 1.5));
        vec3 col = (mix(vC, vec3(dot(vC, vec3(.4))), .75)*core*2.2 + vC*(g1*.16 + g2*.035)*vP.z)*edge;
        gl_FragColor = vec4(col, 0.); }` }, PRE));
    const mesh = this.mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 36; mesh.visible = false; K.scene.add(mesh); this.g = g;
  },
  begin() { nSeg = 0; },
  update(F) {                                                    // runs last among the bolt makers (see order of parts): upload
    const t = F.t, B = S.ball;
    // ---- braided arcs round the golden breath: strands that leave the core and re-join it, re-struck 24 times a second
    const b = S.beam[1];
    if (b.on) { const fr = Math.floor(t * 24), bz = (u, o) => { const v = 1 - u; return o.copy(b.A).multiplyScalar(v * v).addScaledVector(b.C, 2 * u * v).addScaledVector(b.E, u * u); };
      for (let j = 0; j < 9; j++) { const sd = fr * 37 + j * 101, life = h1(sd, 1); if (life < .25) continue;
        let u0 = lerp(b.tail, b.front, h1(sd, 2) * .8), u1 = Math.min(b.front, u0 + (.12 + .3 * h1(sd, 3)) * (b.front - b.tail));
        const pa = bz(u0, _v[0]), pb = bz(u1, _v[1]), rr = lerp(b.r0, b.r1, (u0 + u1) * .5);
        // a strand: out from the core, along, back in (two legs that share their ends -> it forks and re-joins)
        const mid = _v[2].copy(pa).add(pb).multiplyScalar(.5), off = _v[3].set(h1(sd, 4) - .5, h1(sd, 5) - .5, h1(sd, 6) - .5).normalize().multiplyScalar(rr * (.5 + .7 * h1(sd, 7)));
        const I = b.pow * (10 + 22 * h1(sd, 8)) * (.6 + .4 * life), o = { lv: 4, disp: .1, rough: .6, w: .03 + .025 * h1(sd, 9), I, col: h1(sd, 10) < .25 ? 1 : 0, glow: .45 };
        mid.add(off); addBolt(sd, pa, mid, o); addBolt(sd + 1, mid, pb, o);
        if (h1(sd, 12) < .5) { const m2 = _v[4].copy(pa).add(pb).multiplyScalar(.5).addScaledVector(off, -.8); o.I *= .6; addBolt(sd + 2, pa, m2, o); addBolt(sd + 3, m2, pb, o); } }
      // stray forks leaping off the jet into the air
      for (let j = 0; j < 3; j++) { const sd = Math.floor(t * 12) * 53 + j * 7; if (h1(sd, 1) < .45) continue; const u0 = lerp(b.tail, b.front, .15 + .8 * h1(sd, 2)), pa = bz(u0, _v[0]), rr = lerp(b.r0, b.r1, u0);
        const d = _v[1].set(h1(sd, 3) - .5, h1(sd, 4) - .3, h1(sd, 5) - .5).normalize().multiplyScalar(rr * (2.2 + 3 * h1(sd, 6))).add(pa);
        addBolt(sd, pa, d, { lv: 4, disp: .16, w: .05, I: b.pow * 16, col: 0, taper: 1, br: 2, brLen: .5, glow: .5 }); } }
    // ---- arcs lashing from the plasma to the two bodies
    if (B.on && S.hasD && t < T.clash1 + .3 && t > 46) { const fr = Math.floor(t * 14);
      for (let j = 0; j < 7; j++) { const sd = fr * 71 + j * 19; if (h1(sd, 1) > .5 * B.pow) continue; const gold = j % 2 === 1, D = gold ? K.rival : K.dragon;
        const e = D.spine(3 + 55 * h1(sd, 2) * h1(sd, 3), _v[0]); e.y += (gold ? 1 : 1) * (h1(sd, 4) - .3) * 2.5;
        const s = _v[1].copy(e).sub(B.c).normalize().multiplyScalar(B.R * .8).add(B.c);
        addBolt(sd, s, e, { lv: 5, disp: .13, rough: .55, w: .05, I: 26 * B.pow, col: gold ? 0 : (h1(sd, 5) < .5 ? 2 : 0), taper: .5, br: 3, brLen: .22, glow: .6 }); }
      // short crawlers over the ball's skin
      for (let j = 0; j < 8; j++) { const sd = Math.floor(t * 20) * 13 + j * 31, d0 = _v[0].set(h1(sd, 1) - .5, h1(sd, 2) - .5, h1(sd, 3) - .5).normalize(), d1 = _v[1].set(h1(sd, 4) - .5, h1(sd, 5) - .5, h1(sd, 6) - .5).normalize().multiplyScalar(.8).add(d0).normalize();
        const gs = d0.dot(B.axis) > 0; d0.multiplyScalar(B.R * 1.02).add(B.c); d1.multiplyScalar(B.R * (1.05 + .5 * h1(sd, 7))).add(B.c);
        addBolt(sd, d0, d1, { lv: 4, disp: .2, w: .05, I: 22 * B.pow, col: gs ? 0 : 2, br: 1, brLen: .5, glow: .5 }); } }
    for (const f of fx.boltMakers) f(F);
    this.mesh.visible = nSeg > 0; this.g.instanceCount = nSeg; if (nSeg) { this.ib.clearUpdateRanges(); this.ib.addUpdateRange(0, nSeg * 16); this.ib.needsUpdate = true; }
  }
});
fx.boltMakers = [];

// ---------------------------------------------------------------- glints: additive GPU particles, closed form in film time
const PGLSL = /* glsl */`
vec3 bz(vec3 A, vec3 C, vec3 E, float u){ float v = 1. - u; return v*v*A + 2.*u*v*C + u*u*E; }
vec3 bzD(vec3 A, vec3 C, vec3 E, float u){ return 2.*(1. - u)*(C - A) + 2.*u*(E - C); }
// ballistic flight with linear drag k, gravity g and wind (terminal velocity wind + (0,-g/k,0))
vec3 dragPos(vec3 p0, vec3 v0, float k, float g, vec3 wind, float a){ vec3 vt = wind + vec3(0., -g/k, 0.); return p0 + (v0 - vt)*(1. - exp(-k*a))/k + vt*a; }
vec3 dragVel(vec3 v0, float k, float g, vec3 wind, float a){ vec3 vt = wind + vec3(0., -g/k, 0.); return vt + (v0 - vt)*exp(-k*a); }
#define HIST(H, age, o) { float f_ = clamp((age)/${HDT.toFixed(3)}, 0., 10.99); int i_ = int(f_); o = mix(H[i_], H[i_+1], f_ - float(i_)); }
vec3 spectrum(float x){ x = clamp(x, 0., 1.); return clamp(vec3(1.5 - abs(x - .82)*4.2, 1.35 - abs(x - .5)*4., 1.5 - abs(x - .18)*4.2), 0., 1.) + vec3(.55, 0., .9)*clamp(1. - abs(x - .04)*14., 0., 1.)*.5; }
`;
const beamU = () => ({ A: { value: new V3() }, C: { value: new V3() }, E: { value: new V3() }, P: { value: new V4() }, Q: { value: new V4() }, H: { value: Array.from({ length: 12 }, () => new V3()) }, B: { value: new Float32Array(12) } });
const PU = fx.PU = { uRes, uF: beamU(), uG: beamU(), uBall: { value: new V4() }, uBallT: { value: new V4(-1e3, -1e3, 0, 0) }, uImp: { value: new V4(P.impact.x, P.impact.y, P.impact.z, T.impact) },
  uEv: { value: [new V4(), new V4(), new V4(), new V4()] }, uEvD: { value: new V4(3.5, 3.6, 3, 3) }, uWindV: { value: new V3() }, uRainbow: { value: 1 } };
// flatten nested beam uniforms into uFA, uFC ... for the shaders
const PUf = {}; for (const k in PU) { if (PU[k].A) { for (const j in PU[k]) PUf[k + j] = PU[k][j]; } else PUf[k] = PU[k]; }
const PU_DECL = /* glsl */`
uniform vec3 uFA, uFC, uFE, uGA, uGC, uGE; uniform vec4 uFP, uGP, uFQ, uGQ;      // P: tail, front, power, end radius · Q: length, fixed end, r0, 0
uniform vec3 uFH[12], uGH[12]; uniform float uFB[12], uGB[12];
uniform vec4 uBall, uBallT, uImp, uEv[4], uEvD; uniform vec3 uWindV; uniform vec2 uRes; uniform float uRainbow;
`;
function setParticleUniforms(F) {
  const t = F.t;
  for (let i = 0; i < 2; i++) { const b = S.beam[i], u = i ? PU.uG : PU.uF; u.A.value.copy(b.A); u.C.value.copy(b.C); u.E.value.copy(b.E); u.P.value.set(b.tail, b.front, b.on ? b.pow : 0, b.r1); u.Q.value.set(b.L, b.fixed, b.r0, b.trail ? 1 : 0);
    for (let k = 0; k < 12; k++) { u.H.value[k].copy(b.hist[k]); u.B.value[k] = b.bh[k]; } }
  const B = S.ball;
  if (t > 46.5 && t < 58) { PU.uBall.value.set(P.ring.x, P.ring.y, P.ring.z, t < T.clash1 ? B.R : 8.6); PU.uBallT.value.set(T.clash0 + .2, T.clash1, 0, 0); }
  else if (t > 66 && t < T.impact + 3) { if (t < T.impact + .2) PU.uBall.value.set(B.c.x, B.c.y, B.c.z, B.R); else PU.uBall.value.set(P.impact.x, P.impact.y, P.impact.z, 5.8); PU.uBallT.value.set(T.charge + .2, T.impact, 1, 0); }   // never left over from another frame
  else PU.uBallT.value.set(-1e3, -1e3, 0, 0);
  PU.uImp.value.set(P.impact.x, P.impact.y, P.impact.z, T.impact);
  const sp = film.splashes; for (let i = 0; i < 4; i++) { const e = sp[i]; if (e) PU.uEv.value[i].set(e.x, e.z, e.t0, e.size || 1); else PU.uEv.value[i].set(0, 0, -1e3, 0); }
  const e = K.env; PU.uWindV.value.set(e.windDir.x * e.wind * 9, 0, e.windDir.y * e.wind * 9);
}
function quadGeo(n, fill) {     // fill(i, S, Kk, Pp): seeds, kind/life/size/extra, base position
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const aS = new Float32Array(n * 4), aK = new Float32Array(n * 4), aP = new Float32Array(n * 3), s = [0, 0, 0, 0], k = [0, 0, 0, 0], p = [0, 0, 0];
  for (let i = 0; i < n; i++) { p[0] = p[1] = p[2] = 0; fill(i, s, k, p); aS.set(s, i * 4); aK.set(k, i * 4); aP.set(p, i * 3); }
  g.setAttribute('aS', new THREE.InstancedBufferAttribute(aS, 4)); g.setAttribute('aK', new THREE.InstancedBufferAttribute(aK, 4)); g.setAttribute('aP', new THREE.InstancedBufferAttribute(aP, 3)); g.instanceCount = n; return g;
}
const GLINT_VERT = K.GLSL.fog + PGLSL + PU_DECL + /* glsl */`
attribute vec4 aS, aK; attribute vec3 aP; varying vec3 vC; varying vec3 vQ;
void main(){
  float kind = aK.x, t = uTime, sz = aK.z, lum = 0., expo = .018, shape = 0., minPx = 1.3;
  vec3 wp = vec3(0.), vel = vec3(0., 1e-3, 0.), col = vec3(1.);
  vec3 rn = normalize(aS.xyz*2. - 1. + 1e-3); float tw = sin(t*(6. + 11.*aS.x) + aS.y*40.);
  if(kind < .5){                                                   // sparks torn off the fire: thrown down the jet, arc away, cool
    float L = aK.y, ph = fract(t/L + aS.w), age = ph*L, pw; { float f_ = clamp(age/${HDT.toFixed(3)}, 0., 10.99); int i_ = int(f_); pw = mix(uFB[i_], uFB[i_+1], f_ - float(i_)); }
    if(pw > .01 && uFQ.w > .5 && fract(aS.z*17.3 + aS.x) < .12 + .88*smoothstep(.25, .9, pw)){ float ub = mix(0., max(uFP.y, .5), pow(aS.x, 1.5)); vec3 c = bz(uFA, uFC, uFE, ub), Tn = normalize(bzD(uFA, uFC, uFE, ub)), hs; HIST(uFH, age, hs)
      float Rl = mix(uFQ.z, uFP.w, pow(ub, .72)); vec3 sd = normalize(rn - Tn*dot(rn, Tn));
      vec3 v0 = Tn*(12. + 30.*aS.y)*(1. - .45*ub) + sd*(3. + 11.*aS.z*aS.z);
      vec3 p0 = c + sd*Rl*(.25 + .6*aS.z) + hs*(1. - ub*uFQ.y);
      wp = dragPos(p0, v0, 1.5, 6., uWindV*.3, age) + vec3(sin(age*5. + aS.y*20.), cos(age*4.3 + aS.x*17.), sin(age*3.7 + aS.z*31.))*.35*age;
      vel = dragVel(v0, 1.5, 6., uWindV*.3, age); float Tm = 1. - ph;
      col = mix(vec3(1., .16, .02), vec3(1., .5, .12), Tm); col = mix(col, vec3(1., .78, .42), smoothstep(.75, 1., Tm));
      lum = 22.*Tm*Tm*smoothstep(0., .03, ph)*min(pw*2., 1.)*(.7 + .3*tw); sz *= (.5 + .5*Tm)*(.6 + .4*smoothstep(.3, .9, pw)); }
  } else if(kind < 1.5){                                           // star motes and gold dust drifting round the golden breath
    float L = aK.y, ph = fract(t/L + aS.w), age = ph*L, pw; { float f_ = clamp(age/${HDT.toFixed(3)}, 0., 10.99); int i_ = int(f_); pw = mix(uGB[i_], uGB[i_+1], f_ - float(i_)); }
    if(pw > .01 && uGQ.w > .5){ float ub = aS.x*max(uGP.y, .5); vec3 c = bz(uGA, uGC, uGE, ub), Tn = normalize(bzD(uGA, uGC, uGE, ub)), hs; HIST(uGH, age, hs)
      float Rl = mix(uGQ.z, uGP.w, pow(ub, .8)); vec3 sd = normalize(rn - Tn*dot(rn, Tn)), s2 = cross(Tn, sd);
      float an = age*(1.5 + 2.*aS.y) + aS.z*6.28, rr = Rl*(.5 + 1.6*aS.z + .9*age);
      wp = c + (sd*cos(an) + s2*sin(an))*rr + Tn*age*(3. + 9.*aS.y) + hs*(1. - ub*uGQ.y) + vec3(0., .5*age, 0.);
      vel = Tn*(3. + 9.*aS.y) + (s2*cos(an) - sd*sin(an))*rr*2.;
      float star = step(.88, aS.w); shape = star; col = mix(vec3(1., .78, .34), vec3(.86, .92, 1.), step(.8, aS.y));
      lum = (1.2 + 9.*pow(max(tw, 0.), 6.) + 4.*star)*smoothstep(0., .08, ph)*(1. - ph)*min(pw*2., 1.); sz *= 1. + 1.6*star; expo = .004; }
  } else if(kind < 2.5){                                           // sparks sprayed from the clash: a rain falling to the mist sea
    float L = aK.y, ph = fract(t/L + aS.w), age = ph*L, tb = t - age;
    float pw = smoothstep(uBallT.x, uBallT.x + .5, tb)*(1. - smoothstep(uBallT.y, uBallT.y + .1, tb));
    if(pw > .01){ vec3 d = normalize(rn + vec3(0., .25, 0.)); float sp = 9. + 34.*aS.x*aS.x;
      float k = .55 + .9*aS.y; vec3 p0 = uBall.xyz + d*uBall.w*.7;
      wp = dragPos(p0, d*sp, k, 9.8, uWindV, age); vel = dragVel(d*sp, k, 9.8, uWindV, age);
      float Tm = 1. - ph; bool gold = aS.z > .5;
      col = gold ? mix(vec3(1., .5, .1), vec3(1., .86, .5), Tm) : mix(vec3(1., .12, .02), vec3(1., .5, .14), Tm);
      lum = (gold ? 24. : 20.)*pow(Tm, 1.4)*pw*(.65 + .35*tw); sz *= .45 + .55*Tm; }
  } else if(kind < 3.5){                                           // the soft burst when the breaths break off
    float age = t - uBallT.y - aS.w*.12, L = aK.y;
    if(age > 0. && age < L && uBallT.z < .5){ float ph = age/L; vec3 d = rn; float sp = 14. + 46.*aS.x; float k = .7 + 1.1*aS.y;
      wp = dragPos(uBall.xyz + d*4., d*sp, k, 9.8, uWindV, age); vel = dragVel(d*sp, k, 9.8, uWindV, age);
      float Tm = 1. - ph; col = aS.z > .5 ? mix(vec3(1., .45, .08), vec3(1., .88, .55), Tm) : mix(vec3(1., .1, .02), vec3(1., .5, .14), Tm);
      lum = 20.*pow(Tm, 1.5)*(.65 + .35*tw); sz *= .5 + .5*Tm; shape = step(.9, aS.y); }
  } else if(kind < 4.5){                                           // after the collision: embers and gold motes hang, then sift down for seconds
    float age = t - uImp.w - aS.w*.25, L = aK.y;
    if(age > 0. && age < L){ float ph = age/L; vec3 d = normalize(rn + vec3(0., .12, 0.)); float sp = 30. + 150.*aS.x*aS.x; float k = 1.1 + 1.5*aS.y;
      wp = dragPos(uImp.xyz + d*3., d*sp, k, 2.2 + 3.*aS.z, uWindV*.7, age)
         + vec3(sin(age*1.3 + aS.y*20.), cos(age*1.1 + aS.x*17.)*.5, sin(age*.9 + aS.z*31.))*(1.5 + age*.9);
      vel = dragVel(d*sp, k, 2.2 + 3.*aS.z, uWindV*.7, age) + vec3(0., .01, 0.);
      bool gold = aS.z > .55; float cool = exp(-age*(gold ? .28 : .55));
      col = gold ? mix(vec3(1., .62, .2), vec3(1., .9, .62), cool) : mix(vec3(1., .1, .02), vec3(1., .55, .16), cool);
      lum = (gold ? 5. + 12.*pow(max(tw, 0.), 5.) : 9.)*(.25 + .75*cool)*smoothstep(0., .05, age)*(1. - smoothstep(.8, 1., ph)); shape = gold ? step(.75, aS.w) : 0.;
      sz *= gold ? 1. + .5*shape : .6 + .5*cool; expo = .012; }
  } else if(kind < 5.5){                                           // debris streaks thrown out by the blast
    float age = t - uImp.w - aS.w*.1, L = aK.y;
    if(age > 0. && age < L){ float ph = age/L; vec3 d = rn; float sp = 110. + 260.*aS.x; float k = 1.4 + 1.2*aS.y;
      wp = dragPos(uImp.xyz, d*sp, k, 9.8, vec3(0.), age); vel = dragVel(d*sp, k, 9.8, vec3(0.), age);
      col = mix(vec3(1., .3, .05), vec3(1., .9, .6), 1. - ph); lum = 30.*(1. - ph)*(1. - ph); expo = .03; }
  } else if(kind < 6.5){                                           // droplets flung up by the plunge / the bursts: they hang, flash, and rain back for seconds
    int sl = int(aK.w + .5); vec4 ev = sl == 0 ? uEv[0] : sl == 1 ? uEv[1] : sl == 2 ? uEv[2] : uEv[3];
    float age = t - ev.z - aS.w*aS.w*1.6;
    if(age > 0. && ev.w > 0.){ float S = ev.w, sS = sqrt(S), a = aS.x*6.2832; vec3 rd = vec3(cos(a), 0., sin(a));
      float k = .28 + 1.5*aS.y*aS.y; vec3 v0 = rd*(1.5 + 8.*aS.z)*sS + vec3(0., (10. + 22.*fract(aS.z*7.3 + aS.y))*sS, 0.);
      vec3 p0 = vec3(ev.x, .2, ev.y) + rd*S*(.6 + 2.6*aS.y);
      wp = dragPos(p0, v0, k, 9.8, uWindV*.4, age); vel = dragVel(v0, k, 9.8, uWindV*.4, age);
      vec3 vd = normalize(wp - cameraPosition); float ang = acos(clamp(dot(vd, -uSunDir), -1., 1.));
      float bow = exp(-pow((ang - .722)/.03, 2.)) + .35*exp(-pow((ang - .89)/.04, 2.));     // drops at 42° (and 51°) from the anti-solar point split the sunlight
      vec3 sc = spectrum(ang < .8 ? (ang - .69)/.06 : 1. - (ang - .85)/.08);
      float fw = pow(max(dot(vd, uSunDir), 0.), 6.);
      col = mix(vec3(.92, .97, 1.), sc, min(bow*1.4, 1.)*uRainbow);
      lum = (1.6 + 16.*pow(max(tw, 0.), 8.) + 9.*bow*uRainbow + 8.*fw)*step(0., wp.y)*smoothstep(0., .1, age)*dot(uSunCol, vec3(.11));
      sz *= .6 + .8*aS.y; expo = .014; minPx = 1.25; }
  } else if(kind < 7.5){                                           // hard electric sparks spat off the golden breath
    float L = aK.y, ph = fract(t/L + aS.w), age = ph*L, pw; { float f_ = clamp(age/${HDT.toFixed(3)}, 0., 10.99); int i_ = int(f_); pw = mix(uGB[i_], uGB[i_+1], f_ - float(i_)); }
    if(pw > .01 && uGQ.w > .5){ float ub = mix(0., max(uGP.y, .5), aS.x); vec3 c = bz(uGA, uGC, uGE, ub), Tn = normalize(bzD(uGA, uGC, uGE, ub)), hs; HIST(uGH, age, hs)
      vec3 sd = normalize(rn - Tn*dot(rn, Tn)); vec3 v0 = Tn*(10. + 20.*aS.y) + sd*(14. + 30.*aS.z);
      wp = dragPos(c + hs*(1. - ub*uGQ.y), v0, 3.5, 9.8, vec3(0.), age); vel = dragVel(v0, 3.5, 9.8, vec3(0.), age);
      col = mix(vec3(1., .8, .4), vec3(.8, .9, 1.), aS.w); lum = 26.*(1. - ph)*(1. - ph)*min(pw*3., 1.); expo = .022; }
  }
  vec4 mv = viewMatrix*vec4(wp, 1.); vec3 vv = mat3(viewMatrix)*vel; float sl = length(vv.xy)*expo; vec2 ax = sl > 1e-5 ? normalize(vv.xy) : vec2(0., 1.);
  float dist = max(-mv.z, .1), px = sz*projectionMatrix[1][1]*uRes.y*.5/dist, kk = max(1., minPx/px);
  lum *= max(1./kk, .3)*smoothstep(.5, 2.5, dist); sz *= kk;
  float asp = (sz + sl)/sz; lum /= mix(1., sqrt(asp), .7);
  mv.xy += ax*position.y*(sz + sl) + vec2(ax.y, -ax.x)*position.x*sz*(1. + 2.5*shape);
  if(shape > .5) mv.xy += ax*position.y*sz*2.5;
  vC = col*lum*(1. - kFogAmt(wp)*.8); vQ = vec3(position.xy*vec2(1., asp), asp + shape*100.);
  gl_Position = lum > .002 ? projectionMatrix*mv : vec4(0., 0., 2., 1.); }`;
const GLINT_FRAG = /* glsl */`varying vec3 vC; varying vec3 vQ;
void main(){ float asp = mod(vQ.z, 100.), star = step(50., vQ.z); float a;
  if(star > .5){ vec2 p = vQ.xy/asp; float r = length(p); float c = max(1. - r*3.5, 0.); float ray = max(0., 1. - abs(p.x)*18.)*max(0., 1. - abs(p.y)) + max(0., 1. - abs(p.y)*18.)*max(0., 1. - abs(p.x));
    a = c*c*2.2 + ray*ray*.9 + .05*max(1. - r, 0.); }
  else { float d = length(vec2(vQ.x, max(abs(vQ.y) - (asp - 1.), 0.))); if(d > 1.) discard; float c = 1. - d; a = c*c*(.25 + 1.6*c*c*c*c); }
  gl_FragColor = vec4(vC*a, 0.); }`;
part('glints', {
  init() {
    const rnd = K.rng(6007), mat = K.shaderMat(Object.assign({ uniforms: PUf, vertexShader: GLINT_VERT, fragmentShader: GLINT_FRAG }, PRE));
    const grp = (n, f, ro = 40) => { const g = quadGeo(n, (i, s, k, p) => { s[0] = rnd(); s[1] = rnd(); s[2] = rnd(); s[3] = rnd(); f(i, k); }); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.visible = false; m.renderOrder = ro; K.scene.add(m); return m; };
    const set = (k, a, b, c, d) => { k[0] = a; k[1] = b; k[2] = c; k[3] = d; };
    this.fire = grp(1800, (i, k) => set(k, 0, .45 + 1.5 * rnd() * rnd(), .014 + .028 * rnd(), 0));
    this.gold = grp(2400, (i, k) => i < 1800 ? set(k, 1, 1 + 2.2 * rnd(), .04 + .07 * rnd(), 0) : set(k, 7, .25 + .5 * rnd(), .012 + .02 * rnd(), 0));
    this.clash = grp(4200, (i, k) => i < 2800 ? set(k, 2, 2 + 5 * rnd() * rnd(), .03 + .05 * rnd(), 0) : set(k, 3, 1.5 + 3 * rnd(), .03 + .06 * rnd(), 0));
    this.imp = grp(5200, (i, k) => i < 4500 ? set(k, 4, 4 + 3.2 * rnd(), .07 + .13 * rnd(), 0) : set(k, 5, .5 + .9 * rnd(), .09 + .1 * rnd(), 0));
    this.drops = [0, 1, 2, 3].map(sl => grp(sl < 2 ? 3200 : 1500, (i, k) => set(k, 6, 0, .009 + .02 * rnd(), sl)));
  },
  update(F) {
    const t = F.t; setParticleUniforms(F);
    this.fire.visible = S.beam[0].trail; this.gold.visible = S.beam[1].trail;
    this.clash.visible = (t > T.clash0 && t < T.clash1 + 6.5) || (t > T.charge && t < T.impact + .5);
    this.imp.visible = S.tb > 0 && S.tb < 8;
    const sp = film.splashes; for (let i = 0; i < 4; i++) { const e = sp[i]; this.drops[i].visible = !!e && t > e.t0 && t < e.t0 + 11; }
    PU.uRainbow.value = sat(K.env.sunInt / 3) * (1 - .6 * K.env.storm);
  }
});

// ---------------------------------------------------------------- soft: lit premultiplied sprites (smoke, steam, mist curtains, falling sheets, spray, vapour)
// atlas 4x4: rows 0-1 eight billowing puffs · row 2 four streaked water sheets · row 3 four speckled spray clumps.  r = density, g = light/shade detail, b = fine detail
function bakeAtlas() {
  return K.bake(1024, 1024, /* glsl */`
    vec4 bake(vec2 uv){ vec2 cell = floor(uv*4.), c = fract(uv*4.)*2. - 1.; float id = cell.x + cell.y*4., r = length(c); vec2 so = vec2(id*7.31, id*3.17 + 1.);
      float edge = 1. - smoothstep(.72, .98, r);
      if(cell.y < 1.5){                                                  // puffs: cauliflower lumps with ragged, wispy rims
        vec3 v = kVoronoi(c*2.6 + so); float bil = 1. - v.x; float f1 = kFbm(c*1.7 + so), f2 = kFbm(c*5. + so*1.3 + f1*1.5);
        float d = (1. - r*1.05) + (f1 - .5)*1.2 + (bil - .6)*.45 + (f2 - .5)*.35;
        float a = smoothstep(.0, .8, d)*edge;
        return vec4(a, clamp(.5 + (bil - .55)*.9 + (f2 - .5)*.7, 0., 1.), f2, 1.); }
      if(cell.y < 2.5){                                                  // jets: a finger of water, thick at the root, torn into strands and beads at the tip (tip = +y)
        float v = c.y*.5 + .5, w = kFbm(vec2(v*2.2 + so.x, so.y));
        float ax = (w - .5)*.5*v, hw = .42*pow(1. - v, 1.25) + .035, dx = abs(c.x - ax);
        float st = kFbm(vec2((c.x - ax)*11. + so.x, v*2.2 + so.y)), st2 = kFbm(vec2(c.x*30. + so.y, v*4.));
        float body = (1. - smoothstep(hw*.35, hw, dx))*smoothstep(0., .14, v)*(1. - smoothstep(.8, .98, v));
        float a = body*smoothstep(.2, .62, st*.7 + st2*.35 + (1. - v)*.3);
        vec3 vo = kVoronoi(c*vec2(11., 8.) + so); a = max(a, (1. - smoothstep(.1, .26, vo.x))*step(.5, vo.z)*(1. - smoothstep(hw + .05, hw + .35, dx))*smoothstep(.25, .6, v)*(1. - smoothstep(.85, 1., v))*.9);
        return vec4(a, clamp(.5 + st2*.6, 0., 1.), st, 1.); }
      { vec3 v = kVoronoi(c*7. + so), v2 = kVoronoi(c*15. + so*2.); float f = kFbm(c*2.3 + so);             // spray: clumps of droplets in a veil
        float d = (1. - r) + (f - .5)*1.3;
        float a = smoothstep(.0, .7, d)*(.6 + .4*f) + (1. - smoothstep(.1, .34, v.x))*smoothstep(.0, .3, d)*.35 + (1. - smoothstep(.1, .3, v2.x))*smoothstep(.1, .5, d)*.3*step(.4, v2.z);
        return vec4(clamp(a, 0., 1.)*edge, clamp(.45 + f*.6, 0., 1.), v.z, 1.); } }`, { repeat: false });
}
const SOFT_VERT = K.GLSL.fog + PGLSL + PU_DECL + /* glsl */`
attribute vec4 aS, aK; attribute vec3 aP; uniform vec4 uRainP; varying vec4 vUV; varying vec4 vCol; varying vec3 vEm; varying vec3 vWP; varying vec2 vQ;
void main(){
  float kind = aK.x, t = uTime, sz = 1., alpha = 0., row = 0., stretch = 1., rot = aS.w*6.2832 + t*(aS.z - .5)*.4;
  vec3 wp = vec3(0.), vel = vec3(0., 1., 0.), col = vec3(.93), em = vec3(0.);
  vec3 rn = normalize(aS.xyz*2. - 1. + 1e-3); bool along = false;
  if(kind < .5){                                                   // sooty smoke rolling off the far half of the fire
    float L = aK.y, ph = fract(t/L + aS.w), age = ph*L, pw; { float f_ = clamp(age/${HDT.toFixed(3)}, 0., 10.99); int i_ = int(f_); pw = mix(uFB[i_], uFB[i_+1], f_ - float(i_)); }
    if(pw > .01 && uFQ.w > .5){ float ub = mix(.3, 1., aS.x)*max(uFP.y, .4); vec3 c = bz(uFA, uFC, uFE, ub), Tn = normalize(bzD(uFA, uFC, uFE, ub)), hs; HIST(uFH, age, hs)
      float Rl = mix(uFQ.z, uFP.w, pow(ub, .72)); vec3 sd = normalize(rn - Tn*dot(rn, Tn) + vec3(0., .5, 0.));
      vec3 p0 = c + sd*Rl*(.75 + .4*aS.z) + hs*(1. - ub*uFQ.y); vec3 v0 = Tn*(7. + 9.*aS.y)*(1. - .4*ub) + sd*2.5;
      wp = dragPos(p0, v0, 1.1, -3.2, uWindV*.5, age); sz = (.9 + 3.6*sqrt(ph))*(.6 + .8*aS.z)*(.5 + Rl*.3);
      alpha = .24*smoothstep(0., .1, ph)*pow(1. - ph, 1.4)*smoothstep(.35, .8, pw); col = vec3(.085, .07, .062); em = vec3(1., .3, .06)*1.1*(1. - smoothstep(0., .22, ph)); }
  } else if(kind < 1.5){                                           // steam: lake water flashing to vapour round the fire-hot body
    int sl = int(aK.w + .5); vec4 ev = sl == 0 ? uEv[0] : sl == 1 ? uEv[1] : sl == 2 ? uEv[2] : uEv[3]; float dur = sl == 0 ? uEvD.x : sl == 1 ? uEvD.y : sl == 2 ? uEvD.z : uEvD.w;
    float age = t - ev.z - aS.w*dur, L = aK.y;
    if(age > 0. && age < L && ev.w > 0.){ float ph = age/L, S = ev.w, sS = sqrt(S), a = aS.x*6.2832; vec3 rd = vec3(cos(a), 0., sin(a));
      vec3 p0 = vec3(ev.x, .6, ev.y) + rd*S*(1.6 + 3.2*sqrt(aS.y)); vec3 v0 = vec3(0., (3.5 + 7.*aS.z)*sS, 0.) + rd*(1.5 + 4.*aS.y);
      wp = dragPos(p0, v0, .8, -1.1, uWindV*.5, age); wp.xz += vec2(sin(age*.9 + aS.y*20.), cos(age*.8 + aS.x*17.))*.8*age;
      sz = (1.4 + 5.5*pow(ph, .6))*sS*(.65 + .7*aS.z); alpha = (sl == 1 ? .15 : .1)*smoothstep(0., .08, ph)*pow(1. - ph, 1.4);
      vec3 hotc = sl == 3 || (sl == 1 && aS.x > .5) ? vec3(1., .72, .3) : vec3(1., .34, .08); em = hotc*(sl == 1 ? .65 : .5)*(1. - smoothstep(0., .3, ph))*step(aS.w, .85); }
  } else if(kind < 2.5){                                           // mist curtains rolling out low over the water
    int sl = int(aK.w + .5); vec4 ev = sl == 0 ? uEv[0] : sl == 1 ? uEv[1] : sl == 2 ? uEv[2] : uEv[3];
    float age = t - ev.z - .1 - aS.w*.7, L = aK.y;
    if(age > 0. && age < L && ev.w > 0.){ float ph = age/L, S = ev.w, sS = sqrt(S), a = aS.x*6.2832; vec3 rd = vec3(cos(a), 0., sin(a));
      float rr = S*(2.5 + 12.*(1. - exp(-age*.5))*(.35 + .9*aS.y)); sz = (3. + 8.*(1. - exp(-age*.55)))*sS*(.6 + .7*aS.z);
      wp = vec3(ev.x, 0., ev.y) + rd*rr + vec3(0., sz*.4 + age*.9*aS.z, 0.) + uWindV*age*.35;
      alpha = .11*smoothstep(0., .07, ph)*pow(1. - ph, 1.5); }
  } else if(kind < 3.5){                                           // the crown: fingers of water flung up and outward, falling back in torn strands
    int sl = int(aK.w + .5); vec4 ev = sl == 0 ? uEv[0] : sl == 1 ? uEv[1] : sl == 2 ? uEv[2] : uEv[3];
    float age = t - ev.z - .15 - aS.w*1.3;
    if(age > 0. && ev.w > 0.){ float S = ev.w, sS = sqrt(S), a = aS.x*6.2832; vec3 rd = vec3(cos(a), 0., sin(a));
      vec3 v0 = rd*(1.5 + 4.5*aS.z)*sS + vec3(0., (9. + 13.*aS.y)*sS, 0.); vec3 p0 = vec3(ev.x, 0., ev.y) + rd*S*(1.6 + 2.6*aS.z);
      wp = dragPos(p0, v0, .4, 9.8, uWindV*.3, age); vel = dragVel(v0, .4, 9.8, uWindV*.3, age);
      sz = (.55 + 1.1*aS.z)*sS*(1. + .3*age); stretch = 2.6 + .05*length(vel); row = 2.; along = true;
      alpha = .3*smoothstep(.2, .9, age)*(1. - smoothstep(2.6, 5., age))*smoothstep(-2., .5, wp.y); col = vec3(.93, .98, 1.); }
  } else if(kind < 4.5){                                           // the white heart of the column: spray driven straight up
    int sl = int(aK.w + .5); vec4 ev = sl == 0 ? uEv[0] : sl == 1 ? uEv[1] : sl == 2 ? uEv[2] : uEv[3];
    float age = t - ev.z - aS.w*aS.w*1.5;
    if(age > 0. && ev.w > 0.){ float S = ev.w, sS = sqrt(S), a = aS.x*6.2832; vec3 rd = vec3(cos(a), 0., sin(a));
      vec3 v0 = rd*(1.5 + 6.*aS.z)*sS + vec3(0., (8. + 15.*aS.y)*sS, 0.); vec3 p0 = vec3(ev.x, 0., ev.y) + rd*S*(1.5 + 1.8*aS.z);
      wp = dragPos(p0, v0, .8, 9.8, uWindV*.4, age); vel = dragVel(v0, .8, 9.8, uWindV*.4, age);
      sz = (.6 + 1.3*aS.z)*sS*(1. + .5*age); row = 3.; stretch = 1.35; along = true;
      alpha = .2*smoothstep(0., .1, age)*(1. - smoothstep(1.6, 4., age))*smoothstep(-2., .5, wp.y); col = vec3(.96, .99, 1.); }
  } else if(kind < 5.5){                                           // the collision: a ring of vapour torn out of the cloud
    float age = t - uImp.w - aS.w*.12, L = aK.y;
    if(age > 0. && age < L){ float ph = age/L, a = aS.x*6.2832;
      float rr = (20. + 250.*(1. - exp(-age*1.05)))*(.9 + .2*aS.y); sz = (7. + 30.*(1. - exp(-age*.7)))*(.6 + .8*aS.z);
      wp = uImp.xyz + vec3(cos(a)*rr, (aS.z - .5)*.12*rr + 6.*sin(a*3. + aS.y*6.), sin(a)*rr);
      alpha = .14*smoothstep(0., .05, ph)*pow(1. - ph, 1.5); col = vec3(1.25, 1.27, 1.32); em = vec3(1., .66, .36)*1.3*exp(-age*1.6); }
  } else if(kind < 6.5){                                           // rain on warm stone: wisps lifting off terraces and roofs
    float L = aK.y, ph = fract(t/L + aS.w), age = ph*L;
    if(uRainP.y > .02){ wp = aP + vec3(0., .2 + age*(.25 + .5*aS.y), 0.) + uWindV*age*.12 + vec3(sin(age*.7 + aS.x*20.), 0., cos(age*.6 + aS.z*20.))*.5;
      sz = (.7 + 2.6*ph)*(.6 + .8*aS.z); alpha = .13*uRainP.y*smoothstep(0., .15, ph)*pow(1. - ph, 1.2); }
  } else if(kind < 7.5){                                           // ionised vapour shed by the clash
    float L = aK.y, ph = fract(t/L + aS.w), age = ph*L, tb = t - age;
    float pw = smoothstep(uBallT.x, uBallT.x + .5, tb)*(1. - smoothstep(uBallT.y, uBallT.y + .1, tb));
    if(pw > .01){ vec3 d = normalize(rn + vec3(0., .3, 0.)); wp = dragPos(uBall.xyz + d*uBall.w*.9, d*(6. + 12.*aS.x), .9, -1.5, uWindV*.5, age);
      sz = (1.5 + 6.*sqrt(ph))*(.6 + .8*aS.z); alpha = .1*pw*smoothstep(0., .1, ph)*pow(1. - ph, 1.4);
      col = vec3(.9, .9, .92); em = mix(vec3(1., .45, .12), vec3(1., .85, .55), step(.5, aS.y))*.5*(1. - smoothstep(0., .3, ph)); }
  }
  vec4 mv = viewMatrix*vec4(wp, 1.); vec2 ax = vec2(sin(rot), cos(rot));
  if(along){ vec3 vv = mat3(viewMatrix)*vel; ax = length(vv.xy) > 1e-4 ? normalize(vv.xy) : vec2(0., 1.); }
  alpha *= smoothstep(1.5 + sz*.6, 5. + sz*1.6, -mv.z);
  mv.xy += ax*position.y*sz*stretch + vec2(ax.y, -ax.x)*position.x*sz;
  float cell = floor(fract(aS.y*7.77 + aS.x)*(row < 1.5 ? 8. : 4.)); vec2 co = row < 1.5 ? vec2(mod(cell, 4.), floor(cell/4.)) : vec2(cell, row);
  vUV = vec4(co*.25, row > 1.5 ? 1. : 0., 0.); vQ = position.xy; vCol = vec4(col, alpha); vEm = em; vWP = wp;
  gl_Position = alpha > .003 ? projectionMatrix*mv : vec4(0., 0., 2., 1.); }`;
const SOFT_FRAG = /* glsl */`uniform sampler2D tAtlas; varying vec4 vUV; varying vec4 vCol; varying vec3 vEm; varying vec3 vWP; varying vec2 vQ;
void main(){ vec4 tx = texture2D(tAtlas, vUV.xy + (.5 + vQ*.485)*.25); float a = tx.r*vCol.a; if(a < .003) discard;
  vec3 nv = normalize(vec3(vQ*.8 + (tx.gb - .5)*vec2(.7, .7), .7)); vec3 nW = nv*mat3(viewMatrix);
  float wrap = dot(nW, uSunDir)*.5 + .5; vec3 rd = normalize(vWP - cameraPosition);
  vec3 L = uSunCol*.3183*(.4 + .7*wrap*wrap) + uSkyCol*.7 + uGndCol*.2;
  L += uSunCol*.3*pow(max(dot(rd, uSunDir), 0.), 4.)*(1. - tx.r*.7);                           // sun through the thin rims
  L = mix(L, uSunCol*.3183*(.75 + .35*wrap) + uSkyCol*.5, vUV.z);                              // water: bright, hardly shaded
  vec3 col = vCol.rgb*L*mix(.8 + .3*tx.g, .9 + .2*tx.g, vUV.z) + vEm*(.5 + .7*tx.g);
  float fg = kFogAmt(vWP); col = mix(col, kFogColor(rd), fg*.9);
  gl_FragColor = vec4(col*a, a); }`;
part('soft', {
  init() {
    tex.atlas = bakeAtlas(); this.uRainP = { value: new V4() };
    const rnd = K.rng(6011), mat = K.shaderMat(Object.assign({ uniforms: Object.assign({ tAtlas: { value: tex.atlas }, uRainP: this.uRainP }, PUf), vertexShader: SOFT_VERT, fragmentShader: SOFT_FRAG }, PRE));
    this.mat = mat;
    const grp = (n, f, ro = 28) => { const g = quadGeo(n, (i, s, k, p) => { s[0] = rnd(); s[1] = rnd(); s[2] = rnd(); s[3] = rnd(); f(i, k, p); }); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.visible = false; m.renderOrder = ro; K.scene.add(m); return m; };
    const set = (k, a, b, c, d) => { k[0] = a; k[1] = b; k[2] = c; k[3] = d; };
    this.smoke = grp(300, (i, k) => set(k, 0, 1.8 + 1.6 * rnd(), 0, 0), 29);
    // per water event: steam, mist curtain, sheets, spray (sizes follow the event size in the shader)
    this.ev = [0, 1, 2, 3].map(sl => { const big = sl < 2; return grp(big ? 900 : 480, (i, k) => { const n = big ? 900 : 480, f = i / n;
      if (f < .5) set(k, 1, 4 + 4.5 * rnd(), 0, sl); else if (f < .62) set(k, 2, 7 + 5 * rnd(), 0, sl); else if (f < .92) set(k, 3, 0, 0, sl); else set(k, 4, 0, 0, sl); }, 27); });
    this.ring = grp(520, (i, k) => set(k, 5, 2.6 + 1.8 * rnd(), 0, 0), 32);
    this.clash = grp(220, (i, k) => set(k, 7, 2 + 2.5 * rnd(), 0, 0), 33);
    this.grp = grp;
  },
  update(F) {
    const t = F.t, sp = film.splashes;
    this.smoke.visible = S.beam[0].trail;
    for (let i = 0; i < 4; i++) { const e = sp[i]; this.ev[i].visible = !!e && t > e.t0 && t < e.t0 + 16; }
    this.ring.visible = S.tb > 0 && S.tb < 7.5;
    this.clash.visible = (t > T.clash0 && t < T.clash1 + 4.6) || (t > T.charge && t < T.impact + .3);
    // how long the hot body keeps boiling the lake at each event
    PU.uEvD.value.set(4.2, 4.6, 3.4, 3.4);
    this.uRainP.value.set(K.env.rain || 0, Math.max(K.env.rain || 0, (K.env.wet || 0) * .7 * (1 - smooth(76, 82, t))), 0, 0);
  }
});

// ---------------------------------------------------------------- glows: a small dynamic pool of soft halos (jaws, plasma, flashes inside the cloud) and light under the water
const NGLOW = 24, glowArr = new Float32Array(NGLOW * 8); let nGlow = 0;
// kind 0 = round halo facing the camera · 1 = flat patch on the lake (light from below, broken by ripples) · 2 = cloud lit from inside
function addGlow(p, size, r, g, b, kind = 0) { if (nGlow >= NGLOW) return; const q = nGlow++ * 8; glowArr[q] = p.x; glowArr[q + 1] = p.y; glowArr[q + 2] = p.z; glowArr[q + 3] = size; glowArr[q + 4] = r; glowArr[q + 5] = g; glowArr[q + 6] = b; glowArr[q + 7] = kind; }
fx.addGlow = addGlow;
// light under the lake: shallow domes that ride just above the heaving surface (the lake writes depth, so a flat patch at y = 0 would drown)
const NLAKE = 44, lakeArr = new Float32Array(NLAKE * 8); let nLake = 0;
function addLake(x, z, R, H, r, g, b) { if (nLake >= NLAKE) return; const q = nLake++ * 8; lakeArr[q] = x; lakeArr[q + 1] = z; lakeArr[q + 2] = R; lakeArr[q + 3] = H; lakeArr[q + 4] = r; lakeArr[q + 5] = g; lakeArr[q + 6] = b; lakeArr[q + 7] = nLake * .37; }
part('glows', {
  init() {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const ib = this.ib = new THREE.InstancedInterleavedBuffer(glowArr, 8); ib.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aG', new THREE.InterleavedBufferAttribute(ib, 4, 0)); g.setAttribute('aC', new THREE.InterleavedBufferAttribute(ib, 4, 4));
    const m = K.shaderMat(Object.assign({ uniforms: {}, vertexShader: K.GLSL.fog + /* glsl */`
      attribute vec4 aG, aC; varying vec3 vC; varying vec3 vQ; varying vec3 vWP;
      void main(){ vec3 wp = aG.xyz; float sz = aG.w; vQ = vec3(position.xy, aC.w); vC = aC.rgb*(1. - kFogAmt(wp)*.8);
        if(aC.w > .5 && aC.w < 1.5){ wp += vec3(position.x, 0., position.y)*sz; vWP = wp; gl_Position = projectionMatrix*viewMatrix*vec4(wp, 1.); }
        else { vec3 toC = cameraPosition - wp; float d = length(toC); wp += toC/d*min(sz*.55, d*.5)*(aC.w < .5 ? 1. : 0.);      // pulled toward the lens so it does not cut into what it lights
          vec4 mv = viewMatrix*vec4(wp, 1.); mv.xy += position.xy*sz; vWP = wp + vec3(position.xy*sz, 0.); gl_Position = projectionMatrix*mv; } }`,
      fragmentShader: /* glsl */`varying vec3 vC; varying vec3 vQ; varying vec3 vWP;
      void main(){ float r = length(vQ.xy); if(r > 1.) discard; float f = 1. - r; float a;
        if(vQ.z < .5) a = f*f*f*(.6 + 2.4*f*f*f);
        else if(vQ.z < 1.5){ vec2 x = vWP.xz; float c1 = texture2D(uNoiseTex, x*.031 + vec2(uTime*.021, uTime*.013)).b, c2 = texture2D(uNoiseTex, x*.047 - vec2(uTime*.017, -uTime*.024)).b;
          float ca = pow(clamp(1.25 - abs(c1 - c2)*5.5, 0., 1.), 3.) ; float fb = texture2D(uNoiseTex, x*.012 + uTime*.01).r;
          vec3 rd = normalize(vWP - cameraPosition); float fres = 1. - .75*pow(1. - abs(rd.y), 4.);
          a = f*f*(3. - 2.*f)*(.3 + 1.5*ca*(.4 + fb))*fres; }
        else { float n = texture2D(uNoiseTex, vQ.xy*.35 + vWP.xz*.0004).r, n2 = texture2D(uNoiseTex, vQ.xy*.9 + .3).g; a = f*f*(.35 + 1.6*n*n + .6*n2*f); }
        gl_FragColor = vec4(vC*a, 0.); }` }, PRE));
    const mesh = this.mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 26; mesh.visible = false; K.scene.add(mesh); this.g = g;
    { const pos = [], idx = [], NR = 7, NA = 20; pos.push(0, 0, 0); for (let i = 1; i <= NR; i++) for (let j = 0; j < NA; j++) { const a = j / NA * TAU, r = i / NR; pos.push(Math.cos(a) * r, Math.sin(a) * r, 0); }
      for (let j = 0; j < NA; j++) idx.push(0, 1 + j, 1 + (j + 1) % NA); for (let i = 1; i < NR; i++) for (let j = 0; j < NA; j++) { const a = 1 + (i - 1) * NA + j, b = 1 + (i - 1) * NA + (j + 1) % NA, c = a + NA, d = b + NA; idx.push(a, c, b, b, c, d); }
      const g2 = new THREE.InstancedBufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g2.setIndex(idx);
      const ib2 = this.ibL = new THREE.InstancedInterleavedBuffer(lakeArr, 8); ib2.setUsage(THREE.DynamicDrawUsage);
      g2.setAttribute('aG', new THREE.InterleavedBufferAttribute(ib2, 4, 0)); g2.setAttribute('aC', new THREE.InterleavedBufferAttribute(ib2, 4, 4));
      const m2 = K.shaderMat(Object.assign({ uniforms: {}, vertexShader: K.GLSL.fog + /* glsl */`
        attribute vec4 aG, aC; varying vec3 vC; varying vec3 vQ; varying vec3 vWP;
        void main(){ float r2 = dot(position.xy, position.xy), k = (1. - r2); vec3 wp = vec3(aG.x + position.x*aG.z, -.35 + aG.w*k*k, aG.y + position.y*aG.z);
          vQ = vec3(position.xy, aC.w); vC = aC.rgb*(1. - kFogAmt(wp)*.8); vWP = wp; gl_Position = projectionMatrix*viewMatrix*vec4(wp, 1.); }`,
        fragmentShader: /* glsl */`varying vec3 vC; varying vec3 vQ; varying vec3 vWP;
        void main(){ float r = length(vQ.xy), f = max(1. - r, 0.); vec2 x = vWP.xz;
          float c1 = texture2D(uNoiseTex, x*.027 + vec2(uTime*.031, uTime*.019) + vQ.z).b, c2 = texture2D(uNoiseTex, x*.041 - vec2(uTime*.027, -uTime*.034)).b;
          float ca = pow(clamp(1.3 - abs(c1 - c2)*5., 0., 1.), 3.), fb = texture2D(uNoiseTex, x*.011 + uTime*.013).r;       // light broken up by the ripples above it
          float a = f*f*(3. - 2.*f)*(.45 + 1.5*ca*(.35 + fb));
          gl_FragColor = vec4(vC*a, 0.); }` }, PRE));
      const lm = this.lake = new THREE.Mesh(g2, m2); lm.frustumCulled = false; lm.renderOrder = -10; lm.visible = false; K.scene.add(lm); this.gL = g2; }
  },
  update(F) {
    const t = F.t, B = S.ball;
    // the jaws glow while they breathe
    for (let i = 0; i < 2; i++) { const b = S.beam[i]; if (!b.on) continue; const k = b.pow * Math.min(1, b.pk * 1.1) * Math.max(0, 1 - b.tail * 3) * .8; if (k > .01) { _v[0].copy(b.A).addScaledVector(b.d0, 2.2); i ? addGlow(_v[0], 7, 1.6 * k, 1.3 * k, .8 * k) : addGlow(_v[0], 6, 1.5 * k, .55 * k, .12 * k); } }
    if (B.on) addGlow(B.c, B.R * 3.2, .1 * B.pow, .08 * B.pow, .05 * B.pow);
    // ---- light under the lake: the red loong smoulders below the surface before it erupts; red and gold boil and flash while they fight down there
    nLake = 0;
    if (S.hasD && (t < 9 || (t > 59.8 && t < 67.5))) { const L = S.light[2]; let wsum = 0; const c = _v[1].set(0, 0, 0); let cr = 0, cg = 0, cb = 0; const boil = K.water && K.water.boil;
      for (let d = 0; d < 2; d++) { const D = d ? K.rival : K.dragon; if (d && !F.rival.vis) continue;
        const fight = smooth(59.8, 60.8, t) * (1 - smooth(66, 67.5, t));     // a smoulder before the eruption, a furnace while they fight below
        for (let s = 0; s <= 144; s += 12) { const p = D.spine(s, _v[0]); if (p.y > -1.2) continue; const dep = -p.y, k = (.3 + 1.1 * fight) * sat((dep - 1.2) / 4) * Math.exp(-dep / 90) * (1 - s / 200) * (.65 + .35 * Math.sin(t * 6.3 + s * .23 + d * 2));
          if (t < 9 && s > 48) continue; const I = k * (s === 0 ? 1.8 : 1), rad = 6 + Math.min(dep, 45) * .3, H = .55 + (boil ? 5.5 * boil(p.x, p.z, t) : 0) + (t < T.rise + 2 ? 2.2 * smooth(T.rise - 1.3, T.rise, t) * Math.exp(-((p.x - P.rise.x) ** 2 + (p.z - P.rise.z) ** 2) / 90) : 0);
          if (d) { addLake(p.x, p.z, rad, H, 1.9 * I, 1.25 * I, .36 * I); if (s % 36 === 0) addGlow(_v[2].set(p.x, 3 + 4 * fight, p.z), rad * (.9 + .6 * fight), (.4 + .1 * fight) * I, (.27 + .07 * fight) * I, (.08 + .02 * fight) * I); cr += 1 * I; cg += .7 * I; cb += .25 * I; }
          else { addLake(p.x, p.z, rad, H, 2.4 * I, .36 * I, .05 * I); if (s % 36 === 0) addGlow(_v[2].set(p.x, 3 + 4 * fight, p.z), rad * (.9 + .6 * fight), (.5 + .12 * fight) * I, (.08 + .02 * fight) * I, (.012 + .004 * fight) * I); cr += 1 * I; cg += .22 * I; cb += .04 * I; }
          c.addScaledVector(p, I); wsum += I; } }
      // blows landing under water: white-gold flashes between the two heads
      if (t > T.plunge + .25 && t < T.burst + .1) { for (let j = 0; j < 2; j++) { const k = Math.floor(t / .23) - j, a = t - k * .23; if (h1(k, 91) > .62) continue;
          const u = h1(k, 92), I = 2.6 * Math.exp(-a * 11) * smooth(0, .03, a), p = _v[0].copy(F.dragon.p).lerp(F.rival.p, u); p.x += (h1(k, 93) - .5) * 14; p.z += (h1(k, 94) - .5) * 14;
          addLake(p.x, p.z, 16 + 12 * h1(k, 95), 6, 3 * I, 2.5 * I, 1.7 * I); addGlow(_v[2].set(p.x, 3, p.z), 16, 1.1 * I, .9 * I, .6 * I); c.addScaledVector(p, I * 2); wsum += I * 2; cr += 2 * I; cg += 1.7 * I; cb += 1.2 * I; } }
      if (wsum > .01 && L.i < 1) { L.p.copy(c).multiplyScalar(1 / wsum); L.p.y = 3; const m = Math.max(cr, cg, cb); L.c.setRGB(cr / m, cg / m, cb / m); L.i = Math.min(wsum, 4) * 260; } }
    this.lake.visible = nLake > 0; this.gL.instanceCount = nLake; if (nLake) { this.ibL.clearUpdateRanges(); this.ibL.addUpdateRange(0, nLake * 8); this.ibL.needsUpdate = true; }
    for (const f of fx.glowMakers) f(F);
    this.mesh.visible = nGlow > 0; this.g.instanceCount = nGlow; if (nGlow) { this.ib.clearUpdateRanges(); this.ib.addUpdateRange(0, nGlow * 8); this.ib.needsUpdate = true; }
  }
});
fx.glowMakers = [];

// ---------------------------------------------------------------- 5 + 6. lightning: the forks of the collision, bolts of the storm
part('lightning', {
  init() {
    // where the collision's forks ground themselves: the pagoda finial and the pillar tops round Temple Peak, then open air
    const tg = this.targets = []; const PG = K.arch && K.arch.pagoda;
    if (PG && PG.tiers && PG.tiers.length) tg.push(new V3(PG.x, PG.tiers[PG.tiers.length - 1].topY, PG.z)); else tg.push(new V3(0, 178, 0));
    for (const n of ['needleE', 'needleW', 'wallR', 'wallL', 'shelf']) { const s = W[n]; if (s) tg.push(new V3(s.x + s.topR * .3, s.h + 1, s.z)); }
    const near = W.spires.filter(s => s.name[0] === 'p').map(s => ({ s, d: Math.hypot(s.x - P.impact.x, s.z - P.impact.z) })).sort((a, b) => a.d - b.d).slice(0, 5); for (const n of near) tg.push(new V3(n.s.x, n.s.h + 1, n.s.z));
    this.nGround = tg.length; const r = K.rng(6021);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + r(), el = -.5 + 1.1 * r(), d = 150 + 230 * r(); tg.push(new V3(P.impact.x + Math.cos(a) * Math.cos(el) * d, P.impact.y + Math.sin(el) * d, P.impact.z + Math.sin(a) * Math.cos(el) * d)); }
    fx.boltMakers.push(F => this.bolts(F));
  },
  strobe(a, sd) { return Math.exp(-a * 9) + .75 * Math.exp(-Math.pow((a - .11 - .05 * h1(sd, 41)) / .022, 2)) + .5 * Math.exp(-Math.pow((a - .24 - .08 * h1(sd, 42)) / .03, 2)) + .12 * Math.exp(-a * 3.2); },
  bolts(F) {
    const t = F.t, tb = S.tb, e = K.env, L = S.light[3]; let flash = 0; fx.bolt.amt = 0;
    // ---- the collision: forks strike outward and down to the pillar tops
    if (tb > -.01 && tb < 2.1) { const tg = this.targets; let li = 0;
      for (let j = 0; j < tg.length; j++) { const ts = j < 3 ? .02 * j : .06 + (j < this.nGround ? .9 : .6) * h1(j, 51), a = tb - ts; if (a < 0 || a > .7) continue;
        const st = this.strobe(a, j * 7), sd = j * 977 + (a < .09 ? 0 : a < .2 ? 1 : 2), ground = j < this.nGround;
        const s = _v[0].copy(tg[j]).sub(P.impact).normalize().multiplyScalar(5 + 8 * Math.min(tb, 1)).add(P.impact);
        addBolt(sd, s, tg[j], { lv: ground ? 6 : 5, disp: .1, rough: .56, w: ground ? .34 : .22, I: (ground ? 70 : 38) * st, col: j % 3 === 1 ? 0 : 1, taper: ground ? .25 : .9, br: ground ? 5 : 3, brLen: .3, grav: .5, glow: 1 });
        if (ground && st > .25) addGlow(tg[j], 9, 2.2 * st, 2.3 * st, 2.8 * st);
        flash = Math.max(flash, st * (ground ? 1 : .5)); li += st; }
      if (li > .02) { L.p.set(P.impact.x, P.impact.y - 20, P.impact.z); L.c.setRGB(.72, .82, 1); L.i = Math.min(li, 3) * 60000; } }
    // ---- storm: bolts inside and below the cloud, in time buckets
    const st = e.storm;
    if (st > .5 && t < T.impact - .5) { const PER = .95, cam = F.cam, az0 = Math.atan2(cam.tgt.x - cam.pos.x, -(cam.tgt.z - cam.pos.z));
      for (let k = Math.floor(t / PER) - 1; k <= Math.floor(t / PER); k++) { if (h1(k, 61) > (st - .42) * 1.45) continue; const ts = k * PER + .4 * h1(k, 62), a = t - ts; if (a < 0 || a > .62) continue;
        const s = this.strobe(a, k), az = az0 + (h1(k, 63) - .5) * 1.5, d = 330 + 950 * h1(k, 64) * h1(k, 65);
        const top = _v[0].set(cam.pos.x + Math.sin(az) * d, 700 + 170 * h1(k, 66), cam.pos.z - Math.cos(az) * d), end = _v[1];
        let hit = null; if (h1(k, 67) < .5) { let bd = 420; for (const sp of W.spires) { const dd = Math.hypot(sp.x - top.x, sp.z - top.z); if (dd < bd && sp.h > 100) { bd = dd; hit = sp; } } }
        if (hit) end.set(hit.x, hit.h + 1, hit.z); else end.set(top.x + (h1(k, 68) - .5) * 420, top.y - 240 - 330 * h1(k, 69), top.z + (h1(k, 70) - .5) * 420);
        addBolt(k * 7919 + (a < .09 ? 0 : 1), top, end, { lv: 7, disp: .085, rough: .55, w: .9 + .0012 * d, I: 62 * s, col: h1(k, 71) < .3 ? 3 : 1, taper: hit ? .3 : .85, br: 6, brLen: .34, grav: .75, glow: 1 });
        addGlow(top, 200 + 160 * h1(k, 72), .5 * s, .56 * s, .8 * s, 2); if (hit && s > .2) addGlow(end, 22, 2 * s, 2.1 * s, 2.6 * s);
        if (s > flash) { flash = s; fx.bolt.pos.copy(top).lerp(end, .5); }
        if (s >= flash) { const mid = _v[2].copy(top).lerp(end, .6); L.p.copy(mid); L.c.setRGB(.7, .8, 1); const dd = mid.distanceTo(cam.tgt); L.i = s * 2.6 * dd * dd; } } }
    fx.flash = flash; fx.bolt.amt = flash;
  }
});

// ---------------------------------------------------------------- 7. the sun shower
// A top-down height map of the set (Temple Peak, the bridge, Gate Rock) is rendered once at init: rain is stopped by roofs,
// splashes sit on whatever is uppermost (tiles, paving, planks, rock, the lake), eaves drip, warm stone steams.
const HBOX = { x0: -112, x1: 72, z0: -56, z1: 232, NX: 1024, NZ: 1536 };
function bakeHeight() {
  const B = HBOX, float = R.extensions.has('EXT_color_buffer_float');
  const rt = new THREE.WebGLRenderTarget(B.NX, B.NZ, { type: float ? THREE.FloatType : THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true, generateMipmaps: false });
  const cam = new THREE.OrthographicCamera(-(B.x1 - B.x0) / 2, (B.x1 - B.x0) / 2, (B.z1 - B.z0) / 2, -(B.z1 - B.z0) / 2, 1, 700);
  cam.position.set((B.x0 + B.x1) / 2, 600, (B.z0 + B.z1) / 2); cam.up.set(0, 0, -1); cam.lookAt((B.x0 + B.x1) / 2, 0, (B.z0 + B.z1) / 2); cam.updateMatrixWorld();
  const om = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: /* glsl */`varying float vY;
    void main(){ vec4 p = vec4(position, 1.);
      #ifdef USE_INSTANCING
      p = instanceMatrix*p;
      #endif
      vec4 w = modelMatrix*p; vY = w.y; gl_Position = projectionMatrix*viewMatrix*w; }`, fragmentShader: 'varying float vY; void main(){ gl_FragColor = vec4(vY, 0., 0., 1.); }' });
  // only solid, opaque, standard-material meshes count (no leaves, no water, no particles, no sky)
  const hidden = []; K.scene.traverse(o => { if (!o.visible) return; const m = o.material; const solid = o.isMesh && m && !Array.isArray(m) && m.isMeshStandardMaterial && !m.transparent && !(m.alphaTest > 0) && (o.isInstancedMesh || !o.geometry.isInstancedBufferGeometry) && o.layers.test(cam.layers);
    if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && !solid) { hidden.push(o); o.visible = false; } });
  const pRT = R.getRenderTarget(), pAU = R.shadowMap.autoUpdate, pOM = K.scene.overrideMaterial, pBG = K.scene.background, cc = new THREE.Color(); R.getClearColor(cc); const ca = R.getClearAlpha();
  R.shadowMap.autoUpdate = false; K.scene.overrideMaterial = om; K.scene.background = null; R.setRenderTarget(rt); R.setClearColor(new THREE.Color(-1000, 0, 0), 1); R.clear(); R.render(K.scene, cam);
  // read back three windows for the drips and the steam: summit, mid terrace + bridge head, gate terrace
  const wins = [], rd = (cx, cz, half) => { if (!float) return; const tx = B.NX / (B.x1 - B.x0), tz = B.NZ / (B.z1 - B.z0), w = Math.min(320, Math.round(half * 2 * tx)), h = Math.min(320, Math.round(half * 2 * tz));
    const px = Math.max(0, Math.min(B.NX - w, Math.round((cx - B.x0) * tx - w / 2))), py = Math.max(0, Math.min(B.NZ - h, Math.round((B.z1 - cz) * tz - h / 2))), buf = new Float32Array(w * h * 4);
    try { R.readRenderTargetPixels(rt, px, py, w, h, buf); wins.push({ px, py, w, h, buf }); } catch (e) { } };
  rd(0, 0, 28); rd(2, 46, 28); rd(-62, 190, 28);
  R.setRenderTarget(pRT); R.setClearColor(cc, ca); R.shadowMap.autoUpdate = pAU; K.scene.overrideMaterial = pOM; K.scene.background = pBG; for (const o of hidden) o.visible = true; om.dispose();
  const toWorld = (win, i, j, out) => out.set(B.x0 + (win.px + i + .5) / B.NX * (B.x1 - B.x0), win.buf[(j * win.w + i) * 4], B.z1 - (win.py + j + .5) / B.NZ * (B.z1 - B.z0));
  return { tex: rt.texture, box: new V4(B.x0, B.z1, 1 / (B.x1 - B.x0), -1 / (B.z1 - B.z0)), wins, toWorld };
}
const HGLSL = /* glsl */`uniform sampler2D tHgt; uniform vec4 uHBox;
float hgt(vec2 xz){ vec2 uv = (xz - uHBox.xy)*uHBox.zw; if(uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) return -1000.; return texture2D(tHgt, uv).r; }
`;
function bakeRainTex() {    // tileable veil of streaks: r = fine streaks, g = clumping of the curtain
  return K.bake(512, 512, /* glsl */`
    float pn(vec2 p, vec2 per){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
      float a = kHash12(mod(i, per)), b = kHash12(mod(i+vec2(1,0), per)), c = kHash12(mod(i+vec2(0,1), per)), d = kHash12(mod(i+vec2(1,1), per)); return mix(mix(a,b,f.x), mix(c,d,f.x), f.y); }
    vec4 bake(vec2 uv){ float s = 0.;
      for(int l=0;l<3;l++){ float n = 90.*pow(1.7, float(l)), col = floor(uv.x*n), h = kHash12(vec2(col, float(l)*7.)), h2 = kHash12(vec2(col, 3. + float(l)));
        float y = fract(uv.y*(1. + floor(h2*3.)) + h), len = .08 + .22*h2; float seg = smoothstep(0., .02, y)*(1. - smoothstep(len*.6, len, y));
        float x = abs(fract(uv.x*n) - .5); s += seg*(1. - smoothstep(.12, .42, x))*step(.45, h)*(.5 + .5*h2)/(1. + float(l)*.5); }
      float cl = pn(uv*vec2(6., 2.), vec2(6., 2.))*.6 + pn(uv*vec2(17., 3.) + .3, vec2(17., 3.))*.4;
      return vec4(clamp(s, 0., 1.), cl, 0., 1.); }`);
}
part('rain', {
  init() {
    const H = fx.height = bakeHeight(); this.H = H; const rnd = K.rng(6031);
    const hu = { tHgt: { value: H.tex }, uHBox: { value: H.box } };
    const uRain = this.uRain = { value: new V4() }, uWindR = this.uWindR = { value: new V3() };   // uRain: amount, wet, time, sun gate
    // ---- streaks: a box of drops that travels with the camera (positions wrap, so each drop is a pure function of time)
    { const N = 11000, g = quadGeo(N, (i, s, k) => { s[0] = rnd(); s[1] = rnd(); s[2] = rnd(); s[3] = rnd(); k[0] = .8 + .4 * rnd(); k[1] = rnd(); k[2] = rnd(); k[3] = rnd(); });
      const m = K.shaderMat(Object.assign({ uniforms: Object.assign({ uRain, uWindR, uRes }, hu), vertexShader: K.GLSL.fog + HGLSL + /* glsl */`
        attribute vec4 aS, aK; uniform vec4 uRain; uniform vec3 uWindR; uniform vec2 uRes; varying vec3 vC; varying vec2 vQ;
        const vec3 BOX = vec3(64., 46., 64.);
        void main(){ float sp = 21.*aK.x; vec3 v = vec3(uWindR.x, -1., uWindR.z)*sp;
          vec3 p = aS.xyz*BOX + v*uTime; p = cameraPosition + mod(p - cameraPosition + BOX*.5, BOX) - BOX*.5;
          float on = step(aS.w, uRain.x)*step(hgt(p.xz), p.y - .15);                         // nothing falls through a roof
          vec4 mv = viewMatrix*vec4(p, 1.); vec3 vv = mat3(viewMatrix)*v; vec2 ax = normalize(vv.xy + 1e-5);
          float dist = max(-mv.z, .1), len = (.016 + .012*aK.y)*length(vv.xy) + .02, w = .0045 + .004*aK.z;
          float px = w*projectionMatrix[1][1]*uRes.y*.5/dist, kk = max(1., .75/px);
          vec3 rd = normalize(p - cameraPosition); float mu = dot(rd, uSunDir);
          float ph = .10 + .55*pow(max(mu, 0.), 4.) + .16*pow(max(-mu, 0.), 2.);          // glare toward the sun, a softer return away from it
          float fade = smoothstep(1., 3.5, dist)*(1. - smoothstep(24., 32., length(p - cameraPosition)));
          vC = (uSunCol*ph*uRain.w + uSkyCol*.22)*(.5 + .9*aK.w)*fade*on/kk*(1. - kFogAmt(p)*.7);
          mv.xy += ax*position.y*len + vec2(ax.y, -ax.x)*position.x*w*kk; vQ = position.xy;
          gl_Position = on*fade > .001 ? projectionMatrix*mv : vec4(0., 0., 2., 1.); }`,
        fragmentShader: /* glsl */`varying vec3 vC; varying vec2 vQ;
        void main(){ float a = (1. - vQ.x*vQ.x)*smoothstep(1., .5, abs(vQ.y))*(.55 + .45*smoothstep(-1., 1., vQ.y)); gl_FragColor = vec4(vC*a, 0.); }` }, PRE));
      const mesh = this.streaks = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 44; mesh.visible = false; K.scene.add(mesh); }
    // ---- far veils: curtains of rain standing in the air between the pillars (fixed in the world on a jittered grid)
    { const N = 150, g = quadGeo(N, (i, s, k) => { s[0] = rnd(); s[1] = rnd(); s[2] = rnd(); s[3] = rnd(); k[0] = (i % 12) - 5.5; k[1] = Math.floor(i / 12) - 5.5 + (rnd() - .5); k[2] = rnd(); k[3] = rnd(); });
      tex.rain = bakeRainTex();
      const m = K.shaderMat(Object.assign({ uniforms: { uRain, uWindR, tRain: { value: tex.rain } }, vertexShader: K.GLSL.fog + /* glsl */`
        attribute vec4 aS, aK; uniform vec4 uRain; uniform vec3 uWindR; varying vec3 vC; varying vec4 vUV;
        void main(){ const float G = 46.; vec2 cell = floor(cameraPosition.xz/G) + aK.xy; vec2 c = (cell + .5 + (kHash22(cell) - .5)*.9)*G;
          float d = length(c - cameraPosition.xz); vec2 fw = normalize(c - cameraPosition.xz), rt = vec2(-fw.y, fw.x);
          float W = 46. + 30.*aS.x, Hh = 95. + 50.*aS.y, yc = cameraPosition.y + 10. + (aS.z - .5)*30.;
          vec3 p = vec3(c.x, yc, c.y) + vec3(rt.x, 0., rt.y)*position.x*W + vec3(0., position.y*Hh, 0.);
          p.xz += uWindR.xz*(position.y*Hh)*-1.;                                               // the curtain leans with the wind
          float fade = smoothstep(28., 60., d)*(1. - smoothstep(190., 265., d))*uRain.x*step(.45, kHash12(cell + 3.7))*1.6;   // about half the cells carry a curtain
          vec3 rd = normalize(p - cameraPosition); float mu = dot(rd, uSunDir);
          vC = (uSunCol*(.04 + .22*pow(max(mu, 0.), 3.) + .05*pow(max(-mu, 0.), 2.))*uRain.w + uSkyCol*.08)*fade*(1. - kFogAmt(p)*.6);
          vUV = vec4(position.xy, W/14., Hh/14.); gl_Position = fade > .002 ? projectionMatrix*viewMatrix*vec4(p, 1.) : vec4(0., 0., 2., 1.); }`,
        fragmentShader: /* glsl */`uniform sampler2D tRain; varying vec3 vC; varying vec4 vUV;
        void main(){ vec2 q = vUV.xy; vec2 uv = (q*.5 + .5)*vUV.zw; uv.y += uTime*1.35; vec4 a = texture2D(tRain, uv), b = texture2D(tRain, uv*vec2(.53, .41) + vec2(.37, uTime*.5));
          float edge = (1. - q.x*q.x)*(1. - q.x*q.x)*(1. - pow(abs(q.y), 3.)); float v = (a.r*1.5 + b.r*.9 + .12)*(.35 + 1.1*b.g*a.g);
          gl_FragColor = vec4(vC*v*edge, 0.); }` }, PRE));
      const mesh = this.veils = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 25; mesh.visible = false; K.scene.add(mesh); }
    // ---- splashes where drops land (crowns on roofs, paving and planks; rings on the lake) and drips off the eaves
    const drips = [], steam = []; { const o = new V3(), o2 = new V3();
      for (const w of H.wins) for (let n = 0; n < 9000; n++) { const i = 3 + Math.floor(rnd() * (w.w - 6)), j = 3 + Math.floor(rnd() * (w.h - 6)); H.toWorld(w, i, j, o); if (o.y < 20) continue;
        // an edge: the height falls away by more than 1.2 m within three texels on one side
        let drop = 0; for (const [di, dj] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) { H.toWorld(w, i + di, j + dj, o2); if (o.y - o2.y > 1.2 && o2.y > -900) { drop = Math.max(drop, o.y - o2.y); o.x += (o2.x - o.x) * .5; o.z += (o2.z - o.z) * .5; break; } }
        if (drop > 0 && drips.length < 900 * 4) drips.push(o.x, o.y - .08, o.z, Math.min(drop, 6));
        else if (!drop && steam.length < 260 * 3 && rnd() < .08) { H.toWorld(w, i + 2, j, o2); const sl = Math.abs(o.y - o2.y); H.toWorld(w, i, j + 2, o2); if (sl + Math.abs(o.y - o2.y) < .12) steam.push(o.x, o.y, o.z); } } }
    this.nDrip = drips.length / 4;
    { const N = 7000 + this.nDrip, g = quadGeo(N, (i, s, k, p) => { s[0] = rnd(); s[1] = rnd(); s[2] = rnd(); s[3] = rnd();
        if (i < 7000) { k[0] = 0; k[1] = .22 + .26 * rnd(); k[2] = .022 + .03 * rnd(); k[3] = rnd(); } else { const q = (i - 7000) * 4; k[0] = 1; k[1] = .55 + .9 * rnd(); k[2] = .012 + .01 * rnd(); k[3] = drips[q + 3]; p[0] = drips[q]; p[1] = drips[q + 1]; p[2] = drips[q + 2]; } });
      const m = K.shaderMat(Object.assign({ uniforms: Object.assign({ uRain, uRes }, hu), vertexShader: K.GLSL.fog + HGLSL + /* glsl */`
        attribute vec4 aS, aK; attribute vec3 aP; uniform vec4 uRain; uniform vec2 uRes; varying vec3 vC; varying vec3 vQ;
        void main(){ float kind = aK.x, t = uTime, L = aK.y, ph = fract(t/L + aS.w), cyc = floor(t/L + aS.w); vec3 p; float sz = aK.z, lum = 0., shape = 0., hgtY = 1.; bool flat_ = false;
          if(kind < .5){ const float G = 10.; vec2 h = kHash22(vec2(cyc*.37 + aS.x*91., aS.y*57. + cyc*.11)); float rr = sqrt(h.x)*46.; float an = h.y*6.2832;
            vec2 xz = floor(cameraPosition.xz/G)*G + vec2(cos(an), sin(an))*rr; float y = hgt(xz);
            if(y > -900. && aS.z < uRain.x){ bool lake = y < .06; y = max(y, 0.);
              bool level = abs(hgt(xz + vec2(.4, 0.)) - y) + abs(hgt(xz + vec2(0., .4)) - y) < .05;
              flat_ = lake || (level && aS.w > .4);                                             // rings on the lake and on wet paving, little crowns everywhere else
              p = vec3(xz.x, y + (flat_ ? .03 : sz*.7), xz.y);
              if(flat_){ sz *= (lake ? 3.4 : 1.8)*(.25 + ph); shape = 1.; lum = (1. - ph)*(lake ? .6 : .75); }
              else { sz *= .5 + .9*ph; hgtY = 1.25; lum = (1. - ph)*1.3; } }
          } else { float fall = aK.w, T = sqrt(2.*fall/9.8), a = ph*L;                     // a drip: swells on the eave, lets go, falls, bursts
            if(a < T){ p = aP - vec3(0., 4.9*a*a, 0.); hgtY = 1. + 22.*a; lum = 1.3; } else { p = aP - vec3(0., fall - .03, 0.); float b = (a - T)/max(L - T, .05); sz *= 3. + 9.*b; lum = 1.2*(1. - b); hgtY = .8; }
            lum *= min(uRain.y*1.6, 1.); }
          vec4 mv = viewMatrix*vec4(p, 1.); float dist = max(-mv.z, .1), px = sz*projectionMatrix[1][1]*uRes.y*.5/dist, kk = max(1., 1.1/px);
          vec3 rd = normalize(p - cameraPosition); float mu = dot(rd, uSunDir);
          vC = (uSunCol*(.16 + .5*pow(max(mu, 0.), 3.))*uRain.w + uSkyCol*.4)*lum*max(1./kk, .22)*smoothstep(.6, 2., dist)*(1. - smoothstep(70., 110., dist)*step(kind, .5))*(1. - kFogAmt(p)*.7);
          vQ = vec3(position.xy, shape);
          if(flat_){ vec3 wp = p + vec3(position.x, 0., position.y)*sz*kk; gl_Position = projectionMatrix*viewMatrix*vec4(wp, 1.); }
          else { mv.xy += position.xy*vec2(1., hgtY)*sz*kk; gl_Position = projectionMatrix*mv; }
          if(lum < .003) gl_Position = vec4(0., 0., 2., 1.); }`,
        fragmentShader: /* glsl */`varying vec3 vC; varying vec3 vQ;
        void main(){ float r = length(vQ.xy), a;
          if(vQ.z > .5) a = smoothstep(.45, .78, r)*(1. - smoothstep(.8, 1., r))*.55;                        // ring on water / wet stone
          else { float y = vQ.y*.5 + .5, xw = abs(vQ.x); float wall = exp(-pow((xw - .18 - .62*y)/.1, 2.))*smoothstep(0., .12, y)*(1. - y);                 // a little crown: two thin walls opening upward, a bead at the foot
            a = wall*.9 + exp(-(vQ.x*vQ.x + (y - .1)*(y - .1))*26.)*.7; }
          gl_FragColor = vec4(vC*a, 0.); }` }, PRE));
      const mesh = this.splash = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 43; mesh.visible = false; K.scene.add(mesh); }
    // ---- steam off warm stone (drawn by the soft sprites)
    { const soft = fx.parts.soft; if (soft && soft.ok && steam.length) { let n = 0; const cnt = steam.length / 3;
        this.steam = soft.grp(cnt * 2, (i, k, p) => { const q = (i % cnt) * 3; k[0] = 6; k[1] = 4.5 + 4 * rnd(); k[2] = 0; k[3] = 0; p[0] = steam[q] + (rnd() - .5); p[1] = steam[q + 1]; p[2] = steam[q + 2] + (rnd() - .5); n++; }, 24); } }
    // ---- the rainbow: primary 40.6-42.4 deg and a faint reversed secondary 50.3-53.5 deg round the anti-solar point, on two shells of rain at 140 and 480 m (nearer things stay clear of it, farther ones are veiled by it)
    { const g = new THREE.IcosahedronGeometry(1, 5);
      this.bows = [[140, .42], [480, .58]].map(([rad, wgt], i) => { const u = { uBow: { value: new V4(rad, wgt, 0, 0) } };
        const m = K.shaderMat(Object.assign({ uniforms: u, vertexShader: /* glsl */`uniform vec4 uBow; varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*viewMatrix*vec4(cameraPosition + position*uBow.x, 1.); }`,
          fragmentShader: /* glsl */`uniform vec4 uBow; varying vec3 vD;
          vec3 spectrum(float x){ x = clamp(x, 0., 1.); return clamp(vec3(1.55 - abs(x - .84)*4., 1.3 - abs(x - .5)*3.8, 1.5 - abs(x - .2)*4.2), 0., 1.) + vec3(.5, 0., .8)*clamp(1. - abs(x - .04)*12., 0., 1.)*.45; }
          void main(){ vec3 rd = normalize(vD); float ang = degrees(acos(clamp(dot(rd, -uSunDir), -1., 1.)));
            float x1 = (ang - 40.3)/2.3, w1 = smoothstep(-.3, .12, x1)*(1. - smoothstep(.9, 1.25, x1));
            float x2 = 1. - (ang - 50.)/3.6, w2 = smoothstep(-.25, .15, x2)*(1. - smoothstep(.85, 1.25, x2));
            vec3 c = spectrum(x1)*w1 + spectrum(x2)*w2*.17;
            c += vec3(.75, .9, .8)*.12*(.5 + .5*cos((40.3 - ang)*7.5))*smoothstep(37.6, 40.3, ang)*(1. - smoothstep(40.2, 40.6, ang));   // supernumerary fringes
            c += vec3(.9, .95, 1.)*.06*(1. - smoothstep(30., 40.5, ang));                                       // the sky is brighter inside the bow
            float n = texture2D(uNoiseTex, rd.xz*1.5 + rd.y).r; c *= .7 + .6*n;                                  // rain is uneven
            c *= smoothstep(-.42, -.05, rd.y);
            gl_FragColor = vec4(c*uBow.y*uBow.z*dot(uSunCol, vec3(.1)), 0.); }` }, PRE, { side: THREE.BackSide }));
        const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 22 - i; mesh.visible = false; K.scene.add(mesh); return mesh; }); }
  },
  update(F) {
    const e = K.env, t = F.t, rain = e.rain || 0, wetK = Math.max(rain, (e.wet || 0) * (1 - smooth(75.5, 79, t)) * .8), sunGate = sat(e.sunInt / 3.2) * (1 - .55 * e.storm);
    this.uRain.value.set(rain, wetK, t, .35 + .65 * sunGate); this.uWindR.value.set(e.windDir.x * e.wind * .32, 0, e.windDir.y * e.wind * .32);
    const on = rain > .004; this.streaks.visible = on; this.veils.visible = on; this.splash.visible = on || (wetK > .05 && t > T.rain0);
    if (this.steam) this.steam.visible = wetK > .03 && t > T.rain0 && t < 84;
    const bow = smooth(.02, .4, rain) * (1 - smooth(.5, .97, e.storm)) * sat(e.sunDir.y * 6);
    for (const b of this.bows) { b.visible = bow > .004; b.material.uniforms.uBow.value.z = bow; }
    fx.rainbow = bow;
  }
});

// ---------------------------------------------------------------- 8. the light pool
// air (65) still zeroes K.lights.pt at the end of its update, which runs after ours: apply at the last moment
// (film.late hook and scene.onBeforeRender, both idempotent).
function applyLights() { const pt = K.lights.pt; for (let i = 0; i < 4; i++) { const l = S.light[i], p = pt[i]; p.position.copy(l.p); p.color.copy(l.c); p.intensity = l.i; p.distance = 0; p.decay = 2; } }

K.reg('fx', {
  init() {
    for (const p of parts) { const t0 = performance.now(); try { p.init && p.init(); p.ok = true; } catch (e) { p.ok = false; K.fail('fx.' + p.name + '.init', e); } p.ms = performance.now() - t0; }
    const prevLate = film.late; film.late = F => { prevLate && prevLate(F); if (K.mod.fx && K.mod.fx.ok) applyLights(); };
    const prevOBR = K.scene.onBeforeRender; K.scene.onBeforeRender = function () { prevOBR && prevOBR.apply(this, arguments); if (K.mod.fx && K.mod.fx.ok) applyLights(); };
    if (K.debug) K.debug.fx = fx;
  },
  update(F) {
    R.getDrawingBufferSize(uRes.value);
    state(F);
    for (const p of parts) if (p.ok && p.update) { if (fx.off && fx.off[p.name]) { for (const k in p) { const o = p[k]; if (o && o.isMesh) o.visible = false; else if (Array.isArray(o)) for (const q of o) if (q && q.isMesh) q.visible = false; } continue; }   // debug: K.fx.off = { beams: 1, ... }
      try { p.update(F); } catch (e) { p.errs = (p.errs || 0) + 1; if (p.errs <= 2) K.fail('fx.' + p.name, e); if (p.errs > 20) p.ok = false; } }
    applyLights();
  }
});
