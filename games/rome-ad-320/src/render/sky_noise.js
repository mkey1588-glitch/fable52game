// The raw material of the clouds: one tiling 512 x 512 texture, drawn once at start on the GPU.
//   r: heaps (20 cells to the tile, a paraboloid of random size in each: see bub())
//   g: billows (cells at 16..64 per tile)      b: broad fields and lanes (smooth noise, 3 to the tile)
//   a: fibres for cirrus (smooth noise stretched 6:1 and warped)
import * as THREE from 'three';
import { fsPass, target } from './sky_lut.js';

const FRAG = /* glsl */`
precision highp float; varying vec2 vUv;
float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)))*43758.5453); }
vec2 h2(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))))*43758.5453); }
// smooth noise and cell noise that repeat every 'per' lattice cells
float pn(vec2 p, vec2 per){
  vec2 i = floor(p), f = fract(p), u = f*f*f*(f*(f*6.0 - 15.0) + 10.0);
  float a = h1(mod(i, per)), b = h1(mod(i + vec2(1, 0), per)), c = h1(mod(i + vec2(0, 1), per)), d = h1(mod(i + vec2(1, 1), per));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float cell(vec2 p, float per){
  vec2 i = floor(p), f = fract(p); float m = 1.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)), o = h2(mod(i + g, vec2(per)) + 17.0);
    vec2 r = g + o - f; m = min(m, dot(r, r));
  }
  return 1.0 - clamp(m*1.6, 0.0, 1.0);                  // rounded at the middle of each cell
}
// heaps: the upper envelope of paraboloids w - 1.6 d^2, one to a cell, of random size w (0.3 .. 1). Under a
// square root each becomes a half-ellipsoid, and their union a heap of bulges of many sizes.
float bub(vec2 p, float per){
  vec2 i = floor(p), f = fract(p); float m = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)), c = mod(i + g, vec2(per)), o = 0.15 + 0.7*h2(c + 17.0);
    vec2 r = g + o - f; float w = 0.3 + 0.7*h1(c + 41.0); w *= w*(3.0 - 2.0*w)*0.4 + 0.6;
    m = max(m, w - 1.6*dot(r, r));
  }
  return m;
}
float pfbm(vec2 uv, float f0, vec2 off){
  float s = 0.0, a = 0.5, f = f0;
  for (int i = 0; i < 5; i++) { s += a*pn(uv*f + off, vec2(f)); f *= 2.0; a *= 0.5; off += 7.0; }
  return s/0.96875;
}
float cfbm(vec2 uv, float f0){ return cell(uv*f0, f0)*0.625 + cell(uv*f0*2.0, f0*2.0)*0.25 + cell(uv*f0*4.0, f0*4.0)*0.125; }
void main(){
  vec2 uv = vUv;
  float shape = bub(uv*20.0, 20.0);
  float billow = cfbm(uv, 16.0), field = pfbm(uv, 3.0, vec2(31.0));
  vec2 w = uv + 0.035*vec2(pfbm(uv, 4.0, vec2(11.0)), pfbm(uv, 4.0, vec2(53.0)));          // warp, then stretch into fibres
  float fib = 0.0, a = 0.5; vec2 f = vec2(3.0, 18.0);
  for (int i = 0; i < 4; i++) { fib += a*pn(fract(w)*f + float(i)*9.0, f); f *= 2.0; a *= 0.5; }
  fib = fib/0.9375 * (0.55 + 0.9*pfbm(uv, 2.0, vec2(77.0)));
  gl_FragColor = vec4(shape, billow, field, clamp(fib, 0.0, 1.0));
}`;

// -> THREE.Texture (repeat wrap, mipmapped)
export function makeCloudNoise(renderer) {
  const rt = target(512, 512, { wrap: THREE.RepeatWrapping, mips: true, minFilter: THREE.LinearMipmapLinearFilter });
  fsPass(FRAG, {}).render(renderer, rt);
  return rt.texture;
}
