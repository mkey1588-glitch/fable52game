// Seated spectators near the action who get to their feet when it comes close. They sit on real rows
// of the cavea; distant seats are drawn by the crowd shader, which responds to the same excitement.
import { solveHuman } from '../people/rig.js';
import { makeLook } from '../people/looks.js';
import { RNG } from '../core/util.js';

export class Spectators {
  constructor(app) { this.app = app; this.list = []; this.pose = { chest: [0, 0, 0], head: [0, 0], swingL: [0, 0.3, 0.05], swingR: [0, 0.3, 0.05], footL: [0, 0, 0, 0, 0], footR: [0, 0, 0, 0, 0] }; }
  // seats: [{ x, y, z, yaw, rise (height of one row) }]
  seat(seats, seed = 1) {
    const r = new RNG(seed), st = this.app.street;
    for (const s of seats) {
      const look = makeLook(r, r.weighted(['man', 'woman', 'elder', 'child', 'official'], [5, 2, 1, 1, 1])), crowd = st.crowds[look.variant], row = crowd.alloc(); if (row < 0) break;
      crowd.setTints(row, look.tints);
      this.list.push({ ...s, look, crowd, row, vi: look.variant, up: 0, delay: r.f(), keen: 0.4 + r.f() * 0.6, wave: r.chance(0.35), ph: r.f() * 6 });
    }
  }
  clear() { for (const s of this.list) s.crowd.release(s.row); this.list = []; }
  // excite(x, z) -> 0..1; rows are pushed to the street crowds' draw lists
  update(dt, excite, visible) {
    if (!visible) return; const st = this.app.street, p = this.pose, t = performance.now() / 1000;
    for (const s of this.list) {
      const e = excite(s.x, s.z), want = e * s.keen > 0.35 + s.delay * 0.25 ? 1 : 0;
      s.up += (want - s.up) * Math.min(1, dt * (want ? 3.2 : 1.4));
      const k = s.up * s.up * (3 - 2 * s.up), sc = s.look.s, fx = Math.sin(s.yaw), fz = Math.cos(s.yaw), lx = Math.cos(s.yaw), lz = -Math.sin(s.yaw);
      const footY = s.y - s.rise, fwd = 0.42 * sc;
      p.x = s.x + fx * (0.02 + 0.3 * k) * sc; p.z = s.z + fz * (0.02 + 0.3 * k) * sc; p.y = s.y + 0.1 * sc + (footY + 0.93 * sc - s.y - 0.1 * sc) * k; p.yaw = s.yaw; p.s = sc; p.sit = k < 0.6;
      p.lean = 0.12 * (1 - k) + 0.25 * Math.sin(Math.PI * k); p.twist = 0; p.roll = 0; p.chest[0] = 0.1 * (1 - k); p.chest[1] = Math.sin(t * 0.7 + s.ph) * 0.12; p.head[0] = 0.12; p.head[1] = Math.sin(t * 0.5 + s.ph) * 0.2;
      for (let i = 0; i < 2; i++) { const sg = i ? -1 : 1, f = i ? p.footR : p.footL; f[0] = s.x + lx * 0.1 * sc * sg + fx * fwd; f[1] = footY; f[2] = s.z + lz * 0.1 * sc * sg + fz * fwd; f[3] = 0; f[4] = s.yaw; }
      const cheer = k > 0.7 && s.wave ? 1 : 0, a = cheer ? 2.5 + Math.sin(t * 7 + s.ph) * 0.3 : 0.55 * (1 - k) + 0.1;
      p.swingL[0] = a; p.swingL[1] = cheer ? 0.4 : 0.9 * (1 - k) + 0.2; p.swingL[2] = cheer ? 0.3 : 0.05; p.swingR[0] = cheer ? a - 0.2 : 0.5 * (1 - k) + 0.1; p.swingR[1] = p.swingL[1]; p.swingR[2] = p.swingL[2];
      p.armL = p.armR = null;
      solveHuman(s.crowd.bones, s.crowd.offset(s.row), p); st.extra[s.vi].push(s.row);
    }
  }
}
// Seats on an elliptical tier near an azimuth. tier: { ax0, az0, ax1, az1, y0, y1, rows }; toWorld(local [x,y,z]) -> Vector3
export function tierSeats(tier, toWorld, ang, spread, rowsUsed = 2, pitch = 0.62, yawOf) {
  const out = [], rise = (tier.y1 - tier.y0) / tier.rows;
  for (let r = 0; r < Math.min(rowsUsed, tier.rows); r++) {
    const f = (r + 0.5) / tier.rows, a = tier.ax0 + (tier.ax1 - tier.ax0) * f, b = tier.az0 + (tier.az1 - tier.az0) * f, y = tier.y0 + (tier.y1 - tier.y0) * (r + 1) / tier.rows;
    const n = Math.floor(spread * 2 * (a + b) / 2 / pitch);
    for (let i = 0; i < n; i++) { const t = ang - spread + (i + 0.5 + (r % 2) * 0.5) * (2 * spread / n), w = toWorld([a * Math.cos(t), y, b * Math.sin(t)]), c = toWorld([0, y, 0]); out.push({ x: w.x, y: w.y, z: w.z, yaw: Math.atan2(c.x - w.x, c.z - w.z), rise }); }
  }
  return out;
}
