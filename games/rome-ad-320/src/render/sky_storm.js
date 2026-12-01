// Distant lightning in a storm: a flicker inside the clouds some kilometres off, a breath of cold light on the
// city, and thunder that arrives when sound has covered the distance (the Sky hands it to app.audio in fog.js).
import * as THREE from 'three';

export const FLASH_PARS = /* glsl */`
uniform vec4 uFlash;        // direction of the flash (xyz, unit), its brightness now
`;
// drawn after the clouds: only cloud is lit, brightest where the stroke is
export const FLASH_BODY = /* glsl */`
  if (uFlash.w > 0.001 && d.y > 0.0) {
    float f = max(dot(d, uFlash.xyz), 0.0), cloud = 1.0 - panoClouds(d).a;
    col += vec3(0.72, 0.80, 1.0) * (uFlash.w * cloud * (6.0*pow(f, 60.0) + 1.2*pow(f, 8.0) + 0.12));
  }
`;

export class Lightning {
  constructor() {
    this.flash = new THREE.Vector4(0, 1, 0, 0);          // uniform value
    this.wait = 4 + Math.random() * 6; this.t = 1e3; this.pulses = []; this.thunder = null; this.level = 0;
  }
  // storm 0..1; eye: where the visitor is. Sets this.flash, this.level (0..1 light on the land) and, at a stroke,
  // this.thunder = { pos, delay } once.
  update(dt, storm, eye) {
    this.t += dt;
    if (storm > 0.45 && (this.wait -= dt * (0.4 + storm)) < 0) {
      this.wait = 5 + Math.random() * 12;
      const a = Math.random() * Math.PI * 2, dist = 2500 + Math.random() * 9000, h = 1900 + Math.random() * 900;
      const pos = new THREE.Vector3(eye.x + Math.cos(a) * dist, h, eye.z + Math.sin(a) * dist);
      this.flash.set(pos.x - eye.x, pos.y - eye.y, pos.z - eye.z, 0); const l = Math.hypot(this.flash.x, this.flash.y, this.flash.z);
      this.flash.x /= l; this.flash.y /= l; this.flash.z /= l;
      this.t = 0; this.near = 1 - 0.6 * (dist - 2500) / 9000;
      this.pulses = [0, 0.07 + Math.random() * 0.06, 0.2 + Math.random() * 0.15].slice(0, 2 + (Math.random() < 0.5 ? 1 : 0));
      this.thunder = { pos, delay: Math.min(14, l / 343) };
    }
    let b = 0; for (const p of this.pulses) { const x = this.t - p; if (x >= 0) b += Math.exp(-x * 22) * (0.6 + 0.4 * Math.sin(x * 190)); }
    this.flash.w = this.t < 1.2 ? Math.max(0, b) * (this.near || 1) : 0; this.level = this.flash.w;
  }
}
