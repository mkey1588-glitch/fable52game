// Birds of the open air. Kites: a few, soaring in wide circles high over the city through the day. Swifts:
// parties that chase one another in long loops over the roofs, some in the morning, few at noon, most of all
// in the hour before dusk; none at night or in rain.
import { smoothstep } from '../core/util.js';
import { KITE, SWIFT } from './birds.js';

const R = Math.random, TAU = 6.283;
const bump = (h, a0, a1, b0, b1) => smoothstep(a0, a1, h) * (1 - smoothstep(b0, b1, h));

export class Kites {
  constructor(birds) { this.B = birds; this.list = []; }
  clear() { for (const o of this.list) this.B.remove(o.i); this.list.length = 0; }
  update(dt, app, day, dry) {
    const B = this.B, c = B.fx.cam, L = this.list, w = B.fx.wind, want = Math.round(4 * day * dry * bump(app.clock.hour, 7, 8.5, 18, 19.2));
    if (L.length < want && R() < dt * 0.6) {
      const a = R() * TAU, d = 300 + 250 * R(), cx = c.x + Math.cos(a) * d, cz = c.z + Math.sin(a) * d, i = B.spawn(KITE, cx, 0, cz);
      if (i >= 0) L.push({ i, cx, cz, r: 28 + 40 * R(), y: app.world.terrainY(cx, cz) + 95 + 120 * R(), th: R() * TAU, dir: R() < 0.5 ? -1 : 1, flap: 6 + 10 * R(), away: false, t: 0 });
    }
    for (let k = L.length - 1; k >= 0; k--) {
      const o = L[k], i = o.i, far = Math.hypot(o.cx - c.x, o.cz - c.z);
      o.t += dt; if (k >= want) o.away = true;
      if (far > 900 || (o.away && far > 480)) { B.remove(i); L.splice(k, 1); continue; }
      if (o.away) { o.cx += Math.cos(o.th) * 9 * dt; o.cz += Math.sin(o.th) * 9 * dt; o.y += dt; }      // glides off
      else { o.th += o.dir * 9 / o.r * dt; o.cx += w[0] * 0.35 * dt; o.cz += w[2] * 0.35 * dt; }
      const cs = Math.cos(o.th), sn = Math.sin(o.th), wide = o.away ? 0 : o.r;
      B.x[i] = o.cx + cs * wide; B.z[i] = o.cz + sn * wide; B.y[i] = o.y + 4 * Math.sin(o.th * 0.5);
      if (o.away) { B.fx_[i] = cs; B.fz[i] = sn; B.bank[i] *= 0.95; } else { B.fx_[i] = -sn * o.dir; B.fz[i] = cs * o.dir; B.bank[i] = o.dir * 0.38; }
      B.fy[i] = 0; B.fold[i] = 0;
      if ((o.flap -= dt) < 0) o.flap = 7 + 14 * R();                               // a few slow beats now and then
      const beat = o.flap < 1.3 ? 0.9 : 0.04; B.amp[i] += (beat - B.amp[i]) * Math.min(1, dt * 4); B.ph[i] += 15 * dt;
    }
  }
}

export class Swifts {
  constructor(birds) { this.B = birds; this.parties = []; this.p = [0, 0, 0]; this.q = [0, 0, 0]; }
  clear() { for (const o of this.parties) for (const i of o.birds) this.B.remove(i); this.parties.length = 0; }
  curve(o, s, out) {
    out[0] = o.cx + o.A * Math.cos(o.w1 * s + o.p1) + 0.3 * o.A * Math.cos(2.3 * o.w1 * s);
    out[1] = o.y + 5 * Math.sin(o.w3 * s) + 3 * Math.sin(1.7 * o.w3 * s + 1); out[2] = o.cz + o.B * Math.sin(o.w2 * s + o.p2);
    return out;
  }
  spawn(app, c, low) {
    const B = this.B, H = B.fx.heights, world = app.world, a = R() * TAU, d = 20 + 120 * R(), cx = c.x + Math.cos(a) * d, cz = c.z + Math.sin(a) * d, A = 40 + 50 * R(), Bq = 35 + 45 * R();
    let top = -1e9;
    for (let k = 0; k < 9; k++) { const x = cx + ((k % 3) - 1) * A, z = cz + (Math.floor(k / 3) - 1) * Bq, t = H.top(x, z), y = t === t ? t : world.roofY ? world.roofY(x, z, 0) : world.terrainY(x, z); if (y > top) top = y; }
    const o = { cx, cz, A, B: Bq, y: top + 9 + (low ? 8 : 40) * R(), w1: 15 / A * (0.8 + 0.4 * R()), w2: 15 / Bq * (0.8 + 0.4 * R()), w3: 0.2 + 0.3 * R(), p1: R() * TAU, p2: R() * TAU, t: R() * 100, birds: [], away: false, drop: 140 };
    for (let k = 0, n = 7 + Math.floor(R() * 9); k < n; k++) { const i = B.spawn(SWIFT, cx, o.y, cz); if (i < 0) break; B.t[i] = k * 0.13 + 0.1 * R(); B.fold[i] = 0; o.birds.push(i); }
    if (o.birds.length) this.parties.push(o);
  }
  update(dt, app, day, dry) {
    const B = this.B, c = B.fx.cam, P = this.parties, h = app.clock.hour, p = this.p, q = this.q;
    const f = Math.max(0.55 * bump(h, 5.2, 6.2, 8.5, 10), 0.22 * bump(h, 8, 10, 16.5, 18), bump(h, 16.5, 18, 19.5, 19.95)) * day * dry, want = Math.round(f * 4);
    if (P.length < want && R() < dt) this.spawn(app, c, h > 16.5 || h < 9);
    for (let k = P.length - 1; k >= 0; k--) {
      const o = P[k]; o.t += dt;
      if (k >= want) o.away = true;
      if (o.away) o.y += 7 * dt; else o.drop *= Math.exp(-dt * 0.6);              // arrives from high up; leaves up and out of sight
      if (Math.hypot(o.cx - c.x, o.cz - c.z) > 420 || (o.away && o.y > c.y + 260)) { for (const i of o.birds) B.remove(i); P.splice(k, 1); continue; }
      for (const i of o.birds) {
        const s = o.t - B.t[i]; this.curve(o, s, p); this.curve(o, s + 0.06, q);
        const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz) || 1, fx = dx / l, fz = dz / l;
        const turn = (B.fz[i] * fx - B.fx_[i] * fz) / Math.max(dt, 1e-3);          // how fast the heading swings: bank into it
        B.bank[i] += (Math.max(-1.2, Math.min(1.2, -turn * 1.1)) - B.bank[i]) * Math.min(1, dt * 6);
        B.x[i] = p[0] + (B.u[i] - 0.5) * 4; B.y[i] = p[1] + o.drop + (B.w[i] - 0.5) * 3; B.z[i] = p[2] + (B.w[i] - 0.5) * 4;
        B.fx_[i] = fx; B.fy[i] = dy / l; B.fz[i] = fz;
        const beat = Math.sin(o.t * 2.1 + B.u[i] * 20) > -0.2 ? 1 : 0.05;          // flicker, glide, flicker
        B.amp[i] += (beat - B.amp[i]) * Math.min(1, dt * 10); B.ph[i] += 56 * dt;
      }
    }
  }
}
