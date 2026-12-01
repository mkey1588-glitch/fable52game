// Noise for the surface shader as one small tiling texture, built here at start-up (nothing is downloaded).
// Reading filtered noise from mip levels is what keeps fine detail from shimmering at a distance, and one
// fetch stands for a dozen hashed lattice lookups.
//   r  value noise, one random value per texel
//   g  fbm (five octaves, lattice 8..128 texels), mean 0.5
//   b  cells: distance to the nearest of some 700 scattered points (0 at a point .. 1 at 10 texels or more)
//   a  ridged fbm: bright crests along winding lines (veins, cracks, creases)
import * as THREE from 'three';
import { hash2i } from '../core/util.js';

export const NOISE_SIZE = 256;

function lattice(period, seed) {                    // tiling value noise with quintic interpolation
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
    const h = (i, j) => hash2i(((i % period) + period) % period, ((j % period) + period) % period, seed) / 4294967296;
    const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}
function stretch(f, lo, hi) {                        // spread a field over 0..1 between two quantiles
  const s = Float32Array.from(f).sort(), a = s[Math.floor(s.length * lo)], b = s[Math.floor(s.length * hi)];
  for (let i = 0; i < f.length; i++) f[i] = Math.min(1, Math.max(0, (f[i] - a) / (b - a)));
  return f;
}

export function buildNoiseData(N = NOISE_SIZE) {
  const n = N * N, fbm = new Float32Array(n), rid = new Float32Array(n), cel = new Float32Array(n), out = new Uint8Array(n * 4);
  const octs = [[8, 0.5], [16, 0.25], [32, 0.125], [64, 0.0625], [128, 0.04]];
  const L1 = octs.map(([p], k) => lattice(p, 101 + k)), L2 = octs.map(([p], k) => lattice(p, 211 + k)), W = lattice(4, 77), W2 = lattice(4, 78);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let f = 0, r = 0; const wx = (W(x * 4 / N, y * 4 / N) - 0.5) * 14, wy = (W2(x * 4 / N, y * 4 / N) - 0.5) * 14;
    for (let k = 0; k < octs.length; k++) {
      const p = octs[k][0], a = octs[k][1];
      f += a * L1[k](x * p / N, y * p / N);
      const v = L2[k]((x + wx) * p / N, (y + wy) * p / N); r += a * (1 - Math.abs(2 * v - 1));
    }
    fbm[y * N + x] = f; rid[y * N + x] = r;
  }
  const G = 32, cs = N / G, px = new Float32Array(G * G), py = new Float32Array(G * G);   // scattered points: some cells empty, some crowded
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
    const gone = hash2i(i, j, 33) / 4294967296 < 0.3;
    px[j * G + i] = gone ? 1e6 : (i + hash2i(i, j, 31) / 4294967296) * cs; py[j * G + i] = (j + hash2i(i, j, 32) / 4294967296) * cs;
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const ci = Math.floor(x / cs), cj = Math.floor(y / cs); let d = 1e9;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      const a = ((ci + i) % G + G) % G, b = ((cj + j) % G + G) % G;
      const dx = px[b * G + a] + (ci + i - a) * cs - x - 0.5, dy = py[b * G + a] + (cj + j - b) * cs - y - 0.5; d = Math.min(d, dx * dx + dy * dy);
    }
    cel[y * N + x] = Math.min(1, Math.sqrt(d) / (cs * 1.25));
  }
  stretch(fbm, 0.004, 0.996); stretch(rid, 0.01, 0.999);
  for (let i = 0; i < n; i++) {
    out[i * 4] = hash2i(i % N, (i / N) | 0, 5) >>> 24; out[i * 4 + 1] = fbm[i] * 255 + 0.5; out[i * 4 + 2] = cel[i] * 255 + 0.5;
    out[i * 4 + 3] = Math.pow(rid[i], 3.0) * 255 + 0.5;
  }
  return out;
}

let tex = null;
export function noiseTexture() {
  if (tex) return tex;
  tex = new THREE.DataTexture(buildNoiseData(), NOISE_SIZE, NOISE_SIZE, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true; tex.anisotropy = 4; tex.colorSpace = THREE.NoColorSpace; tex.needsUpdate = true;
  return tex;
}
