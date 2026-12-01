// Draws the atmosphere tables on the GPU: transmittance and multiple scattering (when the haze changes),
// the sky-view atlas (every fourth frame; it is 128 x 64 texels).
import * as THREE from 'three';
import { ATMO, ATMO_TR_FRAG, ATMO_MS_FRAG } from './sky_atmo.js';
import { SKY_VIEW_FRAG, SKY_W, SKY_H } from './sky_view.js';

const FS_VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const fsGeo = new THREE.BufferGeometry();
fsGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
fsGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

// A full-screen pass: { material, uniforms, render(renderer, target) }
export function fsPass(fragmentShader, uniforms, extra = {}) {
  const material = new THREE.ShaderMaterial({ vertexShader: FS_VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...extra });
  const mesh = new THREE.Mesh(fsGeo, material); mesh.frustumCulled = false;
  const scene = new THREE.Scene(); scene.add(mesh);
  return { material, uniforms, render(renderer, target) {
    const old = renderer.getRenderTarget();
    renderer.setRenderTarget(target); renderer.render(scene, fsCam); renderer.setRenderTarget(old);
  } };
}
export function target(w, h, opts = {}) {
  const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, stencilBuffer: false, ...opts });
  rt.texture.minFilter = opts.minFilter || THREE.LinearFilter; rt.texture.magFilter = THREE.LinearFilter;
  rt.texture.wrapS = rt.texture.wrapT = opts.wrap || THREE.ClampToEdgeWrapping; rt.texture.generateMipmaps = !!opts.mips;
  return rt;
}

export class SkyTables {
  constructor(renderer) {
    this.renderer = renderer;
    this.uAtmo = { value: new THREE.Vector4(0.02, ATMO.HM, 0, 0) };
    this.tr = target(ATMO.TR_W, ATMO.TR_H); this.ms = target(ATMO.MS_N, ATMO.MS_N); this.view = target(SKY_W * 2, SKY_H);
    const tabs = { tAtmoTr: { value: this.tr.texture }, tAtmoMs: { value: this.ms.texture } };
    this.pTr = fsPass(ATMO_TR_FRAG, { uAtmo: this.uAtmo });
    this.pMs = fsPass(ATMO_MS_FRAG, { uAtmo: this.uAtmo, tAtmoTr: tabs.tAtmoTr });
    this.pView = fsPass(SKY_VIEW_FRAG, { uAtmo: this.uAtmo, ...tabs,
      uSkyE: { value: new THREE.Vector3(1, 1, 1) }, uSkyFloor: { value: new THREE.Vector3() }, uSkyP: { value: new THREE.Vector4(0.5, 0.05, 0, 0) } });
    this.haze = -1;
  }
  // haze: aerosol scattering coefficient at the ground (1/km). The tables are redone when it has moved by 2 %.
  setHaze(haze) {
    if (Math.abs(haze - this.haze) < this.haze * 0.02) return false;
    this.haze = haze; this.uAtmo.value.x = haze;
    this.pTr.render(this.renderer, this.tr); this.pMs.render(this.renderer, this.ms);
    return true;
  }
  // sinAlt: sine of the light's altitude; E: its irradiance above the atmosphere (Vector3); eyeKm: height of the eye;
  // floor: glow of the night sky (Vector3); direct: share of the haze that stands in the light itself (less under cloud)
  drawView(sinAlt, E, eyeKm, floor, direct = 1) {
    const u = this.pView.uniforms;
    u.uSkyE.value.copy(E); u.uSkyFloor.value.copy(floor); u.uSkyP.value.set(sinAlt, Math.max(0.002, eyeKm), direct, 0);
    this.pView.render(this.renderer, this.view);
  }
}
