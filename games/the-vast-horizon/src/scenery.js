// Scenery and "moments" (Journey / ABZÛ pacing): layered painted clouds, a closer mesa range, far landmarks that
// appear one after the other (arch, lone tree, sleeping stone face, columns, islets), a sky manta now and then,
// and the playful things on the water: lotus lines that play a melody, column gardens to weave, stone arches to
// glide under. Every picture and model here was generated on fal (see README).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { cutout } from './liveworld.js';

const tl = new THREE.TextureLoader();
const EMPTY = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); EMPTY.needsUpdate = true;
// which kind of picture a texture is: premultiplied cut-out (see cutworker.js), living video loop
const pm = tx => (tx?.userData?.pm ? 1 : 0), isVid = tx => (tx?.isVideoTexture ? 1 : 0);
// how far above the bottom of its picture the subject's foot is, for a card h metres tall (a cut-out keeps a margin
// around its subject): everything that stands on the lake is lowered by that much, so that it touches the water
const footGap = (tx, h) => (tx?.userData?.pad?.[3] || 0) * h;
function setMap(u, tx) { u.map.value = tx; u.uPM.value = pm(tx); u.uVid.value = isVid(tx); }
// morph a card into another picture in place (ink-like dissolve), easing its proportions to the new picture
function morphCard(mesh, tx, dur = 7, delay = 0) {
  // a living loop fills a whole video frame: the new picture grows exactly where the subject is in that frame
  const v = mesh.userData.vcrop, c2 = mesh.material.uniforms.uCrop2.value;
  if (v) c2.set(v[0], 1 - v[1] - v[3], v[2], v[3]); else c2.set(0, 0, 1, 1);
  const prev = mesh.userData.morph; if (prev?.done) mesh.userData.gap = prev.gap0 + prev.done;   // (it was already on its way to another picture)
  const g0 = mesh.userData.gap || 0;
  // (a standing card set down by its subject's foot: the new picture's foot is not at the same height in its frame)
  mesh.userData.morph = { tx, t: -delay, dur, sx0: mesh.scale.x, a0: mesh.userData.aspect || 1, gap0: g0, gap1: mesh.userData.standH ? footGap(tx, mesh.userData.standH) : g0, done: 0 };
  mesh.userData.pendingVideo = null;   // (a loop that was waiting belonged to the picture before)
}
const MORPH_K = +(new URLSearchParams(location.search).get('morph') || 1);   // (?morph=3: pictures come three times faster, for a film's short shots)
function stepMorph(mesh, dt) {
  const M = mesh.userData.morph; if (!M) return;
  M.t += dt * MORPH_K; if (M.t < 0) return;
  const u = mesh.material.uniforms; u.map2.value = M.tx; u.uPM2.value = pm(M.tx);
  const k = Math.min(1, M.t / M.dur), e = THREE.MathUtils.smootherstep(k, 0, 1);
  u.uMorph.value = e;
  const a1 = M.tx.image.width / M.tx.image.height;
  mesh.scale.x = THREE.MathUtils.lerp(M.sx0, mesh.scale.y * a1 / M.a0, e);   // the picture keeps its true proportions
  if (M.gap1 !== M.gap0) { const want = (M.gap1 - M.gap0) * e, d = want - M.done; if (d) { mesh.geometry.translate(0, -d, 0); M.done = want; } }   // ... and stays on the water
  if (k >= 1) {
    const v = mesh.userData.vcrop;
    if (v) {   // the loop has become a still: the plane goes back to the subject's own rectangle (same place, same size)
      const g = mesh.geometry; g.computeBoundingBox(); const bb = g.boundingBox, W = bb.max.x - bb.min.x, H = bb.max.y - bb.min.y;
      const ng = new THREE.PlaneGeometry(W * v[2], H * v[3]); ng.translate(bb.min.x + (v[0] + v[2] / 2) * W, bb.max.y - (v[1] + v[3] / 2) * H, 0);
      g.dispose(); mesh.geometry = ng; mesh.userData.vcrop = null; u.uKey.value = 0; u.uEdge.value = mesh.userData.edge0 ?? u.uEdge.value; u.uCrop2.value.set(0, 0, 1, 1);
    }
    setMap(u, M.tx); u.uMorph.value = 0; mesh.userData.morph = null; mesh.userData.gap = M.gap1;
    // (its living loop was already there: it takes the picture's place now that the picture has fully come)
    if (mesh.userData.pendingVideo) { const [vt, crop] = mesh.userData.pendingVideo; mesh.userData.pendingVideo = null; videoizeCard(mesh, vt, crop); }
  }
}
// a card comes alive: the loop's frame is larger than the still (which was a crop of it), the plane grows around it in place
function videoizeCard(m, vtex, crop) {
  const [cx, cy, cw, ch] = crop || [0, 0, 1, 1];
  const g = m.geometry; g.computeBoundingBox(); const bb = g.boundingBox;
  const w = (bb.max.x - bb.min.x) * m.scale.x / m.scale.y, h = bb.max.y - bb.min.y, ox = (bb.max.x + bb.min.x) / 2, oy = (bb.max.y + bb.min.y) / 2;
  const W = w / cw, H = h / ch;   // the still was the crop of the same frame: the full frame is that much larger
  const ng = new THREE.PlaneGeometry(W, H);
  ng.translate(ox - (-W / 2 + (cx + cw / 2) * W), oy - (H / 2 - (cy + ch / 2) * H), 0);
  g.dispose(); m.geometry = ng; m.scale.x = m.scale.y;
  m.userData.morph = null; const u = m.material.uniforms; u.uMorph.value = 0; m.userData.vcrop = [cx, cy, cw, ch]; m.userData.edge0 = u.uEdge.value; setMap(u, vtex); u.uKey.value = 1; u.uEdge.value = 1;
}
// what stands in the lake rises out of it (and sinks back when it leaves): the waterline is real, the mirror follows
function stepRise(m, dt) {
  const R = m.userData.rise; if (!R) return;
  R.t += dt; const k = Math.min(1, Math.max(0, R.t) / R.T);
  m.position.y = R.y0 * (1 - THREE.MathUtils.smootherstep(k, 0, 1));
  if (k >= 1) m.userData.rise = null;
}
const tex = u => new Promise(r => tl.load(u, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; r(t); }, undefined, () => r(null)));

const vtex = u => new Promise(r => { const v = document.createElement('video'); v.crossOrigin = 'anonymous'; v.loop = true; v.muted = true; v.playsInline = true; v.preload = 'auto';
  v.oncanplay = () => { v.oncanplay = null; v.play().catch(() => {}); const t = new THREE.VideoTexture(v); t.colorSpace = THREE.SRGBColorSpace; r(t); }; v.onerror = () => r(null); v.src = u; v.load(); });

// a painted card: alpha map, tinted toward the haze with distance (aerial perspective), optional flap (manta)
// shared by every painted card, set by the word's world: the thickness of the air (mist), the colour of the light, the wind
export const FOG = { value: 1 }, LIGHTC = { value: new THREE.Color(1, 1, 1) }, WIND = { value: 1 }, EMIT = { value: 0 };
function cardMat(map, o = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, uPM: { value: pm(map) }, uVid: { value: isVid(map) }, uHaze: { value: o.haze }, uTint: { value: new THREE.Color(1, 1, 1) }, uFar: { value: o.far ?? 1400 },
      uHazeAmt: { value: o.hazeAmt ?? 0.75 }, uT: { value: 0 }, uFlap: { value: o.flap ?? 0 }, uWave: { value: o.wave ?? 0 }, uOpacity: { value: 1 }, uBright: { value: o.bright ?? 1 }, uEdge: { value: o.edge ?? 1 }, uKey: { value: o.key ?? 0 },
      map2: { value: EMPTY }, uPM2: { value: 0 }, uCrop2: { value: new THREE.Vector4(0, 0, 1, 1) }, uMorph: { value: 0 }, uRetire: { value: 1 }, uUnder: { value: o.under ?? 0 }, uUnderC: { value: o.underC || new THREE.Color(0x352c44) },
      uNearFade: { value: o.nearFade ?? 0 }, uFog: FOG, uLightC: LIGHTC, uWind: WIND, uEmit: EMIT, uEmitK: { value: o.emit ?? 1 }, uBase: { value: o.base ?? 0 }, uVeil: { value: 0 }, uSway: { value: o.sway ?? 0 }, uPh: { value: Math.random() * 6.28 } },
    vertexShader: /* glsl */`uniform float uT, uFlap, uWave; varying vec2 vUv; varying float vD, vWy;
      void main(){ vUv = uv; vec3 p = position;
        p.y += uWave * sin(uT * 1.5 - uv.x * 5.0) * 0.06 * 40.0 * (0.35 + 0.65 * abs(uv.x - 0.45) * 2.0);
        p.z += uFlap * sin(uT * 1.3) * pow(abs(uv.x - 0.5) * 2.0, 2.0) * 0.18 * (p.x * 0. + 1.) * 40.;
        p.y += uFlap * sin(uT * 1.3 + 0.6) * pow(abs(uv.x - 0.5) * 2.0, 2.0) * 0.08 * 40.;
        vWy = (modelMatrix * vec4(p, 1.)).y;
        vec4 mv = modelViewMatrix * vec4(p, 1.); vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`uniform sampler2D map, map2; uniform vec3 uHaze, uTint, uUnderC, uLightC; uniform vec4 uCrop2; varying vec2 vUv; varying float vD, vWy;
      uniform float uFar, uHazeAmt, uOpacity, uBright, uEdge, uKey, uMorph, uNearFade, uRetire, uUnder, uT, uFog, uPM, uPM2, uVid, uBase, uVeil, uSway, uWind, uPh, uEmit, uEmitK;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      vec3 lin(vec3 c){ return mix(pow(c * 0.9478672986 + 0.0521327014, vec3(2.4)), c * 0.0773993808, vec3(lessThanEqual(c, vec3(0.04045)))); }
      vec4 pic(sampler2D s, vec2 uv, float pmul){ vec4 t = texture2D(s, uv); if (pmul > 0.5) { t.rgb /= max(t.a, 0.003); t.a *= smoothstep(0.012, 0.06, t.a); } return t; }
      void main(){
        if (uBase > 0.0 && vWy < 0.0) discard;   // what stands in the lake meets it at a clean waterline
        // seen through the water: the picture wavers slowly, as under a living surface
        vec2 uv = vUv + uUnder * vec2(sin(vUv.y * 26.0 + uT * 1.4), cos(vUv.x * 22.0 + uT * 1.1)) * 0.006;
        uv.x += uSway * sin(uT * 0.7 + vUv.y * 2.4 + uPh) * 0.003 * uWind * vUv.y * vUv.y;   // the paintings breathe with the wind
        vec4 t = pic(map, uv, uPM);
        if (uKey > 0.5) {
          // a living loop on white paper: key the paper out, take its white back out of the edges
          vec3 bg = (texture2D(map, vec2(0.02, 0.04)).rgb + texture2D(map, vec2(0.98, 0.04)).rgb + texture2D(map, vec2(0.02, 0.96)).rgb + texture2D(map, vec2(0.98, 0.96)).rgb) * 0.25;
          float a = smoothstep(0.05, 0.16, distance(t.rgb, bg));
          t = vec4(clamp((t.rgb - bg * (1.0 - a)) / max(a, 0.08), 0.0, 1.0), a);
        }
        if (uVid > 0.5) t.rgb = lin(t.rgb);   // video frames are not decoded by the GPU
        float rim = 0.0;
        if (uMorph > 0.0) {
          // transform in place: the new picture spreads through the old one like wet ink, from the base upward
          float nz = vn(vUv * 5.0) * 0.6 + vn(vUv * 13.0) * 0.3 + (1.0 - vUv.y) * 0.35;
          float th = uMorph * 1.5 - 0.2, m = smoothstep(th - 0.1, th, nz);
          vec2 uv2 = (uv - uCrop2.xy) / uCrop2.zw;
          vec4 b = pic(map2, uv2, uPM2); b.a *= step(0.0, uv2.x) * step(uv2.x, 1.0) * step(0.0, uv2.y) * step(uv2.y, 1.0);
          rim = smoothstep(0.1, 0.0, abs(nz - th + 0.05)) * step(0.001, uMorph) * step(uMorph, 0.999) * max(t.a, b.a);
          vec4 mx = mix(vec4(b.rgb * b.a, b.a), vec4(t.rgb * t.a, t.a), m);
          t = vec4(mx.rgb / max(mx.a, 0.003), mx.a);
        }
        t.a *= mix(1.0, smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x) * smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.9, vUv.y), uEdge);
        if (t.a < 0.02) discard;
        vec3 c = t.rgb * uTint * uLightC * uBright + vec3(1.0, 0.9, 0.78) * rim * 0.35;
        // when night falls, what is bright in a picture is a light: lanterns, jellyfish, windows keep glowing (and bloom)
        c = mix(c, t.rgb * 1.3, uEmit * uEmitK * smoothstep(0.5, 0.88, dot(t.rgb, vec3(0.299, 0.587, 0.114))));
        c = mix(c, uHaze, max(uVeil, clamp(vD / uFar * uFog, 0., 1.) * min(1.0, uHazeAmt * (0.55 + 0.45 * uFog))));
        float a = max(t.a, rim * 0.5) * uOpacity;
        // leaving: the picture dissolves like pigment in water, from the top down (never a ghost)
        if (uRetire < 1.0) a *= smoothstep(0.0, 0.12, uRetire * 1.45 - (vn(vUv * 5.0 + 3.7) * 0.6 + vn(vUv * 13.0 + 1.3) * 0.3 + vUv.y * 0.35));
        if (uNearFade > 0.0) a *= smoothstep(uNearFade, uNearFade * 1.6, vD);   // never a flat card in the camera's face
        if (uBase > 0.0) a *= smoothstep(0.0, uBase, vWy);                       // a soft wet edge where it enters the water
        if (uUnder > 0.0) {
          // under the mirror: colours sink into the water body, light shimmers across, the surface veils it
          c = mix(c, uUnderC, 0.42) + vec3(1.0, 0.92, 0.85) * 0.05 * (0.5 + 0.5 * sin(vUv.x * 40.0 + vUv.y * 17.0 + uT * 2.0));
          a *= 0.62 * (0.85 + 0.15 * sin(vUv.y * 60.0 + uT * 0.8)) * (1.0 - smoothstep(110.0, 170.0, vD));
        }
        if (a < 0.004) discard;
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: !!o.depthWrite, side: THREE.DoubleSide,
  });
}

const LANDMARKS = [
  // name, height (m), sunk (m), lateral range
  { n: 'arch', h: 170, sink: 4 }, { n: 'tree', h: 60, sink: 2 }, { n: 'head', h: 85, sink: 10 },
  { n: 'pillars', h: 120, sink: 3 }, { n: 'islets', h: 34, sink: 3 },
];

export class Scenery {
  constructor(scene, haze) {
    this.scene = scene; this.haze = haze; this.t = 0; this.ready = false;
    this.clouds = []; this.landmarks = []; this.lotus = []; this.pillars = []; this.arches = [];
    this.travel = 0; this.nextMark = 120; this.markI = 0; this.manta = null; this.mantaNext = 18; this.lib = []; this.libI = 0;
    this.onCollect = () => {}; this.onBump = () => {}; this.onArch = () => {};
    // set by the word's world: size of things, how many, how fast the air moves
    this.envScale = 1; this.envDensity = 1; this.wind = 1; this.relief = 1;
    this.R = Math.random;   // where things are placed (seeded on a shared lake)
    // every picture of the current world, by role: what keeps appearing along the way is drawn from here
    this.pool = { stand: [], float: [], far: [], under: [], fly: [] }; this.poolStale = {}; this.scatterD = 0;
  }
  async load(base) {
    const names = ['cloud1', 'cloud2', 'cirrus', 'mesas', 'lotus', 'manta', ...LANDMARKS.map(l => l.n)];
    const t = await Promise.all(names.map(n => tex(`${base}scenery/${n}.png`)));
    this.tex = Object.fromEntries(names.map((n, i) => [n, t[i]]));
    // the painted cloud banks of the first world get the same treatment as the generated ones (luminous vapour, no dark rim)
    await Promise.all(['cloud1', 'cloud2', 'cirrus'].map(async n => { const tx = this.tex[n]; if (!tx) return;
      const c = document.createElement('canvas'); c.width = tx.image.width; c.height = tx.image.height; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.drawImage(tx.image, 0, 0);
      const k = await cutout(c, 'black').catch(() => null); if (k) this.tex[n] = k; }));
    // (the 3D stone columns and arch of the first versions are no longer placed: they are not downloaded any more)
    this.pillarProto = null; this.archProto = null;
    this.build();
    this.ready = true;
    // the painted creature library: seamless H3 Max loops on white, keyed in the shader
    const LIB = [['manta', 120, [0.03, 0.08, 0.94, 0.86]], ['whale', 170, [0.02, 0.06, 0.96, 0.9]], ['crane', 75, [0.18, 0.04, 0.66, 0.92]], ['jelly', 55, [0.38, 0.02, 0.26, 0.96], true]];
    for (const [n, size, crop, rise] of LIB) vtex(`${base}creatures/${n}.mp4`).then(tx => { if (tx) this.lib.push({ n, tx, size, crop, rise }); });
  }
  build() {
    const S = this.scene;
    // ---- clouds: big painted banks on a far ring, a few high cirrus streaks
    const specs = [['cloud1', -0.35, 1350, 300, 900], ['cloud2', 0.45, 1450, 360, 820], ['cloud1', 1.4, 1500, 280, 950], ['cloud2', 2.5, 1400, 330, 880],
      ['cloud1', -1.5, 1450, 380, 900], ['cloud2', 3.6, 1500, 300, 800], ['cirrus', 0.1, 1550, 520, 1500], ['cirrus', 2.0, 1550, 560, 1400]];
    for (const [n, az, r, y, w] of specs) {
      const tx = this.tex[n]; if (!tx) continue;
      const h = w * tx.image.height / tx.image.width;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), cardMat(tx, { haze: this.haze, far: 3200, hazeAmt: 0.5, bright: 0.86, emit: 0.18 }));
      m.userData = { az, r, y, w, n, drift: 0.002 + Math.random() * 0.003 };
      m.renderOrder = -8; m.frustumCulled = false; S.add(m); this.clouds.push(m);
    }
    // ---- a closer range of mesas (between the far mountains and the lake), on a ring
    if (this.tex.mesas) {
      this.mesas = new THREE.Group();
      // eight cards on an exact octagon, every other one mirrored: the band runs unbroken all around the lake (no seams, no gaps)
      const tx = this.tex.mesas, R = 1150, K = 8, w = 2 * R * Math.tan(Math.PI / K) * 1.003;
      for (let k = 0; k < K; k++) {
        const az = k / K * Math.PI * 2 + 0.3, h = 950 * tx.image.height / tx.image.width * 0.38;
        const g = new THREE.PlaneGeometry(w, h); if (k % 2) g.scale(-1, 1, 1);
        const m = new THREE.Mesh(g, cardMat(tx, { haze: this.haze, far: 1300, hazeAmt: 0.5, edge: 0, emit: 0.2 }));
        m.position.set(Math.sin(az) * R, h / 2 - 8, -Math.cos(az) * R); m.lookAt(0, h / 2 - 8, 0);
        m.renderOrder = -8.5; this.mesas.add(m);
      }
      S.add(this.mesas);
    }
  }
  // ------------------------------------------------------------------ per frame
  update(dt, pos, yaw, fwd, cam, night, grounded, y) {
    if (!this.ready) return;
    this.t += dt;
    const dk = this.envDark || 0, tint = new THREE.Color((1 - 0.55 * night) * (1 - 0.45 * dk), (1 - 0.5 * night) * (1 - 0.4 * dk), (1 - 0.3 * night) * (1 - 0.25 * dk));
    for (const m of this.clouds) {
      const u = m.userData; u.az += u.drift * dt * this.wind;
      m.position.set(cam.x + Math.sin(u.az) * u.r, u.y, cam.z - Math.cos(u.az) * u.r);
      m.lookAt(cam.x, u.y * 0.6, cam.z);
      m.material.uniforms.uTint.value.copy(tint);
      if (u.fadeIn !== undefined && u.fadeIn < 1) { u.fadeIn = Math.min(1, u.fadeIn + dt / 6); m.material.uniforms.uOpacity.value = u.fadeIn; }
      if (u.fadeOut !== undefined) { u.fadeOut -= dt / 6; m.material.uniforms.uOpacity.value = Math.max(0, u.fadeOut); }
    }
    this.clouds = this.clouds.filter(m => { const dead = m.userData.fadeOut !== undefined && m.userData.fadeOut <= 0; if (dead) { this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); } return !dead; });
    if (this.giant) { const g = this.giant, u = g.userData; u.az += u.drift * dt; g.position.set(cam.x + Math.sin(u.az) * u.r, u.y, cam.z - Math.cos(u.az) * u.r); g.lookAt(cam.x, u.y * 0.7, cam.z); stepMorph(g, dt); g.material.uniforms.uTint.value.copy(tint); }
    this.stepSwarm(dt, pos, cam); this.stepFlyers(dt, cam); this.stepUnder(dt, cam); this.stepRetire(dt);
    if (this.mesas) for (const m of this.mesas.children) stepMorph(m, dt);
    if (this.mesas) { this.mesas.position.set(cam.x, 0, cam.z); this.mesas.scale.y = this.relief ?? 1; for (const m of this.mesas.children) m.material.uniforms.uTint.value.copy(tint).multiplyScalar(0.92 - 0.42 * dk); }
    // landmarks: a new "moment" every ~550 m, seen early, far to a side, then left behind
    this.travel += fwd.length() * 0 + dt * 0;   // (travel is fed by spawnTick)
    for (const l of this.landmarks) {
      l.mesh.lookAt(cam.x, l.mesh.position.y, cam.z);
      l.mesh.material.uniforms.uTint.value.copy(tint);
      l.age += dt; stepMorph(l.mesh, dt);
      // a landmark is a far silhouette: it melts away if the route ever brings us close
      const dd = Math.hypot(l.mesh.position.x - pos.x, l.mesh.position.z - pos.z);
      // far silhouettes are solid, like painted hills: a pale shape of haze first, then its own colours come (never a ghost)
      const f0 = Math.max(0, l.age) / (l.rise ? Math.max(l.rise.T, 14) : 14);
      let op = THREE.MathUtils.smootherstep(Math.min(1, f0 * 3), 0, 1);
      l.mesh.material.uniforms.uVeil.value = 1 - THREE.MathUtils.smootherstep(Math.min(1, Math.max(0, (f0 - 0.15) / 0.85)), 0, 1);
      if (l.dy) { const st = Math.sign(l.dy) * Math.min(Math.abs(l.dy), dt * 1.5); l.dy -= st; if (l.rise) l.rise.y1 -= st; else l.mesh.position.y -= st; }   // (its new picture's foot comes down to the water)
      if (l.rise) l.mesh.position.y = THREE.MathUtils.lerp(l.rise.y0, l.rise.y1, THREE.MathUtils.smootherstep(Math.min(1, f0), 0, 1));
      // left far behind, they melt back into the haze (colour first, so it is never a ghost); if the route ever brings
      // her close, they dissolve like pigment in water
      const gone = THREE.MathUtils.smoothstep(dd, 1300, 1650);
      l.mesh.material.uniforms.uVeil.value = Math.max(l.mesh.material.uniforms.uVeil.value, THREE.MathUtils.smoothstep(dd, 1100, 1500));
      if (dd < 430 && l.age > 6) this.retire(l.mesh);
      l.mesh.material.uniforms.uOpacity.value = op * (1 - gone);
    }
    this.landmarks = this.landmarks.filter(l => { const far = l.mesh.position.distanceTo(pos) > 1700 || l.sinking >= 1; if (far) { this.scene.remove(l.mesh); l.mesh.geometry.dispose(); } return !far; });
    // the manta: rare, slow, high, crossing the view
    this.mantaNext -= dt;
    if (!this.manta && this.mantaNext <= 0 && this.worldOwn) {
      // a word's world: its own creatures keep crossing the sky (never a stranger from another world), up to four at once
      this.mantaNext = 14 + Math.random() * 12;
      if (this.pool.fly.length && (this.flyers || []).length < 4) this.spawnFlyer(this.pool.fly[Math.floor(Math.random() * this.pool.fly.length)], pos, yaw, 110 + Math.random() * 60);
    } else if (!this.manta && this.mantaNext <= 0 && (this.tex.manta || this.lib.length)) {
      // which creature: the one generated from the typed word, otherwise the painted library (H3 Max loops) in turn
      let c;
      if (this.creatureLive) c = { tx: this.tex.manta, vid: !!this.creatureVideo, crop: this.creatureVideo ? this.creatureCrop : null, size: 150, live: true };
      else if (this.lib.length) { const L = this.lib[this.libI++ % this.lib.length]; c = { tx: L.tx, vid: true, crop: L.crop, size: L.size, rise: L.rise }; }
      else c = { tx: this.tex.manta, vid: false, size: 120 };
      const tx = c.tx, vid = c.vid, iw = vid ? tx.image.videoWidth : tx.image.width, ih = vid ? tx.image.videoHeight : tx.image.height;
      const w = vid ? c.size / (c.crop ? c.crop[2] : 0.7) : c.size, h = w * ih / iw;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 32, 8), cardMat(tx, { haze: this.haze, far: 1400, hazeAmt: 0.45,
        flap: vid ? 0 : (c.live ? 0.35 : 1), wave: vid ? 0.12 : (c.live ? 1 : 0), edge: c.live && !vid ? 0 : 1, key: vid ? 1 : 0 }));
      if (vid && c.crop) { const [cx, cy, cw, ch] = c.crop; m.geometry.translate((0.5 - (cx + cw / 2)) * w, -(0.5 - (cy + ch / 2)) * h, 0); }
      if (vid) tx.image.play?.().catch(() => {});
      const side = Math.random() < 0.5 ? -1 : 1, rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = -Math.sin(yaw), fz = -Math.cos(yaw);
      const ahead = 340, lat = 230;
      const start = new THREE.Vector3(pos.x + fx * ahead - rx * lat * side, 65 + Math.random() * 35, pos.z + fz * ahead - rz * lat * side);
      // they glide slowly across and drift along with the player, so each one stays in view long enough to be watched
      m.userData = { v: new THREE.Vector3(rx * side, c.rise ? 0.25 : 0.02, rz * side).multiplyScalar(7).addScaledVector(new THREE.Vector3(fx, 0, fz), 16), life: 0, flip: side };
      // face the way it flies (the paintings look left): mirror the card when crossing to the right
      if (side > 0) m.geometry.scale(-1, 1, 1);
      m.position.copy(start); m.frustumCulled = false; this.scene.add(m); this.manta = m;
    }
    if (this.manta) {
      const m = this.manta, u = m.userData; u.life += dt;
      m.position.addScaledVector(u.v, dt); m.position.y += Math.sin(u.life * 0.4) * 0.05;
      m.lookAt(cam.x, m.position.y - 30, cam.z);
      m.material.uniforms.uT.value = this.t; m.material.uniforms.uTint.value.copy(tint);
      m.material.uniforms.uOpacity.value = THREE.MathUtils.smoothstep(u.life, 0, 2.5) * (1 - THREE.MathUtils.smoothstep(u.life, 72, 75));
      m.material.uniforms.uVeil.value = Math.max(1 - THREE.MathUtils.smoothstep(u.life, 1, 7), THREE.MathUtils.smoothstep(u.life, 66, 73));
      if (u.life > 75) { this.scene.remove(m); m.geometry.dispose(); this.manta = null; this.mantaNext = 35 + Math.random() * 25; }
    }
    // lotus: bob, glow, collect on touch
    for (const L of this.lotus) {
      if (L.taken) { L.k += dt; L.mesh.position.y += dt * 0.5; L.mesh.scale.setScalar(L.s * (1 + L.k * 2.6)); L.mesh.material.uniforms.uOpacity.value = Math.max(0, 1 - L.k * 3.2); continue; }
      if (L.mesh.userData.morph) { const M = L.mesh.userData.morph; stepMorph(L.mesh, dt); if (!L.mesh.userData.morph && M) { L.mesh.geometry.dispose(); L.mesh.geometry = this.floatGeo(M.tx); L.mesh.scale.x = L.mesh.scale.y; L.mesh.userData.aspect = M.tx.image.width / M.tx.image.height; } }
      // never a pop: they come out of the haze and melt back into it
      L.age = (L.age || 0) + dt;
      { const d = L.mesh.position.distanceTo(pos); L.mesh.material.uniforms.uOpacity.value = Math.min(1, L.age / 2.5) * (1 - THREE.MathUtils.smoothstep(d, 560, 820)); }
      L.mesh.position.y = 0.25 + Math.sin(this.t * 1.6 + L.ph) * 0.08;
      L.mesh.lookAt(cam.x, L.mesh.position.y + 0.6, cam.z);
      L.mesh.material.uniforms.uBright.value = 1.25 + 0.25 * Math.sin(this.t * 2.3 + L.ph) + 0.6 * night;
      const dx = L.mesh.position.x - pos.x, dz = L.mesh.position.z - pos.z;
      if (dx * dx + dz * dz < 2.6 * 2.6 && y < 3.2) { L.taken = true; L.k = 0; this.onCollect(L); }
    }
    this.lotus = this.lotus.filter(L => { const gone = (L.taken && L.k > 1) || L.mesh.position.distanceTo(pos) > 860; if (gone) this.scene.remove(L.mesh); return !gone; });
    // columns: gentle bump when touched
    for (const o of [...this.pillars, ...this.arches]) {
      if (o.userData.card) { stepRise(o, dt); o.lookAt(cam.x, o.position.y, cam.z); stepMorph(o, dt); o.material.uniforms.uTint.value.copy(tint); o.material.uniforms.uT.value = this.t; }
      if (o.userData.gate) for (const c of o.children) { stepRise(c, dt); c.lookAt(cam.x, c.getWorldPosition(new THREE.Vector3()).y, cam.z); stepMorph(c, dt); c.material.uniforms.uTint.value.copy(tint); c.material.uniforms.uT.value = this.t; }
      if (o.userData.fade !== undefined && o.userData.fade > 0) { o.userData.fade = Math.max(0, o.userData.fade - dt / 4); o.traverse(c => { if (c.isMesh) c.material.opacity = o.userData.fade; }); if (o.userData.fade === 0) o.visible = false; }
    }
    for (const p of this.pillars) {
      if (p.userData.dead) continue;
      const dx = pos.x - p.position.x, dz = pos.z - p.position.z, d = Math.hypot(dx, dz);
      if (d < p.userData.r + 0.6 && y < 14 && !p.userData.hit && !p.userData.rise) { p.userData.hit = true; this.onBump(p, dx / d, dz / d); }
      if (d > p.userData.r + 3) p.userData.hit = false;
    }
    this.pillars = this.pillars.filter(p => { const gone = p.position.distanceTo(pos) > 900 || (p.userData.dead && p.userData.fade === 0); if (gone) this.scene.remove(p); return !gone; });
    // arches: crossing the plane under the span
    for (const a of this.arches) {
      const u = a.userData, rel = pos.clone().sub(a.position), along = rel.dot(u.n), across = rel.dot(u.t);
      if (!u.passed && u.prev !== undefined && Math.sign(along) !== Math.sign(u.prev) && Math.abs(across) < u.half && y < u.height) { u.passed = true; this.onArch(a); }
      u.prev = along;
    }
    this.arches = this.arches.filter(a => { const gone = a.position.distanceTo(pos) > 900; if (gone) this.scene.remove(a); return !gone; });
  }

  // ------------------------------------------------------------------ live world (generated while playing)
  // new cloud banks: same ring slots, old ones melt away while the new ones appear
  setClouds(texs) {
    if (!texs.length) return;
    const fresh = [];
    this.clouds.forEach((m, i) => {
      if (m.userData.n === 'cirrus') return;
      const tx = texs[i % texs.length], u = m.userData, w = u.w ?? 900, h = w * tx.image.height / tx.image.width;
      const n = new THREE.Mesh(new THREE.PlaneGeometry(w, h), cardMat(tx, { haze: this.haze, far: 3200, hazeAmt: 0.45, bright: 0.95, emit: 0.18 }));
      n.userData = { ...u, az: u.az + 0.08, fadeIn: 0 }; n.material.uniforms.uOpacity.value = 0;
      n.renderOrder = -8; n.frustumCulled = false; this.scene.add(n); fresh.push(n);
      u.fadeOut = 1;
    });
    this.clouds.push(...fresh);
  }
  // ---- any card (or a whole swarm/ring sharing one loop) comes alive: the H3 Max video replaces the still in place
  videoize(list, vtex, crop) {
    for (const m of [].concat(list || [])) {
      if (!m?.material?.uniforms?.uKey || m.userData.dead) continue;
      // a picture still coming (its dissolve is not over) keeps coming: the loop waits for it, so nothing ever pops
      // (a loop can be there at once: a world the lake remembers has everything ready)
      if (m.userData.morph) { m.userData.pendingVideo = [vtex, crop]; continue; }
      videoizeCard(m, vtex, crop);
    }
  }
  // tall things standing along her route ahead, on both sides
  addPath(tx, count, pos, yaw) {
    count = Math.max(4, Math.min(16, count | 0));
    const rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = -Math.sin(yaw), fz = -Math.cos(yaw), out = [];
    for (let i = 0; i < count; i++) {
      const sgn = i % 2 ? 1 : -1, a = sgn * (9 + this.R() * 16), b = 50 + i * (260 / count) + this.R() * 12;
      const m = this.makeStand(tx, pos.x + rx * a + fx * b, pos.z + rz * a + fz * b, 7 + this.R() * 8); this.pillars.push(m); out.push(m);
    }
    return out;
  }
  // things seen beneath the mirror: drifting slowly under the surface, veiled by the water
  addUnder(tx, count, pos, yaw) {
    count = Math.max(2, Math.min(10, count | 0));
    const rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = -Math.sin(yaw), fz = -Math.cos(yaw), out = [];
    const a = tx.image.width / tx.image.height;
    for (let i = 0; i < count; i++) {
      const h = 2.5 + this.R() * 4, w = h * a, sgn = this.R() < 0.5 ? -1 : 1;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), cardMat(EMPTY, { haze: this.haze, far: 300, hazeAmt: 0.3, under: 1 }));
      const b = 25 + this.R() * 120, l = sgn * (4 + this.R() * 30);
      m.position.set(pos.x + fx * b + rx * l, -h / 2 - 0.4 - this.R() * 1.5, pos.z + fz * b + rz * l);
      m.userData = { aspect: a, card: true, drift: new THREE.Vector3((this.R() - 0.5) * 1.2, 0, (this.R() - 0.5) * 1.2), ph: this.R() * 6 };
      m.renderOrder = 1; m.layers.set(1); morphCard(m, tx, 5, this.R() * 2);
      this.scene.add(m); out.push(m); (this.under = this.under || []).push(m);
    }
    return out;
  }
  stepUnder(dt, cam) {
    for (const m of this.under || []) {
      const u = m.userData; m.position.addScaledVector(u.drift, dt * this.wind); m.position.y += Math.sin(this.t * 0.4 + u.ph) * 0.004;
      m.lookAt(cam.x, m.position.y, cam.z); stepMorph(m, dt); m.material.uniforms.uT.value = this.t;
      if (!u.retiring && Math.hypot(m.position.x - cam.x, m.position.z - cam.z) > 420) this.retire(m);   // left far behind
    }
  }
  // the land around the lake changes with the world: the near range of hills morphs into the new one
  setLand(tx) { if (this.mesas) this.mesas.children.forEach((m, i) => { m.userData.aspect = tx.image.width / tx.image.height; m.scale.x = m.scale.y; morphCard(m, tx, 9, i * 0.6); }); }   // the band keeps its width, only the land changes
  morphList(list, tx) { list.forEach((m, i) => morphCard(m, tx, 8, i * 0.5)); }
  // ---- story beats: things that leave dissolve slowly (never a pop)
  retire(list) { for (const m of [].concat(list || [])) if (m && !m.userData.retiring) { m.userData.retiring = 1; (this.retiring = this.retiring || []).push(m); } }
  stepRetire(dt) {
    if (!this.retiring?.length) return;
    for (const m of this.retiring) {
      m.userData.retiring = Math.max(0, m.userData.retiring - dt / 7);
      const k = THREE.MathUtils.smootherstep(m.userData.retiring, 0, 1);
      m.traverse(c => { if (c.material?.uniforms?.uRetire) c.material.uniforms.uRetire.value = k; });
      if (m.userData.standH) { m.userData.rise = null; m.position.y = Math.min(m.position.y, -m.userData.standH * 0.5 * (1 - k)); }
      if (m.userData.retiring === 0) { m.userData.dead = true; m.userData.fade = 0; this.scene.remove(m); }
    }
    this.retiring = this.retiring.filter(m => !m.userData.dead);
    this.landmarks = this.landmarks.filter(l => !l.mesh.userData.dead);
    this.pillars = this.pillars.filter(p => !(p.userData.dead && p.userData.fade === 0));
    this.under = (this.under || []).filter(m => !m.userData.dead);
    if (this.giant?.userData.dead) this.giant = null;
    if (this.swarm) this.swarm = this.swarm.filter(m => !m.userData.dead);
    this.flyers = (this.flyers || []).filter(f => !f.userData.dead);
  }
  // several creatures can share the sky: each crosses slowly, the H3 loop replaces its still when it arrives
  spawnFlyer(tx, pos, yaw, size = 140) {
    const a = tx.image.width / tx.image.height, w = size, h = w / a;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 24, 6), cardMat(tx, { haze: this.haze, far: 1400, hazeAmt: 0.4, wave: 0.6, edge: 0 }));
    const side = this.R() < 0.5 ? -1 : 1, rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    const ahead = 260 + this.R() * 200, lat = 160 + this.R() * 120;
    m.position.set(pos.x + fx * ahead - rx * lat * side, 45 + this.R() * 70, pos.z + fz * ahead - rz * lat * side);
    m.userData = { v: new THREE.Vector3(rx * side, 0.02, rz * side).multiplyScalar(5 + this.R() * 3).addScaledVector(new THREE.Vector3(fx, 0, fz), 15), life: 0, aspect: a, w };
    if (side > 0) m.geometry.scale(-1, 1, 1); m.userData.side = side;
    m.material.uniforms.uOpacity.value = 0; m.frustumCulled = false; this.scene.add(m);
    if (tx.userData?.live) this.flyerVideo(m, tx.userData.live[0], tx.userData.live[1]);   // (its living loop is already there)
    (this.flyers = this.flyers || []).push(m); return m;
  }
  flyerVideo(m, vtex, crop) {
    const [cx, cy, cw, ch] = crop || [0, 0, 1, 1], W = m.userData.w / cw, H = W * vtex.image.videoHeight / vtex.image.videoWidth;
    m.geometry.dispose(); m.geometry = new THREE.PlaneGeometry(W, H, 24, 6); m.geometry.translate((0.5 - (cx + cw / 2)) * W, -(0.5 - (cy + ch / 2)) * H, 0);
    if (m.userData.side > 0) m.geometry.scale(-1, 1, 1);
    const u = m.material.uniforms; setMap(u, vtex); u.uKey.value = 1; u.uWave.value = 0.1; u.uEdge.value = 1;
  }
  stepFlyers(dt, cam) {
    for (const m of this.flyers || []) {
      const u = m.userData; u.life += dt;
      m.position.addScaledVector(u.v, dt); m.position.y += Math.sin(u.life * 0.4) * 0.04;
      m.lookAt(cam.x, m.position.y - 25, cam.z);
      m.material.uniforms.uT.value = this.t;
      const ss = THREE.MathUtils.smoothstep;
      m.material.uniforms.uOpacity.value = ss(u.life, 0, 2.5) * (1 - ss(u.life, 87, 90));
      m.material.uniforms.uVeil.value = Math.max(1 - ss(u.life, 1, 7), ss(u.life, 80, 88));
      if (u.life > 90) this.retire(m);
    }
  }
  // ================================================================== composed worlds (art director)
  // one colossal thing hanging in the sky, far beyond the clouds; a new one grows out of the old one
  setSkyGiant(tx, yaw) {
    const a = tx.image.width / tx.image.height, h = 420, w = h * a;
    if (this.giant) { morphCard(this.giant, tx, 10); return; }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), cardMat(EMPTY, { haze: this.haze, far: 3600, hazeAmt: 0.55, bright: 0.95, emit: 0.4 }));
    m.userData = { az: -yaw + (this.R() - 0.5) * 1.2, r: 1650, y: 330 + this.R() * 120, aspect: a, drift: 0.0015 };
    m.renderOrder = -9; m.frustumCulled = false; morphCard(m, tx, 10); this.scene.add(m); this.giant = m;
  }
  // a swarm of small things drifting around her: lanterns rising, petals falling, fish circling...
  setSwarm(tx, count, motion, pos) {
    count = Math.max(6, Math.min(28, count | 0));
    const old = this.swarm || [];
    const S = [];
    for (let i = 0; i < count; i++) {
      let m = old[i];
      if (m) { morphCard(m, tx, 4, this.R() * 2); m.userData.motion = motion; m.userData.dying = false; S.push(m); continue; }
      const sz = 0.9 + this.R() * 2.2, a = tx.image.width / tx.image.height;
      m = new THREE.Mesh(new THREE.PlaneGeometry(sz * Math.min(1, a), sz * Math.min(1, 1 / a)), cardMat(EMPTY, { haze: this.haze, far: 500, hazeAmt: 0.45, bright: 1.08, nearFade: 6 }));
      m.userData = { motion, o: new THREE.Vector3((this.R() - 0.5) * 140, 2 + this.R() * 34, (this.R() - 0.5) * 140), ph: this.R() * 6.28, sp: 0.6 + this.R() * 0.8, aspect: a };
      morphCard(m, tx, 3, this.R() * 3); m.frustumCulled = false; this.scene.add(m); S.push(m);
    }
    for (let i = count; i < old.length; i++) old[i].userData.dying = true, S.push(old[i]);
    this.swarm = S;
  }
  stepSwarm(dt, pos, cam) {
    if (!this.swarm) return;
    for (const m of this.swarm) {
      const u = m.userData, t = this.t * u.sp + u.ph;
      if (u.motion === 'rise') u.o.y += dt * 1.1 * u.sp; else if (u.motion === 'fall') u.o.y -= dt * 0.9 * u.sp;
      else if (u.motion === 'drift') { u.o.x += dt * 2.2 * u.sp; u.o.y += Math.sin(t) * dt * 0.3; }
      if (u.o.y > 42) u.o.y = 1.5; if (u.o.y < 0.6) u.o.y = 40;
      let x = u.o.x, z = u.o.z, y = u.o.y;
      if (u.motion === 'circle') { const r = 18 + (u.o.x + 70) * 0.35, an = t * 0.12; x = Math.cos(an) * r; z = Math.sin(an) * r; y = 3 + (u.o.y % 18); }
      // wrap around the surfer so the swarm always surrounds her
      const wrap = v => ((v % 140) + 140) % 140 - 70, wx = pos.x + wrap(x - pos.x + 70), wz = pos.z + wrap(z - pos.z + 70);
      m.position.set(u.motion === 'circle' ? pos.x + x : wx, y + Math.sin(t * 1.3) * 0.4, u.motion === 'circle' ? pos.z + z : wz);
      m.lookAt(cam.x, m.position.y, cam.z); m.rotation.z += Math.sin(t * 0.9) * 0.15;
      stepMorph(m, dt);
      const op = m.material.uniforms.uOpacity; op.value = THREE.MathUtils.damp(op.value, u.dying ? 0 : 1, 0.8, dt);
    }
    this.swarm = this.swarm.filter(m => { const dead = m.userData.dying && m.material.uniforms.uOpacity.value < 0.01; if (dead) this.scene.remove(m); return !dead; });
  }
  // a circle of tall things standing in the water around the place she is heading to
  addRing(tx, count, pos, yaw) {
    count = Math.max(5, Math.min(12, count | 0));
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), cx = pos.x + fx * 110, cz = pos.z + fz * 110, R = 42 + this.R() * 22;
    const out = [];
    for (let i = 0; i < count; i++) {
      const an = i / count * Math.PI * 2 + this.R() * 0.2, x = cx + Math.cos(an) * R, z = cz + Math.sin(an) * R;
      if (Math.hypot(x - pos.x, z - pos.z) < 30) continue;
      const m = this.makeStand(tx, x, z, 11 + this.R() * 7); this.pillars.push(m); out.push(m);
    }
    return out;
  }
  // a far landmark that moves (H3 Max loop): the still image condenses first, the living loop replaces it in place
  setAnimatedLandmark(tx, pos, yaw) {
    const a = tx.image.width / tx.image.height; let h = 150, w = h * a; if (w > 300) { w = 300; h = w / a; }
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw), side = this.R() < 0.5 ? -1 : 1;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), cardMat(EMPTY, { haze: this.haze, far: 1300, hazeAmt: 0.6, base: 2 }));
    m.position.set(pos.x + fx * 820 + rx * 260 * side, h / 2 - 3 - footGap(tx, h), pos.z + fz * 820 + rz * 260 * side);
    m.userData = { aspect: a, cardH: h }; m.renderOrder = -2; morphCard(m, tx, 8);
    this.scene.add(m); this.landmarks.push({ mesh: m, age: 0, n: 'anim', gap: footGap(tx, h) }); return m;
  }
  animateLandmark(m, vtex, crop) {
    const u = m.material.uniforms; const [cx, cy, cw, ch] = crop || [0, 0, 1, 1];
    const W = m.geometry.parameters.width / cw, H = W * vtex.image.videoHeight / vtex.image.videoWidth;
    m.geometry.dispose(); m.geometry = new THREE.PlaneGeometry(W, H); m.geometry.translate((0.5 - (cx + cw / 2)) * W, -(0.5 - (cy + ch / 2)) * H, 0);
    setMap(u, vtex); u.uKey.value = 1; u.uMorph.value = 0; m.userData.morph = null;
  }
  // ---- standing things on the water become the word too: 3D columns/arches melt away while generated ones condense in their place
  makeStand(tx, x, z, h, o = {}) {
    const a = tx.image.width / tx.image.height; h *= o.noScale ? 1 : (o.far ?? 600) >= 900 ? this.envScale : Math.min(this.envScale, 1.25); const w = h * a;
    const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2 - (o.sink ?? 0.3) - footGap(tx, h), 0);   // (its foot a little under the surface)
    const m = new THREE.Mesh(g, cardMat(EMPTY, { haze: this.haze, far: o.far ?? 600, hazeAmt: o.hazeAmt ?? 0.55, nearFade: o.nearFade ?? 10, base: 0.12 + h * 0.012, sway: 1 }));
    // it rises out of the lake, slowly (the bigger, the slower), its reflection growing with it
    const delay = o.delay ?? Math.random() * 1.5;
    m.userData = { r: Math.min(1.6, w * 0.25), card: true, aspect: a, standH: h, gap: footGap(tx, h), rise: o.noRise ? null : { t: -delay, T: Math.min(16, 4 + h * 0.13), y0: -h * 0.94 } };
    m.position.set(x, m.userData.rise ? m.userData.rise.y0 : 0, z); morphCard(m, tx, 2.2, delay);
    this.scene.add(m); return m;
  }
  setStands(texs, pos) {
    if (!texs.length) return; this.standTex = texs;
    let k = 0;
    for (const p of this.pillars.slice()) {
      const tx = texs[k++ % texs.length];
      if (p.userData.card) { morphCard(p, tx, 5, 0.3 + p.position.distanceTo(pos) / 80); continue; }
      // the 3D column dissolves, a generated one condenses at the same spot
      const h = 9 + Math.random() * 6, c = this.makeStand(tx, p.position.x, p.position.z, h); c.userData.morph.t = -0.5;
      this.pillars.push(c); this.fadeOut3D(p);
    }
    for (const a of this.arches) if (!a.userData.gate) this.fadeOut3D(a, true);
  }
  fadeOut3D(o, keepLogic) {
    o.traverse(c => { if (c.isMesh) { c.material = c.material.clone(); c.material.transparent = true; } });
    o.userData.fade = 1; if (!keepLogic) o.userData.dead = true;
  }
  // the old far silhouettes let go: they sink back into the haze while the new ones rise
  // a new word: every far silhouette already there transforms in place into one of the new ones (nothing vanishes)
  morphFar(texs) {
    this.liveFarTex = texs;
    this.landmarks.forEach((l, i) => { const tx = texs[i % texs.length]; morphCard(l.mesh, tx, 8, 0.4 * i);
      const gap = footGap(tx, l.mesh.userData.cardH || 0); l.dy = (l.dy || 0) + gap - (l.gap || 0); l.gap = gap; });
    return this.landmarks.length;
  }
  // the objects floating on the water become the word: each one folds into itself and blooms again as the new thing,
  // in a wave that starts at the surfer and runs outward
  setFloats(texs, pos) {
    if (!texs.length) return;
    this.floatTex = texs; this.liveFar = this.liveFar || null;
    for (const L of this.lotus) {
      if (L.taken) continue;
      const d = L.mesh.position.distanceTo(pos);
      morphCard(L.mesh, texs[L.i % texs.length], 3.5, 0.2 + d / 60);
    }
  }
  floatGeo(tx, size = 2.2) {
    const a = tx.image.width / tx.image.height, w = size * Math.min(1, a), h = size * Math.min(1, 1 / a);
    const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2 - 0.3 - footGap(tx, h), 0); return g;
  }
  // columns and arches take the colour of the new world
  tintProps(c, w) {
    if (!this.propMats) { this.propMats = []; for (const pr of [this.pillarProto, this.archProto]) pr?.traverse(o => { if (o.isMesh) this.propMats.push(o.material); }); this.propBase = new THREE.Color(0xf0d6cc); }
    const t = this.propBase.clone().lerp(c.clone().multiplyScalar(1.9), w * 0.55);
    for (const m of this.propMats) m.color.copy(t);
  }
  // a far cut-out silhouette that rises slowly out of the haze, ahead of the player, with its reflection
  addFar(tx, pos, yaw, k = 0) {
    // silhouettes on the horizon: never a wall, wide subjects get shorter
    const asp = tx.image.width / tx.image.height; let h = (95 + this.R() * 95) * (0.7 + 0.5 * this.envScale), w = h * asp;
    if (w > 420) { w = 420; h = w / asp; }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), cardMat(tx, { haze: this.haze, far: 1500, hazeAmt: 0.78, edge: 0.6, base: 2.5 }));
    const d = 950 + k * 260 + this.R() * 200, off = (k - 1) * 420 + (this.R() - 0.5) * 200;
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    m.position.set(pos.x + fx * d + rx * off, -h * 0.5, pos.z + fz * d + rz * off);
    m.renderOrder = -2; m.userData.aspect = w / h; m.userData.cardH = h; m.material.uniforms.uOpacity.value = 0; this.scene.add(m);
    this.landmarks.push({ mesh: m, age: -k * 1.5, n: 'live', gap: footGap(tx, h), rise: { y0: -h * 0.5, y1: h / 2 - 3 - footGap(tx, h), T: 16 } }); return m;
  }
  // a generated creature crosses the sky right away (replaces the manta)
  setCreature(tx) {
    this.tex.manta = tx; this.creatureLive = true; this.creatureVideo = false;
    if (this.manta) { this.scene.remove(this.manta); this.manta = null; }
    this.mantaNext = 0.5;
  }
  // an animated loop (H3 Max) replaces the still creature in place: the video frame is wider than the trimmed still
  setCreatureVideo(vtex, crop) {
    this.tex.manta = vtex; this.creatureLive = true; this.creatureVideo = true; this.creatureCrop = crop || [0, 0, 1, 1];
    const m = this.manta; if (!m) { this.mantaNext = Math.min(this.mantaNext, 0.5); return; }
    const w0 = m.geometry.parameters.width, [cx, cy, cw, ch] = this.creatureCrop;
    const W = w0 / cw, H = W * vtex.image.videoHeight / vtex.image.videoWidth;
    m.geometry.dispose(); m.geometry = new THREE.PlaneGeometry(W, H, 32, 8);
    // keep the creature where it was: shift the plane by the crop centre offset
    m.geometry.translate((0.5 - (cx + cw / 2)) * W, -(0.5 - (cy + ch / 2)) * H, 0);
    const u = m.material.uniforms; setMap(u, vtex); u.uKey.value = 1; u.uWave.value = 0.15; u.uFlap.value = 0; u.uEdge.value = 1;
  }
  // called by the game every frame with the distance travelled; spawns the far landmarks
  spawnTick(dist, pos, yaw, rand) {
    if (!this.ready) return;
    this.scatter(dist, pos, yaw, rand);
    if (this.pool.far.length) this.liveFarTex = this.pool.far;
    this.travel += dist;
    if (this.travel < this.nextMark) return;
    this.travel = 0; this.nextMark = 480 + rand() * 260;
    if (this.liveFarTex?.length) { this.addFar(this.liveFarTex[this.markI++ % this.liveFarTex.length], pos, yaw, rand() < 0.5 ? 0 : 2); return; }
    const L = LANDMARKS[this.markI++ % LANDMARKS.length], tx = this.tex[L.n]; if (!tx) return;
    const h = L.h * (0.85 + rand() * 0.3), w = h * tx.image.width / tx.image.height;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), cardMat(tx, { haze: this.haze, far: 1100, hazeAmt: 0.8, base: 2 }));
    const side = rand() < 0.5 ? -1 : 1, d = 560 + rand() * 260, off = 280 + rand() * 260;
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    m.position.set(pos.x + fx * d + rx * off * side, h / 2 - L.sink, pos.z + fz * d + rz * off * side);
    m.renderOrder = -2; m.userData.aspect = w / h; m.userData.cardH = h; this.scene.add(m);
    this.landmarks.push({ mesh: m, age: 0, n: L.n });
  }
  // ---- the world keeps appearing along the way: every few dozen metres, something of the current world
  // (drawn from all its pictures) condenses ahead, beside the route, on the water or far away
  addToPool(role, tx) {
    if (!tx) return; const P = this.pool[role]; if (!P) return;
    if (this.poolStale[role]) { P.length = 0; this.poolStale[role] = false; }
    P.push(tx); if (P.length > 8) P.shift();
  }
  stalePools() { for (const k in this.pool) this.poolStale[k] = true; this.worldOwn = true; if (this.manta && !this.manta.userData.leaving) { this.manta.userData.leaving = true; this.manta.userData.life = Math.max(this.manta.userData.life, 69); } }
  scatter(dist, pos, yaw, rand) {
    this.scatterD += dist;
    const every = 70 / Math.max(0.4, this.envDensity);
    if (this.scatterD < every) return; this.scatterD = 0;
    const P = this.pool, pick = a => a[Math.floor(rand() * a.length)];
    const rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    const at = (ahead, lat) => [pos.x + fx * ahead + rx * lat, pos.z + fz * ahead + rz * lat];
    this.scatterI = (this.scatterI || 0) + 1;
    const r = rand();
    if (P.far.length && this.scatterI % 3 === 0) {
      // an island-scale thing on the water at mid distance: the eye rests there, it is what makes a world
      const side = rand() < 0.5 ? -1 : 1, [x, z] = at(280 + rand() * 200, side * (110 + rand() * 170));
      this.addIsland(pick(P.far), x, z, 26 + rand() * 30);
    } else if (P.stand.length && r < 0.6 && this.pillars.length < 40) {   // never a wall: a cap on what stands around
      const n = 1 + Math.floor(rand() * 2.5 * this.envDensity), side = rand() < 0.5 ? -1 : 1;
      for (let i = 0; i < n; i++) { const [x, z] = at(170 + rand() * 160, side * (14 + rand() * 50) * (i % 2 ? -1 : 1));
        this.pillars.push(this.makeStand(pick(P.stand), x, z, 6 + rand() * 9)); }
    } else if (P.float.length) {
      const [cx, cz] = at(140 + rand() * 120, (rand() - 0.5) * 50), n = 3 + Math.floor(rand() * 4 * this.envDensity);
      for (let i = 0; i < n; i++) {
        const ft = pick(P.float), mesh = new THREE.Mesh(this.floatGeo(ft, 2.2 * this.envScale), cardMat(ft, { haze: this.haze, far: 900, hazeAmt: 0.5, bright: 1.1 }));
        mesh.position.set(cx + (rand() - 0.5) * 26, 0.25, cz + (rand() - 0.5) * 26); mesh.renderOrder = 5;
        this.scene.add(mesh); this.lotus.push({ mesh, ph: rand() * 6, s: 1, i, n });
      }
    }
    if (P.under.length && rand() < 0.35) this.addUnder(pick(P.under), 2, pos, yaw);
  }
  // a big thing standing in the lake at mid distance (island, giant shell, sunken ship, colossal flower...): rises out of the water
  addIsland(tx, x, z, h) {
    const m = this.makeStand(tx, x, z, h, { far: 1000, hazeAmt: 0.5, nearFade: 60, sink: 1.0 });
    m.userData.r = -100;   // never bumped into: it melts away if she comes close
    this.pillars.push(m); return m;
  }
  // a line of lotus drawn along a gentle S toward a point
  addLotusLine(from, to, n, rand) {
    if (!this.tex.lotus) return;
    const dir = to.clone().sub(from), len = dir.length(); dir.normalize();
    const side = new THREE.Vector3(dir.z, 0, -dir.x), amp = 6 + rand() * 8, ph = rand() * 6;
    for (let i = 0; i < n; i++) {
      const f = (i + 1) / (n + 1), p = from.clone().addScaledVector(dir, len * f).addScaledVector(side, Math.sin(f * Math.PI * 2 + ph) * amp);
      const s = 1.5;
      const fp = this.pool.float.length ? this.pool.float : this.floatTex, ft = fp ? fp[(i + n) % fp.length] : null;
      const mesh = new THREE.Mesh(ft ? this.floatGeo(ft) : new THREE.PlaneGeometry(s, s), cardMat(ft || this.tex.lotus, { haze: this.haze, far: 900, hazeAmt: 0.5, bright: ft ? 1.1 : 1.3 }));
      mesh.position.set(p.x, 0.25, p.z); mesh.renderOrder = 5; mesh.layers.enable(0);
      this.scene.add(mesh); this.lotus.push({ mesh, ph: rand() * 6, s: 1, i, n });
    }
  }
  // a small garden of columns across the corridor
  addPillars(center, yaw, rand, field) {
    if (this.pool.stand.length) this.standTex = this.pool.stand;
    if (!this.standTex) return;   // no more 3D stone columns: only the world's own pictures
    if (this.standTex) {
      const rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = -Math.sin(yaw), fz = -Math.cos(yaw);
      for (let i = 0; i < Math.round(6 * this.envDensity); i++) { const sgn = i % 2 ? 1 : -1, a = sgn * (10 + rand() * 24), b = (rand() - 0.5) * 140;
        this.pillars.push(this.makeStand(this.standTex[Math.floor(rand() * this.standTex.length)], center.x + rx * a + fx * b, center.z + rz * a + fz * b, 8 + rand() * 7)); }
      return;
    }
    if (!this.pillarProto) return;
    const rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    for (let i = 0; i < 7; i++) {
      // never on the line itself: a corridor of columns on both sides to weave near, not a wall
      const sgn = i % 2 ? 1 : -1, a = sgn * (9 + rand() * 26), b = (rand() - 0.5) * 140;
      const x = center.x + rx * a + fx * b, z = center.z + rz * a + fz * b;
      if (field.height(x, z) > 0.05) continue;
      const p = this.pillarProto.clone(); const s = 0.55 + rand() * 0.5;
      p.scale.multiplyScalar(s); p.scale.x *= 0.7; p.scale.z *= 0.7; p.position.set(x, -0.6 - rand() * 2, z); p.rotation.y = rand() * 6;
      p.userData = { r: 1.4 * s };
      this.scene.add(p); this.pillars.push(p);
    }
  }
  addArch(center, yaw) {
    if (this.pool.stand.length) this.standTex = this.pool.stand;
    if (!this.standTex) return;
    if (this.standTex) {
      const g = new THREE.Group(); g.position.set(center.x, 0, center.z);
      const t = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), n = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)), half = 9;
      for (const sd of [-1, 1]) { const c = this.makeStand(this.standTex[(sd + 1) / 2 % this.standTex.length], 0, 0, 16); this.scene.remove(c); c.position.copy(t.clone().multiplyScalar(sd * half)); g.add(c); }
      g.userData = { n, t, half, height: 16, passed: false, gate: true };
      this.scene.add(g); this.arches.push(g); return;
    }
    if (!this.archProto) return;
    const a = this.archProto.clone();
    a.position.set(center.x, -0.8, center.z);
    a.rotation.y = yaw + (this.archProto.userData.spanAxis === 'x' ? 0 : Math.PI / 2);
    const n = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)), t = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    a.userData = { n, t, half: this.archProto.userData.half * 0.8, height: this.archProto.userData.height * 0.8, passed: false };
    this.scene.add(a); this.arches.push(a);
  }
}

// normalize a generated GLB: feet at 0, centred; mode 'y' = height, 'span' = widest horizontal span
function normalize(root, size, mode) {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root), sz = new THREE.Vector3(); box.getSize(sz);
  const s = mode === 'y' ? size / sz.y : size / Math.max(sz.x, sz.z);
  const g = new THREE.Group(); root.scale.multiplyScalar(s);
  root.updateMatrixWorld(true);
  const b2 = new THREE.Box3().setFromObject(root), c = new THREE.Vector3(); b2.getCenter(c);
  root.position.sub(new THREE.Vector3(c.x, b2.min.y, c.z));
  root.traverse(o => { if (o.isMesh) { const map = o.material.map; if (map) map.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.MeshLambertMaterial({ map, color: 0xf0d6cc });
    m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
      { vec3 vv = normalize(vViewPosition); float rim = pow(1. - abs(dot(normalize(vNormal), vv)), 3.0); gl_FragColor.rgb += vec3(1.0, 0.75, 0.6) * rim * 0.35;
        float d = length(vViewPosition); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.80, 0.64, 0.60), smoothstep(15., 260., d) * 0.8);
        // dithered fade near the camera: a column never blocks the view of the surfer
        float keep = smoothstep(26.0, 38.0, d) * (1.0 - smoothstep(220.0, 340.0, d));   // condenses out of the haze far away, fades before it blocks the view
        gl_FragColor.a *= keep; if (gl_FragColor.a < 0.004) discard; }`); };
    m.transparent = true; m.depthWrite = true;
    o.material = m; o.castShadow = false; } });
  g.add(root);
  const b3 = new THREE.Box3().setFromObject(g), s3 = new THREE.Vector3(); b3.getSize(s3);
  g.userData = { spanAxis: s3.x >= s3.z ? 'x' : 'z', half: Math.max(s3.x, s3.z) / 2, height: s3.y };
  return g;
}
