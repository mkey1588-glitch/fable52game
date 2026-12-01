// Coarse controls of the countryside (uLandGeo): one value per hectare over 12.8 km, read by the terrain shader
// once per field region (nearest texel, no filtering) and by the builders through geoAt(). Pure.
//   r, g  lie of the land: cosine and sine (as 0..255 about 127.5) of the direction of the nearest road, wall or
//         river bank - plots are laid out along it
//   b     above 127.5 hill: sloping or high ground (vines, olives, scrub); below it wet: low ground beside the Tiber
//         (meadow, marsh, reeds)
//   a     nearness to the city and its roads (market gardens, orchards, small plots)
import { WALLS, RIVER_EXT } from './data.js';
import { VIAE } from './suburb_data.js';
import { terrainHeight, farHeight, HALF } from './terrain.js';
import { cityPolygons } from './plan.js';
import { pointInPoly, distToSeg, smoothstep, hash2, clamp } from '../core/util.js';

export const GEO_N = 128, GEO_HALF = 6400;
let cache = null;

export function buildGeoMap() {
  if (cache) return cache;
  const n = GEO_N, cell = 2 * GEO_HALF / n, out = new Uint8Array(n * n * 4), H = new Float32Array((n + 2) * (n + 2));
  const hAt = (x, z) => (Math.abs(x) < HALF && Math.abs(z) < HALF ? terrainHeight(x, z) : farHeight(x, z));
  for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) H[(j + 1) * (n + 2) + i + 1] = hAt(-GEO_HALF + (i + 0.5) * cell, -GEO_HALF + (j + 0.5) * cell);
  const lines = [];                                   // [ax, az, bx, bz, weight, isRoad]
  for (const [, k, ...p] of VIAE) for (let i = 0; i < p.length - 1; i++) lines.push([p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], k === 2 ? 0.8 : 0.55, k < 2 ? 1 : 0]);
  const walls = [];
  for (const w of WALLS) for (let i = 0; i < w.pts.length - 1; i++) { const s = [w.pts[i][0], w.pts[i][1], w.pts[i + 1][0], w.pts[i + 1][1], 1, 0]; lines.push(s); walls.push(s); }
  const river = [];
  for (let i = 0; i < RIVER_EXT.length - 1; i++) { const a = RIVER_EXT[i], b = RIVER_EXT[i + 1], s = [a[0], a[1], b[0], b[1], 1, 0, (a[2] + b[2]) / 2]; lines.push(s); river.push(s); }
  const city = cityPolygons();
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = -GEO_HALF + (i + 0.5) * cell, z = -GEO_HALF + (j + 0.5) * cell, q = (j * n + i) * 4, k = (j + 1) * (n + 2) + i + 1;
    const h = H[k], slope = Math.hypot(H[k + 1] - H[k - 1], H[k + n + 2] - H[k - n - 2]) / (2 * cell);
    let best = 1e9, ang = 0, dRoad = 1e9, dWall = 1e9, dRiv = 1e9;
    for (const s of lines) {
      if (Math.min(s[0], s[2]) - x > 1500 || x - Math.max(s[0], s[2]) > 1500 || Math.min(s[1], s[3]) - z > 1500 || z - Math.max(s[1], s[3]) > 1500) continue;
      const d = distToSeg(x, z, s[0], s[1], s[2], s[3]);
      if (d * s[4] < best) { best = d * s[4]; ang = Math.atan2(s[3] - s[1], s[2] - s[0]); }
      if (s[5] && d < dRoad) dRoad = d;
    }
    for (const s of walls) dWall = Math.min(dWall, distToSeg(x, z, s[0], s[1], s[2], s[3]));
    for (const s of river) dRiv = Math.min(dRiv, distToSeg(x, z, s[0], s[1], s[2], s[3]) - s[6]);
    if (pointInPoly(x, z, city[0]) || pointInPoly(x, z, city[1])) dWall = 0;
    if (best > 650) ang = hash2(i, j, 5) * Math.PI;                  // far from any line: as the plough-team chose
    ang = ((ang % Math.PI) + Math.PI) % Math.PI;
    const near = Math.max(smoothstep(700, 150, dWall), 0.75 * smoothstep(260, 60, dRoad) * smoothstep(2600, 900, dWall));
    const hill = clamp(Math.max(slope * 7.5, (h - 17) / 38), 0, 1), wet = smoothstep(420, 50, dRiv) * smoothstep(12.5, 7.6, h);
    out[q] = Math.round(127.5 + 127.5 * Math.cos(ang)); out[q + 1] = Math.round(127.5 + 127.5 * Math.sin(ang));
    out[q + 2] = Math.round(127.5 + 127.5 * (wet > 0.02 ? -wet : hill));
    out[q + 3] = 255 * near;
  }
  return (cache = out);
}
// The same values the shader reads for a region whose site is (x, z): { cs, sn, hill, wet, near }, or null beyond the map.
export function geoAt(x, z) {
  const d = buildGeoMap(), i = Math.floor((x / (2 * GEO_HALF) + 0.5) * GEO_N), j = Math.floor((z / (2 * GEO_HALF) + 0.5) * GEO_N);
  if (i < 0 || j < 0 || i >= GEO_N || j >= GEO_N) return null;
  const q = (j * GEO_N + i) * 4;
  const hw = d[q + 2] / 255 * 2 - 1;
  return { cs: d[q] / 255 * 2 - 1, sn: d[q + 1] / 255 * 2 - 1, hill: Math.max(hw, 0), wet: Math.max(-hw, 0), near: d[q + 3] / 255 };
}
