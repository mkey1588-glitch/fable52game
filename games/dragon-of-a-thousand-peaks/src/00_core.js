// ============================================================================
// 00_core — shared engine for Dragon of a Thousand Peaks.
// Bright daylight film: sun + sky image-based lighting, aerial haze, karst world layout,
// K.mat() material factory, K.shaderMat(), texture baking, module registry.
// Units: metres. Y up. The lake surface is y = 0. North = -Z.
// ============================================================================
const V3 = THREE.Vector3;
K.DUR = 90;
K.q = new URLSearchParams(location.search);
K.SHOT = K.q.has('shot');

// ---------------------------------------------------------------- math
const sat = x => x < 0 ? 0 : x > 1 ? 1 : x;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };
K.sat = sat; K.lerp = lerp; K.smooth = smooth;
K.clamp = (x, a, b) => x < a ? a : x > b ? b : x;
K.remap = (x, a, b, c, d) => c + (d - c) * sat((x - a) / (b - a));
// 1 between a..b with soft edges (fade in fi seconds, fade out fo seconds)
K.pulse = (t, a, b, fi = 1, fo = 1) => smooth(a, a + fi, t) * (1 - smooth(b - fo, b, t));
// seeded RNG (mulberry32): const r = K.rng(42); r() -> [0,1)
K.rng = seed => { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
// integer hash -> [0,1)
const ih = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const ih3 = (x, y, z) => ih(x + Math.imul(z | 0, 1013904223), y + Math.imul(z | 0, 1664525));
K.hash = (x, y = 0) => ih(Math.floor(x), Math.floor(y));
// value noise, quintic, [0,1]
K.noise2 = (x, y) => {
  const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi;
  fx = fx * fx * fx * (fx * (fx * 6 - 15) + 10); fy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const a = ih(xi, yi), b = ih(xi + 1, yi), c = ih(xi, yi + 1), d = ih(xi + 1, yi + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
};
K.noise3 = (x, y, z) => {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); let fx = x - xi, fy = y - yi, fz = z - zi;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz);
  const l = (zz) => { const a = ih3(xi, yi, zz), b = ih3(xi + 1, yi, zz), c = ih3(xi, yi + 1, zz), d = ih3(xi + 1, yi + 1, zz); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
  const p = l(zi), q = l(zi + 1); return p + (q - p) * fz;
};
K.fbm2 = (x, y, oct = 5) => { let s = 0, a = 0.5, n = 0; for (let i = 0; i < oct; i++) { s += a * K.noise2(x, y); n += a; x = x * 2.03 + 17.3; y = y * 2.03 - 9.1; a *= 0.5; } return s / n; };
K.ridged2 = (x, y, oct = 5) => { let s = 0, a = 0.5, n = 0, w = 1; for (let i = 0; i < oct; i++) { let v = 1 - Math.abs(2 * K.noise2(x, y) - 1); v *= v; s += a * v * w; n += a; w = sat(v * 1.6); x = x * 2.07 + 31.7; y = y * 2.07 + 11.9; a *= 0.5; } return s / n; };

// Time-keyed 3D track. keys: [[t, x, y, z], ...] sorted by t. Returns f(t, outVec3) -> outVec3.
// Non-uniform Catmull-Rom (Hermite with finite-difference tangents); clamps outside the range.
K.track = keys => {
  const n = keys.length, m = keys.map((k, i) => { const a = keys[Math.max(0, i - 1)], b = keys[Math.min(n - 1, i + 1)], dt = Math.max(1e-6, b[0] - a[0]); return [(b[1] - a[1]) / dt, (b[2] - a[2]) / dt, (b[3] - a[3]) / dt]; });
  return (t, out = new V3()) => {
    if (t <= keys[0][0]) return out.set(keys[0][1], keys[0][2], keys[0][3]);
    if (t >= keys[n - 1][0]) return out.set(keys[n - 1][1], keys[n - 1][2], keys[n - 1][3]);
    let i = 0; while (i < n - 2 && t > keys[i + 1][0]) i++;
    const k0 = keys[i], k1 = keys[i + 1], h = k1[0] - k0[0], s = (t - k0[0]) / h, s2 = s * s, s3 = s2 * s;
    const h00 = 2 * s3 - 3 * s2 + 1, h10 = (s3 - 2 * s2 + s) * h, h01 = -2 * s3 + 3 * s2, h11 = (s3 - s2) * h;
    return out.set(h00 * k0[1] + h10 * m[i][0] + h01 * k1[1] + h11 * m[i + 1][0], h00 * k0[2] + h10 * m[i][1] + h01 * k1[2] + h11 * m[i + 1][1], h00 * k0[3] + h10 * m[i][2] + h01 * k1[3] + h11 * m[i + 1][2]);
  };
};
// Time-keyed scalar curve. keys: [[t, v], ...]. Smoothstep between keys, clamps outside.
K.curve = keys => t => {
  const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 0; while (i < n - 2 && t > keys[i + 1][0]) i++;
  return lerp(keys[i][1], keys[i + 1][1], smooth(keys[i][0], keys[i + 1][0], t));
};

// ---------------------------------------------------------------- world layout
// A drowned karst valley: sandstone/limestone pillars rise from a turquoise lake and from forested banks.
// Temple Peak (the hero pillar) stands at the origin; Gate Rock, where the key camera stands, is to the SSW.
const W = K.world = { lakeY: 0, spires: [], sites: {} };
// add a pillar: centre x,z · r radius at the foot · h height above the lake · topR radius of its flat top · seed
W.addSpire = (name, x, z, r, h, topR, seed) => { const s = { name, x, z, r, h, topR, seed, i: W.spires.length }; W.spires.push(s); W[name] = W[name] || s; return s; };
// THE shape of a pillar: horizontal radius at height y (above the lake) and azimuth th (atan2(dz, dx)). 0 above the top.
// Everything that touches a pillar (rock mesh, buildings, trees, the dragon) uses this function.
W.spireR = (s, y, th) => {
  const u = y / s.h; if (u > 1) return 0;
  const c = Math.cos(th), sn = Math.sin(th), sd = s.seed * 7.31;
  const rs = Math.max(s.topR * 1.1, s.r * 0.8);
  let p = lerp(s.r, rs, smooth(0.08, 0.9, u));                      // shaft tapers a little
  p += s.r * 0.55 * Math.pow(1 - sat(u / 0.15), 2.2);                // talus skirt at the foot
  p = lerp(p, s.topR, smooth(0.9, 1.0, u));                          // shoulder into the flat top
  // stepped ledges: the shaft narrows in 3-5 jumps (each ledge is a shelf where trees root)
  for (let k = 0; k < 5; k++) { const uk = 0.2 + 0.15 * k + 0.09 * (K.hash(s.seed * 13 + k, 3) - 0.5); if (uk < 0.88) p -= s.r * (0.035 + 0.05 * K.hash(s.seed * 5 + k, 9)) * smooth(uk - 0.012, uk + 0.012, u) * (0.4 + 1.2 * K.noise2(c * 1.7 + k * 3.1 + sd, sn * 1.7 - k)); }
  let m = 1 + 0.46 * (K.noise3(c * 1.15 + sd, sn * 1.15 - sd * 0.37, u * 1.4 + sd) - 0.5)   // big lobes and bays
            + 0.20 * (K.noise3(c * 3.3 - sd, sn * 3.3 + sd, u * 3.6) - 0.5)                  // buttresses
            + 0.07 * (K.noise3(c * 8 + sd, sn * 8, u * 9 + sd) - 0.5);                       // ribs
  m *= 1 + 0.16 * Math.cos(2 * (th - sd));                                                   // not round: slightly slab-like
  m = lerp(m, 1, smooth(0.86, 1, u) * 0.75);
  return Math.max(0.5, p * m);
};
// heights (m above the lake) of a pillar's ledges — the shelves where the shaft steps in; trees and shrines sit on them
W.spireLedges = s => { const o = []; for (let k = 0; k < 5; k++) { const uk = 0.2 + 0.15 * k + 0.09 * (K.hash(s.seed * 13 + k, 3) - 0.5); if (uk < 0.88) o.push(uk * s.h); } return o; };
// is point (x, y, z) inside a pillar? returns the pillar or null
W.inSpire = (x, y, z, pad = 0) => { for (const s of W.spires) { const dx = x - s.x, dz = z - s.z, d2 = dx * dx + dz * dz, R = s.r * 1.8 + pad; if (d2 > R * R || y > s.h) continue; if (d2 < Math.pow(W.spireR(s, Math.max(0, y), Math.atan2(dz, dx)) + pad, 2)) return s; } return null; };
// hero set
W.addSpire('temple', 0, 0, 36, 142, 25, 1);          // Temple Peak
W.addSpire('gate', -66, 196, 30, 62, 25, 2);         // Gate Rock (key camera stands on it)
W.addSpire('needleE', 60, -34, 15, 156, 6, 3);
W.addSpire('needleW', -56, -48, 19, 178, 8, 4);
W.addSpire('shelf', 128, -30, 22, 104, 13, 5);       // right mid-ground, wooded top
W.addSpire('wallR', 62, 112, 24, 164, 13, 6);        // pillar framing the key shot on the right
W.addSpire('wallL', -82, 74, 21, 152, 11, 7);        // pillar framing it on the left
W.addSpire('isle', -34, 104, 9, 20, 5, 8);           // small rock in the lake below the bridge
{ // the thousand peaks: a forest of pillars out to 3 km, denser to the north and east
  const r = K.rng(77); let n = 0, guard = 0;
  while (n < 90 && guard++ < 4000) {
    const a = r() * Math.PI * 2, d = 250 + Math.pow(r(), 1.35) * 2900, x = Math.cos(a) * d + 40, z = Math.sin(a) * d * 0.9 - 260;
    const h = 90 + Math.pow(r(), 1.6) * 360, rad = h / (3.2 + r() * 3.4), top = rad * (0.25 + r() * 0.5);
    if (Math.hypot(x + 60, z - 190) < 330 && z > -40) continue;                    // keep the key view open
    if (W.spires.some(s => Math.hypot(s.x - x, s.z - z) < (s.r + rad) * 1.7)) continue;
    W.addSpire('p' + n, x, z, rad, h, top, 100 + n); n++;
  }
}
// ground height (lake bed is negative). Pillars are NOT included — they are separate bodies (W.spireR).
W.h = (x, z) => {
  let y = 5 + 30 * (K.fbm2(x * 0.0031 + 5.2, z * 0.0031 - 1.3, 4) - 0.47) + 3.5 * (K.fbm2(x * 0.017, z * 0.017 + 9, 3) - 0.5);
  const basin = 1 - smooth(120, 300, Math.hypot((x + 14) * 0.85, (z - 96) * 1.0));   // the lake around Temple Peak and Gate Rock
  y -= 30 * basin;
  const far = smooth(900, 2600, Math.hypot(x, z)); y = lerp(y, y * 0.5 + 4, far);
  return y;
};
W.n = (x, z, out = new V3(), e = 1.5) => out.set(W.h(x - e, z) - W.h(x + e, z), 2 * e, W.h(x, z - e) - W.h(x, z + e)).normalize();
// building sites (world coordinates) — fixed points the cameras and the dragon rely on
W.sites = {
  summit: { x: 0, y: 142, z: 0, r: 22 },                    // flat top of Temple Peak: main hall and pagoda
  mid: { x: 4, y: 58, z: 44, w: 34, d: 16 },                // terrace built out from the south face, facing +Z (toward the key camera)
  falls: { x: -30, y: 72, z: 18 },                          // waterfall spout on the SW face; falls to the lake
  gate: { x: -66, y: 62, z: 196, r: 23 },                   // flat top of Gate Rock: gate pavilion; the key camera stands at its NE rim
  bridgeA: { x: -51, y: 62, z: 180 }, bridgeB: { x: -9, y: 58, z: 55 },   // rope-and-plank bridge: Gate Rock -> mid terrace
  shore: { x: 46, y: 1.5, z: 128 },                         // lakeside pavilion and jetty on the east bank
};

// ---------------------------------------------------------------- GLSL library
K.GLSL = {};
K.GLSL.noise = /* glsl */`
float kHash11(float p){ p = fract(p*.1031); p *= p+33.33; p *= p+p; return fract(p); }
float kHash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*.1031); p3 += dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
float kHash13(vec3 p3){ p3 = fract(p3*.1031); p3 += dot(p3,p3.zyx+31.32); return fract((p3.x+p3.y)*p3.z); }
vec2  kHash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); p3 += dot(p3,p3.yzx+33.33); return fract((p3.xx+p3.yz)*p3.zy); }
vec3  kHash33(vec3 p3){ p3 = fract(p3*vec3(.1031,.1030,.0973)); p3 += dot(p3,p3.yxz+33.33); return fract((p3.xxy+p3.yxx)*p3.zyx); }
float kNoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(kHash12(i),kHash12(i+vec2(1,0)),f.x), mix(kHash12(i+vec2(0,1)),kHash12(i+vec2(1,1)),f.x), f.y); }
float kNoise(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(kHash13(i),kHash13(i+vec3(1,0,0)),f.x), mix(kHash13(i+vec3(0,1,0)),kHash13(i+vec3(1,1,0)),f.x), f.y),
             mix(mix(kHash13(i+vec3(0,0,1)),kHash13(i+vec3(1,0,1)),f.x), mix(kHash13(i+vec3(0,1,1)),kHash13(i+vec3(1,1,1)),f.x), f.y), f.z); }
float kFbm(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*kNoise(p); p=p*2.03+vec2(17.3,-9.1); a*=.5; } return s/.96875; }
float kFbm(vec3 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*kNoise(p); p=p*2.03+vec3(17.3,-9.1,5.7); a*=.5; } return s/.9375; }
float kFbm3(vec2 p){ float s=0., a=.5; for(int i=0;i<3;i++){ s+=a*kNoise(p); p=p*2.03+vec2(17.3,-9.1); a*=.5; } return s/.875; }
// voronoi: x = F1, y = F2 - F1 (edge distance-ish), z = cell id hash
vec3 kVoronoi(vec2 p){ vec2 n=floor(p), f=fract(p); float d1=8., d2=8., id=0.;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(i,j), o=kHash22(n+g), r=g+o-f; float d=dot(r,r);
    if(d<d1){ d2=d1; d1=d; id=kHash12(n+g+7.7); } else if(d<d2) d2=d; }
  d1=sqrt(d1); d2=sqrt(d2); return vec3(d1, d2-d1, id); }
`;
K.GLSL.uniforms = /* glsl */`
uniform float uTime;        // film time, seconds
uniform vec3 uSunDir;       // direction TO the sun
uniform vec3 uSunCol;       // sun colour * intensity
uniform vec3 uSkyCol;       // ambient from above
uniform vec3 uGndCol;       // ambient from below (bounce)
uniform vec3 uFogCol;       // haze colour
uniform vec3 uFogSun;       // haze colour looking toward the sun
uniform vec4 uFogP;         // x density, y height falloff, z base height, w mist-noise amount
uniform vec4 uWind;         // x,y = wind direction in XZ, z = strength (0 calm .. 1 gale), w = gust phase
uniform vec4 uEnv;          // x storm 0..1, y wetness 0..1, z dusk 0..1, w flash 0..1
uniform sampler2D uNoiseTex; // tileable 512² noise: r = fbm, g = ridged fbm, b = worley F1, a = fine fbm
`;
K.GLSL.fog = /* glsl */`
// 0..1 haze between the camera and wp: thin aerial perspective + a dense mist layer low over the water
float kFogAmt(vec3 wp){
  vec3 d = wp - cameraPosition; float L = length(d); float k = uFogP.y * d.y / max(L, 1e-4);
  float od = uFogP.x * exp(clamp(-uFogP.y*(cameraPosition.y - uFogP.z), -12., 4.)) * (abs(k) > 1e-5 ? (1. - exp(-k*L))/k : L);
  od += uFogP.x * 0.05 * L;
  od *= 1. + uFogP.w * (texture2D(uNoiseTex, wp.xz*.0011 + uTime*.004).r - .5) * smoothstep(120., 30., wp.y - uFogP.z);
  return 1. - exp(-od);
}
vec3 kFogColor(vec3 rd){ float s = max(dot(rd, uSunDir), 0.); return mix(uFogCol, uFogSun, pow(s, 6.)*.6 + s*s*.4); }
vec3 kFog(vec3 col, vec3 wp){ vec3 rd = normalize(wp - cameraPosition); return mix(col, kFogColor(rd), kFogAmt(wp)); }
`;
K.GLSL.world = /* glsl */`
// bump: perturb a view-space normal by a procedural height h
vec3 kBump(vec3 vpos, vec3 n, float h, float strength){
  vec3 sx = dFdx(vpos), sy = dFdy(vpos); vec3 r1 = cross(sy, n), r2 = cross(n, sx); float det = dot(sx, r1);
  vec3 g = sign(det) * (dFdx(h)*r1 + dFdy(h)*r2) * strength;
  return normalize(abs(det)*n - g); }
// triplanar lookup of a tileable texture: p world position * scale, n world normal
vec4 kTri(sampler2D t, vec3 p, vec3 n){ vec3 w = pow(abs(n), vec3(4.)); w /= w.x + w.y + w.z;
  return texture2D(t, p.zy)*w.x + texture2D(t, p.xz)*w.y + texture2D(t, p.xy)*w.z; }
// light passing THROUGH a thin leaf / petal / membrane: add (albedo * kTrans(...) * uSunCol * yourShadowOrAO) to emissive
float kTrans(vec3 n, vec3 v){ float back = max(dot(-n, uSunDir), 0.); float toward = pow(max(dot(v, -uSunDir), 0.), 3.); return back*.55 + toward*.6; }
`;

// ---------------------------------------------------------------- shared uniforms
const U = K.U = {
  uTime: { value: 0 },
  uSunDir: { value: new V3(-0.60, 0.58, 0.55).normalize() }, uSunCol: { value: new THREE.Color(3, 2.8, 2.4) },
  uSkyCol: { value: new THREE.Color(0.25, 0.42, 0.75) }, uGndCol: { value: new THREE.Color(0.20, 0.18, 0.14) },
  uFogCol: { value: new THREE.Color(0.62, 0.74, 0.90) }, uFogSun: { value: new THREE.Color(1.0, 0.92, 0.78) },
  uFogP: { value: new THREE.Vector4(0.0005, 0.02, 0, 0.6) },
  uWind: { value: new THREE.Vector4(0.8, 0.6, 0.25, 0) }, uEnv: { value: new THREE.Vector4(0, 0, 0, 0) },
  uNoiseTex: { value: null },
};

// ---------------------------------------------------------------- renderer, scene, lights
const canvas = document.getElementById('c');
const renderer = K.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: K.SHOT });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NoToneMapping;
renderer.setClearColor(0x000000, 1);
K.scene = new THREE.Scene();
K.camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.4, 16000);
const L = K.lights = {};
L.sun = new THREE.DirectionalLight(0xffffff, 1); L.sun.castShadow = true;
{ const sm = K.q.has('shadow') ? +K.q.get('shadow') : 4096; L.sun.shadow.mapSize.set(sm, sm); L.sun.shadow.bias = -0.0003; L.sun.shadow.normalBias = 0.25; L.sun.shadow.camera.near = 20; L.sun.shadow.camera.far = 1600; }
L.hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1);   // small fill on top of the sky image-based lighting
// four point lights for lanterns / lightning / dragon pearl. Owned by the fx module (position, color, intensity).
L.pt = Array.from({ length: 4 }, () => new THREE.PointLight(0xffb060, 0, 0, 2));
K.scene.add(L.sun, L.sun.target, L.hemi, ...L.pt);

// K.env: the look of the world this frame. Written by the film module, read by everyone.
K.env = {
  sunDir: new V3(-0.60, 0.58, 0.55).normalize(), sunColor: new THREE.Color(1.0, 0.93, 0.80), sunInt: 3.4,
  skyTop: new THREE.Color(0.07, 0.22, 0.60), skyHorizon: new THREE.Color(0.52, 0.70, 0.92), ground: new THREE.Color(0.30, 0.27, 0.20),
  hemiInt: 0.06, envInt: 0.9,
  fogColor: new THREE.Color(0.64, 0.76, 0.92), fogSun: new THREE.Color(1.0, 0.93, 0.80), fogDensity: 0.00030, fogFalloff: 0.022, fogBase: 0, mist: 0.5,
  storm: 0, wet: 0, dusk: 0, flash: 0, cloud: 0.45, wind: 0.25, windDir: new THREE.Vector2(0.8, 0.6), exposure: 1.0, rays: 0.10,
  shadowFocus: new V3(-10, 60, 80), shadowSize: 190,     // the shadow map covers a box this half-size around the focus (set per shot)
};
K.applyEnv = t => {
  const e = K.env, c = L.sun.shadow.camera;
  U.uTime.value = t;
  L.sun.color.copy(e.sunColor); L.sun.intensity = e.sunInt;
  L.sun.target.position.copy(e.shadowFocus); L.sun.position.copy(e.shadowFocus).addScaledVector(e.sunDir, 800);
  if (c.right !== e.shadowSize) { c.left = -e.shadowSize; c.right = e.shadowSize; c.top = e.shadowSize; c.bottom = -e.shadowSize; c.updateProjectionMatrix(); }
  L.hemi.color.copy(e.skyTop).lerp(e.skyHorizon, 0.4); L.hemi.groundColor.copy(e.ground); L.hemi.intensity = e.hemiInt * 3.0;
  K.scene.environmentIntensity = e.envInt;
  U.uSunDir.value.copy(e.sunDir); U.uSunCol.value.copy(e.sunColor).multiplyScalar(e.sunInt);
  U.uSkyCol.value.copy(e.skyTop).lerp(e.skyHorizon, 0.4); U.uGndCol.value.copy(e.ground);
  U.uFogCol.value.copy(e.fogColor); U.uFogSun.value.copy(e.fogSun);
  U.uFogP.value.set(e.fogDensity, e.fogFalloff, e.fogBase, e.mist);
  U.uWind.value.set(e.windDir.x, e.windDir.y, e.wind, t * (0.6 + e.wind));
  U.uEnv.value.set(e.storm, e.wet, e.dusk, e.flash);
};
// Build the sky reflection/ambient map: renders whatever is on layer 1 (the sky dome) into a cube and prefilters it.
// Called by main after all modules are initialised; call again if the sky changes a lot (dusk, storm).
K.makeEnvMap = () => {
  const rt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }), cc = new THREE.CubeCamera(1, 20000, rt);
  cc.position.set(0, 90, 60); cc.layers.set(1); cc.update(renderer, K.scene);
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromCubemap(rt.texture).texture;
  if (K.scene.environment) K.scene.environment.dispose();
  K.scene.environment = env; rt.dispose(); pm.dispose();
};

// ---------------------------------------------------------------- materials
let matId = 0;
// K.mat(opts) -> MeshStandardMaterial (PBR: sun with shadows, sky image-based lighting and reflections, point lights)
// with the film's haze built in and hooks for procedural detail.
//  Standard params pass through: color, roughness, metalness, side, vertexColors, flatShading, transparent, opacity, alphaTest,
//                                map, normalMap, normalScale, roughnessMap, aoMap, emissive, emissiveMap, envMapIntensity ...
//  fog: false -> skip haze · uniforms: { uFoo: {value} } extra uniforms
//  vertPars / fragPars: GLSL declarations (uniforms, attributes, varyings, functions)
//  vertNormal: GLSL run after the object normal is set — may edit `objectNormal`
//  vert:       GLSL run after `vec3 transformed = position` — may edit `transformed` (uTime, uWind, uEnv, noise available)
//  frag:       GLSL run before lighting. May edit: diffuseColor (vec4), roughnessFactor, metalnessFactor,
//              normal (view space; kBump(-vViewPosition, normal, height, strength)), totalEmissiveRadiance, or discard.
//              Available: vWPos (world pos), kN (world geometric normal), kV (world dir surface->camera), vOPos (object-space pos),
//              K.GLSL.noise / K.GLSL.world functions, all K.U uniforms.
//  fragEnd:    GLSL run at the very end (after haze); may edit gl_FragColor.
K.mat = (o = {}) => {
  const std = {}; for (const k in o) if (!['fog', 'uniforms', 'vertPars', 'fragPars', 'vertNormal', 'vert', 'frag', 'fragEnd', 'key'].includes(k)) std[k] = o[k];
  const m = new THREE.MeshStandardMaterial(std), id = o.key || ('k' + (matId++));
  m.userData.uniforms = Object.assign({}, o.uniforms || {});
  m.customProgramCacheKey = () => id;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, m.userData.uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos; varying vec3 vWNrm; varying vec3 vOPos;\nuniform float uTime; uniform vec4 uWind; uniform vec4 uEnv; uniform sampler2D uNoiseTex;\n' + K.GLSL.noise + (o.vertPars || ''))
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (o.vertNormal || ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOPos = position;\n' + (o.vert || ''))
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWPos = (mvPosition.xyz - viewMatrix[3].xyz) * mat3(viewMatrix);\nvWNrm = transformedNormal * mat3(viewMatrix);');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos; varying vec3 vWNrm; varying vec3 vOPos;\n' + K.GLSL.uniforms + K.GLSL.noise + K.GLSL.fog + K.GLSL.world + (o.fragPars || ''))
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        vec3 kN = normalize(vWNrm) * (gl_FrontFacing ? 1. : -1.); vec3 kV = normalize(cameraPosition - vWPos);
        ${o.frag || ''}`)
      .replace('#include <fog_fragment>', (o.fog === false ? '' : 'gl_FragColor.rgb = kFog(gl_FragColor.rgb, vWPos);\n') + (o.fragEnd || ''));
  };
  return m;
};
// K.shaderMat(opts) -> THREE.ShaderMaterial with K.U uniforms + GLSL library prepended (sky, water, particles…).
K.shaderMat = (o = {}) => {
  const p = Object.assign({}, o);
  p.uniforms = Object.assign({}, U, o.uniforms || {});
  p.vertexShader = K.GLSL.uniforms + K.GLSL.noise + '\n' + o.vertexShader;
  p.fragmentShader = K.GLSL.uniforms + K.GLSL.noise + K.GLSL.fog + K.GLSL.world + '\n' + o.fragmentShader;
  return new THREE.ShaderMaterial(p);
};

// ---------------------------------------------------------------- baking
const bakeScene = new THREE.Scene(), bakeCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const bakeQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); bakeScene.add(bakeQuad);
// K.bake(w, h, fragBody, opts) -> THREE.Texture. fragBody is GLSL that defines `vec4 bake(vec2 uv)`; K.GLSL.noise is available.
// opts: { type: THREE.UnsignedByteType|HalfFloatType, repeat: true, mips: true, uniforms, srgb: false }
K.bake = (w, h, frag, o = {}) => {
  const rt = new THREE.WebGLRenderTarget(w, h, { type: o.type || THREE.UnsignedByteType, depthBuffer: false, generateMipmaps: o.mips !== false, minFilter: o.mips !== false ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: o.repeat === false ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping, wrapT: o.repeat === false ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping, colorSpace: o.srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace });
  const m = new THREE.ShaderMaterial({ uniforms: o.uniforms || {}, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 vUv;\n' + K.GLSL.noise + '\n' + frag + '\nvoid main(){ gl_FragColor = bake(vUv); }' });
  bakeQuad.material = m; const prev = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.render(bakeScene, bakeCam); renderer.setRenderTarget(prev); m.dispose();
  rt.texture.anisotropy = 8; return rt.texture;
};
// shared tileable textures. K.tex.noise: RGBA value noise 256² (4 independent channels). K.tex.fbm: RGBA 512², r = fbm, g = ridged, b = worley F1, a = fine fbm.
K.tex = {};
{
  const N = 256, d = new Uint8Array(N * N * 4), r = K.rng(1234); for (let i = 0; i < d.length; i++) d[i] = (r() * 256) | 0;
  const t = K.tex.noise = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  K.tex.fbm = K.bake(512, 512, /* glsl */`
    float tn(vec2 p, float per){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
      #define H(o) kHash12(mod(i+o, per))
      return mix(mix(H(vec2(0,0)),H(vec2(1,0)),f.x), mix(H(vec2(0,1)),H(vec2(1,1)),f.x), f.y); }
    float tf(vec2 p, float per){ float s=0., a=.5; for(int i=0;i<6;i++){ s+=a*tn(p*per, per); per*=2.; a*=.5; } return s/.984; }
    float tr(vec2 p, float per){ float s=0., a=.5; for(int i=0;i<5;i++){ float v=1.-abs(2.*tn(p*per+3.7, per)-1.); s+=a*v*v; per*=2.; a*=.5; } return s/.97; }
    float tw(vec2 p, float per){ p*=per; vec2 n=floor(p), f=fract(p); float d=8.; for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(i,j); vec2 o=kHash22(mod(n+g, per)); vec2 r=g+o-f; d=min(d,dot(r,r)); } return sqrt(d); }
    vec4 bake(vec2 uv){ return vec4(tf(uv, 4.), tr(uv, 4.), tw(uv, 12.), tf(uv+.37, 16.)); }`);
  U.uNoiseTex.value = K.tex.fbm;
}

// ---------------------------------------------------------------- geometry helpers
// merge BufferGeometries (position/normal/uv/color where present in all). Indexed or not -> indexed output if all indexed.
K.merge = geos => {
  geos = geos.filter(Boolean); if (!geos.length) return new THREE.BufferGeometry();
  const names = Object.keys(geos[0].attributes).filter(n => geos.every(g => g.attributes[n]));
  const allIdx = geos.every(g => g.index); let vc = 0, ic = 0; for (const g of geos) { vc += g.attributes.position.count; ic += allIdx ? g.index.count : 0; }
  const out = new THREE.BufferGeometry();
  for (const n of names) { const is = geos[0].attributes[n].itemSize, arr = new Float32Array(vc * is); let o = 0; for (const g of geos) { arr.set(g.attributes[n].array, o); o += g.attributes[n].count * is; } out.setAttribute(n, new THREE.BufferAttribute(arr, is)); }
  if (allIdx) { const idx = new Uint32Array(ic); let o = 0, vo = 0; for (const g of geos) { const a = g.index.array; for (let i = 0; i < a.length; i++) idx[o + i] = a[i] + vo; o += a.length; vo += g.attributes.position.count; } out.setIndex(new THREE.BufferAttribute(idx, 1)); }
  return out;
};
// paint a constant vertex colour onto a geometry (adds a `color` attribute); returns the geometry
K.tint = (g, r, gg, b) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = r; a[i * 3 + 1] = gg; a[i * 3 + 2] = b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };

// ---------------------------------------------------------------- modules
K.mods = []; K.mod = {}; K.errors = [];
K.fail = (where, e) => { const s = `[${where}] ${e && e.stack ? e.stack.split('\n').slice(0, 3).join('\n') : e}`; K.errors.push(s); console.error(s); const el = document.getElementById('err'); if (el && K.q.has('dbg')) el.textContent = K.errors.slice(-6).join('\n'); };
// K.reg(name, { init(), update(F) }) — init builds everything once; update(F) poses it for film time F.t.
// update MUST be a pure function of F (no accumulated state): any frame can be rendered alone, in any order.
K.reg = (name, m) => { m.name = name; K.mods.push(m); K.mod[name] = m; };
