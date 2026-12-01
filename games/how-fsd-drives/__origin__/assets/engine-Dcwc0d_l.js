const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/meshopt_decoder.module-TkE3J8AU.js","assets/rolldown-runtime-XKyaHtl9.js"])))=>i.map(i=>d[i]);
import{i as e}from"./three.module-DO7XZ43j.js";import{$r as t,A as n,Dr as r,Dt as i,E as a,F as o,Fr as s,Hn as c,Ja as l,Lt as u,Qa as d,Qi as f,Qt as p,Rn as m,Rt as h,V as g,Wi as _,Wn as v,Wr as y,Yt as b,_r as x,an as S,ar as C,bt as w,do as T,ea as E,ft as D,in as O,io as k,ir as A,j,ja as M,jr as ee,kr as N,mt as P,no as F,pa as I,qt as L,ro as R,rr as z,ta as B,tr as V,zi as te}from"./three.core-BzkdaedF.js";import{C as H,D as U,E as ne,T as W,_ as G,d as K,f as re,g as ie,i as ae,m as q,n as J,o as oe,p as se,t as ce,u as le,v as Y,x as ue,y as de}from"./contract-gLzKTRCo.js";import{t as fe}from"./GLTFLoader-9u9KVvlX.js";import{u as pe}from"./index-DZkfUvFX.js";import{C as me,D as he,E as ge,O as X,S as _e,T as ve,_ as ye,a as be,b as xe,c as Se,d as Ce,f as we,g as Te,h as Ee,i as De,m as Oe,n as ke,o as Ae,p as je,r as Me,s as Ne,u as Pe,v as Fe,w as Ie,x as Le,y as Re}from"./FlyingTheWorld-D2P1dv3K.js";function ze(e,{size:t=2048}={}){let{renderer:n,U:i}=e,a=new w(t,t);a.type=d,a.minFilter=a.magFilter=m,a.compareFunction=515;let o=new T(t,t,{depthBuffer:!0,depthTexture:a,generateMipmaps:!1}),s=new r(-1,1,1,-1,.5,240);s.layers.set(5);let c=[],l=new A().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),u=new R,f=new R,p=new R,h=new y,g=new y,_=new R;i.tShadow.value=a;let v=!1;return{draw(r,a){let d=e.sun?.elevation??20,m=a&&e.time!==`night`?V.smoothstep(d,2,10):0;if(i.uShadowK.value=m,m<=0)return v&&=(n.setRenderTarget(o),n.clear(!1,!0,!1),!1),!1;v=!0;let y=r.cam,b=y.fwd[1],x=Math.max(y.agl??1,.05),S=Math.min(x/Math.max(-b,.18),40),C=V.clamp(S*.95+x*.4,1.6,22);f.set(y.fwd[0]*S,-x,y.fwd[2]*S),u.copy(i.uSunDir.value).normalize(),p.set(0,1,0),Math.abs(u.y)>.98&&p.set(0,0,-1),s.up.copy(p),s.position.copy(f).addScaledVector(u,120),s.lookAt(f),s.updateMatrixWorld();let w=2*C/t;h.copy(s.quaternion),g.copy(h).invert(),_.copy(f).applyQuaternion(g),_.x=Math.round(_.x/w)*w,_.y=Math.round(_.y/w)*w,f.copy(_).applyQuaternion(h),s.position.copy(f).addScaledVector(u,120),s.left=-C,s.right=C,s.top=C,s.bottom=-C,s.near=.5,s.far=240,s.updateProjectionMatrix(),s.updateMatrixWorld(),i.uShadowMat.value.multiplyMatrices(l,s.projectionMatrix).multiply(s.matrixWorldInverse);let T=e.scene;c.length=0,T.traverseVisible(e=>{e.userData.depthMat&&e.layers.isEnabled(5)&&(c.push(e,e.material),e.material=e.userData.depthMat)});let E=T.background;T.background=null,n.setRenderTarget(o),n.clear(!1,!0,!1),n.render(T,s),T.background=E;for(let e=0;e<c.length;e+=2)c[e].material=c[e+1];return!0},dispose(){o.dispose(),a.dispose(),i.tShadow.value=null}}}var Be=1/60,Ve=[.064,.512,4.096,32.768],He=.005,Ue=(e,t,n)=>[Math.min(8,Math.max(.01,.25*Math.min(e,t))),Math.sqrt(Math.max((100+n)**2-1e4,0))+45],We=()=>{if(typeof location>`u`)return{};let e=new URLSearchParams(location.search),t=t=>e.has(t)&&isFinite(+e.get(t))?+e.get(t):null;return{q:e.get(`q`),scale:t(`scale`),nopost:e.has(`nopost`),freeze:e.has(`freeze`),diag:e.has(`diag`),vert:t(`vert`),debug:e.get(`debug`),gov:e.get(`gov`),nogl:e.has(`nogl`),prof:e.has(`prof`),clouds:e.get(`clouds`),noshadow:e.has(`noshadow`)}},Ge=new Set([J.progress,J.firstFrame,J.error]);function Ke(){let e=new Map,t=new Map;return{on(n,r){e.has(n)||e.set(n,new Set);let i=e.get(n);if(i.add(r),Ge.has(n)&&t.has(n)){let e=t.get(n);queueMicrotask(()=>i.has(r)&&r(e))}return()=>i.delete(r)},emit(n,r={}){Ge.has(n)&&t.set(n,r);let i=e.get(n);if(i)for(let e of[...i])try{e(r)}catch(e){console.error(`[flight] a listener of '${n}' threw`,e)}},fired:e=>t.has(e),clear(){e.clear(),t.clear()}}}function qe(){let e=(e=0,t=0,n=0)=>({value:new R(e,t,n)}),t={uTime:{value:0},uCamY:{value:0},uNearFar:{value:new F(.003,300)},uViewport:{value:new k(1,1,1,1)},uPixel:{value:.001},uProjInv:{value:new A},uTile:{value:[new F,new F,new F,new F]},uLat:{value:0},uVertK:{value:1},uDebug:{value:0},uSunDir:e(-.54,.34,.77),uSunCol:e(1,1,1),uSkyCol:e(.3,.4,.6),uGroundCol:e(.1,.1,.1),uShadowTint:e(.1,.15,.4),uSunUp:{value:1},uExposure:{value:1},uGlitter:e(1,.9,.7),uHazeAway:e(.5,.6,.8),uHazeToward:e(1,.8,.6),uHaze:{value:new k(.022,1/2.2,165,285)},uZenith:e(.05,.15,.45),uMid:e(.25,.4,.7),uHorizon:e(1,.8,.5),uGlow:e(1,.5,.2),uRegMeadow:e(.27,.45,.14),uRegField:e(.76,.63,.27),uRegWood:e(.08,.25,.07),uRegRock:e(.38,.32,.26),uRegRoof:e(.58,.13,.05),uRegOn:{value:0},uCloudLit:e(1,.9,.8),uCloudShade:e(.3,.35,.6),uCloudBelly:e(.8,.5,.4),uGlowK:{value:new k(.12,.8,.3,28)},uCloudK:{value:new k(.14,.58,.2,.9)},uSkyK:{value:new k(0,7,0,0)},uHazeSoft:{value:.02},uSunFlat:{value:new F(-.57,.82)},uLifeK:{value:1},uLightsOn:{value:0},uGrade:{value:new k(1,0,0,1)},tCloudShadow:{value:null},uCloud:{value:new k(0,0,1/160,0)},tShadow:{value:null},uShadowMat:{value:new A},uShadowK:{value:0},tSky:{value:null}};return Object.defineProperty(t,"pick",{value:(...e)=>Object.fromEntries(e.map(e=>[e,t[e]]))}),t}function Je({renderer:e,canvas:t,camera:n,U:r,Q:i,events:a,assets:o,jobs:s,flags:c,opts:l}){let u=!0,d=[],f=new Set,p=new Set,m={renderer:e,canvas:t,scene:new E,globeRoot:new L,overlay:new E,camera:n,eagleCamera:n.clone(),U:r,Q:i,events:a,assets:o,jobs:s,flags:c,opts:l,earth:null,wall:null,sites:null,sun:{dir:[0,1,0],elevation:20,colour:[1,1,1]},script:null,time:`golden`,era:`prime`,defines:{},frame:null,own(e){return d.push(e),e},alive:()=>u,anchor(e,t,n,r){let i=e.userData.at??=[0,0,0];return i[0]=t,i[1]=n,i[2]=r,f.add(e),e},unanchor(e){f.delete(e)},material({uniforms:e={},defines:t={},...n}){let i=new B({uniforms:{...r,...e},defines:{...m.defines,...t},...n});i.userData.defines=t,p.add(i);let a=i.dispose.bind(i);return i.dispose=()=>{p.delete(i),a()},m.own(i)},setDefines(e){for(let[t,n]of Object.entries(e))n==null||n===!1?delete m.defines[t]:m.defines[t]=n===!0?1:n;for(let e of p)e.defines={...m.defines,...e.userData.defines},e.needsUpdate=!0},_place(e){for(let t of f){let n=t.userData.at;t.position.set(n[0]-e[0],n[1]-e[1],n[2]-e[2])}},_materials:p,_dispose(){u=!1;for(let e of d.splice(0).reverse())try{e.dispose?.()}catch(e){console.warn(`[flight] dispose failed`,e)}f.clear(),p.clear()}};return m.globeRoot.matrixAutoUpdate=!1,m.scene.add(m.globeRoot),m}var Ye=[400,1200,3e3],Xe=e=>new Promise(t=>setTimeout(t,e)),Ze=()=>typeof WebAssembly==`object`&&typeof WebAssembly.instantiate==`function`;function Qe({alive:e=()=>!0,concurrency:t=2,base:n=``,onParse:r=null}={}){let i=0,a=0,o=[],s=[],c=new Map,l=()=>{if(a)return;let e=s;s=[];for(let t of e)t()},u=()=>a++,d=()=>{a--,l()},p=e=>new Promise(n=>{let r=()=>{i++,n(()=>{i--,o.shift()?.go()})};if(i<t)r();else{let t=o.length;for(;t>0&&o[t-1].priority>e;)t--;o.splice(t,0,{priority:e,go:r})}}),h=async(t,{as:r=`arrayBuffer`,retries:i=Ye.length,priority:a=5}={})=>{u();try{let o;for(let s=0;s<=i;s++){let c=await p(a);try{if(!e())throw Error(`disposed`);let i=await fetch(n+t);if(!i.ok)throw Object.assign(Error(`${t}: HTTP ${i.status}`),{status:i.status});let a=i.headers.get(`content-type`)||``;if(r!==`text`&&r!==`json`&&a.includes(`text/html`))throw Object.assign(Error(`${t}: not found`),{status:404});return await i[r]()}catch(t){if(o=t,!e()||t.status===404||s===i)throw t}finally{c()}await Xe(Ye[Math.min(s,Ye.length-1)])}throw o}finally{d()}},v=async(e,{flipY:t=!1,premultiply:n=!1,priority:r}={})=>{u();try{let i=await h(e,{as:`blob`,priority:r});return await createImageBitmap(i,{imageOrientation:t?`flipY`:`none`,premultiplyAlpha:n?`premultiply`:`none`,colorSpaceConversion:`none`})}finally{d()}},y=async(e,{srgb:t=!0,repeat:n=!1,mips:r=!0,flipY:i=!0,premultiply:a=!1,filter:o=null,priority:s}={})=>{let c=await v(e,{flipY:i,premultiply:a,priority:s}),l=new M(c);return l.flipY=!1,l.premultiplyAlpha=!1,l.colorSpace=t?f:``,l.wrapS=l.wrapT=n?_:g,l.generateMipmaps=r,l.minFilter=o??(r?1008:1006),l.magFilter=o===1003?x:m,l.needsUpdate=!0,O(l,c.width*c.height*4*(r?1.34:1)),l},b=new Set,S=null,C=async(e,t)=>{let n=new fe;t&&(S??=pe(()=>import(`./meshopt_decoder.module-TkE3J8AU.js`).then(e=>e.n).then(e=>e.MeshoptDecoder),__vite__mapDeps([0,1])),n.setMeshoptDecoder(await S));let i=performance.now(),a=(await n.parseAsync(e,``)).scene;return r?.(e.byteLength,performance.now()-i),a},w=async(e,t)=>{u();try{return await C(await h(e,t),!1)}finally{d()}},T=async(t,n,r)=>{u();try{if(!b.has(`${t}/${n}`))try{let e=await C(await h(`/${t}/world/flat/${n}.glb`,{...r,retries:1}),!1);return e.userData.flat=!0,e}catch(r){if(!e())throw r;b.add(`${t}/${n}`)}if(Ze())try{return await C(await h(`/${t}/world/${n}.glb`,r),!0)}catch(r){if(!e()||r.status===404)throw r;console.warn(`[flight] ${t}/${n}.glb failed, taking the plain copy:`,r.message)}return await C(await h(`/${t}/world/plain/${n}.glb`,r),!1)}finally{d()}},E=1/0,D=0;function O(e,t,n=null){return c.set(e,{bytes:t,evict:n,at:++D}),j(),e}function k(e){let t=c.get(e);t&&(t.at=++D)}let A=()=>{let e=0;for(let t of c.values())e+=t.bytes;return e};function j(){if(!isFinite(E))return 0;let e=A();if(e<=E)return 0;let t=0,n=[...c].filter(([,e])=>e.evict).sort((e,t)=>e[1].at-t[1].at);for(let[r,i]of n){if(e<=E)break;c.delete(r),e-=i.bytes,t++;try{i.evict(r)}catch(e){console.warn(`[flight] an eviction failed`,e)}}return t}return{fetch:h,bitmap:v,texture:y,gltf:w,glb:T,track:O,touch:k,release:e=>c.delete(e),setBudget(e){return E=e*1048576,j()},memoryMb:()=>A()/1048576,get pending(){return a},idle:()=>a?new Promise(e=>s.push(e)):Promise.resolve(),dispose(){o.length=0,c.clear()}}}function $e({alive:e=()=>!0}={}){let t=[],n=new Map,r=0,i=[],a=()=>typeof performance<`u`?performance.now():Date.now(),o=()=>{if(t.length||r)return;let e=i;i=[];for(let t of e)t()},s=(e,t,r)=>{e.key!=null&&n.delete(e.key),t?e.reject(t):e.resolve(r)};return{add(e,{priority:r=5,key:i=null}={}){if(i!=null&&n.has(i))return n.get(i).promise;let a={fn:e,priority:r,key:i,it:null};a.promise=new Promise((e,t)=>{a.resolve=e,a.reject=t}),a.promise.catch(()=>{});let o=t.length;for(;o>0&&t[o-1].priority>r;)o--;return t.splice(o,0,a),i!=null&&n.set(i,a),a.promise},cancel(e){let r=n.get(e);if(!r)return;let i=t.indexOf(r);i>=0&&t.splice(i,1),s(r,Error(`cancelled`)),o()},run(n=4){let i=a(),c=!0;for(;t.length&&e()&&(c||a()-i<n);){c=!1;let e=t[0];try{if(!e.it){let n=e.fn();if(n&&typeof n.next==`function`&&typeof n.then!=`function`)e.it=n;else{t.shift(),n&&typeof n.then==`function`?(r++,n.then(t=>s(e,null,t),t=>s(e,t)).finally(()=>{r--,o()})):s(e,null,n);continue}}let n=e.it.next();n.done&&(t.shift(),s(e,null,n.value))}catch(n){t.shift(),s(e,n)}}o()},get size(){return t.length+r},idle:()=>t.length||r?new Promise(e=>i.push(e)):Promise.resolve(),dispose(){for(let e of t.splice(0))s(e,Error(`disposed`));o()}}}var et=e=>e,tt={minS:5,maxS:75,perS:4.5,climbEnd:.28,descendFrom:.68,holdFrom:.6,holdRate:.12,stretchMax:6,turnIn:.18,turnOut:.22,beat:[2,3],settle:1.4,push:.2,cruiseNear:2.5,cruiseFar:22,nearKm:15,farKm:250,hopClimb:.3,bankMax:.6,pitchMax:.6,over:.25,overBeat:.08,floor:.06,floorEnd:Fe.clear,heroClear:.012,fade:.6},nt=e=>Ie(4+e/tt.perS,tt.minS,tt.maxS),rt=e=>e<tt.nearKm?Math.min(tt.cruiseNear,.3+tt.hopClimb*e):ve(tt.cruiseNear,tt.cruiseFar,he(Math.log(e/tt.nearKm)/Math.log(tt.farKm/tt.nearKm)));function it(e,t,n,r){let i=tt,a=et(t.x-e.x),o=t.z-e.z,s=Math.hypot(a,o),c=nt(s),l=s>1e-6?Math.atan2(a,-o):e.yaw,u=0;if(r)for(let t=0;t<=32;t++)u=Math.max(u,r(e.x+a*t/32,e.z+o*t/32));let d=u+rt(s),f=ve(i.beat[0],i.beat[1],Ie((c-i.minS)/15,0,1)),p=et(n.x-t.x),m=n=>{let r=ve(e.y,t.y,X(n)),a=X(n/i.climbEnd)*(1-X((n-i.descendFrom)/(1-i.descendFrom)));return r+Math.max(0,d-r)*a},h=(e,r)=>{let a=f/(f+i.settle),o=i.push*X(e)+(1-i.push)*X((e-.7*a)/(1-.7*a));return r.x=t.x+p*o,r.y=ve(t.y,n.y,o),r.z=ve(t.z,n.z,o),r.yaw=ge(t.yaw,n.yaw,o),r.pitch=ve(t.pitch,n.pitch,o),r},g={},_=(e,t,n,i,a)=>{let o=[],s=[];if(r)for(let i=0;i<=e;i++){t(i/e,g);let a=Math.max(r(g.x,g.z),0)+n-g.y;a>0&&(o.push(i/e),s.push(a))}return e=>{let t=0;for(let n=0;n<o.length;n++){let r=Math.abs(e-o[n])/i;r<1&&(t=Math.max(t,s[n]*(1-X(r))))}return t*a(e)}},v=e=>X(e/.08)*(1-X((e-.88)/.12)),y=_(120,(t,n)=>{n.x=e.x+a*X(t),n.z=e.z+o*X(t),n.y=m(t)},i.over,.05,v),b=_(32,h,i.overBeat,.2,v),x=e=>m(e)+y(e);return{km:s,T:c,beat:f,total:c+f+i.settle,heading:l,cruiseY:d,dx:a,dz:o,at(n,r){let c=X(n);r.x=e.x+a*c,r.z=e.z+o*c,r.y=x(n);let u=.001,d=Ie(n-u,0,1),f=Ie(n+u,0,1),p=s*(X(f)-X(d)),m=p>1e-9?Ie(Math.atan2(x(f)-x(d),p),-i.pitchMax,i.pitchMax):0,h=X(n/i.turnIn),g=X((n-(1-i.turnOut))/i.turnOut);return r.yaw=ge(ge(e.yaw,l,h),t.yaw,g),r.pitch=ve(ve(e.pitch,m,h),t.pitch,g),r},beatAt(e,t){return h(e,t),t.y+=b(e),t}}}function at(e={}){let t=tt,n=e.emit??(()=>{}),r={x:0,y:0,z:0,yaw:0,pitch:0,bank:0,speed:0,fade:0,snap:!1,phase:`start`,done:!1},i=0,a=null,o=null,s=`fly`,c=!1,l=0,u=0,d=1,f=0,p=`start`,m=!1,h=null,g=0,_={},v=()=>a?Math.hypot(et(o.x-r.x),o.z-r.z):0,y=()=>!a||s===`instant`?0:s===`calm`?Math.max(0,t.fade-u):Math.max(0,a.T-l)+Math.max(0,a.beat+t.settle-u),b=e=>{p=r.phase=e,n(e,{id:S.id,km:v(),eta:y()})},x=()=>{a=null,o=null,h=null,S.active=!1,S.wanted=0},S={active:!1,wanted:0,id:null,plan:()=>a,km:v,eta:y,start(e){return S.active&&S.cancel(),a=it(e.from,e.establish,e.hero,e.heightAt),o=e.hero,s=e.instant?`instant`:e.calm?`calm`:`fly`,c=!!e.ready,l=u=f=0,d=1,m=!1,h=null,g=0,S.id=e.id??null,S.active=!0,S.wanted=++i,Object.assign(r,e.from,{bank:0,speed:0,fade:0,snap:!1,done:!1}),b(`start`),S.wanted},ready(e){S.active&&e===S.wanted&&(c=!0)},cancel(){return S.active?(b(`cancel`),x(),!0):!1},update(e,n){if(!S.active)return null;e=Ie(e,0,.25),r.snap=!1,r.done=!1;let i=r.x,v=r.y,y=r.z,C=r.yaw;if(s!==`fly`){let n=s===`calm`?t.fade/2:0;return m?u+=e:(u=Math.min(u+e,n),!c&&s===`calm`&&(f+=u>=n?e:0,f>=t.stretchMax&&(c=!0)),u>=n&&(c||s===`instant`)&&(Object.assign(r,o),r.bank=r.speed=0,r.snap=!0,m=!0,s===`instant`&&(u=t.fade))),r.fade=n>0?Ie(m?(t.fade-u)/n:u/n,0,1):0,m&&u>=t.fade&&(r.fade=0,r.done=!0,b(`end`),x()),r}if(l<a.T){let n=l/a.T,i=1;c||(f>=t.stretchMax?c=!0:n>=t.descendFrom-.004?i=0:n>=t.holdFrom&&(i=t.holdRate)),d+=(i-d)*(1-Math.exp(-5*e)),i===0&&n+e*d/a.T>t.descendFrom&&(d=0),f+=e*(1-d),l=Math.min(a.T,l+e*d);let o=l/a.T;a.at(o,r),p===`start`&&o>=t.climbEnd&&b(`cruise`),p===`cruise`&&o>=t.descendFrom&&b(`descend`)}else p===`start`&&b(`cruise`),p===`cruise`&&b(`descend`),u+=e,a.beatAt(u/(a.beat+t.settle),r);if(n){let i=l/a.T,o=l<a.T?X((i-.8)/.2):1,s=l<a.T?0:X(u/(.75*(a.beat+t.settle))),c=ve(ve(t.over,t.overBeat,o),0,s),d=Math.max(n(r.x,r.z),0),f=d;for(let e=1;e<=3;e++)l<a.T?a.at(Math.min(1,i+.25*e/a.T),_):a.beatAt(Math.min(1,(u+.25*e)/(a.beat+t.settle)),_),d=Math.max(d,n(_.x,_.z));let p=s<1?Math.max(0,d+c-r.y):0;g+=(p-g)*(1-Math.exp(-(p>g?8:3)*e)),r.y=Math.max(r.y+g,f+ve(t.floor,t.floorEnd,o))}if(e>0){r.speed=Math.hypot(et(r.x-i),r.y-v,r.z-y)/e;let n=h?me(C,r.yaw)/e:0;r.bank+=(Ie(n*.7,-t.bankMax,t.bankMax)-r.bank)*(1-Math.exp(-3.5*e))}return h=r,l>=a.T&&u>=a.beat+t.settle&&(Object.assign(r,o),r.bank=0,r.speed=0,r.done=!0,b(`end`),x()),r}};return S}function ot(e,t,n,r){let i=_e(t.rect),a={aspect:t.aspect,side:i},o=e=>n?Le(n(e.x,e.z),0)+tt.heroClear-e.y:0,s,c=Te(e,t,n,r),l=Re(c,a);for(let i=0;i<6&&o(l)>0;i++)s=(s??we.clearance)+o(l)+.012,c=Te(e,t,n,{...r,clearance:s}),l=Re(c,a);let u,d=je(e,t,n,c),f=Re(d,a);for(let r=0;r<6&&o(f)>0;r++)u=(u??we.establish.clear)+o(f)+.012,d=je(e,t,n,c,u),f=Re(d,a);return{hero:c,establish:d,birdHero:l,birdEstablish:f,side:i}}var st=180/Math.PI,ct=.45,lt=4;function ut({events:e,opts:t={}}){let n={aspect:16/9,rect:K.desktop,calm:t.motion===`calm`},r=xe({aspect:n.aspect,calm:n.calm,auto:!!t.coarse}),i=at({emit:(t,n)=>e.emit(J.journey,{phase:t,...n})}),a=ye(t.pose?.lon??0,t.pose?.lat??0),o=ye(),s=()=>0,c=()=>[],l=[],u=null,d=(e,t)=>{let n=a.lonLat(e,t),r=s(n[0],n[1]);for(let n=0;n<l.length;n++){let i=l[n];u!==`*`&&Math.abs(e-i.x)<i.hx&&Math.abs(t-i.z)<i.hz&&i.top>r&&(r=i.top)}return r},f=()=>{l=c(a)},p=[0,0,0],m=[0,0,0],h=[0,0],g=(e,t)=>{Math.abs(e-a.lon)<1e-9&&Math.abs(t-a.lat)<1e-9||(o.set(a.lon,a.lat),a.set(e,t),f(),r.remap((e,t,n)=>{o.dir(e,t,p),o.heading(e,t,n,m),a.fromDir(p,h);let r=a.yawOf(p,m);return[h[0],h[1],n+Math.atan2(Math.sin(r-n),Math.cos(r-n))]}))},_=e=>(e&&e.lon!=null&&a.fromLonLat(e.lon,e.lat,e.at),e),v=!1,y=r.touched,b=null,x=null,S=null,C=null,w=0,T={x:0,y:0,z:0,yaw:0,pitch:0,bank:0,speed:0},E={pos:[0,0,0],yaw:0,pitch:0,roll:0,fov:50,eagle:1,fade:0},D=()=>({aspect:n.aspect,rect:n.rect,calm:n.calm}),O=(e,t)=>ot(_(e),D(),d,t?{route:t}:void 0),k=(e,t,i)=>{let a=O(e,i);return r.setView({aspect:n.aspect,side:a.side}),r.drive(a.birdHero,!0,d),r.release({park:!0,gear:1}),x={id:t,seat:e,arrival:a,t:0,route:i},a},A=()=>{x=null,S=null,C&&(C=null,e.emit(J.wall,{on:!1,km:0,total:0,place:null}))},j={pilot:r,view:n,chart:a,heightAt:d,recentre:g,get me(){return r.me},get gliding(){return i.active},get parked(){return!!x&&!i.active},get holding(){return x?.id??null},get going(){return b?.id??null},get path(){return C},get inPhoto(){return!!S},eta:()=>i.active?i.eta():0,shotFor(e){let t=u;u=`*`;try{return e?Te(_(e),D(),d):null}catch{return null}finally{u=t}},holdInfo(){let e=x?.arrival?.hero;return e?{id:x.id,rect:n.rect,aspect:n.aspect,box:e.box,plate:e.plate,ok:e.ok,relaxed:e.relaxed,frame:e.frame,kind:e.kind}:null},setGround(e){s=e},setStanding(e){c=e,f()},reboxes:f,setView({aspect:e,rect:t}={}){e>0&&(n.aspect=e),t&&(n.rect=t),r.setView({aspect:n.aspect})},setCalm(e){n.calm=!!e,r.setCalm(!!e)},setStill(e){v=!!e},place(e){i.cancel(),b=null,A(),a.set(e.lon,e.lat),f();let t=e.y??Math.max(d(0,0),0)+Math.max(e.agl??1,r.tune.clear);r.place({x:0,y:t,z:0,yaw:e.yaw??0,pitch:e.pitch??0},d),y=r.touched},arriveAt(t,a,{instant:o=!1,ready:s=!1,route:c}={}){if(A(),i.active&&i.cancel(),b=null,t.lon!=null&&g(t.lon,t.lat),u=`*`,o||v){i.cancel(),b=null,e.emit(J.journey,{phase:`start`,id:a,km:0,eta:0});let n=k(t,a,c);return e.emit(J.journey,{phase:`end`,id:a,km:0,eta:0}),y=r.touched,n}let l=O(t,c);return r.setView({aspect:n.aspect,side:l.side}),b={token:i.start({id:a,from:r.sim(),establish:l.birdEstablish,hero:l.birdHero,ready:s,calm:n.calm,heightAt:d}),id:a,seat:t,route:c,arrival:l},y=r.touched,l},ready(e){b&&b.id===e&&i.ready(b.token)},retarget(){if(!b||!i.active)return;let e=O(b.seat,b.route),t=b.arrival.birdHero,n=e.birdHero;b.bend={x:n.x-t.x,y:n.y-t.y,z:n.z-t.z,yaw:Math.atan2(Math.sin(n.yaw-t.yaw),Math.cos(n.yaw-t.yaw)),pitch:n.pitch-t.pitch,w:b.bend?.w??0,from:b.bend??null},b.next=e},resolve(e=!0){if(!x||i.active||S)return;let t=O(x.seat,x.route);r.setView({aspect:n.aspect,side:t.side}),r.drive(t.birdHero,e,d),r.release({park:!0,gear:1}),x.arrival=t,x.t=0,y=r.touched},cancel(){i.cancel()&&(r.release({}),b=null),A()},photo:{enter(e,t){if(i.active||!e)return!1;x?.id!==t&&e.lon!=null&&g(e.lon,e.lat);let n=x?.id===t?x.arrival:k(e,t);return S={seat:e,bearing:n.hero.bearing,want:n.hero.bearing,zoom:1,wantZoom:1,like:n.hero},!0},exit(){S=null},orbit(e){S&&(S.want+=e*st)},zoom(e){S&&(S.wantZoom=Math.min(3,Math.max(.6,S.wantZoom*e)))}},follow(t,{fromKm:n=0,dir:a=1}={}){i.cancel(),b=null,A();let o=t(n);return o?(C={rail:t,km:n,dir:a<0?-1:1,total:o.total??0},y=r.touched,e.emit(J.wall,{on:!0,km:C.km,total:C.total,place:null}),!0):!1},leave(){C&&(A(),r.release({}))},frame(e){w=0,u=b||x?`*`:null;let t=r.touched!==y;if(i.active){if(t)i.cancel(),r.release({}),b=null;else{let t=i.update(e,d);if(t){let n=b.bend;if(n){n.w=t.done?1:Math.min(1,n.w+e/1.6);let i=n.w*n.w*(3-2*n.w);T.x=t.x+n.x*i,T.y=t.y+n.y*i,T.z=t.z+n.z*i,T.yaw=t.yaw+n.yaw*i,T.pitch=t.pitch+n.pitch*i,T.bank=t.bank,T.speed=t.speed,r.drive(T,t.snap,d)}else r.drive(t,t.snap,d);w=t.fade,t.done&&(r.release({park:!0,gear:1}),x={id:b.id,seat:b.seat,arrival:b.next??b.arrival,t:0,route:b.route},b=null,j.resolve(!1))}}}else if(C){if(t)j.leave();else{C.km+=C.dir*ct*e;let t=C.rail(Math.min(Math.max(C.km,0),C.total||1/0));!t||C.km<0||C.total&&C.km>C.total?j.leave():r.drive({x:t.x,y:t.y,z:t.z,yaw:C.dir>0?t.yaw:t.yaw+Math.PI,pitch:0,speed:ct},!1,d)}}else if(x){if(t)x=null,S=null;else if(!S&&!v&&!n.calm&&e>0){x.t+=e;let t=x.arrival.hero,i=Te(_(x.seat),D(),d,{bearing:Oe(x.seat,x.t,{from:t.bearing}),like:t,...x.route?{route:x.route}:{}});i&&(r.drive(Re(i,{aspect:n.aspect,side:x.arrival.side}),!1,d),r.release({park:!0}))}}if(y=r.touched,r.step(e,d),!i.active&&!x&&!S&&!C&&Math.hypot(r.me.x,r.me.z)>lt){let e=a.lonLat(r.me.x,r.me.z);g(e[0],e[1])}},camera(e=E){if(r.camera(e),e.fade=w,S&&x){let t=.18;S.bearing+=(S.want-S.bearing)*t,S.zoom+=(S.wantZoom-S.zoom)*t;let n=S.like.fov,r=Math.min(70,Math.max(10,n/S.zoom)),i=Te(_(S.seat),{...D(),fov:r},d,{bearing:S.bearing,like:S.like});i&&(Math.abs(i.bearing-S.bearing)>.01&&(S.bearing=i.bearing,S.want=i.bearing),e.pos[0]=i.pos[0],e.pos[1]=i.pos[1],e.pos[2]=i.pos[2],e.yaw=i.yaw,e.pitch=i.pitch,e.roll=0,e.fov=i.fov)}return e}};return j}var dt=180/Math.PI,ft=7;function pt({sites:e,events:t,opts:n}){let r=ut({events:t,opts:n}),i=r.chart,a={world:[0,0,101],lon:0,lat:0,alt:1,rel:[0,0,0],pos:[0,0,0],vel:[0,0,0],yaw:0,yawScene:0,pitch:0,bank:0,speed:0,agl:1,ground:0,gear:2,parked:!1,surge:0,kick:0,energy:0,skim:0},o={fov:50,aspect:16/9},s={journey:null,target:null,time:n.time??`golden`,era:`prime`,rect:null,paused:new Set,pose:n.pose??null,mode:`live`,motion:n.motion??`full`},c=new Set,l=null,u=null,d={site:null,dist:1/0},f={},p=[0,0,0],m={east:[1,0,0],up:[0,0,1],south:[0,-1,0]},h=[0,0,101],g=t=>e.seat(t),_=()=>{let e=r.me;i.world(e.x,e.y,e.z,a.world);let t=ue(a.world);a.lon=t[0],a.lat=t[1],a.alt=e.y,a.yaw=i.trueYaw(e.x,e.z,e.yaw),a.pitch=e.pitch,a.bank=e.bank,a.speed=e.speed,a.agl=e.agl,a.ground=e.ground,a.gear=e.gear,a.parked=!!e.parked,a.vy=e.vy,a.surge=e.surge,a.kick=e.kick,a.energy=e.energy,a.skim=e.skim};r.setGround((e,t)=>l?l.heightAt(e,t):0);let v=[0,0];r.setStanding(t=>{let n=[];if(!e.stood)return n;for(let r of e.list){let i=g(r.id);i?.model&&e.stood(r.id)&&(t.fromLonLat(i.lon,i.lat,v),Math.hypot(v[0],v[1])>14||n.push({id:r.id,x:v[0],z:v[1],hx:i.model.half[0]*.92,hz:i.model.half[1]*.92,top:(e.base?.(r.id)??0)+(e.top?.(r.id)??i.model.top)}))}return n});let y={R:r,pilot:r.pilot,chart:i,me:a,view:o,wish:s,visited:c,setEarth(e){l=e,r.pilot.snap?.(r.heightAt),_()},setWall(){},setView(e){o.aspect=e,r.setView({aspect:e,rect:s.rect??void 0})},setRect(e){s.rect=e,r.setView({rect:e??void 0})},setCalm(e){s.motion=e?`calm`:`full`,r.setCalm(e)},setMode(e){s.mode=e,r.setStill(e===`still`)},get gliding(){return r.gliding},get parked(){return r.parked},get holding(){return r.holding},get near(){return d},get inside(){return u},cancel:()=>r.cancel(),journey(t,n){let i=g(t);if(!i)return console.warn(`[flight] journey: no site '${t}'`);s.target=t;let a=!!e.stood?.(t);r.arriveAt(i,t,{instant:n,ready:a}),_()},journeyTo(e,t,{instant:n=!1,shot:i}={}){r.arriveAt(Ee(e,t,i),null,{instant:n,ready:!0}),_()},ready:e=>r.ready(e),reboxes:()=>r.reboxes(),retarget:()=>r.retarget(),resolve:()=>{r.resolve(!0),_()},setPose(e){r.place({lon:e.lon,lat:e.lat,agl:Math.max(e.agl??1,.04),yaw:e.yaw??0,pitch:e.pitch??0}),_()},pose:()=>({lon:a.lon,lat:a.lat,agl:a.agl,yaw:a.yaw,pitch:a.pitch}),photo:{enter(){let e=r.holding??(d.site&&d.dist<(g(d.site)?.arrive??2.5)*2?d.site:null);return e?r.photo.enter(g(e),e):!1},exit:()=>r.photo.exit(),orbit:(e,t)=>r.photo.orbit(e,t),zoom:e=>r.photo.zoom(e)},followPath:()=>!1,leavePath:()=>r.leave(),step(n){r.frame(n),_();let i=r.holding,o=e.nearest(a.lon,a.lat);d={site:o.site,dist:o.dist},i&&d.site!==i&&g(i)&&(d={site:i,dist:ie(a,g(i))});let s=e=>g(e)?.arrive??2.5;u&&u!==i&&(i||d.site!==u||d.dist>s(u)*1.3)&&(t.emit(J.leave,{id:u}),u=null);let l=a.agl<ft;u&&u!==i&&!l&&(t.emit(J.leave,{id:u}),u=null);let f=i??(!r.gliding&&l&&d.site&&d.dist<s(d.site)?d.site:null);!u&&f&&(u=f,t.emit(J.arrive,{id:u,first:!c.has(u)}),c.add(u))},rig(e){let t=r.camera(),n=t.pos[1];e.ground=Math.max(r.heightAt(t.pos[0],t.pos[2]),0),n=Math.max(n,e.ground+.012),i.world(t.pos[0],n,t.pos[2],h),e.yaw=i.trueYaw(t.pos[0],t.pos[2],t.yaw),y.look(e,h,n);let o=Math.acos(100/(100+Math.max(n,0))),s=Math.min(1,Math.max(0,(n-e.ground-3)/7));e.pitch=Math.max(-1.5,t.pitch-.75*o*s*s*(3-2*s)),e.roll=t.roll,e.fov=t.fov,e.eagle=t.eagle,e.fade=t.fade,y.toScene(a.world,a.rel),a.pos[0]=a.rel[0],a.pos[1]=a.rel[1],a.pos[2]=a.rel[2];let c=r.me;i.heading(c.x,c.z,c.yaw,p);let l=e.frame;a.yawScene=Math.atan2(p[0]*l.east[0]+p[1]*l.east[1]+p[2]*l.east[2],-(p[0]*l.south[0]+p[1]*l.south[1]+p[2]*l.south[2]));let u=Math.cos(a.pitch);return a.vel[0]=Math.sin(a.yawScene)*u*a.speed,a.vel[1]=a.vy??0,a.vel[2]=-Math.cos(a.yawScene)*u*a.speed,e},look(e,t,n){e.world[0]=t[0],e.world[1]=t[1],e.world[2]=t[2];let r=Math.hypot(t[0],t[1],t[2]),i=e.frame.up;i[0]=t[0]/r,i[1]=t[1]/r,i[2]=t[2]/r;let a=Math.atan2(i[0],i[2]);e.lon=a*dt,e.lat=Math.asin(Math.max(-1,Math.min(1,i[1])))*dt,e.alt=n??r-100;let o=e.frame.east;o[0]=Math.cos(a),o[1]=0,o[2]=-Math.sin(a);let s=e.frame.south;return s[0]=o[1]*i[2]-o[2]*i[1],s[1]=o[2]*i[0]-o[0]*i[2],s[2]=o[0]*i[1]-o[1]*i[0],m.east=o,m.up=i,m.south=s,h[0]=t[0],h[1]=t[1],h[2]=t[2],e},toScene(e,t=[0,0,0]){let n=e[0]-h[0],r=e[1]-h[1],i=e[2]-h[2];return t[0]=n*m.east[0]+r*m.east[1]+i*m.east[2],t[1]=n*m.up[0]+r*m.up[1]+i*m.up[2],t[2]=n*m.south[0]+r*m.south[1]+i*m.south[2],t},fill(e,t,n){e.lon=a.lon,e.lat=a.lat,e.alt=a.alt,e.agl=a.agl;let i=l?.sample?l.sample(a.lon,a.lat,f):null;e.water=i?1-(i.land??1):0,e.shore=i?i.shore:5,e.spd=a.speed,e.gear=a.gear,e.hdg=(a.yaw*dt%360+360)%360,e.yaw=a.yaw,e.pitch=a.pitch,e.bank=a.bank,e.vs=a.vy??0,e.boost=Math.max(a.surge??0,a.kick??0),e.energy=a.energy??0,e.skim=a.skim??0,e.near=d.site,e.nearDist=d.dist,e.target=s.target;let o=s.target&&g(s.target);return o?(e.targetDist=ie(a,o),e.targetBearing=G(a,o),e.eta=r.gliding?r.eta():a.speed>1e-4?e.targetDist/a.speed:1/0):(e.targetDist=1/0,e.targetBearing=0,e.eta=1/0),e.gliding=r.gliding,e.path=null,Object.assign(e,n),e},labelRange:30};return y}var mt={ultra:{tier:`ultra`,pixels:2.2,scale:1,aa:`msaa`,bloom:5,shadow:2048,clipN:128,slots:2,detail:1,water:1,props:{density:1,lod0Km:1,lod1Km:25},clouds:1,fps:60},high:{tier:`high`,pixels:1.6,scale:1,aa:`msaa`,bloom:3,shadow:2048,clipN:128,slots:2,detail:1,water:1,props:{density:1,lod0Km:1,lod1Km:25},clouds:1,fps:60},medium:{tier:`medium`,pixels:1,scale:1,aa:`fxaa`,bloom:3,shadow:1024,clipN:96,slots:2,detail:.7,water:.7,props:{density:.6,lod0Km:.8,lod1Km:25},clouds:1,fps:60},low:{tier:`low`,pixels:.5,scale:1,aa:`none`,bloom:0,shadow:0,clipN:64,slots:1,detail:.3,water:.4,props:{density:.4,lod0Km:0,lod1Km:20},clouds:1,fps:30},software:{tier:`software`,pixels:.25,scale:.66,aa:`none`,bloom:0,shadow:0,clipN:48,slots:1,detail:0,water:.2,props:{density:.3,lod0Km:0,lod1Km:15},clouds:0,fps:30}},ht=(e,t={})=>e.tier!==`software`&&!t.nopost,gt=/swiftshader|llvmpipe|softpipe|software|basic render|microsoft basic/i;function _t(e,{coarse:t=!1}={}){let n=``;try{let t=e.getExtension(`WEBGL_debug_renderer_info`);n=String(e.getParameter(t?t.UNMASKED_RENDERER_WEBGL:e.RENDERER)||``)}catch{}if(gt.test(n))return{tier:`software`,renderer:n,reason:`software renderer`};let r=typeof navigator<`u`?navigator:{},i=r.deviceMemory??8,a=r.hardwareConcurrency??8;return t?{tier:i<=3||a<=4&&!/apple/i.test(n)?`low`:`medium`,renderer:n,reason:`touch device`}:/nvidia|radeon|geforce|rtx|gtx|apple m\d|apple gpu/i.test(n)&&a>=8?{tier:`ultra`,renderer:n,reason:`discrete or Apple GPU`}:{tier:`high`,renderer:n,reason:`default`}}function vt(e,{motion:t=`full`,flags:n={}}={}){let r=mt[se.includes(e)?e:`high`],i={...r,props:{...r.props},calm:t===`calm`};return n.scale&&(i.scale=Math.min(1,Math.max(.25,n.scale))),i.baseScale=i.scale,i}function yt(e,t,n,r){let i=Math.max(1,e*n),a=Math.max(1,t*n),o=Math.min(1,Math.sqrt(r.pixels*1e6/(i*a)))*r.scale;return[Math.max(2,Math.round(i*o)),Math.max(2,Math.round(a*o))]}var bt=[1,.85,.7,.6,.5],xt=[...bt.slice(1).map(e=>({what:`scale ${e}`,set:(t,n)=>t.scale=n.scale*e})),{what:`antialiasing off`,set:e=>e.aa=`none`,skip:e=>e.aa===`none`},{what:`bloom off`,set:e=>e.bloom=0,skip:e=>!e.bloom},{what:`shadow map halved`,set:(e,t)=>e.shadow=t.shadow/2,skip:e=>!e.shadow},{what:`shadow map off`,set:e=>e.shadow=0,skip:e=>!e.shadow},{what:`detail down`,set:(e,t)=>(e.detail=Math.min(t.detail,.3),e.water=Math.min(t.water,.4)),skip:e=>e.detail<=.3},{what:`props halved`,set:(e,t)=>e.props.density=t.props.density*.5},{what:`30 fps`,set:e=>e.fps=30,skip:e=>e.fps<=30}],St={ultra:`high`,high:`medium`,medium:`low`,low:null,software:null},Ct=10,wt=4,Tt=4,Et=4;function Dt({Q:e,apply:t,drop:n}){let r=null,i=[],a=0,o=16,s=0,c=0,l=0,u=0,d=0,f=Ct,p=0,m=!0,h=()=>{let t=e();r={...mt[t.tier],props:{...mt[t.tier].props},scale:t.baseScale??mt[t.tier].scale},i=xt.filter(e=>!e.skip?.(r)),a=0,c=l=u=d=p=s=0,f=Ct,m=!0},g=(n,o)=>{let s=e();s.scale=r.scale,s.aa=r.aa,s.bloom=r.bloom,s.shadow=r.shadow,s.detail=r.detail,s.water=r.water,s.props.density=r.props.density,s.fps=r.fps;for(let e=0;e<n;e++)i[e].set(s,r);a=n,t(o)},_={enabled:!0,get level(){return a},reset:h,restore(){r&&r.tier===e().tier||h(),a>0&&g(0,`restored: all`),c=l=u=d=p=0},feed(t,v){if(!_.enabled)return;r&&r.tier===e().tier||h();let y=1e3/e().fps*1.1,b=Math.min(t,250)/1e3;o+=(Math.min(t,y*5)-o)*Math.min(1,b*2.5),s+=(+(t>y)-s)*Math.min(.5,b*2),u+=b;let x=s>.5&&o>y;if(c=x?c+b:0,l=x?0:l+b,p>0&&(p+=b),m){if(u<Tt)return void(c=0);m=!1}if(!(v||u<1)){if(c>=1){let t=o/y;p>0&&p<Et&&(f=Math.min(f*2,120)),p=0;let r=St[e().tier];if(a<i.length&&!(t>=wt&&r&&a===0)){let e=a+1,n=.97/Math.sqrt(t);for(;e<bt.length-1&&bt[e]>n;)e++;a>=bt.length-1&&(e=a+1),g(e,`shed: ${i[e-1].what}`)}else d+=c,r&&(d>=4||t>=wt)&&(d=0,n(r,`the frame rate could not be held`));c=l=u=0}else l>=f&&a>0&&(g(a-1,`restored: ${i[a-1].what}`),c=l=u=d=0,p=1e-6);p>=Et&&(p=0,f=Ct*.6)}},stats:()=>({level:a,rungs:i.map(e=>e.what),avgMs:+o.toFixed(1),slow:+s.toFixed(2),wait:f,shed:i.slice(0,a).map(e=>e.what)})};return _}var Ot={ultra:700,high:450,medium:220,low:160,software:160};function kt(e){let{events:t,sim:n}=e,r=n.pilot,i={labels:[]},a=t=>(...n)=>{!e.live||e.orbit?.on||e.exploreCam?.on||(e.camOverride=null,t(...n))},o=()=>e.ctx?.frame?.cam?.aspect??1.6,s=0,c=(t,n)=>{let r=performance.now();e.orbit.spin(t,n,o(),Math.min(.1,(r-s)/1e3)),s=r,e.poke()};return{ready:e.ready,on:(e,n)=>t.on(e,n),state:()=>e.state?e.state(i):i,journey(r,i={}){if(!e.live)return void(n.wish.journey={id:r,opts:i});e.orbit?.on&&(e.orbit.close(),t.emit(J.globe,{on:!1})),e.exploreCam?.on&&(e.exploreCam.close(),t.emit(J.explore,{on:!1})),e.arrive(r,!!i.instant)},journeyTo(t,r,i={}){e.live&&(e.camOverride=null,n.journeyTo(t,r,i),e.poke())},cancel:()=>n.cancel(),setTarget(e){n.wish.target=e??null},setGear:a(e=>r.setGear(e)),setThrottle:a(e=>r.setThrottle(e)),setSteer(t,n){if(e.live&&!e.exploreCam?.on){if(e.orbit?.on)return e.orbit.push(t||0,n||0);e.camOverride=null,r.setSteer(t||0,n||0)}},aim(t,n){if(e.live&&!e.exploreCam?.on){if(e.orbit?.on)return c((t||0)/2.4,(n||0)/2.4);e.camOverride=null,r.aim(t||0,n||0)}},look(t,n){if(e.live&&!e.exploreCam?.on){if(e.orbit?.on)return c((t||0)/2.4,(n||0)/2.4);r.look(t||0,n||0)}},globeView(t){return t!==void 0&&e.globeView?.(t),!!e.orbit?.on},globeSpin(t,n){e.live&&e.orbit?.on&&c(t||0,n||0)},globeZoom(t){e.live&&e.orbit?.on&&(e.orbit.zoom(t)&&e.globeView(!1),e.poke())},globeTap:(t,n)=>e.live?e.globeTap?.(t,n)??null:null,project:(t,n,r)=>e.project?.(t,n,r)??null,explore(t,n){return t!==void 0&&e.explore?.(t,n),!!e.exploreCam?.on},exploreInput(t={}){let r=e.exploreCam;if(!e.live||!r?.on)return;let i=e.canvasH?.()??800;if(t.pan&&r.pan(t.pan[0]||0,t.pan[1]||0,i,t.dt),t.zoom&&r.zoom(t.zoom[0]||1,t.zoom[1]||0,t.zoom[2]||0,i),t.turn&&r.turn(t.turn[0]||0,t.turn[1]||0),t.hold&&r.hold(...t.hold),t.glide&&r.glide(t.glide,t.glide.s),t.frame){e.ctx?.sites?.want?.(t.frame);let i=e.ctx?.sites?.seat?.(t.frame)??n.table?.seat?.(t.frame);if(i){let e=n.R?.shotFor?.(i),a=i.size??1.5,o=e?Math.hypot(e.dist??0,e.agl??0):a*2.5,s=e?Math.atan2(e.agl??0,Math.max(e.dist??0,.001)):.55,c=e?.bearing??i.vantage?.bearing??165;r.glide({lon:i.lon,lat:i.lat,dist:Math.max(o,2),heading:(c+180)%360,tilt:Math.min(72,Math.max(25,90-s*180/Math.PI))},t.s??1.6)}}e.poke()},pick:(t,n)=>e.live?e.pick?.(t,n)??null:null,setFly:a(e=>r.setFly(!!e)),setHold:a(e=>r.setHold(!!e)),brake:a(e=>r.brake(!!e)),surge:a(e=>r.surge(!!e)),cry(){if(!e.live)return;let r=n.near,i=r.site&&r.dist<Math.max(5,(e.ctx?.sites.seat(r.site)?.arrive??1.5)*2)?r.site:null;t.emit(J.cry,{id:i});let a=i&&Ce[i];a&&t.emit(J.moment,{id:i,kind:a.kind,caption:a.caption})},setTime(t){q.includes(t)&&(n.wish.time=t,e.setTime?.(t))},setEra(t){ce.includes(t)&&(n.wish.era=t,e.setEra?.(t))},setTier(t){e.live&&e.setTier(t)},setMotion(t){n.setCalm(t===`calm`),e.setMotion?.(n.wish.motion)},setSubjectRect(e){n.setRect(e?{...e}:null)},setPaused(t,r){r?n.wish.paused.add(t):n.wish.paused.delete(t),e.poke?.()},setMode(t){e.live&&(n.setMode(t===`still`?`still`:`live`),e.poke())},renderStill(){e.live&&e.draw(0)},followPath(t,r){e.live&&(e.camOverride=null,n.followPath(t,r)||console.warn(`[flight] followPath('${t}'): that path is not here to follow yet`))},leavePath:()=>n.leavePath(),photo:{enter(){e.live&&n.photo.enter()&&e.poke()},exit(){n.photo.exit(),e.poke?.()},orbit(t,r){n.photo.orbit(t||0,r||0),e.poke?.()},zoom(t){n.photo.zoom(t||1),e.poke?.()}},capture:t=>e.live?e.capture(t):Promise.reject(Error(`The flight has not drawn a frame yet.`)),pose:()=>n.pose(),setPose(t){e.live&&t&&(e.camOverride=null,n.setPose(t),e.poke())},resize:()=>e.resize?.(),dispose:()=>e.dispose(),diag:()=>e.diag?e.diag():{tier:`software`,renderer:`none`,scale:1,frameMs:0,slots:0,memoryMb:0}}}var At=e=>Number.isInteger(e)?e.toFixed(1):String(e),Z=`
#ifndef PI
#define PI 3.141592653589793
#endif
#ifndef saturate
#define saturate(x) clamp(x, 0.0, 1.0)
#endif
uniform float uTime;
uniform float uCamY;     // the camera above the sea, km
uniform vec2 uNearFar;   // km
uniform vec4 uViewport;  // w, h, 1/w, 1/h of the drawing buffer
uniform float uPixel;    // a pixel's footprint at 1 km
uniform float uExposure; // the time of day's exposure (output applies it; the sea divides by it)
uniform float uVertK;    // 1.0 (a dev flag redraws the relief at another exaggeration)
uniform float uDebug;
const vec4 TILE_INV = vec4(${Ve.map(e=>At(1/e)).join(`, `)}); // 1 / TILE_KM
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
// interleaved gradient noise: a dither that needs no texture
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
`,jt=`
#ifdef HAS_SHADOW
uniform highp sampler2DShadow tShadow;
uniform mat4 uShadowMat; // camera-relative km -> uv and depth
uniform float uShadowK;
float siteShadow(vec3 rel) {
  vec4 c = uShadowMat * vec4(rel, 1.0);
  vec2 e = min(c.xy, 1.0 - c.xy);
  float inside = step(0.0, min(e.x, e.y)) * step(c.z, 1.0);
  // four taps a texel apart on top of the hardware's own 2x2: a soft, Civ-like edge, never stair-steps
  vec2 tx = 1.0 / vec2(textureSize(tShadow, 0));
  float s = 0.25 * (texture(tShadow, c.xyz + vec3(-tx.x, -tx.y, 0.0) * 0.75) + texture(tShadow, c.xyz + vec3(tx.x, -tx.y, 0.0) * 0.75)
    + texture(tShadow, c.xyz + vec3(-tx.x, tx.y, 0.0) * 0.75) + texture(tShadow, c.xyz + vec3(tx.x, tx.y, 0.0) * 0.75));
  return mix(1.0, s, inside * smoothstep(0.0, 0.06, min(e.x, e.y)) * uShadowK);
}
#else
float siteShadow(vec3 rel) { return 1.0; }
#endif
`,Mt=jt,Nt=`
uniform vec3 uSunDir;     // TO the sun
uniform vec3 uSunCol;     // key x strength / PI
uniform vec3 uSkyCol;     // fill x strength / PI
uniform vec3 uGroundCol;  // bounce x strength / PI
uniform vec3 uShadowTint;
uniform float uSunUp;     // 0 when the key light casts nothing (dusk)
vec3 lit(vec3 albedo, vec3 n, float shadow, float ao) {
  float nl = max(dot(n, uSunDir), 0.0);
  return albedo * (uSunCol * (nl * shadow) + uSkyCol * ((0.5 + 0.5 * n.y) * ao) + uGroundCol * (0.5 - 0.5 * n.y));
}
#ifdef HAS_CLOUDS
uniform sampler2D tCloudShadow;
uniform vec4 uCloud; // the camera's uv in the tile (doubles), 1 / period, strength
float cloudShade(vec3 rel) { return 1.0 - uCloud.w * texture2D(tCloudShadow, uCloud.xy + rel.xz * uCloud.z).r; }
#else
float cloudShade(vec3 rel) { return 1.0; }
#endif
${jt}
`,Pt=`
uniform vec4 uGrade; // saturation, contrast, vignette, dither
vec3 neutral(vec3 color) {
  const float startCompression = 0.8 - 0.04;
  const float desaturation = 0.15;
  float x = min(color.r, min(color.g, color.b));
  float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
  color -= offset;
  float peak = max(color.r, max(color.g, color.b));
  if (peak < startCompression) return color;
  float d = 1.0 - startCompression;
  float newPeak = 1.0 - d * d / (peak + d - startCompression);
  color *= newPeak / peak;
  float g = 1.0 - 1.0 / (desaturation * (peak - newPeak) + 1.0);
  return mix(color, vec3(newPeak), g);
}
vec3 toSRGB(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(max(c, 1e-6), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}
#ifdef GLOBE
// The globe's look is the approved proof's: the neutral curve at exposure 1, and nothing after it but sRGB
// and dither. No grade and no filmic curve: either would grey the painted colour.
vec3 finish(vec3 hdr, vec2 uv) {
  vec3 c = toSRGB(saturate(neutral(max(hdr, 0.0) * uExposure)));
  return c + (ign(gl_FragCoord.xy) - 0.5) * (uGrade.w / 255.0);
}
#else
vec3 finish(vec3 hdr, vec2 uv) {
  vec3 c = neutral(max(hdr, 0.0) * uExposure);
#ifdef TIER_SOFT
  // the software tier keeps exposure, neutral, sRGB and dither only
  c = saturate(c);
#else
  c = mix(vec3(luma(c)), c, uGrade.x);
  c = saturate(c);
  // contrast as an S-curve in a perceptual (square-root) space, so it pivots near mid-grey and does not
  // crush the shadows the way the same curve on linear light does
  vec3 r = sqrt(c);
  r = mix(r, r * r * (3.0 - 2.0 * r), uGrade.y);
  c = r * r;
  vec2 q = uv - 0.5;
  c *= 1.0 - uGrade.z * smoothstep(0.25, 1.0, dot(q, q) * 2.4);
#endif
  c = toSRGB(c);
  return c + (ign(gl_FragCoord.xy) - 0.5) * (uGrade.w / 255.0);
}
#endif
vec4 outColour(vec3 hdr) {
#ifdef DIRECT_OUT
  return vec4(finish(hdr, gl_FragCoord.xy * uViewport.zw), 1.0);
#else
  return vec4(hdr, 1.0);
#endif
}
`,Ft=Math.PI/180,It=26.5*Ft,Lt=160,Rt=62,zt=200,Bt=1.5;function Vt(){let e=[0,0,1],t={on:!1,k:0,lon:0,lat:0,alt:Lt,want:Lt,vLon:0,vLat:0,pushX:0,pushY:0,held:0,moved:0,fov:53,yaw:0,open(e,n,r=0){t.on||(t.on=!0,t.yaw=Math.atan2(Math.sin(r),Math.cos(r)),t.lon=e,t.lat=Math.max(-80,Math.min(80,n)),t.alt=t.want=Lt,t.vLon=t.vLat=t.pushX=t.pushY=t.moved=0,t.held=9)},close(){t.on=!1,t.pushX=t.pushY=0},degPerScreen(e){let n=Math.atan(Math.tan(It)/Math.min(1,e));return 2*Math.tan(n)*t.alt/100/Ft*.9},spin(e,n,r,i=1/60){if(!t.on)return;let a=t.degPerScreen(r),o=Math.sin(t.yaw),s=Math.cos(t.yaw),c=-(e*s+n*o)*a,l=-(n*s-e*o)*a,u=c/Math.max(.5,Math.cos(t.lat*Ft)),d=-l;t.lon+=u,t.lat=Math.max(-85,Math.min(85,t.lat-d)),t.moved+=Math.abs(u)+Math.abs(d);let f=Math.max(i,1/60),p=e=>Math.max(-60,Math.min(60,e));t.vLon=p(t.vLon+(u/f-t.vLon)*.5),t.vLat=p(t.vLat+(-d/f-t.vLat)*.5),t.held=0},push(e,n){t.pushX=e,t.pushY=n},zoom(e){return!t.on||!(e>0)?!1:(t.want=Math.min(zt,t.want/e),t.want<Rt&&(t.want=Rt,!0))},update(e){let n=+!!t.on;if(t.k!==n&&(t.k=e>0?Math.min(1,Math.max(0,t.k+(n?1:-1)*e/Bt)):n),t.on&&e>0){if(t.held+=e,t.pushX||t.pushY){let e=50*(t.alt/Lt),n=Math.sin(t.yaw),r=Math.cos(t.yaw);t.vLon=(t.pushX*r+t.pushY*n)*e/Math.max(.5,Math.cos(t.lat*Ft)),t.vLat=(t.pushY*r-t.pushX*n)*e,t.held=1}if(t.held>.06){t.lon+=t.vLon*e,t.lat=Math.max(-85,Math.min(85,t.lat+t.vLat*e)),t.moved+=(Math.abs(t.vLon)+Math.abs(t.vLat))*e;let n=Math.exp(-4.5*e);t.vLon*=n,t.vLat*=n,Math.abs(t.vLon)+Math.abs(t.vLat)<.05&&(t.vLon=t.vLat=0)}t.lon=((t.lon+180)%360+360)%360-180,t.alt+=(t.want-t.alt)*(1-Math.exp(-8*e))}},blend(r,i,a){let o=t.k*t.k*(3-2*t.k),s=Math.cos(t.lat*Ft);e[0]=s*Math.sin(t.lon*Ft),e[1]=Math.sin(t.lat*Ft),e[2]=s*Math.cos(t.lon*Ft);let c=r.frame.up,l=Math.max(-1,Math.min(1,c[0]*e[0]+c[1]*e[1]+c[2]*e[2])),u=Math.acos(l),d=1-o,f=o;if(u>1e-4&&u<Math.PI-.001){let e=Math.sin(u);d=Math.sin((1-o)*u)/e,f=Math.sin(o*u)/e}let p=c[0]*d+e[0]*f,m=c[1]*d+e[1]*f,h=c[2]*d+e[2]*f,g=Math.hypot(p,m,h)||1,_=Math.exp(Math.log(r.alt+1)*(1-o)+Math.log(t.alt+1)*o)-1,v=100+_;p=p/g*v,m=m/g*v,h=h/g*v;let y=Math.atan2(Math.sin(r.yaw),Math.cos(r.yaw)),b=Math.atan2(Math.sin(t.yaw-y),Math.cos(t.yaw-y)),x=r.pitch,S=r.roll,C=r.fov||50;return n[0]=p,n[1]=m,n[2]=h,a(r,n,_),r.yaw=y+b*o,r.pitch=x+(-Math.PI/2+.001-x)*o,r.roll=S*(1-o),t.fov=2*Math.atan(Math.tan(It)/Math.min(1,i))/Ft,r.fov=C+(t.fov-C)*o,r.eagle=(r.eagle??1)*(1-o),r.ground*=1-o,r}},n=[0,0,0];return t}var Ht=Math.PI/180,Ut=2,Wt=160,Gt=1.2,Kt=26.5*Ht,qt=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},Jt=e=>((e+180)%360+360)%360-180,Yt=e=>74-74*qt(14,110,e),Xt=e=>60-60*qt(5,90,e);function Zt(){let e=[0,0,0],t=[0,0,0],n=[0,0,0],r={on:!1,k:0,lon:0,lat:0,dist:20,want:20,heading:0,tilt:0,vLon:0,vLat:0,held:9,keys:{x:0,y:0,r:0,t:0,z:0},anim:null,fov:50,floor:Ut,open(e={}){r.on=!0,r.lon=e.lon??0,r.lat=Math.max(-85,Math.min(85,e.lat??0)),r.dist=r.want=Math.max(Ut,Math.min(Wt,e.dist??20)),r.heading=e.heading??0,r.tilt=e.tilt==null?0:e.tilt-Xt(r.dist),r.vLon=r.vLat=0,r.held=9,r.anim=null,r.keys={x:0,y:0,r:0,t:0,z:0},e.instant&&(r.k=1)},close(){r.on=!1,r.anim=null,r.keys={x:0,y:0,r:0,t:0,z:0}},eff(){return Math.max(0,Math.min(Yt(r.dist),Xt(r.dist)+r.tilt))},unitsPerPx(e){return 2*Math.tan(r.fov*Ht/2)*r.dist/Math.max(e,1)},slide(e,t){let n=r.heading*Ht,i=t*Math.cos(n)-e*Math.sin(n),a=t*Math.sin(n)+e*Math.cos(n),o=i/100/Ht,s=a/100/Ht/Math.max(.5,Math.cos(r.lat*Ht));return r.lat=Math.max(-85,Math.min(85,r.lat+o)),r.lon=Jt(r.lon+s),[s,o]},pan(e,t,n,i=1/60){if(!r.on)return;r.anim=null;let a=r.unitsPerPx(n)*(1+r.eff()/90*.6),[o,s]=r.slide(-e*a,t*a),c=Math.max(i,1/240),l=e=>Math.max(-60,Math.min(60,e));r.vLon=l(r.vLon+(o/c-r.vLon)*.5),r.vLat=l(r.vLat+(s/c-r.vLat)*.5),r.held=0},zoom(e,t=0,n=0,i=1){if(!r.on||!(e>0))return;r.anim=null;let a=r.want;r.want=Math.max(Ut,Math.min(Wt,r.want/e));let o=1-r.want/a;if(o>0&&(t||n)){let e=r.unitsPerPx(i)*(1+r.eff()/90*.6);r.slide(t*e*o,-n*e*o)}},turn(e,t){r.on&&(r.anim=null,r.heading=Jt(r.heading+e),r.tilt+=t,r.clampTilt())},clampTilt(){let e=Xt(r.dist);r.tilt=Math.max(-e,Math.min(Yt(r.dist)-e,r.tilt))},hold(e,t,n,i,a){r.keys={x:e||0,y:t||0,r:n||0,t:i||0,z:a||0},(e||t||n||i||a)&&(r.anim=null)},glide(e,t=1.4){if(!r.on)return;r.want=r.dist,r.vLon=r.vLat=0,r.anim={t:0,s:Math.max(.01,t),from:{lon:r.lon,lat:r.lat,dist:r.dist,heading:r.heading,tilt:r.tilt},to:{lon:e.lon??r.lon,lat:e.lat??r.lat,dist:Math.max(Ut,Math.min(Wt,e.dist??r.dist)),heading:e.heading??r.heading,tilt:r.tilt}};let n=r.anim.to;e.tilt!=null&&(n.tilt=e.tilt-Xt(n.dist))},update(e){let t=+!!r.on;if(r.k!==t&&(r.k=e>0?Math.min(1,Math.max(0,r.k+(t?1:-1)*e/Gt)):t),r.on&&e>0){if(r.held+=e,r.anim){let t=r.anim;t.t=Math.min(1,t.t+e/t.s);let n=t.t*t.t*(3-2*t.t);r.lon=Jt(t.from.lon+Jt(t.to.lon-t.from.lon)*n),r.lat=t.from.lat+(t.to.lat-t.from.lat)*n;let i=Math.hypot(Jt(t.to.lon-t.from.lon)*Math.cos(r.lat*Ht),t.to.lat-t.from.lat)*Ht*100,a=Math.min(Wt,Math.max(t.from.dist,t.to.dist,i*1.2)),o=Math.log(t.from.dist)*(1-n)+Math.log(t.to.dist)*n,s=Math.max(0,Math.log(a)-Math.max(Math.log(t.from.dist),Math.log(t.to.dist)))*Math.sin(Math.PI*n);r.dist=r.want=Math.exp(o+s),r.heading=Jt(t.from.heading+Jt(t.to.heading-t.from.heading)*n),r.tilt=t.from.tilt+(t.to.tilt-t.from.tilt)*n,t.t>=1&&(r.anim=null)}else{let t=r.keys;if(t.x||t.y){let n=r.dist*.9*e;r.slide(t.x*n,t.y*n),r.held=1,r.vLon=r.vLat=0}if(t.r&&(r.heading=Jt(r.heading+t.r*80*e)),t.t&&(r.tilt+=t.t*50*e),t.t&&r.clampTilt(),t.z&&(r.want=Math.max(Ut,Math.min(Wt,r.want*Math.exp(-t.z*1.6*e)))),r.want<r.floor&&(r.want+=(r.floor-r.want)*(1-Math.exp(-6*e))),r.held>.06&&(r.vLon||r.vLat)){r.lon=Jt(r.lon+r.vLon*e),r.lat=Math.max(-85,Math.min(85,r.lat+r.vLat*e));let t=Math.exp(-4.5*e);r.vLon*=t,r.vLat*=t,Math.abs(r.vLon)+Math.abs(r.vLat)<1e-4&&(r.vLon=r.vLat=0)}r.dist=Math.exp(Math.log(r.dist)+(Math.log(r.want)-Math.log(r.dist))*(1-Math.exp(-9*e)))}}},place(i=0){let a=r.lon*Ht,o=r.lat*Ht,s=Math.cos(o);n[0]=s*Math.sin(a),n[1]=Math.sin(o),n[2]=s*Math.cos(a);let c=100+Math.max(i,0);e[0]=n[0]*c,e[1]=n[1]*c,e[2]=n[2]*c;let l=Math.cos(a),u=-Math.sin(a),d=n[1]*u,f=n[2]*l-n[0]*u,p=-n[1]*l,m=r.heading*Ht,h=r.eff()*Ht,g=d*Math.cos(m)+l*Math.sin(m),_=f*Math.cos(m),v=p*Math.cos(m)+u*Math.sin(m),y=r.dist*Math.sin(h),b=r.dist*Math.cos(h);return t[0]=e[0]-g*y+n[0]*b,t[1]=e[1]-_*y+n[1]*b,t[2]=e[2]-v*y+n[2]*b,{C:t,T:e}},at:()=>n,eye(e=0){r.place(e);let n=Math.hypot(t[0],t[1],t[2]);return{lon:Math.atan2(t[0],t[2])/Ht,lat:Math.asin(t[1]/n)/Ht,alt:n-100}},blend(n,i,a,o){let s=r.k*r.k*(3-2*r.k),c=Math.max(o?.(r.lon,r.lat)??0,0);r.place(c);let l=Math.hypot(t[0],t[1],t[2]),u={lon:Math.atan2(t[0],t[2])/Ht,lat:Math.asin(t[1]/l)/Ht},d=Math.max(o?.(u.lon,u.lat)??0,0);if(l-100<d+.15){let e=(100+d+.15)/l;t[0]*=e,t[1]*=e,t[2]*=e,l=100+d+.15}let f=n.frame.up,p=t[0]/l,m=t[1]/l,h=t[2]/l,g=Math.max(-1,Math.min(1,f[0]*p+f[1]*m+f[2]*h)),_=Math.acos(g),v=1-s,y=s;if(_>1e-5&&_<Math.PI-.001){let e=Math.sin(_);v=Math.sin((1-s)*_)/e,y=Math.sin(s*_)/e}let b=f[0]*v+p*y,x=f[1]*v+m*y,S=f[2]*v+h*y,C=Math.hypot(b,x,S)||1,w=l-100,T=Math.exp(Math.log(Math.max(n.alt,.01)+1)*(1-s)+Math.log(w+1)*s)-1,E=100+T,D=n.world,O=n.yaw,k=n.pitch,A=n.roll,j=n.fov||50;a(n,[b/C*E,x/C*E,S/C*E],T);let M=n.frame,ee=e[0]-D[0],N=e[1]-D[1],P=e[2]-D[2],F=ee*M.east[0]+N*M.east[1]+P*M.east[2],I=-(ee*M.south[0]+N*M.south[1]+P*M.south[2]),L=ee*M.up[0]+N*M.up[1]+P*M.up[2],R=Math.atan2(F,I),z=Math.max(-Math.PI/2+.001,Math.atan2(L,Math.hypot(F,I)));n.yaw=O+Math.atan2(Math.sin(R-O),Math.cos(R-O))*s,n.pitch=k+(z-k)*s,n.roll=A*(1-s);let B=2*Math.atan(Math.tan(Kt)/Math.min(1,i))/Ht;return r.fov=50+(B-50)*qt(60,Wt,r.dist),n.fov=j+(r.fov-j)*s,n.eagle=(n.eagle??1)*(1-s),n.ground=(n.ground??0)*(1-s)+d*s,n}};return r}var Qt={MIN:Ut,MAX:Wt},$t=32767,en=0,tn=1,nn=2,rn=3,an=4,on=5,sn=e=>e<=3?0:e<=5?1:e<=7?2:3,cn=[2.6,2,1.6,1.3];async function ln(e){let t=await fetch(e);if(!t.ok)throw Error(`the atlas did not load (${t.status})`);let n=await t.arrayBuffer(),r=new Uint8Array(n,0,2);if(r[0]!==31||r[1]!==139)return n;if(typeof DecompressionStream!=`function`)throw Error(`this browser cannot unpack the atlas`);return new Response(new Blob([n]).stream().pipeThrough(new DecompressionStream(`gzip`))).arrayBuffer()}function un(e,t,n,r,i){e.moveTo((t[i-1]+t[0])/2,(n[i-1]+n[0])/2);for(let a=0;a<i;a++){let o=a+1===i?0:a+1,s=(t[a]+t[o])/2,c=(n[a]+n[o])/2;r[a]?(e.lineTo(t[a],n[a]),e.lineTo(s,c)):e.quadraticCurveTo(t[a],n[a],s,c)}e.closePath()}function dn(e,t,n,r){e.moveTo(t[0],n[0]);for(let i=1;i<r-1;i++)e.quadraticCurveTo(t[i],n[i],(t[i]+t[i+1])/2,(n[i]+n[i+1])/2);e.lineTo(t[r-1],n[r-1])}function fn(e){let t=new DataView(e);if(t.getUint32(0,!0)!==827085889)throw Error(`not an atlas file`);let n=t.getFloat32(4,!0),r=t.getFloat32(8,!0),i=t.getFloat32(12,!0),a=t.getFloat32(16,!0),o=t.getUint16(20,!0),s={west:n,south:r,w:i,h:a,land:new Path2D,lake:new Path2D,ice:new Path2D,shelf:new Path2D,border:new Path2D,rivers:cn.map(()=>new Path2D),points:0},c=22,l=new Float32Array(4096),u=new Float32Array(4096),d=new Uint8Array(4096);for(let e=0;e<o;e++){let e=t.getUint8(c),o=t.getUint32(c+1,!0);c+=5;for(let f=0;f<o;f++){let o=t.getUint8(c),f=t.getUint32(c+1,!0);c+=5,f>l.length&&(l=new Float32Array(f*2),u=new Float32Array(f*2),d=new Uint8Array(f*2));let p=t.getUint16(c,!0),m=t.getUint16(c+2,!0);c+=4;for(let e=0;e<f;e++)e&&(p+=t.getInt16(c,!0),m+=t.getInt16(c+2,!0),c+=4),l[e]=n+p/$t*i,u[e]=r+m/$t*a,d[e]=+(p===0||p===$t||m===0||m===$t);if(s.points+=f,e===nn)dn(s.rivers[sn(o)],l,u,f);else if(e===rn)dn(s.border,l,u,f);else{let t=l[f-1]===l[0]&&u[f-1]===u[0]?f-1:f;t>=3&&un(e===en?s.land:e===tn?s.lake:e===an?s.ice:e===on?s.shelf:s.land,l,u,d,t)}}}return s}function pn(e,t,n){let r=null,i=null,a=new Map,o=new Map,s=()=>r??=ln(e+`world.bin.gz`).then(fn),c=()=>i??=fetch(e+`index.json`).then(e=>e.json()).then(e=>new Set(e.tiles));async function l(t){let n=a.get(t);return n?(a.delete(t),a.set(t,n),n):(n=(await c()).has(t)?ln(`${e}t_${t}.bin.gz`).then(fn).catch(()=>(a.delete(t),null)):Promise.resolve(null),a.set(t,n),a.size>20&&a.delete(a.keys().next().value),n)}async function u(e){let{slot:r,w:i,h:a,west:c,south:u,lonSpan:d,latSpan:f}=e,p;if(e.fine){let e=[],t=Math.floor((c+180)/10),n=Math.floor((c+d+180)/10),r=Math.max(0,Math.floor((u+90)/10)),i=Math.min(17,Math.floor((u+f+90)/10));for(let a=r;a<=i;a++)for(let r=t;r<=n;r++)e.push(l(`${(r%36+36)%36}_${a}`));p=(await Promise.all(e)).filter(Boolean)}else p=[await s()];let m=o.get(r);m&&m.width===i&&m.height===a||(m=t(i,a),o.set(r,m));let h=m.getContext(`2d`,{alpha:!1});h.setTransform(1,0,0,1,0,0),h.globalCompositeOperation=`source-over`,h.fillStyle=`#000`,h.fillRect(0,0,i,a),h.globalCompositeOperation=`lighter`,h.lineJoin=h.lineCap=`round`;let g=i/d,_=a/f,v=e.thin??1;for(let t of p){if(t.south>u+f||t.south+t.h<u)continue;let r=t.w>=360?[-360,0,360]:[360*Math.round((c+d/2-(t.west+t.w/2))/360)];for(let i of r){if(t.west+i>c+d||t.west+t.w+i<c)continue;let r=(i-c)*g,a=-u*_;h.setTransform(g,0,0,_,r,a),h.fillStyle=`rgb(127,0,0)`,h.fill(t.land,`evenodd`),h.fillStyle=`rgb(128,0,0)`,h.fill(t.ice,`evenodd`),h.fillStyle=`rgb(255,0,0)`,h.fill(t.shelf,`evenodd`),n&&await n(),h.setTransform(g,0,0,_,r,a),h.fillStyle=`rgb(0,255,0)`,h.fill(t.lake,`evenodd`);let o=new DOMMatrix([g,0,0,_,r,a]);h.setTransform(1,0,0,1,0,0),h.strokeStyle=`rgb(0,255,0)`;for(let n=0;n<t.rivers.length;n++){if(e.rivers!=null&&n>e.rivers)continue;let r=new Path2D;r.addPath(t.rivers[n],o),h.lineWidth=cn[n]*v,h.stroke(r)}let s=new Path2D;s.addPath(t.border,o),h.strokeStyle=`rgb(0,0,255)`,h.lineWidth=1.5*v,h.stroke(s),n&&await n()}}return h.setTransform(1,0,0,1,0,0),m}return{draw:u}}var mn=Math.PI/180,hn=1.25,gn=80,_n=2.2,vn=4.5,yn=21,bn={ultra:[4096,2048],high:[4096,2048],medium:[4096,1536],low:[2048,1024],software:[4096,0]};function xn(e,t){let n=new D(new Uint8Array([0,0,0,255]),1,1);n.needsUpdate=!0,t.uAtlasG={value:n},t.uAtlasMul={value:new R(1,1,1)};let r=[0,1,2].map(e=>(t[`uAtlas${e}`]={value:n},t[`uAtlasR${e}`]={value:new k(0,0,0,0)},{k:e,want:0,tex:null,busy:!1,drawn:null,rect:t[`uAtlasR${e}`].value,slot:`l${e}`})),i={tex:null,busy:!1,size:0,slot:`g`},a=()=>bn[e.Q.tier]??bn.high,o=()=>e.Q.tier===`software`,s=()=>e.Q.tier===`software`?1:Math.min(8,e.renderer.capabilities.getMaxAnisotropy()),l=null,u=null,d=!1,f=0,p=new Map,h=new URL(`/earth/atlas/`,location.href).href,v=()=>{l?.terminate(),l=null,u=pn(h,(e,t)=>Object.assign(document.createElement(`canvas`),{width:e,height:t}),()=>new Promise(e=>setTimeout(e,0)));for(let[e,t]of p)p.delete(e),t.resolve(y(t.job))},y=e=>u.draw(e).then(e=>createImageBitmap(e));try{l=new Worker(new URL(`/assets/atlas.worker-DlKdLxL_.js`,``+import.meta.url),{type:`module`}),l.onmessage=e=>{let t=e.data;if(t.type===`unable`)return v();let n=p.get(t.id);if(!n)return t.bitmap?.close?.();p.delete(t.id),t.type===`done`?n.resolve(t.bitmap):n.reject(Error(t.error))},l.onerror=()=>v(),l.postMessage({type:`init`,base:h})}catch{v()}let b=e=>u?y(e):new Promise((t,n)=>{let r=++f;p.set(r,{resolve:t,reject:n,job:e}),l.postMessage({type:`draw`,id:r,job:e})}),x=[];function S(e,t,n){let r=e.tex;return r&&(r.image.width!==t.width||r.image.height!==t.height)&&(r.dispose(),r.image.close?.(),r=null),r?(r.image.close?.(),r.image=t):(r=new M(t),r.flipY=!1,r.colorSpace=``,r.wrapS=n?_:g,r.wrapT=g,r.minFilter=c,r.magFilter=m,r.generateMipmaps=!0,e.tex=r),r.anisotropy=s(),r.needsUpdate=!0,r}let C=null;function w(){let e=a()[0];return i.busy=!0,i.size=e,b({slot:`g`,w:e,h:e/2,west:-180,south:-90,lonSpan:360,latSpan:180,fine:!1,thin:o()?.7:e>=4096?1:.8}).then(e=>{if(d)return e.close?.();t.uAtlasG.value=S(i,e,!0),t.uAtlasMul.value.set(1,1,1)}).finally(()=>i.busy=!1)}function T(){return e.assets.texture(`/earth/global-land-4096.png`,{srgb:!1,repeat:!0,flipY:!0}).then(e=>{if(d)return e.dispose();e.wrapT=g,t.uAtlasG.value=e,t.uAtlasMul.value.set(.5,0,0)})}let E=new R,O=e=>e-360*Math.round(e/360),A=0,j=-1;function ee(t,n,r){let i=n.cam;e.camera.getWorldDirection(E);let o=Math.hypot(E.x,E.z),s=o>.001?Math.min(i.alt*1.2,r*mn*100*.07)/o:0,c=Math.max(Math.cos(i.lat*mn),.2),l=Math.max(-90+r/2,Math.min(90-r/2,i.lat+-E.z*s/100/mn)),u=i.lon+E.x*s/(100*c)/mn,f=Math.min(360,r/Math.max(Math.cos(l*mn),.2)),p=a()[1],m=t.drawn;if(m&&m.span===r&&m.px===p&&Math.abs(l-m.lat)<r/6&&Math.abs(O(u-m.lon))<m.lonSpan/6)return!1;t.busy=!0;let h={slot:t.slot,w:p,h:p,west:u-f/2,south:l-r/2,lonSpan:f,latSpan:r,fine:r<yn};return b(h).then(e=>{if(d)return e.close?.();x.push({L:t,bitmap:e,job:h,drawn:{lon:u,lat:l,span:r,lonSpan:f,px:p}})}).catch(()=>{A++,t.busy=!1}),!0}let N=new R,P=0,F=null;return{land(){let e=4096,t=2048;return b({slot:`d`,w:e,h:t,west:-180,south:-90,lonSpan:360,latSpan:180,fine:!1,thin:1}).then(n=>{let r=Object.assign(document.createElement(`canvas`),{width:e,height:t}),i=r.getContext(`2d`,{willReadFrequently:!0});i.drawImage(n,0,0,e,t),n.close?.();let a=new Uint8Array(e*t);for(let n=0;n<t;n+=256){let r=Math.min(256,t-n),o=i.getImageData(0,n,e,r).data;for(let t=0,i=e*r;t<i;t++)a[n*e+t]=o[t*4]}return r.width=r.height=0,{w:e,h:t,d:a}}).catch(()=>null)},valley(){return b({slot:`v`,w:2048,h:1024,west:-180,south:-90,lonSpan:360,latSpan:180,fine:!1,thin:1}).then(e=>{let t=1024,n=Object.assign(document.createElement(`canvas`),{width:t,height:512}),r=n.getContext(`2d`,{willReadFrequently:!0});r.imageSmoothingQuality=`high`,r.drawImage(e,0,0,t,512),e.close?.();let i=r.getImageData(0,0,t,512).data,a=new Uint8Array(t*512);for(let e=0;e<a.length;e++)a[e]=i[e*4+1];let o=new Uint8Array(t*512);for(let e=0;e<512;e++)for(let n=0;n<t;n++){let r=0;for(let i=-1;i<=1;i++){let o=Math.min(511,Math.max(0,e+i))*t;r+=a[o+(n+t-1)%t]+a[o+n]*2+a[o+(n+1)%t]}o[e*t+n]=Math.min(255,Math.round(r/12*1.6))}return n.width=n.height=0,{w:t,h:512,d:o}}).catch(()=>null)},warm(){return C??=w().catch(e=>(console.warn(`[flight] the atlas could not be drawn; the land map stands in`,e?.message??e),A=99,T()))},update(n){let s=x.shift();if(s){let n=S(s.L,s.bitmap,!1);e.mark?.(`atlas map ${s.L.k} ${s.bitmap.width}px`),t[`uAtlas${s.L.k}`].value=n,s.L.rect.set(s.job.west*mn%(2*Math.PI),s.job.south*mn,1/(s.job.lonSpan*mn),1/(s.job.latSpan*mn)),s.L.drawn=s.drawn,s.L.busy=!1}if(A>6)return;!i.busy&&i.size&&i.size!==a()[0]&&t.uAtlasMul.value.y>0&&w().catch(()=>{});let c=t.uCamG.value,l=N.distanceTo(c);P=n.dt>0&&l<4?P+(l/n.dt-P)*Math.min(1,n.dt*2):0,N.copy(c),F=n.cam;let u=P/100/mn*6,d=2*Math.log2(Math.max(n.cam.alt*_n,u*vn,hn)/hn);(j<0||Math.abs(d-j)>.75)&&(j=Math.min(10,Math.max(0,Math.round(d))));let f=hn*2**(j/2),p=r.some(e=>e.busy);for(let e=r.length-1;e>=0;e--){let t=r[e],i=f*4**e;t.want=i>gn||o()?0:i,t.want?p||=ee(t,n,i):t.drawn&&!t.busy&&(t.rect.set(0,0,0,0),t.drawn=null)}},busy(){if(i.busy)return!0;if(P<.01)return x.length>0||r.some(e=>e.busy);let e=F;return r.some(t=>t.want&&(!t.drawn||t.drawn.span>t.want*2.1||t.drawn.span<t.want/2.1||e&&(Math.abs(e.lat-t.drawn.lat)>t.drawn.span*.4||Math.abs(O(e.lon-t.drawn.lon))>t.drawn.lonSpan*.4)))},stats:()=>({worker:!!l,whole:i.size,levels:r.map(e=>e.drawn?`${+e.drawn.span.toFixed(2)} deg @ ${e.drawn.px}px`:null),failed:A}),dispose(){d=!0,l?.terminate();for(let e of x)e.bitmap.close?.();for(let e of[i,...r])e.tex?.dispose(),e.tex?.image?.close?.();n.dispose()}}}var Sn=[2.4,7],Cn=`const vec2 PAD_HOLD = vec2(${Sn[0].toFixed(1)}, ${Sn[1].toFixed(1)});`,wn=`
#ifndef HAS_TN3
#define HAS_TN3
uniform sampler2D uNoise;
float tn3(vec3 x) {
  vec3 p = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  p = mod(p, 256.0);
  vec2 rg = textureLod(uNoise, (p.xy + vec2(37.0, 17.0) * p.z + f.xy + 0.5) / 256.0, 0.0).yx;
  return mix(rg.x, rg.y, f.z);
}
#endif
`,Tn=4.5,En=`
uniform float uCloudT; // the drift
${wn}
#define cn3 tn3
// Soft round puffs, few of them: each octave is turned against the last and the whole field is pushed about
// by a slower one, so no edge follows the noise's own grid, and the threshold is wide, so no edge is hard.
float cloudAt(vec3 d) {
  vec3 p = d * 20.0 + vec3(uCloudT, 0.0, uCloudT * 0.6);
  p += (vec3(cn3(p * 0.45 + 3.1), cn3(p * 0.45 + 17.7), cn3(p * 0.45 + 41.3)) - 0.5) * 2.2;
  vec3 q = vec3(p.x * 0.8 - p.z * 0.6, p.y, p.x * 0.6 + p.z * 0.8) * 2.03 + 5.2;
  vec3 r = vec3(q.x, q.y * 0.8 - q.z * 0.6, q.y * 0.6 + q.z * 0.8) * 2.11 + 9.7;
  float f = cn3(p) * 0.56 + cn3(q) * 0.29 + cn3(r) * 0.15;
  float weather = cn3(d * 2.6 + 7.0); // whole skies are clear: the layer is sparse
  return smoothstep(0.5, 0.86, f) * smoothstep(0.52, 0.74, weather);
}
// The same skies from out in space (the whole-globe view): broader and rounder, with little of the pushing
// about. The near field's wisps are a few pixels wide from there and read as scratches on the sea.
float cloudFar(vec3 d) {
  vec3 p = d * 8.0 + vec3(uCloudT, 0.0, uCloudT * 0.6) * 0.4;
  p += (vec3(cn3(p * 0.5 + 3.1), cn3(p * 0.5 + 17.7), cn3(p * 0.5 + 41.3)) - 0.5) * 0.7;
  vec3 q = vec3(p.x * 0.8 - p.z * 0.6, p.y, p.x * 0.6 + p.z * 0.8) * 2.03 + 5.2;
  float f = cn3(p) * 0.62 + cn3(q) * 0.38;
  return smoothstep(0.55, 0.8, f) * smoothstep(0.5, 0.74, cn3(d * 2.6 + 7.0));
}
`,Dn=`
uniform mat3 uRot;
uniform vec3 uCamG;
varying vec3 vP;
void main() {
  vP = position;
  gl_Position = projectionMatrix * viewMatrix * vec4(uRot * (position - uCamG), 1.0);
}
`,On=`
${Z}
${Pt}
${En}
uniform vec4 uPads[16];
uniform vec3 uCamG, uSunG, uSunTint;
uniform float uR;
varying vec3 vP;
void main() {
  vec3 d = normalize(vP);
  float alt = length(uCamG) - uR;
  float out_ = smoothstep(30.0, 90.0, alt);
  float a = out_ < 1.0 ? cloudAt(d) : 0.0;
  if (out_ > 0.0) a = mix(a, cloudFar(d), out_);
  // never over an attraction: the layer thins to nothing above each
  for (int i = 0; i < 16; i++) {
    vec4 p = uPads[i];
    if (p.w > 0.0) a *= smoothstep(p.w * 3.0, p.w * 8.0, length(d - p.xyz));
  }
  // and never a sheet in the face: it thins as the camera passes through its height
  a *= smoothstep(0.25, 1.6, abs(alt - ${Tn.toFixed(1)}));
  if (a < 0.01) discard;
  float sunUp = dot(d, uSunG);
  float day = smoothstep(-0.12, 0.18, sunUp);
  vec3 lit = mix(vec3(0.60, 0.67, 0.82), vec3(1.0), 0.45 + 0.55 * cn3(d * 24.0 * 2.3 + uSunG * 0.6)) * mix(vec3(1.0), uSunTint, 0.6);
  vec3 col = lit * (0.12 + 1.25 * day) + vec3(0.02, 0.03, 0.07) * (1.0 - day);
  gl_FragColor = vec4(outColour(col).rgb, a * 0.82);
}
`,kn=`
${wn}
#define pn3 tn3
// A broad soft wash says how green or how dry a place is (the satellite's colour, averaged over half a
// degree); the colour itself is a painted palette, so grassland is a fresh green, forest a deep one, and
// only real desert goes gold. L: how light the wash is there; arid: how dry.
vec3 washPaint(vec2 uv, out float L, out float arid) {
  vec3 raw = texture2D(uWash, uv).rgb;
  L = luma(raw);
  float sum = raw.r + raw.g + raw.b + 1e-3;
  float warm = (raw.r - raw.g) / sum;
  float ar = smoothstep(0.015, 0.11, warm) * smoothstep(0.05, 0.22, L);
  arid = ar * sqrt(ar);
  // (a model world's colours: meadow and forest greens that stay bright in shade, warm ochre desert)
  vec3 lush = mix(vec3(0.03, 0.13, 0.035), vec3(0.14, 0.40, 0.06), smoothstep(0.02, 0.11, L));
  lush = mix(lush, vec3(0.30, 0.40, 0.08), smoothstep(0.0, 0.05, warm) * 0.55);
  vec3 dry = mix(vec3(0.62, 0.38, 0.15), vec3(0.88, 0.66, 0.36), smoothstep(0.2, 0.5, L));
  vec3 c = mix(lush, dry, arid);
  return c * mix(1.0, clamp(L / (0.05 + 0.4 * arid), 0.6, 1.4), 0.35);
}
// broad pools far off; close to, the brush's own patches (two tones with a soft, definite edge) and a grain
vec3 paperOn(vec3 c, vec3 d, float away) {
#ifndef TIER_LOW
  vec3 g = d * uR;
  float pool = pn3(g * 1.1) * 0.6 + pn3(g * 3.7) * 0.4 - 0.5;
  c *= 1.0 + 0.22 * pool * (1.0 - smoothstep(4.0, 16.0, away));
  float close = 1.0 - smoothstep(1.2, 6.0, away);
  // (read only where they show: a real GPU skips the reads; and the phone's tier keeps the broad patch alone)
  if (close > 0.0) {
    float patch1 = smoothstep(0.46, 0.54, pn3(g * 2.6) * 0.65 + pn3(g * 7.3) * 0.35);
#ifdef TIER_MID
    c *= 1.0 + close * 0.17 * (patch1 - 0.5);
#else
    float patch2 = smoothstep(0.47, 0.53, pn3(g * 11.0 + 5.0) * 0.6 + pn3(g * 29.0) * 0.4);
    c *= 1.0 + close * (0.17 * (patch1 - 0.5) + 0.11 * (patch2 - 0.5) * (1.0 - smoothstep(0.6, 3.0, away)));
    c *= 1.0 + 0.08 * (pn3(g * 110.0) - 0.5) * (1.0 - smoothstep(0.3, 2.0, away));
#endif
  }
#endif
  return c;
}
#ifndef HAS_VALLEY
#define HAS_VALLEY
uniform sampler2D uValley; // how near a drawn river or lake a place is (globe/index.js: the atlas's water, small and soft)
float valleyAt(vec2 uv) { return smoothstep(0.03, 0.3, textureLod(uValley, uv, 0.0).r); }
#endif
uniform sampler2D uWoods; // how wooded each place is (the dressing's land cover, public/flight/cover/woods-2048.webp; black until it loads)
// The land is never one green or one sand: darker woods and olive or straw patches on green ground, banded
// rock and paler flats on desert, at two scales.
vec3 variety(vec3 c, vec3 d, float arid) {
#ifndef TIER_LOW
  vec3 g = d * uR;
#ifdef TIER_MID
  // (the phone's tier: one read for each patch, where the others take two, and no olive)
  float woods = smoothstep(0.5, 0.62, pn3(g * 0.9 + 21.0));
  float straw = smoothstep(0.52, 0.66, pn3(g * 1.6 + 50.0));
  float olive = 0.0;
#else
  float woods = smoothstep(0.5, 0.62, pn3(g * 0.55 + 21.0) * 0.6 + pn3(g * 1.9 + 3.0) * 0.4);
  float straw = smoothstep(0.52, 0.66, pn3(g * 0.8 + 50.0) * 0.5 + pn3(g * 3.1 + 8.0) * 0.5);
  float olive = smoothstep(0.45, 0.6, pn3(g * 4.7 + 13.0));
#endif
  vec3 green = mix(c, c * vec3(0.5, 0.68, 0.46), woods * 0.75);
  green = mix(green, green * vec3(1.32, 1.14, 0.56), straw * (1.0 - woods) * 0.55);
  green = mix(green, green * vec3(0.86, 0.9, 0.62), olive * 0.3);
  float band = pn3(g * vec3(0.35, 1.4, 0.35) + 70.0);
  vec3 sand = c * mix(vec3(0.78, 0.7, 0.62), vec3(1.14, 1.08, 0.98), smoothstep(0.3, 0.7, pn3(g * 0.4 + 31.0) * 0.6 + band * 0.4));
#ifndef TIER_MID
  sand = mix(sand, sand * vec3(1.06, 0.9, 0.74), smoothstep(0.55, 0.7, pn3(g * 1.3 + 90.0)) * 0.5);
#endif
  c = mix(green, sand, arid);
  // a river through dry country carries a green valley with it, widening where its branches fan out
  vec3 gd = normalize(d);
  float wetV = textureLod(uValley, vec2(atan(gd.x, gd.z) / (2.0 * PI) + 0.5, asin(clamp(gd.y, -1.0, 1.0)) / PI + 0.5), 0.0).r;
  c = mix(c, vec3(0.17, 0.3, 0.08) * (0.85 + 0.3 * pn3(g * 3.0)), smoothstep(0.02, 0.22, wetV) * arid * 0.85);
  // the real woods, darker and greener, from about 6 units up: where the dressing's little trees thin and
  // stop, the wood they stood in stays on the ground
  float wd = textureLod(uWoods, vec2(atan(gd.x, gd.z) / (2.0 * PI) + 0.5, asin(clamp(gd.y, -1.0, 1.0)) / PI + 0.5), 0.0).r;
  wd *= smoothstep(5.0, 9.0, length(uCamG) - uR) * (0.85 + 0.3 * pn3(g * 2.2 + 40.0));
  c = mix(c, c * vec3(0.46, 0.66, 0.4), min(wd, 1.0) * 0.85);
#endif
  return c;
}
// the land lit: the sun on its slope, the sky's fill, and by night a dark blue under the moon
vec3 landLit(vec3 c, vec3 n, vec3 d, float day, float shade) {
  // a warm key and a cool fill, as a lit model is: what the sun misses goes blue, never grey
  float diff = max(dot(n, uSunG), 0.0) * 0.92 + 0.08 * max(dot(n, uSunG) * 0.5 + 0.5, 0.0);
  vec3 key = uSunTint * vec3(1.0, 0.9, 0.74) * 2.7;
  vec3 fill = vec3(0.30, 0.42, 0.72) * (0.66 + 0.2 * dot(n, d));
  return c * (key * diff * day * shade + fill * (0.07 + 0.93 * day)) + (1.0 - day) * c * vec3(0.05, 0.075, 0.16);
}
// the warm pool round an attraction at night (times night squared, and the pad's hold)
vec3 padGlow(vec3 c) { return (c + 0.04) * vec3(1.0, 0.74, 0.46) * 0.2; }
// air: haze toward the horizon and with distance, deeper blue from far away
vec3 airOver(vec3 col, vec3 pos, vec3 d, float day) {
  vec3 V = normalize(uCamG - pos);
  float fr = 1.0 - max(dot(d, V), 0.0);
  float dist = length(uCamG - pos);
  float far = smoothstep(4.0, 60.0, length(uCamG) - uR);
  float rim = fr * fr * fr * fr * far;
  float haze = (1.0 - exp(-dist * 0.02)) * (1.0 - far * 0.85);
#ifdef TIER_SOFT
  vec3 air = vec3(0.30, 0.55, 0.95) * (0.035 + 1.015 * day);
#else
  vec3 air = mix(vec3(0.30, 0.55, 0.95), vec3(0.95, 0.78, 0.6) * uSunTint, pow(max(dot(-V, uSunG), 0.0), 6.0) * 0.6) * (0.035 + 1.015 * day);
#endif
  return mix(col, air, clamp(haze * 0.35 + rim * 0.5, 0.0, 0.9));
}
`,An=`
${wn}
// The ridges are stood on and lit by their slope, so their noise is read exactly: the texture's own texels
// (red, with blue as sixteen-bit low bits), eight of them, mixed here at full precision. A filtered read
// would terrace every slope (eight-bit weights and values), and the CPU could not match it.
float rl3(ivec3 p) {
  vec4 s = texelFetch(uNoise, (p.xy + ivec2(37, 17) * (p.z & 255)) & 255, 0);
  return s.r + s.b / 256.0;
}
float rn3(vec3 x) {
  vec3 fl = floor(x), f = x - fl;
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  ivec3 i = ivec3(fl);
  return mix(mix(mix(rl3(i), rl3(i + ivec3(1, 0, 0)), f.x), mix(rl3(i + ivec3(0, 1, 0)), rl3(i + ivec3(1, 1, 0)), f.x), f.y),
             mix(mix(rl3(i + ivec3(0, 0, 1)), rl3(i + ivec3(1, 0, 1)), f.x), mix(rl3(i + ivec3(0, 1, 1)), rl3(i + ivec3(1, 1, 1)), f.x), f.y), f.z);
}
#ifndef HAS_VALLEY
#define HAS_VALLEY
uniform sampler2D uValley; // how near a drawn river or lake a place is (globe/index.js: the atlas's water, small and soft)
float valleyAt(vec2 uv) { return smoothstep(0.03, 0.3, textureLod(uValley, uv, 0.0).r); }
#endif
// (the same noise with its slope: xyz the gradient per unit of x, w the value)
vec4 rn3d(vec3 x) {
  vec3 fl = floor(x), f = x - fl;
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec3 du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
  ivec3 i = ivec3(fl);
  float a = rl3(i), b = rl3(i + ivec3(1, 0, 0)), c = rl3(i + ivec3(0, 1, 0)), e = rl3(i + ivec3(1, 1, 0));
  float p = rl3(i + ivec3(0, 0, 1)), q = rl3(i + ivec3(1, 0, 1)), r = rl3(i + ivec3(0, 1, 1)), t = rl3(i + ivec3(1, 1, 1));
  float k1 = b - a, k2 = c - a, k3 = p - a, k4 = a - b - c + e, k5 = a - c - p + r, k6 = a - b - p + q, k7 = -a + b + c - e + p - q - r + t;
  return vec4(du * vec3(k1 + k4 * u.y + k6 * u.z + k7 * u.y * u.z, k2 + k5 * u.z + k4 * u.x + k7 * u.z * u.x, k3 + k6 * u.x + k5 * u.y + k7 * u.x * u.y),
              a + k1 * u.x + k2 * u.y + k3 * u.z + k4 * u.x * u.y + k5 * u.y * u.z + k6 * u.z * u.x + k7 * u.x * u.y * u.z);
}
// A ridge from a noise: a crest where the noise crosses its middle, ROUNDED over (a bare abs() creases there,
// and a crease stair-steps along a crest in the mesh and stripes the light down its faces).
const float RIDGE_E = 0.12;
float ridgeSoft(float v) { float x = v * 2.0 - 1.0; return 1.0 + RIDGE_E - sqrt(x * x + RIDGE_E * RIDGE_E); }
// the two ridges laid together: tall where the ground is a mountain (m, metres), a ripple on low hills
float ridgeMix(float a, float b, float m, float open) {
  return ((a * a * 0.7 + b * b * 0.3) * 0.8 * smoothstep(350.0, 2400.0, m) + (a * 0.6 + b * 0.4) * 0.07 * smoothstep(20.0, 300.0, m)) * open;
}
// (uv: the place on the whole-Earth maps. Beside a river the ridges sink to nothing: it runs along a valley floor.)
float ridges(vec3 g, float m, vec2 uv) {
  return ridgeMix(ridgeSoft(rn3(g * 0.9)), ridgeSoft(rn3(g * 2.6 + 9.0)), m, 1.0 - valleyAt(uv));
}
// For the light: the two ridges (r) and each one's gradient in globe space, exact, so a face is lit as it
// stands whatever the mesh or the screen's pixels are doing.
void ridgeParts(vec3 g, out vec2 r, out vec3 ga, out vec3 gb) {
  vec4 A = rn3d(g * 0.9), B = rn3d(g * 2.6 + 9.0);
  float xa = A.w * 2.0 - 1.0, xb = B.w * 2.0 - 1.0;
  float sa = sqrt(xa * xa + RIDGE_E * RIDGE_E), sb = sqrt(xb * xb + RIDGE_E * RIDGE_E);
  r = vec2(1.0 + RIDGE_E - sa, 1.0 + RIDGE_E - sb);
  ga = A.xyz * (-2.0 * xa / sa * 0.9);
  gb = B.xyz * (-2.0 * xb / sb * 2.6);
}
`,jn=`
float metres(float c) { c *= 255.0; return c >= 64.0 ? pow((c - 64.0) / 191.0, 2.0) * 8900.0 : -pow((64.0 - c) / 64.0, 2.0) * 11000.0; }
// the polar caps (radians of latitude they come in over, and each one's level, metres): see place()
const vec2 POLE = vec2(1.501, 1.536);
const float POLE_S = 2800.0, POLE_N = -200.0;
`,Mn={from:86,to:88,south:2800,north:-200},Nn=`
${Z}
${Cn}
${jn}
${An}
uniform sampler2D uHeight;
uniform vec4 uPads[16];   // direction, angular radius (radians); w < 0: unused
uniform float uPadH[16];  // the pad's height, units
uniform float uPadLand[16]; // 1: its ground is land even off the coast; 0: it makes none (what stands on water, and a detailed model, which brings its own ground)
uniform vec2 uPadHalf[16];  // the plate's half width and depth (radians), east and south
uniform float uPadSink[16]; // units the land is drawn BELOW the pad inside the plate's lasting core (a model carves into it)
uniform float uPadFar[16]; // how soon it goes from high: the share of FAR its model shrinks away at
uniform float uPadAlt;         // the camera's height, units: from high the models have shrunk away and their pads go with them
uniform float uR, uExag;
uniform mat3 uRot;             // globe -> scene
uniform vec3 uCamG;            // the camera, globe space
uniform vec4 uPatch;           // lon0, lat0, cell (radians), cells a side
uniform vec4 uChild;           // the finer level's rectangle: lon0, lat0, lon span, lat span (0: none)
uniform vec2 uLevel;           // 1 if this level blends onto its parent at its rim, the height map's lod here
attribute vec2 aIJ;
varying vec2 vLL; // longitude, latitude (radians): continuous over every triangle, so the maps need no seam care
varying vec3 vPos;
varying float vPad;
varying float vPadLand; // the pad's weight where its ground counts as land
varying float vClear; // 0 over an attraction, 1 away from all: the clouds' shadow keeps off as the clouds do
varying float vHold;  // 0 beside an attraction, 1 away from all: the ridges keep off it
const float LAT_MAX = 1.5707; // the pole itself: the grid closes there (clamped at 89 degrees it left a hole a degree wide)
float padW;
float padLand;
float padClear;
float padHold;
vec3 place(float lon, float lat, float lod, float cell) {
  lat = clamp(lat, -LAT_MAX, LAT_MAX);
  float cl = cos(lat);
  vec3 d = vec3(cl * sin(lon), sin(lat), cl * cos(lon));
  float m = metres(textureLod(uHeight, vec2(lon / (2.0 * PI) + 0.5, lat / PI + 0.5), lod).r);
  // the polar caps: one level field of ice (the maps' last rows are stretched right round the pole and
  // fanned into streaks and walls there): Antarctica's plateau in the south, the pack in the north
  float cap = smoothstep(POLE.x, POLE.y, abs(lat));
  m = mix(m, lat < 0.0 ? POLE_S : POLE_N, cap);
  // (from far off, with the models gone, the whole relief stands taller: a model globe's mountains, not a survey's)
  float h = max(m, 0.0) * uExag * (1.0 + 1.6 * smoothstep(14.0, 80.0, length(uCamG) - uR));
  float rdg = 0.0;
#ifndef TIER_LOW
  // the ridges stand up in the mesh itself where its cells are small enough to carry them (the finest grid)
  rdg = ridges(d * uR, m, vec2(lon / (2.0 * PI) + 0.5, lat / PI + 0.5)) * (1.0 - smoothstep(0.002, 0.005, cell)) * (1.0 - cap);
#endif
  float pad = 0.0, padH = 0.0, padL = 1.0;
  padClear = 1.0;
  padHold = 1.0;
  // (the software tier is bound by its vertices, each of which walks this list up to five times: it levels
  // only the nearest pads, which are sorted first, and stands only three models anyway)
#ifdef TIER_SOFT
  // (The software tier pays for every line here on the CPU, at every vertex, up to five times over: the
  // nearest five pads, levelled and nothing more. No sunk core, no ridges to hold off, and they all go
  // together from high.)
  for (int i = 0; i < 5; i++) {
    vec4 p = uPads[i];
    float w = p.w < 0.0 ? 0.0 : 1.0 - smoothstep(p.w, p.w * 2.4, length(d - p.xyz));
    if (w > pad) { pad = w; padH = uPadH[i]; }
  }
  pad *= 1.0 - smoothstep(8.0, 14.0, uPadAlt);
#else
  for (int i = 0; i < 16; i++) {
    vec4 p = uPads[i];
    float pd = length(d - p.xyz);
    // (from high its model is gone, and a pad left behind is a flat disc on the map: it goes with it)
    float pk = 1.0 - smoothstep(8.0, 8.0 + 6.0 * uPadFar[i], uPadAlt);
    float w = p.w < 0.0 ? 0.0 : (1.0 - smoothstep(p.w, p.w * 2.4, pd)) * pk;
    if (p.w > 0.0) {
      padClear *= smoothstep(p.w * 3.0, p.w * 8.0, pd);
      padHold *= mix(1.0, smoothstep(p.w * PAD_HOLD.x, p.w * PAD_HOLD.y, pd), pk);
    }
    if (w > pad) {
      pad = w;
      padL = uPadLand[i];
      padH = uPadH[i];
      if (uPadSink[i] > 0.0) {
        // (sunk inside the plate's lasting core, back to the pad's level through its dissolving ring: the
        // plate's own rounded square, as globe/sites.js measures it, not a circle)
        vec3 pe = normalize(cross(vec3(0.0, 1.0, 0.0), p.xyz));
        vec2 q = min(abs(vec2(dot(d - p.xyz, pe), dot(d - p.xyz, cross(pe, p.xyz)))) / uPadHalf[i], 4.0);
        padH -= uPadSink[i] * smoothstep(0.12, 0.42, 1.0 - pow(pow(q.x, 2.15) + pow(q.y, 2.15), 1.0 / 2.15));
      }
    }
  }
#endif
  padLand = pad * padL;
  // (no ridge stands beside an attraction: the carved mountains keep off it, growing back over a few plates'
  // width, so a peak never rears up in front of the place or of the camera that arrives at it)
  // (and it levels land only: the sea under a pad stays the sea, not a raised disc of water)
  pad *= smoothstep(0.0, 25.0, m);
  h = mix(h + rdg * padHold, padH, pad);
  padW = pad;
  return d * (uR + h);
}
void main() {
  float cell = uPatch.z;
  float lon = uPatch.x + aIJ.x * cell;
  float lat = uPatch.y + aIJ.y * cell;
  vec3 P = place(lon, lat, uLevel.y, cell);
  float pad = padW;
  float padLd = padLand;
  vClear = padClear;
  vHold = padHold;
  if (uLevel.x > 0.5) {
    // the rim, one parent cell deep, lies on the parent's own surface so the two levels meet without a crack
    float e = min(min(aIJ.x, uPatch.w - aIJ.x), min(aIJ.y, uPatch.w - aIJ.y)) / 4.0;
    float w = 1.0 - clamp(e, 0.0, 1.0);
    if (w > 0.0) {
      vec2 g = aIJ / 4.0;
      vec2 g0 = min(floor(g), uPatch.w / 4.0 - 1.0);
      vec2 f = g - g0;
      float pc = cell * 4.0;
      float a = uPatch.x + g0.x * pc, b = uPatch.y + g0.y * pc;
      float lod = uLevel.y + 2.0;
      vec3 q = mix(mix(place(a, b, lod, pc), place(a + pc, b, lod, pc), f.x), mix(place(a, b + pc, lod, pc), place(a + pc, b + pc, lod, pc), f.x), f.y);
      P = mix(P, q, w);
    }
  }
  if (uChild.z > 0.0) {
    // under the finer level this one sinks out of sight (its rim stays, where the two meet)
    float dl = mod(lon - uChild.x, 2.0 * PI);
    float eps = cell * 0.25;
    if (dl > eps && dl < uChild.z - eps && lat > uChild.y + eps && lat < uChild.y + uChild.w - eps) P *= 1.0 - 3.0 / uR;
  }
  vPad = pad;
  vPadLand = padLd;
  vLL = vec2(lon, clamp(lat, -LAT_MAX, LAT_MAX));
  vPos = P;
  gl_Position = projectionMatrix * viewMatrix * vec4(uRot * (P - uCamG), 1.0);
}
`,Pn=`
${Z}
${Pt}
${jn}
uniform sampler2D uWash, uHeight;
const float ROCK_CLIFF = 1.7; // drawn rise over run where a face goes bare
uniform vec3 uSunG, uCamG;
uniform float uR, uExag, uDayK;
// the drawn maps (globe/atlas.js): red land (half) and ice (full), green lakes and rivers, blue borders
uniform sampler2D uAtlasG;
uniform vec3 uAtlasMul;
#ifndef TIER_SOFT
uniform sampler2D uAtlas0, uAtlas1, uAtlas2;
uniform vec4 uAtlasR0, uAtlasR1, uAtlasR2; // a following map's west and south (radians), 1 / its width, 1 / its height; 0: not drawn
#endif
uniform sampler2D uNight;   // the Earth's lights at night (NASA Black Marble)
uniform vec3 uSunTint;      // the sun's colour: warm when it is low
uniform float uCloudK;      // 1 where the tier draws clouds
varying float vClear;
varying float vHold;
varying vec2 vLL;
varying vec3 vPos;
varying float vPad;
varying float vPadLand; // the pad's weight where its ground counts as land
#ifdef GLOBE_CLOUDS
${En}
#endif
#ifndef TIER_SOFT
// One following map laid over what is known so far: m its masks as drawn, b the same a few pixels soft
// (for the pale water along a shore, and to tell a lake from a river).
void atlasMap(sampler2D t, vec4 r, float lon, float lat, inout vec3 m, inout vec3 b) {
  vec2 q = vec2(mod(lon - r.x, 2.0 * PI), lat - r.y) * r.zw;
  vec2 e = min(q, 1.0 - q);
  // only where the map is drawn about as large as it is or larger: shrunk, its edges cannot be kept clean,
  // and the wider map under it serves (so each pixel reads the map that fits it, as a clipmap does)
  vec2 px = fwidth(q) * vec2(textureSize(t, 0));
  float shrunk = max(min(px.x, px.y), max(px.x, px.y) * 0.3);
  float w = smoothstep(0.0, 0.06, min(e.x, e.y)) * (1.0 - smoothstep(1.25, 2.0, shrunk));
  q = clamp(q, 0.0, 1.0);
  m = mix(m, texture2D(t, q).rgb, w);
#ifndef TIER_LOW
  b = mix(b, texture2D(t, q, 3.0).rgb, w);
#endif
}
#endif
// A mask's edge, a pixel wide on the screen however far the map is magnified: this is what keeps a coast a
// clean line from any height.
float edge(float m, float t) { float w = max(fwidth(m) * 0.75, 1e-4); return smoothstep(t - w, t + w, m); }
// and the ink line along it
float ink(float m, float t, float least) { return 1.0 - smoothstep(0.55, 1.5, abs(m - t) / max(fwidth(m), least)); }
${kn}
${An}
${Mt}
#ifdef HAS_SHADOW
uniform mat3 uRot; // globe -> scene: the shadow map is in the scene's camera-relative space
#endif
#ifndef TIER_LOW
// The drawn detail, the atlas way: a grid on the ground (rows of latitude, each row's cells as wide as
// they are tall) with one small symbol to a cell. xy: the place within the cell; zw: two numbers of its own.
float ph2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec4 plot(float lon, float lat, float k) {
  float v = lat * uR * k, row = floor(v);
  float u = lon * uR * k * cos((row + 0.5) / (uR * k));
  vec2 id = vec2(floor(u), row);
  return vec4(fract(u), v - row, ph2(id), ph2(id + 7.3));
}
// a clump of trees, where a share (density) of the cells have one: the shade it casts (x), its lobed crown (y)
// and the lit side of the crown (z). Shown only while a cell is about 9 to 70 pixels across.
vec3 clump(float lon, float lat, float k, float density) {
  float px = fwidth(lat) * uR * k; // cells a pixel
  float show = (1.0 - smoothstep(0.055, 0.11, px)) * smoothstep(0.008, 0.016, px);
  if (show <= 0.0) return vec3(0.0);
  vec4 q = plot(lon, lat, k);
  vec2 at = q.xy - (vec2(0.32) + 0.36 * q.zw);
  float r = (0.15 + 0.08 * q.w) * (1.0 + 0.16 * sin(atan(at.y, at.x) * 3.0 + q.z * 40.0)), aa = px * 1.2;
  float on = step(q.z, density) * show;
  float crown = (1.0 - smoothstep(r - aa, r + aa, length(at))) * on;
  float shade = (1.0 - smoothstep(r - aa, r + aa, length(at - vec2(0.45, -0.45) * r))) * on;
  float lit = (1.0 - smoothstep(r * 0.6 - aa, r * 0.6 + aa, length(at - vec2(-0.28, 0.28) * r))) * crown;
  return vec3(shade, crown, lit);
}
#endif
float band(float depth, float t) { float w = max(fwidth(depth) * 0.75, t * 0.015); return smoothstep(t - w, t + w, depth); }
void main() {
  vec3 d = normalize(vPos);
  float lon = vLL.x, lat = vLL.y;
  vec2 uv = vec2(lon / (2.0 * PI) + 0.5, lat / PI + 0.5);
  // (the height map is read at its finest always: a coarser level would flatten the slope into blocks)
  float hC = metres(textureLod(uHeight, uv, 0.0).r);
  vec3 east = vec3(cos(lon), 0.0, -sin(lon));
  vec3 north = cross(d, east);
  // relief: the height map's slope, drawn steeper than it is so mountains read from the air
  vec2 tex = vec2(textureSize(uHeight, 0));
  float du = 1.0 / tex.x, dv = 1.0 / tex.y;
  float hE = metres(textureLod(uHeight, uv + vec2(du, 0.0), 0.0).r);
  float hN = metres(textureLod(uHeight, uv + vec2(0.0, dv), 0.0).r);
  // (the polar caps: level ice, as place() stands them)
  float capF = smoothstep(POLE.x, POLE.y, abs(lat));
  float poleM = lat < 0.0 ? POLE_S : POLE_N;
  hC = mix(hC, poleM, capF);
  hE = mix(hE, poleM, capF);
  hN = mix(hN, poleM, capF);
  float stepE = 2.0 * PI * uR * max(cos(lat), 0.05) * du, stepN = PI * uR * dv;
  // (and steeper still from far off, so a range still reads as a range from space)
  float farUp = smoothstep(6.0, 70.0, length(uCamG) - uR);
  float k = uExag * (1.5 + 2.2 * farUp) * (1.0 - vPad);
  // (the ground's slope east and north, as drawn: height per unit of ground)
  vec2 sl = vec2(max(hE, 0.0) - max(hC, 0.0), max(hN, 0.0) - max(hC, 0.0)) / vec2(stepE, stepN);
  vec2 sLit = sl * k;        // as the light sees it
  vec2 sStood = sl * uExag * (1.0 - vPad); // as it stands
  float carve = 0.0;
#ifndef TIER_LOW
  {
    // Sculpting. The height map is ten kilometres a texel, so close to its mountains are soft swells: ridges
    // are carved over them (the mesh's own, RIDGES), and the normal is bent by their slope, worked out exactly
    // from the noise (never from the screen's derivatives, which stripe a face). They fade out with distance.
    float away = length(uCamG - vPos);
    float fine = (1.0 - smoothstep(10.0, 34.0, away)) * (1.0 - vPad) * vHold * (1.0 - capF);
    if (fine > 0.0 && max(hC, max(hE, hN)) > 20.0) {
      vec3 g = d * uR;
      vec2 rr;
      vec3 ga, gb;
      ridgeParts(g, rr, ga, gb);
      float px = length(fwidth(vPos));
      gb *= 1.0 - smoothstep(0.08, 0.22, px * 2.6); // (the finer ridge only while it is several pixels across)
      float open = 1.0 - valleyAt(uv);
      float bigK = 0.8 * smoothstep(350.0, 2400.0, hC), lowK = 0.07 * smoothstep(20.0, 300.0, hC);
      vec3 gR = ((2.0 * rr.x * 0.7 * ga + 2.0 * rr.y * 0.3 * gb) * bigK + (ga * 0.6 + gb * 0.4) * lowK) * open;
      float R0 = ridgeMix(rr.x, rr.y, hC, open);
      carve = R0 * fine;
      // (and where the ridges grow or sink: toward higher ground, and into a valley)
      float whole = ridgeMix(rr.x, rr.y, hC, 1.0);
      vec2 vt = 1.0 / vec2(textureSize(uValley, 0));
      vec2 grow = vec2(ridgeMix(rr.x, rr.y, hE, open), ridgeMix(rr.x, rr.y, hN, open)) - R0;
      vec2 sink = vec2(valleyAt(uv + vec2(vt.x, 0.0)), valleyAt(uv + vec2(0.0, vt.y))) - (1.0 - open);
      vec2 rs = vec2(dot(gR, east), dot(gR, north)) + grow / vec2(stepE, stepN) - whole * sink / (vec2(stepE, stepN) * vt * tex);
#ifndef TIER_MID
      // finer gullies only the light knows: one soft octave, slight (stronger, they spot a slope like a leopard)
      vec4 G = rn3d(g * 6.1 + 9.0);
      float gk = 0.09 * (0.06 + 0.3 * smoothstep(150.0, 1800.0, hC)) * smoothstep(-5.0, 30.0, hC) * (1.0 - smoothstep(4.0, 14.0, away)) * (1.0 - smoothstep(0.06, 0.16, px * 6.1));
      vec3 gG = G.xyz * (6.1 * gk);
      rs += vec2(dot(gG, east), dot(gG, north));
#endif
      sLit += rs * fine;
      sStood += rs * fine;
    }
  }
#endif
  vec3 n = normalize(d - east * sLit.x - north * sLit.y);
  float cliff = length(sStood); // (rise over run as drawn, ten times the Earth's own)

  // the atlas: what is land, ice, lake, river and border here, from the finest map that covers the place
  vec3 m = texture2D(uAtlasG, uv).rgb * uAtlasMul;
#ifdef TIER_LOW
  vec3 b = m;
#else
  vec3 b = texture2D(uAtlasG, uv, 2.0).rgb * uAtlasMul;
#endif
#ifndef TIER_SOFT
  atlasMap(uAtlas2, uAtlasR2, lon, lat, m, b);
  atlasMap(uAtlas1, uAtlasR1, lon, lat, m, b);
  atlasMap(uAtlas0, uAtlasR0, lon, lat, m, b);
#endif
#ifdef TIER_SOFT
  // (the software tier: the whole Earth's map alone, its coast kept clean, and nothing finer; every line
  // here is paid for on the CPU)
  // (a pad levels and tints land; it never turns sea into land: the coast stays where the atlas draws it)
  float onPad = 0.0;
  float land = edge(m.r, 0.25);
  float ice = max(clamp(m.r * 10.0 - 7.0, 0.0, 1.0), capF);
  land = max(land, capF);
  float fresh = clamp(m.g * 5.0 - 1.5, 0.0, 1.0) * (1.0 - onPad);
  float border = 0.0, coast = 0.0, padShore = 0.0, shoreLine = 0.0;
#else
  // A pad levels and tints land. It NEVER turns sea into land (a green disc pushed out past the real coast is
  // the island look the owner rejected): the coast stays where the atlas draws it, under a pad as anywhere.
  float onPad = 0.0;
  float land = edge(m.r, 0.25);
  float padShore = 0.0;
  // (ice is a snowfield, not a sticker: its rim is feathered a few pixels)
  // (and under a pad it thins away softly: a hard hole in a snowfield shows the pad's own shape)
  float ice = smoothstep(0.6, 0.9, 0.5 * (m.r + b.r)) * (1.0 - smoothstep(0.35, 1.0, vPad));
  // (the caps are ice from edge to edge, pad or no pad: the South Pole's station stands on snow)
  ice = max(ice, capF);
  land = max(land, capF);
  float fresh = edge(m.g, 0.4) * (1.0 - onPad);
  float border = smoothstep(0.2, 0.7, m.b) * (1.0 - onPad);
  // (from far off the whole Earth's map is itself shrunk on the screen, toward the limb: no ink there)
  vec2 gpx = fwidth(uv) * vec2(textureSize(uAtlasG, 0));
  float inked = (1.0 - smoothstep(1.0, 2.2, max(min(gpx.x, gpx.y), max(gpx.x, gpx.y) * 0.3))) * (1.0 - onPad);
  float coast = ink(m.r, 0.25, 0.02) * inked;
#ifndef TIER_LOW
  // a lake has a shore line of its own; a river is too fine for one
  float shoreLine = ink(m.g, 0.4, 0.02) * smoothstep(0.3, 0.5, b.g) * inked;
#else
  float shoreLine = 0.0;
#endif
#endif

  vec3 V = normalize(uCamG - vPos);
  float sunUp = dot(d, uSunG);
  float day = smoothstep(-0.12, 0.18, sunUp) * uDayK;
  float night = 1.0 - day;
  float shade = 1.0;
#ifdef GLOBE_CLOUDS
  // the clouds' shadow: where the sun's ray to this point crosses their layer
  shade = 1.0 - 0.5 * uCloudK * vClear * cloudAt(normalize(vPos + uSunG * (4.5 / max(sunUp, 0.3))));
#endif
  // the wonders' cast shadows, Civ VI's strongest tell: each model darkens the ground on its far side from the sun
#ifdef HAS_SHADOW
  shade *= siteShadow(uRot * (vPos - uCamG)); // (uRot is declared only with the shadows: without this guard every tier without them failed to compile)
#endif
  float ao = 1.0;
#ifndef TIER_LOW
  {
    // the relief's own shadow: the height map walked toward the sun, a little further and softer each step
    vec3 sv = uSunG - d * sunUp;
    float hl = length(sv);
    if (hl > 1e-3 && sunUp > -0.05) {
      vec2 dir = vec2(dot(sv, east) / (2.0 * PI * uR * max(cos(lat), 0.05)), dot(sv, north) / (PI * uR)) / hl; // map per unit of ground
      float rise = max(sunUp, 0.02) / hl; // units the sun's ray climbs per unit along the ground
      float h0 = max(hC, 0.0) * uExag;
      float occ = 0.0, t = 0.2;
#ifdef TIER_MID
      const int STEPS = 4;
      const float STRIDE = 3.4;
#else
      const int STEPS = 7;
      const float STRIDE = 1.9;
#endif
      for (int i = 0; i < STEPS; i++) {
        float hs = max(metres(textureLod(uHeight, uv + dir * t, 1.0 + log2(t * 5.0 + 1.0)).r), 0.0) * uExag;
        occ = max(occ, (hs - h0 - rise * t) / (0.25 + 0.35 * t));
        t *= STRIDE; // (out to nine units: a low sun throws a range's shadow right across its valley)
      }
      shade *= 1.0 - 0.8 * smoothstep(0.0, 1.0, occ) * (1.0 - vPad);
    }
    // and the hollows between ridges sit a little darker than the crests
    float hB = max(metres(textureLod(uHeight, uv, 4.0).r), 0.0);
    ao = clamp(1.0 + (max(hC, 0.0) - hB) * (0.0005 + 0.0006 * farUp), 0.62, 1.15);
  }
#endif

  // land: a broad soft wash says how green or how dry a place is (the satellite's colour, averaged over half
  // a degree); the colour itself is a painted palette, so grassland is a fresh green, forest a deep one,
  // and only real desert goes gold
  float L, arid;
  vec3 c = washPaint(uv, L, arid);
  c = mix(vec3(luma(c)), c, 1.12);
  // sculpted: bare rock where the ground is steep, tundra toward the poles, and a snow line that comes
  // down with latitude
  // Rock by height and by true cliffs, not by the drawn slope (which is ten times the Earth's, and made every
  // foothill bare): green and wooded up to the tree line (about 1,800 m in the Alps, higher toward the
  // equator, lower in dry country), rock above it and on faces steeper than a wood can hold.
  float up = hC + carve * 1500.0;
  // A high plateau's floor is neither bare nor white: Lhasa's valley (3,650 m), the Altiplano and the
  // Ethiopian highlands are dry brown-green, with snow only on the peaks that stand over them. So both lines
  // stand on the country around (the height map read some 300 km wide), not on the sea alone.
#ifdef TIER_SOFT
  float plateau = 0.0;
#else
  float plateau = max(max(metres(textureLod(uHeight, uv, 5.0).r), 0.0) - 1400.0, 0.0);
#endif
  float treeLine = 3500.0 - abs(lat) * 2200.0 - arid * 1500.0 + plateau * 0.8;
  float rock = max(smoothstep(treeLine - 150.0, treeLine + 450.0, up), smoothstep(ROCK_CLIFF, ROCK_CLIFF * 1.6, cliff) * smoothstep(250.0, 900.0, hC)) * (1.0 - vPad);
  c *= 0.94 + 0.2 * min(carve, 1.0); // crests a little lighter than gullies
  // (alpine meadow just under the rock: a paler, yellower green than the valley's)
  c = mix(c, c * vec3(1.06, 1.02, 0.82), smoothstep(treeLine - 900.0, treeLine - 100.0, up) * (1.0 - arid) * 0.35);
  c = mix(c, mix(vec3(0.33, 0.325, 0.32), vec3(0.54, 0.45, 0.36), arid), rock * 0.82);
  c = mix(c, vec3(0.34, 0.36, 0.24), smoothstep(0.96, 1.2, abs(lat)) * 0.6 * (1.0 - arid));
  c *= ao;
  // (the snow line: about 5 km up at the equator, 2.5 km in the Alps, the sea by the poles; ragged along the carving)
  float snowLine = 5200.0 - abs(lat) * 3300.0 - 800.0 * farUp + plateau * 0.8 + arid * 500.0; // (lower from far off, so a range's snow still catches the light)
  float snow = smoothstep(snowLine - 350.0, snowLine + 450.0, hC + carve * 900.0) * smoothstep(0.3, 0.75, dot(n, d));
  float white = max(snow * 0.85, ice * 0.94);
  // snow lies blue in its hollows and on the slopes turned from the light
  float slope = dot(n, d);
  c = mix(c, mix(vec3(0.60, 0.74, 0.96), vec3(0.95, 0.97, 1.0), smoothstep(0.80, 0.985, slope)), white);
  c = mix(c, c * vec3(0.42, 0.34, 0.5), border * 0.1);
#ifndef TIER_LOW
  {
    // dunes on the sand: long ripples, lit on one side, close enough to read
    vec3 gd = d * uR;
    float nearD = 1.0 - smoothstep(6.0, 40.0, length(uCamG - vPos));
#ifdef TIER_MID
    float ripple = sin(dot(gd, vec3(5.1, 2.3, 3.7)) + pn3(gd * 1.7) * 9.0);
#else
    float ripple = sin(dot(gd, vec3(5.1, 2.3, 3.7)) + pn3(gd * 1.7) * 9.0) * 0.6 + sin(dot(gd, vec3(-9.0, 6.0, 13.0)) + pn3(gd * 4.0) * 6.0) * 0.4;
#endif
    c *= 1.0 + 0.16 * ripple * arid * nearD * (1.0 - vPad);
    // a river's banks and a lake's shore: a band of damp earth beside the water
    float bank = smoothstep(0.06, 0.34, m.g) * (1.0 - fresh) * (1.0 - onPad) * (1.0 - farUp); // (from far off a bank would be a band)
    c = mix(c, c * vec3(0.6, 0.62, 0.5) + vec3(0.05, 0.04, 0.02), bank * 0.7);
  }
#endif // a border: faint, the land's own colour deepened
#ifndef TIER_LOW
  {
    float away = length(uCamG - vPos);
    vec3 g = d * uR;
    c = variety(paperOn(c, d, away), d, arid);
    // drawn detail close to: plots of field on open green, clumps of trees thick in forest and sparse outside it
    float drawn = (1.0 - smoothstep(3.0, 7.0, away)) * (1.0 - white) * (1.0 - vPad) * (1.0 - arid);
    if (drawn > 0.0) {
      float forest = 1.0 - smoothstep(0.04, 0.085, L);
      float farm = (1.0 - forest) * smoothstep(0.44, 0.56, pn3(g * 0.8 + 3.0));
      float fpx = fwidth(lat) * uR * 8.0;
      // (no plots round an attraction, as no ridge stands there: a lattice of fields read as a street grid
      // laid round every wonder. And the lattice itself is bent, so it never runs dead straight for long.)
      float fshow = farm * drawn * (1.0 - smoothstep(0.03, 0.09, fpx)) * vHold;
      if (fshow > 0.0) {
        vec2 bend = (vec2(pn3(g * 0.55 + 11.0), pn3(g * 0.55 + 29.0)) - 0.5) * 0.0036;
        vec4 q = plot(lon + bend.x / max(cos(lat), 0.2), lat + bend.y, 8.0);
        vec3 crop = q.z < 0.34 ? vec3(1.2, 1.12, 0.7) : q.z < 0.67 ? vec3(0.88, 1.0, 0.84) : vec3(1.06, 1.1, 0.92);
        float hedge = 1.0 - smoothstep(fpx, fpx * 2.5, min(min(q.x, 1.0 - q.x), min(q.y, 1.0 - q.y)));
        c = mix(c, c * crop * (1.0 - 0.3 * hedge), fshow * 0.6);
      }
      float dens = mix(0.1, 0.9, forest) * (1.0 - 0.6 * farm);
      vec3 tr = max(max(clump(lon, lat, 6.0, dens), clump(lon, lat, 21.0, dens)), clump(lon, lat, 70.0, dens)) * drawn;
      vec3 ground = c;
      c = mix(c, ground * 0.72, tr.x * 0.7);
      c = mix(c, ground * vec3(0.5, 0.62, 0.5), tr.y);
      c = mix(c, ground * vec3(0.78, 0.92, 0.7), tr.z);
    }
  }
#endif
  vec3 sky = vec3(0.33, 0.45, 0.66);
  c = mix(c, vec3(0.93, 0.95, 0.99), capF); // (the caps are snow, whatever the wash and the paper say)
  vec3 lit = landLit(c, n, d, day, shade);
  // night: the cities' own lights, and a warm pool round each attraction
  vec3 lamps = texture2D(uNight, uv).rgb;
  lit += night * night * (min(lamps * lamps * 1.7, vec3(0.8)) * vec3(1.0, 0.78, 0.46) * mix(0.4, 1.0, smoothstep(3.0, 14.0, length(uCamG - vPos))) + padGlow(c) * smoothstep(0.15, 1.0, vPad));

  // sea: calm bands of depth, as an atlas steps them, pale along the shore
#ifdef TIER_SOFT
  float depth = max(-hC, 0.0);
#else
  float depth = max(-metres(textureLod(uHeight, uv, 2.0).r), 0.0); // (softened: the bands are broad shapes, not the map's texels)
#endif
#ifdef TIER_SOFT
  vec3 sea = mix(vec3(0.12, 0.54, 0.62), vec3(0.02, 0.27, 0.50), clamp(depth * 0.004 - 0.3, 0.0, 1.0));
  sea = mix(sea, vec3(0.005, 0.07, 0.26), clamp(depth * 0.001 - 2.4, 0.0, 1.0));
#else
  // (water with depth: one smooth fall from a bright shelf to the deep, not an atlas's steps)
  vec3 sea = mix(vec3(0.16, 0.66, 0.66), vec3(0.05, 0.47, 0.62), smoothstep(10.0, 180.0, depth));
  sea = mix(sea, vec3(0.02, 0.30, 0.55), smoothstep(150.0, 1400.0, depth));
  sea = mix(sea, vec3(0.008, 0.14, 0.40), smoothstep(1200.0, 3600.0, depth));
  sea = mix(sea, vec3(0.005, 0.08, 0.30), smoothstep(3400.0, 5600.0, depth));
#endif
#ifndef TIER_LOW
  sea = mix(sea, vec3(0.36, 0.76, 0.78), smoothstep(0.04, 0.5, b.r * 2.0) * 0.5);
#endif
  vec3 Hh = normalize(uSunG + V);
  float fr = 1.0 - max(dot(d, V), 0.0);
  float fres = fr * fr * fr * fr * fr;
  float sh = max(dot(d, Hh), 0.0);
#ifdef TIER_SOFT
  float s2 = sh * sh; float s8 = s2 * s2 * s2 * s2; float s64 = s8 * s8 * s8 * s8 * s8 * s8 * s8 * s8;
  float spec = s64 * s64 * s64 * 0.7; // (the software tier: the sun's core only, by multiplying, and never a white blob)
#else
  // the sun's road: a soft streak of glitter, never a white blob. Its light is broken into sparkles (coarser
  // far off, finer close to) and its sum is held well under white.
#ifdef TIER_LOW
  float spec = pow(sh, 260.0) * 0.7 + pow(sh, 40.0) * 0.1;
#else
  vec3 gp = d * uR;
  float nearSea = 1.0 - smoothstep(0.8, 5.0, length(uCamG - vPos));
#ifdef TIER_MID
  float sparkle = mix(pn3(gp * 7.0), pn3(gp * 46.0), nearSea) * 0.8 + 0.1;
#else
  float sparkle = mix(pn3(gp * 7.0) * 0.6 + pn3(gp * 19.0) * 0.4, pn3(gp * 46.0) * 0.55 + pn3(gp * 120.0) * 0.45, nearSea);
#endif
  float glit = smoothstep(0.52, 0.74, sparkle);
  float road = pow(sh, 70.0);
  float spec = road * (0.07 + 0.85 * glit) + pow(sh, 600.0) * 0.35 + pow(sh, 14.0) * 0.05;
#endif
#endif
  float wet = (1.6 * max(sunUp, 0.0) + 0.25) * day * shade;
  vec3 water = sea * wet + sky * (0.9 * fres) * day + spec * uSunTint * day * shade + (sea * 0.06 + vec3(0.002, 0.006, 0.02)) * night;
  // lakes and rivers: one flat blue
#ifndef TIER_LOW
  {
    // surf: lines of foam running in to every shore, and a white edge where the water meets the land
    float nearS = b.r * 2.0; // 0 out at sea .. 0.5 at the waterline
    float wave = sin(nearS * 34.0 - uTime * 1.3 + pn3(d * uR * 6.0) * 6.0);
    float foam = smoothstep(0.5, 0.95, wave) * smoothstep(0.07, 0.3, nearS) * (0.3 + 1.2 * nearS) + smoothstep(0.38, 0.5, nearS);
    water = mix(water, vec3(0.92, 0.97, 0.96) * (0.2 + 1.0 * day), clamp(foam, 0.0, 1.0) * (0.8 - 0.55 * farUp));
    water *= 1.0 + 0.07 * (pn3(d * uR * 22.0 + vec3(uTime * 0.25, 0.0, uTime * 0.2)) - 0.5);
  }
#endif
  vec3 lake = vec3(0.07, 0.40, 0.66);
  vec3 freshLit = lake * wet + sky * (0.5 * fres) * day + (lake * 0.06 + vec3(0.002, 0.006, 0.02)) * night;
  vec3 col = mix(water, mix(lit, freshLit, fresh), land);
  // the ink: one fine line along every coast and lake shore
  col = mix(col, vec3(0.03, 0.10, 0.19) * (0.12 + 0.88 * day), max(max(coast, padShore) * 0.14, shoreLine * 0.12 * land)); // (barely there: this is a model, not a drawn map)

  // air: haze toward the horizon and with distance, deeper blue from far away
  col = airOver(col, vPos, d, day);
  if (uDebug > 0.5) col = uDebug < 1.5 ? c : uDebug < 2.5 ? n * 0.5 + 0.5 : uDebug < 3.5 ? vec3(max(hC, 0.0) / 6000.0, land, vPad) : m;
  gl_FragColor = outColour(col);
}
`,Fn=`
varying vec2 vNdc;
void main() {
  vNdc = position.xy;
  gl_Position = vec4(position.xy, 1.0, 1.0); // on the far plane: drawn after the land, only where nothing is
}
`,In=`
${Z}
${Pt}
uniform mat4 uSkyInv; // clip -> scene direction
uniform vec3 uSunS, uSunTint; // the sun in the scene, as it truly stands (the registry's uSunS is kept above the horizon for the lit things)
uniform float uR, uAlt, uDayK;
varying vec2 vNdc;
float sh3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
void main() {
  vec4 p = uSkyInv * vec4(vNdc, 1.0, 1.0);
  vec3 ray = normalize(p.xyz / p.w);
  float t = ray.y;
  float horizon = -sqrt(max(1.0 - pow(uR / (uR + uAlt), 2.0), 0.0));
  float e = clamp((t - horizon) / (1.0 - horizon), 0.0, 1.0);
  vec3 zen = vec3(0.06, 0.22, 0.68), hor = vec3(0.48, 0.68, 0.92);
  vec3 col = mix(hor, zen, pow(e, 0.45));
  float s = max(dot(ray, uSunS), 0.0);
  // a low sun warms the horizon on its own side
  float low = 1.0 - smoothstep(0.05, 0.42, uSunS.y);
  float toward = max(dot(normalize(ray.xz + 1e-5), normalize(uSunS.xz + 1e-5)), 0.0);
  col = mix(col, vec3(1.0, 0.56, 0.3), low * (1.0 - e) * (1.0 - e) * (0.25 + 0.6 * toward * toward));
  col += vec3(1.0, 0.75, 0.45) * uSunTint * (pow(s, 8.0) * 0.35 + pow(s, 900.0) * 6.0);
  float dayS = smoothstep(-0.28, 0.1, uSunS.y);
  // night: a deep blue, paler at the horizon, and a few stars
  vec3 dark = mix(vec3(0.03, 0.055, 0.13), vec3(0.006, 0.012, 0.04), pow(e, 0.5));
  vec3 sp = ray * 420.0;
  vec3 cell = floor(sp);
  float pt = 1.0 - smoothstep(0.1, 0.42, length(fract(sp) - 0.5));
  dark += vec3(0.8, 0.85, 1.0) * step(0.9985, sh3(cell)) * sh3(cell + 3.0) * pt * e * 1.6;
  col = mix(dark, col, dayS);
  float space = smoothstep(4.0, 40.0, uAlt);
  gl_FragColor = outColour(mix(col, vec3(0.004, 0.008, 0.025) + (col - col * dayS) * 0.5, space));
}
`,Ln=`
uniform mat3 uRot;
uniform vec3 uCamG;
varying vec3 vP;
void main() {
  vP = position;
  gl_Position = projectionMatrix * viewMatrix * vec4(uRot * (position - uCamG), 1.0);
}
`,Rn=`
${Z}
${Pt}
uniform vec3 uCamG, uSunG;
uniform float uR;
varying vec3 vP;
void main() {
  vec3 ray = normalize(vP - uCamG);
  float b = dot(uCamG, ray);
  float close = sqrt(max(dot(uCamG, uCamG) - b * b, 0.0)); // the ray's closest approach to the centre
  float a = (1.0 - smoothstep(uR * 0.985, uR * 1.06, close)) * smoothstep(uR * 0.9, uR, close);
  float lit = smoothstep(-0.3, 0.4, dot(normalize(vP), uSunG));
  float far = smoothstep(6.0, 40.0, length(uCamG) - uR);
  // a thick, warm rim on the sun's side, cool on the other: the air of a model globe under a lamp
  float sunward = smoothstep(-0.1, 0.9, dot(ray, uSunG));
  vec3 rimCol = mix(vec3(0.32, 0.56, 1.0), vec3(1.0, 0.7, 0.42), sunward * 0.75);
  gl_FragColor = outColour(rimCol * (a * (0.35 + 0.65 * lit) * 1.9 * far));
}
`,zn=Math.PI/180,Bn=1/1e3/oe*10,Vn=e=>e>=64?((e-64)/191)**2*8900:-(((64-e)/64)**2)*11e3,Hn={golden:[250,17,1],day:[215,52,1],dusk:[262,4,1],night:[262,-20,1]},Un={key:[2.2,2.05,1.8],fill:[.4,.54,.79],bounce:[.2,.24,.15]};function Wn(e,t){let r=new Float32Array((e+1)*(t+1)*2),i=0;for(let n=0;n<=t;n++)for(let t=0;t<=e;t++)r[i++]=t,r[i++]=n;let a=new Uint32Array(e*t*6);i=0;for(let n=0;n<t;n++)for(let t=0;t<e;t++){let r=n*(e+1)+t,o=r+e+1;a[i++]=r,a[i++]=r+1,a[i++]=o+1,a[i++]=r,a[i++]=o+1,a[i++]=o}let o=new j;return o.setAttribute(`aIJ`,new n(r,2)),o.setAttribute(`position`,new n(new Float32Array((e+1)*(t+1)*3),3)),o.setIndex(new n(a,1)),o}function Gn(e){let{U:r}=e,i=()=>e.Q.tier===`software`||e.Q.tier===`low`,a={uWash:{value:null},uHeight:{value:null},uSunG:{value:new R(.6,.5,.6).normalize()},uCamG:{value:new R(0,0,102)},uRot:{value:new z},uPads:{value:Array.from({length:16},()=>new k(0,0,0,-1))},uPadH:{value:new Float32Array(16)},uPadLand:{value:new Float32Array(16).fill(1)},uPadFar:{value:new Float32Array(16).fill(1)},uPadSink:{value:new Float32Array(16)},uPadHalf:{value:Array.from({length:16},()=>new F(1,1))},uPadAlt:{value:0},uR:{value:100},uExag:{value:Bn},uDayK:{value:1},uAlt:{value:2},uSkyInv:{value:new A},uNight:{value:null},uSunTint:{value:new R(1,.93,.82)},uCloudK:{value:1},uCloudT:{value:0},uSunS:{value:new R(0,1,0)}},o=null,s=null;{let e=new Uint8Array(262144),n=1234567,r=()=>(n=n*1664525+1013904223>>>0)>>>24;for(let t=0;t<65536;t++)e[t*4]=r();for(let t=0;t<256;t++)for(let n=0;n<256;n++){let i=(t*256+n)*4;e[i+1]=e[((t-17+256)%256*256+(n-37+256)%256)*4],e[i+2]=r(),e[i+3]=255}let i=new D(e,256,256,t);i.wrapS=i.wrapT=_,i.magFilter=i.minFilter=m,i.needsUpdate=!0,a.uNoise={value:i},o=e;let s=new D(new Uint8Array([0]),1,1,te);s.needsUpdate=!0,a.uValley={value:s};let c=new D(new Uint8Array([0,0,0,255]),1,1);c.needsUpdate=!0,a.uWoods={value:c}}e.globe=a;let c=xn(e,a),l=new L;e.scene.add(l);let u=[],d=0,f=0,p=()=>{for(let e of u)l.remove(e.mesh),e.mesh.geometry.dispose(),e.mesh.material.dispose();d=i()?128:256,f=i()?64:96;let t=Math.log2(4096/d),n=[Wn(d,d/2),Wn(f,f)];u=[0,1,2].map(r=>{let i=e.material({name:`globe${r}`,vertexShader:Nn,fragmentShader:Pn,uniforms:{...a,uPatch:{value:new k(-Math.PI,-Math.PI/2,2*Math.PI/d/4**r,r?f:d)},uChild:{value:new k(0,0,0,0)},uLevel:{value:new F(+!!r,Math.max(0,t-2*r))}}}),o=new C(n[+!!r],i);return o.frustumCulled=!1,o.renderOrder=2-r,o.matrixAutoUpdate=!1,l.add(o),{mesh:o,mat:i,cell:2*Math.PI/d/4**r}})};p(),a.uGrid={value:[0,1,2].map(()=>new k)},a.uGridLod={value:new R};let h=()=>u.forEach((e,t)=>{a.uGrid.value[t].copy(e.mat.uniforms.uPatch.value),a.uGridLod.value.setComponent(t,e.mat.uniforms.uLevel.value.y)});h();let v=new j;v.setAttribute(`position`,new n(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));let y=e.material({name:`globeSky`,vertexShader:Fn,fragmentShader:In,uniforms:a,depthWrite:!1,depthTest:!0,depthFunc:3}),b=new C(v,y);b.frustumCulled=!1,b.renderOrder=4,e.scene.add(b);let x=e.material({name:`globeGlow`,vertexShader:Ln,fragmentShader:Rn,uniforms:a,transparent:!0,depthWrite:!1,blending:2,side:1}),S=new C(new I(106,64,32),x);S.frustumCulled=!1,S.renderOrder=5,S.matrixAutoUpdate=!1,e.scene.add(S);let w=e.material({name:`globeClouds`,vertexShader:Dn,fragmentShader:On,uniforms:a,transparent:!0,depthWrite:!1,side:2}),T=new C(new I(100+Tn,96,48),w);T.frustumCulled=!1,T.renderOrder=6,T.matrixAutoUpdate=!1,e.scene.add(T);let E=()=>!i()&&e.flags.clouds!==`0`;e.setDefines({GLOBE_CLOUDS:E()}),T.visible=E();let O=null,M=null,ee=null,N=!1,P=[],B=[],V=(e,t,n)=>{let r=((t/360+.5)%1+1)%1*e.w-.5,i=Math.min(e.h-1,Math.max(0,(.5-n/180)*e.h-.5)),a=Math.floor(r),o=Math.floor(i),s=r-a,c=i-o,l=(a+e.w)%e.w,u=(a+1)%e.w,d=Math.min(e.h-1,o+1),f=e.d;return(f[o*e.w+l]*(1-s)+f[o*e.w+u]*s)*(1-c)+(f[d*e.w+l]*(1-s)+f[d*e.w+u]*s)*c},H=(e,t=1)=>{let n=Math.round(e.width*t),r=Math.round(e.height*t),i=document.createElement(`canvas`);i.width=n,i.height=r;let a=i.getContext(`2d`,{willReadFrequently:!0});a.drawImage(e,0,0,n,r);let o=a.getImageData(0,0,n,r).data,s=new Uint8Array(n*r);for(let e=0;e<s.length;e++)s[e]=o[e*4];return i.width=i.height=0,{w:n,h:r,d:s}},U=[0,0,0],ne=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},W=(e,t)=>{let n=O?Vn(V(O,e,t)):0,r=ne(Mn.from,Mn.to,Math.abs(t));return r>0?n+((t<0?Mn.south:Mn.north)-n)*r:n},G=(e,t,n)=>{let r=n&255,i=((t+17*r&255)*256+(e+37*r&255))*4;return o[i]/255+o[i+2]/255/256},K=(e,t,n)=>{let r=Math.floor(e),i=Math.floor(t),a=Math.floor(n),o=e=>e*e*e*(e*(e*6-15)+10),s=o(e-r),c=o(t-i),l=o(n-a),u=(e,t,n)=>e+(t-e)*n;return u(u(u(G(r,i,a),G(r+1,i,a),s),u(G(r,i+1,a),G(r+1,i+1,a),s),c),u(u(G(r,i,a+1),G(r+1,i,a+1),s),u(G(r,i+1,a+1),G(r+1,i+1,a+1),s),c),l)},re=(e,t,n=!1)=>{if(!s)return 0;let r=((e/360+.5)%1+1)%1*s.w-.5,i=Math.min(s.h-1,Math.max(0,(t/180+.5)*s.h-.5)),a=Math.floor(r),o=Math.floor(i),c=r-a,l=i-o,u=(a+s.w)%s.w,d=(a+1+s.w)%s.w,f=Math.min(s.h-1,o+1),p=s.d,m=((p[o*s.w+u]*(1-c)+p[o*s.w+d]*c)*(1-l)+(p[f*s.w+u]*(1-c)+p[f*s.w+d]*c)*l)/255;return n?m:ne(.03,.3,m)},ie=(e,t,n)=>{if(n<=20||i()||!o)return 0;let r=Math.cos(t*zn),a=r*Math.sin(e*zn)*100,s=Math.sin(t*zn)*100,c=r*Math.cos(e*zn)*100,l=e=>1.12-Math.hypot(e*2-1,.12),u=l(K(a*.9,s*.9,c*.9)),d=l(K(a*2.6+9,s*2.6+9,c*2.6+9));return((u*u*.7+d*d*.3)*.8*ne(350,2400,n)+(u*.6+d*.4)*.07*ne(20,300,n))*(1-re(e,t))},ae=e=>{let t=Math.hypot(e.dir[2],e.dir[0])||1,n=e.dir[2]/t,r=-e.dir[0]/t,i=U[0]-e.dir[0],a=U[1]-e.dir[1],o=U[2]-e.dir[2],s=-r*e.dir[1],c=r*e.dir[0]-n*e.dir[2],l=n*e.dir[1],u=e.half?.[0]??e.r*1.25,d=e.half?.[1]??e.r*1.25,f=Math.min(Math.abs(i*n+o*r)/u,4),p=Math.min(Math.abs(i*s+a*c+o*l)/d,4);return ne(.12,.42,1-(f**2.15+p**2.15)**(1/2.15))},J=(e,t)=>{let n=W(e,t),r=n*Bn,i=ie(e,t,n)*(1-ne(Mn.from,Mn.to,Math.abs(t)));if(B.length){let a=Math.cos(t*zn);U[0]=a*Math.sin(e*zn),U[1]=Math.sin(t*zn),U[2]=a*Math.cos(e*zn);let o=0,s=0;for(let e of B){let t=Math.hypot(U[0]-e.dir[0],U[1]-e.dir[1],U[2]-e.dir[2]);if(t>e.r*Sn[1])continue;i*=ne(e.r*Sn[0],e.r*Sn[1],t);let n=1-ne(e.r,e.r*2.4,t);n>o&&(o=n,s=e.h-(e.sink?e.sink*ae(e):0))}return o*=ne(0,25,n),(Math.max(r,0)+i)*(1-o)+s*o}return r+i},oe={get ready(){return N},heightAt:J,metresAt:W,valleyAt:re,sample(e,t,n={}){return n.h=J(e,t),n.land=M?V(M,e,t)/255:+(n.h>0),n.shore=n.land>.5?5:0,n},setPads(e){P=e,le(a.uCamG.value,!0)},normalAt(e,t,n=[0,0,0]){let r=.02,i=Math.max(Math.cos(t*zn),.05),a=r*zn*100,o=(Math.max(J(e+r/i,t),0)-Math.max(J(e-r/i,t),0))/(2*a),s=(Math.max(J(e,t+r),0)-Math.max(J(e,t-r),0))/(2*a),c=Math.sin(e*zn),l=Math.cos(e*zn),u=Math.sin(t*zn),d=Math.cos(t*zn),f=d*c-l*o+u*c*s,p=u-d*s,m=d*l+c*o+u*l*s,h=Math.hypot(f,p,m)||1;return n[0]=f/h,n[1]=p/h,n[2]=m/h,n},onLand(e){let t=ee??M;if(!t)return!0;let n=Math.atan2(e[0],e[2])/(2*Math.PI)+.5,r=Math.asin(Math.max(-1,Math.min(1,e[1])))/Math.PI,i=Math.min(t.w-1,Math.floor(n*t.w)),a=Math.min(t.h-1,Math.floor((.5-r)*t.h));return t.d[a*t.w+i]>127},laidOut(){ee=null},async bakeLand(){let[t,n]=await Promise.all([e.assets.bitmap(`/earth/global-land-4096.png`),c.land()]);if(!n)throw Error(`the atlas could not draw the land`);let r=H(t,1);t.close?.();let i=Object.assign(document.createElement(`canvas`),{width:r.w,height:r.h}),a=i.getContext(`2d`),o=a.createImageData(r.w,r.h);for(let e=0;e<r.h;e++)for(let t=0;t<r.w;t++){let i=n.d[Math.min(n.h-1,Math.floor((r.h-1-e+.5)/r.h*n.h))*n.w+Math.min(n.w-1,Math.floor((t+.5)/r.w*n.w))],a=r.d[e*r.w+t]>127&&i>100?255:0,s=(e*r.w+t)*4;o.data[s]=o.data[s+1]=o.data[s+2]=a,o.data[s+3]=255}return a.putImageData(o,0,0),i.toDataURL(`image/png`)},prefetch:()=>Promise.resolve(),busy:()=>c.busy(),stats:()=>({levels:u.length,n0:d,m:f,triangles:d/2*d*2+2*f*f*2,pads:P.length,atlas:c.stats()})},se=[],ce=``;function le(e,t){let n=e.length()||1;se.length=0;for(let t of P)t.d=Math.hypot(t.dir[0]-e.x/n,t.dir[1]-e.y/n,t.dir[2]-e.z/n),se.push(t);se.sort((e,t)=>e.d-t.d);let r=se.slice(0,16).map(e=>e.id).join();if(r!==ce||t){ce=r,B.length=0;for(let e=0;e<16;e++){let t=se[e];t?(a.uPads.value[e].set(t.dir[0],t.dir[1],t.dir[2],t.r),a.uPadH.value[e]=t.h,a.uPadLand.value[e]=t.land===!1?0:1,a.uPadFar.value[e]=t.far??1,a.uPadSink.value[e]=t.sink??0,a.uPadHalf.value[e].set(t.half?.[0]??t.r*1.25,t.half?.[1]??t.r*1.25),B.push(t)):a.uPads.value[e].set(0,0,0,-1)}}}let Y=new R,ue=new z,de=1,fe=null,pe=!1,me=new D(new Uint8Array([0,0,0,255]),1,1);me.needsUpdate=!0,a.uNight.value=me;function he(){pe=!0,e.assets.texture(`/earth/global-night-3600.webp`,{srgb:!0,repeat:!0,flipY:!0}).then(t=>{if(!e.alive())return t.dispose();t.wrapT=g,a.uNight.value=t}).catch(e=>console.warn(`[flight] the night lights could not be read`,e?.message??e))}function ge(t){let n=Hn[q.includes(e.time)?e.time:`golden`];if(!fe||t===0)fe=[...n];else{let e=1-Math.exp(-t*1.2);for(let t=0;t<3;t++)fe[t]+=(n[t]-fe[t])*e}let i=fe[0]*zn,o=fe[1]*zn;Y.set(Math.cos(o)*Math.sin(i),Math.sin(o),-Math.cos(o)*Math.cos(i)),de=fe[2];let s=Math.min(1,Math.max(0,(fe[1]+6)/14)),c=1-Math.min(1,Math.max(0,(fe[1]-2)/20));a.uSunTint.value.set(1,.93-.4*c,.82-.58*c);let l=Math.min(1,Math.max(0,(Math.sin(o)+.12)/.3)),u=l*l*(3-2*l),d=[1,1-.14*c,1-.28*c],f=[0,1,2].map(e=>[.6,.52,.44][e]*(1-u)+d[e]*u);e.time!==`dusk`&&e.time!==`night`||pe||he(),r.uSunDir.value.copy(Y),a.uSunS.value.copy(Y),Y.y<.05&&r.uSunDir.value.set(Y.x,.05,Y.z).normalize(),r.uSunCol.value.fromArray(Un.key).multiply(a.uSunTint.value).multiplyScalar(s/Math.PI/.9),r.uSkyCol.value.fromArray(Un.fill).multiplyScalar((.22+.78*u)/Math.PI),r.uGroundCol.value.fromArray(Un.bounce).multiplyScalar((.22+.78*u)/Math.PI);let p=1-u;r.uSunCol.value.x+=p*.5/Math.PI,r.uSunCol.value.y+=p*.6/Math.PI,r.uSunCol.value.z+=p*.85/Math.PI,r.uSkyCol.value.addScalar(p*.18/Math.PI),r.uGroundCol.value.x+=p*.55/Math.PI,r.uGroundCol.value.y+=p*.4/Math.PI,r.uGroundCol.value.z+=p*.24/Math.PI,r.uSunUp.value=s,r.uExposure.value=1,r.uLightsOn.value=Math.max(r.uLightsOn.value,0),a.uDayK.value=de,e.sun.dir=[r.uSunDir.value.x,r.uSunDir.value.y,r.uSunDir.value.z],e.sun.elevation=fe[1],e.sun.colour=Un.key,e.script={id:e.time,row:null,dayK:u,sites:f}}return ge(0),Object.assign(oe,{async warm(){let t=e.assets.bitmap(`/earth/layout-land-4096.png`).catch(()=>null),n=Math.min(8,e.renderer.capabilities.getMaxAnisotropy()),[r,o,l,u]=await Promise.all([e.assets.texture(`/earth/wash-1440.webp`,{srgb:!0,repeat:!0,flipY:!0}),e.assets.texture(`/earth/global-height-4096.webp`,{srgb:!1,repeat:!0,flipY:!0}),e.assets.bitmap(`/earth/global-height-4096.webp`),e.assets.bitmap(`/earth/global-land-4096.png`),c.warm(),c.valley().then(t=>{if(!t||!e.alive())return;s=t;let n=new D(t.d,t.w,t.h,te);n.wrapS=_,n.magFilter=n.minFilter=m,n.needsUpdate=!0,a.uValley.value=n})]);if(!e.alive())return;for(let e of[r,o])e.wrapT=g,e.anisotropy=i()?1:n;O=H(l,i()?.5:1),M=H(u,.25);let d=await t;ee=H(d??u,1),d?.close?.(),l.close?.(),u.close?.(),e.assets.track?.(O,O.d.length+M.d.length),a.uWash.value=r,a.uHeight.value=o,N=!0},update(t){let n=t.cam;a.uCamG.value.fromArray(n.world);let r=n.frame;a.uRot.value.set(r.east[0],r.east[1],r.east[2],r.up[0],r.up[1],r.up[2],r.south[0],r.south[1],r.south[2]),a.uAlt.value=n.alt,ge(t.dt),ue.copy(a.uRot.value).transpose(),a.uSunG.value.copy(Y).applyMatrix3(ue).normalize(),a.uSkyInv.value.copy(e.camera.projectionMatrixInverse).premultiply(e.camera.matrixWorld),le(a.uCamG.value,!1),c.update(t),a.uCloudT.value+=t.dt*.012;let i=n.lon*zn,o=n.lat*zn;for(let e=1;e<u.length;e++){let t=u[e-1].cell,n=f/4,r=Math.round((i+Math.PI)/t)-n/2,a=Math.round(Math.PI/t),s=Math.min(a-n,Math.max(0,Math.round((o+Math.PI/2)/t)-n/2)),c=-Math.PI+r*t,l=-Math.PI/2+s*t;u[e].mat.uniforms.uPatch.value.set(c,l,u[e].cell,f),u[e-1].mat.uniforms.uChild.value.set(c,l,n*t,n*t)}a.uPadAlt.value=a.uCamG.value.length()-100,S.visible=a.uCamG.value.length()-100>6,h()},setQuality(){T.visible=E(),!!e.defines.GLOBE_CLOUDS!==E()&&e.setDefines({GLOBE_CLOUDS:E()}),(i()?128:256)!==d&&p()},dispose(){for(let e of u)e.mesh.geometry.dispose();v.dispose(),S.geometry.dispose(),T.geometry.dispose(),e.scene.remove(T),e.scene.remove(l,b,S),O=M=null,c.dispose()}})}var Kn=.62,qn=.4,Jn=.25,Yn=.012,Xn=.4,Zn=2,Qn=1.5,$n=1,er=[8,14],tr={ultra:16,high:12,medium:8,low:5,software:1},nr=`
${Z}
uniform mat4 uLocal; // the mesh in its site's own frame (x east, y up from the tray's top, z south), units
varying vec2 vUv;
varying vec3 vL;
varying vec3 vRel; // camera-relative, for the cast shadows
#ifdef SITE_ISLAND
uniform mat4 uHolder; // the site's frame on the globe
varying vec3 vG;      // the fragment's place in globe space
#endif
void main() {
  vUv = uv;
  vL = (uLocal * vec4(position, 1.0)).xyz;
#ifdef SITE_ISLAND
  vG = (uHolder * vec4(vL, 1.0)).xyz;
#endif
  vRel = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(vRel, 1.0);
}
`,rr=`
${Z}
${Pt}
uniform sampler2D map;
uniform vec3 uTint;
uniform vec2 uHalf;
uniform vec3 uSiteLight; // the hour's light on the baked models: white by day, warm and soft at night
#ifdef SITE_ISLAND
uniform vec2 uFade;      // x: how much of the near copy shows, y: 1 if this is the near copy
uniform sampler2D uAtlasG; // the whole Earth's drawn land (red), from the globe
uniform vec3 uAtlasMul;
uniform float uWater;    // 1: this mesh is water by its name (a mesh or material with "water" in it)
uniform vec4 uAxis;      // named water's own line on the plate: xy its long axis (unit, in x and z), z where its middle lies across that, w its half-width; all 0 when it has none
uniform float uGround;   // 1: this mesh is the model's ground; 0: the monument; 0.25: the life on it (trees, people); 2: unnamed, so whatever is at ground level
uniform float uHigh;     // 0 near the ground .. 1 from about 6 units up, where only the monument should stand out
// the globe's own paint, for the model's ground to become toward its rim
uniform sampler2D uWash, uHeight;
uniform vec3 uSunG, uSunTint, uCamG;
uniform float uR, uDayK;
varying vec3 vG;
${jn}
${kn}
#endif
varying vec2 vUv;
varying vec3 vL;
varying vec3 vRel;
${Mt}
float h2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + 1.0), f.x), f.y); }
void main() {
#ifdef SITE_ISLAND
  // the near and far copies share the screen through one dither: every pixel is drawn by exactly one
  float dth = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  if (uFade.y > 0.5 ? dth >= uFade.x : dth < uFade.x) discard;
#else
  // nothing below the tray's top (its sides and underside), and its rim dissolves into the land
  if (vL.y < -0.02) discard;
#endif
  vec2 q = abs(vL.xz) / uHalf;
  vec2 q2 = q * q;
  float edge = 1.0 - sqrt(sqrt(q2.x * q2.x + q2.y * q2.y)); // a rounded square: soft corners
#ifdef TIER_SOFT
  float nz = 0.5; // (the software tier cuts the rim straight)
#else
  float nz = n2(vL.xz * 9.0) * 0.6 + n2(vL.xz * 23.0) * 0.4;
#endif
  vec4 t = texture2D(map, vUv);
#ifdef SITE_CUTOUT
  if (t.a < 0.5) discard;
#endif
  vec3 col = t.rgb * uTint * uSiteLight;
#ifdef SITE_ISLAND
  // the far copy's baked darks are pulled toward the mid tone with distance, where they would speckle
  // (a terrace baked almost black reads as a black slab from 14 units: it becomes a mid stone instead)
  if (uFade.y < 0.5) col = mix(col, vec3(0.36, 0.35, 0.31) * uSiteLight, smoothstep(3.0, 9.0, length(uCamG - vG)) * (1.0 - smoothstep(0.03, 0.2, luma(col))) * 0.9);
#endif
#ifdef SITE_ISLAND
  // the plate's own ground thins away toward its edge, unevenly, and the globe's ground shows through it;
  // what stands on that ground (trees, houses) goes with it, over a narrower band
  bool isGround = uWater > 0.5 || (uGround > 1.5 ? vL.y < 0.04 : uGround > 0.5); // (named water lies with the ground, whatever group it is in)
  if (isGround || uGround < 1.5) {
    // (measured between a circle and the plate's square, and pushed in and out by a slow noise)
    float round = 1.0 - pow(pow(q.x, 2.15) + pow(q.y, 2.15), 1.0 / 2.15);
    float ring = round + (n2(vL.xz * 1.3 + 3.0) - 0.5) * 0.3 + (n2(vL.xz * 4.1) - 0.5) * 0.14 + (nz - 0.5) * 0.08;
    // its colour becomes the globe's own painted ground at this very spot (the same wash, palette, paper,
    // light and air: shader.glsl.js LAND): none of it near the monument, all of it by the rim, so no plate shows
    // From high the whole ground is the globe's colour, and the life on it nearly so: only the monument
    // stands out, as the marker of the place.
    bool isLife = uGround > 0.1 && uGround < 0.5;
    // (all of it by where the dither takes hold, at 0.34: ground still half its own colour there, a teal lagoon
    // painted on it most of all, was a dark dotted skirt along the rim, under Kennedy's front edge)
    float toGlobe = isGround ? max(1.0 - smoothstep(0.3, 0.62, ring), uHigh) : isLife ? uHigh * 0.8 : 0.0;
    // The monument's own mesh often carries the land it stands on out to the plate's edge (a hill falling away,
    // a terrace, a quay). Its lowest strip already dissolves by the rim, but in its baked colour, dark where
    // the bake shaded it: a dark dithered band round Sacsayhuaman, Tiwanaku and Cartagena while the real ground
    // beside it had gone to the globe's. That strip takes the ground's colour as it goes. (Only the strip: a
    // wider band also took Tiwanaku's low pyramid, a cathedral tower and Cartagena's sea wall away.)
    float skirt = (isGround || isLife) ? 0.0 : (1.0 - smoothstep(0.015, 0.05, vL.y)) * (1.0 - smoothstep(0.34, 0.5, ring));
    toGlobe = max(toGlobe, skirt * max(1.0 - smoothstep(0.3, 0.5, ring), uHigh));
    // (the plate's own water: a mesh or material named for it, exactly; else whatever is painted blue)
    float wet = max(uWater, smoothstep(0.03, 0.12, t.b - max(t.r, t.g * 0.94)));
    // is the globe under this spot sea? (its own height map: the coast to within a texel)
#ifdef TIER_SOFT
    float seaUnder = 0.0;
#else
    // (the drawn atlas's own land, as the globe inks its coast; the height map alone, ten kilometres a texel and
    // sea under 10 m, called low shores sea: Kennedy's plate went untinted there, a dark dotted skirt on the green)
    vec3 dS = normalize(vG);
    vec2 uvS = vec2(atan(dS.x, dS.z) / (2.0 * PI) + 0.5, asin(clamp(dS.y, -1.0, 1.0)) / PI + 0.5);
    float seaUnder = textureSize(uAtlasG, 0).x > 8
      ? 1.0 - smoothstep(0.15, 0.35, textureLod(uAtlasG, uvS, 0.0).r * uAtlasMul.x)
      : 1.0 - smoothstep(-10.0, 30.0, metres(textureLod(uHeight, uvS, 0.0).r));
#endif
    // (the plate's own water keeps its colour: tinted to the globe's ground it turned land green. And over the
    // sea the globe's "ground" is the wash's dark sea floor: a plate's shore tinted to it was a dark fringe.)
    // (but a pond or lagoon only painted on the ground goes to the ground's colour over its last, thinning stretch:
    // kept blue to the end, its dither was a blue dotted skirt on the green, under Kennedy's front edge)
    toGlobe *= (1.0 - wet * (uWater > 0.5 ? 1.0 : smoothstep(0.34, 0.5, ring))) * (1.0 - seaUnder);
#ifndef TIER_SOFT
    // (not on the software tier: the globe's whole paint, again, for every pixel of a plate's ground)
    if (toGlobe > 0.0) {
      vec3 dG = normalize(vG);
      vec2 guv = vec2(atan(dG.x, dG.z) / (2.0 * PI) + 0.5, asin(clamp(dG.y, -1.0, 1.0)) / PI + 0.5);
      float gL, gArid;
      vec3 gc = washPaint(guv, gL, gArid);
      // (the high snow, as the globe lays it on level ground)
      gc = mix(gc, vec3(0.95, 0.97, 1.0), smoothstep(-350.0, 450.0, metres(textureLod(uHeight, guv, 0.0).r) - 5200.0 + abs(asin(clamp(dG.y, -1.0, 1.0))) * 3300.0) * 0.85);
      gc = variety(paperOn(gc, dG, length(uCamG - vG)), dG, gArid);
      float gDay = smoothstep(-0.12, 0.18, dot(dG, uSunG)) * uDayK;
      vec3 ground = airOver(landLit(gc, dG, dG, gDay, 1.0) + (1.0 - gDay) * (1.0 - gDay) * padGlow(gc), vG, dG, gDay);
      col = mix(col, ground, toGlobe);
    }
#endif
    // (gone well inside the plate's corners: no straight edge survives)
    // (life goes with the ground; of the monument's own mesh only what lies at ground level does: a hill it
    // stands on, dithered away at the rim, showed its dark inside through the holes)
    float keep = isGround ? smoothstep(0.07, 0.4, ring) : isLife ? smoothstep(0.16, 0.27, ring) : max(smoothstep(0.16, 0.27, ring), smoothstep(0.015, 0.05, vL.y));
    if (!isGround) {
      // What stands on that land goes with it: a plate's houses and trees past the shore stood on the water
      // (red roofs on the Tyrrhenian, along the Colosseum's plate). The monument's own tall parts stay.
      float shore = smoothstep(0.3, 0.34, ring);
      keep = mix(keep, isLife ? shore : max(shore, smoothstep(0.08, 0.16, vL.y)), seaUnder);
    }
    if (isGround) {
      // Over the SEA a plate's land does not dissolve in dots (a stippled fringe on the water): it ends in one
      // uneven shore, a little way in. And a plate's own river or harbour, over LAND, is kept whole out to the
      // rim (dissolved, it read as a pale pool that never reached the globe's own river).
      keep = mix(keep, smoothstep(0.3, 0.34, ring), seaUnder * (1.0 - wet));
      // (and the plate's own sea stays whole as far out as the bed under it does: thinning sooner, its holes
      // showed that dark bed in a dotted ring on the water, round Tanah Lot, Alcatraz and Kennedy's shore)
      keep = mix(keep, smoothstep(0.07, 0.3, ring), seaUnder * wet);
      // (it outlasts the land round it and then tapers away along its own length, its colour going to the
      // globe's river ink as it does: a river cut square at the plate's edge read as a pool)
      // (only water that is a mesh of its own: a lagoon merely painted on the ground goes as the ground goes,
      // its colour to the ground's, or its dither is a blue dotted skirt along the rim)
      float river = wet * (1.0 - seaUnder) * step(0.5, uWater);
      float gone = 1.0 - smoothstep(0.04, 0.3, ring);
      float riverKeep = smoothstep(0.02, 0.24, ring);
      if (uAxis.w > 0.0) {
        // Named water with a line of its own fades along THAT line, not at the plate's rim (a river whose
        // ends were cut by the rim's straight dither arrived as a blue block): from 0.55 of the plate's
        // half-size out from the middle to nothing by 0.9, the cutoff wandering on a slow noise, and its
        // edges going before its middle so it narrows to a thread. Its banks stay crisp.
        float along = abs(dot(vL.xz, uAxis.xy)) / min(uHalf.x, uHalf.y);
        float across = (dot(vL.xz, vec2(-uAxis.y, uAxis.x)) - uAxis.z) / uAxis.w;
        float sR = along + (n2(vL.xz * 2.6 + 7.0) - 0.5) * 0.26 + (n2(vL.xz * 8.3 + 1.0) - 0.5) * 0.1;
        sR += smoothstep(0.4, 0.9, along) * min(across * across, 1.5) * 0.36;
        gone = smoothstep(0.55, 0.9, sR);
        riverKeep = 1.0 - gone;
        // (and to either SIDE of its line it goes where the ground goes: such water is often one sheet under
        // the whole plate, and outlasting the ground there it showed through the thinning rim as a blue
        // dotted skirt, under Kennedy's front edge)
        float side = 1.0 - abs(dot(vL.xz, vec2(-uAxis.y, uAxis.x))) / (abs(uAxis.x) > abs(uAxis.y) ? uHalf.y : uHalf.x) + (ring - round);
        riverKeep = min(riverKeep, smoothstep(0.2, 0.45, side));
      }
      keep = mix(keep, riverKeep, river);
      col = mix(col, vec3(0.16, 0.42, 0.7) * uSiteLight, river * gone * 0.8);
    }
    if (isGround && uWater < 0.5) {
      // A plate's ground has side walls down to its base, baked black. Where the ground has thinned away they
      // showed through as dark dithered bands along the rim (under Itaipu's banks, in front of Sacsayhuaman):
      // near the rim, whatever of the ground stands steep goes before the level ground does.
      vec3 nL = normalize(cross(dFdx(vL), dFdy(vL)));
      float steep = 1.0 - smoothstep(0.25, 0.5, abs(nL.y));
      keep = min(keep, mix(1.0, smoothstep(0.38, 0.52, ring), steep));
    }
    {
      // What the bake left pure black was never lit: it lay under something (a sheet of water under the ground,
      // ground under a cliff, the foot of a rock), and it shows where the plate's ground thins away as a black
      // dithered band (the Hanging Temple's front edge, Tanah Lot's shore, the ellipse Batu Caves stood on).
      // Found by colouring each mesh by kind: none of it was a side wall or a shadow. It is not drawn; of the
      // monument's own mesh, only near the ground. A water box's side walls go too.
      // (the foot of a monument's own mesh bakes a little less black than buried ground does)
      float lm = luma(t.rgb);
      vec3 nW = normalize(cross(dFdx(vL), dFdy(vL)));
      if ((isGround && lm < 0.015) || (!isGround && vL.y < 0.03 && lm < 0.045) || (uWater > 0.5 && abs(nW.y) < 0.5)) discard;
    }
    float d2 = fract(52.9829189 * fract(dot(gl_FragCoord.xy + 37.0, vec2(0.00583715, 0.06711056))));
    if (keep <= d2) discard;
  }
#else
  if (vL.y < 0.02 && edge < 0.03 + 0.12 * nz) discard;
  // A miniature's plateau has side walls the bake never lit: with the tray cut away they stood along the rim
  // as a black band (under Giza's pyramids, read at first as a shadow). Never-lit texels low down or by the
  // rim are not drawn; the levelled ground shows there instead.
  if (luma(t.rgb) < 0.03 && (vL.y < 0.06 || edge < 0.14)) discard;
#endif
  // the cast shadows (core/shadow.js): the bake lit these models from a soft sky, so the sun's hard shadow is
  // laid on top, cool and fairly dark, as Civ VI's are
#ifdef SHADOW_DEPTH
  // (the shadow pass, core/shadow.js: only depth is wanted, and everything cut away above is cut away here too;
  // a tray's own plate, at the ground, throws none: drawn, it threw the plate's square outline)
#ifndef SITE_ISLAND
  if (vL.y < 0.035) discard;
#endif
  gl_FragColor = vec4(1.0);
#else
  col *= mix(vec3(0.46, 0.52, 0.7), vec3(1.0), siteShadow(vRel));
  gl_FragColor = outColour(col);
#endif
}
`;function ir(e,t,n,r){let i=e.material({name:`${n.name}-depth`,vertexShader:nr,fragmentShader:rr,defines:{...n.userData.defines,SHADOW_DEPTH:1},side:2,uniforms:n.uniforms});return i.polygonOffset=!0,i.polygonOffsetFactor=2.5,i.polygonOffsetUnits=4,t.userData.depthMat=i,t.layers.enable(5),r?.push(i),i}function ar(e){let t=new Map(e.map(e=>[e.id,e])),n=W.map(e=>({name:e.id,short:e.id,...t.get(e.id),id:e.id,world:le[e.id][0],kind:le[e.id][1],category:e.category,city:e.city??null,water:!!e.water,lon:e.lon,lat:e.lat,size:Ne(e.id),tier:U[e.size]??1.5,model:e.model,island:De(e),sink:e.sink,partOf:ke.get(e.id)??null})),r=new Map(n.map(e=>[e.id,e])),i=new Map,a=new Map,o=e=>{let t=ke.get(e);return t?o(t):(i.has(e)||i.set(e,r.has(e)?Ae(r.get(e)):null),i.get(e))},s=e=>{if(!a.has(e)){let t=ke.has(e)?r.get(e):o(e);a.set(e,t?Y(t.lon,t.lat):null)}return a.get(e)},c={site:null,dist:1/0},l=[0,0,0];return{list:n,byId:r,seat:o,dir:s,add(e){return!r.has(e.id)&&(n.push(e),r.set(e.id,e),!0)},move(e,t){let n=ke.has(e)?null:o(e);if(!n)return;let[r,i]=ue(t);n.lon=r,n.lat=i,a.set(e,[t[0],t[1],t[2]])},nearest(e,t){Y(e,t,l);let r=1/0;c.site=null;for(let e of n){let t=s(e.id),n=Math.hypot(t[0]-l[0],t[1]-l[1],t[2]-l[2]);n<r&&(r=n,c.site=e.id)}return c.dist=c.site?2*Math.asin(Math.min(1,r/2))*100:1/0,c},stood:()=>null,want:()=>Promise.resolve(),busy:()=>!1,radius:e=>(o(e)?.size??1.5)*.6,base:()=>0}}function or(e,t){let n=new R(0,1,0),r=e=>{let t=new R().crossVectors(n,e).normalize();return{east:t,north:new R().crossVectors(e,t).normalize()}},i=e=>t([e.x,e.y,e.z]),a=(e,t,n)=>{if(n?.water)return!0;let a=r(e),o=t*.42/100,s=0;for(let[t,n]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])i(e.clone().addScaledVector(a.east,t*o).addScaledVector(a.north,n*o).normalize())&&s++;return s>=4},o=(e,t,n)=>{let i=r(e);return e.clone().addScaledVector(i.east,t/100).addScaledVector(i.north,n/100).normalize()},s=[];for(let e=0;e<=8;e+=.25)for(let t=0;t<16;t++)s.push([Math.cos(t/16*2*Math.PI)*e,Math.sin(t/16*2*Math.PI)*e]);let c=[],l=(e,t)=>c.every(n=>n.dir.angleTo(e)*100>(n.size+t.size)/2+Jn),u=e=>new R().fromArray(Y(e.lon,e.lat)),d=t=>e.reduce((e,n)=>e+(n.city===t&&!n.water?n.size:0),0);for(let[t,n]of Object.entries(ne).sort((e,t)=>d(t[0])-d(e[0]))){let r=e.filter(e=>e.city===t&&!e.water).sort((e,t)=>t.size-e.size);if(!r.length)continue;let i=u(n),d=8;for(let[e,n]of Object.entries(ne))e!==t&&(d=Math.min(d,u(n).angleTo(i)*100/3));d=Math.max(d,.75);let f=n.icon,p=r.length>6;if(p)for(let e of r)e.floor&&(e.floor*=Xn/Me);for(;r.length;){r.sort((e,t)=>(t.id===f)-(e.id===f)||t.size-e.size);let e=[];if(n.rows){let t=new Set(n.rows.flat());for(let t of n.rows){let n=t.map(e=>r.find(t=>t.id===e)).filter(Boolean);n.length&&e.push(n)}let i=r.filter(e=>!t.has(e.id));for(let t=0;t<i.length;t+=3)e.push(i.slice(t,t+3))}else{let t=r.length>=3?[r[1],r[0],r[2],...r.slice(3)]:r;for(let n=0;n<t.length;n+=3)e.push(t.slice(n,n+3))}let t=e.map(e=>Math.max(...e.map(e=>e.size))),u=t.reduce((e,t)=>e+t,0)+Jn*(e.length-1),m=[],h=u/2;e.forEach((e,n)=>{let r=-(e.reduce((e,t)=>e+t.size,0)+Jn*(e.length-1))/2;h-=t[n]/2;for(let t of e)m.push([t,r+t.size/2,h]),r+=t.size+Jn;h-=t[n]/2+Jn});let g=m.find(([e])=>e.id===f);if(g){let[,e,t]=g;for(let n of m)n[1]-=e,n[2]-=t}let _=null;for(let[e,t]of s){if(Math.hypot(e,t)>d)break;let n=o(i,e,t);if(m.every(([e,t,r])=>a(o(n,t,r),e.size,e)&&l(o(n,t,r),e))){_=n;break}}let v=_?m.map(([e,t,n])=>[e,o(_,t,n)]):null,y=v?v.map(([e,t])=>[e,t.angleTo(e.dir)*100]).filter(([,e])=>e>(p?Zn:Qn)):[];if(v&&!y.length){for(let[e,t]of v)e.dir=t,c.push(e);break}if(r.some(e=>e.size>(e.floor??e.size)*1.001)){for(let e of r)e.size=Math.max(e.floor??e.size,e.size*.86);continue}let b=[...r].sort((e,t)=>(e.id===f)-(t.id===f)||(e.site?.tier??e.size)-(t.site?.tier??t.size)||e.size-t.size)[0];b.loose=!0,r=r.filter(e=>e!==b)}}for(let t of e.filter(e=>!e.city||!ne[e.city]||e.water||e.loose).sort((e,t)=>t.size-e.size)){let e=t.dir.clone(),n=n=>l(n,t)&&(t.water?n===e||!i(n):a(n,t.size)||t.category===`aquarium`),r=()=>{if(n(e))return e;let r=t.loose?Qn:$n;for(let[t,i]of s){if(Math.hypot(t,i)>r)break;let a=o(e,t,i);if(n(a))return a}return null},u=r(),d=Math.min(t.size,t.floor??t.size);for(;!u&&t.size>d*1.001;)t.size=Math.max(d,t.size*.86),u=r();if(!u){let n=t.water?e=>!i(e):e=>a(e,t.size),r=t.water?()=>!0:e=>i(e),c=null,d=null;for(let[i,a]of s){let s=Math.hypot(i,a);if(d&&s>d[1]+.75)break;let u=o(e,i,a);if(l(u,t)){if(n(u)){c=[u,s];break}!d&&r(u)&&(d=[u,s])}}u=(c??d)?.[0]??null}t.dir=u??e,c.push(t)}}function sr(e){let t=e.sites,{events:r}=e,i=new Map,o={value:new R(1.1,1.1,1.1)},c={value:new R(1,1,1)},l={value:0},u=new R,d=new R,f=new R,p=new R(0,1,0),m=!1,h=null;{let t=new L;t.name=`site:programs`;let r=new j;r.setAttribute(`position`,new n(new Float32Array(9),3)),r.setAttribute(`normal`,new n(new Float32Array(9),3)),r.setAttribute(`uv`,new n(new Float32Array(6),2)),r.setDrawRange(0,0);let i=new j;i.setAttribute(`position`,r.attributes.position),i.setAttribute(`uv`,r.attributes.uv),i.setDrawRange(0,0);let a=new A;for(let[n,s]of[[!1,r],[!0,r],[!0,i]])for(let r of[!1,!0])for(let i of[0,2]){let u=new C(s,e.material({name:n?`island`:`site`,vertexShader:nr,fragmentShader:rr,defines:{...n?{SITE_ISLAND:1}:{},...r?{SITE_CUTOUT:1}:{}},side:i,uniforms:{map:{value:null},uTint:o,uHalf:{value:new F(1,1)},uSiteLight:c,uLocal:{value:a},...n?{uFade:{value:new F(0,0)},uHolder:{value:a},uGround:{value:0},uWater:{value:0},uAxis:{value:new k(0,0,0,0)},uHigh:l,uWash:e.globe.uWash,uNoise:e.globe.uNoise,uValley:e.globe.uValley,uWoods:e.globe.uWoods,uHeight:e.globe.uHeight,uAtlasG:e.globe.uAtlasG,uAtlasMul:e.globe.uAtlasMul,uSunG:e.globe.uSunG,uSunTint:e.globe.uSunTint,uCamG:e.globe.uCamG,uR:e.globe.uR,uDayK:e.globe.uDayK}:{}}}));u.frustumCulled=!1,t.add(u),i===2&&ir(e,u,u.material,null)}e.globeRoot.add(t),h=t}let g=e=>i.get(ke.get(e)??e),_=null,v=[],y={value:0},b=1,x=e=>{let n=t.seat(e.id),r={id:e.id,site:e,seat:n,city:e.city,water:e.water,category:e.category,dir:new R,size:n.size,base:.02,holder:null,state:`none`,era:null,thin:Math.min(1,Math.max(.4,Math.sqrt(be(e.id)*Math.min(1,(e.tier??1.5)/2)))),shrink:1};return i.set(e.id,r),r};function S(){for(let e of t.list)!e.partOf&&!i.has(e.id)&&x(e);let r=[...i.values()];for(let e of r)e.dir.fromArray(Y(e.site.lon,e.site.lat)),e.size=e.seat.size0??=e.seat.size,e.floor=e.size/be(e.id)*Me,e.loose=!1;or(r,e.earth.onLand);for(let e of r){let t=e.size/e.seat.size0,n=e=>e&&{...e,cx:e.cx*t,cz:e.cz*t,w:e.w*t,d:e.d*t,h:e.h*t},r=e.seat.model0??=e.seat.model;!e.holder&&r&&(e.seat.model=t===1?r:{...r,half:[r.half[0]*t,r.half[1]*t],top:r.top*t,hero:n(r.hero),subject:n(r.subject)}),e.seat.arrive=(e.seat.arrive0??=e.seat.arrive)*t,e.seat.size=e.size}e.earth.laidOut?.();let a=[];for(let n of r){t.move(n.id,n.dir.toArray());let r=0;for(let t of[0,.3,-.3])for(let i of[0,.3,-.3]){u.set(t,i,t*i).multiplyScalar(n.size/100/2).add(n.dir).normalize();let[a,o]=ue(u.toArray());r=Math.max(r,e.earth.metresAt(a,o))}n.base=Math.max(r/1e3/(6371/100)*10,.02),a.push({id:n.id,dir:n.dir.toArray(),r:n.size*(n.site.island&&!n.noIsland?qn:Kn)/100,h:n.base,half:[n.seat.model.half[0]/100,n.seat.model.half[1]/100],far:n.thin,sink:n.site.island&&!n.noIsland?n.site.sink??Yn:0,land:!(n.water||n.site.island&&!n.noIsland)}),n.holder&&E(n)}v=a,e.earth.setPads(a);let o=[];for(let[e,t]of Object.entries(ne)){let n=r.filter(t=>t.city===e).sort((e,t)=>t.size-e.size);if(!n.length)continue;let i=new R;for(let e of n)i.add(e.dir);i.normalize(),o.push({id:n[0].id,city:e,name:t.name,count:n.length,ids:n.map(e=>e.id),real:[t.lon,t.lat],kinds:[...new Set(n.map(e=>e.category))],dir:i.toArray(),base:Math.max(...n.map(e=>e.base)),size:3+n.length})}for(let e of r)e.city&&ne[e.city]||o.push({id:e.id,city:null,name:null,count:1,ids:[e.id],real:[e.site.lon,e.site.lat],kinds:[e.category],dir:e.dir.toArray(),base:e.base,size:e.site.tier??e.size});if(t.groups=o,m=!0,!_){let i=[...r.map(e=>e.dir),...t.list.filter(e=>e.partOf).map(e=>new R().fromArray(t.dir(e.id)))],a=new Float32Array(i.length*3);i.forEach((e,t)=>u.copy(e).multiplyScalar(103.2).toArray(a,t*3));let o=new j;o.setAttribute(`position`,new n(a,3)),_=new s(o,e.material({name:`site-marks`,transparent:!0,depthWrite:!1,uniforms:{uMarkK:y,uCamG:e.globe.uCamG},vertexShader:`
${Z}
uniform float uMarkK;
uniform vec3 uCamG;
varying float vVis;
void main() {
  // gone well before the globe's rim: a stud stands above the ground, and one past the limb floated in space
  // beside the Earth (Kevin, 2026-11-27: "shouldn't be able to see things out of view")
  float limb = ${100 .toFixed(1)} / length(uCamG);
  vVis = smoothstep(limb + 0.13, limb + 0.22, dot(normalize(position), normalize(uCamG)));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = vVis > 0.0 ? uMarkK * clamp(min(uViewport.x, uViewport.y) * 0.022, 8.0, 20.0) : 0.0;
}`,fragmentShader:`
${Z}
${Pt}
uniform float uMarkK;
varying float vVis;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  if (r > 1.0) discard;
  // a gold stud with a dark rim and a light on its shoulder
  vec3 c = mix(vec3(1.0, 0.78, 0.26), vec3(0.2, 0.12, 0.03), smoothstep(0.62, 0.8, r));
  c += vec3(0.35, 0.3, 0.2) * smoothstep(0.45, 0.0, length(gl_PointCoord - vec2(0.38, 0.36)) * 2.0);
  gl_FragColor = vec4(outColour(c).rgb, uMarkK * vVis * (1.0 - smoothstep(0.86, 1.0, r)));
}`})),_.frustumCulled=!1,_.renderOrder=5,e.globeRoot.add(_)}}function w(e){let t=new k(0,0,0,0),n=e.geometry?.attributes?.position;if(!n)return t;let r=new R,i=Math.max(1,Math.floor(n.count/4e3)),a=[],o=0,s=0;for(let t=0;t<n.count;t+=i)r.fromBufferAttribute(n,t).applyMatrix4(e.matrixWorld),a.push(r.x,r.z),o+=r.x,s+=r.z;let c=a.length/2;if(c<3)return t;o/=c,s/=c;let l=0,u=0,d=0;for(let e=0;e<a.length;e+=2){let t=a[e]-o,n=a[e+1]-s;l+=t*t,u+=n*n,d+=t*n}let f=.5*Math.atan2(2*d,l-u),p=Math.cos(f),m=Math.sin(f),h=[1/0,-1/0,1/0,-1/0];for(let e=0;e<a.length;e+=2){let t=-m*a[e]+p*a[e+1],n=p*a[e]+m*a[e+1];h[0]=Math.min(h[0],t),h[1]=Math.max(h[1],t),h[2]=Math.min(h[2],n),h[3]=Math.max(h[3],n)}let g=h[1]-h[0],_=h[3]-h[2];return!(Math.min(g,_)>1e-4)||Math.max(g,_)<1.03*Math.min(g,_)?t:_>=g?t.set(p,m,(h[0]+h[1])/2,g/2):t.set(-m,p,-(h[2]+h[3])/2,_/2)}function T(e,t){let n=new Float32Array(400);return e.traverse(e=>{if(!e.isMesh)return;let r=e.geometry.attributes.position,i=Math.max(1,Math.floor(r.count/4e4));for(let a=0;a<r.count;a+=i){u.fromBufferAttribute(r,a).applyMatrix4(e.matrixWorld);let i=Math.floor(u.x/t.x*.5*20+10),o=Math.floor(u.z/t.y*.5*20+10);if(i<0||i>=20||o<0||o>=20)continue;let s=o*20+i;u.y>n[s]&&(n[s]=u.y)}}),{n:20,half:[t.x,t.y],h:n}}function E(e){d.crossVectors(p,e.dir).normalize(),f.crossVectors(d,e.dir),e.holder.matrix.makeBasis(d,e.dir,f);let t=e.grow??1,n=e.shrink*t*t*(3-2*t);n<1&&e.holder.matrix.scale(u.setScalar(Math.max(n,1e-4))),e.holder.matrix.setPosition(u.copy(e.dir).multiplyScalar(100+e.base)),e.holder.visible=e.shrink>.01,e.holder.updateMatrixWorld(!0)}function D(t,n){let i=new a().setFromObject(n),s=i.getSize(new R),l=t.size/Math.max(s.x,s.z);n.updateMatrixWorld(!0);let d=new Float32Array(64);n.traverse(e=>{if(!e.isMesh)return;let t=e.geometry.attributes.position;for(let n=0;n<t.count;n++){u.fromBufferAttribute(t,n).applyMatrix4(e.matrixWorld);let r=(u.y-i.min.y)/(s.y*.4);(Math.min(i.max.x-u.x,u.x-i.min.x)<s.x*.03||Math.min(i.max.z-u.z,u.z-i.min.z)<s.z*.03)&&r>.01&&r<1&&d[Math.floor(r*64)]++}});let f=Math.max(...d)>0?i.min.y+(d.findIndex(e=>e>0)+.5)/64*s.y*.4:i.min.y,p=new L;p.name=`site:${t.id}`,p.matrixAutoUpdate=!1,n.scale.setScalar(l),n.position.set(-((i.min.x+i.max.x)/2)*l,-f*l,-((i.min.z+i.max.z)/2)*l),p.add(n),n.updateMatrixWorld(!0);let m=new F(s.x*l/2,s.z*l/2),h=0,g=[];if(n.traverse(t=>{if(!t.isMesh)return;let n=t.material,r=n.map;r&&(r.anisotropy=e.Q.tier===`software`||e.Q.tier===`low`?1:8,h+=(r.image?.width??1024)*(r.image?.height??1024)*5.4),h+=t.geometry.attributes.position.count*32;let i=e.material({name:`site`,vertexShader:nr,fragmentShader:rr,defines:n.alphaTest>0||n.transparent?{SITE_CUTOUT:1}:{},side:n.side,uniforms:{map:{value:r},uTint:o,uHalf:{value:m},uSiteLight:c,uLocal:{value:t.matrixWorld.clone()}}});t.material=i,t.frustumCulled=!1,ir(e,t,i,g),t.renderOrder=-1,n.dispose?.(),g.push(t.geometry,i,r)}),t.holder=p,t.top=(i.max.y-f)*l,t.owned=g,E(t),e.globeRoot.add(p),t.seat.model.measured)t.seat.model.top=Math.max(t.seat.model.top,t.top*.85);else{let e=t.top;t.seat.model={half:[m.x,m.y],top:e,base:0,hero:{cx:0,cz:0,w:m.x*1.7,d:m.y*1.7,h:e},measured:!0}}e.assets.track?.(p,h),t.state=`stood`,r.emit(ae.siteStood,{id:t.id,object:p}),r.emit(J.siteReady,{id:t.id})}function O(t,n,i){let s=new a;n.updateMatrixWorld(!0),n.traverse(e=>e.isMesh&&/ground|water/i.test(`${e.name} ${e.parent?.name??``}`)&&s.expandByObject(e)),s.isEmpty()&&s.setFromObject(n);let u=s.getSize(new R),d=new a().setFromObject(n);u.y=d.getSize(new R).y;let f=t.site.island.trial,p=f?u.y:Math.max(d.max.y,u.y*.05),m=t.size/Math.max(u.x,u.z);n.scale.setScalar(m),n.position.set(-((s.min.x+s.max.x)/2)*m,f?-s.min.y*m-u.y*m*.12:0,-((s.min.z+s.max.z)/2)*m);let h=i?t.holder:new L;i||(h.name=`site:${t.id}`,h.matrixAutoUpdate=!1,h.matrix.identity(),h.updateMatrixWorld(!0));let g=new L;g.add(n),g.updateMatrixWorld(!0);let _=new F(u.x*m/2,u.z*m/2),y=(e,t)=>new RegExp(t,`i`).test(e.name)||new RegExp(t,`i`).test(e.parent?.name??``),b=!1;n.traverse(e=>b||=/ground/i.test(e.name));let x={value:new F(0,+!!i)},S=0,C=[],D=new a;if(n.traverse(t=>{if(!t.isMesh)return;(/site/i.test(t.name)||/site/i.test(t.parent?.name??``))&&D.expandByObject(t);let n=t.material,r=n.map;r&&(r.anisotropy=8,S+=(r.image?.width??1024)*(r.image?.height??1024)*5.4),S+=t.geometry.attributes.position.count*32;let i=/water/i.test(`${t.name} ${n.name??``} ${t.parent?.name??``}`),a=e.material({name:`island`,vertexShader:nr,fragmentShader:rr,defines:{SITE_ISLAND:1,...n.alphaTest>0||n.transparent?{SITE_CUTOUT:1}:{}},side:n.side,uniforms:{map:{value:r},uTint:o,uHalf:{value:_},uSiteLight:c,uFade:x,uLocal:{value:t.matrixWorld.clone()},uHolder:{value:h.matrix},uGround:{value:b?y(t,`ground`)?1:y(t,`life`)?.25:0:2},uWater:{value:+!!i},uAxis:{value:i?w(t):new k(0,0,0,0)},uHigh:l,uWash:e.globe.uWash,uNoise:e.globe.uNoise,uValley:e.globe.uValley,uWoods:e.globe.uWoods,uHeight:e.globe.uHeight,uAtlasG:e.globe.uAtlasG,uAtlasMul:e.globe.uAtlasMul,uSunG:e.globe.uSunG,uSunTint:e.globe.uSunTint,uCamG:e.globe.uCamG,uR:e.globe.uR,uDayK:e.globe.uDayK}});t.material=a,t.frustumCulled=!1,t.renderOrder=-1,b&&!y(t,`ground`)&&!i&&ir(e,t,a,C),e.Q.tier===`software`&&b&&y(t,`life`)&&(t.visible=!1),n.dispose?.(),C.push(t.geometry,a,r)}),h.add(n),e.assets.track?.(n,S),i){t.near={obj:n,owned:C,fade:x,k:0},E(t);return}t.holder=h,t.far={obj:n,owned:C,fade:x},t.owned=C,D.isEmpty()&&D.set(new R(-_.x*.45,0,-_.y*.45),new R(_.x*.45,p*m,_.y*.45));let O=D.getSize(new R),A=D.getCenter(new R);t.top=Math.max(D.max.y,.05),t.seat.model={half:[_.x,_.y],top:t.top,base:0,hero:{cx:A.x,cz:A.z,w:O.x,d:O.z,h:t.top},measured:!0,field:T(n,_)};let j=v.find(e=>e.id===t.id);j&&(j.half[0]!==_.x/100||j.half[1]!==_.y/100)&&(j.half=[_.x/100,_.y/100],j.sink&&e.earth.setPads(v)),E(t),e.globeRoot.add(h),t.state=`stood`,r.emit(ae.siteStood,{id:t.id,object:h}),r.emit(J.siteReady,{id:t.id})}function M(t){if(t.near){t.holder?.remove(t.near.obj),e.assets.release?.(t.near.obj);for(let e of t.near.owned)e?.dispose?.();t.near=null,t.far&&(t.far.fade.value.x=0)}}function ee(t,n){if(!e.alive()||!(e.renderer.info.render.frame>0))return t;let r=new Set;return t.traverse(e=>e.isMesh&&e.material?.map&&r.add(e.material.map)),r.size?e.jobs.add(function*(){for(let t of r)t.anisotropy=n,e.renderer.initTexture(t),yield}).then(()=>t,()=>t):t}function N(t){t.nearLoading=!0,e.assets.gltf(t.site.island.near,{retries:1}).then(e=>ee(e,8)).then(n=>{if(!e.alive()||t.state!==`stood`||!t.far||t.near)return;let r=performance.now();O(t,n,!0),e.mark?.(`stood near ${t.id}`,performance.now()-r)}).catch(e=>{t.nearFailed=!0,console.warn(`[flight] ${t.id}: its island's near copy could not be loaded`,e?.message??e)}).finally(()=>t.nearLoading=!1)}function P(t){if(t.holder){M(t),t.far&&e.assets.release?.(t.far.obj),t.far=null,e.globeRoot.remove(t.holder),e.assets.release?.(t.holder);for(let e of t.owned??[])e?.dispose?.();t.holder=null,t.owned=null,t.state=`none`}}let I=e=>e.site.island&&!e.noIsland?e.site.island:null,z=(e,t)=>I(e)?I(e).far:t===`today`&&e.site.ancient?e.site.model.replace(/\.glb$/,`-now.glb`):e.site.model;function B(t){let n=t.site.ancient?e.era:`prime`;return t.state=`loading`,t.era=n,t.promise=e.assets.gltf(z(t,n),{retries:2}).then(n=>ee(n,I(t)||e.Q.tier!==`software`&&e.Q.tier!==`low`?8:1)).then(r=>{if(!e.alive()||t.era!==n)return;t.holder&&P(t);let i=performance.now();t.grow=e.renderer.info.render.frame>0?0:1,I(t)?O(t,r,!1):D(t,r),e.mark?.(`stood ${t.id}`,performance.now()-i)}).catch(n=>{e.alive()&&(I(t)?(console.warn(`[flight] ${t.id}: its island could not be loaded; the miniature stands in`,n?.message??n),t.noIsland=!0,t.state=`none`,S()):(t.state=`failed`,console.warn(`[flight] ${t.id}: its model could not be loaded`,n?.message??n),r.emit(J.siteFailed,{id:t.id})))}),t.promise}Object.assign(t,{stood:e=>g(e)?.state===`stood`?g(e).holder:null,want(e){let n=g(e);return e=n?.id??e,n?(t.wanted=e,n.state===`none`?B(n):n.promise??Promise.resolve()):Promise.resolve()},busy:()=>[...i.values()].some(e=>e.state===`loading`||e.nearLoading),base:e=>g(e)?.base??0,info:n=>{let r=g(n);return r?{state:r.state,shrink:r.shrink,thin:r.thin,grow:r.grow,held:!!r.holder,seen:r.holder?.visible,inScene:r.holder?.parent===e.globeRoot,d:r.d,size:r.size,wanted:t.wanted}:null},top:e=>g(e)?.top??t.seat(e)?.model?.top??.5,nearReady:e=>(g(e)?.near?.k??0)>.5});let V=[];return{async warm(){e.alive()&&S()},update(n){if(!m)return;c.value.fromArray(e.script?.sites??[1,1,1]),y.value=e.globeK??0,h?.visible&&e.renderer.info.render.frame>2&&(h.visible=!1),_&&(_.visible=y.value>.01||!(e.renderer.info.render.frame>0));let r=Math.min(1,Math.max(0,(n.cam.alt-er[0])/(er[1]-er[0]))),a=1-r*r*(3-2*r);t.far=1-a;let o=Math.min(1,Math.max(0,(n.cam.alt-2.8)/3.2));l.value=o*o*(3-2*o),b=a;for(let e of i.values()){let t=Math.min(1,Math.max(0,(n.cam.alt-er[0])/((er[1]-er[0])*e.thin))),r=1-t*t*(3-2*t);(Math.abs(r-e.shrink)>.001||r===0!=(e.shrink===0))&&(e.shrink=r,e.holder&&E(e))}for(let e of i.values())e.holder&&e.grow<1&&(e.grow=n.dt>0?Math.min(1,e.grow+n.dt*2):1,E(e));let s=n.cam,u=e.Q.tier===`software`||e.Q.tier===`low`,d=Math.min(48,14+s.alt*1.6)*(u?.7:1)/100,f=tr[e.Q.tier]??8;V.length=0;let p=0,g=Math.sqrt(Math.max(200*s.alt+s.alt*s.alt,0));for(let n of i.values()){if(n.d=Math.hypot(n.dir.x-s.up[0],n.dir.y-s.up[1],n.dir.z-s.up[2]),n.state===`loading`&&p++,n.holder){let e=n.shrink>.01&&n.d*100<g+n.size+4;n.holder.visible!==e&&(n.holder.visible=e)}n.site.ancient&&n.state===`stood`&&n.era!==e.era&&(n.state=`none`),n.d<d&&n.state!==`failed`&&(n.shrink>0||n.holder||n.id===t.wanted)?V.push(n):n.holder&&n.id!==t.wanted&&n.d>d*1.3&&P(n)}V.sort((e,t)=>e.d-t.d);for(let n=0;n<V.length;n++){let r=V[n];n>=f?r.holder&&n>=f+3&&r.id!==t.wanted?P(r):r.holder&&e.Q.tier===`software`&&r.id!==t.wanted&&(r.holder.visible=!1):(r.holder&&e.assets.touch?.(r.holder),r.state===`none`&&p<3&&(p++,B(r)))}let v=null,x=n.lookAt,S=x?[...V].sort((e,t)=>Math.hypot(e.dir.x-x[0],e.dir.y-x[1],e.dir.z-x[2])-Math.hypot(t.dir.x-x[0],t.dir.y-x[1],t.dir.z-x[2])):V;if(!u&&b>.99)for(let e of S){let t=I(e);if(t&&t.near!==t.far&&e.state===`stood`&&!e.nearFailed){Math.hypot(e.d*100,s.alt-e.base)<e.size*(e.near?3.3:2.6)&&(v=e);break}}v&&!v.near&&!v.nearLoading&&N(v);for(let e of i.values()){if(!e.near)continue;let t=+(e===v);e.near.k=n.dt>0?Math.min(1,Math.max(0,e.near.k+(t?1:-1)*n.dt*2)):t,e.near.fade.value.x=e.near.k,e.far.fade.value.x=e.near.k,!t&&e.near.k<=0&&M(e)}},stats:()=>({sites:i.size,stood:[...i.values()].filter(e=>e.state===`stood`).length,loading:[...i.values()].filter(e=>e.state===`loading`).length}),dispose(){for(let e of i.values())P(e);i.clear()}}}var cr=`
float fadeWindow(float d, float in0, float in1, float out0, float out1) {
  return smoothstep(in0, in1, d) * (1.0 - smoothstep(out0, out1, d));
}
void ditherFade(float alpha) {
  if (alpha < 0.999 && alpha <= ign(gl_FragCoord.xy)) discard;
}
`,lr=[`eagle`,`body`,`head`,`tail`,`wing_L_inner`,`wing_L_mid`,`wing_L_tip`,`wing_R_inner`,`wing_R_mid`,`wing_R_tip`];function ur(e){let t={};for(let n of lr)t[n]=e.getObjectByName(n);return t}var dr=(e,t,n)=>e<t?t:e>n?n:e,fr=e=>{let t=dr(e,0,1);return t*t*(3-2*t)},pr=(e,t,n)=>e+(t-e)*n,mr={inner:.16,mid:-.07,tip:-.05};function hr(e,{phase:t=0,beat:n=0,turning:r=0,bank:i=0,dive:a=0,flare:o=0}={}){let s=fr(a),c=fr(o)*(1-s),l=dr(r,-1,1),u=dr(n,0,1)*(1-s),d=Math.sin(t),f=Math.sin(t-.6),p=Math.sin(t-1.1),m=Math.max(0,Math.cos(t)),h=mr.inner+u*.45*d+(1-u)*.03*d,g=mr.mid+u*.2*f,_=mr.tip+u*.3*p,v=0,y=0,b=-u*.22*m,x=0;h+=c*.42,g+=c*-.12,_+=c*.2,v+=c*.16,b+=c*.14,x+=c*.42,h=pr(h,.1,s),g=pr(g,-.16,s),_=pr(_,-.06,s),v=pr(v,-.38,s),y=pr(y,.3,s),b=pr(b,-1.2,s),x=pr(x,-.05,s);for(let[t,n]of[[`R`,1],[`L`,-1]]){let r=e[`wing_${t}_inner`],i=e[`wing_${t}_mid`],a=e[`wing_${t}_tip`],o=-n*l*.05*(1-s);r.rotation.x=x,r.rotation.y=n*v,r.rotation.z=n*(h+o),i.rotation.y=n*y,i.rotation.z=n*g,a.rotation.y=n*b,a.rotation.z=n*_}let S=e.tail;S.rotation.x=.03-u*.06*f+c*.36-s*.04,S.rotation.y=l*.25*(1-s),S.scale.x=(1+.15*Math.abs(l)+.32*c)*(1-.45*s);let C=e.head,w=c*.5;return C.rotation.x=-w*.8+u*.03*f+s*.06,C.rotation.y=-l*.3,C.rotation.z=dr(-i*.85,-.7,.7),{bob:-u*.12*d,pitch:w}}var gr=44,_r=.06,vr=5,yr=260,br=`
${Z}
attribute vec4 aSeed; // x, y (view units off the axis), phase 0..1, along 0..1 (tail..head)
attribute float aSide; // -1 / 1 across the line
uniform float uDist; // the air flown through, units
uniform float uLen; // a streak's length, units
uniform float uPx; // its width, pixels
varying float vA;
varying float vSide;
void main() {
  float span = ${vr.toFixed(2)} - ${_r.toFixed(2)};
  float head = -${vr.toFixed(2)} + mod(aSeed.z * span + uDist, span); // marches toward the lens
  float z = head - (1.0 - aSeed.w) * uLen;
  vec2 r = aSeed.xy;
  vec2 across = normalize(vec2(-r.y, r.x));
  float d = max(-z, 0.02);
  vec3 p = vec3(r + across * aSide * uPx * d * uPixel * 0.5, z);
  vSide = aSide;
  // in from the far end, out before the lens
  vA = smoothstep(-${vr.toFixed(2)}, -${(vr*.6).toFixed(2)}, head) * (1.0 - smoothstep(-0.6, -${_r.toFixed(2)}, head)) * aSeed.w;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`,xr=`
${Z}
${Pt}
uniform vec3 uSunCol;
uniform vec3 uSkyCol;
uniform float uStreak;
varying float vA;
varying float vSide;
void main() {
  float a = vA * (1.0 - vSide * vSide) * uStreak;
  // the air's own light: bright by day, nearly nothing at night
  vec3 c = (uSkyCol * 1.6 + uSunCol * 0.35) * a * 0.9;
  gl_FragColor = vec4(outColour(c).rgb, 1.0);
}`,Sr=`
${Z}
attribute vec4 aCol;
attribute float aSize;
varying vec4 vCol;
void main() {
  vCol = aCol;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vCol.a *= smoothstep(0.04, 0.16, -mv.z); // never a blob against the lens
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(aSize / (max(-mv.z, 1e-4) * uPixel), 1.0, 160.0);
}`,Cr=`
${Z}
${Pt}
uniform vec3 uSunCol;
uniform vec3 uSkyCol;
varying vec4 vCol;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float a = (1.0 - smoothstep(0.0, 1.0, dot(p, p))) * vCol.a;
  if (a < 0.004) discard;
  vec3 c = vCol.rgb * (uSunCol * 1.1 + uSkyCol * 1.8);
  gl_FragColor = vec4(outColour(c).rgb, a);
}`,wr=[.93,.97,1],Tr=[.62,.52,.38],Er=[.24,.34,.14],Dr=e=>e<0?0:e>1?1:e,Or=e=>{let t=Dr(e);return t*t*(3-2*t)};function kr(e){if(e.Q.tier===`software`)return{update(){},stats:()=>({streaks:0,kick:0}),dispose(){}};let t=new Float32Array(704),r=new Float32Array(176),a=[],o=7,c=()=>((o=o*16807%2147483647)-1)/2147483646;for(let e=0;e<gr;e++){let n=c()*Math.PI*2,i=.34+.9*Math.sqrt(c()),o=c();for(let a=0;a<4;a++){let s=e*4+a;t.set([Math.cos(n)*i,Math.sin(n)*i*.8,o,a<2?0:1],s*4),r[s]=a%2?1:-1}let s=e*4;a.push(s,s+1,s+2,s+1,s+3,s+2)}let l=new j;l.setAttribute(`position`,new n(new Float32Array(528),3)),l.setAttribute(`aSeed`,new n(t,4)),l.setAttribute(`aSide`,new n(r,1)),l.setIndex(a);let u={value:0},d={value:.2},f={value:1.5},p={value:0},m=e.material({name:`rush-streaks`,vertexShader:br,fragmentShader:xr,uniforms:{uDist:u,uLen:d,uPx:f,uStreak:p},transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:2}),h=new C(l,m);h.name=`rush-streaks`,h.frustumCulled=!1,h.renderOrder=20,e.overlay.add(h);let g=new Float32Array(yr*3),_=new Float32Array(yr*4),v=new Float32Array(yr),y=new j;y.setAttribute(`position`,new n(g,3).setUsage(i)),y.setAttribute(`aCol`,new n(_,4).setUsage(i)),y.setAttribute(`aSize`,new n(v,1).setUsage(i)),y.setDrawRange(0,0);let b=e.material({name:`rush-kick`,vertexShader:Sr,fragmentShader:Cr,transparent:!0,depthWrite:!1,depthTest:!0}),x=new s(y,b);x.name=`rush-kick`,x.frustumCulled=!1,x.renderOrder=19,e.overlay.add(x);let S=e.Q.tier===`low`?yr/2:yr,w=[],T=0,E=1,D=0,O={},k=[0,0,0],A=0,M=!0;return{update(t){let n=t.me,r=Math.min(t.dt,.1),i=t.calm,a=n.speed,o=Math.max(n.kick??0,(n.surge??0)*.7),s=Or((a-1.4)/2.1),c=t.cam.eagle??1,l=i||n.parked||t.gliding?0:Math.max(s*.75,o)*c;p.value+=(l-p.value)*(1-Math.exp(-4*r)),u.value=(u.value+a*r)%1e4,d.value=Math.min(.9,.06+a*.07),f.value=2*Math.min(window.devicePixelRatio||1,2),h.quaternion.copy(e.eagleCamera.quaternion),h.visible=M||p.value>.004;let m=t.cam.frame,b=t.cam.world,C=n.world,j=i||n.parked||t.gliding?0:n.skim??0,ee=j*Or((a-.25)/1.2)*240;if((D-=r)<=0&&ee>0){D=.15;let t=e.earth?.sample?e.earth.sample(n.lon,n.lat,O):null;E=t?t.land??1:1}if(T=ee>0?T+ee*r:0,T>=1&&C){let e=Math.hypot(C[0],C[1],C[2])||1,t=C[0]/e,r=C[1]/e,i=C[2]/e,o=100+Math.max(n.ground??0,0),s=n.vel;for(let e=0;e<3;e++)k[e]=m.east[e]*s[0]+m.up[e]*s[1]+m.south[e]*s[2];let c=Math.hypot(k[0],k[1],k[2])||1,l=r*k[2]-i*k[1],u=i*k[0]-t*k[2],d=t*k[1]-r*k[0],f=Math.hypot(l,u,d)||1;for(l/=f,u/=f,d/=f;T>=1&&w.length<S;){--T;let e=Math.random()>E,n=!e&&Math.random()<.3,s=e?wr:n?Er:Tr,f=(Math.random()<.5?-1:1)*(.02+Math.random()*.07),p=Math.random()*.08,m=(e?.35:.22)*(.5+Math.random())*(.5+.5*Math.min(a,3)),h=Math.sign(f)*(.1+Math.random()*.25)*Math.min(a,3),g={x:t*o-k[0]/c*p+l*f,y:r*o-k[1]/c*p+u*f,z:i*o-k[2]/c*p+d*f,vx:t*m+l*h+k[0]*.18,vy:r*m+u*h+k[1]*.18,vz:i*m+d*h+k[2]*.18,age:0,life:(e?.7:.9)*(.6+Math.random()*.6),s0:(n?.007:e?.009:.016)*(.6+Math.random()*.8),grow:n?0:e?.035:.07,a:(e?.7:n?.8:.3)*(.6+.4*j),c:s,up:[t,r,i],drag:e?2.2:1.6,g:n?.25:e?.9:.35};w.push(g)}T=Math.min(T,1)}let N=0;for(let e=w.length-1;e>=0;e--){let t=w[e];if(t.age+=r,t.age>=t.life){w[e]=w[w.length-1],w.pop();continue}let n=Math.exp(-t.drag*r);t.vx=t.vx*n-t.up[0]*t.g*r,t.vy=t.vy*n-t.up[1]*t.g*r,t.vz=t.vz*n-t.up[2]*t.g*r,t.x+=t.vx*r,t.y+=t.vy*r,t.z+=t.vz*r}for(let e=0;e<w.length;e++){let t=w[e],n=t.x-b[0],r=t.y-b[1],i=t.z-b[2];g[N*3]=n*m.east[0]+r*m.east[1]+i*m.east[2],g[N*3+1]=n*m.up[0]+r*m.up[1]+i*m.up[2],g[N*3+2]=n*m.south[0]+r*m.south[1]+i*m.south[2];let a=t.age/t.life;_[N*4]=t.c[0],_[N*4+1]=t.c[1],_[N*4+2]=t.c[2],_[N*4+3]=t.a*Or(a/.12)*(1-Or((a-.45)/.55)),v[N]=t.s0+t.grow*t.age,N++}(N||A)&&(y.attributes.position.needsUpdate=!0,y.attributes.aCol.needsUpdate=!0,y.attributes.aSize.needsUpdate=!0),A=N,y.setDrawRange(0,N),x.visible=M||N>0,M=!1},stats:()=>({streaks:+p.value.toFixed(2),kick:A}),dispose(){e.overlay.remove(h),e.overlay.remove(x),l.dispose(),y.dispose()}}}var Ar=`/flight/eagle.glb`,jr=`
varying vec3 vRel;
varying vec3 vN;
varying vec2 vUv;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vRel = w.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,Mr=`
${Z}
${Nt}
${cr}
${Pt}
uniform sampler2D map;
uniform float uAlpha;
varying vec3 vRel;
varying vec3 vN;
varying vec2 vUv;
void main() {
#ifdef TIER_SOFT
  // the software tier's bird: one chestnut, two terms of light, no texture, no rim, no fade
  vec3 n = normalize(vN);
  vec3 c = vec3(0.17, 0.095, 0.05) * (uSunCol * abs(dot(n, uSunDir)) + uSkyCol);
#else
  ditherFade(uAlpha);
  vec3 n = normalize(vN);
  vec3 V = normalize(-vRel);
  if (dot(n, V) < 0.0) n = -n; // feathers are seen from both sides
  vec3 c = lit(texture2D(map, vUv).rgb, n, 1.0, 1.0);
  // a warm rim where the sun comes round the edge, and a glint as the bird shrinks into the distance
  float rim = pow(1.0 - max(dot(n, V), 0.0), 3.0) * max(dot(uSunDir, -V) * 0.5 + 0.5, 0.0);
  c += uSunCol * (rim * 0.12 + (1.0 - uAlpha) * 0.6);
#endif
  gl_FragColor = outColour(c);
}`;function Nr(e){let t=new L;t.name=`eagle`,t.rotation.order=`YXZ`,t.visible=!1,e.overlay.add(t);let n={value:1},r=null,i=null,o=1,s=0,c=.4,l=0,u=0,d=0,f=!1,p=0,m=kr(e);return{async warm(){let s;try{s=await e.assets.gltf(Ar)}catch(e){console.warn(`[flight] the eagle could not be loaded; flying without one`,e?.message??e);return}if(!e.alive())return;s.traverse(t=>{if(!t.isMesh)return;let r=t.material.map;t.material.dispose(),t.material=e.material({name:`eagle`,side:2,vertexShader:jr,fragmentShader:Mr,uniforms:{map:{value:r},uAlpha:n}}),t.frustumCulled=!1,d+=(t.geometry.index?t.geometry.index.count:t.geometry.attributes.position.count)/3}),r=ur(s),hr(r,{phase:0,beat:0}),s.updateMatrixWorld(!0);let c=new a().setFromObject(s).getSize(new R);o=Fe.span/Math.max(c.x,1e-6),i=s,i.scale.setScalar(o),t.add(i),t.visible=!0},update(a){if(m.update(a),!i)return;let d=a.me;e.anchor(t,d.pos[0],d.pos[1],d.pos[2]);let h=a.dt,g=Math.max(d.pitch,0)*1.6+Math.max(d.vel[1],0)*4,_=1-Math.min(1,d.speed/.35),v=Math.max(0,-(d.energy??0))*2.5,y=a.calm?.15:Math.min(1,.12+_*.75+g+v)*(1-p);c+=(y-c)*Math.min(1,h*3);let b=h>0?((d.yaw-l+Math.PI*3)%(Math.PI*2)-Math.PI)/h:0;l=d.yaw,u+=(Math.max(-1,Math.min(1,b/.9))-u)*Math.min(1,h*4),e.flags.freeze?s=.9:s+=h*(1.6+c*5.4);let x=a.calm?0:Math.max(d.kick??0,.8*(d.surge??0),.7*Math.max(0,Math.min(1,((d.energy??0)-.3)/.5)));p+=(x-p)*Math.min(1,h*7);let S=Math.max(p,Math.max(0,Math.min(1,(-d.pitch-.45)/.5))),C=hr(r,{phase:s,beat:c,turning:u,bank:-d.bank,dive:S,flare:0});i.position.y=(C?.bob??0)*o,t.rotation.set(d.pitch+(C?.pitch??0),-d.yaw,-d.bank),n.value=a.cam.eagle??1,t.visible=n.value>.01;let w=Math.sin(s)<0;w&&!f&&c>.3&&h>0&&n.value>.5&&e.events.emit(J.beat,{strength:c}),f=w},stats:()=>({triangles:d,loaded:!!i,rush:m.stats()}),dispose(){m.dispose(),e.overlay.remove(t),e.unanchor(t),i?.traverse(e=>{e.isMesh&&(e.geometry.dispose(),e.material.uniforms?.map?.value?.dispose(),e.material.dispose())})}}}var Pr=Math.hypot(re[0],re[1]),Fr=`
const vec2 SUN_H = vec2(${(re[0]/Pr).toFixed(6)}, ${(re[1]/Pr).toFixed(6)}); // the light's fixed bearing (contract SUN_AZ)
uniform vec3 uHazeAway;
uniform vec3 uHazeToward;
uniform vec4 uHaze; // density per km at sea level, 1 / scale height, dissolve from, dissolve to
uniform vec3 uZenith;
uniform vec3 uMid;
uniform vec3 uHorizon;
uniform vec3 uGlow;
uniform vec4 uGlowK; // the sun's glow: wide, tight (the corona), the band along the horizon, the disc
uniform float uHazeSoft; // TIER_SOFT: the density at the camera's own height (sky/index.js, once a frame)
uniform vec4 uSkyK;  // the cloud photo's mip level for this view, how fast cloud sinks into the air, night 0..1, light from below 0..1
// how much a bearing (unit, horizontal) faces the light: 0 away .. 1 toward
float sunSide(vec2 h) {
  float t = 0.5 + 0.5 * dot(h, SUN_H);
  return t * t * (3.0 - 2.0 * t);
}
// 0 in the air, 1 from orbit: the sky above goes dark and the air becomes a thin bright band
float spaceK() { return smoothstep(10.0, 240.0, uCamY); }
vec3 horizonAir(vec2 h) {
  float c = dot(h, SUN_H);
  float s = 0.5 + 0.5 * c;
  s = s * s * (3.0 - 2.0 * s);
  vec3 col = mix(uHazeAway, uHazeToward, s);
  float sd = max(c, 0.0) * sqrt(max(1.0 - uSunDir.y * uSunDir.y, 0.0));
  float sd8 = sd * sd; sd8 *= sd8; sd8 *= sd8;
  // the glow is mixed in, not added: adding orange to blue makes pink
  col = mix(col, mix(uGlow, uHorizon, 0.55) * 1.05, min(uGlowK.x * sd8 + uGlowK.z * s * s * (0.3 + 0.7 * sd8), 0.92));
  return col * (1.0 + 0.45 * spaceK()); // the limb glows
}
// THE SOFTWARE TIER takes the cheap road, compiled in with #ifdef and never branched to (a software
// rasteriser runs both sides of a branch): the two haze colours by bearing with no glow, and the
// density at the camera's own height with no integral up the ray and one fog for all three channels.
vec3 hazeColour(vec3 dir) {
#ifdef TIER_SOFT
  float toward = max(dot(dir.xz, SUN_H), 0.0) * inversesqrt(max(dot(dir.xz, dir.xz), 1e-8));
  return mix(uHazeAway, uHazeToward, toward * toward);
#else
  return horizonAir(dir.xz * inversesqrt(max(dot(dir.xz, dir.xz), 1e-10)));
#endif
}
// optical depth of the air along rel, for the green channel
float hazeDepth(vec3 rel, float d) {
#ifdef TIER_SOFT
  return uHazeSoft * d;
#else
  float y0 = max(uCamY, 0.0) * uHaze.y;
  float y1 = max(uCamY + rel.y, 0.0) * uHaze.y;
  float dy = y1 - y0;
  // the mean density along the ray: both exponentials are at most 1, so nothing overflows from orbit
  float mean = abs(dy) < 1e-3 ? exp(-y0) : (exp(-y0) - exp(-y1)) / dy;
  return uHaze.x * d * mean;
#endif
}
float hazeAmount(vec3 rel) {
  float d = length(rel);
  return max(1.0 - exp(-hazeDepth(rel, d)), smoothstep(uHaze.z, uHaze.w, d));
}
vec3 haze(vec3 col, vec3 rel) {
#ifdef TIER_SOFT
  return mix(col, hazeColour(rel), hazeAmount(rel));
#else
  float d = length(rel);
  // red goes half as fast as green and blue twice as fast: one exponential, squared and squared again
  float r = exp(-0.5 * hazeDepth(rel, d));
  float g = r * r;
  vec3 a = 1.0 - vec3(r, g, g * g);
  a = max(a, vec3(smoothstep(uHaze.z, uHaze.w, d)));
  return mix(col, hazeColour(rel), a);
#endif
}
`,Ir=`
${Z}
attribute vec4 aCol;
attribute vec3 aInfo; // size km, kind, seed
uniform float uLifeK; // the life space's scale (units to its km)
varying vec4 vCol;
varying vec3 vInfo;
varying vec3 vRel;
void main() {
  // positions are in the life's own space (life/index.js): a flat frame standing on a site, scaled with it
  vec4 w = modelMatrix * vec4(position, 1.0);
  vRel = w.xyz;
  vCol = aCol;
  vCol.a *= smoothstep(0.03, 0.12, length(vRel)); // nothing blooms into a blob against the lens
  vInfo = aInfo;
  vec4 clip = projectionMatrix * viewMatrix * w;
  gl_Position = clip;
  // a size in km becomes a size in pixels at this distance (never under 1.5 px: a far spark still shows)
  gl_PointSize = clamp(aInfo.x * uLifeK / (max(clip.w, 1e-4) * uPixel), 1.5, 220.0);
}`,Lr=`
${Z}
${Nt}
${Fr}
${Pt}
varying vec4 vCol;
varying vec3 vInfo;
varying vec3 vRel;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(p, p);
  float a;
  vec3 c = vCol.rgb;
  if (vInfo.y < 0.5) a = 1.0 - smoothstep(0.0, 1.0, r2);                        // soft disc
  else if (vInfo.y < 1.5) {                                                      // a bird: two wings that beat
    float flap = 0.25 + 0.55 * sin(uTime * 9.0 + vInfo.z * 40.0);
    float wing = abs(p.y + 0.15 - abs(p.x) * flap);
    a = (1.0 - smoothstep(0.06, 0.2, wing)) * (1.0 - smoothstep(0.75, 1.0, abs(p.x)));
  } else if (vInfo.y < 2.5) a = pow(max(1.0 - r2, 0.0), 3.0);                    // a spark: a hot core
  else a = (1.0 - smoothstep(0.1, 1.0, r2)) * (0.75 + 0.25 * sin(p.x * 5.0 + vInfo.z * 20.0) * sin(p.y * 4.0)); // smoke
  a *= vCol.a;
  if (a < 0.004) discard;
#ifdef FX_ADD
  gl_FragColor = vec4(outColour(c * a * (1.0 - hazeAmount(vRel))).rgb, 1.0);
#else
  c = lit(c, vec3(0.0, 1.0, 0.0), 1.0, 1.0);
  gl_FragColor = vec4(outColour(haze(c, vRel)).rgb, a);
#endif
}`,Rr=`
uniform float uAngle;
varying vec2 vQ;
varying vec3 vRel;
void main() {
  // a flat fan in the lamp's plane, turned about the tower: x along the beam (0..1), y across (-1..1)
  vQ = position.xy;
  float c = cos(uAngle), s = sin(uAngle);
  vec3 local = vec3(position.x * c - position.y * position.x * 0.09 * s, position.z, position.x * s + position.y * position.x * 0.09 * c);
  vec4 w = modelMatrix * vec4(local, 1.0);
  vRel = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,zr=`
${Z}
${Nt}
${Fr}
${Pt}
uniform vec3 uBeamCol;
uniform float uBeamOn;
varying vec2 vQ;
varying vec3 vRel;
void main() {
  float a = (1.0 - vQ.x) * (1.0 - vQ.x) * (1.0 - smoothstep(0.2, 1.0, abs(vQ.y))) * uBeamOn;
  gl_FragColor = vec4(outColour(uBeamCol * a * (1.0 - 0.6 * hazeAmount(vRel))).rgb, 1.0);
}`;function Br(e,{max:t=1400}={}){let r=[!1,!0].map(r=>{let a=r?t:Math.round(t*.5),o=new Float32Array(a*3),c=new Float32Array(a*4),l=new Float32Array(a*3),u=new j;u.setAttribute(`position`,new n(o,3).setUsage(i)),u.setAttribute(`aCol`,new n(c,4).setUsage(i)),u.setAttribute(`aInfo`,new n(l,3).setUsage(i)),u.setDrawRange(0,0);let d=e.material({name:r?`life-glow`:`life-sprite`,vertexShader:Ir,fragmentShader:Lr,defines:r?{FX_ADD:1}:{},transparent:!0,depthWrite:!1,blending:r?2:1}),f=new s(u,d);return f.frustumCulled=!1,f.renderOrder=r?1202:1201,f.name=d.name,(e.lifeRoot??e.scene).add(f),{n:a,pos:o,col:c,info:l,geo:u,mesh:f,live:[],free:[]}}),a=()=>({x:0,y:0,z:0,vx:0,vy:0,vz:0,size:.01,grow:0,life:1,age:0,r:1,g:1,b:1,a:1,kind:0,gravity:0,drag:0,seed:0,fadeIn:.08,until:null}),o={value:0},c={value:0},l={value:new R(1,.9,.7)},u=new j;u.setAttribute(`position`,new n(new Float32Array([0,-1,0,1,-1,0,1,1,0,0,-1,0,1,1,0,0,1,0]),3));let d=e.material({name:`life-beam`,vertexShader:Rr,fragmentShader:zr,uniforms:{uAngle:o,uBeamOn:c,uBeamCol:l},transparent:!0,depthWrite:!1,blending:2,side:2}),f=new C(u,d);f.frustumCulled=!1,f.renderOrder=1200,f.name=`life-beam`,(e.lifeRoot??e.scene).add(f);let p=0;return{beam:{at(t,n,r,i){e.anchor(f,t,n,r),f.scale.set(i,i,i)},set(e,t,n){o.value=e,c.value=t,n&&l.value.fromArray(n)}},spawn(e,t){let n=r[+!!e];if(n.live.length>=n.n)return null;let i=Object.assign(n.free.pop()??a(),a(),t);return n.live.push(i),i},get count(){return r[0].live.length+r[1].live.length},clear(){for(let e of r)e.free.push(...e.live.splice(0))},update(e){let t=e.dt,n=e.cam.pos;for(let e of r){let{live:r,pos:i,col:a,info:o}=e,s=0;for(let c=0;c<r.length;c++){let l=r[c];if(l.age+=t,l.age>=l.life){let t=l.done;e.free.push(l),t?.(l);continue}if(t>0){let e=Math.max(0,1-l.drag*t);l.vx*=e,l.vy=l.vy*e-l.gravity*t,l.vz*=e,l.x+=l.vx*t,l.y+=l.vy*t,l.z+=l.vz*t,l.until?.(l,t)}let u=l.age/l.life,d=Math.min(1,l.age/Math.max(l.fadeIn,.001))*(1-u*u);i[s*3]=l.x-n[0],i[s*3+1]=l.y-n[1],i[s*3+2]=l.z-n[2],a[s*4]=l.r,a[s*4+1]=l.g,a[s*4+2]=l.b,a[s*4+3]=l.a*d,o[s*3]=l.size+l.grow*l.age,o[s*3+1]=l.kind,o[s*3+2]=l.seed,r[s++]=l}r.length=s,e.geo.setDrawRange(0,s),s&&(e.geo.attributes.position.needsUpdate=!0,e.geo.attributes.aCol.needsUpdate=!0,e.geo.attributes.aInfo.needsUpdate=!0),e.mesh.visible=s>0||p<3}f.visible=c.value>.002||p<3,p++},dispose(){for(let e of r)e.mesh.removeFromParent(),e.geo.dispose();f.removeFromParent(),e.unanchor(f),u.dispose()}}}var Vr=Math.PI*2,Hr=(e,t)=>e+Math.random()*(t-e),Ur=[`#FFD27A`,`#FF7A5C`,`#8FD3FF`,`#C7A6FF`,`#9BFFB0`,`#FFFFFF`].map(Pe),Wr=Pe(`#FF9A3C`);function Gr(e,t){let n=[],r=()=>!!e.defines.TIER_SOFT,i=()=>!!e.defines.TIER_LOW,a=()=>e.time===`night`,o=t=>{let n=e.sites.seat(t);if(!n)return null;let r=e.lifeK?.value??1,i=n.model;return{seat:n,x:(i?.hero?.cx??0)/r,z:(i?.hero?.cz??0)/r,g:0,top:(i?.top??.3)/r,half:[(i?.half?.[0]??.75)/r,(i?.half?.[1]??.5)/r]}},s={beam(e,n){t.beam.at(n.x,n.top-.03,n.z,9);let r=Pe(a()?Se:`#FFE9B0`).map(e=>e*(a()?2.2:.55));return{life:16,step(e,i,a){let o=Math.min(1,a.t/1.2)*Math.min(1,(a.life-a.t)/1.5);t.beam.set(a.t/8*Vr,o,r),Math.random()<e*14&&t.spawn(!0,{x:n.x,y:n.top-.03,z:n.z,size:.07,life:.35,r:r[0],g:r[1],b:r[2],a:o,kind:0})},end:()=>t.beam.set(0,0)}},fireworks(e,n){let a=r()?0:i()?4:8,o=0,s=0;return{life:9,step(e,r,c){if(s>=a||c.t<o)return;o=c.t+Hr(.5,1.1),s++;let l=Ur[Math.random()*Ur.length|0],u=n.x+Hr(-.35,.35),d=n.z+Hr(-.25,.25),f=n.top+Hr(.1,.3),p=i()?40:90;t.spawn(!0,{x:u,y:n.g+.05,z:d,vy:(f-n.g)/.9,size:.02,life:.9,r:1,g:.85,b:.6,a:1.4,kind:2,done(e){for(let n=0;n<p;n++){let n=Math.random()*Vr,r=Math.acos(Hr(-1,1)),i=Hr(.16,.24);t.spawn(!0,{x:e.x,y:e.y,z:e.z,vx:Math.cos(n)*Math.sin(r)*i,vy:Math.cos(r)*i,vz:Math.sin(n)*Math.sin(r)*i,size:.022,life:Hr(1.3,2.1),r:l[0]*3,g:l[1]*3,b:l[2]*3,a:1,kind:2,gravity:.06,drag:1.1,fadeIn:.02})}}})}}},flock(e,n){let a=r()?12:i()?18:36,o=Pe(`#2A2622`);for(let e=0;e<a;e++){let r=Math.random()*Vr,i=Hr(.05,n.half[0]*.8),a=Hr(.5,.9)*(e%2?1:-1),s=Hr(.03,.07),c=Hr(.02,.05);t.spawn(!1,{x:n.x+Math.cos(r)*i,y:n.g+.03+Math.random()*.05,z:n.z+Math.sin(r)*i*.6,size:Hr(.035,.05),life:Hr(9,13),r:o[0],g:o[1],b:o[2],a:.95,kind:1,seed:Math.random(),fadeIn:.4,until(e,t){let r=Math.atan2(e.z-n.z,e.x-n.x)+a*t,i=Math.hypot(e.x-n.x,e.z-n.z)+c*t;e.x=n.x+Math.cos(r)*i,e.z=n.z+Math.sin(r)*i,e.y+=s*t*Math.min(1,e.age/1.5)}})}return{life:13,step(){}}},lightsOn(e,n){let i=r()?0:14,a=Pe(`#FFC873`);for(let e=0;e<i;e++){let r=(e+.5)/i,o=r*Vr;t.spawn(!0,{x:n.x+Math.cos(o)*n.half[0]*1.05,y:n.g+.025,z:n.z+Math.sin(o)*n.half[1]*1.05,size:.045,life:22,r:a[0]*1.6,g:a[1]*1.6,b:a[2]*1.6,a:1,kind:0,fadeIn:1.2+r*1.5})}return{life:22,step(e,t,n){n.lights=Math.min(1,n.t/2.5)*Math.min(1,(n.life-n.t)/3)}}},beaconChain(n,a){let o=e.wall?.beacons??[],s=(typeof o==`function`?o(a.x,a.z,60):o).map(e=>Array.isArray(e)?{x:e[0],y:e[1],z:e[2]}:e).map(e=>({...e,d:Math.hypot(e.x-a.x,e.z-a.z)})).filter(e=>e.d<60).sort((e,t)=>e.d-t.d).slice(0,r()?0:i()?16:40);return{life:20,step(e,n,r){for(let n=0;n<s.length;n++){let i=s[n],a=r.t-n*.35;a<0||r.t>r.life-1||Math.random()<e*9&&t.spawn(!0,{x:i.x+Hr(-.01,.01),y:i.y+.01,z:i.z+Hr(-.01,.01),vy:Hr(.02,.05),size:Hr(.05,.09),life:Hr(.4,.8),r:Wr[0]*3,g:Wr[1]*3,b:Wr[2]*3,a:Math.min(1,a),kind:0})}}}}};return{kinds:Object.keys(s),play(e,t){let r=o(e);if(!r||!s[t])return!1;for(let r=n.length-1;r>=0;r--)n[r].id===e&&n[r].kind===t&&(n[r].end?.(),n.splice(r,1));let i=s[t](e,r);return n.push({kind:t,id:e,t:0,lights:0,...i}),!0},update(e){let t=0;for(let r=n.length-1;r>=0;r--){let i=n[r];i.t+=e.dt,i.t>=i.life?(i.end?.(),n.splice(r,1)):(i.step(e.dt,e,i),t=Math.max(t,i.lights??0))}return t},get active(){return n.map(e=>`${e.kind}:${e.id}`)},clear(){for(let e of n.splice(0))e.end?.()}}}var Kr=Math.PI*2,qr=(e,t)=>e+Math.random()*(t-e),Jr=6,Yr=1.14;function Xr(e){let t=e.lifeRoot=new L;t.matrixAutoUpdate=!1,e.globeRoot.add(t),e.lifeK=e.U.uLifeK??={value:1};let n=null,r=new R,i=new R,a=new R,o=new R(0,1,0),s=s=>{let c=e.sites.seat(s),l=e.sites.dir?.(s);if(!c||!l||s===n)return;n=s;let u=(c.size??1.5)/Yr;e.lifeK.value=u,i.fromArray(l),r.crossVectors(o,i).normalize(),a.crossVectors(r,i),t.matrix.makeBasis(r.clone().multiplyScalar(u),i.clone().multiplyScalar(u),a.clone().multiplyScalar(u)),t.matrix.setPosition(i.multiplyScalar(100+(e.sites.base?.(s)??0))),t.matrixWorldNeedsUpdate=!0},c=Br(e,{max:e.Q.tier===`software`?200:e.Q.tier===`low`?700:1400}),l=Gr(e,c),u=new Map,d=Pe(`#B9B2A8`),f=Pe(`#D9BE8C`),p=Pe(`#F2F0EA`),m=Pe(`#F2FBFA`),h=null,g=0,_=0,v=0,y=[e.events.on(J.moment,({id:e,kind:t})=>{s(e),l.play(e,t)}),e.events.on(ae.townReady,e=>{e?.id&&Array.isArray(e.ships)&&u.set(e.id,e.ships)})],b=t=>{let n=e.sites.seat(t),r=e.sites.byId.get(t);if(!n)return null;s(t);let i=e.lifeK.value,a=[(n.model?.half?.[0]??.75)/i,(n.model?.half?.[1]??.5)/i],o={id:t,seat:n,kind:r?.kind,x:0,z:0,g:0,half:a,gulls:[],chimneys:[],t:0},c=0;for(let e of t)c=(c*31+e.charCodeAt(0))%9973;let l=()=>(c=(c*137+71)%9973,c/9973);if(n.coast===`harbour`||n.coast===`island`||r?.kind===`aquarium`)for(let e=0;e<7;e++)o.gulls.push({a:l()*Kr,r:a[0]*(.7+l()*.9),h:.05+l()*.09,w:(.25+l()*.2)*(e%2?1:-1),seed:l()});let u=Math.min(8,Math.round((n.count??0)/120));for(let e=0;e<u;e++){let e=l()*Kr,t=a[0]*1.6+l()*Math.max(.3,(n.townR??1.2)-a[0]*1.6)*.6;o.chimneys.push({x:Math.cos(e)*t,z:Math.sin(e)*t})}for(let e of o.chimneys)e.y=.03;return o.desert=n.region===`desert`||n.region===`roseDesert`,o};return{update(t){let r=!!e.defines.TIER_SOFT,i=!!e.defines.TIER_LOW,a=t.dt,o=e.time===`night`,s=t.near.site&&t.near.dist<Jr?t.near.site:null;if((h?.id??null)!==s&&(h=s?b(s):null),h&&!r&&a>0){h.t+=a;let e=i?.5:1;for(let t of h.gulls)t.q&&t.q.age<t.q.life-.1||Math.random()>e||(t.q=c.spawn(!1,{x:h.x+Math.cos(t.a)*t.r,y:h.g+t.h,z:h.z+Math.sin(t.a)*t.r,size:.03,life:qr(14,22),r:p[0],g:p[1],b:p[2],a:.95,kind:1,seed:t.seed,fadeIn:1,until(e,n){t.a+=t.w*n,e.x=h?h.x+Math.cos(t.a)*t.r:e.x,e.z=h?h.z+Math.sin(t.a)*t.r:e.z,e.y+=Math.sin(e.age*.7+t.seed*9)*.004*n}}));for(let t of h.chimneys)Math.random()<a*2.2*e&&c.spawn(!1,{x:t.x,y:t.y,z:t.z,vx:.012,vy:qr(.012,.02),vz:.004,size:.018,grow:.012,life:qr(4,7),r:d[0],g:d[1],b:d[2],a:.32,kind:3,seed:Math.random(),drag:.1,fadeIn:.6});for(let t of u.get(h.id)??[])if(Math.random()<a*5*e){let e=t.yaw??0,n=.03;c.spawn(!1,{x:t.x-Math.sin(e)*n+qr(-.004,.004),y:.0015,z:t.z+Math.cos(e)*n+qr(-.004,.004),size:.014,grow:.01,life:qr(2.5,4),r:m[0],g:m[1],b:m[2],a:.5,kind:0,fadeIn:.2})}if(h.desert&&Math.random()<a*.9*e){let e=Math.random()*Kr,t=h.half[0]*qr(1.3,2.6),n=h.x+Math.cos(e)*t,r=h.z+Math.sin(e)*t;c.spawn(!1,{x:n,y:.02,z:r,vx:.03,vy:.004,vz:.01,size:.03,grow:.03,life:qr(3,5),r:f[0],g:f[1],b:f[2],a:.22,kind:3,seed:Math.random(),drag:.3,fadeIn:.8})}}o&&a>0&&(e.sites.seat(`alexandria`)&&(h?.id===`alexandria`||n===`alexandria`&&t.near.dist<20)&&(v-=a,v<=0&&!l.active.includes(`beam:alexandria`)&&(l.play(`alexandria`,`beam`),v=15.5)),h&&h.kind===`park`&&!r&&t.near.dist<5&&(g-=a,g<=0&&(g=qr(18,30),l.play(h.id,`fireworks`))));let y=l.update(t),x=Math.max(y,o?1:e.time===`dusk`?.6:0);_+=(x-_)*(a>0?Math.min(1,a*1.5):1),e.U.uLightsOn.value=_,c.update(t)},setQuality(){},stats:()=>({sprites:c.count,moments:l.active,near:h?.id??null,gulls:h?.gulls.length??0,chimneys:h?.chimneys.length??0,ships:h?u.get(h.id)?.length??0:0,lights:+_.toFixed(2)}),simulate(t,n=1/30){let r=e.frame,i=r.dt;r.dt=n;for(let e=0;e<t;e++)this.update(r);r.dt=i},play(e,t){return s(e),l.play(e,t)},dispose(){for(let e of y)e();l.clear(),c.dispose(),e.globeRoot.remove(t)}}}var Q={WATER:0,ENF:1,EBF:2,DNF:3,DBF:4,MIXED:5,CSHRUB:6,OSHRUB:7,WSAV:8,SAV:9,GRASS:10,WET:11,CROP:12,URBAN:13,MOSAIC:14,SNOW:15,BARREN:16,WATER2:17},Zr=200,Qr=10;async function $r(e){let t=await e.arrayBuffer(),n=new Uint8Array(t,0,2);if(n[0]!==31||n[1]!==139)return new Uint8Array(t);if(typeof DecompressionStream!=`function`)throw Error(`this browser cannot unpack the land cover`);return new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(new DecompressionStream(`gzip`))).arrayBuffer())}function ei(e=`/flight/cover/`,{alive:t=()=>!0}={}){let n=null,r=null,i=new Map,a=0,o=[],s=()=>{for(;a<2&&o.length;){let n=o.shift();a++,fetch(`${e}t_${n}.bin.gz`).then(e=>{if(!e.ok)throw Error(`land cover ${n}: ${e.status}`);return $r(e)}).then(e=>t()&&i.set(n,e)).catch(e=>{console.warn(`[dress] `+(e?.message??e)),i.set(n,`failed`)}).finally(()=>{a--,s()})}},c=(e,t)=>{let n=Math.min(35,Math.max(0,Math.floor((e+180)/Qr))),r=Math.min(17,Math.max(0,Math.floor((t+90)/Qr)));return[n,r,`${n}_${r}`]};return{warm(){return r??=fetch(`${e}index.json`).then(e=>e.json()).then(e=>{n=new Set(e.tiles.map(([e,t])=>`${e}_${t}`))}).catch(e=>{console.warn(`[dress] no land cover index`,e?.message??e),n=new Set}),r},get ready(){return!!n},want(e,t){if(!n)return!1;let[,,r]=c(((e+180)%360+360)%360-180,t);if(!n.has(r))return!0;let a=i.get(r);return a===void 0?(i.set(r,`loading`),o.push(r),s(),!1):a!==`loading`},at(e,t,n){e=((e+180)%360+360)%360-180;let[r,a,o]=c(e,t),s=i.get(o);if(!s||typeof s==`string`)return n.cls=255,n.pop=0,n;let l=Math.min(199,Math.floor((e-r*Qr+180)*(Zr/Qr))),u=Math.min(199,Math.floor(((a+1)*Qr-90-t)*(Zr/Qr)));return n.cls=s[u*Zr+l],n.pop=s[4e4+u*Zr+l],n},stats:()=>({tiles:[...i.values()].filter(e=>typeof e!=`string`).length,loading:a}),dispose(){i.clear(),o.length=0}}}function ti(){let e=[],t=[],n=[],r=[],i={tri(i,a,o,s,c=0,l=null,u=null,d=null){let f=[a[0]-i[0],a[1]-i[1],a[2]-i[2]],p=[o[0]-i[0],o[1]-i[1],o[2]-i[2]],m=[f[1]*p[2]-f[2]*p[1],f[2]*p[0]-f[0]*p[2],f[0]*p[1]-f[1]*p[0]],h=Math.hypot(...m)||1,g=[m[0]/h,m[1]/h,m[2]/h];for(let[f,p]of[[i,l],[a,u],[o,d]])e.push(...f),t.push(...p??g),n.push(...s),r.push(c)},quad(e,t,n,r,a,o=0){i.tri(e,t,n,a,o),i.tri(e,n,r,a,o)},cone(e,t,n,r,a,o,s=0,{cap:c=!1,rot:l=0,shade:u=1}={}){let d=(n-r)/(t-e),f=1/Math.hypot(1,d);for(let p=0;p<a;p++){let m=l+p/a*Math.PI*2,h=l+(p+1)/a*Math.PI*2,g=(e,t,n)=>[Math.cos(e)*t,n,Math.sin(e)*t],_=e=>[Math.cos(e)*f,d*f,Math.sin(e)*f],v=o.map(e=>e*u);r>1e-5?(i.tri(g(m,n,e),g(h,r,t),g(h,n,e),o,s,_(m),_(h),_(h)),i.tri(g(m,n,e),g(m,r,t),g(h,r,t),o,s,_(m),_(m),_(h))):i.tri(g(m,n,e),[0,t,0],g(h,n,e),o,s,_(m),[0,1,0],_(h)),c&&i.tri(g(m,n,e),g(h,n,e),[0,e,0],v,s,[0,-1,0],[0,-1,0],[0,-1,0])}},blob(e,t,n,r,a,o,s,c=1,l=1,u=0){let d=new p(1,u),f=d.attributes.position,m=[];for(let e=0;e<f.count;e++)m.push(e);let h=(e,t,n)=>1+.18*Math.sin(e*5.1+l*3.7)*Math.cos(n*4.3+l)+.1*Math.sin(t*6+l*1.3);for(let l=0;l<f.count;l+=3){let u=[0,1,2].map(i=>{let s=f.getX(l+i),c=f.getY(l+i),u=f.getZ(l+i),d=h(s,c,u);return{at:[e+s*r*d,t+c*a*d,n+u*o*d],n:[s,c*.8+.25,u]}}),d=e=>s.map(t=>t*(.72+.28*Math.min(1,Math.max(0,e*.5+.6)))),p=(u[0].n[1]+u[1].n[1]+u[2].n[1])/3;i.tri(u[0].at,u[1].at,u[2].at,d(p),c,ni(u[0].n),ni(u[1].n),ni(u[2].n))}d.dispose()},disc(e,t,n,r=.004,a=1,o=1){for(let s=0;s<t;s++){let c=s/t*Math.PI*2,l=(s+1)/t*Math.PI*2;i.tri([0,r,0],[Math.cos(l)*e*a,r,Math.sin(l)*e*o],[Math.cos(c)*e*a,r,Math.sin(c)*e*o],n,0,[0,1,0],[0,1,0],[0,1,0])}},geometry(){let i=new j;return i.setAttribute(`position`,new u(e,3)),i.setAttribute(`normal`,new u(t,3)),i.setAttribute(`color`,new u(n,3)),i.setAttribute(`aTint`,new u(r,1)),i}};return i}var ni=e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]},ri=[.09,.055,.03],ii=[.018,.03,.012],ai=[1,1,1];function oi(){let e=ti();return e.disc(.32,7,ii),e.cone(0,.22,.05,.04,4,ri),e.cone(.14,.72,.3,0,6,ai,1,{cap:!0,shade:.5}),e.cone(.42,1,.21,0,6,[1.08,1.08,1.08],1,{rot:.5}),e.geometry()}function si(){let e=ti();return e.disc(.42,8,ii),e.cone(0,.4,.06,.045,4,ri),e.blob(0,.64,0,.4,.36,.38,ai,1,1),e.geometry()}function ci(){let e=ti();e.disc(.26,6,ii);let t=.12;for(let n=0;n<3;n++){let r=n/3*.9,i=(n+1)/3*.9,a=t*(r/.9)**2,o=t*(i/.9)**2,s=.04-n*.006,c=.04-(n+1)*.006;for(let t=0;t<4;t++){let n=t/4*Math.PI*2,l=(t+1)/4*Math.PI*2,u=(e,t,n,r)=>[r+Math.cos(e)*t,n,Math.sin(e)*t];e.quad(u(n,s,r,a),u(n,c,i,o),u(l,c,i,o),u(l,s,r,a),[.16,.11,.06])}}let n=[t,.9,0];for(let t=0;t<7;t++){let r=t/7*Math.PI*2+.3,i=[Math.cos(r),0,Math.sin(r)],a=[-i[2],0,i[0]],o=[n[0]+i[0]*.24,n[1]+.06,n[2]+i[2]*.24],s=[n[0]+i[0]*.46,n[1]-.16,n[2]+i[2]*.46],c=.08,l=[o[0]+a[0]*c,o[1],o[2]+a[2]*c],u=[o[0]-a[0]*c,o[1],o[2]-a[2]*c],d=[0,1,0];e.tri(n,u,l,ai,1,d,d,d),e.tri(l,u,s,[.85,.85,.85],1,d,d,d)}return e.geometry()}function li(){let e=ti();return e.disc(.5,7,ii,.004,1,.9),e.blob(0,.28,0,.45,.3,.42,ai,1,3),e.geometry()}function ui(){let e=ti();for(let t=0;t<6;t++){let n=t/6*Math.PI+t%2*.4,r=.12+.12*(t*7%3)*.5,i=Math.cos(n*2.3)*.12,a=Math.sin(n*2.3)*.12,o=[Math.cos(n)*.05,0,Math.sin(n)*.05],s=[i+Math.cos(n+1)*r*.5,.75+t%3*.25*.5,a+Math.sin(n+1)*r*.5],c=[0,.4,1];e.tri([i-o[0],0,a-o[2]],[i+o[0],0,a+o[2]],s,ai,1,c,c,c),e.tri([i+o[0],0,a+o[2]],[i-o[0],0,a-o[2]],s,ai,1,c,c,c)}return e.geometry()}function di(){let e=ti(),t=new p(1,0),n=t.attributes.position,r=e=>{let t=n.getX(e),r=n.getY(e),i=n.getZ(e),a=1+.25*Math.sin(t*7+i*3)+.15*Math.cos(r*5-t*2);return[t*.5*a,Math.max(-.1,r*.5*a*.8+.3),i*.5*a]};for(let t=0;t<n.count;t+=3)e.tri(r(t),r(t+1),r(t+2),ai,1);return t.dispose(),e.geometry()}function fi(){let e=ti(),t=.5,n=.34,r=.5,i=.92,a=[.62,.55,.44],o=[.5,.44,.35];e.quad([-.5,0,n],[t,0,n],[t,r,n],[-.5,r,n],a),e.quad([t,0,-.34],[-.5,0,-.34],[-.5,r,-.34],[t,r,-.34],a),e.quad([t,0,n],[t,0,-.34],[t,r,-.34],[t,r,n],o),e.quad([-.5,0,-.34],[-.5,0,n],[-.5,r,n],[-.5,r,-.34],o),e.tri([t,r,n],[t,r,-.34],[t,i,0],o),e.tri([-.5,r,-.34],[-.5,r,n],[-.5,i,0],o);let s=.06;return e.quad([-.56,r-s*.9,.4],[.56,r-s*.9,.4],[.56,i,0],[-.56,i,0],ai,1),e.quad([.56,r-s*.9,-.4],[-.56,r-s*.9,-.4],[-.56,i,0],[.56,i,0],[.8,.8,.8],1),e.geometry()}function pi(){let e=ti(),t=.26,n=1.3,r=[.6,.53,.42];return e.quad([-.26,0,t],[t,0,t],[t,n,t],[-.26,n,t],r),e.quad([t,0,-.26],[-.26,0,-.26],[-.26,n,-.26],[t,n,-.26],r),e.quad([t,0,t],[t,0,-.26],[t,n,-.26],[t,n,t],[.48,.42,.34]),e.quad([-.26,0,-.26],[-.26,0,t],[-.26,n,t],[-.26,n,-.26],[.48,.42,.34]),e.cone(n,1.9,t*1.45,0,4,ai,1,{rot:Math.PI/4}),e.geometry()}function mi(){let e=new ee(1,1,1,1);e.rotateX(-Math.PI/2);let t=e.attributes.position.count;return e.setAttribute(`color`,new u(Array(t*3).fill(1),3)),e.setAttribute(`aTint`,new u(Array(t).fill(1),1)),e.toNonIndexed()}var hi=[`conifer`,`broadleaf`,`palm`,`bush`,`reeds`,`rock`,`house`,`tower`,`field`],gi={conifer:oi,broadleaf:si,palm:ci,bush:li,reeds:ui,rock:di,house:fi,tower:pi,field:mi},_i=`
uniform vec3 uAnchor;  // the anchor, globe space
uniform vec3 uCamG;    // the camera, globe space
uniform vec4 uDens;    // full density out to x units (times z, the budget's share), all gone by y, the height's fade w
uniform vec4 uBand[3]; // each level's band: near, far, size k, how wide its fade in is
// the globe's own atlas (globe/atlas.js): its green is fresh water (rivers, lakes; banks from about 0.06, the
// water itself over 0.4). Read from the finest map that covers a place, so nothing stands in a drawn river.
uniform sampler2D uAtlasG, uAtlas0, uAtlas1, uAtlas2;
uniform vec3 uAtlasMul;
uniform vec4 uAtlasR0, uAtlasR1, uAtlasR2;
float atlasWater(sampler2D t, vec4 r, float lon, float lat, float g) {
  vec2 q = vec2(mod(lon - r.x, 2.0 * PI), lat - r.y) * r.zw;
  return r.z > 0.0 && q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0 ? textureLod(t, q, 0.0).g : g;
}
float onWater(vec3 G) {
  float lon = atan(G.x, G.z), lat = asin(clamp(G.y / length(G), -1.0, 1.0));
  float g = textureLod(uAtlasG, vec2(lon / (2.0 * PI) + 0.5, lat / PI + 0.5), 0.0).g * uAtlasMul.g;
#ifndef TIER_SOFT
  g = atlasWater(uAtlas2, uAtlasR2, lon, lat, g);
  g = atlasWater(uAtlas1, uAtlasR1, lon, lat, g);
  g = atlasWater(uAtlas0, uAtlasR0, lon, lat, g);
#endif
  return g;
}
`,vi=`
${Z}
${_i}
attribute vec3 aOff;   // globe space, from the anchor
attribute vec4 aShape; // yaw, scale x, y, z
attribute vec4 aCol;   // the instance's tint, rank
attribute vec3 aNrm;   // the instance's up (the ground's normal for a field; straight up for the rest)
attribute float aIdx;  // the instance's pixel in the snap sheet (dressing/snap.js)
uniform sampler2D tSnap; // how far each instance moves to stand on the ground as drawn
uniform float uSnap;     // 1 once the sheet is there
uniform float uR;
attribute vec3 color;
attribute float aTint;
varying vec3 vN;
varying vec3 vG;
varying vec3 vCol;
varying vec2 vUv;
varying float vY;
varying float vTint;
void main() {
  vTint = aTint;
  vec3 up = normalize(aNrm);
  vec3 east = normalize(cross(abs(up.y) > 0.995 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0), up));
  vec3 north = cross(up, east);
  float c = cos(aShape.x), s = sin(aShape.x);
  // local x turned by the yaw from east toward north; local z is then south of it, so the frame is
  // right-handed as the meshes are built (a mirror would turn every triangle's face away)
  vec3 ax = east * c + north * s;
  vec3 az = east * s - north * c;
  vec3 G = uAnchor + aOff;
  // onto the very triangle the globe drew here (worked out this frame by dressing/snap.js)
  vec3 lift = vec3(0.0);
  if (uSnap > 0.5) {
    float dh = texelFetch(tSnap, ivec2(int(mod(aIdx, 512.0)), int(aIdx / 512.0)), 0).r;
    lift = normalize(G) * dh;
    G += lift;
  }
  float d = length(uCamG - G);
  // the density wanted out here: full near, falling off with distance, nothing past the far edge
  // the level rides on the length of aNrm (1, 2, 3)
  float lv = floor(length(aNrm) + 0.5);
  vec4 band = lv < 1.5 ? uBand[0] : lv < 2.5 ? uBand[1] : uBand[2];
  float inBand = (band.w > 0.0 ? smoothstep(band.x, band.x + band.w, d) : 1.0) * (1.0 - smoothstep(band.y - 0.8, band.y, d));
  float keep = uDens.w * min(1.0, uDens.x * uDens.z * band.z / max(d, 1e-3)) * inBand;
  float grow = smoothstep(aCol.w, aCol.w + 0.06, keep);
  // nothing stands in a drawn river or lake (reeds on its banks do)
  grow *= 1.0 - smoothstep(0.3, 0.42, onWater(G));
  vec3 p = position * aShape.yzw * grow;
  vec3 local = ax * p.x + up * p.y + az * p.z;
  vN = ax * normal.x + up * normal.y + az * normal.z;
  vG = G + local;
  vCol = mix(color, color * aCol.rgb, aTint);
  vUv = position.xz + 0.5;
  vY = position.y;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(aOff + lift + local, 1.0);
}
`,yi=`
${Z}
${Pt}
uniform sampler2D uWash;
uniform vec3 uSunG, uSunTint;
uniform float uR, uDayK;
${_i}
${kn}
varying vec3 vN;
varying vec3 vG;
varying vec3 vCol;
varying vec2 vUv;
varying float vY;
varying float vTint;
vec3 finishLit(vec3 albedo, vec3 n) {
  vec3 dG = normalize(vG);
  float day = smoothstep(-0.12, 0.18, dot(dG, uSunG)) * uDayK;
  vec3 c = landLit(albedo, n, dG, day, 1.0);
  return airOver(c, vG, dG, day);
}
`,bi=`
${yi}
void main() {
  vec3 n = normalize(vN);
  // what stands close to the ground sits in its own shade
  vec3 col = vCol * mix(0.62, 1.0, smoothstep(0.0, 0.35, vY));
  vec3 c = finishLit(col, n);
  // at night the houses' windows are lit: on a wall (pale, untinted) between sill and eaves, a few panes
  vec3 dG = normalize(vG);
  float night = 1.0 - smoothstep(-0.12, 0.18, dot(dG, uSunG)) * uDayK;
  if (night > 0.01 && vTint < 0.5 && luma(vCol) > 0.3 && vY > 0.14 && vY < 0.42) {
    float u = fract((vUv.x + vUv.y) * 4.0);
    float pane = step(0.35, u) * step(u, 0.65) * step(0.4, fract(vY * 3.5));
    float on = step(0.45, fract(sin(dot(floor(vG * 400.0), vec3(12.9898, 78.233, 37.719))) * 43758.5453));
    c += vec3(1.0, 0.62, 0.28) * 0.9 * night * pane * on;
  }
  gl_FragColor = outColour(c);
}
`,xi=`
${yi}
void main() {
  // a field stops at the riverbank: the globe's own river shows through
  if (onWater(vG) > 0.12) discard;
  vec3 n = normalize(vN);
  vec3 col = vCol;
  // furrows along the field, gone where they would be finer than a pixel
  float f = vUv.y * 22.0;
  float fw = fwidth(f);
  float furrow = 0.5 + 0.5 * cos(f * 6.2832);
  col *= 1.0 - 0.16 * furrow * (1.0 - smoothstep(0.25, 0.6, fw));
  // a hedge round it: a dark green rim, a lighter verge inside it
  vec2 e = min(vUv, 1.0 - vUv);
  float rim = min(e.x, e.y);
  float aa = fwidth(rim);
  float hedge = 1.0 - smoothstep(0.035 - aa, 0.035 + aa, rim);
  // far off, where the hedge is thinner than a pixel, it fades to a faint line rather than swallowing the field
  hedge *= mix(0.35, 0.9, saturate(0.035 / max(aa * 2.0, 1e-5)));
  col = mix(col, vec3(0.03, 0.075, 0.02), hedge);
  gl_FragColor = outColour(finishLit(col, n));
}
`,Si=`
void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`,Ci=`
${Z}
${jn}
${An}
uniform sampler2D uHeight;
uniform sampler2D tLL;          // the instances: lon, lat (radians), the height they were placed at (units)
uniform vec4 uPads[16];
uniform float uPadH[16];
uniform float uPadSink[16];
uniform vec2 uPadHalf[16];
uniform float uR, uExag;
uniform vec3 uCamG;
uniform vec4 uGrid[3];          // each level's lon0, lat0, cell, cells a side
uniform vec3 uGridLod;
uniform float uCount;
const float LAT_MAX = 1.5533;
float heightAt(float lon, float lat, float lod, float cell) {
  lat = clamp(lat, -LAT_MAX, LAT_MAX);
  float cl = cos(lat);
  vec3 d = vec3(cl * sin(lon), sin(lat), cl * cos(lon));
  float m = metres(textureLod(uHeight, vec2(lon / (2.0 * PI) + 0.5, lat / PI + 0.5), lod).r);
  float h = max(m, 0.0) * uExag * (1.0 + 1.6 * smoothstep(14.0, 80.0, length(uCamG) - uR));
  float rdg = 0.0;
#ifndef TIER_LOW
  rdg = ridges(d * uR, m, vec2(lon / (2.0 * PI) + 0.5, lat / PI + 0.5)) * (1.0 - smoothstep(0.002, 0.005, cell));
#endif
  // (as place() in globe/shader.glsl.js: the ridges keep off a pad)
  float pad = 0.0, padH = 0.0, hold = 1.0;
  for (int i = 0; i < 16; i++) {
    vec4 p = uPads[i];
    float pd = length(d - p.xyz);
    float w = p.w < 0.0 ? 0.0 : 1.0 - smoothstep(p.w, p.w * 2.4, pd);
    if (p.w > 0.0) hold *= smoothstep(p.w * ${Sn[0].toFixed(1)}, p.w * ${Sn[1].toFixed(1)}, pd);
    if (w > pad) {
      pad = w;
      padH = uPadH[i];
      if (uPadSink[i] > 0.0) {
        // (sunk inside the plate's lasting core, back to the pad's level through its dissolving ring: the
        // plate's own rounded square, as globe/sites.js measures it, not a circle)
        vec3 pe = normalize(cross(vec3(0.0, 1.0, 0.0), p.xyz));
        vec2 q = min(abs(vec2(dot(d - p.xyz, pe), dot(d - p.xyz, cross(pe, p.xyz)))) / uPadHalf[i], 4.0);
        padH -= uPadSink[i] * smoothstep(0.12, 0.42, 1.0 - pow(pow(q.x, 2.15) + pow(q.y, 2.15), 1.0 / 2.15));
      }
    }
  }
  pad *= smoothstep(0.0, 25.0, m); // (a pad levels land only)
  return mix(h + rdg * hold, padH, pad);
}
// where (lon, lat) falls on a level's grid: cell coordinates, and whether it is inside the level clear of
// its rim (the rim, one parent cell deep, is blended onto the parent's surface)
vec2 onGrid(vec4 g, float lon, float lat) {
  return vec2(mod(lon - g.x, 2.0 * PI), lat - g.y) / g.z;
}
void main() {
  float idx = floor(gl_FragCoord.y) * 512.0 + floor(gl_FragCoord.x);
  if (idx >= uCount) { gl_FragColor = vec4(0.0); return; }
  vec3 ll = texelFetch(tLL, ivec2(gl_FragCoord.xy), 0).xyz;
  float lon = ll.x, lat = ll.y;
  // the finest level that covers the place, clear of its rim
  int k = 0;
  for (int i = 2; i >= 1; i--) {
    vec4 g = uGrid[i];
    if (g.z <= 0.0) continue;
    vec2 q = onGrid(g, lon, lat);
    if (q.x > 4.0 && q.y > 4.0 && q.x < g.w - 4.0 && q.y < g.w - 4.0) { k = i; break; }
  }
  vec4 g = k == 2 ? uGrid[2] : k == 1 ? uGrid[1] : uGrid[0];
  float lod = k == 2 ? uGridLod.z : k == 1 ? uGridLod.y : uGridLod.x;
  vec2 q = onGrid(g, lon, lat);
  vec2 c = floor(q), f = q - c;
  float a0 = g.x + c.x * g.z, b0 = g.y + c.y * g.z;
  float hA = heightAt(a0, b0, lod, g.z);
  float hC = heightAt(a0 + g.z, b0 + g.z, lod, g.z);
  float h;
  // the grid's two triangles per cell: (i, j) (i+1, j) (i+1, j+1) and (i, j) (i+1, j+1) (i, j+1)
  if (f.x >= f.y) {
    float hB = heightAt(a0 + g.z, b0, lod, g.z);
    h = hA + f.x * (hB - hA) + f.y * (hC - hB);
  } else {
    float hD = heightAt(a0, b0 + g.z, lod, g.z);
    h = hA + f.y * (hD - hA) + f.x * (hC - hD);
  }
  // (out: how far to move the instance along its own axis, from where it was placed to the drawn ground)
  gl_FragColor = vec4(max(h, 0.0) - ll.z, 1.0, 0.0, 1.0);
}
`;function wi(e,r){let i=e.globe??{},a=e.renderer.getContext(),s=!!(a.getExtension(`EXT_color_buffer_float`)||a.getExtension(`EXT_color_buffer_half_float`))&&!!i.uGrid,c={rows:0,count:0,ll:null,tLL:null,rt:null},l={value:0},u={value:null},d=s?e.material({name:`dressingSnap`,vertexShader:Si,fragmentShader:Ci,uniforms:{tLL:u,uCount:l,uHeight:i.uHeight,uPads:i.uPads,uPadH:i.uPadH,uPadSink:i.uPadSink,uPadHalf:i.uPadHalf,uR:i.uR,uExag:i.uExag,uCamG:i.uCamG,uGrid:i.uGrid,uGridLod:i.uGridLod,uNoise:i.uNoise,uValley:i.uValley},depthTest:!1,depthWrite:!1}):null,f=new E,p=new o;if(s){let e=new j;e.setAttribute(`position`,new n(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));let t=new C(e,d);t.frustumCulled=!1,f.add(t)}return r.tSnap.value=null,{ok:s,upload(e,n){if(!s)return;let i=Math.max(1,Math.ceil(n/512));i>c.rows&&(c.rows=Math.ceil(i*1.25),c.ll=new Float32Array(512*c.rows*4),c.tLL?.dispose(),c.tLL=new D(c.ll,512,c.rows,t,h),c.tLL.minFilter=c.tLL.magFilter=x,c.rt?.dispose(),c.rt=new T(512,c.rows,{type:b,format:t,depthBuffer:!1,minFilter:x,magFilter:x,generateMipmaps:!1}));for(let t=0;t<n;t++)c.ll[t*4]=e[t*3],c.ll[t*4+1]=e[t*3+1],c.ll[t*4+2]=e[t*3+2];c.tLL.needsUpdate=!0,u.value=c.tLL,l.value=n,c.count=n,r.tSnap.value=c.rt.texture,r.uSnap.value=1},run(){if(!s||!c.count||!i.uHeight?.value)return;let t=e.renderer,n=t.getRenderTarget();t.setRenderTarget(c.rt),t.render(f,p),t.setRenderTarget(n)},read(){if(!s||!c.count)return null;let t=new Uint16Array(512*c.rows*4);e.renderer.readRenderTargetPixels(c.rt,0,0,512,c.rows,t);let n=0,r=0,i=0;for(let e=0;e<c.count;e++){let a=P.fromHalfFloat(t[e*4]);n=Math.max(n,a),r=Math.min(r,a),i+=Math.abs(a)}return{n:c.count,meanAbs:+(i/c.count).toFixed(4),up:+n.toFixed(4),down:+r.toFixed(4)}},warm(){if(s)try{e.renderer.compile(f,p)}catch(e){console.warn(`[dress] the snap pass did not compile`,e)}},dispose(){c.tLL?.dispose(),c.rt?.dispose(),f.clear()}}}var Ti=Math.PI/180,Ei=[{tile:.5,k:1,near:0,far:3.4},{tile:1,k:2.4,near:2.6,far:8.5},{tile:2,k:5.5,near:7.7,far:16}],Di=.8,Oi={ultra:9e4,high:6e4,medium:13e3,low:7e3,software:0},ki={ultra:24e5,high:15e5,medium:28e4,low:16e4,software:0},Ai={ultra:1,high:1,medium:.6,low:.4,software:.3},ji=[8,13],Mi={ultra:1,high:1,medium:.62,low:.62,software:0},Ni={medium:.45,low:.35},Pi=.024,Fi=.05,Ii={conifer:[.024,.05,.024],broadleaf:[.03,.042,.03],palm:[.03,.042,.03],bush:[.016,.014,.016],reeds:[.012,.012,.012],rock:[.022,.016,.022],house:[.016,.014,.016],tower:[.016,.017,.016],field:[Fi,1,Fi]},$={fir:[[.024,.075,.036],[.03,.09,.045],[.02,.06,.035]],broad:[[.07,.19,.035],[.1,.23,.04],[.055,.15,.03],[.13,.25,.05]],autumn:[[.42,.24,.04],[.36,.12,.03],[.45,.33,.06]],tropic:[[.04,.2,.03],[.06,.26,.035],[.03,.15,.025],[.09,.27,.04],[.025,.12,.03]],palm:[[.09,.27,.05],[.12,.3,.06]],scrub:[[.14,.15,.05],[.1,.13,.045],[.2,.17,.07]],reeds:[[.24,.26,.08],[.18,.22,.06]],rock:[[.22,.2,.18],[.28,.25,.21],[.17,.16,.15]],roofs:{terracotta:[[.5,.13,.05],[.58,.2,.07],[.42,.11,.05]],slate:[[.08,.09,.11],[.13,.12,.13],[.36,.1,.05]],thatch:[[.34,.24,.11],[.27,.19,.09]],tin:[[.3,.32,.34],[.42,.14,.07],[.12,.2,.3]]},fields:[[.46,.34,.1],[.5,.38,.12],[.42,.3,.09],[.13,.28,.05],[.18,.33,.07],[.24,.36,.08],[.22,.13,.06],[.3,.22,.09],[.5,.45,.07]]},Li=(e,t,n=0)=>{let r=Math.imul(e|0,668265261)^Math.imul(t|0,374761393)^Math.imul(n|0,2654435761);return r=Math.imul(r^r>>>15,2246822507),r=Math.imul(r^r>>>13,3266489909),((r^r>>>16)>>>0)/4294967296},Ri=e=>{let t=e>>>0||1;return()=>(t^=t<<13,t^=t>>>17,t^=t<<5,(t>>>0)/4294967296)},zi=(e,t)=>e[Math.min(e.length-1,Math.floor(t*e.length))],Bi=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},Vi=(e,t,n=0)=>{let r=Math.floor(e),i=Math.floor(t),a=e-r,o=t-i;a=a*a*(3-2*a),o=o*o*(3-2*o);let s=Li(r,i,n),c=Li(r+1,i,n),l=Li(r,i+1,n),u=Li(r+1,i+1,n);return(s*(1-a)+c*a)*(1-o)+(l*(1-a)+u*a)*o};function Hi(e,t){return Math.abs(t)<20?e>-30&&e<60?$.roofs.thatch:$.roofs.tin:e>-15&&e<45&&t>28&&t<46?$.roofs.terracotta:e>-15&&e<60&&t>=46?$.roofs.slate:e>60&&e<150&&t>0?$.roofs.slate.concat([[.1,.16,.2]]):e<-30?$.roofs.tin.concat($.roofs.slate.slice(0,1)):$.roofs.terracotta}function Ui(e){let t=e.Q?.tier===`software`||e.flags.dress===`0`||typeof location<`u`&&new URLSearchParams(location.search).get(`dress`)===`0`,n=ei(`/flight/cover/`,{alive:e.alive}),r=e.globe??{},a={value:new R},o={value:new k(2,8,1,1)},s={value:Ei.map(()=>new k)},c={uAnchor:a,uDens:o,uBand:s,uCamG:r.uCamG,uSunG:r.uSunG,uSunTint:r.uSunTint,uR:r.uR,uDayK:r.uDayK,uWash:r.uWash,uNoise:r.uNoise,uValley:r.uValley,uWoods:r.uWoods,tSnap:{value:null},uSnap:{value:0},uAtlasG:r.uAtlasG,uAtlasMul:r.uAtlasMul,uAtlas0:r.uAtlas0,uAtlas1:r.uAtlas1,uAtlas2:r.uAtlas2,uAtlasR0:r.uAtlasR0,uAtlasR1:r.uAtlasR1,uAtlasR2:r.uAtlasR2};r.uWoods??={value:null};let l=e.material({name:`dressing`,vertexShader:vi,fragmentShader:bi,uniforms:c}),u=e.material({name:`dressingFields`,vertexShader:vi,fragmentShader:xi,uniforms:c,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),d=new L;d.matrixAutoUpdate=!1,e.globeRoot.add(d);let f={};for(let e of hi){let t=gi[e](),n=new S;for(let[e,r]of Object.entries(t.attributes))n.setAttribute(e,r);n.instanceCount=0;let r=new C(n,e===`field`?u:l);r.frustumCulled=!1,r.matrixAutoUpdate=!1,r.renderOrder=+(e===`field`),r.visible=!1,d.add(r),f[e]={mesh:r,geo:n,base:t,cap:0,tris:t.attributes.position.count/3}}let p=(e,t)=>{if(t<=e.cap)return;let n=Math.ceil(t*1.3),r=new S;for(let[t,n]of Object.entries(e.base.attributes))r.setAttribute(t,n);let a=e=>{let t=new O(new Float32Array(n*e),e);return t.setUsage(i),t};r.setAttribute(`aOff`,a(3)),r.setAttribute(`aShape`,a(4)),r.setAttribute(`aCol`,a(4)),r.setAttribute(`aNrm`,a(3)),r.setAttribute(`aIdx`,a(1)),r.instanceCount=0,e.geo.dispose(),e.geo=r,e.mesh.geometry=r,e.cap=n},m=new Map,h={cls:0,pop:0},_=()=>e.earth,v=(t,n,r)=>{let i=[],a=e.sites;if(!a)return i;let o=Y(t,n);for(let e of a.list){let t=a.dir(e.id);if(!t)continue;let n=Math.hypot(t[0]-o[0],t[1]-o[1],t[2]-o[2])*100,s=(a.seat(e.id)?.size??1.5)*.85;n<r+s*3&&i.push([t,s])}return i},y=(e,t)=>{for(let[n,r]of e)if(Math.hypot(n[0]-t[0],n[1]-t[1],n[2]-t[2])*100<r)return!1;return!0},b=(e,t)=>{let n=1;for(let[r,i]of e){let e=Math.hypot(r[0]-t[0],r[1]-t[1],r[2]-t[2])*100;n=Math.min(n,Bi(i,i*3,e))}return n},x=(e,t)=>{let n=0;for(let[r,i]of e){let e=Math.hypot(r[0]-t[0],r[1]-t[1],r[2]-t[2])*100;n=Math.max(n,Bi(i*.95,i*1.15,e)*(1-Bi(i*1.6,i*2.4,e)))}return n},w=(e,t)=>_()?.metresAt?.(e,t)??0,T={w:0,h:0,d:null},E=e=>{let t=e/255;return t<=.04045?t/12.92:((t+.055)/1.055)**2.4},D=(e,t)=>{if(!T.d)return 0;let n=Math.floor((e/360+.5)%1*T.w),r=(Math.min(T.h-1,Math.max(0,Math.floor((.5-t/180)*T.h)))*T.w+(n+T.w)%T.w)*4,i=E(T.d[r]),a=E(T.d[r+1]),o=E(T.d[r+2]),s=.2126*i+.7152*a+.0722*o,c=Bi(.015,.11,(i-a)/(i+a+o+.001))*Bi(.05,.22,s);return c*Math.sqrt(c)},A=new Map,j=(e,t)=>{let n=Math.round(e*2),r=Math.round(t*2),i=n*1e3+r,a=A.get(i);if(a===void 0){let e=0;for(let t=-2;t<=2;t++)for(let i=-2;i<=2;i++)e+=w(n/2+t*.7,r/2+i*.7);a=Math.max(e/25-1400,0),_()?.ready&&A.set(i,a)}return a},M=(e,t)=>3500-2200*Math.abs(t)*Ti-1500*D(e,t)+j(e,t)*.8,ee=(e,t,n)=>n+Math.max(_().heightAt(e,t)-H(n),0)*1500,N=()=>0;function*P(t){let r=Ei[t.level],i=r.tile,a=r.k,o=a**.85,s=t.j*i-90,c=t.i*i-180,l=Math.cos((s+i/2)*Ti),u={};for(let e of hi)u[e]=[];let d=v(c+i/2,s+i/2,i*1.75*100*Ti),f=100*Ti,p=(e,n,r,i,a,s,c,l,d,f=null)=>{let p=Y(n,r),m=Math.max(_().heightAt(n,r),0)-.0015,h=100+m+(e===`field`?.0045:0)-(e===`rock`?s*o*.5:0),g=f??p,v=(t.level+1)/Math.hypot(g[0],g[1],g[2]);u[e].push(p[0]*h,p[1]*h,p[2]*h,i,a*o,s*o,c*o,l[0],l[1],l[2],d,g[0]*v,g[1]*v,g[2]*v,m+.0015)},m=Pi*a/f,g=m/Math.max(l,.05),S=Math.ceil(i/m),C=Math.ceil(i/g),T=Ri(Math.floor(Li(t.i,t.j,1+t.level*101)*4294967295));for(let e=0;e<S;e++){for(let t=0;t<C;t++){let r=s+(e+T())*m,i=c+(t+T())*g;n.at(i+(T()-.5)*.06*a,r+(T()-.5)*.06*a,h);let o=h.cls,u=T(),v=T(),b=T(),S=T();if(o===Q.WATER||o===Q.WATER2||o===255||o===Q.SNOW)continue;let C=w(i,r);if(C<=0)continue;let E=Math.abs(r),O=M(i,r),k=ee(i,r,C),A=Bi(O-1400,O-400,k),j=null,P=0,F=null;switch(o){case Q.ENF:case Q.DNF:P=.85,j=`conifer`;break;case Q.EBF:P=.92,j=E<25&&v<.12?`palm`:`broadleaf`,F=E<25?$.tropic:$.broad;break;case Q.DBF:P=.8,j=`broadleaf`;break;case Q.MIXED:P=.82,j=v<.5?`conifer`:`broadleaf`;break;case Q.CSHRUB:P=.45,j=`bush`;break;case Q.OSHRUB:P=.1,j=`bush`;break;case Q.WSAV:P=.38,j=v<.55?`broadleaf`:`bush`,F=E<25?$.tropic:null;break;case Q.SAV:P=.13,j=v<.5?`broadleaf`:`bush`,F=E<25?$.tropic:null;break;case Q.GRASS:P=.04,j=v<.4?`broadleaf`:`bush`;break;case Q.WET:P=.55,j=v<.75?`reeds`:E>45?`conifer`:`broadleaf`;break;case Q.CROP:P=.025,j=`broadleaf`;break;case Q.MOSAIC:P=.3,j=v<.7?`broadleaf`:`bush`;break;case Q.URBAN:P=.04,j=`broadleaf`;break;case Q.BARREN:P=.012,j=`rock`}if(j===`broadleaf`&&o!==Q.EBF&&b<Bi(44,56,E)*.85&&(j=`conifer`),j&&j!==`rock`&&j!==`reeds`&&(k>O?(j=`rock`,P=.08):A>0&&b<A&&(j=`conifer`)),k>O||o===Q.BARREN){let e=Math.abs(w(i+.02,r)-C)+Math.abs(w(i,r+.02)-C);P=Math.max(P,Math.min(.35,e/1500)*(k>O+1600?.4:1)),P>.02&&(j=`rock`)}if(j!==`rock`){let e=i*f*l,t=r*f,n=Vi(e/(.22*a),t/(.22*a),41)*.65+Vi(e/(.07*a),t/(.07*a),42)*.35;P*=P>=.8?Bi(.3,.55,n)*1.15:.4+1.2*n}if(d.length){let e=x(d,Y(i,r));if(e>.01&&k<O){(!j||j===`rock`||P<.3)&&(j=v<.6?`broadleaf`:`bush`,F=E<36?$.tropic:null);let t=Vi(i*f*l/(.09*a),r*f/(.09*a),77);P=Math.max(P,e*.6*Bi(.36,.62,t)*(1-.9*D(i,r)))}}if(!j||u>=P||j!==`rock`&&j!==`reeds`&&T()<Bi(O-600,O,k))continue;if(j!==`rock`&&k>200){let e=_().normalAt?.(i,r);if(e){let t=Y(i,r),n=e[0]*t[0]+e[1]*t[1]+e[2]*t[2];if(T()<1-Bi(.5,.77,n))continue}}if(j!==`reeds`&&j!==`rock`&&N(i,r)>.75)continue;let I=P>=.7&&(j===`broadleaf`||j===`conifer`);if(I&&T()>.55)continue;let L=Y(i,r);if(d.length&&!y(d,L))continue;let R=Ii[j],z=T(),B=I&&o===Q.EBF&&z<.05,V=(.6+z*z*1+.3*b)*(I?1.3:1)*(B?1.9:1),te;te=j===`conifer`?zi($.fir,v):B?[.09,.2,.04]:j===`broadleaf`?E>35&&E<60&&b<.06?zi($.autumn,u*10%1):zi(F??$.broad,u*7%1):zi(j===`palm`?$.palm:j===`bush`?$.scrub:j===`reeds`?$.reeds:$.rock,b);let H=j===`conifer`?.85+.4*v:1;p(j,i,r,u*40,R[0]*V,R[1]*V*H,R[2]*V,te,S)}e%6==5&&(yield)}let E=s+i/2,O=c+i/2,k=Li(Math.floor(c/2),Math.floor(s/2),7)*Math.PI;{let e=_().normalAt?.(O,E);if(e){let t=Y(O,E),n=[Math.cos(O*Ti),0,-Math.sin(O*Ti)],r=[t[1]*n[2]-t[2]*n[1],t[2]*n[0]-t[0]*n[2],t[0]*n[1]-t[1]*n[0]],i=e[0]*n[0]+e[1]*n[1]+e[2]*n[2],a=e[0]*r[0]+e[1]*r[1]+e[2]*r[2];Math.hypot(i,a)>.02&&(k=Math.atan2(i,-a))}}k+=(Li(t.i,t.j,8)-.5)*.5;let A=.17*a,j=.012*a,P=Math.cos(k),F=Math.sin(k),I=Math.ceil(i*f*1.5/A)+2,L=Hi(O,E),R=(e,t)=>{let n=(e*P-t*F)/f,r=(e*F+t*P)/f;return[O+n/Math.max(l,.05),E+r]},z=(e,t)=>_().normalAt?.(e,t)??null;for(let e=-I/2;e<I/2;e++){for(let r=-I/2;r<I/2;r++){let l=n=>Li(t.i*4096+r,t.j*4096+e,11+n+t.level*37),u=A*(.92+.3*l(0))-j,f=A*(.92+.25*l(1))-j,m=(r+.5)*A+(l(2)-.5)*A*.1,g=(e+.5)*A+(l(3)-.5)*A*.1,[_,v]=R(m,g);if(v<s||v>=s+i||_<c||_>=c+i)continue;n.at(_,v,h);let x=h.cls===Q.CROP?.95:h.cls===Q.MOSAIC?.5:h.cls===Q.URBAN?0:h.cls===Q.GRASS||h.cls===Q.SAV?.08:0;if(x<=0||l(4)>=x||d.length&&l(13)>b(d,Y(_,v)))continue;{let e=w(_,v);if(e<=0||ee(_,v,e)>M(_,v)-300)continue;let t=z(_,v);if(t){let e=Y(_,v);if(t[0]*e[0]+t[1]*e[1]+t[2]*e[2]<.9)continue}}let S=[],C=l(5);if(C<.4){let n=0,i=0;for(;n<.999;){let a=Math.min(1-n,.12+.22*Li(e*7+i,r*7,61+t.i));S.push([n,0,n+(1-n-a<.08?1-n:a),1]),n=S[S.length-1][2],i++}}else if(C<.7){let e=.3+.4*l(6),t=.3+.4*l(7),n=.3+.4*l(8);S.push([0,0,e,t],[0,t,e,1],[e,0,1,n],[e,n,1,1])}else if(C<.88){let e=.35+.3*l(6);S.push([0,0,e,1],[e,0,1,1])}else S.push([0,0,1,1]);let T=l(9)<.22&&h.cls!==Q.URBAN;for(let i=0;i<S.length;i++){let[s,c,_,v]=S[i];if(T&&i===0)continue;let b=.012*a,x=(_-s)*u-b,C=(v-c)*f-b;if(x<=.004||C<=.004)continue;let[E,D]=R(m+((s+_)/2-.5)*u,g+((c+v)/2-.5)*f);if(w(E,D)<=0||N(E,D)>.6||(n.at(E,D,h),h.cls===Q.WATER||h.cls===Q.WATER2))continue;let O=Y(E,D);if(d.length&&!y(d,O))continue;let A=Li(e*13+i,r*13+i,71+t.j),j=zi($.fields,A);p(`field`,E,D,k,x/o,1/o,C/o,j.map(t=>t*(.88+.24*Li(i,e,r))),l(10)*.85,z(E,D))}if(T){let[e,t,n,r]=S[0];for(let i=0;i<2;i++){let[o,s]=R(m+((e+n)/2-.5)*u+(i?.012:-.008)*a,g+((t+r)/2-.5)*f+(i?.006:-.004)*a);if(w(o,s)<=0||N(o,s)>.6)continue;let c=Ii.house,d=i?1.25:.9;p(`house`,o,s,k+(i?Math.PI/2:0),c[0]*d/1,c[1]*d*(i?1.1:1),c[2]*d,i?[.35,.12,.07]:zi(L,l(11)),l(12)*.5)}}}e%4==3&&(yield)}let B=.2*a/f,V=B/Math.max(l,.05),te=Math.ceil(i/B),H=Math.ceil(i/V),U=Hi(O,E);for(let r=0;r<te;r++){for(let i=0;i<H;i++){let o=Li(t.i*977+i,t.j*977+r,31+t.level),u=s+(r+.2+.6*Li(i,r,32+t.i))*B,m=c+(i+.2+.6*Li(r,i,33+t.j))*V;if(n.at(m,u,h),h.cls===Q.WATER||h.cls===Q.WATER2||h.cls===255)continue;let g=h.pop,_=d.length?b(d,Y(m,u)):1;if(o>=_)continue;let v=h.cls===Q.URBAN&&_>.85;if(o>=(v?.95:Bi(60,150,g)*.55+Bi(130,158,g)*.4))continue;let x=v?.6+.4*Bi(130,158,g):Bi(120,158,g)*.6,S=Math.round(v?45+x*45+Li(r,i,34)*20:3+Bi(70,160,g)*14*(.4+Li(r,i,35))+x*20),C=(v?.065:.01+.0013*S)*a/f,T=t.level>0?Ni[e.Q.tier]??1:1,E=Ri(Math.floor(Li(t.i*31+r,t.j*31+i,36)*4294967295)),D=E()*Math.PI;for(let e=0,t=Math.max(1,Math.round(S*T));e<t;e++){let t=(E()*2-1)*C,r=(E()*2-1)*C*(E()<.6?.25:1),i=E()<.5?0:Math.PI/2,a=Math.cos(D+i)*t-Math.sin(D+i)*r,o=u+(Math.sin(D+i)*t+Math.cos(D+i)*r),s=m+a/Math.max(l,.05);if(w(s,o)<=0||N(s,o)>.6||(n.at(s,o,h),h.cls===Q.WATER||h.cls===Q.WATER2))continue;let c=Y(s,o);if(d.length&&!y(d,c))continue;let f=e===0&&S>8||e%18==9&&S>30?`tower`:`house`,g=E()<x*.85?zi($.roofs.terracotta,E()):zi(U,E()),_=Ii[f],b=.8+.45*E();p(f,s,o,D+i+(E()<.8?0:Math.PI/2),_[0]*b*(f===`house`?.8+.6*E():1),_[1]*b,_[2]*b,g,E()*(v?.6:.4))}}yield}t.kinds={},t.count=0;for(let e of hi)t.kinds[e]=Float64Array.from(u[e]),t.count+=u[e].length/15}let F=[],I=``,z=!0,B=!1,V=0,te=0,U=1,ne=0,W=0,G={tiles:0,building:0,instances:0,triangles:0},K=()=>(ki[e.Q.tier]??0)*Math.min(1,(e.Q.props?.density??1)/(Ai[e.Q.tier]??1)),re=()=>(Oi[e.Q.tier]??0)*Math.min(1,(e.Q.props?.density??1)/(Ai[e.Q.tier]??1)),ie=new Float32Array,ae=wi(e,c);function q(e){let t=e.cam.up;a.value.set(t[0]*100,t[1]*100,t[2]*100),d.matrix.makeTranslation(a.value.x,a.value.y,a.value.z),d.matrixWorldNeedsUpdate=!0;for(let e of Object.values(f))e.mesh.matrixWorldNeedsUpdate=!0;let n=F.filter(e=>e.kinds),r={},i=(e,t)=>{let n=Ei[e.level],r=Math.max(.01,e.dist-e.half);return r>Math.min(n.far,o.value.y)||e.dist+e.half<n.near?0:Math.min(1,o.value.x*t*n.k/r)*o.value.w},s=e=>{let t=0,r=0;for(let a of n){let n=i(a,e);if(n)for(let e of hi){let i=a.kinds[e].length/15*n;t+=i,r+=i*f[e].tris}}return Math.max(t/re(),r/K())},c=0,l=1;if(s(1)<=1)c=1;else for(let e=0;e<8;e++){let e=(c+l)/2;s(e)<=1?c=e:l=e}U=c,o.value.z=U;for(let e of hi)r[e]=0;let u=(e,t)=>{let n=i(e,U),r=e.kinds[t],a=0;for(let e=10;e<r.length;e+=15)r[e]<n&&a++;return[a,n]},m=[];for(let e of n)for(let t of hi){let[n,i]=u(e,t);n&&(m.push([e,t,i]),r[t]+=n)}for(let e of hi){let t=f[e];p(t,r[e]),t.fill=0}let h=a.value.x,g=a.value.y,_=a.value.z,v=0;for(let e of hi)v+=r[e];ie.length<v*3&&(ie=new Float32Array(Math.ceil(v*1.3)*3));let y=0;for(let[e,t,n]of m){let r=f[t],i=e.kinds[t];if(!r.cap)continue;let a=r.geo.attributes.aOff.array,o=r.geo.attributes.aShape.array,s=r.geo.attributes.aCol.array,c=r.geo.attributes.aNrm.array,l=r.geo.attributes.aIdx.array,u=r.fill;for(let e=0;e<i.length;e+=15){if(i[e+10]>=n)continue;a[u*3]=i[e]-h,a[u*3+1]=i[e+1]-g,a[u*3+2]=i[e+2]-_,o[u*4]=i[e+3],o[u*4+1]=i[e+4],o[u*4+2]=i[e+5],o[u*4+3]=i[e+6],s[u*4]=i[e+7],s[u*4+1]=i[e+8],s[u*4+2]=i[e+9],s[u*4+3]=i[e+10],c[u*3]=i[e+11],c[u*3+1]=i[e+12],c[u*3+2]=i[e+13];let t=i[e],r=i[e+1],d=i[e+2];ie[y*3]=Math.atan2(t,d),ie[y*3+1]=Math.asin(r/Math.hypot(t,r,d)),ie[y*3+2]=i[e+14],l[u]=y++,u++}r.fill=u}ne=0;let b=0;for(let e of hi){let t=f[e];if(t.geo.instanceCount=t.fill,t.mesh.visible=t.fill>0,t.cap)for(let e of[`aOff`,`aShape`,`aCol`,`aNrm`,`aIdx`]){let n=t.geo.attributes[e];n.clearUpdateRanges?.(),n.addUpdateRange?.(0,t.fill*n.itemSize),n.needsUpdate=!0}ne+=t.fill,b+=t.fill*t.tris}ae.upload(ie,y),G.kinds=Object.fromEntries(hi.map(e=>[e,f[e].fill])),G.instances=ne,G.triangles=b}function J(r){if(t||e.Q.tier===`software`||!n.ready||!_()?.ready){d.visible=!1;return}let i=r.cam,c=re(),l=1-Bi(ji[0],ji[1],i.agl);if(o.value.w=l,d.visible=l>0&&c>0,!d.visible)return;let u=.7+i.agl*1.4,f=Mi[e.Q.tier]??1;te=Math.min(Ei[Ei.length-1].far,3+i.agl*3.2)*f,o.value.x=u,o.value.y=te;for(let e=0;e<Ei.length;e++)s.value[e].set(Ei[e].near,Math.min(Ei[e].far,te),Ei[e].k,e?Di:0);let p=i.lon,h=i.lat,g=[],v=i.up;for(let e=0;e<Ei.length;e++){let t=Ei[e],n=t.tile,a=n*100*Ti*.75,o=Math.min(t.far,te);if(i.agl>o)continue;let s=(o+a)/(100*Ti),c=s/Math.max(.1,Math.cos(h*Ti)),l=Math.max(0,Math.floor((h-s+90)/n)),u=Math.min(180/n-1,Math.floor((h+s+90)/n)),d=Math.min(360/n,Math.ceil(2*c/n)+1),f=Math.floor((p-c+180)/n);for(let s=l;s<=u;s++)for(let c=f;c<f+d+1;c++){let l=(c%(360/n)+360/n)%(360/n),u=(s+.5)*n-90,d=(l+.5)*n-180,f=Y(d,u),p=2*Math.asin(Math.min(1,Math.hypot(f[0]-v[0],f[1]-v[1],f[2]-v[2])/2))*100,h=Math.hypot(p,i.agl);if(h-a>o||h+a<t.near)continue;let _=`${e}:${l}_${s}`,y=m.get(_);y||(y={key:_,i:l,j:s,level:e,kinds:null,state:`none`,cLon:d,cLat:u},m.set(_,y)),y.dist=h,y.half=a,y.seen=r.frame,g.push(y)}}g.sort((e,t)=>e.dist-t.dist),F=g;let y=0;for(let e of F)e.state===`building`&&y++;for(let t of F){if(y>=3)break;t.state===`none`&&n.want(t.cLon,t.cLat)&&(t.state=`building`,y++,e.jobs.add(()=>P(t),{priority:6,key:`dress:`+t.key}).then(()=>{t.state=`built`,z=!0}).catch(e=>{console.warn(`[dress] tile failed`,t.key,e),t.state=`failed`}))}if(G.building=y,m.size>F.length*2+40)for(let[e,t]of m)t.state!==`building`&&r.frame-(t.seen??0)>120&&m.delete(e);G.tiles=F.filter(e=>e.kinds).length;let b=F.filter(e=>e.kinds).map(e=>e.key).join(),x=a.value,S=Math.hypot(v[0]*100-x.x,v[1]*100-x.y,v[2]*100-x.z);(b!==I||z||S>Math.max(1.5,te*.25)||Math.abs(c-(G.budget??c))>1)&&(r.t-W>.25||r.dt===0)&&(I=b,z=!1,W=r.t,G.budget=c,q(r),B=!0),V++,(B||e.Q.tier!==`medium`||V%2==0)&&ae.run(),B=!1}return{async warm(){if(t)return;e.assets.texture(`/flight/cover/woods-2048.webp`,{srgb:!1,repeat:!0,flipY:!0}).then(t=>{if(!e.alive())return t.dispose();t.wrapT=g,r.uWoods.value=t}).catch(e=>console.warn(`[dress] no woods map`,e?.message??e)),ae.warm();let i=fetch(`/earth/wash-1440.webp`).then(e=>e.ok?e.blob():Promise.reject(Error(e.status))).then(e=>createImageBitmap(e)).then(e=>{let t=new OffscreenCanvas(e.width,e.height).getContext(`2d`,{willReadFrequently:!0});t.drawImage(e,0,0),T.d=t.getImageData(0,0,e.width,e.height).data,T.w=e.width,T.h=e.height,e.close?.(),z=!0}).catch(e=>console.warn(`[dress] no wash for the tree line`,e?.message??e));await Promise.all([i,n.warm()])},update:J,snapStats:()=>ae.read(),setQuality(){z=!0},busy:()=>!t&&d.visible&&F.some(e=>e.state===`none`||e.state===`building`),stats:()=>({...G,busy:!t&&d.visible&&(F.some(e=>e.state===`none`||e.state===`building`)||n.stats().loading>0),budgetK:+U.toFixed(3),radius:+te.toFixed(2),cover:n.stats()}),dispose(){e.globeRoot.remove(d);for(let e of Object.values(f))e.geo.dispose(),e.base.dispose();m.clear(),n.dispose(),ae.dispose()}}}function Wi(e){let{renderer:r}=e,i=null,a=new F,s={value:null},c={value:1},u=new j;u.setAttribute(`position`,new n(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));let d=e.material({name:`post`,uniforms:{tScene:s,uTilt:c},depthTest:!1,depthWrite:!1,vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = position.xy * 0.5 + 0.5;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }`,fragmentShader:`
      ${Z}
      ${Pt}
      uniform sampler2D tScene;
      uniform float uTilt; // 1; 0 out at the whole globe, which is sharp from pole to pole
      varying vec2 vUv;
      void main() {
        vec3 c = texture2D(tScene, vUv).rgb;
      #if !defined(TIER_LOW) && !defined(TIER_MID)
        // tilt-shift (not on the phone's tier: thirteen reads of the frame for every pixel): the top and bottom of the frame fall softly out of focus, as a photograph of a model does
        float k = smoothstep(0.2, 0.5, abs(vUv.y - 0.5)) * uTilt;
        if (k > 0.0) {
          vec2 r = uViewport.zw * (k * k * 0.0075 * uViewport.y);
          c += texture2D(tScene, vUv + r * vec2(1.0, 0.0)).rgb + texture2D(tScene, vUv + r * vec2(-1.0, 0.0)).rgb
             + texture2D(tScene, vUv + r * vec2(0.0, 1.0)).rgb + texture2D(tScene, vUv + r * vec2(0.0, -1.0)).rgb
             + texture2D(tScene, vUv + r * vec2(0.7, 0.7)).rgb + texture2D(tScene, vUv + r * vec2(-0.7, 0.7)).rgb
             + texture2D(tScene, vUv + r * vec2(0.7, -0.7)).rgb + texture2D(tScene, vUv + r * vec2(-0.7, -0.7)).rgb
             + texture2D(tScene, vUv + r * vec2(0.45, 0.0)).rgb + texture2D(tScene, vUv + r * vec2(-0.45, 0.0)).rgb
             + texture2D(tScene, vUv + r * vec2(0.0, 0.45)).rgb + texture2D(tScene, vUv + r * vec2(0.0, -0.45)).rgb;
          c /= 13.0;
        }
      #endif
        gl_FragColor = vec4(finish(c, vUv), 1.0);
      }`}),f=new C(u,d);f.frustumCulled=!1;let p=new E;p.add(f);let h=new o,g=()=>{let n=ht(e.Q,e.flags);r.getDrawingBufferSize(a);let o=e.Q.aa===`msaa`?4:0;if(!n)i?.dispose(),i=null;else if(!i||i.width!==a.x||i.height!==a.y||i.samples!==o){i?.dispose();let e=r.extensions.has(`EXT_color_buffer_half_float`)||r.extensions.has(`EXT_color_buffer_float`);i=new T(a.x,a.y,{type:e?b:l,format:t,colorSpace:``,depthBuffer:!0,stencilBuffer:!1,samples:o,minFilter:m,magFilter:m,generateMipmaps:!1}),s.value=i.texture}};return g(),{get active(){return!!i},get target(){return i},present(){r.setRenderTarget(null),r.render(p,h)},update(){c.value=1-(e.globeK??0)},resize:g,setQuality:g,stats:()=>({active:!!i,fullscreen:+!!i,samples:i?.samples??0}),dispose(){i?.dispose(),u.dispose()}}}var Gi=[[`earth`,Gn,`Reading the Earth`],[`sites`,sr,`Standing the wonders up`],[`eagle`,Nr,`Waking the eagle`],[`life`,Xr,`Waking the world`],[`dressing`,Ui,`Planting the woods`],[`post`,Wi,`Developing the picture`]],Ki=50,qi=69;function Ji(t,n={}){if(!t||typeof t.getContext!=`function`)throw TypeError(`boot(canvas, opts): canvas must be a <canvas>`);if(!Array.isArray(n.sites))throw TypeError(`boot(canvas, opts): opts.sites must be the site list (flight/world.js SITES)`);n={start:`giza`,tier:`auto`,motion:`full`,time:`golden`,...n};let r=We(),i=Ke(),a=ar(n.sites),o=pt({sites:a,events:i,opts:n}),s,c,l=new Promise((e,t)=>{s=e,c=t});l.catch(()=>{});let u={events:i,sim:o,flags:r,opts:n,ready:l,ctx:null,systems:[],live:!1,disposed:!1,lost:!1,poke(){},dispose:()=>b()},d=kt(u);u.api=d;let f=0,p=null,m=(e,t,n=null)=>{i.emit(J.error,{stage:e,message:t,retry:n}),c(Object.assign(Error(t),{stage:e}))},h=(e,t)=>i.emit(J.progress,{label:e,p:t}),g=e=>{e.preventDefault(),u.lost||u.disposed||(u.lost=!0,u.live&&(o.wish.pose=o.pose()),u.lostTier=u.ctx?.Q.tier??null,u.live=!1,cancelAnimationFrame(f),y(),i.emit(J.contextLost,{}))},_=()=>{u.lost&&!u.disposed&&(u.lost=!1,u.restoring=!0,w(u.lostTier,`restored`))};function y(){for(let e of[...u.systems].reverse())try{e.sys.dispose()}catch(t){console.warn(`[flight] ${e.name}.dispose failed`,t)}u.systems=[],u.ctx?._dispose(),u.ctx?.assets.dispose(),u.ctx?.jobs.dispose(),u.ctx=null,p?.dispose()}function b(){u.disposed||(u.disposed=!0,u.live=!1,cancelAnimationFrame(f),t.removeEventListener(`webglcontextlost`,g),t.removeEventListener(`webglcontextrestored`,_),y(),p?.forceContextLoss(),i.clear(),typeof window<`u`&&window.__flight?.api===d&&delete window.__flight)}let x=null;try{x=r.nogl?null:t.getContext(`webgl2`,{antialias:!1,alpha:!1,depth:!0,stencil:!1,powerPreference:`high-performance`})}catch{x=null}if(!x)return m(`context`,`This browser could not start WebGL2, so the flight is shown as a paper map.`),d;t.addEventListener(`webglcontextlost`,g),t.addEventListener(`webglcontextrestored`,_),t.dataset.flight=`1`;let S=e=>e===`software`?2:+(e===`low`);function C(e,t){u.live&&(o.wish.pose=o.pose()),u.live=!1,cancelAnimationFrame(f),y(),w(e,t)}function w(c=null,l=`visitor`){let g=u.gen=(u.gen??0)+1,_=()=>u.disposed||u.gen!==g;p=new e({canvas:t,context:x,antialias:!1,alpha:!1}),p.toneMapping=0,p.outputColorSpace=v,p.autoClear=!1,p.info.autoReset=!1,p.setPixelRatio(1),p.setClearColor(0,1);let y=_t(x,{coarse:!!n.coarse}),b=e=>se.includes(c)?c:se.includes(r.q)?r.q:se.includes(e)?e:y.tier,w=qe(),T=vt(b(n.tier),{motion:n.motion,flags:r}),E=new N(Ki,16/9,.01,300);E.rotation.order=`YXZ`;let D=Qe({alive:()=>!_(),concurrency:n.coarse?1:2,onParse:(e,t)=>u.ctx?.mark?.(`parsed ${(e/1e6).toFixed(1)} MB`,t)}),O=$e({alive:()=>!_()}),j=Je({renderer:p,canvas:t,camera:E,U:w,Q:T,events:i,assets:D,jobs:O,flags:r,opts:n});j.eagleCamera.rotation.order=`YXZ`,j.sites=a,j.time=o.wish.time,j.era=o.wish.era,u.ctx=j;let M=e=>({GLOBE:!0,TIER_LOW:e.tier===`low`||e.tier===`software`,TIER_SOFT:e.tier===`software`,TIER_MID:e.tier===`medium`,HAS_GUIDE:e.tier===`medium`||e.tier===`high`||e.tier===`ultra`,WATER_TRAINS:{ultra:8,high:5,medium:3}[e.tier]??1,DIRECT_OUT:!ht(e,r),HAS_SHADOW:e.tier===`high`||e.tier===`ultra`});j.setDefines(M(T));let ee=j.own(ze(j,{size:T.tier===`ultra`?3072:2048}));D.setBudget(Ot[T.tier]??220);let P=Dt({Q:()=>j.Q,apply(e){fe(),i.emit(J.tier,{tier:j.Q.tier,reason:e})},drop:(e,t)=>u.setTier(e,t)});P.enabled=r.gov!==`0`&&!r.freeze,u.gov=P;let I={t:0,dt:0,frame:0,cam:{pos:[0,0,0],world:[0,0,101],frame:{east:[1,0,0],up:[0,0,1],south:[0,-1,0]},up:null,lon:0,lat:0,alt:1,rot:[0,0,0,1],fwd:[0,0,-1],fov:Ki,near:.01,far:300,agl:1,ground:0,aspect:16/9},me:o.me,focus:[0,0,0],near:{site:null,dist:1/0},sun:j.sun,script:null,Q:j.Q,gliding:!1,paused:!1,calm:!1};j.frame=I,I.cam.up=I.cam.frame.up;let L={world:I.cam.world,frame:I.cam.frame,lon:0,lat:0,alt:1,yaw:0,pitch:0,roll:0,ground:0,fov:0},R=new A,z=[0,0,0],B=[0,0,0],V=new F,te=new A,H=new k,U={calls:0,triangles:0,frameMs:16.7,drawMs:0},ne=[],W=Vt();u.orbit=W;let G=0;u.globeView=e=>{e=!!e,u.exploreCam?.on?e&&u.exploreCam.glide({dist:Qt.MAX,tilt:0},1.6):u.live&&e!==W.on&&(e?(o.gliding&&o.cancel(),u.camOverride=null,W.open(I.cam.lon,I.cam.lat,Math.atan2(I.cam.fwd[0],-I.cam.fwd[2]))):(W.moved>6&&!o.gliding&&o.setPose({lon:W.lon,lat:W.lat,agl:34,yaw:W.yaw,pitch:-.45}),W.close()),G=0,i.emit(J.globe,{on:e}),u.poke())},u.globeTap=(e,n)=>{if(!W.on||W.k<.9)return null;let r=u.state(ge),i=t.clientWidth||1,a=t.clientHeight||1,o=null,s=30;for(let t of r.labels){if(t.hidden)continue;let r=Math.hypot((t.x-e)*i,(t.y-n)*a);r<s&&(s=r,o=t.id)}return o};let K=Zt();u.exploreCam=K,u.explore=(e,t={})=>{if(e=!!e,u.live&&e!==K.on){if(e){if(o.gliding&&o.cancel(),u.camOverride=null,W.on)K.open({lon:W.lon,lat:W.lat,dist:W.alt,heading:W.yaw*180/Math.PI,tilt:0}),K.k=W.k,W.close(),W.k=0,i.emit(J.globe,{on:!1});else{let e=o.pose();K.open({lon:e.lon,lat:e.lat,dist:Math.max(3,Math.min(Qt.MAX,(I.cam.agl??2)*1.6+2.5)),heading:L.yaw*180/Math.PI,tilt:52,...t})}}else o.setPose({lon:K.lon,lat:K.lat,agl:Math.max(.6,Math.min(34,K.dist*.45)),yaw:K.heading*Math.PI/180,pitch:-.25}),K.close();G=0,i.emit(J.explore,{on:e}),u.poke()}},u.canvasH=()=>t.clientHeight||800;let re=new Map,ie=()=>{let e=a.nearest(K.lon,K.lat);if(!e.site)return Qt.MIN;let t=re.get(e.site);if(t==null){let n=a.seat(e.site),r=o.R?.shotFor?.(n);t=r?Math.hypot(r.dist??0,r.agl??0):(n?.size??1.5)*2,re.set(e.site,t)}let n=a.seat(e.site)?.size??1.5,r=1-Math.min(1,Math.max(0,(e.dist-n)/(n*3))),i=j.Q.tier!==`software`&&j.Q.tier!==`low`&&a.nearReady?.(e.site);return Math.max(Qt.MIN,t*(i?.6:1)*r)},ae=[0,0,0];u.pick=(e,n)=>{if(!u.live)return null;let r=u.state(ge),i=t.clientWidth||1,s=t.clientHeight||1,c=E.projectionMatrix.elements[5],l=Math.sqrt(Math.max((100+I.cam.alt)**2-1e4,0)),d=null;if((a.far??0)<.5){for(let t of a.list){let r=a.dir(t.id);if(!r)continue;let u=a.top?.(t.id)??.5,f=100+(a.base(t.id)??0)+u*.5;if(ae[0]=r[0]*f,ae[1]=r[1]*f,ae[2]=r[2]*f,o.toScene(ae,B),Math.hypot(B[0],B[1],B[2])>l+4||(H.set(B[0],B[1],B[2],1).applyMatrix4(te),H.w<=0))continue;let p=(H.x/H.w*.5+.5)*i,m=(.5-H.y/H.w*.5)*s,h=Math.max(a.radius(t.id)??1,u*.55)*(1-(a.far??0))/H.w*c*(s/2);Math.hypot(p-e*i,m-n*s)<=Math.max(h,16)&&(!d||H.w<d.w)&&(d={id:t.id,count:1,name:null,w:H.w,x:p/i,y:m/s,r:Math.max(h,12)})}if(d){let e=(a.seat(d.id)?.size??1.5)/2*(1-(a.far??0)),t=a.dir(d.id),n=Math.atan2(t[0],t[2]),r=Math.cos(n),c=-Math.sin(n),l=t[1]*c,u=t[2]*r-t[0]*c,f=-t[1]*r,p=100+(a.base(d.id)??0),m=1/0,h=1/0,g=-1/0,_=-1/0,v=!0;for(let[n,a]of[[-1,-1],[1,-1],[1,1],[-1,1]]){ae[0]=t[0]*p+(r*n+l*a)*e,ae[1]=t[1]*p+u*a*e,ae[2]=t[2]*p+(c*n+f*a)*e,o.toScene(ae,B),H.set(B[0],B[1],B[2],1).applyMatrix4(te),H.w<=0&&(v=!1);let d=(H.x/H.w*.5+.5)*i,y=(.5-H.y/H.w*.5)*s;m=Math.min(m,d),h=Math.min(h,y),g=Math.max(g,d),_=Math.max(_,y)}v&&(d.plate={x0:m/i,y0:h/s,x1:g/i,y1:_/s})}}if(!d){let t=26;for(let a of r.labels){if(a.hidden)continue;let r=Math.hypot((a.x-e)*i,(a.y-n)*s);r<t&&(t=r,d={id:a.id,count:a.count??1,name:a.name??null,x:a.x,y:a.y,r:14})}}return d?{id:d.id,count:d.count,name:d.name,x:d.x,y:d.y,r:d.r,plate:d.plate??null}:null};let q=r.prof?{frames:[],marks:[],sys:{},last:0}:null;q&&typeof window<`u`&&(window.__flightProf=Object.assign(q,{api:d,diag:()=>u.diag(),sim:o})),j.mark=q?(e,t=0)=>q.marks.push({f:q.frames.length,what:e,ms:+t.toFixed(1)}):()=>{};let oe=null,ce=0,le=0,ue=0;function fe(){let[e,n]=yt(t.clientWidth||t.width||1,t.clientHeight||t.height||1,Math.min(window.devicePixelRatio||1,3),j.Q);p.setSize(e,n,!1);for(let e of u.systems)e.sys.setQuality?.(j.Q),e.sys.resize?.()}function pe(){if(_())return;let[e,n]=yt(t.clientWidth||t.width||1,t.clientHeight||t.height||1,Math.min(window.devicePixelRatio||1,3),j.Q);if(p.getDrawingBufferSize(V),V.x!==e||V.y!==n){p.setSize(e,n,!1);for(let e of u.systems)e.sys.resize?.();u.live&&me(0)}}function me(e){if(_()||u.lost||!oe)return;let t=performance.now();p.getDrawingBufferSize(V);let n=V.x/V.y;if(o.setView(n),o.rig(L),W.k>0&&!u.camOverride&&W.blend(L,n,o.look),K.k>0&&!u.camOverride&&K.blend(L,n,o.look,(e,t)=>j.earth.heightAt(e,t)),j.globeK=u.camOverride?0:W.k*W.k*(3-2*W.k),!u.camOverride&&K.k>0&&(j.globeK=Math.max(j.globeK,K.k*Math.min(1,Math.max(0,(L.alt-16)/24)))),I.lookAt=!u.camOverride&&K.on&&K.k>.5?K.at():null,K.on&&(K.floor=ie()),u.camOverride){let e=u.camOverride,t=de(e.lon,e.lat),n=Math.max(j.earth.heightAt(e.lon,e.lat),0),r=e.alt??n+(e.agl??1);z[0]=t.up[0]*(100+r),z[1]=t.up[1]*(100+r),z[2]=t.up[2]*(100+r),o.look(L,z,r),L.yaw=e.yaw??0,L.pitch=e.pitch??0,L.roll=0,L.fov=e.fov??0,L.fade=0,L.ground=n}let s=I.cam;s.ground=L.ground,s.eagle=u.camOverride?0:L.eagle??1,I.fade=L.fade??0,s.lon=L.lon,s.lat=L.lat,s.alt=L.alt,s.agl=s.alt-L.ground,s.aspect=n;let c=Math.cos(L.pitch);s.fwd[0]=Math.sin(L.yaw)*c,s.fwd[1]=Math.sin(L.pitch),s.fwd[2]=-Math.cos(L.yaw)*c;let l=a.nearest(s.lon,s.lat),d=1/0;if(l.site){let e=a.seat(l.site),t=s.alt-(a.base(l.site)+(e.model?.top??0)*.5);d=Math.max(.01,Math.hypot(l.dist,t)-a.radius(l.site))}I.near.site=l.site,I.near.dist=l.dist;let[f,m]=Ue(s.agl,d,s.alt);s.near=f,s.far=m;let h=L.fov||Ki;E.fov=s.fov=h,E.aspect=n,E.near=f,E.far=m,E.position.set(0,0,0),E.rotation.set(L.pitch,-L.yaw,L.roll),E.updateProjectionMatrix(),E.updateMatrixWorld(),E.quaternion.toArray(s.rot);let g=j.eagleCamera;g.fov=h,g.aspect=n,g.near=He,g.far=6,g.quaternion.copy(E.quaternion),g.updateProjectionMatrix(),g.updateMatrixWorld();let v=s.frame,y=s.world;if(R.set(v.east[0],v.east[1],v.east[2],-(v.east[0]*y[0]+v.east[1]*y[1]+v.east[2]*y[2]),v.up[0],v.up[1],v.up[2],-(v.up[0]*y[0]+v.up[1]*y[1]+v.up[2]*y[2]),v.south[0],v.south[1],v.south[2],-(v.south[0]*y[0]+v.south[1]*y[1]+v.south[2]*y[2]),0,0,0,1),j.globeRoot.matrix.copy(R),j.globeRoot.matrixWorldNeedsUpdate=!0,I.t=ce,I.dt=e,I.frame++,I.Q=j.Q,I.script=j.script,I.gliding=o.gliding,I.calm=j.Q.calm,w.uTime.value=ce,w.uCamY.value=s.alt,w.uNearFar.value.set(f,m),w.uViewport.value.set(V.x,V.y,1/V.x,1/V.y),w.uPixel.value=2*Math.tan(h*Math.PI/360)/V.y,w.uProjInv.value.copy(E.projectionMatrixInverse),w.uLat.value=s.lat,q){for(let e of u.systems){let t=performance.now();e.sys.update(I),q.sys[e.name]=performance.now()-t}j._place(s.pos);let e=performance.now();O.run(4),q.sys.jobs=performance.now()-e}else{for(let e of u.systems)e.sys.update(I);j._place(s.pos),O.run(4)}let b=q?performance.now():0;ee.draw(I,!!j.defines.HAS_SHADOW&&!r.noshadow),p.info.reset();let x=!oe.active;if(p.setRenderTarget(x?null:oe.target),p.clear(!0,!0,!1),p.render(j.scene,E),p.clearDepth(),!u.camOverride&&!u.noEagle&&p.render(j.overlay,g),x||oe.present(),U.calls=p.info.render.calls,U.triangles=p.info.render.triangles,U.drawMs=performance.now()-t,q){q.sys.render=performance.now()-b;let e=p.info.programs?.length??0;e!==q.progs&&j.mark(`programs ${q.progs??0}>${e}`),q.progs=e}i.emit(J.frame,u.state(ge));for(let e of he.splice(0))e()}let he=[],ge={labels:[]},X={x:0,y:0,back:!0},_e=e=>{let t=I.cam.world,n=Math.hypot(t[0],t[1],t[2]);return n>100*1.15&&(e[0]*t[0]+e[1]*t[1]+e[2]*t[2])/n<100/n+.18};u.project=(e,t,n=0)=>{if(!u.live)return null;let r=Y(e,t),i=100+n;z[0]=r[0]*i,z[1]=r[1]*i,z[2]=r[2]*i,o.toScene(z,B),H.set(B[0],B[1],B[2],1).applyMatrix4(te);let a=Math.sqrt(Math.max((100+I.cam.alt)**2-1e4,0));return X.back=H.w<=0||Math.hypot(B[0],B[1],B[2])>a+Math.sqrt(Math.max(i*i-1e4,0))||_e(r),X.x=H.w>0?H.x/H.w*.5+.5:-1,X.y=H.w>0?.5-H.y/H.w*.5:-1,X},u.state=e=>{let t=e.labels??=[],n=0;if(u.live){te.multiplyMatrices(E.projectionMatrix,E.matrixWorldInverse);let e=(a.far??0)>.5&&a.groups,r=I.cam.up,i=Math.sqrt(Math.max((100+I.cam.alt)**2-1e4,0));for(let s of e?a.groups:a.list){let c=e?s.dir:a.dir(s.id),l=2*Math.asin(Math.min(1,Math.hypot(c[0]-r[0],c[1]-r[1],c[2]-r[2])/2))*100;if(!e&&(l>30||s.id===o.inside))continue;let u=100+(e?s.base+.2:a.base(s.id)+(a.seat(s.id).model?.top??.5)+.15);if(z[0]=c[0]*u,z[1]=c[1]*u,z[2]=c[2]*u,o.toScene(z,B),H.set(B[0],B[1],B[2],1).applyMatrix4(te),H.w<=0)continue;let d=ne[n]??={};d.id=s.id,d.x=H.x/H.w*.5+.5,d.y=.5-H.y/H.w*.5,d.d=l,d.hidden=Math.hypot(B[0],B[1],B[2])>i+Math.sqrt(Math.max(u*u-1e4,0))||_e(c),d.far=!!e,d.name=e?s.name:null,d.count=e?s.count:1,d.kinds=e?s.kinds:null,d.rank=e?s.size:0,t[n++]=d}}if(t.length=n,e.globeView=W.on,e.explore=K.on,K.on){let t=e.view??={};t.lon=K.lon,t.lat=K.lat,t.dist=K.dist,t.heading=K.heading,t.tilt=K.eff()}else e.view=null;return o.fill(e,I,{sunAlt:j.sun.elevation,time:j.time,era:j.era,tier:j.Q.tier,frameMs:U.frameMs})};function ve(e){if(_()||(f=requestAnimationFrame(ve),I.paused=o.wish.paused.size>0,I.paused||o.wish.mode===`still`||u.lost)||e-le<1e3/j.Q.fps-4)return;let t=Math.min(.25,(e-le)/1e3);if(le=e,U.frameMs+=(t*1e3-U.frameMs)*.1,r.freeze)me(0);else{if(P.feed(t*1e3,o.gliding),e-ue>2e3){ue=e;try{sessionStorage.setItem(`ftw:pose`,JSON.stringify(o.pose()))}catch{}}let n=q?performance.now():0;if(W.update(t),K.update(t),!W.on&&!K.on&&!o.gliding&&I.cam.alt>60){let e=o.pose();G=e.agl+(L.ground||0)>qi&&e.pitch>.06?G+t:0,G>.8&&u.globeView(!0)}else G=0;if(!W.on&&!K.on&&o.step(t),ce+=t,me(t),q){let r=performance.now(),i={t:+e.toFixed(1),gap:+(t*1e3).toFixed(1),js:+(r-n).toFixed(1),tier:j.Q.tier,scale:j.Q.scale,gov:P.level,yaw:+L.yaw.toFixed(4),glide:+!!o.gliding};for(let e in q.sys)q.sys[e]>=.5&&(i[e]=+q.sys[e].toFixed(1));i.sim=+(r-n-U.drawMs).toFixed(1),q.frames.push(i)}}}u.draw=me,u.resize=pe,u.poke=()=>{u.live&&(o.wish.mode===`still`||o.wish.paused.size)&&me(0)},u.step=(e=1,t=Be)=>{for(let n=0;n<e;n++)W.update(t),K.update(t),!W.on&&!K.on&&o.step(t);ce+=e*t,me(e*t)},u.pending=0,u.arrive=(e,t)=>{if(!a.seat(e))return console.warn(`[flight] journey: no site '${e}'`);u.camOverride=null,o.journey(e,t),u.pending++,Promise.resolve(a.want(e)).then(()=>{u.pending--,_()||u.poke()}),u.poke()};let ye=[i.on(J.siteReady,({id:e})=>{o.reboxes(),o.ready(e),o.holding===e&&!o.gliding?o.resolve():o.gliding&&o.R.going===e&&o.retarget()}),i.on(J.siteFailed,({id:e})=>o.ready(e))];j.own({dispose:()=>ye.forEach(e=>e())}),u.afterDraw=()=>new Promise(e=>he.push(e)),u.info=U,u.frame=I,u.setTime=e=>{j.time=e,i.emit(J.time,{time:e})},u.setEra=e=>{j.era=e},u.setMotion=e=>{j.Q.calm=e===`calm`},u.setTier=(e,t=`visitor`)=>{let n=e===`auto`?y.tier:e;if(!se.includes(n)||n===j.Q.tier)return;if(S(n)!==S(j.Q.tier))return C(n,t);let a=vt(n,{motion:o.wish.motion,flags:r});for(let e of Object.keys(j.Q))delete j.Q[e];Object.assign(j.Q,a),j.setDefines(M(j.Q)),D.setBudget(Ot[n]??220),P.reset(),fe(),i.emit(J.tier,{tier:n,reason:t}),u.live&&me(0)},u.capture=({w:e,h:n}={})=>new Promise((r,i)=>{p.getDrawingBufferSize(V);let[a,o]=[V.x,V.y],s=e>0&&n>0&&(e!==a||n!==o),c=(e,t)=>{p.setSize(e,t,!1);for(let e of u.systems)e.sys.resize?.()};try{s&&c(Math.round(e),Math.round(n)),me(0);let a=document.createElement(`canvas`);a.width=t.width,a.height=t.height,a.getContext(`2d`).drawImage(t,0,0),a.toBlob(e=>e?r(e):i(Error(`The picture could not be taken.`)),`image/png`)}catch(e){i(e)}finally{s&&(c(a,o),me(0))}}),u.diag=()=>({tier:j.Q.tier,renderer:y.renderer,scale:j.Q.scale,frameMs:U.frameMs,slots:j.Q.slots,memoryMb:D.memoryMb(),governor:P.stats()}),u.found=y;let be=()=>{let e=o.wish;if(e.pose)o.setPose(e.pose);else{let t=e.journey?.id&&a.byId.has(e.journey.id)?e.journey.id:a.byId.has(n.start)?n.start:a.list[0]?.id;t&&o.journey(t,!0)}};(async()=>{h(`Opening the sky`,.02),await null;let[e,n]=yt(t.clientWidth||t.width||1,t.clientHeight||t.height||1,Math.min(window.devicePixelRatio||1,3),j.Q);p.setSize(e,n,!1);for(let[e,t]of Gi){let n=t(j);e===`earth`&&(j.earth=n,o.setEarth(j.earth)),e===`post`&&(oe=n),u.systems.push({name:e,sys:n})}for(let e=0;e<u.systems.length;e++){let{name:t,sys:n}=u.systems[e];h(Gi[e][2],.05+.8*e/u.systems.length);try{await n.warm?.()}catch(e){if(_())return;if(t===`earth`)return m(`earth`,`The Earth's maps could not be read (${e?.message??e}).`,()=>location.reload());console.error(`[flight] ${t}.warm failed`,e)}if(_())return;if(t===`sites`){be();let e=o.holding;if(e&&await Promise.race([a.want(e),new Promise(e=>setTimeout(e,8e3))]),_())return}}o.holding&&o.resolve(),h(`First light`,.9),o.step(0);try{p.setRenderTarget(oe.active?oe.target:null),await p.compileAsync(j.scene,E),await p.compileAsync(j.overlay,j.eagleCamera)}catch(e){console.warn(`[flight] compileAsync failed; compiling on first draw`,e)}_()||(u.live=!0,me(0),le=performance.now(),h(`Ready`,1),i.emit(J.tier,{tier:j.Q.tier,reason:c?l:r.q?`flag`:y.reason}),i.fired(J.firstFrame)||i.emit(J.firstFrame,{}),u.restoring&&(u.restoring=!1,i.emit(J.restored,{})),s(),f=requestAnimationFrame(ve))})().catch(e=>{_()||(console.error(`[flight] boot failed`,e),m(`manifest`,`The flight could not start (${e?.message??e}).`,()=>location.reload()))})}return w(),d}export{Ji as boot};