import{$n as e,Bn as t,Ct as n,Jn as r,Qn as i,Un as a,W as o,fr as s,ft as c,h as l,l as u,mr as d,pr as f,pt as p,u as m}from"./three.core-Xv2swFyl.js";import{n as h}from"./main-C9Dj7up8.js";var g=1200,_=`
attribute vec2 tuv;
varying vec2 vUv;
varying float vElevation;
varying vec3 vWorld;
uniform float uTop;
uniform float uBottom;
uniform float uDepthAt;
void main() {
  vUv = tuv;
  vElevation = mix(uTop, uBottom, tuv.y);
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
  
  
  
  
  float zv = -uDepthAt;
  float ndc = (projectionMatrix[2][2] * zv + projectionMatrix[3][2]) / (-zv);
  gl_Position.z = ndc * gl_Position.w;
}
`,v=`
uniform sampler2D uMap;
uniform float uFade;
varying vec2 vUv;
void main() {
  if (texture2D(uMap, vUv).a < 0.5 || uFade < 0.99) discard;
  gl_FragColor = vec4(0.0);
}
`,y=`
uniform sampler2D uMap;
uniform float uExposure;
uniform vec3 uTint;
uniform float uTintShare;
uniform float uFade;
uniform float uSkyFrom;
uniform float uSkyTo;
uniform vec3 uHaze;
uniform float uHazeShare;
uniform float uNear;
uniform float uSaturation;
uniform float uContrast;
uniform float uCut;
uniform float uHardEdge;
uniform vec4 uCloud;   
uniform vec3 uMist;    
uniform vec3 uCloudColor;
uniform float uU0;
uniform float uTiles;
varying vec2 vUv;
varying float vElevation;
varying vec3 vWorld;
float pcHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float pcNoise(vec2 x) {
  vec2 i = floor(x);
  vec2 f = x - i;
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(pcHash(i), pcHash(i + vec2(1.0, 0.0)), f.x),
    mix(pcHash(i + vec2(0.0, 1.0)), pcHash(i + vec2(1.0, 1.0)), f.x), f.y);
}

float pcFbm(vec2 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 6; i++) {
    s += a * pcNoise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7;
    a *= 0.5;
  }
  return s;
}
void main() {
  vec4 texel = texture2D(uMap, vUv);
  vec3 color = texel.rgb * uExposure;
  color = mix(vec3(dot(color, vec3(0.2126, 0.7152, 0.0722))), color, uSaturation);
  
  color = exp2((log2(max(color, vec3(1e-4))) - log2(0.12)) * uContrast + log2(0.12));
  color = mix(color, color * uTint, uTintShare);
  color = mix(color, uHaze, uHazeShare);
  float a = texel.a;
  if (uCloud.x > 0.0 || uMist.x > 0.0) {
    
    vec2 at = vec2((uU0 + vUv.x / uTiles) * 360.0, vElevation);
    if (uCloud.x > 0.0) {
      float n = pcFbm(vec2(at.x * 0.09 + uCloud.w * 0.09, at.y * 0.2));
      float lying = smoothstep(uCloud.y - uCloud.z, uCloud.y + 2.0, at.y + 3.0 * (n - 0.5));
      float rags = smoothstep(0.42, 0.72, n) * smoothstep(uCloud.y - uCloud.z - 4.0, uCloud.y - uCloud.z * 0.4, at.y);
      float overcast = smoothstep(uCloud.y + 2.0, uCloud.y + 9.0, at.y);
      float c = clamp(max(max(lying * (0.55 + 0.45 * n), rags * 0.8), overcast), 0.0, 1.0) * uCloud.x;
      vec3 cc = uCloudColor * (0.9 + 0.2 * n);
      color = mix(color, cc, c);
      
      if (uNear < 0.5) a = max(a, c);
    }
    if (uMist.x > 0.0) {
      float n = pcFbm(vec2(at.x * 0.06 - uCloud.w * 0.05, at.y * 0.35 + 11.0));
      float m = smoothstep(uMist.z + uMist.y, uMist.z - 1.0, at.y + 2.0 * (n - 0.5));
      color = mix(color, uCloudColor * 0.95, m * uMist.x * (0.6 + 0.4 * n));
    }
  }
  if (uNear < 0.5) {
    
    a *= 1.0 - smoothstep(uSkyFrom, uSkyTo, vElevation);
  }
  #ifdef BD_CUT_DEBUG
  
  if (vElevation < uCut) color = vec3(1.0, 0.0, 1.0);
  #endif
  
  if (a < 0.01) discard;
  if (uNear > 0.5 && uHardEdge > 0.5) {
    
    
    
    if (a < 0.5) discard;
    a = 1.0;
  }
  a *= uFade;
  gl_FragColor = vec4(color, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,b=1e4,x=()=>{let e=Error(`backdrop: the photograph is no longer wanted`);return e.name=`AbortError`,e};function S(e,t){return new Promise((n,r)=>{if(t?.aborted){r(x());return}let i=e.map(()=>void 0),a=[],o=e.length,s=!1,c=()=>{s=!0;for(let e of a)clearTimeout(e);t?.removeEventListener(`abort`,u)},l=e=>{if(!s){c();for(let e of i)e?.close();r(e)}},u=()=>l(x());t?.addEventListener(`abort`,u);let d=(e,t)=>{s?t.close():(i[e]=t,--o===0&&(c(),n(i)))};o===0?(c(),n([])):e.forEach((e,n)=>{(t?fetch(e,{signal:t}):fetch(e)).then(t=>{if(!t.ok)throw Error(`${e}: ${t.status}`);return t.blob()}).then(t=>{if(!s)return a.push(setTimeout(()=>l(Error(`${e}: not decoded within ${b} ms`)),b)),createImageBitmap(t,{premultiplyAlpha:`none`,colorSpaceConversion:`none`}).then(e=>d(n,e))}).catch(l)})})}async function C(e,t,n,r,i,a={}){let{signal:o}=a;if(h&&typeof createImageBitmap==`function`)try{return await w(!0,e,t,n,r,i,o)}catch(e){if(o?.aborted)throw e;console.info(`backdrop: the photograph's tiles were not decoded as bitmaps (${String(e)}); loading them by the image loader`)}return w(!1,e,t,n,r,i,o)}async function w(h,b,C,w,T,E,D){let O=`./assets/backdrop/${C.folder}/`,k=await(await fetch(`${O}meta.json`)).json();if(D?.aborted)throw x();let A=w===`full`?``:`low-`,ee=typeof location<`u`&&new URLSearchParams(location.search).get(`backdropDebug`)===`cut`,te=Math.min(8,E.capabilities.getMaxAnisotropy()),j=e=>(e.colorSpace=t,e.minFilter=p,e.magFilter=c,e.anisotropy=te,e.generateMipmaps=!0,e),M=k.tiles,N=[...Array.from({length:M},(e,t)=>`far-${t}`),...Array.from({length:M},(e,t)=>`near-${t}`)].map(e=>`${O}${A}${e}.webp`),P;if(h)P=(await S(N,D)).map(e=>j(new i(e)));else{let t=new e,n=await Promise.allSettled(N.map(e=>t.loadAsync(e).then(j))),r=[],i=null;for(let e of n)e.status===`fulfilled`?r.push(e.value):i===null&&(i=e.reason??Error(`backdrop: a tile did not load`));if(i!==null||D?.aborted){for(let e of r)e.dispose();throw i??x()}P=r}let F=P.slice(0,M),I=P.slice(M),L=b.terrain,R=L.originX,z=L.originZ,B=R+(L.cols-1)*L.cell,V=z+(L.rows-1)*L.cell,H=new s((R+B)/2,(z+V)/2),U=new s((B-R)/2,(V-z)/2),W=b.spawns[0]?.position??{x:H.x,y:0,z:H.y},G=W.y+3,K=k.bottom-k.extend,ne=Math.PI/180,q=new o;q.name=`backdrop`;let J=new o;J.name=`backdrop-photo-near-layer`;let Y=new o;Y.name=`backdrop-photo-far-layer`,q.add(Y,J);let X=[],Z={uExposure:{value:C.exposure},uTint:{value:new f(...C.tint)},uTintShare:{value:C.tintShare},uFade:{value:0},uSkyFrom:{value:C.skyFrom??k.top-3.5},uSkyTo:{value:C.skyTo??k.top-.5},uHaze:{value:new l},uHazeShare:{value:0},uSaturation:{value:C.saturation??1},uContrast:{value:C.contrast??1},uCut:{value:k.bottom},uHardEdge:{value:+!T},uCloud:{value:new d(C.cloud?.amount??0,C.cloud?.base??90,C.cloud?.reach??0,0)},uMist:{value:new f(C.mist?.amount??0,C.mist?.height??0,k.bottom)},uCloudColor:{value:new l(.7,.72,.74)},uTiles:{value:M},uTop:{value:k.top},uBottom:{value:K}},Q=(e,t)=>{for(let i=0;i<M;i++){let o=new Float32Array(582),s=new Float32Array(388),c=[];for(let e=0;e<=96;e++){let n=e/96,r=(i+n)/M,a=C.heading+r*Math.PI*2,l=Math.cos(a),u=Math.sin(a),d=C.farRadius;if(t){let e=0,t=3e4;for(let n=0;n<40;n++){let n=(e+t)/2,r=Math.abs(W.x+l*n-H.x)-U.x,i=Math.abs(W.z+u*n-H.y)-U.y;Math.hypot(Math.max(r,0),Math.max(i,0))+Math.min(Math.max(r,i),0)<C.nearOut?e=n:t=n}d=e}let p=W.x+l*d,m=W.z+u*d;for(let t=0;t<2;t++){let r=(t===0?k.top:K)-C.shift,i=G+d*Math.tan(r*ne),a=(e*2+t)*3;o[a]=p,o[a+1]=i,o[a+2]=m,s[(e*2+t)*2]=n,s[(e*2+t)*2+1]=t,c.push(new f(p,i,m))}}let l=[];for(let e=0;e<96;e++){let t=e*2;l.push(t,t+2,t+1,t+1,t+2,t+3)}let d=new m;d.setAttribute(`position`,new u(o,3));let p=new Float32Array(s.length);for(let e=0;e<s.length;e+=2)p[e]=s[e],p[e+1]=s[e+1];d.setAttribute(`tuv`,new u(p,2)),d.setIndex(l),d.boundingSphere=new r().setFromPoints(c);let h=e[i];h.flipY=!0;let b=new a({vertexShader:_,fragmentShader:y,uniforms:{...Z,uMap:{value:h},uNear:{value:+!!t},uU0:{value:i/M},uDepthAt:{value:t?g:g*1.03}},...ee?{defines:{BD_CUT_DEBUG:``}}:{},side:2,fog:!1,transparent:!t,depthWrite:t,alphaToCoverage:t});b.name=`backdrop-photo-${t?`near`:`far`}-${i}`,t&&(b.blendSrc=201,b.blendDst=200,b.blendSrcAlpha=200,b.blendDstAlpha=201,b.blendEquation=100,b.blendEquationAlpha=100),X.push(b);let x=new n(d,b);if(x.name=`backdrop-photo-${t?`near`:`far`}`,x.matrixAutoUpdate=!1,x.renderOrder=t?-905:-1,(t?J:Y).add(x),!t){let e=new a({vertexShader:_,fragmentShader:v,uniforms:{uMap:{value:h},uTop:Z.uTop,uBottom:Z.uBottom,uDepthAt:{value:g*1.03},uFade:Z.uFade},side:2,colorWrite:!1,depthWrite:!0,fog:!1});e.name=`backdrop-photo-far-depth-${i}`,X.push(e);let t=new n(d,e);t.name=`backdrop-photo-far-depth`,t.matrixAutoUpdate=!1,t.renderOrder=-906,Y.add(t)}}};Q(F,!1),Q(I,!0);for(let e of[...F,...I])e.flipY=!1,e.needsUpdate=!0;let $={group:q,ready:!0,update(e,t,n,r,i){Z.uFade.value=e;let a=r-G;J.position.y=a*(C.followNear??0),Y.position.y=a*(C.followFar??0),Z.uHaze.value.copy(t),Z.uHazeShare.value=n,Z.uCloud.value.w+=i*.12,Z.uCloudColor.value.copy(t).multiplyScalar(1.25);for(let t of X)if((t.uniforms.uNear?.value??0)>.5){let n=e>=1;t.transparent===n&&(t.transparent=!n,t.blending=n?5:1,t.needsUpdate=!0)}},dispose(){q.traverse(e=>{e.isMesh&&e.geometry.dispose()});for(let e of X)e.dispose();for(let e of[...F,...I]){e.dispose();let t=e.image;typeof ImageBitmap<`u`&&t instanceof ImageBitmap&&t.close()}q.clear()}};if(h)try{for(let e of P){if(D?.aborted)throw x();E.initTexture(e),await new Promise(e=>requestAnimationFrame(()=>e()))}if(D?.aborted)throw x()}catch(e){throw $.dispose(),e}return $}function T(e,t){let n=new l;return{group:e.group,ready:!0,reach:t.farRadius+6e3,bake:()=>!0,relight:()=>{},update(r,i,a,o,s){let c=i.hemi?.color??i.horizon;n.copy(c).multiplyScalar((i.hemi?.intensity??1)*.55),e.update(o,n,Math.min(.8,(t.haze??.12)*a.haze),r.position.y,s),e.group.userData.fade=o},setEdge:()=>{},dispose:()=>e.dispose()}}export{C as loadPhotoLayers,T as photoBackdrop};