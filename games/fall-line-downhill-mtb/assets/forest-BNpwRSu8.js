import{$ as e,$n as t,At as n,Bn as r,Ct as i,D as a,G as o,Gn as s,Hn as c,It as l,Jn as u,L as d,M as f,Mn as p,N as m,O as h,Ot as g,P as _,Pn as v,Q as y,Qt as b,St as x,T as S,Tt as C,U as w,Un as T,V as E,W as D,Wt as ee,X as O,Y as k,Yn as A,Z as j,Zt as M,_r as N,_t as P,a as F,bt as I,cr as L,d as te,dr as ne,f as re,fr as R,ft as z,h as B,ht as V,i as H,ir as ie,jn as ae,k as U,kn as oe,l as W,m as se,mr as G,nr as K,pr as q,pt as ce,s as le,st as ue,tt as de,u as fe,xt as pe,yt as me,z as he,zt as ge}from"./three.core-Xv2swFyl.js";import{t as _e}from"./GLTFLoader-CKw1RkLy.js";import{h as ve}from"./patches-BDqEX1Tq.js";import{_ as ye,g as J,h as Y,m as X,p as be,v as xe}from"./main-C9Dj7up8.js";import{n as Se,t as Ce}from"./rng-ByRlkTZl.js";import{H as we,J as Te}from"./common-CoRcU238.js";import{n as Ee,t as De}from"./groundPlants-CaGN2TfH.js";import{a as Oe,c as ke,i as Ae,l as je,n as Me,o as Ne,r as Pe,s as Fe,t as Ie,u as Le}from"./build-C46U2mpB.js";import{i as Re,n as ze}from"./three.module-Bx7NArP2.js";import{D as Be,T as Ve,s as He,u as Ue}from"./solids-CJ08OgF8.js";import{t as We}from"./season-CKGboQwA.js";import{n as Ge}from"./sky-B3-657z2.js";import{i as Ke,n as qe,r as Je,t as Ye}from"./sceneLook-r6gP5YlY.js";import{n as Xe,t as Ze}from"./KTX2Loader-CWpmD4k2.js";import{n as Qe,t as $e}from"./floorField-DmtDfdxj.js";import{r as et}from"./world-UUcKr8ob.js";import{r as tt}from"./settings-ChoovLqF.js";var nt=[{id:`herb-short`,height:.12,weight:.14,tint:[.16,.25,.05]},{id:`herb-meadow`,height:.18,weight:.1,tint:[.2,.32,.06]},{id:`herb-dry`,height:.15,weight:.08,tint:[.25,.27,.09]},{id:`herb-broad`,height:.22,weight:.12,tint:[.1,.22,.05]}];function rt(e,t,n,r=!1){let i=e.getIndex()?e.toNonIndexed():e.clone();i.computeBoundingBox();let a=i.boundingBox,o=t/Math.max(.001,a.max.y-a.min.y);i.translate(-(a.min.x+a.max.x)/2,-a.min.y,-(a.min.z+a.max.z)/2),i.scale(o,o,o);let s=i.getAttribute(`position`),c=i.getAttribute(`color`),l=new Float32Array(s.count*3),u=new Float32Array(s.count);for(let e=0;e<s.count;e++){let r=Math.max(0,Math.min(1,s.getY(e)/t)),i=c?Math.min(1.35,Math.max(.65,(c.getX(e)+c.getY(e))*1.4)):1,a=(.48+r*.72)*i;l[e*3]=n[0]*a,l[e*3+1]=n[1]*a,l[e*3+2]=n[2]*a,u[e]=r**1.5}for(let e of Object.keys(i.attributes))i.deleteAttribute(e);if(i.setAttribute(`position`,s),i.setAttribute(`color`,new W(l,3)),i.setAttribute(`sway`,new W(u,1)),i.computeVertexNormals(),r)for(let[e,t]of Object.entries(i.attributes)){let n=t.count,r=t.itemSize,a=new Float32Array(n*r*2);a.set(t.array);for(let i=0;i<n;i+=3)for(let o=0;o<3;o++){let s=i+(o===0?0:3-o);for(let c=0;c<r;c++)a[(n+i+o)*r+c]=t.array[s*r+c]*(e===`normal`?-1:1)}i.setAttribute(e,new W(a,r))}return i.computeBoundingSphere(),i}async function it(){let e=`./assets/forest/`,t=await fetch(`${e}grass.json`);if(!t.ok)throw Error(`Forest grass manifest: ${t.status}`);let n=await t.json();if(!Array.isArray(n.variants)||n.variants.length<3)throw Error(`Forest grass needs at least three source variants`);let r=await new _e().loadAsync(`${e}grass.glb`),i=new Map;r.scene.traverse(e=>{let t=e;t.isMesh&&i.set(e.name,t.geometry)});let a=[],o;try{o=nt.map((e,t)=>{let r=t%n.variants.length,o=i.get(`grass${r}_lod0`),s=i.get(`grass${r}_lod1`);if(!o||!s)throw Error(`Forest grass variant ${r} is missing a detail level (${[...i.keys()].join(`, `)})`);let c=rt(o,e.height,e.tint),l=rt(s,e.height,e.tint,!0);a.push(c,l);let u={geometry:c,geometryLow:l,radius:c.boundingSphere.radius,height:e.height};return{id:e.id,category:`groundCover`,variants:[u],weight:e.weight,scale:[.8,1.35],alignToSlope:!1,castsShadow:!1,altitude:[0,1],maxSlope:1.1,trailClearance:.2}})}catch(e){for(let e of a)e.dispose();throw e}finally{r.scene.traverse(e=>{let t=e;if(t.isMesh){t.geometry.dispose();for(let e of Array.isArray(t.material)?t.material:[t.material])e.dispose()}})}return{sets:o,bytes:n.bytes,dispose(){for(let e of a)e.dispose()}}}function at(e,t,n,r=!1){let i=ye(`forest`,e,t),a=[{id:`grass-fine`,weight:1.3,blades:10,height:[.22,.4],spread:.18,col:5405758,tip:10860133,base:2904109},{id:`grass-meadow`,weight:1.6,blades:8,height:[.38,.68],spread:.22,col:7902795,tip:12240502,base:3429937},{id:`grass-dry`,weight:.8,blades:6,height:[.28,.56],spread:.24,col:9866323,tip:12957828,base:6055740}].map(t=>{let n=[0,1,2].map(n=>{let i={blades:t.blades,height:t.height,spread:t.spread,col:Te(t.col),tip:Te(t.tip),base:Te(t.base),...t.id===`grass-meadow`&&n===2?{stalks:{count:2,height:.82,col:Te(12892028)}}:{}},a=(r?Ee:xe)(i),o=Se(`${t.id}/${n}`,e),s=a(Ce(o),{low:!1,quality:`high`}),c=a(Ce(o),{low:!0,quality:`high`}),l=r?xe(i)(Ce(o),{low:!1,quality:`high`}).extent():s.extent();return r?st(s,c,l):{geometry:s.build(),geometryLow:c.build(),radius:l.radius,height:l.height}});return{id:t.id,category:`groundCover`,variants:n,weight:t.weight,scale:[.8,1.3],alignToSlope:!1,castsShadow:!1,altitude:[0,1],maxSlope:1.1,trailClearance:.2}}),o={"grass-clump":.45,"fern-plant":.38,moss:.2,litter:.18,flower:.05,mushroom:.015},s=[];return{sets:[...n.sets,...a,...i.sets.map(t=>{let n=r&&(t.id===`fern-plant`||t.id===`grass-clump`)?ot(t,e):t.variants;return n!==t.variants&&s.push(...n),{...t,variants:n,weight:o[t.id]??t.weight}})],dispose(){i.dispose();for(let e of s)e.geometry.dispose(),e.geometryLow.dispose();for(let e of a)for(let t of e.variants)t.geometry.dispose(),t.geometryLow.dispose()}}}function ot(e,t){return e.variants.map((n,r)=>{let i={col:Te(7311693),tip:Te(10466673),base:Te(3496754)},a=e.id===`grass-clump`?Ee({blades:8,height:[n.height*.55,n.height*.9],spread:n.radius*.65,...i}):De({fronds:5,length:[n.radius*.7,n.radius*.95],upright:Math.min(1.2,n.height/(n.radius*.8)),...i}),o=Se(`forest/${e.id}/${r}`,t);return st(a(Ce(o),{low:!1,quality:`high`}),a(Ce(o),{low:!0,quality:`high`}),n)})}function st(e,t,n){let r=e.extent(),i=t.extent(),a=n.radius/Math.max(n.radius,r.radius,i.radius),o=n.height/Math.max(n.height,r.height,i.height),s=we(a,o,a);return e.transform(0,s),t.transform(0,s),{geometry:e.build(),geometryLow:t.build(),radius:n.radius,height:n.height}}function ct(e){return be(`forest`,e).map(t=>{if(t.id!==`verge-bracken`)return t;let n=ot(t,e);for(let e of t.variants)e.geometry.dispose(),e.geometryLow.dispose();return{...t,variants:n}})}function lt(e,t,n){let r=e.terrain,i=Math.ceil((r.cols-1)*r.cell/8)+1,a=Math.ceil((r.rows-1)*r.cell/8)+1,o=new Float32Array(i*a),s=new Map(t.sets.map(e=>[e.id,e]));for(let t of e.solids){if(t.kind!==`tree`||t.visual?.type!==`prop`)continue;let e=s.get(t.visual.set)?.variants[t.visual.variant],n=Math.max(3,Math.min(9,(e?.radius??4)*t.scale)),c=(t.position.x-r.originX)/8,l=(t.position.z-r.originZ)/8,u=Math.ceil(n/8)+1;for(let e=Math.max(0,Math.floor(l)-u);e<=Math.min(a-1,Math.ceil(l)+u);e++)for(let t=Math.max(0,Math.floor(c)-u);t<=Math.min(i-1,Math.ceil(c)+u);t++){let r=Math.max(0,1-Math.hypot(t-c,e-l)*8/(n+5)),a=e*i+t;o[a]=Math.min(1,o[a]+r*.65)}}let c=ve(e.seed^7294551),l=new Float32Array(n.length);return(e,t,s)=>{let u=Math.max(0,Math.min(i-1.001,(e-r.originX)/8)),d=Math.max(0,Math.min(a-1.001,(t-r.originZ)/8)),f=Math.floor(u),p=Math.floor(d),m=u-f,h=d-p,g=o[p*i+f]*(1-m)+o[p*i+f+1]*m,_=o[(p+1)*i+f]*(1-m)+o[(p+1)*i+f+1]*m,v=g*(1-h)+_*h,y=Math.max(0,Math.min(1,c.fbm(e/28,t/28,2)*.8+.5)),b=0;for(let e=0;e<n.length;e++){let t=n[e],r=1;switch(t.id){case`grass-meadow`:r=.3+(1-v)*(.5+y);break;case`grass-dry`:r=(1-v)*(1-y)*1.8+.04;break;case`herb-broad`:r=.25+v*y;break;case`fern-plant`:r=.1+v*(.3+y);break;case`flower`:r=(1-v)**2*y;break;case`mushroom`:r=v**2*y**3;break;case`moss`:r=.1+v}l[e]=t.weight*r,b+=l[e]}let x=s*b;for(let e=0;e<n.length;e++)if(x-=l[e],x<=0)return e;return n.length-1}}var ut=`Invariant failed`;function dt(e,t){if(!e)throw Error(ut)}var ft=new q;function pt(e,t,n=new q,r){let{x:i,y:a,z:o}=e,s=t.x,c=t.y,l=t.z,u=i*i*s,d=a*a*c,f=o*o*l,p=u+d+f,m=Math.sqrt(1/p);if(!Number.isFinite(m))return;let h=ft.copy(e).multiplyScalar(m);if(p<(r?.centerTolerance??.1))return n.copy(h);let g=h.multiply(t).multiplyScalar(2),_=(1-m)*e.length()/(g.length()/2),v=0,y,b,x,S;do{_-=v,y=1/(1+_*s),b=1/(1+_*c),x=1/(1+_*l);let e=y*y,t=b*b,n=x*x,r=e*y,i=t*b,a=n*x;S=u*e+d*t+f*n-1,v=S/((u*r*s+d*i*c+f*a*l)*-2)}while(Math.abs(S)>1e-12);return n.set(i*y,a*b,o*x)}var mt=new q,ht=new q,gt=new q,_t=class{constructor(e,t,n){this.radii=new q(e,t,n)}get minimumRadius(){return Math.min(this.radii.x,this.radii.y,this.radii.z)}get maximumRadius(){return Math.max(this.radii.x,this.radii.y,this.radii.z)}get flattening(){return 1-this.minimumRadius/this.maximumRadius}get eccentricity(){return Math.sqrt(this.eccentricitySquared)}get eccentricitySquared(){let e=this.maximumRadius**2;return(e-this.minimumRadius**2)/e}reciprocalRadii(e=new q){let{x:t,y:n,z:r}=this.radii;return e.set(1/t,1/n,1/r)}reciprocalRadiiSquared(e=new q){let{x:t,y:n,z:r}=this.radii;return e.set(1/t**2,1/n**2,1/r**2)}projectOnSurface(e,t=new q,n){return pt(e,this.reciprocalRadiiSquared(),t,n)}getSurfaceNormal(e,t=new q){return t.multiplyVectors(this.reciprocalRadiiSquared(mt),e).normalize()}getEastNorthUpVectors(e,t=new q,n=new q,r=new q){this.getSurfaceNormal(e,r),t.set(-e.y,e.x,0).normalize(),n.crossVectors(r,t).normalize()}getEastNorthUpFrame(e,t=new x){let n=mt,r=ht,i=gt;return this.getEastNorthUpVectors(e,n,r,i),t.makeBasis(n,r,i).setPosition(e)}getNorthUpEastFrame(e,t=new x){let n=mt,r=ht,i=gt;return this.getEastNorthUpVectors(e,n,r,i),t.makeBasis(r,i,n).setPosition(e)}getIntersection(e,t=new q){let n=this.reciprocalRadii(mt),r=ht.copy(n).multiply(e.origin),i=gt.copy(n).multiply(e.direction),a=r.lengthSq(),o=i.lengthSq(),s=r.dot(i),c=s**2-o*(a-1);if(a===1)return t.copy(e.origin);if(a>1){if(s>=0||c<0)return;let n=Math.sqrt(c),r=(-s-n)/o,i=(-s+n)/o;return e.at(Math.min(r,i),t)}if(a<1){let n=s**2-o*(a-1),r=Math.sqrt(n),i=(-s+r)/o;return e.at(i,t)}if(s<0)return e.at(-s/o,t)}getOsculatingSphereCenter(e,t,n=new q){dt(this.radii.x===this.radii.y);let r=this.radii.x**2,i=this.radii.z**2,a=mt.set(e.x/r,e.y/r,e.z/i).normalize();return n.copy(a.multiplyScalar(-t).add(e))}getNormalAtHorizon(e,t,n=new q){dt(this.radii.x===this.radii.y);let r=this.radii.x**2,i=this.radii.z**2,a=e,o=t,s=(a.x*o.x+a.y*o.y)/r+a.z*o.z/i;s/=(a.x**2+a.y**2)/r+a.z**2/i;let c=mt.copy(o).multiplyScalar(-s).add(e);return n.set(c.x/r,c.y/r,c.z/i).normalize()}};_t.WGS84=new _t(6378137,6378137,6356752.314245179);var vt=_t,yt=new q,bt=new q,xt=class e{constructor(e=0,t=0,n=0){this.longitude=e,this.latitude=t,this.height=n}set(e,t,n){return this.longitude=e,this.latitude=t,n!=null&&(this.height=n),this}clone(){return new e(this.longitude,this.latitude,this.height)}copy(e){return this.longitude=e.longitude,this.latitude=e.latitude,this.height=e.height,this}equals(e){return e.longitude===this.longitude&&e.latitude===this.latitude&&e.height===this.height}setLongitude(e){return this.longitude=e,this}setLatitude(e){return this.latitude=e,this}setHeight(e){return this.height=e,this}normalize(){return this.longitude<e.MIN_LONGITUDE&&(this.longitude+=Math.PI*2),this}setFromECEF(e,t){let n=(t?.ellipsoid??vt.WGS84).reciprocalRadiiSquared(yt),r=pt(e,n,bt,t);if(r==null)throw Error(`Could not project position to ellipsoid surface: ${e.toArray()}`);let i=yt.multiplyVectors(r,n).normalize();this.longitude=Math.atan2(i.y,i.x),this.latitude=Math.asin(i.z);let a=yt.subVectors(e,r);return this.height=Math.sign(a.dot(e))*a.length(),this}toECEF(e=new q,t){let n=t?.ellipsoid??vt.WGS84,r=yt.multiplyVectors(n.radii,n.radii),i=Math.cos(this.latitude),a=bt.set(i*Math.cos(this.longitude),i*Math.sin(this.longitude),Math.sin(this.latitude)).normalize();return e.multiplyVectors(r,a),e.divideScalar(Math.sqrt(a.dot(e))).add(a.multiplyScalar(this.height))}fromArray(e,t=0){return this.longitude=e[t],this.latitude=e[t+1],this.height=e[t+2],this}toArray(e=[],t=0){return e[t]=this.longitude,e[t+1]=this.latitude,e[t+2]=this.height,e}*[Symbol.iterator](){yield this.longitude,yield this.latitude,yield this.height}};xt.MIN_LONGITUDE=-Math.PI,xt.MAX_LONGITUDE=Math.PI,xt.MIN_LATITUDE=-Math.PI/2,xt.MAX_LATITUDE=Math.PI/2;var St=xt,Ct=Uint8Array,wt=Uint16Array,Tt=Int32Array,Et=new Ct([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),Dt=new Ct([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),Ot=new Ct([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),kt=function(e,t){for(var n=new wt(31),r=0;r<31;++r)n[r]=t+=1<<e[r-1];for(var i=new Tt(n[30]),r=1;r<30;++r)for(var a=n[r];a<n[r+1];++a)i[a]=a-n[r]<<5|r;return{b:n,r:i}},At=kt(Et,2),jt=At.b,Mt=At.r;jt[28]=258,Mt[258]=28;var Nt=kt(Dt,0),Pt=Nt.b;Nt.r;for(var Ft=new wt(32768),It=0;It<32768;++It){var Lt=(It&43690)>>1|(It&21845)<<1;Lt=(Lt&52428)>>2|(Lt&13107)<<2,Lt=(Lt&61680)>>4|(Lt&3855)<<4,Ft[It]=((Lt&65280)>>8|(Lt&255)<<8)>>1}for(var Rt=(function(e,t,n){for(var r=e.length,i=0,a=new wt(t);i<r;++i)e[i]&&++a[e[i]-1];var o=new wt(t);for(i=1;i<t;++i)o[i]=o[i-1]+a[i-1]<<1;var s;if(n){s=new wt(1<<t);var c=15-t;for(i=0;i<r;++i)if(e[i])for(var l=i<<4|e[i],u=t-e[i],d=o[e[i]-1]++<<u,f=d|(1<<u)-1;d<=f;++d)s[Ft[d]>>c]=l}else for(s=new wt(r),i=0;i<r;++i)e[i]&&(s[i]=Ft[o[e[i]-1]++]>>15-e[i]);return s}),zt=new Ct(288),It=0;It<144;++It)zt[It]=8;for(var It=144;It<256;++It)zt[It]=9;for(var It=256;It<280;++It)zt[It]=7;for(var It=280;It<288;++It)zt[It]=8;for(var Bt=new Ct(32),It=0;It<32;++It)Bt[It]=5;var Vt=Rt(zt,9,1),Ht=Rt(Bt,5,1),Ut=function(e){for(var t=e[0],n=1;n<e.length;++n)e[n]>t&&(t=e[n]);return t},Wt=function(e,t,n){var r=t/8|0;return(e[r]|e[r+1]<<8)>>(t&7)&n},Gt=function(e,t){var n=t/8|0;return(e[n]|e[n+1]<<8|e[n+2]<<16)>>(t&7)},Kt=function(e){return(e+7)/8|0},qt=function(e,t,n){return(t==null||t<0)&&(t=0),(n==null||n>e.length)&&(n=e.length),new Ct(e.subarray(t,n))},Jt=[`unexpected EOF`,`invalid block type`,`invalid length/literal`,`invalid distance`,`stream finished`,`no stream handler`,,`no callback`,`invalid UTF-8 data`,`extra field too long`,`date not in range 1980-2099`,`filename too long`,`stream finishing`,`invalid zip data`],Yt=function(e,t,n){var r=Error(t||Jt[e]);if(r.code=e,Error.captureStackTrace&&Error.captureStackTrace(r,Yt),!n)throw r;return r},Xt=function(e,t,n,r){var i=e.length,a=r?r.length:0;if(!i||t.f&&!t.l)return n||new Ct(0);var o=!n,s=o||t.i!=2,c=t.i;o&&(n=new Ct(i*3));var l=function(e){var t=n.length;if(e>t){var r=new Ct(Math.max(t*2,e));r.set(n),n=r}},u=t.f||0,d=t.p||0,f=t.b||0,p=t.l,m=t.d,h=t.m,g=t.n,_=i*8;do{if(!p){u=Wt(e,d,1);var v=Wt(e,d+1,3);if(d+=3,!v){var y=Kt(d)+4,b=e[y-4]|e[y-3]<<8,x=y+b;if(x>i){c&&Yt(0);break}s&&l(f+b),n.set(e.subarray(y,x),f),t.b=f+=b,t.p=d=x*8,t.f=u;continue}if(v==1)p=Vt,m=Ht,h=9,g=5;else if(v==2){var S=Wt(e,d,31)+257,C=Wt(e,d+10,15)+4,w=S+Wt(e,d+5,31)+1;d+=14;for(var T=new Ct(w),E=new Ct(19),D=0;D<C;++D)E[Ot[D]]=Wt(e,d+D*3,7);d+=C*3;for(var ee=Ut(E),O=(1<<ee)-1,k=Rt(E,ee,1),D=0;D<w;){var A=k[Wt(e,d,O)];d+=A&15;var y=A>>4;if(y<16)T[D++]=y;else{var j=0,M=0;for(y==16?(M=3+Wt(e,d,3),d+=2,j=T[D-1]):y==17?(M=3+Wt(e,d,7),d+=3):y==18&&(M=11+Wt(e,d,127),d+=7);M--;)T[D++]=j}}var N=T.subarray(0,S),P=T.subarray(S);h=Ut(N),g=Ut(P),p=Rt(N,h,1),m=Rt(P,g,1)}else Yt(1);if(d>_){c&&Yt(0);break}}s&&l(f+131072);for(var F=(1<<h)-1,I=(1<<g)-1,L=d;;L=d){var j=p[Gt(e,d)&F],te=j>>4;if(d+=j&15,d>_){c&&Yt(0);break}if(j||Yt(2),te<256)n[f++]=te;else if(te==256){L=d,p=null;break}else{var ne=te-254;if(te>264){var D=te-257,re=Et[D];ne=Wt(e,d,(1<<re)-1)+jt[D],d+=re}var R=m[Gt(e,d)&I],z=R>>4;R||Yt(3),d+=R&15;var P=Pt[z];if(z>3){var re=Dt[z];P+=Gt(e,d)&(1<<re)-1,d+=re}if(d>_){c&&Yt(0);break}s&&l(f+131072);var B=f+ne;if(f<P){var V=a-P,H=Math.min(P,B);for(V+f<0&&Yt(3);f<H;++f)n[f]=r[V+f]}for(;f<B;++f)n[f]=n[f-P]}}t.l=p,t.p=L,t.b=f,t.f=u,p&&(u=1,t.m=h,t.d=m,t.n=g)}while(!u);return f!=n.length&&o?qt(n,0,f):n.subarray(0,f)},Zt=new Ct(0),Qt=function(e,t){return((e[0]&15)!=8||e[0]>>4>7||(e[0]<<8|e[1])%31)&&Yt(6,`invalid zlib data`),(e[1]>>5&1)==+!t&&Yt(6,`invalid zlib data: `+(e[1]&32?`need`:`unexpected`)+` dictionary`),(e[1]>>3&4)+2};function $t(e,t){return Xt(e.subarray(Qt(e,t&&t.dictionary),-4),{i:2},t&&t.out,t&&t.dictionary)}var en=typeof TextDecoder<`u`&&new TextDecoder;try{en.decode(Zt,{stream:!0})}catch{}var tn=class extends h{constructor(e){super(e),this.type=o,this.outputFormat=b,this.part=0}parse(e){let t=65536,n=8192,r=65537,i=16384,a=16383,s=65535,c=2.7182818**2.2,l=null,u=null;function d(e,n){let r=0;for(let i=0;i<t;++i)(i==0||e[i>>3]&1<<(i&7))&&(n[r++]=i);let i=r-1;for(;r<t;)n[r++]=0;return i}function f(e){for(let t=0;t<i;t++)e[t]={},e[t].len=0,e[t].lit=0,e[t].p=null}let m={l:0,c:0,lc:0};function h(e,t,n,r,i){for(;n<e;)t=t<<8|ye(r,i),n+=8;n-=e,m.l=t>>n&(1<<e)-1,m.c=t,m.lc=n}let g=Array(59);function _(e){for(let e=0;e<=58;++e)g[e]=0;for(let t=0;t<r;++t)g[e[t]]+=1;let t=0;for(let e=58;e>0;--e){let n=t+g[e]>>1;g[e]=t,t=n}for(let t=0;t<r;++t){let n=e[t];n>0&&(e[t]=n|g[n]++<<6)}}function v(e,t,n,r,i,a){let o=t,s=0,c=0;for(;r<=i;r++){if(o.value-t.value>n)return!1;h(6,s,c,e,o);let l=m.l;if(s=m.c,c=m.lc,a[r]=l,l==63){if(o.value-t.value>n)throw Error(`THREE.EXRLoader: Something wrong with hufUnpackEncTable`);h(8,s,c,e,o);let l=m.l+6;if(s=m.c,c=m.lc,r+l>i+1)throw Error(`THREE.EXRLoader: Something wrong with hufUnpackEncTable`);for(;l--;)a[r++]=0;r--}else if(l>=59){let e=l-59+2;if(r+e>i+1)throw Error(`THREE.EXRLoader: Something wrong with hufUnpackEncTable`);for(;e--;)a[r++]=0;r--}}_(a)}function y(e){return e&63}function x(e){return e>>6}function S(e,t,n,r){for(;t<=n;t++){let n=x(e[t]),i=y(e[t]);if(n>>i)throw Error(`THREE.EXRLoader: Invalid table entry`);if(i>14){let e=r[n>>i-14];if(e.len)throw Error(`THREE.EXRLoader: Invalid table entry`);if(e.lit++,e.p){let t=e.p;e.p=Array(e.lit);for(let n=0;n<e.lit-1;++n)e.p[n]=t[n]}else e.p=[,];e.p[e.lit-1]=t}else if(i){let e=0;for(let a=1<<14-i;a>0;a--){let a=r[(n<<14-i)+e];if(a.len||a.p)throw Error(`THREE.EXRLoader: Invalid table entry`);a.len=i,a.lit=t,e++}}}return!0}let C={c:0,lc:0};function w(e,t,n,r){e=e<<8|ye(n,r),t+=8,C.c=e,C.lc=t}let T={c:0,lc:0};function E(e,t,n,r,i,a,o,s,c){if(e==t){r<8&&(w(n,r,i,a),n=C.c,r=C.lc),r-=8;let e=n>>r;if(e=new Uint8Array([e])[0],s.value+e>c)return!1;let t=o[s.value-1];for(;e-->0;)o[s.value++]=t}else if(s.value<c)o[s.value++]=e;else return!1;T.c=n,T.lc=r}function D(e){return e&65535}function ee(e){let t=D(e);return t>32767?t-65536:t}let O={a:0,b:0};function k(e,t){let n=ee(e),r=ee(t),i=n+(r&1)+(r>>1),a=i,o=i-r;O.a=a,O.b=o}function A(e,t){let n=D(e),r=D(t),i=n-(r>>1)&s,a=r+i-32768&s;O.a=a,O.b=i}function j(e,t,n,r,i,a,o){let s=o<16384,c=n>i?i:n,l=1,u,d;for(;l<=c;)l<<=1;for(l>>=1,u=l,l>>=1;l>=1;){d=0;let o=d+a*(i-u),c=a*l,f=a*u,p=r*l,m=r*u,h,g,_,v;for(;d<=o;d+=f){let i=d,a=d+r*(n-u);for(;i<=a;i+=m){let n=i+p,r=i+c,a=r+p;s?(k(e[i+t],e[r+t]),h=O.a,_=O.b,k(e[n+t],e[a+t]),g=O.a,v=O.b,k(h,g),e[i+t]=O.a,e[n+t]=O.b,k(_,v),e[r+t]=O.a,e[a+t]=O.b):(A(e[i+t],e[r+t]),h=O.a,_=O.b,A(e[n+t],e[a+t]),g=O.a,v=O.b,A(h,g),e[i+t]=O.a,e[n+t]=O.b,A(_,v),e[r+t]=O.a,e[a+t]=O.b)}if(n&l){let n=i+c;s?k(e[i+t],e[n+t]):A(e[i+t],e[n+t]),h=O.a,e[n+t]=O.b,e[i+t]=h}}if(i&l){let i=d,a=d+r*(n-u);for(;i<=a;i+=m){let n=i+p;s?k(e[i+t],e[n+t]):A(e[i+t],e[n+t]),h=O.a,e[n+t]=O.b,e[i+t]=h}}u=l,l>>=1}return d}function M(e,t,n,r,i,o,s,c,l){let u=0,d=0,f=s,p=Math.trunc(r.value+(i+7)/8);for(;r.value<p;)for(w(u,d,n,r),u=C.c,d=C.lc;d>=14;){let i=t[u>>d-14&a];if(i.len)d-=i.len,E(i.lit,o,u,d,n,r,c,l,f),u=T.c,d=T.lc;else{if(!i.p)throw Error(`THREE.EXRLoader: hufDecode issues`);let t=0;for(;t<i.lit;t++){let a=y(e[i.p[t]]);for(;d<a&&r.value<p;)w(u,d,n,r),u=C.c,d=C.lc;if(d>=a&&x(e[i.p[t]])==(u>>d-a&(1<<a)-1)){d-=a,E(i.p[t],o,u,d,n,r,c,l,f),u=T.c,d=T.lc;break}}if(t==i.lit)throw Error(`THREE.EXRLoader: hufDecode issues`)}}let m=8-i&7;for(u>>=m,d-=m;d>0;){let e=t[u<<14-d&a];if(e.len)d-=e.len,E(e.lit,o,u,d,n,r,c,l,f),u=T.c,d=T.lc;else throw Error(`THREE.EXRLoader: hufDecode issues`)}return!0}function N(e,t,n,a,o,s){let c={value:0},l=n.value,u=ve(t,n),d=ve(t,n);n.value+=4;let p=ve(t,n);if(n.value+=4,u<0||u>=r||d<0||d>=r)throw Error(`THREE.EXRLoader: Something wrong with HUF_ENCSIZE`);let m=Array(r),h=Array(i);if(f(h),v(e,n,a-(n.value-l),u,d,m),p>8*(a-(n.value-l)))throw Error(`THREE.EXRLoader: Something wrong with hufUncompress`);S(m,u,d,h),M(m,h,e,n,p,d,s,o,c)}function P(e,t,n){for(let r=0;r<n;++r)t[r]=e[t[r]]}function F(e){for(let t=1;t<e.length;t++){let n=e[t-1]+e[t]-128;e[t]=n}}function I(e,t){let n=0,r=Math.floor((e.length+1)/2),i=0,a=e.length-1;for(;!(i>a||(t[i++]=e[n++],i>a));)t[i++]=e[r++]}function L(e){let t=e.byteLength,n=[],r=0,i=new DataView(e);for(;t>0;){let e=i.getInt8(r++);if(e<0){let a=-e;t-=a+1;for(let e=0;e<a;e++)n.push(i.getUint8(r++))}else{let a=e;t-=2;let o=i.getUint8(r++);for(let e=0;e<a+1;e++)n.push(o)}}return n}function te(e,t,n,r,i,a){let o=new DataView(a.buffer),s=n[e.idx[0]].width,c=n[e.idx[0]].height,l=Math.floor(s/8),u=Math.ceil(s/8),d=Math.ceil(c/8),f=s-(u-1)*8,p=c-(d-1)*8,m={value:0},h=[,,,],g=[,,,],_=[,,,],v=[,,,],y=[,,,];for(let n=0;n<3;++n)y[n]=t[e.idx[n]],h[n]=n<1?0:h[n-1]+u*d,g[n]=new Float32Array(64),_[n]=new Uint16Array(64),v[n]=new Uint16Array(u*64);for(let t=0;t<d;++t){let a=8;t==d-1&&(a=p);let s=8;for(let e=0;e<u;++e){e==u-1&&(s=f);for(let e=0;e<3;++e)_[e].fill(0),_[e][0]=i[h[e]++],re(m,r,_[e]),R(_[e],g[e]),B(g[e]);H(g);for(let t=0;t<3;++t)se(g[t],v[t],e*64)}let c=0;for(let r=0;r<3;++r){let i=n[e.idx[r]].type;for(let e=8*t;e<8*t+a;++e){c=y[r][e];for(let t=0;t<l;++t){let n=t*64+(e&7)*8;o.setUint16(c+0*i,v[r][n+0],!0),o.setUint16(c+2*i,v[r][n+1],!0),o.setUint16(c+4*i,v[r][n+2],!0),o.setUint16(c+6*i,v[r][n+3],!0),o.setUint16(c+8*i,v[r][n+4],!0),o.setUint16(c+10*i,v[r][n+5],!0),o.setUint16(c+12*i,v[r][n+6],!0),o.setUint16(c+14*i,v[r][n+7],!0),c+=16*i}}if(l!=u)for(let e=8*t;e<8*t+a;++e){let t=y[r][e]+8*l*2*i,n=l*64+(e&7)*8;for(let e=0;e<s;++e)o.setUint16(t+e*2*i,v[r][n+e],!0)}}}let b=new Uint16Array(s);o=new DataView(a.buffer);for(let t=0;t<3;++t){n[e.idx[t]].decoded=!0;let r=n[e.idx[t]].type;if(n[t].type==2)for(let e=0;e<c;++e){let n=y[t][e];for(let e=0;e<s;++e)b[e]=o.getUint16(n+e*2*r,!0);for(let e=0;e<s;++e)o.setFloat32(n+e*2*r,U.fromHalfFloat(b[e]),!0)}}}function ne(e,t,n,r,i,a){let o=new DataView(a.buffer),s=n[e],c=s.width,l=s.height,u=Math.ceil(c/8),d=Math.ceil(l/8),f=Math.floor(c/8),p=c-(u-1)*8,m=l-(d-1)*8,h={value:0},g=0,_=new Float32Array(64),v=new Uint16Array(64),y=new Uint16Array(u*64);for(let n=0;n<d;++n){let a=8;n==d-1&&(a=m);for(let e=0;e<u;++e)v.fill(0),v[0]=i[g++],re(h,r,v),R(v,_),B(_),se(_,y,e*64);for(let r=8*n;r<8*n+a;++r){let n=t[e][r];for(let e=0;e<f;++e){let t=e*64+(r&7)*8;for(let e=0;e<8;++e)o.setUint16(n+e*2*s.type,y[t+e],!0);n+=16*s.type}if(u!=f){let e=f*64+(r&7)*8;for(let t=0;t<p;++t)o.setUint16(n+t*2*s.type,y[e+t],!0)}}}s.decoded=!0}function re(e,t,n){let r,i=1;for(;i<64;)r=t[e.value],r==65280?i=64:r>>8==255?i+=r&255:(n[i]=r,i++),e.value++}function R(e,t){t[0]=U.fromHalfFloat(e[0]),t[1]=U.fromHalfFloat(e[1]),t[2]=U.fromHalfFloat(e[5]),t[3]=U.fromHalfFloat(e[6]),t[4]=U.fromHalfFloat(e[14]),t[5]=U.fromHalfFloat(e[15]),t[6]=U.fromHalfFloat(e[27]),t[7]=U.fromHalfFloat(e[28]),t[8]=U.fromHalfFloat(e[2]),t[9]=U.fromHalfFloat(e[4]),t[10]=U.fromHalfFloat(e[7]),t[11]=U.fromHalfFloat(e[13]),t[12]=U.fromHalfFloat(e[16]),t[13]=U.fromHalfFloat(e[26]),t[14]=U.fromHalfFloat(e[29]),t[15]=U.fromHalfFloat(e[42]),t[16]=U.fromHalfFloat(e[3]),t[17]=U.fromHalfFloat(e[8]),t[18]=U.fromHalfFloat(e[12]),t[19]=U.fromHalfFloat(e[17]),t[20]=U.fromHalfFloat(e[25]),t[21]=U.fromHalfFloat(e[30]),t[22]=U.fromHalfFloat(e[41]),t[23]=U.fromHalfFloat(e[43]),t[24]=U.fromHalfFloat(e[9]),t[25]=U.fromHalfFloat(e[11]),t[26]=U.fromHalfFloat(e[18]),t[27]=U.fromHalfFloat(e[24]),t[28]=U.fromHalfFloat(e[31]),t[29]=U.fromHalfFloat(e[40]),t[30]=U.fromHalfFloat(e[44]),t[31]=U.fromHalfFloat(e[53]),t[32]=U.fromHalfFloat(e[10]),t[33]=U.fromHalfFloat(e[19]),t[34]=U.fromHalfFloat(e[23]),t[35]=U.fromHalfFloat(e[32]),t[36]=U.fromHalfFloat(e[39]),t[37]=U.fromHalfFloat(e[45]),t[38]=U.fromHalfFloat(e[52]),t[39]=U.fromHalfFloat(e[54]),t[40]=U.fromHalfFloat(e[20]),t[41]=U.fromHalfFloat(e[22]),t[42]=U.fromHalfFloat(e[33]),t[43]=U.fromHalfFloat(e[38]),t[44]=U.fromHalfFloat(e[46]),t[45]=U.fromHalfFloat(e[51]),t[46]=U.fromHalfFloat(e[55]),t[47]=U.fromHalfFloat(e[60]),t[48]=U.fromHalfFloat(e[21]),t[49]=U.fromHalfFloat(e[34]),t[50]=U.fromHalfFloat(e[37]),t[51]=U.fromHalfFloat(e[47]),t[52]=U.fromHalfFloat(e[50]),t[53]=U.fromHalfFloat(e[56]),t[54]=U.fromHalfFloat(e[59]),t[55]=U.fromHalfFloat(e[61]),t[56]=U.fromHalfFloat(e[35]),t[57]=U.fromHalfFloat(e[36]),t[58]=U.fromHalfFloat(e[48]),t[59]=U.fromHalfFloat(e[49]),t[60]=U.fromHalfFloat(e[57]),t[61]=U.fromHalfFloat(e[58]),t[62]=U.fromHalfFloat(e[62]),t[63]=U.fromHalfFloat(e[63])}function B(e){let t=.5*Math.cos(3.14159/4),n=.5*Math.cos(3.14159/16),r=.5*Math.cos(3.14159/8),i=.5*Math.cos(3*3.14159/16),a=.5*Math.cos(15.70795/16),o=.5*Math.cos(3*3.14159/8),s=.5*Math.cos(21.99113/16),c=[,,,,],l=[,,,,],u=[,,,,],d=[,,,,];for(let f=0;f<8;++f){let p=f*8;c[0]=r*e[p+2],c[1]=o*e[p+2],c[2]=r*e[p+6],c[3]=o*e[p+6],l[0]=n*e[p+1]+i*e[p+3]+a*e[p+5]+s*e[p+7],l[1]=i*e[p+1]-s*e[p+3]-n*e[p+5]-a*e[p+7],l[2]=a*e[p+1]-n*e[p+3]+s*e[p+5]+i*e[p+7],l[3]=s*e[p+1]-a*e[p+3]+i*e[p+5]-n*e[p+7],u[0]=t*(e[p+0]+e[p+4]),u[3]=t*(e[p+0]-e[p+4]),u[1]=c[0]+c[3],u[2]=c[1]-c[2],d[0]=u[0]+u[1],d[1]=u[3]+u[2],d[2]=u[3]-u[2],d[3]=u[0]-u[1],e[p+0]=d[0]+l[0],e[p+1]=d[1]+l[1],e[p+2]=d[2]+l[2],e[p+3]=d[3]+l[3],e[p+4]=d[3]-l[3],e[p+5]=d[2]-l[2],e[p+6]=d[1]-l[1],e[p+7]=d[0]-l[0]}for(let f=0;f<8;++f)c[0]=r*e[16+f],c[1]=o*e[16+f],c[2]=r*e[48+f],c[3]=o*e[48+f],l[0]=n*e[8+f]+i*e[24+f]+a*e[40+f]+s*e[56+f],l[1]=i*e[8+f]-s*e[24+f]-n*e[40+f]-a*e[56+f],l[2]=a*e[8+f]-n*e[24+f]+s*e[40+f]+i*e[56+f],l[3]=s*e[8+f]-a*e[24+f]+i*e[40+f]-n*e[56+f],u[0]=t*(e[f]+e[32+f]),u[3]=t*(e[f]-e[32+f]),u[1]=c[0]+c[3],u[2]=c[1]-c[2],d[0]=u[0]+u[1],d[1]=u[3]+u[2],d[2]=u[3]-u[2],d[3]=u[0]-u[1],e[0+f]=d[0]+l[0],e[8+f]=d[1]+l[1],e[16+f]=d[2]+l[2],e[24+f]=d[3]+l[3],e[32+f]=d[3]-l[3],e[40+f]=d[2]-l[2],e[48+f]=d[1]-l[1],e[56+f]=d[0]-l[0]}function H(e){for(let t=0;t<64;++t){let n=e[0][t],r=e[1][t],i=e[2][t];e[0][t]=n+1.5747*i,e[1][t]=n-.1873*r-.4682*i,e[2][t]=n+1.8556*r}}let ie=new Float32Array(1),ae=new Uint32Array(ie.buffer);function W(e){ie[0]=e;let t=ae[0],n=t>>>16&32768,r=t&2147483647;return r>=1199570944?n|(r>2139095040?32256:31744):r<947912704?(ie[0]=Math.abs(e)+.5,n|ae[0]-1056964608):n|r+4095+(r>>>13&1)-939524096>>>13}function se(e,t,n){if(u===null){u=new Uint16Array(65536);for(let e=1;e<65536;++e){if((e&31744)==31744)continue;let t=U.fromHalfFloat(e),n=Math.abs(t),r=n<=1?n**2.2:c**(n-1);u[e]=W(t<0?-r:r)}}for(let r=0;r<64;++r)t[n+r]=u[W(e[r])]}function G(e){return new DataView(e.array.buffer,e.offset.value,e.size)}function K(e){let t=e.viewer.buffer.slice(e.offset.value,e.offset.value+e.size),n=new Uint8Array(L(t)),r=new Uint8Array(n.length);return F(n),I(n,r),new DataView(r.buffer)}function q(e){let t=$t(e.array.slice(e.offset.value,e.offset.value+e.size)),n=new Uint8Array(t.length);return F(t),I(t,n),new DataView(n.buffer)}function ce(e){let r=e.viewer,i={value:e.offset.value},a=new Uint16Array(e.columns*e.lines*(e.inputChannels.length*e.type)),o=new Uint8Array(n),s=0,c=Array(e.inputChannels.length);for(let t=0,n=e.inputChannels.length;t<n;t++)c[t]={},c[t].start=s,c[t].end=c[t].start,c[t].nx=e.columns,c[t].ny=e.lines,c[t].size=e.type,s+=c[t].nx*c[t].ny*c[t].size;let l=xe(r,i),u=xe(r,i);if(u>=n)throw Error(`THREE.EXRLoader: Something is wrong with PIZ_COMPRESSION BITMAP_SIZE`);if(l<=u)for(let e=0;e<u-l+1;e++)o[e+l]=J(r,i);let f=new Uint16Array(t),p=d(o,f),m=ve(r,i);N(e.array,r,i,m,a,s);for(let t=0;t<e.inputChannels.length;++t){let e=c[t];for(let n=0;n<c[t].size;++n)j(a,e.start+n,e.nx,e.size,e.ny,e.nx*e.size,p)}P(f,a,s);let h=0,g=new Uint8Array(a.buffer.byteLength);for(let t=0;t<e.lines;t++)for(let t=0;t<e.inputChannels.length;t++){let e=c[t],n=e.nx*e.size,r=new Uint8Array(a.buffer,e.end*2,n*2);g.set(r,h),h+=n*2,e.end+=n}return new DataView(g.buffer)}function le(e){let t=$t(e.array.slice(e.offset.value,e.offset.value+e.size)),n=e.inputChannels.length*e.lines*e.columns*e.totalBytes,r=new ArrayBuffer(n),i=new DataView(r),a=0,o=0,s=[,,,,];for(let n=0;n<e.lines;n++)for(let n=0;n<e.inputChannels.length;n++){let r=0;switch(e.inputChannels[n].pixelType){case 1:s[0]=a,s[1]=s[0]+e.columns,a=s[1]+e.columns;for(let n=0;n<e.columns;++n){let e=t[s[0]++]<<8|t[s[1]++];r+=e,i.setUint16(o,r,!0),o+=2}break;case 2:s[0]=a,s[1]=s[0]+e.columns,s[2]=s[1]+e.columns,a=s[2]+e.columns;for(let n=0;n<e.columns;++n){let e=t[s[0]++]<<24|t[s[1]++]<<16|t[s[2]++]<<8;r+=e,i.setUint32(o,r,!0),o+=4}}}return i}function ue(e){let t=e.array,n=e.offset.value,r=e.columns,i=e.lines,a=e.inputChannels,o=e.totalBytes,s=Ye.compression===`B44A_COMPRESSION`,c=new Uint8Array(i*r*o),u=new Uint16Array(16),d=0;for(let e=0;e<a.length;e++){let f=a[e],p=f.pixelType*2,m=Math.ceil(r/f.xSampling),h=Math.ceil(i/f.ySampling),g=f.xSampling===1&&f.ySampling===1;if(f.pixelType!==1){for(let e=0;e<h;e++)if(g){let i=e*r*o+d*r;for(let e=0;e<m*p;e++)c[i+e]=t[n++]}else n+=m*p;d+=p;continue}let _=Math.ceil(m/4),v=Math.ceil(h/4);for(let e=0;e<v;e++)for(let a=0;a<_;a++){if(s&&t[n+2]>=52){let e=t[n]<<8|t[n+1],r=e&32768?e&32767:~e&65535;u.fill(r),n+=3}else{let e=t[n]<<8|t[n+1],r=t[n+2]>>2,i=32<<r,a=e+((t[n+2]<<4|t[n+3]>>4)&63)*(1<<r)-i&65535,o=a+((t[n+3]<<2|t[n+4]>>6)&63)*(1<<r)-i&65535,s=o+(t[n+4]&63)*(1<<r)-i&65535,c=e+(t[n+5]>>2&63)*(1<<r)-i&65535,l=a+((t[n+5]<<4|t[n+6]>>4)&63)*(1<<r)-i&65535,d=o+((t[n+6]<<2|t[n+7]>>6)&63)*(1<<r)-i&65535,f=s+(t[n+7]&63)*(1<<r)-i&65535,p=c+(t[n+8]>>2&63)*(1<<r)-i&65535,m=l+((t[n+8]<<4|t[n+9]>>4)&63)*(1<<r)-i&65535,h=d+((t[n+9]<<2|t[n+10]>>6)&63)*(1<<r)-i&65535,g=f+(t[n+10]&63)*(1<<r)-i&65535,_=[e,c,p,p+(t[n+11]>>2&63)*(1<<r)-i&65535,a,l,m,m+((t[n+11]<<4|t[n+12]>>4)&63)*(1<<r)-i&65535,o,d,h,h+((t[n+12]<<2|t[n+13]>>6)&63)*(1<<r)-i&65535,s,f,g,g+(t[n+13]&63)*(1<<r)-i&65535];for(let e=0;e<16;e++)u[e]=_[e]&32768?_[e]&32767:~_[e]&65535;n+=14}if(f.pLinear){if(l===null){l=new Uint16Array(65536);for(let e=0;e<65536;e++)if((e&31744)==31744||e>32768)l[e]=0;else{let t=U.fromHalfFloat(e);l[e]=t<=0?0:U.toHalfFloat(8*Math.log(t))}}for(let e=0;e<16;e++)u[e]=l[u[e]]}for(let t=0;t<4;t++){let n=e*4+t;if(!(n>=h))for(let e=0;e<4;e++){let s=a*4+e;if(s>=m)continue;let l=u[t*4+e];for(let e=0;e<f.ySampling;e++){let t=n*f.ySampling+e;if(!(t>=i))for(let e=0;e<f.xSampling;e++){let n=s*f.xSampling+e;if(n>=r)continue;let i=t*r*o+d*r+n*2;c[i]=l&255,c[i+1]=l>>8&255}}}}}d+=2}return new DataView(c.buffer)}function de(e){let t=e.viewer,n={value:e.offset.value},r=new Uint8Array(e.columns*e.lines*(e.inputChannels.length*e.type*2)),i={version:Y(t,n),unknownUncompressedSize:Y(t,n),unknownCompressedSize:Y(t,n),acCompressedSize:Y(t,n),dcCompressedSize:Y(t,n),rleCompressedSize:Y(t,n),rleUncompressedSize:Y(t,n),rleRawSize:Y(t,n),totalAcUncompressedCount:Y(t,n),totalDcUncompressedCount:Y(t,n),acCompression:Y(t,n)};if(i.version<2)throw Error(`THREE.EXRLoader: `+Ye.compression+` version `+i.version+` is unsupported`);let a=[],o=xe(t,n)-2;for(;o>0;){let e=fe(t.buffer,n),r=J(t,n),i=r>>2&3,s=(r>>4)-1,c=new Int8Array([s])[0],l=J(t,n);a.push({name:e,index:c,type:l,compression:i}),o-=e.length+3}let s=Ye.channels,c=Array(e.inputChannels.length);for(let t=0;t<e.inputChannels.length;++t){let n=c[t]={},r=s[t];n.name=r.name,n.compression=0,n.decoded=!1,n.type=r.pixelType,n.pLinear=r.pLinear,n.width=e.columns,n.height=e.lines}let l={idx:[,,,]};for(let t=0;t<e.inputChannels.length;++t){let e=c[t],n=e.name.lastIndexOf(`.`),r=n>=0?e.name.substring(n+1):e.name;for(let n=0;n<a.length;++n){let i=a[n];r===i.name&&e.type===i.type&&(e.compression=i.compression,i.index>=0&&(l.idx[i.index]=t),e.offset=t)}}let u,d,f;if(i.acCompressedSize>0)switch(i.acCompression){case 0:u=new Uint16Array(i.totalAcUncompressedCount),N(e.array,t,n,i.acCompressedSize,u,i.totalAcUncompressedCount);break;case 1:let r=$t(e.array.slice(n.value,n.value+i.totalAcUncompressedCount));u=new Uint16Array(r.buffer),n.value+=i.totalAcUncompressedCount}if(i.dcCompressedSize>0){let t={array:e.array,offset:n,size:i.dcCompressedSize};d=new Uint16Array(q(t).buffer),n.value+=i.dcCompressedSize}i.rleRawSize>0&&(f=L($t(e.array.slice(n.value,n.value+i.rleCompressedSize)).buffer),n.value+=i.rleCompressedSize);let p=0,m=Array(c.length);for(let e=0;e<m.length;++e)m[e]=[];for(let t=0;t<e.lines;++t)for(let t=0;t<c.length;++t)m[t].push(p),p+=c[t].width*e.type*2;l.idx[0]!==void 0&&c[l.idx[0]]&&te(l,m,c,u,d,r);for(let t=0;t<c.length;++t){let n=c[t];if(!n.decoded)switch(n.compression){case 2:let i=0,a=0;for(let o=0;o<e.lines;++o){let e=m[t][i];for(let t=0;t<n.width;++t){for(let t=0;t<2*n.type;++t)r[e++]=f[a+t*n.width*n.height];a++}i++}break;case 1:ne(t,m,c,u,d,r);break;default:throw Error(`THREE.EXRLoader: unsupported channel compression`)}}return new DataView(r.buffer)}function fe(e,t){let n=new Uint8Array(e),r=0;for(;n[t.value+r]!=0;)r+=1;let i=new TextDecoder().decode(n.slice(t.value,t.value+r));return t.value=t.value+r+1,i}function pe(e,t,n){let r=new TextDecoder().decode(new Uint8Array(e).slice(t.value,t.value+n));return t.value+=n,r}function me(e,t){return[_e(e,t),ve(e,t)]}function ge(e,t){return[ve(e,t),ve(e,t)]}function _e(e,t){let n=e.getInt32(t.value,!0);return t.value+=4,n}function ve(e,t){let n=e.getUint32(t.value,!0);return t.value+=4,n}function ye(e,t){let n=e[t.value];return t.value+=1,n}function J(e,t){let n=e.getUint8(t.value);return t.value+=1,n}let Y=function(e,t){let n=Number(e.getBigInt64(t.value,!0));return t.value+=8,n};function X(e,t){let n=e.getFloat32(t.value,!0);return t.value+=4,n}function be(e,t){return U.toHalfFloat(X(e,t))}function xe(e,t){let n=e.getUint16(t.value,!0);return t.value+=2,n}function Se(e,t){return U.fromHalfFloat(xe(e,t))}function Ce(e,t,n,r){let i=n.value,a=[];for(;n.value<i+r-1;){let r=fe(t,n),i=_e(e,n),o=J(e,n);n.value+=3;let s=_e(e,n),c=_e(e,n);a.push({name:r,pixelType:i,pLinear:o,xSampling:s,ySampling:c})}return n.value+=1,a}function we(e,t){return{redX:X(e,t),redY:X(e,t),greenX:X(e,t),greenY:X(e,t),blueX:X(e,t),blueY:X(e,t),whiteX:X(e,t),whiteY:X(e,t)}}function Te(e,t){return[`NO_COMPRESSION`,`RLE_COMPRESSION`,`ZIPS_COMPRESSION`,`ZIP_COMPRESSION`,`PIZ_COMPRESSION`,`PXR24_COMPRESSION`,`B44_COMPRESSION`,`B44A_COMPRESSION`,`DWAA_COMPRESSION`,`DWAB_COMPRESSION`][J(e,t)]}function Ee(e,t){return{xMin:_e(e,t),yMin:_e(e,t),xMax:_e(e,t),yMax:_e(e,t)}}function De(e,t){return[`INCREASING_Y`,`DECREASING_Y`,`RANDOM_Y`][J(e,t)]}function Oe(e,t){return[`ENVMAP_LATLONG`,`ENVMAP_CUBE`][J(e,t)]}function ke(e,t){let n=[`ONE_LEVEL`,`MIPMAP_LEVELS`,`RIPMAP_LEVELS`],r=[`ROUND_DOWN`,`ROUND_UP`],i=ve(e,t),a=ve(e,t),o=J(e,t);return{xSize:i,ySize:a,levelMode:n[o&15],roundingMode:r[o>>4]}}function Ae(e,t){return[X(e,t),X(e,t)]}function je(e,t){return[X(e,t),X(e,t),X(e,t)]}function Me(e,t,n,r,i){if(r===`string`||r===`stringvector`||r===`iccProfile`)return pe(t,n,i);if(r===`chlist`)return Ce(e,t,n,i);if(r===`chromaticities`)return we(e,n);if(r===`compression`)return Te(e,n);if(r===`box2i`)return Ee(e,n);if(r===`envmap`)return Oe(e,n);if(r===`tiledesc`)return ke(e,n);if(r===`lineOrder`)return De(e,n);if(r===`float`)return X(e,n);if(r===`v2f`)return Ae(e,n);if(r===`v3f`)return je(e,n);if(r===`int`)return _e(e,n);if(r===`rational`)return me(e,n);if(r===`timecode`)return ge(e,n);if(r===`preview`||r===`deepImageState`||r===`idmanifest`)return n.value+=i,`skipped`;n.value+=i}function Ne(e,t){let n=Math.log2(e);return t==`ROUND_DOWN`?Math.floor(n):Math.ceil(n)}function Pe(e,t,n){let r=0;switch(e.levelMode){case`ONE_LEVEL`:r=1;break;case`MIPMAP_LEVELS`:r=Ne(Math.max(t,n),e.roundingMode)+1;break;case`RIPMAP_LEVELS`:throw Error(`THREE.EXRLoader: RIPMAP_LEVELS tiles currently unsupported.`)}return r}function Fe(e,t,n,r){let i=Array(e);for(let a=0;a<e;a++){let e=1<<a,o=t/e|0;r==`ROUND_UP`&&o*e<t&&(o+=1),i[a]=(Math.max(o,1)+n-1)/n|0}return i}function Ie(){let e=this,t=e.offset,n={value:0};for(let r=0;r<e.tileCount;r++){let r=_e(e.viewer,t),i=_e(e.viewer,t);t.value+=8,e.size=ve(e.viewer,t);let a=r*e.blockWidth,o=i*e.blockHeight;e.columns=a+e.blockWidth>e.width?e.width-a:e.blockWidth,e.lines=o+e.blockHeight>e.height?e.height-o:e.blockHeight;let s=e.columns*e.totalBytes,c=e.size<e.lines*s?e.uncompress(e):G(e);t.value+=e.size;for(let t=0;t<e.lines;t++){let r=t*e.columns*e.totalBytes;for(let i=0;i<e.inputChannels.length;i++){let s=Ye.channels[i].name,l=e.channelByteOffsets[s]*e.columns,u=e.decodeChannels[s];if(u===void 0)continue;n.value=r+l;let d=(e.height-(1+o+t))*e.outLineWidth;for(let t=0;t<e.columns;t++){let r=d+(t+a)*e.outputChannels+u;e.byteArray[r]=e.getter(c,n)}}}}}function Le(){let e=this,t=e.offset,n={value:0};for(let r=0;r<e.height/e.blockHeight;r++){let r=_e(e.viewer,t)-Ye.dataWindow.yMin;e.size=ve(e.viewer,t),e.lines=r+e.blockHeight>e.height?e.height-r:e.blockHeight;let i=e.columns*e.totalBytes,a=e.size<e.lines*i?e.uncompress(e):G(e);t.value+=e.size;for(let t=0;t<e.lines;t++){let o=r+t,s=t*i,c=(e.height-1-o)*e.outLineWidth;for(let t=0;t<e.inputChannels.length;t++){let r=Ye.channels[t].name,i=e.channelByteOffsets[r]*e.columns,o=e.decodeChannels[r];if(o!==void 0){n.value=s+i;for(let t=0;t<e.columns;t++){let r=c+t*e.outputChannels+o;e.byteArray[r]=e.getter(a,n)}}}}}}function Re(){let e=this,t=e.chunkOffsets,n={value:0};for(let r=0;r<t.length;r++){let i={value:t[r]};i.value+=4;let a=_e(e.viewer,i)-Ye.dataWindow.yMin;e.size=ve(e.viewer,i),e.lines=a+e.blockHeight>e.height?e.height-a:e.blockHeight;let o=e.columns*e.totalBytes,s=e.size<e.lines*o,c=e.offset;e.offset=i;let l=s?e.uncompress(e):G(e);e.offset=c;for(let t=0;t<e.lines;t++){let r=a+t,i=t*o,s=(e.height-1-r)*e.outLineWidth;for(let t=0;t<e.inputChannels.length;t++){let r=Ye.channels[t].name,a=e.channelByteOffsets[r]*e.columns,o=e.decodeChannels[r];if(o!==void 0){n.value=i+a;for(let t=0;t<e.columns;t++){let r=s+t*e.outputChannels+o;e.byteArray[r]=e.getter(l,n)}}}}}}function ze(e,t,n,r){if(n===0)return null;let i=e.slice(t,t+n);switch(r){case`NO_COMPRESSION`:return new DataView(i.buffer,i.byteOffset,i.byteLength);case`RLE_COMPRESSION`:{let e=new Uint8Array(L(i.buffer.slice(i.byteOffset,i.byteOffset+i.byteLength))),t=new Uint8Array(e.length);return F(e),I(e,t),new DataView(t.buffer)}case`ZIPS_COMPRESSION`:{let e=$t(i),t=new Uint8Array(e.length);return F(e),I(e,t),new DataView(t.buffer)}default:throw Error(`THREE.EXRLoader: `+r+` is unsupported for deep data`)}}function Be(){let e=this,t=e.chunkOffsets,n=e.width,r=e.height,i=e.deepChannels,a=Ye.compression,o=e.multiPart,s=e.decodeChannels,c=e.outputChannels,l=e.byteArray instanceof Uint16Array,u=-1;for(let e=0;e<i.length;e++)if(i[e].name===`A`){u=e;break}for(let d=0;d<t.length;d++){let f={value:t[d]};o&&(f.value+=4);let p=_e(e.viewer,f)-Ye.dataWindow.yMin,m=Y(e.viewer,f),h=Y(e.viewer,f);Y(e.viewer,f);let g=ze(e.array,f.value,m,a);if(f.value+=m,g===null)continue;let _=new Uint32Array(n);for(let e=0;e<n;e++)_[e]=g.getUint32(e*4,!0);let v=_[n-1];if(v===0){f.value+=h;continue}let y=ze(e.array,f.value,h,a),b=[],x=0;for(let e=0;e<i.length;e++)b.push(x),x+=v*i[e].bytesPerSample;let S=(r-1-p)*e.outLineWidth;for(let t=0;t<n;t++){let n=t===0?0:_[t-1],r=_[t]-n;if(r===0)continue;let a=new Float32Array(c),o=0;for(let e=0;e<r;e++){let t=n+e,r=1-o;if(r<=0)break;let c=1;if(u>=0){let e=i[u].bytesPerSample,n=b[u]+t*e;c=e===2?U.fromHalfFloat(y.getUint16(n,!0)):y.getFloat32(n,!0)}for(let e=0;e<i.length;e++){let n=i[e],o=s[n.name];if(o===void 0)continue;let c=n.bytesPerSample,l=b[e]+t*c,u=c===2?U.fromHalfFloat(y.getUint16(l,!0)):y.getFloat32(l,!0);a[o]+=u*r}o+=c*r}s.A!==void 0&&(a[s.A]=o);let d=S+t*c;for(let t=0;t<c;t++)e.byteArray[d+t]=l?U.toHalfFloat(a[t]):a[t]}}}function Ve(e,t,n){let r={},i=!1;for(;;){let a=fe(t,n);if(a===``)break;i=!0;let o=fe(t,n),s=Me(e,t,n,o,ve(e,n));s===void 0?console.warn(`THREE.EXRLoader: Skipped unknown header attribute type \'${o}\'.`):r[a]=s}return i?r:null}function He(e,t,n){if(e.getUint32(0,!0)!=20000630)throw Error(`THREE.EXRLoader: Provided file doesn't appear to be in OpenEXR format.`);let r=e.getUint8(4),i=e.getUint8(5),a={singleTile:!!(i&2),longName:!!(i&4),deepFormat:!!(i&8),multiPart:!!(i&16)};n.value=8;let o=[];if(a.multiPart){for(;;){let i=Ve(e,t,n);if(i===null)break;i.version=r,i.spec=a,o.push(i)}if(o.length===0)throw Error(`THREE.EXRLoader: No valid part headers found.`)}else{let i=Ve(e,t,n);i.version=r,i.spec=a,o.push(i)}return o}function Ue(e,t,n,r,i,a){let s={size:0,viewer:t,array:n,offset:r,width:e.dataWindow.xMax-e.dataWindow.xMin+1,height:e.dataWindow.yMax-e.dataWindow.yMin+1,inputChannels:e.channels,channelByteOffsets:{},shouldExpand:!1,yCbCr:!1,totalBytes:null,columns:null,lines:null,type:null,uncompress:null,getter:null,format:null,colorSpace:V};switch(e.compression){case`NO_COMPRESSION`:s.blockHeight=1,s.uncompress=G;break;case`RLE_COMPRESSION`:s.blockHeight=1,s.uncompress=K;break;case`ZIPS_COMPRESSION`:s.blockHeight=1,s.uncompress=q;break;case`ZIP_COMPRESSION`:s.blockHeight=16,s.uncompress=q;break;case`PIZ_COMPRESSION`:s.blockHeight=32,s.uncompress=ce;break;case`PXR24_COMPRESSION`:s.blockHeight=16,s.uncompress=le;break;case`B44_COMPRESSION`:case`B44A_COMPRESSION`:s.blockHeight=32,s.uncompress=ue;break;case`DWAA_COMPRESSION`:s.blockHeight=32,s.uncompress=de;break;case`DWAB_COMPRESSION`:s.blockHeight=256,s.uncompress=de;break;default:throw Error(`THREE.EXRLoader: `+e.compression+` is unsupported`)}let c={};for(let t of e.channels)switch(t.name){case`BY`:case`RY`:case`Y`:case`R`:case`G`:case`B`:case`A`:c[t.name]=!0,s.type=t.pixelType}let l=!1,u=!1;if(c.Y&&c.RY&&c.BY)s.outputChannels=4,s.yCbCr=!0;else if(c.R&&c.G&&c.B)s.outputChannels=4;else if(c.Y)s.outputChannels=1;else throw Error(`THREE.EXRLoader: file contains unsupported data channels.`);switch(s.outputChannels){case 4:a==1023?(l=!c.A,s.format=b,s.colorSpace=V,s.outputChannels=4,s.decodeChannels={R:0,G:1,B:2,A:3}):a==1030?(s.format=oe,s.colorSpace=V,s.outputChannels=2,s.decodeChannels={R:0,G:1}):a==1028?(s.format=p,s.colorSpace=V,s.outputChannels=1,s.decodeChannels={R:0}):u=!0;break;case 1:a==1023?(l=!0,s.format=b,s.colorSpace=V,s.outputChannels=4,s.shouldExpand=!0,s.decodeChannels={Y:0}):a==1030?(s.format=oe,s.colorSpace=V,s.outputChannels=2,s.shouldExpand=!0,s.decodeChannels={Y:0}):a==1028?(s.format=p,s.colorSpace=V,s.outputChannels=1,s.decodeChannels={Y:0}):u=!0;break;default:u=!0}if(u)throw Error(`THREE.EXRLoader: invalid output format for specified file.`);if(s.yCbCr&&(s.format=b,s.outputChannels=4,s.decodeChannels={Y:0,RY:1,BY:2},l=!0),s.type==1)switch(i){case he:s.getter=Se;break;case o:s.getter=xe}else if(s.type==2)switch(i){case he:s.getter=X;break;case o:s.getter=be}else throw Error(`THREE.EXRLoader: unsupported pixelType `+s.type+` for `+e.compression+`.`);s.columns=s.width;let d=s.width*s.height*s.outputChannels;switch(i){case he:s.byteArray=new Float32Array(d),l&&s.byteArray.fill(1,0,d);break;case o:s.byteArray=new Uint16Array(d),l&&s.byteArray.fill(15360,0,d);break;default:console.error(`THREE.EXRLoader: unsupported type: `,i)}let f=0;for(let t of e.channels)s.decodeChannels[t.name]!==void 0&&(s.channelByteOffsets[t.name]=f),f+=t.pixelType*2;if(s.totalBytes=f,s.outLineWidth=s.width*s.outputChannels,e.spec.deepFormat){s.deepChannels=[];let t=0;for(let n of e.channels){let e=n.pixelType===0?4:n.pixelType*2;s.deepChannels.push({name:n.name,pixelType:n.pixelType,bytesPerSample:e}),t+=e}s.deepBytesPerSample=t,s.chunkOffsets=e._chunkOffsets,s.multiPart=e.spec.multiPart,s.decode=Be.bind(s)}else if(e.spec.singleTile){s.blockHeight=e.tiles.ySize,s.blockWidth=e.tiles.xSize;let n=Pe(e.tiles,s.width,s.height),i=Fe(n,s.width,e.tiles.xSize,e.tiles.roundingMode),a=Fe(n,s.height,e.tiles.ySize,e.tiles.roundingMode);s.tileCount=i[0]*a[0];for(let e=0;e<n;e++)for(let n=0;n<a[e];n++)for(let n=0;n<i[e];n++)Y(t,r);s.decode=Ie.bind(s)}else if(e.spec.multiPart)s.blockWidth=s.width,s.chunkOffsets=e._chunkOffsets,s.decode=Re.bind(s);else{s.blockWidth=s.width;let e=Math.ceil(s.height/s.blockHeight);for(let n=0;n<e;n++)Y(t,r);s.decode=Le.bind(s)}return s}let We={value:0},Ge=new DataView(e),Ke=new Uint8Array(e),qe=He(Ge,e,We),Je=Math.max(0,Math.min(this.part,qe.length-1)),Ye=qe[Je];if(Ye.spec.multiPart||Ye.spec.deepFormat)for(let e=0;e<qe.length;e++){let t=qe[e].chunkCount;if(e===Je){Ye._chunkOffsets=[];for(let e=0;e<t;e++)Ye._chunkOffsets.push(Y(Ge,We))}else for(let e=0;e<t;e++)Y(Ge,We)}let Xe=Ue(Ye,Ge,Ke,We,this.type,this.outputFormat);if(Xe.decode(),Xe.shouldExpand){let e=Xe.byteArray;if(this.outputFormat==1023)for(let t=0;t<e.length;t+=4)e[t+2]=e[t+1]=e[t];else if(this.outputFormat==1030)for(let t=0;t<e.length;t+=2)e[t+1]=e[t]}if(Xe.yCbCr){let e=Xe.byteArray,t=Xe.width*Xe.height;if(this.type===1016)for(let n=0;n<t;n++){let t=n*4,r=U.fromHalfFloat(e[t]),i=U.fromHalfFloat(e[t+1]),a=U.fromHalfFloat(e[t+2]),o=(1+i)*r,s=(1+a)*r,c=(r-o*.2126-s*.0722)/.7152;e[t]=U.toHalfFloat(Math.max(0,o)),e[t+1]=U.toHalfFloat(Math.max(0,c)),e[t+2]=U.toHalfFloat(Math.max(0,s))}else for(let n=0;n<t;n++){let t=n*4,r=e[t],i=e[t+1],a=e[t+2],o=(1+i)*r,s=(1+a)*r;e[t]=Math.max(0,o),e[t+1]=Math.max(0,(r-o*.2126-s*.0722)/.7152),e[t+2]=Math.max(0,s)}}return{header:Ye,width:Xe.width,height:Xe.height,data:Xe.byteArray,format:Xe.format,colorSpace:Xe.colorSpace,type:this.type,minFilter:z,magFilter:z,generateMipmaps:!1,flipY:!1}}setDataType(e){return this.type=e,this}setOutputFormat(e){return this.outputFormat=e,this}setPart(e){return this.part=e,this}},nn=class extends P{load(e,t,n,r){let i=new d(this.manager);i.setResponseType(`arraybuffer`),i.setRequestHeader(this.requestHeader),i.setPath(this.path),i.setWithCredentials(this.withCredentials),i.load(e,n=>{dt(n instanceof ArrayBuffer);try{t(n)}catch(t){r==null?console.error(t):r(t),this.manager.itemError(e)}},n,r)}};function rn(e){return e instanceof Re?e.getContext().getExtension(`OES_texture_float_linear`)!=null:e.backend.hasFeature?.(`float32-filterable`)??!1}var an=`This is not an object`,on=`This is not a Float16Array object`,sn=`This constructor is not a subclass of Float16Array`,cn=`The constructor property value is not an object`,ln=`Species constructor didn't return TypedArray object`,un=`Derived constructor created TypedArray object which was too small length`,dn=`Attempting to access detached ArrayBuffer`,fn=`Cannot convert undefined or null to object`,pn=`Cannot mix BigInt and other types, use explicit conversions`,mn=`@@iterator property is not callable`,hn=`Reduce of empty array with no initial value`,gn=`The comparison function must be either a function or undefined`,_n=`Offset is out of bounds`;function vn(e){return(t,...n)=>bn(e,t,n)}function yn(e,t){return vn(wn(e,t).get)}var{apply:bn,construct:xn,defineProperty:Sn,get:Cn,getOwnPropertyDescriptor:wn,getPrototypeOf:Tn,has:En,ownKeys:Dn,set:On,setPrototypeOf:kn}=Reflect,An=Proxy,{EPSILON:jn,MAX_SAFE_INTEGER:Mn,isFinite:Nn,isNaN:Pn}=Number,{iterator:Fn,species:In,toStringTag:Ln,for:Rn}=Symbol,zn=Object,{create:Bn,defineProperty:Vn,freeze:Hn,is:Un}=zn,Wn=zn.prototype,Gn=Wn.__lookupGetter__?vn(Wn.__lookupGetter__):(e,t)=>{if(e==null)throw zr(fn);let n=zn(e);do{let e=wn(n,t);if(e!==void 0)return Kn(e,`get`)?e.get:void 0}while((n=Tn(n))!==null)},Kn=zn.hasOwn||vn(Wn.hasOwnProperty),qn=Array,Jn=qn.isArray,Yn=qn.prototype,Xn=vn(Yn.join),Zn=vn(Yn.push),Qn=vn(Yn.toLocaleString),$n=Yn[Fn],er=vn($n),{abs:tr,trunc:nr}=Math,rr=ArrayBuffer,ir=rr.isView,ar=rr.prototype,or=vn(ar.slice),sr=yn(ar,`byteLength`),cr=typeof SharedArrayBuffer<`u`?SharedArrayBuffer:null,lr=cr&&yn(cr.prototype,`byteLength`),ur=Tn(Uint8Array),dr=ur.from,fr=ur.prototype,pr=fr[Fn],mr=vn(fr.keys),hr=vn(fr.values),gr=vn(fr.entries),_r=vn(fr.set),vr=vn(fr.reverse),yr=vn(fr.fill),br=vn(fr.copyWithin),xr=vn(fr.sort),Sr=vn(fr.slice),Cr=vn(fr.subarray),wr=yn(fr,`buffer`),Tr=yn(fr,`byteOffset`),Er=yn(fr,`length`),Dr=yn(fr,Ln),Or=Uint8Array,kr=Uint16Array,Ar=(...e)=>bn(dr,kr,e),jr=Uint32Array,Mr=Float32Array,Nr=Tn([][Fn]()),Pr=vn(Nr.next),Fr=vn((function*(){})().next),Ir=Tn(Nr),Lr=DataView.prototype,Rr=vn(Lr.getUint16),zr=TypeError,Br=RangeError,Vr=WeakSet,Hr=Vr.prototype,Ur=vn(Hr.add),Wr=vn(Hr.has),Gr=WeakMap,Kr=Gr.prototype,qr=vn(Kr.get),Jr=vn(Kr.has),Yr=vn(Kr.set),Xr=new Gr,Zr=Bn(null,{next:{value:function(){return Pr(qr(Xr,this))}},[Fn]:{value:function(){return this}}});function Qr(e){if(e[Fn]===$n&&Nr.next===Pr)return e;let t=Bn(Zr);return Yr(Xr,t,er(e)),t}var $r=new Gr,ei=Bn(Ir,{next:{value:function(){return Fr(qr($r,this))},writable:!0,configurable:!0}});for(let e of Dn(Nr))e!==`next`&&Vn(ei,e,wn(Nr,e));function ti(e){let t=Bn(ei);return Yr($r,t,e),t}function ni(e){return typeof e==`object`&&!!e||typeof e==`function`}function ri(e){return typeof e==`object`&&!!e}function ii(e){return Dr(e)!==void 0}function ai(e){let t=Dr(e);return t===`BigInt64Array`||t===`BigUint64Array`}function oi(e){try{return!Jn(e)&&(sr(e),!0)}catch{return!1}}function si(e){if(cr===null)return!1;try{return lr(e),!0}catch{return!1}}function ci(e){return oi(e)||si(e)}function li(e){return Jn(e)?e[Fn]===$n&&Nr.next===Pr:!1}function ui(e){return ii(e)?e[Fn]===pr&&Nr.next===Pr:!1}function di(e){if(typeof e!=`string`)return!1;let t=+e;return e!==t+``||!Nn(t)?!1:t===nr(t)}var fi=Rn(`__Float16Array__`);function pi(e){if(!ri(e))return!1;let t=Tn(e);if(!ri(t))return!1;let n=t.constructor;if(n===void 0)return!1;if(!ni(n))throw zr(cn);return En(n,fi)}var mi=1/jn;function hi(e){return e+mi-mi}var gi=6103515625e-14,_i=65504,vi=.0009765625,yi=vi*gi,bi=vi*mi;function xi(e){let t=+e;if(!Nn(t)||t===0)return t;let n=t>0?1:-1,r=tr(t);if(r<gi)return n*hi(r/yi)*yi;let i=(1+bi)*r,a=i-(i-r);return a>_i||Pn(a)?1/0*n:n*a}var Si=new rr(4),Ci=new Mr(Si),wi=new jr(Si),Ti=new kr(512),Ei=new Or(512);for(let e=0;e<256;++e){let t=e-127;t<-24?(Ti[e]=0,Ti[e|256]=32768,Ei[e]=24,Ei[e|256]=24):t<-14?(Ti[e]=1024>>-t-14,Ti[e|256]=1024>>-t-14|32768,Ei[e]=-t-1,Ei[e|256]=-t-1):t<=15?(Ti[e]=t+15<<10,Ti[e|256]=t+15<<10|32768,Ei[e]=13,Ei[e|256]=13):t<128?(Ti[e]=31744,Ti[e|256]=64512,Ei[e]=24,Ei[e|256]=24):(Ti[e]=31744,Ti[e|256]=64512,Ei[e]=13,Ei[e|256]=13)}function Di(e){Ci[0]=xi(e);let t=wi[0],n=t>>23&511;return Ti[n]+((t&8388607)>>Ei[n])}var Oi=new jr(2048);for(let e=1;e<1024;++e){let t=e<<13,n=0;for(;!(t&8388608);)t<<=1,n-=8388608;t&=-8388609,n+=947912704,Oi[e]=t|n}for(let e=1024;e<2048;++e)Oi[e]=939524096+(e-1024<<13);var ki=new jr(64);for(let e=1;e<31;++e)ki[e]=e<<23;ki[31]=1199570944,ki[32]=2147483648;for(let e=33;e<63;++e)ki[e]=2147483648+(e-32<<23);ki[63]=3347054592;var Ai=new kr(64);for(let e=1;e<64;++e)e!==32&&(Ai[e]=1024);function ji(e){let t=e>>10;return wi[0]=Oi[Ai[t]+(e&1023)]+ki[t],Ci[0]}function Mi(e){let t=+e;return Pn(t)||t===0?0:nr(t)}function Ni(e){let t=Mi(e);return t<0?0:t<Mn?t:Mn}function Pi(e,t){if(!ni(e))throw zr(an);let n=e.constructor;if(n===void 0)return t;if(!ni(n))throw zr(cn);return n[In]??t}function Fi(e){if(si(e))return!1;try{return or(e,0,0),!1}catch{}return!0}function Ii(e,t){let n=Pn(e),r=Pn(t);if(n&&r)return 0;if(n)return 1;if(r||e<t)return-1;if(e>t)return 1;if(e===0&&t===0){let n=Un(e,0),r=Un(t,0);if(!n&&r)return-1;if(n&&!r)return 1}return 0}var Li=2,Ri=new Gr;function zi(e){return Jr(Ri,e)||!ir(e)&&pi(e)}function Bi(e){if(!zi(e))throw zr(on)}function Vi(e,t){let n=zi(e),r=ii(e);if(!n&&!r)throw zr(ln);if(typeof t==`number`){let r;if(r=Er(n?Z(e):e),r<t)throw zr(un)}if(ai(e))throw zr(pn)}function Z(e){let t=qr(Ri,e);if(t!==void 0){if(Fi(wr(t)))throw zr(dn);return t}let n=e.buffer;if(Fi(n))throw zr(dn);return qr(Ri,xn(Gi,[n,e.byteOffset,e.length],e.constructor))}function Hi(e){let t=Er(e),n=[];for(let r=0;r<t;++r)n[r]=ji(e[r]);return n}var Ui=new Vr;for(let e of Dn(fr)){if(e===Ln)continue;let t=wn(fr,e);Kn(t,`get`)&&typeof t.get==`function`&&Ur(Ui,t.get)}var Wi=Hn({get(e,t,n){return di(t)&&Kn(e,t)?ji(Cn(e,t)):Wr(Ui,Gn(e,t))?Cn(e,t):Cn(e,t,n)},set(e,t,n,r){return di(t)&&Kn(e,t)?On(e,t,Di(n)):On(e,t,n,r)},getOwnPropertyDescriptor(e,t){if(di(t)&&Kn(e,t)){let n=wn(e,t);return n.value=ji(n.value),n}return wn(e,t)},defineProperty(e,t,n){return di(t)&&Kn(e,t)&&Kn(n,`value`)&&(n.value=Di(n.value)),Sn(e,t,n)}}),Gi=class e{constructor(e,t,n){let r;if(zi(e))r=xn(kr,[Z(e)],new.target);else if(ni(e)&&!ci(e)){let t,n;if(ii(e)){if(t=e,n=Er(e),Fi(wr(e)))throw zr(dn);if(ai(e))throw zr(pn);r=xn(kr,[new rr(n*Li)],new.target)}else{let i=e[Fn];if(i!=null&&typeof i!=`function`)throw zr(mn);i==null?(t=e,n=Ni(t.length)):li(e)?(t=e,n=e.length):(t=[...e],n=t.length),r=xn(kr,[n],new.target)}for(let e=0;e<n;++e)r[e]=Di(t[e])}else r=xn(kr,arguments,new.target);let i=new An(r,Wi);return Yr(Ri,i,r),i}static from(t,...n){let r=this;if(!En(r,fi))throw zr(sn);if(r===e){if(zi(t)&&n.length===0){let n=Z(t),r=new kr(wr(n),Tr(n),Er(n));return new e(wr(Sr(r)))}if(n.length===0)return new e(wr(Ar(t,Di)));let r=n[0],i=n[1];return new e(wr(Ar(t,function(e,...t){return Di(bn(r,this,[e,...Qr(t)]))},i)))}let i,a,o=t[Fn];if(o!=null&&typeof o!=`function`)throw zr(mn);if(o!=null)li(t)?(i=t,a=t.length):ui(t)?(i=t,a=Er(t)):(i=[...t],a=i.length);else{if(t==null)throw zr(fn);i=zn(t),a=Ni(i.length)}let s=new r(a);if(n.length===0)for(let e=0;e<a;++e)s[e]=i[e];else{let e=n[0],t=n[1];for(let n=0;n<a;++n)s[n]=bn(e,t,[i[n],n])}return s}static of(...t){let n=this;if(!En(n,fi))throw zr(sn);let r=t.length;if(n===e){let n=new e(r),i=Z(n);for(let e=0;e<r;++e)i[e]=Di(t[e]);return n}let i=new n(r);for(let e=0;e<r;++e)i[e]=t[e];return i}keys(){return Bi(this),mr(Z(this))}values(){Bi(this);let e=Z(this);return ti((function*(){for(let t of hr(e))yield ji(t)})())}entries(){Bi(this);let e=Z(this);return ti((function*(){for(let[t,n]of gr(e))yield[t,ji(n)]})())}at(e){Bi(this);let t=Z(this),n=Er(t),r=Mi(e),i=r>=0?r:n+r;if(!(i<0||i>=n))return ji(t[i])}with(t,n){Bi(this);let r=Z(this),i=Er(r),a=Mi(t),o=a>=0?a:i+a,s=+n;if(o<0||o>=i)throw Br(_n);let c=new kr(wr(r),Tr(r),Er(r)),l=new e(wr(Sr(c))),u=Z(l);return u[o]=Di(s),l}map(t,...n){Bi(this);let r=Z(this),i=Er(r),a=n[0],o=Pi(r,e);if(o===e){let n=new e(i),o=Z(n);for(let e=0;e<i;++e){let n=ji(r[e]);o[e]=Di(bn(t,a,[n,e,this]))}return n}let s=new o(i);Vi(s,i);for(let e=0;e<i;++e){let n=ji(r[e]);s[e]=bn(t,a,[n,e,this])}return s}filter(t,...n){Bi(this);let r=Z(this),i=Er(r),a=n[0],o=[];for(let e=0;e<i;++e){let n=ji(r[e]);bn(t,a,[n,e,this])&&Zn(o,n)}let s=new(Pi(r,e))(o);return Vi(s),s}reduce(e,...t){Bi(this);let n=Z(this),r=Er(n);if(r===0&&t.length===0)throw zr(hn);let i,a;t.length===0?(i=ji(n[0]),a=1):(i=t[0],a=0);for(let t=a;t<r;++t)i=e(i,ji(n[t]),t,this);return i}reduceRight(e,...t){Bi(this);let n=Z(this),r=Er(n);if(r===0&&t.length===0)throw zr(hn);let i,a;t.length===0?(i=ji(n[r-1]),a=r-2):(i=t[0],a=r-1);for(let t=a;t>=0;--t)i=e(i,ji(n[t]),t,this);return i}forEach(e,...t){Bi(this);let n=Z(this),r=Er(n),i=t[0];for(let t=0;t<r;++t)bn(e,i,[ji(n[t]),t,this])}find(e,...t){Bi(this);let n=Z(this),r=Er(n),i=t[0];for(let t=0;t<r;++t){let r=ji(n[t]);if(bn(e,i,[r,t,this]))return r}}findIndex(e,...t){Bi(this);let n=Z(this),r=Er(n),i=t[0];for(let t=0;t<r;++t)if(bn(e,i,[ji(n[t]),t,this]))return t;return-1}findLast(e,...t){Bi(this);let n=Z(this),r=Er(n),i=t[0];for(let t=r-1;t>=0;--t){let r=ji(n[t]);if(bn(e,i,[r,t,this]))return r}}findLastIndex(e,...t){Bi(this);let n=Z(this),r=Er(n),i=t[0];for(let t=r-1;t>=0;--t)if(bn(e,i,[ji(n[t]),t,this]))return t;return-1}every(e,...t){Bi(this);let n=Z(this),r=Er(n),i=t[0];for(let t=0;t<r;++t)if(!bn(e,i,[ji(n[t]),t,this]))return!1;return!0}some(e,...t){Bi(this);let n=Z(this),r=Er(n),i=t[0];for(let t=0;t<r;++t)if(bn(e,i,[ji(n[t]),t,this]))return!0;return!1}set(e,...t){Bi(this);let n=Z(this),r=Mi(t[0]);if(r<0)throw Br(_n);if(e==null)throw zr(fn);if(ai(e))throw zr(pn);if(zi(e))return _r(Z(this),Z(e),r);if(ii(e)&&Fi(wr(e)))throw zr(dn);let i=Er(n),a=zn(e),o=Ni(a.length);if(r===1/0||o+r>i)throw Br(_n);for(let e=0;e<o;++e)n[e+r]=Di(a[e])}reverse(){return Bi(this),vr(Z(this)),this}toReversed(){Bi(this);let t=Z(this),n=new kr(wr(t),Tr(t),Er(t)),r=new e(wr(Sr(n)));return vr(Z(r)),r}fill(e,...t){return Bi(this),yr(Z(this),Di(e),...Qr(t)),this}copyWithin(e,t,...n){return Bi(this),br(Z(this),e,t,...Qr(n)),this}sort(e){Bi(this);let t=Z(this),n=e===void 0?Ii:e;return xr(t,(e,t)=>n(ji(e),ji(t))),this}toSorted(t){Bi(this);let n=Z(this);if(t!==void 0&&typeof t!=`function`)throw new zr(gn);let r=t===void 0?Ii:t,i=new kr(wr(n),Tr(n),Er(n)),a=new e(wr(Sr(i)));return xr(Z(a),(e,t)=>r(ji(e),ji(t))),a}slice(t,n){Bi(this);let r=Z(this),i=Pi(r,e);if(i===e){let i=new kr(wr(r),Tr(r),Er(r));return new e(wr(Sr(i,t,n)))}let a=Er(r),o=Mi(t),s=n===void 0?a:Mi(n),c;c=o===-1/0?0:o<0?a+o>0?a+o:0:a<o?a:o;let l;l=s===-1/0?0:s<0?a+s>0?a+s:0:a<s?a:s;let u=l-c>0?l-c:0,d=new i(u);if(Vi(d,u),u===0)return d;if(Fi(wr(r)))throw zr(dn);let f=0;for(;c<l;)d[f]=ji(r[c]),++c,++f;return d}subarray(t,n){Bi(this);let r=Z(this),i=Pi(r,e),a=Cr(new kr(wr(r),Tr(r),Er(r)),t,n),o=new i(wr(a),Tr(a),Er(a));return Vi(o),o}indexOf(e,...t){Bi(this);let n=Z(this),r=Er(n),i=Mi(t[0]);if(i===1/0)return-1;i<0&&(i+=r,i<0&&(i=0));for(let t=i;t<r;++t)if(Kn(n,t)&&ji(n[t])===e)return t;return-1}lastIndexOf(e,...t){Bi(this);let n=Z(this),r=Er(n),i=t.length>=1?Mi(t[0]):r-1;if(i===-1/0)return-1;i>=0?i=i<r-1?i:r-1:i+=r;for(let t=i;t>=0;--t)if(Kn(n,t)&&ji(n[t])===e)return t;return-1}includes(e,...t){Bi(this);let n=Z(this),r=Er(n),i=Mi(t[0]);if(i===1/0)return!1;i<0&&(i+=r,i<0&&(i=0));let a=Pn(e);for(let t=i;t<r;++t){let r=ji(n[t]);if(a&&Pn(r)||r===e)return!0}return!1}join(e){return Bi(this),Xn(Hi(Z(this)),e)}toLocaleString(...e){return Bi(this),Qn(Hi(Z(this)),...Qr(e))}get[Ln](){if(zi(this))return`Float16Array`}};Vn(Gi,`BYTES_PER_ELEMENT`,{value:Li}),Vn(Gi,fi,{}),kn(Gi,ur);var Ki=Gi.prototype;Vn(Ki,`BYTES_PER_ELEMENT`,{value:Li}),Vn(Ki,Fn,{value:Ki.values,writable:!0,configurable:!0}),kn(Ki,fr);function qi(e,t,...n){return ji(Rr(e,t,...Qr(n)))}function Ji(e){return e instanceof Int8Array||e instanceof Uint8Array||e instanceof Uint8ClampedArray||e instanceof Int16Array||e instanceof Uint16Array||e instanceof Int32Array||e instanceof Uint32Array||e instanceof Gi||e instanceof Float32Array||e instanceof Float64Array}var Yi=class extends P{constructor(e,t){super(t),this.parser=e}load(e,t,n,r){let i=new nn(this.manager);i.setRequestHeader(this.requestHeader),i.setPath(this.path),i.setWithCredentials(this.withCredentials),i.load(e,n=>{try{t(this.parser(n))}catch(t){r==null?console.error(t):r(t),this.manager.itemError(e)}},n,r)}};function Xi(t){let n=t instanceof Int8Array?te:t instanceof Uint8Array||t instanceof Uint8ClampedArray?ie:t instanceof Int16Array?s:t instanceof Uint16Array?ne:t instanceof Int32Array?e:t instanceof Uint32Array?L:t instanceof Gi?o:t instanceof Float32Array||t instanceof Float64Array?he:null;return dt(n!=null),n}var Zi=class extends P{constructor(e,t,n={},r){super(r),this.textureClass=e,this.parser=t,this.options={format:b,minFilter:z,magFilter:z,...n}}load(e,t,n,r){let i=new this.textureClass,a=new Yi(this.parser,this.manager);return a.setRequestHeader(this.requestHeader),a.setPath(this.path),a.setWithCredentials(this.withCredentials),a.load(e,e=>{i.image.data=e instanceof Gi?new Uint16Array(e.buffer):e;let{width:n,height:r,depth:a,...o}=this.options;n!=null&&(i.image.width=n),r!=null&&(i.image.height=r),`depth`in i.image&&a!=null&&(i.image.depth=a),i.type=Xi(e),Object.assign(i,o),i.needsUpdate=!0,t?.(i)},n,r),i}},Qi=I.clamp;I.euclideanModulo,I.inverseLerp,I.lerp;var $i=I.degToRad;I.radToDeg,I.isPowerOfTwo,I.ceilPowerOfTwo,I.floorPowerOfTwo,I.normalize;function ea(e,t,n,r=0,i=1){return I.mapLinear(e,t,n,r,i)}function ta(e){return Math.min(Math.max(e,0),1)}function na(e){return(t,n)=>{t instanceof me?Object.defineProperty(t,n,{enumerable:!0,get(){return this.defines?.[e]!=null},set(t){t!==this[n]&&(t?(this.defines??={},this.defines[e]=`1`):delete this.defines?.[e],this.needsUpdate=!0)}}):Object.defineProperty(t,n,{enumerable:!0,get(){return this.defines.has(e)},set(t){t!==this[n]&&(t?this.defines.set(e,`1`):this.defines.delete(e),this.setChanged())}})}}function ra(e){return typeof e==`number`?Math.floor(e):typeof e==`string`?parseInt(e,10):typeof e==`boolean`?+e:0}function ia(e,{min:t=-(2**53-1),max:n=2**53-1}={}){return(r,i)=>{r instanceof me?Object.defineProperty(r,i,{enumerable:!0,get(){let t=this.defines?.[e];return t==null?0:ra(t)},set(r){r!==this[i]&&(this.defines??={},this.defines[e]=Qi(r,t,n).toFixed(0),this.needsUpdate=!0)}}):Object.defineProperty(r,i,{enumerable:!0,get(){let t=this.defines.get(e);return t==null?0:ra(t)},set(r){r!==this[i]&&(this.defines.set(e,Qi(r,t,n).toFixed(0)),this.setChanged())}})}}var aa=class extends P{constructor(e={},t){super(t),this.options=e}load(e,t,n,r){let{width:i,height:a,depth:o}=this.options,s=new S(null,i,a,o),c=new tn(this.manager);return c.setRequestHeader(this.requestHeader),c.setPath(this.path),c.setWithCredentials(this.withCredentials),c.load(e,n=>{let{image:c}=n;s.image={data:c.data,width:i??c.width,height:a??c.height,depth:o??Math.sqrt(c.height)},s.type=n.type,s.format=n.format,s.colorSpace=n.colorSpace,s.needsUpdate=!0;try{t?.(s)}catch(t){r==null?console.error(t):r(t),this.manager.itemError(e)}},n,r),s}},oa=class extends P{constructor(e={},t){super(t),this.options=e}load(e,t,n,r){let{width:i,height:o}=this.options,s=new a(null,i,o),c=new tn(this.manager);return c.setRequestHeader(this.requestHeader),c.setPath(this.path),c.setWithCredentials(this.withCredentials),c.load(e,n=>{let{image:a}=n;s.image={data:a.data,width:i??a.width,height:o??a.height},s.type=n.type,s.format=n.format,s.colorSpace=n.colorSpace,s.needsUpdate=!0;try{t?.(s)}catch(t){r==null?console.error(t):r(t),this.manager.itemError(e)}},n,r),s}},sa=class e{constructor(e=0,t=0,n=0,r=0){this.west=e,this.south=t,this.east=n,this.north=r}get width(){let e=this.east;return e<this.west&&(e+=Math.PI*2),e-this.west}get height(){return this.north-this.south}set(e,t,n,r){return this.west=e,this.south=t,this.east=n,this.north=r,this}clone(){return new e(this.west,this.south,this.east,this.north)}copy(e){return this.west=e.west,this.south=e.south,this.east=e.east,this.north=e.north,this}equals(e){return e.west===this.west&&e.south===this.south&&e.east===this.east&&e.north===this.north}at(e,t,n=new St){return n.set(this.west+(this.east-this.west)*e,this.north+(this.south-this.north)*t)}fromArray(e,t=0){return this.west=e[t],this.south=e[t+1],this.east=e[t+2],this.north=e[t+3],this}toArray(e=[],t=0){return e[t]=this.west,e[t+1]=this.south,e[t+2]=this.east,e[t+3]=this.north,e}*[Symbol.iterator](){yield this.west,yield this.south,yield this.east,yield this.north}};sa.MAX=new sa(St.MIN_LONGITUDE,St.MIN_LATITUDE,St.MAX_LONGITUDE,St.MAX_LATITUDE);var ca=/^[ \t]*#include +"([\w\d./]+)"/gm;function la(e,t){return e.replace(ca,(e,n)=>{let r=n.split(`/`).reduce((e,t)=>typeof e!=`string`&&e!=null?e[t]:void 0,t);if(typeof r!=`string`)throw Error(`Could not find include for ${n}.`);return la(r,t)})}var ua;function da(){if(ua!=null)return ua;let e=new Uint32Array([268435456]);return ua=new Uint8Array(e.buffer,e.byteOffset,e.byteLength)[0]===0,ua}function fa(e,t,n,r=!0){if(r===da())return new t(e);let i=Object.assign(new DataView(e),{getFloat16(e,t){return qi(this,e,t)}}),a=new t(i.byteLength/t.BYTES_PER_ELEMENT);for(let e=0,o=0;e<a.length;++e,o+=t.BYTES_PER_ELEMENT)a[e]=i[n](o,r);return a}var pa=(e,t)=>fa(e,Gi,`getFloat16`,t),ma=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*(?:i\s*\+\+|\+\+\s*i)\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ha(e,t,n,r){let i=``;for(let e=parseInt(t,10);e<parseInt(n,10);++e)i+=r.replace(/\[\s*i\s*\]/g,`[${e}]`).replace(/UNROLLED_LOOP_INDEX/g,`${e}`);return i}function ga(e){return e.replace(ma,ha)}var _a=`// Reference: https://github.com/mrdoob/three.js/blob/r171/examples/jsm/csm/CSMShader.js

#ifndef SHADOW_CASCADE_COUNT
#error "SHADOW_CASCADE_COUNT macro must be defined."
#endif // SHADOW_CASCADE_COUNT

int getCascadeIndex(
  const mat4 viewMatrix,
  const vec3 worldPosition,
  const vec2 intervals[SHADOW_CASCADE_COUNT],
  const float near,
  const float far
) {
  vec4 viewPosition = viewMatrix * vec4(worldPosition, 1.0);
  float depth = viewZToOrthographicDepth(viewPosition.z, near, far);
  vec2 interval;
  #pragma unroll_loop_start
  for (int i = 0; i < 4; ++i) {
    #if UNROLLED_LOOP_INDEX < SHADOW_CASCADE_COUNT
    interval = intervals[i];
    if (depth >= interval.x && depth < interval.y) {
      return UNROLLED_LOOP_INDEX;
    }
    #endif // UNROLLED_LOOP_INDEX < SHADOW_CASCADE_COUNT
  }
  #pragma unroll_loop_end
  return SHADOW_CASCADE_COUNT - 1;
}

int getFadedCascadeIndex(
  const mat4 viewMatrix,
  const vec3 worldPosition,
  const vec2 intervals[SHADOW_CASCADE_COUNT],
  const float near,
  const float far,
  const float jitter
) {
  vec4 viewPosition = viewMatrix * vec4(worldPosition, 1.0);
  float depth = viewZToOrthographicDepth(viewPosition.z, near, far);

  vec2 interval;
  float intervalCenter;
  float closestEdge;
  float margin;
  int nextIndex = -1;
  int prevIndex = -1;
  float alpha;

  #pragma unroll_loop_start
  for (int i = 0; i < 4; ++i) {
    #if UNROLLED_LOOP_INDEX < SHADOW_CASCADE_COUNT
    interval = intervals[i];
    intervalCenter = (interval.x + interval.y) * 0.5;
    closestEdge = depth < intervalCenter ? interval.x : interval.y;
    margin = closestEdge * closestEdge * 0.5;
    interval += margin * vec2(-0.5, 0.5);

    #if UNROLLED_LOOP_INDEX < SHADOW_CASCADE_COUNT - 1
    if (depth >= interval.x && depth < interval.y) {
      prevIndex = nextIndex;
      nextIndex = UNROLLED_LOOP_INDEX;
      alpha = saturate(min(depth - interval.x, interval.y - depth) / margin);
    }
    #else // UNROLLED_LOOP_INDEX < SHADOW_CASCADE_COUNT - 1
    // Don't fade out the last cascade.
    if (depth >= interval.x) {
      prevIndex = nextIndex;
      nextIndex = UNROLLED_LOOP_INDEX;
      alpha = saturate((depth - interval.x) / margin);
    }
    #endif // UNROLLED_LOOP_INDEX < SHADOW_CASCADE_COUNT - 1
    #endif // UNROLLED_LOOP_INDEX < SHADOW_CASCADE_COUNT
  }
  #pragma unroll_loop_end

  return jitter <= alpha
    ? nextIndex
    : prevIndex;
}
`,va=`// cSpell:words logdepthbuf

#ifdef DEPTH_PACKING
float readDepthValue(const sampler2D depthBuffer, const vec2 uv) {
  #if DEPTH_PACKING == 3201
  return unpackRGBAToDepth(texture(depthBuffer, uv));
  #else // DEPTH_PACKING == 3201
  return texture(depthBuffer, uv).r;
  #endif // DEPTH_PACKING == 3201
}
#endif // DEPTH_PACKING

float reverseLogDepth(const float depth, const float near, const float far) {
  #if defined(USE_LOGDEPTHBUF) || defined(USE_LOGARITHMIC_DEPTH_BUFFER)
  float d = pow(2.0, depth * log2(far + 1.0)) - 1.0;
  float a = far / (far - near);
  float b = far * near / (near - far);
  return a + b / d;
  #else // defined(USE_LOGARITHMIC_DEPTH_BUFFER) || defined(USE_LOGARITHMIC_DEPTH_BUFFER)
  return depth;
  #endif // defined(USE_LOGARITHMIC_DEPTH_BUFFER) || defined(USE_LOGARITHMIC_DEPTH_BUFFER)
}

float linearizeDepth(const float depth, const float near, const float far) {
  float ndc = depth * 2.0 - 1.0;
  return 2.0 * near * far / (far + near - ndc * (far - near));
}
`,ya=`// Reference: https://advances.realtimerendering.com/s2014/index.html#_NEXT_GENERATION_POST

float interleavedGradientNoise(const vec2 coord) {
  const vec3 magic = vec3(0.06711056, 0.00583715, 52.9829189);
  return fract(magic.z * fract(dot(coord, magic.xy)));
}
`,ba=`#if !defined(saturate)
#define saturate(a) clamp(a, 0.0, 1.0)
#endif // !defined(saturate)

float remap(const float x, const float min1, const float max1, const float min2, const float max2) {
  return min2 + (x - min1) / (max1 - min1) * (max2 - min2);
}

vec2 remap(const vec2 x, const vec2 min1, const vec2 max1, const vec2 min2, const vec2 max2) {
  return min2 + (x - min1) / (max1 - min1) * (max2 - min2);
}

vec3 remap(const vec3 x, const vec3 min1, const vec3 max1, const vec3 min2, const vec3 max2) {
  return min2 + (x - min1) / (max1 - min1) * (max2 - min2);
}

vec4 remap(const vec4 x, const vec4 min1, const vec4 max1, const vec4 min2, const vec4 max2) {
  return min2 + (x - min1) / (max1 - min1) * (max2 - min2);
}

float remapClamped(
  const float x,
  const float min1,
  const float max1,
  const float min2,
  const float max2
) {
  return clamp(min2 + (x - min1) / (max1 - min1) * (max2 - min2), min2, max2);
}

vec2 remapClamped(
  const vec2 x,
  const vec2 min1,
  const vec2 max1,
  const vec2 min2,
  const vec2 max2
) {
  return clamp(min2 + (x - min1) / (max1 - min1) * (max2 - min2), min2, max2);
}

vec3 remapClamped(
  const vec3 x,
  const vec3 min1,
  const vec3 max1,
  const vec3 min2,
  const vec3 max2
) {
  return clamp(min2 + (x - min1) / (max1 - min1) * (max2 - min2), min2, max2);
}

vec4 remapClamped(
  const vec4 x,
  const vec4 min1,
  const vec4 max1,
  const vec4 min2,
  const vec4 max2
) {
  return clamp(min2 + (x - min1) / (max1 - min1) * (max2 - min2), min2, max2);
}

// Implicitly remap to 0 and 1
float remap(const float x, const float min1, const float max1) {
  return (x - min1) / (max1 - min1);
}

vec2 remap(const vec2 x, const vec2 min1, const vec2 max1) {
  return (x - min1) / (max1 - min1);
}

vec3 remap(const vec3 x, const vec3 min1, const vec3 max1) {
  return (x - min1) / (max1 - min1);
}

vec4 remap(const vec4 x, const vec4 min1, const vec4 max1) {
  return (x - min1) / (max1 - min1);
}

float remapClamped(const float x, const float min1, const float max1) {
  return saturate((x - min1) / (max1 - min1));
}

vec2 remapClamped(const vec2 x, const vec2 min1, const vec2 max1) {
  return saturate((x - min1) / (max1 - min1));
}

vec3 remapClamped(const vec3 x, const vec3 min1, const vec3 max1) {
  return saturate((x - min1) / (max1 - min1));
}

vec4 remapClamped(const vec4 x, const vec4 min1, const vec4 max1) {
  return saturate((x - min1) / (max1 - min1));
}
`,xa=`// Reference: https://jcgt.org/published/0003/02/01/paper.pdf

vec2 signNotZero(vec2 v) {
  return vec2(v.x >= 0.0 ? 1.0 : -1.0, v.y >= 0.0 ? 1.0 : -1.0);
}

vec2 packNormalToVec2(vec3 v) {
  vec2 p = v.xy * (1.0 / (abs(v.x) + abs(v.y) + abs(v.z)));
  return v.z <= 0.0
    ? (1.0 - abs(p.yx)) * signNotZero(p)
    : p;
}

vec3 unpackVec2ToNormal(vec2 e) {
  vec3 v = vec3(e.xy, 1.0 - abs(e.x) - abs(e.y));
  if (v.z < 0.0) {
    v.xy = (1.0 - abs(v.yx)) * signNotZero(v.xy);
  }
  return normalize(v);
}
`,Sa=`float raySphereFirstIntersection(
  const vec3 origin,
  const vec3 direction,
  const vec3 center,
  const float radius
) {
  vec3 a = origin - center;
  float b = 2.0 * dot(direction, a);
  float c = dot(a, a) - radius * radius;
  float discriminant = b * b - 4.0 * c;
  return discriminant < 0.0
    ? -1.0
    : (-b - sqrt(discriminant)) * 0.5;
}

float raySphereFirstIntersection(const vec3 origin, const vec3 direction, const float radius) {
  return raySphereFirstIntersection(origin, direction, vec3(0.0), radius);
}

vec4 raySphereFirstIntersection(
  const vec3 origin,
  const vec3 direction,
  const vec3 center,
  const vec4 radius
) {
  vec3 a = origin - center;
  float b = 2.0 * dot(direction, a);
  vec4 c = dot(a, a) - radius * radius;
  vec4 discriminant = b * b - 4.0 * c;
  vec4 mask = step(discriminant, vec4(0.0));
  return mix((-b - sqrt(max(vec4(0.0), discriminant))) * 0.5, vec4(-1.0), mask);
}

vec4 raySphereFirstIntersection(const vec3 origin, const vec3 direction, const vec4 radius) {
  return raySphereFirstIntersection(origin, direction, vec3(0.0), radius);
}

float raySphereSecondIntersection(
  const vec3 origin,
  const vec3 direction,
  const vec3 center,
  const float radius
) {
  vec3 a = origin - center;
  float b = 2.0 * dot(direction, a);
  float c = dot(a, a) - radius * radius;
  float discriminant = b * b - 4.0 * c;
  return discriminant < 0.0
    ? -1.0
    : (-b + sqrt(discriminant)) * 0.5;
}

float raySphereSecondIntersection(const vec3 origin, const vec3 direction, const float radius) {
  return raySphereSecondIntersection(origin, direction, vec3(0.0), radius);
}

vec4 raySphereSecondIntersection(
  const vec3 origin,
  const vec3 direction,
  const vec3 center,
  const vec4 radius
) {
  vec3 a = origin - center;
  float b = 2.0 * dot(direction, a);
  vec4 c = dot(a, a) - radius * radius;
  vec4 discriminant = b * b - 4.0 * c;
  vec4 mask = step(discriminant, vec4(0.0));
  return mix((-b + sqrt(max(vec4(0.0), discriminant))) * 0.5, vec4(-1.0), mask);
}

vec4 raySphereSecondIntersection(const vec3 origin, const vec3 direction, const vec4 radius) {
  return raySphereSecondIntersection(origin, direction, vec3(0.0), radius);
}

void raySphereIntersections(
  const vec3 origin,
  const vec3 direction,
  const vec3 center,
  const float radius,
  out float intersection1,
  out float intersection2
) {
  vec3 a = origin - center;
  float b = 2.0 * dot(direction, a);
  float c = dot(a, a) - radius * radius;
  float discriminant = b * b - 4.0 * c;
  if (discriminant < 0.0) {
    intersection1 = -1.0;
    intersection2 = -1.0;
    return;
  } else {
    float Q = sqrt(discriminant);
    intersection1 = (-b - Q) * 0.5;
    intersection2 = (-b + Q) * 0.5;
  }
}

void raySphereIntersections(
  const vec3 origin,
  const vec3 direction,
  const float radius,
  out float intersection1,
  out float intersection2
) {
  raySphereIntersections(origin, direction, vec3(0.0), radius, intersection1, intersection2);
}

void raySphereIntersections(
  const vec3 origin,
  const vec3 direction,
  const vec3 center,
  const vec4 radius,
  out vec4 intersection1,
  out vec4 intersection2
) {
  vec3 a = origin - center;
  float b = 2.0 * dot(direction, a);
  vec4 c = dot(a, a) - radius * radius;
  vec4 discriminant = b * b - 4.0 * c;
  vec4 mask = step(discriminant, vec4(0.0));
  vec4 Q = sqrt(max(vec4(0.0), discriminant));
  intersection1 = mix((-b - Q) * 0.5, vec4(-1.0), mask);
  intersection2 = mix((-b + Q) * 0.5, vec4(-1.0), mask);
}

void raySphereIntersections(
  const vec3 origin,
  const vec3 direction,
  const vec4 radius,
  out vec4 intersection1,
  out vec4 intersection2
) {
  raySphereIntersections(origin, direction, vec3(0.0), radius, intersection1, intersection2);
}
`,Ca=`vec3 screenToView(
  const vec2 uv,
  const float depth,
  const float viewZ,
  const mat4 projectionMatrix,
  const mat4 inverseProjectionMatrix
) {
  vec4 clip = vec4(vec3(uv, depth) * 2.0 - 1.0, 1.0);
  float clipW = projectionMatrix[2][3] * viewZ + projectionMatrix[3][3];
  clip *= clipW;
  return (inverseProjectionMatrix * clip).xyz;
}
`,wa=`// Reference: https://www.gamedev.net/tutorials/programming/graphics/contact-hardening-soft-shadows-made-fast-r4906/

vec2 vogelDisk(const int index, const int sampleCount, const float phi) {
  const float goldenAngle = 2.39996322972865332;
  float r = sqrt(float(index) + 0.5) / sqrt(float(sampleCount));
  float theta = float(index) * goldenAngle + phi;
  return r * vec2(cos(theta), sin(theta));
}
`,Ta=_a,Ea=va,Da=ya,Oa=ba,ka=xa,Aa=Sa,ja=Ca,Ma=wa,Na=1/1e3,Pa=new q;function Fa(e,t,n,r){let i=n.projectOnSurface(e,Pa);return i==null?r.setScalar(0):n.getOsculatingSphereCenter(i,t,r).negate()}typeof window<`u`&&window.requestIdleCallback!=null&&window.requestIdleCallback;var Ia=`// Based on: https://github.com/ebruneton/precomputed_atmospheric_scattering/blob/master/atmosphere/functions.glsl

/**
 * Copyright (c) 2017 Eric Bruneton
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions
 * are met:
 * 1. Redistributions of source code must retain the above copyright
 *    notice, this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright
 *    notice, this list of conditions and the following disclaimer in the
 *    documentation and/or other materials provided with the distribution.
 * 3. Neither the name of the copyright holders nor the names of its
 *    contributors may be used to endorse or promote products derived from
 *    this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF
 * THE POSSIBILITY OF SUCH DAMAGE.
 *
 * Precomputed Atmospheric Scattering
 * Copyright (c) 2008 INRIA
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions
 * are met:
 * 1. Redistributions of source code must retain the above copyright
 *    notice, this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright
 *    notice, this list of conditions and the following disclaimer in the
 *    documentation and/or other materials provided with the distribution.
 * 3. Neither the name of the copyright holders nor the names of its
 *    contributors may be used to endorse or promote products derived from
 *    this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF
 * THE POSSIBILITY OF SUCH DAMAGE.
 */

Number ClampCosine(const Number mu) {
  return clamp(mu, Number(-1.0), Number(1.0));
}

Length ClampDistance(const Length d) {
  return max(d, 0.0 * m);
}

Length ClampRadius(const AtmosphereParameters atmosphere, const Length r) {
  return clamp(r, atmosphere.bottom_radius, atmosphere.top_radius);
}

Length SafeSqrt(const Area a) {
  return sqrt(max(a, 0.0 * m2));
}

Length DistanceToTopAtmosphereBoundary(const AtmosphereParameters atmosphere,
    const Length r, const Number mu) {
  assert(r <= atmosphere.top_radius);
  assert(mu >= -1.0 && mu <= 1.0);
  Area discriminant = r * r * (mu * mu - 1.0) +
      atmosphere.top_radius * atmosphere.top_radius;
  return ClampDistance(-r * mu + SafeSqrt(discriminant));
}

Length DistanceToBottomAtmosphereBoundary(const AtmosphereParameters atmosphere,
    const Length r, const Number mu) {
  assert(r >= atmosphere.bottom_radius);
  assert(mu >= -1.0 && mu <= 1.0);
  Area discriminant = r * r * (mu * mu - 1.0) +
      atmosphere.bottom_radius * atmosphere.bottom_radius;
  return ClampDistance(-r * mu - SafeSqrt(discriminant));
}

bool RayIntersectsGround(const AtmosphereParameters atmosphere,
    const Length r, const Number mu) {
  assert(r >= atmosphere.bottom_radius);
  assert(mu >= -1.0 && mu <= 1.0);
  return mu < 0.0 && r * r * (mu * mu - 1.0) +
      atmosphere.bottom_radius * atmosphere.bottom_radius >= 0.0 * m2;
}

Number GetTextureCoordFromUnitRange(const Number x, const int texture_size) {
  return 0.5 / Number(texture_size) + x * (1.0 - 1.0 / Number(texture_size));
}

vec2 GetTransmittanceTextureUvFromRMu(const AtmosphereParameters atmosphere,
    const Length r, const Number mu) {
  assert(r >= atmosphere.bottom_radius && r <= atmosphere.top_radius);
  assert(mu >= -1.0 && mu <= 1.0);
  // Distance to top atmosphere boundary for a horizontal ray at ground level.
  Length H = sqrt(atmosphere.top_radius * atmosphere.top_radius -
      atmosphere.bottom_radius * atmosphere.bottom_radius);
  // Distance to the horizon.
  Length rho =
      SafeSqrt(r * r - atmosphere.bottom_radius * atmosphere.bottom_radius);
  // Distance to the top atmosphere boundary for the ray (r,mu), and its minimum
  // and maximum values over all mu - obtained for (r,1) and (r,mu_horizon).
  Length d = DistanceToTopAtmosphereBoundary(atmosphere, r, mu);
  Length d_min = atmosphere.top_radius - r;
  Length d_max = rho + H;
  Number x_mu = (d - d_min) / (d_max - d_min);
  Number x_r = rho / H;
  return vec2(GetTextureCoordFromUnitRange(x_mu, TRANSMITTANCE_TEXTURE_WIDTH),
              GetTextureCoordFromUnitRange(x_r, TRANSMITTANCE_TEXTURE_HEIGHT));
}

DimensionlessSpectrum GetTransmittanceToTopAtmosphereBoundary(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const Length r, const Number mu) {
  assert(r >= atmosphere.bottom_radius && r <= atmosphere.top_radius);
  vec2 uv = GetTransmittanceTextureUvFromRMu(atmosphere, r, mu);
  // @shotamatsuda: Added for the precomputation stage in half-float precision.
  #ifdef TRANSMITTANCE_PRECISION_LOG
  // Manually interpolate the transmittance instead of the optical depth.
  const vec2 size = vec2(TRANSMITTANCE_TEXTURE_WIDTH, TRANSMITTANCE_TEXTURE_HEIGHT);
  const vec3 texel_size = vec3(1.0 / size, 0.0);
  vec2 coord = (uv * size) - 0.5;
  vec2 i = (floor(coord) + 0.5) * texel_size.xy;
  vec2 f = fract(coord);
  vec4 t1 = exp(-texture(transmittance_texture, i));
  vec4 t2 = exp(-texture(transmittance_texture, i + texel_size.xz));
  vec4 t3 = exp(-texture(transmittance_texture, i + texel_size.zy));
  vec4 t4 = exp(-texture(transmittance_texture, i + texel_size.xy));
  return DimensionlessSpectrum(mix(mix(t1, t2, f.x), mix(t3, t4, f.x), f.y));
  #else // TRANSMITTANCE_PRECISION_LOG
  return DimensionlessSpectrum(texture(transmittance_texture, uv));
  #endif // TRANSMITTANCE_PRECISION_LOG
}

DimensionlessSpectrum GetTransmittance(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const Length r, const Number mu, const Length d,
    const bool ray_r_mu_intersects_ground) {
  assert(r >= atmosphere.bottom_radius && r <= atmosphere.top_radius);
  assert(mu >= -1.0 && mu <= 1.0);
  assert(d >= 0.0 * m);

  Length r_d = ClampRadius(atmosphere, sqrt(d * d + 2.0 * r * mu * d + r * r));
  Number mu_d = ClampCosine((r * mu + d) / r_d);

  if (ray_r_mu_intersects_ground) {
    return min(
        GetTransmittanceToTopAtmosphereBoundary(
            atmosphere, transmittance_texture, r_d, -mu_d) /
        GetTransmittanceToTopAtmosphereBoundary(
            atmosphere, transmittance_texture, r, -mu),
        DimensionlessSpectrum(1.0));
  } else {
    return min(
        GetTransmittanceToTopAtmosphereBoundary(
            atmosphere, transmittance_texture, r, mu) /
        GetTransmittanceToTopAtmosphereBoundary(
            atmosphere, transmittance_texture, r_d, mu_d),
        DimensionlessSpectrum(1.0));
  }
}

DimensionlessSpectrum GetTransmittanceToSun(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const Length r, const Number mu_s) {
  Number sin_theta_h = atmosphere.bottom_radius / r;
  Number cos_theta_h = -sqrt(max(1.0 - sin_theta_h * sin_theta_h, 0.0));
  return GetTransmittanceToTopAtmosphereBoundary(
          atmosphere, transmittance_texture, r, mu_s) *
      smoothstep(-sin_theta_h * atmosphere.sun_angular_radius / rad,
                 sin_theta_h * atmosphere.sun_angular_radius / rad,
                 mu_s - cos_theta_h);
}

InverseSolidAngle RayleighPhaseFunction(const Number nu) {
  InverseSolidAngle k = 3.0 / (16.0 * PI * sr);
  return k * (1.0 + nu * nu);
}

InverseSolidAngle MiePhaseFunction(const Number g, const Number nu) {
  InverseSolidAngle k = 3.0 / (8.0 * PI * sr) * (1.0 - g * g) / (2.0 + g * g);
  return k * (1.0 + nu * nu) / pow(1.0 + g * g - 2.0 * g * nu, 1.5);
}

vec4 GetScatteringTextureUvwzFromRMuMuSNu(const AtmosphereParameters atmosphere,
    const Length r, const Number mu, const Number mu_s, const Number nu,
    const bool ray_r_mu_intersects_ground) {
  assert(r >= atmosphere.bottom_radius && r <= atmosphere.top_radius);
  assert(mu >= -1.0 && mu <= 1.0);
  assert(mu_s >= -1.0 && mu_s <= 1.0);
  assert(nu >= -1.0 && nu <= 1.0);

  // Distance to top atmosphere boundary for a horizontal ray at ground level.
  Length H = sqrt(atmosphere.top_radius * atmosphere.top_radius -
      atmosphere.bottom_radius * atmosphere.bottom_radius);
  // Distance to the horizon.
  Length rho =
      SafeSqrt(r * r - atmosphere.bottom_radius * atmosphere.bottom_radius);
  Number u_r = GetTextureCoordFromUnitRange(rho / H, SCATTERING_TEXTURE_R_SIZE);

  // Discriminant of the quadratic equation for the intersections of the ray
  // (r,mu) with the ground (see RayIntersectsGround).
  Length r_mu = r * mu;
  Area discriminant =
      r_mu * r_mu - r * r + atmosphere.bottom_radius * atmosphere.bottom_radius;
  Number u_mu;
  if (ray_r_mu_intersects_ground) {
    // Distance to the ground for the ray (r,mu), and its minimum and maximum
    // values over all mu - obtained for (r,-1) and (r,mu_horizon).
    Length d = -r_mu - SafeSqrt(discriminant);
    Length d_min = r - atmosphere.bottom_radius;
    Length d_max = rho;
    u_mu = 0.5 - 0.5 * GetTextureCoordFromUnitRange(d_max == d_min ? 0.0 :
        (d - d_min) / (d_max - d_min), SCATTERING_TEXTURE_MU_SIZE / 2);
  } else {
    // Distance to the top atmosphere boundary for the ray (r,mu), and its
    // minimum and maximum values over all mu - obtained for (r,1) and
    // (r,mu_horizon).
    Length d = -r_mu + SafeSqrt(discriminant + H * H);
    Length d_min = atmosphere.top_radius - r;
    Length d_max = rho + H;
    u_mu = 0.5 + 0.5 * GetTextureCoordFromUnitRange(
        (d - d_min) / (d_max - d_min), SCATTERING_TEXTURE_MU_SIZE / 2);
  }

  Length d = DistanceToTopAtmosphereBoundary(
      atmosphere, atmosphere.bottom_radius, mu_s);
  Length d_min = atmosphere.top_radius - atmosphere.bottom_radius;
  Length d_max = H;
  Number a = (d - d_min) / (d_max - d_min);
  Length D = DistanceToTopAtmosphereBoundary(
      atmosphere, atmosphere.bottom_radius, atmosphere.mu_s_min);
  Number A = (D - d_min) / (d_max - d_min);
  // An ad-hoc function equal to 0 for mu_s = mu_s_min (because then d = D and
  // thus a = A), equal to 1 for mu_s = 1 (because then d = d_min and thus
  // a = 0), and with a large slope around mu_s = 0, to get more texture
  // samples near the horizon.
  Number u_mu_s = GetTextureCoordFromUnitRange(
      max(1.0 - a / A, 0.0) / (1.0 + a), SCATTERING_TEXTURE_MU_S_SIZE);

  Number u_nu = (nu + 1.0) / 2.0;
  return vec4(u_nu, u_mu_s, u_mu, u_r);
}

vec2 GetIrradianceTextureUvFromRMuS(const AtmosphereParameters atmosphere,
    const Length r, const Number mu_s) {
  assert(r >= atmosphere.bottom_radius && r <= atmosphere.top_radius);
  assert(mu_s >= -1.0 && mu_s <= 1.0);
  Number x_r = (r - atmosphere.bottom_radius) /
      (atmosphere.top_radius - atmosphere.bottom_radius);
  Number x_mu_s = mu_s * 0.5 + 0.5;
  return vec2(GetTextureCoordFromUnitRange(x_mu_s, IRRADIANCE_TEXTURE_WIDTH),
              GetTextureCoordFromUnitRange(x_r, IRRADIANCE_TEXTURE_HEIGHT));
}

IrradianceSpectrum GetIrradiance(
    const AtmosphereParameters atmosphere,
    const IrradianceTexture irradiance_texture,
    const Length r, const Number mu_s) {
  vec2 uv = GetIrradianceTextureUvFromRMuS(atmosphere, r, mu_s);
  return IrradianceSpectrum(texture(irradiance_texture, uv));
}
`,La=`// Based on: https://github.com/ebruneton/precomputed_atmospheric_scattering/blob/master/atmosphere/definitions.glsl

/**
 * Copyright (c) 2017 Eric Bruneton
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions
 * are met:
 * 1. Redistributions of source code must retain the above copyright
 *    notice, this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright
 *    notice, this list of conditions and the following disclaimer in the
 *    documentation and/or other materials provided with the distribution.
 * 3. Neither the name of the copyright holders nor the names of its
 *    contributors may be used to endorse or promote products derived from
 *    this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF
 * THE POSSIBILITY OF SUCH DAMAGE.
 */

#define assert(x)

#define Length float
#define Wavelength float
#define Angle float
#define SolidAngle float
#define Power float
#define LuminousPower float

#define Number float
#define InverseLength float
#define Area float
#define Volume float
#define NumberDensity float
#define Irradiance float
#define Radiance float
#define SpectralPower float
#define SpectralIrradiance float
#define SpectralRadiance float
#define SpectralRadianceDensity float
#define ScatteringCoefficient float
#define InverseSolidAngle float
#define LuminousIntensity float
#define Luminance float
#define Illuminance float

// A generic function from Wavelength to some other type.
#define AbstractSpectrum vec3
// A function from Wavelength to Number.
#define DimensionlessSpectrum vec3
// A function from Wavelength to SpectralPower.
#define PowerSpectrum vec3
// A function from Wavelength to SpectralIrradiance.
#define IrradianceSpectrum vec3
// A function from Wavelength to SpectralRadiance.
#define RadianceSpectrum vec3
// A function from Wavelength to SpectralRadianceDensity.
#define RadianceDensitySpectrum vec3
// A function from Wavelength to ScatteringCoefficient.
#define ScatteringSpectrum vec3

// A position in 3D (3 length values).
#define Position vec3
// A unit direction vector in 3D (3 unit-less values).
#define Direction vec3
// A vector of 3 luminance values.
#define Luminance3 vec3
// A vector of 3 illuminance values.
#define Illuminance3 vec3

#define TransmittanceTexture sampler2D
#define AbstractScatteringTexture sampler3D
#define ReducedScatteringTexture sampler3D
#define ScatteringTexture sampler3D
#define ScatteringDensityTexture sampler3D
#define IrradianceTexture sampler2D

const Length m = 1.0;
const Wavelength nm = 1.0;
const Angle rad = 1.0;
const SolidAngle sr = 1.0;
const Power watt = 1.0;
const LuminousPower lm = 1.0;

#if !defined(PI)
const float PI = 3.14159265358979323846;
#endif // !defined(PI)

const Length km = 1000.0 * m;
const Area m2 = m * m;
const Volume m3 = m * m * m;
const Angle pi = PI * rad;
const Angle deg = pi / 180.0;
const Irradiance watt_per_square_meter = watt / m2;
const Radiance watt_per_square_meter_per_sr = watt / (m2 * sr);
const SpectralIrradiance watt_per_square_meter_per_nm = watt / (m2 * nm);
const SpectralRadiance watt_per_square_meter_per_sr_per_nm = watt / (m2 * sr * nm);
const SpectralRadianceDensity watt_per_cubic_meter_per_sr_per_nm = watt / (m3 * sr * nm);
const LuminousIntensity cd = lm / sr;
const LuminousIntensity kcd = 1000.0 * cd;
const Luminance cd_per_square_meter = cd / m2;
const Luminance kcd_per_square_meter = kcd / m2;

struct DensityProfileLayer {
  Length width;
  Number exp_term;
  InverseLength exp_scale;
  InverseLength linear_term;
  Number constant_term;
};

struct DensityProfile {
  DensityProfileLayer layers[2];
};

// See AtmosphereParameter.ts for further details.
struct AtmosphereParameters {
  IrradianceSpectrum solar_irradiance;
  Angle sun_angular_radius;
  Length bottom_radius;
  Length top_radius;
  DensityProfile rayleigh_density;
  ScatteringSpectrum rayleigh_scattering;
  DensityProfile mie_density;
  ScatteringSpectrum mie_scattering;
  ScatteringSpectrum mie_extinction;
  Number mie_phase_function_g;
  DensityProfile absorption_density;
  ScatteringSpectrum absorption_extinction;
  DimensionlessSpectrum ground_albedo;
  Number mu_s_min;
};
`,Ra=`// Based on: https://github.com/ebruneton/precomputed_atmospheric_scattering/blob/master/atmosphere/functions.glsl

/**
 * Copyright (c) 2017 Eric Bruneton
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions
 * are met:
 * 1. Redistributions of source code must retain the above copyright
 *    notice, this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright
 *    notice, this list of conditions and the following disclaimer in the
 *    documentation and/or other materials provided with the distribution.
 * 3. Neither the name of the copyright holders nor the names of its
 *    contributors may be used to endorse or promote products derived from
 *    this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF
 * THE POSSIBILITY OF SUCH DAMAGE.
 *
 * Precomputed Atmospheric Scattering
 * Copyright (c) 2008 INRIA
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions
 * are met:
 * 1. Redistributions of source code must retain the above copyright
 *    notice, this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright
 *    notice, this list of conditions and the following disclaimer in the
 *    documentation and/or other materials provided with the distribution.
 * 3. Neither the name of the copyright holders nor the names of its
 *    contributors may be used to endorse or promote products derived from
 *    this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF
 * THE POSSIBILITY OF SUCH DAMAGE.
 */

#ifdef COMBINED_SCATTERING_TEXTURES
vec3 GetExtrapolatedSingleMieScattering(
    const AtmosphereParameters atmosphere, const vec4 scattering) {
  // Algebraically this can never be negative, but rounding errors can produce
  // that effect for sufficiently short view rays.
  // @shotamatsuda: Avoid division by infinitesimal values.
  // See https://github.com/takram-design-engineering/three-geospatial/issues/47
  if (scattering.r < 1e-5) {
    return vec3(0.0);
  }
  return scattering.rgb * scattering.a / scattering.r *
	    (atmosphere.rayleigh_scattering.r / atmosphere.mie_scattering.r) *
	    (atmosphere.mie_scattering / atmosphere.rayleigh_scattering);
}
#endif // COMBINED_SCATTERING_TEXTURES

IrradianceSpectrum GetCombinedScattering(
    const AtmosphereParameters atmosphere,
    const ReducedScatteringTexture scattering_texture,
    const ReducedScatteringTexture single_mie_scattering_texture,
    const Length r, const Number mu, const Number mu_s, const Number nu,
    const bool ray_r_mu_intersects_ground,
    out IrradianceSpectrum single_mie_scattering) {
  vec4 uvwz = GetScatteringTextureUvwzFromRMuMuSNu(
      atmosphere, r, mu, mu_s, nu, ray_r_mu_intersects_ground);
  Number tex_coord_x = uvwz.x * Number(SCATTERING_TEXTURE_NU_SIZE - 1);
  Number tex_x = floor(tex_coord_x);
  Number lerp = tex_coord_x - tex_x;
  vec3 uvw0 = vec3((tex_x + uvwz.y) / Number(SCATTERING_TEXTURE_NU_SIZE),
      uvwz.z, uvwz.w);
  vec3 uvw1 = vec3((tex_x + 1.0 + uvwz.y) / Number(SCATTERING_TEXTURE_NU_SIZE),
      uvwz.z, uvwz.w);
#ifdef COMBINED_SCATTERING_TEXTURES
  vec4 combined_scattering =
      texture(scattering_texture, uvw0) * (1.0 - lerp) +
      texture(scattering_texture, uvw1) * lerp;
  IrradianceSpectrum scattering = IrradianceSpectrum(combined_scattering);
  single_mie_scattering =
      GetExtrapolatedSingleMieScattering(atmosphere, combined_scattering);
#else // COMBINED_SCATTERING_TEXTURES
  IrradianceSpectrum scattering = IrradianceSpectrum(
      texture(scattering_texture, uvw0) * (1.0 - lerp) +
      texture(scattering_texture, uvw1) * lerp);
  single_mie_scattering = IrradianceSpectrum(
      texture(single_mie_scattering_texture, uvw0) * (1.0 - lerp) +
      texture(single_mie_scattering_texture, uvw1) * lerp);
#endif // COMBINED_SCATTERING_TEXTURES
  return scattering;
}

// @shotamatsuda: Added for reading higher-order scattering texture.
#ifdef HAS_HIGHER_ORDER_SCATTERING_TEXTURE
IrradianceSpectrum GetScattering(
    const AtmosphereParameters atmosphere,
    const ReducedScatteringTexture scattering_texture,
    const Length r, const Number mu, const Number mu_s, const Number nu,
    const bool ray_r_mu_intersects_ground) {
  vec4 uvwz = GetScatteringTextureUvwzFromRMuMuSNu(
      atmosphere, r, mu, mu_s, nu, ray_r_mu_intersects_ground);
  Number tex_coord_x = uvwz.x * Number(SCATTERING_TEXTURE_NU_SIZE - 1);
  Number tex_x = floor(tex_coord_x);
  Number lerp = tex_coord_x - tex_x;
  vec3 uvw0 = vec3((tex_x + uvwz.y) / Number(SCATTERING_TEXTURE_NU_SIZE),
      uvwz.z, uvwz.w);
  vec3 uvw1 = vec3((tex_x + 1.0 + uvwz.y) / Number(SCATTERING_TEXTURE_NU_SIZE),
      uvwz.z, uvwz.w);
  IrradianceSpectrum scattering = IrradianceSpectrum(
      texture(scattering_texture, uvw0) * (1.0 - lerp) +
      texture(scattering_texture, uvw1) * lerp);
  return scattering;
}
#endif // HAS_HIGHER_ORDER_SCATTERING_TEXTURE

RadianceSpectrum GetSkyRadiance(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const ReducedScatteringTexture scattering_texture,
    const ReducedScatteringTexture single_mie_scattering_texture,
    Position camera, const Direction view_ray, const Length shadow_length,
    const Direction sun_direction,
    out DimensionlessSpectrum transmittance) {
  // Compute the distance to the top atmosphere boundary along the view ray,
  // assuming the viewer is in space (or NaN if the view ray does not intersect
  // the atmosphere).
  Length r = length(camera);
  Length rmu = dot(camera, view_ray);
  // @shotamatsuda: Use SafeSqrt instead.
  // See: https://github.com/takram-design-engineering/three-geospatial/pull/26
  Length distance_to_top_atmosphere_boundary = -rmu -
      SafeSqrt(rmu * rmu - r * r +
          atmosphere.top_radius * atmosphere.top_radius);
  // If the viewer is in space and the view ray intersects the atmosphere, move
  // the viewer to the top atmosphere boundary (along the view ray):
  if (distance_to_top_atmosphere_boundary > 0.0 * m) {
    camera = camera + view_ray * distance_to_top_atmosphere_boundary;
    r = atmosphere.top_radius;
    rmu += distance_to_top_atmosphere_boundary;
  } else if (r > atmosphere.top_radius) {
    // If the view ray does not intersect the atmosphere, simply return 0.
    transmittance = DimensionlessSpectrum(1.0);
    return RadianceSpectrum(0.0 * watt_per_square_meter_per_sr_per_nm);
  }
  // Compute the r, mu, mu_s and nu parameters needed for the texture lookups.
  Number mu = rmu / r;
  Number mu_s = dot(camera, sun_direction) / r;
  Number nu = dot(view_ray, sun_direction);

  // @shotamatsuda: For rendering points below the bottom atmosphere.
  #ifdef GROUND
  bool ray_r_mu_intersects_ground = RayIntersectsGround(atmosphere, r, mu);
  #else // GROUND
  bool ray_r_mu_intersects_ground = false;
  #endif // GROUND

  transmittance = ray_r_mu_intersects_ground ? DimensionlessSpectrum(0.0) :
      GetTransmittanceToTopAtmosphereBoundary(
          atmosphere, transmittance_texture, r, mu);
  IrradianceSpectrum single_mie_scattering;
  IrradianceSpectrum scattering;
  if (shadow_length == 0.0 * m) {
    scattering = GetCombinedScattering(
        atmosphere, scattering_texture, single_mie_scattering_texture,
        r, mu, mu_s, nu, ray_r_mu_intersects_ground,
        single_mie_scattering);
  } else {
    // Case of light shafts (shadow_length is the total length noted l in our
    // paper): we omit the scattering between the camera and the point at
    // distance l, by implementing Eq. (18) of the paper (shadow_transmittance
    // is the T(x,x_s) term, scattering is the S|x_s=x+lv term).
    Length d = shadow_length;
    Length r_p =
        ClampRadius(atmosphere, sqrt(d * d + 2.0 * r * mu * d + r * r));
    Number mu_p = (r * mu + d) / r_p;
    Number mu_s_p = (r * mu_s + d * nu) / r_p;

    scattering = GetCombinedScattering(
        atmosphere, scattering_texture, single_mie_scattering_texture,
        r_p, mu_p, mu_s_p, nu, ray_r_mu_intersects_ground,
        single_mie_scattering);
    DimensionlessSpectrum shadow_transmittance =
        GetTransmittance(atmosphere, transmittance_texture,
            r, mu, shadow_length, ray_r_mu_intersects_ground);
    // @shotamatsuda: Occlude only single Rayleigh scattering by the shadow.
#ifdef HAS_HIGHER_ORDER_SCATTERING_TEXTURE
    IrradianceSpectrum higher_order_scattering = GetScattering(
        atmosphere, higher_order_scattering_texture,
        r_p, mu_p, mu_s_p, nu, ray_r_mu_intersects_ground);
    IrradianceSpectrum single_scattering = scattering - higher_order_scattering;
    scattering = single_scattering * shadow_transmittance + higher_order_scattering;
#else // HAS_HIGHER_ORDER_SCATTERING_TEXTURE
    scattering = scattering * shadow_transmittance;
#endif // HAS_HIGHER_ORDER_SCATTERING_TEXTURE
    single_mie_scattering = single_mie_scattering * shadow_transmittance;
  }
  return scattering * RayleighPhaseFunction(nu) + single_mie_scattering *
      MiePhaseFunction(atmosphere.mie_phase_function_g, nu);
}

// @shotamatsuda: Returns the point on the ray closest to the origin.
vec3 ClosestPointOnRay(const Position camera, const Position point) {
  Position ray = point - camera;
  Number t = clamp(-dot(camera, ray) / dot(ray, ray), 0.0, 1.0);
  return camera + t * ray;
}

vec2 RaySphereIntersections(
    const Position camera, const Direction direction, const Length radius) {
  float b = 2.0 * dot(direction, camera);
  float c = dot(camera, camera) - radius * radius;
  float discriminant = b * b - 4.0 * c;
  float Q = sqrt(discriminant);
  return vec2(-b - Q, -b + Q) * 0.5;
}

// @shotamatsuda: Clip the view ray at the bottom atmosphere boundary.
bool ClipAtBottomAtmosphere(
    const AtmosphereParameters atmosphere,
    const Direction view_ray, inout Position camera, inout Position point) {
  const Length eps = 0.0;
  Length bottom_radius = atmosphere.bottom_radius + eps;
  Length r_camera = length(camera);
  Length r_point = length(point);
  bool camera_below = r_camera < bottom_radius;
  bool point_below = r_point < bottom_radius;

  vec2 t = RaySphereIntersections(camera, view_ray, bottom_radius);
  Position intersection = camera + view_ray * (camera_below ? t.y : t.x);
  camera = camera_below ? intersection : camera;
  point = point_below ? intersection : point;

  return camera_below && point_below;
}

RadianceSpectrum GetSkyRadianceToPoint(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const ReducedScatteringTexture scattering_texture,
    const ReducedScatteringTexture single_mie_scattering_texture,
    Position camera, Position point, const Length shadow_length,
    const Direction sun_direction, out DimensionlessSpectrum transmittance) {
  // @shotamatsuda: Avoid artifacts when the ray does not intersect the top
  // atmosphere boundary.
  if (length(ClosestPointOnRay(camera, point)) > atmosphere.top_radius) {
    transmittance = vec3(1.0);
    return vec3(0.0);
  }

  Direction view_ray = normalize(point - camera);
  if (ClipAtBottomAtmosphere(atmosphere, view_ray, camera, point)) {
    transmittance = vec3(1.0);
    return vec3(0.0);
  }

  // Compute the distance to the top atmosphere boundary along the view ray,
  // assuming the viewer is in space (or NaN if the view ray does not intersect
  // the atmosphere).
  Length r = length(camera);
  Length rmu = dot(camera, view_ray);
  // @shotamatsuda: Use SafeSqrt instead.
  // See: https://github.com/takram-design-engineering/three-geospatial/pull/26
  Length distance_to_top_atmosphere_boundary = -rmu -
      SafeSqrt(rmu * rmu - r * r +
          atmosphere.top_radius * atmosphere.top_radius);
  // If the viewer is in space and the view ray intersects the atmosphere, move
  // the viewer to the top atmosphere boundary (along the view ray):
  if (distance_to_top_atmosphere_boundary > 0.0 * m) {
    camera = camera + view_ray * distance_to_top_atmosphere_boundary;
    r = atmosphere.top_radius;
    rmu += distance_to_top_atmosphere_boundary;
  }

  // Compute the r, mu, mu_s and nu parameters for the first texture lookup.
  Number mu = rmu / r;
  Number mu_s = dot(camera, sun_direction) / r;
  Number nu = dot(view_ray, sun_direction);
  Length d = length(point - camera);
  bool ray_r_mu_intersects_ground = RayIntersectsGround(atmosphere, r, mu);

  // @shotamatsuda: Hack to avoid rendering artifacts near the horizon, due to
  // finite atmosphere texture resolution and finite floating point precision.
  // See: https://github.com/ebruneton/precomputed_atmospheric_scattering/pull/32
  if (!ray_r_mu_intersects_ground) {
    Number mu_horizon = -SafeSqrt(1.0 -
        (atmosphere.bottom_radius * atmosphere.bottom_radius) / (r * r));
    const Number eps = 0.004;
    mu = max(mu, mu_horizon + eps);
  }

  transmittance = GetTransmittance(atmosphere, transmittance_texture,
      r, mu, d, ray_r_mu_intersects_ground);

  IrradianceSpectrum single_mie_scattering;
  IrradianceSpectrum scattering = GetCombinedScattering(
      atmosphere, scattering_texture, single_mie_scattering_texture,
      r, mu, mu_s, nu, ray_r_mu_intersects_ground,
      single_mie_scattering);

  // Compute the r, mu, mu_s and nu parameters for the second texture lookup.
  // If shadow_length is not 0 (case of light shafts), we want to ignore the
  // scattering along the last shadow_length meters of the view ray, which we
  // do by subtracting shadow_length from d (this way scattering_p is equal to
  // the S|x_s=x_0-lv term in Eq. (17) of our paper).
  d = max(d - shadow_length, 0.0 * m);
  Length r_p = ClampRadius(atmosphere, sqrt(d * d + 2.0 * r * mu * d + r * r));
  Number mu_p = (r * mu + d) / r_p;
  Number mu_s_p = (r * mu_s + d * nu) / r_p;

  IrradianceSpectrum single_mie_scattering_p;
  IrradianceSpectrum scattering_p = GetCombinedScattering(
      atmosphere, scattering_texture, single_mie_scattering_texture,
      r_p, mu_p, mu_s_p, nu, ray_r_mu_intersects_ground,
      single_mie_scattering_p);

  // Combine the lookup results to get the scattering between camera and point.
  DimensionlessSpectrum shadow_transmittance = transmittance;
  if (shadow_length > 0.0 * m) {
    // This is the T(x,x_s) term in Eq. (17) of our paper, for light shafts.
    shadow_transmittance = GetTransmittance(atmosphere, transmittance_texture,
        r, mu, d, ray_r_mu_intersects_ground);
  }
  // @shotamatsuda: Occlude only single Rayleigh scattering by the shadow.
#ifdef HAS_HIGHER_ORDER_SCATTERING_TEXTURE
  IrradianceSpectrum higher_order_scattering = GetScattering(
      atmosphere, higher_order_scattering_texture,
      r, mu, mu_s, nu, ray_r_mu_intersects_ground);
  IrradianceSpectrum single_scattering = scattering - higher_order_scattering;
  IrradianceSpectrum higher_order_scattering_p = GetScattering(
      atmosphere, higher_order_scattering_texture,
      r_p, mu_p, mu_s_p, nu, ray_r_mu_intersects_ground);
  IrradianceSpectrum single_scattering_p =
      scattering_p - higher_order_scattering_p;
  scattering =
      single_scattering - shadow_transmittance * single_scattering_p +
      higher_order_scattering - transmittance * higher_order_scattering_p;
#else // HAS_HIGHER_ORDER_SCATTERING_TEXTURE
  scattering = scattering - shadow_transmittance * scattering_p;
#endif // HAS_HIGHER_ORDER_SCATTERING_TEXTURE

  single_mie_scattering =
      single_mie_scattering - shadow_transmittance * single_mie_scattering_p;
#ifdef COMBINED_SCATTERING_TEXTURES
  single_mie_scattering = GetExtrapolatedSingleMieScattering(
      atmosphere, vec4(scattering, single_mie_scattering.r));
#endif // COMBINED_SCATTERING_TEXTURES

  // Hack to avoid rendering artifacts when the sun is below the horizon.
  single_mie_scattering = single_mie_scattering *
      smoothstep(Number(0.0), Number(0.01), mu_s);

  return scattering * RayleighPhaseFunction(nu) + single_mie_scattering *
      MiePhaseFunction(atmosphere.mie_phase_function_g, nu);
}

IrradianceSpectrum GetSunAndSkyIrradiance(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const IrradianceTexture irradiance_texture,
    const Position point, const Direction normal, const Direction sun_direction,
    out IrradianceSpectrum sky_irradiance) {
  Length r = length(point);
  Number mu_s = dot(point, sun_direction) / r;

  // Indirect irradiance (approximated if the surface is not horizontal).
  sky_irradiance = GetIrradiance(atmosphere, irradiance_texture, r, mu_s) *
      (1.0 + dot(normal, point) / r) * 0.5;

  // Direct irradiance.
  return atmosphere.solar_irradiance *
      GetTransmittanceToSun(
          atmosphere, transmittance_texture, r, mu_s) *
      max(dot(normal, sun_direction), 0.0);
}

// @shotamatsuda: Added for the clouds.
IrradianceSpectrum GetSunAndSkyScalarIrradiance(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const IrradianceTexture irradiance_texture,
    const Position point, const Direction sun_direction,
    out IrradianceSpectrum sky_irradiance) {
  Length r = length(point);
  Number mu_s = dot(point, sun_direction) / r;

  // Indirect irradiance. Integral over sphere yields 2π.
  sky_irradiance = GetIrradiance(atmosphere, irradiance_texture, r, mu_s) *
      2.0 * PI;

  // Direct irradiance. Omit the cosine term.
  return atmosphere.solar_irradiance *
      GetTransmittanceToSun(atmosphere, transmittance_texture, r, mu_s);
}

Luminance3 GetSolarLuminance() {
  return ATMOSPHERE.solar_irradiance /
      (PI * ATMOSPHERE.sun_angular_radius * ATMOSPHERE.sun_angular_radius) *
      SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
}

Luminance3 GetSkyLuminance(
    const Position camera, Direction view_ray, const Length shadow_length,
    const Direction sun_direction, out DimensionlessSpectrum transmittance) {
  return GetSkyRadiance(ATMOSPHERE, transmittance_texture,
      scattering_texture, single_mie_scattering_texture,
      camera, view_ray, shadow_length, sun_direction,
      transmittance) * SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;
}

Luminance3 GetSkyLuminanceToPoint(
    const Position camera, const Position point, const Length shadow_length,
    const Direction sun_direction, out DimensionlessSpectrum transmittance) {
  return GetSkyRadianceToPoint(ATMOSPHERE, transmittance_texture,
      scattering_texture, single_mie_scattering_texture,
      camera, point, shadow_length, sun_direction, transmittance) *
      SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;
}

Illuminance3 GetSunAndSkyIlluminance(
    const Position p, const Direction normal, const Direction sun_direction,
    out IrradianceSpectrum sky_irradiance) {
  IrradianceSpectrum sun_irradiance = GetSunAndSkyIrradiance(
      ATMOSPHERE, transmittance_texture, irradiance_texture, p, normal,
      sun_direction, sky_irradiance);
  sky_irradiance *= SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;
  return sun_irradiance * SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
}

// @shotamatsuda: Added for the clouds.
Illuminance3 GetSunAndSkyScalarIlluminance(
    const Position p, const Direction sun_direction,
    out IrradianceSpectrum sky_irradiance) {
  IrradianceSpectrum sun_irradiance = GetSunAndSkyScalarIrradiance(
      ATMOSPHERE, transmittance_texture, irradiance_texture, p,
      sun_direction, sky_irradiance);
  sky_irradiance *= SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;
  return sun_irradiance * SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
}

#define GetSolarRadiance GetSolarLuminance
#define GetSkyRadiance GetSkyLuminance
#define GetSkyRadianceToPoint GetSkyLuminanceToPoint
#define GetSunAndSkyIrradiance GetSunAndSkyIlluminance
#define GetSunAndSkyScalarIrradiance GetSunAndSkyScalarIlluminance
`,za=new q(.2126,.7152,.0722),Ba=[`solarIrradiance`,`sunAngularRadius`,`bottomRadius`,`topRadius`,`rayleighDensity`,`rayleighScattering`,`mieDensity`,`mieScattering`,`mieExtinction`,`miePhaseFunctionG`,`absorptionDensity`,`absorptionExtinction`,`groundAlbedo`,`muSMin`,`skyRadianceToLuminance`,`sunRadianceToLuminance`];function Va(e,t){if(t!=null)for(let n of Ba){let r=t[n];r!=null&&(e[n]instanceof q?e[n].copy(r):e[n]=r)}}var Ha=class{constructor(e,t,n,r,i){this.width=e,this.expTerm=t,this.expScale=n,this.linearTerm=r,this.constantTerm=i}toUniform(){return new K({width:this.width,exp_term:this.expTerm,exp_scale:this.expScale,linear_term:this.linearTerm,constant_term:this.constantTerm})}},Ua=class{constructor(e){this.solarIrradiance=new q(1.474,1.8504,1.91198),this.sunAngularRadius=.004675,this.bottomRadius=636e4,this.topRadius=642e4,this.rayleighDensity=[new Ha(0,0,0,0,0),new Ha(0,1,-.125,0,0)],this.rayleighScattering=new q(.005802,.013558,.0331),this.mieDensity=[new Ha(0,0,0,0,0),new Ha(0,1,-.833333,0,0)],this.mieScattering=new q(.003996,.003996,.003996),this.mieExtinction=new q(.00444,.00444,.00444),this.miePhaseFunctionG=.8,this.absorptionDensity=[new Ha(25,0,0,1/15,-2/3),new Ha(0,0,0,-1/15,8/3)],this.absorptionExtinction=new q(65e-5,.001881,85e-6),this.groundAlbedo=new B().setScalar(.1),this.muSMin=Math.cos($i(120)),this.sunRadianceToLuminance=new q(98242.786222,69954.398112,66475.012354),this.skyRadianceToLuminance=new q(114974.916437,71305.954816,65310.548555),this.sunRadianceToRelativeLuminance=new q,this.skyRadianceToRelativeLuminance=new q,Va(this,e);let t=za.dot(this.sunRadianceToLuminance);this.sunRadianceToRelativeLuminance.copy(this.sunRadianceToLuminance).divideScalar(t),this.skyRadianceToRelativeLuminance.copy(this.skyRadianceToLuminance).divideScalar(t)}toUniform(){return new K({solar_irradiance:this.solarIrradiance,sun_angular_radius:this.sunAngularRadius,bottom_radius:this.bottomRadius*Na,top_radius:this.topRadius*Na,rayleigh_density:{layers:this.rayleighDensity.map(e=>e.toUniform().value)},rayleigh_scattering:this.rayleighScattering,mie_density:{layers:this.mieDensity.map(e=>e.toUniform().value)},mie_scattering:this.mieScattering,mie_extinction:this.mieExtinction,mie_phase_function_g:this.miePhaseFunctionG,absorption_density:{layers:this.absorptionDensity.map(e=>e.toUniform().value)},absorption_extinction:this.absorptionExtinction,ground_albedo:this.groundAlbedo,mu_s_min:this.muSMin})}};Ua.DEFAULT=new Ua;var Wa=Ua,Ga=`precision highp sampler2DArray;

#include "core/depth"
#include "core/math"
#include "core/packing"
#include "core/transform"
#ifdef HAS_SHADOW
#include "core/raySphereIntersection"
#include "core/cascadedShadowMaps"
#include "core/interleavedGradientNoise"
#include "core/vogelDisk"
#endif // HAS_SHADOW

#include "bruneton/definitions"

uniform AtmosphereParameters ATMOSPHERE;
uniform vec3 SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
uniform vec3 SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;

uniform sampler2D transmittance_texture;
uniform sampler3D scattering_texture;
uniform sampler2D irradiance_texture;
uniform sampler3D single_mie_scattering_texture;
uniform sampler3D higher_order_scattering_texture;

#include "bruneton/common"
#include "bruneton/runtime"

uniform sampler2D normalBuffer;

uniform mat4 projectionMatrix;
uniform mat4 viewMatrix;
uniform mat4 inverseProjectionMatrix;
uniform mat4 inverseViewMatrix;
uniform float bottomRadius;
uniform mat4 worldToECEFMatrix;
uniform float geometricErrorCorrectionAmount;
uniform vec3 sunDirection;
uniform float cosSunAngularRadius;
uniform vec3 moonDirection;
uniform float moonAngularRadius;
uniform float lunarRadianceScale;
uniform float albedoScale;

#include "sky"

#ifdef HAS_LIGHTING_MASK
uniform sampler2D lightingMaskBuffer;
#endif // HAS_LIGHTING_MASK

// prettier-ignore
#define LIGHTING_MASK_CHANNEL_ LIGHTING_MASK_CHANNEL

#ifdef HAS_OVERLAY
uniform sampler2D overlayBuffer;
#endif // HAS_OVERLAY

#ifdef HAS_SHADOW
uniform sampler2DArray shadowBuffer;
uniform vec2 shadowIntervals[SHADOW_CASCADE_COUNT];
uniform mat4 shadowMatrices[SHADOW_CASCADE_COUNT];
uniform mat4 inverseShadowMatrices[SHADOW_CASCADE_COUNT];
uniform float shadowFar;
uniform float shadowTopHeight;
uniform float shadowRadius;
uniform sampler3D stbnTexture;
uniform int frame;
#endif // HAS_SHADOW

#ifdef HAS_SHADOW_LENGTH
uniform sampler2D shadowLengthBuffer;
#endif // HAS_SHADOW_LENGTH

varying vec3 vCameraPosition;
varying vec3 vRayDirection;
varying vec3 vGeometryAltitudeCorrection;
varying vec3 vEllipsoidRadiiSquared;

vec3 readNormal(const vec2 uv, out bool degenerate) {
  vec3 normal = texture(normalBuffer, uv).xyz;
  degenerate = normal == vec3(0.0);
  #ifdef OCT_ENCODED_NORMAL
  return unpackVec2ToNormal(normal.xy);
  #else // OCT_ENCODED_NORMAL
  return 2.0 * normal - 1.0;
  #endif // OCT_ENCODED_NORMAL
}

void correctGeometricError(inout vec3 positionECEF, inout vec3 normalECEF) {
  // TODO: The error is pronounced at the edge of the ellipsoid due to the
  // large difference between the sphere position and the unprojected position
  // at the current fragment. Calculating the sphere position from the fragment
  // UV may resolve this.

  // Correct way is slerp, but this will be small-angle interpolation anyways.
  vec3 sphereNormal = normalize(positionECEF / vEllipsoidRadiiSquared);
  vec3 spherePosition = ATMOSPHERE.bottom_radius * sphereNormal;
  normalECEF = mix(normalECEF, sphereNormal, geometricErrorCorrectionAmount);
  positionECEF = mix(positionECEF, spherePosition, geometricErrorCorrectionAmount);
}

#if defined(SUN_LIGHT) || defined(SKY_LIGHT)

vec3 getSunSkyIrradiance(
  const vec3 positionECEF,
  const vec3 normal,
  const vec3 inputColor,
  const float sunTransmittance
) {
  // Assume lambertian BRDF. If both SUN_LIGHT and SKY_LIGHT are not defined,
  // regard the inputColor as radiance at the texel.
  vec3 diffuse = inputColor * albedoScale * RECIPROCAL_PI;
  vec3 skyIrradiance;
  vec3 sunIrradiance = GetSunAndSkyIrradiance(positionECEF, normal, sunDirection, skyIrradiance);

  #ifdef HAS_SHADOW
  sunIrradiance *= sunTransmittance;
  #endif // HAS_SHADOW

  #if defined(SUN_LIGHT) && defined(SKY_LIGHT)
  return diffuse * (sunIrradiance + skyIrradiance);
  #elif defined(SUN_LIGHT)
  return diffuse * sunIrradiance;
  #elif defined(SKY_LIGHT)
  return diffuse * skyIrradiance;
  #endif // defined(SUN_LIGHT) && defined(SKY_LIGHT)
}

#endif // defined(SUN_LIGHT) || defined(SKY_LIGHT)

#if defined(TRANSMITTANCE) || defined(INSCATTER)

void applyTransmittanceInscatter(const vec3 positionECEF, float shadowLength, inout vec3 radiance) {
  vec3 transmittance;
  vec3 inscatter = GetSkyRadianceToPoint(
    vCameraPosition,
    positionECEF,
    shadowLength,
    sunDirection,
    transmittance
  );
  #ifdef TRANSMITTANCE
  radiance = radiance * transmittance;
  #endif // TRANSMITTANCE
  #ifdef INSCATTER
  radiance = radiance + inscatter;
  #endif // INSCATTER
}

#endif // defined(TRANSMITTANCE) || defined(INSCATTER)

#ifdef HAS_SHADOW

float getSTBN() {
  ivec3 size = textureSize(stbnTexture, 0);
  vec3 scale = 1.0 / vec3(size);
  return texture(stbnTexture, vec3(gl_FragCoord.xy, float(frame % size.z)) * scale).r;
}

vec2 getShadowUv(const vec3 worldPosition, const int cascadeIndex) {
  vec4 clip = shadowMatrices[cascadeIndex] * vec4(worldPosition, 1.0);
  clip /= clip.w;
  return clip.xy * 0.5 + 0.5;
}

float getDistanceToShadowTop(const vec3 positionECEF) {
  // Distance to the top of the shadows along the sun direction, which matches
  // the ray origin of BSM.
  return raySphereSecondIntersection(
    positionECEF / METER_TO_LENGTH_UNIT, // TODO: Make units consistent
    sunDirection,
    vec3(0.0),
    bottomRadius + shadowTopHeight
  );
}

float readShadowOpticalDepth(const vec2 uv, const float distanceToTop, const int cascadeIndex) {
  // r: frontDepth, g: meanExtinction, b: maxOpticalDepth, a: maxOpticalDepthTail
  vec4 shadow = texture(shadowBuffer, vec3(uv, float(cascadeIndex)));
  // Omit adding maxOpticalDepthTail to avoid pronounced aliasing. Ground
  // shadow will be attenuated by inscatter anyways.
  return min(shadow.b, shadow.g * max(0.0, distanceToTop - shadow.r));
}

float sampleShadowOpticalDepthPCF(
  const vec3 worldPosition,
  const float distanceToTop,
  const float radius,
  const int cascadeIndex
) {
  vec2 uv = getShadowUv(worldPosition, cascadeIndex);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    return 0.0;
  }

  vec2 texelSize = vec2(1.0) / vec2(textureSize(shadowBuffer, 0).xy);
  float sum = 0.0;
  vec2 offset;
  #pragma unroll_loop_start
  for (int i = 0; i < 16; ++i) {
    #if UNROLLED_LOOP_INDEX < SHADOW_SAMPLE_COUNT
    offset = vogelDisk(
      UNROLLED_LOOP_INDEX,
      SHADOW_SAMPLE_COUNT,
      interleavedGradientNoise(gl_FragCoord.xy) * PI2
    );
    sum += readShadowOpticalDepth(uv + offset * radius * texelSize, distanceToTop, cascadeIndex);
    #endif // UNROLLED_LOOP_INDEX < SHADOW_SAMPLE_COUNT
  }
  #pragma unroll_loop_end
  return sum / float(SHADOW_SAMPLE_COUNT);
}

float sampleShadowOpticalDepth(
  const vec3 worldPosition,
  const vec3 positionECEF,
  const float radius,
  const float jitter
) {
  float distanceToTop = getDistanceToShadowTop(positionECEF);
  if (distanceToTop <= 0.0) {
    return 0.0;
  }
  int cascadeIndex = getFadedCascadeIndex(
    viewMatrix,
    worldPosition,
    shadowIntervals,
    cameraNear,
    shadowFar,
    jitter
  );
  return cascadeIndex >= 0
    ? sampleShadowOpticalDepthPCF(worldPosition, distanceToTop, radius, cascadeIndex)
    : 0.0;
}

float getShadowRadius(const vec3 worldPosition) {
  vec4 clip = shadowMatrices[0] * vec4(worldPosition, 1.0);
  clip /= clip.w;

  // Offset by 1px in each direction in shadow's clip coordinates.
  vec2 shadowSize = vec2(textureSize(shadowBuffer, 0));
  vec3 offset = vec3(2.0 / shadowSize, 0.0);
  vec4 clipX = clip + offset.xzzz;
  vec4 clipY = clip + offset.zyzz;

  // Convert back to world space.
  vec4 worldX = inverseShadowMatrices[0] * clipX;
  vec4 worldY = inverseShadowMatrices[0] * clipY;

  // Project into the main camera's clip space.
  mat4 viewProjectionMatrix = projectionMatrix * viewMatrix;
  vec4 projected = viewProjectionMatrix * vec4(worldPosition, 1.0);
  vec4 projectedX = viewProjectionMatrix * worldX;
  vec4 projectedY = viewProjectionMatrix * worldY;
  projected /= projected.w;
  projectedX /= projectedX.w;
  projectedY /= projectedY.w;

  // Take the mean of pixel sizes.
  vec2 center = (projected.xy * 0.5 + 0.5) * resolution;
  vec2 offsetX = (projectedX.xy * 0.5 + 0.5) * resolution;
  vec2 offsetY = (projectedY.xy * 0.5 + 0.5) * resolution;
  float size = max(length(offsetX - center), length(offsetY - center));

  return remapClamped(size, 10.0, 50.0, 0.0, shadowRadius);
}

#endif // HAS_SHADOW

void mainImage(const vec4 inputColor, const vec2 uv, out vec4 outputColor) {
  #if defined(HAS_LIGHTING_MASK) && defined(DEBUG_SHOW_LIGHTING_MASK)
  outputColor.rgb = vec3(texture(lightingMaskBuffer, uv).LIGHTING_MASK_CHANNEL_);
  outputColor.a = 1.0;
  return;
  #endif // defined(HAS_LIGHTING_MASK) && defined(DEBUG_SHOW_LIGHTING_MASK)

  float shadowLength = 0.0;
  #ifdef HAS_SHADOW_LENGTH
  shadowLength = texture(shadowLengthBuffer, uv).r;
  #endif // HAS_SHADOW_LENGTH

  #ifdef HAS_OVERLAY
  vec4 overlay = texture(overlayBuffer, uv);
  if (overlay.a == 1.0) {
    outputColor = overlay;
    return;
  }
  #endif // HAS_OVERLAY

  vec3 rayDirection = normalize(vRayDirection);
  vec3 dRDdx = dFdx(rayDirection);
  vec3 dRDdy = dFdy(rayDirection);
  float fragmentAngle = length(dRDdx + dRDdy) / length(rayDirection);

  float depth = readDepthValue(depthBuffer, uv);
  if (depth >= 1.0 - 1e-8) {
    #ifdef SKY
    outputColor.rgb = getSkyRadiance(
      vCameraPosition,
      rayDirection,
      shadowLength,
      sunDirection,
      moonDirection,
      moonAngularRadius,
      lunarRadianceScale,
      fragmentAngle
    );
    outputColor.a = 1.0;
    #else // SKY
    outputColor = inputColor;
    #endif // SKY

    #ifdef HAS_OVERLAY
    outputColor.rgb = outputColor.rgb * (1.0 - overlay.a) + overlay.rgb;
    #endif // HAS_OVERLAY
    return;
  }
  depth = reverseLogDepth(depth, cameraNear, cameraFar);

  // Reconstruct position and normal in world space.
  vec3 viewPosition = screenToView(
    uv,
    depth,
    getViewZ(depth),
    projectionMatrix,
    inverseProjectionMatrix
  );
  vec3 worldPosition = (inverseViewMatrix * vec4(viewPosition, 1.0)).xyz;
  vec3 positionECEF = (worldToECEFMatrix * vec4(worldPosition, 1.0)).xyz;
  positionECEF = positionECEF * METER_TO_LENGTH_UNIT + vGeometryAltitudeCorrection;

  vec3 viewNormal;
  bool degenerateNormal = false;
  #ifdef RECONSTRUCT_NORMAL
  vec3 dVPdx = dFdx(viewPosition);
  vec3 dVPdy = dFdy(viewPosition);
  viewNormal = normalize(cross(dVPdx, dVPdy));
  #elif defined(HAS_NORMALS)
  viewNormal = readNormal(uv, degenerateNormal);
  #endif // defined(HAS_NORMALS)

  #if defined(RECONSTRUCT_NORMAL) || defined(HAS_NORMALS)
  vec3 worldNormal = (inverseViewMatrix * vec4(viewNormal, 0.0)).xyz;
  vec3 normalECEF = (worldToECEFMatrix * vec4(worldNormal, 0.0)).xyz;
  #else // defined(RECONSTRUCT_NORMAL) || defined(HAS_NORMALS)
  vec3 normalECEF = normalize(positionECEF);
  #endif // defined(RECONSTRUCT_NORMAL) || defined(HAS_NORMALS)

  #ifdef CORRECT_GEOMETRIC_ERROR
  correctGeometricError(positionECEF, normalECEF);
  #endif // CORRECT_GEOMETRIC_ERROR

  #ifdef HAS_SHADOW
  float stbn = getSTBN();
  float radius = getShadowRadius(worldPosition);
  float opticalDepth = sampleShadowOpticalDepth(worldPosition, positionECEF, radius, stbn);
  float sunTransmittance = exp(-opticalDepth);
  #else // HAS_SHADOW
  float sunTransmittance = 1.0;
  #endif // HAS_SHADOW

  vec3 radiance;
  #if defined(SUN_LIGHT) || defined(SKY_LIGHT)
  // WORKAROUND: When both post-process lighting and sky options are enabled,
  // stars have degenerate normals. We use this to disable irradiance, which is
  // irrelevant for them.
  if (!degenerateNormal) {
    radiance = getSunSkyIrradiance(positionECEF, normalECEF, inputColor.rgb, sunTransmittance);
  } else {
    radiance = inputColor.rgb;
  }
  #ifdef HAS_LIGHTING_MASK
  float lightingMask = texture(lightingMaskBuffer, uv).LIGHTING_MASK_CHANNEL_;
  radiance = mix(inputColor.rgb, radiance, lightingMask);
  #endif // HAS_LIGHTING_MASK
  #else // defined(SUN_LIGHT) || defined(SKY_LIGHT)
  radiance = inputColor.rgb;
  #endif // defined(SUN_LIGHT) || defined(SKY_LIGHT)

  #if defined(TRANSMITTANCE) || defined(INSCATTER)
  applyTransmittanceInscatter(positionECEF, shadowLength, radiance);
  #endif // defined(TRANSMITTANCE) || defined(INSCATTER)

  outputColor = vec4(radiance, inputColor.a);

  #ifdef HAS_OVERLAY
  outputColor.rgb = outputColor.rgb * (1.0 - overlay.a) + overlay.rgb;
  #endif // HAS_OVERLAY
}
`,Ka=`uniform mat4 inverseViewMatrix;
uniform mat4 inverseProjectionMatrix;
uniform vec3 cameraPosition;
uniform mat4 worldToECEFMatrix;
uniform vec3 altitudeCorrection;
uniform float geometricErrorCorrectionAmount;
uniform vec3 ellipsoidRadii;

varying vec3 vCameraPosition;
varying vec3 vRayDirection;
varying vec3 vGeometryAltitudeCorrection;
varying vec3 vEllipsoidRadiiSquared;

void getCameraRay(out vec3 origin, out vec3 direction) {
  bool isPerspective = inverseProjectionMatrix[2][3] != 0.0; // 4th entry in the 3rd column

  if (isPerspective) {
    // Calculate the camera ray for a perspective camera.
    vec4 viewPosition = inverseProjectionMatrix * vec4(position, 1.0);
    vec4 worldDirection = inverseViewMatrix * vec4(viewPosition.xyz, 0.0);
    origin = cameraPosition;
    direction = worldDirection.xyz;
  } else {
    // Unprojected points to calculate direction.
    vec4 nearPoint = inverseProjectionMatrix * vec4(position.xy, -1.0, 1.0);
    vec4 farPoint = inverseProjectionMatrix * vec4(position.xy, -0.9, 1.0);
    nearPoint /= nearPoint.w;
    farPoint /= farPoint.w;

    // Calculate world values.
    vec4 worldDirection = inverseViewMatrix * vec4(farPoint.xyz - nearPoint.xyz, 0.0);
    vec4 worldOrigin = inverseViewMatrix * nearPoint;

    // Outputs
    direction = worldDirection.xyz;
    origin = worldOrigin.xyz;
  }
}

void mainSupport() {
  vec3 direction, origin;
  getCameraRay(origin, direction);

  vec3 cameraPositionECEF = (worldToECEFMatrix * vec4(origin, 1.0)).xyz;
  vCameraPosition = (cameraPositionECEF + altitudeCorrection) * METER_TO_LENGTH_UNIT;
  vRayDirection = (worldToECEFMatrix * vec4(direction, 0.0)).xyz;

  vGeometryAltitudeCorrection = altitudeCorrection * METER_TO_LENGTH_UNIT;
  // Gradually turn off the altitude correction on geometries as the geometric
  // error correction takes effect, because that on the ideal sphere will be
  // over corrected.
  // See: https://github.com/takram-design-engineering/three-geospatial/pull/23#issuecomment-2542914656
  #ifdef CORRECT_GEOMETRIC_ERROR
  vGeometryAltitudeCorrection *= 1.0 - geometricErrorCorrectionAmount;
  #endif // CORRECT_GEOMETRIC_ERROR

  vec3 radii = ellipsoidRadii * METER_TO_LENGTH_UNIT;
  vEllipsoidRadiiSquared = radii * radii;
}
`,qa=`vec3 getLunarRadiance(const float moonAngularRadius) {
  // Not a physical number but the order of 10^-6 relative to the sun may fit.
  vec3 radiance =
    ATMOSPHERE.solar_irradiance *
    0.000002 /
    (PI * moonAngularRadius * moonAngularRadius) *
    SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
  return radiance;
}

float intersectSphere(const vec3 ray, const vec3 point, const float radius) {
  vec3 P = -point;
  float PoR = dot(P, ray);
  float D = dot(P, P) - radius * radius;
  return -PoR - sqrt(PoR * PoR - D);
}

float orenNayarDiffuse(const vec3 L, const vec3 V, const vec3 N) {
  float NoL = dot(N, L);
  float NoV = dot(N, V);
  float s = dot(L, V) - NoL * NoV;
  float t = mix(1.0, max(NoL, NoV), step(0.0, s));
  return max(0.0, NoL) * (0.62406015 + 0.41284404 * s / t);
}

vec3 getSkyRadiance(
  const vec3 cameraPosition,
  const vec3 rayDirection,
  const float shadowLength,
  const vec3 sunDirection,
  const vec3 moonDirection,
  const float moonAngularRadius,
  const float lunarRadianceScale,
  const float fragmentAngle
) {
  vec3 transmittance;
  vec3 radiance = GetSkyRadiance(
    cameraPosition,
    rayDirection,
    shadowLength,
    sunDirection,
    transmittance
  );

  // Rendering celestial objects without perspective doesn't make sense.
  #ifdef PERSPECTIVE_CAMERA

  #ifdef SUN
  float viewDotSun = dot(rayDirection, sunDirection);
  if (viewDotSun > cosSunAngularRadius) {
    float angle = acos(clamp(viewDotSun, -1.0, 1.0));
    float antialias = smoothstep(
      ATMOSPHERE.sun_angular_radius,
      ATMOSPHERE.sun_angular_radius - fragmentAngle,
      angle
    );
    radiance += transmittance * GetSolarRadiance() * antialias;
  }
  #endif // SUN

  #ifdef MOON
  float intersection = intersectSphere(rayDirection, moonDirection, moonAngularRadius);
  if (intersection > 0.0) {
    vec3 normal = normalize(moonDirection - rayDirection * intersection);
    float diffuse = orenNayarDiffuse(-sunDirection, rayDirection, normal);
    float viewDotMoon = dot(rayDirection, moonDirection);
    float angle = acos(clamp(viewDotMoon, -1.0, 1.0));
    float antialias = smoothstep(moonAngularRadius, moonAngularRadius - fragmentAngle, angle);
    radiance +=
      transmittance *
      getLunarRadiance(moonAngularRadius) *
      lunarRadianceScale *
      diffuse *
      antialias;
  }
  #endif // MOON

  #endif // PERSPECTIVE_CAMERA

  return radiance;
}
`,Ja=Object.defineProperty,Ya=(e,t,n,r)=>{for(var i=void 0,a=e.length-1,o;a>=0;a--)(o=e[a])&&(i=o(t,n,i)||i);return i&&Ja(t,n,i),i},Xa=new q,Za=new q,Qa=new St,$a={blendFunction:Ie.NORMAL,octEncodedNormal:!1,reconstructNormal:!1,ellipsoid:vt.WGS84,correctAltitude:!0,correctGeometricError:!0,sunLight:!1,skyLight:!1,transmittance:!0,inscatter:!0,albedoScale:1,sky:!1,sun:!0,moon:!0,moonAngularRadius:.0045,lunarRadianceScale:1,ground:!0},eo=class extends Pe{constructor(e=new re,t,n=Wa.DEFAULT){let{blendFunction:r,normalBuffer:i=null,octEncodedNormal:a,reconstructNormal:o,irradianceTexture:s=null,scatteringTexture:c=null,transmittanceTexture:l=null,singleMieScatteringTexture:u=null,higherOrderScatteringTexture:d=null,ellipsoid:f,correctAltitude:p,correctGeometricError:m,sunDirection:h,sunLight:g,skyLight:_,transmittance:v,inscatter:y,albedoScale:b,sky:S,sun:C,moon:w,moonDirection:T,moonAngularRadius:E,lunarRadianceScale:D,ground:ee}={...$a,...t};super(`AerialPerspectiveEffect`,ga(la(Ga,{core:{depth:Ea,packing:ka,math:Oa,transform:ja,raySphereIntersection:Aa,cascadedShadowMaps:Ta,interleavedGradientNoise:Da,vogelDisk:Ma},bruneton:{common:Ia,definitions:La,runtime:Ra},sky:qa})),{blendFunction:r,vertexShader:Ka,attributes:Ae.DEPTH,uniforms:new Map(Object.entries({normalBuffer:new K(i),projectionMatrix:new K(new x),viewMatrix:new K(new x),inverseProjectionMatrix:new K(new x),inverseViewMatrix:new K(new x),cameraPosition:new K(new q),bottomRadius:new K(n.bottomRadius),ellipsoidRadii:new K(new q),worldToECEFMatrix:new K(new x),altitudeCorrection:new K(new q),geometricErrorCorrectionAmount:new K(0),sunDirection:new K(h?.clone()??new q),cosSunAngularRadius:new K(n.sunAngularRadius),albedoScale:new K(b),moonDirection:new K(T?.clone()??new q),moonAngularRadius:new K(E),lunarRadianceScale:new K(D),overlayBuffer:new K(null),shadowBuffer:new K(null),shadowMapSize:new K(new R),shadowIntervals:new K([]),shadowMatrices:new K([]),inverseShadowMatrices:new K([]),shadowFar:new K(0),shadowTopHeight:new K(0),shadowRadius:new K(3),stbnTexture:new K(null),frame:new K(0),shadowLengthBuffer:new K(null),lightingMaskBuffer:new K(null),ATMOSPHERE:n.toUniform(),SUN_SPECTRAL_RADIANCE_TO_LUMINANCE:new K(n.sunRadianceToRelativeLuminance),SKY_SPECTRAL_RADIANCE_TO_LUMINANCE:new K(n.skyRadianceToRelativeLuminance),irradiance_texture:new K(s),scattering_texture:new K(c),transmittance_texture:new K(l),single_mie_scattering_texture:new K(null),higher_order_scattering_texture:new K(null)})),defines:new Map([[`TRANSMITTANCE_TEXTURE_WIDTH`,256 .toFixed(0)],[`TRANSMITTANCE_TEXTURE_HEIGHT`,64 .toFixed(0)],[`SCATTERING_TEXTURE_R_SIZE`,32 .toFixed(0)],[`SCATTERING_TEXTURE_MU_SIZE`,128 .toFixed(0)],[`SCATTERING_TEXTURE_MU_S_SIZE`,32 .toFixed(0)],[`SCATTERING_TEXTURE_NU_SIZE`,8 .toFixed(0)],[`IRRADIANCE_TEXTURE_WIDTH`,64 .toFixed(0)],[`IRRADIANCE_TEXTURE_HEIGHT`,16 .toFixed(0)],[`METER_TO_LENGTH_UNIT`,Na.toFixed(7)]])}),this.camera=e,this.atmosphere=n,this.overlay=null,this.shadow=null,this.shadowLength=null,this.lightingMask=null,this.hasNormals=!1,this.combinedScatteringTextures=!1,this.hasHigherOrderScatteringTexture=!1,this.shadowSampleCount=8,this.octEncodedNormal=a,this.reconstructNormal=o,this.singleMieScatteringTexture=u,this.higherOrderScatteringTexture=d,this.ellipsoid=f,this.correctAltitude=p,this.correctGeometricError=m,this.sunLight=g,this.skyLight=_,this.transmittance=v,this.inscatter=y,this.sky=S,this.sun=C,this.moon=w,this.ground=ee}get mainCamera(){return this.camera}set mainCamera(e){this.camera=e}copyCameraSettings(e){let{projectionMatrix:t,matrixWorldInverse:n,projectionMatrixInverse:r,matrixWorld:i}=e,a=this.uniforms;a.get(`projectionMatrix`).value.copy(t),a.get(`viewMatrix`).value.copy(n),a.get(`inverseProjectionMatrix`).value.copy(r),a.get(`inverseViewMatrix`).value.copy(i);let o=e.getWorldPosition(a.get(`cameraPosition`).value),s=a.get(`worldToECEFMatrix`).value,c=Xa.copy(o).applyMatrix4(s);try{let e=Qa.setFromECEF(c).height,n=Za.set(0,this.ellipsoid.maximumRadius,-Math.max(0,e)).applyMatrix4(t);a.get(`geometricErrorCorrectionAmount`).value=ta(ea(n.y,41.5,13.8,0,1))}catch{return}let l=a.get(`altitudeCorrection`);this.correctAltitude?Fa(c,this.atmosphere.bottomRadius,this.ellipsoid,l.value):l.value.setScalar(0)}updateOverlay(){let e=!1,{uniforms:t,defines:n,overlay:r}=this,i=n.has(`HAS_OVERLAY`),a=r!=null;return a!==i&&(a?n.set(`HAS_OVERLAY`,`1`):(n.delete(`HAS_OVERLAY`),t.get(`overlayBuffer`).value=null),e=!0),a&&(t.get(`overlayBuffer`).value=r.map),e}updateShadow(){let e=!1,{uniforms:t,defines:n,shadow:r}=this,i=n.has(`HAS_SHADOW`),a=r!=null;return a!==i&&(a?n.set(`HAS_SHADOW`,`1`):(n.delete(`HAS_SHADOW`),t.get(`shadowBuffer`).value=null),e=!0),a&&(n.get(`SHADOW_CASCADE_COUNT`)!==`${r.cascadeCount}`&&(n.set(`SHADOW_CASCADE_COUNT`,r.cascadeCount.toFixed(0)),e=!0),t.get(`shadowBuffer`).value=r.map,t.get(`shadowMapSize`).value=r.mapSize,t.get(`shadowIntervals`).value=r.intervals,t.get(`shadowMatrices`).value=r.matrices,t.get(`inverseShadowMatrices`).value=r.inverseMatrices,t.get(`shadowFar`).value=r.far,t.get(`shadowTopHeight`).value=r.topHeight),e}updateShadowLength(){let e=!1,{uniforms:t,defines:n,shadowLength:r}=this,i=n.has(`HAS_SHADOW_LENGTH`),a=r!=null;return a!==i&&(a?n.set(`HAS_SHADOW_LENGTH`,`1`):(n.delete(`HAS_SHADOW_LENGTH`),t.get(`shadowLengthBuffer`).value=null),e=!0),a&&(t.get(`shadowLengthBuffer`).value=r.map),e}updateLightingMask(){let e=!1,{uniforms:t,defines:n,lightingMask:r}=this,i=n.has(`HAS_LIGHTING_MASK`),a=r!=null;if(a!==i&&(a?n.set(`HAS_LIGHTING_MASK`,`1`):(n.delete(`HAS_LIGHTING_MASK`),t.get(`lightingMaskBuffer`).value=null),e=!0),a){t.get(`lightingMaskBuffer`).value=r.map;let i=n.get(`LIGHTING_MASK_CHANNEL`),a=r.channel;a!==i&&(/^[rgba]$/.test(a)?(n.set(`LIGHTING_MASK_CHANNEL`,a),e=!0):console.error(`Expression validation failed: ${a}`))}return e}update(e,t,n){this.copyCameraSettings(this.camera);let r=!1;r||=this.updateOverlay(),r||=this.updateShadow(),r||=this.updateShadowLength(),r||=this.updateLightingMask(),r&&this.setChanged(),++this.uniforms.get(`frame`).value}get normalBuffer(){return this.uniforms.get(`normalBuffer`).value}set normalBuffer(e){this.uniforms.get(`normalBuffer`).value=e,this.hasNormals=e!=null}get irradianceTexture(){return this.uniforms.get(`irradiance_texture`).value}set irradianceTexture(e){this.uniforms.get(`irradiance_texture`).value=e}get scatteringTexture(){return this.uniforms.get(`scattering_texture`).value}set scatteringTexture(e){this.uniforms.get(`scattering_texture`).value=e}get transmittanceTexture(){return this.uniforms.get(`transmittance_texture`).value}set transmittanceTexture(e){this.uniforms.get(`transmittance_texture`).value=e}get singleMieScatteringTexture(){return this.uniforms.get(`single_mie_scattering_texture`).value}set singleMieScatteringTexture(e){this.uniforms.get(`single_mie_scattering_texture`).value=e,this.combinedScatteringTextures=e==null}get higherOrderScatteringTexture(){return this.uniforms.get(`higher_order_scattering_texture`).value}set higherOrderScatteringTexture(e){this.uniforms.get(`higher_order_scattering_texture`).value=e,this.hasHigherOrderScatteringTexture=e!=null}get ellipsoid(){return this._ellipsoid}set ellipsoid(e){this._ellipsoid=e,this.uniforms.get(`ellipsoidRadii`).value.copy(e.radii)}get worldToECEFMatrix(){return this.uniforms.get(`worldToECEFMatrix`).value}get sunDirection(){return this.uniforms.get(`sunDirection`).value}get sunAngularRadius(){return this.uniforms.get(`ATMOSPHERE`).value.sun_angular_radius}set sunAngularRadius(e){this.uniforms.get(`ATMOSPHERE`).value.sun_angular_radius=e,this.uniforms.get(`cosSunAngularRadius`).value=Math.cos(e)}get albedoScale(){return this.uniforms.get(`albedoScale`).value}set albedoScale(e){this.uniforms.get(`albedoScale`).value=e}get moonDirection(){return this.uniforms.get(`moonDirection`).value}get moonAngularRadius(){return this.uniforms.get(`moonAngularRadius`).value}set moonAngularRadius(e){this.uniforms.get(`moonAngularRadius`).value=e}get lunarRadianceScale(){return this.uniforms.get(`lunarRadianceScale`).value}set lunarRadianceScale(e){this.uniforms.get(`lunarRadianceScale`).value=e}get stbnTexture(){return this.uniforms.get(`stbnTexture`).value}set stbnTexture(e){this.uniforms.get(`stbnTexture`).value=e}get shadowRadius(){return this.uniforms.get(`shadowRadius`).value}set shadowRadius(e){this.uniforms.get(`shadowRadius`).value=e}};Ya([na(`OCT_ENCODED_NORMAL`)],eo.prototype,`octEncodedNormal`),Ya([na(`RECONSTRUCT_NORMAL`)],eo.prototype,`reconstructNormal`),Ya([na(`HAS_NORMALS`)],eo.prototype,`hasNormals`),Ya([na(`COMBINED_SCATTERING_TEXTURES`)],eo.prototype,`combinedScatteringTextures`),Ya([na(`HAS_HIGHER_ORDER_SCATTERING_TEXTURE`)],eo.prototype,`hasHigherOrderScatteringTexture`),Ya([na(`CORRECT_GEOMETRIC_ERROR`)],eo.prototype,`correctGeometricError`),Ya([na(`SUN_LIGHT`)],eo.prototype,`sunLight`),Ya([na(`SKY_LIGHT`)],eo.prototype,`skyLight`),Ya([na(`TRANSMITTANCE`)],eo.prototype,`transmittance`),Ya([na(`INSCATTER`)],eo.prototype,`inscatter`),Ya([na(`SKY`)],eo.prototype,`sky`),Ya([na(`SUN`)],eo.prototype,`sun`),Ya([na(`MOON`)],eo.prototype,`moon`),Ya([na(`GROUND`)],eo.prototype,`ground`),Ya([ia(`SHADOW_SAMPLE_COUNT`,{min:1,max:16})],eo.prototype,`shadowSampleCount`);var to=Object.defineProperty,no=(e,t,n,r)=>{for(var i=void 0,a=e.length-1,o;a>=0;a--)(o=e[a])&&(i=o(t,n,i)||i);return i&&to(t,n,i),i},ro=new q;function io(e,t){let n=``,r=``;for(let e=1;e<t;++e)n+=`layout(location = ${e}) out float renderTarget${e};
`,r+=`renderTarget${e} = 0.0;
`;return e.replace(`#include <mrt_layout>`,n).replace(`#include <mrt_output>`,r)}var ao={ellipsoid:vt.WGS84,correctAltitude:!0,renderTargetCount:1},oo=class extends ae{constructor(e,t=Wa.DEFAULT){let{irradianceTexture:n=null,scatteringTexture:r=null,transmittanceTexture:i=null,singleMieScatteringTexture:a=null,higherOrderScatteringTexture:o=null,ellipsoid:s,correctAltitude:c,sunDirection:l,sunAngularRadius:u,renderTargetCount:d,...f}={...ao,...e};super({toneMapped:!1,depthWrite:!1,depthTest:!1,...f,uniforms:{cameraPosition:new K(new q),worldToECEFMatrix:new K(new x),altitudeCorrection:new K(new q),sunDirection:new K(l?.clone()??new q),cosSunAngularRadius:new K(t.sunAngularRadius),ATMOSPHERE:t.toUniform(),SUN_SPECTRAL_RADIANCE_TO_LUMINANCE:new K(t.sunRadianceToRelativeLuminance),SKY_SPECTRAL_RADIANCE_TO_LUMINANCE:new K(t.skyRadianceToRelativeLuminance),irradiance_texture:new K(n),scattering_texture:new K(r),transmittance_texture:new K(i),single_mie_scattering_texture:new K(null),higher_order_scattering_texture:new K(null),...f.uniforms},defines:{PI:`${Math.PI}`,TRANSMITTANCE_TEXTURE_WIDTH:256 .toFixed(0),TRANSMITTANCE_TEXTURE_HEIGHT:64 .toFixed(0),SCATTERING_TEXTURE_R_SIZE:32 .toFixed(0),SCATTERING_TEXTURE_MU_SIZE:128 .toFixed(0),SCATTERING_TEXTURE_MU_S_SIZE:32 .toFixed(0),SCATTERING_TEXTURE_NU_SIZE:8 .toFixed(0),IRRADIANCE_TEXTURE_WIDTH:64 .toFixed(0),IRRADIANCE_TEXTURE_HEIGHT:16 .toFixed(0),METER_TO_LENGTH_UNIT:Na.toFixed(7),...f.defines}}),this.atmosphere=t,this.combinedScatteringTextures=!1,this.hasHigherOrderScatteringTexture=!1,this.singleMieScatteringTexture=a,this.higherOrderScatteringTexture=o,this.ellipsoid=s,this.correctAltitude=c,u!=null&&(this.sunAngularRadius=u),this.renderTargetCount=d}copyCameraSettings(e){let t=this.uniforms,n=e.getWorldPosition(t.cameraPosition.value),r=ro.copy(n).applyMatrix4(t.worldToECEFMatrix.value),i=t.altitudeCorrection.value;this.correctAltitude?Fa(r,this.atmosphere.bottomRadius,this.ellipsoid,i):i.setScalar(0)}onBeforeCompile(e,t){e.fragmentShader=io(e.fragmentShader,this.renderTargetCount)}onBeforeRender(e,t,n,r,i,a){this.copyCameraSettings(n)}get irradianceTexture(){return this.uniforms.irradiance_texture.value}set irradianceTexture(e){this.uniforms.irradiance_texture.value=e}get scatteringTexture(){return this.uniforms.scattering_texture.value}set scatteringTexture(e){this.uniforms.scattering_texture.value=e}get transmittanceTexture(){return this.uniforms.transmittance_texture.value}set transmittanceTexture(e){this.uniforms.transmittance_texture.value=e}get singleMieScatteringTexture(){return this.uniforms.single_mie_scattering_texture.value}set singleMieScatteringTexture(e){this.uniforms.single_mie_scattering_texture.value=e,this.combinedScatteringTextures=e==null}get higherOrderScatteringTexture(){return this.uniforms.higher_order_scattering_texture.value}set higherOrderScatteringTexture(e){this.uniforms.higher_order_scattering_texture.value=e,this.hasHigherOrderScatteringTexture=e!=null}get worldToECEFMatrix(){return this.uniforms.worldToECEFMatrix.value}get sunDirection(){return this.uniforms.sunDirection.value}get sunAngularRadius(){return this.uniforms.ATMOSPHERE.value.sun_angular_radius}set sunAngularRadius(e){this.uniforms.ATMOSPHERE.value.sun_angular_radius=e,this.uniforms.cosSunAngularRadius.value=Math.cos(e)}get renderTargetCount(){return this._renderTargetCount}set renderTargetCount(e){e!==this.renderTargetCount&&(this._renderTargetCount=e,this.needsUpdate=!0)}};no([na(`COMBINED_SCATTERING_TEXTURES`)],oo.prototype,`combinedScatteringTextures`),no([na(`HAS_HIGHER_ORDER_SCATTERING_TEXTURE`)],oo.prototype,`hasHigherOrderScatteringTexture`);var so;(function(e){e.Sun=`Sun`,e.Moon=`Moon`,e.Mercury=`Mercury`,e.Venus=`Venus`,e.Earth=`Earth`,e.Mars=`Mars`,e.Jupiter=`Jupiter`,e.Saturn=`Saturn`,e.Uranus=`Uranus`,e.Neptune=`Neptune`,e.Pluto=`Pluto`,e.SSB=`SSB`,e.EMB=`EMB`,e.Star1=`Star1`,e.Star2=`Star2`,e.Star3=`Star3`,e.Star4=`Star4`,e.Star5=`Star5`,e.Star6=`Star6`,e.Star7=`Star7`,e.Star8=`Star8`})(so||={}),so.Star1,so.Star2,so.Star3,so.Star4,so.Star5,so.Star6,so.Star7,so.Star8;var co;(function(e){e[e.From2000=0]=`From2000`,e[e.Into2000=1]=`Into2000`})(co||={});var lo;(function(e){e[e.Pericenter=0]=`Pericenter`,e[e.Apocenter=1]=`Apocenter`})(lo||={});var uo;(function(e){e.Penumbral=`penumbral`,e.Partial=`partial`,e.Annular=`annular`,e.Total=`total`})(uo||={});var fo;(function(e){e[e.Invalid=0]=`Invalid`,e[e.Ascending=1]=`Ascending`,e[e.Descending=-1]=`Descending`})(fo||={});function po(e){return Math.sqrt(Math.max(e,0))}function mo(e){return Math.max(e,0)}function ho(e,t,n){let{bottomRadius:r}=e;return n<0&&t**2*(n**2-1)+r**2>=0}function go(e,t,n){let{topRadius:r}=e,i=t**2*(n**2-1)+r**2;return mo(-t*n+po(i))}function _o(e,t){return .5/t+e*(1-1/t)}var vo=new q,yo=new q,bo=new q,xo=new WeakMap;function So(e){e.image;let t=Ji(e.image.data)?e.image.data:Ji(e.userData.imageData)?e.userData.imageData:void 0;if(e.type===1016&&t instanceof Uint16Array){let e=xo.get(t.buffer);e==null?(t=new Gi(t.buffer),xo.set(t.buffer,t)):t=e}return t}function Co(e,t,n){let r=t*4;return n.set(e[r],e[r+1],e[r+2])}function wo(e,t,n){let r=So(e);if(r==null)return n.setScalar(0);e.image;let{width:i,height:a}=e.image,o=Qi(t.x,0,1)*(i-1),s=Qi(t.y,0,1)*(a-1),c=Math.floor(o),l=Math.floor(s),u=o-c,d=s-l,f=u,p=d,m=c%i,h=(m+1)%i,g=l%a,_=(g+1)%a,v=Co(r,g*i+m,vo),y=Co(r,g*i+h,yo),b=v.lerp(y,f),x=Co(r,_*i+m,yo),S=Co(r,_*i+h,bo),C=x.lerp(S,f);return n.copy(b.lerp(C,p))}function To(e,t,n,r){let{topRadius:i,bottomRadius:a}=e,o=Math.sqrt(i**2-a**2),s=po(t**2-a**2),c=go(e,t,n),l=i-t,u=s+o,d=(c-l)/(u-l),f=s/o;return r.set(_o(d,256),_o(f,64))}var Eo=new q,Do=new q,Oo=new R;function ko(e,t,n,r=new B,{ellipsoid:i=vt.WGS84,correctAltitude:a=!0}={},o=Wa.DEFAULT){let s=Eo.copy(t);if(a){let e=i.projectOnSurface(t,Do);e!=null&&s.sub(i.getOsculatingSphereCenter(e,o.bottomRadius,Do))}let c=Do,l=s.length(),u=s.dot(n),{topRadius:d}=o,f=-u-Math.sqrt(u**2-l**2+d**2);if(f>0&&(l=d,u+=f),l>d)c.set(1,1,1);else{let t=u/l;ho(o,l,t)?c.setScalar(0):wo(e,To(o,l,t,Oo),c)}let p=c.multiply(o.solarIrradiance).multiply(o.sunRadianceToRelativeLuminance);return r.setFromVector3(p)}function Ao(e){var t=[];if(e.length===0)return``;if(typeof e[0]!=`string`)throw TypeError(`Url must be a string. Received `+e[0]);e[0].match(/^[^/:]+:\/*$/)&&e.length>1&&(e[0]=e.shift()+e[0]),e[0]=e[0].match(/^file:\/\/\//)?e[0].replace(/^([^/:]+):\/*/,`$1:///`):e[0].replace(/^([^/:]+):\/*/,`$1://`);for(var n=0;n<e.length;n++){var r=e[n];if(typeof r!=`string`)throw TypeError(`Url must be a string. Received `+r);r!==``&&(n>0&&(r=r.replace(/^[\/]+/,``)),r=n<e.length-1?r.replace(/[\/]+$/,``):r.replace(/[\/]+$/,`/`),t.push(r))}var i=t.join(`/`);i=i.replace(/\/(\?|&|#[^!])/g,`$1`);var a=i.split(`?`);return i=a.shift()+(a.length>0?`?`:``)+a.join(`&`),i}function jo(){return Ao(typeof arguments[0]==`object`?arguments[0]:[].slice.call(arguments))}var Mo={width:256,height:64},No={width:256,height:128,depth:32},Po={width:64,height:16},Fo=class extends P{constructor({format:e=`exr`,type:t=o,combinedScattering:n=!0,higherOrderScattering:r=!0}={},i){super(i),this.format=e,this.type=t,this.combinedScattering=n,this.higherOrderScattering=r}setType(e){return this.type=rn(e)?he:o,this}load(e,t,n,r){let i={},o=({key:a,loader:o,path:s})=>(o.setRequestHeader(this.requestHeader),o.setPath(this.path),o.setWithCredentials(this.withCredentials),o.load(jo(e,s),e=>{e.type=this.type,this.type===1015&&(e.image,e.image.data!=null&&(e.image.data=new Float32Array(new Gi(e.image.data?.buffer)))),e.minFilter=z,e.magFilter=z,i[`${a}Texture`]=e,i.irradianceTexture==null||i.scatteringTexture==null||i.transmittanceTexture==null||!this.combinedScattering&&i.singleMieScatteringTexture==null||this.higherOrderScattering&&i.higherOrderScatteringTexture==null||t?.(i)},n,r));return this.format===`exr`?{transmittanceTexture:o({key:`transmittance`,loader:new oa(Mo,this.manager),path:`transmittance.exr`}),scatteringTexture:o({key:`scattering`,loader:new aa(No,this.manager),path:`scattering.exr`}),irradianceTexture:o({key:`irradiance`,loader:new oa(Po,this.manager),path:`irradiance.exr`}),singleMieScatteringTexture:this.combinedScattering?void 0:o({key:`singleMieScattering`,loader:new aa(No,this.manager),path:`single_mie_scattering.exr`}),higherOrderScatteringTexture:this.higherOrderScattering?o({key:`higherOrderScattering`,loader:new aa(No,this.manager),path:`higher_order_scattering.exr`}):void 0}:{transmittanceTexture:o({key:`transmittance`,loader:new Zi(a,pa,Mo,this.manager),path:`transmittance.bin`}),scatteringTexture:o({key:`scattering`,loader:new Zi(S,pa,No,this.manager),path:`scattering.bin`}),irradianceTexture:o({key:`irradiance`,loader:new Zi(a,pa,Po,this.manager),path:`irradiance.bin`}),singleMieScatteringTexture:this.combinedScattering?void 0:o({key:`singleMieScattering`,loader:new Zi(S,pa,No,this.manager),path:`single_mie_scattering.bin`}),higherOrderScatteringTexture:this.higherOrderScattering?o({key:`higherOrderScattering`,loader:new Zi(S,pa,No,this.manager),path:`higher_order_scattering.bin`}):void 0}}};function Io({topRadius:e,bottomRadius:t},n,r,i){let a=(n-t)/(e-t),o=r*.5+.5;return i.set(_o(o,64),_o(a,16))}var Lo=1/Math.sqrt(Math.PI),Ro=Math.sqrt(3)/(2*Math.sqrt(Math.PI)),zo=new q,Bo=new q,Vo=new R,Ho=new pe,Uo={ellipsoid:vt.WGS84,correctAltitude:!0},Wo=class extends ue{constructor(e,t=Wa.DEFAULT){super(),this.atmosphere=t,this.worldToECEFMatrix=new x;let{irradianceTexture:n=null,ellipsoid:r,correctAltitude:i,sunDirection:a}={...Uo,...e};this.irradianceTexture=n,this.ellipsoid=r,this.correctAltitude=i,this.sunDirection=a?.clone()??new q}update(){if(this.irradianceTexture==null)return;let e=this.worldToECEFMatrix,t=Ho.setFromMatrix4(e).transpose(),n=this.getWorldPosition(zo).applyMatrix4(e);if(this.correctAltitude){let e=this.ellipsoid.projectOnSurface(n,Bo);e!=null&&n.add(Fa(e,this.atmosphere.bottomRadius,this.ellipsoid,Bo))}let r=n.length(),i=n.dot(this.sunDirection)/r,a=Io(this.atmosphere,r,i,Vo),o=wo(this.irradianceTexture,a,Bo);o.multiply(this.atmosphere.skyRadianceToRelativeLuminance);let s=this.ellipsoid.getSurfaceNormal(n).applyMatrix3(t),c=this.sh.coefficients;c[0].copy(o).multiplyScalar(Lo),c[1].copy(o).multiplyScalar(Ro*s.y),c[2].copy(o).multiplyScalar(Ro*s.z),c[3].copy(o).multiplyScalar(Ro*s.x)}},Go=`precision highp float;
precision highp sampler3D;

#define RECIPROCAL_PI 0.3183098861837907

#include "core/raySphereIntersection"

#include "bruneton/definitions"

uniform AtmosphereParameters ATMOSPHERE;
uniform vec3 SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
uniform vec3 SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;

uniform sampler2D transmittance_texture;
uniform sampler3D scattering_texture;
uniform sampler2D irradiance_texture;
uniform sampler3D single_mie_scattering_texture;
uniform sampler3D higher_order_scattering_texture;

#include "bruneton/common"
#include "bruneton/runtime"

uniform vec3 sunDirection;
uniform float cosSunAngularRadius;
uniform vec3 moonDirection;
uniform float moonAngularRadius;
uniform float lunarRadianceScale;
uniform vec3 groundAlbedo;

#include "sky"

#ifdef HAS_SHADOW_LENGTH
uniform sampler2D shadowLengthBuffer;
#endif // HAS_SHADOW_LENGTH

in vec2 vUv;
in vec3 vCameraPosition;
in vec3 vRayDirection;

layout(location = 0) out vec4 outputColor;

#include <mrt_layout>

void main() {
  float shadowLength = 0.0;
  #ifdef HAS_SHADOW_LENGTH
  shadowLength = texture(shadowLengthBuffer, vUv).r;
  #endif // HAS_SHADOW_LENGTH

  vec3 cameraPosition = vCameraPosition;
  vec3 rayDirection = normalize(vRayDirection);
  vec3 dRDdx = dFdx(rayDirection);
  vec3 dRDdy = dFdy(rayDirection);
  float fragmentAngle = length(dRDdx + dRDdy) / length(rayDirection);

  #ifdef GROUND_ALBEDO

  float r = length(cameraPosition);
  float mu = dot(cameraPosition, rayDirection) / r;
  bool intersectsGround = RayIntersectsGround(ATMOSPHERE, r, mu);
  if (intersectsGround) {
    float distanceToGround = raySphereFirstIntersection(
      cameraPosition,
      rayDirection,
      ATMOSPHERE.bottom_radius
    );
    vec3 groundPosition = rayDirection * distanceToGround + cameraPosition;
    vec3 surfaceNormal = normalize(groundPosition);
    vec3 skyIrradiance;
    vec3 sunIrradiance = GetSunAndSkyIrradiance(
      cameraPosition,
      surfaceNormal,
      sunDirection,
      skyIrradiance
    );
    vec3 transmittance;
    vec3 inscatter = GetSkyRadianceToPoint(
      cameraPosition,
      ATMOSPHERE.bottom_radius * surfaceNormal,
      shadowLength,
      sunDirection,
      transmittance
    );
    vec3 radiance = groundAlbedo * RECIPROCAL_PI * (sunIrradiance + skyIrradiance);
    outputColor.rgb = radiance * transmittance + inscatter;
  } else {
    outputColor.rgb = getSkyRadiance(
      cameraPosition,
      rayDirection,
      shadowLength,
      sunDirection,
      moonDirection,
      moonAngularRadius,
      lunarRadianceScale,
      fragmentAngle
    );
  }

  #else // GROUND_ALBEDO

  outputColor.rgb = getSkyRadiance(
    cameraPosition,
    rayDirection,
    shadowLength,
    sunDirection,
    moonDirection,
    moonAngularRadius,
    lunarRadianceScale,
    fragmentAngle
  );

  #endif // GROUND_ALBEDO

  outputColor.a = 1.0;

  #include <mrt_output>
}
`,Ko=`precision highp float;
precision highp sampler3D;

uniform mat4 inverseProjectionMatrix;
uniform mat4 inverseViewMatrix;
uniform vec3 cameraPosition;
uniform mat4 worldToECEFMatrix;
uniform vec3 altitudeCorrection;

layout(location = 0) in vec3 position;

out vec2 vUv;
out vec3 vCameraPosition;
out vec3 vRayDirection;

void getCameraRay(out vec3 origin, out vec3 direction) {
  bool isPerspective = inverseProjectionMatrix[2][3] != 0.0; // 4th entry in the 3rd column

  if (isPerspective) {
    // Calculate the camera ray for a perspective camera.
    vec4 viewPosition = inverseProjectionMatrix * vec4(position, 1.0);
    vec4 worldDirection = inverseViewMatrix * vec4(viewPosition.xyz, 0.0);
    origin = cameraPosition;
    direction = worldDirection.xyz;
  } else {
    // Unprojected points to calculate direction.
    vec4 nearPoint = inverseProjectionMatrix * vec4(position.xy, -1.0, 1.0);
    vec4 farPoint = inverseProjectionMatrix * vec4(position.xy, -0.9, 1.0);
    nearPoint /= nearPoint.w;
    farPoint /= farPoint.w;

    // Calculate world values
    vec4 worldDirection = inverseViewMatrix * vec4(farPoint.xyz - nearPoint.xyz, 0.0);
    vec4 worldOrigin = inverseViewMatrix * nearPoint;

    // Outputs
    direction = worldDirection.xyz;
    origin = worldOrigin.xyz;
  }
}

void main() {
  vUv = position.xy * 0.5 + 0.5;

  vec3 direction, origin;
  getCameraRay(origin, direction);

  vec3 cameraPositionECEF = (worldToECEFMatrix * vec4(origin, 1.0)).xyz;
  vCameraPosition = (cameraPositionECEF + altitudeCorrection) * METER_TO_LENGTH_UNIT;
  vRayDirection = (worldToECEFMatrix * vec4(direction, 0.0)).xyz;

  gl_Position = vec4(position.xy, 1.0, 1.0);
}
`,qo=Object.defineProperty,Jo=(e,t,n,r)=>{for(var i=void 0,a=e.length-1,o;a>=0;a--)(o=e[a])&&(i=o(t,n,i)||i);return i&&qo(t,n,i),i},Yo={...ao,sun:!0,moon:!0,moonAngularRadius:.0045,lunarRadianceScale:1,ground:!0,groundAlbedo:new B(0)},Xo=class extends oo{constructor(e){let{sun:t,moon:n,moonDirection:r,moonAngularRadius:i,lunarRadianceScale:a,ground:o,groundAlbedo:s,...c}={...Yo,...e};super({name:`SkyMaterial`,glslVersion:w,vertexShader:Ko,fragmentShader:la(Go,{core:{raySphereIntersection:Aa},bruneton:{common:Ia,definitions:La,runtime:Ra},sky:qa}),...c,uniforms:{inverseProjectionMatrix:new K(new x),inverseViewMatrix:new K(new x),moonDirection:new K(r?.clone()??new q),moonAngularRadius:new K(i),lunarRadianceScale:new K(a),groundAlbedo:new K(s.clone()),shadowLengthBuffer:new K(null),...c.uniforms},defines:{PERSPECTIVE_CAMERA:`1`},depthWrite:!1,depthTest:!0}),this.shadowLength=null,this.sun=t,this.moon=n,this.ground=o}onBeforeRender(e,t,n,r,i,a){super.onBeforeRender(e,t,n,r,i,a);let{uniforms:o,defines:s}=this;o.inverseProjectionMatrix.value.copy(n.projectionMatrixInverse),o.inverseViewMatrix.value.copy(n.matrixWorld);let c=s.PERSPECTIVE_CAMERA!=null,l=n.isPerspectiveCamera===!0;l!==c&&(l?s.PERSPECTIVE_CAMERA=`1`:delete s.PERSPECTIVE_CAMERA,this.needsUpdate=!0);let u=this.groundAlbedo,d=s.GROUND_ALBEDO!=null,f=u.r!==0||u.g!==0||u.b!==0;f!==d&&(f?this.defines.GROUND_ALBEDO=`1`:delete this.defines.GROUND_ALBEDO,this.needsUpdate=!0);let p=this.shadowLength,m=s.HAS_SHADOW_LENGTH!=null,h=p!=null;h!==m&&(h?s.HAS_SHADOW_LENGTH=`1`:(delete s.HAS_SHADOW_LENGTH,o.shadowLengthBuffer.value=null),this.needsUpdate=!0),h&&(o.shadowLengthBuffer.value=p.map)}get moonDirection(){return this.uniforms.moonDirection.value}get moonAngularRadius(){return this.uniforms.moonAngularRadius.value}set moonAngularRadius(e){this.uniforms.moonAngularRadius.value=e}get lunarRadianceScale(){return this.uniforms.lunarRadianceScale.value}set lunarRadianceScale(e){this.uniforms.lunarRadianceScale.value=e}get groundAlbedo(){return this.uniforms.groundAlbedo.value}};Jo([na(`SUN`)],Xo.prototype,`sun`),Jo([na(`MOON`)],Xo.prototype,`moon`),Jo([na(`GROUND`)],Xo.prototype,`ground`);var Zo=`precision highp float;
precision highp sampler3D;

#include "bruneton/definitions"

uniform AtmosphereParameters ATMOSPHERE;
uniform vec3 SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
uniform vec3 SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;

uniform sampler2D transmittance_texture;
uniform sampler3D scattering_texture;
uniform sampler2D irradiance_texture;
uniform sampler3D single_mie_scattering_texture;
uniform sampler3D higher_order_scattering_texture;

#include "bruneton/common"
#include "bruneton/runtime"

uniform vec3 sunDirection;

in vec3 vCameraPosition;
in vec3 vRayDirection;

layout(location = 0) out vec4 outputColor;

#include <mrt_layout>

in vec3 vColor;

void main() {
  #if !defined(PERSPECTIVE_CAMERA)
  outputColor = vec4(0.0);
  discard; // Rendering celestial objects without perspective doesn't make sense.
  #endif // !defined(PERSPECTIVE_CAMERA)

  #ifdef BACKGROUND
  vec3 rayDirection = normalize(vRayDirection);
  float r = length(vCameraPosition);
  float mu = dot(vCameraPosition, rayDirection) / r;

  if (RayIntersectsGround(ATMOSPHERE, r, mu)) {
    discard;
  }

  vec3 transmittance;
  vec3 radiance = GetSkyRadiance(
    vCameraPosition,
    normalize(vRayDirection),
    0.0, // Shadow length
    sunDirection,
    transmittance
  );
  radiance += transmittance * vColor;
  outputColor = vec4(radiance, 1.0);
  #else // BACKGROUND
  outputColor = vec4(vColor, 1.0);
  #endif // BACKGROUND

  #include <mrt_output>
}
`,Qo=`precision highp float;
precision highp sampler3D;

#define saturate(x) clamp(x, 0.0, 1.0)

uniform mat4 projectionMatrix;
uniform mat4 modelViewMatrix;
uniform mat4 viewMatrix;
uniform mat4 matrixWorld;
uniform vec3 cameraPosition;
uniform float cameraFar;
uniform mat4 worldToECEFMatrix;
uniform vec3 altitudeCorrection;
uniform float pointSize;
uniform vec2 magnitudeRange;
uniform float intensity;

layout(location = 0) in vec3 position;
layout(location = 1) in float magnitude;
layout(location = 2) in vec3 color;

out vec3 vCameraPosition;
out vec3 vRayDirection;
out vec3 vEllipsoidCenter;
out vec3 vColor;

void main() {
  // Magnitude is stored between 0 to 1 within the given range.
  float m = mix(magnitudeRange.x, magnitudeRange.y, magnitude);
  vec3 v = pow(vec3(10.0), -vec3(magnitudeRange, m) / 2.5);
  vColor = vec3(intensity * color);
  vColor *= saturate((v.z - v.y) / (v.x - v.y));

  #ifdef BACKGROUND
  vec3 worldDirection = normalize(matrixWorld * vec4(position, 1.0)).xyz;
  vec3 cameraPositionECEF = (worldToECEFMatrix * vec4(cameraPosition, 1.0)).xyz;
  vCameraPosition = (cameraPositionECEF + altitudeCorrection) * METER_TO_LENGTH_UNIT;
  vRayDirection = (worldToECEFMatrix * vec4(worldDirection, 0.0)).xyz;
  gl_Position =
    projectionMatrix * viewMatrix * vec4(cameraPosition + worldDirection * cameraFar, 1.0);
  #else // BACKGROUND
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  #endif // BACKGROUND

  gl_PointSize = pointSize;
}
`,$o=Object.defineProperty,es=(e,t,n,r)=>{for(var i=void 0,a=e.length-1,o;a>=0;a--)(o=e[a])&&(i=o(t,n,i)||i);return i&&$o(t,n,i),i},ts={...ao,pointSize:1,intensity:1,background:!0,ground:!0},ns=class extends oo{constructor(e){let{pointSize:t,intensity:n,background:r,ground:i,...a}={...ts,...e};super({name:`StarsMaterial`,glslVersion:w,vertexShader:Qo,fragmentShader:la(Zo,{bruneton:{common:Ia,definitions:La,runtime:Ra}}),...a,uniforms:{projectionMatrix:new K(new x),modelViewMatrix:new K(new x),viewMatrix:new K(new x),matrixWorld:new K(new x),cameraFar:new K(0),pointSize:new K(0),magnitudeRange:new K(new R(-2,8)),intensity:new K(n),...a.uniforms},defines:{PERSPECTIVE_CAMERA:`1`},depthWrite:!0,depthTest:!0}),this.pointSize=t,this.background=r,this.ground=i}onBeforeRender(e,t,n,r,i,a){super.onBeforeRender(e,t,n,r,i,a);let o=this.uniforms;o.projectionMatrix.value.copy(n.projectionMatrix),o.modelViewMatrix.value.copy(n.modelViewMatrix),o.viewMatrix.value.copy(n.matrixWorldInverse),o.matrixWorld.value.copy(i.matrixWorld),o.cameraFar.value=n.far,o.pointSize.value=this.pointSize*e.getPixelRatio();let s=n.isPerspectiveCamera===!0;this.defines.PERSPECTIVE_CAMERA!=null!==s&&(s?this.defines.PERSPECTIVE_CAMERA=`1`:delete this.defines.PERSPECTIVE_CAMERA,this.needsUpdate=!0)}get magnitudeRange(){return this.uniforms.magnitudeRange.value}get intensity(){return this.uniforms.intensity.value}set intensity(e){this.uniforms.intensity.value=e}};es([na(`BACKGROUND`)],ns.prototype,`background`),es([na(`GROUND`)],ns.prototype,`ground`);var rs=new q,is=new pe,as={ellipsoid:vt.WGS84,correctAltitude:!0,distance:1},os=class extends m{constructor(e,t=Wa.DEFAULT){super(),this.atmosphere=t,this.worldToECEFMatrix=new x;let{irradianceTexture:n=null,ellipsoid:r,correctAltitude:i,sunDirection:a,distance:o}={...as,...e};this.transmittanceTexture=n,this.ellipsoid=r,this.correctAltitude=i,this.sunDirection=a?.clone()??new q,this.distance=o}update(){let e=this.worldToECEFMatrix,t=is.setFromMatrix4(e).transpose();if(this.position.copy(this.sunDirection).applyMatrix3(t).normalize().multiplyScalar(this.distance).add(this.target.position),this.transmittanceTexture==null)return;let n=this.target.getWorldPosition(rs).applyMatrix4(e);ko(this.transmittanceTexture,n,this.sunDirection,this.color,{ellipsoid:this.ellipsoid,correctAltitude:this.correctAltitude},this.atmosphere)}};function ss(e){return e&&e.__esModule?e.default:e}var cs=new class extends fe{boundingSphere=new u;constructor(){super(),this.setAttribute(`position`,new W(new Float32Array([-1,-1,3,-1,-1,3]),2)),this.setAttribute(`uv`,new W(new Float32Array([0,0,2,0,0,2]),2))}computeBoundingSphere(){}},ls=new l,us=class{constructor(e){this._mesh=new i(cs,e),this._mesh.frustumCulled=!1}render(e){e.render(this._mesh,ls)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}dispose(){this._mesh.material.dispose(),this._mesh.geometry.dispose()}},ds=6,fs=4,ps={uniforms:{sceneDepth:{value:null},levels:{value:[]},baseSize:{value:new R}},depthWrite:!1,depthTest:!1,vertexShader:`
    void main() {
        gl_Position = vec4(position, 1.0);
    }`,fragmentShader:`
    #define DEPTH_MIP_LEVELS ${ds}
    uniform highp sampler2D sceneDepth;
    uniform vec4 levels[DEPTH_MIP_LEVELS];
    uniform vec2 baseSize;
    void main() {
        ivec2 atlasTexel = ivec2(gl_FragCoord.xy);
        float depth = 0.0;
        for (int level = DEPTH_MIP_LEVELS - 1; level >= 0; level--) {
            ivec2 texel = atlasTexel - ivec2(levels[level].xy);
            if (any(lessThan(texel, ivec2(0))) || any(greaterThanEqual(texel, ivec2(levels[level].zw)))) {
                continue;
            }
            // Level k + 1 texel (x, y) keeps level k texel (2x + (y & 1 ^ 1), 2y + (x & 1 ^ 1)).
            for (int below = level - 1; below >= -1; below--) {
                ivec2 belowSize = below < 0 ? ivec2(baseSize) : ivec2(levels[max(below, 0)].zw);
                texel = min(2 * texel + ivec2((texel.y & 1) ^ 1, (texel.x & 1) ^ 1), belowSize - 1);
            }
            depth = texelFetch(sceneDepth, texel, 0).x;
            break;
        }
        gl_FragColor = vec4(depth, 0.0, 0.0, 1.0);
    }`},ms=class{constructor(){this.levels=Array.from({length:ds},()=>new G),this.baseSize=new R,this.target=null,this.quad=new us(new T(ps))}resize(e,t){if(e=Math.max(1,Math.floor(e)),t=Math.max(1,Math.floor(t)),this.target&&this.baseSize.x===e&&this.baseSize.y===t)return;this.baseSize.set(e,t);let r=e,i=t,a=0;for(let e=0;e<ds;e++)r=Math.max(1,r>>1),i=Math.max(1,i>>1),e===0?this.levels[e].set(0,0,r,i):(this.levels[e].set(a,this.levels[0].w,r,i),a+=r);let o=Math.max(this.levels[0].z,a),s=this.levels[0].w+this.levels[1].w;this.target?.dispose(),this.target=new N(o,s,{type:he,format:p,minFilter:n,magFilter:n,depthBuffer:!1,generateMipmaps:!1})}update(e,t,n,r){this.resize(n,r);let i=this.quad.material.uniforms;i.sceneDepth.value=t,i.levels.value=this.levels,i.baseSize.value=this.baseSize,e.setRenderTarget(this.target),this.quad.render(e)}dispose(){this.target?.dispose(),this.target=null,this.quad.dispose()}},hs={uniforms:{sceneDiffuse:{value:null},sceneDepth:{value:null},sceneNormal:{value:null},projMat:{value:new x},viewMat:{value:new x},projViewMat:{value:new x},projectionMatrixInv:{value:new x},viewMatrixInv:{value:new x},cameraPos:{value:new q},resolution:{value:new R},biasAdjustment:{value:new R},time:{value:0},samples:{value:[]},bluenoise:{value:null},distanceFalloff:{value:1},radius:{value:5},near:{value:.1},far:{value:1e3},ortho:{value:!1},screenSpaceRadius:{value:!1},frame:{value:0},depthMipAtlas:{value:null},depthMipLevels:{value:[]}},depthWrite:!1,depthTest:!1,vertexShader:`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 1);
}`,fragmentShader:`
    #define SAMPLES 16
    #define FSAMPLES 16.0
uniform sampler2D sceneDiffuse;
uniform highp sampler2D sceneNormal;
uniform highp sampler2D sceneDepth;
uniform mat4 projectionMatrixInv;
uniform mat4 viewMatrixInv;
uniform mat4 projMat;
uniform mat4 viewMat;
uniform mat4 projViewMat;
uniform vec3 cameraPos;
uniform vec2 resolution;
uniform vec2 biasAdjustment;
uniform float time;
uniform vec3[SAMPLES] samples;
uniform float radius;
uniform float distanceFalloff;
uniform float near;
uniform float far;
uniform float frame;
uniform bool ortho;
uniform bool screenSpaceRadius;
uniform sampler2D bluenoise;
#ifdef DEPTH_MIP
uniform highp sampler2D depthMipAtlas;
uniform vec4 depthMipLevels[${ds}];
#endif
    varying vec2 vUv;
    highp float linearize_depth(highp float d, highp float zNear,highp float zFar)
    {
        return (zFar * zNear) / (zFar - d * (zFar - zNear));
    }
    highp float linearize_depth_ortho(highp float d, highp float nearZ, highp float farZ) {
      return nearZ + (farZ - nearZ) * d;
    }
    highp float linearize_depth_log(highp float d, highp float nearZ,highp float farZ) {
      float depth = pow(2.0, d * log2(farZ + 1.0)) - 1.0;
      float a = farZ / (farZ - nearZ);
      float b = farZ * nearZ / (nearZ - farZ);
      float linDepth = a + b / depth;
      /*return ortho ? linearize_depth_ortho(
        linDepth,
        nearZ,
        farZ
      ) :linearize_depth(linDepth, nearZ, farZ);*/
       #ifdef ORTHO

       return linearize_depth_ortho(d, nearZ, farZ);

        #else
        return linearize_depth(linDepth, nearZ, farZ);
        #endif
    }

    vec3 getWorldPosLog(vec3 posS) {
      vec2 uv = posS.xy;
      float z = posS.z;
      float nearZ =near;
      float farZ = far;
      float depth = pow(2.0, z * log2(farZ + 1.0)) - 1.0;
      float a = farZ / (farZ - nearZ);
      float b = farZ * nearZ / (nearZ - farZ);
      float linDepth = a + b / depth;
      vec4 clipVec = vec4(uv, linDepth, 1.0) * 2.0 - 1.0;
      vec4 wpos = projectionMatrixInv * clipVec;
      return wpos.xyz / wpos.w;
    }
    float depthToClipZ(float depth) {
      #ifdef REVERSEDEPTH
        return depth;
      #else
        return depth * 2.0 - 1.0;
      #endif
    }
    bool isBackgroundDepth(float depth) {
      #ifdef REVERSEDEPTH
        return depth == 0.0;
      #else
        return depth == 1.0;
      #endif
    }
    vec3 getWorldPos(float depth, vec2 coord) {
      #ifdef LOGDEPTH
        #ifndef ORTHO
          return getWorldPosLog(vec3(coord, depth));
        #endif
      #endif
      #ifdef ORTHO
        float z = depthToClipZ(depth);
        vec4 clipSpacePosition = vec4(coord * 2. - 1., z, 1.);
        vec4 viewSpacePosition = projectionMatrixInv * clipSpacePosition;
        viewSpacePosition.xyz /= viewSpacePosition.w;
        return viewSpacePosition.xyz;
      #else
        vec2 ndc = coord * 2. - 1.;
        float ndcZ = depthToClipZ(depth);
        mat4 Q = projectionMatrixInv;
        vec3 view = vec3(Q[0][0] * ndc.x + Q[3][0], Q[1][1] * ndc.y + Q[3][1], Q[3][2]);
        float invW = 1. / (Q[2][3] * ndcZ + Q[3][3]);
        return view * invW;
      #endif
  }

  vec3 computeNormal(vec3 worldPos, vec2 vUv) {
    ivec2 p = ivec2(vUv * resolution);
    float c0 = texelFetch(sceneDepth, p, 0).x;
    float l2 = texelFetch(sceneDepth, p - ivec2(2, 0), 0).x;
    float l1 = texelFetch(sceneDepth, p - ivec2(1, 0), 0).x;
    float r1 = texelFetch(sceneDepth, p + ivec2(1, 0), 0).x;
    float r2 = texelFetch(sceneDepth, p + ivec2(2, 0), 0).x;
    float b2 = texelFetch(sceneDepth, p - ivec2(0, 2), 0).x;
    float b1 = texelFetch(sceneDepth, p - ivec2(0, 1), 0).x;
    float t1 = texelFetch(sceneDepth, p + ivec2(0, 1), 0).x;
    float t2 = texelFetch(sceneDepth, p + ivec2(0, 2), 0).x;

    float dl = abs((2.0 * l1 - l2) - c0);
    float dr = abs((2.0 * r1 - r2) - c0);
    float db = abs((2.0 * b1 - b2) - c0);
    float dt = abs((2.0 * t1 - t2) - c0);

    vec3 ce = getWorldPos(c0, vUv).xyz;

    vec3 dpdx = (dl < dr) ? ce - getWorldPos(l1, (vUv - vec2(1.0 / resolution.x, 0.0))).xyz
                          : -ce + getWorldPos(r1, (vUv + vec2(1.0 / resolution.x, 0.0))).xyz;
    vec3 dpdy = (db < dt) ? ce - getWorldPos(b1, (vUv - vec2(0.0, 1.0 / resolution.y))).xyz
                          : -ce + getWorldPos(t1, (vUv + vec2(0.0, 1.0 / resolution.y))).xyz;

    return normalize(cross(dpdx, dpdy));
}

mat3 makeRotationZ(float theta) {
	float c = cos(theta);
	float s = sin(theta);
	return mat3(c, - s, 0,
			s,  c, 0,
			0,  0, 1);
  }

void main() {
      vec4 diffuse = texture2D(sceneDiffuse, vUv);
      float depth = texture2D(sceneDepth, vUv).x;
      if (isBackgroundDepth(depth)) {
        gl_FragColor = vec4(vec3(1.0), 1.0);
        return;
      }
      vec3 worldPos = getWorldPos(depth, vUv);
      #ifdef HALFRES
        vec3 normal = texture2D(sceneNormal, vUv).rgb;
      #else
        vec3 normal = computeNormal(worldPos, vUv);
      #endif
      vec4 noise = texture2D(bluenoise, gl_FragCoord.xy / 128.0);
      vec2 harmoniousNumbers = vec2(
        1.618033988749895,
        1.324717957244746
      );
      noise.rg += harmoniousNumbers * frame;
      noise.rg = fract(noise.rg);
        vec3 helperVec = vec3(0.0, 1.0, 0.0);
        if (dot(helperVec, normal) > 0.99) {
          helperVec = vec3(1.0, 0.0, 0.0);
        }
        vec3 tangent = normalize(cross(helperVec, normal));
        vec3 bitangent = cross(normal, tangent);
        mediump mat3 tbn = mat3(tangent, bitangent, normal) *  makeRotationZ( noise.r * 3.1415962 * 2.0) ;

      mediump float occluded = 0.0;
      mediump float totalWeight = 0.0;
      float radiusToUse = screenSpaceRadius ? distance(
        worldPos,
        getWorldPos(depth, vUv +
          vec2(radius, 0.0) / resolution)
      ) : radius;
      float distanceFalloffToUse =screenSpaceRadius ?
          radiusToUse * distanceFalloff
      : radiusToUse * distanceFalloff * 0.2;
      float bias = (min(
        0.1,
        distanceFalloffToUse * 0.1
      ) / near) * fwidth(length(worldPos)) / radiusToUse;
      bias = biasAdjustment.x + biasAdjustment.y * bias;
      mediump float offsetMove = noise.g;
      mediump float offsetMoveInv = 1.0 / FSAMPLES;
      float farTimesNear = far * near;
      float farMinusNear = far - near;
      
      for(int i = 0; i < SAMPLES; i++) {
        mediump vec3 sampleDirection = tbn * samples[i];

        float moveAmt = fract(offsetMove);
        offsetMove += offsetMoveInv;
        vec3 samplePos = worldPos + radiusToUse * moveAmt * sampleDirection;
        vec4 offset = projMat * vec4(samplePos, 1.0);
        offset.xyz /= offset.w;
        offset.xy = offset.xy * 0.5 + 0.5;
        #ifndef REVERSEDEPTH
        offset.z = offset.z * 0.5 + 0.5;
        #endif
        
        // Every sample reads depth (clamped on screen) and off-screen ones are dropped with a
        // select, not a branch, so the compiler can issue all depth reads up front.
        bool insideScreen = all(greaterThan(offset.xyz * (1.0 - offset.xyz), vec3(0.0)));
        {
          vec2 sampleUv = clamp(offset.xy, 0.0, 1.0);
          #ifdef DEPTH_MIP
          // Far samples read a coarser depth level (see DepthMipAtlas.js) to stay in cache.
          vec2 screenDelta = (offset.xy - vUv) * resolution;
          int mipLevel = int(clamp(
            floor(0.5 * log2(max(dot(screenDelta, screenDelta), 1.0))) - ${fs}.0,
            0.0,
            ${ds}.0
          ));
          float sampleDepth;
          if (mipLevel == 0) {
            sampleDepth = textureLod(sceneDepth, sampleUv, 0.0).x;
          } else {
            vec4 level = depthMipLevels[mipLevel - 1];
            ivec2 texel = min(ivec2(sampleUv * level.zw), ivec2(level.zw) - 1);
            sampleDepth = texelFetch(depthMipAtlas, ivec2(level.xy) + texel, 0).x;
          }
          #else
          float sampleDepth = textureLod(sceneDepth, sampleUv, 0.0).x;
          #endif

          /*#ifdef LOGDEPTH
          float distSample = linearize_depth_log(sampleDepth, near, far);
      #else
          #ifdef ORTHO
              float distSample = near + farMinusNear * sampleDepth;
          #else
              float distSample = (farTimesNear) / (far - sampleDepth * farMinusNear);
          #endif
      #endif*/
      #ifdef REVERSEDEPTH
          float distSample = -getWorldPos(sampleDepth, offset.xy).z;
      #else
        #ifdef ORTHO
          float distSample = near + sampleDepth * farMinusNear;
        #else
          #ifdef LOGDEPTH
              float distSample = linearize_depth_log(sampleDepth, near, far);
          #else
              float distSample = (farTimesNear) / (far - sampleDepth * farMinusNear);
          #endif
        #endif
      #endif
      
      #ifdef REVERSEDEPTH
          float distWorld = -samplePos.z;
      #else
        #ifdef ORTHO
          float distWorld = near + offset.z * farMinusNear;
        #else
          float distWorld = (farTimesNear) / (far - offset.z * farMinusNear);
        #endif
      #endif
          
          mediump float rangeCheck = smoothstep(0.0, 1.0, distanceFalloffToUse / (abs(distSample - distWorld)));
          vec2 diff = gl_FragCoord.xy - floor(offset.xy * resolution);
          occluded += insideScreen ? rangeCheck * float(distSample != distWorld) * float(sampleDepth != depth) * step(distSample + bias, distWorld) * step(
            1.0,
            dot(diff, diff)
          ) : 0.0;
          
          totalWeight += insideScreen ? 1.0 : 0.0;
        }
      }
      float occ = clamp(1.0 - occluded / (totalWeight == 0.0 ? 1.0 : totalWeight), 0.0, 1.0);
      gl_FragColor = vec4(occ, 0.5 + 0.5 * normal);
}`},gs={uniforms:{sceneDiffuse:{value:null},sceneDepth:{value:null},tDiffuse:{value:null},transparencyDWFalse:{value:null},transparencyDWTrue:{value:null},transparencyDWTrueDepth:{value:null},transparencyAware:{value:!1},projMat:{value:new x},viewMat:{value:new x},projectionMatrixInv:{value:new x},resolution:{value:new R},color:{value:new q(0,0,0)},blueNoise:{value:null},downsampledDepth:{value:null},time:{value:0},intensity:{value:5},renderMode:{value:0},gammaCorrection:{value:!1},ortho:{value:!1},near:{value:.1},far:{value:1e3},screenSpaceRadius:{value:!1},radius:{value:0},distanceFalloff:{value:1},fog:{value:!1},fogExp:{value:!1},fogDensity:{value:0},fogNear:{value:1/0},fogFar:{value:1/0},colorMultiply:{value:!0},aoTones:{value:0}},depthWrite:!1,depthTest:!1,vertexShader:`
		varying vec2 vUv;
		void main() {
			vUv = uv;
			gl_Position = vec4(position, 1);
		}`,fragmentShader:`
		uniform sampler2D sceneDiffuse;
    uniform highp sampler2D sceneDepth;
    uniform highp sampler2D downsampledDepth;
    uniform highp sampler2D transparencyDWFalse;
    uniform highp sampler2D transparencyDWTrue;
    uniform highp sampler2D transparencyDWTrueDepth;
    uniform sampler2D tDiffuse;
    uniform sampler2D blueNoise;
    uniform vec2 resolution;
    uniform vec3 color;
    uniform mat4 projectionMatrixInv;
    uniform float intensity;
    uniform float renderMode;
    uniform float near;
    uniform float far;
    uniform float aoTones;
    uniform bool gammaCorrection;
    uniform bool ortho;
    uniform bool screenSpaceRadius;
    uniform bool fog;
    uniform bool fogExp;
    uniform bool colorMultiply;
    uniform bool transparencyAware;
    uniform float fogDensity;
    uniform float fogNear;
    uniform float fogFar;
    uniform float radius;
    uniform float distanceFalloff;
    varying vec2 vUv;
    highp float linearize_depth(highp float d, highp float zNear,highp float zFar)
    {
        return (zFar * zNear) / (zFar - d * (zFar - zNear));
    }
    highp float linearize_depth_ortho(highp float d, highp float nearZ, highp float farZ) {
      return nearZ + (farZ - nearZ) * d;
    }
    highp float linearize_depth_log(highp float d, highp float nearZ,highp float farZ) {
      float depth = pow(2.0, d * log2(farZ + 1.0)) - 1.0;
      float a = farZ / (farZ - nearZ);
      float b = farZ * nearZ / (nearZ - farZ);
      float linDepth = a + b / depth;
      return ortho ? linearize_depth_ortho(
        linDepth,
        nearZ,
        farZ
      ) :linearize_depth(linDepth, nearZ, farZ);
    }
    vec3 getWorldPosLog(vec3 posS) {
        vec2 uv = posS.xy;
        float z = posS.z;
        float nearZ =near;
        float farZ = far;
        float depth = pow(2.0, z * log2(farZ + 1.0)) - 1.0;
        float a = farZ / (farZ - nearZ);
        float b = farZ * nearZ / (nearZ - farZ);
        float linDepth = a + b / depth;
        vec4 clipVec = vec4(uv, linDepth, 1.0) * 2.0 - 1.0;
        vec4 wpos = projectionMatrixInv * clipVec;
        return wpos.xyz / wpos.w;
      }
      float depthToClipZ(float depth) {
        #ifdef REVERSEDEPTH
          return depth;
        #else
          return depth * 2.0 - 1.0;
        #endif
      }
      bool isBackgroundDepth(float depth) {
        #ifdef REVERSEDEPTH
          return depth == 0.0;
        #else
          return depth == 1.0;
        #endif
      }
      vec3 getWorldPos(float depth, vec2 coord) {
        #ifdef LOGDEPTH
          #ifndef ORTHO
            return getWorldPosLog(vec3(coord, depth));
          #endif
        #endif
      //  }
        #ifdef ORTHO
          float z = depthToClipZ(depth);
          vec4 clipSpacePosition = vec4(coord * 2. - 1., z, 1.);
          vec4 viewSpacePosition = projectionMatrixInv * clipSpacePosition;
          viewSpacePosition.xyz /= viewSpacePosition.w;
          return viewSpacePosition.xyz;
        #else
          vec2 ndc = coord * 2. - 1.;
          float ndcZ = depthToClipZ(depth);
          mat4 Q = projectionMatrixInv;
          vec3 view = vec3(Q[0][0] * ndc.x + Q[3][0], Q[1][1] * ndc.y + Q[3][1], Q[3][2]);
          float invW = 1. / (Q[2][3] * ndcZ + Q[3][3]);
          return view * invW;
        #endif
    }
  
    vec3 computeNormal(vec3 worldPos, vec2 vUv) {
      ivec2 p = ivec2(vUv * resolution);
      float c0 = texelFetch(sceneDepth, p, 0).x;
      float l2 = texelFetch(sceneDepth, p - ivec2(2, 0), 0).x;
      float l1 = texelFetch(sceneDepth, p - ivec2(1, 0), 0).x;
      float r1 = texelFetch(sceneDepth, p + ivec2(1, 0), 0).x;
      float r2 = texelFetch(sceneDepth, p + ivec2(2, 0), 0).x;
      float b2 = texelFetch(sceneDepth, p - ivec2(0, 2), 0).x;
      float b1 = texelFetch(sceneDepth, p - ivec2(0, 1), 0).x;
      float t1 = texelFetch(sceneDepth, p + ivec2(0, 1), 0).x;
      float t2 = texelFetch(sceneDepth, p + ivec2(0, 2), 0).x;
  
      float dl = abs((2.0 * l1 - l2) - c0);
      float dr = abs((2.0 * r1 - r2) - c0);
      float db = abs((2.0 * b1 - b2) - c0);
      float dt = abs((2.0 * t1 - t2) - c0);
  
      vec3 ce = getWorldPos(c0, vUv).xyz;
  
      vec3 dpdx = (dl < dr) ? ce - getWorldPos(l1, (vUv - vec2(1.0 / resolution.x, 0.0))).xyz
                            : -ce + getWorldPos(r1, (vUv + vec2(1.0 / resolution.x, 0.0))).xyz;
      vec3 dpdy = (db < dt) ? ce - getWorldPos(b1, (vUv - vec2(0.0, 1.0 / resolution.y))).xyz
                            : -ce + getWorldPos(t1, (vUv + vec2(0.0, 1.0 / resolution.y))).xyz;
  
      return normalize(cross(dpdx, dpdy));
  }

#ifdef NEURAL_UPSAMPLE
    __N8AO_NEURAL_UPSAMPLE__
#endif
    #include <common>
    #include <dithering_pars_fragment>
    void main() {
        //vec4 texel = texture2D(tDiffuse, vUv);//vec3(0.0);
        vec4 sceneTexel = texture2D(sceneDiffuse, vUv);
        float depth = texture2D(sceneDepth, vUv).x;
        #ifdef HALFRES 
        vec4 texel = vec4(0.0);
        if (isBackgroundDepth(depth)) {
            texel = vec4(1.0, 0.0, 0.0, 1.0);
        } else {
        vec3 worldPos = getWorldPos(depth, vUv);
        vec3 normal = computeNormal(getWorldPos(depth, vUv), vUv);
       // vec4 texel = texture2D(tDiffuse, vUv);
       // Find closest depth;
       float totalWeight = 0.0;
       float radiusToUse = screenSpaceRadius ? distance(
        worldPos,
        getWorldPos(depth, vUv +
          vec2(radius, 0.0) / resolution)
      ) : radius;
      float distanceFalloffToUse =screenSpaceRadius ?
          radiusToUse * distanceFalloff
      : distanceFalloff;
#ifdef NEURAL_UPSAMPLE
        texel = vec4(neuralUpsample(worldPos, normal), 0.0, 0.0, 1.0);
#else
        ivec2 halfSize = textureSize(tDiffuse, 0);
        ivec2 base = min(ivec2(vUv * resolution * 0.5), halfSize - 1);
        for(int x = -1; x <= 1; x++) {
            for(int y = -1; y <= 1; y++) {
                ivec2 p = clamp(base + ivec2(x, y), ivec2(0), halfSize - 1);
                // Half-res depth and normals describe the half-res pixel's center.
                vec2 pUv = (vec2(p) + 0.5) / vec2(halfSize);
                float sampleDepth = texelFetch(downsampledDepth,p, 0).x;
                vec4 sampleInfo = texelFetch(tDiffuse, p, 0);
                // The AO target keeps only the normal's x and y (its alpha is the accumulation
                // weight), so z is rebuilt facing the camera.
                vec2 normalXY = sampleInfo.gb * 2.0 - 1.0;
                vec3 normalSample = vec3(normalXY, sqrt(max(1.0 - dot(normalXY, normalXY), 0.0)));
                vec3 worldPosSample = getWorldPos(sampleDepth, pUv);
                float tangentPlaneDist = abs(dot(worldPosSample - worldPos, normal));
                float rangeCheck = exp(-1.0 * tangentPlaneDist * (1.0 / distanceFalloffToUse)) * max(dot(normal, normalSample), 0.0);
                float weight = rangeCheck;
                totalWeight += weight;
                texel += sampleInfo * weight;
            }
        }
        if (totalWeight == 0.0) {
            texel = texture2D(tDiffuse, vUv);
        } else {
            texel /= totalWeight;
        }
#endif
    }
        #else
        vec4 texel = texture2D(tDiffuse, vUv);
        #endif

        #ifdef LOGDEPTH
        texel.r = clamp(texel.r, 0.0, 1.0);
        if (texel.r == 0.0) {
          texel.r = 1.0;
        }
        #endif
     
        float finalAo = pow(texel.r, intensity);
        if (aoTones > 0.0) {
            finalAo = ceil(finalAo * aoTones) / aoTones;
        }
        float fogFactor = 0.0;
        if (fog) {
            float fogDepth = -getWorldPos(depth, vUv).z;
            if (fogExp) {
                fogFactor = 1.0 - exp( - fogDensity * fogDensity * fogDepth * fogDepth );
            } else {
                fogFactor = smoothstep( fogNear, fogFar, fogDepth );
            }
        }
        if (transparencyAware) {
            float transparencyDWOff = texture2D(transparencyDWFalse, vUv).a;
            float transparencyDWOn = texture2D(transparencyDWTrue, vUv).a;
            float adjustmentFactorOff = transparencyDWOff;
            float depthSample = texture2D(sceneDepth, vUv).r;
            float trueDepthSample = texture2D(transparencyDWTrueDepth, vUv).r;
            float adjustmentFactorOn = (1.0 - transparencyDWOn) * (
                trueDepthSample == depthSample ? 1.0 : 0.0
            );
            float adjustmentFactor = max(adjustmentFactorOff, adjustmentFactorOn);
            finalAo = mix(finalAo, 1.0, adjustmentFactor);
        }
        finalAo = mix(finalAo, 1.0, fogFactor);
        vec3 aoApplied = color * mix(vec3(1.0), sceneTexel.rgb, float(colorMultiply));
        if (renderMode == 0.0) {
            gl_FragColor = vec4( mix(sceneTexel.rgb, aoApplied, 1.0 - finalAo), sceneTexel.a);
        } else if (renderMode == 1.0) {
            gl_FragColor = vec4( mix(vec3(1.0), aoApplied, 1.0 - finalAo), sceneTexel.a);
        } else if (renderMode == 2.0) {
            gl_FragColor = vec4( sceneTexel.rgb, sceneTexel.a);
        } else if (renderMode == 3.0) {
            if (vUv.x < 0.5) {
                gl_FragColor = vec4( sceneTexel.rgb, sceneTexel.a);
            } else if (abs(vUv.x - 0.5) < 1.0 / resolution.x) {
                gl_FragColor = vec4(1.0);
            } else {
                gl_FragColor = vec4( mix(sceneTexel.rgb, aoApplied, 1.0 - finalAo), sceneTexel.a);
            }
        } else if (renderMode == 4.0) {
            if (vUv.x < 0.5) {
                gl_FragColor = vec4( sceneTexel.rgb, sceneTexel.a);
            } else if (abs(vUv.x - 0.5) < 1.0 / resolution.x) {
                gl_FragColor = vec4(1.0);
            } else {
                gl_FragColor = vec4( mix(vec3(1.0), aoApplied, 1.0 - finalAo), sceneTexel.a);
            }
        }
        #include <dithering_fragment>
        if (gammaCorrection) {
            gl_FragColor = sRGBTransferOETF(gl_FragColor);
        }
    }
    `},_s={uniforms:{sceneDiffuse:{value:null},sceneDepth:{value:null},tDiffuse:{value:null},projMat:{value:new x},viewMat:{value:new x},projectionMatrixInv:{value:new x},viewMatrixInv:{value:new x},cameraPos:{value:new q},resolution:{value:new R},time:{value:0},r:{value:5},blueNoise:{value:null},radius:{value:12},worldRadius:{value:5},index:{value:0},poissonDisk:{value:[]},distanceFalloff:{value:1},near:{value:.1},far:{value:1e3},screenSpaceRadius:{value:!1}},depthWrite:!1,depthTest:!1,vertexShader:`
		varying vec2 vUv;
		void main() {
			vUv = uv;
			gl_Position = vec4(position, 1.0);
		}`,fragmentShader:`
		uniform sampler2D sceneDiffuse;
    uniform highp sampler2D sceneDepth;
    uniform sampler2D tDiffuse;
    uniform sampler2D blueNoise;
    uniform mat4 projectionMatrixInv;
    uniform mat4 viewMatrixInv;
    uniform vec2 resolution;
    uniform float r;
    uniform float radius;
     uniform float worldRadius;
    uniform float index;
     uniform float near;
     uniform float far;
     uniform float distanceFalloff;
    uniform bool screenSpaceRadius;
    varying vec2 vUv;

    highp float linearize_depth(highp float d, highp float zNear,highp float zFar)
    {
        highp float z_n = 2.0 * d - 1.0;
        return 2.0 * zNear * zFar / (zFar + zNear - z_n * (zFar - zNear));
    }
    highp float linearize_depth_log(highp float d, highp float nearZ,highp float farZ) {
     float depth = pow(2.0, d * log2(farZ + 1.0)) - 1.0;
     float a = farZ / (farZ - nearZ);
     float b = farZ * nearZ / (nearZ - farZ);
     float linDepth = a + b / depth;
     return linearize_depth(linDepth, nearZ, farZ);
   }
   highp float linearize_depth_ortho(highp float d, highp float nearZ, highp float farZ) {
     return nearZ + (farZ - nearZ) * d;
   }
   float depthToClipZ(float depth) {
     #ifdef REVERSEDEPTH
       return depth;
     #else
       return depth * 2.0 - 1.0;
     #endif
   }
   bool isBackgroundDepth(float depth) {
     #ifdef REVERSEDEPTH
       return depth == 0.0;
     #else
       return depth == 1.0;
     #endif
   }
   vec3 getWorldPosLog(vec3 posS) {
     vec2 uv = posS.xy;
     float z = posS.z;
     float nearZ =near;
     float farZ = far;
     float depth = pow(2.0, z * log2(farZ + 1.0)) - 1.0;
     float a = farZ / (farZ - nearZ);
     float b = farZ * nearZ / (nearZ - farZ);
     float linDepth = a + b / depth;
     vec4 clipVec = vec4(uv, linDepth, 1.0) * 2.0 - 1.0;
     vec4 wpos = projectionMatrixInv * clipVec;
     return wpos.xyz / wpos.w;
   }
    vec3 getWorldPos(float depth, vec2 coord) {
     #ifdef LOGDEPTH
      #ifndef ORTHO
          return getWorldPosLog(vec3(coord, depth));
      #endif
     #endif
        
        #ifdef ORTHO
          float z = depthToClipZ(depth);
          vec4 clipSpacePosition = vec4(coord * 2. - 1., z, 1.);
          vec4 viewSpacePosition = projectionMatrixInv * clipSpacePosition;
          viewSpacePosition.xyz /= viewSpacePosition.w;
          return viewSpacePosition.xyz;
        #else
          vec2 ndc = coord * 2. - 1.;
          float ndcZ = depthToClipZ(depth);
          mat4 Q = projectionMatrixInv;
          vec3 view = vec3(Q[0][0] * ndc.x + Q[3][0], Q[1][1] * ndc.y + Q[3][1], Q[3][2]);
          float invW = 1.0 / (Q[2][3] * ndcZ + Q[3][3]);
          return view * invW;
        #endif
    }

#ifdef NEURAL_DENOISE
    __N8AO_NEURAL_DENOISE__

    vec3 neuralSafeNormalize(vec3 value, vec3 fallback) {
        float lengthSquared = dot(value, value);
        return lengthSquared > 1e-12 ? value * inversesqrt(lengthSquared) : fallback;
    }

    mat3 neuralLocalFrame(vec3 inputNormal) {
        vec3 frameNormal = neuralSafeNormalize(inputNormal, vec3(0.0, 0.0, 1.0));
        vec3 helper = abs(frameNormal.z) < 0.999
            ? vec3(0.0, 0.0, 1.0)
            : vec3(0.0, 1.0, 0.0);
        vec3 tangent = neuralSafeNormalize(
            cross(helper, frameNormal),
            vec3(1.0, 0.0, 0.0)
        );
        vec3 bitangent = cross(frameNormal, tangent);
        return transpose(mat3(tangent, bitangent, frameNormal));
    }
#endif

    #include <common>
    #define NUM_SAMPLES __N8AO_DENOISE_SAMPLES__
    uniform vec2 poissonDisk[NUM_SAMPLES];
    void main() {
        const float pi = 3.14159;
        vec2 texelSize = vec2(1.0 / resolution.x, 1.0 / resolution.y);
        vec2 uv = vUv;
        vec4 data = texture2D(tDiffuse, vUv);
        float occlusion = data.r;
        float baseOcc = data.r;
        vec3 normal = data.gba * 2.0 - 1.0;
        float count = 1.0;
        float d = texture2D(sceneDepth, vUv).x;
        if (isBackgroundDepth(d)) {
          gl_FragColor = data;
          return;
        }
        vec3 worldPos = getWorldPos(d, vUv);
        float size = radius;
        float angle;
#ifdef NEURAL_DENOISE
        // The neural material is only bound for denoise iteration two.
        angle = texture2D(blueNoise, gl_FragCoord.xy / 128.0).z * PI2;
#else
        if (index == 0.0) {
             angle = texture2D(blueNoise, gl_FragCoord.xy / 128.0).w * PI2;
        } else if (index == 1.0) {
             angle = texture2D(blueNoise, gl_FragCoord.xy / 128.0).z * PI2;
        } else if (index == 2.0) {
             angle = texture2D(blueNoise, gl_FragCoord.xy / 128.0).y * PI2;
        } else {
             angle = texture2D(blueNoise, gl_FragCoord.xy / 128.0).x * PI2;
        }
#endif

        mat2 rotationMatrix = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
        float radiusToUse = screenSpaceRadius ? distance(
          worldPos,
          getWorldPos(d, vUv +
            vec2(worldRadius, 0.0) / resolution)
        ) : worldRadius;
        float distanceFalloffToUse =screenSpaceRadius ?
        radiusToUse * distanceFalloff
    : radiusToUse * distanceFalloff * 0.2;

        float invDistance = (1.0 / distanceFalloffToUse);
#ifdef NEURAL_DENOISE
        vec3 neuralNormal = neuralSafeNormalize(normal, vec3(0.0, 0.0, 1.0));
        float neuralInverseRadius = 1.0 / max(radiusToUse, 1e-6);
        float neuralInverseDistance = 1.0 / max(distanceFalloffToUse, 1e-6);
        // View direction in the center's tangent frame, as in training.
        vec3 neuralView = neuralLocalFrame(normal)
            * neuralSafeNormalize(-worldPos, vec3(0.0, 0.0, 1.0));
        float neuralLogRadius = log(max(worldRadius, 1e-6));
        float neuralLogFalloff = log(max(distanceFalloff, 1e-6));
        // Queries come from the center's first-pass AO, which is known before the tap loop.
        float neuralToken[NEURAL_TOKEN_WIDTH];
        neuralEncodeCenter(float[6](
            baseOcc,
            neuralLogRadius,
            neuralLogFalloff,
            neuralView.x,
            neuralView.y,
            neuralView.z
        ), neuralToken);
        float neuralQueries[NEURAL_QUERY_WIDTH];
        neuralMakeQueries(neuralToken, neuralQueries);
        float neuralSummary[NEURAL_QUERY_WIDTH] = NEURAL_ZERO_SUMMARY;
        float neuralDenominator[NEURAL_QUERY_COUNT] = NEURAL_ZERO_DENOMINATOR;
#endif
        for(int i = 0; i < NUM_SAMPLES; i++) {
            vec2 offset = (rotationMatrix * poissonDisk[i]) * texelSize * size;
            vec4 dataSample = texture2D(tDiffuse, uv + offset);
            float occSample = dataSample.r;
            vec3 normalSample = dataSample.gba * 2.0 - 1.0;
            float dSample = texture2D(sceneDepth, uv + offset).x;
            vec3 worldPosSample = getWorldPos(dSample, uv + offset);
            float tangentPlaneDist = abs(dot(worldPosSample - worldPos, normal));
            float rangeCheck = float(!isBackgroundDepth(dSample)) * exp(-1.0 * tangentPlaneDist * invDistance ) * max(dot(normal, normalSample), 0.0);
            occlusion += occSample * rangeCheck;
            count += rangeCheck;
#ifdef NEURAL_DENOISE
            if (!isBackgroundDepth(dSample)) {
                vec3 neuralDelta = worldPosSample - worldPos;
                float neuralHeight = dot(neuralDelta, neuralNormal);
                neuralEncodeTap(float[5](
                    sqrt(max(dot(neuralDelta, neuralDelta) - neuralHeight * neuralHeight, 0.0))
                        * neuralInverseRadius,
                    neuralHeight * neuralInverseRadius,
                    dot(neuralSafeNormalize(normalSample, vec3(0.0, 0.0, 1.0)), neuralNormal),
                    occSample,
                    tangentPlaneDist * neuralInverseDistance
                ), neuralToken);
                neuralAttend(neuralToken, neuralQueries, neuralSummary, neuralDenominator);
            }
#endif
        }
        if (count > 0.0) {
          occlusion /= count;
        }
        occlusion = clamp(occlusion, 0.0, 1.0);
        if (occlusion == 0.0) {
          occlusion = 1.0;
        }
#ifdef NEURAL_DENOISE
        // The center token sees the final bilateral AO and is attended to last.
        neuralEncodeCenter(float[6](
            occlusion,
            neuralLogRadius,
            neuralLogFalloff,
            neuralView.x,
            neuralView.y,
            neuralView.z
        ), neuralToken);
        neuralAttend(neuralToken, neuralQueries, neuralSummary, neuralDenominator);
        occlusion = clamp(occlusion + neuralHead(neuralSummary, neuralDenominator), 0.0, 1.0);
#endif
        gl_FragColor = vec4(occlusion, 0.5 + 0.5 * normal);
    }
    `},vs={};vs=JSON.parse(`{"architecture":"attention-v3-pilot","attention":"softmax","dynamicQueries":true,"formatVersion":5,"globalBias":[0.43783164,0.390473098,-0.366750836,0.457545847,1.24783957,0.00699784793],"globalFeatureInverseStandardDeviation":[10.7762499,1.88629949,1.64968634,3.29934478,3.21772695,4.03633451],"globalFeatureMean":[0.919787943,-0.511195958,0.0420053862,-0.00501916651,0.605369925,0.619415224],"globalWeights":[-0.498237908,0.00670673652,0.00152060343,0.00128561188,0.00402788538,0.00678816251,-0.0771772712,-0.0279826578,0.0977897272,0.00205942709,-0.0353725255,-0.182206243,0.190576792,-0.0336237699,-0.00070780341,0.0742666349,0.173491925,0.145801112,-0.329374939,-0.0119222291,-0.0662056282,0.0013825919,0.00677041663,0.0263287611,0.0992663652,0.0201859679,0.0383115783,-0.000026359543,-0.00154593715,-0.0176638458,0.0704428256,0.0043666712,0.0124633005,-0.0001957161,0.0172951035,0.0125593673],"headBias":[-0.18811132,0.0948965773,-0.150786236,-0.428572297,-0.00361282472,-0.0960760415],"headWeights":[-0.349779695,-0.677614272,-3.78093934,1.48417652,1.78316295,0.60994488,-0.288706988,0.444337457,-3.04828668,0.999919236,0.297454536,2.67425728,1.08167505,-0.211544037,1.94777036,-2.04720473,-1.61533034,-1.81531906,-0.268871456,-1.20682883,0.586696744,0.227941558,1.23713028,-0.84190625,0.180674821,0.381884187,0.599859357,0.418890119,-0.745973527,0.140275851,0.912337899,-0.469980091,-1.29117024,-0.33387661,-0.44176051,-0.569980681,-0.0321310423,-0.940412164,1.12141001,0.311931401,-0.0938786566,-0.372619629,-0.846192956,1.06840897,0.411292642,-0.28959462,0.549422562,0.665704966,-1.43473649,-0.926213086,-3.85320234,2.13647246,4.16946936,2.28430319,0.588012576,0.62458235,0.94133085,-0.169601411,0.492336214,-0.474020123,1.69022059,-0.638055801,-1.68348992,-1.15128028,-2.47793055,-1.34734607,0.529119134,-1.73358035,0.523224115,-0.403759301,3.13058639,0.303418279,-0.56067276,-1.78167748,-2.9246037,1.78488731,2.90296459,0.368824869,0.331644475,0.83219707,-0.573884368,-0.00551610626,-0.354529232,1.12002647,0.302889019,0.321854949,-2.37430382,-0.667644799,-1.48869014,-0.385823399,0.0377837978,-1.04985082,1.54539227,0.000523873721,2.00845528,-0.349108458,-0.870733619,-0.272413194,-1.36521316,1.2990303,1.95638001,-0.188038722,2.37597728,-0.85083878,4.10536909,-2.24729896,-2.61444163,-2.2991221,0.985709906,-0.822150469,1.76610732,0.471102774,-0.672168076,2.13004088,-2.19398046,1.77379632,-2.80547023,0.770871639,0.179960966,0.744262457,-0.174077839,-2.23472333,-0.768576086,1.2851423,0.0923231766,3.01212621,-3.76283717,0.036338076,-1.36663747,1.42400813,-0.524636805,1.24904919,3.52172256,0.470047891,4.02753925,-2.8899672,-0.43113178,-1.76285839,1.62054408,0.93694371,-0.310192972,-0.37270534,-0.217828333,-1.79468119],"headWidth":6,"keyProjectionWeights":[-3.33902812,-0.536267698,2.01714158,1.52569818,0.234675318,-0.0199190751,-0.522996366,0.777009666,-2.96427703,-1.68269777,-1.74668443,-1.21742725,-0.149665803,-0.253768742,-0.130375057,-2.44589424,2.78267646,0.564957738,-0.106041111,1.34391129,2.39121079,-1.09815037,-0.0162310768,-0.94102025,0.592346966,-0.877611339,0.822100461,-0.396209598,1.37087905,0.662701786,-0.33238855,1.07927334,1.17617404,2.15566349,0.447210789,-1.01478684],"name":"frame-invariant-w6-10m","outputBias":-0.000645435241,"outputWeights":[-0.372818261,-0.117125496,-0.0229131225,0.205260545,0.0575807579,0.0352538787],"queryCount":4,"queryFromFirstPassAO":true,"queryProjectionWeights":[0.975692391,-0.855476856,-2.6112597,-1.33616245,0.3828471,3.75650811,-3.08311939,-0.183637097,0.799926639,5.05472469,-0.380684286,1.42757761,-0.550761044,-0.420882851,-2.77289224,0.530017316,0.332260936,6.08533239,-0.96134764,-0.0830586925,-3.43319321,1.98897922,0.527699769,10.3556395,3.0345726,-3.55960488,-1.13525546,-3.76720428,1.21770573,12.4426403,-2.60355425,-2.64093018,0.656545401,4.99599934,1.86864853,-6.22469091,-1.83889711,-0.437748134,0.187218606,4.74110746,2.51226878,8.91660213,-3.11046505,-0.588799357,-0.207253695,2.83699632,0.271253496,18.6212864,1.72839391,-1.38337183,1.96843684,-2.33901262,2.90269828,-1.4839524,-1.8591361,2.04251933,1.77161074,5.4193306,-1.36599183,-3.14757466,-0.182765603,1.29674315,-1.05521429,2.25401402,-0.206811205,-0.963144422,5.71507502,-5.14344263,-0.273849398,-4.3076787,6.69000673,3.99203897,0.315123528,-1.32465971,-3.10114861,-0.0378758125,1.19637573,4.44451952,-3.18032098,1.86546385,-2.12358069,4.2800293,-0.502741039,2.31843925,-6.06618166,2.66684651,4.63418913,9.45241642,-1.13186729,-1.45928359,4.54390574,-3.34962153,4.75198603,-6.77375507,2.47302985,12.7788935,3.34261918,-0.862356305,-1.74229538,-4.1722517,1.20036793,11.4210844,-0.552534938,0.389627963,3.99119306,2.24200583,-0.331534415,-5.28202963,0.189935967,0.173227698,2.12633395,0.24529539,-0.0643746853,3.959975,2.03217721,-1.84745824,0.705346525,-1.83792317,0.959801376,-2.78693771,1.99272621,-1.12983501,1.57759488,-5.68606377,0.390426129,1.56775129,-4.77044725,1.86877048,-1.27339029,8.22656536,-2.00721741,4.65022182,-0.240057006,-1.57647789,0.402640164,1.49630237,1.89653265,-2.45852304,1.37989998,-3.74320769,2.44625449,-2.83335567,6.08127356,-1.23896909],"summaryQueries":[0.105387516,0.454028875,-0.430081159,-0.00702179037,0.264354616,-0.228132203,-0.205108106,-0.776229739,-0.466881812,-0.23857826,0.0964843929,-0.13933751,-0.360518366,-0.146551028,0.245282218,0.021966394,0.156582892,-0.213874325,-0.596480668,-0.122390099,0.559692681,-0.455402851,-0.391503394,0.411942124],"supportedAOSamples":[4,64],"supportedDenoiseSamples":[2,16],"tapCountFeature":false,"tapEncoder":"linear-relu","tapFeatureInverseStandardDeviation":[0.804488063,0.790003598,2.48642254,10.2363062,0.122284018],"tapFeatureMean":[0.467297286,0.156966567,0.804100096,0.919606507,1.74726188],"tapFeatureVersion":5,"tapInputBias":[0.0971546993,-0.196101248,-0.284570098,-0.523338139,0.00586045114,0.0224223025],"tapInputWeights":[0.00661610765,-0.472614795,-0.0546437837,-0.533988655,-1.52223134,-3.41688681,10.5672903,-0.0541227944,0.0142248608,-3.16285706,-0.262887836,-0.757909834,0.036780443,-0.0345010608,-2.91157413,-0.578761101,0.264023542,0.585413754,-0.157820433,-1.02857625,0.0244998131,0.0972569212,0.384179115,0.0317516029,-1.87528634,-2.34754252,11.6873474,-0.0754929557,-0.0365382731,-3.03491616],"tokenWidth":6,"valueProjectionWeights":[1.72991586,0.549711049,-3.3594563,-2.85523748,0.253419191,-1.82095242,1.27579415,0.107942834,-2.52012038,-1.24624097,-0.0739918947,1.59550142,0.0109700505,-0.268934995,0.866448998,0.158989862,0.0336840302,1.64906037,0.925075948,0.61349386,-3.0673039,-2.29413342,0.776243091,-0.186843738,0.648555934,-0.561347127,0.0298922714,-0.641319573,0.356067508,1.07836664,-0.447507739,-0.293157369,0.91070205,0.472602487,-1.01833785,0.504232585],"viewFeatures":true}`);var ys={};ys=JSON.parse(`{"aoCountFeature":true,"architecture":"attention-v3-pilot","attention":"softmax","dynamicQueries":true,"formatVersion":5,"globalBias":[-0.23487520217895508,0.48950883746147156,-0.30546849966049194,0.3173615634441376,0.40140286087989807,0.13670527935028076],"globalFeatureInverseStandardDeviation":[10.773446083068848,1.9641679525375366,1.6521402597427368,3.2980902194976807,3.2336764335632324,4.083446502685547,2.738823413848877],"globalFeatureMean":[0.9217362403869629,-0.4923144578933716,0.025043003261089325,-0.005237828008830547,0.6033159494400024,0.6232529282569885,2.4497241973876953],"globalWeights":[0.0254850871860981,-0.005317260976880789,-0.007180850952863693,-0.011134599335491657,0.16255147755146027,0.09508438408374786,-0.03838718682527542,-0.3525480031967163,-0.0013057778123766184,-0.16403229534626007,-0.0007288795313797891,0.037009816616773605,-0.009373570792376995,-0.01332339271903038,0.014168626628816128,-0.017612656578421593,-0.03153218328952789,-0.06766011565923691,0.0719003677368164,0.15814851224422455,0.0037323313299566507,-0.07866669446229935,0.06905446946620941,0.19048629701137543,0.02467098832130432,0.16497652232646942,-0.14165738224983215,0.09195740520954132,-0.35943859815597534,0.008146993815898895,0.0015961445169523358,0.0015487642958760262,0.01159310806542635,0.06655143946409225,0.005057391710579395,0.018260549753904343,0.033460550010204315,0.02979891747236252,0.0037130878772586584,0.04297925531864166,0.17526447772979736,0.009302761405706406],"headBias":[-0.49185827374458313,0.01934732310473919,0.0871024876832962,-0.21218806505203247,-0.602699875831604,-0.12136935442686081],"headWeights":[1.1111266613006592,-0.22586572170257568,0.7198730707168579,-1.0440499782562256,0.6581113338470459,-0.5818682909011841,-0.6787620186805725,-0.23400487005710602,1.6469072103500366,0.49851536750793457,-0.30568569898605347,-0.9663941264152527,0.5640100836753845,0.6568309664726257,-1.4944493770599365,-0.6121277809143066,0.026223815977573395,1.0962004661560059,-0.2954123020172119,-0.7416629195213318,-1.0015654563903809,0.1011672243475914,-0.2750880718231201,0.18900208175182343,1.8824331760406494,-0.26637592911720276,1.5055253505706787,-1.4948325157165527,0.7318506240844727,0.6958283185958862,-2.680665969848633,0.649141788482666,-0.4300307631492615,2.736664295196533,-2.1459434032440186,-0.18622294068336487,-0.15705765783786774,0.1756553202867508,-0.8836584687232971,-1.3167157173156738,0.48064854741096497,0.24636563658714294,0.8171942830085754,-0.96866375207901,-0.12311527878046036,0.08907859772443771,1.195731520652771,-0.6010469794273376,-0.31442177295684814,0.06256319582462311,-1.1403552293777466,1.0083950757980347,-0.576816201210022,-0.25378674268722534,0.6654301285743713,0.16491831839084625,-0.6477665305137634,-0.08394690603017807,-1.187951922416687,2.8633618354797363,-1.0537290573120117,-0.6821820735931396,-0.27677592635154724,-0.4933861494064331,0.21415925025939941,-0.6251292824745178,1.0035784244537354,0.8126304745674133,1.3597149848937988,-0.7649092674255371,1.516508936882019,-1.4109125137329102,-0.7758139967918396,-0.0921848714351654,-0.44705119729042053,0.5487695932388306,-0.3681693375110626,-0.3481566309928894,-3.7185323238372803,1.2142832279205322,-0.9279266595840454,2.0219886302948,0.7140060663223267,2.4866034984588623,2.372790575027466,-0.6958968639373779,0.3724961578845978,-0.9226368069648743,-1.1621181964874268,-1.0456132888793945,-0.3726767897605896,-0.6010353565216064,-0.5882084369659424,0.04617524892091751,-1.1128591299057007,-0.7252252697944641,0.13949793577194214,0.21132798492908478,-0.0711992084980011,-0.9696488380432129,0.810234785079956,-0.2613503932952881,-1.744551420211792,-1.3586777448654175,0.23254269361495972,2.1415467262268066,-1.0351390838623047,1.022532343864441,1.313363790512085,0.4526016414165497,-0.748141348361969,-1.034693956375122,0.25396692752838135,-0.07268429547548294,0.5651341676712036,0.349802166223526,0.82906174659729,-0.6540957689285278,1.0928452014923096,-0.6196309924125671,-2.2302732467651367,0.3302135467529297,-2.3436026573181152,2.132598876953125,-0.9235839247703552,-0.6759827136993408,2.1004369258880615,-1.3787437677383423,1.6141383647918701,-3.3350090980529785,3.1086294651031494,0.2884121239185333,0.6482406854629517,-0.13405828177928925,0.6876323819160461,1.7825440168380737,-0.6432068943977356,-0.7366701364517212,0.15928620100021362,1.4169843196868896,0.14321061968803406,-0.9000707268714905,-1.8254214525222778,0.9403988122940063],"headWidth":6,"keyProjectionWeights":[1.968758225440979,0.06029555946588516,1.6496589183807373,0.1969003528356552,0.5812652707099915,-0.49263983964920044,-1.4162286520004272,0.6467267870903015,0.9389017820358276,-0.5666568279266357,0.09210626035928726,0.0154453469440341,1.9790271520614624,-0.6524197459220886,0.3852829337120056,-1.0139862298965454,1.4543485641479492,-1.4742259979248047,0.8402373790740967,-1.6299901008605957,0.5867784023284912,0.180627703666687,0.055871233344078064,-0.4523128867149353,-0.5280774235725403,1.2441636323928833,-1.3873804807662964,0.446940541267395,-1.6125956773757935,0.6829583644866943,-0.19958287477493286,0.5077139139175415,1.8004628419876099,-1.0888164043426514,-2.082960844039917,1.764892339706421],"name":"low-end-ao4-8-taps2-8-w6-10m","outputBias":-0.00394976744428277,"outputWeights":[0.09832457453012466,-0.1482764333486557,-0.08873635530471802,-0.403469443321228,-0.07190576940774918,0.09040576219558716],"queryCount":4,"queryFromFirstPassAO":true,"queryProjectionWeights":[-0.7426049709320068,-0.5719303488731384,-3.193450927734375,-0.9577654600143433,0.40415704250335693,-6.56830358505249,-1.1922619342803955,2.4809250831604004,1.2940878868103027,3.264608383178711,-3.5458452701568604,1.3190993070602417,0.7067117691040039,0.32265281677246094,3.1459200382232666,-2.2284884452819824,1.82660710811615,-2.1711184978485107,-2.0983083248138428,-1.545684814453125,-0.24569042026996613,0.03336392343044281,-0.7557753324508667,-4.336874008178711,0.7772427201271057,1.1340705156326294,0.39808061718940735,-0.6557901501655579,-0.717821478843689,0.36376991868019104,-4.532812595367432,2.2300631999969482,-2.299959421157837,-0.1159333810210228,-1.139514684677124,2.038274049758911,-2.1567769050598145,-1.2255606651306152,-2.2613525390625,-0.06955213844776154,0.686713695526123,-2.4105632305145264,1.5480830669403076,0.08907312154769897,2.8444554805755615,0.7416970729827881,-0.2882023751735687,-0.07773427665233612,1.5392664670944214,1.045050024986267,1.26668119430542,-0.4849325120449066,0.35273799300193787,-0.03617783635854721,-0.13010932505130768,-1.1637448072433472,0.429253488779068,0.06385817378759384,0.2689800560474396,-1.339846134185791,-0.4639604985713959,1.805208683013916,0.8485044836997986,0.4042709171772003,-2.134558916091919,0.14060381054878235,0.7928856015205383,-0.014814537018537521,-0.7591497898101807,-0.09340336173772812,0.33959105610847473,0.3742930293083191,-1.9727059602737427,-0.8598183393478394,-1.752785086631775,0.2700415551662445,1.018426537513733,-2.5465080738067627,0.39994364976882935,-0.2866238057613373,1.853872537612915,-0.18617753684520721,0.3271365165710449,-0.4264972507953644,0.15499892830848694,0.7698414325714111,-2.9017550945281982,-0.3716241717338562,-0.46667245030403137,0.051073987036943436,0.25917312502861023,-0.4696865975856781,-1.3365131616592407,0.13455919921398163,0.09333230555057526,-0.7994267344474792,-1.4478063583374023,1.7429078817367554,0.47980016469955444,0.34636157751083374,-1.822554588317871,-1.5870182514190674,-0.9792371988296509,-0.2771056294441223,-3.4887828826904297,0.16184262931346893,0.11151053011417389,0.016441740095615387,0.4298795163631439,-0.012944431975483894,-2.3875114917755127,0.1880328208208084,-0.6474562883377075,-2.384657621383667,0.10586823523044586,0.09706966578960419,2.174907922744751,0.2628093659877777,-0.39121437072753906,0.8147315382957458,-0.21277876198291779,-0.3848346173763275,2.1808743476867676,-0.6166099309921265,1.595718502998352,0.0595792680978775,-0.6556687951087952,-1.1998558044433594,-1.393308401107788,0.17007943987846375,0.4996064305305481,0.14873987436294556,0.3305904269218445,0.3763549327850342,2.4247405529022217,-0.1099848523736,-0.4249989688396454,-1.2989078760147095,-0.6244494318962097,-0.6966514587402344,-3.378746509552002,-0.09526723623275757,0.9617002606391907,0.18756191432476044],"summaryQueries":[-1.3059139251708984,0.4513107240200043,-2.322615385055542,-0.4083015024662018,0.5291218757629395,-0.4556257128715515,-1.1942349672317505,0.32890892028808594,-0.21246710419654846,0.02615520730614662,0.20038092136383057,-0.6428561210632324,-0.34424054622650146,-0.26338937878608704,-0.0962071642279625,-0.018075427040457726,1.3589818477630615,-0.06518024206161499,-0.22449712455272675,0.1584227979183197,-0.4284190237522125,-0.6464412808418274,-0.17804966866970062,-0.6673154830932617],"supportedAOSamples":[4,8],"supportedDenoiseSamples":[2,8],"tapCountFeature":false,"tapEncoder":"linear-relu","tapFeatureInverseStandardDeviation":[0.8376936316490173,0.8167747855186462,2.484034538269043,10.07677173614502,0.11785588413476944],"tapFeatureMean":[0.46911320090293884,0.15568889677524567,0.8032788038253784,0.9206308126449585,1.809395432472229],"tapFeatureVersion":5,"tapInputBias":[0.5654292702674866,0.7262413501739502,-1.026995301246643,-0.14545153081417084,0.08620049804449081,-0.32537832856178284],"tapInputWeights":[0.017292853444814682,0.769314169883728,-0.2591651678085327,-0.15575125813484192,0.7818280458450317,-0.8210893869400024,0.4458440840244293,-0.06454126536846161,0.030049528926610947,-0.8847028017044067,-0.10588371008634567,-7.126821517944336,0.036367520689964294,0.034571573138237,-1.8666346073150635,-2.680792808532715,2.527808666229248,0.06735005229711533,-0.004615016747266054,1.3495070934295654,-0.0020523848943412304,-2.1540005207061768,-0.04858970269560814,-0.7296149730682373,-1.3557016849517822,-1.03042733669281,-0.8479847311973572,-0.07003267109394073,-0.9329867959022522,-2.451733350753784],"tokenWidth":6,"valueProjectionWeights":[0.8635621070861816,-0.3634067177772522,1.4282466173171997,-0.16784507036209106,0.8722880482673645,-0.7474117279052734,-1.572554349899292,0.011807848699390888,0.14296934008598328,0.8244637250900269,-0.1024855449795723,0.3010793924331665,0.21295760571956635,-0.36780381202697754,1.778749942779541,0.27103766798973083,-0.1235288754105568,0.37399497628211975,1.1257693767547607,-0.9169410467147827,3.380439043045044,0.12439541518688202,-0.1989397555589676,-0.15462400019168854,1.5927190780639648,0.41355714201927185,-0.569654643535614,0.8420050144195557,-0.8163355588912964,0.333870530128479,1.0588184595108032,-1.1987265348434448,0.4775378108024597,-0.05230499058961868,1.1195310354232788,-0.7227171063423157],"viewFeatures":true}`);var bs={};bs=JSON.parse(`{"aoCountFeature":false,"architecture":"attention-v3-pilot","attention":"softmax","dynamicQueries":true,"formatVersion":5,"globalBias":[0.3415367603302002,0.4082188010215759,-0.16684558987617493,-0.09623096138238907,0.40162110328674316,0.6870759725570679],"globalFeatureInverseStandardDeviation":[14.32778263092041,1.884121298789978,1.652080774307251,3.365184783935547,3.1075286865234375,4.699100494384766],"globalFeatureMean":[0.9555400013923645,-0.5114423036575317,0.04568067193031311,0.001569038606248796,0.5547776818275452,0.6745914220809937],"globalWeights":[-0.22830034792423248,-0.051094744354486465,-0.344512015581131,0.007089327555149794,-0.043348051607608795,-0.09276396036148071,-0.05486375093460083,0.18106424808502197,0.1694583147764206,-0.023197153583168983,0.09547806531190872,0.05922706425189972,-0.15566955506801605,0.0845736637711525,0.11941134184598923,-0.01296475250273943,-0.09078185260295868,-0.4673057794570923,-0.07078322023153305,0.03164277970790863,0.02300436422228813,0.007936311885714531,0.031124748289585114,0.6225715279579163,0.1750756949186325,0.10866374522447586,0.08524356782436371,0.00658439751714468,-0.0668456107378006,-0.13015305995941162,0.3342185914516449,0.1907544583082199,0.20439626276493073,-0.018428325653076172,0.18159537017345428,0.22900885343551636],"halfResolution":true,"headBias":[-0.11416810005903244,0.07964055985212326,-0.06806863099336624,0.0038501343224197626,0.040354009717702866,0.06674038618803024],"headWeights":[-0.4640994369983673,0.018926702439785004,-0.13533449172973633,-0.22938643395900726,0.009525771252810955,-0.3001689016819,0.02202548086643219,0.2453767955303192,0.2933403551578522,0.24952922761440277,-0.7516289949417114,-0.01392917800694704,0.9657450914382935,1.0238590240478516,-0.36432692408561707,-0.06545613706111908,-0.16991490125656128,-0.4894498586654663,-0.3495199680328369,-0.6644460558891296,0.053451452404260635,-0.14739912748336792,0.14740459620952606,1.1581701040267944,-0.9495205879211426,0.30856919288635254,-0.8731852769851685,-0.5671781897544861,0.13287201523780823,-0.2512269616127014,1.2776426076889038,-0.07583127170801163,0.8658038973808289,0.6850570440292358,-0.47873616218566895,0.5940101146697998,-0.3332737684249878,0.5447549819946289,-0.559345543384552,-0.4433456063270569,-0.08191245049238205,-0.4857386350631714,0.235487699508667,-0.7909494042396545,0.661185622215271,-0.09463835507631302,0.4860266149044037,0.06314943730831146,-0.9830819964408875,0.06097106263041496,-0.3883771300315857,-1.0524128675460815,-0.0041238171979784966,-0.5205481052398682,-0.12415190041065216,0.1452372521162033,0.023789944127202034,1.2265452146530151,-0.43104827404022217,-0.2516288161277771,0.15755632519721985,0.11786606907844543,0.20667603611946106,-1.383582353591919,-0.1548992246389389,-0.26000967621803284,0.9690282940864563,-0.5563746094703674,0.43293341994285583,0.9071518778800964,0.69586580991745,0.49070027470588684,0.7428987622261047,-0.08652815222740173,0.7734517455101013,0.4622238278388977,-0.40358197689056396,-0.156002014875412,-0.7825685739517212,-0.23884020745754242,-0.5168832540512085,-0.5263991355895996,0.47761040925979614,0.6888848543167114,1.8525972366333008,0.40238267183303833,-0.10582409799098969,-1.480552315711975,1.047361135482788,-0.19110719859600067,-1.2935211658477783,0.14398373663425446,-0.24178177118301392,0.9450215101242065,-1.0469677448272705,-0.36496612429618835,0.15291893482208252,-0.23055820167064667,0.32076141238212585,-0.0033461370039731264,0.08584912866353989,-0.028479479253292084,-0.7471737265586853,-0.05064994469285011,0.3379823863506317,-0.25828948616981506,-0.6537284851074219,-0.694736123085022,0.4832485318183899,0.840389609336853,-0.45775526762008667,0.10633621364831924,-0.06729532778263092,-0.48524561524391174,0.08653950691223145,-0.44572219252586365,-0.10908707976341248,-0.03414439037442207,0.4199244976043701,1.0342738628387451,0.7314791679382324,-0.13269861042499542,0.4169081747531891,0.5329394340515137,0.0542592778801918,0.1498338282108307,-1.1465983390808105,0.09329517930746078,-0.9296138286590576,-1.5018470287322998,0.35964053869247437,-0.13306088745594025,0.21683169901371002,0.001978742890059948,-0.003005517413839698,0.08595708012580872,0.10927268117666245,0.14567796885967255,0.4596860706806183,-0.017128631472587585,0.4522404074668884,0.40431687235832214,-0.2267376035451889,-0.15480786561965942],"headWidth":6,"keyProjectionWeights":[1.0743968486785889,-0.31522753834724426,-0.13789422810077667,-0.6588653326034546,-0.07561295479536057,-0.9335454702377319,-0.01487213745713234,-1.3802809715270996,0.8195410370826721,1.102952241897583,-0.8498378396034241,0.706190288066864,-1.966288447380066,1.1210136413574219,-0.5516120791435242,-1.0897433757781982,1.0223802328109741,-1.3140889406204224,0.20167534053325653,0.9976780414581299,0.4491519331932068,-0.40820834040641785,0.8151915669441223,-0.7031775116920471,-0.23721280694007874,0.008917578496038914,-1.076572060585022,0.03306635841727257,-0.2085762768983841,-0.43795111775398254,0.09096845239400864,0.8193746209144592,0.09645097702741623,-0.5284878015518188,-0.6070249676704407,0.952181339263916],"name":"halfres-r24-w6-10m","outputBias":-0.001141887973062694,"outputWeights":[-0.08033348619937897,-0.11312445253133774,0.05444560572504997,0.05276890844106674,-0.06606808304786682,0.07891061902046204],"queryCount":4,"queryFromFirstPassAO":true,"queryProjectionWeights":[-0.8364990949630737,-3.0233566761016846,-0.3442854583263397,-1.083615779876709,1.6908210515975952,-0.9886903166770935,1.1950870752334595,0.6742460131645203,-0.6858260035514832,1.6143404245376587,3.0980851650238037,4.898868560791016,0.5032519102096558,-2.0328736305236816,0.0007768122013658285,-0.1973840743303299,2.993817090988159,-0.18793244659900665,-0.6154602766036987,-1.5944818258285522,0.3907843828201294,2.5655364990234375,-1.063948631286621,1.5036771297454834,-1.1844741106033325,-1.8838146924972534,0.6615119576454163,0.5850620269775391,-3.0083751678466797,0.9452061057090759,1.6498812437057495,-0.04793442785739899,-0.6147639155387878,-4.572556018829346,5.464226722717285,1.0062377452850342,0.6215742826461792,-0.7856212854385376,0.41761279106140137,0.1742991805076599,-1.1416757106781006,0.5232507586479187,1.8533458709716797,-0.46134254336357117,-0.436107337474823,0.508152186870575,2.248513698577881,1.1985458135604858,0.44868004322052,-0.4089008867740631,0.447164386510849,0.03767639771103859,0.8541422486305237,0.5278031826019287,0.561639130115509,-1.3058439493179321,0.24192160367965698,0.24033910036087036,0.5725159645080566,1.3959643840789795,-1.3122018575668335,0.684934675693512,0.3693007230758667,-0.02337006852030754,-0.002009764313697815,0.2245292216539383,1.8006508350372314,-0.9181729555130005,0.7256668210029602,-0.5521589517593384,-0.770067572593689,0.5162780284881592,-0.0628119558095932,-0.3567149341106415,0.4567009210586548,-0.09375373274087906,-1.1909592151641846,0.2829681932926178,0.3646962642669678,-0.35244184732437134,-0.7048134803771973,0.274361789226532,1.7396624088287354,0.9223706126213074,-0.07499420642852783,-0.06437613070011139,0.07612618058919907,-0.35587361454963684,-0.9122102856636047,0.38134026527404785,0.00507856672629714,-0.47192129492759705,-0.17764882743358612,-0.5668477416038513,1.3999978303909302,0.4975797235965729,-0.2864972651004791,0.28085026144981384,0.1488514244556427,-0.5350532531738281,-0.4610328674316406,0.3033447265625,1.2363266944885254,-0.5562520027160645,-0.666741132736206,-0.12524576485157013,0.530405580997467,0.3076270520687103,-0.25928106904029846,0.20386068522930145,0.11411076039075851,0.356564998626709,-1.474789023399353,-0.0022542462684214115,0.769967794418335,-0.21853111684322357,-0.16907602548599243,1.2655582427978516,2.348046064376831,0.9514631628990173,-0.002333088079467416,0.2552780508995056,0.07524729520082474,0.3060106039047241,-1.007356882095337,0.39073076844215393,-0.3431692123413086,-0.7208309769630432,-0.07652191072702408,0.8514524698257446,1.5842790603637695,0.7932853102684021,-0.49217814207077026,0.11068519949913025,0.4871797263622284,0.05158176273107529,1.0105245113372803,0.7907965779304504,-0.16744866967201233,0.20696884393692017,-1.7004191875457764,0.5724795460700989,-0.28956687450408936,-0.38299575448036194],"summaryQueries":[-0.6831215620040894,0.6311867833137512,-0.8240194320678711,-0.21020881831645966,0.37452322244644165,0.7811359763145447,-0.8128119111061096,-0.037001919001340866,0.6393308043479919,-0.30988550186157227,-0.293872594833374,-0.6090259552001953,-0.42756932973861694,0.12270799279212952,0.09413067996501923,0.13644303381443024,0.6673937439918518,-0.06420466303825378,-0.04550953954458237,0.7849200963973999,0.11615078151226044,-0.8335475325584412,-0.18970483541488647,-0.8479589223861694],"supportedAOSamples":[4,64],"supportedDenoiseSamples":[2,16],"tapCountFeature":false,"tapEncoder":"linear-relu","tapFeatureInverseStandardDeviation":[1.129726529121399,1.0906636714935303,3.25871205329895,13.365403175354004,0.169048473238945],"tapFeatureMean":[0.393989235162735,0.02706373855471611,0.8846182823181152,0.9539855718612671,0.9779379367828369],"tapFeatureVersion":5,"tapInputBias":[-0.05968135967850685,0.40128645300865173,0.3676106631755829,0.43632081151008606,0.2667112648487091,-0.28360697627067566],"tapInputWeights":[0.1367875188589096,-0.11661709100008011,-0.3707384467124939,-0.08733858168125153,1.951775312423706,-2.295248031616211,3.7642486095428467,-0.14622488617897034,0.2124585211277008,-1.09938383102417,0.27411553263664246,-0.9121370315551758,0.2122669517993927,0.15696923434734344,-4.478344917297363,-3.043544054031372,1.72374427318573,-0.17449459433555603,0.22755563259124756,-1.3451639413833618,0.16430269181728363,-0.37391841411590576,-0.014916449785232544,-0.625052809715271,-1.0245423316955566,-0.9597188234329224,1.5213099718093872,0.1632615476846695,-0.42775213718414307,-0.5722843408584595],"tokenWidth":6,"valueProjectionWeights":[-0.5791106224060059,-0.5383517742156982,-0.42644476890563965,0.8547752499580383,0.13658058643341064,-0.6452930569648743,-0.34030798077583313,0.16021066904067993,-1.0805267095565796,0.5308062434196472,0.2891160547733307,-0.295070081949234,-0.30386441946029663,0.5528252124786377,0.3455732464790344,-0.6142981648445129,-0.011208402924239635,-0.3313365876674652,1.2750017642974854,-0.15464529395103455,0.45798465609550476,0.015851326286792755,-1.2394341230392456,1.51675283908844,0.7760326862335205,-1.568787693977356,0.698053240776062,0.8221307992935181,-0.3420703709125519,0.5127549171447754,-0.6207800507545471,0.027017507702112198,0.4534338414669037,-0.22769692540168762,-0.43250134587287903,0.6465526223182678],"viewFeatures":true}`);var xs={};xs=JSON.parse(`{"aoCountFeature":true,"architecture":"attention-v3-pilot","attention":"softmax","dynamicQueries":true,"formatVersion":5,"globalBias":[-0.3198130428791046,0.4621964693069458,0.11979507654905319,-0.3362836241722107,-0.03246693313121796,0.36117494106292725],"globalFeatureInverseStandardDeviation":[13.75318431854248,1.9015464782714844,1.5972281694412231,3.3482253551483154,3.1128716468811035,4.714102745056152,2.82527494430542],"globalFeatureMean":[0.9555054903030396,-0.5014526844024658,0.02391631156206131,0.002844449831172824,0.5547052025794983,0.6744586825370789,2.4688093662261963],"globalWeights":[-0.011659174226224422,0.03575826436281204,0.0659068375825882,-0.005945529788732529,0.09485199302434921,0.7067717909812927,-0.013656503520905972,0.10924661159515381,-0.0021182671189308167,0.0011400303337723017,-0.0005970761412754655,-0.014494558796286583,-0.05558965355157852,-0.009519142098724842,0.13093283772468567,-0.0008799858624115586,-0.06892896443605423,0.006082552019506693,-0.021069327369332314,-0.008815400302410126,-0.031907256692647934,1.0449752807617188,-0.06077992171049118,0.018840966746211052,-0.0030590512324124575,-0.02545272558927536,-0.06604462116956711,-0.01738095097243786,-0.3082149922847748,-0.12470187246799469,-0.3938072621822357,-0.006867499090731144,-0.0894615650177002,-0.1576204150915146,-0.06304008513689041,-0.02727997489273548,-0.09531105309724808,0.16344937682151794,-0.0011814470635727048,-0.11285676062107086,-0.20248013734817505,0.007925343699753284],"halfResolution":true,"headBias":[-0.005491150077432394,0.09067370742559433,0.38472336530685425,0.3219999670982361,-0.3463800251483917,0.1648607850074768],"headWeights":[0.12697002291679382,1.486151933670044,-0.6321180462837219,1.0358647108078003,0.19681382179260254,1.0987634658813477,-2.400468349456787,2.185788869857788,0.3948235809803009,-0.07627931237220764,1.1911675930023193,2.200221300125122,0.6626771092414856,-0.37286797165870667,-1.6102510690689087,0.040450505912303925,-0.7545972466468811,-2.2289867401123047,1.1527806520462036,-0.26928940415382385,0.6136049032211304,-1.1754579544067383,-0.4376399517059326,-0.5459316372871399,0.0010903991060331464,0.6588382124900818,-0.34718120098114014,-0.37239518761634827,0.024124285206198692,0.6609070301055908,-0.710561990737915,0.21747325360774994,0.6900713443756104,0.4795707166194916,0.3859097361564636,0.06570284813642502,0.3022500276565552,0.011044642888009548,-0.07519306242465973,-0.217575803399086,-0.7890531420707703,-0.7999507188796997,0.5893385410308838,-0.840714693069458,-0.12399818748235703,0.07027088850736618,0.12362434715032578,0.1724563091993332,-0.16638433933258057,0.479497492313385,-0.1266680806875229,0.07807710021734238,0.19778770208358765,0.9826390147209167,0.0045632487162947655,-0.9945358037948608,0.4166831076145172,-0.6617562174797058,0.435362845659256,-0.4251214265823364,0.042026881128549576,1.0004266500473022,-0.42482319474220276,0.10521756112575531,-0.6241959929466248,-0.08027149736881256,-0.029701415449380875,-0.001538985874503851,-0.032443657517433167,0.20462368428707123,0.01400839164853096,-0.07756165415048599,-0.35733434557914734,-0.07182656973600388,-0.03510478883981705,-0.03367917984724045,-0.6418298482894897,-0.16706225275993347,0.009849101305007935,0.7374500632286072,-1.7371770143508911,-0.9573900103569031,-1.595025897026062,-0.32510197162628174,0.21796202659606934,-0.061913639307022095,-0.04327717050909996,0.4143458902835846,1.2904736995697021,0.38356146216392517,-0.568250834941864,0.1093679741024971,0.6875637173652649,-0.020610814914107323,0.5238576531410217,0.7289501428604126,-0.09038779139518738,0.7243658900260925,-0.5790347456932068,-0.05818081647157669,-0.21121671795845032,0.2240002304315567,-0.5271614193916321,-0.6503554582595825,0.13784991204738617,0.083452507853508,0.20016145706176758,0.17993955314159393,0.08826418966054916,0.4003436863422394,-0.104472815990448,-0.17553770542144775,-0.38760995864868164,0.03262068331241608,0.8973648548126221,-0.4956895112991333,0.23113630712032318,0.2059357762336731,0.16896586120128632,-0.4677483141422272,0.21322685480117798,-0.19283628463745117,0.4886004626750946,0.2877121567726135,0.229716956615448,-0.4374759793281555,0.43165263533592224,-0.14368227124214172,-0.8074246048927307,0.03832073509693146,0.8028852343559265,-0.4065983295440674,-0.9018722772598267,0.5889996290206909,1.1141420602798462,-0.8406279683113098,-0.581637442111969,1.268032431602478,0.21262231469154358,-0.0448884479701519,-0.5887182354927063,0.20177946984767914,-0.4357456862926483,-0.7045614123344421],"headWidth":6,"keyProjectionWeights":[0.3196025788784027,0.41115787625312805,0.5520728826522827,1.5160213708877563,-0.1650206744670868,-0.6802523136138916,-0.6249227523803711,-0.8044249415397644,0.8723970651626587,-0.1537444293498993,0.978257954120636,0.5356707572937012,0.38293805718421936,-0.7429642081260681,-0.14657729864120483,-0.8046625256538391,0.5713147521018982,-1.272758960723877,-0.8102282881736755,0.2579136788845062,1.8006619215011597,-3.361179828643799,-0.12005804479122162,-0.5009894967079163,-1.1810256242752075,-0.3583584427833557,-0.0739733874797821,0.15955999493598938,0.40309274196624756,-0.37445375323295593,0.3187107741832733,0.6644556522369385,-0.07355386018753052,-1.1062809228897095,0.08947483450174332,0.08639319241046906],"name":"halfres-lowend-ao4-8-taps2-8-r24-w6-10m","outputBias":-0.008064254187047482,"outputWeights":[0.05921441689133644,-0.11912118643522263,0.12144560366868973,0.07663485407829285,-0.15401549637317657,0.08530080318450928],"queryCount":4,"queryFromFirstPassAO":true,"queryProjectionWeights":[0.9439855813980103,0.2634672522544861,-2.798868179321289,1.28986394405365,0.015298767015337944,-1.0957112312316895,0.22253455221652985,-0.9855132102966309,-0.11677511036396027,-0.7050121426582336,-0.5463969111442566,0.36258527636528015,0.404987096786499,0.8095003366470337,-0.3161497712135315,1.5516482591629028,0.3189839720726013,-0.519627571105957,-0.43169212341308594,-2.062901020050049,2.0220491886138916,-2.6193349361419678,-0.5738628506660461,-0.007839156314730644,0.20730368793010712,0.3266517221927643,1.0123913288116455,1.2757887840270996,0.7285013794898987,-1.5216072797775269,-0.18242749571800232,-0.1601787954568863,-0.3352344334125519,1.1276977062225342,0.22801077365875244,-0.19539566338062286,-0.14803293347358704,-2.357962131500244,-2.9891157150268555,0.5116599202156067,-0.505539059638977,-0.28880056738853455,0.14494404196739197,-0.9457935690879822,-2.6363792419433594,-0.03499924764037132,-0.20277877151966095,-0.40832045674324036,0.7324828505516052,0.5909420251846313,0.05086839199066162,0.7301332354545593,0.4303695857524872,0.016722282394766808,-0.8610791563987732,-1.8339946269989014,1.310667634010315,-1.5207628011703491,-0.009985758922994137,0.4485096335411072,-0.04359700158238411,-0.6340705156326294,2.8351168632507324,-0.012090243399143219,0.48313698172569275,-0.5672005414962769,0.2623421251773834,-1.9412641525268555,-4.415369033813477,1.308350920677185,0.34898725152015686,-1.304937720298767,-0.7426295876502991,0.9071046113967896,1.6402188539505005,-0.8991245031356812,-0.5255399346351624,0.2967768609523773,0.17994362115859985,1.6290701627731323,-1.4749226570129395,-0.3682224154472351,0.053420890122652054,-0.5845384001731873,0.8563029170036316,-1.2358616590499878,-0.5046566724777222,0.7880385518074036,0.25138530135154724,0.05738065391778946,-0.46602511405944824,-0.43377381563186646,0.24630382657051086,-0.9830443859100342,0.1665915995836258,0.6318179965019226,-0.5698667168617249,-1.0392647981643677,1.8079851865768433,0.24400252103805542,0.3969854414463043,0.0694936141371727,-0.2979617416858673,-0.1347111314535141,0.014600541442632675,0.20383712649345398,0.4279293417930603,-0.056503064930438995,-0.12996114790439606,-1.782130241394043,-0.10443630814552307,1.2110345363616943,-0.0820847675204277,-0.36476296186447144,0.39254459738731384,0.09328363090753555,-2.6527786254882812,0.05625227466225624,0.027634616941213608,-1.1020320653915405,0.29280638694763184,0.6204910278320312,-1.8372011184692383,0.5345343947410583,0.11145419627428055,0.40972527861595154,0.26381367444992065,0.40174195170402527,0.5196073651313782,-1.3149847984313965,0.133244127035141,-0.14544466137886047,0.18221737444400787,-0.2907179594039917,2.59808611869812,1.2028559446334839,0.16173136234283447,-0.04112636297941208,-0.577499508857727,-0.349185585975647,0.9895521998405457,0.07286140322685242,0.13262540102005005,0.728203296661377],"summaryQueries":[-0.6004841923713684,0.4441118538379669,-0.5248870849609375,-0.4831331670284271,0.3529265820980072,0.4784294664859772,-0.26624274253845215,0.47364991903305054,0.20335544645786285,-0.34292635321617126,0.2609531283378601,-0.9677605628967285,-0.5737055540084839,0.28534114360809326,0.161922886967659,0.3595702052116394,0.8298744559288025,-0.25901392102241516,-0.26474785804748535,0.6882280111312866,0.2539561688899994,-0.7672181725502014,-0.335147887468338,-0.7452542185783386],"supportedAOSamples":[4,8],"supportedDenoiseSamples":[2,8],"tapCountFeature":false,"tapEncoder":"linear-relu","tapFeatureInverseStandardDeviation":[1.1515717506408691,1.0871944427490234,3.143930435180664,12.819302558898926,0.16889989376068115],"tapFeatureMean":[0.4169483482837677,0.027962181717157364,0.8749999403953552,0.9536586403846741,1.0255751609802246],"tapFeatureVersion":5,"tapInputBias":[0.19159507751464844,0.6269030570983887,0.6338620781898499,0.5564900636672974,0.35316258668899536,-0.2602163851261139],"tapInputWeights":[0.896274209022522,-6.723811626434326,-0.5586385726928711,0.18324045836925507,1.0927767753601074,0.07140769809484482,5.00568151473999,-0.27998945116996765,-0.13933396339416504,1.2269103527069092,0.6970008611679077,-5.501674175262451,0.18685966730117798,0.044365085661411285,-1.9498289823532104,0.12290377169847488,-0.9575690627098083,0.41391539573669434,0.32891175150871277,-1.7544350624084473,-3.2326886653900146,5.646435737609863,-0.16970933973789215,-0.040028393268585205,-1.3030297756195068,-5.924145221710205,-0.22688867151737213,-0.05720207467675209,0.27684393525123596,-2.4887847900390625],"tokenWidth":6,"valueProjectionWeights":[-0.17890113592147827,0.035887137055397034,-0.6631529331207275,0.7090420126914978,0.5978066325187683,-0.21369442343711853,-0.248879536986351,-0.4442882537841797,-0.3240104913711548,-0.08670275658369064,0.12696222960948944,0.08949488401412964,-0.6833963990211487,0.1935519278049469,1.2395929098129272,-0.8060399889945984,-0.37402594089508057,-0.0259151142090559,-0.17773492634296417,0.5507774949073792,-0.18875859677791595,0.38419610261917114,-0.5286281704902649,0.39932018518447876,0.47954198718070984,-0.21882106363773346,-0.3402658998966217,0.9642471075057983,-0.10009662806987762,-0.1036665216088295,-0.06740610301494598,0.10254493355751038,-0.5368606448173523,0.5164257884025574,-0.0014515522634610534,-0.30093300342559814],"viewFeatures":true}`);var Ss=[ss(ys),ss(vs),ss(xs),ss(bs)],Cs=5,ws=6,Ts=e=>{let t=e.tokenWidth,n=e.queryCount*t,r=ws+ +!!e.aoCountFeature;return[[`tapInputWeights`,t*Cs],[`tapInputBias`,t],[`tapFeatureMean`,Cs],[`tapFeatureInverseStandardDeviation`,Cs],[`globalWeights`,t*r],[`globalBias`,t],[`globalFeatureMean`,r],[`globalFeatureInverseStandardDeviation`,r],[`summaryQueries`,n],[`queryProjectionWeights`,n*t],[`keyProjectionWeights`,t*t],[`valueProjectionWeights`,t*t],[`headWeights`,e.headWidth*n],[`headBias`,e.headWidth],[`outputWeights`,e.headWidth]]},Es=e=>e?.length===2&&e.every(Number.isInteger)&&e[0]>=1&&e[0]<=e[1];for(let e of Ss)if(e.architecture!==`attention-v3-pilot`||e.formatVersion!==5||e.halfResolution!==void 0&&typeof e.halfResolution!=`boolean`||!Es(e.supportedAOSamples)||!Es(e.supportedDenoiseSamples)||e.supportedDenoiseSamples[1]>16||!e.dynamicQueries||!e.queryFromFirstPassAO||!e.viewFeatures||e.tapCountFeature||e.tapFeatureVersion!==5||e.tapEncoder!==`linear-relu`||e.attention!==`softmax`||![e.tokenWidth,e.queryCount,e.headWidth].every(e=>Number.isInteger(e)&&e>0)||!Number.isFinite(e.outputBias)||Ts(e).some(([t,n])=>e[t]?.length!==n||e[t].some(e=>!Number.isFinite(e))))throw Error(`The bundled N8AO neural denoise model ${e.name} has an unsupported layout.`);var Ds=([e,t],n)=>n>=e&&n<=t,Os=(e,t,n=!1)=>Ss.find(r=>!!r.halfResolution==!!n&&Ds(r.supportedAOSamples,e)&&Ds(r.supportedDenoiseSamples,t))??null,ks=e=>{if(!Number.isFinite(e))throw Error(`The bundled N8AO neural model contains a non-finite value.`);if(e===0)return`0.0`;let t=Math.fround(e).toPrecision(9).replace(/\.?0+(e|$)/,`$1`);return/[.eE]/.test(t)?t:`${t}.0`},As=(e,t)=>e===0?null:`${ks(e)} * ${t}`,js=e=>e===0?null:ks(e),Ms=e=>e.filter(Boolean).join(` + `)||`0.0`,Ns=e=>Array.from({length:e},(e,t)=>t),Ps=(e,t,n,r,i,a,o=[])=>{let s=a+o.length;return Ns(i).map(i=>{let c=t[i],l=Ns(s).map(t=>{let a=e[i*s+t]*r[t];return c-=a*n[t],a});return o.forEach((e,t)=>{c+=l[a+t]*e}),{offset:c,coefficients:l.slice(0,a)}})},Fs=(e,t,n)=>`
    void ${e}(float raw[${n}], out float token[NEURAL_TOKEN_WIDTH]) {
${t.map(({offset:e,coefficients:t},n)=>`        token[${n}] = max(${Ms([js(e),...t.map((e,t)=>As(e,`raw[${t}]`))])}, 0.0);`).join(`
`)}
    }
`,Is=e=>`float[${e}](${Array(e).fill(`0.0`).join(`, `)})`,Ls=(e,t)=>{let n=e.tokenWidth,r=e.queryCount,i=e.headWidth,a=r*n,o=Fs(`neuralEncodeTap`,Ps(e.tapInputWeights,e.tapInputBias,e.tapFeatureMean,e.tapFeatureInverseStandardDeviation,n,Cs),Cs),s=Fs(`neuralEncodeCenter`,Ps(e.globalWeights,e.globalBias,e.globalFeatureMean,e.globalFeatureInverseStandardDeviation,n,ws,e.aoCountFeature?[Math.log2(t)]:[]),ws),c=1/Math.sqrt(n),l=(t,r)=>e.keyProjectionWeights[t*n+r],u=(t,r)=>e.valueProjectionWeights[t*n+r],d=(t,r)=>{let i=Math.floor(t/n),a=t%n;return c*Ns(n).reduce((t,o)=>t+l(o,a)*e.queryProjectionWeights[(i*n+o)*n+r],0)},f=t=>{let r=Math.floor(t/n),i=t%n;return c*Ns(n).reduce((t,a)=>t+l(a,i)*e.summaryQueries[r*n+a],0)},p=(t,r)=>{let i=Math.floor(r/n),o=r%n;return Ns(n).reduce((r,s)=>r+e.headWeights[t*a+i*n+s]*u(s,o),0)},m=`
    void neuralMakeQueries(float token[NEURAL_TOKEN_WIDTH], out float queries[NEURAL_QUERY_WIDTH]) {
${Ns(a).map(e=>`        queries[${e}] = ${Ms([js(f(e)),...Ns(n).map(t=>As(d(e,t),`token[${t}]`))])};`).join(`
`)}
    }
`,h=`
    void neuralAttend(
        float token[NEURAL_TOKEN_WIDTH],
        float queries[NEURAL_QUERY_WIDTH],
        inout float summary[NEURAL_QUERY_WIDTH],
        inout float denominator[NEURAL_QUERY_COUNT]
    ) {
        float weight;
${Ns(r).map(e=>[`        weight = exp(min(${Ns(n).map(t=>`queries[${e*n+t}] * token[${t}]`).join(` + `)}, 60.0));`,`        denominator[${e}] += weight;`,...Ns(n).map(t=>`        summary[${e*n+t}] += weight * token[${t}];`)].join(`
`)).join(`
`)}
    }
`,g=`
    float neuralHead(float summary[NEURAL_QUERY_WIDTH], float denominator[NEURAL_QUERY_COUNT]) {
${Ns(r).map(e=>`        float inverseDenominator${e} = 1.0 / max(denominator[${e}], 1e-12);`).join(`
`)}
${Ns(i).map(t=>`        float head${t} = max(${Ms([js(e.headBias[t]),...Ns(a).map(e=>As(p(t,e),`summary[${e}] * inverseDenominator${Math.floor(e/n)}`))])}, 0.0);`).join(`
`)}
        return ${Ms([js(e.outputBias),...Ns(i).map(t=>As(e.outputWeights[t],`head${t}`))])};
    }
`;return[`
    #define NEURAL_TOKEN_WIDTH ${n}
    #define NEURAL_QUERY_COUNT ${r}
    #define NEURAL_QUERY_WIDTH ${a}
    #define NEURAL_ZERO_SUMMARY ${Is(a)}
    #define NEURAL_ZERO_DENOMINATOR ${Is(r)}
`,o,s,m,h,g].join(`
`)},Rs=new Map,zs=(e,t,n=!1)=>{let r=Os(e,t,n);if(!r)return null;let i=`${r.name}:${r.aoCountFeature?e:``}`;return Rs.has(i)||Rs.set(i,Ls(r,e)),Rs.get(i)},Bs=[Math.min(...Ss.map(e=>e.supportedAOSamples[0])),Math.max(...Ss.map(e=>e.supportedAOSamples[1]))],Vs=[Math.min(...Ss.map(e=>e.supportedDenoiseSamples[0])),Math.max(...Ss.map(e=>e.supportedDenoiseSamples[1]))],Hs={aoSamples:{range:Bs,fallback:16},denoiseSamples:{range:Vs,fallback:8},denoiseRadius:{range:[12,12],fallback:12},denoiseIterations:{range:[2,2],fallback:2}},Us=(e,t)=>{let[n,r]=Hs[e].range;return t>=n&&t<=r},Ws=(e,t)=>{if(!(e in Hs)||Us(e,t))return null;let[n,r]=Hs[e].range;return`[N8AO] ${e} ${n===r?`stays ${n}`:`is ${n}-${r}`} while neuralDenoise is on, so ${t} was ignored. Turn neuralDenoise off to change it.`},Gs=e=>{let t={};for(let[n,{fallback:r}]of Object.entries(Hs))Us(n,e[n])||(t[n]={from:e[n],to:r},e[n]=r);return t},Ks=(e,t)=>{for(let[n,{from:r,to:i}]of Object.entries(t))e[n]===i&&(e[n]=r)},qs=!1,Js=e=>{!e&&!qs&&(console.warn(`[N8AO] depthAwareUpsampling is always on; setting it to false does nothing.`),qs=!0)},Ys=e=>{let t=e.configuration,n=e.shouldUseNeuralDenoise(),r=t.denoiseIterations;return Object.freeze({aoSamples:t.aoSamples,resolution:t.halfRes?`half`:`full`,denoiser:r<=0?`none`:n?`neural`:`bilateral`,neuralModel:n?Os(t.aoSamples,t.denoiseSamples,t.halfRes).name:null,denoiseSamples:t.denoiseSamples,denoiseIterations:r,denoiseRadius:t.denoiseRadius*(t.halfRes&&n?2:1),upsampling:t.halfRes?n?`learned`:`depth-aware`:`none`,depthMips:e.depthMipsSupported})},Xs={};Xs=JSON.parse(`{"architecture":"upsample-attention","featureInverseStandardDeviation":[2.15287184715271,2.1782360076904297,1.764146089553833,2.1500561237335205,1.5223102569580078,1.5223102569580078],"featureMean":[0.2157563716173172,-0.009060523472726345,0.4620492160320282,0.2185668796300888,-0.00004641203850042075,-0.00017390046559739858],"features":["neighbour AO","signed log1p height / half-res pixel","log1p in-plane distance / half-res pixel","normal agreement (neighbour z rebuilt from x, y)","screen offset x (half-res pixels)","screen offset y (half-res pixels, image-down)"],"formatVersion":1,"headBias":[-0.49836212396621704,-0.43638864159584045,-0.3448403477668762,0.0033751260489225388],"headWeights":[-0.23859690129756927,-0.2528063654899597,0.22717684507369995,0.08138161152601242,-0.062013860791921616,-0.01890455186367035,0.2710539996623993,-0.27808088064193726,0.3076658844947815,-1.5691200494766235,0.026774078607559204,0.38608577847480774,-0.5885924100875854,-0.40551555156707764,-0.17834876477718353,-0.5946246981620789],"headWidth":4,"logitBias":0.08565108478069305,"logitWeights":[-3.3090972900390625,-1.2691282033920288,-1.1384304761886597,-1.8641293048858643],"name":"upsample-attn-4-4-rebuilt-z-9.6m","outputBias":0.0016174089396372437,"outputWeights":[0.04738158732652664,-0.06951392441987991,-0.3849789500236511,-0.11321425437927246],"tokenBias":[2.5444843769073486,1.410379409790039,0.4129602015018463,-0.38071635365486145],"tokenWeights":[0.3278087079524994,0.14286136627197266,0.2755000591278076,-1.5989429950714111,-0.02162809856235981,0.01151680201292038,-0.4501010775566101,-0.6712762117385864,0.30405083298683167,-0.4180987775325775,0.05493999272584915,-0.054325446486473083,0.28790152072906494,0.27217385172843933,-0.9258096814155579,-0.31214186549186707,0.06527978926897049,0.08434554189443588,0.8333116769790649,-0.9605820178985596,-0.5541027188301086,-0.638063371181488,-0.0674639567732811,0.020165318623185158],"tokenWidth":4,"trainedOn":"600 scenes at half resolution, 4-64 AO samples, 2-16 denoise samples, shipped neural denoisers"}`);var Zs=6,Qs=ss(Xs).tokenWidth,$s=ss(Xs).headWidth,ec=[[`featureMean`,Zs],[`featureInverseStandardDeviation`,Zs],[`tokenWeights`,Qs*Zs],[`tokenBias`,Qs],[`logitWeights`,Qs],[`headWeights`,$s*Qs],[`headBias`,$s],[`outputWeights`,$s]];if(ss(Xs).architecture!==`upsample-attention`||ss(Xs).formatVersion!==1||![Qs,$s].every(e=>Number.isInteger(e)&&e>0)||!Number.isFinite(ss(Xs).logitBias)||!Number.isFinite(ss(Xs).outputBias)||ec.some(([e,t])=>ss(Xs)[e]?.length!==t||ss(Xs)[e].some(e=>!Number.isFinite(e))))throw Error(`The bundled N8AO neural upsample model has an unsupported layout.`);var tc=e=>{if(e===0)return`0.0`;let t=Math.fround(e).toPrecision(9).replace(/\.?0+(e|$)/,`$1`);return/[.eE]/.test(t)?t:`${t}.0`},nc=(e,t)=>e===0?null:`${tc(e)} * ${t}`,rc=e=>e.filter(Boolean).join(` + `)||`0.0`,ic=e=>Array.from({length:e},(e,t)=>t),ac=ic(Qs).map(e=>{let t=ss(Xs).tokenBias[e],n=ic(Zs).map(n=>{let r=ss(Xs).tokenWeights[e*Zs+n]*ss(Xs).featureInverseStandardDeviation[n];return t-=r*ss(Xs).featureMean[n],r});return{offset:t,coefficients:n}}),oc=`
    float neuralUpsample(vec3 worldPos, vec3 normal) {
        ivec2 halfSize = textureSize(tDiffuse, 0);
        vec2 pixelCenter = vUv * resolution * 0.5;
        ivec2 base = min(ivec2(pixelCenter), halfSize - 1);
        // View-space width of one half-res pixel at this depth.
        float footprint = max(2.0 * abs(worldPos.z) * projectionMatrixInv[1][1] / float(halfSize.y), 1e-6);
        float total = 0.0;
        float blendedAO = 0.0;
        float summary[${Qs}] = ${(e=>`float[${e}](${Array(e).fill(`0.0`).join(`, `)})`)(Qs)};
        for (int y = -1; y <= 1; y++) {
            for (int x = -1; x <= 1; x++) {
                ivec2 p = clamp(base + ivec2(x, y), ivec2(0), halfSize - 1);
                vec4 sampleInfo = texelFetch(tDiffuse, p, 0);
                vec3 delta = getWorldPos(texelFetch(downsampledDepth, p, 0).x, (vec2(p) + 0.5) / vec2(halfSize))
                    - worldPos;
                float height = dot(delta, normal) / footprint;
                float inPlane = sqrt(max(dot(delta, delta) / (footprint * footprint) - height * height, 0.0));
                vec2 screen = vec2(p) + 0.5 - pixelCenter;
                vec2 normalXY = sampleInfo.gb * 2.0 - 1.0;
                vec3 sampleNormal = vec3(normalXY, sqrt(max(1.0 - dot(normalXY, normalXY), 0.0)));
                float f[${Zs}] = float[${Zs}](
                    sampleInfo.r,
                    sign(height) * log(1.0 + abs(height)),
                    log(1.0 + inPlane),
                    dot(normal, sampleNormal),
                    screen.x,
                    -screen.y
                );
${ac.map(({offset:e,coefficients:t},n)=>`                float token${n} = max(${rc([tc(e),...t.map((e,t)=>nc(e,`f[${t}]`))])}, 0.0);`).join(`
`)}
                // Logits stay small, so the softmax needs no running maximum; the clamp only
                // guards against overflow.
                float weight = exp(clamp(${rc([tc(ss(Xs).logitBias),...ic(Qs).map(e=>nc(ss(Xs).logitWeights[e],`token${e}`))])}, -60.0, 60.0));
                total += weight;
                blendedAO += weight * sampleInfo.r;
${ic(Qs).map(e=>`                summary[${e}] += weight * token${e};`).join(`
`)}
            }
        }
        float inverseTotal = 1.0 / total;
${ic($s).map(e=>`        float head${e} = max(${rc([tc(ss(Xs).headBias[e]),...ic(Qs).map(t=>nc(ss(Xs).headWeights[e*Qs+t],`summary[${t}] * inverseTotal`))])}, 0.0);`).join(`
`)}
        return clamp(blendedAO * inverseTotal + ${rc([tc(ss(Xs).outputBias),...ic($s).map(e=>nc(ss(Xs).outputWeights[e],`head${e}`))])}, 0.0, 1.0);
    }
`,sc={uniforms:{sceneDepth:{value:null},resolution:{value:new R},near:{value:.1},far:{value:1e3},viewMatrixInv:{value:new x},projectionMatrixInv:{value:new x},projMat:{value:new x},logDepth:{value:!1},ortho:{value:!1}},depthWrite:!1,depthTest:!1,vertexShader:`
    varying vec2 vUv;
    void main() {
        vUv = uv;
        gl_Position = vec4(position, 1);
    }`,fragmentShader:`
    uniform highp sampler2D sceneDepth;
    uniform vec2 resolution;
    uniform float near;
    uniform float far;
    uniform bool logDepth;
    uniform bool ortho;
    uniform mat4 viewMatrixInv;
    uniform mat4 projectionMatrixInv;
    uniform mat4 projMat;
    varying vec2 vUv;
    layout(location = 1) out vec4 gNormal;
    vec3 getWorldPosLog(vec3 posS) {
        vec2 uv = posS.xy;
        float z = posS.z;
        float nearZ =near;
        float farZ = far;
        float depth = pow(2.0, z * log2(farZ + 1.0)) - 1.0;
        float a = farZ / (farZ - nearZ);
        float b = farZ * nearZ / (nearZ - farZ);
        float linDepth = a + b / depth;
        vec4 clipVec = vec4(uv, linDepth, 1.0) * 2.0 - 1.0;
        vec4 wpos = projectionMatrixInv * clipVec;
        return wpos.xyz / wpos.w;
      }
      vec3 getWorldPos(float depth, vec2 coord) {
        if (logDepth && !ortho) {
          return getWorldPosLog(vec3(coord, depth));
        }
        if (ortho) {
          #ifdef REVERSEDEPTH
          float z = depth;
          #else
          float z = depth * 2. - 1.;
          #endif
          vec4 clipSpacePosition = vec4(coord * 2. - 1., z, 1.);
          vec4 viewSpacePosition = projectionMatrixInv * clipSpacePosition;
          viewSpacePosition.xyz /= viewSpacePosition.w;
          return viewSpacePosition.xyz;
        }
        vec2 ndc = coord * 2. - 1.;
        #ifdef REVERSEDEPTH
        float ndcZ = depth;
        #else
        float ndcZ = depth * 2. - 1.;
        #endif
        mat4 Q = projectionMatrixInv;
        vec3 view = vec3(Q[0][0] * ndc.x + Q[3][0], Q[1][1] * ndc.y + Q[3][1], Q[3][2]);
        float invW = 1. / (Q[2][3] * ndcZ + Q[3][3]);
        return view * invW;
    }
  
    vec3 computeNormal(vec3 worldPos, vec2 vUv) {
      ivec2 p = ivec2(vUv * resolution);
      float c0 = texelFetch(sceneDepth, p, 0).x;
      float l2 = texelFetch(sceneDepth, p - ivec2(2, 0), 0).x;
      float l1 = texelFetch(sceneDepth, p - ivec2(1, 0), 0).x;
      float r1 = texelFetch(sceneDepth, p + ivec2(1, 0), 0).x;
      float r2 = texelFetch(sceneDepth, p + ivec2(2, 0), 0).x;
      float b2 = texelFetch(sceneDepth, p - ivec2(0, 2), 0).x;
      float b1 = texelFetch(sceneDepth, p - ivec2(0, 1), 0).x;
      float t1 = texelFetch(sceneDepth, p + ivec2(0, 1), 0).x;
      float t2 = texelFetch(sceneDepth, p + ivec2(0, 2), 0).x;
  
      float dl = abs((2.0 * l1 - l2) - c0);
      float dr = abs((2.0 * r1 - r2) - c0);
      float db = abs((2.0 * b1 - b2) - c0);
      float dt = abs((2.0 * t1 - t2) - c0);
  
      vec3 ce = getWorldPos(c0, vUv).xyz;
  
      vec3 dpdx = (dl < dr) ? ce - getWorldPos(l1, (vUv - vec2(1.0 / resolution.x, 0.0))).xyz
                            : -ce + getWorldPos(r1, (vUv + vec2(1.0 / resolution.x, 0.0))).xyz;
      vec3 dpdy = (db < dt) ? ce - getWorldPos(b1, (vUv - vec2(0.0, 1.0 / resolution.y))).xyz
                            : -ce + getWorldPos(t1, (vUv + vec2(0.0, 1.0 / resolution.y))).xyz;
  
      return normalize(cross(dpdx, dpdy));
  }
    bool isBackgroundDepth(float depth) {
      #ifdef REVERSEDEPTH
        return depth == 0.0;
      #else
        return depth == 1.0;
      #endif
    }
    // Later passes rebuild each half-res pixel's position at the pixel's center, but the chosen
    // depth belongs to one of its four full-res samples. On sloped surfaces that puts the position
    // in front of or behind the surface, so the depth is moved along the sample's tangent plane to
    // the center.
    float depthAtCenter(float depth, vec3 position, vec3 normal) {
        if (isBackgroundDepth(depth)) {
            return depth;
        }
        // The center's view ray, through the point at the same depth.
        vec3 center = getWorldPos(depth, vUv);
        vec3 origin = ortho ? center : vec3(0.0);
        vec3 direction = ortho ? vec3(0.0, 0.0, -1.0) : center;
        float facing = dot(direction, normal);
        if (abs(facing) < 1e-6 * length(direction)) {
            return depth;
        }
        vec3 onPlane = origin + direction * (dot(position - origin, normal) / facing);
        // Near grazing angles the plane runs almost along the ray; keep the sample there.
        if (distance(onPlane, center) > 4.0 * distance(position, center)) {
            return depth;
        }
        float centerDepth;
        if (logDepth && !ortho) {
            centerDepth = log2(1.0 - onPlane.z) / log2(far + 1.0);
        } else {
            vec4 clip = projMat * vec4(onPlane, 1.0);
            #ifdef REVERSEDEPTH
            centerDepth = clip.z / clip.w;
            #else
            centerDepth = clip.z / clip.w * 0.5 + 0.5;
            #endif
        }
        // Never move a surface onto or past the near and far planes.
        return centerDepth > 0.0 && centerDepth < 1.0 ? centerDepth : depth;
    }
    void main() {
        vec2 uv = vUv - vec2(0.5) / resolution;
        vec2 pixelSize = vec2(1.0) / resolution;
        highp vec2[4] uvSamples;
        uvSamples[0] = uv;
        uvSamples[1] = uv + vec2(pixelSize.x, 0.0);
        uvSamples[2] = uv + vec2(0.0, pixelSize.y);
        uvSamples[3] = uv + pixelSize;
        float depth00 = texture2D(sceneDepth, uvSamples[0]).r;
        float depth10 = texture2D(sceneDepth, uvSamples[1]).r;
        float depth01 = texture2D(sceneDepth, uvSamples[2]).r;
        float depth11 = texture2D(sceneDepth, uvSamples[3]).r;
        float minDepth = min(min(depth00, depth10), min(depth01, depth11));
        float maxDepth = max(max(depth00, depth10), max(depth01, depth11));
        float targetDepth = minDepth;
        // Checkerboard pattern to avoid artifacts
        if (mod(gl_FragCoord.x + gl_FragCoord.y, 2.0) > 0.5) { 
            targetDepth = maxDepth;
        }
        int chosenIndex = 0;
        float[4] samples;
        samples[0] = depth00;
        samples[1] = depth10;
        samples[2] = depth01;
        samples[3] = depth11;
        for(int i = 0; i < 4; ++i) {
            if (samples[i] == targetDepth) {
                chosenIndex = i;
                break;
            }
        }
        vec3 chosenPos = getWorldPos(samples[chosenIndex], uvSamples[chosenIndex]);
        vec3 chosenNormal = computeNormal(chosenPos, uvSamples[chosenIndex]);
        gl_FragColor = vec4(depthAtCenter(samples[chosenIndex], chosenPos, chosenNormal), 0.0, 0.0, 1.0);
        gNormal = vec4(chosenNormal, 0.0);
    }`},cc=Uint8Array.from(atob(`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`),e=>e.charCodeAt(0)),lc=parseInt(`187`.replace(/\D+/g,``))>=162?class extends N{constructor(e=1,t=1,n=1,r={}){super(e,t,{...r,count:n}),this.isWebGLMultipleRenderTargets=!0}}:class extends N{constructor(e=1,t=1,n=1,r={}){super(e,t,r),this.isWebGLMultipleRenderTargets=!0;let i=this.texture;this.texture=[];for(let e=0;e<n;e++)this.texture[e]=i.clone(),this.texture[e].isRenderTargetTexture=!0}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.texture.length;r<i;r++)this.texture[r].image.width=e,this.texture[r].image.height=t,this.texture[r].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}copy(e){this.dispose(),this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.texture.length=0;for(let t=0,n=e.texture.length;t<n;t++)this.texture[t]=e.texture[t].clone(),this.texture[t].isRenderTargetTexture=!0;return this}};function uc(e,t,n){if(t.getQueryParameter(e,t.QUERY_RESULT_AVAILABLE)){let r=t.getQueryParameter(e,t.QUERY_RESULT)/1e6;n.lastTime=n.lastTime===0?r:n.timeRollingAverage*n.lastTime+(1-n.timeRollingAverage)*r}else setTimeout(()=>{uc(e,t,n)},1)}var dc=class extends Fe{constructor(e,t,r=512,i=512){super(),this.width=Math.floor(r),this.height=Math.floor(i),this.clear=!0,this._neuralReplaced={},this.camera=t,this.scene=e,this.autosetGamma=!0,this.configuration=new Proxy({aoSamples:16,aoRadius:5,aoTones:0,denoiseSamples:8,denoiseRadius:12,distanceFalloff:1,intensity:5,denoiseIterations:2,renderMode:0,biasOffset:0,biasMultiplier:0,color:new B(0,0,0),gammaCorrection:!0,depthBufferType:fc.Default,screenSpaceRadius:!1,halfRes:!1,depthAwareUpsampling:!0,colorMultiply:!0,transparencyAware:!1,accumulate:!1,neuralDenoise:!1},{set:(e,t,n)=>{if(t===`depthAwareUpsampling`)return Js(n),!0;let r=e.neuralDenoise?Ws(t,n):null;if(r)return console.error(r),!0;let i=e[t];if(e[t]=n,n.equals?n.equals(i)||this.firstFrame():i!==n&&this.firstFrame(),t===`aoSamples`&&i!==n&&(this.configureAOPass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),e.neuralDenoise&&this.configureDenoisePass(this.configuration.depthBufferType,this.camera.isOrthographicCamera)),t===`denoiseSamples`&&i!==n&&this.configureDenoisePass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),t===`neuralDenoise`&&i!==n){let t=e.aoSamples;n?this._neuralReplaced=Gs(e):(Ks(e,this._neuralReplaced),this._neuralReplaced={}),e.aoSamples!==t&&this.configureAOPass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),this.configureDenoisePass(this.configuration.depthBufferType,this.camera.isOrthographicCamera)}return t===`halfRes`&&i!==n&&(this.configureAOPass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),e.neuralDenoise&&this.configureDenoisePass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),this.configureHalfResTargets(),this.configureEffectCompositer(this.configuration.depthBufferType,this.camera.isOrthographicCamera),this.setSize(this.width,this.height)),t===`gammaCorrection`&&(this.autosetGamma=!1),t===`transparencyAware`&&i!==n&&(this.autoDetectTransparency=!1,this.configureTransparencyTarget()),!0}}),this.depthMipsSupported=!0,this.depthMipAtlas=new ms,this.samples=[],this.samplesDenoise=[],this.autoDetectTransparency=!0,this.frames=0,this.lastViewMatrix=new x,this.lastProjectionMatrix=new x,this.configureEffectCompositer(this.configuration.depthBufferType),this.configureSampleDependentPasses(),this.configureHalfResTargets(),this.detectTransparency(),this.configureTransparencyTarget(),this.copyQuad=new us(new T({uniforms:{tDiffuse:{value:null}},depthWrite:!1,vertexShader:`
            varying vec2 vUv;
            void main() {
                vUv = uv;
                gl_Position = vec4(position, 1);
            }
            `,fragmentShader:`
            uniform sampler2D tDiffuse;
            varying vec2 vUv;
            void main() {
                gl_FragColor = texture2D(tDiffuse, vUv);
            }
            `})),this.writeTargetInternal=new N(this.width,this.height,{minFilter:z,magFilter:z,depthBuffer:!1,format:b}),this.readTargetInternal=new N(this.width,this.height,{minFilter:z,magFilter:z,depthBuffer:!1,format:b}),this.outputTargetInternal=new N(this.width,this.height,{minFilter:z,magFilter:z,depthBuffer:!1}),this.accumulationRenderTarget=new N(this.width,this.height,{minFilter:z,magFilter:z,depthBuffer:!1,format:b,type:o,stencilBuffer:!1,depthBuffer:!1,alpha:!0}),this.accumulationQuad=new us(new T({uniforms:{frame:{value:0},tDiffuse:{value:null}},transparent:!0,opacity:1,vertexShader:`
             varying vec2 vUv;
             void main() {
                 vUv = uv;
                 gl_Position = vec4(position, 1);
             }`,fragmentShader:`
             uniform sampler2D tDiffuse;
             uniform float frame;
                varying vec2 vUv;
                void main() {
                    vec4 color = texture2D(tDiffuse, vUv);
                    gl_FragColor = vec4(color.rgb, 1.0 / (frame + 1.0));
                }
                `})),this.bluenoise=new a(cc,128,128),this.bluenoise.colorSpace=``,this.bluenoise.wrapS=v,this.bluenoise.wrapT=v,this.bluenoise.minFilter=n,this.bluenoise.magFilter=n,this.bluenoise.needsUpdate=!0,this.lastTime=0,this.timeRollingAverage=.99,this.needsDepthTexture=!0,this.needsSwap=!0,this._r=new R,this._c=new B}configureDepthDownsample(){let e={...sc};this.configuration.depthBufferType===fc.Reverse&&(e.fragmentShader=`#define REVERSEDEPTH
`+e.fragmentShader),this.depthDownsampleQuad?.dispose(),this.depthDownsampleQuad=new us(new T(e))}configureHalfResTargets(){this.firstFrame(),this.configuration.halfRes?(this.depthDownsampleTarget=new lc(Math.floor(this.width/2),Math.floor(this.height/2),2),this.depthDownsampleTarget.textures[0].format=p,this.depthDownsampleTarget.textures[0].type=he,this.depthDownsampleTarget.textures[0].minFilter=n,this.depthDownsampleTarget.textures[0].magFilter=n,this.depthDownsampleTarget.textures[0].depthBuffer=!1,this.depthDownsampleTarget.textures[1].format=b,this.depthDownsampleTarget.textures[1].type=o,this.depthDownsampleTarget.textures[1].minFilter=n,this.depthDownsampleTarget.textures[1].magFilter=n,this.depthDownsampleTarget.textures[1].depthBuffer=!1,this.configureDepthDownsample()):(this.depthDownsampleTarget&&=(this.depthDownsampleTarget.dispose(),null),this.depthDownsampleQuad&&=(this.depthDownsampleQuad.dispose(),null))}detectTransparency(){if(this.autoDetectTransparency){let e=!1;this.scene.traverse(t=>{t.material&&t.material.transparent&&(e=!0)}),e&&(this.configuration.transparencyAware=!0)}}configureTransparencyTarget(){this.configuration.transparencyAware?(this.transparencyRenderTargetDWFalse=new N(this.width,this.height,{minFilter:z,magFilter:n,type:o,format:b}),this.transparencyRenderTargetDWTrue=new N(this.width,this.height,{minFilter:z,magFilter:n,type:o,format:b}),this.transparencyRenderTargetDWTrue.depthTexture=new f(this.width,this.height,L),this.depthCopyPass=new us(new T({uniforms:{depthTexture:{value:this.depthTexture},reverseDepthBuffer:{value:this.configuration.depthBufferType===fc.Reverse}},vertexShader:`
            varying vec2 vUv;
            void main() {
                vUv = uv;
                gl_Position = vec4(position, 1);
            }`,fragmentShader:`
            uniform sampler2D depthTexture;
            uniform bool reverseDepthBuffer;
            varying vec2 vUv;
            void main() {
                if (reverseDepthBuffer) {
               float d = 1.0 - texture2D(depthTexture, vUv).r;
           
               d += 0.00001;
               gl_FragDepth = 1.0 - d;
            } else {
                float d = texture2D(depthTexture, vUv).r;
                d += 0.00001;
                gl_FragDepth = d;
            }
               gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
            }
            `}))):(this.transparencyRenderTargetDWFalse&&=(this.transparencyRenderTargetDWFalse.dispose(),null),this.transparencyRenderTargetDWTrue&&=(this.transparencyRenderTargetDWTrue.dispose(),null),this.depthCopyPass&&=(this.depthCopyPass.dispose(),null))}renderTransparency(e){let t=this.scene.background,n=e.getClearColor(new B),r=e.getClearAlpha(),i=new Map,a=e.autoClearDepth;this.scene.traverse(e=>{i.set(e,e.visible)}),this.scene.background=null,e.autoClearDepth=!1,e.setClearColor(new B(0,0,0),0),this.depthCopyPass.material.uniforms.depthTexture.value=this.depthTexture,this.depthCopyPass.material.uniforms.reverseDepthBuffer.value=this.configuration.depthBufferType===fc.Reverse,e.setRenderTarget(this.transparencyRenderTargetDWFalse),this.scene.traverse(e=>{e.material&&(e.visible=i.get(e)&&(e.material.transparent&&!e.material.depthWrite&&!e.userData.treatAsOpaque||!!e.userData.cannotReceiveAO))}),e.clear(!0,!0,!0),this.depthCopyPass.render(e),e.render(this.scene,this.camera),e.setRenderTarget(this.transparencyRenderTargetDWTrue),this.scene.traverse(e=>{e.material&&(e.visible=i.get(e)&&e.material.transparent&&e.material.depthWrite&&!e.userData.treatAsOpaque)}),e.clear(!0,!0,!0),this.depthCopyPass.render(e),e.render(this.scene,this.camera),this.scene.traverse(e=>{e.visible=i.get(e)}),e.setClearColor(n,r),this.scene.background=t,e.autoClearDepth=a}configureSampleDependentPasses(){this.configureAOPass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),this.configureDenoisePass(this.configuration.depthBufferType,this.camera.isOrthographicCamera)}configureAOPass(e=fc.Default,t=!1){this.firstFrame(),this.samples=this.generateHemisphereSamples(this.configuration.aoSamples);let n={...hs};n.fragmentShader=n.fragmentShader.replace(`16`,this.configuration.aoSamples).replace(`16.0`,this.configuration.aoSamples+`.0`),e===fc.Log?n.fragmentShader=`#define LOGDEPTH
`+n.fragmentShader:e===fc.Reverse&&(n.fragmentShader=`#define REVERSEDEPTH
`+n.fragmentShader),t&&(n.fragmentShader=`#define ORTHO
`+n.fragmentShader),this.configuration.halfRes&&(n.fragmentShader=`#define HALFRES
`+n.fragmentShader),this.depthMipsSupported&&(n.fragmentShader=`#define DEPTH_MIP
`+n.fragmentShader),this.effectShaderQuad?(this.effectShaderQuad.material.dispose(),this.effectShaderQuad.material=new T(n)):this.effectShaderQuad=new us(new T(n))}configureDenoisePass(e=fc.Default,t=!1){this.firstFrame(),this.samplesDenoise=this.generateDenoiseSamples(this.configuration.denoiseSamples,11);let n={..._s};n.fragmentShader=n.fragmentShader.replace(`__N8AO_DENOISE_SAMPLES__`,this.configuration.denoiseSamples);let r=this.configuration.neuralDenoise?zs(this.configuration.aoSamples,this.configuration.denoiseSamples,this.configuration.halfRes):null;e===fc.Log?n.fragmentShader=`#define LOGDEPTH
`+n.fragmentShader:e===fc.Reverse&&(n.fragmentShader=`#define REVERSEDEPTH
`+n.fragmentShader),t&&(n.fragmentShader=`#define ORTHO
`+n.fragmentShader),this.standardDenoiseMaterial&&this.standardDenoiseMaterial.dispose(),this.neuralDenoiseMaterial&&this.neuralDenoiseMaterial.dispose(),this.standardDenoiseMaterial=new T({...n,fragmentShader:n.fragmentShader.replace(`__N8AO_NEURAL_DENOISE__`,``)}),this.neuralDenoiseMaterial=r?new T({...n,glslVersion:w,fragmentShader:`#define NEURAL_DENOISE
layout(location = 0) out highp vec4 neuralFragColor;
#define gl_FragColor neuralFragColor
`+n.fragmentShader.replace(`__N8AO_NEURAL_DENOISE__`,r)}):null,this.poissonBlurQuad?this.poissonBlurQuad.material=this.standardDenoiseMaterial:this.poissonBlurQuad=new us(this.standardDenoiseMaterial)}shouldUseNeuralDenoise(){return!!this.configuration.neuralDenoise&&this.neuralDenoiseMaterial!==null}get effectiveConfiguration(){return Ys(this)}configureEffectCompositer(e=fc.Default,t=!1){this.firstFrame();let n={...gs};e===fc.Log?n.fragmentShader=`#define LOGDEPTH
`+n.fragmentShader:e===fc.Reverse&&(n.fragmentShader=`#define REVERSEDEPTH
`+n.fragmentShader),t&&(n.fragmentShader=`#define ORTHO
`+n.fragmentShader),this.configuration.halfRes&&(n.fragmentShader=`#define HALFRES
`+n.fragmentShader),this.standardCompositerMaterial?.dispose(),this.neuralCompositerMaterial?.dispose(),this.standardCompositerMaterial=new T({...n,fragmentShader:n.fragmentShader.replace(`__N8AO_NEURAL_UPSAMPLE__`,``)}),this.neuralCompositerMaterial=this.configuration.halfRes?new T({...n,fragmentShader:`#define NEURAL_UPSAMPLE
`+n.fragmentShader.replace(`__N8AO_NEURAL_UPSAMPLE__`,oc)}):null,this.effectCompositerQuad?this.effectCompositerQuad.material=this.standardCompositerMaterial:this.effectCompositerQuad=new us(this.standardCompositerMaterial)}generateHemisphereSamples(e){let t=[];for(let n=0;n<e;n++){let r=2.399963*n,i=Math.sqrt(n+.5)/Math.sqrt(e),a=i*Math.cos(r),o=i*Math.sin(r),s=Math.sqrt(1-(a*a+o*o));t.push(new q(a,o,s))}return t}generateDenoiseSamples(e,t){let n=2*Math.PI*t/e,r=1/e,i=r,a=[],o=r,s=0;for(let t=0;t<e;t++)a.push(new R(Math.cos(s),Math.sin(s)).multiplyScalar(o**.75)),o+=i,s+=n;return a}setSize(e,t){this.firstFrame(),this.width=Math.floor(e),this.height=Math.floor(t);let n=this.configuration.halfRes?Math.floor(this.width/2):this.width,r=this.configuration.halfRes?Math.floor(this.height/2):this.height;this.writeTargetInternal.setSize(n,r),this.readTargetInternal.setSize(n,r),this.accumulationRenderTarget.setSize(n,r),this.configuration.halfRes&&this.depthDownsampleTarget.setSize(n,r),this.configuration.transparencyAware&&(this.transparencyRenderTargetDWFalse.setSize(this.width,this.height),this.transparencyRenderTargetDWTrue.setSize(this.width,this.height)),this.outputTargetInternal.setSize(this.width,this.height)}setDepthTexture(e){this.depthTexture=e}firstFrame(){this.needsFrame=!0}render(e,t,n){let r=e.xr.enabled;e.xr.enabled=!1;let i=e.capabilities.reversedDepthBuffer===!0||e.capabilities.reverseDepthBuffer===!0?fc.Reverse:e.capabilities.logarithmicDepthBuffer?fc.Log:fc.Default;this.configuration.depthBufferType!==i&&(this.configuration.depthBufferType=i,this.configureAOPass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),this.configureDenoisePass(this.configuration.depthBufferType,this.camera.isOrthographicCamera),this.configureEffectCompositer(this.configuration.depthBufferType,this.camera.isOrthographicCamera),this.configuration.halfRes&&this.configureDepthDownsample());let a=e.extensions.has(`EXT_color_buffer_float`);this.depthMipsSupported!==a&&(this.depthMipsSupported=a,this.configureAOPass(this.configuration.depthBufferType,this.camera.isOrthographicCamera)),this.detectTransparency(),(t.texture.type!==this.outputTargetInternal.texture.type||t.texture.format!==this.outputTargetInternal.texture.format)&&(this.outputTargetInternal.texture.type=t.texture.type,this.outputTargetInternal.texture.format=t.texture.format,this.outputTargetInternal.texture.needsUpdate=!0),this.camera.updateMatrixWorld(),this.lastViewMatrix.equals(this.camera.matrixWorldInverse)&&this.lastProjectionMatrix.equals(this.camera.projectionMatrix)&&this.configuration.accumulate&&!this.needsFrame?this.frame++:(this.configuration.accumulate&&(e.setRenderTarget(this.accumulationRenderTarget),e.clear(!0,!0,!0)),this.frame=0,this.needsFrame=!1),this.lastViewMatrix.copy(this.camera.matrixWorldInverse),this.lastProjectionMatrix.copy(this.camera.projectionMatrix);let o,s,c;this.debugMode&&(o=e.getContext(),s=o.getExtension(`EXT_disjoint_timer_query_webgl2`),s===null&&(console.error(`EXT_disjoint_timer_query_webgl2 not available, disabling debug mode.`),this.debugMode=!1)),this.debugMode&&(c=o.createQuery(),o.beginQuery(s.TIME_ELAPSED_EXT,c)),this.configuration.transparencyAware&&this.renderTransparency(e),this._r.set(this.width,this.height);let l=this.configuration.aoRadius;if(this.configuration.halfRes&&this.configuration.screenSpaceRadius&&(l*=.5),this.frame<1024/this.configuration.aoSamples){if(this.configuration.halfRes&&(e.setRenderTarget(this.depthDownsampleTarget),this.depthDownsampleQuad.material.uniforms.sceneDepth.value=this.depthTexture,this.depthDownsampleQuad.material.uniforms.resolution.value=this._r,this.depthDownsampleQuad.material.uniforms.near.value=this.camera.near,this.depthDownsampleQuad.material.uniforms.far.value=this.camera.far,this.depthDownsampleQuad.material.uniforms.projectionMatrixInv.value=this.camera.projectionMatrixInverse,this.depthDownsampleQuad.material.uniforms.projMat.value=this.camera.projectionMatrix,this.depthDownsampleQuad.material.uniforms.viewMatrixInv.value=this.camera.matrixWorld,this.depthDownsampleQuad.material.uniforms.logDepth.value=this.configuration.depthBufferType===fc.Log,this.depthDownsampleQuad.material.uniforms.ortho.value=this.camera.isOrthographicCamera,this.depthDownsampleQuad.render(e)),this.depthMipsSupported){let t=this.configuration.halfRes?this.depthDownsampleTarget.textures[0]:this.depthTexture,n=this.configuration.halfRes?Math.floor(this._r.x/2):this._r.x,r=this.configuration.halfRes?Math.floor(this._r.y/2):this._r.y;this.depthMipAtlas.update(e,t,n,r),this.effectShaderQuad.material.uniforms.depthMipAtlas.value=this.depthMipAtlas.target.texture,this.effectShaderQuad.material.uniforms.depthMipLevels.value=this.depthMipAtlas.levels}this.effectShaderQuad.material.uniforms.sceneDiffuse.value=t.texture,this.effectShaderQuad.material.uniforms.sceneDepth.value=this.configuration.halfRes?this.depthDownsampleTarget.textures[0]:this.depthTexture,this.effectShaderQuad.material.uniforms.sceneNormal.value=this.configuration.halfRes?this.depthDownsampleTarget.textures[1]:null,this.effectShaderQuad.material.uniforms.projMat.value=this.camera.projectionMatrix,this.effectShaderQuad.material.uniforms.viewMat.value=this.camera.matrixWorldInverse,this.effectShaderQuad.material.uniforms.projViewMat.value=this.camera.projectionMatrix.clone().multiply(this.camera.matrixWorldInverse.clone()),this.effectShaderQuad.material.uniforms.projectionMatrixInv.value=this.camera.projectionMatrixInverse,this.effectShaderQuad.material.uniforms.viewMatrixInv.value=this.camera.matrixWorld,this.effectShaderQuad.material.uniforms.cameraPos.value=this.camera.getWorldPosition(new q),this.effectShaderQuad.material.uniforms.biasAdjustment.value=new R(this.configuration.biasOffset,this.configuration.biasMultiplier),this.effectShaderQuad.material.uniforms.resolution.value=this.configuration.halfRes?this._r.clone().multiplyScalar(.5).floor():this._r,this.effectShaderQuad.material.uniforms.time.value=performance.now()/1e3,this.effectShaderQuad.material.uniforms.samples.value=this.samples,this.effectShaderQuad.material.uniforms.bluenoise.value=this.bluenoise,this.effectShaderQuad.material.uniforms.radius.value=l,this.effectShaderQuad.material.uniforms.distanceFalloff.value=this.configuration.distanceFalloff,this.effectShaderQuad.material.uniforms.near.value=this.camera.near,this.effectShaderQuad.material.uniforms.far.value=this.camera.far,this.effectShaderQuad.material.uniforms.ortho.value=this.camera.isOrthographicCamera,this.effectShaderQuad.material.uniforms.screenSpaceRadius.value=this.configuration.screenSpaceRadius,this.effectShaderQuad.material.uniforms.frame.value=this.frame,e.setRenderTarget(this.writeTargetInternal),this.effectShaderQuad.render(e);let n=this.shouldUseNeuralDenoise();for(let t=0;t<this.configuration.denoiseIterations;t++)[this.writeTargetInternal,this.readTargetInternal]=[this.readTargetInternal,this.writeTargetInternal],this.poissonBlurQuad.material=n&&t===1?this.neuralDenoiseMaterial:this.standardDenoiseMaterial,this.poissonBlurQuad.material.uniforms.tDiffuse.value=this.readTargetInternal.texture,this.poissonBlurQuad.material.uniforms.sceneDepth.value=this.configuration.halfRes?this.depthDownsampleTarget.textures[0]:this.depthTexture,this.poissonBlurQuad.material.uniforms.projMat.value=this.camera.projectionMatrix,this.poissonBlurQuad.material.uniforms.viewMat.value=this.camera.matrixWorldInverse,this.poissonBlurQuad.material.uniforms.projectionMatrixInv.value=this.camera.projectionMatrixInverse,this.poissonBlurQuad.material.uniforms.viewMatrixInv.value=this.camera.matrixWorld,this.poissonBlurQuad.material.uniforms.cameraPos.value=this.camera.getWorldPosition(new q),this.poissonBlurQuad.material.uniforms.resolution.value=this.configuration.halfRes?this._r.clone().multiplyScalar(.5).floor():this._r,this.poissonBlurQuad.material.uniforms.time.value=performance.now()/1e3,this.poissonBlurQuad.material.uniforms.blueNoise.value=this.bluenoise,this.poissonBlurQuad.material.uniforms.radius.value=this.configuration.denoiseRadius*(this.configuration.halfRes&&!n?.5:1),this.poissonBlurQuad.material.uniforms.worldRadius.value=l,this.poissonBlurQuad.material.uniforms.distanceFalloff.value=this.configuration.distanceFalloff,this.poissonBlurQuad.material.uniforms.index.value=t,this.poissonBlurQuad.material.uniforms.poissonDisk.value=this.samplesDenoise,this.poissonBlurQuad.material.uniforms.near.value=this.camera.near,this.poissonBlurQuad.material.uniforms.far.value=this.camera.far,this.poissonBlurQuad.material.uniforms.screenSpaceRadius.value=this.configuration.screenSpaceRadius,e.setRenderTarget(this.writeTargetInternal),this.poissonBlurQuad.render(e);if(this.configuration.accumulate){e.setRenderTarget(this.accumulationRenderTarget);let t=e.autoClear;e.autoClear=!1,this.accumulationQuad.material.uniforms.tDiffuse.value=this.writeTargetInternal.texture,this.accumulationQuad.material.uniforms.frame.value=this.frame,this.accumulationQuad.render(e),e.autoClear=t}}this.effectCompositerQuad.material=this.neuralCompositerMaterial&&this.shouldUseNeuralDenoise()?this.neuralCompositerMaterial:this.standardCompositerMaterial,this.configuration.transparencyAware&&(this.effectCompositerQuad.material.uniforms.transparencyDWFalse.value=this.transparencyRenderTargetDWFalse.texture,this.effectCompositerQuad.material.uniforms.transparencyDWTrue.value=this.transparencyRenderTargetDWTrue.texture,this.effectCompositerQuad.material.uniforms.transparencyDWTrueDepth.value=this.transparencyRenderTargetDWTrue.depthTexture,this.effectCompositerQuad.material.uniforms.transparencyAware.value=!0),this.effectCompositerQuad.material.uniforms.sceneDiffuse.value=t.texture,this.effectCompositerQuad.material.uniforms.sceneDepth.value=this.depthTexture,this.effectCompositerQuad.material.uniforms.aoTones.value=this.configuration.aoTones,this.effectCompositerQuad.material.uniforms.near.value=this.camera.near,this.effectCompositerQuad.material.uniforms.far.value=this.camera.far,this.effectCompositerQuad.material.uniforms.projectionMatrixInv.value=this.camera.projectionMatrixInverse,this.effectCompositerQuad.material.uniforms.ortho.value=this.camera.isOrthographicCamera,this.effectCompositerQuad.material.uniforms.downsampledDepth.value=this.configuration.halfRes?this.depthDownsampleTarget.textures[0]:this.depthTexture,this.effectCompositerQuad.material.uniforms.resolution.value=this._r,this.effectCompositerQuad.material.uniforms.blueNoise.value=this.bluenoise,this.effectCompositerQuad.material.uniforms.intensity.value=this.configuration.intensity,this.effectCompositerQuad.material.uniforms.renderMode.value=this.configuration.renderMode,this.effectCompositerQuad.material.uniforms.screenSpaceRadius.value=this.configuration.screenSpaceRadius,this.effectCompositerQuad.material.uniforms.radius.value=l,this.effectCompositerQuad.material.uniforms.distanceFalloff.value=this.configuration.distanceFalloff,this.effectCompositerQuad.material.uniforms.gammaCorrection.value=this.autosetGamma?this.renderToScreen:this.configuration.gammaCorrection,this.effectCompositerQuad.material.uniforms.tDiffuse.value=this.configuration.accumulate?this.accumulationRenderTarget.texture:this.writeTargetInternal.texture,this.effectCompositerQuad.material.uniforms.color.value=this._c.copy(this.configuration.color).convertSRGBToLinear(),this.effectCompositerQuad.material.uniforms.colorMultiply.value=this.configuration.colorMultiply,this.effectCompositerQuad.material.uniforms.fog.value=!!this.scene.fog,this.scene.fog&&(this.scene.fog.isFog?(this.effectCompositerQuad.material.uniforms.fogExp.value=!1,this.effectCompositerQuad.material.uniforms.fogNear.value=this.scene.fog.near,this.effectCompositerQuad.material.uniforms.fogFar.value=this.scene.fog.far):this.scene.fog.isFogExp2?(this.effectCompositerQuad.material.uniforms.fogExp.value=!0,this.effectCompositerQuad.material.uniforms.fogDensity.value=this.scene.fog.density):console.error(`Unsupported fog type ${this.scene.fog.constructor.name} in SSAOPass.`)),e.setRenderTarget(this.outputTargetInternal),this.effectCompositerQuad.render(e),e.setRenderTarget(this.renderToScreen?null:n),this.copyQuad.material.uniforms.tDiffuse.value=this.outputTargetInternal.texture,this.copyQuad.render(e),this.debugMode&&(o.endQuery(s.TIME_ELAPSED_EXT),uc(c,o,this)),e.xr.enabled=r}enableDebugMode(){this.debugMode=!0}disableDebugMode(){this.debugMode=!1}setDisplayMode(e){this.configuration.renderMode=[`Combined`,`AO`,`No AO`,`Split`,`Split AO`].indexOf(e)}setQualityMode(e){e===`Performance`?(this.configuration.neuralDenoise=!1,this.configuration.aoSamples=8,this.configuration.denoiseSamples=4,this.configuration.denoiseRadius=12,this.configuration.denoiseIterations=2):e===`Low`?(this.configuration.neuralDenoise=!1,this.configuration.aoSamples=16,this.configuration.denoiseSamples=4,this.configuration.denoiseRadius=12,this.configuration.denoiseIterations=2):e===`Medium`?(this.configuration.neuralDenoise=!1,this.configuration.aoSamples=16,this.configuration.denoiseSamples=8,this.configuration.denoiseRadius=12,this.configuration.denoiseIterations=2):e===`High`?(this.configuration.neuralDenoise=!1,this.configuration.aoSamples=64,this.configuration.denoiseSamples=8,this.configuration.denoiseRadius=6,this.configuration.denoiseIterations=2):e===`Ultra`?(this.configuration.neuralDenoise=!1,this.configuration.aoSamples=64,this.configuration.denoiseSamples=16,this.configuration.denoiseRadius=6,this.configuration.denoiseIterations=2):[`Neural-Performance`,`Neural-Low`,`Neural-Medium`,`Neural-High`].includes(e)&&(this.configuration.neuralDenoise=!0,[this.configuration.aoSamples,this.configuration.denoiseSamples]={"Neural-Performance":[8,4],"Neural-Low":[16,4],"Neural-Medium":[16,8],"Neural-High":[16,16]}[e])}},fc={Default:1,Log:2,Reverse:3},pc=`
varying vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 1.0, 1.0);
}
`,mc=`
#include <packing>
uniform sampler2D tDepth;
uniform mat4 uViewInv;
uniform vec4 uLens;
uniform vec4 uMistPlane;
uniform vec4 uMist;
uniform float uSoftSamples;
uniform sampler2DShadow uSunShadow;
uniform mat4 uSunShadowMatrix;
uniform vec4 uVolume;
uniform vec2 uSize;
varying vec2 vUv;

float ign(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}
void main() {
  float depth = texture2D(tDepth, vUv).r;
  bool sky = depth >= 0.999999;
  float z = -perspectiveDepthToViewZ(depth, uLens.x, uLens.y);
  vec3 eye = vec3((vUv * 2.0 - 1.0) * vec2(uLens.z * uLens.w, uLens.z), -1.0);
  vec3 ray = (uViewInv * vec4(eye, 0.0)).xyz;
  float reach = sky ? 1e5 : length(ray) * z;
  vec3 dir = normalize(ray);
  vec3 cam = uViewInv[3].xyz;
  float far = min(reach, uVolume.x);
  float step = (uVolume.x - 8.0) / max(uSoftSamples, 1.0);
  float jitter = ign(gl_FragCoord.xy);
  float litAir = 0.0;
  for (int i = 0; i < 64; i++) {
    if (float(i) >= uSoftSamples) break;
    float distance = 8.0 + (float(i) + jitter) * step;
    
    float share = clamp((far - distance) / step + 0.5, 0.0, 1.0);
    if (share <= 0.0) break;
    vec3 point = cam + dir * distance;
    vec3 shadow = (uSunShadowMatrix * vec4(point, 1.0)).xyz;
    if (all(greaterThan(shadow, vec3(0.001))) && all(lessThan(shadow, vec3(0.999)))) {
      float border = min(min(shadow.x, 1.0 - shadow.x), min(shadow.y, 1.0 - shadow.y));
      float visible = texture(uSunShadow, vec3(shadow.xy, shadow.z - 0.0005));
      float density = min(2.4, exp(clamp(-(dot(point, uMistPlane.xyz) + uMistPlane.w) / uMist.y, -6.0, 3.0)));
      litAir += visible * smoothstep(0.0, 0.08, border) * density * exp(-0.003 * distance) * share;
    }
  }
  gl_FragColor = vec4(litAir * step, min(reach, 1e4), 0.0, 1.0);
}
`,hc=`
uniform sampler2D tInput;
uniform vec2 uStep;
varying vec2 vUv;
void main() {
  vec2 centre = texture2D(tInput, vUv).rg;
  float sum = 0.0;
  float total = 0.0;
  for (int i = -4; i <= 4; i++) {
    vec2 t = texture2D(tInput, vUv + uStep * float(i)).rg;
    float w = exp(-float(i * i) / 12.5) *
      exp(-abs(t.g - centre.g) / (0.04 * centre.g + 0.6));
    sum += t.r * w;
    total += w;
  }
  gl_FragColor = vec4(sum / max(total, 1e-4), centre.g, 0.0, 1.0);
}
`,gc=class extends Fe{march;blur;a;b;scale=.5;width=1;height=1;output;texel=new K(new R(1,1));softSamples=new K(20);before;constructor(e,t){super(`ForestShaftPass`),this.before=t,this.needsSwap=!1,this.needsDepthTexture=!0;let r=()=>new N(1,1,{type:o,format:oe,minFilter:n,magFilter:n,depthBuffer:!1});this.a=r(),this.b=r(),this.a.texture.name=`ForestShafts.A`,this.b.texture.name=`ForestShafts.B`;let i=t=>Object.fromEntries(t.map(t=>[t,e.get(t)]));this.march=new T({name:`ForestShaftMarch`,vertexShader:pc,fragmentShader:mc,uniforms:{tDepth:new K(null),uSize:new K(new R(1,1)),uSoftSamples:this.softSamples,...i([`uViewInv`,`uLens`,`uMistPlane`,`uMist`,`uSamples`,`uSunShadow`,`uSunShadowMatrix`,`uVolume`])},depthTest:!1,depthWrite:!1}),this.blur=new T({name:`ForestShaftBlur`,vertexShader:pc,fragmentShader:hc,uniforms:{tInput:new K(null),uStep:new K(new R)},depthTest:!1,depthWrite:!1}),this.fullscreenMaterial=this.march,this.output=new K(this.a.texture)}setScale(e){e!==this.scale&&(this.scale=e,this.setSize(this.width,this.height))}setDepthTexture(e,t=H){this.march.uniforms.tDepth.value=e}setSize(e,t){this.width=e,this.height=t;let n=Math.max(1,Math.round(e*this.scale)),r=Math.max(1,Math.round(t*this.scale));this.a.setSize(n,r),this.b.setSize(n,r),this.march.uniforms.uSize.value.set(n,r),this.texel.value.set(1/n,1/r)}render(e){this.before();let t=this.blur.uniforms.uStep.value;this.fullscreenMaterial=this.march,e.setRenderTarget(this.a),e.render(this.scene,this.camera),this.fullscreenMaterial=this.blur,this.blur.uniforms.tInput.value=this.a.texture,t.set(this.texel.value.x,0),e.setRenderTarget(this.b),e.render(this.scene,this.camera),this.blur.uniforms.tInput.value=this.b.texture,t.set(0,this.texel.value.y),e.setRenderTarget(this.a),e.render(this.scene,this.camera),this.output.value=this.a.texture}dispose(){this.a.dispose(),this.b.dispose(),this.march.dispose(),this.blur.dispose(),super.dispose()}},_c=`
uniform mat4 uViewInv;
uniform vec4 uLens;
uniform vec4 uMistPlane;
uniform vec4 uMist;
uniform vec3 uMistColor;
uniform vec3 uShaftColor;
uniform vec4 uShaft;
uniform float uSamples;
uniform sampler2DShadow uSunShadow;
uniform mat4 uSunShadowMatrix;
uniform vec3 uSunDirection;
uniform float uVolumeStrength;
uniform vec4 uVolume;
uniform float uShaftCap;
uniform vec3 uFarFade;
uniform float uAirDebug;
uniform vec2 uOneAir;
uniform vec4 uHaze;
uniform sampler2D uShafts;
uniform vec2 uShaftTexel;
float airHash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float airNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(airHash(i), airHash(i + vec2(1.0, 0.0)), f.x),
    mix(airHash(i + vec2(0.0, 1.0)), airHash(i + 1.0), f.x), f.y);
}
void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth,
  out vec4 outputColor) {
  bool sky = depth >= 0.999999;
  float z = -perspectiveDepthToViewZ(depth, uLens.x, uLens.y);
  vec3 eye = vec3((uv * 2.0 - 1.0) * vec2(uLens.z * uLens.w, uLens.z), -1.0);
  vec3 ray = (uViewInv * vec4(eye, 0.0)).xyz;
  float reach = sky ? 1e9 : length(ray) * z;
  float len = min(reach, 520.0);
  vec3 dir = normalize(ray);
  vec3 cam = uViewInv[3].xyz;
  
  float k = clamp(dot(dir, uMistPlane.xyz) * len / uMist.y, -10.0, 10.0);
  float along = abs(k) < 0.01 ? 1.0 - k * 0.5 : (1.0 - exp(-k)) / k;
  float start = exp(clamp(-(dot(cam, uMistPlane.xyz) + uMistPlane.w) / uMist.y, -6.0, 3.0));
  vec3 end = cam + dir * len;
  float bank = mix(1.0, 0.35 + 1.3 * mix(airNoise(end.xz * 0.021),
    airNoise((cam + dir * len * 0.5).xz * 0.047 + 7.0), 0.4), uMist.z);
  float optical = clamp(uMist.x * min(start * min(along, 64.0), 2.4) * len * bank, 0.0, 8.0);
  float mist = min(0.88, 1.0 - exp(-optical)) * smoothstep(14.0, 42.0, len);
  bool oneAir = uOneAir.x > 0.5 && !sky;
  if (oneAir) {
    
    
    
    
    float far = min(reach, uHaze.w);
    float kh = clamp(dot(dir, uMistPlane.xyz) * far / uHaze.y, -10.0, 10.0);
    float alongH = abs(kh) < 0.01 ? 1.0 - kh * 0.5 : (1.0 - exp(-kh)) / kh;
    float startH = exp(clamp(-(dot(cam, uMistPlane.xyz) + uMistPlane.w) / uHaze.y, -6.0, 3.0));
    float opticalH = (uHaze.x * min(startH * min(alongH, 64.0), 2.4) + uHaze.z) * far;
    mist = min(0.88, 1.0 - exp(-opticalH)) * smoothstep(14.0, 42.0, far);
  }
  
  float sunward = pow(max(dot(dir, uSunDirection), 0.0), 3.0);
  vec3 mistColor = mix(uMistColor, uShaftColor * uVolume.z, sunward * uVolume.w);
  
  
  float giveWay = smoothstep(uFarFade.x, uFarFade.y, reach) * uFarFade.z;
  float mistShare = mist * (sky ? uMist.w : oneAir ? 1.0 : mix(1.0, uMist.w, giveWay));
  vec3 col = mix(inputColor.rgb, mistColor, mistShare);
  vec3 before = col;
  if (uOneAir.y > 0.5) {
    
    
    float mine = sky ? 1e4 : min(reach, 1e4);
    vec2 st = uv / uShaftTexel - 0.5;
    vec2 cell = floor(st);
    vec2 f = st - cell;
    float sum = 0.0;
    float total = 0.0;
    float nearest = 1e9;
    float fallback = 0.0;
    for (int j = 0; j < 4; j++) {
      vec2 o = vec2(float(j - (j / 2) * 2), float(j / 2));
      vec2 t = texture2D(uShafts, (cell + o + 0.5) * uShaftTexel).rg;
      float gap = abs(t.g - mine);
      float w = (o.x > 0.5 ? f.x : 1.0 - f.x) * (o.y > 0.5 ? f.y : 1.0 - f.y) *
        exp(-gap / (0.04 * mine + 0.6));
      sum += t.r * w;
      total += w;
      if (gap < nearest) {
        nearest = gap;
        fallback = t.r;
      }
    }
    float litAmount = total > 1e-3 ? sum / total : fallback;
    float phase = (1.0 - uVolume.y) + uVolume.y * pow(max(dot(dir, uSunDirection), 0.0), 4.0);
    col += uShaftColor * uShaftCap * (1.0 - exp(-litAmount * 0.003 * phase * uVolumeStrength / uShaftCap));
  } else if (uVolumeStrength > 0.0 && uSamples > 0.0 && !sky && len > 8.0) {
    float segment = (min(len, uVolume.x) - 8.0) / uSamples;
    float litAir = 0.0;
    for (int i = 0; i < 28; i++) {
      if (float(i) >= uSamples) break;
      float distance = 8.0 + (float(i) + 0.5) * segment;
      vec3 point = cam + dir * distance;
      vec3 shadow = (uSunShadowMatrix * vec4(point, 1.0)).xyz;
      if (all(greaterThan(shadow, vec3(0.001))) && all(lessThan(shadow, vec3(0.999)))) {
        float border = min(min(shadow.x, 1.0 - shadow.x), min(shadow.y, 1.0 - shadow.y));
        float visible = texture(uSunShadow, vec3(shadow.xy, shadow.z - 0.0005));
        float density = min(2.4, exp(clamp(-(dot(point, uMistPlane.xyz) + uMistPlane.w) / uMist.y, -6.0, 3.0)));
        litAir += visible * smoothstep(0.0, 0.08, border) * density * exp(-0.003 * distance);
      }
    }
    float phase = (1.0 - uVolume.y) + uVolume.y * pow(max(dot(dir, uSunDirection), 0.0), 4.0);
    
    col += uShaftColor * uShaftCap * (1.0 - exp(-litAir * segment * 0.003 * phase * uVolumeStrength / uShaftCap));
  } else if (uShaft.z > 0.001 && uSamples > 0.0 && !sky && len > 8.0) {
    vec2 stepUv = (uShaft.xy - uv) * uShaft.w / uSamples;
    vec2 p = uv + stepUv * airHash(gl_FragCoord.xy);
    float lightSum = 0.0;
    float weight = 1.0;
    float total = 0.0;
    for (int i = 0; i < 28; i++) {
      if (float(i) >= uSamples) break;
      p += stepUv;
      total += weight;
      
      if (all(greaterThan(p, vec2(0.001))) && all(lessThan(p, vec2(0.999)))) {
        lightSum += step(0.999999, readDepth(p)) * weight;
      }
      weight *= 0.965;
    }
    vec2 away = (uv - uShaft.xy) * vec2(uLens.w, 1.0);
    float nearSun = 1.0 / (1.0 + dot(away, away) * 1.6);
    float receiver = smoothstep(8.0, 35.0, len) * (1.0 - mist * 0.65);
    col += uShaftColor * (lightSum / max(total, 1.0)) * uShaft.z * nearSun * receiver;
  }
  if (uAirDebug > 0.5) {
    
    
    float v = uAirDebug < 1.5 ? mistShare
      : uAirDebug < 2.5 ? length(col - before) * 6.0
      : uAirDebug < 3.5 ? (sky ? 1.0 : clamp(log(max(reach, 10.0) / 10.0) / log(1000.0), 0.0, 1.0))
      : giveWay;
    col = vec3(v);
  }
  outputColor = vec4(col, inputColor.a);
}
`,vc=(()=>{if(typeof location>`u`)return 0;let e=new URLSearchParams(location.search).get(`airDebug`);return[`mist`,`lit`,`depth`,`giveway`].indexOf(e??``)+1})(),yc=Object.freeze({morning:Object.freeze([3e-4,60,8e-5,1600]),day:Object.freeze([2e-4,70,7e-5,1600]),overcast:Object.freeze([5e-4,90,12e-5,1600]),winter:Object.freeze([12e-5,60,5e-5,1600]),storm:Object.freeze([.0011,140,2e-4,1600])}),bc=class extends Pe{lens=new K(new G);plane=new K(new G(0,1,0,0));mist=new K(new G(.0062,16,.9,.18));mistColor=new K(new B(11913412));shaftColor=new K(new B(16772548));shaft=new K(new G(.5,1,0,.95));samples=new K(20);shadowMap=new K(null);shadowMatrix=new K(new x);volumeStrength=new K(0);volume=new K(new G(140,.82,1,0));light=null;sun=new q;sunView=new q;strength=1.35;camera;farFade=new K(new q(1e8,2e8,0));oneAir=new K(new R(0,0));haze=new K(new G(...yc.morning));hazeBase=new G(...yc.morning);hazeAmount=1;hazeSky=`morning`;shaftPass=null;shaftScale=.5;shaftsOn=!1;softSamples=20;constructor(e){super(`ForestAir`,_c,{attributes:Ae.DEPTH,blendFunction:Ie.NORMAL}),this.camera=e,this.uniforms.set(`uViewInv`,new K(e.matrixWorld)),this.uniforms.set(`uLens`,this.lens),this.uniforms.set(`uMistPlane`,this.plane),this.uniforms.set(`uMist`,this.mist),this.uniforms.set(`uMistColor`,this.mistColor),this.uniforms.set(`uShaftColor`,this.shaftColor),this.uniforms.set(`uShaft`,this.shaft),this.uniforms.set(`uSamples`,this.samples),this.uniforms.set(`uSunShadow`,this.shadowMap),this.uniforms.set(`uSunShadowMatrix`,this.shadowMatrix),this.uniforms.set(`uSunDirection`,new K(this.sun)),this.uniforms.set(`uVolumeStrength`,this.volumeStrength),this.uniforms.set(`uVolume`,this.volume),this.uniforms.set(`uShaftCap`,new K(X.shaftCap)),this.uniforms.set(`uFarFade`,this.farFade),this.uniforms.set(`uAirDebug`,new K(vc)),this.uniforms.set(`uOneAir`,this.oneAir),this.uniforms.set(`uHaze`,this.haze),this.uniforms.set(`uShafts`,new K(null)),this.uniforms.set(`uShaftTexel`,new K(new R(1,1)))}shafts(){if(!this.shaftPass){let e=new gc(this.uniforms,()=>this.refresh());this.uniforms.set(`uShafts`,e.output),this.uniforms.set(`uShaftTexel`,e.texel),e.setScale(this.shaftScale),e.softSamples.value=this.softSamples,this.shaftPass=e,this.syncShafts()}return this.shaftPass}setFix(e,t,n=1){this.oneAir.value.set(+!!e,t&&this.shaftPass?1:0),n!==this.hazeAmount&&(this.hazeAmount=n,this.applyHaze()),this.shaftsOn=t,this.syncShafts()}applyHaze(){let e=this.hazeBase,[t,n,r,i]=this.mapAir?yc[this.mapAir.haze]:[e.x,e.y,e.z,e.w];this.haze.value.set(t*this.hazeAmount,n,r*this.hazeAmount,i)}mapAir=null;skyMist=new B;setMapAir(e){e&&!this.mapAir&&this.skyMist.copy(this.mistColor.value),!e&&this.mapAir&&this.mistColor.value.copy(this.skyMist),this.mapAir=e,e&&this.mistColor.value.copy(e.color),this.applyHaze()}syncShafts(){let e=this.shaftPass;if(!e)return;e.softSamples.value=this.softSamples;let t=this.shaftsOn&&this.softSamples>0&&this.volumeStrength.value>0;e.enabled=t,this.oneAir.value.y=+!!t}configure(e,t){this.sun.copy(t.sunDirection);let{heading:n}=Ge(e),r=Math.cos(n),i=Math.sin(n),a=0,o=0,s=0,c=0,l=0;for(let t of e.trails){let e=t.points;for(let t=0;t+2<e.length;t+=3){let n=e[t]*r+e[t+2]*i,u=e[t+1];a++,o+=n,s+=u,c+=n*n,l+=n*u}}let u=c-o*o/Math.max(a,1),d=u>1?(l-o*s/a)/u:0,f=a>0?(s-d*o)/a+2:0;this.plane.value.set(-d*r,1,-d*i,-f);let p=e.sky===`morning`;this.mist.value.x=p?.0062:.0045,this.mist.value.y=p?16:20,this.strength=e.sky===`overcast`?0:p?1.35:.95,this.mistColor.value.setHex(11913412),this.shaftColor.value.setHex(16772548),this.light=Be(e)?t.sun:null,Be(e)&&(this.mist.value.x=(p?.004:.003)*X.mist,this.mist.value.y*=X.mistHeight,this.mistColor.value.setHex(10730693),this.shaftColor.value.setHex(16763530),this.strength=e.sky===`overcast`?0:X.shaft,this.volume.value.set(X.shaftReach,X.shaftForward,X.mistWarmth,X.mistSun)),this.dayMist=this.mist.value.x,this.hazeSky=We(e)?.season===`winter`?`winter`:e.sky===`overcast`?`overcast`:p?`morning`:`day`,this.hazeBase.set(...yc[this.hazeSky]),this.mapAir&&(this.skyMist.copy(this.mistColor.value),this.mistColor.value.copy(this.mapAir.color)),this.applyHaze()}dayMist=0;night(e){e&&(this.mistColor.value.setHex(e.mistColor),this.shaftColor.value.setHex(e.shaftColor),this.mist.value.x=this.dayMist*e.mist,this.strength=e.shaft,this.hazeBase.x=yc[this.hazeSky][0]*e.mist,this.applyHaze())}setFarFade(e,t,n){this.farFade.value.set(e,t,n)}setQuality(e){this.samples.value=e.forest.airSamples,this.softSamples=e.forest.airShaftSamples,this.shaftScale=e.forest.airShaftScale,this.shaftPass?.setScale(this.shaftScale),this.syncShafts()}update(){this.refresh()}refresh(){let e=this.light?.shadow;this.shadowMap.value=e?.map?.depthTexture??null,e&&this.shadowMatrix.value.copy(e.matrix),this.volumeStrength.value=this.shadowMap.value?this.strength:0,this.syncShafts();let t=this.camera,n=Math.tan(t.fov*Math.PI/360);this.lens.value.set(t.near,t.far,n,t.aspect),this.sunView.copy(this.sun).transformDirection(t.matrixWorldInverse);let r=-this.sunView.z;if(r<=.02){this.shaft.value.z=0;return}let i=.5+this.sunView.x/(r*n*t.aspect)*.5,a=.5+this.sunView.y/(r*n)*.5,o=Math.max(0,-i,i-1,-a,a-1),s=Math.max(0,1-o/.65);this.shaft.value.set(i,a,this.strength*Math.min(1,r*3)*s*s,.95)}},xc=`
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 clip = projectionMatrix * viewMatrix * vec4(cameraPosition + position, 1.0);
  gl_Position = clip.xyww;
}
`,Sc=`
uniform vec3 uSun;
uniform vec3 uLit;
uniform vec3 uShade;
uniform vec2 uDrift;
uniform vec3 uShape;
varying vec3 vDir;
float hash(vec2 p) {
  p = fract(p * vec2(0.1031, 0.1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
}
float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  mat2 turn = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    sum += amp * noise(p);
    p = turn * p * 2.03 + 17.0;
    amp *= 0.5;
  }
  return sum;
}
float cloud(vec2 p) {
  
  vec2 warp = vec2(fbm(p * 0.6 + 4.0), fbm(p * 0.6 + 9.0)) - 0.5;
  float shape = fbm(p + warp * 1.4);
  return smoothstep(uShape.x, uShape.x + uShape.y, shape);
}
void main() {
  vec3 d = normalize(vDir);
  if (d.y < 0.015) discard;
  vec2 at = d.xz / (d.y + 0.08) * 0.55 + uDrift;
  float thick = cloud(at);
  float horizon = smoothstep(0.015, 0.2, d.y);
  float alpha = thick * horizon * uShape.z;
  if (alpha < 0.004) discard;
  vec2 toSun = normalize(uSun.xz + 1e-4) * 0.16;
  float crossed = cloud(at + toSun) * 0.6 + cloud(at + toSun * 2.2) * 0.4;
  float lit = exp(-2.2 * crossed) * (1.0 - 0.45 * thick);
  float sunward = pow(max(dot(d, uSun), 0.0), 6.0);
  vec3 color = mix(uShade, uLit, clamp(lit * 1.25, 0.0, 1.0));
  color += uLit * sunward * (1.0 - thick * 0.6) * 0.9;
  gl_FragColor = vec4(color, alpha);
}
`;function Cc(e){let t=new R(3.1,7.7),n=new T({vertexShader:xc,fragmentShader:Sc,side:1,transparent:!0,blending:1,depthWrite:!1,depthTest:!0,toneMapped:!1,uniforms:{uSun:{value:new q(0,1,0)},uLit:{value:new B(1,1,1)},uShade:{value:new B(.5,.56,.66)},uDrift:{value:t},uShape:{value:new q(.5,.2,.92)}}}),r=new i(new A(Math.max(2,e.near*4),24,12),n);return r.name=`forest-clouds`,r.frustumCulled=!1,r.renderOrder=-1,r.matrixAutoUpdate=!1,{mesh:r,configure(e,t,r){n.uniforms.uSun.value.copy(e),n.uniforms.uLit.value.copy(t),n.uniforms.uShade.value.setRGB(.36,.42,.52),n.uniforms.uShape.value.x=.62-.3*Math.min(1,Math.max(0,r))},update(e){t.x+=e*.004,t.y+=e*.0016},dispose(){r.geometry.dispose(),n.dispose()}}}var wc=`
uniform vec4 uGrade;
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 c = max(inputColor.rgb, 0.0);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  vec3 tone = mix(vec3(0.84, 1.0, 1.13), vec3(1.09, 1.0, 0.87), smoothstep(0.02, 0.5, l));
  c *= mix(vec3(1.0), tone, uGrade.z);
  vec3 g = pow(c, vec3(1.0 / 2.2));
  g = clamp((g - 0.5) * uGrade.x + 0.5, 0.0, 1.0);
  
  g = mix(g, g * g * (3.0 - 2.0 * g), clamp(uGrade.x - 1.0, 0.0, 1.0));
  c = pow(g, vec3(2.2));
  l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, uGrade.y);
  vec2 d = uv - 0.5;
  c *= 1.0 - uGrade.w * smoothstep(0.18, 1.0, dot(d, d) * 2.0);
  outputColor = vec4(c, inputColor.a);
}
`,Tc=class extends Pe{grade=new K(new G(1,1,0,0));constructor(){super(`ForestGrade`,wc,{blendFunction:Ie.NORMAL}),this.uniforms.set(`uGrade`,this.grade)}set(e,t,n,r){this.grade.value.set(e,t,n,r)}},Ec=`
uniform mat4 uReproject;
uniform vec4 uBlur;
uniform vec3 uRider;
void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth,
  out vec4 outputColor) {
  if (uBlur.x <= 0.0) {
    outputColor = inputColor;
    return;
  }
  vec4 before = uReproject * vec4(uv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
  vec2 moved = (uv - (before.xy / before.w * 0.5 + 0.5)) * uBlur.x;
  
  if (before.w <= 0.0) moved = vec2(0.0);
  vec2 fromRider = (uv - uRider.xy) * vec2(uBlur.w, 1.0);
  moved *= smoothstep(uRider.z, uRider.z * 2.4, length(fromRider));
  float len = length(moved);
  if (len < uBlur.z) {
    outputColor = inputColor;
    return;
  }
  moved *= min(1.0, uBlur.y / len);
  
  
  float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  vec3 sum = vec3(0.0);
  for (int i = 0; i < 8; i++) {
    float t = (float(i) + jitter) / 8.0 - 0.5;
    sum += texture2D(inputBuffer, uv + moved * t).rgb;
  }
  outputColor = vec4(sum * 0.125, inputColor.a);
}
`,Dc=class extends Pe{camera;rider;reproject=new K(new x);blur=new K(new G(0,.035,.0015,1));riderAt=new K(new q(.5,.45,.09));now=new x;before=new x;inverse=new x;was=new q;point=new q;primed=!1;shutter;constructor(e,t,n){super(`ForestSpeedBlur`,Ec,{attributes:Ae.CONVOLUTION|Ae.DEPTH,blendFunction:Ie.NORMAL}),this.camera=e,this.rider=n,this.shutter=t,this.uniforms.set(`uReproject`,this.reproject),this.uniforms.set(`uBlur`,this.blur),this.uniforms.set(`uRider`,this.riderAt)}update(e,t,n=0){let r=this.camera;this.now.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse);let i=this.point.setFromMatrixPosition(r.matrixWorld).distanceTo(this.was),a=n>1e-4?i/n:0,o=Math.min(1,Math.max(0,(a-5)/11)),s=this.primed&&n>1e-4&&i<4&&this.shutter>0;if(this.blur.value.x=s?o*this.shutter/60/n:0,this.blur.value.w=r.aspect,s){let e=this.before.copy(r.matrixWorld).elements;e[12]=this.was.x,e[13]=this.was.y,e[14]=this.was.z,this.before.invert().premultiply(r.projectionMatrix),this.inverse.copy(this.now).invert(),this.reproject.value.multiplyMatrices(this.before,this.inverse)}if(this.rider){let e=this.point.set(this.rider.x,this.rider.y+.55,this.rider.z),t=Math.max(.5,-e.z);e.applyMatrix4(r.projectionMatrix);let n=2/(t*Math.tan(r.fov*Math.PI/360)*2);this.riderAt.value.set(e.x*.5+.5,e.y*.5+.5,n)}this.was.setFromMatrixPosition(r.matrixWorld),this.primed=!0}};async function Oc(e,t,n,r,a,s=null){let c=performance.now(),l=await new Fo({higherOrderScattering:!1}).loadAsync(`./assets/atmosphere/`),u=new q(0,1,0),d=new x,f=new Xo({...l,sunDirection:u,moon:!1,ground:!1}),p=f.uniforms.SKY_SPECTRAL_RADIANCE_TO_LUMINANCE.value.clone().multiplyScalar(5);f.uniforms.SKY_SPECTRAL_RADIANCE_TO_LUMINANCE.value=p;let m=new i(new ge(2,2),f);m.name=`forest-atmosphere`,m.frustumCulled=!1,t.add(m);let h=new os({distance:200,sunDirection:u});h.transmittanceTexture=l.transmittanceTexture;let g=new Wo({irradianceTexture:l.irradianceTexture,sunDirection:u});g.intensity=.25,t.add(g);let _=new eo(n,{...l,sunDirection:u,sunLight:!1,skyLight:!1,correctGeometricError:!1,sky:!1});_.uniforms.get(`SKY_SPECTRAL_RADIANCE_TO_LUMINANCE`).value=p;let v=e.toneMapping,y=e.autoClear;e.toneMapping=0;let b=new Oe(e,{frameBufferType:o,multisampling:Math.min(4,e.capabilities.maxSamples)});b.addPass(new ke(t,n));let S=new dc(t,n);S.configuration.halfRes=!0,S.configuration.aoRadius=.65,S.configuration.distanceFalloff=.65,S.configuration.intensity=1.6,S.configuration.accumulate=!1,S.configuration.transparencyAware=!1,S.autosetGamma=!1,S.configuration.gammaCorrection=!1,b.addPass(S);let C=a?new bc(n):null;C&&b.addPass(C.shafts());let w=a&&X.clouds>0?Cc(n):null;w&&t.add(w.mesh);let T=new B,E=new je({mode:Le.ACES_FILMIC}),D=new Me({mipmapBlur:!0,luminanceThreshold:X.bloomAt,luminanceSmoothing:.35,intensity:X.bloom,radius:.72,levels:6}),ee=new Tc;ee.set(X.contrast,X.saturation,X.split,X.vignette);let O=null,k=e=>{if(!C)return;O&&(b.removePass(O),O.dispose());let t=[...j?[]:[C],...e?[D]:[],E,ee];O=new Ne(n,...t),b.addPass(O)},A=r.finish.bloom&&X.bloom>0,j=C&&X.speedBlur>0?new Dc(n,X.speedBlur,s):null,M=null,N=null;C&&(N=new Ne(n,_),b.addPass(N),j&&(b.addPass(new Ne(n,C)),M=new Ne(n,j),b.addPass(M)),k(A));let P=null,F=[],I=-1,L=()=>{if(C)return;if(I=Ke(),P){b.removePass(P),P.fullscreenMaterial.dispose();for(let e of F)e.dispose()}let e=Je();F=e?e.effects(n):[],P=new Ne(n,...e?.noAerial?[]:[_],...e?[...F,...A?[D]:[],E,ee]:[E]),b.addPass(P)};L();let te=null,ne=!1,re=!1,R=-1,z=()=>{R=J();let e=Y;m.visible=!re,w&&(w.mesh.visible=!re),N&&(N.enabled=!re),g.intensity=re?e.env:.25,D.intensity=re?e.bloom:X.bloom,D.luminanceMaterial.threshold=re?e.bloomAt:X.bloomAt,D.mipmapBlurPass.radius=re?e.bloomRadius:.72,re?ee.set(e.contrast,e.saturation,e.split,e.vignette):ee.set(X.contrast,X.saturation,X.split,X.vignette),C?.night(re?e:null)},V=t=>{S.enabled=t.finish.ao,S.setQualityMode(t.finish.aoMode),b.multisampling=t.antialias?Math.min(4,e.capabilities.maxSamples):0,_.inscatter=t.finish.aerialLight,C?.setQuality(t),M&&(M.enabled=t.finish.speedBlur);let n=t.finish.bloom&&X.bloom>0;n!==A&&(A=n,k(A),!C&&Je()&&L())};return V(r),{loaded:{bytes:4124561,files:3,ms:performance.now()-c,textureBytes:Object.values(l).reduce((e,t)=>e+(t?.image.data.byteLength??0),0)},configure(e,t){te=t,C?.configure(e,te);let n=1/0;for(let t of e.terrain.heights)n=Math.min(n,t);d.makeTranslation(0,6378137-n,0),f.worldToECEFMatrix.copy(d),_.worldToECEFMatrix.copy(d),h.worldToECEFMatrix.copy(d),g.worldToECEFMatrix.copy(d),u.copy(te.sunDirection),f.sunDirection.copy(u),_.sunDirection.copy(u),h.sunDirection.copy(u),g.sunDirection.copy(u),f.sun=e.sky!==`overcast`,ne=e.sky===`overcast`,re=Ve(e),z();for(let e of te.group.children)e.isMesh&&(w||!e.isInstancedMesh)&&(e.visible=!1)},setQuality:V,cameraChanged(){b.setMainCamera(n)},farAir(e,t,n){C?.setFarFade(e,t,n)},airFix(e,t,n){C?.setFix(e,t,n)},resize(e,t){b.setSize(e,t,!1)},get sceneTarget(){return b.inputBuffer},render(t){if(te&&(h.target.position.copy(te.sun.target.position),h.target.updateMatrixWorld(),h.update(),te.sun.color.copy(h.color),g.position.copy(n.position),g.updateMatrixWorld(),g.update(),C&&(e.toneMappingExposure=te.exposure*X.exposure),re&&(R!==J()&&z(),te.sun.color.setHex(Y.moonColor),te.sun.intensity=Y.moon,e.toneMappingExposure=Y.exposure),w&&!re&&(T.copy(h.color).multiplyScalar(X.cloudLight),w.configure(u,T,ne?1:X.clouds),w.update(t))),!C){I!==Ke()&&L();let n=Je();if(n){n.afterLight(e,t);let r=n.finish;D.intensity=r.bloom,D.luminanceMaterial.threshold=r.bloomAt,D.mipmapBlurPass.radius=r.bloomRadius,ee.set(r.contrast,r.saturation,r.split,r.vignette)}}qe()?.(e,t),C?.setMapAir(Ye()),b.render(t)},dispose(){t.remove(m,g),w&&(t.remove(w.mesh),w.dispose()),m.geometry.dispose(),f.dispose(),b.dispose(),!C&&F.length===0&&(D.dispose(),ee.dispose()),e.toneMapping=v,e.autoClear=y;for(let e of Object.values(l))e?.dispose()}}}var kc=new x,Ac=`./assets/forest/floor/`,jc=`./assets/real/basis/`;async function Mc(e){let n=await fetch(`${Ac}floor.json`);if(!n.ok)throw Error(`Forest floor assets are not built (${Ac}floor.json: ${n.status})`);let i=await n.json(),a=i.textureFormat===`ktx2`?new Ze().setTranscoderPath(jc).detectSupport(e):null,o=new t,s=Math.min(8,e.capabilities.getMaxAnisotropy()),c=async(e,t)=>{let n=i.textures[e];if(!n)throw Error(`Forest floor: no texture ${e}`);let c=a?await a.loadAsync(Ac+n.file):await o.loadAsync(Ac+n.file);return c.flipY=!1,c.colorSpace=t?r:``,c.wrapS=se,c.wrapT=se,c.anisotropy=s,c.magFilter=z,c.minFilter=ce,c.name=`floor-${e}`,c.needsUpdate=!0,c},l=new _e().setMeshoptDecoder(Xe),[u,d]=await Promise.all([c(`floor-col`,!0),l.loadAsync(Ac+i.model)]);a?.dispose();let f=new Map;return d.scene.traverse(e=>{let t=e;if(!t.isMesh)return;let n=t.geometry;for(let e of[`sway`,`leaf`]){let t=n.getAttribute(`_${e}`);t&&(n.setAttribute(e,new W(Float32Array.from(t.array),1)),n.deleteAttribute(`_${e}`))}for(let e of Object.keys(n.attributes))[`position`,`normal`,`uv`,`sway`,`leaf`].includes(e)||n.deleteAttribute(e);for(let e of[`position`,`normal`,`uv`]){let t=n.getAttribute(e);if(!(t.array instanceof Float32Array)||t.normalized){let r=new Float32Array(t.count*t.itemSize);for(let e=0;e<t.count;e++)for(let n=0;n<t.itemSize;n++)r[e*t.itemSize+n]=t.getComponent(e,n);n.setAttribute(e,new W(r,t.itemSize))}}n.index&&!(n.index.array instanceof Uint32Array)&&n.setIndex(new W(Uint32Array.from(n.index.array),1)),t.updateWorldMatrix(!0,!1),t.matrixWorld.equals(kc)||n.applyMatrix4(t.matrixWorld),n.computeBoundingSphere(),f.set(t.name,n);let r=Array.isArray(t.material)?t.material:[t.material];for(let e of r)e.dispose()}),{manifest:i,geometries:f,color:u,bytes:i.bytes,files:3,dispose(){u.dispose();for(let e of f.values())e.dispose()}}}var Nc=typeof location<`u`&&new URLSearchParams(location.search).get(`plantShadows`)===`1`,Pc=6,Fc=new Set([`fern`,`nettle`,`sapling`,`grass`,`tussock`]),Ic={fern:.9,shrub:.85,grass:.5,tussock:.45,dock:.55,nettle:.8,sorrel:.45,moss:.3,sapling:.9,branch:.65},Lc=$e.length,Rc=`
attribute float sway;
uniform vec2 uClock;
uniform vec4 uWind;
uniform vec4 uFloorPush[ ${Pc} ];

uniform vec4 uFloorShape;

uniform vec3 uFloorGreen[ ${Lc} ];
uniform vec3 uFloorMid[ ${Lc} ];
uniform vec3 uFloorEnd[ ${Lc} ];
uniform vec4 uFloorAutumn[ ${Lc} ];
varying float vFloorAO;
varying float vFloorKeep;
varying vec3 vFloorTint;
varying vec3 vFloorMidC;
varying vec3 vFloorEndC;
varying vec2 vFloorSeason;

void flFloorSeason( int sp, float turned, float leaf, float shade, bool perLeaf ) {
	vec4 au = uFloorAutumn[ sp ];
	float t = turned;
	if ( perLeaf ) {
		if ( au.x >= 0.0 ) t = clamp( turned + ( leaf - 0.5 ) * au.x, 0.0, 1.0 );
		else t = leaf < turned ? 0.55 + 0.45 * fract( leaf * 7.31 ) : 0.0;
	}
	vFloorSeason = vec2( t, perLeaf ? 0.0 : au.x );
	vFloorMidC = uFloorMid[ sp ] * shade;
	vFloorEndC = uFloorEnd[ sp ] * shade;
	vFloorTint = uFloorGreen[ sp ] * shade;
}
vec3 flFloorWind( vec3 p ) {
	float front = 0.5 + 0.5 * sin( dot( p.xz, uWind.xy ) * 0.045 - uClock.x * 0.6 );
	float gust = front * front;
	float amp = uWind.z * ( 0.3 + uWind.w * gust );
	float phase = p.x * 0.31 + p.z * 0.27;
	float s1 = sin( uClock.x * 1.9 + phase );
	float s2 = sin( uClock.x * 3.3 + phase * 1.7 + 1.3 );
	
	float s3 = sin( uClock.x * 7.1 + phase * 3.1 );
	vec3 off;
	off.xz = uWind.xy * amp * ( 0.55 + 0.45 * s1 ) + vec2( - uWind.y, uWind.x ) * amp * ( 0.3 * s2 + 0.15 * s3 );
	off.y = - amp * 0.18 * ( 0.5 + 0.5 * s1 );
	return off;
}
vec3 flFloorPush( vec3 p ) {
	vec2 off = vec2( 0.0 );
	for ( int i = 0; i < ${Pc}; i ++ ) {
		vec4 q = uFloorPush[ i ];
		vec2 d = p.xz - q.xz;
		float r = length( d );
		float k = q.w * ( 1.0 - smoothstep( 0.1, uFloorShape.y, r ) ) * ( 1.0 - smoothstep( 0.4, 1.3, p.y - q.y ) );
		off += d / max( r, 0.03 ) * k;
	}
	float m = length( off );
	float bend = min( m, 1.0 ) * uFloorShape.z;
	vec2 dir = m > 1e-4 ? off / m : vec2( 0.0 );
	return vec3( dir * bend, - bend * bend * 1.1 );
}
`,zc=`
	{
		vec3 flOut = normalize( vec3( position.x, max( position.y, 0.0 ) * 0.6 + 0.08, position.z ) + vec3( 0.0, 0.25, 0.0 ) );
		if ( dot( objectNormal, flOut ) < 0.0 ) objectNormal = - objectNormal;
		objectNormal = normalize( mix( objectNormal, flOut, uFloorShape.x ) );
	}
`,Bc=`
	#ifdef USE_BATCHING_COLOR
		
		vec4 flInst = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	#else
		vec4 flInst = vec4( 1.0, 0.0, 0.0, 0.4 );
	#endif
	float flH = max( 0.03, flInst.a );
	int flSp = int( flInst.b + 0.5 );
	{
		
		float flCollapse = smoothstep( 0.75, 1.0, flInst.g ) * uFloorAutumn[ flSp ].y;
		transformed.y *= 1.0 - 0.55 * flCollapse;
		transformed.xz *= 1.0 + 0.3 * flCollapse;
		flH *= 1.0 - 0.55 * flCollapse;
	}
	flFloorSeason( flSp, flInst.g, leaf, flInst.r, true );
	vec4 mvPosition = vec4( transformed, 1.0 );
	mvPosition = batchingMatrix * mvPosition;
	mvPosition = modelMatrix * mvPosition;
	vec3 flRoot = ( modelMatrix * batchingMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz;
	float flD = distance( flRoot, cameraPosition );
	vFloorKeep = 1.0 - smoothstep( uFloorNear.x, uFloorNear.y, flD );
	vFloorAO = clamp( ( mvPosition.y - flRoot.y ) / flH, 0.0, 1.0 );
	mvPosition.xyz += ( flFloorWind( mvPosition.xyz ) * uFloorShape.w * clamp( flH * 1.6, 0.25, 1.0 )
		+ flFloorPush( mvPosition.xyz ) * min( 1.0, flH * 1.8 ) ) * sway;
	#ifdef FLOOR_DEPTH
		mvPosition.xyz = flRoot + ( mvPosition.xyz - flRoot ) * ( 1.0 - smoothstep( uFloorCast.x, uFloorCast.y, distance( flRoot, uFloorEye ) ) );
	#endif
	mvPosition = viewMatrix * mvPosition;
	gl_Position = projectionMatrix * mvPosition;
`,Vc=`
attribute vec4 iA;
attribute vec4 iB;
attribute vec4 iC;
uniform highp sampler2D uFloorVariants;

uniform vec4 uFloorThin;

uniform vec2 uFloorRange;
varying float vFloorCard;
`,Hc=`
	vec3 flLocal;
	vec3 flNormal;
	vec2 flUv;
	float flSway;
	float flPushBack;
	float flHeight;
	{
		int flV = int( iB.y + 0.5 );
		vec4 flShape = texelFetch( uFloorVariants, ivec2( flV, 0 ), 0 );
		vec4 flSide = texelFetch( uFloorVariants, ivec2( flV, 1 ), 0 );
		vec4 flTop = texelFetch( uFloorVariants, ivec2( flV, 2 ), 0 );
		vec4 flTint = texelFetch( uFloorVariants, ivec2( flV, 3 ), 0 );
		vec4 flKind = texelFetch( uFloorVariants, ivec2( flV, 4 ), 0 );
		int flSp = int( flKind.r + 0.5 );
		float flCollapse = smoothstep( 0.75, 1.0, iC.z ) * uFloorAutumn[ flSp ].y;
		float flD = distance( iA.xyz, cameraPosition );
		// Fewer far away, a little larger; the ones left out shrink away as the distance grows.
		float flKeep = mix( 1.0, uFloorThin.x, smoothstep( uFloorThin.y, uFloorThin.z, flD ) );
		float flGrow = 1.0 - smoothstep( flKeep - 0.06, flKeep, iB.z );
		flGrow *= 1.0 - smoothstep( uFloorRange.x, uFloorRange.y, flD );
		float flS = iA.w * flGrow * pow( 1.0 / max( flKeep, 0.3 ), 0.35 );
		float flR = flShape.x * flS * flKind.g * ( 1.0 + 0.25 * flCollapse );
		float flHh = flShape.y * flS * ( 1.0 - 0.5 * flCollapse );
		flHeight = flHh;
		#ifdef FLOOR_DISTANT
			// The one card arrives behind the crossed ones, which then leave.
			vFloorKeep = smoothstep( uFloorThin.w - 3.0, uFloorThin.w - 2.0, flD );
			flPushBack = 1.0 - smoothstep( uFloorThin.w - 2.0, uFloorThin.w + 0.5, flD );
		#else
			// They arrive behind the near mesh, which then leaves; they leave for the one card.
			vFloorKeep = smoothstep( flShape.z - 4.0, flShape.z - 3.0, flD ) * ( 1.0 - smoothstep( uFloorThin.w - 2.0, uFloorThin.w, flD ) );
			flPushBack = 1.0 - smoothstep( flShape.z - 3.0, flShape.z + 0.5, flD );
		#endif
		float flC = cos( iB.x );
		float flSn = sin( iB.x );
		vec3 flEye = normalize( cameraPosition - iA.xyz );
		float card = position.x;
		float u = position.y;
		float v = position.z;
		if ( card < 2.5 ) {
			#ifdef FLOOR_DISTANT
				// Turned to the eye.
				vec2 flAcross = normalize( vec2( - flEye.z, flEye.x ) + vec2( 1e-4, 0.0 ) );
				vec3 along = vec3( flAcross.x, 0.0, flAcross.y );
				vFloorCard = 1.0;
			#else
				float a = iB.x + card * 1.0471976;
				vec3 along = vec3( cos( a ), 0.0, - sin( a ) );
				// A card seen edge on leaves: no thin line of it.
				vFloorCard = smoothstep( 0.12, 0.42, abs( dot( vec3( sin( a ), 0.0, cos( a ) ), flEye ) ) );
			#endif
			flLocal = along * ( u - 0.5 ) * 2.0 * flR + vec3( 0.0, v * flHh, 0.0 );
			// (The middle card shows the picture mirrored: three crossed cards, not one plant thrice.)
			float flU = card > 0.5 && card < 1.5 ? 1.0 - u : u;
			flUv = mix( flSide.xy, flSide.zw, vec2( flU, 1.0 - v ) );
			flSway = v;
		} else {
			vec2 c = vec2( u - 0.5, v - 0.5 ) * 2.0 * flR;
			flLocal = vec3( flC * c.x + flSn * c.y, flHh * flShape.w, - flSn * c.x + flC * c.y );
			flUv = mix( flTop.xy, flTop.zw, vec2( u, v ) );
			flSway = 0.6;
			// (An upright plant seen from the side has no top: its card would be a round puff.)
			vFloorCard = flKind.b > 0.5 ? smoothstep( 0.6, 0.88, abs( flEye.y ) ) : smoothstep( 0.1, 0.4, abs( flEye.y ) );
		}
		// Up and out from the plant's middle.
		flNormal = normalize( vec3( flLocal.x, flLocal.y - 0.2 * flHh, flLocal.z ) + vec3( 0.0, 0.35 * flR + 0.05, 0.0 ) );
		flNormal = normalize( mix( vec3( 0.0, 1.0, 0.0 ), flNormal, 0.7 ) );
		// On the slope it grows on (as far as it lies on it).
		float flNy = sqrt( max( 0.05, 1.0 - iC.x * iC.x - iC.y * iC.y ) );
		flLocal.y -= flTint.w * ( iC.x * flLocal.x + iC.y * flLocal.z ) / flNy;
		flFloorSeason( flSp, iC.z, 0.5, iB.w * ( 0.9 + 0.2 * fract( iC.w * 7.13 ) ), false );
		vFloorAO = flSway;
	}
`,Uc=`
	{
		vec3 flW = iA.xyz + flLocal;
		flW += ( flFloorWind( flW ) * uFloorShape.w * clamp( flHeight * 1.6, 0.25, 1.0 )
			+ flFloorPush( flW ) * min( 1.0, flHeight * 1.8 ) ) * flSway;
		transformed = flW;
	}
`,Wc=`
	vec4 mvPosition = modelViewMatrix * vec4( transformed, 1.0 );
	
	float flBack = flPushBack * 0.35;
	mvPosition.xyz *= 1.0 + flBack / max( 0.5, length( mvPosition.xyz ) );
	gl_Position = projectionMatrix * mvPosition;
	#ifdef FLOOR_CLIP_EMPTY
		
		
		if ( vFloorKeep * vFloorCard <= 0.0 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
	#endif
`,Gc=`
varying float vFloorAO;
varying float vFloorKeep;
varying vec3 vFloorTint;
varying vec3 vFloorMidC;
varying vec3 vFloorEndC;
varying vec2 vFloorSeason;
float flFloorHash( vec2 p ) {
	return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );
}
uniform vec4 uFade;
uniform vec2 uFadeAA;
uniform vec3 uFloorAO;
float flFloorBayer( vec2 p ) {
	const float m4[16] = float[16]( 0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0 );
	const float m2[4] = float[4]( 0.0, 2.0, 3.0, 1.0 );
	ivec2 i = ivec2( mod( p, 8.0 ) );
	ivec2 fine = i / 4;
	ivec2 coarse = i - fine * 4;
	return ( 4.0 * m4[ coarse.x + coarse.y * 4 ] + m2[ fine.x + fine.y * 2 ] + 0.5 ) / 64.0;
}
`,Kc=e=>`
	{
		float flCover = vFloorKeep${e?` * vFloorCard`:``};
		vec3 flP = - vViewPosition;
		flCover = min( flCover, smoothstep( 0.45, 1.7, - flP.z ) );
		if ( uFade.w > 0.0 && flP.z > uFade.z + 0.9 ) {
			float t = clamp( flP.z / uFade.z, 0.0, 1.0 );
			float r = uFade.w * mix( 0.5, 1.0, t );
			flCover = min( flCover, smoothstep( r * 0.5, r * 1.2, length( flP.xy - uFade.xy * t ) ) );
		}
		if ( flCover < 0.999 ) {
			float flN = uFadeAA.x >= 2.0 ? uFadeAA.x : 1.0;
			flCover = clamp( floor( flCover * flN + flFloorBayer( gl_FragCoord.xy ) ) / flN, 0.0, 1.0 );
			if ( flCover <= 0.0 ) discard;
		}
		diffuseColor.a *= flCover;
	}
`,qc=`
	#include <color_fragment>
	{
		
		float flT = vFloorSeason.x;
		#ifdef FLOOR_CARDS
			
			float flR = flFloorHash( floor( vMapUv * 340.0 ) );
			float flSp = vFloorSeason.y;
			flT = flSp >= 0.0 ? clamp( flT + ( flR - 0.5 ) * flSp, 0.0, 1.0 ) : ( flR < flT ? 0.55 + 0.45 * fract( flR * 7.31 ) : 0.0 );
			diffuseColor.rgb *= 0.84 + 0.32 * fract( flR * 13.7 );
		#endif
		float flL = dot( diffuseColor.rgb, vec3( 0.3, 0.59, 0.11 ) );
		vec3 flRamp = mix( vFloorMidC, vFloorEndC, smoothstep( 0.35, 1.0, flT ) );
		diffuseColor.rgb = mix( diffuseColor.rgb * vFloorTint, flL * flRamp, smoothstep( 0.0, 0.4, flT ) );
	}
	diffuseColor.rgb *= mix( uFloorAO.x, 1.0, smoothstep( 0.0, uFloorAO.y, vFloorAO ) );
`;function Jc(e){let t=[],n=[],r=[],i=e?2:1;for(let a=0;a<(e?3:1);a++){let e=t.length/3;for(let e=0;e<=i;e++)for(let r=0;r<=1;r++)t.push(a,r,e/i),n.push(e/i);for(let t=0;t<i;t++){let n=e+t*2;r.push(n,n+1,n+3,n,n+3,n+2)}}let a=t.length/3;for(let e=0;e<=1;e++)for(let r=0;r<=1;r++)t.push(3,r,e),n.push(.6);r.push(a,a+1,a+3,a,a+3,a+2);let o=new O;return o.setAttribute(`position`,new W(new Float32Array(t),3)),o.setAttribute(`sway`,new W(new Float32Array(n),1)),o.setAttribute(`normal`,new W(new Float32Array(t.length),3)),o.setAttribute(`uv`,new W(new Float32Array(t.length/3*2),2)),o.setIndex(r),o}function Yc(e,t,r,o,s){let u=o.forest.floor,d=Qe(e,t.manifest),f=d.species,m=new D;m.name=`forest-floor`;let h=d.variantCount,v=[];f.forEach((e,n)=>{let r=t.manifest.species.find(t=>t.name===e.name);for(let e of r?.variants??[])v.push({species:n,height:e.height,reach:e.reach,triangles:e.triangles,mesh:e.mesh,side:e.side,top:e.top})});let y=new Float32Array(h*5*4);v.forEach((e,t)=>{let n=f[e.species],r=(e,n,r,i,a)=>{y.set([n,r,i,a],(e*h+t)*4)};r(0,e.reach,e.height,n.big?u.bigEnd:u.smallEnd,n.tilt>.5?.85:.6),r(1,e.side[0],e.side[1],e.side[2],e.side[3]),r(2,e.top[0],e.top[1],e.top[2],e.top[3]),r(3,n.green[0],n.green[1],n.green[2],n.tilt),r(4,e.species,n.aspect,+!!Fc.has(n.name),Ic[n.name]??.5)});let S=new a(y,h,5,b,he);S.magFilter=n,S.minFilter=n,S.needsUpdate=!0;let w=new Uint8Array(h);v.forEach((e,t)=>w[t]=+!!f[e.species].big);let k=Array.from({length:Pc},()=>new G(0,-1e4,0,0)),A=new G(.68,.85,.32,1),P=new q(.64,.7,.3),I=new G(u.thinKeep,u.thinFrom,u.range-4,u.farSplit),L=new R(u.range-6,u.range),te=new q,ne={green:f.map(e=>new q(...e.green)),mid:f.map(e=>new q(...e.mid)),end:f.map(e=>new q(...e.end)),autumn:f.map(e=>new G(e.spread,e.collapse,0,0))},re=new R(u.castEnd-2.5,u.castEnd-.4),V=e=>{e.uniforms.uClock=r.uClock,e.uniforms.uWind=r.uWind,e.uniforms.uFade=r.uFade,e.uniforms.uFadeAA=r.uFadeAA,e.uniforms.uFloorPush={value:k},e.uniforms.uFloorShape={value:A},e.uniforms.uFloorAO={value:P},e.uniforms.uFloorGreen={value:ne.green},e.uniforms.uFloorMid={value:ne.mid},e.uniforms.uFloorEnd={value:ne.end},e.uniforms.uFloorAutumn={value:ne.autumn}},H=(e,n,r)=>{let i=new g({map:t.color,roughness:.82,metalness:0,side:2,alphaTest:.5,alphaToCoverage:!0});return i.name=`floor-plants-${e}`,n&&(i.defines={...i.defines,FLOOR_CARDS:``}),n===`distant`&&(i.defines={...i.defines,FLOOR_DISTANT:``}),n&&u.clipFaded&&(i.defines={...i.defines,FLOOR_CLIP_EMPTY:``}),i.onBeforeCompile=e=>{V(e),n?(e.uniforms.uFloorVariants={value:S},e.uniforms.uFloorThin={value:I},e.uniforms.uFloorRange={value:L}):e.uniforms.uFloorNear={value:r};let t=e.vertexShader.replace(`#include <common>`,`#include <common>\n${Rc}${n?Vc:`uniform vec2 uFloorNear;
attribute float leaf;`}`);t=n?t.replace(`#include <uv_vertex>`,`${Hc}\n#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv = flUv;\n#endif`).replace(`#include <beginnormal_vertex>`,`#include <beginnormal_vertex>
objectNormal = flNormal;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>\ntransformed = flLocal;\n${Uc}`).replace(`#include <project_vertex>`,Wc):t.replace(`#include <color_vertex>`,`#include <color_vertex>
#ifdef USE_BATCHING_COLOR
vColor = vec4( 1.0 );
#endif`).replace(`#include <beginnormal_vertex>`,`#include <beginnormal_vertex>\n${zc}`).replace(`#include <project_vertex>`,Bc),e.vertexShader=t,e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\n${Gc}${n?`varying float vFloorCard;`:``}`).replace(`#include <shadowmap_pars_fragment>`,He).replace(`#include <map_fragment>`,n?`vec4 sampledDiffuseColor = texture2D( map, vMapUv, -0.9 );
diffuseColor *= sampledDiffuseColor;`:`#include <map_fragment>`).replace(`#include <color_fragment>`,qc).replace(`#include <alphatest_fragment>`,`#include <alphatest_fragment>\n${Kc(!!n)}`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
	#if NUM_HEMI_LIGHTS > 0
		reflectedLight.indirectDiffuse += diffuseColor.rgb * hemisphereLights[ 0 ].skyColor * uFloorAO.z * ( 0.5 + 0.5 * vFloorAO );
	#endif`).replace(`#include <normal_fragment_begin>`,ze.normal_fragment_begin.replace(`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;`,`float faceDirection = 1.0;`))},i.customProgramCacheKey=()=>`fall-line-floor-${n??`near`}-v3`,i},ae=new R(u.bigEnd-3,u.bigEnd),U=new R(u.bigEnd-3,u.bigEnd),oe=new R(u.smallEnd-2.5,u.smallEnd),se=H(`cast`,null,ae),K=H(`big`,null,U),ce=H(`small`,null,oe),ue=H(`mid`,`mid`),fe=H(`distant`,`distant`),pe=new C({depthPacking:M,map:t.color,alphaTest:.5});pe.name=`floor-plants-depth`,pe.defines={...pe.defines,FLOOR_DEPTH:``},pe.onBeforeCompile=e=>{V(e),e.uniforms.uFloorNear={value:ae},e.uniforms.uFloorCast={value:re},e.uniforms.uFloorEye={value:te},e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>\n${Rc}\nuniform vec2 uFloorNear;\nuniform vec2 uFloorCast;\nuniform vec3 uFloorEye;\nattribute float leaf;`).replace(`#include <project_vertex>`,Bc)},pe.customProgramCacheKey=()=>`fall-line-floor-depth-v3`;let me=[se,K,ce,ue,fe,pe],ge=e=>{let n=t.geometries.get(e.mesh);if(!n)throw Error(`Forest floor: no mesh ${e.mesh}`);return n},_e=new G(1,1,1,1),ve=(e,t,n,r,i)=>{let a=0,o=0,s=new Int32Array(h).fill(-1);for(let e of v){if(f[e.species].big!==t)continue;let n=ge(e);a+=n.getAttribute(`position`).count,o+=n.index?.count??0}let c=new F(n,Math.max(3,a),Math.max(3,o),r);v.forEach((e,n)=>{f[e.species].big===t&&(s[n]=c.addGeometry(ge(e)))}),c.sortObjects=!1,c.perObjectFrustumCulled=!0,c.frustumCulled=!1,c.receiveShadow=!0,c.castShadow=i&&Nc,i&&(c.customDepthMaterial=pe),c.name=`floor-near-${e}`;let l=s.find(e=>e>=0)??0,u=new Int32Array(n);for(let e=0;e<n;e++){let t=c.addInstance(l);c.setVisibleAt(t,!1),u[n-1-e]=t}return c.setColorAt(0,_e),m.add(c),{mesh:c,ids:s,capacity:n,held:0,free:u,freeTop:n}},ye=[ve(`cast`,!0,u.cast,se,!0),ve(`big`,!0,u.big,K,!1),ve(`small`,!1,u.small,ce,!1)],J=(e,t,n,r)=>{let a=Jc(e),o=new Float32Array(X.buffer,r*4,t*12),s=new j(o,12,1);s.setUsage(_),a.setAttribute(`iA`,new de(s,4,0)),a.setAttribute(`iB`,new de(s,4,4)),a.setAttribute(`iC`,new de(s,4,8)),a.instanceCount=0;let c=new i(a,n);return c.frustumCulled=!1,c.receiveShadow=!0,c.castShadow=!1,c.name=e?`floor-far-mid`:`floor-far-distant`,m.add(c),{mesh:c,geometry:a,data:o,base:r,buffer:s,capacity:t,count:0,triangles:(a.index?.count??0)/3}},Y=u.pool*841*12,X=new Float32Array(Y+(u.mid+u.distant)*12),be=J(!0,u.mid,ue,Y),xe=J(!1,u.distant,fe,Y+u.mid*12),Se=s?new N(256,256,{format:p,type:ie,depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!1,minFilter:z,magFilter:z}):null;Se&&(Se.texture.name=`floor-contact`);let Ce=new G(0,0,1/64,1),we=new T({uniforms:{uFloorVariants:{value:S},uFloorContactGrid:{value:Ce}},vertexShader:`
      attribute vec4 iA;
      attribute vec4 iB;
      uniform highp sampler2D uFloorVariants;
      uniform vec4 uFloorContactGrid;
      varying vec2 vQ;
      varying float vK;
      void main() {
        int v = int( iB.y + 0.5 );
        vec4 shape = texelFetch( uFloorVariants, ivec2( v, 0 ), 0 );
        vec4 kind = texelFetch( uFloorVariants, ivec2( v, 4 ), 0 );
        float r = shape.x * iA.w * kind.g * 0.75 + 0.06;
        
        vK = kind.a * clamp( shape.y * iA.w * 2.2, 0.35, 1.0 );
        vQ = position.xy;
        vec2 w = iA.xz + position.xy * r;
        gl_Position = vec4( ( w - uFloorContactGrid.xy ) * uFloorContactGrid.z * 2.0 - 1.0, 0.0, 1.0 );
      }
    `,fragmentShader:`
      varying vec2 vQ;
      varying float vK;
      void main() {
        float a = vK * ( 1.0 - smoothstep( 0.25, 1.0, length( vQ ) ) );
        gl_FragColor = vec4( a, a, a, 1.0 );
      }
    `,depthTest:!1,depthWrite:!1,blending:5,blendEquation:104,blendSrc:201,blendDst:201,toneMapped:!1});we.name=`floor-contact`;let Te=new c,Ee=new l(-1,1,1,-1,0,1),De=[be,xe].map(e=>{let t=new O;t.setAttribute(`position`,new W(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),t.setIndex([0,1,2,0,2,3]),t.setAttribute(`iA`,new de(e.buffer,4,0)),t.setAttribute(`iB`,new de(e.buffer,4,4)),t.instanceCount=0;let n=new i(t,we);return n.frustumCulled=!1,Te.add(n),{part:e,geometry:t}}),Oe=new B,ke=0,Ae=(e,t)=>{if(!s||!Se)return;Ce.set(e-32,t-32,1/64,1);for(let e of De)e.geometry.instanceCount=e.part.count;let n=s.getRenderTarget(),r=s.getClearAlpha();s.getClearColor(Oe),s.setRenderTarget(Se),s.setClearColor(0,0),s.clear(!0,!1,!1),s.render(Te,Ee),s.setRenderTarget(n),s.setClearColor(Oe,r),ke++,Ue.map.value=Se.texture,Ue.grid.value.copy(Ce)},je=e.terrain,Me=Math.floor(je.originX/8),Ne=Math.floor(je.originZ/8),Pe=Math.floor((je.originX+(je.cols-1)*je.cell)/8)-Me+1,Fe=Math.floor((je.originZ+(je.rows-1)*je.cell)/8)-Ne+1,Ie=new Int32Array(Pe*Fe).fill(-1),Le=u.pool,Re=X,Be=new Int32Array(Le),Ve=new Int32Array(Le).fill(-1),We=new Int32Array(Le),Ge=new Float32Array(Le*2),Ke=new Int32Array(Le*841).fill(-1),qe=new Uint8Array(Le*841),Je=new Int32Array(Le),Ye=new Float32Array(10092),Xe=0,Ze=0,$e=0,et=u.range+9.6,tt=new Int32Array(256),nt=new Float32Array(256),rt=new Int32Array(Le),it=new Float32Array(Le),at=new Float32Array(Le),ot=new x,st=new ee,ct=new x,lt=new q,ut=new q,dt=new q(0,1,0),ft=new E,pt=new x,mt=new le,ht=(e,t)=>{let n=e*841+t,r=Ke[n];if(r<0)return;let i=ye[qe[n]];i.mesh.setVisibleAt(r,!1),i.free[i.freeTop++]=r,i.held--,Ke[n]=-1,Je[e]--},gt=e=>{for(let t=0;t<Be[e];t++)ht(e,t);let t=Ve[e];t>=0&&(Ie[t]=-1),Xe-=Be[e],Be[e]=0,Ve[e]=-1,Ze--,At=!0},_t=e=>{let t=-1,n=2147483647;for(let e=0;e<Le;e++){if(Ve[e]<0){t=e;break}We[e]<n&&We[e]<$e&&(n=We[e],t=e)}if(t<0)return;Ve[t]>=0&&gt(t);let r=e%Pe+Me,i=Math.floor(e/Pe)+Ne,a=d.fill(r,i,Ye),o=1/0,s=-1/0,c=t*841*12;for(let e=0;e<a*12;e++)Re[c+e]=Ye[e];for(let e=0;e<a;e++){let t=Ye[e*12+1];t<o&&(o=t),t>s&&(s=t)}Ge[t*2]=a>0?o-.3:0,Ge[t*2+1]=a>0?s+1.6:0,Be[t]=a,Ve[t]=e,Ie[e]=t,We[t]=$e,Xe+=a,Ze++,At=!0},vt=(e,t,n)=>{let r=ye[n];if(r.freeTop<=0)return;let i=(e*841+t)*12,a=Re[i+5],o=r.ids[a];if(o<0)return;let s=f[d.variantSpecies[a]],c=r.free[--r.freeTop];r.mesh.setGeometryIdAt(c,o),r.mesh.setVisibleAt(c,!0);let l=Re[i+3],u=Re[i+8],p=Re[i+9],m=Math.sqrt(Math.max(.05,1-u*u-p*p));st.setFromAxisAngle(dt,Re[i+4]),ut.set(l*s.aspect,l,l*s.aspect),ot.compose(lt.set(0,0,0),st,ut),ct.set(1,0,0,0,-s.tilt*u/m,1,-s.tilt*p/m,0,0,0,1,0,0,0,0,1),ot.premultiply(ct),ot.elements[12]=Re[i],ot.elements[13]=Re[i+1],ot.elements[14]=Re[i+2],r.mesh.setMatrixAt(c,ot);let h=.9+.2*(Re[i+11]*7.13%1);_e.set(Re[i+7]*h,Re[i+10],d.variantSpecies[a],v[a].height*l),r.mesh.setColorAt(c,_e);let g=e*841+t;Ke[g]=c,qe[g]=n,Je[e]++,r.held++},yt=(e,t,n)=>{let r=Math.min(n,e.capacity-e.count);if(r<=0)return;let i=t*841*12;X.copyWithin(e.base+e.count*12,i,i+r*12),e.count+=r},bt=e=>{e.geometry.instanceCount=e.count,e.buffer.clearUpdateRanges(),e.buffer.addUpdateRange(0,Math.max(1,e.count)*12),e.buffer.needsUpdate=!0},xt=.04,St=new Float32Array(96),Ct=0,wt=0,Tt=new Float32Array(8),Et=e=>{if(Tt.fill(0),e&&!e.crash)for(let t=0;t<2;t++){let n=t===0?e.bike.front:e.bike.rear,r=n.grounded?0:Math.max(0,n.position.y-n.contact.y-.35);Tt[t*4]=n.contact.x,Tt[t*4+1]=n.grounded?n.contact.y:n.position.y-.35,Tt[t*4+2]=n.contact.z,Tt[t*4+3]=Math.max(0,1-r/.6)}},Dt=(e,t,n,r)=>{k[e].set(t[n],t[n+1],t[n+2],t[n+3]*r)},Ot=new q(1/0,0,0),kt=new q,At=!0,jt=(e,t,n,r)=>{At=!1,Ot.set(t,n,r);let i=e.matrixWorld.elements;kt.set(i[8],i[9],i[10]),pt.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),ft.setFromProjectionMatrix(pt);let a=0;for(let e=0;e<Le;e++){let n=Ve[e];if(n<0||Be[e]===0)continue;let i=(n%Pe+Me)*8,o=(Math.floor(n/Pe)+Ne)*8,s=Math.max(i,Math.min(t,i+8)),c=Math.max(o,Math.min(r,o+8)),l=Math.sqrt((s-t)*(s-t)+(c-r)*(c-r));if(l>u.range||(mt.min.set(i-1,Ge[e*2]-1,o-1),mt.max.set(i+8+1,Ge[e*2+1]+1,o+8+1),!ft.intersectsBox(mt)))continue;let d=Math.max(Math.abs(i-t),Math.abs(i+8-t)),f=Math.max(Math.abs(o-r),Math.abs(o+8-r)),p=a++;for(;p>0&&it[p-1]>l;)it[p]=it[p-1],at[p]=at[p-1],rt[p]=rt[p-1],p--;it[p]=l,at[p]=Math.sqrt(d*d+f*f)+2,rt[p]=e}be.count=0,xe.count=0;let o=Math.max(1,I.z-I.y),s=u.smallEnd-4.5;for(let e=0;e<a;e++){let t=rt[e],n=it[e],r=Math.min(1,Math.max(0,(n-I.y)/o)),i=1+(I.x-1)*(r*r*(3-2*r)),a=Math.min(Be[t],Math.ceil(Be[t]*Math.min(1,i+.08)));at[e]>s&&n<u.farSplit&&yt(be,t,a),at[e]>u.farSplit-3&&yt(xe,t,a)}bt(be),bt(xe);let c=e.matrixWorld.elements,l=-c[8],d=-c[10],f=Math.sqrt(l*l+d*d)||1;Ae(t+l/f*64*.25,r+d/f*64*.25)},Mt=(e,t,n)=>{if(Et(e),n){wt=0;for(let e=0;e<12;e++)St.set(Tt,e*8)}for(wt+=t;wt>=xt;)wt-=xt,Ct=(Ct+1)%12,St.set(Tt,Ct*8);let r=(Ct-3+48)%12*8,i=(Ct-8+48)%12*8;Dt(0,Tt,0,1),Dt(1,Tt,4,1),Dt(2,St,r,.65),Dt(3,St,r+4,.65),Dt(4,St,i,.3),Dt(5,St,i+4,.3);let a=m.userData.pushAt;a&&k[0].set(a.x,a.y,a.z,a.w)},Nt=(e,t)=>{let n=e,r=n._multiDrawCount??0;if(!t)return r;let i=0;for(let e=0;e<r;e++)i+=n._multiDrawCounts?.[e]??0;return i/3},Pt={cast:0,castTriangles:0,big:0,bigTriangles:0,small:0,smallTriangles:0,mid:0,midTriangles:0,distant:0,distantTriangles:0,held:0,cells:0,contactDraws:0};return m.userData.readStats=()=>(Pt.cast=Nt(ye[0].mesh,!1),Pt.castTriangles=Nt(ye[0].mesh,!0),Pt.big=Nt(ye[1].mesh,!1),Pt.bigTriangles=Nt(ye[1].mesh,!0),Pt.small=Nt(ye[2].mesh,!1),Pt.smallTriangles=Nt(ye[2].mesh,!0),Pt.mid=be.count,Pt.midTriangles=be.count*be.triangles,Pt.distant=xe.count,Pt.distantTriangles=xe.count*xe.triangles,Pt.held=Xe,Pt.cells=Ze,Pt.contactDraws=ke,Pt),{object:m,get count(){return Xe},get drawn(){let e=be.count+xe.count;for(let t of ye)e+=Nt(t.mesh,!1);return e},get drawnTriangles(){let e=be.count*be.triangles+xe.count*xe.triangles;for(let t of ye)e+=Nt(t.mesh,!0);return e},get cells(){return Ze},capacity:Le,update(e,t,n,r,i=!1){$e++;let a=e.position.x,o=e.position.y,s=e.position.z;te.set(a,o,s);let c=0,l=Math.max(0,Math.floor((a-et)/8)-Me),d=Math.min(Pe-1,Math.floor((a+et)/8)-Me),f=Math.max(0,Math.floor((s-et)/8)-Ne),p=Math.min(Fe-1,Math.floor((s+et)/8)-Ne);for(let e=f;e<=p;e++)for(let t=l;t<=d;t++){let n=(t+Me+.5)*8,r=(e+Ne+.5)*8,i=(n-a)*(n-a)+(r-s)*(r-s);if(i>et*et)continue;let o=e*Pe+t,l=Ie[o];if(l>=0){We[l]=$e;continue}let u=Math.min(c,255);if(!(c>=256&&i>=nt[u])){for(;u>0&&nt[u-1]>i;)nt[u]=nt[u-1],tt[u]=tt[u-1],u--;nt[u]=i,tt[u]=o,c<256&&c++}}let m=performance.now(),h=(u.bigEnd+8)*(u.bigEnd+8);for(let e=0;e<c&&!(!(r||(i||$e<3)&&nt[e]<h)&&(e>=(i?u.budget*4:u.budget)||performance.now()-m>2.5));e++)_t(tt[e]);let g=u.bigEnd+2+8;for(let e=0;e<Le;e++){let t=Ve[e];if(t<0)continue;let n=(t%Pe+Me+.5)*8,r=(Math.floor(t/Pe)+Ne+.5)*8,i=Math.sqrt((n-a)*(n-a)+(r-s)*(r-s)),c=Be[e];if(i>g){if(Je[e]>0)for(let t=0;t<c;t++)ht(e,t)}else for(let t=0;t<c;t++){let n=(e*841+t)*12,r=Re[n]-a,i=Re[n+1]-o,c=Re[n+2]-s,l=Math.sqrt(r*r+i*i+c*c),d=e*841+t,f=Ke[d]>=0?qe[d]:-1,p=-1;if(w[Re[n+5]]===1){let e=u.castEnd+(f===0?.5:-.5),t=u.bigEnd+(f>=0?1.5:.5);p=l<e?0:l<t?1:-1}else p=l<u.smallEnd+(f>=0?1.5:.5)?2:-1;p!==f&&(f>=0&&ht(e,t),p>=0&&vt(e,t,p))}}let _=e.matrixWorld.elements,v=_[8]*kt.x+_[9]*kt.y+_[10]*kt.z,y=(a-Ot.x)*(a-Ot.x)+(o-Ot.y)*(o-Ot.y)+(s-Ot.z)*(s-Ot.z);(At||r||i||y>.36||v<.9994)&&jt(e,a,o,s),Mt(t,n,r||i)},dispose(){for(let e of ye)m.remove(e.mesh),e.mesh.dispose();for(let e of[be,xe])m.remove(e.mesh),e.geometry.dispose();S.dispose();for(let e of me)e.dispose();for(let e of De)e.geometry.dispose();Te.clear(),we.dispose(),Se?.dispose(),Se&&Ue.map.value===Se.texture&&Ue.reset()}}}function Xc(e,t,n){if(!e)return!1;for(let r of e)if(r.trail===t){if(r.kind===`jump`||r.kind===`drop`||r.kind===`ledge`){if(n>r.approach.s-3&&n<r.end+4)return!0}else if((r.kind===`rollers`||r.kind===`chute`||r.kind===`ladder`)&&n>r.approach.s-3&&n<r.end+3)return!0}return!1}function Zc(e){let t=Math.imul(e^e>>>16,2146121005);return t=Math.imul(t^t>>>15,2221713035),(t^t>>>16)>>>2}var Qc=1/1073741824,$c=40;function el(e,t){let n=[],r=e.terrain,i=(e,t,n)=>{let i=Math.max(0,Math.min(t-1,n));return et(r,e[i*3],e[i*3+2])},a=(e,t,n)=>{if(Math.abs(e[n*3+1]-i(e,t,n))>.25)return!1;for(let r=n-5;r<=n+2;r++)if(!(r<2||r>t-3)&&i(e,t,r)-(i(e,t,r-2)+i(e,t,r+2))/2>.05)return!1;return!0},o=-1,s=-1,c=e.spawns?.[0];if(c){let t=1/0;for(let n=0;n<e.trails.length;n++){let r=e.trails[n].points,i=0;for(let a=0;a<r.length/3;a++){a>0&&(i+=Math.hypot(r[a*3]-r[a*3-3],r[a*3+2]-r[a*3-1]));let l=Math.hypot(r[a*3]-c.position.x,r[a*3+2]-c.position.z);(l<t||l===t&&o>=0&&e.trails[n].id<e.trails[o].id)&&(t=l,o=n,s=i)}}t>30&&(o=-1)}for(let r=0;r<e.trails.length;r++){let i=e.trails[r],c=i.points,l=Math.floor(c.length/3);if(l<3)continue;let u=2166136261;for(let e=0;e<i.id.length;e++)u=Math.imul(u^i.id.charCodeAt(e),16777619);let d=Zc(e.seed^u),f=0,p=0,m=0,h=6+Zc(d)*Qc*18,g=r===o?s+$c:-1,_=g<0;for(let r=1;r<l;r++){let o=c[r*3]-c[(r-1)*3],s=c[r*3+2]-c[(r-1)*3+2],u=Math.hypot(o,s);if(f+=u,u<1e-4)continue;let v=!_&&f>=g;if(!v&&f<h)continue;let y=Zc(d^Math.imul(++p,2246822507));v||(h=f+24+Zc(y)*Qc*22);let b=c[r*3],x=c[r*3+2];if(!a(c,l,r)||Xc(e.features,i.id,f)||!v&&g>=0&&Math.abs(f-g)<14||!v&&t(b,x)<.12&&Zc(y^81)*Qc>.8)continue;let S=o/u,C=s/u,w=(i.widths?.[r]??i.width)*.5,T=Math.max(0,r-4),E=Math.min(l-1,r+4),D=c[r*3]-c[T*3],ee=c[r*3+2]-c[T*3+2],O=c[E*3]-c[r*3],k=c[E*3+2]-c[r*3+2],A=(D*k-ee*O)/Math.max(1e-6,Math.hypot(D,ee)*Math.hypot(O,k)),j=v||m%2==1,M;M=j?(Zc(y^51)*Qc-.5)*w*.5:Math.abs(A)>.06?(A>0?-1:1)*w*(.25+.5*Zc(y^51)*Qc):(Zc(y^119)*Qc<.5?-1:1)*w*Zc(y^51)*Qc*Zc(y^52)*Qc;let N=(Zc(y^153)*Qc-.5)*(j?.4:.7),P=Math.cos(N),F=Math.sin(N);n.push(b-C*M,x+S*M,S*P-C*F,C*P+S*F,v?2.8:j?1.8+Zc(y^4660)*Qc*1.4:1.3+Zc(y^4660)*Qc*1.7,v?w+1:j?w+.4+Zc(y^17185)*Qc*.5:.75+Zc(y^17185)*Qc*.65+w*.2,v?.24:j?.16+Zc(y^2748)*Qc*.08:.08+Zc(y^2748)*Qc*.06,y>>>8),m++,v&&(_=!0)}}let l=new Float32Array(n);return{data:l,count:l.length/8,heap(e,t){let n=t[0],r=t[1],i=e*8,a=n-l[i],o=r-l[i+1],s=l[i+2],c=l[i+3],u=l[i+4],d=l[i+5],f=(a*s+o*c)/u,p=(o*s-a*c)/d,m=Math.atan2(p,f),h=l[i+7],g=1+.16*Math.sin(m*3+h)+.1*Math.sin(m*5+h*1.7)+.06*Math.sin(m*9+h*.3),_=(f*f+p*p)/(g*g);if(_>=1){t[0]=0,t[1]=0,t[2]=0;return}let v=l[i+6],y=1-_;t[0]=v*y*y*(.55+.45*y);let b=-v*(2*y*(.55+.45*y)+.45*y*y),x=2/(g*g),S=x*f/u,C=x*p/d;t[1]=b*(S*s-C*c),t[2]=b*(S*c+C*s)}}}var tl=256,nl=tl*4,rl=tl*2;function il(e,t,n){let r=e.updateRanges[0];r&&(r.start=t*e.itemSize,r.count=n*e.itemSize,e.needsUpdate=!0)}function al(e){e.updateRanges.length=0,e.updateRanges.push({start:0,count:0}),e.clearUpdateRanges=()=>e}var ol=`leafData`,sl=2e6,cl=1e5,ll=[`#cf9f45`,`#c99a3a`,`#d6b04e`,`#d2aa4a`,`#a8873c`,`#b08a42`,`#bf8434`,`#b0703a`,`#a5653a`,`#94593a`,`#8a5e34`,`#c4923c`,`#d8a83e`,`#8d8a3e`,`#9a3e2a`].map(e=>new B(e));function ul(e){let t=Math.imul(e^e>>>16,2146121005);return t=Math.imul(t^t>>>15,2221713035),(t^t>>>16)>>>0}function dl(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=e-r,o=t-i,s=a*a*(3-2*a),c=o*o*(3-2*o),l=(e,t)=>ul(n^Math.imul(e,668265261)^Math.imul(t,374761393))/4294967296,u=l(r,i),d=l(r+1,i),f=l(r,i+1),p=l(r+1,i+1);return u+(d-u)*s+(f-u)*c+(u-d-f+p)*s*c}function fl(e,t){if(t<=0||t>=1)return 0;if(e===0)return .3*Math.sin(Math.PI*t**.85)**.75*(1-.18*t);if(e===1){let e=Math.min(1,t/.28),n=((1-t)/.72)**1.1;return .34*Math.sin(e*Math.PI/2)**.55*(t<.28?1:n)}return .36*Math.sin(Math.PI*t**.75)**.6*(1-.1*t)}function pl(e,t,n){if(e===2){let e=t-0,r=n-.36,i=Math.hypot(e,r),a=Math.atan2(e,r),o=[0,1.26,-1.26,2.35,-2.35],s=[.6,.5,.5,.3,.3],c=.13;for(let e=0;e<o.length;e++){let t=Math.abs(a-o[e]);t>Math.PI&&(t=2*Math.PI-t);let n=Math.max(0,1-t/.62),r=.035*Math.max(0,Math.sin(t*16))*n;c=Math.max(c,.13+(s[e]-.13)*n**1.6+r)}return c-i}let r=fl(e,n);if(r<=0)return-1;let i=0;if(e===0)i=.012*Math.sin(n*Math.PI*18);else if(e===1){let e=n*22%1,t=n*11%1;i=-.022*e-.012*t+.02}else i=-.014*Math.abs(Math.sin(n*Math.PI*9));return r+i*Math.min(1,r*6)-Math.abs(t)}function ml(e,t,n,r,i,a,o){o[0]=0;let s=pl(e,t,n),c=n<.02&&n>-.07&&Math.abs(t)<.012-n*.04;if(!(s>0||c))return;if(o[0]=1,!(s>0)){o[1]=.62,o[2]=.52,o[3]=.4;return}let l=Math.abs(t),u=Math.max(0,1-l/.012)*(1-n*.6);if(e===2){let e=n-.36,r=Math.atan2(t,e),i=Math.hypot(t,e);for(let e of hl){let t=Math.abs(r-e);t>Math.PI&&(t=2*Math.PI-t),u=Math.max(u,Math.max(0,1-t*i/.01)*(1-i))}}else{let t=e===1?.075:e===0?.085:.12,r=n-l*(e===3?.9:.65),i=Math.abs((r/t%1+1)%1-.5)*2;u=Math.max(u,Math.max(0,(i-.86)/.14)*.55*(1-l*2))}let d=Math.max(0,1-s/.045),f=dl(r/22,i/22,a)*.6+dl(r/7,i/7,a^7)*.4,p=.86+.18*f-.24*d*d+.16*u,m=dl(r/4.5,i/4.5,a^99);m>.83&&(p*=.55+(1-m)*2),o[1]=p*(1+.04*u),o[2]=p*(1-.04*d),o[3]=p*(1-.12*d-.06*f)}var hl=[0,1.26,-1.26,2.35,-2.35],gl=[[1.12,1.02,.8],[1,.82,.7],[.86,.74,.66],[1.08,1.1,.86],[.98,.7,.55],[.78,.7,.62]],_l=null;function vl(){let e=new a(_l??=yl(),nl,rl,b,ie);return e.colorSpace=``,e.magFilter=z,e.minFilter=ce,e.generateMipmaps=!0,e.anisotropy=4,e.name=`forest-leaf-atlas`,e.needsUpdate=!0,e}function yl(){let e=new Uint8Array(nl*rl*4),t=new Float32Array(4);for(let n=0;n<8;n++){let r=n%4*tl,i=Math.floor(n/4)*tl,a=ul(20973^n),o=n>=4,s=o?5+a%4:1;for(let c=0;c<tl;c++)for(let l=0;l<tl;l++){let u=(l+.5)/tl,d=(c+.5)/tl,f=0,p=0,m=0,h=0;if(!o)ml(n,u-.5,(d-.06)/.9,l,c,a,t),t[0]>0&&(f=1,p=t[1],m=t[2],h=t[3]);else for(let e=s-1;e>=0&&f===0;e--){let r=ul(a^Math.imul(e+1,2654435761)),i=e===0?n-4:r%4,o=.3+ul(r^1)/4294967296*.4,g=.3+ul(r^2)/4294967296*.4,_=ul(r^3)/4294967296*Math.PI*2,v=.36+ul(r^4)/4294967296*.16,y=u-o,b=d-g,x=Math.cos(_),S=Math.sin(_);if(ml(i,(y*x+b*S)/v,(-y*S+b*x)/v/.9+.45,l,c,r,t),t[0]>0){f=1;let n=gl[r%gl.length],i=.72+.28*e/(s-1);p=t[1]*n[0]*i,m=t[2]*n[1]*i,h=t[3]*n[2]*i}}let g=((i+c)*nl+r+l)*4;e[g]=Math.max(1,Math.min(255,Math.round(p*230))),e[g+1]=Math.max(0,Math.min(255,Math.round(m*230))),e[g+2]=Math.max(0,Math.min(255,Math.round(h*230))),e[g+3]=f>0?255:0,f===0&&(e[g]=0)}}for(let t=0;t<6;t++)for(let t=0;t<rl;t++)for(let n=0;n<nl;n++){let r=(t*nl+n)*4;if(!(e[r]>0))for(let[i,a]of bl){let o=n+i,s=t+a;if(o<0||s<0||o>=nl||s>=rl)continue;let c=(s*nl+o)*4;if(e[c]!==0){e[r]=e[c],e[r+1]=e[c+1],e[r+2]=e[c+2];break}}}return e}var bl=[[1,0],[-1,0],[0,1],[0,-1]];function xl(e,t){let n=new Float32Array(e*t*3),r=new Float32Array(e*t*2),i=new Float32Array(e*t*3);for(let a=0;a<t;a++)for(let o=0;o<e;o++){let s=a*e+o,c=o/(e-1),l=a/(t-1);n[s*3]=c-.5,n[s*3+1]=0,n[s*3+2]=l-.5,i[s*3+1]=1,r[s*2]=c*.25,r[s*2+1]=l*.5}let a=[];for(let n=0;n<t-1;n++)for(let t=0;t<e-1;t++){let r=n*e+t,i=r+1,o=r+e,s=o+1;t<(e-1)/2?a.push(r,o,s,r,s,i):a.push(r,o,i,i,o,s)}let o=new fe;return o.setAttribute(`position`,new W(n,3)),o.setAttribute(`normal`,new W(i,3)),o.setAttribute(`uv`,new W(r,2)),o.setIndex(a),o.boundingSphere=null,o.computeBoundingSphere(),o}var Sl=`
attribute vec4 leafData;
varying float vLeafLift;
varying float vLeafFlight;
`,Cl=`
vec3 transformed = vec3( position );
{
  float flAcross = transformed.x * 2.0;
  float flAlong = transformed.z * 2.0;
  float flTip = max( flAlong, 0.0 );
  float flBase = max( -flAlong, 0.0 );
  transformed.y = leafData.y * flAcross * flAcross + abs( leafData.y ) * 0.35 * abs( flAcross )
    + leafData.z * flTip * flTip + leafData.z * 0.25 * flBase * flBase;
  // How far this point of a lying leaf is off the ground (a flat card: a little all over).
  vLeafLift = leafData.y == 0.0 && leafData.z == 0.0
    ? 0.012
    : transformed.y - min( 0.0, leafData.y * 1.35 );
  // A leaf in the air: 2e6 and up, its look blended toward a lying leaf's as it comes down
  // (1e5 a unit), so it lands looking as it will lie.
  vLeafFlight = leafData.w > 1.5e6 ? clamp( ( leafData.w - 2e6 ) / 1e5, 0.0, 1.0 ) : 0.0;
  #ifdef USE_INSTANCING
    vec3 flOrigin = ( modelMatrix * instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz;
  #else
    vec3 flOrigin = ( modelMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz;
  #endif
  float flDistance = distance( flOrigin, cameraPosition );
  float flScale = 1.0 - smoothstep( leafData.w, leafData.w + ${22 .toFixed(1)}, flDistance );
  transformed *= flScale;
}
`,wl=`
vec3 objectNormal = vec3( 0.0, 1.0, 0.0 );
{
  // The bent surface's normal in the grid's own space; three carries it through the instance's
  // non-uniform scale with the inverse transpose (defaultnormal_vertex).
  float flDx = leafData.y * 8.0 * position.x + abs( leafData.y ) * 0.7 * sign( position.x );
  float flDz = leafData.z * 8.0 * max( position.z, 0.0 ) - leafData.z * 2.0 * max( -position.z, 0.0 );
  objectNormal = vec3( -flDx, 1.0, -flDz );
}
#ifdef USE_TANGENT
  vec3 objectTangent = vec3( tangent.xyz );
#endif
`,Tl=`
#ifdef USE_MAP
  vMapUv = uv + vec2( mod( leafData.x, 4.0 ) * 0.25, floor( leafData.x * 0.25 + 0.01 ) * 0.5 );
#endif
`,El=`
#ifdef USE_MAP
{
  vec2 flDu = dFdx( vMapUv ) * vec2( 1024.0, 512.0 );
  vec2 flDv = dFdy( vMapUv ) * vec2( 1024.0, 512.0 );
  float flLod = 0.5 * log2( max( max( dot( flDu, flDu ), dot( flDv, flDv ) ), 1e-6 ) );
  diffuseColor.a = min( 1.0, diffuseColor.a * ( 1.0 + 0.22 * clamp( flLod, 0.0, 5.0 ) ) );
}
#endif
if ( !gl_FrontFacing ) {
  // The underside: paler and duller.
  float flGrey = dot( diffuseColor.rgb, vec3( 0.3, 0.55, 0.15 ) );
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( flGrey ), 0.3 ) * 1.08;
}
`,Dl=`
{
  // Sun through a thin leaf: the far face lit, glowing warmer and brighter toward the sun.
  float flBack = max( dot( -geometryNormal, directLight.direction ), 0.0 );
  float flToward = pow( max( dot( -directLight.direction, geometryViewDir ), 0.0 ), 3.0 );
  vec3 flTint = material.diffuseColor * ( 0.6 + 0.9 * material.diffuseColor );
  reflectedLight.directDiffuse += directLight.color * flTint * flBack * ( 0.45 + 1.6 * flToward ) * uLeafThrough * ( 1.0 + 0.6 * vLeafFlight ) * RECIPROCAL_PI;
}
`;function Ol(){let e=vl(),t=new g({map:e,roughness:.78,metalness:0,side:2,alphaTest:.5,alphaToCoverage:!0});t.name=`forest-leaves`;let n={value:.85};t.onBeforeCompile=e=>{e.uniforms.uLeafThrough=n,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>\n${Sl}`).replace(`#include <begin_vertex>`,Cl).replace(`#include <beginnormal_vertex>`,wl).replace(`#include <uv_vertex>`,`#include <uv_vertex>\n${Tl}`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uLeafThrough;
varying float vLeafLift;
varying float vLeafFlight;`).replace(`#include <color_fragment>`,`#include <color_fragment>
diffuseColor.rgb *= mix( mix( 0.74, 1.0, smoothstep( 0.0, 0.02, vLeafLift ) ), 1.0, vLeafFlight );`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
roughnessFactor = mix( roughnessFactor, 0.42, vLeafFlight );`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
totalEmissiveRadiance += diffuseColor.rgb * diffuseColor.rgb * mix( 0.13, 0.2, vLeafFlight );`).replace(`#include <alphatest_fragment>`,`${El}\n#include <alphatest_fragment>`).replace(`#include <lights_fragment_begin>`,ze.lights_fragment_begin.replaceAll(`RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );`,`RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n${Dl}`))},t.customProgramCacheKey=()=>`forest-leaves-v5`;let r=xl(3,2),i=xl(2,2),a=xl(3,4),o=[];return{material:t,atlas:e,rest:r,card:i,flight:a,createMesh(e,n,r){let i=n.clone(),a=new k(new Float32Array(r*4),4);a.setUsage(_),i.setAttribute(ol,a);let s=new y(i,t,r);return s.name=e,s.frustumCulled=!1,s.receiveShadow=!0,s.castShadow=!1,s.instanceMatrix.setUsage(_),s.instanceMatrix.array.fill(0),s.instanceColor=new k(new Float32Array(r*3),3),s.instanceColor.setUsage(_),s.count=0,al(s.instanceMatrix),al(s.instanceColor),al(a),o.push(s),s},release(e){let t=o.indexOf(e);t<0||(o.splice(t,1),e.removeFromParent(),e.dispose(),e.geometry.dispose())},dispose(){for(;o.length>0;)this.release(o[o.length-1]);r.dispose(),i.dispose(),a.dispose(),t.dispose(),e.dispose()}}}var kl=8,Al=6,jl=4,Ml=9,Nl=2,Pl=250,Fl=120;function Il(e){let t=Math.imul(e^e>>>16,2146121005);return t=Math.imul(t^t>>>15,2221713035),(t^t>>>16)>>>2}var Ll=1/1073741824;function Rl(e,t){let n=e[1],r=e[2],i=Math.floor(n),a=Math.floor(r),o=n-i,s=r-a,c=o*o*(3-2*o),l=s*s*(3-2*s),u=Il(t^Math.imul(i,668265261)^Math.imul(a,374761393))*Ll,d=Il(t^Math.imul(i+1,668265261)^Math.imul(a,374761393))*Ll,f=Il(t^Math.imul(i,668265261)^Math.imul(a+1,374761393))*Ll,p=Il(t^Math.imul(i+1,668265261)^Math.imul(a+1,374761393))*Ll;e[0]=u+(d-u)*c+(f-u)*l+(u-d-f+p)*c*l}var zl=1073741823;function Bl(e){return{mesh:e,owner:new Int32Array(e.instanceMatrix.count).fill(-1),used:0,top:0,cursor:0,dirtyFrom:zl,dirtyTo:-1}}var Vl=400;function Hl(e,t,n,r){let i=t.forest.litter,a=i.fadeFar-i.fadeNear,o=i.fadeFar+22+Al+Nl+Ml,s=Math.ceil(o/kl)+1,c=s*2+1,l=c*c,u=i.pool,d=new Float32Array(u*3),f=new Float32Array(u*3),p=new Float32Array(u),m=new Float32Array(u*2),h=new Float32Array(u*3),g=new Float32Array(u*3),_=new Float32Array(u),v=new Uint8Array(u),y=new Uint8Array(u),b=new Uint8Array(u),x=new Int32Array(u),S=new Int32Array(l),C=new Int32Array(u).fill(-1),w=new Float32Array(u),T=new Uint32Array(u),E=new Int32Array(u).fill(-1),ee=new Int32Array(u).fill(-1),O=new Int32Array(u);for(let e=0;e<u;e++)O[e]=u-1-e;let k=u,A=new Int32Array(l).fill(-1),j=new Int32Array(u).fill(-1),M=new Int32Array(l).fill(-2147483648),N=new Int32Array(l).fill(-2147483648),P=new Float32Array(l).fill(-1),F=new Float32Array(l),I=new Uint8Array(l),L=new Float64Array(l).fill(-1/0),te=new Float64Array(1),ne=0,re=Ol(),R=re.createMesh(`forest-resting-leaves`,re.card,i.mesh),z=re.createMesh(`forest-drift-leaves`,re.rest,i.heapMesh),B=[Bl(R),Bl(z)],V=new D;V.name=`forest-resting-leaves`,V.add(R,z);let H=e.terrain,ie=H.originX+(H.cols-1)*H.cell,ae=H.originZ+(H.rows-1)*H.cell,U=Math.ceil((ie-H.originX)/kl)+1,oe=Math.ceil((ae-H.originZ)/kl)+1,W=new Float32Array(U*oe);for(let t of e.solids){if(t.kind!==`tree`||t.visual?.type!==`prop`||t.visual.set!==`birch`&&t.visual.set!==`beech`)continue;let e=(t.position.x-H.originX)/kl,n=(t.position.z-H.originZ)/kl,r=(t.visual.set===`birch`?6:9)*t.scale/kl;for(let t=Math.max(0,Math.floor(n-r));t<=Math.min(oe-1,n+r);t++)for(let i=Math.max(0,Math.floor(e-r));i<=Math.min(U-1,e+r);i++){let a=Math.max(0,1-Math.hypot(i-e,t-n)/r);W[t*U+i]=Math.min(1,W[t*U+i]+a)}}let se=new Float64Array(3),G=()=>{let e=(se[1]-H.originX)/kl,t=(se[2]-H.originZ)/kl;if(!(e>=0&&t>=0&&e<=U-1&&t<=oe-1)){se[0]=0;return}let n=Math.min(U-2,Math.floor(e)),r=Math.min(oe-2,Math.floor(t)),i=e-n,a=t-r;se[0]=(W[r*U+n]*(1-i)+W[r*U+n+1]*i)*(1-a)+(W[(r+1)*U+n]*(1-i)+W[(r+1)*U+n+1]*i)*a},K=(e,t)=>(se[1]=e,se[2]=t,G(),se[0]),q=el(e,K),ce=new Float64Array(3),le=0,ue=!1,de=-2147483648,fe=-2147483648,pe=new Float64Array(2).fill(1/0),me=(e,t)=>{t<e.dirtyFrom&&(e.dirtyFrom=t),t>e.dirtyTo&&(e.dirtyTo=t)},he=e=>{ne++;let t=ee[e];if(t<0)return;let n=B[+(t>=u)],r=t>=u?t-u:t,o=n.mesh.instanceMatrix.array,s=e*3,c=f[s],l=f[s+1],v=f[s+2],y=p[e],b=Math.cos(y),x=Math.sin(y),S=b*c+x*v;b-=c*S;let C=-l*S;x-=v*S;let w=1/Math.sqrt(b*b+C*C+x*x);b*=w,C*=w,x*=w;let T=C*v-x*l,E=x*c-b*v,D=b*l-C*c,O=m[e*2],k=m[e*2+1],A=r*16;o[A]=b*O,o[A+1]=C*O,o[A+2]=x*O,o[A+3]=0,o[A+4]=c,o[A+5]=l,o[A+6]=v,o[A+7]=0,o[A+8]=T*k,o[A+9]=E*k,o[A+10]=D*k,o[A+11]=0,o[A+12]=d[s],o[A+13]=d[s+1],o[A+14]=d[s+2],o[A+15]=1;let j=n.mesh.instanceColor.array;j[r*3]=h[s],j[r*3+1]=h[s+1],j[r*3+2]=h[s+2];let M=n.mesh.geometry.getAttribute(ol).array,N=+(t>=u);M[r*4]=g[s],M[r*4+1]=g[s+1]*N,M[r*4+2]=g[s+2]*N,M[r*4+3]=i.fadeFar-a*_[e],me(n,r)},ge=e=>{let t=B[+(e>=u)],n=e>=u?e-u:e;t.mesh.instanceMatrix.array.fill(0,n*16,n*16+16),me(t,n)},_e=e=>{let t=ee[e];if(t<0)return;ge(t);let n=B[+(t>=u)],r=t>=u?t-u:t;n.owner[r]=-1,n.used--,r<n.cursor&&(n.cursor=r),ee[e]=-1},ve=e=>{let t=y[e]===1,n=B[+!!t],r=n.owner;if(n.used>=r.length)return!1;let i=n.cursor;for(;r[i]>=0;)i++;return n.cursor=i+1,n.used++,r[i]=e,i>=n.top&&(n.top=i+1),ee[e]=t?i+u:i,!0},ye=new Float64Array(3),J=new Float64Array(4),Y=e=>{let t=d[e*3],n=d[e*3+2],i=J[0],a=r.q;a[0]=t,a[1]=n,a[4]=i,r.sample();let o=a[2];a[0]=t+.1,r.sample();let s=a[2];a[0]=t,a[1]=n+.1,r.sample();let c=a[2],l=(s-o)/.1,u=(c-o)/.1;return!Number.isFinite(o+l+u)||l*l+u*u>2.5?!1:(ye[0]=o,ye[1]=l,ye[2]=u,!0)},X=e=>{let t=e*3,n=J[1];if(!Y(e))return!1;let r=ye[1]+J[2],i=ye[2]+J[3],a=Math.sqrt(r*r+1+i*i);f[t]=-r/a,f[t+1]=1/a,f[t+2]=-i/a;let o=g[t+1];return d[t+1]=ye[0]+n+.005+(o<0?-o*1.35:0),!0},be=(e,t)=>{j[t]=A[e],A[e]=t,E[t]=e},xe=()=>k===0?-1:O[--k],Se=(t,n,r,i)=>{let a=n*3,o=Il(r^17767)*Ll,s=Il(r^9320)*Ll,c=Math.floor(Il(r^4951)*Ll*4*.999),l=c===2&&s>.55?0:c;if(!i&&Il(r^49601)*Ll<.42){let e=.26+o*.16;m[n*2]=e,m[n*2+1]=e,g[a]=4+l,g[a+1]=0,g[a+2]=0}else{let t=l===0?.085+o*.06:l===1?.06+o*.04:l===2?.1+o*.07:.06+o*.035;m[n*2+1]=t,m[n*2]=t*(l===2?1:l===3?.95:l===1?.8:.66),g[a]=l;let c=Il(r^20817)*Ll<(i?.7:.78)?1:-.6;g[a+1]=c*t*(.05+s*(i?.2:.14)),g[a+2]=t*(.02+Il(r^24929)*Ll*(i?.16:.1));let u=tt(e,`season.leaves`,0);u>0&&(g[a+1]=g[a+1]*(1-.8*u),g[a+2]=g[a+2]*(1-.8*u))}p[n]=Il(r^39030)*Ll*Math.PI*2;let u=ll[Il(r^57072)%ll.length],d=Il(r^48879)*Ll*(i?.5:1),f=(i?1.05:.92)-d*.18+Il(r^65261)*Ll*.16,_=d*.25;h[a]=(u.r*(1-_)+.16*_)*f,h[a+1]=(u.g*(1-_)+.1*_)*f,h[a+2]=(u.b*(1-_)+.05*_)*f;let x=1-.32*tt(e,`season.leaves`,0);if(x<1)for(let e=0;e<3;e++)h[a+e]=h[a+e]*x;y[n]=+!!i,b[n]=0,C[n]=-1,w[n]=0,v[n]=1,le++,be(t,n)},Ce=e=>{ve(e)?he(e):(v[e]=0,le--)},we=(e,t)=>{for(let n=A[e];n>=0;n=j[n])if(b[n]===1&&x[n]===t)return!0;return!1},Te=(e,t)=>{A[e]=j[t],j[t]=-1,E[t]=-1,v[t]=0,le--,O[k++]=t},Ee=new Float64Array(2),De=(t,r,a)=>{let o=Ee[0],s=Ee[1],c=Il(e.seed^Math.imul(r,73856093)^Math.imul(a,19349663));for(let l=0;l<kl;l++)for(let u=0;u<kl;u++){let f=r*kl+u+.5,p=a*kl+l+.5;if(f<H.originX+.5||p<H.originZ+.5||f>ie-.5||p>ae-.5)continue;let m=Math.min(H.cols-1,Math.max(0,Math.round((f-H.originX)/H.cell))),h=Math.min(H.rows-1,Math.max(0,Math.round((p-H.originZ)/H.cell))),g=h*H.cols+m,v=n.half[g],y=n.dist[g],b=y-v;se[1]=f,se[2]=p,G();let C=se[0],w;if(v>0&&b<-.25){let e=Math.min(1,y/Math.max(.3,v*.75));w=(9+12*C)*(.45+.55*e*e)}else w=v>0?(5+14*C)*Math.exp(-Math.max(0,b-1)/2.2):.4+2.5*C;if(v>0){let e=(b-.15)/.9;w+=(24+30*C)*Math.exp(-e*e)}let E=H.heights,D=Math.max(0,m-2)+h*H.cols,ee=Math.min(H.cols-1,m+2)+h*H.cols,O=Math.max(0,h-2)*H.cols+m,k=Math.min(H.rows-1,h+2)*H.cols+m,A=(E[D]+E[ee]+E[O]+E[k])*.25-E[g];w*=1+Math.max(0,Math.min(1.4,A*6)),se[1]=f/3.2,se[2]=p/3.2,Rl(se,e.seed^24301),w*=.3+1.4*se[0],w*=i.density;let j=Il(c^Math.imul(l*kl+u+1,2654435761)),M=Math.floor(w+Il(j)*Ll);for(let e=0;e<M;e++){let n=Il(j^Math.imul(e+1,2246822507)),r=Il(n^30583)*Ll;if(r<o||r>=s||S[t]>0&&we(t,n))continue;let i=xe();if(i<0)return;let a=i*3;d[a]=f-.5+Il(n^4660)*Ll,d[a+2]=p-.5+Il(n^39030)*Ll,T[i]=T[i]+1>>>0,_[i]=r,x[i]=n,Se(t,i,n,!1);let c=.12;J[0]=1/0,J[1]=0,J[2]=(Il(n^12593)*Ll-.5)*c,J[3]=(Il(n^16705)*Ll-.5)*c,X(i)?Ce(i):Te(t,i)}}},Oe=(t,n,r)=>{let a=n*kl,o=r*kl,s=q.data;for(let n=0;n<q.count;n++){let r=n*8,c=s[r+4]*1.3+.5,l=s[r],u=s[r+1];if(l+c<a||l-c>a+kl||u+c<o||u-c>o+kl)continue;let f=Il(e.seed^860663^Math.imul(n+1,1663821227)),p=Math.max(a,l-c),m=Math.min(a+kl,l+c),h=Math.max(o,u-c),g=Math.min(o+kl,u+c);for(let c=Math.floor(h*4)/4;c<g;c+=.25)for(let l=Math.floor(p*4)/4;l<m;l+=.25){if(l<a||c<o||l>=a+kl||c>=o+kl||(ce[0]=l+.125,ce[1]=c+.125,q.heap(n,ce),ce[0]<=0))continue;let u=ce[0]/s[r+6],p=Il(f^Math.imul(Math.round(l*4),668265261)^Math.imul(Math.round(c*4),374761393)),m=Math.floor(Fl*.0625*i.drift*(.35+.65*Math.min(1,u*2.5))+Il(p)*Ll);for(let r=0;r<m;r++){let i=Il(p^Math.imul(r+1,2246822507)),a=xe();if(a<0)return;let o=a*3,s=l+Il(i^4660)*Ll*.25,u=c+Il(i^39030)*Ll*.25;if(ce[0]=s,ce[1]=u,q.heap(n,ce),ce[0]<=.002){O[k++]=a;continue}d[o]=s,d[o+2]=u,T[a]=T[a]+1>>>0,_[a]=Il(i^30583)*Ll*.5,Se(t,a,i,!0),C[a]=n,w[a]=ce[0];let f=1.1*(1-.6*tt(e,`season.leaves`,0));J[0]=1/0,J[1]=ce[0]*(.82+.18*Il(i^8738)*Ll),J[2]=ce[1]+(Il(i^12593)*Ll-.5)*f,J[3]=ce[2]+(Il(i^16705)*Ll-.5)*f,X(a)?Ce(a):Te(t,a)}}}},ke=e=>{let t=A[e];for(;t>=0;){let e=j[t];v[t]===1&&le--,v[t]=0,_e(t),T[t]=T[t]+1>>>0,j[t]=-1,E[t]=-1,O[k++]=t,t=e}A[e]=-1,S[e]=0,P[e]=-1,I[e]=0,L[e]=-1/0},Ae=e=>{let t=Ee[0];if(t<=0){ke(e);return}let n=-1,r=A[e];for(;r>=0;){let i=j[r];v[r]!==2&&b[r]===0&&_[r]>=t?(v[r]===1&&le--,v[r]=0,_e(r),T[r]=T[r]+1>>>0,n<0?A[e]=i:j[n]=i,j[r]=-1,E[r]=-1,O[k++]=r):n=r,r=i}P[e]=t},je=e=>{I[e]=0;let t=F[e],n=P[e];n<0?(Ee[0]=0,Ee[1]=t,De(e,M[e],N[e]),Oe(e,M[e],N[e])):t>n&&(Ee[0]=n,Ee[1]=t,De(e,M[e],N[e])),P[e]=Math.max(n,t)},Me=(e,t)=>(t%c+c)%c*c+(e%c+c)%c,Ne=(e,t)=>{let n=e.owner,r=e.mesh.instanceMatrix.array,i=e.mesh.instanceColor.array,a=e.mesh.geometry.getAttribute(ol).array;for(let o=0;o<Vl;o++){for(;e.top>0&&n[e.top-1]<0;)e.top--;let o=e.cursor;for(;o<e.top&&n[o]>=0;)o++;e.cursor=o;let s=e.top-1;if(o>=s)return;let c=n[s];for(let e=0;e<16;e++)r[o*16+e]=r[s*16+e];for(let e=0;e<3;e++)i[o*3+e]=i[s*3+e];for(let e=0;e<4;e++)a[o*4+e]=a[s*4+e];r.fill(0,s*16,s*16+16),n[o]=c,n[s]=-1,ee[c]=o+t,e.cursor=o+1,e.top=s,me(e,o),me(e,s)}},Pe=(e,t)=>{for(Ne(e,t);e.top>0&&e.owner[e.top-1]<0;)e.top--;if(e.mesh.count=e.top,e.dirtyTo<e.dirtyFrom)return;let n=e.dirtyTo-e.dirtyFrom+1;il(e.mesh.instanceMatrix,e.dirtyFrom,n),il(e.mesh.instanceColor,e.dirtyFrom,n),il(e.mesh.geometry.getAttribute(ol),e.dirtyFrom,n),e.dirtyFrom=zl,e.dirtyTo=-1},Fe=()=>{Pe(B[0],0),Pe(B[1],u)},Ie=()=>{if(!ue){for(ne=0;ne<Pl;){let e=-1,t=zl;for(let n=0;n<l;n++){if(I[n]===0)continue;let r=Math.max(Math.abs(M[n]-de),Math.abs(N[n]-fe));r<t&&(t=r,e=n)}if(e<0)break;je(e)}Fe()}},Le=new Float64Array(1),Re=(e,t,n)=>{let r=pe[0],o=pe[1],s=Math.max(e*kl-r,0,r-(e+1)*kl),c=Math.max(t*kl-o,0,o-(t+1)*kl),l=Math.max(0,Math.sqrt(s*s+c*c)-Al-Nl);Le[0]=Math.min(1,Math.max(0,(i.fadeFar+22+n-l)/a))},ze=(e,t,n)=>{if(ue)return;let r=typeof e==`number`?e:e.x,i=typeof e==`number`?t:e.z,a=typeof e==`number`?n:t,o=Math.floor(r/kl),c=Math.floor(i/kl),l=r-pe[0],u=i-pe[1];if(!(o===de&&c===fe&&l*l+u*u<4)){pe[0]=r,pe[1]=i,de=o,fe=c;for(let e=c-s;e<=c+s;e++)for(let t=o-s;t<=o+s;t++){let n=Me(t,e);(M[n]!==t||N[n]!==e)&&(ke(n),M[n]=t,N[n]=e),Re(t,e,jl);let r=Le[0],i=P[n];if(i<0){r>0&&(F[n]=r,I[n]=1);continue}if(r>i){F[n]=Math.min(1,r+.1),I[n]=1;continue}Re(t,e,Ml);let a=Le[0];a<i-.2&&(I[n]=0,Ee[0]=a,Ae(n))}a===void 0?Be():Fe()}},Be=()=>{for(let e=0;e<l;e++)I[e]!==0&&je(e);Fe()};return{mesh:V,instances:R,heapInstances:z,look:re,drifts:q,capacity:u,generation:T,state:v,heaped:y,driftOf:C,depth:w,positions:d,normals:f,angles:p,sizes:m,colors:h,shapes:g,ranks:_,cellHead:A,nextInCell:j,drawn:ee,clock:te,get count(){return le},cellAt(e,t){let n=Math.floor(e/kl),r=Math.floor(t/kl),i=Me(n,r);return M[i]===n&&N[i]===r&&P[i]>=0?i:-1},canopyAt:K,update:ze,follow(e){let t=e[0]-pe[0],n=e[1]-pe[1];t*t+n*n<4||ze(e[0],e[1],e[2])},hide(e){if(ue||v[e]!==1)return;v[e]=2,le--;let t=E[e];b[e]===0&&t>=0&&(S[t]=S[t]+1),b[e]=1,t>=0&&(L[t]=te[0]);let n=ee[e];n>=0&&ge(n)},settle(e){if(ue||v[e]!==2)return;let t=e*3;J[0]=d[t+1]+.3,J[1]=0,J[2]=0,J[3]=0,X(e)?(v[e]=1,le++,ee[e]<0&&!ve(e)?(v[e]=0,le--):he(e)):(v[e]=0,_e(e))},add(e){if(ue)return-1;let t=e[0],n=e[1],r=e[2],i=Math.floor(t/kl),a=Math.floor(r/kl),o=Me(i,a);if(M[o]!==i||N[o]!==a||P[o]<0)return-1;let s=xe();if(s<0)return-1;let c=s*3;return d[c]=t,d[c+1]=n,d[c+2]=r,T[s]=T[s]+1>>>0,p[s]=e[3],m[s*2]=e[4],m[s*2+1]=e[5],g[c]=e[9],g[c+1]=e[10],g[c+2]=e[11],h[c]=e[6],h[c+1]=e[7],h[c+2]=e[8],_[s]=0,y[s]=0,C[s]=-1,w[s]=0,J[0]=n+.3,J[1]=0,J[2]=0,J[3]=0,X(s)?(v[s]=1,le++,be(o,s),x[s]=-1,b[s]=1,S[o]=S[o]+1,L[o]=te[0],Ce(s),v[s]===1?s:-1):(O[k++]=s,-1)},restoreSince(e){if(!ue){for(let t=0;t<l;t++){if(!(L[t]>e)||P[t]<0)continue;let n=P[t];ke(t),F[t]=n,je(t)}Fe()}},flush:Ie,complete:Be,dispose(){ue||(ue=!0,v.fill(0),le=0,R.count=0,z.count=0,V.removeFromParent(),re.dispose())}}}var Ul=1,Wl=2,Gl=1/120,Kl=9.81,ql=0,Jl=1,Yl=2,Xl=3,Zl=4,Ql=5,$l=6,eu=7,tu=8,nu=9,ru=10,iu=11,au=12,ou=13,su=14,cu=15,lu=16,uu=17,du=18,fu=.36,pu=1;function Q(e){let t=Math.imul(e^e>>>16,2146121005);return t=Math.imul(t^t>>>15,2221713035),(t^t>>>16)>>>2}var $=1/1073741824,mu=1.6,hu=.55;function gu(e,t,n,r,i={resting:0,airborne:0,falling:0,roadAirborne:0,roadLaunched:0,settled:0,capacity:0}){let a=t.forest.falling.capacity,o=new Uint8Array(a),s=new Int32Array(a).fill(-1),c=new Uint32Array(a),l=new Float32Array(a*3),u=new Float32Array(a*3),d=new Float32Array(a*3),f=new Float32Array(a*3),p=new Float32Array(a*3),m=new Float32Array(a*3),h=new Float32Array(a*3),g=new Float32Array(a*4),_=new Float32Array(a*4),v=new Float32Array(a*2),y=new Float32Array(a),b=new Uint8Array(a),x=new Float32Array(a*2),S=new Float32Array(a*3),C=new Float32Array(a*3),w=new Float32Array(a*3),T=new Float64Array(8),E=new Float64Array(8),D=new Float64Array(8),ee=new Uint8Array(2),O=new Float64Array(12),k=new Float64Array(18),A=new Float64Array(18),j=new Float64Array(1).fill(-1/0),M=new Float64Array(4),N=new Float64Array(2),P=new Float64Array(11),F=new Float64Array(8),I=new Float64Array(20),L=new Float64Array(9),te=new Float64Array(n.drifts.count).fill(NaN),ne=new Float64Array(3),re=new Float64Array(12),R=new Float64Array(3),z=n.look,B=z.createMesh(`forest-airborne-leaves`,z.flight,a),V=B.instanceMatrix.array,H=B.instanceColor.array,ie=B.geometry.getAttribute(ol).array,ae=0,U=0,oe=!1,W=0,se=!1,G=Q(e.seed^30634)*$*Math.PI*2,K=Math.cos(G),q=Math.sin(G),ce=Q(e.seed^5911)*$*100,le=e=>{let t=s[e];return t>=0&&n.generation[t]===c[e]&&n.state[t]===2},ue=()=>{if(!oe){for(let e=0;e<a;e++)o[e]===Wl&&le(e)&&n.settle(s[e]);n.flush(),o.fill(0),U=0,T.fill(0),E.fill(0),D.fill(0),O.fill(0),M.fill(0),P.fill(0),P[0]=NaN,ae=0,se=!1,B.count=0,i.resting=n.count,i.airborne=0,i.falling=0,i.roadAirborne=0,i.roadLaunched=0,i.settled=0,i.capacity=a,i.drifts=n.drifts.count,i.gust=0}},de=e=>{o[e]!==0&&(o[e]=0,U--)},fe=()=>{if(U>=a)return-1;for(let e=0;e<a;e++){let t=(ae+e)%a;if(o[t]===0)return ae=(t+1)%a,t}return-1},pe=()=>{let e=I[ql]+ce,t=.5+.5*Math.sin(e*.23)*Math.sin(e*.117+1.3),n=Math.min(1,Math.max(0,(t-.45)/.4));I[Jl]=n*n*(3-2*n),I[Yl]=.3+I[Jl]*2.4},me=(e,t)=>{let n=e*3,r=ne[0],i=ne[1],a=ne[2];l[n]=r,l[n+1]=i,l[n+2]=a,u[n]=r,u[n+1]=i,u[n+2]=a,f.fill(0,n,n+3),p.fill(0,n,n+3),y[e]=0,w[n]=-1/0,w[n+1]=1/0,w[n+2]=1/0;let o=e*4,s=Q(t^32343)*$<.32;g[o+3]=s?(Q(t^1)*$<.5?-1:1)*(6+Q(t^2)*$*8):0,_[o]=Q(t^3)*$*Math.PI*2,_[o+1]=2.4+Q(t^4)*$*1.8,_[o+2]=s?0:.5+Q(t^5)*$*.45,_[o+3]=s?.35+Q(t^6)*$*.45:.55+Q(t^7)*$*.6,v[e*2]=6.5+Q(t^8)*$*3,W>0&&(v[e*2]=v[e*2]/(1+mu*W),_[o+2]=_[o+2]*(1-.6*W),_[o+3]=_[o+3]*(1-.75*W),g[o+3]=g[o+3]*(1-.5*W))},he=t=>{let r=Q(e.seed^Math.imul(t,739982445)^Math.imul(n.generation[t],2654435761));if(W>0&&Q(r^23505)*$<hu*W)return!0;let a=fe();if(a<0)return!1;let l=t*3;ne[0]=n.positions[l],ne[1]=n.positions[l+1]+.02,ne[2]=n.positions[l+2],me(a,r);let u=a*3,_=L[7];if(d[u]=L[0],d[u+1]=L[1],d[u+2]=L[2],f[u]=L[3],f[u+1]=L[4],f[u+2]=L[5],p[u]=L[6],p[u+1]=Q(r^9)*$*Math.PI*2,p[u+2]=(Q(r^10)*$<.5?-1:1)*(5+Q(r^11)*$*6),v[a*2+1]=.8+Q(r^12)*$*1.2,L[8]>0&&(v[a*2]=L[8]),W>0){let e=1-.6*W,t=1-.4*W,n=1-.8*W;d[u]=d[u]*t,d[u+1]=d[u+1]*e,d[u+2]=d[u+2]*t,f[u]=f[u]*n,f[u+1]=f[u+1]*n,f[u+2]=f[u+2]*n,p[u]=p[u]*n,v[a*2+1]=v[a*2+1]/(1+mu*W),L[8]>0&&(v[a*2]=L[8]/(1+mu*W))}x[a*2]=n.sizes[t*2],x[a*2+1]=n.sizes[t*2+1],m[u]=n.angles[t],m[u+1]=0,m[u+2]=0,h[u]=m[u],h[u+1]=0,h[u+2]=0;let y=a*4;g[y]=(Q(r^13)*$<.5?-1:1)*_*(.6+Q(r^14)*$*.8),g[y+1]=(Q(r^15)*$<.5?-1:1)*_*(.3+Q(r^16)*$*.7),g[y+2]=(Q(r^17)*$-.5)*3,W>0&&(g[y]=g[y]*(1-.5*W),g[y+1]=g[y+1]*(1-.5*W)),S[u]=n.colors[l],S[u+1]=n.colors[l+1],S[u+2]=n.colors[l+2],C[u]=n.shapes[l],C[u+1]=n.shapes[l+1],C[u+2]=n.shapes[l+2];let w=C[u]>=4;if(w&&(C[u]=C[u]-4,x[a*2+1]=.1+Q(r^18)*$*.05,x[a*2]=x[a*2+1]*.75,C[u+1]=x[a*2+1]*.12,C[u+2]=x[a*2+1]*.1),o[a]=Wl,b[a]=+(n.drawn[t]<n.capacity),U++,s[a]=t,c[a]=n.generation[t],n.hide(t),i.roadLaunched++,w)for(let e=1;e<=3;e++)ge(a,r^Math.imul(e,73244475));return!0},ge=(e,t)=>{let n=fe();if(n<0)return;let r=e*3,i=n*3;for(let e=0;e<3;e++){let n=(Q(t^e+1)*$-.5)*.18;l[i+e]=l[r+e]+(e===1?Math.abs(n)*.3:n),u[i+e]=l[i+e],d[i+e]=d[r+e]*(.8+Q(t^e+7)*$*.4),f[i+e]=f[r+e],p[i+e]=p[r+e],m[i+e]=m[r+e],h[i+e]=m[i+e],S[i+e]=S[r+e]*(.85+Q(t^e+13)*$*.3),w[i+e]=w[r+e]}m[i]=Q(t^49)*$*Math.PI*2,h[i]=m[i];for(let r=0;r<4;r++)g[n*4+r]=g[e*4+r]*(r<2?.7+Q(t^r+21)*$*.6:1),_[n*4+r]=_[e*4+r];_[n*4]=Q(t^51)*$*Math.PI*2,v[n*2]=v[e*2],v[n*2+1]=v[e*2+1],y[n]=0;let a=Math.floor(Q(t^52)*$*3.999),c=.08+Q(t^53)*$*.07;x[n*2+1]=c,x[n*2]=c*(a===2?1:a===1?.8:a===3?.95:.66),C[i]=a,C[i+1]=c*.12,C[i+2]=c*.1,s[n]=-1,b[n]=1,o[n]=Ul,U++},_e=e=>{let t=fe();if(t<0)return;let n=I[Yl];me(t,e);let r=t*3;d[r]=K*n,d[r+1]=-.6,d[r+2]=q*n,v[t*2+1]=v[t*2];let i=.08+Q(e^33)*$*.09,a=Math.floor(Q(e^34)*$*3.999);x[t*2+1]=i,x[t*2]=i*(a===2?1:a===1?.8:a===3?.95:.66),m[r]=Q(e^35)*$*Math.PI*2,m[r+1]=(Q(e^36)*$-.5)*.6,m[r+2]=(Q(e^37)*$-.5)*.6,h[r]=m[r],h[r+1]=m[r+1],h[r+2]=m[r+2];let c=t*4;g[c]=g[c+3],g[c+1]=0,g[c+2]=(Q(e^38)*$-.5)*1.6;let l=Q(e^39)%997/997,u=_u[Math.floor(l*6)],f=.85+Q(e^40)*$*.25;S[r]=u[0]*f,S[r+1]=u[1]*f,S[r+2]=u[2]*f,C[r]=a,C[r+1]=i*(.08+Q(e^41)*$*.14),C[r+2]=i*(.05+Q(e^42)*$*.2),s[t]=-1,b[t]=1,o[t]=Ul,U++},ve=()=>{let t=I[Xl],i=I[Zl],a=I[Ql],o=I[$l],s=Q(e.seed^Math.imul(++P[10],2246822507)),c=Math.cos(a),l=Math.sin(a);for(let e=0;e<4;e++){let a=Q(s^Math.imul(e+1,1663821227)),u=-3+Q(a)*$*Q(a^68)*$*45+Q(a)*$*8,d=(Q(a^85)*$-.5)*(9+Math.max(0,u)*.55),f=t+c*u-l*d,p=i+l*u+c*d,m=n.canopyAt(f,p);if(Q(a^102)*$>.3+m)continue;let h=r.q;if(h[0]=f,h[1]=p,h[4]=1/0,r.sample(),!Number.isFinite(h[2]))return;ne[0]=f,ne[1]=h[2]+(o>=0?o:5+Q(a^119)*$*6),ne[2]=p,_e(a);return}},ye=(e,t)=>{let n=r.q;n[0]=e.contact.x,n[1]=e.contact.z,n[4]=e.position.y,r.sample();let i=e.position.y-e.contact.y,a=e.position.x-e.contact.x,o=e.position.z-e.contact.z;T[t]=e.contact.x,T[t+1]=e.contact.y,T[t+2]=e.contact.z,ee[t>>2]=e.grounded&&e.surface===`wood`?1:0,T[t+3]=e.grounded&&ee[t>>2]===0&&i>.06&&i<1.1&&Math.abs(n[2]-e.contact.y)<.25&&a*a+o*o<1.44?1:0},J=e=>{let t=Y[14],r=F[0],i=F[2],a=F[3],o=F[5],s=a*a+o*o,c=Math.min(r,r+a)-t,l=Math.max(r,r+a)+t,u=Math.min(i,i+o)-t,d=Math.max(i,i+o)+t,f=Math.floor(c/8),p=Math.floor(l/8),m=Math.floor(u/8),h=Math.floor(d/8);for(let g=m;g<=h;g++)for(let m=f;m<=p;m++){let f=n.cellAt(m*8+4,g*8+4);if(f<0)continue;let p=n.cellHead[f];for(;p>=0;){let f=n.nextInCell[p],m=p*3,h=n.positions[m],g=n.positions[m+2];if(h>=c&&h<=l&&g>=u&&g<=d&&n.state[p]===1){let c=h-r,l=g-i;{let r=s>1e-10?Math.max(0,Math.min(1,(c*a+l*o)/s)):0,i=c-r*a,u=l-r*o,d=i*i+u*u;if(d<=t*t&&Math.abs(n.positions[m+1]-(F[1]+r*F[4]))<Y[15]){let t=a*u-o*i,n=t<0?1:t>0?-1:p%2==0?1:-1;if(I[iu]=Math.sqrt(d),!e(p,n))return}}}p=f}}},Y=new Float64Array(16),X=(t,r)=>{let i=I[iu],a=Math.min(22,Y[0]),o=Y[1],s=Y[2],c=Y[3],l=Y[5]===1,u=Y[6],d=n.heaped[t]===1,f=Q(e.seed^Math.imul(t,739982445)^Math.imul(n.generation[t],1374496523)^Math.imul(++Y[7],2654435761)),p=Q(f)*$,m=Q(f^1)*$,h=Q(f^2)*$,g=Q(f^3)*$,_=-s*r,v=o*r;if(L[8]=0,d&&a>=3&&!(u>.2&&i<=c))return I[ou]=_,I[su]=v,be(t,f);if(i<=c){let e=1-i/c;if(a<3){if(i>.16||p>.7)return!0;let e=.15+m*.35;return L[0]=_*e,L[1]=.5+h*.7,L[2]=v*e,L[3]=0,L[4]=0,L[5]=0,L[6]=.1,L[7]=6,he(t)}if(u>.2){let e=a*(.35+m*.45)*u,n=.8+h*1.6;return L[0]=o*e+_*n,L[1]=.6+g*1.6*u,L[2]=s*e+v*n,L[3]=o*e*.3,L[4]=.3,L[5]=s*e*.3,L[6]=.4,L[7]=12,he(t)}if(p>(d?Math.min(1,.3+a/9):Math.min(.92,.12+a/16)))return!0;let n=(.4+a*.13)*(.45+.55*(1-e))*(.6+m*.8),r=(2+a*.55)*(.6+.4*e)*(.55+h*.9),f=a*(.3+g*.3);return l&&i<.3&&(r*=1.6,f*=1.3),d||(r*=.75),L[0]=_*n+o*f*.35,L[1]=r,L[2]=v*n+s*f*.35,L[3]=o*f,L[4]=a*.11*(.5+h),L[5]=s*f,L[6]=Math.min(2.2,a*.09)*(.5+g),L[7]=6+a*.45,he(t)}let y=Y[12];if(d&&i<=y&&a>=3){let e=1-(i-c)/(y-c);if(p>.25+.5*e)return!0;let n=(.5+a*.07)*(.5+m)*e;return L[0]=_*n+o*a*.05,L[1]=(.8+a*.16)*(.4+h)*(.5+.5*e),L[2]=v*n+s*a*.05,L[3]=o*a*.12*e,L[4]=a*.05*e,L[5]=s*a*.12*e,L[6]=.5*e,L[7]=6+a*.4,he(t)}if(Y[5]!==1||i<=c)return!0;let b=Y[4];if(b<=c)return!0;let x=Math.max(0,1-(i-c)/(b-c));if(p>Math.min(.6,(a-8)/18)*x*(d?1.5:1))return!0;let S=a*(.25+m*.25)*x;return L[0]=_*(.3+h*.8)+o*S*.3,L[1]=.6+g*(.8+a*.06),L[2]=v*(.3+h*.8)+s*S*.3,L[3]=o*S,L[4]=a*.04,L[5]=s*S,L[6]=Math.min(2.6,a*.1)*(.5+g),L[7]=6+a*.5,he(t)},be=(e,t)=>{let r=I[iu],i=I[ou],a=I[su],o=Math.min(22,Y[0]),s=Y[1],c=Y[2],l=Y[3],u=Y[12],d=Y[5]!==1,f=Q(t^17)*$,p=Q(t^18)*$,m=Q(t^19)*$,h=Q(t^20)*$,g=n.driftOf[e],_=!0;if(g>=0&&g<te.length){let e=te[g];e===e?_=I[ql]-e<1.2&&I[ql]>=e:te[g]=I[ql]}let v=Math.min(1.8,Math.max(.5,n.depth[e]/.12));if(r<=l){if(Q(t^21)*$>(_?.97:.5))return!0;if(d){let e=o*(.45+.4*p),t=.3+.9*h;L[0]=s*e+i*t,L[1]=(2.2+.3*o)*v*(.6+.6*m),L[2]=c*e+a*t;let n=o*(.55+.3*f);L[3]=s*n,L[4]=o*.09,L[5]=c*n}else{let e=o*(.1+.25*p),t=.2+.5*h;L[0]=s*e+i*t,L[1]=(2.6+.3*o)*v*(.6+.6*m),L[2]=c*e+a*t;let n=o*(.5+.3*f);L[3]=s*n,L[4]=o*.12,L[5]=c*n,L[8]=11+3*f}}else{if(r>u)return!0;let e=1-(r-l)/(u-l);if(f>(_?1:.3)*(.35+.6*e))return!0;let t=(.8+.12*o)*(.6+.7*p),n=o*(.3+.35*h)*(d?1:.5);L[0]=i*t+s*n,L[1]=(1.5+.24*o)*v*(.4+.6*e)*(.6+.8*m),L[2]=a*t+c*n,L[3]=s*o*.45*e,L[4]=o*.07,L[5]=c*o*.45*e,d||(L[8]=10+3*m)}return L[6]=Math.min(2.5,o*.1)*(.5+h),L[7]=4+o*.3,he(e)},xe=t=>{L[8]=0;let r=I[iu],i=Y[11],a=Y[10],o=Q(e.seed^Math.imul(t,739982445)^Math.imul(++Y[7],2654435761)),s=Q(o)*$,c=r/i;if(s>(n.heaped[t]===1?.95:.8)*(1.15-c))return!0;let l=t*3,u=n.positions[l]-Y[8],d=n.positions[l+2]-Y[9],f=Math.max(.05,Math.sqrt(u*u+d*d));u/=f,d/=f;let p=(1.2+a*.75)*(1.15-c)*(.6+Q(o^1)*$*.8),m=(1.4+a*.55)*(1.1-c*.6)*(.6+Q(o^2)*$*.8);return L[0]=u*p,L[1]=m,L[2]=d*p,L[3]=u*p*.3,L[4]=.2,L[5]=d*p*.3,L[6]=.8,L[7]=10+a*2,he(t)},Se=e=>{let t=I[tu],n=I[nu],r=I[ru],i=I[au],a=Math.cos(I[Ql]),o=Math.sin(I[Ql]),s=e*4;if(D[s+3]!==1){D[s]=t,D[s+1]=n,D[s+2]=r,D[s+3]=1;return}F[0]=D[s],F[1]=D[s+1],F[2]=D[s+2],F[3]=t-F[0],F[4]=n-F[1],F[5]=r-F[2],D[s]=t,D[s+1]=n,D[s+2]=r;let c=Math.sqrt(F[3]*F[3]+F[5]*F[5]);if(c<1e-4||c>1.5||i<.6)return;let l=Math.min(i,c/Gl);Y[0]=l,Y[1]=a,Y[2]=o;let u=.12+Math.min(.5,l*.032);Y[3]=u;let d=Math.min(1,u+.2+Math.min(.35,l*.02));Y[12]=d,Y[4]=u,Y[5]=e,Y[6]=N[e],Y[14]=d,Y[15]=.5,J(X)},Ce=e=>{let t=I[tu],n=I[nu],r=I[ru],i=e*4;if(O[i+3]!==1){O[i]=t,O[i+1]=n,O[i+2]=r,O[i+3]=1;return}F[0]=O[i],F[1]=O[i+1],F[2]=O[i+2],F[3]=t-F[0],F[4]=n-F[1],F[5]=r-F[2],O[i]=t,O[i+1]=n,O[i+2]=r;let a=Math.sqrt(F[3]*F[3]+F[5]*F[5]),o=Math.min(22,I[au]);a<1e-4||a>1.5||o<1.5||(I[du]=e,Y[14]=(e===2?.2:fu)+pu,Y[15]=Y[14],J(we))},we=(t,r)=>{let i=t*3,a=n.positions[i]-I[tu],o=n.positions[i+1]-I[nu],s=n.positions[i+2]-I[ru],c,l=0,u=0,d=0;if(I[du]===2){let e=Math.sqrt(a*a+o*o+s*s);c=e-.2,l=a/Math.max(1e-6,e),u=o/Math.max(1e-6,e),d=s/Math.max(1e-6,e)}else{let e=I[cu],t=I[lu],n=I[uu],r=a*e+o*t+s*n,i=a-e*r,f=o-t*r,p=s-n*r,m=Math.sqrt(i*i+f*f+p*p),h=m-fu;c=Math.sqrt(h*h+r*r);let g=i/Math.max(1e-6,m)*h+e*r,_=f/Math.max(1e-6,m)*h+t*r,v=p/Math.max(1e-6,m)*h+n*r,y=Math.max(1e-6,Math.sqrt(g*g+_*_+v*v));l=g/y,u=_/y,d=v/y}if(c>pu)return!0;let f=Math.min(22,I[au]),p=Math.min(1,Math.max(0,(f-1.5)/6.5)),m=1-Math.min(1,Math.max(0,(c-.5)/.5)),h=p*p*(3-2*p)*m*m*(3-2*m),g=Q(e.seed^Math.imul(t,739982445)^Math.imul(n.generation[t],2135587861));if(h<=Q(g)*$*.9+.05)return!0;let _=Q(g^33)*$,v=Q(g^34)*$,y=Q(g^35)*$,b=Math.cos(I[Ql]),x=Math.sin(I[Ql]),S=f*(.2+.25*_)*h,C=(.4+.08*f)*h;return L[0]=b*S+l*C,L[1]=(.5+.09*f)*h*(.7+.7*v)+Math.max(0,-u)*C*.5,L[2]=x*S+d*C,L[3]=b*f*.35*h,L[4]=f*.03*h,L[5]=x*f*.35*h,L[6]=.6*h*(.5+y),L[7]=4+f*.3,L[8]=0,he(t)},Te=e=>{let t=Y[10],n=e*4;F[0]=T[n],F[1]=T[n+1],F[2]=T[n+2],F[3]=0,F[4]=0,F[5]=0;let r=Math.min(2.6,.7+t*.35);Y[8]=T[n],Y[9]=T[n+2],Y[11]=r,Y[14]=r,J(xe)},Ee=e=>{let t=e*3,r=w[t];if(o[e]===Wl){let i=s[e];if(le(e)){let a=i*3;n.positions[a]=l[t],n.positions[a+1]=Math.max(l[t+1],r),n.positions[a+2]=l[t+2],n.angles[i]=m[t],n.sizes[i*2]=x[e*2],n.sizes[i*2+1]=x[e*2+1],n.shapes[a]=C[t],n.shapes[a+1]=C[t+1],n.shapes[a+2]=0,n.heaped[i]=0,n.driftOf[i]=-1,n.depth[i]=0,n.settle(i)}}else{let i=re;i[0]=l[t],i[1]=r,i[2]=l[t+2],i[3]=m[t],i[4]=x[e*2],i[5]=x[e*2+1],i[6]=S[t],i[7]=S[t+1],i[8]=S[t+2],i[9]=C[t],i[10]=C[t+1],i[11]=0,n.add(i)}i.settled++,de(e)},De=()=>{let e=I[Xl],t=I[Zl],n=I[Yl],s=K*n,c=q*n,b=r.q,x=0,S=1-Math.exp(-1.6*Gl),C=Math.exp(-.008333333333333333/.75),T=Math.exp(-.008333333333333333/.9),E=1-Math.exp(-1.8*Gl),D=1-Math.exp(-.008333333333333333/.55);for(let n=0;n<a;n++){if(o[n]===0)continue;if(o[n]===Wl&&!le(n)){de(n);continue}let i=n*3,a=n*4;u[i]=l[i],u[i+1]=l[i+1],u[i+2]=l[i+2],h[i]=m[i],h[i+1]=m[i+1],h[i+2]=m[i+2];let ee=y[n]=y[n]+Gl,O=v[n*2+1]=v[n*2+1]+(v[n*2]-v[n*2+1])*D;f[i]=f[i]*C,f[i+1]=f[i+1]*C,f[i+2]=f[i+2]*C;let k=p[i]=p[i]*T,A=p[i+1]=p[i+1]+p[i+2]*Gl,j=s+f[i]+Math.cos(A)*k,M=f[i+1]+Math.sin(A*2)*k*.5,N=c+f[i+2]+Math.sin(A)*k,P=Math.exp(-Math.abs(g[a]-g[a+3])/4),F=_[a]=_[a]+_[a+1]*Gl,I=m[i],L=_[a+3]*P*(_[a+2]>0?Math.cos(F):1);j+=Math.cos(I)*L,N+=Math.sin(I)*L,_[a+2]>0&&(M+=-.35*Math.abs(Math.sin(F))*P),d[i]=d[i]+O*(j-d[i])*Gl,d[i+1]=d[i+1]+(O*(M-d[i+1])-Kl)*Gl,d[i+2]=d[i+2]+O*(N-d[i+2])*Gl,l[i]=l[i]+d[i]*Gl,l[i+1]=l[i+1]+d[i+1]*Gl,l[i+2]=l[i+2]+d[i+2]*Gl,g[a]=g[a]+(g[a+3]-g[a])*E,g[a+1]=g[a+1]*(1-E),m[i]=I+g[a+2]*Gl;let te=m[i+1]+g[a+1]*Gl,ne=m[i+2]+g[a]*Gl;te+=(Math.round(te/Math.PI)*Math.PI-te)*S*P,g[a+3]===0&&(ne+=(Math.round(ne/Math.PI)*Math.PI-ne)*S*P),m[i+1]=te,m[i+2]=ne;let re=l[i],R=l[i+1],z=l[i+2],B=re-w[i+1],V=z-w[i+2];if((B*B+V*V>.04||R-w[i]<.4)&&(b[0]=re,b[1]=z,b[4]=u[i+1]+.05,r.sample(),w[i]=b[2],w[i+1]=re,w[i+2]=z),o[n]===Wl&&R-w[i]>x&&(x=R-w[i]),d[i+1]<=0&&R<=w[i]+.01){Ee(n);continue}let H=re-e,ie=z-t;(ee>16||o[n]===Ul&&H*H+ie*ie>4900)&&(o[n]===Wl?Ee(n):de(n))}i.roadTop=x},Oe=()=>{let e=I[eu],t=0,n=0,r=0;for(let i=0;i<a;i++){if(o[i]===0)continue;let a=i*3,s=i*4,c=u[a]+(l[a]-u[a])*e,d=u[a+1]+(l[a+1]-u[a+1])*e,f=u[a+2]+(l[a+2]-u[a+2])*e,p=h[a]+(m[a]-h[a])*e,v=h[a+1]+(m[a+1]-h[a+1])*e,y=(d-w[a])/.5,T=y<=0?0:y>=1?1:y*y*(3-2*y),E=Math.PI*2;v+=(Math.round(v/E)*E-v)*(1-T);let D=Math.exp(-Math.abs(g[s]-g[s+3])/4),ee=_[s+2]*D*Math.sin(_[s]-_[s+1]*Gl*(1-e)),O=h[a+2]+(m[a+2]-h[a+2])*e+ee;O+=(Math.round(O/E)*E-O)*(1-T);let k=Math.cos(p),A=Math.sin(p),j=Math.cos(O),M=Math.sin(O),N=Math.cos(v),P=Math.sin(v),F=k*j,I=M,L=A*j,te=-k*M,ne=j,re=-A*M,R=-A*N+te*P,z=ne*P,B=k*N+re*P,ae=te*N+A*P,U=ne*N,oe=re*N-k*P,W=x[i*2],se=x[i*2+1],G=t*16;V[G]=F*W,V[G+1]=I*W,V[G+2]=L*W,V[G+3]=0,V[G+4]=ae,V[G+5]=U,V[G+6]=oe,V[G+7]=0,V[G+8]=R*se,V[G+9]=z*se,V[G+10]=B*se,V[G+11]=0,V[G+12]=c,V[G+13]=d,V[G+14]=f,V[G+15]=1,H[t*3]=S[a],H[t*3+1]=S[a+1],H[t*3+2]=S[a+2],ie[t*4]=C[a],ie[t*4+1]=C[a+1]*(b[i]===1?T:1),ie[t*4+2]=C[a+2]*T,ie[t*4+3]=sl+cl*T,o[i]===Ul?n++:r++,t++}B.count=t,t>0&&(il(B.instanceMatrix,0,t),il(B.instanceColor,0,t),il(B.geometry.getAttribute(ol),0,t)),i.airborne=t,i.falling=n,i.roadAirborne=r};return ue(),{mesh:B,info:i,reset:ue,update(r,a){if(oe)return;W=tt(e,`season.leaves`,0);let o=r.bike,s=P[3],c=r.time-s,l=o.position.x-P[5],u=o.position.y-P[6],d=o.position.z-P[7],f=Math.max(4,Math.min(12,o.speed*Math.max(0,c)*2+1));P[0]===P[0]&&(c<0||c>.25||l*l+u*u+d*d>f*f)&&ue();let p=P[0]!==P[0];ye(o.front,0),ye(o.rear,4);for(let e=0;e<2;e++){let t=e===0?o.front:o.rear;k[e*6]=t.position.x,k[e*6+1]=t.position.y,k[e*6+2]=t.position.z,k[e*6+3]=t.axle.x,k[e*6+4]=t.axle.y,k[e*6+5]=t.axle.z}if(k[12]=o.position.x,k[13]=o.position.y,k[14]=o.position.z,r.time<j[0]-1e-6&&n.restoreSince(r.time),j[0]=r.time,(r.phase!==`riding`||o.airborne)&&(T[3]=0,T[7]=0),N[0]=o.front.skid,N[1]=o.rear.skid,p&&(P[0]=r.time,P[1]=0,P[2]=r.time,E.set(T),A.set(k),n.clock[0]=r.time,n.update(o.position,o.heading),n.complete()),!se){se=!0,I[ql]=r.time,pe(),I[Xl]=o.position.x,I[Zl]=o.position.z,I[Ql]=o.heading;let n=W>0?Math.round(t.forest.falling.prewarm*(1-.5*W)):t.forest.falling.prewarm;for(let t=0;t<n;t++)I[$l]=.3+Q(e.seed^Math.imul(t+1,1013904242))*$*9,ve()}let m=r.time-s,h=!p&&m>0&&!(r.step>0&&r.step===P[4]);if(I[Ql]=o.heading,I[au]=o.speed,h){for(let e=0;e<2;e++){let t=e*4;T[t+3]===1&&E[t+3]!==1&&M[e*2]>.12&&(Y[10]=Math.max(1,M[e*2+1]),Te(e)),T[t+3]===1?(M[e*2]=0,M[e*2+1]=0):(M[e*2]=M[e*2]+m,M[e*2+1]=Math.max(M[e*2+1],-o.velocity.y),D[t+3]=0)}let e=P[2],i=P[1];for(;e+(i+1)*Gl<=r.time+1e-9;){i++;let a=e+i*Gl,c=Math.min(1,Math.max(0,(a-s)/m));R[0]=I[Xl]=P[5]+l*c,R[1]=I[Zl]=P[7]+d*c,R[2]=o.heading,n.follow(R);for(let e=0;e<2;e++){let t=e*4;T[t+3]!==1||E[t+3]!==1?D[t+3]=0:(I[tu]=E[t]+(T[t]-E[t])*c,I[nu]=E[t+1]+(T[t+1]-E[t+1])*c,I[ru]=E[t+2]+(T[t+2]-E[t+2])*c,Se(e))}n.clock[0]=a;for(let e=0;e<3;e++){let t=e*6,n=e<2?ee[e]===1:ee[0]===1||ee[1]===1;if(r.phase!==`riding`||n){O[e*4+3]=0;continue}I[tu]=A[t]+(k[t]-A[t])*c,I[nu]=A[t+1]+(k[t+1]-A[t+1])*c,I[ru]=A[t+2]+(k[t+2]-A[t+2])*c;let i=k[t+3],a=k[t+4],o=k[t+5],s=Math.sqrt(i*i+a*a+o*o);I[cu]=s>1e-6?i/s:0,I[lu]=s>1e-6?a/s:0,I[uu]=s>1e-6?o/s:1,Ce(e)}for(I[ql]=a,pe(),P[8]+=Gl*t.forest.falling.rate*(.6+I[Jl]*2.4)*(1-.5*W),I[$l]=-1;P[8]>=1;)--P[8],ve();De(),n.flush()}P[1]=i,P[0]=e+i*Gl}else p||(R[0]=o.position.x,R[1]=o.position.z,R[2]=o.heading,n.follow(R));I[ql]=r.time,pe(),i.gust=I[Jl],E.set(T),A.set(k),P[3]=r.time,P[4]=r.step,P[5]=o.position.x,P[6]=o.position.y,P[7]=o.position.z,I[eu]=Math.min(1,Math.max(0,(r.time-P[0])/Gl)),Oe(),n.flush(),i.resting=n.count},dispose(){oe||(ue(),oe=!0,i.capacity=0,z.release(B))}}}var _u=[[.68,.42,.08],[.72,.5,.1],[.6,.32,.07],[.5,.26,.08],[.62,.4,.1],[.46,.18,.06]];export{at as createForestCoverSets,Yc as createForestFloor,Oc as createForestPipeline,lt as createForestPlanting,ct as createForestVergeShrubs,gu as createLeafMotion,Hl as createRestingLeaves,Mc as loadForestFloorAssets,it as loadForestGrass};