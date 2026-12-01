// L'horizon immense — a poetic surfing game rebuilt from a Seedance 2.5 gameplay video.
// Contract: ?autostart skips the title, ?seed=N fixes the world, ?route=video plays the video's 30 s beat sheet
// with the built-in pilot, window.__game exposes state for playtest scenarios.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { PaintPass } from './paintfx.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { PAL, Field, Mound, makeSky, makeMountains, makeMoundMesh, makeWater, moundUniforms, HAZE } from './world.js';
import { Hero, loadBoard } from './hero.js';
import { heroUniforms } from './toon.js';
import { Wake, Spray, Audio, Threads } from './fx.js';
import { Atmos } from './atmos.js';
import { Ribbon } from './ribbon.js';
import { LiveWorld, warm } from './liveworld.js';
import { Scenery, FOG, LIGHTC, WIND, EMIT } from './scenery.js';
import { Net, CHARS, BODIES, COLORS, lookOf, dress } from './net.js';

const Q = new URLSearchParams(location.search);
let seed = +(Q.get('seed') || 3);
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const ROUTE = Q.get('route');            // 'video' = scripted 30 s
const AUTO = Q.has('auto') || ROUTE === 'video';
const VT = Q.has('vt');                  // virtual clock (frame-exact capture)

// ------------------------------------------------------------------ renderer + scene
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
// supersampling: render above the screen resolution (capped), then MSAA in the scene target and SMAA at the end
const PR = +(Q.get("pr") || 1.5);
renderer.setPixelRatio(PR);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.NoToneMapping;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 4000);
camera.layers.enable(1);

const sunDir = new THREE.Vector3(0, 0.42, -1).normalize();
const sun = new THREE.DirectionalLight(0xfff0e0, 1.55); sun.position.copy(sunDir).multiplyScalar(50);
const amb = new THREE.HemisphereLight(0xf3d9cc, 0x6e5258, 1.05);
scene.add(sun, sun.target, amb);

const texL = new THREE.TextureLoader();
const load = u => new Promise(r => texL.load(u, r, undefined, () => r(new THREE.Texture())));
const [skyTex, mtnTex, paperTex, waterTex, satinTex, nightTex] = await Promise.all(['sky.jpg', 'mountains.png', 'paper.jpg', 'water.jpg', 'satin.jpg', 'sky_night.jpg'].map(f => load('assets/' + f)));
for (const t of [paperTex, waterTex, satinTex]) t.wrapS = t.wrapT = THREE.RepeatWrapping;
waterTex.colorSpace = satinTex.colorSpace = THREE.SRGBColorSpace;

const sky = makeSky(skyTex, nightTex); scene.add(sky);
const mountains = makeMountains(mtnTex); scene.add(mountains);
const water = makeWater(renderer, paperTex, waterTex); scene.add(water);
water.material.depthWrite = false;   // things beneath the mirror (underwater kind) can be painted through it
const field = new Field();

// toon ramp for the hero: three soft bands
// crisp two-tone cel shading (shadow band a little warm-lilac via the hemisphere light)
const grad = new THREE.DataTexture(new Uint8Array([150, 150, 150, 255, 150, 150, 150, 255, 255, 255, 255, 255, 255, 255, 255, 255]), 4, 1);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const hero = new Hero();
scene.add(hero.root);
await hero.load('assets/hero.glb', grad);
await loadBoard(hero, 'assets/board.glb', grad).catch(e => console.warn('board', e));

const wake = new Wake(scene, field);
const atmos = new Atmos(scene, waterTex, PAL.haze);
// scenery uses its own random stream so the world's ramps (and the video beat sheet) stay deterministic
let seed2 = (+(Q.get('seed') || 3)) * 7919 + 13;
const rand2 = () => ((seed2 = (seed2 * 16807) % 2147483647) - 1) / 2147483646;
const scenery = new Scenery(scene, PAL.haze);
if (!Q.has('noscenery')) await scenery.load('assets/');
const ribbon = null;   // hair ribbon removed (Lovis: « extrêmement moche »)
const spray = new Spray(scene);
const threads = new Threads(scene);
const audio = new Audio();

// ------------------------------------------------------------------ post: a painted image
// render -> soft diffusion (wide low bloom, like a mist filter) -> sRGB -> brush filter (anisotropic Kuwahara,
// reused from Ombrelle) -> grade: brush mix, sun rays, pigment edges, split toning, paper, vignette, grain, fades
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(innerWidth * PR, innerHeight * PR, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.34, 0.95, 0.74);
composer.addPass(bloom);
composer.addPass(new OutputPass());
const LOOKU = { paintRadius: { value: Q.has('nopaint') ? 0 : 3.2 }, paintSharp: { value: 8 }, paintAniso: { value: 1.0 }, paintFull: { value: false } };
const paint = new PaintPass(LOOKU);
composer.addPass(paint);
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, tPaint: { value: null }, tPaper: { value: paperTex }, tMask: { value: null }, uTime: { value: 0 }, uAspect: { value: innerWidth / innerHeight },
    uRes: { value: new THREE.Vector2(innerWidth, innerHeight) },
    uLift: { value: new THREE.Vector3(0.01, 0.0, 0.0) }, uGain: { value: new THREE.Vector3(0.97, 0.9, 0.89) },
    uSat: { value: 1.08 }, uCon: { value: 1 }, uVig: { value: 0.30 }, uGrain: { value: 0.018 }, uPaper: { value: 0.09 }, uFade: { value: 0 }, uFadeC: { value: new THREE.Color(0.95, 0.9, 0.86) },
    uPaint: { value: Q.has('nopaint') ? 0 : 0.62 }, uEdge: { value: 0.55 },
    uSun: { value: new THREE.Vector3(0.5, 0.8, 1) }, uRays: { value: 0.12 },
    uShadowTint: { value: new THREE.Vector3(0.94, 0.92, 1.06) }, uHighTint: { value: new THREE.Vector3(1.04, 0.99, 0.93) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse, tPaint, tPaper, tMask; uniform float uTime, uAspect, uSat, uCon, uVig, uGrain, uPaper, uFade, uPaint, uEdge, uRays;
    uniform vec3 uLift, uGain, uFadeC, uSun, uShadowTint, uHighTint; uniform vec2 uRes; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float lum(vec3 c){ return dot(c, vec3(.299,.587,.114)); }
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      // brush: flat painted patches from the Kuwahara pass
      vec3 pc = texture2D(tPaint, vUv).rgb;
      // on her the brush and the pigment edges stay very light (Lovis: too many lines on the character)
      vec2 mp = 3.0 / uRes;
      float hm = (texture2D(tMask, vUv).r * 2.0 + texture2D(tMask, vUv + vec2(mp.x, 0.)).r + texture2D(tMask, vUv - vec2(mp.x, 0.)).r
               + texture2D(tMask, vUv + vec2(0., mp.y)).r + texture2D(tMask, vUv - vec2(0., mp.y)).r) / 6.0;
      c = mix(c, pc, uPaint * (1.0 - 0.8 * hm));
      // watercolour edges: pigment pools where the painted value changes (darker rim, never a black line)
      vec2 px = 2.0 / uRes;
      float e = abs(lum(texture2D(tPaint, vUv + vec2(px.x, 0.)).rgb) - lum(texture2D(tPaint, vUv - vec2(px.x, 0.)).rgb))
              + abs(lum(texture2D(tPaint, vUv + vec2(0., px.y)).rgb) - lum(texture2D(tPaint, vUv - vec2(0., px.y)).rgb));
      c *= 1.0 - uEdge * smoothstep(0.02, 0.18, e) * 0.35 * (1.0 - 0.9 * hm) * (1.0 - 0.7 * smoothstep(0.45, 0.8, lum(pc)));
      // soft sun rays: radial gather of the bright sky toward the sun
      if (uSun.z > 0.0) {
        vec2 d = (uSun.xy - vUv) / 18.0; vec2 q = vUv; float acc = 0.0; float wsum = 0.0;
        for (int i = 0; i < 18; i++) { q += d; vec3 sc = texture2D(tDiffuse, q).rgb; float w = 1.0 - float(i) / 18.0;
          acc += smoothstep(0.80, 1.0, lum(sc)) * w; wsum += w; }
        float fall = 1.0 - smoothstep(0.0, 0.9, length((vUv - uSun.xy) * vec2(uAspect, 1.)));
        c += vec3(1.0, 0.86, 0.72) * (acc / wsum) * uRays * fall * uSun.z;
      }
      // one grade: saturation, lift/gain, split toning (lilac shadows, peach lights)
      float l = lum(c); c = mix(vec3(l), c, uSat);
      c = max((c - 0.45) * uCon + 0.45, 0.0);   // contrast around a soft mid grey, set by the word's world
      c = c * uGain + uLift * (1. - c);
      c *= mix(uShadowTint, uHighTint, smoothstep(0.2, 0.8, l));
      // paper: two scales of grain + pigment granulation in the darks
      float p1 = texture2D(tPaper, vUv * vec2(uAspect, 1.) * 1.6).r, p2 = texture2D(tPaper, vUv * vec2(uAspect, 1.) * 4.3 + 0.37).r;
      c *= 1. - uPaper * ((0.5 - p1) * 2.0 + (0.5 - p2) * 0.8 * (1.0 - l));
      c *= 1. - uVig * smoothstep(.45, 1.1, length((vUv - .5) * vec2(uAspect * .75, 1.)));
      c += (h(vUv * 911. + fract(uTime)) - .5) * uGrain;
      c = mix(c, uFadeC, uFade);
      gl_FragColor = vec4(c, 1.);
    }`,
});
composer.addPass(grade);
grade.uniforms.tPaint.value = paint.texture;
// a soft mask of the surfer (layer 3), so the post brush stays light on her
const heroMaskRT = new THREE.WebGLRenderTarget(Math.round(innerWidth / 2), Math.round(innerHeight / 2));
const heroMaskMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
grade.uniforms.tMask.value = heroMaskRT.texture;
hero.root.traverse(o => o.layers.enable(3));
const _cc = new THREE.Color();
function renderHeroMask() {
  const lm = camera.layers.mask, bg = scene.background, ca = renderer.getClearAlpha(); renderer.getClearColor(_cc);
  camera.layers.set(3); scene.overrideMaterial = heroMaskMat; scene.background = null;
  renderer.setRenderTarget(heroMaskRT); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  renderer.setRenderTarget(null); renderer.setClearColor(_cc, ca); scene.overrideMaterial = null; scene.background = bg; camera.layers.mask = lm;
}
const smaa = new SMAAPass(innerWidth * PR, innerHeight * PR);
composer.addPass(smaa);

// ------------------------------------------------------------------ world layout
// far swells: huge soft dunes on both sides (scenery, rideable but far), and the rare ramps along the route
const ramps = [];
// no more relief on the lake (Lovis: the satin hills were ugly): a "ramp" is now only a waypoint of the route, where the
// zones are laid out and where the autopilot pops; she takes off anywhere with the ollie (hold Space, release)
function addMound(o) { const m = new Mound(o); m.mesh = null; m.born = S0.t; return m; }
const S0 = { t: 0 };
function layoutStart() {
  // the opening corridor of the video: two long pink swells framing the horizon
  addMound({ x: -150, z: -210, A: 30, Ru: 95, Rv: 320, rot: 0.12, ramp: false });
  addMound({ x: 330, z: -430, A: 26, Ru: 85, Rv: 280, rot: -0.15, ramp: false });
  addMound({ x: -420, z: -760, A: 40, Ru: 150, Rv: 360, rot: 0.5, ramp: false });
}
layoutStart();
let journeyLen = 7;     // ramps in one voyage; the ending opens after the last landing
let routeHead = new THREE.Vector3(0, 0, 0), routeDir = -Math.PI * 0.0;
function spawnRamp(first) {
  // next ramp: ahead along a lazily curving route, never close to a swell
  const prevHead = routeHead.clone();
  routeDir += (rand() - 0.5) * 0.7;
  const d = first ? (ROUTE === 'video' ? 212 : 175) : (ROUTE === "video" ? 520 : 185 + rand() * 75);
  routeHead.x += -Math.sin(routeDir) * d; routeHead.z += -Math.cos(routeDir) * d;
  // the route bends away from the big swells: they stay scenery, far on the sides
  for (let tries = 0; tries < 12; tries++) {
    const near = (m, x, z) => [[0, 0], [50, 0], [-50, 0], [0, 50], [0, -50]].some(([a, b]) => m.sample(x + a, z + b) > 0.01);
    const sw = field.mounds.find(m => !m.ramp && near(m, routeHead.x, routeHead.z));
    if (!sw) break;
    const ax = routeHead.x - sw.x, az = routeHead.z - sw.z, L = Math.hypot(ax, az) || 1;
    routeHead.x += ax / L * 60; routeHead.z += az / L * 60;
    routeDir += 0.25 * Math.sign(-(ax * Math.cos(routeDir) - az * Math.sin(routeDir)) || 1);
  }
  const lateral = first && ROUTE === 'video' ? 22 : (rand() - 0.5) * 30;
  const x = routeHead.x + Math.cos(routeDir) * lateral, z = routeHead.z - Math.sin(routeDir) * lateral;
  const A = 6.8 + rand() * 1.8, R = 21 + rand() * 4;
  // relief variety: a lone round mound (most), a long satin ridge across the route, or a pair to chain two jumps
  const kind = first || ROUTE === 'video' ? 'round' : rand() < 0.6 ? 'round' : rand() < 0.5 ? 'ridge' : 'pair';
  let m;
  if (kind === 'ridge') m = addMound({ x, z, A: A * 0.9, Ru: R * 2.1, Rv: R * 0.85, rot: routeDir, ramp: true });
  else m = addMound({ x, z, A, Ru: R * (1.35 + rand() * 0.5), Rv: R * (0.95 + rand() * 0.2), rot: routeDir + (rand() - 0.5) * 0.6, ramp: true });
  m.index = ramps.length; ramps.push(m);
  // a playful zone on the way to this ramp: a lotus melody, a garden of columns, or a stone arch to glide under
  if (!first && ROUTE !== 'video' && scenery.ready) {
    const mid = prevHead.clone().lerp(new THREE.Vector3(x, 0, z), 0.5), z3 = m.index % 3;
    const yawSeg = Math.atan2(-(x - prevHead.x), -(z - prevHead.z));
    const from = prevHead.clone().lerp(new THREE.Vector3(x, 0, z), 0.12), to = prevHead.clone().lerp(new THREE.Vector3(x, 0, z), 0.8);
    if (z3 === 1) scenery.addPillars(mid, yawSeg, rand2, field);
    if (z3 === 2) scenery.addArch(mid, yawSeg);
    scenery.addLotusLine(from, to, z3 === 0 ? 11 : 7, rand2);
  }
  if (kind === 'pair') {
    const d2 = 95 + rand() * 25;
    const m2 = addMound({ x: x - Math.sin(routeDir) * d2, z: z - Math.cos(routeDir) * d2, A: A * 0.8, Ru: R * 0.85, Rv: R * 0.85, rot: 0, ramp: true });
    m2.index = ramps.length; ramps.push(m2);
    routeHead.x -= Math.sin(routeDir) * d2; routeHead.z -= Math.cos(routeDir) * d2;
  }
  // a long framing swell beside the corridor, every other ramp (like the left bank of the video)
  if (!first && ROUTE !== 'video' && ramps.length % 3 === 0) {
    const side = rand() < 0.5 ? -1 : 1, off = 190 + rand() * 60;
    addMound({ x: x + Math.cos(routeDir) * off * side, z: z - Math.sin(routeDir) * off * side, A: 18 + rand() * 8, Ru: 55, Rv: 230, rot: routeDir, ramp: false });
  }
  // occasional far swell for scale
  if (!first && rand() < 0.15) {
    const side = rand() < 0.5 ? -1 : 1, off = 380 + rand() * 260;
    // placed beside the route ahead, never on the straight line to the next ramp
    addMound({ x: x + Math.cos(routeDir) * off * side - Math.sin(routeDir) * 120, z: z - Math.sin(routeDir) * off * side - Math.cos(routeDir) * 120, A: 22 + rand() * 18,
      Ru: 110 + rand() * 80, Rv: 260 + rand() * 160, rot: routeDir + (rand() - 0.5) * 0.8, ramp: false });
  }
  return m;
}
spawnRamp(true); spawnRamp(); spawnRamp();
function nextRamp() { return ramps.find(m => !m.done); }

// ------------------------------------------------------------------ input
const keys = new Set();
addEventListener('keydown', e => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (!keys.has(e.code)) pressed.add(e.code);
  keys.add(e.code);
  if (e.code === 'KeyM') audio.toggleMute();
  // the title: left / right choose the surfer, up / down her colours
  if (net && S.phase === 'title' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) setChar(lookOf(net.char % 3 + (e.code === 'ArrowRight' ? 1 : 2), Math.floor(net.char / 3)));
  if (net && S.phase === 'title' && (e.code === 'ArrowUp' || e.code === 'ArrowDown')) setChar(lookOf(net.char % 3, Math.floor(net.char / 3) + (e.code === 'ArrowDown' ? 1 : COLORS.length - 1)));
  startAudio();
});
addEventListener('keyup', e => { keys.delete(e.code); released.add(e.code); });
addEventListener('pointerdown', () => { startAudio(); window.__go = true; });
const pressed = new Set(), released = new Set();
let autoStreak = 0;   // worlds that came by themselves since the visitor last did anything
let net = null;       // the shared lake (created once the world exists)
for (const ev of ['keydown', 'pointerdown', 'touchstart']) addEventListener(ev, () => { autoStreak = 0; }, true);
// touch: drag left/right to carve (up = lean in), hold anywhere to crouch, release to pop; in the air a tap is a trick,
// a swipe up/down a salto, a swipe sideways a side roll
const touch = { id: null, x0: 0, y0: 0, x: 0, y: 0, t0: 0, swipe: null };
addEventListener('touchstart', e => { const t = e.changedTouches[0]; Object.assign(touch, { id: t.identifier, x0: t.clientX, y0: t.clientY, x: t.clientX, y: t.clientY, t0: performance.now(), swipe: null });
  keys.add('TouchHold'); pressed.add('TouchHold'); startAudio(); window.__go = true; if (S.phase === 'title' || (S.ending && S.t > S.endT + 7)) pressed.add('Enter'); e.preventDefault(); }, { passive: false });
addEventListener('touchmove', e => { for (const t of e.changedTouches) if (t.identifier === touch.id) { touch.x = t.clientX; touch.y = t.clientY; } e.preventDefault(); }, { passive: false });
addEventListener('touchend', e => { for (const t of e.changedTouches) if (t.identifier === touch.id) {
  const dx = touch.x - touch.x0, dy = touch.y - touch.y0;
  if (performance.now() - touch.t0 < 350 && Math.hypot(dx, dy) > 40) touch.swipe = Math.abs(dy) > Math.abs(dx) ? { y: dy < 0 ? 1 : -1, x: 0 } : { x: dx > 0 ? 1 : -1, y: 0 };
  touch.id = null; keys.delete('TouchHold'); released.add('TouchHold'); } }, { passive: false });
let padPrev = {};
function startAudio() { if (!audio.ctx) audio.init('assets/'); else if (audio.ctx.state === 'suspended') audio.ctx.resume(); }
function readInput() {
  const pad = navigator.getGamepads?.()[0];
  const ax = pad ? pad.axes[0] : 0, ay = pad ? pad.axes[1] : 0;
  const padA = !!pad?.buttons[0]?.pressed, padStart = !!pad?.buttons[9]?.pressed;
  const i = {
    x: (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0) + (Math.abs(ax) > .2 ? ax : 0),
    y: (keys.has('ArrowUp') || keys.has('KeyW') ? 1 : 0) - (keys.has('ArrowDown') || keys.has('KeyS') ? 1 : 0) - (Math.abs(ay) > .2 ? ay : 0),
    trick: keys.has('Space') || keys.has('KeyJ') || padA,
    trickDown: pressed.has('Space') || pressed.has('KeyJ') || (padA && !padPrev.a),
    trickUp: released.has('Space') || released.has('KeyJ') || (!padA && padPrev.a),
    start: pressed.has('Enter') || (padStart && !padPrev.s),
  };
  padPrev = { a: padA, s: padStart };
  if (touch.id !== null) { i.x += THREE.MathUtils.clamp((touch.x - touch.x0) / (innerWidth * 0.18), -1, 1); i.y += THREE.MathUtils.clamp((touch.y0 - touch.y) / (innerHeight * 0.25), -1, 1) * (S.grounded ? 1 : 0); }
  if (keys.has('TouchHold') && S.grounded) i.trick = true;
  if (released.has('TouchHold') && S.grounded) i.trickUp = true;
  if (!S.grounded && (released.has('TouchHold') || touch.swipe)) { i.trickDown = true; if (touch.swipe) { i.x = touch.swipe.x; i.y = touch.swipe.y; } }
  touch.swipe = null;
  if (pressed.has('Enter')) i.start = true;
  pressed.clear(); released.clear();
  i.x = THREE.MathUtils.clamp(i.x, -1, 1); i.y = THREE.MathUtils.clamp(i.y, -1, 1);
  return i;
}

// ------------------------------------------------------------------ game state
const G = 11.5;                 // gravity on the water
const G_AIR = 7.2;              // lighter in the air: airy, readable rotations
const hang = vy => 0.5 + 0.5 * Math.min(1, Math.abs(vy) / 7);   // the apex floats, like the video
const CRUISE = 15, FAST = 21, SLOW = 10;
const S = {
  phase: (Q.has('autostart') || AUTO) && !Q.has('wait') && !Q.has('titlefor') ? 'play' : 'title', t: 0, playT: 0,
  pos: new THREE.Vector3(0, 0, 0), yaw: 0, speed: CRUISE * 0.85, vy: 0, grounded: true,
  bank: 0, pitch: 0, crouch: 0, charge: 0,
  air: 0, tricks: [], trick: null, airYaw: 0,
  score: 0, pending: 0, mult: 1, kinds: new Set(), lastLand: null, landT: -9, takeoffT: -9, landed: 0,
  ending: false, endT: 0, hard: 0, carve: 0,
};
const grad2 = { x: 0, z: 0 };
const fwd = new THREE.Vector3(), right = new THREE.Vector3();

// HUD
const hud = document.getElementById('hud'), hScore = hud.querySelector('.score'), hPend = hud.querySelector('.pend'), hMult = hud.querySelector('.mult');
const title = document.getElementById('title'), again = document.getElementById('again'), hint = document.getElementById('hint');
let hudT = -1e9, hudSig = '';
function setHud() {
  const sig = S.score + '|' + S.pending + '|' + S.mult; if (sig !== hudSig && (S.score || S.pending)) hudT = performance.now(); hudSig = sig;
  hScore.textContent = S.score.toLocaleString('en-US');
  hPend.textContent = S.pending ? '+' + S.pending : ''; hPend.classList.toggle('on', S.pending > 0);
  hMult.textContent = '×' + S.mult; hMult.classList.toggle('on', S.mult > 1 && !S.grounded);
  if (net) net.pend = S.pending ? '+' + S.pending + (S.mult > 1 ? ' ×' + S.mult : '') : '';
}
function bump() { hScore.classList.remove('bump'); void hScore.offsetWidth; hScore.classList.add('bump'); }
function addScore(n) { S.score += n; if (net) net.gain(n); }

// ------------------------------------------------------------------ tricks
S.knock = new THREE.Vector3();   // the push left by a bump (m/s, fading)
const TRICKS = { spin: { dur: 0.95, axis: 'y' }, salto: { dur: 1.05, axis: 'x' }, vrille: { dur: 1.0, axis: 'z' } };
const NOTES = [1, 1.122, 1.26, 1.498, 1.682, 2];        // pentatonic chimes
function startTrick(i) {
  let kind = 'spin', dir = 1;
  if (Math.abs(i.y) > 0.4) { kind = 'salto'; dir = i.y > 0 ? 1 : -1; }
  else if (Math.abs(i.x) > 0.4) { kind = 'vrille'; dir = i.x > 0 ? 1 : -1; }
  if (timeToLand() < TRICKS[kind].dur * 0.9) return;   // too low: a small hop stays a hop
  S.trick = { kind, dir, t: 0, dur: TRICKS[kind].dur };
}
function finishTrick() {
  const k = S.trick.kind;
  if (S.kinds.size && !S.kinds.has(k)) S.mult = Math.min(3, S.mult + 1);
  S.kinds.add(k);
  S.pending += 100 * S.mult;
  S.tricks.push(k);
  audio.note('chime_a', 0.16, S.tricks.length + S.mult, -1);   // (soft, in the music's key)
  S.trick = null;
  setHud();
}

// ------------------------------------------------------------------ autopilot (route=video and ?auto)
// Writes the same input object a player would produce. Beat sheet of the video: 0-4 intro, 4-11.3 long glide with one
// slow curve, 11.3-15 climb, 15-19.4 rotation, 19.4-22.3 landing, 22.3-26 new glide, 26-30 ending.
const pilot = { held: false, did: 0 };
// On a shared lake the built-in pilot plays like a visitor: it goes for the nearest piece of light, now and then for
// another surfer (to take her points), and leaps with a figure when nothing is close.
const PL = { tgt: null, ram: null, until: 0, jumpAt: 0, ramAt: 0, held: false };
function pilotLake(i) {
  i.x = 0; i.y = 0; i.trick = false; i.trickDown = false; i.trickUp = false;
  const now = S.t;
  if (now > PL.until) {
    PL.until = now + 0.5;
    let best = null, bd = 1e9;
    for (const c of net.coins.values()) { if (c.gone) continue; const dx = c.g.position.x - S.pos.x, dz = c.g.position.z - S.pos.z, d = Math.hypot(dx, dz), ahead = (dx * fwd.x + dz * fwd.z) / (d || 1);
      const cost = d * (ahead > 0.2 ? 1 : 2.6); if (cost < bd) { bd = cost; best = c.g.position; } }
    PL.tgt = best; PL.ram = null;
    const RK = +(Q.get('ramk') || 1);   // (?ramk=0.3: a pilot who goes for the others more often, to film the bumps)
    if (!PL.ramAt) PL.ramAt = now + (12 + Math.random() * 8) * RK;
    if (now > PL.ramAt) { let o = null, od = 90; for (const r of net.others.values()) { const d = r.pos.distanceTo(S.pos); if (d < od) { od = d; o = r; } }
      if (o) { PL.ram = o; if (od < 1.75 || now > PL.ramAt + 9) PL.ramAt = now + (15 + Math.random() * 12) * RK; } else PL.ramAt = now + 5; }   // (she goes all the way to the touch)
  }
  const t = PL.ram ? PL.ram.pos : PL.tgt, near = t ? Math.hypot(t.x - S.pos.x, t.z - S.pos.z) : 99;
  if (t) { let d = Math.atan2(-(t.x - S.pos.x), -(t.z - S.pos.z)) - S.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); i.x = THREE.MathUtils.clamp(-d * 2.4, -1, 1); if (PL.ram) i.y = 1; }
  if (S.grounded) {
    if (!PL.jumpAt) PL.jumpAt = now + 8;
    if (now > PL.jumpAt && near > 38 && !PL.ram) { i.trick = true; PL.held = true; if (S.charge >= 0.95) PL.jumpAt = now + 12 + Math.random() * 9; }
    else if (PL.held) { i.trickUp = true; PL.held = false; }
  } else {
    PL.held = false;
    if (!S.trick && S.air > 0.18) { const k = ['spin', 'salto', 'vrille'][S.tricks.length];
      if (k && timeToLand() > TRICKS[k].dur + 0.12) { i.trickDown = true; i.trick = true; i.x = 0; i.y = 0; if (k === 'salto') i.y = 1; if (k === 'vrille') i.x = 1; } }
  }
  return i;
}
function autopilot(i) {
  if (net?.on && net.coins.size && !ROUTE) return pilotLake(i);
  const m = nextRamp();
  const t = S.playT;
  let aim = null;
  if (m && !S.ending) aim = new THREE.Vector3(m.x, 0, m.z);
  i.x = 0; i.y = 0; i.trick = false; i.trickDown = false; i.trickUp = false;
  if (ROUTE === 'video') {
    if (t < 4) aim = null;
    else if (t < 7.5) { i.x = 0.32; aim = null; }   // the slow curve
    if (S.landed > 0) { aim = null; i.x = t > 26 ? 0 : (t < 23 ? -0.15 : 0.1); }
  }
  if (aim) {
    const want = Math.atan2(-(aim.x - S.pos.x), -(aim.z - S.pos.z));
    let d = want - S.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    i.x = THREE.MathUtils.clamp(-d * 2.2, -1, 1);
  }
  if (S.grounded) {
    // crouch on the climb, release at the lip for the pop
    // crouch while gliding toward the waypoint, release there for the pop
    const dm = m ? Math.hypot(m.x - S.pos.x, m.z - S.pos.z) : 1e9;
    if (dm < 34 && dm > 9 && !S.ending) { i.trick = true; pilot.held = true; }
    else if (pilot.held) { i.trickUp = true; pilot.held = false; }
  } else {
    pilot.held = false;
    if (!S.trick && S.air > (ROUTE === 'video' ? 0.55 : 0.18)) {
      const plan = ROUTE === 'video' ? ['salto', 'vrille'] : ['spin', 'salto', 'vrille'];
      const k = plan[S.tricks.length];
      // only start a trick that can finish before touching down
      const tLeft = timeToLand();
      if (k && tLeft > TRICKS[k].dur + 0.12) {
        i.trickDown = true; i.trick = true; i.x = 0; i.y = 0;
        if (k === 'salto') i.y = 1; if (k === 'vrille') i.x = 1;
      }
    }
  }
  return i;
}
function timeToLand() {
  // ballistic estimate against the field
  let y = S.pos.y, vy = S.vy, x = S.pos.x, z = S.pos.z;
  for (let k = 1; k < 160; k++) {
    const dt = 1 / 25; vy -= G_AIR * hang(vy) * dt; y += vy * dt; x += fwd.x * S.speed * dt; z += fwd.z * S.speed * dt;
    if (y <= field.height(x, z)) return k * dt;
  }
  return 7;
}

// ------------------------------------------------------------------ simulation
function step(dt, i) {
  S.t += dt;
  if (S.phase === 'title') {
    // the title: she drifts slowly on the mirror, standing, the world breathing around her
    fwd.set(-Math.sin(S.yaw), 0, -Math.cos(S.yaw));
    S.pos.addScaledVector(fwd, 2.4 * dt); S.speed = 2.4; S.pos.y = 0; S.grounded = true;
    return;
  }
  if (S.phase !== 'play') return;
  S.playT += dt;
  fwd.set(-Math.sin(S.yaw), 0, -Math.cos(S.yaw));
  right.set(Math.cos(S.yaw), 0, -Math.sin(S.yaw));
  // a bump is a push that fades (never a jump of place), and surfers never pass through each other: a soft push apart
  if (S.knock.lengthSq() > 1e-5) { S.pos.addScaledVector(S.knock, dt); S.knock.multiplyScalar(Math.exp(-4.2 * dt)); }
  if (net?.on) for (const o of net.others.values()) { const dx = S.pos.x - o.pos.x, dz = S.pos.z - o.pos.z, d = Math.hypot(dx, dz);
    if (d < 1.3 && d > 1e-3 && Math.abs(S.pos.y - o.pos.y) < 1.6) { const k = (1.3 - d) * 8 * dt / d; S.pos.x += dx * k; S.pos.z += dz * k; } }
  const h0 = field.height(S.pos.x, S.pos.z, grad2);
  const slope = grad2.x * fwd.x + grad2.z * fwd.z;          // >0 = climbing

  if (S.grounded) {
    // steering: carve, banked; a hard carve bleeds a little speed and throws spray
    let steer = S.ending ? 0 : i.x; S.lastSteer = steer;
    // the ending: she straightens toward the brightest reflection (the low sun, toward -Z)
    if (S.ending) { let d = -S.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); S.yaw += d * (1 - Math.exp(-0.5 * dt)); }
    // simple and soft: the board answers at once but never with a jolt (the turn eases in and out), and it slides a
    // little toward the side asked, so placing her to the left or to the right is immediate
    S.steerIn = THREE.MathUtils.damp(S.steerIn || 0, steer, 9, dt);
    const turnRate = 1.4 * S.steerIn * (1.1 - Math.min(S.speed, 24) / 60);
    S.yaw -= turnRate * dt;
    S.pos.addScaledVector(right, S.steerIn * 2.3 * dt);
    S.carve = THREE.MathUtils.damp(S.carve, Math.abs(steer), 4, dt);
    // speed: glide toward a cruise speed; up = lean in (faster), down = sit back (slower); slopes pull
    const target = S.ending ? CRUISE * 1.15 : (i.y > 0.3 ? FAST : i.y < -0.3 ? SLOW : CRUISE);
    S.speed += (target - S.speed) * (1 - Math.exp(-0.55 * dt));
    S.speed -= slope * G * 0.45 * dt;
    S.speed -= S.carve * 0.6 * dt;
    S.speed = THREE.MathUtils.clamp(S.speed, 6, 30);
    // charge the pop while the trick button is held
    if (i.trick) S.charge = Math.min(1, S.charge + dt * 1.6); else if (!i.trickUp) S.charge = Math.max(0, S.charge - dt * 3);
    S.crouch = THREE.MathUtils.damp(S.crouch, i.trick ? 1 : 0, 6, dt);
    // move and follow the surface; leave it when it falls away faster than gravity can follow
    const px = S.pos.x + fwd.x * S.speed * dt, pz = S.pos.z + fwd.z * S.speed * dt;
    const h1 = field.height(px, pz);
    const vyS = (h1 - S.pos.y) / dt;
    const ballistic = S.pos.y + S.vy * dt - 0.5 * G * dt * dt;
    S.pos.x = px; S.pos.z = pz;
    S.vyPeak = h1 < 0.3 ? 0 : Math.max(S.vyPeak || 0, vyS);
    if (S.vyPeak > 3 && vyS < S.vyPeak * 0.42 && h1 > 2) {
      // the crest always launches; holding the button through the climb adds the big pop
      takeoff(i.trick ? S.vyPeak * 0.85 + 2.0 + 3.0 * S.charge : S.vyPeak * 0.8 + 0.6, i);
    } else if (ballistic > h1 + 0.004 && S.vy > 1.8 && S.t - S.landT > 0.4) {
      // natural lift-off only when it is a real flight (no micro-hops along a ridge spine)
      takeoff(S.vy + 0.6, i);
    } else if (i.trickUp && S.charge > 0.15) {
      // ollie / pop: works anywhere, stronger at the lip
      S.pos.y = h1; takeoff(Math.max(vyS, 0) + 4.0 + 5.4 * S.charge, i, true);
    } else {
      S.vy = vyS; S.pos.y = h1;
    }
  } else {
    // ballistic flight, gentle air steering
    S.air += dt;
    S.yaw -= 0.35 * (S.trick ? 0 : i.x) * dt;
    S.vy -= G_AIR * hang(S.vy) * dt;
    S.pos.x += fwd.x * S.speed * dt; S.pos.z += fwd.z * S.speed * dt; S.pos.y += S.vy * dt;
    if (S.trick) {
      S.trick.t += dt;
      if (i.trickDown && !S.ending) S.queued = { ...i };            // a press during a rotation chains the next one
      if (S.trick.t >= S.trick.dur) { finishTrick(); if (S.queued) { startTrick(S.queued); S.queued = null; } }
    }
    else if (i.trickDown && !S.ending) startTrick(i);
    const hh = field.height(S.pos.x, S.pos.z, grad2);
    if (S.pos.y <= hh) land(hh);
  }
  // ramps behind us are done; keep three ahead
  for (const m of ramps) if (!m.done) {
    const dx = S.pos.x - m.x, dz = S.pos.z - m.z;
    const along = dx * fwd.x + dz * fwd.z;
    if (along > m.R + 4 && (along > m.R + 40 || Math.hypot(dx, dz) > m.R + 10)) m.done = true;
  }
  // never a long empty stretch: if no ramp lies ahead within reach, one rises ahead of the surfer
  if (S.grounded && !S.ending && ROUTE !== 'video' && S.t - (S.lastRampCheck || 0) > 1) {
    S.lastRampCheck = S.t;
    const ahead = ramps.some(m => !m.done && (m.x - S.pos.x) * fwd.x + (m.z - S.pos.z) * fwd.z > 30 && Math.hypot(m.x - S.pos.x, m.z - S.pos.z) < 300);
    S.noRampT = ahead ? 0 : (S.noRampT || 0) + 1;
    if (S.noRampT > 5) { S.noRampT = 0; routeHead.copy(S.pos).addScaledVector(fwd, 30); routeDir = S.yaw; spawnRamp(); }
  }
  // keep three ramps ahead; if the route ran away (too far), bring its head back near the player
  if (ramps.filter(m => !m.done).length < 3) {
    if (Math.hypot(routeHead.x - S.pos.x, routeHead.z - S.pos.z) > 1200) { routeHead.copy(S.pos).addScaledVector(fwd, 40); routeDir = S.yaw; }
    let guard = 0; while (ramps.filter(m => !m.done).length < 3 && guard++ < 4) spawnRamp();
  }
  // forget far relief
  for (const m of field.mounds.slice()) {
    const behind = (m.x - S.pos.x) * fwd.x + (m.z - S.pos.z) * fwd.z < -m.R;
    if (Math.hypot(m.x - S.pos.x, m.z - S.pos.z) > (behind ? 900 : 2200)) { scene.remove(m.mesh); m.mesh.geometry.dispose(); field.mounds.splice(field.mounds.indexOf(m), 1); }
  }
  // the next ramp's crest glows: it shows the route
  const nr = nextRamp();
  for (const m of ramps) { m.glow = THREE.MathUtils.damp(m.glow, m === nr ? 1 : 0.15, 2, dt); if (m.mesh) m.mesh.material.uniforms.uGlow.value = m.glow; }
  S0.t = S.t;
  for (const m of field.mounds) m.mesh.material.uniforms.uFadeIn.value = m.born === 0 ? 1 : Math.min(1, (S.t - m.born) / 3);
}

function takeoff(vy, i, pop) {
  // the ramp we leave is behind us now
  S.fromRamp = false;
  for (const m of ramps) if (!m.done && m.sample(S.pos.x, S.pos.z) > 1) { m.done = true; S.fromRamp = true; }
  S.grounded = false; S.vy = vy; S.air = 0; S.tricks = []; S.kinds = new Set(); S.mult = 1; S.pending = 0; S.trick = null;
  S.charge = 0; S.takeoffT = S.t; S.queued = null;
  if (vy > 3) { audio.play('takeoff', 0.12 + Math.min(vy, 12) * 0.008, 1, 900); spray.burst(S.pos, fwd, 24, 1); }
  setHud();
}

function land(hh) {
  S.pos.y = hh; S.grounded = true; S.impact = Math.min(1, Math.max(0, -S.vy - 4) / 14);
  const shortHop = S.air < 0.35 && !S.tricks.length && !S.trick;
  // judge the landing: an unfinished rotation (not close to a full turn) or a nose-dive is clumsy
  let clean = true;
  if (S.trick) { const p = S.trick.t / S.trick.dur; if (p < 0.82) clean = false; else finishTrick(); }
  if (S.vy < -24) clean = false;
  S.trick = null;
  if (shortHop) { S.vy = 0; S.landT = S.t; S.pending = 0; S.mult = 1; setHud(); return; }   // a tiny hop: no splash, no sound
  ripple(S.pos, clean ? 1 + (S.pending ? 0.4 * S.mult : 0) : 1.4);
  if (clean && S.pending) { water.material.uniforms.uRingGlow.value = 0.24 + 0.1 * S.mult; }
  spray.burst(S.pos, fwd, clean ? 40 : 60, clean ? 1.0 : 1.4);
  spray.burst(S.pos.clone().addScaledVector(fwd, -0.8), fwd.clone().multiplyScalar(-1), 30, 0.8);
  if (clean) {
    if (S.pending) {
      addScore(S.pending); bump();
      audio.note('chime_bank', 0.2, S.mult - 1);
      wake.boost = 0.6 + 0.4 * S.mult;
    }
    audio.play('land_soft', 0.45, 1, 1600);
    S.lastLand = 'clean';
  } else {
    S.speed *= 0.82; S.hard = 1;
    audio.play('land_hard', 0.55, 1, 1800);
    S.lastLand = 'hard';
  }
  S.landT = S.t; if (S.fromRamp || S.air > 0.9) S.landed++; S.fromRamp = false;
  S.pending = 0; S.mult = 1; S.vy = 0;
  setHud();
  // the voyage: after the last ramp, ease into the ending
  // no more end of voyage: the experience never stops, the words make it change (Lovis, 9 Nov.)
}

const LIGHT = [
  { sky: [1, 1, 1], water: [1, 1, 1], haze: 0xc49a8c, gain: [0.97, 0.9, 0.89] },
  { sky: [1.12, 1.0, 0.86], water: [1.1, 0.98, 0.88], haze: 0xd6a487, gain: [1.03, 0.95, 0.86] },
  { sky: [1.1, 0.95, 0.9], water: [1.06, 0.9, 0.92], haze: 0xcf9a8e, gain: [1.03, 0.92, 0.88] },
];
const baseNear = PAL.waterNear.clone(), baseFar = PAL.waterFar.clone(), tmpC = new THREE.Color(), tmpC2 = new THREE.Color();
function applyLight(p) {
  const f = p * 2, i = Math.min(1, Math.floor(f)), t = f - i, a = LIGHT[i], b = LIGHT[i + 1];
  const mix3 = (u, v) => u.map((x, k) => x + (v[k] - x) * t);
  const sk = mix3(a.sky, b.sky), wa = mix3(a.water, b.water), gn = mix3(a.gain, b.gain);
  sky.material.uniforms.uTint.value.set(...sk);
  water.material.uniforms.uNear.value.copy(baseNear).multiply(tmpC.setRGB(...wa));
  water.material.uniforms.uFar.value.copy(baseFar).multiply(tmpC.setRGB(...wa));
  PAL.haze.copy(tmpC.set(a.haze).lerp(tmpC2.set(b.haze), t));
  grade.uniforms.uGain.value.set(...gn);
  applyNight(S.night || 0);
  applyLive(S.night || 0);
}
// night chapter: every colour of the world slides toward indigo, the wake turns to pale moonlight
const DAY = { lit: PAL.moundLit.clone(), shade: PAL.moundShade.clone(), base: PAL.moundBase.clone(), crest: PAL.crest.clone(), wake: PAL.wake.clone() };
const NIGHT = { near: new THREE.Color(0x1d1a2a), far: new THREE.Color(0x40385a), haze: new THREE.Color(0x5a5272), lit: new THREE.Color(0x6e6488),
  shade: new THREE.Color(0x2e2a40), base: new THREE.Color(0x24202f), crest: new THREE.Color(0xc8d4ff), wake: new THREE.Color(0xbfe6ff) };
const MTN_DAY = { tint: mountains.children[0].material.uniforms.uTint.value.clone(), haze: mountains.children[0].material.uniforms.uHazeC.value.clone() };
const HERO_DAY = { sky: heroUniforms.uSky.value.clone(), shade: heroUniforms.uShade.value.clone(), rim: heroUniforms.uRim.value.clone() };
Object.assign(NIGHT, { mtn: new THREE.Color(0x2c2840), heroSky: new THREE.Color(0x9da6d8), heroShade: new THREE.Color(0x7d7aa8) });
function applyNight(n) {
  sky.material.uniforms.uNight.value = n;
  if (n <= 0.001) { const mu = mountains.children[0].material.uniforms; mu.uTint.value.copy(MTN_DAY.tint); mu.uHazeC.value.copy(MTN_DAY.haze);
    heroUniforms.uSky.value.copy(HERO_DAY.sky); heroUniforms.uShade.value.copy(HERO_DAY.shade); heroUniforms.uRim.value.copy(HERO_DAY.rim);
    PAL.moundLit.copy(DAY.lit); PAL.moundShade.copy(DAY.shade); PAL.moundBase.copy(DAY.base); PAL.crest.copy(DAY.crest); PAL.wake.copy(DAY.wake); return; }
  const u = water.material.uniforms;
  u.uNear.value.lerp(NIGHT.near, n); u.uFar.value.lerp(NIGHT.far, n); PAL.haze.lerp(NIGHT.haze, n);
  PAL.moundLit.copy(DAY.lit).lerp(NIGHT.lit, n); PAL.moundShade.copy(DAY.shade).lerp(NIGHT.shade, n);
  PAL.moundBase.copy(DAY.base).lerp(NIGHT.base, n); PAL.crest.copy(DAY.crest).lerp(NIGHT.crest, n); PAL.wake.copy(DAY.wake).lerp(NIGHT.wake, n);
  grade.uniforms.uGain.value.lerp(new THREE.Vector3(0.92, 0.95, 1.08), n);
  sun.intensity = 1.55 - 0.9 * n; sun.color.setRGB(1, 0.94 - 0.1 * n, 0.88 + 0.1 * n);
  const mu = mountains.children[0].material.uniforms;
  mu.uTint.value.copy(MTN_DAY.tint).lerp(NIGHT.mtn, n); mu.uHazeC.value.copy(MTN_DAY.haze).lerp(NIGHT.haze, n);
  heroUniforms.uSky.value.copy(HERO_DAY.sky).lerp(NIGHT.heroSky, n); heroUniforms.uShade.value.copy(HERO_DAY.shade).lerp(NIGHT.heroShade, n);
  heroUniforms.uRim.value.copy(HERO_DAY.rim).lerp(NIGHT.crest, n);
  amb.intensity = 1.05 - 0.45 * n; amb.color.setRGB(0.95 - 0.35 * n, 0.85 - 0.25 * n, 0.8 + 0.1 * n);
}

// live world palette: when a generated sky arrives, every colour of the world travels toward it, in step with the sky front
const KEYS = ['hor', 'haze', 'slate', 'far', 'near', 'lit', 'shade', 'base', 'mtn', 'crest'];
const mkSet = () => Object.fromEntries(KEYS.map(k => [k, new THREE.Color()]));
const LIVE = { w: 0, first: true, k: 1, T: 8, from: mkSet(), to: mkSet(), cur: mkSet() };
const SKY_DAY = { hor: sky.material.uniforms.uHorizon.value.clone(), slate: sky.material.uniforms.uSlate.value.clone() };
function setLivePalette(p, T = 8) {
  const mix = (a, b, t) => a.clone().lerp(b, t), to = LIVE.to;
  // keep it painterly: never fully saturated, the haze always leans to the horizon band of the painting
  to.hor.copy(p.hor); to.haze.copy(mix(p.hor, p.mid, 0.3));
  to.slate.copy(mix(p.top, p.mid, 0.25).multiplyScalar(0.62));
  to.far.copy(mix(p.hor, p.mid, 0.5).multiplyScalar(0.62)); to.near.copy(mix(p.top, p.mid, 0.4).multiplyScalar(0.22));
  to.lit.copy(mix(p.hor, p.glow, 0.3).multiplyScalar(0.78)); to.shade.copy(p.mid.clone().multiplyScalar(0.45)); to.base.copy(p.mid.clone().multiplyScalar(0.5));
  to.mtn.copy(mix(p.mid, p.top, 0.3).multiplyScalar(0.7)); to.crest.copy(mix(p.glow, new THREE.Color(1, 0.9, 0.8), 0.4));
  for (const k of KEYS) LIVE.from[k].copy(LIVE.first ? to[k] : LIVE.cur[k]);
  LIVE.k = 0; LIVE.T = T;
}
function stepLive(dt) {
  if (LIVE.k >= 1) return;
  LIVE.k = Math.min(1, LIVE.k + dt / LIVE.T);
  const e = THREE.MathUtils.smootherstep(LIVE.k, 0, 1);
  for (const k of KEYS) LIVE.cur[k].copy(LIVE.from[k]).lerp(LIVE.to[k], e);
  if (LIVE.first) { LIVE.w = e; if (LIVE.k >= 1) LIVE.first = false; }
}
function applyLive(n) {
  const w = LIVE.w * (1 - n), C = LIVE.cur; if (w <= 0.001) { if (n <= 0.001) { sky.material.uniforms.uHorizon.value.copy(SKY_DAY.hor); sky.material.uniforms.uSlate.value.copy(SKY_DAY.slate); } return; }
  const su = sky.material.uniforms, wu = water.material.uniforms;
  su.uHorizon.value.copy(SKY_DAY.hor).lerp(C.hor, w); su.uSlate.value.copy(SKY_DAY.slate).lerp(C.slate, w);
  su.uTint.value.lerp(new THREE.Vector3(1, 1, 1), w);
  wu.uNear.value.lerp(C.near, w); wu.uFar.value.lerp(C.far, w); PAL.haze.lerp(C.haze, w);
  PAL.moundLit.lerp(C.lit, w); PAL.moundShade.lerp(C.shade, w); PAL.moundBase.lerp(C.base, w); PAL.crest.lerp(C.crest, w * 0.6);
  const mu = mountains.children[0].material.uniforms; mu.uTint.value.lerp(C.mtn, w); mu.uHazeC.value.lerp(C.haze, w);
  scenery.tintProps(C.lit, w);
}
// the word's world also sets the physics of the image: time of day, air, water, light, scale, density, brush.
// The fast director chooses them (0..1), each beat may shift some (night falls, mist rises); all of them glide (~10 s).
const ENV0 = { time: 0.35, mist: 0.3, saturation: 0.55, contrast: 0.4, warmth: 0.35, glow: 0.4, water: 0.75, wind: 0.25, particles: 0.4, scale: 0.45, density: 0.5, brush: 0.5, relief: 0.15 };
const ENV = { cur: { ...ENV0 }, to: { ...ENV0 }, light: new THREE.Color(0xfff0e0), lightTo: new THREE.Color(0xfff0e0), waterC: null, waterTo: null, wk: 0 };
const WARM = { hi: new THREE.Vector3(1.08, 0.99, 0.88), sh: new THREE.Vector3(0.98, 0.92, 1.02) }, COLD = { hi: new THREE.Vector3(0.95, 1.0, 1.08), sh: new THREE.Vector3(0.9, 0.95, 1.1) },
  NEUT = { hi: new THREE.Vector3(1.01, 1.0, 0.98), sh: new THREE.Vector3(0.95, 0.94, 1.04) };
function setEnv(e, partial) {
  if (!e || typeof e !== 'object') return;
  if (!partial) Object.assign(ENV.to, ENV0);
  for (const k in ENV0) { const v = +e[k]; if (Number.isFinite(v)) ENV.to[k] = THREE.MathUtils.clamp(v, k === 'warmth' ? -1 : 0, 1); }
  try { if (e.light) ENV.lightTo.set(e.light); } catch {}
  try { if (e.water_color) { ENV.waterTo = new THREE.Color(e.water_color); if (!ENV.waterC) ENV.waterC = PAL.waterFar.clone(); } else if (!partial) ENV.waterTo = null; } catch {}
  console.log('[live] env', JSON.stringify(ENV.to));
}
function applyEnv(dt) {
  const E = ENV.cur, k = 1 - Math.exp(-dt * 0.22);
  for (const key in ENV0) E[key] += (ENV.to[key] - E[key]) * k;
  ENV.light.lerp(ENV.lightTo, k);
  if (ENV.waterC) ENV.waterC.lerp(ENV.waterTo || PAL.waterFar, k);
  const dark = THREE.MathUtils.smoothstep(E.time, 0.45, 1.0), g = grade.uniforms, lerp = THREE.MathUtils.lerp;
  // light: dimmer and cooler as night comes, tinted by the world's light; her rim catches it
  const n = S.night || 0;   // (applyNight leaves the lights untouched by day: set them in full here, never compound)
  sun.intensity = (1.55 - 0.9 * n) * (1 - 0.55 * dark); sun.color.setRGB(1, 0.94 - 0.1 * n, 0.88 + 0.1 * n).lerp(ENV.light, 0.6);
  amb.intensity = (1.05 - 0.45 * n) * (1 - 0.3 * dark);
  heroUniforms.uRim.value.lerp(ENV.light, 0.35);
  // the image: saturation, contrast, warm or cold split toning, luminous bloom and rays, the weight of the brush
  g.uSat.value = 0.7 + 0.65 * E.saturation; g.uCon.value = 0.86 + 0.34 * E.contrast; g.uGain.value.multiplyScalar(1 - 0.2 * dark);
  const w = E.warmth, T = w >= 0 ? WARM : COLD, a = Math.abs(w);
  g.uHighTint.value.copy(NEUT.hi).lerp(T.hi, a); g.uShadowTint.value.copy(NEUT.sh).lerp(T.sh, a);
  const fl = wordFlash();   // the word reaches the horizon: light swells for a moment
  bloom.strength = 0.16 + 0.3 * E.glow + 0.2 * fl; g.uRays.value = 0.03 + 0.17 * E.glow + 0.08 * fl;
  PAL.wake.lerp(ENV.light, 0.35);
  g.uGain.value.multiplyScalar(1 - 0.08 * E.glow * (1 - dark));   // a luminous world must never burn to white
  if (!Q.has('nopaint')) { g.uPaint.value = 0.4 + 0.42 * E.brush; g.uEdge.value = 0.28 + 0.5 * E.brush; }
  // the air: clear to foggy (lake, hills, every painted card), the mist veils on the water
  // (mist is a low fog lying on the water, at her feet: it thickens there, and only softens the far distance a little)
  HAZE.near.value = lerp(340, 240, E.mist); HAZE.far.value = lerp(3300, 2300, E.mist); FOG.value = 0.7 + 0.4 * E.mist;
  atmos.envMist = 0.07 + 0.2 * E.mist; atmos.envA = 0.2 + 1.5 * E.particles;
  // the lake: milky to perfect mirror, tinted by the world's water colour
  const wu = water.material.uniforms; wu.uMirror.value = 0.5 + 0.65 * E.water;
  if (ENV.waterC) { wu.uNear.value.lerp(ENV.waterC.clone().multiplyScalar(0.55), 0.45); wu.uFar.value.lerp(ENV.waterC, 0.35); }
  // the world: wind, the size of things, how many
  scenery.wind = 0.4 + 3.2 * E.wind; scenery.envScale = 0.6 + 1.0 * E.scale; scenery.envDensity = 0.5 + 1.0 * E.density; WIND.value = scenery.wind;
  // the land around the lake: a thin far shore .. towering cliffs and mountains
  scenery.relief = 0.7 + 2.3 * E.relief; mountains.scale.y = 0.75 + 1.9 * E.relief;
  // every painted thing takes a little of the world's light (so the pictures belong to the same air)
  { const m = Math.max(ENV.light.r, ENV.light.g, ENV.light.b, 1e-3); LIGHTC.value.setRGB(1, 1, 1).lerp(tmpC.copy(ENV.light).multiplyScalar(1 / m), 0.45).multiplyScalar(1 - 0.12 * dark); }
  // night falls for real: the painted sky, the land band and the cloud banks darken and turn blue
  sky.material.uniforms.uTint.value.multiply(new THREE.Vector3(1 - 0.5 * dark, 1 - 0.44 * dark, 1 - 0.3 * dark));
  mountains.children[0].material.uniforms.uTint.value.multiplyScalar(1 - 0.45 * dark); mountains.children[0].material.uniforms.uDim.value = 1 - 0.68 * dark; scenery.envDark = dark;
  EMIT.value = 0.85 * dark; sky.material.uniforms.uStars.value = Math.max(0, dark - (S.night || 0));
}
// the word reaches the horizon: rings of light spread on the water around her, the old world starts to let go
// The camera opens (higher, wider, toward the sky) while the new world comes, light swells, a deep breath of sound.
const WORD = { t: -1e9, amp: 0 };
const wordOpen = () => { const t = S.t - WORD.t; return WORD.amp * smooth(t / 5) * (1 - smooth((t - 15) / 10)); };
const wordFlash = () => { const t = S.t - WORD.t; return WORD.amp * Math.exp(-Math.pow((t - 1.4) / 1.7, 2)); };
function onWord(word, auto) {
  WORD.t = S.t; WORD.amp = auto ? 0.5 : 1;
  if (auto) return;
  [0, 0.45, 0.9].forEach((d, i) => setTimeout(() => ripple(S.pos, 3.2 - i * 0.6), d * 1000));
  audio.note('chime_bank', 0.16, 0, -0.3); audio.play('takeoff', 0.12, 0.42, 520); wake.boost = 1.8;
}
scenery.atmos = atmos;
const live = new LiveWorld({ sky, scenery, getPlayer: () => ({ pos: S.pos.clone(), yaw: S.yaw }), onPalette: setLivePalette, onWord });
window.__live = live; live.onEnv = setEnv; window.__env = ENV;
// typing: each letter is one very soft note, always the same, in the key of the music (it is the music that plays); a first word typed on the title starts the journey
const TYPE_NOTES = [1, 1.122, 1.26, 1.498, 1.682, 2, 1.682, 1.498];
// (the first letter also wakes the painter, so the first pictures of her word come fast; someone who never types wakes nothing)
live.onType = n => { startAudio(); audio.note('bell', 0.028, 0, -0.4); if (n === 1 && !Q.has('nolive') && !AUTO) warm(); };
live.onSubmit = () => { autoStreak = 0; startPlay(); };
// one line at a time where the word went: the world's name, the lines of its story, who brought which word
const wn = document.getElementById('wname'), esc = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
let sayHold = 0;   // (she just arrived in a world others left: the lake first tells her whose words it is made of)
function say(text, ms = 5200, html = false) { if (!wn) return; if (html) wn.innerHTML = text; else wn.textContent = text; wn.classList.add('on'); clearTimeout(wn._t); wn._t = setTimeout(() => wn.classList.remove('on'), ms); }
live.onLine = (line, i) => { if (!line) return; setTimeout(() => say(line, 9000), Math.max(i === 0 ? 7000 : 0, sayHold - performance.now())); };
// her clothes: the colours of the surfer chosen on the title screen (three to choose from); they stay hers in every world
live.onOutfit = () => {};
// the land band changes too (crossfade in the mountains shader)
live.onLand = t => { const u = mountains.children[0].material.uniforms; if (LAND.k < 1) u.tMap.value = u.tMapB.value; u.tMapB.value = t; LAND.k = 0; };
const LAND = { k: 1 };
live.onSpec = spec => { if (spec.name && performance.now() > sayHold) say(spec.name, 6500); }; window.__scenery = scenery;
// ------------------------------------------------------------------ the shared lake: other surfers, pieces of light, bumps, the board
const PACK = +(Q.get('pack') || 30);   // metres from the group where the current starts to bring her back (full at 2.6 times that)
const TK = { spin: 1, salto: 2, vrille: 3 }, r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;
net = new Net({ scene, camera, grad, audio,
  getState: () => [r2(S.pos.x), r2(S.pos.y), r2(S.pos.z), r3(S.yaw), r2(S.speed), S.grounded ? 1 : 0, S.trick ? TK[S.trick.kind] : 0, S.trick ? r3(S.trick.t / S.trick.dur) : 0, S.trick ? S.trick.dir : 1, r3(THREE.MathUtils.clamp(S.steerSm || 0, -1, 1))],
  me: () => (S.phase === 'play' ? { pos: S.pos } : null),
  setScore: n => { if (n !== S.score) { if (n > S.score) bump(); S.score = n; setHud(); } },
  // the lake has a new world: the latest word of every surfer, fused (the same pictures, the same places for everyone)
  onWorld: (w, elapsed) => {
    if (!w.ver || !w.words?.length || Q.has('nolive')) return;
    const who = w.by !== net.pub && (net.others.get(w.by)?.label || w.byName), last = w.words[w.words.length - 1];
    // whose words the world is made of (her own: "you"; a surfer who left keeps her name)
    const names = w.words.map((_, i) => (w.ids?.[i] === net.pub ? 'you' : w.who?.[i] || '')), joined = w.words.map(x => '“' + esc(x) + '”').join('&ensp;+&ensp;');
    if (elapsed < 12000) {
      if (w.by !== net.pub) { onWord(last, false); say((who ? who + '  ·  ' : '') + '“' + last + '”'); }
      // made of several surfers' words: say so, plainly (their words joined, and who brought each), before the world's own name comes
      if (w.words.length > 1) setTimeout(() => { if (net.world.ver === w.ver) say(joined + '<small>' + names.map(esc).join('&ensp;·&ensp;') + '</small>', 6400, true); }, w.by !== net.pub ? 4200 : 1800);
    } else {
      // she arrives in a world that others left on the lake: it tells her whose words it is made of (her own word will join them)
      const by = [...new Set(names.filter(n => n && n !== 'you'))];
      sayHold = performance.now() + 10200;
      setTimeout(() => { if (net.world.ver === w.ver) say(joined + (by.length ? '<small>left on the lake by&ensp;' + by.map(esc).join('&ensp;·&ensp;') + '</small>' : ''), 7400, true); }, 2400);
    }
    autoStreak = 0;
    // (a world whose story ended before she came is told again from its beginning: everything it is made of is kept
    // by the lake, so it costs nothing, and she sees the whole of it, living loops included, not only its last moment)
    live.make(w.words.join(', '), false, { ver: w.ver, seed: w.seed, words: w.words, elapsed: elapsed > 120000 ? 0 : elapsed });
  },
  // two surfers touched: the one who came faster takes points from the other
  onRam: (e, mine, other) => {
    const at = new THREE.Vector3(e.x, 0, e.z);
    if (!mine) { if (at.distanceTo(S.pos) < 120) spray.burst(at, new THREE.Vector3(0, 1, 0), 30, 1); return; }
    const away = S.pos.clone().sub(other ? other.pos : at).setY(0); if (away.lengthSq() < 1e-4) away.set(1, 0, 0); away.normalize();
    spray.burst(at, away, 46, 1.2); ripple(at, 2.2); hudT = performance.now();
    // light and playful: the one who is bumped is pushed aside and wobbles, arms up; the one who bumps hops with a turn
    // of the board. Her place never jumps and the camera (which follows her heading) never shakes.
    if (mine < 0) { S.speed *= 0.82; S.knock.copy(away).multiplyScalar(5.4); hero.react('hit'); audio.play('land_soft', 0.5, 1.05, 1500); }
    else { S.speed = Math.min(30, S.speed + 3); wake.boost = 1.6; if (S.grounded) hero.react('win'); audio.note('chime_bank', 0.18, 2); audio.play('takeoff', 0.1, 1.2, 1200); }
  },
  onQueued: w => say('“' + w + '” will join the next world'),
  onRefused: () => say('The lake did not hear that word'),
  onClosed: () => say('The lake keeps this world until tomorrow', 7000),
  onCoin: pos => { coinN = performance.now() - coinAt > 7000 ? 0 : coinN + 1; coinAt = performance.now(); audio.note('bell', 0.075, [0, 1, 2, 4, 2, 1][coinN % 6], 0.5); spray.burst(new THREE.Vector3(pos.x, 0.9, pos.z), new THREE.Vector3(0, 1, 0), 16, 0.7); ripple(pos, 1.4); wake.boost = Math.max(wake.boost, 0.9); hudT = performance.now(); },
  // arriving on a lake where others already surf: she appears beside them, heading their way
  onJoin: d => { const o = d.players[0]; if (!o || S.playT > 6) return; const st = o[4], yaw = st[3], side = Math.random() < 0.5 ? -1 : 1;
    S.yaw = yaw; S.pos.set(st[0] + Math.cos(yaw) * 16 * side + Math.sin(yaw) * 10, 0, st[2] - Math.sin(yaw) * 16 * side + Math.cos(yaw) * 10);
    cam.yaw = yaw; cam.pos.set(S.pos.x + Math.sin(yaw) * 6, 1, S.pos.z + Math.cos(yaw) * 6); routeHead.copy(S.pos); routeDir = yaw; },
});
window.__net = net; window.__audio = audio; live.net = net; if (Q.has('solo') || ROUTE) net.off = true;
// ------------------------------------------------------------------ share the world she is in
// A quiet line, bottom right. The link is the world's postcard (the lake keeps one of each world: its words, who brought
// them, one picture); the picture is what she sees right now, with the words written under it. Nothing is sent anywhere:
// the picture is made in the page and saved by the visitor.
const shareEl = document.getElementById('share');
let snapNext = null;   // set by SAVE PICTURE: called with the canvas right after the next frame is drawn
{
  const words = () => (net.on && net.world.words?.length ? net.world.words : live.word ? [live.word] : []);
  const link = () => (Q.get('api') || location.origin) + '/w/' + net.world.ver;
  const told = (el, t) => { const t0 = el.dataset.t || (el.dataset.t = el.textContent); el.textContent = t; clearTimeout(el._t); el._t = setTimeout(() => { el.textContent = t0; shareEl.classList.remove('open'); }, 1800); };
  const picture = el => { snapNext = cv => {
    const W = cv.width, H = cv.height, u = H / 100, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'); g.drawImage(cv, 0, 0);
    const sh = g.createLinearGradient(0, H * 0.66, 0, H); sh.addColorStop(0, 'rgba(52, 26, 40, 0)'); sh.addColorStop(1, 'rgba(52, 26, 40, .5)'); g.fillStyle = sh; g.fillRect(0, H * 0.66, W, H * 0.34);
    g.textAlign = 'center'; g.fillStyle = '#fff6ec'; g.shadowColor = 'rgba(60, 28, 44, .55)'; g.shadowBlur = 1.4 * u;
    const ws = words(), t = ws.map(x => '“' + x + '”').join('  +  ');
    if (t) { let fs = 5.6 * u; g.font = `300 italic ${fs}px Cormorant, Georgia, serif`; const mw = g.measureText(t).width; if (mw > W * 0.88) { fs *= W * 0.88 / mw; g.font = `300 italic ${fs}px Cormorant, Georgia, serif`; } g.fillText(t, W / 2, H - 8.6 * u); }
    g.font = `500 ${1.45 * u}px "Helvetica Neue", Helvetica, Arial, sans-serif`; try { g.letterSpacing = `${0.5 * u}px`; } catch {} g.globalAlpha = 0.82;
    g.fillText('THE VAST HORIZON  ·  THE-VAST-HORIZON.VERCEL.APP', W / 2, H - 4.2 * u);
    c.toBlob(async b => { if (!b) return told(el, 'NOT THIS TIME');
      const name = 'the-vast-horizon_' + (ws.join('_').toLowerCase().replace(/[^a-z0-9_]+/g, '-').slice(0, 60) || 'lake') + '.jpg', f = new File([b], name, { type: 'image/jpeg' });
      // (a phone offers its own share sheet; a computer saves the file)
      if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return told(el, 'DONE'); } catch {} }
      const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); told(el, 'PICTURE SAVED'); }, 'image/jpeg', 0.93); }; };
  shareEl?.addEventListener('pointerdown', e => e.stopPropagation());
  shareEl?.addEventListener('click', e => { e.stopPropagation(); const a = e.target.dataset?.a;
    if (!a) return shareEl.classList.toggle('open');
    if (a === 'pic') return picture(e.target);
    if (a === 'book') { window.open((Q.get('api') || location.origin) + '/w', '_blank', 'noopener'); return shareEl.classList.remove('open'); }
    const t = words().map(x => '“' + x + '”').join(' + ') + ': a world made of words on The Vast Horizon.';
    if (a === 'x') { window.open('https://x.com/intent/post?text=' + encodeURIComponent(t) + '&url=' + encodeURIComponent(link()), '_blank', 'noopener'); shareEl.classList.remove('open'); }
    if (a === 'link') navigator.clipboard?.writeText(link()).then(() => told(e.target, 'LINK COPIED'), () => told(e.target, link())); });
  addEventListener('pointerdown', () => shareEl?.classList.remove('open'));
}

// The choice of a surfer (title screen): the three stand side by side on the lake, facing us, breathing; the one in the
// middle is the one chosen. A panel on the side names them and offers six colours.
const lineup = [];
function setChar(c) {
  net.setChar(c); dress(hero, net.char);
  const b = net.char % 3, k = Math.floor(net.char / 3), el = document.getElementById('chars');
  if (el) el.innerHTML = `<div class="grp"><b>SURFER</b><div class="row">${BODIES.map((x, i) => `<span class="nm${i === b ? ' sel' : ''}" data-b="${i}">${x.name}</span>`).join('')}</div></div>`
    + `<div class="grp"><b>COLOURS</b><div class="row">${COLORS.map((_, i) => { const L = CHARS[lookOf(b, i)]; return `<span class="ch${i === k ? ' sel' : ''}" data-k="${i}" style="--a:${L.top};--b:${L.pants}"><i></i></span>`; }).join('')}</div></div>`
    + `<div class="keys">← → &nbsp;SURFER &nbsp;&nbsp;·&nbsp;&nbsp; ↑ ↓ &nbsp;COLOURS</div>`;
  if (S.phase === 'title' && !AUTO) for (let i = 0; i < 2; i++) {   // the two others, beside her, in the same choice of colours
    let m = lineup[i]; if (!m) { m = lineup[i] = new Hero(); m.side = i ? -1 : 1; m.vis = 0; loadBoard(m, 'assets/board.glb', grad).catch(() => {}); scene.add(m.root); }
    dress(m, lookOf(b + 1 + i, k));
  }
}
function stepLineup(dt) {
  if (!lineup.length) return;
  const show = S.phase === 'title', rx = Math.cos(S.yaw), rz = -Math.sin(S.yaw), fx = -Math.sin(S.yaw), fz = -Math.cos(S.yaw);
  for (const m of lineup) {
    if (!m.root.parent) continue;
    m.vis = THREE.MathUtils.damp(m.vis, show && m.model ? 1 : 0, show ? 1.6 : 2.6, dt);
    if (!show && m.vis < 0.03) { scene.remove(m.root); continue; }   // (the game has begun: they have gone back into the lake)
    if (!m.model || !m.ready) continue;
    const e = m.vis * m.vis * (3 - 2 * m.vis);
    m.root.position.set(S.pos.x + rx * 1.8 * m.side - fx * 0.75, -2.1 * (1 - e), S.pos.z + rz * 1.8 * m.side - fz * 0.75);
    m.root.rotation.y = S.yaw;
    for (const n in m.w) m.w[n] = n === 'stand' ? 1 : 0;
    m.t = S.t + 3.3 * m.side; m.live = { glide: 0, air: 0, dip: 0, fall: 0, near: 0, trickP: -1 }; m.applyPose();
  }
}
setChar(net.char);
{ const el = document.getElementById('lake'); let stop = false;
  const look = () => { if (stop || S.phase !== 'title') { el?.classList.remove('on'); return; }
    net.peek().then(d => { if (!el || S.phase !== 'title') return;
      el.innerHTML = (d.n > 0 ? `${d.n} SURFER${d.n > 1 ? 'S' : ''} ON THE LAKE NOW` : 'THE LAKE IS YOURS') + (d.best?.[0]?.[0] > 0 ? `<br>BEST TODAY &nbsp;·&nbsp; ${d.best[0][1].toUpperCase()} &nbsp;·&nbsp; ${d.best[0][0].toLocaleString('en-US')}` : '');
      el.classList.add('on'); setTimeout(look, 5000); }).catch(() => { stop = true; }); };
  if (S.phase === 'title' && !Q.has('solo')) setTimeout(look, 1800); }
// is the lake awake? (its server lives on one machine: when it cannot be reached, the visitor surfs alone and is told so)
// (with nobody on the site its machine stops; the first visitor wakes it, which takes a few seconds: several tries)
const lakeAwake = async () => { for (let i = 0; i < 5; i++) { try { const r = await fetch((Q.get('api') || window.LAKE_API || '') + '/api/budget'); if (r.ok && typeof (await r.json())?.budget === 'number') return; } catch {} await new Promise(r => setTimeout(r, 3000)); } throw 0; };
if (!Q.has('solo') && !ROUTE) lakeAwake().catch(() => {
  window.__lakeAsleep = true; net.off = true; const el = document.getElementById('lake'); if (el) { el.innerHTML = 'THE LAKE IS RESTING &nbsp;·&nbsp; SURF FREELY, WORDS WILL WAKE IT SOON'; el.classList.add('on'); } });
document.getElementById('chars')?.addEventListener('pointerdown', e => { const el = e.target.closest('[data-b],[data-k]'); if (!el) return; e.stopPropagation();
  const b = el.dataset.b !== undefined ? +el.dataset.b : net.char % 3, k = el.dataset.k !== undefined ? +el.dataset.k : Math.floor(net.char / 3); setChar(lookOf(b, k)); if (audio.ready) audio.play('bell', 0.14, 0.9); });
// lotus melody, column bumps, arches
let lotusStreak = 0, lotusT = -9, coinN = 0, coinAt = -1e9;
scenery.onCollect = L => {
  lotusStreak = S.t - lotusT < 3 ? lotusStreak + 1 : 0; lotusT = S.t;
  const scale = [1, 1.122, 1.26, 1.498, 1.682, 2, 2.245, 2.52];
  audio.note('bell', 0.09, Math.min(lotusStreak, 7), 0);
  addScore(25); setHud(); wake.boost = Math.max(wake.boost, 0.5);
  spray.burst(L.mesh.position, new THREE.Vector3(0, 1, 0), 10, 0.5);
  if (L.i === L.n - 1 && lotusStreak >= L.n - 2) { addScore(100); bump(); audio.note('chime_bank', 0.16, 2); wake.boost = 1.4; ripple(S.pos, 1.6); }
};
scenery.onBump = (p, nx, nz) => {
  S.speed *= 0.8; S.knock.set(nx, 0, nz).multiplyScalar(3.8); hero.react('hit');
  audio.play('land_hard', 0.35, 0.8, 900); spray.burst(S.pos, new THREE.Vector3(nx, 0, nz), 20, 0.8);
};
scenery.onArch = a => {
  addScore(150); bump(); setHud(); audio.note('chime_bank', 0.18, 0); wake.boost = 1.6; ripple(S.pos, 2);
};
const ripples = []; let ripI = 0;
function ripple(p, strength) {
  water.material.uniforms.uRip.value[ripI % 8].set(p.x, p.z, S.t, strength);
  ripI++;
}

// ------------------------------------------------------------------ hero visuals
function updateHero(dt) {
  hero.root.position.copy(S.pos);
  hero.root.rotation.y = S.yaw;
  // bank into the carve, pitch with the slope (on the ground)
  const steer = S.grounded ? S.carve * Math.sign(-(S.yawPrev ?? S.yaw) + S.yaw || 0) : 0;
  const side = S.grounded ? Math.atan(grad2.x * right.x + grad2.z * right.z) : 0;
  S.bank = THREE.MathUtils.damp(S.bank, S.grounded ? -S.turnSign * S.carve * 0.32 - side * 0.9 : S.bank * 0.5, 5, dt);
  const slope = S.grounded ? Math.atan(grad2.x * fwd.x + grad2.z * fwd.z) : Math.atan2(S.vy, S.speed) * 0.5;
  S.pitch = THREE.MathUtils.damp(S.pitch, slope, 8, dt);
  hero.bank.rotation.set(S.pitch, 0, S.bank, 'YXZ');
  // aerial rotation: surfer and board together, eased
  hero.trick.rotation.set(0, 0, 0);
  if (S.trick) {
    const p = S.trick.t / S.trick.dur, e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    const a = e * Math.PI * 2 * S.trick.dir;
    hero.trick.position.y = 0.85;   // rotate about the body centre
    const o = new THREE.Object3D();
    if (S.trick.kind === 'spin') hero.trick.rotation.y = a;
    if (S.trick.kind === 'salto') hero.trick.rotation.x = a;
    if (S.trick.kind === 'vrille') hero.trick.rotation.z = -a;
    hero.trick.children.forEach(c => c.position.y = -0.85 + (c === hero.body ? 0.07 : 0));
  } else {
    hero.trick.position.y = 0;
    hero.trick.children.forEach(c => c.position.y = c === hero.body ? 0.07 : 0);
  }
  // pose weights
  const w = hero.w, target = { stand: 0, crouch: 0, carveL: 0, carveR: 0, arch: 0, open: 0, tuck: 0, grab: 0 };
  const intro = S.phase === 'title' || (S.playT < 3.5 && S.landed === 0 && S.speed < 20);
  if (S.phase === 'title') target.stand = 1;
  else if (!S.grounded) {
    if (S.trick) {
      // she gathers herself for the rotation and opens out of it: knees to the chest through a salto, a hand on the rail
      // through a spin or a side roll, held for the whole middle of the turn (a body that keeps its standing shape
      // while it turns reads as a statue on a pin), open arms before and after (the video's open-arm pose)
      const p = S.trick.t / S.trick.dur, hold = smooth(p / 0.2) * (1 - smooth((p - 0.72) / 0.26));
      if (S.trick.kind === 'salto') { target.tuck = hold; target.open = 1 - hold; }
      else { target.grab = hold; target.open = 1 - hold; }
    }
    else target.open = 1;
  } else if (S.ending && S.t > S.endT - 2) { target.arch = 0.7; target.stand = 0.3; }
  else if (intro) { target.stand = 1 - Math.min(1, S.playT / 3.5) ; target.crouch = 1 - target.stand; }
  else {
    // a calm glide: from time to time she rises into the arch, chest to the sky (or on ↓)
    const calm = S.carve < 0.15 && !S.crouch && field.height(S.pos.x, S.pos.z) < 0.05;
    S.calmT = calm ? (S.calmT || 0) + dt : 0;
    if (S.calmT > (S.archAt || (S.archAt = 7 + Math.random() * 5))) { S.archUntil = S.t + 3.2; S.calmT = 0; S.archAt = 8 + Math.random() * 6; }
    const archW = (S.input?.y ?? 0) < -0.3 ? 1 : (S.t < (S.archUntil || 0) && calm ? Math.sin(Math.PI * Math.min(1, (S.archUntil - S.t) / 3.2)) : 0);
    target.arch = archW;
    target.crouch = (0.7 + 0.3 * S.crouch) * (1 - archW);
    if (S.turnSign > 0) target.carveR = S.carve; else target.carveL = S.carve;
  }
  // landing absorption: knees take the impact (deeper for a heavier fall), then extend smoothly
  const lt = (S.t - S.landT) / 0.7;
  if (lt < 1) target.tuck = Math.max(target.tuck, Math.sin(Math.PI * Math.min(1, lt * 1.6 + 0.05)) * (S.lastLand === 'hard' ? 1 : 0.35 + 0.5 * (S.impact || 0)));
  if (Q.get('pose')) { for (const k in target) target[k] = 0; for (const p of Q.get('pose').split(',')) target[p] = 1; }   // debug: force poses
  for (const k in w) w[k] = THREE.MathUtils.damp(w[k], target[k], S.grounded ? 7 : 11, dt);   // (in the air her body answers faster)
  hero.t = S.t;
  S.steerSm = THREE.MathUtils.damp(S.steerSm || 0, S.grounded ? (S.lastSteer || 0) : 0, 3, dt);
  hero.live = {
    glide: S.grounded && S.phase === 'play' ? Math.min(1, S.speed / CRUISE) * (1 - 0.6 * S.carve) : 0,
    air: S.grounded ? 0 : Math.min(1, S.air * 2) * (S.trick ? 0.3 : 1),
    fall: S.grounded || S.trick ? 0 : THREE.MathUtils.clamp(-S.vy / 8, 0, 1),
    steer: S.grounded ? THREE.MathUtils.clamp(S.steerSm || 0, -1, 1) : 0,
    trickP: S.trick ? S.trick.t / S.trick.dur : -1, trickKind: S.trick ? S.trick.kind : '', trickDir: S.trick ? S.trick.dir : 1,
    near: S.grounded ? 0 : THREE.MathUtils.clamp(1 - (S.pos.y - field.height(S.pos.x, S.pos.z)) / 3, 0, 1),
    dip: S.t - S.landT < 0.9 ? Math.sin(Math.PI * Math.min(1, (S.t - S.landT) / 0.9)) * (0.4 + 0.6 * (S.impact || 0)) : 0,
  };
  hero.wind.value.x = THREE.MathUtils.damp(hero.wind.value.x, 0.25 + S.speed / 22 + (S.grounded ? 0 : 0.6), 3, dt);
  hero.wind.value.w = S.t;
  if (Q.has('still')) hero.live = { glide: 0, air: 0, dip: 0, fall: 0, near: 0, trickP: -1 };
  hero.applyPose();
  // a clumsy landing wobbles
  if (S.hard > 0) { S.hard = Math.max(0, S.hard - dt * 1.4); hero.bank.rotation.z += Math.sin(S.t * 9.5) * 0.09 * S.hard * S.hard; }   // (a slow sway, not a shiver)
}

// ------------------------------------------------------------------ camera
// Modes blend through damped parameters (distance, height, side angle, look height), never through positions.
const cam = { dist: 6.5, height: 1.0, side: 0, look: 1.9, fov: 40, yaw: 0, pos: new THREE.Vector3(0, 1.2, 7), target: new THREE.Vector3() };
// mouse: drag to orbit around her, wheel to come closer; let go and the camera drifts back to its framing
const orbit = { yaw: 0, pitch: 0, zoom: 1, down: false, lastT: -99, px: 0, py: 0 };
addEventListener('pointerdown', e => { orbit.down = true; orbit.px = e.clientX; orbit.py = e.clientY; });
addEventListener('pointerup', () => { orbit.down = false; orbit.lastT = performance.now(); });
addEventListener('pointercancel', () => { orbit.down = false; });
addEventListener('pointermove', e => {
  if (!orbit.down) return;
  orbit.yaw -= (e.clientX - orbit.px) * 0.006; orbit.pitch = THREE.MathUtils.clamp(orbit.pitch + (e.clientY - orbit.py) * 0.012, -0.3, 4);
  orbit.px = e.clientX; orbit.py = e.clientY; orbit.lastT = performance.now();
});
addEventListener('wheel', e => { orbit.zoom = THREE.MathUtils.clamp(orbit.zoom * Math.exp(e.deltaY * 0.0012), 0.55, 2.2); orbit.lastT = performance.now(); }, { passive: true });
function updateCamera(dt) {
  orbit.yaw = Math.atan2(Math.sin(orbit.yaw), Math.cos(orbit.yaw));   // always the shortest way around
  if (!orbit.down && performance.now() - orbit.lastT > 3500) {
    orbit.yaw = THREE.MathUtils.damp(orbit.yaw, 0, 0.6, dt); orbit.pitch = THREE.MathUtils.damp(orbit.pitch, 0, 0.6, dt); orbit.zoom = THREE.MathUtils.damp(orbit.zoom, 1, 0.6, dt);
  }
  // a slow drift around her on long glides (never static), wider 3/4 framing as in the video
  // low, close to the board, aimed above her head: the sky (where the word plays out) fills most of the frame
  // close to her feet, almost on the water, looking slightly up: her figure against the sky. Left alone, the camera
  // circles her very slowly at the height of her legs (a long breathing orbit), never still, never fast
  // The camera stays behind her, a little to one side and a little above the water, so that left is left and right is
  // right, and the lake ahead (the others, the lights) is in view. (?drift: the old slow circling, for a contemplative take.)
  const dk = Q.has('drift') ? 1 : 0.13, drift = (Math.sin(S.t * 0.052) * 1.15 + Math.sin(S.t * 0.019 + 0.7) * 0.5) * dk;
  let dist = (Q.has('drift') ? 3.5 : 5.0) + Math.sin(S.t * 0.07 + 1.1) * 0.3, height = Q.has('drift') ? 0.3 : 0.7, side = (Q.has('drift') ? 0.45 : 0.3) + drift, look = 1.2, fov = 50, lookAhead = 0.6;
  const sinceLand = S.t - S.landT, sinceTake = S.t - S.takeoffT;
  if (S.phase === "title") { dist = 8.3; height = 0.95; look = 2.0; side = Math.PI - 0.3 + Math.sin(S.t * 0.06) * 0.08; lookAhead = 0; fov = 36; }   // the three surfers, facing us
  else if (S.playT < 4 && S.landed === 0) {
    const k = smooth((S.playT - 1.2) / 3.2);
    dist = 6.5 - 1.5 * k; height = 0.8 - 0.1 * k; look = 4.0 - 2.8 * k; lookAhead = 12 - 11.4 * k;
  }
  if (!S.grounded || sinceLand < (ROUTE === 'video' ? 6.5 : 1.8)) {
    // the trick reads from the side, against the sky
    const k = !S.grounded ? smooth(Math.min(1, (S.t - S.takeoffT) / 0.6)) : smooth(1 - Math.max(0, sinceLand - (ROUTE === 'video' ? 4.5 : 0.4)) / 1.4);
    dist = THREE.MathUtils.lerp(dist, S.grounded ? 3.8 : 4.4, k); height = THREE.MathUtils.lerp(height, S.grounded ? 0.32 : 0.2, k);
    side = THREE.MathUtils.lerp(side, ROUTE === 'video' ? 1.25 * cam.sideSign : side * 0.6 + 0.5, k); look = THREE.MathUtils.lerp(look, S.grounded ? 1.15 : 1.2, k);
    lookAhead = THREE.MathUtils.lerp(lookAhead, 0, k); fov = THREE.MathUtils.lerp(fov, 48, k);
  } else {
    // pick the side from which the trick is seen against the calm slate sky, not into the sun glow
    // camera at angle a looks along -(sin a, cos a); the sun is toward -Z (view dir z < 0 means facing it)
    // her chest faces the board's right side: the camera goes there, so the face and the trick read
    cam.sideSign = 1;
  }
  if (S.ending && S.t > S.endT) {
    const k = smooth(Math.min(1, (S.t - S.endT) / 5));
    dist = THREE.MathUtils.lerp(dist, 13, k); height = THREE.MathUtils.lerp(height, 1.0, k); side = THREE.MathUtils.lerp(side, 0, k);
    look = THREE.MathUtils.lerp(look, 8.5, k); lookAhead = THREE.MathUtils.lerp(lookAhead, 22, k); fov = THREE.MathUtils.lerp(fov, 42, k);
  }
  fov += Math.max(0, S.speed - CRUISE) * 0.35;
  { const k = S.phase === 'play' ? wordOpen() : 0; dist += 2.6 * k; height += 0.9 * k; look += 0.9 * k; fov += 5 * k; }   // a word was sent: the frame opens on the sky
  const r = 1 - Math.exp(-dt * 1.4);
  cam.dist += (dist - cam.dist) * r; cam.height += (height - cam.height) * r; cam.side += (side - cam.side) * (1 - Math.exp(-dt * (S.phase === 'play' && S.playT < 3.5 ? 2.0 : S.grounded ? 0.9 : 1.6)));   // (the game begins: the camera comes round behind her)
  cam.look += (look - cam.look) * r; cam.fov += (fov - cam.fov) * r;
  cam.lookAhead = (cam.lookAhead ?? lookAhead) + (lookAhead - (cam.lookAhead ?? lookAhead)) * r;
  let dy = S.yaw - cam.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  cam.yaw += dy * (1 - Math.exp(-dt * (S.grounded ? 3.4 : 0.6)));
  cam.lead = THREE.MathUtils.damp(cam.lead || 0, S.grounded && !S.ending ? S.turnSign * S.carve * (Q.has('drift') ? 0.6 : 0.2) : 0, 1.2, dt);
  const a = cam.yaw + cam.side + cam.lead + orbit.yaw;
  const base = S.grounded ? S.pos.y : S.pos.y * 0.92 + field.height(S.pos.x, S.pos.z) * 0.08;
  const want = new THREE.Vector3(S.pos.x + Math.sin(a) * cam.dist * orbit.zoom, base + cam.height + orbit.pitch * orbit.zoom, S.pos.z + Math.cos(a) * cam.dist * orbit.zoom);
  // she is followed at her speed (the camera does not fall far behind when she goes fast: she stays close in the frame)
  if (!Q.has('drift') && S.phase === 'play') { const ff = 0.8 / (orbit.down ? 10 : S.grounded ? 3.5 : 5); want.x += -Math.sin(S.yaw) * S.speed * ff; want.z += -Math.cos(S.yaw) * S.speed * ff; }
  // never under the water or inside a mound
  want.y = Math.max(want.y, field.height(want.x, want.z) + 0.22);
  // keep the line of sight over the relief: no mound between the camera and the surfer
  for (let k = 1; k < 6; k++) {
    const f = k / 6, x = want.x + (S.pos.x - want.x) * f, z = want.z + (S.pos.z - want.z) * f;
    const yLine = want.y + (S.pos.y + 1 - want.y) * f, h = field.height(x, z) + 0.5;
    if (h > yLine) want.y += (h - yLine) / (1 - f);
  }
  cam.pos.lerp(want, 1 - Math.exp(-dt * (orbit.down ? 10 : S.grounded ? 3.5 : 5)));   // under the hand the camera follows closely (no swimming lag)
  camera.position.copy(cam.pos);
  const fx = -Math.sin(cam.yaw + orbit.yaw), fz = -Math.cos(cam.yaw + orbit.yaw);
  // in the air the aim stays a little toward the water, so the horizon and the mountains stay in the frame
  const aimY = S.pos.y;
  const la = cam.lookAhead * Math.max(0, 1 - Math.abs(orbit.yaw) * 1.5);   // while orbiting, the aim comes back onto her
  cam.target.set(S.pos.x + fx * la, aimY + cam.look * (1 - 0.35 * Math.min(1, Math.abs(orbit.yaw))), S.pos.z + fz * la);
  camera.lookAt(cam.target);
  // a film's camera (dev/trailer_*.mjs): placed by the scenario, shot by shot ({ pos, target, fov, roll })
  const ov = window.__game?.camOverride, c = ov && ov(S, dt);
  if (c) { camera.position.copy(c.pos); camera.lookAt(c.target); if (c.roll) camera.rotateZ(c.roll); if (c.fov) cam.fov = c.fov; }
  // hero light in view space (the painted toon works in view space, like Heraclos)
  camera.updateMatrixWorld();
  heroUniforms.uSunView.value.copy(HERO_SUN).transformDirection(camera.matrixWorldInverse);
  heroUniforms.uUpView.value.set(0, 1, 0).transformDirection(camera.matrixWorldInverse);
  heroUniforms.uHaze.value.copy(PAL.haze);
  if (Math.abs(camera.fov - cam.fov) > 0.01) { camera.fov = cam.fov; camera.updateProjectionMatrix(); }
}
const HERO_SUN = new THREE.Vector3(-0.35, 0.55, -0.75).normalize();   // low warm key light from the sun side
const smooth = x => { x = THREE.MathUtils.clamp(x, 0, 1); return x * x * (3 - 2 * x); };
cam.sideSign = -1;

// ------------------------------------------------------------------ frame
let last = performance.now(), frames = 0, fpsT = 0, fps = 60;
S.turnSign = 0;
const AT = +(Q.get('at') || 0), FREEZE = Q.has('freeze');
function frame(now) {
  requestAnimationFrame(frame);
  try {
    let dt = VT ? 1 / 60 : Math.min(Math.max((now - last) / 1000, 0), 1 / 20);
    last = now;
    frames++; fpsT += dt; if (fpsT > 1) { fps = frames / fpsT; frames = 0; fpsT = 0; }
    // fast-forward to ?at=seconds (simulation only), then optionally freeze there for side-by-side shots
    if (AT && S.playT < AT - 1e-6) { let n = 0; while (S.playT < AT - 1 / 120 && n++ < 900) tick(1 / 60, false); if (S.playT < AT - 1 / 120) return; }
    if (FREEZE && AT && S.playT >= AT - 1 / 120) dt = 0;
    tick(dt, true);
  } catch (e) { console.error(e); }
}
function startPlay() {
  if (S.phase !== 'title') return;
  S.phase = 'play'; S.playT = 0; title.classList.remove('show'); title.classList.add('off'); document.body.classList.remove('title'); startAudio();
  if (!Q.has('solo') && !ROUTE) net.start();
  if (!AUTO || Q.has('wait') || Q.has('titlefor')) { hint.classList.add('on'); setTimeout(() => hint.classList.remove('on'), 11000); }
}
function tick(dt, render) {
  {
    let i = readInput();
    const titleFor = +(Q.get('titlefor') || 0);
    if (S.phase === 'title' && (titleFor ? S.t > titleFor : (i.start || i.trickDown || (Q.has('wait') && window.__go)))) startPlay();
    if (S.ending && S.t > S.endT + 7 && i.start) { S.ending = false; S.chapter = (S.chapter || 0) + 1; S.chapterStart = S.landed; if (!Q.has('nolive')) live.auto(); journeyLen = S.landed + 7; again.classList.remove('on'); hud.classList.remove('final'); title.classList.remove('show', 'small'); title.classList.add('off'); }
    if (AUTO && S.phase === 'play') i = autopilot(i);
    // a soft current keeps the surfers of a shared lake together: far from the others, the board leans back toward them
    if (net.on && net.n > 1 && net.group && S.phase === 'play' && S.grounded) {
      const dx = net.group[0] - S.pos.x, dz = net.group[1] - S.pos.z, pk = Q.get('pack') ? PACK : (net.pack || PACK), k = THREE.MathUtils.smoothstep(Math.hypot(dx, dz), pk, pk * 2.6);
      if (k > 0) { let dd = Math.atan2(-dx, -dz) - S.yaw; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); i.x = THREE.MathUtils.clamp(i.x * (1 - k) + THREE.MathUtils.clamp(-dd * 1.8, -1, 1) * k, -1, 1); }
    }
    if (ROUTE === 'video' && !S.ending && S.playT > 25.5) { S.ending = true; S.endT = S.t; }
    // fixed substeps for a stable surface follow
    S.input = i;
    const n = dt > 0 ? Math.ceil(dt / (1 / 240)) : 0;
    const yaw0 = S.yaw;
    for (let k = 0; k < n; k++) step(dt / n, k === 0 ? i : { ...i, trickDown: false, trickUp: false, start: false });
    const dyaw = S.yaw - yaw0;
    S.turnSign = THREE.MathUtils.damp(S.turnSign, Math.abs(dyaw) > 1e-5 ? Math.sign(-dyaw) : 0, 3, dt);
    updateHero(dt);
    updateCamera(dt);
    net.show = S.phase === 'play' && !Q.has('noboard') && (net.n > 1 || S.pending > 0 || performance.now() - hudT < 7000);
    net.myYaw = S.yaw; net.packR = (Q.get('pack') ? PACK : (net.pack || PACK)) * 2.6;
    net.update(dt); stepLineup(dt);
    // world follows the player: water plane, sky, mountains at infinity
    water.position.x = S.pos.x; water.position.z = S.pos.z;
    sky.position.copy(camera.position);
    mountains.position.set(camera.position.x, 0, camera.position.z);
    { const e = camera.matrixWorld.elements; water.material.uniforms.uRight.value.set(e[0], e[2]); }
    water.material.uniforms.uTime.value = S.t;
    water.material.uniforms.uRingGlow.value = Math.max(0.18, water.material.uniforms.uRingGlow.value - dt * 0.15);
    water.material.uniforms.uPath.value = THREE.MathUtils.damp(water.material.uniforms.uPath.value, S.ending ? 1.6 : 0.6, 0.8, dt);
    moundUniforms.uTime.value = S.t;
    // the voyage changes the light: dawn peach -> warm gold (mid) -> rosy dusk at the ending
    const prog = S.ending ? 1 : Math.min(1, (S.landed - (S.chapterStart || 0)) / 7);
    S.night = THREE.MathUtils.damp(S.night || 0, Q.has('night') ? 1 : (S.chapter || 0) % 2, 0.18, dt);
    S.light = THREE.MathUtils.damp(S.light ?? prog, prog, 0.25, dt);
    stepLive(dt); live.tick(S.phase === 'play');
    if (LAND.k < 1) { LAND.k = Math.min(1, LAND.k + dt / 9); const u = mountains.children[0].material.uniforms; u.uMixL.value = THREE.MathUtils.smootherstep(LAND.k, 0, 1); if (LAND.k >= 1) { u.tMap.value = u.tMapB.value; u.uMixL.value = 0; } }
    // the world keeps changing by itself, slowly: a new generated world every ~100 s of play (a typed word resets the clock)
    // (only while someone is there: after three worlds without any key or pointer, it waits, so an open tab never keeps generating)
    if (S.phase === 'play' && !Q.has('nolive') && !Q.has('route') && autoStreak < 3 && performance.now() - (live.lastAt ?? (live.lastAt = performance.now())) > 130000) { autoStreak++; live.auto(); }
    live.update(dt);
    applyLight(S.light); applyEnv(dt);
    // wake + spray + audio
    const onWater = S.grounded && S.phase === 'play';
    wake.update(dt, S.t, S.pos, fwd, right, onWater, S.speed);
    spray.update(dt);
    threads.update(dt, onWater, S.pos, fwd, right, S.speed, S.carve, THREE.MathUtils.clamp(S.steerSm || 0, -1, 1));
    atmos.update(dt, S.pos, S.yaw, S.night || 0);
    if (ROUTE !== 'video' && S.phase === 'play') scenery.spawnTick(S.speed * dt, S.pos, S.yaw, rand2);
    scenery.update(dt, S.pos, S.yaw, fwd, camera.position, S.night || 0, S.grounded, S.pos.y - field.height(S.pos.x, S.pos.z));
    if (ribbon && hero.bones.Head && dt > 0) {
      // tied at the back of her head
      const hq = new THREE.Quaternion(); hero.model.getWorldQuaternion(hq);
      const anchor = hero.bones.Head.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.13, -0.09).applyQuaternion(hq));
      const vel = fwd.clone().multiplyScalar(S.phase === 'title' ? 2.4 : S.speed).add(new THREE.Vector3(0, S.grounded ? 0 : S.vy * 0.25, 0)).add(new THREE.Vector3(1.2, 0, 0.6));
      ribbon.mesh.material.uniforms.uHaze.value.copy(PAL.haze);
      ribbon.update(dt, anchor, vel, camera.position, S.t);
    }
    if (onWater && S.carve > 0.55 && S.turnSign > 0.3 && hero.bones.LeftHand && Math.random() < dt * 14) {
      const hp = hero.bones.LeftHand.getWorldPosition(new THREE.Vector3());
      if (hp.y - S.pos.y < 0.75) spray.burst(new THREE.Vector3(hp.x, S.pos.y, hp.z), fwd.clone().multiplyScalar(-1), 3, 0.35);
    }
    if (onWater && S.carve > 0.6 && Math.random() < dt * 10) spray.burst(S.pos.clone().addScaledVector(right, S.turnSign * 0.3), right.clone().multiplyScalar(-S.turnSign), 2, 0.5);
    if (audio.ready) {
      audio.level('water_loop', onWater ? 0.16 + S.speed * 0.01 : 0.02);
      audio.cutoff('water_loop', 420 + S.speed * 32 + S.carve * 500);
      audio.level('air_shimmer', Math.max(S.grounded ? 0 : Math.min(1, S.air * 1.5) * (0.22 + 0.08 * S.mult), 0.14 * wordFlash()), S.grounded ? 0.25 : 0.5);
      audio.cutoff('air_shimmer', 6000);
      audio.cutoff('wind_loop', 500 + S.speed * 25 + (S.grounded ? 0 : 900));
      audio.level('wind_loop', 0.08 + (S.grounded ? 0 : 0.18) + S.speed * 0.006);
      const nm = Math.max(S.night || 0, THREE.MathUtils.smoothstep(ENV.cur.time, 0.58, 0.9));   // night in the word's world brings the night theme
      audio.musicTick(dt, nm, Q.has('nomusic') ? 0 : S.phase === 'play' ? 0.42 : 0.3);
      if (onWater && S.carve > 0.7 && !S.carveSnd) { audio.play('carve', 0.25); S.carveSnd = true; }
      if (S.carve < 0.3) S.carveSnd = false;
    }
    if (S.ending && S.t > S.endT + 2) { hud.classList.add('final'); }
    if (S.ending && S.t > S.endT + 7) again.classList.add('on');
    if (S.ending && S.t > S.endT + 3.5 && !title.classList.contains('show') && !AUTO) { title.classList.remove('off'); title.classList.add('small', 'show'); }
    hud.style.opacity = S.phase === 'play' && !net.on && (S.pending > 0 || performance.now() - hudT < 6000 || S.ending) ? 1 : 0;
    grade.uniforms.uTime.value = S.t;
    grade.uniforms.uFade.value = Math.max(0, grade.uniforms.uFade.value - dt / 2.6);
    { const sp = camera.position.clone().addScaledVector(new THREE.Vector3(-0.25, 0.36, -0.9).normalize(), 1000).project(camera);
      const vis = sp.z < 1 ? THREE.MathUtils.clamp(1.4 - Math.max(Math.abs(sp.x), Math.abs(sp.y)) * 0.6, 0, 1) : 0;
      grade.uniforms.uSun.value.set(sp.x * 0.5 + 0.5, sp.y * 0.5 + 0.5, vis * (1 - (S.night || 0))); }
    if (render) { renderHeroMask(); composer.render(); if (snapNext) { const f = snapNext; snapNext = null; try { f(renderer.domElement); } catch (e) { console.warn('picture', e); } } adaptResolution(dt); }
    if (shareEl) { const lake = !!(net.on && net.world.card && net.world.words?.length); shareEl.classList.toggle('lake', lake); shareEl.classList.toggle('on', S.phase === 'play' && !Q.has('film') && (lake || !!live.word)); }
  }
}

function sizeReflection() { water.getRenderTarget().setSize(Math.round(innerWidth * 0.55), Math.round(innerHeight * 0.55)); }
sizeReflection();
// adaptive resolution: start supersampled, step down while the frame rate stays under ~52 fps
let prNow = PR, prT = 0, prFrames = 0;
function adaptResolution(dt) {
  if (Q.get('pr')) return;
  prT += dt; prFrames++;
  if (prT < 2.5) return;
  const f = prFrames / prT; prT = 0; prFrames = 0;
  const next = f < 52 ? Math.max(1, prNow - 0.25) : (f > 59 && prNow < PR ? prNow : prNow);
  if (next !== prNow) { prNow = next; renderer.setPixelRatio(prNow); composer.setPixelRatio(prNow); composer.setSize(innerWidth, innerHeight); }
}
addEventListener('resize', () => {
  sizeReflection();
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight);
  heroMaskRT.setSize(Math.round(innerWidth / 2), Math.round(innerHeight / 2));
  grade.uniforms.uAspect.value = innerWidth / innerHeight; grade.uniforms.uRes.value.set(innerWidth, innerHeight);
});
if (S.phase === 'play') { title.classList.add('off'); if (!Q.has('solo') && !ROUTE) net.start(); }
else { document.body.classList.add('title'); setTimeout(() => title.classList.add('show'), 1400); cam.side = Math.PI - 0.3; cam.dist = 8.3; cam.height = 0.95; cam.look = 2.0; cam.fov = 36; }
// the world appears out of the paper
grade.uniforms.uFade.value = 1;
if (AUTO && !Q.has('wait') && !Q.has('titlefor')) { title.style.transition = 'none'; title.classList.add('off'); }
setHud();
// ?film: the experience only (no score, no controls hint) for the presentation capture
if (Q.has('film')) for (const id of ['hud', 'hint']) document.getElementById(id).style.display = 'none';
// ?clean: the picture alone (no interface at all), for the beauty shots of the presentation film
if (Q.has('clean')) { const st = document.createElement('style'); st.textContent = '#hud,#hint,#board,#word,#mic,#wname,#toast,#chars,#lake,#radar,#again,#share,.plab{display:none!important}'; document.head.appendChild(st); }
requestAnimationFrame(frame);

window.__game = {
  get state() {
    return { phase: S.phase, t: S.t, playT: S.playT, x: S.pos.x, y: S.pos.y, z: S.pos.z, yaw: S.yaw, speed: S.speed, vy: S.vy,
      grounded: S.grounded, air: S.air, trick: S.trick?.kind || null, tricks: S.tricks.slice(), score: S.score, pending: S.pending,
      mult: S.mult, landed: S.landed, lastLand: S.lastLand, ending: S.ending, fps,
      nextRamp: (() => { const m = nextRamp(); return m ? { x: m.x, z: m.z, R: m.R, A: m.A } : null; })(),
      height: field.height(S.pos.x, S.pos.z) };
  },
  hero, scene, camera, S, field, tick, renderer, cam, orbit, get pr() { return prNow; },
};
