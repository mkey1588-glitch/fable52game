// Shared plumbing for the frame pipeline: full-screen passes, render targets, the camera block every
// depth-reading pass uses, and small GLSL helpers.
import * as THREE from 'three';

export const FS_VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
export const fsGeo = new THREE.BufferGeometry();
fsGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
fsGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
export const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

// A full-screen pass: { m (material), mesh, scene, u (uniforms) }. opts: { defines, blending, extra material fields }.
export function pass(frag, uniforms, opts = {}) {
  const m = new THREE.ShaderMaterial({ vertexShader: FS_VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...opts });
  const mesh = new THREE.Mesh(fsGeo, m); mesh.frustumCulled = false;
  const scene = new THREE.Scene(); scene.add(mesh); scene.matrixWorldAutoUpdate = false;
  return { m, mesh, scene, u: uniforms };
}
export function run(renderer, p, target) { renderer.setRenderTarget(target); renderer.render(p.scene, fsCam); }

// Render target without depth. type: THREE texture type; fmt: THREE format; linear: filtering.
export function target(w, h, type = THREE.HalfFloatType, fmt = THREE.RGBAFormat, linear = true, count = 1) {
  const t = new THREE.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), { type, format: fmt, depthBuffer: false, stencilBuffer: false, count });
  for (const x of t.textures) { x.minFilter = x.magFilter = linear ? THREE.LinearFilter : THREE.NearestFilter; x.generateMipmaps = false; }
  return t;
}

// The camera as the depth-reading passes see it. Fill with setCamera() once per frame.
export const CAM = {
  uZ: { value: new THREE.Vector4() },          // distance = uZ.x / (depth + uZ.y); uZ.z = far; uZ.w = 1 when reversed
  uTan: { value: new THREE.Vector2() },        // tan(half fov) * (aspect, 1)
  uViewInv: { value: new THREE.Matrix4() }, uView: { value: new THREE.Matrix4() },
  uCamPos: { value: new THREE.Vector3() },
  uFull: { value: new THREE.Vector4() },       // full-resolution size and texel
};
export function setCamera(cam, w, h, reversed) {
  const n = cam.near, f = cam.far, t = Math.tan(THREE.MathUtils.degToRad(cam.fov) * 0.5);
  if (reversed) CAM.uZ.value.set(f * n / (f - n), n / (f - n), f, 1); else CAM.uZ.value.set(-f * n / (f - n), -f / (f - n), f, 0);
  CAM.uTan.value.set(t * cam.aspect, t);
  CAM.uViewInv.value.copy(cam.matrixWorld); CAM.uView.value.copy(cam.matrixWorldInverse);
  CAM.uCamPos.value.setFromMatrixPosition(cam.matrixWorld);
  CAM.uFull.value.set(w, h, 1 / w, 1 / h);
}

export const CAM_GLSL = /* glsl */`
uniform vec4 uZ, uFull; uniform vec2 uTan; uniform mat4 uViewInv, uView; uniform vec3 uCamPos;
// metres in front of the camera from a depth-buffer value; the sky (nothing drawn) comes out at the far plane
float linZ(float d){ return uZ.x / (d + uZ.y); }
bool isSky(float z){ return z > uZ.z * 0.98; }
// view-space position (camera looks down -z) from screen uv and distance
vec3 viewAt(vec2 uv, float z){ return vec3((uv*2.0 - 1.0) * uTan * z, -z); }
vec3 worldAt(vec2 uv, float z){ return (uViewInv * vec4(viewAt(uv, z), 1.0)).xyz; }
vec2 uvOf(vec3 v){ return (v.xy / (-v.z * uTan)) * 0.5 + 0.5; }
`;

export const NOISE_GLSL = /* glsl */`
float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
// interleaved gradient noise (Jimenez): well distributed over any 3x3 neighbourhood
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
// 4x4 ordered pattern, 0..15/16 (each value once per block)
float bayer4(vec2 p){ ivec2 q = ivec2(p) & 3; int b = (q.x ^ q.y); int v = ((b & 1) << 3) | ((q.y & 1) << 2) | ((b & 2) >> 0) | ((q.y & 2) >> 1); return float(v) / 16.0; }
float luma(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
`;
// Octahedral packing of a unit vector in two 0..1 numbers.
export const OCT_GLSL = /* glsl */`
vec2 octEnc(vec3 n){ n /= (abs(n.x) + abs(n.y) + abs(n.z)); vec2 e = n.z >= 0.0 ? n.xy : (1.0 - abs(n.yx)) * vec2(n.x >= 0.0 ? 1.0 : -1.0, n.y >= 0.0 ? 1.0 : -1.0); return e*0.5 + 0.5; }
vec3 octDec(vec2 e){ e = e*2.0 - 1.0; vec3 n = vec3(e, 1.0 - abs(e.x) - abs(e.y)); float t = max(-n.z, 0.0); n.x += n.x >= 0.0 ? -t : t; n.y += n.y >= 0.0 ? -t : t; return normalize(n); }
`;

// Development aid: the value of a texture at uv, read back as four floats (slow; never call per frame).
let probe = null;
export function readTexel(renderer, texture, u, v) {
  if (!probe) probe = { p: pass('precision highp float; uniform sampler2D t; uniform vec2 at; void main(){ gl_FragColor = texture2D(t, at); }', { t: { value: null }, at: { value: new THREE.Vector2() } }), rt: target(1, 1, THREE.FloatType, THREE.RGBAFormat, false) };
  probe.p.u.t.value = texture; probe.p.u.at.value.set(u, v);
  const prev = renderer.getRenderTarget(); run(renderer, probe.p, probe.rt);
  const out = new Float32Array(4); renderer.readRenderTargetPixels(probe.rt, 0, 0, 1, 1, out); renderer.setRenderTarget(prev);
  return Array.from(out);
}
