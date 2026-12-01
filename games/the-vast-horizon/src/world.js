// World: painted sky dome, far mountain strips, satin water mounds (the ramps + far swells), mirror water.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

export const PAL = {
  haze: new THREE.Color(0xc49a8c),       // horizon haze (fog colour)
  waterNear: new THREE.Color(0x372b33),  // water seen from above, close to the camera
  waterFar: new THREE.Color(0x8a5c57),
  moundBase: new THREE.Color(0x6a4a4c),
  moundLit: new THREE.Color(0xb27c71),
  moundShade: new THREE.Color(0x5a4652),
  crest: new THREE.Color(0xffd3b0),
  wake: new THREE.Color(0xffd6bd),
};

// ---------------------------------------------------------------- height field
// Every relief is an (elliptic) raised-cosine mound. H = sum of mounds. Pure functions, used by physics and meshes.
export class Mound {
  constructor({ x, z, A, Ru, Rv = Ru, rot = 0, ramp = true, lip = 0 }) {
    Object.assign(this, { x, z, A, Ru, Rv, rot, ramp, lip }); this.k = ramp ? 1.45 : 1.0;
    this.c = Math.cos(rot); this.s = Math.sin(rot);
    this.R = Math.max(Ru, Rv);
    this.done = false; this.glow = ramp ? 1 : 0; this.mesh = null;
  }
  // returns height and gradient (dh/dx, dh/dz)
  sample(x, z, out) {
    const dx = x - this.x, dz = z - this.z;
    if (dx * dx + dz * dz > this.R * this.R) return 0;
    const u = (dx * this.c - dz * this.s) / this.Ru, v = (dx * this.s + dz * this.c) / this.Rv;
    const r = Math.sqrt(u * u + v * v);
    if (r >= 1) return 0;
    // profile: raised cosine, optionally sharpened near the top so the crest launches
    const p = Math.PI * r;
    const c = 0.5 * (1 + Math.cos(p)), k = this.k;
    const ck = Math.pow(c, k);
    let h = this.A * ck;
    let dhdr = -this.A * k * (c > 1e-6 ? ck / c : 0) * 0.5 * Math.PI * Math.sin(p);
    if (out && r > 1e-5) {
      const dudx = this.c / this.Ru, dudz = -this.s / this.Ru, dvdx = this.s / this.Rv, dvdz = this.c / this.Rv;
      const drdx = (u * dudx + v * dvdx) / r, drdz = (u * dudz + v * dvdz) / r;
      out.x += dhdr * drdx; out.z += dhdr * drdz;
    }
    return h;
  }
}

export class Field {
  constructor() { this.mounds = []; this._g = { x: 0, z: 0 }; }
  height(x, z, grad) {
    let h = 0;
    if (grad) { grad.x = 0; grad.z = 0; }
    for (const m of this.mounds) h += m.sample(x, z, grad);
    return h;
  }
}

// ---------------------------------------------------------------- shared shader bits
const hazeGLSL = /* glsl */`
  uniform vec3 uHaze; uniform float uHazeNear, uHazeFar;
  vec3 haze(vec3 c, float d){ float f = smoothstep(uHazeNear, uHazeFar, d); return mix(c, uHaze, f*0.85); }
`;
// shared: the word's world sets how thick the air is (mist) for the lake, the hills and the land at once
export const HAZE = { near: { value: 260 }, far: { value: 2600 } };
export const hazeUniforms = () => ({ uHaze: { value: PAL.haze }, uHazeNear: HAZE.near, uHazeFar: HAZE.far });

// ---------------------------------------------------------------- sky
export function makeSky(tex, night) {
  if (night) { night.colorSpace = THREE.SRGBColorSpace; night.wrapS = THREE.MirroredRepeatWrapping; }
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.MirroredRepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
  const mat = new THREE.ShaderMaterial({
    uniforms: { tSky: { value: tex }, tSkyB: { value: tex }, uMix: { value: 0 }, uSlate: { value: new THREE.Color(0.21, 0.23, 0.27) }, uSunAz: { value: 0 }, uHorizon: { value: new THREE.Color(0xd3a594) },
      uGlow: { value: new THREE.Color(0xfff0dc) }, uTint: { value: new THREE.Vector3(1, 1, 1) }, tNight: { value: night }, uNight: { value: 0 }, uStars: { value: 0 } },
    vertexShader: /* glsl */`varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */`
      uniform sampler2D tSky, tSkyB, tNight; uniform float uSunAz, uNight, uMix, uStars; uniform vec3 uHorizon, uGlow, uTint, uSlate; varying vec3 vDir;
      float hash3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float vnoise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z); }
      void main(){
        vec3 d = normalize(vDir);
        float el = asin(clamp(d.y,-1.,1.));
        float az = atan(d.x, -d.z) - uSunAz;            // 0 = toward the sun (glow centre of the painting)
        az = atan(sin(az), cos(az));
        float u = 0.42 + abs(az) / 3.14159 * 0.5;      // mirrored around the glow: no seam behind
        float v = clamp(pow(max(el, 0.) / 0.62, 0.8), 0., 1.);   // horizon = bottom of the painting, ~35 deg = top
        vec2 suv = vec2(u, 0.02 + v * 0.96);
        vec3 c = texture2D(tSky, suv).rgb;
        float rimF = 0.0;
        if (uMix > 0.0) {
          // the new sky opens from the sun outward through a painted, ragged front (like wet watercolour spreading)
          vec3 sdir = normalize(vec3(sin(uSunAz) * 0.94, 0.12, -cos(uSunAz) * 0.94));
          float ang = acos(clamp(dot(d, sdir), -1., 1.)) / 3.14159;
          float f = ang * 0.85 + (vnoise(d * 3.5) * 0.6 + vnoise(d * 9.0) * 0.3 + vnoise(d * 23.0) * 0.1) * 0.38;
          float front = uMix * 1.55 - 0.18;
          float m = 1.0 - smoothstep(front - 0.07, front, f);
          c = mix(c, texture2D(tSkyB, suv).rgb, m);
          rimF = exp(-pow((f - front + 0.035) / 0.03, 2.0)) * smoothstep(0.0, 0.08, uMix) * smoothstep(1.0, 0.85, uMix);
        }
        c = min(c, vec3(0.93)) * 0.92;
        // away from the glow and high up the sky turns to a cool slate, as in the video's side views
        float away = smoothstep(0.1, 0.7, abs(az)) * 0.5 + smoothstep(0.12, 0.55, el) * 0.6;
        c = mix(c, uSlate, clamp(away, 0., 0.72));
        float hb = smoothstep(0.0, 0.06, el);
        c = mix(uHorizon, c, 0.25 + 0.75 * hb);
        c += vec3(1.0, 0.85, 0.72) * exp(-abs(el) * 220.) * 0.22;   // thin bright line at the horizon         // soft horizon band, the painting's base is too blue
        float sd = max(dot(d, normalize(vec3(-0.25, 0.36, -0.9))), 0.);
        c += vec3(1.0, 0.93, 0.82) * (pow(sd, 40.) * 0.10 + pow(sd, 6.) * 0.06);
        if (el < 0.0) c = uHorizon;
        c *= uTint;
        if (uNight > 0.001) {
          // night chapter: the fal night painting (moon, stars, last rose afterglow at the horizon)
          vec3 n = texture2D(tNight, vec2(u, 0.02 + clamp(pow(max(el, 0.) / 0.75, 0.75), 0., 1.) * 0.96)).rgb * 0.85;
          n = mix(vec3(0.20, 0.16, 0.24), n, smoothstep(0.0, 0.05, el));
          n = mix(n, vec3(0.09, 0.10, 0.19), smoothstep(0.45, 0.85, el));   // smooth zenith, no stretched painting edge
          // round procedural stars in direction space (the painted ones stretch when looking up)
          vec3 sp = d * 180.0; vec3 cell = floor(sp); vec3 f = fract(sp) - 0.5;
          float h = fract(sin(dot(cell, vec3(127.1, 311.7, 74.7))) * 43758.5453);
          float star = step(0.985, h) * smoothstep(0.22, 0.0, length(f)) * smoothstep(0.08, 0.3, el);
          n += vec3(0.95, 0.92, 1.0) * star * (0.5 + 0.5 * sin(uNight * 0. + h * 40.0));
          n += vec3(0.9, 0.55, 0.5) * exp(-abs(el) * 160.) * 0.18;
          c = mix(c, n, uNight);
        }
        if (uStars > 0.01) {
          // night in a word's world: small round stars come out where the sky is dark
          vec3 sp = d * 150.0; vec3 cell = floor(sp); vec3 f = fract(sp) - 0.5;
          float h = fract(sin(dot(cell, vec3(127.1, 311.7, 74.7))) * 43758.5453);
          float star = step(0.982, h) * smoothstep(0.2, 0.0, length(f)) * smoothstep(0.06, 0.3, el);
          c += vec3(0.95, 0.93, 1.0) * star * (0.35 + 0.65 * fract(h * 57.0)) * uStars * (1.0 - smoothstep(0.25, 0.6, dot(c, vec3(0.333))));
        }
        c += vec3(1.0, 0.86, 0.72) * rimF * 0.22 * (1.0 - uNight);   // a thin warm bloom rides the front
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide, depthWrite: false, fog: false,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(1800, 48, 24), mat);
  m.renderOrder = -10; m.frustumCulled = false;
  return m;
}

// ---------------------------------------------------------------- mountains (cut-out painted strip, several on a ring)
export function makeMountains(tex) {
  tex.colorSpace = THREE.SRGBColorSpace;
  const g = new THREE.Group();
  const mat = new THREE.ShaderMaterial({
    uniforms: { tMap: { value: tex }, tMapB: { value: tex }, uMixL: { value: 0 }, uTint: { value: new THREE.Color(0x6e6470) }, uHazeC: { value: new THREE.Color(0xc29f98) }, uFade: { value: 0.35 }, uDim: { value: 1 } },
    vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: /* glsl */`uniform sampler2D tMap, tMapB; uniform vec3 uTint, uHazeC; uniform float uFade, uMixL, uDim; varying vec2 vUv;
      void main(){ vec4 t = mix(texture2D(tMap, vUv), texture2D(tMapB, vUv), uMixL); t.a *= smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x) * smoothstep(0.0, 0.25, vUv.y); if (t.a < 0.02) discard;
        vec3 c = mix(uTint, t.rgb * uDim, 0.72); c = mix(c, uHazeC, uFade * (1. - vUv.y) * 0.7 + 0.18);
        gl_FragColor = vec4(c, t.a);\n#include <colorspace_fragment>\n}`,
    transparent: true, depthWrite: false, fog: false,
  });
  const R = 1500;
  const spans = [[-0.55, 0.9, 1.0], [0.55, 1.2, 0.75], [1.6, 1.0, 0.9], [2.6, 1.1, 0.7], [3.7, 0.9, 1.1], [4.9, 1.2, 0.8]];
  for (const [az, w, hs] of spans) {
    const W = R * w * 1.25, Hh = W * (656 / 4096) * hs * 0.42;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(W, Hh), mat);
    p.position.set(Math.sin(az) * R, Hh / 2 - 9, -Math.cos(az) * R);
    p.lookAt(0, Hh / 2 - 9, 0);
    p.renderOrder = -9;
    g.add(p);
  }
  return g;
}

// ---------------------------------------------------------------- mound mesh
const moundMat = (() => {
  const u = { ...hazeUniforms(), uSun: { value: new THREE.Vector3(-0.45, 0.32, -0.83).normalize() },   // low back light: dark flanks, bright crests
    uBase: { value: PAL.moundBase }, uLit: { value: PAL.moundLit }, uShade: { value: PAL.moundShade }, uCrest: { value: PAL.crest },
    tPaper: { value: null }, tSatin: { value: null }, uTime: { value: 0 } };
  return u;
})();
export const moundUniforms = moundMat;

export function makeMoundMesh(m, paper, satin) {
  // polar grid, denser near the centre; normals analytic
  const NR = 48, NA = 72;
  const pos = [], nor = [], hgt = [], idx = [];
  const g = { x: 0, z: 0 };
  for (let i = 0; i <= NR; i++) {
    const r = Math.pow(i / NR, 0.9);
    for (let j = 0; j <= NA; j++) {
      const a = j / NA * Math.PI * 2;
      const lu = Math.cos(a) * r * m.Ru, lv = Math.sin(a) * r * m.Rv;
      // back to world offset (inverse of the rotation used in sample)
      const dx = lu * m.c + lv * m.s, dz = -lu * m.s + lv * m.c;
      g.x = 0; g.z = 0;
      const h = m.sample(m.x + dx, m.z + dz, g);
      pos.push(dx, h, dz);
      const n = new THREE.Vector3(-g.x, 1, -g.z).normalize();
      nor.push(n.x, n.y, n.z);
      hgt.push(h / m.A);
    }
  }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) {
    const a = i * (NA + 1) + j, b = a + NA + 1;
    idx.push(a, b, a + 1, a + 1, b, b + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('aH', new THREE.Float32BufferAttribute(hgt, 1));
  geo.setIndex(idx);
  moundMat.tPaper.value = paper; if (satin) moundMat.tSatin.value = satin;
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...moundMat, uGlow: { value: m.glow }, uRamp: { value: m.ramp ? 1 : 0 }, uFadeIn: { value: 0 } },
    vertexShader: /* glsl */`
      attribute float aH; varying float vH; varying vec3 vN, vW; varying float vD;
      void main(){ vH = aH; vN = normal; vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz;
        vec4 mv = viewMatrix * w; vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`
      ${hazeGLSL}
      uniform vec3 uSun, uBase, uLit, uShade, uCrest; uniform float uGlow, uRamp, uTime, uFadeIn; uniform sampler2D tPaper, tSatin;
      varying float vH; varying vec3 vN, vW; varying float vD;
      void main(){
        vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vW);
        float l = dot(n, uSun) * 0.5 + 0.5;                 // wrapped light
        l = smoothstep(0.38, 1.0, l);
        vec3 c = mix(uShade, uLit, l);
        c *= 0.78 + 0.22 * smoothstep(0.0, 0.9, vH);   // flanks darken toward the water
        // satin sheen toward the viewer
        float sheen = pow(1. - max(dot(n, v), 0.), 3.0);
        c += vec3(0.06, 0.035, 0.03) * sheen;
        // crest light: thin bright line along the silhouette near the top
        float rim = pow(1. - abs(dot(n, v)), 4.0) * smoothstep(0.4, 0.97, vH) * 2.0;
        rim += pow(max(dot(n, uSun), 0.), 14.) * smoothstep(0.6, 1.0, vH) * 0.6;
        float top = smoothstep(0.82, 1.0, vH);
        c = mix(c, uCrest, clamp(rim * (0.55 + 0.9 * uGlow) + top * 0.25 * uGlow, 0., 1.));
        c += uCrest * pow(clamp(rim, 0., 1.), 2.0) * (0.25 + 0.6 * uGlow);   // HDR ribbon: blooms
        // the foot melts into the mirror water
        c = mix(mix(uBase, uShade, 0.6), c, 0.55 + 0.45 * smoothstep(0.0, 0.35, vH));
        float alpha = smoothstep(0.0, 0.32, vH);
        float paper = texture2D(tPaper, vW.xz * 0.02).r;
        vec3 st = texture2D(tSatin, vW.xz * 0.008 + vec2(vW.y * 0.01)).rgb;
        c *= (0.92 + 0.16 * paper) * (0.8 + 0.4 * st / max(dot(st, vec3(.333)), 0.2) * 0.5);
        if (cameraPosition.y < 0.0) c *= vec3(0.78, 0.70, 0.72);   // seen in the mirror: the shaded underside
        c = haze(c, vD);
        c = mix(uHaze, c, uFadeIn);   // new relief rises out of the haze, never pops
        gl_FragColor = vec4(c, alpha * uFadeIn);
        #include <colorspace_fragment>
      }`,
    transparent: true,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(m.x, -0.08, m.z);
  mesh.frustumCulled = true;
  geo.computeBoundingSphere();
  return mesh;
}

// ---------------------------------------------------------------- mirror water
export function makeWater(renderer, paper, wtex) {
  const size = 6000;
  const geo = new THREE.PlaneGeometry(size, size);
  const shader = {
    uniforms: {
      color: { value: new THREE.Color(0xffffff) }, tDiffuse: { value: null }, textureMatrix: { value: null },
      ...hazeUniforms(), uNear: { value: PAL.waterNear }, uFar: { value: PAL.waterFar },
      uSun: { value: new THREE.Vector3(0, 0.3, -1).normalize() }, uTime: { value: 0 }, tPaper: { value: paper },
      tWater: { value: wtex }, uRip: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, -100, 0)) },
      uPath: { value: 0.5 }, uRingGlow: { value: 0.18 }, uRight: { value: new THREE.Vector2(1, 0) }, uMirror: { value: 1 },
    },
    vertexShader: /* glsl */`
      uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW; varying float vD;
      void main(){ vUv = textureMatrix * vec4(position,1.); vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz;
        vec4 mv = viewMatrix * w; vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`
      ${hazeGLSL}
      uniform vec3 color, uNear, uFar, uSun; uniform sampler2D tDiffuse, tPaper, tWater; uniform float uTime, uPath, uRingGlow, uMirror; uniform vec2 uRight;
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      uniform vec4 uRip[8];
      varying vec4 vUv; varying vec3 vW; varying float vD;
      float n2(vec2 p){ return texture2D(tPaper, p).r; }
      void main(){
        vec3 v = normalize(cameraPosition - vW);
        // very calm surface: a whisper of slow swell + landing ripples
        vec2 q = vW.xz;
        vec2 dist = vec2(n2(q*0.004 + uTime*0.003) - 0.5, n2(q*0.004 - uTime*0.0027 + 0.37) - 0.5) * 0.010;
        float ring = 0.;
        for (int i = 0; i < 8; i++){
          vec4 r = uRip[i]; float age = uTime - r.z; if (age < 0. || age > 3.5) continue;
          float d = length(q - r.xy); float rad = age * 3.2 * r.w + 0.4;
          float w = exp(-pow((d - rad) * 2.2, 2.)) * (1. - age / 3.5);
          ring += w; dist += normalize(q - r.xy + 1e-4) * w * 0.012;
        }
        vec4 uvp = vUv; uvp.xy += dist * uvp.w;
        vec3 refl = texture2DProj(tDiffuse, uvp).rgb;
        // cel-shaded reflection: the mirror is painted in a few flat washes (hue kept, value banded, soft band edges)
        float lr = dot(refl, vec3(0.299, 0.587, 0.114)), bands = 5.0;
        float lb = (floor(lr * bands) + smoothstep(0.38, 0.62, fract(lr * bands))) / bands;
        refl = mix(refl, refl / max(lr, 0.02) * lb, 0.28);
        float cosT = clamp(v.y, 0., 1.);
        float fres = 0.35 + 0.55 * pow(1. - cosT, 3.0);
        fres = mix(fres, smoothstep(0.45, 0.62, fres) * 0.55 + 0.38, 0.25);  // a hint of flat tones, the mirror stays clear
        vec3 body = mix(uNear, uFar, smoothstep(30., 900., vD));
        refl *= mix(vec3(0.48, 0.38, 0.43), vec3(0.95, 0.84, 0.82), smoothstep(40., 700., vD));
        vec3 c = mix(body, refl, clamp(fres * uMirror, 0., 0.97));   // uMirror: milky lake (low) .. perfect mirror (high), set by the word
        // the bright reflection path toward the low sun
        // the glitter path toward the low sun: a vertical streak around the sun's azimuth, stronger far away
        vec2 hv = normalize(vW.xz - cameraPosition.xz), hs = normalize(uSun.xz);
        float dAz = acos(clamp(dot(hv, hs), -1., 1.)) + (dist.x + dist.y) * 2.0;
        float streak = exp(-dAz * dAz / 0.0035) * smoothstep(20., 400., vD);
        c += vec3(1.0, 0.82, 0.70) * streak * uPath * 0.5;
        c += vec3(1.0, 0.86, 0.74) * ring * uRingGlow;
        float paper = n2(vW.xz * 0.015);
        c *= 0.96 + 0.08 * paper;
        c = haze(c, vD * 0.75);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  };
  const w = new Reflector(geo, { textureWidth: 1024, textureHeight: 1024, clipBias: 0.002, shader, multisample: 0 });
  w.rotation.x = -Math.PI / 2;
  w.position.y = 0;
  return w;
}
