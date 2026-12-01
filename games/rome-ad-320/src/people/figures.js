// Figures: every human in the city is drawn here. A figure is one row of the bone texture (28 bone matrices
// + per-frame data) and one row of the look texture (colours and traits); its body and clothes are parts
// (see parts.js), each drawn instanced at one of three levels of detail. One material for all of them.
import * as THREE from 'three';
import { GU, patchLit, ROME_COMMON_GLSL, WIND_GLSL } from '../render/materials.js';
import { ROW, SLOTS, DYN } from './rig.js';
export { DYN };
import { partMesh, resolveOutfit, partBuilt, installPart } from './parts.js';
import { FACE_GLSL } from './face_glsl.js';
import { CLOTH_GLSL } from './cloth_glsl.js';
import { HAIR_GLSL } from './hair_glsl.js';

const TEXW = SLOTS * 3, LOOKW = 16;
// Look texture: one texel per colour slot (SLOT in skin.js): rgb = sRGB colour, a = a trait of that slot:
//   0 skin (a: age, 0 child .. 255 old)  1 garment (a: decoration style)  2 second cloth  3 hair (a: grey)  4 leather
//   5 trim  6 eye (a: face seed)  7 metal  8 third cloth  9 lips;  texel 10: (wet, dirt, sweat, sex)
export const LOD_NEAR = 13, LOD_MID = 52;         // metres: full detail, medium, far

const VERT_PARS = /* glsl */`
uniform sampler2D uBones, uLooks;
attribute float aRow; attribute vec4 aSkinI, aSkinW, aMat, aN4; attribute vec2 aFigUv;
varying vec3 vFigTint, vFigTrim; varying vec4 vFigMat, vFigLook, vFigDyn, vFigEye; varying vec2 vFigUv;
`;
const VERT_ROWS = /* glsl */`
int figRow = int(aRow + 0.5);
vec4 figR0 = vec4(0.0), figR1 = vec4(0.0), figR2 = vec4(0.0);
for (int i = 0; i < 4; i++) { float w = aSkinW[i]; if (w > 0.0) { int x = int(aSkinI[i] + 0.5) * 3;
  figR0 += w * texelFetch(uBones, ivec2(x, figRow), 0); figR1 += w * texelFetch(uBones, ivec2(x + 1, figRow), 0); figR2 += w * texelFetch(uBones, ivec2(x + 2, figRow), 0); } }
`;
const VERT_NORMAL = /* glsl */`
objectNormal = normalize(vec3(dot(figR0.xyz, objectNormal), dot(figR1.xyz, objectNormal), dot(figR2.xyz, objectNormal)));
`;
const VERT_POS = /* glsl */`
{ vec4 figP = vec4(transformed, 1.0); transformed = vec3(dot(figR0, figP), dot(figR1, figP), dot(figR2, figP));
  float figSway = aN4.w;
  if (figSway > 0.004) {                                              // cloth and hair: trail behind the motion, flick with the stride, take the wind
    vec4 d1 = texelFetch(uBones, ivec2(${28 * 3 + 1}, figRow), 0);
    transformed -= vec3(d1.x, 0.0, d1.y) * (0.05 * figSway);
    transformed += romeWind(transformed, figSway * 0.5);
    vec3 fn = normalize(vec3(dot(figR0.xyz, normal), dot(figR1.xyz, normal), dot(figR2.xyz, normal)));
    transformed += fn * (sin(6.2832 * (d1.z * 2.0 + transformed.y * 1.1)) * 0.011 * figSway * min(d1.w, 1.6));
  } }
`;
const VERT_VARY = /* glsl */`
{ int slot = int(aMat.y + 0.5); vec4 lk = texelFetch(uLooks, ivec2(slot, figRow), 0);
  vFigTint = pow(lk.rgb, vec3(2.2)); vFigLook = vec4(lk.a, texelFetch(uLooks, ivec2(10, figRow), 0).rgb); vFigMat = aMat; vFigUv = aFigUv;
  vFigTrim = pow(texelFetch(uLooks, ivec2(5, figRow), 0).rgb, vec3(2.2)); vFigEye = texelFetch(uLooks, ivec2(6, figRow), 0);
  vFigDyn = texelFetch(uBones, ivec2(${28 * 3}, figRow), 0); }
`;
const FRAG_PARS = /* glsl */`
varying vec3 vFigTint, vFigTrim; varying vec4 vFigMat, vFigLook, vFigDyn, vFigEye; varying vec2 vFigUv;
uniform float uA2C;
float figRoughV = 0.85, figMetalV = 0.0, figAlphaV = 1.0; vec3 figAlbV;
${FACE_GLSL}
${CLOTH_GLSL}
${HAIR_GLSL}
`;
// class: 0 skin, 1 cloth, 2 hair, 3 leather, 4 metal, 5 eye, 6 wood, 7 mouth, 8 fur, 9 straw (CLS in skin.js)
const FRAG_COLOR = /* glsl */`
{ int cls = int(vFigMat.x + 0.5); vec3 alb = vFigTint; float rough = 0.85, metal = 0.0, wet = vFigLook.y;
  if (cls == 0) { rough = 0.5; if (vFigMat.z > 0.5) figFace(vFigUv, vec4(pow(vFigEye.rgb, vec3(2.2)), vFigEye.a), vFigLook.x, vFigDyn, alb, rough); alb *= 1.0 - 0.12*wet; rough = mix(rough, 0.3, wet); }
  else if (cls == 1) { rough = 0.92; figCloth(int(vFigMat.z + 0.5), vFigUv, vFigTrim, vFigLook.x, vFigEye.a, alb, rough); alb *= 1.0 - 0.3*wet; rough = mix(rough, 0.55, wet); }
  else if (cls == 2 || cls == 8) { rough = 0.6; figAlphaV = figHair(vFigUv, vFigMat, vFigLook, alb, rough); }
  else if (cls == 3) { rough = 0.62; alb *= 0.9 + 0.2*fract(sin(dot(floor(vFigUv*90.0), vec2(12.9898, 78.233)))*43758.5453); }
  else if (cls == 4) { rough = 0.32; metal = 1.0; }
  else if (cls == 5) { rough = 0.2; }
  else if (cls == 7) { rough = 0.4; alb *= 0.5; }
  else if (cls == 9) { rough = 0.9; alb *= 0.8 + 0.4*fract(sin(dot(floor(vFigUv*vec2(300.0, 20.0)), vec2(12.9898, 78.233)))*43758.5453); }
  figAlbV = alb; figRoughV = rough; figMetalV = metal; diffuseColor.rgb = alb; }
{ float fa = fwidth(figAlphaV);                                        // strands of hair: feathered with alpha to coverage (alpha test without multisampling)
  if (uA2C > 0.5) { figAlphaV = clamp((figAlphaV - 0.5) / max(fa, 1e-4) + 0.5, 0.0, 1.0); if (figAlphaV < 0.02) discard; } else if (figAlphaV < 0.5) discard;
  diffuseColor.a = figAlphaV; }
`;
const FRAG_SKIN = /* glsl */`
if (int(vFigMat.x + 0.5) == 0) {                                      // blood under the skin: a warm glow where light wraps round and through
  vec3 sv = normalize((viewMatrix * vec4(uSunDir, 0.0)).xyz); float wrap = clamp(dot(normal, sv)*0.5 + 0.5, 0.0, 1.0);
  totalEmissiveRadiance += figAlbV * vec3(0.5, 0.16, 0.1) * uSunCol * (wrap*wrap*(1.0 - wrap) * 0.35) * romeCloudShade(vWPos);
}
`;

export class Figures {
  constructor(app, capacity = 1536) {
    this.app = app; this.capacity = capacity; this.used = new Uint8Array(capacity); this.low = 0; this.high = 0; this.count = 0;
    // Levels of detail by distance, within a budget: in a crowd only the nearest get the full figure.
    this.r0 = LOD_NEAR * LOD_NEAR; this.r1 = LOD_MID * LOD_MID; this.max0 = 26; this.max1 = 240; this.nl = [0, 0, 0]; this.lods = [0, 0, 0];
    this.bones = new Float32Array(capacity * ROW);
    this.boneTex = new THREE.DataTexture(this.bones, TEXW, capacity, THREE.RGBAFormat, THREE.FloatType);
    this.boneTex.minFilter = this.boneTex.magFilter = THREE.NearestFilter; this.boneTex.generateMipmaps = false; this.boneTex.needsUpdate = true;
    this.looks = new Uint8Array(capacity * LOOKW * 4);
    this.lookTex = new THREE.DataTexture(this.looks, LOOKW, capacity, THREE.RGBAFormat, THREE.UnsignedByteType);
    this.lookTex.minFilter = this.lookTex.magFilter = THREE.NearestFilter; this.lookTex.generateMipmaps = false; this.lookTex.needsUpdate = true;
    this.uniforms = { uBones: { value: this.boneTex }, uLooks: { value: this.lookTex } };
    this.material = this._material(); this.depthMaterial = this._depthMaterial();
    this.group = new THREE.Group(); this.group.name = 'figures'; app.scene.add(this.group);
    this.recs = new Map();           // 'part|lod' -> { mesh, rows, attr, n }
    this.byRow = new Array(capacity).fill(null);
    this.live = [];                  // records with instances this frame
    this.pending = new Set();        // 'part|lod' being built by a worker
    this.drawn = 0;
  }
  _material() {
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, metalness: 0 }), csm = this.app.shadows && this.app.shadows.csm; mat.alphaToCoverage = true;
    let csmCompile = null; if (csm) { csm.setupMaterial(mat); csmCompile = mat.onBeforeCompile; }
    mat.onBeforeCompile = (sh, r) => {
      if (csmCompile) csmCompile(sh, r); patchLit(sh); Object.assign(sh.uniforms, this.uniforms);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VERT_PARS)
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + VERT_ROWS + VERT_NORMAL)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + VERT_POS + VERT_VARY);
      sh.fragmentShader = sh.fragmentShader.replace('//ROME_LIT_END', FRAG_PARS)
        .replace('#include <color_fragment>', '#include <color_fragment>\n' + FRAG_COLOR)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = figRoughV;')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = figMetalV;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + FRAG_SKIN);
    };
    mat.customProgramCacheKey = () => 'rome-figure' + (csm ? '-csm' : '');
    return mat;
  }
  _depthMaterial() {
    const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    d.onBeforeCompile = (sh) => {
      for (const k in GU) sh.uniforms[k] = GU[k]; Object.assign(sh.uniforms, this.uniforms);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + ROME_COMMON_GLSL + WIND_GLSL + VERT_PARS)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + VERT_ROWS + VERT_POS);
    };
    d.customProgramCacheKey = () => 'rome-figure-depth';
    return d;
  }
  _rec(name, lod) {
    const key = name + '|' + lod; let rec = this.recs.get(key); if (rec) return rec;
    const m = partMesh(name, lod), g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(m.pos, 3));
    const n = new THREE.BufferAttribute(m.nrm, 4, true); g.setAttribute('normal', n); g.setAttribute('aN4', n);
    g.setAttribute('aFigUv', new THREE.BufferAttribute(m.uv, 2));
    g.setAttribute('aSkinI', new THREE.BufferAttribute(m.skinI, 4, false)); g.setAttribute('aSkinW', new THREE.BufferAttribute(m.skinW, 4, true));
    g.setAttribute('aMat', new THREE.BufferAttribute(m.mat, 4, false));
    g.setIndex(new THREE.BufferAttribute(m.idx, 1));
    const rows = new Float32Array(this.capacity), attr = new THREE.InstancedBufferAttribute(rows, 1); attr.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aRow', attr); g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
    const mesh = new THREE.Mesh(g, this.material); mesh.customDepthMaterial = this.depthMaterial; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
    mesh.castShadow = true; mesh.receiveShadow = true; mesh.visible = false; mesh.name = key; this.group.add(mesh);
    rec = { mesh, rows, attr, n: 0, tris: m.ni / 3 }; this.recs.set(key, rec); return rec;
  }
  // ---- figures ----------------------------------------------------------------------------------------
  // look: { parts: [names], colors: { skin, garment, second, hair, leather, trim, eye, metal, third, lips } (sRGB hex),
  //         traits: { age 0..1, deco 0..1, grey 0..1, seed 0..1, sex 0|1, dirt 0..1 } }
  spawn(look) {
    let row = -1; for (let i = this.low; i < this.capacity; i++) if (!this.used[i]) { row = i; break; }
    if (row < 0) return null;
    this.used[row] = 1; this.low = row + 1; if (row >= this.high) this.high = row + 1; this.count++;
    const fig = { row, look: null, sets: null, off: row * ROW }; this.byRow[row] = fig;
    this.bones.fill(0, fig.off, fig.off + ROW); this.setLook(fig, look);
    return fig;
  }
  release(fig) {
    if (!fig || fig.row < 0 || !this.used[fig.row]) return; this.used[fig.row] = 0; if (fig.row < this.low) this.low = fig.row; this.count--;
    this.byRow[fig.row] = null; while (this.high > 0 && !this.used[this.high - 1]) this.high--; fig.row = -1;
  }
  setLook(fig, look) {
    fig.look = look; const names = resolveOutfit(look.parts || []);
    fig.names = names; fig.sets = [null, null, null];              // resolved when first drawn at each level (_set)
    const c = look.colors || {}, t = look.traits || {}, o = fig.row * LOOKW * 4, L = this.looks;
    const put = (slot, hex, a) => { const q = o + slot * 4; L[q] = (hex >> 16) & 255; L[q + 1] = (hex >> 8) & 255; L[q + 2] = hex & 255; L[q + 3] = Math.max(0, Math.min(255, Math.round((a || 0) * 255))); };
    put(0, c.skin ?? 0xc4946c, t.age ?? 0.45); put(1, c.garment ?? 0xd8ccb2, t.deco); put(2, c.second ?? 0x8a7a66, 0); put(3, c.hair ?? 0x2a1d14, t.grey);
    put(4, c.leather ?? 0x4a3424, 0); put(5, c.trim ?? 0x6a2a3a, 0); put(6, c.eye ?? 0x3a2a1c, t.seed ?? 0.5); put(7, c.metal ?? 0xb07a3a, 0); put(8, c.third ?? 0x9c8a70, 0); put(9, c.lips ?? 0x9a5a4a, 0);
    L[o + 40] = 0; L[o + 41] = Math.round((t.dirt || 0) * 255); L[o + 42] = 0; L[o + 43] = t.sex ? 255 : 0;
    this.lookTex.needsUpdate = true;
  }
  setWet(fig, wet) { const q = fig.row * LOOKW * 4 + 40, v = Math.round(wet * 255); if (this.looks[q] !== v) { this.looks[q] = v; this.lookTex.needsUpdate = true; } }
  // Submit a figure for this frame at a level of detail (0 near, 1 medium, 2 far). Its bones must have been written.
  // The part records of a figure at a level. While a worker is still building one of its parts at this level the
  // figure is shown one level coarser (never a wait on the main thread); without a worker the part is built here.
  _set(fig, lod) {
    const names = fig.names, pend = this.pending;
    if (pend.size && lod < 2) for (let i = 0; i < names.length; i++) if (pend.has(names[i] + '|' + lod)) return fig.sets[lod + 1] || this._set(fig, lod + 1);
    const set = []; for (let i = 0; i < names.length; i++) { const r = this._rec(names[i], lod); if (r.tris > 0) set.push(r); }      // a part may be empty at a far level
    return (fig.sets[lod] = set);
  }
  // Build every registered part in the geometry workers, far levels first. pool: WorkerPool (fabric/city.js).
  prebuild(pool, names) {
    const jobs = [];
    for (const lod of [2, 1, 0]) { const per = lod === 0 ? 3 : 12; let cur = []; for (const nm of names) { if (partBuilt(nm, lod)) continue; this.pending.add(nm + '|' + lod); cur.push([nm, lod]); if (cur.length >= per) { jobs.push(cur); cur = []; } } if (cur.length) jobs.push(cur); }
    let left = jobs.length; const t0 = performance.now();
    return Promise.all(jobs.map((list, i) => pool.run({ type: 'parts', list }, 300 + i).then((res) => {
      for (const [nm, lod] of list) this.pending.delete(nm + '|' + lod);
      if (res) for (const o of res) { if (o.mesh) installPart(o.name, o.lod, o.mesh); else console.warn('figure part', o.name, o.lod, o.error); }
      if (--left === 0) this.prebuiltMs = Math.round(performance.now() - t0);
    }, (err) => { for (const [nm, lod] of list) this.pending.delete(nm + '|' + lod); console.warn('figure parts', err); })));
  }
  draw(fig, lod) { const set = fig.sets[lod] || this._set(fig, lod); for (let i = 0; i < set.length; i++) { const r = set[i]; if (r.n === 0) this.live.push(r); r.rows[r.n++] = fig.row; } this.drawn++; this.nl[lod]++; }
  lodFor(d2) { return d2 < this.r0 ? 0 : d2 < this.r1 ? 1 : 2; }
  // Older code that solves a row itself: submit it by row number; the level of detail follows the distance to the camera.
  drawRow(row) {
    const fig = this.byRow[row]; if (!fig) return; const o = fig.off, b = this.bones, c = this.app.camera.position;
    const x = b[o + 1] * 0.95 + b[o + 3] - c.x, y = b[o + 5] * 0.95 + b[o + 7] - c.y, z = b[o + 9] * 0.95 + b[o + 11] - c.z;
    this.draw(fig, this.lodFor(x * x + y * y + z * z));
  }
  // Once per frame after every system has submitted its figures.
  update() {
    for (const r of this.recs.values()) { if (r.n === 0 && r.mesh.visible) { r.mesh.visible = false; r.mesh.geometry.instanceCount = 0; } }
    for (const r of this.live) { r.mesh.geometry.instanceCount = r.n; r.mesh.visible = true; r.attr.clearUpdateRanges(); r.attr.addUpdateRange(0, r.n); r.attr.needsUpdate = true; r.n = 0; }
    this.live.length = 0; this.lastDrawn = this.drawn; this.drawn = 0;
    // keep each level within its budget by drawing in (or letting out) the distance at which it ends
    const nl = this.nl, N2 = LOD_NEAR * LOD_NEAR, M2 = LOD_MID * LOD_MID;
    if (nl[0] > this.max0) this.r0 *= 0.88; else if (nl[0] < this.max0 * 0.7 && this.r0 < N2) this.r0 = Math.min(N2, this.r0 * 1.06);
    if (nl[1] > this.max1) this.r1 *= 0.9; else if (nl[1] < this.max1 * 0.7 && this.r1 < M2) this.r1 = Math.min(M2, this.r1 * 1.05);
    if (this.r0 < 9) this.r0 = 9; if (this.r1 < this.r0 + 64) this.r1 = this.r0 + 64;
    this.lods[0] = nl[0]; this.lods[1] = nl[1]; this.lods[2] = nl[2]; nl[0] = nl[1] = nl[2] = 0;
    // upload the rows in use in one call (three would send the whole texture)
    const rd = this.app.renderer, props = rd.properties.get(this.boneTex);
    if (!props || !props.__webglTexture) { this.boneTex.needsUpdate = true; return; }
    if (this.high === 0) return;
    const gl = rd.getContext(); rd.state.bindTexture(gl.TEXTURE_2D, props.__webglTexture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TEXW, this.high, gl.RGBA, gl.FLOAT, this.bones, 0);
  }
}
