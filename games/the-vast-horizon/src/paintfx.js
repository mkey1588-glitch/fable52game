// Painterly filter: anisotropic Kuwahara (Kyprianidis et al.), at half resolution by default.
//   1. structure tensor of the image (Sobel on RGB)  2. Gaussian-smoothed → stroke orientation + anisotropy
//   3. 8-sector Kuwahara over an ellipse stretched along the strokes: each pixel takes the mean of its calmest
//      sectors → flat brush-like patches, edges kept.
// The pass does not write the frame: the grade pass mixes `texture` into the image by LOOK.paint (ink lines after).
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

const SAFE = `vec3 S(sampler2D t, vec2 uv){ vec3 c = texture2D(t, uv).rgb; return (any(isnan(c)) || any(isinf(c))) ? vec3(0.0) : clamp(c, 0.0, 4.0); }`;
const TENSOR = `uniform sampler2D tSrc; uniform vec2 uStep; varying vec2 vUv;
${SAFE}
void main(){
  vec3 a = S(tSrc, vUv + vec2(-uStep.x, -uStep.y)), b = S(tSrc, vUv + vec2(0.0, -uStep.y)), c = S(tSrc, vUv + vec2(uStep.x, -uStep.y));
  vec3 d = S(tSrc, vUv + vec2(-uStep.x, 0.0)),                                         f = S(tSrc, vUv + vec2(uStep.x, 0.0));
  vec3 g = S(tSrc, vUv + vec2(-uStep.x, uStep.y)), h = S(tSrc, vUv + vec2(0.0, uStep.y)), i = S(tSrc, vUv + vec2(uStep.x, uStep.y));
  vec3 gx = (c + 2.0 * f + i - a - 2.0 * d - g) * 0.25;
  vec3 gy = (g + 2.0 * h + i - a - 2.0 * b - c) * 0.25;
  gl_FragColor = vec4(dot(gx, gx), dot(gx, gy), dot(gy, gy), 1.0);
}`;

const ORIENT = `uniform sampler2D tTensor; uniform vec2 uTexel; varying vec2 vUv;
void main(){
  vec3 s = vec3(0.0); float ws = 0.0;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    float w = exp(-float(x * x + y * y) / 4.5);
    s += texture2D(tTensor, vUv + vec2(float(x), float(y)) * uTexel * 1.5).rgb * w; ws += w;
  }
  s /= ws;
  float E = s.x, F = s.y, G = s.z;
  float root = sqrt((E - G) * (E - G) + 4.0 * F * F);
  float l1 = 0.5 * (E + G + root), l2 = 0.5 * (E + G - root);
  vec2 v = vec2(l1 - E, -F);
  vec2 t = length(v) > 1e-6 ? normalize(v) : vec2(0.0, 1.0);
  float A = (l1 + l2 > 1e-6) ? (l1 - l2) / (l1 + l2) : 0.0;
  gl_FragColor = vec4(t, A, 1.0);
}`;

const KUWAHARA = `uniform sampler2D tSrc, tOri; uniform vec2 uTexel; uniform float uRadius, uQ, uAniso; varying vec2 vUv;
${SAFE}
void main(){
  vec4 o = texture2D(tOri, vUv);
  vec2 t = any(isnan(o.xy)) ? vec2(0.0, 1.0) : o.xy; float A = isnan(o.z) ? 0.0 : o.z * uAniso;
  float a = uRadius * clamp((1.0 + A), 0.5, 2.0), b = uRadius * clamp(1.0 / (1.0 + A), 0.5, 2.0);
  mat2 R = mat2(t.x, t.y, -t.y, t.x);   // major axis along the stroke direction
  vec3 m[8]; vec3 s[8]; float w[8];
  vec3 c0 = S(tSrc, vUv);
  for (int k = 0; k < 8; k++) { m[k] = c0; s[k] = c0 * c0; w[k] = 1.0; }
  for (int ring = 1; ring <= 3; ring++) {
    float r = float(ring) / 3.0, rw = exp(-r * r * 1.5);
    for (int j = 0; j < 16; j++) {
      float ang = (float(j) + 0.5 * float(ring - 1)) * 0.39269908;
      vec2 u = r * vec2(cos(ang), sin(ang));
      vec3 c = S(tSrc, vUv + R * vec2(a * u.x, b * u.y) * uTexel);
      int kA = j / 2, kB = (j % 2 == 0) ? (kA + 7) % 8 : (kA + 1) % 8;
      m[kA] += c * rw; s[kA] += c * c * rw; w[kA] += rw;
      m[kB] += c * rw * 0.5; s[kB] += c * c * rw * 0.5; w[kB] += rw * 0.5;
    }
  }
  vec3 acc = vec3(0.0); float aw = 0.0;
  for (int k = 0; k < 8; k++) {
    vec3 mu = m[k] / w[k], var = abs(s[k] / w[k] - mu * mu);
    float sig = var.r + var.g + var.b;
    float wk = 1.0 / (1.0 + pow(255.0 * sig, 0.5 * uQ));
    acc += mu * wk; aw += wk;
  }
  gl_FragColor = vec4(acc / aw, 1.0);
}`;

const rtOpts = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };

export class PaintPass extends Pass {
  constructor(look) {
    super();
    this.look = look; this.needsSwap = false;
    this.rtT = new THREE.WebGLRenderTarget(2, 2, rtOpts); this.rtO = new THREE.WebGLRenderTarget(2, 2, rtOpts); this.rtP = new THREE.WebGLRenderTarget(2, 2, rtOpts);
    const mk = (fs, uniforms) => new FullScreenQuad(new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false }));
    this.qT = mk(TENSOR, { tSrc: { value: null }, uStep: { value: new THREE.Vector2() } });
    this.qO = mk(ORIENT, { tTensor: { value: this.rtT.texture }, uTexel: { value: new THREE.Vector2() } });
    this.qK = mk(KUWAHARA, { tSrc: { value: null }, tOri: { value: this.rtO.texture }, uTexel: { value: new THREE.Vector2() }, uRadius: look.paintRadius, uQ: look.paintSharp, uAniso: look.paintAniso });
    this.texture = this.rtP.texture;
    this.w = 2; this.h = 2; this.full = null;
  }
  setSize(w, h) { this.fw = w; this.fh = h; this.full = null; }
  render(renderer, writeBuffer, readBuffer) {
    const full = !!this.look.paintFull.value;
    if (full !== this.full) {
      const w = Math.max(2, Math.round(this.fw / (full ? 1 : 2))), h = Math.max(2, Math.round(this.fh / (full ? 1 : 2)));
      for (const rt of [this.rtT, this.rtO, this.rtP]) rt.setSize(w, h);
      this.w = w; this.h = h; this.full = full;
    }
    const src = readBuffer.texture;
    this.qT.material.uniforms.tSrc.value = src; this.qT.material.uniforms.uStep.value.set(1 / this.w, 1 / this.h);
    this.qO.material.uniforms.uTexel.value.set(1 / this.w, 1 / this.h);
    this.qK.material.uniforms.tSrc.value = src; this.qK.material.uniforms.uTexel.value.set(1 / this.w, 1 / this.h);
    renderer.setRenderTarget(this.rtT); this.qT.render(renderer);
    renderer.setRenderTarget(this.rtO); this.qO.render(renderer);
    renderer.setRenderTarget(this.rtP); this.qK.render(renderer);
  }
  dispose() { for (const rt of [this.rtT, this.rtO, this.rtP]) rt.dispose(); for (const q of [this.qT, this.qO, this.qK]) { q.material.dispose(); q.dispose(); } }
}
