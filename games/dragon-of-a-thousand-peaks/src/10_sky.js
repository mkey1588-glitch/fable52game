// ============================================================================
// 10_sky — daylight dome: Rayleigh-ish gradient, HDR sun + aureole, pale day moon, high cirrus,
// and ray-marched cumulus (real 3D density, light-marched) rendered every frame into a low-res HDR
// target and composited with an edge-sculpting upsample. A static panorama of the same clouds feeds
// the environment map (layer 1) and any secondary camera (reflections).
// Weather (K.env, every frame): `cloud` = coverage · `storm` builds a thunderhead over Temple Peak (slate/indigo base, anvil top,
// sheet lightning inside from ~56 s, lit white by the collision flash, then a ring punched in it that opens into clear sky) ·
// `dusk` turns the dome into a sunset (hot horizon under the sun, rose-violet opposite, violet zenith, stars, a bright moon).
// Exports K.sky = { noise3D(), map, U, shadowGLSL, rebake(), lightning(t), scale, sharp, moonDir, ... }.
// ============================================================================
const V3 = THREE.Vector3, R = K.renderer, U = K.U;
const BASE = 900, TOPM = 4800, MAPSIZE = 96000, RP = 300000, WINDSPD = 6, STSPAN = 20000;
const FT = (K.film && K.film.T) || {}, FP = (K.film && K.film.P) || {}, TKEY = FT.key !== undefined ? FT.key : 25;   // the clouds are composed for the key frame
const sky = K.sky = { stormScale: .38, scale: .3, sharp: 0.9, base: BASE, top: TOPM, mapSize: MAPSIZE, steps: 84 };

// ---------------------------------------------------------------- fullscreen helper (nest-safe)
const fsScene = new THREE.Scene(), fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const fsTri = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)));
fsTri.frustumCulled = false; fsScene.add(fsTri);
const FSV = 'varying vec2 vUv; void main(){ vUv = position.xy*.5+.5; gl_Position = vec4(position.xy, 0., 1.); }';
const blit = (mat, rt, layer = 0) => { const p = R.getRenderTarget(), pf = R.getActiveCubeFace(), pm = R.getActiveMipmapLevel(); fsTri.material = mat; R.setRenderTarget(rt, layer); R.render(fsScene, fsCam); R.setRenderTarget(p, pf, pm); };

// ---------------------------------------------------------------- tileable 3D noise (shared with the air module)
// 96³ RGBA8, mip-mapped. r = perlin-worley (cloud shape), g = worley fbm 6/12/24 (billows), b = worley fbm 2/4/8 (lumps), a = perlin fbm
sky.noise3D = () => {
  if (sky._n3) return sky._n3;
  const N = 96, rt = new THREE.WebGL3DRenderTarget(N, N, N, { type: THREE.UnsignedByteType, depthBuffer: false });
  const tx = rt.texture; tx.wrapS = tx.wrapT = tx.wrapR = THREE.RepeatWrapping; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.magFilter = THREE.LinearFilter; tx.generateMipmaps = false;
  const m = new THREE.ShaderMaterial({ uniforms: { uZ: { value: 0 } }, depthTest: false, depthWrite: false, vertexShader: FSV, fragmentShader: K.GLSL.noise + /* glsl */`
    uniform float uZ; varying vec2 vUv;
    float wor(vec3 p, float per){ p *= per; vec3 i = floor(p), f = fract(p); float d = 1.;
      for(int z=-1;z<=1;z++) for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec3 g = vec3(float(x),float(y),float(z)); vec3 r = g + kHash33(mod(i+g, per) + per*3.1) - f; d = min(d, dot(r,r)); }
      return 1. - min(sqrt(d), 1.); }
    float hh(vec3 i, float per){ return kHash13(mod(i, per) + per*1.3); }
    float vn(vec3 p, float per){ p *= per; vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
      return mix(mix(mix(hh(i,per),hh(i+vec3(1,0,0),per),f.x), mix(hh(i+vec3(0,1,0),per),hh(i+vec3(1,1,0),per),f.x), f.y),
                 mix(mix(hh(i+vec3(0,0,1),per),hh(i+vec3(1,0,1),per),f.x), mix(hh(i+vec3(0,1,1),per),hh(i+vec3(1,1,1),per),f.x), f.y), f.z); }
    void main(){ vec3 p = vec3(vUv, uZ);
      float pf = 0., a = .5, per = 3.; for(int i=0;i<5;i++){ pf += a*vn(p, per); per *= 2.; a *= .5; } pf = clamp((pf/.96875 - .5)*1.9 + .5, 0., 1.);
      float w1 = wor(p,4.)*.625 + wor(p,8.)*.25 + wor(p,16.)*.125;
      float pw = w1 + pf*(1. - w1);
      float w2 = wor(p,6.)*.625 + wor(p,12.)*.25 + wor(p,24.)*.125;
      float w3 = wor(p,2.)*.625 + wor(p,4.)*.25 + wor(p,8.)*.125;
      gl_FragColor = vec4(pw, w2, w3, pf); }` });
  for (let z = 0; z < N; z++) { if (z === N - 1) tx.generateMipmaps = true; m.uniforms.uZ.value = (z + .5) / N; blit(m, rt, z); }
  m.dispose(); sky._n3 = tx; return tx;
};

// ---------------------------------------------------------------- shared cloud uniforms + GLSL
const CU = sky.U = {
  uN3: { value: null }, uCMap: { value: null }, uCMapC: { value: null },
  uCMapP: { value: new THREE.Vector4(0, 0, 1 / MAPSIZE, 0.45) },      // xy drift offset (m), z 1/size, w coverage
  uCDrift: { value: new V3() },
  uCMapS: { value: null },                                             // the thunderhead: same channels as uCMap, 20 km square over Temple Peak
  uStorm: { value: new THREE.Vector4(0, 0, 0, 0) },                    // x thunderhead strength 0..1, y storm 0..1, z dusk 0..1
  uHole: { value: new THREE.Vector4(0, 0, 1, 0) },                     // the ring punched by the collision: x, z, radius (m), strength
  uLtP: { value: [new THREE.Vector4(0, 2000, 0, 1e-6), new THREE.Vector4(0, 2000, 0, 1e-6)] },   // lights inside the cloud: xyz, w = 1/radius²
  uLtC: { value: [new V3(), new V3()] },                               // their radiance (0 = sheet lightning, 1 = the collision flash)
};
const STORM_GLSL = /* glsl */`
// The thunderhead (20 km square over Temple Peak). Returns r = cloud potential, g = top height, b = storm core (dark, relief under the base), a = dilated r.
// While it builds (uStorm.w = 0) it grows out of its core with a deeply lobed, broken edge and thin windows where the sun gets through; flank towers
// stand round it. After the collision (uStorm.w = 1) it breaks into solid pieces and the ring opens.
vec4 stormAt(vec2 xz){ vec4 s = texture2D(uCMapS, xz/${STSPAN.toFixed(1)} + .5); float post = uStorm.w;
  float n9 = texture2D(uNoiseTex, xz/9000. + .31).r, n6 = texture2D(uNoiseTex, xz/6100. + .77).r;
  float thr = (1. - uStorm.x) * mix(.5 + 1.0*n6, .72 + .56*n9, post);
  float win = smoothstep(.5, .6, texture2D(uNoiseTex, xz/4300. + .52).g*.6 + n6*.4) * (1. - post) * smoothstep(.2, .45, s.b);   // windows in the base
  float r0 = s.r;
  s.b = s.b * smoothstep(thr + .05, thr + .4, r0) * (1. - .75*win); s.r = smoothstep(thr, thr + .22, r0); s.a = smoothstep(thr, thr + .22, s.a);
  s.g = mix(s.g, .07, win);                                                       // a window: the cloud thins to a luminous veil the sun shines through
  if(uHole.w > 0.){ float dh = length(xz - uHole.xy) * (.86 + .3*texture2D(uNoiseTex, xz/5200.).r); float op = uHole.w*smoothstep(uHole.z, uHole.z*.86, dh);
    s.rb *= 1. - op; s.r = max(s.r, .5*uHole.w*uStorm.x*smoothstep(uHole.z*.95, uHole.z*1.06, dh)*smoothstep(uHole.z*1.3, uHole.z*1.1, dh)); }   // the ring: clear inside, a rolled rim
  return s; }
`;
// cloud shadow for anyone: add K.sky.U to your uniforms and K.sky.shadowGLSL to your fragPars; kCloudShadow(worldPos) -> 0 (shadow) .. 1 (sun)
sky.shadowGLSL = /* glsl */`
uniform sampler2D uCMap, uCMapS; uniform vec4 uCMapP, uStorm, uHole;
${STORM_GLSL}float kCloudShadow(vec3 wp){ vec2 q = wp.xz + uSunDir.xz * ((1500. - wp.y) / max(uSunDir.y, .08));
  vec4 m = texture2D(uCMap, (q - uCMapP.xy)*uCMapP.z + .5);
  if(uStorm.x > 0.){ float sr = stormAt(q).r; if(sr > m.r){ m.r = sr; m.g = 1.; } }
  float c = clamp((m.r - (1. - uCMapP.w)) / uCMapP.w, 0., 1.) * smoothstep(.02, .12, m.g);
  c *= .7 + .6*texture2D(uNoiseTex, q*.00021).r;
  return 1. - .72*smoothstep(.05, .5, c); }
`;
const CLOUD_GLSL = /* glsl */`
uniform sampler3D uN3; uniform sampler2D uCMap, uCMapC, uCMapS; uniform vec4 uCMapP, uStorm, uHole; uniform vec3 uCDrift; uniform vec3 uRo;
const float BASE = ${BASE.toFixed(1)}, TOPM = ${TOPM.toFixed(1)}, RP = ${RP.toFixed(1)}, S1 = 3100., S2 = 1700., SIG = .03;
const float STSPAN = ${STSPAN.toFixed(1)};
${STORM_GLSL}vec4 mapAt(vec2 xz){ vec4 m = texture2D(uCMap, (xz - uCMapP.xy)*uCMapP.z + .5);
  if(uStorm.x > 0.){ vec4 s = stormAt(xz); m.g = mix(m.g, max(m.g, s.g), smoothstep(0., .25, s.r)); m.rba = max(m.rba, s.rba); }
  return m; }
float altOf(vec3 p){ vec2 d = p.xz - uRo.xz; return p.y + dot(d,d)*(.5/RP); }
float tAlt(vec3 rd, float H){ float hh = dot(rd.xz, rd.xz), dy = H - uRo.y; float disc = rd.y*rd.y + 2.*hh*dy/RP; return disc < 0. ? -1. : 2.*dy/(rd.y + sqrt(disc)); }
// fp = footprint of one sample in metres (picks the mip level)
#define LOD(S) clamp(log2(fp/((S)/96.)), 0., 5.)
// big shape only (light march, env)
const float STLOW = 480.;   // how far below BASE the storm's lowest lobes and scud hang
float gV;   // how far the last densLo sample was from the cloud surface (in shape-noise units, < 0 outside)
float gB;   // local base altitude of the last densLo sample
float densLo(vec3 p, vec4 m, float fp, out float hr){
  gV = -1.; gB = BASE;
  float a = altOf(p), top = BASE + max(m.g, .05)*(TOPM - BASE), lowB = BASE - 140. - STLOW*step(.001, m.b);
  hr = (a - lowB)/(top - lowB);
  if(hr <= 0. || hr >= 1.) return 0.;
  float c = clamp((m.r - (1. - uCMapP.w)) / uCMapP.w, 0., 1.);
  c = max(c, m.b * smoothstep(.72, .86, hr) * .9);            // anvil: the tallest towers spread under the ceiling
  if(c <= .01) return 0.;
  vec3 q = p + uCDrift;
  float lf = textureLod(uN3, q.zxy / 8300., LOD(8300.)).a;
  float bs = BASE + (lf - .5)*280.;                             // ragged base
  if(m.b > 0.){                                                 // under the thunderhead the base is a landscape: rolls and shelves, hanging lobes
    float roll = texture2D(uNoiseTex, q.xz/6400. + .17).r, rip = texture2D(uNoiseTex, q.xz/2300. + .61).g;
    float lobe = 1. - min(texture2D(uNoiseTex, q.xz/3300. + .5).b*1.45, 1.);
    float rel = m.b*((roll - .42)*700. + (rip - .3)*170. - lobe*lobe*210.);
    bs += rel < 0. ? -330.*(1. - exp(rel/330.)) : rel; gB = bs; }                 // (hanging parts level off softly: no flat floor)
  hr = (a - bs)/(top - bs);
  if(hr <= 0.) return 0.;
  c *= smoothstep(0., .07, hr) * mix(mix(.74, 1.3, m.b), mix(.3, .8, m.b), pow(hr, 1.2)) * (1. - smoothstep(.92, 1., hr));
  float sh = textureLod(uN3, q / S1, LOD(S1)).b*.8 + (lf - .5)*.5 + .07;
  gV = sh - (1. - c);
  return clamp(gV / max(c, .05), 0., 1.);
}
float densHi(vec3 p, vec4 m, float fp, out float hr){
  float d = densLo(p, m, fp, hr);
  if(d <= 0.) return 0.;
  vec3 q = p + uCDrift*1.3;
  float bil = textureLod(uN3, q / S2, LOD(S2)).g*.66 + textureLod(uN3, q.yzx / (S2*.31), LOD(S2*.31)).g*.34;
  float er = (1. - bil) * mix(.76, .56, hr);
  return clamp((d - er) / (1. - er), 0., 1.);
}
`;

// ---------------------------------------------------------------- composition: the coverage map
// r = cloud potential (cloud where r > 1 - coverage), g = top height 0..1 (BASE..TOPM), b = anvil, a = r dilated by ~700 m (empty-space skipping)
const KEYC = new V3(-58, 66.4, 184), KEYT = new V3(-4, 86, 60);
function bakeMap() {
  const f = new V3().subVectors(KEYT, KEYC); f.y = 0; f.normalize(); const rx = -f.z, rz = f.x;
  // hero towers, placed as seen from the key camera: [azimuth° right of the view axis, distance m, radius m, top elevation°, anvil]
  const T = [
    [11, 6600, 2300, 29, 0], [19, 5900, 1250, 23, 0], [3, 6900, 1100, 20, 0], [25, 7200, 1700, 17.5, 0], [8, 5500, 1000, 15, 0], [14, 9500, 3000, 20, 0],   // the great tower behind Temple Peak
    [33, 9800, 2300, 19, 0], [41, 8200, 1200, 12, 0], [27, 12500, 1700, 12, 0], [52, 14000, 2600, 15, 0], [30, 17000, 3200, 13, 0],                       // right flank
    [-4, 16000, 2800, 11.5, 0], [-13.5, 9000, 1500, 13.5, 0], [-10, 13000, 2200, 10.5, 0], [-27, 13500, 2600, 8.5, 0], [-19, 19000, 3000, 9, 0], [-36, 17000, 2600, 9.5, 0],             // low banks, left (the sky above stays clear)
    [58, 7000, 1500, 24, 0], [-62, 9000, 1900, 20, 0], [100, 11000, 2800, 25, .8], [150, 8000, 1500, 17, 0], [-120, 12000, 2500, 22, 0], [-165, 9500, 1900, 18, 0], [-90, 15000, 3000, 16, 0], [125, 16000, 3000, 15, 0],
  ];
  const tow = [], anv = [], NT = T.length;
  for (const [az, d, r, el, an] of T) { const a = az * Math.PI / 180, cx = KEYC.x + d * (f.x * Math.cos(a) + rx * Math.sin(a)), cz = KEYC.z + d * (f.z * Math.cos(a) + rz * Math.sin(a));
    const alt = KEYC.y + d * Math.tan(el * Math.PI / 180) + d * d / (2 * RP); tow.push(new THREE.Vector4(cx, cz, r, K.clamp((alt - BASE) / (TOPM - BASE), .06, 1))); anv.push(an); }
  return K.bake(1024, 1024, /* glsl */`
    #define NT ${NT}
    uniform vec4 uTow[NT]; uniform float uAnv[NT]; uniform vec4 uKey;
    vec3 pot(vec2 x){
      float r = length(x);
      float w = kFbm(x/15000. + 3.7);
      vec2 wp = x + 1100.*(vec2(kNoise(x/2600.), kNoise(x/2600. + 31.7)) - .5);
      vec3 v1 = kVoronoi(wp/5600. + 2.3);
      float big = (1. - smoothstep(.10, .50, v1.x)) * smoothstep(.32, .52, v1.z*.5 + w*.7);
      vec3 v2 = kVoronoi(wp/2100. + 11.3);
      float small = (1. - smoothstep(.08, .44, v2.x)) * smoothstep(.5, .8, v2.z*.65 + w*.45);
      float P = max(big*(.82 + .18*v1.z), small*.98);
      float G = max(sqrt(big)*mix(.26, .7, v1.z*v1.z), sqrt(small)*mix(.11, .22, v2.z));
      float open = smoothstep(3000., 5200., r); P *= open;                       // open sky over the hero valley
      float ring = smoothstep(15000., 22000., r) * (1. - smoothstep(38000., 47000., r));
      float bank = ring * smoothstep(.26, .52, kFbm(x/7000. + 9.1));              // banks along the horizon
      P = max(P, bank*(.72 + .28*kNoise(x/2400.))); G = max(G, sqrt(bank)*mix(.28, .66, kNoise(x/8000. + 4.)));
      vec2 dk = x - uKey.xy; float dist = length(dk); vec2 dn = dk/max(dist, 1.);
      float az = atan(dot(dn, vec2(-uKey.w, uKey.z)), dot(dn, uKey.zw));           // + = right of the key view axis
      float wedge = smoothstep(-.86, -.66, az) * (1. - smoothstep(-.09, .03, az)) * (1. - smoothstep(10500., 13000., dist));
      P *= 1. - wedge;                                                             // clear deep blue, upper left of the key frame
      float A = 0.;
      for(int i=0;i<NT;i++){ vec4 t = uTow[i]; float an = uAnv[i]; float g = t.w;
        vec2 q = (x - t.xy)/t.z;
        float rr = length(q) * (1. + .42*(kNoise(x/900. + float(i)*7.3) - .5) + .3*(kNoise(x/2300. - float(i)*3.1) - .5));
        float fo = 1. - smoothstep(.42, 1., rr);
        float aa = an*smoothstep(0., .5, 1. - rr*.6); P = max(P, fo); G = max(G, g*max(pow(fo, .45), step(.01, aa)*.98)); A = max(A, aa); }
      return vec3(P, G, A);
    }
    vec4 bake(vec2 uv){ vec2 x = (uv - .5)*${MAPSIZE.toFixed(1)}; vec3 c = pot(x); float mx = c.x;
      for(int i=0;i<14;i++){ float a = float(i)*2.39996; float rr = i < 6 ? 380. : 760.; mx = max(mx, pot(x + vec2(cos(a), sin(a))*rr).x); }
      return vec4(c, mx); }`, { uniforms: { uTow: { value: tow }, uAnv: { value: anv }, uKey: { value: new THREE.Vector4(KEYC.x, KEYC.z, f.x, f.z) } }, mips: false, repeat: false });
}

// ---------------------------------------------------------------- the march
const MARCH = /* glsl */`
varying vec2 vUv;
uniform mat4 uCamW, uProjI; uniform vec4 uCP;   // x pixel angle (rad), y 1 = panorama, z dither seed
${CLOUD_GLSL}
float hg(float c, float g){ return (1. - g*g) / pow(1. + g*g - 2.*g*c, 1.5); }
float fogAmt(vec3 wp){ vec3 d = wp - uRo; float L = length(d); float k = uFogP.y * d.y / max(L, 1e-4);
  float od = uFogP.x * exp(clamp(-uFogP.y*(uRo.y - uFogP.z), -12., 4.)) * (abs(k) > 1e-5 ? (1. - exp(-k*L))/k : L) + uFogP.x*.05*L;
  return 1. - exp(-od*.55); }   // clouds stand above most of the haze: keep the far towers crisp
// cheap density for the light march: big lobes only, one 3D lookup
float densL(vec3 p, float fp){ vec4 m = mapAt(p.xz);
  float a = altOf(p), top = BASE + max(m.g, .05)*(TOPM - BASE), hr = (a - BASE)/(top - BASE);
  if(hr <= 0. || hr >= 1.) return 0.;
  float c = max(clamp((m.r - (1. - uCMapP.w)) / uCMapP.w, 0., 1.), m.b * smoothstep(.72, .86, hr) * .9);
  c *= smoothstep(0., .07, hr) * mix(mix(.74, 1.3, m.b), mix(.3, .8, m.b), hr) * (1. - smoothstep(.92, 1., hr));
  if(c <= .01) return 0.;
  float sh = textureLod(uN3, (p + uCDrift) / S1, LOD(S1)).b*.8 + .07;
  return clamp((sh - (1. - c)) / max(c, .05), 0., 1.); }
float sunOD(vec3 p, float fp){ float od = 0., hr;
  vec3 q = p + uSunDir*45.;  od += densHi(q, mapAt(q.xz), fp*1.4, hr) * 85.;
  od += densL(p + uSunDir*150., fp*2.5) * 150.;
  od += densL(p + uSunDir*400., fp*4.) * 330.;
  od += densL(p + uSunDir*1000., fp*8.) * 800.;
  return od; }
uniform sampler2D tDepth; uniform vec4 uDP;   // xy = low-res texel in uv, z = 1 when a depth buffer is available
uniform vec4 uLtP[2]; uniform vec3 uLtC[2];
void main(){
  vec3 rd;
  if(uCP.y > .5){ float az = (vUv.x - .5)*6.2831853, el = vUv.y*1.5707963; rd = vec3(cos(el)*cos(az), sin(el), cos(el)*sin(az)); }
  else { vec4 v = uProjI * vec4(vUv*2. - 1., 1., 1.); rd = normalize(mat3(uCamW) * (v.xyz / v.w)); }
  float lowAlt = BASE - (uStorm.x > 0. ? STLOW : 0.);
  float tIn = uRo.y > lowAlt ? 1. : tAlt(rd, lowAlt), tOut = min(tAlt(rd, TOPM), 44000.);
  vec3 S = vec3(0.); float T = 1., tw = 0.;
  bool vis = true;
  if(uDP.z > .5){ float dm = 0.;                                // skip texels that are (with a margin) entirely behind opaque geometry
    for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++) dm = max(dm, texture2D(tDepth, vUv + vec2(float(i), float(j))*uDP.xy*1.5).r);
    vis = dm > .999999; }
  if(vis && tIn > 0. && tIn < tOut){
    float cs = dot(rd, uSunDir);
    float ph = min(mix(hg(cs, -.3), hg(cs, .65), .55), 2.4);
    float st_ = uStorm.y, du_ = uStorm.z, dq = smoothstep(0., .6, du_);
    vec3 ambHi = uSkyCol*.5 + uSunCol*.025 + vec3(.13, .08, .30)*dq;                                    // violet tops at dusk
    vec3 ambLo = uSkyCol*.2 + vec3(.2,.21,.235)*(1. - .62*st_)*(1. - .75*dq) + uGndCol*.12 + vec3(.40, .13, .08)*dq*(1. - .6*st_);   // crimson-orange undersides
    ambLo = mix(ambLo, ambLo*vec3(.72, .8, 1.12), st_);                                                // slate / indigo bases under the storm
    vec3 sunHot = mix(vec3(1.), vec3(1.2, .6, .4), dq);                                                // light that has crossed cloud at sunset goes crimson
    vec3 sunGold = uSunCol * mix(vec3(1.), vec3(1.3, .84, .5), dq);                                    // sunlit faces go gold
    float rimK = pow(max(cs, 0.), 5.) * (1.1*st_ + 1.2*dq);                                            // silver / fiery linings where the sun breaks through
    vec3 bounce = (uSunCol*.3 + uSkyCol*.8) * vec3(.9, .96, 1.08) * min(st_*1.5, 1.);                               // the bright mist sea lights the base from below
    float t = tIn + uCP.z*fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))))*(60. + tIn*tIn/6e5), stL = 0.; bool inside = false;
    for(int i=0;i<${sky.steps};i++){
      if(t > tOut || T < .06) break;
      vec3 p = uRo + rd*t; float ds = min(60. + t*t/6e5, 480.);
      if((uStorm.x <= 0. || max(abs(p.x), abs(p.z)) > STSPAN*.5 + 2000.) && texture2D(uCMapC, (p.xz - uCMapP.xy)*uCMapP.z + .5).r < 1. - uCMapP.w){ stL = 2000.; t += stL; inside = false; continue; }   // nothing within 2 km
      vec4 m = mapAt(p.xz);
      if(m.a < 1. - uCMapP.w){ stL = max(ds, 430.); t += stL; inside = false; continue; }
      float fp = t*uCP.x, hr;
      float d = densHi(p, m, fp, hr); float gv = gV; bool near = gv > -.17;       // inside the shell around a cloud: walk in fine steps so no lobe is skipped
      if(d > 0. && !inside && stL > 0.){                           // just entered: bisect back to the surface
        float a0 = t - stL, a1 = t;
        for(int k=0;k<4;k++){ float tm = .5*(a0 + a1); vec3 pm = uRo + rd*tm; float h2; if(densHi(pm, mapAt(pm.xz), fp, h2) > 0.) a1 = tm; else a0 = tm; }
        t = a1; p = uRo + rd*t; m = mapAt(p.xz); d = densHi(p, m, fp, hr); gv = gV; near = true; }
      inside = d > 0.;
      float st = near ? ds*mix(.45, .38, uCP.z) : ds;
      if(d > 0.){
        float dd = clamp(d*5., 0., 1.);
        float od = sunOD(p, fp) * SIG * 6.;
        float sunE = exp(-od)*.76 + exp(-od*.2)*.19 + exp(-od*.04)*.05;
        float ao = 1. - .72*clamp(gv*2.6, 0., 1.); float gb = gB;
        float belly = 1.;
        if(st_ > .02){ vec3 qb = p + uCDrift; float nb = textureLod(uN3, qb/1500., LOD(1500.)).g*.6 + textureLod(uN3, qb.zxy/520., LOD(520.)).g*.4; belly = mix(1., .3 + 1.75*nb*nb, st_*(1. - .7*hr));
          belly *= mix(1., .5 + 1.7*smoothstep(.25, .75, texture2D(uNoiseTex, qb.xz/5600. + .43).r), min(st_*1.6, 1.)*(1. - .6*hr)); }   // great pale and dark provinces across the base
        float hang = clamp((BASE + 330. - altOf(p))/620., 0., 1.);                                 // the lower a lobe hangs, the more of the sea it sees
        vec3 Lc = sunGold * mix(vec3(1.), sunHot, 1. - exp(-od*.7)) * (sunE * ph * .5 + rimK*exp(-od*1.6)) + mix(ambLo, ambHi, hr) * ao * belly * mix(1., .55 + .45*hang, st_) + bounce * hang * hang * (.25 + .75*belly);
        for(int k=0;k<2;k++){ vec3 dl = p - uLtP[k].xyz; float xl = dot(dl, dl)*uLtP[k].w; Lc += uLtC[k] * belly / (1. + xl*xl); }   // lightning inside the cloud: a pool of light, not a white sky
        float tr = exp(-SIG*dd*st);
        S += T*(1. - tr)*Lc; tw += T*(1. - tr)*t; T *= tr;
      }
      stL = st; t += st;
    }
    T = clamp((T - .06)/.94, 0., 1.); float a = 1. - T; S /= .94;
    if(a > .001){ float f = fogAmt(uRo + rd*(tw/a)); S = mix(S, kFogColor(rd)*a, f); }
    // rain shafts and virga hanging from the storm base in the distance (in front of whatever cloud is behind them)
    if(uStorm.x > .05 && uStorm.w < .5){ float odr = 0., hl = length(rd.xz) + 1e-3; vec2 wn = uWind.xy;
      float j = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
      for(int k=0;k<9;k++){ float u = (float(k) + j)/9.; float tr_ = (900. + 9500.*u*u)/hl; vec3 p = uRo + rd*tr_; float al = altOf(p);
        if(al > BASE + 150. || al < 40.) continue;
        vec4 sm = stormAt(p.xz); if(sm.b < .05) continue;
        vec2 xs = p.xz - wn*(BASE - al)*.35;                                                         // the curtains lean with the wind
        float cell = smoothstep(.44, .6, texture2D(uNoiseTex, xs/5200. + .23).r) * sm.b;
        float strk = .35 + 1.3*texture2D(uNoiseTex, vec2(dot(xs, vec2(.8, .6))/420., al/5200. + .3)).g;
        odr += cell * strk * smoothstep(60., 520., al) * smoothstep(BASE + 150., BASE - 150., al) * (2000.*u + 380.)/hl * .00062; }
      float ar = (1. - exp(-odr)) * smoothstep(.05, .3, uStorm.x) * smoothstep(.4, .16, rd.y);          // only toward the horizon: curtains in the distance
      vec3 rc = (uSkyCol*.34 + vec3(.1, .115, .15) + uSunCol*.035) * (1. + 1.6*pow(max(cs, 0.), 3.));
      S = rc*ar + S*(1. - ar); T *= 1. - ar; }
  }
  gl_FragColor = vec4(S, T);
}`;

// ---------------------------------------------------------------- the dome
const DOME_F = /* glsl */`
varying vec3 vD;
uniform sampler2D tCloud, tPano; uniform vec4 uMode;   // x 1 = panorama/env, y sharpen, zw 1/resolution
uniform vec3 uTop, uHor, uMoonDir, uRo; uniform vec4 uDet; uniform float uT, uBl; // x octave scale, y octave blend, zw low-res texel
const float RP = ${RP.toFixed(1)};
float tAltD(vec3 rd, float H){ float hh = dot(rd.xz, rd.xz), dy = H - uRo.y; return 2.*dy/(rd.y + sqrt(rd.y*rd.y + 2.*hh*dy/RP)); }
void main(){
  vec3 d = normalize(vD); float h = max(d.y, 0.), sd = dot(d, uSunDir), s = max(sd, 0.), du = uEnv.z, env = uMode.x;
  // gradient: deep zenith, lighter and slightly greener low down, a touch darker opposite the sun
  float g = pow(1. - h, mix(4.6, 3.2, du));
  float az = dot(normalize(d.xz + 1e-5), normalize(uSunDir.xz))*.5 + .5;                         // 1 = toward the sun's azimuth
  vec3 hor = mix(uHor, mix(vec3(.46, .36, .60), uHor, az*az*(3. - 2.*az)) * mix(.8, 1.25, az), du);   // sunset: hot under the sun, rose-violet opposite
  vec3 c = mix(uTop * mix(.66, .98, pow(1. - h, 1.5)), hor, g);
  c *= 1. + .16*sd*(1. - h*.5);
  // aureole + sun (at dusk a broad furnace glow and a larger, redder disc)
  vec3 warm = uSunCol * vec3(1., .93, .8);
  c += warm * (pow(s, 6.)*.035 + pow(s, 40.)*.07 + pow(s, 400.)*.35);
  c += uSunCol * du * (pow(s, 3.)*.07*(1. - h)*(1. - h) + pow(s, 14.)*.14 + pow(s, 90.)*.4);
  float dq = smoothstep(0., .6, du);                                                              // the colours of sunset arrive early (golden hour)
  c += dq * (vec3(1., .40, .10)*pow(1. - h, 5.)*(.2 + .8*az*az)*.5 + vec3(.85, .26, .26)*pow(1. - h, 2.2)*az*.12);
  c += uSunCol * mix(42., 16., du) * smoothstep(mix(.99988, .99972, du), mix(.99995, .99984, du), sd) * (1. - env);
  // stars: the first ones in the darkening sky away from the sun
  if(du > .5 && d.y > 0.02){ vec3 q = d*230., ip = floor(q), hs = kHash33(ip); float dd = length(q - ip - .5 - (hs - .5)*.6);
    c += vec3(.8, .88, 1.) * smoothstep(.2, .02, dd) * step(.55, hs.x) * (.25 + 2.2*hs.y*hs.y*hs.y) * (.7 + .3*sin(uT*(2. + 4.*hs.z) + hs.x*40.))
       * smoothstep(.5, 1., du) * (1. - .85*az) * smoothstep(.02, .3, d.y) * .9; }
  // the moon: pale by day, bright with a soft halo at dusk (lit from the sun's side)
  float md = dot(d, uMoonDir);
  c += vec3(.55, .66, 1.) * du * (.05*pow(max(md, 0.), 600.) + .02*pow(max(md, 0.), 60.));
  if(md > .9995){ vec3 mx = normalize(cross(uMoonDir, vec3(0.,1.,0.))), my = cross(mx, uMoonDir); vec2 q = vec2(dot(d, mx), dot(d, my)) / .0105; float r2 = dot(q, q);
    if(r2 < 1.){ vec3 n = normalize(q.x*mx + q.y*my - sqrt(1. - r2)*uMoonDir); float lit = smoothstep(-.08, .25, dot(n, normalize(uSunDir - uMoonDir*dot(uSunDir,uMoonDir)*.35)));
      float mare = texture2D(uNoiseTex, q*.11 + .37).r; float alb = mix(.62, 1., smoothstep(.38, .62, mare)) * (.9 + .2*texture2D(uNoiseTex, q*.5).a);
      c += vec3(.92, .95, 1.) * lit * alb * mix(.5, 2.4, du) * smoothstep(1., .9, r2) * (.35 + .65*h); } }
  // storm: a high broken overcast (altostratus sheets with luminous gaps) so that no part of the sky is a flat colour
  float stm = uEnv.x;
  if(stm > .02 && d.y > .01){ float t = tAltD(d, 6200.); vec2 p = uRo.xz + d.xz*t + vec2(uT*31., uT*22.);
    float n1 = texture2D(uNoiseTex, p/52000. + .21).r, n2 = texture2D(uNoiseTex, p/17000. + vec2(n1*.3, .4)).g, n3 = texture2D(uNoiseTex, p/5600. + .7).a, n4 = texture2D(uNoiseTex, p/1900.).r;
    float dens = smoothstep(.3, .7, n1*.55 + n2*.3 + n3*.15 + .1*stm), relief = n2*.5 + n3*.32 + n4*.18;
    vec3 lit = (uSunCol*(.2 + .5*pow(s, 4.)) + uSkyCol*.9) * mix(.5, 1.25, smoothstep(.25, .75, relief));
    vec3 shd = uSkyCol*vec3(.5, .56, .74) + vec3(.03, .035, .05);
    vec3 ac = mix(lit, shd, smoothstep(.35, .9, dens)*.85);                                         // thin = luminous, thick = slate
    c = mix(c, ac, smoothstep(.02, .35, dens) * smoothstep(.05, .5, stm) * exp(-t/60000.) * smoothstep(.01, .1, d.y) * .9); }
  // high cirrus
  if(d.y > .015){ float t = tAltD(d, 9800.); vec2 p = uRo.xz + d.xz*t + vec2(uT*14., uT*9.);
    vec2 q = vec2(p.x*.82 - p.y*.57, p.x*.57 + p.y*.82) / 30000.;
    float pch = texture2D(uNoiseTex, q*.31 + .13).r;
    vec2 w = q*vec2(.34, 1.25) + (pch - .5)*.5 + texture2D(uNoiseTex, q*.9).a*.07;
    float st = texture2D(uNoiseTex, w*1.7).g*.55 + texture2D(uNoiseTex, w*4.3 + .31).r*.3 + texture2D(uNoiseTex, w*11.).a*.15;
    float a = smoothstep(.54, .8, pch) * smoothstep(.36, .9, st) * exp(-t/70000.) * smoothstep(.015, .13, d.y);
    c = mix(c, uSunCol*mix(.3, .42, du) + uSkyCol*.35, a*mix(.2, .5, du)); }
  // cumulus
  vec4 cl;
  if(env > .5){ cl = texture2D(tPano, vec2(atan(d.z, d.x)/6.2831853 + .5, asin(clamp(d.y, 0., 1.))/1.5707963)); if(d.y < 0.) cl = vec4(0.,0.,0.,1.); c = c*cl.a + cl.rgb; }
  else {
    // edge-sculpting upsample: the low-res cloud layer is looked up through a fine, world-anchored warp (two octaves chosen by the
    // field of view), so silhouettes and shading break into full-resolution fluff instead of bilinear mush; then alpha is re-sharpened
    vec2 uc = vec2(atan(d.z, d.x)/6.2831853, asin(clamp(d.y, -1., 1.))/6.2831853), up = d.xz/6.2831853; float wz = smoothstep(.6, .85, d.y);
    float k0 = uDet.x, k1 = uDet.x*2.;
    vec4 n0 = mix(texture2D(uNoiseTex, uc*k0), texture2D(uNoiseTex, up*k0), wz), n1 = mix(texture2D(uNoiseTex, uc*k1), texture2D(uNoiseTex, up*k1), wz);
    vec4 nn = mix(n0, n1, uDet.y);
    vec2 uv = gl_FragCoord.xy * uMode.zw + (vec2(nn.a - .5, nn.g - .36) * 2.6 + vec2(.5 - nn.b*1.3) * .9) * uDet.zw * uMode.y;
    cl = texture2D(tCloud, uv);
    if(uBl > 0.){ vec2 o = uDet.zw*.7; cl = mix(cl, .25*(texture2D(tCloud, uv + o) + texture2D(tCloud, uv - o) + texture2D(tCloud, uv + vec2(o.x, -o.y)) + texture2D(tCloud, uv + vec2(-o.x, o.y))), uBl); }
    float a = 1. - cl.a;
    if(a > .004){
      vec3 base = cl.rgb / max(a, .04);
      float th = .4 + (nn.a - .5)*.2;
      float a2 = mix(a, smoothstep(th - .2, th + .2, a), uMode.y);
      c = mix(c, base, a2); } }
  // horizon: merge into the haze
  vec3 fc = kFogColor(d); fc = mix(fc, fc*vec3(1.22, .9, .7) + vec3(.2, .06, 0.)*az*az, dq);
  c = mix(c, fc, pow(1. - h, 14.)*.92);
  if(d.y < 0.) c = mix(fc, mix(fc*.82, uGndCol*1.7, env), smoothstep(0., -.22, d.y));
  gl_FragColor = vec4(c, 1.);
}`;

// Sheet lightning inside the thunderhead: stateless time buckets. K.sky.lightning(t, out) -> out = { a: brightness 0..1 at film time t,
// p: Vector3 (world position of the glow inside the cloud), r: radius of the glow (m), k: bucket index (a new flash each bucket), age: seconds since it struck }.
// The odds follow K.env.storm of the frame being rendered (nothing below storm 0.5, i.e. before ~55 s; ~1.4 flashes a second at full storm).
sky.lightning = (t, o = {}) => { const B = .62, st = K.env.storm || 0, k = Math.floor(t / B), age = t - k * B, h = K.hash;
  o.p = o.p || new V3(); o.k = k; o.age = age; o.a = 0; o.r = 800;
  if (h(k, 71) < K.smooth(.5, 1, st) * .88) {
    const f = .5 + .5 * Math.sin(age * (48 + 30 * h(k, 5)) + h(k, 9) * 6.28), re = .2 + .18 * h(k, 13);
    o.a = Math.min(1, Math.exp(-age * 7.5) * (.45 + .55 * f * f) + (age > re ? .8 * Math.exp(-(age - re) * 10) : 0));
    o.p.set((h(k, 21) - .5) * 3600, 1150 + 700 * h(k, 23), (h(k, 25) - .5) * 3600); o.r = 650 + 500 * h(k, 27); }
  return o; };

K.reg('sky', {
  init() {
    const e = K.env;
    CU.uN3.value = sky.noise3D(); CU.uCMap.value = sky.map = bakeMap();
    // coarse occupancy: max cloud potential within each 2 km cell + 3 km margin (lets empty sky be crossed in 2 km strides)
    { CU.uCMapC.value = K.bake(48, 48, `uniform sampler2D tM; vec4 bake(vec2 uv){ vec2 c = (floor(uv*48.) + .5)/48.; float m = 0.; for(int j=0;j<18;j++) for(int i=0;i<18;i++) m = max(m, texture2D(tM, c + (vec2(float(i), float(j))/17. - .5)*(8000./${MAPSIZE.toFixed(1)})).a); return vec4(m); }`, { uniforms: { tM: { value: sky.map } }, mips: false, repeat: false }); }
    // the thunderhead: a ragged cell 6 km in radius over Temple Peak, tallest and anvil-topped in the middle
    CU.uCMapS.value = K.bake(512, 512, /* glsl */`
      vec3 pot(vec2 x){ float r = length(x*vec2(1., 1.12))/6000., n = kFbm(x/4200. + 3.1), n2 = kFbm(x/1300. + 7.7);
        float P = (1. - smoothstep(.16, 1., r*(1. + .7*(n - .5)))) * (.84 + .32*n2);
        float core = smoothstep(.3, .7, P);
        vec3 c = vec3(P, mix(.5, 1., smoothstep(.1, .6, P)) * (.8 + .25*kNoise(x/1900. + 1.7)), core);
        // flank towers: cumulus congestus standing round the cell, sunlit, appearing as the storm rises
        for(int i=0;i<16;i++){ float fi = float(i), a = fi*2.39996 + 1.1, rr = (.34 + .6*kHash11(fi*3.7 + .3))*6000., sz = 520. + 760.*kHash11(fi*5.1 + 2.);
          vec2 q = (x - vec2(cos(a), sin(a))*rr)/sz; float d = length(q)*(1. + .5*(kNoise(x/700. + fi*9.1) - .5));
          float f = (1. - smoothstep(.35, 1., d)) * (.56 + .34*kHash11(fi*7.3 + 5.));
          if(f > c.x){ c.x = f; c.y = max(c.y*(1. - smoothstep(0., .3, f)), mix(.3, .5 + .5*kHash11(fi*1.7 + 9.), pow(1. - min(d, 1.), .5))); } }
        return c; }
      vec4 bake(vec2 uv){ vec2 x = (uv - .5)*${STSPAN.toFixed(1)}; vec3 c = pot(x); float mx = c.x;
        for(int i=0;i<14;i++){ float a = float(i)*2.39996; float rr = i < 6 ? 380. : 760.; mx = max(mx, pot(x + vec2(cos(a), sin(a))*rr).x); }
        float e = smoothstep(.5, .44, max(abs(uv.x - .5), abs(uv.y - .5)));
        return vec4(c.x*e, c.y, c.z*e, mx*e); }`, { mips: false, repeat: false });
    const mk = pano => K.shaderMat({ depthTest: false, depthWrite: false, vertexShader: FSV, fragmentShader: MARCH,
      uniforms: Object.assign({ uCamW: { value: new THREE.Matrix4() }, uProjI: { value: new THREE.Matrix4() }, uRo: { value: new V3(0, 90, 60) }, uCP: { value: new THREE.Vector4(.0025, pano ? 1 : 0, 0, 0) }, tDepth: { value: null }, uDP: { value: new THREE.Vector4() } }, CU) });
    const mMarch = this.mMarch = mk(false), mPano = this.mPano = mk(true);
    const rtOpt = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    let rtC = new THREE.WebGLRenderTarget(8, 8, rtOpt);
    const rtP = new THREE.WebGLRenderTarget(1024, 384, rtOpt); rtP.texture.wrapS = THREE.RepeatWrapping;
    let panoKey = '';
    // moon: upper left of the key frame, between the west needle and Temple Peak
    { const f = new V3().subVectors(KEYT, KEYC).normalize(), r = new V3().crossVectors(f, new V3(0, 1, 0)).normalize(), u = new V3().crossVectors(r, f);
      sky.moonDir = f.clone().addScaledVector(r, -.40 * .404 * 16 / 9).addScaledVector(u, .70 * .404).normalize(); }
    const dm = this.mat = K.shaderMat({ side: THREE.BackSide, depthWrite: false, depthTest: true,
      uniforms: { tCloud: { value: rtC.texture }, tPano: { value: rtP.texture }, uMode: { value: new THREE.Vector4(0, sky.sharp, 1, 1) }, uTop: { value: e.skyTop }, uHor: { value: e.skyHorizon },
        uMoonDir: { value: sky.moonDir }, uRo: { value: new V3() }, uDet: { value: new THREE.Vector4(44, 0, 1 / 576, 1 / 324) }, uT: U.uTime, uBl: { value: 0 } },
      vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }`,
      fragmentShader: DOME_F });
    const dome = this.mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), dm); dome.frustumCulled = false; dome.renderOrder = 1000; dome.layers.enable(1); K.scene.add(dome);
    const sz = new THREE.Vector2(), LT = {}, ltSave = [new V3(), new V3()];
    // everything the march needs from the weather this frame (drift is anchored at the key frame; all of it is a function of film time)
    const weather = () => { const w = e.windDir, l = Math.hypot(w.x, w.y) || 1, t = U.uTime.value, s = WINDSPD * (t - TKEY), st = e.storm || 0;
      CU.uCMapP.value.x = w.x / l * s; CU.uCMapP.value.y = w.y / l * s; CU.uCMapP.value.w = Math.max(.02, e.cloud); CU.uCDrift.value.set(-w.x / l * s, t * 2.2, -w.y / l * s);
      const post = FT.impact !== undefined && t > FT.impact ? 1 : 0;                           // (both mappings give 1 at full storm, so nothing jumps at the collision)
      CU.uStorm.value.set(post ? K.smooth(.1, .62, st) : K.smooth(.22, .7, st), st, e.dusk || 0, post);
      // the ring punched by the collision opens fast, then keeps widening as the storm breaks up
      const tb = FT.impact !== undefined && FP.impact ? t - FT.impact : -1;
      if (tb > 0) CU.uHole.value.set(FP.impact.x, FP.impact.z, 200 + 1500 * (1 - Math.exp(-tb * .8)) + 260 * Math.max(tb - 2.5, 0), 1); else CU.uHole.value.set(0, 0, 1, 0);
      // sheet lightning inside the cloud + the white flash of the collision
      sky.lightning(t, LT); CU.uLtP.value[0].set(LT.p.x, LT.p.y, LT.p.z, 1 / (LT.r * LT.r)); CU.uLtC.value[0].set(.78, .86, 1.15).multiplyScalar(4.6 * LT.a);
      const fl = e.flash || 0; if (FP.impact) CU.uLtP.value[1].set(FP.impact.x, BASE + 450, FP.impact.z, 1 / (3000 * 3000)); CU.uLtC.value[1].set(1, 1, 1.06).multiplyScalar(9 * fl); };
    dome.onBeforeRender = (rnd, scene, cam) => {
      weather();
      if (cam === K.camera) {
        const cur = R.getRenderTarget(); if (cur) sz.set(cur.width, cur.height); else R.getDrawingBufferSize(sz);
        const st0 = e.storm || 0, scl = st0 > .3 || (CU.uHole.value.w > 0 && st0 > .02) ? Math.max(sky.scale, sky.stormScale) : sky.scale;   // the thunderhead is close overhead: a finer layer
        const w = Math.max(8, Math.round(sz.x * scl)), h = Math.max(8, Math.round(sz.y * scl));
        if (rtC.width !== w || rtC.height !== h) rtC.setSize(w, h);
        const u = mMarch.uniforms; u.uCamW.value.copy(cam.matrixWorld); u.uProjI.value.copy(cam.projectionMatrixInverse); u.uRo.value.setFromMatrixPosition(cam.matrixWorld);
        const tanH = 1 / cam.projectionMatrix.elements[5]; u.uCP.value.x = 2 * tanH / h;
        const near = Math.max(K.smooth(.25, .4, e.storm || 0), CU.uHole.value.w * K.smooth(0, .1, e.storm || 0)); u.uCP.value.z = near; dm.uniforms.uBl.value = near;   // the thunderhead is close overhead: finer, jittered steps + a filtered composite
        const dt = cur && cur.depthTexture && !cur.samples ? cur.depthTexture : null; u.tDepth.value = dt; u.uDP.value.set(1 / w, 1 / h, dt ? 1 : 0, 0);
        blit(mMarch, rtC);
        const lf = Math.log2(Math.max(.02, .404 / tanH)), li = Math.floor(lf);
        dm.uniforms.uMode.value.set(0, sky.sharp * K.clamp(tanH / .25, .3, 1), 1 / sz.x, 1 / sz.y);   // long lenses: less edge warp (the cloud is already magnified)
        dm.uniforms.uDet.value.set(44 * Math.pow(2, li), lf - li, 1 / w, 1 / h);
        dm.uniforms.uRo.value.copy(u.uRo.value);
      } else {
        // environment / reflection cameras: a static panorama, re-baked only when the weather has moved a step (no lightning in it)
        const key = [Math.round((e.storm || 0) * 10), Math.round((e.dusk || 0) * 10), Math.round(e.cloud * 20), Math.round(CU.uHole.value.z / 400) * CU.uHole.value.w, e.sunDir.x.toFixed(2), e.sunDir.y.toFixed(2)].join();
        if (key !== panoKey) { panoKey = key; mPano.uniforms.uCP.value.x = Math.PI / 2 / 384;
          for (let k = 0; k < 2; k++) { ltSave[k].copy(CU.uLtC.value[k]); CU.uLtC.value[k].set(0, 0, 0); }
          blit(mPano, rtP); for (let k = 0; k < 2; k++) CU.uLtC.value[k].copy(ltSave[k]); }
        dm.uniforms.uMode.value.set(1, 0, 1, 1); dm.uniforms.uRo.value.set(0, 90, 60);
      }
    };
    sky.rebake = () => { panoKey = ''; };
    sky.cloudRT = () => rtC;
  },
  update(F) {}
});
