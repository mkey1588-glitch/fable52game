// Tiling slope fields for the river surface, synthesised once from random spectra (no assets):
//   wind ripples: slopes of a field of short waves that mostly run along +u
//   current: slopes of the slow swells and boils of moving water (no preferred direction)
// Both have unit r.m.s. slope; the shader scales them. Mip-mapped, so distant water calms down by itself.
import * as THREE from 'three';
import { RNG } from '../core/util.js';

function fft(re, im, n, inv) {                       // in-place radix-2
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = 2 * Math.PI / len * (inv ? 1 : -1), wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k, b = a + len / 2, xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
}
function ifft2(re, im, n) {
  const r = new Float64Array(n), q = new Float64Array(n);
  for (let y = 0; y < n; y++) { for (let x = 0; x < n; x++) { r[x] = re[y * n + x]; q[x] = im[y * n + x]; } fft(r, q, n, true); for (let x = 0; x < n; x++) { re[y * n + x] = r[x]; im[y * n + x] = q[x]; } }
  for (let x = 0; x < n; x++) { for (let y = 0; y < n; y++) { r[y] = re[y * n + x]; q[y] = im[y * n + x]; } fft(r, q, n, true); for (let y = 0; y < n; y++) { re[y * n + x] = r[y]; im[y * n + x] = q[y]; } }
}
// Slopes (d/du, d/dv) of a random height field with amplitude spectrum amp(k, cosTheta), k in cycles per tile.
function slopeField(n, seed, amp) {
  const rng = new RNG(seed), N = n * n, sxr = new Float64Array(N), sxi = new Float64Array(N), syr = new Float64Array(N), syi = new Float64Array(N);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const kx = x < n / 2 ? x : x - n, ky = y < n / 2 ? y : y - n, k = Math.hypot(kx, ky); if (k < 0.5) continue;
    const a = amp(k, kx / k); if (a <= 0) continue;
    const ph = rng.f() * Math.PI * 2, g = a * Math.sqrt(-2 * Math.log(1 - rng.f() * 0.999)), hr = g * Math.cos(ph), hi = g * Math.sin(ph), i = y * n + x;
    sxr[i] = -kx * hi; sxi[i] = kx * hr; syr[i] = -ky * hi; syi[i] = ky * hr;      // i k H
  }
  ifft2(sxr, sxi, n); ifft2(syr, syi, n);
  let v = 0; for (let i = 0; i < N; i++) v += sxr[i] * sxr[i] + syr[i] * syr[i];
  const s = 1 / Math.sqrt(v / N);
  for (let i = 0; i < N; i++) { sxr[i] *= s; syr[i] *= s; }
  return [sxr, syr];
}
// Returns [wind, current]: two-channel half-float textures (slopes along u and v).
export function makeRippleTextures(n = 256) {
  const band = (k, a, b) => Math.min(1, Math.max(0, (k - a) / (a * 0.5))) * Math.min(1, Math.max(0, (b - k) / (b * 0.3)));
  const wind = slopeField(n, 71, (k, c) => band(k, 4, n * 0.42) * Math.pow(k, -1.85) * (0.12 + 0.88 * Math.pow(Math.max(0, c), 2)));
  const flow = slopeField(n, 29, (k) => band(k, 2, 30) * Math.pow(k, -2.5));
  const h = THREE.DataUtils.toHalfFloat;
  return [wind, flow].map((f) => {
    const data = new Uint16Array(n * n * 2);
    for (let i = 0; i < n * n; i++) { data[i * 2] = h(f[0][i]); data[i * 2 + 1] = h(f[1][i]); }
    const t = new THREE.DataTexture(data, n, n, THREE.RGFormat, THREE.HalfFloatType);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true;
    return t;
  });
}
