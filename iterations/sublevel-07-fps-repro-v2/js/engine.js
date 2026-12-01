import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PI, TAU, clamp, lerp, sstep, mulberry, WORLD_W, RX, RZ } from './config.js';

export { THREE, RoundedBoxGeometry, mergeGeometries };
export const V3 = THREE.Vector3;
export const $ = id => document.getElementById(id);
export const URLP = new URLSearchParams(location.search);

export const R = mulberry(20261110);
export const rr = (a, b) => a + (b - a) * R();

/* ───────────────────────── Deterministic Value Noise & FBM ───────────────────────── */
const PERM = new Uint8Array(512), VAL = new Float32Array(256);
{
  const r = mulberry(7);
  for (let i = 0; i < 256; i++) { PERM[i] = i; VAL[i] = r(); }
  for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0; const tmp = PERM[i]; PERM[i] = PERM[j]; PERM[j] = tmp; }
  for (let i = 0; i < 256; i++) PERM[i + 256] = PERM[i];
}
export function vn(x, y, px, py, s) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const x0 = ((xi % px) + px) % px, x1 = (x0 + 1) % px, y0 = ((yi % py) + py) % py, y1 = (y0 + 1) % py;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = VAL[PERM[(PERM[x0 & 255] + y0 + s) & 255]], b = VAL[PERM[(PERM[x1 & 255] + y0 + s) & 255]];
  const c = VAL[PERM[(PERM[x0 & 255] + y1 + s) & 255]], d = VAL[PERM[(PERM[x1 & 255] + y1 + s) & 255]];
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(u, v, oct, px, py, s = 0) {
  let a = 0.5, sum = 0, n = 0;
  for (let i = 0; i < oct; i++) {
    sum += a * vn(u * px, v * py, px, py, s + i * 19);
    n += a; a *= 0.5; px *= 2; py *= 2;
    if (px > 256 || py > 256) break;
  }
  return sum / n;
}

/* ───────────────────────── Renderer & Scene ───────────────────────── */
export const canvas = $('c');
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
export const gl = renderer.getContext();
const dbgInfo = gl.getExtension('WEBGL_debug_renderer_info');
export const GPU = dbgInfo ? gl.getParameter(dbgInfo.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
export const SOFT = /swiftshader|llvmpipe|software/i.test(GPU);
export const prFor = () => URLP.has('pr')
  ? parseFloat(URLP.get('pr'))
  : Math.min(window.devicePixelRatio || 1, 1.5, Math.max(0.75, Math.sqrt(2.9e6 / Math.max(1, innerWidth * innerHeight))));
export let PR = prFor();

renderer.setPixelRatio(PR);
renderer.setSize(innerWidth, innerHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
export const MAXA = Math.min(8, renderer.capabilities.getMaxAnisotropy());

export const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05080b);
scene.fog = new THREE.FogExp2(0x0a1016, 0.0165);
export const camera = new THREE.PerspectiveCamera(74, innerWidth / innerHeight, 0.03, 95);
camera.rotation.order = 'YXZ';
camera.layers.enable(1);
scene.add(camera);

/* ───────────────────────── Paired noAO Registry (Leak-Free) ───────────────────────── */
export const noAO = [];
export function addNoAO(...objs) {
  for (const o of objs) {
    if (o && !noAO.includes(o)) noAO.push(o);
  }
}
export function removeNoAO(...objs) {
  for (const o of objs) {
    const idx = noAO.indexOf(o);
    if (idx >= 0) noAO.splice(idx, 1);
  }
}

/* ───────────────────────── Procedural PBR Textures & Materials ───────────────────────── */
export function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
export function texFrom(c, srgb, repeat = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = MAXA;
  return t;
}
export function pbr(N, fn, ns = 2) {
  const H = new Float32Array(N * N), ca = mkCanvas(N, N), co = mkCanvas(N, N), cn = mkCanvas(N, N);
  const xa = ca.getContext('2d'), xo = co.getContext('2d'), xn = cn.getContext('2d');
  const ia = xa.createImageData(N, N), io = xo.createImageData(N, N), im = xn.createImageData(N, N);
  const o = { h: 0.5, r: 0.5, g: 0.5, b: 0.5, rough: 0.5, metal: 0 };
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) {
    fn(x / N, y / N, o, x, y); H[i] = o.h; const j = i * 4;
    ia.data[j] = o.r * 255; ia.data[j + 1] = o.g * 255; ia.data[j + 2] = o.b * 255; ia.data[j + 3] = 255;
    io.data[j] = 255; io.data[j + 1] = o.rough * 255; io.data[j + 2] = o.metal * 255; io.data[j + 3] = 255;
  }
  const k = ns * N / 256;
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) {
    const xl = (x + N - 1) % N, xr = (x + 1) % N, yu = (y + N - 1) % N, yd = (y + 1) % N;
    const nx = -(H[y * N + xr] - H[y * N + xl]) * k, ny = (H[yd * N + x] - H[yu * N + x]) * k;
    const l = 1 / Math.hypot(nx, ny, 1), j = i * 4;
    im.data[j] = (nx * l * 0.5 + 0.5) * 255; im.data[j + 1] = (ny * l * 0.5 + 0.5) * 255; im.data[j + 2] = (l * 0.5 + 0.5) * 255; im.data[j + 3] = 255;
  }
  xa.putImageData(ia, 0, 0); xo.putImageData(io, 0, 0); xn.putImageData(im, 0, 0);
  return { map: texFrom(ca, true), normalMap: texFrom(cn, false), orm: texFrom(co, false) };
}
export function maskOf(N, draw) {
  const c = mkCanvas(N, N), x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, N, N); draw(x, N);
  const d = x.getImageData(0, 0, N, N).data, f = new Float32Array(N * N);
  for (let i = 0; i < f.length; i++) f[i] = d[i * 4] / 255;
  return f;
}
export function stdMat(t, o = {}) {
  const m = new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughnessMap: t.orm, metalnessMap: t.orm, roughness: 1, metalness: 1 });
  m.userData.tile = o.tile || 1;
  if (o.ns) m.normalScale.set(o.ns, o.ns);
  if (o.env !== undefined) m.envMapIntensity = o.env;
  if (o.side) m.side = o.side;
  return m;
}

export const T = {};
const PORE = maskOf(1024, (x, N) => {
  for (let i = 0; i < 2600; i++) {
    const s = rr(0.7, 2.6); x.fillStyle = `rgba(255,255,255,${rr(0.3, 1)})`;
    x.beginPath(); x.ellipse(rr(4, N - 4), rr(4, N - 4), s, s * rr(0.5, 1), rr(0, 3), 0, TAU); x.fill();
  }
});
T.wall = pbr(1024, (u, v, o, px, py) => {
  const n1 = fbm(u, v, 5, 4, 4, 1), n2 = fbm(u, v, 5, 14, 14, 2), fine = fbm(u, v, 3, 90, 90, 3);
  const streak = fbm(u, v, 4, 40, 2, 4), stk = sstep(0.5, 0.78, streak) * sstep(0.35, 0.7, n1);
  const dv = Math.min(Math.abs(v - 0.5), v, 1 - v), du = Math.min(u, 1 - u, Math.abs(u - 0.5) + (v > 0.5 ? 0 : 9));
  const groove = 1 - sstep(0.0015, 0.006, Math.min(dv, du));
  const tu = ((u * 4 + 0.5) % 1) - 0.5, tv = ((v * 2 + 0.5) % 1) - 0.5;
  const hole = 1 - sstep(0.03, 0.05, Math.hypot(tu, tv * 2));
  const pore = PORE[py * 1024 + px];
  o.h = 0.5 + (n2 - 0.5) * 0.22 + (fine - 0.5) * 0.09 - groove * 0.4 - hole * 0.45 - pore * 0.16;
  let a = 0.47 + (n1 - 0.5) * 0.2 + (n2 - 0.5) * 0.1 + (fine - 0.5) * 0.05;
  a *= 1 - stk * 0.38; a *= 1 - groove * 0.45; a *= 1 - hole * 0.55; a *= 1 - pore * 0.3;
  o.r = a * 1.02; o.g = a; o.b = a * 0.965;
  o.rough = clamp(0.86 + (fine - 0.5) * 0.2 - stk * 0.25, 0, 1); o.metal = 0;
}, 1.7);

T.floor = pbr(1024, (u, v, o) => {
  const n1 = fbm(u, v, 5, 3, 3, 11), n2 = fbm(u, v, 5, 12, 12, 12), fine = fbm(u, v, 3, 80, 80, 13);
  const c = Math.abs(fbm(u, v, 5, 5, 5, 14) - 0.5) * 2, crack = (1 - sstep(0.0015, 0.006, c)) * sstep(0.48, 0.62, n1);
  const joint = 1 - sstep(0.001, 0.004, Math.min(u, 1 - u, v, 1 - v));
  const speck = vn(u * 256, v * 256, 256, 256, 15);
  const oil = sstep(0.6, 0.72, fbm(u, v, 4, 5, 5, 16));
  o.h = 0.5 + (fine - 0.5) * 0.05 + (n2 - 0.5) * 0.06 - crack * 0.5 - joint * 0.7;
  let a = 0.30 + (n1 - 0.5) * 0.13 + (n2 - 0.5) * 0.06 + (speck - 0.5) * 0.05;
  a *= 1 - oil * 0.45; a *= 1 - crack * 0.35; a *= 1 - joint * 0.6;
  o.r = a * 1.01; o.g = a; o.b = a * 0.98;
  o.rough = clamp(0.56 + (n2 - 0.5) * 0.35 + (fine - 0.5) * 0.15 - oil * 0.28 + crack * 0.3, 0.05, 1); o.metal = 0;
}, 1.4);

const PN = 512, PL = { n: new Float32Array(PN * PN), f: new Float32Array(PN * PN), c: new Float32Array(PN * PN), r: new Float32Array(PN * PN) };
{
  const S = maskOf(PN, (x, N) => {
    x.lineCap = 'round';
    for (let i = 0; i < 170; i++) {
      const a = rr(0, TAU), l = rr(10, 90), px = rr(0, N), py = rr(0, N);
      x.strokeStyle = `rgba(255,255,255,${rr(0.2, 0.9)})`; x.lineWidth = rr(0.5, 1.8); x.beginPath(); x.moveTo(px, py);
      x.quadraticCurveTo(px + Math.cos(a) * l * 0.5 + rr(-6, 6), py + Math.sin(a) * l * 0.5 + rr(-6, 6), px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
    }
  });
  for (let y = 0, i = 0; y < PN; y++) for (let x = 0; x < PN; x++, i++) {
    const u = x / PN, v = y / PN;
    PL.n[i] = fbm(u, v, 5, 4, 4, 21); PL.f[i] = fbm(u, v, 3, 100, 100, 22); PL.c[i] = fbm(u, v, 5, 9, 9, 23) + S[i] * 0.3; PL.r[i] = fbm(u, v, 4, 20, 20, 24);
  }
}
function painted(col, th = 0.7, rust = 0.5, gloss = 0.5) {
  return pbr(PN, (u, v, o, x, y) => {
    const i = y * PN + x, n = PL.n[i], f = PL.f[i], chip = sstep(th, th + 0.025, PL.c[i]), edge = sstep(th - 0.04, th, PL.c[i]) * (1 - chip);
    const dirt = sstep(0.5, 0.85, 1 - n) * 0.45, sh = (0.86 + (n - 0.5) * 0.3) * (1 - dirt) * (1 - edge * 0.35);
    const rm = sstep(0.4, 0.65, PL.r[i]) * rust, br = lerp(0.46, 0.30, rm), bg = lerp(0.45, 0.16, rm), bb = lerp(0.44, 0.08, rm);
    o.r = lerp(col[0] * sh, br, chip); o.g = lerp(col[1] * sh, bg, chip); o.b = lerp(col[2] * sh, bb, chip);
    o.h = 0.55 + (f - 0.5) * 0.05 - chip * 0.16 + edge * 0.03;
    o.rough = lerp(clamp(gloss + (f - 0.5) * 0.25 + dirt * 0.5, 0, 1), lerp(0.36, 0.85, rm), chip); o.metal = chip * (1 - rm * 0.8);
  }, 1.6);
}
T.pOlive = painted([0.33, 0.37, 0.24], 0.68, 0.5, 0.55);
T.pOrange = painted([0.80, 0.36, 0.10], 0.7, 0.6, 0.5);
T.pWhite = painted([0.74, 0.74, 0.70], 0.7, 0.3, 0.4);
T.pCab = painted([0.36, 0.41, 0.45], 0.74, 0.3, 0.45);
T.pDoor = painted([0.20, 0.25, 0.29], 0.64, 0.8, 0.5);
T.pPipe = painted([0.50, 0.16, 0.10], 0.62, 1, 0.5);
T.pCrimson = painted([0.78, 0.10, 0.08], 0.66, 0.4, 0.38);
T.pBlue = painted([0.12, 0.26, 0.46], 0.66, 0.8, 0.45);
T.pYellow = painted([0.86, 0.66, 0.08], 0.66, 0.6, 0.5);
T.pDark = painted([0.11, 0.12, 0.13], 0.68, 0.4, 0.5);
T.hazard = pbr(512, (u, v, o, x, y) => {
  const i = y * PN + x, n = PL.n[i], f = PL.f[i], chip = sstep(0.69, 0.72, PL.c[i]);
  const s = ((u + v) * 4) % 1 < 0.5, sh = (0.85 + (n - 0.5) * 0.3) * (1 - sstep(0.5, 0.85, 1 - n) * 0.5);
  const cr = s ? 0.88 : 0.07, cg = s ? 0.66 : 0.07, cb = s ? 0.06 : 0.07;
  o.r = lerp(cr * sh, 0.34, chip); o.g = lerp(cg * sh, 0.33, chip); o.b = lerp(cb * sh, 0.32, chip);
  o.h = 0.55 + (f - 0.5) * 0.05 - chip * 0.15; o.rough = lerp(0.55 + (f - 0.5) * 0.2, 0.45, chip); o.metal = chip * 0.8;
}, 1.5);
T.steel = pbr(512, (u, v, o) => {
  const s = fbm(u, v, 4, 3, 128, 31), n = fbm(u, v, 4, 6, 6, 32), d = sstep(0.55, 0.8, fbm(u, v, 4, 10, 10, 33));
  const a = 0.58 + (s - 0.5) * 0.1 + (n - 0.5) * 0.08 - d * 0.1; o.r = a; o.g = a; o.b = a * 1.02; o.h = 0.5 + (s - 0.5) * 0.06 + (n - 0.5) * 0.04;
  o.rough = clamp(0.36 + (s - 0.5) * 0.22 + (n - 0.5) * 0.15 + d * 0.18, 0, 1); o.metal = 1 - d * 0.12;
}, 1.0);
const mkGun = (alb, met) => pbr(512, (u, v, o) => {
  const f = fbm(u, v, 3, 128, 128, 41), n = fbm(u, v, 5, 6, 6, 42), w = sstep(0.62, 0.75, fbm(u, v, 5, 12, 12, 43));
  const a = alb + (n - 0.5) * 0.04 + w * 0.16; o.r = a; o.g = a * 1.01; o.b = a * 1.04; o.h = 0.5 + (f - 0.5) * 0.12 - w * 0.03;
  o.rough = clamp(0.5 + (f - 0.5) * 0.25 - w * 0.2 + (n - 0.5) * 0.2, 0, 1); o.metal = met;
}, 1.2);
T.gun = mkGun(0.10, 0.92); T.gunW = mkGun(0.19, 0.3);
T.poly = pbr(256, (u, v, o) => {
  const s = vn(u * 128, v * 128, 128, 128, 51), n = fbm(u, v, 4, 6, 6, 52);
  const a = 0.1 + (n - 0.5) * 0.03; o.r = a; o.g = a; o.b = a * 1.05; o.h = 0.5 + (s - 0.5) * 0.5; o.rough = clamp(0.62 + (s - 0.5) * 0.25 + (n - 0.5) * 0.15, 0, 1); o.metal = 0;
}, 1.6);
function fabric(col) {
  return pbr(256, (u, v, o) => {
    const w = (fbm(u, v, 2, 128, 128, 62) - 0.5) * 2, n = fbm(u, v, 4, 8, 8, 61);
    const sh = 0.85 + w * 0.05 + (n - 0.5) * 0.3; o.r = col[0] * sh; o.g = col[1] * sh; o.b = col[2] * sh; o.h = 0.5 + w * 0.14 + (n - 0.5) * 0.2; o.rough = 0.88; o.metal = 0;
  }, 2);
}
T.glove = fabric([0.12, 0.12, 0.13]); T.sleeve = fabric([0.2, 0.22, 0.16]);
T.tread = pbr(512, (u, v, o) => {
  const cu = u * 10, cv = v * 10, ix = Math.floor(cu), iy = Math.floor(cv), s = ((ix + iy) & 1) ? 1 : -1;
  const lx = cu - ix - 0.5, ly = cv - iy - 0.5, a = (lx + ly * s) * 0.7071, b = (-lx * s + ly) * 0.7071;
  const up = 1 - sstep(0.55, 1, (a / 0.4) * (a / 0.4) + (b / 0.1) * (b / 0.1));
  const n = fbm(u, v, 4, 6, 6, 71), f = fbm(u, v, 3, 80, 80, 72), dirt = sstep(0.4, 0.7, n) * (1 - up);
  const al = lerp(0.36, 0.6, up) * (1 - dirt * 0.6) + (f - 0.5) * 0.06; o.r = al; o.g = al; o.b = al * 1.02;
  o.h = 0.35 + up * 0.5 + (f - 0.5) * 0.03; o.rough = clamp(lerp(0.5, 0.26, up) + dirt * 0.4 + (f - 0.5) * 0.2, 0, 1); o.metal = 1 - dirt * 0.7;
}, 2.4);
T.rubber = pbr(128, (u, v, o) => { const n = fbm(u, v, 3, 30, 30, 81); o.r = o.g = o.b = 0.035 + n * 0.02; o.h = n; o.rough = 0.7 + n * 0.2; o.metal = 0; }, 1);

export const emis = (c, i) => new THREE.MeshStandardMaterial({ color: 0, emissive: new THREE.Color(...c), emissiveIntensity: i, roughness: 0.4 });
export const M = {
  wall: stdMat(T.wall, { tile: 4 }), wallDS: stdMat(T.wall, { tile: 4, side: THREE.DoubleSide }),
  pOlive: stdMat(T.pOlive, { tile: 1.2 }), pOrange: stdMat(T.pOrange, { tile: 1.2 }), pCab: stdMat(T.pCab, { tile: 1.4 }),
  pDoor: stdMat(T.pDoor, { tile: 2 }), pPipe: stdMat(T.pPipe, { tile: 1.2 }), pCrimson: stdMat(T.pCrimson, { tile: 0.9 }),
  pBlue: stdMat(T.pBlue, { tile: 1 }), pYellow: stdMat(T.pYellow, { tile: 1 }),
  pDark: stdMat(T.pDark, { tile: 1.2 }), pWhite: stdMat(T.pWhite, { tile: 0.8 }), hazard: stdMat(T.hazard, { tile: 1 }), steel: stdMat(T.steel, { tile: 1 }),
  gun: stdMat(T.gunW, { tile: 0.22, env: 2.2, ns: 0.5 }), poly: stdMat(T.poly, { tile: 0.12, env: 2.2 }),
  glove: stdMat(T.glove, { tile: 0.1, env: 2 }), sleeve: stdMat(T.sleeve, { tile: 0.12, env: 2 }),
  tread: stdMat(T.tread, { tile: 1 }), rubber: stdMat(T.rubber, { tile: 0.3 }),
  steelDark: stdMat(T.gun, { tile: 0.6 }),
  black: new THREE.MeshStandardMaterial({ color: 0x020203, roughness: 0.9 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xb08a3c, roughness: 0.32, metalness: 1 }),
  shellHull: new THREE.MeshStandardMaterial({ color: 0xb82218, roughness: 0.42, metalness: 0.25 }),
  ceramic: new THREE.MeshStandardMaterial({ color: 0xd8d4c8, roughness: 0.25 }),
  cone: new THREE.MeshStandardMaterial({ color: 0xe0500c, roughness: 0.6 }),
  white: new THREE.MeshStandardMaterial({ color: 0xcfcfc8, roughness: 0.5 }),
  red: new THREE.MeshStandardMaterial({ color: 0xa01208, roughness: 0.35, metalness: 0.1 }),
  tube: emis([0.72, 0.9, 1], 7), tubeF: emis([0.72, 0.9, 1], 7), sky: emis([0.75, 0.86, 1], 26), warm: emis([1, 0.6, 0.26], 30),
  amber: emis([1, 0.45, 0.04], 10), redStrip: emis([1, 0.06, 0.03], 3.5),
  ledG: emis([0.1, 1, 0.3], 5), ledA: emis([1, 0.55, 0.05], 5), ledR: emis([1, 0.05, 0.03], 6),
  cyanStrip: emis([0.18, 0.9, 1.0], 6),
};

export const dotTex = (() => {
  const c = mkCanvas(64, 64), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); return texFrom(c, true, false);
})();

/* ───────────────────────── Geometry Kit ───────────────────────── */
export function TRS(x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  return new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new V3(sx, sy, sz));
}
export function boxUV(g, tile) {
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, s = 1 / tile;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ax >= ay && ax >= az) uv.setXY(i, p.getZ(i) * s, p.getY(i) * s);
    else if (ay >= az) uv.setXY(i, p.getX(i) * s, p.getZ(i) * s);
    else uv.setXY(i, p.getX(i) * s, p.getY(i) * s);
  }
}
export class Kit {
  constructor(tileMul = 1) { this.b = new Map(); this.tm = tileMul; this.base = null; }
  at(x, y, z, ry = 0, rx = 0, rz = 0) { this.base = TRS(x, y, z, rx, ry, rz); return this; }
  put(geo, mat, m, uv = 'box') {
    const g = geo.index ? geo.toNonIndexed() : geo;
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k);
    if (m) g.applyMatrix4(m);
    if (this.base) g.applyMatrix4(this.base);
    if (uv === 'box') boxUV(g, (mat.userData.tile || 1) * this.tm);
    if (!this.b.has(mat)) this.b.set(mat, []);
    this.b.get(mat).push(g);
    return this;
  }
  box(w, h, d, x, y, z, mat, o = {}) {
    const r = o.r ?? Math.min(0.012, Math.min(w, h, d) * 0.3);
    const g = r > 0 ? new RoundedBoxGeometry(w, h, d, o.seg ?? 2, r) : new THREE.BoxGeometry(w, h, d);
    return this.put(g, mat, TRS(x, y, z, o.rx, o.ry, o.rz), o.uv);
  }
  cyl(rt, rb, h, x, y, z, mat, o = {}) {
    const g = new THREE.CylinderGeometry(rt, rb, h, o.seg ?? 20, 1, o.open ?? false, 0, o.arc ?? TAU);
    const tile = (mat.userData.tile || 1) * this.tm, su = Math.max(1, Math.round(TAU * Math.max(rt, rb) / tile)), sv = h / tile, uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
    return this.put(g, mat, TRS(x, y, z, o.rx, o.ry, o.rz), 'keep');
  }
  geo(g, x, y, z, mat, o = {}) { return this.put(g, mat, TRS(x, y, z, o.rx, o.ry, o.rz, o.sx ?? 1, o.sy ?? 1, o.sz ?? 1), o.uv ?? 'keep'); }
  build(o = {}) {
    const grp = new THREE.Group();
    for (const [mat, list] of this.b) {
      const mesh = new THREE.Mesh(mergeGeometries(list, false), mat);
      mesh.castShadow = o.cast ?? true; mesh.receiveShadow = o.receive ?? true;
      if (o.layer) mesh.layers.set(o.layer);
      grp.add(mesh);
    }
    return grp;
  }
}

/* ───────────────────────── Planar Reflection Floor Setup ───────────────────────── */
export const reflRT = new THREE.WebGLRenderTarget(4, 4, {
  type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter,
});
export const FU = { uRefl: { value: reflRT.texture }, uReflMat: { value: new THREE.Matrix4() }, uReflK: { value: 0 }, uPuddle: { value: null }, uPaint: { value: null } };
export const floorMat = stdMat(T.floor, { tile: 4, env: 0.3 });
floorMat.onBeforeCompile = s => {
  Object.assign(s.uniforms, FU);
  s.vertexShader = s.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec4 vRefl; varying vec2 vWuv; uniform mat4 uReflMat;')
    .replace('#include <project_vertex>', `#include <project_vertex>\nvec4 wp4 = modelMatrix * vec4(transformed, 1.0); vRefl = uReflMat * wp4; vWuv = vec2((wp4.x + ${RX}.0) / ${WORLD_W}.0, (wp4.z + ${RZ}.0) / 18.0);`);
  s.fragmentShader = s.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec4 vRefl; varying vec2 vWuv; uniform sampler2D uRefl, uPuddle, uPaint; uniform float uReflK; float gWet; float gDamp; float gPR;')
    .replace('#include <map_fragment>', `#include <map_fragment>
      float pm = texture2D(uPuddle, vWuv).r; gWet = smoothstep(0.515, 0.575, pm); gDamp = smoothstep(0.40, 0.56, pm);
      vec4 paint = texture2D(uPaint, vWuv); diffuseColor.rgb = mix(diffuseColor.rgb, paint.rgb * (0.75 + 0.5 * diffuseColor.g * 3.0), paint.a * 0.92);
      diffuseColor.rgb *= mix(1.0, 0.42, gDamp);`)
    .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      gPR = mix(roughnessFactor * mix(1.0, 0.55, gDamp), 0.03, gWet); roughnessFactor = max(gPR, 0.2);`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      normal = normalize(mix(normal, nonPerturbedNormal, gWet * 0.97));`)
    .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      reflectedLight.directSpecular = min(reflectedLight.directSpecular, vec3(1.5));
      { vec3 wn = inverseTransformDirection(normal, viewMatrix);
        vec2 ruv = vRefl.xy / vRefl.w + wn.xz * 0.035;
        vec3 rc = min(textureLod(uRefl, ruv, gPR * 7.0).rgb, vec3(12.0));
        float NoV = saturate(dot(normal, normalize(vViewPosition)));
        float fr = mix(0.045, 1.0, pow(1.0 - NoV, 4.0));
        float rw = 1.0 - gPR; rw *= rw;
        reflectedLight.indirectSpecular += rc * fr * rw * uReflK; }`);
};
const floorGeo = new THREE.PlaneGeometry(WORLD_W, 18);
floorGeo.rotateX(-PI / 2); floorGeo.translate(13, 0, 0); boxUV(floorGeo, 4);
export const floor = new THREE.Mesh(floorGeo, floorMat);
floor.receiveShadow = true;
scene.add(floor);

/* ───────────────────────── Post-Processing Pipeline ───────────────────────── */
export const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(innerWidth * PR, innerHeight * PR, { type: THREE.HalfFloatType }));
class SceneMSAAPass extends Pass {
  constructor() {
    super();
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: SOFT ? 0 : 4 });
    this.fsq = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { t: { value: this.rt.texture } }, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: 'uniform sampler2D t; varying vec2 vUv; void main(){ gl_FragColor = texture2D(t, vUv); }',
    }));
  }
  setSize(w, h) { this.rt.setSize(w, h); }
  render(r, writeBuffer) {
    r.setRenderTarget(this.rt); r.clear(); r.render(scene, camera);
    r.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.fsq.render(r);
  }
}
composer.addPass(new SceneMSAAPass());
export const gtao = new GTAOPass(scene, camera, innerWidth, innerHeight);
{ const ss = gtao.setSize.bind(gtao); gtao.setSize = (w, h) => ss(Math.ceil(w * 0.5), Math.ceil(h * 0.5)); }
gtao.updateGtaoMaterial({ radius: 0.55, distanceExponent: 1.4, thickness: 1.2, scale: 1.15, samples: 8, distanceFallOff: 1, screenSpaceRadius: false });
gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, radiusExponent: 1.5, rings: 2, samples: 12 });
gtao.blendIntensity = 0.95;
{
  const ov = gtao.overrideVisibility.bind(gtao);
  gtao.overrideVisibility = function () {
    ov();
    for (const o of noAO) o.visible = false;
    scene.traverse(o => { if (o.isSprite) o.visible = false; });
  };
}
composer.addPass(gtao);
export const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.42, 0.7, 1.1);
composer.addPass(bloom);
composer.addPass(new OutputPass());
export const film = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uDamage: { value: 0 }, uLow: { value: 0 }, uCA: { value: 0.32 }, uGrain: { value: 0.045 }, uFade: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uDamage, uLow, uCA, uGrain, uFade; varying vec2 vUv;
    float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    void main(){ vec2 c = vUv - .5; float r2 = dot(c, c); vec2 o = c * r2 * uCA * .022 * (1.0 + uDamage * 3.0);
      vec3 col = vec3(texture2D(tDiffuse, vUv + o).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - o).b);
      float l = dot(col, vec3(.2126, .7152, .0722));
      col = mix(col, col * vec3(.93, 1.0, 1.07), (1.0 - l) * .55); col = mix(col, col * vec3(1.05, 1.0, .94), l * .6);
      col = mix(vec3(l), col, 1.06 - uLow * .55);
      col = col * col * (3.0 - 2.0 * col) * .35 + col * .65;
      col *= 1.0 - smoothstep(.14, .8, r2) * .5;
      col += vec3(.55, .0, .0) * (uDamage + uLow * (.35 + .15 * sin(uT * 5.0))) * smoothstep(.06, .5, r2);
      col += (h(gl_FragCoord.xy + fract(uT) * 917.0) - .5) * uGrain * (1.0 - l * .6);
      gl_FragColor = vec4(col * uFade, 1.0); }`,
});
composer.addPass(film);

const vcam = new THREE.PerspectiveCamera(); vcam.layers.set(0);
const _rot = new THREE.Matrix4(), _cp = new V3(), _look = new V3();
export function renderReflection() {
  camera.updateMatrixWorld(); _cp.setFromMatrixPosition(camera.matrixWorld); _rot.extractRotation(camera.matrixWorld);
  vcam.position.set(_cp.x, -_cp.y, _cp.z);
  _look.set(0, 0, -1).applyMatrix4(_rot).add(_cp); _look.y = -_look.y;
  vcam.up.set(0, 1, 0).applyMatrix4(_rot); vcam.up.y *= -1; vcam.lookAt(_look);
  vcam.near = camera.near; vcam.far = camera.far; vcam.updateMatrixWorld();
  vcam.projectionMatrix.copy(camera.projectionMatrix); vcam.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
  vcam.matrixWorldInverse.copy(vcam.matrixWorld).invert();
  FU.uReflMat.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse);
  floor.visible = false; renderer.setRenderTarget(reflRT); renderer.clear(); renderer.render(scene, vcam); renderer.setRenderTarget(null); floor.visible = true;
}

/* ───────────────────────── Quality & Decoupled Dynamic Resolution ───────────────────────── */
export const Q = { level: 0, prevLevel: -1, names: ['ULTRA', 'HIGH', 'PERFORMANCE'], refl: true, scale: 1 };
const shadowLights = [];
export function registerShadowLights(...lights) { shadowLights.push(...lights); }

export function updateGfxReadout() {
  const pct = Math.round(Q.scale * 100) + '%';
  const qEl = $('q'); if (qEl) qEl.textContent = 'GFX ' + Q.names[Q.level] + (Q.scale < 0.995 ? '  ·  ' + pct : '');
  const gb = $('btnGfx'); if (gb) gb.textContent = Q.names[Q.level] + ' · ' + pct;
}

export function resize() {
  PR = prFor();
  const w = innerWidth, h = innerHeight, pr = PR * Q.scale;
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
  composer.setPixelRatio(pr); composer.setSize(w, h);
  reflRT.setSize(Math.max(4, Math.round(w * pr * 0.5)), Math.max(4, Math.round(h * pr * 0.5)));
  camera.aspect = w / h; camera.updateProjectionMatrix();
  updateGfxReadout();
}

export function applyScale(newScale) {
  const clamped = +clamp(newScale, 0.6, 1.0).toFixed(2);
  if (Math.abs(clamped - Q.scale) < 1e-3) return;
  Q.scale = clamped;
  resize();
}

export function applyQuality(onSaveCfg = null) {
  gtao.enabled = Q.level === 0;
  Q.refl = Q.level < 2;
  FU.uReflK.value = Q.refl ? 1 : 0;
  floorMat.envMapIntensity = Q.refl ? 0.3 : 1;
  // Only rebuild shadow maps when quality tier actually changed
  if (Q.prevLevel !== Q.level) {
    Q.prevLevel = Q.level;
    const sz = Q.level === 2 ? 1024 : 2048;
    for (const sl of shadowLights) {
      sl.shadow.mapSize.set(sz, sz);
      if (sl.shadow.map) { sl.shadow.map.dispose(); sl.shadow.map = null; }
      sl.shadow.needsUpdate = true;
    }
  }
  updateGfxReadout();
  if (onSaveCfg) onSaveCfg(Q.level);
}

let fcount = 0;
export function renderFrame(simTime) {
  film.uniforms.uT.value = simTime;
  renderer.shadowMap.needsUpdate = true;
  if ((fcount++ & 1) === 0) {
    for (const sl of shadowLights) sl.shadow.needsUpdate = true;
  }
  if (Q.refl) renderReflection();
  composer.render();
}

export function bakeEnv(conesToHide = []) {
  const rt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const cc = new THREE.CubeCamera(0.1, 75, rt); cc.position.set(-3.2, 2.6, 1.2);
  const pm = new THREE.PMREMGenerator(renderer);
  const k = FU.uReflK.value; FU.uReflK.value = 0;
  for (const c of conesToHide) c.visible = false;
  for (let i = 0; i < 2; i++) {
    renderer.shadowMap.needsUpdate = true;
    for (const sl of shadowLights) sl.shadow.needsUpdate = true;
    cc.update(renderer, scene);
    const old = scene.environment;
    scene.environment = pm.fromCubemap(rt.texture).texture;
    if (old) old.dispose();
  }
  FU.uReflK.value = k;
  for (const c of conesToHide) c.visible = true;
  rt.dispose(); // Phase 1.3 Fix: release 256x256 HalfFloat CubeRenderTarget
  pm.dispose();
  scene.environmentIntensity = 1.3;
}
