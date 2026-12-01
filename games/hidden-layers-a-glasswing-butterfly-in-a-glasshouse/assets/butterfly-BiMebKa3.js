import{$ as e,A as t,D as n,F as r,H as i,L as a,N as o,P as s,Q as c,R as l,S as u,T as d,V as f,W as p,Y as m,Z as h,ct as g,h as _,i as v,it as y,lt as b,m as x,n as S,ot as C,st as w,y as ee}from"./index-BKHgp9l7.js";var T={size:1024,px:32,fore:[32,290],hind:[32,780]},E=[[0,0],[1.5,.95],[4,1.85],[8,2.8],[13,3.55],[18,3.95],[22,3.9],[25.4,3.35],[27.9,2.2],[29.3,.75],[29.6,-.75],[28.7,-2.05],[26.55,-3],[24.5,-3.9],[22.5,-4.9],[20.5,-5.95],[18.6,-6.95],[16.8,-7.55],[14.8,-7.4],[12,-6.25],[8,-4.45],[4,-2.5],[1.2,-.9]],te=[[0,0],[1.2,1.25],[3.5,2.8],[7,4.25],[11,4.95],[15,4.8],[18,3.6],[19.7,1.5],[20.1,-1.2],[19.2,-4],[17.1,-6.5],[14,-8.5],[10.8,-9.6],[8,-9.85],[5.2,-9.8],[2.9,-9.45],[1.3,-8.4],[.52,-6.3],[.25,-3.6],[.26,-1.75]],D=[[.12,.07,[0,.25],[4,1.7],[8,2.65],[13,3.4],[18,3.8],[22,3.75],[25.4,3.2],[27.9,2.05],[29.25,.7]],[.07,.04,[0,.2],[5,1.65],[10,2.65],[15.5,3.85]],[.085,.06,[0,0],[5,1.25],[10,1.95],[15,2.3],[17.5,2.2]],[.052,.032,[12,2.14],[16,3],[20.4,4.05]],[.052,.032,[16.2,2.3],[19.8,2.95],[24.2,3.75]],[.06,.048,[17.5,2.2],[20,2.45],[22.4,2.5]],[.046,.03,[22.4,2.5],[24.8,2.85],[27.4,2.8]],[.046,.03,[22.4,2.5],[25.6,2.05],[29.2,1.05]],[.046,.03,[22.4,2.5],[26,1.1],[29.9,-.6]],[.052,.032,[17.5,2.2],[20.5,1.3],[24.8,-.1],[29.4,-2.2]],[.06,.06,[17.5,2.2],[17.25,1.2],[16.85,.2]],[.06,.06,[16.85,.2],[16,-1.2],[15.5,-2.6]],[.036,.02,[16.85,.2],[15.6,.15],[14.2,0]],[.052,.032,[16.85,.2],[19.7,-.55],[23.2,-1.85],[26.9,-3.4]],[.052,.032,[15.5,-2.6],[18.4,-3.1],[21.4,-3.75],[24.3,-4.5]],[.085,.06,[0,-.05],[5,-.9],[10,-1.9],[13,-2.35],[15.5,-2.6]],[.052,.032,[13,-2.35],[15.8,-3.3],[18.7,-4.5],[21.7,-5.9]],[.052,.032,[9,-1.72],[12,-2.9],[15.5,-4.8],[19.2,-7.3]],[.062,.036,[0,-.2],[5,-2.2],[10,-4.3],[14,-6.2],[16.6,-7.9]]],ne=[[.085,.05,[0,.25],[2.6,1.95],[6,3.55],[10.5,4.6],[15,5]],[.036,.024,[1.3,1.1],[1.6,1.75],[2.4,2.4]],[.078,.06,[0,0],[3,.9],[6.5,1.7],[9.5,2.15]],[.052,.032,[9.5,2.15],[13,2.85],[16.5,3.3],[19.4,3.2]],[.06,.06,[9.5,2.15],[10.05,1.2],[10.2,.1]],[.06,.06,[10.2,.1],[9.8,-1.2],[9,-2.3]],[.052,.032,[10.05,1.2],[13.5,1.3],[17,1],[20.6,.4]],[.052,.032,[10.2,.1],[13.5,-.85],[17,-2.1],[20.2,-3.2]],[.052,.032,[9,-2.3],[12,-3.6],[15.2,-5],[18.4,-6.3]],[.078,.06,[0,-.05],[4.5,-1.2],[7.5,-1.95],[9,-2.3]],[.052,.032,[7.5,-1.95],[10,-3.9],[12.6,-6.4],[14.6,-8.7]],[.052,.032,[5,-1.33],[7.2,-3.6],[9,-6.3],[10.5,-10]],[.056,.034,[0,-.3],[2.6,-2.8],[4.9,-5.9],[7,-10.2]],[.042,.026,[0,-.5],[.55,-2.6],[1,-5],[1.6,-7.4],[2.5,-9.7]]],re=[[21.4,-5.5,.16,.5]],ie=[[18.4,-5,.2,.6]];function ae(e,t,n){let r=[],i=e.length,a=t=>n?e[(t%i+i)%i]:e[Math.max(0,Math.min(i-1,t))],o=n?i:i-1;for(let e=0;e<o;e++){let n=a(e-1),i=a(e),o=a(e+1),s=a(e+2);for(let e=0;e<t;e++){let a=e/t,c=a*a,l=c*a,u=(e,t,n,r)=>.5*(2*t+(n-e)*a+(2*e-5*t+4*n-r)*c+(3*t-e-3*n+r)*l);r.push([u(n[0],i[0],o[0],s[0]),u(n[1],i[1],o[1],s[1])])}}return n||r.push(e[i-1].slice()),r}function oe(e,t){let n=e.length,r=[0];for(let t=0;t<n;t++){let i=e[t],a=e[(t+1)%n];r.push(r[t]+Math.hypot(a[0]-i[0],a[1]-i[1]))}let i=r[n],a=[],o=0;for(let s=0;s<t;s++){let c=s/t*i;for(;r[o+1]<c;)o++;let l=(c-r[o])/(r[o+1]-r[o]||1),u=e[o],d=e[(o+1)%n];a.push([u[0]+(d[0]-u[0])*l,u[1]+(d[1]-u[1])*l])}return a}function se(e,t,n){let r=1/0,i=n.length;for(let a=0;a<i;a++){let o=n[a],s=n[(a+1)%i],c=s[0]-o[0],l=s[1]-o[1],u=Math.max(0,Math.min(1,((e-o[0])*c+(t-o[1])*l)/(c*c+l*l||1)));r=Math.min(r,Math.hypot(e-o[0]-c*u,t-o[1]-l*u))}return r}var O=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)};function k(e,t,n){if(!e){let e=O(24,29.2,t)*O(-4.6,-.6,n),r=O(15.5,19.5,t)*O(1.5,-1,n),i=O(1,2.6,n)*(1-O(23,27.5,t)),a=O(15.5,18.5,t)*O(1,2.6,n),o=O(-.4,-2.4,n)*O(9,15.5,t);return[.52+.78*r+1.35*e-.14*i+.42*a*(1-e),.04+.92*Math.max(r,.3*o)*(1-.25*e)]}let r=Math.max(O(12,18.5,t),O(-4.5,-8,n)*O(1.6,5.5,t)),i=O(1,3.6,n)*(1-O(15,19,t));return[.66+.7*r*(1-i)-.24*i-.2*(1-O(1.6,5.5,t))*O(-1,-3,n),.03+.95*r*(1-i)]}var A={a:[21.5,3.9],b:[25.1,-1.5],w:.92,dc:[[18,4],[16.9,.2],[15.4,-2.8]],dcw:.46},ce=[E,te],le=[re,ie],ue=[[9.5,-.2],[8.2,-1.4]],de=[29.5,20],fe=[[0,-7.7,29.7,4.1],[0,-10,20.2,5.1]],pe=[D,ne],me=[[`C`,`Sc`,`R`,`R1`,`R2`,`R3-5`,`R3`,`R4`,`R5`,`M1`,`dc1`,`dc2`,`rec`,`M2`,`M3`,`Cu`,`CuA1`,`CuA2`,`1A+2A`],[`Sc+R1`,`h`,`R`,`Rs`,`dc1`,`dc2`,`M1`,`M2`,`M3`,`Cu`,`CuA1`,`CuA2`,`1A+2A`,`3A`]];function j(e,t=128,n=null,r=t>=64){let i=+!!e,a=oe(ae(ce[i],14,!0),t);if(!n)return a;let o=ue[i];return a.map(([e,t],a)=>{let s=r?.035*(n()-.5):0;for(let[r,a,o,c]of le[i]){let i=Math.hypot(e-r,t-a);i<c*1.6&&(s+=o*Math.max(0,1-i/(c*1.6))**1.4*(.75+.5*n()))}let c=o[0]-e,l=o[1]-t,u=a===0?0:s/Math.hypot(c,l);return[e+c*u,t+l*u]})}function he(e,t=7){let n=+!!e;return pe[n].map(([e,r,...i],a)=>({name:me[n][a],points:ae(i,t,!1),r0:e,r1:r}))}function M(e){let t=[];for(let n of he(e,7)){let e=n.points;for(let r=0;r+1<e.length;r++){let i=r/(e.length-1),a=(r+1)/(e.length-1);t.push({a:e[r],b:e[r+1],ra:n.r0+(n.r1-n.r0)*i,rb:n.r0+(n.r1-n.r0)*a})}}return t}var ge=(e,t)=>{let n=A.b[0]-A.a[0],r=A.b[1]-A.a[1],i=Math.max(0,Math.min(1,((e-A.a[0])*n+(t-A.a[1])*r)/(n*n+r*r)));return A.w*(.55+.45*O(0,.22,i))*(1-.8*i*Math.sqrt(i))},_e=(e,t,n,r,i,a)=>{let o=i-n,s=a-r,c=Math.max(0,Math.min(1,((e-n)*o+(t-r)*s)/(o*o+s*s||1)));return Math.hypot(e-n-o*c,t-r-s*c)};function ve(e,t,n,r,i,a={}){let o=se(t,n,r),s=!1;for(let e=0,i=r.length-1;e<r.length;i=e++){let a=r[e],o=r[i];a[1]>n!=o[1]>n&&t<(o[0]-a[0])*(n-a[1])/(o[1]-a[1])+a[0]&&(s=!s)}s||(o=-o);let c=9,l=0;for(let e of i){let r=_e(t,n,e.a[0],e.a[1],e.b[0],e.b[1]);c=Math.min(c,r-.5*(e.ra+e.rb)),l=Math.max(l,1-r/1.2)}let u=1-O(-.03,.03,c),[d]=k(e,t,n),f=d*(1+.7*l*l),p=1-O(f-.05,f+.05,o),m=0;if(!e){let[e,r,i]=A.dc,a=Math.min(_e(t,n,e[0],e[1],r[0],r[1]),_e(t,n,r[0],r[1],i[0],i[1]));p=Math.max(p,1-O(A.dcw-.05,A.dcw+.05,a*(1+.5*O(.5,-2.8,n))));let o=ge(t,n),s=_e(t,n,A.a[0],A.a[1],A.b[0],A.b[1]);m=1-O(o-.05,o+.05,s),p=Math.max(p,1-O(o+.17,o+.27,s))}return a.inside=o,a.veinDist=c,a.vein=o>0?u:0,a.border=o>0?p*(1-a.vein):0,a.white=m*p,a.membrane=o>0?Math.max(0,1-a.vein-a.border):0,a.edge=1-O(0,1.2,Math.abs(o)),a}async function ye(e,{step:t=.2,pause:n=null}={}){let[r,i,a,o]=fe[+!!e],s=Math.ceil((a-r)/t)+2,c=Math.ceil((o-i)/t)+2,l=new Int16Array(s*c).fill(-2),u=j(e,96),d=M(e),f={};for(let a=0;a<c;a++){for(let n=0;n<s;n++)ve(e,r+(n-.5)*t,i+(a-.5)*t,u,d,f),(f.inside<.15||f.veinDist<t*.75||f.border>.5)&&(l[a*s+n]=-1);n&&a%8==7&&await n()}let p=[],m=[];for(let e=0;e<s*c;e++){if(l[e]!==-2)continue;let n=p.length,a=0,o=0,u=0;for(m.push(e),l[e]=n;m.length;){let e=m.pop(),t=e%s,r=(e-t)/s;a++,o+=t,u+=r;for(let r of[e-1,e+1,e-s,e+s])r>=0&&r<s*c&&l[r]===-2&&Math.abs(r%s-t)<=1&&(l[r]=n,m.push(r))}p.push({id:n,x:r+(o/a-.5)*t,y:i+(u/a-.5)*t,area:a*t*t})}let h=p.map((e,t)=>t).sort((e,t)=>p[t].area-p[e].area),g=new Int16Array(p.length).fill(-1),_=[];for(let e of h)p[e].area<.6||(g[e]=_.length,_.push({...p[e],id:_.length}));for(let e=0;e<s*c;e++)l[e]>=0&&(l[e]=g[l[e]]);return{cells:_,at:(e,n)=>{let a=Math.round((e-r)/t+.5),o=Math.round((n-i)/t+.5);return a<0||o<0||a>=s||o>=c?-1:l[o*s+a]},grid:l,w:s,h:c,x0:r,y0:i,step:t}}var be=1.2,xe=1.7,N=[1.35,.9,1.05],Se=[1.25,-.5,.95],Ce=29.5,P=e=>Number(e).toFixed(3),we=e=>`vec3(${e.map(P).join(`, `)})`,F=`
#ifndef BF_RIG
#define BF_RIG
// A point of the flat wing (mm) → the same point of the wing as it is held, still in the wing's own frame.
//   wing = (side ±1, hind 0|1)   pose = (fore, hind, twist, flex)   shape = (unfurl, sweep, -, -)
vec3 bfWingLocal(vec2 p, vec2 wing, vec4 pose, vec4 shape){
  float L = mix(${P(Ce)}, ${P(20)}, wing.y);
  float z = 0.0;
  float wet = 1.0 - clamp(shape.x, 0.0, 1.0);
  if (wet > 0.0) {
    // fresh out of the chrysalis: a third of its size, and pumped flat from the base outward
    float s0 = clamp(p.x / L, 0.0, 1.2);
    float e = smoothstep(0.0, 0.85, (1.0 - wet) * 1.45 - 0.5 * s0);
    float w = 1.0 - e;
    p *= mix(0.34, 1.0, e * e * (3.0 - 2.0 * e) * 0.6 + 0.4 * (1.0 - wet));
    // pleats across the span like a fan that has not been opened, finer ones along it; and it hangs
    float fan = atan(p.y, p.x + 2.0);
    z += w * (0.9 * sin(fan * 34.0 + wing.y * 2.0) + 0.5 * sin(p.x * 2.3 + p.y * 1.1) * sin(fan * 13.0)) * (0.25 + 0.75 * s0);
    p.y *= 1.0 - 0.28 * w * s0;
    p.y += w * 0.5 * sin(p.x * 1.7 + wing.y * 3.0) * s0;
    z -= w * L * 0.22 * s0 * s0;
  }
  // the wing bends: flex along the span, a shallow dome, a droop toward the edges; then it feathers about its own axis
  float xs = clamp(p.x / L, 0.0, 1.2);
  z += pose.w * L * xs * xs;
  // (and the membrane behind the stiff leading edge trails with it: a beating wing is cupped, never a flat plate)
  float tr = clamp(4.0 - p.y, 0.0, 14.0);
  z += pose.w * 0.075 * tr * tr * (0.35 + 0.65 * min(xs, 1.0));
  z += 0.5 * sin(min(xs, 1.0) * 3.1416);
  z -= 0.011 * p.y * p.y * xs;
  z -= wing.y * 0.16;                                   // the hindwing lies under the forewing
  float psi = pose.z * (0.35 + 0.65 * xs);
  float c = cos(psi), s = sin(psi);
  return vec3(p.x, p.y * c - z * s, p.y * s + z * c);
}
// …→ the body frame (mm): swept on its hinge, raised by the stroke, mirrored for the left side
vec3 bfWingBody(vec3 q, vec2 wing, vec4 pose, vec4 shape){
  float sg = mix(${P(be)} + 0.42 * shape.y, ${P(xe)} + 0.1 * shape.y, wing.y);
  float phi = mix(pose.x, pose.y, wing.y);
  vec3 b = vec3(sin(sg) * q.x - cos(sg) * q.y, cos(sg) * q.x + sin(sg) * q.y, q.z);
  float c = cos(phi), s = sin(phi);
  b = vec3(b.x * c - b.z * s, b.y, b.x * s + b.z * c);
  b += mix(${we(N)}, ${we(Se)}, wing.y);
  b.x *= wing.x;
  return b;
}
// A vertex of the body (bodyGeo.js) as it is held. p, alt = position standing / legs folded; n = normal;
//   part = aPart (which part, along, around, which leg)   limbs, twitch: see the pose   feet: mm each foot is moved
vec3 bfBodyLocal(vec3 p, vec3 alt, vec3 n, vec4 part, vec4 limbs, vec4 twitch, vec3 feet[4]){
  p = mix(p, alt, limbs.x);
  float id = part.x, u = part.y;
  if (id > 0.5 && id < 1.5) {
    p.z -= limbs.y * u * u * 3.2;
    p += n * 0.045 * limbs.w * sin(min(u * 1.6, 1.0) * 3.1416);
  } else if (id > 5.5 && id < 6.5) {
    float t = part.w > 10.5 ? twitch.y : twitch.x;
    float k = u * u;
    p.z += k * (t * 2.4 - limbs.z * 2.2);
    p.y -= k * limbs.z * 5.5;
    p.x += k * t * 0.9 * sign(p.x);
  } else if (id > 6.5 && part.w > -0.5 && part.w < 3.5) {
    // a leg (or its claws) follows its foot: nothing at the hip, everything from the heel down
    float k = id > 7.5 ? 1.0 : smoothstep(0.08, 0.72, u);
    p += feet[int(part.w + 0.5)] * k * (1.0 - limbs.x);
  }
  return p;
}
#endif
`,Te=`
attribute vec3 aEdge;      // mm inside the margin, width of the border (mm), rust
attribute vec2 aWing;      // side (+1 right, -1 left), hind (0 | 1)
#ifdef USE_INSTANCING
attribute vec4 aPose;
attribute vec4 aLook;
#define BF_POSE aPose
#define BF_SHAPE vec4(1.0, 0.0, 0.0, 0.0)
#define BF_LOOK aLook
mat4 bfModel(){ return modelMatrix * instanceMatrix; }
#else
uniform vec4 uPose;
uniform vec4 uShape;
uniform vec4 uLook;
#define BF_POSE uPose
#define BF_SHAPE uShape
#define BF_LOOK uLook
mat4 bfModel(){ return modelMatrix; }
#endif
${F}
vec3 bfWing(vec2 p){ return bfWingBody(bfWingLocal(p, aWing, BF_POSE, BF_SHAPE), aWing, BF_POSE, BF_SHAPE); }
void bfWingFrame(out vec3 b, out vec3 tx, out vec3 ty){
  b = bfWing(position.xy);
  tx = bfWing(position.xy + vec2(0.5, 0.0)) - b;
  ty = bfWing(position.xy + vec2(0.0, 0.5)) - b;
}
`,Ee=`
attribute vec3 aAlt;       // the same vertex with the legs folded
attribute vec4 aPart;      // part id (PART in bodyData.js), 0..1 along it, 0..1 around it, which leg (or -1)
#ifdef USE_INSTANCING
attribute vec4 aLook;
#define BF_LOOK aLook
mat4 bfModel(){ return modelMatrix * instanceMatrix; }
${F}
vec3 bfBody(){
  vec3 still[4] = vec3[4](vec3(0.0), vec3(0.0), vec3(0.0), vec3(0.0));
  float fly = 1.0 - aLook.y;
  return bfBodyLocal(position, aAlt, normal, aPart, vec4(fly, 0.12 * fly, 0.22 * fly, 0.0), vec4(0.0), still);
}
#else
uniform vec4 uLook;
uniform vec4 uLimbs;
uniform vec4 uTwitch;
uniform vec3 uFeet[4];
#define BF_LOOK uLook
mat4 bfModel(){ return modelMatrix; }
${F}
vec3 bfBody(){ return bfBodyLocal(position, aAlt, normal, aPart, uLimbs, uTwitch, uFeet); }
#endif
`;function De(){return{wings:new g(.6,.55,0,0),shape:new g(1,0,0,0),limbs:new g(0,.1,0,0),twitch:new g(0,0,0,0),feet:[new w,new w,new w,new w]}}function Oe(e,t=new g(0,0,.37,.6)){return{uPose:{value:e.wings},uShape:{value:e.shape},uLimbs:{value:e.limbs},uTwitch:{value:e.twitch},uFeet:{value:e.feet},uLook:{value:t}}}var ke=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)};function Ae(e,t,n,r,i,a){let o=i?20:Ce,{wings:s,shape:c}=a,l=0,u=1-Math.max(0,Math.min(1,c.x));if(u>0){let e=Math.max(0,Math.min(1.2,t/o)),r=ke(0,.85,(1-u)*1.45-.5*e),a=1-r,s=.34+.66*(r*r*(3-2*r)*.6+.4*(1-u));t*=s,n*=s;let c=Math.atan2(n,t+2);l+=a*(.9*Math.sin(c*34+i*2)+.5*Math.sin(t*2.3+n*1.1)*Math.sin(c*13))*(.25+.75*e),n*=1-.28*a*e,n+=a*.5*Math.sin(t*1.7+i*3)*e,l-=a*o*.22*e*e}let d=Math.max(0,Math.min(1.2,t/o)),f=Math.max(0,Math.min(14,4-n));l+=s.w*o*d*d+s.w*.075*f*f*(.35+.65*Math.min(d,1))+.5*Math.sin(Math.min(d,1)*3.1416)-.011*n*n*d-i*.16;let p=s.z*(.35+.65*d),m=n*Math.cos(p)-l*Math.sin(p),h=n*Math.sin(p)+l*Math.cos(p),g=i?xe+.1*c.y:be+.42*c.y,_=i?s.y:s.x,v=Math.sin(g)*t-Math.cos(g)*m,y=Math.cos(g)*t+Math.sin(g)*m,b=i?Se:N;return e.set((v*Math.cos(_)-h*Math.sin(_)+b[0])*r,y+b[1],v*Math.sin(_)+h*Math.cos(_)+b[2])}function je(e,t,n,r,i,a,o=0){let s=t?xe+.1*o:be+.42*o,c=Math.cos(n),l=Math.sin(n),u=t?Se:N;r.set(u[0]*e,u[1],u[2]),i.set(Math.sin(s)*c*e,Math.cos(s),Math.sin(s)*l),a.set(-Math.cos(s)*c*e,Math.sin(s),-Math.cos(s)*l)}var Me=new f,Ne=new w;function Pe(e,t,n,r,i,a=1){return Me.makeBasis(n,r,i),Me.scale(Ne.setScalar(.001*a)),Me.setPosition(t),e.copy(Me)}var I=e=>Number(e).toFixed(4),Fe=e=>`vec3(${e.map(I).join(`, `)})`;function Ie(){return{tShade:{value:null},uBfPos:{value:new w(0,-50,0)},uBfF:{value:new w(0,0,-1)},uBfR:{value:new w(1,0,0)},uBfU:{value:new w(0,1,0)},uBfWing:{value:new g(.5,.5,0,.001)},uBfWing0:{value:new g(.5,.5,0,0)}}}var Le=e=>`
#ifndef BF_SHADOW
#define BF_SHADOW
#define BF_SHADOW_SUN (${e})
uniform sampler2D tShade;
uniform vec3 uBfPos, uBfF, uBfR, uBfU;
uniform vec4 uBfWing, uBfWing0;
float bfCapsule(vec3 off, vec3 a, vec3 b, float ra, float rb, float soft){
  // off: from the sun ray to the thorax, square to the ray. The capsule a → b (relative to the thorax), seen along the sun.
  vec3 pa = -off - a, ba = b - a;
  pa -= BF_SHADOW_SUN * dot(pa, BF_SHADOW_SUN); ba -= BF_SHADOW_SUN * dot(ba, BF_SHADOW_SUN);
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-12), 0.0, 1.0);
  return smoothstep(soft, -soft, length(pa - ba * h) - mix(ra, rb, h));
}
// 1 = the sun reaches P past the butterfly; less where a wing or the body is in the way
float bfShadow(vec3 P){
  float mm = uBfWing.w;
  if (uBfWing.z <= 0.0) return 1.0;
  vec3 rel = uBfPos - P;
  float t = dot(rel, BF_SHADOW_SUN);
  if (t < -34.0 * mm) return 1.0;
  vec3 off = rel - BF_SHADOW_SUN * t;
  if (dot(off, off) > 1300.0 * mm * mm) return 1.0;
  // The wings move a long way in a sixtieth of a second: the shadow is the average over the stroke between the last
  // frame and this one (three positions), which is what the eye would have seen — it smears, it does not strobe.
  vec2 dphi = uBfWing.xy - uBfWing0.xy;
  int taps = max(abs(dphi.x), abs(dphi.y)) > 0.03 ? 3 : 1;
  float lit = 0.0;
  for (int k = 0; k < 3; k++) {
    if (k >= taps) break;
    float l = 1.0;
    vec2 str = uBfWing0.xy + dphi * (taps == 1 ? 1.0 : float(k) * 0.5);
    for (int i = 0; i < 4; i++) {
      float hind = i > 1 ? 1.0 : 0.0;
      float side = (i == 0 || i == 2) ? 1.0 : -1.0;
      float sg = mix(${I(be)} + 0.42 * uBfWing0.z, ${I(xe)} + 0.1 * uBfWing0.z, hind);
      float phi = mix(str.x, str.y, hind);
      vec3 hg = mix(${Fe(N)}, ${Fe(Se)}, hind);
      float c = cos(phi), s = sin(phi);
      // the wing's own axes, in the world (see wingFrame in rig.js)
      vec3 ax = uBfR * (sin(sg) * c * side) + uBfF * cos(sg) + uBfU * (sin(sg) * s);
      vec3 ay = uBfR * (-cos(sg) * c * side) + uBfF * sin(sg) + uBfU * (-cos(sg) * s);
      vec3 n = cross(ax, ay);
      float dn = dot(BF_SHADOW_SUN, n);
      if (abs(dn) < 0.03) continue;
      vec3 O = rel + (uBfR * (hg.x * side) + uBfF * hg.y + uBfU * hg.z) * mm;    // from P to the hinge
      float d = dot(O, n) / dn;                                                  // along the ray to the plate
      if (d < 0.0004) continue;
      vec3 X = BF_SHADOW_SUN * d - O;
      vec2 q = vec2(dot(X, ax), dot(X, ay)) / mm;                                // millimetres on the wing
      if (q.x < -1.0 || q.x > mix(31.0, 21.5, hind) || q.y < mix(-8.2, -10.4, hind) || q.y > mix(4.9, 5.8, hind)) continue;
      float soft = 0.02 + d * 0.0052 / mm;                                       // the sun is a disc (mm of penumbra)
      vec2 uv = (q * ${I(T.px)} + mix(vec2(${I(T.fore[0])}, ${I(T.fore[1])}), vec2(${I(T.hind[0])}, ${I(T.hind[1])}), hind)) / ${I(T.size)};
      l *= 1.0 - textureLod(tShade, uv, clamp(log2(soft * 32.0), 0.0, 6.0)).r;
    }
    lit += l;
  }
  lit /= float(taps);
  float soft = 0.0002 + max(t, 0.0) * 0.0052;
  float body = bfCapsule(off, uBfF * (-3.0 * mm), uBfF * (4.6 * mm), 1.55 * mm, 1.0 * mm, soft);
  body = max(body, bfCapsule(off, uBfF * (-3.0 * mm), (uBfF * -11.3 - uBfU * 0.5) * mm, 0.85 * mm, 0.3 * mm, soft));
  lit *= 1.0 - 0.95 * body * step(0.0005, t);
  return mix(1.0, lit, uBfWing.z);
}
#endif
`;function Re(e,t,n=1,r=0){let i=t.group.matrix.elements,a=Math.hypot(i[0],i[1],i[2]);e.uBfPos.value.set(i[12],i[13],i[14]),e.uBfR.value.set(i[0],i[1],i[2]).divideScalar(a),e.uBfF.value.set(i[4],i[5],i[6]).divideScalar(a),e.uBfU.value.set(i[8],i[9],i[10]).divideScalar(a);let o=t.pose.wings,s=e.uBfWing.value;r>0&&s.z>0?e.uBfWing0.value.set(s.x,s.y,t.pose.shape.y,0):e.uBfWing0.value.set(o.x,o.y,t.pose.shape.y,0),s.set(o.x,o.y,n,a)}function ze(e,t,n){let r=e.attributes.position.count,i=new Float32Array(r*2);for(let e=0;e<r;e++)i[e*2]=t,i[e*2+1]=n;return e.setAttribute(`aWing`,new x(i,2)),e}function Be(e,{spokes:t=128,rings:n=null,skirt:r=null,rnd:i=null}={}){let a=+!!e,o=ue[a],s=t>=64,c=j(e,t,i,s);n?typeof n==`number`&&(n=Array.from({length:n},(e,t)=>((t+1)/n)**.8)):n=s?[.34,.6,.78,.88,.95,1]:[.55,.86,1];let l=r??(s?.22:.5),u=n.length+1,d=1+t*u,f=new Float32Array(d*3),p=new Float32Array(d*3),m=(e,t,n,r,i,a)=>{f[e*3]=t,f[e*3+1]=n,p[e*3]=r,p[e*3+1]=i,p[e*3+2]=a},h=k(e,o[0]+6,o[1]);m(0,o[0],o[1],se(o[0],o[1],c),h[0],h[1]);for(let r=0;r<t;r++){let[i,a]=c[r],[s,d]=k(e,i,a),f=c[(r+t-1)%t],p=c[(r+1)%t],h=p[1]-f[1],g=-(p[0]-f[0]),_=Math.hypot(h,g)||1;h/=_,g/=_,h*(i-o[0])+g*(a-o[1])<0&&(h=-h,g=-g);for(let e=0;e<u;e++){let t=1+r*u+e;if(e===u-1)m(t,i+h*l,a+g*l,-l,s,d);else{let r=n[e],l=o[0]+(i-o[0])*r,u=o[1]+(a-o[1])*r;m(t,l,u,r===1?0:se(l,u,c),s,d)}}}let g=[];for(let e=0;e<t;e++){let n=(e+1)%t,r=1+e*u,i=1+n*u;g.push(0,r,i);for(let e=0;e<u-1;e++)g.push(r+e,r+e+1,i+e,i+e,r+e+1,i+e+1)}let v=new _;return v.setAttribute(`position`,new x(f,3)),v.setAttribute(`aEdge`,new x(p,3)),v.setIndex(g),ze(v,1,+!!e),{outline:c,veins:M(e),geometry:v,centre:o,hind:a}}function Ve(e,t){let n=new _;return n.setAttribute(`position`,e.attributes.position),n.setAttribute(`aEdge`,e.attributes.aEdge),n.setIndex(e.index),ze(n,-1,+!!t)}function He(e,t=_){let r=[],i=[],a=[],o=[];for(let t of[0,1]){let n=e[t].geometry;for(let e of[1,-1]){let s=r.length/3;for(let e of n.attributes.position.array)r.push(e);for(let e of n.attributes.aEdge.array)i.push(e);for(let r=0;r<n.attributes.position.count;r++)a.push(e,t);for(let e of n.index.array)o.push(s+e)}}let s=new t;return s.setAttribute(`position`,new n(r,3)),s.setAttribute(`aEdge`,new n(i,3)),s.setAttribute(`aWing`,new n(a,2)),s.setIndex(o),s}var L={THORAX:0,ABDOMEN:1,HEAD:2,EYE:3,PALP:4,TONGUE:5,ANTENNA:6,LEG:7,CLAW:8},R=[.6,4.02,.2],z=[.74,.92,.98],B=[],V=[[5.7,4.5,-4],[-5.7,4.5,-4],[5.3,-5.9,-4],[-5.3,-5.9,-4]],H=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},Ue=(e,t,n)=>Math.sqrt(Math.max(0,1-(1-Math.min(1,e/t))**2))*Math.sqrt(Math.max(0,1-(1-Math.min(1,(1-e)/n))**2));function U(e){let t=3.05-6.3*e,n=Math.max(0,Math.sin(Math.PI*Math.min(1,Math.max(0,.05+.92*e**.85))))**.7,r=Ue(e,.14,.1);return{y:t,z:.12+.22*Math.sin(Math.PI*e),rx:(.5+1.02*n)*r,rz:(.52+1.1*n)*r}}var We={y0:-2.45,length:9,segments:8};function W(e){let t=We.y0-We.length*e,n=(.7+.1*H(0,.2,e))*(1-.56*H(.22,1,e))*(1-.6*H(.94,1,e)),r=1+.022*Math.cos(e*We.segments*2*Math.PI),i=Ue(e,.03,.02);return{y:t,z:.1-.45*e*e-.18*e,rx:n*r*i,rz:n*r*1.08*i}}function G(e){let t=4.95-1.95*e,n=Math.max(0,Math.sin(Math.PI*(.08+.84*e)))**.7,r=Ue(e,.3,.22);return{y:t,z:.18,rx:(.2+.72*n)*r,rz:(.2+.84*n)*r}}{let e=(e,t,n,r)=>{let i=e(t),a=n*Math.PI/180;B.push([Math.abs(Math.cos(a)*i.rx)<.02?0:Math.cos(a)*i.rx,i.y,i.z+Math.sin(a)*i.rz,r])};e(G,.2,90,.1),e(G,.86,62,.12),e(U,.09,58,.2),e(U,.17,90,.1),e(U,.31,44,.17),e(U,.5,68,.12),e(U,.7,52,.105),e(U,.87,90,.09),e(U,.36,-14,.22),e(U,.68,-16,.16),e(U,.3,-60,.22),e(U,.62,-62,.18)}function Ge(e,t=null){let n=e.length,r=t||e.map((e,t)=>t/(n-1));return t=>{let i=0;for(;i<n-2&&t>r[i+1];)i++;let a=Math.max(0,Math.min(1,(t-r[i])/(r[i+1]-r[i]))),o=e[Math.max(0,i-1)],s=e[i],c=e[i+1],l=e[Math.min(n-1,i+2)],u=a*a,d=u*a;return[0,1,2].map(e=>.5*(2*s[e]+(c[e]-o[e])*a+(2*o[e]-5*s[e]+4*c[e]-l[e])*u+(3*s[e]-o[e]-3*c[e]+l[e])*d))}}function Ke(e,t,n=.022){let r=(n,r)=>{let i=(r-t[n])/(t[n+1]-t[n]);return[0,1,2].map(t=>e[n][t]+(e[n+1][t]-e[n][t])*i)};return i=>{let a=0;for(;a<e.length-2&&i>t[a+1];)a++;for(let o of[a,a+1])if(o>0&&o<e.length-1&&Math.abs(i-t[o])<n){let a=(i-t[o]+n)/(2*n),s=r(o-1,t[o]-n),c=r(o,t[o]+n);return[0,1,2].map(t=>(1-a)*(1-a)*s[t]+2*a*(1-a)*e[o][t]+a*a*c[t])}return r(a,Math.max(t[a],Math.min(t[a+1],i)))}}var qe=e=>Ge([[.3*e,4.5,-.62],[.33*e,5.02,-.6],[.3*e,5.3,-.3],[.27*e,5.4,.08]]),K=e=>.11*(1-.72*e*e)*(.5+.5*H(0,.15,e)),Je=[0,.1,.4,.72,1],q=[{stand:[[.8,1,-1.2],[1.2,1.25,-1.62],[3,2.4,.05],[4.5,3.6,-3.45],V[0]],fold:[[.8,1,-1.2],[.9,.9,-1.42],[.95,-1.7,-.98],[.75,1.7,-1.22],[.65,.1,-1.34]]},{stand:[[.8,-.9,-1.2],[1.15,-1.2,-1.62],[2.8,-2.5,.1],[4.2,-4.6,-3.45],V[2]],fold:[[.8,-.9,-1.2],[.88,-1.1,-1.38],[.85,-3.5,-.72],[.48,.3,-1.4],[.42,-1.3,-1.3]]}],Ye=e=>{let t=e<.1?.16:e<.4?.092-.022*((e-.1)/.3):e<.72?.06-.014*((e-.4)/.32):.04-.014*((e-.72)/.28),n=1+.26*Math.exp(-(((e-.4)/.014)**2))+.22*Math.exp(-(((e-.72)/.012)**2)),r=e>.72?1+.12*Math.cos((e-.72)/.28*5*2*Math.PI):1;return[t*n*r,t*n*r]},Xe=(e,t,n=!1)=>Ke((n?q[e].fold:q[e].stand).map(e=>[e[0]*t,e[1],e[2]]),Je),Ze=e=>Ge([[.5*e,2.2,-1],[.56*e,2.7,-.95],[.5*e,3.1,-.72],[.44*e,3.4,-.58]]),Qe=e=>.1*(1-.6*e),$e=.8,J=e=>Ge([[.42*e,4.5,.98],[.75*e,5.9,1.9],[1.6*e,8.6,3],[2.7*e,12,3.75],[3.6*e,15,3.95],[4.05*e,16.9,3.8]]),Y=e=>.034-.011*H(0,.5,e)+.097*H($e,.93,e)*(1-.7*H(.955,1,e)),et=2.6,tt=e=>{let t=-.9+e*et*Math.PI*2,n=.46*(1-.74*e)+.04;return[.05*Math.sin(t*.5+.6)*(1-e),4.98+Math.sin(t)*n,-.86-Math.cos(t)*n]},nt=e=>{let t=1+.07*Math.cos(e*150*2*Math.PI);return[(.105-.05*e)*t,(.08-.036*e)*t]},X=(e,t)=>Array.from({length:t+1},(n,r)=>e(r/t));function rt(e=16){let t=[];for(let[n,r]of[[`thorax`,U],[`abdomen`,W],[`head`,G]]){let i=X(r,e);t.push({part:n,side:0,leg:-1,points:i.map(e=>[0,e.y,e.z]),radius:i.map(e=>e.rx),rings:i})}for(let n of[1,-1]){t.push({part:`antenna`,side:n,leg:-1,points:X(J(n),e),radius:X(Y,e)}),t.push({part:`palp`,side:n,leg:-1,points:X(qe(n),Math.ceil(e/2)),radius:X(K,Math.ceil(e/2))}),t.push({part:`brush`,side:n,leg:-1,points:X(Ze(n),Math.ceil(e/2)),radius:X(Qe,Math.ceil(e/2))});for(let e of[0,1]){let r=e=>[e[0]*n,e[1],e[2]];t.push({part:`leg`,side:n,leg:e*2+(n>0?0:1),points:q[e].stand.map(r),alt:q[e].fold.map(r),radius:Je.map(e=>Ye(e)[0])})}}return t.push({part:`tongue`,side:0,leg:-1,points:X(tt,e*3),radius:X(e=>nt(e)[0],e*3)}),t}var it=class{constructor(){this.pos=[],this.alt=[],this.nrm=[],this.part=[],this.rad=[],this.idx=[]}tube(e,t,n,r,i,a=-1,o=null,s=[0,0,1]){let c=this.pos.length/3,l=new w,u=new w,d=new w,f=new w,p=new w(...s),m=(e,t)=>{let n=e(Math.max(0,t-.001)),r=e(Math.min(1,t+.001));u.set(r[0]-n[0],r[1]-n[1],r[2]-n[2]).normalize(),d.crossVectors(u,p),d.lengthSq()<1e-6&&d.crossVectors(u,new w(1,0,0)),d.normalize(),f.crossVectors(d,u).normalize();let i=e(t);l.set(i[0],i[1],i[2])};for(let s=0;s<=n;s++){let c=s/n,[p,h]=t(c),g=Math.max(0,c-.002),_=Math.min(1,c+.002),v=e(g),y=e(_),b=(t(_)[0]-t(g)[0])/(Math.hypot(y[0]-v[0],y[1]-v[1],y[2]-v[2])||1),x=Math.max(-4,Math.min(4,b));for(let t=0;t<r;t++){let n=t/r*Math.PI*2,s=Math.cos(n),g=Math.sin(n);m(e,c),this.pos.push(l.x+d.x*s*p+f.x*g*h,l.y+d.y*s*p+f.y*g*h,l.z+d.z*s*p+f.z*g*h);let _=d.x*s*h+f.x*g*p,v=d.y*s*h+f.y*g*p,y=d.z*s*h+f.z*g*p,b=Math.hypot(_,v,y)||1;_=_/b-u.x*x,v=v/b-u.y*x,y=y/b-u.z*x,b=Math.hypot(_,v,y)||1,this.nrm.push(_/b,v/b,y/b),this.part.push(i,c,t/r,a),this.rad.push(Math.max(p,h)),o?(m(o,c),this.alt.push(l.x+d.x*s*p+f.x*g*h,l.y+d.y*s*p+f.y*g*h,l.z+d.z*s*p+f.z*g*h)):this.alt.push(this.pos[this.pos.length-3],this.pos[this.pos.length-2],this.pos[this.pos.length-1])}}for(let e=0;e<n;e++)for(let t=0;t<r;t++){let n=c+e*r+t,i=c+e*r+(t+1)%r;this.idx.push(n,n+r,i,i,n+r,i+r)}for(let t of[0,1]){let s=this.pos.length/3,d=c+t*n*r;m(e,t),this.pos.push(l.x,l.y,l.z),this.nrm.push(u.x*(t?1:-1),u.y*(t?1:-1),u.z*(t?1:-1)),this.part.push(i,t,0,a),this.rad.push(0),o&&m(o,t),this.alt.push(l.x,l.y,l.z);for(let e=0;e<r;e++){let n=d+e,i=d+(e+1)%r;t?this.idx.push(n,s,i):this.idx.push(n,i,s)}}}ball(e,t,n,r,i){let a=this.pos.length/3;for(let a=0;a<=r;a++){let o=a/r,s=o*Math.PI;for(let r=0;r<=n;r++){let a=r/n,c=a*Math.PI*2,l=[Math.sin(s)*Math.cos(c),Math.cos(s),Math.sin(s)*Math.sin(c)];this.pos.push(e[0]+l[0]*t[0],e[1]+l[1]*t[1],e[2]+l[2]*t[2]),this.alt.push(e[0]+l[0]*t[0],e[1]+l[1]*t[1],e[2]+l[2]*t[2]);let u=Math.hypot(l[0]/t[0],l[1]/t[1],l[2]/t[2]);this.nrm.push(l[0]/t[0]/u,l[1]/t[1]/u,l[2]/t[2]/u),this.part.push(i,a,o,-1),this.rad.push(Math.max(t[0],t[1],t[2]))}}for(let e=0;e<r;e++)for(let t=0;t<n;t++){let r=a+e*(n+1)+t;this.idx.push(r,r+1,r+n+1,r+1,r+n+2,r+n+1)}}build(){let e=new _;return e.setAttribute(`position`,new n(this.pos,3)),e.setAttribute(`aAlt`,new n(this.alt,3)),e.setAttribute(`normal`,new n(this.nrm,3)),e.setAttribute(`aPart`,new n(this.part,4)),e.setAttribute(`aRad`,new n(this.rad,1)),e.setIndex(this.idx),e}};function at(e=1){let t=new it,n=e>0,r=(e,t)=>n?e:t,i=(e,n,r,i)=>t.tube(t=>{let n=e(t);return[0,n.y,n.z]},t=>{let n=e(t);return[n.rx,n.rz]},n,r,i);i(U,r(40,7),r(32,8),L.THORAX),i(W,r(48,10),r(16,6),L.ABDOMEN),i(G,r(26,4),r(30,6),L.HEAD);for(let e of[1,-1]){t.ball([R[0]*e,R[1],R[2]],z,r(56,8),r(40,6),L.EYE),t.tube(qe(e),e=>[K(e),K(e)],r(12,3),r(8,4),L.PALP),t.tube(J(e),e=>[Y(e),Y(e)],r(56,12),r(7,3),L.ANTENNA,e>0?10:11);for(let i of[0,1]){let a=i*2+(e>0?0:1);if(t.tube(Xe(i,e),Ye,r(64,8),r(8,3),L.LEG,a,Xe(i,e,!0)),n){let n=t=>[t[0]*e,t[1],t[2]],r=n(q[i].stand[4]),o=n(q[i].fold[4]);for(let n of[-1,1]){let s=t=>Ge([t,[t[0]+.11*e+.07*n,t[1]+.1*(i?-1:1),t[2]+.07],[t[0]+.2*e+.14*n,t[1]+.18*(i?-1:1),t[2]-.04]]);t.tube(s(r),e=>[.026*(1-.85*e),.026*(1-.85*e)],4,4,L.CLAW,a,s(o))}}}t.tube(Ze(e),e=>[Qe(e),Qe(e)],r(10,3),r(6,3),L.LEG,-2)}return n&&t.tube(tt,nt,640,10,L.TONGUE,-1,null,[1,0,0]),t.build()}function ot(e){let t=e.attributes.aPart.array,n=e.index.array,r=[],i=[];for(let e=0;e<n.length;e+=3)(t[n[e]*4]>5.5?i:r).push(n[e],n[e+1],n[e+2]);let a=t=>{let n=new _;for(let t of Object.keys(e.attributes))n.setAttribute(t,e.attributes[t]);return n.setIndex(t),n};return{trunk:a(r),limbs:a(i)}}function st(e){let t=[],r=[],i=[],a=[],o=(e,t,n)=>{let r=0;for(let[i,a,o,s]of B)r=Math.max(r,1-H(s*.7,s*1.25,Math.hypot(Math.abs(e)-i,t-a,n-o)));return r},s=(n,o,s,c,l)=>{let u=[o[0]+(e()-.5)*.9,o[1]-c*(.6+.8*e())+(e()-.5)*.5,o[2]+(e()-.5)*.9],d=Math.hypot(u[0],u[1],u[2])||1,f=t.length/3,p=e();for(let[e,a]of[[0,-1],[0,1],[1,-1],[1,1]])t.push(n[0],n[1],n[2]),r.push(u[0]/d*s,u[1]/d*s,u[2]/d*s),i.push(e,a,p,l);a.push(f,f+1,f+2,f+2,f+1,f+3)},c=(t,n,r,i,a=0,c=1,l=0)=>{for(let u=0;u<n;u++){let n=a+(c-a)*e(),u=e()*Math.PI*2;e()<l&&(u=Math.PI*(.15+.7*e()));let d=t(n),f=Math.cos(u),p=Math.sin(u),m=[f*d.rx*.97,d.y,d.z+p*d.rz*.97],h=Math.hypot(f*d.rz,p*d.rx)||1;if(Math.hypot((Math.abs(m[0])-R[0])/z[0],(m[1]-R[1])/z[1],(m[2]-R[2])/z[2])<1.12)continue;let g=o(m[0],m[1],m[2]);s(m,[f*d.rz/h,0,p*d.rx/h],r*(.5+1*e()*e())*(1-.6*g),i,+(g>.5))}};c(U,3e3,.34,1.3,.03,.99,.35),c(G,2800,.2,1.1,.05,.98,.5),c(U,1e3,.4,1.2,.03,.3,.3),c(W,420,.2,1.6,0,.25),c(W,260,.1,1.8,.25,1);for(let n of[1,-1]){let o=qe(n);for(let n=0;n<240;n++){let n=.05+.93*e(),s=e()*Math.PI*2,c=o(n),l=o(Math.min(1,n+.02)),u=[l[0]-c[0],l[1]-c[1],l[2]-c[2]],d=Math.hypot(u[0],u[1],u[2])||1,f=[u[1]/d,-u[0]/d,0],p=Math.hypot(f[0],f[1])||1;f[0]/=p,f[1]/=p;let m=[(u[1]*f[2]-u[2]*f[1])/d,(u[2]*f[0]-u[0]*f[2])/d,(u[0]*f[1]-u[1]*f[0])/d],h=[f[0]*Math.cos(s)+m[0]*Math.sin(s),f[1]*Math.cos(s)+m[1]*Math.sin(s),f[2]*Math.cos(s)+m[2]*Math.sin(s)],g=K(n)*.9,_=t.length/3,v=.13*(.5+e()),y=[h[0]*.5+u[0]/d*1.1,h[1]*.5+u[1]/d*1.1,h[2]*.5+u[2]/d*1.1],b=Math.hypot(y[0],y[1],y[2]),x=+(h[2]<-.6),S=e();for(let[e,n]of[[0,-1],[0,1],[1,-1],[1,1]])t.push(c[0]+h[0]*g,c[1]+h[1]*g,c[2]+h[2]*g),r.push(y[0]/b*v,y[1]/b*v,y[2]/b*v),i.push(e,n,S,x);a.push(_,_+1,_+2,_+2,_+1,_+3)}}let l=new _;return l.setAttribute(`position`,new n(t,3)),l.setAttribute(`aTip`,new n(r,3)),l.setAttribute(`aHair`,new n(i,4)),l.setIndex(a),l}var ct=.3125,lt=1.2,ut=`
#ifndef BF_ATLAS
#define BF_ATLAS
vec2 bfAtlasUV(vec2 p, float hind){
  return (p * ${T.px}.0 + mix(vec2(${T.fore[0]}.0, ${T.fore[1]}.0), vec2(${T.hind[0]}.0, ${T.hind[1]}.0), hind)) / ${T.size}.0;
}
// The direction of the nearest vein, unit, in the wing's flat frame (its sign means nothing). vf = a lookup of the atlas.
vec2 bfVeinDir(vec4 vf){
  vec2 d = vf.ba * 2.0 - 1.0;
  float c = d.x * inversesqrt(max(dot(d, d), 1e-6));
  return vec2(sqrt(max(0.5 + 0.5 * c, 0.0)), (d.y < 0.0 ? -1.0 : 1.0) * sqrt(max(0.5 - 0.5 * c, 0.0)));
}
#endif
`,dt=`
attribute vec4 aSeg;      // a.xy, b.xy (mm)
attribute vec4 aRad;      // radius at a, radius at b, atlas origin (px)
attribute vec4 aTan;      // which way the vein runs at a, at b (unit: a vein is a curve, its pieces are not)
varying vec2 vP;
varying vec4 vSeg;
varying vec2 vRad;
varying vec4 vTan;
void main(){
  vTan = aTan;
  vec2 a = aSeg.xy, b = aSeg.zw;
  vec2 t = normalize(b - a + vec2(1e-5, 0.0));
  vec2 n = vec2(-t.y, t.x);
  float pad = max(aRad.x, aRad.y) + ${lt.toFixed(3)};
  vec2 p = mix(a, b, position.x * 0.5 + 0.5) + t * position.x * pad + n * position.y * pad;
  vP = p; vSeg = aSeg; vRad = aRad.xy;
  gl_Position = vec4((p * ${T.px}.0 + aRad.zw) / ${T.size}.0 * 2.0 - 1.0, 0.0, 1.0);
}`,ft=`
precision highp float;
varying vec2 vP;
varying vec4 vSeg;
varying vec2 vRad;
void main(){
  vec2 pa = vP - vSeg.xy, ba = vSeg.zw - vSeg.xy;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-8), 0.0, 1.0);
  float d = length(pa - ba * h);
  float r = mix(vRad.x, vRad.y, h);
  gl_FragColor = vec4(clamp(0.5 + (r - d) / ${(2*ct).toFixed(4)}, 0.0, 1.0), clamp(1.0 - d / ${lt.toFixed(3)}, 0.0, 1.0), 0.0, 1.0);
}`,pt=`
precision highp float;
varying vec2 vP;
varying vec4 vSeg;
varying vec4 vTan;
void main(){
  vec2 pa = vP - vSeg.xy, ba = vSeg.zw - vSeg.xy;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-8), 0.0, 1.0);
  float d = length(pa - ba * h);
  vec2 t = normalize(mix(vTan.xy, vTan.zw, h));
  gl_FragDepth = clamp(d / ${1.4.toFixed(3)}, 0.0, 1.0);
  gl_FragColor = vec4(0.0, 0.0, 0.5 + 0.5 * (t.x * t.x - t.y * t.y), 0.5 + t.x * t.y);
}`;function mt(t,n,r){let u=(e,t=!1)=>new b(e,e,{type:y,format:m,minFilter:l,magFilter:a,generateMipmaps:!0,depthBuffer:t,stencilBuffer:!1}),d=u(T.size,!0),f=u(512);d.texture.anisotropy=4;let h=new p(-1,1,1,-1,0,1),g=new c,_=[],v=[],S=[];n.forEach((e,t)=>{let n=t===0?T.fore:T.hind,r=e.veins.map(e=>{let t=Math.hypot(e.b[0]-e.a[0],e.b[1]-e.a[1])||1;return[(e.b[0]-e.a[0])/t,(e.b[1]-e.a[1])/t]});e.veins.forEach((t,i)=>{_.push(t.a[0],t.a[1],t.b[0],t.b[1]),v.push(t.ra,t.rb,n[0],n[1]);let a=(e,t,n)=>e>=0&&e<r.length&&Math.hypot(t[0]-n[0],t[1]-n[1])<1e-6,o=a(i-1,e.veins[i-1]?.b||[9e9,0],t.a)?[r[i][0]+r[i-1][0],r[i][1]+r[i-1][1]]:r[i],s=a(i+1,e.veins[i+1]?.a||[9e9,0],t.b)?[r[i][0]+r[i+1][0],r[i][1]+r[i+1][1]]:r[i],c=Math.hypot(o[0],o[1])||1,l=Math.hypot(s[0],s[1])||1;S.push(o[0]/c,o[1]/c,s[0]/l,s[1]/l)})});let C=new s;C.setAttribute(`position`,new x(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),C.setIndex([0,1,2,0,2,3]),C.setAttribute(`aSeg`,new o(new Float32Array(_),4)),C.setAttribute(`aRad`,new o(new Float32Array(v),4)),C.setAttribute(`aTan`,new o(new Float32Array(S),4)),C.instanceCount=_.length/4;let w=new e({vertexShader:dt,fragmentShader:ft,depthTest:!1,depthWrite:!1,transparent:!0,blending:5,blendEquation:104,blendSrc:201,blendDst:201}),E=new i(C,w);E.frustumCulled=!1,E.renderOrder=0,g.add(E);let te=new e({vertexShader:dt,fragmentShader:pt,depthTest:!0,depthWrite:!0,transparent:!0,blending:5,blendEquation:100,blendSrc:211,blendDst:212,blendColor:new ee(0,0,1),blendAlpha:1}),D=new i(C,te);D.frustumCulled=!1,D.renderOrder=1,g.add(D);let ne=t.getRenderTarget(),re=t.autoClear,ie=t.getClearColor(new ee),ae=t.getClearAlpha();t.autoClear=!0,t.setClearColor(0,0),t.setRenderTarget(d),t.render(g,h),g.remove(E),g.remove(D);let oe=n.map((e,t)=>{let n=r(t===1,d.texture),a=new i(e.geometry,n);return a.frustumCulled=!1,g.add(a),n});t.setRenderTarget(f),t.render(g,h),t.setRenderTarget(ne),t.setClearColor(ie,ae),t.autoClear=re,C.dispose(),w.dispose(),te.dispose();for(let e of oe)e.dispose();return{veins:d.texture,shade:f.texture,dispose(){d.dispose(),f.dispose()}}}var Z=e=>Number(e).toFixed(4),Q=e=>`vec2(${Z(e[0])}, ${Z(e[1])})`,ht=`mix(vec2(${Z(T.fore[0])}, ${Z(T.fore[1])}), vec2(${Z(T.hind[0])}, ${Z(T.hind[1])}), W.y)`,gt=e=>`
${Te}
varying vec2 vP;
varying vec3 vEdge;
varying vec2 vWing;
varying vec3 vWorld;
varying vec3 vTx;
varying vec3 vTy;
varying vec4 vLook;
varying float vSun;
varying float vFar;
varying vec4 vBodyO;       // middle of the thorax (world), world units per millimetre
varying vec3 vBodyF;       // the body's long axis, toward the head (unit)
#if PASS == 4
uniform vec4 uBfLens;
#endif
#if PASS != 3
${v}
${e.common}
${e.vertex}
#endif
void main(){
  vec2 p = position.xy;
  vec2 W = aWing;
  vP = p; vEdge = aEdge; vWing = W;
#if PASS == 3
  vWorld = vec3(0.0); vTx = vec3(1.0, 0.0, 0.0); vTy = vec3(0.0, 1.0, 0.0); vLook = vec4(0.0); vSun = 0.0; vFar = 0.0;
  vBodyO = vec4(0.0); vBodyF = vec3(0.0, 1.0, 0.0);
  gl_Position = vec4((p * ${Z(T.px)} + ${ht}) / ${Z(T.size)} * 2.0 - 1.0, 0.0, 1.0);
#else
  vLook = BF_LOOK;
  mat4 m = bfModel();
  vec3 b0, tx, ty;
  bfWingFrame(b0, tx, ty);
  vec4 wp = m * vec4(b0, 1.0);
  vWorld = wp.xyz;
  vTx = normalize(mat3(m) * tx);
  vTy = normalize(mat3(m) * ty);
  vSun = bfSunVisV(wp.xyz);
  // With the wings shut over the back and the lens square to them, the pair on the far side of the body is seen
  // THROUGH the pair on the near side. 1 = this is such a wing; 0 = it is not (the wings are open, or this is the
  // near pair, or the lens looks along the wings and sees the far pair past the near one, not through it).
  vBodyO = vec4(m[3].xyz, length(m[1].xyz));
  vBodyF = m[1].xyz / vBodyO.w;
  vec3 toCam = cameraPosition - m[3].xyz;
  float lat = dot(toCam, m[0].xyz) / max(length(m[0].xyz) * length(toCam), 1e-9);
  vFar = smoothstep(0.55, 0.9, -lat * W.x) * smoothstep(0.8, 1.25, mix(BF_POSE.x, BF_POSE.y, W.y));
  vec4 vp = viewMatrix * wp;
#if PASS == 4
  // (tested against the depth buffer well behind itself: it must not paint over the body or a farther wing)
  vp.xyz *= 1.0 + uBfLens.w / max(-vp.z, 1e-4);
#endif
  gl_Position = projectionMatrix * vp;
#endif
}`,_t=`
#ifndef BF_PIGMENT
#define BF_PIGMENT
float bfSdSeg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }

// Where the pigment is.
//   returns  x: vein   y: scaled (the border, the dark band over the end of the cell, the frame of the white bar)
//            z: white (the bar of the forewing, the dots of the margin)   w: rust, how much of the border here is ember
//   band     x: ember 0..1 (the band of amber and crimson inside the border)   y: its heat, 0 the amber core … 1 the
//            crimson of its inner shoulder (0.55 on its outer lip)   z: the white bar alone   w: across the border,
//            0 the margin … 1 its inner contour
//   jit      millimetres every contour is moved by: 0, or each scale's own number, so that an edge is made of whole scales
vec4 bfPigmentBand(vec2 p, vec3 e, float hind, vec4 vf, float px, float jit, out vec4 band){
  float vd = (vf.r - 0.5) * ${Z(2*ct)};
#ifdef BF_VEIN_SOLID
  // (alpha-tested, a vein cannot be faint: it is never drawn thinner than a pixel)
  float grow = clamp(0.5 * px - 0.02, 0.0, 0.2);
  float aa = min(0.75 * px, 0.14);
  float vein = smoothstep(-aa, aa, vd + grow) * mix(1.0, 0.3, smoothstep(0.25, 1.0, px));
#else
  // a vein is hair-fine. Thinner than a pixel it is drawn a pixel wide and as faint as it is thin — never a pixel of
  // solid black: that is what turns a clear wing into smoked glass when the animal is small
  // (a vein is about 0.07 mm across: that much of a pixel is the most it can cover)
  float vein = min(clamp(0.5 + vd / clamp(px, 0.012, 0.5), 0.0, 1.0), clamp(0.065 / px, 0.1, 1.0));
#endif
  float x = e.x + jit;
  // the border reaches a little way inward along every vein that meets it: its inner contour is scalloped
  float bw = e.y * (1.0 + 0.7 * vf.g * vf.g);
  float ea = clamp(0.6 * px, 0.01, 0.45 * bw);
  float cover = 1.0 - smoothstep(bw - ea, bw + ea, x);
  // across it, from the margin inward: a black rim, the ember, black velvet. The ember has an amber core a third of
  // the way in and falls to crimson on both shoulders, and from crimson into the black: no hard line anywhere in it
  float rim = min(0.4, 0.32 * bw);
  float ew = (bw - rim) * 0.6 * e.z;
  float et = (x - rim) / max(ew, 0.001);
  float es = min(ea / max(ew, 0.001), 0.3);
  float ember = smoothstep(-es, 0.16 + es, et) * (1.0 - smoothstep(0.58 - es, 1.0 + es, et));
  // (where the band is thinner than a pixel there is less of it, not a line of it)
  ember *= clamp(ew / max(1.5 * px, 0.03), 0.0, 1.0);
  float heat = clamp(smoothstep(0.3, 1.0, et) + 0.55 * smoothstep(0.3, 0.0, et), 0.0, 1.0);
  // (from far off the band is narrower than a pixel: the border is then the blend the eye would make of it)
  float farK = smoothstep(0.25, 0.7, px / max(bw, 0.05));
  ember = mix(ember, 0.45 * e.z, farK) * cover;
  heat = mix(heat, 0.3, farK);
  // (and none at the root of the wing: the base is plain dark)
  ember *= smoothstep(1.2, 4.0, length(p));
  // a row of very small white dots in the rim of the outer margins
  float s = hind < 0.5 ? p.x * 1.13 : atan(p.y + 1.4, p.x - 8.2) * 11.6;
  float da = clamp(0.6 * px, 0.008, 0.09);
  float dots = 1.0 - smoothstep(0.105 - da, 0.105 + da, length(vec2((fract(s / 1.5) - 0.5) * 1.5, e.x - 0.21)));
  dots *= smoothstep(0.95, 1.15, e.y) * smoothstep(0.3, 0.1, px) * mix(smoothstep(-0.7, -1.7, p.y), 1.0, hind);
  float bar = 0.0;
  if (hind < 0.5) {
    // forewing: a dark band over the end of the cell, narrowing toward the back of it; beyond it the white bar, a
    // lozenge from the leading edge drawn to a point, in a hairline frame
    float dc = min(bfSdSeg(p, ${Q(A.dc[0])}, ${Q(A.dc[1])}), bfSdSeg(p, ${Q(A.dc[1])}, ${Q(A.dc[2])})) * (1.0 + 0.5 * smoothstep(0.5, -2.8, p.y));
    cover = max(cover, 1.0 - smoothstep(${Z(A.dcw)} - ea, ${Z(A.dcw)} + ea, dc + jit));
    vec2 ab = ${Q(A.b)} - ${Q(A.a)};
    float along = clamp(dot(p - ${Q(A.a)}, ab) / dot(ab, ab), 0.0, 1.0);
    float wdt = ${Z(A.w)} * (0.55 + 0.45 * smoothstep(0.0, 0.22, along)) * (1.0 - 0.8 * along * sqrt(along));
    float db = bfSdSeg(p, ${Q(A.a)}, ${Q(A.b)}) + jit;
    bar = (1.0 - smoothstep(wdt - ea, wdt + ea, db)) * smoothstep(0.26 - ea, 0.26 + ea, x);
    cover = max(cover, 1.0 - smoothstep(wdt + 0.13 - ea, wdt + 0.13 + ea, db));
  }
  band = vec4(ember * (1.0 - bar), heat, bar, clamp(x / max(bw, 0.001), 0.0, 1.0));
  return vec4(vein, cover, max(bar, dots) * cover, e.z);
}
vec4 bfPigment(vec2 p, vec3 e, float hind, vec4 vf, float px){
  vec4 band;
  return bfPigmentBand(p, e, hind, vf, px, 0.0, band);
}

// Scales: rows around a point behind the hinge, staggered, each tip rounded and lying over the next row.
// Returns x: 1 on the lit part of a scale → 0 in the shadow under the row before it, y z: two random numbers of this
// scale, w: distance to its tip in rows (for the rim).
vec4 bfScale(vec2 p, float seed){
  vec2 q = p - vec2(-9.0, 0.6);
  float r = length(q), th = atan(q.y, q.x);
  const float ROW = 0.21, COL = 0.15;
  float rf = r / ROW;
  float ri = floor(rf), v = rf - ri;
  float n = floor(6.2831853 * (ri + 0.5) * ROW / COL);
  float cf = th / 6.2831853 * n + 0.5 * mod(ri, 2.0) + hash11(ri + seed) * 0.4;
  float ci = floor(cf), u = cf - ci - 0.5;
  float tip = 1.0 - 2.1 * u * u;                    // the outline of this row's tips, in rows
  float own = tip - v;
  if (own < 0.0) {
    // in the notch between two tips: the scale of the next row out is what shows
    ri += 1.0; v -= 1.0;
    n = floor(6.2831853 * (ri + 0.5) * ROW / COL);
    cf = th / 6.2831853 * n + 0.5 * mod(ri, 2.0) + hash11(ri + seed) * 0.4;
    ci = floor(cf); u = cf - ci - 0.5;
  }
  vec2 h = hash22(vec2(ri, ci) + seed * 31.0);
  // (lit toward its tip, in shadow where the row before lies over it; fine ridges run its length)
  float lit = smoothstep(-0.6, 0.7, v) * (0.88 + 0.12 * cos(u * 44.0));
  return vec4(lit, h, own < 0.0 ? 1.0 : own);
}
#endif
`,vt=e=>`
precision highp float;
varying vec2 vP;
varying vec3 vEdge;
varying vec2 vWing;
varying vec3 vWorld;
varying vec3 vTx;
varying vec3 vTy;
varying vec4 vLook;
varying float vSun;
varying float vFar;
varying vec4 vBodyO;
varying vec3 vBodyF;
uniform sampler2D tVein, tNoise;
${v}
${S}
#if PASS != 3
${e.common}
${e.fragment}
#endif
#if PASS == 4 || defined(BF_SCENE)
uniform sampler2D tBfScene;    // the scene without the insect, with a mip chain; a = distance from the lens (m)
uniform vec2 uBfRes;           // size of the target being drawn into (px)
uniform vec4 uBfLens;          // focus (m), aperture, largest blur (px), how far behind itself the wing is tested (m)
#if PASS == 4
uniform float uBfPre;          // 1 the whole disc of taps … 0.34 two of them, each softer (when the wings fill the frame); under a sixth it fades out
#endif
#endif
#if PASS == 1
#define BF_VEIN_SOLID
#endif
${ut}
${_t}
// The film's thickness (nm): thinnest along a vein, thickest in the middle of a cell, so its colours run in bands
// round each cell. g = the atlas's vein field there, wr = the wrinkle that fans out from the hinge through this point.
float bfFilm(vec2 p, float g, float wr, float grain, float seed){
  // (most of the change is slow, across whole cells: a film that changed only beside the veins would give each vein a
  // coloured fringe, like a badly corrected lens)
  return 244.0 + 64.0 * (1.0 - g) * (0.62 + 0.38 * wr) + 20.0 * grain + 60.0 * wr + 66.0 * sin(p.x * 0.21 + p.y * 0.13 + seed * 9.0) + 48.0 * sin(p.x * 0.09 - p.y * 0.33 + seed * 5.0);
}
// The film's colour for an optical path (nm: thickness × the cosine inside the film). Not the whole rainbow, which is
// what a soap bubble or a foil sticker shows: two neighbours, cyan and violet, and a thread of pale gold between them —
// the cool half of the palette, against the ember of the border.
vec3 bfFilmCol(float opd){
  float h = opd / 170.0;
  vec3 c = mix(vec3(0.66, 0.54, 1.0), vec3(0.42, 0.86, 1.0), 0.5 + 0.5 * cos(6.2831853 * h));
  float g = 0.5 + 0.5 * cos(6.2831853 * (h * 0.5 + 0.21));
  return mix(c, vec3(1.0, 0.82, 0.52), g * g * g * 0.7);
}

void main(){
  vec2 W = vWing;
  float px = max(length(dFdx(vP)), length(dFdy(vP)));            // millimetres per pixel
  vec4 n1 = texture2D(tNoise, vP * 0.047 + W.yx * 0.37 + vLook.z);
  vec4 n2 = texture2D(tNoise, vP * 0.33 + W.xy * 0.21);
  // the margin: the tips of the last row of scales, a twentieth of a millimetre of unevenness and no more
  float fringe = (n2.g - 0.5) * 0.05 * smoothstep(0.12, 0.03, px);
  float inside = smoothstep(-0.7 * px, 0.7 * px, vEdge.x + fringe);
  if (inside < 0.004) discard;
  vec2 auv = (vP * ${Z(T.px)} + ${ht}) / ${Z(T.size)};
  vec4 vf = texture2D(tVein, auv);
  // Single scales. Two distances: from lod inward a scale is two or three pixels and shows only as grain (no two
  // the same value); from fine inward it is many pixels, and then it has its own relief and every contour of the
  // pigment is made of whole scales. (Whole scales at three pixels each would only look like a staircase.)
  vec4 sc = vec4(1.0, 0.5, 0.5, 1.0);
  float lod = 1.0, fine = 0.0;
  vec4 band;
#if !defined(LOD) && PASS != 3 && PASS != 4
  lod = smoothstep(0.03, 0.1, px);
  fine = 1.0 - smoothstep(0.011, 0.028, px);
#endif
  vec4 pg = bfPigmentBand(vP, vEdge, W.y, vf, px, -0.08 * fine, band);
#if !defined(LOD) && PASS != 3 && PASS != 4
  if (lod < 1.0 && pg.y > 0.002) {
    sc = bfScale(vP, vLook.z + W.y * 3.0 + W.x);
    if (fine > 0.0) pg = bfPigmentBand(vP, vEdge, W.y, vf, px, (sc.y - 0.5) * 0.11 * fine, band);
  }
#endif

#if PASS == 3
  float op = max(max(pg.x * 0.92, pg.y * 0.95), 0.1 + 0.05 * n2.g);
  op = mix(op, 0.62, pg.z);
  gl_FragColor = vec4(op * inside);
#elif PASS == 4
  // What is behind the wing, as far out of focus as the lens has it. (The lens's own depth of field cannot do this: to
  // it the wing is one sharp surface.) Drawn before the wing itself; where the room behind is in focus it does nothing.
  vec2 uv = gl_FragCoord.xy / uBfRes;
  float d = textureLod(tBfScene, uv, 0.0).a;
  float coc = clamp((d - uBfLens.x) / max(d, 1e-4) * uBfLens.y, 0.0, 1.0) * uBfLens.z;
  float k = smoothstep(0.5, 2.5, coc);
  vec3 rd = normalize(vWorld - cameraPosition);
  vec3 Nw = normalize(cross(vTx, vTy));
  // (the breath of colour the film lends to what is seen through it is added by the wing itself, pass 0: it does not
  // need the lens to be open)
  float cover = k * clamp(uBfPre * 6.0, 0.0, 1.0);
  if (cover < 0.01) discard;
  // blown glass bends what it shows: by its own curve, by its grain, and most where it rises to a vein
  uv += (Nw.xy * 0.009 + (n1.rg - 0.5) * 0.006) * (0.3 + 0.7 * (1.0 - abs(dot(Nw, rd))));
  uv -= clamp(vec2(dFdx(vf.g), dFdy(vf.g)) * 0.34 / max(px * px, 0.0009), -9.0, 9.0) / uBfRes * (1.0 - pg.x);
  // (a disc of taps, like the lens's own; each tap already as soft as the gaps between them — and where the room behind
  // is in focus anyway, one tap: there is only the colour to add)
  float lodS = max(log2(max(coc, 1.0)) - 1.6, 0.0);
  float rot = ign(gl_FragCoord.xy) * 6.2831853;
  vec3 acc; float tot = 0.6;
  if (uBfPre > 0.999) {
    acc = textureLod(tBfScene, uv, lodS).rgb * 0.6;
    if (k > 0.01) {
      for (int i = 0; i < 6; i++) {
        float a = rot + float(i) * 2.39996323;
        float rr = sqrt((float(i) + 0.6) / 6.0) * coc;
        acc += min(textureLod(tBfScene, uv + vec2(cos(a), sin(a)) * rr / uBfRes, lodS).rgb, vec3(30.0)); tot += 1.0;
      }
    }
  } else {
    // (uBfPre < 1: fewer taps, the outer ones leaving first, and each of those that stay wider and softer for it — for
    // the moment the lens is so close that the wings are most of the frame and four of them lie over one another)
    float taps = 6.0 * uBfPre;
    lodS += 1.9 * (1.0 - uBfPre);
    acc = textureLod(tBfScene, uv, lodS).rgb * 0.6;
    for (int i = 0; i < 6; i++) {
      float wt = clamp(taps - float(i), 0.0, 1.0);
      if (wt <= 0.0 || k <= 0.01) break;
      float a = rot + float(i) * 2.39996323;
      float rr = sqrt((float(i) + 0.6) / max(taps, 1.0)) * coc;
      acc += min(textureLod(tBfScene, uv + vec2(cos(a), sin(a)) * rr / uBfRes, lodS).rgb, vec3(30.0)) * wt; tot += wt;
    }
  }
  gl_FragColor = vec4(acc / tot, cover * inside);
#else
  vec3 V = normalize(cameraPosition - vWorld);
  vec3 N0 = normalize(cross(vTx, vTy));
  float face = dot(N0, V) < 0.0 ? -1.0 : 1.0;
  vec3 Nf = N0 * face;
  float ndv0 = abs(dot(N0, V));
  float species = vLook.x;
  float backlit = max(dot(-V, BF_SUN_DIR), 0.0);
  vec3 sun = BF_SUN_COL * vSun;
  float ndl = dot(Nf, BF_SUN_DIR);
  float seed = vLook.z;
#if PASS == 1
  float mute = 1.0;
#else
  // (the far pair, seen through the near pair: held back, so that the picture is one wing and its echo, not two outlines)
  float mute = 1.0 - 0.5 * vFar;
#endif

  // ---- the membrane's own relief: wrinkles fanned out from the hinge, a rise to every vein, fine grain
  float th = atan(vP.y, vP.x + 3.0), rr = length(vP + vec2(3.0, 0.0));
  float wr = texture2D(tNoise, vec2(th * 2.7 + seed, rr * 0.011)).g;
  vec2 bump = (n1.rg - 0.5) * 0.1 + (n2.ra - 0.5) * 0.04 + vec2(-sin(th), cos(th)) * (wr - 0.5) * 0.16;
#ifndef LOD
  {
    // (the slope of the vein field, per millimetre, from its slope per pixel)
    vec2 dx = dFdx(vP), dy = dFdy(vP);
    float det = dx.x * dy.y - dx.y * dy.x;
    vec2 gs = vec2(dFdx(vf.g), dFdy(vf.g));
    if (abs(det) > 1e-9) bump -= clamp(vec2(dy.y * gs.x - dx.y * gs.y, dx.x * gs.y - dy.x * gs.x) / det, -1.2, 1.2) * 0.09;
  }
#endif
  vec3 Nm = normalize(Nf + (vTx * bump.x + vTy * bump.y) * face);
  float NdV = abs(dot(Nm, V));

  // ---- membrane. Two separate things: what it takes away from what is behind it (next to nothing: 2 % face-on, a
  // sixth edge-on), and what it adds — the room mirrored in a film that colours the mirror image, never the glass.
  // (A glasswing's membrane is the least reflective thing in nature: 1 % face-on, and little until it is well turned.
  // Window glass gives back 8 %, and a wing that did would be a grey sheet in front of anything dark.)
  float graze = pow(1.0 - NdV, 3.0);
  float F = 0.011 + 0.33 * pow(1.0 - NdV, 4.5);
  vec3 R = reflect(-V, Nm);
  vec3 env = bfEnv(vWorld, R, 0.2);
  // (its colours run in bands round each cell, and slide across it as the wing turns: the colour goes with the angle too)
  vec3 film = bfFilmCol(bfFilm(vP, vf.g, wr, n1.r, seed) * sqrt(1.0 - (1.0 - NdV * NdV) / 2.25));
  // (full colour when half turned; edge-on the film is a silver sheen with a quarter of it — foil is what full colour
  // at a grazing angle looks like)
  vec3 tint = mix(vec3(1.0), film * 1.3, 0.85 * mix(0.25, 1.0, smoothstep(0.05, 0.36, NdV)));
  vec3 mem = env * F * tint;
  vec3 H = normalize(BF_SUN_DIR + V);
  float nh = abs(dot(Nm, H));
  float sideL = smoothstep(-0.05, 0.05, ndl);
  // the key light in the film: a hot core, a bloom of the film's colour round it, a wide faint wash beyond that
  mem += sun * (exp(-(1.0 - nh) * 3000.0) * 3.0 + (exp(-(1.0 - nh) * 260.0) * 0.3 + exp(-(1.0 - nh) * 26.0) * 0.025) * tint) * (0.03 + 0.75 * graze) * sideL;
  // lit from behind, the little the membrane holds — its own grain — glows
  float fwd = pow(backlit, 5.0);
  mem += sun * fwd * (0.7 + 0.6 * max(-ndl, 0.0)) * (0.005 + 0.014 * n1.g * n2.g);
  mem *= 1.0 - 0.8 * vFar;
  float aMem = 0.02 + 0.15 * graze;
#ifdef BF_SCENE
  {
    // …and what blown glass does to what is seen through it: it lends it a breath of its own colour. Never a shade:
    // the colour is given at the brightness of what is behind (glass that darkens what it shows is tinted plastic).
    // Most when the film is half turned from the eye; face-on a whisper; edge-on next to none (full colour at a
    // grazing angle is what foil looks like). What is behind is
    // multiplied by (1 + ta (thr - 1)): the part of that below 1 is taken as coverage, the part above it is added.
    vec3 thr = film / dot(film, vec3(0.25, 0.62, 0.13));
    float mn = min(thr.r, min(thr.g, thr.b));
    // (and less on a small animal: there the bands have run together, and a wing of one colour is a tinted wing)
    float ta = (0.17 + 0.36 * smoothstep(1.0, 0.62, NdV) * smoothstep(0.14, 0.5, NdV)) * (0.25 + 0.75 * smoothstep(0.02, 0.3, NdV)) * (1.0 - 0.8 * vFar) * (0.55 + 0.45 * smoothstep(0.4, 0.12, px));
    // (but not where it is its own body that is behind this part of the wing: the picture of the scene has no insect
    // in it, and the body is black. A wing in front of the body is the only kind this is drawn for — one behind it
    // fails the depth test — so it is enough to ask how near the line of sight passes to the body's axis.)
    vec3 bA = vBodyO.xyz - vBodyF * (11.6 * vBodyO.w) - vWorld, bB = vBodyF * (16.4 * vBodyO.w);
    bA -= V * dot(V, bA); bB -= V * dot(V, bB);
    float clearOf = smoothstep(1.1, 2.1, length(bA + bB * clamp(-dot(bA, bB) / max(dot(bB, bB), 1e-12), 0.0, 1.0)) / vBodyO.w);
    mem += min(textureLod(tBfScene, gl_FragCoord.xy / uBfRes, 0.0).rgb, vec3(8.0)) * ta * (thr - mn) * clearOf;
    aMem += ta * (1.0 - mn) * clearOf;
  }
#endif

  vec3 col = mem; float alpha = aMem;
  // ---- pigment (most of a glasswing's wing has none: only where there is a vein or a scale is any of this worked out)
  if (species > 0.5 || pg.x + pg.y > 0.004) {
  // (scales are translucent: besides the light on their far face, they are tinted by whatever is bright behind them
  // along the line of sight — the picture of the scene if the world gave one, else what the rig says is out there)
#ifdef BF_SCENE
  vec3 behind = min(textureLod(tBfScene, gl_FragCoord.xy / uBfRes, 3.5).rgb, vec3(6.0));
#else
  vec3 behind = bfEnv(vWorld, -V, 0.7);
#endif
  // both faces are lit; whatever is behind comes through coloured
  vec3 ambF = bfAmb(vWorld, Nf), ambB = bfAmb(vWorld, -Nf);
  vec3 front = ambF + sun * max(ndl, 0.0) * 0.5;
  vec3 back = ambB * 0.55 + behind * 0.9 + sun * (max(-ndl, 0.0) * 0.3 + fwd * 0.35);

  // veins: glossy tubes. The highlight of a tube is a line across the light — where the vein runs square to the
  // half-vector — so it lies along a length of the vein as a soft warm sheen, and travels along it as the wing turns
  float vd = (vf.r - 0.5) * ${Z(2*ct)};
  float round_ = clamp(vd / 0.05 + 0.4, 0.0, 1.0);
  vec2 td = bfVeinDir(vf);
  // (no vein is quite straight: it wavers with the film it stands on)
  vec3 Tv = normalize(vTx * td.x + vTy * td.y + Nf * (0.16 * sin(vP.x * 0.37 + vP.y * 0.29 + seed * 5.0) + (wr - 0.5) * 0.1));
  // (a tube stands proud of both faces of the film: with the light behind the wing it is the tube's rim that catches
  // it, along the same line — so the light is taken as its mirror image in the wing)
  vec3 Hf = normalize(BF_SUN_DIR - 2.0 * min(ndl, 0.0) * Nf + V);
  float tH = dot(Tv, Hf);
  vec3 veinC = vec3(0.011, 0.009, 0.008) * front * (0.5 + 0.7 * round_) + vec3(0.09, 0.035, 0.012) * back * 0.02;
  // (a third of what it was, a wider lobe, and none at all once a vein is thinner than a pixel: a white dash across a
  // small wing reads as a scratch)
  veinC += env * 0.06 * round_ + sun * exp(-tH * tH * 240.0) * (0.6 + 0.4 * sideL) * 0.085 * smoothstep(0.3, 0.1, px);

  // border scales
  float shade = 1.0 + fine * (-0.5 + 0.62 * sc.x + 0.4 * smoothstep(0.16, 0.0, sc.w) * step(0.01, sc.x));
  // (never the same from one scale to the next; and velvet is never one value even where no scale can be told)
  float vary = mix(sc.y, 0.5, lod), vary2 = mix(sc.z, 0.5, lod);
  float grain = 0.8 + 0.4 * n2.b;
  float white = pg.z;
  // (edge-on, the band is a dark line: light does not come through a scale along its length)
  float eK = band.x * smoothstep(0.03, 0.26, ndv0);
  float heat = band.y;
  vec3 emberT = mix(vec3(1.0, 0.5, 0.07), vec3(0.6, 0.035, 0.012), heat);
  // (lit from the front it is a deep burnt orange, not paint: it is the light THROUGH it that makes it an ember)
  vec3 emberA = mix(vec3(0.25, 0.075, 0.01), vec3(0.1, 0.009, 0.006), heat);
  vec3 scAlb = mix(vec3(0.0095, 0.0075, 0.0075) * (0.6 + 0.8 * vary2), emberA * (0.75 + 0.5 * vary), eK) * grain;
  vec3 scTrans = mix(vec3(0.01, 0.004, 0.003), emberT * (0.72 + 0.56 * vary), eK);
  // white scales: warm pearl, one hue, a little uneven; with the light behind them they glow like milk glass
  scAlb = mix(scAlb, vec3(0.66, 0.64, 0.585) * (0.88 + 0.24 * vary2) * (0.9 + 0.2 * n2.b), white);
  scTrans = mix(scTrans, vec3(1.0, 0.94, 0.82), white);
  vec3 scC = scAlb * front * shade + scTrans * back * mix(0.68, 0.86, white) * (0.6 + 0.4 * shade);
  // (the ember keeps its colour however hard it is lit: it deepens, it does not bleach to peach)
  scC /= 1.0 + 0.7 * max(scC.r - 0.7, 0.0) * eK;
  if (pg.y > 0.004) {
    float blackK = (1.0 - white) * (1.0 - eK);
    float fall0 = 1.0 - ndv0;
    // velvet: the black shows its pile where light rakes across it
    scC += vec3(0.02, 0.018, 0.018) * blackK * fall0 * fall0 * smoothstep(0.0, 0.2, ndv0) * (ambF + ambB + sun * 0.3);
    // …and a structural sheen, the one cold note on the animal: blue-violet, in the key's highlight and faintly in
    // whatever the wing mirrors. Pearl on the white.
    float nhf = abs(dot(Nm, Hf));
    scC += mix(vec3(0.045, 0.07, 0.19), vec3(0.2, 0.24, 0.3), white) * (1.0 - eK) * grain * (sun * pow(nhf, 26.0) * 0.22 + env * 0.1);
    // sparks: every scale lies a little differently, and the few that face the light just so flash. Copper-gold on
    // the ember, where almost all of them are; a rare cold one on the black; white on the white.
    // (taken a scale at a time up close, a pixel at a time from far off: the border glints at any size)
    float cs = max(0.17, 1.6 * px);
    vec2 cq = vP / cs;
    vec2 ci = floor(cq);
    vec2 hs = hash22(ci + seed * 17.0 + W * 7.0);
    vec3 Ns = normalize(Nf + (vTx * (hs.x - 0.5) + vTy * (hs.y - 0.5)) * 1.3);
    float spot = smoothstep(0.36, 0.08, length(fract(cq) - 0.5)) * step(0.7, hash12(ci * 1.37 + 3.1));
    vec3 sparkC = mix(mix(vec3(0.3, 0.42, 1.0), vec3(1.0, 0.62, 0.2), eK), vec3(1.0, 0.96, 0.88), white);
    float tight = mix(1100.0, 170.0, smoothstep(0.1, 0.4, px));
    scC += sparkC * spot * (eK + 0.6 * white + 0.1 * blackK) * (sun * pow(abs(dot(Ns, Hf)), tight) * 4.0 + (ambF + ambB) * pow(abs(dot(Ns, V)), 2600.0) * 1.2);
  }
  float aSc = mix(0.97, 0.86, white) * mute;

  if (species < 0.5) {
    col = mix(col, scC * aSc, pg.y); alpha = mix(alpha, aSc, pg.y);
    col = mix(col, veinC * 0.97 * mute, pg.x); alpha = mix(alpha, 0.97 * mute, pg.x);
  } else {
    // the others in the garden: the same wing, fully scaled. 1: an orange longwing, black veins and tips. 2: a white.
    float tipD = smoothstep(0.62, 0.86, vP.x / mix(29.5, 20.0, W.y) + 0.1 * (n1.g - 0.5));
    vec3 alb, tr;
    if (species < 1.5) {
      float dark = max(max(pg.x, pg.y), tipD * (1.0 - W.y));
      alb = mix(vec3(0.62, 0.19, 0.02), vec3(0.02, 0.012, 0.008), dark); tr = mix(vec3(1.0, 0.4, 0.06), vec3(0.2, 0.08, 0.03), dark);
      alb = mix(alb, vec3(0.7, 0.6, 0.4), pg.z * 0.8);
    } else {
      float dark = max(pg.x * 0.3, max(pg.y * 0.25, tipD * (1.0 - W.y) * 0.8));
      alb = mix(vec3(0.66, 0.64, 0.54), vec3(0.05, 0.045, 0.04), dark); tr = vec3(0.85, 0.8, 0.62);
    }
    col = alb * front * (0.85 + 0.3 * n2.g) + tr * alb * back * 1.6; alpha = 1.0;
  }
  }
#if PASS != 1
  if (species < 0.5) {
    // (a wing seen exactly edge-on is a hairline, and a faint one)
    float thin = 0.2 + 0.8 * smoothstep(0.0, 0.14, ndv0);
    col *= thin; alpha *= thin;
  }
#endif

#if PASS == 1
  if (alpha * inside < 0.5) discard;
  gl_FragColor = bfFinish(max(col / max(alpha, 0.5), 0.0), 1.0, vWorld);
#elif PASS == 2
  if (species > 0.5 || alpha > 0.5) discard;
  gl_FragColor = vec4(bfFinish(max(col, 0.0), 1.0, vWorld).rgb * inside, alpha * inside);
#else
  gl_FragColor = bfFinish(max(col, 0.0) * inside, alpha * inside, vWorld);
#endif
#endif
}`,yt=new WeakMap;function bt(e){let t=yt.get(e);return t||yt.set(e,t={vertexShader:gt(e),fragmentShader:vt(e)}),t}var xt={common:``,vertex:``,fragment:``};function St({pass:t=0,lod:n=!1,scene:r=!1,light:i=xt,uniforms:a={}}){let o={PASS:t};r&&(o.BF_SCENE=1),n&&(o.LOD=1);let s={blending:5,blendEquation:100,blendSrc:201,blendDst:205},c=t===0?{transparent:!0,depthWrite:!0,...s}:t===2?{transparent:!0,depthWrite:!1,...s,blendSrcAlpha:200,blendDstAlpha:201}:t===3?{depthTest:!1,depthWrite:!1}:t===4?{transparent:!0,depthWrite:!1,...s,blendSrc:204,blendSrcAlpha:200,blendDstAlpha:201}:{};return new e({...bt(i),defines:o,uniforms:{...i.uniforms||{},...a},side:2,...c})}function Ct(e,t){let n=e*e,r=new Float32Array(n),i=t*2654435761>>>0;for(let e=0;e<n;e++){i=i+1831565813>>>0;let t=i;t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),r[e]=((t^t>>>14)>>>0)/4294967296}return r}function wt(e,t,n,r){let i=Math.floor(n),a=Math.floor(r),o=n-i,s=r-a,c=o*o*o*(o*(o*6-15)+10),l=s*s*s*(s*(s*6-15)+10),u=(i%t+t)%t,d=(a%t+t)%t,f=(u+1)%t,p=(d+1)%t,m=e[d*t+u],h=e[d*t+f],g=e[p*t+u],_=e[p*t+f];return m+(h-m)*c+(g-m)*l+(m-h-g+_)*c*l}function Tt(e=256){let t=new Uint8Array(e*e*4),n=(e,t,n)=>Array.from({length:n},(n,r)=>({p:e<<r,lat:Ct(e<<r,t+r*17)})),r=n(4,11,4),i=n(16,53,4),o=Ct(e,97),s=Ct(16,131),c=Ct(16,173),d=(e,t,n)=>{let r=0,i=.5,a=0;for(let o of e)r+=i*wt(o.lat,o.p,t*o.p,n*o.p),a+=i,i*=.5;return r/a};for(let n=0;n<e;n++)for(let a=0;a<e;a++){let l=(a+.5)/e,u=(n+.5)/e,f=(n*e+a)*4;t[f]=Math.max(0,Math.min(255,(d(r,l,u)-.5)*1.9*255+127.5)),t[f+1]=Math.max(0,Math.min(255,(d(i,l,u)-.5)*1.9*255+127.5)),t[f+2]=o[n*e+a]*255;let p=l*16,m=u*16,h=Math.floor(p),g=Math.floor(m),_=9;for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let n=((h+t)%16+16)%16,r=((g+e)%16+16)%16,i=h+t+s[r*16+n]-p,a=g+e+c[r*16+n]-m;_=Math.min(_,i*i+a*a)}t[f+3]=Math.min(255,Math.sqrt(_)*255)}let f=new u(t,e,e,m,y);return f.wrapS=f.wrapT=h,f.minFilter=l,f.magFilter=a,f.generateMipmaps=!0,f.needsUpdate=!0,f}var Et=e=>`vec3(${e.map(e=>e.toFixed(3)).join(`, `)})`,Dt=e=>`
${Ee}
attribute float aRad;      // half-width of the part at this vertex (mm)
uniform vec2 uBfRes;       // size of the target being drawn into (px); (0, 0) = not known, draw things as thin as they are
varying vec3 vObj;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec4 vPart;
varying vec4 vLook;
varying float vSun;
varying vec3 vSunB;
varying vec2 vThin;        // half-width as drawn, half-width as it is (px); (0, 0) = not a hair
${v}
${e.common}
${e.vertex}
void main(){
  mat4 m = bfModel();
  vec3 p = bfBody();
  vObj = p; vPart = aPart; vLook = BF_LOOK;
  vec4 wp = m * vec4(p, 1.0);
  vThin = vec2(0.0);
  bool hair = aPart.x > 5.5;
#ifdef BF_LIMBS
  const float LEAST = 0.8;
#else
  const float LEAST = 0.52;
#endif
  if (hair && aRad > 0.0 && uBfRes.y > 1.0) {
    // an antenna, a leg, a claw: hair-fine, but never thinner than a pixel (it would break up into dashes)
    float pxPerMm = projectionMatrix[1][1] * 0.5 * uBfRes.y / max((projectionMatrix * viewMatrix * wp).w, 1e-4) * length(m[0].xyz);
    float is = aRad * pxPerMm;
    float thin = LEAST / max(is, 1e-3);
    if (thin > 1.0) wp = m * vec4(p + normal * aRad * (thin - 1.0), 1.0);
    vThin = vec2(max(is, LEAST), is);
  }
  vWorld = wp.xyz;
  vNormal = normalize(mat3(m) * normal);
  vSun = bfSunVisV(wp.xyz);
  vSunB = BF_SUN_DIR * mat3(m);                  // the key light as the body sees it (not normalised)
  gl_Position = projectionMatrix * viewMatrix * wp;
#ifdef BF_LIMBS
  if (!hair) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
#endif
#ifdef BF_NO_LIMBS
  if (hair) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
#endif
}`,Ot=e=>`
precision highp float;
varying vec3 vObj;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec4 vPart;
varying vec4 vLook;
varying float vSun;
varying vec3 vSunB;
varying vec2 vThin;
uniform sampler2D tNoise;
uniform vec4 uSpots[${B.length}];
${v}
${e.common}
${e.fragment}
#ifdef BF_EYE_MAP
uniform sampler2D tBfEye;      // what the eye has in front of it (any picture a world draws for it; linear HDR)
uniform float uBfEye;          // how much of it the eye holds, 0..1
// The eye as a small dark convex mirror with the whole picture in it, the way a bead of water holds a room: the middle
// of the picture in the middle of the dome, its edges gathered in toward the rim.
vec3 eyeGarden(vec3 n, float lod){
  vec3 r = reflect(vec3(0.0, 0.0, -1.0), normalize(mat3(viewMatrix) * n));
  vec2 uv = vec2(0.5) + r.xy * vec2(-0.42, 0.46);
  vec3 g = textureLod(tBfEye, clamp(uv, 0.01, 0.99), lod).rgb;
  // (a dark mirror keeps the picture and loses the glare: highlights are held back, and what is left is given the
  // contrast and the colour a wet black surface gives a reflection)
  float l = dot(g, vec3(0.3, 0.5, 0.2));
  g = g / (1.0 + 0.3 * l);
  l = dot(g, vec3(0.3, 0.5, 0.2));
  g = max(mix(vec3(l), g, 1.6), 0.0);
  return g * sqrt(g) * (0.7 + 1.5 * smoothstep(0.05, 0.9, l));
}
#endif
// ---- what the body hides from itself (body frame, mm)
// the sky, from its own creases: under the thorax among the hips, the neck, the waist, where a leg leaves the body
float bfBodyAO(vec3 P, vec4 part){
  float id = part.x, ao = 1.0;
  if (id < 0.5) {
    ao *= mix(1.0, 0.5, smoothstep(0.1, -1.5, P.z));
    ao *= 1.0 - 0.45 * exp(-pow((P.y - 3.05) / 0.45, 2.0)) - 0.4 * exp(-pow((P.y + 3.1) / 0.5, 2.0));
  } else if (id < 1.5) {
    ao *= 1.0 - 0.45 * (1.0 - smoothstep(0.0, 0.07, part.y));
  } else if (id < 2.5) {
    ao *= 1.0 - 0.4 * smoothstep(3.75, 3.1, P.y);
  } else if (id > 3.5 && id < 5.5) {
    ao *= 0.72;
  } else if (id > 6.5) {
    ao *= mix(0.5, 1.0, smoothstep(0.02, 0.3, part.y));
  }
  return ao;
}
// the key light, from the three big parts: each is an ellipsoid, and what it hides is soft-edged
float bfOcc(vec3 P, vec3 L, vec3 c, vec3 r){
  vec3 o = (c - P) / r, d = normalize(L / r);
  float t = dot(o, d);
  if (t < 0.0) return 0.0;
  return (1.0 - smoothstep(0.72, 1.15, length(o - d * t))) * smoothstep(0.0, 0.7, t);
}
float bfBodyShadow(vec3 P, vec3 L, float id){
  float s = 0.0;
  if (id > 0.5) s = max(s, bfOcc(P, L, vec3(0.0, -0.1, 0.25), vec3(1.52, 3.2, 1.62)));                // the thorax
  if (id < 0.5 || id > 1.5) s = max(s, bfOcc(P, L, vec3(0.0, -6.0, -0.05), vec3(0.82, 3.3, 0.88)));   // the front of the abdomen
  if (id < 1.5 || id > 3.5) s = max(s, bfOcc(P, L, vec3(0.0, 4.0, 0.18), vec3(1.25, 1.0, 1.05)));     // the head and its eyes
  return 1.0 - 0.92 * s;
}
void main(){
  int part = int(vPart.x + 0.5);
  float u = vPart.y, ang = vPart.z * 6.2831853;
  vec3 P = vObj;
  vec3 N = normalize(vNormal);
  vec3 V = normalize(cameraPosition - vWorld);
  float px = length(fwidth(P)) * 0.7;                       // mm per pixel
  vec4 n1 = texture2D(tNoise, P.xy * 0.19 + P.z * 0.11);
  vec4 n2 = texture2D(tNoise, P.yz * 1.9 + P.x * 1.3);
  float species = vLook.x;
  float white = 0.0;
  if (part == ${L.THORAX} || part == ${L.HEAD}) {
    for (int i = 0; i < ${B.length}; i++) {
      vec4 s = uSpots[i];
      // (a tuft of white scales, not a painted disc: its edge is soft and a little ragged)
      white = max(white, 1.0 - smoothstep(s.w - 0.07 - px, s.w + 0.05 + px, length(vec3(abs(P.x), P.yz) - s.xyz) + (n2.g - 0.5) * 0.09));
    }
  }
  vec3 dark = species > 1.5 ? vec3(0.07, 0.065, 0.06) : vec3(0.0105, 0.0095, 0.0105);
  vec3 pale = vec3(0.62, 0.61, 0.56);
  vec3 alb = dark; float rough = 0.6, fuzz = 0.0, gloss = 0.35;
  vec3 lucent = vec3(0.0);                                   // what comes through it when the light is behind
  bool eye = false;
  if (part == ${L.THORAX}) {
    alb = mix(dark, pale, white); fuzz = 1.0; rough = 0.95; gloss = 0.0;
  } else if (part == ${L.ABDOMEN}) {
    // black above; underneath a soft grey-buff that comes up over the flank with no line between the two; the joints
    // are hairlines a shade darker. Matt: seen from above it stays black whatever the light does.
    float sa = sin(ang);
    float belly = smoothstep(0.0, -0.95, sa);
    float fs = fract(u * ${We.segments.toFixed(1)});
    alb = mix(dark * 1.2, vec3(0.032, 0.03, 0.027) * (0.85 + 0.3 * n2.g), belly * belly);
    alb = mix(alb, vec3(0.085, 0.08, 0.07), 0.45 * smoothstep(0.12, 0.03, abs(sa + 0.45)) * (1.0 - smoothstep(0.55, 0.95, u)));   // a faint paler line low on each flank
    alb *= 1.0 - 0.22 * smoothstep(0.06, 0.0, min(fs, 1.0 - fs)) * smoothstep(0.2, 0.04, px);                        // the joint between two segments
    fuzz = 0.5 * (1.0 - smoothstep(0.0, 0.3, u)) + 0.12; rough = 0.8; gloss = 0.02;
  } else if (part == ${L.HEAD}) {
    alb = mix(dark, pale, white); fuzz = 0.8; rough = 0.9; gloss = 0.0;
  } else if (part == ${L.EYE}) {
    eye = true;
  } else if (part == ${L.PALP}) {
    alb = mix(dark, pale * 0.6, smoothstep(-0.3, -0.85, sin(ang)) * 0.5); fuzz = 0.6; rough = 0.9; gloss = 0.0;
  } else if (part == ${L.TONGUE}) {
    // the tongue: two half-tubes zipped together down the middle (a seam on the outside of the coil), ringed like a hose
    float ring = cos(u * 150.0 * 6.2831853);
    float zip = smoothstep(0.16, 0.02, abs(sin(ang * 0.5 + 0.785)));
    alb = vec3(0.075, 0.034, 0.014) * (0.7 + 0.3 * ring * smoothstep(0.05, 0.012, px)) * (1.0 - 0.7 * zip); rough = 0.2; gloss = 0.9;
    N = normalize(N + normalize(dFdx(P) * dFdx(u) + dFdy(P) * dFdy(u) + 1e-6) * sin(u * 150.0 * 6.2831853) * 0.35 * smoothstep(0.05, 0.012, px));
  } else if (part == ${L.ANTENNA}) {
    float ring = mix(1.0, 0.75 + 0.25 * smoothstep(0.1, 0.3, abs(fract(u * 60.0) - 0.5)), smoothstep(0.03, 0.012, px));
    // the club: pale orange, a little translucent, darker at the very tip
    float club = smoothstep(${($e-.02).toFixed(3)}, ${($e+.08).toFixed(3)}, u);
    vec3 clubC = mix(vec3(0.82, 0.4, 0.07), vec3(0.5, 0.17, 0.03), smoothstep(0.93, 1.0, u));
    // (thinner than a pixel it has no highlight to show: only its own colour)
    alb = mix(vec3(0.012, 0.01, 0.009), clubC, club) * ring; rough = mix(0.35, 0.5, club); gloss = mix(0.25, 0.5, club) * smoothstep(0.09, 0.025, px);
    lucent = clubC * club * 0.7;
  } else {
    // legs: dark, with a line of pale scales down the outside of femur and tibia; spines; a ringed foot
    float outer = smoothstep(0.8, 0.99, sin(ang)) * step(u, 0.72) * step(0.1, u);
    alb = mix(vec3(0.016, 0.013, 0.012), vec3(0.3, 0.29, 0.26), outer * 0.6);
    alb *= 0.8 + 0.4 * n1.g;
    // the joints: a paler collar of membrane at the knee and at the heel
    alb = mix(alb, vec3(0.09, 0.075, 0.06), 0.6 * max(exp(-pow((u - 0.4) / 0.014, 2.0)), exp(-pow((u - 0.72) / 0.012, 2.0))));
    if (u > 0.72) alb *= 0.7 + 0.3 * smoothstep(0.1, 0.3, abs(fract((u - 0.72) / 0.28 * 5.0) - 0.5));
    if (vPart.w < -1.5) { alb = mix(dark * 1.6, pale * 0.7, smoothstep(0.2, 0.8, sin(ang))); fuzz = 0.6; }
    rough = 0.42; gloss = 0.5 * smoothstep(0.16, 0.05, px);
  }
  if (species > 0.5 && species < 1.5 && part == ${L.ABDOMEN}) alb = mix(alb, vec3(0.5, 0.2, 0.03), 0.5);

  vec3 sun = BF_SUN_COL * vSun;
  vec3 col;
  float NdV = max(dot(N, V), 0.0);
  vec3 H = normalize(BF_SUN_DIR + V);
  if (eye) {
    // ---- the compound eye: a dome of hexagonal facets, each the lens of one ommatidium
    vec3 c = vec3(sign(P.x) * ${R[0].toFixed(3)}, ${R[1].toFixed(3)}, ${R[2].toFixed(3)});
    vec3 d = normalize((P - c) / ${Et(z)});
    vec2 e = vec2(d.y, d.z) / (1.0 + abs(d.x));
    const float S = 44.0;
    vec2 h = e * S;
    vec2 r = vec2(1.0, 1.7320508);
    vec2 a = mod(h, r) - r * 0.5, b = mod(h - r * 0.5, r) - r * 0.5;
    vec2 g = dot(a, a) < dot(b, b) ? a : b;                 // where this pixel is within its facet
    vec2 fid = h - g;                                       // which facet
    vec2 ag = abs(g);
    float fd = max(ag.x, ag.x * 0.5 + ag.y * 0.8660254) * 2.0;     // 0 in the middle of the hexagon … 1 on its edge
    float fpx = length(fwidth(h));
    float lodE = smoothstep(0.7, 0.2, fpx);                 // the facets can be told apart
    float big = smoothstep(0.1, 0.025, fpx);                // …and each is many pixels wide (the lens is on the eye)
    float fr = hash12(fid + 7.0);
    vec3 t1 = normalize(cross(N, vec3(0.0, 1.0, 0.0))), t2 = cross(N, t1);
    // each lens is a small dome of its own, flattening toward the seam it shares with its neighbours
    vec3 Ne = normalize(N + (t1 * g.x + t2 * g.y) * mix(0.5, 0.95, big) * lodE);
    float seam = smoothstep(mix(0.74, 0.86, big), 1.0, fd) * lodE;
    // the pseudopupil: the facets that look straight back down the lens swallow its light, and so the dark spot
    // follows the viewer round the eye. Six fainter ones ring it. Its edge is made of whole facets.
    vec3 Nv = mat3(viewMatrix) * N;
    // (from too far off to tell the facets it is a soft round shadow, not a block)
    float pp = smoothstep(mix(0.86, 0.945, lodE), 0.992, NdV + (fr - 0.5) * 0.012 * lodE) * mix(0.75, 1.0, lodE);
    float six = 0.5 + 0.5 * cos(6.0 * atan(Nv.y, Nv.x));
    pp = max(pp, smoothstep(0.035, 0.0, abs(NdV - 0.86)) * smoothstep(0.4, 0.9, six) * 0.5);
    vec3 amb = bfAmb(vWorld, N);
    // dark amber, deeper where the light has to come a long way through it; no two lenses quite the same
    vec3 base = vec3(0.04, 0.016, 0.008) * (0.7 + 0.6 * n1.g) * (0.82 + 0.36 * fr * lodE);
    col = base * (amb + sun * max(dot(N, BF_SUN_DIR), 0.0) * 0.5) * (0.7 + 0.5 * (1.0 - fd * fd) * lodE);
    col += vec3(0.1, 0.035, 0.01) * bfAmb(vWorld, -V) * pow(1.0 - NdV, 2.0) * 0.1;
    col *= (1.0 - 0.9 * pp) * (1.0 - 0.75 * seam);
    // every facet is a lens with the world in it
    vec3 Re = reflect(-V, Ne);
    float Fe = 0.05 + 0.22 * pow(1.0 - NdV, 5.0);
    vec3 envE = bfEnv(vWorld, Re, 0.02);
    // (and the one broad soft light a dark eye is always photographed with, taken as a single pale sheet above and a
    // little to one side of the lens: across the dome it is one soft patch, and in that patch every lens has its own
    // small bright copy of it)
    vec3 Kv = normalize(vec3(-0.45, 0.62, 0.64));
    vec3 Nve = mat3(viewMatrix) * Ne;
    float key = pow(max(dot(Nve, Kv), 0.0), 14.0);
    float glint = pow(max(dot(Nv, Kv), 0.0), 5.0) * pow(max(dot(Nve, Kv), 0.0), 90.0) * 5.0 * lodE;
    // (from too far off to tell the facets apart that patch is one clean catch-light: the point of life in a dark eye.
    // It stays where the light is, so it moves over the eye as the head turns)
    glint += pow(max(dot(Nv, Kv), 0.0), 60.0) * 7.0 * (1.0 - lodE);
    envE += bfEyeKey() * (key + glint);
#ifdef BF_EYE_MAP
    if (uBfEye > 0.001) {
      // the lens is close enough to see what the eye holds. Across the dome, softly, the whole picture as a dark
      // mirror has it; and in every facet the same picture again, small and complete, each from where that facet stands
      vec3 whole = eyeGarden(normalize(mix(N, Ne, 0.3)), 0.0);
      vec3 each = eyeGarden(Ne, 0.5);
      vec3 gdn = mix(whole * 0.8 + each * 0.35, whole * 0.3 + each * 1.0, big) * (0.9 + 0.2 * fr);
      float wg = uBfEye * (1.0 - 0.8 * pp);
      envE = mix(envE, gdn + bfEyeKey() * glint * 0.6, wg);
      Fe = mix(Fe, 0.8 + 0.2 * pow(1.0 - NdV, 3.0), wg);
      col *= 1.0 - 0.55 * wg;                                // (a mirror shows its own colour less)
      col += vec3(0.03, 0.011, 0.003) * (amb + bfEyeKey() * 0.4) * (1.0 - pp) * (0.5 + 0.5 * (1.0 - fd * fd)) * uBfEye;   // amber from inside
    }
#endif
    col += envE * Fe * (1.0 - 0.7 * seam);
    col += sun * (exp(-(1.0 - max(dot(Ne, H), 0.0)) * 900.0) * 14.0 + exp(-(1.0 - max(dot(N, H), 0.0)) * 60.0) * 0.25) * step(0.0, dot(N, BF_SUN_DIR));
  } else {
    float ao = bfBodyAO(P, vPart);
    sun *= bfBodyShadow(P, vSunB, vPart.x);
    // (under the pile the skin is not smooth either: scales, lying back along the body like the fur above them)
    vec4 n3 = texture2D(tNoise, vec2(ang * 1.7, P.y * 0.45) + P.x * 0.07);
    float pile = fuzz * smoothstep(0.12, 0.02, px);
    alb *= 1.0 + pile * (n3.g * 1.1 - 0.55);
    N = normalize(N + (vec3(n3.r, n3.a, n3.g) - 0.5) * 0.7 * pile);
    float ndl = dot(N, BF_SUN_DIR);
    float wrap = mix(max(ndl, 0.0), max((ndl + 0.6) / 1.6, 0.0), fuzz);
    vec3 amb = bfAmb(vWorld, N) * ao;
    col = alb * (amb + sun * wrap * 0.5);
    // velvet: the pile only shows where light rakes across it — a pale edge, lit by whatever is bright beside and behind
    // (it is what draws the body's outline when the body is black and so is what it sits on)
    float rim = pow(1.0 - NdV, 2.6);
    float back = pow(max(dot(-V, BF_SUN_DIR), 0.0), 3.0);
    vec3 beside = bfAmb(vWorld, normalize(N - V * 0.85)) * mix(ao, 1.0, 0.5);
    // (a rim is light from beside that is not also coming from the lens's side: in a room that is bright all round
    // black velvet has no rim, it is black)
    vec3 rimL = max(beside - bfAmb(vWorld, V) * 0.8, 0.0) + beside * 0.2;
    col += fuzz * rim * (alb * 0.9 + vec3(0.05, 0.047, 0.048)) * (rimL * 0.9 + sun * (0.2 + 1.6 * back) * smoothstep(-0.7, 0.2, ndl));
    col += lucent * (bfAmb(vWorld, -N) * 0.5 + sun * (max(-ndl, 0.0) * 0.3 + back * 0.4));
    // chitin
    vec3 Nb = normalize(N + (vec3(n2.r, n2.g, n2.a) - 0.5) * 0.25 * rough);
    vec3 R = reflect(-V, Nb);
    float F = 0.04 + 0.96 * pow(1.0 - max(dot(Nb, V), 0.0), 5.0);
    col += bfEnv(vWorld, R, 0.05 + rough * 0.4) * F * gloss * mix(ao, 1.0, 0.4);
    float a2 = pow(max(rough, 0.12), 4.0);
    float nh = max(dot(Nb, H), 0.0);
    float dd = nh * nh * (a2 - 1.0) + 1.0;
    col += sun * (a2 / (3.14159 * dd * dd)) * max(ndl, 0.0) * 0.06 * gloss;
  }
#ifdef BF_LIMBS
  // a hair: its outline fades over a pixel, and where it is drawn wider than it is, it is as faint as it is thin
  float across = sqrt(max(1.0 - pow(dot(normalize(vNormal), V), 2.0), 0.0));       // 0 on its middle line … 1 on its outline
  float cov = clamp(vThin.x * (1.0 - across) + 0.2, 0.0, 1.0) * clamp(2.0 * vThin.y / max(0.9 * vThin.x, 1e-3), 0.34, 1.0);
  gl_FragColor = bfFinish(max(col, 0.0) * cov, cov, vWorld);
#else
  gl_FragColor = bfFinish(max(col, 0.0), 1.0, vWorld);
#endif
}`,kt=e=>`
attribute vec3 aTip;
attribute vec4 aHair;      // 0 root … 1 tip, ±1 across, random, white
uniform vec2 uBfRes;           // size of the target being drawn into (px)
varying vec4 vHair;
varying vec3 vWorld;
varying vec3 vDir;
varying float vAlpha;
varying float vSun;
${v}
${e.common}
${e.vertex}
void main(){
  vec4 wr = modelMatrix * vec4(position, 1.0);
  vec4 wt = modelMatrix * vec4(position + aTip, 1.0);
  // (a hair is not straight: it lies back a little more toward its tip)
  vec3 wp = mix(wr.xyz, wt.xyz, aHair.x);
  mat4 pv = projectionMatrix * viewMatrix;
  vec4 c0 = pv * wr, c1 = pv * wt, cp = pv * vec4(wp, 1.0);
  vec2 dir = (c1.xy / c1.w - c0.xy / c0.w) * uBfRes;
  dir = normalize(dir + vec2(1e-4, 0.0));
  float mm = length(modelMatrix[0].xyz);                           // metres per millimetre of the model
  float pxPerMm = projectionMatrix[1][1] * 0.5 * uBfRes.y / max(cp.w, 1e-4) * mm;
  float w = 0.0085 * (1.0 - 0.8 * aHair.x) * pxPerMm;              // half-width in pixels: a hair is 17 µm thick at its root
  float use = max(w, 0.7);
  // (thinner than a pixel it is drawn a pixel wide and faint — but never so faint that the coat disappears)
  vAlpha = min(1.0, sqrt(w / use) * 0.75) * smoothstep(5.0, 8.0, pxPerMm);     // (a hair under two pixels long is not fur, only velvet: Glasswing.sort() stops drawing the coat there)
  cp.xy += vec2(-dir.y, dir.x) * aHair.y * use * 2.0 / uBfRes * cp.w;
  vHair = aHair; vWorld = wp; vDir = normalize(wt.xyz - wr.xyz);
  vSun = bfSunVisV(wr.xyz);
  gl_Position = cp;
}`,At=e=>`
precision highp float;
varying vec4 vHair;
varying vec3 vWorld;
varying vec3 vDir;
varying float vAlpha;
varying float vSun;
${v}
${e.common}
${e.fragment}
void main(){
  float a = (1.0 - vHair.y * vHair.y) * vAlpha * (1.0 - 0.5 * vHair.x);
  if (a < 0.01) discard;
  vec3 V = normalize(cameraPosition - vWorld);
  vec3 alb = mix(vec3(0.015, 0.013, 0.014) * (0.4 + 1.2 * vHair.z), vec3(0.62, 0.61, 0.56), vHair.w) * (0.3 + 0.7 * vHair.x);
  // a hair is a cylinder: it is lit across its axis, and scatters forward when the light is behind it
  vec3 T = vDir;
  float sinTL = sqrt(max(1.0 - dot(T, BF_SUN_DIR) * dot(T, BF_SUN_DIR), 0.0));
  float back = pow(max(dot(-V, BF_SUN_DIR), 0.0), 4.0);
  vec3 Nh = normalize(V - T * dot(V, T));
  // (light from the lens's side, and light from the side the hair grows toward: the second is what rims the body)
  vec3 col = alb * (bfAmb(vWorld, Nh) * 0.55 + bfAmb(vWorld, T) * 0.75 + BF_SUN_COL * vSun * sinTL * (0.22 + 2.6 * back) * (0.4 + 0.6 * vHair.x));
  // and whatever is bright behind it comes through the tip
  vec3 tint = mix(vec3(0.2, 0.15, 0.12), vec3(0.85, 0.82, 0.74), vHair.w);
  float through = pow(max(dot(-V, BF_SUN_DIR), 0.0), 2.0);
  col += tint * (bfAmb(vWorld, normalize(T - V)) * 0.2 + BF_SUN_COL * vSun * through * 0.16) * (0.15 + 0.85 * vHair.x * vHair.x);
  gl_FragColor = bfFinish(max(col, 0.0) * a, a, vWorld);
}`,jt=()=>B.map(e=>new g(...e)),Mt=new WeakMap;function Nt(e){let t=Mt.get(e);return t||Mt.set(e,t={body:{vertexShader:Dt(e),fragmentShader:Ot(e)},fur:{vertexShader:kt(e),fragmentShader:At(e)}}),t}function Pt({light:t,eyeMap:n=!1,limbs:r=null,uniforms:i={}}){let a=n?{BF_EYE_MAP:1}:{};return r===`only`?a.BF_LIMBS=1:r===`none`&&(a.BF_NO_LIMBS=1),new e({...Nt(t).body,defines:a,uniforms:{...t.uniforms||{},...i,uSpots:{value:jt()}},...r===`only`?{transparent:!0,blending:5,blendEquation:100,blendSrc:201,blendDst:205}:{}})}function Ft({light:t,uniforms:n={}}){return new e({...Nt(t).fur,uniforms:{...t.uniforms||{},...n},side:2,transparent:!0,depthWrite:!1,blending:5,blendEquation:100,blendSrc:201,blendDst:205})}var It=[[1,0],[1,1],[-1,0],[-1,1]],Lt=new w,Rt=new w,zt=new w,Bt=new w,Vt=class{constructor(e,{light:n,detail:r=`high`,mode:a=`blend`,scene:o=!1,eyeMap:s=!1,fur:c=null,wings:l=null,seed:u=.37,wear:d=.6,species:f=0,order:p=0,sheenOrder:m=p+20,pose:h=null,uniforms:_={}}={}){if(!n)throw Error(`Glasswing: a light rig is required (see light.js: standardLight())`);let v=e.parts(r),y=this.cutout=a===`cutout`,b=r===`low`;this.group=new t,this.group.matrixAutoUpdate=!1,this.pose=h||De(),this.look=new g(f,+!!y,u,d),this.res=new C(1920,1080),this.lens=new g(1,0,0,.075);let x=this.uniforms={tVein:{value:e.atlas.veins},tNoise:{value:e.noise},...Oe(this.pose,this.look),uBfRes:{value:this.res},tBfScene:{value:null},uBfLens:{value:this.lens},uBfPre:{value:1},tBfEye:{value:null},uBfEye:{value:0},..._};this.mats=[];let S=e=>{let t=St({pass:e,lod:b,scene:o&&!y,light:n,uniforms:x});return this.mats.push(t),t},w=(e,t,n)=>{let r=new i(e,t);return r.frustumCulled=!1,r.renderOrder=n,this.group.add(r),r};this.order=p;let ee=y?null:e.split(r);if(this.body=w(y?v.body:ee.trunk,Pt({light:n,eyeMap:s,limbs:y?null:`none`,uniforms:x}),p),this.mats.push(this.body.material),this.limbs=null,y||(this.limbs=w(ee.limbs,Pt({light:n,limbs:`only`,uniforms:x}),p+6),this.mats.push(this.limbs.material)),b&&!l)this.geos=[v.four];else{let t=l||v.wings,n=l?l.map((t,n)=>e.mirror(t,n)):v.left;this.geos=It.map(([e,r])=>e>0?t[r].geometry:n[r])}if(this.pre=null,this.fur=null,this.sheen=null,y){let e=S(1),t=S(2);this.wings=this.geos.map(t=>w(t,e,p+1)),this.sheen=this.geos.map(e=>w(e,t,m))}else{if(o){let e=S(4);this.pre=this.geos.map(t=>w(t,e,p+1))}let e=S(0);this.wings=this.geos.map(t=>w(t,e,p+10))}(c??(!y&&r===`high`))&&(this.fur=w(e.parts(`high`).fur,Ft({light:n,uniforms:x}),p+5),this.mats.push(this.fur.material)),this._d=[0,0,0,0],e.ctx.track(this)}place(e,t,n,r,i=1){Pe(this.group.matrix,e,t,n,r,i),this.group.matrixWorldNeedsUpdate=!0}setSize(e,t){this.res.set(e,t)}sort(e,t=!0){if(this.pre)for(let e of this.pre)e.visible=t;let n=this.group.matrix;if(this.fur&&e.isPerspectiveCamera){let t=n.elements,r=e.matrixWorld.elements,i=Math.hypot(t[12]-r[12],t[13]-r[13],t[14]-r[14]);this.fur.visible=e.projectionMatrix.elements[5]*.5*this.uniforms.uBfRes.value.y*Math.hypot(t[0],t[1],t[2])/Math.max(i,1e-6)>5}if(this.cutout||this.wings.length<4)return;let r=this._d,i=this.pose.wings;for(let t=0;t<4;t++){let[a,o]=It[t];je(a,o,o?i.y:i.x,Lt,Rt,zt,this.pose.shape.y),Bt.copy(Lt).addScaledVector(Rt,o?9:13).applyMatrix4(n),r[t]=Bt.distanceToSquared(e.position)}for(let e=0;e<4;e++){let t=0;for(let n=0;n<4;n++)(r[n]>r[e]||r[n]===r[e]&&n<e)&&t++;this.wings[e].renderOrder=this.order+10+t}}dispose(){for(let e of this.mats)e.dispose();this.mats.length=0}},Ht=new f,Ut=class{constructor(e,n,{light:i,order:a=0}={}){if(!i)throw Error(`Flock: a light rig is required (see light.js: standardLight())`);let c=e.parts(`low`);this.count=n;let l=this.wingGeo=new s;for(let e of Object.keys(c.four.attributes))l.setAttribute(e,c.four.attributes[e]);l.setIndex(c.four.index),this.pose=new Float32Array(n*4),this.looks=new Float32Array(n*4),this.poseAttr=new o(this.pose,4).setUsage(d),this.lookAttr=new o(this.looks,4).setUsage(d),l.setAttribute(`aPose`,this.poseAttr),l.setAttribute(`aLook`,this.lookAttr),this.res=new C(1920,1080);let u={tVein:{value:e.atlas.veins},tNoise:{value:e.noise},uBfRes:{value:this.res}};this.wingMat=St({pass:1,lod:!0,light:i,uniforms:u}),this.wings=new r(l,this.wingMat,n);let f=this.bodyGeo=new s;for(let e of Object.keys(c.body.attributes))f.setAttribute(e,c.body.attributes[e]);f.setIndex(c.body.index),f.setAttribute(`aLook`,this.lookAttr),this.bodyMat=Pt({light:i,uniforms:u}),this.bodies=new r(f,this.bodyMat,n),this.bodies.instanceMatrix=this.wings.instanceMatrix,this.group=new t;for(let e of[this.wings,this.bodies])e.instanceMatrix.setUsage(d),e.frustumCulled=!1,e.renderOrder=a,this.group.add(e);for(let e=0;e<n;e++)this.look(e,0,0,e*.618034%1);e.ctx.track(this)}look(e,t=0,n=0,r=.5,i=.5){this.looks.set([t,n,r,i],e*4),this.lookAttr.needsUpdate=!0}set(e,t,n,r,i,a,o,s,c=0,l=0){this.wings.setMatrixAt(e,Pe(Ht,t,n,r,i,a));let u=this.pose;u[e*4]=o,u[e*4+1]=s,u[e*4+2]=l,u[e*4+3]=c}setSize(e,t){this.res.set(e,t)}commit(){this.wings.instanceMatrix.needsUpdate=!0,this.poseAttr.needsUpdate=!0}dispose(){this.wingGeo.dispose(),this.bodyGeo.dispose(),this.wingMat.dispose(),this.bodyMat.dispose()}},Wt=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},Gt=e=>{let t=Math.sin(e*127.1+311.7)*43758.5453;return t-Math.floor(t)},Kt=.2,qt=1.9,Jt=1.56,Yt=1.53,Xt=-.52,Zt=.55,Qt=.5,$t=e=>(e-=Math.floor(e),e<.44?.5-.5*Math.cos(Math.PI*e/.44):.5+.5*Math.cos(Math.PI*(e-.44)/.56));function en(e,t){let n=Math.floor(e/qt),r=e-n*qt,i=(4+Math.floor(Gt(n)*2.99))*Kt;if(r<i){let e=Math.floor(r/Kt),a=r/Kt-e,o=Math.min(1,Math.min(r/.07,(i-r)/.09)),s=$t(a),c=$t(a-.045);t.fore=Jt-2.08*s*o-1.06*(1-o)*.9,t.hind=1.48-(1.48-Xt*.92)*c*o-1.06*(1-o)*.9,t.flex=.42*(a<.44?Math.sin(Math.PI*a/.44):-.8*Math.sin(Math.PI*(a-.44)/.56))*o,t.twist=-.26*Math.sin((a-.06)*6.2832)*o,t.lift=o*.0045*(s-.5)+.016*Wt(0,i,r),t.pitch=.11*Math.sin((a-.14)*6.2832)*o,t.beating=o,t.index=n*8+e,t.phase=a}else{let n=(r-i)/(qt-i);t.fore=Qt+.05*Math.sin(e*9),t.hind=.44+.05*Math.sin(e*9-.35),t.flex=.06,t.twist=0,t.lift=.016*(1-n*n*(3-2*n)),t.pitch=-.05*Math.sin(n*Math.PI),t.beating=0,t.index=-1,t.phase=0}return t}function tn(e,t,n){let r=.5-.5*Math.cos(e*.74+t*9),i=.5+.5*Math.sin(e*.31+t*4),a=r*r*(.55+.45*i);return n.fore=Yt-.8*a,n.hind=n.fore-.05-.14*a,n}function nn(e,t,n,r){let i=Wt(-.25,.35,Math.sin(e*(1.1+t*.5)+t*40)),a=e*n*6.2832+t*17;return r.fore=.3+i*(.2+.95*Math.sin(a))+(1-i)*.12,r.hind=.25+i*(.15+.85*Math.sin(a-.5))+(1-i)*.1,r.flex=-.05*i*Math.cos(a),r.env=i,r}var rn={fore:0,hind:0,flex:0,twist:0,lift:0,pitch:0,beating:0,index:-1,phase:0},an={fore:0,hind:0};function on(e,t,n=1){let r=en(t,rn),i=.6;e.wings.set(i+(r.fore-i)*n,.54+(r.hind-i+.06)*n,r.twist*n,r.flex*n*Zt),e.limbs.set(1,.12-.4*r.pitch,.22,0),e.twitch.set(0,0,0,0);for(let t of e.feet)t.set(0,0,0);return r}function sn(e,t,n=.37,r=1){tn(t,n,an),e.wings.set(Yt+(an.fore-Yt)*r,1.48+(an.hind-Yt+.05)*r,0,0),e.limbs.set(0,.1,0,.6+.4*Math.sin(t*1.9+n*7));for(let r=0;r<2;r++){let i=t/2.3+r*.41+n,a=i-Math.floor(i),o=Math.exp(-(((a-.3)/.04)**2))*(Gt(Math.floor(i)+r*7)-.3)*.5+.03*Math.sin(t*1.1+r*2);r===0?e.twitch.x=o:e.twitch.y=o}return e}function cn(e,t,n=0){let r=Wt(0,.75,t),i=Wt(.75,1,t),a=(1-i)*r*(1-r)*4;e.shape.set(r,.6*(1-i),0,0);let o=1.5-.5*i*(.5-.5*Math.cos(n*.74));return e.wings.set(o+.02*a*Math.sin(n*23),o-.08+.02*a*Math.sin(n*23+1),0,-.05*(1-r)),e.limbs.set(0,.45*(1-r)+.1,.35*(1-r),.5+.5*Math.sin(n*(2.6-.7*i))*(1-.4*i)),e.twitch.set(.04*Math.sin(n*1.3),.04*Math.sin(n*1.1+2),0,0),e}var ln=new w(0,1,0);function un(e,t,n,r,i,a){i.copy(e).multiplyScalar(Math.cos(t)).addScaledVector(ln,Math.sin(t)),r.crossVectors(e,ln).normalize(),a.crossVectors(r,i),n&&(r.applyAxisAngle(i,n),a.applyAxisAngle(i,n))}var $=new w,dn=1.6,fn=.16,pn=class{constructor(){this.planted=V.map(()=>new w),this.from=V.map(()=>new w),this.t=[1,1,1,1],this.fresh=!0,this.inv=new f}reset(){this.fresh=!0}tap(e){this.fresh||this.t[e]<1||this.t[e^1]<1||this.t[e^2]<1||(this.t[e]=0,this.from[e].copy(this.planted[e]))}update(e,t,n,r=1){this.inv.copy(t).invert();for(let i=0;i<4;i++){let a=V[i];(this.fresh||n<=0)&&(this.planted[i].set(a[0],a[1],a[2]).applyMatrix4(t),this.t[i]=1),$.copy(this.planted[i]).applyMatrix4(this.inv);let o=0;if(this.t[i]<1){this.t[i]=Math.min(1,this.t[i]+n/fn);let e=this.t[i]*this.t[i]*(3-2*this.t[i]);$.copy(this.from[i]).applyMatrix4(this.inv),$.set($.x+(a[0]-$.x)*e,$.y+(a[1]-$.y)*e,$.z+(a[2]-$.z)*e),o=Math.sin(Math.PI*this.t[i])*1.1,this.t[i]>=1&&this.planted[i].set(a[0],a[1],a[2]).applyMatrix4(t)}else n>0&&Math.hypot($.x-a[0],$.y-a[1])>dn*r&&this.t[i^1]>=1&&this.t[i^2]>=1&&(this.t[i]=0,this.from[i].copy(this.planted[i]));e.feet[i].set($.x-a[0],$.y-a[1],o)}return this.fresh=!1,e}},mn=`
attribute vec2 aWing;
attribute vec2 aUv;
attribute vec4 aKind;
attribute vec3 aAlt;
attribute vec4 aPart;
attribute float aRand;
uniform vec4 uPose;
uniform vec4 uShape;
uniform vec4 uLimbs;
uniform vec4 uTwitch;
uniform vec3 uFeet[4];
${F}
vec3 bfPoint(){
  if (aWing.x == 0.0) return bfBodyLocal(position, aAlt, vec3(0.0), aPart, uLimbs, uTwitch, uFeet);
  return bfWingBody(bfWingLocal(position.xy, aWing, uPose, uShape), aWing, uPose, uShape);
}
`,hn=class{constructor(){this.pos=[],this.wing=[],this.uv=[],this.kind=[],this.alt=[],this.part=[],this.rand=[]}wingPoint(e,t,n,r,i,a){let o=fe[r];this.pos.push(e,t,0),this.alt.push(e,t,0),this.wing.push(n,r),this.uv.push((e-o[0])/(o[2]-o[0]),(t-o[1])/(o[3]-o[1])),this.kind.push(+(i===0),+(i===1),+(i===2),0),this.part.push(-1,0,0,-1),this.rand.push(a)}bodyPoint(e,t,n,r,i,a,o){this.pos.push(e[0],e[1],e[2]),this.alt.push(t[0],t[1],t[2]),this.wing.push(0,0),this.uv.push(r,i),this.kind.push(0,0,0,1),this.part.push(n,r,i,a),this.rand.push(o)}geometry(){let e=new _;return e.setAttribute(`position`,new n(this.pos,3)),e.setAttribute(`aWing`,new n(this.wing,2)),e.setAttribute(`aUv`,new n(this.uv,2)),e.setAttribute(`aKind`,new n(this.kind,4)),e.setAttribute(`aAlt`,new n(this.alt,3)),e.setAttribute(`aPart`,new n(this.part,4)),e.setAttribute(`aRand`,new n(this.rand,1)),e}},gn=[[L.THORAX,U,5],[L.ABDOMEN,W,6],[L.HEAD,G,2]];async function _n(e,{rnd:t,share:r={},cells:i=null,pause:a=null}={}){let o={veins:.34,border:.3,membrane:.2,body:.16,...r},s=o.veins+o.border+o.membrane+o.body,c=new hn,l=[],u=[j(0,96),j(1,96)],d=[j(0,256),j(1,256)],f=[M(0),M(1)],p=()=>t()<.57?0:1,m=f.map(e=>{let t=0;return e.map(e=>t+=Math.hypot(e.b[0]-e.a[0],e.b[1]-e.a[1]))}),h={};for(let n=0;n<e;n++){let e=t()*s,r=t()<.5?1:-1;if(e<o.veins)for(let e=0;e<8;e++){let n=p(),i=m[n],a=t()*i[i.length-1],o=0;for(;i[o]<a;)o++;let s=f[n][o],d=t(),g=s.a[0]+(s.b[0]-s.a[0])*d,_=s.a[1]+(s.b[1]-s.a[1])*d;if(ve(n,g,_,u[n],f[n],h).inside>.05||e===7){c.wingPoint(g,_,r,n,0,t()),l.push(-1);break}}else if(e<o.veins+o.border){let e=p(),n=d[e],i=Math.floor(t()*n.length),a=n[i],o=n[(i+1)%n.length],s=t(),u=a[0]+(o[0]-a[0])*s,f=a[1]+(o[1]-a[1])*s,m=o[0]-a[0],h=o[1]-a[1],g=Math.hypot(m,h)||1,_=k(e,u,f)[0]*t()**1.5*.95;c.wingPoint(u+h/g*_,f-m/g*_,r,e,1,t()),l.push(-1)}else if(e<o.veins+o.border+o.membrane)for(let e=0;e<30;e++){let n=p(),a=fe[n],o=a[0]+(a[2]-a[0])*t(),s=a[1]+(a[3]-a[1])*t();if(ve(n,o,s,u[n],f[n],h),h.membrane>.6||e===29){c.wingPoint(o,s,r,n,2,t()),l.push(i?i[n].at(o,s):-1);break}}else{let e=t(),n=t(),r=n*Math.PI*2;if(e<.62){let e=t()*13,i=gn[0];for(let t of gn){if(e<t[2]){i=t;break}e-=t[2]}let a=t(),o=i[1](a),s=[Math.cos(r)*o.rx,o.y,o.z+Math.sin(r)*o.rz];c.bodyPoint(s,s,i[0],a,n,-1,t())}else if(e<.8){let e=t()<.5?1:-1,i=t(),a=J(e)(i),o=Y(i),s=[a[0]+Math.cos(r)*o,a[1],a[2]+Math.sin(r)*o];c.bodyPoint(s,s,L.ANTENNA,i,n,e>0?10:11,t())}else if(e<.86){let e=t()<.5?1:-1,i=t(),a=qe(e)(i),o=K(i),s=[a[0]+Math.cos(r)*o,a[1],a[2]+Math.sin(r)*o];c.bodyPoint(s,s,L.PALP,i,n,-1,t())}else{let e=t()<.5?1:-1,i=t()<.5?0:1,a=t(),o=Xe(i,e)(a),s=Xe(i,e,!0)(a),l=Ye(a)[0],u=[Math.cos(r)*l,Math.sin(r)*l*.5,Math.sin(r)*l];c.bodyPoint([o[0]+u[0],o[1]+u[1],o[2]+u[2]],[s[0]+u[0],s[1]+u[1],s[2]+u[2]],L.LEG,a,n,i*2+(e>0?0:1),t())}l.push(-1)}a&&n%2e3==1999&&await a()}let g=c.geometry();return g.setAttribute(`aCell`,new n(l,1)),g}var vn={high:{spokes:128,body:1,fur:!0},mid:{spokes:64,body:0,fur:!1},low:{spokes:28,body:0,fur:!1}};async function yn(e,{detail:t=[`high`],noise:n=null,seed:r=31}={}){let i=t=>e.track(t),a={},o={ctx:e,noise:n||i(Tt(256)),atlas:null,buildWings(t={},n=r){let a=[Be(!1,{...t,rnd:e.rng(n)}),Be(!0,{...t,rnd:e.rng(n+1)})];for(let e of a)i(e.geometry);return a},mirror:(e,t)=>i(Ve(e.geometry,t)),parts(t=`high`){if(a[t])return a[t];let n=vn[t];if(!n)throw Error(`butterfly kit: unknown detail '${t}' (high | mid | low)`);let c=t===`high`?s:o.buildWings({spokes:n.spokes}),l=a.mid||a.low,u=n.body===0&&l?l.body:i(at(n.body)),d=n.fur?i(st(e.rng(r+2))):null;return a[t]={wings:c,left:c.map((e,t)=>o.mirror(e,t)),four:i(He(c)),body:u,fur:d}},split(e=`high`){let t=o.parts(e);return t.split||(t.split=ot(t.body),i(t.split.trunk),i(t.split.limbs)),t.split},glasswing:e=>new Vt(o,e),flock:(e,t)=>new Ut(o,e,t),compile:(t,n)=>e.renderer.compileAsync(t,n)},s=o.buildWings({spokes:128});await e.yield(),o.atlas=i(mt(e.renderer,s,(e,t)=>St({pass:3,uniforms:{tVein:{value:t},tNoise:{value:o.noise}}}))),await e.yield();for(let n of t){if(n===`high`){let t=a.high={wings:s,left:s.map((e,t)=>o.mirror(e,t)),four:i(He(s)),body:null,fur:null};await e.yield(),t.body=i(at(1)),await e.yield(),t.fur=i(st(e.rng(r+2)))}else o.parts(n);await e.yield()}return o}export{Le as A,fe as B,W as C,G as D,rt as E,F,M as G,k as H,je as I,he as J,ye as K,Ae as L,Pe as M,De as N,U as O,Oe as P,Te as R,B as S,Y as T,se as U,de as V,ve as W,$e as _,Zt as a,V as b,tn as c,on as d,sn as f,ut as g,_t as h,Kt as i,Ie as j,Re as k,nn as l,Tt as m,mn as n,pn as o,en as p,j as q,_n as r,cn as s,yn as t,un as u,R as v,J as w,L as x,z as y,A as z};