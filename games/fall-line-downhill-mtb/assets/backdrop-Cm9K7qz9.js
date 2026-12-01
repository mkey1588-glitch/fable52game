import{Ct as e,G as t,Hn as n,It as r,Jn as i,Mn as a,Pn as o,Qt as s,Un as c,W as l,_r as u,fr as d,ft as f,h as p,ir as ee,l as m,m as te,mr as h,pr as g,u as _,zt as ne}from"./three.core-Xv2swFyl.js";import{n as re}from"./sky-B3-657z2.js";import{n as ie}from"./BufferGeometryUtils-qCo5Ep-6.js";var v=`
float bdHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
// Value in -1..1, and its derivative.
vec3 bdNoised(vec2 x) {
  vec2 i = floor(x);
  vec2 f = x - i;
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec2 du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
  float a = bdHash(i);
  float b = bdHash(i + vec2(1.0, 0.0));
  float c = bdHash(i + vec2(0.0, 1.0));
  float d = bdHash(i + vec2(1.0, 1.0));
  float k1 = b - a;
  float k2 = c - a;
  float k4 = a - b - c + d;
  return vec3(-1.0 + 2.0 * (a + k1 * u.x + k2 * u.y + k4 * u.x * u.y),
    2.0 * du * vec2(k1 + k4 * u.y, k2 + k4 * u.x));
}
float bdNoise(vec2 x) {
  vec2 i = floor(x);
  vec2 f = x - i;
  f = f * f * (3.0 - 2.0 * f);
  return -1.0 + 2.0 * mix(mix(bdHash(i), bdHash(i + vec2(1.0, 0.0)), f.x),
    mix(bdHash(i + vec2(0.0, 1.0)), bdHash(i + vec2(1.0, 1.0)), f.x), f.y);
}
const mat2 BD_TURN = mat2(0.8, -0.6, 0.6, 0.8);
// Slopes damp the finer octaves: the look of eroded ground (smooth valleys, sharp crests).
float bdEroded(vec2 p, int octaves) {
  float a = 0.0;
  float b = 1.0;
  vec2 d = vec2(0.0);
  for (int i = 0; i < 14; i++) {
    if (i >= octaves) break;
    vec3 n = bdNoised(p);
    d += n.yz;
    a += b * n.x / (1.0 + dot(d, d));
    b *= 0.5;
    p = BD_TURN * p * 2.0;
  }
  return a;
}
// Ridged and eroded: sharp alpine crests with gullies falling from them.
float bdAlpine(vec2 p, int octaves) {
  float a = 0.0;
  float b = 0.5;
  float w = 1.0;
  vec2 d = vec2(0.0);
  for (int i = 0; i < 14; i++) {
    if (i >= octaves) break;
    vec3 n = bdNoised(p);
    float r = 1.0 - abs(n.x);
    r *= r;
    d += n.yz * w * (1.0 - abs(n.x));
    a += b * r * w / (1.0 + 0.35 * dot(d, d));
    w = clamp(r * 1.7, 0.0, 1.0);
    b *= 0.5;
    p = BD_TURN * p * 2.03 + 3.1;
  }
  return a;
}
`,y=`
uniform vec2 uCentre;
uniform vec2 uHalf;
uniform float uDescent;
uniform vec2 uSeed;
uniform float uFloor;
uniform float uFarTall;
float bdRect(vec2 q) {
  vec2 d = abs(q) - uHalf;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}
`,b=`
float bdHeight(vec2 p, int octaves) {
  vec2 q = p - uCentre;
  float d = bdRect(q);
  float side = atan(q.y, q.x);
  float open = smoothstep(0.15, 0.95, cos(side - uDescent));
  vec2 s = q + uSeed;
  float wob = bdNoise(s / 5200.0);
  float wob2 = bdNoise(s / 3300.0 + 7.3);
  // Forested ridges.
  float eN = smoothstep(700.0, 1800.0 + 500.0 * wob, d)
    * (1.0 - smoothstep(3400.0 + 600.0 * wob2, 4700.0, d));
  float mN = bdEroded(s / 1700.0, octaves);
  float hN = eN * max(0.0, 420.0 + 520.0 * mN + 160.0 * wob2) * mix(1.0, 0.42, open);
  // Higher ridges, rock on their crests.
  float eM = smoothstep(3200.0, 5200.0 + 700.0 * wob2, d)
    * (1.0 - smoothstep(9200.0 + 900.0 * wob, 11800.0, d));
  float mM = bdEroded(s / 2900.0 + 11.0, octaves);
  float rM = bdAlpine(s / 4200.0 + 5.0, octaves);
  float hM = eM * max(0.0, 650.0 + 620.0 * mM + 900.0 * rM) * mix(1.0, 0.62, open);
  // The far range.
  float eF = smoothstep(8000.0, 13500.0, d) * (1.0 - smoothstep(30000.0, 36000.0, d));
  float rF = bdAlpine(s / 8200.0 + 21.0, octaves);
  float mF = bdEroded(s / 6100.0 + 31.0, octaves);
  float hF = eF * max(0.0, 900.0 + 4300.0 * rF + 600.0 * mF + 500.0 * wob) * uFarTall;
  // The valleys between: rolling wooded ground, never a flat floor.
  float hills = smoothstep(500.0, 1500.0, d)
    * max(0.0, 110.0 + 150.0 * bdEroded(s / 1250.0 + 2.0, octaves) + 60.0 * wob);
  return hills + hN + hM + hF;
}
`,x=`
uniform vec3 uBand;
vec2 bdPolarXZ(vec2 uv) {
  
  float r = mix(uBand.x, uBand.y, pow(clamp(uv.y, 0.0, 1.0), uBand.z));
  float a = uv.x * 6.28318530718;
  return uCentre + r * vec2(cos(a), sin(a));
}
`,S=`
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,ae=`
precision highp float;
uniform vec2 uSize;
uniform int uOctaves;
${v}
${y}
${b}
${x}
void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  
  uv.y = (gl_FragCoord.y - 0.5) / (uSize.y - 1.0);
  vec2 p = bdPolarXZ(uv);
  gl_FragColor = vec4(bdHeight(p, uOctaves), 0.0, 0.0, 1.0);
}
`,oe=`
precision highp float;
uniform vec2 uSize;
uniform vec3 uSun;
uniform sampler2D uOwn;
${v}
${y}
${x}

uniform sampler2D uH0;
uniform sampler2D uH1;
uniform sampler2D uH2;
uniform vec4 uRadii;
uniform vec3 uPowers;
uniform vec3 uRowsAll;
float bdBand(sampler2D t, float r, float r0, float r1, float k, float rows, float u) {
  float v = pow(clamp((r - r0) / (r1 - r0), 0.0, 1.0), 1.0 / k);
  v = (v * (rows - 1.0) + 0.5) / rows;
  return texture2D(t, vec2(u, v)).r;
}
float bdAt(vec2 p) {
  vec2 q = p - uCentre;
  float r = length(q);
  if (r < uRadii.x || r > uRadii.w) return 0.0;
  float u = atan(q.y, q.x) / 6.28318530718;
  if (r < uRadii.y) return bdBand(uH0, r, uRadii.x, uRadii.y, uPowers.x, uRowsAll.x, u);
  if (r < uRadii.z) return bdBand(uH1, r, uRadii.y, uRadii.z, uPowers.y, uRowsAll.y, u);
  return bdBand(uH2, r, uRadii.z, uRadii.w, uPowers.z, uRowsAll.z, u);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  uv.y = (gl_FragCoord.y - 0.5) / (uSize.y - 1.0);
  vec2 p = bdPolarXZ(uv);
  float h = texture2D(uOwn, gl_FragCoord.xy / uSize).r;
  vec3 at = vec3(p.x, uFloor + h + 6.0, p.y);
  
  
  
  float lit = 1.0;
  float t = 45.0;
  for (int i = 0; i < 56; i++) {
    vec3 q = at + uSun * t;
    if (q.y > uFloor + 6200.0) break;
    float dy = q.y - (uFloor + bdAt(q.xz)) + 0.012 * t;
    lit = min(lit, 10.0 * dy / t);
    if (lit < -0.2) break;
    t = t * 1.11 + 8.0;
  }
  lit = smoothstep(-0.05, 1.0, lit);
  
  float closed = 0.0;
  float ring = 0.0;
  for (int k = 0; k < 8; k++) {
    float a = float(k) * 0.785398 + 0.39;
    vec2 dir = vec2(cos(a), sin(a));
    float h1 = bdAt(p + dir * 45.0);
    float h2 = bdAt(p + dir * 160.0);
    float h3 = bdAt(p + dir * 520.0);
    closed += clamp((h1 - h) / 45.0, 0.0, 1.0) * 0.25
      + clamp((h2 - h) / 160.0, 0.0, 1.0) * 0.35
      + clamp((h3 - h) / 520.0, 0.0, 1.0) * 0.4;
    ring += h1;
  }
  float sky = clamp(1.0 - closed / 8.0 * 1.25, 0.0, 1.0);
  float crest = clamp(0.5 + (h - ring / 8.0) / 30.0, 0.0, 1.0);
  gl_FragColor = vec4(lit, sky, crest, 1.0);
}
`,se=`
uniform sampler2D uHeight;
uniform vec2 uRows;
uniform vec3 uShift;
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vGround;
${y}
${x}
void main() {
  vUv = uv;
  vec2 p = bdPolarXZ(uv);
  float v = (uv.y * (uRows.x - 1.0) + 0.5) / uRows.x;
  float h = textureLod(uHeight, vec2(uv.x, v), 0.0).r;
  
  vec3 world = vec3(p.x, uFloor + h - position.y * 320.0, p.y);
  vGround = world;
  world += uShift;
  vWorld = world;
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
`,C=`
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uHazeColor;
uniform vec3 uMistColor;
uniform vec4 uSeason;    
uniform vec4 uWeather;   
uniform vec4 uAir;       
uniform vec2 uDrift;
uniform float uBright;
uniform float uFade;

float bdSaturate(float x) { return clamp(x, 0.0, 1.0); }

float bdClump(vec2 p, float scale) {
  vec2 w = (p + uDrift) / scale;
  float c = 0.5 + 0.5 * (bdNoise(w) * 0.6 + bdNoise(w * 2.6 + 5.1) * 0.3 + bdNoise(w * 6.1 + 1.7) * 0.1);
  return smoothstep(0.2, 0.8, c);
}



float bdMist(vec3 eye, vec3 at, float base, float height, float density) {
  float len = length(at - eye);
  float a = max((eye.y - base) / height, -2.0);
  float b = max((at.y - base) / height, -2.0);
  float mean = abs(b - a) < 1e-3 ? exp(-a) : (exp(-a) - exp(-b)) / (b - a);
  float banks = mix(bdClump(at.xz, 2400.0), bdClump(mix(eye.xz, at.xz, 0.6), 1700.0), 0.35);
  return density * len * mean * (0.25 + 1.1 * banks);
}


float bdCloud(vec3 eye, vec3 at, float base, float depth, float density) {
  if (density <= 0.0) return 0.0;
  float centre = base + depth * 0.5;
  float half_ = depth * 0.5;
  float sum = 0.0;
  for (int i = 0; i < 6; i++) {
    vec3 p = mix(eye, at, (float(i) + 0.5) / 6.0);
    float k = (p.y - centre) / half_;
    float layer = exp(-k * k * 1.6);
    if (layer < 0.01) continue;
    sum += layer * bdClump(p.xz, 3300.0);
  }
  return sum / 6.0 * length(at - eye) * density;
}


vec3 bdShade(vec3 g, vec3 seen, vec3 n, float sunLit, float sky, float crest, float wooded) {
  float alt = g.y - uFloor;
  vec2 q = g.xz - uCentre + uSeed;
  float foot = max(length(fwidth(g)), 0.01);
  float slope = 1.0 - n.y;
  float big = bdNoise(q / 900.0);
  float midN = bdNoise(q / 210.0 + 1.3);
  float small = bdNoise(q / 55.0 + 4.1);
  
  small *= 1.0 - smoothstep(18.0, 40.0, foot);

  
  float treeLine = uSeason.z + 220.0 * big + 120.0 * midN;
  float forest = (1.0 - smoothstep(treeLine - 120.0, treeLine + 60.0, alt))
    * (1.0 - smoothstep(0.4, 0.6, slope + 0.12 * midN - 0.08 * (1.0 - crest)));
  
  
  float belts = smoothstep(0.3, 0.62, 0.5 + 0.42 * bdNoise(q / 340.0 + 21.0) + 0.18 * bdNoise(q / 95.0 + 5.0)
    + 0.35 * (crest - 0.5) - 0.45 * smoothstep(treeLine - 650.0, treeLine, alt)
    + 0.28 * (1.0 - smoothstep(250.0, treeLine - 500.0, alt)));
  forest *= mix(1.0, belts, uSeason.y);
  forest = max(forest, wooded * mix(1.0, 0.55 + 0.45 * belts, uSeason.y));
  float rock = smoothstep(0.3, 0.55, slope + 0.12 * small + 0.1 * crest);
  float snowLine = uSeason.x + 260.0 * big + 90.0 * midN - 160.0 * (1.0 - crest);
  
  float snow = smoothstep(snowLine - 60.0, snowLine + 160.0, alt)
    * (1.0 - smoothstep(0.32, 0.55, slope + 0.14 * small + 0.08 * midN + 0.12 * crest));
  
  float strata = 0.5 + 0.5 * sin(g.y / 23.0 + 3.0 * big + 1.5 * small);
  
  snow = max(snow, uSeason.y * (1.0 - smoothstep(0.5, 0.74,
    slope + 0.3 * (strata - 0.5) * smoothstep(0.25, 0.5, slope) + 0.1 * small - 0.05 * crest)));
  vec3 rockCol = mix(vec3(0.10, 0.10, 0.10), vec3(0.23, 0.225, 0.22), strata * 0.6 + 0.4 * bdSaturate(alt / 3500.0));
  rockCol *= 0.85 + 0.3 * (0.5 + 0.5 * small);
  
  vec3 meadow = mix(vec3(0.06, 0.075, 0.03), vec3(0.105, 0.09, 0.055), uSeason.w);
  meadow = mix(meadow, vec3(0.17, 0.165, 0.155), smoothstep(0.1, 0.5, slope + 0.3 * small) * 0.7);
  vec3 ground = mix(meadow, rockCol, rock);

  
  vec2 cell = g.xz / 9.0;
  vec2 ci = floor(cell);
  float nearest = 9.0;
  float crownLight = 0.0;
  float kind = 0.0;
  float crowns = 1.0 - smoothstep(1.2, 3.2, foot);
  if (crowns > 0.0) {
    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 o = ci + vec2(float(x), float(y));
        vec2 c = o + vec2(bdHash(o), bdHash(o + 17.0)) * 0.8 + 0.1;
        vec2 r = cell - c;
        float dd = dot(r, r);
        if (dd < nearest) {
          nearest = dd;
          crownLight = dot(normalize(vec3(r.x, 0.55, r.y)), uSunDir);
          kind = bdHash(o + 41.0);
        }
      }
    }
  }
  float crownShape = smoothstep(0.45, 0.05, nearest);
  
  float conifer = smoothstep(0.38, 0.62, 0.5 + 0.38 * bdNoise(q / 520.0 + 9.0) + 0.22 * bdNoise(q / 140.0 + 2.0)
    + 0.3 * bdSaturate((alt - 500.0) / 900.0) + 0.12);
  vec3 needle = vec3(0.018, 0.034, 0.022);
  vec3 leafA = mix(vec3(0.05, 0.07, 0.025), vec3(0.20, 0.10, 0.04), uSeason.w);
  vec3 leafB = mix(vec3(0.06, 0.08, 0.03), vec3(0.24, 0.18, 0.055), uSeason.w);
  vec3 larch = mix(vec3(0.04, 0.06, 0.03), vec3(0.30, 0.22, 0.07), uSeason.w);
  
  vec3 bare = vec3(0.2, 0.2, 0.21);
  leafA = mix(leafA, bare, uSeason.y);
  leafB = mix(leafB, bare * 1.08, uSeason.y);
  larch = mix(larch, bare * 0.92, uSeason.y);
  float highWood = smoothstep(treeLine - 520.0, treeLine - 200.0, alt);
  vec3 broad = mix(leafA, leafB, smoothstep(0.3, 0.7, kind));
  
  float stand = smoothstep(-0.2, 0.4, bdNoise(q / 75.0 + 13.0));
  vec3 woodAvg = mix(mix(broad, larch, highWood), needle,
    mix(conifer * (0.6 + 0.4 * (1.0 - stand)), smoothstep(0.4, 0.6, conifer), uSeason.y));
  vec3 woodOne = kind < mix(0.15 + 0.6 * (1.0 - conifer), 0.5, highWood) * (0.5 + stand)
    ? mix(broad, larch, highWood) : needle;
  vec3 woodCol = mix(woodAvg, woodOne, crowns);
  float woodShade = mix(0.7, mix(0.45, 1.15, bdSaturate(crownLight * 0.8 + 0.4)) * mix(0.55, 1.0, crownShape), crowns);
  woodCol *= woodShade;
  
  vec3 snowCol = vec3(0.82, 0.85, 0.89);
  
  float coniferHere = mix(conifer, kind < 0.5 ? conifer : 1.0, crowns);
  coniferHere = mix(coniferHere, smoothstep(0.4, 0.6, coniferHere), uSeason.y);
  vec3 snowWood = mix(woodCol, snowCol * 0.72, mix(0.42, 0.14, coniferHere) * (0.6 + 0.4 * crownShape * crowns));
  woodCol = mix(woodCol, snowWood, uSeason.y);

  vec3 albedo = mix(ground, woodCol, forest);
  
  
  float hides = mix(0.6, mix(0.45, 0.92, coniferHere), uSeason.y);
  
  
  float clump18 = bdNoise(g.xz / 18.0 + 7.0) * (1.0 - smoothstep(4.0, 9.0, foot));
  float clump7 = bdNoise(g.xz / 7.0 + 3.0) * (1.0 - smoothstep(1.6, 3.6, foot));
  float gaps = smoothstep(0.3, 0.8, 0.5 + 0.5 * (0.65 * clump18 + 0.35 * clump7));
  hides = min(0.96, hides * mix(1.0, mix(1.2, 0.5, gaps), uSeason.y));
  woodCol *= mix(1.0, mix(0.7, 1.15, gaps), uSeason.y);
  float snowSeen = snow * (1.0 - forest * hides);
  albedo = mix(albedo, snowCol * (0.92 + 0.08 * small), snowSeen);
  
  albedo *= mix(1.0, 0.72, uWeather.x * (1.0 - snow));

  
  float ndl = max(dot(n, uSunDir), 0.0);
  float wrap = dot(n, uSunDir) * 0.5 + 0.5;
  vec3 sun = uSunColor * ndl * sunLit;
  vec3 hemi = mix(uGroundColor, uSkyColor, 0.5 + 0.5 * n.y) * (0.3 + 0.7 * sky);
  hemi *= 1.0 + 0.45 * snowSeen * snowSeen * uSeason.y;
  vec3 color = albedo * (sun + hemi * (0.85 + 0.15 * wrap)) * 0.31830988618 * uBright;
  
  vec3 toEye = normalize(cameraPosition - seen);
  float glint = pow(max(dot(reflect(-uSunDir, n), toEye), 0.0), 24.0) * snow * sunLit;
  color += uSunColor * glint * 0.04;

  
  vec3 eye = cameraPosition;
  float dist = length(seen - eye);
  color = mix(color, uHazeColor, 1.0 - exp(-dist * uAir.x));
  float mist = bdMist(eye, seen, uFloor, uAir.z, uAir.y);
  color = mix(color, uMistColor, 1.0 - exp(-mist));
  float cloud = bdCloud(eye, seen, uFloor + uWeather.y, uWeather.z, uWeather.w);
  color = mix(color, uMistColor * 1.04, 1.0 - exp(-cloud));
  #ifdef BD_COVER_DEBUG
  color = vec3(forest, snowSeen, coniferHere) * 0.6;
  #endif
  return color;
}
`,ce=`
uniform sampler2D uHeight;
uniform sampler2D uLight;
uniform vec2 uRows;
uniform vec2 uTexel;
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vGround;
${v}
${y}
${x}
${C}

vec3 bdPoint(vec2 uv) {
  vec2 p = bdPolarXZ(uv);
  float v = (clamp(uv.y, 0.0, 1.0) * (uRows.x - 1.0) + 0.5) / uRows.x;
  return vec3(p.x, texture2D(uHeight, vec2(uv.x, v)).r, p.y);
}

void main() {
  
  
  vec2 dv = vec2(0.0, uTexel.y);
  vec3 pc = bdPoint(vUv - dv);
  vec3 pd = bdPoint(vUv + dv);
  float radial = length(pd.xz - pc.xz) * 0.5;
  float round_ = 6.28318530718 * length(vGround.xz - uCentre);
  vec2 du = vec2(max(uTexel.x, radial / round_), 0.0);
  vec3 pa = bdPoint(vUv - du);
  vec3 pb = bdPoint(vUv + du);
  vec3 n = cross(pd - pc, pb - pa);
  n = dot(n, n) > 1e-12 ? normalize(n) : vec3(0.0, 1.0, 0.0);
  if (n.y < 0.0) n = -n;
  vec3 g = vGround;
  vec2 q = g.xz - uCentre + uSeed;
  
  float foot = max(length(fwidth(g)), 0.01);
  float texel = length(pb - pa) * 0.5;
  float fineScale = max(6.0, texel * 0.9);
  vec3 fine = bdNoised(q / fineScale) + 0.5 * bdNoised(q / (fineScale * 0.43) + 3.7);
  float fineFade = 1.0 - smoothstep(fineScale * 0.18, fineScale * 0.45, foot);
  n = normalize(n - vec3(fine.y, 0.0, fine.z) * 0.32 * fineFade);
  vec4 baked = texture2D(uLight, vec2(vUv.x, (vUv.y * (uRows.x - 1.0) + 0.5) / uRows.x));
  vec3 color = bdShade(g, vWorld, n, baked.r, baked.g, baked.b, 0.0);
  #ifdef BD_DEBUG
  color = BD_DEBUG * (0.4 + 0.6 * max(dot(n, uSunDir), 0.0));
  #endif
  gl_FragColor = vec4(color, uFade);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,le=`
varying vec3 vWorld;
varying vec3 vNormal;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * world;
}
`,ue=`
uniform float uWooded;
varying vec3 vWorld;
varying vec3 vNormal;
${v}
${y}
${C}
void main() {
  vec3 n = normalize(vNormal);
  if (n.y < 0.0) n = -n;
  vec2 q = vWorld.xz - uCentre + uSeed;
  
  float foot = max(length(fwidth(vWorld)), 0.01);
  vec3 fine = bdNoised(q / 14.0) + 0.5 * bdNoised(q / 6.0 + 3.7);
  n = normalize(n - vec3(fine.y, 0.0, fine.z) * 0.25 * (1.0 - smoothstep(2.0, 5.0, foot)));
  vec3 color = bdShade(vWorld, vWorld, n, 1.0, 0.85, 0.5, uWooded);
  #ifdef BD_DEBUG
  color = BD_DEBUG * (0.4 + 0.6 * max(dot(n, uSunDir), 0.0));
  #endif
  gl_FragColor = vec4(color, uFade);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,w=[1.15,1.45,1.7],T=24e5,E=8;function de(e,t,n,r){let i=t+2,a=(e+1)*i,o=new Float32Array(a*2),s=new Float32Array(a*3);for(let a=0;a<i;a++){let c=a===0?0:a===i-1?1:(a-1)/(t-1),l=+(a===0||a===i-1);for(let t=0;t<=e;t++){let i=a*(e+1)+t;o[i*2]=n+(r-n)*t/e,o[i*2+1]=c,s[i*3+1]=l}}let c=new Uint32Array(e*(i-1)*6),l=0;for(let t=0;t<i-1;t++)for(let n=0;n<e;n++){let r=t*(e+1)+n,i=r+1,a=r+e+1,o=a+1;c[l++]=r,c[l++]=i,c[l++]=a,c[l++]=i,c[l++]=o,c[l++]=a}let u=new _;return u.setAttribute(`position`,new m(s,3)),u.setAttribute(`uv`,new m(o,2)),u.setIndex(new m(c,1)),u}function D(m,v,y,b){let x=m.terrain,C=x.originX,D=x.originZ,O=C+(x.cols-1)*x.cell,k=D+(x.rows-1)*x.cell,A=1/0;for(let e of x.heights)A=Math.min(A,e);let j=new d((C+O)/2,(D+k)/2),M=new d((O-C)/2,(k-D)/2),N=M.length(),P=A-260,F=[Math.min(M.x,M.y)+350,N+4700,N+11800,N+36500],{heading:fe}=re(m),I=new d(m.seed*.6180339%1*9e3+1700,m.seed*.7548776%1*9e3+900),L=m.look?.backdrop?.seed;L&&I.set(L[0],L[1]);let R={uCentre:{value:j},uHalf:{value:M},uDescent:{value:fe},uSeed:{value:I},uFloor:{value:P},uFarTall:{value:1}};b.extensions.has(`EXT_color_buffer_float`);let z=typeof location>`u`?null:new URLSearchParams(location.search).get(`backdropDebug`),B=z!==null&&z!==`cover`,V=z===`cover`,pe=[`vec3(0.9, 0.2, 0.2)`,`vec3(0.2, 0.9, 0.2)`,`vec3(0.2, 0.3, 0.95)`],H=new e(new ne(2,2));H.frustumCulled=!1;let me=new n;me.add(H);let he=new r(-1,1,1,-1,0,1),U=new g(0,1,0),ge=new c({vertexShader:S,fragmentShader:ae,uniforms:{...R,uBand:{value:new g},uSize:{value:new d},uOctaves:{value:y.octaves}},depthTest:!1,depthWrite:!1}),W=new c({vertexShader:S,fragmentShader:oe,uniforms:{...R,uBand:{value:new g},uSize:{value:new d},uSun:{value:U},uOwn:{value:null},uH0:{value:null},uH1:{value:null},uH2:{value:null},uRadii:{value:new h(F[0],F[1],F[2],F[3])},uPowers:{value:new g(...w)},uRowsAll:{value:new g(y.rows[0],y.rows[1],y.rows[2])}},depthTest:!1,depthWrite:!1}),G=new l;G.name=`backdrop`,G.userData.fade=0;let _e=new g,K=new d,q={uSunDir:{value:new g(0,1,0)},uSunColor:{value:new p},uSkyColor:{value:new p},uGroundColor:{value:new p},uHazeColor:{value:new p},uMistColor:{value:new p},uSeason:{value:new h(v.snowLine,v.snowEverywhere,v.treeLine,v.turned)},uWeather:{value:new h(v.wet,v.cloudBase,v.cloudDepth,v.cloudDensity)},uAir:{value:new h(3e-5,v.mistDensity,v.mistHeight,1)},uDrift:{value:K},uBright:{value:1},uFade:{value:0},uShift:{value:_e}},J=[];for(let n=0;n<3;n++){let r=y.rows[n],l=new u(y.texture,r,{type:t,format:a,minFilter:f,magFilter:f,wrapS:o,wrapT:te,depthBuffer:!1,generateMipmaps:!1}),p=new u(y.texture,r,{type:ee,format:s,minFilter:f,magFilter:f,wrapS:o,wrapT:te,depthBuffer:!1,generateMipmaps:!1}),m=new g(F[n],F[n+1],w[n]),h=new c({vertexShader:se,fragmentShader:ce,uniforms:{...R,...q,uBand:{value:m},uHeight:{value:l.texture},uLight:{value:p.texture},uRows:{value:new d(r,0)},uTexel:{value:new d(1/y.texture,1/(r-1))}},fog:!1,transparent:!0,depthWrite:!0});h.name=`backdrop-${n}`,B&&(h.defines={BD_DEBUG:pe[n]}),V&&(h.defines={BD_COVER_DEBUG:``});let _=[],ne=F[n],re=F[n+1];for(let t=0;t<E;t++){let r=t/E,a=(t+1)/E,o=de(y.columns/E,y.meshRows[n],r,a),s=r*Math.PI*2,c=a*Math.PI*2,l=[];for(let e=0;e<=8;e++){let t=s+(c-s)*e/8;for(let e of[ne,re])for(let n of[P-400,P+6500])l.push(new g(j.x+Math.cos(t)*e,n,j.y+Math.sin(t)*e))}let u=new i().setFromPoints(l);u.radius+=600,o.boundingSphere=u;let d=new e(o,h);d.name=`backdrop-band-${n}`,d.matrixAutoUpdate=!1,d.renderOrder=-900+n,G.add(d),_.push(d)}J.push({r0:F[n],r1:F[n+1],power:w[n],rows:r,height:l,light:p,material:h,meshes:_})}W.uniforms.uH0.value=J[0].height.texture,W.uniforms.uH1.value=J[1].height.texture,W.uniforms.uH2.value=J[2].height.texture;let Y=[],ve={height:1,light:6},X=e=>{let t=Math.max(4,Math.floor(T/ve[e]/y.texture));for(let n of J)for(let r=0;r<n.rows;r+=t)Y.push({band:n,pass:e,y0:r,rows:Math.min(t,n.rows-r)})};X(`height`),X(`light`);let Z=!1,ye=e=>{let t=e.pass===`height`?e.band.height:e.band.light,n=e.pass===`height`?ge:W;n.uniforms.uBand.value.set(e.band.r0,e.band.r1,e.band.power),n.uniforms.uSize.value.set(y.texture,e.band.rows),e.pass===`light`&&(n.uniforms.uOwn.value=e.band.height.texture),H.material=n,t.scissor.set(0,e.y0,y.texture,e.rows),t.scissorTest=!0,t.viewport.set(0,0,y.texture,e.band.rows);let r=b.getRenderTarget(),i=b.autoClear;b.autoClear=!1,b.setRenderTarget(t),b.render(me,he),b.setRenderTarget(r),b.autoClear=i},Q=[],be=()=>{for(let e of Q)G.remove(e),e.geometry.dispose(),e.material.dispose();Q.length=0},xe=!0,$=new p,Se=new p(v.sunTint[0],v.sunTint[1],v.sunTint[2]);return{group:G,get ready(){return Z},reach:F[3],bake(){let e=0;for(;Y.length>0;){let t=Y[0],n=y.texture*t.rows*ve[t.pass];if(e>0&&e+n>T)break;Y.shift(),ye(t),e+=n}return Z=Y.length===0,Z},relight(e){U.copy(e).normalize(),Y.some(e=>e.pass===`light`)||X(`light`)},update(e,t,n,r,i){q.uSunDir.value.copy(t.sunDirection),t.sunDirection.angleTo(U)>.004&&Z&&(U.copy(t.sunDirection),X(`light`)),q.uSunColor.value.copy(t.sun.color).multiplyScalar(t.sun.intensity).multiply(Se);let a=t.hemi;a?(q.uSkyColor.value.copy(a.color).multiplyScalar(a.intensity),q.uGroundColor.value.copy(a.groundColor).multiplyScalar(a.intensity)):(q.uSkyColor.value.setRGB(.6,.7,.85),q.uGroundColor.value.setRGB(.3,.28,.25));let o=q.uSkyColor.value,s=q.uSunColor.value;$.setRGB(o.r*.55+s.r*.12,o.g*.55+s.g*.12,o.b*.55+s.b*.12),$.multiplyScalar(.604788783742),q.uMistColor.value.setRGB($.r*v.mistTint[0],$.g*v.mistTint[1],$.b*v.mistTint[2]),q.uHazeColor.value.copy(q.uMistColor.value).multiplyScalar(t.airAfter?1:1.12);let c=q.uAir.value;c.x=t.airAfter?12e-6:45e-6,c.x*=n.haze,c.y=v.mistDensity*n.mist,c.w=1,q.uWeather.value.w=v.cloudDensity*Math.max(.25,n.mist),q.uBright.value=n.bright,K.x+=i*n.drift*.8,K.y+=i*n.drift*.6,K.x>4e4&&(K.x-=4e4),K.y>4e4&&(K.y-=4e4);let l=1-n.parallax;_e.set((e.position.x-j.x)*l,(e.position.y-P-400)*l*.6,(e.position.z-j.y)*l);let u=Math.abs(l)<1e-6;if(u!==xe){xe=u;for(let e of J)for(let t of e.meshes)t.frustumCulled=u}q.uFade.value=r,G.userData.fade=r;let d=r>=1;for(let e of J)e.material.transparent===d&&(e.material.transparent=!d);for(let e of Q)e.material.transparent===d&&(e.material.transparent=!d)},setEdge(t){if(be(),t)for(let[n,r]of[[`apron`,0],[`canopy`,1]]){let i=t.getObjectByName(n),a=i?.geometry.getAttribute(`position`);if(!i||!a)continue;let o=new _;o.setAttribute(`position`,a.clone());let s=ie(o,.05);o.dispose(),s.computeVertexNormals();let l=new c({vertexShader:le,fragmentShader:ue,uniforms:{...R,...q,uWooded:{value:r}},fog:!1,transparent:!0});l.name=`backdrop-skin-${n}`,B&&(l.defines={BD_DEBUG:`vec3(0.9, 0.85, 0.1)`}),V&&(l.defines={BD_COVER_DEBUG:``});let u=new e(s,l);u.name=`backdrop-skin-${n}`,i.updateWorldMatrix(!0,!1),u.matrixAutoUpdate=!1,u.matrix.copy(i.matrixWorld),u.frustumCulled=!1,u.renderOrder=-910,G.add(u),Q.push(u)}},dispose(){be();for(let e of J){e.height.dispose(),e.light.dispose();for(let t of e.meshes)t.geometry.dispose();e.material.dispose()}ge.dispose(),W.dispose(),H.geometry.dispose(),G.clear()}}}export{D as createBackdrop};