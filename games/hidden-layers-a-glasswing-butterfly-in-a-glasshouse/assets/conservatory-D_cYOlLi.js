import{$ as e,A as t,B as n,D as r,E as i,F as a,G as o,H as s,I as c,J as l,K as u,L as d,M as f,N as p,P as m,Q as h,R as g,T as _,U as v,V as y,W as b,X as x,Y as S,Z as C,_ as w,a as T,at as E,b as ee,c as te,ct as D,d as O,f as ne,h as re,i as k,it as ie,j as ae,k as oe,l as se,lt as ce,m as le,o as ue,ot as A,p as de,r as fe,st as j,t as pe,v as me,w as he,z as ge}from"./index-BKHgp9l7.js";import{A as _e,C as M,D as N,E as ve,M as ye,O as be,S as P,T as xe,_ as Se,a as Ce,b as F,c as we,d as Te,f as Ee,g as De,h as Oe,i as ke,j as I,k as L,l as Ae,m as je,n as Me,o as Ne,p as Pe,r as Fe,s as Ie,t as Le,u as Re,v as ze,w as R,x as Be,y as Ve}from"./shots-CxMNW-ee.js";import{A as He,a as Ue,b as We,c as Ge,i as Ke,j as qe,k as Je,l as Ye,m as Xe,o as Ze,p as Qe,t as $e}from"./butterfly-BiMebKa3.js";var z=`
#ifndef CV_SUN
#define CV_SUN
uniform sampler2D tShadow;
uniform mat4 uShadowMat;      // world → shadow clip (orthographic)
uniform vec4 uShadowP;        // texel x, texel y, depth range (m), metres per texel
uniform sampler2D tFogL;      // fog on the sunlit wall, for the beam that enters through it
uniform float uFogBeam;       // how much of the direct beam survives a fully fogged pane
uniform float uSunT;          // time, for the sway of the shadows

// The depth map is drawn once. The garden still moves in it: every lookup is displaced by a slow, spatially varying
// sway of about a centimetre, which is what wind does to a shadow.
vec2 shadowSway(vec3 P){
  vec2 w = vec2(sin(P.z * 1.9 + P.y * 2.7 + uSunT * 0.83), cos(P.x * 2.3 - P.y * 1.7 + P.z * 0.7 + uSunT * 0.61));
  w += 0.5 * vec2(sin(P.y * 5.1 - P.z * 3.3 + uSunT * 1.37), cos(P.z * 4.7 + P.x * 3.1 - uSunT * 1.13));
  return w * uShadowP.xy * (0.007 / uShadowP.w);
}
vec3 shadowCoord(vec3 P){
  vec4 c = uShadowMat * vec4(P, 1.0);
  vec3 r = c.xyz * 0.5 + 0.5;
  r.xy += shadowSway(P);
  return r;
}

// 1 = lit. Four texels, weighted bilinearly: the edge of a shadow is a soft ramp one texel wide instead of a staircase,
// which is what lets a leaf fill the frame without showing the depth map.
float shadowHard(vec3 P){
  vec3 c = shadowCoord(P);
  if (c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0 || c.z > 1.0) return 1.0;
  float bias = 0.03 / uShadowP.z;
  vec2 t = c.xy / uShadowP.xy - 0.5;
  vec2 f = fract(t);
  vec2 b = (floor(t) + 0.5) * uShadowP.xy;
  float s00 = step(c.z - bias, texture2D(tShadow, b).x);
  float s10 = step(c.z - bias, texture2D(tShadow, b + vec2(uShadowP.x, 0.0)).x);
  float s01 = step(c.z - bias, texture2D(tShadow, b + vec2(0.0, uShadowP.y)).x);
  float s11 = step(c.z - bias, texture2D(tShadow, b + uShadowP.xy).x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(s00, s10, f.x), mix(s01, s11, f.x), f.y);
}

// 1 = lit, one texel: for things too far behind the glass for the edge of a shadow to matter.
float shadow1(vec3 P){
  vec3 c = shadowCoord(P);
  if (c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0 || c.z > 1.0) return 1.0;
  return step(c.z - 0.03 / uShadowP.z, texture2D(tShadow, c.xy).x);
}

// The colour of the garden's air along a view direction: warm and bright toward the sun, cool and dim away from it.
vec3 hazeColor(vec3 rd, vec3 warm){
  float s = dot(rd, SUN_DIR);
  vec3 cool = vec3(0.075, 0.105, 0.125);
  return mix(cool, warm, smoothstep(-0.35, 0.45, s)) * (1.0 + 2.2 * pow(max(s, 0.0), 3.0));
}

// How much of the direct beam gets INTO the corridor at P: steel frame × fogged glass. (Leaves: multiply by a shadow lookup.)
float sunInto(vec3 P, float soft){
  int idx;
  float t = hullExit(P, SUN_DIR, 5, idx);
  vec3 Q = P + SUN_DIR * t;
  float open = frameOpen(idx, Q, soft + t * 0.008);
  float fog = 0.9;
  if (idx == 0) { vec4 fs = texture2D(tFogL, vec2(ZB - Q.z, Q.y - Y0) / vec2(WALL_LEN, WALL_H)); fog = fs.r * fs.a; }   // (a: how readily that pane fogs)
  return open * mix(1.0, uFogBeam, fog * fog);
}
#endif
`,et=class{constructor(e,t){let n=new he(e[0],e[1]);n.type=E,n.minFilter=v,n.magFilter=v,this.rt=new ce(e[0],e[1],{format:x,type:ie,minFilter:v,magFilter:v,depthBuffer:!0,stencilBuffer:!1,depthTexture:n,generateMipmaps:!1}),this.depth=n;let r=this.camera=new b(-1,1,1,-1,.1,100),i=t.getCenter(new j);r.position.copy(i).addScaledVector(xe,40),r.up.set(0,1,0),r.lookAt(i),r.updateMatrixWorld(!0);let a=r.matrixWorldInverse.copy(r.matrixWorld).invert(),o=new j(1/0,1/0,1/0),s=new j(-1/0,-1/0,-1/0),c=new j;for(let e=0;e<8;e++)c.set(e&1?t.max.x:t.min.x,e&2?t.max.y:t.min.y,e&4?t.max.z:t.min.z).applyMatrix4(a),o.min(c),s.max(c);r.left=o.x,r.right=s.x,r.bottom=o.y,r.top=s.y,r.near=Math.max(.1,-s.z-1),r.far=-o.z+1,r.updateProjectionMatrix(),this.matrix=new y().multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse);let l=r.far-r.near,u=Math.max((s.x-o.x)/e[0],(s.y-o.y)/e[1]);this.uniforms={tShadow:{value:n},uSunT:{value:0},uShadowMat:{value:this.matrix},uShadowP:{value:new D(1/e[0],1/e[1],l,u)}}}render(e,t){let n=[];t.traverse(e=>{e.isMesh&&(e.userData.shadowMaterial?(n.push(e,e.material,e.visible),e.material=e.userData.shadowMaterial,e.visible=!0):(n.push(e,e.material,e.visible),e.visible=!1))}),e.setRenderTarget(this.rt),e.clear(),e.render(t,this.camera);for(let e=0;e<n.length;e+=3)n[e].material=n[e+1],n[e].visible=n[e+2]}dispose(){this.depth.dispose(),this.rt.dispose()}},tt=`
precision highp float;
varying vec2 vUv;
uniform sampler2D tShadow;
uniform mat4 uShadowMat;
uniform vec4 uShadowP;
uniform vec3 uOrigin, uAxisU, uAxisV, uNormal;
uniform vec2 uWallSize;
uniform float uFrame, uAlpha, uSunT;
float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
void main(){
  vec2 st = vUv * uWallSize;
  vec3 P = uOrigin + uAxisU * st.x + uAxisV * st.y - uNormal * 0.004;
  vec4 c4 = uShadowMat * vec4(P, 1.0);
  vec3 c = c4.xyz * 0.5 + 0.5;
  // wind: the shadows sway (the depth map itself is static)
  vec2 sw = vec2(sin(P.z * 1.9 + P.y * 2.7 + uSunT * 0.83), cos(P.x * 2.3 - P.y * 1.7 + P.z * 0.7 + uSunT * 0.61));
  sw += 0.5 * vec2(sin(P.y * 5.1 - P.z * 3.3 + uSunT * 1.37), cos(P.z * 4.7 + P.x * 3.1 - uSunT * 1.13));
  c.xy += sw * uShadowP.xy * (0.007 / uShadowP.w);
  float bias = 0.01 / uShadowP.z;
  float rot = (h12(gl_FragCoord.xy) + uFrame * 0.61803399) * 6.2831853;
  float bs = 0.0, bn = 0.0;
  for (int i = 0; i < 8; i++) {
    float a = rot + float(i) * 2.39996323;
    float r = sqrt((float(i) + 0.5) / 8.0) * 22.0;
    float d = texture2D(tShadow, c.xy + vec2(cos(a), sin(a)) * r * uShadowP.xy).x;
    if (d < c.z - bias) { bs += d; bn += 1.0; }
  }
  float s = 1.0;
  if (bn > 0.5) {
    float gap = (c.z - bs / bn) * uShadowP.z;                    // metres between the leaf and the glass
    float rad = clamp(gap * 0.085 / uShadowP.w, 0.9, 22.0);
    s = 0.0;
    for (int i = 0; i < 12; i++) {
      float a = rot + 0.7 + float(i) * 2.39996323;
      float r = sqrt((float(i) + 0.5) / 12.0) * rad;
      s += step(c.z - bias, texture2D(tShadow, c.xy + vec2(cos(a), sin(a)) * r * uShadowP.xy).x);
    }
    s /= 12.0;
  }
  gl_FragColor = vec4(s, s, s, uAlpha);
}`,nt=class{constructor(e,t){this.pass=new t(tt,{...e.uniforms,uOrigin:{value:new j},uAxisU:{value:new j},uAxisV:{value:new j},uNormal:{value:new j},uWallSize:{value:new A},uFrame:{value:0},uAlpha:{value:1}},{transparent:!0,blending:1}),this.frame=0}render(e,t,n,r){let i=this.pass.uniforms;i.uOrigin.value.copy(t.origin),i.uAxisU.value.copy(t.u),i.uAxisV.value.copy(t.v),i.uNormal.value.copy(t.n),i.uWallSize.value.set(t.w,t.h),i.uFrame.value=this.frame++%64,i.uAlpha.value=r,this.pass.render(e,n)}dispose(){this.pass.dispose()}},rt=`
precision highp float;
varying vec2 vUv;
uniform vec3 uOrigin, uAxisU, uAxisV, uNormal;
uniform vec2 uWallSize;
uniform float uFrame, uAlpha;
//@LAYOUT@
//@SUNCHUNK@
float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
void main(){
  vec2 st = vUv * uWallSize;
  vec3 Pw = uOrigin + uAxisU * st.x + uAxisV * st.y + uNormal * 0.01;
  float a = (h12(gl_FragCoord.xy) + uFrame * 0.61803399) * 6.2831853;
  float sv = 0.0;
  for (int i = 0; i < 4; i++) {
    float an = a + float(i) * 1.5708;
    float r = 0.02 + 0.02 * float(i);
    vec3 o = vec3(0.0, sin(an), cos(an)) * r;
    // (the frame's own shadow is taken at the same jittered point: a hard edge here would show the texels of this map)
    sv += shadowHard(Pw + o) * sunInto(Pw + o, 0.03);
  }
  float s = 0.25 * sv;
  gl_FragColor = vec4(s, s, s, uAlpha);
}`,it=class{constructor(e,t,n){this.pass=new t(rt.replace(`//@LAYOUT@`,n).replace(`//@SUNCHUNK@`,z),{...e,uOrigin:{value:new j},uAxisU:{value:new j},uAxisV:{value:new j},uNormal:{value:new j},uWallSize:{value:new A},uFrame:{value:0},uAlpha:{value:1}},{transparent:!0,blending:1}),this.frame=0}render(e,t,n,r){let i=this.pass.uniforms;i.uOrigin.value.copy(t.origin),i.uAxisU.value.copy(t.u),i.uAxisV.value.copy(t.v),i.uNormal.value.copy(t.n),i.uWallSize.value.set(t.w,t.h),i.uFrame.value=this.frame++%64,i.uAlpha.value=r,this.pass.render(e,n)}dispose(){this.pass.dispose()}},at=[[0,1.55,.95,`monstera`,.34,.5,{tilt:.1,roll:.2}],[0,2.6,1.5,`paddle`,.5,-.4,{tilt:.05}],[0,3.4,.5,`fern`,.75,.25,{back:!0}],[0,4.55,1.25,`monstera`,.3,-.7,{tilt:.16,back:!0}],[1,1.5,.7,`fern`,.8,-.3,{back:!0}],[1,2.45,1.35,`monstera`,.32,.6,{tilt:.12}],[1,3.12,.3,`fern`,.7,-.25,{back:!0}],[1,4.4,1.6,`paddle`,.46,2.6,{tilt:.08}],[0,5.45,.9,`paddle`,.55,.2,{tilt:.03,roll:.3}],[0,5.7,1.75,`fern`,.6,2.2,{tilt:.1}],[0,6.5,1.15,`monstera`,.36,-.35,{tilt:.05,roll:-.15}],[0,6.62,.3,`fern`,.85,.1,{back:!0}],[0,7.4,1.6,`paddle`,.42,2.4,{tilt:.14}],[0,7.55,.55,`monstera`,.3,.9,{tilt:.22,back:!0}],[0,8.346,1.146,`monstera`,.29,.9,{tilt:0,hero:2,sen:.1,hue:.3,value:.85}],[0,8.84,.98,`fern`,.52,-.3,{tilt:.05,out:.03,loose:!0}],[0,8.3,.4,`fern`,.7,.3,{tilt:.05}],[0,9.5,1.3,`paddle`,.5,-.2,{tilt:.06}],[0,10.6,.8,`monstera`,.38,.4,{tilt:.1}],[0,11.5,1.5,`fern`,.7,2.7,{tilt:.08}],[0,12.5,.9,`monstera`,.33,-.5,{tilt:.12,back:!0}],[0,13.4,1.4,`paddle`,.5,.3,{tilt:.05}],[1,10.42,.42,`fern`,.8,.3,{back:!0}],[1,10.8,.5,`fern`,.6,-.35,{tilt:.05}],[1,10.5,1.62,`fern`,.6,2.5,{tilt:.1,out:.01}],[1,11.42,.72,`fern`,.62,.38,{back:!0,hero:2}],[1,11.95,.78,`fern`,.5,-.55,{back:!0}],[1,11.3,.7,`fern`,.55,-.8,{tilt:.1,out:.02,loose:!0}],[1,11.72,1.9,`monstera`,.3,2.9,{tilt:.2,out:.02}],[1,12.4,1.1,`paddle`,.5,-.25,{tilt:.06}],[1,9.4,1.2,`monstera`,.36,.5,{tilt:.08}],[1,8.5,.6,`fern`,.9,-.2,{back:!0}],[1,7.5,1.4,`paddle`,.5,2.8,{tilt:.1}],[1,6.4,.8,`fern`,.85,.4,{tilt:.04}],[1,5.5,1.5,`monstera`,.3,-.6,{tilt:.15,back:!0}],[1,13.3,.7,`fern`,.9,.2,{back:!0}],[2,.42,.75,`monstera`,.36,.5,{tilt:.06}],[2,1.95,.4,`fern`,.8,-.35,{tilt:.05}],[2,1.75,1.75,`paddle`,.42,2.7,{tilt:.12}]],ot=[[0,8.7,1.3,.3,13],[0,6.55,1.35,.22,13],[0,6.5,2.45,.44,14],[0,2.05,1.38,.42,16],[2,1.15,1.6,.36,13],[2,2.08,.15,.34,14],[-1,[1.2,.3,-20],0,1.3,15],[-1,[-.4,.3,-16.6],0,.8,15]],st=[[0,8.03,8.97,.7,1.85,.5],[1,10.03,11.97,.25,2,.3],[1,3.35,4,.4,1.6,.4]],ct=(e,t,n)=>e+(t-e)*n,lt=(e,t,n)=>{if(e<=0||e>=1)return 0;let r=t/(t+n);return e**+t*(1-e)**n/(r**+t*(1-r)**n)},B={lance:e=>lt(e,.55,1.15),paddle:e=>lt(e,.5,.42)**.8*(1-.1*e),oval:e=>lt(e,.6,.75),blade:e=>Math.max(0,1-e)**.55*Math.min(1,e*14+.25),heart:e=>e<0?.97*Math.sqrt(Math.max(0,1-(e/-.2)**2.2)):(.97+.03*Math.sin(Math.PI*Math.min(1,e*3)))*Math.max(0,1-e)**.6*(1-.22*e),monstera:e=>e<0?.95*Math.sqrt(Math.max(0,1-(e/-.24)**2.4)):(.95+.05*Math.sin(Math.PI*Math.min(1,e*2.2)))*Math.max(0,1-e)**.5*(1-.1*e)},ut=class{constructor(){this.pos=[],this.uv=[],this.aux=[],this.bend=[],this.idx=[]}get count(){return this.pos.length/3}add(e,t,n=null,r=null){let i=this.count,a=new j;for(let i=0;i<e.count;i++)if(a.set(e.pos[i*3],e.pos[i*3+1],e.pos[i*3+2]),t&&a.applyMatrix4(t),this.pos.push(a.x,a.y,a.z),this.uv.push(e.uv[i*2],e.uv[i*2+1]),n?this.aux.push(n[0],n[1]):this.aux.push(e.aux[i*2],e.aux[i*2+1]),r){let t=r(e.bend[i*2],e.bend[i*2+1]);this.bend.push(t[0],t[1])}else this.bend.push(e.bend[i*2],e.bend[i*2+1]);for(let t of e.idx)this.idx.push(t+i);return this}toGeometry(){let e=new re;return e.setAttribute(`position`,new r(this.pos,3)),e.setAttribute(`uv`,new r(this.uv,2)),e.setAttribute(`aAux`,new r(this.aux,2)),e.setAttribute(`aBend`,new r(this.bend,2)),e.setIndex(this.idx),e.computeVertexNormals(),e}};function dt(e={}){let{width:t=.3,profile:n=B.oval,nu:r=4,nv:i=8,vMin:a=0,fold:o=.25,arch:s=.5,archPow:c=1.4,cup:l=0,wave:u=null,twist:d=0,stalk:f=null,flutter:p=0}=e,m=new ut,h=i+1,g=r+1,_=new j(0,a,0),v=new j,y=new j,b=new j,x=a;for(let e=0;e<h;e++){let f=e/i,h=ct(a,1,ct(f,.5-.5*Math.cos(Math.PI*f),.8)),S=Math.max(0,h),C=s*S**+c;if(v.set(0,Math.cos(C),-Math.sin(C)),e>0){let e=s*Math.max(0,(h+x)/2)**+c;_.x+=0,_.y+=Math.cos(e)*(h-x),_.z+=-Math.sin(e)*(h-x)}x=h,y.set(0,Math.sin(C),Math.cos(C)),b.set(1,0,0);let w=d*S;w!==0&&(b.applyAxisAngle(v,w),y.applyAxisAngle(v,w));let T=t*n(h),E=o*(1-.55*S);for(let e=0;e<g;e++){let t=ct(-1,1,e/r),n=Math.abs(t),i=n*T*Math.sin(E)+l*t*t*T;u&&(i+=u.amp*n*n*Math.sin(h*u.freq+(t>0?0:1.7)+(u.phase||0))*T);let a=t*T*Math.cos(E);m.pos.push(_.x+b.x*a+y.x*i,_.y+b.y*a+y.y*i,_.z+b.z*a+y.z*i),m.uv.push(t,h),m.aux.push(0,0),m.bend.push(S*S,p*S)}}for(let e=0;e<i;e++)for(let t=0;t<r;t++){let n=e*g+t,r=n+1,i=n+g,a=i+1;m.idx.push(n,r,a,n,a,i)}return f&&m.add(ft([0,0,0],[0,-f.len,0],f.r,f.r*1.5,f.sag||0,5,5)),m}function ft(e,t,n,r,i=0,a=5,o=5,s=[0,0]){let c=new ut,l=new j(...e),u=new j(...t),d=new j().subVectors(u,l),f=d.length();d.normalize();let p=Math.abs(d.z)<.9?new j(0,0,1):new j(1,0,0),m=new j().crossVectors(d,p).normalize(),h=new j().crossVectors(d,m).normalize(),g=new j;for(let e=0;e<=a;e++){let t=e/a,u=ct(n,r,t);g.copy(l).addScaledVector(d,f*t),g.z-=i*Math.sin(Math.PI*t)*f;for(let e=0;e<o;e++){let n=e/o*Math.PI*2;c.pos.push(g.x+(m.x*Math.cos(n)+h.x*Math.sin(n))*u,g.y+(m.y*Math.cos(n)+h.y*Math.sin(n))*u,g.z+(m.z*Math.cos(n)+h.z*Math.sin(n))*u),c.uv.push(5,t),c.aux.push(0,0),c.bend.push(s[0],s[1])}}for(let e=0;e<a;e++)for(let t=0;t<o;t++){let n=e*o+t,r=e*o+(t+1)%o;c.idx.push(n,r,r+o,n,r+o,n+o)}return c}function pt(e={},t=Math.random){let{pairs:n=26,outline:r=e=>lt(e,.5,.9),leafLen:a=.2,leaf:o={},angle:s=[1.35,.75],arch:c=.9,archPow:u=1.6,droop:d=.25,jitter:f=.5,start:p=.1,rachis:m=.006,vTwist:h=0}=e,g=new ut,_=e=>{let t=0,n=0;for(let r=0;r<24;r++){let i=(r+.5)/24*e,a=c*i**+u;t+=Math.cos(a)*e/24,n+=-Math.sin(a)*e/24}return[0,t,n]},v=e.rachisSegs??10;for(let e=0;e<v;e++){let t=e/v,n=(e+1)/v;g.add(ft(_(t),_(n),m*(1-.8*t),m*(1-.8*n),0,1,3),null,[t,0],()=>[t*t,0])}let b=new y,x=new l,S=new i,C=new j,w=new j;for(let e=0;e<n;e++){let i=ct(p,.985,e/(n-1)),l=c*i**+u,m=a*Math.max(.06,r(i));for(let e of[-1,1]){let r=i+(e>0?.5/n:0)*.6+(t()-.5)*f*.01,a=dt({...o,arch:(o.arch??.3)+d*(.6+t()*.8),twist:(t()-.5)*f*.5}),c=ct(s[0],s[1],i)+(t()-.5)*f*.25;S.set(-l+(t()-.5)*f*.3,h*e,-e*c,`XZY`),x.setFromEuler(S);let u=_(Math.min(1,r));w.set(u[0],u[1],u[2]),C.setScalar(m*(1+(t()-.5)*f*.3)),b.compose(w,x,C);let p=t();g.add(a,b,[i,p],(e,t)=>[i*i+.12*e,.5+e])}}return g}function mt(e,t=1){let n={},r=t>=1;return n.monstera=dt({width:.44,profile:B.monstera,nu:r?10:6,nv:r?18:10,vMin:-.24,fold:.16,arch:.5,archPow:1.8,cup:-.05,wave:{amp:.05,freq:13},stalk:{len:1.1,r:.013,sag:.05}}).toGeometry(),n.monsteraLo=dt({width:.44,profile:B.monstera,nu:4,nv:6,vMin:-.24,fold:.16,arch:.5,archPow:1.8,cup:-.05}).toGeometry(),n.paddle=dt({width:.2,profile:B.paddle,nu:r?6:4,nv:r?14:9,fold:.22,arch:.55,archPow:1.5,wave:{amp:.035,freq:11},stalk:{len:.7,r:.011,sag:.03}}).toGeometry(),n.paddleLo=dt({width:.2,profile:B.paddle,nu:2,nv:6,fold:.22,arch:.55,archPow:1.5}).toGeometry(),n.heart=dt({width:.4,profile:B.heart,nu:4,nv:r?8:6,vMin:-.2,fold:.2,arch:.45,archPow:1.6,cup:-.06,stalk:{len:.45,r:.016,sag:.02}}).toGeometry(),n.blade=dt({width:.024,profile:B.blade,nu:2,nv:r?18:10,fold:.5,arch:1.9,archPow:1.7,twist:.5}).toGeometry(),n.fern=pt({pairs:r?30:22,leafLen:.19,leaf:{width:r?.105:.14,profile:B.lance,nu:2,nv:4,fold:.3,arch:.25,flutter:1},arch:1.1,droop:.35,angle:[1.4,.8],jitter:.6},e).toGeometry(),n.fernLo=pt({pairs:15,leafLen:.2,leaf:{width:.2,profile:B.lance,nu:1,nv:3,fold:.3,arch:.25,flutter:1},arch:1.2,droop:.35,angle:[1.4,.8],jitter:.6,rachisSegs:6},e).toGeometry(),n.palm=pt({pairs:r?22:16,outline:e=>lt(e,.35,.6)**.6,leafLen:.42,leaf:{width:.062,profile:B.lance,nu:1,nv:3,fold:.5,arch:.5,archPow:1.2,flutter:1},arch:1.25,archPow:1.4,droop:.7,angle:[1.1,.55],jitter:.8,start:.22,rachis:.011,rachisSegs:8},e).toGeometry(),n.orchid=xt(e).toGeometry(),n.bloom=St(e).toGeometry(),n.heliconia=Ct(e).toGeometry(),n.palmLo=pt({pairs:10,outline:e=>lt(e,.35,.6)**.6,leafLen:.42,leaf:{width:.12,profile:B.lance,nu:1,nv:2,fold:.5,arch:.5,archPow:1.2,flutter:1},arch:1.25,archPow:1.4,droop:.7,angle:[1.1,.55],jitter:.8,start:.22,rachis:.011,rachisSegs:4},e).toGeometry(),n}var ht=new y,gt=new l,_t=new i,vt=new j,yt=new j;function bt(e,t,n,r,i,a,o){let s=dt(t);_t.set(r[0],r[1],r[2],`ZXY`),gt.setFromEuler(_t),yt.set(n[0],n[1],n[2]),vt.setScalar(i),ht.compose(yt,gt,vt),e.add(s,ht,[a,o()],e=>[.3+.5*e,.6])}function xt(e){let t=new ut,n={width:.2,profile:B.oval,nu:2,nv:4,fold:.1,arch:.25,cup:.1},r={width:.42,profile:B.paddle,nu:4,nv:5,fold:.06,arch:.3,cup:-.12};for(let r of[0,2.2,-2.2])bt(t,n,[0,0,-.01],[0,0,r],.5,0,e);for(let n of[1.15,-1.15])bt(t,r,[0,0,0],[0,0,n],.52,0,e);return bt(t,{width:.4,profile:B.heart,vMin:-.15,nu:4,nv:4,fold:.7,arch:-.9,cup:.3},[0,-.03,.03],[.9,0,Math.PI],.26,1,e),t}function St(e){let t=new ut;for(let n=0;n<5;n++)bt(t,{width:.2,profile:B.oval,nu:2,nv:3,fold:.15,arch:.5,twist:.35},[0,0,0],[.35,0,n/5*Math.PI*2+.2],.5,0,e);return bt(t,{width:.5,profile:B.oval,nu:2,nv:2,fold:0,arch:0},[0,-.05,.02],[0,0,0],.1,1,e),t}function Ct(e){let t=new ut,n=0,r=[0,0,0];for(let i=0;i<9;i++){let a=i%2?1:-1,o=-.06-i/9*.94;n=a*.028;let s=[n,o,0];t.add(ft(r,s,.012,.011,0,1,4),null,[1,0],()=>[.2+i/9*.6,0]),r=s;let c=.3*(1-i/9*.45);bt(t,{width:.21,profile:B.lance,nu:4,nv:6,fold:1.05,arch:-.5,archPow:1.3},s,[.15,0,-a*1.95],c,0,e)}return t.add(ft([0,.25,0],[0,0,0],.012,.012,.05,3,4),null,[1,0],()=>[.1,0]),t}function wt(e){let t=new f(1,2),n=t.attributes.position,r=new Map,i=[],a=[],o=new j,s=Array.from({length:5},()=>[new j(e()-.5,e()-.5,e()-.5).normalize(),.12+e()*.25]);for(let t=0;t<n.count;t++){o.fromBufferAttribute(n,t);let c=`${o.x.toFixed(3)},${o.y.toFixed(3)},${o.z.toFixed(3)}`,l=r.get(c);if(l===void 0){let t=1;for(let[e,n]of s)t+=n*Math.max(0,o.dot(e))**2;t*=.9+e()*.16,l=i.length/3,r.set(c,l),i.push(o.x*t,o.y*t*.62,o.z*t)}a.push(l)}return t.dispose(),{pos:i,idx:a}}function Tt(e,t,n=6,r=null,i=0){let a=new w(e.map(e=>new j(...e)),!1,`centripetal`,.5),o=r||Math.max(6,e.length*5),s=new ut,c=a.computeFrenetFrames(o,!1),l=new j;for(let e=0;e<=o;e++){let r=e/o;a.getPoint(r,l);let u=typeof t==`function`?t(r):t,d=c.normals[e],f=c.binormals[e];for(let e=0;e<n;e++){let t=e/n*Math.PI*2,o=Math.cos(t),c=Math.sin(t);s.pos.push(l.x+(d.x*o+f.x*c)*u,l.y+(d.y*o+f.y*c)*u,l.z+(d.z*o+f.z*c)*u),s.uv.push(5+e/n,r*a.getLength()),s.aux.push(r,i),s.bend.push(0,0)}}for(let e=0;e<o;e++)for(let t=0;t<n;t++){let r=e*n+t,i=e*n+(t+1)%n;s.idx.push(r,i,i+n,r,i+n,r+n)}return{raw:s,curve:a}}var Et=`
attribute vec2 aAux;
attribute vec2 aBend;
attribute vec4 aSeed;   // x random, y second random, z wind phase, w pinned (0 free … 1 held against the glass)
attribute vec4 aTint;   // x value, y hue shift (-1 blue-green … +1 yellow), z senescence, w ambient occlusion
uniform float uTime;
varying vec2 vUv;
varying vec2 vAux;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec4 vSeed;
varying vec4 vTint;
varying float vPress;
${I}
void main(){
  vUv = uv; vAux = aAux; vSeed = aSeed; vTint = aTint;
  mat4 m = modelMatrix * instanceMatrix;
  // a leaf that was laid against the pane (w = 2) has been pushed nearly flat by it
  float laid = step(1.5, aSeed.w);
  vec4 wp = m * vec4(position.xy, position.z * mix(1.0, aSeed.w > 2.5 ? 0.05 : 0.16, laid), 1.0);
  vec3 wn = normalize(mat3(m) * normal);

  // wind: a slow shared gust, a sway per plant, a flutter per leaflet
  float ph = aSeed.z * 6.2831853;
  float gust = 0.55 + 0.45 * sin(uTime * 0.19 + wp.z * 0.31 + wp.x * 0.17);
  float free = 1.0 - 0.8 * min(aSeed.w, 1.0);
  vec3 sway = vec3(sin(uTime * 0.83 + ph), 0.35 * sin(uTime * 1.21 + ph * 1.7), cos(uTime * 0.67 + ph * 1.3));
  wp.xyz += sway * (0.028 * aBend.x * gust * free * length(m[1].xyz));
  wp.xyz += wn * (sin(uTime * 2.3 + ph * 3.1 + aAux.y * 40.0) * 0.006 * aBend.y * gust * free * length(m[1].xyz));

  // nothing passes through glass: whatever would poke into the corridor is pressed flat against the pane instead
  float mx = -1e9; vec3 nm = vec3(0.0);
  for (int i = 0; i < 5; i++) {
    float sd = dot(HULL[i].xyz, wp.xyz) - HULL[i].w;
    if (sd > mx) { mx = sd; nm = HULL[i].xyz; }
  }
  float gap = 0.0025 + 0.004 * aSeed.x;
  float push = max(0.0, gap - mx);
  wp.xyz += nm * push;
  vPress = smoothstep(0.0, 0.012, push);
  wn = normalize(mix(wn, nm * (dot(wn, nm) < 0.0 ? -1.0 : 1.0), vPress * 0.85));

  vWorld = wp.xyz;
  vNormal = wn;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`,Dt=`
precision highp float;
varying vec2 vUv;
varying vec2 vAux;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec4 vSeed;
varying vec4 vTint;
varying float vPress;
uniform sampler2D tNoise;
uniform float uTime;
uniform vec3 uSky, uBounce, uHaze;
uniform float uHazeDensity;
uniform float uSunScale;     // art direction: how much direct sun this side of the garden gets
${k}
${I}
${z}

// --- venation -------------------------------------------------------------------------------------------------
// s = "which lateral vein am I on": constant along a vein that leaves the midrib and sweeps toward the tip.
float lateralCoord(vec2 uv, float sweep){
  float au = abs(uv.x);
  return uv.y - au * sweep * (1.0 - 0.28 * au);
}
// x = vein intensity, y = signed position inside the cell between two veins (-0.5..0.5).
// gNet receives the finer net: a thin vein halfway between two laterals and the rungs that cross from one to the next.
float gNet;
vec2 pinnate(vec2 uv, float n, float sweep, float wLat, float wMid, float rungs){
  float au = abs(uv.x);
  float s = lateralCoord(uv, sweep) * n + (uv.x > 0.0 ? 0.37 : 0.0);
  float fs = fract(s) - 0.5;
  float aa = fwidth(s) * 0.75 + 1e-4;
  float fade = smoothstep(1.0, 0.9, au) * smoothstep(0.012, 0.04, au);
  float wl = wLat * (1.0 - 0.7 * au) * n;
  float lat = smoothstep(wl + aa, wl * 0.35, abs(fs)) * fade;
  float am = fwidth(uv.x) * 0.75 + 1e-4;
  float mid = smoothstep(wMid * (1.0 - 0.75 * clamp(uv.y, 0.0, 1.0)) + am, 0.0, au);
  gNet = 0.0;
  float id = floor(s) + (uv.x > 0.0 ? 31.0 : 0.0);
  vec2 wn = texture2D(tNoise, uv * vec2(0.9, 1.4) + vSeed.xy).rg;
  if (rungs > 0.0) {
    float inter = smoothstep(wLat * 0.4 * n + aa, 0.0, 0.5 - abs(fs)) * 0.8 * smoothstep(0.6, 0.2, aa);
    // (rungs that are neither evenly spaced nor straight: each wanders, and each cell has its own rhythm)
    float r = au * rungs * (0.75 + 0.5 * hash11(id + 3.0)) + fs * (0.5 + 0.8 * wn.g) + hash11(id) * 7.0 + (wn.r - 0.5) * 2.2;
    float ar = fwidth(r) * 0.75 + 1e-4;
    float rung = smoothstep(0.05 + ar, 0.0, abs(fract(r) - 0.5)) * 0.75 * smoothstep(0.5, 0.15, ar);
    gNet = max(inter, rung) * fade;
  }
  return vec2(max(lat, mid), fs);
}

void main(){
  vec2 uv = vUv;
  bool stalk = uv.x > 4.0;
  float au = abs(uv.x);
  float seed = vSeed.x;
  vec4 nA = texture2D(tNoise, uv * vec2(0.21, 0.33) + vSeed.xy * 7.0);
  vec4 nB = texture2D(tNoise, uv * vec2(1.3, 2.1) + vSeed.yx * 3.0);

  // ---------------------------------------------------------------- outline: splits, holes, bites
  float vein = 0.0, cellPos = 0.0;
  gNet = 0.0;
  float edge = 1.0 - au;                       // 0 at the margin
  if (!stalk) {
#if LEAF_TYPE == 0
    {
      float n = 7.0;
      float sC = lateralCoord(uv, 0.34) * n + (uv.x > 0.0 ? 0.37 : 0.0);
      float lobe = floor(sC);
      float fs = fract(sC);
      float h1 = hash12(vec2(lobe, floor(seed * 91.0) + (uv.x > 0.0 ? 5.0 : 0.0)));
      float h2 = fract(h1 * 7.13);
      float gate = smoothstep(-0.9, 0.4, sC) * smoothstep(n * 0.98, n * 0.8, sC);
      // splits from the margin toward the midrib, between two veins: a rounded sinus that widens on its way out,
      // with edges that are never quite straight
      float depth = mix(0.22, 0.62, h1);
      float open = clamp((au - depth) / (1.0 - depth), 0.0, 1.0);
      float has = gate * step(0.18, h2);
      float slit = (0.02 + 0.11 * open) * sqrt(open) * has * (0.8 + 0.4 * nA.g);
      float dSlit = min(fs, 1.0 - fs) - slit;
      if (dSlit < 0.0) discard;
      // lobe tips are rounded: the margin pulls back as it nears a split
      float corner = 1.0 - smoothstep(0.0, 0.22, dSlit);
      float marg = 1.0 - 0.13 * corner * corner * has;
      if (au > marg) discard;
      edge = min(marg - au, dSlit * 2.5 + (1.0 - step(0.001, slit)));
      // oval holes near the midrib
      vec2 hp = vec2((au - mix(0.2, 0.42, h2)) / mix(0.07, 0.13, h1), (min(fs, 1.0 - fs)) / 0.1);
      float hole = dot(hp, hp);
      if (h1 > 0.45 && gate > 0.5 && au < depth - 0.06) {
        if (hole < 1.0) discard;
        edge = min(edge, (sqrt(hole) - 1.0) * 0.12);
      }
    }
    vec2 pv = pinnate(uv, 7.0, 0.34, 0.022, 0.06, 9.0);
#elif LEAF_TYPE == 1
    {
      // pinnae are lobed: a row of rounded teeth along each margin
      float lob = abs(fract(uv.y * 6.0 + (uv.x > 0.0 ? 0.5 : 0.0)) - 0.5) * 2.0;
      float cut = 1.0 - 0.34 * (1.0 - lob * lob) * smoothstep(0.02, 0.2, uv.y);
      if (au > cut) discard;
      edge = min(edge, (cut - au) * 2.0);
    }
    vec2 pv = pinnate(uv, 6.0, 0.5, 0.03, 0.12, 0.0);
#elif LEAF_TYPE == 2
    vec2 pv = pinnate(uv, 16.0, 0.34, 0.016, 0.05, 13.0);
#elif LEAF_TYPE == 3
    {
      // the sinus of the heart
      float notch = smoothstep(0.02, -0.2, uv.y) * 0.2 + 0.015;
      if (uv.y < 0.03 && au < notch) discard;
    }
    vec2 pv = pinnate(uv, 5.0, 0.55, 0.03, 0.06, 7.0);
#elif LEAF_TYPE == 4
    float st = fract(uv.x * 2.5 + 0.5) - 0.5;
    vec2 pv = vec2(smoothstep(0.1, 0.0, abs(uv.x)) * 0.7 + smoothstep(0.08, 0.0, abs(st)) * 0.3, st);
#elif LEAF_TYPE == 6
    // petals: fine parallel veins that fan from the claw
    float st = fract(uv.x * 4.0 + 0.5) - 0.5;
    vec2 pv = vec2(smoothstep(0.1, 0.0, abs(uv.x)) * 0.35 + smoothstep(0.1, 0.0, abs(st)) * 0.22, st);
#else
    float st = fract(uv.x * 3.0 + 0.5) - 0.5;
    vec2 pv = vec2(smoothstep(0.12, 0.0, abs(uv.x)) + smoothstep(0.1, 0.0, abs(st)) * 0.5, st);
#endif
    vein = pv.x; cellPos = pv.y;
#if LEAF_TYPE < 4
    // bites and tears: a few leaves have been eaten, from the margin inward
    // (grass and palm leaflets are left whole: with no discard anywhere in their shader the GPU can skip every hidden pixel)
    float tear = nA.r * 0.7 + nB.g * 0.3 + smoothstep(0.45, 0.0, edge) * 0.2;
    float tearT = mix(0.8, 2.0, step(0.14, fract(seed * 13.7)));
    if (tear > tearT) discard;
    edge = min(edge, (tearT - tear) * 5.0);
#endif
  }
#ifdef SHADOW_PASS
  gl_FragColor = vec4(1.0);
#else
  vec3 V = normalize(cameraPosition - vWorld);
  vec3 Ng = normalize(vNormal);
  float facing = gl_FrontFacing ? 1.0 : -1.0;
  bool underside = !gl_FrontFacing;
  vec3 N = Ng * facing;

  // ---------------------------------------------------------------- relief
  if (!stalk) {
    // veins are ridges underneath, grooves on top; the tissue between them bulges (quilting)
    float quilt = cos(cellPos * 6.2831853) * 0.5;
    float hgt = (vein * 0.8 + gNet * 0.35 - quilt * 0.35) * (gl_FrontFacing ? -1.0 : 1.0) + nB.g * 0.3 + nB.a * 0.25;
    vec3 dpx = dFdx(vWorld), dpy = dFdy(vWorld);
    float dhx = dFdx(hgt), dhy = dFdy(hgt);
    vec3 r1 = cross(dpy, N), r2 = cross(N, dpx);
    float dt = dot(dpx, r1);
    vec3 grad = (r1 * dhx + r2 * dhy) * sign(dt);
    float bumpK = 0.0022 * (1.0 - vPress * 0.5);
    N = normalize(abs(dt) * N - bumpK * grad);
  }

  // ---------------------------------------------------------------- pigment
#if LEAF_TYPE == 0
  vec3 base = vec3(0.022, 0.085, 0.018), veinC = vec3(0.09, 0.20, 0.045), transC = vec3(0.30, 0.58, 0.05);
  float rough = 0.26;
#elif LEAF_TYPE == 1
  vec3 base = vec3(0.06, 0.17, 0.022), veinC = vec3(0.05, 0.11, 0.02), transC = vec3(0.50, 0.78, 0.07);
  float rough = 0.42;
  base = mix(base, vec3(0.12, 0.26, 0.03), smoothstep(0.55, 1.0, vAux.x) * 0.7);   // young growth at the tip of the frond
#elif LEAF_TYPE == 2
  vec3 base = vec3(0.03, 0.105, 0.026), veinC = vec3(0.12, 0.24, 0.09), transC = vec3(0.34, 0.64, 0.07);
  float rough = 0.3;
#elif LEAF_TYPE == 3
  vec3 base = vec3(0.04, 0.13, 0.022), veinC = vec3(0.12, 0.24, 0.05), transC = vec3(0.42, 0.70, 0.06);
  float rough = 0.24;
  {
    // variegation: pale islands that respect the veins a little
    float vg = nA.g + nB.r * 0.35 - abs(cellPos) * 0.12;
    float amt = smoothstep(0.62, 0.74, vg) * step(0.45, fract(seed * 5.3));
    base = mix(base, vec3(0.42, 0.46, 0.13), amt * 0.85);
    transC = mix(transC, vec3(0.9, 0.85, 0.3), amt * 0.7);
  }
#elif LEAF_TYPE == 4
  vec3 base = vec3(0.05, 0.12, 0.04), veinC = vec3(0.26, 0.34, 0.16), transC = vec3(0.40, 0.66, 0.10);
  float rough = 0.36;
#elif LEAF_TYPE == 6
  // flowers — the only strong colour in the garden. vAux.x: 0 petal, 1 lip / heart / rachis. vTint.y picks the species.
  vec3 base, veinC, transC;
  float rough = 0.55;
  float part = vAux.x;
  if (vTint.y < -0.5) {
    base = mix(vec3(0.62, 0.61, 0.54), vec3(0.6, 0.4, 0.04), part);                    // jasmine: milk white, a yellow eye
    base = mix(base, vec3(0.5, 0.55, 0.3), smoothstep(0.3, 0.0, uv.y) * 0.4);
  } else if (vTint.y > 0.5) {
    base = mix(vec3(0.5, 0.03, 0.01), vec3(0.62, 0.42, 0.03), smoothstep(0.5, 0.95, uv.y) + smoothstep(0.75, 1.0, abs(uv.x)) * 0.5);   // heliconia: red, yellow-lipped
  } else {
    base = mix(vec3(0.66, 0.62, 0.6), vec3(0.42, 0.02, 0.17), part);                   // orchid: white, a magenta lip
    base = mix(base, vec3(0.5, 0.16, 0.34), smoothstep(0.4, 0.0, uv.y) * (1.0 - part) * 0.55);
    base = mix(base, vec3(0.5, 0.1, 0.3), smoothstep(0.5, 0.9, nB.g) * (1.0 - part) * 0.25 * smoothstep(0.7, 0.2, uv.y));   // freckles
  }
  base *= 0.62;                       // (in full sun a petal is still a petal, not a lamp)
  veinC = base * 0.6;
  transC = base * 1.25 + vec3(0.03, 0.0, 0.0);
#else
  vec3 base = vec3(0.028, 0.095, 0.022), veinC = vec3(0.06, 0.15, 0.03), transC = vec3(0.32, 0.62, 0.06);
  float rough = 0.3;
#endif
  vec3 alb = base;
  // leaf-to-leaf variation
  alb *= 0.7 + 0.5 * vTint.x;
#if LEAF_TYPE != 6
  alb = mix(alb, alb * vec3(1.5, 1.12, 0.6), max(vTint.y, 0.0) * 0.5);        // toward yellow-green
  alb = mix(alb, alb * vec3(0.7, 0.98, 1.2), max(-vTint.y, 0.0) * 0.5);       // toward blue-green
#endif
  alb *= 0.84 + 0.32 * nA.g;                                                   // blotchy chlorophyll
  float veinAmt = stalk ? 0.0 : vein;
  if (underside) {
#if LEAF_TYPE == 2
    alb = mix(alb, vec3(0.05, 0.022, 0.03), 0.6);                               // wine-dark underside
#else
    alb = alb * vec3(1.05, 1.1, 0.95) * 1.25 + 0.006;                           // paler, matte
#endif
    rough = min(1.0, rough + 0.25);
  }
  float netAmt = stalk ? 0.0 : gNet;
  alb = mix(alb, veinC * (0.7 + 0.6 * vTint.x), max(veinAmt * 0.75, netAmt * 0.45));
  // senescence: yellowing, then brown and dry from the margin inward
  float sen = vTint.z;
  float yel = smoothstep(0.72, 1.0, sen + (nA.r - 0.5) * 0.4);
  alb = mix(alb, vec3(0.24, 0.22, 0.03) * (0.8 + 0.4 * nB.g), yel * 0.7);
  float brown = smoothstep(0.1, 0.0, edge - sen * 0.16 + (0.5 - nB.g) * 0.12) * smoothstep(0.25, 0.7, sen + nA.g * 0.3);
  brown = max(brown, smoothstep(0.022, 0.0, edge) * 0.35);
  alb = mix(alb, vec3(0.07, 0.04, 0.016) * (0.7 + 0.8 * nB.r), brown);
  transC = mix(transC, vec3(0.7, 0.55, 0.06), yel * 0.7);
  transC = mix(transC, vec3(0.2, 0.09, 0.02), brown);
  rough = mix(rough, 0.8, brown);
  if (stalk) {
    alb = mix(vec3(0.05, 0.11, 0.025), vec3(0.09, 0.07, 0.03), nB.g) * (0.6 + 0.6 * vTint.x);
    transC = vec3(0.1, 0.2, 0.02);
    rough = 0.5;
  }

  // ---------------------------------------------------------------- light
  vec3 L = SUN_DIR;
  float NdL = dot(N, L);
  vec3 ray = vWorld - cameraPosition;
  float q = paneQ(cameraPosition, vWorld);
  float dBehind = length(ray) * q;
  vec3 Ps = vWorld + L * 0.03 + Ng * sign(dot(Ng, L)) * 0.012;
  float vis = dBehind < 0.9 ? shadowHard(Ps) : shadow1(Ps);
  float shadeSide = smoothstep(HW - 0.3, HW + 0.3, vWorld.x) * smoothstep(ZE - 1.5, ZE + 0.5, vWorld.z);
  vis *= mix(1.0, uSunScale, shadeSide);                             // the far side sits in the shade of this one
  // the leaves laid on the sunlit panes are never left entirely in the dark: some sun always finds a way through
  vis = max(vis, 0.5 * step(2.5, vSeed.w) * (1.0 - shadeSide));
  float ao = vTint.w;
  vec3 sun = SUN_COL * vis;
  vec3 amb = mix(uBounce, uSky, 0.5 + 0.5 * N.y) * ao;
  vec3 col = alb * (sun * max(NdL, 0.0) * 0.55 + amb);
  // translucency: light through the blade. Veins and thick tissue hold it back; the leaf pressed on glass glows evenly.
  // (the areoles between the finest veins, the thicker tissue along the midrib, blotches of denser chlorophyll)
  float cells = texture2D(tNoise, uv * vec2(4.7, 7.9) + vSeed.yx * 5.0).a;
  float thick = (1.0 - 0.55 * veinAmt) * (1.0 - 0.62 * netAmt) * (0.56 + 0.42 * nB.a + 0.4 * cells) * mix(0.8, 1.0, smoothstep(0.0, 0.4, au)) * (0.78 + 0.44 * nA.g);
  transC = mix(transC, transC * vec3(1.25, 1.05, 0.7), smoothstep(0.35, 0.0, edge) * 0.6);      // thinner, yellower toward the margin
  float tr = max(-NdL, 0.0) * 0.62 + 0.14;
  col += transC * sun * tr * thick * 0.082 * (underside ? 0.85 : 1.0);
  // the sky comes through the blade as well: this is why a leaf in shade is still green and not black
  // (on the sunlit side that sky is the bright warm haze around the sun)
  col += transC * mix(vec3(0.5, 0.42, 0.26), mix(uBounce, uSky, 0.75) * 0.5, shadeSide) * thick * (0.25 + 0.75 * ao) * 0.56;
  // lying on the glass, a leaf is wet where it touches: deeper, and nothing of the sky left to mirror
  col = mix(col, col * vec3(0.82, 1.0, 0.7), vPress * 0.6);
  // waxy cuticle + water
  float wet = 0.35 + 0.65 * smoothstep(0.4, 0.7, nA.r + vSeed.y * 0.3);
  float r = clamp(rough * mix(1.0, 0.55, wet) + (nB.r - 0.5) * 0.12, 0.08, 1.0);
  vec3 H = normalize(L + V);
  float NdH = max(dot(N, H), 0.0), NdV = max(dot(N, V), 1e-3);
  float a2 = r * r * r * r;
  float dd = NdH * NdH * (a2 - 1.0) + 1.0;
  float D = a2 / (3.14159 * dd * dd);
  float F = 0.04 + 0.96 * pow(1.0 - max(dot(H, V), 0.0), 5.0);
  col += sun * D * F * max(NdL, 0.0) * 0.25 * (1.0 - vPress);
  vec3 R = reflect(-V, N);
  vec3 skyR = mix(uBounce * 0.6, uSky * 1.6, smoothstep(-0.2, 0.6, R.y));
  float Fv = 0.04 + 0.96 * pow(1.0 - NdV, 5.0);
  col += skyR * Fv * (1.0 - r) * ao * 0.9 * (1.0 - vPress);

  // ---------------------------------------------------------------- air
  float hz = 1.0 - exp(-dBehind * uHazeDensity);
  vec3 rd = normalize(ray);
  vec3 hazeC = hazeColor(rd, uHaze);
  col = mix(col, hazeC, hz);
  gl_FragColor = vec4(max(col, 0.0), q);
#endif
}`,Ot={monstera:0,monsteraLo:0,fern:1,fernLo:1,paddle:2,paddleLo:2,heart:3,blade:4,palm:5,palmLo:5,orchid:6,bloom:6,heliconia:6};function kt(t,n){let r=r=>new e({vertexShader:Et,fragmentShader:Dt,defines:r?{LEAF_TYPE:t,SHADOW_PASS:1}:{LEAF_TYPE:t},uniforms:n,side:2,colorWrite:!r});return{material:r(!1),shadowMaterial:r(!0)}}var At=`
attribute vec2 aAux;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec2 vAux;
${I}
void main(){
  vAux = aAux;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  // nothing passes through glass
  float mx = -1e9; vec3 nm = vec3(0.0);
  for (int i = 0; i < 5; i++) {
    float sd = dot(HULL[i].xyz, wp.xyz) - HULL[i].w;
    if (sd > mx) { mx = sd; nm = HULL[i].xyz; }
  }
  wp.xyz += nm * max(0.0, 0.004 - mx);
  vWorld = wp.xyz;
  vNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`,jt=`
precision highp float;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec2 vAux;
uniform sampler2D tNoise;
uniform vec3 uSky, uBounce, uHaze;
uniform float uHazeDensity, uSunScale;
${k}
${I}
${z}
void main(){
#ifdef SHADOW_PASS
  gl_FragColor = vec4(1.0);
#else
  vec3 N = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 ray = vWorld - cameraPosition;
  float rl = length(ray);
  vec3 V = -ray / rl;
  int kind = int(vAux.y + 0.5);
  // bark runs with the trunk: stretched along Y, wrapped around it by whichever horizontal axis the face looks along
  vec2 around = abs(N.x) > abs(N.z) ? vec2(vWorld.z, vWorld.y) : vec2(vWorld.x, vWorld.y);
  vec4 n1 = texture2D(tNoise, around * vec2(1.1, 0.23));
  vec4 n2 = texture2D(tNoise, around * vec2(6.3, 0.9) + 0.37);
  vec4 n3 = texture2D(tNoise, around * vec2(17.0, 9.0));
  vec3 alb; float rough = 0.8; float hgt = 0.0;
  if (kind == 0) {
    // plates of bark split by dark fissures; lichen in pale islands; moss on the weather side and toward the foot
    float fis = smoothstep(0.38, 0.56, n2.g + (n3.g - 0.5) * 0.25);
    alb = mix(vec3(0.028, 0.022, 0.015), mix(vec3(0.09, 0.07, 0.048), vec3(0.16, 0.135, 0.1), n1.g), fis);
    alb = mix(alb, vec3(0.2, 0.22, 0.16) * (0.7 + 0.5 * n3.r), smoothstep(0.66, 0.74, n1.r + n3.g * 0.2) * fis * 0.8);
    float mossK = smoothstep(0.52, 0.75, n1.a * 0.6 + n2.r * 0.5 + 0.3 * smoothstep(2.2, 0.0, vWorld.y) + 0.25 * N.x);
    alb = mix(alb, mix(vec3(0.014, 0.04, 0.008), vec3(0.04, 0.09, 0.014), n3.g), mossK * 0.85);
    hgt = fis * 0.6 + n3.g * 0.3 + mossK * 0.3;
    rough = mix(0.75, 0.95, mossK);
  } else if (kind == 1) {
    alb = mix(vec3(0.03, 0.022, 0.014), vec3(0.085, 0.07, 0.045), n2.g) * (0.7 + 0.6 * n1.g);
    hgt = n2.g * 0.4;
    rough = 0.7;
  } else if (kind == 2) {
    vec4 s1 = texture2D(tNoise, vWorld.xz * 1.3 + vWorld.y * 0.7);
    vec4 s2 = texture2D(tNoise, vWorld.xz * 7.0 + vWorld.y * 3.0);
    alb = mix(vec3(0.045, 0.043, 0.04), vec3(0.14, 0.13, 0.115), s1.g) * (0.7 + 0.5 * s2.g);
    alb = mix(alb, vec3(0.21, 0.22, 0.17), smoothstep(0.7, 0.78, s1.r + s2.g * 0.2) * 0.7);                 // lichen
    float mossK = smoothstep(0.35, 0.75, N.y * 0.8 + s1.a * 0.5 + s2.g * 0.25 - 0.2);
    alb = mix(alb, mix(vec3(0.015, 0.045, 0.008), vec3(0.05, 0.11, 0.015), s2.g), mossK * 0.9);
    hgt = s2.g * 0.5 + s1.g * 0.4;
    rough = mix(0.4, 0.95, mossK);
  } else {
    alb = mix(vec3(0.05, 0.11, 0.025), vec3(0.09, 0.07, 0.03), n2.g) * (0.75 + 0.5 * n1.g);
    rough = 0.5;
    // (stems are thin and half lit through: never black against the fog)
    alb += vec3(0.02, 0.035, 0.008);
  }
  {
    vec3 dpx = dFdx(vWorld), dpy = dFdy(vWorld);
    float dhx = dFdx(hgt), dhy = dFdy(hgt);
    vec3 r1 = cross(dpy, N), r2 = cross(N, dpx);
    float dt = dot(dpx, r1);
    N = normalize(abs(dt) * N - 0.004 * sign(dt) * (r1 * dhx + r2 * dhy));
  }
  float q = paneQ(cameraPosition, vWorld);
  float dBehind = rl * q;
  vec3 Ps = vWorld + SUN_DIR * 0.04 + N * 0.02;
  float vis = dBehind < 0.7 ? shadowHard(Ps) : shadow1(Ps);
  float shadeSide = smoothstep(HW - 0.3, HW + 0.3, vWorld.x) * smoothstep(ZE - 1.5, ZE + 0.5, vWorld.z);
  vis *= mix(1.0, uSunScale, shadeSide);
  vec3 sun = SUN_COL * vis;
  float NdL = max(dot(N, SUN_DIR), 0.0);
  float ao = mix(0.45, 1.0, smoothstep(0.0, 1.6, vWorld.y)) * (0.75 + 0.25 * N.y);
  vec3 col = alb * (sun * NdL * 0.6 + mix(uBounce, uSky, 0.5 + 0.5 * N.y) * ao);
  // the garden's own lit air fills every shadow out here: wood is brown in it, never black
  col += alb * mix(vec3(0.5, 0.42, 0.26), mix(uBounce, uSky, 0.75) * 0.5, shadeSide) * (0.45 + 0.55 * ao);
  // everything out here is damp
  vec3 H = normalize(SUN_DIR + V);
  float F = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  col += sun * pow(max(dot(N, H), 0.0), mix(180.0, 16.0, rough)) * NdL * (1.0 - rough) * 0.8;
  col += mix(uBounce, uSky * 1.4, smoothstep(-0.2, 0.6, reflect(-V, N).y)) * F * (1.0 - rough) * ao * 0.7;
  float hz = 1.0 - exp(-dBehind * uHazeDensity);
  col = mix(col, hazeColor(-V, uHaze), hz);
  gl_FragColor = vec4(max(col, 0.0), q);
#endif
}`;function Mt(t){let n=n=>new e({vertexShader:At,fragmentShader:jt,defines:n?{SHADOW_PASS:1}:{},uniforms:t,colorWrite:!n});return{material:n(!1),shadowMaterial:n(!0)}}var Nt=`
varying vec3 vDir;
void main(){
  vec4 v = inverse(projectionMatrix) * vec4(position.xy, 1.0, 1.0);
  vDir = (inverse(viewMatrix) * vec4(v.xyz / v.w, 0.0)).xyz;
  gl_Position = vec4(position.xy, 1.0, 1.0);
}`,Pt=`
vec3 skyColor(vec3 d){
  float e = d.y;
  vec2 dh = normalize(d.xz + 1e-5), lh = normalize(SUN_DIR.xz);
  float az = dot(dh, lh);
  float sd = max(dot(d, SUN_DIR), 0.0);
  vec3 zen = vec3(0.16, 0.30, 0.52) * 1.5;
  vec3 hSun = vec3(2.4, 1.5, 0.72);
  vec3 hAnti = vec3(0.34, 0.42, 0.52);
  vec3 hor = mix(hAnti, hSun, pow(0.5 + 0.5 * az, 2.5));
  vec3 c = mix(hor, zen, pow(smoothstep(-0.02, 0.7, e), 0.55));
  // thin high cloud catching the last light
  vec2 cp = d.xz / max(e + 0.25, 0.08);
  float cl = fbm(cp * 0.9 + vec2(3.1, 0.0), 4);
  cl = smoothstep(0.5, 0.82, cl) * smoothstep(0.02, 0.3, e);
  c = mix(c, mix(vec3(1.5, 1.25, 1.0), vec3(3.4, 2.1, 1.1), pow(0.5 + 0.5 * az, 2.0)), cl * 0.55);
  c += SUN_COL * (0.02 * pow(sd, 6.0) + 0.16 * pow(sd, 48.0) + 3.5 * smoothstep(0.9993, 0.99975, sd));
  return c;
}
// The forest beyond the planting, as four curtains of trees one behind the other. Each is a ragged canopy on bare
// trunks above an understorey; each stands deeper in the garden's lit air than the one in front, so the far ones are
// pale and warm toward the sun and the near ones are dark. This is what gives the garden its distance.
float canopyLayer(float ang, float e, float fi, out float crownLit){
  float o = fi * 17.3;
  float top = mix(0.56, 0.2, fi / 3.0) + 0.2 * (fbm(vec2(ang * mix(2.1, 4.5, fi / 3.0) + o, 1.7 + o), 4) - 0.5) * mix(1.4, 0.9, fi / 3.0);
  // crowns are lumps: domes of different sizes pushed up out of the line
  float lump = fbm(vec2(ang * 13.0 + o, 3.0), 3);
  top += 0.07 * lump * lump;
  float thick = mix(0.2, 0.11, fi / 3.0) * (0.6 + 0.8 * fbm(vec2(ang * 5.0 + o, 9.0), 2));
  float rag = (fbm(vec2(ang * 47.0 + o, e * 41.0), 4) - 0.5) * 0.085;
  float crown = smoothstep(top + 0.006, top - 0.006, e + rag) * smoothstep(top - thick - 0.03, top - thick + 0.03, e + rag * 1.6);
  // sky holes inside the crown
  crown *= smoothstep(0.34, 0.44, fbm(vec2(ang * 29.0 + o, e * 33.0 + 5.0), 3) + 0.25 * smoothstep(top - thick, top, e));
  crownLit = smoothstep(top - 0.09, top, e + rag);                       // the upper edge of a crown catches the light
  // trunks
  float n = mix(46.0, 20.0, fi / 3.0);
  float cell = ang * n + o;
  vec2 h = hash22(vec2(floor(cell), fi + 3.0));
  float lean = (h.y - 0.5) * 0.5 * (e - 0.1);
  float w = mix(0.035, 0.11, h.x * h.x) * mix(0.6, 1.0, fi / 3.0);
  float trunk = step(0.42, h.y + h.x * 0.3) * smoothstep(w, w * 0.6, abs(fract(cell) - 0.5 + lean)) * step(e, top - thick * 0.5);
  // understorey
  float ut = mix(0.1, -0.02, fi / 3.0) + 0.09 * fbm(vec2(ang * 9.0 + o, 4.0), 4) + rag * 0.5;
  float under = smoothstep(ut + 0.008, ut - 0.008, e);
  return max(max(crown, trunk), under);
}
vec3 backdrop(vec3 d){
  vec3 c = skyColor(d);
  float ang = atan(d.z, d.x);
  float e = asin(clamp(d.y, -1.0, 1.0));
  float az = dot(normalize(d.xz + 1e-5), normalize(SUN_DIR.xz));
  float sd = max(dot(d, SUN_DIR), 0.0);
  // the air between the curtains: gold toward the sun, blue-green away from it
  vec3 air = mix(vec3(0.085, 0.125, 0.12), vec3(1.25, 0.8, 0.34), pow(0.5 + 0.5 * az, 3.0)) * (0.75 + 0.9 * pow(sd, 4.0));
  air *= mix(1.0, 0.55, smoothstep(0.0, 0.7, e));
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float lit;
    float m = canopyLayer(ang, e, fi, lit);
    float depth = 1.0 - fi / 3.0;                                          // 1 = the farthest curtain
    vec3 leafC = mix(vec3(0.011, 0.03, 0.013), vec3(0.05, 0.085, 0.022), lit * (0.3 + 0.7 * pow(0.5 + 0.5 * az, 2.0)));
    leafC += vec3(1.1, 0.75, 0.2) * 0.05 * lit * pow(sd, 3.0);             // rim light on the crowns around the sun
    vec3 lc = mix(leafC, air, 0.2 + 0.72 * depth);
    c = mix(c, lc, m);
    // a breath of lit air in front of each curtain
    c = mix(c, air, 0.06 * (1.0 - smoothstep(0.0, 0.5, e)));
  }
  return c;
}`,Ft=`#define SKY_EL0 -0.38
#define SKY_EL1 1.2
`,It=`
precision highp float;
${Ft}
varying vec2 vUv;
${k}
${T}
${fe}
${I}
${Pt}
void main(){
  float az = (vUv.x - 0.5) * 6.2831853;
  float el = mix(SKY_EL0, SKY_EL1, vUv.y);
  vec3 d = vec3(cos(az) * cos(el), sin(el), sin(az) * cos(el));
  gl_FragColor = vec4(backdrop(d), 1.0);
}`,Lt=`
precision highp float;
${Ft}
varying vec3 vDir;
uniform sampler2D tSky;
void main(){
  vec3 d = normalize(vDir);
  vec2 uv = vec2(atan(d.z, d.x) / 6.2831853 + 0.5, (asin(clamp(d.y, -1.0, 1.0)) - SKY_EL0) / (SKY_EL1 - SKY_EL0));
  gl_FragColor = vec4(textureLod(tSky, uv, 0.0).rgb, 0.9995);
}`,Rt=`
varying vec3 vWorld;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`,V={x:1.55,z:-20.1,rx:1.9,rz:1.25},zt=e=>{let t=-14-e;return .05+.55*Math.sin(t*.55)-.165*t},Bt=`
precision highp float;
${Ft}
varying vec3 vWorld;
uniform sampler2D tNoise;
uniform sampler2D tSky;
uniform vec3 uSky, uBounce, uHaze;
uniform float uHazeDensity, uSunScale, uTime;
${k}
${I}
${z}
const vec2 POOL_C = vec2(${V.x.toFixed(3)}, ${V.z.toFixed(3)});
const vec2 POOL_R = vec2(${V.rx.toFixed(3)}, ${V.rz.toFixed(3)});
float pathX(float z){ float t = ZE - z; return 0.05 + 0.55 * sin(t * 0.55) - 0.165 * t; }
vec3 skyAt(vec3 d){
  vec2 uv = vec2(atan(d.z, d.x) / 6.2831853 + 0.5, (asin(clamp(d.y, -1.0, 1.0)) - SKY_EL0) / (SKY_EL1 - SKY_EL0));
  return textureLod(tSky, uv, 0.0).rgb;
}
void main(){
  vec2 p = vWorld.xz;
  vec3 ray = vWorld - cameraPosition;
  float rl = length(ray);
  vec3 V = -ray / rl;
  // (how big a pixel is on the ground: detail is faded out before it turns to noise)
  float fw = rl * 0.0009 / max(V.y, 0.06);
  vec4 n1 = texture2D(tNoise, p * 0.11);
  vec4 n2 = texture2D(tNoise, p * 0.83 + 0.21);
  vec4 n3 = texture2D(tNoise, p * 4.7);
  float fine = smoothstep(0.02, 0.004, fw);
  // damp soil, cushions of moss, a litter of dead leaves
  vec3 soil = mix(vec3(0.008, 0.006, 0.004), vec3(0.024, 0.017, 0.01), n2.g) * (0.8 + 0.4 * n3.g * fine);
  float mossK = smoothstep(0.36, 0.58, n1.r + n2.r * 0.35 + (n3.g - 0.5) * 0.2 * fine);
  vec3 moss = mix(vec3(0.006, 0.02, 0.004), vec3(0.02, 0.05, 0.007), n3.g * fine + n2.a * 0.4);
  vec3 alb = mix(soil, moss, mossK);
  float litter = smoothstep(0.64, 0.72, n3.r) * smoothstep(0.4, 0.62, n2.g + n1.g * 0.4) * fine;
  alb = mix(alb, mix(vec3(0.05, 0.028, 0.01), vec3(0.09, 0.06, 0.018), n3.a), litter * 0.7);
  vec3 N = normalize(vec3((n3.g - 0.5) * 0.5 * fine + (n2.g - 0.5) * 0.25, 1.0, (n3.r - 0.5) * 0.5 * fine + (n2.r - 0.5) * 0.25));
  float rough = 0.85;
  float wetK = 0.4 + 0.6 * n2.r;

  // ---- the path: worn stepping stones sunk in moss, winding away from the end pane
  float dPath = abs(p.x - pathX(p.y));
  float onPath = smoothstep(0.62, 0.3, dPath) * smoothstep(ZE + 0.2, ZE - 0.4, p.y) * smoothstep(ZE - 15.0, ZE - 11.0, p.y);
  float stone = 0.0;
  if (onPath > 0.01) {
    vec2 sp = p * 0.17 + 0.3;
    float a = texture2D(tNoise, sp).a;
    float e = 2.0 / 256.0;
    vec2 gr = vec2(texture2D(tNoise, sp + vec2(e, 0.0)).a, texture2D(tNoise, sp + vec2(0.0, e)).a) - a;
    stone = smoothstep(0.5, 0.44, a + (n3.g - 0.5) * 0.05) * onPath;
    vec3 sc = mix(vec3(0.07, 0.066, 0.058), vec3(0.15, 0.14, 0.12), n2.g) * (0.7 + 0.5 * n3.r);
    sc = mix(sc, vec3(0.03, 0.06, 0.016), smoothstep(0.5, 0.8, n3.g + smoothstep(0.36, 0.5, a)) * 0.7);      // moss creeping in from the joints
    alb = mix(alb, sc, stone);
    N = normalize(mix(N, vec3(gr.x * 9.0 + (n3.g - 0.5) * 0.15, 1.0, gr.y * 9.0 + (n3.r - 0.5) * 0.15), stone));
    rough = mix(rough, 0.35, stone);
    mossK *= 1.0 - stone;
    alb = mix(alb, moss * 1.3, (1.0 - stone) * onPath * 0.8);
  }

  // ---- the pool
  vec2 pq = (p - POOL_C) / POOL_R;
  float pd = (length(pq) - 1.0 + (n1.g - 0.5) * 0.35 + (n2.g - 0.5) * 0.08) * 1.2;      // < 0 in the water (≈ metres)
  float bank = smoothstep(0.55, 0.0, pd);
  // (the bank is wet stone and black mud)
  alb = mix(alb, mix(vec3(0.02, 0.017, 0.012), vec3(0.085, 0.08, 0.07), smoothstep(0.5, 0.36, texture2D(tNoise, p * 0.31).a)), bank * 0.85);
  rough = mix(rough, 0.3, bank);
  wetK = max(wetK, bank);

  float vis = shadowHard(vWorld + vec3(0.0, 0.02, 0.0));
  vis *= mix(1.0, uSunScale, smoothstep(HW - 0.3, HW + 0.3, vWorld.x) * smoothstep(ZE - 1.5, ZE + 0.5, vWorld.z));
  vec3 sun = SUN_COL * vis;
  vec3 col = alb * (sun * max(dot(N, SUN_DIR), 0.0) * 0.6 + uSky * 0.45 + uBounce * 0.3);
  col += moss * sun * 0.1 * mossK;                                                       // moss glows a little when the sun is in it
  // wet sheen
  float F = 0.03 + 0.6 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  vec3 R = reflect(-V, N);
  col += mix(uSky, skyAt(R), 1.0 - rough) * F * 0.5 * wetK * (1.0 - rough * 0.6);
  vec3 H = normalize(SUN_DIR + V);
  col += sun * pow(max(dot(N, H), 0.0), mix(20.0, 260.0, 1.0 - rough)) * (1.0 - rough) * 1.5 * wetK;

  if (pd < 0.0) {
    // still water, a hand deep at the edge: the sky and the far trees in it, the sun where a ripple turns, and the
    // lit bottom showing through wherever the mirror is weak
    vec2 rp = p * 2.6 + vec2(uTime * 0.021, uTime * 0.013);
    vec2 rip = (texture2D(tNoise, rp).rg - 0.5) * 0.05 + (texture2D(tNoise, rp * 3.1 - uTime * 0.02).rg - 0.5) * 0.025;
    vec3 Nw = normalize(vec3(rip.x, 1.0, rip.y));
    vec3 Rw = reflect(-V, Nw);
    Rw.y = abs(Rw.y);
    float Fw = 0.02 + 0.98 * pow(1.0 - max(dot(Nw, V), 0.0), 5.0);
    float depth = smoothstep(0.0, -0.7, pd);
    vec3 bottom = mix(vec3(0.05, 0.045, 0.02), vec3(0.008, 0.016, 0.008), depth) * (sun * 0.5 + uSky * 0.5);
    bottom += vec3(0.5, 0.42, 0.12) * sun * 0.03 * (0.5 + 0.5 * sin(p.x * 23.0 + rip.x * 90.0 + uTime * 0.6) * sin(p.y * 19.0 + rip.y * 90.0)) * (1.0 - depth);   // caustics in the shallows
    vec3 water = mix(bottom, skyAt(Rw), Fw);
    water += sun * (pow(max(dot(Rw, SUN_DIR), 0.0), 900.0) * 6.0 + pow(max(dot(Rw, SUN_DIR), 0.0), 40.0) * 0.06);
    // lily pads
    vec2 lp = p * 0.5 + 0.7;
    float la = texture2D(tNoise, lp).a;
    vec2 lid = floor(lp * 16.0);
    float pad = smoothstep(0.3, 0.27, la) * step(0.45, hash12(lid + 3.0)) * smoothstep(-0.12, -0.3, pd);
    vec3 padC = mix(vec3(0.03, 0.1, 0.02), vec3(0.07, 0.17, 0.03), n3.g) * (sun * 0.55 + uSky * 0.5) + sun * 0.02;
    water = mix(water, padC, pad);
    col = mix(col, water, smoothstep(0.0, -0.03, pd));
  }
  float q = paneQ(cameraPosition, vWorld);
  float hz = 1.0 - exp(-rl * q * uHazeDensity);
  vec3 hazeC = hazeColor(normalize(ray), uHaze);
  gl_FragColor = vec4(mix(col, hazeC, hz), q);
}`;function Vt(t){let n=new ce(3072,768,{type:ae,format:S,minFilter:d,magFilter:d,wrapS:C,wrapT:me,depthBuffer:!1,generateMipmaps:!1}),r=new ue(It);r.render(t,n),r.dispose(),t.setRenderTarget(null);let i=new re;i.setAttribute(`position`,new le(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));let a=new e({vertexShader:Nt,fragmentShader:Lt,uniforms:{tSky:{value:n.texture}},depthTest:!0,depthWrite:!1,depthFunc:3}),o=new s(i,a);return o.frustumCulled=!1,o.renderOrder=1e4,{mesh:o,texture:n.texture,dispose(){n.dispose(),i.dispose(),a.dispose()}}}function Ht(){let t=new u(M*2,18);t.rotateX(-Math.PI/2);let n=new e({vertexShader:`void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`void main(){ gl_FragColor = vec4(0.02, 0.028, 0.016, 0.9995); }`}),r=new s(t,n);return r.position.set(0,L-.004,-5),r.renderOrder=-1e4,r.frustumCulled=!1,r}function Ut(t,n){let r=new u(60,60,1,1);r.rotateX(-Math.PI/2);let i=new e({vertexShader:Rt,fragmentShader:Bt,uniforms:{...t,tSky:{value:n}}}),a=new s(r,i);return a.position.set(0,-.02,-8),a}var Wt=(e,t,n=new j)=>n.set(Math.cos(e)*Math.cos(t),Math.sin(t),Math.sin(e)*Math.cos(t)),H=(e,t,n)=>new j(e,t,n),Gt=[Kt,qt,Yt,Xt];function Kt(e){let t=e.rnd;for(let n of[-1,1]){let r=n<0?0:Math.PI,i=e=>n*(M+e);for(let a=2.5;a>-14.6;--a){let o=Math.round(-a),s=Math.round((n>0?2.6:1.7)*1+t()*1.4);for(let n=0;n<s;n++){let n=.1+t()*t()*.75,r=t()<.5?t()*.5:.5+t()*1.9,o=H(i(n),r,a+(t()-.5)*1);e.fern(o,6+Math.floor(t()*5),.5+t()*.45,{lo:n>.3}),r>.5&&e.trunk([[i(n+.3),-.1,o.z+.05],[i(n+.16)+(t()-.5)*.06,r*.55,o.z],[i(n+.03),r-.03,o.z]],.03,.018,6,3)}if(t()<(n<0?.62:.4)*1+.1){let n=.14+t()*.4,o=t()*1.25,s=H(i(n),o,a+(t()-.5)*.9);e.monstera(s,r,4+Math.floor(t()*5),.34+t()*.22),o>.3&&e.trunk([[i(n+.25),-.1,s.z],[i(n+.12),o*.6,s.z+.04],[i(n+.02),o,s.z]],.03,.018,6,3)}t()<.55&&e.paddle(H(i(.2+t()*.8),t()*.25,a+(t()-.5)),5+Math.floor(t()*5),.5+t()*.4);let c=Math.round(2+t()*2);for(let n=0;n<c;n++)e.grass(H(i(.05+t()*.9),0,a+(t()-.5)),8+Math.floor(t()*8),.45+t()*.6);for(let n=0;n<2;n++){let n=H(i(.8+t()*2.2),t()*.4,a+(t()-.5)*1.2),r=t();r<.34?e.monstera(n,t()*6.28,5+Math.floor(t()*4),.45+t()*.3,{lean:0}):r<.62?e.paddle(n,6+Math.floor(t()*5),.75+t()*.5):e.fern(n.setY(.3+t()*1.4),7+Math.floor(t()*5),.8+t()*.5,{lo:!0})}t()<.6&&e.palm(H(i(.9+t()*3.2),0,a+(t()-.5)),.8+t()*t()*4.2,6+Math.floor(t()*3),1.3+t()*.9,.3),o%3==(n<0?0:1)&&e.palm(H(i(.7+t()*1.1),0,a+(t()-.5)),3.7+t()*1.3,8,2+t()*.6,.4);for(let n=0;n<2;n++){let n=H(i(2.6+t()*3.2),1.2+t()*4.5,a+(t()-.5)*1.4);e.monstera(n,t()*6.28,4+Math.floor(t()*3),.7+t()*.6,{lean:0,lo:!0})}}}}function qt(e){let t=e.rnd;for(let[t,n,r,i,a,o,s]of at)e.press(t,n,r,i,a,o,s);let n=(n,r,i,a,o)=>{let s=[],c=r;for(let e=0;e<=7;e++){let n=e/7;c+=(t()-.5)*a,s.push([c,.02+(i-.02)*n**.9])}e.vine(n,s,o)};for(let e of[3.3,5.6,6.35,9.2,11.6,13.7])n(0,e+(t()-.5)*.3,1.3+t()*1.5,.3,{size:.085+t()*.05,blooms:e===6.35||e===11.6?9:e===3.3?5:0});for(let e of[2.5,4.9,7.6,10.4,12.3,14.1])n(1,e+(t()-.5)*.3,1.2+t()*1.6,.34,{size:.08+t()*.05,blooms:e===4.9||e===12.3?7:0});n(2,1.85,2.3,.3,{size:.11,blooms:8}),n(2,.2,1.1,.16,{size:.09});for(let n=0;n<9;n++){let n=.15+t()*1.6;e.fern(H(-2.6+t()*5.2,t()<.6?t()*.3:.5+t()*1.2,-14-n),7+Math.floor(t()*5),.55+t()*.5,{lo:n>.7})}e.monstera(H(.95,.5,-14.3),-Math.PI/2,7,.42),e.monstera(H(-1.3,.2,-14.9),-Math.PI/2,6,.5),e.monstera(H(1.7,0,-16.2),0,7,.6,{lean:0});for(let n=0;n<7;n++)e.paddle(H(-3.5+t()*7,0,-15.2-t()*4),6+Math.floor(t()*5),.7+t()*.6);for(let n=0;n<26;n++){let n=-3+t()*6,r=.1+t()*4,i=9+Math.floor(t()*8),a=.5+t()*.7;n>-1.8&&n<2&&r<1.6&&(r=1.6+r*.5),a*=Math.min(1,.45+r*.35),e.grass(H(n,0,-14-r),i,a)}for(let n=0;n<12;n++){let n=(t()<.5?-1:1)*(.9+t()*4.2);e.palm(H(n,0,-16.5-t()*8),1.2+t()*4.8,8+Math.floor(t()*3),1.5+t()*1,.5)}for(let n=0;n<16;n++)e.monstera(H(-5+t()*10,1.5+t()*4.5,-18-t()*7),t()*6.28,4+Math.floor(t()*3),.7+t()*.7,{lean:0,lo:!0});for(let n=0;n<7;n++){let n=-3.2+t()*6.4,r=-15.5-t()*6;e.trunk([[n,6.5,r],[n+(t()-.5)*.5,4,r+(t()-.5)*.4],[n+(t()-.5)*.9,2.2+t(),r+(t()-.5)*.5],[n+(t()-.5)*1.2,3.5+t()*2,r+.6]],.016,.012,5,1)}let r=Math.hypot(R-F,M);for(let n=0;n<46;n++){let n=t()<.5?-1:1,i=t(),a=n*M*(1-i),o=F+(R-F)*i,s=new j(n*(R-F)/r,M/r,0),c=H(a,o,1-t()*15).addScaledVector(s,-.01),l=t()*6.28,u=new j(0,0,1).applyAxisAngle(s,l),d=t()<.55?`heart`:`paddle`;e.leaf(d,c,u,s.clone().multiplyScalar(t()<.5?1:-1),d===`heart`?.09+t()*.1:.2+t()*.25,{pin:1,sen:.5+t()*.5,ao:1})}}var Jt=[[-2.6,.5,8.4,.15],[-3.4,-1.8,9.2,.19],[-2.35,-3.9,7.8,.12],[-4.6,-5.2,9,.22],[-2.9,-8.6,8.2,.14],[-3.6,-11.6,9.4,.18],[-2.5,-11.2,7.6,.1],[-5.5,-14.5,9,.2],[-3.1,-13.6,8,.13],[-6,-8,9.5,.24],[-5.8,-2.5,9,.2],[2.7,-.5,8,.16],[3.6,-3.2,9,.2],[2.45,-5.6,7.6,.11],[4.4,-7.5,9.2,.23],[2.9,-9.8,8.2,.14],[3.9,-12.2,9,.19],[5.5,-5,9.4,.22],[5.8,-10.5,9,.2],[-2.5,-16.7,8.6,.17],[3.7,-17.3,9,.2],[-3.7,-20.6,9.4,.24],[-.7,-23.8,9,.19],[4.2,-22.4,9.2,.22],[1.4,-26,9.5,.25],[-5.2,-24,9,.2],[5.6,-26,9,.2],[-2.2,-28,9.5,.24]];function Yt(e){let t=e.rnd2,n=new j(0,1,0),r=new j,i=[];for(let[a,o,s,c]of Jt){let l=(t()-.5)*1,u=(t()-.5)*1,d=[[a,-.25,o],[a+l*.2+(t()-.5)*.12,s*.3,o+u*.2+(t()-.5)*.12],[a+l*.6,s*.65,o+u*.6],[a+l,s,o+u]],f=!1;for(let t=0;t<=16&&!f;t++){let n=t/16,i=Math.min(2,Math.floor(n*3)),a=n*3-i;r.set(d[i][0]+(d[i+1][0]-d[i][0])*a,d[i][1]+(d[i+1][1]-d[i][1])*a,d[i][2]+(d[i+1][2]-d[i][2])*a),f=e.inClearing(r)||e.inQuiet(r)}if(f)continue;e.trunk(d,c,c*.62,10,0,c*.9),i.push([a+l,s,o+u,c]);let p=3+Math.floor(t()*3),m=t()*6.28;for(let n=0;n<p;n++){let r=m+n/p*6.28+(t()-.5)*.6,i=Math.cos(r),s=Math.sin(r),l=.5+t()*.7;e.trunk([[a+i*c*.5,.5+t()*.35,o+s*c*.5],[a+i*(c+l*.4),.16,o+s*(c+l*.4)],[a+i*(c+l),-.08,o+s*(c+l)]],c*.5,c*.14,5,0)}let h=H(a+l,s,o+u),g=t()<.5,_=g?9:12,v=t()*6.28;for(let i=0;i<_;i++)Wt(v+i/_*6.28+(t()-.5)*.5,g?-.25+t()*.9:-.5+t()*1.2,r),g?e.leaf(`palmLo`,h,r,n,2.3+t()*.9,{roll:(t()-.5)*.4}):e.leaf(`monsteraLo`,h.clone().addScaledVector(r,.5+t()*.8),r,H(-r.x*.5,1,-r.z*.5),1+t()*.7,{roll:(t()-.5)*.8});let y=2+Math.floor(t()*5);for(let n=0;n<y;n++){let n=t()*6.28,r=.25+t()*1.1,i=h.x+Math.cos(n)*r,a=h.z+Math.sin(n)*r,o=s-.4-t()*1.2,c=t()<.45?-.05:.5+t()*2.4,l=(t()-.5)*.25;e.trunk([[i,o,a],[i+l,o+(c-o)*.45,a+l*.6],[i+l*.6,c+(o-c)*.12,a-l*.5],[i+l*.7,c,a-l*.4]],.011-t()*.004,.005,4,1)}if(t()<.75){let n=t()*6.28;e.fern(H(a+l*.15+Math.cos(n)*c,1.1+t()*2.4,o+u*.15+Math.sin(n)*c),5+Math.floor(t()*4),.45+t()*.3,{lo:!0,el:.5})}}for(let n=0;n<i.length-1;n++){let r=i[n],a=i[(n+1+Math.floor(t()*2))%i.length],o=Math.hypot(r[0]-a[0],r[2]-a[2]);if(o>4.6||o<1)continue;let s=1.5+t()*2.5,c=[(r[0]+a[0])/2+(t()-.5)*.4,Math.min(r[1],a[1])-1.2-s,(r[2]+a[2])/2+(t()-.5)*.4];e.trunk([[r[0],r[1]-1.2,r[2]],[(r[0]*3+a[0])/4,c[1]+s*.35,(r[2]*3+a[2])/4],c,[(r[0]+a[0]*3)/4,c[1]+s*.3,(r[2]+a[2]*3)/4],[a[0],a[1]-1.5,a[2]]],.014,.012,5,1)}for(let n of[-1,1])for(let r=2;r>-15;r-=1.25)for(let i=0;i<2;i++){let i=H(n*(M+3+t()*5.2),t()*.3,r+(t()-.5)*1.2),a=t();a<.35?e.fern(i.setY(.2+t()*.9),7+Math.floor(t()*4),.9+t()*.6,{lo:!0}):a<.65?e.monstera(i,t()*6.28,5+Math.floor(t()*3),.6+t()*.4,{lean:0,lo:!0}):a<.85?e.palm(i,.4+t()*1.6,6,1.2+t()*.7,.3,!0):e.grass(i,10,.7+t()*.6)}for(let n=0;n<17;n++){let r=n/17*6.28+t()*.25,i=1.02+t()*.16;e.rock(V.x+Math.cos(r)*V.rx*i,-.02,V.z+Math.sin(r)*V.rz*i,.1+t()*t()*.3,t)}for(let n=0;n<14;n++){let n=-14.8-t()*10;e.rock(zt(n)+(t()<.5?-1:1)*(.55+t()*.35),-.02,n,.07+t()*.16,t)}for(let n of[-1,1])for(let r=0;r<9;r++)e.rock(n*(M+.32+t()*.5),-.03,.5-t()*14,.1+t()*.17,t);for(let n=0;n<5;n++)e.rock(-M+.2+t()*(M*2-.4),-.03,-14.3-t()*.5,.09+t()*.13,t);for(let n=0;n<13;n++){let n=t()*6.28,r=1.12+t()*.3;e.grass(H(V.x+Math.cos(n)*V.rx*r,0,V.z+Math.sin(n)*V.rz*r),10+Math.floor(t()*8),.7+t()*.7)}for(let n=0;n<14;n++){let n=-15.5-t()*11,r=zt(n)+(t()<.5?-1:1)*(.8+t()*1.6);t()<.6?e.fern(H(r,t()*.25,n),7+Math.floor(t()*4),.6+t()*.5,{lo:n<-18}):e.paddle(H(r,0,n),5+Math.floor(t()*4),.6+t()*.5)}}function Xt(e){let t=e.rnd2,n=new j,r=(r,i,a,o,s)=>{let c=r.clone().addScaledVector(i,o*.55).add(H((t()-.5)*o*.5,o*.45,(t()-.5)*o*.5)),l=r.clone().lerp(c,.5).add(H(0,o*.3,0));e.trunk([r.toArray(),l.toArray(),c.toArray()],.0035,.002,4,3);let u=new j;for(let o=0;o<a;o++){let d=.35+.65*(o+.5)/a;u.copy(r).multiplyScalar((1-d)*(1-d)).addScaledVector(l,2*d*(1-d)*1).addScaledVector(c,d*d),u.addScaledVector(i,.012).add(H((t()-.5)*.03,(t()-.5)*.02-.02,(t()-.5)*.03)),n.set((t()-.5)*.5,1,(t()-.5)*.5).normalize(),e.flower(`orchid`,u.clone(),n,i.clone().add(H((t()-.5)*.5,-.15,(t()-.5)*.5)),s*(.8+t()*.35),{roll:(t()-.5)*.5})}},i=H(1,0,0),a=H(-1,0,0),o=H(0,0,1);r(H(-M-.34,1.05,-3.42),i,5,.55,.085),r(H(-M-.2,.95,-6.28),i,4,.5,.08),r(H(-M-.16,1.35,-8.66),i,5,.42,.075),r(H(-M-.3,.8,-11.7),i,6,.7,.09),r(H(M+.22,1.25,-10.05),a,5,.5,.08),r(H(M+.3,.9,-2.3),a,4,.55,.085),r(H(-.62,1,-14.42),o,6,.6,.09),r(H(.92,1.55,-14.6),o,4,.45,.08);for(let[n,r,s,c,l]of[[-M-.75,1.75,-4.6,.55,i],[-M-.5,1.55,-10.35,.5,i],[M+.6,1.65,-8.2,.5,a],[-1.15,1.9,-15.35,.6,o],[2.2,2,-16.7,.65,o],[-2.9,1.7,-18.2,.6,o]]){let i=H(n,r,s);e.paddle(H(n-l.x*.25,0,s-l.z*.25),6,.85+t()*.3),e.flower(`heliconia`,i,H((t()-.5)*.12,1,(t()-.5)*.12).normalize(),l,c,{roll:t()*.6})}for(let r=0;r<26;r++){let r=-14.7-t()*3.2,i=H(zt(r)+(t()<.5?-1:1)*(.5+t()*.9),.25+t()*.8,r);n.set(t()-.5,t()-.2,t()-.5).normalize(),e.flower(`bloom`,i,n,H((t()-.5)*.6,.5,1),.024+t()*.014)}}var Zt=new j(0,1,0),Qt={fern:[`fernLo`,2.7],monstera:[`monsteraLo`,3.8],paddle:[`paddleLo`,3.8],palm:[`palmLo`,4.5]},$t={monstera:1.1,monsteraLo:0,paddle:.7,heart:.45,blade:0,fern:0,fernLo:0,palm:0,orchid:0,bloom:0,heliconia:0},en=new j,U=new j,tn=new j,nn=new y,rn=new l,W=new j,an=new j,on=new j;function sn(e){let t=-1/0;for(let n=0;n<5;n++)t=Math.max(t,P[n][0]*e.x+P[n][1]*e.y+P[n][2]*e.z-P[n][3]);return t}function cn(e,t){let n=e.elements,r=t.boundingSphere,i=r.radius*Math.max(Math.hypot(n[0],n[1],n[2]),Math.hypot(n[4],n[5],n[6]),Math.hypot(n[8],n[9],n[10])),a=n[0]*r.center.x+n[4]*r.center.y+n[8]*r.center.z+n[12],o=n[1]*r.center.x+n[5]*r.center.y+n[9]*r.center.z+n[13],s=n[2]*r.center.x+n[6]*r.center.y+n[10]*r.center.z+n[14],c=0;for(let e=0;e<5;e++)P[e][0]*a+P[e][1]*o+P[e][2]*s-P[e][3]<i&&c++;if(c<5)return!1;let l=t.attributes.position,u=-1,d=!1,f=0;for(let e=0;e<l.count;e++){let t=l.getX(e),r=l.getY(e),i=l.getZ(e),a=n[0]*t+n[4]*r+n[8]*i+n[12],o=n[1]*t+n[5]*r+n[9]*i+n[13],s=n[2]*t+n[6]*r+n[10]*i+n[14],c=-1e9,p=-1;for(let e=0;e<5;e++){let t=P[e][0]*a+P[e][1]*o+P[e][2]*s-P[e][3];t>c&&(c=t,p=e)}c>=.004||(u<0?u=p:p!==u&&(d=!0),-c>f&&(f=-c))}return d&&f>.02}var ln=class{constructor(){this.items=[]}add(e,t,n,r){this.items.push({m:e.clone(),seed:t,tint:n,key:r})}},un=class e{constructor(e,t){this.ctx=e,this.shared=t,this.scene=new h,this.batches=new Map,this.wood=new ut,this.meshes=[],this.clearings=ot.map(([e,t,n,r,i])=>{if(e<0)return{o:new j(...t),r,len:i};let a=N[e];return{o:new j().copy(a.origin).addScaledVector(a.u,t).addScaledVector(a.v,n),r,len:i}}),this.lods=[],this.lodScale=e.quality.level>=2?1:e.quality.level===1?.75:.5,this.triangles=0}update(e){for(let t of this.sorted){let n=e.position.distanceTo(t.boundingSphere.center);t.renderOrder=Math.round(n*8),t.userData.grass&&(t.visible=n-t.boundingSphere.radius<5.2)}for(let t of this.lods){let n=e.position.distanceTo(t.centre)-t.radius<t.dist*this.lodScale;t.hi.visible=n,t.lo.visible=!n,t.lo.renderOrder=t.hi.renderOrder}}inClearing(e){for(let t of this.clearings){on.subVectors(e,t.o);let n=on.dot(xe);if(n<.12||n>t.len)continue;let r=t.r*(.45+.55*Math.min(1,n/1.2));if(on.addScaledVector(xe,-n).lengthSq()<r*r)return!0}return!1}inQuiet(e,t=0){if(e.z<-14.3&&e.y<2.6){let t=(e.x-V.x)/(V.rx+.25),n=(e.z-V.z)/(V.rz+.25);if(t*t+n*n<1||e.y<.9&&e.z>-26&&Math.abs(e.x-zt(e.z))<.42||e.y>.42&&e.y<2.3&&e.z>-19.6&&e.z<-14.75&&Math.abs(e.x-zt(e.z)-.35)<.5+(-14-e.z)*.16)return!0}for(let[n,r,i,a,o,s]of st){let c=N[n];if(on.subVectors(e,c.origin),-on.dot(c.n)>s+t)continue;let l=on.dot(c.u),u=on.dot(c.v);if(l>r&&l<i&&u>a&&u<o)return!0}return!1}leaf(e,t,n,r,i,a={}){let o=this.rnd;if(U.copy(n).normalize(),!a.hero){let e=Math.max(3,Math.ceil(i/.14));for(let n=0;n<e;n++)if(W.copy(t).addScaledVector(U,i*(n+.6)/e),this.inClearing(W)||this.inQuiet(W))return}tn.copy(r).addScaledVector(U,-r.dot(U)),tn.lengthSq()<1e-6&&tn.set(1,0,0).addScaledVector(U,-U.x),tn.normalize(),en.crossVectors(U,tn),a.roll&&(en.applyAxisAngle(U,a.roll),tn.applyAxisAngle(U,a.roll)),nn.makeBasis(en,U,tn),rn.setFromRotationMatrix(nn),an.set(i*(a.wide??1),i,i),nn.compose(t,rn,an),W.copy(t).addScaledVector(U,i*.5);let s=sn(W),c=ge.clamp(.42+.2*W.y+(s<.25?.25:0)-Math.min(.25,s*.06)+o()*.25,.3,1),l=a.sen??(o()<.07?.6+o()*.4:o()*.3),u=`${e}|${t.z<-14.02?`E`:`${t.x<0?`L`:`R`}${Math.min(6,Math.max(0,Math.floor((2.5-t.z)/2.5)))}`}`,d=this.batches.get(u);d||this.batches.set(u,d=new ln);let f=o();if(a.hero)for(;f*13.7%1<.16;)f=o();d.add(nn,[f,o(),a.phase??o(),a.pin??+(s<.35)],[a.value??.25+o()*.75,a.hue??o()*2-1,l,a.ao??c],s)}press(e,t,n,r,i,a,o={}){let s=N[e],c=new j().copy(s.origin).addScaledVector(s.u,t).addScaledVector(s.v,n).addScaledVector(s.n,-(o.out??.004)),l=new j().addScaledVector(s.v,Math.cos(a)).addScaledVector(s.u,Math.sin(a)).addScaledVector(s.n,-(o.tilt??0)),u=new j().copy(s.n).multiplyScalar(o.back?-1:1);this.leaf(r,c,l,u,i,{pin:o.loose?1:o.hero===2?3:2,roll:o.roll??0,sen:o.sen??this.rnd()*.25,hue:o.hue,value:o.value,ao:1,hero:o.hero||1,phase:this.rnd()})}stalked(e,t,n,r,i,a){W.copy(n).normalize();let o=new j().copy(t).addScaledVector(W,$t[e]*i);this.leaf(e,o,n,r,i,a)}trunk(e,t,n,r=7,i=0,a=0){for(let t of e)if(this.inClearing(W.set(t[0],t[1],t[2]))||this.inQuiet(W))return!1;if(t>.05)for(let t=0;t+1<e.length;t++)for(let n=0;n<6;n++){let r=n/6;if(W.set(e[t][0]+(e[t+1][0]-e[t][0])*r,e[t][1]+(e[t+1][1]-e[t][1])*r,e[t][2]+(e[t+1][2]-e[t][2])*r),this.inQuiet(W,1.9))return!1}let{raw:o}=Tt(e,e=>t+(n-t)*e+a*Math.exp(-e*16),r,null,i);return this.wood.add(o,null),!0}rock(e,t,n,r,i){let a=this.rockShapes[Math.floor(i()*this.rockShapes.length)],o=this.wood,s=o.count,c=i()*6.28,l=Math.cos(c),u=Math.sin(c),d=r*(.8+i()*.5),f=r*(.8+i()*.5),p=r*(.7+i()*.5);for(let r=0;r<a.pos.length;r+=3){let i=a.pos[r]*d,s=a.pos[r+2]*f;o.pos.push(e+i*l-s*u,t+a.pos[r+1]*p,n+i*u+s*l),o.uv.push(0,0),o.aux.push(0,2),o.bend.push(0,0)}for(let e of a.idx)o.idx.push(s+e)}static dir(e,t,n=new j){return n.set(Math.cos(e)*Math.cos(t),Math.sin(t),Math.sin(e)*Math.cos(t))}monstera(t,n,r,i,a={}){let o=this.rnd,s=new j,c=o();for(let l=0;l<r;l++){let u=l<r*(a.lean??.45),d=u?n+(o()-.5)*1.5:o()*Math.PI*2,f=u?.75+o()*.55:.5+o()*.8;e.dir(d,f,s);let p=i*(.7+o()*.55),m=new j(-s.x*.6,1,-s.z*.6);a.lo?this.leaf(`monsteraLo`,t.clone().addScaledVector(s,p*.5),s,m,p,{phase:c+o()*.1,roll:(o()-.5)*.7}):this.stalked(`monstera`,t,s,m,p,{phase:c+o()*.1,roll:(o()-.5)*.7})}}fern(t,n,r,i={}){let a=this.rnd,o=new j,s=i.lo?`fernLo`:`fern`,c=a(),l=a()*6.28;for(let u=0;u<n;u++){let d=l+u/n*Math.PI*2+(a()-.5)*.5,f=(i.el??.75)+(a()-.5)*.7;e.dir(d,f,o),this.leaf(s,t,o,Zt,r*(.65+a()*.6),{phase:c+a()*.15,roll:(a()-.5)*.5,sen:a()<.1?.8:a()*.3})}}paddle(t,n,r){let i=this.rnd,a=new j,o=i();for(let s=0;s<n;s++){let n=i()*Math.PI*2,s=.95+i()*.5;e.dir(n,s,a);let c=new j(-a.x,.6,-a.z);this.stalked(`paddle`,t,a,c,r*(.6+i()*.7),{phase:o+i()*.1,roll:(i()-.5)*1.2,wide:.85+i()*.4})}}grass(t,n,r){let i=this.rnd,a=new j,o=i();for(let s=0;s<n;s++)e.dir(i()*6.28,.85+i()*.65,a),this.leaf(`blade`,t,a,Zt,r*(.5+i()*.8),{phase:o+i()*.2,roll:(i()-.5)*.8,wide:.8+i()*1.4})}palm(t,n,r,i,a=0,o=!1){let s=this.rnd,c=new j(t.x+a*(s()-.5)*2,t.y+n,t.z+a*(s()-.5)*2);n>.3&&this.trunk([[t.x,t.y-.1,t.z],[(t.x+c.x)/2+(s()-.5)*.15,t.y+n*.5,(t.z+c.z)/2+(s()-.5)*.15],[c.x,c.y,c.z]],.07+n*.012,.045);let l=new j,u=s(),d=s()*6.28;for(let t=0;t<r;t++)e.dir(d+t/r*6.28+(s()-.5)*.5,-.1+s()*1.05,l),this.leaf(o?`palmLo`:`palm`,c,l,Zt,i*(.75+s()*.45),{phase:u+s()*.1,roll:(s()-.5)*.4,sen:s()<.12?.85:s()*.25})}vine(e,t,n={}){let r=this.rnd,i=(t,n,r)=>e===0?[-(M+r),n,1-t]:e===1?[M+r,n,1-t]:[-M+t,n,-14-r],a=e===0?new j(1,0,0):e===1?new j(-1,0,0):new j(0,0,1),o=t.map(([e,t],n)=>i(e,t,.012+.012*Math.sin(n*1.7))),{raw:s,curve:c}=Tt(o,e=>.0045*(1-.6*e),5,o.length*6,3);this.wood.add(s,null);let l=c.getLength(),u=n.step??.085,d=Math.floor(l/u),f=new j,p=new j,m=new j,h=new j,g=new j,_=r();for(let e=1;e<d;e++){let t=(e+(r()-.5)*.5)/d;c.getPointAt(t,f),c.getTangentAt(t,p),m.crossVectors(p,a).normalize().multiplyScalar(e%2?1:-1),h.set(0,-1,0).addScaledVector(m,.5+r()*.9).addScaledVector(p,(r()-.5)*.6).addScaledVector(a,.04+r()*.1);let i=r()<(n.flip??.35)?-1:1;g.copy(a).multiplyScalar(i).addScaledVector(m,(r()-.5)*.5);let o=(n.size??.1)*(.55+r()*.75)*(.6+.4*Math.sin(Math.PI*Math.min(1,t*1.15)));this.stalked(`heart`,f,h,g,o,{phase:_+r()*.2,pin:1,roll:(r()-.5)*.5})}if(n.blooms){let e=this.rnd2;for(let t=0;t<n.blooms;t++)c.getPointAt(.25+.75*e(),f),f.x+=(e()-.5)*.09*Math.abs(a.z),f.z+=(e()-.5)*.09*Math.abs(a.x),f.y+=(e()-.5)*.09,h.set(e()-.5,e()-.5,e()-.5).addScaledVector(a,-h.dot(a)).normalize(),this.flower(`bloom`,f,h,a,.022+e()*.012,{pin:1})}}flower(e,t,n,r,i,a={}){let o=this.rnd;this.rnd=this.rnd2,this.leaf(e,t,n,r,i,{hero:1,sen:0,hue:e===`bloom`?-1:+(e===`heliconia`),value:a.value??.7+this.rnd2()*.3,ao:1,roll:a.roll??0,pin:a.pin??0,phase:a.phase}),this.rnd=o}async build(e=11){let{ctx:t,shared:n}=this;this.rnd=t.rng(e);let r=t.quality.level,i=mt(t.rng(e+1),+(r>=1));this.rnd2=t.rng(e+7);let o=t.rng(e+3);this.rockShapes=[wt(o),wt(o),wt(o)],await t.yield();for(let e of Gt)e(this),await t.yield();this.sky=Vt(t.renderer),this.scene.add(this.sky.mesh),this.mask=Ht(),this.scene.add(this.mask),this.ground=Ut(n,this.sky.texture),this.ground.renderOrder=9e3,this.scene.add(this.ground),t.track(this.ground.geometry),t.track(this.ground.material);let c={},l=new Set,u=[...this.batches.keys()].sort(),d=0;for(let e of u){++d%10==0&&await t.yield();let[r,o]=e.split(`|`),s=i[r];s.boundingSphere||s.computeBoundingSphere();let u=Qt[r]?i[Qt[r][0]]:null;u&&!u.boundingSphere&&u.computeBoundingSphere();let f=this.batches.get(e).items.filter(e=>e.seed[3]>=1.5||!(cn(e.m,s)||u&&cn(e.m,u)));if(!f.length)continue;l.add(r),f.sort((e,t)=>e.key-t.key);let m=t.track(new re);for(let e of Object.keys(s.attributes))m.setAttribute(e,s.attributes[e]);m.setIndex(s.index),m.boundingSphere=(s.boundingSphere||(s.computeBoundingSphere(),s.boundingSphere)).clone(),m.boundingBox=null;let h=Ot[r];c[h]||(c[h]=kt(h,n),t.track(c[h].material),t.track(c[h].shadowMaterial));let g=new a(m,c[h].material,f.length),_=new Float32Array(f.length*4),v=new Float32Array(f.length*4);if(f.forEach((e,t)=>{g.setMatrixAt(t,e.m),_.set(e.seed,t*4),v.set(e.tint,t*4)}),m.setAttribute(`aSeed`,new p(_,4)),m.setAttribute(`aTint`,new p(v,4)),g.computeBoundingSphere(),g.boundingSphere.radius+=.3,o[0]!==`R`&&r!==`blade`&&(g.userData.shadowMaterial=c[h].shadowMaterial),r===`blade`&&o!==`E`&&(g.userData.grass=!0),this.scene.add(g),this.meshes.push(g),this.triangles+=s.index.count/3*f.length,Qt[r]){let e=t.track(new re),n=i[Qt[r][0]];for(let t of Object.keys(n.attributes))e.setAttribute(t,n.attributes[t]);e.setIndex(n.index),e.setAttribute(`aSeed`,m.attributes.aSeed),e.setAttribute(`aTint`,m.attributes.aTint),e.boundingSphere=m.boundingSphere.clone();let o=new a(e,c[h].material,f.length);o.instanceMatrix=g.instanceMatrix,o.boundingSphere=g.boundingSphere.clone(),o.visible=!1,this.scene.add(o),this.lods.push({hi:g,lo:o,centre:g.boundingSphere.center,radius:g.boundingSphere.radius,dist:Qt[r][1]})}}if(this.sources=Object.values(i),this.mats=c,await t.yield(),this.wood.count){let e=t.track(this.wood.toGeometry());e.deleteAttribute(`uv`),e.deleteAttribute(`aBend`);let r=Mt(n);r.material.side=r.shadowMaterial.side=2,t.track(r.material),t.track(r.shadowMaterial);let i=new s(e,r.material);i.frustumCulled=!1,i.userData.shadowMaterial=r.shadowMaterial,i.renderOrder=-5,this.scene.add(i),this.solid=i,this.triangles+=e.index.count/3}this.sorted=this.meshes.filter(e=>e.boundingSphere),this.batches=null,this.wood=null,this.rockShapes=null}dispose(){for(let e of this.meshes)e.dispose();for(let e of this.lods)e.lo.dispose();for(let e of this.sources||[])e.dispose();this.sky?.dispose(),this.mask&&(this.mask.geometry.dispose(),this.mask.material.dispose())}},dn=`
precision highp float;
varying vec2 vUv;
uniform sampler2D tGarden;
uniform vec4 uGS;
uniform vec2 uTexel;
uniform float uK, uR;

layout(location = 0) out highp vec4 oMid;
layout(location = 1) out highp vec4 oFar;
layout(location = 2) out highp vec4 oAll;

void main(){
  vec4 mid = vec4(0.0), far = vec4(0.0), all = vec4(0.0);
  for (int i = 0; i < 4; i++) {
    vec2 o = vec2(float(i & 1) * 2.0 - 1.0, float(i >> 1) * 2.0 - 1.0);   // four bilinear taps = a 4x4 box
    vec4 s = texture2D(tGarden, min((vUv + o * uTexel) * uGS.xy, uGS.zw));
    s.rgb = min(s.rgb, vec3(40.0));
    float coc = uK * s.a;
    float n = 1.0 - smoothstep(0.7 * uR, 1.15 * uR, coc);
    float f = smoothstep(2.6 * uR, 5.0 * uR, coc);
    float m = (1.0 - n) * (1.0 - f);
    mid += vec4(s.rgb * m, m);
    far += vec4(s.rgb * f, f);
    all += vec4(s.rgb, n);
  }
  oMid = mid * 0.25; oFar = far * 0.25; oAll = all * 0.25;
}`,fn=`
uniform sampler2D tMid, tFar, tAll;
// one level, one fetch
vec4 pyrAllAt(int k, vec2 uv){ return textureLod(tAll, uv, float(k) - 2.0); }
vec4 pyrMid(float lvl, vec2 uv){ return textureLod(tMid, uv, clamp(lvl, 2.0, 8.0) - 2.0); }
vec4 pyrFar(float lvl, vec2 uv){ return textureLod(tFar, uv, clamp(lvl, 2.0, 8.0) - 2.0); }
vec4 pyrAll(float lvl, vec2 uv){ return textureLod(tAll, uv, clamp(lvl, 2.0, 8.0) - 2.0); }
`,pn=class{constructor(){this.rt=new ce(4,4,{count:3,type:ae,format:S,minFilter:g,magFilter:d,depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!0}),this.pre=new ue(dn,{tGarden:{value:null},uGS:{value:new D(1,1,1,1)},uTexel:{value:new A},uK:{value:600},uR:{value:28}},{glslVersion:oe}),this.uniforms={tMid:{value:this.rt.textures[0]},tFar:{value:this.rt.textures[1]},tAll:{value:this.rt.textures[2]}},this.w=0,this.h=0}resize(e,t){(e!==this.w||t!==this.h)&&(this.w=e,this.h=t,this.rt.setSize(Math.max(2,Math.ceil(e/4)),Math.max(2,Math.ceil(t/4))))}build(e,t,n,r,i){let a=this.pre.uniforms;a.tGarden.value=t.texture,a.uGS.value.copy(i),a.uTexel.value.set(1/(t.width*i.x),1/(t.height*i.y)),a.uK.value=n,a.uR.value=r,this.pre.render(e,this.rt,!0)}dispose(){this.rt.dispose(),this.pre.dispose()}},mn={SHEET:0,REED:1,DRAWN:2,HAMMER:3,WIRED:4,ETCH:5,CRACK:6,NEW:7},G=(e=1,t=1)=>[mn.SHEET,0,e,t],hn=(e,t=.62,n=.8)=>[mn.REED,e,t,n],K=(e=.95,t=1)=>[mn.DRAWN,0,e,t],gn=(e=.8,t=.9)=>[mn.HAMMER,0,e,t],_n=(e=.9,t=1)=>[mn.WIRED,0,e,t],vn=(e=.62,t=.7)=>[mn.ETCH,0,e,t],yn=(e=.9,t=1)=>[mn.CRACK,0,e,t],bn=(e=.5,t=.08)=>[mn.NEW,0,e,t],xn=.036,Sn=.0125,Cn=[[K(),G()],[hn(xn),K()],[G(),_n()],[gn(),gn()],[hn(Sn),hn(Sn)],[yn(),G()],[hn(xn,.58),bn(.1,.04)],[vn(),_n()],[K(.92,.75),G()],[hn(Sn,.6),hn(Sn)],[bn(),G()],[gn(),_n()],[hn(xn),K()],[K(),G()],[G(),G()]],wn=[[G(),G()],[_n(),G()],[K(),K()],[G(1,.9),G()],[vn(.7),_n()],[hn(Sn,.7),gn()],[gn(),G()],[K(),_n()],[hn(xn,.7),K()],[yn(),G()],[K(1,.9),G()],[K(1,.85),_n()],[bn(.6),G()],[_n(),K()],[G(),G()]],Tn=[[K(1,.7),G()]],En=[[[[5.3,.62],[5.47,.93],[5.6,1.28],[5.78,1.62],[5.97,2.02]],[[5.3,.62],[5.16,.4],[5.03,.2]],[[5.3,.62],[5.52,.55],[5.8,.44],[5.98,.3]],[[5.47,.93],[5.38,1.12]]],[[[9.62,1.2],[9.8,1.45],[9.97,1.63]],[[9.62,1.2],[9.45,1.02],[9.25,.95],[9.03,.8]],[[9.62,1.2],[9.66,.9],[9.6,.55],[9.7,.2]],[[9.45,1.02],[9.4,1.22]]],[]],Dn=[[[5.43,.85,5.63,1.34],[5.44,.585,5.84,.42]],[[9.7,1.31,9.93,1.6],[9.52,1.07,9.2,.92]],[]],On=[[[2.1,2.95,1.25,-.3],[8.08,8.95,.62,.18],[10.1,11.4,1,.25],[12.9,13.9,1.3,-.4]],[[3.1,3.9,.9,.3],[6.2,7.6,1.2,-.2],[10.1,10.95,1.5,-.25],[12.1,12.9,.8,.5]],[[.3,1.7,.75,.3],[0,0,0,0],[0,0,0,0],[0,0,0,0]]];function kn(e){let t=[Cn,wn,Tn][e],n=[];for(let r=0;r<15;r++){let i=t[Math.min(r,t.length-1)],a=new D(...i[0]);On[e].some(([t,n])=>n>t&&(e===2||t<r+1&&n>r))&&(a.x+=8),n.push(a,new D(...i[1]))}let r=[0,1].map(t=>new D(...Dn[e][t]||[0,-9,0,-9])),i=[];for(let t of En[e])for(let e=1;e<t.length;e++)i.push(new D(...t[e-1],...t[e]));for(;i.length<10;)i.push(new D(0,-9,0,-9));return{uPane:{value:n},uTape:{value:r},uCrack:{value:i.slice(0,10)},uSnail:{value:On[e].map(e=>new D(...e))}}}var An=`
#ifndef CV_PANES
#define CV_PANES
uniform vec4 uPane[30];
// For a point of wall \`wall\` (0 left, 1 right, 2 end; anything else = untabled glass):
// pl = metres from the lower-left corner of its pane (bar centre lines), psz = size of that pane, row = 0 lower / 1 upper.
vec4 paneAt(int wall, vec2 st, out vec2 pl, out vec2 psz, out float row){
  row = 0.0;
  if (wall < 2) {
    float bay = clamp(floor(st.x / BAY), 0.0, 14.0);
    row = step(TRANSOM - Y0, st.y);
    pl = vec2(st.x - bay * BAY, st.y - row * (TRANSOM - Y0));
    psz = vec2(BAY, mix(TRANSOM - Y0, EAVE - TRANSOM, row));
    return uPane[int(bay) * 2 + int(row)];
  }
  pl = st; psz = vec2(END_W, WALL_H);
  if (wall == 2) return uPane[0];
  return vec4(0.0, 0.0, 1.0, 1.0);
}
// Distance (m) from the nearest bar to this point of glass (negative = behind steel). x: to a mullion / post,
// y: to the sill, transom or head.
vec2 paneEdge(int wall, vec2 pl, vec2 psz, float row){
  if (wall < 2) {
    float ex = min(pl.x, psz.x - pl.x) - 0.026;
    float ey = min(pl.y - mix(0.035, 0.022, row), psz.y - pl.y - mix(0.022, 0.035, row));
    return vec2(ex, ey);
  }
  return vec2(min(pl.x, psz.x - pl.x) - 0.05, min(pl.y - 0.035, psz.y - pl.y - 0.03));
}
uniform vec4 uCrack[10];
// distance (m) to the nearest fracture line of this wall. Each line wanders a little: glass does not break straight.
float crackDist(vec2 st, sampler2D nz){
  vec2 p = st + (texture2D(nz, st * 1.9).rg - 0.5) * 0.014;
  float d = 1e3;
  for (int i = 0; i < 10; i++) {
    vec2 a = uCrack[i].xy, ba = uCrack[i].zw - a, pa = p - a;
    d = min(d, length(pa - ba * clamp(dot(pa, ba) / max(dot(ba, ba), 1e-8), 0.0, 1.0)));
  }
  return d;
}
#endif
`,jn=`
precision highp float;
varying vec2 vUv;
uniform sampler2D tPrev, tNoise;
uniform vec2 uTexel, uWallSize;
uniform float uDt, uInit, uFogBase;
uniform int uWall;
${I}
${An}
float target(vec2 st){
  vec4 n1 = texture2D(tNoise, st * vec2(0.23, 0.31));
  vec4 n0 = texture2D(tNoise, st * vec2(0.061, 0.11) + 0.5);
  float hgt = st.y / uWallSize.y;
  // thinner where the sun warms the upper glass, heavy and wet near the sill
  float f = uFogBase + 0.42 * (n1.r - 0.5) + 0.3 * (n0.g - 0.5) - 0.2 * smoothstep(0.35, 1.0, hgt) + 0.2 * smoothstep(0.25, 0.0, hgt);
  return clamp(f, 0.0, 1.0);
}
void main(){
  vec2 st = vUv * uWallSize;
  float tg = target(st);
  // (alpha: how readily this pane fogs — see panes.js. Kept beside the fog so that whoever asks how much sun a pane
  // lets through gets the same answer the pane shader draws.)
  vec2 pl, psz; float row;
  float pz = paneAt(uWall, st, pl, psz, row).z;
  if (uInit > 0.5) { gl_FragColor = vec4(tg, 0.0, 1.0, pz); return; }
  vec4 s = texture2D(tPrev, vUv);
  float fog = s.r, water = s.g, age = s.b;
  float nb = 0.25 * (texture2D(tPrev, vUv + vec2(uTexel.x, 0.0)).r + texture2D(tPrev, vUv - vec2(uTexel.x, 0.0)).r
                   + texture2D(tPrev, vUv + vec2(0.0, uTexel.y)).r + texture2D(tPrev, vUv - vec2(0.0, uTexel.y)).r);
  age = min(1.0, age + uDt / 70.0);
  water = max(0.0, water - uDt * (0.018 + 0.055 * water));
  float grain = texture2D(tNoise, st * 3.1 + 0.37).g;
  float gate = smoothstep(0.06, 0.2, age + (grain - 0.5) * 0.12) * (1.0 - smoothstep(0.05, 0.28, water));
  float rate = gate * (0.03 + 0.34 * nb * nb);
  fog += (tg - fog) * (1.0 - exp(-rate * uDt));
  gl_FragColor = vec4(fog, water, age, pz);
}`,Mn=`
attribute vec4 aSeg;    // a.xy → b.xy in wall metres
attribute vec4 aPar;    // radius, kind (0 body drag, 1 droplet trail, 2 wing fan, 3 foot), strength, seed
attribute float aLen;   // stroke length travelled before a
uniform vec2 uWallSize;
varying vec2 vP;
varying vec4 vSeg;
varying vec4 vPar;
varying float vLen;
void main(){
  vec2 a = aSeg.xy, b = aSeg.zw;
  vec2 d = b - a;
  float l = length(d);
  vec2 t = l > 1e-6 ? d / l : vec2(1.0, 0.0);
  vec2 n = vec2(-t.y, t.x);
  float r = aPar.x * 1.08;
  vec2 p = mix(a, b, position.x * 0.5 + 0.5) + t * position.x * r + n * position.y * r;
  vP = p; vSeg = aSeg; vPar = aPar; vLen = aLen;
  gl_Position = vec4(p / uWallSize * 2.0 - 1.0, 0.0, 1.0);
}`,Nn=`
precision highp float;
varying vec2 vP;
varying vec4 vSeg;
varying vec4 vPar;
varying float vLen;
uniform sampler2D tNoise;
void main(){
  vec2 a = vSeg.xy, ab = vSeg.zw - vSeg.xy;
  float l2 = dot(ab, ab);
  float h = l2 > 1e-10 ? clamp(dot(vP - a, ab) / l2, 0.0, 1.0) : 0.0;
  float l = sqrt(l2);
  vec2 t = l > 1e-5 ? ab / l : vec2(0.0, -1.0);
  float x = length(vP - (a + ab * h)) / vPar.x;
  float across = dot(vP - a, vec2(-t.y, t.x)) / vPar.x;
  float along = vLen + h * l;
  float alpha = 0.0; vec3 src = vec3(0.0); vec2 dirv = t; float scales = 0.0;
  if (vPar.y < 0.5) {
    // the body dragged along the pane: a narrow ragged line
    float n1 = texture2D(tNoise, vec2(across * 0.33 + vPar.w * 3.0, along * 2.1)).g;
    float e = 1.0 - smoothstep(0.35 + (n1 - 0.5) * 0.6, 0.97, x);
    alpha = e * (0.55 + 0.45 * n1) * vPar.z;
    src = vec3(0.0, 0.1 + 0.2 * n1, 0.0);
    scales = 0.12 * e;
  } else if (vPar.y < 1.5) {
    alpha = (1.0 - smoothstep(0.5, 1.0, x)) * vPar.z;
    src = vec3(0.0, 0.9, 0.0);
  } else if (vPar.y < 2.5) {
    // a wing brushed across the fog: a soft lobe that opens from the hinge (a) toward the tip (b). The wing turns
    // about its hinge as it beats, so what it leaves is combed in arcs, feathered at both ends of the sweep, never
    // quite clear — and thickest with scales where the border dragged.
    vec2 q = (vP - a) / max(l, 1e-5);
    float r = length(q);
    float al = dot(q, t), ac = dot(q, vec2(-t.y, t.x));
    float ang = atan(ac, al);
    float arcs = texture2D(tNoise, vec2(r * 2.3 + vPar.w * 11.0, ang * 0.11 + vPar.w)).g;
    float fine = texture2D(tNoise, vec2(r * 7.1 + vPar.w * 5.0, ang * 0.37)).g;
    float wide = 0.5 + 0.34 * smoothstep(0.1, 0.8, r);                       // broader toward the tip, like the wing
    float lobe = exp(-ang * ang / (wide * wide) * (ang > 0.0 ? 1.7 : 0.9));
    float reach = 0.94 + (arcs - 0.5) * 0.3;
    float fan = lobe * smoothstep(reach, reach - 0.3, r) * smoothstep(0.02, 0.22, r);
    alpha = fan * (0.3 + 0.7 * smoothstep(0.28, 0.62, arcs * 0.65 + fine * 0.35)) * vPar.z;
    src = vec3(0.0, 0.1 + 0.22 * fine, 0.0);
    dirv = r > 1e-4 ? vec2(-q.y, q.x) / r : t;                              // streaks run along the sweep
    scales = fan * (0.2 + 0.8 * smoothstep(reach - 0.4, reach - 0.1, r)) * (0.5 + 0.5 * fine);
  } else {
    // a foot
    float d = length(vP - a) / vPar.x;
    alpha = (1.0 - smoothstep(0.55, 1.0, d)) * vPar.z;
    src = vec3(0.0, 0.3, 0.0);
  }
#ifdef DIR_PASS
  float al = smoothstep(0.02, 0.35, alpha);
  float th = atan(dirv.y, dirv.x) * 2.0;
  gl_FragColor = vec4(cos(th) * al, sin(th) * al, max(scales, 0.0) * al, al);
#else
  gl_FragColor = vec4(src * alpha, alpha);
#endif
}`,Pn=384,Fn=e=>{let t=Math.sin(e*127.1)*43758.5453;return t-Math.floor(t)},In=(e,t)=>{let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a),c=Fn(n+r*57),l=Fn(n+1+r*57),u=Fn(n+(r+1)*57),d=Fn(n+1+(r+1)*57);return c+(l-c)*o+(u-c)*s+(c-l-u+d)*o*s},Ln=class{constructor(e,t,n){this.n=e,this.wall=t,this.rnd=n,this.x=new Float32Array(e),this.y=new Float32Array(e),this.px=new Float32Array(e),this.py=new Float32Array(e),this.vy=new Float32Array(e),this.r=new Float32Array(e),this.sleep=new Float32Array(e),this.seed=new Float32Array(e),this.data=new Float32Array(e*4);for(let t=0;t<e;t++)this.respawn(t),this.sleep[t]=n()*6,this.r[t]=.0012+n()*.002}floorOf(e){let t=ve-L;return this.wall.id<2&&e>t?t+.03:.012}respawn(e){let{rnd:t,wall:n}=this,r=n.id<2?1:n.w,i=Math.floor(t()*(n.w/r)),a=n.id<2?.05:.08;this.x[e]=i*r+a+t()*(r-a*2);let o=ve-L,s=n.id<2&&t()<.22;this.y[e]=s?o+.06+t()*(n.h-o-.1):.25+t()**.7*(Math.min(o,n.h)-.3),this.px[e]=this.x[e],this.py[e]=this.y[e],this.vy[e]=0,this.r[e]=9e-4+t()*.0012,this.sleep[e]=1+t()*9,this.seed[e]=t()*100}spawn(e,t,n){let r=0,i=1/0;for(let e=0;e<this.n;e+=3){let t=this.r[e]-this.sleep[e]*.001+Math.abs(this.vy[e])*.1;t<i&&(i=t,r=e)}let a=r;this.x[a]=this.px[a]=e,this.y[a]=this.py[a]=t,this.r[a]=n,this.vy[a]=0,this.sleep[a]=0,this.seed[a]=this.rnd()*100}step(e,t,n){let{n:r,x:i,y:a,px:o,py:s,vy:c,r:l,sleep:u,seed:d,wall:f}=this,p=f.id<2?1:f.w;for(let t=0;t<r;t++){if(o[t]=i[t],s[t]=a[t],u[t]>0){u[t]-=e;continue}let r=.0019+.0016*In(i[t]*23+d[t],a[t]*31);if(l[t]>r){let n=.05*(l[t]/.003)**2*(.55+.9*In(i[t]*9,a[t]*14+d[t]));c[t]+=(-n-c[t])*(1-Math.exp(-3.5*e)),l[t]-=Math.abs(c[t])*e*.0016}else c[t]*=Math.exp(-9*e),l[t]+=e*5e-5*(.5+Fn(d[t]));let m=Math.abs(c[t]);if(m>1e-4){a[t]+=c[t]*e,i[t]+=(In(a[t]*26,d[t])-.5)*.9*m*e;let n=i[t]-Math.floor(i[t]/p)*p,r=f.id<2?.035:.06;n<r?i[t]+=r-n:n>p-r&&(i[t]-=n-(p-r))}a[t]<this.floorOf(s[t])||l[t]<6e-4?this.respawn(t):m>.002&&n.length<Pn&&n.push(o[t],s[t],i[t],a[t],l[t]*.95,1,1,d[t],0)}for(let e=0;e<r;e++)if(!(u[e]>0))for(let t=e+1;t<r;t++){if(u[t]>0)continue;let n=i[e]-i[t];if(n>.012||n<-.012)continue;let r=a[e]-a[t],o=l[e]+l[t];if(n*n+r*r<o*o*.8){let n=a[e]<a[t]?e:t,r=n===e?t:e;l[n]=Math.min(.0052,Math.cbrt(l[n]**3+l[r]**3)),this.respawn(r)}}let m=this.data;for(let e=0;e<r;e++){let t=u[e]>0?0:1;m[e*4]=i[e],m[e*4+1]=a[e],m[e*4+2]=l[e]*t,m[e*4+3]=Math.min(1.6,Math.abs(c[e])*9)}}},Rn=class{constructor(t,n){this.ctx=t;let r=t.quality.level,i=r>=2?[2048,384]:r===1?[1536,288]:[1024,192],a=r>=1?[384,480]:[256,320],o=[.8,.97,.95],c=t.rng(71);this.walls=N.map(e=>{let n=e.id===2?a:i,s=()=>t.createTarget({size:n,type:ae,filter:d});return{...e,size:n,a:s(),b:s(),dir:t.createTarget({size:[n[0]/2,n[1]/2],type:ae}),fogBase:o[e.id],drops:new Ln(e.id===2?34:r>=1?120:70,e,c),stamps:[],stroke:0,pendingDt:0,urgent:!1}}),this.stepPass=new ue(jn,{tPrev:{value:null},tNoise:{value:n},uTexel:{value:new A},uWallSize:{value:new A},uDt:{value:0},uInit:{value:0},uFogBase:{value:.9},uWall:{value:0},uPane:{value:null}}),this.paneU=[0,1,2].map(e=>kn(e).uPane.value);let l=this.stampGeo=new m;l.setAttribute(`position`,new le(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),l.setIndex([0,1,2,0,2,3]),this.segArr=new Float32Array(Pn*4),this.parArr=new Float32Array(Pn*4),this.lenArr=new Float32Array(Pn),l.setAttribute(`aSeg`,this.segAttr=new p(this.segArr,4).setUsage(_)),l.setAttribute(`aPar`,this.parAttr=new p(this.parArr,4).setUsage(_)),l.setAttribute(`aLen`,this.lenAttr=new p(this.lenArr,1).setUsage(_));let u=this.stampUniforms={uWallSize:{value:new A},tNoise:{value:n}},f=t=>new e({vertexShader:Mn,fragmentShader:Nn,uniforms:u,defines:t?{DIR_PASS:1}:{},depthTest:!1,depthWrite:!1,transparent:!0,blending:5,blendEquation:100,blendSrc:201,blendDst:205,blendSrcAlpha:200,blendDstAlpha:201});this.stampMat=f(!1),this.dirMat=f(!0),this.stampMesh=new s(l,this.stampMat),this.stampMesh.frustumCulled=!1,this.stampMesh.renderOrder=1,this.scene=new h,this.scene.add(this.stepPass.mesh,this.stampMesh),this.cam=new b(-1,1,1,-1,0,1),this.inited=!1}tex(e){return this.walls[e].a.texture}_clearDrops(e,t,n,r,i,a){let o=e.drops,s=r-t,c=i-n,l=s*s+c*c;for(let e=0;e<o.n;e++){if(o.sleep[e]>0)continue;let r=l>1e-10?Math.max(0,Math.min(1,((o.x[e]-t)*s+(o.y[e]-n)*c)/l)):0,i=o.x[e]-(t+s*r),u=o.y[e]-(n+c*r);i*i+u*u<a*a&&o.respawn(e)}}wipe(e,t,n,r,i,a,o=.9){let s=this.walls[e];if(s.stamps.length/9>=376)return;s.urgent=!0;let c=Math.hypot(r-t,i-n);s.stamps.push(t,n,r,i,a,0,o,s.strokeSeed||.37,s.stroke),s.stroke+=c,this._clearDrops(s,t,n,r,i,a*.8)}fan(e,t,n,r,i,a,o=.9,s=1){let c=this.walls[e];if(c.stamps.length/9>=376)return;c.urgent=!0;let l=c.drops.rnd;c.stamps.push(t,n,t+r*a,n+i*a,a*.72,2,o,l(),0),this._clearDrops(c,t+r*a*.3,n+i*a*.3,t+r*a*.75,n+i*a*.75,a*.42);let u=a*26*s;for(let e=0;e<Math.floor(u+l());e++){let e=.25+l()*.75,o=l();c.drops.spawn(t+r*a*e+(l()-.5)*a*.5,n+i*a*e-a*(.3+l()*.3),.0012+o*o*.0024)}}foot(e,t,n,r=.0022){let i=this.walls[e];i.stamps.length/9>=376||(i.urgent=!0,i.stamps.push(t,n,t+1e-4,n,r,3,.9,0,0))}shake(e,t,n,r){let i=this.walls[e].drops,a=r*r;for(let e=0;e<i.n;e++){if(i.sleep[e]>.6)continue;let r=i.x[e]-t,o=i.y[e]-n,s=r*r+o*o;s>a||(i.sleep[e]=0,i.r[e]=Math.min(.0048,Math.max(i.r[e]*1.3,.0031+.001*(1-s/a))),i.vy[e]=-.02)}}lift(e,t){let n=this.walls[e];n.stroke=0,n.strokeSeed=t}step(e,t,n,r=null){let i=e.autoClear;e.autoClear=!1;let a=this.stepPass.uniforms;this.tick=(this.tick||0)+1;for(let i of this.walls){t>0&&i.drops.step(t,n,i.stamps),i.pendingDt+=t;let o=r&&!r[i.id]?8:2;if(this.inited&&!i.urgent&&t>0&&(this.tick+i.id)%o!==0)continue;let s=i.pendingDt;i.pendingDt=0,i.urgent=!1,a.tPrev.value=i.a.texture,a.uTexel.value.set(1/i.size[0],1/i.size[1]),a.uWallSize.value.set(i.w,i.h),a.uDt.value=s,a.uInit.value=+!this.inited,a.uFogBase.value=i.fogBase,a.uWall.value=i.id,a.uPane.value=this.paneU[i.id];let c=Math.min(Pn,i.stamps.length/9);if(c>0){for(let e=0;e<c;e++){let t=e*9;for(let n=0;n<4;n++)this.segArr[e*4+n]=i.stamps[t+n],this.parArr[e*4+n]=i.stamps[t+4+n];this.lenArr[e]=i.stamps[t+8]}this.segAttr.needsUpdate=this.parAttr.needsUpdate=this.lenAttr.needsUpdate=!0,this.stampGeo.instanceCount=c,this.stampUniforms.uWallSize.value.set(i.w,i.h)}this.stampMesh.visible=c>0,this.stampMesh.material=this.stampMat,this.stepPass.mesh.visible=!0,e.autoClear=!0,e.setRenderTarget(i.b),e.render(this.scene,this.cam),e.autoClear=!1,c>0&&(this.stepPass.mesh.visible=!1,this.stampMesh.material=this.dirMat,e.setRenderTarget(i.dir),e.render(this.scene,this.cam),i.stamps.length=0);let l=i.a;i.a=i.b,i.b=l}this.inited=!0,e.autoClear=i}dispose(){this.stepPass.dispose(),this.stampGeo.dispose(),this.stampMat.dispose(),this.dirMat.dispose()}},zn=`
${He(`SUN_DIR`)}
uniform vec3 uGlow[7];
vec3 paneIrradiance(vec3 P, vec3 N){
  // each glass plane as a half-space light: form factor (1 + cos) / 2
  float endW = 0.35 * clamp(6.0 / max(P.z - ZE, 1.0), 0.0, 1.0);
  return uGlow[0] * (0.5 - 0.5 * N.x) + uGlow[1] * (0.5 + 0.5 * N.x)
       + (uGlow[3] + uGlow[4]) * 0.5 * (0.5 + 0.5 * N.y)
       + uGlow[2] * (0.5 - 0.5 * N.z) * endW
       + uGlow[5] * (0.5 - 0.5 * N.y);
}
vec3 envRefl(vec3 P, vec3 R, float soft){
  int ri;
  float rt = hullExit(P, R, 7, ri);
  vec3 rp = P + R * rt;
  vec3 c = uGlow[ri];
  if (ri < 5) c *= 0.18 + 0.82 * frameOpen(ri, rp, soft);
  return c;
}
float sunAt(vec3 P){ return sunInto(P, 0.01) * shadowHard(P) * bfShadow(P); }
// The same, for surfaces the visitor can fly right up to (the steel): four lookups a texel apart, so that the edge of a
// leaf's shadow on a mullion is a soft line and not the sun map's own staircase.
float sunAtSoft(vec3 P){
  vec3 a = normalize(cross(SUN_DIR, vec3(0.0, 1.0, 0.0))) * 0.008;
  vec3 b = cross(SUN_DIR, a);
  float s = 0.25 * (shadowHard(P + a + b * 0.5) + shadowHard(P - a - b * 0.5) + shadowHard(P + b - a * 0.5) + shadowHard(P - b + a * 0.5));
  return sunInto(P, 0.012) * s * bfShadow(P);
}
`,Bn=`
attribute vec2 aDim;      // physical size of the face this vertex belongs to (m)
attribute float aKind;    // material id
varying vec3 vWorld;
varying vec3 vNormal;
varying vec2 vUv;
varying vec2 vDim;
varying float vKind;
void main(){
  vUv = uv; vDim = aDim; vKind = aKind;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`,Vn=`
precision highp float;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec2 vUv;
varying vec2 vDim;
varying float vKind;
uniform sampler2D tNoise;
uniform float uTime;
${k}
${I}
${z}
${zn}
void main(){
  vec3 N = normalize(vNormal);
  vec3 V = normalize(cameraPosition - vWorld);
  // triplanar noise lookups in world space
  vec3 an = abs(N);
  vec2 tp = an.x > an.y && an.x > an.z ? vWorld.zy : (an.y > an.z ? vWorld.xz : vWorld.xy);
  vec4 n1 = texture2D(tNoise, tp * 0.7);
  vec4 n2 = texture2D(tNoise, tp * 5.3);
  vec4 n3 = texture2D(tNoise, tp * 31.0);
  // distance to the nearest edge of this face, in metres
  vec2 ed = min(vUv, 1.0 - vUv) * vDim;
  float edge = min(ed.x, ed.y);

  vec3 alb; float rough, metal;
  int kind = int(vKind + 0.5);
  if (kind == 0) {
    // old gloss paint over steel: chips at the arrises, rust blooming out of the joints and running down
    alb = vec3(0.028, 0.055, 0.045) * (0.6 + 0.8 * n1.g);
    rough = 0.42 + 0.25 * n2.g; metal = 0.0;
    float jy = min(min(abs(vWorld.y - TRANSOM), abs(vWorld.y - Y0)), abs(vWorld.y - EAVE));
    float joint = smoothstep(0.16, 0.0, jy);
    float run = texture2D(tNoise, vec2(tp.x * 9.0, tp.y * 0.9)).g;                 // streaks follow gravity
    float chipW = min(0.004 + 0.007 * n2.r, 0.22 * min(vDim.x, vDim.y));
    float chip = smoothstep(chipW, 0.0, edge) * smoothstep(0.56, 0.72, n2.g + n3.g * 0.3);
    float bloom = smoothstep(0.7, 0.86, n1.r * 0.5 + n2.g * 0.3 + joint * 0.3 + run * 0.1);
    float rust = clamp(max(chip * 0.85, bloom * (0.35 + 0.65 * joint)), 0.0, 1.0);
    vec3 rustC = mix(vec3(0.07, 0.03, 0.014), vec3(0.03, 0.016, 0.01), n3.g);
    alb = mix(alb, rustC, rust);
    rough = mix(rough, 0.92, rust);
    // paint blisters around the rust
    N = normalize(N + (vec3(n3.r, n3.g, n3.a) - 0.5) * (0.06 + 0.5 * rust));
  } else if (kind == 1) {
    // brass gone dull, bright where hands or water keep it clean
    alb = mix(vec3(0.55, 0.36, 0.12), vec3(0.16, 0.2, 0.12), smoothstep(0.35, 0.75, n1.g + n2.g * 0.4));
    rough = 0.28 + 0.35 * n2.r; metal = 1.0;
    N = normalize(N + (vec3(n3.r, n3.g, n3.a) - 0.5) * 0.08);
  } else if (kind == 2) {
    // stone curb, damp, algae in the pores
    alb = mix(vec3(0.055, 0.052, 0.048), vec3(0.1, 0.095, 0.085), n2.g) * (0.6 + 0.6 * n1.r);
    alb = mix(alb, vec3(0.02, 0.05, 0.018), smoothstep(0.5, 0.8, n1.g + n2.r * 0.3) * 0.7);
    rough = 0.6 + 0.3 * n2.g; metal = 0.0;
    N = normalize(N + (vec3(n3.r, n3.g, n3.a) - 0.5) * 0.35);
  } else {
    // enamel, glass of the dead lamp
    alb = vec3(0.02, 0.03, 0.028) * (0.7 + 0.6 * n1.g);
    rough = 0.18 + 0.2 * n2.g; metal = 0.0;
  }

  vec3 E = paneIrradiance(vWorld, N);
  // (the soft lookup only where the lens is close enough to see the difference)
  float sv = dot(cameraPosition - vWorld, cameraPosition - vWorld) < 1.7 ? sunAtSoft(vWorld + N * 0.01) : sunAt(vWorld + N * 0.01);
  vec3 sun = SUN_COL * sv * max(dot(N, SUN_DIR), 0.0);
  // contact darkening in the corner where a bar meets the glass
  float ao = mix(0.55, 1.0, smoothstep(0.0, 0.03, edge));
  vec3 col = alb * (1.0 - metal) * (E * ao + sun * 0.5);
  vec3 R = reflect(-V, N);
  float NdV = max(dot(N, V), 0.0);
  vec3 F0 = mix(vec3(0.04), alb, metal);
  vec3 F = F0 + (1.0 - F0) * pow(1.0 - NdV, 5.0);
  vec3 env = envRefl(vWorld + N * 0.003, R, 0.03 + rough * 0.5);
  col += mix(env, vec3(dot(env, vec3(0.3, 0.5, 0.2))), 0.45) * F * (1.0 - rough * 0.75) * (1.0 - rough * 0.75) * ao * (kind == 0 ? 0.4 : 0.7);
  // sun glint
  vec3 H = normalize(SUN_DIR + V);
  float a2 = pow(max(rough, 0.08), 4.0);
  float nh = max(dot(N, H), 0.0);
  float dd = nh * nh * (a2 - 1.0) + 1.0;
  col += SUN_COL * sv * F * (a2 / (3.14159 * dd * dd)) * max(dot(N, SUN_DIR), 0.0) * 0.25;
  gl_FragColor = vec4(max(col, 0.0), 1.0);
}`,Hn=`
varying vec3 vWorld;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`,Un=`
precision highp float;
varying vec3 vWorld;
uniform sampler2D tNoise;
uniform sampler2D tScene;      // the corridor as it stood a frame ago, at half resolution, with its mip chain
uniform mat4 uViewProj;
uniform float uTime;
${k}
${I}
${z}
${zn}
float height(vec2 p, out float joint, out vec2 cellId){
  // flagstones: long slabs across the corridor, staggered
  vec2 g = vec2(p.x / 0.575 + 2.0, p.y / 0.86);
  g.x += mod(floor(g.y), 2.0) * 0.5;
  cellId = floor(g);
  vec2 f = fract(g);
  vec2 e = min(f, 1.0 - f) * vec2(0.575, 0.86);
  float d = min(e.x, e.y);
  joint = smoothstep(0.012, 0.003, d);
  float tilt = (hash12(cellId) - 0.5) * 0.004 + dot(f - 0.5, hash22(cellId + 3.0) - 0.5) * 0.006;
  return tilt - joint * 0.006;
}
void main(){
  vec2 p = vWorld.xz;
  vec4 n1 = texture2D(tNoise, p * 0.13);
  vec4 n2 = texture2D(tNoise, p * 1.1);
  vec4 n3 = texture2D(tNoise, p * 7.0);
  float joint; vec2 cid;
  float h = height(p, joint, cid) + (n1.r - 0.5) * 0.014 + (n2.g - 0.5) * 0.0025;
  // standing water where the stone is low
  float level = 0.0006;
  float puddle = smoothstep(level + 0.0007, level - 0.0005, h);
  float wet = clamp(puddle + 0.45 + 0.55 * n1.g, 0.0, 1.0);
  vec3 stone = mix(vec3(0.02, 0.022, 0.023), vec3(0.055, 0.053, 0.048), n2.g * 0.7 + n3.g * 0.3) * (0.6 + 0.8 * hash12(cid + 9.0));
  stone = mix(stone, vec3(0.014, 0.022, 0.012), joint * 0.8 + smoothstep(0.55, 0.8, n1.b * 0.3 + n2.r) * 0.3);
  stone *= mix(1.0, 0.45, wet);                                      // wet stone is darker
  vec3 N = normalize(vec3((n3.r - 0.5) * 0.1 + (n2.r - 0.5) * 0.08, 1.0, (n3.a - 0.5) * 0.1 + (n2.a - 0.5) * 0.08));
  // puddles are flat, with a slow tremor
  vec2 rip = vec2(sin(p.y * 31.0 + uTime * 0.7 + n2.r * 6.0), cos(p.x * 27.0 - uTime * 0.6 + n2.g * 6.0)) * 0.004;
  N = normalize(mix(N, vec3(rip.x, 1.0, rip.y), puddle));
  float rough = mix(0.45 + 0.3 * n3.g, 0.02, puddle) * mix(1.0, 0.5, wet);

  vec3 V = normalize(cameraPosition - vWorld);
  vec3 E = paneIrradiance(vWorld, N);
  float sv = sunAt(vWorld + vec3(0.0, 0.01, 0.0));
  vec3 col = stone * (E + SUN_COL * sv * max(dot(N, SUN_DIR), 0.0) * 0.6);

  vec3 R = reflect(-V, N);
  R.y = abs(R.y) + 1e-3;
  int ri; float rt = hullExit(vWorld + vec3(0.0, 0.002, 0.0), R, 7, ri);
  vec3 rp = vWorld + R * rt;
  vec4 cp = uViewProj * vec4(rp, 1.0);
  vec2 suv = cp.xy / cp.w * 0.5 + 0.5;
  float onScreen = step(0.0, cp.w) * smoothstep(0.0, 0.06, suv.x) * smoothstep(1.0, 0.94, suv.x) * smoothstep(0.0, 0.06, suv.y) * smoothstep(1.0, 0.94, suv.y);
  float blur = clamp(rough * rt * 1.6, 0.0, 1.0);
  vec3 refl = textureLod(tScene, suv, blur).rgb;
  vec3 fallback = envRefl(vWorld + vec3(0.0, 0.002, 0.0), R, 0.03 + rough * 0.4);
  refl = mix(fallback, refl, onScreen);
  float NdV = max(dot(N, V), 0.0);
  float F = 0.025 + 0.975 * pow(1.0 - NdV, 5.0);
  col = mix(col, refl, F * mix(0.5, 1.0, puddle) * (1.0 - rough * 0.6));
  // the rim of a puddle: a thin dark line where the stone is soaked, a bright one where the meniscus catches the panes
  float rim = smoothstep(0.0, 0.5, puddle) * smoothstep(1.0, 0.5, puddle);
  col *= 1.0 - 0.35 * rim;
  gl_FragColor = vec4(max(col, 0.0), 1.0);
}`,Wn=`
precision highp float;
varying vec2 vUv;
uniform vec2 uWallSize;
uniform int uWall;
uniform vec4 uSnail[4];
${k}
${T}
${fe}
${I}
${An}

float sdSeg(vec2 p, vec2 a, vec2 b){
  vec2 pa = p - a, ba = b - a;
  return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0));
}
// a leaf-shaped lens along +x: length 2L, half-width w. > 0 inside (metres, roughly).
float sdLeaf(vec2 p, float L, float w){
  float x = clamp(p.x / L, -1.0, 1.0);
  return w * (1.0 - x * x) - abs(p.y) - max(abs(p.x) - L, 0.0);
}
// The sandblasted border: two ruled lines, a running stem with a leaf at every bend, a rosette in each corner.
float etchMotif(vec2 pl, vec2 psz, vec2 e){
  float dE = min(e.x, e.y);
  float sd = max(0.0022 - abs(dE - 0.045), 0.0016 - abs(dE - 0.158));
  // corner rosettes
  vec2 c = vec2(min(pl.x, psz.x - pl.x) - 0.026, min(pl.y, psz.y - pl.y) - 0.03) - 0.1015;
  bool corner = e.x < 0.165 && e.y < 0.165;
  if (corner) {
    float r = length(c), th = atan(c.y, c.x);
    float petal = 0.012 + 0.03 * pow(abs(cos(th * 3.0 + 0.5236)), 0.7);
    sd = max(sd, min(petal - r, r - 0.008));
    sd = max(sd, 0.004 - r);
  } else if (dE < 0.158 && dE > 0.045) {
    bool vert = e.x < e.y;
    float a = vert ? pl.y - psz.y * 0.5 : pl.x - psz.x * 0.5;       // along the border, symmetric about the middle
    float lim = (vert ? psz.y : psz.x) * 0.5 - 0.2;                  // where the run stops short of the rosette
    float v = dE - 0.1015;
    if (abs(a) < lim) {
      float fadeEnd = smoothstep(lim, lim - 0.03, abs(a));
      float per = 0.15;
      float stem = 0.016 * sin(a * 6.2831853 / per);
      sd = max(sd, (0.0021 - abs(v - stem)) * fadeEnd - (1.0 - fadeEnd) * 0.01);
      // a leaf at each crest, on the outer side of the bend, pointing along the run
      float k = floor(a / (per * 0.5));
      float ak = (k + 0.5) * per * 0.5;
      float sgn = mod(k, 2.0) < 0.5 ? 1.0 : -1.0;
      vec2 q = vec2(a - ak, v - sgn * 0.028);
      float ang = sgn * 0.62;
      q = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * q;
      float leaf = sdLeaf(q, 0.026, 0.0105);
      leaf = min(leaf, abs(q.y) - 0.0011 + 0.004 * smoothstep(0.012, 0.026, abs(q.x)));   // the midrib stays clear
      if (abs(ak) < lim - 0.02) sd = max(sd, leaf);
    }
  }
  return sd;
}

void main(){
  bool layerB = vUv.y >= 0.5;
  vec2 st = vec2(vUv.x, fract(vUv.y * 2.0)) * uWallSize;
  vec2 pl, psz; float row;
  vec4 pane = paneAt(uWall, st, pl, psz, row);
  int type = int(mod(pane.x + 0.5, 8.0));
  float age = pane.w;
  vec2 e = paneEdge(uWall, pl, psz, row);
  float ed = min(e.x, e.y);
  float seed = float(uWall) * 17.0;
  float lower = 1.0 - row;

  if (!layerB) {
    // ---------------------------------------------------------------- dirt outside, rain tracks through it
    float dirt = 0.22 + 0.5 * fbm(st * vec2(1.3, 1.1) + seed, 4);
    dirt += 0.5 * smoothstep(0.6, 0.0, pl.y) * lower + 0.35 * smoothstep(0.14, 0.0, ed);
    float rs = vnoise(vec2(st.x * 85.0 + seed, st.y * 0.9 + 3.0)) * 0.7 + vnoise(vec2(st.x * 31.0, st.y * 0.5 + seed)) * 0.3;
    float streak = smoothstep(0.6, 0.78, rs) * smoothstep(0.3, 0.55, fbm(vec2(st.x * 0.8, st.y * 0.35 + seed), 3));
    dirt *= 1.0 - 0.85 * streak;
    // what the rain kicks back up off the sill
    float sp = vnoise(st * 190.0 + seed);
    dirt += smoothstep(0.32, 0.02, pl.y) * lower * smoothstep(0.72, 0.9, sp) * 0.9;
    dirt = clamp(dirt * (0.15 + 0.85 * age), 0.0, 1.0);

    // ---------------------------------------------------------------- algae
    float ah = 0.02 + 0.36 * pow(fbm(vec2(st.x * 1.7 + seed, 3.1), 4), 2.2) * lower + 0.02 * row;
    ah += 0.34 * smoothstep(0.13, 0.0, e.x) * fbm(vec2(st.x * 9.0, st.y * 0.6 + seed), 3) * lower;
    float fr = (fbm(st * 13.0 + seed, 4) - 0.5) * 0.16 + (vnoise(st * 120.0) - 0.5) * 0.03;
    float algae = smoothstep(ah, ah * 0.2, pl.y - mix(0.035, 0.022, row) + fr);
    algae *= 0.5 + 0.5 * fbm(st * 7.0 + 9.0, 3);
    algae += 0.55 * smoothstep(0.045, 0.0, ed + fr * 0.35) * smoothstep(0.35, 0.7, fbm(st * 2.3 + seed, 3));  // and along the bars
    algae = clamp(algae * (0.1 + 0.9 * age), 0.0, 1.0);

    // ---------------------------------------------------------------- white deposits (inside)
    float dep = 0.0;
    {
      // tide marks: where the water that pools on the sill bead has dried, over and over
      float field = (pl.y - 0.035) + 0.05 * (fbm(vec2(st.x * 2.6 + seed, 1.0), 3) - 0.5) + 0.01 * (vnoise(vec2(st.x * 37.0, 2.0)) - 0.5);
      float lv[4] = float[4](0.016, 0.04, 0.078, 0.14);
      for (int i = 0; i < 4; i++) {
        float brk = smoothstep(0.3, 0.6, vnoise(vec2(st.x * 6.0 + float(i) * 13.0, seed)));
        float w = 0.0035 + 0.003 * float(i);
        dep += smoothstep(w, 0.0, abs(field - lv[i])) * brk * (1.0 - 0.18 * float(i));
        dep += smoothstep(lv[i], lv[i] - 0.03, field) * 0.07 * brk;           // and the bloom beneath each line
      }
      dep *= lower;
      // lime that ran down from the bar above
      float dy = psz.y - pl.y - 0.022;
      float lane = st.x * 61.0;
      vec2 hh = hash22(vec2(floor(lane), seed + row * 5.0));
      float len = mix(0.03, 0.42, hh.y * hh.y);
      float run = step(0.74, hh.x) * smoothstep(0.5, 0.12, abs(fract(lane) - 0.5)) * smoothstep(len, len * 0.2, dy) * smoothstep(-0.005, 0.01, dy);
      dep += run * 0.75 * (0.6 + 0.4 * vnoise(vec2(st.x * 300.0, st.y * 14.0)));
      // dust drifted into the lower corners and lying along the top of each bar
      vec2 cq = vec2(min(pl.x, psz.x - pl.x) - 0.026, pl.y - 0.03);
      float cd = length(max(vec2(0.2, 0.26) - cq, 0.0) / vec2(0.2, 0.26));
      dep += smoothstep(1.0, 1.4, cd + 0.25 * (fbm(st * 9.0, 3) - 0.5)) * 0.8;
      dep += smoothstep(0.03, 0.0, e.y - 0.0) * step(pl.y, psz.y * 0.5) * 0.5 * fbm(st * vec2(22.0, 3.0), 3);
    }
    dep = clamp(dep * (0.12 + 0.88 * age), 0.0, 1.0);

    // ---------------------------------------------------------------- stains under the bars
    float stain = 0.0;
    {
      float dy = psz.y - pl.y - 0.022;
      float lane = st.x * 19.0 + 0.3 * sin(st.y * 7.0 + seed);
      vec2 hh = hash22(vec2(floor(lane), seed + 3.0 + row * 7.0));
      float len = mix(0.08, 0.75, hh.y);
      float w = mix(0.5, 0.2, hh.x);
      stain = step(0.35, hh.x) * smoothstep(w, w * 0.3, abs(fract(lane) - 0.5)) * smoothstep(len, 0.0, dy) * (0.5 + 0.5 * vnoise(vec2(st.x * 140.0, st.y * 3.0)));
      // rust weeping out of the joint where the transom meets a mullion, and a line of it right under the bar
      stain += smoothstep(0.12, 0.0, e.x) * smoothstep(0.55, 0.0, dy) * (0.4 + 0.6 * fbm(vec2(st.x * 30.0, st.y * 2.0 + seed), 3));
      stain += smoothstep(0.025, 0.0, dy) * 0.6;
    }
    stain = clamp(stain * (0.1 + 0.9 * age), 0.0, 1.0);
    gl_FragColor = vec4(dirt, algae, dep, stain);
  } else {
    // ---------------------------------------------------------------- snail trails
    float snail = 0.0;
    for (int k = 0; k < 4; k++) {
      float fk = float(k);
      float s0 = uSnail[k].x, s1 = uSnail[k].y;
      if (s1 <= s0) continue;
      float tc = uSnail[k].z + uSnail[k].w * (st.x - s0)
               + 0.3 * (fbm(vec2(st.x * 1.6 + fk * 7.1 + seed, fk), 4) - 0.5) + 0.012 * sin(st.x * 31.0 + fk * 2.0 + 3.0 * vnoise(vec2(st.x * 4.0, fk)));
      float d = abs(st.y - tc);
      float on = smoothstep(s0, s0 + 0.02, st.x) * smoothstep(s1, s1 - 0.02, st.x);
      on *= 0.35 + 0.65 * smoothstep(0.3, 0.55, vnoise(vec2(st.x * 2.3 + fk * 3.0, 4.0)));    // old stretches have half weathered away
      snail = max(snail, clamp(1.0 - d / 0.02, 0.0, 1.0) * on);
    }
    // ---------------------------------------------------------------- putty
    float along = e.x < e.y ? st.y : st.x;
    float pw = 0.011 * (0.55 + 0.9 * fbm(vec2(along * 3.0 + seed, e.x < e.y ? 1.0 : 5.0), 3));
    pw *= 1.0 - smoothstep(0.62, 0.7, vnoise(vec2(along * 7.0 + seed * 3.0, e.x < e.y ? 2.0 : 9.0))) * age;      // chunks fallen out
    pw *= 1.0 - 0.45 * smoothstep(0.012, 0.0, abs(fract(along * 19.0 + 0.9 * vnoise(vec2(along * 5.0, 3.0))) - 0.5)) * age;   // cracks across the bead
    float putty = clamp(0.5 + (pw - ed + (vnoise(st * 260.0) - 0.5) * 0.003) / 0.03, 0.0, 1.0);
    float crack = 0.0;
    // ---------------------------------------------------------------- etching
    float et = 0.0;
    if (type == 5) et = clamp(0.5 + etchMotif(pl, psz, e) / 0.02, 0.0, 1.0);
    gl_FragColor = vec4(snail, putty, crack, et);
  }
}`,Gn=`
uniform sampler2D tDress;
uniform float uDressTexel;      // metres per texel of the atlas along s
vec4 dressA(vec2 st, vec2 wsz){ return texture2D(tDress, vec2(st.x / wsz.x, clamp(st.y / wsz.y, 0.004, 0.996) * 0.5)); }
// (explicit level: this one is read inside a branch)
vec4 dressB(vec2 st, vec2 wsz, float px){ return textureLod(tDress, vec2(st.x / wsz.x, clamp(st.y / wsz.y, 0.004, 0.996) * 0.5 + 0.5), log2(max(px / uDressTexel, 1.0))); }
`;async function Kn(e,t){let n=e.quality.level,r=e.renderer,i=n>=2?[[4096,1280],[4096,1280],[1024,2560]]:n===1?[[2048,1024],[2048,1024],[512,1536]]:[[2048,640],[2048,640],[512,1024]],a=new ue(Wn,{uWallSize:{value:new A},uWall:{value:0},uSnail:{value:null},...kn(0)});await a.compile(r);let o=[],s=r.getScissorTest();for(let n=0;n<3;n++){let[s,c]=i[n],l=new ce(s,c,{type:ie,format:S,minFilter:g,magFilter:d,generateMipmaps:!0,depthBuffer:!1,stencilBuffer:!1}),u=kn(n);a.uniforms.uPane.value=u.uPane.value,a.uniforms.uSnail.value=u.uSnail.value,a.uniforms.uWall.value=n,a.uniforms.uWallSize.value.set(t[n].w,t[n].h);let f=n===2?2:6;l.scissorTest=!0;for(let t=0;t<f;t++){let n=Math.floor(s*t/f),i=Math.floor(s*(t+1)/f);l.scissor.set(n,0,i-n,c),a.render(r,l,!1),await e.yield()}l.scissorTest=!1,o.push(l)}return r.setScissorTest(s),r.setRenderTarget(null),a.dispose(),{textures:o.map(e=>e.texture),texel:o.map((e,n)=>t[n].w/e.width),dispose(){for(let e of o)e.dispose()}}}var qn=`
struct Body {
  vec2 slope;     // surface slope in wall space (s, t)
  float curv;     // |d slope / d s| in 1/m where the relief is resolved: how hard the image is squeezed
  float smear;    // rms slope of relief too fine for this pixel: what is left of it is blur
  float rib;      // 0..1 on the cusp between two flutes
  float wire;     // 0..1 coverage of embedded wire
  float uu;       // position across the flute, -1..1
};

Body glassBody(int type, float param, vec2 st, float px, vec4 n1, vec4 n2){
  Body b = Body(vec2(0.0), 0.0, 0.0, 0.0, 0.0, 0.0);
  if (type == 1) {
    // reeded / fluted: convex cylinders, edge to edge
    float pitch = param;
    float u = fract(st.x / pitch) * 2.0 - 1.0;
    float fl = pitch / px;                                   // pixels per flute
    float res = smoothstep(2.0, 4.5, fl);
    float k = 0.5 + 0.34 * u * u;                            // a circular arc, steeper toward its edges
    b.slope.x = -u * k * res;
    b.curv = 2.0 * (0.5 + 1.02 * u * u) / pitch * res;
    b.smear = 0.34 * (1.0 - res);
    float aw = 1.6 / fl;
    b.rib = smoothstep(1.0 - 0.07 - aw, 1.0 - aw * 0.3, abs(u)) * res;
    b.uu = u;
    // the rolls that made it were never perfect: each flute leans a little
    b.slope.x += (hash12(vec2(floor(st.x / pitch), 7.0)) - 0.5) * 0.05 * res;
  } else if (type == 3) {
    // hammered: lenslets the size of a fingertip
    vec2 hp = st * 4.4;
    float cell = 1.0 / (16.0 * 4.4);
    float res = smoothstep(1.5, 4.0, cell / px);
    if (res > 0.0) {
      float e = 1.6 / 256.0;
      float a = texture2D(tNoise, hp).a;
      vec2 gr = vec2(texture2D(tNoise, hp + vec2(e, 0.0)).a, texture2D(tNoise, hp + vec2(0.0, e)).a) - a;
      b.slope = -gr * (16.0 / (e * 256.0)) * 0.16 * res * smoothstep(0.02, 0.12, a);
      b.curv = 30.0 * res;
    }
    b.smear = 0.2 * (1.0 - res);
  } else if (type == 7) {
    // float glass: flat
  } else {
    // sheet and drawn glass: the slow waves of the draw, and (close up) the fine cords that run with it
    float amp = type == 2 || type == 6 ? 1.0 : type == 4 ? 0.7 : 0.4;
    b.slope = vec2(n2.r - 0.5, n1.g - 0.5) * vec2(0.03, 0.008) * amp;
    if (px < 0.0026) b.slope.x += (texture2D(tNoise, vec2(st.x * 8.7, st.y * 0.045) + 0.53).g - 0.5) * 0.004 * amp * smoothstep(0.0026, 0.0012, px);
    b.curv = 0.6 * amp;
    if (type == 4) {
      // Georgian wired: a half-inch square mesh rolled into the sheet
      vec2 g = st / 0.0127 + 0.5;
      vec2 d = (0.5 - abs(fract(g) - 0.5)) * 0.0127;
      float w0 = 0.00042;
      float dm = min(d.x, d.y);
      b.wire = smoothstep(w0 + px * 0.8, w0 - px * 0.5, dm) * min(1.0, 2.6 * w0 / px + 0.1);
      // the glass puckers where it closed over the wire
      b.slope += normalize(vec2(d.x < d.y ? 1.0 : 0.0, d.x < d.y ? 0.0 : 1.0) + 1e-4) * smoothstep(0.003, 0.0006, dm) * 0.05 * smoothstep(0.002, 0.0006, px) * sign(fract(d.x < d.y ? g.x : g.y) - 0.5);
    }
  }
  return b;
}
`,Jn=`
// distance (m) from a tape strip; x = across (signed), y = along (0..1), z = sd (negative inside)
vec3 tapeSD(vec2 st, vec4 seg, float hw){
  vec2 a = seg.xy, ab = seg.zw - seg.xy;
  float l = length(ab);
  vec2 t = ab / max(l, 1e-5);
  vec2 d = st - a;
  float along = dot(d, t), across = dot(d, vec2(-t.y, t.x));
  float sd = max(abs(across) - hw, max(-along, along - l));
  return vec3(across / hw, along / max(l, 1e-5), sd);
}
// Fine scratches. rel = this point of the pane relative to where the sun is seen through it (m).
float scratchFlare(vec2 rel, vec2 st, float px, float gate){
  float r = length(rel);
  float th = atan(rel.y, rel.x);
  // hairlines at a constant radius, each a short arc; two sets so that they cross
  float a = texture2D(tNoise, vec2(r * 83.0, th * 0.27 + r * 0.7)).g;
  float b = texture2D(tNoise, vec2(r * 51.0 + 0.4, th * 0.71 - r * 1.3) + st * 0.11).g;
  float line = smoothstep(0.87, 0.895, a) + smoothstep(0.885, 0.905, b) * 0.7;
  return line * smoothstep(0.45, 0.65, gate) * exp(-r * 5.0) * 0.2 * smoothstep(0.0022, 0.0006, px);
}
`,Yn=`
varying vec3 vWorld;
varying vec2 vST;
void main(){
  vST = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`,Xn=`
vec3 lensColor(vec2 d, float dd, vec2 cuv, float rpx, vec3 nrm, vec3 tanS, float vis){
  float hgt = sqrt(max(1.0 - dd * dd, 0.0));
  float aspect = uRes.x / uRes.y;
  vec2 span = vec2(0.3 / aspect, 0.3) * (0.6 + 0.4 * dd * dd);
  vec2 luv = cuv - d * span;
  float lv = log2(max(0.3 * uRes.y / max(rpx, 1.0), 2.0));
  vec3 lc = pyrAll(lv, luv).rgb;
  lc *= mix(0.1, 1.0, smoothstep(0.0, 0.55, hgt));                              // dark meniscus
  lc *= 1.0 + 1.8 * smoothstep(0.35, 0.95, -d.y) * smoothstep(1.0, 0.75, dd);   // the sky pools at the bottom
  float flip = nrm.x > 0.0 ? 1.0 : -1.0;
  vec2 hl = d - vec2(-0.32 * flip, 0.42);
  float win = smoothstep(0.2, 0.06, max(abs(hl.x) * 1.4, abs(hl.y)));
  lc += uGlow[nrm.x > 0.0 ? 1 : 0] * (win * 1.4 + 0.07 * hgt);     // (and a little of the room in the whole of it)
  vec2 Lt = vec2(dot(SUN_DIR, tanS), SUN_DIR.y);
  float spark = smoothstep(0.2, 0.03, length(d + Lt * 0.62));
  lc += SUN_COL * vis * max(dot(-nrm, SUN_DIR), 0.0) * spark * 1.2;
  return lc;
}`,Zn=`
precision highp float;
varying vec3 vWorld;
varying vec2 vST;
// WALL (define): 0 left, 1 right, 2 end, 3 roof / gable / behind the visitor (static fog, no simulation)
uniform vec3 uNormal;         // pane normal, pointing into the corridor
uniform vec3 uTanS;           // world direction of +s on this wall
uniform vec3 uViewDir;        // camera forward
uniform vec2 uRes;
uniform sampler2D tGarden;
uniform vec4 uGS;             // the garden image occupies a corner of its target: uv scale (xy) and last valid uv (zw)
uniform sampler2D tSim;       // r fog, g water film, b age
uniform sampler2D tDir;       // rg doubled-angle stroke direction
uniform sampler2D tScreen;    // sun arriving on this pane (soft leaf shadows), wall space
uniform sampler2D tNoise;
uniform vec2 uSimSize;
uniform float uK, uR;         // frost blur px per q at full fog; near-field gather radius px
uniform vec2 uNearFar;
uniform float uTime, uClear;
uniform vec3 uGlow[7];        // what each hull plane looks like in a reflection
uniform vec3 uAmb;            // what the fog on this wall glows with when no direct sun reaches it
uniform float uSunGain;       // art direction of the direct sun on this wall's fog
${k}
${I}
${fn}
${z}
${Xn}
${An}
${Gn}
${qn}
${Jn}
uniform vec4 uTape[2];
uniform float uCamK;          // px of camera defocus per unit q (only while the lens rests on the pane)
uniform sampler2D tAir;       // a: sun shafts in the garden's air along this line of sight
#if WALL == 1
${He(`SUN_DIR`)}
#endif

vec4 texBicubic(sampler2D t, vec2 uv, vec2 size){
  vec2 p = uv * size - 0.5;
  vec2 f = fract(p); p -= f;
  vec2 f2 = f * f, f3 = f2 * f;
  vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0;
  vec2 w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0;
  vec2 w3 = f3 / 6.0;
  vec2 w2 = 1.0 - w0 - w1 - w3;
  vec2 g0 = w0 + w1, g1 = w2 + w3;
  vec2 h0 = (p - 0.5 + w1 / g0) / size;
  vec2 h1 = (p + 1.5 + w3 / g1) / size;
  return g0.y * (g0.x * texture2D(t, vec2(h0.x, h0.y)) + g1.x * texture2D(t, vec2(h1.x, h0.y)))
       + g1.y * (g0.x * texture2D(t, vec2(h0.x, h1.y)) + g1.x * texture2D(t, vec2(h1.x, h1.y)));
}

// One layer of beads on a jittered grid. Returns local position inside the bead (xy, -1..1), coverage (z), radius in metres (w).
vec4 beadLayer(vec2 st, float cell, float grow, float seed, float px, float rMin, float rMax){
  vec2 g = st / cell;
  vec2 id = floor(g);
  vec3 h = hash32(id + seed);
  float r = mix(rMin, rMax, h.x * h.x) * grow;
  vec2 c = 0.5 + (hash22(id + seed + 7.3) - 0.5) * (1.0 - 2.0 * rMax);
  vec2 d = (fract(g) - c) / max(r, 1e-4);
  d.y = d.y * (0.92 + 0.1 * d.y);                  // gravity: a little heavier at the bottom
  float dd = length(d);
  float aa = px / max(cell * r, 1e-6);
  float m = smoothstep(1.0 + aa, 1.0 - aa, dd) * step(0.02, r) * smoothstep(0.55, 0.3, aa);   // (under ~2 px a bead is not drawn at all)
  return vec4(d, m, cell * r);
}

void main(){
  vec2 fragUV = gl_FragCoord.xy / uRes;
  vec3 toCam = cameraPosition - vWorld;
  float dist = length(toCam);
  vec3 V = toCam / dist;
  float NdV = abs(dot(uNormal, V));
  float sH = uRes.y / 1080.0;
  vec2 st = vST;
  vec2 dsdx = dFdx(st), dsdy = dFdy(st);
  float px = max(length(dsdx), length(dsdy));      // metres per pixel on the pane
  float det = dsdx.x * dsdy.y - dsdx.y * dsdy.x;
  mat2 toPx = mat2(dsdy.y, -dsdx.y, -dsdy.x, dsdx.x) / (abs(det) < 1e-12 ? 1e-12 : det);
  bool closeUp = px < 0.0024;                      // beads only exist where a pixel can hold them
  vec2 wsz = WALL == 2 ? vec2(END_W, WALL_H) : vec2(WALL_LEN, WALL_H);

  // ------------------------------------------------------------------ which pane, and what a century left on it
  vec2 pl, psz; float prow;
  vec4 pane = paneAt(WALL, st, pl, psz, prow);
  int ptype = int(mod(pane.x + 0.5, 8.0));
  float age = pane.w;
#if WALL < 3
  vec4 dA = dressA(st, wsz);
  // (the second layer only holds things that live at the edge of a pane, on an etched one, or along a snail's road)
  vec2 pe = paneEdge(WALL, pl, psz, prow);
  vec4 dB = vec4(0.0);
  if (min(pe.x, pe.y) < 0.03 || ptype == 5 || pane.x > 7.5) dB = dressB(st, wsz, px);
#else
  vec4 dA = vec4(0.35, 0.0, 0.0, 0.0), dB = vec4(0.0);
#endif

  // ------------------------------------------------------------------ condensation state
  vec4 n1 = texture2D(tNoise, st * vec2(0.23, 0.31));
  vec4 n2 = texture2D(tNoise, st * 3.1 + 0.37);
  vec4 n3 = texture2D(tNoise, st * 23.0);
  vec4 sim = vec4(0.95, 0.0, 1.0, 0.0);
  vec3 dir3 = vec3(0.0);
#if WALL < 3
  vec2 suv = st / wsz;
#if TIER > 0
  if (px < 0.002) sim = texBicubic(tSim, suv, uSimSize); else sim = texture2D(tSim, suv);
#else
  sim = texture2D(tSim, suv);
#endif
  dir3 = texture2D(tDir, suv).xyz;
#else
  sim.r = 0.74 + 0.26 * n1.r;
#endif
  vec2 dir2 = dir3.xy;
  float fogS = sim.r, water = sim.g, age2 = sim.b;
  float clearK = 0.0;
#if WALL == 2
  {
    // the end pane lets go of its fog from the centre as the walk ends — a pure function of progress
    vec2 c = (st - vec2(END_W * 0.5, WALL_H * 0.52)) / vec2(END_W * 0.5, WALL_H * 0.5);
    float rr = length(c * vec2(1.0, 0.86)) + (n1.g - 0.5) * 0.5 + (n2.g - 0.5) * 0.16;
    clearK = smoothstep(uClear * 2.3, uClear * 2.3 - 0.55, rr) * step(0.0005, uClear);
    fogS *= 1.0 - clearK;
  }
#endif
  float grain = n2.g * 0.6 + n3.g * 0.4;
  // (every pane fogs in its own way: fluted and new glass carry a thinner, evener film)
  float f = smoothstep(grain * 0.34, grain * 0.34 + 0.66, fogS) * pane.z;

  // old runs: where drops went down an hour ago the fog is still thinner, in fine vertical tracks
  // (on reeded glass they keep to the valleys between the flutes)
  float runs = 0.0;
#if WALL < 3
  if (ptype != 7) {
    float lw = ptype == 1 ? max(pane.y, 0.02) : 0.021;
    float xw = st.x + (ptype == 1 ? 0.0 : (texture2D(tNoise, vec2(st.x * 0.9, st.y * 1.7)).r - 0.5) * 0.012);
    float lane = xw / lw + (ptype == 1 ? 0.5 : 0.0);
    float id = floor(lane);
    vec3 hr = hash32(vec2(id, floor(st.x) + 17.0));
    float cx = ptype == 1 ? abs(fract(lane) - 0.5) : abs(fract(lane) - 0.2 - 0.6 * hr.x);
    float wdt = mix(0.035, 0.11, hr.z) * 0.021 / lw;
    float top = mix(0.25, 1.0, hr.y) * WALL_H;
    runs = step(0.78, hr.z + hr.x * 0.3) * smoothstep(wdt + px / lw, wdt * 0.4, cx) * smoothstep(top, top - 0.08, st.y) * smoothstep(0.0, 0.5, top - st.y + 0.3);
    runs *= 0.55 + 0.45 * n2.r;
    f *= 1.0 - 0.6 * runs * (1.0 - clearK);
  }
#endif

  // streaks left by the stroke: fine lines along the direction the wing moved
  float dl = length(dir2);
  float film = clamp(water * 2.2, 0.0, 1.0) * smoothstep(0.02, 0.2, dl);
  float smear = 0.0;
  if (film > 0.004) {
    float ang = atan(dir2.y, dir2.x) * 0.5;
    vec2 sd = vec2(cos(ang), sin(ang));
    vec2 sp = vec2(dot(st, vec2(-sd.y, sd.x)), dot(st, sd));
    float streak = texture2D(tNoise, sp * vec2(7.0, 0.3)).g * 0.7 + texture2D(tNoise, sp * vec2(29.0, 0.7) + 0.31).g * 0.3;
    // (broken along their length, or they read as engraved lines)
    smear = film * (1.0 - f) * smoothstep(0.3, 0.8, streak) * smoothstep(0.3, 0.62, n2.r + n3.g * 0.25);
    f = max(f, smear * 0.2);
  }

  // ------------------------------------------------------------------ beads
  // water gathers: mature fog carries a few fat beads, a fresh film breaks into many small ones
  vec4 lens = vec4(0.0);     // xy local, z coverage, w radius (m)
#if WALL < 3
  if (closeUp) {
    float lowBias = smoothstep(0.9, 0.0, fract(st.y / WALL_H));
    {
      float cell = 0.0105;
      vec2 cc = (floor(st / cell) + 0.5) * cell / wsz;
      vec4 sc = texture2D(tSim, cc);
      float dens = sc.r * sc.b * (0.10 + 0.28 * n1.r + 0.18 * lowBias) + clamp(sc.g * 1.6, 0.0, 1.0) * 0.5;
      vec3 hh = hash32(floor(st / cell) + 3.7);
      float grow = smoothstep(hh.z, hh.z + 0.22, dens) * (1.0 - clearK * 0.6);
      vec4 b = beadLayer(st, cell, grow, 0.0, px, 0.1, 0.4);
      if (b.z > lens.z) lens = b;
    }
    if (px < 0.0009 && TIER > 0) {
      float cell = 0.0037;
      vec2 cc = (floor(st / cell) + 0.5) * cell / wsz;
      vec4 sc = texture2D(tSim, cc);
      float dens = sc.r * sc.b * (0.16 + 0.3 * n2.r) + clamp(sc.g * 2.2, 0.0, 1.0) * 0.75;
      vec3 hh = hash32(floor(st / cell) + 11.1);
      float grow = smoothstep(hh.z, hh.z + 0.25, dens);
      vec4 b = beadLayer(st, cell, grow, 19.0, px, 0.12, 0.42);
      if (b.z > lens.z) lens = b;
    }
  }
#endif
  float bead = lens.z;
  f *= 1.0 - bead;

  // ------------------------------------------------------------------ the glass itself bends the ray
  Body body = glassBody(ptype, pane.y, st, px, n1, n2);
  float crackD = 1.0, crackL = 0.0;
#if WALL < 2
  if (ptype == 6) {
    crackD = crackDist(st, tNoise);
    crackL = smoothstep(px * 0.9 + 0.00025, px * 0.15, crackD) * clamp(0.0008 / px, 0.12, 1.0);
    // the two lips of a fracture never sit flush: the picture breaks across it
    body.slope += vec2(0.2, 0.1) * smoothstep(0.006, 0.0, crackD) * (0.4 + 0.6 * n2.r);
  }
#endif
  float dz = max(dot(-toCam, uViewDir), 0.05);
  vec2 pxuv = 1.0 / uRes;
  // refraction: water film and frost grain bend the ray a little
  vec2 wob = (vec2(n3.r, n3.a) - 0.5) * (film * (1.0 - f) * 5.0 + f * 1.2) * sH;
  vec2 uv0 = fragUV + wob * pxuv;
  vec2 shK = toPx * body.slope * (0.5 * dist);          // px of shift for a point infinitely far behind (q = 1)
  // the shift grows with the distance behind the pane, which is only known once we have looked: look, shift, look again.
  // A leaf on the glass is not moved at all; nearer things win.
  vec4 g0 = texture2D(tGarden, min(uv0 * uGS.xy, uGS.zw));
  if (dot(shK, shK) * g0.a * g0.a > 0.4) {
    float q0 = g0.a;
    vec2 uvs = uv0 + shK * q0 * pxuv;
    g0 = texture2D(tGarden, min(uvs * uGS.xy, uGS.zw));
    if (g0.a < q0 - 0.03) {
      uvs = uv0 + shK * g0.a * pxuv;
      g0 = texture2D(tGarden, min(uvs * uGS.xy, uGS.zw));
    }
    uv0 = uvs;
  }
  g0.rgb = min(g0.rgb, vec3(40.0));
  // contact: where a leaf lies on the pane there is no room for blur, and the glass under it stays clearer
  float dBehind = dist * g0.a / max(1.0 - g0.a, 1e-3);
  float contact = 1.0 - smoothstep(0.003, 0.02, dBehind);
  f *= 1.0 - 0.86 * contact;
  // sandblasting is frost that no wing can clear
  float etchF = 0.0;
#if WALL < 2
  if (ptype == 5) {
    etchF = smoothstep(-px * 0.75 - 0.0004, px * 0.75 + 0.0004, (dB.a - 0.5) * 0.02) * (0.86 + 0.14 * n3.g);
    f = max(f, etchF * 0.78);
  }
#endif

  // the fog itself, up close: a skin of droplets too small to name
  float macro = smoothstep(0.00035, 0.00008, px);
  float cellN = macro > 0.0 ? texture2D(tNoise, st * 9.0).a : 0.5;
  float micro = mix(1.0, smoothstep(0.05, 0.5, cellN) * 0.4 + 0.68, macro * smoothstep(0.00004, 0.00012, px));
  float fVeil = f * mix(micro, 1.0, etchF);

  float b = f * (0.35 + 0.65 * f);
  // blur per unit of q: the fog's scattering cone, plus what the relief of the glass squeezes into each pixel
  float kq = b * uK + dist * (0.55 * body.curv + 0.5 * body.smear / max(px, 1e-5)) + uCamK;
  float nearCov = pyrAllAt(4, uv0).a;
  float minR = mix(1.15, 0.7, contact);
  float qN = uR / uK;                                   // q at the near/mid boundary
  float Rg = clamp(kq * qN * 1.2, minR, uR);
  vec3 nearSum = vec3(0.0), otherSum = vec3(0.0);
  float nearW = 0.0, otherW = 0.0;
  {
    float coc0 = max(kq * g0.a, minR);
    float n0 = 1.0 - smoothstep(0.7 * uR, 1.15 * uR, uK * g0.a);
    float wc = 0.6;
    nearSum += g0.rgb * n0 * wc; nearW += n0 * wc; otherSum += g0.rgb * (1.0 - n0) * wc; otherW += (1.0 - n0) * wc;
#if WALL < 3
    if (nearCov > 0.002 || Rg < 3.0) {
      int taps = Rg < 3.0 ? 5 : GATHER_TAPS;
      float rot = ign(gl_FragCoord.xy) * 6.2831853;
      for (int i = 0; i < GATHER_TAPS; i++) {
        if (i >= taps) break;
        float t = (float(i) + 0.75) / float(taps);
        float r = t * Rg;
        float a = rot + float(i) * 2.39996323;
        vec2 o = vec2(cos(a), sin(a)) * r;
        vec4 s = texture2D(tGarden, min((uv0 + o * pxuv) * uGS.xy, uGS.zw));
        s.rgb = min(s.rgb, vec3(40.0));
        float coc = max(kq * s.a, minR);
        if (s.a > g0.a) coc = min(coc, coc0 * 1.25);
        float w = smoothstep(r - 1.0, r + 1.0, coc) * (0.25 + t * 1.5);   // density ∝ 1/r → weight ∝ r
        float n = 1.0 - smoothstep(0.7 * uR, 1.15 * uR, uK * s.a);
        nearSum += s.rgb * n * w; nearW += n * w;
        otherSum += s.rgb * (1.0 - n) * w; otherW += (1.0 - n) * w;
      }
    }
#endif
  }
  float nearA = nearW / max(nearW + otherW, 1e-5);
  vec3 nearC = nearSum / max(nearW, 1e-5);
  vec3 sharpOther = otherSum / max(otherW, 1e-5);

  float qM = 2.2 * qN, qF = 0.55;
  float blurM = kq * qM;
  float blurF = kq * qF;
  vec3 behind = sharpOther;
  float midA = 0.0;
  if (blurF >= 1.0 || otherW < 1e-4) {
    // (clear glass needs none of this: the sharp samples already in hand are the answer)
    float lvM = log2(max(blurM, 0.01)) - 0.2;
    float lvF = log2(max(blurF, 0.01)) - 0.2;
    vec2 jit = (vec2(n3.g, n3.b) - 0.5) * pxuv;
    vec4 farS = pyrFar(lvF, uv0 + jit * exp2(clamp(lvF, 2.0, 8.0)) * 0.6);
    vec4 midS = pyrMid(lvM, uv0 + jit * exp2(clamp(lvM, 2.0, 8.0)) * 0.6);
    vec3 farC = farS.rgb / max(farS.a, 1e-4);
    vec3 midC = midS.rgb / max(midS.a, 1e-4);
    midA = clamp(midS.a / max(midS.a + farS.a, 1e-4), 0.0, 1.0);
    if (farS.a < 1e-3) farC = midC;
    // barely blurred (thin fog, no defocus): lean on the sharp samples (the pyramid starts at a 4 px blur)
    vec3 farU = mix(sharpOther, farC, clamp(lvF * 0.6, 0.0, 1.0));
    vec3 midU = mix(sharpOther, midC, clamp(lvM * 0.6, 0.0, 1.0));
    if (otherW < 1e-4) { farU = farC; midU = midC; }
    behind = mix(farU, midU, midA);
  }
  vec3 through = nearC * nearA + behind * (1.0 - nearA);
#if WALL != 1
  // shafts of low sun in the air of the garden (nothing of them in front of a leaf that touches the glass)
  // (two taps a low-resolution texel apart: the march is jittered, and this is what smooths the jitter away)
  vec2 ao = pxuv * 2.6;
  through += SUN_COL * 0.5 * (texture2D(tAir, fragUV + ao).a + texture2D(tAir, fragUV - ao).a) * (1.0 - contact) * (1.0 - 0.7 * nearA);
#endif

  // ------------------------------------------------------------------ the light that arrives at the pane from behind
  float vis = 1.0;
  float sunFacing = max(dot(-uNormal, SUN_DIR), 0.0);
#if WALL == 0 || WALL == 2
  vis = texture2D(tScreen, suv).r;
#elif WALL == 3
  if (sunFacing > 0.0) vis = shadow1(vWorld - uNormal * 0.006);
#endif
  vec4 wide = pyrAllAt(6, uv0);                       // everything behind, widely averaged (rgb), and how much of it stands near (a)
  float open = (1.0 - 0.88 * nearA) * (1.0 - 0.4 * midA * (1.0 - nearA)) * (1.0 - 0.45 * smoothstep(0.0, 0.8, wide.a));
  vec3 sunOut = vec3(0.0);
  float cosVL = max(dot(-V, SUN_DIR), 0.0);
  if (sunFacing > 0.0) {
    float c2 = cosVL * cosVL;
    float phase = 0.10 + 0.2 * c2 + 0.5 * c2 * c2 * c2 * c2;
    sunOut = SUN_COL * vis * (0.35 + 0.65 * sunFacing) * phase * uSunGain;
  }
#if WALL == 1
  // the shade wall: what is left of the beam after the far garden, the far glass and the width of the corridor is
  // a soft warm dapple, not a picture (kept in a small texture: see ShadeScreen)
  float dapple = texture2D(tScreen, suv).r;
  // (art direction: brightest around the one place the path stops to look at it)
  vec2 dsp = (st - vec2(3.6, 0.96)) / vec2(0.9, 0.7);
  sunOut = SUN_COL * dapple * max(dot(uNormal, SUN_DIR), 0.0) * uSunGain * (1.0 + 3.2 * exp(-dot(dsp, dsp)));
  // …and in it, the shadow of whoever is flying here: it takes the sun, and a share of everything else with it, so
  // that it reads as a shadow on a white screen and not as a patch of the wall's own blue
  float own = 1.0 - bfShadow(vWorld);
  sunOut *= 1.0 - own * 0.94;
#elif WALL == 3
  else {
    float sunFront = max(dot(uNormal, SUN_DIR), 0.0);
    if (sunFront > 0.0) sunOut = SUN_COL * shadow1(vWorld + uNormal * 0.02 + (vec3(n3.r, n3.g, n3.a) - 0.5) * 0.1) * 0.3 * sunFront * uSunGain;
  }
#endif
  // more sky reaches the top of a pane than its foot, where the planting is thickest
  float hgt = clamp(vWorld.y / EAVE, 0.0, 1.3);
  vec3 amb = uAmb * (0.82 + 0.36 * n1.g) * mix(0.42, 1.12, smoothstep(0.08, 0.85, hgt));
  if (ptype == 1) {
    // A flute is a lens in front of the frost: it gathers the light behind it into a line on the inner face. The sky
    // makes a soft bright core down the middle of every flute; the sun, a hot line that sits where its angle puts it.
    float res = smoothstep(2.0, 4.5, pane.y / px);
    float u = body.uu;
    float us = clamp(dot(SUN_DIR, uTanS) / max(-dot(SUN_DIR, uNormal), 0.2) * 0.55, -0.7, 0.7);
    float du = (u - us) / 0.3;
    amb *= mix(1.0, 0.62 + 0.76 * (1.0 - u * u) * (1.0 - 0.35 * u * u), res);
    sunOut *= mix(1.0, 0.25 + 2.0 * exp(-du * du), res);
  }
  vec3 glow = (amb + wide.rgb * 0.22) * open + sunOut;  // (+ the pane's own multiple scattering)
#if WALL == 1
  glow *= 1.0 - 0.34 * own * smoothstep(0.02, 0.2, dapple);
#endif

  // ------------------------------------------------------------------ the outside face: algae, dirt, a snail's road
  float dirt = dA.r * (0.6 + 0.4 * n2.g);
  float algae = dA.g * smoothstep(0.12, 0.5, dA.g + (n3.g - 0.5) * 0.5);
  through = mix(through, (glow * 1.6 + through * 0.5) * mix(vec3(0.07, 0.2, 0.03), vec3(0.2, 0.36, 0.05), n3.a), algae * 0.82);
#if WALL < 3
  float snailD = (1.0 - dB.r) * 0.02;
  if (dB.r > 0.5 && px < 0.004) {
    // dried slime: two bright edges and a dull broken sheen between them
    float edge = smoothstep(0.0012 + px, 0.0, abs(snailD - 0.0036));
    float bodyS = smoothstep(0.0036, 0.002, snailD) * (0.25 + 0.75 * smoothstep(0.35, 0.75, texture2D(tNoise, st * vec2(41.0, 57.0)).g));
    float sl = (edge * 0.3 + bodyS * 0.2) * smoothstep(0.004, 0.0015, px);
    through += (glow * 0.9 + SUN_COL * vis * sunFacing * 0.5 * smoothstep(0.55, 0.9, n3.b)) * sl;
  }
#endif
  // ------------------------------------------------------------------ inside the glass: its colour, its wire, its flutes
  through *= mix(vec3(1.0), vec3(0.88, 0.98, 0.9), 0.8 * age);                    // old glass is green in section
  if (body.wire > 0.0) through = mix(through, glow * vec3(0.05, 0.045, 0.04) + SUN_COL * vis * sunFacing * 0.012, body.wire * 0.92);
  if (body.rib > 0.0) {
    // the cusp between two flutes: a dark seam, then everything the neighbouring cylinder gathers
    through = through * (1.0 - 0.5 * body.rib) + (wide.rgb * 0.75 + sunOut * 1.4) * body.rib * 0.55;
  }
  float sunLine = 0.0;
#if WALL == 0 || WALL == 2
  if (ptype == 1 && vis > 0.003) {
    // each flute holds one image of the sun: a hot vertical line where its slope turns the ray toward it. Flutes do
    // nothing vertically, so the lines only light up in the band of the pane that stands at the sun's own height.
    vec3 E = -V;
    float a = dot(E, uTanS) / max(-dot(E, uNormal), 0.05), a2 = dot(SUN_DIR, uTanS) / max(-dot(SUN_DIR, uNormal), 0.05);
    float e1 = E.y / max(-dot(E, uNormal), 0.05), e2 = SUN_DIR.y / max(-dot(SUN_DIR, uNormal), 0.05);
    float need = (a2 - a) * 1.25;
    float ds = (body.slope.x - need) / 0.07;
    float dv = (e2 - e1) / 0.3;
    sunLine = exp(-ds * ds) * exp(-dv * dv) * vis * step(0.5, smoothstep(2.0, 4.5, pane.y / px));
    through += SUN_COL * sunLine * 2.2 * (1.0 - 0.8 * f);
  }
#endif

  // ------------------------------------------------------------------ frost: a screen that light falls on
  // The fog is lit from behind. What reaches it is the sky and the bright air of the garden (uAmb) — less of it where
  // something stands close to the pane: sharply where a leaf touches, softly where it only leans near — and the sun.
  // Lime, dust and the film of dirt outside scatter the same light; no wing clears those.
  float dep = dA.b * (0.55 + 0.45 * n3.g);
  float veil = 1.0 - (1.0 - fVeil) * (1.0 - 0.5 * dep) * (1.0 - 0.2 * dirt);
  vec3 col = through * (1.0 - 0.25 * fVeil) * (1.0 - 0.3 * dep) * (1.0 - 0.16 * dirt) + glow * veil * mix(vec3(1.0), vec3(1.08, 1.04, 0.96), dep);
  col += glow * dep * 0.4;                              // (chalk is whiter than water: a tide-mark shows even through the fog)
  // a leaf lying on the glass is wet where it touches: darker, deeper
  col = mix(col, col * vec3(0.8, 0.92, 0.72), contact * 0.5);
  // sparkle of the droplet skin against the sun, only when the lens is close enough to resolve it
  col += SUN_COL * vis * sunFacing * macro * f * smoothstep(0.16, 0.02, cellN) * 0.2 * smoothstep(0.00004, 0.00012, px);
#if WALL < 3
  // scales: where a wing has beaten against the pane it leaves dust that takes the light
  if (dir3.z > 0.01 && px < 0.003) {
    float sc = texture2D(tNoise, st * 61.0 + 0.13).b;
    float tw = smoothstep(1.0 - 0.3 * dir3.z, 1.0, sc) * smoothstep(0.003, 0.0012, px);
    col += (glow * 3.0 + SUN_COL * vis * sunFacing * 1.4 + uGlow[WALL == 1 ? 0 : 1] * 0.8) * tw * (0.5 + 0.5 * n3.r);
    col *= 1.0 - 0.1 * dir3.z * smoothstep(0.3, 0.7, n3.g);
  }
#endif

  // ------------------------------------------------------------------ beads: tiny wide-angle lenses
  if (bead > 0.001) {
    vec2 d = lens.xy;
    vec2 offPx = toPx * (d * lens.w);
    vec2 cuv = fragUV - offPx * pxuv;
    vec3 lc = lensColor(d, min(length(d), 1.0), cuv, lens.w / max(px, 1e-7), uNormal, uTanS, vis);
    col = mix(col, lc, bead);
  }

  // ------------------------------------------------------------------ the inner surface: what the corridor sees of itself
  vec3 Nn = normalize(uNormal - (uTanS * body.slope.x + vec3(0.0, 1.0, 0.0) * body.slope.y) * 0.9 + vec3(n3.r - 0.5, n3.g - 0.5, n3.a - 0.5) * 0.05 * f);
  vec3 Rd = reflect(-V, Nn);
  Rd -= uNormal * min(dot(Rd, uNormal) - 0.02, 0.0);     // (a flute can throw the mirror ray back into the glass: keep it in the room)
  int ri; float rt = hullExit(vWorld + uNormal * 0.002, Rd, 7, ri);
  vec3 rp = vWorld + Rd * rt;
  vec3 env = uGlow[ri] * (ri < 5 ? 0.25 + 0.75 * frameOpen(ri, rp, 0.02 + 0.1 * f) : 1.0);
  // (the mirror is capped: a wiped streak seen at a glancing angle must still be a window, not a flat reflection)
  float fres = min(0.04 + 0.96 * pow(1.0 - abs(dot(Nn, V)), 5.0), 0.3);
  col = mix(col, env, fres * (1.0 - 0.55 * f));
  if (ptype == 1) {
    // and each flute carries one thin bright line: the roof, rolled up in a cylinder. It slides as the eye moves.
    float res = smoothstep(2.5, 6.0, pane.y / px);
    float uh = clamp(dot(V, uTanS) * 0.95, -0.82, 0.82);
    float dh = (body.uu - uh) / (0.05 + 1.2 * px / pane.y);
    col += (uGlow[3] + uGlow[4]) * (0.22 * exp(-dh * dh) * res * (1.0 - 0.5 * f));
  }

  // ------------------------------------------------------------------ what has run down it, and what holds it in
  col *= mix(vec3(1.0), vec3(0.5, 0.43, 0.3), dA.a * 0.62);
#if WALL < 2
  {
    // grime where panes meet steel: old glass is never clean at its edges
    float edge = min(pe.x, pe.y - 0.0);
    float grime = smoothstep(0.09, 0.0, edge - n1.g * 0.05 - n2.g * 0.02) * (0.45 + 0.55 * smoothstep(0.5, 0.0, st.y));
    col *= mix(vec3(1.0), vec3(0.42, 0.5, 0.36), grime * 0.75 * (0.15 + 0.85 * age));
  }
#endif
#if WALL < 3 && TIER > 1
  if (sunFacing > 0.0 && vis > 0.02 && px < 0.0022) {
    // hairline scratches: invisible until the sun rakes across them, and then only the ones that lie square to it —
    // so they close into broken rings around the place where the sun stands behind the pane
    vec3 sp = cameraPosition + SUN_DIR * (dot(vWorld - cameraPosition, uNormal) / min(dot(SUN_DIR, uNormal), -0.05));
    vec2 rel = vec2(dot(vWorld - sp, uTanS), vWorld.y - sp.y);
    col += SUN_COL * vis * scratchFlare(rel, st, px, n1.r) * (0.25 + 0.75 * age) * (1.0 - 0.7 * f) * smoothstep(0.00012, 0.0005, px);
  }
#endif
#if WALL < 2
  if (ptype == 6) {
    // the fracture: a bright lip where it faces the light, a dark one where it does not
    col = mix(col, col * 0.3 + (glow * 1.6 + sunOut * 4.0 * smoothstep(0.55, 0.8, n2.r) + env * 0.5) * (0.2 + 0.8 * n2.g), crackL * 0.85);
    // and the tape that has held it since: yellowed, lifting at the edges, glowing where the sun is behind it
    for (int i = 0; i < 2; i++) {
      vec3 tp = tapeSD(st, uTape[i], 0.024);
      float ta = smoothstep(px * 0.7, -px * 0.7, tp.z + (n3.g - 0.5) * 0.0016);
      if (ta > 0.0) {
        float wr = texture2D(tNoise, vec2(tp.y * 0.9 + float(i) * 0.3, tp.x * 0.07)).g;
        float weave = 0.9 + 0.1 * sin(tp.x * 60.0) * sin(tp.y * 420.0);
        vec3 tc = (glow * 1.5 + col * 0.35) * vec3(0.95, 0.66, 0.27) * weave * (0.7 + 0.5 * wr);
        tc *= 1.0 - 0.45 * smoothstep(0.75, 1.0, abs(tp.x)) - 0.3 * smoothstep(0.035, 0.0, min(tp.y, 1.0 - tp.y));   // dirt along the edges
        tc += env * 0.12 * smoothstep(0.55, 0.8, wr);
        col = mix(col, tc, ta * 0.9);
        f = max(f, ta);
      }
    }
  }
#endif
#if WALL < 3
  {
    // putty: a bead of linseed and chalk along every bar, cracked, with pieces gone
    float pd = (dB.g - 0.5) * 0.03;
    float pm = smoothstep(-px, px, pd) * step(0.02, age);
    if (pm > 0.0) {
      vec3 pc = mix(vec3(0.34, 0.33, 0.27), vec3(0.16, 0.17, 0.12), n2.g) * (0.55 + 0.6 * n3.g);
      pc = mix(pc, vec3(0.05, 0.1, 0.035), smoothstep(0.3, 0.8, dA.g + n2.r * 0.3) * 0.6);                           // green where it stays damp
      vec3 light = uGlow[WALL == 0 ? 1 : 0] * 0.55 + (uGlow[3] + uGlow[4]) * 0.2 + uGlow[5] * 0.5 + glow * 0.25;
      col = mix(col, pc * light * (0.5 + 0.5 * smoothstep(0.0, 0.006, pd)), pm);
      f = max(f, pm);
    }
  }
#endif
  gl_FragColor = vec4(max(col, 0.0), 1.0);
  // where the pane is clear the lens sees THROUGH it: hand the depth of the garden to the depth of field
  float clearness = (1.0 - f) * (1.0 - f) * (1.0 - bead) * (1.0 - smear) * (1.0 - contact) * (1.0 - veil);
  // (not all of it: a lens focused on the pane would turn everything behind a wiped streak to mush, and the point of
  // wiping is to see. Only the end wall, when it lets go, hands over the true depth of the garden.)
  float zTrue = dz / max(1.0 - g0.a, 0.03);
  float zSeen = min(zTrue, dz * 1.16 + 0.02);
#if WALL == 2
  zSeen = mix(zSeen, zTrue, clearK);
#endif
  float zv = mix(dz, zSeen, clearness);
  gl_FragDepth = clamp((1.0 / uNearFar.x - 1.0 / zv) / (1.0 / uNearFar.x - 1.0 / uNearFar.y), 0.0, 1.0);
}`;function Qn({wall:t,normal:n,tanS:r,shared:i,taps:a,amb:o,sunGain:s,tier:c=2}){return new e({vertexShader:Yn,fragmentShader:Zn,defines:{GATHER_TAPS:a,WALL:t,TIER:c},uniforms:{...i,...kn(Math.min(t,2)),tDress:{value:null},tAir:{value:null},uDressTexel:{value:.004},uAmb:{value:o},uSunGain:{value:s},uNormal:{value:n},uTanS:{value:r},tSim:{value:null},tDir:{value:null},tScreen:{value:null},uSimSize:{value:new A(1,1)}}})}var q=0,$n=1,er=2,tr=3,nr=class{constructor(){this.pos=[],this.nrm=[],this.uv=[],this.dim=[],this.kind=[],this.idx=[],this.m=new y,this.nm=new n,this.v=new j}_push(e,t,n){let r=this.pos.length/3,i=e.attributes.position,a=e.attributes.normal,o=e.attributes.uv;this.nm.getNormalMatrix(this.m);for(let e=0;e<i.count;e++){this.v.fromBufferAttribute(i,e).applyMatrix4(this.m),this.pos.push(this.v.x,this.v.y,this.v.z),this.v.fromBufferAttribute(a,e).applyMatrix3(this.nm).normalize(),this.nrm.push(this.v.x,this.v.y,this.v.z),this.uv.push(o.getX(e),o.getY(e));let r=n(e);this.dim.push(r[0],r[1]),this.kind.push(t)}let s=e.index;for(let e=0;e<s.count;e++)this.idx.push(s.getX(e)+r);e.dispose()}box(e,t,n,r,i,a,o=q,s=0){this.m.makeRotationZ(s).setPosition(r,i,a);let c=[[n,t],[n,t],[e,n],[e,n],[e,t],[e,t]];this._push(new de(e,t,n),o,e=>c[Math.floor(e/4)])}rod(e,t,n,r=q,i=10){let a=new j(...e),o=new j(...t),s=a.distanceTo(o),c=new l().setFromUnitVectors(new j(0,1,0),o.clone().sub(a).normalize());this.m.compose(a.clone().add(o).multiplyScalar(.5),c,new j(1,1,1)),this._push(new ee(n,n,s,i,1,!1),r,()=>[50,50])}lathe(e,t,n,r,i,a=20){this.m.makeTranslation(t,n,r),this._push(new c(e.map(e=>new A(e[0],e[1])),a),i,()=>[50,50])}build(){let e=new re;return e.setAttribute(`position`,new r(this.pos,3)),e.setAttribute(`normal`,new r(this.nrm,3)),e.setAttribute(`uv`,new r(this.uv,2)),e.setAttribute(`aDim`,new r(this.dim,2)),e.setAttribute(`aKind`,new r(this.kind,1)),e.setIndex(this.idx),e}};function rr(){let e=new nr,t=[];for(let e=4;e>=-14-1e-6;--e)t.push(e);let n=F-L,r=(F+L)/2,i=Math.atan2(R-F,M),a=Math.hypot(R-F,M);for(let o of[-1,1]){let s=o*M;e.box(.2,L,18.2,s+o*.04,L/2,-5,er),e.box(.07,.035,18,s-o*.02,L+.0175,-5,q);for(let c of t){e.box(.04,n,.012,s-o*.02,r,c,q),e.box(.008,n,.052,s-o*.044,r,c,q),e.box(.075,.008,.11,s-o*.04,L+.039,c,q);for(let t of[-.038,.038])e.rod([s-o*.055,L+.043,c+t],[s-o*.055,L+.054,c+t],.008,q,6);e.box(.006,.07,.1,s-o*.05,ve,c,q);for(let t of[-.034,.034])e.rod([s-o*.053,ve,c+t],[s-o*.064,ve,c+t],.007,q,6);let t=o*M*.5,l=(F+R)/2;e.box(a,.045,.012,t,l-.022,c,q,-o*i),e.box(a,.008,.05,t,l-.048,c,q,-o*i),e.box(.006,.16,.16,s-o*.05,F-.06,c,q);for(let[t,n]of[[-.03,-.05],[-.03,.05],[-.1,0]])e.rod([s-o*.053,F+t,c+n],[s-o*.063,F+t,c+n],.007,q,6)}e.box(.032,.044,18,s-o*.016,ve,-5,q),e.box(.07,.07,18,s-o*.03,F,-5,q),e.box(.03,.05,18,o*.58,F+(R-F)*(1-.58/M)-.03,-5,q,-o*i)}e.box(.06,.09,18,0,R-.05,-5,q);for(let n=0;n<t.length;n+=2){let r=t[n];e.rod([-M+.05,F-.04,r],[M-.05,F-.04,r],.007,q,8),e.rod([-.06,F-.04,r],[.06,F-.04,r],.014,q,6)}e.box(.1,F-L,.05,-M+.02,r,-13.975,q),e.box(.1,F-L,.05,M-.02,r,-13.975,q),e.box(Be,.07,.06,0,F,-13.97,q),e.box(Be+.2,L,.2,0,L/2,-14.04,er),e.box(Be,.035,.07,0,L+.0175,-13.98,q),e.box(.04,R-F,.03,0,(R+F)/2,-13.98,q);for(let t of[-1,1])e.box(a,.05,.04,t*M*.5,(F+R)/2-.025,-13.98,q,-t*i);let o=R-.2;e.rod([0,o,4],[0,o,-13.9],.011,$n,10);for(let n of t)e.rod([0,o,n+.5],[0,R-.09,n+.5],.003,q,5),e.rod([0,o-.011,n+.25],[0,o-.045,n+.25],.006,$n,8),e.rod([0,o-.045,n+.25],[0,o-.052,n+.25],.009,$n,8),e.rod([0,o+.016,n-.02],[0,o-.016,n-.02],.014,$n,8);for(let t of[-2.5,-6.5,-10.5]){let n=R-.1,r=3.02;e.rod([.16,n,t],[.16,3.14,t],.0035,tr,5),e.lathe([[.012,.13],[.03,.12],[.036,.07],[.09,.03],[.17,-.02],[.175,-.03],[.165,-.025],[.085,.022],[.03,.06]],.16,r,t,tr,24),e.lathe([[0,-.075],[.03,-.06],[.042,-.025],[.03,.02],[.016,.04]],.16,r,t,tr,14)}return e.build()}function ir(e,t,n,i,a){let o=new re;return o.setAttribute(`position`,new r([...e,...t,...n,...i],3)),o.setAttribute(`uv`,new r(a.flat(),2)),o.setIndex([0,1,2,0,2,3]),o}function ar(t,n){let i=new h,a=[],o=e=>(a.push(e),e),c=t.quality.level>=2?10:t.quality.level===1?8:6,l=[],d={left:new j(.115,.115,.098),right:new j(.075,.1,.12),end:new j(.11,.115,.095),roof:new j(.14,.18,.22)},f=(e,r,a,u,f=d.roof,p=.36)=>{let m=o(Qn({wall:r,normal:new j(...a),tanS:new j(...u),shared:n,taps:r===3?Math.min(c,8):c,amb:f,sunGain:p,tier:t.quality.level}));m.side=2;let h=new s(o(e),m);return h.frustumCulled=!1,i.add(h),l.push(m),m},p=be,m={};m.left=f(ir([-M,L,1],[-M,L,-14],[-M,F,-14],[-M,F,1],[[0,0],[15,0],[15,p],[0,p]]),0,[1,0,0],[0,0,-1],d.left,.4),m.right=f(ir([M,L,1],[M,L,-14],[M,F,-14],[M,F,1],[[0,0],[15,0],[15,p],[0,p]]),1,[-1,0,0],[0,0,-1],d.right,.04),m.end=f(ir([-M,L,-14],[M,L,-14],[M,F,-14],[-M,F,-14],[[0,0],[Be,0],[Be,p],[0,p]]),2,[0,0,1],[1,0,0],d.end,.36),f(ir([-M,L,4],[-M,L,1],[-M,F,1],[-M,F,4],[[-3,0],[0,0],[0,p],[-3,p]]),3,[1,0,0],[0,0,-1],d.left,.4),f(ir([M,L,4],[M,L,1],[M,F,1],[M,F,4],[[37,0],[40,0],[40,p],[37,p]]),3,[-1,0,0],[0,0,-1],d.right,.02);let g=Math.hypot(R-F,M),_=[(R-F)/g,M/g];f(ir([-M,F,4],[-M,F,-14],[0,R,-14],[0,R,4],[[60,0],[78,0],[78,g],[60,g]]),3,[_[0],-_[1],0],[0,0,-1]),f(ir([M,F,4],[M,F,-14],[0,R,-14],[0,R,4],[[90,0],[108,0],[108,g],[90,g]]),3,[-_[0],-_[1],0],[0,0,-1]);{let e=new re;e.setAttribute(`position`,new r([-M,F,-14,M,F,-14,0,R,-14],3)),e.setAttribute(`uv`,new r([120,0,120+Be,0,120+M,R-F],2)),e.setIndex([0,1,2]),f(e,3,[0,0,1],[1,0,0])}let v=o(new e({vertexShader:Bn,fragmentShader:Vn,uniforms:n})),b=new s(o(rr()),v);b.frustumCulled=!1,i.add(b);let x=o(new e({vertexShader:Hn,fragmentShader:Un,uniforms:{...n,tScene:{value:null},uViewProj:{value:new y}}})),S=new u(M*2,18);S.rotateX(-Math.PI/2);let C=new s(o(S),x);return C.position.set(0,0,-5),C.frustumCulled=!1,i.add(C),{scene:i,glass:l,mats:m,floorMat:x,solidMat:v,dispose(){for(let e of a)e.dispose()}}}var or=`
attribute vec4 aDrop;      // x, y on the wall (m), radius (m), stretch
uniform vec3 uOrigin, uAxisU, uAxisV, uNormal;
uniform vec2 uRes;
varying vec2 vLocal;
varying vec2 vCentreUV;
varying vec2 vWallUV;
varying float vRpx;
varying float vTail;
void main(){
  float r = aDrop.z;
  float tail = aDrop.w;
  vec2 loc = position.xy * 1.3;
  if (position.y > 0.0) loc.y *= 1.0 + tail;
  vec2 st = aDrop.xy + loc * r;
  vec3 P = uOrigin + uAxisU * st.x + uAxisV * st.y + uNormal * 0.0006;
  vec3 C = uOrigin + uAxisU * aDrop.x + uAxisV * aDrop.y;
  vec4 cc = projectionMatrix * viewMatrix * vec4(C, 1.0);
  vCentreUV = cc.xy / cc.w * 0.5 + 0.5;
  vRpx = r * projectionMatrix[1][1] * 0.5 * uRes.y / max(cc.w, 1e-4);
  vLocal = loc; vTail = tail; vWallUV = aDrop.xy;
  gl_Position = r > 0.0 ? projectionMatrix * viewMatrix * vec4(P, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
}`,sr=`
precision highp float;
varying vec2 vLocal;
varying vec2 vCentreUV;
varying vec2 vWallUV;
varying float vRpx;
varying float vTail;
uniform vec3 uNormal, uAxisU;
uniform vec2 uRes, uWallSize;
uniform vec3 uGlow[7];
uniform sampler2D tScreen;
uniform float uHasScreen;
${k}
${I}
${fn}
${Xn}
void main(){
  // a drop that is moving drags a narrowing tail behind (above) it
  vec2 d = vLocal;
  if (d.y > 0.0) {
    float ty = d.y / (1.0 + vTail);
    float w = mix(1.0, 0.42, smoothstep(0.0, 1.0, ty) * min(vTail, 1.0));
    d = vec2(d.x / w, ty);
  }
  float dd = length(d);
  float aa = 1.4 / max(vRpx, 0.5);
  float alpha = smoothstep(1.0 + aa, 1.0 - aa, dd) * smoothstep(0.25, 1.1, vRpx);
  if (alpha < 0.003) discard;
  float vis = uHasScreen > 0.5 ? texture2D(tScreen, vWallUV / uWallSize).r : 0.0;
  vec3 lc = lensColor(d, min(dd, 1.0), vCentreUV, vRpx, uNormal, uAxisU, vis);
  gl_FragColor = vec4(lc, alpha);
}`;function cr(t,n,r,i){let a=new m;a.setAttribute(`position`,new le(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),a.setIndex([0,1,2,0,2,3]);let o=new p(n.data,4).setUsage(_);a.setAttribute(`aDrop`,o),a.instanceCount=n.n;let c=new e({vertexShader:or,fragmentShader:sr,uniforms:{...r,uOrigin:{value:t.origin},uAxisU:{value:t.u},uAxisV:{value:t.v},uNormal:{value:t.n},uWallSize:{value:new A(t.w,t.h)},tScreen:{value:i},uHasScreen:{value:+!!i}},transparent:!0,depthWrite:!1,side:2}),l=new s(a,c);return l.frustumCulled=!1,l.renderOrder=5,{mesh:l,attr:o,geo:a,mat:c}}var lr=.16,ur=.046,dr=.06,fr=new j,pr=new j,J=new j,Y=new A,mr=class{constructor(e,t,n,r=null){this.cond=e,this.rnd=t,this.onTap=n,this.onBeat=r,this.auto=null,this.ghostOn=!1,this.ghostRuns=0,this.real=!1,this.moved=0,this._strokes=0,this.since=9,this.target=new j,this.ghost={wait:2.2,t:0,hops:[],wall:-1},this.rub=0,this.touching=!1,this.cool=0,this.quiet=!1}mark(e,t,n,r,i,a,o,s){let c=this.cond,l=this.rnd;for(let s of[-1,1]){let u=s*(1+(l()-.5)*.4),d=Math.cos(u),f=Math.sin(u),p=r*d-i*f,m=r*f+i*d;c.fan(e,t+p*a*.08,n+m*a*.08,p,m,a*(.85+l()*.3),o)}if(s)for(let[a,o]of We)c.foot(e,t+(r*o-i*a)*Te,n+(i*o+r*a)*Te,.0015)}_plan(e){let t=this.ghost,n=-1,r=lr*.92;for(let t=0;t<3;t++){let i=P[t],a=i[3]-(i[0]*e.base.x+i[1]*e.base.y+i[2]*e.base.z);a<r&&(r=a,n=t)}if(n<0)return!1;ye(n,e.base,Y);let i=this.rnd,a=Y.x+(i()-.5)*.16,o=Y.y-.06+(i()-.5)*.06,s=0;t.hops=[];let c=3+Math.floor(i()*4);for(let e=0;e<c;e++){let e=.3+i()*.3;t.hops.push({t0:s,t1:s+e,s:a,t:o}),s+=e+(i()<.3?.4+i()*.5:.05),a+=(i()-.5)*.09,o+=.035+i()*.05}return t.hops.push({t0:s,t1:s+.5,s:a+(i()-.5)*.1,t:o-.1-i()*.08,away:!0}),t.T=s+.5,t.t=0,t.wall=n,!0}_ghost(e,t,n){let r=this.ghost;if(!r.hops.length)return r.wait-=e,r.wait<=0&&(r.wait=this._plan(t)?0:1.5),!1;r.t+=e;let i=r.hops[r.hops.length-1];for(let e of r.hops)if(r.t<e.t1){i=e;break}let a=N[r.wall];return n.copy(a.origin).addScaledVector(a.u,i.s).addScaledVector(a.v,i.t).addScaledVector(a.n,i.away?.12:-.03),r.t>=r.T&&(r.hops.length=0,r.wait=2.6+this.rnd()*3.2,this.ghostRuns++),!0}update(e,t,n){let{pointer:r,dt:i,progress:a}=e;if(i<=0)return;let o=e.play,s=!!o&&o.mode===`play`,c=!!o&&o.mode===`scroll`,l=s||c,u=l?o.aim.active:r.inside&&r.idle<5;this.real=u,this.moved=0;let d=n.air,f=this.ghost;this.rub*=Math.exp(-3*i),this.cool-=i;let p=1-O(.925,.95,a),m=u?te(l?-o.aim.dx*.9:-r.sx*.75,-.65,.65)*p:0,h=n.yaw;n.yaw+=(m-n.yaw)*(1-Math.exp(-(d<.5?2.2:6)*i)),n.yawRate=(n.yaw-h)/i;let g=this.target.copy(n.base),_=!1,v=lr,y=s||c&&u;if(y){let e=9;for(let t=0;t<3;t++){let r=P[t];e=Math.min(e,r[3]-(r[0]*n.base.x+r[1]*n.base.y+r[2]*n.base.z))}e<.22&&(v=Math.max(lr,e+.05))}if(d>.5){if(u){f.wait=2.5,f.hops.length=0,fr.set(c?o.aim.x:r.x,c?o.aim.y:r.y,.5).unproject(t).sub(t.position).normalize();let e=_e(t.position,fr,7);pr.copy(t.position).addScaledVector(fr,e.t);let i=l?O(.05,.12,Math.hypot(o.aim.dx*t.aspect,o.aim.dy)):1;if(e.idx>2||i<=0||pr.distanceTo(n.base)>(c?v:lr)*1.5)pr.copy(t.position).addScaledVector(fr,Math.max(.05,J.subVectors(n.base,t.position).dot(fr)));else if(pr.addScaledVector(J.set(P[e.idx][0],P[e.idx][1],P[e.idx][2]),.03),i<1){let e=Math.max(.05,J.subVectors(n.base,t.position).dot(fr));pr.lerp(J.copy(t.position).addScaledVector(fr,e),1-i)}g.copy(pr),_=!0}else s?this.auto?(g.copy(n.base).add(this.auto),_=!0,f.hops.length=0):this.ghostOn&&d>.95?(!f.hops.length&&f.wait>.4&&(f.wait=.4),_=this._ghost(i,n,g)):(f.hops.length=0,f.wait=.4):!this.quiet&&d>.95?_=this._ghost(i,n,g):(f.hops.length=0,f.wait=Math.max(f.wait,1.2))}J.subVectors(g,n.base),_||J.set(0,0,0);let b=J.length();b>v&&J.multiplyScalar(v/b);let x=n.offset,S=n.offsetVel,C=y?40:26,w=y?10:7.5;S.x+=((J.x-x.x)*C-S.x*w)*i,S.y+=((J.y-x.y)*C-S.y*w)*i,S.z+=((J.z-x.z)*C-S.z*w)*i,x.addScaledVector(S,i),u&&(this.moved=S.length()*i*d);let T=9,E=-1;for(let e=0;e<3;e++){let t=P[e],r=t[3]-(t[0]*n.position.x+t[1]*n.position.y+t[2]*n.position.z);r<T&&(T=r,E=e)}let ee=d>.5?1-O(.03,.2,T):0;n.upright+=(ee-n.upright)*(1-Math.exp(-5*i));let D=P[E],ne=S.x*D[0]+S.y*D[1]+S.z*D[2],re=d>.6&&T<.03;this.since+=i;let k=re&&!this.touching&&ne>.02&&this.cool<=0&&!(s&&this.since<.62),ie=s&&n.strokes!==this._strokes&&!(n.strokes&1);this._strokes=n.strokes;let ae=!k&&ie&&u&&o.held&&d>.6&&T<.045&&this.cool<=0&&!(o.gate&&o.gate.stage===2);if(k||ae){this.since=0,ye(E,n.position,Y);let e=this.cond.walls[E];if(Y.x>.02&&Y.x<e.w-.02&&Y.y>.02&&Y.y<e.h-.02){let e=k?te(ne/.5,.35,1):.5,t=S.x*N[E].u.x+S.y*N[E].u.y+S.z*N[E].u.z,r=Math.hypot(t*.6,1);this.cond.lift(E,this.rnd());let i=(ae?.9:.55+.4*e)*(s&&E===1?.42:1);this.mark(E,Y.x,Y.y,t*.6/r,1/r,ae?dr:ur,i,!0),s&&E===1||this.cond.shake(E,Y.x,Y.y,.13),this.rub=1,this.cool=s?.3:.16,this.onTap&&this.onTap(e,n.position),s&&u&&this.onBeat&&this.onBeat(E)}let t=k?ne*1.5+.2:.14;S.x-=D[0]*t,S.y-=D[1]*t,S.z-=D[2]*t}this.touching=re}},hr=[[0,16,.11,[[3.3,1.15],[3.38,1.3],[3.3,1.46],[3.45,1.6]]],[1,6,.1,[[4.45,1.3],[4.38,1.48],[4.5,1.62],[4.42,1.78]]],[0,9,.085,[[5.6,1.3],[5.68,1.45],[5.62,1.6]]],[0,5,.05,[[8.63,1.3],[8.6,1.36]]],[0,11,.075,[[8.72,1.62],[8.8,1.74],[8.74,1.86]]],[1,8,.085,[[11.9,1.4],[12,1.55],[11.92,1.68],[12.05,1.8]]],[1,14,.1,[[9.9,1.25],[10,1.4],[9.92,1.55]]],[2,12,.1,[[.8,1.45],[.9,1.6],[.82,1.75]]]],gr=`
precision highp float;
varying vec2 vUv;
uniform mat4 uInvViewProj;
uniform vec3 uCam;
uniform float uTime, uDensity, uClear, uCorr;
uniform sampler2D tNoise;
uniform sampler2D tSunWall;   // the sun arriving on the sunlit wall, in wall space (already soft, already swaying)
uniform sampler2D tGarden;    // rgb + q, for how far the garden reaches behind the end pane
uniform vec4 uGS;
uniform vec3 uGlow[7];
${k}
${I}
${z}
// How much direct sun reaches a point of the corridor: the steel frame, the fog on the pane it came through (a wiped
// streak lets a whole shaft in), and the leaves outside.
float beamAt(vec3 P){
  int idx;
  float t = hullExit(P, SUN_DIR, 5, idx);
  vec3 Q = P + SUN_DIR * t;
  float open = frameOpen(idx, Q, 0.02 + t * 0.008);
  if (idx == 0) {
    vec2 uv = vec2(ZB - Q.z, Q.y - Y0) / vec2(WALL_LEN, WALL_H);
    vec4 fs = texture2D(tFogL, uv);
    float fog = fs.r * fs.a;
    return open * mix(1.0, uFogBeam, fog * fog) * texture2D(tSunWall, uv).r;
  }
  return open * mix(1.0, uFogBeam, 0.8) * shadow1(P);
}
void main(){
  vec4 h = uInvViewProj * vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
  vec3 rd = normalize(h.xyz / h.w - uCam);
  int idx;
  float tHull = hullExit(uCam, rd, 7, idx);
  float tMax = min(tHull, 18.0);
  float dt = tMax / float(STEPS);
  float jit = ign(gl_FragCoord.xy);
  float beam = 0.0, fogLen = 0.0;
  // the damp is not even: it hangs in slow wisps (two lookups along the ray are enough to carry them), thicker toward the floor
  vec3 Pa = uCam + rd * tMax * 0.3, Pb = uCam + rd * tMax * 0.75;
  float wa = texture2D(tNoise, Pa.xz * 0.11 + vec2(uTime * 0.004, Pa.y * 0.07 - uTime * 0.003)).r;
  float wb = texture2D(tNoise, Pb.xz * 0.11 + vec2(uTime * 0.004, Pb.y * 0.07 - uTime * 0.003)).r;
  for (int i = 0; i < STEPS; i++) {
    if (uCorr < 0.5) break;                         // (the lens is against a pane: there is no air in front of it to light)
    float k = (float(i) + jit) / float(STEPS);
    vec3 P = uCam + rd * (k * tMax);
    float d = (0.55 + 0.9 * mix(wa, wb, k)) * mix(1.25, 0.8, clamp(P.y / EAVE, 0.0, 1.0));
    beam += beamAt(P) * d;
    fogLen += d;
  }
  float cosT = max(dot(rd, SUN_DIR), 0.0);
  // forward-peaked: shafts are brightest when you look up along them
  float phase = 0.32 + 0.5 * cosT * cosT + 1.1 * pow(cosT, 12.0);
  vec3 col = SUN_COL * beam * dt * uDensity * phase;
  // and the ambient haze: far steel sinks into pale, slightly green air
  vec3 hazeC = (uGlow[0] + uGlow[1] + uGlow[3]) * 0.22;
  col += hazeC * (1.0 - exp(-fogLen * dt * uDensity * 1.3));
  // and beyond the glass: the same sun in the garden's own air, as far as the nearest leaf. Kept apart (alpha): it
  // belongs BEHIND the pane, so the pane shader adds it to what it sees through itself, under the fog.
  float shaft = 0.0;
  if (idx >= 0 && idx < 5) {
    vec3 X = uCam + rd * tHull;
    float q = texture2D(tGarden, min(vUv * uGS.xy, uGS.zw)).a;
    float far = min(tHull * q / max(1.0 - q, 1e-3), 9.0);
    float ds = far / 5.0, g = 0.0;
    for (int i = 0; i < 5; i++) g += shadow1(X + rd * ((float(i) + jit) * ds));
    shaft = g * ds * 0.0042 * (0.3 + 0.6 * cosT * cosT + 1.6 * pow(cosT, 10.0));
  }
  gl_FragColor = vec4(col, shaft);
}`,_r=`
precision highp float;
varying vec2 vUv;
uniform sampler2D tAir;
uniform vec2 uTexel;
void main(){
  vec3 c = texture2D(tAir, vUv + uTexel * vec2(-1.0, -1.0)).rgb + texture2D(tAir, vUv + uTexel * vec2(1.0, -1.0)).rgb
         + texture2D(tAir, vUv + uTexel * vec2(-1.0, 1.0)).rgb + texture2D(tAir, vUv + uTexel * vec2(1.0, 1.0)).rgb;
  gl_FragColor = vec4(c * 0.25, 1.0);
}`,vr=`
attribute vec4 aMote;     // xyz home position, w seed
uniform float uTime;
uniform vec2 uRes;
uniform vec3 uDof;        // focus distance, aperture, max blur in px
varying vec2 vLocal;
varying float vLight;
varying float vSoft;
${I}
${z}
void main(){
  float s = aMote.w;
  vec3 P = aMote.xyz;
  // slow convection: a lazy loop sideways, a rise of a centimetre a second, wrapped under the roof
  P.x += sin(uTime * 0.07 + s * 37.0) * 0.16 + sin(uTime * 0.23 + s * 91.0) * 0.03;
  P.z += cos(uTime * 0.05 + s * 53.0) * 0.22;
  P.y = 0.12 + mod(P.y + uTime * (0.006 + 0.012 * fract(s * 7.3)) + sin(uTime * 0.31 + s * 17.0) * 0.02, 2.9);
  P.x = clamp(P.x, -HW + 0.06, HW - 0.06);
  vec4 vp = viewMatrix * vec4(P, 1.0);
  float d = max(-vp.z, 0.06);
  float light = sunInto(P, 0.015) * shadow1(P);
  float focal = projectionMatrix[1][1] * 0.5 * uRes.y;
  float size = mix(0.0006, 0.0016, fract(s * 13.7));               // metres
  float rGeo = size * focal / d;                                     // px
  float coc = abs(clamp((d - uDof.x) / d * uDof.y, -1.0, 1.0)) * uDof.z;
  float r = max(max(rGeo, coc), 0.9);
  vLocal = position.xy;
  // a point of light spread over its disc: the energy stays, the brightness goes
  float twinkle = 0.6 + 0.4 * sin(uTime * (1.3 + fract(s * 3.1) * 2.0) + s * 61.0);
  vLight = light * twinkle * (0.5 + fract(s * 29.0)) * min(1.0, rGeo * rGeo + 0.12) / (r * r) * smoothstep(0.08, 0.3, d);
  vSoft = r;
  vec4 clip = projectionMatrix * vp;
  clip.xy += position.xy * (r + 1.0) * 2.0 / uRes * clip.w;
  gl_Position = light > 0.002 ? clip : vec4(2.0, 2.0, 2.0, 1.0);
}`,yr=`
precision highp float;
varying vec2 vLocal;
varying float vLight;
varying float vSoft;
void main(){
  float rr = length(vLocal) * (vSoft + 1.0);
  float a = smoothstep(vSoft + 0.6, vSoft - 0.6, rr);
  // a faint brighter rim, like a real out-of-focus highlight
  a *= 0.8 + 0.35 * smoothstep(vSoft * 0.55, vSoft, rr) * step(3.0, vSoft);
  gl_FragColor = vec4(vec3(16.0, 10.6, 6.0) * vLight * a * MOTE_GAIN, 1.0);
}`,br=class{constructor(t,n,r){let i=t.quality.level;this.rt=t.createTarget({scale:i>=2?.3:i===1?.25:.2}),this.texture=this.rt.texture,this.invVP=new y,this.march=new ue(gr,{...n,tSunWall:{value:r},uInvViewProj:{value:this.invVP},uCam:{value:new j},uDensity:{value:.011},uCorr:{value:1}},{defines:{STEPS:i>=2?7:i===1?6:5}}),this.comp=new ue(_r,{tAir:{value:this.rt.texture},uTexel:{value:new A}},{transparent:!0,blending:2}),this.comp.mesh.renderOrder=50;let a=i>=2?1400:i===1?900:500,o=t.rng(404),c=new Float32Array(a*4);for(let e=0;e<a;e++)c[e*4]=(o()*2-1)*(M-.12),c[e*4+1]=o()*2.9,c[e*4+2]=-13.8+o()*16.5,c[e*4+3]=o();let l=this.geo=new m;l.setAttribute(`position`,new le(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),l.setIndex([0,1,2,0,2,3]),l.setAttribute(`aMote`,new p(c,4)),l.instanceCount=a,this.dof=new j(4,1,12),this.moteMat=new e({vertexShader:vr,fragmentShader:yr,uniforms:{...n,uDof:{value:this.dof}},defines:{MOTE_GAIN:`0.65`},transparent:!0,blending:2,depthWrite:!1,depthTest:!0}),this.motes=new s(l,this.moteMat),this.motes.frustumCulled=!1,this.motes.renderOrder=60}addTo(e){e.add(this.comp.mesh,this.motes)}update(e,t,n,r,i=!0,a=1){this.march.uniforms.uCorr.value=+!!i,this.march.uniforms.uDensity.value=.011*a,this.invVP.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse).invert(),this.march.uniforms.uCam.value.copy(t.position),this.march.render(e,this.rt,!0),this.comp.uniforms.uTexel.value.set(1/this.rt.width,1/this.rt.height),this.dof.set(n.focus,n.aperture,n.maxBlur*(r/1080))}dispose(){this.march.dispose(),this.comp.dispose(),this.geo.dispose(),this.moteMat.dispose()}};function xr(e,t){let n=e.ctx;e.noise({color:`brown`,gain:.024,type:`lowpass`,freq:380,q:.4,attack:5,lfoRate:.045,lfoDepth:.3}),e.noise({color:`pink`,gain:.0042,type:`bandpass`,freq:2500,q:.6,attack:8,lfoRate:.07,lfoDepth:.5,pan:-.3});let r=e.drone({freqs:[pe(38),pe(45),pe(52)],type:`sine`,gain:.034,detune:5,attack:9,filter:420,lfoRate:.04,lfoDepth:.3}),i=[79,81,84,86,88,91];e.every(2.8,8.5,()=>{let t=i[Math.floor(Math.random()*i.length)],n=(Math.random()*2-1)*.7;e.bell({freq:pe(t)*(1+(Math.random()-.5)*.02),gain:.012+Math.random()*.014,decay:.5+Math.random()*.5,pan:n,partials:[1,2.02]}),Math.random()<.3&&e.bell({freq:pe(t-5),gain:.008,decay:.45,pan:n,partials:[1],when:.11+Math.random()*.12})});let a=e.noise({color:`pink`,gain:0,type:`bandpass`,freq:1100,q:1.4,attack:.3,lfoDepth:0}),o=n.createStereoPanner?n.createStereoPanner():null,s=e.noise({color:`pink`,gain:0,type:`bandpass`,freq:780,q:.8,attack:.05,lfoDepth:0}),c=e.noise({color:`white`,gain:0,type:`bandpass`,freq:2900,q:.7,attack:.05,lfoDepth:0});if(o){for(let e of[s,c])try{e.gain.disconnect(),e.gain.connect(o)}catch{}o.connect(e.input)}let l={x:0,y:0,z:0},u=-1,d=-1,f=t.taps||0,p=()=>{let e=t.hero,n=t.camera.matrixWorldInverse.elements,r=e.position,i=n[0]*r.x+n[4]*r.y+n[8]*r.z+n[12],a=-(n[2]*r.x+n[6]*r.y+n[10]*r.z+n[14]);return l.x=Math.max(-1,Math.min(1,i/Math.max(a,.05)*1.6)),l.z=Math.max(.25,Math.min(1,.35/Math.max(a,.1))),l};return{dispose(){o&&o.disconnect()},update(){let i=n.currentTime,l=t.steer?t.steer.rub:0;a.gain.gain.setTargetAtTime(.006*l,i,.09),a.filter.frequency.setTargetAtTime(800+700*l,i,.2);let m=t.hero;if(m){let e=m.beat,t=p();if(o&&o.pan.setTargetAtTime(t.x*.7,i,.08),e.index>=0&&e.index!==d&&e.beating>.1&&m.air>.5&&!m.reduced){let n=e.beating*m.air*t.z,r=.8+Math.random()*.4;s.gain.gain.cancelScheduledValues(i),s.gain.gain.setTargetAtTime(.0052*n*r,i,.014),s.gain.gain.setTargetAtTime(0,i+.045,.04),c.gain.gain.cancelScheduledValues(i),c.gain.gain.setTargetAtTime(.0016*n*r,i+.006,.01),c.gain.gain.setTargetAtTime(0,i+.035,.028),s.filter.frequency.setTargetAtTime(700+Math.random()*180,i,.02)}d=e.index}if(t.taps!==f){f=t.taps;let n=p(),r=Math.min(1,t.tapStrength||.5)*n.z;e.bell({freq:128+Math.random()*26,gain:.03*r,decay:.13,pan:n.x*.6,partials:[1,1.52]}),e.bell({freq:410+Math.random()*60,gain:.006*r,decay:.05,pan:n.x*.6,partials:[1]})}let h=Math.round(t.U.uClear.value*20)/20;h!==u&&(u=h,r.filter.frequency.setTargetAtTime(420+480*h,i,.8))}}}var Sr=new j,X=new j,Z=new j,Cr=new j,wr=new j,Tr=new j,Er=new j(0,1,0),Dr=[1,1.35,.82],Or={fore:0,hind:0,flex:0,env:0},kr=class{constructor(e,n,r){let i=e.quality.level,a=e.rng(907),o=[],s=(e,t,n,r,i,s,c=0)=>o.push({hx:e,hy:t,hz:n,rx:r,ry:i,rz:s,species:c,seed:a(),w1:.22+a()*.2,w2:.2+a()*.22,w3:.3+a()*.3});s(-M-.75,1.5,-3.6,.35,.3,.9),s(-M-.6,1.2,-6.4,.3,.35,.8,2),s(-M-.95,1.75,-8.3,.5,.3,.8),s(-M-.7,1.4,-10.6,.35,.4,1,1),s(-M-1.2,2,-12.4,.6,.4,.9),s(M+.8,1.5,-10.8,.4,.3,.9),s(M+1,1.3,-5,.5,.35,1,2),s(zt(-15.6),1.35,-15.6,.5,.3,.6),s(.7,1.7,-16.6,.9,.4,.8,1),s(-.5,1.1,-17.4,.8,.35,1),s(V.x-.4,.75,V.z+.3,1.2,.3,.8,2),s(V.x+.5,1.5,V.z-.5,1.4,.5,1),s(-1.5,2.1,-19,1,.5,1.2),s(.3,2.4,-21.5,1.6,.6,1.4,1),i>=1&&(s(-.9,1.6,-15.2,.35,.25,.4,2),s(1.1,1.2,-15.9,.5,.3,.5),s(-M-.55,.9,-1.8,.3,.25,.8));let c=[[0,2.62,1.52,.3,0],[0,4.3,1,-.5,2],[0,6.42,1.66,.15,0],[0,7.6,.92,.6,0],[0,10.55,1.35,-.25,1],[0,12.4,1.6,.4,0],[1,11.18,1.42,-.2,0],[1,6.5,1.2,.35,2],[2,.86,1.47,.25,0],[2,1.72,1.12,-.45,0],[2,1.42,1.95,.1,1]].map(([e,t,n,r,i])=>({wall:e,s:t,t:n,yaw:r,species:i,seed:a()}));this.fliers=o,this.sitters=c;let l=this.count=o.length+c.length,u=this.flock=n.flock(l,{light:r,order:-20});o.forEach((e,t)=>u.look(t,e.species,0,e.seed,.5)),c.forEach((e,t)=>u.look(o.length+t,e.species,1,e.seed,.5)),this.free=n.glasswing({light:r,mode:`cutout`,seed:.71,order:-22,sheenOrder:19e3}),this.fan={fore:1,hind:1},this.group=new t,this.group.add(u.group,this.free.group)}_path(e,t,n){let r=e.w1*t+e.seed*31,i=e.w2*t+e.seed*57,a=e.w3*t+e.seed*83;return n.set(e.hx+e.rx*(Math.sin(r)+.3*Math.sin(2.3*r+a)),e.hy+e.ry*(Math.sin(a)+.25*Math.sin(1.9*i)),e.hz+e.rz*(Math.cos(i)+.3*Math.sin(1.7*i+r)))}_flyBasis(e,t){X.copy(e),X.y*=.4,X.lengthSq()<1e-8&&X.set(0,0,-1),X.normalize(),Sr.crossVectors(X,Er).normalize(),Z.crossVectors(Sr,X),X.addScaledVector(Z,t).normalize(),Z.crossVectors(Sr,X)}update(e,t,n=0){let r=0;for(let t of this.fliers){this._path(t,e,Cr),this._path(t,e+.12,wr),wr.sub(Cr);let n=Ye(e,t.seed,t.species===1?5.5:7.5,Or);Cr.y+=.012*n.env*Math.sin(e*7.5*6.2832+t.seed*17+1.2),this._flyBasis(wr,.45),this.flock.set(r++,Cr,Sr,X,Z,Dr[t.species],n.fore,n.hind,n.flex)}for(let t of this.sitters){let n=N[t.wall],i=Dr[t.species];Cr.copy(n.origin).addScaledVector(n.u,t.s).addScaledVector(n.v,t.t).addScaledVector(n.n,-.004*i),Z.copy(n.n).negate(),X.copy(n.v).multiplyScalar(Math.cos(t.yaw)).addScaledVector(n.u,Math.sin(t.yaw)),Sr.crossVectors(X,Z);let a=Math.sin(e*(.5+t.seed*.5)+t.seed*50),o=O(.55,.9,Math.sin(e*.13+t.seed*90)),s=te(.42+.3*a+.9*o,.1,1.45);this.flock.set(r++,Cr,Sr,X,Z,i,s,s-.1,0)}this.flock.commit();let i=N[Ee.wall],a=Tr.copy(i.origin).addScaledVector(i.u,Ee.s).addScaledVector(i.v,Ee.t).addScaledVector(i.n,-.004),o=O(.425,.494,t),s=O(.553,.63,t),c=o*(1-s),l=1-c,u=s>0?-1:1;Cr.copy(a).addScaledVector(i.n,-(l*.75+l*l*.5)).addScaledVector(i.u,u*(l*l*.9+.12*Math.sin(l*7))).addScaledVector(i.v,l*.55+.18*Math.sin(l*5+1)*l);let d=n>0?n*O(.6,.95,c):0;d>0&&(Cr.addScaledVector(i.n,-(.003+.002*Math.sin(e*.61))*d).addScaledVector(i.u,(-.006+.01*Math.sin(e*.9+.4))*d).addScaledVector(i.v,(.032+.008*Math.sin(e*1.37+2))*d),Cr.y+=.005*Math.sin(e*47+1)*d);let f=Ye(e,.37,7.5,Or);l>.02&&(Cr.y+=.006*Math.sin(e*47+1)*Math.min(1,l*8)),wr.copy(i.n).multiplyScalar(+(l>.02)).addScaledVector(i.u,-u*l*.8).addScaledVector(i.v,-.4*l+.25),this._flyBasis(wr,.5);let p=O(.86,1,c),m=p*(1-.5*d);Z.lerp(wr.copy(i.n).negate(),p).normalize(),X.lerp(wr.copy(i.u).multiplyScalar(Ee.head[0]).addScaledVector(i.v,Ee.head[1]),p),X.addScaledVector(Z,-X.dot(Z)).normalize(),Sr.crossVectors(X,Z),Ge(e+3.1,.71,this.fan),this.fan.fore=.14+(this.fan.fore-.75)*.22,this.fan.hind=this.fan.fore-.05;let h=this.free;h.pose.wings.set(f.fore+(this.fan.fore-f.fore)*m,f.hind+(this.fan.hind-f.hind)*m,0,f.flex*(1-m)),h.pose.limbs.set(1-O(.5,1,m),.1*(1-m),.22*(1-m),m*.6),h.group.visible=c>.001,h.place(Cr,Sr,X,Z,1)}},Ar=`
attribute vec4 aHome;     // xyz home, w seed
attribute vec4 aKind;     // kind (0 pollen, 1 insect, 2 drip), size (m), range (m), period (s)
uniform float uTime;
uniform vec2 uRes;
varying vec2 vLocal;
varying vec3 vCol;
varying float vKind;
${I}
${z}
void main(){
  float s = aHome.w;
  vec3 P = aHome.xyz;
  float kind = aKind.x;
  float stretch = 1.0;
  float bright = 1.0;
  if (kind < 0.5) {
    // pollen: a lazy loop, a slow fall, wrapped
    P.x += sin(uTime * 0.11 + s * 37.0) * aKind.z + sin(uTime * 0.31 + s * 91.0) * 0.04;
    P.z += cos(uTime * 0.09 + s * 53.0) * aKind.z;
    P.y = 0.15 + mod(P.y - uTime * (0.008 + 0.014 * fract(s * 7.3)) + sin(uTime * 0.27 + s * 17.0) * 0.03, 3.4);
    bright = 0.6 + 0.4 * sin(uTime * (1.1 + fract(s * 3.1) * 2.0) + s * 61.0);
  } else if (kind < 1.5) {
    // a midge: three incommensurate turns at speed, never leaving its patch of light
    float t = uTime * (1.6 + 2.2 * fract(s * 5.7));
    P += vec3(sin(t + s * 40.0) + 0.5 * sin(2.7 * t + s * 11.0), 0.7 * sin(1.3 * t + s * 23.0) + 0.4 * sin(3.1 * t), cos(0.9 * t + s * 31.0) + 0.5 * cos(2.3 * t + s * 7.0)) * aKind.z;
    bright = 0.75 + 0.5 * sin(uTime * 37.0 + s * 90.0);          // wings
  } else {
    // a drip: for most of its period it hangs and swells at the leaf tip; then it lets go
    float ph = fract(uTime / aKind.w + s);
    float fall = max(ph - 0.84, 0.0) * aKind.w;                 // seconds since it let go
    float drop = 0.5 * 4.2 * fall * fall;
    P.y -= drop;
    stretch = 1.0 + 26.0 * fall;
    bright = (ph < 0.84 ? 0.35 + 0.65 * ph : 1.0) * step(0.02, P.y);
  }
  vec4 vp = viewMatrix * vec4(P, 1.0);
  float d = max(-vp.z, 0.05);
  float focal = projectionMatrix[1][1] * 0.5 * uRes.y;
  float r = max(aKind.y * focal / d, 0.8);
  float light = shadow1(P) * bright * min(1.0, (aKind.y * focal / d) * (aKind.y * focal / d) + 0.1);
  // seen against the light they are sparks; with the light they are almost nothing
  float back = max(dot(normalize(P - cameraPosition), SUN_DIR), 0.0);
  vec3 tint = kind < 0.5 ? vec3(1.0, 0.72, 0.4) : kind < 1.5 ? vec3(1.0, 0.86, 0.6) : vec3(1.0, 0.9, 0.72);
  vCol = tint * light * (0.25 + 2.2 * back * back) * (kind > 1.5 ? 1.3 : kind > 0.5 ? 1.8 : 0.9);
  vLocal = position.xy;
  vKind = kind;
  vec4 clip = projectionMatrix * vp;
  clip.xy += position.xy * vec2(r + 1.0, (r + 1.0) * stretch) * 2.0 / uRes * clip.w;
  gl_Position = light > 0.003 ? clip : vec4(2.0, 2.0, 2.0, 1.0);
}`,jr=`
precision highp float;
varying vec2 vLocal;
varying vec3 vCol;
varying float vKind;
void main(){
  float d = length(vLocal);
  float a = smoothstep(1.0, 0.35, d);
  if (vKind > 1.5) a *= 0.6 + 0.8 * smoothstep(0.5, 0.0, abs(vLocal.x + 0.25));       // a drop is lit along one side
  gl_FragColor = vec4(vCol * a, 0.0);
}`,Mr=`
varying vec2 vP;
varying vec3 vWorld;
void main(){
  vP = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`,Nr=`
precision highp float;
varying vec2 vP;        // metres from the hub
varying vec3 vWorld;
uniform sampler2D tNoise;
uniform float uTime;
uniform vec3 uSky, uHaze;
${k}
${I}
${z}
float seg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }
void main(){
  vec2 p = vP;
  float px = max(fwidth(p.x), fwidth(p.y));
  float r = length(p), th = atan(p.y, p.x);
  const float N = 23.0;
  float sec = th / 6.2831853 * N;
  float si = floor(sec + 0.5);
  vec2 hs = hash22(vec2(si, 3.0));
  // radii: each a little off its angle, each ending where it found something to hold on to
  float rj = (hs.x - 0.5) * 0.35;
  float reach = 0.2 + 0.08 * hs.y + 0.06 * sin(si * 1.7);
  float dRad = abs(sec - si - rj) / N * 6.2831853 * r;
  float w = 0.00011;
  float thread = smoothstep(w + px, w, dRad) * step(r, reach) * step(0.004, r) * (1.0 - 0.0);
  // the capture spiral: straight chords from radius to radius, sagging; a few are broken
  float sj = floor(sec);
  float phi = (fract(sec) - 0.5) / N * 6.2831853;
  float k = r * cos(phi) / cos(3.14159265 / N);
  float pitch = 0.0068;
  float fs = fract(sec) * 2.0 - 1.0;
  float ring = k / pitch + hash12(vec2(sj, 9.0)) * 0.45 + 0.22 * (1.0 - fs * fs);        // (each chord sags a little toward the hub)
  float ri = floor(ring + 0.5);
  float dRing = abs(ring - ri) * pitch;
  // (a web is never whole: single chords have gone, and a wedge of it was torn out by something that flew through)
  float torn = smoothstep(0.5, 0.9, sin(th * 1.0 + 2.2)) * step(0.085, r);
  float alive = step(0.16, hash12(vec2(sj, ri))) * step(5.5, ri) * step(ri * pitch, min(reach, 0.17 + 0.07 * hash12(vec2(sj, 1.0)))) * (1.0 - torn);
  thread = max(thread, smoothstep(w + px, w, dRing) * alive);
  // the hub: a tight tangle
  thread = max(thread, smoothstep(w + px, w, abs(fract(r / 0.0017) - 0.5) * 0.0017) * step(r, 0.012) * step(0.0015, r));
  // dew: beads strung along the spiral, fat ones where threads cross
  float along = fract(sec) * 37.0 + ri * 3.7;
  float bd = length(vec2((fract(along) - 0.5) / 37.0 / N * 6.2831853 * r, dRing));
  float br = mix(0.00035, 0.0008, hash12(vec2(floor(along), ri + sj)));
  float bead = smoothstep(br + px, br - px * 0.5, bd) * alive * step(0.5, hash12(vec2(floor(along) + 5.0, ri)));
  float cov = max(thread * min(1.0, 2.0 * w / px + 0.2), bead);
  if (cov < ign(gl_FragCoord.xy) * 0.9 + 0.05) discard;
  vec3 V = normalize(cameraPosition - vWorld);
  float vis = shadowHard(vWorld + SUN_DIR * 0.02);
  float back = max(dot(-V, SUN_DIR), 0.0);
  // silk scatters forward: against the sun a web is drawn in light. Each bead is a lens with the sun in it.
  vec3 pale = vec3(0.34, 0.34, 0.3);
  vec3 col = pale * 0.7 + SUN_COL * vis * (0.04 + 0.4 * pow(back, 3.0));
  float tw = 0.5 + 0.5 * sin(hash12(vec2(floor(along), ri)) * 40.0 + dot(V, vec3(31.0, 17.0, 23.0)) * 6.0 + uTime * 0.7);
  col = mix(col, pale + SUN_COL * vis * (0.25 + 3.0 * tw * tw * tw), bead);
  gl_FragColor = vec4(col, paneQ(cameraPosition, vWorld));
}`,Pr=class{constructor(t,n){let i=t.quality.level,a=t.rng(611),o=i>=2?700:i===1?420:220,c=i>=2?70:i===1?44:24,l=i>=2?46:i===1?30:16,u=o+c+l,d=new Float32Array(u*4),f=new Float32Array(u*4),h=0,g=(e,t,n,r,i,o,s)=>{d.set([e,t,n,a()],h*4),f.set([r,i,o,s],h*4),h++},_=()=>{let e=a();return e<.5?[-M-.25-a()*3.2,a()*3.4,1-a()*15]:e<.9?[-3.2+a()*6.4,a()*3.4,-14.3-a()*8]:[M+.25+a()*1.5,a()*3.4,1-a()*15]};for(let e=0;e<o;e++)g(..._(),0,9e-4+a()*.0014,.1+a()*.25,0);let v=[[-M-.9,1.7,-5.3],[-M-.7,1.3,-8.6],[-M-1.3,2.1,-11.5],[.9,1.6,-15.8],[-.4,1.2,-17.2],[V.x-.3,.9,V.z+.2],[-1.6,2.2,-19.5]];for(let e=0;e<c;e++){let t=v[e%v.length];g(t[0]+(a()-.5)*.5,t[1]+(a()-.5)*.5,t[2]+(a()-.5)*.5,1,.0013+a()*9e-4,.07+a()*.11,0)}for(let e=0;e<l;e++){let e=a(),t=.8+a()*1.5;e<.55?g(-M-.05-a()*.7,t,0-a()*13.5,2,.0016+a()*8e-4,0,3.5+a()*7):e<.8?g(M+.05+a()*.6,t,0-a()*13.5,2,.0016+a()*8e-4,0,3.5+a()*7):g(-1+a()*2,t,-14.06-a()*.9,2,.0016+a()*8e-4,0,3.5+a()*7)}let y=this.geo=new m;y.setAttribute(`position`,new le(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),y.setIndex([0,1,2,0,2,3]),y.setAttribute(`aHome`,new p(d,4)),y.setAttribute(`aKind`,new p(f,4)),y.instanceCount=u,this.mat=new e({vertexShader:Ar,fragmentShader:jr,uniforms:n,transparent:!0,depthWrite:!1,blending:5,blendEquation:100,blendSrc:201,blendDst:201,blendSrcAlpha:200,blendDstAlpha:201}),this.mesh=new s(y,this.mat),this.mesh.frustumCulled=!1,this.mesh.renderOrder=2e4;let b=N[0],x=new j().copy(b.origin).addScaledVector(b.u,8.27).addScaledVector(b.v,1.7).addScaledVector(b.n,-.004),S=.3,C=this.webGeo=new re,w=(e,t)=>[x.x+b.u.x*e,x.y+t,x.z+b.u.z*e];C.setAttribute(`position`,new r([...w(-.3,-.3),...w(S,-.3),...w(S,S),...w(-.3,S)],3)),C.setAttribute(`uv`,new r([-.3,-.3,S,-.3,S,S,-.3,S],2)),C.setIndex([0,1,2,0,2,3]),this.webMat=new e({vertexShader:Mr,fragmentShader:Nr,uniforms:n,side:2}),this.web=new s(C,this.webMat),this.web.frustumCulled=!1,this.web.renderOrder=-30}addTo(e){e.add(this.mesh,this.web)}dispose(){this.geo.dispose(),this.mat.dispose(),this.webGeo.dispose(),this.webMat.dispose()}},Fr=`
${k}
${I}
${z}
#define BF_SUN_DIR SUN_DIR
#define BF_SUN_COL SUN_COL
`;function Ir(e){return{uniforms:e,common:Fr,vertex:`
// The key. Two parts of the same sun: the beam that gets through frame, fog and leaves whole — and, for anything close
// to a fogged pane, the far larger part the fog took out of the beam, which leaves the glass again as a broad soft lobe
// about the sun's direction. A bar a hand wide does not stop that, the shadow of a leaf lying on the pane does, and a
// few hand-widths into the room it has become the plain glow of the wall (which paneIrradiance already counts).
uniform sampler2D tBfPane0, tBfPane2;     // how much sun lands on the fog of the sunlit wall, of the end wall (sun.js: FrostScreen)
float bfSunVisV(vec3 P){
  float beam = sunInto(P, 0.02) * shadowHard(P);
  // (the picture is exposed for fogged glass, and the one whole shaft of sun is sixteen times that: full on the animal
  // it lifts black velvet to brown and bleaches the ember to peach. So the animal takes a quarter of it — what a
  // colourist would do with a flag — and stays itself in the brightest frame of the piece)
  beam = min(beam, 0.2 + 0.08 * beam);
  int idx;
  float t = hullExit(P, SUN_DIR, 5, idx);
  if (idx != 0 && idx != 2) return beam;
  vec3 Q = P + SUN_DIR * t;
  vec2 uv = wallST(idx, Q) / wallSize(idx);
  float fog = 0.9;
  if (idx == 0) { vec4 fs = texture2D(tFogL, uv); fog = fs.r * fs.a; }
  // (the lobe gathers from a patch of pane a hand wide: five taps)
  vec2 e = vec2(0.07) / wallSize(idx);
  float lit = 0.0;
  if (idx == 0) lit = texture2D(tBfPane0, uv).r * 0.4 + 0.15 * (texture2D(tBfPane0, uv + e).r + texture2D(tBfPane0, uv - e).r + texture2D(tBfPane0, uv + e * vec2(1.0, -1.0)).r + texture2D(tBfPane0, uv - e * vec2(1.0, -1.0)).r);
  else lit = texture2D(tBfPane2, uv).r * 0.4 + 0.15 * (texture2D(tBfPane2, uv + e).r + texture2D(tBfPane2, uv - e).r + texture2D(tBfPane2, uv + e * vec2(1.0, -1.0)).r + texture2D(tBfPane2, uv - e * vec2(1.0, -1.0)).r);
  // (where a leaf's shadow lies on the pane the fog there is still lit by the haze and the sky around the sun: a third)
  float lobe = frameOpen(idx, Q, 0.03 + t * 0.4) * mix(0.45, 1.0, fog * fog) * (1.0 - uFogBeam) * 0.5 * mix(0.33, 1.0, lit) / (1.0 + t * t * 14.0);
  return max(beam, lobe);
}
`,fragment:`
${zn}
uniform vec4 uBfBounce;        // rgb: green thrown back by leaves that touch the glass nearby (hero.js); a: which side they are on (-1 left … +1 right)
uniform vec3 uBfKey;           // fill from the pale room behind the lens; gain on the glow of the panes; on reflections
vec3 bfAmb(vec3 P, vec3 N){
  vec3 a = paneIrradiance(P, N) + uBfBounce.rgb * (0.5 + 0.5 * N.x * uBfBounce.a);
  // (fill: this is a white room full of fog — the floor, the far wall and the roof behind the lens all give a little back)
  vec3 toLens = normalize(cameraPosition - P);
  a += (uGlow[3] + uGlow[4]) * 0.5 * uBfKey.x * (0.5 + 0.5 * dot(N, toLens));
  return a * uBfKey.y;
}
vec3 bfEnv(vec3 P, vec3 R, float soft){ return envRefl(P, R, soft) * uBfKey.z; }
vec3 bfEyeKey(){ return (uGlow[3] + uGlow[4]) * 1.6; }
vec4 bfFinish(vec3 col, float a, vec3 P){ return vec4(col, a); }
`}}function Lr(e){let t=Ir(e);return{...t,fragment:t.fragment.replace(`vec4 bfFinish(vec3 col, float a, vec3 P){ return vec4(col, a); }`,`
uniform vec4 uBfMirror;        // xyz: the pane's normal, w: how much of the reflection there is
vec4 bfFinish(vec3 col, float a, vec3 P){
  float c = abs(dot(normalize(cameraPosition - P), uBfMirror.xyz));
  return vec4(col * (0.08 + 0.92 * pow(1.0 - c, 5.0)) * uBfMirror.w, 0.0);
}`)}}function Rr(e){return{uniforms:e,common:Fr,vertex:`
float bfSunVisV(vec3 P){ return shadow1(P + SUN_DIR * 0.03); }
`,fragment:`
uniform vec3 uSky, uBounce, uHaze;
uniform float uHazeDensity;
vec3 bfAmb(vec3 P, vec3 N){ return mix(uBounce, uSky, 0.5 + 0.5 * N.y) + vec3(0.1, 0.09, 0.07) * step(abs(P.x), HW + 0.02) ; }
// (toward the sun the garden and the haze over it are far brighter than the sky's average: what is seen from inside
// against that — the border of one that has settled on the pane — has light coming through it)
vec3 bfEnv(vec3 P, vec3 R, float soft){ return mix(uBounce * 0.6, uSky * 1.5, smoothstep(-0.2, 0.6, R.y)) + SUN_COL * 0.16 * pow(max(dot(R, SUN_DIR), 0.0), 3.0); }
vec3 bfEyeKey(){ return uSky * 1.4; }
vec4 bfFinish(vec3 col, float a, vec3 P){
  vec3 ray = P - cameraPosition;
  float q = paneQ(cameraPosition, P);
  float hz = 1.0 - exp(-length(ray) * q * uHazeDensity);
  return vec4(mix(col, hazeColor(normalize(ray), uHaze), hz), q);
}
`}}var zr=new j(0,1,0),Br=.6,Q=new j,$=new j,Vr=new j,Hr=new j,Ur=new j,Wr=new j,Gr=new y,Kr=new l,qr=new l,Jr=new l,Yr=e=>{let t=Math.sin(e*91.7+13.1)*43758.5453;return t-Math.floor(t)},Xr=at.map(([e,t,n,r,i,a])=>{let o=N[e];return{c:new j().copy(o.origin).addScaledVector(o.u,t+Math.sin(a)*i*.5).addScaledVector(o.v,n+Math.cos(a)*i*.5),area:i*i*(r===`fern`?.3:.6)*(e===1?.4:1),side:e===0?-1:+(e===1)}});function Zr(e,t){let n=0,r=0;for(let t=0;t<Xr.length;t++){let i=Xr[t],a=i.area/(e.distanceToSquared(i.c)+.02);n+=a,r+=a*i.side}let i=Math.min(n*.22,.6);return t.set(.3*i,.72*i,.12*i,n>0?r/n:0)}var Qr=(e,t,n)=>{let r=Math.abs(e);return r<=t?e:Math.sign(e)*(t+(n-t)*Math.tanh((r-t)/(n-t)))};function $r(e,t){return t.set((Math.sin(e*.83)+.5*Math.sin(e*1.97+1.3)+.22*Math.sin(e*4.3+.7))*.042,(Math.sin(e*.71+2.1)+.5*Math.sin(e*1.63+.4)+.2*Math.sin(e*5.1))*.026,(Math.cos(e*.67+.9)+.5*Math.sin(e*2.23+2)+.22*Math.sin(e*3.7+1.1))*.042)}var ei={fore:0,hind:0,flex:0,twist:0,lift:0,pitch:0,beating:0,index:-1,phase:0},ti={fore:0,hind:0,flex:0,twist:0,lift:0,pitch:0,beating:0,index:-1,phase:0},ni=e=>Qe(Ke+e*Ke,ei),ri=ni(0).fore,ii=ri-ni(.44).fore,ai=.6,oi=.52,si=Math.PI*2,ci=class{constructor(e,t,n,r){this.gw=e.glasswing({light:n,scene:!0,eyeMap:!0,uniforms:{uBfRes:t.uRes,tBfScene:t.tScene1,uBfLens:t.uLens,tBfEye:t.tEye,uBfEye:t.uEyeGarden}}),this.scene=new h,this.scene.add(this.gw.group);let i=this.twin=e.glasswing({light:r,detail:`mid`,pose:this.gw.pose,order:-40});for(let e of i.mats)e.depthTest=!1,e.depthWrite=!1,e.transparent=!0,e.blending=5,e.blendSrc=201,e.blendDst=205;this.scene.add(i.group),this.shared=t,this.position=new j,this.base=new j,this.F=new j(0,0,-1),this.R=new j(1,0,0),this.U=new j(0,1,0),this.heading=new j(0,0,-1),this.air=0,this.perch=0,this.beat={fore:1,hind:1,flex:0,twist:0,lift:0,pitch:0,beating:0,index:-1,phase:0},this.fan={fore:1,hind:1},this.offset=new j,this.offsetVel=new j,this.yaw=0,this.yawRate=0,this.upright=0,this.feet=new Ze,this.driving=!1,this.wanderGain=1,this.tired=0,this.strokes=0,this.pl={ph:0,env:0,mix:0,n:0,group:6,gap:0,count:0,rest:9,done:!0,climb:0,eff:0,flick:0},this.reduced=typeof window<`u`&&window.matchMedia?window.matchMedia(`(prefers-reduced-motion: reduce)`).matches:!1}update(e,t,n){let{progress:r,time:i,dt:a}=e;this._dt=a;let o=this.reduced?.3:1,s=this.air=De(r),c=this.perch=ze(r);Se(r,this.base);let l=e.play,u=!!l&&l.mode===`play`,d=u?this._playBeat(i,a,l,s):Qe(i,this.beat);if(Ge(i,c*.37+.1,this.fan),c===1){let e=(.5+.5*Math.sin(i*.21+3.6))**6;this.fan.fore=.2+.07*(1+Math.sin(i*.5+1))*o+.55*e*o,this.fan.hind=this.fan.fore-.07}let f=this.position.copy(this.base);if($r(i,Q).multiplyScalar(o*(u?this.wanderGain:1)),f.addScaledVector(Q,s).addScaledVector(this.offset,s),f.y+=d.lift*s*o,s>.02){let e=.012+.012*(1-this.upright);for(let t=0;t<6;t++){let n=P[t],r=n[3]-(n[0]*f.x+n[1]*f.y+n[2]*f.z),i=(t===5?.05:e)*s;r<i&&f.set(f.x-n[0]*(i-r),f.y-n[1]*(i-r),f.z-n[2]*(i-r))}let t=f.z-Math.round(f.z);Math.abs(t)<.05&&1.15-Math.abs(f.x)<.075&&(f.z+=(t<0?-1:1)*(.05-Math.abs(t))*s)}if(s>.02){Q.copy(f).project(t);let e=.72;if(t.aspect<1){let n=.033*je/Math.max(t.position.distanceTo(f),.05)/(Math.tan(t.fov*Math.PI/360)*t.aspect);e=te(1-n-.3,.12,.72)}let n=.66,r=.4,i=.66,a=.4;if(u){let o=.036*je/Math.max(t.position.distanceTo(f),.05)/Math.tan(t.fov*Math.PI/360);t.aspect<1?(n=te(.78-o,.28,.62),i=.34):(n=te(.92-o,.3,.66),i=te(.56-.5*o,.25,.5),e=Math.min(e,te(.95-o/t.aspect,.3,.72))),r=n-.12,a=i-.1}let o=Qr(Q.x,e*.64,e),c=Q.y>=0?Qr(Q.y,r,n):Qr(Q.y,a,i);(o!==Q.x||c!==Q.y)&&(Q.x=o,Q.y=c,f.lerp(Q.unproject(t),s))}Se(r+.004,Q).sub(Se(r-.004,$)),Q.y=0,Q.lengthSq()>1e-9?Q.normalize():Q.copy(this.heading),$r(i+.12,$).sub($r(i-.12,Vr)).multiplyScalar(2.2*o),Q.add($).addScaledVector(this.offsetVel,1.6),Q.y=0,Q.lengthSq()<1e-8&&Q.set(0,0,-1),Q.normalize(),$.copy(f).sub(t.position),$.y=0;let p=0;if($.lengthSq()>1e-8&&s>.02){$.normalize();let e=Math.atan2($.z*Q.x-$.x*Q.z,$.x*Q.x+$.z*Q.z),t=Math.abs(e)<Math.PI/2?e:Math.sign(e)*(Math.abs(e)-Math.PI);(this.side===void 0||a<=0||Math.abs(t)>.3)&&(this.side=t<0?-1:1),p=Math.cos(t)*Math.cos(t);let n=(this.side*.52*p-(Math.sign(t)===this.side?0:t)*p)*s;Q.applyAxisAngle(zr,-n)}a>0&&s>.02?this.heading.lerp(Q,1-Math.exp(-6*a)).normalize():this.heading.copy(Q);let m=.42+d.pitch*o+.75*this.upright+.2*p*s;Hr.copy(this.heading).multiplyScalar(Math.cos(m)).addScaledVector(zr,Math.sin(m)),Ur.crossVectors(this.heading,zr).normalize();let h=(.1*Math.sin(i*1.3+.4)+.06*Math.sin(i*2.9))*o+te(this.offsetVel.dot(Ur)*1.2,-.4,.4);Wr.crossVectors(Ur,Hr),Ur.applyAxisAngle(Hr,h),Wr.applyAxisAngle(Hr,h),qr.setFromRotationMatrix(Gr.makeBasis(Ur,Hr,Wr)),Ve(c,this.yaw+.04*Math.sin(i*.23+c)*o,Ur,Hr,Wr),Kr.setFromRotationMatrix(Gr.makeBasis(Ur,Hr,Wr));let g=s*s*(3-2*s);Jr.copy(Kr).slerp(qr,g),this.R.set(1,0,0).applyQuaternion(Jr),this.F.set(0,1,0).applyQuaternion(Jr),this.U.set(0,0,1).applyQuaternion(Jr);let _=this.gw;_.place(f,this.R,this.F,this.U,je);let v=this.reduced?.45:1;u&&g<1&&this._playRest(i,r,c,l,v);let y=this.fan.fore+(d.fore*v+Br*(1-v)-this.fan.fore)*g,b=this.fan.hind+(d.hind*v+.5*(1-v)-this.fan.hind)*g;_.pose.wings.set(y,b,d.twist*g*v,d.flex*g*v*Ue),_.pose.limbs.set(O(.1,.65,s),.1+g*(.02-.4*d.pitch),g*.22,(1-g)*(.6+.4*Math.sin(i*1.9)));let x=_.pose.twitch;for(let e=0;e<2;e++){let t=i/2.3+e*.41,n=t-Math.floor(t),r=Math.exp(-(((n-.3)/.04)**2))*(Yr(Math.floor(t)+e*7)-.3)*.5*(1-g)*o+.03*Math.sin(i*1.1+e*2)+(e===0?.13:-.1)*(1-g);e===0?x.x=r:x.y=r}if(g<=0){let e=Math.floor(i/1.7);e!==this._tap&&Yr(e*3.1)<.22*o&&this.feet.tap(e*3%4),this._tap=e,this.feet.update(_.pose,_.group.matrix,a)}else{this.feet.reset();for(let e=0;e<4;e++)_.pose.feet[e].set(0,0,0)}let S=this.twin,C=c>0?(1-g)*(1-O(.95,.965,r)):0;if(S.group.visible=C>.01,S.group.visible){let e=Pe[c].n,n=Q.copy(f).sub(Pe[c].pos).dot(e)+Oe;$.copy(f).addScaledVector(e,-2*n),S.place($,Vr.copy(this.R).addScaledVector(e,-2*this.R.dot(e)),Hr.copy(this.F).addScaledVector(e,-2*this.F.dot(e)),Wr.copy(this.U).addScaledVector(e,-2*this.U.dot(e)),je),S.sort(t,!1),this.shared.uBfMirror.value.set(e.x,e.y,e.z,1.3*C)}Je(this.shared,_,1,u&&c===0&&g<=0?0:a),Zr(f,this.shared.uBfBounce.value),_.uniforms.uBfPre.value=(1-.66*O(.966,.976,r))*(1-O(.9835,.9865,r)),_.sort(t,n&&r<.9865)}_playBeat(e,t,n,r){let i=this.pl,a=this.beat,o=Qe(e,ti),s=this.driving;if(t>0){if(n.pressed&&(i.ph=0,i.n=0,i.gap=0,this.offsetVel.y+=.25*r),s){if(i.rest=0,i.done=!1,i.mix=Math.min(1,i.mix+t*12),i.gap>0)i.gap-=t,i.env+=(.5-i.env)*(1-Math.exp(-30*t));else{i.env+=(1-i.env)*(1-Math.exp(-22*t));let e=i.ph;i.ph+=t/Ke,e<.3&&i.ph>=.3&&this.strokes++,i.ph>=1&&(--i.ph,i.count++,++i.n>=i.group&&(i.n=0,i.gap=.15,i.group=5+i.count*7%3))}}else i.rest+=t,!i.done&&i.ph>.04?(i.ph+=t/Ke,i.env=Math.min(i.env,Math.max(0,(1-i.ph)/.45)),i.ph>=1&&(i.done=!0)):i.done=!0,i.done&&(i.ph=0,i.env*=Math.exp(-14*t)),i.rest>.7&&(i.mix=Math.max(0,i.mix-t*2.4));i.climb+=((s?.03:.005)-i.climb)*(1-Math.exp(-(s?1.7:2.4)*t))}let c=ni(i.ph),l=i.env,u=i.mix,d=.04*Math.sin(e*9),f=(ri-c.fore)/ii;a.fore=o.fore+(ai+d+(c.fore-ai)*l-o.fore)*u,a.hind=o.hind+(oi+d+(c.hind-oi)*l-o.hind)*u,a.flex=o.flex+(.06+(c.flex-.06)*l-o.flex)*u,a.twist=o.twist+(c.twist*l-o.twist)*u,a.pitch=o.pitch+(c.pitch*l-o.pitch)*u,a.lift=o.lift*(1-u)+(.0045*(f-.5)*l+i.climb)*u;let p=u>.5;return a.beating=p?l:o.beating,a.index=p?l>.3&&i.gap<=0?4096+i.count:-1:o.index,a.phase=p?i.ph:o.phase,a}_playRest(e,t,n,r,i){let a=this.pl,o=this._dt,s=this.driving?1-this.tired:0;o>0&&(a.eff+=(s-a.eff)*(1-Math.exp(-(s>a.eff?10:4.5)*o)));let c=this.fan;if(n===0){let n=O(0,.084,t),s=Math.sin(e*si*11),l=r.restFor-6,u=l>0?Math.max(0,Math.sin(l%4*Math.PI/.5))*+(l%4<.5):0;c.fore+=(-.1+.09*s)*u*i*(1-a.eff),r.held&&r.heldFor<.3?a.flick=Math.sin(Math.PI*r.heldFor/.3):o>0&&(a.flick*=Math.exp(-18*o));let d=.8-.14*n+(.07+.1*n)*s*i-.4*a.flick*a.flick*i;c.fore+=(d-c.fore)*a.eff,c.hind=c.fore-.07-.05*a.eff*Math.sin(e*si*11-.7)*i}else{let r=a.eff*(n===2?1-O(.925,.95,t):1),o=.72+.5*Math.sin(e*si*7.5)*i;c.fore+=(o-c.fore)*r,c.hind+=(o-.1-.06*Math.sin(e*si*7.5-.6)-c.hind)*r}}},li=Le.clone().add(new j(74e-5,0,0)),ui={duration:84,scroll:8e3,hint:`Point it at glass`,captions:[{from:.02,to:.085,text:`Everything I know about leaves, I learned through glass.`},{from:.196,to:.25,text:`There is a shape on the wall. It moves when I move.`},{from:.492,to:.546,text:`One of them rests where I rest. I can count its legs.`},{from:.9,to:.95,text:`Now I can see all of it. I am still inside.`}],play:{pace:[[0,3],[.084,1],[.104,1.1],[.192,.7],[.232,1.1],[.49,2],[.548,1],[.568,1.3],[.87,1],[.89,.8]],commit:[[.084,.104],[.458,.49],[.548,.568],[.87,.89]],finds:[{id:`shadow`,says:`There is a shape on the wall. It moves when I move.`},{id:`glass`,says:`Everything I know about leaves, I learned through glass.`},{id:`other`,says:`One of them rests where I rest. I can count its legs.`}],gates:[{id:`shadow`,at:.232,kind:`steer`},{id:`glass`,at:.445,kind:`beat`,cue:6.5,auto:13},{id:`other`,at:.49,kind:`rest`}],lines:[{from:.9,to:.95,text:`Now I can see all of it. I am still inside.`}]}},di=ui.play.commit,fi=e=>{for(let t=0;t<di.length;t++)if(e>=di[t][0]&&e<di[t][1])return!0;return!1},pi=.15,mi=5,hi=2.2,gi={shadow:[.192,.3,.15],glass:[.352,.47,.4],other:[.488,.553,.4]},_i=.055,vi=.045,yi=.03,bi=.6,xi=.075,Si=.03,Ci=.12,wi=(e,t)=>e>t[0]-xi&&e<t[0]+Si,Ti=new j().copy(N[Ee.wall].origin).addScaledVector(N[Ee.wall].u,Ee.s).addScaledVector(N[Ee.wall].v,Ee.t),Ei=.42,Di=28,Oi=class{constructor(e){this.ctx=e,this.dof={focus:4,aperture:0,maxBlur:8},this.post={dof:null,bloom:{strength:.5,radius:.85,threshold:1.1,knee:.8},exposure:1,contrast:1.12,saturation:1.06,temperature:.04,lift:[0,.004,.009],gain:[1.02,1,.955],vignette:.4,grain:.04,ca:.001},this.camera=new o(38,e.size.aspect,.012,70)}async init(){let{ctx:e}=this,t=e.quality.level;this.noise=e.track(Xe(256)),await e.yield();let n=this.kit=await $e(e,{detail:[`high`,`low`],noise:this.noise}),r=new ne(new j(-6.5,-.2,-23),new j(M+.3,6.5,4));this.shadow=new et(t>=2?[4096,2048]:t===1?[2048,2048]:[2048,1024],r),this.screen=new nt(this.shadow,ue),this.cond=new Rn(e,this.noise),this.pyramid=new pn;let i=this.U={tNoise:{value:this.noise},uTime:{value:0},...this.shadow.uniforms,tFogL:{value:null},uFogBeam:{value:.14},uSky:{value:new j(.2,.3,.42)},uBounce:{value:new j(.05,.075,.03)},uHaze:{value:new j(.26,.22,.12)},uHazeDensity:{value:.024},uSunScale:{value:.16},uRes:{value:new A(1,1)},tGarden:{value:null},uGS:{value:new D(1,1,1,1)},...this.pyramid.uniforms,uK:{value:600},uR:{value:Di},uNearFar:{value:new A(.012,70)},uCamK:{value:0},...qe(),uBfBounce:{value:new D(0,0,0,0)},tBfPane0:{value:null},uBfMirror:{value:new D(1,0,0,0)},tBfPane2:{value:null},uBfKey:{value:new j(.25,1,1)},tScene1:{value:null},tEye:{value:null},uEyeGarden:{value:0},uLens:{value:new D(1,0,0,0)},uViewDir:{value:new j(0,0,-1)},uClear:{value:0},uGlow:{value:[new j(.78,.6,.36),new j(.17,.23,.27),new j(.6,.52,.36),new j(.36,.43,.48),new j(.3,.38,.44),new j(.02,.022,.02),new j(.015,.018,.018)]}};i.tShade.value=n.atlas.shade;let a=Ir(i),s=Rr(i);this.garden=new un(e,i),await this.garden.build(11),await e.yield(),this.butterflies=new kr(e,n,s),this.garden.scene.add(this.butterflies.group),this.life=new Pr(e,i),this.life.addTo(this.garden.scene),this.corridor=ar(e,i);let c=this.corridor.mats;this.wallMats=[c.left,c.right,c.end],this.wallMats.forEach((e,t)=>e.uniforms.uSimSize.value.set(this.cond.walls[t].size[0],this.cond.walls[t].size[1])),await e.yield(),this.dressing=await Kn(e,this.cond.walls),this.wallMats.forEach((e,t)=>{e.uniforms.tDress.value=this.dressing.textures[t],e.uniforms.uDressTexel.value=this.dressing.texel[t]});let l=this.cond.walls[1].size;this.screenRT=[e.createTarget({size:this.cond.walls[0].size,type:ae}),e.createTarget({size:[l[0]/2,l[1]/2],type:ae}),e.createTarget({size:this.cond.walls[2].size,type:ae})],this.wallMats.forEach((e,t)=>e.uniforms.tScreen.value=this.screenRT[t].texture),i.tBfPane0.value=this.screenRT[0].texture,i.tBfPane2.value=this.screenRT[2].texture,this.shade=new it(i,ue,I),this.screenInit=!1,this.screenTick=0,this.drops=this.cond.walls.map((e,t)=>{let n=cr(e,e.drops,i,t===1?null:this.screenRT[t].texture);return this.corridor.scene.add(n.mesh),n}),this.air=new br(e,i,this.screenRT[0].texture),this.air.addTo(this.corridor.scene);for(let e of this.corridor.glass)e.uniforms.tAir.value=this.air.texture;this.gardenRT=e.createTarget({depth:!0}),this.mainRT=e.createTarget({depth:!0}),this.copyRT=e.createTarget({scale:.5,mipmaps:!0}),this.downPass=new ue(`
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
      }`,{tSrc:{value:null},tDepth:{value:null},uTexel:{value:new A},uNearFar:i.uNearFar}),this.corridor.floorMat.uniforms.tScene.value=this.copyRT.texture,i.tScene1.value=this.copyRT.texture,this.eyeRT=e.createTarget({size:[384,256],depth:!0,mipmaps:!0}),this.eyeCam=new o(104,1.5,.05,70),this.eyeCam.position.copy(Le),this.eyeCam.lookAt(Le.x-.15,Le.y+.3,Le.z-1),this.eyeCam.updateMatrixWorld(!0),this.eyeCam.matrixWorldInverse.copy(this.eyeCam.matrixWorld).invert(),i.tEye.value=this.eyeRT.texture,this.hero=new ci(n,i,a,Lr(i)),this._ray=new j,this._v=new j,this._st=new A,this._hit={wall:0,s:0,t:0,dist:0},this._hand={wall:-1,s:0,t:0},this.focus=4,this.gardenScale=1,this.lodScale=this.garden.lodScale,this.taps=0,this.tapStrength=0,this.steer=new mr(this.cond,e.rng(5),e=>{this.taps++,this.tapStrength=e},e=>{this.beatN++,this.beatWall=e}),this.beatN=0,this.beatWall=-1,this.pv={time:0,p:0,travel:0,beats:0,beatSeen:0,meet:0,circle:0,dropT:0,ghost0:-1,tapT:.25,tired:0,shadow:!1,glass:!1,other:!1},this._auto=new j,this.sv={shadow:0,glass:0,other:0,travel:0},this.steerHint=!1,this.anchor={x:0,y:0},this.rnd=e.rng(23),this.runnerT=3,this.eyeTick=0,this.landT=0;let u=e.renderer,d=.28;for(let t=0;t<64;t++){let n=(64-t)*d;for(let[e,t,r,i]of hr)if(t<=n&&t>n-d){this.cond.lift(e,t*.37%1);for(let t=0;t<i.length;t++){let n=t+1<i.length?i[t+1][0]-i[t][0]:i[t][0]-i[t-1][0],a=t+1<i.length?i[t+1][1]-i[t][1]:i[t][1]-i[t-1][1],o=Math.hypot(n,a)||1;this.steer.mark(e,i[t][0],i[t][1],n/o,a/o,r,.95,t===0)}}t===38&&this.cond.walls[1].drops.spawn(11.6,2.02,.0048),this.cond.step(u,d,t*d),t%16==15&&await e.yield()}u.setRenderTarget(null),await u.compileAsync(this.hero.scene,this.camera)}_wipe(e){let t=e.pointer,n=this._hand,r=t.inside&&t.idle<.15?this.castNDC(t.x,t.y):null;if(!r)n.wall=-1;else{if(n.wall===r.wall){let e=Math.hypot(r.s-n.s,r.t-n.t);if(e<.004)return;e<.7&&this.cond.wipe(r.wall,n.s,n.t,r.s,r.t,Math.min(.07,Math.max(.016,r.dist*.032)),.85)}n.wall=r.wall,n.s=r.s,n.t=r.t}}castNDC(e,t){let n=this.camera,r=this._ray.set(e,t,.5).unproject(n).sub(n.position).normalize(),i=_e(n.position,r,7);if(i.idx<0||i.idx>2)return null;this._v.copy(n.position).addScaledVector(r,i.t),ye(i.idx,this._v,this._st);let a=this.cond.walls[i.idx];if(this._st.x<0||this._st.x>a.w||this._st.y<0||this._st.y>a.h)return null;let o=this._hit;return o.wall=i.idx,o.s=this._st.x,o.t=this._st.y,o.dist=i.t,o}nearGlass(){let e=9;for(let[t,n]of[[-.8,0],[.8,0],[-.45,.3],[.45,.3],[0,-.3]]){let r=this.castNDC(t,n);r&&(e=Math.min(e,r.dist))}return e}_play(e,t){let{progress:n,dt:r,time:i}=e,a=this.pv,o=this.hero,s=this.steer;(i<a.time||n<a.p-1e-6||n>a.p+.02)&&(a.travel=a.beats=a.circle=a.dropT=a.tired=0,a.ghost0=-1,a.meet=0,a.shadow=a.glass=a.other=!1),a.time=i,a.p=n;let c=t.gate,l=c?c.stage:0,u=c?c.id:``,d=t.reduced?.3:1;if(o.driving=t.held||fi(n)&&e.velocity>.001,o.wanderGain=1,s.auto=null,s.ghostOn=!1,!a.shadow&&n>=.212&&n<.3&&(a.travel+=s.moved,a.travel>=pi&&(a.shadow=!0,t.find(`shadow`))),u===`shadow`&&!a.shadow){if(l===1){let e=c.t%5/2,t=e<1?Math.sin(Math.PI*e):0;o.wanderGain=1+1.4*d*t*t}else if(l===2){a.circle+=r;let e=a.circle/2.5*Math.PI*2,n=Math.max(0,Math.min(1,a.circle/.4,(2.6-a.circle)/.4));s.auto=this._auto.set(.03,Math.sin(e),-Math.cos(e)).multiplyScalar(.12*n*(.5+.5*d)),a.circle>=2.5&&(a.shadow=!0,t.pass(`shadow`))}}if(this.beatN!==a.beatSeen&&(this.beatWall===0&&n>=.352&&n<.47&&!a.glass&&(a.beats+=this.beatN-a.beatSeen,a.beats>=mi&&(a.glass=!0,t.find(`glass`))),a.beatSeen=this.beatN),u===`glass`&&!a.glass){if(l===1){a.dropT-=r,ye(0,o.base,this._st),a.dropT<=0&&(a.dropT=4,this.cond.walls[0].drops.spawn(this._st.x+.03+this.rnd()*.05,this._st.y+.17+this.rnd()*.05,.0047));let e=(c.t+1.6)%4/1.3,t=e<1?Math.sin(Math.PI*e):0;s.auto=this._auto.set(-1,.12,0).multiplyScalar(Math.max(0,M+o.base.x-.05)*t*t*(.4+.6*d))}else l===2&&(s.ghostOn=!0,a.ghost0<0?a.ghost0=s.ghostRuns:s.ghostRuns>a.ghost0&&(a.glass=!0,t.pass(`glass`)))}let f=u===`other`&&!a.other;if(a.tired+=((f&&l===2?1:0)-a.tired)*(1-Math.exp(-3*r)),o.tired=a.tired,a.other||t.has(`other`)||n>.4925)a.meet=Math.min(1,a.meet+r/hi);else if(n>.46){if(f&&l===2)a.meet=Math.min(1,a.meet+r/hi),a.meet>=1&&(a.other=!0,t.pass(`other`));else if(!t.held&&o.air<.05)a.meet=Math.min(1,a.meet+r/hi),a.meet>=1&&n>=.488&&(a.other=!0,t.find(`other`));else{let e=0;if(f&&l===1){let t=c.t%2.4;e=t<1.7?.75*O(0,1.7,t):0}a.meet+=(e-a.meet)*(1-Math.exp(-(e<a.meet?6:2.2)*r))}}else a.meet=+!!t.has(`other`);let p=1-O(.925,.95,n);return o.perch===2&&o.air<.3&&t.held&&p>.05&&r>0?(a.tapT-=r,a.tapT<=0&&(a.tapT=.5,this.taps++,this.tapStrength=.5*p,ye(2,o.position,this._st),this.cond.shake(2,this._st.x,this._st.y,.13))):a.tapT=.25,1-a.meet}_scroll(e,t){let{progress:n,dt:r}=e,i=this.sv,a=this.hero,o=gi;if(i.travel+=this.steer.moved,this.steer.real&&r>0){let e=a.position.x,s=a.offset.x;if(a.air>.6)n>=o.shadow[0]&&n<o.shadow[1]&&1.15-e<_i&&s>yi&&(i.shadow+=r),n>=o.glass[0]&&n<o.glass[1]&&1.15+e<vi&&s<-.03&&(i.glass+=r);else if(a.air<.05&&n>=o.other[0]&&n<o.other[1]){let e=this._v.copy(Ti).project(this.camera).x-this.anchor.x;t.aim.dx*Math.sign(e)>bi*Math.abs(e)&&(i.other+=r)}}i.shadow>=o.shadow[2]&&(i.shadow=0,t.find(`shadow`)),i.glass>=o.glass[2]&&(i.glass=0,t.find(`glass`)),i.other>=o.other[2]&&(i.other=0,t.find(`other`)),this.steerHint=i.travel<Ci&&(wi(n,o.shadow)&&!t.has(`shadow`)||wi(n,o.glass)&&!t.has(`glass`)||wi(n,o.other)&&!t.has(`other`))}playState(){let e=this.pv,t=this.hero,n=0,r=9;for(let e=0;e<3;e++){let i=P[e],a=i[3]-(i[0]*t.base.x+i[1]*t.base.y+i[2]*t.base.z);a<r&&(r=a,n=e)}let i=P[n],a=new j(t.base.x+i[0]*r,t.base.y+i[1]*r,t.base.z+i[2]*r).project(this.camera),o=a.x-this.anchor.x,s=a.y-this.anchor.y,c=Math.hypot(o,s);c>.03?(o/=c,s/=c):(o=0,s=1);let l=this.camera,u=t.base,d=e=>[+e.x.toFixed(4),+e.y.toFixed(4)],f=new j().copy(u).addScaledVector(xe,(M-u.x)/xe.x).project(l),p=new j(-M,u.y,u.z-.05).project(l),m=new j(-M,u.y,u.z+.05).project(l),h=Ti.clone().project(l),g=[{id:`shadow`,from:gi.shadow[0],to:gi.shadow[1],at:d(f)},{id:`glass`,from:gi.glass[0],to:gi.glass[1],at:d(Math.abs(p.x)<Math.abs(m.x)?p:m)},{id:`other`,from:gi.other[0],to:gi.other[1],at:d(h)}],_=this.sv,v={shadow:+_.shadow.toFixed(3),glass:+_.glass.toFixed(3),other:+_.other.toFixed(3),travel:+_.travel.toFixed(3),hint:this.steerHint};return{travel:+e.travel.toFixed(3),beats:e.beats,meet:+e.meet.toFixed(3),wall:n,glass:+r.toFixed(3),aim:[+o.toFixed(3),+s.toFixed(3)],finds:g,scroll:v}}update(e){let{time:t,progress:n,dt:r,size:i}=e,a=this.camera;a.aspect!==i.aspect&&(a.aspect=i.aspect,a.updateProjectionMatrix()),Ae(a,n,i.aspect);let o=this.castNDC(0,0),s=this.glassDist=o?o.dist:6,c=this.U,l=this.dof;l.aperture=we(Me,n),l.maxBlur=we(Ce,n)*[.8,.9,1][this.ctx.quality.level],this.post.dof=l.aperture*l.maxBlur>.4?l:null;let u=this.hero,d=e.play,f=!!d&&d.mode===`play`,p=f?this._play(e,d):0;if(u.update(e,a,!!this.post.dof),this.steer.quiet=n>.165&&n<.265,this.steer.update(e,a,u),this.butterflies.update(t,n,p),this._v.copy(u.base).project(a),this.anchor.x=Math.max(-.9,Math.min(.9,this._v.x)),this.anchor.y=Math.max(-.9,Math.min(.9,this._v.y)),d&&d.mode===`scroll`?this._scroll(e,d):this.steerHint=!1,f||this._wipe(e),u.perch===1&&u.air<.5&&r>0?(this.landT-=r,this.landT<=0&&(this.landT=.5,this.steer.mark(Re.wall,Re.s,Re.t,Re.head[0],Re.head[1],.05,.45+.4*(1-u.air),!0))):this.landT=0,r>0&&(this.runnerT-=r,this.runnerT<=0)){this.runnerT=5+this.rnd()*6;let e=this.castNDC((this.rnd()-.5)*1.3,.55+this.rnd()*.4),t=f&&e&&e.wall===1&&n>.185&&n<.265;e&&e.t>.5&&!t&&this.cond.walls[e.wall].drops.spawn(e.s,e.t,.0036+this.rnd()*.0014)}let m=O(.83,.94,n),h=a.position.distanceTo(u.position.clone().lerp(li,O(.955,.985,n)));this.focus=r>0?se(this.focus,h,5,r):h,l.focus=this.focus,c.uLens.value.set(l.focus,this.post.dof?l.aperture:0,l.maxBlur*(i.height/1080),.075),c.uEyeGarden.value=O(.95,.985,n),c.uCamK.value=we(Fe,n)*(i.height/1080),this.post.exposure=we(Ne,n),this.post.bloom&&(this.post.bloom.strength=we(ke,n)),this.post.temperature=we(Ie,n);let g=(1-O(.5,1.4,Math.min(s,this.nearGlass())))*(1-O(.1,.14,n)*(1-O(.27,.31,n)))*(1-.5*O(.6,.66,n)*(1-O(.8,.83,n)))*(1-.18*O(.555,.575,n)*(1-O(.6,.63,n))),_=Math.max(1-O(.08,.1,n),O(.962,.985,n));this.gardenScale=Math.round((.62+.38*Math.max(g,O(.1,.55,m),O(.825,.86,n)))*(1-.55*_)*(1-.4*O(.962,.985,n))*[.72,.86,1][this.ctx.quality.level]*32)/32,this.seen=this.seen||[!0,!0,!0],this.seen[0]=this.seen[1]=this.seen[2]=!1;let v=0;for(let[e,t]of[[-.95,0],[.95,0],[0,0],[-.5,.6],[.5,.6],[-.5,-.5],[.5,-.5],[-.95,.9],[.95,.9]]){let n=this.castNDC(e,t);n&&(this.seen[n.wall]=!0);let r=this._ray.set(e,t,.5).unproject(a).sub(a.position).normalize();v=Math.max(v,Math.min(_e(a.position,r,7).t,20))}this.airK=O(1.25,2.2,v)*(1-_),this.garden.lodScale=this.lodScale*(1-.85*_),c.uTime.value=t,c.uClear.value=m}render(e){let t=this.ctx.renderer,{size:n,dt:r,time:i}=e,a=this.U,o=this.camera,s=t.autoClear;t.autoClear=!0,this.cond.step(t,r,i,this.seen),a.tFogL.value=this.cond.tex(0);for(let e of this.drops)e.attr.needsUpdate=!0;if(this.wallMats.forEach((e,t)=>{e.uniforms.tSim.value=this.cond.walls[t].a.texture,e.uniforms.tDir.value=this.cond.walls[t].dir.texture}),a.uSunT.value=i,this.shadowDone||=(this.shadow.render(t,this.garden.scene),!0),!this.eyeDone||a.uEyeGarden.value>0&&this.eyeTick++%4==0){this.eyeDone=!0;let e=this.butterflies.free.group,n=e.visible;e.visible=!1,this.garden.update(this.eyeCam),t.setRenderTarget(this.eyeRT),t.render(this.garden.scene,this.eyeCam),e.visible=n}t.autoClear=!1;let c=this.screenInit?1:10;for(let e=0;e<c;e++){let n=this.screenInit?.35:e===0?1:.3,r=this.screenInit?this.screenTick++%4:-1;(r===-1||r===0)&&this.screen.render(t,this.cond.walls[0],this.screenRT[0],n),(r===-1||r===2)&&this.screen.render(t,this.cond.walls[2],this.screenRT[2],n),(r===-1||r===1)&&this.shade.render(t,this.cond.walls[1],this.screenRT[1],n)}this.screenInit=!0,t.autoClear=!0,this.garden.update(o);let l=this.gardenScale,u=Math.max(2,Math.round(n.width*l)),d=Math.max(2,Math.round(n.height*l)),f=this.gardenRT;f.viewport.set(0,0,u,d),a.uGS.value.set(u/f.width,d/f.height,(u-.5)/f.width,(d-.5)/f.height),t.setRenderTarget(f),t.render(this.garden.scene,o);let p=n.height/1080,m=Ei*(n.height/2/Math.tan(o.fov*Math.PI/360)),h=Di*p;this.pyramid.resize(n.width,n.height),this.pyramid.build(t,this.gardenRT,m,h,a.uGS.value),a.uRes.value.set(n.width,n.height),a.tGarden.value=this.gardenRT.texture,a.uK.value=m,a.uR.value=h,a.uNearFar.value.set(o.near,o.far),o.getWorldDirection(a.uViewDir.value);let g=this.airK>.003;this.air.comp.mesh.visible=g,this.air.update(t,o,this.dof,n.height,g,this.airK),this.corridor.floorMat.uniforms.uViewProj.value.multiplyMatrices(o.projectionMatrix,o.matrixWorldInverse),t.setRenderTarget(this.mainRT),t.render(this.corridor.scene,o);{let e=this.downPass.uniforms;e.tSrc.value=this.mainRT.texture,e.tDepth.value=this.mainRT.depthTexture,e.uTexel.value.set(.5/this.mainRT.width,.5/this.mainRT.height),this.downPass.render(t,this.copyRT,!0)}return t.autoClear=!1,t.setRenderTarget(this.mainRT),t.render(this.hero.scene,o),t.autoClear=s,this.mainRT}createAudio(e){return xr(e,this)}dispose(){this.garden?.dispose();for(let e of this.drops||[])e.geo.dispose(),e.mat.dispose();this.corridor?.dispose(),this.pyramid?.dispose(),this.air?.dispose(),this.downPass?.dispose(),this.cond?.dispose(),this.shadow?.dispose(),this.screen?.dispose(),this.shade?.dispose(),this.dressing?.dispose(),this.life?.dispose()}};export{Oi as default,ui as meta};