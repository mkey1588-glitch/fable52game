import{$t as e,A as t,At as n,B as r,C as i,Ct as a,D as o,Dt as s,E as c,Et as l,Ft as u,G as d,Gt as f,H as p,Ht as m,J as h,K as g,M as _,N as v,Pt as ee,Q as te,Qt as y,R as ne,S as re,St as b,U as x,Ut as S,V as C,Vt as ie,W as ae,Wt as oe,Xt as w,Y as se,Yt as ce,Z as T,Zt as E,_t as le,a as D,at as O,bt as k,c as A,ct as j,d as M,en as N,et as ue,gt as P,ht as F,it as I,j as L,jt as de,lt as fe,nt as pe,o as R,ot as me,r as he,rt as ge,st as _e,tn as z,tt as ve,u as B,ut as ye,w as be,xt as V,yt as H,z as U}from"./ui-CG_CU-7t.js";var W=ie,xe=[.4082,.4082,-.8165],Se={film:55,city:0,train:100,wave:200,sky:1090,loop:300,poster:300},Ce=[],G=`#39ff7a`,we=`ui-monospace,"SF Mono",Menlo,Consolas,monospace`,K=e=>{let t=document.createElement(`div`);return t.style.cssText=e,document.body.append(t),Ce.push(t),t},Te=`position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:700 7.5vh ${we};color:${G};text-shadow:0 0 2.2vh rgba(57,255,122,.8);white-space:pre;letter-spacing:.06em`,q=(e,t,n,r,i)=>{let a=w(Math.floor((n-r)/i)+1,0,t.length),o=a>0&&a<t.length||Math.floor(n/.45)%2==0;e.innerHTML=t.slice(0,a)+`<span style="display:inline-block;width:.6em;height:1.05em;margin-left:.1em;vertical-align:-.16em;background:${G};box-shadow:0 0 2.2vh ${G};opacity:${+!!o}"></span>`},Ee=(e,t,n,r,i,a)=>{F.uFlashPos.value.set(e,a===void 0?710:a,t),F.uFlashDir.value.set(e-H.pos.x,420,t-H.pos.z).normalize(),D.flashT=0,D.flashAmp=r,D.nextFlash=9+Math.random()*6,te(Math.hypot(e-H.pos.x,n-H.pos.y,t-H.pos.z),r,(e-H.pos.x)*Math.cos(H.yaw)-(t-H.pos.z)*Math.sin(H.yaw),i)},J=(e,t)=>()=>{let n=O.getWorldDirection(new W),r=Math.hypot(n.x,n.z)||1;D.bolt=null,Ee(H.pos.x+n.x/r*e-n.z/r*e*.3,H.pos.z+n.z/r*e+n.x/r*e*.3,620,t,!1)},De=(e,t)=>()=>{let n=O.getWorldDirection(new W),r=null,i=-1;for(let a of o.values())for(let o of a.cells)for(let a of o.beacons){let o=a[0]-H.pos.x,s=a[1]-H.pos.y,c=a[2]-H.pos.z,l=Math.hypot(o,c);if(l<e||l>t||a[1]>560)continue;let u=(o*n.x+s*n.y+c*n.z)/Math.hypot(o,s,c);u>i&&(i=u,r=a)}r&&(D.bolt=R(r[0],r[1],r[2]),Ee(D.bolt.top[0],D.bolt.top[2],r[1],2.3,!0))},Oe=(e,t,n,r)=>()=>{D.bolt=null,Ee(e,n,t,r,!1,t)},ke=(e,t)=>()=>{_(),e!==void 0&&(ge.dx=e,ge.dz=t,F.uWave.value.x=e,F.uWave.value.y=t)},Ae=()=>{k.auto=!1,k.on=!1,F.uBuild.value.w=0},je=(e,t)=>{k.auto=!1,k.on=!0,k.speed=0,k.r=0,F.uBuild.value.set(e,t,0,1)},Y=window.__tour={t:0,n:0,go:!1,f:new W(0,0,1),right:new W(1,0,0),roll:0,head:0,evi:0},Me=(t,n)=>{if(!t.length)return 0;if(n<=t[0][0])return t[0][1];for(let r=0;r<t.length-1;r++)if(n<t[r+1][0])return e(t[r][1],t[r+1][1],z(t[r][0],t[r+1][0],n));return t[t.length-1][1]},Ne={film(){m.glitch=0,he(),je(500,-900);let e=N(61722),t=K(`position:fixed;inset:0;z-index:20;background:#000;overflow:hidden;pointer-events:none`),n=document.createElement(`div`);n.style.cssText=Te,t.append(n);let r=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)},i=()=>{let r=w(Math.sqrt(4e6/(innerWidth*innerHeight)),1,Math.min(devicePixelRatio||1,2)),i=Math.round(innerWidth*r),a=Math.round(innerHeight*r),o=Math.round(a/34),s=Math.round(o*1.12),c=Math.ceil(i/o),l=Math.ceil(a/s)+2,u=o*2,d=s*2,f=document.createElement(`canvas`),p=document.createElement(`canvas`),m=p.getContext(`2d`);f.width=i,f.height=a,f.style.cssText=`position:absolute;inset:0;width:100%;height:100%;transform-origin:50% 50%`,t.append(f),p.width=u*61,p.height=d*2,m.font=`700 ${Math.round(s*.86)}px "Hiragino Kaku Gothic ProN","Hiragino Sans","Yu Gothic","MS Gothic","Noto Sans Mono CJK JP",monospace`,m.textAlign=`center`,m.textBaseline=`middle`,m.shadowColor=`rgba(57,255,122,0.9)`,m.shadowBlur=o*.45;for(let e=0;e<61;e++)for(let t=0;t<2;t++)m.fillStyle=t?`rgb(220,255,230)`:`rgb(57,255,122)`,m.fillText(`ｦｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾜ0123456789:.=*+-<>|`[e],(e+.5)*u,(t+.5)*d);let h=[];for(let t=0;t<c;t++)h.push({head:-1-e()*6,v:16+e()*22,len:9+e()*20,t0:3.15+e()*1.7,seed:e()*1e3});let g=n.getBoundingClientRect(),_=g.width/10.7;for(let t=0;t<10;t++){let n=h[w(Math.floor((i-(g.left+_*(t+.5))*r)/o),0,c-1)];n.head=(g.top+g.height/2)*r/s,n.t0=3+t*.012,n.v=20+e()*16,n.len=14+e()*10}return{cv:f,g:f.getContext(`2d`),atlas:p,cols:h,W:i,H:a,CW:o,RH:s,NC:c,NR:l,SW:u,SH:d}},o=null,s=e=>{if(D.nextFlash=99,a.KeyF=e>=23.95&&e<30,e>=7.4){t.style.display=`none`;return}if(e<3){q(n,`wake up...`,e,.9,.15);return}o||(o=i(),n.style.display=`none`);let{g:s,atlas:c,cols:l,W:u,H:d,CW:f,RH:p,NC:m,NR:h,SW:g,SH:_}=o;s.setTransform(1,0,0,1,0,0),s.clearRect(0,0,u,d),s.setTransform(-1,0,0,1,u,0);for(let t=0;t<m;t++){let n=l[t];if(e<n.t0)continue;let i=n.head+(e-n.t0)*n.v;i>h+n.len&&(i=(i+6)%(h+n.len+4)-6);let a=Math.floor(i);for(let i=0;i<n.len;i++){let o=a-i;if(o<-1||o>h)continue;let l=Math.floor(r(t*7.3+o*1.7,n.seed+Math.floor(e*(2+5*r(t,o))))*61);s.globalAlpha=i===0?1:(1-i/n.len)**1.5*.85,s.drawImage(c,l*g,i===0?_:0,g,_,(t+.5)*f-g/2,(o+.5)*p-_/2,g,_)}}if(e>6){let n=e-6;t.style.background=`rgba(0,0,0,${w(1-n/.45,0,1)})`,o.cv.style.transform=`scale(${Math.exp(n*2.3)})`,o.cv.style.opacity=w(1-(n-.25)/.95,0,1)}},c=[[0,500,235,-1330],[6,500,235,-1330],[8,500,244,-1200],[10.1,500,255,-1040]],l=[[10,514.6,187.75,-368],[12,514.5,187.74,-367.8],[14.6,513.95,187.62,-367.4],[16,513.9,187.58,-367.2],[16.5,511.8,186.4,-366.6],[17,510.7,171,-366.2],[17.6,510.6,130,-366],[18.2,510.6,76,-366],[18.75,510.5,28,-365],[19.15,509,14,-360],[19.5,505.5,5.2,-338],[19.95,501.5,3.5,-305],[20.5,500,3.3,-258],[21,500,3.3,-212],[21.5,500,3.4,-164],[22,500,3.6,-88],[22.3,500,4.2,-8],[22.52,500,9,62],[22.72,500,42,104],[22.95,500,112,116],[23.3,500,232,118],[23.65,500,345,118],[24,500,420,117],[24.5,500,451,116],[25,500.6,455,116]];for(let e=25.5;e<=30.01;e+=.5){let t=(e-25)/5*1.2;l.push([e,500+10*Math.sin(t),455+3*(e-25)/5,116+10*(1-Math.cos(t))])}l.push([30.5,507,446,86],[31,502,380,-5],[31.5,500,258,-128],[32,500,126,-258],[32.4,503,32,-350],[32.8,497,11,-440],[33.3,505,9,-540],[33.8,496,9,-640],[34.15,500,9,-705],[34.6,503,12,-800],[35.1,499,30,-900],[35.6,500,100,-990],[36.1,500,240,-1050],[36.7,500,480,-1085],[37.3,500,760,-1095],[37.9,500,1010,-1085],[38.6,500,1200,-1040],[39.4,500,1300,-960],[40.4,500,1350,-860],[41.5,500,1370,-760]);let u=[480,150,-380];return{pos:[c,l],frame:s,t0:0,look:[{t:0,p:[500,150,-350],w:1},{t:9.99,p:[500,150,-350],w:1},{t:10,d:[-.3,-.05,.95],w:1},{t:11.2,d:[-.32,-.08,.94],w:1},{t:14.4,d:[-.42,-.86,.3],w:1},{t:16,d:[-.4,-.88,.26],w:1},{t:16.6,d:[-.05,-.99,.12],w:1},{t:18.6,d:[0,-.99,.14],w:1},{t:19.3,d:[0,-.5,.86],w:.3},{t:19.8,d:[0,0,1],w:0},{t:23.5,p:u,w:0},{t:24.4,p:u,w:1},{t:30,p:u,w:1},{t:30.8,p:u,w:0},{t:37.7,p:[500,0,-520],w:0},{t:38.9,p:[500,0,-520],w:1},{t:41.5,p:[500,0,-480],w:1}],boost:[[21.4,0],[21.9,1],[23.7,1],[24.1,0],[30.2,0],[30.9,1],[34.6,1],[35.2,.6],[35.8,1],[38,1],[38.8,0]],ev:[[6.25,()=>L(500,-900,520)],[9.3,De(120,320)],[12.6,J(1100,1.5)],[26.3,De(300,900)],[33.3,J(500,1.8)],[37.7,()=>h.gain.setTargetAtTime(1e-4,U.currentTime,.42)],[39,Oe(250,760,-900,1.1)]]}}},Pe={city(){D.nextFlash=99,je(500,-850);let e=K(`position:fixed;inset:0;z-index:20;background:#000;pointer-events:none`),t=document.createElement(`div`);t.style.cssText=Te,e.append(t);let n=n=>{n>=4.6?e.style.display=`none`:(q(t,`Wake up now...`,n,.5,.17),e.style.opacity=w(1-(n-3.4)/1.1,0,1))},r=[[0,500,55,-850],[3.5,500,57,-850],[8,500,100,-850],[12.5,500,136,-850],[13.2,500,137,-842],[14.3,500,124,-790],[15.2,500,72,-705],[16,500,24,-630],[16.8,500,10,-560],[18,503,9,-495],[19.4,497,9,-410],[20.4,500,9.5,-300],[21.4,500,10,-130],[22.4,500,10,100],[23.4,500,11,340],[24.1,500,12,510],[24.7,500,50,640],[25.4,500,150,760],[26.4,500,260,900],[28,500,330,1100]],i=[];for(let e=2.5;e<=13.01;e+=.5){let t=(z(3.2,12.8,e)-1)*2.27;i.push({t:e,d:[Math.sin(t),.03+.07*Math.sin(t*.5),Math.cos(t)],w:1})}return i.push({t:14.2,d:[0,-.1,1],w:0}),{pos:r,look:i,frame:n,t0:0,boost:[[20,0],[21,1],[24,1],[25.6,.4]],ev:[[3.5,()=>L(500,-850,420)],[7.6,De(140,480)],[18.6,J(430,1.8)]]}},train(){Ae();let t=pe(1,2),n=y(S^30625,1,2)<.5?1:-1,r=y(S^30626,1,2)*760,i=e=>r+n*36*(b.world+e+.9),a=Math.round((-380-i(3.5))/760),o=e=>a*760+i(e),s=[],c=[];for(let r=-3;r<=9.01;r+=1){let i=o(0)-n*118+n*52*r;s.push([r,207.6,t+e(8.5,4.6,z(-1,5,r)),i]),c.push({t:r,p:[200,t+3,o(r)-n*30],w:e(.55,.3,z(4,7.5,r))})}return{pos:s,look:c,boost:[],ev:[]}},wave(){Ae();let e=[];for(let[t,n]of[[-3,245],[0,240],[3,232],[7,222]])e.push([t,500,n,-690+22*t]);return{pos:e,look:[{t:0,p:[500,170,200],w:.3},{t:7,p:[500,170,400],w:.3}],boost:[],ev:[[-.7,ke()]]}},sky(){Ae();let e=[-250,-750];return{pos:[[-3,730,170,-800],[0,250,170,-800],[1.6,-5,172,-800],[2.3,-110,190,-800],[2.9,-180,260,-800],[3.4,-204,400,-800],[4,-208,600,-800],[4.8,-208,870,-799],[5.5,-204,1090,-796],[6.2,-190,1210,-830],[7,-200,1230,-960],[8,-260,1180,-1190],[9,-300,1150,-1430],[10,-250,1160,-1660],[11,-120,1210,-1880],[12,80,1290,-2080],[13,330,1500,-2230],[14,600,1900,-2200],[15,800,2450,-1930],[16,820,2870,-1520],[17.2,720,3050,-1050],[18.5,620,3080,-750],[20,580,3060,-560],[21,560,2700,-500],[22,530,2050,-440],[23,510,1350,-400],[24,500,680,-360],[24.7,500,330,-300],[25.4,500,205,-150],[26.4,500,185,130],[27.6,500,190,480],[28.8,500,200,830],[30,500,215,1180],[31.5,500,235,1600]],look:[{t:2.4,p:[e[0],300,e[1]],w:0},{t:3.2,p:[e[0],520,e[1]],w:.3},{t:4.6,p:[e[0],1e3,e[1]],w:.35},{t:5.6,p:[e[0],1150,e[1]],w:.5},{t:6.4,p:[e[0],1010,e[1]],w:.7},{t:7,p:[e[0],1010,e[1]],w:.3},{t:7.8,d:xe,w:.3},{t:10.6,d:xe,w:.45},{t:12.2,d:xe,w:.6},{t:13.4,d:xe,w:0},{t:16.5,p:[500,0,-400],w:.5},{t:17.6,p:[500,0,-400],w:1},{t:20.4,p:[500,0,-380],w:1},{t:21.5,p:[500,0,-380],w:.3},{t:22.5,p:[500,0,-380],w:0}],boost:[[2.2,0],[2.9,.9],[5.3,.9],[6.2,.2],[7.2,.6],[10.6,.6],[11.6,.2],[12.2,.2],[12.8,1],[16.5,1],[17.5,0],[20.2,0],[20.8,1],[24.6,1],[25.6,.5],[30,.5]],ev:[[8.2,Oe(-520,1100,-1500,1.4)],[9,ke(0,-1)],[9.9,Oe(-420,1250,-2050,1.3)],[18.3,Oe(-380,900,-1250,2.3)],[19.6,Oe(-950,1e3,-2400,2)]]}}},Fe={loop(){m.glitch=0,he(),Ae();let a=900/Math.PI,o=[514.2,187.7,-370],u=[.574,0,.819],f=Math.atan2(-u[0],-u[2]),_=`font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;font-weight:300;color:#fff;letter-spacing:.04em;text-align:center`,ee=K(`position:fixed;inset:0;z-index:21;display:flex;align-items:center;justify-content:center;pointer-events:none;font-size:5vh;${_};opacity:0`),te=K(`position:fixed;left:0;right:0;bottom:9vh;z-index:21;pointer-events:none;font-size:3.1vh;${_};text-shadow:0 0 1.2vh #000,0 0 .4vh #000;opacity:0`),y=K(`position:fixed;inset:0;z-index:20;background:#000;pointer-events:none;display:none`),S=(e,t,n)=>{e._t!==t&&(e._t=t,e.textContent=t),e.style.opacity=n},ie=le(`
attribute vec3 iPos; attribute vec3 iSize; attribute vec4 iPar; attribute vec3 iBld;
varying vec3 vWP; varying vec3 vN; varying vec4 vPar;
void main(){
  vWP = position * iSize + iPos; vN = normal; vPar = iPar;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWP, 1.0);
}`,`
vec3 pal(float i){ return i < 0.5 ? vec3(1.0, 0.62, 0.30) : i < 1.5 ? vec3(0.25, 0.85, 1.0) : i < 2.5 ? vec3(1.0, 0.20, 0.55) : i < 3.5 ? vec3(0.30, 1.0, 0.45) : vec3(0.85, 0.95, 0.90); }
// the light of the set at p: the tubes of the corridor, the lamps of the stairwell, and the local lamps
vec3 setLight(vec3 p, vec3 n){
  vec3 s = localLight(p, n);
  if (p.x > 528.0 && p.x < 532.0 && p.z > -367.6 && p.z < -348.8 && p.y < 3.1) {              // corridor: a tube every 3.1 m
    float k = floor((-350.6 - p.z) / 3.1 + 0.5);
    for (float j = -1.0; j < 1.5; j += 1.0) {
      float kk = k + j; if (kk < 0.0 || kk > 5.0) continue;
      vec3 d = vec3(529.9, 2.7, -350.6 - 3.1 * kk) - p; float r = length(d), a = max(1.0 - r / 6.5, 0.0);
      s += pal(mod(kk, 2.0) + 1.0) * 2.0 * a * a * max(dot(n, d / r) * 0.7 + 0.3, 0.0);
    }
  } else if (p.x > 525.3 && p.x < 534.5 && p.z > -376.6 && p.z < -367.4 && p.y < 186.4) {     // stairwell: four tubes of light stand in its well, from the floor to the roof
    for (int j = 0; j < 4; j++) {
      vec2 d = vec2(j < 2 ? 526.85 : 532.95, (j == 0 || j == 3) ? -375.05 : -368.95) - p.xz; float r = length(d), a = max(1.0 - r / 9.0, 0.0);
      s += pal(j == 0 || j == 2 ? 1.0 : 2.0) * 0.9 * a * a * max(dot(n.xz, d / r) * 0.7 + 0.3, 0.0);
    }
  } else if (abs(p.x - 500.0) < 14.0 && p.z > -153.0 && p.z < -147.0 && p.y > 8.9 && p.y < 14.0) {     // the footbridge: one long lamp under its roof
    vec2 d = vec2(13.5 - p.y, -150.0 - p.z); float r = length(d), a = max(1.0 - r / 6.0, 0.0);
    s += pal(4.0) * 1.1 * a * a * max(dot(n.yz, d / r) * 0.7 + 0.3, 0.0);
  }
  return s;
}

varying vec3 vWP; varying vec3 vN; varying vec4 vPar;
void main(){
  bool front = gl_FrontFacing; if (uMirror < 0.0) front = !front;
  if (!front) discard;
  vec3 n = normalize(vN), V = normalize(cameraPosition - vWP);
  float seed = vPar.x, mat = vPar.y, gloss = 0.12;
  bool top = abs(n.y) > 0.5;
  vec2 uv = top ? vWP.xz : vec2(abs(n.x) > 0.5 ? vWP.z : vWP.x, vWP.y);                         // metres on the face
  vec3 col = vec3(0.0), emis = vec3(0.0);
  if (mat < 0.5) {                                                                             // concrete: panels with seams, stains that run down, a painted band
    col = vec3(0.15, 0.155, 0.16) * (0.62 + 0.45 * vn(uv * 1.7 + seed * 9.0) + 0.1 * vn(uv * 9.0));
    vec2 pq = abs(fract(uv / vec2(2.4, 3.6)) - 0.5);
    col *= 0.8 + 0.2 * smoothstep(0.0, 0.012, 0.5 - max(pq.x, pq.y));
    if (!top) { col *= 1.0 - 0.45 * smoothstep(0.45, 0.9, vn(vec2(uv.x * 3.0, uv.y * 0.22) + seed)); col = mix(col, col * vec3(0.45, 0.62, 0.55), step(fract(uv.y / 3.6), 0.3)); }
  } else if (mat < 1.5) {                                                                      // floor tiles, wet
    vec2 tq = abs(fract(uv / 0.6) - 0.5);
    col = mix(vec3(0.045), vec3(0.12, 0.125, 0.13), mod(floor(uv.x / 0.6) + floor(uv.y / 0.6), 2.0)) * (0.7 + 0.5 * vn(uv * 3.0));
    col *= 0.7 + 0.3 * smoothstep(0.0, 0.03, 0.5 - max(tq.x, tq.y)); gloss = 0.8;
  } else if (mat < 2.5) { col = vec3(0.075, 0.08, 0.085) * (0.85 + 0.25 * vn(uv * 5.0 + seed * 30.0)); gloss = 0.5; }   // dark metal
  else if (mat < 3.5) emis = pal(vPar.z) * vPar.w;                                             // a tube or a lamp
  else if (mat < 4.5) { col = vec3(0.045, 0.075, 0.07) * (0.7 + 0.4 * vn(uv * 4.0 + seed)); gloss = 0.35; }          // a painted door
  else {                                                                                       // a sign: rows of glyphs
    float cs = 0.4; vec2 gp = vec2(uv.x, -uv.y), c = gp / cs, id = floor(c), f2 = fract(c);
    float chg = floor(uTime * (0.3 + 0.8 * h21(id + seed)) + h21(id * 1.7 + seed) * 9.0);
    float gl = glyph(vec2(f2.x, 1.0 - f2.y), floor(h21(id + vec2(chg * 3.1, seed * 19.0)) * 64.0), dFdx(gp) / cs * vec2(1.0, -1.0), dFdy(gp) / cs * vec2(1.0, -1.0));
    col = vec3(0.012); emis = pal(vPar.z) * vPar.w * (gl * 1.7 + 0.05);
  }
  vec3 light = uFogCol * 1.5 + setLight(vWP, n);
  if (!indoors(vWP)) light += C_FLASH * uFlash * (0.2 + 0.8 * max(dot(n, uFlashDir), 0.0)) + C_LAMP * exp(-max(vWP.y, 0.0) / 14.0) * 0.1 + C_GLOW * 0.03 * max(n.y, 0.0);
  vec3 R = reflect(-V, n); float fres = pow(1.0 - clamp(dot(n, V), 0.0, 1.0), 4.0);
  vec3 spec = setLight(vWP + R * 1.6, R) * gloss * (0.2 + 0.8 * fres);                           // a wet or polished face throws the lamps back
  gl_FragColor = vec4(applyFog(col * light + spec * 0.4 + emis, vWP), 1.0);
}`,null,{side:2}),oe=[],se=N(1511),T=(e,t,n,r,i,a,o,s,c)=>oe.push([(e+t)/2,n,(i+a)/2,t-e,r-n,a-i,se(),o,s||0,c||0,1e7,1e7]),E=525.4,k=534.4,A=-376.5,P=-367.5;T(528.4,531.4,-.02,.04,-367.3,-349,1),T(528.2,531.6,2.8,3,-367.3,-349,0),T(528.2,528.4,0,2.8,-367.3,-349,0),T(531.4,531.6,0,2.8,-367.3,-349,0),T(528.4,529,0,2.8,-349.2,-349,0),T(530.8,531.4,0,2.8,-349.2,-349,0),T(529,530.8,2.3,2.8,-349.2,-349,0),T(528.92,529,0,2.38,-349.02,-348.78,2),T(530.8,530.88,0,2.38,-349.02,-348.78,2),T(528.92,530.88,2.3,2.38,-349.02,-348.78,2),T(530.84,530.9,0,2.3,-348.8,-347.05,4),T(529.6,530.2,2.52,2.66,-348.78,-348.6,3,0,7);for(let e=0;e<6;e++)T(529.2,530.6,2.72,2.78,-350.64-3.1*e,-350.56-3.1*e,3,e%2+1,3.4);T(528.4,528.46,1.45,2.3,-353.7,-351.5,5,2,3),T(531.34,531.4,1.5,2.3,-359.3,-357.2,5,1,3),T(528.4,528.46,1.5,2.25,-364.9,-363,5,3,3),T(528.4,528.45,0,2.1,-357.3,-356.3,4),T(531.35,531.4,0,2.1,-354.4,-353.4,4),T(531.35,531.4,0,2.1,-363.6,-362.6,4),T(531.12,531.3,2.55,2.7,-367.3,-349.2,2),T(528.5,528.62,2.6,2.7,-367.3,-349.2,2),T(531,531.4,0,.5,-351.9,-351.3,2),T(528.4,528.8,0,.7,-360.6,-359.9,2),T(528.4,528.75,0,.4,-366.2,-365.5,2),T(525.1999999999999,534.6,0,186,-376.7,A,0),T(k,534.6,0,186,A,P,0),T(525.1999999999999,E,0,186,A,P,0),T(E,528.4,0,186,P,-367.3,0),T(531.4,k,0,186,P,-367.3,0),T(528.4,531.4,2.8,186,P,-367.3,0),T(E,k,-.02,.05,A,P,1);let L=9/7;for(let e=7;e<1448;e++){let t=Math.floor(e/7)%4,n=(e%7+.5)*L,r=(e+1)*.1285714285714286;if(r>185.6)break;t===0?(T(E+n-L/2,E+n+L/2,r-.16,r,-368.8,P,2),T(E+n-L/2,E+n+L/2,r,r+.95,-368.86,-368.8,2)):t===1?(T(533.1,k,r-.16,r,P-n-L/2,P-n+L/2,2),T(533.1-.06,533.1,r,r+.95,P-n-L/2,P-n+L/2,2)):t===2?(T(k-n-L/2,k-n+L/2,r-.16,r,A,-375.2,2),T(k-n-L/2,k-n+L/2,r,r+.95,-375.2,-375.14,2)):(T(E,526.6999999999999,r-.16,r,A+n-L/2,A+n+L/2,2),T(526.6999999999999,526.7599999999999,r,r+.95,A+n-L/2,A+n+L/2,2))}for(let[e,t,n]of[[526.85,-375.05,1],[526.85,-368.95,2],[532.95,-368.95,1],[532.95,-375.05,2]])T(e-.035,e+.035,.3,185.4,t-.035,t+.035,3,n,3.2);let pe=532.8,R=-374.9,ge=-369.1;T(526.75,533.05,186,186.35,-375.15,R,0),T(526.75,533.05,186,186.35,ge,-368.85,0),T(526.75,527,186,186.35,R,ge,0),T(pe,533.05,186,186.35,R,ge,0);for(let[e,t]of[[526.85,-375.04999999999995],[532.9,-375.04999999999995],[526.85,-369],[532.9,-369]])T(e,e+.06,186.35,187.25,t,t+.06,2);T(526.85,532.9599999999999,187.2,187.25,-375.04999999999995,-374.98999999999995,2),T(526.85,532.9599999999999,187.2,187.25,-369,-368.94,2),T(532.9,532.9599999999999,187.2,187.25,-375.04999999999995,-368.94,2),T(526.37,526.43,186,188,-368.63,-368.57,2),T(526.3,526.5,188,188.25,-368.7,-368.5,3,4,8),T(518.57,518.63,186,188,-360.13,-360.07,2),T(518.5,518.7,188,188.25,-360.2,-360,3,4,8),T(521.57,521.63,186,188,-371.33,-371.27,2),T(521.5,521.7,188,188.25,-371.4,-371.2,3,4,8),T(516.6,518.6,0,1.25,-344.3,-343.2,2),T(516.55,518.65,1.25,1.33,-344.35,-343.15,2),T(538.2,540.2,0,1.25,-348.8,-347.7,2),T(538.15,540.25,1.25,1.33,-348.85,-347.65,2),T(520.5,523,2.6,3.5,-343.22,-343.12,5,2,4),T(520.4,523.1,3.5,3.56,-343.3,-343.1,3,2,4),T(520.4,523.1,2.54,2.6,-343.3,-343.1,3,2,4),T(541,543.2,2.4,3.2,-348.88,-348.78,5,3,3.5),T(521,522,3.2,3.9,-348.85,-348.25,2),T(534.5,535.5,3.4,4.1,-348.85,-348.25,2),T(526,527,3,3.7,-343.75,-343.15,2),T(513.6,550.9,4.4,4.52,-348.84,-348.72,2),T(513.6,550.9,5,5.1,-343.26,-343.16,2),T(525,525.14,0,14,-348.86,-348.72,2),T(532.6,532.74,0,14,-343.28,-343.14,2),T(531.6,532.4,0,.6,-348.75,-348.05,2),T(531.7,532.3,.6,1.1,-348.7,-348.1,2),T(519.3,519.7,3.3,3.42,-348.86,-348.5,3,0,6),T(519.46,519.54,3.42,3.5,-348.88,-348.5,2),T(486.5,513.5,9.2,9.6,-152.2,-147.8,0),T(486.3,513.7,13.6,13.8,-152.5,-147.5,2);for(let e of[487,512])T(e,e+1,0,9.2,-150.6,-149.4,0),T(e+.35,e+.65,9.6,13.6,-150.15,-149.85,2);for(let e=0;e<=10;e++){let t=487.5+2.5*e;T(t-.04,t+.04,9.6,13.6,-148.07,-147.93,2),T(t-.025,t+.025,9.6,10.7,-152.03,-151.97,2)}T(487.5,512.5,10.66,10.72,-152.04,-151.96,2),T(487.5,512.5,9.6,9.68,-148.07,-147.93,2),T(487.5,512.5,13.52,13.6,-148.07,-147.93,2),T(488.5,511.5,13.5,13.56,-150.1,-149.9,3,4,2.6);let B=j(me,oe.length,c);B.instanceCount=ne(B,oe,0,oe.length,0);for(let e in B.attributes)B.attributes[e].isInstancedBufferAttribute&&(B.attributes[e].needsUpdate=!0);let be=I(B,ie);F.uHoleA.value[0].set(528.95,-.5,-349.25),F.uHoleB.value[0].set(530.85,2.33,-348.55),F.uHoleA.value[1].set(527,185.5,R),F.uHoleB.value[1].set(pe,186.5,ge),F.uInA.value.set(513.55,-1,-386.45),F.uInB.value.set(550.95,185.95,-348.95);let V=(e,t,n,r,i,a,o,s,c)=>{F.uPL.value[e].set(t,n,r,i),F.uPLc.value[e].set(a,o,s,c)},xe=null,Ce=e=>{xe!==e&&(xe=e,e?(V(0,518.6,188.2,-360.1,10,1.3,1.7,1.5,0),V(1,526.4,188,-368.6,9,1.1,1.5,1.3,0),V(3,521.6,188.2,-371.3,9,1,1.3,1.15,0),V(4,0,-99,0,1,0,0,0,0)):(V(0,529.9,2.5,-348.1,9,2.6,1.5,.6,0),V(1,521.75,3,-344,11,2.6,.6,1.6,0),V(3,542.1,2.8,-348,7,.5,1.6,.7,0),V(4,519.5,3.3,-348.5,10,1.7,1.5,1,0)))};V(2,0,-99,0,3.2,0,0,0,2),V(4,0,-99,0,1,0,0,0,0),V(5,0,-99,0,1,0,0,0,0),Ce(!0),F.uPLn.value=6;let G=ve(5,-4),we=G.vents.length;G.vents.push([522.5,.1,-346.8,1],[535,.1,-345.2,1],[528.2,2.3,-348.6,.5]),v(),i.push({x:509.3,z:-331,a:-Math.PI/2,seed:.5,brake:1});let Te=()=>{fe.remove(be),B.dispose(),ie.dispose();for(let e=0;e<2;e++)F.uHoleA.value[e].set(1e9,1e9,1e9),F.uHoleB.value[e].set(-1e9,-1e9,-1e9);F.uInA.value.set(1e9,1e9,1e9),F.uInB.value.set(-1e9,-1e9,-1e9),F.uPLn.value=0,G.vents.length=we,v(),i.length=0},q=[.012,1.572,.186],Ee=`
vec3 pal(float i){ return i < 0.5 ? vec3(1.0, 0.62, 0.30) : i < 1.5 ? vec3(0.25, 0.85, 1.0) : i < 2.5 ? vec3(1.0, 0.20, 0.55) : i < 3.5 ? vec3(0.30, 1.0, 0.45) : vec3(0.85, 0.95, 0.90); }
// the light of the set at p: the tubes of the corridor, the lamps of the stairwell, and the local lamps
vec3 setLight(vec3 p, vec3 n){
  vec3 s = localLight(p, n);
  if (p.x > 528.0 && p.x < 532.0 && p.z > -367.6 && p.z < -348.8 && p.y < 3.1) {              // corridor: a tube every 3.1 m
    float k = floor((-350.6 - p.z) / 3.1 + 0.5);
    for (float j = -1.0; j < 1.5; j += 1.0) {
      float kk = k + j; if (kk < 0.0 || kk > 5.0) continue;
      vec3 d = vec3(529.9, 2.7, -350.6 - 3.1 * kk) - p; float r = length(d), a = max(1.0 - r / 6.5, 0.0);
      s += pal(mod(kk, 2.0) + 1.0) * 2.0 * a * a * max(dot(n, d / r) * 0.7 + 0.3, 0.0);
    }
  } else if (p.x > 525.3 && p.x < 534.5 && p.z > -376.6 && p.z < -367.4 && p.y < 186.4) {     // stairwell: four tubes of light stand in its well, from the floor to the roof
    for (int j = 0; j < 4; j++) {
      vec2 d = vec2(j < 2 ? 526.85 : 532.95, (j == 0 || j == 3) ? -375.05 : -368.95) - p.xz; float r = length(d), a = max(1.0 - r / 9.0, 0.0);
      s += pal(j == 0 || j == 2 ? 1.0 : 2.0) * 0.9 * a * a * max(dot(n.xz, d / r) * 0.7 + 0.3, 0.0);
    }
  } else if (abs(p.x - 500.0) < 14.0 && p.z > -153.0 && p.z < -147.0 && p.y > 8.9 && p.y < 14.0) {     // the footbridge: one long lamp under its roof
    vec2 d = vec2(13.5 - p.y, -150.0 - p.z); float r = length(d), a = max(1.0 - r / 6.0, 0.0);
    s += pal(4.0) * 1.1 * a * a * max(dot(n.yz, d / r) * 0.7 + 0.3, 0.0);
  }
  return s;
}

varying vec3 vWP; varying vec4 vFig; varying vec4 vFig2;
float gT, gSeed, gKind, gArm, gArmL, gTel, gHat;
vec2 gLean, gYaw, gNod;                                                                        // cosine and sine of the lean of the body, and of the turn and the nod of the head
const vec3 FLP = vec3(${q[0]}, ${q[1]}, ${q[2]});
float sdCap(vec3 p, vec3 a, vec3 b, float r){ vec3 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)) - r; }
float sdEll(vec3 p, vec3 c, vec3 r){ p -= c; float k0 = length(p / r), k1 = length(p / (r * r)); return k0 * (k0 - 1.0) / max(k1, 1e-4); }
float sdBox(vec3 p, vec3 b, float r){ vec3 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r; }
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
// a standing person, 1.8 m, facing +z. Returns the distance and the material:
// 0 dark cloth, 1 skin, 2 white cloth, 3 hat or hair, 5 paper, 6 metal, 7 a lit screen
vec2 person(vec3 p){
  float cook = step(0.5, gKind), m = cook * 2.0;
  p.yz = vec2(p.y * gLean.x - p.z * gLean.y, p.z * gLean.x + p.y * gLean.y);                  // some lean back against the wall
  p.x -= sin(uTime * 0.9 + gSeed * 40.0) * 0.006 * p.y;                                       // a slow sway
  vec3 ps = vec3(abs(p.x), p.yz);
  float d = sdCap(p, vec3(-0.158, 1.435, -0.012), vec3(0.158, 1.435, -0.012), 0.062);          // shoulders
  d = smin(d, sdEll(p, vec3(0.0, 1.27, 0.0), vec3(0.168, 0.2, 0.105)), 0.05);                 // chest
  d = smin(d, sdEll(p, vec3(0.0, 1.03, 0.004), vec3(0.152, 0.2, 0.1)), 0.05);                 // belly and hips
  if (cook > 0.5) d = smin(d, sdBox(p - vec3(0.0, 0.82, 0.07), vec3(0.14, 0.3, 0.018), 0.025), 0.03);   // the apron, from the waist to the knee
  else {
    float yy = clamp((1.25 - p.y) / 0.85, 0.0, 1.0);                                          // a long coat
    float coat = (length(p.xz / vec2(mix(0.168, 0.215, yy), mix(0.105, 0.15, yy))) - 1.0) * 0.105;
    d = smin(d, max(coat, max(0.4 - p.y, p.y - 1.25)), 0.04);
    float col = length(vec2(length((p.xz - vec2(0.0, -0.012)) * vec2(1.0, 1.12)) - 0.08, p.y - 1.5)) - 0.021;   // its collar, turned up
    d = smin(d, max(col, p.z - 0.05), 0.02);
  }
  float legs = min(sdCap(ps, vec3(0.088, 0.95, 0.0), vec3(0.092, 0.1, 0.0), 0.068), sdEll(ps, vec3(0.092, 0.042, 0.045), vec3(0.05, 0.044, 0.125)));
  if (legs < d) m = 0.0;
  d = smin(d, legs, 0.02);
  // arms: down with the hands in the pockets, or up to a telephone, or up to the cigarette
  vec3 eR = mix(vec3(0.255, 1.16, -0.03), cook > 0.5 ? vec3(0.25, 1.25, 0.1) : vec3(0.255, 1.13, 0.05), gArm);
  vec3 wR = mix(vec3(0.2, 0.95, 0.07), cook > 0.5 ? vec3(0.05, 1.468, 0.172) : vec3(0.11, 1.22, 0.25), gArm);
  vec3 eL = mix(vec3(-0.255, 1.16, -0.03), vec3(-0.27, 1.26, 0.09), gArmL), wL = mix(vec3(-0.2, 0.95, 0.07), vec3(-0.06, 1.5, 0.19), gArmL);
  float arms = min(min(sdCap(p, vec3(0.205, 1.43, -0.012), eR, 0.052), sdCap(p, eR, wR, 0.043)), min(sdCap(p, vec3(-0.205, 1.43, -0.012), eL, 0.052), sdCap(p, eL, wL, 0.043)));
  if (arms < d) m = cook * 2.0;
  d = smin(d, arms, 0.025);
  if (cook > 0.5) {                                                                           // his hands: one holds the lighter, the other shields the flame
    float hands = sdEll(p, wR + mix(vec3(0.0, -0.06, 0.012), vec3(-0.03, 0.035, 0.018), gArm), vec3(0.034, 0.036, 0.03));
    float left = sdEll(p, wL + vec3(0.0, -0.06, 0.012), vec3(0.03, 0.05, 0.035));
    vec3 v = p - FLP;
    if (gArm > 0.9) {                                                                         // a fist round the lighter: four fingers, and the thumb on its wheel
      float yi = clamp(floor((v.y + 0.09) / 0.016 + 0.5), 0.0, 3.0); vec3 w = v - vec3(0.0, -0.09 + 0.016 * yi, 0.0);
      hands = smin(sdEll(v, vec3(0.008, -0.068, 0.004), vec3(0.03, 0.034, 0.026)), min(sdCap(w, vec3(0.034, 0.0, 0.012), vec3(0.012, 0.0, 0.034), 0.0085), sdCap(w, vec3(0.012, 0.0, 0.034), vec3(-0.011, 0.0, 0.021), 0.0082)), 0.012);
      hands = smin(hands, sdCap(v, vec3(0.03, -0.05, 0.012), vec3(0.012, -0.021, 0.008), 0.0095), 0.008);
    }
    if (gArmL > 0.9) {                                                                        // the other hand stands beside the flame, its fingers bent round the front
      float yi = clamp(floor((v.y + 0.04) / 0.0185 + 0.5), 0.0, 3.0); vec3 w = v - vec3(0.0, -0.04 + 0.0185 * yi, 0.0);
      left = smin(sdEll(v, vec3(-0.05, -0.018, 0.0), vec3(0.012, 0.04, 0.034)), min(sdCap(w, vec3(-0.05, 0.0, 0.03), vec3(-0.036, 0.004, 0.062), 0.0088), sdCap(w, vec3(-0.036, 0.004, 0.062), vec3(-0.006, 0.007, 0.073), 0.0082)), 0.006);
      left = smin(left, sdCap(v, vec3(-0.048, 0.02, -0.02), vec3(-0.03, 0.045, 0.002), 0.0105), 0.008);
    }
    hands = min(hands, left);
    if (hands < d) m = 1.0;
    d = smin(d, hands, 0.012);
    if (gArm > 0.9) { float lt = sdBox(p - vec3(0.012, 1.53, 0.186), vec3(0.0105, 0.022, 0.006), 0.001); if (lt < d) m = 6.0; d = min(d, lt); }
  } else if (gTel > 0.5) {
    float hand = sdEll(p, wR + vec3(-0.005, 0.05, 0.015), vec3(0.03, 0.045, 0.028));
    if (hand < d) m = 1.0;
    d = smin(d, hand, 0.01);
    vec3 q = p - vec3(0.1, 1.31, 0.285); q.yz = vec2(q.y * 0.88 + q.z * 0.48, q.z * 0.88 - q.y * 0.48);
    float ph = sdBox(q, vec3(0.034, 0.07, 0.0035), 0.002);
    if (ph < d) m = q.z < 0.0 ? 7.0 : 0.0;
    d = min(d, ph);
  }
  if (length(p - vec3(0.0, 1.72, 0.01)) - 0.37 < d) {                                         // the head, only where the ray is near it
    vec3 q = p - vec3(0.0, 1.52, 0.0);
    q.xz = vec2(q.x * gYaw.x - q.z * gYaw.y, q.z * gYaw.x + q.x * gYaw.y);
    q.yz = vec2(q.y * gNod.x + q.z * gNod.y, q.z * gNod.x - q.y * gNod.y);
    vec3 qs = vec3(abs(q.x), q.yz);
    float head = sdEll(q, vec3(0.0, 0.155, -0.005), vec3(0.077, 0.1, 0.094));                  // skull
    head = smin(head, sdEll(q, vec3(0.0, 0.09, 0.03), vec3(0.058, 0.076, 0.066)), 0.035);     // face and jaw
    head = smin(head, sdCap(q, vec3(0.0, 0.15, 0.086), vec3(0.0, 0.116, 0.112), 0.0105), 0.012);    // nose
    head = smin(head, sdEll(qs, vec3(0.03, 0.173, 0.081), vec3(0.03, 0.008, 0.012)), 0.014);    // brows
    head = smin(head, sdEll(q, vec3(0.0, 0.068, 0.083), vec3(0.021, 0.008, 0.011)), 0.01);       // lips
    head = -smin(-head, length(qs - vec3(0.031, 0.148, 0.09)) - 0.017, 0.012);                // the hollows of the eyes
    head = min(head, sdEll(qs, vec3(0.078, 0.13, 0.0), vec3(0.011, 0.028, 0.018)));           // ears
    head = smin(head, sdCap(p, vec3(0.0, 1.44, -0.012), vec3(0.0, 1.575, 0.0), 0.046), 0.02); // neck
    if (head < d) m = q.y > 0.172 + (q.z < 0.0 ? 1.15 : 0.6) * q.z ? 3.0 : 1.0;               // hair above the line of the brow and the ears, and down to the nape
    d = smin(d, head, 0.015);
    if (cook > 0.5) {                                                                         // the cook: a tall cap, and a cigarette
      float cap = smin(max(length(q.xz - vec2(0.0, -0.005)) - 0.092, abs(q.y - 0.24) - 0.04), sdEll(q, vec3(0.0, 0.335, -0.008), vec3(0.118, 0.075, 0.118)), 0.03);
      if (cap < d) m = 2.0;
      d = min(d, cap);
      float cig = sdCap(q, vec3(0.0, 0.065, 0.085), vec3(0.0, 0.058, 0.178), 0.0042);
      if (cig < d) m = 5.0;
      d = min(d, cig);
    } else if (gHat > 0.5) {                                                                  // a hat with a brim
      float hat = min(max(length(q.xz - vec2(0.0, 0.012)) - 0.168, abs(q.y - 0.214) - 0.005),
        max(length((q.xz - vec2(0.0, 0.004)) * vec2(1.0, 0.92)) - mix(0.096, 0.084, clamp((q.y - 0.214) / 0.1, 0.0, 1.0)), abs(q.y - 0.265) - 0.05)) - 0.007;
      if (hat < d) m = 3.0;
      d = min(d, hat);
    }
  }
  return vec2(d, m);
}
// a cat at a trot, half a metre long, facing +z. Material 4: black fur
vec2 cat(vec3 p){
  float ph = gT * 17.0;
  p.y -= 0.005 * sin(ph * 2.0);
  float d = sdEll(p, vec3(0.0, 0.215, 0.0), vec3(0.068, 0.076, 0.19));
  d = smin(d, length(p - vec3(0.0, 0.235, 0.15)) - 0.062, 0.04);
  vec3 hp = p - vec3(0.0, 0.3, 0.235);
  hp.xz = vec2(hp.x * gYaw.x - hp.z * gYaw.y, hp.z * gYaw.x + hp.x * gYaw.y);               // it turns its head to you
  vec3 hs = vec3(abs(hp.x), hp.yz);
  float head = smin(sdEll(hp, vec3(0.0), vec3(0.057, 0.052, 0.057)), length(hp - vec3(0.0, -0.016, 0.047)) - 0.027, 0.02);
  head = smin(head, sdCap(hs, vec3(0.033, 0.036, -0.004), vec3(0.047, 0.086, -0.012), 0.0105), 0.018);
  d = smin(d, head, 0.03);
  for (int i = 0; i < 4; i++) {                                                               // four legs: the diagonal pairs move together
    float sx = i < 2 ? 0.043 : -0.043, fz = (i == 0 || i == 2) ? 0.13 : -0.13, a = ph + ((i == 0 || i == 3) ? 0.0 : 3.1416);
    d = smin(d, sdCap(p, vec3(sx, 0.16, fz), vec3(sx, 0.02 + 0.04 * max(cos(a), 0.0), fz + 0.07 * sin(a)), 0.019), 0.02);
  }
  float sw = 0.03 * sin(gT * 5.0);
  d = smin(d, min(sdCap(p, vec3(0.0, 0.23, -0.18), vec3(sw, 0.34, -0.29), 0.017), sdCap(p, vec3(sw, 0.34, -0.29), vec3(sw * 2.0, 0.47, -0.3), 0.014)), 0.02);
  return vec2(d, 4.0);
}
vec2 fig(vec3 p){ return gKind > 1.5 ? cat(p) : person(p); }
void main(){
  gKind = vFig2.x; gT = uTime - vFig2.y; gSeed = vFig2.z;
  float u = fract(gT / 3.2), sc = vFig2.w, isCat = step(1.5, gKind), isCook = step(0.5, gKind) * (1.0 - isCat);
  float c = cos(vFig.w), s = sin(vFig.w);
  vec3 rd = normalize(vWP - cameraPosition), lo = cameraPosition - vFig.xyz;
  lo = vec3(lo.x * c - lo.z * s, lo.y, lo.x * s + lo.z * c) / sc;
  vec3 ld = vec3(rd.x * c - rd.z * s, rd.y, rd.x * s + rd.z * c);
  gTel = gKind < 0.5 ? step(0.62, fract(gSeed * 7.3)) : 0.0;                                   // some hold a telephone
  gHat = step(0.4, fract(gSeed * 5.1));
  gArm = isCook > 0.5 ? smoothstep(0.0, 0.14, u) * (1.0 - smoothstep(0.62, 0.78, u)) : gTel;   // the cook lifts the lighter to his mouth
  gArmL = isCook > 0.5 ? smoothstep(0.02, 0.16, u) * (1.0 - smoothstep(0.5, 0.62, u)) : 0.0;   // and shields the flame with his other hand
  float lean = gKind < 0.5 ? 0.11 * step(0.35, fract(gSeed * 3.3)) : 0.0;
  gLean = vec2(cos(lean), sin(lean));
  float watch = gKind < 0.5 ? step(fract(gSeed * 9.7), 0.55) * (1.0 - gTel) : isCat;           // the cat and some of the people turn their heads to the camera
  float yaw = clamp(atan(lo.x, lo.z), -1.15, 1.15) * watch * (1.0 - smoothstep(5.0, 9.0, length(lo.xz)));
  gYaw = vec2(cos(yaw), sin(yaw));
  gNod = vec2(cos(gTel * 0.42), sin(gTel * 0.42));
  vec3 hb = mix(vec3(0.5, 1.1, 0.55), vec3(0.25, 0.31, 0.5), isCat), bc = vec3(0.0, hb.y, 0.0);
  vec3 inv = 1.0 / ld, t0 = (bc - hb - lo) * inv, t1 = (bc + hb - lo) * inv, tn = min(t0, t1), tf = max(t0, t1);
  float t = max(max(tn.x, max(tn.y, tn.z)), 0.0), tEnd = min(tf.x, min(tf.y, tf.z)), m = -1.0;
  for (int i = 0; i < 80; i++) {
    if (t > tEnd) break;
    vec2 h = fig(lo + ld * t);
    if (h.x < 0.0004 * t + 0.0002) { m = h.y; break; }
    t += h.x * 0.9;
  }
  if (m < 0.0) discard;
  vec3 lp = lo + ld * t; vec2 e = vec2(0.0015, -0.0015);
  vec3 ln = normalize(e.xyy * fig(lp + e.xyy).x + e.yyx * fig(lp + e.yyx).x + e.yxy * fig(lp + e.yxy).x + e.xxx * fig(lp + e.xxx).x);
  float occ = 0.0, wgt = 1.0;
  for (int i = 0; i < 3; i++) { float hh = 0.012 + 0.045 * float(i); occ += (hh - fig(lp + ln * hh).x) * wgt; wgt *= 0.6; }
  float ao = clamp(1.0 - 2.6 * occ, 0.45, 1.0);                                                // creases and the space under the chin stay dark
  vec3 n = vec3(ln.x * c + ln.z * s, ln.y, ln.z * c - ln.x * s), wp = cameraPosition + rd * t * sc, V = -rd;
  vec3 alb = m < 0.5 ? vec3(0.03, 0.033, 0.036) * (0.6 + 1.2 * fract(gSeed * 3.7)) : m < 1.5 ? vec3(0.26, 0.17, 0.125) : m < 2.5 ? vec3(0.42, 0.42, 0.39) * (0.86 + 0.14 * vn(lp.xy * 38.0))
    : m < 3.5 ? vec3(0.016) : m < 4.5 ? vec3(0.012) : m < 5.5 ? vec3(0.55) : m < 6.5 ? vec3(0.13, 0.12, 0.09) : vec3(0.0);
  vec3 light = uFogCol * 1.2 + setLight(wp, n);
  if (!indoors(wp)) light += C_FLASH * uFlash * (0.2 + 0.8 * max(dot(n, uFlashDir), 0.0)) + C_LAMP * exp(-max(wp.y, 0.0) / 14.0) * 0.1 + C_GLOW * 0.03 * max(n.y, 0.0);
  vec3 dW = uPL[2].xyz - wp; float r = length(dW);
  if (isCook > 0.5 && r < 0.9) {                                                              // his own flame: it falls off fast, and his hands throw shadows on his face
    vec3 l = FLP - lp; float mx = length(l) - 0.012, tt = 0.005 + 0.006 * h21(gl_FragCoord.xy + fract(uTime) * 61.0), sh = 1.0; l = normalize(l);
    for (int i = 0; i < 26; i++) {
      if (tt > mx) break;
      float hh = fig(lp + l * tt).x;
      if (hh < 0.0004) { sh = 0.0; break; }
      sh = min(sh, 9.0 * hh / tt); tt += clamp(hh, 0.003, 0.02);
    }
    float nl = dot(n, dW / max(r, 1e-3));
    light += uPLc[2].rgb * (1.9 / (1.0 + r * r / 0.012) * clamp(sh, 0.0, 1.0) * max(nl * 0.75 + 0.25, 0.0) - pow(max(1.0 - r / uPL[2].w, 0.0), 2.0) * max(nl * 0.8 + 0.2, 0.0));
  }
  float fres = pow(1.0 - clamp(dot(n, V), 0.0, 1.0), 3.0);
  vec3 col = (alb * light + (m > 3.5 && m < 4.5 ? light * (0.035 + 0.32 * fres) : vec3(0.0))      // wet fur shines where a lamp reaches it
    + setLight(wp + n * 0.6, -V) * fres * 0.18 + uFogCol * fres * 1.5) * ao;
  if (m > 6.5) col = vec3(0.5, 0.8, 1.0) * 1.6;
  float zv = -(viewMatrix * vec4(wp, 1.0)).z;
  gl_FragDepth = ((uNF.y + uNF.x) - 2.0 * uNF.y * uNF.x / zv) / (uNF.y - uNF.x) * 0.5 + 0.5;
  gl_FragColor = vec4(applyFog(col, wp), 1.0);
}`,Oe=le(`
attribute vec4 iFig; attribute vec4 iFig2;          // feet x, y, z + heading; kind (0 passer-by, 1 cook, 2 cat), start of its loop on the world clock, seed, scale
varying vec3 vWP; varying vec4 vFig; varying vec4 vFig2;
void main(){
  if (uMirror < 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }                     // figures are not in the mirror picture of the street
  vec3 lp = position * (iFig2.x > 1.5 ? vec3(0.5, 0.62, 1.0) : vec3(1.0, 2.2, 1.1)) * iFig2.w;
  float c = cos(iFig.w), s = sin(iFig.w);
  vWP = vec3(lp.x * c + lp.z * s, lp.y, lp.z * c - lp.x * s) + iFig.xyz;
  vFig = iFig; vFig2 = iFig2;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWP, 1.0);
}`,Ee,null,{side:1}),ke=le(`
attribute vec4 iG; attribute vec4 iGc;              // place + size, colour + shape (0 a point, 1 a flame)
varying vec2 vUv; varying vec4 vC;
void main(){
  vec4 mv = viewMatrix * vec4(iG.xyz, 1.0);
  mv.xy += position.xy * iG.w * (iGc.w > 0.5 ? vec2(0.5, 1.0) : vec2(1.0));
  gl_Position = uMirror < 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv;
  vUv = position.xy; vC = iGc;
}`,`
varying vec2 vUv; varying vec4 vC;
void main(){
  if (hidden()) discard;
  vec3 col;
  if (vC.w > 0.5) {                                                                           // a small flame: blue at its foot, a bright body that ends in a point
    float y = clamp(vUv.y * 0.5 + 0.5, 0.0, 1.0), x = abs(vUv.x) * 0.5;
    float wd = 0.62 * pow(y, 0.45) * (1.0 - y) + 0.004;
    float body = 1.0 - smoothstep(wd * 0.25, wd, x), foot = (1.0 - smoothstep(0.0, 0.22, y)) * (1.0 - smoothstep(0.02, 0.12, x));
    col = (vec3(4.2, 2.1, 0.55) * body * smoothstep(0.02, 0.2, y) + vec3(0.3, 0.7, 2.4) * foot + vec3(1.2, 0.5, 0.12) * exp(-dot(vUv, vUv) * 3.0) * 0.25) * vC.r;
  } else col = vC.rgb * (exp(-dot(vUv, vUv) * 9.0) + 0.12 * exp(-dot(vUv, vUv) * 1.6));
  gl_FragColor = vec4(col, 1.0);
}`,null,ye),je=2.4,Ne=3.2,Pe=e=>e-Math.floor(e),Fe=Se.loop-5.7,X=[[527.75,0,-348.35,-.52,1,Fe+6.05,.3,1],[515,186,-362.3,2.396,1,Fe+15.65,.3,1],[518.2,0,-348.3,.5236,2,Fe+4.7,.5,1.15],[521.95,186,-366.99,-2.618,2,Fe+12.93,.5,1.15]];for(let e of X)e[4]===2&&e.push(e[0],e[2]);for(let[e,t,n,r]of[[528.8,-351,1.4,.12],[528.85,-352.6,.6,.83],[528.8,-354.9,1.9,.52],[531,-350.3,-1.2,.38],[531,-356.1,-1.6,.91],[530.95,-357.3,-2.4,.22],[528.8,-359.4,1.3,.66],[531,-360.6,-1.5,.74],[528.85,-361.3,2.5,.47],[528.8,-364.3,1.2,.95],[531,-365.3,-1.9,.07]])X.push([e,.04,t,n,0,0,r,.94+.12*(r*13%1)]);let Ie=j(me,X.length,[[`iFig`,4],[`iFig2`,4]]),Le=j(_e,48,[[`iG`,4],[`iGc`,4]]),Re=Ie.attributes.iFig.array,ze=Ie.attributes.iFig2.array,Be=Le.attributes.iG.array,Ve=Le.attributes.iGc.array;X.forEach((e,t)=>{Re.set(e.slice(0,4),t*4),ze.set(e.slice(4,8),t*4)}),Ie.instanceCount=X.length;let He=I(Ie,Oe),Ue=I(Le,ke,12),We=(e,t,n,r)=>[e[0]+(t*Math.cos(e[3])+r*Math.sin(e[3]))*e[7],e[1]+n*e[7],e[2]+(r*Math.cos(e[3])-t*Math.sin(e[3]))*e[7]],Ge=e=>We(X[e],q[0],q[1],q[2]),Ke=e=>Pe((b.world-X[e][5])/Ne),qe=()=>{let e=0,t=(t,n,r,i,a,o)=>{Be.set([t[0],t[1],t[2],n],e*4),Ve.set([r,i,a,o],e*4),e++},n=null,r=1e9;X.forEach((e,i)=>{let a=b.world-e[5];if(e[4]===2){let n=2.2*je*Pe(a/je),r=Math.sin(e[3]),o=Math.cos(e[3]);e[0]=e[8]+r*n,e[2]=e[9]+o*n,Re[i*4]=e[0],Re[i*4+2]=e[2];let s=H.pos.x-e[0],c=H.pos.z-e[2],l=(s*o-c*r)/e[7],u=(s*r+c*o)/e[7],d=w(Math.atan2(l,u),-1.15,1.15)*(1-z(5,9,Math.hypot(l,u))),f=Math.cos(d),p=Math.sin(d);if(l*p+(u-.235)*f>.3*Math.hypot(l,u-.235))for(let n of[-.024,.024])t(We(e,n*f+.05*p,.312,.235+.05*f-n*p),.032,.6,1.8,.5,0)}else if(e[4]===1){let o=Pe(a/Ne),s=z(.17,.2,o)*(1-z(.47,.5,o)),c=.9+.1*Math.sin(b.world*33+i)*Math.sin(b.world*17),l=Ge(i),u=Math.hypot(l[0]-H.pos.x,l[1]-H.pos.y,l[2]-H.pos.z);s>.02&&(t([l[0],l[1]+.004,l[2]],.024,s*c,0,0,1),t(l,.075,.5*s*c,.25*s*c,.06*s*c,0),u<r&&(r=u,n=[l,s*c]));let d=o>.2&&o<.78?.5+1.5*z(.5,.56,o)*(1-z(.6,.66,o)):.3;t(We(e,0,1.578,.18),.014,5*d,1.2*d,.25*d,0)}else Pe(e[6]*7.3)>.62&&t(We(e,.1,1.33,.255),.1,.4,.64,.8,0)});let i=b.world-Ze;if(Math.abs(i)<.3){let e=Math.exp(-i*i/.006);t([494.6,.9,-199.3],.4+2.2*e,7*e,4.5*e,2*e,0)}if(i>0&&Pe(b.world*1.3)<.5)for(let e of[-.62,.62]){let n=Math.cos(Q.a),r=Math.sin(Q.a);t([Q.x-n*2.2-r*e,.75,Q.z-r*2.2+n*e],.22,5,2.2,.3,0)}n?(F.uPL.value[2].set(n[0][0],n[0][1],n[0][2],3.4),F.uPLc.value[2].set(3.4*n[1],1.8*n[1],.55*n[1],2)):F.uPL.value[2].y=-99,Le.instanceCount=e,Ie.attributes.iFig.needsUpdate=Le.attributes.iG.needsUpdate=Le.attributes.iGc.needsUpdate=!0},Je=()=>{fe.remove(He,Ue),Ie.dispose(),Le.dispose(),Oe.dispose(),ke.dispose()},Ye=Se.loop+53.6,Xe=Ye-32.66,Ze=Ye-34.45,Qe=le(`
attribute vec4 iA; attribute vec4 iB; attribute vec4 iC; attribute vec4 iV;   // rest centre + the time it broke; corners 0 and 1; corner 2, seed, kind (0 pane, 1 debris); velocity + spin
varying vec3 vWP; varying vec3 vN; varying vec3 vBary; varying vec2 vRest; varying float vTau; varying float vKind;
vec3 rotAx(vec3 v, vec3 a, float t){ float c = cos(t), s = sin(t); return v * c + cross(a, v) * s + a * dot(a, v) * (1.0 - c); }
void main(){
  float i = position.x, tau = uTime - iA.w, seed = iC.z;
  vec2 c2 = i < 0.5 ? iB.xy : i < 1.5 ? iB.zw : iC.xy;
  vBary = vec3(i < 0.5 ? 1.0 : 0.0, (i > 0.5 && i < 1.5) ? 1.0 : 0.0, i > 1.5 ? 1.0 : 0.0);
  vec3 loc = vec3(c2, 0.0), n = vec3(0.0, 0.0, 1.0), c = iA.xyz;
  vRest = c.xy + c2;
  if (tau > 0.0) {
    const float G = 11.0;
    float tl = (iV.y + sqrt(iV.y * iV.y + 2.0 * G * max(c.y - 0.04, 0.0))) / G, te = min(tau, tl);   // when it lands
    vec3 ax = normalize(vec3(h11(seed * 7.1) - 0.5, h11(seed * 3.3) - 0.5, h11(seed * 5.7) - 0.5) + 1e-3);
    vec3 fly = c + iV.xyz * te - vec3(0.0, 0.5 * G * te * te, 0.0);
    vec3 lf = rotAx(loc, ax, iV.w * te), nf = rotAx(n, ax, iV.w * te);
    float yaw = seed * 40.0, cy = cos(yaw), sy = sin(yaw), land = smoothstep(tl - 0.05, tl, tau);   // on the street it lies flat, and slides a little
    vec3 lg = vec3(c2.x * cy - c2.y * sy, 0.0, c2.x * sy + c2.y * cy);
    vec3 ground = vec3(fly.x, 0.04 + 0.03 * h11(seed * 9.9), fly.z) + vec3(iV.x, 0.0, iV.z) * 0.1 * (1.0 - exp(-5.0 * max(tau - tl, 0.0)));
    c = mix(fly, ground, land); loc = mix(lf, lg, land); n = normalize(mix(nf, vec3(0.0, 1.0, 0.0), land));
  }
  if (iC.w > 0.5) loc *= smoothstep(0.0, 0.1, tau);                    // debris comes out of the cars
  vWP = c + loc; vN = n; vTau = tau; vKind = iC.w;
  gl_Position = uMirror < 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(vWP, 1.0);
}`,`
varying vec3 vWP; varying vec3 vN; varying vec3 vBary; varying vec2 vRest; varying float vTau; varying float vKind;
void main(){
  if (hidden()) discard;
  vec3 n = normalize(vN), V = normalize(cameraPosition - vWP);
  if (dot(n, V) < 0.0) n = -n;
  float fres = pow(1.0 - clamp(dot(n, V), 0.0, 1.0), 4.0), F = 0.06 + 0.94 * fres;
  vec3 R = reflect(-V, n);
  vec3 col = envCol(R) * F * 2.0 + vec3(0.012, 0.03, 0.024);            // what it mirrors, and the green of thick glass
  float sp = pow(max(dot(R, vec3(0.169, 0.902, 0.338)), 0.0), 50.0) + pow(max(dot(R, vec3(-0.346, 0.634, -0.692)), 0.0), 50.0) + pow(max(dot(R, vec3(0.0, 0.2, 0.98)), 0.0), 30.0);
  col += (C_LAMP + vec3(0.5, 0.9, 0.75)) * sp * 1.6;                   // a piece that tumbles flashes when it mirrors a lamp
  col += C_FLASH * uFlash * (0.1 + 2.0 * pow(max(dot(R, uFlashDir), 0.0), 16.0));
  if (vKind < 0.5) {                                                   // signs are etched into the panes: they come back together with the glass
    float cs = 0.62; vec2 gp = vec2(vRest.x, -vRest.y), c = gp / cs, id = floor(c), f2 = fract(c);
    float on = step(0.45, h21(id * 1.3 + 7.0)) * step(mod(id.x, 3.0), 1.5);
    float gl = glyph(vec2(f2.x, 1.0 - f2.y), floor(h21(id + 3.7) * 64.0), dFdx(gp) / cs * vec2(1.0, -1.0), dFdy(gp) / cs * vec2(1.0, -1.0));
    col += vec3(0.25, 0.75, 0.5) * gl * on * 0.5;
  }
  float edge = 1.0 - smoothstep(0.0, 0.06, min(vBary.x, min(vBary.y, vBary.z)));
  if (vTau > 0.0) col += vec3(0.3, 0.6, 0.48) * edge * 0.55;         // a broken edge catches the light
  gl_FragColor = vec4(applyFog(col, vWP) - applyFog(vec3(0.0), vWP), 1.0);
}`,null,ye),$e=[];{let e=N(399957),t=2.5;for(let n=0;n<10;n++){let r=[];for(let i=0;i<=8;i++)for(let a=0;a<=6;a++){let o=a>0&&a<6&&i>0&&i<8;r.push([487.5+n*t+(a+(o?(e()-.5)*.7:0))*t/6,9.68+(i+(o?(e()-.5)*.7:0))*3.84/8])}let i=(t,n,r)=>{let i=(t[0]+n[0]+r[0])/3,a=(t[1]+n[1]+r[1])/3,o=i-500.3,s=a-11.6;if(Math.hypot(o,s)<1.4)return;let c=Math.exp(-(o*o)/25);$e.push([i,a,-148,Xe+Math.abs(o)/6.5+e()*.06,t[0]-i,t[1]-a,n[0]-i,n[1]-a,r[0]-i,r[1]-a,e(),0,o*.5*e()+(e()-.5)*5,(e()-.3)*7,2.5+4*e()+16*c*(.4+.6*e()),3+9*e()])};for(let t=0;t<8;t++)for(let n=0;n<6;n++){let a=r[t*7+n],o=r[t*7+n+1],s=r[(t+1)*7+n],c=r[(t+1)*7+n+1];e()<.5?(i(a,o,c),i(a,c,s)):(i(a,o,s),i(o,c,s))}}for(let t=0;t<380;t++){let t=e()*ce,n=3+9*e(),r=.05+.11*e(),i=e()*ce;$e.push([494.4+(e()-.5)*1.6,.6+.7*e(),-199.4+(e()-.5)*1.6,Ze,r*Math.cos(i),r*Math.sin(i),r*Math.cos(i+2.1),r*Math.sin(i+2.1),r*Math.cos(i+4.2),r*Math.sin(i+4.2),e(),1,Math.cos(t)*n,1+5*e(),Math.sin(t)*n,4+14*e()])}}let et=new s;et.setAttribute(`position`,new de([0,0,0,1,0,0,2,0,0],3));let tt=j(et,$e.length,[[`iA`,4],[`iB`,4],[`iC`,4],[`iV`,4]]);$e.forEach((e,t)=>{for(let n=0;n<4;n++)tt.attributes[[`iA`,`iB`,`iC`,`iV`][n]].array.set(e.slice(n*4,n*4+4),t*4)});for(let e of[`iA`,`iB`,`iC`,`iV`])tt.attributes[e].needsUpdate=!0;tt.instanceCount=$e.length;let nt=I(tt,Qe,11),Z={x:0,z:0,a:Math.PI/2,seed:.31,brake:0},Q={x:0,z:0,a:0,seed:.7,brake:0};i.push(Z,Q);let rt=ve(4,-2),it=[497.2,.9,-196.3,1],at=!1,ot=e=>{let t=b.world-Ze,n=t>0?1-Math.exp(-1.8*t):0,r=n/1.8;if(t<=0?(Z.x=494,Z.z=-201.1+15*t,Z.a=Math.PI/2,Q.x=493.8+13*t,Q.z=-198,Q.a=0):(Z.x=494+3.5*r,Z.z=-201.1+7*r,Z.a=Math.PI/2-.6*n,Q.x=493.8+9*r,Q.z=-198+5.5*r,Q.a=1.5*n),Z.brake=Q.brake=t>0?2:0,e>30&&e<36.6){let e=at&&Pe(b.world*1.3)<.5?1:0;V(4,497,7.5,-197.5,17,.5,.65,.55,0),V(5,Q.x-2.4*Math.cos(Q.a),1,Q.z-2.4*Math.sin(Q.a),7,2.4*e,1.1*e,.15*e,0)}else e>=36.6&&e<36.8&&(V(4,0,-99,0,1,0,0,0,0),V(5,0,-99,0,1,0,0,0,0));let i=t>0;if(i!==at&&(at=i,i?rt.vents.push(it):rt.vents.splice(rt.vents.indexOf(it),1),v()),e>26.5&&e<36)for(let e of re)Math.abs(e.x-497)<45&&Math.abs(e.z+200)<45&&(e.s=1e7)},st=()=>{at&&(rt.vents.splice(rt.vents.indexOf(it),1),v()),fe.remove(nt),tt.dispose(),et.dispose(),Qe.dispose()},ct=[`tick`,`horn`,`cat`,`lighter`,`glass`,`crash`,`crowd`,`powerdown`,`rewind`,`vo1`,`vo2`],lt=!1,ut=null,dt=null,ft=null,pt=null,mt=null,ht=null,gt=-1,_t=18,vt=0,yt=new W,bt=[1,1],xt=!1,St=e=>{let t=U.createBuffer(e.numberOfChannels,e.length,e.sampleRate);for(let n=0;n<e.numberOfChannels;n++)t.getChannelData(n).set(Float32Array.from(e.getChannelData(n)).reverse());return t},Ct=()=>{lt=!0,ut=x(1),ut.connect(r.nodes.out),dt=p(`lowpass`,18e3),h.disconnect(r.nodes.duck),C(h,dt,r.nodes.duck),ft=x(.84),r.nodes.music.disconnect(),C(r.nodes.music,ft,ut),pt=U.createWaveShaper();let e=new Float32Array(2049);for(let t=0;t<2049;t++){let n=(t/1024-1)*2,r=Math.abs(n);e[t]=Math.sign(n)*(r<=.8?r:.8+.19*Math.tanh((r-.8)/.19))}pt.curve=e,r.nodes.out.disconnect(),C(r.nodes.out,x(.5),pt,U.destination);for(let e of ct)fetch(`sounds/tour/`+e+`.mp3`,{cache:`no-store`}).then(e=>e.ok?e.arrayBuffer():Promise.reject()).then(e=>U.decodeAudioData(e)).then(t=>{r.buf[`t_`+e]=t,(e===`glass`||e===`crash`)&&(r.buf[`t_`+e+`R`]=St(t))}).catch(()=>{})},$=(e,t,n={})=>{let i=r.buf[`t_`+e]||r.buf[e];if(!lt||!i)return;let a=t,o=0;if(n.pos){let e=n.pos[0]-H.pos.x,t=n.pos[1]-H.pos.y,r=n.pos[2]-H.pos.z,i=Math.hypot(e,t,r);O.getWorldDirection(yt),a/=1+i/(n.ref||8),o=w((r*yt.x-e*yt.z)/Math.max(i,1),-1,1)*.7}let s=U.createBufferSource(),c=x(a),l=ae(o);s.buffer=i,s.playbackRate.value=n.rate||1,C(s,c,l,ut),n.verb&&C(l,x(n.verb),ue),s.start(U.currentTime+Math.max(0,n.at||0))},wt=(e,t)=>()=>{for(let n of[0,.85])$(`horn`,e,{pos:[509.3,1,-331],ref:30,verb:t,at:n})},Tt=e=>()=>$(`cat`,.55,{pos:X[e],ref:6,verb:.2}),Et=t=>e(1,.15,w((t-18)/24,0,1)**1.25),Dt=t=>{if(!U)return;lt||Ct();let n=z(8,8.4,t)*(1-z(13.1,13.5,t)),i=t>=2.2&&t<3.95||t>=16.7&&t<17.9,a=t>=42?0:.42*(i?.04:1)*(1-.55*n)*(1-.3*z(17.9,18.3,t)*(1-z(20.2,20.6,t)));for(a!==gt&&(gt=a,h.gain.cancelScheduledValues(U.currentTime),h.gain.setTargetAtTime(a,U.currentTime,i||t>=42?.02:.12)),g(dt.frequency,e(18e3,700,n),.1),!ht&&t>=7.6&&t<11&&r.buf.t_crowd&&(ht=U.createBufferSource(),ht.buffer=r.buf.t_crowd,mt=x(0),C(ht,mt,ut),ht.start()),mt&&g(mt.gain,.5*z(7.8,8.5,t)*(1-z(10.6,11.3,t)),.15);_t<Math.min(t+.12,42);)_t>=t&&$(`tick`,e(.6,.95,z(18,40,_t)),{at:_t-t,rate:vt%2?.86:1}),vt++,_t+=Et(_t);for(let e=0;e<2;e++){let t=Ke(e),n=H.pos.x>513.5&&H.pos.x<551&&H.pos.z>-386.5&&H.pos.z<-348.9&&H.pos.y<185.5;bt[e]<.17&&t>=.17&&b.rate>0&&!n&&$(`lighter`,1,{pos:Ge(e),ref:5}),bt[e]=t}t>=42&&!xt&&(xt=!0,r.nodes.out.gain.cancelScheduledValues(U.currentTime),r.nodes.out.gain.setValueAtTime(0,U.currentTime))},Ot=(e,t,n,i)=>()=>{if(!lt||!r.buf.wind)return;let a=U.currentTime,o=U.createBufferSource(),s=p(`bandpass`,1400,1.2),c=x(1e-4);o.buffer=r.buf.wind,o.playbackRate.setValueAtTime(t,a),o.playbackRate.linearRampToValueAtTime(n,a+e),c.gain.setValueAtTime(1e-4,a),c.gain.exponentialRampToValueAtTime(i,a+e*.3),c.gain.setValueAtTime(i,a+e*.85),c.gain.exponentialRampToValueAtTime(1e-4,a+e),C(o,s,c,ut),o.start(a,1),o.stop(a+e+.05),$(`rewind`,.7)},kt=(e,t,n)=>()=>{let r=d(e,h,U?U.currentTime:0,t,n);r&&r.connect(ue)},At=(e,t,n)=>()=>{let i=r.buf[`t_`+e+`R`];i&&$(e+`R`,t,{at:n-Y.t-i.duration,verb:.25})},jt=()=>{if(lt&&(lt=!1,h.disconnect(dt),dt.disconnect(),h.connect(r.nodes.duck),r.nodes.music.disconnect(),r.nodes.music.connect(h),ft.disconnect(),ut.disconnect(),r.nodes.out.disconnect(),r.nodes.out.connect(U.destination),pt.disconnect(),r.nodes.out.gain.cancelScheduledValues(U.currentTime),r.nodes.out.gain.setValueAtTime(+!!m.sound,U.currentTime),ht))try{ht.stop()}catch{}},Mt=new n(0,0,0,`YXZ`),Nt=new W,Pt=new W,Ft=(e,t)=>{let n=2.9*(1-Math.exp(-e/.9))+1.4*e,r=Math.max(0,e-.12),i=55*(r-1.2*(1-Math.exp(-r/1.2)));return t.set(o[0]-u[0]*n,o[1]-i,o[2]-u[2]*n)},It=!1,Lt=(e,t)=>{let n=-1;return e<2.2?n=1.7+e:e<3.2?n=3.9:e<3.95?n=3.9*(1-(e-3.2)/.75):e<4?n=0:e>=40.3&&(n=Math.min(e,42)-40.3),n<0?(It=!1,!1):(Ft(n,Nt),It?H.vel.copy(Nt).sub(Pt).divideScalar(Math.max(t,1e-4)):H.vel.set(0,0,0),Pt.copy(Nt),It=!0,H.pos.copy(Nt),O.position.copy(Nt),Mt.set(Math.PI*(1-Math.exp(-n/.5))+.22*n,f,.3*n),O.quaternion.setFromEuler(Mt),H.yaw=f,H.pitch=0,H.roll=0,H.yawRate=H.pitchRate=0,H.boost=0,!0)},Rt=[[0,50,0],[4,16,9],[5,12,9],[6,6,10],[7,2.6,12],[7.8,3,10],[8.4,4,9],[10.4,5,8],[10.9,8,0],[13.6,8,0],[14.2,5,9],[15.4,3,14],[16.3,1,26],[17.9,1,26],[18.5,300,6],[19.8,300,0],[38.8,300,0],[39.2,300,14],[39.5,300,14],[40.1,8,14],[40.5,8,14],[41,30,0]],zt=[[15.3,0],[16.4,-44],[17.9,-44],[18.5,0],[33.4,0],[34,-22],[34.9,-22],[35.4,0]],Bt=t=>{let n=0;for(;n<Rt.length-2&&Rt[n+1][0]<=t;)n++;let r=Rt[n],i=Rt[n+1],a=z(r[0],i[0],t);M.uniforms.uFocus.value=Math.exp(e(Math.log(r[1]),Math.log(i[1]),a)),M.uniforms.uAper.value=e(r[2],i[2],a);let o=z(14.9,15.6,t)*(1-z(17.9,18.2,t));o>0&&(M.uniforms.uFocus.value=e(M.uniforms.uFocus.value,Math.hypot(Ut[0]-H.pos.x,Ut[1]-H.pos.y,Ut[2]-H.pos.z),o))},Vt=(n,i)=>{D.nextFlash=99,b.rate=n<2.2?1:n<3.2?0:n<3.95?-5.2:n<4?0:n<16.7?1:n<17.9?0:n<30?1:n<30.5?1-4*(n-30):n<38.2?-1:n<38.6?-1+5*(n-38.2):+(n<42);let o=n<30.3?z(20.5,24.9,n):1-z(30.3,36.5,n),s=z(20.2,21,n)*(1-z(36.2,37,n));t(650,a,Math.PI*o),l.fogAlt=s>0?e(H.pos.y,900,s):null,n>18.2&&n<23?F.uDark.value.set(0,-1,360+550*(n-20.2),700):F.uDark.value.w=0,Bt(n),qe(),Ce(n<4||n>=11.5),ot(n),Dt(n),l.fovAdd=Me(zt,n),S(ee,n>=42.3?`WAKE UP`:`4 minutes earlier.`,n>=42.3?z(42.3,42.5,n):z(2.3,2.5,n)*(1-z(3.05,3.2,n))),ee.style.letterSpacing=n>=42?`.35em`:`.04em`,S(te,n<12?`Funny thing about this city. Every night, it’s exactly the same.`:`I counted. This is night four hundred and twelve.`,r.buf.t_vo1?0:n<12?z(5.2,5.5,n)*(1-z(9.3,9.6,n)):z(16.75,16.95,n)*(1-z(18,18.3,n))),n>=42&&!y._on&&(y._on=!0,y.style.display=`block`)},Ht=We(X[1],.42,1.63,.95),Ut=Ge(1),Wt=[Ut[0],Ut[1]+.03,Ut[2]],Gt=[[4,510.2,1.66,-354],[4.7,510.3,1.66,-350.4],[5.2,511.6,1.66,-347],[5.7,514.5,1.66,-346.1],[6.4,519,1.65,-346.2],[7.1,524,1.65,-346],[7.6,527.6,1.65,-346.3],[8,529.6,1.65,-347.6],[8.35,529.9,1.65,-349.6],[8.9,530.1,1.65,-353.5],[9.5,529.65,1.65,-358],[10.1,530.1,1.65,-362.5],[10.6,529.9,1.7,-366.5],[11,529.9,2.2,-370.3],[11.3,529.9,6,-372],[11.7,529.9,30,-372],[12.3,529.9,100,-372],[12.9,529.9,165,-372],[13.25,529.9,184,-372],[13.6,529.3,187.9,-371.7],[14.2,524.5,187.75,-370.6],[14.9,519.5,187.7,-369],[15.6,517,187.65,-366],[16.2,516,187.63,-364.3],[16.7,...Ht,1],[17.9,...Ht,1],[18.25,516.35,187.65,-362.3],[18.6,516.1,187.68,-360],[19.2,515.2,187.7,-355],[19.8,514.8,187.7,-351.8],[20.3,514,188.4,-347],[20.9,509,186.5,-330],[21.5,502.5,186,-290],[22.3,500,195,-190],[23.2,500,222,-70],[24.1,500,258,60],[25,500,286,200]];for(let e=1;e<=6;e++){let t=e*Math.PI/6;Gt.push([25+2.3*e/6,500,286+95*(1-Math.cos(t)),200+95*Math.sin(t)])}return Gt.push([27.9,500,474,125],[28.4,500,462,70],[28.9,500,380,30],[29.4,500,200,0],[29.8,500,70,-18],[30.2,500,22,-40],[30.7,500,13,-70],[32,500.6,11.9,-125],[32.6,500.2,11.6,-150.5],[33.15,501.5,7,-170],[33.7,503.6,3.6,-182],[34.3,504.6,2.5,-189.5],[34.9,504.3,2.4,-196.5],[35.4,501.5,3,-208],[35.9,497.5,4.5,-232],[36.4,498.5,9,-275],[36.9,503,12,-330],[37.3,506.5,30,-350],[37.7,509.5,100,-362],[38.1,510.6,170,-368],[38.45,511.5,189.5,-370],[38.85,513.6,188.3,-370],[39.2,o[0],o[1],o[2],1],[40.3,o[0],o[1],o[2],1]),{pos:Gt,frame:Vt,custom:Lt,t0:0,now:!0,look:[{t:4,p:[509.3,1,-331],w:1},{t:4.6,p:[509.3,1,-331],w:1},{t:5.25,p:[519,.5,-346.9],w:.6},{t:5.9,p:[519.6,.4,-345.9],w:.6},{t:6.5,p:[527.7,1.55,-348.2],w:.15},{t:7.1,p:[527.7,1.55,-348.2],w:.55},{t:7.7,p:[529.9,1.6,-352],w:.3},{t:8.3,p:[529.9,1.6,-356],w:0},{t:10.7,d:[0,.2,-1],w:0},{t:11.2,d:[.05,1,-.15],w:1},{t:13,d:[.05,1,-.15],w:1},{t:13.6,d:[-1,0,.15],w:.9},{t:14,p:[520.8,186.3,-369],w:.75},{t:14.45,p:[520.3,186.3,-369.9],w:.75},{t:15,p:Wt,w:.8},{t:15.6,p:Wt,w:1},{t:17.9,p:Wt,w:1},{t:18.6,p:[500,60,200],w:1},{t:19.9,p:[500,40,300],w:1},{t:20.5,p:[500,120,400],w:.8},{t:21.5,p:[500,250,700],w:.8},{t:23.5,p:[500,420,800],w:.7},{t:24.8,p:[500,500,500],w:.4},{t:25.2,p:[500,500,500],w:0},{t:27.3,d:[0,.35,-1],w:0},{t:27.6,d:[0,.35,-1],w:.5},{t:28.3,d:[0,.2,-1],w:.3},{t:28.8,d:[0,0,-1],w:0},{t:32.75,d:[0,0,-1],w:0},{t:33.3,p:[497.5,.8,-196.5],w:.8},{t:34.9,p:[495.5,.8,-199],w:.9},{t:35.3,p:[494,1,-214],w:.7},{t:35.8,p:[494.5,1,-226],w:.4},{t:36.3,d:[0,.1,-1],w:0},{t:38.3,d:u,w:0},{t:38.9,d:u,w:1},{t:40.3,d:u,w:1}],upv:[{t:25,u:[0,1,0]},{t:26.15,u:[0,0,-1]},{t:27.3,u:[0,-1,0]},{t:27.9,u:[0,-1,0]},{t:28.9,u:[.9,-.44,0]},{t:29.6,u:[1,0,0]},{t:30.6,u:[1,0,0]},{t:32,u:[0,1,0]}],bank:[[20,0],[20.6,1],[32.8,1],[33.3,0],[35.2,0],[35.6,1]],boost:[[20.6,0],[21.2,1],[24.9,1],[25.3,.7],[27.3,.5],[28.3,.7],[30,1],[30.6,.35],[36.5,.35],[37.2,.9],[38.2,.9],[38.6,0]],ev:[[.7,J(400,1.6)],[6.2,J(500,1.4)],[14.4,De(180,600)],[19.6,J(800,2)],[22.6,J(600,1.8)],[27.6,J(500,1.6)],[31.6,J(420,1.9)],[39.6,J(700,1.8)],[3.2,Ot(.75,2.5,6,.5)],[4.2,wt(.9,.15)],[5.45,Tt(2)],[5.2,()=>$(`vo1`,1)],[13.55,wt(1.6,.8)],[14,Tt(3)],[16.75,()=>$(`vo2`,1)],[18.3,()=>$(`powerdown`,.4)],[18.5,kt(`thud`,.22,.6)],[18.95,kt(`thud`,.3,.58)],[19.4,kt(`thud`,.4,.56)],[19.85,kt(`thud`,.55,.54)],[20.3,kt(`thud`,.7,.5)],[20.7,kt(`boom`,.5,.3)],[23,kt(`boom`,.4,.24)],[30,Ot(.9,1.2,4,.45)],[30.9,At(`glass`,.9,32.66)],[32.3,At(`crash`,.9,34.45)],[38.95,wt(1.6,.8)],[39.3,Tt(3)]],end(){b.rate=1,l.fogAlt=null,l.fovAdd=0,t(0,300,0),F.uDark.value.w=0,M.uniforms.uAper.value=0,jt(),st(),Je(),Te()}}}},X={poster(){return m.glitch=0,he(),Ae(),D.nextFlash=99,{pos:[[0,500,100,-850,1],[60,500,100,-850,1]],look:[{t:0,p:[213,115,-763],w:1}],t0:0,now:!0,boost:[],bank:[[0,0]],ev:[[1,()=>{De(140,480)(),D.flashAmp=1.2}]]}}};function Ie(t){let n={...Ne,...Pe,...Fe,...X},i={film:[[`film`,41.3]],reel:[[`city`,26],[`train`,6.8],[`wave`,6.6],[`sky`,30.6]],loop:[[`loop`,45.2]],poster:[[`poster`,60]]}[t];if(!i){console.warn(`tour: there is no tour named `+t);return}if(oe()!==`C0DEC17E`){location.hash=`seed=C0DEC17E`,location.reload();return}let o=V.move,s={glitch:m.glitch},c=K(`position:fixed;inset:0;z-index:19;background:#000;opacity:0;pointer-events:none`),d=null,p=null,g=null,_=0,v=0,te=!1,y=new W,ne=e=>{let t=0;for(;t<p.length-1&&e>=p[t+1][0][0];)t++;return t},re=(e,t)=>{if(g[e][4])return 0;let n=g[Math.max(0,e-1)],r=g[Math.min(g.length-1,e+1)];return(r[t]-n[t])/Math.max(1e-6,r[0]-n[0])},x=(e,t)=>{g=p[ne(e)],e=w(e,g[0][0],g[g.length-1][0]-1e-4);let n=0;for(;n<g.length-2&&g[n+1][0]<=e;)n++;let r=g[n],i=g[n+1],a=i[0]-r[0],o=(e-r[0])/a,s=o*o,c=s*o,l=[0,0,0];for(let e=1;e<=3;e++)l[e-1]=(2*c-3*s+1)*r[e]+(c-2*s+o)*a*re(n,e)+(-2*c+3*s)*i[e]+(c-s)*a*re(n+1,e);return t.set(l[0],l[1],l[2])},S=(e,t,n)=>e.d?n.set(t.x+e.d[0]*5e3,t.y+e.d[1]*5e3,t.z+e.d[2]*5e3):n.set(e.p[0],e.p[1],e.p[2]),C=(t,n,r)=>{let i=d.look;if(!i.length)return 0;if(t<=i[0].t)return S(i[0],n,r),i[0].w;for(let a=0;a<i.length-1;a++)if(t<i[a+1].t){let o=z(i[a].t,i[a+1].t,t);return S(i[a],n,r),S(i[a+1],n,y),r.lerp(y,o),e(i[a].w,i[a+1].w,o)}return S(i[i.length-1],n,r),i[i.length-1].w},ie=(e,t)=>{let n=d.upv;if(!n)return t.set(0,1,0);if(e<=n[0].t)return t.fromArray(n[0].u).normalize();for(let r=0;r<n.length-1;r++)if(e<n[r+1].t)return t.fromArray(n[r].u).lerp(y.fromArray(n[r+1].u),z(n[r].t,n[r+1].t,e)).normalize();return t.fromArray(n[n.length-1].u).normalize()},ae=e=>{d&&d.end&&d.end(),v=e,b.world=Se[i[e][0]],d=n[i[e][0]](),p=Array.isArray(d.pos[0][0])?d.pos:[d.pos],g=p[0],_=0,d.ev.sort((e,t)=>e[0]-t[0]),Y.t=d.t0===void 0?-.9:d.t0,Y.n=0,Y.evi=0,x(Y.t,H.pos),O.position.copy(H.pos),H.vel.set(0,0,0),be(H.pos.x,H.pos.z),e>0&&(l.started=!1)},le=e=>{e.metaKey||e.ctrlKey||e.altKey||(e.stopPropagation(),R?e.code===`Escape`&&Y.go&&k():me())},k=()=>{if(!te){te=!0,d.end&&d.end(),V.move=o,removeEventListener(`keydown`,le,!0),a.KeyF=!1,V.pan=0,m.glitch=s.glitch,he(),D.nextFlash=5,l.started=!0,P.style.cursor=``,f(`ui`).style.display=``,f(`hint`).style.display=``,f(`hint`).classList.remove(`fade`),setTimeout(()=>f(`hint`).classList.add(`fade`),6e3),h.gain.setTargetAtTime(.42,U.currentTime,1.2);for(let e of Ce)e.remove();B()}},j=new W,M=new W,N=new W,ue=new W,F=new W,I=new W,L=new W,de=new ee,fe=new u;V.move=function(t,n){if(!Y.go){O.position.copy(H.pos);return}Y.t+=n,Y.n++,Y.n===(v>0||d.now?3:20)&&(l.started=!0,(v>0||d.now)&&(l.fade=1));let r=Y.t,a=i[v][1],o=v+1<i.length;if(r>=a){o?(ae(v+1),c.style.opacity=1):k();return}if(c.style.opacity=Math.max(o?w((r-(a-.35))/.35,0,1):0,v>0?w(-r/.4,0,1):0),o&&r>a-.4&&!d.duck&&(d.duck=!0,h.gain.setTargetAtTime(.03,U.currentTime,.1)),v>0&&r>-.45&&!d.rose&&(d.rose=!0,h.gain.setTargetAtTime(.42,U.currentTime,.15)),d.frame&&d.frame(r,n),d.custom&&d.custom(r,n)){for(Y.cust=!0;Y.evi<d.ev.length&&d.ev[Y.evi][0]<=r;)d.ev[Y.evi++][1]();return}let s=Y.n===1||ne(r)!==_||Y.cust;_=ne(r),Y.cust=!1,x(r,j),x(Math.min(r+.3,p[_][p[_].length-1][0]-.001),M),s&&(x(r,H.pos),Y.roll=0),H.vel.copy(j).sub(H.pos).divideScalar(Math.max(n,1e-4)).clampLength(0,950),H.pos.copy(j);let u=H.vel.length();H.boost=E(H.boost,Me(d.boost,r),2.5,n),N.copy(M).sub(j),N.lengthSq()<1e-6?N.copy(Y.f):N.normalize();let f=C(r,j,ue);f>0&&(ue.sub(j).normalize(),N.lerp(ue,f).normalize()),s?Y.f.copy(N):Y.f.lerp(N,1-Math.exp(-6*n)).normalize();let m=Y.f;Y.right.addScaledVector(m,-Y.right.dot(m)),Y.right.lengthSq()<1e-6&&Y.right.set(1,0,0),Y.right.normalize(),ie(r,I);let g=1-z(.8,.97,Math.abs(m.dot(I)));g>0&&(F.crossVectors(m,I).normalize(),s?Y.right.copy(F):Y.right.lerp(F,(1-Math.exp(-e(30,3,z(6,45,u))*n))*g),Y.right.lengthSq()<1e-4&&Y.right.copy(F),Y.right.addScaledVector(m,-Y.right.dot(m)).normalize()),F.crossVectors(Y.right,m);let ee=0;if(g>.05){let e=Math.atan2(-m.x,-m.z),t=s?0:e-Y.head;t-=Math.round(t/ce)*ce,ee=t/Math.max(n,1e-4)*g,Y.head=e,H.yaw=e}H.yawRate=E(H.yawRate,ee,8,n);let te=Math.asin(w(m.y,-1,1));for(H.pitchRate=s?0:E(H.pitchRate,(te-H.pitch)/Math.max(n,1e-4),8,n),H.pitch=te,Y.roll=E(Y.roll,w(Math.atan(H.yawRate*u*Math.hypot(m.x,m.z)/45),-.5,.5)*z(.9,1,I.y)*(d.bank?Me(d.bank,r):1),3,n),H.roll=Y.roll,L.copy(m).negate(),O.quaternion.setFromRotationMatrix(de.makeBasis(Y.right,F,L)).multiply(fe.setFromAxisAngle(A,Y.roll)),O.position.copy(j);Y.evi<d.ev.length&&d.ev[Y.evi][0]<=r;)d.ev[Y.evi++][1]()},V.on=!0,V.pan=0,P.style.cursor=`none`,f(`ui`).style.display=`none`,f(`hint`).style.display=`none`,f(`intro`).style.display=`none`,ae(0);let pe=K(`position:fixed;inset:0;z-index:30;background:#000;display:flex;flex-direction:column;gap:2vh;align-items:center;justify-content:center;cursor:pointer;font:700 2.6vh ${we};color:${G};letter-spacing:.3em;text-shadow:0 0 1.2vh rgba(57,255,122,.7)`);pe.innerHTML=`<div>CLICK TO START</div><div style="font-size:1.5vh;opacity:.5">${t.toUpperCase()} &middot; ESC ENDS IT</div>`;let R=!1,me=()=>{if(R)return;R=!0,T(),pe.firstChild.textContent=``;let e=()=>{Y.go||(se(!0),pe.remove(),Y.go=!0,b.world=Se[i[0][0]])};r.musicReady.then(e),setTimeout(e,4e3)};pe.addEventListener(`click`,me),addEventListener(`keydown`,le,!0)}export{Ie as start};