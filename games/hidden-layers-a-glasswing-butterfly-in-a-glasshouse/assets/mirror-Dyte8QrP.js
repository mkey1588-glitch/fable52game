import{$ as e,A as t,B as n,D as r,G as i,H as a,J as o,L as s,O as c,Q as l,R as u,S as d,U as f,V as p,Y as m,Z as h,b as g,c as _,ct as v,d as y,h as b,i as x,it as S,l as ee,m as C,o as w,ot as T,p as te,s as ne,st as E,t as re,u as D,z as ie}from"./index-BKHgp9l7.js";import{C as ae,D as oe,H as se,I as ce,J as le,O as ue,P as de,R as fe,a as pe,b as me,c as he,g as ge,o as _e,p as ve,q as ye,s as be,t as xe,u as Se,v as Ce,y as we,z as O}from"./butterfly-BiMebKa3.js";import{C as Te,E as Ee,S as De,T as Oe,b as ke,d as Ae,k as je,l as Me,m as Ne,p as Pe,w as Fe,y as Ie}from"./shots-CxMNW-ee.js";var Le=Math.PI/180,k=Pe[0].pos.clone(),A=-Te+.048,j=1.538,M={x0:A+.004,x1:A+.018,t:.003},N={x0:A,x1:A+.004,h:.036},P=new E(A+.011,j,-1.042),Re=.021,F=new E(P.x,1.52,P.z),ze=new E(0,0,-1),Be=new E(0,1,0),Ve=new E(1,0,0),I=new E(F.x,F.y-.0095,F.z-.006),He=Math.PI/180*35,Ue=[[-1.62,-.51,-1.73],[1.62,-.51,-1.73],[-2.5,.43,-1.94],[2.5,.43,-1.94]];function L(e,t){if(t<=e[0][0])return e[0][1];for(let n=1;n<e.length;n++)if(t<=e[n][0]){let r=(t-e[n-1][0])/(e[n][0]-e[n-1][0]);return e[n-1][1]+(e[n][1]-e[n-1][1])*r*r*(3-2*r)}return e[e.length-1][1]}function R(e,t){let n=e.length,r=r=>{if(r<=0||r>=n-1)return 0;let i=(e[r][t]-e[r-1][t])/(e[r][0]-e[r-1][0]),a=(e[r+1][t]-e[r][t])/(e[r+1][0]-e[r][0]);if(i*a<=0)return 0;let o=.5*(i+a),s=3*Math.min(Math.abs(i),Math.abs(a));return Math.abs(o)>s?Math.sign(o)*s:o};return i=>{i=_(i,e[0][0],e[n-1][0]);let a=0;for(;a<n-2&&i>e[a+1][0];)a++;let o=e[a+1][0]-e[a][0],s=_((i-e[a][0])/o,0,1),c=s*s,l=c*s;return(2*l-3*c+1)*e[a][t]+(l-2*c+s)*r(a)*o+(-2*l+3*c)*e[a+1][t]+(l-c)*r(a+1)*o}}var We=[[0,0],[.05,.03],[.14,.34],[.24,.6],[.3,.66],[.6,.7],[.7,.8],[.86,.94],[.95,1],[1,1]],Ge=[[0,.18],[.1,.3],[.2,.62],[.3,.7],[.6,.5],[.68,.3],[1,.25]],Ke=[[0,0],[.283,0],[.312,1],[.598,1],[.628,0],[1,0]],qe=[[0,0],[.6,.12],[.67,1],[1,1]],Je=[[0,0],[.685,0],[.74,1],[1,1]],Ye=[[0,0],[.692,0],[.765,1],[1,1]],Xe=[[0,0],[.75,0],[.865,.75],[.915,.96],[.96,1],[1,1]],Ze=[[0,0],[.852,0],[.878,.22],[.9,.5],[.922,.8],[.945,1],[1,1]],Qe=[[0,0],[.915,0],[.974,1],[1,1]],$e=[[0,0],[.71,0],[.77,1],[1,1]],et=new E(F.x,F.y-.27*Re,F.z-.0012),tt=new E(F.x+5e-4,F.y-.6*Re,F.z-.0046),nt=[[0,I.toArray()],[.14,[A+.026,I.y-.009,I.z+.003]],[.45,[A+.042,k.y+.05,k.z-.026]],[.74,[A+.034,k.y+.016,k.z-.007]],[.92,[k.x+.003,k.y+.0015,k.z]],[1,k.toArray()]],rt=[0,1,2].map(e=>R(nt.map(t=>[t[0],t[1][e]]),1)),it=e=>e*e*(3-2*e);function at(e,t){let n=L(Qe,e);if(n>0)return t.set(rt[0](n),rt[1](n),rt[2](n));let r=L(Ye,e);return r<.55?t.copy(et).lerp(tt,it(r/.55)):t.copy(tt).lerp(I,it((r-.55)/.45))}var ot=new i(12,1,.012,70),z=F,st=Re/.22/2/Math.tan(10*Le),ct=-.24*Math.tan(10*Le)*st,B=new E(I.x,I.y-.012,I.z-.006),lt=[k.x+.04,k.y,k.z+.28],ut=[k.x+.031,k.y+.001,k.z],V=(e,t,n=0)=>[z.x+Math.cos(e*Le)*t,z.y+n,z.z-Math.sin(e*Le)*t],dt=[[0,[z.x+st,z.y+ct,z.z],[z.x,z.y+ct,z.z],20,0],[.055,[z.x+st-.03,z.y+ct*.9,z.z],[z.x,z.y+ct*.9,z.z],20,0],[.12,V(10,.15,.006),[z.x,z.y-.001,z.z],19,.1],[.2,V(16,.09,.012),[z.x,z.y-.0015,z.z-.0012],19,.25],[.255,V(15,.042,.007),[z.x+.001,z.y-.002,z.z-.0016],22,.3],[.285,V(14,.023,.004),[z.x+.002,z.y-.0022,z.z-.002],24,.3],[.312,V(13,.014,.002),[z.x+.002,z.y-.0022,z.z-.002],26,.3],[.598,V(4,.022,-.002),[z.x,z.y-.003,z.z],26,.3],[.628,V(2,.04,-.002),[z.x,z.y-.003,z.z],24,.3],[.67,V(20,.085,-.003),[z.x,z.y-.002,z.z],19,.2],[.725,V(9,.115,-.012),[z.x,z.y-.009,z.z-.002],20,.25],[.765,[B.x+.125,B.y+.004,B.z+.004],[B.x,B.y+.008,B.z],20,.3],[.8,[B.x+.086,B.y+.004,B.z+.004],[B.x,B.y+.0065,B.z-.001],20,.95],[.855,[B.x+.112,B.y-.003,B.z+.008],[B.x,B.y-.003,B.z-.005],21,1.1],[.905,[B.x+.165,B.y+.002,B.z+.02],[B.x-.003,B.y+.005,B.z-.005],20,.95]];{let e=new E,t=[R([[0,.165],[.3,.1],[.6,.055],[1,.04]],1),R([[0,.004],[.4,.012],[1,0]],1),R([[0,.02],[.3,.2],[.6,.265],[1,.28]],1)],n=R([[0,0],[.6,.003],[.82,.018],[1,.031]],1),r=R([[0,20],[.35,18],[.7,14],[1,12]],1),i=R([[0,.95],[.1,1.5],[.2,1.9],[.35,1.7],[.6,1.25],[1,1.05]],1),a=R([[0,-.013],[.14,-.009],[.3,0]],1),o=R([[0,-.007],[.12,0],[.26,.007],[.6,.002],[1,0]],1);for(let s=1;s<=9;s++){let c=s/9,l=.915+(.985-.915)*c;at(l,e),dt.push([l,[e.x+t[0](c),e.y+t[1](c)+o(c),e.z+t[2](c)+a(c)],[e.x+n(c),e.y+.001*c+o(c),e.z+a(c)],r(c),i(c)])}dt.push([1,lt,ut,12,1.05])}var ft=[];for(let e=1;e<=2;e++)for(let t=0;t<3;t++)ft.push(R(dt.map(n=>[n[0],n[e][t]]),1));var pt=R(dt.map(e=>[e[0],e[3]]),1),mt=R(dt.map(e=>[e[0],e[4]]),1),ht=[[0,0],[.705,0],[.775,.62],[.918,.62],[.94,.25],[.955,0],[1,0]],gt=[[0,0],[.76,0],[.84,.006],[.91,.007],[.945,0],[1,0]],_t=new E,H=new E,vt=new o;function yt(e,t,n){t=_(t,0,1),_t.set(ft[0](t),ft[1](t),ft[2](t)),H.set(ft[3](t),ft[4](t),ft[5](t));let r=pt(t),i=_((1.25-n)/.7,0,1),a=y(.95,.985,t),o=mt(t)*(1-a);i>0&&o>0&&(r=2*Math.atan(Math.tan(r*Math.PI/360)*(1+o*i))*180/Math.PI);let s=i>0?L(ht,t)*i:0;if(i>0){let e=L(gt,t)*i;H.y+=e,_t.y+=e}if(s>0){H.z+=.012*s,_t.z+=.012*s;let e=_t.x-H.x,t=_t.z-H.z,n=Math.cos(s),r=Math.sin(s);_t.x=H.x+e*n-t*r,_t.z=H.z+e*r+t*n}if(e.position.copy(_t),e.up.set(0,1,0),e.lookAt(H),a>0){ot.aspect=n,Me(ot,0,n);let t=a*a*(3-2*a);e.position.lerp(ot.position,t),e.quaternion.slerp(vt.copy(ot.quaternion),t);let i=Math.tan(r*Math.PI/360),o=Math.tan(ot.fov*Math.PI/360);r=2*Math.atan(i*(o/i)**+t)*180/Math.PI}(Math.abs(e.fov-r)>1e-5||e.aspect!==n)&&(e.fov=r,e.aspect=n,e.updateProjectionMatrix()),e.updateMatrixWorld(!0),e.matrixWorldInverse.copy(e.matrixWorld).invert()}function bt(e,t,n){let r=y(.73,.775,t);return H.copy(F).lerp(n,r),Math.max(.01,e.position.distanceTo(H))}var U=e=>{let t=Number(e).toFixed(5);return t.includes(`.`)?t:`${t}.0`};function xt(){return{uGlow:{value:Array.from({length:7},()=>new E)},uSun:{value:new v(0,0,0,0)},uHaze:{value:new v(.26,.22,.12,.024)},uDawn:{value:new v(0,0,0,1)},uMoon:{value:new v(0,0,0,0)},tHN:{value:null},uHTime:{value:0}}}var St=`
#ifndef MR_HOUSE
#define MR_HOUSE
${x}
uniform vec3 uGlow[7];
uniform vec4 uSun;
uniform vec4 uHaze;
uniform vec4 uDawn;
uniform vec4 uMoon;
uniform sampler2D tHN;
uniform float uHTime;
#define H_HW ${U(Te)}
#define H_X1 ${U(-A)}
#define H_Y0 ${U(je)}
#define H_EAVE ${U(ke)}
#define H_RIDGE ${U(Fe)}
#define H_ZE ${U(-14)}
#define H_ZBACK ${U(4)}
#define H_TRANSOM ${U(Ee)}
const vec3 H_SUN = vec3(${U(Oe.x)}, ${U(Oe.y)}, ${U(Oe.z)});
const vec3 H_MOON = vec3(0.50175, 0.62217, 0.60099);
const vec4 H_HULL[7] = vec4[7](
${De.map(e=>`  vec4(${e.map(U).join(`, `)})`).join(`,
`)}
);

// noise pre-filtered to a footprint of bw metres; sc = tiles per metre
vec4 hNz(vec2 q, float sc, float bw){ return textureLod(tHN, q * sc, log2(max(bw * sc * 256.0, 1.0))); }

float hExit(vec3 o, vec3 d, out int idx){
  float tmin = 1e9; idx = 5;
  for (int i = 0; i < 7; i++) {
    float dn = dot(H_HULL[i].xyz, d);
    if (dn > 1e-6) {
      float t = (H_HULL[i].w - dot(H_HULL[i].xyz, o)) / dn;
      if (t < tmin) { tmin = t; idx = i; }
    }
  }
  return max(tmin, 0.0);
}

// light arriving at a matte point from the glass all round it (the radiance of a white surface there)
vec3 hIrr(vec3 P, vec3 N){
  float endW = 0.35 * clamp(6.0 / max(P.z - H_ZE, 1.0), 0.0, 1.0);
  return uGlow[0] * (0.5 - 0.5 * N.x) + uGlow[1] * (0.5 + 0.5 * N.x)
       + (uGlow[3] + uGlow[4]) * 0.5 * (0.5 + 0.5 * N.y)
       + uGlow[2] * (0.5 - 0.5 * N.z) * endW
       + uGlow[5] * (0.5 - 0.5 * N.y);
}

// steel that lies in the plane of the glass: 1 = open glass. soft = edge softness in metres.
float hFrame(int idx, vec3 P, float soft){
  float m = 1.0;
  if (idx <= 1) {
    m *= smoothstep(0.022 - soft, 0.022 + soft, abs(P.y - H_TRANSOM));
    m *= smoothstep(H_Y0 + 0.035 - soft, H_Y0 + 0.035 + soft, P.y);
    m *= smoothstep(0.035 - soft, 0.035 + soft, abs(P.y - H_EAVE));
  } else if (idx == 2) {
    m *= smoothstep(0.07 - soft, 0.07 + soft, H_HW - abs(P.x));
    m *= smoothstep(H_Y0 + 0.035 - soft, H_Y0 + 0.035 + soft, P.y);
    m *= smoothstep(0.035 - soft, 0.035 + soft, abs(P.y - H_EAVE));
    m *= 1.0 - (1.0 - smoothstep(0.02 - soft, 0.02 + soft, abs(P.x))) * step(H_EAVE, P.y);
  } else if (idx <= 4) {
    float ds = abs(fract(P.z + 0.5) - 0.5);
    m *= smoothstep(0.024 - soft, 0.024 + soft, ds);
    m *= smoothstep(0.03 - soft, 0.03 + soft, abs(abs(P.x) - 0.58));
    m *= smoothstep(0.04 - soft, 0.04 + soft, abs(P.x));
    m *= smoothstep(0.035 - soft, 0.035 + soft, H_HW - abs(P.x));
  }
  return m;
}
// …and with the mullions flattened into it: for the cheap lookups (what a floor or a painted bar mirrors)
float hFrameFlat(int idx, vec3 P, float soft){
  float m = hFrame(idx, P, soft);
  if (idx <= 1) m *= smoothstep(0.026 - soft, 0.026 + soft, abs(fract(P.z + 0.5) - 0.5));
  return m;
}
vec3 hGlowAt(vec3 P, vec3 R, float soft){
  int ri;
  float rt = hExit(P, R, ri);
  vec3 c = uGlow[ri];
  if (ri < 5) c *= 0.16 + 0.84 * hFrameFlat(ri, P + R * rt, soft + rt * 0.02);
  return c;
}

vec3 hSteelAlb(){ return vec3(0.026, 0.05, 0.042); }

// A fogged pane from inside. st = metres along and up the wall.
vec3 hPane(int idx, vec3 P, vec3 rd, float w){
  vec2 st = idx == 2 ? vec2(P.x + 40.0, P.y) : (idx <= 1 ? vec2(-P.z + float(idx) * 17.0, P.y) : vec2(-P.z + 60.0, abs(P.x)));
  vec4 n1 = hNz(st, 0.19, w);
  float runs = hNz(vec2(st.x * 4.0, st.y * 0.3), 0.6, w * 4.0).g;
  // (close to, fog is never even: it lies in soft patches a hand wide)
  float fog = (0.8 + 0.32 * n1.r + 0.14 * (runs - 0.5)) * (1.0 + uDawn.a * (0.44 * hNz(st + 1.7, 5.0, w).g - 0.22));
  vec3 col = uGlow[idx] * fog;
  if (idx == 1) col += uGlow[0] * 0.1;                                    // the shade wall takes a little of the sunlit one
  if (idx <= 2) col *= 0.82 + 0.3 * smoothstep(0.2, 2.8, P.y);            // a fogged pane is brightest where it holds the most sky
  if (idx == 2) col *= vec3(0.56, 0.64, 0.61);                             // the end pane has the garden's own shade on it
  if (idx == 0 || idx == 2 || idx == 3) {
    // the sun, as fog scatters it on: a broad lobe about its direction and a hotter heart
    float c = max(dot(rd, H_SUN), 0.0);
    float c2 = c * c;
    col += uSun.rgb * (0.34 * c2 * c + 1.4 * c2 * c2 * c2 * c2 * c2 * c2 + 5.0 * pow(c, 60.0)) * fog * (idx == 3 ? 0.4 : 1.0);
  }
  if (idx == 1 || idx == 4 || idx == 3) {
    // the moon, the same way, while there is one
    float c = max(dot(rd, H_MOON), 0.0);
    float c2 = c * c;
    col += uMoon.rgb * (0.3 * c2 + 1.6 * c2 * c2 * c2 * c2 * c2 * c2) * fog * (idx == 1 ? 0.5 : 1.0);
  }
  if (idx <= 2) {
    // first light: a low warm band
    float low = exp(-(P.y - 0.25) * (P.y - 0.25) / 0.7);
    col += uDawn.rgb * low * (idx == 1 ? 0.12 : 1.0) * (0.75 + 0.5 * n1.g);
    // the garden: where a plant stands close behind the glass the fog goes green, and darker
    // (nothing behind fogged glass has an edge: what is seen of it is already a hand's width soft)
    float wg = max(w, 0.07);
    float dens = hNz(st + 3.7, 0.37, wg).g * 0.5 + hNz(st, 1.45, wg).r * 0.3 + hNz(st, 4.1, wg).g * 0.2 + 0.36 * (1.0 - smoothstep(0.1, 2.2, P.y));
    // (the stretch of the sunlit wall the chrysalis hangs on is clear of it, but for the one leaf)
    if (idx == 0) dens -= 0.3 * smoothstep(1.7, 1.0, abs(P.z + 1.6)) * smoothstep(0.9, 1.25, P.y);
    float m = smoothstep(0.54, 0.72, dens);
    float dy = uSun.a;
    vec3 leaf = col * mix(vec3(0.55), vec3(0.52, 0.64, 0.4), dy) + uGlow[idx] * dy * vec3(0.01, 0.05, 0.0);
    col = mix(col, leaf, m * (idx == 1 ? 0.6 : 0.7));
    if (idx == 2) {
      // the end pane, a long way off: a leaf against it low on the left, something climbing on the right
      vec2 e1 = (P.xy - vec2(-0.7, 0.9)) / vec2(0.17, 0.23);
      vec2 e2 = (P.xy - vec2(0.66 + 0.06 * sin(P.y * 5.0), 1.25)) / vec2(0.09, 0.85);
      float lf = 1.25 * exp(-dot(e1, e1)) + 0.8 * exp(-dot(e2, e2) * 1.2) * (0.6 + 0.6 * hNz(st, 2.3, wg).r);
      col = mix(col, col * vec3(0.3, 0.6, 0.16) + uGlow[2] * dy * vec3(0.02, 0.1, 0.0), clamp(lf, 0.0, 1.0) * 0.85);
    }
    if (idx == 0) {
      // one leaf lies against this pane, low beside where the chrysalis hangs: sharp where it touches, lit through
      vec2 lq = vec2(-P.z - 1.135, P.y - 1.455);
      lq = mat2(0.82, 0.57, -0.57, 0.82) * lq;
      float len = 0.15;
      float tt = clamp(lq.y / len + 0.5, 0.0, 1.0);
      float half_ = 0.05 * pow(sin(3.14159 * pow(tt, 0.72)), 0.8);
      float ld = max(abs(lq.x) - half_, abs(lq.y) - len * 0.5);
      float lm = smoothstep(w + 0.002, -w - 0.002, ld);
      float rib = smoothstep(0.0022 + w, 0.0006, abs(lq.x)) + 0.5 * smoothstep(0.0016 + w, 0.0004, abs(fract((lq.y + abs(lq.x) * 0.9) / 0.021) - 0.5) * 0.021);
      vec3 lc = col * mix(vec3(0.72), vec3(0.4, 0.62, 0.2), dy) * (1.0 - 0.3 * min(rib, 1.0)) + uSun.rgb * dy * vec3(0.02, 0.08, 0.0);
      col = mix(col, lc, lm * 0.85);
    }
    if (w < 0.008) {
      float nearK = 1.0 - smoothstep(0.003, 0.008, w);
      // what a clear patch of glass shows: the garden, darker than the fog — but toward the sun, the sun
      float sunny = idx == 0 ? smoothstep(0.1, 0.75, dot(rd, H_SUN)) * min(uSun.r * 2.0, 1.0) * uDawn.a : 0.0;
      vec3 through = col * mix(mix(vec3(0.6), vec3(0.34, 0.46, 0.25), dy), vec3(1.7, 1.55, 1.3), sunny);
      // water that has run: long clear lines, a little crooked
      float cx = st.x / 0.023;
      float ci = floor(cx);
      vec3 hr = hash31(ci + 13.0);
      float top = 1.2 + 1.6 * hr.y;
      float xr = (fract(cx) - 0.25 - 0.5 * hr.x) * 0.023 - 0.0016 * sin(st.y * 43.0 + hr.z * 20.0) - 0.0008 * sin(st.y * 131.0 + hr.x * 9.0);
      float runm = smoothstep(0.0011 + w, 0.0004, abs(xr)) * step(hr.z, 0.42) * smoothstep(top, top - 0.02, st.y) * (0.0011 / (0.0011 + w));
      col = mix(col, through, runm * 0.7 * nearK);
      // beads: each a small clear window in the fog, bright along its lower edge
      for (int L = 0; L < 2; L++) {
        float cs = L == 0 ? 0.0125 : 0.0052;
        vec2 q = st / cs + float(L) * 7.3;
        q.y += hash11(floor(q.x) + 3.0) * 7.0;            // (no two columns of them line up)
        vec2 id = floor(q);
        vec3 hh = hash32(id + 5.0);
        vec2 d = fract(q) - (0.28 + 0.44 * hh.xy);
        float rr = (0.1 + 0.2 * hh.z * hh.z) ;
        float ww = w / cs;
        float b = smoothstep(rr + ww * 1.5 + 0.02, rr - 0.02, length(d)) * step(hh.z, L == 0 ? 0.5 : 0.34) * (rr / (rr + ww * 2.0));
        vec3 bc = through * (0.8 + 0.9 * smoothstep(0.3, -0.9, d.y / rr)) + uGlow[idx] * 0.5 * smoothstep(0.55, 1.0, -d.y / rr);
        col = mix(col, bc, b * 0.85 * nearK);
      }
    }
  }
  return col;
}

vec3 hFloor(vec3 P, vec3 rd, float w){
  vec2 g = vec2(P.x / 0.575 + 2.0, P.z / 0.86);
  g.x += mod(floor(g.y), 2.0) * 0.5;
  vec2 fr = fract(g);
  vec2 e = min(fr, 1.0 - fr) * vec2(0.575, 0.86);
  float joint = smoothstep(0.012 + w, 0.003, min(e.x, e.y)) * (0.012 / (0.012 + w));
  vec4 n1 = hNz(P.xz, 0.13, w);
  vec4 n2 = hNz(P.xz, 1.1, w);
  vec3 stone = mix(vec3(0.02, 0.022, 0.023), vec3(0.055, 0.053, 0.048), n2.g) * (0.55 + 0.9 * hash12(floor(g) + 9.0));
  stone = mix(stone, vec3(0.014, 0.022, 0.012), joint * 0.8);
  vec3 col = stone * hIrr(P, vec3(0.0, 1.0, 0.0)) * 2.2;
  // wet stone: it mirrors the glass
  vec3 R = normalize(vec3(rd.x + (n2.r - 0.5) * 0.05, abs(rd.y) + 1e-3, rd.z + (n2.a - 0.5) * 0.05));
  vec3 refl = hGlowAt(P + vec3(0.0, 0.002, 0.0), R, 0.04 + w);
  float F = 0.025 + 0.975 * pow(1.0 - clamp(-rd.y, 0.0, 1.0), 5.0);
  float puddle = smoothstep(0.42, 0.6, n1.r);
  return mix(col, refl, clamp(F * mix(0.5, 1.0, puddle) + 0.1 * puddle, 0.0, 1.0));
}

// The mullions of a long wall as boxes (H_HW - H_X1) deep and 52 mm wide, one every metre. Does the ray meet one
// before tMax? Returns (t, coverage 0..1). side = -1 the sunlit wall, +1 the shade wall.
vec2 hMullion(vec3 ro, vec3 rd, float side, float tMax, float blur, float skipNear, out vec3 n){
  n = vec3(-side, 0.0, 0.0);
  float xs = side * ro.x, dx = side * rd.x;
  float t0 = 0.0, t1 = tMax;
  if (xs < H_X1) {
    if (dx < 1e-6) return vec2(0.0);
    t0 = (H_X1 - xs) / dx;
  } else if (dx < -1e-6) t1 = min(t1, (H_X1 - xs) / dx);
  if (t0 >= t1) return vec2(0.0);
  const float h = 0.026;
  float z0 = ro.z + rd.z * t0, z1 = ro.z + rd.z * t1;
  float k = floor(z0 + 0.5);
  float w = max(blur * t1, 2e-4);
  float cov = 0.0, t = t0;
  bool skip = skipNear > 0.5 && side < 0.0;
  // through the plane of the flanges, onto the face of one
  if (t0 > 0.0 && !(skip && abs(k + 1.0) < 0.5)) cov = smoothstep(-w, w, h - abs(z0 - k));
  if (cov < 1.0 && abs(rd.z) > 1e-6) {
    // …or into the side of the next one along, before the ray is out of the depth of the frame
    float sg = rd.z < 0.0 ? -1.0 : 1.0;
    float kb = sg < 0.0 ? (z0 > k + h ? k : k - 1.0) : (z0 < k - h ? k : k + 1.0);
    float zb = kb - sg * h;
    float c2 = smoothstep(-w, w, (z1 - zb) * sg);
    if (skip && abs(kb + 1.0) < 0.5) c2 = 0.0;
    if (c2 > cov) { cov = c2; t = t0 + max((zb - z0) / rd.z, 0.0); n = vec3(0.0, 0.0, -sg); }
  }
  return vec2(t, cov);
}

// the angle bar the chrysalis hangs from, for what the chrysalis shows of it: its lip and its leg as two slabs
float hBox2(vec2 o, vec2 d, vec2 lo, vec2 hi){
  vec2 inv = 1.0 / (abs(d) + 1e-7) * sign(d + 1e-9);
  vec2 a = (lo - o) * inv, b = (hi - o) * inv;
  vec2 tn = min(a, b), tf = max(a, b);
  float t0 = max(tn.x, tn.y), t1 = min(tf.x, tf.y);
  return t1 > max(t0, 0.0) ? max(t0, 0.0) : -1.0;
}

// blur: angular footprint (radians). direct: 1 = seen by the lens itself (the near mullion and the bar are real
// geometry then, and are left out here), 0 = seen in a mirror.
vec3 houseEnv(vec3 ro, vec3 rd, float blur, float direct){
  blur = clamp(blur, 0.0, 0.6);
  int idx;
  float t = hExit(ro, rd, idx);
  vec3 P = ro + rd * t;
  float w = max(blur * t, 5e-4);
  vec3 col;
  if (idx <= 4) {
    col = hPane(idx, P, rd, w);
    float open = hFrame(idx, P, w);
    vec3 nn = -H_HULL[idx].xyz;
    col = mix(hSteelAlb() * hIrr(P, nn) * 0.8, col, open);
  } else if (idx == 5) {
    col = hFloor(P, rd, w);
  } else {
    // the wall behind: brick, a door, nothing that gives light
    col = uGlow[6] * (0.7 + 0.6 * hNz(P.xy, 0.3, w).r);
  }
  float dist = t;
  // the frame of the long walls
  vec3 n0, n1;
  vec2 mL = hMullion(ro, rd, -1.0, t, blur, direct, n0);
  vec2 mR = hMullion(ro, rd, 1.0, t, blur, 0.0, n1);
  if (mR.y > mL.y) { mL = mR; n0 = n1; }
  if (mL.y > 0.0) {
    vec3 Pm = ro + rd * mL.x;
    float inY = smoothstep(H_EAVE + w, H_EAVE - w, Pm.y);
    // (the side of a mullion is its shade side: it stands square to the glass, and the glass beside it lights the room, not it)
    vec3 st = hSteelAlb() * (0.5 + 0.4 * hNz(Pm.zy + Pm.x, 2.3, w).g) * hIrr(Pm, n0) * (1.0 - 0.45 * abs(n0.z));
    // paint is glossy: seen along its face it gives back the far glass
    float fres = pow(1.0 - clamp(-dot(rd, n0), 0.0, 1.0), 5.0);
    st += hGlowAt(Pm + n0 * 0.002, reflect(rd, n0), 0.08) * fres * 0.4;
    col = mix(col, st, mL.y * inY);
    dist = mix(dist, mL.x, mL.y * inY);
  }
  if (direct < 0.5) {
    float tl = hBox2(ro.xy, rd.xy, vec2(${U(M.x0)}, ${U(j)}), vec2(${U(M.x1)}, ${U(j+M.t)}));
    float tg = hBox2(ro.xy, rd.xy, vec2(${U(N.x0)}, ${U(j)}), vec2(${U(N.x1)}, ${U(j+N.h)}));
    float tb = tl < 0.0 ? tg : (tg < 0.0 ? tl : min(tl, tg));
    if (tb >= 0.0 && tb < dist) {
      vec3 Pb = ro + rd * tb;
      vec3 nb = abs(Pb.y - ${U(j)}) < 1e-4 ? vec3(0.0, -1.0, 0.0) : vec3(1.0, 0.0, 0.0);
      col = hSteelAlb() * hIrr(Pb, nb) * (0.7 + 0.5 * hNz(Pb.zx, 9.0, blur * tb).g) + hGlowAt(Pb + nb * 0.002, reflect(rd, nb), 0.1) * (0.05 + 0.5 * pow(1.0 - clamp(-dot(rd, nb), 0.0, 1.0), 4.0));
      dist = tb;
    }
  }
  // the air of the corridor
  float hz = 1.0 - exp(-dist * uHaze.a);
  float sc = max(dot(rd, H_SUN), 0.0);
  col = mix(col, uHaze.rgb * (1.0 + 1.6 * sc * sc * sc), hz);
  return col;
}
#endif
`,Ct=[[.013,.027,.046],[.15,.2,.26],[.022,.036,.044],[.2,.275,.34],[.26,.35,.43],[.003,.004,.005],[.003,.004,.005]],wt=[[.78,.6,.36],[.17,.23,.27],[.6,.52,.36],[.36,.43,.48],[.3,.38,.44],[.02,.022,.02],[.015,.018,.018]];function Tt(e,t){let n=t**1.6;for(let t=0;t<7;t++)e.uGlow.value[t].set(Ct[t][0]+(wt[t][0]-Ct[t][0])*n,Ct[t][1]+(wt[t][1]-Ct[t][1])*n,Ct[t][2]+(wt[t][2]-Ct[t][2])*n);let r=Math.max(0,(t-.12)/.88)**1.5;e.uSun.value.set(1.9*r,1.3*r,.68*r,.25+.75*n);let i=Math.exp(-(((t-.16)/.2)**2))*.11+.05*(1-t);e.uDawn.value.set(1*i,.47*i,.17*i,e.uDawn.value.w);let a=(1-t)**2.5;e.uMoon.value.set(1.5*a,1.9*a,2.3*a,a),e.uHaze.value.set(.012+.248*n,.018+.202*n,.022+.098*n,.045)}var W=512,Et=16,Dt=[{x0:-1.5,y0:-9,row:0,h:224},{x0:-1.5,y0:-10.6,row:224,h:288}],Ot=`
uniform vec4 uBf;             // how far the wings reach from their hinge (mm), half thickness (mm), -, how far the cells have opened 0..1
uniform vec4 uBfB;            // -, bound radius (world), world units per mm, there at all (0 | 1)
uniform vec3 uBfC;            // the thorax
uniform mat3 uBfRot;          // world → the body's frame
uniform vec3 uBfO[2];         // fore, hind: hinge (mm, right side) and the plate's two axes
uniform vec3 uBfAX[2];
uniform vec3 uBfAY[2];
`,kt=`
#ifndef MR_FIELD
#define MR_FIELD
vec2 wfUV(vec2 p, float hind){
  return ((p - vec2(-1.5, mix(-9.0, -10.6, hind))) * ${Et}.0 + vec2(0.0, ${Dt[1].row}.0 * hind)) / ${W}.0;
}
// (a smooth cubic through the field: four taps)
vec3 wfCubic(sampler2D tex, vec2 uv){
  vec2 st = uv * ${W}.0 - 0.5;
  vec2 fi = floor(st), ff = st - fi;
  vec2 w0 = (1.0 - ff) * (1.0 - ff) * (1.0 - ff) / 6.0, w1 = (4.0 - 6.0 * ff * ff + 3.0 * ff * ff * ff) / 6.0;
  vec2 w3 = ff * ff * ff / 6.0, w2 = 1.0 - w0 - w1 - w3;
  vec2 g0 = w0 + w1, g1 = w2 + w3;
  vec2 h0 = (fi - 0.5 + w1 / g0) / ${W}.0, h1 = (fi + 1.5 + w3 / g1) / ${W}.0;
  return (textureLod(tex, vec2(h0.x, h0.y), 0.0).rgb * g0.x + textureLod(tex, vec2(h1.x, h0.y), 0.0).rgb * g1.x) * g0.y
       + (textureLod(tex, vec2(h0.x, h1.y), 0.0).rgb * g0.x + textureLod(tex, vec2(h1.x, h1.y), 0.0).rgb * g1.x) * g1.y;
}
#endif
`,At=`
${kt}
float plSmin(float a, float b, float k){
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * h * k * (1.0 / 6.0);
}
// How far inside the film a point of a wing is (mm; negative: no liquid here). f = the field there.
float plFilm(vec2 xy, vec3 f){
  float r = length(xy);
  // it runs out from the hinge, and ahead along the veins: they are its channels
  float lead = 1.0 - smoothstep(-0.15, 1.5, f.g);
  float e = plSmin(f.r, uBf.x * (0.7 + 0.3 * lead) - r, 1.2);
  if (uBf.w > 0.0) {
    // the film lets go where the wing will be glass, from the middle of each cell outward: it stays on the veins and
    // wherever there will be scales (the border, the bar)
    float hold = mix(5.2, 0.24, uBf.w);
    e = plSmin(e, hold - plSmin(f.g, f.b + 0.14, 0.7), 0.45);
  }
  return e;
}
// How high the liquid stands over the plane (mm): a round rim, a flat film, the veins as ridges on it.
float plHeight(float e, vec3 f){
  float T = uBf.y;
  float x = 1.0 - clamp(e / T, 0.0, 1.0);
  return T * sqrt(max(1.0 - x * x, 0.0)) + 0.34 * (1.0 - smoothstep(-0.3, 0.55, f.g)) * smoothstep(0.0, 0.5, e);
}

// One wing. o, d: the ray in the body's frame (mm; d unit), already mirrored to the right side. hind: 0 | 1.
// pix: a pixel's angle. Returns the distance (mm) or -1; n = the normal in the body's frame, r = (how much of the pixel
// the film covers, mm from the hinge, how wide an angle of the room one pixel of it shows: a rim a third of a millimetre
// round shows half the room across a few pixels).
float plHit(vec3 o, vec3 d, int i, float pix, out vec3 n, out vec3 r){
  vec3 ax = uBfAX[i], ay = uBfAY[i];
  vec3 nz = cross(ax, ay);
  vec3 q = o - uBfO[i];
  float dz = dot(d, nz);
  n = nz; r = vec3(0.0);
  if (abs(dz) < 1e-4) return -1.0;
  float t = -dot(q, nz) / dz;
  if (t <= 0.0) return -1.0;
  vec3 h = q + d * t;
  vec2 xy = vec2(dot(h, ax), dot(h, ay));
  vec4 bnd = i == 0 ? vec4(-0.6, -8.2, 30.2, 4.6) : vec4(-0.6, -10.5, 20.7, 5.6);
  if (xy.x < bnd.x || xy.x > min(bnd.z, uBf.x + 0.5) || xy.y < bnd.y || xy.y > bnd.w) return -1.0;
  vec2 uv = wfUV(xy, float(i));
  // (one plain tap first: most of a wing's rectangle is not wing)
  vec3 f0 = textureLod(tWF, uv, 0.0).rgb;
  float px = t * pix / max(abs(dz), 0.12);
  if (plFilm(xy, f0) < -px - 0.2) return -1.0;
  const float E = 0.07;
  vec3 fc = wfCubic(tWF, uv);
  vec3 fx = wfCubic(tWF, uv + vec2(E * ${Et}.0 / ${W}.0, 0.0));
  vec3 fy = wfCubic(tWF, uv + vec2(0.0, E * ${Et}.0 / ${W}.0));
  float e = plFilm(xy, fc);
  float cov = clamp(e / px + 0.5, 0.0, 1.0);
  if (cov <= 0.0) return -1.0;
  float h0 = plHeight(e, fc);
  float hx = plHeight(plFilm(xy + vec2(E, 0.0), fx), fx);
  float hy = plHeight(plFilm(xy + vec2(0.0, E), fy), fy);
  vec2 g = clamp(vec2(hx - h0, hy - h0) / E, -4.0, 4.0);
  n = normalize(nz * (dz < 0.0 ? 1.0 : -1.0) - ax * g.x - ay * g.y);
  float rim = e < uBf.y ? 1.0 / uBf.y : 0.0;
  float ridge = 2.2 * smoothstep(-0.45, -0.1, fc.g) * smoothstep(0.7, 0.35, fc.g);
  r = vec3(cov, length(xy), 2.0 * px * max(rim, ridge));
  return t;
}
`,G=e=>`vec2(${e[0].toFixed(3)}, ${e[1].toFixed(3)})`,jt=`
precision highp float;
precision highp int;
varying vec2 vUv;
uniform sampler2D tData;      // row 0: a vein's pieces a.xy b.xy; row 1: radius at a, at b, which vein; row 2: the margin: xy, the border's width there, its rust
uniform vec4 uRect;           // mm: x0, y0, width, height
uniform ivec3 uCount;         // pieces of vein, points of the margin, first row
uniform float uHind;
float sdSeg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * h * k * (1.0 / 6.0); }
void main(){
  vec2 p = uRect.xy + vUv * uRect.zw;
  float dm = 1e9;
  vec2 bw = vec2(0.5, 0.0);
  bool inside = false;
  vec4 a = texelFetch(tData, ivec2(uCount.y - 1, uCount.z + 2), 0);
  for (int i = 0; i < uCount.y; i++) {
    vec4 b = texelFetch(tData, ivec2(i, uCount.z + 2), 0);
    vec2 e = b.xy - a.xy, w = p - a.xy;
    float h = clamp(dot(w, e) / dot(e, e), 0.0, 1.0);
    vec2 q = w - e * h;
    float d2 = dot(q, q);
    if (d2 < dm) { dm = d2; bw = mix(a.zw, b.zw, h); }
    if ((a.y > p.y) != (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) inside = !inside;
    a = b;
  }
  dm = sqrt(dm) * (inside ? 1.0 : -1.0);
  // the nearest piece of each vein, then the veins together as one smooth minimum
  const float K = 0.3;
  float acc = 0.0, cur = 30.0, id = -1.0;
  for (int i = 0; i < uCount.x; i++) {
    vec4 s = texelFetch(tData, ivec2(i, uCount.z), 0);
    vec4 r = texelFetch(tData, ivec2(i, uCount.z + 1), 0);
    if (r.z != id) { if (id >= 0.0) acc += exp(-cur / K); cur = 30.0; id = r.z; }
    vec2 pa = p - s.xy, ba = s.zw - s.xy;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-8), 0.0, 1.0);
    cur = min(cur, length(pa - ba * h) - mix(r.x, r.y, h));
  }
  acc += exp(-cur / K);
  // where the scales will be: the border, and on the forewing the white bar and the band over the end of the cell
  // (the kit's own: wingMaterial.js, bfPigmentBand)
  float pig = dm - bw.x;
  if (uHind < 0.5) {
    vec2 ab = ${G(O.b)} - ${G(O.a)};
    float along = clamp(dot(p - ${G(O.a)}, ab) / dot(ab, ab), 0.0, 1.0);
    float wdt = ${O.w.toFixed(3)} * (0.55 + 0.45 * smoothstep(0.0, 0.22, along)) * (1.0 - 0.8 * along * sqrt(along));
    pig = smin(pig, sdSeg(p, ${G(O.a)}, ${G(O.b)}) - wdt - 0.13, 0.25);
    float dc = min(sdSeg(p, ${G(O.dc[0])}, ${G(O.dc[1])}), sdSeg(p, ${G(O.dc[1])}, ${G(O.dc[2])})) * (1.0 + 0.5 * smoothstep(0.5, -2.8, p.y));
    pig = smin(pig, dc - ${O.dcw.toFixed(3)}, 0.25);
  }
  gl_FragColor = vec4(clamp(dm, -4.0, 12.0), min(-K * log(max(acc, 1e-36)), 12.0), clamp(pig, -4.0, 12.0), bw.y);
}`;async function Mt(e){let t=new Float32Array(12288),n=[];for(let e=0;e<2;e++){let r=e*3,i=0;le(e,5).forEach((e,n)=>{let a=e.points;for(let o=0;o+1<a.length&&i<512;o++,i++){let s=o/(a.length-1),c=(o+1)/(a.length-1);t.set([a[o][0],a[o][1],a[o+1][0],a[o+1][1]],(r*512+i)*4),t.set([e.r0+(e.r1-e.r0)*s,e.r0+(e.r1-e.r0)*c,n,0],((r+1)*512+i)*4)}});let a=ye(e,160);a.forEach((n,i)=>{let[a,o]=se(e,n[0],n[1]);t.set([n[0],n[1],a,o],((r+2)*512+i)*4)}),n.push([i,a.length,r])}let r=new d(t,512,6,m,c);r.minFilter=r.magFilter=f,r.needsUpdate=!0;let i=e.createTarget({size:[W,W],type:c}),a=new w(jt,{tData:{value:r},uRect:{value:new v},uCount:{value:new E},uHind:{value:0}});await a.compile(e.renderer),await e.yield();let o=e.renderer.getRenderTarget();i.scissorTest=!0;for(let t=0;t<2;t++){let r=Dt[t];for(let o=0;o<8;o++){let s=o*W/8,c=W/8;i.viewport.set(s,r.row,c,r.h),i.scissor.set(s,r.row,c,r.h),a.uniforms.uRect.value.set(r.x0+s/Et,r.y0,c/Et,r.h/Et),a.uniforms.uCount.value.set(n[t][0],n[t][1],n[t][2]),a.uniforms.uHind.value=t,a.render(e.renderer,i),await e.yield()}}return i.scissorTest=!1,i.viewport.set(0,0,W,W),i.scissor.set(0,0,W,W),e.renderer.setRenderTarget(o),a.dispose(),r.dispose(),i.texture}var Nt=[[.47,2.62],[.535,2.2],[.6,2.82],[.7,1.52],[.8,1.02],[.36,2.3],[.9,.42]],Pt=e=>Number(e).toFixed(4),Ft=e=>`vec2(${Pt(e[0])}, ${Pt(e[1])})`,It=`
uniform vec4 uCh;      // condensation, clear, split, husk
uniform vec4 uCh2;     // time, the surface loosening as the lens goes in, glow of the gold points, where the drop is (0..1)
uniform vec4 uCh3;     // a wriggle: how far the body is swung on its abdomen, two ways
const float CH_PI = 3.14159265;
const float CH_TAU = 6.2831853;
float chProf(float s){
  return pow(max(sin(CH_PI * pow(s, 1.1)), 0.0), 0.52) * (0.44 + 0.56 * min(1.0, pow(s / 0.43, 1.25))) * (0.93 + 0.07 * sin(s * 5.2 - 0.2));
}
float chAxis(float s){ return 0.2 * sin(CH_PI * pow(s, 0.75)) * (1.0 - 0.3 * s) - 0.113; }
// abdominal segments: 0 in a suture … 1 on the swell
float chSeg(float s){
  float x = (s - 0.07) / 0.375 * 4.0;
  float c = 0.5 - 0.5 * cos(CH_TAU * x);
  return c * (2.0 - c) * smoothstep(0.045, 0.085, s) * (1.0 - smoothstep(0.4, 0.46, s));
}
// where the hind edge of the wing case lies at this height (angle from the front)
float chWingEdge(float s){ return mix(2.3, 0.42, smoothstep(0.43, 0.93, s)); }
float chPlate(float s, float am){
  float e = chWingEdge(s);
  return smoothstep(e + 0.13, e - 0.13, am) * smoothstep(0.42, 0.52, s) * (1.0 - smoothstep(0.88, 0.96, s));
}
float chGold(float s, float am){
  float g = 0.0;
${Nt.map(([e,t])=>`  { vec2 d = vec2(s - ${Pt(e)}, (am - ${Pt(t)}) * 0.24); g += exp(-dot(d, d) / 0.00016); }`).join(`
`)}
  return min(g, 1.0);
}
float chRelief(float s, float am){
  float h = 0.0013 * (chSeg(s) - 0.6) * smoothstep(0.03, 0.09, s);
  h += 0.012 * exp(-pow((s - 0.535) / 0.07, 2.0)) * pow(max(-cos(am), 0.0), 6.0);       // the keel of the thorax
  h += 0.006 * chPlate(s, am);                                                          // wing cases
  h += 0.02 * exp(-pow((s - 0.955) / 0.022, 2.0)) * exp(-pow((am - 0.75) / 0.3, 2.0));  // caps over the eyes
  h += 0.008 * smoothstep(0.2, 0.75, chGold(s, am));
  return h;
}
// the angle on the shell for a grid angle th (0..2π from the front): the split opens a slit down the front
float chAngle(float s, float th){
  float gap = uCh.z * 1.25 * smoothstep(0.4, 0.8, s) * (1.0 - 0.45 * smoothstep(0.9, 1.0, s));
  return gap * 0.5 + th * (1.0 - gap / CH_TAU);
}
vec3 chP(float s, float th){
  float a = chAngle(s, th);
  float am = a > CH_PI ? CH_TAU - a : a;
  float c = cos(a), sn = sin(a);
  float cb = max(c, 0.0); cb = cb * cb * (3.0 - 2.0 * cb);
  float bulge = 0.3 * exp(-pow((s - 0.6) / 0.2, 2.0)) * cb;
  float r = 0.26 * chProf(s) * (1.0 + bulge) + 0.0147 * (1.0 - s);
  r += chRelief(s, am) * smoothstep(0.0, 0.04, s) * smoothstep(1.0, 0.97, s);
  // the lips of the split curl outward
  float edge = min(th, CH_TAU - th);
  r *= 1.0 + 0.3 * uCh.z * exp(-edge * edge / 0.2) * smoothstep(0.42, 0.75, s);
  // touched, a pupa wriggles: the abdomen flexes and everything below it swings
  float sw = smoothstep(0.1, 0.42, s) * (s - 0.1);
  return vec3(chAxis(s) + r * c * 0.92 + uCh3.x * sw, 0.5 - s, r * sn + uCh3.y * sw);
}
`,Lt=`
precision highp float;
${It}
varying vec2 vST;
varying vec3 vWorld;
void main(){
  vST = vec2(position.x, position.y * CH_TAU);
  vec4 w = modelMatrix * vec4(chP(vST.x, vST.y), 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,Rt=`
precision highp float;
varying vec2 vST;
varying vec3 vWorld;
uniform mat4 modelMatrix;
${St}
${It}
${ge}
${kt}
uniform sampler2D tVein, tShade, tWF;

// Beads of water, in the surface's own metric. Returns the bead's normal in the tangent frame (xy) and how much bead (z).
vec3 chBeads(vec2 uv, float cell, float density, float seed, out float rim){
  vec2 q = uv / cell;
  vec2 id = floor(q);
  vec3 acc = vec3(0.0);
  rim = 0.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = id + vec2(float(i), float(j));
    vec3 h = hash32(g + seed);
    if (h.z > density) continue;
    vec2 c = g + 0.22 + 0.56 * h.xy;
    float rad = 0.13 + 0.3 * fract(h.z * 91.7 + h.x);
    vec2 d = (q - c) / rad;
    float l = dot(d, d);
    if (l < 1.0) {
      float z = sqrt(1.0 - l);
      acc = vec3(d * 0.8, z);
      rim = smoothstep(0.6, 1.0, l);
    }
  }
  return acc;
}

// the folded forewing under the wing case: (s, angle from the front) → millimetres on the flat wing
// (as a pupa carries it: a third of its size, its leading edge along the hind edge of the wing case, its outer margin
//  toward the front — so the border and the white bar lie on the flank, where they can be seen)
vec2 chWingMM(float s, float am){
  vec2 m = vec2(am * 0.25, s);
  vec2 ex = normalize(vec2(-0.826, 0.564));
  vec2 ey = vec2(ex.y, -ex.x);
  vec2 d = m - vec2(0.48, 0.5);
  return vec2(dot(d, ex), dot(d, ey)) * (29.5 / 0.44);
}
float chSegD(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }

void main(){
  float s = clamp(vST.x, 0.004, 0.996), th = vST.y;
  float a = chAngle(s, th);
  float am = a > CH_PI ? CH_TAU - a : a;
  // the surface's own frame, by differentiating it
  const float E = 0.0015;
  vec3 p0 = chP(s, th), ps = chP(s + E, th), pt = chP(s, th + E * 4.0);
  vec3 Ts = normalize(mat3(modelMatrix) * (ps - p0));
  vec3 Tt = normalize(mat3(modelMatrix) * (pt - p0));
  vec3 N = normalize(cross(Tt, Ts));
  vec3 V = normalize(cameraPosition - vWorld);
  bool back = dot(N, V) < 0.0;
  if (back) N = -N;

  float husk = uCh.w;
  vec2 uv = vec2(a * 0.24, s);
  float seg = chSeg(s);
  float gold = chGold(s, am);
  float plate = chPlate(s, am);
  float stem = 1.0 - smoothstep(0.035, 0.07, s);                 // the cremaster: black, hooked into the silk

  // ---- condensation: a breath of fog in patches, beads, and one drop that has run
  float wet = uCh.x * (1.0 - husk);
  vec4 nf = hNz(uv, 1.3, 0.0);
  float fogAmt = wet * smoothstep(0.42, 0.74, nf.r * 0.7 + nf.g * 0.3 + 0.2 * (s - 0.5) + 0.22 * wet);
  float rimA, rimB, rimD;
  vec3 bA = chBeads(uv, 0.034, 0.1 + 0.3 * wet, 3.1, rimA);
  vec3 bB = chBeads(uv + 7.7, 0.012, 0.16 + 0.42 * wet, 11.4, rimB);
  // the drop: it gathers under the shoulder, runs, stops, runs
  float sd = mix(0.17, 0.9, uCh2.w);
  vec2 du = vec2((a - (1.02 + 0.5 * (s - 0.5) + 0.06 * sin(s * 23.0))) * 0.24, s - sd);
  float trail = smoothstep(0.012, 0.004, abs(du.x)) * step(0.17, s) * step(s, sd) * step(0.001, uCh2.w);
  vec2 dd = du / vec2(0.017, 0.026 + 0.012 * step(0.0, -du.y));
  float dl = dot(dd, dd);
  vec3 bD = dl < 1.0 && uCh2.w > 0.001 ? vec3(dd * 0.9, sqrt(1.0 - dl)) : vec3(0.0);
  rimD = smoothstep(0.55, 1.0, dl);
  float inFog = smoothstep(0.15, 0.5, fogAmt);
  // (a bead seen edge-on is a speck, not a lens)
  float facing = smoothstep(0.22, 0.6, dot(N, V));
  bA *= inFog * (1.0 - trail) * facing;
  bB *= inFog * (1.0 - trail) * facing;
  bD *= smoothstep(0.12, 0.4, dot(N, V));
  vec3 bead = bD.z > 0.0 ? bD : (bA.z > 0.0 ? bA : bB);
  float rim = bD.z > 0.0 ? rimD : (bA.z > 0.0 ? rimA : rimB);
  float beadAmt = step(0.001, bead.z) * wet;
  fogAmt *= (1.0 - trail * 0.92) * (1.0 - beadAmt);
  vec3 Nm = N;
  if (beadAmt > 0.0) Nm = normalize(Tt * bead.x + Ts * bead.y + N * (bead.z + 0.9));
  // the surface loosens as the lens goes in: it was only ever holding still
  if (uCh2.y > 0.0) {
    float t = uCh2.x;
    vec2 q = uv * 26.0;
    vec2 g = vec2(cos(q.x + t * 1.3 + 1.7 * sin(q.y * 0.6 - t * 0.5)) * sin(q.y * 1.13 - t * 0.9), sin(q.x * 0.9 + t) * cos(q.y * 1.31 + t * 0.7 + 1.3 * sin(q.x * 0.5)));
    Nm = normalize(Nm + (Tt * g.x + Ts * g.y) * 0.16 * uCh2.y);
  }

  // ---- chrome
  float NdV = max(dot(Nm, V), 0.0);
  vec3 R = reflect(-V, Nm);
  vec3 R0 = reflect(-V, N);
  float foot = length(fwidth(R0)) * (0.6 + 2.5 * beadAmt);
  float blur = max(foot, 0.003) + fogAmt * 0.3;
  vec3 env = houseEnv(vWorld + N * 0.0004, R, blur, 0.0);
  float gM = smoothstep(0.3, 0.62, gold);                           // a gold point: a bead of another metal set in the silver
  vec3 F0 = mix(vec3(0.93, 0.935, 0.905), vec3(1.0, 0.74, 0.3), gM);
  vec3 F = F0 + (1.0 - F0) * pow(1.0 - NdV, 5.0);
  vec3 irr = hIrr(vWorld, N);
  // (the sun side of the room and what the floor gives back of it reach the metal too; and where the mirror looks
  //  straight at the sun through the fogged pane there is a small hot place that slides along its rim)
  float toSun = max(dot(R, H_SUN), 0.0);
  env += uSun.rgb * (0.05 + 0.05 * max(-R.x, 0.0) + 5.0 * pow(toSun, 220.0) * (1.0 - fogAmt));
  vec3 chrome = env * F;
  chrome = mix(chrome, chrome * 0.72 + irr * 0.2, fogAmt);          // fog scatters what it does not pass
  chrome *= 1.0 - 0.45 * rim * beadAmt;                              // a bead has a dark edge
  chrome += irr * 0.5 * beadAmt * smoothstep(0.25, 0.95, bead.z) * smoothstep(0.1, -0.5, bead.y);   // …and gathers light along the other
  float crease = (1.0 - seg) * smoothstep(0.05, 0.09, s) * (1.0 - smoothstep(0.42, 0.455, s));
  chrome *= 1.0 - 0.3 * pow(crease, 10.0);                           // sutures see only themselves
  chrome *= 1.0 + 0.5 * gM;
  chrome += vec3(1.0, 0.62, 0.2) * gM * uCh2.z * 0.3 * (0.3 + 0.7 * NdV);

  // ---- clear: what is folded inside
  vec3 col = chrome;
  float clear = uCh.y;
  float wingLine = 0.0;
  if (clear > 0.002 || husk > 0.0) {
    // the body: dark, the membranes between its segments paler; white points on the thorax
    vec3 body = mix(vec3(0.085, 0.052, 0.03), vec3(0.024, 0.017, 0.013), smoothstep(0.02, 0.3, seg + step(0.44, s)));
    body = mix(body, vec3(0.5, 0.47, 0.4), gold * 0.8);
    // down the front between the wing cases: antennae, legs and the tongue, laid side by side
    float strands = smoothstep(0.34, 0.1, am) * smoothstep(0.44, 0.52, s);
    body = mix(body, vec3(0.11, 0.07, 0.035) * (0.5 + 0.8 * step(0.5, fract(am * 21.0))), strands);
    // the eyes
    body = mix(body, vec3(0.012, 0.008, 0.006), exp(-pow((s - 0.955) / 0.024, 2.0)) * exp(-pow((am - 0.75) / 0.32, 2.0)));
    // the forewing, a third of its size, flat under the wing case
    vec2 mm = chWingMM(s, am);
    vec2 auv = bfAtlasUV(mm, 0.0);
    float lod = log2(max(length(fwidth(mm)) * 32.0, 1.0));
    float sh = textureLod(tShade, auv, lod * 0.5).r;
    vec2 vn = textureLod(tVein, auv, lod).rg;
    float inWing = smoothstep(0.035, 0.08, sh) * step(0.0, mm.x) * step(mm.x, 29.9) * step(-8.0, mm.y) * step(mm.y, 4.6) * smoothstep(0.42, 0.47, s);
    float scales = smoothstep(0.35, 0.75, sh);
    // its markings are the kit's: black, the ember inside the outer margin, the white bar (wingMaterial.js: bfPigmentBand)
    vec4 wf = textureLod(tWF, wfUV(mm, 0.0), 0.0);                                    // mm inside the margin, -, mm from the scales, how much ember
    float ex = wf.r;
    scales = max(scales, 1.0 - smoothstep(-0.1, 0.12, wf.b));
    float bwd = max(ex - wf.b, 0.3);                                                  // the border's width there
    float ember = smoothstep(0.3, 0.5, ex) * (1.0 - smoothstep(0.5 + 0.25 * bwd, 0.5 + 0.55 * bwd, ex)) * smoothstep(0.25, 0.7, wf.a);
    vec2 ba = ${Ft(O.b)} - ${Ft(O.a)};
    float al = clamp(dot(mm - ${Ft(O.a)}, ba) / dot(ba, ba), 0.0, 1.0);
    float bw = ${Pt(O.w)} * (0.55 + 0.45 * smoothstep(0.0, 0.22, al)) * (1.0 - 0.8 * al * sqrt(al));
    float white = (1.0 - smoothstep(bw - 0.12, bw + 0.12, chSegD(mm, ${Ft(O.a)}, ${Ft(O.b)}))) * smoothstep(0.2, 0.4, ex);
    vec3 wing = mix(vec3(0.1, 0.082, 0.058), vec3(0.016, 0.012, 0.01), scales);        // smoky membrane; black velvet
    wing = mix(wing, mix(vec3(0.62, 0.21, 0.03), vec3(0.3, 0.05, 0.012), smoothstep(0.55, 1.05, ex)), ember);
    wing = mix(wing, vec3(0.03, 0.018, 0.012), smoothstep(0.42, 0.56, vn.r) * 0.85);  // veins
    wing = mix(wing, vec3(0.68, 0.64, 0.56), white);
    body = mix(body, wing, inWing * plate);
    wingLine = smoothstep(0.42, 0.56, vn.r) * inWing * plate;
    // lit through the cuticle: from the glass behind as much as from in front
    vec3 lit = body * (irr + hIrr(vWorld, -N) * 0.6) * 1.15;
    float Fc = 0.06 + 0.94 * pow(1.0 - NdV, 5.0);
    // (clear cuticle is glass: it mirrors the room, and where it turns away the day behind it comes round the edge)
    vec3 skin = lit * (1.0 - Fc) + env * Fc * 1.25 + hIrr(vWorld, -N) * vec3(0.5, 0.3, 0.12) * pow(1.0 - NdV, 2.5) * 0.9;
    skin = mix(skin, skin * 0.8 + irr * 0.12, fogAmt);
    // it clears from the wing cases outward
    float k = smoothstep(0.0, 1.0, clear * 1.5 - 0.5 * (1.0 - plate));
    col = mix(chrome, skin, k);
  }
  col = mix(col, vec3(0.012, 0.01, 0.008) + irr * 0.012, stem);

  if (husk > 0.0) {
    // empty: a shell of cuticle thinner than paper. What is seen of it is the day behind it, less what its thickness
    // takes: more in the sutures, along the veins the wing cases were moulded on, and wherever it turns away (the
    // light has further to go through it there, so its outline is amber). It is glass too, and has the room on it.
    vec3 thr = houseEnv(vWorld - N * 0.0006, -V, 0.1, 0.0);
    float pleat = 0.5 + 0.5 * sin(6.2832 * (am * 9.0 + s * 14.0));
    float thick = 0.34 + 1.5 * pow(crease, 3.0) + 1.0 * wingLine + 0.55 * nf.g + 0.3 * plate * pleat * pleat + 0.5 * gold;
    float path = thick / max(NdV, 0.2) * (back ? 1.7 : 1.0);
    vec3 tr = exp(-path * vec3(0.15, 0.34, 0.92));
    float Fh = 0.045 + 0.955 * pow(1.0 - NdV, 4.0);
    vec3 hk = thr * tr * 1.3 + irr * vec3(0.5, 0.4, 0.26) * 0.04 * thick + (env + uSun.rgb * 3.0 * pow(toSun, 90.0)) * Fh * (back ? 0.15 : 0.85);
    col = mix(col, hk, husk * (1.0 - stem));
  } else if (back) col = vec3(0.3, 0.24, 0.15) * irr;
  gl_FragColor = vec4(col, 1.0);
}`;function zt(t,n,r){let i=new Float32Array(43941),o=new Uint32Array(86400),s=0;for(let e=0;e<=150;e++)for(let t=0;t<=96;t++){let n=(e*97+t)*3,r=e/150;if(i[n]=5e-4+.999*(.5-.5*Math.cos(Math.PI*r)*.35+(r-.5)*.65),i[n+1]=t/96,e<150&&t<96){let n=e*97+t;o[s++]=n,o[s++]=n+1,o[s++]=n+96+1,o[s++]=n+1,o[s++]=n+96+2,o[s++]=n+96+1}}let c=t.track(new b);c.setAttribute(`position`,new C(i,3)),c.setIndex(new C(o,1));let l={...n,uCh:{value:new v(.2,0,0,0)},uCh2:{value:new v(0,0,0,0)},uCh3:{value:new v(0,0,0,0)},tVein:{value:r.atlas.veins},tShade:{value:r.atlas.shade},tWF:{value:null}},u=new p().makeBasis(ze,Be,Ve).scale(new E(Re,Re,Re)).setPosition(F),d=t.track(new e({uniforms:l,vertexShader:Lt,fragmentShader:Rt,side:2})),f=new a(c,d);return f.frustumCulled=!1,f.matrixAutoUpdate=!1,f.matrix.copy(u),f.matrixWorldNeedsUpdate=!0,{full:f,uniforms:l}}var K=e=>Number(e).toFixed(4),Bt=`
varying vec3 vWorld;
varying vec3 vN;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`,Vt=`
precision highp float;
varying vec3 vWorld;
varying vec3 vN;
${St}
uniform float uPadGlow;
uniform float uSweat;           // the cold of the night still on the steel: 1 … 0 by the time the sun is on it
uniform float uDull;            // the bar goes dull: 0 … 1 where the lens stands as world 01's will
void main(){
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vWorld);
  vec3 an = abs(N);
  vec2 tp = an.x > an.y && an.x > an.z ? vWorld.zy : (an.y > an.z ? vWorld.xz : vWorld.xy);
  vec4 n1 = texture2D(tHN, tp * 1.3 + 0.37);
  vec4 n2 = texture2D(tHN, tp * 9.0);
  vec4 n3 = texture2D(tHN, tp * 57.0);
  vec3 alb = hSteelAlb() * (0.6 + 0.8 * n1.g);
  float rough = 0.42 + 0.25 * n2.g;
  // rust blooms out of the joint with the bar and runs down from it
  float joint = smoothstep(0.12, 0.0, abs(vWorld.y - ${K(j)})) * smoothstep(0.1, 0.0, abs(vWorld.z - ${K(-1)}));
  float run = texture2D(tHN, vec2(tp.x * 11.0, tp.y * 1.1)).g;
  float bloom = smoothstep(0.66, 0.86, n1.r * 0.5 + n2.g * 0.3 + joint * 0.28 + run * 0.12);
  float chip = smoothstep(0.78, 0.9, n2.r * 0.6 + n3.g * 0.4);
  float rust = clamp(max(chip * 0.7, bloom), 0.0, 1.0);
  alb = mix(alb, mix(vec3(0.07, 0.03, 0.014), vec3(0.03, 0.016, 0.01), n3.g), rust);
  rough = mix(rough, 0.92, rust);
  N = normalize(N + (vec3(n3.r, n3.g, n3.a) - 0.5) * (0.07 + 0.5 * rust));
  vec3 E = hIrr(vWorld, N);
  // the sun, as the fogged pane beside it hands it on
  E += uSun.rgb * 0.5 * max(dot(N, H_SUN), 0.0);
  // …and before there is a sun, the moon through the roof
  E += uMoon.rgb * 0.3 * max(dot(N, H_MOON), 0.0);
  // (before dawn painted steel has no colour of its own: it is a shape, darker than the glass)
  vec3 col = alb * E * mix(vec3(1.0), vec3(0.3, 0.42, 0.62), uMoon.a);
  float NdV = max(dot(N, V), 0.0);
  vec3 R = reflect(-V, N);
  float F = 0.04 + 0.96 * pow(1.0 - NdV, 5.0);
  vec3 env = hGlowAt(vWorld + N * 0.003, R, 0.03 + rough * 0.5);
  float gl = (1.0 - rough * 0.75);
  // (gloss paint is never evenly glossy: it has run, and been wiped, in streaks down the steel)
  float streak = texture2D(tHN, vec2(tp.x * 34.0, tp.y * 1.3) + 0.11).g;
  // (the bar is this world's own: world 01 has none, so by the time the lens stands where world 01 will it has gone dull, a dark shape out of focus)
  float barDull = 1.0 - 0.88 * uDull * step(${K(j-5e-4)}, vWorld.y);
  col += mix(env, vec3(dot(env, vec3(0.3, 0.5, 0.2))), 0.45) * F * gl * gl * mix(0.42, 0.2 + 0.5 * streak, uSweat) * barDull;
  // (dry and in full day, the paint is a dull grey-green in the light the room gives back: as world 01 has it)
  col += uGlow[0] * 0.019 * (1.0 - uSweat) * (0.5 + n2.g) * (1.0 - rust);
  // cold steel sweats: beads of water, each a point of whatever light there is
  vec2 bq = tp / 0.0019;
  float bfw = length(fwidth(bq));
  if (bfw < 0.7 && uSweat > 0.0) {
    vec2 bi = floor(bq);
    vec3 bh = hash32(bi + 3.0);
    if (bh.z < 0.22 + 0.3 * n1.r) {
      float br = 0.14 + 0.24 * bh.x * bh.x;
      vec2 bd = (fract(bq) - (0.3 + 0.4 * bh.xy)) / br;
      float bl = dot(bd, bd);
      if (bl < 1.0) {
        vec3 skyL = uGlow[3] + uGlow[1] + uGlow[0] * 0.6 + uMoon.rgb * 0.08;
        float hl = smoothstep(0.3, 0.0, length(bd - vec2(-0.15, 0.4)));
        float fade = smoothstep(0.7, 0.3, bfw) * (1.0 - rust) * uSweat;
        col = mix(col, col * (0.55 + 0.5 * bl) + skyL * (0.9 * hl + 0.05 * smoothstep(0.4, 1.0, bl) * step(bd.y, 0.0)), fade);
      }
    }
  }
  // the arrises of the flange catch the pane behind them: a line of light down each edge
  float ez = 0.026 - abs(vWorld.z - ${K(-1)});
  float onFlange = step(0.5, an.x) * step(abs(vWorld.x - ${K(A)}), 0.0015);
  col += (uGlow[0] * 1.1 + uSun.rgb * 0.5 + uDawn.rgb * 0.6) * onFlange * exp(-max(ez, 0.0) / 0.0007) * (0.6 + 0.8 * n2.g) * uSweat;
  // the lower arris of the lip: beads of water, each holding the light
  float edge = smoothstep(${K(j+.0012)}, ${K(j+1e-4)}, vWorld.y) * step(${K(M.x1-5e-4)}, vWorld.x);
  float cellz = vWorld.z * 700.0;
  float bead = step(0.9, hash11(floor(cellz))) * smoothstep(0.5, 0.0, abs(fract(cellz) - 0.5));
  col += (uGlow[3] * 0.5 + uGlow[1] + uDawn.rgb * 2.0) * edge * (0.3 + 2.4 * bead) / (1.0 + 30.0 * dot(cameraPosition - vWorld, cameraPosition - vWorld));
  // the silk under the lip is the brightest thing here before the sun is up
  vec3 dp = vWorld - vec3(${K(P.x)}, ${K(P.y)}, ${K(P.z)});
  col += vec3(0.55, 0.5, 0.42) * uPadGlow * exp(-dot(dp, dp) / 0.00002) * (0.4 + 0.6 * max(-N.y, 0.0));
  gl_FragColor = vec4(max(col, 0.0), 1.0);
}`,Ht=`
attribute vec3 aTan;
attribute vec2 aSide;          // which edge of the ribbon (-1 | 1), a number of its own
uniform vec2 uSilkRes;
varying vec3 vWorld;
varying vec3 vT;
varying vec3 vE;               // across the ribbon in pixels, its half width in pixels, how much dimmer
varying float vSeed;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  vT = aTan;
  vSeed = aSide.y;
  vec4 c = projectionMatrix * viewMatrix * w;
  vec4 c2 = projectionMatrix * viewMatrix * vec4(w.xyz + aTan * 2e-4, 1.0);
  vec2 d = (c2.xy / c2.w - c.xy / c.w) * uSilkRes;
  d = normalize(d + vec2(1e-5, 0.0));
  float wpx = 0.000022 * projectionMatrix[1][1] / c.w * uSilkRes.y * 0.5;     // a filament is some 40 µm across
  float hw = max(wpx, 0.62);
  vE = vec3(aSide.x * (hw + 0.75), hw, wpx / hw);
  c.xy += vec2(-d.y, d.x) * aSide.x * (hw + 0.75) / uSilkRes * 2.0 * c.w;
  gl_Position = c;
}`,Ut=`
precision highp float;
varying vec3 vWorld;
varying vec3 vT;
varying vec3 vE;
varying float vSeed;
${St}
uniform float uPadGlow;
float fibre(vec3 T, vec3 L, vec3 V, float n){
  vec3 H = normalize(L + V);
  float th = dot(T, H);
  return pow(max(1.0 - th * th, 0.0), n);
}
void main(){
  float a = clamp(vE.y + 0.5 - abs(vE.x), 0.0, 1.0) * mix(vE.z, 1.0, 0.35);
  if (a < 0.02) discard;
  vec3 T = normalize(vT);
  vec3 V = normalize(cameraPosition - vWorld);
  // a fibre gives back what crosses it
  vec3 N = normalize(V - T * dot(V, T));
  vec3 E = hIrr(vWorld, N) * 0.55 + hIrr(vWorld, -N) * 0.45;
  vec3 col = vec3(0.86, 0.84, 0.78) * E * (0.75 + 0.5 * vSeed);
  // …and a line of light where it lies right for the pane behind, for the sun in it, for the moon in the roof
  col += (uGlow[0] * 1.6 + uSun.rgb * 1.3) * fibre(T, vec3(-1.0, 0.0, 0.0), V, 40.0);
  col += uSun.rgb * 2.4 * fibre(T, H_SUN, V, 120.0);
  col += (uMoon.rgb * 0.5 + uGlow[3] * 1.2) * fibre(T, H_MOON, V, 60.0);
  col += vec3(0.5, 0.47, 0.42) * uPadGlow * (0.5 + 0.7 * vSeed);
  gl_FragColor = vec4(col * a, a);
}`;function Wt(e,t){let n=.001,r=[];for(let t=0;t<34;t++){let i=(1.3+2.4*e())*n,a=e()*Math.PI,o=.5+.4*e(),s=P.y-(.015+.3*e()*e())*n,c=(e()-.5)*.7*n,l=(e()-.5)*.7*n,u=[];for(let e=0;e<=60;e++){let r=e/60*Math.PI*2,d=1+Math.sin(r)**2,f=i*Math.cos(r)/d,p=i*o*2*Math.sin(r)*Math.cos(r)/d;u.push([P.x+c+f*Math.cos(a)-p*Math.sin(a),s-.04*n*Math.sin(3*r+t),P.z+l+f*Math.sin(a)+p*Math.cos(a)])}r.push(u)}let i=P.y-t,a=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)};for(let t=0;t<22;t++){let o=e()*Math.PI*2,s=(.9+2.6*e())*n,c=(.07+.2*e())*n,l=(1.5+1.2*e())*(e()<.5?1:-.4),u=.26+.2*e(),d=[];for(let e=0;e<=48;e++){let n=e/48,r=(1-a(0,u,n))**2.4,f=c*(1+.25*Math.sin(n*19+t))+(s-c)*r,p=o+l*Math.PI*2*a(u*.5,1,n);d.push([P.x+f*Math.cos(p),P.y-i*n,P.z+f*Math.sin(p)])}r.push(d)}return r}function Gt(e,t){let n=[],i=[],a=[],o=[];for(let r of e){let e=t(),s=n.length/3;for(let t=0;t<r.length;t++){let c=r[Math.max(0,t-1)],l=r[Math.min(r.length-1,t+1)],u=Math.hypot(l[0]-c[0],l[1]-c[1],l[2]-c[2])||1;for(let o of[-1,1])n.push(r[t][0],r[t][1],r[t][2]),i.push((l[0]-c[0])/u,(l[1]-c[1])/u,(l[2]-c[2])/u),a.push(o,e);t+1<r.length&&o.push(s+2*t,s+2*t+1,s+2*t+2,s+2*t+1,s+2*t+3,s+2*t+2)}}let s=new b;return s.setAttribute(`position`,new r(n,3)),s.setAttribute(`aTan`,new r(i,3)),s.setAttribute(`aSide`,new r(a,2)),s.setIndex(o),s}var Kt=`
precision highp float;
varying vec3 vDir;
${St}
uniform float uBgBlur;
void main(){
  gl_FragColor = vec4(houseEnv(cameraPosition, normalize(vDir), uBgBlur, 1.0), 1.0);
}`;function qt(e){let t=[],n=[],i=[];new p,new E;for(let r of e){let e=t.length/3,a=r.attributes.position,o=r.attributes.normal;for(let e=0;e<a.count;e++)t.push(a.getX(e),a.getY(e),a.getZ(e)),n.push(o.getX(e),o.getY(e),o.getZ(e));for(let t=0;t<r.index.count;t++)i.push(r.index.getX(t)+e);r.dispose()}let a=new b;return a.setAttribute(`position`,new r(t,3)),a.setAttribute(`normal`,new r(n,3)),a.setIndex(i),a}var Jt=(e,t,n,r,i,a)=>new te(e,t,n).translate(r,i,a);function Yt(t,n,r){let i=new l,o=t.track(new b);o.setAttribute(`position`,new C(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));let s={...n,uInvVP:{value:new p},uBgBlur:{value:.02}},c=new a(o,t.track(new e({uniforms:s,vertexShader:`
          uniform mat4 uInvVP;
          varying vec3 vDir;
          void main(){
            vec4 w = uInvVP * vec4(position.xy, 1.0, 1.0);
            vDir = w.xyz / w.w - cameraPosition;
            gl_Position = vec4(position.xy, 1.0, 1.0);
          }`,fragmentShader:Kt,depthTest:!1,depthWrite:!1})));c.frustumCulled=!1;let u=t.createTarget({scale:.5}),d={tRoom:{value:u.texture},uInvRes:{value:new T(1,1)}},f=new a(o,t.track(new e({uniforms:d,vertexShader:`void main(){ gl_Position = vec4(position.xy, 1.0, 1.0); }`,fragmentShader:`
          precision highp float;
          uniform sampler2D tRoom;
          uniform vec2 uInvRes;
          void main(){ gl_FragColor = vec4(texture2D(tRoom, gl_FragCoord.xy * uInvRes).rgb, 1.0); }`,depthWrite:!1,depthFunc:3})));f.frustumCulled=!1,f.renderOrder=50,i.add(f);let m=ke-je,h=(ke+je)/2,_=17.8,v=-4.95,y=[Jt(.04,m,.012,-Te+.02,h,-1),Jt(.008,m,.052,-Te+.044,h,-1),Jt(N.x1-N.x0,N.h,_,(N.x0+N.x1)/2,j+N.h/2,v),Jt(M.x1-M.x0,M.t,_,(M.x0+M.x1)/2,j+M.t/2,v)];for(let e of[-.014,.014]){let t=new g(.0042,.0042,.003,6).rotateZ(Math.PI/2).translate(N.x1+.0015,j+.02,-1+e);y.push(t.index?t:t.toNonIndexed())}let x={...n,uPadGlow:{value:0},uSweat:{value:1},uDull:{value:0}},S=new a(t.track(qt(y)),t.track(new e({uniforms:x,vertexShader:Bt,fragmentShader:Vt})));S.frustumCulled=!1,i.add(S);let ee=F.y+Re*.5-6e-4,w=t.rng(41),te={...x,uSilkRes:{value:new T(1,1)}},ne=new a(t.track(Gt(Wt(w,ee),w)),t.track(new e({uniforms:te,vertexShader:Ht,fragmentShader:Ut,side:2,transparent:!0,blending:5,blendSrc:201,blendDst:205,blendEquation:100})));ne.frustumCulled=!1,ne.renderOrder=60,i.add(ne);let E=zt(t,n,r);i.add(E.full);let re=new p;return{scene:i,room:c,bgU:s,steelU:x,chrys:E,drawRoom(e,t,n,r){re.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),s.uInvVP.value.copy(re).invert(),e.setRenderTarget(u),e.render(c,t),d.uInvRes.value.set(1/n,1/r),te.uSilkRes.value.set(n,r)}}}function Xt(e){return{uniforms:e,common:`
${St}
uniform vec4 uBfKeyL;          // rgb: the sun; a: how much of it reaches the animal through the fog
#define BF_SUN_DIR H_SUN
#define BF_SUN_COL uBfKeyL.rgb
`,vertex:`
float bfSunVisV(vec3 P){ return uBfKeyL.a; }
`,fragment:`
vec3 bfAmb(vec3 P, vec3 N){
  vec3 a = hIrr(P, N);
  vec3 toLens = normalize(cameraPosition - P);
  a += (uGlow[3] + uGlow[4]) * 0.125 * (0.5 + 0.5 * dot(N, toLens));
  return a;
}
vec3 bfEnv(vec3 P, vec3 R, float soft){ return hGlowAt(P, R, 0.03 + soft * 0.3); }
vec3 bfEyeKey(){ return (uGlow[3] + uGlow[4]) * 1.6; }
vec4 bfFinish(vec3 col, float a, vec3 P){ return vec4(col, a); }
`}}var Zt=`
${fe}
varying vec3 vN;
varying vec3 vWorld;
varying vec3 vEdge;
varying vec4 vP;
void main(){
  vec3 b, tx, ty;
  bfWingFrame(b, tx, ty);
  vec4 wp = bfModel() * vec4(b, 1.0);
  vN = normalize(mat3(bfModel()) * cross(tx, ty));
  vWorld = wp.xyz;
  vEdge = aEdge;
  vP = vec4(position.xy, aWing);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`,Qt=`
precision highp float;
varying vec3 vN;
varying vec3 vWorld;
varying vec3 vEdge;
varying vec4 vP;
${St}
${ge}
uniform sampler2D tVein;
uniform vec4 uWet;             // how wet 0..1, how far the wings are pumped 0..1, time, how far the drying has gone 0..1
// The colour a film of this thickness (nm) lends: from the dry edge inward a thread of gold, then violet, then cyan,
// and paler turns of the two until it is too thick to have any. The kit's three (wingMaterial.js: bfFilmCol), deeper:
// this is water, and there is far more of it than of the wing's own film.
vec4 wetFilmCol(float nm){
  vec3 c = mix(vec3(0.6, 0.43, 1.0), vec3(0.27, 0.84, 1.0), 0.5 - 0.5 * cos(6.2831853 * (nm - 150.0) / 420.0));
  float g = exp(-(nm - 95.0) * (nm - 95.0) / 3600.0);
  c = mix(c, vec3(1.0, 0.76, 0.36), g * 0.85);
  return vec4(c, smoothstep(15.0, 95.0, nm) * exp(-max(nm - 330.0, 0.0) / 420.0));
}
// The film of fluid at this point of the wing: x = its thickness (nm; 0 = dry), y = how much it pools here 0..1,
// z = how much of the wing is filled here 0..1, w = how near a vein or the margin this is 0..1 (where the last of it sits)
vec4 wetFilm(out vec4 n1, out vec4 n2){
  vec2 q = vP.xy + vP.zw * 7.3;
  n1 = texture2D(tHN, q * 0.043 + uWet.z * 0.002);
  n2 = texture2D(tHN, q * 0.19 + 0.31);
  float span = vP.w > 0.5 ? 20.0 : 29.5;
  float along = vP.x / span;
  vec2 vf = texture2D(tVein, bfAtlasUV(vP.xy, vP.w)).rg;
  // (it is pumped from the base outward: what is not yet filled is soft, and clouded)
  float filled = smoothstep(-0.2, 0.25, uWet.y * 1.35 - along);
  // the film pools: in patches, along the veins, and against the margin
  float margin = smoothstep(1.6, 0.0, vEdge.x);
  float pool = smoothstep(0.38, 0.7, n1.r * 0.7 + n2.g * 0.3) + 0.5 * margin;
  // when each place dries: outward from the hinge, the open glass before the veins, the border last. Slow changes
  // only: the colours are sweeps across a wing, not a mottle
  vec4 n0 = texture2D(tHN, q * 0.011 + 0.17);
  float inBorder = 1.0 - smoothstep(0.0, 1.0, vEdge.x / max(vEdge.y, 0.2));
  float late = 0.6 * along + 0.2 * vf.g * vf.g + 0.34 * (n0.g - 0.5) + 0.07 * (n1.g - 0.5) + 0.1 * margin + 0.1 * inBorder;
  float gone = clamp((uWet.w * 1.95 - 0.16 - late) * 1.45, 0.0, 1.0);
  float nm = uWet.w > 0.001 ? 1500.0 * (1.0 - gone) * (1.0 - gone) : 4000.0;
  return vec4(nm, pool, filled, max(vf.g, margin));
}
`,$t=`
${Qt}
void main(){
  if (vEdge.x < 0.0 || uWet.w <= 0.001) discard;
  vec4 n1, n2;
  vec4 f = wetFilm(n1, n2);
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vWorld);
  float NdV = abs(dot(N, V));
  // (the path through the film is longer where the wing is turned away: the bands slide as it moves)
  vec4 c = wetFilmCol(f.x / sqrt(1.0 - (1.0 - NdV * NdV) / 1.77));
  float k = c.a * (0.62 + 0.2 * (1.0 - NdV)) * smoothstep(0.0, 0.4, vEdge.x);
  if (k < 0.004) discard;
  // (a little over white in the colour it favours: a film gives as well as takes)
  gl_FragColor = vec4(mix(vec3(1.0), c.rgb * 1.14, k), 1.0);
}`,en=`
${Qt}
void main(){
  if (vEdge.x < 0.0 || uWet.x <= 0.001) discard;
  vec4 n1, n2;
  vec4 f = wetFilm(n1, n2);
  float here = smoothstep(0.0, 260.0, f.x);                           // how much film is left here
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vWorld);
  if (dot(N, V) < 0.0) N = -N;
  float pool = f.y, filled = f.z;
  float wet = uWet.x * (0.6 + 0.4 * (1.0 - filled));
  float milk = clamp(wet * (0.04 + 0.2 * pool + 0.2 * (1.0 - filled)), 0.0, 0.5) * smoothstep(300.0, 1300.0, f.x) * (1.0 - 0.8 * filled * (1.0 - smoothstep(0.0, 1.0, vEdge.x / max(vEdge.y, 0.2))));
  // …and where it lies, the surface is its own: it gives back the room in pieces
  vec3 Np = normalize(N + (vec3(n2.r, n2.a, n1.g) - 0.5) * 0.7 * wet * here);
  float NdV = abs(dot(Np, V));
  vec3 R = reflect(-V, Np);
  float F = 0.03 + 0.97 * pow(1.0 - NdV, 4.0);
  vec3 env = hGlowAt(vWorld + N * 0.002, R, 0.05) * F * 1.2 + uSun.rgb * 4.0 * pow(max(dot(R, H_SUN), 0.0), 60.0);
  // (thin, what it mirrors is coloured)
  vec4 c = wetFilmCol(f.x / sqrt(1.0 - (1.0 - NdV * NdV) / 1.77));
  vec3 spec = env * mix(vec3(1.0), c.rgb * 2.2, c.a) * max(wet, 0.6 * c.a) * (0.3 + 0.7 * pool) * here;
  // Beads. What does not run off stays as drops strung along the veins and the margin, each a lens: toward the sun
  // every one of them holds it. They are the last of the water to go.
  float px = max(length(dFdx(vP.xy)), length(dFdy(vP.xy)));
  vec2 g = (vP.xy + vP.zw * 3.1) / 0.9;
  vec2 gi = floor(g);
  vec3 hb = hash32(gi + 7.0);
  float rad = 0.045 + 0.09 * hb.z * hb.z * 11.0;
  float bd = length((g - gi - 0.25 - 0.5 * hb.xy) * 0.9);
  float bead = smoothstep(rad + px, rad - px, bd) * step(hb.z, 0.3) * smoothstep(0.55, 0.85, f.w) * (rad / (rad + px));
  // (each has its own facet: they light one after another as the wing swings — most of them, most of the time, are
  //  only a small clear lens with a dark edge)
  vec3 toSun = normalize(H_SUN + (vec3(hb.xy, fract(hb.z * 7.3)) - 0.5) * 0.7);
  float lens = pow(max(dot(-V, toSun), 0.0), 14.0);
  float beadsLeft = uWet.x * filled * (1.0 - smoothstep(0.8, 0.97, uWet.w + 0.14 * (hb.x - 0.5)));
  float edge = smoothstep(0.35, 1.0, bd / rad);
  vec3 glint = (uSun.rgb * 11.0 * lens * (1.0 - edge) + hIrr(vWorld, -N) * 0.42 * (1.0 - edge)) * bead * beadsLeft;
  vec3 scatter = (hIrr(vWorld, -N) * 0.8 + hIrr(vWorld, N) * 0.3) * vec3(0.98, 0.9, 0.76);
  gl_FragColor = vec4(scatter * milk + spec + glint, max(milk, (0.25 + 0.5 * edge) * bead * beadsLeft));
}`,q=(e,t,n)=>new E(e,t,n),tn=(e,t)=>{let n=e.clone().normalize(),r=t.clone().addScaledVector(n,-t.dot(n)).normalize(),i=new E().crossVectors(n,r);return new o().setFromRotationMatrix(new p().makeBasis(i,n,r))},nn=He,rn=tn(q(0,-1,0),q(0,0,1)),an=tn(q(0,-.8,-.6),q(0,-.6,.8)),on=tn(q(0,Math.sin(nn),-Math.cos(nn)),q(0,-Math.cos(nn),-Math.sin(nn))),sn=new E,cn=new E,ln=new E;Ie(0,0,sn,cn,ln);var un=tn(cn,ln),dn=(e,t)=>(Se(q(-Math.sin(e),0,-Math.cos(e)),t,0,sn,cn,ln),tn(cn,ln)),fn=[[0,on],[.16,dn(.3,.8)],[.5,dn(.55,.95)],[.74,dn(.75,1.15)],[1,un]],pn=me.map((e,t)=>{let n=q(1,0,0).applyQuaternion(on),r=q(0,1,0).applyQuaternion(on),i=q(0,0,1).applyQuaternion(on),a=Ue[t];return I.clone().addScaledVector(n,(e[0]+a[0])*Ae).addScaledVector(r,(e[1]+a[1])*Ae).addScaledVector(i,(e[2]+a[2])*Ae)}),mn=new E,hn=new o,gn=new o,_n=new p,vn={fore:0,hind:0},yn=q(1,0,0),bn=e=>{let t=Math.sin(e*91.7+13.1)*43758.5453;return t-Math.floor(t)},xn=e=>e*e*(3-2*e);function Sn(e,t,n){he(e,.1,vn),n.fore=vn.fore,n.hind=vn.hind,n.breath=.6+.4*Math.sin(e*1.9),n.yaw=.04*Math.sin(e*.23)*t;for(let r=0;r<2;r++){let i=e/2.3+r*.41,a=i-Math.floor(i),o=Math.exp(-(((a-.3)/.04)**2))*(bn(Math.floor(i)+r*7)-.3)*.5*t+.03*Math.sin(e*1.1+r*2)+(r===0?.13:-.1);r===0?n.tw0=o:n.tw1=o}return n}var Cn={fore:0,hind:0,breath:0,tw0:0,tw1:0,yaw:0},wn={fore:0,hind:0,breath:0,tw0:0,tw1:0,yaw:0},Tn=class{constructor(n,r,i){this.U=i;let o=Xt(i),s=r.buildWings({spokes:96,rings:14});this.gw=r.glasswing({light:o,scene:!0,wings:s,uniforms:{uBfRes:i.uBfRes,tBfScene:i.tBfScene,uBfLens:i.uBfLens}}),this.scene=new l,this.scene.add(this.gw.group),this.wetU={...i,...de(this.gw.pose),uWet:{value:new v(0,0,0,0)},tVein:{value:r.atlas.veins}};let c={uniforms:this.wetU,vertexShader:Zt,side:2,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-2,blending:5,blendEquation:100},u=n.track(new e({...c,fragmentShader:$t,blendSrc:208,blendDst:200,blendSrcAlpha:200,blendDstAlpha:201})),d=n.track(new e({...c,fragmentShader:en,blendSrc:201,blendDst:205}));this.wet=new t,this.wet.matrixAutoUpdate=!1,this.tint=[];for(let e of[0,1])for(let t of[s[e].geometry,r.mirror(s[e],e)]){let e=new a(t,u);e.renderOrder=39,this.tint.push(e);let n=new a(t,d);n.renderOrder=40,this.wet.add(e,n)}for(let e of this.wet.children)e.frustumCulled=!1;this.scene.add(this.wet),this.position=I.clone(),this.R=new E,this.F=new E,this.Up=new E,this.feet=new _e,this.visible=!1,this.steps=0,this.beat={fore:1,hind:1,flex:0,twist:0,lift:0,pitch:0,beating:0,index:-1,phase:0},this._beat=-1,this.tRest=0,this.tOut=0,this._tap=-1,this.reduced=typeof window<`u`&&window.matchMedia?window.matchMedia(`(prefers-reduced-motion: reduce)`).matches:!1}show(e,t=null){let n=this.gw;n.group.visible=e&&t!==`wet`,this.wet.visible=e&&(!t||t===`wet`);for(let e of n.group.children)e.visible=!t||(n.wings.includes(e)||n.pre&&n.pre.includes(e)?t===`wings`:t===`body`);for(let e of this.wet.children)e.visible=!0}place(e,t){at(e,this.position);let n=L(Ye,e),r=L(Qe,e);if(r>0){let e=0;for(;e<fn.length-2&&r>fn[e+1][0];)e++;let n=xn(Math.min(1,Math.max(0,(r-fn[e][0])/(fn[e+1][0]-fn[e][0]))));return t.copy(fn[e][1]).slerp(fn[e+1][1],n)}return n<.55?t.copy(rn).slerp(an,xn(n/.55)):t.copy(an).slerp(on,xn((n-.55)/.45))}update(e,t,n){let{progress:r,time:i,dt:a,size:o}=e,s=this.gw,c=L(Ye,r);if(this.visible=c>.1,s.group.visible=this.visible,this.wet.visible=!1,!this.visible)return;let l=this.reduced?.3:1,u=L(Xe,r),d=L(Qe,r),f=y(.8,1,d);this.tRest=d>=1&&a>0?this.tRest+a:d>=1?this.tRest:0;let p=d>=1&&e.presence<1;this.tOut=p?this.tOut+a:0;let m=Sn(this.tRest,l,Cn);if(p){let t=Sn(this.tOut,l,wn),n=y(0,.3,1-e.presence);for(let e in m)m[e]+=(t[e]-m[e])*n}let h=y(.03,.13,d)*(1-y(.74,.9,d)),g=ve(i,this.beat),_=this.reduced?.45:1;this.place(r,hn);let v=y(.8,1,c)*(1-y(0,.12,d));if(v>0){let e=(.035*Math.sin(i*.9)+.02*Math.sin(i*2.3+1))*v*l;gn.setFromAxisAngle(ln.set(1,0,0),e),hn.premultiply(gn)}f>0&&hn.premultiply(gn.setFromAxisAngle(yn,m.yaw*f)),h>0&&(this.position.y+=g.lift*h*l*.7,hn.multiply(gn.setFromAxisAngle(yn,g.pitch*h*l)),hn.multiply(gn.setFromAxisAngle(ln.set(0,1,0),(.09*Math.sin(i*1.3+.4)+.05*Math.sin(i*2.9))*h*l))),this.R.set(1,0,0).applyQuaternion(hn),this.F.set(0,1,0).applyQuaternion(hn),this.Up.set(0,0,1).applyQuaternion(hn);let b=Ne*(.45+.55*y(.1,.95,c));s.place(this.position,this.R,this.F,this.Up,b);let x=s.pose;be(x,u,i*l);let S=1-y(.3,.9,c);if(x.wings.x+=.04*S,x.shape.y=Math.max(x.shape.y,.8*S),x.limbs.x=.85*(1-y(.35,.8,c)),x.limbs.y+=(-.16-x.limbs.y)*v,x.limbs.w=Math.min(1,x.limbs.w+.5*(1-y(.5,1,u))),h>0){let e=.6,t=e+(g.fore-e)*_,n=.5+(g.hind-e+.1)*_;x.wings.set(x.wings.x+(t-x.wings.x)*h,x.wings.y+(n-x.wings.y)*h,g.twist*_*h,x.wings.w*(1-h)+g.flex*_*pe*h),x.limbs.x=Math.max(x.limbs.x,y(.1,.65,h)),x.limbs.y+=(.04-.4*g.pitch-x.limbs.y)*h,x.limbs.z+=(.22-x.limbs.z)*h,g.index!==this._beat&&g.index>=0&&a>0&&this.steps++,this._beat=g.index}f>0&&(x.wings.set(x.wings.x+(m.fore-x.wings.x)*f,x.wings.y+(m.hind-x.wings.y)*f,x.wings.z*(1-f),x.wings.w*(1-f)),x.limbs.set(x.limbs.x*(1-f),x.limbs.y+(.1-x.limbs.y)*f,x.limbs.z*(1-f),x.limbs.w+(m.breath-x.limbs.w)*f),x.twitch.x+=(m.tw0-x.twitch.x)*f,x.twitch.y+=(m.tw1-x.twitch.y)*f);let ee=y(.55,.95,c)*(1-y(0,.05,d));if(c>=1&&d>.9){if(d>=1){let e=Math.floor(i/1.7);e!==this._tap&&bn(e*3.1)<.22*l&&this.feet.tap(e*3%4),this._tap=e}this.feet.update(x,s.group.matrix,a,d<1?2.4:1)}else{this.feet.reset();for(let e=0;e<4;e++)x.feet[e].set(0,0,0)}if(ee>0){_n.copy(s.group.matrix).invert();for(let e=0;e<4;e++){mn.copy(pn[e]).applyMatrix4(_n),mn.set(mn.x-me[e][0],mn.y-me[e][1],mn.z-me[e][2]);let t=mn.length();t>4.2&&mn.multiplyScalar(4.2/t),x.feet[e].lerp(mn,ee)}}s.setSize(o.width,o.height),s.sort(t,n);let C=y(.3,.8,c)*(1-y(.7,.99,u)),w=L(Ze,r);if(this.wet.visible=C>.002||w>0&&w<1,this.wet.visible){this.wet.matrix.copy(s.group.matrix),this.wet.matrixWorldNeedsUpdate=!0,this.wetU.uWet.value.set(C,x.shape.x,i,w);for(let e of this.tint)e.visible=w>0&&w<1}}};function En(e,t){let n=new Float32Array(t*t);for(let t=0;t<n.length;t++)n[t]=e();return n}var Dn=e=>e*e*e*(e*(e*6-15)+10);function On(e,t,n,r,i){let a=En(e,n),o=n/t;for(let e=0;e<t;e++){let s=e*o,c=Math.floor(s),l=Dn(s-c),u=c%n*n,d=(c+1)%n*n;for(let s=0;s<t;s++){let c=s*o,f=Math.floor(c),p=Dn(c-f),m=f%n,h=(f+1)%n,g=a[u+m]+(a[u+h]-a[u+m])*p,_=a[d+m]+(a[d+h]-a[d+m])*p;r[e*t+s]+=(g+(_-g)*l)*i}}}function kn(e,t,n){let r=new Float32Array(t*t),i=.5,a=0;for(let o of n)On(e,t,o,r,i),a+=i,i*=.5;let o=1e9,s=-1e9;for(let e=0;e<r.length;e++)r[e]/=a,o=Math.min(o,r[e]),s=Math.max(s,r[e]);for(let e=0;e<r.length;e++)r[e]=(r[e]-o)/(s-o);return r}function An(e,t=256){let n=kn(e,t,[4,8,16,32,64]),r=kn(e,t,[5,10,20,40,80]),i=kn(e,t,[32,64,128]),a=kn(e,t,[3,6]),o=new Uint8Array(t*t*4);for(let e=0;e<t*t;e++)o[e*4]=Math.round(n[e]*255),o[e*4+1]=Math.round(r[e]*255),o[e*4+2]=Math.round(i[e]*255),o[e*4+3]=Math.round(a[e]*255);let c=new d(o,t,t,m,S);return c.wrapS=c.wrapT=h,c.minFilter=u,c.magFilter=s,c.generateMipmaps=!0,c.needsUpdate=!0,c}var jn=`
#define NS 48
#define NRING 4
uniform vec4 uSph[NS];        // xyz centre, w radius (inactive slots have a very negative radius)
uniform float uSphK[NS];      // blend width
uniform int uSphCount;        // slots in use
uniform vec4 uBound;          // one sphere around everything the form currently is (kernels included)
uniform vec3 uCoreC;          // core centre
uniform mat3 uCoreRot;        // world → core space
uniform vec3 uCoreAxis;       // the ring axis in world space (row 1 of uCoreRot)
uniform vec4 uCoreP;          // R (ring radius), a (strand offset), r (tube radius), k (blend width)
uniform vec4 uCoreB;          // kernel-support radius, strand blend, tight radius, blend inflation
uniform float uCoreSlab;      // half thickness of the core along its axis
uniform vec4 uRing[NRING];    // ring origin (world), w = current front radius
uniform vec4 uRingP[NRING];   // amplitude, 1/width², wavenumber, -
uniform vec4 uWob;            // amplitude, frequency, time, max total displacement
`,Mn=`
#ifndef MAXL
#define MAXL 14
#endif
int gN;
int gI[MAXL];
bool gCore;

// cos/sin of 1.5·φ from the direction (cos φ, sin φ), without atan. The half angle has a sign ambiguity across
// φ = ±π that turns the cross-section by π — which swaps the knot's two strands, so the field does not notice.
vec2 cs15(vec2 e){
  float ch = sqrt(max(0.5 + 0.5 * e.x, 0.0));
  float sh = sqrt(max(0.5 - 0.5 * e.x, 0.0)) * (e.y < 0.0 ? -1.0 : 1.0);
  return vec2(e.x * ch - e.y * sh, e.y * ch + e.x * sh);
}

// Sphere → torus → trefoil in one function. q is in core space, y is the ring axis.
// The two strands of the knot are fused with a cubic (C2) smooth minimum.
float sdCore(vec3 q){
  float R = uCoreP.x, a = uCoreP.y, r = uCoreP.z;
  float rho = length(q.xz);
  vec2 c = vec2(rho - R, q.y);
  float fat = length(c) - (a + r);           // exact bound: the knot lives inside this torus
  if (a < 1e-4 || fat > 6.0 * uCoreP.w + 0.01) return fat;   // (beyond the blend kernel the cheap bound is all anyone needs)
  vec2 e = cs15(q.xz / max(rho, 1e-5));
  vec2 w = vec2(e.x * c.x + e.y * c.y, e.x * c.y - e.y * c.x);
  float d1 = length(w - vec2(a, 0.0)) - r;
  float d2 = length(w + vec2(a, 0.0)) - r;
  float ks = uCoreB.y;
  float h = max(ks - abs(d1 - d2), 0.0) / ks;
  float d = min(d1, d2) - h * h * h * ks * (1.0 / 6.0);
  // the twist stretches distances by this much; undo it so sphere tracing stays honest
  float tw = 1.5 * a / max(rho, 0.03);
  return max(fat, d * inversesqrt(1.0 + tw * tw));
}

// The same, with its gradient in world space (valid near the surface, which is the only place it is asked for).
float sdCoreG(vec3 pw, out vec3 grad){
  vec3 q = uCoreRot * (pw - uCoreC);
  float R = uCoreP.x, a = uCoreP.y, r = uCoreP.z;
  float rho = max(length(q.xz), 1e-5);
  vec2 rad = q.xz / rho;
  vec2 c = vec2(rho - R, q.y);
  vec3 gl;
  float d;
  if (a < 1e-4) {
    float lc = max(length(c), 1e-6);
    d = lc - r;
    vec2 u = c / lc;
    gl = vec3(u.x * rad.x, u.y, u.x * rad.y);
  } else {
    vec2 e = cs15(rad);
    float cs = e.x, sn = e.y;
    vec2 w = vec2(cs * c.x + sn * c.y, cs * c.y - sn * c.x);
    vec2 w1 = w - vec2(a, 0.0), w2 = w + vec2(a, 0.0);
    float l1 = max(length(w1), 1e-6), l2 = max(length(w2), 1e-6);
    float d1 = l1 - r, d2 = l2 - r;
    float ks = uCoreB.y;
    float h = max(ks - abs(d1 - d2), 0.0) / ks;
    d = min(d1, d2) - h * h * h * ks * (1.0 / 6.0);
    // d/d(d1), d/d(d2) of the cubic smooth min
    float m = 0.5 * h * h;
    float m1 = d1 < d2 ? 1.0 - m : m;
    vec2 u = (w1 / l1) * m1 + (w2 / l2) * (1.0 - m1);
    vec2 dc = vec2(cs * u.x - sn * u.y, sn * u.x + cs * u.y);
    float da = dot(u, vec2(w.y, -w.x)) * 1.5 / rho;
    gl = vec3(dc.x * rad.x - da * rad.y, dc.y, dc.x * rad.y + da * rad.x);
    float tw = 1.5 * a / max(rho, 0.03);
    float corr = inversesqrt(1.0 + tw * tw);
    d *= corr; gl *= corr;
  }
  grad = gl * uCoreRot;
  return d;
}

// Slow undulation of the whole surface + the rings that travel away from a touch. Only its slope is ever asked for
// (it goes into the normal: mapG), so the undulation is four plane waves and costs four cosines.
void surfDispG(vec3 p, out vec3 g){
  g = vec3(0.0);
  if (uWob.x > 0.0) {
    vec3 q = (p - uCoreC) * uWob.y;
    float t = uWob.z;
    g = uWob.x * uWob.y * (
        vec3(0.93, 0.31, 0.2) * cos(dot(q, vec3(0.93, 0.31, 0.2)) + t * 0.61)
      + vec3(-0.28, 1.05, 0.42) * cos(dot(q, vec3(-0.28, 1.05, 0.42)) - t * 0.47 + 1.3)
      + vec3(0.35, -0.44, 0.98) * cos(dot(q, vec3(0.35, -0.44, 0.98)) + t * 0.53 + 2.1)
      + vec3(-1.5, 0.9, -1.3) * 0.34 * cos(dot(q, vec3(-1.5, 0.9, -1.3)) - t * 0.83 + 4.0));
  }
  for (int i = 0; i < NRING; i++) {
    vec4 rp = uRingP[i];
    if (rp.x > 0.0) {
      vec3 v = p - uRing[i].xyz;
      float l = max(length(v), 1e-5);
      float x = l - uRing[i].w;
      float en = rp.x * exp(-x * x * rp.y);
      g += (v / l) * (en * (-2.0 * x * rp.y * cos(x * rp.z) - rp.z * sin(x * rp.z)));
    }
  }
}

float map(vec3 p){
  float d = 1e9;
  if (gN == 0) {
    if (gCore) d = sdCore(uCoreRot * (p - uCoreC));
  } else {
    float f = 0.0, g = 0.0;
    if (gCore) {
      d = sdCore(uCoreRot * (p - uCoreC));
      float k = uCoreP.w;
      float x = max(0.0, 1.0 - d / (6.0 * k));
      float e = x * x * x; e *= e;
      f = e; g = e / k;
    }
    for (int j = 0; j < gN; j++) {
      int i = gI[j];
      vec4 s = uSph[i];
      float k = uSphK[i];
      float di = length(p - s.xyz) - s.w;
      float x = max(0.0, 1.0 - di / (6.0 * k));
      float e = x * x * x; e *= e;
      f += e; g += e / k; d = min(d, di);
    }
    if (f > 1e-6) d = min(d, -log(f) * f / g);
  }
  return d;
}

// Distance, unit normal and a curvature estimate (1 / local radius) in one evaluation. Call it AT a hit.
float mapG(vec3 p, out vec3 n, out float curv){
  vec3 g = vec3(0.0, 1.0, 0.0);
  float d = 1e9;
  curv = 1.0 / max(uCoreP.z, 0.02);
  if (gN == 0) {
    if (gCore) d = sdCoreG(p, g);
  } else {
    float f = 0.0, gs = 0.0, cv = 0.0;
    vec3 ga = vec3(0.0);
    if (gCore) {
      vec3 gc;
      d = sdCoreG(p, gc);
      float k = uCoreP.w;
      float x = max(0.0, 1.0 - d / (6.0 * k));
      float x2 = x * x, x5 = x2 * x2 * x, e = x5 * x;
      f = e; gs = e / k; ga = gc * (x5 / k); cv = e * curv;
    }
    for (int j = 0; j < gN; j++) {
      int i = gI[j];
      vec4 s = uSph[i];
      float k = uSphK[i];
      vec3 v = p - s.xyz;
      float l = max(length(v), 1e-6);
      float di = l - s.w;
      float x = max(0.0, 1.0 - di / (6.0 * k));
      float x2 = x * x, x5 = x2 * x2 * x, e = x5 * x;
      f += e; gs += e / k; ga += (v / l) * (x5 / k); cv += e / max(s.w, 0.03);
      d = min(d, di);
    }
    if (f > 1e-6) { d = min(d, -log(f) * f / gs); g = ga / gs; curv = cv / f; }
  }
  // (the ripples are in the normal only: a mirror shows a slope long before it shows a height, and the walk to the
  //  surface stays free of them)
  vec3 gd;
  surfDispG(p, gd);
  n = normalize(g - gd);
  return d;
}

// Which primitives can this ray touch? A primitive joins the list when the ray enters the full support of its
// blend kernel (so the field is exact), but the interval worth marching only spans the much tighter shells in
// which a surface can actually exist. leaving = the ray starts on the form: a convex primitive it is moving away
// from cannot be hit again, which lets most reflection rays skip the march entirely.
// Returns [near, far]; near > far → nothing to hit.
vec2 cull(vec3 ro, vec3 rd, bool leaving){
  gN = 0; gCore = false;
  vec3 ob = uBound.xyz - ro;
  float bb = dot(ob, rd), ob2 = dot(ob, ob), rb2 = uBound.w * uBound.w;
  if (ob2 - bb * bb > rb2 || (bb < 0.0 && ob2 > rb2)) return vec2(1.0, 0.0);

  float t0 = 1e9, t1 = -1e9;
  vec3 oc = uCoreC - ro;
  float cb = dot(oc, rd), co2 = dot(oc, oc);
  float cl2 = co2 - cb * cb;
  float rw = uCoreB.x;
  if (uCoreP.z > 0.0 && cl2 < rw * rw && cb + sqrt(rw * rw - cl2) > 0.0) gCore = true;

  float grow = leaving ? 2.0 : 2.6;
  for (int i = 0; i < uSphCount; i++) {
    vec4 s = uSph[i];
    float k = uSphK[i];
    float rs = s.w + 6.0 * k + uWob.w;
    if (rs <= 0.0) continue;
    vec3 os = s.xyz - ro;
    float b = dot(os, rd), o2 = dot(os, os);
    float l2 = o2 - b * b;
    if (l2 < rs * rs && gN < MAXL && b + sqrt(rs * rs - l2) > 0.0) {
      gI[gN] = i; gN++;
      float rt = s.w + grow * k + uWob.w;
      float h2 = rt * rt - l2;
      if (h2 > 0.0) {
        float q = sqrt(h2);
        if (b + q > 0.0 && !(leaving && b < 0.0 && o2 < rt * rt)) { t0 = min(t0, b - q); t1 = max(t1, b + q); }
      }
    }
  }
  if (gCore) {
    float infl = gN > 0 ? uCoreB.w : 0.0;
    float rt = uCoreB.z + infl;
    float h2 = rt * rt - cl2;
    if (h2 > 0.0) {
      float q = sqrt(h2);
      float a0 = cb - q, a1 = cb + q;
      bool ball = uCoreP.x <= 0.0;
      if (!ball) {
        // a ring or a knot is flat: clip the interval to the slab it lives in
        float oy = -dot(uCoreAxis, oc), dy = dot(uCoreAxis, rd), hy = uCoreSlab + infl;
        if (abs(dy) > 1e-4) {
          float ta = (-hy - oy) / dy, tb = (hy - oy) / dy;
          a0 = max(a0, min(ta, tb)); a1 = min(a1, max(ta, tb));
        } else if (abs(oy) > hy) a1 = -1.0;
      }
      if (a1 > max(a0, 0.0) && !(leaving && ball && cb < 0.0 && co2 < rt * rt)) { t0 = min(t0, a0); t1 = max(t1, a1); }
    }
  }
  return vec2(max(t0, 0.0), t1);
}

// Sphere tracing over [tt.x, tt.y]. Returns t at first contact, or -1. The caller snaps the hit onto the
// surface along the analytic normal, which is what keeps a mirror free of stepping bands.
float gNear, gNearT;   // the closest the last march came to the surface, as an angle seen from the ray's origin, and where
float gEdge, gEdgeT;   // …and the closest it passed by something on its way to what it hit: the outline of a nearer limb
float march(vec3 ro, vec3 rd, vec2 tt, int steps, float minStep, float hitK){
  float t = tt.x;
  float d = 1e9, dp = 1e9, tp = t;
  gNear = 1e9; gNearT = t; gEdge = 1e9; gEdgeT = t;
  for (int i = 0; i < steps; i++) {
    d = map(ro + rd * t);
    if (d < hitK * max(t, 0.3)) return t;
    float q = d / max(t, 1e-3);
    if (q < gNear) { gNear = q; gNearT = t; }
    if (d > dp) { float qp = dp / max(tp, 1e-3); if (qp < gEdge) { gEdge = qp; gEdgeT = tp; } }
    dp = d; tp = t;
    t += max(d * (d > 0.035 ? FAR_SCALE : NEAR_SCALE), minStep);
    if (t > tt.y) return -1.0;
  }
  return d < 0.006 ? t : -1.0;     // ran out of steps right at the surface
}

// A cone instead of a ray: k = its half angle. Returns how far the whole cone is clear of the form (so any ray inside
// it may start there), or 1e9 when it never touches it.
float marchCone(vec3 ro, vec3 rd, vec2 tt, int steps, float k){
  float t = tt.x;
  for (int i = 0; i < steps; i++) {
    float d = map(ro + rd * t) - k * t;
    if (d < 0.002) return t;
    t += d * (d > 0.035 ? 0.9 : NEAR_SCALE);
    if (t > tt.y) return 1e9;
  }
  return t;
}
`;function Nn(){return{uShWarm:{value:new E(2.4,1.6,.8)},uShCool:{value:new E(.2,.3,.36)},tShN:{value:null},tWF:{value:null}}}var Pn=`
#ifndef MR_SHELL
#define MR_SHELL
uniform vec3 uShWarm, uShCool;
uniform sampler2D tShN, tWF;
${kt}
const vec3 SH_C = vec3(0.0, 0.5, 0.0);
const vec3 SH_R = vec3(3.9, 5.6, 3.9);
const vec3 SH_SUN = vec3(0.4965, 0.1192, -0.8598);     // the low sun, in the chrysalis's own axes
const vec3 SH_SKY = vec3(-0.3363, 0.7206, 0.6063);
vec3 shellEnv(vec3 ro, vec3 rd, float blur){
  blur = clamp(blur, 0.0, 0.5);
  vec3 o = (ro - SH_C) / SH_R, d = rd / SH_R;
  float a = dot(d, d), b = dot(o, d), c = dot(o, o) - 1.0;
  float t = (-b + sqrt(max(b * b - a * c, 0.0))) / a;
  vec3 Q = ro + rd * t;
  vec3 n = normalize((Q - SH_C) / (SH_R * SH_R));
  float w = max(blur * t, 0.003);
  float s = 0.5 - (Q.y - SH_C.y) / (2.0 * SH_R.y);                // 0 the top … 1 the bottom
  float ang = atan(Q.z, Q.x);
  float am = ang + 1.5708;                                         // round from the front, where the wing cases meet
  am = am > 3.14159 ? am - 6.28318 : am;
  float aa = abs(am);

  // ---- the day outside, as thin cuticle lets it through
  float sun = dot(n, SH_SUN), sp = max(sun, 0.0);
  float sig = 0.003 + 0.03 * w * w;
  float hot = 9.0 * exp(-(1.0 - sun) / sig) * (0.003 / sig) + 1.15 * exp(-(1.0 - sun) / (0.035 + sig));
  float sp2 = sp * sp;
  vec3 warm = uShWarm * (0.008 + 0.035 * sp + 0.4 * sp2 * sp2 * sp2 * sp2 + hot);
  float sk = max(dot(n, SH_SKY), 0.0);
  float sk2 = sk * sk;
  vec3 cool = uShCool * (0.09 + 1.5 * sk2 + 3.2 * sk2 * sk2 * sk2);

  // ---- the wall: how much of that it passes
  vec2 uv = vec2(ang * 0.62, s * 3.6);
  vec4 n1 = textureLod(tShN, uv * 0.21, log2(max(w * 14.0, 1.0)));
  float tr = 0.6 + 0.8 * n1.r;
  // rings of the abdomen: thin in the middle of a segment, a dark suture between two
  float fw = w * 0.8;
  float fr = abs(fract(s * 9.0 + 0.05 * sin(ang * 3.0) + 0.03 * n1.g) - 0.5);
  float seg = (0.66 + 0.34 * cos(6.28318 * fr)) * (1.0 - 0.28 * smoothstep(0.36 - fw, 0.5, fr) * (0.14 / (0.14 + fw)));
  float rib = smoothstep(0.42, 0.3, s) * smoothstep(0.0, 0.06, s);
  tr *= mix(1.0, mix(seg, 0.62, smoothstep(0.12, 0.5, fw)) * 1.3, rib);
  // the wing cases: the venation is in the shell already. Their roots are low, by the thorax; they reach up the front
  vec2 mm = vec2((0.84 - s) * 62.0, aa * 16.0 - 10.3);
  float inW = 0.0;
  if (mm.x > -1.4 && mm.x < 30.4 && mm.y > -8.9 && mm.y < 4.9) {
    vec2 f = textureLod(tWF, wfUV(mm, 0.0), 0.0).rg;
    float pw = w * 4.5;                                            // the footprint, in millimetres of wing
    inW = smoothstep(-0.2 - pw, 0.2 + pw, f.r);
    float vein = smoothstep(0.16 + pw, -0.1 - 0.3 * pw, f.g) * (0.6 / (0.6 + pw));
    float band = smoothstep(1.1 + pw, 0.0, f.r) * (1.0 / (1.0 + pw));
    tr *= mix(1.0, (1.75 - 1.5 * vein) * (1.0 - 0.6 * band), inW);
  }
  tr *= 0.62 + 0.38 * inW;
  vec3 col = (warm + cool) * tr;
  // air tubes: two trunks down each flank, and a twig off them into every segment. Silver, as air under cuticle is
  float sgx = s * 9.0 + 0.3;
  float tk = min(abs(aa - 1.5 - 0.05 * sin(s * 17.0)), abs(aa - 2.25 - 0.07 * sin(s * 12.0 + 1.0))) * 3.6;
  float tw = 0.026;
  float fade = smoothstep(0.08, 0.02, w) * smoothstep(0.03, 0.12, s) * smoothstep(0.97, 0.8, s);
  float tube = smoothstep(tw + w, tw * 0.3, tk) * (tw / (tw + 2.0 * w));
  float twl = (aa - 1.5) * 3.6;                                    // along a twig, from the first trunk forward
  float twig = smoothstep(0.012 + w, 0.003, abs(fract(sgx) - 0.5 - 0.12 * twl * twl) * 1.24) * smoothstep(-1.5, -0.2, twl) * step(twl, 0.0) * (0.012 / (0.012 + 2.0 * w));
  tube = max(tube, twig) * fade;
  col = col * (1.0 - 0.3 * tube) + (uShCool * 1.5 + uShWarm * (0.1 + 0.5 * sp2)) * 0.5 * tube;
  // what is underneath gives nothing, and the stalk end is black
  col *= (0.28 + 0.72 * smoothstep(1.02, 0.55, s)) * (0.35 + 0.65 * smoothstep(0.0, 0.09, s));
  // the fluid between is not quite clear
  vec3 fluid = uShWarm * 0.02 + uShCool * 0.03;
  return mix(fluid, col, exp(-t * 0.045));
}
#endif
`,Fn=[{steps:30,maxl:12},{steps:36,maxl:16},{steps:44,maxl:20}],In=e=>`
precision highp float;
precision highp int;
varying vec2 vUv;
#define MAXL ${e.maxl}
#define FAR_SCALE 0.97
#define NEAR_SCALE 0.78
uniform vec3 uCamPos;
uniform mat3 uCamRot;          // camera → world
uniform vec2 uTan;             // tan(fov/2) * (aspect, 1)
uniform float uCone;           // the cone's half angle
${jn}
${Mn}
void main(){
  vec3 rd = uCamRot * normalize(vec3((vUv * 2.0 - 1.0) * uTan, -1.0));
  float t = 1e9;
  vec2 tt = cull(uCamPos, rd, false);
  if (tt.x < tt.y) t = marchCone(uCamPos, rd, tt, ${e.steps}, uCone);
  gl_FragColor = vec4(t, 0.0, 0.0, 1.0);
}
`;function Ln(e,t){let r=Fn[e]??Fn[2],i={uCamPos:{value:new E},uCamRot:{value:new n},uTan:{value:new T(1,1)},uCone:{value:.004},...zn(t)};return new w(In(r),i)}var Rn=[`uSph`,`uSphK`,`uSphCount`,`uBound`,`uCoreC`,`uCoreRot`,`uCoreAxis`,`uCoreP`,`uCoreB`,`uCoreSlab`,`uRing`,`uRingP`,`uWob`];function zn(e){let t={};for(let n of Rn)t[n]=e[n];return t}function Bn(){let e=new Float32Array(192);for(let t=0;t<48;t++)e[t*4+3]=-10;let t=()=>new E;return{uSph:{value:e},uSphK:{value:new Float32Array(48).fill(.05)},uSphCount:{value:0},uBound:{value:new v(0,0,0,2)},uCoreC:{value:new E(0,0,0)},uCoreRot:{value:new n},uCoreAxis:{value:new E(0,0,1)},uCoreP:{value:new v(0,0,.5,.08)},uCoreB:{value:new v(1.1,.03,.6,.1)},uCoreSlab:{value:.6},uRing:{value:new Float32Array(16)},uRingP:{value:new Float32Array(16)},uWob:{value:new v(0,5,0,0)},uBf:{value:new v(0,1,0,0)},uBfB:{value:new v(.03,1,.045,0)},uBfC:{value:new E},uBfRot:{value:new n},uBfO:{value:[t(),t()]},uBfAX:{value:[t(),t()]},uBfAY:{value:[t(),t()]},...Nn()}}var Vn=new E(0,0,0),Hn=.5,J=.045,Y=new E(0,.1,0),X=(e,t,n)=>new E(Y.x+e*J,Y.y+t*J,Y.z+n*J),Un=[X(2.9,1.55,1.6),X(-2.9,1.55,1.6),X(2.95,-.75,1.45),X(-2.95,-.75,1.45),X(.75,4.1,.2),X(-.75,4.1,.2),X(1.3,.4,-1.4),X(-1.3,.4,-1.4),X(0,-6.05,-.05),X(0,-10.7,-.45)],Wn=[];for(let e of[.2,.8]){let t=ue(e);Wn.push([0,t.y,t.z,.47*(t.rx+t.rz)])}{let e=oe(.5);Wn.push([0,e.y,e.z,.36*(e.rx+e.rz)]);for(let e of[1,-1])Wn.push([(Ce[0]+.2)*e,Ce[1],Ce[2],we[0]*.98])}for(let e of[.04,.13,.23,.33,.43,.53,.63,.72,.81,.89,.96]){let t=ae(e);Wn.push([0,t.y,t.z,.5*(t.rx+t.rz)])}var Gn=11,Kn=Gn+Wn.length,qn=[[.398,.448,[.25,1,.3],.62,.07],[.44,.502,[1,-.5,.35],.5,.058],[.446,.508,[-1,-.42,-.3],.46,.05],[.5,.574,[.12,-1,.2],.34,.04],[.512,.566,[.8,.75,.3],.5,.046]],Jn=Kn+qn.length,Yn=48-Jn,Xn=[.345,.372,.404,.418,.462,.5,.538,.572],Zn=Jn+Yn,Z=-10,Qn=[[0,.5],[.408,.5],[.44,.34],[.468,.26],[.5,.2],[.54,.13],[.57,.084],[1,.084]],Q=new E,$n=new E,$=new E,er=new E,tr=new E(0,1,0),nr=class{constructor(e,t){this.u=t,this.rng=e,this.tau=0,this.clock=0,this.center=Vn.clone(),this.axis=new E(0,0,1),this.ex=new E(1,0,0),this.ez=new E(0,0,1),this.R=0,this.a=0,this.r=Hn,this.k=.085,this.bodyR=Hn,this.reach=Hn,this.sph=t.uSph.value,this.sphK=t.uSphK.value;for(let e=0;e<48;e++)this.sph[e*4+3]=Z;this.aDir=new E(.2,.15,1).normalize(),this.aVel=new E,this.engage=0,this.wasHit=!1,this.sinceRing=9,this.ghostRingAt=3.5,this.rings=Array.from({length:4},()=>({o:new E,age:99,amp:0})),this.ringI=0,this.drops=Array.from({length:Yn},(t,n)=>({on:!1,p:new E,v:new E,r:n<4?e.range(.15,.2):n<10?e.range(.08,.12):e.range(.04,.065),grow:0,age:0,delay:0,back:!1,homing:0,spin:new E(e.gauss(),e.gauss()*.5+1.2,e.gauss()).normalize(),shell:0})),this.scattered=!1,this.releaseAt=-99,this.wasDown=!1,this.dropVol=0,this.events={touch:0,shatter:0,merge:0},this.wings=0,this.turn=0,this.restless=0,this._o=new E,this._ax=new E,this._ay=new E}ring(e,t){let n=this.rings[this.ringI];this.ringI=(this.ringI+1)%4,n.o.copy(e).multiplyScalar(this.bodyR),n.age=0,n.amp=t,this.sinceRing=0,this.events.touch++}shatter(e){let t=this.rng;for(let n=0;n<Yn;n++){let r=this.drops[n],i=1-2*(n+.5)/Yn,a=Math.sqrt(1-i*i),o=n*2.399963+t()*.7,s=Q.set(Math.cos(o)*a,i*.7+.02,Math.sin(o)*a).addScaledVector(e,.3).normalize();r.on?r.v.addScaledVector(s,1+t()):(r.p.copy(this.center).addScaledVector(s,this.bodyR*.55),r.v.copy(s).multiplyScalar((.9+1.4*t())*(1.15-.55*(r.r/.2))),r.grow=0,r.age=0,r.on=!0),r.back=!1,r.homing=0,r.delay=2+3*t()+(n<4?.8:0),r.shell=this.bodyR*.6+.3+t()*.5}this.scattered=!0,this.events.shatter++}update(e,t){let{dt:n,progress:r,pointer:i}=e,a=this.u,o=this.sph,s=this.sphK;this.tau+=n,this.clock+=n;let c=this.tau,l=i.inside&&i.idle<6,u=ne(r,.342,.366,.398,.414),d=ne(r,.368,.384,.396,.41),f=ne(r,.406,.424,.452,.474),p=ne(r,.458,.484,.524,.556),m=y(.446,.5,r),h=this.wings=y(.52,.566,r),g=y(.558,.592,r),v=y(.59,.63,r);this.restless=Math.max(d,f*.6,p*.8);let b=Math.max(u,m);this.self=u>.02,this._droplets(n,i,l,h);let x=L(Qn,r)*Math.cbrt(Math.max(.2,1-this.dropVol)),S=this.R=.46*u,ee=this.a=.205*d,C=x*(1+(S/x/.2122)**1.5)**(-1/3);ee>0&&(C/=Math.sqrt((1+y(0,C,ee))*Math.sqrt(1+(1.5*ee/Math.max(S,.1))**2))),this.r=C,this.k=_(.17*C,.022,.085),this.bodyR=S+ee+C;let w=1-m;this.center.set(Vn.x+.02*Math.sin(c*.31)*w,Vn.y+.028*Math.sin(c*.43)*w+.07*d,Vn.z+.02*Math.sin(c*.27+2)*w).lerp(Y,m),Q.copy(t.position).sub(this.center).normalize(),Q.x+=.42*Math.sin(c*.21),Q.y+=.26*Math.sin(c*.16+1.3)+.1,Q.normalize(),n>0?this.axis.lerp(Q,1-Math.exp(-1.3*n)).normalize():this.axis.copy(Q);let T=c*.13;$n.crossVectors(tr,this.axis).normalize(),$.crossVectors(this.axis,$n),this.ex.copy($n).multiplyScalar(Math.cos(T)).addScaledVector($,Math.sin(T)),this.ez.crossVectors(this.ex,this.axis);for(let e=0;e<2;e++){let t=(1+e)*4;if(f<.004){o[t+3]=Z;continue}let n=e?-1:1,r=.3*f*(1+.05*Math.sin(c*.9+e*3)),i=Math.max(0,x+r+D(-.52,-.1,f));o[t]=this.center.x+n*i,o[t+1]=this.center.y+.06*Math.sin(c*.5+e*2.2)*f,o[t+2]=this.center.z,o[t+3]=r,s[1+e]=.08}for(let e=0;e<8;e++){let t=(3+e)*4;if(p<.004){o[t+3]=Z;continue}let n=e>>1,r=n&1?-1:1,i=n>>1,a=e&1,l=(i?-.55:.75)+.07*Math.sin(c*.7+n*1.7),u=(a?.6:.3)*(i?.92:1)*(.5+.5*p),d=(a?.15:.19)*(i?.9:1)*p;o[t]=Y.x+r*Math.cos(l)*u,o[t+1]=Y.y+Math.sin(l)*u+(i?-.05:.03),o[t+2]=Y.z+.05*Math.sin(c*.8+n*2.1)*p,o[t+3]=d,s[3+e]=.06}for(let e=0;e<Wn.length;e++){let t=(Gn+e)*4;if(m<.004){o[t+3]=Z;continue}let n=Wn[e],r=e>=5?D(1.55,1,h):e>=2?D(1.2,1,h):1,i=e>=3&&e<5?y(.5,1,m):1;o[t]=Y.x+n[0]*J*m*i,o[t+1]=Y.y+n[1]*J*m,o[t+2]=Y.z+n[2]*J*m,o[t+3]=n[3]*J*r*m*(.6+.4*i),s[Gn+e]=e<2?.03:.02}for(let e=0;e<qn.length;e++){let t=(Kn+e)*4,[n,i,a,l,u]=qn[e],d=(r-n)/(i-n);if(d<=0||d>=1){o[t+3]=Z;continue}let f=Math.sin(Math.PI*d)**.8,p=u*y(0,.16,d)*y(1,.84,d);Q.set(a[0],a[1],a[2]).normalize();let m=this.bodyR*.75+l*f;o[t]=this.center.x+Q.x*m+.02*Math.sin(c*.8+e*2.1)*f,o[t+1]=this.center.y+Q.y*m+.025*Math.sin(c*.63+e*1.3)*f,o[t+2]=this.center.z+Q.z*m,o[t+3]=p>.004?p:Z,s[Kn+e]=Math.min(.5*Math.max(p,.02),.06)}let te=h>.001,E=D(.38+.1*Math.sin(c*.9),1.45,v);for(let e=0;e<2;e++)ce(1,e,E-e*.07,this._o,this._ax,this._ay,0),a.uBfO.value[e].copy(this._o),a.uBfAX.value[e].copy(this._ax),a.uBfAY.value[e].copy(this._ay);let re=D(1.1,.3,y(.535,.6,r));a.uBf.value.x=h*34,a.uBf.value.y=re,a.uBf.value.z=v,a.uBf.value.w=g*g*(3-2*g);let ie=(4+h*30)*J+.12;a.uBfB.value.set(.03,ie,J,+!!te),a.uBfC.value.copy(Y),this._attention(n,e,t,l,b,h);let ae=0;for(let e of Xn)ae=Math.max(ae,Math.exp(-(((r-e)/.011)**2)));this.turn=ae,n>0&&ae>.3&&this.sinceRing>1.15&&(Q.set(Math.sin(c*1.7),.6+.4*Math.cos(c*1.1),Math.cos(c*1.3)).normalize(),this.ring(Q,.5+.6*ae),this.events.touch--);let oe=a.uRing.value,se=a.uRingP.value,le=0;for(let e=0;e<4;e++){let t=this.rings[e];t.age+=n;let r=t.age<3.2?t.amp*.0125*(1-.8*h)*Math.exp(-t.age*1.25)*y(0,.12,t.age)*(1-y(2.6,3.2,t.age)):0,i=.055+.04*t.age;oe[e*4]=this.center.x+t.o.x,oe[e*4+1]=this.center.y+t.o.y,oe[e*4+2]=this.center.z+t.o.z,oe[e*4+3]=.6*t.age,se[e*4]=r,se[e*4+1]=1/(i*i),se[e*4+2]=46,le+=r}this.sinceRing+=n;let ue=.0105*(1+.5*this.restless+.7*ae)*(1-.86*h)*_(C/.3,.3,1);a.uWob.value.set(ue,4.6,c,0),a.uCoreC.value.copy(this.center),a.uCoreRot.value.set(this.ex.x,this.ex.y,this.ex.z,this.axis.x,this.axis.y,this.axis.z,this.ez.x,this.ez.y,this.ez.z),a.uCoreP.value.set(this.R,this.a,this.r,this.k);let de=.002;a.uCoreB.value.set(this.bodyR+6*this.k+de,.03,this.bodyR+de,1.5*this.k),a.uCoreAxis.value.copy(this.axis),a.uCoreSlab.value=this.a+this.r+de,a.uSphCount.value=this.scattered?Zn:Jn;let fe=this.bodyR,pe=this.bodyR+6*this.k+de,me=a.uSphCount.value;for(let e=0;e<me;e++){let t=e*4;if(o[t+3]<=0)continue;let n=Math.hypot(o[t]-this.center.x,o[t+1]-this.center.y,o[t+2]-this.center.z)+o[t+3];fe=Math.max(fe,n),pe=Math.max(pe,n+6*s[e]+de)}if(te){let e=this.center.distanceTo(Y)+ie;fe=Math.max(fe,e-.1),pe=Math.max(pe,e+.2)}this.reach=fe,a.uBound.value.set(this.center.x,this.center.y,this.center.z,pe)}_attention(e,t,n,r,i,a){let{pointer:o}=t,s=this.sph,c=this.tau,l=$n,u=.38,d=2;l.copy(n.position).sub(this.center).normalize(),l.x+=.5*Math.sin(c*.23),l.y+=.35*Math.sin(c*.31+1),l.normalize();let f=!1;if(r){let e=n.position,t=er.set(o.x,o.y,.5).unproject(n).sub(e).normalize();$.copy(this.center).sub(e);let r=$.dot(t),i=Math.sqrt(Math.max(0,$.lengthSq()-r*r)),a=this.reach;$.copy(e).addScaledVector(t,r-Math.sqrt(Math.max(0,a*a-i*i))).sub(this.center).normalize(),f=i<a;let s=y(a+1.2,a*.6,i);l.lerp($,.25+.75*s).normalize(),u=D(u,1,s),d=6,f&&(!this.wasHit||o.speed>.25&&this.sinceRing>.3)&&this.ring($,this.wasHit?.7:1)}else c>this.ghostRingAt&&(this.ring(this.aDir,.85),this.ghostRingAt=c+5+3*this.rng());this.wasHit=f,e>0?($.copy(l).sub(this.aDir).multiplyScalar(d*d).addScaledVector(this.aVel,-1.44*d),this.aVel.addScaledVector($,e),this.aDir.addScaledVector(this.aVel,e).normalize(),this.engage=ee(this.engage,u,r?4.5:1.6,e)):(this.aDir.copy(l),this.engage=u);let p=(1-i)*(1-a),m=this.engage,h=_(this.r/.3,.45,1),g=(.13+.085*m)*h*p;if(g<.01){s[3]=Z;return}let v=(.012+.13*m*m)*h*(1+.22*Math.sin(c*1.3)),b=Math.max(0,this.bodyR+v-.66*g);s[0]=this.center.x+this.aDir.x*b,s[1]=this.center.y+this.aDir.y*b,s[2]=this.center.z+this.aDir.z*b,s[3]=g,this.sphK[0]=.075*h}_droplets(e,t,n,r){let i=this.sph,a=this.sphK,o=this.tau,s=n&&t.down;s&&!this.wasDown&&r<.3&&this.shatter($.copy(this.aDir).multiplyScalar(-1)),this.wasDown=s,s&&(this.releaseAt=this.clock);let c=0,l=!1,u=this.center;for(let t=0;t<Yn;t++){let n=this.drops[t],d=(Jn+t)*4;if(!n.on){i[d+3]=Z;continue}if(l=!0,e>0){n.age+=e;let a=Q.copy(n.p).sub(u),c=Math.max(a.length(),1e-4);if(a.multiplyScalar(1/c),!n.back&&!s&&(Math.min(this.clock-this.releaseAt,n.age)>n.delay||r>.05)&&(n.back=!0),n.back){if(n.homing+=e,n.v.addScaledVector(a,-(2.2+3.5*Math.min(2,n.homing))*e),n.v.multiplyScalar(Math.exp(-2.2*e)),c<this.bodyR*.72+n.r*.35){if(n.grow-=e/.4,n.grow<=0){n.on=!1,i[d+3]=Z,this.events.merge++;continue}}else n.grow=Math.min(1,n.grow+e/.3)}else n.grow=Math.min(1,n.grow+e/.3),n.v.multiplyScalar(Math.exp(-2.4*e)),n.age>.3&&(n.v.addScaledVector(a,-(c-n.shell)*1.7*e),$n.crossVectors(n.spin,a),n.v.addScaledVector($n,.75*e),n.v.y+=.12*Math.sin(o*1.1+t*2.3)*e);n.p.addScaledVector(n.v,e)}let f=n.r*y(0,1,n.grow);i[d]=n.p.x,i[d+1]=n.p.y,i[d+2]=n.p.z,i[d+3]=f>.004?f:Z,a[Jn+t]=Math.min(.42*Math.max(f,.02),.07),c+=f*f*f/(Hn*Hn*Hn)}this.dropVol=Math.min(.85,c),l||(this.scattered=!1,this.releaseAt=-99)}},rr=Un.length,ir=[[.28,[1.9,.3,3.5],[0,0,0],34,.6],[.33,[1.2,.22,2.7],[0,0,0],32,.7],[.378,[-.4,.55,3.3],[0,.05,0],32,.7],[.412,[-1.15,.25,2.85],[0,.03,0],32,.8],[.44,[-.6,0,2.7],[0,0,0],32,1],[.495,[.55,.2,3],[0,.05,0],33,.6],[.545,[.35,.22,3.5],[0,.14,0],34,1],[.582,[-.72,.42,1.75],[-.52,.34,.1],32,.2],[.6,[-.4,.36,2.4],[-.3,.26,.05],33,.7],[.64,[.5,.2,3.9],[0,.1,0],34,.9]],ar=[];for(let e=1;e<=2;e++)for(let t=0;t<3;t++)ar.push(R(ir.map(n=>[n[0],n[e][t]]),1));var or=R(ir.map(e=>[e[0],e[3]]),1),sr=R(ir.map(e=>[e[0],e[4]]),1),cr=new E;function lr(e,t,n){t=_(t,ir[0][0],ir[ir.length-1][0]),e.position.set(ar[0](t),ar[1](t),ar[2](t)),cr.set(ar[3](t),ar[4](t),ar[5](t));let r=or(t),i=_((1.25-n)/.7,0,1),a=sr(t)*i;a>0&&(r=2*Math.atan(Math.tan(r*Math.PI/360)*(1+.75*a))*180/Math.PI,e.position.sub(cr).multiplyScalar(1+.5*a).add(cr)),e.up.set(0,1,0),e.lookAt(cr),(Math.abs(e.fov-r)>1e-5||e.aspect!==n)&&(e.fov=r,e.aspect=n,e.updateProjectionMatrix()),e.updateMatrixWorld(!0)}var ur=`
precision highp float;
varying vec2 vUv;
uniform vec3 uCamPos;
uniform mat3 uCamRot;
uniform vec2 uTan;
uniform vec4 uIn;              // how far inside 0..1, time, how soft the wall is drawn (radians), how far off the lens is focused
${x}
${Pn}
void main(){
  vec3 rd = uCamRot * normalize(vec3((vUv * 2.0 - 1.0) * uTan, -1.0));
  vec3 col = shellEnv(uCamPos, rd, uIn.z);
  // cells adrift in the fluid: four depths of them. One near where the lens is focused is a point; the others are
  // discs, larger and fainter the further they are from there
  float t = uIn.y, F = uIn.w;
  float sd = max(dot(rd, SH_SUN), 0.0);
  vec3 lit = uShWarm * (0.1 + 0.9 * sd * sd) + uShCool * 0.5;
  for (int k = 0; k < 4; k++) {
    float dk = 0.75 + 0.85 * float(k);
    float cs = 0.3 + 0.1 * float(k);
    vec3 P = uCamPos + rd * dk;
    vec3 id = floor(P / cs);
    vec3 h = hash33(id + float(k) * 17.0);
    if (h.z > 0.36) continue;
    vec3 c = (id + 0.27 + 0.46 * h + 0.07 * sin(t * (0.13 + 0.2 * h.yzx) + h * 6.283)) * cs;
    vec3 v = c - uCamPos;
    float tc = dot(v, rd);
    float d2 = dot(v, v) - tc * tc;
    float r0 = 0.0035 + 0.006 * h.x * h.x;
    float rad = min(r0 + 0.03 * abs(tc - F) / F, cs * 0.26);
    float x = d2 / (rad * rad);
    float disc = smoothstep(1.0, 0.72, x) * (0.75 + 0.55 * smoothstep(0.35, 0.95, x)) * smoothstep(cs * 0.5, cs * 0.2, abs(tc - dk));
    col += lit * disc * (r0 * r0 / (rad * rad)) * (0.5 + 2.2 * h.y);
  }
  gl_FragColor = vec4(col, 1.0);
}`,dr=[{steps0:14,steps1:0,maxl:12},{steps0:18,steps1:8,maxl:16},{steps0:22,steps1:10,maxl:20}],fr=e=>`
precision highp float;
precision highp int;
varying vec2 vUv;
#define STEPS0 ${e.steps0}
#define STEPS1 ${e.steps1}
#define MAXL ${e.maxl}
#define FAR_SCALE 0.97
#define NEAR_SCALE 0.9
#define NP ${rr}
uniform sampler2D tCone;
uniform vec4 uIn;              // -, time, -, whether the liquid is a shape that shows itself in itself
uniform vec3 uCamPos;
uniform mat3 uCamRot;          // camera → world
uniform vec2 uTan;             // tan(fov/2) * (aspect, 1)
uniform float uPixAngle;       // the angle one pixel of this pass subtends
uniform vec2 uConeRes;         // size of tCone, texels
uniform vec4 uPts[NP];         // the points that do not move: xyz, w = how bright
uniform vec4 uPtsB;            // a sphere round all of them
${x}
${jn}
${Ot}
${Pn}
${Mn}
${At}

vec3 metalF(float c){
  const vec3 F0 = vec3(0.905, 0.9, 0.875);
  float x = 1.0 - c, x2 = x * x;
  return F0 + (1.0 - F0) * x2 * x2 * x;
}
const vec3 GOLD = vec3(1.0, 0.66, 0.24);

// a wing met by a ray that has left the liquid: flat is near enough for a picture of it in something else
bool seenWing(inout vec3 ro, inout vec3 rd, inout vec3 thr){
  vec3 ob = (uBfRot * (ro - uBfC)) / uBfB.z, db = uBfRot * rd;
  float best = 1e9;
  vec3 bn = vec3(0.0);
  for (int j = 0; j < 4; j++) {
    int i = j >> 1;
    float sx = (j & 1) == 0 ? 1.0 : -1.0;
    vec3 nz = cross(uBfAX[i], uBfAY[i]);
    vec3 q = vec3(ob.x * sx, ob.yz) - uBfO[i], e = vec3(db.x * sx, db.yz);
    float dz = dot(e, nz);
    float t = -dot(q, nz) / (abs(dz) < 1e-4 ? 1e-4 : dz);
    if (t <= 0.4 || t >= best) continue;
    vec3 h = q + e * t;
    vec2 xy = vec2(dot(h, uBfAX[i]), dot(h, uBfAY[i]));
    if (xy.x < -0.6 || xy.x > min(30.2, uBf.x + 0.5) || abs(xy.y + 2.2) > 8.3) continue;
    if (plFilm(xy, textureLod(tWF, wfUV(xy, float(i)), 0.0).rgb) < 0.0) continue;
    best = t; bn = vec3(nz.x * sx, nz.yz) * (dz < 0.0 ? 1.0 : -1.0);
  }
  if (best > 1e8) return false;
  vec3 n = bn * uBfRot;
  ro += rd * best * uBfB.z + n * 0.004;
  thr *= metalF(clamp(-dot(rd, n), 0.0, 1.0)) * 0.9;
  rd = reflect(rd, n);
  return true;
}

void main(){
  vec3 rd = uCamRot * normalize(vec3((vUv * 2.0 - 1.0) * uTan, -1.0));
  vec3 ro = uCamPos;
  bool wings = uBfB.w > 0.5;
  if (wings) {
    vec3 ow = uBfC - ro;
    float bw = dot(ow, rd);
    wings = dot(ow, ow) - bw * bw < uBfB.y * uBfB.y;
  }
  // where the cones of the small pass say the body may be
  vec2 st = vUv * uConeRes - 0.5;
  ivec2 ci = ivec2(floor(st)), cm = ivec2(uConeRes) - 1, c0 = ivec2(0);
  float t0 = min(min(texelFetch(tCone, clamp(ci, c0, cm), 0).r, texelFetch(tCone, clamp(ci + ivec2(1, 0), c0, cm), 0).r),
                 min(texelFetch(tCone, clamp(ci + ivec2(0, 1), c0, cm), 0).r, texelFetch(tCone, clamp(ci + ivec2(1, 1), c0, cm), 0).r));
  if (t0 > 1e8 && !wings) { gl_FragColor = vec4(0.0); return; }

  // ---- the body. One walk to it from where the cones say it is safe to start; and if it is a ring or a knot, a second
  //      from there to wherever on itself it shows. (One loop, so that the walk exists once in this shader: a branch
  //      not taken is not free here.)
  float tB = 1e9, aB = 0.0, beta = uPixAngle * 0.5, foot = 0.0;
  vec3 oB = ro, dB = rd, thrB = vec3(1.0), emis = vec3(0.0);
  if (t0 < 1e8) {
    int nb = uIn.w > 0.5 ? 2 : 1;
    for (int b = 0; b < nb; b++) {
      vec2 tt = cull(oB, dB, b > 0);
      if (b == 0) tt.x = max(tt.x, t0 - 0.004);
      if (tt.x >= tt.y) break;
      float t = march(oB, dB, tt, b == 0 ? STEPS0 : STEPS1, b == 0 ? 0.0008 : 0.012, b == 0 ? 0.5 * uPixAngle : 0.003);
      bool graze = t < 0.0;
      if (b == 0) {
        // (a ray that just misses: the edge of the liquid covers part of this pixel)
        if (graze) { aB = clamp(1.5 - gNear / uPixAngle, 0.0, 1.0); t = gNearT; } else aB = 1.0;
        if (aB <= 0.0) break;
        tB = t;
      } else if (graze) break;
      vec3 p = oB + dB * t, n;
      float curv;
      float dd = mapG(p, n, curv);
      if (!graze) p -= n * dd;
      float cth = clamp(-dot(dB, n), 0.0, 1.0);
      foot += beta * t;
      beta += 2.0 * curv * foot / max(cth, 0.08);
      if (b == 0) {
        // where the liquid lies over one of the points, it shows through: gold under the skin
        vec3 vb = p - uPtsB.xyz;
        if (dot(vb, vb) < uPtsB.w * uPtsB.w) for (int i = 0; i < NP; i++) {
          vec3 v = p - uPts[i].xyz;
          float v2 = dot(v, v);
          if (v2 < 0.04) emis += GOLD * uPts[i].w * (4.0 * exp(-v2 / 0.0012) + 0.25 * exp(-v2 / 0.008));
        }
      }
      thrB *= metalF(cth);
      dB = reflect(dB, n);
      oB = p + n * 0.003;
    }
  }

  // ---- the wings: four plates
  float tP[5], aP[5], xP[5], sP[5];
  vec3 nP[5];
  for (int j = 0; j < 5; j++) { tP[j] = 1e9; aP[j] = 0.0; xP[j] = 0.0; sP[j] = 0.0; nP[j] = vec3(0.0); }
  tP[4] = tB; aP[4] = aB;
  if (wings) {
    vec3 ob = (uBfRot * (ro - uBfC)) / uBfB.z, db = uBfRot * rd;
    for (int j = 0; j < 4; j++) {
      float sx = (j & 1) == 0 ? 1.0 : -1.0;
      vec3 n, r;
      float t = plHit(vec3(ob.x * sx, ob.yz), vec3(db.x * sx, db.yz), j >> 1, uPixAngle, n, r);
      if (t > 0.0 && t * uBfB.z < tB) { tP[j] = t * uBfB.z; aP[j] = r.x; xP[j] = r.y; sP[j] = r.z; nP[j] = vec3(n.x * sx, n.yz) * uBfRot; }
    }
    // (what the body shows may be a wing)
    if (aB > 0.0) seenWing(oB, dB, thrB);
  }

  // ---- laid over one another from the front; each of them a mirror, shown the room
  vec3 col = vec3(0.0);
  float trans = 1.0;
  for (int k = 0; k < 5; k++) {
    int best = -1;
    float bt = 1e8;
    for (int j = 0; j < 5; j++) if (aP[j] > 0.0 && tP[j] < bt) { best = j; bt = tP[j]; }
    if (best < 0 || trans < 0.015) break;
    vec3 o2 = oB, r2 = dB, thr = thrB, add = emis;
    float bl = max(beta, 0.003), dim = 1.0;
    if (best < 4) {
      vec3 n = nP[best];
      float x2 = xP[best] * xP[best];
      thr = metalF(clamp(-dot(rd, n), 0.0, 1.0));
      r2 = reflect(rd, n);
      o2 = ro + rd * bt + n * 0.004;
      bl = 0.003 + uPixAngle + sP[best];
      // (against the body a wing sees mostly the body, and the point it grew from is under it there)
      dim = 1.0 - 0.5 * exp(-x2 / 16.0);
      add = GOLD * (0.9 * exp(-x2 / 1.6) + 0.07 * exp(-x2 / 24.0));
    }
    col += trans * aP[best] * (add + thr * dim * shellEnv(o2, r2, bl));
    trans *= 1.0 - aP[best];
    aP[best] = 0.0;
  }
  if (any(isnan(col)) || any(isinf(col))) col = vec3(0.0);
  gl_FragColor = vec4(min(max(col, 0.0), vec3(40.0)), 1.0 - trans);
}`,pr=`
precision highp float;
varying vec2 vUv;
#define NP ${rr}
uniform sampler2D tLiq, tWall, tExt, tShN;
uniform vec4 uIn;              // how far inside 0..1, time, aspect, -
uniform vec4 uLiqUV;           // the part of tLiq that was drawn this frame: scale, and the last texel inside it
uniform vec3 uCamPos;
uniform mat3 uCamRot;
uniform vec2 uTan;
uniform float uPixAngle;
uniform vec4 uPts[NP];
uniform vec4 uPtsB;
const vec3 GOLD = vec3(1.0, 0.66, 0.24);
void main(){
  vec4 liq = texture2D(tLiq, min(vUv * uLiqUV.xy, uLiqUV.zw));
  vec3 col = texture2D(tWall, vUv).rgb * (1.0 - liq.a) + liq.rgb;
  // the points themselves: small, steady, each with its halo (under the liquid they are in its own colour already)
  vec3 rd = uCamRot * normalize(vec3((vUv * 2.0 - 1.0) * uTan, -1.0));
  vec3 vb = uPtsB.xyz - uCamPos;
  float tb = dot(vb, rd);
  if (dot(vb, vb) - tb * tb < uPtsB.w * uPtsB.w) {
    vec3 glow = vec3(0.0);
    for (int i = 0; i < NP; i++) {
      vec3 v = uPts[i].xyz - uCamPos;
      float tc = dot(v, rd);
      float d2 = dot(v, v) - tc * tc;
      if (d2 < 0.05) {
        float s = 0.00016 + uPixAngle * uPixAngle * tc * tc;
        glow += GOLD * uPts[i].w * (14.0 * exp(-d2 / s) * (0.00016 / s) + 0.32 * exp(-d2 / 0.0011) + 0.03 * exp(-d2 / 0.01));
      }
    }
    col += glow * (1.0 - 0.8 * liq.a);
  }
  if (uIn.x < 0.999) {
    // going through the surface: it opens from the middle, and the lip of the opening catches the light
    vec2 q = (vUv - 0.5) * vec2(uIn.z, 1.0);
    float r = length(q);
    float n = textureLod(tShN, vUv * vec2(uIn.z, 1.0) * 0.35 + uIn.y * 0.01, 0.0).r;
    float edge = uIn.x * (0.62 + 0.55 * max(uIn.z, 1.0 / uIn.z)) - 0.1;
    float m = smoothstep(edge, edge - 0.09, r + (n - 0.5) * 0.3);
    float lip = 4.0 * m * (1.0 - m);
    vec3 ext = texture2D(tExt, vUv - normalize(q + 1e-5) * lip * 0.025).rgb;
    col = mix(ext, col, m) + (ext * 0.6 + vec3(0.5, 0.48, 0.42)) * lip * lip * 0.55;
  }
  gl_FragColor = vec4(col, 1.0);
}`;function mr(e){return new w(ur,{uCamPos:{value:new E},uCamRot:{value:new n},uTan:{value:new T(1,1)},uIn:{value:new v(1,0,.02,3)},uShWarm:e.uShWarm,uShCool:e.uShCool,tShN:e.tShN,tWF:e.tWF})}var hr=()=>({uCamPos:{value:new E},uCamRot:{value:new n},uTan:{value:new T(1,1)},uPixAngle:{value:.001}});function gr(e,t){let n={value:Un.map(e=>new v(e.x,e.y,e.z,1))},r=new E;for(let e of Un)r.add(e);r.multiplyScalar(1/Un.length);let i=0;for(let e of Un)i=Math.max(i,e.distanceTo(r));let a={value:new v(r.x,r.y,r.z,i+.24)};return{liquid:new w(fr(dr[e]??dr[2]),{tCone:{value:null},uIn:{value:new v(1,0,1,0)},uConeRes:{value:new T(1,1)},uPts:n,uPtsB:a,...hr(),...t}),compose:new w(pr,{tLiq:{value:null},tWall:{value:null},tExt:{value:null},tShN:t.tShN,uIn:{value:new v(1,0,1,0)},uLiqUV:{value:new v(1,1,1,1)},uPts:n,uPtsB:a,...hr()})}}function _r(e,t){let n=t.form,r=t.hero,i=e.drone({freqs:[46.25],type:`sine`,gain:.05,detune:5,attack:8,filter:220,lfoRate:.031,lfoDepth:.3}),a=e.drone({freqs:[69.3,92.5],type:`sine`,gain:.014,detune:3,attack:12,filter:300,lfoRate:.047,lfoDepth:.5,pan:.15}),o=e.noise({color:`pink`,gain:.004,type:`bandpass`,freq:1800,q:.8,attack:10,lfoRate:.021,lfoDepth:.6}),s={...n.events,steps:r.steps,touches:t.touches},c=9,l=!1,u=[0,3,7,10,14],d=()=>u[Math.floor(Math.random()*u.length)],f=[1,2.004,3.01,4.23];return{update(u){let p=n.events,m=t.inside||0;if(c+=u.dt,p.touch!==s.touch&&(c>.16&&m>.5&&(e.bell({freq:re(78+d()),gain:.024,decay:3.6,pan:Math.random()*.8-.4,partials:f}),c=0),s.touch=p.touch),p.shatter!==s.shatter){for(let t=0;t<6;t++)e.bell({freq:re(86+d()+t%2*12),gain:.015,decay:2.2+Math.random()*2,pan:Math.random()*1.6-.8,partials:f,when:t*.045+Math.random()*.05});s.shatter=p.shatter}p.merge!==s.merge&&(Math.random()<.3&&e.bell({freq:re(66+d()),gain:.012,decay:2.4,pan:Math.random()*1.2-.6,partials:[1,2,3]}),s.merge=p.merge),l&&!n.scattered&&e.bell({freq:re(54),gain:.028,decay:7,pan:0,partials:[1,2,3]}),l=n.scattered,t.touches!==s.touches&&(e.bell({freq:re(70+d()),gain:.012,decay:.7,pan:.1,partials:[1,2.4]}),s.touches=t.touches),r.steps!==s.steps&&(e.bell({freq:re(96+d()),gain:.006,decay:.25,pan:-.2,partials:[1,1.5]}),s.steps=r.steps),i.filter.frequency.value=190+200*n.restless*m,e.ramp(i.gain.gain,.03+.02*m,1.5),e.ramp(a.gain.gain,.006+.012*m*(.5+.8*n.restless),1.5),e.ramp(o.gain.gain,.004*(1-.6*m),2)}}}var vr={duration:100,scroll:9e3,hint:`Touch it. Inside, press to scatter it`,captions:[{from:.125,to:.24,text:`The room was on my skin before I had eyes for it.`},{from:.335,to:.44,text:`Inside I was liquid. I tried shapes I had no use for.`},{from:.5,to:.585,text:`A few parts never dissolved. The wings grew out of those.`},{from:.955,to:.995,text:`When I could see, what I saw was glass.`}]},yr={thr:.9,knee:.6,contrast:1.05,saturation:1.04,temperature:0,vignette:.36,grain:.032,ca:9e-4,lift:[0,0,0],gain:[1,1,1]},br={thr:1.1,knee:.8,contrast:1.12,saturation:1.06,temperature:.05,vignette:.4,grain:.04,ca:.001,lift:[0,.004,.009],gain:[1.02,1,.955]},xr=[[0,1],[.08,1],[.2,.9],[.3,.86],[.62,.86],[.7,.84],[.9,.82],[.985,.86],[1,.86]],Sr=[[0,1],[.2,1.3],[.3,1.6],[.62,1.6],[.7,1.4],[.9,1.5],[.985,1.7],[1,1.7]],Cr=[[0,12],[.9,12],[.985,14],[1,14]],wr=new E,Tr=[[.3,4.2],[.33,4.2],[.36,6],[.39,9],[.42,6.8],[.45,7.3],[.48,6.6],[.5,5.6],[.53,4.8],[.55,5.3],[.57,8.4],[.585,8.4],[.6,7],[.64,7]],Er=[[0,.05],[.07,.04],[.13,.008],[.235,.008],[.27,.06],[.64,.06],[.7,.02],[.9,.012],[.975,.0025],[1,.0025]],Dr=class{constructor(e){this.ctx=e,this.dof={focus:.27,aperture:1,maxBlur:12},this.post={dof:null,bloom:{strength:.5,radius:.84,threshold:.9,knee:.6},exposure:1,contrast:1.05,saturation:1.04,temperature:0,lift:[0,0,0],gain:[1,1,1],vignette:.36,grain:.032,ca:9e-4},this.camera=new i(20,e.size.aspect,.004,60)}async init(){let{ctx:e}=this,t=e.quality.level,r=this.kit=await xe(e,{detail:[`high`]});await e.yield(),this.house=xt(),this.house.tHN.value=e.track(An(e.rng(5))),await e.yield(),this.set=Yt(e,this.house,r),await e.yield(),this.mainRT=e.createTarget({depth:!0}),this.fineRT=e.createTarget({depth:!0,samples:4}),this.halfRT=e.createTarget({scale:.7,depth:!0}),this.copyRT=e.createTarget({scale:.5,mipmaps:!0}),this.nearFar=new T(this.camera.near,this.camera.far),this.downPass=new w(`
      precision highp float;
      varying vec2 vUv;
      uniform sampler2D tSrc, tDepth;
      uniform vec2 uTexel, uNearFar;
      void main(){
        vec3 c = texture2D(tSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1.0, -1.0)).rgb
               + texture2D(tSrc, vUv + uTexel * vec2(-1.0, 1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1.0, 1.0)).rgb;
        float ndc = texture2D(tDepth, vUv).x * 2.0 - 1.0;
        float d = 2.0 * uNearFar.x * uNearFar.y / (uNearFar.y + uNearFar.x - ndc * (uNearFar.y - uNearFar.x));
        gl_FragColor = vec4(min(c * 0.25, vec3(30.0)), d);
      }`,{tSrc:{value:null},tDepth:{value:null},uTexel:{value:new T},uNearFar:{value:this.nearFar}}),this.heroU={...this.house,uBfKeyL:{value:new v(0,0,0,.3)},uBfRes:{value:new T(1,1)},tBfScene:{value:this.copyRT.texture},uBfLens:{value:new v(1,0,0,.075)}},this.hero=new Tn(e,r,this.heroU),await e.yield();let a=this.shared=Bn();a.tShN.value=this.house.tHN.value,a.tWF.value=await Mt(e),this.set.chrys.uniforms.tWF.value=a.tWF.value,this.march=Ln(t,a),this.wall=mr(a);let o=gr(t,a);this.liquid=o.liquid,this.compose=o.compose,this.liqRT=e.createTarget(),this.form=new nr(e.rng(11),a),this.coneRT=e.createTarget({scale:.25,type:c,filter:f}),this.wallRT=e.createTarget({scale:.5}),this.outRT=e.createTarget(),this.camIn=new i(32,e.size.aspect,.05,60),this.camRef=new i(32,16/9,.05,60),this.camRot=new n,await e.yield(),this.focus=.27,this.wrig=0,this.wrigT=0,this.wrigWait=3,this.touches=0,this.rnd=e.rng(29),this.dropT=0,this.level=t,this.liqBudget=[3.4,4.2,5.2][t],this.liqScale=1;let s=e.renderer;await s.compileAsync(this.set.scene,this.camera),await s.compileAsync(this.set.room,this.camera),await e.yield(),await r.compile(this.hero.scene,this.camera),await this.downPass.compile(s),await e.yield(),await this.march.compile(s),await e.yield(),await this.compose.compile(s),await this.liquid.compile(s),await this.wall.compile(s),await e.yield();let l=async(t,n)=>{let r=s.getRenderTarget(),i=s.autoClear;t.scissorTest=!0,t.scissor.set(0,0,1,1),s.autoClear=!1,s.setRenderTarget(t),n(),t.scissorTest=!1,t.scissor.set(0,0,t.width,t.height),s.autoClear=i,s.setRenderTarget(r),await e.yield()},u=e=>()=>s.render(e.mesh,this.camIn);await l(this.coneRT,u(this.march)),await l(this.wallRT,u(this.wall)),await l(this.liqRT,u(this.liquid)),await l(this.outRT,u(this.compose)),await l(this.copyRT,u(this.downPass));for(let e of[this.halfRT,this.mainRT])await l(e,()=>s.render(this.set.scene,this.camera));for(let e of[`body`,`wings`,`wet`])this.hero.show(!0,e),await l(this.mainRT,()=>s.render(this.hero.scene,this.camera));this.hero.show(!1)}update(e){let{time:t,progress:n,dt:r,size:i}=e,a=this.camera;yt(a,n,i.aspect);let o=L(We,n);Tt(this.house,o),this.house.uHTime.value=t;let s=Math.max(0,(o-.12)/.88)**1.5;this.heroU.uBfKeyL.value.set(16*s,10.56*s,5.76*s,.3);let c=this.set.chrys.uniforms,l=L(Ke,n);r>0&&(this.dropT+=r);let u=(this.dropT*.055+.18)%1,d=y(.08,.3,u)*.45+y(.42,.58,u)*.3+y(.7,.86,u)*.25,f=y(.1,.16,n)*(1-y(.6,.66,n));c.uCh.value.set(L(Ge,n),L(qe,n),L(Je,n),L($e,n)),c.uCh2.value.set(t,y(.262,.3,n)*(1-y(.61,.64,n)),y(.2,.29,n)*(1-y(.62,.68,n)),f>0?Math.max(.002,d*(1-y(.93,1,u)))*f:0),this.set.steelU.uPadGlow.value=.5*(1-y(.03,.2,o));let p=1-y(.86,.935,n);this.set.steelU.uSweat.value=p,this.set.steelU.uDull.value=y(.945,.985,n),this.house.uDawn.value.w=p,this.house.uHaze.value.w*=1-.8*y(.9,.985,n),this._wriggle(e,a,l<.02&&n<.685);let m=this.wrig*this.wrig*Math.sin(this.wrigT*17);c.uCh3.value.set(.13*m,.05*m*Math.cos(this.wrigT*5),0,0),this.set.bgU.uBgBlur.value=L(Er,n);let h=this.dof;h.aperture=L(Sr,n),h.maxBlur=L(Cr,n)*[.8,.9,1][this.level],this.hero.update(e,a,!0);let g=bt(a,n,this.hero.position);this.focus=r>0?ee(this.focus,g,6,r):g,h.focus=this.focus,this.post.dof=l>.02?null:h,this.heroU.uBfRes.value.set(i.width,i.height),this.heroU.uBfLens.value.set(h.focus,h.aperture,h.maxBlur*(i.height/1080),.075);let v=y(.9,.985,n),b=this.post;b.exposure=L(xr,n),b.bloom.threshold=D(yr.thr,br.thr,v),b.bloom.knee=D(yr.knee,br.knee,v),b.bloom.radius=D(.84,.85,v);for(let e of[`contrast`,`saturation`,`temperature`,`vignette`,`grain`,`ca`])b[e]=D(yr[e],br[e],v);let x=y(.08,.17,n)*(1-y(.27,.31,n));b.contrast+=.07*x,b.saturation+=.06*x,b.temperature+=.035*x;let S=_((1.25-i.aspect)/.7,0,1)*y(.75,.84,n)*(1-y(.9,.945,n));b.exposure*=1-.3*S,b.contrast+=.1*S;for(let e=0;e<3;e++)b.lift[e]=D(yr.lift[e],br.lift[e],v),b.gain[e]=D(yr.gain[e],br.gain[e],v);if(this.inside=l,l>0){let r=this.camIn;lr(r,n,i.aspect),this.form.update(e,r);let a=Math.tan(ie.degToRad(r.fov)/2);this.camRot.setFromMatrix4(r.matrixWorld);let s=this.liquid.uniforms,c=this.compose.uniforms;for(let e of[this.march.uniforms,this.wall.uniforms,s,c])e.uCamPos.value.copy(r.position),e.uCamRot.value.copy(this.camRot),e.uTan.value.set(a*r.aspect,a);let u=this.coneRT;this.march.uniforms.uCone.value=1.6*a/u.height,s.uConeRes.value.set(u.width,u.height);let d=this.form,f=e=>{let t=(d.reach+.05)/Math.max(.3,e.position.distanceTo(d.center)*Math.tan(ie.degToRad(e.fov)/2));return Math.min(1,Math.PI*t*t/(4*e.aspect))};lr(this.camRef,n,16/9);let p=L(Tr,n)*_(f(r)/Math.max(f(this.camRef),.001),.25,1.6)*(d.scattered?1.3:1),m=this.liqScale=_(Math.sqrt((this.liqBudget-(l<1?2.4:0))/p),.58,1),h=this.liqRT;this.liqW=Math.max(2,Math.min(h.width,Math.round(h.width*m))),this.liqH=Math.max(2,Math.min(h.height,Math.round(h.height*m))),s.uPixAngle.value=2*a/this.liqH,c.uPixAngle.value=2*a/i.height,c.uLiqUV.value.set(this.liqW/h.width,this.liqH/h.height,(this.liqW-.5)/h.width,(this.liqH-.5)/h.height);let g=c.uPts.value;for(let e=0;e<g.length;e++)g[e].w=.8+.2*Math.sin(t*.7+e*1.9);this.shared.uShWarm.value.set(2.5,1.62,.78).multiplyScalar(.45+.55*o),this.shared.uShCool.value.set(.2,.3,.37).multiplyScalar(.7+.3*o),s.uIn.value.set(l,t,i.aspect,+!!d.self),c.uIn.value.set(l,t,i.aspect,0),this.wall.uniforms.uIn.value.set(l,t,.012,r.position.distanceTo(d.center)),b.exposure=D(b.exposure,.95,l)}}_wriggle(e,t,n){let{dt:r,pointer:i}=e;if(this.wrigT+=r,this.wrig=Math.max(0,this.wrig-r/1.3),this.wrigWait-=r,!n||r<=0||this.wrigWait>0)return;let a=!1;if(i.inside&&i.idle<.5){wr.copy(F).project(t);let e=(i.x-wr.x)*t.aspect,n=i.y-wr.y,r=.022/Math.max(.02,t.position.distanceTo(F))/Math.tan(t.fov*Math.PI/360);a=e*e+n*n<r*r&&(i.speed>.05||i.down)}else!this.ctx.still&&this.wrigWait<-9-5*this.rnd()&&(a=!0);a&&(this.wrig=1,this.wrigT=0,this.wrigWait=2.2,this.touches++)}render(e){let t=this.ctx.renderer,n=this.camera,r=t.autoClear;t.autoClear=!0;let i=this.inside,a=this.compose.uniforms;if(i>0&&(this.march.render(t,this.coneRT),this.wall.render(t,this.wallRT),this.liquid.uniforms.tCone.value=this.coneRT.texture,this.liqRT.viewport.set(0,0,this.liqW,this.liqH),this.liquid.render(t,this.liqRT,!0),a.tLiq.value=this.liqRT.texture,a.tWall.value=this.wallRT.texture),i>=1)return this.compose.render(t,this.outRT),t.autoClear=r,this.outRT;let o=i>0?this.halfRT:this.hero.visible?this.mainRT:this.fineRT;if(this.set.drawRoom(t,n,o.width,o.height),t.setRenderTarget(o),t.render(this.set.scene,n),i>0)return a.tExt.value=o.texture,this.compose.render(t,this.outRT),t.autoClear=r,this.outRT;if(this.hero.visible){let e=this.downPass.uniforms;e.tSrc.value=this.mainRT.texture,e.tDepth.value=this.mainRT.depthTexture,e.uTexel.value.set(.5/this.mainRT.width,.5/this.mainRT.height),this.nearFar.set(n.near,n.far),this.downPass.render(t,this.copyRT,!0),t.autoClear=!1,t.setRenderTarget(this.mainRT),t.render(this.hero.scene,n)}return t.autoClear=r,o}createAudio(e){return _r(e,this)}dispose(){this.downPass?.dispose(),this.march?.dispose(),this.compose?.dispose(),this.liquid?.dispose(),this.wall?.dispose()}};export{Dr as default,vr as meta};