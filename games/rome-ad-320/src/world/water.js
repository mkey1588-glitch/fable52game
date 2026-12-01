// The Tiber: a ribbon drawn after the opaque scene (LAYER.AFTER) so that its shader can read the finished
// frame: the sky and what stands on the banks reflected in it, the bed showing through the shallows, silt
// in the channel. The shader lives in water_glsl_*.js, the baked maps in water_map.js / water_tex.js.
import * as THREE from 'three';
import { RIVER_EXT as RIVER } from './data.js';
import { GU } from '../render/materials.js';
import { FRAME, LAYER } from '../render/frame.js';
import { WATER_VERT, WATER_FRAG } from './water_glsl_main.js';
import { makeRippleTextures } from './water_tex.js';
import { MAP_LW } from './water_map.js';
import { bakeRiverMap } from './water_bake.js';
import { makeUnderwater } from './water_under.js';

// Smooth centreline samples every ~step metres: [x, z, halfWidth, tangentX, tangentZ, along]
export function riverSamples(step = 24) {
  const P = RIVER, out = []; let along = 0, prev = null;
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    const len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), n = Math.max(2, Math.round(len / step));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      const cr = (a, b, c, d) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      const x = cr(p0[0], p1[0], p2[0], p3[0]), z = cr(p0[1], p1[1], p2[1], p3[1]), hw = p1[2] + (p2[2] - p1[2]) * t;
      if (prev) along += Math.hypot(x - prev[0], z - prev[1]);
      prev = [x, z]; out.push([x, z, hw, 0, 0, along]);
    }
  }
  const L = P[P.length - 1]; along += Math.hypot(L[0] - prev[0], L[1] - prev[1]); out.push([L[0], L[1], L[2], 0, 0, along]);
  for (let i = 0; i < out.length; i++) {
    const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    out[i][3] = (b[0] - a[0]) / l; out[i][4] = (b[1] - a[1]) / l;
  }
  return out;
}

export const WATER_CROSS = 13;                     // vertices across the ribbon
// Ribbon geometry from fine centreline samples F. Inside the city (along a0..a1) it spans the whole mapped
// strip (it runs under the banks); beyond, only the channel. aFlow = (across: -1..1 between the nominal banks,
// along: metres from the upstream end), aLat = (half-width of the channel, metres from the centreline).
export function riverGeometry(F, a0, a1) {
  const n = F.length, cross = WATER_CROSS;
  const pos = new Float32Array(n * cross * 3), flow = new Float32Array(n * cross * 2), lat = new Float32Array(n * cross * 2), dir = new Float32Array(n * cross * 2), idx = [];
  for (let i = 0; i < n; i++) {
    const [x, z, hw, tx, tz, al] = F[i], out = Math.max(a0 - al, al - a1, 0), w = MAP_LW + (hw + 16 - MAP_LW) * Math.min(1, out / 120);
    for (let c = 0; c < cross; c++) {
      const l = -w + 2 * w * c / (cross - 1), k = i * cross + c;
      pos[k * 3] = x - tz * l; pos[k * 3 + 1] = 0; pos[k * 3 + 2] = z + tx * l;
      flow[k * 2] = l / hw; flow[k * 2 + 1] = al; lat[k * 2] = hw; lat[k * 2 + 1] = l; dir[k * 2] = tx; dir[k * 2 + 1] = tz;
    }
    if (i < n - 1) for (let c = 0; c < cross - 1; c++) { const a = i * cross + c, b = a + 1, d = a + cross, e = d + 1; idx.push(a, b, d, b, e, d); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aFlow', new THREE.BufferAttribute(flow, 2));
  g.setAttribute('aLat', new THREE.BufferAttribute(lat, 2)); g.setAttribute('aDir', new THREE.BufferAttribute(dir, 2));
  g.setIndex(idx); g.computeBoundingSphere();
  return g;
}

export class Water {
  constructor(scene, engine) {
    this.scene = scene; this.engine = engine;
    const S = riverSamples(22); this.samples = S;
    const fine = riverSamples(9), city = fine.filter((f) => Math.abs(f[1]) < 3100), a0 = city[0][5], a1 = city[city.length - 1][5];
    const F = fine.filter((f, i) => (f[5] > a0 - 200 && f[5] < a1 + 200) || i % 4 === 0 || i === fine.length - 1);   // coarser beyond the city
    const rip = makeRippleTextures(256);
    this.uniforms = {
      ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights), ...GU, ...FRAME,
      uBoats: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 0, 0)) },   // x, z, heading, speed
      uWBoatD: { value: Array.from({ length: 8 }, () => new THREE.Vector2(1, 0)) },        // cos, sin of the heading
      uWLift: { value: 0.4 },                              // height of the ribbon above the water: the wet band on the banks
      uWEnv: { value: null }, uWEnvP: { value: new THREE.Vector4(0, 0, 0, 0) },            // sky environment (PMREM): texel w, texel h, max mip, present
      uWVP: { value: new THREE.Matrix4() },                // world -> clip, for marching reflections
      uWUp: { value: new THREE.Vector3() },                // world height of a pixel = eye height + depth * (dot(xy, uv - 0.5) + z)
      uWK: { value: new THREE.Vector4(1, 0, 0, 0) },       // reflections on (0..1), angle of one pixel, -, -
      uWRip: { value: rip[0] }, uWRipC: { value: rip[1] },   // slopes of wind ripples, of the current's swells
      uWMap: { value: bakeRiverMap(F, WATER_CROSS, a0, a1) }, uWMapP: { value: new THREE.Vector4(a0, 1 / (a1 - a0), 0.5 / MAP_LW, 0) },
    };
    // no depth write: the ribbon rides above the true surface, and spray or rings drawn after it must not be cut off
    const make = (defines) => new THREE.ShaderMaterial({ vertexShader: WATER_VERT, fragmentShader: WATER_FRAG, uniforms: this.uniforms, defines, side: THREE.DoubleSide, lights: true, depthWrite: false });
    this.material = make({}); this.plain = make({ W_NOFRAME: 1 });     // plain: for a frame that cannot be read while it is drawn
    this.mesh = new THREE.Mesh(riverGeometry(F, a0, a1), this.material);
    this.mesh.name = 'tiber'; this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false;
    this.mesh.layers.set(LAYER.AFTER); this.mesh.renderOrder = -100; this.mesh.receiveShadow = true;
    this.mesh.onBeforeRender = (r, sc, camera) => this._frame(camera);
    scene.add(this.mesh);
    this.under = makeUnderwater(this.uniforms); scene.add(this.under);
    if (engine && engine.useAfter) engine.useAfter();
  }
  // Values that depend on the camera of this very frame.
  _frame(camera) {
    const u = this.uniforms, y = camera.position.y;
    u.uWLift.value = y > 0.06 && this.mesh.material === this.material ? Math.min(0.45, y * 0.5) : 0;
    u.uWVP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const cw = camera.matrixWorld.elements, pe = camera.projectionMatrix.elements;
    u.uWUp.value.set(2 * cw[1] / pe[0], 2 * cw[5] / pe[5], -cw[9]);
    u.uWK.value.x = 1 - THREE.MathUtils.smoothstep(y, 160, 420);
    u.uWK.value.y = 2 / (camera.projectionMatrix.elements[5] * FRAME.uRes.value.y);
    const env = this.scene.environment;
    if (env && env.image && env.mapping === THREE.CubeUVReflectionMapping) {
      const h = env.image.height, maxMip = Math.log2(h) - 2;
      u.uWEnv.value = env; u.uWEnvP.value.set(1 / (3 * Math.max(Math.pow(2, maxMip), 112)), 1 / h, maxMip, 1);
    } else u.uWEnvP.value.w = 0;
  }
  // sky: Sky instance; boats: array of up to 8 { x, z, heading, speed }. Light, wind, rain and time come from GU.
  update(time, sky, fogDensity, rain, boats) {
    const e = this.engine, loop = !!(e && e.rt && e.rt.samples === 0 && (!FRAME.tColor.value || FRAME.tColor.value === e.rt.texture));   // reading the target being drawn
    this.mesh.material = loop ? this.plain : this.material;
    this.under.visible = !loop && !!(e && e.camera) && e.camera.position.y < 0.15;
    const B = this.uniforms.uBoats.value;
    const D = this.uniforms.uWBoatD.value;
    for (let i = 0; i < 8; i++) { const b = boats && boats[i]; if (b) { B[i].set(b.x, b.z, b.heading, b.speed); D[i].set(Math.cos(b.heading), Math.sin(b.heading)); } else B[i].set(0, 0, 0, 0); }
  }
}
