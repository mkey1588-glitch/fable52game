// The ground beyond the model. The reconstruction covers a rectangle about three kilometres
// across; without something around it the terrain ends in a sheer edge over nothing. This
// builds a plain apron that carries the edge of the terrain outward, relaxes into low rolling
// country and fades into the haze. It is schematic filling, not a survey of the hills around
// Jerusalem, and nobody can walk on it.
import * as THREE from 'three';
import { clamp, lerp, smoothstep } from './util.js';

const SPOKES = 540;                                                   // radial lines round the model
// metres out from the edge: close together where the ground is seen near, wide apart in the haze
const RINGS = [-14, 0, 40, 100, 180, 280, 400, 550, 730, 950, 1200, 1500, 1850, 2300, 2900, 3700, 4800, 6300, 8300, 11000];
const GRID = 96;                                                      // colour samples across the terrain

/** Smooth value noise in two dimensions, 0..1. */
function noise2(x, y) {
  const hash = (i, j) => {
    const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), u), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v);
}

/**
 * The terrain's own colours on a coarse grid, read from whichever the terrain uses: a baked
 * colour map (through the mesh's texture coordinates, so the image's orientation does not
 * matter) or per-vertex colours. Returns a function (x, z) -> [r, g, b] in linear light.
 */
function terrainColours(meshes, hm) {
  const sum = new Float32Array(GRID * GRID * 3);
  const count = new Uint32Array(GRID * GRID);
  const ex = hm.x1 - hm.x0;
  const ey = hm.y1 - hm.y0;
  let pixels = null;
  let size = 0;
  const material = meshes.length ? meshes[0].userData.baseMaterial || meshes[0].material : null;
  const map = material && material.map && material.map.image ? material.map : null;
  if (map) {
    try {
      size = 256;
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const g = canvas.getContext('2d', { willReadFrequently: true });
      g.drawImage(map.image, 0, 0, size, size);
      pixels = g.getImageData(0, 0, size, size).data;
    } catch { pixels = null; }
  }
  const tint = material && material.color ? material.color : new THREE.Color(1, 1, 1);
  const c = new THREE.Color();
  for (const mesh of meshes) {
    const pos = mesh.geometry.attributes.position;
    const uv = mesh.geometry.attributes.uv;
    const col = mesh.geometry.attributes.color;
    if (!pos || (!pixels && !col)) continue;
    const stride = Math.max(1, Math.floor(pos.count / 60000));
    for (let i = 0; i < pos.count; i += stride) {
      const gx = clamp(Math.floor(((pos.getX(i) - hm.x0) / ex) * GRID), 0, GRID - 1);
      const gy = clamp(Math.floor(((-pos.getZ(i) - hm.y0) / ey) * GRID), 0, GRID - 1);
      if (pixels && uv) {
        const px = clamp(Math.round(uv.getX(i) * (size - 1)), 0, size - 1);
        const py = clamp(Math.round((map.flipY ? 1 - uv.getY(i) : uv.getY(i)) * (size - 1)), 0, size - 1);
        const o = (py * size + px) * 4;
        c.setRGB(pixels[o] / 255, pixels[o + 1] / 255, pixels[o + 2] / 255, THREE.SRGBColorSpace);
      } else if (col) c.setRGB(col.getX(i), col.getY(i), col.getZ(i));
      else continue;
      const k = (gy * GRID + gx) * 3;
      sum[k] += c.r * tint.r; sum[k + 1] += c.g * tint.g; sum[k + 2] += c.b * tint.b;
      count[gy * GRID + gx]++;
    }
  }
  const fallback = [0.26, 0.22, 0.15];
  return (x, z) => {
    const gx = clamp(Math.floor(((x - hm.x0) / ex) * GRID), 0, GRID - 1);
    const gy = clamp(Math.floor(((-z - hm.y0) / ey) * GRID), 0, GRID - 1);
    const n = count[gy * GRID + gx];
    if (!n) return fallback;
    const k = (gy * GRID + gx) * 3;
    return [sum[k] / n, sum[k + 1] / n, sum[k + 2] / n];
  };
}

/** Builds the apron mesh from the heightmap and the loaded terrain meshes. */
export function buildSkirt(hm, terrainMeshes) {
  const cx = (hm.x0 + hm.x1) / 2;
  const cy = (hm.y0 + hm.y1) / 2;
  const hx = (hm.x1 - hm.x0) / 2;
  const hy = (hm.y1 - hm.y0) / 2;
  const colourAt = terrainColours(terrainMeshes, hm);

  // where each spoke leaves the rectangle, the ground height there and the terrain's colour
  const edge = [];
  for (let i = 0; i < SPOKES; i++) {
    const a = (i / SPOKES) * Math.PI * 2;
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    const t = Math.min(hx / Math.max(1e-6, Math.abs(dx)), hy / Math.max(1e-6, Math.abs(dy)));
    const x = cx + dx * t;
    const y = cy + dy * t;
    edge.push({ dx, dy, x, y, h: hm.height(x, y), colour: colourAt(x - dx * 30, -(y - dy * 30)) });
  }
  let mean = 0;
  const tone = [0, 0, 0];
  for (const e of edge) { mean += e.h / SPOKES; for (let k = 0; k < 3; k++) tone[k] += e.colour[k] / SPOKES; }
  const grey = (tone[0] + tone[1] + tone[2]) / 3;
  for (let k = 0; k < 3; k++) tone[k] = lerp(tone[k], grey, 0.25);         // distance mutes colour
  // the edge profile smoothed over wider and wider arcs, for the rings further out
  const smoothed = (i, reach) => {
    let s = 0;
    for (let k = -reach; k <= reach; k++) s += edge[(i + k + SPOKES) % SPOKES].h;
    return s / (reach * 2 + 1);
  };
  // edge colours averaged along the rim, or each spoke would carry its own stripe outward
  const rim = edge.map((e, i) => {
    const c = [0, 0, 0];
    for (let k = -7; k <= 7; k++) { const n = edge[(i + k + SPOKES) % SPOKES].colour; c[0] += n[0] / 15; c[1] += n[1] / 15; c[2] += n[2] / 15; }
    return c;
  });

  const position = new Float32Array(SPOKES * RINGS.length * 3);
  const colour = new Float32Array(SPOKES * RINGS.length * 3);
  for (let i = 0; i < SPOKES; i++) {
    const e = edge[i];
    for (let j = 0; j < RINGS.length; j++) {
      const out = RINGS[j];
      const x = e.x + e.dx * out;
      const y = e.y + e.dy * out;
      let h;
      if (out < 0) h = hm.height(x, y) - 2.5;                              // tucked under the terrain's rim
      else if (out === 0) h = Math.min(e.h, edge[(i + 1) % SPOKES].h, edge[(i + SPOKES - 1) % SPOKES].h) - 0.6;
      else {
        const far = smoothstep(0, 1600, out);
        const rolling = (noise2(x / 1900 + 7.3, y / 1900 - 2.1) - 0.5) * 150 + (noise2(x / 620, y / 620) - 0.5) * 46;
        h = lerp(smoothed(i, Math.round(1 + far * 14)), mean - 12 + rolling, far * 0.85) - 0.6;
      }
      const o = (i * RINGS.length + j) * 3;
      position[o] = x; position[o + 1] = h; position[o + 2] = -y;
      // near the rim the terrain's own colours; further out a muted mean, in broad soft patches
      const near = out <= 0 ? e.colour : rim[i];
      const blend = smoothstep(0, 420, out);
      const patch = noise2(x / 540 + 3.1, y / 540 - 1.7);
      const shade = lerp(1, 0.86 + 0.26 * noise2(x / 230, y / 230), blend);
      const lean = [lerp(1.05, 0.9, patch), lerp(0.98, 1.0, patch), lerp(0.92, 0.9, patch)];   // drier to greener
      for (let k = 0; k < 3; k++) colour[o + k] = lerp(near[k], tone[k] * lean[k], blend) * shade;
    }
  }
  const index = [];
  for (let i = 0; i < SPOKES; i++) {
    const n = (i + 1) % SPOKES;
    for (let j = 0; j < RINGS.length - 1; j++) {
      const a = i * RINGS.length + j;
      const b = n * RINGS.length + j;
      index.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colour, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: THREE.DoubleSide });
  material.name = 'surroundings';
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'surroundings';
  mesh.matrixAutoUpdate = false;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.frustumCulled = false;
  return mesh;
}
