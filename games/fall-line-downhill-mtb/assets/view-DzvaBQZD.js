import{$n as e,At as t,B as n,Bn as r,Ct as i,D as a,K as o,Mn as s,N as c,Ot as l,P as u,Pn as d,Pt as f,Q as p,Qt as m,Un as h,W as g,Wt as _,X as v,Y as y,fr as b,ft as x,h as S,l as C,m as w,mr as T,p as E,pr as D,pt as O,q as k,u as A,wt as j,z as M,zt as N}from"./three.core-Xv2swFyl.js";import{n as P,rainFor as ee,t as F}from"./entry-tXvGnBG-.js";import{a as I,o as L,r as R}from"./world-UUcKr8ob.js";import{n as te,r as z}from"./settings-ChoovLqF.js";import{t as B}from"./stormEvents-1AoCWILc.js";import{t as V}from"./rng-ByRlkTZl.js";import{t as H}from"./groundPlants-CaGN2TfH.js";import{_ as U}from"./builder-BN1PstDH.js";import{t as W}from"./GLTFLoader-CKw1RkLy.js";import{a as ne,n as re,o as ie,t as G}from"./sceneLook-r6gP5YlY.js";var K={light:{value:new D(1,1,1)},flash:{value:0},wet:{value:0},sun:{value:new D(0,1,0)},sky:{value:new D(.16,.18,.21)},wave:{value:0}},q={life:2.2,speed:.75,strength:.55,memory:14,spacing:.16},ae=[.5,.54,.6],oe=`
varying vec3 vDir;
void main() {
  vec4 clip = vec4(position.xy, 1.0, 1.0);
  vec4 view = inverse(projectionMatrix) * clip;
  view /= view.w;
  vDir = (inverse(viewMatrix) * vec4(view.xyz, 0.0)).xyz;
  gl_Position = vec4(position.xy, 1.0, 1.0);
}
`,se=`
float stHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float stNoise(vec2 x) {
  vec2 i = floor(x);
  vec2 f = x - i;
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(stHash(i), stHash(i + vec2(1.0, 0.0)), u.x),
    mix(stHash(i + vec2(0.0, 1.0)), stHash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float stHash3(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}
float stNoise3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = x - i;
  vec3 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(stHash3(i), stHash3(i + vec3(1, 0, 0)), u.x),
      mix(stHash3(i + vec3(0, 1, 0)), stHash3(i + vec3(1, 1, 0)), u.x), u.y),
    mix(mix(stHash3(i + vec3(0, 0, 1)), stHash3(i + vec3(1, 0, 1)), u.x),
      mix(stHash3(i + vec3(0, 1, 1)), stHash3(i + vec3(1, 1, 1)), u.x), u.y), u.z);
}
float stFbm3(vec3 p, int octaves) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 6; i++) {
    if (i >= octaves) break;
    s += a * stNoise3(p);
    p = p * 2.03 + vec3(7.31, 3.17, 5.71);
    a *= 0.5;
  }
  return s;
}
float stFbm(vec2 p, int octaves) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 7; i++) {
    if (i >= octaves) break;
    s += a * stNoise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.31;
    a *= 0.5;
  }
  return s;
}
`,ce=`

uniform float uPhoto;
uniform sampler2D uBand0;
uniform sampler2D uBand1;
uniform sampler2D uCap;


uniform vec4 uBandLayout;


uniform float uTurn;
uniform vec4 uGrade;
uniform vec3 uBreakTint;
const float TAU = 6.28318530718;

vec3 photoSky(vec3 d, out float thick) {
  float e = degrees(asin(clamp(d.y, -1.0, 1.0)));
  float az = atan(d.z, d.x) + uTurn;
  
  float u = fract(az / TAU);
  float u2 = fract(u + 0.5);
  vec2 gu = vec2(dFdx(u), dFdy(u));
  vec2 gu2 = vec2(dFdx(u2), dFdy(u2));
  if (dot(gu2, gu2) < dot(gu, gu)) gu = gu2;
  float span = uBandLayout.x - uBandLayout.y;
  float v = (uBandLayout.x - e) / span;
  vec2 gv = vec2(dFdx(v), dFdy(v));
  float inner = (uBandLayout.w - 2.0) / uBandLayout.w;
  float half_ = step(0.5, u);
  float x = (u - 0.5 * half_) * 2.0;
  vec2 uv = vec2((1.0 + x * (uBandLayout.w - 2.0)) / uBandLayout.w, clamp(v, 0.0, 1.0));
  vec2 dx = vec2(gu.x * 2.0 * inner, gv.x);
  vec2 dy = vec2(gu.y * 2.0 * inner, gv.y);
  vec3 band = half_ < 0.5 ? textureGrad(uBand0, uv, dx, dy).rgb : textureGrad(uBand1, uv, dx, dy).rgb;
  
  float r = (90.0 - e) / (90.0 - uBandLayout.z);
  vec2 cuv = 0.5 + 0.5 * min(r, 1.0) * vec2(cos(az), sin(az));
  vec3 cap = textureGrad(uCap, cuv, dFdx(cuv), dFdy(cuv)).rgb;
  vec3 c = mix(band, cap, smoothstep(uBandLayout.z + 0.5, uBandLayout.x - 0.5, e));
  
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  thick = 1.0 - smoothstep(0.05, 0.55, lum);
  c *= uGrade.x;
  c = exp2((log2(max(c, vec3(1e-4))) - log2(0.1)) * uGrade.y + log2(0.1));
  float l2 = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l2), c, uGrade.z);
  c = mix(c, c * uBreakTint, smoothstep(0.1, 0.6, lum) * uGrade.w);
  return c;
}
`,le=`
#ifndef ST_STEPS
#define ST_STEPS 10
#endif
#ifndef ST_OCTAVES
#define ST_OCTAVES 6
#endif
#ifndef ST_REFINE
#define ST_REFINE 4
#endif
uniform float uTime;
uniform vec2 uWind;
uniform vec3 uLight;
uniform vec3 uCam;
uniform float uBase;
uniform float uThick;
uniform float uRangeWeather;
uniform float uCover;
uniform float uBright;
uniform vec3 uDark;
uniform vec3 uLit;
uniform vec3 uCold;
uniform vec3 uHorizon;
uniform vec4 uFlash;
uniform vec3 uFlashColor;
uniform float uScud;
uniform float uCurtain;
${ce}
varying vec3 vDir;
${se}



float stFbmL(vec2 p, int octaves, float fp) {
  float s = 0.0;
  float a = 0.5;
  float f = 1.0;
  for (int i = 0; i < 7; i++) {
    if (i >= octaves) break;
    float keep = 1.0 - smoothstep(0.18, 0.5, fp * f);
    s += a * mix(0.5, stNoise(p), keep);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.31;
    a *= 0.5;
    f *= 2.0;
  }
  return s;
}

const float SCALE = 2900.0;


float deck(vec2 p, vec2 warp, float fp) {
  vec2 q = p / SCALE + warp;
  float n = stFbmL(q, 4, fp);
  
  n += 0.16 * (stFbmL(q * 0.27 + 5.3, 3, fp * 0.27) - 0.5);
  float lo = 0.58 - 0.34 * uCover;
  return smoothstep(lo, lo + 0.3, n);
}
vec2 warpAt(vec2 p, float fp) {
  vec2 q = p / SCALE * 0.6;
  return 1.4 * (vec2(stFbmL(q + vec2(3.1, 1.7), 4, fp * 0.6), stFbmL(q + vec2(8.3, 2.9), 4, fp * 0.6)) - 0.5);
}

void main() {
  vec3 d = normalize(vDir);
  float e = d.y;
  
  float pix = length(fwidth(d));
  float sunward = max(dot(d, uLight), 0.0);
  vec2 drift = uWind * uTime;
  
  float upper = 0.5;
  if (e > 0.0) {
    vec2 hp = d.xz / (e + 0.05) * 3.0 + drift * 0.00012;
    upper = stFbmL(hp * 0.55, 4, pix / (e + 0.05) * 3.0 * 0.55);
  }
  vec3 high = uCold * (0.7 + 0.5 * upper) + uCold * 0.9 * pow(sunward, 5.0);
  vec3 col = high;
  float hitDist = 1e6;
  if (uPhoto > 0.5) {
    float thick;
    col = photoSky(d, thick);
    float span = max(uBase - uCam.y, 50.0);
    hitDist = span / max(e, 0.02);
    
    if (uFlash.w > 0.0 && e > 0.0) {
      vec2 at = uCam.xz + d.xz * hitDist;
      vec3 P = vec3(at.x, uCam.y + span, at.y);
      vec3 toF = P - uFlash.xyz;
      float r2 = dot(toF, toF) / (2400.0 * 2400.0);
      float glow = uFlash.w * (0.3 + 0.7 * thick) * exp(-r2) / (1.0 + 0.4 * r2);
      col += uFlashColor * glow * (0.5 + 0.7 * (1.0 - thick));
    }
  } else if (e > 0.004 && (uRangeWeather < 0.5 || e > 0.22)) {
    
    
    
    vec2 origin = uCam.xz + drift;
    float span = max(uBase - uCam.y, 50.0);
    float dist0 = span / e;
    
    float fp = dist0 * pix / max(e, 0.03) / SCALE;
    vec2 warp = warpAt(origin + d.xz * dist0, fp);
    float lo = 0.0;
    float hi = -1.0;
    float minGap = 1.0;
    for (int k = 0; k <= ST_STEPS; k++) {
      float level = float(k) / float(ST_STEPS);
      vec2 p = origin + d.xz * (span + level * uThick) / e;
      float gap = (1.0 - deck(p, warp, fp)) - level;
      minGap = min(minGap, gap);
      if (gap <= 0.0) {
        hi = level;
        break;
      }
      lo = level;
    }
    if (hi >= 0.0) {
      for (int r = 0; r < ST_REFINE; r++) {
        float mid = 0.5 * (lo + hi);
        vec2 p = origin + d.xz * (span + mid * uThick) / e;
        if ((1.0 - deck(p, warp, fp)) - mid <= 0.0) hi = mid;
        else lo = mid;
      }
    }
    
    
    float cover = hi >= 0.0 ? 1.0 : 1.0 - smoothstep(0.0, 0.12, minGap);
    
    cover = max(cover, smoothstep(9000.0, 22000.0, dist0));
    if (cover > 0.0) {
      float k0 = hi >= 0.0 ? hi : 1.0;
      float height = span + k0 * uThick;
      vec2 at = origin + d.xz * height / e;
      hitDist = height / e;
      float T = deck(at, warp, fp);
      
      float h = 160.0 + 0.5 * hitDist * pix / max(e, 0.03);
      float tx = deck(at + vec2(h, 0.0), warp, fp) - T;
      float tz = deck(at + vec2(0.0, h), warp, fp) - T;
      vec3 n = -normalize(vec3(tx * uThick / h, 1.0, tz * uThick / h));
      
      float fine = stFbmL(at / 650.0 + warp * 3.0 + 11.0, 4, fp * SCALE / 650.0);
      
      vec2 wd = normalize(uWind + 1e-4);
      vec2 wq = vec2(dot(at, wd), dot(at, vec2(-wd.y, wd.x))) / vec2(1400.0, 260.0);
      float wisp = stFbmL(wq + fine, 4, fp * SCALE / 260.0);
      fine = mix(fine, wisp, 0.45);
      
      float through = exp(-3.0 * T) * (0.3 + 0.7 * k0);
      
      vec3 out2 = normalize(vec3(d.x, 0.0, d.z) + 1e-4);
      float side = clamp(dot(n, -out2) * 0.5 + 0.5, 0.0, 1.0);
      float lobe = clamp(-n.y, 0.0, 1.0);
      
      float recess = smoothstep(0.0, 0.7, k0);
      vec3 under = uDark * (0.6 + 0.75 * side + 0.25 * (1.0 - lobe)) * (1.0 - 0.35 * recess);
      under *= 0.5 + 1.0 * fine * fine * 1.6;
      vec3 rim = uLit * (0.55 + 0.9 * pow(sunward, 3.0)) * (0.7 + 0.6 * fine);
      vec3 c = mix(under, rim, smoothstep(0.05, 0.75, through * 1.5 * (0.7 + 0.6 * fine)));
      col = mix(high, c, cover);
      
      if (uFlash.w > 0.0) {
        vec3 P = vec3(at.x - drift.x, uCam.y + height, at.y - drift.y);
        vec3 toF = P - uFlash.xyz;
        float r2 = dot(toF, toF) / (2400.0 * 2400.0);
        float glow = uFlash.w * (0.25 + 0.75 * T) * exp(-r2) / (1.0 + 0.4 * r2);
        col += uFlashColor * glow * (0.6 + 0.8 * fine) * cover;
      }
    }
  }
  
  
  
  float far = uPhoto > 0.5 ? 0.0 : 1.0 - exp(-hitDist / 30000.0);
  float horizon = uPhoto > 0.5
    ? 0.8 * (1.0 - smoothstep(-0.01, 0.045, e))
    : 0.9 * (1.0 - smoothstep(-0.01, 0.14, e));
  col = mix(col, uHorizon, clamp(max(far * 0.92, horizon), 0.0, 1.0));
  if (uFlash.w > 0.0) {
    
    vec3 toF = normalize(uFlash.xyz - uCam);
    float near = pow(max(dot(d, toF), 0.0), 18.0);
    col += uFlashColor * uFlash.w * near * 0.25 * (0.4 + 0.6 * horizon);
  }
  
  if (uScud > 0.0 && e > 0.01) {
    float sh = max(uBase * 0.42 - uCam.y, 60.0);
    float sd = sh / e;
    vec2 sp = uCam.xz + d.xz * sd + uWind * uTime * 2.6;
    vec2 w = normalize(uWind + 1e-4);
    vec2 sq = vec2(dot(sp, w), dot(sp, vec2(-w.y, w.x))) / vec2(1500.0, 520.0);
    float sfp = sd * pix / max(e, 0.03) / 520.0;
    float s = stFbmL(sq + 0.8 * stFbmL(sq * 0.7 + 5.0, 3, sfp * 0.7), 5, sfp);
    float a = smoothstep(0.52, 0.85, s) * smoothstep(0.04, 0.16, e) * uScud * 0.8;
    a *= 1.0 - smoothstep(6000.0, 16000.0, sd);
    
    float tex = stFbmL(sq * 3.1 + 2.0, 4, sfp * 3.1);
    vec3 sc = mix(uDark * 0.9, uHorizon * 1.05, clamp(0.2 + 0.9 * (s - 0.52) + 0.6 * (tex - 0.5), 0.0, 1.0));
    a *= 0.55 + 0.6 * tex;
    if (uFlash.w > 0.0) sc += uFlashColor * uFlash.w * 0.12;
    col = mix(col, sc, a);
  }
  
  if (uCurtain > 0.0 && e < 0.22) {
    
    vec2 ring = normalize(d.xz + 1e-5);
    float c = stFbm3(vec3(ring * 1.6, uTime * 0.0015), 4);
    float streak = stFbm3(vec3(ring * 24.0, e * 6.0 + uTime * 0.6), 2);
    float band = smoothstep(0.47, 0.7, c) * (1.0 - smoothstep(0.06, 0.22, e)) * smoothstep(-0.02, 0.02, e);
    col = mix(col, uHorizon * 0.62, band * uCurtain * (0.55 + 0.45 * streak));
  }
  
  
  if (uPhoto < 0.5 && uRangeWeather > 0.5 && e < 0.53) {
    vec2 ring = normalize(d.xz);
    vec2 at = ring * 4.0 + vec2(e * 2.0, e * 9.0) + drift * 0.0008;
    float folds = stFbm(at + stNoise(at * 0.7), 4);
    vec3 bank = mix(vec3(0.030, 0.039, 0.050), vec3(0.125, 0.148, 0.173), folds);
    if (uFlash.w > 0.0) {
      float facing = max(dot(d, normalize(uFlash.xyz - uCam)), 0.0);
      bank += uFlashColor * uFlash.w * (0.09 + 0.28 * pow(facing, 9.0));
    }
    col = mix(bank, col, smoothstep(0.22, 0.53, e));
  }
  
  
  if (uRangeWeather > 0.5 && e < 0.32) {
    vec2 ring = normalize(d.xz);
    float ridge = stFbm(ring * 4.7 + 2.3, 3);
    float farRidge = smoothstep(-0.028, 0.042, (ridge - 0.36) * 0.37 + 0.065 - e);
    float nearRidge = smoothstep(-0.017, 0.025, stFbm(ring * 7.3, 3) * 0.25 - 0.095 - e);
    float rain = stNoise(ring * 12.0 + vec2(uTime * 0.012, e * 2.3));
    vec3 land = mix(vec3(0.125, 0.15, 0.175), vec3(0.045, 0.060, 0.075), nearRidge);
    float bank = stNoise(ring * 5.0 + vec2(uTime * 0.007, e * 6.0));
    float lowAir = 1.0 - smoothstep(0.035, 0.28, e + 0.065 * (bank - 0.5));
    vec3 mist = vec3(0.16, 0.19, 0.216) * (0.63 + 0.71 * bank);
    if (uFlash.w > 0.0) mist += uFlashColor * uFlash.w * (0.04 + 0.25 * pow(max(dot(ring, normalize(uFlash.xz - uCam.xz)), 0.0), 10.0));
    col = mix(col, mist, lowAir);
    col = mix(col, land, max(farRidge, nearRidge) * (0.92 - 0.36 * rain));
  }
  col *= uBright;
  
  float dither = stHash(gl_FragCoord.xy + fract(uTime * 7.0) * 61.0) - 0.5;
  col *= 1.0 + dither / 96.0;
  gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
}
`;function ue(e){return{steps:Math.max(1,Math.round(e)),refine:Math.min(5,Math.max(2,Math.round(e/3))),octaves:e>=12?6:e>=6?5:4}}var de={exposure:.62,contrast:1.15,colour:.55,breaks:.7,breakTint:[.86,.95,1.12],turn:.0016},fe={uPhoto:{value:0},uBand0:{value:null},uBand1:{value:null},uCap:{value:null},uBandLayout:{value:new T(42,-3,38,8194)},uTurn:{value:0},uGrade:{value:new T(de.exposure,de.contrast,de.colour,de.breaks)},uBreakTint:{value:new S(...de.breakTint)}};function pe(){let t={uTime:{value:0},uWind:{value:new b(6,2.5)},uLight:{value:new D(.3,.8,.4).normalize()},uCam:{value:new D},uBase:{value:1500},uThick:{value:1400},uRangeWeather:{value:0},uCover:{value:.75},uBright:{value:1},uDark:{value:new S(.1,.112,.13)},uLit:{value:new S(.62,.66,.72)},uCold:{value:new S(.55,.64,.76)},uHorizon:{value:new S(.3,.335,.37)},uFlash:{value:new T(0,0,0,0)},uFlashColor:{value:new S(.75,.8,1)},uScud:{value:.8},uCurtain:{value:.7},...fe},n=new h({name:`storm-sky`,vertexShader:oe,fragmentShader:le,uniforms:t,depthWrite:!1,depthTest:!0,toneMapped:!1}),a=new i(new N(2,2),n);a.name=`storm-sky`,a.frustumCulled=!1,a.renderOrder=1e3;let o=-1,s=null,c=[],l=0,u=!1,d=n=>{let i=++l,a=`./seasons/rain/storm/`,o=n===`full`?``:`low-`,s=new e,d=(e,t)=>s.loadAsync(a+e).then(e=>(e.colorSpace=r,e.flipY=!1,e.wrapS=e.wrapT=w,e.magFilter=x,e.minFilter=t?O:x,e.generateMipmaps=t,e.anisotropy=4,e.needsUpdate=!0,e));(async()=>{try{let e=await(await fetch(a+`meta.json`)).json(),n=await Promise.all([d(`${o}band-0.webp`,!0),d(`${o}band-1.webp`,!0),d(`cap.webp`,!0)]);if(u||i!==l){for(let e of n)e.dispose();return}for(let e of c)e.dispose();c=n;let[r,s,f]=n;t.uBand0.value=r,t.uBand1.value=s,t.uCap.value=f;let p=r.image.width;t.uBandLayout.value.set(e.top,e.bottom,e.capFrom,p),t.uPhoto.value=1}catch{}})()};return{mesh:a,uniforms:t,setBudget(e,t){if(e!==o){o=e;let t=ue(e);n.defines={ST_STEPS:t.steps,ST_OCTAVES:t.octaves,ST_REFINE:t.refine},n.needsUpdate=!0}t!==s&&(s=t,d(t))},dispose(){u=!0,a.geometry.dispose(),n.dispose();for(let e of c)e.dispose();c=[],fe.uPhoto.value=0,fe.uBand0.value=null,fe.uBand1.value=null,fe.uCap.value=null}}}var J=8;function me(e){let{cols:t,rows:n,base:r,wet:i}=e,a=[],o=new Int32Array((t-1)/J*((n-1)/J)).fill(-1);for(let e=0;e+J<n;e+=J)for(let n=0;n+J<t;n+=J){let s=e*t+n,c=s+4*t+4,l=0,u=0;for(let e=0;e<=J;e++)for(let n=0;n<=J;n++){let a=s+e*t+n;l=Math.max(l,i[a]);let o=Math.max(Math.abs(n-4),Math.abs(e-4));if(!o)continue;let d=4+(n-4)*4/o,f=4+(e-4)*4/o,p=Math.floor(d),m=Math.floor(f),h=s+m*t+p,g=r[h]+(d-p)*(r[h+ +(p<J)]-r[h])+(f-m)*(r[h+(m<J?t:0)]-r[h]);u=Math.max(u,Math.abs(r[a]-(r[c]+(g-r[c])*o/4)))}if(l<5)continue;let d=(t-1)/J,f=e/J*d+n/J,p=[{start:s,inc:1,flip:!0,neighbor:f-d},{start:s,inc:t,flip:!1,neighbor:n===0?-1:f-1},{start:s+J*t,inc:1,flip:!1,neighbor:f+d},{start:s+J,inc:t,flip:!0,neighbor:n+J===t-1?-1:f+1}].map(({start:e,inc:t,flip:n,neighbor:i})=>{let a=[],o=[],s=(r,i,a)=>a.push(c,e+(n?i:r)*t,e+(n?r:i)*t);for(let e=0;e<J;e++)s(e,e+1,a);let l=(n,i)=>{let a=r[e+n*t],c=r[e+i*t];for(let o=n+1;o<i;o++)if(Math.abs(r[e+o*t]-(a+(c-a)*(o-n)/(i-n)))>65e-5){let e=(n+i)/2;l(n,e),l(e,i);return}s(n,i,o)};return l(0,J),{fine:new Uint32Array(a),loose:new Uint32Array(o),neighbor:i}});o[f]=a.length;let m;if(u>.003){let e=[],n=(e,t)=>Math.abs(r[(e+t)/2]-(r[e]+r[t])*.5)>.0015;for(let r=0;r<J;r+=2)for(let i=0;i<J;i+=2){let a=s+r*t+i,o=a+2,c=a+2*t,l=c+2,u=a+t+1,d=[a];if((i===0||n(a,c))&&d.push(a+t),d.push(c),(r===6||n(c,l))&&d.push(c+1),d.push(l),(i===6||n(l,o))&&d.push(o+t),d.push(o),(r===0||n(o,a))&&d.push(a+1),d.length===4&&!n(a,l))e.push(a,l,o,a,c,l);else for(let t=0;t<d.length;t++)e.push(u,d[t],d[(t+1)%d.length])}m=new Uint32Array(e)}a.push({col:n,row:e,edges:p,rest:m,dense:!1})}let s=new Uint32Array(a.length*J*J*6),c=new C(s,1).setUsage(u),l=0;function d(){l=0;for(let e of a)if(e.rest&&!e.dense)s.set(e.rest,l),l+=e.rest.length;else if(e.dense){if(!e.faces){let n=new Uint32Array(384),r=0;for(let i=0;i<J;i++)for(let a=0;a<J;a++){let o=(e.row+i)*t+e.col+a,s=o+t+1;n[r++]=o,n[r++]=s,n[r++]=o+1,n[r++]=o,n[r++]=o+t,n[r++]=s}e.faces=n}s.set(e.faces,l),l+=e.faces.length}else for(let t of e.edges){let e=a[o[t.neighbor]],n=e?.dense||e?.rest?t.fine:t.loose;s.set(n,l),l+=n.length}c.clearUpdateRanges(),c.addUpdateRange(0,l),c.needsUpdate=!0}return d(),{attribute:c,get count(){return l},refine(e,r,i,s){let c=!1;for(let l=Math.max(0,Math.floor((i-1)/J));l<=Math.min((n-1)/J-1,Math.floor(s/J));l++)for(let n=Math.max(0,Math.floor((e-1)/J));n<=Math.min((t-1)/J-1,Math.floor(r/J));n++){let e=a[o[l*((t-1)/J)+n]];e&&!e.dense&&(e.dense=!0,c=!0)}return c&&d(),c}}}function he(e){let t=[],n=[],r=[],a=[],{hollow:o}=e,s=Math.floor(o.seed*8731),c=()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296,d=[9068852,9660217,7753780,10383407,8671800,9005884].map(e=>new S(e));for(let i=0;i<o.length*o.width*31;i++){let s=(c()*2-1)*o.length,l=(c()*2-1)*o.width,u=o.x+o.cos*s-o.sin*l,f=o.z+o.sin*s+o.cos*l,p=e.water(u,f);if(e.wet[e.index(u,f)]<40||p>.065)continue;if(o.pool>0&&i%3!=0){let t=0,n=u,r=f;for(let a=0;a<4;a++){let o=a*.18,s=n+o*Math.cos(i*2.4+a),c=r+o*Math.sin(i*2.4+a),l=e.water(s,c),d=e.coarseLoad[e.index(s,c)]/255,m=Math.max(0,1-Math.abs(l-.014)/.014)*(.32+.68*d);m>t&&(t=m,u=s,f=c,p=l)}}let m=o.pool<0;if(e.clayLag&&i%4!=0){let t=e.clayLag[e.index(u,f)];for(let n=0;n<3;n++){let n=u+(c()-.5)*.47,r=f+(c()-.5)*.39,i=e.clayLag[e.index(n,r)];i>t&&(u=n,f=r,t=i)}}let h=Math.atan2(o.sin,o.cos)+(c()-.5)*(m?2.8:3.8),g=Math.cos(h),_=Math.sin(h),v=(.052+.065*c())*(p>.003?1.43:m?1.34:1),y=v*(.21+.09*c()),b=(c()-.5)*.018,x=t.length/3,S=d[Math.floor(c()*d.length)],C=m?e.clayLag[e.index(u,f)]/255:0,w=m&&i%5==1&&C>.12;for(let e=0;e<=4;e++){let o=e/4,s=o*v-v*.5,c=Math.sin(Math.PI*o)**.72*(1.06-.32*o)*(e%2?.88:1);for(let e of[-1,0,1]){let r=e*c*y+b*o*o;t.push(u+g*s-_*r,0,f+_*s+g*r),a.push(.0018+(.0026+C*.0036)*c*(e===0?1.25:.15)+.002*o*o);let l=(e===0?1.15:e<0?.84:.99)*(.85+.14*o)*(p>.003?1.5:1),d=p>.002&&p<.032&&i%3!=0;n.push(S.r*l*(d?1.67:w?1.69:1),S.g*l*(d?1.27:w?1.51:1),S.b*l*(w?1.31:1))}if(e>0)for(let t=0;t<2;t++){let n=x+(e-1)*3+t;r.push(n,n+1,n+4,n,n+4,n+3)}}}let f=t.length/3,p=[7497817,8485227,6839889,9800309,6908514].map(e=>new S(e)),m=new S(9860163);for(let i=0;i<o.length*o.width*17;i++){let s=e.fanEnd&&i%5==2,l=e.fanEnd&&i%5==0,u=s?-.52+(c()-.5)*1.27:(2*c()-1)*o.length*(l?.33:1.05),d=(s?-.29+(c()-.5)*.64:l?.58+.23*u/o.length+.21*(c()-.5):2*c()-1)*o.width,f=o.x+o.cos*u-o.sin*d,h=o.z+o.sin*u+o.cos*d,g=1+Math.floor(c()*6);for(let i=0;i<g;i++){let u=f+(c()-.5)*.29,d=h+(c()-.5)*.22;if(!e.contains(u,d)||e.wet[e.index(u,d)]<36||e.water(u,d)>.058)continue;let g=i===0&&c()<.37,_=(e.clayLag?.[e.index(u,d)]??0)/255,v=g?(.057+.064*c())*(1+.49*_):.01+(.024+.034*_+(s?.05:l?.031:0))*c()**2,y=g?.0024:v*(.42+.38*c()),b=g?.0021:v*(.15+.12*c()),x=(c()-.5)*v*(g?.48:.18),S=Math.atan2(o.sin,o.cos)+(c()-.5)*(g?2.7:6.28),C=Math.cos(S),w=Math.sin(S),T=t.length/3,E=g?m:p[Math.floor(c()*p.length)];for(let e=0;e<6;e++){let r=e*2*Math.PI/5,i=e===5?-.13:Math.cos(r),o=(e===5?.13:Math.sin(r))*y+x*(1-i*i);t.push(u+C*i*v-w*o,0,d+w*i*v+C*o),a.push(e===5?.0014+b:.0012);let s=e===5?1.1:.69+.2*c();n.push(E.r*s,E.g*s,E.b*s)}for(let e=0;e<5;e++)r.push(T+5,T+(e+1)%5,T+e)}}let h=new A,g=new C(new Float32Array(t),3).setUsage(u),_={...e,heights:e.base},v=new l({vertexColors:!0,roughness:o.pool<0?.83:.48,transparent:!0,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-2});h.setAttribute(`position`,g),h.setAttribute(`color`,new C(new Float32Array(n),3)),h.setIndex(r);let y=new i(h,v);y.name=`rain-leaf-wrack`,y.renderOrder=1.5,y.receiveShadow=!0;let b=new Float64Array(g.count),x=[];for(let t=0,n=0;t<g.count;){let r=t+(t<f?15:6),i=n+(t<f?48:15),a=1/0,o=-1/0,s=1/0,c=-1/0;for(let n=t;n<r;n++){let t=g.getX(n),r=g.getZ(n),i=(t-e.originX)/e.cell,l=(r-e.originZ)/e.cell;b[n]=R(_,t,r),a=Math.min(a,i),o=Math.max(o,i),s=Math.min(s,l),c=Math.max(c,l)}x.push({first:t,end:r,indexStart:n,indexEnd:i,left:a,right:o,top:s,bottom:c}),t=r,n=i}let w=new C(new Float32Array(t.length),3).setUsage(u);h.setAttribute(`normal`,w);let T=new D,E=new D,O=new D,k=new D;function j(t){let n=!1;for(let i of x){if(!t&&(i.right<e.left-1||i.left>e.right+1||i.bottom<e.top-1||i.top>e.bottom+1))continue;let o=t;for(let t=i.first;t<i.end;t++){let n=R(e,g.getX(t),g.getZ(t)),r=n-b[t],i=Math.fround(n+a[t]*(1-Math.min(.74,Math.max(0,-r*20))));g.getY(t)!==i&&(g.setY(t,i),o=!0)}if(o){n=!0,w.array.fill(0,i.first*3,i.end*3);for(let e=i.indexStart;e<i.indexEnd;e+=3){T.fromBufferAttribute(g,r[e]),E.fromBufferAttribute(g,r[e+1]),O.fromBufferAttribute(g,r[e+2]).sub(E).cross(T.sub(E));for(let t=0;t<3;t++){let n=r[e+t];k.fromBufferAttribute(w,n).add(O),w.setXYZ(n,k.x,k.y,k.z)}}for(let e=i.first;e<i.end;e++)k.fromBufferAttribute(w,e).normalize(),w.setXYZ(e,k.x,k.y,k.z);t||(g.addUpdateRange(i.first*3,(i.end-i.first)*3),w.addUpdateRange(i.first*3,(i.end-i.first)*3))}}n&&(g.needsUpdate=!0,w.needsUpdate=!0)}return j(!0),h.computeBoundingSphere(),{mesh:y,leafVertices:f,update:()=>j(!1),dispose(){h.dispose(),v.dispose()}}}function ge(){let e=new Map;return{has(t){return e.has(t)},get(n){let r=e.get(n);if(!r){let i=new Float32Array(n.base.length*4);for(let e=0;e<n.base.length;e++)i[e*4]=n.heights[e],i[e*4+1]=n.wet[e]/255,i[e*4+2]=n.basin[e],i[e*4+3]=n.tread[e];let o=new a(i,n.cols,n.rows,m,M);o.minFilter=o.magFilter=t,o.needsUpdate=!0,r={map:o,data:i,revision:n.revision},e.set(n,r)}else if(r.revision!==n.revision){for(let e=n.top;e<=n.bottom;e++){let t=e*n.cols+n.left,i=e*n.cols+n.right;for(let e=t;e<=i;e++)r.data[e*4]=n.heights[e];r.map.addUpdateRange(t*4,(i-t+1)*4)}n.right>=n.left&&(r.map.needsUpdate=!0),r.revision=n.revision}return r.map},dispose(){for(let t of e.values())t.map.dispose();e.clear()}}}function _e(e){let{terrain:t}=e,n=1+Math.ceil((t.cols-1)*t.cell/2),r=1+Math.ceil((t.rows-1)*t.cell/2),i=new Uint8Array(r*n);for(let a of e.solids){if(a.kind!==`tree`)continue;let e=(a.position.x-t.originX)/2,o=(a.position.z-t.originZ)/2,s=Math.max(2,Math.min(5,a.scale*2.8));for(let t=Math.max(0,Math.floor(o-s));t<=Math.min(r-1,Math.ceil(o+s));t++)for(let r=Math.max(0,Math.floor(e-s));r<=Math.min(n-1,Math.ceil(e+s));r++){let a=Math.max(0,1-((r-e)**2+(t-o)**2)/(s*s)),c=t*n+r;i[c]=Math.round(255-(255-i[c])*(1-.68*a*a))}}let o=new a(i,n,r,s);return o.minFilter=x,o.magFilter=x,o.needsUpdate=!0,{texture:o,grid:new T(t.originX-1,t.originZ-1,1/(n*2),1/(r*2))}}function ve(){return{color:{value:null},mean:{value:new D(1,1,1)},bound:{value:0}}}function ye(t,n,a,o,s){let c=_e(o),l,u=n.map(({hollow:e})=>new T(e.x,e.z,e.level,e.seed)),f=n.map(({hollow:e})=>new T(e.cos,e.sin,e.length,e.width)),p=new Map;function m(t){if(t.name!==`real-ground`||p.has(t))return;let n=t.onBeforeCompile,i=t.customProgramCacheKey,o=i.call(t);t.onBeforeCompile=function(t,i){if(n.call(this,t,i),t.uniforms.uTrailCol?.value&&t.uniforms.uTrailMean?.value&&(a.color.value=t.uniforms.uTrailCol.value,a.mean.value.copy(t.uniforms.uTrailMean.value),a.bound.value=1),t.uniforms.rainSites={value:u},t.uniforms.stormWet=K.wet,t.uniforms.stormLight=K.light,t.uniforms.stormFlash=K.flash,t.uniforms.rainAxes={value:f},t.uniforms.rainCrown={value:c.texture},t.uniforms.rainCrownGrid={value:c.grid},t.defines?.FL_GROUND_DETAIL===0){let n=s();l||(l=new e().load(`./seasons/rain/bank-duff.webp`),l.colorSpace=r,l.wrapS=l.wrapT=d,l.anisotropy=Math.min(4,i.capabilities.getMaxAnisotropy())),t.uniforms.rainOldLeaves={value:l},t.uniforms.rainBankShade={value:n.texture},t.uniforms.rainBankGrid={value:n.grid}}t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
        uniform vec4 rainSites[7],rainAxes[7]; uniform vec4 rainCrownGrid;uniform sampler2D rainCrown;varying float rainSeep,vRainCover;`).replace(`#include <project_vertex>`,`#include <project_vertex>
        vec3 rainWorld=(modelMatrix * vec4(transformed,1.)).xyz; rainSeep=0.;
        #if FL_GROUND_DETAIL == 0
        vRainCover=texture2D(rainCrown,(rainWorld.xz-rainCrownGrid.xy)*rainCrownGrid.zw).r;
        #else
        vRainCover=0.;
        #endif
        for(int i=0;i<7;i++){vec4 s=rainSites[i], a=rainAxes[i]; vec2 off=rainWorld.xz-s.xy;
          vec2 local=vec2(dot(off,a.xy),dot(off,vec2(-a.y,a.x)))/a.zw;
          local.y-=.16*sin(3.*local.x+s.w)+.12*local.x;float toe=clamp(local.x,0.,2.);
          float r=length(vec2(local.x*.58,local.y*(.71+.19*toe)));float perch=1.-smoothstep(.08,.68,rainWorld.y-s.z);
          rainSeep=max(rainSeep,(1.-smoothstep(.48,1.91,r))*(.34+.66*perch));}`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
        varying float rainSeep,vRainCover; float rainFilm;
        uniform float stormWet,stormFlash;uniform vec3 stormLight;
        #if FL_GROUND_DETAIL == 0
        uniform sampler2D rainBankShade,rainOldLeaves;uniform vec4 rainBankGrid;
        #endif
        float rHash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
        float rBroad(vec2 p){vec2 f=fract(p);f=f*f*(3.-2.*f);vec2 i=floor(p);return mix(mix(rHash(i),rHash(i+vec2(1,0)),f.x),mix(rHash(i+vec2(0,1)),rHash(i+1.),f.x),f.y);}`),t.fragmentShader=t.fragmentShader.replace(`flRealRough = flRough;`,`
        vec2 rz=vRealPos.xz; vec2 catchment=rz*vec2(.34,.57)+1.6*rBroad(rz*.24);
        float mott=.56*rBroad(catchment)+.31*rBroad(rz*vec2(.82,2.6))+.13*rBroad(rz*8.2);
        // (Under the storm the line where a built feature's dirt meets the gravel wanders: the
        // ground's bake and its stony share are read a metre or so off, in a direction from the
        // ground's own broad noise, and the colour is moved by how they differ. Straight in the bake,
        // ragged on the ground; nothing changes away from such a line.)
        vec2 flWander=(vec2(rBroad(rz*.42+1.3),rBroad(rz*.42+8.7))-.5)*2.6+(vec2(rBroad(rz*1.7),rBroad(rz*1.7+4.))-.5)*.9;
        vec2 flGw=flG+flWander*stormWet*uRealGrid.z/uRealSize;
        vec3 flB0=texture2D(uRealBake,flG).rgb,flB1=texture2D(uRealBake,flGw).rgb;
        // (Its light only, never its hue, and on the tread only: the verge keeps its own colours.)
        float flL0=dot(flB0*flB0,FL_LUMA),flL1=dot(flB1*flB1,FL_LUMA);
        diffuseColor.rgb*=mix(1.,clamp(flL1/max(flL0,.0004),.45,2.2),stormWet*uRealPalette.x*flWt);
        float flStoneW=mix(flStone,max(0.,texture2D(uRealMask,flGw).b*2.-1.)*mix(.45,1.,smoothstep(.3,.6,flTa.b)),stormWet);
        float loss=smoothstep(.54,.94,flN.y),seep=rainSeep*(.55+.48*mott);
        float drainage=smoothstep(.33,.82,flStoneW+.24*(1.-loss)+.22*mott)*(1.-rainSeep);
        float film=clamp(.18+.49*smoothstep(.32,.66,mott)*(.38+.62*loss)+seep*.50-.16*drainage,0.,.96);
        rainFilm=film*(.26+.74*smoothstep(.31,.72,mott+.19*(1.-flTa.g)));
        // (Under the storm the whole tread is wet: the stony gravel holds a film too, broken by the
        // ground's own mottle, so the wet does not end where a built feature's dirt meets the gravel.)
        float soaked=stormWet*flWt*smoothstep(.18,.62,mott+.35*rBroad(rz*vec2(1.7,.9)+3.1));
        film=max(film,soaked*(.8+.16*mott));
        rainFilm=max(rainFilm,soaked*(.58+.3*mott));
        float fines=rainFilm*flWt*(.26+.46*seep)*(1.-flStoneW*(1.-.55*stormWet))*(1.-.4*stormWet*(1.-flStoneW));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.129,.091,.058)*(.78+.44*mott),fines);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.43,.49,.53),film);
        // (Under the storm the tread is one wet surface: its light drawn toward one common wet value,
        // so a built feature's dark dirt and the pale gravel meet softly, from any camera; the
        // ground's mottle keeps it from being flat.)
        float flLum=dot(diffuseColor.rgb,vec3(.299,.587,.114));
        float flWetLum=.052*(.82+.36*mott);
        diffuseColor.rgb*=mix(1.,clamp(flWetLum/max(flLum,.004),.4,2.6),.85*stormWet*flWt);
        #if FL_GROUND_DETAIL == 0
        float humus=(1.-flWt)*(.22+.78*vRainCover)*(.58+.42*mott)*(1.-.7*flStone);
        vec3 turf=clamp(flFc/max(uForestMean,vec3(.008)),vec3(.39),vec3(1.75));
        diffuseColor.rgb*=mix(vec3(1.),turf*vec3(.66,.72,.67),humus*.73);
        diffuseColor.rgb*=1.-.32*vRainCover*(1.-.84*flWt);
        float contact=texture2D(rainBankShade,(rz-rainBankGrid.xy)*rainBankGrid.zw).r*(1.-flWt);
        float duff=(1.-flWt)*(.32+.46*mott+.20*vRainCover)*(1.-.55*flStone);
        float chips=clamp(.50*dot(turf,vec3(.27,.59,.14))+.95*flFa.b-.49,.12,1.45);
        vec3 hull=vec3(.117,.080,.048)*(.49+.81*chips)*mix(vec3(1.),turf,.53);
        diffuseColor.rgb=mix(diffuseColor.rgb,hull,duff*(.30+.54*contact));
        diffuseColor.rgb*=1.-contact*(.29+.16*(1.-flFa.r));
        vec4 oldLeaves=texture2D(rainOldLeaves,rz*.40+vec2(.17,-.11)*vRealPos.y+.18*vec2(mott,flFv));
        float traps=(1.-flWt)*(1.-.76*flStone)*smoothstep(.30,.72,.50*mott+.21*flFa.b+.25*contact+.17*vRainCover+.16*flN.y);
        float pressed=oldLeaves.a*traps*(.63+.18*contact);
        diffuseColor.rgb=mix(diffuseColor.rgb,oldLeaves.rgb*(.67+.31*flMask.a)*(1.-.28*contact),pressed);
        float bankCover=(1.-flWt)*(1.-.73*flStone)*smoothstep(.015,.30,1.-flN.y);
        float shelf=rBroad(vec2(rz.x*.32+rz.y*.14,vRealPos.y*.68+rz.y*.27)+.74*mott);
        float grove=smoothstep(.21,.81,.47*vRainCover+.36*shelf+.21*mott+.16*flFa.b);
        vec3 alderDuff=mix(vec3(.157,.094,.051),vec3(.083,.084,.049),grove);
        vec3 wideBark=clamp(texture2D(uForestCol,flUf2,1.).rgb/max(uForestMean,vec3(.008)),.39,1.82);
        alderDuff*=clamp(.30+.75*dot(wideBark,vec3(.24,.62,.14))+.28*flFa.b,.51,1.65)*mix(turf,wideBark,.41);
        float mantle=bankCover*(.28+.58*grove)*(1.-.36*contact);
        diffuseColor.rgb=mix(diffuseColor.rgb,alderDuff*mix(.66,1.08,flMask.a),mantle);
        diffuseColor.rgb*=1.-bankCover*.28*vRainCover*(.56+.44*shelf);
        vec2 flBedN=texture2D(uForestNrm,flUf).xy*2.-1.;
        flRealNormalW=normalize(flRealNormalW+(flT*flBedN.x+flB*flBedN.y)*(duff*(.46+.21*contact)+mantle*.36));
        #endif
        flRealNormalW=normalize(mix(flRealNormalW,flN,rainFilm*(.42+.28*seep)));
        flRealRough=mix(flRough,max(.24,flRough*.36),rainFilm);
        flRealRough=mix(flRealRough,max(.34,flRealRough*.72),stormWet*(1.-.6*vRainCover));`).replace(`#include <opaque_fragment>`,`float sheen=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6);
          outgoingLight+=vec3(.090,.112,.124)*stormLight*(1.+stormFlash)*max(rainFilm*rainFilm,stormWet*.35*(1.-.6*vRainCover))*sheen;
#include <opaque_fragment>`)},t.customProgramCacheKey=()=>o+`-damp-forest`,t.needsUpdate=!0,p.set(t,()=>{t.onBeforeCompile=n,t.customProgramCacheKey=i,t.needsUpdate=!0})}let h=0;return{update(){p.size||h++>90||t.getObjectByName(`terrain`)?.traverse(e=>{e instanceof i&&(Array.isArray(e.material)?e.material.forEach(m):m(e.material))})},dispose(){c.texture.dispose(),l?.dispose(),p.forEach(e=>e())}}}function be(e,t){let n=e.soft[t]/255;if(!n||!e.clayLag&&!e.fanEnd)return 0;let{hollow:r,cols:i,cell:a}=e,o=e.originX+t%i*a-r.x,s=e.originZ+Math.floor(t/i)*a-r.z,c=o*r.cos+s*r.sin,l=s*r.cos-o*r.sin;if(e.clayLag){let r=Math.round(.38/a)*i,o=(e.base[Math.min(e.base.length-1,t+r)]+e.base[Math.max(0,t-r)])*.5-e.base[t],s=l-.2*c-.3*Math.sin(1.9*c+.7)-.12*Math.sin(4*c-l),u=s+.67*Math.sin(.84*c+1.2)-.17,d=Math.max(1-P(.1,.41,Math.abs(s)),.86*(1-P(.07,.28,Math.abs(u)))),f=P(.08,.75,.39+3.8*o+.35*n-e.clayLag[t]/415);return P(.13,.7,n)*(.26+.74*f)*d}if(!e.pond[t])return 0;let u=r.level-e.base[t],d=1-P(.42,1.48,Math.abs(l+.39-.16*c)),f=1-P(.43,1.22,Math.abs(c+.66-.27*l)),p=(1-P(.22,.76,Math.abs(l-.98-.17*c)))*(1-P(.46,1.25,Math.abs(c-.12)));return Math.max(d*f,p)*P(-.16,-.049,u)*(1-P(.017,.049,u))*P(.1,.5,n)}var xe=`
float rh(vec2 p){vec3 v=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rh(i),rh(i+vec2(1,0)),f.x),mix(rh(i+vec2(0,1)),rh(i+1.),f.x),f.y);}`;function Se(e=ve()){let t=new l({color:16777215,roughness:.6,transparent:!0,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1});return t.name=`rain-churned-mud`,t.onBeforeCompile=t=>{t.uniforms.aggregateColor=e.color,t.uniforms.aggregateMean=e.mean,t.uniforms.scanBound=e.bound,t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec4 soilData; attribute vec3 coarseLoad; varying vec4 vSoil; varying float vCut,vRut,vSoft;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vSoil=vec4(position,soilData.x); vCut=position.y-soilData.y; vRut=coarseLoad.x; vSoft=soilData.w;`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>\nuniform sampler2D aggregateColor;uniform vec3 aggregateMean;uniform float scanBound; varying vec4 vSoil; varying float vCut,vRut,vSoft; ${xe}`).replace(`#include <color_fragment>`,`#include <color_fragment>
      vec2 p=vSoil.xz; float wet=vSoil.w;
      float mott=rn(p*2.2)*.55+rn(p*8.7)*.30+rn(p*37.)*.15;
      float grit=rn(p*120.);
      float cut=smoothstep(.003,.020,-vCut);
      float floorCut=smoothstep(.012,.024,-vCut);
      float bank=smoothstep(.002,.010,vCut);
      vec3 gn=normalize(cross(dFdx(vSoil.xyz),dFdy(vSoil.xyz)));
      float wall=smoothstep(.3,.7,1.-abs(gn.y))*cut*(1.-floorCut);
      vec3 mud=mix(vec3(.085,.060,.040),vec3(.165,.118,.076),mott)*(.88+.24*grit);
      if(scanBound>.5)mud*=clamp(texture2D(aggregateColor,p*.5).rgb/max(aggregateMean,vec3(.005)),.6,1.5);
      float clod=smoothstep(.35,.75,rn(p*46.)+.3*grit);
      mud=mix(mud,mud*vec3(1.62,1.48,1.30)*(.85+.3*clod),bank*.85);
      mud=mix(mud,mud*.78,wall);
      mud=mix(mud,mud*.62,cut);
      mud=mix(mud*vec3(1.42,1.36,1.28),mud,smoothstep(.25,.85,vSoft+(mott-.5)*.3));
      float rutWater=clamp(max(vRut*1.15,floorCut*.95),0.,1.)*smoothstep(.15,.5,vSoft);
      vec3 pool=vec3(.070,.052,.034)*(.88+.24*mott);
      diffuseColor.rgb=mix(mud,pool,rutWater*.6);
      diffuseColor.a=smoothstep(.06,.55,vSoft+(mott-.5)*.35)*(.88+.12*mott);if(diffuseColor.a<.005)discard;`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
roughnessFactor=mix(mix(.70,.38,wet)-.12*cut+.22*bank,.10,rutWater*.85);`)},t.customProgramCacheKey=()=>`alder-rain-churned-mud`,t}function Ce(e,t){let n=document.createElement(`canvas`);n.width=768,n.height=192;let i=n.getContext(`2d`),{x:a,z:o,level:s}=t.hollow,c=i.createLinearGradient(0,0,0,192);c.addColorStop(0,`#8296a1`),c.addColorStop(.62,`#a8b4b7`),c.addColorStop(.9,`#b7bcb1`),c.addColorStop(1,`#7c7b64`),i.fillStyle=c,i.fillRect(0,0,768,192);let l=i.getImageData(0,0,768,192);for(let e=0;e<192;e++)for(let t=0;t<768;t++){let n=(t/768-.5)*Math.PI*2,r=(1-e/192)*Math.PI/2,i=Math.cos(n)*Math.cos(r),a=Math.sin(n)*Math.cos(r),o=.95+.052*Math.sin(8*i+2*Math.cos(5*a))+.036*Math.cos(12*a+4*i),s=4*(e*768+t);for(let e=0;e<3;e++)l.data[s+e]=l.data[s+e]*o}i.putImageData(l,0,0);for(let t=0;t<768;t++){let n=(t/768-.5)*Math.PI*2,r=Math.cos(n),c=Math.sin(n),l=-.04;for(let t of[3,6,11,18,28,41,60])l=Math.max(l,Math.atan2(R(e.terrain,a+r*t,o+c*t)-s,t));let u=192*(1-l/(Math.PI/2));i.fillStyle=`#555747`,i.fillRect(t,u,1,193-u)}let u=e.solids.filter(e=>e.kind===`tree`).map(e=>({solid:e,dist:Math.hypot(e.position.x-a,e.position.z-o)})).filter(e=>e.dist<65&&e.dist>1).sort((e,t)=>t.dist-e.dist),f=241,p=()=>((f=Math.imul(1664525,f)+1013904223|0)>>>0)/4294967296;for(let{solid:e,dist:t}of u){let n=e.position.x-a,r=e.position.z-o,c=(Math.atan2(r,n)/(Math.PI*2)+.5)*768,l=e.position.y-s,u=e.collider.type===`capsule`?(e.collider.halfHeight+e.collider.radius)*2:8*e.scale,d=Math.max(5,Math.min(24,u*1.45)),f=e=>192*(1-Math.max(0,Math.atan2(e,t))/(Math.PI/2)),m=f(l+d),h=f(l),g=Math.max(2,Math.atan2(d*.23,t)*122),_=Math.min(1,t/85),v=23+p()*32;for(let e of[-768,0,768]){let t=c+e;if(!(t+g*2<0||t-g*2>768)){i.fillStyle=`hsl(32 16% ${15+_*28}%)`,i.fillRect(t-g*.055,m,g*.115,h-m+1);for(let e=0;e<9;e++){let n=e%2?1:-1,r=m+(h-m)*(.2+p()*.5);i.beginPath(),i.moveTo(t,r),i.lineTo(t+n*g*(.4+.55*p()),r-(h-m)*(.05+.15*p())),i.strokeStyle=`hsl(34 14% ${14+_*23}%)`,i.lineWidth=Math.max(.65,g*.04),i.stroke()}for(let e=0;e<60;e++){let e=p(),n=(p()*2-1)*Math.sqrt(Math.max(0,1-(e*2-1)**2));i.fillStyle=`hsl(${v+p()*10} ${20+p()*25}% ${16+p()*13+_*22}%)`,i.beginPath(),i.ellipse(t+n*g,m+(h-m)*(.02+e*.67),g*(.11+.24*p()),Math.max(1,(h-m)*(.025+.056*p())),0,0,Math.PI*2),i.fill()}}}}let m=new E(n);return m.colorSpace=r,m.wrapS=d,m}var we=`uniform float waterDrop;varying vec3 vWater;void main(){vec3 p=position;p.y-=waterDrop;vWater=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,Te=`${ce}
uniform vec3 stormLight;uniform float stormFlash,stormWet,tyreWave;uniform vec3 stormSun,stormSky;uniform sampler2D skyTrees;uniform highp sampler2D soilBed;uniform vec2 bedOrigin,poolCenter;uniform float rainTime,waterDrop,rainAmount;uniform vec4 wheelWakes[6];uniform vec4 waveWakes[${q.memory}];varying vec3 vWater;
${xe}
vec2 drops(vec2 pos,float t){vec2 base=floor(pos);vec2 d=vec2(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 id=base+vec2(float(i),float(j));float random=rh(id+13.71);float cycle=t*.77+random*9.;vec2 center=id+vec2(rh(id+floor(cycle)),rh(id+vec2(24.,-12.)+floor(cycle)));
vec2 delta=pos-center;float len=length(delta), age=fract(cycle);float phase=len-age*.68;float band=exp(-phase*phase*260.)*sin(phase*83.);d+=delta/max(.02,len)*band*(1.-age)*smoothstep(.015,.09,age); }return d;}
float tri(vec4 a,vec4 m,vec4 d,vec2 f,int k){return a[k]+max(f.x,f.y)*(m[k]-a[k])+min(f.x,f.y)*(d[k]-m[k]);}
void main(){vec2 xz=vWater.xz;vec2 cell=(xz-bedOrigin)*32.;ivec2 ij=ivec2(cell);vec2 f=fract(cell);
vec4 a=texelFetch(soilBed,ij,0),d=texelFetch(soilBed,ij+ivec2(1,1),0),m=texelFetch(soilBed,ij+(f.x>=f.y?ivec2(1,0):ivec2(0,1)),0);
vec2 bc=cell-.5;ivec2 b0=ivec2(floor(bc));vec2 bf=fract(bc);
float basin=mix(mix(texelFetch(soilBed,b0,0).b,texelFetch(soilBed,b0+ivec2(1,0),0).b,bf.x),mix(texelFetch(soilBed,b0+ivec2(0,1),0).b,texelFetch(soilBed,b0+ivec2(1,1),0).b,bf.x),bf.y);
if(basin<.35)discard;
float depth=tri(a,m,d,f,3)-waterDrop-tri(a,m,d,f,0);if(depth<=.0004)discard;
float margin=mix(smoothstep(.0003,.0015,depth),smoothstep(.0004,.006,depth),stormWet)*smoothstep(mix(.35,.3,stormWet),mix(.65,.85,stormWet),basin);float t=rainTime;vec3 view=normalize(cameraPosition-vWater);
float range=length(cameraPosition-vWater);float fade=1.-smoothstep(14.,45.,range);
vec2 rings=drops(xz*2.9,t)*rainAmount;vec2 ripple=rings*.10*fade;
float froth=0.;for(int k=0;k<6;k++){vec4 wake=wheelWakes[k];vec2 dv=xz-wake.xy;float dist=length(dv);float phase=dist-(.058+wake.z*1.52);float lobe=exp(-phase*phase*160.)*wake.w;ripple+=dv/max(.025,dist)*lobe*sin(phase*39.)*.42;froth=max(froth,lobe*(.55+.45*cos(phase*45.)));}
float swellGlint=0.;if(tyreWave>.5){float shoal=smoothstep(.014,.002,depth);for(int k=0;k<${q.memory};k++){vec4 wake=waveWakes[k];if(wake.w<=0.)continue;vec2 dv=xz-wake.xy;float dist=length(dv);
float sp=dist-(.1+wake.z*${q.speed.toFixed(2)});float crest=exp(-sp*sp*42.)*wake.w*${q.strength.toFixed(2)};
ripple+=dv/max(.04,dist)*crest*sin(sp*16.)*(.35+.6*shoal);froth=max(froth,crest*shoal*(.7+.3*rn(xz*18.+wake.z)));swellGlint=max(swellGlint,crest*(.55+1.6*shoal)*(.55+.45*sin(sp*16.+1.2))*fade);}}
ripple+=vec2(sin(xz.x*8.+xz.y*12.+t*2.5),sin(xz.y*14.-xz.x*6.+t*2.))*.006;
ripple*=margin;vec3 norm=normalize(vec3(ripple.x,1.,ripple.y));
float swirl=rn(xz*vec2(1.7,2.3)+vec2(t*.03,-t*.02)+1.3*rn(xz*.8));float silt=rn(xz*vec2(6.,9.)+swirl*2.);
vec3 clay=mix(vec3(.090,.060,.034),vec3(.131,.091,.054),.65*swirl+.35*silt);
float line=1.-smoothstep(.0012,.0045,depth);clay=mix(clay,clay*1.25+vec3(.012,.010,.006),line*.7);
clay*=mix(1.,.9,smoothstep(.006,.025,depth));
float cosine=clamp(dot(view,norm),0.,1.);float glance=pow(1.-cosine,4.);
float broken=.55+.45*rn(xz*vec2(2.3,3.1)+ripple*6.+vec2(t*.15,0.));
vec3 color=mix(clay,vec3(.25,.26,.27)*broken*(1.+stormFlash),(.03+.80*glance)*.85);
float ringGlow=smoothstep(.10,.55,length(rings))*fade;color+=vec3(.04)*ringGlow*(1.-.8*stormWet);
if(stormWet>0.){



vec3 r=reflect(-view,norm);r.y=abs(r.y);
vec2 suv=vec2(atan(r.z,r.x)/6.2831853+.5,clamp(asin(clamp(r.y,0.,1.))/1.5707963,.002,.998));
vec3 over=texture2D(skyTrees,suv).rgb;
float bright=dot(over,vec3(.2126,.7152,.0722));
float thickR;vec3 skyR=uPhoto>.5?photoSky(normalize(vec3(r.x,max(r.y,.03),r.z)),thickR)*.6:stormSky*(1.5+.8*broken);
over=mix(over*.3,skyR,smoothstep(.12,.2,bright));
over+=stormSky*1.6*pow(max(dot(r,stormSun),0.),18.);
over*=1.+stormFlash*1.4;
float fres=.02+.98*pow(1.-cosine,5.);
vec3 mirror=mix(clay*.4,over,clamp(.3+fres*1.4,0.,1.));
mirror+=stormSky*.15*ringGlow;
color=mix(color,mirror/max(stormLight,vec3(.05)),stormWet);
}
float churn=froth*smoothstep(.002,.019,depth)*smoothstep(.19,.77,rn(xz*20.+ripple*1.4));color=mix(color,vec3(.17,.145,.11),churn*.55);
color+=vec3(.15,.16,.17)*swellGlint*(1.+stormFlash);
gl_FragColor=vec4(color*stormLight,margin*.98);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`;function Ee(e,t,n,r,a,o,s=-2,c,l=ve(),d=[]){let f=c??ge(),p=te(e)?.values,m=new g,{cols:_,rows:v,cell:y,base:x,heights:S}=t,w=new C(new Float32Array(x.length*3),3).setUsage(u),E=new C(new Float32Array(x.length*3),3).setUsage(u),D=new C(new Float32Array(x.length*4),4),O=!!(t.fanEnd||t.clayLag),k=O?new Uint8Array(x.length*3):t.coarseLoad,j=1/0,M=1/0,N=-1/0,P=-1/0,ee=(e,t)=>{let n=t*_+e,r=(S[t*_+Math.min(_-1,e+1)]-S[t*_+Math.max(0,e-1)])/(2*y),i=(S[Math.min(v-1,t+1)*_+e]-S[Math.max(0,t-1)*_+e])/(2*y),a=1/Math.hypot(r,1,i);w.setY(n,S[n]),E.setXYZ(n,-r*a,a,-i*a)};for(let e=0;e<v;e++)for(let n=0;n<_;n++){let r=e*_+n;w.setXYZ(r,t.originX+n*y,S[r],t.originZ+e*y),ee(n,e),O&&(k[r*3]=(t.clayLag??t.coarseLoad)[r],k[r*3+2]=Math.round(255*be(t,r))),D.setXYZW(r,t.wet[r]/255,x[r],0,t.soft[r]/255),t.basin[r]&&(j=Math.min(j,w.getX(r)-y),N=Math.max(N,w.getX(r)+y),M=Math.min(M,w.getZ(r)-y),P=Math.max(P,w.getZ(r)+y))}let F=new A,I=me(t);F.setIndex(I.attribute),F.setDrawRange(0,I.count),F.setAttribute(`position`,w),F.setAttribute(`normal`,E),F.setAttribute(`soilData`,D),F.setAttribute(`coarseLoad`,new C(k,O?3:1,!0)),F.computeBoundingSphere();let L=new i(F,n);L.receiveShadow=!0,L.name=`churned-mud`,L.renderOrder=1,m.add(L);let z=he(t);m.add(z.mesh);let B=N>j?Ce(e,t):null,V=new h({uniforms:{skyTrees:{value:B},stormLight:K.light,stormFlash:K.flash,stormWet:K.wet,tyreWave:K.wave,stormSun:K.sun,stormSky:K.sky,...fe,rainTime:r,rainAmount:{value:1},waterDrop:{value:t.drop},wheelWakes:{value:a},waveWakes:{value:d.length?d:Array.from({length:q.memory},()=>new T)},soilBed:{value:null},bedOrigin:{value:new b(t.originX,t.originZ)},poolCenter:{value:new b(t.hollow.x,t.hollow.z)}},vertexShader:we,fragmentShader:Te,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),H=new A;if(B){let e=4*y,n=Math.max(2,Math.ceil((N-j)/e)+1),r=Math.max(2,Math.ceil((P-M)/e)+1),a=new Float32Array(n*r*3),o={originX:t.originX,originZ:t.originZ,cols:_,rows:v,cell:y,heights:t.tread,surfaces:t.surfaces};for(let t=0;t<r;t++)for(let r=0;r<n;r++){let i=Math.min(N,j+r*e),s=Math.min(P,M+t*e);a.set([i,R(o,i,s)+.0015,s],(t*n+r)*3)}let s=[];for(let e=0;e<r-1;e++)for(let t=0;t<n-1;t++){let r=e*n+t;s.push(r,r+n,r+n+1,r,r+n+1,r+1)}H.setAttribute(`position`,new C(a,3)),H.setIndex(s),H.computeBoundingSphere();let c=new i(H,V);c.renderOrder=2,c.name=`muddy-water`,m.add(c)}let U=t.revision;return{group:m,update(e=0){if(z.mesh.visible=e<1296,V.uniforms.waterDrop.value=t.drop,V.uniforms.rainAmount.value=p?.[`season.rain`]??1,B?V.uniforms.soilBed.value=f.get(t):f.has(t)&&f.get(t),U===t.revision||(U=t.revision,t.right<0))return;z.update(),I.refine(t.left,t.right,t.top,t.bottom)&&F.setDrawRange(0,I.count);let n=Math.max(0,t.left-1),r=Math.min(_-1,t.right+1),i=Math.max(0,t.top-1),a=Math.min(v-1,t.bottom+1);for(let e=i;e<=a;e++){for(let t=n;t<=r;t++)ee(t,e);let t=(e*_+n)*3,i=(r-n+1)*3;w.addUpdateRange(t,i),E.addUpdateRange(t,i)}w.needsUpdate=!0,E.needsUpdate=!0,t.clean()},dispose(){z.dispose(),F.dispose(),H.dispose(),V.dispose(),B?.dispose(),c||f.dispose()}}}function De(e){let t=new A,n=new C(new Float32Array(1728),3).setUsage(u),r=new C(new Float32Array(576),1).setUsage(u),a=[];for(let e=0;e<24;e++)for(let t=0;t<2;t++)for(let n=0;n<7;n++){let r=e*24+t*8+n,i=r+7+1;a.push(r,i,r+1,i,i+1,r+1)}t.setAttribute(`position`,n),t.setAttribute(`density`,r),t.setIndex(a),t.setDrawRange(0,0);let o=new h({transparent:!0,depthWrite:!1,side:2,forceSinglePass:!0,vertexShader:`attribute float density; varying float a; varying vec3 worldPoint;void main(){a=density;worldPoint=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:`varying float a;varying vec3 worldPoint;void main(){vec3 n=normalize(cross(dFdx(worldPoint),dFdy(worldPoint)));vec3 v=normalize(cameraPosition-worldPoint);float sheen=pow(1.-abs(dot(n,v)),2.);vec3 c=mix(vec3(.17,.13,.085),vec3(.42,.35,.27),sheen);gl_FragColor=vec4(c,min(1.,a*(.45+.45*sheen)));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}),s=new i(t,o);return s.name=`rain-displaced-water`,s.frustumCulled=!1,s.renderOrder=3,{mesh:s,update(i){let a=0;for(let t=0;t<Math.min(12,e.wakeSerial);t++){let o=e.wakeSerial-t,s=o%12*6,c=e.wakes,l=e.time-c[s+2],u=c[s+3];if(l>.26)break;if(l<=0||u<.09)continue;let d=c[s],f=c[s+1],p=c[s+4],m=c[s+5];if(Math.abs(i.position.x-d)>22||Math.abs(i.position.z-f)>22)continue;let h=e.at(d,f);if(h)for(let e=-1;e<=1;e+=2){let t=o*13.72+e*1.67,i=l/.26;for(let o=0;o<3;o++)for(let s=0;s<=7;s++){let c=s/7,g=o/2,_=Math.sin(Math.PI*c),v=.81+.19*Math.sin(t+s*2.45),y=(.034+l*(.65+u*1.85)*(.4+g*.6))*(.48+.52*_),b=(c-.49)*(.12+l*(.9+u))-.4*l,x=Math.max(0,l*(1.1+1.8*u)*_*g*v-4.905*l*l*g),S=a*24+o*8+s;n.setXYZ(S,d+p*e*y+m*b,h.surface(d,f)+.004+x,f+m*e*y-p*b),r.setX(S,u*_*(1-i*i)*(.33+.67*g)*v)}a++}}s.visible=a>0,t.setDrawRange(0,a*7*2*6),a&&(n.clearUpdateRanges(),r.clearUpdateRanges(),n.addUpdateRange(0,a*24*3),r.addUpdateRange(0,a*24),n.needsUpdate=!0,r.needsUpdate=!0)},dispose(){t.dispose(),o.dispose()}}}var Oe={amount:0,intensity:0,flash:0,wind:0,tier:1},ke={drops:[.45,.95],wind:[2.5,7],gust:.6,gustTime:3.5,fall:4,streak:1.1,splashes:260,splashReach:11},Ae=(e,t,n)=>e+(t-e)*n;function je(){let e={uStorm:{value:0},uPush:{value:new D},uWindNow:{value:new D},uCamVel:{value:new D},uStreak:{value:ke.streak},uFlash:{value:0}},t=new D,n=!1,r=0;return{uniforms:e,extra(e){return e.amount>0?Ae(ke.drops[0],ke.drops[1],e.intensity)*e.tier:0},update(i,a,o){let s=o.amount;if(e.uStorm.value=s,e.uFlash.value=s>0?Math.min(1.5,o.flash)*1.6:0,i>0){if(n){let n=e.uCamVel.value,r=Math.min(1,i*8);n.x+=((a.position.x-t.x)/i-n.x)*r,n.y+=((a.position.y-t.y)/i-n.y)*r,n.z+=((a.position.z-t.z)/i-n.z)*r,n.lengthSq()>3600&&n.set(0,0,0)}t.copy(a.position),n=!0}if(s<=0)return e.uWindNow.value.set(0,0,0),0;r+=i;let c=Ae(ke.wind[0],ke.wind[1],o.intensity),l=1+ke.gust*(.6*Math.sin(r*2*Math.PI/ke.gustTime)+.4*Math.sin(r*2*Math.PI/(ke.gustTime*2.7)+1.3)),u=c*Math.max(.2,l)*s,d=e.uWindNow.value;d.set(Math.cos(o.wind)*u,-ke.fall*s,Math.sin(o.wind)*u),e.uPush.value.addScaledVector(d,i);let f=e.uPush.value;return f.set(f.x%2600,f.y%1500,f.z%2600),Math.max(0,(l-1)/ke.gust)*o.intensity}}}var Me=`
attribute vec4 splash;
uniform float uLife;
uniform sampler2D coverMap;
uniform vec4 coverRect;
varying vec2 vUv;
varying float vAge;
varying float vShelter;
void main() {
  vUv = position.xy;
  vAge = splash.w / uLife;
  vShelter = texture2D(coverMap, (splash.xz - coverRect.xy) * coverRect.zw).r;
  
  vec3 toCam = normalize(cameraPosition - splash.xyz);
  vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), toCam));
  float size = 0.05 + 0.1 * vAge;
  vec3 p = splash.xyz + side * position.x * size + vec3(0.0, 1.0, 0.0) * (position.y + 0.5) * size * 0.9;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`,Ne=`
uniform float uStrength;
uniform float uFlash;
varying vec2 vUv;
varying float vAge;
varying float vShelter;
void main() {
  
  vec2 q = vUv * vec2(2.0, 2.0) + vec2(0.0, 1.0);
  float r = length(vec2(q.x, q.y * 1.6));
  float rim = exp(-pow((r - 0.35 - 0.55 * vAge) / 0.12, 2.0)) * step(0.0, q.y + 0.15);
  float a = rim * (1.0 - vAge) * (1.0 - vAge) * uStrength * (1.0 - 0.75 * vShelter);
  if (a < 0.004) discard;
  gl_FragColor = vec4(vec3(0.3, 0.34, 0.38) * (1.0 + uFlash), a);
  #include <colorspace_fragment>
}
`;function Pe(e,t){let n=ke.splashes,r=.28,a=new N(1,1),o=new v;o.index=a.index,o.setAttribute(`position`,a.getAttribute(`position`));let s=new Float32Array(n*4),c=new y(s,4);c.setUsage(u),o.setAttribute(`splash`,c),o.instanceCount=0;let l=new h({name:`storm-splash`,vertexShader:Me,fragmentShader:Ne,uniforms:{uLife:{value:r},uStrength:{value:0},uFlash:{value:0},coverMap:{value:t.map},coverRect:{value:t.rect}},transparent:!0,depthWrite:!1,side:2}),d=new i(o,l);d.name=`storm-splashes`,d.frustumCulled=!1,d.renderOrder=4;let f=90127,p=()=>((f=Math.imul(1664525,f)+1013904223|0)>>>0)/4294967296,m=new Float32Array(n).map(()=>p()*r),g=(t,n)=>{let r=Math.sqrt(p())*ke.splashReach,i=p()*Math.PI*2,a=n.position.x+Math.cos(i)*r,o=n.position.z+Math.sin(i)*r;s[t*4]=a,s[t*4+1]=R(e.terrain,a,o)+.01,s[t*4+2]=o};return{mesh:d,update(e,t,i,a){let u=i.amount>0?Math.round(n*i.tier):0;if(o.instanceCount=u,d.visible=u>0,u){l.uniforms.uStrength.value=i.amount*(.22+.2*i.intensity),l.uniforms.uFlash.value=Math.min(1.5,i.flash)*1.6;for(let n=0;n<u;n++)m[n]+=e,(m[n]>=r||s[n*4+3]===0)&&(m[n]=m[n]%r*.999,g(n,t)),s[n*4+3]=Math.max(1e-4,m[n]);c.needsUpdate=!0}},dispose(){o.dispose(),a.dispose(),l.dispose()}}}function Fe(e){let t=[],r=(e,n,r)=>{let i=e.clone();e.lerp(new S(n),r),t.push(()=>e.copy(i))},a=(e,n)=>{let r=e.intensity;e.intensity*=n,t.push(()=>{e.intensity=r})};if(e.traverse(e=>{if(e instanceof c&&e.name===`sun`?(a(e,.55),r(e.color,14804713,.62)):e instanceof o&&(a(e,1.3),r(e.color,13162463,.52)),e instanceof i&&e.material instanceof h){let n=e.material.uniforms;if(e.name===`forest-clouds`&&n.uShape){let n=e.material,r=n.fragmentShader;n.fragmentShader=r.replace(`if (alpha < 0.004) discard;`,``).replace(`gl_FragColor = vec4(color, alpha);`,`
          vec3 ceiling=mix(vec3(.24,.28,.31),vec3(.66,.70,.71),clamp(.23+.62*lit+.17*(1.-crossed),0.,1.));
          float lowDeck=smoothstep(.012,.13,d.y)*(.57+.37*thick);
          gl_FragColor=vec4(mix(color,ceiling,.89),max(alpha,lowDeck));`),n.needsUpdate=!0,t.push(()=>{n.fragmentShader=r,n.needsUpdate=!0})}if(n.uZenith&&n.uHorizon){let e=(e,r,i)=>{if(!n[e])return;let a=n[e].value,o=a.clone(),s=new S(r);a.lerp(new D(s.r,s.g,s.b),i),t.push(()=>{a.copy(o)})};e(`uZenith`,8557726,.93),e(`uHorizon`,12765903,.9),e(`uGlowColor`,13290434,.87);for(let e of[`uGlow`,`uSunDisc`]){let r=n[e];if(r){let e=r.value;r.value*=.16,t.push(()=>{r.value=e})}}}}}),e.fog instanceof n){let n=e.fog,i=n.far,a=n.near;r(n.color,10859706,.7),n.near=Math.min(a,48),n.far=Math.min(i,310),t.push(()=>{n.far=i,n.near=a})}return()=>t.reverse().forEach(e=>e())}function Ie(e){let t=e.terrain,n=Math.ceil(t.cols*t.cell/2)+1,r=Math.ceil(t.rows*t.cell/2)+1,i=new Uint8Array(n*r);for(let a of e.solids){if(a.kind!==`tree`)continue;let e=Math.min(6.5,Math.max(2.2,a.collider.type===`capsule`?(a.collider.halfHeight+a.collider.radius)*.69:a.scale*2.8)),o=(a.position.x-t.originX)/2,s=(a.position.z-t.originZ)/2,c=e/2;for(let e=Math.max(0,Math.ceil(s-c));e<=Math.min(r-1,Math.floor(s+c));e++)for(let t=Math.max(0,Math.ceil(o-c));t<=Math.min(n-1,Math.floor(o+c));t++){let r=Math.max(0,1-((t-o)**2+(e-s)**2)/c**2);i[e*n+t]=Math.max(i[e*n+t],Math.round(255*r))}}let o=new a(i,n,r,s);return o.minFilter=o.magFilter=x,o.needsUpdate=!0,{map:o,rect:new T(t.originX-1,t.originZ-1,1/(2*n),1/(2*r))}}function Le(e,t){let n=new g;n.name=`rain-weather`;let r=1450,a=2*r,o=new A,s=te(t)?.values,c=17843,d=()=>((c=Math.imul(1664525,c)+1013904223|0)>>>0)/4294967296,m=new Float32Array(a*4*3),_=new Float32Array(a*4*2),v=new Float32Array(a*4),y=[];for(let e=0;e<a;e++){let t=d()*26,n=d()*15,r=d()*26,i=d();for(let a=0;a<4;a++){let o=4*e+a;m.set([t,n,r],o*3),_.set([a%2?1:-1,a<2?0:1],o*2),v[o]=i}let a=4*e;y.push(a,a+1,a+2,a+2,a+1,a+3)}o.setAttribute(`position`,new C(m,3)),o.setAttribute(`tips`,new C(_,2)),o.setAttribute(`weight`,new C(v,1)),o.setIndex(y);let b={value:0},x=Ie(t),w=B(t),E=je(),O=new h({uniforms:{stormTime:b,coverMap:{value:x.map},coverRect:{value:x.rect},...E.uniforms,uBox:{value:new D(26,15,26)},uFade:{value:new T(.35,1.8,9,14)},uWide:{value:.5},uStrength:{value:-.1}},transparent:!0,depthWrite:!1,side:2,vertexShader:`attribute vec2 tips;attribute float weight;uniform float stormTime;uniform sampler2D coverMap;uniform vec4 coverRect;uniform float uStorm;uniform vec3 uPush;uniform vec3 uWindNow;uniform vec3 uCamVel;uniform float uStreak;uniform vec3 uBox;uniform vec4 uFade;uniform float uWide,uStrength;varying float a;varying float edge;void main(){vec3 box=uBox;vec3 drift=vec3(1.8+.5*weight,-10.-3.*weight,1.1);vec3 p=cameraPosition+mod(position+drift*stormTime+uPush*(.8+.4*weight)-cameraPosition+.5*box,box)-.5*box;vec3 vel=drift+uWindNow*(.8+.4*weight)-uCamVel*uStorm;float shelter=texture2D(coverMap,(p.xz-coverRect.xy)*coverRect.zw).r;float drip=shelter*smoothstep(.85,1.,weight);float range=length(p-cameraPosition);vec3 tail=vel*mix(.008,.005,drip)*(.7+weight)*(1.+uStorm*uStreak);vec4 mv=viewMatrix*vec4(p+tail*(2.*tips.y-1.),1.);vec2 tangent=(viewMatrix*vec4(vel,0.)).xy;mv.xy+=normalize(vec2(tangent.y,-tangent.x))*tips.x*max(.0038,-mv.z*.00056)*(1.+.55*drip)*(1.-.45*tips.y)*(1.+uStorm*uWide);gl_Position=projectionMatrix*mv;a=(.21+weight*.26)*smoothstep(uFade.x,uFade.y,range)*(1.-smoothstep(uFade.z,uFade.w,range))*(1.-tips.y*.65)*(1.-.83*shelter+.64*drip)*(1.+uStorm*uStrength);edge=tips.x;}`,fragmentShader:`uniform float uFlash,uStorm;varying float a;varying float edge;void main(){gl_FragColor=vec4(vec3(.63,.72,.76)*(1.-.35*uStorm)*(1.+uFlash),a*(1.-edge*edge));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}),j=o.clone(),M=O.clone();M.uniforms={...O.uniforms,uBox:{value:new D(64,30,64)},uFade:{value:new T(10,16,26,32)},uWide:{value:3},uStrength:{value:-.35}};let N=new i(j,M);N.name=`rain-far`,N.frustumCulled=!1,N.renderOrder=4,N.visible=!1,n.add(N);let P=new i(o,O);P.frustumCulled=!1,P.renderOrder=4,n.add(P);let ee=new k(1,0),F=new k(1,1),L=new l({color:6045737,roughness:.42,vertexColors:!0}),z=F.getAttribute(`position`),V=new Float32Array(z.count*3);for(let e=0;e<z.count;e++){let t=z.getX(e),n=z.getY(e),r=z.getZ(e),i=.82+.14*Math.sin(3.4*t-4.1*n+2*r)+.085*Math.cos(7*r+2*n);z.setXYZ(e,t*i+.12*n*n,n*(i+.1*t),r*i+.12*t*n);let a=.82+.14*n+.12*Math.sin(4*t+5*r);V.set([a+.06,a,a-.07],e*3)}F.setAttribute(`color`,new C(V,3));let H=new l({color:8085314,roughness:.16,metalness:.05,transparent:!0,opacity:.9}),U=new p(F,L,240),W=new p(ee,H,240);U.setColorAt(0,new S(1,1,1)),U.name=`rain-thrown-clay`,W.name=`rain-wheel-splash`;for(let e of[U,W])e.count=0,e.frustumCulled=!1,e.instanceMatrix.setUsage(u),n.add(e);W.renderOrder=3;let ne=De(e);n.add(ne.mesh);let re=Pe(t,x);n.add(re.mesh);let ie=!1,G=new f,K=new D(0,1,0),q=new D,ae=new S,oe=1;return{group:n,setShare(e){oe=e},update(t,n,i=Oe){b.value=e.time;let c=E.update(t,n,i),l=s?.[`season.rain`]??1;w.setRain(l*(.55+.45*i.amount*i.intensity),c),o.setDrawRange(0,6*Math.min(a,Math.round(r*(s?.[`season.rain`]??1)*oe*(1+E.extra(i))))),re.update(t,n,i,e),N.visible=i.amount>0,N.visible&&j.setDrawRange(0,6*Math.min(a,Math.round(r*(s?.[`season.rain`]??1)*oe*1.1*i.tier)));let u=(s?.[`season.splash`]??1)>=.5;u!==ie&&(ie=u,L.color.setHex(u?2891540:6045737),L.roughness=u?.2:.42,W.visible=!u);let d=u?.62:1;ne.update(n),U.count=0,W.count=0;let f=e.spray;for(let t=0;t<240;t++){let r=t*12,i=f[r+7];if(!i)continue;let a=e.time-f[r],o=f[r+5],s=f[r+10],c=a>=s,l=Math.max(0,a-s);if(a<0||c&&(!f[r+11]||l>=4))continue;let u=Math.min(a,s),p=f[r+1]+f[r+4]*u,m=f[r+2]+o*u-4.905*u*u,h=f[r+3]+f[r+6]*u;if(Math.abs(n.position.x-p)>26||Math.abs(n.position.z-h)>26)continue;let g=f[r+8]*Math.min(1,4-l);if(G.position.set(p,m,h),G.rotation.set(a*9+t,a*12,a*7),i===1&&G.quaternion.setFromUnitVectors(K,q.set(f[r+4],o-9.81*a,f[r+6]).normalize()),G.scale.set(g*(i===1?.63:.98+.34*Math.sin(t*4.13)),g*(i===1?1.62:.46+.19*Math.sin(t*2.77)),g*(i===1?.78:.74+.23*Math.cos(t*1.63))),c){let t=e.at(p,h);if(!t||t.water(p,h)>.002)continue;G.position.y=R(t,p,h)+g*.14,I(t,p,h,q),G.quaternion.setFromUnitVectors(K,q),G.rotateY(f[r+9]*6.28),G.scale.set(g*1.45,g*.34,g*1.04)}G.updateMatrix();let _=i===1?W:U;i===2&&U.setColorAt(U.count,ae.setRGB((.71+.28*f[r+9])*d,(.66+.32*f[r+9])*d,(.59+.37*f[r+9])*d)),_.setMatrixAt(_.count++,G.matrix)}U.count&&(U.instanceMatrix.needsUpdate=!0),U.count&&U.instanceColor&&(U.instanceColor.needsUpdate=!0),W.count&&(W.instanceMatrix.needsUpdate=!0)},dispose(){o.dispose(),j.dispose(),M.dispose(),O.dispose(),x.map.dispose(),ne.dispose(),re.dispose(),U.dispose(),W.dispose(),ee.dispose(),F.dispose(),L.dispose(),H.dispose()}}}function Re(e,t,n){let r={value:null},a={value:new T},o=new Map,s;function c(e,t){if(!(t instanceof i)||!t.material||Array.isArray(t.material)||o.has(t.material))return;let n=t.material,s=n.onBeforeCompile,c=n.customProgramCacheKey,l=c.call(n);n.onBeforeCompile=function(t,n){s.call(this,t,n),t.uniforms.rainFXGround=r,t.uniforms.rainFXGrid=a,t.vertexShader=`uniform highp sampler2D rainFXGround;uniform vec4 rainFXGrid;
        float keepDry(vec2 p){vec2 ij=(p-rainFXGrid.xy)*32.;if(any(lessThan(ij,vec2(0.)))||any(greaterThanEqual(ij,rainFXGrid.zw)))return 1.;return 1.-smoothstep(.035,.45,texelFetch(rainFXGround,ivec2(ij),0).g);}
`+t.vertexShader,e===`fx-dust`&&(t.vertexShader=t.vertexShader.replace(`float r = iCentre.w;`,`float r = iCentre.w * keepDry(c.xz) * .70;`).replace(`vLook = iLook;`,`vLook = vec4(iLook.rgb*vec3(.79,.76,.72),iLook.a*.28);`)),e===`low-dust`&&(t.vertexShader=t.vertexShader.replace(`vAlpha = uDust.y * aLife.y * life * near;`,`vAlpha = uDust.y * aLife.y * life * near * keepDry(centre.xz) * .22;`).replace(`float size = length(instanceMatrix[0].xyz);`,`float size = .69*length(instanceMatrix[0].xyz);`).replace(`vTint = instanceColor;`,`vTint = instanceColor*vec3(.77,.73,.68);`)),e===`fx-tracks`&&(t.vertexShader=t.vertexShader.replace(`vWorld = world.xyz;`,`vWorld = world.xyz;vInk*=keepDry(world.xz);`).replace(`vAlpha = ink *`,`vAlpha = keepDry(position.xz) * ink *`)),e===`fx-grit`&&(t.vertexShader=t.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
#ifdef USE_INSTANCING
transformed*=keepDry((modelMatrix*instanceMatrix[3]).xz);
#endif`))},n.customProgramCacheKey=()=>l+`-rainFX`+e,n.needsUpdate=!0,o.set(n,()=>{n.onBeforeCompile=s,n.customProgramCacheKey=c,n.needsUpdate=!0})}let l,u=0;function d(e){let t=e.onBeforeCompile,n=e.customProgramCacheKey,i=n.call(e);e.onBeforeCompile=function(e,n){t.call(this,e,n),e.uniforms.wetLeafGround=r,e.uniforms.wetLeafGrid=a,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
        uniform highp sampler2D wetLeafGround; uniform vec4 wetLeafGrid; varying float vWetLeaf;`).replace(`#include <project_vertex>`,`vWetLeaf=0.;
        #ifdef USE_INSTANCING
        if(vLeafFlight==0.){mat4 wm=modelMatrix*instanceMatrix; vec3 w=(wm*vec4(transformed,1.)).xyz;
        vec2 cell=(w.xz-wetLeafGrid.xy)*32.;if(all(greaterThanEqual(cell,vec2(0.)))&&all(lessThan(cell,wetLeafGrid.zw-1.))){
          ivec2 ij=ivec2(cell);vec2 f=fract(cell);vec2 aa=texelFetch(wetLeafGround,ij,0).rg, dd=texelFetch(wetLeafGround,ij+ivec2(1,1),0).rg;
          vec2 middle=texelFetch(wetLeafGround,ij+(f.x>=f.y?ivec2(1,0):ivec2(0,1)),0).rg;
          vec2 bed=aa+max(f.x,f.y)*(middle-aa)+min(f.x,f.y)*(dd-middle);
          vWetLeaf=smoothstep(.025,.45,bed.y)*(1.-smoothstep(.15,.32,abs(w.y-bed.x)));
          float settle=(bed.x+.0028+min(.0035,vLeafLift*.13)-w.y)*vWetLeaf;
          transformed+=inverse(mat3(wm))*vec3(0.,settle,0.);
        }vWetLeaf=max(vWetLeaf,.17+.31*smoothstep(-.7,.7,sin(w.x*.83+w.z*.24)+.56*sin(w.z*1.8-w.x*.35)));}
        #endif
        #include <project_vertex>`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vWetLeaf;`).replace(`#include <alphatest_fragment>`,`diffuseColor.rgb*=mix(vec3(.87,.91,.94),vec3(.53,.57,.60),vWetLeaf);
#include <alphatest_fragment>`).replace(`#include <metalnessmap_fragment>`,`roughnessFactor=mix(roughnessFactor,.37,vWetLeaf*.84);
#include <metalnessmap_fragment>`)},e.customProgramCacheKey=()=>i+`-settled-rain-leaf`,e.needsUpdate=!0,l=()=>{e.onBeforeCompile=t,e.customProgramCacheKey=n,e.needsUpdate=!0}}return{update(f){if(u++%15==0){l||e.getObjectByName(`forest-resting-leaves`)?.traverse(e=>{!l&&e instanceof i&&e.material.name===`forest-leaves`&&d(e.material)});let t=e.getObjectByName(`fx`);if(t!==s){for(let e of o.values())e();o.clear(),s=t,t?.traverse(e=>{e instanceof i&&!Array.isArray(e.material)&&(e.material.name===`view-dust`?c(`low-dust`,e):e.geometry.type===`TetrahedronGeometry`||e.name===`fx-grit`?c(`fx-grit`,e):(e.name===`fx-dust`||e.name===`fx-tracks`)&&c(e.name,e))})}}let p,m=576;for(let e of t){let t=(e.hollow.x-f.position.x)**2+(e.hollow.z-f.position.z)**2;t<m&&(m=t,p=e)}if(!p){a.value.z=0;return}let h=p;r.value=n.get(h),a.value.set(h.originX,h.originZ,h.cols,h.rows)},dispose(){l?.();for(let e of o.values())e()}}}function ze(e){let t=V(e),n=[],r=[],i=[],a=[7566147,5858616,8946514,8679497,5462326].map(e=>new S(e)),o=new S(6377536);function s(e,t,i,a,o){return r.push(a.r*o,a.g*o,a.b*o),n.push(e,t,i),n.length/3-1}for(let e=0;e<3;e++){let n=e*2.4+t.range(-.4,.4),r=Math.cos(n),c=Math.sin(n),l=t.range(.36,.8),u=t.range(.36,.73),d=a[t.int(0,4)],f=-1;for(let e=0;e<=6;e++){let a=e/6,p=r*l*a,m=c*l*a,h=-.018+u*Math.sin(a*2.24),g=s(p-c*.004,h,m+r*.004,o,.82);if(s(p+c*.004,h,m-r*.004,o,1.12),f>=0&&i.push(f,f+1,g,g,f+1,g+1),f=g,!(e<2))for(let r=-1;r<=1;r++){let a=n+(e%2?1:-1)*(.84+r*.82),o=Math.cos(a),c=Math.sin(a),l=t.range(.087,.16),u=l*t.range(.22,.34),f=s(p,h,m,d,.74);s(p+l*.48*o-c*u,h+.019,m+l*.48*c+o*u,d,1.03),s(p+l*.52*o,h+.027,m+l*.52*c,d,1.32),s(p+l*.48*o+c*u,h+.005,m+l*.48*c-o*u,d,.83),s(p+l*o,h-t.range(.004,.035),m+l*c,d,.93),i.push(f,f+1,f+2,f,f+2,f+3,f+1,f+4,f+2,f+2,f+4,f+3)}}}let c=new A;return c.setAttribute(`position`,new C(new Float32Array(n),3)),c.setAttribute(`color`,new C(new Float32Array(r),3)),c.setIndex(i),c.computeVertexNormals(),c}function Be(t){let n=V(t.seed^601360),i=U(t.seed^8455),a=new e().load(`./seasons/rain/verge-scans.png`);a.colorSpace=r;let o=new j({map:a,vertexColors:!0,side:2,alphaTest:.42}),s=new g;o.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace(`#include <color_fragment>`,`#include <color_fragment>
      vec3 bankSky=vec3(.010,.012,.009)+sqrt(max(diffuseColor.rgb,vec3(0.)))*vec3(.57,.55,.48);
      diffuseColor.rgb=mix(diffuseColor.rgb,bankSky,.57);`)},o.customProgramCacheKey=()=>`rain-floor-overcast`,s.name=`rain-scan-banks`;let c=t.trails[0],l=c.points,d=[10654324,9340524,10786685,8424828].map(e=>new S(e)),m=[];for(let e=1;e<l.length/3-1;e++){let r=e*3,a=l[r+3]-l[r-3],o=l[r+5]-l[r-1],s=Math.hypot(a,o);if(!(s<.01))for(let u of[-1,1]){let d=(c.widths?.[e]??c.width)*.5,f=n.range(.87,7.2),p=d+f+Math.max(0,f-4.8)**2*1.52,h=l[r]-u*o/s*p,g=l[r+2]+u*a/s*p,_=i.value(h*.079,g*.13);if(_<-.45||n.float()>.77)continue;let v=_>.34?0:_<-.22?2:1;for(let e=0,i=n.int(2,8);e<i;e++){let i=n.range(-2.1,2.1),c=u*Math.max(d+.7,p+n.range(-1,1.7)),f=l[r]+(a*i-o*c)/s,h=l[r+2]+(o*i+a*c)/s,g=e===0&&Math.abs(c)>d+3.7&&_>.28&&n.chance(.32);m.push({x:f,y:R(t.terrain,f,h)-.012,z:h,spin:n.range(0,Math.PI*2),size:n.range(.64,1.46)*(g?.84:1),kind:g?3:n.chance(.74)?v:n.int(0,2),light:n.range(.67,1.19)})}}}let h=[[1.24,.51],[.68,.5],[.49,.31],[1.18,1.37]].map(([e,t],n)=>{let r=[],i=[],a=[],c=[],l=[];for(let o=0;o<3;o++){let s=o*Math.PI/3,u=Math.cos(s),d=Math.sin(s),f=r.length/3;for(let[s,l]of[[0,0],[1,0],[0,1],[1,1]]){let f=(s-.5)*e;r.push(u*f,l*t,d*f),i.push(u*(s-.5)*.65,.92,d*(s-.5)*.65);let p=.49+.46*l;c.push(p,p,p),a.push((n%2+(o===1?1-s:s)*.986+.007)*.5,(1-Math.floor(n/2)+l*.986+.007)*.5)}l.push(f,f+2,f+1,f+2,f+3,f+1)}let d=new A;for(let[e,t,n]of[[`position`,r,3],[`normal`,i,3],[`color`,c,3],[`uv`,a,2]])d.setAttribute(e,new C(new Float32Array(t),n));d.setIndex(l);let f=new p(d,o,m.filter(e=>e.kind===n).length);return f.name=`rain-bank-scan-${n}`,f.instanceMatrix.setUsage(u),f.count=0,f.frustumCulled=!1,f.receiveShadow=!0,s.add(f),f}),_=new f,v=new S,y=1/0,b=1/0;return{group:s,update(e){let t=e.position.x,n=e.position.z;if(!(Math.abs(t-y)+Math.abs(n-b)<1.2)){y=t,b=n;for(let e of h)e.count=0;for(let e of m){let r=(e.x-t)**2+(e.z-n)**2,i=e.light>.98&&e.kind!==2?48:37;if(r>i*i)continue;let a=h[e.kind],o=e.size*Math.min(1,(i*i-r)/(i*15-56.25));_.position.set(e.x,e.y,e.z),_.rotation.y=e.spin,_.scale.setScalar(o),_.updateMatrix(),a.setMatrixAt(a.count,_.matrix),a.setColorAt(a.count++,v.copy(d[e.kind]).multiplyScalar(e.light))}for(let e of h)e.instanceMatrix.needsUpdate=!0,e.instanceColor&&(e.instanceColor.needsUpdate=!0)}},dispose(){for(let e of h)e.geometry.dispose(),e.dispose();a.dispose(),o.dispose()}}}function Ve(t){let n=new g,a=[],o=`./seasons/rain/`;n.name=`rain-rooted-understorey`;let s=new e().load(o+`bank-understorey.webp`);s.colorSpace=r;let c=new j({map:s,vertexColors:!0,side:2,alphaTest:.36});c.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace(`#include <color_fragment>`,`#include <color_fragment>
      vec3 leafLight=sqrt(max(diffuseColor.rgb,vec3(0.)))*vec3(.59,.55,.48);
      diffuseColor.rgb=mix(diffuseColor.rgb,leafLight,.45);`)};let l=[14270878,12367759,13943207,11841684].map(e=>new S(e)),d=new Map;for(let e of t){let t=Math.floor(e.x/16),n=d.get(t);n||(n=[],d.set(t,n)),n.push(e)}let m=!1,h=1/0,v=1/0,y=1/0;new W().load(o+`bank-understorey.glb`,e=>{e.scene.traverse(e=>{if(!(e instanceof i))return;let r=e.geometry;for(let t of Array.isArray(e.material)?e.material:[e.material])t.dispose();let o=[`fern0`,`dock0`,`branch0`,`moss0`].indexOf(e.name);if(m||o<0){r.dispose();return}let s=r.getAttribute(`position`),l=r.getAttribute(`normal`),d=new Float32Array(s.count*3);r.computeBoundingBox();let f=Math.max(.025,r.boundingBox.max.y);for(let e=0;e<s.count;e++){let t=.67+.21*Math.max(0,l.getY(e))+.24*Math.min(1,Math.max(0,s.getY(e)/f));d.set([t,t*.98,t*.94],e*3)}r.setAttribute(`color`,new C(d,3));let g=new p(r,c,t.filter(e=>e.kind===o).length);g.name=`rain-rooted-`+e.name,g.instanceMatrix.setUsage(u),g.count=0,g.frustumCulled=!1,n.add(g),a[o]=g,h=1/0})},void 0,e=>console.warn(`Rain bank scans unavailable; retaining the card layer.`,e));let b=new D(0,1,0),x=new D,w=new D,T=new _,E=new f,O=new S;return{group:n,update(e){let{x:t,z:n}=e.position;e.getWorldDirection(w);let r=Math.hypot(w.x,w.z),i=Math.atan2(w.z,w.x);if(!(Math.abs(t-h)+Math.abs(n-v)<1.05&&Math.abs(i-y)<.085)){y=i,h=t,v=n;for(let e of a)e&&(e.count=0);for(let e=Math.floor((t-27)/16);e<=Math.floor((t+27)/16);e++)for(let i of d.get(e)??[]){let e=a[i.kind];if(!e||Math.abs(i.x-t)>27)continue;let o=(t-i.x)**2+(n-i.z)**2;if(o>=729)continue;let s=i.x-t,c=i.z-n,u=(s*w.x+c*w.z)/Math.max(.001,r);if(r>.75&&(u<-3.3||Math.abs(s*w.z-c*w.x)/r>1.55*Math.max(0,u)+4.4))continue;let d=i.size*Math.min(1,(729-o)/245);x.set(i.nx,i.ny,i.nz),i.kind===0&&x.lerp(b,.52).normalize(),E.quaternion.setFromUnitVectors(b,x).multiply(T.setFromAxisAngle(b,i.yaw)),E.scale.setScalar(d),E.position.set(i.x,i.y-d*(i.kind===3?.029:.013),i.z),E.updateMatrix(),e.setMatrixAt(e.count,E.matrix),e.setColorAt(e.count++,O.copy(l[i.kind]).multiplyScalar(i.light))}for(let e of a)e&&(e.instanceMatrix.clearUpdateRanges(),e.instanceMatrix.addUpdateRange(0,e.count*16),e.instanceMatrix.needsUpdate=!0,e.instanceColor&&(e.instanceColor.clearUpdateRanges(),e.instanceColor.addUpdateRange(0,e.count*3),e.instanceColor.needsUpdate=!0))}},dispose(){m=!0;for(let e of a)e&&(e.dispose(),e.geometry.dispose());c.dispose(),s.dispose()}}}function He(e,t,n){let r=new g;r.name=`rain-bank-cover`;let a=V(t.seed^52164210),o=t.trails[0],s=[],c=[13219734,13026981,11378562,13085836].map(e=>new S(e));for(let e=1;e<o.points.length/3-1;e+=a.int(1,4)){let n=o.points,r=e*3,i=n[r+3]-n[r-3],c=n[r+5]-n[r-1],l=Math.hypot(i,c);if(l<.001)continue;let u=a.chance(.5)?1:-1,d=(o.widths?.[e]??o.width)*.5+a.range(.97,5.6),f=a.int(4,9),p=a.int(0,3);for(let e=0;e<f;e++){let e=(d+a.range(-.45,1.24))*u,o=a.range(-2.3,2.3),f=n[r]+(o*i-e*c)/l,m=n[r+2]+(o*c+e*i)/l,h=L(t.terrain,f,m);(h===`grass`||h===`loam`||h===`hardpack`||h===`gravel`)&&s.push({x:f,y:R(t.terrain,f,m)-.009,z:m,angle:a.range(0,Math.PI*2),size:a.range(.61,1.26),tint:a.chance(.77)?p:a.int(0,3)})}}let d=H({fronds:4,length:[.34,.68],upright:.72,base:[.078,.065,.037],col:[.21,.24,.091],tip:[.36,.36,.137]})(a,{low:!0,quality:`high`}).build(),m=new l({vertexColors:!0,roughness:.54}),h=new p(d,m,s.length);h.name=`rain-verge-bracken`,h.instanceMatrix.setUsage(u),h.count=0,h.frustumCulled=!1,h.receiveShadow=!0,s.length&&h.setColorAt(0,c[0]);let _=ze(t.seed^11393),v=new l({vertexColors:!0,roughness:.83,side:2}),y=new p(_,v,s.length);y.name=`rain-verge-bramble`,y.count=0,y.frustumCulled=!1,y.receiveShadow=!0,y.instanceMatrix.setUsage(u),s.length&&y.setColorAt(0,c[0]),r.add(h,y);let b=new Map;function x(t){let n=e.getObjectByName(t)?.material;if(!(n instanceof l)||b.has(n))return;let r=n.onBeforeCompile,i=n.customProgramCacheKey,a=i.call(n);n.onBeforeCompile=function(e,t){r.call(this,e,t),e.uniforms.uFlGlow&&(e.uniforms.uFlGlow={value:.43}),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying float rainShelter;`).replace(`#include <project_vertex>`,`#include <project_vertex>
        rainShelter=clamp(.15+.64*smoothstep(.7,12.,position.y)+.21*sin(position.y*.63+position.x*.79+position.z*.35),0.,1.);`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying float rainShelter;`).replace(`#include <opaque_fragment>`,`float ochre=smoothstep(.03,.29,(diffuseColor.r-diffuseColor.b)/max(.035,diffuseColor.r+diffuseColor.g));
        float luma=dot(outgoingLight,vec3(.26,.65,.09));outgoingLight=mix(outgoingLight,vec3(luma)*vec3(.98,1.0,.97),(.05+.10*(1.-rainShelter))*ochre);
        outgoingLight*=mix(vec3(.88,.91,.92),vec3(.60,.66,.67)+vec3(.34,.28,.21)*rainShelter,ochre);
#include <opaque_fragment>`)},n.customProgramCacheKey=()=>a+`-rain-low-crown`,n.needsUpdate=!0,b.set(n,()=>{n.onBeforeCompile=r,n.customProgramCacheKey=i,n.needsUpdate=!0})}let C=new f,w,T,E=1/0,D=1/0,O=0,k,A;return{group:r,update(a){if(O++%24==0){let a=e.getObjectByName(`cover`);r.visible=a instanceof i&&a.material.name===`view-cover`,r.visible?(w||(w=Be(t),T=Ve(n()),r.add(w.group,T.group)),x(`real-tree-foliage`),x(`real-tree-pictures`)):b.size&&(b.forEach(e=>e()),b.clear());let o=e.getObjectByName(`ridges`);if(o instanceof i&&o!==A&&o.material instanceof j&&o.material.name===`view-ridges`){k?.(),A=o;let e=o.material,t=e.clone();t.onBeforeCompile=(t,n)=>{e.onBeforeCompile(t,n),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 rainHills;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
rainHills=position;`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 rainHills;`).replace(`#include <color_fragment>`,`#include <color_fragment>
            vec3 facet=normalize(cross(dFdx(rainHills),dFdy(rainHills)));float dist=length(rainHills-cameraPosition);
            float veil=smoothstep(1250.,4400.,dist);float face=dot(facet,normalize(vec3(-.46,.74,.49)));
            float layer=clamp(.31+.31*veil+.08*face,0.,1.);
            float lum=dot(diffuseColor.rgb,vec3(.21,.72,.07));diffuseColor.rgb=mix(vec3(lum)*vec3(.85,.88,.86),vec3(.56,.57,.56),layer);`)},t.customProgramCacheKey=()=>e.customProgramCacheKey()+`-rain-ranges`,o.material=t,k=()=>{o.material===t&&(o.material=e),t.dispose()}}}if(r.visible&&T?.update(a),!(!r.visible||Math.abs(a.position.x-E)+Math.abs(a.position.z-D)<.8)){w?.update(a),E=a.position.x,D=a.position.z,h.count=0,y.count=0;for(let e of s){let t=(e.x-E)**2+(e.z-D)**2;if(t>=961)continue;let n=e.size*Math.min(1,(961-t)/385);C.position.set(e.x,e.y,e.z),C.rotation.y=e.angle,C.scale.setScalar(n),C.updateMatrix();let r=e.angle<2.31?y:h;r.setMatrixAt(r.count,C.matrix),r.setColorAt(r.count++,c[e.tint])}h.instanceMatrix.needsUpdate=!0,h.instanceColor&&(h.instanceColor.needsUpdate=!0),y.instanceMatrix.needsUpdate=!0,y.instanceColor&&(y.instanceColor.needsUpdate=!0)}},dispose(){k?.(),w?.dispose(),T?.dispose(),b.forEach(e=>e()),y.dispose(),_.dispose(),v.dispose(),h.dispose(),d.dispose(),m.dispose()}}}var Ue=[.72,.22,.4,.22];function We(e){let t=e.trails[0],n=t.points,r=V(e.seed^77984553),i=U(e.seed^226489),a=[];for(let o=1;o<n.length/3-1;o++){let s=o*3,c=n[s+3]-n[s-3],l=n[s+5]-n[s-1],u=Math.hypot(c,l),d=(t.widths?.[o]??t.width)*.5;if(!(u<.01))for(let f of[-1,1]){let p=i.value(n[s]*.098+f*9,n[s+2]*.12),m=r.chance(.71)?r.range(.65,3.6):r.range(3.6,11.8),h=r.int(2,5)+(p>.06?3:0);for(let i=0;i<h;i++){let h=i===0&&r.chance(.61)?2:r.chance(.29+.24*p)?0:r.chance(.51)?3:1,g=r.range(.83,1.7)*(h===1||h===3?1.39:1.1),_=g*Ue[h],v=f*(d+Math.max(.65+_,m+r.range(-1.3,1.65))),y=r.range(-1.3,1.3),b=n[s]+(c*y-l*v)/u,x=n[s+2]+(l*y+c*v)/u,S=!0;for(let e=Math.max(0,o-12);e<Math.min(n.length/3-1,o+12);e++){let r=e*3,i=n[r+3]-n[r],a=n[r+5]-n[r+2],o=Math.min(1,Math.max(0,((b-n[r])*i+(x-n[r+2])*a)/Math.max(1e-4,i*i+a*a))),s=(t.widths?.[e]??t.width)*(1-o)+(t.widths?.[e+1]??t.width)*o;if(Math.hypot(b-n[r]-o*i,x-n[r+2]-o*a)<s*.5+_+.5){S=!1;break}}if(!S)continue;let C=I(e.terrain,b,x,{x:0,y:1,z:0});C.y<.44||h===0&&C.y<.64||a.push({x:b,y:R(e.terrain,b,x),z:x,nx:C.x,ny:C.y,nz:C.z,kind:h,size:g,yaw:r.range(0,2*Math.PI),light:r.range(.77,1.23)*(1+.16*p),reach:_})}}}return a}function Ge(e){let t=.36,n=Math.floor(Math.min(...e.map(e=>e.x),0))-4,r=Math.floor(Math.min(...e.map(e=>e.z),0))-4,i=Math.ceil((Math.max(...e.map(e=>e.x),n)+4-n)/t),o=Math.ceil((Math.max(...e.map(e=>e.z),r)+4-r)/t),c=new Uint8Array(i*o);for(let a of e){let e=(a.x-n)/t-.5,s=(a.z-r)/t-.5,l=(.48+a.reach*1.18)/t;for(let t=Math.max(0,Math.ceil(s-l));t<=Math.min(o-1,Math.floor(s+l));t++)for(let n=Math.max(0,Math.ceil(e-l));n<=Math.min(i-1,Math.floor(e+l));n++){let r=Math.max(0,1-((n-e)**2+(t-s)**2)/(l*l)),a=t*i+n;c[a]=Math.round(255-(255-c[a])*(1-.67*r*r))}}let l=new a(c,i,o,s);return l.minFilter=l.magFilter=x,l.unpackAlignment=1,l.needsUpdate=!0,{texture:l,grid:new T(n,r,1/(i*t),1/(o*t))}}var Ke=.031,qe=.004;function Je(e,t){let n=F*2,r=new C(new Float32Array(n*3),3),a=new C(new Float32Array(n*4),4),o=new C(new Float32Array(n*2),2),s=new C(new Float32Array(n*3),3);for(let e=0;e<n;e++)s.setY(e,1);for(let e of[r,a,o])e.setUsage(u);let c=new C(new Uint16Array(F*6),1);c.setUsage(u);let d=new A;d.setAttribute(`position`,r),d.setAttribute(`color`,a),d.setAttribute(`normal`,s),d.setAttribute(`track`,o),d.setIndex(c),d.setDrawRange(0,0);let f=new l({vertexColors:!0,transparent:!0,depthWrite:!1,roughness:.55,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});f.name=`rain-tyre-tracks`,f.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec2 track; varying vec2 vTrack;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vTrack = track;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec2 vTrack;`).replace(`#include <color_fragment>`,`#include <color_fragment>
      float across=abs(vTrack.y-.5)*2.;
      float chevron=step(.5,fract(vTrack.x*17.+across*.9));
      diffuseColor.a*=(1.-smoothstep(.75,1.,across))*(.72+.28*chevron);
      diffuseColor.rgb*=.85+.3*chevron;`)},f.customProgramCacheKey=()=>`alder-rain-tyre-tracks`;let p=new i(d,f);p.name=`tyre-tracks`,p.renderOrder=1,p.frustumCulled=!1;let m=new Int32Array(2),h=new Float64Array(2),g=-1,_=()=>{let n=e.trackSerial,i=Math.max(1,n-F+1),s=r.array,l=a.array,u=o.array,f=c.array,_=0,v=0;m.fill(-1);for(let r=i;r<=n;r++){let n=r%F*7,i=e.tracks,a=i[n],o=i[n+2],c=i[n+3],d=i[n+4],p=i[n+5],g=i[n+6],y=d%2,b=d>=2;if(b)h[y]=0;else if(m[y]>=0){let e=m[y]*3;h[y]=h[y]+Math.hypot(a-(s[e]+s[e+3])/2,o-(s[e+2]+s[e+5])/2)}for(let e=0;e<2;e++){let n=e?1:-1,r=a-g*Ke*n,i=o+p*Ke*n,d=_+e;s[d*3]=r,s[d*3+1]=R(t,r,i)+qe,s[d*3+2]=i,l[d*4]=.065,l[d*4+1]=.046,l[d*4+2]=.03,l[d*4+3]=Math.min(1,c*1.4)*.95,u[d*2]=h[y],u[d*2+1]=e}if(!b&&m[y]>=0){let e=m[y],t=_,n=v*6;f[n]=e,f[n+1]=e+1,f[n+2]=t,f[n+3]=e+1,f[n+4]=t+1,f[n+5]=t,v++}m[y]=_,_+=2}r.needsUpdate=a.needsUpdate=o.needsUpdate=c.needsUpdate=!0,d.setDrawRange(0,v*6),p.visible=v>0,g=n};return _(),{mesh:p,update(){e.trackSerial!==g&&_()},dispose(){d.dispose(),f.dispose()}}}var Ye=`
uniform sampler2D uMap;
uniform float uFade, uNear, uTime, uDetail, uBolt, uU0, uTiles;
varying float vElevation;
uniform vec3 uCam;
uniform vec4 uFlash;
varying vec2 vUv;
varying vec3 vWorld;

float hash(vec2 p) {
  vec3 q = fract(p.xyx * vec3(.1031,.1030,.0973));
  q += dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p) {
  vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
void main() {
  vec4 texel=texture2D(uMap,vUv);
  if(texel.a < .005) discard;
  vec3 d=normalize(vWorld-uCam);
  vec2 ring=normalize(d.xz);
  float h=d.y;
  vec2 base=ring*3.7+vec2(uTime*.009,-uTime*.004);
  float bank=noise(base);
  float y=ring.y;
  
  vec2 p=vec2(9.2*(y+.22*(3.*y-4.*y*y*y)+.16*ring.x)+uTime*.014,
              h*23.+2.5*(ring.x*ring.x-y*y)-uTime*.009);
  float scud=noise(p);
  for(int i=1;i<4;i++) {
    if(float(i)>=uDetail) break;
    p=mat2(1.8,1.,-1.,1.8)*p+7.1;
    scud+=(noise(p)-.5)*exp2(-float(i));
  }
  
  float ceiling=.126+.09*(bank-.5)+.079*(scud-.5);
  float top=smoothstep(ceiling-.103,ceiling+.039,h);
  float curtain=smoothstep(.27,.82,noise(ring*5.2+vec2(uTime*.011+h*.85,h*.8)));
  float streak=noise(ring*76.+vec2(h*5.+uTime*.07,h*3.));
  float rain=curtain*(.42+.18*streak);
  float foot=1.-smoothstep(-.19,.035,h);
  float shreds=smoothstep(.48,.86,scud)*(1.-smoothstep(.02,.14,abs(h-ceiling+.06)));
  
  float Y=dot(texel.rgb,vec3(.213,.715,.072));
  float relief=Y/(Y+.12);
  
  relief = mix(.35, relief, smoothstep(-4., 3., vElevation));
  vec3 rock=mix(vec3(.029,.037,.046),vec3(.012,.018,.023),uNear);
  rock*=.28+relief*1.9;
  vec3 air=vec3(.085,.102,.12)*(.73+.37*bank+.17*scud);
  rock=mix(rock,air,clamp(.36*foot+rain*.65+shreds*.67,0.,.9));
  if(uBolt>0.) {
    vec2 toFlash=normalize(uFlash.xz-uCam.xz);
    float facing=pow(max(dot(toFlash,ring),0.),10.);
    rock+=vec3(.10,.12,.15)*uBolt*facing*(.25+.75*relief)*(.5+.5*uNear);
  }
  
  
  
  float turn = uU0 + vUv.x / uTiles;
  float massif = 1. - smoothstep(.065, .17, min(turn, 1.-turn));
  float shore = smoothstep(-6., 3., vElevation);
  float transmission = (1.-top) * massif * (.30 + .70 * shore);
  gl_FragColor=vec4(rock,texel.a*uFade*transmission);
  #include <colorspace_fragment>
}
`;function Xe(e){let t={value:1},n={value:0},r=null,a=[],o=[],s=null,c=!1;function l(e){s!==e&&(s&&(s.visible=c),s=e,s&&(c=s.visible,s.visible=!1))}function u(){for(let e of a)e.mesh.material=e.original,e.mesh.renderOrder=e.order,e.weather.dispose();for(let e of o)e.visible=!0;a.length=o.length=0,r=null}return{detail:t,bolt:n,restore(){u(),l(null)},bindEdge:l,bind(s){s!==r&&(u(),r=s,s?.traverse(r=>{if(!(r instanceof i))return;if(r.name===`backdrop-photo-far-depth`){o.push(r),r.visible=!1;return}let s=r.name===`backdrop-photo-near`;if(!s&&r.name!==`backdrop-photo-far`)return;let c=r.material,l=new h({name:`storm-range`,vertexShader:c.vertexShader,fragmentShader:Ye,uniforms:{...c.uniforms,uCam:e.uCam,uTime:e.uTime,uFlash:e.uFlash,uDetail:t,uBolt:n},side:2,forceSinglePass:!0,transparent:!0,depthWrite:!1});a.push({mesh:r,original:c,order:r.renderOrder,weather:l}),r.material=l,r.renderOrder=s?-2:-3}))}}}var Ze=1218,Qe=1150,$e=`
uniform float uDepthAt;
varying vec3 vWorld;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
  float zv = -uDepthAt;
  float ndc = (projectionMatrix[2][2] * zv + projectionMatrix[3][2]) / (-zv);
  gl_Position.z = ndc * gl_Position.w;
}
`,et=`
uniform vec3 uEye;
uniform float uFade;
uniform float uTime;
uniform vec2 uWind;
uniform vec3 uDark;
uniform vec3 uHorizon;
uniform vec3 uLit;
uniform vec4 uFlash;
uniform vec3 uFlashColor;
uniform float uCurtain;
uniform float uScud;
uniform vec3 uCam;

uniform vec3 uLie;
varying vec3 vWorld;
${se}
void main() {
  vec3 rel = vWorld - uEye;
  float hd = length(rel.xz);
  float e = degrees(atan(rel.y, hd));
  vec2 ring = rel.xz / hd;
  vec2 drift = uWind * uTime;
  vec3 col;
  float a;
#ifdef SB_BEFORE
  
  
  
  if (e > uLie.y + 0.7 * uLie.z || e < uLie.x - 6.0 - 7.0) discard;
  a = 0.0;
  col = vec3(0.0);
  float n = 0.5;
  if (e > uLie.x - 4.0 - 0.5 * uLie.z) {
    vec3 q = vec3(ring * 4.0 + drift * 0.0005, e * 0.11);
    n = stFbm3(q + 0.8 * stFbm3(q * 0.6 + 9.0, 2), 5);
  }
  float rag = uLie.z * (n - 0.5);
  float lying = smoothstep(uLie.x - 4.0, uLie.x + 3.0, e + rag);
  float top = 1.0 - smoothstep(uLie.x + 5.0, uLie.y, e - rag * 1.4);
  a = lying * top * smoothstep(0.25, 0.7, n) * 0.92;
  col = mix(uHorizon * 0.92, uDark * 1.5, smoothstep(uLie.x - 2.0, uLie.y, e)) * (0.8 + 0.4 * n);
  
  float env = exp(-pow((e - uLie.x + 6.0) / 3.0, 2.0));
  float n2 = 0.5;
  if (env > 0.01) {
    vec3 q2 = vec3(ring * 9.0 + drift * 0.0016, e * 0.35);
    n2 = stFbm3(q2 + 0.6 * stFbm3(q2 * 0.5 + 3.0, 2), 4);
  }
  float sa = smoothstep(0.52, 0.8, n2) * env * 0.7 * uScud;
  vec3 sc = mix(uHorizon * 1.04, uDark * 1.6, 0.35 + 0.5 * (n2 - 0.5));
  col = mix(col, sc, sa / max(a + sa * (1.0 - a), 1e-3));
  a = a + sa * (1.0 - a);
#else
  
  
  if (e > uLie.x + 6.0 || e < -14.0) discard;
  float c = stFbm3(vec3(ring * 2.4, uTime * 0.002), 4);
  float streak = stNoise3(vec3(ring * 160.0, e * 0.7 + uTime * 1.6));
  float veil = smoothstep(0.5, 0.72, c) * smoothstep(uLie.x + 6.0, uLie.x - 2.0, e) * smoothstep(-14.0, -4.0, e);
  a = veil * (0.45 + 0.25 * streak) * uCurtain;
  col = uHorizon * 0.62;
#endif
  if (uFlash.w > 0.0) {
    vec3 toF = normalize(uFlash.xyz - uCam);
    vec3 here = normalize(vWorld - uCam);
    float near = pow(max(dot(here, toF), 0.0), 6.0);
    col += uFlashColor * uFlash.w * (0.08 + 0.35 * near) * (0.6 + 0.4 * a);
  }
  a *= uFade;
  if (a < 0.003) discard;
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}
`;function tt(e,t,n,r){let i=new Float32Array(1158);for(let a=0;a<=192;a++){let o=a/192*Math.PI*2;for(let s=0;s<2;s++){let c=(a*2+s)*3;i[c]=t.x+Math.cos(o)*e,i[c+1]=t.y+e*Math.tan((s?r:n)*Math.PI/180),i[c+2]=t.z+Math.sin(o)*e}}let a=[];for(let e=0;e<192;e++){let t=e*2;a.push(t,t+2,t+1,t+1,t+2,t+3)}let o=new A;return o.setAttribute(`position`,new C(i,3)),o.setIndex(a),o.computeBoundingSphere(),o}function nt(e,t,n){let r=new g;r.name=`storm-range-cloud`;let a=new D(t.x,t.y+3,t.z),o={uEye:{value:a.clone()},uFade:{value:0},uLie:{value:new D(4,15,6)}},s=e=>new h({name:e?`storm-range-shreds`:`storm-range-cloud`,vertexShader:$e,fragmentShader:et,uniforms:{...n,...o,uDepthAt:{value:e?Qe:Ze}},...e?{defines:{SB_BEFORE:``}}:{},transparent:!0,depthWrite:!1,depthTest:!0,side:2,fog:!1}),c=s(!1),l=s(!0),u=[],d=null,f=null,p=null,m=null,_=0,v=e=>{for(let e of u)e.geometry.dispose();r.clear(),u=[];let n=e.geometry.getAttribute(`position`),o=Math.hypot(n.getX(0)-t.x,n.getZ(0)-t.z)*.985,s=new i(tt(o,a,-16,20),c),d=new i(tt(o*.97,a,-24,34),l);for(let e of[s,d])e.frustumCulled=!1,e.matrixAutoUpdate=!0,r.add(e),u.push(e);s.renderOrder=0,d.renderOrder=1};return e.add(r),r.visible=!1,{group:r,update(){if(--_<=0){_=45,p=e.getObjectByName(`backdrop`)??null,d=p?.getObjectByName(`backdrop-photo-far-layer`)??null,f=p?.getObjectByName(`backdrop-photo-near-layer`)??null;let t=d?.getObjectByName(`backdrop-photo-far`);t&&t!==m&&(m=t,v(t))}let t=p?.userData.fade??0,n=!!d&&!!p?.visible&&t>0&&u.length>0;r.visible=n,n&&(o.uFade.value=t,u[0].position.y=d.position.y,u[1].position.y=f?.position.y??d.position.y,o.uEye.value.copy(a),o.uEye.value.y=a.y+d.position.y)},setLie(e,t,n){o.uLie.value.set(e,t,n)},dispose(){r.removeFromParent();for(let e of u)e.geometry.dispose();c.dispose(),l.dispose()}}}var Y={gap:[16,5.5],rest:4.5,sheetNear:[2200,1500],sheetFar:[6e3,5e3],sheetLocalShare:.85,sheetBackground:[6e3,15e3],openingSheet:[1500,2700],boltNear:[4e3,1600],boltFar:[8e3,4500],bolt:[18,55],boltSpread:.2,sheetSpread:1.9,close:{from:.35,at:.6,chance:.1,most:.28,distance:[300,1200],trailClear:120,rest:9,flash:1.45},rise:.035,boltFall:.12,sheetFall:.26};function rt(e,t){if(e<0)return 0;if(e<Y.rise){let t=e/Y.rise;return t*t*(3-2*t)}return Math.exp(-(e-Y.rise)/t)}function it(e,t){let n=e.kind===`bolt`?Y.boltFall:Y.sheetFall,r=0;for(let i=0;i<e.pulses.length;i++)r=Math.max(r,e.strengths[i]*rt(t-e.pulses[i],n));return r}function at(e){let t=e>>>0||1;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}var X=(e,t,n)=>e+(t-e)*n;function ot(e,t,n){if(n)return X(...Y.openingSheet,e);let r=Y.sheetLocalShare;return e>=r?X(...Y.sheetBackground,(e-r)/(1-r)):X(X(...Y.sheetNear,t),X(...Y.sheetFar,t),(e/r)**1.4)}function st(e){let t=Y.close;return e<t.from?0:e<=t.at?t.chance*(e-t.from)/(t.at-t.from):t.chance+(t.most-t.chance)*(e-t.at)/(1-t.at)}function ct(e,t){let n=at(e),r=at(e^625341585),i=3+3*n(),a=-20,o=0,s=null;return{get nextAt(){return i},hurry(e,t,n){i=e,s={...t?{kind:t}:{},...n?{distance:n}:{}},n&&n<=Y.close.distance[1]&&(s.kind=`bolt`)},next(e,c,l,u,d,f){if(e<i)return null;let p=e-a,m=Math.min(.92,Math.max(.06,(p-Y.bolt[0])/(Y.bolt[1]-Y.bolt[0]))),h=s;s=null;let g=n(),_=n()+n()-1,v=n(),y=n(),b=o===0&&!h,x=h?(h.distance??1/0)<=Y.close.distance[1]:r()<st(c)&&!b,S=h?.kind??(!b&&(x||g<m)?`bolt`:`sheet`),C=S===`bolt`,w=C?Y.boltSpread:Y.sheetSpread,T=l+w*_,E=C?X(X(...Y.boltNear,c),X(...Y.boltFar,c),v**1.4):ot(v,c,b),D=h?.distance??(x?X(Y.close.distance[0],Y.close.distance[1],r()):E);if(x&&t){let e=()=>t(u.x+Math.cos(T)*D,u.z+Math.sin(T)*D)<Y.close.trailClear,n=0;for(;e()&&n++<24;)D+=60,D>Y.close.distance[1]&&(D=Y.close.distance[0]+200*r(),T=l+Y.boltSpread*2.5*(r()*2-1));e()&&(x=!1,D=E,T=l+w*_)}let O=C?D:X(X(6e3,2500,c),15e3,v**1.4),k=x?X(.92,1,r()):Math.min(1,Math.max(.25,1.15-O/13e3))*X(.75,1,y),A=[0],j=[1];C?(A.push(.09+.12*n()),j.push(.6+.3*n()),n()<.6&&(A.push(.4+.35*n()),j.push(.45+.35*n()))):n()<.45&&(A.push(.15+.3*n()),j.push(.5+.4*n()));let M=C?d+450:d+300+900*n(),N={id:++o,time:e,kind:S,distance:D,bearing:T,position:{x:u.x+Math.cos(T)*D,y:Math.max(M,f+400),z:u.z+Math.sin(T)*D},brightness:k,pulses:A,strengths:j,thunderDelay:D/343,near:x};C&&(a=e);let P=X(Y.gap[0],Y.gap[1],c);return i=e+A[A.length-1]+(x?Y.close.rest:Y.rest)+-Math.log(1-n()*.95)*P,N}}}var lt=`
attribute vec3 other;
attribute vec3 before;
attribute float side;
attribute float glow;
uniform float uDepthAt;
uniform float uWidth;
varying float vSide;
varying float vGlow;
void main() {
  vec4 a = viewMatrix * vec4(position, 1.0);
  vec4 b = viewMatrix * vec4(other, 1.0);
  vec4 c = viewMatrix * vec4(before, 1.0);
  
  a.xyz *= uDepthAt / max(-a.z, 1.0);
  b.xyz *= uDepthAt / max(-b.z, 1.0);
  c.xyz *= uDepthAt / max(-c.z, 1.0);
  
  vec2 into = normalize(a.xy - c.xy + 1e-6);
  vec2 out_ = normalize(b.xy - a.xy + 1e-6);
  vec2 along = normalize(into + out_ + 1e-6);
  vec2 across = vec2(-along.y, along.x);
  float miter = 1.0 / max(0.5, dot(across, vec2(-out_.y, out_.x)));
  a.xy += across * side * uWidth * uDepthAt * miter;
  vSide = side;
  vGlow = glow;
  gl_Position = projectionMatrix * a;
}
`,ut=`
uniform vec3 uColor;
uniform float uLight;
uniform float uSoft;
varying float vSide;
varying float vGlow;
void main() {
  float x = abs(vSide);
  float core = uSoft > 0.5 ? exp(-x * x * 5.0) * 0.5 : 1.0 - smoothstep(0.55, 1.0, x);
  gl_FragColor = vec4(uColor * uLight * vGlow * core, 1.0);
}
`,dt=`
attribute vec2 corner;
attribute float glow;
uniform float uDepthAt;
uniform float uWidth;
varying vec2 vCorner;
varying float vGlow;
void main() {
  vec4 a = viewMatrix * vec4(position, 1.0);
  a.xyz *= uDepthAt / max(-a.z, 1.0);
  a.xy += corner * uWidth * uDepthAt;
  vCorner = corner;
  vGlow = glow;
  gl_Position = projectionMatrix * a;
}
`,ft=`
uniform vec3 uColor;
uniform float uLight;
varying vec2 vCorner;
varying float vGlow;
void main() {
  float r2 = dot(vCorner, vCorner);
  gl_FragColor = vec4(uColor * uLight * vGlow * exp(-r2 * 4.0) * (1.0 - smoothstep(0.7, 1.0, r2)), 1.0);
}
`;function pt(e,t,n,r,i){let a=[t.clone(),n.clone()],o=t.distanceTo(n)*i;for(let t=0;t<r;t++){let t=[a[0]];for(let n=0;n<a.length-1;n++){let r=a[n],i=a[n+1],s=r.clone().lerp(i,.5);s.x+=(e()*2-1)*o,t.push(s,i)}a=t,o*=.52}return a}function mt(e,t,n,r){let i=at(e),a=t-n,o=(i()*2-1)*a*.35,s=pt(i,new D(0,t,0),new D(o,n,0),7,.16),c=[{points:s,light:s.map((e,t)=>1-.25*(t/s.length))}],l=3+Math.floor(i()*4);for(let e=0;e<l;e++){let e=s[Math.floor(s.length*(.08+.55*i()))],t=a*(.12+.3*i()),n=i()<.5?-1:1,r=pt(i,e,new D(e.x+n*t*(.4+.5*i()),e.y-t*(.6+.4*i()),0),5,.2),o=.3+.35*i();if(c.push({points:r,light:r.map((e,t)=>o*(1-t/r.length)**.7)}),i()<.5){let e=r[Math.floor(r.length*(.3+.4*i()))],a=t*(.3+.3*i()),s=pt(i,e,new D(e.x+n*a*.7,e.y-a,0),4,.22);c.push({points:s,light:s.map((e,t)=>o*.5*(1-t/s.length))})}}return c}function ht(e,t,n,r){let i=new D(Math.cos(n),0,Math.sin(n)),a=new D(-i.z,0,i.x),o=t.clone().addScaledVector(i,r),s=e=>new D(o.x+a.x*e.x,t.y+e.y,o.z+a.z*e.x),c=0;for(let t of e)c+=t.points.length;let l=new Float32Array(c*2*3),u=new Float32Array(c*2*3),d=new Float32Array(c*2*3),f=new Float32Array(c*2),p=new Float32Array(c*2),m=[],h=0;for(let t of e){let e=t.points.length,n=t.points.map(s);for(let r=0;r<e;r++){let i=n[r],a=r<e-1?n[r+1]:i.clone().multiplyScalar(2).sub(n[r-1]),o=r>0?n[r-1]:i.clone().multiplyScalar(2).sub(n[r+1]);for(let e=0;e<2;e++)l.set([i.x,i.y,i.z],(h+e)*3),u.set([a.x,a.y,a.z],(h+e)*3),d.set([o.x,o.y,o.z],(h+e)*3),f[h+e]=e?1:-1,p[h+e]=t.light[r];r<e-1&&m.push(h,h+1,h+2,h+1,h+3,h+2),h+=2}}let g=[];for(let t of e)for(let e=0;e<t.points.length;e+=3)g.push([s(t.points[e]),t.light[e]]);let _=new Float32Array(g.length*4*3),v=new Float32Array(g.length*4*2),y=new Float32Array(g.length*4),b=[];g.forEach(([e,t],n)=>{for(let r=0;r<4;r++)_.set([e.x,e.y,e.z],(n*4+r)*3),v.set([r&1?1:-1,r&2?1:-1],(n*4+r)*2),y[n*4+r]=t;b.push(n*4,n*4+1,n*4+2,n*4+1,n*4+3,n*4+2)});let x=new A;x.setAttribute(`position`,new C(_,3)),x.setAttribute(`corner`,new C(v,2)),x.setAttribute(`glow`,new C(y,1)),x.setIndex(b);let S=new A;return S.setAttribute(`position`,new C(l,3)),S.setAttribute(`other`,new C(u,3)),S.setAttribute(`before`,new C(d,3)),S.setAttribute(`side`,new C(f,1)),S.setAttribute(`glow`,new C(p,1)),S.setIndex(m),{geometry:S,halo:x}}var gt={behind:1218,before:1150,nearLayer:4200};function _t(){let e=new S(.78,.84,1),t=t=>new h({name:t?`storm-bolt-glow`:`storm-bolt`,vertexShader:t?dt:lt,fragmentShader:t?ft:ut,uniforms:{uDepthAt:{value:gt.behind},uWidth:{value:.001},uColor:{value:e},uLight:{value:0},uSoft:{value:+!!t}},transparent:!0,blending:2,side:2,depthWrite:!1,depthTest:!0,toneMapped:!1}),n=t(!1),r=t(!0),a=new i(new A,n),o=new i(new A,r);for(let e of[a,o])e.frustumCulled=!1,e.visible=!1,e.renderOrder=2;a.name=`storm-bolt`,o.name=`storm-bolt-glow`;let s=-1;return{meshes:[o,a],show(e,t,i,c,l,u){if(!e||e.kind!==`bolt`||t<=.002){a.visible=o.visible=!1;return}if(s!==e.id){s=e.id,a.geometry.dispose(),o.geometry.dispose();let t=e.near?Math.min(e.position.y-i.y,e.distance*.9):e.position.y-i.y,c=ht(mt(e.id*7919+13,t,u-i.y,e.distance),i,e.bearing,e.distance);a.geometry=c.geometry,o.geometry=c.halo;let l=e.near?e.distance*.95:e.distance<gt.nearLayer?gt.before:gt.behind;n.uniforms.uDepthAt.value=l,r.uniforms.uDepthAt.value=l}let d=2*Math.tan(c.fov*Math.PI/360)/1080,f=Math.min(e.near?3:1.6,Math.max(.8,5e3/e.distance));n.uniforms.uWidth.value=d*1.25*f,r.uniforms.uWidth.value=d*16*f,n.uniforms.uLight.value=t*9,r.uniforms.uLight.value=t*.45,a.visible=o.visible=!0},dispose(){a.geometry.dispose(),o.geometry.dispose(),n.dispose(),r.dispose()}}}var Z={sun:.5,sunColor:new S(.74,.8,.9),sunShadow:.12,fill:1.15,fillSky:new S(.5,.6,.74),fillGround:new S(.15,.14,.12),probe:.4,environment:.75,exposure:1,mist:new S(.2,.235,.26),airFlash:.9,wetRough:.55,wetSky:new S(.17,.19,.22),fog:new S(.17,.195,.215),rangeCloud:0,rangeLight:.62,rangeColour:.75},vt={sun:.8,color:new S(.8,.86,1),shadow:.85,fill:.45,environment:1.1,sky:2.2,most:1.35,lowest:.38},Q={fade:.04,gone:.01,back:.004,out:.5,turned:.7,on:.75};function yt(e){return e<=0?0:e>=1?1:e*e*(3-2*e)}function bt(e,t,n){return yt(Math.log(e/t)/Math.log(n/t))}var xt=2.2;function St(e,t,n){let r=Math.min(1,Math.max(-1,t.dot(e))),i=Math.acos(r),a=Math.sin(i);if(a<1e-6){if(r>0)return void e.copy(t);let a=Math.hypot(t.x,t.z)||1,o=i*n;e.set(t.x*Math.cos(o)-t.z/a*Math.sin(o),t.y*Math.cos(o),t.z*Math.cos(o)+t.x/a*Math.sin(o));return}let o=Math.sin((1-n)*i)/a,s=Math.sin(n*i)/a;e.set(t.x*o+e.x*s,t.y*o+e.y*s,t.z*o+e.z*s).normalize()}function Ct(e){return{cover:.55+.4*e,bright:1.05-.35*e,scud:.55+.45*e,curtain:.4+.6*e,dim:1-.3*e}}function wt(e){let t=globalThis.__stormDebug;t?.pitch&&(e.rotateX(t.pitch),e.updateMatrixWorld())}function Tt(e){let t=globalThis.__stormDebug?.camera;t&&(e.position.set(...t.at),e.lookAt(...t.look),t.fov&&e.fov!==t.fov&&(e.fov=t.fov,e.updateProjectionMatrix()),e.updateMatrixWorld())}function Et(e,t,r){let i=te(e)?.values,a=(e,t)=>i?.[e]??t,s=pe(),u=1/0;for(let t of e.terrain.heights)u=Math.min(u,t);s.uniforms.uBase.value=u+1300;let d=e.spawns[0]?.position??{x:0,y:u,z:0},f=Xe(s.uniforms),p=!1,m=nt(t,new D(d.x,d.y,d.z),s.uniforms),h=null,g=0,_=!1,v=null,y=1,b=0,x=.6,C=new D(.3,.8,.4).normalize(),w=-1,E=1,O={haze:`storm`,color:new S},k=new Map,A=null,j=0,M=e.trails.flatMap(e=>{let t=[];for(let n=0;n+2<e.points.length;n+=6)t.push(e.points[n],e.points[n+2]);return t}),N=ct((e.seed??1)^22279,(e,t)=>{let n=1/0;for(let r=0;r<M.length;r+=2)n=Math.min(n,(M[r]-e)**2+(M[r+1]-t)**2);return Math.sqrt(n)}),P=_t();for(let e of P.meshes)t.add(e);let ee=B(e),F=null,I=0,L=new D,R={amount:0,intensity:.6,flash:0,wind:0,tier:1},z=new D,V=0,H=new D(0,1,0),U=new D(NaN,NaN,NaN),W=e=>{if(!v)return;let n=Ct(x);if(v.sun){let e=v.sun.light;e.color.copy(Z.sunColor),e.intensity=v.sun.intensity*Z.sun*n.dim,e.shadow.intensity=Z.sunShadow}if(v.hemi){let e=v.hemi.light;e.color.copy(Z.fillSky),e.groundColor.copy(Z.fillGround),e.intensity=v.hemi.intensity*Z.fill*n.dim}for(let e of v.probes)e.probe.intensity=e.intensity*Z.probe*n.dim;t.environmentIntensity=v.environment*Z.environment,e.toneMappingExposure!==w&&(E=e.toneMappingExposure),w=e.toneMappingExposure=E*Z.exposure,v.fog&&v.fog.fog.color.copy(Z.fog);let r=F&&I>0?V:0,i=r>Q.back?I*bt(r,Q.gone,Q.fade):0;if(F&&r>Q.back){let e=Math.min(1,i*1.5),n=0;if(v.sun){let t=v.sun.light,a=t.target.position;t.position.equals(U)||H.subVectors(t.position,a).normalize(),z.set(F.position.x-a.x,0,F.position.z-a.z).normalize();let o=Math.max(vt.lowest,Math.min(.7,(F.position.y-a.y)/F.distance));z.multiplyScalar(Math.sqrt(1-o*o)).setY(o);let s=r>=Q.fade?0:Math.log(Q.fade/r)/Math.log(Q.fade/Q.back),c=1-yt((s-Q.out)/(Q.turned-Q.out));if(c<1&&St(z,H,c),t.position.copy(a).addScaledVector(z,200),U.copy(t.position),t.updateMatrixWorld(),s>0){let e=s<Q.out?1-yt(s/Q.out):yt((s-Q.on)/(1-Q.on)),r=t.intensity*(1-e);t.intensity-=r,n=r*Math.max(0,z.y)*xt}i>0&&(t.intensity+=v.sun.intensity*vt.sun*i,t.color.lerp(vt.color,e),t.shadow.intensity=Z.sunShadow+(vt.shadow-Z.sunShadow)*e)}i>0&&(v.hemi&&(v.hemi.light.intensity*=1+vt.fill*i),t.environmentIntensity*=1+vt.environment*i),n>0&&v.hemi&&(v.hemi.light.intensity+=n)}if(O.color.copy(Z.mist).multiplyScalar(n.dim*1.1),i>0){let e=Z.airFlash*i*.25;O.color.r+=vt.color.r*e,O.color.g+=vt.color.g*e,O.color.b+=vt.color.b*e}},q=()=>{let e=t.getObjectByName(`backdrop-photo-far`);if(A&&A.mesh===e)return;A&&=null;let n=e?.material?.uniforms,r=n?.uCloud?.value,i=n?.uExposure,a=n?.uSaturation;e&&r instanceof T&&i&&a&&(A={mesh:e,cloud:r,amount:r.x,exposure:i,was:i.value,saturation:a,sat:a.value},r.x=A.amount*Z.rangeCloud,i.value=A.was*Z.rangeLight,a.value=A.sat*Z.rangeColour)},oe=()=>{if(!h)return;let e=null,r=null,i=null;t.traverse(t=>{t instanceof c&&t.name===`sun`?e=t:t instanceof o&&!r?r=t:t.name===`forest-clouds`&&(i=t)});let a=[];for(let e of t.children)e.isLightProbe&&a.push({probe:e,intensity:e.intensity});let u=e,d=r,f=i;v={sun:u?{light:u,intensity:u.intensity,shadow:u.shadow.intensity}:null,hemi:d?{light:d,color:d.color.clone(),ground:d.groundColor.clone(),intensity:d.intensity}:null,probes:a,environment:t.environmentIntensity,fog:t.fog instanceof n?{fog:t.fog,color:t.fog.color.clone()}:null,clouds:f?{mesh:f,visible:f.visible}:null},f&&(f.visible=!1),w=-1,h.visible=!1,t.add(s.mesh),ie(W),ne(O),t.traverse(e=>{let t=e.material;t instanceof l&&(t.name===`real-bark`||t.name===`real-rock`)&&!k.has(t)&&(k.set(t,t.roughness),t.roughness*=Z.wetRough)}),ee.setOn(!0),j=0,_=!0},se=()=>{_=!1,f.restore(),p=!1,ee.setOn(!1),I=0,F=null,R.amount=0,R.flash=0,K.light.value.set(1,1,1),K.flash.value=0;for(let e of P.meshes)e.visible=!1;t.remove(s.mesh),h&&(h.visible=!0),re()===W&&ie(null),w>=0&&r.toneMappingExposure===w&&(r.toneMappingExposure=E),w=-1,G()===O&&ne(null);for(let[e,t]of k)e.roughness=t;k.clear(),K.wet.value=0,A&&(A.cloud.x=A.amount,A.exposure.value=A.was,A.saturation.value=A.sat),A=null;let e=v;if(v=null,e){e.sun&&(e.sun.light.intensity=e.sun.intensity,e.sun.light.shadow.intensity=e.sun.shadow),e.hemi&&(e.hemi.light.color.copy(e.hemi.color),e.hemi.light.groundColor.copy(e.hemi.ground),e.hemi.light.intensity=e.hemi.intensity);for(let t of e.probes)t.probe.intensity=t.intensity;t.environmentIntensity=e.environment,e.fog&&e.fog.fog.color.copy(e.fog.color),e.clouds&&(e.clouds.mesh.visible=e.clouds.visible)}};return{get on(){return _},rain:R,setQuality(e){s.setBudget(e.effects.skySteps,e.effects.skyPhoto),f.detail.value=e.effects.stormRangeOctaves,y=e.effects.stormRain,_&&se()},update(e,n){let r=a(`season.storm`,1)>=.5;if(!h&&--g<=0&&(h=t.getObjectByName(`forest-atmosphere`)??null,g=90),r&&!_&&h?oe():!r&&_&&se(),!_){m.group.visible=!1;return}let i=a(`season.stormRange`,1)>=.5;p!==i&&(f.restore(),p=i,j=0),i?m.group.visible=!1:m.update(),wt(n),--j<=0&&(q(),i&&(f.bind(A?.mesh.parent?.parent??null),f.bindEdge(t.getObjectByName(`edge`)??null)),j=60),b+=e,x=a(`season.stormIntensity`,.6);let o=Ct(x),c=s.uniforms;c.uRangeWeather.value=+!!i,c.uTime.value=b,c.uCam.value.copy(n.position),c.uCover.value=o.cover,c.uBright.value=o.bright,c.uScud.value=o.scud,c.uCurtain.value=o.curtain,c.uTurn.value+=e*de.turn*(.6+.8*x);let l=v?.sun?.light;l&&(C.copy(l.position).sub(l.target.position).normalize(),c.uLight.value.copy(C));let d=a(`season.lightning`,1)>=.5,S=globalThis.__stormDebug;if(S?.strike){let e=S.strike;typeof e==`object`?N.hurry(b,e.kind,e.distance):N.hurry(b,e===`any`?void 0:e),S.strike=void 0}if(d){n.getWorldDirection(L);let e=N.next(b,x,Math.atan2(L.z,L.x),n.position,c.uBase.value,u);e&&(F=e,ee.strike(e),S&&(S.last=e))}else F=null;let w=F?b-F.time:0;F&&w>2.5&&(F=null);let T=F?it(F,w):0;V=T;let E=F?T*F.brightness:0;I=Math.min(vt.most,E*a(`season.flash`,1)*(F?.near?Y.close.flash:1)),F&&I>0?c.uFlash.value.set(F.position.x,F.position.y,F.position.z,I*vt.sky*(F.kind===`bolt`?1.2:1)):c.uFlash.value.w=0,f.bolt.value=F?.kind===`bolt`?I:0,P.show(F,E,n.position,n,c.uBase.value,u),R.amount=1,K.light.value.set(...ae).multiplyScalar(o.dim),K.flash.value=Math.min(1,I)*2.4,K.wet.value=1,K.sun.value.copy(C),K.sky.value.set(Z.wetSky.r,Z.wetSky.g,Z.wetSky.b).multiplyScalar(o.dim),R.intensity=x,R.flash=I,R.wind=Math.atan2(c.uWind.value.y,c.uWind.value.x),R.tier=y},dispose(){_&&se(),s.dispose();for(let e of P.meshes)e.removeFromParent();P.dispose(),m.dispose()}}}var $={pool:3200,rings:140,sheet:900,sheetLife:[.07,.13],ligaments:2,drops:3,fan:520,ahead:220,haze:70,mist:90,wet:.004,slow:1.2,small:.0018,large:.032,skew:3},Dt=9.81;function Ot(e){let t=Math.min(6,Math.max(.3,e*1e3));return Math.max(1,9.65-10.3*Math.exp(-.6*t))}var kt=.0025,At=.5,jt=0,Mt=1,Nt=3,Pt=4,Ft=`
attribute vec4 spot;   
attribute vec4 move;   
uniform float uStreak;
varying vec2 vUv;
varying float vKind;
varying float vAge;
varying float vSize;
void main() {
  vUv = position.xy * 2.0;
  float kind = floor(move.w);
  vKind = kind;
  vAge = fract(move.w);
  vec3 p = spot.xyz;
  float size = spot.w;
  vSize = size;
  if (kind > 1.5 && kind < 2.5) {
    
    float r = size * (0.25 + 1.6 * vAge);
    vec3 w = p + vec3(position.x * r * 2.0, 0.002, position.y * r * 2.0);
    gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
    return;
  }
  
  
  vec4 c = viewMatrix * vec4(p, 1.0);
  vec3 vv = (viewMatrix * vec4(move.xyz, 0.0)).xyz;
  float speed = length(vv.xy);
  vec2 along = speed > 1e-4 ? vv.xy / speed : vec2(0.0, 1.0);
  vec2 across = vec2(-along.y, along.x);
  float width = size;
  float len = size;
  if (kind > 3.5) {
    
    len = size * 7.0 + speed * uStreak;
  } else if (kind > 2.5) {
    
    
    len = speed * 0.016 + size * 0.5;
    width = size * (1.6 + 1.6 * vAge);
  } else if (kind < 0.5) {
    len = size * (1.0 + min(2.2, speed * 0.3)) + speed * uStreak;
  }
  
  c.xy += across * position.x * width + along * (position.y - 0.25) * 2.0 * len * 0.5;
  gl_Position = projectionMatrix * c;
}
`,It=`
uniform vec3 uLight;
uniform vec3 uMud;
uniform float uFlash;
varying vec2 vUv;
varying float vKind;
varying float vAge;
varying float vSize;
void main() {
  float a;
  vec3 col = uLight * (1.0 + uFlash);
  if (vKind > 3.5) {
    
    float x = abs(vUv.x);
    a = smoothstep(1.0, 0.1, x) * smoothstep(1.0, 0.55, abs(vUv.y)) * (1.0 - vAge) * 0.45;
    col *= 1.05;
  } else if (vKind > 2.5) {
    
    
    
    
    float seed = fract(vSize * 977.0);
    float x = abs(vUv.x);
    
    float tornX = 0.86;
    float body = smoothstep(0.98, 0.74, x) * smoothstep(1.0, 0.8, abs(vUv.y));
    
    float flow = 0.7 + 0.3 * sin(vUv.x * 11.0 + seed * 25.0);
    float lip = smoothstep(0.62, 0.8, vUv.y) * smoothstep(0.98, 0.86, vUv.y) * smoothstep(tornX, tornX - 0.2, x);
    float side = smoothstep(tornX - 0.14, tornX - 0.02, x) * body;
    vec3 thick = mix(uMud, uLight, 0.35);
    float edge = max(lip, side * 0.22) * (0.35 + 0.65 * vAge);
    col = mix(thick * flow, uLight * 1.55, edge) * (1.0 + uFlash);
    a = body * (0.13 * flow + 0.4 * edge) * (1.0 - vAge * vAge);
  } else if (vKind > 1.5) {
    float r = length(vUv);
    a = exp(-pow((r - 0.75) / 0.09, 2.0)) * (1.0 - vAge) * 0.35;
    col *= 1.3;
  } else if (vKind > 0.5) {
    a = exp(-dot(vUv, vUv) * 2.5) * (1.0 - vAge) * 0.16;
    col *= 0.95;
  } else {
    
    float x = abs(vUv.x);
    float y = vUv.y;
    float head = smoothstep(1.0, 0.25, length(vec2(x, (y - 0.45) * 1.6)));
    float tail = smoothstep(1.0, 0.2, x) * smoothstep(-1.0, 0.4, y) * 0.55;
    float big = smoothstep(0.003, 0.012, vSize);
    a = max(head, tail) * (vSize < 0.0025 ? (1.0 - vAge) : (1.0 - vAge * vAge)) * mix(0.22, 0.42, big);
    vec3 body = mix(uLight * 0.7, mix(uMud, uLight, 0.45), big);
    float glint = big * smoothstep(0.35, 0.0, length(vec2(x, (y - 0.5) * 1.4)));
    col = (body + uLight * 0.9 * glint) * (1.0 + uFlash);
  }
  if (a < 0.004) discard;
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}
`;function Lt(e,t){let n=$.pool+$.rings,r=new N(1,1),a=new v;a.index=r.index,a.setAttribute(`position`,r.getAttribute(`position`));let o=new Float32Array(n*4),s=new Float32Array(n*4),c=new y(o,4),l=new y(s,4);c.setUsage(u),l.setUsage(u),a.setAttribute(`spot`,c),a.setAttribute(`move`,l),a.instanceCount=0;let d=new h({name:`tyre-water`,vertexShader:Ft,fragmentShader:It,uniforms:{uStreak:{value:1/60},uLight:{value:new D(.5,.55,.58)},uFlash:{value:0},uMud:{value:new D(.11,.09,.065)}},transparent:!0,depthWrite:!1,side:2}),f=new i(a,d);f.name=`tyre-water`,f.frustumCulled=!1,f.renderOrder=5;let p=$.pool,m=new Float32Array(p),g=new Float32Array(p),_=new Float32Array(p),b=new Float32Array(p),x=new Float32Array(p),S=new Float32Array(p),C=new Float32Array(p),w=new Float32Array(p),T=new Float32Array(p),E=new Uint8Array(p),O=0,k=$.rings,A=new Float32Array(k),j=new Float32Array(k),M=new Float32Array(k),P=new Float32Array(k).fill(1),ee=new Float32Array(k),F=0,I=11037,L=()=>((I=Math.imul(1664525,I)+1013904223|0)>>>0)/4294967296,te=[0,0,0,0,0,0,0,0],z=new D,B=new D,V=new D,H=(e,t,n,r,i,a,o,s,c)=>{if(O>=p)return;let l=O++;c===jt&&o<kt&&(s=Math.min(s,At*(.6+.8*L()))),m[l]=e,g[l]=t,_[l]=n,b[l]=r,x[l]=i,S[l]=a,C[l]=0,w[l]=s,T[l]=o,E[l]=c},U=(e,t,n,r)=>{let i=F++%k;A[i]=e,j[i]=t,M[i]=n,P[i]=0,ee[i]=r},W=(e,t,n)=>e+(t-e)*n,ne=()=>$.small+($.large-$.small)*L()**$.skew,re=e=>{let t=E[e],n=t===Nt?$.ligaments:$.drops,r=Math.hypot(b[e],x[e],S[e])*.12;for(let i=0;i<n;i++){let n=()=>(L()-.5)*2*r;t===Nt?H(m[e],g[e],_[e],b[e]+n(),x[e]+n(),S[e]+n(),.0025+.003*L(),.1+.1*L(),Pt):H(m[e],g[e],_[e],b[e]+n(),x[e]+n(),S[e]+n(),ne(),2,jt)}},ie=(t,n)=>e.at(t,n)?.water(t,n)??0,G=(e,t,n)=>{te[e]=te[e]+t*n;let r=Math.floor(te[e]);return te[e]=te[e]-r,r},q=(e,t,n,r,i)=>{let a=t?4:0;if(!e.grounded||n<$.slow)return;let{x:o,y:s,z:c}=e.contact,l=ie(o,c),u=n,d=Math.min(1.8,u/10);if(l>$.wet){let e=Math.min(1.5,l/.04),n=s+l,f=d*e*i;for(let t=G(a,$.sheet*f,r);t>0;t--){let t=L()<.5?-1:1,r=L(),i=L(),a=u*(.28+.12*r),s=u*(.42+.1*i),l=u*(.3+.1*L())*(.75+.4*e);H(o+B.x*t*.03,n+.01,c+B.z*t*.03,z.x*a+B.x*t*s,l,z.z*a+B.z*t*s,.06+.05*L()*e,W($.sheetLife[0],$.sheetLife[1],L()),Nt)}if(t)for(let e=G(a+1,$.fan*f,r);e>0;e--){let e=(L()-.5)*1.3,t=.55+.35*L();H(o-z.x*.12,n+.05,c-z.z*.12,z.x*u*.12+B.x*u*.42*e,u*t,z.z*u*.12+B.z*u*.42*e,.05+.04*L(),W($.sheetLife[0],$.sheetLife[1],L()),Nt)}else for(let e=G(a+1,$.ahead*f,r);e>0;e--){let e=L()-.5;H(o+z.x*.08,n+.01,c+z.z*.08,z.x*u*(.9+.3*L())+B.x*u*.5*e,u*(.12+.2*L()),z.z*u*(.9+.3*L())+B.z*u*.5*e,ne(),1.6,jt)}for(let e=G(a+2,$.haze*f,r);e>0;e--){let e=L()<.5?-1:1;H(o+B.x*e*.25,n+.15+.2*L(),c+B.z*e*.25,z.x*u*.3+B.x*e*u*.15,u*.08,z.z*u*.3+B.z*e*u*.15,.15+.25*L(),.7,1)}}else if(u>4){let e=Math.min(1.5,(u-4)/8)*i;for(let t=G(a+3,$.mist*e,r);t>0;t--){let e=L()-.5,t=L()<.25;H(o-z.x*.1,s+.05,c-z.z*.1,z.x*u*.15+B.x*e*u*.25,u*(t?.25+.2*L():.08),z.z*u*.15+B.z*e*u*.25,t?.002+.004*L():.07+.08*L(),t?1:.5,+!t)}}};return{mesh:f,update(e,n,r,i,u){if(!i){O=0,P.fill(1),a.instanceCount=0,f.visible=!1;return}f.visible=!0;let p=Math.min(.05,Math.max(0,e)),h=K.wet.value,v=d.uniforms.uLight.value;if(V.copy(K.sky.value).multiplyScalar(1.9),v.set(.4,.44,.47).lerp(V,h),d.uniforms.uFlash.value=K.flash.value*.6,d.uniforms.uStreak.value=p,p>0){let e=r.bike,n=Math.hypot(e.velocity.x,e.velocity.z);n>.3?z.set(e.velocity.x/n,0,e.velocity.z/n):z.set(Math.cos(e.heading),0,Math.sin(e.heading)),B.set(-z.z,0,z.x),q(e.front,!1,n,p,u),q(e.rear,!0,n,p,u);for(let e=0;e<O;e++){C[e]+=p;let n=E[e],r=n===Mt?2.5:n===Nt?.6:Dt/Ot(T[e]),i=Math.exp(-r*p);if(b[e]*=i,S[e]*=i,x[e]=x[e]*i-(n===Mt?.6:Dt)*p,(n===Nt||n===Pt)&&C[e]>=w[e]&&re(e),m[e]+=b[e]*p,g[e]+=x[e]*p,_[e]+=S[e]*p,(n===jt||n===Pt||n===Nt)&&x[e]<0){let r=R(t.terrain,m[e],_[e]);if(g[e]<r+.12){let t=ie(m[e],_[e]);g[e]<=r+t&&(t>.002&&(n!==jt||T[e]>.006)&&U(m[e],r+t,_[e],Math.min(.06,T[e]*3.5)),C[e]=w[e])}}}for(let e=0;e<O;)if(C[e]>=w[e]){let t=--O;m[e]=m[t],g[e]=g[t],_[e]=_[t],b[e]=b[t],x[e]=x[t],S[e]=S[t],C[e]=C[t],w[e]=w[t],T[e]=T[t],E[e]=E[t]}else e++;for(let e=0;e<k;e++)P[e]<1&&(P[e]=Math.min(1,P[e]+p/.6))}let y=0;for(let e=0;e<O;e++,y++)o[y*4]=m[e],o[y*4+1]=g[e],o[y*4+2]=_[e],o[y*4+3]=T[e],s[y*4]=b[e],s[y*4+1]=x[e],s[y*4+2]=S[e],s[y*4+3]=E[e]+Math.min(.999,C[e]/w[e]);for(let e=0;e<k;e++)P[e]>=1||(o[y*4]=A[e],o[y*4+1]=j[e],o[y*4+2]=M[e],o[y*4+3]=ee[e],s[y*4]=0,s[y*4+1]=0,s[y*4+2]=0,s[y*4+3]=2+Math.min(.999,P[e]),y++);a.instanceCount=y,y&&(c.needsUpdate=!0,l.needsUpdate=!0)},dispose(){a.dispose(),r.dispose(),d.dispose()}}}function Rt({world:e,scene:t,renderer:n}){let r=ee(e);if(!r)throw Error(`Rain view requires its own world instance`);let i=new g;i.name=`alder-rain`;let a={value:0},o=ve(),s=Se(o),c=Fe(t),l,u,d=()=>l??=We(e),f=()=>u??=Ge(d()),p=ge(),m=Re(t,r.patches,p),h=ye(t,r.patches,o,e,f),_=Array.from({length:6},()=>new T),v=Array.from({length:q.memory},()=>new T),y=new Float32Array(q.memory*4),b=0,x=r.wakeSerial,S=-1/0,C=r.patches.map((t,n)=>Ee(e,t,s,a,_,void 0,n,p,o,v)),w=Le(r,e),E=Je(r,e.terrain),D=He(t,e,d);i.add(w.group,D.group,E.mesh);for(let e of C)i.add(e.group);t.add(i);let O=Et(e,t,n),k=Lt(r,e);i.add(k.mesh);let A=1;return{setQuality(e){w.setShare(e.effects.weather),O.setQuality(e),A=e.effects.tyreWater},update(t,n,i){Tt(n),a.value=i.time,h.update(),D.update(n),m.update(n);let o=z(e,`season.splash`,1)>=.5;K.wave.value=+!!o;let s=0,c=1/0;for(let e=0;e<Math.min(12,r.wakeSerial)&&s<_.length;e++){let t=(r.wakeSerial-e)%12*6,n=r.wakes[t+2],i=r.time-n;if(i>.82)break;c-n<.028||(_[s++].set(r.wakes[t],r.wakes[t+1],i,r.wakes[t+3]*(1-i/.82)**1.35),c=n)}for(;s<_.length;)_[s++].w=0;for(;x<r.wakeSerial;x++){let e=(x+1)%12*6,t=r.wakes[e+2];if(r.wakeSerial-x>12||t-S<q.spacing)continue;S=t;let n=b++%q.memory*4;y[n]=r.wakes[e],y[n+1]=r.wakes[e+1],y[n+2]=t,y[n+3]=r.wakes[e+3]}r.time<S&&(y.fill(0),S=-1/0);for(let e=0;e<q.memory;e++){let t=e*4,n=r.time-y[t+2],i=o&&y[t+3]>0&&n>=0&&n<q.life;v[e].set(y[t],y[t+1],i?n:0,i?y[t+3]*(1-n/q.life):0)}for(let e=0;e<C.length;e++){let t=C[e],i=r.patches[e].hollow;t.group.visible=Math.abs(i.x-n.position.x)<74&&Math.abs(i.z-n.position.z)<74,t.group.visible&&t.update((i.x-n.position.x)**2+(i.z-n.position.z)**2)}E.update(),w.update(t,n,O.rain),O.update(t,n),k.update(t,n,i,z(e,`season.splash`,1)>=.5,A)},dispose(){i.removeFromParent();for(let e of C)e.dispose();m.dispose(),p.dispose(),O.dispose(),k.dispose(),w.dispose(),E.dispose(),D.dispose(),s.dispose(),h.dispose(),u?.texture.dispose(),c()}}}export{Rt as createSeasonView};