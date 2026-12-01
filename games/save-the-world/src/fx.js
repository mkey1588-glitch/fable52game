import * as THREE from 'three';
import { glowTex, tex } from './textures.js';

// Tracers, dust puffs, sparks, bullet marks and the muzzle light.
export class FX {
  constructor(scene) {
    this.scene = scene;
    const g = new THREE.BoxGeometry(1, 1, 1);
    this.tr = []; this.ti = 0;
    for (let i = 0; i < 32; i++) {
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      m.visible = false; m.frustumCulled = false; scene.add(m);
      this.tr.push({ m, life: 0 });
    }
    const t = glowTex();
    this.pf = []; this.pi = 0;
    for (let i = 0; i < 140; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
      s.visible = false; scene.add(s);
      this.pf.push({ s, life: 0, max: 1, vy: 0, grow: 1, size: 1 });
    }
    // flying bits: sparks, glass, chips
    this.sp = []; this.si = 0;
    for (let i = 0; i < 110; i++) {
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }));
      m.visible = false; m.frustumCulled = false; scene.add(m);
      this.sp.push({ m, life: 0, max: 1, v: new THREE.Vector3() });
    }
    // bullet marks: a dark hole, or cracked glass
    const holeTex = tex(64, 64, (c, w) => {
      const r = c.createRadialGradient(w / 2, w / 2, 2, w / 2, w / 2, w / 2);
      r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(0.3, 'rgba(10,9,8,.95)'); r.addColorStop(0.45, 'rgba(150,145,135,.55)'); r.addColorStop(0.7, 'rgba(40,36,32,.25)'); r.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = r; c.fillRect(0, 0, w, w);
    });
    const crackTex = tex(256, 256, (c, w) => {
      c.translate(w / 2, w / 2); c.strokeStyle = 'rgba(235,245,255,.9)'; c.lineCap = 'round';
      for (let i = 0; i < 13; i++) {
        let a = i / 13 * 6.283 + Math.random() * 0.4, x = 0, y = 0; c.lineWidth = 2.2; c.beginPath(); c.moveTo(0, 0);
        for (let k = 0; k < 5; k++) { const l = 12 + Math.random() * 16; a += (Math.random() - 0.5) * 0.7; x += Math.cos(a) * l; y += Math.sin(a) * l; c.lineTo(x, y); }
        c.stroke();
      }
      c.lineWidth = 1.4; for (const rad of [22, 46, 74]) { c.beginPath(); for (let i = 0; i <= 13; i++) { const a = i / 13 * 6.283, q = rad * (0.85 + Math.random() * 0.3); i ? c.lineTo(Math.cos(a) * q, Math.sin(a) * q) : c.moveTo(Math.cos(a) * q, Math.sin(a) * q); } c.stroke(); }
      c.fillStyle = '#050505'; c.beginPath(); c.arc(0, 0, 7, 0, 7); c.fill();
    });
    const dm = map => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 });
    this.holeM = dm(holeTex); this.crackM = dm(crackTex);
    const quad = new THREE.PlaneGeometry(1, 1);
    this.dc = []; this.di = 0;
    for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(quad, this.holeM); m.visible = false; scene.add(m); this.dc.push(m); }
    this.light = new THREE.PointLight(0xffb060, 0, 14, 2);
    scene.add(this.light);
  }

  tracer(a, b, color = 0xffd9a0) {
    const t = this.tr[this.ti++ % this.tr.length], m = t.m;
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.lookAt(b);
    m.scale.set(0.028, 0.028, Math.max(a.distanceTo(b), 0.1));
    m.material.color.set(color).multiplyScalar(3);
    m.material.opacity = 1; m.visible = true; t.life = 0.09;
  }

  puff(p, color = 0x9a8f80, size = 0.35, n = 3, grow = 2.5) {
    for (let i = 0; i < n; i++) {
      const o = this.pf[this.pi++ % this.pf.length], s = o.s;
      s.position.set(p.x + (Math.random() - 0.5) * 0.15, p.y + (Math.random() - 0.5) * 0.15, p.z + (Math.random() - 0.5) * 0.15);
      s.material.color.set(color); s.material.opacity = 0.7;
      o.size = size * (0.6 + Math.random() * 0.8); s.scale.setScalar(o.size);
      o.life = o.max = 0.35 + Math.random() * 0.3; o.vy = 0.4 + Math.random() * 0.8; o.grow = grow;
      s.visible = true;
    }
  }

  // n bits thrown off a hit at p. glow: bright sparks, otherwise solid chips or glass.
  sparks(p, n = 8, color = 0xffc060, speed = 5, size = 0.025, glow = true, normal = null) {
    for (let i = 0; i < n; i++) {
      const o = this.sp[this.si++ % this.sp.length], m = o.m;
      m.position.copy(p);
      o.v.set(Math.random() - 0.5, Math.random() * 0.9 + 0.1, Math.random() - 0.5).multiplyScalar(speed * (0.4 + Math.random()));
      if (normal) o.v.addScaledVector(normal, speed * 0.6);
      m.scale.setScalar(size * (0.5 + Math.random()));
      m.material.color.set(color); if (glow) m.material.color.multiplyScalar(4);
      m.material.blending = glow ? THREE.AdditiveBlending : THREE.NormalBlending;
      m.material.opacity = 1; m.visible = true; o.life = o.max = 0.25 + Math.random() * 0.4;
    }
  }

  // A bullet mark at world point p on a surface facing `normal`. It rides along with `parent`.
  mark(parent, p, normal, crack = false) {
    const m = this.dc[this.di++ % this.dc.length];
    this.scene.add(m);
    m.material = crack ? this.crackM : this.holeM;
    m.position.copy(p).addScaledVector(normal, 0.012); m.lookAt(p.x + normal.x, p.y + normal.y, p.z + normal.z);
    m.rotateZ(Math.random() * 6.28); m.scale.setScalar(crack ? 0.3 + Math.random() * 0.14 : 0.07 + Math.random() * 0.03);
    m.visible = true; m.updateMatrixWorld(true);
    if (parent !== this.scene) parent.attach(m);
  }
  clearMarks() { for (const m of this.dc) { m.visible = false; this.scene.add(m); } }

  flash(p) { this.light.position.copy(p); this.light.intensity = 30; }

  update(dt) {
    for (const t of this.tr) {
      if (t.life <= 0) continue;
      t.life -= dt; t.m.material.opacity = Math.max(t.life / 0.09, 0);
      if (t.life <= 0) t.m.visible = false;
    }
    for (const o of this.pf) {
      if (o.life <= 0) continue;
      o.life -= dt;
      const k = Math.max(o.life / o.max, 0);
      o.s.position.y += o.vy * dt;
      o.s.scale.setScalar(o.size * (1 + (1 - k) * o.grow));
      o.s.material.opacity = 0.7 * k;
      if (o.life <= 0) o.s.visible = false;
    }
    for (const o of this.sp) {
      if (o.life <= 0) continue;
      o.life -= dt; o.v.y -= 13 * dt;
      o.m.position.addScaledVector(o.v, dt); o.m.rotation.x += dt * 9; o.m.rotation.y += dt * 7;
      o.m.material.opacity = Math.min(1, Math.max(o.life / o.max, 0) * 2);
      if (o.life <= 0) o.m.visible = false;
    }
    this.light.intensity = Math.max(0, this.light.intensity - dt * 420);
  }
}
