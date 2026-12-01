// After dusk: the night watch with its lantern.
import * as THREE from 'three';
import { Staged, meshFromGeo, moveTo, stretch } from './base.js';
import { Geo } from '../core/geo.js';
import { M, C } from '../core/mats.js';
import { RNG, wrapAngle } from '../core/util.js';
import { makeLook } from '../people/looks.js';
import { amphora } from '../monuments/kit3.js';

// ---- the night watch --------------------------------------------------------------------------
export class NightWatch extends Staged {
  constructor(app) {
    super(app, 'watch', { radius: 40 }); this.range = 1e9; const st = app.street, r = new RNG(5);
    let ei = 0, bd = Infinity; st.nav.edges.forEach((e, i) => { const A = st.nav.nodes[e.a], d = Math.hypot(A.x - 455, A.z + 250); if (e.cls <= 2 && d < bd) { bd = d; ei = i; } });
    this.w = st.spawn(ei, 2, { kind: 'soldier' }); if (!this.w) { this.dead = true; return; }
    this.w.keep = true; this.w.speed = 0.95; this.w.state = 'walk'; this.w.timer = 1e9;
    const g = new Geo(); g.set(M.BRONZE, C.bronze).ao(0.6); g.cyl(0, -0.32, 0, 0.07, 0.03, 6, true, true); g.cyl(0, -0.06, 0, 0.075, 0.03, 6, true, true); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.tube([[Math.cos(a) * 0.065, -0.3, Math.sin(a) * 0.065], [Math.cos(a) * 0.065, -0.05, Math.sin(a) * 0.065]], 0.006, 3); }
    g.tube([[0, -0.03, 0], [0, 0.0, 0]], 0.01, 3); g.set(M.GLOW, 0xffb050).ao(1).sphere(0, -0.2, 0, 0.04, 6, 4, 1.4);
    this.lantern = meshFromGeo(g, false); this.group.add(this.lantern);
    this.light = new THREE.PointLight(0xffa850, 0, 16, 1.7); app.scene.add(this.light); this.state = 'running';
    this.w.post = (w) => { w.g.hold = { R: [0.55, 0.9, 0.12] }; w.g.headYaw = Math.sin(w.life * 0.5) * 0.6; };
    this.view = { name: 'Following the lantern', get: () => { const gg = this.w.g, fx = Math.sin(gg.yaw), fz = Math.cos(gg.yaw); return { pos: new THREE.Vector3(gg.x - fx * 7 + fz * 1.2, gg.y + 2.1, gg.z - fz * 7 - fx * 1.2), target: new THREE.Vector3(gg.x + fx * 4, gg.y + 1.2, gg.z + fz * 4) }; } };
  }
  approach() { const h = this.app.clock.hour; if (h > 4.5 && h < 19.6) this.app.setHour(20.4, true); }
  update(dt) {
    if (this.dead) return; const night = this.app.sky.night, on = night > 0.25, w = this.w; w.hidden = !on; this.lantern.visible = on;
    this.light.intensity = on ? 26 * night * (0.92 + 0.08 * Math.sin(this.app.clock.time * 9) + 0.05 * Math.sin(this.app.clock.time * 23)) : 0;
    const h = w.g.pose.wR; if (h) { this.lantern.position.set(h[0], h[1] - 0.02, h[2]); this.light.position.set(h[0], h[1] - 0.15, h[2]); this.pos.set(h[0], h[1], h[2]); }
    if (!on) { w.speed = 0; } else w.speed = 0.95;
  }
}

