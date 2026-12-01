// Measures the sky that was just drawn, on the GPU, into a few texels that are read back without stalling:
// what the sun and the moon lose on the way down, the mean brightness of the sky dome, of the horizon and
// of the zenith. The scene's light is derived from these numbers (sky.js), so shade is filled by the very sky
// that is on screen.
import * as THREE from 'three';
import { ATMO_GLSL, ATMO_LOOKUP_GLSL } from './sky_atmo.js';
import { SKY_READ_GLSL } from './sky_view.js';
import { fsPass } from './sky_lut.js';

const FRAG = /* glsl */`
precision highp float; varying vec2 vUv;
${ATMO_GLSL}
${ATMO_LOOKUP_GLSL}
uniform sampler2D uFogT; uniform vec3 uFogSun; uniform vec4 uFogP, uFogG, uProbe;   // uProbe: sin altitude of sun, of moon, eye height km
${SKY_READ_GLSL}
vec3 sky(float phi, float sinEl){
  float cl = sqrt(max(0.0, 1.0 - uFogSun.y*uFogSun.y)), ce = sqrt(max(0.0, 1.0 - sinEl*sinEl));
  float u = sin(phi*0.5), v = sqrt(sinEl), c = ce*cos(phi)*cl + sinEl*uFogSun.y;
  return romeSkyA(u, v).rgb + romeSkyB(u, v)*min(romeMie(c), 2.0);       // the disc of glare right at the sun belongs to the sun
}
void main(){
  int px = int(gl_FragCoord.x), k = px/2; float r0 = RG + uProbe.z; vec3 o = vec3(0.0);
  if (k == 0) o = atmoSun(r0, uProbe.x);               // what the sun keeps on its way down to the eye; the moon
  else if (k == 1) o = atmoSun(r0, uProbe.y);
  else if (k == 2) {                                   // mean radiance of the dome, weighted by the cosine to the zenith
    for (int i = 0; i < 12; i++) for (int j = 0; j < 8; j++)
      o += sky(3.14159265*(float(i) + 0.5)/12.0, sqrt((float(j) + 0.5)/8.0));
    o /= 96.0;
  } else if (k == 3) {                                 // mean of the horizon ring
    for (int i = 0; i < 16; i++) o += sky(3.14159265*(float(i) + 0.5)/16.0, 0.0);
    o /= 16.0;
  } else if (k == 4) o = sky(1.5708, 1.0);             // zenith
  else if (k == 5) o = sky(0.0, 0.0);                  // horizon under the light
  else if (k == 6) o = sky(3.14159265, 0.0);           // horizon opposite
  else if (k == 7) o = atmoSun(RG + 2.3, uProbe.x);    // the sun where the cumulus are, and where the cirrus are
  else o = atmoSun(RG + 9.0, uProbe.x);
  // each number as 16 bits of its logarithm (2^-24 .. 2^8) in two bytes; a value takes two texels: (r, r, g, g) (b, b, -, -).
  // (Bytes, because reading floats back makes the browser wait for the GPU.)
  vec3 v = floor(clamp((log2(max(o, vec3(6e-8))) + 24.0)/32.0, 0.0, 1.0)*65535.0 + 0.5), hi = floor(v/256.0), lo = v - hi*256.0;
  gl_FragColor = (px - k*2 == 0 ? vec4(hi.r, lo.r, hi.g, lo.g) : vec4(hi.b, lo.b, 0.0, 255.0)) / 255.0;
}`;

const N = 9;                                          // numbers measured (see the shader)
export class SkyProbe {
  // tables: SkyTables; fogU: the fog uniforms (the probe reads the sky exactly as the dome does)
  constructor(renderer, tables, fogU) {
    this.renderer = renderer;
    this.rt = new THREE.WebGLRenderTarget(N * 2, 1, { type: THREE.UnsignedByteType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.pass = fsPass(FRAG, { uAtmo: tables.uAtmo, tAtmoTr: { value: tables.tr.texture }, tAtmoMs: { value: tables.ms.texture },
      uFogT: { value: tables.view.texture }, uFogSun: fogU.uFogSun, uFogP: fogU.uFogP, uFogG: fogU.uFogG, uProbe: { value: new THREE.Vector4() } });
    this.buf = new Uint8Array(N * 8); this.out = new Float32Array(N * 3); this.busy = false; this.failed = false;
  }
  // Draw and read. sync = true blocks (used once at start and after a jump in time); otherwise the numbers arrive a
  // frame or two later in this.out.
  measure(sinSun, sinMoon, eyeKm, sync) {
    if (this.busy && !sync) return;
    this.pass.uniforms.uProbe.value.set(sinSun, sinMoon, Math.max(0.002, eyeKm), 0);
    this.pass.render(this.renderer, this.rt);
    const b = this.buf, dec = (i) => { const v = b[i] * 256 + b[i + 1]; return v ? Math.pow(2, v / 65535 * 32 - 24) : 0; };
    const done = () => { for (let k = 0; k < N; k++) { this.out[k * 3] = dec(k * 8); this.out[k * 3 + 1] = dec(k * 8 + 2); this.out[k * 3 + 2] = dec(k * 8 + 4); } };
    if (sync) { this.renderer.readRenderTargetPixels(this.rt, 0, 0, N * 2, 1, b); done(); return; }
    this.busy = true;
    this.renderer.readRenderTargetPixelsAsync(this.rt, 0, 0, N * 2, 1, b).then(done, () => { this.failed = true; }).finally(() => { this.busy = false; });
    const gl = this.renderer.getContext(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);     // three leaves its pack buffer bound while it waits: that would break every other read-back
  }
  get(k, out) { const o = this.out; return out.set(o[k * 3], o[k * 3 + 1], o[k * 3 + 2]); }
}
