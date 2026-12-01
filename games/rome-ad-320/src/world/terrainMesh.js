// Terrain tiles (main thread): 32x32-cell tiles with three index LODs and skirts.
import * as THREE from 'three';
import { N, HALF, CELL, farHeight } from './terrain.js';
import { makeSurfaceMaterial } from '../render/materials.js';

const T = 32;                         // cells per tile side
const V = T + 1;

function buildIndex(stride) {
  const idx = [];
  for (let j = 0; j < T; j += stride) for (let i = 0; i < T; i += stride) {
    const a = j * V + i, b = a + stride, c = a + stride * V, d = c + stride;
    idx.push(a, c, d, a, d, b);      // diagonal a-d matches terrain.makeSampler
  }
  // skirts: ring vertices follow the grid ones; order: top row, bottom row, left col, right col
  const S = V * V;
  const edge = (g0, g1, s0, s1, flip) => { if (flip) idx.push(g0, s0, s1, g0, s1, g1); else idx.push(g0, s1, s0, g0, g1, s1); };
  for (let i = 0; i < T; i += stride) {
    edge(i, i + stride, S + i, S + i + stride, false);                                  // z min
    edge(T * V + i, T * V + i + stride, S + V + i, S + V + i + stride, true);           // z max
    edge(i * V, (i + stride) * V, S + 2 * V + i, S + 2 * V + i + stride, true);         // x min
    edge(i * V + T, (i + stride) * V + T, S + 3 * V + i, S + 3 * V + i + stride, false); // x max
  }
  return new THREE.BufferAttribute(new Uint16Array(idx), 1);
}

export class TerrainMesh {
  constructor(H, scene) {
    this.H = H; this.group = new THREE.Group(); this.group.name = 'terrain'; scene.add(this.group);
    this.material = makeSurfaceMaterial({ doubleSide: false, key: 'terrain' });
    this.material.defines = Object.assign(this.material.defines || {}, { ROME_TERRAIN: 1 });
    this.material.shadowSide = THREE.BackSide;        // slopes facing away from the sun cast; lit slopes never self-shadow
    this.indices = [buildIndex(1), buildIndex(2), buildIndex(4)];
    this.tiles = [];
    const nt = (N - 1) / T;
    for (let tj = 0; tj < nt; tj++) for (let ti = 0; ti < nt; ti++) this.tiles.push(this._tile(ti, tj));
    this._outer(6400, 200, HALF - 200); this._outer(20000, 800, 6400 - 800);
  }
  // Landscape ring beyond the lattice: square grid of `cell` metres out to +-R, with a hole of +-hole.
  _outer(R, cell, hole) {
    const n = Math.round(2 * R / cell), V1 = n + 1, pos = [], nrm = [], uv = [], col = [], idx = [], id = new Int32Array(V1 * V1).fill(-1);
    const hAt = (x, z) => farHeight(x, z) - (Math.abs(x) < HALF && Math.abs(z) < HALF ? 7 : 0);
    const vert = (i, j) => {
      const k = j * V1 + i; if (id[k] >= 0) return id[k];
      const x = -R + i * cell, z = -R + j * cell, h = hAt(x, z), e = cell * 0.5;
      const nx = hAt(x - e, z) - hAt(x + e, z), nz = hAt(x, z - e) - hAt(x, z + e), l = 127 / Math.hypot(nx, 2 * e, nz);
      id[k] = pos.length / 3; pos.push(x, h, z); nrm.push(nx * l, 2 * e * l, nz * l, 127); uv.push(x, z); col.push(255, 255, 255, 11);
      return id[k];
    };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x0 = -R + i * cell, z0 = -R + j * cell;
      if (x0 >= -hole && x0 + cell <= hole && z0 >= -hole && z0 + cell <= hole) continue;
      const a = vert(i, j), b = vert(i + 1, j), c = vert(i, j + 1), d = vert(i + 1, j + 1); idx.push(a, c, d, a, d, b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
    const na = new THREE.BufferAttribute(new Int8Array(nrm), 4, true); g.setAttribute('normal', na); g.setAttribute('aN4', na);
    g.setAttribute('aUv', new THREE.BufferAttribute(new Float32Array(uv), 2)); g.setAttribute('aCol', new THREE.BufferAttribute(new Uint8Array(col), 4, true));
    g.setIndex(idx); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, this.material); m.receiveShadow = false; m.castShadow = false; m.matrixAutoUpdate = false; m.frustumCulled = false;
    this.group.add(m);
  }
  _tile(ti, tj) {
    const H = this.H, count = V * V + 4 * V;
    const pos = new Float32Array(count * 3), nrm = new Int8Array(count * 4), uv = new Float32Array(count * 2), col = new Uint8Array(count * 4);
    let ymin = Infinity, ymax = -Infinity;
    const put = (k, gi, gj, drop) => {
      const x = -HALF + gi * CELL, z = -HALF + gj * CELL, h = H[gj * N + gi];
      const hl = H[gj * N + Math.max(0, gi - 1)], hr = H[gj * N + Math.min(N - 1, gi + 1)];
      const hu = H[Math.max(0, gj - 1) * N + gi], hd = H[Math.min(N - 1, gj + 1) * N + gi];
      let nx = (hl - hr), ny = 2 * CELL, nz = (hu - hd); const l = 127 / Math.hypot(nx, ny, nz);
      pos[k * 3] = x; pos[k * 3 + 1] = h - drop; pos[k * 3 + 2] = z;
      nrm[k * 4] = nx * l; nrm[k * 4 + 1] = ny * l; nrm[k * 4 + 2] = nz * l; nrm[k * 4 + 3] = 127;
      uv[k * 2] = x; uv[k * 2 + 1] = z; col[k * 4] = col[k * 4 + 1] = col[k * 4 + 2] = 255; col[k * 4 + 3] = 11;
      if (h < ymin) ymin = h; if (h > ymax) ymax = h;
    };
    const i0 = ti * T, j0 = tj * T;
    for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) put(j * V + i, i0 + i, j0 + j, 0);
    const S = V * V, drop = 6;
    for (let i = 0; i < V; i++) { put(S + i, i0 + i, j0, drop); put(S + V + i, i0 + i, j0 + T, drop); put(S + 2 * V + i, i0, j0 + i, drop); put(S + 3 * V + i, i0 + T, j0 + i, drop); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const na = new THREE.BufferAttribute(nrm, 4, true); g.setAttribute('normal', na); g.setAttribute('aN4', na);
    g.setAttribute('aUv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('aCol', new THREE.BufferAttribute(col, 4, true));
    g.setIndex(this.indices[0]);
    const cx = -HALF + (i0 + T / 2) * CELL, cz = -HALF + (j0 + T / 2) * CELL, r = T * CELL * 0.75;
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, (ymin + ymax) / 2, cz), Math.hypot(r, (ymax - ymin) / 2 + drop));
    g.boundingBox = new THREE.Box3(new THREE.Vector3(cx - T * CELL / 2, ymin - drop, cz - T * CELL / 2), new THREE.Vector3(cx + T * CELL / 2, ymax, cz + T * CELL / 2));
    const m = new THREE.Mesh(g, this.material); m.receiveShadow = true; m.castShadow = true; m.matrixAutoUpdate = false;
    this.group.add(m);
    return { mesh: m, cx, cz, lod: 0 };
  }
  update(camPos) {
    for (const t of this.tiles) {
      const d = Math.hypot(camPos.x - t.cx, camPos.z - t.cz, camPos.y * 0.6);
      const lod = d < 900 ? 0 : d < 2200 ? 1 : 2;
      if (lod !== t.lod) { t.lod = lod; t.mesh.geometry.setIndex(this.indices[lod]); }
      t.mesh.castShadow = d < 1800;
    }
  }
}
