// A long coral ribbon tied in her hair, trailing in the wind (verlet chain -> camera-facing strip).
// It reads speed, carves and jumps from far away, like Journey's scarf, without changing the simple outfit.
import * as THREE from 'three';

export class Ribbon {
  constructor(scene, n = 24, len = 1.8, width = 0.058) {
    this.n = n; this.seg = len / (n - 1); this.w = width;
    this.p = Array.from({ length: n }, () => new THREE.Vector3());
    this.q = Array.from({ length: n }, () => new THREE.Vector3());
    this.ready = false;
    const geo = new THREE.BufferGeometry();
    this.pos = new Float32Array(n * 2 * 3);
    const uv = new Float32Array(n * 2 * 2), idx = [];
    for (let i = 0; i < n; i++) { uv.set([i / (n - 1), 0, i / (n - 1), 1], i * 4); if (i < n - 1) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
    this.mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: { uA: { value: new THREE.Color(0xd8664f) }, uB: { value: new THREE.Color(0xf0a07a) }, uHaze: { value: new THREE.Color() }, uT: { value: 0 } },
      vertexShader: 'varying vec2 vUv; varying float vD; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: `uniform vec3 uA, uB, uHaze; uniform float uT; varying vec2 vUv; varying float vD;
        void main(){
          float edge = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
          vec3 c = mix(uA, uB, vUv.x * 0.8 + 0.1 * sin(vUv.x * 18.0 - uT * 3.0));
          c *= 0.82 + 0.18 * edge;
          float a = (1.0 - smoothstep(0.86, 1.0, vUv.x)) * (0.35 + 0.65 * edge + 0.0);
          gl_FragColor = vec4(c, max(a, 0.0) * 0.95 + 0.05 * edge);
          #include <colorspace_fragment>
        }`,
      side: THREE.DoubleSide, transparent: true, depthWrite: false,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 4;
    scene.add(this.mesh);
  }
  // anchor: world point at the back of her head; vel: her world velocity; wind: extra drift
  update(dt, anchor, vel, camPos, t) {
    if (!this.ready) { for (let i = 0; i < this.n; i++) { this.p[i].copy(anchor).addScaledVector(vel.clone().normalize(), -i * this.seg); this.q[i].copy(this.p[i]); } this.ready = true; }
    dt = Math.min(dt, 1 / 30);
    const drag = 0.9, g = -3.0;
    // relative air: the ribbon is blown back by her speed, lifted by a little turbulence
    for (let i = 1; i < this.n; i++) {
      const p = this.p[i], q = this.q[i];
      const v = p.clone().sub(q).multiplyScalar(drag);
      q.copy(p);
      const air = vel.clone().multiplyScalar(-0.9 * dt * dt * 60 / this.n);
      p.add(v).add(air);
      p.y += g * dt * dt;
      const k = 0.011 * i / this.n; p.x += Math.sin(t * 4.1 - i * 0.55) * k; p.y += Math.sin(t * 3.3 - i * 0.7) * k * 1.3; p.z += Math.cos(t * 3.7 - i * 0.5) * k;
    }
    this.p[0].copy(anchor);
    for (let k = 0; k < 4; k++) for (let i = 1; i < this.n; i++) {
      const a = this.p[i - 1], b = this.p[i], d = b.clone().sub(a), L = d.length() || 1e-6;
      b.copy(a).addScaledVector(d, this.seg / L);
    }
    // strip facing the camera
    const side = new THREE.Vector3();
    for (let i = 0; i < this.n; i++) {
      const a = this.p[Math.max(0, i - 1)], b = this.p[Math.min(this.n - 1, i + 1)];
      const tng = b.clone().sub(a).normalize(), view = camPos.clone().sub(this.p[i]).normalize();
      side.crossVectors(tng, view).normalize().multiplyScalar(this.w * (1 - 0.35 * i / this.n) * (0.85 + 0.15 * Math.sin(t * 4 + i)));
      this.pos.set([this.p[i].x - side.x, this.p[i].y - side.y, this.p[i].z - side.z, this.p[i].x + side.x, this.p[i].y + side.y, this.p[i].z + side.z], i * 6);
    }
    this.mesh.geometry.attributes.position.needsUpdate = true;
    this.mesh.material.uniforms.uT.value = t;
  }
}
