// Material for anything the effects draw on LAYER.AFTER: shares the app's uniforms (light, fog, frame),
// blends with premultiplied alpha (so one pool can hold both smoke and lights) and writes no depth.
import * as THREE from 'three';
import { GU } from '../render/materials.js';
import { FRAME } from '../render/frame.js';
import { FXU } from './glsl.js';

// vert, frag: functions of `vatmos` (fog per vertex?) returning GLSL; opts: { uniforms }
export function fxMaterial(vatmos, vert, frag, opts = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...GU, ...FRAME, ...FXU, ...(opts.uniforms || {}) },
    defines: vatmos ? { FX_VATMOS: 1 } : {},
    vertexShader: vert(vatmos), fragmentShader: frag(vatmos),
    transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.NormalBlending, side: THREE.DoubleSide, toneMapped: false,
  });
}
