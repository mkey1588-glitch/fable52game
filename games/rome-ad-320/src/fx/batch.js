// A small set of instances rewritten every frame (flames, jets, bird shadows): one draw call, hidden when empty.
import * as THREE from 'three';
import { LAYER } from '../render/frame.js';

export class Batch {
  // pos: Float32Array of xyz per vertex, idx: indices, attrs: names of the vec4 instance attributes
  constructor(scene, cap, attrs, pos, idx, material, renderOrder) {
    const stride = this.stride = attrs.length * 4;
    this.cap = cap; this.data = new Float32Array(cap * stride); this.n = 0;
    const ib = this.ib = new THREE.InstancedInterleavedBuffer(this.data, stride, 1); ib.setUsage(THREE.DynamicDrawUsage);
    const g = this.geo = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
    attrs.forEach((n, i) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(ib, 4, i * 4)));
    g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
    const m = this.mesh = new THREE.Mesh(g, material);
    m.frustumCulled = false; m.layers.set(LAYER.AFTER); m.renderOrder = renderOrder; m.matrixAutoUpdate = false; m.visible = false;
    scene.add(m);
  }
  begin() { this.n = 0; }
  // offset in this.data of the next instance, or -1 when the batch is full
  slot() { return this.n < this.cap ? this.n++ * this.stride : -1; }
  end() {
    this.mesh.visible = this.n > 0; this.geo.instanceCount = this.n;
    if (this.n > 0) { this.ib.updateRanges.length = 0; this.ib.needsUpdate = true; }
  }
}
