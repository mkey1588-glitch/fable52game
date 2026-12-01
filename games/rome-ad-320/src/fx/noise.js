// Tiling noise for the effect shaders: one small RGBA texture made at start-up (no assets).
//   r, g  two independent cloud noises (fbm, 4 octaves, base period 4)
//   b     finer cloud noise (base period 8)
//   a     billowed noise (ridges between cells): puff edges, flame tongues
import * as THREE from 'three';

const N = 128;
function hash(x, y, s) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296;
}
// value noise that repeats every `per` lattice cells
function vn(x, y, per, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const x0 = ((xi % per) + per) % per, y0 = ((yi % per) + per) % per, x1 = (x0 + 1) % per, y1 = (y0 + 1) % per;
  const a = hash(x0, y0, s), b = hash(x1, y0, s), c = hash(x0, y1, s), d = hash(x1, y1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(u, v, per, s, billow) {
  let amp = 0.5, sum = 0, norm = 0;
  for (let o = 0; o < 4; o++) {
    let n = vn(u * per, v * per, per, s + o * 31);
    if (billow) n = 1 - Math.abs(n * 2 - 1);
    sum += n * amp; norm += amp; amp *= 0.5; per *= 2;
  }
  return sum / norm;
}

let tex = null;
export function noiseTexture() {
  if (tex) return tex;
  const d = new Uint8Array(N * N * 4), st = (x, lo, hi) => Math.max(0, Math.min(255, Math.round((x - lo) / (hi - lo) * 255)));
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = (i + 0.5) / N, v = (j + 0.5) / N, k = (j * N + i) * 4;
    d[k] = st(fbm(u, v, 4, 11, false), 0.2, 0.8);
    d[k + 1] = st(fbm(u, v, 4, 57, false), 0.2, 0.8);
    d[k + 2] = st(fbm(u, v, 8, 91, false), 0.2, 0.8);
    d[k + 3] = st(fbm(u, v, 4, 133, true), 0.25, 0.95);
  }
  tex = new THREE.DataTexture(d, N, N, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true; tex.colorSpace = THREE.NoColorSpace; tex.needsUpdate = true;
  return tex;
}
