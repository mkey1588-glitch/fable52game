import{r as e}from"./rolldown-runtime-XKyaHtl9.js";import{n as t,t as n}from"./jsx-runtime-75ovkuds.js";import{a as r,h as i,r as a}from"./index-DZkfUvFX.js";import{t as o}from"./BuildLoader-BjGHt7Ds.js";import{t as s}from"./useNoTouchSelect-BD-f--cF.js";import{$r as c,A as l,Ba as u,Dr as d,Fr as f,Hn as p,Ir as m,Ja as h,Li as g,Rn as _,Rt as v,V as y,Wi as b,_r as x,an as ee,ar as S,do as C,ea as w,fa as T,ft as E,in as D,j as O,jr as k,kr as A,no as j,ot as M,pa as N,qt as P,ro as F,ta as I,z as L,zi as R}from"./three.core-BzkdaedF.js";import{i as te}from"./three.module-DO7XZ43j.js";import{t as z}from"./OrbitControls-DW-DjCqu.js";var B=e(t(),1),V=`/ocean/ocean.bin.gz`;async function H(e=()=>{}){let t=await U(V,e),n=new DataView(t.buffer,t.byteOffset,4).getUint32(0,!0),r=JSON.parse(new TextDecoder().decode(t.subarray(4,4+n))),i=4+n,a={};for(let e of r.planes){let n=e.width*e.height;a[e.name]={...e,data:t.subarray(i,i+n)},i+=n}if(i!==t.length)throw Error(`ocean.bin is ${t.length} bytes, header describes ${i}`);return W(r,a)}async function U(e,t){let n=await fetch(e);if(!n.ok)throw Error(`ocean data: HTTP ${n.status}`);let r=+n.headers.get(`content-length`)||0,i;if(n.body&&r){let e=n.body.getReader(),a=[],o=0;for(;;){let{done:n,value:i}=await e.read();if(n)break;a.push(i),o+=i.length,t(Math.min(1,o/r))}i=new Uint8Array(o);let s=0;for(let e of a)i.set(e,s),s+=e.length}else i=new Uint8Array(await n.arrayBuffer());if(i[0]!==31||i[1]!==139)return i;if(typeof DecompressionStream!=`function`)throw Error(`This browser cannot unpack the ocean data (no DecompressionStream). Try a current Chrome, Safari or Firefox.`);let a=new Blob([i]).stream().pipeThrough(new DecompressionStream(`gzip`));return new Uint8Array(await new Response(a).arrayBuffer())}function W(e,t){let{encoding:n}=e,r=t.currentU.width,i=t.currentU.height,a=r*i,o=new Uint8Array(a*4),s=new Int8Array(t.currentU.data.buffer,t.currentU.data.byteOffset,a),l=new Int8Array(t.currentV.data.buffer,t.currentV.data.byteOffset,a),u=new Float32Array(a).fill(-1),d=e=>{let t=e/127;return Math.sign(t)*t*t*n.currentMax};for(let e=0;e<a;e++){let t=s[e]!==-128&&l[e]!==-128;o[e*4]=t?s[e]+128:128,o[e*4+1]=t?l[e]+128:128,o[e*4+2]=t?255:0,o[e*4+3]=255,t&&(u[e]=Math.hypot(d(s[e]),d(l[e])))}let f=Float32Array.from(t.sst.data,e=>e||NaN),m=new Float32Array(a),g=new Int8Array(t.anomaly.data.buffer,t.anomaly.data.byteOffset,a);for(let e=0;e<a;e++)m[e]=g[e]===-128?NaN:g[e];G(f,r,i,6),G(m,r,i,6);let v=new Uint8Array(a*4);for(let e=0;e<a;e++)v[e*4]=Number.isNaN(f[e])?0:Math.round(f[e]),v[e*4+1]=Number.isNaN(m[e])?128:Math.round(m[e])+128,v[e*4+2]=t.ice.data[e],v[e*4+3]=t.sst.data[e]?255:0;let x=(e,t,n,r,i=b)=>{let a=new E(e,t,n,r,h);return a.wrapS=i,a.wrapT=y,a.magFilter=_,a.minFilter=p,a.generateMipmaps=!0,a.flipY=!1,a.unpackAlignment=1,a.needsUpdate=!0,a},ee=x(o,r,i,c);ee.minFilter=_,ee.generateMipmaps=!1;let S=x(v,r,i,c),C=x(t.elevation.data,t.elevation.width,t.elevation.height,R),w=x(t.land.data,t.land.width,t.land.height,R);w.anisotropy=8;let T=(e,t,n,r)=>{let i=Math.max(0,Math.min(r-1,Math.floor((e+90)/180*r))),a=(Math.floor((t+180)/360*n)%n+n)%n;return i*n+a},D=t.elevation.width,O=t.elevation.height,k=(e,r)=>{let i=(t.elevation.data[T(e,r,D,O)]-128)/127;return i>=0?i*i*n.landMax:-i*i*n.seaMax},A=(e,a)=>{let o=T(e,a,r,i),c=s[o]!==-128,u=t.sst.data[o];return{u:c?d(s[o]):null,v:c?d(l[o]):null,sst:u?n.sst[0]+(u-1)/254*(n.sst[1]-n.sst[0]):null,anomaly:g[o]===-128?null:g[o]/127*n.anomalyMax,ice:t.ice.data[o]/n.iceScale,elevation:k(e,a),land:t.land.data[T(e,a,t.land.width,t.land.height)]>127}},j=(e,t,n)=>{let a=n/111.2,o={speed:0,lat:e,lon:t};for(let n=e-a;n<=e+a;n+=.25){let e=a/Math.max(.15,Math.cos(n*Math.PI/180));for(let a=t-e;a<=t+e;a+=.25){let e=u[T(n,a,r,i)];e>o.speed&&(o={speed:e,lat:n,lon:a})}}return o},M=0,N=0,P=0;for(let e of u)e>=0&&(M++,N+=e,e>P&&(P=e));let F=0,I=0,L=0;for(let e=0;e<i;e++){let t=Math.cos(((e+.5)/i*180-90)*Math.PI/180);for(let i=0;i<r;i++){let a=g[e*r+i];if(a===-128)continue;let o=a/127*n.anomalyMax;F+=t,I+=t*o,o>0&&(L+=t)}}return{date:e.date,encoding:n,flowTex:ee,seaTex:S,elevTex:C,landTex:w,at:A,peakNear:j,stats:{cells:M,meanSpeed:N/M,maxSpeed:P,meanAnomaly:I/F,warmShare:L/F}}}function G(e,t,n,r){for(let i=0;i<r;i++){let r=e.slice();for(let i=0;i<n;i++)for(let a=0;a<t;a++){let o=i*t+a;if(!Number.isNaN(r[o]))continue;let s=0,c=0;for(let[e,o]of[[1,0],[-1,0],[0,1],[0,-1]]){let l=i+e;if(l<0||l>=n)continue;let u=r[l*t+(a+o+t)%t];Number.isNaN(u)||(s+=u,c++)}c&&(e[o]=s/c)}}}var K=6371e3,q=Math.PI/180;function J(e,t,n=new F){let r=Math.cos(e*q);return n.set(r*Math.sin(t*q),Math.sin(e*q),r*Math.cos(t*q))}function ne(e){let t=e.clone().normalize();return{lat:Math.asin(Math.max(-1,Math.min(1,t.y)))/q,lon:Math.atan2(t.x,t.z)/q}}var Y=`
  #define PI 3.141592653589793
  vec2 dirToUv(vec3 d) {
    float lat = asin(clamp(d.y, -1.0, 1.0));
    float lon = atan(d.x, d.z);
    return vec2(lon / (2.0 * PI) + 0.5, lat / PI + 0.5);
  }
  vec3 eastOf(vec3 d) {
    vec3 e = vec3(d.z, 0.0, -d.x);
    float l = length(e);
    return l > 1e-5 ? e / l : vec3(1.0, 0.0, 0.0);
  }
  // Companded current byte to metres a second: s = byte·2 − 1 in −1…1 (≈ the
  // int8 / 127 the baker wrote), u = sign(s)·s²·max.
  vec2 decodeFlow(vec2 rg, float maxSpeed) {
    vec2 s = (rg * 255.0 - 128.0) / 127.0;
    return sign(s) * s * s * maxSpeed;
  }
  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }
`,re={currents:0,temperature:1,anomaly:2,seafloor:3};function ie(e,{segments:t=1024}={}){let n=new N(1,t,t/2),r=e.encoding,i={uLand:{value:e.landTex},uElev:{value:e.elevTex},uSea:{value:e.seaTex},uFlow:{value:e.flowTex},uElevSize:{value:new j(e.elevTex.image.width,e.elevTex.image.height)},uLandMax:{value:r.landMax},uSeaMax:{value:r.seaMax},uSst:{value:new j(r.sst[0],r.sst[1])},uAnomMax:{value:r.anomalyMax},uIceScale:{value:r.iceScale/255},uCurrentMax:{value:r.currentMax},uLandExag:{value:18/K},uSeaExag:{value:26/K},uSun:{value:new F(1,.4,.6).normalize()},uMode:{value:0},uModeFrom:{value:0},uModeMix:{value:1},uDrain:{value:0},uTime:{value:0}},a=new I({uniforms:i,vertexShader:`
      ${Y}
      uniform sampler2D uElev;
      uniform float uLandMax, uSeaMax, uLandExag, uSeaExag, uDrain;
      varying vec3 vDir;
      varying vec3 vWorld;
      float elevation(vec2 uv) {
        float s = (textureLod(uElev, uv, 0.0).r * 255.0 - 128.0) / 127.0;
        return s >= 0.0 ? s * s * uLandMax : -s * s * uSeaMax;
      }
      void main() {
        vDir = normalize(position);
        float h = elevation(dirToUv(vDir));
        float r = 1.0 + (h > 0.0 ? h * uLandExag : h * uSeaExag * uDrain);
        vec4 w = modelMatrix * vec4(vDir * r, 1.0);
        vWorld = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }
    `,fragmentShader:`
      ${Y}
      uniform sampler2D uLand, uElev, uSea, uFlow;
      uniform vec2 uElevSize, uSst;
      uniform float uLandMax, uSeaMax, uAnomMax, uIceScale, uCurrentMax;
      uniform vec3 uSun;
      uniform float uMode, uModeFrom, uModeMix, uDrain, uTime;
      varying vec3 vDir;
      varying vec3 vWorld;

      // Sampling with seam-safe derivatives: the u coordinate jumps from 1 to 0
      // across the antimeridian, and the raw derivative there would pick the
      // smallest mip and draw a seam down the Pacific.
      vec2 gU, gV;
      vec4 tex(sampler2D t, vec2 uv) { return textureGrad(t, uv, gU, gV); }
      float elevation(vec2 uv) {
        float s = (tex(uElev, uv).r * 255.0 - 128.0) / 127.0;
        return s >= 0.0 ? s * s * uLandMax : -s * s * uSeaMax;
      }

      vec3 ramp(float t, vec3 a, vec3 b, vec3 c, vec3 d, vec3 e) {
        t = clamp(t, 0.0, 1.0) * 4.0;
        if (t < 1.0) return mix(a, b, t);
        if (t < 2.0) return mix(b, c, t - 1.0);
        if (t < 3.0) return mix(c, d, t - 2.0);
        return mix(d, e, t - 3.0);
      }
      vec3 sstColor(float c) {
        float t = (c + 2.0) / 34.0;
        vec3 col = ramp(t, vec3(0.16, 0.10, 0.36), vec3(0.15, 0.32, 0.66), vec3(0.10, 0.62, 0.66), vec3(0.95, 0.80, 0.33), vec3(0.80, 0.18, 0.26));
        return col;
      }
      vec3 anomColor(float a) {
        float t = clamp(a / 4.0, -1.0, 1.0);
        vec3 mid = vec3(0.12, 0.15, 0.20);
        return t < 0.0 ? mix(mid, vec3(0.25, 0.55, 0.95), -t) : mix(mid, vec3(0.98, 0.36, 0.24), t);
      }
      // Bathymetry under a lit sea: shelf seas turquoise, the abyss ink.
      vec3 seaColor(float depth) {
        float t = clamp(log(1.0 + depth / 60.0) / log(1.0 + 7000.0 / 60.0), 0.0, 1.0);
        return ramp(t, vec3(0.10, 0.36, 0.44), vec3(0.05, 0.25, 0.39), vec3(0.03, 0.17, 0.33), vec3(0.016, 0.075, 0.18), vec3(0.008, 0.035, 0.10));
      }
      // The drained seafloor, as a relief map: ridges light, trenches dark.
      vec3 floorColor(float depth) {
        float t = clamp(depth / 7000.0, 0.0, 1.0);
        return ramp(t, vec3(0.62, 0.66, 0.58), vec3(0.30, 0.50, 0.62), vec3(0.15, 0.30, 0.50), vec3(0.08, 0.16, 0.34), vec3(0.03, 0.06, 0.16));
      }
      vec3 landColor(float h, float lat, float lon) {
        // Snow only on the highest summits: the Tibetan Plateau averages 4,500 m
        // and is brown, not white.
        vec3 c = ramp(h / 6400.0, vec3(0.20, 0.24, 0.19), vec3(0.30, 0.31, 0.23), vec3(0.41, 0.37, 0.29), vec3(0.50, 0.46, 0.40), vec3(0.80, 0.82, 0.85));
        // Ice sheets: Antarctica, Greenland. ETOPO1 is the ice-surface model,
        // so they stand at their real height; where they are says what they
        // are (latitude alone would ice over the Siberian uplands too).
        float greenland = smoothstep(58.0, 61.0, lat) * step(-74.0, lon) * step(lon, -11.0);
        float antarctica = smoothstep(-60.0, -63.0, lat);
        float ice = max(greenland, antarctica) * smoothstep(150.0, 900.0, h);
        return mix(c, vec3(0.83, 0.88, 0.93), ice);
      }

      vec3 modeColor(float m, float sst, float anom, vec3 sea, bool hasSst) {
        if (m < 0.5 || m > 2.5) return sea;
        if (!hasSst) return sea;
        return m < 1.5 ? sstColor(sst) : anomColor(anom);
      }

      void main() {
        vec3 dir = normalize(vDir);
        vec2 uv = dirToUv(dir);
        gU = dFdx(uv); gV = dFdy(uv);
        gU.x -= floor(gU.x + 0.5); gV.x -= floor(gV.x + 0.5);

        float lat = (uv.y - 0.5) * 180.0;
        float land = smoothstep(0.35, 0.65, tex(uLand, uv).r);
        float h = elevation(uv);

        // Shading normal from the relief, steeper than the geometry so the
        // mountains and the mid-ocean ridges read from orbit.
        vec2 e = 1.0 / uElevSize;
        float coslat = max(cos(lat * PI / 180.0), 0.08);
        float he = elevation(uv + vec2(e.x, 0.0)), hw = elevation(uv - vec2(e.x, 0.0));
        float hn = elevation(uv + vec2(0.0, e.y)), hs = elevation(uv - vec2(0.0, e.y));
        float cellM = 6371000.0 * PI / uElevSize.y;
        vec2 slope = vec2((he - hw) / (2.0 * cellM * coslat), (hn - hs) / (2.0 * cellM));
        vec3 east = eastOf(dir), north = cross(dir, east);
        float k = land > 0.5 ? 30.0 : mix(9.0, 42.0, uDrain);
        vec3 nRelief = normalize(dir - k * (slope.x * east + slope.y * north));

        vec4 sea = tex(uSea, uv);
        float sst = uSst.x + (sea.r * 255.0 - 1.0) / 254.0 * (uSst.y - uSst.x);
        float anom = (sea.g * 255.0 - 128.0) / 127.0 * uAnomMax;
        float ice = clamp(sea.b / uIceScale, 0.0, 1.0);
        bool hasSst = sea.a > 0.5 || sea.r > 0.0;

        vec3 V = normalize(cameraPosition - vWorld);
        float ndl = dot(nRelief, uSun);
        float diffuse = smoothstep(-0.25, 0.9, ndl);
        // The night side keeps a moonlit floor so the currents read everywhere.
        float light = 0.16 + 0.95 * diffuse;

        // Ocean
        float depth = max(-h, 0.0);
        vec3 ocean = seaColor(depth);
        // The seafloor relief, seen through the water: strongest on the shelf.
        float through = mix(0.55, 0.18, smoothstep(200.0, 4000.0, depth));
        float floorShade = mix(1.0, smoothstep(-0.4, 0.9, ndl) * 1.35, through);
        ocean *= floorShade;
        vec3 oceanA = modeColor(uModeFrom, sst, anom, ocean, hasSst);
        vec3 oceanB = modeColor(uMode, sst, anom, ocean, hasSst);
        vec3 surf = mix(oceanA, oceanB, uModeMix);
        surf = mix(surf, vec3(0.80, 0.86, 0.92), ice * 0.85);
        // Smooth sea for the lighting: the water surface, not the floor.
        float ndlS = dot(dir, uSun);
        float lightS = 0.16 + 0.95 * smoothstep(-0.25, 0.9, ndlS);
        vec3 col = surf * lightS;
        // Sun glint and sky reflection on the water.
        vec3 Hh = normalize(uSun + V);
        float spec = pow(max(dot(dir, Hh), 0.0), 380.0) * 0.4 * smoothstep(0.0, 0.2, ndlS);
        float fres = pow(1.0 - max(dot(dir, V), 0.0), 5.0);
        col += vec3(1.0, 0.92, 0.78) * spec * (1.0 - ice);
        col = mix(col, vec3(0.28, 0.48, 0.75) * lightS, fres * 0.55);

        // Drained: the floor itself, lit by its own relief.
        vec3 dry = floorColor(depth) * light;
        col = mix(col, dry, uDrain);

        // Land
        vec3 lc = landColor(max(h, 0.0), lat, (uv.x - 0.5) * 360.0) * light;
        col = mix(col, lc, land);

        // Atmospheric rim: a thin blue haze where the limb turns away.
        float rim = pow(1.0 - max(dot(dir, V), 0.0), 3.0);
        col += vec3(0.20, 0.42, 0.85) * rim * (0.25 + 0.6 * smoothstep(-0.3, 0.6, ndlS));

        // Colours here are display values: no tone mapping, no colour-space
        // conversion, the same as the ribbons drawn over them.
        gl_FragColor = vec4(col, 1.0);
      }
    `}),o=new S(n,a);return o.name=`globe`,{mesh:o,uniforms:i}}function ae(){let e=new N(1.12,96,48),t={uSun:{value:new F(1,0,0)}},n=new I({uniforms:t,side:1,transparent:!0,depthWrite:!1,blending:2,vertexShader:`
      varying vec3 vN;
      varying vec3 vW;
      void main() {
        vN = normalize(position);
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }
    `,fragmentShader:`
      uniform vec3 uSun;
      varying vec3 vN;
      varying vec3 vW;
      void main() {
        // How close this view ray passes to the planet's centre. Rays that hit
        // the planet are hidden by its depth, so b runs from 1 (the limb) out
        // to the shell's radius, and the glow falls off across that band.
        vec3 ray = normalize(vW - cameraPosition);
        float b = length(cross(ray, -cameraPosition));
        float t = clamp((b - 1.0) / 0.12, 0.0, 1.0);
        float i = pow(1.0 - t, 3.2);
        float sunny = 0.3 + 0.7 * smoothstep(-0.5, 0.6, dot(normalize(vN), uSun));
        vec3 col = mix(vec3(0.08, 0.22, 0.62), vec3(0.42, 0.70, 1.0), i) * i * 1.25 * sunny;
        gl_FragColor = vec4(col, 1.0);
      }
    `}),r=new S(e,n);return r.name=`atmosphere`,{mesh:r,uniforms:t}}function oe(e=4e3){let t=new Float32Array(e*3),n=new Float32Array(e*3),r=7,i=()=>(r=r*16807%2147483647)/2147483647;for(let r=0;r<e;r++){let e=i()*2-1,a=i()*Math.PI*2,o=Math.sqrt(1-e*e);t.set([o*Math.cos(a)*60,e*60,o*Math.sin(a)*60],r*3);let s=.25+i()**6*.9,c=i();n.set([s*(.85+.15*c),s*.9,s*(1-.15*c)],r*3)}let a=new O;a.setAttribute(`position`,new l(t,3)),a.setAttribute(`color`,new l(n,3));let o=new m({size:1.6,sizeAttenuation:!1,vertexColors:!0,depthWrite:!1,transparent:!0}),s=new f(a,o);return s.name=`stars`,s}var X=16,se=3,ce=`
  ${Y}
  uniform float uFrame;
  // Lifetime in frames, a fixed function of the drifter and its birth, so the
  // sim and the ribbons agree on it without storing it.
  float lifeOf(vec2 ref, float birth, bool dye) {
    if (dye) return 2400.0;
    return mix(90.0, 330.0, hash12(ref + birth * 0.1373));
  }
`;function le(e,t,{size:n=256,trail:r=20}={}){let i=n,a=n,o=r,s=e.getContext(),u={type:v,format:c,minFilter:x,magFilter:x,depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!1},f=new C(i,a,u),p=new C(i,a,u),m=new C(i,a*o,u),h=new d(-1,1,1,-1,0,1),g=new k(2,2),_=new w,y=new S(g);y.frustumCulled=!1,_.add(y);let b=(t,n)=>{y.material=t,e.setRenderTarget(n),e.render(_,h)},T=t.encoding,E={uPos:{value:null},uFlow:{value:t.flowTex},uFrame:{value:0},uStep:{value:0},uSize:{value:new j(i,a)},uMax:{value:T.currentMax},uDyeAt:{value:new F(0,0,1)},uDyeFrame:{value:-1},uDyeRadius:{value:.02},uInit:{value:1},uView:{value:new F(0,0,1)},uCapCos:{value:-1}},O=new I({uniforms:E,vertexShader:`void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`,fragmentShader:`
      ${ce}
      uniform sampler2D uPos, uFlow;
      uniform vec2 uSize;
      uniform float uStep, uMax, uDyeFrame, uDyeRadius, uInit;
      uniform vec3 uDyeAt;
      // The cap of the globe in view: drifters are born inside it and retired
      // once they drift well outside it, so all of them are always where you
      // are looking, at any zoom.
      uniform vec3 uView;
      uniform float uCapCos;

      bool wet(vec3 d) {
        vec4 f = texture(uFlow, dirToUv(d));
        return f.b > 0.92;
      }
      vec3 randomDir(vec2 seed) {
        // Uniform over the cap round uView (the whole sphere when uCapCos = −1).
        float z = mix(uCapCos, 1.0, hash12(seed));
        float a = hash12(seed + 17.13) * 2.0 * PI;
        float r = sqrt(max(0.0, 1.0 - z * z));
        vec3 e = eastOf(uView), n = cross(uView, e);
        return normalize(uView * z + (e * cos(a) + n * sin(a)) * r);
      }
      // A random wet point: up to eight tries, then wherever the last one fell
      // (it dies on its next frame and tries again).
      vec3 spawn(vec2 ref) {
        vec3 d = vec3(0.0, 0.0, 1.0);
        for (int i = 0; i < 8; i++) {
          d = randomDir(ref * 1.37 + vec2(uFrame * 0.618 + float(i) * 7.1, float(i) * 3.3));
          if (wet(d)) break;
        }
        return d;
      }

      void main() {
        vec2 ref = floor(gl_FragCoord.xy);
        vec4 p = texture(uPos, gl_FragCoord.xy / uSize);
        bool dyeSlot = ref.y < ${X}.0;
        bool dye = p.w < 0.0;
        float birth = dye ? -p.w - 1.0 : p.w;

        if (uInit > 0.5) {
          // Stagger the first generation's ages so they don't all die together.
          float age = floor(hash12(ref + 3.7) * 330.0);
          gl_FragColor = vec4(spawn(ref), uFrame - age);
          return;
        }
        if (dyeSlot && uDyeFrame == uFrame) {
          // A cloud round the click: uniform in a disc on the sphere.
          vec3 e = eastOf(uDyeAt), n = cross(uDyeAt, e);
          float r = sqrt(hash12(ref + 9.1)) * uDyeRadius;
          float a = hash12(ref + 2.9) * 2.0 * PI;
          vec3 d = normalize(uDyeAt + (e * cos(a) + n * sin(a)) * r);
          gl_FragColor = vec4(d, -uFrame - 1.0);
          return;
        }

        vec3 d = p.xyz;
        vec4 f = texture(uFlow, dirToUv(d));
        float age = uFrame - birth;
        bool outside = !dye && dot(d, uView) < uCapCos - 0.02;
        if (f.b < 0.5 || age > lifeOf(ref, birth, dye) || outside) {
          gl_FragColor = vec4(spawn(ref), uFrame);
          return;
        }
        // Midpoint step along the local east/north, then back onto the sphere.
        vec2 v = decodeFlow(f.rg, uMax);
        vec3 e = eastOf(d), n = cross(d, e);
        vec3 mid = normalize(d + (e * v.x + n * v.y) * uStep * 0.5);
        vec2 v2 = decodeFlow(texture(uFlow, dirToUv(mid)).rg, uMax);
        vec3 e2 = eastOf(mid), n2 = cross(mid, e2);
        d = normalize(d + (e2 * v2.x + n2 * v2.y) * uStep);
        gl_FragColor = vec4(d, p.w);
      }
    `}),A={uPos:{value:null},uHeadY:{value:0}},M=new I({uniforms:A,vertexShader:`void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`,fragmentShader:`
      uniform sampler2D uPos;
      uniform float uHeadY;
      void main() {
        ivec2 t = ivec2(gl_FragCoord.xy) - ivec2(0, int(uHeadY));
        gl_FragColor = texelFetch(uPos, t, 0);
      }
    `}),N=new ee,P=new Float32Array(o*2),L=new Float32Array(o*2);for(let e=0;e<o;e++)P[e*2]=P[e*2+1]=e,L[e*2]=-1,L[e*2+1]=1;let R=[];for(let e=0;e<o-1;e++){let t=e*2;R.push(t,t+1,t+2,t+1,t+3,t+2)}N.setIndex(R),N.setAttribute(`position`,new l(new Float32Array(o*2*3),3)),N.setAttribute(`aK`,new l(P,1)),N.setAttribute(`aSide`,new l(L,1));let te=new Float32Array(i*a*2);for(let e=0;e<a;e++)for(let t=0;t<i;t++)te[(e*i+t)*2]=t,te[(e*i+t)*2+1]=e;N.setAttribute(`aRef`,new D(te,2)),N.instanceCount=i*a;let z={uPos:{value:null},uHist:{value:m.texture},uFlow:{value:t.flowTex},uFrame:{value:0},uHead:{value:0},uK:{value:o},uH:{value:a},uMax:{value:T.currentMax},uRes:{value:new j(1,1)},uWidth:{value:1.7},uRadius:{value:1.0012},uOpacity:{value:1},uWhite:{value:0},uLastRec:{value:0},uStride:{value:se}},B=new I({uniforms:z,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,vertexShader:`
      ${ce}
      uniform sampler2D uPos, uHist, uFlow;
      uniform float uHead, uK, uH, uMax, uWidth, uRadius, uOpacity, uWhite, uLastRec, uStride;
      uniform vec2 uRes;
      attribute float aK, aSide;
      attribute vec2 aRef;
      varying vec3 vColor;
      varying float vAlpha;
      varying float vSide;

      // Point k of the trail: 0 is where the drifter is now, k ≥ 1 the
      // history block recorded (k − 1) records ago.
      vec3 trailAt(float k, vec3 now) {
        if (k < 0.5) return now;
        float slot = mod(uHead - (k - 1.0) + uK, uK);
        return texelFetch(uHist, ivec2(int(aRef.x), int(aRef.y) + int(slot) * int(uH)), 0).xyz;
      }
      vec3 speedColor(float s) {
        // Slow water a cool blue, the jets white going gold.
        vec3 c = mix(vec3(0.18, 0.45, 0.95), vec3(0.35, 0.85, 1.0), smoothstep(0.03, 0.25, s));
        c = mix(c, vec3(0.92, 0.98, 1.0), smoothstep(0.25, 0.7, s));
        c = mix(c, vec3(1.0, 0.78, 0.42), smoothstep(0.8, 1.6, s));
        return c;
      }

      void main() {
        vec4 cur = texelFetch(uPos, ivec2(aRef), 0);
        bool dye = cur.w < 0.0;
        float birth = dye ? -cur.w - 1.0 : cur.w;
        float age = uFrame - birth;
        float life = lifeOf(aRef, birth, dye);
        bool hidden = age < 1.0;

        // The last point recorded since this drifter was born: anything older
        // in its history belongs to the slot's previous owner.
        float kMax = uLastRec >= birth ? floor((uLastRec - birth) / uStride) + 1.0 : 0.0;
        float k = min(aK, kMax);
        vec3 a = trailAt(k, cur.xyz);
        vec3 b = trailAt(min(k + 1.0, kMax), cur.xyz);
        if (distance(a, b) < 1e-7) b = 2.0 * a - trailAt(max(k - 1.0, 0.0), cur.xyz);

        vec4 ca = projectionMatrix * viewMatrix * vec4(normalize(a) * uRadius, 1.0);
        vec4 cb = projectionMatrix * viewMatrix * vec4(normalize(b) * uRadius, 1.0);
        vec2 sa = ca.xy / ca.w * uRes, sb = cb.xy / cb.w * uRes;
        vec2 dd = sa - sb;
        float len = length(dd);
        vec2 nrm = len > 1e-4 ? vec2(-dd.y, dd.x) / len : vec2(0.0);

        float f = aK / (uK - 1.0);
        float width = uWidth * mix(1.0, 0.25, f) * (dye ? 1.25 : 1.0);
        ca.xy += nrm * width * aSide / uRes * ca.w;
        gl_Position = hidden ? vec4(2.0, 2.0, 2.0, 1.0) : ca;

        vec2 v = decodeFlow(texture(uFlow, dirToUv(normalize(a))).rg, uMax);
        float s = length(v);
        vColor = dye ? vec3(1.0, 0.28, 0.58) : mix(speedColor(s), vec3(0.85, 0.92, 1.0), uWhite);
        float fadeIn = smoothstep(0.0, 24.0, age);
        float fadeOut = 1.0 - smoothstep(life - 40.0, life, age);
        // Faint where the water barely moves, so the jets stand out of the field.
        // Dye is thousands of drifters in one patch, so each is faint or the
        // patch adds up to a white blot.
        float strength = dye ? 0.3 : mix(0.28, 1.0, smoothstep(0.02, 0.45, s));
        // Soften toward the limb, where ribbons pile up edge-on.
        vec3 wp = normalize(a);
        float facing = dot(wp, normalize(cameraPosition - wp));
        vAlpha = pow(1.0 - f, 1.4) * fadeIn * fadeOut * strength * smoothstep(0.0, 0.25, facing) * uOpacity;
        vSide = aSide;
      }
    `,fragmentShader:`
      varying vec3 vColor;
      varying float vAlpha;
      varying float vSide;
      void main() {
        // A soft core across the ribbon's width.
        float edge = 1.0 - abs(vSide);
        float a = vAlpha * smoothstep(0.0, 0.8, edge);
        gl_FragColor = vec4(vColor, a);
      }
    `}),V=new S(N,B);V.frustumCulled=!1,V.renderOrder=2,V.name=`currents`;let H=f,U=p,W=1e3,G=0,K=!1,q=0;function J(t){W++,E.uFrame.value=W,E.uStep.value=t,E.uPos.value=H.texture,E.uInit.value=+!K;let n=e.getRenderTarget();if(b(O,U),[H,U]=[U,H],!K){K=!0;for(let e=0;e<o;e++)ne(e);q=W}W%se===0&&(G=(G+1)%o,ne(G),q=W),e.setRenderTarget(n),z.uPos.value=H.texture,z.uFrame.value=W,z.uHead.value=G,z.uLastRec.value=q}function ne(e){A.uPos.value=H.texture,A.uHeadY.value=e*a,m.viewport.set(0,e*a,i,a),m.scissor.set(0,e*a,i,a),m.scissorTest=!0,b(M,m),m.scissorTest=!1,m.viewport.set(0,0,i,a*o)}return{mesh:V,uniforms:z,count:i*a,step:J,releaseDye(e,t=.02){E.uDyeAt.value.copy(e).normalize(),E.uDyeRadius.value=t,E.uDyeFrame.value=W+1},setDensity(e){let t=i*X;N.instanceCount=t+Math.round((i*a-t)*Math.max(0,Math.min(1,e)))},setSize(e,t){z.uRes.value.set(e/2,t/2)},setView(e,t){E.uView.value.copy(e),E.uCapCos.value=t},get frame(){return W},get drawn(){return N.instanceCount},get target(){return H},history:m,dispose(){for(let e of[f,p,m])e.dispose();for(let e of[O,M])e.dispose();g.dispose()},supported:!!(s.getExtension&&e.capabilities.isWebGL2&&e.extensions.has(`EXT_color_buffer_float`))}}var ue=518400,de=(e,t)=>e*t/K,fe=[{id:`gulf-stream`,name:`Gulf Stream`,at:[37.5,-70.5],view:[33,-68,2],km:350,blurb:`The Atlantic’s western boundary current. It leaves the coast at Cape Hatteras and meanders east, shedding warm and cold rings as it goes, carrying tropical heat toward Europe.`,facts:[`~30 Sv through the Florida Straits, ~150 Sv by 55°W`,`Surface speeds above 2 m/s`]},{id:`kuroshio`,name:`Kuroshio`,at:[34,140],view:[30,140,2],km:350,blurb:`The Pacific’s answer to the Gulf Stream, the “Black Current” (for its deep, clear blue). It runs up the coast of Japan and turns east into the Kuroshio Extension, one of the most turbulent places in the ocean.`,facts:[`Up to ~2 m/s off southern Japan`,`Its eddy field is visible from orbit in the drifters`]},{id:`acc`,name:`Antarctic Circumpolar Current`,at:[-58,-63],view:[-50,-60,2.3],km:450,blurb:`The only current that circles the whole planet, unbroken by land. It squeezes through the Drake Passage between Cape Horn and the Antarctic Peninsula and links every ocean basin to every other.`,facts:[`The largest current on Earth: roughly 130–170 Sv`,`Reaches from the surface to the seafloor`]},{id:`agulhas`,name:`Agulhas Current`,at:[-34,27],view:[-34,22,2],km:350,blurb:`Races down Africa’s east coast, overshoots the Cape and turns back on itself in the Agulhas Retroflection, pinching off giant warm rings that drift into the South Atlantic.`,facts:[`~70 Sv, among the strongest western boundary currents`,`Agulhas rings leak Indian Ocean salt into the Atlantic`]},{id:`brazil-malvinas`,name:`Brazil–Malvinas Confluence`,at:[-38.5,-54],view:[-38,-52,2],km:350,blurb:`Warm Brazil Current water flowing south meets the cold Malvinas (Falklands) Current flowing north, and both turn out to sea in a churn of fronts and eddies.`,facts:[`One of the most energetic regions of the ocean`,`Temperature changes by ~10 °C across a few kilometres`]},{id:`eac`,name:`East Australian Current`,at:[-31,154],view:[-30,156,2],km:350,blurb:`Carries warm Coral Sea water south along Australia’s coast. It breaks up into eddies off Sydney, and some of its water carries on to Tasmania.`,facts:[`~20–30 Sv`,`Warming faster than almost any other stretch of ocean`]},{id:`equatorial`,name:`Equatorial Pacific`,at:[0,-125],view:[2,-125,2.4],km:600,blurb:`The trade winds drive the South Equatorial Current west along the equator, while the North Equatorial Countercurrent runs back east beside it. When the trades falter, the warm pool slides east: El Niño.`,facts:[`Bands of flow in opposite directions a few hundred km apart`,`Tropical instability waves ripple its edges every few weeks`]},{id:`humboldt`,name:`Humboldt Current`,at:[-15,-78],view:[-18,-80,2.2],km:500,blurb:`Cold water flowing north along Peru and Chile. Winds along the coast drag surface water offshore and cold, nutrient-rich water wells up to replace it: one of the richest fisheries on Earth.`,facts:[`Look for the cold tongue in Temperature mode`,`Home of the Peruvian anchoveta fishery, the world’s largest by catch`]},{id:`loop`,name:`Loop Current`,at:[25,-86.5],view:[24,-86,2],km:300,blurb:`Enters the Gulf of Mexico through the Yucatán Channel, loops north and exits past Florida to become the Gulf Stream. Every few months it pinches off a warm eddy that drifts west.`,facts:[`Hurricanes can strengthen sharply crossing its warm water`,`Feeds the Florida Current`]},{id:`somali`,name:`Somali Current`,at:[7,51],view:[8,55,2.1],km:450,blurb:`The current that reverses. In the summer monsoon it runs north along the Horn of Africa at some of the highest speeds in the open ocean; in winter it turns round and runs south.`,facts:[`Up to ~3 m/s in the southwest monsoon`,`Its Great Whirl is an eddy the size of a small country`]},{id:`labrador`,name:`Labrador Current`,at:[50,-51],view:[52,-50,2],km:350,blurb:`Cold Arctic water flowing south past Labrador and Newfoundland, carrying icebergs from Greenland into the shipping lanes, until it meets the Gulf Stream off the Grand Banks.`,facts:[`It carried the iceberg that sank the Titanic`,`Its meeting with the Gulf Stream makes the Grand Banks fogs`]},{id:`benguela`,name:`Benguela Current`,at:[-26,13],view:[-24,12,2.2],km:450,blurb:`The cold eastern boundary current of the South Atlantic. Its upwelling feeds rich fisheries off Namibia and chills the air into the fogs of the Namib Desert.`,facts:[`One of four great eastern-boundary upwelling systems`,`Cold coastal water, visible in Temperature mode`]},{id:`leeuwin`,name:`Leeuwin Current`,at:[-31,114.5],view:[-30,112,2.1],km:300,blurb:`An oddity: a warm current flowing toward the pole along an eastern ocean boundary, where every other ocean has a cold one flowing toward the equator. It keeps Western Australia’s reefs tropical far to the south.`,facts:[`Fed by warm water from the Indonesian Throughflow`,`Strongest in the southern winter`]},{id:`california`,name:`California Current`,at:[36,-124.5],view:[35,-127,2.2],km:400,blurb:`A broad, slow, cold current flowing south along the west coast of North America. Spring winds bring up cold water along the coast, which is why San Francisco’s summers are foggy.`,facts:[`Slow, ~0.1–0.3 m/s, but hundreds of kilometres wide`,`Upwelling feeds its kelp forests`]}],pe=[[25,-80,0],[33,-77,0],[38,-68,0],[42,-52,0],[48,-36,0],[55,-24,0],[62,-14,0],[67,-6,.15],[70,-9,.55],[68,-18,.9],[64,-30,1],[59,-41,1],[52,-48,1],[42,-58,1],[32,-70,1],[20,-60,1],[8,-42,1],[0,-30,1],[-15,-33,1],[-32,-42,1],[-47,-38,1],[-54,-14,1],[-53,18,1],[-51,50,1],[-50,88,1],[-53,128,1],[-57,168,1],[-55,-152,1],[-38,-158,1],[-18,-165,1],[5,-168,1],[25,-168,1],[38,-166,.85],[42,-160,.4],[38,-152,.05],[26,-152,0],[17,-172,0],[13,158,0],[8,138,0],[1,127,0],[-6,122,0],[-11,115,0],[-14,98,0],[-15,78,0],[-17,58,0],[-22,42,0],[-30,33,0],[-36,23,0],[-33,12,0],[-24,2,0],[-13,-10,0],[-3,-26,0],[6,-44,0],[12,-60,0],[16,-75,0],[20,-84,0],[24,-86,0]],me=[{at:[68,-12],title:`Sinking`,text:`Cold, salty water grows dense enough to sink in the Nordic and Labrador Seas, about 15 Sv of it.`},{at:[-53,60],title:`Southern Ocean`,text:`Deep water joins the circumpolar flow, which spreads it into every basin.`},{at:[32,-166],title:`Rising`,text:`Mixed slowly upward over centuries, the deep water returns to the surface.`},{at:[-10,116],title:`Indonesian Throughflow`,text:`Warm Pacific water slips through the islands into the Indian Ocean.`},{at:[-36,20],title:`Round the Cape`,text:`Agulhas rings carry it into the Atlantic, and the loop closes. One lap takes on the order of a thousand years.`}],he=2e3,ge=1.006,_e=class extends M{constructor(e){super(),this.dirs=e.map(([e,t])=>J(e,t)),this.depths=e.map(e=>e[2]),this.spline=new L(this.dirs,!0,`centripetal`),this.n=e.length}depthAt(e){let t=e*this.n,n=Math.floor(t)%this.n,r=t-Math.floor(t),i=this.depths[n],a=this.depths[(n+1)%this.n],o=r*r*(3-2*r);return i+(a-i)*o}getPoint(e,t=new F){this.spline.getPoint(e,t).normalize();let n=this.depthAt(e),r=ge+(1-he*26/K-ge)*n;return t.multiplyScalar(r)}};function ve(){let e=new _e(pe),t=1400,n=new u(e,t,.0095,10,!0),r=new Float32Array(n.attributes.position.count);for(let n=0;n<=t;n++){let i=e.depthAt(n%t/t);for(let e=0;e<=10;e++)r[n*11+e]=i}n.setAttribute(`aDepth`,new l(r,1));let i={uTime:{value:0},uOpacity:{value:0},uHidden:{value:0}},a=e=>new I({uniforms:{...i,uHidden:{value:+!!e}},transparent:!0,depthWrite:!1,depthFunc:e?6:3,blending:2,vertexShader:`
      attribute float aDepth;
      varying float vDepth;
      varying float vU;
      varying vec3 vN;
      varying vec3 vW;
      void main() {
        vDepth = aDepth; vU = uv.x;
        vN = normalize(mat3(modelMatrix) * normal);
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }
    `,fragmentShader:`
      uniform float uTime, uOpacity, uHidden;
      varying float vDepth;
      varying float vU;
      varying vec3 vN;
      varying vec3 vW;
      void main() {
        vec3 warm = vec3(1.0, 0.45, 0.18), cold = vec3(0.25, 0.62, 1.0);
        vec3 c = mix(warm, cold, smoothstep(0.1, 0.9, vDepth));
        // Pulses travelling along the loop in the direction of flow.
        float p = fract(vU * 70.0 - uTime * 0.3);
        float pulse = smoothstep(0.0, 0.1, p) * (1.0 - smoothstep(0.1, 0.7, p));
        vec3 V = normalize(cameraPosition - vW);
        float core = pow(max(dot(normalize(vN), V), 0.0), 0.8);
        float a = (0.55 + 0.75 * pulse) * (0.25 + 0.95 * core);
        c = mix(c, vec3(1.0), pulse * core * 0.35);
        a *= uOpacity * (uHidden > 0.5 ? 0.18 : 1.0);
        gl_FragColor = vec4(c * a, a);
      }
    `}),o=new S(n,a(!1)),s=new S(n,a(!0));o.renderOrder=3,s.renderOrder=3;let c=new P;return c.add(s,o),c.name=`conveyor`,c.visible=!1,{group:c,set opacity(e){o.material.uniforms.uOpacity.value=e,s.material.uniforms.uOpacity.value=e,c.visible=e>.002},tick(e){o.material.uniforms.uTime.value=e,s.material.uniforms.uTime.value=e}}}var ye=[[`currents`,`Currents`],[`temperature`,`Temperature`],[`anomaly`,`Heat anomaly`],[`seafloor`,`Seafloor`],[`conveyor`,`Deep conveyor`]],Z=(e,t,n)=>{let r=document.createElement(e);return t&&(r.className=t),n!=null&&(r.innerHTML=n),r},be=e=>new Date(`${e}T12:00:00Z`).toLocaleDateString(`en-GB`,{day:`numeric`,month:`long`,year:`numeric`,timeZone:`UTC`}),Q=e=>`${Math.abs(e).toFixed(1)}°${e>=0?`N`:`S`}`,xe=e=>`${Math.abs(e).toFixed(1)}°${e>=0?`E`:`W`}`,Se=e=>[`N`,`NE`,`E`,`SE`,`S`,`SW`,`W`,`NW`][Math.round((e%360+360)%360/45)%8];function Ce(e){let t=e/3600;if(t<1)return`${Math.round(e/60)} min`;if(t<36)return`${t<10?t.toFixed(1):Math.round(t)} hours`;let n=t/24;return`${n<10?n.toFixed(1):Math.round(n)} days`}var we=e=>`rgb(${e.map(e=>Math.round(e*255)).join(`,`)})`,Te=e=>`linear-gradient(90deg, ${e.map(([e,t])=>`${we(t)} ${e}%`).join(`, `)})`,Ee={currents:{title:`Surface current speed`,unit:`m/s`,bar:Te([[0,[.18,.45,.95]],[12,[.35,.85,1]],[35,[.92,.98,1]],[65,[.96,.9,.75]],[100,[1,.78,.42]]]),ticks:[`0`,`0.25`,`0.7`,`1.6+`],note:e=>`Geostrophic currents from satellite altimetry (data for ${be(e.date)}). Each streak is a drifter carried by the measured flow; tap the sea to drop dye.`},temperature:{title:`Sea-surface temperature`,unit:`°C`,bar:Te([[0,[.16,.1,.36]],[25,[.15,.32,.66]],[50,[.1,.62,.66]],[75,[.95,.8,.33]],[100,[.8,.18,.26]]]),ticks:[`−2`,`7`,`15`,`24`,`32`],note:()=>`NOAA OISST v2.1, daily, 0.25°. The warm western boundary currents and the cold upwelling coasts stand out.`},anomaly:{title:`Temperature vs normal`,unit:`°C`,bar:Te([[0,[.25,.55,.95]],[50,[.12,.15,.2]],[100,[.98,.36,.24]]]),ticks:[`−4`,`0`,`+4`],note:e=>`How much warmer or colder the surface is than the 1991–2020 average for this day. In this snapshot ${Math.round(e.stats.warmShare*100)}% of the ocean is above normal, by ${e.stats.meanAnomaly>=0?`+`:`−`}${Math.abs(e.stats.meanAnomaly).toFixed(1)} °C on average.`},seafloor:{title:`Ocean depth`,unit:`m`,bar:Te([[0,[.62,.66,.58]],[25,[.3,.5,.62]],[50,[.15,.3,.5]],[75,[.08,.16,.34]],[100,[.03,.06,.16]]]),ticks:[`0`,`1,750`,`3,500`,`5,250`,`7,000+`],note:(e,t)=>`The ocean drained. ETOPO1 relief, exaggerated ${t.sea}× below sea level and ${t.land}× above: the mid-ocean ridges, trenches and shelves that steer the currents.`},conveyor:{title:`The global conveyor`,unit:``,bar:`linear-gradient(90deg, rgb(255,115,46), rgb(255,115,46) 40%, rgb(64,158,255) 60%, rgb(64,158,255))`,ticks:[`Warm, at the surface`,`Cold, in the deep`],note:()=>`A schematic of the thermohaline circulation, not measured data. Wind drives the surface currents; this slower loop is driven by heat and salt.`}};function De({root:e,labels:t,data:n,phone:r,currents:i,notes:a,count:o,exaggeration:s,onMode:c,onPace:l,onDensity:u,onPause:d,onLabels:f,onTour:p}){let m=Z(`div`,`title`);m.innerHTML=`
    <h1>Ocean <em>Currents</em></h1>
    <p>The world’s surface ocean, measured from orbit.</p>
    <div class="stats">
      <span><b>${o.toLocaleString(`en-US`)}</b> drifters</span>
      <span>fastest <b>${n.stats.maxSpeed.toFixed(2)} m/s</b></span>
      <span>average <b>${(n.stats.meanSpeed*100).toFixed(0)} cm/s</b></span>
    </div>`,e.appendChild(m);let h=Z(`div`,`modes panel`),g={};for(let[e,t]of ye){let n=Z(`button`,e===`currents`?`on`:``,t);n.addEventListener(`click`,()=>c(e)),h.appendChild(n),g[e]=n}e.appendChild(h);let _=Z(`div`,`legend panel`);e.appendChild(_);let v=e=>{let t=Ee[e];_.innerHTML=`
      <div class="lg-title"><span>${t.title}</span><span>${t.unit}</span></div>
      <div class="bar" style="background:${t.bar}"></div>
      <div class="ticks">${t.ticks.map(e=>`<span>${e}</span>`).join(``)}</div>
      <div class="note">${t.note(n,s)}</div>`};v(`currents`);let y=Z(`div`,`controls panel`);y.innerHTML=`
    <div class="row pace"><label>Time</label><span class="val" data-k="pace">1 s = 6 days</span></div>
    <input class="row pace" type="range" min="0" max="100" value="80" data-k="paceIn" aria-label="Time speed" />
    <div class="row density"><label>Drifters</label><span class="val" data-k="dens">100%</span></div>
    <input class="row density" type="range" min="15" max="100" value="100" data-k="densIn" aria-label="Number of drifters" />
    <div class="row"><div class="iconbtns">
      <button class="iconbtn" data-k="pause" aria-label="Pause">❚❚ Pause</button>
      <button class="iconbtn on" data-k="labels">Labels</button>
      <button class="iconbtn toggle-tour" data-k="tour">Tour</button>
    </div></div>`,e.appendChild(y);let b=e=>y.querySelector(`[data-k="${e}"]`),x=e=>3600*480**(e/100),ee=Math.round(Math.log(ue/3600)/Math.log(480)*100);b(`paceIn`).value=ee,b(`paceIn`).addEventListener(`input`,e=>l(x(+e.target.value))),b(`densIn`).addEventListener(`input`,e=>{b(`dens`).textContent=`${e.target.value}%`,u(e.target.value/100)}),b(`pause`).addEventListener(`click`,()=>{let e=d();b(`pause`).innerHTML=e?`▶ Play`:`❚❚ Pause`,b(`pause`).classList.toggle(`on`,e)}),b(`labels`).addEventListener(`click`,()=>b(`labels`).classList.toggle(`on`,f()));let S=Z(`div`,`tour panel`);S.innerHTML=`<div class="tour-head"><h2>The great currents</h2></div><div class="tour-list"></div><div class="story" hidden></div>`;let C=S.querySelector(`.tour-list`),w=S.querySelector(`.story`),T=new Map(i.map(e=>[e.id,n.peakNear(e.at[0],e.at[1],e.km)])),E=new Map;i.forEach(e=>{let t=Z(`button`,``,`<span class="dot"></span>${e.name}<span class="spd">${T.get(e.id).speed.toFixed(1)} m/s</span>`);t.addEventListener(`click`,()=>p(e)),C.appendChild(t),E.set(e.id,t)}),e.appendChild(S);let D=()=>{S.classList.remove(`open`,`storying`),e.classList.remove(`oc-storying`),b(`tour`).classList.remove(`on`),w.hidden=!0;for(let e of E.values())e.classList.remove(`on`)};b(`tour`).addEventListener(`click`,()=>{S.classList.contains(`open`)&&S.classList.contains(`storying`)?(S.classList.remove(`storying`),e.classList.remove(`oc-storying`)):S.classList.toggle(`open`),b(`tour`).classList.toggle(`on`,S.classList.contains(`open`))});let O=new Map;i.forEach(e=>{let n=Z(`div`,`lbl`,`<i class="pin"></i><span>${e.name}</span>`);n.style.opacity=0,t.appendChild(n),O.set(e.id,n)}),a.forEach((e,n)=>{let r=Z(`div`,`lbl note`,`<i class="pin"></i><span>${e.title}</span><small>${e.text}</small>`);r.style.opacity=0,t.appendChild(r),O.set(`note-${n}`,r)});let k=Z(`div`,`probe panel`);k.hidden=!0,e.appendChild(k);let A=Z(`div`,`hint`,`Drag to turn · scroll to zoom · click the sea to drop dye`);e.appendChild(A),setTimeout(()=>{A.style.opacity=0},12e3),e.appendChild(Z(`div`,`credit`,`Data: <a href="https://coastwatch.noaa.gov" target="_blank" rel="noopener">NOAA CoastWatch</a> · NOAA OISST · ETOPO1 · Natural Earth`));let j=``;return{setMode(e){for(let[t,n]of Object.entries(g))n.classList.toggle(`on`,t===e);v(e),k.hidden=!0},setPace(e,t){let n=t?`paused`:`1 s = ${Ce(e)}`;n!==j&&(b(`pace`).textContent=n,j=n)},labelFor:e=>O.get(e),showStory(t){for(let[e,n]of E)n.classList.toggle(`on`,e===t.id);let n=T.get(t.id),a=i.indexOf(t);w.hidden=!1,w.innerHTML=`
        <div class="story-head"><h3>${t.name}</h3><button class="close" aria-label="Close">×</button></div>
        <div class="blurb">${t.blurb}</div>
        <div class="measured">Measured by satellite: fastest water within ${t.km} km is <b>${n.speed.toFixed(2)} m/s</b><span class="extra"> (${(n.speed*3.6).toFixed(1)} km/h), at ${Q(n.lat)} ${xe(n.lon)}</span>.</div>
        <ul>${t.facts.map(e=>`<li>${e}</li>`).join(``)}</ul>
        <div class="nav">
          <button class="iconbtn" data-n="-1">← ${i[(a+i.length-1)%i.length].name}</button>
          <button class="iconbtn" data-n="1">${i[(a+1)%i.length].name} →</button>
        </div>`;let o=w.querySelector(`.blurb`);o.addEventListener(`click`,()=>o.classList.toggle(`open`)),w.querySelector(`.close`).addEventListener(`click`,D),w.querySelectorAll(`[data-n]`).forEach(e=>e.addEventListener(`click`,()=>{p(i[(a+ +e.dataset.n+i.length)%i.length])})),E.get(t.id).scrollIntoView({block:`nearest`}),r&&(S.classList.add(`open`,`storying`),b(`tour`).classList.add(`on`),e.classList.add(`oc-storying`)),w.scrollTop=0},showProbe(e){let t=[];if(e.land)t.push([`Elevation`,`${Math.round(e.elevation).toLocaleString(`en-US`)} m`]);else{if(e.u!==null){let n=Math.hypot(e.u,e.v),r=(Math.atan2(e.u,e.v)*180/Math.PI+360)%360;t.push([`Current`,`${n.toFixed(2)} m/s`]),t.push([`Flowing`,`<span class="arrow" style="transform:rotate(${r.toFixed(0)}deg)">↑</span> ${Se(r)}`])}else t.push([`Current`,`not measured`]);e.sst!==null&&t.push([`Surface`,`${e.sst.toFixed(1)} °C`]),e.anomaly!==null&&t.push([`vs normal`,`${e.anomaly>=0?`+`:`−`}${Math.abs(e.anomaly).toFixed(1)} °C`]),e.ice>.15&&t.push([`Sea ice`,`${Math.round(e.ice*100)}%`]),t.push([`Depth`,`${Math.round(Math.max(0,-e.elevation)).toLocaleString(`en-US`)} m`])}k.innerHTML=`<h4>${Q(e.lat)} ${xe(e.lon)}</h4>
        <div class="kv">${t.map(([e,t])=>`<span>${e}</span><b>${t}</b>`).join(``)}</div>
        ${e.dye?`<div class="dye">Dye released — watch where it goes</div>`:``}`,k.hidden=!1},moveProbe(e,t,n){k.hidden||(k.style.left=`${e}px`,k.style.top=`${t}px`,k.style.opacity=+!!n)},hideProbe(){k.hidden=!0}}}var Oe=new Set;async function ke({host:e,uiRoot:t,labelRoot:n,onProgress:r=()=>{},onFault:i=()=>{}}){let a=document.createElement(`div`),o=document.createElement(`div`),s=matchMedia(`(max-width: 820px)`).matches||/iPhone|iPad|Android/i.test(navigator.userAgent),c=!1,l=[],u=(e,t,n,r)=>{e.addEventListener(t,n,r),l.push(()=>e.removeEventListener(t,n,r))},d=new te({antialias:!0,powerPreference:`high-performance`});if(!d.capabilities.isWebGL2||!d.extensions.has(`EXT_color_buffer_float`))throw Error(`This globe needs WebGL 2 with float render targets, which this browser or device does not offer.`);let f=!1,p=e=>{f||(f=!0,console.error(e),i(e))};d.debug.onShaderError=(e,t,n,r)=>{let i=[e.getProgramInfoLog(t),e.getShaderInfoLog(n),e.getShaderInfoLog(r)].filter(Boolean).join(` `).trim();p(`A shader failed to compile on this device. ${i.slice(0,300)}`)};let m=Math.min(window.devicePixelRatio||1,s?2:1.75);d.setPixelRatio(m),d.setClearColor(198413,1);let h=new w,_=new A(38,1,.005,200);J(24,-42,_.position).multiplyScalar(s?4.1:3.3);let v=new z(_,d.domElement);v.enablePan=!1,v.enableDamping=!0,v.dampingFactor=.07,v.minDistance=1.12,v.maxDistance=7,v.zoomSpeed=.9;let y;try{y=await H(e=>r(e*.85,`Reading today’s satellite passes…`))}catch(e){throw d.dispose(),e}if(c)return d.dispose(),{dispose(){}};r(.92,`Setting the drifters adrift…`),await new Promise(e=>setTimeout(e,30)),e.appendChild(d.domElement),t.appendChild(a),n.appendChild(o);let b=ie(y,{segments:s?512:1024}),x=ae(),ee=oe(s?2500:5e3),S=le(d,y,{size:s?160:256,trail:s?16:20}),C=ve();h.add(ee,b.mesh,x.mesh,S.mesh,C.group);let E={mode:`currents`,paused:!1,pace:ue,density:1,labels:!0,autoDensity:1},D={drain:0,white:0,modeMix:1,conveyor:0},O=De({root:a,labels:o,data:y,phone:s,currents:fe,notes:me,count:S.count,exaggeration:{land:18,sea:26},onMode:k,onPace:e=>{E.pace=e},onDensity:e=>{E.density=e},onPause:()=>(E.paused=!E.paused,E.paused),onLabels:()=>(E.labels=!E.labels,E.labels),onTour:e=>L(e)});function k(e){if(e===E.mode)return;let t=E.mode;E.mode=e;let n=e=>e===`temperature`?re.temperature:e===`anomaly`?re.anomaly:re.currents;b.uniforms.uModeFrom.value=n(t),b.uniforms.uMode.value=n(e),D.modeMix=0,O.setMode(e),e===`conveyor`&&N(18,-30,s?3.9:3.2)}let M=null;function N(e,t,n,r){let i=_.position.clone(),a=i.length(),o=i.clone().normalize(),s=J(e,t),c=o.angleTo(s);M={a:o,b:s,d0:a,d1:n,angle:c,t:0,dur:1.4+c*.9,then:r},v.enabled=!1,v.autoRotate=!1}function P(e){if(!M)return;M.t=Math.min(1,M.t+e/M.dur);let t=M.t,n=t<.5?4*t*t*t:1-(-2*t+2)**3/2,r=Pe(M.a,M.b,n),i=Math.sin(Math.PI*n)*Math.max(0,M.angle-.4)*.55;if(_.position.copy(r).multiplyScalar(M.d0+(M.d1-M.d0)*n+i),_.lookAt(0,0,0),t>=1){let e=M.then;M=null,v.enabled=!0,v.update(),e?.()}}let I=null;function L(e){I=e,O.showStory(e);let[t,n,r]=e.view;N(s?Math.max(-80,e.at[0]-16):t,s?e.at[1]:n,s?r+.6:r,()=>{I===e&&S.releaseDye(J(e.at[0],e.at[1]),.04)})}let R=new g,B=new T(new F,1),V=null,U=null;u(d.domElement,`pointerdown`,e=>{V={x:e.clientX,y:e.clientY,t:performance.now()},W=performance.now(),v.autoRotate=!1}),u(d.domElement,`pointerup`,e=>{if(!V)return;let t=Math.hypot(e.clientX-V.x,e.clientY-V.y),n=performance.now()-V.t<600;if(V=null,t>6||!n||M)return;let r=d.domElement.getBoundingClientRect(),i=new j((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);R.setFromCamera(i,_);let a=R.ray.intersectSphere(B,new F);if(!a){U=null,O.hideProbe();return}let{lat:o,lon:c}=ne(a),l=y.at(o,c);U=a.clone().normalize();let u=!l.land&&l.u!==null;u&&D.drain<.5&&S.releaseDye(U,s?.03:.02),O.showProbe({lat:o,lon:c,...l,dye:u&&D.drain<.5})}),u(d.domElement,`touchmove`,e=>{e.cancelable&&e.preventDefault()},{passive:!1});for(let e of[`gesturestart`,`gesturechange`,`gestureend`])u(d.domElement,e,e=>e.preventDefault());u(d.domElement,`wheel`,()=>{W=performance.now(),v.autoRotate=!1},{passive:!0});let W=performance.now(),G=[...fe.map(e=>({dir:J(e.at[0],e.at[1]),el:O.labelFor(e.id),kind:`current`})),...me.map((e,t)=>({dir:J(e.at[0],e.at[1]),el:O.labelFor(`note-${t}`),kind:`note`}))],K=new F;function q(e,t){let n=_.position.clone().normalize(),r=_.position.length();for(let i of G){let a=i.kind===`note`?D.conveyor>.6:E.labels&&D.drain<.3,o=i.dir.dot(n);if(!(a&&o>.35&&(i.kind===`note`||r>1.45))){i.on&&=(i.el.style.opacity=0,!1);continue}K.copy(i.dir).multiplyScalar(1.004).project(_);let s=(K.x*.5+.5)*e,c=(-K.y*.5+.5)*t;i.el.style.transform=`translate(${s.toFixed(1)}px, ${c.toFixed(1)}px)`;let l=Math.min(1,(o-.35)/.25);i.el.style.opacity=l.toFixed(2),i.on=!0}if(U){let r=U.dot(n);K.copy(U).project(_),O.moveProbe((K.x*.5+.5)*e,(-K.y*.5+.5)*t,r>.1)}}let Y=1,X=1;function se(){Y=Math.max(1,e.clientWidth),X=Math.max(1,e.clientHeight),d.setSize(Y,X,!1),_.aspect=Y/X,_.updateProjectionMatrix();let t=d.getDrawingBufferSize(new j);S.setSize(t.x,t.y),S.uniforms.uWidth.value=1.45*m}let ce=new ResizeObserver(se);ce.observe(e),l.push(()=>ce.disconnect()),se();let pe=performance.now(),he={getDelta(){let e=performance.now(),t=(e-pe)/1e3;return pe=e,t}},ge=0,_e=new F,ye=new F,Z=(e,t,n,r)=>e+(t-e)*(1-Math.exp(-n*r)),be=!0,Q={since:0,sum:0,n:0};function xe(e){if(Q.since+=e,Q.since<3||(Q.sum+=e,Q.n++,Q.sum<2))return;let t=Q.sum/Q.n;Q.sum=0,Q.n=0,t<1/42||(m>1.01?(m=Math.max(1,m-.375),d.setPixelRatio(m),se()):E.autoDensity>.5&&(E.autoDensity-=.2))}function Se(e,t=!0){try{return we(e,t),!0}catch(e){return p(`The ocean stopped: ${e.message||e}`),!1}}function Ce(){be&&Se()&&(Ee=requestAnimationFrame(Ce))}function we(e,t=!0){let n=he.getDelta(),r=typeof e==`number`?e:Math.min(n,1/20);if(typeof e!=`number`&&!document.hidden&&xe(n),ge+=r,P(r),!M){let e=_.position.length();v.rotateSpeed=Math.max(.05,Math.min(1,(e-1)*.42)),performance.now()-W>14e3&&!I&&E.mode!==`conveyor`&&!E.film&&(v.autoRotate=!0,v.autoRotateSpeed=.35),v.update()}let i=_.position.clone().normalize();_e.crossVectors(new F(0,1,0),i).normalize(),ye.crossVectors(i,_e).normalize();let a=i.clone().multiplyScalar(.62).addScaledVector(_e,-.62).addScaledVector(ye,.48).normalize();b.uniforms.uSun.value.copy(a),x.uniforms.uSun.value.copy(a);let o=E.mode===`seafloor`||E.mode===`conveyor`;D.drain=Z(D.drain,+!!o,r,2.2),D.white=Z(D.white,+(E.mode===`temperature`||E.mode===`anomaly`),r,4),D.modeMix=Math.min(1,D.modeMix+r*1.6),D.conveyor=Z(D.conveyor,+(E.mode===`conveyor`),r,2),b.uniforms.uDrain.value=D.drain,b.uniforms.uModeMix.value=D.modeMix,S.uniforms.uWhite.value=D.white,S.uniforms.uOpacity.value=Math.max(0,1-D.drain*1.6)*(.75+.25*(1-D.white)),S.setDensity(E.density*E.autoDensity),S.mesh.visible=D.drain<.6,C.opacity=D.conveyor*D.drain,C.tick(ge);let s=_.position.length(),c=Math.max(.05,Math.min(1,(s-1)/2.2)),l=E.pace*c;S.setView(i,Ne(_)),!E.paused&&S.mesh.visible&&S.step(de(r,l)),O.setPace(l,E.paused),t&&(d.render(h,_),q(Y,X),Te?.(n))}let Te=null;if(/[?&]debug\b/.test(location.search)){let e=document.createElement(`pre`);e.style.cssText=`position:absolute;left:8px;top:8px;z-index:30;margin:0;padding:6px 8px;font:11px/1.35 ui-monospace,monospace;color:#9fe;background:rgba(0,0,0,.7);border-radius:6px;pointer-events:none;white-space:pre-wrap;max-width:92%`,a.appendChild(e);let t=d.getContext(),n=t.getExtension(`WEBGL_debug_renderer_info`),r=n?t.getParameter(n.UNMASKED_RENDERER_WEBGL):t.getParameter(t.RENDERER),i=0,o=0,s=`…`,c=null,l=new Float32Array(4);Te=t=>{if(i=i?i*.9+t*.1:t,o+=t,o>2){o=0;try{d.readRenderTargetPixels(S.target,40,40,1,1,l);let e=[l[0],l[1],l[2]];s=c?Math.hypot(e[0]-c[0],e[1]-c[1],e[2]-c[2])>1e-6?`moving`:`STILL`:`read ok`,c=e}catch(e){s=`read failed: ${e.message}`}}e.textContent=`${(1/i).toFixed(0)} fps · dpr ${m.toFixed(2)} · drawn ${S.drawn}/${S.count}\ndrifters ${s} · frame ${S.frame}\n${r}`}}r(1,`Setting the drifters adrift…`);let Ee=requestAnimationFrame(Ce);return{dispose(){c=!0,be=!1,cancelAnimationFrame(Ee);for(let e of l)e();v.dispose(),h.traverse(e=>{e.geometry?.dispose();let t=e.material;t&&(Array.isArray(t)?t:[t]).forEach(e=>e.dispose())});for(let e of[`flowTex`,`seaTex`,`elevTex`,`landTex`])y[e].dispose();S.dispose(),d.dispose(),d.domElement.remove(),a.remove(),o.remove(),Oe.delete(null)}}}var Ae=new g,je=new T(new F,1),Me=new F;function Ne(e){let t=e.position.clone().normalize(),n=e.position.length(),r=Math.acos(1/n),i=!0,a=0;for(let[n,r]of[[-1,-1],[1,-1],[-1,1],[1,1],[0,1],[0,-1],[1,0],[-1,0]])Ae.setFromCamera({x:n,y:r},e),Ae.ray.intersectSphere(je,Me)?a=Math.max(a,Me.normalize().angleTo(t)):i=!1;return i&&(r=Math.min(r,a)),Math.cos(Math.min(Math.PI,r*1.08+.02))}function Pe(e,t,n){let r=Math.max(-1,Math.min(1,e.dot(t))),i=Math.acos(r);if(i<1e-4)return e.clone();let a=Math.sin(i);return e.clone().multiplyScalar(Math.sin((1-n)*i)/a).addScaledVector(t,Math.sin(n*i)/a).normalize()}var $=n(),Fe=[[0,0,168,4,`ocean/40`,0,{axis:`x`}],[8,10,150,6,`ocean/50`,.1,{axis:`x`,r:`round`}],[20,22,128,6,`ocean/60`,.22,{axis:`x`,r:`round`}],[34,34,100,6,`ocean/70`,.34,{axis:`x`,r:`round`}],[50,46,68,6,`ocean`,.46,{axis:`x`,r:`round`}],[72,62,24,24,`clay-deep`,.62,{r:`round`}]];function Ie(){let e=(0,B.useRef)(null),t=(0,B.useRef)(null),n=(0,B.useRef)(null),c=(0,B.useRef)(null),[l,u]=(0,B.useState)({progress:0,label:`Reading today’s satellite passes…`}),[d,f]=(0,B.useState)(!1),[p,m]=(0,B.useState)(!1),[h,g]=(0,B.useState)(null);return s(e),(0,B.useEffect)(()=>{let e=null,r=!1;return ke({host:t.current,uiRoot:n.current,labelRoot:c.current,onProgress:(e,t)=>!r&&u({progress:e,label:t}),onFault:e=>!r&&g(e)}).then(t=>{r?t.dispose():(e=t,f(!0))}).catch(e=>{r||g(e.message||String(e))}),()=>{r=!0,e?.dispose()}},[]),(0,$.jsxs)(`section`,{ref:e,"data-stage":!0,className:`oc h-[calc(100svh-4rem)] min-h-[560px] w-full`,children:[(0,$.jsx)(`div`,{ref:t,className:`oc-canvas`}),(0,$.jsx)(`div`,{ref:c,className:`oc-labels`}),(0,$.jsx)(`div`,{ref:n,className:`oc-ui`}),(0,$.jsxs)(`nav`,{className:`absolute left-4 top-3 z-[15] flex items-center text-[13px] sm:left-5 sm:top-4`,children:[(0,$.jsxs)(i,{to:`/apps`,className:`inline-flex items-center gap-1.5 font-medium text-[#8ea3b6] transition-colors hover:text-[#e8f1f8]`,children:[(0,$.jsx)(`span`,{"aria-hidden":!0,children:`←`}),` Apps`]}),(0,$.jsx)(`span`,{"aria-hidden":!0,className:`mx-2 text-[#5d7084]`,children:`/`}),(0,$.jsx)(a,{toy:r(`ocean-currents`),tone:`night`,label:`Worlds`})]}),h?(0,$.jsx)(`div`,{className:`absolute inset-0 z-20 grid place-items-center bg-[#03070d]/85 p-6 text-center`,children:(0,$.jsx)(`p`,{className:`max-w-[52ch] text-sm leading-relaxed text-[#ff9b85]`,children:h})}):!p&&(0,$.jsx)(o,{name:`Ocean Currents`,kind:Fe,tone:`night`,label:l.label,progress:l.progress,fading:d,onGone:()=>m(!0),className:`z-20`})]})}export{Ie as default};