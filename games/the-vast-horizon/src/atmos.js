// Atmosphere: low mist banks over the mirror, drifting motes of light around the surfer, a far flock of birds.
// Everything follows the player; nothing is gameplay, all of it is mood.
import * as THREE from 'three';

export class Atmos {
  constructor(scene, noiseTex, haze) {
    this.scene = scene; this.t = 0;
    // ---- mist banks: long soft veils lying on the water, at the height of her feet (always under the camera, so the
    // mist never comes between the eye and the world: it hugs the lake and gathers toward the horizon)
    this.mist = [];
    const mistMat = new THREE.ShaderMaterial({
      uniforms: { tN: { value: noiseTex }, uC: { value: haze }, uT: { value: 0 }, uA: { value: 0.32 } },
      vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform sampler2D tN; uniform vec3 uC; uniform float uT, uA; varying vec2 vUv; varying vec3 vW;
        void main(){
          float n = texture2D(tN, vW.xz * 0.004 + vec2(uT * 0.004, 0.)).r * 0.6 + texture2D(tN, vW.xz * 0.011 - vec2(0., uT * 0.006)).g * 0.4;
          float edge = smoothstep(0.0, 0.35, vUv.x) * smoothstep(1.0, 0.65, vUv.x) * smoothstep(0.0, 0.3, vUv.y) * smoothstep(1.0, 0.6, vUv.y);
          float a = uA * edge * smoothstep(0.35, 0.75, n);
          if (a < 0.003) discard;
          gl_FragColor = vec4(uC * 1.12, a);
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
    this.mistMat = mistMat;
    for (let i = 0; i < 9; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(260, 70), mistMat);
      m.rotation.x = -Math.PI / 2; m.position.y = 0.05 + Math.random() * 0.14;
      m.userData = { a: Math.random() * Math.PI * 2, r: 70 + Math.random() * 320, y: m.position.y };
      m.renderOrder = 3; m.frustumCulled = false;
      scene.add(m); this.mist.push(m);
    }
    // ---- motes of light (pollen / sparks of sun) around the surfer
    const N = 160, pos = new Float32Array(N * 3), seed = new Float32Array(N);
    for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 60; pos[i * 3 + 1] = Math.random() * 9; pos[i * 3 + 2] = (Math.random() - 0.5) * 60; seed[i] = Math.random(); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aS', new THREE.BufferAttribute(seed, 1));
    this.motes = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: { uT: { value: 0 }, uC: { value: new THREE.Color(1.0, 0.86, 0.7) }, uO: { value: new THREE.Vector3() }, uA: { value: 0.6 }, uDir: { value: 1 }, uSize: { value: 1 } },
      vertexShader: `attribute float aS; uniform float uT, uDir, uSize; uniform vec3 uO; varying float vA;
        void main(){
          vec3 p = position;
          p.x += sin(uT * 0.21 + aS * 40.) * 2.0 + uT * 0.6 * (aS - 0.3);
          p.y += sin(uT * 0.33 + aS * 17.) * 0.8 + uDir * mod(uT * 0.25 * (0.4 + aS) * (uDir < 0. ? 2.2 : 1.0), 9.0);
          p.z += cos(uT * 0.17 + aS * 23.) * 2.0;
          p.y = mod(p.y, 9.0);
          // wrap around the surfer in a 60 m box
          p.xz = uO.xz + mod(p.xz - uO.xz + 30.0, 60.0) - 30.0;
          vec4 mv = modelViewMatrix * vec4(p, 1.);
          vA = (0.35 + 0.65 * fract(sin(aS * 91.) * 431.)) * (0.6 + 0.4 * sin(uT * (1. + aS * 2.) + aS * 30.)) * smoothstep(60., 6., -mv.z);
          gl_PointSize = (1.5 + 3.5 * aS) * 60. * uSize / -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `uniform vec3 uC; uniform float uA; varying float vA;
        void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(uC * 1.3, vA * uA * smoothstep(.5, .0, d));
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    this.motes.frustumCulled = false; this.motes.layers.set(1); scene.add(this.motes);
    // ---- a far flock: a few ink birds, wings flapping, crossing the sky now and then
    const wing = new THREE.BufferGeometry();
    wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -1, 0, 0.35, -0.2, 0, -0.2, 0, 0, 0, 1, 0, 0.35, 0.2, 0, -0.2], 3));
    wing.setAttribute('aSide', new THREE.Float32BufferAttribute([0, -1, -0.3, 0, 1, 0.3], 1));
    const B = 9;
    this.birds = new THREE.InstancedMesh(wing, new THREE.ShaderMaterial({
      uniforms: { uT: { value: 0 }, uC: { value: new THREE.Color(0x4a3a44) } },
      vertexShader: `attribute float aSide; uniform float uT;
        void main(){
          vec3 p = position; float ph = float(gl_InstanceID) * 1.7;
          p.y += abs(aSide) * sin(uT * 7.0 + ph) * 0.55;
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.);
        }`,
      fragmentShader: 'uniform vec3 uC; void main(){ gl_FragColor = vec4(uC, 0.85);\n#include <colorspace_fragment>\n}',
      transparent: true, side: THREE.DoubleSide, depthWrite: false,
    }), B);
    this.birds.frustumCulled = false; this.birds.layers.set(1);
    this.flock = { on: false, next: 6, t: 0, o: new THREE.Vector3(), d: new THREE.Vector3(), offs: Array.from({ length: B }, (_, i) => new THREE.Vector3((i % 2 ? 1 : -1) * Math.ceil(i / 2) * 2.6, (Math.random() - 0.5) * 1.2, Math.ceil(i / 2) * 2.2)) };
    scene.add(this.birds);
    this.birds.visible = false;
  }

  // the world's particles: petals/snow/ash fall, embers/light rise
  setParticles(type, hex) {
    const fall = ['petals', 'snow', 'ash'].includes(type), none = type === 'none';
    this.pTarget = { c: new THREE.Color(hex || '#ffe0c0'), dir: fall ? -1 : 1, size: type === 'petals' ? 2.2 : type === 'snow' ? 1.6 : 1, a: none ? 0.15 : type === 'petals' ? 0.9 : 0.7 };
  }
  update(dt, center, yaw, night) {
    this.t += dt;
    this.mistMat.uniforms.uT.value = this.t;
    this.mistMat.uniforms.uA.value = (this.envMist ?? 0.30) + 0.12 * night;
    for (const m of this.mist) {
      const u = m.userData; u.a += dt * 0.004;
      // keep each veil in a ring around the player, re-seeded when it falls far behind
      m.position.x = center.x + Math.cos(u.a) * u.r; m.position.z = center.z + Math.sin(u.a) * u.r;
    }
    const mu = this.motes.material.uniforms; mu.uT.value = this.t; mu.uO.value.copy(center);
    if (this.pTarget) { mu.uC.value.lerp(this.pTarget.c, 1 - Math.exp(-dt * 0.4)); mu.uDir.value = this.pTarget.dir; mu.uSize.value += (this.pTarget.size - mu.uSize.value) * (1 - Math.exp(-dt * 0.4)); mu.uA.value += (Math.min(1, this.pTarget.a * (this.envA ?? 1)) - mu.uA.value) * (1 - Math.exp(-dt * 0.4)); }
    else mu.uC.value.setRGB(1.0 - 0.3 * night, 0.86 - 0.05 * night, 0.7 + 0.3 * night);
    // birds: a crossing every 25-45 s, far ahead, from one side to the other
    const f = this.flock;
    if (!f.on && (f.next -= dt) <= 0) {
      f.on = true; f.t = 0; const side = Math.random() < 0.5 ? -1 : 1;
      const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
      const dist = 140 + Math.random() * 120;
      f.o.set(center.x + fx * dist - rx * 160 * side, 26 + Math.random() * 18, center.z + fz * dist - rz * 160 * side);
      f.d.set(rx * side, 0.02, rz * side).normalize();
      this.birds.visible = true;
    }
    if (f.on) {
      f.t += dt; const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), f.d);
      for (let i = 0; i < this.birds.count; i++) {
        const o = f.offs[i].clone().applyQuaternion(q);
        m.compose(f.o.clone().addScaledVector(f.d, f.t * 11).add(o).add(new THREE.Vector3(0, Math.sin(f.t * 0.7 + i) * 0.6, 0)), q, new THREE.Vector3(1.4, 1.4, 1.4));
        this.birds.setMatrixAt(i, m);
      }
      this.birds.instanceMatrix.needsUpdate = true; this.birds.material.uniforms.uT.value = this.t;
      this.birds.material.uniforms.uC.value.setRGB(0.29 - 0.15 * night, 0.23 - 0.12 * night, 0.27 - 0.1 * night);
      if (f.t > 32) { f.on = false; this.birds.visible = false; f.next = 25 + Math.random() * 20; }
    }
  }
}
