// Birds that keep low. Swallows hawk insects over the river, skimming the water, never crossing a bridge.
// Sparrows work the streets in small parties: hopping about a patch of paving, flitting on down the street
// when someone comes near, up over the roofs when scared.
import { smoothstep } from '../core/util.js';
import { BRIDGES } from '../world/data.js';
import { tileKey } from '../world/plan.js';
import { SWALLOW, SPARROW } from './birds.js';
import { land } from './pigeon_fly.js';

const R = Math.random, TAU = 6.283;

export class Swallows {
  constructor(birds) { this.B = birds; this.list = []; }
  clear() { for (const i of this.list) this.B.remove(i); this.list.length = 0; }
  crosses(x0, z0, x1, z1) {                                      // would this flight pass a bridge?
    for (const b of BRIDGES) {
      if (Math.abs(b[1] - x0) > 400 || Math.abs(b[2] - z0) > 400) continue;
      const c = Math.cos(b[3]), s = Math.sin(b[3]), hw = b[5] / 2 + 6;
      const v0 = -(x0 - b[1]) * s + (z0 - b[2]) * c, v1 = -(x1 - b[1]) * s + (z1 - b[2]) * c;
      if ((v0 > hw && v1 > hw) || (v0 < -hw && v1 < -hw)) continue;
      const k = Math.abs(v1 - v0) < 1e-6 ? 0 : (0 - v0) / (v1 - v0), u = (x0 + (x1 - x0) * k - b[1]) * c + (z0 + (z1 - z0) * k - b[2]) * s;
      if (Math.abs(u) < b[4] / 2 + 14) return true;
    }
    return false;
  }
  aim(app, i, x0, z0, c) {
    for (let k = 0; k < 5; k++) {
      const a = R() * TAU, d = 12 + 100 * R(), x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d;
      if (app.riverDist(x, z) > -9 || this.crosses(x0, z0, x, z)) continue;
      this.B.tx[i] = x; this.B.tz[i] = z; this.B.ty[i] = 0.3 + 2.4 * R() * R(); return true;
    }
    return false;
  }
  update(dt, app, day, dry) {
    const B = this.B, c = B.fx.cam, L = this.list, h = app.clock.hour, near = !!app.riverDist && app.riverDist(c.x, c.z) < 220 && app.controls.altitude() < 220;
    const want = near ? Math.round(18 * day * dry * smoothstep(5.4, 6.4, h) * (1 - smoothstep(19.2, 19.8, h))) : 0;
    if (L.length < want && R() < dt * 4) { const i = B.spawn(SWALLOW, c.x, 1.5, c.z); if (i >= 0) { if (this.aim(app, i, c.x, c.z, c)) { B.x[i] = B.tx[i]; B.z[i] = B.tz[i]; B.y[i] = 30 + 12 * R(); B.fold[i] = 0; L.push(i); } else B.remove(i); } }   // a new one drops in from above
    for (let k = L.length - 1; k >= 0; k--) {
      const i = L[k], far = Math.hypot(B.x[i] - c.x, B.z[i] - c.z);
      if (far > 330 || B.y[i] > 45) { B.remove(i); L.splice(k, 1); continue; }
      if (k >= want && B.st[i] !== 9) { B.st[i] = 9; B.ty[i] = 70; }                // 9: leaving, up and away
      const glide = Math.sin(B.fx.t * 3.1 + B.u[i] * 30) > 0.25;
      const d = B.fly(i, B.tx[i], B.ty[i], B.tz[i], 10.5, 32, 44, glide ? 0.08 : 1, dt);
      if (B.y[i] < 0.12) { B.y[i] = 0.12; if (B.vy[i] < 0) { B.vy[i] = 0.6; B.fx.burst('splash', [B.x[i], 0.02, B.z[i]], { n: 0.03, size: 0.35 }); } }   // a sip on the wing
      if (d < 3 && B.st[i] !== 9 && !this.aim(app, i, B.x[i], B.z[i], c)) { B.st[i] = 9; B.ty[i] = 70; }
    }
  }
}

export class Sparrows {
  constructor(birds) { this.B = birds; this.groups = []; this.n = 0; }
  clear() { for (const g of this.groups) for (const i of g.birds) this.B.remove(i); this.groups.length = 0; this.n = 0; }
  // A patch of open paving on a street near the visitor.
  place(app, c) {
    const plan = app.plan, t = plan && plan.tiles && plan.tiles.get(tileKey(c.x + (R() - 0.5) * 60, c.z + (R() - 0.5) * 60)); if (!t || !t.streets.length) return;
    const s = plan.streets[t.streets[Math.floor(R() * t.streets.length)]]; if (!s || s.cls > 3) return;
    const u = R(), l = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) || 1, ax = (s.b[0] - s.a[0]) / l, az = (s.b[1] - s.a[1]) / l, off = (R() * 2 - 1) * Math.max(0, s.w - 0.9);
    const x = s.a[0] + (s.b[0] - s.a[0]) * u - az * off, z = s.a[1] + (s.b[1] - s.a[1]) * u + ax * off, d = Math.hypot(x - c.x, z - c.z);
    if (d < 7 || d > 42) return;
    const y = app.world.groundY(x, z), top = this.B.fx.heights.top(x, z); if (!(top - y < 0.6)) return;
    const g = { x, y, z, ax, az, birds: [], calm: 0 };
    for (let k = 0, n = 3 + Math.floor(R() * 5); k < n && this.n < 45; k++) { const i = this.B.spawn(SPARROW, x + (R() - 0.5) * 1.2, y + 24 + 3 * R(), z + (R() - 0.5) * 1.2); if (i < 0) break; this.B.tx[i] = this.B.x[i]; this.B.tz[i] = this.B.z[i]; this.B.ty[i] = y; this.B.st[i] = 2; g.birds.push(i); this.n++; }   // they come down over the roofs
    if (g.birds.length) this.groups.push(g);
  }
  // The party moves on: down the street, away from (sx, sz), or over the roofs when `up`.
  flit(app, g, sx, sz, up) {
    const B = this.B, H = B.fx.heights, dir = ((g.x - sx) * g.ax + (g.z - sz) * g.az) >= 0 ? 1 : -1, d = 7 + 10 * R(), nx = g.x + g.ax * d * dir, nz = g.z + g.az * d * dir, top = H.top(nx, nz);
    const open = !up && top - g.y < 0.6 && R() < 0.75; g.gone = !open;
    if (open) { g.x = nx; g.z = nz; g.y = app.world.groundY(nx, nz); }
    for (const i of g.birds) {
      B.st[i] = 2; B.vy[i] = 2.5 + 1.5 * R();
      if (open) { B.tx[i] = g.x + (R() - 0.5) * 1.2; B.tz[i] = g.z + (R() - 0.5) * 1.2; B.ty[i] = g.y; } else { B.tx[i] = B.x[i] + g.ax * dir * 6; B.tz[i] = B.z[i] + g.az * dir * 6; B.ty[i] = g.y + 40; }
    }
  }
  scare(x, y, z, r) { for (const g of this.groups) if (!g.gone && Math.hypot(g.x - x, g.z - z) < r + 2) this.flit(this.B.fx.app, g, x, z, true); }
  update(dt, app, day, dry) {
    const B = this.B, c = B.fx.cam, G = this.groups, low = app.controls.altitude() < 60, want = low ? Math.round(6 * day * dry) : 0;
    if (G.length < want && R() < dt * 2) this.place(app, c);
    for (let k = G.length - 1; k >= 0; k--) {
      const g = G[k], d = Math.hypot(g.x - c.x, g.z - c.z); g.calm += dt;
      if (!g.gone && (want === 0 || (d < 4.2 && Math.abs(c.y - g.y) < 5 && g.calm > 1.5))) { g.calm = 0; this.flit(app, g, c.x, c.z, want === 0); }
      let left = 0;
      for (const i of g.birds) {
        if (B.st[i] === 2) { land(B, i, dt); if (g.gone && B.y[i] > g.y + 22) { B.st[i] = 7; B.size[i] = 0; } left++; continue; }
        if (B.st[i] === 7) continue;                                             // out of sight over the roofs
        left++; B.fold[i] += (1 - B.fold[i]) * Math.min(1, dt * 10); B.amp[i] = 0;
        const dx = B.tx[i] - B.x[i], dz = B.tz[i] - B.z[i], dd = Math.hypot(dx, dz);
        if (dd > 0.02) { const s = Math.min(dd, 0.9 * dt); B.x[i] += dx / dd * s; B.z[i] += dz / dd * s; B.fx_[i] = dx / dd; B.fz[i] = dz / dd; B.y[i] = g.y + 0.025 * Math.abs(Math.sin(dd * 40)); }   // hops
        else if ((B.t[i] -= dt) < 0) { B.t[i] = 0.2 + 1.3 * R(); const a = R() * TAU, r = 0.05 + 0.12 * R(); if (Math.hypot(B.x[i] + Math.cos(a) * r - g.x, B.z[i] + Math.sin(a) * r - g.z) < 1) { B.tx[i] = B.x[i] + Math.cos(a) * r; B.tz[i] = B.z[i] + Math.sin(a) * r; } }
      }
      if (left === 0 || d > 75) { for (const i of g.birds) { B.remove(i); this.n--; } G.splice(k, 1); }
    }
  }
}
