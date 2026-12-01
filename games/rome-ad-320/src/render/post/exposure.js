// Automatic exposure. A 32x20 thumbnail of log-luminance is read back without stalling the frame; the
// metering (centre-weighted, between two percentiles so neither a black doorway nor the sun's disc decides)
// and the adaptation over about a second run on the CPU. Compensation is partial throughout (see target()),
// so a sunlit square stays bright and night stays in a lower key.
import * as THREE from 'three';
import { pass, run, target } from './common.js';

const W = 32, H = 20, LO = -14, RANGE = 24;        // stops covered by the 16-bit encoding
const FRAG = /* glsl */`
precision highp float; varying vec2 vUv; uniform sampler2D tSrc;
void main(){
  float l = dot(texture2D(tSrc, vUv).rgb, vec3(0.2126, 0.7152, 0.0722));
  float v = clamp((log2(max(l, 1e-6)) - (${LO}.0)) / ${RANGE}.0, 0.0, 1.0) * 255.0;
  gl_FragColor = vec4(floor(v) / 255.0, fract(v), 0.0, 1.0);
}`;

export class Exposure {
  constructor() {
    this.p = pass(FRAG, { tSrc: { value: null } });
    this.rt = target(W, H, THREE.UnsignedByteType, THREE.RGBAFormat, false);
    this.buf = new Uint8Array(W * H * 4); this.busy = false; this.vals = new Float32Array(W * H); this.wts = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x + 0.5) / W - 0.5, v = (y + 0.5) / H - 0.5; this.wts[y * W + x] = 1 - 0.75 * Math.min(1, (u * u + v * v) * 2.6); }
    this.order = Array.from({ length: W * H }, (_, i) => i);
    this.metered = null;                             // stops: log2 of the metered scene luminance
    this.ev = null;                                  // current exposure in stops (log2 of the multiplier)
    this.value = 1; this.min = -2.4; this.max = 4.2; this.fresh = false;
    this.curve = [[-11, 3.6], [-8, 3.1], [-4.5, 1.7], [-2, -0.1], [-0.3, -0.7], [1, -1.3], [3, -2.2]]; this.frame = 0; this.snapFrom = 0; this.readFrame = 0;
  }
  // tex: a small, filtered copy of the finished scene (a bloom level).
  meter(renderer, tex) {
    if (this.busy) return;
    this.p.u.tSrc.value = tex; run(renderer, this.p, this.rt);
    this.busy = true; const sent = this.frame;
    renderer.readRenderTargetPixelsAsync(this.rt, 0, 0, W, H, this.buf).then(() => { this.busy = false; this.readFrame = sent; this._measure(); }, () => { this.busy = false; });
    const gl = renderer.getContext(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);      // three leaves its read-back buffer bound while it waits; that would break any other readPixels
  }
  _measure() {
    const b = this.buf, v = this.vals, w = this.wts, o = this.order, n = W * H;
    let total = 0;
    for (let i = 0; i < n; i++) { v[i] = (b[i * 4] + b[i * 4 + 1] / 255) / 255 * RANGE + LO; total += w[i]; }
    o.sort((p, q) => v[p] - v[q]);
    let acc = 0, sum = 0, ws = 0;                    // mean of the stops between the 30th and 96th weighted percentile
    for (let k = 0; k < n; k++) {
      const i = o[k], a0 = acc / total; acc += w[i]; const a1 = acc / total, part = Math.max(0, Math.min(a1, 0.96) - Math.max(a0, 0.30));
      sum += v[i] * part; ws += part;
    }
    this.metered = sum / Math.max(ws, 1e-6); this.fresh = true;
  }
  // Exposure in stops wanted for a metered luminance (stops). The eye never compensates fully: a sunlit
  // square stays bright, a room readable but dim, the night low-key. CURVE: [metered, exposure] pairs.
  target(bias) {
    const C = this.curve, m = this.metered; let e = C[0][1];
    for (let i = 1; i < C.length; i++) { if (m <= C[i][0] || i === C.length - 1) { const t = (m - C[i - 1][0]) / (C[i][0] - C[i - 1][0]); e = C[i - 1][1] + (C[i][1] - C[i - 1][1]) * Math.max(0, Math.min(1, t)); break; } }
    return Math.max(this.min, Math.min(this.max, e + bias));
  }
  // Call every frame. cut: the view changed abruptly (adapt at once when the next reading of the new view arrives).
  update(dt, bias, cut) {
    this.frame++;
    if (cut) this.snapFrom = this.frame + 1;
    if (this.metered === null) return this.value;
    const want = this.target(bias);
    if (this.ev === null) this.ev = want;
    else if (this.snapFrom && this.fresh && this.readFrame >= this.snapFrom) { this.ev = want; this.snapFrom = 0; }
    else { const tau = want < this.ev ? 0.3 : 0.75; this.ev += (want - this.ev) * (1 - Math.exp(-dt / tau)); }
    this.fresh = false;
    return (this.value = Math.pow(2, this.ev));
  }
}
