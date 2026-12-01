import{C as e,E as t,S as n,d as r,f as i,g as a,h as o,k as s,l as c,m as l,n as u,o as d,r as f,s as p,t as m,u as h,x as g}from"./solids-CJ08OgF8.js";import{$n as _,Bn as v,Ct as y,D as b,Hn as x,It as S,Mn as C,Ot as w,Pn as T,Qt as E,St as ee,Tt as D,Un as O,W as te,Wt as ne,Yn as k,Zt as A,_r as re,b as ie,fr as ae,ft as j,h as M,ir as N,kn as oe,l as P,m as F,mr as I,pr as L,pt as se,s as ce,u as R,w as le,wt as ue}from"./three.core-Xv2swFyl.js";import{n as de,t as z}from"./KTX2Loader-CWpmD4k2.js";import{t as B}from"./GLTFLoader-CKw1RkLy.js";import{t as fe}from"./BufferGeometryUtils-qCo5Ep-6.js";import{n as V,t as H}from"./rng-ByRlkTZl.js";import{r as pe}from"./world-UUcKr8ob.js";import{D as U,E as W,J as me,K as G,X as K,Y as q,g as he,p as J,v as ge}from"./common-CoRcU238.js";import{n as _e,t as ve}from"./trees-Cz4K0HLB.js";import{R as ye}from"./ride-BjlyiSB6.js";import{i as be,r as xe}from"./floorField-DmtDfdxj.js";import{t as Se}from"./three.module-Bx7NArP2.js";var Ce=`./assets/real/`;async function we(e){let t=await fetch(`${Ce}built/manifest.json`);if(!t.ok)throw Error(`The forest look's timber textures are not built (${Ce}built/manifest.json: ${t.status}). Run "node scripts/real-assets/built.mjs".`);let n=await t.json(),r=Math.min(8,e.capabilities.getMaxAnisotropy()),i=n.textureFormat===`ktx2`?new z().setTranscoderPath(`${Ce}basis/`).detectSupport(e):null,a=new _,o=new Map,s=async(e,t)=>{let n=`${Ce}built/${e}`,s=i?await i.loadAsync(n):await a.loadAsync(n);s.flipY=!1,s.colorSpace=t?v:``,s.wrapS=T,s.wrapT=T,s.anisotropy=r,s.magFilter=j,s.minFilter=se,s.name=`built-${e}`,s.needsUpdate=!0,o.set(e,s)};try{await Promise.all(Object.values(n.sets).flatMap(e=>[s(e.cr,!0),s(e.nh,!1)]))}finally{i?.dispose()}let c=e=>{let t=o.get(e);if(!t)throw Error(`built look: no texture "${e}"`);return t};return{cr:e=>c(n.sets[e].cr),nh:e=>c(n.sets[e].nh),metres:e=>n.sets[e].metres,mean:e=>n.sets[e].mean,bytes:n.bytes,files:o.size+1,textureBytes:[...o.values()].reduce((e,t)=>{let n=(t.mipmaps??[]).reduce((e,t)=>e+(t.data?.byteLength??0),0),r=t.image;return e+(n>0?n:(r?.width??0)*(r?.height??0)*16/3)},0),dispose(){for(let e of o.values())e.dispose();o.clear()}}}var Te=`./assets/real/`;async function Ee(e){let t=await fetch(`${Te}manifest.json`);if(!t.ok)throw Error(`The realistic look's assets are not built (${Te}manifest.json: ${t.status}). Run "pnpm assets:real".`);let n=await t.json(),r=Math.min(8,e.capabilities.getMaxAnisotropy()),i=n.textureFormat===`ktx2`?new z().setTranscoderPath(`${Te}basis/`).detectSupport(e):null,a=new _,o=new Map,s=async([e,t])=>{let n=Te+t.file,s=i?await i.loadAsync(n):await a.loadAsync(n);s.flipY=!1,s.colorSpace=t.kind===`data`?``:v,s.wrapS=T,s.wrapT=T,s.anisotropy=r,s.magFilter=j,s.minFilter=se,s.name=e,s.needsUpdate=!0,o.set(e,s)},c=new B().setMeshoptDecoder(de),l=new Map,u=async e=>{(await c.loadAsync(Te+e)).scene.traverse(e=>{let t=e;t.isMesh&&l.set(t.name,t.geometry)})};return await Promise.all([...Object.entries(n.textures).map(s),...Object.values(n.models).map(u)]),i?.dispose(),{manifest:n,texture(e){let t=o.get(e);if(!t)throw Error(`real look: no texture "${e}"`);return t},mean(e){return n.textures[e]?.mean??[.2,.2,.2]},geometry(e){let t=l.get(e);if(!t)throw Error(`real look: no model "${e}"`);return t},bytes:n.bytes,files:Object.keys(n.textures).length+Object.keys(n.models).length+1,textureBytes:[...o.values()].reduce((e,t)=>{let n=(t.mipmaps??[]).reduce((e,t)=>e+(t.data?.byteLength??0),0),r=t.image;return e+(n>0?n:(r?.width??0)*(r?.height??0)*16/3)},0),dispose(){for(let e of o.values())e.dispose();for(let e of l.values())e.dispose()}}}var De={birch:[`#b99b45`,`#89934f`,`#c2a54d`],beech:[`#a47540`,`#778346`,`#965c38`]};function Oe(e,t){let n=e.getAttribute(`color`),r=e.getAttribute(`sway`);for(let e=t;e<t+3;e++)if(r.getX(e)<.3||n.getY(e)<n.getX(e)*1.12||n.getY(e)<n.getZ(e)*1.15)return!1;return!0}function ke(e){let t=e.getAttribute(`position`),n=new Map,r=new Map,i=[],a=e=>{let t=n.get(e);if(t===e)return e;let r=a(t);return n.set(e,r),r};for(let o=0;o<t.count;o+=3)if(!Oe(e,o))i.push(o,o+1,o+2);else{n.set(o,o);for(let e=o;e<o+3;e++){let i=`${t.getX(e)},${t.getY(e)},${t.getZ(e)}`,s=r.get(i);s===void 0?r.set(i,o):n.set(a(o),a(s))}}let o=new Map,s=new L,c=new L,l=new L;for(let e of n.keys()){let n=a(e),r=o.get(n);r||(r={faces:[],area:0,bounds:new ce},o.set(n,r)),s.fromBufferAttribute(t,e),c.fromBufferAttribute(t,e+1),l.fromBufferAttribute(t,e+2),r.bounds.expandByPoint(s).expandByPoint(c).expandByPoint(l);let i=c.sub(s).cross(l.sub(s)).length()*.5;r.area+=i,r.faces.push({vertex:e,area:r.area})}return{crowns:[...o.values()],wood:i}}function Ae(e,t,n,r){let i=e.getAttribute(`position`),a=t.reduce((e,t)=>e+t.area,0),o=Math.min(1800,Math.round(a*8)),s=[],c=new L,l=new L,u=new L;for(let e of t){let t=e.bounds.getCenter(new L),d=Math.ceil(o*e.area/a/16);for(let a=0;a<d;a++){let o=(a+n.float())/d*e.area,f=e.faces.find(e=>e.area>=o);c.fromBufferAttribute(i,f.vertex),l.fromBufferAttribute(i,f.vertex+1),u.fromBufferAttribute(i,f.vertex+2);let p=Math.sqrt(n.float()),m=n.float(),h=c.clone().multiplyScalar(1-p).addScaledVector(l,p*(1-m)).addScaledVector(u,p*m).lerp(t,n.range(.08,.5)),g=h.clone().sub(t).normalize(),_=n.range(0,Math.PI*2),v=n.range(.72,1.18),y=r.clone().multiplyScalar(v);for(let t=0;t<16;t++){let r=_+t*2.399963,i=n.range(.08,.48),a=h.clone().addScaledVector(g,n.range(-.3,.25));a.x+=Math.sin(r)*i,a.y+=n.range(-.3,.3),a.z+=Math.cos(r)*i;let o=r+n.range(-.6,.6),c=n.range(-.7,.8),l=n.range(.2,.28),u=new L(Math.cos(o)*Math.cos(c),Math.sin(c),Math.sin(o)*Math.cos(c)).multiplyScalar(l),d=new L(-Math.sin(o),n.range(-.6,.6),Math.cos(o)).normalize().multiplyScalar(l*n.range(.43,.65));s.push({at:a,along:u,across:d,color:y.clone().multiplyScalar(n.range(.86,1.12)),sway:n.range(.55,.95),bounds:e.bounds})}}}return s}function je(e,t,n,r){let i=[],a=[],o=[],s=[];for(let n of t){for(let[t,r]of[[`position`,i],[`color`,a],[`normal`,o]]){let i=e.getAttribute(t);r.push(i.getX(n),i.getY(n),i.getZ(n))}s.push(e.getAttribute(`sway`).getX(n))}let c=Math.sqrt(r),l=r>=8,u=new L,d=new L,f=new L,p=new L,m=new L,h=new L,g=new L,_=l?[[d,p,m],[d,m,p]]:[[d,p,f],[d,f,m],[d,f,p],[d,m,f]];for(let t=0;t<n.length;t+=r){let v=n[t];u.set(0,0,0);for(let e=t;e<t+r;e++)u.add(n[e].at);u.multiplyScalar(1/r),d.copy(u).addScaledVector(v.along,c*(l?4/3:1)),f.copy(u).addScaledVector(v.along,-c).clamp(v.bounds.min,v.bounds.max),p.copy(u).addScaledVector(v.across,c),m.copy(u).addScaledVector(v.across,-c),l&&(p.addScaledVector(v.along,-c*2/3),m.addScaledVector(v.along,-c*2/3));for(let t of[d,f,p,m])t.clamp(v.bounds.min,v.bounds.max),e.boundingSphere.clampPoint(t,t);for(let[e,t,n]of _){if(h.subVectors(t,e).cross(g.subVectors(n,e)),h.lengthSq()<1e-12)continue;h.normalize();let r=.78+.22*Math.abs(h.y);for(let c of[e,t,n])i.push(c.x,c.y,c.z),o.push(h.x,h.y,h.z),a.push(v.color.r*r,v.color.g*r,v.color.b*r),s.push(v.sway)}}let v=new R;return v.setAttribute(`position`,new P(new Float32Array(i),3)),v.setAttribute(`normal`,new P(new Float32Array(o),3)),v.setAttribute(`color`,new P(new Float32Array(a),3)),v.setAttribute(`sway`,new P(new Float32Array(s),1)),v.boundingBox=e.boundingBox.clone(),v.boundingSphere=e.boundingSphere.clone(),v}function Me(e,t){let n=[],r=new Map,i=e.sets.map(e=>{let i=e.id===`birch`?De.birch:e.id===`beech`?De.beech:null;if(!i)return e;let a=V(e.id,t)%i.length;return{...e,variants:e.variants.map((o,s)=>{let{crowns:c,wood:l}=ke(o.geometry),u=H(V(`${e.id}/${s}/leaves`,t)),d=Ae(o.geometry,c,u,new M(i[(s+a)%i.length])),f=e=>{let t=je(o.geometry,l,d,e);return n.push(t),t},p=f(1),m=f(4);return r.set(p,{far:f(8),horizon:f(16)}),{...o,geometry:p,geometryLow:m}})}});return{biome:e.biome,sets:i,treeLods:r,dispose(){for(let e of n)e.dispose();n.length=0,r.clear()}}}function Ne(e){let t=e.forest.autumnCrowns;return{...e,propNear:t.fixed?t.near:Math.max(e.propNear,t.near),propMid:t.fixed?t.mid:Math.max(e.propMid,t.mid),propFar:Math.max(e.propFar,t.far),propThin:Math.min(e.propThin,t.thinAtMost),propCull:Math.max(e.propCull,t.cullAtLeast)}}var Pe={around:3,along:3,minSides:15},Fe={around:2,along:1,minSides:9},Ie={around:1,along:1,minSides:0};function Le(e,t){let n=U.tagging,r={...J};U.tagging=!0,Object.assign(J,e);try{return t()}finally{U.tagging=n,Object.assign(J,r)}}function Re(t,n,r,i,a,o){let s=e[t].find(e=>e.id===r),c=s?.variants[i];if(!s||!c)return null;let l=V(`${t}/${s.id}/${i}`,Math.trunc(n)>>>0);return Le(o,()=>c(H(l),{low:a,quality:`high`}))}var ze=me(9071178),Be=me(16734751),Ve=me(16052714);function He(e,t,n){let r=new U,i=t===`pole`,a=i?.14:.12,o=i?.09:.1,s=e-(i?.62:.32),c=e-(i?.16:.13),l=G(1,0,0),u=t=>a+(o-a)*Math.min(1,Math.max(0,t/e)),d=(e,t,n,i,a)=>{r.mat=n,r.param=0;let o=G(0,e,0),s=G(0,t,0),c=(u(e)+u(t))/2;r.frame=n===W.sawn?he(o,s,l):null,ge(r,o,s,c,c,a,i,l),r.frame=null};if(d(-.15,.06,W.sawn,K(ze,.55),.008),d(.06,s,W.sawn,ze,.008),d(s,c,W.paint,Be,.008),d(c,e,W.paint,Ve,.012),i){r.mat=W.soft;let e=-n,t=c-.02,i=t-.42,a=u(t)/2*e,o=G(0,(i+t)/2-.06,(.7+u(t)/2)*e),s=(e,n)=>{let r=t+(o.y-t)*e,s=r+(i+(o.y-i)*e-r)*n,c=a+(o.z-a)*e,l=Math.sin(e*7+n*2)*.025*e;return G(l,s,c)};for(let e=0;e<6;e++){let t=e/6,n=(e+1)/6,i=q(Be,Ve,+(t>.8)),a=q(Be,Ve,+(n>.85));r.sheet(s(t,0),s(n,0),s(t,1),i,a,i,.8),r.sheet(s(n,0),s(n,1),s(t,1),a,a,i,.8)}}return r}var Ue=e=>{let t=Math.sin(e*127.1+311.7)*43758.5453;return t-Math.floor(t)};function We(e){switch(e){case W.bark:case W.peeled:case W.soil:case W.soft:return Math.cos(62*Math.PI/180);case W.rock:case W.torn:return Math.cos(38*Math.PI/180);default:return Math.cos(22*Math.PI/180)}}var Ge=new Set([W.bark,W.peeled,W.sawn,W.end,W.torn,W.soil,W.rock]);function Ke(e,t,n){let r=e.getAttribute(`position`),i=e.getAttribute(`color`),a=e.getAttribute(`sway`),o=r.count/3,s=r.count,c=new Float32Array(s*3),l=new Float32Array(s*3),u=new Float32Array(s*2),d=new Float32Array(s*2),f=t.local,p=new Float32Array(o*3);for(let e=0;e<o;e++){let t=e*3,n=r.getX(t),i=r.getY(t),a=r.getZ(t),o=r.getX(t+1)-n,s=r.getY(t+1)-i,c=r.getZ(t+1)-a,l=r.getX(t+2)-n,u=r.getY(t+2)-i,d=r.getZ(t+2)-a;p[e*3]=s*d-c*u,p[e*3+1]=c*l-o*d,p[e*3+2]=o*u-s*l}let m=(e,t)=>{let n=p[e*3],r=p[e*3+1],i=p[e*3+2],a=Math.hypot(n,r,i)||1;t[0]=n/a,t[1]=r/a,t[2]=i/a},h=(e,t)=>`${Math.round(r.getX(e)*2e3)},${Math.round(r.getY(e)*2e3)},${Math.round(r.getZ(e)*2e3)},${t}`,g=new Map;for(let e=0;e<o;e++){let n=Math.floor(t.mat[e]),r=n===W.peeled?W.bark:n;for(let t=0;t<3;t++){let n=h(e*3+t,r),i=g.get(n);i?i.push(e):g.set(n,[e])}}let _=[0,0,0],v=[0,0,0];for(let e=0;e<o;e++){let n=Math.floor(t.mat[e]),r=n===W.peeled?W.bark:n,i=We(n);m(e,_);for(let t=0;t<3;t++){let n=e*3+t,a=0,o=0,s=0;for(let e of g.get(h(n,r)))m(e,v),_[0]*v[0]+_[1]*v[1]+_[2]*v[2]<i||(a+=p[e*3],o+=p[e*3+1],s+=p[e*3+2]);let l=Math.hypot(a,o,s)||1;c[n*3]=a/l,c[n*3+1]=o/l,c[n*3+2]=s/l}}let y=new Map;for(let e=0;e<s;e++){let n=Math.floor(t.mat[Math.floor(e/3)]);if(!Ge.has(n))continue;let r=y.get(n)??[0,0,0,0];r[0]+=i.getX(e),r[1]+=i.getY(e),r[2]+=i.getZ(e),r[3]++,y.set(n,r)}for(let e=0;e<s;e++){let n=Math.floor(t.mat[Math.floor(e/3)]),r=y.get(n);if(!r||!Ge.has(n)){l[e*3]=i.getX(e),l[e*3+1]=i.getY(e),l[e*3+2]=i.getZ(e);continue}let a=r[0]/r[3]||1,o=r[1]/r[3]||1,s=r[2]/r[3]||1,c=i.getX(e)/a,u=i.getY(e)/o,d=i.getZ(e)/s,f=(c+u+d)/3,p=n===W.soil?.5:.2,m=e=>Math.min(1.5,Math.max(.5,e));l[e*3]=m(f+(c-f)*p),l[e*3+1]=m(f+(u-f)*p),l[e*3+2]=m(f+(d-f)*p)}let b=new Map;for(let e=0;e<o;e++){if(Math.floor(t.mat[e])!==W.end)continue;let n=t.part[e],r=b.get(n)??0;for(let t=0;t<3;t++)r=Math.max(r,Math.hypot(f[e*9+t*3],f[e*9+t*3+1]));b.set(n,r)}let x=[0,0,0],S=[0,0,0],C=[0,0,0];for(let e=0;e<o;e++){let r=Math.floor(t.mat[e]),i=t.param[e];for(let t=0;t<3;t++)x[t]=f[e*9+t*3],S[t]=f[e*9+t*3+1],C[t]=f[e*9+t*3+2];let a=x[1]-x[0],o=S[1]-S[0],s=C[1]-C[0],c=x[2]-x[0],p=S[2]-S[0],m=C[2]-C[0],h=Math.abs(o*m-s*p),g=Math.abs(s*c-a*m),_=Math.abs(a*p-o*c),v=t.part[e],y=Ue(v)*7,b=Ue(v+.37)*7,w=.08+Ue(v+.71)*.3,T=(Ue(v+.13)-.5)*.3;r===W.sawn&&h>g&&h>_&&(r=W.end);for(let a=0;a<3;a++){let o=e*3+a,s=0,c=0,f=i,p=x[a],m=S[a],v=C[a];switch(Math.floor(t.mat[e])){case W.bark:case W.peeled:{let e=n.bark;s=p*(v>e*.6?Math.max(1,Math.round(v/e))*e:v),c=m;break}case W.sawn:r===W.end?(s=m+w,c=v+T):(s=(g>_?v:m)+y,c=p+b,f=g>_&&g>h?i*(1-Math.min(1,Math.max(0,(Math.abs(p)-.22)/.35))):0);break;case W.end:s=p,c=m;break;case W.torn:s=h>_?v:p,c=m;break;default:h>=g&&h>=_?(s=v,c=m):g>=_?(s=p,c=v):(s=p,c=m)}if(u[o*2]=s,u[o*2+1]=c,r===W.end){let n=Math.floor(t.mat[e])===W.sawn?.5:+(p*p+m*m>1e-8);l[o*3]=n,l[o*3+1]=n,l[o*3+2]=n}d[o*2]=r,d[o*2+1]=f}}let w=new R;return w.setAttribute(`position`,new P(new Float32Array(r.array),3)),w.setAttribute(`normal`,new P(c,3)),w.setAttribute(`color`,new P(l,3)),w.setAttribute(`sway`,a?new P(new Float32Array(a.array),1):new P(new Float32Array(s),1)),w.setAttribute(`flUv`,new P(u,2)),w.setAttribute(`flMat`,new P(d,2)),w.computeBoundingSphere(),w}var qe=new Set([`forkSign`,`coursePost`,`warningSign`,`fenceSection`,`crashPad`,`checkpointFlag`]);function Je(t,n){let r=t.visual;return r?r.type===`prop`?e[n].some(e=>e.id===r.set&&e.category===`deadwood`):r.type===`structure`||r.type===`furniture`&&qe.has(r.kind):!1}var Ye=e=>({groupDraws:e.groupDraws,close:e.propClose,near:e.propNear,mid:e.propMid,far:e.propFar,shadow:e.propShadow,shadowFar:e.propShadowFar,range:1e6,cull:e.propCull,thin:e.propThin});function Xe(e,t,r,i,s,c){let d=[],p=[],m=[],h=e=>{let{geometry:t,tags:n}=e.buildTagged(),r=Ke(t,n,c);return t.dispose(),m.push(r),d.push(r),p.push(r.boundingSphere.clone()),d.length-1},_=new Map,v=(t,n)=>{let r=`${t}/${n}`;if(_.has(r))return _.get(r)??null;let i=Re(e.biome,e.seed,t,n,!1,Pe),a=Re(e.biome,e.seed,t,n,!1,Fe),o=Re(e.biome,e.seed,t,n,!0,Ie),s=i&&a&&o?{near:h(i),mid:h(a),far:h(o)}:null;return _.set(r,s),s},y=new ne,b=new L,x=new L,S=new L,C=[],w=(e,t,n,r,i=1)=>{let a=p[t];S.copy(a.center).applyMatrix4(e),C.push({matrix:e,x:S.x,y:S.y,z:S.z,radius:a.radius*i+.4,near:t,mid:n,far:r,horizon:r,castsShadow:!0})},T=(e,t)=>{let n=e.rotation;return y.set(n.x,n.y,n.z,n.w).normalize(),b.set(e.position.x,e.position.y,e.position.z),x.set(t,t,t),new ee().compose(b,y,x)},E=new Map,D=new Set((e.features??[]).filter(e=>e.kind===`drop`).map(e=>`sign:${e.id}`)),O=0;for(let r of t){let t=r.visual;if(!t||!Je(r,e.biome))continue;let i=r.rotation;if(Number.isFinite(r.position.x+r.position.y+r.position.z+i.x+i.y+i.z+i.w)){if(t.type===`prop`){let e=v(t.set,t.variant);if(!e)continue;w(T(r,r.scale),e.near,e.mid,e.far,r.scale)}else if(t.type===`structure`){let a=new ne(i.x,i.y,i.z,i.w).normalize(),o=new L,s=h(Le(Pe,()=>n(t.structure,{groundYAt:t=>(o.set(t,0,0).applyQuaternion(a),pe(e.terrain,r.position.x+o.x,r.position.z+o.z)-r.position.y),laneZAt:()=>0,biome:e.biome,seed:e.seed,detail:!0})));w(T(r,1),s,s,s)}else if(t.type===`furniture`){let n=t.kind,i=n===`forkSign`?t.arrows:void 0,a=n===`warningSign`&&D.has(r.id),o=f(n,i)+(a?`:drop`:``),s=E.get(o);s===void 0&&(s=h(Le(Pe,()=>g(n,{biome:e.biome,seed:e.seed,arrows:n===`forkSign`?u(i):void 0,...a?{symbol:`drop`}:{}}))),E.set(o,s)),w(T(r,r.scale),s,s,s,r.scale)}else continue;O++}}let te=new Map,k=0;for(let t of l(e)){let e=Math.round(t.height*20)/20,n=`${t.kind}:${e}:${t.kind===`pole`?t.side:0}`,r=te.get(n);r===void 0&&(r=h(Le(Pe,()=>He(e,t.kind,t.side))),te.set(n,r));let i=o(t,new ee),a=p[r];S.copy(a.center).applyMatrix4(i),C.push({matrix:i,x:S.x,y:S.y,z:S.z,radius:a.radius+.9,near:r,mid:r,far:r,horizon:r,castsShadow:!0}),k++}let A=a(d,C,r,i,24,Ye(s));A.mesh.name=`forest-built`,A.mesh.userData.cellBatch=A,C.length=0;for(let e of m)e.dispose();return{batch:A,count:O,stakes:k,dispose(){A.dispose()}}}function Ze(e){return Ye(e)}var Qe=`vec3( 0.3, 0.55, 0.15 )`,$e=`
varying vec2 vFlUv;
varying vec2 vFlMat;
uniform sampler2D tFlBarkCR;
uniform sampler2D tFlBarkNH;
uniform sampler2D tFlWoodCR;
uniform sampler2D tFlWoodNH;
uniform sampler2D tFlRockCR;
uniform sampler2D tFlRockNH;
uniform sampler2D tFlSoil;
uniform vec4 uFlTiles;
uniform vec3 uFlBarkGain;
uniform vec3 uFlWoodGain;
uniform vec3 uFlRockGain;
uniform float uFlRockMean;
uniform vec3 uFlMoss;
uniform vec4 uFlEnd;
float flRough = 0.85;
float flMetal = 0.0;
float flAO = 1.0;
vec3 flTN = vec3( 0.0, 0.0, 1.0 );
vec3 flNH( vec4 t, float k ) {
	
	vec2 xy = ( t.xy * 2.0 - 1.0 ) * vec2( 1.0, -1.0 ) * k;
	return normalize( vec3( xy, sqrt( max( 0.0, 1.0 - dot( xy, xy ) ) ) ) );
}
mat3 flFrame( vec3 N, vec3 p, vec2 uv ) {
	vec3 dp1 = dFdx( p );
	vec3 dp2 = dFdy( p );
	vec2 duv1 = dFdx( uv );
	vec2 duv2 = dFdy( uv );
	vec3 dp2perp = cross( dp2, N );
	vec3 dp1perp = cross( N, dp1 );
	vec3 T = dp2perp * duv1.x + dp1perp * duv2.x;
	vec3 B = dp2perp * duv1.y + dp1perp * duv2.y;
	float m = max( dot( T, T ), dot( B, B ) );
	float k = m > 0.0 ? inversesqrt( m ) : 0.0;
	return mat3( T * k, B * k, N );
}
float flHash( vec2 p ) {
	return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 );
}
`,et=`
{
	float flId = floor( vFlMat.x + 0.5 );
	float flP = vFlMat.y;
	vec2 uv = vFlUv;
	// How much this face looks up, in the world.
	float flUp = vNormal.x * viewMatrix[ 0 ][ 1 ] + vNormal.y * viewMatrix[ 1 ][ 1 ] + vNormal.z * viewMatrix[ 2 ][ 1 ];
	vec3 col = vColor.rgb;
	if ( flId == ${W.bark}.0 || flId == ${W.peeled}.0 ) {
		vec4 cr = texture2D( tFlBarkCR, uv / uFlTiles.x );
		vec4 nh = texture2D( tFlBarkNH, uv / uFlTiles.x );
		vec3 bark = cr.rgb * uFlBarkGain;
		if ( flId == ${W.peeled}.0 ) {
			// Peeled: the bark's relief, grey-brown wood without its furrows' dark.
			vec4 w = texture2D( tFlWoodCR, uv / uFlTiles.y );
			bark = mix( w.rgb * uFlWoodGain, bark, 0.25 );
		}
		col *= bark;
		flRough = mix( 0.86, 1.0, cr.a );
		flAO = mix( 1.0, nh.b, 0.85 );
		flTN = flNH( nh, 1.0 );
		// Moss: on what faces up, in cushions a hand or two across, thickest in the furrows.
		float patchy = texture2D( tFlRockNH, uv / 0.85 + 0.31 ).a;
		float fine = texture2D( tFlRockCR, uv / 0.23 + 0.7 ).g;
		float m = flP * smoothstep( 0.5, 0.72, flUp * 0.45 + 0.28 + ( patchy - 0.5 ) * 1.5 + ( 0.5 - nh.a ) * 0.5 );
		vec3 moss = uFlMoss * ( 0.55 + 0.9 * patchy ) * ( 0.7 + 3.0 * fine );
		col = mix( col, moss, m );
		flRough = mix( flRough, 1.0, m );
		flAO = mix( flAO, 1.0, m * 0.5 );
		flTN = normalize( mix( flTN, vec3( 0.0, 0.0, 1.0 ), m * 0.85 ) );
	} else if ( flId == ${W.end}.0 ) {
		// The cut. vColor.r: 0 at the pith, 1 at the bark (0.5 across a board's end).
		float rim = vColor.r;
		float r = length( uv );
		float a = atan( uv.y, uv.x );
		vec4 grain = texture2D( tFlWoodCR, uv / uFlTiles.y * 1.7 );
		vec4 gnh = texture2D( tFlWoodNH, uv / uFlTiles.y * 1.7 );
		float wob = 0.0035 * sin( a * 5.0 + r * 37.0 ) + 0.002 * sin( a * 13.0 - r * 71.0 ) + ( grain.a - 0.5 ) * 0.003;
		// Years, a few millimetres each (they fade to their mean where they would shimmer)...
		float rings = ( r + wob ) / uFlEnd.x;
		float f = fract( rings );
		float late = smoothstep( 0.5, 0.82, f ) * ( 1.0 - smoothstep( 0.86, 1.0, f ) );
		float sharp = 1.0 - smoothstep( 0.25, 0.75, fwidth( rings ) );
		late = mix( 0.3, late, sharp );
		// ...in bands of good and lean years, centimetres wide, that read from metres away.
		float years = ( r + wob * 2.0 ) / ( uFlEnd.x * 6.1 );
		float lean = smoothstep( 0.45, 0.95, sin( years * 6.2832 + sin( years * 1.7 ) * 1.2 ) * 0.5 + 0.5 );
		late = clamp( late * 0.55 + lean * 0.7, 0.0, 1.0 );
		vec3 fresh = mix( vec3( 0.42, 0.27, 0.13 ), vec3( 0.2, 0.11, 0.045 ), late );
		// Weathered: grey-brown, the latewood dark.
		vec3 old = mix( vec3( 0.21, 0.18, 0.14 ), vec3( 0.085, 0.068, 0.05 ), late );
		vec3 wood = mix( fresh, old, clamp( flP, 0.0, 1.0 ) );
		// Heartwood darker and warmer than the sapwood ring round it, a dark line between.
		float sap = smoothstep( 0.66, 0.74, rim );
		wood *= mix( vec3( 0.8, 0.72, 0.64 ), vec3( 1.15, 1.1, 1.02 ), sap );
		wood *= 1.0 - 0.3 * ( smoothstep( 0.6, 0.68, rim ) - smoothstep( 0.68, 0.74, rim ) );
		float g = dot( grain.rgb, ${Qe} ) / max( 0.02, dot( uFlWoodGain, ${Qe} ) * 0.2 );
		wood *= mix( 1.0, clamp( g, 0.6, 1.4 ), 0.18 );
		// Checks: cracks running in from the bark, wider toward it.
		float c = abs( sin( a * 3.5 + 1.7 + 1.6 * sin( r * 11.0 ) + grain.a ) );
		float width = 0.06 * smoothstep( 0.25, 0.95, rim );
		float crack = ( 1.0 - smoothstep( 0.0, max( 0.003, width ), c ) ) * smoothstep( 0.3, 0.6, rim ) * step( rim, 0.94 );
		// The bark round the cut.
		float barkRim = smoothstep( 0.925, 0.955, rim );
		vec4 bcr = texture2D( tFlBarkCR, vec2( a * 0.15, r * 4.0 ) );
		// The pith.
		float pith = 1.0 - smoothstep( 0.04, 0.1, rim );
		vec3 cut = wood * ( 1.0 - 0.8 * crack ) * ( 1.0 - 0.35 * pith );
		col = mix( cut, bcr.rgb * uFlBarkGain * 0.55, barkRim );
		flRough = mix( 0.86, 0.95, barkRim );
		flAO = mix( 1.0, gnh.b, 0.5 ) * ( 1.0 - 0.75 * crack );
		vec2 ringSlope = vec2( cos( a ), sin( a ) ) * ( sin( f * 6.2832 ) * 0.25 * sharp * flP );
		// The saw's kerf: faint parallel arcs across the cut.
		float kerf = dot( uv, vec2( 0.8, 0.6 ) ) + 0.6 * dot( uv, uv );
		float kf = 1.0 - smoothstep( 0.3, 0.8, fwidth( kerf / 0.011 ) );
		vec2 kerfSlope = vec2( 0.8, 0.6 ) * sin( kerf / 0.011 * 6.2832 ) * 0.18 * kf * ( 1.0 - barkRim );
		flTN = normalize( flNH( gnh, 0.6 ) + vec3( ringSlope + kerfSlope, 0.0 ) );
		// An old cut takes lichen and moss in patches.
		float lichen = smoothstep( 0.72, 0.9, texture2D( tFlRockNH, uv / 0.9 + 0.6 ).a + flP * 0.15 ) * flP * ( 1.0 - barkRim );
		col = mix( col, uFlMoss * 1.1, lichen * 0.5 );
	} else if ( flId == ${W.sawn}.0 ) {
		// (Long-grained: the scan stretched twice along the grain, so it repeats half as often.)
		vec2 wuv = uv / uFlTiles.y * vec2( 1.0, 0.5 );
		vec4 cr = texture2D( tFlWoodCR, wuv );
		vec4 nh = texture2D( tFlWoodNH, wuv );
		col *= cr.rgb * uFlWoodGain;
		flRough = mix( 0.7, 1.0, cr.a );
		flAO = mix( 1.0, nh.b, 0.8 );
		flTN = flNH( nh, 1.2 );
		// Worn by tyres: earth in the grain, the grain's ridges polished paler.
		if ( flP > 0.0 ) {
			vec3 dirt = texture2D( tFlSoil, uv / uFlTiles.w ).rgb * vec3( 1.25, 1.15, 1.0 );
			float spread = smoothstep( 0.25, 0.8, flP + ( nh.a - 0.5 ) * 0.9 );
			col = mix( col, dirt, spread * 0.75 );
			flRough = mix( flRough, 0.95, spread );
			flTN = normalize( mix( flTN, vec3( 0.0, 0.0, 1.0 ), spread * 0.5 ) );
		}
	} else if ( flId == ${W.torn}.0 ) {
		vec4 cr = texture2D( tFlWoodCR, uv / uFlTiles.y * 0.8 );
		vec4 nh = texture2D( tFlWoodNH, uv / uFlTiles.y * 0.8 );
		vec3 torn = mix( vec3( 0.46, 0.33, 0.2 ), vec3( 0.2, 0.14, 0.09 ), clamp( flP, 0.0, 1.0 ) * 0.7 );
		col = torn * ( 0.55 + 3.0 * dot( cr.rgb, ${Qe} ) );
		flRough = 0.92;
		flAO = nh.b;
		flTN = flNH( nh, 1.6 );
	} else if ( flId == ${W.paint}.0 ) {
		// Paint on a plate: its own colour, the board's grain faintly under it, a satin sheen,
		// and grime where water runs down it.
		vec4 cr = texture2D( tFlWoodCR, uv / uFlTiles.y );
		vec4 nh = texture2D( tFlWoodNH, uv / uFlTiles.y );
		float g = dot( cr.rgb, ${Qe} ) / 0.18;
		// (Paint is never as white as a colour value: about 0.8 at best.)
		col = min( col, vec3( 0.8 ) ) * mix( 1.0, clamp( g, 0.6, 1.3 ), 0.16 );
		// Sun-faded: a little of its colour gone.
		col = mix( vec3( dot( col, ${Qe} ) ), col, 0.82 );
		// Weathering: streaks where rain runs down the plate, a film of dust in patches.
		float streak = texture2D( tFlRockNH, vec2( uv.x * 2.3, uv.y * 0.25 ) + 0.17 ).a;
		float grime = smoothstep( 0.5, 0.9, streak ) * 0.7 + smoothstep( 0.62, 0.95, texture2D( tFlRockNH, uv * 0.6 ).a ) * 0.5;
		col *= 1.0 - 0.22 * grime;
		col = mix( col, vec3( 0.2, 0.17, 0.12 ), 0.08 * grime );
		flRough = 0.42 + 0.3 * grime;
		flAO = mix( 1.0, nh.b, 0.3 );
		flTN = flNH( nh, 0.25 );
	} else if ( flId == ${W.metal}.0 ) {
		vec4 nh = texture2D( tFlRockNH, uv * 1.7 );
		col = col * 1.1 * ( 0.85 + 0.3 * nh.a );
		flMetal = 0.75;
		flRough = 0.32 + 0.3 * nh.a;
		flTN = flNH( nh, 0.15 );
	} else if ( flId == ${W.soil}.0 ) {
		vec3 s = texture2D( tFlSoil, uv / uFlTiles.w ).rgb;
		col *= s * 1.4;
		flRough = 0.97;
	} else if ( flId == ${W.rock}.0 ) {
		vec4 cr = texture2D( tFlRockCR, uv / uFlTiles.z );
		vec4 nh = texture2D( tFlRockNH, uv / uFlTiles.z );
		// The palette's rock grey, as the scanned rocks around it are graded (\`real/forest.ts\`):
		// the scan gives its grain, not its colour (its lichen is white on red-brown).
		// (From a blurrier level: its white lichen speckle would read as camouflage.)
		vec3 soft = texture2D( tFlRockCR, uv / uFlTiles.z, 3.0 ).rgb;
		float grain = clamp( mix( 1.0, dot( soft, ${Qe} ) / uFlRockMean, 0.4 ), 0.65, 1.35 );
		col *= uFlRockGain * grain;
		flRough = mix( 0.7, 1.0, cr.a );
		flAO = mix( 1.0, nh.b, 0.9 );
		flTN = flNH( nh, 1.3 );
		// Moss off the ridden line: where wheels run the build left the stone paler (its tint
		// above 1), and none grows there.
		float worn = smoothstep( 1.02, 1.18, dot( vColor.rgb, vec3( 0.333 ) ) );
		float m = flP * ( 1.0 - worn ) * smoothstep( 0.5, 0.8, flUp * 0.6 + 0.35 + ( nh.a - 0.5 ) * 0.8 );
		col = mix( col, uFlMoss * ( 0.7 + 0.6 * nh.a ), m * 0.85 );
		flRough = mix( flRough, 1.0, m );
	} else if ( flId == ${W.soft}.0 ) {
		flRough = 0.7;
	}
	diffuseColor.rgb = col;
}
`;function tt(e,t,n){let r=new w({color:16777215,roughness:.85,metalness:0,vertexColors:!0});r.name=`forest-built`,c(r,t,`fall-line-forest-built`,!0);let i={tFlBarkCR:{value:e.cr(`bark`)},tFlBarkNH:{value:e.nh(`bark`)},tFlWoodCR:{value:e.cr(`wood`)},tFlWoodNH:{value:e.nh(`wood`)},tFlRockCR:{value:e.cr(`rock`)},tFlRockNH:{value:e.nh(`rock`)},tFlSoil:{value:n.soil},uFlTiles:{value:new I(e.metres(`bark`),e.metres(`wood`),e.metres(`rock`),n.soilMetres)},uFlBarkGain:{value:new L(1.45,1.38,1.3)},uFlWoodGain:{value:new L(1.75,1.62,1.45)},uFlRockGain:{value:new L(.155,.152,.148)},uFlRockMean:{value:Math.max(.01,.3*e.mean(`rock`)[0]+.55*e.mean(`rock`)[1]+.15*e.mean(`rock`)[2])},uFlMoss:{value:new M(4020764)},uFlEnd:{value:new I(.0042,0,0,0)}},a=r.onBeforeCompile;return r.onBeforeCompile=(e,t)=>{a.call(r,e,t),Object.assign(e.uniforms,i),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec2 flUv;
attribute vec2 flMat;
varying vec2 vFlUv;
varying vec2 vFlMat;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
	vFlUv = flUv;
	vFlMat = flMat;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\n${$e}`).replace(`#include <map_fragment>`,et).replace(`#include <color_fragment>`,``).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
	roughnessFactor = flRough;`).replace(`#include <metalnessmap_fragment>`,`#include <metalnessmap_fragment>
	metalnessFactor = flMetal;`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
	normal = normalize( flFrame( normal, -vViewPosition, vFlUv ) * flTN );`).replace(`#include <aomap_fragment>`,`#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= flAO;
	reflectedLight.indirectSpecular *= flAO;
	reflectedLight.directDiffuse *= mix( 1.0, flAO, 0.5 );`)},r}function nt(e){let t=[1/0,1/0,1/0],n=[-1/0,-1/0,-1/0];for(let r=0;r+2<e.length;r+=3)for(let i=0;i<3;i++){let a=e[r+i];a<t[i]&&(t[i]=a),a>n[i]&&(n[i]=a)}return{min:t,max:n}}function rt(e){return{min:[e.min[2],e.min[1],-e.max[0]],max:[e.max[2],e.max[1],-e.min[0]]}}function it(e,t,n){let r=[];for(let n=0;n<t.length;n++)for(let i of[!1,!0]){let a=i?rt(t[n]):t[n],o=[1,1,1],s=[0,0,0];for(let t=0;t<3;t++){let n=Math.max(1e-4,a.max[t]-a.min[t]),r=Math.max(1e-4,e.max[t]-e.min[t]);o[t]=r/n,s[t]=e.min[t]-a.min[t]*r/n}r.push({variant:n,turned:i,scale:o,offset:s,stretch:Math.max(...o)/Math.min(...o)})}r.sort((e,t)=>e.stretch-t.stretch);let i=r[0].stretch,a=r.filter(e=>e.stretch<=i*1.17);return a[Math.abs(Math.floor(n))%a.length]}var at=[];for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++)for(let n=-1;n<=1;n++){let r=Math.hypot(e,t,n);r>0&&at.push([e/r,t/r,n/r])}var ot={spruce:`spruce`,fir:`spruce`,pine:`pine`,beech:`pine`,birch:`slim`,sapling:`young`};function Y(e,t){let n=e.onBeforeCompile;e.onBeforeCompile=(r,i)=>{n.call(e,r,i),t(r)}}var X={plain:0,bare:1,beck:2,beckWet:3};function Z(e,t,n){let r=e.getIndex()?e.toNonIndexed():e.clone();for(let e of Object.keys(r.attributes))e!==`position`&&e!==`normal`&&e!==`uv`&&r.deleteAttribute(e);let i=r.getAttribute(`position`),a=new Float32Array(i.count);for(let e=0;e<i.count;e++)a[e]=t(i.getX(e),i.getY(e),i.getZ(e));if(r.setAttribute(`sway`,new P(a,1)),n){let e=new Float32Array(i.count*3),t=[1,1,1];for(let r=0;r<i.count;r++)typeof n==`function`&&n(i.getX(r),i.getY(r),i.getZ(r),t),e.set(typeof n==`function`?t:n,r*3);r.setAttribute(`color`,new P(e,3))}return r.computeBoundingSphere(),r}function st(e){let t=new R;return t.setAttribute(`position`,new P(new Float32Array(9),3)),t.setAttribute(`normal`,new P(new Float32Array([0,1,0,0,1,0,0,1,0]),3)),t.setAttribute(`uv`,new P(new Float32Array(6),2)),t.setAttribute(`sway`,new P(new Float32Array(3),1)),e&&t.setAttribute(`color`,new P(new Float32Array(9),3)),t.computeBoundingSphere(),t}var ct=(e,t=!1,n=!1)=>({groupDraws:e.groupDraws,near:t&&n&&e.forest.seasonalNear!==null?e.forest.seasonalNear:t?Math.max(6,e.propClose):e.propNear,mid:t&&n&&e.forest.seasonalMid!==null?e.forest.seasonalMid:e.propMid,far:e.propFar,shadow:e.propShadow,shadowFar:t&&e.propShadowFar,range:1e6,cull:e.propCull,thin:e.propThin}),Q={spruce:new M(`#1f4d3a`),leaf:new M(`#3f7d4b`),moss:new M(`#7da453`),fern:new M(`#9bc53d`),bark:new M(`#4a3426`),rock:new M(`#7c8591`)},lt=`vec3( 0.3, 0.55, 0.15 )`,ut=e=>.3*e[0]+.55*e[1]+.15*e[2],$=e=>`vec3( ${e.r.toFixed(4)}, ${e.g.toFixed(4)}, ${e.b.toFixed(4)} )`;function dt(e,n,r,o,s=!1,l=null,u=null){let d=s&&u?_e(u,n,r):null,f=n.uniforms,p=l?tt(l,f,{soil:e.texture(`trail-col`),soilMetres:2}):null,h=o?`-palette`:``,g=e=>t=>{t.fragmentShader=t.fragmentShader.replace(`#include <color_fragment>`,e)},_=new ae(1,-1),v=new w({map:e.texture(`bark-col`),color:new M(2.3,2.1,1.9),normalMap:e.texture(`bark-nrm`),normalScale:new ae(2.2,-2.2),roughness:.93,metalness:0,vertexColors:!0});v.name=`real-bark`,c(v,f,`fall-line-real-bark${h}`,!0);let b=`{
	float flV = dot( diffuseColor.rgb, ${lt} ) / ${ut(e.mean(`bark-col`).map((e,t)=>e*[v.color.r,v.color.g,v.color.b][t])).toFixed(4)};
	diffuseColor.rgb = ${$(Q.bark)} * vColor.rgb * clamp( mix( 1.0, flV, 0.9 ), 0.3, 2.4 );
}`;o&&Y(v,g(b));let C=new w({map:e.texture(`bough-col`),color:new M(.5,.66,.5),alphaTest:.36,side:2,roughness:.74,metalness:0,vertexColors:o});C.name=`real-needles`,c(C,f,`fall-line-real-needles${h}`,!0,!0);let T=`{
	float flL = dot( diffuseColor.rgb, ${lt} );
	vec3 flTo = vColor.rgb * clamp( mix( 1.0, flL / ${ut(e.mean(`bough-col`).map((e,t)=>e*[C.color.r,C.color.g,C.color.b][t])).toFixed(4)}, 0.8 ), 0.25, 2.6 );
	diffuseColor.rgb = mix( flTo, diffuseColor.rgb / max( 1e-4, flL ) * dot( flTo, ${lt} ), 0.12 );
}`;o&&Y(C,g(T));let E=e=>t=>{t.fragmentShader=t.fragmentShader.replace(`#include <normal_fragment_begin>`,`#include <normal_fragment_begin>
	normal = normalize( vNormal );
	nonPerturbedNormal = normal;`).replace(`#include <lights_physical_fragment>`,`#include <lights_physical_fragment>
	material.specularColor *= ${e.toFixed(2)};
	material.specularF90 *= ${e.toFixed(2)};`)};Y(C,E(.2));let O=new D({depthPacking:A,map:e.texture(`bough-col`),alphaTest:.36,side:2});O.name=`real-needles-depth`,c(O,f,`fall-line-real-needles-depth`,!1);let k=new w({map:e.texture(`rock-col`),normalMap:e.texture(`rock-nrm`),normalScale:_,aoMap:e.texture(`rock-arm`),roughnessMap:e.texture(`rock-arm`),roughness:1,metalness:0,vertexColors:!0});k.name=`real-rock`,c(k,f,`fall-line-real-rock${h}`,!0),Y(k,g(o?`float flBeckWet = 0.0;
{
	float flBare = step( 1.2, vColor.r );
	vec3 flScan = diffuseColor.rgb;
	float flV = dot( flScan, ${lt} ) / 0.085;
	float flGrain = clamp( mix( 1.0, flV, 0.85 ), 0.3, 2.4 );
	float flUp = vNormal.x * viewMatrix[ 0 ][ 1 ] + vNormal.y * viewMatrix[ 1 ][ 1 ] + vNormal.z * viewMatrix[ 2 ][ 1 ];
	float flGreen = smoothstep( -0.04, 0.2, ( flScan.g - flScan.r ) / max( 1e-3, flScan.g + flScan.r ) );
	float flMoss = ( 1.0 - flBare ) * smoothstep( 0.2, 0.75, flUp ) * mix( 0.35, 1.0, flGreen );
	vec3 flRock = ${$(Q.rock)} * flGrain * mix( 0.8, 1.2, flBare );
	vec3 flOut = mix( flRock, ${$(Q.moss)} * flGrain * 0.8, flMoss * 0.85 );
	float flBeck = 1.0 - step( 0.9, vColor.r );
	float flWet = flBeck * ( 1.0 - vColor.g );
	vec3 flWarm = ${$(Q.rock)} * vec3( 1.13, 1.02, 0.86 ) * flGrain;
	float flBeckMoss = smoothstep( 0.3, 0.8, flUp ) * ( 1.0 - flWet ) * mix( 0.55, 1.0, flGreen );
	vec3 flBeckRock = mix( flWarm, ${$(Q.moss)} * flGrain * 0.8, flBeckMoss * 0.8 );
	flBeckRock *= 1.0 - 0.62 * flWet;
	diffuseColor.rgb = mix( flOut, flBeckRock, flBeck );
	flBeckWet = flWet;
}`:`float flBeckWet = 0.0;
	float flBare = step( 1.2, vColor.r );
	vec3 flTint = mix( vColor.rgb, vec3( 1.0 ), max( flBare, 1.0 - step( 0.9, vColor.r ) ) );
	diffuseColor.rgb *= flTint;
	float flGrey = dot( diffuseColor.rgb, ${lt} );
	diffuseColor.rgb = mix( diffuseColor.rgb, ( flGrey * 2.6 + 0.05 ) * vec3( 0.96, 0.99, 1.05 ), flBare * 0.8 );`)),Y(k,e=>{e.fragmentShader=e.fragmentShader.replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
	roughnessFactor = mix( roughnessFactor, 0.25, flBeckWet );`)});let N=new w({map:e.texture(`fern-col`),alphaTest:.4,side:2,roughness:.66,metalness:0});N.name=`real-fern`,N.defines={...N.defines,FL_COVER:``},c(N,f,`fall-line-real-fern${h}`,!0,!0),o&&Y(N,g(`{
	float flV = dot( diffuseColor.rgb, ${lt} ) / ${ut(e.mean(`fern-col`)).toFixed(4)};
	diffuseColor.rgb = mix( ${$(Q.leaf)}, ${$(Q.fern)}, clamp( flV * 0.5, 0.0, 1.0 ) ) * clamp( mix( 1.0, flV, 0.7 ), 0.35, 2.0 );
}`));let oe=[],F=e=>(oe.push(e),e),I=[F(st(!0))],ce=[F(st(o))],de=[F(st(!1))],z=new Map;for(let t of e.manifest.trees){let{height:n,crown:r}=t,i=(e,t,i)=>.12*(t/n)**2+.5*Math.min(1,Math.hypot(e,i)/r)*(t/n),a=(e,t,i)=>.18+.7*Math.min(1,Math.hypot(e,i)/r)*(.4+t/n*.6),s=(e,t,n,i)=>{let a=Math.exp(-Math.max(0,t)/.9),o=Math.min(1,Math.hypot(e,n)/(r*.5)),s=.92+.14*Math.sin(t*1.7+e*3.1+n*2.3);i[0]=(1-.32*a+.12*o)*s,i[1]=(1-.12*a+.12*o)*s,i[2]=(1-.3*a+.16*o)*s},c=t.name===`spruce`?0:t.name===`pine`?.22:.4,l=o?(e,t,i,a)=>{let o=Math.min(1,Math.hypot(e,i)/r),s=Math.min(1,Math.max(0,t/n)),l=.5+.5*Math.sin(e*2.9+t*1.3+i*3.7),u=Math.min(1,c+.5*o*(.35+.65*s)+.14*l),d=.9+.2*l;a[0]=(Q.spruce.r+(Q.leaf.r-Q.spruce.r)*u)*d,a[1]=(Q.spruce.g+(Q.leaf.g-Q.spruce.g)*u)*d,a[2]=(Q.spruce.b+(Q.leaf.b-Q.spruce.b)*u)*d}:void 0,u=(e,t)=>e.push(F(t))-1;z.set(t.name,{entry:t,bark:[u(I,Z(e.geometry(`tree_${t.name}_lod0_bark`),i,s)),u(I,Z(e.geometry(`tree_${t.name}_lod1_bark`),i,s))],leaf:[u(ce,Z(e.geometry(`tree_${t.name}_lod0_leaf`),a,l)),u(ce,Z(e.geometry(`tree_${t.name}_lod1_leaf`),a,l))],card:0,shadow:(()=>{let e=[],i=new le(t.radius*.35,t.radius,n,5,1);i.translate(0,n/2,0),e.push(i);for(let t=0;t<3;t++){let i=new ie(r*(.95-t*.25),n*.45,6,1,!0);i.translate(0,n*(.43+t*.2),0),e.push(i)}let o=fe(e),s=Z(o,a,[1,1,1]);for(let t of e)t.dispose();return o.dispose(),u(I,s)})()})}let B=[...z.values()],V=new re(256*B.length,512,{depthBuffer:!0,generateMipmaps:!0,minFilter:se,magFilter:j});{let t=e=>(e.toneMapped=!1,e.fog=!1,e.onBeforeCompile=t=>{o&&g(e===i?b:T)(t),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vFlAt;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
	vFlAt = position;`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vFlAt;
uniform vec2 uFlCrown;`).replace(`#include <colorspace_fragment>`,`float flIn = clamp( length( vFlAt.xz ) / uFlCrown.x, 0.0, 1.0 );
	float flUp = smoothstep( 0.2, 1.0, vFlAt.y / uFlCrown.y );
	gl_FragColor.rgb = sqrt( gl_FragColor.rgb * mix( 0.5, 1.0, flIn ) * mix( 0.6, 1.0, flUp ) * 0.85 );`),t.uniforms.uFlCrown=n},e),n={value:new ae(1,1)},i=new ue({map:e.texture(`bark-col`),color:v.color,vertexColors:!0}),a=new ue({map:e.texture(`bough-col`),color:C.color,alphaTest:.36,side:2,vertexColors:o});t(i),t(a);let s=new x,c=new y(new R,i),l=new y(new R,a);c.frustumCulled=!1,l.frustumCulled=!1,s.add(c,l);let u=new S,d={target:r.getRenderTarget(),clear:r.getClearColor(new M),alpha:r.getClearAlpha(),auto:r.autoClear,shadows:r.shadowMap.enabled};r.shadowMap.enabled=!1,r.setRenderTarget(V),r.setClearColor(new M(0,0,0),0),r.autoClear=!1,r.clear(),B.forEach((e,t)=>{let{height:i,crown:a}=e.entry;c.geometry=I[e.bark[0]],l.geometry=ce[e.leaf[0]],n.value.set(a,i),u.left=-a,u.right=a,u.bottom=0,u.top=i,u.near=.1,u.far=a*4+10,u.position.set(0,0,a*2+5),u.lookAt(0,0,0),u.updateProjectionMatrix(),u.updateMatrixWorld(!0),V.viewport.set(t*256,0,256,512),V.scissor.set(t*256,0,256,512),V.scissorTest=!0,r.setRenderTarget(V),r.render(s,u);let o=(t+.004)/B.length,d=(t+.996)/B.length,f=[],p=[],m=[],h=[],g=(e,t,n,r)=>{f.push(e*a*r,n?i:0,t*a*r);let s=Math.hypot(.45,1);p.push(e*r*.45/s,1/s,t*r*.45/s),m.push(r<0?o:d,+!!n),h.push(n?.45:0)};for(let[e,t]of[[1,0],[0,1]])g(e,t,!1,-1),g(e,t,!1,1),g(e,t,!0,1),g(e,t,!1,-1),g(e,t,!0,1),g(e,t,!0,-1);let _=new R;_.setAttribute(`position`,new P(new Float32Array(f),3)),_.setAttribute(`normal`,new P(new Float32Array(p),3)),_.setAttribute(`uv`,new P(new Float32Array(m),2)),_.setAttribute(`sway`,new P(new Float32Array(h),1)),_.computeBoundingSphere(),e.card=de.push(F(_))-1}),V.scissorTest=!1,V.viewport.set(0,0,V.width,V.height),r.setRenderTarget(d.target),r.setClearColor(d.clear,d.alpha),r.autoClear=d.auto,r.shadowMap.enabled=d.shadows,i.dispose(),a.dispose()}let H=new w({map:V.texture,alphaTest:.34,side:2,roughness:.8,metalness:0});H.name=`real-tree-cards`,c(H,f,`fall-line-real-tree-cards${h}`,!0,!0),Y(H,e=>{E(0)(e),e.fragmentShader=e.fragmentShader.replace(`#include <map_fragment>`,`vec4 flPicture = texture2D( map, vMapUv );
	diffuseColor *= vec4( flPicture.rgb * flPicture.rgb, flPicture.a );`)});let pe=[],U=[],W=[],me=()=>0;e.manifest.rocks.forEach((t,n)=>{U.push({min:t.min,max:t.max});let r=t.min[1],i=Math.max(.001,t.max[1]-r),a=(e,t,n,a)=>{let o=Math.min(1,Math.max(0,((t-r)/i-.3)/.2));a[0]=.8,a[1]=o*o*(3-2*o),a[2]=1};W.push([0,1,2,3].map(t=>[0,1,2].map(r=>pe.push(F(Z(e.geometry(`rock${n}_lod${r}`),me,t===X.bare?[2,2,2]:t===X.beck?[.8,1,1]:t===X.beckWet?a:[1,1,1])))-1)))});let G={id:`fern`,category:`groundCover`,variants:e.manifest.ferns.map((t,n)=>{let r=Math.max(.05,t.max[1]),i=(e,t)=>Math.min(1,Math.max(0,t/r))*.5;return{geometry:F(Z(e.geometry(`fern${n}_lod0`),i)),geometryLow:F(Z(e.geometry(`fern${n}_lod1`),i)),radius:Math.max(-t.min[0],t.max[0],-t.min[2],t.max[2]),height:r}}),weight:1,scale:[.9,1.7],alignToSlope:!1,castsShadow:!1,altitude:[0,1],maxSlope:.7,trailClearance:.5},K=new ne,q=new L,he=new L,J=new ee,ge=new ee().makeRotationY(Math.PI/2);return{createSolids(e,r,i,o){let c=s&&t(e)&&r.biome===`forest`,u=c&&d!==null,f=c&&!u?Me(r,e.seed):null,h=[[],[],[]],g=[],_=[],y=[],b=c&&p?[]:null;e.solids.forEach((t,n)=>{let r=t.rotation,i=t.visual,a=Number.isFinite(t.position.x+t.position.y+t.position.z+r.x+r.y+r.z+r.w);if(u&&a&&t.kind===`tree`&&i?.type===`prop`){_.push(t);return}let c=a&&t.kind===`tree`&&i?.type===`prop`&&(!s||i.set!==`birch`&&i.set!==`beech`)?z.get(ot[i.set]??``):void 0;if(c){let e=t.collider,n=e.type===`capsule`||e.type===`cylinder`?e.radius:c.entry.radius,a=Math.min(1.3,Math.max(.72,n/c.entry.radius));K.set(r.x,r.y,r.z,r.w).normalize(),q.set(t.position.x,t.position.y,t.position.z),he.set(a,a,a);let o=new ee().compose(q,K,he),s=c.entry.height*a,l=i?.type===`prop`&&i.set!==`sapling`,u=(e,t,n,r)=>({matrix:o,x:q.x,y:q.y+s/2,z:q.z,radius:Math.hypot(s/2,c.entry.crown*a)+.4,near:e,mid:t,far:n,horizon:n,castsShadow:r,thin:l});h[0].push({...u(c.bark[0],c.bark[1],0,!0),shadow:c.shadow}),h[1].push({...u(c.leaf[0],c.leaf[1],0,!0),shadow:0}),h[2].push(u(0,0,c.card,!1))}else if(a&&t.kind===`rock`&&t.collider.type===`hull`){let i=it(nt(t.collider.points),U,n*7+3),a=!1;if(o){let n=e.terrain,r=Math.min(n.cols-1,Math.max(0,Math.round((t.position.x-n.originX)/n.cell))),i=Math.min(n.rows-1,Math.max(0,Math.round((t.position.z-n.originZ)/n.cell))),s=o.half[i*n.cols+r];a=s>0&&o.dist[i*n.cols+r]<s+.9}let s=t.id.startsWith(`beck:`)?t.surface===`wetRock`?X.beckWet:X.beck:a?X.bare:X.plain,c=W[i.variant][s];K.set(r.x,r.y,r.z,r.w).normalize(),q.set(t.position.x,t.position.y,t.position.z),he.set(1,1,1);let l=new ee().compose(q,K,he);J.makeScale(i.scale[0],i.scale[1],i.scale[2]),J.setPosition(i.offset[0]+t.colliderOffset.x,i.offset[1]+t.colliderOffset.y,i.offset[2]+t.colliderOffset.z),i.turned&&J.multiply(ge),l.multiply(J);let u=nt(t.collider.points),d=(u.min[0]+u.max[0])/2+t.colliderOffset.x,f=(u.min[1]+u.max[1])/2+t.colliderOffset.y,p=(u.min[2]+u.max[2])/2+t.colliderOffset.z;q.set(d,f,p).applyQuaternion(K),g.push({matrix:l,x:t.position.x+q.x,y:t.position.y+q.y,z:t.position.z+q.z,radius:Math.hypot(u.max[0]-u.min[0],u.max[1]-u.min[1],u.max[2]-u.min[2])/2+.2,near:c[0],mid:c[1],far:c[2],horizon:c[2],castsShadow:!0})}else b&&Je(t,e.biome)?b.push(t):y.push(t)});let x=b&&p&&l?Xe(e,b,p,n.solidsDepth,i,{bark:l.metres(`bark`),wood:l.metres(`wood`),rock:l.metres(`rock`),soil:2}):null,S=m(x?{...e,solids:y,features:[]}:{...e,solids:y},f??r,n.solids,n.solidsDepth,f?Ne(i):i,o,f?.treeLods);f?.dispose();let w=u?d.plant(_,i,e.trails):null,T=ct(i,s,c),E=a(pe,g,k,n.solidsDepth,24,ct(i,s));E.mesh.name=`real-rocks`;let D=w?[]:[a(I,h[0],v,n.solidsDepth,24,T),a(ce,h[1],C,O,24,T),a(de,h[2],H,null,24,T)],ne=[`real-bark`,`real-needles`,`real-tree-cards`],A=new te;A.name=`real-solids`,A.add(S.object),D.forEach((e,t)=>{e.mesh.name=ne[t],A.add(e.mesh)}),A.add(E.mesh);for(let e of w?.batches??[])A.add(e.mesh);x&&A.add(x.batch.mesh);let re=[S.batch,...D,E,...w?.batches??[],...x?[x.batch]:[]];return{batch:S.batch,object:A,count:S.count+(w?w.count:h[0].length)+g.length+(x?.count??0),stakes:S.stakes+(x?.stakes??0),get drawn(){return S.batch.drawn+(w?w.drawn:D[0].drawn)+E.drawn+(x?.batch.drawn??0)},get drawnTriangles(){let e=0;for(let t=0;t<re.length;t++)e+=re[t].drawnTriangles;return e},setShadowCentre(e){for(let t=0;t<re.length;t++)re[t].shadowCentre.copy(e)},setQuality(e){S.setQuality(f?Ne(e):e);for(let t of D)t.tiers=ct(e,s,c);E.tiers=ct(e,s),w?.setQuality(e),x&&(x.batch.tiers=Ze(e))},dispose(){S.dispose();for(let e of D)e.dispose();E.dispose(),w?.dispose(),x?.dispose()}}},createCover(e,t,n){return i(e,{biome:e.biome,sets:[G],dispose(){}},N,{...t,coverDensity:t.forest.fernDensity},n)},dispose(){for(let e of oe)e.dispose();for(let e of[v,C,O,k,N,H])e.dispose();p?.dispose(),V.dispose(),d?.dispose()}}}var ft=`./assets/real/`;async function pt(e){let t=await fetch(`${ft}trees/manifest.json`).catch(()=>null);if(!t?.ok)return null;let n=await t.json(),r=Math.min(8,e.capabilities.getMaxAnisotropy()),i=n.textureFormat===`ktx2`?new z().setTranscoderPath(`${ft}basis/`).detectSupport(e):null,a=new _,o=new Map,s=new Map,c=async([e,t])=>{let n=`${ft}trees/${t.file}`,s=i?await i.loadAsync(n):await a.loadAsync(n);s.flipY=!1,s.colorSpace=t.kind===`data`?``:v,s.wrapS=T,s.wrapT=T,s.anisotropy=r,s.magFilter=j,s.minFilter=se,s.name=`trees-${e}`,s.needsUpdate=!0,o.set(e,s)},l=new B().setMeshoptDecoder(de),u=async e=>{(await l.loadAsync(`${ft}trees/${e}`)).scene.traverse(e=>{let t=e;t.isMesh&&s.set(t.name,t.geometry)})};return await Promise.all([...Object.entries(n.textures).map(c),...Object.values(n.models).map(u)]),i?.dispose(),{manifest:n,texture(e){let t=o.get(e);if(!t)throw Error(`trees: no texture "${e}"`);return t},geometry(e){let t=s.get(e);if(!t)throw Error(`trees: no model "${e}"`);return t},has:e=>s.has(e),bytes:n.bytes,files:Object.keys(n.textures).length+Object.keys(n.models).length+1,dispose(){for(let e of o.values())e.dispose();for(let e of s.values())e.dispose()}}}var mt=`
uniform sampler2D uRealMask;
uniform sampler2D uRealNormal;
uniform sampler2D uTrailCol;
uniform sampler2D uTrailNrm;
uniform sampler2D uTrailArd;
uniform sampler2D uForestCol;
uniform sampler2D uForestNrm;
uniform sampler2D uForestArd;
uniform vec4 uRealGrid;
uniform vec2 uRealSize;
uniform vec3 uTrailMean;
uniform vec3 uForestMean;
uniform vec4 uRealTone;
uniform vec4 uRealTint;
uniform vec3 uTrailTint;
uniform sampler2D uRealBake;
uniform vec3 uRealPalette;
uniform sampler2D uFloorCanopy;
uniform vec4 uFloorGrid;
uniform vec4 uFloorTone;
uniform vec3 uFloorUnder;
uniform vec3 uFloorTop;
uniform sampler2D uFloorEdge;
uniform vec2 uFloorEdgeCode;
uniform vec3 uFloorLitter;
uniform vec3 uFloorSoil;
uniform sampler2D uFloorContact;
uniform vec4 uFloorContactGrid;
varying vec3 vRealPos;
varying float vSkirt;
varying vec3 vSkirtUp;
vec3 flRealNormalW;
float flRealRough;
float flRealAo;
const vec3 FL_LUMA = vec3( 0.3, 0.55, 0.15 );



vec4 flSmooth( sampler2D map, vec2 uv ) {
	vec2 st = uv * uRealSize - 0.5;
	vec2 cell = floor( st );
	vec2 f = st - cell;
	vec2 f2 = f * f;
	vec2 f3 = f2 * f;
	vec2 w0 = ( 1.0 - 3.0 * f + 3.0 * f2 - f3 ) / 6.0;
	vec2 w1 = ( 4.0 - 6.0 * f2 + 3.0 * f3 ) / 6.0;
	vec2 w3 = f3 / 6.0;
	vec2 w2 = 1.0 - w0 - w1 - w3;
	vec2 g0 = w0 + w1;
	vec2 g1 = w2 + w3;
	vec2 h0 = ( cell - 0.5 + w1 / g0 ) / uRealSize;
	vec2 h1 = ( cell + 1.5 + w3 / g1 ) / uRealSize;
	return ( texture2D( map, h0 ) * g0.x + texture2D( map, vec2( h1.x, h0.y ) ) * g1.x ) * g0.y
		+ ( texture2D( map, vec2( h0.x, h1.y ) ) * g0.x + texture2D( map, h1 ) * g1.x ) * g1.y;
}
`;function ht(e,t,n){let r=new Float32Array(Math.max(t,n)*3);for(let i=0;i<n;i++){for(let n=0;n<t;n++){let a=(i*t+Math.max(0,n-1))*4,o=(i*t+n)*4,s=(i*t+Math.min(t-1,n+1))*4;for(let t=0;t<3;t++)r[n*3+t]=(e[a+t]+2*e[o+t]+e[s+t])/4}for(let n=0;n<t;n++)for(let a=0;a<3;a++)e[(i*t+n)*4+a]=r[n*3+a]}for(let i=0;i<t;i++){for(let a=0;a<n;a++){let o=(Math.max(0,a-1)*t+i)*4,s=(a*t+i)*4,c=(Math.min(n-1,a+1)*t+i)*4;for(let t=0;t<3;t++)r[a*3+t]=(e[o+t]+2*e[s+t]+e[c+t])/4}for(let a=0;a<n;a++)for(let n=0;n<3;n++)e[(a*t+i)*4+n]=Math.round(r[a*3+n])}}var gt=`
{
	vec2 flG = ( ( vRealPos.xz - uRealGrid.xy ) * uRealGrid.z + 0.5 ) / uRealSize;
	// (Fernhollow in the forest look reads the grid's maps smoothly: see flSmooth.)
	bool flFine = uFloorTone.x > 0.0;
	vec4 flMask = flFine ? flSmooth( uRealMask, flG ) : texture2D( uRealMask, flG );
	vec2 flNe = texture2D( uRealNormal, flG ).rg * 2.0 - 1.0;
	vec3 flN = normalize( vec3( flNe.x, sqrt( max( 0.04, 1.0 - dot( flNe, flNe ) ) ), flNe.y ) );
	float flFar = smoothstep( 14.0, 64.0, length( vViewPosition ) );

	// The trail texture covers 2 m, the forest floor 3.15 m; their second scales are turned
	// and about four times as large.
	vec2 flUt = vRealPos.xz * 0.5;
	vec2 flUt2 = ( mat2( 0.8, -0.6, 0.6, 0.8 ) * vRealPos.xz ) * 0.131 + vec2( 0.37, 0.11 );
	vec2 flUf = vRealPos.xz * 0.3175;
	vec2 flUf2 = ( mat2( 0.6, 0.8, -0.8, 0.6 ) * vRealPos.xz ) * 0.0717 + vec2( 0.61, 0.23 );
	vec3 flTc = texture2D( uTrailCol, flUt ).rgb;
	// (Near the camera the second scale is read blurred: its value varies the first, its
	// stones must not show through it.)
	#if FL_GROUND_DETAIL > 0
	float flBlur = 3.0 * ( 1.0 - flFar );
	vec3 flTc2 = texture2D( uTrailCol, flUt2, flBlur ).rgb;
	vec3 flFc2 = texture2D( uForestCol, flUf2, flBlur ).rgb;
	#else
	// (The low tier reads one scale: the second is taken as its mean.)
	vec3 flTc2 = uTrailMean;
	vec3 flFc2 = uForestMean;
	flFar *= 0.5;
	#endif
	vec3 flTa = texture2D( uTrailArd, flUt ).rgb;
	vec3 flFc = texture2D( uForestCol, flUf ).rgb;
	vec3 flFa = texture2D( uForestArd, flUf ).rgb;
	float flTv = dot( flTc2, FL_LUMA ) / dot( uTrailMean, FL_LUMA );
	float flFv = dot( flFc2, FL_LUMA ) / dot( uForestMean, FL_LUMA );
	vec3 flTrail = mix( flTc * mix( 1.0, flTv, uRealTone.z ), flTc2, flFar );
	vec3 flForest = mix( flFc * mix( 1.0, flFv, uRealTone.z ), flFc2, flFar );

	// Tread against forest floor: at the edge the higher surface shows.
	float flTread = flMask.r;
	float flEdge = 1.0 - abs( flTread * 2.0 - 1.0 );
	// (Smoothly read, the boundary is a broad ramp: the scans' own heights, at two scales, decide
	// within it where gravel shows and where litter does, so the line is ragged at the size of a
	// hand and wanders at the size of a stride, and nowhere follows the grid.)
	float flBreak = flFine
		? ( flTa.b - flFa.b ) * 0.9 + ( dot( flTc2, FL_LUMA ) / dot( uTrailMean, FL_LUMA ) - flFv ) * 0.35
		: ( flTa.b - flFa.b ) * 0.55;
	float flWt = smoothstep( 0.3, 0.7, flTread + flBreak * flEdge );
	// Where the forest floor is drawn (Fernhollow, the forest look: forest/floor.ts) the tread's
	// edge is drawn from the distance to it (uFloorEdge: true to centimetres, where the coverage
	// mask is a metre out and draws a wavy cut-out line), and it is not a line but a zone: the
	// tread thins into the litter over about half a metre, the line wandering at the size of a
	// hand by the scans' own height maps at two sizes, and within the zone the higher surface
	// shows (the trail's stones stand out of the litter, the litter's lumps out onto the dirt).
	float flSd = 10.0;
	float flE = 10.0;
	if ( uFloorTone.x > 0.0 ) {
		flSd = texture2D( uFloorEdge, flG ).r * uFloorEdgeCode.y + uFloorEdgeCode.x;
		#if FL_GROUND_DETAIL > 0
		float flN1 = texture2D( uForestArd, flUf * 0.5 + vec2( 0.31, 0.77 ) ).b - 0.5;
		float flN2 = texture2D( uTrailArd, mat2( 0.6, -0.8, 0.8, 0.6 ) * flUt * 0.27 + vec2( 0.13, 0.52 ) ).b - 0.5;
		#else
		float flN1 = flFa.b - 0.5;
		float flN2 = 0.0;
		#endif
		flE = flSd + flN1 * 0.26 + flN2 * 0.3;
		float flT = clamp( ( 0.08 - flE ) / 0.46, 0.0, 1.0 );
		flWt = smoothstep( 0.3, 0.7, flT + ( flTa.b - flFa.b ) * 0.95 * ( 1.0 - abs( 2.0 * flT - 1.0 ) ) );
		// (Stones of the tread spilled a little way into the litter: the trail scan's tallest.)
		flWt = max( flWt, smoothstep( 0.74, 0.88, flTa.b ) * ( 1.0 - smoothstep( 0.05, 0.75, flE ) ) );
	}
	vec3 flCol = mix( flForest * uRealTint.rgb, flTrail * uTrailTint * uRealTone.x, flWt );
	float flRough = mix( flFa.g, flTa.g, flWt );
	float flAo = mix( flFa.r, flTa.r, flWt );

	// The mask's third channel: above its middle stony ground, below it mossy ground.
	float flKind = flMask.b * 2.0 - 1.0;
	// Moss and low green where the world has grass: in patches (by the forest floor's own
	// coarse variation), in the hollows of the litter first.
	float flMoss = max( 0.0, - flKind ) * ( 1.0 - flWt ) * smoothstep( 0.75, 1.15, flFv + ( 0.5 - flFa.b ) * 0.5 );
	flCol = mix( flCol, ( dot( flForest, FL_LUMA ) * 1.5 + 0.02 ) * vec3( 0.5, 0.86, 0.26 ), flMoss * 0.75 );
	// Stony ground: the trail texture's stones, paler and greyer.
	vec3 flGrey = mix( vec3( dot( flTrail, FL_LUMA ) ), flTrail, 0.4 ) * vec3( 1.02, 1.06, 1.14 ) * 1.12;
	float flStone = max( 0.0, flKind ) * mix( 0.45, 1.0, smoothstep( 0.3, 0.6, flTa.b ) );
	flCol = mix( flCol, flGrey, flStone * 0.8 );
	flRough = mix( flRough, flTa.g * 0.92, flStone );

	// Cut faces: the trail texture from above and from both sides, by which way the face looks.
	float flCut = flMask.g;
	vec3 flBw = pow( abs( flN ), vec3( 5.0 ) );
	flBw /= flBw.x + flBw.y + flBw.z;
	#if FL_GROUND_DETAIL > 0
	vec3 flSx = texture2D( uTrailCol, vRealPos.zy * 0.37 ).rgb;
	vec3 flSz = texture2D( uTrailCol, vRealPos.xy * 0.37 ).rgb;
	#else
	vec3 flSx = flTc;
	vec3 flSz = flTc;
	#endif
	vec3 flCutCol = ( flSx * flBw.x + flTc * flBw.y + flSz * flBw.z ) * vec3( 0.8, 0.73, 0.66 );
	flCol = mix( flCol, flCutCol, flCut );
	flRough = mix( flRough, 0.93, flCut );

	// The stylized look's baked shading, as a tint.
	flCol *= mix( 1.0, flMask.a * 2.0, uRealTone.y );
	// The palette carried over: the colour is the stylized look's own at this place (its bake:
	// warm tread, green verge and floor, cut earth, the shade under trees, all of it), and the
	// scans give it grain: their value around their mean in full, their hue in part.
	if ( uRealPalette.x > 0.0 ) {
		vec3 flBake = flFine ? flSmooth( uRealBake, flG ).rgb : texture2D( uRealBake, flG ).rgb;
		flBake *= flBake;
		vec3 flD = mix( flForest / uForestMean, flTrail / uTrailMean, flWt );
		flD = mix( flD, flCutCol / ( uTrailMean * vec3( 0.8, 0.73, 0.66 ) ), flCut );
		flD = mix( vec3( dot( flD, FL_LUMA ) ), flD, uRealPalette.y );
		flD = pow( clamp( flD, 0.2, 2.6 ), vec3( uRealPalette.z ) );
		flCol = mix( flCol, flBake * flD, uRealPalette.x );
	}
	// Under the forest floor's carpet (Fernhollow, the forest look: forest/floor.ts). Three
	// grounds in the bake's own light (its tree shade, hollows and contact: the mask's last
	// channel), so nothing steps in brightness at the edge: the tread (its colour read well inside
	// it, where the bake is not smeared into the verge), a band of dry litter along the edge, and
	// the soil among the stems, which further off, where fewer plants are drawn and then none,
	// takes the carpet's own colour as it is seen from afar, so there is no line where the plants
	// stop. The soil is darker under each plant (the contact map the floor draws), never on the
	// tread. Autumn: the bake's summer greens (a meadow under the sun read as a lawn) turn tawny.
	if ( uFloorTone.x > 0.0 ) {
		{
			float flL = dot( flCol, FL_LUMA );
			// (Green against red: a teal verge, the green of the bake under a cool sky, turns too.)
			float flGreen = clamp( ( flCol.g - flCol.r ) / max( 1e-3, flCol.g ) * 2.5, 0.0, 1.0 );
			vec3 flTawny = flL * mix( vec3( 1.55, 1.02, 0.5 ), vec3( 1.2, 1.12, 0.62 ), smoothstep( 0.9, 1.15, flFv ) );
			flCol = mix( flCol, flTawny, flGreen * uFloorTone.w );
		}
		vec3 flGt = flTrail / uTrailMean;
		flGt = pow( clamp( mix( vec3( dot( flGt, FL_LUMA ) ), flGt, uRealPalette.y ), 0.2, 2.6 ), vec3( uRealPalette.z ) );
		vec3 flGf = flForest / uForestMean;
		flGf = pow( clamp( mix( vec3( dot( flGf, FL_LUMA ) ), flGf, 0.6 ), 0.2, 2.6 ), vec3( uRealPalette.z ) );
		float flLightB = flMask.a * 2.0;
		// The tread: the bake moved in to 0.7 m inside the edge (or left where it is, deeper in).
		vec3 flBakeT = texture2D( uRealBake, flG ).rgb;
		if ( flSd > - 0.7 && flSd < 2.0 ) {
			vec2 flTx = vec2( 1.0 / uRealSize.x, 0.0 );
			vec2 flTz = vec2( 0.0, 1.0 / uRealSize.y );
			vec2 flGrad = vec2(
				texture2D( uFloorEdge, flG + flTx ).r - texture2D( uFloorEdge, flG - flTx ).r,
				texture2D( uFloorEdge, flG + flTz ).r - texture2D( uFloorEdge, flG - flTz ).r
			);
			vec2 flIn = - flGrad / max( 1e-5, length( flGrad ) );
			flBakeT = texture2D( uRealBake, flG + flIn * ( flSd + 0.7 ) * uRealGrid.z / uRealSize ).rgb;
		}
		vec3 flTreadC = flBakeT * flBakeT * flGt;
		vec2 flCan = texture2D( uFloorCanopy, ( vRealPos.xz - uFloorGrid.xy ) * uFloorGrid.zw ).rg;
		float flLight = clamp( 1.0 - flCan.r * 0.85 - flCan.g * 0.45, 0.0, 1.0 );
		float flAway = smoothstep( uFloorTone.y, uFloorTone.z, length( vViewPosition ) );
		vec3 flLitter = flGf * uFloorLitter * flLightB;
		vec3 flSoil = flGf * uFloorSoil * flLightB * mix( 0.8, 1.1, flLight );
		// (Moss in the hollows of the soil and the litter, in patches.)
		float flMossy = smoothstep( 0.6, 0.82, flFa.r * 0.4 + ( 0.5 - flFa.b ) * 0.6 + flFv * 0.5 ) * ( 0.35 + 0.65 * ( 1.0 - flLight ) );
		flSoil = mix( flSoil, dot( flSoil, FL_LUMA ) * vec3( 0.62, 1.15, 0.32 ) * 1.25, flMossy * 0.7 );
		vec3 flTop = uFloorTop * mix( vec3( 0.62, 0.7, 0.62 ), vec3( 1.0 ), flLight );
		vec3 flCarpet = mix( flSoil, flTop * mix( 1.0, clamp( flFv, 0.55, 1.6 ), 0.55 ), flAway );
		float flLitterBand = ( 1.0 - smoothstep( 0.1, 0.85, flE ) ) * ( 1.0 - flAway );
		vec3 flFloorC = mix( flCarpet, flLitter, flLitterBand );
		// Under the plants.
		vec2 flCu = ( vRealPos.xz - uFloorContactGrid.xy ) * uFloorContactGrid.z;
		float flContact = texture2D( uFloorContact, flCu ).r * uFloorContactGrid.w;
		flContact *= step( 0.0, flCu.x ) * step( flCu.x, 1.0 ) * step( 0.0, flCu.y ) * step( flCu.y, 1.0 );
		flFloorC *= 1.0 - 0.45 * flContact;
		float flOwn = ( 1.0 - smoothstep( 0.45, 0.95, flCut ) ) * ( 1.0 - 0.8 * flStone );
		flCol = mix( flCol, mix( flFloorC, flTreadC, flWt ), flOwn * uFloorTone.x );
		flAo *= 1.0 - 0.5 * flContact * ( 1.0 - flWt );
	}
	diffuseColor.rgb *= flCol;

	// The materials' normals over the surface's. (The textures' rows run toward -z.)
	#if FL_GROUND_DETAIL > 0
	vec3 flNt = texture2D( uTrailNrm, flUt ).xyz * 2.0 - 1.0;
	vec3 flNf = texture2D( uForestNrm, flUf ).xyz * 2.0 - 1.0;
	vec3 flNd = mix( flNf, flNt, flWt );
	#else
	vec3 flNd = vec3( 0.0, 0.0, 1.0 );
	#endif
	flNd.xy *= uRealTone.w * ( 1.0 - 0.75 * flFar ) * ( 1.0 - flCut ) * flN.y;
	vec3 flT = normalize( vec3( 1.0, 0.0, 0.0 ) - flN * flN.x );
	vec3 flB = cross( flN, flT );
	flRealNormalW = normalize( flT * flNd.x + flB * flNd.y + flN * max( flNd.z, 0.25 ) );
	flRealRough = flRough;
	flRealAo = mix( 1.0, flAo, uRealTint.a );
}
`,_t=(()=>{let e=new b(new Uint8Array([255]),1,1,C,N);return e.unpackAlignment=1,e.needsUpdate=!0,e})(),vt=(()=>{let e=new b(new Uint8Array([0,0]),1,1,oe,N);return e.unpackAlignment=1,e.needsUpdate=!0,e})();function yt(e,t,n){let i=new I(1.22,.6,.7,1),a={uRealMask:{value:null},uRealBake:{value:null},uRealPalette:{value:new L(+!!n,.3,.8)},uRealNormal:{value:null},uTrailCol:{value:e.texture(`trail-col`)},uTrailNrm:{value:e.texture(`trail-nrm`)},uTrailArd:{value:e.texture(`trail-ard`)},uForestCol:{value:e.texture(`forest-col`)},uForestNrm:{value:e.texture(`forest-nrm`)},uForestArd:{value:e.texture(`forest-ard`)},uRealGrid:{value:new I(0,0,1,0)},uRealSize:{value:new ae(1,1)},uTrailMean:{value:new L(...e.mean(`trail-col`))},uForestMean:{value:new L(...e.mean(`forest-col`))},uRealTone:{value:i},uTrailTint:{value:new L(1.12,.98,.8)},uRealTint:{value:new I(.92,.96,.86,n?.5:.85)},uFloorCanopy:{value:vt},uFloorGrid:{value:new I(0,0,1,1)},uFloorTone:{value:new I(0,22,52,.72)},uFloorUnder:{value:new L(.84,.8,.66)},uFloorTop:{value:new L(.11,.1,.035)},uFloorEdge:{value:_t},uFloorEdgeCode:{value:new ae(-3,8)},uFloorLitter:{value:new L(.42,.3,.17)},uFloorSoil:{value:new L(.27,.2,.13)},uFloorContact:h.map,uFloorContactGrid:h.grid},o=null,c=null,l=new w({roughness:1,metalness:0,side:0});l.name=`real-ground`,l.defines={...l.defines,FL_GROUND_DETAIL:1},l.onBeforeCompile=e=>{Object.assign(e.uniforms,a),e.uniforms.uMorphMap=t.uMorphMap,e.uniforms.uMorphGrid=t.uMorphGrid,e.uniforms.uMorphNodes=t.uMorphNodes,e.uniforms.uMorphRows=t.uMorphRows,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>\n${d}\nvarying vec3 vRealPos;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
	transformed.y = mix( position.y, morph, flMorph() );
	vSkirtUp = normalMatrix * vec3( 0.0, 1.0, 0.0 );`).replace(`#include <project_vertex>`,`#include <project_vertex>
	vRealPos = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\n${mt}`).replace(`#include <shadowmap_pars_fragment>`,p).replace(`#include <map_fragment>`,gt).replace(`#include <roughnessmap_fragment>`,`float roughnessFactor = flRealRough;`).replace(`#include <normal_fragment_begin>`,`float faceDirection = 1.0;
	vec3 normal = normalize( ( viewMatrix * vec4( flRealNormalW, 0.0 ) ).xyz );
	// A skirt is lit as level ground, whatever its own (vertical) face says.
	if ( vSkirt > 0.5 ) normal = normalize( vSkirtUp );
	vec3 nonPerturbedNormal = normal;`).replace(`#include <lights_physical_fragment>`,`#include <lights_physical_fragment>
	material.specularColor *= 0.6;
	material.specularF90 *= 0.3;`).replace(`#include <aomap_fragment>`,`#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= flRealAo;`)},l.customProgramCacheKey=()=>`fall-line-real-ground`;let u=null,f=null,m=null;return{material:l,tone:i,bind(e,t,n){u?.dispose(),f?.dispose(),m?.dispose();let i=e.terrain,{cols:l,rows:d,cell:p,heights:h}=i;u=new b(t,l,d,E,N);let g=new Uint8Array(l*d*2);for(let e=0;e<d;e++){let t=Math.max(0,e-1),n=Math.min(d-1,e+1);for(let r=0;r<l;r++){let i=Math.max(0,r-1),a=Math.min(l-1,r+1),o=(h[e*l+a]-h[e*l+i])/((a-i)*p),s=(h[n*l+r]-h[t*l+r])/((n-t)*p),c=Math.sqrt(o*o+1+s*s);g[(e*l+r)*2]=Math.round(-o/c*127.5+127.5),g[(e*l+r)*2+1]=Math.round(-s/c*127.5+127.5)}}f=new b(g,l,d,oe,N);let _=new Uint8Array(n.cols*n.rows*4);for(let e=0,t=0;e<n.data.length;e+=3,t+=4)_[t]=n.data[e],_[t+1]=n.data[e+1],_[t+2]=n.data[e+2],_[t+3]=255;s(e)&&ye()===`forest`&&r&&ht(_,n.cols,n.rows),m=new b(_,n.cols,n.rows,E,N),a.uRealBake.value=m;for(let e of[u,f,m])e.magFilter=j,e.minFilter=j,e.wrapS=F,e.wrapT=F,e.unpackAlignment=1,e.needsUpdate=!0;a.uRealMask.value=u,a.uRealNormal.value=f,a.uRealGrid.value.set(i.originX,i.originZ,1/p,0),a.uRealSize.value.set(l,d),c?.dispose(),c=null,o?.dispose(),o=null;let v=a.uFloorTone.value;if(s(e)&&ye()===`forest`&&r){let t=xe(e),n=new Uint8Array(t.cols*t.rows*2);for(let e=0;e<t.cols*t.rows;e++)n[e*2]=Math.round(Math.min(1,t.conifer[e])*255),n[e*2+1]=Math.round(Math.min(1,t.broad[e])*255);c=new b(n,t.cols,t.rows,oe,N),c.magFilter=j,c.minFilter=j,c.wrapS=F,c.wrapT=F,c.unpackAlignment=1,c.needsUpdate=!0,a.uFloorCanopy.value=c,a.uFloorGrid.value.set(i.originX-2,i.originZ-2,1/(t.cols*4),1/(t.rows*4)),o=new b(be(e),l,d,C,N),o.magFilter=j,o.minFilter=j,o.wrapS=F,o.wrapT=F,o.unpackAlignment=1,o.needsUpdate=!0,a.uFloorEdge.value=o,v.x=1}else a.uFloorCanopy.value=vt,a.uFloorEdge.value=_t,v.x=0},setDetail(e){l.defines?.FL_GROUND_DETAIL!==e&&(l.defines={...l.defines,FL_GROUND_DETAIL:e},l.needsUpdate=!0)},dispose(){u?.dispose(),f?.dispose(),m?.dispose(),c?.dispose(),o?.dispose(),l.dispose()}}}var bt={palette:{hemisphere:1,environment:.22},scan:{hemisphere:.4,environment:.78}},xt=.55;function St(e,t){let n=t?bt.palette:bt.scan,r=new M,i=null,a=null,o=t=>{let n=t.preset;if(i?.id===n.id)return i.texture;i?.dispose();let r=new x,a=new O({side:1,depthWrite:!1,uniforms:{uZenith:{value:new M(n.zenith)},uHorizon:{value:new M(n.horizon)},uBelow:{value:new M(n.hemiGround)},uSun:{value:t.sunDirection.clone()},uSunColor:{value:new M(n.sunColor)},uGradient:{value:n.gradient}},vertexShader:`
varying vec3 vDir;
void main() {
	vDir = normalize( position );
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,fragmentShader:`
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uBelow;
uniform vec3 uSun;
uniform vec3 uSunColor;
uniform float uGradient;
varying vec3 vDir;
void main() {
	vec3 d = normalize( vDir );
	vec3 sky = mix( uHorizon, uZenith, pow( max( d.y, 0.0 ), uGradient ) );
	
	vec3 ground = uBelow * mix( 0.5, 0.22, clamp( - d.y, 0.0, 1.0 ) );
	vec3 c = mix( ground, sky, smoothstep( -0.06, 0.06, d.y ) );
	
	c += uSunColor * 0.6 * pow( max( dot( d, normalize( uSun ) ), 0.0 ), 6.0 );
	gl_FragColor = vec4( c, 1.0 );
}`}),o=new y(new k(10,24,12),a);r.add(o);let s=new Se(e),c=s.fromScene(r,.03);return s.dispose(),o.geometry.dispose(),a.dispose(),i={id:n.id,texture:c.texture,dispose:()=>c.dispose()},i.texture};return{dress(e,i,s){e.environment=o(i),e.environmentIntensity=n.environment,a=e,i.group.traverse(e=>{let t=e;t.isHemisphereLight&&(t.intensity=i.preset.hemiIntensity*n.hemisphere)}),t&&i.fog.color.lerp(r.set(i.preset.hemiSky),xt),s.shadowMapSize>0&&(i.sun.shadow.radius=s.shadowMapSize>=2048?3.6:2.8,i.sun.shadow.normalBias=.08,i.sun.shadow.intensity=i.preset.shadowStrength*(t?.66:.8))},dispose(){a&&(a.environment=null,a.environmentIntensity=1),i?.dispose(),i=null}}}async function Ct(e){let n=performance.now(),[r,i,a]=await Promise.all([Ee(e.renderer),e.mixedForest?pt(e.renderer):Promise.resolve(null),e.mixedForest&&(typeof location>`u`||new URLSearchParams(location.search).get(`built`)!==`off`)?we(e.renderer).catch(e=>(console.warn(`[view] forest look: built-things textures not loaded`,e),null)):null]),o=typeof location>`u`||new URLSearchParams(location.search).get(`grade`)!==`scan`,s=yt(r,e.materials.uniforms,o),c=dt(r,e.materials,e.renderer,o,e.mixedForest,a,i),l=St(e.renderer,o),u=null,d={bytes:r.bytes+(a?.bytes??0)+(i?.bytes??0),files:r.files+(a?.files??0)+(i?.files??0),ms:performance.now()-n,textureBytes:r.textureBytes+(a?.textureBytes??0)};return{terrain:s.material,bindWorld:(e,t,n)=>(u=e,s.bind(e,t,n)),tune:e=>s.setDetail(e.groundDetail),createSolids:(e,t,n,r)=>c.createSolids(e,t,n,r),createCover:(e,t,n)=>c.createCover(e,t,n),dress:(e,t,n)=>l.dress(e,t,n),dressEdge(e){i&&t(u)&&ve(e),o||e.traverse(e=>{let t=e.material;t?.isMeshStandardMaterial&&t.color.setRGB(.4,.47,.36)})},loaded:d,dispose(){l.dispose(),c.dispose(),s.dispose(),r.dispose(),a?.dispose(),i?.dispose()}}}export{Ct as createRealLook};