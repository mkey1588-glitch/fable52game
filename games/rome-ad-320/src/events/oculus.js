// The Pantheon: the shaft of sun through the open eye, moving with the hour.
import * as THREE from 'three';
import { Staged, meshFromGeo, moveTo, stretch } from './base.js';
import { Geo } from '../core/geo.js';
import { M, C } from '../core/mats.js';
import { RNG, wrapAngle } from '../core/util.js';
import { makeLook } from '../people/looks.js';
import { amphora } from '../monuments/kit3.js';

// ---- Pantheon: the shaft of sun through the open eye, moving with the hour -------------------------
export class OculusLight {
  constructor(app) {
    this.app = app; this.id = 'oculus'; this.ready = false;
    app.monuments.whenReady('pantheon', (A, info) => {
      if (!A.oculus) return; this.o = A.oculus; this.r = (info && info.oculusR) || 4.4; this.floorY = A.floorCentre ? A.floorCentre.y : this.o.y - 43.4; this.R = (info && info.floorR) || 21.7; this.c = A.floorCentre || new THREE.Vector3(this.o.x, this.floorY, this.o.z);
      const g = new THREE.CylinderGeometry(1, 1, 1, 28, 1, true); g.translate(0, -0.5, 0);
      this.mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xfff1cf, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }));
      this.mesh.frustumCulled = false; this.mesh.renderOrder = 5; app.scene.add(this.mesh); this.ready = true;
    });
  }
  // where the centre of the beam lands (floor or wall)
  spot() {
    const s = this.app.sky.sun, o = this.o; if (!this.ready || s.y < 0.2) return null;
    let t = (o.y - this.floorY) / s.y; const fx = o.x - s.x * t, fz = o.z - s.z * t, d = Math.hypot(fx - this.c.x, fz - this.c.z);
    if (d > this.R) { const hs = Math.hypot(s.x, s.z); t = this.R / hs; }                       // it meets the wall first
    return new THREE.Vector3(o.x - s.x * t, o.y - s.y * t, o.z - s.z * t);
  }
  view() {
    const p = this.spot(); if (!p) return null; const c = this.c, d = new THREE.Vector3(p.x - c.x, 0, p.z - c.z); const l = d.length() || 1; d.multiplyScalar(1 / l);
    return { pos: new THREE.Vector3(c.x - d.x * 9, this.floorY + 1.65, c.z - d.z * 9), target: new THREE.Vector3(p.x, Math.max(p.y, this.floorY + 3), p.z) };
  }
  update() {
    if (!this.ready) return; const a = this.app, s = a.sky.sun, near = a.camera.position.distanceTo(this.c) < 60, p = near ? this.spot() : null;
    this.mesh.visible = !!p && a.sky.lightIntensity > 1 && a.weather.storm < 0.4 && !(a.engine.effects >= 3); if (!p) return;      // with light in the air the renderer draws the real shaft
    const o = this.o, len = o.distanceTo(p) + 3; this.mesh.position.copy(o); this.mesh.scale.set(this.r, len, this.r);
    this.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(s.x, s.y, s.z).normalize());
    this.mesh.material.opacity = 0.05 + 0.07 * Math.min(1, a.sky.lightIntensity / 9);
  }
}
