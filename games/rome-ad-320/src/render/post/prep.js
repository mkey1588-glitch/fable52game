// Half-resolution working copy of the opaque scene's depth for the screen-space passes:
//   attachment 0 (R32F)  distance in front of the camera, metres (far plane = sky)
//   attachment 1 (RGBA8) view-space normal rebuilt from the full-resolution depth (octahedral in rg)
// Each half-res pixel takes the farthest of its four full-res texels: flat surfaces stay flat (the same
// corner is taken all over a plane) and silhouettes are not fattened, so objects get no dark outline.
import * as THREE from 'three';
import { pass, run, CAM, CAM_GLSL, OCT_GLSL } from './common.js';

const FRAG = /* glsl */`
precision highp float; precision highp sampler2D;
layout(location = 1) out highp vec4 oNormal;
uniform sampler2D tDepth;
${CAM_GLSL}
${OCT_GLSL}
float zAt(ivec2 p){ return linZ(texelFetch(tDepth, clamp(p, ivec2(0), ivec2(uFull.xy) - 1), 0).x); }
void main(){
  ivec2 hp = ivec2(gl_FragCoord.xy), fp = hp * 2;
  float a = zAt(fp), b = zAt(fp + ivec2(1, 0)), c = zAt(fp + ivec2(0, 1)), d = zAt(fp + ivec2(1, 1));
  float z = a; ivec2 at = fp;
  if (b > z) { z = b; at = fp + ivec2(1, 0); }
  if (c > z) { z = c; at = fp + ivec2(0, 1); }
  if (d > z) { z = d; at = fp + ivec2(1, 1); }
  // normal from the neighbours that lie on the same surface (the smaller depth step on each axis)
  vec2 uv = (vec2(at) + 0.5) * uFull.zw;
  float zl = zAt(at - ivec2(1, 0)), zr = zAt(at + ivec2(1, 0)), zd = zAt(at - ivec2(0, 1)), zu = zAt(at + ivec2(0, 1));
  vec3 P = viewAt(uv, z);
  vec3 dx = abs(zl - z) < abs(zr - z) ? P - viewAt(uv - vec2(uFull.z, 0.0), zl) : viewAt(uv + vec2(uFull.z, 0.0), zr) - P;
  vec3 dy = abs(zd - z) < abs(zu - z) ? P - viewAt(uv - vec2(0.0, uFull.w), zd) : viewAt(uv + vec2(0.0, uFull.w), zu) - P;
  vec3 n = normalize(cross(dx, dy));
  if (dot(n, P) > 0.0) n = -n;
  gl_FragColor = vec4(z, 0.0, 0.0, 1.0);
  oNormal = vec4(octEnc(n), 0.0, 1.0);
}`;

export class Prep {
  constructor() {
    this.p = pass(FRAG, { tDepth: { value: null }, ...CAM });
    this.rt = null;
  }
  resize(hw, hh) {
    if (this.rt && this.hw === hw && this.hh === hh) return;
    this.dispose(); this.hw = hw; this.hh = hh;
    const rt = new THREE.WebGLRenderTarget(hw, hh, { count: 2, type: THREE.FloatType, format: THREE.RedFormat, depthBuffer: false, stencilBuffer: false });
    const n = rt.textures[1]; n.type = THREE.UnsignedByteType; n.format = THREE.RGBAFormat;
    for (const t of rt.textures) { t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; }
    this.rt = rt; this.tZ = rt.textures[0]; this.tN = rt.textures[1];
  }
  render(renderer, depthTex) {
    this.p.u.tDepth.value = depthTex; run(renderer, this.p, this.rt);
  }
  dispose() { if (this.rt) { this.rt.dispose(); this.rt = null; } }
}
