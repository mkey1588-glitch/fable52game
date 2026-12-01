// Terrain heightfield for Rome: hills, plain, river channel, island and monument pads.
// Pure module (workers + main thread share it and get identical lattices).
import { WORLD, RIVER, RIVER_EXT, ISLAND, HILLS, PLAIN, SITES, PADS } from './data.js';
import { fbm, smoothstep, distToSeg, segParam, clamp } from '../core/util.js';

export const HALF = WORLD.half, CELL = WORLD.cell, N = Math.round(2 * HALF / CELL) + 1;

// Signed distance to the river channel edge (negative in the water) and distance to the centreline.
export function riverSD(x, z) {
  let best = Infinity, hw = 50;
  for (let i = 0; i < RIVER.length - 1; i++) {
    const a = RIVER[i], b = RIVER[i + 1];
    if (Math.min(a[1], b[1]) - 400 > z || Math.max(a[1], b[1]) + 400 < z) { if (Math.abs(x - a[0]) > 900 && Math.abs(x - b[0]) > 900) continue; }
    const d = distToSeg(x, z, a[0], a[1], b[0], b[1]);
    if (d < best) { best = d; const t = segParam(x, z, a[0], a[1], b[0], b[1]); hw = a[2] + (b[2] - a[2]) * t; }
  }
  return best - hw;
}
// Normalised elliptical distance inside the island (<1 inside).
export function islandD(x, z) {
  const c = Math.cos(ISLAND.a), s = Math.sin(ISLAND.a), dx = x - ISLAND.x, dz = z - ISLAND.z;
  const u = (dx * c + dz * s) / ISLAND.hx, v = (-dx * s + dz * c) / ISLAND.hz;
  // pointed "ship" plan: narrower towards both ends
  const w = 1 - 0.55 * u * u;
  return Math.sqrt(u * u + (v / Math.max(0.2, w)) * (v / Math.max(0.2, w)));
}

const hillPre = HILLS.map((h) => ({ ...h, c: Math.cos(h.a), s: Math.sin(h.a) }));
const sitePre = SITES.filter((s) => s.pad > 0).map((s) => ({ ...s, c: Math.cos(s.a), s_: Math.sin(s.a) }));

// Natural ground before the river is cut: plain + hills (smooth union).
export function landHeight(x, z) {
  const k = 0.3;
  const plain = PLAIN + 2.2 * fbm(x * 0.0016 + 5.1, z * 0.0016 + 1.7, 3, 11) + 0.6 * fbm(x * 0.011, z * 0.011, 2, 23) - 1.2
    + clamp((Math.hypot(x, z) - 2600) * 0.004, 0, 6);
  let acc = Math.exp(k * plain);
  for (const h of hillPre) {
    const dx = x - h.x, dz = z - h.z;
    if (Math.abs(dx) > h.rx * 1.9 + h.rz || Math.abs(dz) > h.rx * 1.9 + h.rz) continue;
    const u = (dx * h.c + dz * h.s) / h.rx, v = (-dx * h.s + dz * h.c) / h.rz;
    let d = Math.sqrt(u * u + v * v);
    d += (fbm(x * 0.006 + h.x, z * 0.006 + h.z, 2, 5) - 0.5) * 0.22;      // irregular outline
    if (d >= 1.25) continue;
    const p = 1 - smoothstep(h.f, 1.25, d);
    const top = h.h + (fbm(x * 0.008 + 9, z * 0.008 + 4, 2, 7) - 0.5) * 3.0;
    acc += Math.exp(k * (plain + (top - plain) * p));
  }
  return Math.log(Math.max(acc, 1e-9)) / k;
}

// Final terrain height.
export function terrainHeight(x, z) {
  let h = landHeight(x, z);
  // monument pads
  for (const s of sitePre) {
    const dx = x - s.x, dz = z - s.z;
    const lx = dx * s.c + dz * s.s_, lz = -dx * s.s_ + dz * s.c, r = s.rect;
    const ox = Math.max(r[0] - lx, 0, lx - r[2]), oz = Math.max(r[1] - lz, 0, lz - r[3]);
    const out = Math.hypot(ox, oz);
    if (out < s.pad) h += (s.y - h) * (1 - smoothstep(0, s.pad, out));
  }
  for (const s of sitePre) {                         // inside its own precinct a site's level wins over its neighbours' blends
    const dx = x - s.x, dz = z - s.z, lx = dx * s.c + dz * s.s_, lz = -dx * s.s_ + dz * s.c, r = s.rect;
    if (lx >= r[0] && lx <= r[2] && lz >= r[1] && lz <= r[3]) h = s.y;
  }
  for (const p of PADS) {
    const d = Math.hypot(x - p[0], z - p[1]) - p[2];
    if (d < p[4]) h += (p[3] - h) * (1 - smoothstep(0, p[4], d));
  }
  // river channel and banks
  const sd = riverSD(x, z);
  if (sd < 90) {
    const bed = -3.4, bankTop = 3.3;
    let prof;
    if (sd < -7) prof = bed; else if (sd < 9) prof = bed + (bankTop - bed) * smoothstep(-7, 9, sd); else prof = bankTop;
    const w = smoothstep(6, 90, sd);
    let hh = prof + (Math.max(h, bankTop) - prof) * w;
    if (sd < 9) hh = Math.min(hh, prof + 0.001 + Math.max(0, h - 40));
    h = hh;
    const id = islandD(x, z);
    if (id < 1.2) h = Math.max(h, bed + (ISLAND.y - bed) * (1 - smoothstep(0.86, 1.12, id)));
  }
  return h;
}

// Coarse height of the landscape beyond the lattice (rolling campagna with the river valley).
export function farHeight(x, z) {
  if (Math.abs(x) <= HALF && Math.abs(z) <= HALF) return terrainHeight(x, z);
  let h = PLAIN + 1 + 22 * (fbm(x * 0.00022 + 3.3, z * 0.00022 + 8.1, 3, 41) - 0.42) + 5 * fbm(x * 0.0012, z * 0.0012, 2, 43);
  h = Math.max(h, 2.5);
  let best = Infinity;
  for (let i = 0; i < RIVER_EXT.length - 1; i++) { const a = RIVER_EXT[i], b = RIVER_EXT[i + 1]; const d = distToSeg(x, z, a[0], a[1], b[0], b[1]) - (a[2] + b[2]) / 2; if (d < best) best = d; }
  if (best < 500) h += (-2.2 - h) * (1 - smoothstep(40, 500, best));
  return h;
}

// Build the lattice (Float32Array N*N, row-major: index = j*N + i, x = -HALF + i*CELL, z = -HALF + j*CELL).
export function buildLattice() {
  const H = new Float32Array(N * N);
  for (let j = 0; j < N; j++) {
    const z = -HALF + j * CELL;
    for (let i = 0; i < N; i++) H[j * N + i] = terrainHeight(-HALF + i * CELL, z);
  }
  return H;
}

// Height sampler matching the rendered triangles (cell diagonal runs from (i,j) to (i+1,j+1)).
export function makeSampler(H) {
  const inv = 1 / CELL, max = N - 2;
  return function heightAt(x, z) {
    let fx = (x + HALF) * inv, fz = (z + HALF) * inv;
    let i = Math.floor(fx), j = Math.floor(fz);
    if (i < 0) { i = 0; fx = 0; } else if (i > max) { i = max; fx = max + 1; }
    if (j < 0) { j = 0; fz = 0; } else if (j > max) { j = max; fz = max + 1; }
    fx -= i; fz -= j;
    const k = j * N + i, h00 = H[k], h10 = H[k + 1], h01 = H[k + N], h11 = H[k + N + 1];
    return fx > fz ? h00 + (h10 - h00) * fx + (h11 - h10) * fz : h00 + (h01 - h00) * fz + (h11 - h01) * fx;
  };
}
