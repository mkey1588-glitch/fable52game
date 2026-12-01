// What stands in the river and what it does to the water: bridge piers, pile bents and the island as a list
// of obstacles, baked once into a map in channel coordinates (across, along) that the shader reads:
//   R, G  where the two arms of the V-shaped standing wakes run (left / right of each obstacle)
//   B     turbulence: eddies and boils in the lee of piers and of the island
//   A     speed of the current, 0 slack .. 1 midstream
import * as THREE from 'three';
import { BRIDGES, ISLAND } from './data.js';
import { layout } from '../monuments/bridge.js';

export const MAP_LW = 104;                     // half-width of the mapped strip, metres
const MAP_W = 128, MAP_H = 4096;

// Obstacles in world coordinates: { x, z, b: half-width across the flow, k: strength, len: length along the flow }
export function riverObstacles() {
  const out = [];
  for (const [name, x, z, a, len, width] of BRIDGES) {
    const c = Math.cos(a), s = Math.sin(a), timber = name === 'Pons Sublicius';
    const at = (lx, lz) => ({ x: x + lx * c - lz * s, z: z + lx * s + lz * c });
    if (timber) {                               // pile bents: four piles each
      const nb = Math.max(2, Math.round(len / 6.2));
      for (let i = 1; i < nb; i++) for (const lz of [-width * 0.41, width * 0.41]) out.push({ ...at(-len / 2 + len * i / nb, lz), b: 0.45, k: 0.5, len: 1 });
      continue;
    }
    let L = null;
    try { L = layout({ site: { opts: { len, width, type: 'stone' }, rect: [-len / 2 - 16, -width / 2 - 2, len / 2 + 16, width / 2 + 2] } }); } catch (e) { L = null; }
    const piers = L && L.piers ? L.piers.map((p) => [p.x, p.tp]) : [];
    if (!L) { const n = Math.max(1, Math.round(len / 26)), tp = Math.max(3.2, Math.min(8, 0.24 * len / n)), sp = (len - (n - 1) * tp) / n; for (let i = 0; i < n - 1; i++) piers.push([-len / 2 + (i + 1) * sp + i * tp + tp / 2, tp]); }
    for (const [px, tp] of piers) out.push({ ...at(px, 0), b: tp / 2 + 0.3, k: 1, len: width + 3 });
  }
  // the island: its upstream point parts the stream, its downstream point leaves a long wake
  const c = Math.cos(ISLAND.a), s = Math.sin(ISLAND.a);
  out.push({ x: ISLAND.x - c * 128, z: ISLAND.z - s * 128, b: 5, k: 1, len: 20 });
  out.push({ x: ISLAND.x + c * 122, z: ISLAND.z + s * 122, b: 11, k: 1.4, len: 20 });
  return out;
}
// Distance from the island's embankment (negative inside), metres; a ship-shaped outline.
const IC = Math.cos(ISLAND.a), IS = Math.sin(ISLAND.a);
export function islandSD(x, z) {
  const dx = x - ISLAND.x, dz = z - ISLAND.z; if (dx * dx + dz * dz > 62500) return 1e3;
  const lx = dx * IC + dz * IS, lz = -dx * IS + dz * IC, u = Math.min(1, Math.abs(lx) / 137);
  const hw = 30 * (1 - 0.55 * u * u) * Math.sqrt(Math.max(0, 1 - u * u));
  return Math.max(Math.abs(lz) - hw, Math.abs(lx) - 137);
}
export { MAP_W, MAP_H };
