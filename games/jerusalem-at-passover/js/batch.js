// Static batching for a loaded layer.
//
// A layer arrives as whatever objects the exporter wrote: possibly one huge mesh, possibly
// thousands of small ones. Neither is good for the GPU. Here every mesh is baked into world
// space, large meshes are split into ground cells, and everything that shares a material is
// merged per cell. The result is a modest number of static meshes that frustum-cull well,
// each small enough to give a quick collision BVH.
//
// The cell is chosen for each material of the layer. A draw call costs about as much as
// several thousand triangles, so a material with little geometry (the doors of a district, the
// bronze of a gate) is one mesh however far it is spread, and one with a great deal (the
// plaster of the whole city, the terrain) is cut into cells small enough to cull, but never so
// small that a cell holds only a few hundred triangles.
import * as THREE from 'three';
import { mergeGeometries, deinterleaveAttribute } from 'three/addons/utils/BufferGeometryUtils.js';

export const CELL = 256;            // metres: the smallest ground cell
const MAX_CELL = 2048;
const SPLIT_MIN_TRIS = 20000;       // below this a mesh is kept whole
const WHOLE_TRIS = 12000;           // a material with no more than this in a layer is a single mesh
const CELL_TRIS = 8000;             // the least a cell should hold on average before cells are made larger

const _identity = new THREE.Matrix4();

function matrixIsIdentity(m) {
  const a = m.elements;
  const b = _identity.elements;
  for (let i = 0; i < 16; i++) if (Math.abs(a[i] - b[i]) > 1e-9) return false;
  return true;
}

/** Truthy `conjectural` on the object or any ancestor (glTF node or mesh extras). */
export function isConjectural(obj) {
  for (let o = obj; o; o = o.parent) {
    const c = o.userData ? o.userData.conjectural : undefined;
    if (c === true || c === 1 || c === 'true' || c === 'yes') return true;
  }
  return false;
}

function signature(g) {
  const parts = Object.keys(g.attributes).sort().map((name) => {
    const a = g.attributes[name];
    return `${name}:${a.itemSize}:${a.array.constructor.name}:${a.normalized ? 1 : 0}`;
  });
  return parts.join('|');
}

/** World-space, indexed, de-interleaved copy (or the geometry itself when that is safe). */
function prepare(mesh, refCount) {
  let g = mesh.geometry;
  if ((refCount.get(g) || 0) > 1) g = g.clone();
  for (const name of Object.keys(g.attributes)) {
    const a = g.attributes[name];
    if (a.isInterleavedBufferAttribute) g.setAttribute(name, deinterleaveAttribute(a));
  }
  g.morphAttributes = {};
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.index) {
    const n = g.attributes.position.count;
    const idx = n > 65535 ? new Uint32Array(n) : new Uint16Array(n);
    for (let i = 0; i < n; i++) idx[i] = i;
    g.setIndex(new THREE.BufferAttribute(idx, 1));
  }
  const m = mesh.matrixWorld;
  if (!matrixIsIdentity(m)) {
    g.applyMatrix4(m);
    if (m.determinant() < 0) {          // mirrored: restore outward winding
      const idx = g.index.array;
      for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
    }
  }
  return g;
}

/** Splits one geometry by the ground cell of each triangle's centroid. */
export function splitByCell(g, cell) {
  const posAttr = g.attributes.position;
  const idx = g.index.array;
  const triCount = idx.length / 3;
  g.computeBoundingBox();
  const bb = g.boundingBox;
  const wide = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z);
  const cx0 = Math.floor(((bb.min.x + bb.max.x) / 2) / cell);
  const cz0 = Math.floor(((bb.min.z + bb.max.z) / 2) / cell);
  if (triCount < SPLIT_MIN_TRIS || wide < cell * 1.5 || !(posAttr.array instanceof Float32Array) || posAttr.normalized) {
    return [{ cx: cx0, cz: cz0, geometry: g }];
  }
  const pos = posAttr.array;
  const bucketOf = new Map();
  const buckets = [];
  const triBucket = new Uint32Array(triCount);
  for (let t = 0; t < triCount; t++) {
    const a = idx[t * 3] * 3;
    const b = idx[t * 3 + 1] * 3;
    const c = idx[t * 3 + 2] * 3;
    const cx = Math.floor((pos[a] + pos[b] + pos[c]) / (3 * cell));
    const cz = Math.floor((pos[a + 2] + pos[b + 2] + pos[c + 2]) / (3 * cell));
    const key = (cx + 32768) * 65536 + (cz + 32768);
    let bi = bucketOf.get(key);
    if (bi === undefined) { bi = buckets.length; bucketOf.set(key, bi); buckets.push({ cx, cz, count: 0 }); }
    triBucket[t] = bi;
    buckets[bi].count++;
  }
  if (buckets.length === 1) return [{ cx: buckets[0].cx, cz: buckets[0].cz, geometry: g }];

  // Counting sort of triangles by bucket, then rebuild compact vertex sets per bucket.
  const start = new Uint32Array(buckets.length + 1);
  for (let i = 0; i < buckets.length; i++) start[i + 1] = start[i] + buckets[i].count;
  const fill = start.slice(0, buckets.length);
  const order = new Uint32Array(triCount);
  for (let t = 0; t < triCount; t++) order[fill[triBucket[t]]++] = t;

  const vertCount = posAttr.count;
  const remap = new Int32Array(vertCount).fill(-1);
  const names = Object.keys(g.attributes);
  const out = [];
  for (let bi = 0; bi < buckets.length; bi++) {
    const n = buckets[bi].count;
    const newIdx = new Uint32Array(n * 3);
    const used = new Uint32Array(Math.min(n * 3, vertCount));
    let nv = 0;
    for (let k = 0; k < n; k++) {
      const t = order[start[bi] + k];
      for (let c = 0; c < 3; c++) {
        const old = idx[t * 3 + c];
        let v = remap[old];
        if (v < 0) { v = nv; remap[old] = v; used[nv++] = old; }
        newIdx[k * 3 + c] = v;
      }
    }
    const ng = new THREE.BufferGeometry();
    for (const name of names) {
      const src = g.attributes[name];
      const size = src.itemSize;
      const dst = new src.array.constructor(nv * size);
      const sa = src.array;
      for (let v = 0; v < nv; v++) {
        const o = used[v] * size;
        for (let c = 0; c < size; c++) dst[v * size + c] = sa[o + c];
      }
      ng.setAttribute(name, new THREE.BufferAttribute(dst, size, src.normalized));
    }
    ng.setIndex(new THREE.BufferAttribute(nv > 65535 ? newIdx : new Uint16Array(newIdx), 1));
    for (let v = 0; v < nv; v++) remap[used[v]] = -1;
    out.push({ cx: buckets[bi].cx, cz: buckets[bi].cz, geometry: ng });
  }
  g.dispose();
  return out;
}

/**
 * Turns a loaded glTF scene into batched static pieces.
 * Returns [{ geometry, material, conjectural, triangles }]; geometries are in world space.
 */
export function rebatch(root, cell = CELL) {
  root.updateMatrixWorld(true);
  const meshes = [];
  const refCount = new Map();
  root.traverse((o) => {
    if (o.isMesh && o.geometry && o.geometry.attributes.position && !Array.isArray(o.material)) {
      meshes.push(o);
      refCount.set(o.geometry, (refCount.get(o.geometry) || 0) + 1);
    }
  });

  // what each material of the layer holds, and over what ground
  const sets = new Map();
  for (const mesh of meshes) {
    const conj = isConjectural(mesh);
    const g = prepare(mesh, refCount);
    g.computeBoundingBox();
    const key = `${mesh.material.uuid}|${conj ? 1 : 0}|${signature(g)}`;
    let set = sets.get(key);
    if (!set) { set = { material: mesh.material, conjectural: conj, geometries: [], triangles: 0, box: new THREE.Box3() }; sets.set(key, set); }
    set.geometries.push(g);
    set.triangles += g.index.count / 3;
    set.box.union(g.boundingBox);
  }

  const groups = new Map();
  for (const [key, set] of sets) {
    // the cell for this material: as if its triangles were spread evenly over its extent
    let size = Infinity;
    if (set.triangles > WHOLE_TRIS) {
      const area = Math.max(1, (set.box.max.x - set.box.min.x) * (set.box.max.z - set.box.min.z));
      size = cell;
      while (size < MAX_CELL && set.triangles / Math.max(1, area / (size * size)) < CELL_TRIS) size *= 2;
    }
    for (const g of set.geometries) {
      const parts = Number.isFinite(size) ? splitByCell(g, size) : [{ cx: 0, cz: 0, geometry: g }];
      for (const part of parts) {
        const id = `${key}|${part.cx},${part.cz}`;
        let group = groups.get(id);
        if (!group) { group = { material: set.material, conjectural: set.conjectural, geometries: [] }; groups.set(id, group); }
        group.geometries.push(part.geometry);
      }
    }
  }

  const out = [];
  for (const group of groups.values()) {
    let merged = null;
    if (group.geometries.length === 1) merged = [group.geometries[0]];
    else {
      let one = null;
      try { one = mergeGeometries(group.geometries, false); } catch { one = null; }
      if (one) { for (const g of group.geometries) g.dispose(); merged = [one]; } else merged = group.geometries;
    }
    for (const geometry of merged) {
      geometry.computeBoundingBox();
      geometry.computeBoundingSphere();
      out.push({ geometry, material: group.material, conjectural: group.conjectural, triangles: geometry.index.count / 3 });
    }
  }
  return out;
}
