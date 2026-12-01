import{$ as e,D as t,G as n,H as r,J as i,N as a,O as o,P as s,Q as c,R as l,S as u,U as d,V as f,Y as p,c as m,ct as h,d as g,g as _,h as v,i as y,k as b,l as x,m as S,n as C,nt as w,o as T,ot as E,p as D,rt as O,s as ee,st as k,t as te}from"./index-BKHgp9l7.js";import{C as ne,D as A,E as j,F as M,H as re,J as N,L as ie,N as ae,O as oe,P as se,S as ce,T as le,V as ue,_ as P,b as de,d as fe,f as pe,q as me,u as he,w as ge,x as F,z as I}from"./butterfly-BiMebKa3.js";var _e=`
precision highp float;
varying float vX;      // signed distance across the ribbon, target px
varying vec4 vGeo;     // x band half-width px, y coc fraction of it, z energy, w px to the nearest end (negative past it)
varying vec4 vPar;     // x 0..1 along, y metres along, z pass weight, w view depth
varying vec4 vLit;     // x brightness, y pulse amplitude, z growth front, w seed
varying vec4 vAux;     // x kind, y true core half-width px, z coc (full-res px), w how warm (attended)
varying vec4 vPul;     // x,y where the two pulses are (0..1 along), z sheen (far field), w thin-film phase
varying vec3 vC;       // steady colour: body + sheen
varying vec3 vT;       // tangent, world
varying vec3 vPw;      // position, world
varying vec3 vSh;      // sheen, per vertex (far field)
uniform float uDew;    // how wet the filaments themselves are
uniform vec3 uL1, uL2; // the low warm light, the cool sky
${y}
${C}
const vec3 SILK = vec3(0.60, 0.74, 0.72);
const vec3 SILK_HI = vec3(0.86, 0.96, 1.0);
const vec3 WARM = vec3(1.0, 0.76, 0.48);
const vec3 WARM_HI = vec3(1.0, 0.88, 0.68);
// kinds: 0 strand · 1 warp (veins, margins) · 2 weft (membrane) · 3 leaf · 4 winding · 5 trail/pad · 6 body · 7 limbs
//        8 … 8.4 ember thread (the fraction is its heat: 8 amber … 8.4 crimson) · 9 the white thread (bar, dots, spots)
void palette(float kind, float warm, out vec3 base, out vec3 hi){
  base = mix(SILK, WARM, warm);
  hi = mix(SILK_HI, WARM_HI, warm);
  if (kind > 7.5 && kind < 8.5) {
    // dyed, not lit: the ember of the border keeps its own colour whatever the animal is turned to
    float heat = clamp((kind - 8.0) / 0.4, 0.0, 1.0);
    base = mix(vec3(1.0, 0.4, 0.08), vec3(0.86, 0.07, 0.04), heat);
    hi = mix(vec3(1.0, 0.66, 0.34), vec3(1.0, 0.3, 0.17), heat);
  }
  if (kind > 8.5) { base = vec3(1.0, 0.96, 0.88); hi = vec3(1.0, 0.99, 0.96); }
  if (kind > 2.5 && kind < 3.5) { base *= vec3(0.62, 1.0, 0.6); hi *= vec3(0.8, 1.0, 0.82); }
  if (kind > 3.5 && kind < 4.5) { base = mix(vec3(0.5, 0.56, 0.6), base, 0.35); hi = mix(vec3(0.92, 0.97, 1.0), hi, 0.4); }
}
// sheen of a fibre under two lights (Kajiya–Kay)
// (the low light is warm and mostly behind things; the sky is cool and overhead: a filament takes its colour from its lie)
vec3 sheenOf(vec3 T, vec3 V, float n){
  vec3 H1 = normalize(uL1 + V * 0.6), H2 = normalize(uL2 + V);
  float a = dot(T, H1), b = dot(T, H2);
  return vec3(1.0, 0.7, 0.4) * 1.25 * pow(max(1.0 - a * a, 0.0), n) + vec3(0.6, 0.84, 0.95) * 0.6 * pow(max(1.0 - b * b, 0.0), n * 0.6);
}
`,ve=`
uniform sampler2D tAttach;
uniform vec4 uGroup[8];    // x tension, y brightness, z grown, w plucked
uniform vec4 uGroupB[8];   // x warm, y gathered to the pad, z sag when slack, w -
uniform vec3 uPad;
uniform float uTime;
struct Strand { vec3 A; vec3 AB; vec3 bow; vec3 lat; float L; float tau; float loose; float amp; float nmode; float ph; };
Strand strandOf(vec4 a, vec4 b, vec4 p){
  Strand s;
  int gi = int(b.w + 0.5);
  vec4 g = uGroup[gi], gb = uGroupB[gi];
  float h1 = hash11(p.x * 91.7 + 3.1), h2 = hash11(p.x * 37.3 + 11.9), h3 = hash11(p.x * 53.9 + 7.7);
  s.A = a.w >= 0.0 ? texelFetch(tAttach, ivec2(int(a.w + 0.5), 0), 0).xyz : a.xyz;
  // late, everything is drawn in to the one place it hangs from (the main strand becomes the stalk)
  vec3 B = mix(b.xyz, uPad + (gi == 5 ? vec3(0.0, -0.031, 0.0) : (vec3(h1, 0.5, h2) - 0.5) * 0.03), gb.y);
  if (a.w < 0.0) s.A = mix(s.A, uPad + (vec3(h2, 0.5, h3) - 0.5) * 0.03 - vec3(0.0, 0.03 + 0.3 * h1, 0.0), gb.y * step(0.5, b.w - 5.0) * step(b.w, 6.5));
  s.AB = B - s.A;
  s.L = length(s.AB);
  s.tau = clamp(g.x * (0.72 + 0.56 * h3), 0.0, 1.0);
  float slack = mix(gb.z * (0.25 + 1.5 * h1 * h1), 0.002, pow(s.tau, 0.5)) * p.z;
  s.lat = normalize(cross(s.AB, vec3(0.0, 1.0, 0.0)) + vec3(1e-4, 0.0, 0.0));
  s.bow = vec3(0.0, -s.L * slack, 0.0) + s.lat * (h2 - 0.5) * s.L * (0.004 + slack * 0.22);
  s.loose = clamp(slack * 9.0, 0.04, 1.0);
  s.amp = g.w * s.tau * min(s.L, 1.2) * 0.0007 * (0.5 + h2);
  s.nmode = 1.0 + floor(h3 * 2.99);
  s.ph = p.x * 44.0;
  return s;
}
vec3 strandPoint(Strand s, float t, out vec3 T){
  float sh = 4.0 * t * (1.0 - t);
  vec3 P = s.A + s.AB * t + s.bow * sh;
  T = s.AB + s.bow * (4.0 - 8.0 * t);
  // slow air
  vec3 q = P * vec3(0.9, 0.7, 0.8);
  vec3 sw = vec3(sin(q.z * 1.3 + q.y * 0.7 + uTime * 0.31 + s.ph), 0.35 * sin(q.x * 1.1 + uTime * 0.23 + s.ph * 1.3), sin(q.x * 0.9 - q.y * 0.8 + uTime * 0.27 + s.ph * 0.7));
  P += sw * sh * (0.0006 + 0.012 * s.loose);
  // plucked: a standing wave, mode n, the part of it slow enough to see (the rest is drawn as blur)
  P += s.lat * s.amp * sin(3.14159265 * s.nmode * t) * sin(uTime * (9.0 + 5.0 * fract(s.ph)) + s.ph);
  return P;
}
`,ye=`
${_e}
uniform float uFocus, uK, uMaxCoc, uPxPerM, uRes, uNearClip, uSegs;
uniform vec3 uSplit;   // coc thresholds between the passes (full-res px)
float cocOf(float d){ return min(uK * abs(1.0 - uFocus / max(d, uNearClip)), uMaxCoc); }
float passWeight(float coc){
#if PASS == 0
  return 1.0 - smoothstep(uSplit.x * 0.8, uSplit.x * 1.2, coc);
#elif PASS == 1
  return smoothstep(uSplit.x * 0.8, uSplit.x * 1.2, coc) * (1.0 - smoothstep(uSplit.y * 0.8, uSplit.y * 1.2, coc));
#elif PASS == 2
  return smoothstep(uSplit.y * 0.8, uSplit.y * 1.2, coc);
#else
  return 1.0;
#endif
}
// P, T world · u 0..1 along · len metres · rad metres · spindle: metres of fast vibration drawn as blur
void ribbon(vec3 P, vec3 T, float u, float side, float len, float kind, float rad, float bright, float pulseAmp, float gT, float seed, float warm, float spindle, vec2 pulse, float segPx0){
  vec4 vp = viewMatrix * vec4(P, 1.0);
  vec3 vt = (viewMatrix * vec4(T, 0.0)).xyz;
  float d = max(-vp.z, uNearClip);
  float coc = cocOf(-vp.z);
  float pw = passWeight(coc) * step(uNearClip * 0.5, -vp.z);
  float pxPerM = uPxPerM * uRes;
  float coreTrue = rad * pxPerM / d;
  float core = max(coreTrue, 0.5);
#if PASS == 2
  float cocT = 0.0;
#elif PASS == 3
  float cocT = 0.6;
#else
  float cocT = coc * uRes;
#endif
  cocT += spindle * pxPerM / d;
  float R = core + cocT;
  float cf = cocT / R;
  float energy = coreTrue / R / mix(1.0, 0.7854, cf);
#if PASS == 0
  float halo = max(coreTrue - 0.7, 0.0) * 2.4;
#else
  float halo = 0.0;
#endif
  float hw = (R + 0.75 + halo) * step(0.0005, pw);
  vec3 sideV = normalize(cross(vt, vp.xyz) + vec3(1e-9, 0.0, 0.0));
  float pxToView = d / pxPerM;
  float cap = u < 0.0005 ? -1.0 : (u > 0.9995 ? 1.0 : 0.0);
  vp.xyz += sideV * side * hw * pxToView + normalize(vt + vec3(1e-9)) * cap * hw * pxToView;
  gl_Position = projectionMatrix * vp;

  vec3 base, hi;
  palette(kind, warm, base, hi);
  vec3 Tn = normalize(T + vec3(1e-9));
  vec3 V = normalize(cameraPosition - P);
  vec3 sheen = sheenOf(Tn, V, 36.0);
  float film = 0.0;
  if (kind > 1.5 && kind < 2.5) {
    // the membrane's weft is thin enough to interfere with itself: its colour turns with the angle it is seen at
    float c = sqrt(max(1.0 - pow(dot(Tn, V), 2.0), 0.0));
    // (the film of a glasswing: not the whole rainbow — cyan and violet, and a thread of pale gold between them)
    float h = (250.0 + 190.0 * fract(seed * 7.13) + 60.0 * sin(u * 9.0)) * (0.72 + 0.28 * c) / 170.0;
    vec3 tf = mix(vec3(0.74, 0.56, 1.0) * 1.15, vec3(0.4, 0.86, 1.0), 0.5 + 0.5 * cos(6.2831853 * h));
    float gold = 0.5 + 0.5 * cos(6.2831853 * (h * 0.5 + 0.21));
    tf = mix(tf, vec3(1.0, 0.8, 0.5), gold * gold * gold * 0.75);
    base = mix(base, base * (0.35 + 1.25 * tf), 0.8);
    hi = mix(hi, hi * (0.35 + 1.25 * tf), 0.8);
  }
  if (kind > 3.5 && kind < 4.5) sheen = sheen * 3.0 + vec3(0.6, 0.84, 0.95) * 0.2 * pow(max(1.0 - pow(dot(Tn, normalize(uL2 + V)), 2.0), 0.0), 6.0);
  // (the winding is lit like metal: almost no body, all sheen)
  float bodyK = kind > 3.5 && kind < 4.5 ? 0.1 : 0.6;
  // (every filament keeps a little sheen however dim it is — except one that has been let go altogether)
  vC = base * bright * bodyK + hi * sheen * (0.04 * min(1.0, bright / 0.02) + 0.8 * bright);
  vX = side * hw;
  vGeo = vec4(R, cf, energy, cap != 0.0 ? -hw : segPx0);
  vPar = vec4(u, u * len, pw, -vp.z);
  vLit = vec4(bright, pulseAmp, gT, seed);
  vAux = vec4(kind, coreTrue, coc, warm);
  vPul = vec4(pulse, 0.0, rad);
  vSh = sheen;
  vT = T;
  vPw = P;
}
#define HIDE { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
`,be=`
${ye}
attribute vec4 iA;     // xyz anchor, w index of a point on the animal (or -1)
attribute vec4 iB;     // xyz anchor, w group
attribute vec4 iP;     // seed, radius (m), slack scale, order in which it is laid (0..1)
${ve}
void main(){
  int gi = int(iB.w + 0.5);
  vec4 g = uGroup[gi], gb = uGroupB[gi];
  if (g.y <= 0.0005 || g.z <= 0.001) HIDE
  float seed = iP.x;
  float h1 = hash11(seed * 91.7 + 3.1), h3 = hash11(seed * 53.9 + 7.7);
  float gT = clamp(g.z * 1.5 - 0.5 * iP.w, 0.0, 1.0);
  if (gT <= 0.0) HIDE
  Strand s = strandOf(iA, iB, iP);
  // every filament is a little different: most are quiet, a few carry more light
  float own = 0.4 + 1.9 * h3 * h3 * h3;
  float bright = g.y * own * mix(0.3, 1.0, s.tau);

  // ---- which pass does this thread belong to? (cheap test on three points, before any real work)
  vec3 Mid = s.A + s.AB * 0.5 + s.bow;
  vec3 vA = (viewMatrix * vec4(s.A, 1.0)).xyz, vB = (viewMatrix * vec4(s.A + s.AB, 1.0)).xyz, vM = (viewMatrix * vec4(Mid, 1.0)).xyz;
  float dmin = min(-vA.z, min(-vB.z, -vM.z)), dmax = max(-vA.z, max(-vB.z, -vM.z));
  bool cull = dmax < 0.0;
  {
    float px = projectionMatrix[0][0], py = projectionMatrix[1][1];
    vec3 ax = vec3(vA.x, vB.x, vM.x) * px, ay = vec3(vA.y, vB.y, vM.y) * py;
    vec3 wv = max(-vec3(vA.z, vB.z, vM.z), 0.0) * 1.25 + 0.12;
    cull = cull || all(greaterThan(ax, wv)) || all(lessThan(ax, -wv)) || all(greaterThan(ay, wv)) || all(lessThan(ay, -wv));
  }
#if PASS < 3
  float cA = cocOf(-vA.z), cB = cocOf(-vB.z), cM = cocOf(-vM.z);
  float cmax = max(cA, max(cB, cM));
  float cmin = (dmin - uFocus) * (dmax - uFocus) < 0.0 ? 0.0 : min(cA, min(cB, cM));
#endif
#if PASS == 0
  cull = cull || cmin > uSplit.x * 1.25;
#elif PASS == 1
  cull = cull || cmax < uSplit.x * 0.75 || cmin > uSplit.y * 1.25;
#elif PASS == 2
  cull = cull || cmax < uSplit.y * 0.75;
#endif
  if (cull) HIDE

  float t = position.x;
  vec3 T;
  vec3 P = strandPoint(s, t, T);
  // light travelling along what is attended to, toward the animal; and each thread's own small glints
  float tp = 1.0 - fract(uTime * (0.16 + 0.1 * h1) + seed * 5.0) * 1.5 + 0.25;
  float tp2 = fract(uTime * (0.02 + 0.04 * h1) + seed * 3.0);
  float spindle = s.amp * abs(sin(3.14159265 * s.nmode * t)) * 1.6;
  float segPx = length((viewMatrix * vec4(T, 0.0)).xyz) / uSegs * uPxPerM * uRes / max(-(viewMatrix * vec4(P, 1.0)).z, uNearClip);
  // (the ones that run from it to the glass are drawn out as they go: half as thick at the pane, and fainter)
  float away = (gi == 2 || gi == 3) ? t : 0.0;
  ribbon(P, T, t, position.y, s.L, 0.0, iP.y * (1.0 - 0.5 * away), bright * (1.0 - 0.66 * smoothstep(0.0, 0.9, away)), g.w * s.tau, gT, seed, gb.x * s.tau, spindle, vec2(tp, tp2), segPx);
}
`,xe=`
${ye}
attribute vec3 aNext;  // the next point along the line (the same frame as position)
attribute vec4 aS;     // side ±1, distance along (raw units), whole length (raw units), random per line
attribute vec4 aK;     // kind, radius (m), when it starts being laid (0..1), how long that takes
uniform float uUnit;   // metres per raw unit
uniform float uTime;
#ifdef RIG
attribute vec2 aWing;
attribute vec3 aAlt;
attribute vec3 aNextAlt;
attribute vec4 aPart;
uniform vec4 uPose, uShape, uLimbs, uTwitch;
uniform vec3 uFeet[4];
uniform vec4 uHero;    // how much is drawn: veins and margins, weft, body, limbs
uniform vec4 uHeroB;   // x body shortened and thickened, y brightness, z warm, w glint
uniform vec4 uHeroC;   // x how far off it is seen from (1 = near; the light it is given for that is already in uHeroB.y)
${M}
vec3 posed(vec3 p, vec3 alt){
  if (aWing.x == 0.0) {
    vec3 b = bfBodyLocal(p, alt, vec3(0.0), aPart, uLimbs, uTwitch, uFeet);
    // going back: shorter, thicker
    b.y = mix(b.y, b.y * 0.62 - 1.5, uHeroB.x);
    b.xz *= mix(1.0, 1.75, uHeroB.x * step(aPart.x, 2.5));
    return b;
  }
  return bfWingBody(bfWingLocal(p.xy, aWing, uPose, uShape), aWing, uPose, uShape);
}
#else
attribute float aG;
uniform vec4 uPoly[8];     // grown, brightness, warm, glint
#endif
void main(){
  float kind = aK.x;
#ifdef RIG
  vec3 p0 = posed(position, aAlt), p1 = posed(aNext, aNextAlt);
  // (the dyed threads go with what they lie on: with the veins and margins on a wing, with the limbs on the body)
  float grown = kind < 1.5 || (kind > 7.5 && aWing.x != 0.0) ? uHero.x : (kind < 2.5 ? uHero.y : (kind < 6.5 ? uHero.z : uHero.w));
  float bright = uHeroB.y * (kind < 1.5 ? 0.9 : (kind < 2.5 ? 0.62 : (kind < 6.5 ? 0.5 : (kind < 7.5 ? 0.62 : (kind < 8.5 ? 1.5 : 1.12)))));
  // (from far off the weft is hundreds of filaments to the ember's four: the dyed threads are given more, so that the
  // small animal still has an ember edge and a white bar and is not one pale shape)
  if (kind > 7.5) bright *= 1.0 + 0.6 * (uHeroC.x - 1.0);
  // (…and the weft less: a glasswing's wing is clear, and seen small it must not close up into a white one)
  if (kind > 1.5 && kind < 2.5) bright /= 1.0 + 0.6 * (uHeroC.x - 1.0);
  float warm = kind > 1.5 && kind < 2.5 ? uHeroB.z * 0.25 : uHeroB.z;
  float glint = uHeroB.w;
#else
  vec3 p0 = position, p1 = aNext;
  vec4 m = uPoly[int(aG + 0.5)];
  float grown = m.x, bright = m.y, warm = m.z, glint = m.w;
#endif
  float gT = clamp((grown - aK.z) / max(aK.w, 1e-5), 0.0, 1.0);
  if (gT <= 0.0 || bright <= 0.0005) HIDE
  vec3 P = (modelMatrix * vec4(p0, 1.0)).xyz;
  vec3 T = (modelMatrix * vec4(p1, 1.0)).xyz - P;
  float u = aS.y / aS.z;
  float seed = aS.w;
  bright *= 0.7 + 0.6 * hash11(seed * 31.7);
  float tp2 = fract(uTime * (0.05 + 0.07 * hash11(seed * 9.1)) + seed * 3.0);
  ribbon(P, T, u, aS.x, aS.z * uUnit, kind, aK.y, bright, glint, gT, seed, warm, 0.0, vec2(-9.0, tp2), 8.0);
}
`,Se=`
${_e}
uniform sampler2D tDepth;
uniform vec2 uInvTarget;
uniform float uNear, uFar, uGain;
uniform vec3 uSplit;
#if PASS == 2
layout(location = 0) out vec4 oNear;
layout(location = 1) out vec4 oFar;
#endif

float sceneDepth(){
  float z = texture2D(tDepth, gl_FragCoord.xy * uInvTarget).x;
  float ndc = z * 2.0 - 1.0;
  return 2.0 * uNear * uFar / (uFar + uNear - ndc * (uFar - uNear));
}
// a line convolved with a disc: flat when sharp, a half-ellipse when blurred. x in px from the centre line.
float bandOf(float x, float e, float R, float cf){
  float rr = sqrt(x * x + e * e);
  float s = rr / R;
  return pow(max(1.0 - s * s, 1e-4), 0.5 * cf) * clamp(R - rr + 0.5, 0.0, 1.0);
}

void main(){
  float passW = vPar.z;
  if (passW < 0.003) discard;
#if PASS == 1 || PASS == 2
  if (sceneDepth() < vPar.w - 0.004) discard;      // the sharp pass uses the real depth buffer
#endif
  float e = min(vGeo.w, 0.0);
  float R = vGeo.x, cf = vGeo.y;
  float t = vPar.x, gT = vLit.z;
  float grown = gT > 0.999 ? 1.0 : smoothstep(gT, gT - 0.004, t);
  // the point that is laying it
  float tipW = 0.0022 / max(vPar.y / max(t, 1e-4), 0.01);
  float tip = gT > 0.999 ? 0.0 : exp(-pow((t - gT) / tipW, 2.0)) * step(0.0005, gT);
  vec3 base, hi;
  palette(vAux.x, vAux.w, base, hi);
  float bright = vLit.x, seed = vLit.w;
  float pulse = (exp(-pow((t - vPul.x) / 0.07, 2.0)) + 0.3 * exp(-pow((t - vPul.y) / 0.03, 2.0))) * vLit.y;
  vec3 pulseCol = mix(base, hi, 0.6) * pulse * (0.5 + 2.2 * bright);
  // (the veins are not laid, they are drawn in: no point of light on those)
  if ((vAux.x > 0.5 && vAux.x < 1.5) || vAux.x > 5.5) tip *= 0.08;
  if (vAux.x > 4.5 && vAux.x < 5.5) tip *= 5.0;
  vec3 tipCol = vec3(1.0, 0.9, 0.72) * tip * (2.0 + 5.0 * bright);
  // silk is laid wet and bright and cools as it sets: the last few turns behind the point that is writing it
  float hot = 0.0;
  if (vAux.x > 4.5 && vAux.x < 5.5 && gT < 0.999) {
    float behind = max(gT - t, 0.0) * vPar.y / max(t, 1e-4);      // metres of thread laid since this point
    hot = exp(-behind / 0.16) * 0.75 + exp(-behind / 0.55) * 0.25;
    hot *= step(0.0005, gT);
  }
  vec3 hotCol = vec3(1.0, 0.8, 0.5) * hot * (0.5 + 2.2 * bright);
  tipCol += hotCol;
  vec3 col;

#if PASS == 0
  float coreP = max(vAux.y, 0.5);
  float detail = smoothstep(1.1, 2.6, vAux.y) * (1.0 - smoothstep(0.2, 0.55, cf));
  if (detail > 0.001) {
    vec3 Tn = normalize(vT);
    vec3 V = normalize(cameraPosition - vPw);
    float along = vPar.y;
    float pitch = 0.0021 * (0.85 + 0.3 * hash11(seed * 13.0));
    float turn = along / pitch + seed * 7.0;
    // irregular thickness: slubs along the length, the silhouette follows the two brins
    float slub = 0.11 * sin(along * 310.0 + seed * 50.0) + 0.08 * sin(along * 97.0 + seed * 20.0);
    float hE = sin(3.14159265 * fract(sign(vX) * 0.5 + turn));
    float thick = mix(1.0, (1.0 + slub) * (0.86 + 0.14 * hE), detail);
    float rc = coreP * thick;
    float Rd = rc + (R - coreP);
    float band = bandOf(abs(vX), e, Rd, (R - coreP) / Rd) * vGeo.z;
    float u = clamp(vX / rc, -1.0, 1.0);
    // cylinder + two twisted brins
    vec3 S = normalize(cross(Tn, V));
    vec3 Fw = cross(S, Tn);
    float nz = sqrt(max(1.0 - u * u, 0.0));
    vec3 N = normalize(-S * u + Fw * nz);
    float v = fract(asin(u) / 3.14159265 + turn);
    float hgt = sin(3.14159265 * v);
    vec3 C = cross(Tn, N);
    vec3 G = normalize(C * 0.62 + Tn * 0.38);
    vec3 Np = normalize(N + G * cos(3.14159265 * v) * 0.75);
    vec3 Tf = normalize(cross(Np, G));
    float occ = mix(1.0, mix(0.26, 1.0, pow(hgt, 0.55)), detail);
    float fil = mix(1.0, 0.76 + 0.24 * sin(v * 47.0 + sin(along * 900.0 + seed * 9.0) * 1.4), detail);
    vec3 sheen = mix(vSh, sheenOf(Tf, V, 28.0) * 1.7 * fil, detail);
    // the gum that coats the pair is a thin film: its colour runs along the filament with its thickness
    vec3 film = thinFilm(clamp(dot(Np, V), 0.0, 1.0), 240.0 + 260.0 * (0.5 + 0.5 * sin(along * 41.0 + seed * 60.0)) + 120.0 * v, 1.55);
    film = mix(vec3(dot(film, vec3(0.3333))), film, 0.7);
    vec3 hiF = mix(hi, hi * (0.4 + 1.3 * film), 0.6 * detail);
    float limb = mix(1.0, 0.55 + 0.45 * (1.0 - nz), detail);
    // (close enough to see the brins, it is lit like a thing, not like a light: the body dims and the sheen draws it)
    float body = vAux.x > 3.5 && vAux.x < 4.5 ? 0.08 : mix(0.6, 0.2, detail);
    col = base * bright * (body * limb * occ * fil + 0.03) + pulseCol * occ + hiF * sheen * (0.05 * min(1.0, bright / 0.02) + 0.62 * bright) * occ + tipCol;
    col *= band * grown;
    // dew on the filament itself: beads one wavelength apart (see dew.js), each a small lens
    float rad = vPul.w;
    if (uDew > 0.001 && vAux.x > 0.5 && vAux.x < 3.5) {
      float lam = 12.6 * rad * (0.9 + 0.5 * hash11(seed * 3.3));
      float kb = along / lam + seed * 9.0;
      float cb = floor(kb);
      float hb = hash12(vec2(cb, seed * 57.0));
      float wet = uDew * (0.5 + 0.5 * sin(along * 14.0 + seed * 30.0));
      if (hb < wet) {
        float rb = rad * (1.5 + 1.6 * hash11(hb * 91.0));
        vec2 q = vec2((fract(kb) - 0.5) * lam, vX * rad / vAux.y + rb * 0.25) / rb;
        float rr = dot(q, q);
        if (rr < 1.0) {
          float nzb = sqrt(1.0 - rr);
          vec3 Nb = normalize(Tn * q.x - S * q.y + Fw * nzb);
          // the room upside down in it: the low warm light comes out on top, the sky underneath; a rim; one glint
          vec3 thru = (vec3(1.0, 0.74, 0.48) * smoothstep(0.1, 0.9, q.y * 0.6 + 0.5 + 0.3 * q.x) * 0.42 + vec3(0.35, 0.5, 0.52) * smoothstep(0.2, -0.8, q.y) * 0.22) * (0.6 + 1.6 * rr);
          float fr = pow(1.0 - nzb, 3.0);
          float gl = pow(max(dot(reflect(-V, Nb), normalize(vec3(-0.35, 0.8, 0.5))), 0.0), 50.0);
          vec3 bead = thru + vec3(0.5, 0.66, 0.7) * fr * 0.5 + vec3(1.0) * gl * 1.6;
          float aa = clamp((1.0 - sqrt(rr)) * rb * vAux.y / rad + 0.5, 0.0, 1.0);
          col = mix(col * 0.55, col * 0.3 + bead * (0.35 + 0.5 * bright), aa * detail) ;
        }
      }
    }
    // fuzz: a faint halo and single filaments leaving the thread
    if (abs(vX) > rc * 0.85) {
      float hx = max(abs(vX) - rc, 0.0) / coreP;
      float glow = exp(-hx * 2.4) * 0.06;
      float cell = along / 0.0019;
      float ci = floor(cell), cfr = fract(cell);
      float hh = hash12(vec2(ci, seed * 100.0 + sign(vX) * 3.0));
      float f0 = hash11(hh * 71.0) * 0.5;
      float slope = 1.0 + 2.6 * hash11(hh * 31.0);
      float hy = (cfr - f0) * slope * (0.6 + cfr);
      float dpx = abs(hx - hy) * coreP;
      float hair = step(hh, 0.36) * step(f0, cfr) * smoothstep(0.8, 0.0, dpx) * exp(-hx * 0.8) * (1.0 - cfr * cfr) * 0.3;
      col += base * (bright * 0.8 + pulse * 0.6) * (glow + hair) * detail * grown * step(0.0, vGeo.w);
    }
  } else {
    col = (vC + pulseCol + tipCol) * bandOf(abs(vX), e, R, cf) * vGeo.z * grown;
  }
  gl_FragColor = vec4(col * passW * uGain, 1.0);

#elif PASS == 1
  float s = sqrt(vX * vX + e * e) / R;
  col = vC + pulseCol + tipCol;
  col *= 1.0 + 0.25 * cf * smoothstep(0.5, 0.95, s);   // a hint of the optical ring at the rim of the band
  gl_FragColor = vec4(col * bandOf(abs(vX), e, R, cf) * vGeo.z * grown * passW * uGain, 1.0);

#elif PASS == 2
  col = (vC + pulseCol + tipCol) * bandOf(abs(vX), e, R, cf) * vGeo.z * grown * passW * uGain;
  float coc = vAux.z;
  float far = smoothstep(uSplit.z * 0.8, uSplit.z * 1.2, coc);
  float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
  oNear = vec4(col, l * coc) * (1.0 - far);
  oFar = vec4(col, l * coc) * far;

#else
  col = vC + pulseCol + tipCol;
  gl_FragColor = vec4(col * bandOf(abs(vX), e, R, cf) * vGeo.z * grown * uGain, 1.0);
#endif
}
`;function Ce(e){let t=e=>Array.from({length:e},()=>new h);return{tAttach:{value:e},tDepth:{value:null},uTime:{value:0},uFocus:{value:2},uK:{value:4},uMaxCoc:{value:80},uPxPerM:{value:1e3},uNearClip:{value:.02},uNear:{value:.02},uFar:{value:60},uSplit:{value:new k(1.7,9,27)},uGroup:{value:t(8)},uGroupB:{value:t(8)},uPoly:{value:t(8)},uPad:{value:new k},uDew:{value:0},uL1:{value:new k(.25,-.3,-.92).normalize()},uL2:{value:new k(-.3,.85,.3).normalize()}}}function we(t,n,r,i,a={},o=16){let s=new e({vertexShader:r===`strand`?be:xe,fragmentShader:Se,defines:r===`rig`?{PASS:i,RIG:1}:{PASS:i},uniforms:{...n,uRes:{value:[1,.5,.25,.25][i]},uSegs:{value:o},uInvTarget:{value:new E(1,1)},uGain:{value:.8},uUnit:{value:1},...a},glslVersion:i===2?b:null,blending:5,blendEquation:100,blendSrc:201,blendDst:201,blendSrcAlpha:201,blendDstAlpha:201,depthTest:i===0,depthWrite:!1,side:2,transparent:!0});return t.track(s)}function Te(e){let t=new Float32Array((e+1)*2*3),n=new Uint16Array(e*6);for(let r=0;r<=e;r++){let i=r/e;if(t.set([i,-1,0,i,1,0],r*6),r<e){let e=r*2;n.set([e,e+1,e+2,e+2,e+1,e+3],r*6)}}return{pos:t,idx:n}}var Ee=class{constructor(e=!1){this.rig=e,this.pos=[],this.next=[],this.s=[],this.k=[],this.g=[],this.wing=[],this.alt=[],this.nextAlt=[],this.part=[],this.idx=[],this.count=0,this.lines=0}add(e,{kind:t=0,radius:n=4e-4,radii:r=null,start:i=0,span:a=1,group:o=0,rand:s=0,extra:c=null,closed:l=!1}={}){let u=l?[...e,e[0]]:e,d=u.length;if(d<2)return 0;let f=0,p=[0];for(let e=1;e<d;e++)p.push(f+=Math.hypot(u[e][0]-u[e-1][0],u[e][1]-u[e-1][1],u[e][2]-u[e-1][2]));if(!(f>0))return 0;let m=t=>c?c(Math.min(t,e.length-1)%e.length):null;for(let e=0;e<d;e++){let c=u[e],l=e<d-1?u[e+1]:[2*c[0]-u[e-1][0],2*c[1]-u[e-1][1],2*c[2]-u[e-1][2]],h=m(e),g=this.rig&&e<d-1?m(e+1):null,_=r?r[Math.min(e,r.length-1)]:n;for(let n of[-1,1])if(this.pos.push(c[0],c[1],c[2]),this.next.push(l[0],l[1],l[2]),this.s.push(n,p[e],f,s),this.k.push(t,_,i,a),this.rig){let t=h.alt||c,n=g?g.alt||l:[2*t[0]-(m(e-1).alt||u[e-1])[0],2*t[1]-(m(e-1).alt||u[e-1])[1],2*t[2]-(m(e-1).alt||u[e-1])[2]];this.wing.push(h.wing[0],h.wing[1]),this.alt.push(t[0],t[1],t[2]),this.nextAlt.push(n[0],n[1],n[2]),this.part.push(h.part[0],h.part[1],h.part[2],h.part[3])}else this.g.push(o);if(e<d-1){let t=this.count+e*2;this.idx.push(t,t+1,t+2,t+2,t+1,t+3)}}return this.count+=d*2,this.lines++,f}geometry(e){let n=new v,r=(e,n)=>new t(e,n);return n.setAttribute(`position`,r(this.pos,3)),n.setAttribute(`aNext`,r(this.next,3)),n.setAttribute(`aS`,r(this.s,4)),n.setAttribute(`aK`,r(this.k,4)),this.rig?(n.setAttribute(`aWing`,r(this.wing,2)),n.setAttribute(`aAlt`,r(this.alt,3)),n.setAttribute(`aNextAlt`,r(this.nextAlt,3)),n.setAttribute(`aPart`,r(this.part,4))):n.setAttribute(`aG`,r(this.g,1)),n.setIndex(this.count>65535?new O(this.idx,1):new w(this.idx,1)),e.track(n)}},De=Math.PI/180,L=.004,R=new k(0,2,0),z=-3.2,B=new k(0,-.2,0),Oe=new k(.42,-.8,z),ke=new k(-.24,.22,-.06),V=new k(-1.1,1,-3.1500000000000004),Ae=-2.4,je=.075,H=new k(0,1.932,0),U=new k(-4*L,0,0),W=new k(-4*L,H.y+.012,0),G={LEAF:0,DROP:1,LIGHT:2,PANE:3,PAD:4,MAIN:5,AMBIENT:6,LOOSE:7},Me=[ke,B,Oe,V,R],K={LEAF:0,TRAIL:1,PAD:2,WIND:3,STALK:4,HOLD_LIGHT:5,HOLD_PANE:6};function q(e,t){if(t<=e[0][0])return e[0][1];for(let n=1;n<e.length;n++)if(t<=e[n][0]){let r=(t-e[n-1][0])/(e[n][0]-e[n-1][0]);return e[n-1][1]+(e[n][1]-e[n-1][1])*r*r*(3-2*r)}return e[e.length-1][1]}var Ne=[[0,0],[.225,0],[.265,1],[.725,1],[.775,0],[1,0]],Pe=[[0,0],[.045,0],[.1,.85],[.15,.95],[.185,.22],[.215,.22],[.24,.6],[.76,.5],[.8,.9],[.86,.25],[.9,0],[1,0]],Fe=[[0,.5],[.26,.62],[.7,.62],[.76,.5],[1,.5]],Ie=[[0,.3],[.05,.34],[.215,1],[.8,1],[.895,0],[1,0]],Le=[[0,1],[.86,1],[.935,0],[1,0]],Re=[[0,1],[.84,1],[.9,0],[1,0]],ze=[[0,0],[.84,0],[.915,1],[1,1]],Be=[[0,1],[.93,1],[.98,0],[1,0]],Ve=[[0,0],[.895,0],[.982,1],[1,1]],He=[[0,0],[.9,0],[.985,1],[1,1]],Ue=[[0,1],[.08,1],[.14,1.1],[.8,1.2],[1,1.2]],We=[[0,U.x,U.y,U.z],[.225,U.x,U.y,U.z],[.285,.1,.12,.22],[.36,-.04,.2,.2],[.45,.15,-.13,.14],[.53,.3,-.06,-.05],[.61,-.08,.42,-.2],[.69,.1,1.45,.14],[.775,W.x,W.y,W.z],[1,W.x,W.y,W.z]],Ge=(e,t)=>{let n=e.length,r=r=>{if(r<=0||r>=n-1)return 0;let i=(e[r][t]-e[r-1][t])/(e[r][0]-e[r-1][0]),a=(e[r+1][t]-e[r][t])/(e[r+1][0]-e[r][0]);if(i*a<=0)return 0;let o=.5*(i+a),s=3*Math.min(Math.abs(i),Math.abs(a));return Math.abs(o)>s?Math.sign(o)*s:o};return i=>{i=m(i,0,1);let a=0;for(;a<n-2&&i>e[a+1][0];)a++;let o=e[a+1][0]-e[a][0],s=m((i-e[a][0])/o,0,1),c=s*s,l=c*s;return(2*l-3*c+1)*e[a][t]+(l-2*c+s)*r(a)*o+(-2*l+3*c)*e[a+1][t]+(l-c)*r(a+1)*o}},Ke=Ge(We,1),qe=Ge(We,2),Je=Ge(We,3),Ye=(e,t)=>t.set(Ke(e),qe(e),Je(e)),Xe=[[.315,.345,.395,.425],[.405,.435,.48,.505],[.485,.515,.565,.59],[.57,.6,.65,.68],[.66,.7,.86,.93]],Ze=(e,t)=>ee(t,...Xe[e]),Qe=[[0,0],[.215,0],[.33,1],[1,1]],$e=[[0,0],[.775,0],[.9,1],[1,1]],et=[[0,1],[.79,1],[.905,0],[1,0]],tt=[[0,.4],[.262,.4],[.3,1],[.79,1],[.86,.45],[1,.45]],nt=[[0,.3],[.262,.3],[.305,1],[.775,1],[.84,.1],[1,.1]],rt=[[0,.4],[.2,.4],[.32,.12],[.75,.1],[.82,.3],[1,.22]],it=[[0,1],[.6,1],[.8,.5],[1,.4]],at=.76/2/Math.tan(12*De),ot=je/.22,st=ot/2/Math.tan(10*De),ct=2.0613636363636365-ot/2-W.y,lt=[[0,[-U.x,-.16,at],[-U.x,-.16,0],24,0,16,1],[.05,[-U.x,-.155,at-.12],[-U.x,-.155,0],24,0,16,1],[.115,[.26,-.03,.5],[-.035,.012,0],26,.5,16,.95,{look:[-.05,.012,0],open:.72}],[.155,[.2,0,.34],[-.045,.02,0],26,.5,18,.9,{look:[-.058,.02,0],open:.78}],[.195,[-.05,.04,.125],[-.062,.03,0],26,.15,16,.86],[.215,[-.066,.02,.125],[-.074,.012,0],26,.15,16,.86],[.245,[-.02,.08,.36],[-.05,.02,0],28,.2,14,.9],[.3,[.5,.5,2.7],[0,.05,0],34,.3,5,1.12],[.335,[.3,.5,2.3],[-.05,.03,0],32,.3,6,1.1],[.385,[.34,.42,.78],[-.07,.02,-.02],30,.35,9,1],[.455,[.34,-.03,.82],[-.06,-.035,0],26,.4,12,.95],[.535,[-.5,.2,.8],[.12,-.07,-.2],30,.35,9,.92],[.62,[.72,-.22,.6],[-.2,.14,-.5],32,.3,2.6,1,{pos:[.5,-.3,.86],look:[-.035,.06,-.1],open:.3}],[.7,[.45,.3,1.15],[0,.12,0],32,.3,8,1],[.79,[.26,-.1,.62],[.03,-.01,0],26,.5,22,.95,{look:[-.02,-.01,0],open:.6}],[.86,[-.1,-.03,.38],[0,-.01,0],26,.7,20,.92,{pos:[-.1,-.03,.66],look:[-.07,-.012,0],open:.7}],[.955,[-W.x,ct,st],[-W.x,ct,0],20,0,22,1],[1,[-W.x,ct,st],[-W.x,ct,0],20,0,22,1]],ut=lt.map(e=>e[7]?[e[0],e[7].pos||e[1],e[7].look||e[2],e[7].fov||e[3],e[7].open??e[4],e[5],e[6]]:e),dt=e=>{let t=[];for(let n=1;n<=2;n++)for(let r=0;r<3;r++)t.push(Ge(e.map(e=>[e[0],e[n][r]]),1));let n=[3,4,5,6].map(t=>e.map(e=>[e[0],e[t]]));return{camF:t,fov:e=>q(n[0],e),open:e=>q(n[1],e),K:e=>q(n[2],e),exposure:e=>q(n[3],e)}},ft=dt(lt),pt=dt(ut),J=new k,mt=new k,ht=new k,gt=new k,_t=new k,vt=(e,t,n,r,i)=>{r.set(e.camF[0](t),e.camF[1](t),e.camF[2](t)).add(_t),i.set(e.camF[3](t),e.camF[4](t),e.camF[5](t)).add(_t);let a=e.fov(t),o=e.open(t);return n>0&&o>0&&(a=2*Math.atan(Math.tan(a*Math.PI/360)*(1+o*n))*180/Math.PI),a};function yt(e,t,n,r){t=m(t,0,1),Ye(t,_t);let i=m((1.25-n)/.7,0,1),a=vt(i>=1?pt:ft,t,i,J,mt);if(i>0&&i<1){let e=vt(pt,t,i,ht,gt);J.lerp(ht,i),mt.lerp(gt,i),a+=(e-a)*i}return e.position.copy(J),e.up.set(0,1,0),e.lookAt(mt),(Math.abs(e.fov-a)>1e-4||e.aspect!==n)&&(e.fov=a,e.aspect=n,e.updateProjectionMatrix()),e.updateMatrixWorld(!0),e.matrixWorldInverse.copy(e.matrixWorld).invert(),r.hero=_t,r.focus=Math.max(.08,J.distanceTo(mt)),r.far=Math.max(1,J.distanceTo(_t)/.85)**1.15,r.K=ft.K(t),r.exposure=ft.exposure(t),r}function bt(e,t){let n=!1;for(let r=0,i=t.length-1;r<t.length;i=r++){let a=t[r],o=t[i];a[1]>e[1]!=o[1]>e[1]&&e[0]<(o[0]-a[0])*(e[1]-a[1])/(o[1]-a[1])+a[0]&&(n=!n)}return n}var xt=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},St=[[0,100],[.3,100],[.375,-42],[.45,-105],[.53,24],[.61,-60],[.69,60],[1,60]],Ct=[[0,.5],[.6,.5],[.68,.7],[.75,.9],[1,.9]],wt=[[0,.75],[.3,.75],[.37,0],[.63,0],[.7,-.25],[1,-.25]],Tt=[[0,0],[.24,0],[.3,1],[.36,.5],[.66,.5],[.7,.8],[.77,0],[1,0]],Et=[[0,.5,.6],[0,4.6,.3],[0,-6,.2],[0,-10.9,-.5],[9,1.6,1,0],[9,1.6,-1,0],[10,-1.9,1,0],[10,-1.9,-1,0],[6.5,1.8,1,1],[6.5,1.8,-1,1],[7.5,-1.9,1,1],[7.5,-1.9,-1,1]],Y=new k,Dt=new k,Ot=new k,kt=new k,At=new k,jt=new f,Mt=new i,Nt=new i,Pt=new k(1,1,1),Ft=(e,t,n,r)=>e.set(t.x+(n.x-t.x)*r,t.y+(n.y-t.y)*r,t.z+(n.z-t.z)*r,t.w+(n.w-t.w)*r);async function It(e,t){let n=e.rng(205),a=new Ee(!0),o=(e,t)=>()=>({wing:[e,t],part:[-1,0,0,-1]});for(let t of[0,1]){let r=me(t,96),i=N(t,4),s=Math.max(...r.map(e=>Math.hypot(e[0],e[1])))*1.01,c=0;r.forEach((e,t)=>{Math.hypot(e[0],e[1])>Math.hypot(r[c][0],r[c][1])&&(c=t)});let l=r.slice(0,c+1).map(e=>[e[0],e[1],0]),u=[r[0],...r.slice(c).reverse()].map(e=>[e[0],e[1],0]);for(let e of[1,-1]){a.add(l,{kind:1,radius:.055*L,rand:n(),extra:o(e,t)}),a.add(u,{kind:1,radius:.055*L,rand:n(),extra:o(e,t)});for(let c of i){let i=[];for(let e of c.points){if(i.length>1&&!bt(e,r))break;i.push([e[0],e[1],0])}if(i.length<2)continue;let l=i.map((e,t)=>(c.r0+(c.r1-c.r0)*t/(i.length-1))*L*.56),u=Math.hypot(i[0][0],i[0][1])/s,d=Math.hypot(i[i.length-1][0],i[i.length-1][1])/s;a.add(i,{kind:1,radii:l,rand:n(),start:Math.min(u,d),span:Math.max(.03,Math.abs(d-u)),extra:o(e,t)})}}let d=r.length,f=e=>Math.hypot(e[0],e[1])/s,p=r.map((e,n)=>{let i=r[(n+d-1)%d],a=r[(n+1)%d],o=Math.hypot(a[0]-i[0],a[1]-i[1])||1,[s,c]=re(t,e[0],e[1]),l=Math.min(.4,.32*s);return{p:e,n:[(a[1]-i[1])/o,-(a[0]-i[0])/o],rim:l,ew:Math.min(.62,(s-l)*.6*c),k:xt(.12,.55,c)*xt(1.2,4,Math.hypot(e[0],e[1]))}});for(let e of[`ew`,`k`]){let t=p.map(t=>t[e]);p.forEach((n,r)=>{let i=0;for(let e=-4;e<=4;e++)i+=t[(r+e+d)%d]*(5-Math.abs(e));n[e]=Math.min(+(t[r]>0),i/25)})}let m=[[.1,.5,.03],[.34,0,.042],[.62,.45,.034],[.9,1,.028]],h=[];for(let[e,t,n]of[[1,c,1],[d-1,c,-1]]){let r=[];for(let i=e;n>0?i<=t:i>=t;i+=n)p[i].k>.02?r.push({...p[i],i}):r.length&&(h.push(r),r=[]);r.length&&h.push(r)}for(let e of[1,-1]){for(let r of h){if(r.length<3)continue;let i=f(r[0].p),s=f(r[r.length-1].p),l=r.length-1;r.forEach((e,t)=>e.t=Math.min(r[0].i===c?1:xt(0,1,t/Math.min(6,l)),r[l].i===c?1:xt(0,1,(l-t)/Math.min(6,l))));for(let[c,l,u]of m){let d=r.map(e=>[e.p[0]+e.n[0]*(e.rim+e.ew*c),e.p[1]+e.n[1]*(e.rim+e.ew*c),0]);a.add(d,{kind:8+.4*l,radii:r.map(e=>u*Math.max(.02,e.k*e.t)*L),rand:n(),start:Math.min(i,s),span:Math.max(.03,Math.abs(s-i)),extra:o(e,t)})}}for(let r=1;r<d;r++){let i=p[r-1],s=p[r],c=e=>(t?Math.atan2(e[1]+1.4,e[0]-8.2)*11.6:e[0]*1.13)/1.5,l=c(i.p),u=c(s.p);if(Math.abs(u-l)>.5)continue;let d=Math.floor(Math.max(l,u)-.5)+.5;if(d<Math.min(l,u))continue;let m=(d-l)/(u-l||1),h=i.p[0]+(s.p[0]-i.p[0])*m,g=i.p[1]+(s.p[1]-i.p[1])*m;if(re(t,h,g)[0]<1.05||!t&&g>-1.2)continue;let _=f([h,g]),v=[];for(let e=0;e<=10;e++){let t=e/10*Math.PI*2;v.push([h+s.n[0]*.22+Math.cos(t)*.085,g+s.n[1]*.22+Math.sin(t)*.085,0])}a.add(v,{kind:9,radius:.03*L,rand:n(),start:_-.01,span:.03,extra:o(e,t)})}if(!t){let i=I.b[0]-I.a[0],s=I.b[1]-I.a[1],c=Math.hypot(i,s);for(let l=0;l<9;l++){let u=(l+.5)/9*2-1,d=[];for(let e=0;e<=14;e++){let t=.02+e/14*.97,n=I.w*(.55+.45*xt(0,.22,t))*(1-.8*t*Math.sqrt(t))*.92,a=[I.a[0]+i*t+s/c*u*n,I.a[1]+s*t-i/c*u*n,0];bt(a,r)&&d.push(a)}if(d.length<3)continue;let p=f(d[0]),m=f(d[d.length-1]);a.add(d,{kind:9,radius:(.027+.011*(1-Math.abs(u)))*L,rand:n(),start:Math.min(p,m),span:Math.max(.03,Math.abs(m-p)),extra:o(e,t)})}}}await e.yield()}let s=e.quality.level>=1;for(let t of[0,1]){let r=me(t,64),i=ue[t],c=s?.4:.62,l=[],u=0,d=!1;for(let e=1.6;e<i+1.5;e+=c*(.82+.36*n())){let t=.55/e,i=[],a=()=>{if(i.length>2){d&&i.reverse();let e=0;for(let t=1;t<i.length;t++)e+=Math.hypot(i[t][0]-i[t-1][0],i[t][1]-i[t-1][1]);l.push({pts:i,len:e,at:u}),u+=e}i=[]},o=n()*6.28;for(let n=-1.35;n<=1.1;n+=t){let t=e+.12*Math.sin(n*9+o),s=[t*Math.cos(n),t*Math.sin(n),0];bt(s,r)?i.push(s):a()}a(),d=!d}for(let e of[1,-1])for(let r of l)a.add(r.pts,{kind:2,radius:.028*L,start:r.at/u,span:r.len/u,rand:n(),extra:o(e,t)});await e.yield()}let c=[[F.THORAX,oe,9],[F.ABDOMEN,ne,11],[F.HEAD,A,5]];for(let[e,t,r]of c)for(let i of[1,-1]){let o=[],s=[],c=r*18;for(let n=0;n<=c;n++){let a=n/c,l=t(a),u=i*a*r*Math.PI*2+(i>0?0:1.3);o.push([Math.cos(u)*l.rx,l.y,l.z+Math.sin(u)*l.rz]),s.push({wing:[0,0],part:[e,a,u/(Math.PI*2)%1,-1]})}if(a.add(o,{kind:6,radius:(i>0?.034:.024)*L,rand:n(),extra:e=>s[e]}),e===F.HEAD)break}let l={thorax:F.THORAX,abdomen:F.ABDOMEN,head:F.HEAD,antenna:F.ANTENNA,palp:F.PALP,tongue:F.TONGUE,leg:F.LEG,brush:F.LEG};for(let e of j(14)){let t=e.points.length;if(e.rings)for(let[r,i]of[[0,1],[0,-1],[2,1],[2,-1]]){let o=e.rings.map(e=>r===0?[e.rx*i,e.y,e.z]:[0,e.y,e.z+e.rz*i]);a.add(o,{kind:6,radius:.045*L,rand:n(),extra:n=>({wing:[0,0],part:[l[e.part],n/(t-1),r===0?i>0?0:.5:i>0?.25:.75,-1]})})}else{let r=e.part===`antenna`?e.side>0?10:11:e.part===`brush`?-2:e.leg,i=n=>e.part===`leg`?[0,.1,.4,.72,1][n]:n/(t-1),o=e.part===`antenna`?e=>Math.max(.02,e*.85):e=>Math.max(.028,e*.6);a.add(e.points,{kind:7,radii:e.radius.map(e=>o(e)*L),rand:n(),extra:t=>({wing:[0,0],alt:e.alt?e.alt[t]:e.points[t],part:[l[e.part],i(t),0,r]})})}}for(let e of[1,-1]){let t=ge(e),r=[],i=[];for(let n=0;n<=50;n++){let a=n/50,o=P+.02+(.975-P)*a,s=t(o),c=a*5*Math.PI*2,l=le(o)*1.25+.02;r.push([s[0]+Math.cos(c)*l,s[1],s[2]+Math.sin(c)*l]),i.push({wing:[0,0],part:[F.ANTENNA,o,0,e>0?10:11]})}a.add(r,{kind:8.08,radius:.03*L,rand:n(),extra:e=>i[e]})}for(let e of ce)for(let t of e[0]===0?[1]:[1,-1]){let r=[e[0]*t,e[1],e[2]],i=Math.hypot(r[0],r[2]-.2)||1,o=r[0]/i,s=(r[2]-.2)/i,c=[];for(let t=0;t<=8;t++){let n=t/8*Math.PI*2,i=Math.cos(n)*e[3]*.5,a=Math.sin(n)*e[3]*.5;c.push([r[0]+s*i+o*.03,r[1]+a,r[2]-o*i+s*.03])}a.add(c,{kind:9,radius:.045*L,rand:n(),extra:()=>({wing:[0,0],part:[F.THORAX,.5,0,-1]})})}await e.yield();let u=a.geometry(e),d=ae();de.forEach((e,t)=>d.feet[t].set(-Math.sign(e[0])*(Math.abs(e[0])-.3),0,-.4));let p=ae(),g=ae(),_={...se(d),uHero:{value:new h(1,1,1,1)},uHeroB:{value:new h(0,1.4,.5,.6)},uHeroC:{value:new h(1,0,0,0)},uUnit:{value:L}},v=new f,y=[0,1,2,3].map(n=>{let i=new r(u,we(e,t,`rig`,n,_));return i.frustumCulled=!1,i.matrixAutoUpdate=!1,i.matrix=v,i.matrixWorld=v,i.matrixWorldAutoUpdate=!1,i}),b=new Float32Array(64),x=t.tAttach.value,S=new k,C=typeof matchMedia==`function`&&matchMedia(`(prefers-reduced-motion: reduce)`).matches;jt.makeBasis(new k(0,0,1),new k(0,1,0),new k(-1,0,0));let w=new i().setFromRotationMatrix(jt);return{meshes:y,pose:d,uniforms:_,matrix:v,position:S,segments:a.idx.length/6,update(e,t,n=0,r=1){let i=q(Ne,e),a=q(Pe,e);pe(p,t,.37,a);let o=fe(g,t,q(Fe,e)*(C?.45:1));Ft(d.wings,p.wings,g.wings,i),Ft(d.limbs,p.limbs,g.limbs,i),Ft(d.twitch,p.twitch,g.twitch,i);let s=q(ze,e);d.shape.set(1,.5*s,0,0),Ye(e,S),S.x+=s*.018,S.y-=s*.004;let c=q(Tt,e)*i*(C?.4:1);S.x+=(Math.sin(t*.83)+.5*Math.sin(t*1.97+1.3))*.022*c,S.y+=(Math.sin(t*.71+2.1)+.5*Math.sin(t*1.63+.4))*.016*c+o.lift*4*.5*i,S.z+=(Math.cos(t*.67+.9)+.5*Math.sin(t*2.23+2))*.022*c;let l=q(St,e)*De+n+.12*Math.sin(t*.5)*c;Dt.set(Math.sin(l),0,-Math.cos(l)),he(Dt,q(Ct,e)+o.pitch*.6,q(wt,e)+.1*Math.sin(t*.9+1)*c,Ot,kt,At),jt.makeBasis(Ot,kt,At),Nt.setFromRotationMatrix(jt),Mt.copy(w).slerp(Nt,i),v.compose(S,Mt,Pt.setScalar(L));let u=_;u.uHero.value.set(q(Le,e),q(Ie,e),q(Be,e),q(Re,e)),u.uHeroB.value.set(s,q(Ue,e)*r,.42,.7),u.uHeroC.value.x=r;for(let e=0;e<Et.length;e++){let t=Et[e];t.length===4?ie(Y,t[0],t[1],t[2],t[3],d):Y.set(t[0],t[1],t[2]),Y.applyMatrix4(v),b[e*4]=Y.x,b[e*4+1]=Y.y,b[e*4+2]=Y.z,b[e*4+3]=1}return x.image.data.set(b),x.needsUpdate=!0,m(i,0,1)}}}function Lt(e){let t=new u(new Float32Array(64),16,1,p,o);return t.minFilter=t.magFilter=d,t.needsUpdate=!0,e.track(t)}var X=[-.62,.235,-.16],Rt=[.15,.118,.05],zt=new k(.18,-.74,.62).normalize();function Bt(e,t,n=[]){let r=.105*Math.sin(Math.PI*e**.72)**.9*(1-.25*e),i=Math.sin(Math.PI*e)*.075,a=t*t*.03;return n[0]=X[0]+(Rt[0]-X[0])*e+zt.x*t*r,n[1]=X[1]+(Rt[1]-X[1])*e+i+zt.y*t*r+a*.3,n[2]=X[2]+(Rt[2]-X[2])*e+zt.z*t*r-a,n}var Vt=.0195;function Ht(e,t,n=0,r=[]){let i=Math.max(Math.sin(Math.PI*e**1.1),0)**.52*(.36+.64*Math.min(1,(e/.45)**1.3))*(.93+.07*Math.sin(e*5.2-.2)),a=Math.cos(t),o=Vt*i*(1+.3*Math.exp(-(((e-.6)/.2)**2))*Math.max(a,0)+.04*Math.sin(e*52)*(1-Math.min(1,e/.45)))+n+.0011*(1-e),s=je*.2*Math.sin(Math.PI*e**.75)*(1-.3*e)-.0085;return r[0]=H.x+s+o*a*.92,r[1]=H.y+je/2-e*je,r[2]=H.z+o*Math.sin(t),r}function Ut(t,n){let i=t.rng(51),o=t.quality.level,c=o>=1?20:14,l=[.55,.8,1][o],u=[],d=[],f=(e,t,n,r,a,o,s=1,c=0)=>{let f=i(),p=Math.max(1,Math.round(a*l));for(let a=0;a<p;a++){let l=()=>(i()-.5)*.008,p={A:[e[0],e[1],e[2],t],B:[n[0]+l(),n[1]+l(),n[2]+l(),r],P:[i(),o*(.6+.8*i()*i()),s*(.7+.6*i()),Math.min(1,f+.08*i())]};u.push(p),c>0&&a===0&&d.push({it:p,dew:c})}},p=()=>i()<.45?Math.floor(i()*4):4+Math.floor(i()*8),m={A:[R.x,R.y,R.z,-1],B:[0,Ae,0,G.MAIN],P:[.371,46e-5,0,0]};u.push(m),d.push({it:m,dew:3});let h=[];for(let e=0;e<26;e++)h.push(Bt(.25+.7*i(),i()<.4?0:(i()<.5?-1:1)*(.5+.5*i())));for(let e of h.slice(0,16))f([0,0,0],p(),e,G.LEAF,3,42e-5,1,+(i()<.5));for(let e=0;e<7;e++)f([0,0,0],p(),[B.x+(i()-.5)*.004,B.y+.013+i()*.05,B.z],G.DROP,3,4e-4,1,1);for(let e=0;e<4;e++)f([0,0,0],p(),[B.x,B.y-.014-i()*.04,B.z],G.DROP,2,4e-4,1,1);let g=[];for(let e=0;e<22;e++){let e=i()*6.283,t=.08+.5*Math.sqrt(i());g.push([Oe.x+Math.cos(e)*t,Oe.y+Math.sin(e)*t*.7+.1,z+.04])}for(let e of g)f([0,0,0],p(),e,G.LIGHT,3,4e-4,1,+(i()<.3));let _=[];for(let e=0;e<24;e++){let e=i()<.5,t=Math.round((V.x+(i()-.5)*2.2)/.9-.5)+.5,n=Math.round((V.y+(i()-.5)*1.6-.25)/1.25);_.push(e?[t*.9,V.y+(i()-.5)*1.9,z+.04]:[V.x+(i()-.5)*2.4,n*1.25+.25,z+.04])}for(let e of _)f([0,0,0],p(),e,G.PANE,3,4e-4,1,+(i()<.3));for(let e=0;e<9;e++)f([0,0,0],p(),[R.x+(i()-.5)*.03,R.y,R.z+(i()-.5)*.03],G.PAD,3,45e-5,.6,+(e<4));let v=[()=>h[Math.floor(i()*h.length)],()=>[(i()-.5)*5.5,-.9+i()*3,z+.04],()=>[(i()-.5)*4.5,2,(i()-.5)*.04],()=>[(i()-.5)*3.5,-1.7-i()*.6,-1.5+i()*2.6],()=>[(i()<.5?-1:1)*(.7+i()*1.6),-.6+i()*2.6,.7+i()*1.6],()=>[0,-1.2+i()*2.9,0]];for(let e=0;e<120;e++){let e=Math.floor(i()*v.length),t=Math.floor(i()*v.length);t===e&&(t=(e+1+Math.floor(i()*(v.length-1)))%v.length),f(v[e](),-1,v[t](),G.AMBIENT,2+Math.floor(i()*2.5),4e-4,1,+(i()<.22))}for(let e=0;e<7;e++){let e=(i()<.5?-1:1)*(.02+i()*i()*.3),t=.04+i()*.16;u.push({A:[e,2,(i()-.5)*.03,-1],B:[e+(i()-.5)*.12,2-t*(.3+.7*i()),(i()-.5)*.1,G.LOOSE],P:[i(),22e-5,1.6+i()*2,i()]})}let b=u.length,x={A:new Float32Array(b*4),B:new Float32Array(b*4),P:new Float32Array(b*4)};u.forEach((e,t)=>{e.index=t,x.A.set(e.A,t*4),x.B.set(e.B,t*4),x.P.set(e.P,t*4)});let C=new s,{pos:w,idx:T}=Te(c);C.setAttribute(`position`,new S(w,3)),C.setIndex(new S(T,1)),C.setAttribute(`iA`,new a(x.A,4)),C.setAttribute(`iB`,new a(x.B,4)),C.setAttribute(`iP`,new a(x.P,4)),C.instanceCount=b,t.track(C);let E=(e,t)=>{let n=new r(e,t);return n.frustumCulled=!1,n.matrixAutoUpdate=!1,n},D=[0,1,2,3].map(e=>E(C,we(t,n,`strand`,e,{},c))),O=new Ee(!1),ee=(e,t=40)=>Array.from({length:t+1},(n,r)=>e(r/t));O.add(ee(e=>Bt(e,0)),{kind:3,radius:.0011,group:K.LEAF,rand:i()});for(let e of[-1,1]){O.add(ee(t=>Bt(t,e),56),{kind:3,radius:6e-4,group:K.LEAF,rand:i()});for(let t=0;t<7;t++){let n=.1+t*.115;O.add(ee(t=>Bt(n+t*(.1+.05*(1-n)),e*t**.8*.985),16),{kind:3,radius:42e-5,group:K.LEAF,rand:i()})}}O.add([Bt(0,0),[X[0]-.4,X[1]+.35,X[2]-.2]],{kind:3,radius:.0012,group:K.LEAF,rand:i()});let te=[[[0,.05,0],[-.17,.3,-.05],13,.03,0],[[0,-.02,0],[0,-.19,0],9,.022,.1],[[.01,0,0],[.62,-.2,-.5],19,.04,.2],[[-.01,.03,0],[-.55,.42,-.6],19,.04,.32],[[0,.1,0],[.03,.85,.02],22,.03,.44],[[.02,-.03,.02],[.5,-.5,.45],16,.04,.56],[[-.02,0,.02],[-.6,-.25,.3],16,.04,.66]],ne=new k(0,1,0),A=new k,j=new k,M=new k,re=.34,N={A:[],E1:[],E2:[],E3:[]};for(let[e,t,n,r,a]of te){A.set(t[0]-e[0],t[1]-e[1],t[2]-e[2]);let o=A.length();A.normalize(),j.crossVectors(A,Math.abs(A.y)>.9?M.set(1,0,0):ne).normalize(),M.crossVectors(A,j),N.A.push(e[0],e[1],e[2],o),N.E1.push(A.x,A.y,A.z,n),N.E2.push(j.x,j.y,j.z,r),N.E3.push(M.x,M.y,M.z,a);let s=n*26,c=[];for(let t=0;t<=s;t++){let i=t/s,a=i*n*Math.PI*2,l=r*(.45+.55*Math.sin(Math.PI*Math.min(1,i*1.15)))*(1+.25*Math.sin(i*17)),u=Math.sin(a)*l,d=Math.sin(2*a)*l*.42,f=Math.cos(a)*l*.25,p=-Math.sin(Math.PI*i)*o*.05;c.push([e[0]+A.x*(i*o+d)+j.x*u+M.x*f,e[1]+A.y*(i*o+d)+j.y*u+M.y*f+p,e[2]+A.z*(i*o+d)+j.z*u+M.z*f])}O.add(c,{kind:5,radius:34e-5,group:K.TRAIL,start:a,span:re,rand:i()})}let ie=(e,t)=>{let n=i()*Math.PI,r=.006+.005*i();for(let a=0;a<2;a++){let o=[],s=Math.cos(n+a*1.45),c=Math.sin(n+a*1.45);for(let t=0;t<=28;t++){let n=t/28*Math.PI*2,i=Math.sin(n)*r,a=Math.sin(2*n)*r*.5;o.push([e[0]+i*s-a*c,e[1]+i*c+a*s,e[2]-.004+.003*Math.cos(n)])}O.add(o,{kind:5,radius:3e-4,group:t,start:0,span:.001,rand:i()})}};for(let e of g)ie(e,K.HOLD_LIGHT);for(let e of _)ie(e,K.HOLD_PANE);for(let e=0;e<16;e++){let t=i()*Math.PI,n=.006+.008*i(),r=[];for(let i=0;i<=90;i++){let a=i/90*3*Math.PI*2,o=Math.sin(a)*n*(1+.15*Math.sin(a*.31+e)),s=Math.sin(2*a)*n*.5,c=o*Math.cos(t+i*.004)-s*Math.sin(t+i*.004),l=o*Math.sin(t+i*.004)+s*Math.cos(t+i*.004),u=Math.hypot(c,l)/.014;r.push([R.x+c,R.y-.006*Math.exp(-u*u*2.2)-e%5*4e-4,R.z+l*.8])}O.add(r,{kind:5,radius:3e-4,group:K.PAD,start:e/16*.8,span:.2,rand:i()})}let ae=Ht(0,0);for(let e=0;e<9;e++){let e=i()*6.283,t=[];for(let n=0;n<=14;n++){let r=n/14,a=.008*(1-r)**2.2*(.4+.6*i())+8e-4,o=e+r*5;t.push([R.x+(ae[0]-R.x)*r+Math.cos(o)*a,R.y-.004*Math.min(1,r*6)+(ae[1]-R.y+.004)*r,R.z+Math.sin(o)*a*.8])}O.add(t,{kind:5,radius:32e-5,group:K.STALK,start:0,span:1,rand:i()})}let oe=0,se=[[96,1,0,25e-5,3e-4],[71,-1,1.7,21e-5,5e-4],[37,1,3.1,2e-4,7e-4],[11,-1,.6,3e-4,9e-4]],ce=se.reduce((e,t)=>e+t[0],0);for(let[e,t,n,r,a]of se){let o=e*22,s=[];for(let r=0;r<=o;r++){let i=r/o,c=.012+.985*(t>0?i:1-i);s.push(Ht(c,t*i*e*Math.PI*2+n+.4*Math.sin(i*31+n),a+2e-4*Math.sin(i*190+n)))}O.add(s,{kind:4,radius:r,group:K.WIND,start:oe,span:e/ce,rand:i()}),oe+=e/ce}let le=O.geometry(t),ue=[0,1,2,3].map(e=>E(le,we(t,n,`poly`,e))),P=new s;P.setAttribute(`position`,new S(new Float32Array([-1,-1,0,1,-1,0,-1,1,0,1,1,0]),3)),P.setIndex([0,1,2,2,1,3]);for(let e of[`A`,`E1`,`E2`,`E3`])P.setAttribute(`i`+e,new a(new Float32Array(N[e]),4));return P.instanceCount=te.length,t.track(P),{strands:D,polys:ue,heads:E(P,t.track(new e({uniforms:{uTime:n.uTime,uFocus:n.uFocus,uK:n.uK,uMaxCoc:n.uMaxCoc,uPxPerM:n.uPxPerM,uNearClip:n.uNearClip,uTrail:{value:n.uPoly.value[K.TRAIL]}},vertexShader:`
          precision highp float;
          attribute vec4 iA;      // where the trail starts, its length
          attribute vec4 iE1;     // the way it runs, how many eights
          attribute vec4 iE2;     // across, how wide
          attribute vec4 iE3;     // the third axis, when it is laid
          uniform float uTime, uFocus, uK, uMaxCoc, uPxPerM, uNearClip;
          uniform vec4 uTrail;    // x how much of the trails is laid
          varying vec2 vQ;
          varying vec3 vL;        // core radius px, whole radius px, light
          ${y}
          void main(){
            float gT = clamp((uTrail.x - iE3.w) / ${re.toFixed(3)}, 0.0, 1.0);
            float on = smoothstep(0.0, 0.04, gT) * (1.0 - smoothstep(0.955, 1.0, gT));
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            if (on < 0.002) return;
            float seed = hash11(iE3.w * 37.0 + 1.7);
            // the eight it is laying now, and where on it the head is
            float w = iE2.w * (0.45 + 0.55 * sin(3.14159265 * min(1.0, gT * 1.15))) * (1.0 + 0.25 * sin(gT * 17.0)) * 1.12;
            float ph = 6.2831853 * (gT * iE1.w + uTime * (0.5 + 0.16 * seed) + seed);
            vec3 P = iA.xyz + iE1.xyz * (gT * iA.w + sin(2.0 * ph) * w * 0.42) + iE2.xyz * (sin(ph) * w) + iE3.xyz * (cos(ph) * w * 0.25);
            P.y -= sin(3.14159265 * gT) * iA.w * 0.05;
            vec4 vp = viewMatrix * vec4(P, 1.0);
            float d = -vp.z;
            if (d < uNearClip * 2.0) return;
            float coc = min(uK * abs(1.0 - uFocus / d), uMaxCoc);
            float core = clamp(0.0015 * uPxPerM / d, 1.9, 8.0) * clamp(uPxPerM / 1650.0, 0.62, 1.0);
            float R = core * 5.0 + coc;
            vQ = position.xy;
            vL = vec3(core + coc * 0.6, R, on * (core * core) / ((core + coc * 0.6) * (core + coc * 0.6)));
            vp.xy += position.xy * (R + 1.0) * d / uPxPerM;
            gl_Position = projectionMatrix * vp;
          }`,fragmentShader:`
          precision highp float;
          varying vec2 vQ;
          varying vec3 vL;
          void main(){
            float r = length(vQ) * (vL.y + 1.0);
            float core = exp(-r * r / (vL.x * vL.x));
            float halo = exp(-r / (vL.x * 1.5)) * (1.0 - smoothstep(vL.y * 0.6, vL.y, r));
            vec3 col = (vec3(1.0, 0.9, 0.7) * core * 12.0 + vec3(1.0, 0.62, 0.3) * halo * 1.2) * vL.z;
            if (dot(col, vec3(1.0)) < 0.003) discard;
            gl_FragColor = vec4(col, 1.0);
          }`,blending:5,blendEquation:100,blendSrc:201,blendDst:201,depthTest:!0,depthWrite:!1,transparent:!0}))),list:u,beads:d,count:b,segs:c,polySegments:O.idx.length/6}}var Z=e=>Number(e).toFixed(4),Wt=`
uniform vec4 uDawn;
vec3 backdropAt(vec2 h, out vec3 lit){
  // fog on glass: nothing behind it has an edge
  float n1 = sin(h.x * 1.3 + 1.7 * sin(h.y * 0.9)) * sin(h.y * 1.7 + 0.5 + 1.3 * sin(h.x * 0.7));
  float n2 = sin(h.x * 3.1 + 2.0 + 0.8 * sin(h.y * 2.1)) * sin(h.y * 2.3 + 1.0);
  // the garden beyond: a cool green-grey band
  float bandY = exp(-pow((h.y + 0.15) / 1.05, 2.0));
  vec3 green = vec3(0.021, 0.035, 0.03) * (0.72 + 0.4 * n1 + 0.18 * n2) * bandY;
  // dawn: low and warm
  vec2 dg = (h - vec2(${Z(Oe.x)}, ${Z(Oe.y)})) * vec2(1.0, 1.3);
  float r2 = dot(dg, dg);
  vec3 warm = vec3(1.0, 0.47, 0.17) * (0.2 * exp(-r2 / 0.1) + 0.085 * exp(-r2 / 0.6) + 0.022 * exp(-r2 / 3.5));
  // the panes higher up hold only the sky
  vec3 cool = vec3(0.016, 0.025, 0.031) * smoothstep(0.1, 2.0, h.y) * (0.8 + 0.25 * n1);
  lit = green * uDawn.x + warm * uDawn.z + cool * uDawn.y;
  // glazing bars, as soft as everything else
  vec2 gf = abs(fract(vec2(h.x / 0.9, (h.y - 0.25) / 1.25)) - 0.5);
  float bars = (1.0 - 0.4 * smoothstep(0.38, 0.5, gf.x)) * (1.0 - 0.32 * smoothstep(0.41, 0.5, gf.y));
  float ends = (1.0 - 0.85 * smoothstep(2.6, 6.0, abs(h.x))) * (1.0 - 0.9 * smoothstep(2.3, 4.2, h.y)) * (1.0 - 0.9 * smoothstep(-1.3, -3.2, h.y));
  lit *= ends;
  return lit * bars;
}
vec3 backdrop(vec3 ro, vec3 rd){
  float tz = (${Z(z)} - ro.z) / min(rd.z, -1e-3);
  vec3 lit;
  vec3 c = backdropAt(ro.xy + rd.xy * tz, lit);
  return vec3(0.004, 0.007, 0.007) + c * smoothstep(0.02, 0.3, -rd.z);
}
`,Gt=`
precision highp float;
varying vec3 vDir;
${y}
${Wt}
void main(){
  vec3 ro = cameraPosition;
  vec3 rd = normalize(vDir);
  vec3 col = backdrop(ro, rd);
  // condensation on the pane, far out of focus: discs of whatever light is behind them
  float tz = (${Z(z)} - ro.z) / min(rd.z, -1e-3);
  vec2 h = ro.xy + rd.xy * tz;
  float facing = smoothstep(0.02, 0.3, -rd.z);
  for (int k = 0; k < 2; k++) {
    float cell = k == 0 ? 0.3 : 0.17;
    vec2 q = h / cell + float(k) * 13.7;
    vec2 id = floor(q);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 g = id + vec2(float(i), float(j));
      vec3 r = hash32(g + 7.3);
      if (r.z > 0.36) continue;
      vec2 c = (g + 0.15 + 0.7 * r.xy) * cell;
      float rad = cell * (0.2 + 0.5 * hash12(g + 3.1));
      float d = length(h - float(k) * 13.7 * cell - c) / rad;
      if (d >= 1.0) continue;
      vec3 lit;
      backdropAt(c, lit);
      float disc = smoothstep(1.0, 0.8, d) * (0.75 + 0.35 * smoothstep(0.5, 0.95, d));
      col += lit * disc * (0.2 + 5.0 * r.z * r.z) * facing * (k == 0 ? 0.5 : 0.36);
    }
  }
  gl_FragColor = vec4(col, 1.0);
}`,Kt=`
precision highp float;
varying vec3 vWorld;
varying vec3 vN;
varying vec3 vLocal;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  vLocal = position;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`,qt=`
precision highp float;
varying vec3 vWorld;
varying vec3 vN;
${y}
${Wt}
uniform float uPadGlow;
float vn(vec2 p){ vec2 i = floor(p), fr = fract(p); fr = fr * fr * (3.0 - 2.0 * fr);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), fr.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), fr.x), fr.y); }
void main(){
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vWorld);
  vec2 p = vWorld.xy * vec2(1.0, 4.0) + vWorld.z * 3.0;
  float n = vn(p * 26.0) * 0.6 + vn(p * 90.0) * 0.4;
  float big = vn(p * 3.0 + 4.0);
  // old paint over steel; rust where the paint has let go, mostly along the lower edge where the water gathers
  float low = smoothstep(${Z(2.02)}, ${Z(2)}, vWorld.y);
  float rust = smoothstep(0.58, 0.8, big * 0.6 + n * 0.4 + low * 0.28);
  vec3 paint = vec3(0.03, 0.04, 0.038) * (0.7 + 0.6 * n);
  vec3 alb = mix(paint, vec3(0.04, 0.03, 0.024) * (0.5 + n), rust * 0.6);
  float rough = mix(0.35, 0.85, rust);
  // light: the cool panes behind and above, the warm low glow from below, both soft
  vec3 R = reflect(-V, normalize(N + (vec3(n, big, n) - 0.5) * 0.25));
  vec3 env = backdrop(vWorld, normalize(vec3(R.xy, -abs(R.z) - 0.25)));
  float fres = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  vec3 amb = vec3(0.05, 0.075, 0.085) * (0.5 + 0.5 * N.y) * uDawn.y + vec3(0.07, 0.05, 0.035) * max(-N.y, 0.0) * uDawn.z + vec3(0.03, 0.04, 0.04) * max(N.z, 0.0);
  vec3 col = alb * amb * 7.0 + env * fres * (1.0 - rough) * 3.5;
  // the lower arris catches what light there is; it sweats
  float edge = smoothstep(${Z(2.0022)}, ${Z(2.0002)}, vWorld.y) * max(N.z, 0.0);
  float bead = step(0.93, hash12(floor(vWorld.xx * vec2(410.0, 61.0)))) * smoothstep(0.5, 0.0, abs(fract(vWorld.x * 410.0) - 0.5));
  col += (vec3(0.05, 0.075, 0.08) * uDawn.y + vec3(0.1, 0.05, 0.02) * uDawn.z) * edge * (0.35 + 1.6 * bead);
  // and the silk under it glows on the steel
  float dp = length(vWorld.xz) ;
  col += vec3(0.5, 0.42, 0.3) * uPadGlow * exp(-dp * dp / 0.004) * (0.3 + 0.7 * max(-N.y, 0.0) + 0.3 * max(N.z, 0.0)) * (0.6 + 0.4 * n);
  gl_FragColor = vec4(col, 1.0);
}`,Jt=`
precision highp float;
varying vec3 vWorld;
varying vec3 vN;
${y}
${Wt}
uniform vec4 uChrys;   // x there, y chrome, z how far down the winding has come, w -
void main(){
  float sAt = (${Z(H.y+.0375)} - vWorld.y) / 0.075;
  if (uChrys.x < 0.5 || sAt > uChrys.z) discard;
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vWorld);
  vec3 R = reflect(-V, N);
  // a mirror: the panes, the garden's band and the low glow, bent round it. What faces the lens reflects the dark
  // room behind the lens, so the picture is a bright rim round a dark middle — as chrome is.
  vec3 env = backdrop(vWorld, normalize(vec3(R.xy, -abs(R.z) - 0.02))) * (R.z < 0.0 ? 1.0 : 0.22);
  env += vec3(0.05, 0.08, 0.09) * pow(max(R.y, 0.0), 2.0) * uDawn.y + vec3(0.9, 0.5, 0.2) * pow(max(dot(R, normalize(vec3(0.5, -0.45, -0.75))), 0.0), 24.0) * uDawn.z;
  float fres = 0.6 + 0.4 * pow(1.0 - max(dot(N, V), 0.0), 4.0);
  vec3 col = vec3(0.004, 0.005, 0.005) + env * fres * vec3(0.95, 0.98, 1.0) * 5.5 * uChrys.y;
  gl_FragColor = vec4(col, 1.0);
}`;function Yt(t){let n={value:new h(1,.6,1,0)},i=new c,a=new v;a.setAttribute(`position`,new S(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)),t.track(a);let o={uDawn:n,uInvVP:{value:new f}},s=new r(a,t.track(new e({uniforms:o,vertexShader:`
          uniform mat4 uInvVP;
          varying vec3 vDir;
          void main(){
            vec4 w = uInvVP * vec4(position.xy, 1.0, 1.0);
            vDir = w.xyz / w.w - cameraPosition;
            gl_Position = vec4(position.xy, 1.0, 1.0);
          }`,fragmentShader:Gt,depthTest:!1,depthWrite:!1})));s.frustumCulled=!1,s.renderOrder=-10,i.add(s);let l={uDawn:n,uPadGlow:{value:0}},u=t.track(new e({uniforms:l,vertexShader:Kt,fragmentShader:qt})),d=new r(t.track(new D(12,.07,.012)),u);d.position.set(0,2.043,0);let p=new r(t.track(new D(12,.008,.05)),u);p.position.set(0,2.004,0),i.add(d,p);let m=new Float32Array(6327),g=[],_=[];for(let e=0;e<=56;e++)for(let t=0;t<=36;t++)if(Ht((e/56)**.9*.999+5e-4,t/36*Math.PI*2,0,_),m.set(_,(e*37+t)*3),e<56&&t<36){let n=e*37+t;g.push(n,n+1,n+36+1,n+1,n+36+2,n+36+1)}let y=new v;y.setAttribute(`position`,new S(m,3)),y.setIndex(g),y.computeVertexNormals(),t.track(y);let b={uDawn:n,uChrys:{value:new h(0,0,0,0)}},x=new r(y,t.track(new e({uniforms:b,vertexShader:Kt,fragmentShader:Jt,side:2})));x.frustumCulled=!1,i.add(x);let C=new f;return{scene:i,uDawn:n,barU:l,chrysU:b,chrys:x,setCamera(e){C.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),o.uInvVP.value.copy(C).invert()}}}var Xt=new Float32Array([-1,-1,0,1,-1,0,-1,1,0,1,1,0]),Zt=[0,1,2,2,1,3],Qt=`
uniform float uFocus, uK, uMaxCoc, uPxPerM, uNearClip;
float cocOf(float d){ return min(uK * abs(1.0 - uFocus / max(d, uNearClip)), uMaxCoc); }
`,$t=`
precision highp float;
attribute vec4 iA;
attribute vec4 iB;
attribute vec4 iP;
attribute vec4 iD;               // where along the strand, radius (m), random, extra light
${y}
${ve}
${Wt}
${Qt}
varying vec2 vQ;
varying vec4 vR;                 // R px, radius px, blur fraction, light
varying vec3 vP;
varying vec3 vAvg;
void main(){
  int gi = int(iB.w + 0.5);
  vec4 g = uGroup[gi], gb = uGroupB[gi];
  float gT = clamp(g.z * 1.5 - 0.5 * iP.w, 0.0, 1.0);
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  if (g.y <= 0.0005 || iD.x > gT - 0.01) return;
  Strand s = strandOf(iA, iB, iP);
  vec3 T;
  vec3 P = strandPoint(s, iD.x, T);
  float rm = iD.y * (1.0 - smoothstep(0.0, 0.3, gb.y));
  // a bead hangs a little under its thread; a plucked thread shakes it
  P.y -= rm * 0.3;
  vec4 vp = viewMatrix * vec4(P, 1.0);
  float d = -vp.z;
  if (d < uNearClip * 2.0 || rm <= 0.0) return;
  float rpx = rm * uPxPerM / d;
  float coc = cocOf(d);
  float R = max(rpx, 0.6) + coc;
  vec3 Vd = normalize(P - cameraPosition);
  // what it gathers: the light behind it, and a little of everything
  vec3 avg = backdrop(P, Vd) * 2.4 + backdrop(P, normalize(Vd + vec3(0.0, -0.5, 0.0))) * 0.8 + vec3(0.01, 0.014, 0.014);
  float tw = 0.75 + 0.5 * pow(0.5 + 0.5 * sin(uTime * (0.4 + 1.3 * iD.z) + iD.z * 50.0), 3.0);
  float light = (1.0 + iD.w) * tw * min(1.0, rpx / 0.6);
  float lum = dot(avg, vec3(0.3, 0.5, 0.2)) * light * rpx * rpx / (R * R);
  if (lum < 0.0016) return;
  vQ = position.xy;
  vR = vec4(R, rpx, coc / R, light);
  vP = P;
  vAvg = avg;
  vp.xy += position.xy * (R + 1.0) * d / uPxPerM;
  gl_Position = projectionMatrix * vp;
}`,en=`
precision highp float;
varying vec2 vQ;
varying vec4 vR;
varying vec3 vP;
varying vec3 vAvg;
uniform vec3 uCamR, uCamU, uCamB, uL1;
${Wt}
void main(){
  float R = vR.x, rpx = vR.y, cf = vR.z;
  float r = length(vQ) * (R + 1.0);
  // far out of focus: a disc of its gathered light, a little brighter at the rim
  float disc = clamp(R - r + 0.5, 0.0, 1.0) * (1.0 + 0.3 * smoothstep(3.0, 10.0, R) * smoothstep(0.6, 0.96, r / R));
  vec3 soft = vAvg * disc * rpx * rpx / (R * R);
  vec3 col = soft;
  if (cf < 0.72 && rpx > 1.2) {
    // in focus: a ball lens
    vec2 q = vQ * (R + 1.0) / rpx;
    float rr = dot(q, q);
    vec3 sharp = vec3(0.0);
    if (rr < 1.0) {
      float nz = sqrt(1.0 - rr);
      vec3 N = uCamR * q.x + uCamU * q.y + uCamB * nz;
      vec3 Vd = normalize(vP - cameraPosition);
      vec3 nt = uCamR * q.x + uCamU * q.y;
      // through the drop: the room, upside down and drawn in
      vec3 thru = backdrop(vP, normalize(Vd - 1.5 * nt)) * (1.6 + 2.6 * rr);
      // off the drop: the sky at the rim, and one point of the low light
      float fres = 0.02 + 0.98 * pow(1.0 - nz, 4.0);
      vec3 Rf = reflect(Vd, N);
      vec3 refl = backdrop(vP, normalize(vec3(Rf.xy, -abs(Rf.z) - 0.05))) * 2.0 + vec3(0.05, 0.075, 0.085) * max(Rf.y, 0.0);
      float glint = pow(max(dot(normalize(Vd - 1.1 * nt), uL1), 0.0), 60.0);
      sharp = thru * (1.0 - fres) + refl * fres * 2.0 + vec3(1.0, 0.72, 0.42) * glint * 2.2 + vec3(0.6, 0.75, 0.8) * pow(max(dot(N, normalize(vec3(-0.35, 0.8, 0.5))), 0.0), 90.0) * 0.9;
      sharp *= clamp((1.0 - sqrt(rr)) * rpx + 0.5, 0.0, 1.0);
    }
    col = mix(sharp, soft, smoothstep(0.3, 0.72, cf));
  }
  col *= vR.w;
  if (dot(col, vec3(1.0)) <= 0.0) discard;
  gl_FragColor = vec4(col, 1.0);
}`,tn=`
precision highp float;
attribute vec4 iSeed;            // xyz place in the unit box, w random
uniform vec3 uCenter, uBox;
uniform float uTime, uGain, uWrap;
uniform vec4 uDawn;
${Qt}
varying vec2 vQ;
varying vec4 vCol;               // rgb light, a disc radius in px
void main(){
  float h = iSeed.w;
  vec3 base = iSeed.xyz * uBox;
  // slow fall, slower wander
  base += vec3(sin(uTime * 0.071 + h * 40.0) * 0.1 + uTime * 0.004, -uTime * (0.003 + 0.006 * h), cos(uTime * 0.053 + h * 71.0) * 0.1);
  vec3 rel = mod(base - uCenter * uWrap + 0.5 * uBox, uBox) - 0.5 * uBox;
  vec3 P = uCenter + rel;
  vec3 e = 1.0 - smoothstep(0.36, 0.5, abs(rel) / uBox);
  float fade = e.x * e.y * e.z;
  vec4 vp = viewMatrix * vec4(P, 1.0);
  float d = -vp.z;
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  if (d < 0.05 || fade < 0.01) return;
  float coc = min(cocOf(d), uMaxCoc * 0.3);
  float R = coc + 0.75;
  // a flake turning in the air: mostly dull, now and then it catches
  float tw = 0.3 + 0.7 * pow(0.5 + 0.5 * sin(uTime * (0.5 + 1.7 * fract(h * 7.3)) + h * 50.0), 4.0);
  float size = 0.4 + 1.6 * h * h;
  // lit from low down by the dawn, from above by the panes
  vec3 light = vec3(1.0, 0.62, 0.3) * uDawn.z * exp(-max(P.y + 0.6, 0.0) * 0.9) + vec3(0.5, 0.66, 0.7) * 0.35 * uDawn.y;
  float flux = uGain * fade * tw * size * pow(1.0 / max(d, 0.08), 1.6) * smoothstep(0.05, 0.12, d);
  vCol = vec4(light * flux / (0.6 + pow(R, 1.7)), R);
  vQ = position.xy;
  vp.xy += position.xy * (R + 1.0) * d / uPxPerM;
  gl_Position = projectionMatrix * vp;
}`,nn=`
precision highp float;
varying vec2 vQ;
varying vec4 vCol;
void main(){
  float R = vCol.a;
  float r = length(vQ) * (R + 1.0);
  float a = clamp(R - r + 0.5, 0.0, 1.0);
  a *= 1.0 + 0.35 * smoothstep(3.0, 10.0, R) * smoothstep(0.55, 0.95, r / R);
  if (a <= 0.0) discard;
  gl_FragColor = vec4(vCol.rgb * a, 1.0);
}`,rn={blending:5,blendEquation:100,blendSrc:201,blendDst:201,blendSrcAlpha:201,blendDstAlpha:201,depthTest:!0,depthWrite:!1,transparent:!0};function an(t,n,i,o){let l=t.quality.level,u=t.rng(733),d=()=>{let e=new s;return e.setAttribute(`position`,new S(Xt,3)),e.setIndex(Zt),t.track(e)},f=[],p=[],m=[],h=[],g=[2600,4200,6e3][l],_=(e,t,n,r=0)=>{f.push(...e.A),p.push(...e.B),m.push(...e.P),h.push(t,n,u(),r)};for(let{it:e,dew:t}of i.beads){let t=e.B[3]===G.MAIN,n=e.A[3]>=0?[0,0,0]:e.A,r=Math.hypot(e.B[0]-n[0],e.B[1]-n[1],e.B[2]-n[2]),i=t?.00165:9e-4+9e-4*u(),a=9.02*i,o=1.89*i,s=t?.02:.08+.5*u(),c=t?.995:Math.min(.96,s+(.12+.3*u())*Math.min(1,1.2/r)),d=(R.y-B.y)/(R.y-Ae),f=Math.floor((c-s)*r/a),p=u()*6.28;for(let n=0;n<f&&h.length/4<g;n++){let i=s+(n+.5)*a/r,c=t?1:Math.sin(Math.PI*(n+.5)/f),u=o*(.82+.3*Math.sin(n*.61+p)*Math.sin(n*.13+p*2))*(.45+.55*c);if(t){let e=Math.abs(i-d)*r;if(e<a*.5)continue;e<a*3.2&&(u*=.3+.2*(e/(a*3.2)))}_(e,i,u,t?.35:0),(l>0||t)&&_(e,i+.5*a/r,u*.3,0)}t&&_(e,d,.0112,1.3)}let v=h.length/4,y=d();y.setAttribute(`iA`,new a(new Float32Array(f),4)),y.setAttribute(`iB`,new a(new Float32Array(p),4)),y.setAttribute(`iP`,new a(new Float32Array(m),4)),y.setAttribute(`iD`,new a(new Float32Array(h),4)),y.instanceCount=v;let b={uCamR:{value:new k},uCamU:{value:new k},uCamB:{value:new k}},x=new r(y,t.track(new e({vertexShader:$t,fragmentShader:en,uniforms:{...n,uDawn:o,...b},...rn})));x.frustumCulled=!1,x.matrixAutoUpdate=!1;let C=(i,s,c,l,f)=>{let p=d(),m=new Float32Array(i*4);for(let e=0;e<i*4;e++)m[e]=u();p.setAttribute(`iSeed`,new a(m,4)),p.instanceCount=i;let h=t.track(new e({vertexShader:tn,fragmentShader:nn,uniforms:{...n,uDawn:o,uCenter:{value:f},uBox:{value:s},uWrap:{value:c},uGain:{value:l}},...rn})),g=new r(p,h);return g.frustumCulled=!1,g.matrixAutoUpdate=!1,g},w=new k,T=C([500,900,1400][l],new k(2.4,2,2.4),1,.012,w),E=C([900,1800,3200][l],new k(6,5,5),0,.02,new k(0,.6,-.8)),D=new c;return D.add(E,T,x),{group:D,count:v,setCamera(e){w.copy(e.position);let t=e.matrixWorld.elements;b.uCamR.value.set(t[0],t[1],t[2]),b.uCamU.value.set(t[4],t[5],t[6]),b.uCamB.value.set(t[8],t[9],t[10])}}}var on=[`leaf`,`water`,`light`,`glass`,`before`],Q=96,sn=512,cn=`
precision highp float;
attribute vec4 iA;
attribute vec4 iB;
attribute vec4 iP;
attribute vec4 iW;               // word, where it starts along the strand, speed, width / height of its row used
${y}
${ve}
uniform float uFocus, uK, uMaxCoc, uPxPerM, uNearClip, uAspect, uShow;
uniform float uAtt[5];
varying vec2 vUv;
varying float vA;
void main(){
  int gi = int(iB.w + 0.5);
  vec4 g = uGroup[gi];
  float att = uAtt[gi] * uShow;
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  if (att < 0.02) return;
  Strand s = strandOf(iA, iB, iP);
  // toward the animal, and round again
  float f = fract(iW.y - uTime * iW.z);
  float t = mix(0.86, 0.1, f);
  vec3 T;
  vec3 P = strandPoint(s, t, T);
  vec4 c0 = projectionMatrix * viewMatrix * vec4(P, 1.0);
  vec4 c1 = projectionMatrix * viewMatrix * vec4(P + normalize(T) * 0.01, 1.0);
  if (c0.w < uNearClip * 2.0) return;
  vec2 dir = (c1.xy / c1.w - c0.xy / c0.w) * vec2(uAspect, 1.0);
  dir = normalize(dir + vec2(1e-6, 0.0));
  if (dir.x < 0.0) dir = -dir;
  vec2 nrm = vec2(-dir.y, dir.x);
  float d = c0.w;
  float coc = min(uK * abs(1.0 - uFocus / d), uMaxCoc);
  float hpx = 0.0105 * uPxPerM / d;          // half the height of the row, px
  // (too small to read, or too soft: it is not there)
  float a = att * smoothstep(0.0, 0.12, f) * (1.0 - smoothstep(0.82, 1.0, f)) * smoothstep(5.0, 9.0, hpx) * (1.0 - smoothstep(26.0, 40.0, hpx)) / (1.0 + coc * coc * 0.12);
  if (a < 0.01) return;
  vec2 off = dir * position.x * hpx * iW.w + nrm * (position.y * hpx + hpx * 1.25);
  c0.xy += off * vec2(1.0 / uAspect, 1.0) * projectionMatrix[1][1] / uPxPerM * c0.w;
  gl_Position = c0;
  vUv = vec2((position.x * 0.5 + 0.5) * iW.w * ${(Q/sn).toFixed(5)}, 1.0 - (iW.x + 0.5 - position.y * 0.5) / ${on.length}.0);
  vA = a * (0.6 + 0.4 * s.tau);
}`,ln=`
precision highp float;
uniform sampler2D tWords;
varying vec2 vUv;
varying float vA;
void main(){
  float m = texture2D(tWords, vUv).r;
  if (m * vA < 0.004) discard;
  gl_FragColor = vec4(vec3(1.0, 0.86, 0.66) * m * vA * 1.5, 1.0);
}`;async function un(t,n,i){let o=`italic 400 ${Math.round(Q*.66)}px "Newsreader Variable", Georgia, serif`;try{await document.fonts.load(o)}catch{}let c=document.createElement(`canvas`);c.width=sn,c.height=Q*on.length;let u=c.getContext(`2d`);u.fillStyle=`#000`,u.fillRect(0,0,c.width,c.height),u.fillStyle=`#fff`,u.font=o,u.textBaseline=`middle`;let d=on.map((e,t)=>(u.fillText(e,8,t*Q+Q*.52),u.measureText(e).width+16)),f=new _(c);f.generateMipmaps=!0,f.minFilter=l,f.anisotropy=4,t.track(f),await t.yield();let p=t.rng(88),m=[],h=[],g=[],v=[],y=[0,0,0,0,0],b=[5,3,6,6,3];for(let e of i.list){let t=e.B[3];t>G.PAD||y[t]>=b[t]||p()<.72||(y[t]++,m.push(...e.A),h.push(...e.B),g.push(...e.P),v.push(t,p(),.018+.014*p(),d[t]/Q))}let x=new s;x.setAttribute(`position`,new S(new Float32Array([-1,-1,0,1,-1,0,-1,1,0,1,1,0]),3)),x.setIndex([0,1,2,2,1,3]),x.setAttribute(`iA`,new a(new Float32Array(m),4)),x.setAttribute(`iB`,new a(new Float32Array(h),4)),x.setAttribute(`iP`,new a(new Float32Array(g),4)),x.setAttribute(`iW`,new a(new Float32Array(v),4)),x.instanceCount=v.length/4,t.track(x);let C={...n,tWords:{value:f},uAtt:{value:[0,0,0,0,0]},uAspect:{value:1},uShow:{value:1}},w=new r(x,t.track(new e({vertexShader:cn,fragmentShader:ln,uniforms:C,blending:5,blendEquation:100,blendSrc:201,blendDst:201,depthTest:!0,depthWrite:!1,transparent:!0})));return w.frustumCulled=!1,w.matrixAutoUpdate=!1,{mesh:w,update(e,t,n){for(let t=0;t<5;t++)C.uAtt.value[t]=e[t];C.uAspect.value=n.aspect,C.uShow.value=t}}}var dn=`
uniform sampler2D tDepth;
uniform float uNear, uFar, uFocus, uK, uMax;
float lin(vec2 uv){
  float ndc = texture2D(tDepth, uv).x * 2.0 - 1.0;
  return 2.0 * uNear * uFar / (uFar + uNear - ndc * (uFar - uNear));
}
float cocOf(float d){ return min(uK * abs(1.0 - uFocus / max(d, 1e-3)), uMax); }
`,fn=`
precision highp float;
varying vec2 vUv;
uniform sampler2D tColor;
${dn}
void main(){
  float d = lin(vUv);
  gl_FragColor = vec4(min(texture2D(tColor, vUv).rgb, vec3(40.0)), cocOf(d) * sign(d - uFocus));
}`,pn=`
precision highp float;
varying vec2 vUv;
uniform sampler2D tSrc;
uniform vec2 uTexel;
uniform float uRadius, uLod;
${y}
void main(){
  vec4 c0 = texture2D(tSrc, vUv);
  float c = abs(c0.a);
  vec3 acc = c0.rgb;
  float tot = 1.0;
  float ang = ign(gl_FragCoord.xy) * 6.2831853;
  for (int i = 0; i < TAPS; i++) {
    float f = (float(i) + 0.5) / float(TAPS);
    float r = sqrt(f) * uRadius;
    ang += 2.39996323;
    // each tap stands for the patch of the disc around it: read a mip that wide, or thin bright rims turn to stipple
    vec4 s = textureLod(tSrc, vUv + vec2(cos(ang), sin(ang)) * r * uTexel, min(uLod, log2(max(1.0, r * 0.3))));
    float sc = abs(s.a);
    if (s.a > c0.a) sc = min(sc, c * 2.0);          // background must not bleed over something sharper in front of it
    float w = smoothstep(r - 1.0, r + 1.0, sc);
    acc += mix(acc / tot, s.rgb, w);
    tot += 1.0;
  }
  gl_FragColor = vec4(acc / tot, c);
}`,mn=`
precision highp float;
varying vec2 vUv;
uniform sampler2D tSrc;
uniform vec2 uTexel;
${y}
void main(){
  vec4 c0 = texture2D(tSrc, vUv);
  vec3 acc = c0.rgb;
  float tot = 1.0;
  float ang = ign(gl_FragCoord.xy + 17.0) * 6.2831853;
  float rad = c0.a * 0.36;
  for (int i = 0; i < 8; i++) {
    float r = sqrt((float(i) + 0.5) / 8.0) * rad;
    ang += 2.39996323;
    vec4 s = texture2D(tSrc, vUv + vec2(cos(ang), sin(ang)) * r * uTexel);
    float w = smoothstep(0.0, 1.0, s.a - r * 0.5 + 0.5);
    acc += s.rgb * w;
    tot += w;
  }
  gl_FragColor = vec4(acc / tot, c0.a);
}`,hn=`
precision highp float;
varying vec2 vUv;
uniform sampler2D tColor;
uniform sampler2D tBlur;
uniform sampler2D tGlow;
uniform vec2 uTexel;
uniform float uBlurOn, uHaze;
${y}
${dn}
float lum(vec3 c){ c = c / (1.0 + c); return dot(c, vec3(0.299, 0.587, 0.114)); }
vec3 fxaa(){
  vec3 m = texture2D(tColor, vUv).rgb;
  float lM = lum(m);
  float lNW = lum(texture2D(tColor, vUv + vec2(-1.0, -1.0) * uTexel).rgb);
  float lNE = lum(texture2D(tColor, vUv + vec2(1.0, -1.0) * uTexel).rgb);
  float lSW = lum(texture2D(tColor, vUv + vec2(-1.0, 1.0) * uTexel).rgb);
  float lSE = lum(texture2D(tColor, vUv + vec2(1.0, 1.0) * uTexel).rgb);
  float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE)));
  float lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
  if (lMax - lMin < max(0.012, lMax * 0.09)) return m;
  vec2 dir = vec2(-((lNW + lNE) - (lSW + lSE)), (lNW + lSW) - (lNE + lSE));
  float red = max((lNW + lNE + lSW + lSE) * 0.03125, 0.0078125);
  dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + red), -8.0, 8.0) * uTexel;
  vec3 a = 0.5 * (texture2D(tColor, vUv + dir * (1.0 / 3.0 - 0.5)).rgb + texture2D(tColor, vUv + dir * (2.0 / 3.0 - 0.5)).rgb);
  vec3 b = a * 0.5 + 0.25 * (texture2D(tColor, vUv - dir * 0.5).rgb + texture2D(tColor, vUv + dir * 0.5).rgb);
  float lB = lum(b);
  return (lB < lMin || lB > lMax) ? a : b;
}
void main(){
  vec3 c = fxaa();
  float d = lin(vUv);
  if (uBlurOn > 0.001) {
    float coc = cocOf(d);
    vec4 b = texture2D(tBlur, vUv);
    c = mix(c, b.rgb, smoothstep(0.6, 2.4, max(coc, b.a * 0.5)) * uBlurOn);
  }
  // haze: three widths of the small thread-light map, jittered so the coarse mips do not show their texels.
  // there is less air between the lens and something close
  vec2 j = vec2(ign(gl_FragCoord.xy), ign(gl_FragCoord.yx + 37.0)) - 0.5;
  vec3 h = textureLod(tGlow, vUv + j * 0.006, 2.6).rgb * 0.34
         + textureLod(tGlow, vUv + j * 0.02, 4.2).rgb * 0.36
         + textureLod(tGlow, vUv + j * 0.05, 5.8).rgb * 0.3;
  c += h * uHaze * (1.0 - exp(-d * 0.32));
  gl_FragColor = vec4(c, 1.0);
  gl_FragDepth = texture2D(tDepth, vUv).x;      // hand the depth on, so sharp threads can use the real depth test
}`,gn=`
precision highp float;
varying vec2 vUv;
uniform sampler2D tSrc;
uniform vec2 uTexel;
uniform float uRmax, uLod, uToTexel, uCmin;
${y}
void main(){
  vec3 acc = vec3(0.0);
  float rot = ign(gl_FragCoord.xy) * 6.2831853;
  for (int i = 0; i < TAPS; i++) {
    float f = (float(i) + 0.5) / float(TAPS);
    float r = sqrt(f) * uRmax;
    float a = rot + float(i) * 2.39996323;
    vec4 s = textureLod(tSrc, vUv + vec2(cos(a), sin(a)) * r * uTexel, uLod);
    float l = dot(s.rgb, vec3(0.2126, 0.7152, 0.0722));
    float c = clamp(s.a / max(l, 1e-7) * uToTexel, uCmin, uRmax);
    float hit = 1.0 - smoothstep(c - 0.8, c + 0.8, r);
    acc += s.rgb * hit / (c * c);
  }
  gl_FragColor = vec4(acc * uRmax * uRmax / float(TAPS), 1.0);
}`,_n=`
precision highp float;
varying vec2 vUv;
uniform sampler2D tBand;
uniform sampler2D tNear;
uniform sampler2D tFar;
uniform vec2 uTexelQ;
uniform float uSpreadNear, uSpreadFar, uFarOn;
vec3 soft(sampler2D t, float r){
  vec2 o = uTexelQ * r;
  return texture2D(t, vUv).rgb * 0.28
       + (texture2D(t, vUv + vec2(o.x, o.y * 0.4)).rgb + texture2D(t, vUv + vec2(-o.x, -o.y * 0.4)).rgb
        + texture2D(t, vUv + vec2(-o.x * 0.4, o.y)).rgb + texture2D(t, vUv + vec2(o.x * 0.4, -o.y)).rgb) * 0.18;
}
void main(){
  vec3 c = texture2D(tBand, vUv).rgb;
  if (uFarOn > 0.5) c += soft(tNear, uSpreadNear) + soft(tFar, uSpreadFar);
  gl_FragColor = vec4(c, 1.0);
}`,vn=class{constructor(e){this.ctx=e;let t=e.quality.level;this.opaque=e.createTarget({depth:!0}),this.main=e.createTarget({depth:!0}),this.half0=e.createTarget({scale:.5,mipmaps:!0}),this.half1=e.createTarget({scale:.5}),this.half2=e.createTarget({scale:.5}),this.band=e.createTarget({scale:.5}),this.lines=e.createTarget({scale:.25,count:2,mipmaps:!0}),this.nearG=e.createTarget({scale:.25}),this.farG=e.createTarget({scale:.25});let n=()=>({tDepth:{value:this.opaque.depthTexture},uNear:{value:.02},uFar:{value:60},uFocus:{value:5},uK:{value:4},uMax:{value:26}});this.dofPre=new T(fn,{tColor:{value:this.opaque.texture},...n()}),this.dofA=new T(pn,{tSrc:{value:this.half0.texture},uTexel:{value:new E},uRadius:{value:8},uLod:{value:0}},{defines:{TAPS:this.dofTaps=[12,16,26][t]}}),this.dofB=new T(mn,{tSrc:{value:this.half1.texture},uTexel:{value:new E}}),this.compose=new T(hn,{tColor:{value:this.opaque.texture},tBlur:{value:this.half2.texture},tGlow:{value:null},uTexel:{value:new E},uBlurOn:{value:1},uHaze:{value:.06},...n()},{depthTest:!0,depthFunc:1,depthWrite:!0});let r=e=>({tSrc:{value:e},uTexel:{value:new E},uRmax:{value:8},uLod:{value:1},uToTexel:{value:.25},uCmin:{value:1}});this.tapsNear=[20,28,36][t],this.tapsFar=[28,40,52][t],this.gatherNear=new T(gn,r(this.lines.textures[0]),{defines:{TAPS:this.tapsNear}}),this.gatherFar=new T(gn,r(this.lines.textures[1]),{defines:{TAPS:this.tapsFar}}),this.add=new T(_n,{tBand:{value:this.band.texture},tNear:{value:this.nearG.texture},tFar:{value:this.farG.texture},uTexelQ:{value:new E},uSpreadNear:{value:1},uSpreadFar:{value:2},uFarOn:{value:0}},{blending:5,blendEquation:100,blendSrc:201,blendDst:201,transparent:!0}),this.focus=5,this.K=4,this.scale=1}set(e,t,n,r){let i=this.scale=this.opaque.height/1080;this.focus=t,this.K=n*i,this.maxCoc=88*i,this.split=[1.7*i,9*i,27*i];let a=Math.min(this.maxCoc,Math.max(this.K,this.K*(t/Math.max(r,.02)-1)));this.useBand=a>this.split[0]*.75,this.useFar=a>this.split[1]*.75,this.blurOpaque=n>6.2,this.blurFade=Math.min(1,Math.max(0,(n-6.2)/2.6));for(let n of[this.dofPre,this.compose]){let r=n.uniforms;r.uNear.value=e.near,r.uFar.value=e.far,r.uFocus.value=t,r.uK.value=this.K,r.uMax.value=26*i}}resolveOpaque(e){let t=this.opaque;if(this.blurOpaque){this.dofPre.render(e,this.half0),this.dofA.uniforms.uTexel.value.set(1/t.width,1/t.height);let n=this.dofA.uniforms.uRadius.value=Math.min(26*this.scale,Math.max(3*this.scale,this.K*1.6));this.dofA.uniforms.uLod.value=Math.max(0,Math.log2(n*.5*Math.sqrt(Math.PI/this.dofTaps))),this.dofA.render(e,this.half1),this.dofB.uniforms.uTexel.value.set(1/t.width,1/t.height),this.dofB.render(e,this.half2)}this.compose.uniforms.uBlurOn.value=this.blurOpaque?this.blurFade:0,this.compose.uniforms.uTexel.value.set(1/t.width,1/t.height),this.compose.render(e,this.main)}resolveSoft(e){if(!this.useBand)return;let t=this.lines,n=this.add.uniforms;if(this.useFar){let r=t.height/this.opaque.height,i=(n,i,a,o,s)=>{let c=n.uniforms,l=Math.max(1.5,o*r),u=l*Math.sqrt(Math.PI/s);return c.uTexel.value.set(1/t.width,1/t.height),c.uRmax.value=l,c.uCmin.value=Math.max(.9,a*r*.7),c.uToTexel.value=r,c.uLod.value=Math.max(0,Math.log2(u)),n.render(e,i),u};n.uSpreadNear.value=.6*i(this.gatherNear,this.nearG,this.split[1],this.split[2]*1.2,this.tapsNear),n.uSpreadFar.value=.6*i(this.gatherFar,this.farG,this.split[2],this.maxCoc,this.tapsFar)}n.uFarOn.value=+!!this.useFar,n.uTexelQ.value.set(1/t.width,1/t.height),this.add.render(e,this.main)}dispose(){for(let e of[this.dofPre,this.dofA,this.dofB,this.compose,this.gatherNear,this.gatherFar,this.add])e.dispose()}},yn=[69,64,72,76,57],bn=[-.4,0,.45,-.3,0];function xn(e,t){e.noise({color:`brown`,gain:.018,type:`lowpass`,freq:160,q:.3,lfoRate:.05,lfoDepth:.25});let n=e.noise({color:`pink`,gain:.004,type:`bandpass`,freq:1500,q:.5,lfoRate:.07,lfoDepth:.3}),r=(t,n,r)=>e.drone({freqs:t.map(e=>te(e)),type:`sine`,gain:1e-4,detune:4,attack:4,filter:n,lfoDepth:0,pan:r}),i=r([45,52],480,0),a=yn.map((e,t)=>r([e,e+7],1500,bn[t])),o=yn.map(()=>0),s=-10;return{update(r){let c=e.ctx.currentTime,l=r.progress,u=(e,t)=>e.gain.gain.setTargetAtTime(Math.max(1e-4,t),c,.5);u(i,.028*(.6+.4*g(.7,.95,l)));for(let n=0;n<yn.length;n++){let i=t.att?t.att[n]:0;u(a[n],.012*i),r.dt>0&&o[n]<.5&&i>=.5&&c-s>.4&&(s=c,e.bell({freq:te(yn[n]),gain:.03,decay:5,pan:bn[n],partials:[1,2,3.01]})),o[n]=i}n.filter.frequency.setTargetAtTime(1300+500*m(t.iso||0)+Math.min(1,Math.abs(r.velocity)*20)*500,c,.4)}}}var Sn={duration:88,scroll:7800,hint:`Point at something`,captions:[{from:.035,to:.15,text:`Before I had wings, I had thread.`},{from:.37,to:.5,text:`Whatever I turn to pulls tight. The rest lets go.`},{from:.63,to:.735,text:`Every strand I laid goes back to one place.`},{from:.85,to:.955,text:`I hung everything I was from a single point.`}]},Cn=new k,$=Me.length,wn=class{constructor(e){this.ctx=e,this.post={dof:null,bloom:{strength:.5,radius:.84,threshold:.9,knee:.6},exposure:1,contrast:1.05,saturation:1.04,temperature:0,vignette:.36,grain:.032,ca:9e-4}}async init(){let{ctx:e}=this;this.camera=new n(24,e.size.aspect,.02,60),this.shot={},yt(this.camera,0,e.size.aspect,this.shot),this.lens=new vn(e),this.glow=e.createTarget({scale:.25,mipmaps:!0}),this.lens.compose.uniforms.tGlow.value=this.glow.texture,this.shared=Ce(Lt(e)),this.shared.uPad.value.copy(R),await e.yield(),this.hero=await It(e,this.shared),await e.yield(),this.web=Ut(e,this.shared),await e.yield(),this.set=Yt(e),this.dew=an(e,this.shared,this.web,this.set.uDawn),this.dew.group.add(this.web.heads),await e.yield(),this.words=await un(e,this.shared,this.web),await e.yield(),this.passes=[0,1,2,3].map(e=>{let t=new c;return t.add(this.web.strands[e],this.web.polys[e],this.hero.meshes[e]),t}),this.emph=new Float32Array($),this.att=new Float32Array($),this.live=!1,this.attended=-1,this.turn=0,this._state(0,0,0);let t=e.renderer;for(let n of this.passes)await t.compileAsync(n,this.camera),await e.yield();await t.compileAsync(this.set.scene,this.camera),await t.compileAsync(this.dew.group,this.camera),await t.compileAsync(this.words.mesh,this.camera);for(let e of[this.lens.dofPre,this.lens.dofA,this.lens.dofB,this.lens.compose,this.lens.gatherNear,this.lens.gatherFar,this.lens.add])await e.compile(t);await e.yield()}_attend(e){let{pointer:t,dt:n,progress:r}=e,i=this.live=t.inside&&t.idle<5,a=-1;if(i){let e=.42;for(let n=0;n<$;n++){if(Cn.copy(Me[n]).project(this.camera),Cn.z>1)continue;let r=Math.hypot((Cn.x-t.x)*Math.min(1,this.camera.aspect),Cn.y-t.y);r<e&&(e=r,a=n)}}let o=0,s=-1;for(let t=0;t<$;t++){n>0?this.emph[t]=x(this.emph[t],+(t===a),5,n):e.time===0&&(this.emph[t]=0);let i=q(Qe,r)*(1-q($e,r)),c=this.att[t]=Math.max(Ze(t,r),this.emph[t]*i);c>o&&(o=c,s=t)}this.attended=o>.25?s:-1,this.iso=o}_state(e,t,n){let r=this.shared,i=q(Qe,e),a=q($e,e),o=this.shot.far||1,s=q(et,e)*Math.min(o,3.4),c=q(tt,e),l=e=>{let t=0;for(let n=0;n<$;n++)n!==e&&(t=Math.max(t,this.att[n]));return t};for(let n=0;n<8;n++){let u=r.uGroup.value[n],d=r.uGroupB.value[n];if(n<$){let e=this.att[n],r=l(n),o=e*(.75+.25*Math.sin(t*1.7+n*2.1));u.set(Math.max(.22*(1-.7*r),e,a),(.17*(1-.55*r)*c+.75*e)*s,i,o),d.set(e,a,.075+.05*r,0)}else n===G.MAIN?(u.set(1,1.5,1,.12+.5*this.att[1]+.5*this.att[4]),d.set(.3,g(.79,.9,e),0,0)):n===G.AMBIENT?(u.set(Math.max(.04,a),(.13-.06*this.iso)*q(et,e)*q(nt,e)*Math.sqrt(o),i,0),d.set(.05,a,.2,0)):(u.set(0,.22*g(.7,.8,e),1,0),d.set(.1,0,.5,0))}let u=q(Ve,e),d=r.uPoly.value;d[K.LEAF].set(1,.55*(1+.9*this.att[0])*(1-.5*a),.1+.5*this.att[0],.5+this.att[0]),d[K.TRAIL].set(i*1.34*(1-g(.74,.86,e)),.12+.5*g(.215,.24,e)*(1-g(.33,.39,e)),.3,.4),d[K.PAD].set(g(.69,.8,e),.24,.35,.5),d[K.STALK].set(g(.88,.93,e),.5,.3,.3),d[K.WIND].set(u,1.25,.12,.7);let f=i>.5?(1-a)*q(et,e)*Math.min(o,3.4):0;d[K.HOLD_LIGHT].set(1,(.1+.8*this.att[2])*f,.3+.5*this.att[2],.3),d[K.HOLD_PANE].set(1,(.1+.8*this.att[3])*f,.3+.5*this.att[3],.3),r.uDew.value=q(rt,e);let p=q(it,e);this.set.uDawn.value.set(p,.55+.75*(1-p)+.9*this.att[3],(.25+.75*p)*(1+.35*this.att[2]),t),this.set.barU.uPadGlow.value=.1*g(.7,.8,e),this.set.chrysU.uChrys.value.set(+(e>.89),q(He,e)*(.2+.8*u),u/.44-.03,0),this.set.chrys.visible=e>.89}update(e){let{time:t,progress:n,dt:r}=e,i=this.camera,a=yt(i,n,e.size.aspect,this.shot);this.post.exposure=a.exposure,this._attend(e),this._state(n,t,r),this.post.bloom.strength=.5;let o=this.live&&this.attended>=0?m((Cn.copy(Me[this.attended]).project(i).x-0)*.5,-.6,.6):0;this.turn=r>0?x(this.turn,o,1.5,r):this.turn,this.hero.update(n,t,this.turn,a.far);let s=this.lens;s.set(i,a.focus,a.K,.05);let c=this.shared;c.uTime.value=t,c.uFocus.value=s.focus,c.uK.value=s.K,c.uMaxCoc.value=s.maxCoc,c.uSplit.value.set(s.split[0],s.split[1],s.split[2]),c.uPxPerM.value=s.opaque.height/2/Math.tan(i.fov*Math.PI/360),c.uNear.value=i.near,c.uFar.value=i.far,this.set.setCamera(i),this.dew.setCamera(i),this.words.update(this.att,q(Qe,n)*(1-g(0,.25,q($e,n))),i)}render(){let e=this.ctx.renderer,t=this.camera,n=this.lens,r=e.autoClear,i=e.getClearAlpha();e.autoClear=!1,e.setClearAlpha(0);let a=(e,t)=>this.passes[e].children[t].material.uniforms,o=(e,t)=>{for(let n=0;n<3;n++)t(a(e,n))};return e.setRenderTarget(this.glow),e.clear(),o(3,e=>{e.uInvTarget.value.set(1/this.glow.width,1/this.glow.height),e.uRes.value=this.glow.height/n.opaque.height}),e.render(this.passes[3],t),e.setRenderTarget(n.opaque),e.clear(),e.render(this.set.scene,t),n.resolveOpaque(e),this.shared.tDepth.value=n.opaque.depthTexture,o(0,e=>e.uInvTarget.value.set(1/n.main.width,1/n.main.height)),e.setRenderTarget(n.main),e.render(this.passes[0],t),e.render(this.dew.group,t),e.render(this.words.mesh,t),n.useBand&&(o(1,e=>e.uInvTarget.value.set(1/n.band.width,1/n.band.height)),e.setRenderTarget(n.band),e.clear(),e.render(this.passes[1],t)),n.useFar&&(o(2,e=>e.uInvTarget.value.set(1/n.lines.width,1/n.lines.height)),e.setRenderTarget(n.lines),e.clear(),e.render(this.passes[2],t)),n.resolveSoft(e),e.setRenderTarget(null),e.autoClear=r,e.setClearAlpha(i),n.main}createAudio(e){return xn(e,this)}dispose(){this.lens?.dispose()}};export{wn as default,Sn as meta};