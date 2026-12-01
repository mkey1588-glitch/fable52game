import{$ as e,B as t,E as n,G as r,H as i,J as a,L as o,N as s,O as c,P as l,Q as u,S as d,T as f,U as p,V as m,Y as h,Z as g,a as _,c as v,ct as y,d as b,et as x,h as S,i as C,it as w,k as T,l as E,m as D,o as O,ot as k,q as A,r as ee,st as j,t as M,v as te,x as ne,y as re}from"./index-BKHgp9l7.js";import{B as ie,G as ae,H as oe,K as se,L as ce,M as le,N as ue,P as de,S as fe,T as pe,U as me,V as he,W as ge,_ as _e,d as ve,f as ye,n as be,q as xe,r as Se,w as Ce,x as we,z as N}from"./butterfly-BiMebKa3.js";var P={FERN:0,FOOD:1,EYE:2,PANE:3,COLD:4},Te=new j(.13,.155,-.98).normalize(),Ee=.027,F=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},De=F,Oe=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*r*(r*(r*6-15)+10)},ke=(e,t,n,r,i)=>F(t,n,e)*(1-F(r,i,e)),Ae=e=>{let t=new re(e);return[t.r,t.g,t.b]},I=Ae(`#fff0dc`),L=[[`#1f8a4c`,`#9fdc6a`,`#f6d67a`],[`#1f8a4c`,`#9fdc6a`,`#f6d67a`],[`#1f8a4c`,`#9fdc6a`,`#f6d67a`],[`#1f8a4c`,`#9fdc6a`,`#f6d67a`],[`#e9a22c`,`#ffd25e`,`#fff0bd`],[`#4a2cf0`,`#8f6bff`,`#efe4ff`],[`#1c7a44`,`#7fcf63`,`#e6dc7c`],[`#ffe2a0`,`#fff6e2`,`#cfe6ff`],[`#a8480f`,`#f0a22a`,`#ffe9a8`],[`#dfeaff`,`#f4f8ff`,`#ffffff`],[`#f1e6d4`,`#c79a62`,`#7d6044`],[`#5a3a1c`,`#b98a44`,`#ecd9a6`],[`#6f9a90`,`#b9d6cc`,`#f2f6ee`],[`#cfe8e2`,`#f6fbf6`,`#ffffff`],[`#5d7480`,`#a9bcc4`,`#e8eef0`],[`#2c8f4c`,`#a8dc6c`,`#f6d67a`],[`#0d2a5c`,`#3566b4`,`#9cc0ff`],[`#9db9ff`,`#dbe7ff`,`#f6f9ff`],[`#a9c6ff`,`#eaf1ff`,`#ffffff`],[`#3566b4`,`#bcd2ff`,`#ffffff`],[`#ffd9a0`,`#f1ecd9`,`#b9cdfa`],[`#e9c47a`,`#b9d68e`,`#8fb4e8`],[`#ffe2a0`,`#e2f0a6`,`#fff6de`]],R={DUST:20,WEB:21,PLUME:22,UV:P.FOOD*4+1,MOON:P.COLD*4+1,ROAD:P.COLD*4+2,NEAR:P.COLD*4+3},je=L.length;function Me(){let e=[];for(let t of L)for(let n of t)e.push(new j(...Ae(n)));return e}[L[0][1],L[4][1],L[8][1],L[12][1],L[17][1]].map(e=>new j(...Ae(e)));var z=(e,t,n)=>new j(e,t,n),Ne=(e,n=z(0,1,0))=>{let r=e.clone().normalize(),i=new j().crossVectors(n,r).normalize(),a=new j().crossVectors(r,i);return{r:i,u:a,n:r,m:new t().set(i.x,a.x,r.x,i.y,a.y,r.y,i.z,a.z,r.z)}},Pe=Math.tan(34*Math.PI/360),Fe=Math.atan((1-.84)*Pe),Ie=e=>Math.atan((1-2*e)*Pe)-Fe,B={o:z(-132,4,-118),f:z(-1,0,0),pitch:Fe,moonDist:400,moonElev:Ie(.36),moonRadius:.09*Pe*400*Math.cos(Ie(.36)),water:-5,heroRange:22,heroElev:Ie(.632)},Le=Ne(B.f.clone().negate()),Re=(e,t,n,r=new j)=>r.copy(B.o).addScaledVector(Le.r,e).addScaledVector(Le.u,t).addScaledVector(Le.n,n),ze=z(0,Math.tan(B.moonElev)*B.moonDist,-B.moonDist),Be=Re(0,Math.sin(B.heroElev)*B.heroRange,-Math.cos(B.heroElev)*B.heroRange),Ve=Re(0,-Math.tan(B.pitch)*100,-100),He=Re(ze.x,ze.y,ze.z),Ue=[.795,.15],V=[{name:`fern`,c:z(-6.6,-.6,-27),...Ne(z(.5,.08,1)),loose:[1.35,7],sway:[.06,.55,-2.2,.5]},{name:`food`,c:z(6.4,.9,-58),...Ne(z(-.3,.5,.82)),loose:[1.4,8],sway:[.012,.4,-6,.3]},{name:`eye`,c:z(-21,9.5,-97),...Ne(z(17,-3,13)),loose:[1.25,12],sway:[0,0,0,0]},{name:`pane`,c:z(10,3.2,-128),...Ne(z(0,0,1)),loose:[1,5],sway:[0,0,0,0]},{name:`cold`,c:B.o.clone(),...Le,loose:[1,26],sway:[0,0,0,0]}],We={w:38,h:24},Ge=4.3,Ke=(e,t,n,r,i=new j)=>{let a=V[e];return i.copy(a.c).addScaledVector(a.r,t).addScaledVector(a.u,n).addScaledVector(a.n,r)},qe=4*Ee,H=[{from:.356,to:.43,station:P.FOOD,at:[.62,.34,.308],head:[-.84,-.5,.12]},{from:.668,to:.75,station:P.PANE,at:[-1.4,.4,qe],head:[.1,1,0]}];for(let e of H){let t=V[e.station];e.pos=Ke(e.station,...e.at),e.n=t.n.clone(),e.head=z(0,0,0).addScaledVector(t.r,e.head[0]).addScaledVector(t.u,e.head[1]).addScaledVector(t.n,e.head[2]).normalize()}var Je=.022;function Ye(e){let t=1;for(let n of H)t=Math.min(t,1-F(n.from-Je,n.from,e)*(1-F(n.to,n.to+Je,e)));return t}function Xe(e){return e<.55?0:1}var Ze=H[0].pos,Qe=H[1].pos,$e=[[0,0,0,0,1],[.05,.25,.12,-1.3],[.1,.6,.5,-7],[.16,-.6,.9,-19.5],[.21,.6,1.3,-31],[.27,3.6,1.7,-44],[.32,6,2.6,-53.2],[.345,Ze.x+.1,Ze.y+.55,Ze.z+1.1],[.358,Ze.x,Ze.y,Ze.z,1],[.43,Ze.x,Ze.y,Ze.z,1],[.455,Ze.x-.8,Ze.y+1.5,Ze.z-2.2],[.5,-1.5,5.4,-76],[.545,-4.2,6.6,-90],[.59,-.5,5.6,-106],[.635,6.2,4.2,-119.5],[.658,Qe.x+.3,Qe.y+.1,Qe.z+1.6],[.67,Qe.x,Qe.y,Qe.z,1],[.75,Qe.x,Qe.y,Qe.z,1],[.775,Qe.x-2.5,Qe.y+.5,Qe.z+2.6],[.83,-22,4.6,-121],[.91,-86,3.4,-118.4],[1,Be.x,Be.y,Be.z]];function et(e,t){let n=e.length,r=e.map(e=>e[0]),i=e.map(e=>!!e[t+1]),a=(t,a)=>{if(i[t])return 0;let o=Math.max(0,t-1),s=Math.min(n-1,t+1);return(e[s][a+1]-e[o][a+1])/(r[s]-r[o])},o=e.map((e,n)=>Array.from({length:t},(e,t)=>a(n,t)));return(i,a)=>{i=Math.min(r[n-1],Math.max(r[0],i));let s=0;for(;s<n-2&&i>r[s+1];)s++;let c=r[s+1]-r[s],l=(i-r[s])/c,u=l*l,d=u*l,f=2*d-3*u+1,p=d-2*u+l,m=-2*d+3*u,h=d-u;for(let n=0;n<t;n++)a[n]=f*e[s][n+1]+p*c*o[s][n]+m*e[s+1][n+1]+h*c*o[s+1][n];return a}}var tt=et($e,3),nt=[0,0,0];function rt(e,t){return tt(e,nt),t.set(nt[0],nt[1],nt[2])}function it(e,t={}){return t.loosen=F(.012,.15,e)*1.25,t.mosaic=1-F(.2,.3,e),t.field=F(.03,.13,e),t.cond=t.cond||[0,0,0,0,0],t.cond[P.FERN]=ke(e,.045,.15,.27,.37),t.cond[P.FOOD]=ke(e,.17,.29,.47,.57),t.cond[P.EYE]=ke(e,.405,.49,.585,.67),t.cond[P.PANE]=ke(e,.5,.62,.83,.93),t.cond[P.COLD]=F(.69,.885,e),t.plume=ke(e,.06,.13,.35,.45),t.uv=ke(e,.285,.35,.47,.53),t.touch=[ke(e,.352,.362,.425,.437),ke(e,.664,.674,.745,.757)],t.shade=ke(e,.3,.35,.435,.47),t.mate=ke(e,.56,.65,.81,.9),t.moon=.26+.74*(.45*F(.75,.9,e)+.55*Oe(.8,1,e)),t.fin=F(.82,.975,e),t.wink=e,t.rim=F(.765,.86,e)*(1-.45*F(.95,1,e)),t}function at(e){let t=[512,768,1024][e],n=t/1024,r=[64,128,104,96,120].map(e=>Math.round(e*n)),i=r.reduce((e,t)=>e+t,0),a=Math.round(48*n),o=Math.round(160*n),s=t-i-a-o,c=[],l=0;for(let e of r)c.push(l),l+=e;return{W:t,H:t,band:r,start:c,Hf:i,Hp:a,Hd:o,Hw:s,N:t*t}}async function ot(e,t=48,n=11){let r=e.rng(n),i=[];for(let e=0;e<3;e++){let e=[];for(let t=0;t<10;t++){let n=0,i=0,a=0;for(;n===0&&i===0&&a===0;){let e=t<5?1:t<8?2:3;n=r.int(-e,e),i=r.int(-e,e),a=r.int(-e,e)}let o=Math.hypot(n,i,a);e.push({kx:n,ky:i,kz:a,a:1/o**1.7,ph:r()*Math.PI*2})}i.push(e)}let a=t,s=new Float32Array(a*a*a*3),c=Math.PI*2,l=new Float32Array(9),u=0,d=0,f=performance.now();for(let t=0;t<a;t++){performance.now()-f>5&&(await e.yield(),f=performance.now());for(let e=0;e<a;e++)for(let n=0;n<a;n++){l.fill(0);let r=n/a,o=e/a,f=t/a;for(let e=0;e<3;e++){let t=i[e];for(let n=0;n<10;n++){let i=t[n],a=i.a*Math.cos(c*(i.kx*r+i.ky*o+i.kz*f)+i.ph);l[e*3]+=a*i.kx,l[e*3+1]+=a*i.ky,l[e*3+2]+=a*i.kz}}let p=l[7]-l[5],m=l[2]-l[6],h=l[3]-l[1];s[d++]=p,s[d++]=m,s[d++]=h,u+=p*p+m*m+h*h}}let p=Math.sqrt(u/(a*a*a));await e.yield();let m=new Uint8Array(a*a*a*4);for(let e=0,t=0;e<s.length;e+=3,t+=4){for(let n=0;n<3;n++){let r=Math.max(-1,Math.min(1,s[e+n]/p/3.2));m[t+n]=Math.round(r*127+128)}m[t+3]=255}let _=new ne(m,a,a,a);return _.format=h,_.type=w,_.minFilter=o,_.magFilter=o,_.wrapS=_.wrapT=_.wrapR=g,_.unpackAlignment=1,_.needsUpdate=!0,e.track(_),_}var st=`
uniform highp sampler3D tFlow;
vec3 flowTex(vec3 p){ return (textureLod(tFlow, p, 0.0).xyz * 255.0 - 128.0) / 127.0 * 3.2; }
`,ct=class{constructor(e){this.n=e,this.data=new Float32Array(e*4),this.i=0,this.sub=0}get left(){return this.n-this.i}share(e){return Math.max(0,Math.min(this.left,Math.floor(this.n*e)))}add(e,t,n,r=1,i=.5,a=.5,o=this.sub){if(this.i>=this.n)return!1;let s=this.i*4,c=this.data;c[s]=e,c[s+1]=t,c[s+2]=n;let l=Math.max(0,Math.min(255,Math.round((Math.log2(Math.max(r,1e-4))+6)/8*255))),u=Math.max(0,Math.min(127,Math.round(i*127))),d=Math.max(0,Math.min(127,Math.round(a*127)));return c[s+3]=o*4194304+d*32768+u*256+l,this.i++,!0}transform({rx:e=0,ry:t=0,rz:n=0,scale:r=1,tx:i=0,ty:a=0,tz:o=0},s=0){let c=this.data,l=Math.cos(e),u=Math.sin(e),d=Math.cos(t),f=Math.sin(t),p=Math.cos(n),m=Math.sin(n);for(let e=s;e<this.i;e++){let t=e*4,n=c[t],s=c[t+1],h=c[t+2],g=s*l-h*u;h=s*u+h*l,s=g,g=n*d+h*f,h=-n*f+h*d,n=g,g=n*p-s*m,s=n*m+s*p,n=g,c[t]=n*r+i,c[t+1]=s*r+a,c[t+2]=h*r+o}}pad(e,t=2.2){for(;this.i<this.n;)this.add(e.gauss()*t,e.gauss()*t,e.gauss()*t,.05,e(),e(),0)}take(e,t=null){let n=Math.min(e.i,this.left),r=this.data,i=e.data;for(let e=0;e<n;e++){let n=(this.i+e)*4;r[n]=i[e*4],r[n+1]=i[e*4+1],r[n+2]=i[e*4+2];let a=i[e*4+3];r[n+3]=t==null?a:a%4194304+t*4194304}this.i+=n}reorder(e,t,n){let r=this.data;for(let i=e;i<this.i;i++){let e=r[i*4+3],a=Math.floor(e/4194304),o=e-a*4194304,s=Math.floor(o/32768),c=o-s*32768,l=Math.max(0,Math.min(127,Math.round(s/127*t*127+n*127)));r[i*4+3]=a*4194304+l*32768+c}}shuffle(e){let t=this.data;for(let n=this.n-1;n>0;n--){let r=Math.floor(e()*(n+1)),i=n*4,a=r*4;for(let e=0;e<4;e++){let n=t[i+e];t[i+e]=t[a+e],t[a+e]=n}}}bounds(){let e=this.data,t=0,n=0,r=0;for(let i=0;i<this.i;i++)t+=e[i*4],n+=e[i*4+1],r+=e[i*4+2];t/=this.i,n/=this.i,r/=this.i;let i=Math.ceil(this.i/7),a=new Float32Array(i);for(let i=0,o=0;i<this.i;i+=7,o++){let s=e[i*4]-t,c=e[i*4+1]-n,l=e[i*4+2]-r;a[o]=s*s+c*c+l*l}a.sort();let o=a[Math.floor(i*.97)];return{cx:t,cy:n,cz:r,r:Math.sqrt(o)}}},U=Math.PI*2,W=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),G=(e,t,n)=>{let r=W((n-e)/(t-e));return r*r*(3-2*r)};function K(e,t=0){let n=Math.floor(e),r=e-n,i=e=>{let n=Math.imul(e+t*7919|0,668265261);return n^=n>>>15,n=Math.imul(n,2246822507),n^=n>>>13,(n>>>0)/4294967296*2-1},a=r*r*(3-2*r);return i(n)*(1-a)+i(n+1)*a}var lt=220;function ut(e,t){let{azim:n,tilt:r,droop:i,len:a,curl:o,width:s,crozier:c,base:l}=e,u=Math.cos(n),d=Math.sin(n),f=new Float32Array(663),p=new Float32Array(663),m=new Float32Array(663),h=new Float32Array(663),g=l[0],_=l[1],v=l[2],y=0;for(let t=0;t<=lt;t++){let s=t/lt,l=G(c?.25:.8,1,s),b=a/lt*(c?1:1-.45*l*l),x;c?(s>.42&&(y+=b/(.105*a*Math.exp(-.14*y))),x=r+i*s+y):x=r+i*s**1.5+o*l*l;let S=e.wander*Math.sin(s*3.1+e.seed)*s,C=Math.sin(x)*Math.cos(n+S),w=Math.cos(x),T=Math.sin(x)*Math.sin(n+S);f[t*3]=g,f[t*3+1]=_,f[t*3+2]=v,p[t*3]=C,p[t*3+1]=w,p[t*3+2]=T;let E=e.roll+e.twist*s,D=-d,O=u,k=w*O-T*0,A=T*D-C*O,ee=C*0-w*D,j=Math.cos(E),M=Math.sin(E),te=D*j+k*M,ne=0*j+A*M,re=O*j+ee*M;k=k*j-D*M,A=A*j-0*M,ee=ee*j-O*M,m[t*3]=te,m[t*3+1]=ne,m[t*3+2]=re,h[t*3]=k,h[t*3+1]=A,h[t*3+2]=ee,g+=C*b,_+=w*b,v+=T*b}let b=c?20:27,x=[],S=0;for(let e=0;e<b;e++)for(let n=-1;n<=1;n+=2){let r=W(.1+.885*((e+(n>0?.45:0))/b)**.94,0,.995),i=s*(Math.min(1,(r/.26)**.75)*(1-Math.max(0,(r-.26)/.76))**.92)*(.9+.2*t())*(c?.5*(1-.8*G(.3,.9,r)):1);if(i<.03)continue;let o=(82-30*r+8*(t()-.5))*(Math.PI/180),l=i**1.55;S+=l,x.push({t:r,side:n,l:i,beta:o,w:l,gap:a*.885*.94*Math.max(.03,(e+.5)/b)**-.06/b,M:W(Math.round(i/.07),3,22),hue:t(),sag:.1+.12*t(),fertile:!c&&r>.28&&t()<.85})}let C=0;for(let e of x)C+=e.w/S,e.cdf=C;return{...e,P:f,T:p,S:m,Nn:h,pinnae:x,area:a*s}}function*dt(e,t){let n=[.1,-2.5,0],r=[{azim:Math.PI*.93,tilt:.22,droop:1.15,len:5.3,curl:1.3,width:1.05,roll:-1.1},{azim:-.2,tilt:.3,droop:1.2,len:4.9,curl:1.6,width:1,roll:1.15},{azim:-Math.PI*.52,tilt:.16,droop:.55,len:4.7,curl:1,width:.92,roll:-.25},{azim:Math.PI*.62,tilt:.95,droop:.9,len:3.3,curl:1.4,width:.8,roll:-.7},{azim:Math.PI*.2,tilt:1.05,droop:.8,len:3.1,curl:1.2,width:.76,roll:.75},{azim:Math.PI*.42,tilt:.1,droop:.12,len:4.3,curl:0,width:.5,crozier:!0,roll:1.3},{azim:Math.PI*.8,tilt:.3,droop:.15,len:3.2,curl:0,width:.42,crozier:!0,roll:-1.25},{azim:-Math.PI*.05,tilt:.34,droop:.2,len:2.5,curl:0,width:.36,crozier:!0,roll:1.1}].map((e,r)=>ut({crozier:!1,wander:.12,twist:(r%2?1:-1)*.35,seed:r*1.9,base:n,...e},t)),i=0;for(let e of r)i+=e.area*(e.crozier?.42:1);let a=0;for(let e of r)a+=e.area*(e.crozier?.42:1)/i,e.cdf=a;let o=[0,0,0],s=(e,t)=>{let n=W(t)*lt,r=Math.min(219,Math.floor(n));return[r,n-r]},c=e.left,l=0;for(let n=0;n<c;n++){++l&1023||(yield);let i=t(),a=0;for(;a<r.length-1&&i>r[a].cdf;)a++;let c=r[a],{P:u,T:d,S:f,Nn:p}=c;if(t()<(c.crozier?.42:.05)){let n=c.crozier?t()**.55:t(),[r,i]=s(c,n),o=r*3,l=u[o]+(u[o+3]-u[o])*i,m=u[o+1]+(u[o+4]-u[o+1])*i,h=u[o+2]+(u[o+5]-u[o+2])*i,g=.024*(1-.75*n)*(c.len/4.5),_=c.crozier?.75:1-G(0,.16,n);if(t()<_*.6){let r=t()*U,i=g+t()*(c.crozier?.075:.05),s=f[o]*Math.cos(r)+p[o]*Math.sin(r),u=f[o+1]*Math.cos(r)+p[o+1]*Math.sin(r),_=f[o+2]*Math.cos(r)+p[o+2]*Math.sin(r);e.add(l+s*i+d[o]*i*.6,m+u*i+d[o+1]*i*.6,h+_*i+d[o+2]*i*.6,.28+.3*t(),.78+.22*t(),W(.05*a+n*.7))}else{let r=t()*U;e.add(l+(f[o]*Math.cos(r)+p[o]*Math.sin(r))*g,m+(f[o+1]*Math.cos(r)+p[o+1]*Math.sin(r))*g,h+(f[o+2]*Math.cos(r)+p[o+2]*Math.sin(r))*g,c.crozier?.4:.9,.3+.2*t(),W(.05*a+n*.7))}continue}i=t();let m=0,h=c.pinnae.length-1;for(;m<h;){let e=m+h>>1;c.pinnae[e].cdf<i?m=e+1:h=e}let g=c.pinnae[m],[_,v]=s(c,g.t),y=_*3,b=u[y]+(u[y+3]-u[y])*v,x=u[y+1]+(u[y+4]-u[y+1])*v,S=u[y+2]+(u[y+5]-u[y+2])*v,C=d[y],w=d[y+1],T=d[y+2],E=f[y]*g.side,D=f[y+1]*g.side,O=f[y+2]*g.side,k=p[y],A=p[y+1],ee=p[y+2],j=Math.cos(g.beta),M=Math.sin(g.beta),te=j*C+M*E,ne=j*w+M*D,re=j*T+M*O,ie=g.l,ae=.24,oe=W(.05*a+.62*g.t),se=(e,t)=>{t[0]=b+ie*(e*te+e*e*ae*C)+ie*e*e*-.02,t[1]=x+ie*(e*ne+e*e*ae*w)-ie*e*e*g.sag,t[2]=S+ie*(e*re+e*e*ae*T)},ce=t();if(ce<.065){let n=t();se(n,o),e.add(o[0]+t.gauss()*.003,o[1]+t.gauss()*.003,o[2]+t.gauss()*.003,.85,.36+.14*t(),W(oe+.2*n));continue}let le=g.M,ue=Math.min(.985,.03+.95*(1-Math.sqrt(1-t()*.97))),de=Math.min(le-1,Math.floor(ue*le)),fe=(de+.5)/le,pe=de+(m&1)&1?1:-1,me=t()<.5?pe:-pe,he=W(fe+(me>0?.25:-.25)/le,.01,.99);se(he,o);let ge=te+2*he*ae*C,_e=ne+2*he*ae*w-2*he*g.sag,ve=re+2*he*ae*T,ye=1/Math.hypot(ge,_e,ve);ge*=ye,_e*=ye,ve*=ye;let be=(A*ve-ee*_e)*me,xe=(ee*ge-k*ve)*me,Se=(k*_e-A*ge)*me;ye=1/Math.hypot(be,xe,Se),be*=ye,xe*=ye,Se*=ye;let Ce=Math.min(.56*g.gap,.34*ie)*(1-he)**.62*(.75+.25*G(0,.12,he))*(.9+.2*K(de*1.7+m*3.1,5)),we=ie/le*.46,N=.5,P=.866,Te=N*ge+P*be,Ee=N*_e+P*xe,F=N*ve+P*Se,De=P*ge-N*be,Oe=P*_e-N*xe,ke=P*ve-N*Se,Ae=e=>Math.sqrt(Math.min(1,e*5))*(1-e)**.55*(1+.16*Math.cos(e*6.5*U))*1.12,I,L,R,je,Me=0,z=.06+.2*g.hue+.12*K(de*.9+m,11)+.16*g.t;if(ce<.17)I=t(),L=t.gauss()*.03,R=.7,je=z+.2;else if(ce<.36){let e=Math.floor(t()*6),n=t();L=(t()<.5?-1:1)*n;let r=n>.55?(t()<.5?.05:-.03)*(n-.55)*2:0;I=W((e+.6)/6.6+n*.11+r,0,1),L*=.96,R=.5,je=z+.14}else if(ce<.47)I=t()**.8,L=t()<.5?-1:1,R=.62,je=z+.1;else if(ce<.54&&g.fertile&&Ce>.05){let e=Math.floor(t()*4),n=t.gauss()*.3,r=t.gauss()*.3;I=W((e+.8)/5+n*we*.42/Ce,0,1),L=(t()<.5?-.5:.5)+r*.42,R=.9,je=.88+.12*t(),Me=-.012}else{if(I=t(),L=t()*2-1,t()>Ae(I)*.8){n--;continue}R=.24+.14*t(),je=z+.08*(t()-.5)}let Ne=we*Ae(I),Pe=-.28*Ne*L*L+Me-.04*Ce*I*I;e.add(o[0]+Ce*I*Te+L*Ne*De+k*Pe,o[1]+Ce*I*Ee+L*Ne*Oe+A*Pe,o[2]+Ce*I*F+L*Ne*ke+ee*Pe,R,W(je),W(oe+.22*he+.06*I))}e.transform({ry:.25,scale:1,ty:.28})}var ft=5,pt=e=>.56*Math.sin(Math.PI*W(e,0,1)**1.35)**.62*(.35+.65*G(0,.3,e))+.03,mt=e=>.36*e*e-.3*e*e*e*e;function*ht(e,t,{R:n=2.6,share:r=.4,seed:i=0,stem:a=7.5,order0:o=0,order1:s=1}){let c=e.i,l=e.share(r),u=e=>o+(s-o)*W(e),d=[0,0,0],f=(e,t,r,a=0)=>{let o=Math.PI/2+e*U/ft+.05*K(e*3.1,i+3),s=pt(t)*n,c=1-.1*G(.5,0,Math.abs(r))*G(.8,1,t),l=t*n*c,u=n*mt(t)-.16*s*r*r+.035*n*Math.sin(r*5.5+t*7+e*1.7+i)*t*t+a,f=Math.cos(o),p=Math.sin(o);return d[0]=f*l-p*r*s,d[1]=p*l+f*r*s,d[2]=u+(e&1?.02:-.02)*n,d},p={margin:Math.floor(l*.09),veins:Math.floor(l*.23),lamina:Math.floor(l*.27),bull:Math.floor(l*.12),runway:Math.floor(l*.09),centre:Math.floor(l*.05),green:Math.floor(l*.145)},m=0;for(let n=0;n<p.margin;n++){++m&1023||(yield);let n=t()*ft|0,r=t()**.6;f(n,r,(t()<.5?-1:1)*(1-.012*t())),e.add(d[0],d[1],d[2],.95*G(.08,.4,r),W(.25+.7*r),u(.15+.6*r),0)}for(let n=0;n<p.veins;n++){++m&1023||(yield);let n=t()*ft|0,r=t()*9|0,i=(r-4)/4.4,a=.04+.95*t(),o=i*(.25+.75*G(0,.55,a));a>.62&&t()<.5&&(o+=(t()<.5?-1:1)*.09*(a-.62)*2.6),Math.abs(o)>.97||(f(n,a,o+t.gauss()*.004),e.add(d[0],d[1],d[2],(r===4?1.1:.8)*(1-.3*a),W(.12+.6*a+.1*t()),u(.1+.6*a),0))}for(let n=0;n<p.lamina;n++){++m&1023||(yield);let n=t()*ft|0,r=t()**.72;f(n,r,t()*2-1),e.add(d[0],d[1],d[2],.3+.24*t(),W(.2+.72*r+.08*(t()-.5)),u(.12+.62*r),0)}let h=.41;for(let n=0;n<p.bull;n++){++m&1023||(yield);let n=t()*ft|0,r=t()*2-1,i=h*(1+.1*Math.cos(r*Math.PI)),a=t()<.3,o=a?i*(1-.012*t()):i*t()**.6;f(n,o,r*.985,.012),e.add(d[0],d[1],d[2],a?1.5:.34+.3*t(),W(o*.92),u(.1+.6*o),1)}for(let n=0;n<p.runway;n++){++m&1023||(yield);let r=t()*ft|0;if(t()<.86){let i=t()*5|0,a=(i-2)*.3,o=h+.56*t();if(o*15-Math.floor(o*15)>.62-.25*o){n--;continue}f(r,o,a*(.25+.75*G(0,.55,o))+t.gauss()*.006,.014),e.add(d[0],d[1],d[2],(i===2?1.6:1.05)*(1-.4*o),W(o*.95),u(.1+.6*o),1)}else{let n=.55+.42*t();f(r,n,(t()*2-1)*.9,.014),e.add(d[0],d[1],d[2],.5+2.2*t()**6,W(n),u(.1+.6*n),1)}}let g=[];for(let e=0;e<34;e++)g.push({az:e/34*U+t()*.2,lean:.25+.6*t(),len:n*(.2+.14*t()),ph:t()*U});for(let r=0;r<p.centre;r++){++m&1023||(yield);let r=t();if(r<.74){let r=g[t()*34|0],i=t()<.55,a=i?1:t(),o=Math.sin(r.lean)*a*r.len+.03*n,s=Math.cos(r.lean)*a*r.len+.035*n*Math.sin(a*Math.PI),c=Math.cos(r.az)*o,l=Math.sin(r.az)*o,d=s;if(i){let e=t()*U,i=.03*n*Math.sqrt(t());c+=Math.cos(e)*i*1.6*-Math.sin(r.az)+Math.cos(r.az)*Math.sin(e)*i*.6,l+=Math.cos(e)*i*1.6*Math.cos(r.az)+Math.sin(r.az)*Math.sin(e)*i*.6,d+=Math.sin(e)*i*.5}e.add(c,l,d,i?.34+.26*t():.14,i?.05+.2*t():.45,u(.02+.1*a),3)}else if(r<.9){let r=t(),i=t()*5|0,a=G(.82,1,r),o=i/5*U;e.add(Math.cos(o)*a*.05*n+t.gauss()*.006*n,Math.sin(o)*a*.05*n+t.gauss()*.006*n,r*.36*n,.3+.5*a,.5,u(.02+.08*r),3)}else{let r=.075*n*Math.sqrt(t()),i=t()*U;e.add(Math.cos(i)*r,Math.sin(i)*r,.01*n*t(),.3,.25,u(.02),3)}}let _=(e,t)=>(t[0]=.5*n*.3*Math.sin(e*2.1+i),t[1]=-e*a-.02*n,t[2]=-.12*n-.9*n*e*(1-.35*e),t),v=[0,0,0];for(let r=0;r<p.green;r++){++m&1023||(yield);let r=t();if(r<.3){let r=t()*ft|0,i=Math.PI/2+(r+.5)*U/ft,a=t(),o=.13*n*Math.sin(Math.PI*a**.6),s=t()<.4?t()<.5?-1:1:t()*2-1,c=a*.5*n;e.add(Math.cos(i)*c-Math.sin(i)*s*o,Math.sin(i)*c+Math.cos(i)*s*o,-.06*n+.1*n*a*a,Math.abs(s)===1?.4:.18,.15+.4*a,u(.05+.2*a),2)}else if(r<.62){let r=t()**.8;_(r,v);let i=t()*U,a=.03*n*(1+.5*G(0,.05,.05-r));e.add(v[0]+Math.cos(i)*a,v[1],v[2]+Math.sin(i)*a,(.42+.2*Math.cos(i))*(1-.8*r),.2+.3*t(),u(.75+.25*r),2)}else{let r=t()<.5?0:1,i=r?.58:.3;_(i,v);let a=r?-1:1,o=n*(r?1.25:1),s=t(),c=.2*o*Math.sin(Math.PI*s**.7)**.8,l=t(),d,f;if(l<.16)d=0,f=.5;else if(l<.42){let n=Math.floor(t()*8),r=t();d=(t()<.5?-1:1)*r;let s=W((n+.7)/8.6+r*.09);e.add(v[0]+a*(s*o*.92)+0,v[1]+d*.2*o*Math.sin(Math.PI*s**.7)**.8*.4-.32*o*s*s,v[2]+d*.2*o*Math.sin(Math.PI*s**.7)**.8*.9+.25*o*s,.3*(1-.5*i),.3+.3*s,u(.8+.2*s),2);continue}else l<.6?(d=t()<.5?-1:1,f=.4):(d=t()*2-1,f=.13);e.add(v[0]+a*(s*o*.92),v[1]+d*c*.4-.32*o*s*s,v[2]+d*c*.9+.25*o*s,f*(1-.5*i),.25+.35*s,u(.8+.2*s),2)}}return c}function*gt(e,t,{R:n=1,share:r=.05}){let i=e.share(r);for(let r=0;r<i;r++){(r&1023)==1023&&(yield);let i=t(),a=Math.sin(Math.PI*i**.62)**.8*(1-.25*i),o=t();if(o<.5){let r=(t()*5|0)/5*U+i*3.6+t.gauss()*.02;e.add(Math.cos(r)*a*.34*n,(i-.25)*1.5*n,Math.sin(r)*a*.34*n,.5,.3+.6*i,.3+.5*i,0)}else if(o<.72){let r=t()*U;e.add(Math.cos(r)*a*.33*n,(i-.25)*1.5*n,Math.sin(r)*a*.33*n,.14,.3+.6*i,.3+.5*i,0)}else if(o<.9){let r=t()*5|0,a=i*.62,o=Math.sin(Math.PI*a**.62)**.8*(1-.25*a)*.36*n+.012*n,s=.5*(1-a/.62)+.04,c=r/5*U+(t()<.5?(t()<.5?-1:1)*s:(t()*2-1)*s);e.add(Math.cos(c)*o,(a-.25)*1.5*n,Math.sin(c)*o,.3,.2+.4*a,.2+.3*a,2)}else{let r=t(),i=t()*U;e.add(Math.cos(i)*.035*n+.25*n*r*r,(-.25-r*3.2)*1.5*n*.6-.02,Math.sin(i)*.035*n-.5*n*r,.34*(1-.8*r),.3,.6+.4*r,2)}}}function _t(e,t,n,r,i,a,o,s,c){for(let l=0;l<o;l++){let o=t(),l,u,d;do l=t()*2-1,u=t()*2-1,d=t()*2-1;while(l*l+u*u+d*d>1||l*l+u*u+d*d<.01);let f=1/Math.hypot(l,u,d);l*=f,u*=f,d*=f;let p=u>0?1.25:1;if(o<.5){let o=1-Math.abs(d);e.add(n+l*a,r+u*a*p,i+d*a,.08+.7*o*o*o,.55+.4*t(),c,3)}else if(o<.68){let o=.16*Math.sqrt(t()),l=t()*U,u=s[0]+Math.cos(l)*o,d=s[1]+Math.sin(l)*o,f=s[2]+.4,m=1/Math.hypot(u,d,f);u*=m,d*=m,f*=m,e.add(n+u*a,r+d*a*p,i+f*a,2.6,.9,c,3)}else{let o=.5*t()**.7,l=t()*U;e.add(n-s[0]*a*.55+Math.cos(l)*o*a*.5,r-s[1]*a*.6+Math.sin(l)*o*a*.34,i+a*.2*(t()-.5),1*(1-o),.35+.3*t(),c,3)}}}function*vt(e,t,n=[.4,.6,.5]){yield*ht(e,t,{R:2.6,share:.47,seed:0,stem:8.5,order0:0,order1:.55});let r=e.i;yield*ht(e,t,{R:2.6,share:.18,seed:5,stem:7,order0:.3,order1:.8}),e.transform({rx:-.25,ry:.62,rz:.4,scale:.6,tx:-5,ty:1.9,tz:-3.6},r),r=e.i,yield*ht(e,t,{R:2.6,share:.13,seed:9,stem:6,order0:.4,order1:.9}),e.transform({rx:.2,ry:-.7,rz:-.5,scale:.47,tx:4.3,ty:-2.6,tz:-2.6},r),r=e.i,yield*gt(e,t,{R:1,share:.05}),e.transform({rx:.3,rz:.35,scale:1,tx:-3.1,ty:-2.7,tz:.4},r);let i=[[-1.5,-2.37,.2,.2,.3],[1.55,-2.28,.2,.13,.33],[.9,-3.9,-1.3,.16,.6],[-.1,-4.6,-2,.09,.7],[-5.3,.55,-3.5,.1,.6],[3.6,-3.6,-2.8,.08,.7]],a=Math.floor(e.share(.11)/i.length);for(let r of i)_t(e,t,r[0],r[1],r[2],r[3],Math.floor(a*(.5+r[3]*4)),n,r[4]),yield;for(;e.left>0;){e.left&1023||(yield);let n=.4+2.6*t()**1.5,r=t()*U,i=t()*2-1,a=Math.sqrt(1-i*i);e.add(Math.cos(r)*a*n,i*n*.8,Math.abs(Math.sin(r)*a)*n*.9+.2,.05+.25*t()**4,.1+.3*t(),.3+.7*t(),3)}}var q=[0,0,0],J=[0,0,0],Y=[0,0,0],X=[0,0,0];function yt(e){let t=-.3+.75*e*e-.12*e+.05*Math.sin(e*5),n=-2.55+5*e,r=.42*Math.sin(Math.PI*e**.9)-.2,i=1.5*e-.12+.25*Math.cos(e*5),a=.42*Math.PI*.9*Math.max(e,.001)**-.1*Math.cos(Math.PI*e**.9),o=1/Math.hypot(i,5,a);q[0]=t,q[1]=n,q[2]=r,J[0]=i*o,J[1]=5*o,J[2]=a*o;let s=J[1],c=-J[0],l=1/Math.hypot(s,c);s*=l,c*=l,Y[0]=s,Y[1]=c,Y[2]=0,X[0]=c*J[2]-0*J[1],X[1]=0*J[0]-s*J[2],X[2]=s*J[1]-c*J[0]}var bt=(e,t)=>{let n=W((e-.17)/.83),r=Math.sin(Math.PI*n**.62)**.6*(1-.18*n);return(t>0?.98:.56)*r};function*xt(e,t){let n={"-1":[],1:[]};for(let e of[-1,1]){let r=e>0?7:4;for(let i=0;i<r;i++)n[e].push({t:.3+.66*t(),gap:.05+.13*t()*t()});n[e].sort((e,t)=>e.t-t.t)}let r=[];for(let e of[-1,1])for(let i=0;i<190;i++){let a=.215+.782*((i+.5)/190)**.97,o=bt(a,e);if(o<.01)continue;let s=(e>0?.98:.8)-.5*a+.03*K(i*.31,e+5),c=.035*K(a*9,20+e),l=0;for(let t of n[e]){let e=a-t.t,n=Math.exp(-((e/.03)**2));l+=(e<0?1:-1)*t.gap*n}let u=.34+.1*K(i*.13,3),d=s-u*.5;r.push({t:a,side:e,w:o,a0:s+c,bend:u,open:l,len:o/Math.max(.25,Math.sin(d)),seed:t()})}let i=0;for(let e of r)i+=e.len+.05;let a=0;for(let e of r)a+=(e.len+.05)/i,e.cdf=a;let o=()=>{let e=t(),n=0,i=r.length-1;for(;n<i;){let t=n+i>>1;r[t].cdf<e?n=t+1:i=t}return r[n]},s=[0,0,0],c=[0,0,0],l=(e,t)=>{yt(e.t);let n=e.a0-e.bend*t+e.open*t*t*3,r=e.a0,i=e.bend-e.open*t*3,a=Math.abs(i)<.001?.001:i,o=(Math.sin(r)-Math.sin(r-a*t))/a,l=(Math.cos(r-a*t)-Math.cos(r))/a,u=e.len,d=u*l,f=-(e.side>0?.3:.42)*d*d+.02*Math.sin(t*9+e.seed*20)*t;return s[0]=q[0]+u*o*J[0]+d*e.side*Y[0]+f*X[0],s[1]=q[1]+u*o*J[1]+d*e.side*Y[1]+f*X[1],s[2]=q[2]+u*o*J[2]+d*e.side*Y[2]+f*X[2],c[0]=Math.cos(n)*J[0]+Math.sin(n)*e.side*Y[0],c[1]=Math.cos(n)*J[1]+Math.sin(n)*e.side*Y[1],c[2]=Math.cos(n)*J[2]+Math.sin(n)*e.side*Y[2],d},u=(e,t,n)=>{let r=(e-.12*t)*6.4+.25*K(t*7+e*3,41);return G(.52,.8,.5+.5*Math.sin(r*U*.5+.9))*G(.02,.2,t/Math.max(n,.05))*(1-G(.93,.99,e))},d=e.share(.035);for(let n=0;n<d;n++){(n&1023)==1023&&(yield);let r=t()**.8;yt(r);let i=1-G(.1,.2,r),a=(.036-.031*r**.7)*(1-.75*G(.05,0,r)),o=t()*U,s=Math.cos(o),c=Math.sin(o),l=a*(i>.5?1:.8+.2*Math.abs(Math.cos(2*o)));e.add(q[0]+(Y[0]*s+X[0]*c)*l,q[1]+(Y[1]*s+X[1]*c)*l,q[2]+(Y[2]*s+X[2]*c)*l,i>.5?.3:.75+.2*c,.05+.1*t(),W(r*.8))}d=e.share(.4);for(let n=0;n<d;n++){(n&1023)==1023&&(yield);let r=o(),i=t()**.9,a=l(r,i),c=u(r.t,a,r.w),d=.0015;e.add(s[0]+t.gauss()*d,s[1]+t.gauss()*d,s[2]+t.gauss()*d,(.55-.2*i)*(1-.6*c),W(.08+.3*i+.62*c),W(r.t*.8+.15*i))}d=e.share(.41);for(let n=0;n<d;n++){(n&1023)==1023&&(yield);let r=o(),i=t(),a=l(r,i),d=t()<.5?1:-1,f=t(),p=(.03+.012*t())*(1-.5*i),m=.72,h=.69*d*r.side,g=Y[0]*r.side,_=Y[1]*r.side,v=Y[2]*r.side,y=c[0]*g+c[1]*_+c[2]*v,b=c[0]*J[0]+c[1]*J[1]+c[2]*J[2],x=b*m-y*h,S=y*m+b*h,C=x*J[0]+S*g,w=x*J[1]+S*_,T=x*J[2]+S*v,E=f*f*.012,D=u(r.t,a,r.w);e.add(s[0]+C*p*f+X[0]*E,s[1]+w*p*f+X[1]*E,s[2]+T*p*f+X[2]*E,(.26-.1*f)*(1-.6*D),W(.12+.3*i+.6*D),W(r.t*.8+.15*i))}let f=[];for(let e=0;e<90;e++){let n=e&1?1:-1;f.push({t:.125+.13*t(),side:n,az:(t()-.5)*2.2,el:.5+.9*t(),len:.45+.55*t(),f1:2+4*t(),f2:5+6*t(),p1:t()*U,p2:t()*U,sag:.25+.5*t()})}d=e.share(.12);for(let n=0;n<d;n++){(n&1023)==1023&&(yield);let r=f[t()*90|0];yt(r.t);let i=t()**.85,a=Math.cos(r.el),o=Math.sin(r.el),s=Y[0]*r.side*Math.cos(r.az)+X[0]*Math.sin(r.az),c=Y[1]*r.side*Math.cos(r.az)+X[1]*Math.sin(r.az),l=Y[2]*r.side*Math.cos(r.az)+X[2]*Math.sin(r.az),u=r.len*i,d=.05*i*Math.sin(i*r.f1+r.p1)+.02*i*Math.sin(i*r.f2+r.p2),p=q[0]+u*(o*s+a*J[0])+d*X[0]+d*.6*J[0],m=q[1]+u*(o*c+a*J[1])+d*X[1]-r.sag*u*u*.5,h=q[2]+u*(o*l+a*J[2])+d*X[2],g=.34*(1-.5*i);if(t()<.6){let e=.07*t()*(.4+i),n=t()*U,r=t()*2-1,a=Math.sqrt(1-r*r);p+=e*a*Math.cos(n),m+=e*r,h+=e*a*Math.sin(n),g*=.5}e.add(p,m,h,g,.02+.14*t(),W(r.t*.8+.1*i))}for(;e.left>0;){e.left&1023||(yield);let n=o();l(n,.5+.5*t());let r=.05+.5*t()*t();e.add(s[0]+t.gauss()*r,s[1]+t.gauss()*r,s[2]+t.gauss()*r*1.5,.08+.12*t(),.2*t(),W(n.t))}e.transform({rx:-.18,ry:.42,rz:-.5,scale:1,tx:-.05,ty:.02})}function*St(e,t,n=4.3){let r=e.n,i=.37*n,a=e=>.3*n*Math.sqrt(Math.max(0,1-(e/(1.3*n))**2)),o=0,s=[];for(let e=0;e<300;e++)s.push({th:e/300*U+t.gauss()*.004,wob:t()*U,amp:.01+.02*t(),end:.86+.14*t(),w:.4+t(),fork:t()<.3?.45+.3*t():2});let c=Math.floor(r*.33);for(let r=0;r<c;r++){++o&1023||(yield);let r=s[t()*300|0],c=t()**.85*r.end,l=i+(n-i)*c,u=G(.25,.6,.5+.5*K(r.th*9+c*3.1,7))*G(.2,.35,c)*(1-G(.6,.8,c)),d=r.th+r.amp*Math.sin(c*7+r.wob);c>r.fork&&(d+=(t()<.5?-1:1)*.012*(c-r.fork)*4),e.add(Math.cos(d)*l,Math.sin(d)*l,a(l)-.04*n*u,(.3+.5*r.w)*(1-.72*u)*(1-.35*c),W(.92-.85*c+.1*(r.w-.9)),.04+.3*c,0)}c=Math.floor(r*.085);for(let r=0;r<c;r++){++o&1023||(yield);let r=t(),s=t()*U,c,l,u;r<.34?(c=i*(1+.012*Math.sin(s*64)+.018*t()),l=1.2,u=.98):r<.6?(c=i+(n-i)*(.3+.035*Math.sin(s*23+1.3)+.02*Math.sin(s*57)+.012*t.gauss()),l=.8,u=.75):(c=n*(.975+.03*t()),l=.36,u=.02),e.add(Math.cos(s)*c,Math.sin(s)*c,a(c),l,u,.03+.3*((c-i)/(n-i)),0)}c=Math.floor(r*.03);for(let r=0;r<c;r++){let r=t()*2-1,i=t()*2-1;if((Math.abs(r)<.09||Math.abs(i)<.1)&&t()<.92)continue;let o=t()<.3;o&&(t()<.5?r=t()<.5?-1:1:i=t()<.5?-1:1);let s=-.36*n+r*.17*n+.03*n*i*i,c=.42*n+i*.12*n-.05*n*r*r,l=Math.hypot(s,c);e.add(s,c,a(l)+.02*n,o?1:.5+.4*t(),.5+.5*t(),.02,1)}c=Math.floor(r*.004);for(let r=0;r<c;r++){let r=t()*U,i=.035*n*Math.sqrt(t()),o=.3*n+Math.cos(r)*i,s=-.34*n+Math.sin(r)*i*.7;e.add(o,s,a(Math.hypot(o,s))+.02*n,.7,.6,.02,1)}c=Math.floor(r*.065);for(let r=0;r<c;r++){++o&1023||(yield);let r=t()*3|0,i=n*(1.085+.085*r),s=58+r*6,c=((t()*s|0)+(r&1?.5:0))/s*U,l=t()*U,u=.03*n*Math.sqrt(t()),d=t()<.5,f=d?.03*n:u;e.add(Math.cos(c)*i+Math.cos(l)*f,Math.sin(c)*i+Math.sin(l)*f,a(i)*.6-.02*n*r,d?.5:.2,.25+.6*t(),.3+.08*r,3)}let l=[];for(let e=0;e<760;e++){let e=n*(1.36+2.3*t()**1.25),r=t()*U,i=r+.5*Math.sin(r-Math.PI)*G(1.2*n,3*n,e);l.push({x:Math.cos(r)*e,y:Math.sin(r)*e*.92,dir:i,len:n*(.2+.2*t())*(.7+e/n*.25),w:.5+.5*t(),rr:e,tint:t(),curl:(t()-.5)*.5})}c=Math.floor(r*.325);for(let r=0;r<c;r++){++o&1023||(yield);let r=l[t()*760|0],i=t(),a=1-G(1.7*n,3.7*n,r.rr),s=Math.cos(r.dir+r.curl*i),c=Math.sin(r.dir+r.curl*i),u=r.x+s*i*r.len,d=r.y+c*i*r.len,f=.5;if(t()<.72){let e=t()<.5?-1:1,n=t(),a=r.len*.34*Math.sin(Math.PI*i**.7)*r.w,o=r.dir+r.curl*i+e*(.95-.35*n);u+=Math.cos(o)*a*n,d+=Math.sin(o)*a*n,f=.26*(1-.5*n)}let p=-.05*n-.16*n*(r.rr/n-1)**1.3+.06*n*i;e.add(u,d,p,f*(.25+.75*a),W(.15+.5*r.tint+.25*i),.4+.5*G(1.3*n,3.7*n,r.rr),2)}let u=[{rx:.2,ry:.5,rz:1.05,scale:1.25,tx:-2.3*n,ty:-1.55*n,tz:2.6},{rx:-.3,ry:-.6,rz:-.75,scale:.95,tx:1.9*n,ty:-1.9*n,tz:4.2}];for(let n of u){let i=new ct(Math.floor(r*.07));yield*xt(i,t);let a=e.i;e.take(i,2),e.transform(n,a),e.reorder(a,.3,.68),yield}for(;e.left>0;){e.left&1023||(yield);let r=n*(1.2+2.6*t()),i=t()*U;e.add(Math.cos(i)*r,Math.sin(i)*r,t.gauss()*1.6,.04+.1*t(),t(),.5+.5*t(),2)}}var Ct=(e,t,n)=>.5+.25*(K(e+31.7*Math.floor(t),n)*(1-(t-Math.floor(t)))+K(e+31.7*(Math.floor(t)+1),n)*(t-Math.floor(t)))+.25*K(t*1.3+3.1,n+9);function*wt(e,t,n=38,r=24,i=[-1.4,.4]){let a=e.n,o=n/2,s=r/2,c=Math.hypot(o+Math.abs(i[0]),s+Math.abs(i[1])),l=(e,t)=>W(.02+.9*(Math.hypot(e-i[0],t-i[1])/c)),u=[-n/6,n/6],d=r*.2,f=0,p=[];for(let e=0;e<46;e++){let e=(t()*2-1)*o*.97,n=(t()*2-1)*s*.9,r=1.5+9*t()*t();p.push([e,n,Math.max(-s*.98,n-r),.05+.09*t(),t()*10])}let m=(e,t)=>e[0]+.1*Math.sin((e[1]-t)*1.7+e[4])+.05*Math.sin((e[1]-t)*4.3+e[4]*2),h=(e,t)=>{for(let n of p)if(t<n[1]&&t>n[2]&&Math.abs(e-m(n,t))<n[3])return!0;return!1},g=(e,t)=>W(.2+.95*Ct(e*.14+3,t*.14,4)*(.75+.35*Ct(e*.5,t*.5+7,5))+.2*G(0,-s,t)-.1),_=Math.floor(a*.5),v=Math.sqrt(n*r*.62/(_*.866)),y=Math.floor(n/v),b=y*Math.floor(r/(v*.866)),x=0;for(let n=0,r=17;n<b&&x<_;n++){++f&1023||(yield),r=(r+829348951)%b;let n=r%y,i=r/y|0,a=-o+(n+(i&1?.5:0)+.25)*v+t.gauss()*v*.035,c=-s+(i+.5)*v*.866+t.gauss()*v*.035,u=g(a,c);t()>.16+.84*u||h(a,c)||(e.add(a,c,t.gauss()*.006,.22+.5*u*(.6+.8*t()),W(.15+.7*u+.15*(t()-.5)),l(a,c),0),x++)}let S=Math.floor(a*.07);for(let n=0;n<S;n++){++f&1023||(yield);let n=p[t()*p.length|0];if(t()<.7){let r=n[2]+(n[1]-n[2])*t(),i=t()<.5?-1:1;e.add(m(n,r)+i*n[3],r,.01,.3+.3*t(),.7+.3*t(),l(n[0],r),1)}else{let r=t()*U,i=n[3]*1.7,a=t()<.6,o=a?1:Math.sqrt(t())*.5,s=!a&&t()<.5;e.add(m(n,n[2])+(s?-.4*i:Math.cos(r)*i*o),n[2]-i*.6+(s?.45*i:Math.sin(r)*i*o*1.25),.02,s?1.2:a?.3:.15,.8,l(n[0],n[2]),1)}}let C=[];for(let e=0;e<520;e++){let e=(t()*2-1)*o*.98,n=(t()*2-1)*s*.98;C.push([e,n,.035+.2*t()**3.2])}let w=0;for(let e of C)w+=e[3]=e[2]+.03;S=Math.floor(a*.13);for(let n=0;n<S;n++){++f&1023||(yield);let n=t()*w,r=C[0];for(let e of C)if(n-=e[3],n<=0){r=e;break}let i=t(),a=t()*U;if(i<.55)e.add(r[0]+Math.cos(a)*r[2],r[1]+Math.sin(a)*r[2],.02,.22+.2*Math.max(0,Math.sin(a+.6)),.6+.4*t(),l(r[0],r[1]),1);else if(i<.75)e.add(r[0]-.36*r[2]+t.gauss()*r[2]*.09,r[1]+.4*r[2]+t.gauss()*r[2]*.09,.05,1.2,.95,l(r[0],r[1]),1);else{let t=a*.22-.9;e.add(r[0]+Math.cos(t)*r[2]*.72,r[1]+Math.sin(t)*r[2]*.72,.03,.45,.5,l(r[0],r[1]),1)}}let T=[],E=.34;T.push([-o,-s,o,-s],[-o,s,o,s],[-o,-s,-o,s],[o,-s,o,s]);for(let e of u)T.push([e,-s,e,s]);T.push([-o,d,o,d]);let D=0;for(let e of T)D+=e[4]=Math.hypot(e[2]-e[0],e[3]-e[1]);S=Math.floor(a*.13);for(let n=0;n<S;n++){++f&1023||(yield);let n=t()*D,r=T[0];for(let e of T)if(n-=e[4],n<=0){r=e;break}let i=t(),a=r[0]+(r[2]-r[0])*i,o=r[1]+(r[3]-r[1])*i,s=-(r[3]-r[1])/r[4],c=(r[2]-r[0])/r[4],u=t(),d,p,m;if(u<.62)d=(t()<.5?-1:1)*E*.5,p=.06,m=.9;else if(u<.74)d=0,p=.06+.5*t(),m=.2;else if(u<.86){let n=Math.round(i*r[4]/1.15),a=t()*U,o=r[0]+(r[2]-r[0])*(n*1.15)/r[4],s=r[1]+(r[3]-r[1])*(n*1.15)/r[4];e.add(o+Math.cos(a)*.05,s+Math.sin(a)*.05,.09,1.3,.8,l(o,s),2);continue}else d=(t()-.5)*E,p=.06,m=.09;e.add(a+s*d,o+c*d,p,m,.3+.4*t(),l(a,o),2)}let O=[];for(let e=0;e<26;e++)O.push([(t()*2-1)*o*1.25,(t()*2-1)*s*1.05-2,-7-22*t(),1.5+4.5*t(),t()]);for(;e.left>0;){++f&1023||(yield);let n=O[t()*O.length|0],r=n[3]*Math.abs(t.gauss())**1.3*.6,i=t()*U,a=t()*2-1,c=Math.sqrt(1-a*a),l=n[0]+Math.cos(i)*c*r*1.3,u=n[1]+a*r,d=n[2]+Math.sin(i)*c*r,p=G(.4,1,.5+l/(2.2*o)+.25*n[4])*G(s,-s,u);e.add(l,u,d,.35+1.4*t()**5+.6*p,W(.1+.4*n[4]+.5*p),W(.55+.4*t()),3)}}function*Tt(e,t,n){let r=e.n,{tan:i,pitch:a,water:o,moon:s,radius:c}=n,l=Math.cos(a),u=Math.sin(a),d=0,f=[];for(let e=0;e<7;e++)f.push([(t()*2-1)*.6,(t()*2-1)*.6,.16+.26*t(),.25+.3*t()]);let p=Math.floor(r*.3);for(let n=0;n<p;n++){++d&1023||(yield);let n=Math.sqrt(t()),r=t()*U,i=Math.cos(r)*n,a=Math.sin(r)*n,o=0;for(let e of f)o=Math.max(o,e[3]*G(e[2],e[2]*.45,Math.hypot(i-e[0],a-e[1])));let l=.62+.38*Math.sqrt(1-n*n);e.add(s[0]+i*c,s[1]+a*c,s[2],l*(1-o)*(.8+.4*t()),W(.3+.4*l-.4*o),0,1)}p=Math.floor(r*.025);for(let n=0;n<p;n++){let n=1+1.6*t()**1.6,r=t()*U;e.add(s[0]+Math.cos(r)*n*c,s[1]+Math.sin(r)*n*c,s[2],.05*(2.6-n)**2*.4,.3,0,1)}let m=1-2*n.horizon,h=[0,0,0],g=(e,t)=>{let n=e*i,r=t*i*l-u,a=-(t*i*u+l);if(r>-1e-4)return!1;let s=o/r;return-a*s>385?!1:(h[0]=n*s,h[1]=o,h[2]=a*s,!0)},_=e=>m-.035-1.32*((e+.5)/84)**1.75,v=e=>W((m-e)/(m+1.3)),y=[];for(let e=0;e<84;e++){let r=_(e),i=v(r),a=.03+.36*i**1.15,o=3+Math.floor(5*t()+5*i);for(let e=0;e<o;e++){let e=t.gauss()*a*.5;if(Math.abs(e)>a*1.25||n.calm&&t()>.12+.88*G(.06,.2,Math.hypot(e-n.calm[0],(r-n.calm[1])*1.6)))continue;let o=Math.exp(-((e/(a*.62))**2)),s=(.006+.06*i**1.4)*(.4+1.2*t()),c=(.25+2.6*t()**3.2)*(.3+.7*o);y.push({X:e,Y:r+(t()-.5)*.01*(1+6*i),len:s,lum:c,w:s*(.4+c)+.004,d:i,bow:(t()-.3)*.25})}}let b=e=>W(.1+.6*e),x=Math.floor(r*.07),S=Math.floor(r*.05),C=0;for(let e of y)C+=e.w,e.cdf=C;p=Math.floor(r*.36);for(let n=0;n<p;n++){++d&1023||(yield);let n=t()*C,r=0,i=y.length-1;for(;r<i;){let e=r+i>>1;y[e].cdf<n?r=e+1:i=e}let a=y[r],o=t()*2-1,s=.0016+.006*a.d;if(!g(a.X+o*a.len,a.Y-a.bow*a.len*o*o+t.gauss()*s))continue;let c=1-o*o;e.add(h[0],h[1],h[2],a.lum*(.35+.65*c)*(.7+.6*t()),W(.3+.5*t()+.2*c),b(a.d),2)}let w=-11.5,T=e=>.72+.2*W((e-w)/115.5);for(let n=0;n<x;n++){++d&1023||(yield);let n=w+115.5*t()**1.15,r=Math.round(n/.52),i=t()*3|0,a=.5+.5*K(r*7.31+i*17.7,11),s=.5+.5*K(r*3.17+i*5.3,12),c=1+.011*(n-w),l=(a*2-1)*c*.9*(.4+.6*s),u=.1+.5*s*s,f=t()*2-1,p=l+f*u+(t()<.3?t.gauss()*c*.5:0),m=Math.exp(-((p/(c*.75))**2)),h=(.22+3.2*(.5+.5*K(r*1.93+i*9.1,13))**4)*(.3+.7*m);e.add(p,o,r*.52+.06*(f*f-.5)+t.gauss()*.012,h*(1-.6*f*f)*(.7+.6*t()),W(.45+.4*t()+.15*(1-f*f)),T(n),3)}for(let n=0;n<S;n++){++d&1023||(yield);let n=w+115.5*t(),r=Math.round(n/.9),i=t()<.6?t.gauss()*11:(t()*2-1)*34;if(.5+.5*K(Math.floor(i*.5)*1.31+r*3.7,14)<.45)continue;let a=Math.exp(-((i/9)**2));e.add(i,o,r*.9+.25*K(i*.4+r*5.1,15)+t.gauss()*.02,(.1+.22*t()*t())*(.45+.9*a),W(.05+.2*a*t()+.1*t()),T(n),3)}for(;e.left>0;){++d&1023||(yield);let n=Math.min(83,Math.floor(t()**.8*84)),r=v(_(n)),i=t()<.55?t.gauss()*.55:(t()*2-1)*2.2;if(.5+.5*K(Math.floor(i*(9-6*r)+n*3.7)*1.31,n)<.42||!g(i,_(n)+.012*(1+5*r)*K(i*(6-3*r)+n*5.1,3)+t.gauss()*(.001+.004*r)))continue;let a=Math.exp(-((i/.7)**2));e.add(h[0],h[1],h[2],(.045+.1*t()*t())*(.45+.9*a)*1.6,W(.15+.5*a*t()+.25*t()),b(r),0)}}var Et={fern:dt,food:vt,eye:St,pane:wt,cold:Tt},Dt=()=>typeof performance<`u`?performance.now():Date.now();async function Ot(e,t,n=5){let r=Dt();for(;;){let i=e.next();if(i.done)return i.value;Dt()-r>n&&(await t(),r=Dt())}}async function kt(e,t,n,r,...i){let a=new ct(t);return await Ot(Et[e](a,n,...i),r),a.pad(n),await r(),a.shuffle(n),await r(),a}var At=()=>performance.now();function jt(e,t=5){let n=At();return async()=>{At()-n>t&&(await e.yield(),n=At())}}function Mt(e,t,n,r){let i=new d(t,n,r,h,c);return i.minFilter=i.magFilter=p,i.generateMipmaps=!1,i.needsUpdate=!0,e.track(i)}async function Nt(e,t){let n=new Float32Array(t.W*t.Hf*4),r=()=>e.yield(),i=e=>[Te.dot(V[e].r),Te.dot(V[e].u),Te.dot(V[e].n)],a={[P.FERN]:[],[P.FOOD]:[i(P.FOOD)],[P.EYE]:[Ge],[P.PANE]:[We.w,We.h,[H[1].at[0],H[1].at[1]]],[P.COLD]:[{tan:Math.tan(34*Math.PI/360),pitch:B.pitch,water:B.water,moon:ze.toArray(),radius:B.moonRadius,horizon:.42,calm:[0,1-1.23]}]};for(let i=0;i<5;i++){let o=t.W*t.band[i],s=await kt(V[i].name,o,e.rng(100+i*17),r,...a[i]);n.set(s.data,t.W*t.start[i]*4),await e.yield()}return Mt(e,n,t.W,t.Hf)}function Pt(e){let t=new Float32Array(256),n=new j,r=V[P.FOOD].c.clone().addScaledVector(V[P.FOOD].n,.5),i=rt(.335,new j);for(let e=0;e<64;e++){let a=e/63;if(a<.07)n.copy(r).lerp(i,a/.07);else{let e=(a-.07)/.93;rt(.335-.315*e,n),n.z+=16*Math.max(0,e-.94)*16,n.x+=Math.sin(e*7)*1.1*e-.5*e,n.y+=-.55*Math.sin(e*3.1)-.5*e+Math.sin(e*11)*.3*e}t.set([n.x,n.y,n.z,1],e*4)}return Mt(e,t,64,1)}function Ft(e,t,n,r,i){let a=[];for(let o=0;o<t;o++){let t=0,o=0,s=0,c=0;do t=e.int(-r,r),o=e.int(-r,r),s=e.int(-r,r),c=Math.hypot(t,o,s);while(c<n||c>r);a.push([t*6.2831853,o*6.2831853,s*6.2831853,1/c**+i,e()*6.2831853])}return a}function It(e,t,n,r,i){let a=0,o=0,s=0;for(let i=0;i<e.length;i++){let c=e[i],l=-c[3]*Math.sin(c[0]*t+c[1]*n+c[2]*r+c[4]);a+=l*c[0],o+=l*c[1],s+=l*c[2]}i[0]=a,i[1]=o,i[2]=s}var Lt=new j(-8,4,-74),Rt=(e,t)=>Math.floor(Math.max(0,Math.min(60,e))*16)+Math.max(0,Math.min(.99,t*.99));function zt(e){let t=e.rng(4242),n=Lt,r=V.slice(0,4).map((e,t)=>({p:e.c.clone(),station:t,size:0})),i=0;for(;r.length<88&&i++<2e4;){let e=t()*2-1,i=t()*6.2831853,a=Math.sqrt(1-e*e),o=215*t()**.5,s=new j(n.x+Math.cos(i)*a*o,n.y+e*o*.62,n.z+Math.sin(i)*a*o),c=!0;for(let e of r)e.p.distanceTo(s)<(e.station,30)&&(c=!1);c&&r.push({p:s,station:null,size:2.2+4.5*t()*t()})}let a=[],o=(e,t)=>a.some(n=>n.a===e&&n.b===t||n.a===t&&n.b===e);for(let e=0;e<r.length;e++){let n=r.map((t,n)=>({j:n,d:t.p.distanceTo(r[e].p)})).filter(t=>t.j!==e).sort((e,t)=>e.d-t.d),i=r[e].station==null?t()<.5?2:3:2;for(let r=0;r<i;r++){let i=n[r].j;!o(e,i)&&n[r].d<95&&a.push({a:e,b:i,w:.5+t()*.8})}}for(let e of a){let n=r[e.a].p,i=r[e.b].p,a=n.distanceTo(i),o=n.clone().add(i).multiplyScalar(.5),s=new j(t.gauss(),t.gauss()*.7,t.gauss()).multiplyScalar(a*.16);e.A=n,e.B=i,e.C=o.add(s),e.len=a,e.seed=t()*100;let c=i.clone().sub(n).normalize();e.u=new j().crossVectors(c,Math.abs(c.y)<.9?new j(0,1,0):new j(1,0,0)).normalize(),e.v=new j().crossVectors(c,e.u),e.strands=Array.from({length:3},()=>({ph:t()*6.283,tw:(t()<.5?-1:1)*(2+t()*5),r:.5+t()*1.6}))}return{nodes:r,edges:a}}async function Bt(e,t,n){let r=t.Hd+t.Hw,i=new Float32Array(t.W*r*4),a=[0,0,0],o=jt(e,5);{let n=e.rng(51),r=Ft(n,14,1,4,2.2),s=t.W*t.Hd;for(let e=0;e<s;e++){let t=n(),s=n(),c=n();It(r,t,s,c,a);let l=.0075,u=e*4;i[u]=t+a[0]*l,i[u+1]=s+a[1]*l,i[u+2]=c+a[2]*l;let d=n();i[u+3]=Rt(.12+.7*d*d*d+(n()<.006?6+16*n():0),n()),e&511||await o()}}{let r=e.rng(77),s=Ft(r,22,1,5,2),c=t.W*t.Hw,l=Lt,u=V.slice(0,4).map(e=>[e.c.x,e.c.y,e.c.z,14]),d=new j;for(let e=0;e<=40;e++)rt(.02+e/40*.8,d),u.push([d.x,d.y,d.z,9]);let{nodes:f,edges:p}=n,m=t.W*t.Hd*4,h=0;for(let e of p)h+=e.cw=e.len*e.w;let g=f.filter(e=>e.station==null),_=c-Math.floor(c*.2),v=[];for(let e=0;e<90;e++){let e=r()*2-1,t=r()*6.2831853,n=Math.sqrt(1-e*e),i=300+900*r()**1.4;v.push({x:l.x+Math.cos(t)*n*i,y:l.y+e*i*.6,z:l.z+Math.sin(t)*n*i,r:(8+30*r()*r())*(i/500),e:[.4+r(),.4+r(),.4+r()]})}let y=0,b=0;for(;y<c;){if(++b&255||await o(),y>=_){let e,t,n,o,c=.3+.7*r();if(r()<.45){let i=v[r()*v.length|0],a=Math.abs(r.gauss())**1.4*i.r,s=r()*2-1,c=r()*6.2831853,l=Math.sqrt(1-s*s);e=i.x+Math.cos(c)*l*a*i.e[0],t=i.y+s*a*i.e[1],n=i.z+Math.sin(c)*l*a*i.e[2],o=1.2+5*r()*r()}else{let i=r()*2-1,c=r()*6.2831853,u=Math.sqrt(1-i*i),d=260+1e3*r()**1.2;e=Math.cos(c)*u*d,t=i*d*.6,n=Math.sin(c)*u*d,It(s,e/2600+.5,t/2600+.5,n/2600+.5,a),e+=a[0]*26+l.x,t+=a[1]*26+l.y,n+=a[2]*26+l.z,o=.8+4*r()*r()*r()}let u=Math.hypot(e-l.x,t-l.y,n-l.z);o*=(u/420)**1.3,r()<.006&&(o*=5);let d=m+y*4;i[d]=e,i[d+1]=t,i[d+2]=n,i[d+3]=Rt(o,c),y++;continue}let e,t,n,c,d,f=r();if(f<.6){let i=r()*h,a=p[0];for(let e of p)if(i-=e.cw,i<=0){a=e;break}let o=r(),s=(1-o)*(1-o),l=2*o*(1-o),u=o*o;e=a.A.x*s+a.C.x*l+a.B.x*u,t=a.A.y*s+a.C.y*l+a.B.y*u,n=a.A.z*s+a.C.z*l+a.B.z*u;let f=.55+.45*Math.sin(o*a.len*.11+a.seed)+.35*Math.sin(o*a.len*.31+a.seed*2.3),m,g,_;if(r()<.62){let e=a.strands[r()*3|0],t=e.ph+e.tw*o*6.283*(a.len/60),n=e.r*(.6+.6*f);_=.16+.3*r()*r(),m=Math.cos(t)*n+r.gauss()*_,g=Math.sin(t)*n+r.gauss()*_,c=.5+.9*r()*r(),d=.1+.4*r()}else{_=1.6+2.6*Math.max(0,f);let e=Math.abs(r.gauss()),t=r()*6.283;m=Math.cos(t)*e*_,g=Math.sin(t)*e*_,c=.22+.4*r()*r(),d=.35+.5*r()}e+=a.u.x*m+a.v.x*g,t+=a.u.y*m+a.v.y*g,n+=a.u.z*m+a.v.z*g}else if(f<.74){let i=g[r()*g.length|0],a=i.size*Math.abs(r.gauss())**1.6,o=r()*2-1,s=r()*6.2831853,l=Math.sqrt(1-o*o);e=i.p.x+Math.cos(s)*l*a,t=i.p.y+o*a,n=i.p.z+Math.sin(s)*l*a,c=.35+1.1*Math.exp(-a/i.size)*r(),d=.05+.5*r()}else{let i=r()*2-1,o=r()*6.2831853,u=Math.sqrt(1-i*i),f=215*1.15*r()**.4;e=Math.cos(o)*u*f,t=i*f*.7,n=Math.sin(o)*u*f,It(s,e/516+.5,t/516+.5,n/516+.5,a);let p=4.386;e+=a[0]*p+l.x,t+=a[1]*p+l.y,n+=a[2]*p+l.z,c=.14+.5*r()*r()*r(),d=.5+.5*r()}let x=1;for(let r=0;r<u.length;r++){let i=u[r],a=e-i[0],o=t-i[1],s=n-i[2],c=a*a+o*o+s*s,l=i[3];c<l*l&&(x=Math.min(x,c<l*l*.25?0:(Math.sqrt(c)-l*.5)/(l*.5)))}if(r()>x)continue;r()<.004&&(c+=3+9*r());let S=m+y*4;i[S]=e,i[S+1]=t,i[S+2]=n,i[S+3]=Rt(c,d),y++}}return await e.yield(),Mt(e,i,t.W,r)}var Vt=`
vec4 hash42(vec2 p){
  vec4 p4 = fract(vec4(p.xyxy) * vec4(.1031, .1030, .0973, .1099));
  p4 += dot(p4, p4.wzxy + 33.33);
  return fract((p4.xxyz + p4.yzzw) * p4.zywx);
}`,Ht=`
uniform vec4 uTouch[2];      // where its feet are (xyz), how far the ring runs (w)
uniform vec4 uTouchK[2];     // phase 0..1, strength, width of the ring, how much light it carries
uniform vec4 uTouchN[2];     // what it stands on: the normal of it (xyz); the ring runs only through a slab of it this thick (w; 0 = through everything)
uniform vec4 uTouchS[2];     // how far out (of its run, 0..1) the ring has come before it is at full strength; how hard it pushes what it passes
float touchWave(vec3 p, out vec3 dir){
  float w = 0.0;
  dir = vec3(0.0);
  for (int k = 0; k < 2; k++) {
    if (uTouchK[k].y <= 0.0) continue;
    vec3 q = p - uTouch[k].xyz;
    float d = length(q);
    if (d > uTouch[k].w * 1.2) continue;
    float slab = 1.0;
    if (uTouchN[k].w > 0.0) {
      // a ring in the surface, not a shell in the air: what stands up out of the surface is left alone
      slab = 1.0 - smoothstep(0.6 * uTouchN[k].w, uTouchN[k].w, abs(dot(q, uTouchN[k].xyz)));
      if (slab <= 0.0) continue;
    }
    for (int m = 0; m < 2; m++) {
      float ph = fract(uTouchK[k].x + 0.5 * float(m));
      float x = (d - ph * uTouch[k].w) / uTouchK[k].z;
      float a = exp(-x * x) * (1.0 - ph) * (1.0 - ph) * uTouchK[k].y * slab * smoothstep(0.0, uTouchS[k].x + 1e-4, ph);
      w += a;
      dir += q / (d + 1e-3) * (a * uTouchS[k].y);
    }
  }
  return w;
}`,Ut=`
precision highp float;
precision highp int;
layout(location = 0) out vec4 oPos;
layout(location = 1) out vec4 oVel;
#define NS 5
#define PI 3.14159265
uniform sampler2D tPos;
uniform sampler2D tVel;
uniform sampler2D tHome;
uniform sampler2D tForm;
uniform sampler2D tAxis;
${st}
uniform float uTime, uDt, uWarp;
uniform vec3 uCenter[NS];
uniform mat3 uFrame[NS];
uniform vec4 uSway[NS];      // amplitude, frequency, pivot height, twist
uniform vec4 uLoose[NS];     // the region as a loose cloud: scale, scatter, how flat the scatter is, brightness
uniform float uCond[NS];     // 0 loose … 1 the thing
uniform int uStart[NS];      // first row of each region
uniform ivec4 uRows;         // forms, plume, dust, web
uniform vec3 uBoxCenter;
uniform float uBoxSize;
uniform vec3 uRayO, uRayD, uRayV;
uniform vec4 uHand;          // cone radius per unit depth, parting push, coupling to the hand's motion, release
uniform vec4 uWake;          // the butterfly: where (xyz), how far its wings reach (w)
uniform vec4 uWakeV;         // its velocity (xyz), the push of the stroke (w)
uniform vec4 uPhys;          // K_HOLD, K_FLY, FLOW_HOLD, FLOW_FLY
uniform float uDrag;
uniform mat3 uEyeRot;        // the eye turns to follow
uniform vec4 uMoon;          // centre of the disc in its region's frame, how far it has swollen
uniform vec4 uPlume;         // speed downwind, width, -, brightness
${Ht}
${Vt}

struct Tgt { vec3 p; float fly; float bright; float pal; float tint; float sat; float k; float flow; };

float ease5(float t){ return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }

vec3 sway(int i, vec3 p){
  vec4 sw = uSway[i];
  if (sw.x != 0.0) {
    float h = max(p.y - sw.z, 0.0) * 0.25;
    float ph = uTime * sw.y + p.y * 0.7 + p.x * sw.w;
    p.x += sw.x * h * h * sin(ph);
    p.z += sw.x * h * h * 0.7 * cos(ph * 0.83 + 1.3);
  }
  return p;
}

Tgt formPoint(ivec2 tc, vec4 rnd, vec4 rnd2){
  Tgt T;
  int i = 0;
  for (int k = 1; k < NS; k++) if (tc.y >= uStart[k]) i = k;
  vec4 f = texelFetch(tForm, tc, 0);
  int w = int(f.w + 0.5);
  int sub = w >> 22;
  float order = float((w >> 15) & 127) / 127.0;
  float tint = float((w >> 8) & 127) / 127.0;
  float bright = exp2(float(w & 255) / 255.0 * 8.0 - 6.0);
  vec3 l = f.xyz;
  float c = uCond[i];
  vec4 lo = uLoose[i];
  if (i == ${P.COLD} && sub == 1) {
    // the disc is always whole; it only swells
    l = uMoon.xyz + (l - uMoon.xyz) * uMoon.w;
    c = 1.0;
  }
  vec3 lf = l;
  // the eye, and the face round it, turn to follow (the two loose feathers in front of it do not)
  if (i == ${P.EYE} && l.z < 2.0) lf = uEyeRot * l;
  vec3 formed = uCenter[i] + uFrame[i] * sway(i, lf);

  float d = 0.84 * order + 0.16 * rnd.x;
  float t = clamp((c - d * 0.68) / 0.32, 0.0, 1.0);
  float e = ease5(t);
  // loose: the same points, further apart, scattered, and wound a little round the region's upright
  // (peaked in the middle with long thin tails: a nebula, not a ball)
  vec3 sc = vec3(rnd2.x, rnd2.y, rnd2.w) - 0.5;
  sc *= (0.35 + 6.0 * dot(sc, sc)) * lo.y;
  sc.y *= lo.z;
  vec3 ll = l * lo.x + sc;
  float ang = (1.0 - e) * (0.5 + 1.2 * rnd.y);
  float ca = cos(ang), sa = sin(ang);
  ll.xz = mat2(ca, -sa, sa, ca) * ll.xz;
  vec3 loose = uCenter[i] + uFrame[i] * ll;

  T.p = mix(loose, formed, e);
  T.fly = sin(PI * t);
  T.bright = bright * mix(lo.w, 1.0, e);
  T.pal = float(i * 4 + sub);
  T.tint = tint;
  T.sat = mix(0.35, 1.0, e);
  T.k = mix(0.045, 1.0, e);
  T.flow = mix(3.2, 1.0, e);
  return T;
}

// Scent does not arrive as a smooth cloud. It comes as filaments, torn into packets by the wind, with clean air
// between them; an insect flying upwind is flying from packet to packet.
vec3 plumeAt(float q, float e, float sid, vec4 h){
  float x = e * float(63);
  int i0 = int(floor(x));
  vec3 a = mix(texelFetch(tAxis, ivec2(i0, 0), 0).xyz, texelFetch(tAxis, ivec2(min(i0 + 1, 63), 0), 0).xyz, fract(x));
  // the plume widens as it goes; a filament keeps its own place in it and meanders (periodic in q, so it has no seam)
  float rad = uPlume.y * (0.07 + pow(e, 0.8));
  vec3 off = (h.xzw - 0.5) * 1.1 + flowTex(vec3(q * 3.0, sid * 0.173, 0.37)) * 0.75 + flowTex(vec3(q * 9.0 + 0.3, sid * 0.31, uTime * 0.013)) * 0.3;
  return a + off * rad;
}
vec3 plumePoint(ivec2 tc, vec4 rnd, vec4 rnd2, out float bright, out float tint, out vec3 along){
  float sid = floor(pow(rnd.w, 1.3) * 20.0);
  vec4 h = hash42(vec2(sid + 0.5, 91.5));
  float q = rnd.x;                                        // which parcel of its filament this point is
  float e = fract(q + uTime * uPlume.x * (0.7 + 0.6 * h.y)); // 0 at the flower … 1 far downwind
  vec3 p = plumeAt(q, e, sid, h);
  along = normalize(plumeAt(q + 0.004, min(e + 0.004, 1.0), sid, h) - p + 1e-5);
  // packets and the gaps between them
  float gate = smoothstep(0.0, 0.5, flowTex(vec3(q * 6.0, sid * 0.37, 0.71)).x) * smoothstep(-0.7, 0.1, flowTex(vec3(q * 19.0, sid * 0.53, 0.2)).y);
  // inside a packet the points keep to the line; a few have strayed
  float j = (0.008 + 0.5 * pow(rnd2.y, 7.0)) * (1.0 + 2.5 * e);
  p += (vec3(rnd2.x, rnd2.z, rnd2.w) - 0.5) * j;
  bright = uPlume.w * (0.02 + gate) * smoothstep(0.0, 0.04, e) * (1.0 - smoothstep(0.7, 1.0, e)) * (0.45 + rnd.y);
  tint = h.z;
  return p;
}

vec3 current(vec3 p){
  return flowTex(p * 0.043 + uTime * vec3(0.0051, 0.0036, -0.0043)) + 0.3 * flowTex(p * 0.127 - uTime * vec3(0.0083, -0.0061, 0.0072) + 0.37);
}

void main(){
  ivec2 tc = ivec2(gl_FragCoord.xy);
  vec4 P = texelFetch(tPos, tc, 0);
  vec4 V = texelFetch(tVel, tc, 0);
  vec3 pos = P.xyz, vel = V.xyz;
  vec4 rnd = hash42(vec2(tc) + 0.5);
  vec4 rnd2 = hash42(vec2(tc.yx) + 113.5);
  int plume0 = uRows.x;
  int dust0 = plume0 + uRows.y;
  int web0 = dust0 + uRows.z;

  Tgt T;
  float drag = uDrag;
  bool form = tc.y < plume0;
  if (form) T = formPoint(tc, rnd, rnd2);
  else if (tc.y < dust0) {
    // scent keeps no state: it is where the wind has it
    float b, tn;
    vec3 al;
    vec3 p = plumePoint(tc, rnd, rnd2, b, tn, al);
    oPos = vec4(p, b);
    oVel = vec4(al, 22.0 * 4096.0 + floor(tn * 63.0 + 0.5) * 64.0 + 50.0);
    return;
  } else if (tc.y < web0) {
    vec4 h = texelFetch(tHome, ivec2(tc.x, tc.y - dust0), 0);
    vec3 home = h.xyz * uBoxSize;
    if (uWarp > 0.5) pos = home;
    pos += uBoxSize * floor((uBoxCenter - pos) / uBoxSize + 0.5);
    home += uBoxSize * floor((pos - home) / uBoxSize + 0.5);
    // motes ride the current on a very long leash
    T.p = home; T.fly = 0.0; T.bright = floor(h.w) / 16.0; T.pal = 20.0; T.tint = fract(h.w) / 0.99; T.sat = 0.7; T.k = 0.0056; T.flow = 3.8;
    drag *= 0.5;
  } else {
    vec4 h = texelFetch(tHome, ivec2(tc.x, tc.y - dust0), 0);
    // the web only breathes: it must still be a web an hour from now
    T.p = h.xyz; T.fly = 0.0; T.bright = floor(h.w) / 16.0; T.pal = 21.0; T.tint = fract(h.w) / 0.99; T.sat = 0.8; T.k = 0.018; T.flow = 0.6;
  }

  float k = mix(uPhys.x, uPhys.y, T.fly) * T.k;
  float fl = mix(uPhys.z, uPhys.w, T.fly) * T.flow;

  if (uWarp > 0.5) {
    // a jump in progress: land where the point would have come to rest, already carried a little by the current
    pos = T.p + current(T.p) * min(fl * drag / k, 2.5);
    vel = vec3(0.0);
  } else {
    float dt = uDt;
    // the hand: not a force field but a moving body. Where it is, a point lets go of its place (the spring goes
    // slack and the air churns); smoke in its path is carried along, smoke beside it is swept back around (a
    // divergence-free dipole), and when the hand has passed the springs swirl everything home.
    vec3 q = pos - uRayO;
    float tt = dot(q, uRayD);
    vec3 pp = q - tt * uRayD;
    float R = uHand.x * max(tt, 1.0);
    float g = exp(-dot(pp, pp) / (R * R)) * smoothstep(0.4, 2.5, tt);
    float slack = g * uHand.w;
    vec3 churn = vec3(0.0);
    if (slack > 0.002) churn = (flowTex(pos * 0.42 + uTime * vec3(0.031, -0.023, 0.027)) + 0.6 * flowTex(pos * 1.1 - uTime * vec3(0.05, 0.04, -0.045))) * (1.5 * slack);
    vec3 acc = (T.p - pos) * (k * (1.0 - slack)) + (churn + current(pos) * fl - vel) * drag;
    vec3 U = uRayV * tt;
    vec3 vh = U + (2.0 / (R * R)) * dot(cross(U, pp), uRayD) * cross(uRayD, pp);
    acc += (vh - vel) * g * uHand.z;
    acc += pp / (length(pp) + 1e-4) * g * uHand.y;
    // the butterfly: what is near its wings is carried along with it and thrown out on each downstroke
    vec3 qw = pos - uWake.xyz;
    float gw = exp(-dot(qw, qw) / (uWake.w * uWake.w));
    if (gw > 0.002) acc += (uWakeV.xyz * 0.6 - vel) * gw * 5.0 + qw / (length(qw) + 1e-3) * gw * uWakeV.w;
    // …and where its feet are down, a ring runs out through whatever it is standing on
    if (form) {
      vec3 dir;
      float tw = touchWave(pos, dir);
      acc += dir;
    }
    vel += acc * dt;
    pos += vel * dt;
  }
  oPos = vec4(pos, T.bright);
  oVel = vec4(vel, T.pal * 4096.0 + floor(T.tint * 63.0 + 0.5) * 64.0 + floor(T.sat * 63.0 + 0.5));
}
`,Wt=class{constructor(e,n,r){this.ctx=e,this.L=n;let i=()=>e.createTarget({size:[n.W,n.H],type:c,filter:p,count:2});this.rt=[i(),i()],this.cur=0;let a=e=>Array.from({length:e},()=>new y(0,0,0,0));this.uniforms={tPos:{value:null},tVel:{value:null},tHome:{value:r.home},tForm:{value:r.forms},tAxis:{value:r.axis},tFlow:{value:r.flow},uTime:{value:0},uDt:{value:0},uWarp:{value:1},uCenter:{value:V.map(e=>e.c.clone())},uFrame:{value:V.map(e=>e.m.clone())},uSway:{value:V.map(e=>new y(...e.sway))},uLoose:{value:V.map((e,t)=>new y(e.loose[0],e.loose[1],t===P.COLD?.12:t===P.PANE?.7:.75,t===P.COLD?.2:.11))},uCond:{value:[,,,,,].fill(0)},uStart:{value:n.start.slice()},uRows:{value:new y(n.Hf,n.Hp,n.Hd,n.Hw)},uBoxCenter:{value:new j},uBoxSize:{value:64},uRayO:{value:new j},uRayD:{value:new j(0,0,-1)},uRayV:{value:new j},uHand:{value:new y(.06,0,0,0)},uWake:{value:new y(0,0,0,1)},uWakeV:{value:new y(0,0,0,0)},uPhys:{value:new y(34,6,.17,.8)},uDrag:{value:6},uEyeRot:{value:new t},uMoon:{value:new y(0,0,0,1)},uPlume:{value:new y(.012,3,0,0)},uTouch:{value:a(2)},uTouchK:{value:a(2)},uTouchN:{value:a(2)},uTouchS:{value:a(2)}},this.pass=new O(Ut,this.uniforms,{glslVersion:T})}get pos(){return this.rt[this.cur].textures[0]}get vel(){return this.rt[this.cur].textures[1]}step(e,t){let n=this.uniforms;if(e<=0&&!t)return;let r=t?1:e>.026?2:1;for(let i=0;i<r;i++){let i=this.rt[this.cur],a=this.rt[1-this.cur];n.tPos.value=i.textures[0],n.tVel.value=i.textures[1],n.uDt.value=e/r,n.uWarp.value=+!!t,this.pass.render(this.ctx.renderer,a),this.cur=1-this.cur}}dispose(){this.pass.dispose()}};function Gt(){return{uFocus:{value:10},uAperture:{value:18},uFocalPx:{value:1800},uPx:{value:1},uMaxSize:{value:64},uBack:{value:6},uCut:{value:new y(.0014,4,7,60)},uAspect:{value:new k(1,1)}}}var Kt=`
uniform float uFocus, uAperture, uFocalPx, uPx, uMaxSize, uBack;
uniform vec4 uCut;        // intensity cutoff, split r0, split r1, max radius (px @1080)
varying vec3 vCol;
varying vec4 vInfo;       // disc radius (pass px), point size (pass px), side (-1 front … +1 behind), structure amount
varying vec2 vNdc;
varying vec3 vNeedle;     // unit direction on screen (xy) and half length in pass px (z): 0 = a plain disc

/** circle of confusion (full-resolution px) at view depth d */
float lensCoc(float d){
  float coc = uAperture * uPx * abs(d - uFocus) / d;
  // behind the focal plane the blur saturates early: what is far stays a soft glow instead of vanishing
  if (d > uFocus) coc = uBack * uPx * (1.0 - exp(-coc / (uBack * uPx)));
  return coc;
}
void lensHide(){
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  gl_PointSize = 1.0;
  vCol = vec3(0.0); vInfo = vec4(0.0); vNdc = vec2(0.0); vNeedle = vec3(1.0, 0.0, 0.0);
}
/** Image of a point: clip position, view depth, geometric radius (full-res px), colour × flux. false = not drawn. */
bool lensEmit(vec4 clip, float d, float rgeo, vec3 col){
  lensHide();
  float coc = lensCoc(d);
  float r = max(sqrt(rgeo * rgeo + coc * coc), 0.5);
  vec3 c = col * (rgeo * rgeo / (r * r + 0.0833));
  // points too faint to matter are dropped (this is what keeps the fill rate bounded)
  float vis = mix(1.0, smoothstep(uCut.x, uCut.x * 3.0, max(c.r, max(c.g, c.b))), smoothstep(1.0, 2.5, r));
  float big = smoothstep(uCut.y, uCut.z, r);
#ifdef BOKEH
  float w = big; const float SC = 0.5;
#else
  float w = 1.0 - big; const float SC = 1.0;
#endif
  w *= vis;
  if (w <= 0.0) return false;
  float rdraw = min(r, uCut.w * uPx) * SC;
  float size = min(2.0 * rdraw + 2.0, uMaxSize);
  gl_Position = clip;
  gl_PointSize = size;
  vCol = c * w;
  float side = clamp((d - uFocus) / max(d, 1e-3) * 4.0, -1.0, 1.0);
  vInfo = vec4(rdraw, size, side, smoothstep(2.0, 5.0, rdraw));
  vNdc = clip.xy / clip.w;
  return true;
}
/** Draw the point just emitted as a needle instead: dir = unit direction on screen, len = half length (full-res px). */
void lensNeedle(vec2 dir, float len){
#ifndef BOKEH
  float r = vInfo.x;
  len *= 1.0 - smoothstep(2.0, 4.0, r);
  if (len < 0.25) return;
  float size = min(2.0 * (r + len) + 2.0, uMaxSize);
  len = min(len, 0.5 * size - r - 1.0);
  gl_PointSize = size;
  vInfo.y = size;
  // the same light, spread along the needle
  vCol *= 3.1416 * r * r / (3.1416 * r * r + 4.0 * r * len);
  vNeedle = vec3(dir, len);
#endif
}
`,qt=`
precision highp float;
varying vec3 vCol;
varying vec4 vInfo;
varying vec2 vNdc;
varying vec3 vNeedle;
uniform vec2 uAspect;
void main(){
  vec2 q = (gl_PointCoord - 0.5) * vInfo.y;
  q.y = -q.y;
  float R = vInfo.x;
#ifdef BOKEH
  float dist = length(q);
  float cov = clamp(R + 0.5 - dist, 0.0, 1.0);
  float t = dist / max(R, 1e-3);
  float s = vInfo.w;
  // behind the focal plane: flat disc with a brighter rim; in front: brightest in the middle, dissolving outward
  float back = 0.8 + 0.62 * smoothstep(0.62, 0.98, t);
  float front = 1.5 * (1.0 - 0.66 * t * t);
  float prof = mix(1.0, mix(front, back, smoothstep(-0.25, 0.25, vInfo.z)), s);
  // longitudinal chromatic aberration: the rim leans cyan behind focus and warm in front of it
  vec3 rim = mix(vec3(1.22, 0.96, 0.8), vec3(0.78, 1.02, 1.24), step(0.0, vInfo.z));
  vec3 tintc = mix(vec3(1.0), rim, s * smoothstep(0.7, 1.0, t) * 0.7);
  // optical vignetting: toward the corners the disc is clipped by a second, displaced aperture → cat's eyes
  vec2 dir = vNdc * uAspect;
  float e = dot(dir, dir);
  vec2 off = dir * (0.34 * R * smoothstep(0.1, 1.6, e));
  float cat = clamp(R * 1.04 + 0.5 - length(q + off), 0.0, 1.0);
  cov *= mix(1.0, cat, s);
  gl_FragColor = vec4(vCol * tintc * (cov * prof), 1.0);
#else
  float al = clamp(dot(q, vNeedle.xy), -vNeedle.z, vNeedle.z);
  float dist = length(q - vNeedle.xy * al);
  float cov = clamp(R + 0.5 - dist, 0.0, 1.0);
  gl_FragColor = vec4(vCol * cov, 1.0);
#endif
}`;function Jt(t,n,r,i={}){return t.track(new e({vertexShader:n,fragmentShader:qt,uniforms:r,defines:i,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}))}var Yt=`
precision highp float;
precision highp int;
#define NS 5
uniform sampler2D tPos;
uniform sampler2D tVel;
uniform ivec4 uRows;
uniform int uTexW;
uniform float uTime;
uniform vec4 uLum;        // forms, dust, web, sparkle
uniform vec4 uSize;       // world radius: forms, dust, web ; w = far boost distance
uniform float uStLum[NS]; // each region's own light
uniform float uStSize[NS];// …and how large its points are drawn (a thing seen from far off is drawn in bigger points)
uniform float uPlumeLum;
uniform vec3 uCenter[NS];
uniform vec3 uPal[${je*3}];
uniform vec3 uWhite;
uniform vec3 uBoxCenter;
uniform float uBoxSize;
uniform vec3 uSun;
uniform vec4 uUV;         // how lit the ultraviolet marks are, how far out from the middle they have come, -, -
uniform vec3 uEndO;       // where the last lens stands
uniform vec3 uColdSize;   // the cold region is seen from far off: its points grow with their distance from there (z: …or, for the water, from where the lens is now)
uniform float uNeedle;    // length of a dust needle, world units
uniform float uMoonGain;  // the disc keeps its brightness as it swells: its points carry less light while it is small
uniform vec4 uShade;      // the animal down on the flower: the middle of it (xyz), how much it takes from what it is seen against (w)
uniform vec3 uShadeR, uShadeF; // across its wings and along its body, each divided by how far it reaches that way
uniform vec4 uWink;       // the rest going dark, region by region: progress, when the first goes, over how long, the flare as one goes
${Kt}
${Ht}
${Vt}

// How much of the animal lies over this point as the lens sees them (0 none … 1 squarely under or over it). Where it is
// down on a flower every point there is light added to light, and the animal is lost in what it stands on; so the
// flower is taken down where the animal is, the way its own shadow would take it down, and a little way round it.
float under(vec3 P){
  vec3 v = uShade.xyz - cameraPosition;
  float dh = length(v);
  v /= dh;
  vec3 c = P - cameraPosition;
  float dc = dot(c, v);
  if (dc < 0.5) return 0.0;
  vec3 q = cameraPosition + c * (dh / dc) - uShade.xyz;   // where the line of sight to this point passes the animal
  float a = dot(q, uShadeR), b = dot(q, uShadeF);
  return 1.0 - smoothstep(0.55, 1.4, sqrt(a * a + b * b));
}

void main(){
  int id = gl_VertexID;
  ivec2 tc = ivec2(id % uTexW, id / uTexW);
  vec4 P = texelFetch(tPos, tc, 0);
  vec4 V = texelFetch(tVel, tc, 0);
  vec4 mv = viewMatrix * vec4(P.xyz, 1.0);
  float d = -mv.z;
  lensHide();
  if (d < 0.12) return;
  vec4 clip = projectionMatrix * mv;
  vec2 ndc = clip.xy / clip.w;
  if (abs(ndc.x) > 1.15 || abs(ndc.y) > 1.2) return;

  vec4 rnd = hash42(vec2(tc) + 0.5);
  int plume0 = uRows.x;
  int dust0 = plume0 + uRows.y;
  int cls = tc.y < plume0 ? 0 : (tc.y < dust0 ? 3 : (tc.y < dust0 + uRows.z ? 1 : 2));

  // colour
  float pk = V.w;
  float palf = floor(pk / 4096.0);
  float rem = pk - palf * 4096.0;
  float tq = floor(rem / 64.0);
  float tint = tq / 63.0;
  float sat = (rem - tq * 64.0) / 63.0;
  int pal = int(palf);
  int pi = pal * 3;
  vec3 ramp = tint < 0.5 ? mix(uPal[pi], uPal[pi + 1], tint * 2.0) : mix(uPal[pi + 1], uPal[pi + 2], tint * 2.0 - 1.0);
  vec3 col = mix(uWhite, ramp, sat);

  // luminance: mostly even, with a heavy tail so a few points sparkle
  float lum = P.w * (0.6 + 0.5 * rnd.y + (cls == 0 ? uLum.w * pow(rnd.x, 26.0) : 0.0));
  lum *= 1.0 + 0.2 * sin(uTime * (0.5 + 2.4 * rnd.z) + rnd.w * 6.2831853);
  float Rw;
  float fade = 1.0;
  float far = uSize.w;
  if (cls == 0) {
    int st = pal / 4;
    lum *= uLum.x * uStLum[st];
    Rw = uSize.x * uStSize[st];
    // the compass: the side of a thing that faces the fixed direction is a shade brighter
    vec3 rel = P.xyz - uCenter[st];
    lum *= 0.82 + 0.3 * dot(rel / (length(rel) + 1.0), uSun);
    if (pal == ${R.UV}) {
      // marks that are only there for an eye that sees ultraviolet: they come up from the middle outward
      float on = uUV.x * smoothstep(uUV.y, uUV.y - 0.1, tint);
      lum *= on * (1.0 + 0.5 * sin(uTime * 2.2 - tint * 14.0));
      Rw *= 1.15;
    } else if (pal == ${P.FOOD*4}) {
      // …and as they do, the yellow that anyone can see falls back
      lum *= 1.0 - 0.4 * uUV.x;
    }
    if (st == ${P.COLD}) {
      // (every point of it is made the same size in the last picture. The water that picture does not show is given
      // that size as the lens of the moment sees it, and the rest is met half way, so that on the way there the road
      // is as bright under the animal as it is under the disc; at the end the two lenses are the same one)
      float dO = distance(P.xyz, uEndO);
      if (pal == ${R.NEAR}) dO = d;
      else if (pal != ${R.MOON}) dO *= mix(1.0, pow(max(d, 1.0) / max(dO, 1.0), 0.3), uColdSize.z);
      Rw = uColdSize.x * (1.0 + dO * uColdSize.y);
      far = 1e6;
      if (pal == ${R.MOON}) lum *= uMoonGain;
      // glitter: the road flashes, each point in its own time
      if (pal == ${R.ROAD} || (pal == ${R.NEAR} && tint > 0.4)) lum *= 0.55 + 1.7 * pow(0.5 + 0.5 * sin(uTime * (1.6 + 5.0 * rnd.z) + rnd.w * 6.2831853), 6.0);
    }
    if (st == ${P.FOOD} && uShade.w > 0.0) lum *= 1.0 - uShade.w * under(P.xyz);
    // a ring of light runs out from where its feet are
    vec3 tdir;
    float tw = touchWave(P.xyz, tdir);
    float tg = tw * (st == ${P.PANE} ? uTouchK[1].w : uTouchK[0].w);
    lum *= 1.0 + tg;
    if (st != ${P.PANE}) Rw *= 1.0 + min(0.12 * tg, 0.6);
    col = mix(col, uWhite, min(0.7 * tw, 0.75));
  } else if (cls == 3) {
    lum *= uPlumeLum;
    if (uShade.w > 0.0) lum *= 1.0 - uShade.w * under(P.xyz);
    Rw = uSize.x * 1.15;
  } else if (cls == 1) {
    lum *= uLum.y;
    Rw = uSize.y;
    // the dust box slides with the camera: fade toward its faces so wrapping is never seen
    vec3 q = abs(P.xyz - uBoxCenter) / (0.5 * uBoxSize);
    fade = 1.0 - smoothstep(0.78, 0.98, max(q.x, max(q.y, q.z)));
  } else {
    lum *= uLum.z;
    Rw = uSize.z;
    // web points are drawn large so that they carry at a distance; right beside the lens they would be lanterns
    fade = smoothstep(8.0, 26.0, d);
    // at the end the rest of the map does not dim: it goes out, one region after another, each with a last brightening.
    // A region is a cell some fifty units across with a bent wall; a point near a wall may go with either side.
    if (uWink.x > uWink.y - 0.04) {
      vec3 g = P.xyz * 0.021 + 0.33 * sin(P.yzx * 0.047 + vec3(0.0, 2.1, 4.2)) + 0.08 * (rnd.xyz - 0.5);
      vec3 cell = floor(g);
      float h = fract(sin(dot(cell, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
      float thr = uWink.y + uWink.z * h;
      float gone = smoothstep(thr, thr + 0.011, uWink.x);
      float last = smoothstep(thr - 0.035, thr, uWink.x) * (1.0 - gone);
      lum *= (1.0 + uWink.w * last) * (1.0 - gone);
    }
  }
  Rw *= 0.75 + 0.5 * rnd.y;
  if (lum * fade <= 0.0) return;

  // image of the point: geometric radius ⊕ circle of confusion (all in full-resolution pixels)
  float boost = pow(1.0 + d / far, 0.5);
  float rgeo = Rw * uFocalPx / d * boost;
  if (!lensEmit(clip, d, rgeo, col * (lum * fade))) return;
  if (cls == 3) {
    // scent: each point is a short stroke along its filament, so a packet reads as a thread and not a row of dots
    vec4 c2 = projectionMatrix * (mv + vec4(mat3(viewMatrix) * V.xyz * 0.05, 0.0));
    vec2 dv = (c2.xy / max(c2.w, 1e-3) - ndc) * vec2(uFocalPx / projectionMatrix[0][0], uFocalPx / projectionMatrix[1][1]);
    float len = length(dv);
    if (len > 1e-4) lensNeedle(dv / len, len);
  } else if (cls == 1 && uNeedle > 0.0) {
    // the mote as a needle on the compass: its far end is where the same mote would be, moved toward the sun
    vec4 c2 = projectionMatrix * (mv + vec4(mat3(viewMatrix) * uSun * uNeedle, 0.0));
    vec2 dv = (c2.xy / max(c2.w, 1e-3) - ndc) * vec2(uFocalPx / projectionMatrix[0][0], uFocalPx / projectionMatrix[1][1]);
    float len = length(dv);
    if (len > 1e-4) lensNeedle(dv / len, len * (0.5 + rnd.x));
  }
}`,Xt=`
precision highp float;
varying vec2 vUv;
uniform sampler2D tBokeh;
uniform vec3 uCamR, uCamU, uCamF;
uniform vec2 uTan;
uniform float uTime, uGlow;
uniform vec3 uGlowDir;
uniform vec3 uGlowCol;
uniform vec3 uHaze;
${C}
${_}
void main(){
  vec3 c = texture2D(tBokeh, vUv).rgb;
  // the air: barely there, with slow structure, and warm toward the one direction everything in here leans on
  vec2 p = (vUv * 2.0 - 1.0) * uTan;
  vec3 dir = normalize(uCamF + uCamR * p.x + uCamU * p.y);
  float n = vnoise(dir * 2.3 + vec3(0.0, uTime * 0.01, 0.0)) * 0.6 + vnoise(dir * 5.1 + 7.0) * 0.4;
  float g = max(dot(dir, uGlowDir), 0.0);
  vec3 haze = uHaze * (0.35 + 0.9 * n * n);
  haze += uGlowCol * (uGlow * (pow(g, 8.0) * 0.008 + pow(g, 60.0) * 0.035 + pow(g, 700.0) * 0.22 + pow(g, 9000.0) * 1.6));
  c += haze;
  gl_FragColor = vec4(c, 1.0);
}`,Zt=class{constructor(e,t,n,r){this.ctx=e,this.L=t,this.sim=n,this.lens=r;let i=e.renderer.getContext(),a=i.getParameter(i.ALIASED_POINT_SIZE_RANGE);this.maxPoint=Math.min(a?a[1]:64,160),r.uMaxSize.value=this.maxPoint;let o=this.geometry=e.track(new S);o.setAttribute(`position`,new D(new Uint8Array(t.N),1)),o.boundingSphere=new x(new j,1e6);let s=this.comp=(1024/t.W)**1.45,c=this.grow=(1024/t.W)**.4;this.uniforms={...r,tPos:{value:null},tVel:{value:null},uRows:{value:new y(t.Hf,t.Hp,t.Hd,t.Hw)},uTexW:{value:t.W},uTime:{value:0},uLum:{value:new y(.5*s,.3*s,.55*s,4)},uSize:{value:new y(.0031*c,.004*c,.022*c,30)},uStLum:{value:[,,,,,].fill(1)},uStSize:{value:[1.5,1.15,3.4,2.1,1]},uPlumeLum:{value:.5*s},uCenter:n.uniforms.uCenter,uPal:{value:Me()},uWhite:{value:new j(...I)},uBoxCenter:n.uniforms.uBoxCenter,uBoxSize:n.uniforms.uBoxSize,uSun:{value:Te.clone()},uUV:{value:new y(0,0,0,0)},uEndO:{value:B.o.clone()},uColdSize:{value:new j(.0034*c,.145,0)},uNeedle:{value:.02},uMoonGain:{value:1},uWink:{value:new y(0,Ue[0],Ue[1],1.6)},uTouch:n.uniforms.uTouch,uTouchK:n.uniforms.uTouchK,uTouchN:n.uniforms.uTouchN,uTouchS:n.uniforms.uTouchS,uShade:{value:new y(0,0,0,0)},uShadeR:{value:new j(1,0,0)},uShadeF:{value:new j(0,1,0)}},this.sharp=new A(o,Jt(e,Yt,this.uniforms,{})),this.bokeh=new A(o,Jt(e,Yt,this.uniforms,{BOKEH:1})),this.sharp.frustumCulled=this.bokeh.frustumCulled=!1,this.sharp.matrixAutoUpdate=this.bokeh.matrixAutoUpdate=!1,this.sharpScene=new u,this.bokehScene=new u,this.sharpScene.add(this.sharp),this.bokehScene.add(this.bokeh),this.sharpScene.matrixWorldAutoUpdate=this.bokehScene.matrixWorldAutoUpdate=!1,this.over=null,this.bokehRT=e.createTarget({scale:.5}),this.compose=new O(Xt,{tBokeh:{value:this.bokehRT.texture},uCamR:{value:new j},uCamU:{value:new j},uCamF:{value:new j},uTan:{value:new k(1,1)},uTime:{value:0},uGlow:{value:1},uGlowDir:{value:Te.clone()},uGlowCol:{value:new j(1,.74,.36)},uHaze:{value:new j(.0035,.0052,.0105)}},{blending:2,transparent:!0})}async compile(e){let t=this.ctx.renderer;await t.compileAsync(this.sharpScene,e),await t.compileAsync(this.bokehScene,e),await this.compose.compile(t)}render(e,t,n){let r=this.ctx.renderer,i=this.uniforms;i.tPos.value=this.sim.pos,i.tVel.value=this.sim.vel;let a=e.height;i.uFocalPx.value=.5*a/Math.tan(t.fov*Math.PI/360),i.uPx.value=a/1080,i.uTime.value=n.time,i.uAspect.value.set(t.aspect>1?1:t.aspect,t.aspect>1?1/t.aspect:1);let o=this.compose.uniforms,s=t.matrixWorld.elements;o.uCamR.value.set(s[0],s[1],s[2]),o.uCamU.value.set(s[4],s[5],s[6]),o.uCamF.value.set(-s[8],-s[9],-s[10]);let c=Math.tan(t.fov*Math.PI/360);o.uTan.value.set(c*t.aspect,c),o.uTime.value=n.time;let l=r.autoClear,u=r.getClearColor(Qt).getHex(),d=r.getClearAlpha();r.autoClear=!1,r.setClearColor(0,1),r.setRenderTarget(this.bokehRT),r.clear(!0,!1,!1),r.render(this.bokehScene,t),r.setRenderTarget(e),r.clear(!0,!1,!1),r.render(this.sharpScene,t),this.over&&this.over.visible&&r.render(this.over,t),this.compose.render(r,e),r.setClearColor(u,d),r.autoClear=l}dispose(){this.compose.dispose()}},Qt=new re,$t=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)};function en(e,t,n,r){let[i,a]=oe(e,t,n),o=Math.min(.4,.32*i),s=(i-o)*.6*a,c=(r-o)/Math.max(s,.001),l=$t(-.12,.2,c)*(1-$t(.5,1.1,c));l*=Math.min(1,s/.22)*$t(1.2,4,Math.hypot(t,n));let u=Math.min(1,$t(.3,1,c)+.55*$t(.3,0,c));return[l,u,i]}async function tn(e,t,n,r){let i=e.rng(11),a=t/24e3,o=Math.round(520*a),s=Math.round(120*a),c=a>.8?3:a>.5?2:1,l=Math.max(3,Math.round(9*a)),u=Math.round(110*a),d=[xe(0,256),xe(1,256)],f=[xe(0,96),xe(1,96)],p=[ae(0),ae(1)],m=[];for(let e of[0,1]){let t=d[e],n=t=>(e?Math.atan2(t[1]+1.4,t[0]-8.2)*11.6:t[0]*1.13)/1.5;for(let r=0;r<t.length;r++){let i=t[r],a=t[(r+1)%t.length],o=n(i),s=n(a);if(Math.abs(s-o)>.5)continue;let c=Math.floor(Math.max(o,s)-.5)+.5;if(c<Math.min(o,s))continue;let l=(c-o)/(s-o||1),u=i[0]+(a[0]-i[0])*l,d=i[1]+(a[1]-i[1])*l;if(oe(e,u,d)[0]<1.05||!e&&d>-1.2)continue;let f=a[0]-i[0],p=a[1]-i[1],h=Math.hypot(f,p)||1;m.push([e,u+p/h*.24,d-f/h*.24])}}let h=[];for(let e of fe)for(let t of e[0]===0?[1]:[1,-1])h.push([e[0]*t,e[1],e[2],e[3]]);let g=2*o+2*s+2*m.length*c+h.length*l+2*u,_=await Se(t-g,{rnd:i,share:{veins:.31,border:.32,membrane:.26,body:.11},cells:n,pause:r}),v=_.attributes.position.count,y=v+g,b=[[`position`,3],[`aWing`,2],[`aUv`,2],[`aKind`,4],[`aAlt`,3],[`aPart`,4],[`aRand`,1],[`aCell`,1]],x={};for(let[e,t]of b)x[e]=new Float32Array(y*t),x[e].set(_.attributes[e].array);let C=x.aTone=new Float32Array(y*4);_.dispose();let w=x.position,T=x.aWing,E=x.aKind;for(let e=0;e<v;e++){if(T[e*2]!==0&&E[e*4+2]<.5){let t=T[e*2+1],n=w[e*3],r=w[e*3+1],i=me(n,r,d[t]),[a,o,s]=en(t,n,r,i);E[e*4+1]>.5?(C[e*4]=a,C[e*4+1]=o,C[e*4+3]=Math.min(1,i/s)):C[e*4+3]=$t(.25*s,1.1*s,i)}r&&e%3e3==2999&&await r()}let O=v,k=(e,t,n,r,a,o,s,c)=>{let l=ie[r];w.set([e,t,0],O*3),x.aAlt.set([e,t,0],O*3),T.set([n,r],O*2),x.aUv.set([(e-l[0])/(l[2]-l[0]),(t-l[1])/(l[3]-l[1])],O*2),E.set([0,1,0,0],O*4),x.aPart.set([-1,0,0,-1],O*4),x.aRand[O]=i(),x.aCell[O]=-1,C.set([a,o,s,c],O*4),O++},A=(e,t,n,r,a)=>{w.set(e,O*3),x.aAlt.set(e,O*3),T.set([0,0],O*2),x.aUv.set([n,0],O*2),E.set([0,0,0,1],O*4),x.aPart.set([t,n,0,r],O*4),x.aRand[O]=i(),x.aCell[O]=-1,C.set([0,0,a,0],O*4),O++},ee={};for(let e of[1,-1]){for(let t=0;t<o;t++){let t=0,n=0;for(let e=0;e<40;e++){let e=i(),r=(i()-.5)*2*(N.w+.1),a=N.b[0]-N.a[0],o=N.b[1]-N.a[1],s=Math.hypot(a,o);if(t=N.a[0]+a*e+o/s*r,n=N.a[1]+o*e-a/s*r,ge(0,t,n,f[0],p[0],ee).white>.5)break}k(t,n,e,0,0,0,1,1)}r&&await r();for(let t=0;t<s;t++){let[t,n,r]=N.dc,a=i()*2,o=a<1?t:n,s=a<1?n:r,c=a%1,l=(i()-.5)*2*N.dcw*.8,u=s[0]-o[0],d=s[1]-o[1],f=Math.hypot(u,d);k(o[0]+u*c+d/f*l,o[1]+d*c-u/f*l,e,0,0,0,0,.6)}for(let[t,n,r]of m)for(let a=0;a<c;a++){let o=a===0?0:.07;k(n+(i()-.5)*2*o,r+(i()-.5)*2*o,e,t,0,0,a===0?.62:.3,.2)}let t=Ce(e);for(let n=0;n<u;n++){let n=_e+(1-_e)*i()**.8,r=t(n),a=i()*Math.PI*2,o=pe(n)*Math.sqrt(i());A([r[0]+Math.cos(a)*o,r[1],r[2]+Math.sin(a)*o],we.ANTENNA,n,e>0?10:11,0)}}for(let e of h)for(let t=0;t<l;t++){let n=t===0?0:e[3]*Math.sqrt(i()),r=i()*Math.PI*2;A([e[0]+Math.cos(r)*n*(e[0]===0?1:.5),e[1]+Math.sin(r)*n,e[2]+(e[0]===0?.03:Math.cos(r)*n*.5)],we.THORAX,.5,-1,t===0?1:.55)}let j=new S;for(let[e,t]of b)j.setAttribute(e,new D(x[e],t));return j.setAttribute(`aTone`,new D(C,4)),j.setDrawRange(0,O),j}var nn=new j(0,1,0),Z=new j,rn=new j,an=new j,on=new j,sn=new j,cn=new j,ln=new m,un=new a,dn=new a,fn=new a,pn=`
precision highp float;
${be}
attribute float aCell;
attribute vec4 aTone;     // ember, its heat, white, across the border (constellation.js)
uniform float uTime;
uniform vec4 uHero;       // world radius of a point, light, how far it has come apart (0 whole … 1 scattered), glow
uniform vec4 uPart;       // light of: the veins, the membrane, the border, the body
uniform float uCool;      // 0 itself … 1 the other one, seen through the glass: the same markings, colder and paler
uniform float uScatter;   // how far its points lie from it when it has come apart
uniform vec4 uCold;       // toward the cold light, in the world (xyz); how much of that light is on it (w)
uniform vec3 uColdTint;
${Kt}
float h11(float n){ return fract(sin(n * 91.7 + 13.1) * 43758.5453); }
// The colour of the film a clear wing is made of, for an optical path in nanometres: the kit's (wingMaterial.js) —
// not the whole rainbow: cyan and violet, and a thread of pale gold between them. The cool half of the palette,
// against the ember of the border.
vec3 filmCol(float opd){
  float h = opd / 170.0;
  vec3 c = mix(vec3(0.74, 0.5, 1.0) * 1.25, vec3(0.3, 0.84, 1.0), 0.5 + 0.5 * cos(6.2831853 * h));
  float g = 0.5 + 0.5 * cos(6.2831853 * (h * 0.5 + 0.21));
  return mix(c, vec3(1.0, 0.8, 0.46), g * g * g * 0.75);
}
void main(){
  vec3 b = bfPoint();
  vec4 wp = modelMatrix * vec4(b, 1.0);
  // which side of it this point is on, as the cold light sees it: −1 the far side … +1 the side it falls on
  float lit = clamp(dot(wp.xyz - modelMatrix[3].xyz, uCold.xyz) / 0.5, -1.0, 1.0);
  vec3 V = normalize(cameraPosition - wp.xyz);
  float light = 1.0;
  if (uHero.z > 0.0) {
    // come apart: each point leaves in its own time, the wingtips first
    float late = 0.55 * aRand + 0.45 * (1.0 - clamp(length(b.xy) / 30.0, 0.0, 1.0));
    float s = smoothstep(0.0, 1.0, clamp((uHero.z * 1.6 - late * 0.6), 0.0, 1.0));
    vec3 r3 = vec3(h11(aRand * 17.0), h11(aRand * 29.0 + 0.3), h11(aRand * 41.0 + 0.7)) - 0.5;
    r3 += 0.25 * sin(uTime * 0.3 + r3.yzx * 20.0);
    wp.xyz += r3 * uScatter * s;
    light = 1.0 - 0.85 * s;
  }
  vec4 mv = viewMatrix * wp;
  float d = -mv.z;
  lensHide();
  if (d < 0.1) return;
  vec4 clip = projectionMatrix * mv;
  float vein = aKind.x, border = aKind.y, mem = aKind.z, body = aKind.w;
  float ember = aTone.x, heat = aTone.y, white = aTone.z;
  // every point has its own slow twinkle; a few of them, now and then, a flash
  float tw = pow(0.5 + 0.5 * sin(uTime * (2.0 + 5.0 * aRand) + aRand * 40.0), 10.0);
  const vec3 PEARL = vec3(1.0, 0.95, 0.86);
  vec3 col;
  float sz = 0.8 + 0.5 * aRand;
  bool lamp = false;
  if (aWing.x != 0.0) {
    // how the wing this point is on is turned to the lens (the wing as a flat plate, raised by its stroke)
    float phi = mix(uPose.x, uPose.y, aWing.y);
    vec3 N = normalize(mat3(modelMatrix) * vec3(-sin(phi) * aWing.x, 0.0, cos(phi)));
    float ndv = abs(dot(N, V));
    if (mem > 0.5) {
      // the clear cells: almost nothing, and what there is is the film's colour. Its thickness changes slowly across a
      // cell and from cell to cell, so the colour lies in sweeps; it slides as the wing turns, and breathes a little
      float th = 250.0 + 80.0 * h11(aCell * 3.7 + aWing.y * 11.0) + 66.0 * sin(position.x * 0.21 + position.y * 0.13 + 3.3) + 48.0 * sin(position.x * 0.09 - position.y * 0.33 + 1.9)
               + 30.0 * sin(uTime * 0.37 + aCell * 1.7 + position.x * 0.11);
      vec3 film = filmCol(th * sqrt(1.0 - (1.0 - ndv * ndv) / 2.25));
      // (a film mirrors more the more it is turned away; face-on a cell is all but empty)
      float sheen = 0.5 + 1.4 * pow(1.0 - ndv, 2.0);
      col = film * uPart.y * sheen * (0.4 + 0.5 * aRand + 6.0 * tw);
      sz *= 0.9;
    } else if (vein > 0.5) {
      // the veins: hair-fine, pale, the drawing of the wing — and dark where they run under the scales of the border
      col = mix(vec3(1.0, 0.9, 0.74), vec3(0.8, 0.9, 1.0), 0.35 * (1.0 - ndv)) * uPart.x * (0.55 + 0.7 * aRand) * (0.22 + 0.78 * aTone.w);
      sz *= 0.92;
      lamp = aRand > 0.962;
    } else if (white > 0.0) {
      // the white bar (and the row of small stars in the rim of the margin): the brightest thing it has
      col = PEARL * uPart.z * white * (0.3 + 0.34 * aRand + 1.2 * tw * aTone.w) * (1.0 + 2.4 * (1.0 - aTone.w));
      sz *= mix(0.8, 1.12, aTone.w);
      lamp = aRand > 0.9 && white > 0.9;
    } else {
      // the band of scales. Velvet: a deep violet, nearly nothing. In it, along the outer margins, the ember: amber
      // at its core, crimson on both shoulders; single scales of it flash copper as the wing turns
      vec3 emb = mix(vec3(1.0, 0.36, 0.05), vec3(0.9, 0.05, 0.03), heat);
      vec3 vel = vec3(0.2, 0.16, 0.5) * (0.11 + 0.1 * (1.0 - ndv));
      col = mix(vel, emb * (0.48 + 0.55 * aRand), ember) + vec3(1.0, 0.55, 0.2) * ember * tw * 1.6;
      col *= uPart.z;
      sz *= 0.9 + 0.2 * ember;
      lamp = aRand > 0.84 && ember > 0.4;
    }
  } else {
    float id = aPart.x, u = aPart.y;
    if (id > 5.5 && id < 6.5) {
      // an antenna: a hair, ending in a knot the colour of the ember
      float club = smoothstep(${_e.toFixed(2)} - 0.03, ${_e.toFixed(2)} + 0.09, u);
      col = mix(vec3(0.72, 0.7, 0.86) * 0.34, vec3(1.0, 0.56, 0.2) * 1.5, club) * (0.6 + 0.8 * aRand);
      sz = mix(0.5, 0.95, club);
    } else if (id > 6.5) {
      // legs: wire
      col = vec3(0.6, 0.6, 0.8) * 0.2 * (0.5 + aRand);
      sz = 0.5;
    } else {
      // the body: dark velvet, slender, drawn by a few points along its flank and by its white spots
      float taper = id > 0.5 && id < 1.5 ? 1.0 - 0.45 * u : 1.0;
      col = vec3(0.5, 0.47, 0.78) * 0.26 * (0.4 + aRand) * taper;
      sz *= 0.85;
      if (white > 0.0) { col = PEARL * white * (1.2 + 0.8 * aRand + 1.5 * tw); sz = 0.7 + 0.4 * white; }
    }
    col *= uPart.w;
  }
  // (the other one is behind the glass: the same markings, their colour half gone into the cold of the pane)
  col = mix(col, dot(col, vec3(0.3, 0.55, 0.15)) * vec3(0.74, 0.9, 1.0) * 1.1, uCool);
  if (uCold.w > 0.0) {
    // lit cold on the side toward the one light that is not like the rest; the other side keeps the warmth of what it
    // is leaving, a shade deeper for the contrast
    float c = smoothstep(-0.25, 0.7, lit) * uCold.w;
    float w = (1.0 - smoothstep(-0.7, 0.2, lit)) * uCold.w;
    float y = dot(col, vec3(0.3, 0.55, 0.15));
    col = mix(col, uColdTint * y * 1.5, c * (1.0 - 0.45 * max(ember, white)));
    col *= mix(vec3(1.0), vec3(1.08, 0.78, 0.5), w);
  }
  float Rw = uHero.x * sz;
  float rgeo = Rw * uFocalPx / d;
  // (close to the lens its points lie over one another: each carries a little less, so the markings stay drawn and do not burn out)
  col *= uHero.y * light * clamp(d / 9.0, 0.5, 1.2);
  // a soft lamp in one point of ten of the ember and of the bar, and in a few of the veins: this is what makes it glow
  // rather than glitter, and the glow has the colour of the thing that gives it
  if (lamp) {
    rgeo *= 6.0;
    col *= uHero.w;
  }
  lensEmit(clip, d, rgeo, col);
}`,mn=`
precision highp float;
attribute vec3 aVel;
attribute vec2 aBirth;    // when it was shed, a random number
uniform float uTime;
uniform vec4 uTrail;      // world radius, light, how long it lasts, -
uniform vec3 uTint;
${Kt}
void main(){
  float age = uTime - aBirth.x;
  float life = uTrail.z * (0.45 + 0.9 * aBirth.y);
  lensHide();
  if (age < 0.0 || age > life) return;
  float k = age / life;
  // left behind: it keeps a little of the wing's motion, and loses it
  vec3 p = position + aVel * (age * (1.0 - 0.5 * k));
  p += 0.05 * sin(vec3(7.0, 9.0, 8.0) * (age + aBirth.y * 9.0) + aBirth.y * vec3(30.0, 50.0, 70.0)) * k;
  vec4 mv = viewMatrix * vec4(p, 1.0);
  float d = -mv.z;
  if (d < 0.1) return;
  float lum = uTrail.y * (1.0 - k) * (1.0 - k) * (0.3 + 1.4 * aBirth.y * aBirth.y);
  // (shed from the ember of the margin: it leaves the wing amber and goes out through crimson, as an ember does)
  lensEmit(projectionMatrix * mv, d, uTrail.x * (1.0 - 0.4 * k) * uFocalPx / d, uTint * mix(vec3(1.0), vec3(1.0, 0.36, 0.2), smoothstep(0.1, 0.9, k)) * lum);
}`;function hn(e,t){return t.set((Math.sin(e*.83)+.5*Math.sin(e*1.97+1.3)+.22*Math.sin(e*4.3+.7))*.2,(Math.sin(e*.71+2.1)+.5*Math.sin(e*1.63+.4)+.2*Math.sin(e*5.1))*.13,(Math.cos(e*.67+.9)+.5*Math.sin(e*2.23+2)+.22*Math.sin(e*3.7+1.1))*.2)}var gn=2048,_n=class{constructor(e,t,n){this.ctx=e,this.lens=t,this.level=n,this.count=[9e3,15e3,24e3][n],this.position=new j,this.base=new j,this.velocity=new j,this.heading=new j(0,0,-1),this.R=new j(1,0,0),this.F=new j(0,0,-1),this.U=new j(0,1,0),this.matrix=new m,this.prevMatrix=new m,this.pose=ue(),this.poseF=ue(),this.poseR=ue(),this.prevPose=ue(),this.matePose=ue(),this.beat=null,this.air=1,this.stroke=0,this.lastTime=-1,this.head=0,this.emitAcc=0,this.reduced=typeof window<`u`&&window.matchMedia?window.matchMedia(`(prefers-reduced-motion: reduce)`).matches:!1,this._seed=1}async init(){let{ctx:e,lens:t}=this,n=()=>e.yield(),r=[await se(0,{pause:n}),await se(1,{pause:n})];await e.yield();let i=this.geometry=e.track(await tn(e,this.count,r,n));i.boundingSphere=new x(new j,1e6);let a=24e3/this.count,o=(n,r,o,s,c)=>{let l={...t,...de(n),uTime:{value:0},uHero:{value:new y(.004*a**.3,c*a**.8,0,.02)},uPart:{value:new y(...r)},uCool:{value:o},uScatter:{value:s},uCold:{value:new y(-1,0,0,0)},uColdTint:{value:new j(.6,.78,1)}},u=new A(i,Jt(e,pn,l,{})),d=new A(i,Jt(e,pn,l,{BOKEH:1}));for(let e of[u,d])e.frustumCulled=!1,e.matrixAutoUpdate=!1,e.matrixWorldAutoUpdate=!1;return{uniforms:l,sharp:u,bokeh:d}};this.self=o(this.pose,[.7,.42,1,1],0,5,.44),this.light=this.self.uniforms.uHero.value.y,this.radius=this.self.uniforms.uHero.value.x,this.mate=o(this.matePose,[.7,.42,1,1],.62,9,.15);let s=this.trailGeo=e.track(new S);this.tPos=new D(new Float32Array(gn*3),3).setUsage(f),this.tVel=new D(new Float32Array(gn*3),3).setUsage(f),this.tBirth=new D(new Float32Array(gn*2).fill(-1e6),2).setUsage(f),s.setAttribute(`position`,this.tPos),s.setAttribute(`aVel`,this.tVel),s.setAttribute(`aBirth`,this.tBirth),s.boundingSphere=new x(new j,1e6);let c=this.trailUniforms={...t,uTime:{value:0},uTrail:{value:new y(.0052,2,.85,0)},uTint:{value:new j(1,.76,.48)}};this.trail={sharp:new A(s,Jt(e,mn,c,{})),bokeh:new A(s,Jt(e,mn,c,{BOKEH:1}))};for(let e of[this.trail.sharp,this.trail.bokeh])e.frustumCulled=!1,e.matrixAutoUpdate=!1;this.tips=[];for(let e of[0,1])for(let t of xe(e,96))t[0]>he[e]*(e?.72:.6)&&this.tips.push([t[0],t[1],e]);await e.yield();let l=V[P.PANE],u=H[1].at;this.matePos=Ke(P.PANE,u[0]+.12,u[1]+1.32,-qe),this.mateR=l.r.clone(),this.mateF=l.u.clone().multiplyScalar(-1).addScaledVector(l.r,-.1).normalize(),this.mateU=l.n.clone().multiplyScalar(-1),this.mateR.crossVectors(this.mateF,this.mateU)}addTo(e){for(let t of[this.self,this.mate,this.trail])e.sharpScene.add(t.sharp),e.bokehScene.add(t.bokeh)}_rnd(){let e=this._seed+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}update(e,t){let{progress:n,time:r,dt:i}=e,a=this.reduced?.3:1,o=this.air=Ye(n),s=Xe(n),c=o*o*(3-2*o);rt(n,this.base);let l=this.beat=ve(this.poseF,r,this.reduced?.45:1-.5*t.fin);ye(this.poseR,r,.2+s*.37,1);{let e=.5-.5*Math.cos(r*.74+s*2),t=.3+.62*e*e*(.6+.4*Math.sin(r*.31+s));this.poseR.wings.set(t,t-.07-.05*e,0,0)}let u=this.pose;this.prevPose.wings.copy(u.wings),u.wings.copy(this.poseR.wings).lerp(this.poseF.wings,c),u.limbs.copy(this.poseR.limbs).lerp(this.poseF.limbs,c),u.limbs.x=b(.1,.65,o),u.twitch.copy(this.poseR.twitch).multiplyScalar(1-c),this.stroke=l.beating*(l.phase<.44?Math.sin(Math.PI*l.phase/.44):0)*c*(this.reduced?.4:1);let d=this.position;an.copy(d);let f=(1-.75*t.fin)*a*c;hn(r,Z).multiplyScalar(f),d.copy(this.base).add(Z),d.y+=l.lift*27*c*a*(1-.8*t.fin),i>0&&this.lastTime>=0?this.velocity.copy(d).sub(an).multiplyScalar(1/i).clampLength(0,30):this.velocity.set(0,0,0),rt(Math.min(1,n+.004),Z).sub(rt(Math.max(0,n-.004),rn)),Z.y*=.25,Z.lengthSq()>1e-10?Z.normalize():Z.copy(this.heading),hn(r+.12,rn).sub(hn(r-.12,an)).multiplyScalar(1.6*f),Z.add(rn),Z.y=0,Z.lengthSq()<1e-8&&Z.set(0,0,-1),Z.normalize(),i>0&&o>.02&&this.lastTime>=0?this.heading.lerp(Z,1-Math.exp(-5*i)).normalize():this.heading.copy(Z);let p=.42+l.pitch*a;on.copy(this.heading).multiplyScalar(Math.cos(p)).addScaledVector(nn,Math.sin(p)),sn.crossVectors(this.heading,nn).normalize();let m=(.1*Math.sin(r*1.3+.4)+.06*Math.sin(r*2.9))*a*(1-.7*t.fin);cn.crossVectors(sn,on),sn.applyAxisAngle(on,m),cn.applyAxisAngle(on,m),dn.setFromRotationMatrix(ln.makeBasis(sn,on,cn));let h=H[s];cn.copy(h.n),on.copy(h.head).addScaledVector(cn,-h.head.dot(cn)).normalize().applyAxisAngle(cn,.05*Math.sin(r*.23+s)*a),sn.crossVectors(on,cn),un.setFromRotationMatrix(ln.makeBasis(sn,on,cn)),fn.copy(un).slerp(dn,c),this.R.set(1,0,0).applyQuaternion(fn),this.F.set(0,1,0).applyQuaternion(fn),this.U.set(0,0,1).applyQuaternion(fn),this.prevMatrix.copy(this.matrix),le(this.matrix,d,this.R,this.F,this.U,27);for(let e of[this.self.sharp,this.self.bokeh])e.matrix.copy(this.matrix),e.matrixWorld.copy(this.matrix);this.self.uniforms.uTime.value=r;let g=t.mate>.002;if(this.mate.sharp.visible=this.mate.bokeh.visible=g,g){ye(this.matePose,r+3.1,.71,1);{let e=.5-.5*Math.cos(r*.61+1.3),t=.42+.7*e*e;this.matePose.wings.set(t,t-.08,0,0)}le(ln,this.matePos,this.mateR,this.mateF,this.mateU,27);for(let e of[this.mate.sharp,this.mate.bokeh])e.matrix.copy(ln),e.matrixWorld.copy(ln);this.mate.uniforms.uTime.value=r,this.mate.uniforms.uHero.value.z=1-t.mate}let _=this.trailUniforms;if(_.uTime.value=r,r<this.lastTime-1e-4&&(this.tBirth.array.fill(-1e6),this.tBirth.needsUpdate=!0),i>0&&this.lastTime>=0&&this.stroke>.05){this.emitAcc+=i*3200*this.stroke;let e=Math.min(96,Math.floor(this.emitAcc));this.emitAcc-=e;let t=this.tPos.array,n=this.tVel.array,a=this.tBirth.array;for(let o=0;o<e;o++){let e=this.tips[this._rnd()*this.tips.length|0],o=this._rnd()<.5?-1:1;ce(Z,e[0],e[1],o,e[2],u).applyMatrix4(this.matrix),ce(rn,e[0],e[1],o,e[2],this.prevPose).applyMatrix4(this.prevMatrix),rn.subVectors(Z,rn).multiplyScalar(.2/i).clampLength(0,4);let s=this.head*3;t[s]=Z.x,t[s+1]=Z.y,t[s+2]=Z.z,n[s]=rn.x+(this._rnd()-.5)*.3,n[s+1]=rn.y+(this._rnd()-.5)*.3-.15,n[s+2]=rn.z+(this._rnd()-.5)*.3,a[this.head*2]=r-this._rnd()*i,a[this.head*2+1]=this._rnd(),this.head=(this.head+1)%gn}e>0&&(this.tPos.needsUpdate=this.tVel.needsUpdate=this.tBirth.needsUpdate=!0)}this.lastTime=r}},vn={c:new j(.5,0,-22.6),w:44,h:42,pitch:.44},yn=`
precision highp float;
varying vec2 vUv;
${C}
${_}
${ee}
void main(){
  vec2 uv = vUv;
  // the roof glass and the sky through it: pale where the fog is, blue where it has cleared
  float f0 = fbm(uv * 2.4 + 5.3, 4);
  vec3 sky = mix(vec3(0.3, 0.38, 0.38), vec3(0.08, 0.17, 0.4), smoothstep(0.3, 0.75, f0 + 0.45 * (uv.y - 0.6)));
  // leaf: big masses, then finer ones, lit from low on the right
  float f1 = fbm(uv * vec2(3.0, 2.4) + 1.7, 4);
  float f2 = fbm(uv * 8.0 + 4.1, 4);
  float canopy = smoothstep(0.4, 0.56, f1 + (0.6 - uv.y) * 0.8);
  float litSide = smoothstep(-0.1, 1.0, uv.x + 0.5 * (f1 - 0.5));
  vec3 green = mix(vec3(0.006, 0.026, 0.008), vec3(0.13, 0.25, 0.025), smoothstep(0.32, 0.7, f2) * (0.3 + 0.7 * litSide));
  vec3 col = mix(sky, green, canopy);
  // the sun, low: gold over everything on that side
  vec2 sd = (uv - vec2(0.86, 0.24)) * vec2(1.0, 1.3);
  float s = exp(-dot(sd, sd) * 6.5);
  col = col * (1.0 + 1.2 * s) + vec3(1.0, 0.46, 0.05) * (0.42 * s + 1.1 * s * s * s);
  // glazing bars
  float bar = smoothstep(0.012, 0.004, abs(fract(uv.x * 3.0 + 0.18) - 0.5) * 0.3333) + smoothstep(0.009, 0.003, abs(uv.y - 0.72));
  col *= 1.0 - 0.85 * min(bar, 1.0);
  gl_FragColor = vec4(col, 1.0);
}`,bn=`
precision highp float;
attribute vec2 aGrid;     // where this facet sits in the wall
attribute vec4 aRnd;
uniform float uLoosen, uTime, uFade;
uniform vec3 uWall;       // centre of the wall
uniform vec4 uDim;        // width, height, pitch, how domed it is
uniform vec3 uPupil;      // the pseudopupil: where on the wall (xy), its radius
uniform vec2 uOrigin;     // where the letting-go starts from
${Kt}
varying vec2 vLocal;      // across the facet, in facet radii
varying vec4 vFacet;      // wall uv (xy), how free it is 0..1, blur in facet radii
varying vec4 vShade;      // darkness of the pseudopupil, light, flake seed, edge softness in radii
varying vec3 vN;

mat3 axisAngle(vec3 a, float t){
  float c = cos(t), s = sin(t), o = 1.0 - c;
  return mat3(o * a.x * a.x + c, o * a.x * a.y + a.z * s, o * a.z * a.x - a.y * s,
              o * a.x * a.y - a.z * s, o * a.y * a.y + c, o * a.y * a.z + a.x * s,
              o * a.z * a.x + a.y * s, o * a.y * a.z - a.x * s, o * a.z * a.z + c);
}
void main(){
  // when this facet lets go: a front that runs out from the butterfly, ragged
  float dist = length(aGrid - uOrigin);
  float delay = 0.62 * clamp(dist / 24.0, 0.0, 1.0) + 0.22 * aRnd.x;
  float t = clamp((uLoosen - delay) / 0.42, 0.0, 1.0);
  float e = t * t * (3.0 - 2.0 * t);
  float free = smoothstep(0.08, 0.5, t);

  vec3 home = uWall + vec3(aGrid, -uDim.w * dot(aGrid, aGrid));
  // apart in depth: most go away from the lens, some come at it and past it; and a little sideways
  float dz = mix(-44.0, 30.0, pow(aRnd.y, 1.5));
  vec3 drift = vec3((aRnd.z - 0.5) * 7.0, (aRnd.w - 0.5) * 5.0, dz) * pow(e, 1.6);
  vec3 q = home * 0.13 + uTime * 0.03;
  vec3 curl = vec3(sin(q.y * 3.1 + aRnd.x * 6.0) + sin(q.z * 2.3), sin(q.z * 2.7 + aRnd.y * 6.0) + sin(q.x * 3.3), sin(q.x * 2.9 + aRnd.z * 6.0)) * (0.55 * e);
  vec3 c = home + drift + curl;

  // unseated: it tilts, then tumbles slowly
  vec3 ax = normalize(aRnd.yzw - 0.5 + vec3(0.0, 0.0, 0.15));
  mat3 R = axisAngle(ax, e * (1.2 + 5.0 * aRnd.x) + uTime * (0.25 + 0.5 * aRnd.z) * free + 0.05 * sin(uTime * 0.7 + aRnd.w * 6.28) * smoothstep(0.0, 0.1, uLoosen));
  float R0 = 0.5 * uDim.z;
  float Rh = R0 * mix(0.965, 0.13, smoothstep(0.12, 1.0, t)) * (1.0 - 0.05 * smoothstep(0.0, 0.08, uLoosen) * (1.0 - free));

  vec4 mvc = viewMatrix * vec4(c, 1.0);
  float d = -mvc.z;
  lensHide();
  vLocal = vec2(0.0); vFacet = vec4(0.0); vShade = vec4(0.0); vN = vec3(0.0, 0.0, 1.0);
  if (d < 0.25 || uFade <= 0.0) return;
  float cocW = min(lensCoc(d), 46.0 * uPx) * d / uFocalPx;       // blur, in world units at this depth
  float aaW = 0.75 * d / uFocalPx;
  float soft = max(cocW, aaW);
  float ext = Rh * 1.16 + soft * 1.6;
  vec3 wp = c + R * (vec3(position.xy, 0.0) * ext);
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
  gl_PointSize = 1.0;
  vLocal = position.xy * ext / Rh;
  vN = R * vec3(0.0, 0.0, 1.0);
  vFacet = vec4(aGrid / uDim.xy + 0.5, free, cocW / Rh);

  // the pseudopupil, by whole facets: the main one, and six fainter round it
  vec2 pd = (aGrid - uPupil.xy) * vec2(1.0, 1.12);
  float pr = length(pd) / uPupil.z;
  float dark = smoothstep(1.2, 0.45, pr + 0.22 * (aRnd.x - 0.5));
  for (int k = 0; k < 6; k++) {
    float a = 0.5236 + 1.0472 * float(k);
    vec2 sc = uPupil.xy + vec2(cos(a), sin(a) / 1.12) * uPupil.z * 2.75;
    dark = max(dark, 0.42 * smoothstep(0.62, 0.22, length((aGrid - sc) * vec2(1.0, 1.12)) / uPupil.z + 0.1 * (aRnd.y - 0.5)));
  }
  // light: as a facet shrinks to a point it keeps most of its light, so it ends as a spark, not a speck
  float gather = pow(R0 / Rh, 1.25);
  float blur = soft / Rh;
  vShade = vec4(dark * (1.0 - free), uFade * mix(0.62, 0.2 * gather, free) / (1.0 + 1.3 * blur * blur), aRnd.w, max(soft / Rh, 0.02));
}`,xn=`
precision highp float;
uniform sampler2D tGarden;
uniform vec3 uKey;        // which way the facets' highlights lean (xy), strength
varying vec2 vLocal;
varying vec4 vFacet;
varying vec4 vShade;
varying vec3 vN;
void main(){
  vec2 p = vLocal;
  vec2 ap = abs(p);
  // a hexagon with a corner up; far out of focus it is the lens' disc, not the facet's shape, that shows
  float hex = max(ap.x, dot(ap, vec2(0.5, 0.8660254)));
  float hd = mix(hex, length(p) * 0.93, smoothstep(0.8, 2.6, vFacet.w));
  float sft = vShade.w;
  float a = 1.0 - smoothstep(max(1.0 - sft, 0.0), 1.0 + sft, hd);
  if (a <= 0.002) discard;
  float free = vFacet.z;

  // its own small view: the whole picture again, turned over as a lens turns it, and shifted a little by where
  // this facet sits. Together the facets add up to the same picture once more.
  vec2 uvw = vFacet.xy;
  vec3 macro = textureLod(tGarden, uvw, 2.5).rgb;
  vec2 muv = vec2(0.5) + (uvw - 0.5) * 0.5 - p * (0.46 + 0.2 * free);
  vec3 micro = textureLod(tGarden, clamp(muv, 0.0, 1.0), 0.5 + 5.0 * free).rgb;
  vec3 col = mix(macro * (0.3 + 2.6 * micro / (0.12 + dot(macro, vec3(0.3, 0.5, 0.2)))) + 0.3 * micro, macro * 1.5, free);

  // the lens itself: domed, brighter toward the middle, a hard glint where it faces the light, dark in the joint
  vec3 n = normalize(vec3(p * 0.82, 1.0));
  float dome = 0.42 + 0.58 * (1.0 - hd * hd);
  float glint = pow(max(dot(n, normalize(vec3(uKey.xy, 0.7))), 0.0), 40.0);
  float joint = 1.0 - 0.85 * smoothstep(0.72, 1.0, hd) * (1.0 - free);
  float lit = smoothstep(0.0, 1.0, dot(uvw - 0.5, uKey.xy) + 0.42);
  col = col * mix(dome * joint, 1.0, free) + (vec3(1.0, 0.8, 0.5) * (0.1 + 3.4 * lit * lit) + macro * 2.0) * glint * uKey.z * (1.0 - free);
  // the pseudopupil: these facets look straight back into the eye
  col = mix(col, vec3(0.004, 0.007, 0.012) * (0.5 + 1.5 * dome) + vec3(0.12, 0.17, 0.26) * glint, vShade.x);
  col = mix(vec3(dot(col, vec3(0.25, 0.6, 0.15))), col, mix(0.84, 1.1, free)) * mix(0.86, 1.0, free);
  // a free facet turns in the light: bright face-on, a line edge-on
  col *= mix(1.0, 0.35 + 1.3 * abs(vN.z) * abs(vN.z), free);
  gl_FragColor = vec4(col * (a * vShade.y), 1.0);
}`,Sn=class{constructor(t,n){this.ctx=t;let r=t.rng(606),{w:a,h:o,pitch:c}=vn,u=c*.8660254,d=Math.ceil(a/c),f=Math.ceil(o/u),p=d*f,m=new Float32Array(p*2),h=new Float32Array(p*4),g=0;for(let e=0;e<f;e++)for(let t=0;t<d;t++,g++)m[g*2]=(t+(e&1?.5:0)-d/2)*c,m[g*2+1]=(e-f/2)*u,h[g*4]=r(),h[g*4+1]=r(),h[g*4+2]=r(),h[g*4+3]=r();let _=this.geometry=t.track(new l);_.setAttribute(`position`,new D(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),_.setIndex([0,1,2,0,2,3]),_.setAttribute(`aGrid`,new s(m,2)),_.setAttribute(`aRnd`,new s(h,4)),_.instanceCount=p,_.boundingSphere=new x(new j,1e6),this.count=p,this.gardenRT=t.createTarget({size:[256,256],mipmaps:!0,wrap:te}),this.gardenPass=new O(yn,{}),this.uniforms={...n,tGarden:{value:this.gardenRT.texture},uLoosen:{value:0},uTime:{value:0},uFade:{value:1},uWall:{value:vn.c.clone()},uDim:{value:new y(a,o,c,.0035)},uPupil:{value:new j(-4,-1.8,5.6)},uOrigin:{value:new k(-4,-1.8)},uKey:{value:new j(.62,.5,1)}},this.material=t.track(new e({vertexShader:bn,fragmentShader:xn,uniforms:this.uniforms,blending:2,depthTest:!1,depthWrite:!1,transparent:!0,side:2})),this.mesh=new i(_,this.material),this.mesh.frustumCulled=!1,this.mesh.matrixAutoUpdate=!1,this.baked=!1}async compile(e){let t=this.ctx.renderer;await this.gardenPass.compile(t),this.bake(),await t.compileAsync(this.mesh,e)}bake(){this.baked||=(this.gardenPass.render(this.ctx.renderer,this.gardenRT),!0)}update(e,t,n,r,i){let a=this.uniforms;a.uLoosen.value=t,a.uTime.value=e,a.uFade.value=n,this.mesh.visible=n>.001;let o=(vn.c.z-r.z)/Math.min(-.001,i.z-r.z),s=r.x+(i.x-r.x)*o-vn.c.x,c=r.y+(i.y-r.y)*o-vn.c.y;a.uPupil.value.x=s,a.uPupil.value.y=c,a.uOrigin.value.set(s,c)}dispose(){this.gardenPass.dispose()}},Q=new j,$=(e,t,n,r,i=.7,a=.5,o=0)=>(rt(e,Q),[e,Q.x+t[0],Q.y+t[1],Q.z+t[2],Q.x+n[0],Q.y+n[1],Q.z+n[2],r,i,a,o]),Cn=(e,t,n,r,i,a=.7,o=.5,s=0)=>{let c=Ke(t,...n),l=Ke(t,...r);return[e,c.x,c.y,c.z,l.x,l.y,l.z,i,a,o,s]},wn=(e,t,n,r,i=.7,a=.5,o=0)=>[e,...t,...n,r,i,a,o],Tn=V[P.EYE].c,En=(e,t,n,r,i,a,o,s=0)=>{rt(e,Q);let c=Tn.clone().sub(Q).normalize(),l=new j().crossVectors(c,new j(0,1,0)).normalize(),u=Q.clone().addScaledVector(c,-t).addScaledVector(l,n);u.y+=r;let d=Tn.clone().addScaledVector(l,i);return d.y+=a,s>0&&d.sub(u).setLength(s).add(u),[e,u.x,u.y,u.z,d.x,d.y,d.z,o,.6,.6,0]},Dn=H[0].at,On=H[1].at,kn=et([$(0,[1.75,.8,7.4],[1.5,.08,0],34,1,.36,1),$(.04,[1.7,.85,7.2],[1.4,.1,0],34,1,.36),$(.1,[2.3,1.2,6.9],[-.9,0,-8],35,.8,.5),$(.16,[2.2,1.1,6.6],[-2.6,-.5,-7],35,.75,.55),$(.2,[5.6,.9,3.4],[-1,0,-4],34,.8,.6),$(.235,[6.8,.5,-.4],[0,.15,-1.4],33,.85,.75),$(.275,[6.2,.7,1.6],[0,.3,-2.6],33,.85,.75),$(.315,[2.4,2,7],[.2,-1,-6],34,.6,.6),Cn(.345,P.FOOD,[1.4,2.8,10.6],[.25,0,0],31,.5,.55),Cn(.372,P.FOOD,[Dn[0]-2.6,Dn[1]+1.6,8.6],[Dn[0]-.25,Dn[1]-.1,0],30,.6,.5),Cn(.425,P.FOOD,[Dn[0]-1.6,Dn[1]+2,6.4],[Dn[0]-.15,Dn[1]-.05,0],29,.6,.5),En(.45,6.4,2.2,.9,-11,-6.5,33,9),En(.468,7.8,3.2,1.2,-8.5,-2.6,36,14),En(.485,8.6,2.8,1,-7.5,-1.4,37),En(.505,7.4,2,.9,-5.5,-1.2,38),En(.535,6.2,2.6,.7,-5,-.9,38),En(.562,6.6,3.2,.5,-4.5,-.6,38),$(.59,[5,.6,8.6],[1.8,-.8,-9],36,.7,.5),$(.635,[-1,.8,9.5],[1,-.6,-8],35,.7,.5),Cn(.675,P.PANE,[On[0]+5.2,On[1]+.5,4.3],[On[0]-4.2,On[1]+.35,0],33,.8,.7),Cn(.745,P.PANE,[On[0]+5.9,On[1]+.7,3.6],[On[0]-4.6,On[1]+.4,0],32,.8,.7),$(.79,[7,1.6,4],[-12,-.4,-2.5],34,.9,.5),$(.845,[8,1.6,4.5],[-30,-2.5,-5.5],34,.85,.4),$(.925,[13,2.2,3.4],[-60,-4.5,-6],34,.6,.2),wn(1,B.o.toArray(),Ve.toArray(),34,0,0,1)].map(e=>[...e.slice(0,10),e[10]]),9);function An(e,t){if(t<=e[0][0])return e[0][1];for(let n=1;n<e.length;n++)if(t<=e[n][0]){let r=(t-e[n-1][0])/(e[n][0]-e[n-1][0]);return e[n-1][1]+(e[n][1]-e[n-1][1])*r*r*(3-2*r)}return e[e.length-1][1]}var jn=[[0,1.2],[.02,1.6],[.1,15],[.17,17],[.21,9],[.28,9],[.31,18],[.34,18],[.37,15],[.43,15],[.47,18],[.5,12],[.57,12],[.6,18],[.64,16],[.67,5.5],[.76,5.5],[.8,12],[.86,6],[.92,3.5],[.97,2.2],[1,1.6]],Mn=[[0,.92],[.06,.96],[.14,1],[.34,1],[.38,1.05],[.44,1],[.8,1],[1,1.02]],Nn=[[0,.07],[.1,.05],[.3,.02],[.5,-.02],[.7,-.05],[.85,-.1],[1,-.16]],Pn=[[0,.34],[.08,.42],[.16,.5],[.9,.5],[1,.56]],Fn=Array(9).fill(0),In=new j,Ln=new j,Rn=new j,zn=new j,Bn=new j,Vn=new j;function Hn(e,t,n){t=v(t,0,1),kn(t,Fn),In.set(Fn[0],Fn[1],Fn[2]),Ln.set(Fn[3],Fn[4],Fn[5]);let r=Fn[6];rt(t,Rn);let i=v((1.25-n)/.7,0,1);if(i>0){let e=Xe(t);Q.copy(Rn).addScaledVector(H[e].n,.35*(1-Ye(t))),Q.y-=.035*In.distanceTo(Rn)*(1-b(.9,1,t)),Ln.lerp(Q,v(Fn[7],0,1)*i),r=2*Math.atan(Math.tan(r*Math.PI/360)*(1+Math.max(0,Fn[8])*i))*180/Math.PI}if(i>0){let e=i*b(.752,.805,t)*(1-b(.93,.995,t));if(e>0){zn.copy(Rn).sub(He).setY(0).normalize(),Bn.copy(In).sub(Rn);let n=Bn.dot(zn),r=Bn.y;Bn.addScaledVector(zn,-n).setY(0),Vn.copy(Rn).addScaledVector(zn,n*1.12).addScaledVector(Bn,.36),Vn.y+=r+.6,In.lerp(Vn,e),zn.copy(Rn).sub(In).normalize(),Bn.copy(He).sub(In).normalize(),zn.lerp(Bn,.47*b(.775,.835,t)).normalize(),Vn.copy(In).addScaledVector(zn,20),Ln.lerp(Vn,e)}}return e.position.copy(In),e.up.set(0,1,0),e.lookAt(Ln),(Math.abs(e.fov-r)>1e-4||e.aspect!==n)&&(e.fov=r,e.aspect=n,e.updateProjectionMatrix()),Ln.sub(In).normalize(),Math.max(1.5,Q.copy(Rn).sub(In).dot(Ln))}var Un=[[79,86,91],[81,88,93],[76,82,91],[84,88,93],[76,83,88]];function Wn(e){let t=e.ctx,n=e.noise({color:`pink`,gain:.011,type:`bandpass`,freq:1100,q:.45,attack:6,lfoRate:.043,lfoDepth:.35}),r=e.noise({color:`white`,gain:.0022,type:`highpass`,freq:5200,q:.3,attack:8,lfoRate:.071,lfoDepth:.5,pan:.2}),i=e.drone({freqs:[M(43),M(50)],type:`sine`,gain:.03,detune:4,attack:9,filter:420,lfoRate:.05,lfoDepth:.3}),a=e.drone({freqs:Un[0].map(M),type:`sine`,gain:1e-4,detune:7,attack:2,filter:5200,q:.2,lfoRate:.23,lfoDepth:0}),o=e.drone({freqs:[M(64),M(71)],type:`sine`,gain:1e-4,detune:3,attack:4,filter:1800,lfoRate:.031,lfoDepth:.2}),s=it(0),c=0,l=1;return{update(e){if(l+=e.dt,l<.12)return;l=0;let u=t.currentTime;it(e.progress,s);let d=0,f=0,p=0;for(let e=0;e<4;e++){let t=s.cond[e];t>s.cond[d]&&(d=e),f=Math.max(f,4*t*(1-t)),p=Math.max(p,t)}let m=.0165*(.55*f*p+.3*p+.35*s.uv)*(1-s.fin);a.gain.gain.setTargetAtTime(m,u,.9),d!==c&&m<.004&&(c=d,a.oscs.forEach((e,t)=>e.frequency.setTargetAtTime(M(Un[d][t>>1]),u,.6))),n.gain.gain.setTargetAtTime((.011+.007*s.plume)*(1-.6*s.fin),u,1.2),n.filter.frequency.setTargetAtTime(1100+600*s.plume-500*s.fin,u,1.5),r.gain.gain.setTargetAtTime((.0022+.0014*s.plume)*(1-.8*s.fin),u,1.5),i.gain.gain.setTargetAtTime(.03-.006*s.plume,u,2),o.gain.gain.setTargetAtTime(.012*s.fin+.004*s.cond[P.COLD],u,2)}}}var Gn={duration:128,scroll:12e3,hint:`Pass a hand through the dust`,captions:[{from:.105,to:.185,text:`I keep no pictures of the garden. I keep what each thing is for.`},{from:.3,to:.375,text:`The flower has marks on it that only eyes like mine can see.`},{from:.685,to:.755,text:`The flat part is the glass. I know it from edge to edge.`},{from:.835,to:.915,text:`One light in here is cold. I have never been near it.`}]},Kn=new j,qn=new j,Jn=new j,Yn=new j,Xn=new a,Zn=new n(0,0,0,`YXZ`),Qn=new m,$n=new j(.0062,.0066,.0036),er=new j(.0034,.005,.0102),tr=new j(.0012,.002,.0052),nr=class{constructor(e){this.ctx=e,this.camera=new r(34,e.size.aspect,.1,4e3),this.post={dof:null,bloom:{strength:.5,radius:.84,threshold:.7,knee:.6},exposure:1,contrast:1.06,saturation:1.04,temperature:0,lift:[0,.004,.014],vignette:.42,grain:.03,ca:.0016},this.tl=it(0),this.lastP=-99,this.ghost=1,this.hand={x:0,y:0,vx:0,vy:0,has:!1},this.eyeYaw=0,this.eyePitch=0}async init(){let{ctx:e}=this,t=this.L=at(e.quality.level),n=await ot(e,48,11);await e.yield();let r=await Nt(e,t);await e.yield();let i=zt(e);await e.yield();let a=await Bt(e,t,i),o=Pt(e);await e.yield();let s=this.lens=Gt();this.sim=new Wt(e,t,{flow:n,forms:r,home:a,axis:o}),this.points=new Zt(e,t,this.sim,s),await e.yield(),this.hero=new _n(e,s,e.quality.level),await this.hero.init(),this.hero.addTo(this.points),this.mosaic=new Sn(e,s),this.points.over=this.mosaic.mesh,this.target=e.createTarget({}),await e.yield();for(let t of[n,r,a,o])e.renderer.initTexture(t),await e.yield();Hn(this.camera,0,e.size.aspect),this.camera.updateMatrixWorld(!0),await this.sim.pass.compile(e.renderer),await e.yield(),await this.points.compile(this.camera),await e.yield(),await this.mosaic.compile(this.camera),await e.yield()}update(e){let{dt:t,time:n,progress:r,pointer:i}=e,a=this.camera,o=Math.abs(r-this.lastP)>.02,s=it(r,this.tl),c=this.sim.uniforms,l=this.points.uniforms,u=this.lens,d=Hn(a,r,e.size.aspect);Zn.set(i.sy*.035*(1-s.fin),-i.sx*.05*(1-s.fin),0),a.quaternion.multiply(Xn.setFromEuler(Zn)),a.updateMatrixWorld(!0);let f=a.matrixWorld.elements;qn.set(f[0],f[1],f[2]),Jn.set(f[4],f[5],f[6]),Kn.set(-f[8],-f[9],-f[10]);let p=this.hero;p.update(e,s),u.uFocus.value=d,u.uAperture.value=An(jn,r)*Math.min(1.25,10/d),this.mosaic.update(n,s.loosen,s.mosaic,a.position,p.base);let m=i.inside&&i.idle<5;this.ghost=t>0?E(this.ghost,+!m,m?5:.8,t):+!m;let h=this.hand,g=i.x,_=i.y;t>0&&h.has&&(h.vx=E(h.vx,v((g-h.x)/t,-4,4),10,t),h.vy=E(h.vy,v((_-h.y)/t,-4,4),10,t)),h.x=g,h.y=_,h.has=!0;let y=Math.tan(a.fov*Math.PI/360),x=y*a.aspect;c.uRayO.value.copy(a.position),c.uRayD.value.copy(Kn).addScaledVector(qn,g*x).addScaledVector(Jn,_*y).normalize(),c.uRayV.value.set(0,0,0).addScaledVector(qn,h.vx*x).addScaledVector(Jn,h.vy*y);let S=Math.min(3,Math.hypot(h.vx,h.vy)),C=(1-this.ghost)*(1-s.fin)*s.field;c.uHand.value.set(.07+.012*S,(.8+2*S)*C,6*C,.95*C),c.uWake.value.set(p.position.x,p.position.y,p.position.z,1.15),c.uWakeV.value.set(p.velocity.x,p.velocity.y,p.velocity.z,14*p.stroke);for(let e=0;e<2;e++){let t=H[e];c.uTouch.value[e].set(t.pos.x-t.n.x*qe,t.pos.y-t.n.y*qe,t.pos.z-t.n.z*qe,e===0?3.4:9);let r=e===0?2.6:3.2;c.uTouchK.value[e].set(n/r%1,s.touch[e],e===0?.11:.3,e===0?8:7),c.uTouchN.value[e].set(t.n.x,t.n.y,t.n.z,e===0?.42:0),c.uTouchS.value[e].set(e===0?.2:0,e===0?3.5:16,0,0)}l.uShade.value.set(p.position.x+p.U.x*.22,p.position.y+p.U.y*.22,p.position.z+p.U.z*.22,.86*s.shade),l.uShadeR.value.copy(p.R).multiplyScalar(1),l.uShadeF.value.copy(p.F).multiplyScalar(1/.8);{let e=V[P.EYE];Yn.copy(p.position).sub(e.c);let n=Yn.dot(e.r),r=Yn.dot(e.u),i=Math.max(1,Yn.dot(e.n)),a=v(Math.atan2(n,i),-.62,.62),s=v(Math.atan2(r,Math.hypot(n,i)),-.4,.4),l=t<=0||o;this.eyeYaw=l?a:E(this.eyeYaw,a,1.6,t),this.eyePitch=l?s:E(this.eyePitch,s,1.6,t),Zn.set(-this.eyePitch,this.eyeYaw,0),c.uEyeRot.value.setFromMatrix4(Qn.makeRotationFromEuler(Zn))}for(let e=0;e<5;e++)c.uCond.value[e]=s.cond[e];c.uMoon.value.set(ze.x,ze.y,ze.z,s.moon),c.uPlume.value.w=s.plume,c.uTime.value=n,c.uBoxCenter.value.copy(a.position).addScaledVector(Kn,c.uBoxSize.value*.4),this.sim.step(t,o),this.lastP=r;let w=this.points.comp,T=s.field*(1-s.fin);l.uLum.value.set(.5*w,.3*w*s.field*(1-.6*s.fin)*(1-.85*b(.93,.99,r)),.42*w*s.field*(1+1.3*De(.75,.81,r)),4),l.uWink.value.x=s.wink,l.uColdSize.value.z=De(.76,.84,r);let D=l.uStLum.value;D[P.FERN]=3.2*s.field*(1-De(.8,.82,r)),D[P.FOOD]=3*s.field*(1-De(.825,.845,r)),D[P.EYE]=7*s.field*(1-De(.85,.87,r)),D[P.PANE]=4.5*s.field*(1-De(.88,.935,r)),D[P.COLD]=.85*s.field,l.uPlumeLum.value=3*w*T,l.uUV.value.set(s.uv,.02+1.2*b(0,.85,s.uv),0,0),l.uNeedle.value=.03,p.self.uniforms.uHero.value.y=p.light*(1+.45*s.fin),p.self.uniforms.uHero.value.x=p.radius*(1+.3*s.fin),p.self.uniforms.uCold.value.set(He.x-p.position.x,He.y-p.position.y,He.z-p.position.z,0).normalize().setW(s.rim),l.uMoonGain.value=s.moon**.9;let O=this.points.compose.uniforms;O.uGlow.value=T,O.uHaze.value.copy($n).lerp(er,b(.08,.5,r)).lerp(tr,s.fin).multiplyScalar(.25+.75*s.field),this.post.exposure=An(Mn,r),this.post.temperature=An(Nn,r),this.post.bloom.strength=An(Pn,r)}render(e){return this.points.render(this.target,this.camera,e),this.target}createAudio(e){return Wn(e,this)}dispose(){this.sim?.dispose(),this.points?.dispose(),this.mosaic?.dispose()}};export{nr as default,Gn as meta};