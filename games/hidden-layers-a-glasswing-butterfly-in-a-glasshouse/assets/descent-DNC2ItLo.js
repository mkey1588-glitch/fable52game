import{$ as e,A as t,F as n,G as r,H as i,I as a,J as o,K as s,L as c,N as l,O as u,P as d,Q as f,R as p,S as m,U as h,V as g,Y as _,Z as v,_ as y,a as b,c as x,ct as S,d as C,et as w,h as T,i as E,it as D,l as O,lt as k,m as A,o as j,ot as M,r as N,st as P,t as F,tt as I,y as L}from"./index-BKHgp9l7.js";import{R,a as ee,c as te,g as ne,h as re,l as z,p as ie,t as B}from"./butterfly-BiMebKa3.js";var V=.3,H=`
${`
#ifndef DESCENT_DEFS
#define DESCENT_DEFS
#define HALF ${108 .toFixed(1)}
#define FARX ${864 .toFixed(1)}
#define WATER ${3 .toFixed(2)}
#define LS ${3 .toFixed(1)}
#define NEAR_IN ${99 .toFixed(1)}
#define NEAR_OUT ${106.5.toFixed(1)}
#endif
`}
#ifndef DESCENT_LAND
#define DESCENT_LAND
uniform sampler2D tLand;      // near: (h, hx, hz, ao)
uniform sampler2D tLandFar;   // far ranges
uniform vec4 uLandInfo;       // near res, 1/(2*HALF), far res, 1/(2*FAR)
const vec4 LSC = vec4(LS, 1.0, 1.0, 1.0);   // heights are stored in design units

vec4 landCubic(sampler2D t, vec2 uv, float res) {
  vec2 st = uv * res - 0.5;
  vec2 i = floor(st), f = st - i;
  vec2 f2 = f * f, f3 = f2 * f;
  vec2 w0 = (1.0 - 3.0 * f + 3.0 * f2 - f3) / 6.0;
  vec2 w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0;
  vec2 w3 = f3 / 6.0;
  vec2 w2 = 1.0 - w0 - w1 - w3;
  vec2 s0 = w0 + w1, s1 = w2 + w3;
  vec2 o0 = (i - 0.5 + w1 / s0) / res;
  vec2 o1 = (i + 1.5 + w3 / s1) / res;
  return (textureLod(t, vec2(o0.x, o0.y), 0.0) * s0.x + textureLod(t, vec2(o1.x, o0.y), 0.0) * s1.x) * s0.y
       + (textureLod(t, vec2(o0.x, o1.y), 0.0) * s0.x + textureLod(t, vec2(o1.x, o1.y), 0.0) * s1.x) * s1.y;
}
vec4 landNear(vec2 p) { return landCubic(tLand, p * uLandInfo.y + 0.5, uLandInfo.x) * LSC; }
vec4 landFar(vec2 p) { return landCubic(tLandFar, p * uLandInfo.w + 0.5, uLandInfo.z) * LSC; }
// exact (LOD 0) version: vertices
vec4 land(vec2 p) {
  float e = max(abs(p.x), abs(p.y));
  if (e < NEAR_IN) return landNear(p);
  if (e > NEAR_OUT) return landFar(p);
  return mix(landNear(p), landFar(p), smoothstep(NEAR_IN, NEAR_OUT, e));
}
// cheap smoothed height (for marching a ray over the land: shadows, the water's mirror)
float landSoft(vec2 p, float lod) {
  float e = max(abs(p.x), abs(p.y));
  return LS * (e < HALF ? textureLod(tLand, p * uLandInfo.y + 0.5, lod).x : textureLod(tLandFar, p * uLandInfo.w + 0.5, max(lod - 3.0, 0.0)).x);
}
#endif
`,U=`
#ifndef DESCENT_LAND_FS
#define DESCENT_LAND_FS
vec4 landShade(vec2 p) {
  vec2 uvN = p * uLandInfo.y + 0.5;
  vec2 uvF = p * uLandInfo.w + 0.5;
  float fw = max(length(dFdx(uvN)), length(dFdy(uvN))) * uLandInfo.x;   // near texels per pixel
  float e = max(abs(p.x), abs(p.y));
  vec4 tri = texture2D(tLand, uvN);
  vec4 far = texture2D(tLandFar, uvF);
  vec4 v = tri;
  if (fw < 1.1 && e < NEAR_OUT) v = mix(landCubic(tLand, uvN, uLandInfo.x), tri, smoothstep(0.55, 1.1, fw));
  return mix(v, far, smoothstep(NEAR_IN, NEAR_OUT, e)) * LSC;
}
#endif
`,W=`
${`
${E}
#ifndef DESCENT_SKY
#define DESCENT_SKY
uniform vec3 uSunDir;         // toward the sun (below the horizon all night)
uniform vec3 uSunCol;         // its radiance on the land (0 until it clears the horizon)
uniform float uDawn;          // 0 night … 1 first light
uniform float uTime;
vec3 skyBase(vec3 d) {
  float y = max(d.y, 0.0);
  vec2 sd = normalize(uSunDir.xz + 1e-5);
  float az = dot(normalize(d.xz + 1e-5), sd);
  float toward = max(az, 0.0);
  float k = pow(1.0 - y, 7.0);
  // night: nearly black overhead, a little paler low down, most of all where the day will come from
  vec3 zen = vec3(0.0040, 0.0065, 0.013);
  vec3 hor = vec3(0.022, 0.036, 0.066) * (1.0 + 2.6 * toward * toward * toward);
  vec3 night = mix(zen, hor, k);
  // first light: the whole sky lifts cold; low on the sun's side it goes through green-grey to a band of warmth
  // that hugs the horizon
  float d2 = uDawn * uDawn;
  float t2 = toward * toward;
  vec3 zenD = vec3(0.022, 0.048, 0.105);
  vec3 midD = mix(vec3(0.042, 0.08, 0.1), vec3(0.08, 0.125, 0.11), t2);
  vec3 lowD = mix(vec3(0.07, 0.105, 0.13), vec3(0.8, 0.33, 0.1), t2 * toward);
  vec3 day = mix(zenD, midD, pow(1.0 - y, 4.0));
  day = mix(day, lowD, pow(1.0 - y, 13.0));
  // the glow around where the sun is about to be
  float sa = max(dot(normalize(d), normalize(uSunDir)), 0.0);
  day += vec3(1.3, 0.55, 0.2) * (pow(sa, 40.0) * 0.2 + pow(sa, 500.0) * 1.2) * smoothstep(0.35, 1.0, uDawn);
  return night * (1.0 - 0.6 * d2) + day * d2;
}
// stars for a ray (px = angular size of a pixel)
vec3 starField(vec3 d, float px) {
  vec2 sp = vec2(atan(d.z, d.x), asin(clamp(d.y, -1.0, 1.0)));
  float sc = 90.0;
  vec2 cell = floor(sp * sc);
  vec2 hh = hash22(cell);
  float m = hash12(cell + 9.1);
  vec2 c = (cell + 0.2 + 0.6 * hh) / sc;
  float dd = length((sp - c) * vec2(cos(sp.y), 1.0));
  float mag = pow(m, 11.0) * 2.2;
  float tw = 0.8 + 0.2 * sin(uTime * (1.0 + 3.0 * hh.x) + hh.y * 40.0);
  float star = exp(-dd * dd / (px * px * 0.6)) * mag * tw;
  float fade = (1.0 - uDawn) * (1.0 - uDawn);
  return mix(vec3(0.72, 0.84, 1.0), vec3(1.0, 0.9, 0.78), hh.y) * star * 1.6 * smoothstep(0.0, 0.1, d.y) * fade;
}
#endif
`}
#ifndef DESCENT_AIR
#define DESCENT_AIR
uniform vec3 uCam;
uniform vec4 uFog;            // x: pooled density, y: base height, z: scale height, w: haze density
uniform vec4 uLamp;           // xyz, w = how bright it is 0..1
uniform vec3 uLampCol;
uniform float uHalo;

float fogOptical(vec3 ro, vec3 rd, float t) {
  float a = uFog.x * exp(-(ro.y - uFog.y) / uFog.z);
  float k = rd.y / uFog.z;
  float integ = abs(k) < 1e-4 ? t : (1.0 - exp(-k * t)) / k;
  return uFog.w * t + a * integ;
}
vec3 lampHalo(vec3 rd, float t) {
  vec3 q = uCam - uLamp.xyz;
  float b = dot(rd, q);
  float sb = sqrt(max(dot(q, q) - b * b, 0.0009));
  float I = (atan((t + b) / sb) - atan(b / sb)) / sb;
  return uLampCol * (uLamp.w * uHalo * I);
}
// col seen through the air between the camera and a point at distance t along rd
vec3 applyAir(vec3 col, vec3 rd, float t) {
  float T = exp(-fogOptical(uCam, rd, t));
  vec3 air = skyBase(vec3(rd.x, 0.02 + 0.2 * abs(rd.y), rd.z)) * 0.7;
  return col * T + air * (1.0 - T) + lampHalo(rd, t);
}
#endif
`,ae=[[-10.3,15.7,4.3,3],[20,-19.5,12.55,3.4],[-19.5,-3.5,10.5,2]],G={x:8,z:9,floor:V,flat:5.6},K=[[[-21,-13,11,2.4],[-15,-19,10.2,2.8],[-7,-20.5,9.2,3],[0,-17,8.2,3],[1,-12,7.3,2.6],[.36,-7.56,6.3,1.9],[1.28,-5.56,5.8,1.2],[2.29,-3.38,4.8,1.4],[3.8,-.2,3.3,2],[5.6,3.6,1.5,2.6]],[[-9,-31,12.4,1.8],[-8,-26,10.7,2],[-7,-20.5,9.25,2.4]],[[11,-30,12.4,1.8],[7,-24.5,10.3,2],[2.5,-19.5,8.7,2.2],[0,-17,8.25,2.4]],[[-31,-11,13,1.8],[-26,-13,12,2],[-21,-13,11.05,2.2]],[[-12.5,6.5,8.2,1.7],[-9.2,.9,7.5,1.7],[-5.4,-4.5,6.9,1.6],[-1.5,-7,6.45,1.5],[.2,-7.7,6.32,1.5]],[[-26,-1.5,11.8,1.8],[-19,2.5,10,2],[-12.5,6.5,8.25,1.9]],[[20.3,-5.5,8.2,1.7],[13,-9.3,7.5,1.7],[6.4,-9.9,6.9,1.6],[2.3,-8.7,6.5,1.5],[.9,-8.1,6.36,1.5]],[[27,-13,11,1.8],[23.5,-8.5,9.4,1.9],[20.3,-5.5,8.25,1.8]],[[-21,11.5,8.6,1.7],[-16,13.8,6.6,1.8],[-12,15.4,5,1.8]],[[-31,14,12,1.8],[-24,19,9.6,2],[-14,21.5,6.4,2],[-4,18,2.9,2],[1.5,13.8,1.2,2.2]],[[-10,31,11.4,1.8],[-4.5,25.5,8.8,2],[1,20.5,5.4,2],[4.5,15.5,2.3,2.2]],[[-27,25,12,1.8],[-18,26,10.2,1.9],[-10.5,26.5,9.4,1.9],[-4.5,25.5,8.85,2]],[[15,31.5,10.8,1.8],[13.5,26,7.8,2],[11.5,20.5,3.8,2],[9.8,15.8,1.5,2.2]],[[31,17,10.6,1.8],[26,15,7.9,2],[20.5,12.5,3.9,2],[15.5,10.5,1.4,2.2]],[[31,2,10.6,1.8],[26,3.5,8.1,2],[20.5,5.5,4.5,2],[15.5,7.2,1.7,2.2]],[[29,29,11,1.8],[23,23.5,7.6,2],[17.5,18,3.2,2],[13.5,13.8,1.1,2.2]]],oe=[[[-8,8.9,6.3,2],[-6.5,2.2,7.6,2.2],[-3.3,-2.4,8.5,2.2],[-.67,-4.45,8.9,2]],[[3.38,-6.32,8.9,2],[6.66,-6.94,8.5,2.2],[12.2,-6.44,7.7,2.2],[18.3,-3.2,6.3,2]]],se={x:19,z:-20,h:13,r:6.5};function ce(e,t){let n=[];for(let r of e){let e=r.length,i=t=>r[Math.max(0,Math.min(e-1,t))],a=!0;for(let r=0;r<e-1;r++){let e=i(r-1),o=i(r),s=i(r+1),c=i(r+2);for(let r=0;r<t;r++){let i=r/t,l=i*i,u=l*i,d=t=>.5*(2*o[t]+(-e[t]+s[t])*i+(2*e[t]-5*o[t]+4*s[t]-c[t])*l+(-e[t]+3*o[t]-3*s[t]+c[t])*u),f=e=>o[e]+(s[e]-o[e])*i;n.push([d(0),d(1),f(2),a?-f(3):f(3)]),a=!1}}let o=r[e-1];n.push([o[0],o[1],o[2],o[3]])}return n}function le(){return{nodes:ce(K,3),ridges:ce(oe,3),pits:ae}}var q=(e,t,n)=>`
precision highp float;
varying vec2 vUv;
uniform vec4 uRect;           // centre xz, half extent xz
uniform vec4 uNodes[${e}];
uniform vec4 uRidges[${t}];
uniform vec4 uPits[${n}];
uniform vec4 uBasin;          // x, z, floor, flat radius
uniform vec4 uPlateau;        // x, z, height, radius
${E}
${b}
${N}

float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float smax(float a, float b, float k) { return -smin(-a, -b, k); }

float ridgeLines(vec2 p) {
  float best = -1e4;
  for (int i = 1; i < ${t}; i++) {
    vec4 a = uRidges[i - 1], b = uRidges[i];
    if (b.w < 0.0) continue;
    vec2 pa = p - a.xy, ba = b.xy - a.xy;
    float t = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    float d = length(pa - ba * t);
    float w = mix(abs(a.w), abs(b.w), t);
    float crest = mix(a.z, b.z, t) + 0.8 * (vnoise(vec2((float(i) + t) * 1.3, 3.7)) - 0.5);
    best = max(best, crest - 2.2 * pow(d / w, 1.35));
  }
  return best;
}

// x: valley surface with long even walls (the drainage network); y: the same floors with steep walls (to re-cut gaps)
vec2 network(vec2 p) {
  float soft = 1e4, hard = 1e4, cur = 1e4;
  for (int i = 1; i < ${e}; i++) {
    vec4 a = uNodes[i - 1], b = uNodes[i];
    if (b.w < 0.0) { soft = smin(soft, cur, 0.3); cur = 1e4; continue; }
    vec2 pa = p - a.xy, ba = b.xy - a.xy;
    float t = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    float d = length(pa - ba * t);
    float w = mix(abs(a.w), abs(b.w), t);
    float fl = mix(a.z, b.z, t);
    float x = max(d - 0.24 * w, 0.0);
    float side = sign(ba.x * pa.y - ba.y * pa.x) * d;
    // streamlined bars on the valley floor: the river braids around them
    float bars = (vnoise(vec2((float(i) + t) * 0.8, side * 1.7 + float(i) * 0.37)) - 0.5) * 0.05 * (1.0 - smoothstep(0.0, 1.2 * w, x));
    cur = min(cur, fl + bars + 0.58 * x * x / (x + w));
    float xs = x / w;
    hard = min(hard, fl + bars + 2.0 * xs * xs);
  }
  soft = smin(soft, cur, 0.3);
  return vec2(soft, hard);
}

float macro(vec2 p) {
  vec2 wp = p + 4.0 * (vec2(vnoise(p * 0.05 + 3.1), vnoise(p * 0.05 + 17.7)) - 0.5);
  vec2 net = network(p);
  float h = net.x;
  // the plateau: a flat tableland where there is almost no gradient to follow
  float pm = exp(-pow(length(p - uPlateau.xy) / uPlateau.w, 4.0));
  h = mix(h, uPlateau.z + (fbm(p * 0.3 + 2.0, 3) - 0.5) * 0.35, pm * 0.96);
  // the basin
  vec2 q = p - uBasin.xy;
  float r = length(q + 1.6 * (vec2(vnoise(p * 0.11 + 40.0), vnoise(p * 0.11 + 71.0)) - 0.5));
  float B = uBasin.z + 0.004 * r * r + 0.045 * pow(max(r - uBasin.w, 0.0), 2.0);
  h = smin(h, B, 1.2);
  // rolling relief on the high ground
  float up = smoothstep(1.0, 5.0, h - uBasin.z);
  h += (fbm(wp * 0.2 + 9.0, 4) - 0.5) * 1.1 * up;
  // the wall, then re-cut the gap and the moats through it
  h = smax(h, ridgeLines(p), 0.8);
  h = smin(h, net.y, 0.6);
  for (int i = 0; i < ${n}; i++) {
    vec2 d = p - uPits[i].xy;
    float P = uPits[i].z + 2.0 * dot(d, d) / (uPits[i].w * uPits[i].w);
    h = smin(h, P, 0.7);
  }
  // the crest of the headland south of the bay (the skyline of the first picture): bare rock stands out of it in
  // teeth, a narrow band of them along the very top — the line it flies at the end is two metres north of that
  float cz = 22.32 - 0.235 * (p.x - 2.0);
  float cd = (p.y - cz) / 0.34;
  float cm = exp(-cd * cd) * smoothstep(-14.0, -10.0, p.x) * (1.0 - smoothstep(6.4, 8.6, p.x)) * smoothstep(0.7, 1.7, length(p - vec2(0.9, 21.7)));
  float cr = (1.0 - abs(2.0 * vnoise(vec2(p.x * 1.5 + 3.0, p.y * 0.5)) - 1.0)) * 0.6 + (1.0 - abs(2.0 * vnoise(vec2(p.x * 3.9 + 9.0, p.y * 1.1)) - 1.0)) * 0.4;
  h += cm * 0.34 * pow(smoothstep(0.42, 0.92, cr), 1.2);
  // distant ranges beyond the playable ground
  float e = length(p);
  float farM = 9.5 + (ridged(wp * 0.05 + 2.3, 5) - 0.4) * 5.0 + smoothstep(34.0, 90.0, e) * (2.0 + 28.0 * ridged(wp * 0.0105 + 7.0, 6));
  h = mix(h, farM, smoothstep(31.5, 47.0, max(abs(p.x), abs(p.y))));
  // the sea: east of the bay, and round behind the headland to the south of it. The bay opens into it.
  float wob = 2.2 * (vnoise(p * 0.07 + 11.0) - 0.5) + 0.7 * (vnoise(p * 0.31 + 5.0) - 0.5);
  float sa = p.x - 17.5;
  float sb = (p.y + 0.35 * p.x - 25.5) * 0.94;
  float sc = 7.5 - length(p - vec2(16.5, 21.0));
  float sd = max(max(sa, sb), sc) + wob;
  h = mix(h, max(-1.6 - 0.03 * sd, -5.0), smoothstep(-2.5, 3.5, sd));
  return h;
}

void main() {
  vec2 p = uRect.xy + (vUv * 2.0 - 1.0) * uRect.zw;
  gl_FragColor = vec4(macro(p), 0.0, 0.0, 1.0);
}
`,ue=`
precision highp float;
varying vec2 vUv;
uniform sampler2D tMacro;
uniform float uMacroRes;
uniform vec4 uRect;
uniform float uSS;
uniform vec2 uTexelW;
uniform float uDetail;        // 1 near, <1 for the far ranges
${E}
${b}
${N}

vec4 cubic(sampler2D t, vec2 uv, float res) {
  vec2 st = uv * res - 0.5;
  vec2 i = floor(st), f = st - i;
  vec2 f2 = f * f, f3 = f2 * f;
  vec2 w0 = (1.0 - 3.0 * f + 3.0 * f2 - f3) / 6.0;
  vec2 w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0;
  vec2 w3 = f3 / 6.0;
  vec2 w2 = 1.0 - w0 - w1 - w3;
  vec2 s0 = w0 + w1, s1 = w2 + w3;
  vec2 o0 = (i - 0.5 + w1 / s0) / res;
  vec2 o1 = (i + 1.5 + w3 / s1) / res;
  return (textureLod(t, vec2(o0.x, o0.y), 0.0) * s0.x + textureLod(t, vec2(o1.x, o0.y), 0.0) * s1.x) * s0.y
       + (textureLod(t, vec2(o0.x, o1.y), 0.0) * s0.x + textureLod(t, vec2(o1.x, o1.y), 0.0) * s1.x) * s1.y;
}


float macroAt(vec2 p) { return cubic(tMacro, (p - uRect.xy) / uRect.zw * 0.5 + 0.5, uMacroRes).x; }

// Erosion: anisotropic (Gabor) noise whose stripes run ACROSS the slope, so its troughs are gullies that run downhill.
float gullies(vec2 p, vec2 g) {
  float sl = length(g);
  vec2 dn = g / max(sl, 1e-4);
  vec2 perp = vec2(-dn.y, dn.x);
  float amp = smoothstep(0.10, 0.5, sl);
  float sum = 0.0, f = 0.30, a = 0.30;
  for (int o = 0; o < 3; o++) {
    vec2 q = p * f;
    vec2 ip = floor(q), fp = q - ip;
    float va = 0.0, wt = 0.0;
    for (int j = -1; j <= 2; j++) for (int i = -1; i <= 2; i++) {
      vec2 c = vec2(float(i), float(j));
      vec2 hh = hash22(ip + c + float(o) * 17.0);
      vec2 pp = fp - c - hh + 0.5;
      float w = exp(-dot(pp, pp) * 2.2);
      va += cos(dot(pp, perp) * (5.2 + 3.4 * hh.y) + hh.x * 6.2831) * w;
      wt += w;
    }
    float v = va / wt;
    sum += a * (0.35 - abs(v)) * 1.5;        // sharp crests between rounded gullies
    f *= 2.3; a *= 0.42;
  }
  return sum * amp;
}

float baseH(vec2 p) {
  float h = macroAt(p);
  const float e = 0.35;
  vec2 g = vec2(macroAt(p + vec2(e, 0.0)) - macroAt(p - vec2(e, 0.0)), macroAt(p + vec2(0.0, e)) - macroAt(p - vec2(0.0, e))) / (2.0 * e);
  h += gullies(p, g) * uDetail;
  h += (fbm(p * 0.85 + 5.0, 3) - 0.5) * 0.06;
  h += (vnoise(p * 3.3 + 1.7) - 0.5) * 0.014;
  return h;
}

void main() {
  vec2 p = uRect.xy + (vUv * 2.0 - 1.0) * uRect.zw;
  float h;
  if (uSS > 1.5) {
    vec2 o = uTexelW * 0.25;
    h = 0.25 * (baseH(p + vec2(-o.x, -o.y)) + baseH(p + vec2(o.x, -o.y)) + baseH(p + vec2(-o.x, o.y)) + baseH(p + o));
  } else h = baseH(p);
  gl_FragColor = vec4(h, 0.0, 0.0, 1.0);
}
`,de=`
precision highp float;
varying vec2 vUv;
uniform sampler2D tH;
uniform vec2 uTexel;          // 1 / resolution
uniform float uTexelWorld;    // world size of a texel
uniform float uAoScale;
float H(vec2 uv) { return textureLod(tH, uv, 0.0).x; }
void main() {
  float h = H(vUv);
  float hx = (H(vUv + vec2(uTexel.x, 0.0)) - H(vUv - vec2(uTexel.x, 0.0))) / (2.0 * uTexelWorld);
  float hz = (H(vUv + vec2(0.0, uTexel.y)) - H(vUv - vec2(0.0, uTexel.y))) / (2.0 * uTexelWorld);
  // horizon-based sky visibility
  float occ = 0.0;
  for (int d = 0; d < 8; d++) {
    float an = (float(d) + 0.5) * 0.7853981634;
    vec2 dir = vec2(cos(an), sin(an));
    float mt = 0.0, rad = 0.12 * uAoScale;
    for (int s = 0; s < 6; s++) {
      float hs = H(vUv + dir * rad / uTexelWorld * uTexel);
      mt = max(mt, (hs - h) / rad);
      rad *= 2.25;
    }
    occ += mt / sqrt(1.0 + mt * mt);
  }
  float ao = 1.0 - occ / 8.0;
  gl_FragColor = vec4(h, hx, hz, ao);
}
`,fe=class{constructor(e){this.ctx=e;let t=e.quality.level;this.res=t>=1?2048:1024,this.farRes=t>=1?1024:512,this.cpuRes=512,this.uniforms={tLand:{value:null},tLandFar:{value:null},uLandInfo:{value:new S(this.res,1/216,this.farRes,1/1728)}}}async bake(){let{ctx:e}=this,t=e.renderer,n=le(),r=n.nodes.length,i=n.ridges.length,a=n.pits.length,o=e=>e.map(e=>new S(e[0],e[1],e[2],e[3])),s=new S,l=new j(q(r,i,a),{uRect:{value:s},uNodes:{value:o(n.nodes)},uRidges:{value:o(n.ridges)},uPits:{value:o(n.pits)},uBasin:{value:new S(G.x,G.z,G.floor,G.flat)},uPlateau:{value:new S(se.x,se.z,se.h,se.r)}}),d=new j(ue,{tMacro:{value:null},uMacroRes:{value:1},uRect:{value:s},uSS:{value:1},uTexelW:{value:new M},uDetail:{value:1}}),f=new j(de,{tH:{value:null},uTexel:{value:new M},uTexelWorld:{value:1},uAoScale:{value:1}}),p=new j(`
      precision highp float;
      varying vec2 vUv;
      ${H}
      void main(){ gl_FragColor = landNear((vUv * 2.0 - 1.0) * HALF); }`,{...this.uniforms});for(let n of[l,d,f,p])await n.compile(t),await e.yield();let m={type:u,format:_,minFilter:h,magFilter:h,depthBuffer:!1,stencilBuffer:!1},g={...m,minFilter:c,magFilter:c},v=t.getContext(),y=async(n,r,i)=>{r.scissorTest=!0;for(let a=0;a<i;a++)r.scissor.set(0,Math.floor(a*r.height/i),r.width,Math.ceil(r.height/i)),n.render(t,r),v.flush(),await e.yield();r.scissorTest=!1,r.scissor.set(0,0,r.width,r.height)},b=async(n,r,i,a,o)=>{let c=e.createTarget({size:[n,n],type:u,mipmaps:!0});c.texture.anisotropy=8,s.set(0,0,r,r);let p=n/2,m=new k(p,p,g);await y(l,m,16);let h=new k(n,n,g);return d.uniforms.tMacro.value=m.texture,d.uniforms.uMacroRes.value=p,d.uniforms.uSS.value=i,d.uniforms.uTexelW.value.set(2*r/n,2*r/n),d.uniforms.uDetail.value=o,await y(d,h,12),m.dispose(),f.uniforms.tH.value=h.texture,f.uniforms.uTexel.value.set(1/n,1/n),f.uniforms.uTexelWorld.value=2*r/n,f.uniforms.uAoScale.value=a,c.texture.generateMipmaps=!1,await y(f,c,11),c.texture.generateMipmaps=!0,c.scissorTest=!0,c.scissor.set(0,0,n,1),f.render(t,c),c.scissorTest=!1,c.scissor.set(0,0,n,n),v.flush(),await e.yield(),h.dispose(),c};this.near=await b(this.res,36,1,1,1),await e.yield(),this.far=await b(this.farRes,288,2,7,.6),this.uniforms.tLand.value=this.near.texture,this.uniforms.tLandFar.value=this.far.texture;let x=this.cpuRes,C=new k(x,x,m);p.render(t,C),v.flush(),await e.yield(),this.cpu=new Float32Array(x*x*4),await t.readRenderTargetPixelsAsync(C,0,0,x,x,this.cpu),t.setRenderTarget(null),C.dispose();for(let e of[l,d,f,p])e.dispose()}_fetch(e,t,n){let r=this.cpuRes,i=Math.min(r-1.001,Math.max(0,(e/108*.5+.5)*r-.5)),a=Math.min(r-1.001,Math.max(0,(t/108*.5+.5)*r-.5)),o=Math.floor(i),s=Math.floor(a),c=i-o,l=a-s,u=this.cpu,d=(s*r+o)*4+n,f=d+4,p=d+r*4,m=p+4;return(u[d]*(1-c)+u[f]*c)*(1-l)+(u[p]*(1-c)+u[m]*c)*l}height(e,t){return this._fetch(e,t,0)}gradient(e,t,n){return n.x=this._fetch(e,t,1),n.y=this._fetch(e,t,2),n}raycast(e,t,n=140){let r=.02,i=0;if(e.y-this.height(e.x,e.z)<0)return 0;for(let a=0;a<160&&r<n;a++){let n=e.x+t.x*r,a=e.y+t.y*r,o=e.z+t.z*r;if(Math.abs(n)>108||Math.abs(o)>108)return-1;let s=a-this.height(n,o);if(s<0){let n=i,a=r;for(let r=0;r<8;r++){let r=.5*(n+a);e.y+t.y*r-this.height(e.x+t.x*r,e.z+t.z*r)<0?a=r:n=r}return .5*(n+a)}i=r,r+=Math.max(.04,s*.4)}return-1}},pe=`
${H}
varying vec3 vWorld;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  float s = length(modelMatrix[0].xyz);
  float lod = max(log2(s * uLandInfo.x * uLandInfo.y) - 1.0, 0.0);
  vec4 L;
  if (lod < 0.01) L = land(wp.xz);
  else {
    float e = max(abs(wp.x), abs(wp.z));
    vec4 n = textureLod(tLand, wp.xz * uLandInfo.y + 0.5, lod);
    vec4 f = textureLod(tLandFar, wp.xz * uLandInfo.w + 0.5, max(lod - 4.0, 0.0));
    L = mix(n, f, smoothstep(NEAR_IN, NEAR_OUT, e)) * LSC;
  }
  wp.y = max(L.x, WATER);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,me=`
precision highp float;
varying vec3 vWorld;
uniform sampler2D tGrain;       // tiling micro relief: rg = gradient, b = height, a = white noise
uniform vec3 uSkyUp;            // what the sky gives the ground
uniform vec3 uKeyDir, uKeyCol;  // the paler side of the night sky, as a light
uniform vec4 uHero;             // where the butterfly is (xyz), and how far around it the field shows (m)
uniform vec4 uField;            // contours, rings of light, running seeds, the pulse of its wingbeat
uniform vec4 uProbe;            // the pointer on the ground: xz, radius, strength
uniform float uPixelAngle;
uniform float uThatch;
uniform vec3 uGrass;            // where the blades of turf are being drawn: xz, how far out
${H}
${U}
${W}

float aaLine(float coord, float fw, float width) {
  float d = abs(fract(coord - 0.5) - 0.5) / max(fw, 1e-5);
  return clamp(width * 0.5 + 0.5 - d, 0.0, 1.0);
}
// how much of a light along dir reaches P over the land (soft)
float landShadow(vec3 P, vec3 dir, float maxT, float t, float ratio) {
  float s = 1.0;
  for (int i = 0; i < SHADOW_STEPS; i++) {
    if (t > maxT) break;
    vec3 q = P + dir * t;
    s = min(s, (q.y - landSoft(q.xz, 1.0 + 0.6 * float(i))) / t * 7.0 + 0.55);
    t *= ratio;
  }
  return clamp(s, 0.0, 1.0);
}

void main() {
  vec2 p = vWorld.xz;
  vec4 L = landShade(p);
  float h = L.x; vec2 g = L.yz; float ao = L.w;
  float wd = WATER - h;                                  // depth of water over this point
  float wet = smoothstep(0.0, 0.1, wd);                  // 1 = this is the water's surface
  vec3 wpos = vec3(p.x, max(h, WATER), p.y);
  vec3 toCam = uCam - wpos;
  float dist = length(toCam);
  vec3 V = toCam / dist;
  float slope = length(g);
  vec3 tl = uLamp.xyz - wpos;
  float lr2 = dot(tl, tl), lr = sqrt(lr2);
  vec3 Ld = tl / lr;
  vec3 lampI = uLampCol * (uLamp.w / (1.0 + lr2 * 0.3));
  vec3 col = vec3(0.0);
  float sunSh = 1.0;

  if (wet < 0.999) {
    // ------------------------------------------------------------------------------------------ the ground
    float nearK = 1.0 - smoothstep(4.0, 26.0, dist);
    float macroK = 1.0 - smoothstep(1.5, 9.0, dist);
    vec4 gA = texture2D(tGrain, p * 0.11 + 0.3);
    vec4 gB = texture2D(tGrain, p * 0.47);
    vec4 gC = texture2D(tGrain, p * 1.93 + 0.37);
    vec4 gD = texture2D(tGrain, p * 8.3 + 0.11);
    // (a steep face is not its plan: there the grain is laid on by height, or it would be drawn out into streaks)
    float steep = smoothstep(0.55, 1.1, slope);
    if (steep > 0.0) {
      // (laid on by height and by whichever of x and z runs along the face: one fixed diagonal would leave every
      // face that looks along it in level bands)
      float wx = g.x * g.x / max(slope * slope, 1e-6);
      vec2 pa = vec2(p.x, h * 0.9), pb = vec2(p.y + 3.1, h * 0.9);
      gC = mix(gC, mix(texture2D(tGrain, pa * 1.93 + 0.37), texture2D(tGrain, pb * 1.93 + 0.37), wx), steep);
      gD = mix(gD, mix(texture2D(tGrain, pa * 8.3 + 0.11), texture2D(tGrain, pb * 8.3 + 0.11), wx), steep);
    }
    float rock = smoothstep(0.75, 1.2, slope + (gB.z - 0.5) * 0.7);
    float turf = (1.0 - rock) * smoothstep(0.22, 0.4, gA.z + (gB.z - 0.5) * 0.4);
    float shore = 1.0 - smoothstep(0.0, 0.45, h - WATER);       // the wet band above the waterline
    vec2 mg = ((gB.xy - 0.5) * 0.7 + (gC.xy - 0.5) * 1.1) * nearK + (gD.xy - 0.5) * 1.8 * macroK;
    vec3 N = normalize(vec3(-g.x - mg.x, 1.0, -g.y - mg.y));
    // loose stones: more of them on bare ground and along the water
    float stone = 0.0;
#ifdef STONES
    if (dist < 12.0 && slope < 0.62) {
      vec2 q = p * 6.0;
      vec2 ip = floor(q), fp = q - ip;
      float best = 1e9, brad = 1.0; vec2 bo = vec2(0.0);
      float thr = mix(0.93, 0.5, max(shore, 1.0 - turf));
      for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
        vec2 c = vec2(float(i), float(j));
        vec2 hh = hash22(ip + c);
        float rr = hash12(ip + c + 7.7);
        if (rr < thr) continue;
        float rad = 0.08 + 0.26 * (rr - thr) / (1.0 - thr) * (0.5 + hh.y);
        vec2 o = fp - c - hh;
        float d = length(o * vec2(1.0, 1.0 + 0.6 * hh.x)) - rad;
        if (d < best) { best = d; bo = o; brad = rad; }
      }
      float sk = (1.0 - smoothstep(6.0, 12.0, dist)) * (1.0 - smoothstep(0.4, 0.62, slope));
      stone = (1.0 - smoothstep(-0.03, 0.02, best)) * sk;
      N = normalize(N + vec3(bo.x, 0.0, bo.y) * (stone * 1.5 / brad));
      // (each stone sits in a little shade of its own)
      ao *= 1.0 - 0.45 * sk * (1.0 - smoothstep(0.0, 0.12, best)) * (1.0 - stone);
    }
#endif
    vec3 soil = vec3(0.06, 0.056, 0.053) * (0.6 + 0.8 * gC.z);
    // (under the blades it is thatch and shadow: the turf's colour is in the blades, when they are there to be seen)
    float blades = uThatch * (1.0 - smoothstep(uGrass.z * 0.62, uGrass.z, length(p - uGrass.xy)));
    vec3 grass = vec3(0.034, 0.054, 0.036) * (0.5 + 1.0 * mix(gC.z, gD.z, macroK)) * mix(1.0, 0.42, blades);
    vec3 rockC = vec3(0.085, 0.09, 0.1) * (0.5 + 1.0 * gC.z);
    vec3 alb = mix(mix(soil, grass, turf), rockC, rock);
    alb = mix(alb, vec3(0.085, 0.088, 0.096) * (0.55 + 0.9 * gD.z), stone);
    alb *= mix(1.0, 0.5, shore);
    float gloss = max(max(shore * 0.85, stone * 0.5), rock * 0.22);
    float NoV = max(dot(N, V), 0.0);
    float fres = 0.03 + 0.97 * pow(1.0 - NoV, 5.0);
    vec3 R = reflect(-V, N);
    float ao2 = ao * ao;
    col = alb * uSkyUp * (0.4 + 0.6 * N.y) * ao2;
    float nk = max(dot(N, uKeyDir), 0.0);
    col += alb * uKeyCol * nk * ao;
    col += uKeyCol * pow(max(dot(N, normalize(uKeyDir + V)), 0.0), 30.0) * gloss * 0.25 * ao;
    col += skyBase(vec3(R.x, abs(R.y), R.z)) * fres * gloss * ao;
    // dew: points of water on the turf, each catching whatever light there is
    vec4 d1 = texture2D(tGrain, p * 1.31 + 0.7);
    vec4 d2 = texture2D(tGrain, p * 4.3 + 0.2);
    float dew = (smoothstep(0.955, 1.0, d1.a) * (1.0 - smoothstep(5.0, 16.0, dist)) + smoothstep(0.975, 1.0, d2.a) * (1.0 - smoothstep(1.5, 5.0, dist))) * (0.3 + 0.7 * turf);
    vec3 dn = normalize(vec3((d2.xy - 0.5) * 2.4 + (d1.xy - 0.5) * 1.6, 0.75).xzy);
    col += uSkyUp * dew * 0.5 * ao;
    // the lamp
    if (uLamp.w > 0.001 && lr < 70.0) {
      float sh = landShadow(wpos + vec3(0.0, 0.05, 0.0), Ld, lr, 0.3, 1.8);
      float ndl = max(dot(N, Ld), 0.0);
      col += alb * lampI * (ndl * (1.0 - 0.3 * turf) + 0.12 * turf) * sh * 5.0;
      vec3 H = normalize(Ld + V);
      col += lampI * sh * (pow(max(dot(N, H), 0.0), 60.0) * gloss * 1.2 + dew * pow(max(dot(dn, H), 0.0), 9.0) * 9.0);
    }
    // the sun, once it is up
    if (uSunCol.r > 0.0005) {
      sunSh = landShadow(wpos + vec3(0.0, 0.05, 0.0), uSunDir, 400.0, 0.8, 2.4);
      float ndl = max(dot(N, uSunDir), 0.0);
      vec3 H = normalize(uSunDir + V);
      col += uSunCol * sunSh * (alb * ndl + pow(max(dot(N, H), 0.0), 60.0) * gloss * 0.6 + dew * pow(max(dot(dn, H), 0.0), 7.0) * 7.0);
    }
    // a little of its own light under it
    vec3 th = uHero.xyz - wpos;
    col += alb * vec3(1.0, 0.6, 0.3) * (uField.w * 0.05 / (0.05 + dot(th, th)));
  }
  if (wet > 0.001) {
    // ------------------------------------------------------------------------------------------ still water
    vec3 Pw = vec3(p.x, WATER, p.y);
    vec2 r1 = texture2D(tGrain, p * 0.19 + vec2(uTime * 0.006, uTime * 0.004)).xy - 0.5;
    vec2 r2 = texture2D(tGrain, p * 0.77 - vec2(uTime * 0.011, -uTime * 0.008)).xy - 0.5;
    vec2 rip = (r1 * 0.07 + r2 * 0.05) * (1.0 - smoothstep(60.0, 220.0, dist));
    vec3 Nw = normalize(vec3(rip.x, 1.0, rip.y));
    float F = 0.02 + 0.98 * pow(1.0 - max(dot(Nw, V), 0.0), 5.0);
    vec3 Rw = reflect(-V, Nw);
    Rw.y = abs(Rw.y) + 0.003;
    Rw = normalize(Rw);
    vec3 refl = skyBase(Rw) + starField(Rw, uPixelAngle * 1.2) * 0.3;
    // the land's mirror image: is there ground above the reflected ray anywhere along it?
    float cover = 0.0, t = 1.2;
    for (int i = 0; i < MIRROR_STEPS; i++) {
      vec3 q = Pw + Rw * t;
      cover = max(cover, (landSoft(q.xz, 1.5 + 0.5 * float(i)) - q.y) / t * 9.0);
      t *= MIRROR_RATIO;
    }
    cover = clamp(cover, 0.0, 1.0);
    refl = mix(refl, uSkyUp * 0.012, cover);
    vec3 wcol = mix(vec3(0.0012, 0.0026, 0.0055) + uSkyUp * 0.01, refl, F);
    // the lamp in the water: a broken column of it, and its glow
    // (a point of light on water that is not quite flat is a column of separate glints, longest toward the eye)
    vec2 r3 = texture2D(tGrain, p * 2.3 + vec2(uTime * 0.021, -uTime * 0.016)).xy - 0.5;
    vec3 Ng = normalize(vec3(rip.x + r3.x * 0.06, 1.0, rip.y + r3.y * 0.06));
    vec3 Rg = reflect(-V, Ng);
    float sp = max(dot(Rg, normalize(uLamp.xyz - Pw)), 0.0);
    wcol += uLampCol * uLamp.w * (0.3 + 0.7 * F) * (pow(sp, 3000.0) * 45.0 + pow(sp, 400.0) * 0.25 + pow(sp, 20.0) * 0.004) / (1.0 + lr2 * 0.0012);
    float ss = max(dot(Rw, uSunDir), 0.0);
    wcol += uSunCol * F * (pow(ss, 900.0) * 30.0 + pow(ss, 60.0) * 0.6);
    col = mix(col * 0.75, wcol, wet);
  }

  // ---------------------------------------------------------------------------------------------- the field it feels
  vec2 dh = p - uHero.xz;
  float near = exp(-dot(dh, dh) / (uHero.w * uHero.w));
  vec2 dp = p - uProbe.xy;
  near = max(near, uProbe.w * exp(-dot(dp, dp) / (uProbe.z * uProbe.z)));
  if (near > 0.004) {
    float dry = 1.0 - wet;
    float hc = (h + (texture2D(tGrain, p * 0.9).z - 0.5) * 0.05) * 5.0;   // a line every 20 cm of height, as the ground really lies
    float fw = fwidth(hc);
    float fine = aaLine(hc, fw, 1.0) * (1.0 - smoothstep(0.25, 0.6, fw));
    float idx = aaLine(hc * 0.2, fw * 0.2, 1.7) * (1.0 - smoothstep(0.25, 0.6, fw * 0.2));
    float lines = max(fine * 0.4, idx) * dry;
    // seeds of scent running to low ground: small points of it, each with a short tail, rolling down the fall line
    // (three fixed lattice directions; the one nearest the fall line carries them)
    float flow = 0.0;
    float sl = smoothstep(0.05, 0.25, slope) * (1.0 - smoothstep(0.75, 1.3, slope)) * dry;
    if (sl > 0.0 && uField.z > 0.0) {
      vec2 fall = g / max(slope, 1e-4);                   // (this way is up)
      float fwp = max(fwidth(p.x), fwidth(p.y));
      float r = 0.007 + fwp * 0.7;
      float acc = 0.0, wsum = 0.0;
      for (int i = 0; i < 3; i++) {
        float an = float(i) * 1.0471976 + 0.31;
        vec2 dir = vec2(cos(an), sin(an));
        float df = dot(dir, fall);
        float w = pow(abs(df), 6.0);
        float c = dot(p, vec2(-dir.y, dir.x)) / 0.12;
        float lane = floor(c);
        vec2 rn = hash22(vec2(lane * 1.37 + float(i) * 31.0, 3.1));
        float L = 0.6 + 1.0 * rn.y;
        float ph = (dot(p, dir) * sign(df) + uTime * (0.16 + 0.3 * rn.x)) / L + rn.x * 7.0;
        float fs = fract(ph) * L;                         // metres uphill of the nearest seed's head
        float dx = (c - lane - 0.5) * 0.12;
        float dh = min(fs, L - fs);
        float head = exp(-(dx * dx + dh * dh) / (r * r));
        float tail = exp(-dx * dx / (r * r * 0.6)) * exp(-fs / 0.03) * 0.3;
        acc += (head + tail) * step(0.3, rn.y) * min(1.0, 0.007 / r) * w;
        wsum += w;
      }
      flow = acc / max(wsum, 1e-4) * sl;
    }
    // near a lamp the field is the light: rings of equal brightness around it
    float rc = log(max(length(p - uLamp.xz), 0.05)) * 5.5;
    float frc = fwidth(rc);
    float ring = aaLine(rc, frc, 1.3) * (1.0 - smoothstep(0.3, 0.7, frc));
    vec3 field = vec3(0.4, 0.62, 1.0) * (lines * uField.x * 0.3 + flow * uField.z * 3.0) + vec3(1.0, 0.6, 0.28) * ring * uField.y * 0.5;
    col += field * near * 0.2;
  }

  col = applyAir(col, -V, dist);
  gl_FragColor = vec4(col, 1.0);
}
`;function he(e){let t=new Float32Array(65536),n=1;for(let r=8;r<=64;r*=2,n*=.55){let i=new Float32Array(r*r);for(let t=0;t<i.length;t++)i[t]=e();for(let e=0;e<256;e++)for(let a=0;a<256;a++){let o=a/256*r,s=e/256*r,c=Math.floor(o),l=Math.floor(s),u=o-c,d=s-l;u=u*u*u*(u*(u*6-15)+10),d=d*d*d*(d*(d*6-15)+10);let f=(c+1)%r,p=(l+1)%r,m=i[l*r+c],h=i[l*r+f],g=i[p*r+c],_=i[p*r+f];t[e*256+a]+=n*(m+(h-m)*u+(g-m)*d+(m-h-g+_)*u*d)}}let r=1e9,i=-1e9;for(let e=0;e<t.length;e++)r=Math.min(r,t[e]),i=Math.max(i,t[e]);let a=new Uint8Array(262144),o=(e,n)=>(t[(n+256)%256*256+(e+256)%256]-r)/(i-r);for(let t=0;t<256;t++)for(let n=0;n<256;n++){let r=(t*256+n)*4;a[r]=Math.max(0,Math.min(255,127.5+(o(n+1,t)-o(n-1,t))*900)),a[r+1]=Math.max(0,Math.min(255,127.5+(o(n,t+1)-o(n,t-1))*900)),a[r+2]=o(n,t)*255,a[r+3]=e()*255}let s=new m(a,256,256,_,D);return s.wrapS=s.wrapT=v,s.minFilter=p,s.magFilter=c,s.generateMipmaps=!0,s.anisotropy=4,s.needsUpdate=!0,s}function ge(e,t){let n=e+1,r=new Float32Array(n*n*3),i=0;for(let t=0;t<n;t++)for(let a=0;a<n;a++)r[i++]=a-e/2,r[i++]=0,r[i++]=t-e/2;let a=[];for(let r=0;r<e;r++)for(let i=0;i<e;i++){let o=i-e/2,s=r-e/2;if(t&&o>=-t&&o+1<=t&&s>=-t&&s+1<=t)continue;let c=r*n+i,l=c+1,u=c+n,d=u+1;a.push(c,u,l,l,u,d)}let o=new T;return o.setAttribute(`position`,new A(r,3)),o.setIndex(new A(new Uint32Array(a),1)),o.boundingSphere=new w(new P,1e5),o}var _e=class{constructor(t,n,r){let a=t.quality.level,o=this.M=a>=2?160:a===1?144:112;this.s0=a>=2?.05:a===1?.06:.075,this.levels=9,this.scene=new f;let s=t.track(ge(o,0)),c=t.track(ge(o,o/4-2));this.uniforms={...n.uniforms,...r,tGrain:{value:t.track(he(t.rng(29)))},uSkyUp:{value:new L(.1,.155,.26)},uKeyDir:{value:new P(.6,.45,.6).normalize()},uKeyCol:{value:new L(.2,.31,.5)},uHero:{value:new S(0,0,0,3)},uField:{value:new S(1,0,1,0)},uProbe:{value:new S(0,0,2,0)},uPixelAngle:{value:.001},uThatch:{value:+(a>0)},uGrass:{value:new P(0,0,6)}};let l={SHADOW_STEPS:a>=1?7:5,MIRROR_STEPS:a>=2?14:10,MIRROR_RATIO:a>=2?`1.6`:`1.95`};a>=1&&(l.STONES=1),this.material=t.track(new e({vertexShader:pe,fragmentShader:me,uniforms:this.uniforms,defines:l})),this.meshes=[];for(let e=0;e<this.levels;e++){let t=new i(e===0?s:c,this.material);t.frustumCulled=!1,t.renderOrder=e,t.scale.set(this.s0*2**e,1,this.s0*2**e),this.scene.add(t),this.meshes.push(t)}this._f=new P}update(e){let t=e.getWorldDirection(this._f),n=Math.hypot(t.x,t.z)||1,r=e.position.x+t.x/n*1.2,i=e.position.z+t.z/n*1.2;for(let e=0;e<this.levels;e++){let t=this.s0*2**e,n=this.meshes[e];n.position.set(Math.round(r/(2*t))*2*t,0,Math.round(i/(2*t))*2*t),n.updateMatrixWorld()}}},ve=`
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }
`,ye=`
precision highp float;
varying vec2 vUv;
uniform mat4 uInvVP;
uniform float uPixelAngle;
uniform vec3 uSkyUp;
uniform float uSunDisc;
${H}
${W}
void main() {
  vec4 f = uInvVP * vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
  vec3 rd = normalize(f.xyz / f.w - uCam);
  vec3 col;
  float t = 40.0;
  if (rd.y < 0.0) {
    // beyond the last of the mesh: open water to the horizon
    vec3 R = vec3(rd.x, -rd.y + 0.002, rd.z);
    float F = 0.02 + 0.98 * pow(1.0 - min(-rd.y, 1.0), 5.0);
    col = mix(vec3(0.0012, 0.0026, 0.0055) + uSkyUp * 0.01, skyBase(R), F);
    t = min((uCam.y - WATER) / max(-rd.y, 1e-4), 2500.0);
  } else {
    col = skyBase(rd) + starField(rd, uPixelAngle);
    float sd = dot(rd, normalize(uSunDir));
    col += vec3(1.0, 0.5, 0.2) * uSunDisc * smoothstep(0.99996, 0.99998, sd);
  }
  col = applyAir(col, rd, t);
  gl_FragColor = vec4(col, 1.0);
}
`;function be(e){let t=new j(`
    precision highp float;
    varying vec2 vUv;
    uniform float uAspect, uExtent;
    uniform vec2 uCentre;
    uniform vec3 uMarks[96];
    ${H}
    void main(){
      vec2 p = uCentre + vec2((vUv.x * 2.0 - 1.0) * uAspect, -(vUv.y * 2.0 - 1.0)) * uExtent;   // north (-z) up
      vec4 L = land(p);
      vec3 n = normalize(vec3(-L.y, 1.0, -L.z));
      float sh = clamp(dot(n, normalize(vec3(-0.5, 0.7, -0.5))), 0.0, 1.0);
      vec3 c = vec3(0.04 + 0.5 * sh * sh) * L.w * L.w;
      c *= 0.55 + 0.45 * smoothstep(0.0, 14.0, L.x);
      float hc = L.x / 3.0;
      float fw = fwidth(hc);
      float line = 1.0 - smoothstep(0.0, 1.5, abs(fract(hc - 0.5) - 0.5) / fw);
      float idx = 1.0 - smoothstep(0.0, 1.5, abs(fract(hc / 5.0 - 0.5) - 0.5) / (fw / 5.0));
      c = mix(c, vec3(0.5, 0.6, 0.75), 0.3 * line + 0.5 * idx);
      if (L.x < WATER) c = vec3(0.02, 0.07, 0.16) + 0.05 * (L.x + 2.0);
      // a 5 m grid, heavier every 10
      vec2 gq = abs(fract(p / 15.0 - 0.5) - 0.5) / fwidth(p / 15.0);
      vec2 g10 = abs(fract(p / 30.0 - 0.5) - 0.5) / fwidth(p / 30.0);
      c += vec3(0.1) * (1.0 - smoothstep(0.0, 1.0, min(gq.x, gq.y))) + vec3(0.2, 0.1, 0.0) * (1.0 - smoothstep(0.0, 1.2, min(g10.x, g10.y)));
      c += vec3(0.5, 0.0, 0.0) * (1.0 - smoothstep(0.0, 1.5, min(abs(p.x), abs(p.y)) / fwidth(p.x)));
      for (int i = 0; i < 96; i++) {
        float d = length(p - uMarks[i].xy);
        float r = abs(uMarks[i].z);
        c = mix(c, uMarks[i].z > 0.5 ? vec3(1.0, 0.8, 0.2) : vec3(0.3, 1.0, 0.5), smoothstep(r * 0.4 + 0.1, r * 0.4, d) * step(0.001, r));
      }
      gl_FragColor = vec4(c, 1.0);
    }`,{...e.uniforms,uAspect:{value:1},uExtent:{value:36},uCentre:{value:new M(0,0)},uMarks:{value:Array.from({length:96},()=>new P)}});return{pass:t,centre:t.uniforms.uCentre.value,extent:0,setMarks(e){let n=t.uniforms.uMarks.value;for(let t=0;t<96;t++){let r=e[t];r?n[t].set(r[0],r[1],r[2]??.2):n[t].set(0,0,0)}},render(e,n,r,i){t.uniforms.uAspect.value=i,t.uniforms.uExtent.value=this.extent||(r>2.5?450:r>1.5?114:60),t.render(e,n)},dispose(){t.dispose()}}}var J=Math.PI/180,xe=.003,Se=19.5,Ce=Math.tan(.5*Se*J);function Y(e,t){if(t<=e[0][0])return e[0][1];for(let n=1;n<e.length;n++)if(t<=e[n][0]){let r=(t-e[n-1][0])/(e[n][0]-e[n-1][0]);return e[n-1][1]+(e[n][1]-e[n-1][1])*r*r*(3-2*r)}return e[e.length-1][1]}var we=[[0,0],[.7,0],[.76,.2],[.84,.72],[.92,.95],[1,1]],Te=[[0,-14],[.7,-14],[.8,-5],[.87,-1.2],[.92,.5],[1,1.5]],Ee=new M(.72,.69).normalize(),De=[[0,.24],[.03,.4],[.1,1],[.78,1],[.86,.45],[.93,.08],[.97,0]],Oe=[[0,0],[.74,0],[.8,.22],[.88,.75],[.94,1],[1,1]],ke=[[0,0],[.36,0],[.42,.65],[.5,.9],[.74,.9],[.8,.5],[.86,.1],[.9,0]],Ae=[[0,0],[.07,0],[.11,1],[.34,1],[.4,.25],[.46,0],[1,0]],je=[[0,.35],[.04,.35],[.09,0],[.33,0],[.38,.9],[.74,1],[.8,.5],[.86,0],[1,0]],Me=[[0,.25],[.025,.35],[.06,1],[.95,1],[.975,0],[1,0]],Ne=[[0,.2],[.06,.3],[.4,.3],[.5,.25],[.9,.3],[.95,.12],[.97,0],[1,0]],Pe=[[0,.62],[.05,.5],[.4,.42],[.9,.42],[1,.42]],Fe=[[0,.3],[.15,.4],[.4,.6],[.5,.6],[.54,.6],[.6,.28],[.67,.28],[.705,.6],[.8,.7],[1,.7]],Ie=[[0,0],[.95,0],[.978,1],[1,1]],Le=[[0,0],[.922,0],[.948,1],[1,1]],Re=[[0,1],[.955,1],[1,1.5]],ze=[[0,0],[.06,0],[.1,.3],[.15,.45],[.185,0],[.22,0],[.25,.35],[.275,0],[.33,0],[.37,.3],[.41,0],[.5,0],[.53,0],[.575,.9],[.6,1.1],[.665,1.1],[.69,0],[.84,0],[.89,1.2],[.93,.6],[.965,2.2],[1,3.2]],Be=[[0,10],[.5,10],[.56,12],[.66,12],[.7,10],[.9,12],[.96,20],[1,26]],Ve=[[0,1.15],[.08,1.6],[.3,1.7],[.4,1.3],[.46,.95],[.56,.8],[.6,.72],[.665,.72],[.72,.95],[.8,.9],[.88,.8],[.95,.7],[1,.66]],He=[[0,.08],[.94,.08],[.97,.04],[1,.04]],Ue=.41,We=.865,Ge=[[Ue,3.3],[.49,2.3],[.58,1.45],[.66,.95],[.735,.9],[.8,1.9],[We,3.4]],Ke=[[Ue,-.4],[.5,-.05],[.62,.12],[.735,.08],[.8,.3],[We,.55]],qe=-Math.PI/2-.35,Je=5,Ye=[[Ue,.455,.32],[.455,.5,.3],[.5,.578,.468],[.578,.66,.5]];function Xe(e){let t=(t,n)=>Math.max(e.height(t,n),3),n=(e,t,n)=>new P(e,t,n),r=n(18,0,19.3*3);r.y=e.height(r.x,r.z);let i=n(r.x+.42,r.y+1.22,r.z),a=5.3,o=n(15,3.35,3),s=((e,t,r,i)=>{let a=Math.hypot(t.x-e.x,t.z-e.z),o=Math.atan((t.y-e.y)/a)-Math.atan(r*i);return n(t.x,e.y+Math.tan(o)*a,t.z)})(o,i,-.16,Ce),c=n(0,0,0);{let e=s.clone().sub(o).normalize(),t=n(-e.z,0,e.x).normalize(),r=t.clone().cross(e);c.copy(e).addScaledVector(r,.1*Ce).addScaledVector(t,-.082*Ce).normalize().multiplyScalar(a).add(o)}let l={x:2.7,z:65.1};l.y=e.height(l.x,l.z);let u=n(.98,0,-.19).normalize(),d=n(-u.z,0,u.x),f=n(l.x,l.y+1.95,l.z).addScaledVector(d,1.05).addScaledVector(u,-.15),p=f.clone().add(n(0,-7*xe,0)),m=f.clone().addScaledVector(d,.105).add(n(0,.012,0)),h=[[-.36,30,-9,2.2],[-.2,17,-5.5,2.2],[-.08,8.2,-.6,2],[.045,2.2,7.4,2.4],[.09,-1.4,8.7,1.6],[.125,-4.9,8.7,1],[.158,-8.1,7.7,1],[.186,-9.8,9.4,1.2],[.215,-8.7,11.4,.9],[.25,-6.9,12.9,.7],[.285,-5.1,14.3,.62],[.32,-3.1,15.7,.58],[.35,-.9,16.7,.7],[.375,1.5,16.6,1.2],[.393,3.6,17.2,2.2],[.402,4.6,17.75,2.9]],g=[];for(let[e,r,i,a]of h)g.push([e,n(r*3,t(r*3,i*3)+a,i*3)]);g.push([0,c.clone()]),g.sort((e,t)=>e[0]-t[0]);{let e=Math.PI+.35+2*Math.PI*Je,t=Ye.map(([e,t,n])=>[e,t,n*2*Math.PI]);t.push([.66,We,e-t.reduce((e,t)=>e+t[2],0)]);let r=.455/800,a=(e,n)=>(e===0?1:C(t[e][0]-.012,t[e][0]+.012,n))-(e===t.length-1?0:C(t[e][1]-.012,t[e][1]+.012,n)),o=t.length,s=t.map(()=>Array(o+1).fill(0));for(let e=0;e<800;e++){let n=Ue+(e+.5)*r,i=t.findIndex(e=>n<e[1]),c=r/Y(Ge,n);for(let e=0;e<o;e++)s[i<0?o-1:i][e]+=c*a(e,n)}for(let e=0;e<o;e++)s[e][o]=t[e][2];for(let e=0;e<o;e++){let t=e;for(let n=e+1;n<o;n++)Math.abs(s[n][e])>Math.abs(s[t][e])&&(t=n);[s[e],s[t]]=[s[t],s[e]];for(let t=0;t<o;t++){if(t===e)continue;let n=s[t][e]/s[e][e];for(let r=e;r<=o;r++)s[t][r]-=n*s[e][r]}}let c=s.map((e,t)=>e[o]/e[t]),l=qe;for(let e=0;e<=800;e++){let t=Ue+e*r;if(e>0){let e=t-.5*r,n=0;for(let t=0;t<o;t++)n+=c[t]*a(t,e);l+=n*r/Y(Ge,e)}if(e%4)continue;let s=Y(Ge,t),u=i.y+Y(Ke,t)+s/3*.2*Math.sin(l*.5+1)+.07*Math.sin(l*1.7);g.push([t,n(i.x+s*Math.cos(l),u,i.z+s*Math.sin(l))])}}g.push([.895,n(12,t(12,21.3*3)+.9,21.3*3)]),g.push([.93,n(2.1*3,t(2.1*3,65.25)+.8,65.25)]),g.push([.952,p.clone().addScaledVector(u,.3).addScaledVector(d,-.12).add(n(0,-.22,0))]),g.push([.966,p.clone().addScaledVector(u,.05).addScaledVector(d,-.02).add(n(0,-.07,0))]),g.push([.978,p.clone()]),g.push([1,p.clone()]);let _=g.map(e=>e[0]),v=g.length,y=(e,t)=>g[Math.max(0,Math.min(v-1,e))][1].getComponent(t),b=e=>_[Math.max(0,Math.min(v-1,e))],S=[[-.1,0],[.02,0],[.07,.5],[.16,1],[.34,1],[.4,.25],[.44,0],[.87,0],[.9,.5],[.94,.3],[.955,0],[1,0]],w=n(0,0,0),T=(e,t)=>{e=x(e,_[0],1);let n=0;for(;n<v-2&&e>_[n+1];)n++;let r=_[n+1]-_[n],i=x((e-_[n])/r,0,1),a=i*i,o=a*i;for(let e=0;e<3;e++){let s=y(n,e),c=y(n+1,e),l=n>0?(c-y(n-1,e))/(_[n+1]-b(n-1))*r:c-s,u=n<v-2?(y(n+2,e)-s)/(b(n+2)-_[n])*r:c-s;n>=v-3&&(u=0),n>=v-2&&(l=0),t.setComponent(e,(2*o-3*a+1)*s+(o-2*a+i)*l+(-2*o+3*a)*c+(o-a)*u)}return t},E=[[-1,1],[.38,1],[Ue,0],[We,0],[.885,1],[.93,1],[.94,0],[1,0]],D=(e,n)=>{T(e,n);let r=Y(E,e);if(r>0){let e=n.x,i=n.z,a=.4*t(e,i)+.15*(t(e+.8,i)+t(e-.8,i)+t(e,i+.8)+t(e,i-.8)),o=n.y-(a+.5);n.y+=r*(.5*(Math.sqrt(o*o+.02)-o))}let i=Y(S,e);if(i>0){T(e+.002,w).sub(n);let t=Math.hypot(w.x,w.z)||1,r=(.13*Math.sin(e*610+1.2*Math.sin(e*173))+.075*Math.sin(e*1370+1.7)+.04*Math.sin(e*2330+.4))*i;n.x+=-w.z/t*r,n.z+=w.x/t*r,n.y+=(.045*Math.sin(e*830+2.1)+.025*Math.sin(e*1790))*i}return n},O=(e,t,n,r)=>[e.x+t,e.y+n,e.z+r],k=[],A=[0,0,0],j=(e,t)=>e.f||e.r?A:t>=1?e:[e[0]*(1-t),e[1]*(1-t),e[2]*(1-t)],M=(e,t,n,r,i,a,o=0,s=t.f||t.r?.85:0,c=0)=>[e,j(t,n),t.f||t.r?1:n,j(r,i),r.f||r.r?1:i,a,o,s,c,t.f||A,r.f||A,t.r||A,r.r||A],N=[],F=(...e)=>{let t=M(...e);k.push(t),N.push(t)},I=(...e)=>N[N.length-1]=M(k[k.length-1][0],...e),L=(e,t,n)=>({f:[e,t,n]}),R=(e,t,n)=>({r:[e,t,n]}),ee=s.clone().sub(o).normalize().multiplyScalar(a).add(o).sub(c).toArray();F(0,o.toArray(),0,ee,1,Se),F(.016,O(o,0,.04,.4),0,ee,1,20.1),F(.045,L(.7,-.25,-1.9),1,L(-.1,.12,.5),1,26,.5),F(.085,L(.8,-.4,-1.5),1,L(-.1,.12,.5),1,26,.5),F(.135,L(-.85,-.28,-.95),1,L(.05,.1,.4),1,26,.9),F(.165,L(1.2,.25,.95),1,L(0,.03,.08),1,25,.9),F(.2,L(.5,.85,-2.5),1,L(0,-.05,1.2),1,32,.5),F(.218,L(-1.5,.5,-.5),1,L(0,0,.3),1,28,.7),F(.24,L(-.6,-.3,1.25),1,L(.1,.08,-.3),1,26,.9),F(.265,L(-1,-.15,1),1,L(.08,.06,-.2),1,26,.9),F(.305,L(-1.3,.75,3.8),1,L(.2,.42,-1),1,30,.5),F(.325,L(-1.1,.8,3.5),1,L(.2,.42,-1),1,30,.5),F(.345,L(1.15,.25,-.55),1,L(0,.1,.25),1,27,.7),F(.368,L(.4,.14,-1.5),1,L(0,.12,1.5),1,26,.7),F(.395,L(.6,.2,-1.8),1,L(0,.14,1.5),1,27,.7),F(.455,O(i,-4.6,1.5,-6.2),0,O(i,.1,-.25,0),.55,33,1),I(R(2.5,1.05,.25),1,R(-.9,-.1,0),1,32,0,0),F(.5,O(i,-3.6,1.2,-6.6),0,O(i,0,-.2,0),.5,32,1),I(R(2.4,1,.2),1,R(-.9,-.1,0),1,31,0,0),F(.526,O(i,-.9,.85,-5.3),0,O(i,0,-.1,0),.6,22,1),I(R(2.3,.6,.3),1,R(-.6,0,.02),1,26,0,0),F(.578,R(2.1,-.05,.6),1,R(-.3,0,.02),1,17,.8),I(R(2.1,-.05,.3),1,R(-.3,0,.02),1,17,.8),F(.6,R(1.75,-.1,.42),1,R(-.25,0,.02),1,15,.8),I(R(1.75,-.1,.22),1,R(-.25,0,.02),1,15,.8),F(.63,R(1.6,-.06,.1),1,R(-.2,0,.03),1,14,.8),F(.66,R(1.5,-.02,-.35),1,R(-.2,0,-.02),1,14,.8),I(R(1.5,-.02,-.18),1,R(-.2,0,-.02),1,14,.8),F(.705,O(i,.5,5.6,-1.6),0,O(i,0,-.5,.1),.2,36,.5,.2),I(O(i,.35,4,-1.2),0,O(i,0,-.5,.1),.3,36,.15,.2),F(.73,O(i,.4,5.4,-1.9),0,O(i,0,-.5,.1),.2,36,.5,.2),I(O(i,.3,3.9,-1.4),0,O(i,0,-.5,.1),.3,36,.15,.2),F(.785,O(i,-4.4,-.75,-3.4),0,O(i,.7,.45,.6),.45,31,1,.1),I(O(i,-4.4,-.75,-3.4),0,O(i,.7,.45,.6),.45,31,.8,.1),F(.83,O(i,-4.9,-.7,-2.6),0,O(i,.6,.5,.5),.5,31,1,.1),I(O(i,-4.9,-.7,-2.6),0,O(i,.6,.5,.5),.5,31,.8,.1),F(.885,L(.85,-.1,1.05),1,L(0,.03,-.1),1,24,.6),F(.92,L(1,-.02,.8),1,L(0,.02,-.1),1,24,.6),F(.95,O(p,-1.9*u.x-.3*d.x,.02,-1.9*u.z-.3*d.z),0,[.05*d.x,-.02,.05*d.z],1,20,.6);let te=.3,ne=(e,t,n)=>F(e,[0,0,0],0,[0,0,0],0,n,te,0,t);ne(.982,2.93,12),ne(1,2.68,10.5);let re=k.length,z=k.map(e=>e[0]),ie=(e,t)=>{if(e<=0||e>=re-1)return 0;let n=(t(e)-t(e-1))/(z[e]-z[e-1]),r=(t(e+1)-t(e))/(z[e+1]-z[e]);if(n*r<=0)return 0;let i=.5*(n+r),a=3*Math.min(Math.abs(n),Math.abs(r));return Math.abs(i)>a?Math.sign(i)*a:i},B=(e,t,n)=>{let r=z[e+1]-z[e],i=n(e),a=n(e+1),o=ie(e,n)*r,s=ie(e+1,n)*r,c=t*t,l=c*t;return(2*l-3*c+1)*i+(l-2*c+t)*o+(-2*l+3*c)*a+(l-c)*s},V=n(0,0,0),H=n(0,0,0),U=n(0,0,0),W=n(0,0,0),ae=n(0,0,0),G=n(0,0,0),K=n(0,0,0),oe=n(0,0,0),se=-1,ce=e=>{if(e===se)return;se=e;let t=x((1.25-e)/.7,0,1);for(let e=re-2;e<re;e++){let r=k[e],i=Math.tan(r[5]*J/2)*(1+te*t),a=r[8],o=.595*i*a,s=n(m.x,f.y-o,m.z),c=s.clone().addScaledVector(u,-a);c.y-=.03*a,r[1]=c.toArray(),r[3]=s.toArray()}},le=(e,t,n,r,a,o)=>{let s=B(t,n,t=>e[t][2]),c=B(t,n,t=>e[t][4]);for(let r=0;r<3;r++)a.setComponent(r,B(t,n,t=>e[t][1][r])+s*U.getComponent(r)),o.setComponent(r,B(t,n,t=>e[t][3][r])+c*U.getComponent(r));let l=Math.hypot(W.x,W.z);if(l>1e-5){let r=W.x/l,i=W.z/l;for(let[s,c]of[[a,9],[o,10]]){let a=B(t,n,t=>e[t][c][0]),o=B(t,n,t=>e[t][c][1]),l=B(t,n,t=>e[t][c][2]);s.x+=-i*a+r*l,s.y+=o,s.z+=r*a+i*l}}let u=ae.x-i.x,d=ae.z-i.z,f=Math.hypot(u,d);if(f>1e-4){let r=u/f,i=d/f;for(let[s,c]of[[a,11],[o,12]]){let a=B(t,n,t=>e[t][c][0]),o=B(t,n,t=>e[t][c][1]),l=B(t,n,t=>e[t][c][2]);s.x+=r*a-i*l,s.y+=o,s.z+=i*a+r*l}}let p=n*n*(3-2*n),m=e[t][5]+(e[t+1][5]-e[t][5])*p,h=e[t][6]+(e[t+1][6]-e[t][6])*p,g=e[t][7]+(e[t+1][7]-e[t][7])*p;return r>0&&(h>0&&(m=2*Math.atan(Math.tan(m*Math.PI/360)*(1+h*r))*180/Math.PI),g>0&&o.lerp(U,g*r)),m};return{LAMP:i,POST:r,PLANT:l,VIEW:u,RIGHT:d,GRIP:f,HANG:p,STRAND:m,C0:o,H0:c,P_IN:Ue,P_OUT:We,pathAt:D,placeCamera:(t,n,r)=>{n=x(n,0,1),ce(r);let i=0;for(;i<re-2&&n>z[i+1];)i++;let a=x((n-z[i])/(z[i+1]-z[i]),0,1);D(n,U),T(Math.min(1,n+.014),W).sub(T(n-.014,oe)),T(n,ae);let o=x((1.25-r)/.7,0,1),s=le(o>=1?N:k,i,a,o,V,H);if(o>0&&o<1){let e=le(N,i,a,o,G,K);V.lerp(G,o),H.lerp(K,o),s+=(e-s)*o}let c=Math.max(e.height(V.x,V.z),e.height(V.x+.25,V.z),e.height(V.x,V.z+.25),e.height(V.x-.25,V.z),e.height(V.x,V.z-.25),3)+.16,l=V.y-c;V.y=c+.5*(l+Math.sqrt(l*l+.004)),t.position.copy(V),t.up.set(0,1,0),t.lookAt(H);let u=Y(He,n);return(Math.abs(t.fov-s)>1e-4||t.near!==u||t.aspect!==r)&&(t.fov=s,t.near=u,t.aspect=r,t.updateProjectionMatrix()),t.updateMatrixWorld(!0),t.matrixWorldInverse.copy(t.matrixWorld).invert(),U},P_MIN:_[0]}}var Ze=`
varying vec3 vW;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vW = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`,Qe=`
precision highp float;
varying vec3 vW;
uniform mat4 uEndVP;         // the lens of the last frame
uniform float uEndAspect, uBack, uTime;
uniform vec3 uWarm, uCool;   // the low sun, the sky
${E}
// where the low light is, in the last frame: x to the right in half-heights of the frame, y up
const vec2 GLOW = vec2(0.47, -0.55);
vec3 lightAt(vec2 q){
  // masses of leaf, far out of focus
  float n1 = sin(q.x * 2.3 + 1.7 * sin(q.y * 1.9 + 0.4)) * sin(q.y * 2.9 + 0.5 + 1.3 * sin(q.x * 1.7));
  float n2 = sin(q.x * 5.3 + 2.0 + 0.8 * sin(q.y * 4.1)) * sin(q.y * 4.7 + 1.0);
  // the open air under the leaf: paler, and cool
  float open = exp(-pow((q.y - 0.2) / 0.62, 2.0));
  vec3 green = uCool * (0.56 + 0.3 * n1 + 0.14 * n2) * (0.3 + 0.7 * open);
  vec2 dg = (q - GLOW) * vec2(1.0, 1.3);
  float r2 = dot(dg, dg);
  vec3 warm = uWarm * (0.2 * exp(-r2 / 0.085) + 0.085 * exp(-r2 / 0.5) + 0.022 * exp(-r2 / 3.0));
  // stems of the shrub: soft bars, none of them straight
  float s1 = abs(q.x + 0.84 - 0.07 * sin(q.y * 1.3 + 0.4)) / 0.085;
  float s2 = abs(q.x - 0.82 - 0.09 * sin(q.y * 1.1 + 2.0) - 0.05 * q.y) / 0.06;
  float s3 = abs(q.x + 1.52 + 0.1 * q.y) / 0.1;
  float stems = (1.0 - 0.42 * exp(-s1 * s1)) * (1.0 - 0.34 * exp(-s2 * s2)) * (1.0 - 0.4 * exp(-s3 * s3));
  return (green + warm) * stems;
}
void main(){
  vec4 c = uEndVP * vec4(vW, 1.0);
  vec2 q = c.xy / c.w * vec2(uEndAspect, 1.0);
  vec3 col = lightAt(q);
  // dew on the far leaves: discs of whatever light is behind them, most of them faint
  float px = fwidth(q.y);
  const float cell = 0.29;
  vec2 g0 = q / cell;
  vec2 id = floor(g0);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = id + vec2(float(i), float(j));
    vec3 r = hash32(g + 7.3);
    if (r.z > 0.46) continue;
    vec2 cc = (g + 0.15 + 0.7 * r.xy) * cell;
    float rad = cell * (0.13 + 0.42 * hash12(g + 3.1));
    float d = length(q - cc) / rad;
    if (d >= 1.0) continue;
    float tw = 0.8 + 0.2 * sin(uTime * (0.3 + 0.9 * r.x) + r.y * 40.0);
    // (a disc of confusion is flat, with a slightly brighter rim)
    float disc = (1.0 - smoothstep(1.0 - 2.0 * px / rad, 1.0, d)) * (0.78 + 0.32 * smoothstep(0.55, 0.95, d));
    col += lightAt(cc) * disc * tw * (0.1 + 1.5 * r.z * r.z);
  }
  gl_FragColor = vec4(col, uBack);
}`,$e=`
precision highp float;
uniform float uCover, uDepth;
${E}
void main(){
  if (ign(gl_FragCoord.xy) >= uCover) discard;
  gl_FragDepth = uDepth;
  gl_FragColor = vec4(0.0);
}`;function et(t,n){let a=t.track(new s(1,1)),o={uEndVP:{value:new g},uEndAspect:{value:1},uBack:{value:0},uTime:{value:0},uWarm:{value:new P(1,.47,.17)},uCool:{value:new P(.076,.108,.094)}},c=new i(a,t.track(new e({vertexShader:Ze,fragmentShader:Qe,uniforms:o,transparent:!0,depthTest:!0,depthWrite:!1})));c.renderOrder=5.5;let l={uCover:{value:0},uDepth:{value:.5}},u=new i(a,t.track(new e({vertexShader:Ze,fragmentShader:$e,uniforms:l,colorWrite:!1,depthTest:!0,depthWrite:!0})));u.renderOrder=100;for(let e of[c,u])e.frustumCulled=!1,e.visible=!1,e.matrixAutoUpdate=!1;let d=new r,f=-1,p=new P;return{mesh:c,depthMesh:u,update(e,t,r,i,a){let s=e>.002;if(c.visible=u.visible=s,!s)return;r!==f&&(f=r,n.placeCamera(d,1,r),o.uEndVP.value.multiplyMatrices(d.projectionMatrix,d.matrixWorldInverse),o.uEndAspect.value=r,d.getWorldDirection(p),c.position.copy(n.STRAND).addScaledVector(p,8),c.quaternion.copy(d.quaternion),c.scale.set(90,90,1),c.updateMatrix(),c.updateMatrixWorld(!0),u.matrix.copy(c.matrix),u.matrixWorld.copy(c.matrixWorld)),o.uBack.value=e,o.uTime.value=a;let m=Math.min(1,Math.max(0,(e-.5)/.5));l.uCover.value=m*m*(3-2*m)*1.001;let h=t.near,g=t.far;l.uDepth.value=.5*((g+h)/(g-h)-2*g*h/((g-h)*i))+.5}}}var tt=`
${R}
varying vec2 vP;
varying vec3 vEdge;
varying vec2 vWing;
varying vec3 vW;
varying vec3 vTx;
varying vec3 vTy;
varying float vSeed;
void main(){
  vec3 b, tx, ty;
  bfWingFrame(b, tx, ty);
  mat4 m = bfModel();
  vec4 wp = m * vec4(b, 1.0);
  vW = wp.xyz;
  vTx = normalize(mat3(m) * tx);
  vTy = normalize(mat3(m) * ty);
  vP = position.xy; vEdge = aEdge; vWing = aWing; vSeed = BF_LOOK.z;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`,nt=`
precision highp float;
varying vec2 vP;
varying vec3 vEdge;
varying vec2 vWing;
varying vec3 vW;
varying vec3 vTx;
varying vec3 vTy;
varying float vSeed;
uniform sampler2D tVein, tNoise;
uniform vec4 uLamp;        // xyz, how bright 0..1
uniform vec3 uLampCol, uSunDir, uSunCol, uSkyUp, uKeyDir, uKeyCol;
uniform vec4 uSheen;       // the film's flash, the haze in the cells, the ember, the pearl of the bar
uniform vec4 uMore;        // the line of light round the margin, the veins' line, single scales, the night sky in the film
uniform float uGain;
${E}
${ne}
${re}
// (the film, as the kit's own wing has it: the same thickness and the same colours — cyan, violet, a thread of gold)
float wlFilm(vec2 p, float g, float wr, float grain, float seed){
  return 244.0 + 64.0 * (1.0 - g) * (0.62 + 0.38 * wr) + 20.0 * grain + 60.0 * wr + 66.0 * sin(p.x * 0.21 + p.y * 0.13 + seed * 9.0) + 48.0 * sin(p.x * 0.09 - p.y * 0.33 + seed * 5.0);
}
vec3 wlFilmCol(float opd){
  float h = opd / 170.0;
  vec3 c = mix(vec3(0.66, 0.54, 1.0), vec3(0.42, 0.86, 1.0), 0.5 + 0.5 * cos(6.2831853 * h));
  float g = 0.5 + 0.5 * cos(6.2831853 * (h * 0.5 + 0.21));
  return mix(c, vec3(1.0, 0.82, 0.52), g * g * g * 0.7);
}
// what the wing is made of at this pixel, worked out once and used for every light
struct Wing {
  vec3 N0, N, V, R;
  float NdV, ndv0, mem, vein, ember, heat, white, scaled, line, graze, dust, px;
  vec3 tint, spark, Ns;
  float spot;
};
// one light on one point of the wing: E its colour there, L the way to it
vec3 lit(vec3 E, vec3 L, Wing w){
  float nl = dot(w.N0, L);
  float behind = smoothstep(0.04, -0.04, nl);                // the light is on the far side of the wing
  float thru = max(dot(-w.V, L), 0.0);
  float t2 = thru * thru, t3 = t2 * thru;
  float mr = max(dot(w.R, L), 0.0);
  float fl = pow(mr, 30.0);
  // ---- the membrane: the film throws the light back, in its own colours…
  vec3 c = E * w.tint * (fl + 0.03 * pow(mr, 3.0)) * uSheen.x * w.mem * w.graze * (1.0 - behind);
  // …or lets it through: clear, but for a breath of warm haze where the line of sight passes near the light
  c += E * behind * w.mem * uSheen.y * (0.004 + 0.02 * w.dust) * (0.25 + 4.0 * t3 * t3);
  // a vein is a glass tube: with the light behind it, it carries a thread of it
  c += E * behind * w.vein * uMore.y * (0.03 + 0.3 * t3);
  // ---- the ember: stained glass. (The light is taken a little whiter than the flame: an amber pane in front of an
  // orange lamp is amber, and a crimson one crimson; with the flame's own colour both would only be red.)
  vec3 Ew = mix(E, vec3(dot(E, vec3(0.3, 0.5, 0.2))) * vec3(1.0, 0.9, 0.72), 0.45);
  vec3 emberT = mix(vec3(1.0, 0.56, 0.1), vec3(0.62, 0.04, 0.012), w.heat);
  c += Ew * emberT * w.ember * uSheen.z * (0.03 + behind * (0.2 + 1.3 * t3));
  // ---- the white bar and the dots of the margin: milk glass from behind, pearl from in front
  c += Ew * vec3(1.0, 0.95, 0.86) * w.white * uSheen.w * (behind * (0.16 + 0.9 * t3) + (1.0 - behind) * (0.05 + 0.8 * pow(mr, 5.0)));
  // ---- the margin: the fringe of the last row of scales scatters light forward — a hairline of it round the wing
  c += Ew * w.line * uMore.x * (0.05 + 0.95 * t2) * (0.3 + 0.7 * behind);
  // ---- single scales: every one lies a little differently, and the few that face the light just so, flash
  vec3 Lm = L - 2.0 * min(nl, 0.0) * w.N0;
  c += Ew * w.spark * w.spot * uMore.z * pow(abs(dot(w.Ns, normalize(Lm + w.V))), mix(600.0, 140.0, smoothstep(0.1, 0.4, w.px))) * 3.5;
  return c;
}
void main(){
  Wing w;
  float px = max(length(dFdx(vP)), length(dFdy(vP)));            // millimetres per pixel
  float inside = smoothstep(-0.7 * px, 0.7 * px, vEdge.x);
  if (inside < 0.004) discard;
  w.px = px;
  w.V = normalize(cameraPosition - vW);
  w.N0 = normalize(cross(vTx, vTy));
  if (dot(w.N0, w.V) < 0.0) w.N0 = -w.N0;
  w.ndv0 = dot(w.N0, w.V);
  vec4 vf = texture2D(tVein, bfAtlasUV(vP, vWing.y));
  vec4 n1 = texture2D(tNoise, vP * 0.047 + vWing.yx * 0.37 + vSeed);
  // the film is not flat: wrinkles fan out from the hinge, and it rises a little to every vein
  float th = atan(vP.y, vP.x + 3.0);
  float wr = texture2D(tNoise, vec2(th * 2.7 + vSeed, length(vP + vec2(3.0, 0.0)) * 0.011)).g;
  vec2 bump = (n1.rg - 0.5) * 0.09 + vec2(-sin(th), cos(th)) * (wr - 0.5) * 0.15 + (vf.g - 0.3) * vec2(0.05, -0.04);
  w.N = normalize(w.N0 + vTx * bump.x + vTy * bump.y);
  w.NdV = abs(dot(w.N, w.V));
  w.R = reflect(-w.V, w.N);
  vec4 band;
  vec4 pg = bfPigmentBand(vP, vEdge, vWing.y, vf, px, 0.0, band);
  w.vein = pg.x * (1.0 - pg.y);
  w.scaled = pg.y;
  w.mem = (1.0 - pg.x) * (1.0 - pg.y);
  // (edge-on, the band is a dark line: light does not come through a scale along its length)
  w.ember = band.x * smoothstep(0.03, 0.26, w.ndv0);
  w.heat = band.y;
  w.white = pg.z;
  vec3 film = wlFilmCol(wlFilm(vP, vf.g, wr, n1.r, vSeed) * sqrt(1.0 - (1.0 - w.NdV * w.NdV) / 2.25));
  w.tint = mix(vec3(1.0), film * 1.35, 0.9 * mix(0.25, 1.0, smoothstep(0.05, 0.36, w.NdV)));
  w.graze = 0.3 + 0.7 * pow(1.0 - w.NdV, 2.0);
  w.dust = n1.g * (0.4 + 0.6 * wr);
  // (a tenth of a millimetre of fringe: drawn no thinner than a pixel and a bit, and as faint as it is thin)
  float lw = max(0.1, px * 1.3);
  w.line = (1.0 - smoothstep(0.3 * lw, lw, vEdge.x)) * clamp(0.1 / lw, 0.3, 1.0);
  float cs = max(0.17, 1.6 * px);
  vec2 cq = vP / cs;
  vec2 ci = floor(cq);
  vec2 hs = hash22(ci + vSeed * 17.0 + vWing * 7.0);
  w.Ns = normalize(w.N0 + (vTx * (hs.x - 0.5) + vTy * (hs.y - 0.5)) * 1.3);
  w.spot = smoothstep(0.36, 0.08, length(fract(cq) - 0.5)) * step(0.6, hash12(ci * 1.37 + 3.1)) * pg.y;
  w.spark = mix(mix(vec3(0.5, 0.62, 1.0), vec3(1.0, 0.7, 0.3), w.ember), vec3(1.0, 0.97, 0.9), pg.z) * (0.25 + 0.75 * max(w.ember, pg.z));

  vec3 tl = uLamp.xyz - vW;
  float r2 = dot(tl, tl);
  // (each light only where there is any of it: the lamp is nothing from the far hill, and there is no sun at night)
  vec3 c = vec3(0.0);
  float lampK = uLamp.w / (1.0 + r2 * 0.3);
  if (lampK > 0.004) c += lit(uLampCol * lampK, tl * inversesqrt(r2), w);
  if (uSunCol.r > 0.002) c += lit(uSunCol * 0.16, uSunDir, w);
  // ---- the night itself: the light the land is seen by, in the film (a cold flash once a stroke), and the sky
  // in it where it is turned from the eye — silver, and never a sheet: face-on the film gives the sky nothing back
  float mk = max(dot(w.R, uKeyDir), 0.0);
  vec3 cool = mix(vec3(dot(film, vec3(0.3, 0.5, 0.2))), film * vec3(0.8, 1.0, 1.25), 1.5);
  cool = mix(max(cool, 0.0), vec3(0.9, 0.97, 1.1), smoothstep(0.14, 0.45, px));
  // (the paler side of the sky is a broad light and the film gives back a hundredth of it: a glint where a wrinkle
  // of the film turns just so, and a breath round it. A wing lit evenly by it was a white wing, and a moth's)
  c += uKeyCol * cool * (pow(mk, 70.0) * 0.13 + pow(mk, 6.0) * 0.012) * uMore.w * w.mem * w.graze;
  c += uSkyUp * cool * pow(1.0 - w.NdV, 4.0) * 0.1 * uMore.w * w.mem;
  c += uKeyCol * vec3(1.0, 0.95, 0.88) * w.white * uMore.w * (0.25 + 1.2 * pow(mk, 5.0));
  // (a wing seen exactly edge-on is a hairline, and a faint one)
  c *= 0.2 + 0.8 * smoothstep(0.0, 0.14, w.ndv0);
  // …and the silver line round its margin
  c += uSkyUp * vec3(0.9, 0.97, 1.08) * w.line * uMore.x * uMore.w * 0.55;
  gl_FragColor = vec4(c * inside * uGain, 0.0);
}`;function rt(t,n,r,i,a,o,s=null){return t.track(new e({vertexShader:tt,fragmentShader:nt,uniforms:{tVein:{value:r.atlas.veins},tNoise:{value:r.noise},uLamp:n.uLamp,uLampCol:n.uLampCol,uSunDir:n.uSunDir,uSunCol:n.uSunCol,uSkyUp:n.uSkyUp,uKeyDir:n.uKeyDir,uKeyCol:n.uKeyCol,uSheen:{value:i},uMore:{value:a},uGain:o,...s||{}},side:2,transparent:!0,depthTest:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-2,blending:5,blendSrc:201,blendDst:201}))}function it(){let e={sunDir:new P(0,1,0),sunColor:new P(0,0,0),sky:new P(.05,.07,.12),ground:new P(.02,.03,.05),lamp:new S(0,-1e3,0,0),lampColor:new P(0,0,0),eye:new P(0,0,0)},t={uBfEyeK:{value:e.eye},uBfSunDir:{value:e.sunDir},uBfSunCol:{value:e.sunColor},uBfSky:{value:e.sky},uBfGround:{value:e.ground},uBfLamp:{value:e.lamp},uBfLampCol:{value:e.lampColor}};return{...e,uniforms:t,common:`
uniform vec3 uBfSunDir, uBfSunCol;
#define BF_SUN_DIR uBfSunDir
#define BF_SUN_COL uBfSunCol
`,vertex:`
float bfSunVisV(vec3 P){ return 1.0; }
`,fragment:`
uniform vec3 uBfSky, uBfGround, uBfLampCol, uBfEyeK;
uniform vec4 uBfLamp;
vec3 bfLampAt(vec3 P, vec3 N, float lobe){
  vec3 d = uBfLamp.xyz - P;
  float r2 = dot(d, d);
  float c = max(dot(N, d) * inversesqrt(r2 + 1e-9), 0.0);
  return uBfLampCol * (uBfLamp.w / (1.0 + r2 * 0.3)) * mix(0.3 + 0.7 * c, pow(c, 50.0) * 6.0, lobe);
}
vec3 bfAmb(vec3 P, vec3 N){ return mix(uBfGround, uBfSky, 0.5 + 0.5 * N.y) + bfLampAt(P, N, 0.0); }
vec3 bfEnv(vec3 P, vec3 R, float soft){
  vec3 e = mix(uBfGround * 0.8, uBfSky * 1.5, smoothstep(-0.25 - soft, 0.5 + soft, R.y));
  e += BF_SUN_COL * 0.06 * pow(max(dot(R, BF_SUN_DIR), 0.0), mix(900.0, 12.0, soft));
  return e + bfLampAt(P, R, 1.0);
}
vec3 bfEyeKey(){ return uBfSky * 1.4 + BF_SUN_COL * 0.02 + uBfEyeK; }
vec4 bfFinish(vec3 col, float a, vec3 P){ return vec4(col, a); }
`}}var at=new P(0,1,0),ot=.6,X=new P,Z=new P,st=new P,Q=new P,$=new P,ct=new P,lt=new g,ut=new o,dt=new o;function ft(e,t){return t.set((Math.sin(e*.83)+.5*Math.sin(e*1.97+1.3)+.22*Math.sin(e*4.3+.7))*.04,(Math.sin(e*.71+2.1)+.5*Math.sin(e*1.63+.4)+.2*Math.sin(e*5.1))*.02,(Math.cos(e*.67+.9)+.5*Math.sin(e*2.23+2)+.22*Math.sin(e*3.7+1.1))*.04)}var pt=class{constructor(e,t,n,r,a,{detail:o=`high`}={}){this.U=n,this.light=r,this.plan=a,this.gw=t.glasswing({light:r,detail:o,uniforms:{uBfRes:n.uRes}}),this.scene=new f,this.scene.add(this.gw.group);let s=this.gw.uniforms;this.sheen=new S(1.4,1,1.6,1.2),this.more=new S(.8,1,1,1),this.sheenGain={value:1};let c=rt(e,n,t,this.sheen,this.more,this.sheenGain,{uPose:s.uPose,uShape:s.uShape,uLook:s.uLook});for(let e of this.gw.geos){let t=new i(e,c);t.frustumCulled=!1,t.renderOrder=40,this.gw.group.add(t)}this.position=new P,this.base=new P,this.heading=new P(0,0,1),this.R=new P(1,0,0),this.F=new P(0,0,1),this.Uv=new P(0,1,0),this.bank=0,this.beat={fore:1,hind:1,flex:0,twist:0,lift:0,pitch:0,beating:0,index:-1,phase:0},this.fan={fore:1,hind:1},this.reduced=typeof window<`u`&&window.matchMedia?window.matchMedia(`(prefers-reduced-motion: reduce)`).matches:!1,this.hangF=a.RIGHT.clone().multiplyScalar(-1).addScaledVector(at,.1).normalize(),this.hangU=new P(0,-1,0).addScaledVector(this.hangF,.1).normalize(),this.hangR=new P().crossVectors(this.hangF,this.hangU).normalize(),this.hangU.crossVectors(this.hangR,this.hangF)}update(e,t,n){let{progress:r,time:i}=e,a=this.plan,o=this.reduced?.3:1,s=ie(i,this.beat),c=Y(Ie,r),l=1-c;a.pathAt(r,this.base);let u=this.position.copy(this.base),d=Y(Ne,r)*o;ft(i,X).multiplyScalar(3*d),u.add(X);let f=(this.reduced?.45:1)*Y(Me,r);u.y+=(s.lift-.008)*3*o*f,a.pathAt(Math.min(1,r+.0012),X),a.pathAt(r-.0012,Z),st.copy(X).sub(Z);let p=Math.hypot(st.x,st.z);p>1e-4&&this.heading.set(st.x/p,0,st.z/p);let m=p>1e-4?Math.atan2(st.y,p):0;a.pathAt(Math.min(1,r+.004),X).sub(this.base),a.pathAt(r-.004,Z).sub(this.base).multiplyScalar(-1);let h=Math.hypot(X.x,X.z),g=Math.hypot(Z.x,Z.z),_=0;h>1e-4&&g>1e-4&&(_=(Z.x*X.z-Z.z*X.x)/(h*g)/(.5*(h+g)));let v=Y(Pe,r)+s.pitch*o*f+x(m*.7,-.3,.35);Q.copy(this.heading).multiplyScalar(Math.cos(v)).addScaledVector(at,Math.sin(v)),$.crossVectors(this.heading,at).normalize(),ct.crossVectors($,Q);let y=(.07*Math.sin(i*1.3+.4)+.04*Math.sin(i*2.9))*o,b=x(_*.55,-.55,.55)+y;$.applyAxisAngle(Q,b),ct.applyAxisAngle(Q,b);let S=Y(ke,r);if(this.bank=0,S>0){X.copy(a.LAMP).sub(u),X.addScaledVector(Q,-X.dot(Q)).normalize();let e=Math.atan2(X.dot($),X.dot(ct));this.bank=e*S,$.applyAxisAngle(Q,this.bank),ct.applyAxisAngle(Q,this.bank)}c>0&&(lt.makeBasis($,Q,ct),ut.setFromRotationMatrix(lt),lt.makeBasis(this.hangR,this.hangF,this.hangU),dt.setFromRotationMatrix(lt),ut.slerp(dt,c*c*(3-2*c)),lt.makeRotationFromQuaternion(ut),lt.extractBasis($,Q,ct)),this.R.copy($),this.F.copy(Q),this.Uv.copy(ct);let C=this.gw;C.place(u,$,Q,ct,3);let w=e=>e>.95?.95+(e-.95)*.42:e;te(i,.21,this.fan);let T=1.5-(1.47-this.fan.fore)*.16,E=w(s.fore*f+ot*(1-f)),D=w(s.hind*f+.54*(1-f));C.pose.wings.set(E*l+T*c,D*l+(T-.05)*c,s.twist*f*l,s.flex*f*ee*l),C.pose.shape.set(1,.35*c,0,0),C.pose.limbs.set(l,(.12-.4*s.pitch)*l+.12*c,.22*l+.1*c,c*(.5+.5*Math.sin(i*1.7))),C.pose.twitch.set(.03*Math.sin(i*1.1),.03*Math.sin(i*1.1+2),0,0);for(let e=0;e<4;e++){let t=e%2?-1:1;C.pose.feet[e].set(-t*3.2*c,0,-(3+t*2.1)*c)}let O=this.light;X.copy(a.LAMP).sub(u);let k=X.lengthSq();X.normalize();let A=1/(1+k*.3),j=n.lampE.x*A,M=n.sunCol.x+1e-4;Z.copy(X).multiplyScalar(j).addScaledVector(n.sun,M).normalize(),O.sunDir.copy(Z),O.sunColor.copy(n.lampE).multiplyScalar(A).add(n.sunCol),O.sky.set(n.skyUp.r*.55,n.skyUp.g*.55,n.skyUp.b*.55),O.ground.set(n.skyUp.r*.22,n.skyUp.g*.24,n.skyUp.b*.26),O.lamp.set(a.LAMP.x,a.LAMP.y,a.LAMP.z,.12),O.lampColor.copy(n.lampE),O.eye.copy(n.lampE).multiplyScalar(5*A);let N=1-x((r-.02)/.07,0,1);this.more.x=.8+2.4*N,this.more.w=1-.75*n.dawn+2*N,C.sort(t,!1)}},mt=`
precision highp float;
attribute vec3 aNext;
attribute vec3 aData;        // progress here, side, how hard it was correcting its course
uniform float uHead;         // progress now
uniform vec3 uHeadPos;       // where the animal really is
uniform vec3 uHeadOff;       // … less where its line says
uniform vec2 uRes;
uniform float uPpm, uGain, uMirror, uStep;
uniform vec4 uShape;         // how long the bright part is (progress), how long the whole of it, least and greatest width (px)
varying vec3 vCol;
varying vec2 vEdge;
varying vec2 vSurf;
${H}
void main(){
  float u = aData.x;
  float age = uHead - u;
  vec3 P = position, Q = aNext;
  float k = exp(-max(age, 0.0) / 0.004);
  P += uHeadOff * k;
  Q += uHeadOff * k;
  // the line ends at the animal: everything not yet flown is gathered there, with no width
  bool ahead = age <= 0.0;
  if (ahead) { Q = uHeadPos; P = uHeadPos + (uHeadPos - position - uHeadOff) * 0.01 + vec3(0.0, 1e-5, 0.0); }
  if (uMirror > 0.5) { P.y = 2.0 * WATER - P.y; Q.y = 2.0 * WATER - Q.y; }
  vec4 v0 = viewMatrix * vec4(P, 1.0), v1 = viewMatrix * vec4(Q, 1.0);
  float d = -v0.z;
  vCol = vec3(0.0); vEdge = vec2(0.0, 1.0); vSurf = P.xz;
  vec4 c0 = projectionMatrix * v0;
  gl_Position = c0;
  if (d < 0.06 || age > uShape.y || age < -uStep) return;
  if (-v1.z < 0.06) v1 = mix(v0, v1, clamp((d - 0.06) / max(d + v1.z, 1e-5), 0.0, 1.0));
  vec4 c1 = projectionMatrix * v1;
  vec2 dir = (c1.xy / c1.w - c0.xy / c0.w) * uRes;
  float dl = length(dir);
  dir = dl > 1e-5 ? dir / dl : vec2(1.0, 0.0);
  vec2 nrm = vec2(-dir.y, dir.x);
  float truePx = 0.011 * uPpm / d * (1.0 + 1.6 * k);
  float rs = uRes.y / 1080.0;
  float wpx = clamp(truePx, uShape.z * rs, uShape.w * rs);
  float fresh = exp(-max(age, 0.0) / uShape.x);
  float a = (0.2 + 0.8 * fresh) * (1.0 - smoothstep(uShape.y * 0.55, uShape.y, age)) * (1.0 + 1.6 * aData.z * (0.4 + 0.6 * fresh));
  a *= pow(min(truePx / wpx, 1.0), 0.45);                      // far away it is still a line, only fainter
  vec3 hue = mix(vec3(1.0, 0.34, 0.09), vec3(1.0, 0.58, 0.22), fresh);
  hue = mix(hue, vec3(1.0, 0.7, 0.36), k);
  vCol = hue * (a * uGain * 0.5 * (1.0 + 0.6 * k));
  float half_ = wpx * 2.4 + 0.75 * rs;
  vEdge = vec2(aData.y * half_, wpx);
  if (uMirror > 0.5) {
    // where on the water this part of the image lies (the line of sight through it meets the surface there)
    vec3 cw = cameraPosition;
    float t = (cw.y - WATER) / max(cw.y - P.y, 1e-4);
    vSurf = cw.xz + (P.xz - cw.xz) * t;
  }
  gl_Position.z -= 0.0004 * c0.w;
  gl_Position.xy += nrm * vEdge.x * 2.0 / uRes * c0.w;
}`,ht=`
precision highp float;
uniform float uMirror;
varying vec3 vCol;
varying vec2 vEdge;
varying vec2 vSurf;
${H}
void main(){
  float x = abs(vEdge.x) / vEdge.y;
  // a hair of light with a little glow round it
  float prof = exp(-x * x * 2.2) + 0.07 * exp(-x * 1.1);
  float m = 1.0;
  if (uMirror > 0.5) m = smoothstep(0.0, 0.06, WATER - landSoft(vSurf, 0.0)) * 0.6;
#ifdef CORE
  // (the heart of the line is written into the depth buffer, so that the lens keeps it sharp where it is in focus)
  if (x > 0.55 || dot(vCol, vec3(1.0)) < 0.05) discard;
  prof = 0.0;
#endif
  gl_FragColor = vec4(vCol * prof * m, 0.0);
}`,gt=`
precision highp float;
uniform vec3 uHeadPos;
uniform float uPpm, uGain;
varying vec2 vQ;
varying float vK;
void main(){
  vQ = position.xy * 2.0;
  vec4 vp = viewMatrix * vec4(uHeadPos, 1.0);
  // a small ember where the line is being drawn; never smaller on screen than a few pixels, and no brighter for it
  float r = 0.05;
  float px = r * uPpm / max(-vp.z, 0.1);
  float grow = max(1.0, 5.0 / px);
  vK = uGain / (grow * sqrt(grow)) * min(1.0, 30.0 / px);
  vp.xy += position.xy * 2.0 * r * grow;
  gl_Position = projectionMatrix * vp;
}`,_t=`
precision highp float;
varying vec2 vQ;
varying float vK;
void main(){
  float r2 = dot(vQ, vQ);
  float a = (exp(-r2 * 7.0) * 0.3 + exp(-r2 * 40.0) * 1.2) * vK;
  if (a < 0.001) discard;
  gl_FragColor = vec4(vec3(1.0, 0.7, 0.36) * a, 0.0);
}`,vt=class{constructor(e,n,r,{samples:i=3200}={}){this.ctx=e,this.plan=n,this.samples=i,this.uniforms={...r.land,uHead:{value:0},uHeadPos:{value:new P},uHeadOff:{value:new P},uRes:r.uRes,uPpm:r.uPpm,uGain:{value:1},uMirror:{value:0},uShape:{value:new S(.05,.62,.8,1.9)},uStep:{value:(1-n.P_MIN)/i}},this.group=new t}async build(){let{ctx:t,plan:n}=this,r=this.samples,a=n.P_MIN,o=new Float32Array((r+1)*3),c=new P;for(let e=0;e<=r;e++)n.pathAt(a+(1-a)*e/r,c),o[e*3]=c.x,o[e*3+1]=c.y,o[e*3+2]=c.z,e%800==799&&await t.yield();let l=new Float32Array(r+1);for(let e=2;e<r-2;e++){let t=o[e*3]-o[(e-2)*3],n=o[e*3+2]-o[(e-2)*3+2],r=o[(e+2)*3]-o[e*3],i=o[(e+2)*3+2]-o[e*3+2],a=Math.hypot(t,n),s=Math.hypot(r,i);l[e]=a>1e-5&&s>1e-5?Math.min(1,Math.abs(t*i-n*r)/(a*s)/(.5*(a+s))/2.2):0}let u=new Float32Array((r+1)*2*3),d=new Float32Array((r+1)*2*3),f=new Float32Array((r+1)*2*3);for(let e=0;e<=r;e++){let t=Math.min(e+1,r),n=a+(1-a)*e/r;for(let r=0;r<2;r++){let i=(e*2+r)*3;u.set([o[e*3],o[e*3+1],o[e*3+2]],i),t>e?d.set([o[t*3],o[t*3+1],o[t*3+2]],i):d.set([2*o[e*3]-o[(e-1)*3],2*o[e*3+1]-o[(e-1)*3+1],2*o[e*3+2]-o[(e-1)*3+2]],i),f.set([n,r?1:-1,l[e]],i)}}let p=new Uint32Array(r*6);for(let e=0;e<r;e++){let t=e*2;p.set([t,t+1,t+2,t+1,t+3,t+2],e*6)}let m=t.track(new T);m.setAttribute(`position`,new A(u,3)),m.setAttribute(`aNext`,new A(d,3)),m.setAttribute(`aData`,new A(f,3)),m.setIndex(new A(p,1)),m.boundingSphere=new w(new P,1e6);let h={transparent:!0,depthTest:!0,depthWrite:!1,side:2,blending:5,blendSrc:201,blendDst:201},g=t.track(new e({vertexShader:mt,fragmentShader:ht,uniforms:this.uniforms,...h}));this.line=new i(m,g),this.line.frustumCulled=!1,this.line.renderOrder=30;let _=t.track(new e({vertexShader:mt,fragmentShader:ht,uniforms:this.uniforms,defines:{CORE:1},...h,depthWrite:!0}));this.core=new i(m,_),this.core.frustumCulled=!1,this.core.renderOrder=29.5;let v={...this.uniforms,uMirror:{value:1}},y=t.track(new e({vertexShader:mt,fragmentShader:ht,uniforms:v,...h,depthTest:!1}));this.mirror=new i(m,y),this.mirror.frustumCulled=!1,this.mirror.renderOrder=2;let b=t.track(new s(1,1)),x=t.track(new e({vertexShader:gt,fragmentShader:_t,uniforms:this.uniforms,...h}));this.glow=new i(b,x),this.glow.frustumCulled=!1,this.glow.renderOrder=31,this.group.add(this.mirror,this.core,this.line,this.glow)}update(e,t,n,r){let i=this.uniforms;i.uHead.value=e,i.uHeadPos.value.copy(t),i.uHeadOff.value.copy(t).sub(n),i.uGain.value=r;let a=r>.003;this.group.visible=a}},yt=`
vec3 orbitAt(vec4 o1, vec4 o2, float th, float open, vec3 lamp){
  float out_ = open * (1.2 + 5.0 * o2.w) * (1.0 + 0.6 * o1.x);
  float r = o1.x * (1.0 + o1.y * sin(o1.z * th + o1.w)) + out_;
  float y = o2.x + o2.y * o1.x * sin(th + o2.z) + open * open * (0.4 + 2.2 * o2.w);
  return lamp + vec3(r * cos(th), y, r * sin(th));
}`;function bt(e,t,n,r,i){let a=n*(1.2+5*e.rank)*(1+.6*e.r),o=e.r*(1+e.e*Math.sin(e.k*t+e.f))+a,s=e.h+e.a*e.r*Math.sin(t+e.g)+n*n*(.4+2.2*e.rank);return i.set(r.x+o*Math.cos(t),r.y+s,r.z+o*Math.sin(t))}var xt=`
precision highp float;
attribute vec4 aO1, aO2, aO3;     // aO3 = (where on its ring it starts, how fast it goes round (rad/s), how much of the ring its line covers (rad), seed)
uniform vec3 uLampPos;
uniform vec2 uRes;
uniform float uTime, uOpen, uPpm, uGain;
varying vec3 vCol;
varying vec2 vEdge;
${yt}
void main(){
  float u = position.x;
  float dirn = sign(aO3.y);
  float head = aO3.x + aO3.y * uTime;
  float th = head - dirn * aO3.z * u;
  vec3 P = orbitAt(aO1, aO2, th, uOpen, uLampPos);
  vec3 Q = orbitAt(aO1, aO2, th + dirn * 0.02, uOpen, uLampPos);
  vec4 v0 = viewMatrix * vec4(P, 1.0), v1 = viewMatrix * vec4(Q, 1.0);
  float d = -v0.z;
  vec4 c0 = projectionMatrix * v0;
  gl_Position = c0;
  vCol = vec3(0.0); vEdge = vec2(0.0, 1.0);
  float alive = 1.0 - smoothstep(0.55, 1.0, uOpen * (0.7 + 0.9 * aO2.w));
  if (d < 0.06 || alive <= 0.0 || -v1.z < 0.06) return;
  vec4 c1 = projectionMatrix * v1;
  vec2 dir = normalize((c1.xy / c1.w - c0.xy / c0.w) * uRes + 1e-6);
  vec2 nrm = vec2(-dir.y, dir.x);
  float truePx = 0.008 * uPpm / d * (1.0 + 1.2 * exp(-u * 60.0));
  float rs = uRes.y / 1080.0;
  float wpx = clamp(truePx, 0.7 * rs, 1.6 * rs);
  float a = pow(1.0 - u, 1.7) * pow(min(truePx / wpx, 1.0), 0.45) * alive * (1.0 - 0.8 * uOpen);
  vec3 hue = mix(vec3(1.0, 0.36, 0.1), vec3(1.0, 0.72, 0.4), pow(1.0 - u, 4.0));
  vCol = hue * (a * uGain * (0.55 + 0.6 * fract(aO3.w * 7.3)));
  float half_ = wpx * 2.4 + 0.75 * rs;
  vEdge = vec2(position.y * half_, wpx);
  gl_Position.z -= 0.0004 * c0.w;
  gl_Position.xy += nrm * vEdge.x * 2.0 / uRes * c0.w;
}`,St=`
precision highp float;
varying vec3 vCol;
varying vec2 vEdge;
void main(){
  float x = abs(vEdge.x) / vEdge.y;
  gl_FragColor = vec4(vCol * (exp(-x * x * 2.2) + 0.07 * exp(-x * 1.1)), 0.0);
}`,Ct=new P,wt=new P,Tt=new P,Et=new P,Dt=new P,Ot=new P,kt=new P(0,1,0),At={fore:0,hind:0,flex:0,env:0},jt=class{constructor(r,a,o,s,c,{count:u=30,segs:f=56}={}){this.plan=c,this.count=u;let p=r.rng(63);this.who=[];let m=new Float32Array(u*4),h=new Float32Array(u*4),g=new Float32Array(u*4);for(let e=0;e<u;e++){let t=.45+2.9*p()**1.7,n=(1.3+1.2*p())/t,r={r:t,e:.06+.22*p(),k:.55+.9*p(),f:p()*6.28,h:-.25+.75*p()*(.5+.2*t),a:.08+.5*p()*p(),g:p()*6.28,rank:(e*.618034+.17)%1,th0:p()*6.28,w:n*(p()<.72?1:-1),len:(1.6+3.4*p())*Math.min(1.6,.6+.5/t),seed:p(),size:3*(.8+.3*p())};this.who.push(r),m.set([r.r,r.e,r.k,r.f],e*4),h.set([r.h,r.a,r.g,r.rank],e*4),g.set([r.th0,r.w,r.len,r.seed],e*4)}this.flock=a.flock(u,{light:s});for(let e=0;e<u;e++)this.flock.look(e,0,0,this.who[e].seed,.3+.5*p());this.sheenGain={value:1};let _=new n(this.flock.wingGeo,rt(r,o,a,new S(1.6,3.5,1.2,1.2),this.more=new S(1.1,1,1,1),this.sheenGain),u);_.instanceMatrix=this.flock.wings.instanceMatrix,_.frustumCulled=!1,_.renderOrder=24;let v=r.track(new d),y=new Float32Array((f+1)*2*3),b=[];for(let e=0;e<=f;e++){let t=(e/f)**1.5;if(y.set([t,-1,0,t,1,0],e*6),e<f){let t=e*2;b.push(t,t+1,t+2,t+1,t+3,t+2)}}v.setAttribute(`position`,new A(y,3)),v.setIndex(b),v.setAttribute(`aO1`,new l(m,4)),v.setAttribute(`aO2`,new l(h,4)),v.setAttribute(`aO3`,new l(g,4)),v.instanceCount=u,v.boundingSphere=new w(new P,1e6),this.uniforms={uLampPos:{value:c.LAMP},uRes:o.uRes,uPpm:o.uPpm,uTime:{value:0},uOpen:{value:0},uGain:{value:1}};let x=r.track(new e({vertexShader:xt,fragmentShader:St,uniforms:this.uniforms,transparent:!0,depthTest:!0,depthWrite:!1,side:2,blending:5,blendSrc:201,blendDst:201}));this.lines=new i(v,x),this.lines.frustumCulled=!1,this.lines.renderOrder=28,this.group=new t,this.group.add(this.flock.group,_,this.lines)}update(e,t,n){let r=this.plan.LAMP;this.uniforms.uTime.value=e,this.uniforms.uOpen.value=t,this.uniforms.uGain.value=n;let i=.85*(1-Math.min(1,t*1.6));for(let n=0;n<this.count;n++){let a=this.who[n],o=a.th0+a.w*e,s=Math.sign(a.w);bt(a,o,t,r,Ct),bt(a,o+s*.02,t,r,wt),Ot.copy(wt).sub(Ct).normalize();let c=1-Math.min(1,Math.max(0,(t*(.7+.9*a.rank)-.55)/.45));Et.copy(Ot).addScaledVector(kt,.45).normalize(),Tt.crossVectors(Et,kt).normalize(),Dt.crossVectors(Tt,Et),wt.copy(r).sub(Ct),wt.addScaledVector(Et,-wt.dot(Et)).normalize();let l=Math.atan2(wt.dot(Tt),wt.dot(Dt))*i;Tt.applyAxisAngle(Et,l),Dt.applyAxisAngle(Et,l),z(e,a.seed,4.6+a.seed,At),this.flock.set(n,Ct,Tt,Et,Dt,a.size*c,At.fore,At.hind,At.flex)}this.flock.commit()}};function Mt(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new T;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=Nt(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=Nt(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function Nt(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new A(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}var Pt=`
varying vec3 vW;
varying vec3 vN;
varying vec3 vC;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vW = wp.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  vC = color;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`,Ft=`
precision highp float;
varying vec3 vW;
varying vec3 vN;
varying vec3 vC;
uniform vec3 uSkyUp;
uniform float uFlame;
${W}
void main(){
  vec3 N = normalize(vN);
  vec3 V = normalize(uCam - vW);
  if (dot(N, V) < 0.0) N = -N;
  // weathered iron and old wood: lit by its own flame from very close, by the sky, and in the morning by the sun
  float n = hash13(floor(vW * 90.0)) * 0.5 + hash13(floor(vW * 31.0)) * 0.5;
  vec3 alb = vC * (0.6 + 0.8 * n);
  vec3 col = alb * uSkyUp * (0.45 + 0.55 * N.y);
  vec3 tl = uLamp.xyz - vW;
  float r2 = dot(tl, tl);
  vec3 L = tl * inversesqrt(r2);
  vec3 E = uLampCol * (uLamp.w * uFlame / (0.02 + r2 * 6.0));
  float ndl = max(dot(N, L), 0.0);
  vec3 H = normalize(L + V);
  col += E * (alb * ndl + pow(max(dot(N, H), 0.0), 24.0) * 0.05 * step(0.0, dot(N, L)));
  col += uSunCol * (alb * max(dot(N, uSunDir), 0.0) + pow(max(dot(N, normalize(uSunDir + V)), 0.0), 24.0) * 0.04);
  col = applyAir(col, -V, length(uCam - vW));
  gl_FragColor = vec4(col, 1.0);
}`,It=`
precision highp float;
varying vec3 vW;
varying vec3 vN;
varying vec3 vC;
uniform vec3 uSkyUp;
uniform float uFlame;
${W}
void main(){
  vec3 N = normalize(vN);
  vec3 V = normalize(uCam - vW);
  float ndv = abs(dot(N, V));
  // smoked a little by the flame; a cold edge from the sky, and the flame's own glow in the thickness of it
  float edge = pow(1.0 - ndv, 3.0);
  vec3 col = skyBase(reflect(-V, N * sign(dot(N, V)))) * (0.4 + 3.0 * edge) + uLampCol * uLamp.w * uFlame * (0.05 + 0.7 * edge);
  gl_FragColor = vec4(col, 0.0);
}`,Lt=`
uniform float uTime;
varying vec2 vQ;
void main(){
  vQ = uv;
  vec3 p = position;
  // it leans and licks, a little
  float k = uv.y * uv.y;
  p.x += k * 0.012 * sin(uTime * 7.3 + 1.0) + k * 0.006 * sin(uTime * 17.0);
  p.z += k * 0.01 * sin(uTime * 5.9 + 2.0);
  p.y *= 1.0 + 0.06 * sin(uTime * 11.0) * uv.y;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`,Rt=`
precision highp float;
uniform vec4 uLamp;
uniform float uFlame;
varying vec2 vQ;
void main(){
  // blue at the wick, white in the body, orange at the tip
  vec3 c = mix(vec3(1.0, 0.86, 0.6), vec3(1.0, 0.5, 0.14), smoothstep(0.35, 1.0, vQ.y));
  c = mix(vec3(0.25, 0.4, 1.0) * 0.35, c, smoothstep(0.0, 0.2, vQ.y));
  gl_FragColor = vec4(c * 38.0 * uLamp.w * uFlame, 1.0);
}`,zt=`
precision highp float;
uniform vec4 uLamp;
uniform float uPpm;
varying vec2 vQ;
varying float vK;
void main(){
  vQ = position.xy * 2.0;
  vec4 vp = viewMatrix * vec4(uLamp.xyz, 1.0);
  // never smaller on screen than a few pixels, and no brighter for being drawn larger
  float r = 0.07;
  float px = r * uPpm / max(-vp.z, 0.1);
  float grow = max(1.0, 3.0 / px);
  vK = 1.0 / (grow * grow);
  vp.xy += position.xy * 2.0 * r * grow * 4.0;
  gl_Position = projectionMatrix * vp;
}`,Bt=`
precision highp float;
uniform vec4 uLamp;
uniform vec3 uLampCol;
uniform float uFlame, uFar;
varying vec2 vQ;
varying float vK;
void main(){
  float r = length(vQ) * 4.0;
  float core = exp(-r * r * 1.2);
  float halo = exp(-r * 1.6) * 0.035 + 0.008 / (1.0 + r * r * 3.0);
  // (the core is only for when the lantern itself is too small to see: close to, the flame does this)
  float a = (core * vK * uFar + halo) * uLamp.w * uFlame;
  if (a < 0.0004) discard;
  gl_FragColor = vec4(uLampCol * a * 26.0 + vec3(1.0, 0.85, 0.6) * core * core * vK * uFar * uLamp.w * 20.0, 0.0);
}`,Vt=(e,t,n)=>Ht(new a(e.map(([e,t])=>new M(e,t)),t),n);function Ht(e,t){let n=e.attributes.position.count,r=new Float32Array(n*3);for(let e=0;e<n;e++)r.set(t,e*3);return e.setAttribute(`color`,new A(r,3)),e.index?e.toNonIndexed():e}function Ut(n,r,o){let{LAMP:c,POST:l}=o,u=[.02,.019,.018],d=[.07,.05,.022],f=[],p=new P(l.x-.02,c.y+.5,l.z+.015),m=new P(l.x-.05,l.y-.3,l.z-.02),h=new P(c.x,c.y+.3,c.z);{let e=new y([m,new P(l.x-.035,l.y+.4,l.z),new P(p.x-.01,p.y-.3,p.z),new P(p.x+.03,p.y+.02,p.z),new P(p.x+.2,p.y+.12,p.z),new P(h.x-.06,p.y+.1,p.z*.5+h.z*.5),new P(h.x+.014,h.y+.07,h.z),new P(h.x,h.y+.005,h.z),new P(h.x-.024,h.y+.014,h.z)]);f.push(Ht(new I(e,72,.0085,7,!1),u))}let g=(e,t=0)=>e.translate(c.x,c.y+t,c.z);f.push(g(Vt([[0,-.175],[.062,-.175],[.068,-.165],[.068,-.115],[.05,-.098],[.028,-.09],[.028,-.07],[.036,-.066],[.036,-.058],[0,-.058]],20,d))),f.push(g(Vt([[0,.118],[.04,.118],[.05,.128],[.05,.14],[.026,.165],[.026,.205],[.04,.212],[.044,.222],[0,.232]],20,u)));for(let e of[-1,1]){let t=new y([new P(e*.06,-.12,0),new P(e*.082,-.05,0),new P(e*.084,.07,0),new P(e*.05,.16,0),new P(e*.03,.2,0)]);f.push(g(Ht(new I(t,16,.007,6,!1),u)));let n=new y([new P(0,-.05,e*.045),new P(0,.03,e*.07),new P(0,.11,e*.045)]);f.push(g(Ht(new I(n,10,.002,4,!1),u)))}{let e=new y([new P(-.05,.16,0),new P(-.06,.24,0),new P(0,.3,0),new P(.06,.24,0),new P(.05,.16,0)]);f.push(g(Ht(new I(e,20,.0028,5,!1),u)))}let _=n.track(Mt(f.map(e=>{let t=new T;for(let n of[`position`,`normal`,`color`])t.setAttribute(n,e.attributes[n]);return t})));for(let e of f)e.dispose();let v={value:1},b={...r.air,uSkyUp:r.uSkyUp,uFlame:v,uPpm:r.uPpm,uFar:{value:1}},x=new i(_,n.track(new e({vertexShader:Pt,fragmentShader:Ft,uniforms:b,vertexColors:!0,side:2})));x.renderOrder=4;let S=n.track(g(Vt([[.03,-.058],[.05,-.03],[.062,.02],[.058,.07],[.042,.105],[.036,.118]],24,[1,1,1]))),C={transparent:!0,depthTest:!0,depthWrite:!1,blending:5,blendSrc:201,blendDst:201},w=new i(S,n.track(new e({vertexShader:Pt,fragmentShader:It,uniforms:b,vertexColors:!0,side:2,...C})));w.renderOrder=22;let E=n.track(new a([[0,0],[.011,.008],[.014,.022],[.009,.042],[.003,.06],[0,.07]].map(([e,t])=>new M(e,t)),10));{let e=E.attributes.uv,t=E.attributes.position;for(let n=0;n<e.count;n++)e.setXY(n,e.getX(n),t.getY(n)/.07)}let D=new i(E,n.track(new e({vertexShader:Lt,fragmentShader:Rt,uniforms:{uTime:r.air.uTime,uLamp:r.air.uLamp,uFlame:v}})));D.position.set(c.x,c.y-.045,c.z),D.renderOrder=5;let O=new i(n.track(new s(1,1)),n.track(new e({vertexShader:zt,fragmentShader:Bt,uniforms:b,...C})));O.renderOrder=23;let k=new t;k.add(x,D,w,O);for(let e of k.children)e.frustumCulled=!1;return{group:k,flame:v,far:b.uFar}}var Wt=new P(0,1,0);function Gt(e,t,n,r,i,{roll:a=0,droop:o=.4,lift:s=.1,ns:c=26,nv:l=8,wave:u=1}={}){let d=t.clone().normalize(),f=n.clone().addScaledVector(d,-n.dot(d)).normalize(),p=new P().crossVectors(d,f),m=new Float32Array((c+1)*(l+1)*3),h=new Float32Array((c+1)*(l+1)*2),g=new Float32Array((c+1)*(l+1)),_=e.clone(),v=new P,y=new P,b=new P,x=new P,S=new P;for(let e=0;e<=c;e++){let t=e/c,n=o*t**1.5-s;v.copy(d).multiplyScalar(Math.cos(n)).addScaledVector(f,-Math.sin(n)),e>0&&_.addScaledVector(v,r/c),y.crossVectors(p,v),b.copy(p).multiplyScalar(Math.cos(a)).addScaledVector(y,Math.sin(a)),x.crossVectors(b,v);let C=Math.max(0,(t-.1)/.9),w=.5*i*Math.sin(Math.PI*C**.82)**.72*(1-.12*C);w=Math.max(w,.011*(1-C));for(let n=0;n<=l;n++){let r=n/l*2-1,i=-.16*w*(1-Math.abs(r))*(1-Math.abs(r))+u*.02*w*r*r*Math.sin(t*23+r*2);S.copy(_).addScaledVector(b,r*w).addScaledVector(x,i);let a=e*(l+1)+n;m.set([S.x,S.y,S.z],a*3),h.set([C,r],a*2),g[a]=w}}let C=[];for(let e=0;e<c;e++)for(let t=0;t<l;t++){let n=e*(l+1)+t,r=n+1,i=n+l+1,a=i+1;C.push(n,i,r,r,i,a)}let w=new T;return w.setAttribute(`position`,new A(m,3)),w.setAttribute(`uv`,new A(h,2)),w.setAttribute(`aHalf`,new A(g,1)),w.setIndex(C),w.computeVertexNormals(),w}function Kt(e,t,n,r,i,a){let o=Math.min(t-1e-4,Math.max(0,(.1+.9*r)*t)),s=Math.min(n-1e-4,Math.max(0,(i+1)/2*n)),c=Math.floor(o),l=Math.floor(s),u=o-c,d=s-l,f=e.attributes.position.array,p=e.attributes.aHalf.array,m=c*(n+1)+l,h=m+1,g=m+n+1,_=g+1,v=[(1-u)*(1-d),(1-u)*d,u*(1-d),u*d];a.set(0,0,0);let y=0;return[m,h,g,_].forEach((e,t)=>{a.x+=f[e*3]*v[t],a.y+=f[e*3+1]*v[t],a.z+=f[e*3+2]*v[t],y+=p[e]*v[t]}),y}var qt=84,Jt=.0062,Yt=e=>.55+.45*(.5+.5*Math.sin(e*12.9898+1.3)),Xt=e=>Jt*Math.min(1,e/.08)*Math.min(1,(1-e)/.06),Zt=`
varying vec3 vW;
varying vec3 vN;
varying vec2 vUv;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vW = wp.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`,Qt=`
precision highp float;
varying vec3 vW;
varying vec3 vN;
varying vec2 vUv;
uniform vec3 uSkyUp;
${W}
void main(){
  vec3 Nu = -normalize(vN);                      // the upper face (the grid is wound so that its own normal points down)
  vec3 V = normalize(uCam - vW);
  float under = step(dot(Nu, V), 0.0);
  vec3 N = mix(Nu, -Nu, under);
  float s = vUv.x, v = vUv.y, av = abs(v);
  if (s <= 0.0) {
    // the stalk
    vec3 c = vec3(0.02, 0.03, 0.014) * (uSkyUp * (0.5 + 0.5 * N.y) + uSunCol * max(dot(N, uSunDir), 0.0));
    gl_FragColor = vec4(applyAir(c, -V, length(uCam - vW)), 1.0);
    return;
  }
  // veins: the midrib, the side veins that leave it and run forward to the margin, and the net between them
  float mid = 1.0 - smoothstep(0.0, 0.035 * (1.2 - s), av);
  float sc = s * 11.0 - av * 1.7 - 0.25 * av * av + 0.5 * step(0.0, v);
  float sidev = 1.0 - smoothstep(0.0, 0.07 + 0.05 * av, abs(fract(sc) - 0.5) * 2.0 * (0.25 + 0.4 * av));
  sidev *= smoothstep(0.02, 0.1, av) * (1.0 - smoothstep(0.8, 0.98, av));
  vec2 cq = vec2(s * 90.0, v * 21.0 + sin(s * 9.0) * 0.7);
  vec2 ci = floor(cq), cf = cq - ci;
  float net = 1e9;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 c = vec2(float(i), float(j));
    vec2 o = c + hash22(ci + c) - cf;
    net = min(net, dot(o, o));
  }
  float cell = hash12(ci + 0.5);
  float netv = smoothstep(0.42, 0.62, sqrt(net));               // the far corners of the cells: where the small veins run
  float vein = max(mid, max(sidev * 0.85, netv * 0.3));
  float len = length(uCam - vW);
  // (a leaf of the shrub that the lens passes within arm's reach of thins out and lets it by, rather than fill the frame)
  if (ign(gl_FragCoord.xy) > smoothstep(0.45, 1.25, len)) discard;
  // the upper face is dark and waxy; the underside pale, matt, and its veins stand out of it
  vec3 albU = vec3(0.013, 0.036, 0.012) * (0.92 + 0.16 * cell);
  vec3 albD = mix(vec3(0.034, 0.055, 0.036) * (0.92 + 0.16 * cell), vec3(0.075, 0.1, 0.066), vein);
  vec3 alb = mix(albU, albD, under);
  // (what faces down is lit by what the ground and the low sky give back)
  vec3 col = alb * uSkyUp * mix(0.6, 1.0, 0.5 + 0.5 * N.y);
  vec3 tl = uLamp.xyz - vW;
  float r2 = dot(tl, tl);
  vec3 Ll = tl * inversesqrt(r2);
  vec3 El = uLampCol * (uLamp.w / (1.0 + r2 * 0.3));
  // light on the face that is seen, and light that comes through from the other: green, with the veins dark in it
  vec3 thru = vec3(0.05, 0.19, 0.04) * (1.0 - 0.75 * vein) * (0.9 + 0.2 * cell);
  col += El * 3.0 * (alb * max(dot(N, Ll), 0.0) + thru * 0.12 * max(dot(-N, Ll), 0.0));
  col += uSunCol * (alb * max(dot(N, uSunDir), 0.0) + thru * 0.16 * max(dot(-N, uSunDir), 0.0));
  // (the sky comes through it too: by morning the underside of a leaf is the colour of the leaf)
  col += uSkyUp * thru * 0.3 * under;
  float gloss = pow(1.0 - max(dot(N, V), 0.0), 4.0) * (1.0 - under) * (0.3 + 0.7 * (1.0 - vein));
  col += skyBase(reflect(-V, N)) * gloss * 0.6;
  gl_FragColor = vec4(applyAir(col, -V, len), 1.0);
}`,$t=`
attribute float aHalf;
varying vec3 vW;
varying vec3 vN;
varying vec2 vUv;
varying float vHalf;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vW = wp.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  vUv = uv;
  vHalf = aHalf;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`,en=`
precision highp float;
varying vec3 vW;
varying vec3 vN;
varying vec2 vUv;
varying float vHalf;
uniform vec3 uSkyUp;
uniform vec3 uAxis;          // the way it grows
uniform vec4 uGrip;          // where the butterfly holds on (xyz), the length of the blade (m)
${W}
float vn2(vec2 p){
  vec2 i = floor(p), f = p - i;
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main(){
  float s = vUv.x, v = vUv.y, av = abs(v);
  vec3 Nu = -normalize(vN);                      // the upper face (the grid is wound so that its own normal points down)
  vec3 V = normalize(uCam - vW);
  float dist = length(uCam - vW);
  float under = step(dot(Nu, V), 0.0);
  vec3 N = mix(Nu, -Nu, under);
  if (s <= 0.0) {
    vec3 c = vec3(0.02, 0.03, 0.014) * (uSkyUp * (0.5 + 0.5 * N.y) + uSunCol * max(dot(N, uSunDir), 0.0));
    gl_FragColor = vec4(applyAir(c, -V, dist), 1.0);
    return;
  }
  float blade = uGrip.w;
  float along = s * blade;                       // metres from the foot of the blade
  float across = v * vHalf;                      // metres from the midrib
  float aacr = abs(across);

  // ---- the margin: teeth
  float tt = s * ${qt}.0;
  float ti = floor(tt), tf = tt - ti;
  float tooth = tf < 0.8 ? tf / 0.8 : (1.0 - tf) / 0.2;
  float notch = ${Jt} * min(1.0, s / 0.08) * min(1.0, (1.0 - s) / 0.06);
  float hgt = notch * (0.55 + 0.45 * (0.5 + 0.5 * sin(ti * 12.9898 + 1.3)));
  float dM = vHalf - notch + hgt * pow(tooth, 1.35) - aacr;       // metres inside the margin
  float cover = clamp(dM / max(fwidth(dM), 1e-6) + 0.5, 0.0, 1.0);
  if (cover < 0.004) discard;

  // ---- the veins, each as a distance in metres
  float px = fwidth(along) + fwidth(across) + 1e-6;                // metres a pixel covers
  float wm = mix(0.0052, 0.0011, s);
  float mid = 1.0 - smoothstep(wm * 0.55, wm, aacr);
  float midSh = 1.0 - smoothstep(wm, wm * 3.5, aacr);
  // side veins: they leave the midrib at an angle and bend forward as they near the margin
  float sc = s * 13.0 - av * 1.45 - 0.35 * av * av + 0.5 * step(0.0, v);
  float gs = length(vec2(13.0 / blade, (1.45 + 0.7 * av) / max(vHalf, 1e-3)));
  float d1 = abs(fract(sc) - 0.5) / gs;
  float w1 = mix(0.0015, 0.00045, av);
  float sec = (1.0 - smoothstep(w1 * 0.55, w1 + px * 0.7, d1)) * smoothstep(0.0, 0.03, av);
  float secSh = 1.0 - smoothstep(w1, w1 * 4.5, d1);
  // rungs between one side vein and the next
  float cid = floor(sc - 0.5), fc = fract(sc - 0.5);
  float tc = aacr / 0.0115 + 0.9 * fc + 6.0 * hash11(cid * 3.7 + 1.0 + step(0.0, v) * 17.0);
  float d2 = abs(fract(tc) - 0.5) * 0.0115;
  float ter = (1.0 - smoothstep(0.00022, 0.00042 + px * 0.7, d2)) * (1.0 - smoothstep(0.0, 0.12, px / 0.0115));
  // the net: small cells, each closed by the finest veins
  vec2 cq = vec2(along, across) / 0.0038;
  vec2 ci = floor(cq), cf = cq - ci;
  float f1 = 1e9, f2 = 1e9, cell = 0.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 c = vec2(float(i), float(j));
    vec2 o = c + hash22(ci + c) - cf;
    float d = dot(o, o);
    if (d < f1) { f2 = f1; f1 = d; cell = hash12(ci + c + 0.5); } else if (d < f2) f2 = d;
  }
  float netK = 1.0 - smoothstep(0.12, 0.4, px / 0.0038);
  float net = (1.0 - smoothstep(0.02, 0.16, sqrt(f2) - sqrt(f1))) * netK;
  float vein = max(max(mid, sec * 0.92), max(ter * 0.7, net * 0.42));
  float rib = max(mid, max(sec * 0.85, ter * 0.4));               // what stands out of the underside

  // ---- the two faces
  vec3 albU = vec3(0.013, 0.036, 0.012) * (0.92 + 0.16 * cell);
  vec3 albD = mix(vec3(0.03, 0.05, 0.034) * (0.94 + 0.12 * cell), vec3(0.085, 0.108, 0.072), rib);
  vec3 alb = mix(albU, albD, under);
  vec3 col = alb * uSkyUp * mix(0.55, 1.0, 0.5 + 0.5 * N.y);
  vec3 tl = uLamp.xyz - vW;
  float r2 = dot(tl, tl);
  vec3 Ll = tl * inversesqrt(r2);
  vec3 El = uLampCol * (uLamp.w / (1.0 + r2 * 0.3));
  // how much of what falls on one face comes out of the other: least through a vein, most through the thin blade
  // and the thinner margin
  float thick = clamp(vein + 0.45 * midSh + 0.22 * secSh, 0.0, 1.0);
  vec3 T = mix(vec3(0.19, 0.35, 0.045), vec3(0.03, 0.1, 0.014), thick) * (0.9 + 0.2 * cell);
  T *= 1.0 + 0.55 * (1.0 - smoothstep(0.0, 0.006, dM));
  col += El * 3.0 * (alb * max(dot(N, Ll), 0.0) + T * 0.1 * max(dot(-N, Ll), 0.0));
  col += uSunCol * alb * max(dot(N, uSunDir), 0.0);
  if (under > 0.5) {
    // the morning on the upper face, seen through it: not evenly — other leaves stand between this one and the sun,
    // and the low light reaches it in patches, more of them toward the side the sun is on
    vec2 dq = vec2(dot(vW - uGrip.xyz, uAxis), across);
    float dap = 0.6 * vn2(dq * vec2(4.6, 11.0) + 3.7) + 0.4 * vn2(dq * vec2(11.0, 23.0) + 9.1);
    float sunny = smoothstep(0.34, 0.64, dap + 0.6 * smoothstep(-0.25, 0.6, dq.x) - 0.42);
    vec3 warm = mix(uSunCol, vec3(dot(uSunCol, vec3(0.4))), 0.35);
    col += (warm * (0.012 + 0.27 * sunny) + uSkyUp * 0.07) * T;
    // the ribs stand out of the underside and take the cool light from below along one flank
    col += uSkyUp * 0.012 * rib * (0.5 + 0.5 * N.y + 0.6);
  } else {
    float gloss = pow(1.0 - max(dot(N, V), 0.0), 4.0) * (0.3 + 0.7 * (1.0 - vein));
    col += skyBase(reflect(-V, N)) * gloss * 0.6;
  }
  gl_FragColor = vec4(applyAir(col, -V, dist), cover);
}`,tn=`
varying vec3 vW;
varying vec3 vN;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vW = wp.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`,nn=`
precision highp float;
varying vec3 vW;
varying vec3 vN;
uniform vec3 uSkyUp;
${W}
void main(){
  vec3 N = normalize(vN);
  vec3 V = normalize(uCam - vW);
  vec3 alb = vec3(0.028, 0.03, 0.02) * (0.6 + 0.8 * hash13(floor(vW * vec3(140.0, 30.0, 140.0))));
  vec3 tl = uLamp.xyz - vW;
  float r2 = dot(tl, tl);
  vec3 col = alb * (uSkyUp * (0.45 + 0.55 * N.y) + uLampCol * (uLamp.w * 3.0 / (1.0 + r2 * 0.3)) * max(dot(N, tl * inversesqrt(r2)), 0.0) + uSunCol * max(dot(N, uSunDir), 0.0));
  gl_FragColor = vec4(applyAir(col, -V, length(uCam - vW)), 1.0);
}`,rn=`
uniform vec3 uTop;          // where it is tied
uniform vec3 uAcross;       // the frame's "right"
uniform float uLen, uSwayT;
vec3 strandAt(float depth){
  float q = depth / uLen;
  float sw = q * q * (0.006 * sin(uSwayT * 0.62 + 1.0) + 0.002 * sin(uSwayT * 1.7 + q * 3.0));
  return uTop - vec3(0.0, depth, 0.0) + uAcross * sw + vec3(-uAcross.z, 0.0, uAcross.x) * (sw * 0.6);
}`,an=`
precision highp float;
uniform vec2 uRes;
uniform float uPpm;
varying vec3 vW;
varying float vX;
varying float vD;
varying float vK;
${rn}
void main(){
  vec3 P = strandAt(position.y * uLen);
  vW = P; vD = position.y * uLen;
  vec4 v0 = viewMatrix * vec4(P, 1.0);
  vec4 c0 = projectionMatrix * v0;
  // silk a fiftieth of a millimetre thick, magnified like everything here; never thinner on screen than a line
  float truePx = 0.00035 * uPpm / max(-v0.z, 0.05);
  float wpx = max(truePx, max(0.55, 0.7 * uRes.y / 1080.0));
  vK = min(truePx / wpx, 1.0);
  vX = position.x;
  gl_Position = c0;
  gl_Position.x += position.x * (wpx * 1.6) * 2.0 / uRes.x * c0.w;
}`,on=`
precision highp float;
varying vec3 vW;
varying float vX;
varying float vD;
varying float vK;
uniform vec3 uSkyUp;
${W}
void main(){
  vec3 V = normalize(uCam - vW);
  float a = (1.0 - smoothstep(0.35, 1.0, abs(vX))) * mix(0.35, 1.0, vK);
  // a fibre lights up along its whole length when the light, the eye and the fibre agree (and at sunrise, with the
  // sun low and the strand hanging plumb, they do): the highlight of a cylinder is a line
  vec3 H = normalize(uSunDir + V);
  float line = pow(1.0 - H.y * H.y, 30.0);
  float fwd = 0.25 + 2.2 * pow(max(dot(-V, uSunDir), 0.0), 3.0);
  // (it is two fibres laid together, with a twist: brighter and dimmer along its length)
  float tw = 0.6 + 0.4 * sin(vD * 310.0) * sin(vD * 73.0 + 1.0);
  vec3 col = uSunCol * line * fwd * tw * 1.6 + uSkyUp * 0.55 + uLampCol * (uLamp.w * 0.5 / (1.0 + dot(uLamp.xyz - vW, uLamp.xyz - vW) * 0.3));
  if (a < 0.3) discard;
  gl_FragColor = vec4(col * a, a);
}`,sn=`
precision highp float;
attribute vec4 aB;           // how far down the strand (m), radius (m), seed, 1 = a large bead
uniform vec2 uRes;
uniform float uPpm, uShift, uHot, uBig;
varying vec2 vQ;
varying vec3 vC;             // the bead's centre
varying vec4 vI;             // radius, seed, how much it is the one that has the sun in it, coverage
${rn}
void main(){
  float depth = aB.x + uShift;
  vec3 C = strandAt(depth);
  float hot = aB.w * exp(-pow((depth - uHot) / 0.01, 2.0));
  // (toward sunrise the dew is at its heaviest: the large beads swell, the one with the sun in it most of all)
  float r = aB.y * (1.0 + 0.45 * hot) * mix(1.0, 1.0 + (uBig - 1.0) * (0.45 + 0.55 * hot), aB.w);
  // a bead hangs a little below the thread it is on
  C.y -= r * 0.18;
  vec4 vp = viewMatrix * vec4(C, 1.0);
  float px = r * uPpm / max(-vp.z, 0.05);
  float grow = max(1.0, 1.1 / px);
  vQ = position.xy * 2.0;
  vC = C;
  vI = vec4(r, aB.z, hot, 1.0 / (grow * grow));
  vp.xy += position.xy * 2.0 * r * grow * 1.06;
  // (no large bead just under the tie: that is where the butterfly's abdomen is)
  gl_Position = depth > uLen || depth < mix(0.004, 0.06, aB.w) ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * vp;
}`,cn=`
precision highp float;
attribute vec4 aC;           // where it hangs (xyz), radius (m)
attribute float aSeed;
uniform vec2 uRes;
uniform float uPpm, uSwayT;
varying vec2 vQ;
varying vec3 vC;
varying vec4 vI;
void main(){
  float r = aC.w * (1.0 + 0.04 * sin(uSwayT * 0.7 + aSeed * 40.0));
  vec3 C = aC.xyz - vec3(0.0, r * 0.82, 0.0);
  vec4 vp = viewMatrix * vec4(C, 1.0);
  float px = r * uPpm / max(-vp.z, 0.05);
  float grow = max(1.0, 1.1 / px);
  vQ = position.xy * 2.0;
  vC = C;
  vI = vec4(r, aSeed, 0.0, 1.0 / (grow * grow));
  vp.xy += position.xy * 2.0 * r * grow * 1.06;
  gl_Position = projectionMatrix * vp;
}`,ln=`
precision highp float;
varying vec2 vQ;
varying vec3 vC;
varying vec4 vI;
uniform vec3 uCamR, uCamU, uCamB, uSkyUp;
uniform vec3 uLeafDir;       // the way to the leaf over it
${W}
// everything a bead can see from where it hangs
vec3 scene(vec3 d, float hot){
  // (a bead is not a camera: the sky it holds is paler than the sky)
  vec3 sky = skyBase(vec3(d.x, abs(d.y), d.z));
  sky = mix(sky, vec3(dot(sky, vec3(0.3, 0.5, 0.2))), 0.4);
  vec3 c = sky;
  float az = atan(d.z, d.x);
  // below the horizon: the bay giving the sky back, brightest far out; nearer, the dark ground of the headland
  if (d.y < 0.0) {
    vec3 sea = sky * (0.22 + 0.62 * exp(d.y * 9.0)) + uSunCol * 0.02;
    vec3 ground = uSkyUp * vec3(0.035, 0.05, 0.036) + uSunCol * 0.006;
    c = mix(ground, sea, smoothstep(-0.34 - 0.08 * sin(az * 2.0 + 0.5), -0.1, d.y));
  }
  // the land across the bay: dark hills standing on the horizon, the highest of them where it came down in the night
  float hills = 0.04 + 0.034 * sin(az * 2.3 + 1.0) + 0.018 * sin(az * 7.0) + 0.008 * sin(az * 19.0 + 2.0);
  c = mix(c, uSkyUp * vec3(0.03, 0.045, 0.045), smoothstep(hills + 0.01, hills - 0.01, d.y) * step(0.0, d.y) * 0.94);
  // the leaf it hangs from fills the sky straight overhead
  c = mix(c, uSkyUp * vec3(0.05, 0.11, 0.035), smoothstep(0.55, 0.8, dot(d, uLeafDir)));
  // the sun (and the lamp, still lit, a long way down the list)
  float sd = max(dot(d, normalize(uSunDir)), 0.0);
  c += uSunCol * (pow(sd, 2600.0) * 140.0 + pow(sd, 240.0) * 4.0 + pow(sd, 24.0) * 0.25) * (1.0 + 5.0 * hot);
  float ld = max(dot(d, normalize(uLamp.xyz - vC)), 0.0);
  c += uLampCol * uLamp.w * pow(ld, 1800.0) * 6.0;
  return c;
}
void main(){
  vec2 q = vQ * 1.06;
  float rr = dot(q, q);
  if (rr > 1.0) discard;
  float z = sqrt(1.0 - rr);
  vec3 n = normalize(uCamR * q.x + uCamU * q.y + uCamB * z);
  vec3 I = normalize(vC + (uCamR * q.x + uCamU * q.y) * vI.x - uCam);
  // through the ball: in at n, across the chord, out the far side — which turns the picture over
  vec3 t1 = refract(I, n, 0.7502);
  vec3 p2 = n + t1 * (-2.0 * dot(t1, n));
  vec3 t2 = refract(t1, -p2, 1.333);
  if (dot(t2, t2) < 0.5) t2 = reflect(t1, -p2);
  float F = 0.02 + 0.98 * pow(1.0 - max(dot(n, -I), 0.0), 5.0);
  vec3 col = scene(t2, vI.z) * (1.0 - F) * 0.94 + scene(reflect(I, n), 0.0) * F;
  // the thread it is on, seen through it: a dark line the lens makes of the far side of the strand
  col *= 1.0 - 0.25 * (1.0 - smoothstep(0.0, 0.07, abs(q.x))) * (1.0 - rr);
  // what the ball gathers of the sun it throws on its own far wall: a bright crescent on the side away from the sun
  vec3 sv = normalize(uSunDir);
  vec2 s2 = normalize(vec2(dot(sv, uCamR), dot(sv, uCamU)) + 1e-5);
  float cres = smoothstep(0.35, 0.9, dot(q, -s2)) * smoothstep(0.25, 0.8, rr) * (1.0 - smoothstep(0.86, 0.99, rr));
  col += uSunCol * cres * (0.35 + 1.8 * vI.z);
  float edge = 1.0 - smoothstep(0.9, 1.0, rr);
  gl_FragColor = vec4(col * edge * vI.w, edge);
}`;function un(n,r,a){let{GRIP:o,VIEW:s,RIGHT:c,PLANT:u}=a,f=n.rng(88),p=new t,m=[],h={len:1.55,wid:.34,o:{roll:.5,droop:.38,lift:.13,ns:96,nv:20}},g=c.clone(),_=n.track(Gt(new P,g,Wt,h.len,h.wid,h.o)),v=(e,t,n=new P)=>(n.h=Kt(_,h.o.ns,h.o.nv,e,t,n),n),b=o.clone().sub(v(.5,-.955));_.translate(b.x,b.y,b.z);let x=(e,t=new P)=>{let n=(e+.8)/qt;return v(n,-1,t),v(n,-(1-Xt(n)*(1-Yt(e))/t.h),t)},C=Math.round(.54*qt-.8),E=x(C);a.STRAND.copy(E);let D=new P(u.x,u.y-.1,u.z),O=[],k=[],j=(e,t)=>{let n=new y(e);k.push(new I(n,14,t,6,!1)),O.push(n)},M=(e,t,n)=>new P(D.x+c.x*e+s.x*n,D.y+t,D.z+c.z*e+s.z*n);j([D.clone(),M(.03,.55,.02),M(.1,1.05,.06),b.clone().addScaledVector(c,-.02)],.016),j([D.clone(),M(-.12,.5,.1),M(-.3,1,.3),M(-.42,1.5,.42)],.014),j([D.clone(),M(-.1,.45,-.12),M(-.34,.85,-.3),M(-.6,1.2,-.4)],.013),j([D.clone(),M(.02,.6,.2),M(-.05,1.1,.5),M(-.1,1.75,.62)],.012);let N=n.quality.level>0?17:11,F=new P;for(let e=0;e<N;e++){let t=O[e%O.length],n=.35+.65*f(),r=t.getPoint(n),i=f()*Math.PI*2,a=new P(Math.cos(i),.25+.5*f(),Math.sin(i)).normalize(),s=.7+.75*f();F.copy(r).addScaledVector(a,s*.6).sub(o),F.dot(c)>-.55-.3*s||m.push(Gt(r,a,Wt,s,s*(.3+.12*f()),{roll:(f()-.5)*.9,droop:.5+.9*f(),lift:.1,ns:16,nv:6}))}let L=n.track(Mt(m));for(let e of m)e.dispose();let R={...r.air,uSkyUp:r.uSkyUp},ee=new i(L,n.track(new e({vertexShader:Zt,fragmentShader:Qt,uniforms:R,side:2}))),te=new i(_,n.track(new e({vertexShader:$t,fragmentShader:en,uniforms:{...R,uAxis:{value:g.clone()},uGrip:{value:new S(o.x,o.y,o.z,h.len*.9)}},side:2,transparent:!0,depthWrite:!0})));te.renderOrder=6;let ne=n.track(Mt(k.map(e=>{let t=new T;return t.setAttribute(`position`,e.attributes.position),t.setAttribute(`normal`,e.attributes.normal),t.setIndex(e.index),t})));for(let e of k)e.dispose();let re=new i(ne,n.track(new e({vertexShader:tn,fragmentShader:nn,uniforms:R})));ee.renderOrder=re.renderOrder=6;let z=Math.max(.6,E.y-u.y-.05),ie=new Float32Array(294),B=[];for(let e=0;e<=48;e++)if(ie.set([-1,e/48,0,1,e/48,0],e*6),e<48){let t=e*2;B.push(t,t+1,t+2,t+1,t+3,t+2)}let V=n.track(new T);V.setAttribute(`position`,new A(ie,3)),V.setIndex(B);let H={...R,uRes:r.uRes,uPpm:r.uPpm,uCamR:r.uCamR,uCamU:r.uCamU,uCamB:r.uCamB,uTop:{value:E.clone()},uAcross:{value:c.clone()},uLen:{value:z},uSwayT:{value:0},uShift:{value:0},uHot:{value:.2},uBig:{value:1},uLeafDir:{value:new P(0,1,0)}},U=new i(V,n.track(new e({vertexShader:an,fragmentShader:on,uniforms:H,transparent:!0,depthWrite:!0,side:2,blending:5,blendSrc:201,blendDst:205})));U.renderOrder=26;let W=[],ae=[],G=.022;for(;G<z+.06;){let e=.008+.005*f()*f();W.push(G,e,f(),1),ae.push(G);let t=e*(7.5+3.5*f()),n=f()<.3?2:1;for(let e=0;e<n;e++)W.push(G+t*((e+1)/(n+1)+.08*(f()-.5)),.0012+.0011*f(),f(),0);G+=t}let K=n.track(new d);K.setAttribute(`position`,new A(new Float32Array([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0]),3)),K.setIndex([0,1,2,0,2,3]),K.setAttribute(`aB`,new l(new Float32Array(W),4)),K.instanceCount=W.length/4,K.boundingSphere=new w(new P,1e6);let oe=new i(K,n.track(new e({vertexShader:sn,fragmentShader:ln,uniforms:H,transparent:!0,depthWrite:!0,blending:5,blendSrc:201,blendDst:205})));oe.renderOrder=27;let se=[],ce=[],le=new P;for(let e=5;e<80;e++){if(e===C||f()<.24)continue;x(e,le);let t=f();se.push(le.x,le.y,le.z,.0016+.0022*f()+(t>.86?.0026:0)),ce.push(f())}let q=n.track(new d);q.setAttribute(`position`,K.attributes.position),q.setIndex(K.index),q.setAttribute(`aC`,new l(new Float32Array(se),4)),q.setAttribute(`aSeed`,new l(new Float32Array(ce),1)),q.instanceCount=ce.length,q.boundingSphere=new w(new P,1e6);let ue=new i(q,n.track(new e({vertexShader:cn,fragmentShader:ln,uniforms:H,transparent:!0,depthWrite:!0,blending:5,blendSrc:201,blendDst:205})));ue.renderOrder=27,p.add(ee,te,re,U,oe,ue);for(let e of p.children)e.frustumCulled=!1;return{group:p,tie:E,length:z,big:H.uBig,aim(e,t,n){H.uSwayT.value=n;let r=E.distanceTo(e.position),i=e.getWorldDirection(F),a=Math.max(.1,(E.x-e.position.x)*i.x+(E.z-e.position.z)*i.z)/Math.max(.001,Math.hypot(i.x,i.z)),o=Math.tan(e.fov*Math.PI/360),s=Math.asin(i.y),c=e.position.y+a*Math.tan(s+Math.atan(t*o)),l=E.y-c,u=ae[0];for(let e of ae)Math.abs(e-l)<Math.abs(u-l)&&(u=e);return H.uShift.value=Math.max(-.04,Math.min(.04,l-u)),H.uHot.value=l,r}}}var dn=`
precision highp float;
attribute vec4 aI;        // tuft: x, z, seed, size
attribute vec4 aV;        // blade: which way it leans (rad), how far up it this vertex is, side, random
uniform sampler2D tGrain;
uniform float uReach, uPpm, uWin;
uniform vec3 uCentre;
varying vec3 vW;
varying vec3 vN;
varying vec3 vK;          // how far up the blade, the blade's random, fade
${H}
${W}
void main(){
  float t = aV.y;
  float rb = fract(aV.w * 7.13 + aI.z * 3.7);
  float a = aV.x + aI.z * 6.2832;
  vec2 dir = vec2(cos(a), sin(a));
  // the tufts are laid out once over one square of ground, and the square is wrapped round wherever the lens is looking
  vec2 tuft = uCentre.xz + mod(aI.xy - uCentre.xz + 0.5 * uWin, uWin) - 0.5 * uWin;
  vec2 xz = tuft + dir * (0.006 + 0.02 * rb);
  vec4 L = land(xz);
  // the same patches of turf the ground is painted with
  float gA = texture2D(tGrain, xz * 0.11 + 0.3).z, gB = texture2D(tGrain, xz * 0.47).z;
  float slope = length(L.yz);
  float rock = smoothstep(0.75, 1.2, slope + (gB - 0.5) * 0.7);
  float turf = (1.0 - rock) * smoothstep(0.22, 0.4, gA + (gB - 0.5) * 0.4);
  float dist = length(vec3(xz.x, L.x, xz.y) - uCam);
  float fade = (1.0 - smoothstep(uReach * 0.62, uReach, length(tuft - uCentre.xz))) * step(WATER + 0.12, L.x);
  float hgt = (0.04 + 0.09 * rb + 0.14 * step(0.95, rb)) * aI.w * (0.3 + 0.7 * turf) * fade * step(0.12, turf);
  float lean = 0.25 + 0.6 * fract(rb * 5.3);
  // the air is never quite still
  float w = 0.012 * sin(uTime * 1.3 + xz.x * 1.7 + xz.y * 1.1) + 0.006 * sin(uTime * 2.9 + xz.x * 4.1);
  vec2 bend = dir * (lean * t * t) + vec2(w, w * 0.6) * t * t * 6.0;
  vec3 P = vec3(xz.x, L.x, xz.y) + vec3(bend.x * hgt, hgt * t * (1.0 - 0.25 * lean * t), bend.y * hgt);
  vec2 across = vec2(-dir.y, dir.x);
  float wid = (0.0022 + 0.0022 * rb) * aI.w * (1.0 - t * 0.85);
  // (never thinner on screen than most of a pixel: it goes fainter instead)
  float px = wid * uPpm / max(dist, 0.1);
  float grow = max(1.0, 0.55 / max(px, 1e-4));
  P.xz += across * aV.z * wid * grow;
  vW = P;
  vec3 tan_ = normalize(vec3(bend.x * 2.0 * 1.0, 1.0, bend.y * 2.0));
  vN = normalize(cross(vec3(across.x, 0.0, across.y), tan_));
  vK = vec3(t, rb, min(1.0, 1.0 / grow) * step(0.001, hgt));
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}`,fn=`
precision highp float;
varying vec3 vW;
varying vec3 vN;
varying vec3 vK;
uniform vec3 uSkyUp, uKeyDir, uKeyCol;
${W}
void main(){
  if (vK.z < 0.02) discard;
  vec3 V = normalize(uCam - vW);
  vec3 N = normalize(vN);
  if (dot(N, V) < 0.0) N = -N;
  float t = vK.x;
  // dark where the blades stand close together at the root, paler and drier toward the tip
  vec3 alb = mix(vec3(0.022, 0.04, 0.027), vec3(0.06, 0.09, 0.055), t) * (0.65 + 0.7 * vK.y);
  float occ = 0.22 + 0.78 * t;
  vec3 col = alb * uSkyUp * (0.5 + 0.5 * N.y) * occ;
  col += alb * uKeyCol * (0.25 + 0.75 * abs(dot(N, uKeyDir))) * occ;
  col += uKeyCol * pow(max(dot(N, normalize(uKeyDir + V)), 0.0), 16.0) * 0.25 * t;
  vec3 tl = uLamp.xyz - vW;
  float r2 = dot(tl, tl);
  vec3 Ld = tl * inversesqrt(r2);
  vec3 E = uLampCol * (uLamp.w * 5.0 / (1.0 + r2 * 0.3)) * occ;
  // a blade is thin: lit on one face, it glows on the other
  col += E * alb * (max(dot(N, Ld), 0.0) + 0.7 * max(dot(-N, Ld), 0.0) * vec3(0.8, 1.0, 0.45));
  col += E * pow(max(dot(N, normalize(Ld + V)), 0.0), 30.0) * 0.03 * t;
  col += uSunCol * occ * (alb * (max(dot(N, uSunDir), 0.0) + 0.9 * max(dot(-N, uSunDir), 0.0) * vec3(0.8, 1.0, 0.4)) + pow(max(dot(N, normalize(uSunDir + V)), 0.0), 30.0) * 0.05 * t);
  col = applyAir(col, -V, length(uCam - vW));
  gl_FragColor = vec4(col, 1.0);
}`;async function pn(t,n,r,{tufts:a=3e4,blades:o=3,win:s=12}={}){let c=t.rng(57),u=new Float32Array(a*4);for(let e=0;e<a;e++)u.set([c()*s,c()*s,c(),.75+.6*c()],e*4),e%12e3==11999&&await t.yield();let f=a,p=[],m=[];for(let e=0;e<o;e++){let t=e/o*6.2832+.7*e,n=e*.618034%1,r=p.length/4;for(let e=0;e<4;e++){let r=e/3;e<3?p.push(t,r,-1,n,t,r,1,n):p.push(t,r,0,n)}for(let e=0;e<2;e++){let t=r+e*2;m.push(t,t+1,t+2,t+1,t+3,t+2)}let i=r+4;m.push(i,i+1,i+2)}let h=t.track(new d);h.setAttribute(`aV`,new A(new Float32Array(p),4)),h.setIndex(m),h.setAttribute(`aI`,new l(u.subarray(0,f*4),4)),h.instanceCount=f,h.boundingSphere=new w(new P,1e6);let g=t.track(new e({vertexShader:dn,fragmentShader:fn,uniforms:{...n.land,...n.air,tGrain:{value:r},uSkyUp:n.uSkyUp,uKeyDir:n.uKeyDir,uKeyCol:n.uKeyCol,uPpm:n.uPpm,uReach:{value:s*.5},uWin:{value:s},uCentre:{value:new P}},side:2})),_=new i(h,g);return _.frustumCulled=!1,_.renderOrder=3,_.centre=g.uniforms.uCentre.value,_.reach=s*.5,_}function mn(e,t){let n=e.noise({color:`brown`,gain:.028,type:`lowpass`,freq:210,q:.5,attack:5,lfoRate:.045,lfoDepth:.5,pan:-.25}),r=e.noise({color:`pink`,gain:.005,type:`bandpass`,freq:520,q:.6,attack:7,lfoRate:.031,lfoDepth:.6,pan:.3}),i=e.drone({freqs:[F(26),F(33)],type:`sine`,gain:.04,detune:5,attack:8,filter:240,lfoRate:.05,lfoDepth:.3}),a=e.drone({freqs:[F(38),F(45),F(50)],type:`triangle`,gain:1e-4,detune:7,attack:10,filter:320,lfoRate:.07,lfoDepth:0,pan:.1}),o=e.noise({color:`white`,gain:1e-4,type:`bandpass`,freq:3600,q:1.4,attack:3,lfoRate:5.3,lfoDepth:.5,pan:-.1}),s=e.drone({freqs:[F(69),F(76)],type:`sine`,gain:1e-4,detune:4,attack:12,filter:1800,lfoRate:.04,lfoDepth:.2,pan:.2});return{update(c){let l=c.progress,u=t.plan?t.plan.LAMP:null,d=u&&t.hero?1/(1+t.hero.position.distanceToSquared(u)*.06):0,f=Y(we,l),p=Y(Oe,l);e.ramp(a.gain.gain,.001+.032*d*(1-.6*f),1.5),e.ramp(a.filter.frequency,260+520*d,1.5),e.ramp(o.gain.gain,1e-4+.006*d*d*(1-p),1),e.ramp(s.gain.gain,1e-4+.012*f*f,2),e.ramp(i.filter.frequency,220+160*C(.1,.5,l),1.5),e.ramp(n.gain.gain,.028-.01*d,1.5),e.ramp(r.gain.gain,.005+.004*f,1.5)}}}var hn={duration:96,scroll:8600,hint:`Point at the ground`,captions:[{from:.04,to:.12,text:`I do not choose where to go. I feel which side is better and lean that way.`},{from:.365,to:.435,text:`The brightest thing is up. I keep it on my back. That has always kept me level.`},{from:.585,to:.655,text:`I am doing everything right.`},{from:.8,to:.87,text:`It was not the sun.`}]},gn=[1,.5,.17],_n=[.2,.31,.53],vn=new P,yn=new P,bn=class{constructor(e){this.ctx=e,this.dof={focus:4,aperture:0,maxBlur:10},this.post={dof:null,bloom:{strength:.58,radius:.84,threshold:1,knee:.8},exposure:1.1,contrast:1.06,saturation:1.04,temperature:-.05,tint:0,lift:[0,.002,.006],gamma:[1,1,1],gain:[1,1,1],vignette:.34,grain:.04,ca:.001},this.camera=new r(26,e.size.aspect,.08,2600),this.debugTop=0,this.probe=0}async init(){let{ctx:e}=this,t=e.quality.level;this.sceneRT=e.createTarget({depth:!0}),this.land=new fe(e),await this.land.bake(),await e.yield();let n=this.plan=Xe(this.land),r=this.env={uCam:{value:new P},uFog:{value:new S(.02,3,2,9e-4)},uLamp:{value:new S(n.LAMP.x,n.LAMP.y,n.LAMP.z,1)},uLampCol:{value:new L(...gn)},uHalo:{value:.0035},uSunDir:{value:new P(Ee.x,-.2,Ee.y).normalize()},uSunCol:{value:new L(0,0,0)},uDawn:{value:0},uTime:{value:0}};this.terrain=new _e(e,this.land,r),await e.yield();let i=this.terrain.uniforms,a=this.U={land:this.land.uniforms,air:r,uLamp:r.uLamp,uLampCol:r.uLampCol,uSunDir:r.uSunDir,uSunCol:r.uSunCol,uSkyUp:i.uSkyUp,uKeyDir:i.uKeyDir,uKeyCol:i.uKeyCol,uRes:{value:new M(1920,1080)},uPpm:{value:1e3},uCamR:{value:new P},uCamU:{value:new P},uCamB:{value:new P}};this.sky=new j(ye,{...this.land.uniforms,...r,uInvVP:{value:new g},uPixelAngle:i.uPixelAngle,uSkyUp:i.uSkyUp,uSunDisc:{value:0}},{vertexShader:ve,depthTest:!0,depthFunc:3});let o=this.kit=await B(e,{detail:t>0?[`high`,`low`]:[`mid`,`low`]});await e.yield();let s=this.scene=new f;this.lamp=Ut(e,a,n),s.add(this.lamp.group),await e.yield(),this.plant=un(e,a,n),s.add(this.plant.group),await e.yield(),t>0&&(this.grass=await pn(e,a,i.tGrain.value,{tufts:[0,14e3,34e3][t],blades:3,win:[0,9,12][t]}),s.add(this.grass),await e.yield()),this.others=new jt(e,o,a,this.flockLight=it(),n,{count:[14,24,36][t],segs:[36,48,60][t]}),s.add(this.others.group),await e.yield(),this.trail=new vt(e,n,a,{samples:[2e3,2800,3600][t]}),await this.trail.build(),s.add(this.trail.group),await e.yield(),this.hero=new pt(e,o,a,this.heroLight=it(),n,{detail:t>0?`high`:`mid`}),this.sky_={lampE:new P,sun:r.uSunDir.value,sunCol:new P,skyUp:i.uSkyUp.value,dawn:0},this.backdrop=et(e,n),s.add(this.backdrop.mesh),this.hero.scene.add(this.backdrop.depthMesh),this.dbg=be(this.land);{let e=[];for(let t=0;t<=80;t++){let r=n.pathAt(-.1+1.1*t/80,new P);e.push([r.x,r.z,.25])}e.push([n.LAMP.x,n.LAMP.z,1],[n.PLANT.x,n.PLANT.z,.9],[n.C0.x,n.C0.z,.8]),this.dbg.setMarks(e)}this._m=new g;let c=e.renderer;n.placeCamera(this.camera,0,e.size.aspect),this.backdrop.mesh.visible=this.backdrop.depthMesh.visible=!0,await c.compileAsync(this.terrain.scene,this.camera),await e.yield(),await this.sky.compile(c),await e.yield(),await c.compileAsync(s,this.camera),await e.yield(),await c.compileAsync(this.hero.scene,this.camera),this.backdrop.mesh.visible=this.backdrop.depthMesh.visible=!1}update(e){let{progress:t,time:n,dt:r,size:i}=e,{env:a,plan:o,camera:s,U:c}=this,l=this.terrain.uniforms;o.placeCamera(s,t,i.aspect),a.uCam.value.copy(s.position),a.uTime.value=n,c.uRes.value.set(i.width,i.height),c.uPpm.value=i.height/(2*Math.tan(s.fov*J/2));let u=s.matrixWorld.elements;c.uCamR.value.set(u[0],u[1],u[2]),c.uCamU.value.set(u[4],u[5],u[6]),c.uCamB.value.set(u[8],u[9],u[10]),l.uPixelAngle.value=s.fov*J/i.height*1.2;let d=Y(we,t),f=Y(Te,t)*J;a.uSunDir.value.set(Ee.x*Math.cos(f),Math.sin(f),Ee.y*Math.cos(f));let p=C(-.6*J,3*J,f);a.uSunCol.value.setRGB(2.6*p,1.2*p,.42*p*(.6+.4*p)),this.sky.uniforms.uSunDisc.value=22*C(-1*J,.2*J,f),a.uDawn.value=d,l.uKeyDir.value.set(Ee.x*.82,.5,Ee.y*.82).normalize(),l.uKeyCol.value.setRGB(.22+.25*d,.34+.3*d,.55+.25*d);let m=d*d;l.uSkyUp.value.setRGB(_n[0]+.5*m,_n[1]+.62*m,_n[2]+.66*m),a.uFog.value.set(.008+.014*d,3,1.6+.4*d,9e-4+3e-4*d);let h=1+.035*Math.sin(n*9.1)+.025*Math.sin(n*23.7+1.3)+.02*Math.sin(n*3.3);a.uLamp.value.w=h,this.lamp.flame.value=1;let g=s.position.distanceTo(o.LAMP);this.lamp.far.value=1-C(2,7,.014*c.uPpm.value/g);let _=this.sky_;_.lampE.set(gn[0],gn[1],gn[2]).multiplyScalar(3*h),_.sunCol.set(a.uSunCol.value.r,a.uSunCol.value.g,a.uSunCol.value.b).addScaledVector(vn.set(.5,.42,.4),.5*m),_.dawn=d;let v=this.hero;v.gw.setSize(i.width,i.height),v.update(e,s,_);let y=Y(De,t),b=Y(Oe,t),S=Y(Fe,t);this.others.update(n,b,y*.7*S),this.others.sheenGain.value=.35+.65*S,this.others.more.w=1-.75*d,this.others.group.visible=b<.995;let w=this.flockLight;w.sunDir.copy(a.uSunDir.value),w.sunColor.copy(_.sunCol),w.sky.set(l.uSkyUp.value.r*.55,l.uSkyUp.value.g*.55,l.uSkyUp.value.b*.55),w.ground.set(l.uSkyUp.value.r*.22,l.uSkyUp.value.g*.24,l.uSkyUp.value.b*.26),w.lamp.set(o.LAMP.x,o.LAMP.y,o.LAMP.z,1),w.lampColor.copy(_.lampE),this.trail.update(t,v.position,v.base,y);let T=Y(Ie,t);l.uHero.value.set(v.position.x,v.position.y,v.position.z,3.6);let E=v.beat.beating*(.5+.5*Math.cos(v.beat.phase*6.2832));l.uField.value.set(Y(Ae,t),Y(je,t),Y(Ae,t),(.55+.45*E)*y*(1-T));let D=e.pointer,k=0;if(D&&D.inside&&D.idle<6&&t>.03&&t<.94){vn.set(D.x,D.y,.5).unproject(s),yn.copy(vn).sub(s.position).normalize();let e=this.land.raycast(s.position,yn,60);e>0&&(l.uProbe.value.x=s.position.x+yn.x*e,l.uProbe.value.y=s.position.z+yn.z*e,l.uProbe.value.z=x(e*.12,.7,3),k=1)}this.probe=r>0?O(this.probe,k,k?4:1.5,r):this.probe,l.uProbe.value.w=this.probe*(1-d);let A=this.dof;if(A.aperture=Y(ze,t),A.maxBlur=Y(Be,t)*[.8,.9,1][this.ctx.quality.level],A.focus=s.position.distanceTo(v.base),this.post.dof=A.aperture*A.maxBlur>.4?A:null,this.post.exposure=Y(Ve,t),this.post.temperature=-.05+.07*d,t>.9&&this.plant.aim(s,-.1,n),this.plant.big.value=Y(Re,t),this.backK=Y(Le,t),this.backdrop.update(this.backK,s,i.aspect,A.focus,n),this.plant.group.visible=t>.3,this.grass){s.getWorldDirection(yn);let e=Math.min(4.5,.75*s.position.distanceTo(v.base));this.grass.centre.set(s.position.x+yn.x*e,0,s.position.z+yn.z*e),l.uGrass.value.set(this.grass.centre.x,this.grass.centre.z,this.grass.reach)}this.terrain.update(s)}render(e){let t=this.ctx.renderer,n=this.camera,r=t.autoClear;return this.debugTop?(t.autoClear=!0,this.dbg.render(t,this.sceneRT,this.debugTop,e.size.aspect),t.autoClear=r,this.sceneRT):(t.setRenderTarget(this.sceneRT),t.clear(!0,!0,!1),t.autoClear=!1,this.backK>=1||(t.render(this.terrain.scene,n),this._m.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse).invert(),this.sky.uniforms.uInvVP.value.copy(this._m),this.sky.render(t,this.sceneRT),t.setRenderTarget(this.sceneRT)),t.render(this.scene,n),t.render(this.hero.scene,n),t.autoClear=r,this.sceneRT)}createAudio(e){return mn(e,this)}dispose(){this.dbg?.dispose(),this.sky?.dispose(),this.scene=null,this.hero=null,this.others=null}};export{bn as default,hn as meta};