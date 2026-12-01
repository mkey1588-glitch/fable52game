// Ground cover for the terrain shader, painted from the plan. Three textures over the lattice square (6400 m):
//   uSplat (returned; 2048, mip-mapped)
//     r  carriageways as a cross profile: 1 on the centre line, 0.5 at the edge of the street, 0 from twice the
//        half-width outwards; paved squares are 1. (r > 0.5 = street; any kind of street, paved or not.)
//     g  stone flags (precincts, squares)      b  grass (gardens, horti)      rest: bare earth
//     a  1 (255): open country - fields are drawn there. Otherwise sky visibility as 0..235: how much of the sky the
//        ground sees between the buildings (street canyons, courts); 0 under buildings, where the shader spends nothing
//   uLand (1024)   r,g  street axis as a double-angle vector (far-off street shadows)   b  kind of carriageway
//                  (1 paved with sidewalks, 0.66 paved wall to wall, 0.33 country road, 0 earth)
//                  Read by the shader only on and beside streets.
//   uLandGeo       coarse controls of the countryside, see suburb_geo.js
import * as THREE from 'three';
import { SITES, RIVER } from './data.js';
import { siteRect, DIST, cityPolygons } from './plan.js';
import { pointInPoly } from '../core/util.js';
import { HALF } from './terrain.js';
import { TERRAIN_U } from './terrain_glsl.js';
import { coverSegments, rasterStreets } from './suburb_cover.js';
import { buildGeoMap, GEO_N } from './suburb_geo.js';

function layer(n, bg) {
  const c = document.createElement('canvas'); c.width = c.height = n;
  const ctx = c.getContext('2d', { willReadFrequently: true }), s = n / (2 * HALF), X = (x) => (x + HALF) * s;
  ctx.fillStyle = bg; ctx.fillRect(0, 0, n, n);
  const fill = (p, style) => { ctx.fillStyle = style; ctx.beginPath(); for (let i = 0; i < p.length; i++) { if (i) ctx.lineTo(X(p[i][0]), X(p[i][1])); else ctx.moveTo(X(p[i][0]), X(p[i][1])); } ctx.closePath(); ctx.fill(); };
  return { ctx, s, X, fill, data: () => ctx.getImageData(0, 0, n, n).data };
}
function dataTex(data, n, mips, nearest, aniso = 1) {
  const t = new THREE.DataTexture(data, n, n, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.generateMipmaps = mips;
  t.magFilter = nearest ? THREE.NearestFilter : THREE.LinearFilter; t.minFilter = nearest ? THREE.NearestFilter : mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  t.anisotropy = aniso; t.needsUpdate = true; return t;
}
const SKY = 235;                  // sky visibility is stored as 0..235; 255 is kept for open country
const solid = (l) => l.kind === 'insula' || l.kind === 'workshop' || l.kind === 'domus' || l.kind === 'horreum';

export function buildGroundCover(plan, size = 2048) {
  const A = layer(size, 'rgb(0,0,0)'), B = layer(size, 'rgb(0,255,255)'), rgb = (r, g, b) => `rgb(${r | 0},${g | 0},${b | 0})`;
  // A: r paved squares, g flags, b grass.  B: r height of what stands there (0.12 m steps), g sky seen, b open country
  const city = cityPolygons();
  for (const f of plan.faces) {
    if (f.kind === 'outside') continue;
    if (f.kind === 'river') {                                        // beyond the walls the banks are open country down to the water
      let x = 0, z = 0; for (const p of f.poly) { x += p[0]; z += p[1]; } x /= f.poly.length; z /= f.poly.length;
      if (!pointInPoly(x, z, city[0]) && !pointInPoly(x, z, city[1])) continue;
    }
    B.fill(f.poly, 'rgb(0,255,0)'); B.ctx.strokeStyle = 'rgb(0,255,0)'; B.ctx.lineWidth = 1.5; B.ctx.stroke();
    if (f.kind === 'open') { const d = f.poly[0], paved = (Math.round(d[0]) * 7 + Math.round(d[1]) * 13) % 10 < 7; A.fill(f.poly, paved ? 'rgb(255,0,0)' : 'rgb(0,0,150)'); B.fill(f.poly, 'rgb(0,215,0)'); }
  }
  for (const b of plan.blocks) {
    const cv = DIST[b.district].cover; if (cv === 'grass') A.fill(b.poly, 'rgb(0,0,255)');
    let hs = 0, nh = 0; for (const id of b.lots) { const l = plan.lots[id]; if (solid(l)) { hs += l.h; nh++; } }
    const H = nh ? hs / nh : 0;
    for (const id of b.lots) {
      const l = plan.lots[id];
      if (solid(l)) { B.fill(l.poly, rgb(Math.min(255, l.h / 0.12), 0, 0)); continue; }        // sky 0 marks ground under a roof: never seen, shaded flat
      const R = Math.sqrt(l.area / Math.PI), sky = l.kind === 'villa' ? 1 : R / Math.hypot(R, H * 0.8);
      B.fill(l.poly, rgb(0, 255 * sky, 0));
      if (l.kind === 'garden' || l.kind === 'villa') A.fill(l.poly, 'rgb(0,0,255)');
      else if (b.district === 'domus' || b.district === 'campus') A.fill(l.poly, 'rgb(0,150,0)');        // paved back court
    }
  }
  // level precincts are paved; hill and terrace sites keep their slopes as rough grass (their own paving is geometry)
  for (const site of SITES) { A.fill(siteRect(site, 6), site.pad > 0 ? 'rgb(0,255,0)' : 'rgb(0,0,170)'); B.fill(siteRect(site, 1), 'rgb(0,255,0)'); }
  A.ctx.strokeStyle = 'rgb(0,0,0)'; A.ctx.lineJoin = A.ctx.lineCap = 'round';                               // river bed
  for (let i = 0; i < RIVER.length - 1; i++) { A.ctx.lineWidth = (RIVER[i][2] + RIVER[i + 1][2] + 8) * A.s; A.ctx.beginPath(); A.ctx.moveTo(A.X(RIVER[i][0]), A.X(RIVER[i][1])); A.ctx.lineTo(A.X(RIVER[i + 1][0]), A.X(RIVER[i + 1][1])); A.ctx.stroke(); }

  const da = A.data(), db = B.data(), n = size, N = n * n, prof = new Float32Array(N), sky = new Float32Array(N), segs = coverSegments(plan);
  for (let k = 0; k < N; k++) { prof[k] = da[k * 4] / 255; sky[k] = db[k * 4 + 1] / 255; }
  const sc = n / (2 * HALF), hAt = (x, z) => { const i = Math.floor((x + HALF) * sc), j = Math.floor((z + HALF) * sc); return i < 0 || j < 0 || i >= n || j >= n ? 0 : db[(j * n + i) * 4] * 0.12; };
  rasterStreets(segs, n, prof, sky, hAt);
  // roads give out towards the edge of the plan (first the paving, then the track): none may stop at a line
  const band = Math.ceil(160 * sc), taper = (i, j) => Math.min(1, 0.5 + (Math.min(i, j, n - 1 - i, n - 1 - j) / sc - 10) / 300);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    if (i >= band && j >= band && i < n - band && j < n - band) { i = n - band - 1; continue; }
    prof[j * n + i] *= Math.max(0, taper(i, j));
  }
  const out = new Uint8Array(N * 4);
  for (let k = 0; k < N; k++) { const q = k * 4; out[q] = prof[k] * 255 + 0.5; out[q + 1] = da[q + 1]; out[q + 2] = da[q + 2]; out[q + 3] = db[q + 2] > 127 ? 255 : sky[k] * SKY + 0.5; }

  // uLand: street axis and kind, spread beyond the street so that filtering never mixes in the blocks
  const m = size >> 1, C = layer(m, 'rgb(128,128,0)'); C.ctx.lineCap = 'round';
  for (const g of segs.slice().sort((p, q) => p.kind - q.kind || p.w - q.w)) {
    const a2 = 2 * Math.atan2(g.bz - g.az, g.bx - g.ax);
    C.ctx.strokeStyle = rgb(128 + 127 * Math.cos(a2), 128 + 127 * Math.sin(a2), g.kind * 255); C.ctx.lineWidth = (2 * g.w + 14) * C.s;
    C.ctx.beginPath(); C.ctx.moveTo(C.X(g.ax), C.X(g.az)); C.ctx.lineTo(C.X(g.bx), C.X(g.bz)); C.ctx.stroke();
  }
  const dc = C.data(), land = new Uint8Array(m * m * 4);
  for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) {
    const q = (j * m + i) * 4;
    land[q] = dc[q]; land[q + 1] = dc[q + 1]; land[q + 2] = dc[q + 2]; land[q + 3] = 255;
  }
  TERRAIN_U.uLand.value = dataTex(land, m, true, false);
  TERRAIN_U.uLandGeo.value = dataTex(buildGeoMap(), GEO_N, false, true);
  live = { out, n, splat: dataTex(out, n, true, false, 4) };
  // The vegetation's ground cover (flora/index.js) reads this texture's image as a canvas with the first
  // generation's meaning - r paved, g flags, b grass. Give it that view of the same data, made when asked for:
  // streets count as paved, the open country as grass (tufts and flowers grow there round the visitor).
  live.splat.image.getContext = () => ({ getImageData: () => {
    const d = new Uint8ClampedArray(N * 4);
    for (let q = 0; q < N * 4; q += 4) { d[q] = out[q] >= 118 ? 255 : 0; d[q + 1] = out[q + 1]; d[q + 2] = out[q + 3] === 255 ? 190 : out[q + 2]; d[q + 3] = 255; }
    return { data: d, width: n, height: n };
  } });
  return live.splat;
}

// Ground of the yards, gardens and precincts that the suburb builders report once their layout is known:
// plots = [{ x, z, fx, fz (unit vector, the way the plot faces), w (across), d (along f), cover: 'earth' | 'grass' | 'flag' }].
// Fields stop at their edge (uSplat a) and the plot takes its cover (uSplat g, b). Call once; the texture is sent again.
let live = null;
export function paintPlots(plots) {
  if (!live) return;
  const { out, n } = live;
  const put = (size, P, fn) => {
    const s = size / (2 * HALF), r = Math.hypot(P.w, P.d) / 2 + 2 / s;
    const i0 = Math.max(0, Math.floor((P.x - r + HALF) * s)), i1 = Math.min(size - 1, Math.ceil((P.x + r + HALF) * s));
    const j0 = Math.max(0, Math.floor((P.z - r + HALF) * s)), j1 = Math.min(size - 1, Math.ceil((P.z + r + HALF) * s));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const dx = (i + 0.5) / s - HALF - P.x, dz = (j + 0.5) / s - HALF - P.z, lx = dx * P.fz - dz * P.fx, lz = dx * P.fx + dz * P.fz;
      const a = Math.min(P.w / 2 - Math.abs(lx), P.d / 2 - Math.abs(lz)) * s + 0.5; if (a > 0) fn((j * size + i) * 4, a > 1 ? 1 : a);
    }
  };
  for (const P of plots) {
    const g = P.cover === 'flag' ? 255 : 0, b = P.cover === 'grass' ? 255 : 0;
    put(n, P, (q, a) => { out[q + 1] += (g - out[q + 1]) * a; out[q + 2] += (b - out[q + 2]) * a; out[q + 3] = Math.min(out[q + 3], 255 - (255 - SKY) * a); });
  }
  live.splat.needsUpdate = true;
}
