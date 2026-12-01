// Traffic on the Tiber: rowed skiffs and drifting barges following the channel, with wakes that break
// the reflected sky, oars that dip in time (and can be heard), and a stern lantern after dusk.
import * as THREE from 'three';
import { meshFromGeo } from './base.js';
import { Geo } from '../core/geo.js';
import { M, C } from '../core/mats.js';
import { solveHuman } from '../people/rig.js';
import { makeLook } from '../people/looks.js';
import { RNG } from '../core/util.js';

function simpleHull(g, len, beam, tint) {             // fallback hull if the shared boat builders are unavailable
  const n = 8, sec = (t) => { const k = Math.sin(Math.PI * Math.min(1, Math.max(0.04, t))) ** 0.6; return [beam / 2 * k, -0.35 * k]; };
  g.set(M.WOOD, tint);
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n, x0 = (t0 - 0.5) * len, x1 = (t1 - 0.5) * len, a = sec(t0), b = sec(t1);
    for (const s of [1, -1]) {
      const P = [[x0, 0.45, a[0] * s], [x1, 0.45, b[0] * s], [x1, b[1], b[0] * 0.55 * s], [x0, a[1], a[0] * 0.55 * s]];
      if (s > 0) { g.quad(P[3], P[2], P[1], P[0]); } else { g.quad(P[0], P[1], P[2], P[3]); }
      g.quad(...(s > 0 ? [[x0, a[1], 0], [x1, b[1], 0], [x1, b[1], b[0] * 0.55], [x0, a[1], a[0] * 0.55]] : [[x1, b[1], 0], [x0, a[1], 0], [x0, a[1], -a[0] * 0.55], [x1, b[1], -b[0] * 0.55]]));
    }
    g.quad([x0, 0.02, a[0] * 0.8], [x1, 0.02, b[0] * 0.8], [x1, 0.02, -b[0] * 0.8], [x0, 0.02, -a[0] * 0.8]);
  }
}

export class River {
  constructor(app) {
    this.app = app; this.boats = []; this.samples = app.water.samples; this.group = new THREE.Group(); app.scene.add(this.group);
    this.total = this.samples[this.samples.length - 1][5]; this.pose = { chest: [0, 0, 0], head: [0, 0], swingL: [0, 0, 0], swingR: [0, 0, 0], footL: [0, 0, 0, 0, 0], footR: [0, 0, 0, 0, 0] };
    import('../monuments/boats.js').then((m) => this.build(m), () => this.build(null));
  }
  build(mod) {
    const r = new RNG(99), st = this.app.street, city = [this.along(-2300), this.along(2300)];
    const oarGeo = new Geo(); oarGeo.set(M.WOOD, C.woodPale); oarGeo.cyl(0, 0, 0, 0.025, 2.5, 5, true, true); oarGeo.box(-0.09, 2.4, -0.012, 0.09, 3.1, 0.012, '');
    for (let i = 0; i < 6; i++) {
      const skiff = i < 4, g = new Geo(); let len = skiff ? 6 : 16;
      try { if (mod && skiff && mod.skiff) mod.skiff(g, {}); else if (mod && !skiff && mod.barge) mod.barge(g, { cargo: ['amphorae', 'sacks', 'marble'][i % 3] }); else throw 0; } catch (e) { simpleHull(g, len, skiff ? 1.5 : 4.2, skiff ? 0x6b5238 : 0x5a4630); }
      const hull = meshFromGeo(g); this.group.add(hull);
      const lg = new Geo(); lg.set(M.GLOW, 0xffa040).sphere(0, 0, 0, 0.07, 6, 4); lg.set(M.IRON, C.iron).tube([[0, -0.6, 0], [0, -0.05, 0]], 0.015, 4); const lamp = meshFromGeo(lg, false); this.group.add(lamp);
      const b = { skiff, hull, lamp, s: city[0] + (city[1] - city[0]) * (i + r.f() * 0.6) / 6, dir: skiff && i % 2 ? -1 : 1, lat: (r.f() - 0.5) * 0.9, speed: skiff ? 1.7 + r.f() * 0.6 : 0.75, ph: r.f(), oars: [], rowers: [], x: 0, z: 0, yaw: 0, v: 0, splash: 0 };
      if (skiff) {
        for (let k = 0; k < 4; k++) { const o = meshFromGeo(oarGeo); this.group.add(o); b.oars.push(o); }
        for (let k = 0; k < 2; k++) { const look = makeLook(r, 'worker'), crowd = st.crowds[look.variant], row = crowd.alloc(); if (row >= 0) { crowd.setTints(row, look.tints); b.rowers.push({ row, crowd, vi: look.variant, s: look.s }); } }
      }
      this.boats.push(b);
    }
  }
  along(z) { let best = 0, bd = Infinity; for (const s of this.samples) { const d = Math.abs(s[1] - z); if (d < bd) { bd = d; best = s[5]; } } return best; }
  at(s) {                                              // sample the channel centreline at distance s
    const S = this.samples; let lo = 0, hi = S.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m][5] < s) lo = m; else hi = m; }
    const a = S[lo], b = S[hi], t = (s - a[5]) / Math.max(1e-6, b[5] - a[5]);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t, a[4] + (b[4] - a[4]) * t];
  }
  wakes() { const cam = this.app.camera.position; return this.boats.slice().sort((p, q) => (p.x - cam.x) ** 2 + (p.z - cam.z) ** 2 - (q.x - cam.x) ** 2 - (q.z - cam.z) ** 2).slice(0, 8).map((b) => ({ x: b.x, z: b.z, heading: Math.atan2(Math.cos(b.yaw), Math.sin(b.yaw)), speed: b.v })); }
  update(dt, app) {
    if (!this.boats.length) return; const cam = app.camera.position, night = app.sky.night, t = app.clock.time, st = app.street, P = this.pose;
    const lo = this.along(-2500), hi = this.along(2500);
    for (const b of this.boats) {
      b.s += b.dir * b.speed * dt; if (b.s > hi) b.s = lo; if (b.s < lo) b.s = hi;
      const c = this.at(b.s), islandK = Math.max(0, 1 - Math.hypot(c[0] + 630, c[1] - 225) / 260), lat = (b.lat * (1 - islandK) + (b.lat >= 0 ? 0.62 : -0.62) * islandK) * (c[2] - 9);
      const x = c[0] - c[4] * lat, z = c[1] + c[3] * lat, yaw = Math.atan2(c[3] * b.dir, c[4] * b.dir);
      const stroke = (t * 0.42 + b.ph) % 1, drive = b.skiff ? (stroke < 0.4 ? Math.sin(Math.PI * stroke / 0.4) : 0) : 0;
      b.v = b.skiff ? b.speed * (0.75 + 0.5 * drive) : b.speed; b.x = x; b.z = z; b.yaw = yaw;
      const near = (x - cam.x) ** 2 + (z - cam.z) ** 2 < 900 * 900; b.hull.visible = near; b.lamp.visible = near && night > 0.3; b.oars.forEach((o) => { o.visible = near; }); if (!near) continue;
      const bob = Math.sin(t * 1.1 + b.ph * 6) * 0.03, roll = Math.sin(t * 0.8 + b.ph * 9) * 0.02 - drive * 0.0;
      b.hull.position.set(x, bob, z); b.hull.rotation.set(roll, yaw - Math.PI / 2, 0, 'YXZ');      // hull models point along +x
      const fx = Math.sin(yaw), fz = Math.cos(yaw), lx = fz, lz = -fx;
      b.lamp.position.set(x - fx * (b.skiff ? 2.6 : 7), 1.5 + bob, z - fz * (b.skiff ? 2.6 : 7));
      if (b.skiff) {
        // oar cycle: catch forward, pull through the water, lift, feather back
        const sweep = stroke < 0.4 ? -0.55 + 1.1 * (stroke / 0.4) : 0.55 - 1.1 * ((stroke - 0.4) / 0.6), dip = stroke < 0.4 ? -0.26 : 0.1 + 0.12 * Math.sin(Math.PI * (stroke - 0.4) / 0.6);
        if (stroke < 0.05 && b.splash <= 0) { b.splash = 1; if (app.audio) app.audio.oar(b); } if (stroke > 0.5) b.splash = 0;
        b.oars.forEach((o, k) => {
          const sg = k % 2 ? -1 : 1, row = k >> 1, px = x + fx * (0.6 - row * 1.3) + lx * 0.72 * sg, pz = z + fz * (0.6 - row * 1.3) + lz * 0.72 * sg;
          // the oar pivots at the thole: blade outboard, handle inboard
          const dirx = lx * sg * Math.cos(sweep) - fx * Math.sin(sweep), dirz = lz * sg * Math.cos(sweep) - fz * Math.sin(sweep);
          o.position.set(px - dirx * 0.8, 0.5 + bob - dip * 0.32, pz - dirz * 0.8);
          o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dirx, dip, dirz).normalize());
        });
        b.rowers.forEach((rw, k) => {
          const rx = x + fx * (0.15 - k * 1.3), rz = z + fz * (0.15 - k * 1.3), back = yaw + Math.PI, lean = stroke < 0.4 ? 0.45 - 0.75 * (stroke / 0.4) : -0.3 + 0.75 * ((stroke - 0.4) / 0.6);
          P.x = rx; P.z = rz; P.y = 0.42 + bob + 0.12; P.yaw = back; P.s = rw.s; P.lean = lean; P.sit = true; P.twist = 0; P.roll = 0; P.chest[0] = 0.1; P.head[0] = -0.1;
          const bx = Math.sin(back), bz = Math.cos(back);
          for (let i = 0; i < 2; i++) { const sg = i ? -1 : 1, f = i ? P.footR : P.footL; f[0] = rx + bx * 0.5 + bz * 0.12 * sg; f[1] = 0.12 + bob; f[2] = rz + bz * 0.5 - bx * 0.12 * sg; f[3] = 0; f[4] = back; }
          const reach = 0.3 + lean * 0.35; P.armL = [rx + bx * reach + bz * 0.3, 0.86 + bob, rz + bz * reach - bx * 0.3]; P.armR = [rx + bx * reach - bz * 0.3, 0.86 + bob, rz + bz * reach + bx * 0.3];
          solveHuman(rw.crowd.bones, rw.crowd.offset(rw.row), P); st.extra[rw.vi].push(rw.row);
        });
      }
    }
  }
}
