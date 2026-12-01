import{c as e,d as t,st as n}from"./index-BKHgp9l7.js";import{v as r}from"./butterfly-BiMebKa3.js";var i=1.15,a=.14,o=2.95,s=3.72,c=2.24,l=2.81,u=i*2,d=new n(-.6,.4,-.69).normalize(),f=new n(1,.66,.36),p=Math.hypot(.77,i),m=.77/p,h=i/p,g=[[-1,0,0,i],[1,0,0,i],[0,0,-1,14],[-m,h,0,h*s],[m,h,0,h*s],[0,-1,0,0],[0,0,1,4]],_=[{id:0,name:`left`,origin:new n(-1.15,a,1),u:new n(0,0,-1),v:new n(0,1,0),n:new n(1,0,0),w:15,h:l},{id:1,name:`right`,origin:new n(i,a,1),u:new n(0,0,-1),v:new n(0,1,0),n:new n(-1,0,0),w:15,h:l},{id:2,name:`end`,origin:new n(-1.15,a,-14),u:new n(1,0,0),v:new n(0,1,0),n:new n(0,0,1),w:u,h:l}],v=e=>{let t=Number(e).toFixed(6);return t.includes(`.`)?t:`${t}.0`},ee=`
#ifndef CV_LAYOUT
#define CV_LAYOUT
#define HW ${v(i)}
#define Y0 ${v(a)}
#define EAVE ${v(o)}
#define RIDGE ${v(s)}
#define ZB ${v(1)}
#define ZE ${v(-14)}
#define BAY ${v(1)}
#define TRANSOM ${v(c)}
#define WALL_LEN ${v(15)}
#define WALL_H ${v(l)}
#define END_W ${v(u)}
const vec3 SUN_DIR = vec3(${v(d.x)}, ${v(d.y)}, ${v(d.z)});
const vec3 SUN_COL = vec3(${v(f.x)}, ${v(f.y)}, ${v(f.z)}) * ${v(16)};
const vec4 HULL[7] = vec4[7](
${g.map(e=>`  vec4(${e.map(v).join(`, `)})`).join(`,
`)}
);

// Distance along (o + d t) at which a ray that starts inside the corridor leaves it; idx = the plane it leaves through.
// n = how many planes to consider (5 = glass only, 7 = with floor and back wall).
float hullExit(vec3 o, vec3 d, int n, out int idx){
  float tmin = 1e9; idx = -1;
  for (int i = 0; i < 7; i++) {
    if (i >= n) break;
    float dn = dot(HULL[i].xyz, d);
    if (dn > 1e-6) {
      float t = (HULL[i].w - dot(HULL[i].xyz, o)) / dn;
      if (t < tmin) { tmin = t; idx = i; }
    }
  }
  return tmin;
}

// Fraction of the camera→P segment that lies BEHIND the glass (0 = on the pane, →1 = infinitely far behind it).
// This single number is what the frosted blur and the camera defocus of everything seen through glass are built on.
float paneQ(vec3 cam, vec3 P){
  vec3 d = P - cam;
  float tmin = 1.0;
  for (int i = 0; i < 5; i++) {
    float dn = dot(HULL[i].xyz, d);
    if (dn > 1e-6) tmin = min(tmin, (HULL[i].w - dot(HULL[i].xyz, cam)) / dn);
  }
  return clamp(1.0 - tmin, 0.0, 1.0);
}

// wall coordinates in metres for a point on wall idx (0 left, 1 right, 2 end)
vec2 wallST(int idx, vec3 P){
  return idx == 2 ? vec2(P.x + HW, P.y - Y0) : vec2(ZB - P.z, P.y - Y0);
}
vec2 wallSize(int idx){ return idx == 2 ? vec2(END_W, WALL_H) : vec2(WALL_LEN, WALL_H); }

// Analytic steel: 1 = open glass, 0 = behind a bar. soft = edge softness in metres. Planes 0..4.
float frameOpen(int idx, vec3 P, float soft){
  float m = 1.0;
  if (idx <= 1) {
    float s = ZB - P.z;
    float ds = abs(fract(s / BAY + 0.5) - 0.5) * BAY;
    m *= smoothstep(0.026 - soft, 0.026 + soft, ds);
    m *= smoothstep(0.022 - soft, 0.022 + soft, abs(P.y - TRANSOM));
    m *= smoothstep(Y0 - soft, Y0 + soft, P.y);
  } else if (idx == 2) {
    m *= smoothstep(0.05 - soft, 0.05 + soft, HW - abs(P.x));
    m *= smoothstep(Y0 - soft, Y0 + soft, P.y);
    m *= smoothstep(0.03 - soft, 0.03 + soft, abs(P.y - EAVE));
  } else {
    float s = ZB - P.z;
    float ds = abs(fract(s / BAY + 0.5) - 0.5) * BAY;
    m *= smoothstep(0.022 - soft, 0.022 + soft, ds);
    m *= smoothstep(0.03 - soft, 0.03 + soft, abs(abs(P.x) - 0.58));
    m *= smoothstep(0.04 - soft, 0.04 + soft, abs(P.x));
  }
  return m;
}
#endif
`;function te(e,t,n=5){let r=1/0,i=-1;for(let a=0;a<n;a++){let n=g[a],o=n[0]*t.x+n[1]*t.y+n[2]*t.z;if(o>1e-6){let t=(n[3]-(n[0]*e.x+n[1]*e.y+n[2]*e.z))/o;t<r&&(r=t,i=a)}}return{t:r,idx:i}}function ne(e,t,n){return e===2?n.set(t.x+i,t.y-a):n.set(1-t.z,t.y-a),n}var y=1.06,b=.001*y,x=4*b,S=new n(i,1.1,-2.6),C=e=>[S.x+d.x*e,S.y+d.y*e,S.z+d.z*e],w={wall:0,s:8.632,t:1.272,head:[-.77,.64]},T={wall:0,s:8.60212,t:1.30016+.005,head:[.77,-.64]},E=(e,t,r,i)=>new n().copy(_[e].origin).addScaledVector(_[e].u,t).addScaledVector(_[e].v,r).addScaledVector(_[e].n,i),D=[{from:0,to:.084,pos:new n(-i+.048+x,1.432,-.996),n:new n(1,0,0),head:new n(0,1,.1).normalize()},{from:.478,to:.548,pos:E(0,w.s,w.t,x),n:new n(1,0,0),head:new n(0,w.head[1],-w.head[0]).normalize()},{from:.89,to:2,pos:E(2,2.08,.07,x),n:new n(0,0,1),head:new n(.08,1,0).normalize()}];function O(e,t,n,r,i){let a=D[e];i.copy(a.n),r.copy(a.head).addScaledVector(i,-a.head.dot(i)).normalize().applyAxisAngle(i,t),n.crossVectors(r,i)}var k=.02;function A(e){let n=1;for(let r of D)n=Math.min(n,1-t(r.from-k,r.from,e)*(1-t(r.to,r.to+k,e)));return n}function j(e){let t=0,n=9;return D.forEach((r,i)=>{let a=e<r.from?r.from-e:e>r.to?e-r.to:0;a<n&&(n=a,t=i)}),t}var M=e=>e.isVector3?e.toArray():e,N=[[0,M(D[0].pos),1],[.084,M(D[0].pos),1],[.104,[-.9,1.5,-1.32]],[.128,[-.34,1.6,-2.2]],[.152,[.2,1.5,-2.95]],[.174,[.6,1.36,-3.06]],[.192,C(.38)],[.214,C(.26)],[.24,C(.16)],[.264,[.94,1.27,-3.4]],[.29,[.5,1.42,-4.15]],[.32,[-.5,1.5,-4.95]],[.352,[-.98,1.43,-5.6]],[.386,[-1.01,1.37,-6.4]],[.42,[-.99,1.47,-7.05]],[.452,[-1.02,1.42,-7.46]],[.478,M(D[1].pos),1],[.548,M(D[1].pos),1],[.57,[-1,1.42,-7.86]],[.604,[-.55,1.44,-8.5]],[.66,[.34,1.22,-9.7]],[.71,[.86,1.22,-10.4]],[.758,[.9,1.42,-11]],[.8,[.66,1.5,-11.8]],[.84,[.62,.95,-12.9]],[.866,[.84,.5,-13.6]],[.89,M(D[2].pos),1],[1,M(D[2].pos),1]],P=N.length,F=N.map(e=>e[0]);function re(e,t){if(N[e][2])return 0;let n=Math.max(0,e-1),r=Math.min(P-1,e+1);return(N[r][1][t]-N[n][1][t])/(F[r]-F[n])}function I(t,n){t=e(t,0,1);let r=0;for(;r<P-2&&t>F[r+1];)r++;let i=F[r+1]-F[r],a=e((t-F[r])/i,0,1),o=a*a,s=o*a;for(let e=0;e<3;e++){let t=N[r][1][e],c=N[r+1][1][e];n.setComponent(e,(2*s-3*o+1)*t+(s-2*o+a)*re(r,e)*i+(-2*s+3*o)*c+(s-o)*re(r+1,e)*i)}return n}var L=D[0].pos,R=D[1].pos,z=D[2].pos,B=(e,t,n,r)=>[e.x+t,e.y+n,e.z+r],V=new n;{let e=new n,t=new n,i=new n;O(2,0,e,t,i),V.copy(z).addScaledVector(e,r[0]*b).addScaledVector(t,r[1]*b).addScaledVector(i,r[2]*b)}var ie=new n().addScaledVector(_[w.wall].u,(T.s-w.s)*.5).addScaledVector(_[w.wall].v,(T.t-w.t)*.5),H=new n,U=(e,t,n,r)=>(I(e,H),[e,[H.x+t[0],H.y+t[1],H.z+t[2]],[H.x+n[0],H.y+n[1],H.z+n[2]],r]),W=[S.x+d.x*.74-.02,S.y+d.y*.74+.03,S.z+d.z*.74+.2],G=[S.x-.07,S.y+.05,S.z-.06],K=[[0,B(L,.04,0,.28),B(L,.031,.001,0),12],[.07,B(L,.056,.004,.27),B(L,.03,.002,0),12],U(.104,[.08,.02,.4],[.02,0,-.1],30),U(.128,[-.1,.03,.74],[.04,-.03,-.2],34),U(.152,[-.28,.05,.46],[.06,-.02,-.08],33),U(.174,[-.36,.09,.08],[.08,-.03,0],32),[.192,W,G,30],[.24,[W[0]+.02,W[1],W[2]+.04],G,30],U(.264,[-.3,.14,.34],[0,0,-.04],32),U(.29,[.1,.04,.38],[-.05,0,-.08],33),U(.32,[.24,.02,.2],[-.05,-.01,-.05],32),U(.352,[.19,.015,.13],[-.035,-.005,-.03],31),U(.386,[.19,.015,.13],[-.035,-.005,-.03],31),U(.42,[.2,0,.14],[-.035,0,-.03],30),U(.452,[.22,.015,.15],[-.04,0,-.03],29),[.484,B(R,.19,-.004,.058),B(R,0,.014,.016),25],[.544,B(R,.18,.006,.04),B(R,0,.014,.016),24.5],U(.57,[.3,.03,.22],[-.04,0,-.04],30),U(.604,[.24,.04,.34],[-.04,-.01,-.05],32),U(.632,[.02,.07,.4],[0,-.01,-.06],33),U(.66,[-.2,.05,.27],[.03,-.01,-.04],32),U(.71,[-.21,.035,.22],[.04,-.01,-.03],31),U(.758,[-.22,.015,.19],[.04,0,-.03],31),U(.8,[-.17,.02,.27],[.02,-.01,-.05],32),U(.84,[-.08,.07,.34],[0,-.02,-.06],34),U(.866,[.02,.08,.36],[-.01,0,-.08],36),[.9,B(z,.2,.035,.34),B(z,-.07,.06,0),36],[.94,B(z,.16,.025,.25),B(z,-.045,.03,0),32],[.966,B(z,.14,.06,.2),B(V,-.02,.012,0),28],[.984,B(V,.11,.03,.1),B(V,0,.003,0),14],[1,B(V,.04,.004,.01),B(V,0,1e-4,-5e-5),2.05]];function q(e,t){if(t<=e[0][0])return e[0][1];for(let n=1;n<e.length;n++)if(t<=e[n][0]){let r=(t-e[n-1][0])/(e[n][0]-e[n-1][0]);return e[n-1][1]+(e[n][1]-e[n-1][1])*r*r*(3-2*r)}return e[e.length-1][1]}var ae=[[0,1.7],[.075,1.7],[.094,0],[.18,0],[.192,1.2],[.24,1.2],[.258,0],[.57,0],[.6,1.1],[.77,1.2],[.81,0],[.885,0],[.9,1],[.945,1.1],[.962,1.6],[.985,3],[1,8]],oe=[[0,14],[.09,12],[.13,8],[.44,8],[.48,12],[.545,12],[.58,8],[.95,8],[.975,16],[1,26]],se=[[0,.84],[.08,.84],[.13,.88],[.19,1],[.24,1.02],[.28,.86],[.4,.82],[.48,.8],[.55,.8],[.62,.9],[.75,1],[.875,.84],[1,.8]],ce=[[0,.5],[.17,.5],[.195,.2],[.242,.2],[.27,.5],[1,.5]],le=[[0,.05],[.12,.04],[.19,-.05],[.235,-.07],[.28,.05],[.44,.08],[.55,.08],[.62,0],[.75,-.12],[.875,.04],[1,.08]],ue=[[0,.012],[.96,.012],[.99,.004],[1,.004]],de=[[0,0],[.46,0],[.484,9],[.544,9],[.565,0],[.955,0],[1,90]],J=K.length,Y=K.map(e=>e[0]);function X(e,t,n){let r=Math.max(0,e-1),i=Math.min(J-1,e+2),a=Y[e+1]-Y[e],o=n(e),s=n(e+1),c=(s-n(r))/(Y[e+1]-Y[r])*a,l=(n(i)-o)/(Y[i]-Y[e])*a,u=t*t,d=u*t;return(2*d-3*u+1)*o+(d-2*u+t)*c+(-2*d+3*u)*s+(d-u)*l}var Z=new n,Q=new n,$=new n;function fe(n,r,i){r=e(r,0,1);let a=0;for(;a<J-2&&r>Y[a+1];)a++;let o=e((r-Y[a])/(Y[a+1]-Y[a]),0,1);for(let e=0;e<3;e++)Z.setComponent(e,X(a,o,t=>K[t][1][e])),Q.setComponent(e,X(a,o,t=>K[t][2][e]));let s=o*o*(3-2*o),c=K[a][3]+(K[a+1][3]-K[a][3])*s,l=e((1.25-i)/.7,0,1);if(l>0){let e=A(r),n=j(r);I(r,$).addScaledVector(D[n].n,.013*(1-e));let i=n===1?1-e:0;$.addScaledVector(ie,i);let a=(.7+.22*i)*(1-t(.95,.965,r));Q.lerp($,a*l);let o=(.55+(n===0?.5:.15)*(1-e)+.95*i)*(1-t(.972,1,r));c=2*Math.atan(Math.tan(c*Math.PI/360)*(1+o*l))*180/Math.PI}n.position.copy(Z),n.up.set(0,1,0),n.lookAt(Q);let u=q(ue,r);(Math.abs(n.fov-c)>1e-4||n.near!==u)&&(n.fov=c,n.near=u,n.updateProjectionMatrix()),n.updateMatrixWorld(!0),n.matrixWorldInverse.copy(n.matrixWorld).invert()}export{te as A,i as C,_ as D,c as E,ne as M,l as O,g as S,d as T,I as _,oe as a,o as b,q as c,b as d,T as f,A as g,x as h,ce as i,ee as j,a as k,fe as l,y as m,ae as n,se as o,D as p,de as r,le as s,V as t,w as u,j as v,s as w,u as x,O as y};