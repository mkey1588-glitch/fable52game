// What a flock of pigeons does: settled - walking and pecking on the ground, sitting on a ridge or perch,
// giving way to the visitor, fluttering a few steps; in the air - straight up the open space above its home,
// out into a wheel above the roofs around, and down the same way to settle again (or away, at dusk and in rain).
const R = Math.random, TAU = 6.283;
const toward = (a, b, step) => (a < b ? Math.min(b, a + step) : Math.max(b, a - step));

// Bird i comes down on its own spot (tx, ty, tz).
export function land(B, i, dt) {
  const d0 = Math.hypot(B.tx[i] - B.x[i], B.ty[i] - B.y[i], B.tz[i] - B.z[i]);
  B.fly(i, B.tx[i], B.ty[i], B.tz[i], Math.min(8.5, 1.0 + d0 * 2.4), 30, 52, 1, dt);
  if (d0 < 0.25) {
    B.x[i] = B.tx[i]; B.y[i] = B.ty[i]; B.z[i] = B.tz[i]; B.vx[i] = B.vy[i] = B.vz[i] = 0; B.st[i] = 0; B.bank[i] = 0; B.t[i] = 0.5 + 2.5 * R();
    const l = Math.hypot(B.fx_[i], B.fz[i]) || 1; B.fx_[i] /= l; B.fz[i] /= l; B.fy[i] = 0;
  }
}
// A spot on the ground within the flock's patch that is open (not a wall, a basin, a column).
function spot(P, f, i, x, z, r) {
  const H = P.fx.heights, a = R() * TAU, d = Math.sqrt(R()) * r, nx = x + Math.cos(a) * d, nz = z + Math.sin(a) * d;
  if (Math.hypot(nx - f.hx, nz - f.hz) > f.rad + 1.5 || !(H.top(nx, nz) - f.hy < 0.7)) return false;
  P.B.tx[i] = nx; P.B.tz[i] = nz; return true;
}
export function takeOff(B, f, sx, sz) {
  f.state = 1; f.t = 0; f.phase = 0; f.y = f.hy + 0.6; f.r = 0.5; f.th = Math.atan2(f.hz - sz, f.hx - sx); f.dir = R() < 0.5 ? -1 : 1; f.turn = 0;
  f.laps = f.leave ? 0.6 : 1.2 + 1.6 * R(); f.tame = 22;
  for (const i of f.birds) { B.st[i] = 1; B.t[i] = 0.05 + 0.4 * B.u[i]; B.vy[i] = 2.5; }
  if (R() < 0.3) B.fx.burst('feathers', [f.hx, f.hy + 0.4, f.hz], { n: 0.12 });
}
export function settled(P, f, dt, app, dist) {
  const B = P.B, c = P.fx.cam, world = app.world, near = Math.abs(c.y - 1.5 - f.hy) < 5;
  f.tame = Math.max(0, (f.tame || 0) - dt);
  if (near && f.dmin < (f.tame > 0 ? 0.8 : f.kind !== 0 ? 4 : P.speed > 2.6 ? 7 : 1.5)) { f.dmin = 99; takeOff(B, f, c.x, c.z); return; }   // too close, or coming fast
  let dmin = 99;
  if ((f.rest -= dt) < 0) { f.rest = 45 + 90 * R(); takeOff(B, f, f.hx + R() - 0.5, f.hz + R() - 0.5); f.laps = 1; f.tame = 0; return; }   // a turn round the roofs for no reason
  for (let k = 0; k < f.birds.length; k++) {
    const i = f.birds[k];
    if (B.st[i] === 2) { land(B, i, dt); continue; }
    const cd = Math.hypot(B.x[i] - c.x, B.z[i] - c.z); if (cd < dmin) dmin = cd;
    B.fold[i] += (1 - B.fold[i]) * Math.min(1, dt * 8);
    let dx = B.tx[i] - B.x[i], dz = B.tz[i] - B.z[i], d = Math.hypot(dx, dz), sp = f.kind === 0 ? 0.24 : 0.12;
    if (f.kind === 0 && near) {                                                // give way to the visitor's feet
      const ax = B.x[i] - c.x, az = B.z[i] - c.z, ad = cd;
      if (ad < 2.3) { B.tx[i] = B.x[i] + ax / (ad + 0.01) * 1.2; B.tz[i] = B.z[i] + az / (ad + 0.01) * 1.2; dx = B.tx[i] - B.x[i]; dz = B.tz[i] - B.z[i]; d = 1.2; sp = 0.75; }
    }
    if (d > 0.04) {                                                            // walking: nodding with each step
      const s = Math.min(d, sp * dt); B.x[i] += dx / d * s; B.z[i] += dz / d * s;
      const k2 = Math.min(1, dt * 7); B.fx_[i] += (dx / d - B.fx_[i]) * k2; B.fz[i] += (dz / d - B.fz[i]) * k2;
      const l = Math.hypot(B.fx_[i], B.fz[i]) || 1; B.fx_[i] /= l; B.fz[i] /= l;
      B.ph[i] += dt * 22 * sp / 0.24; B.amp[i] += (1 - B.amp[i]) * Math.min(1, dt * 6);
      if (f.kind === 0 && (P.frame + i) % 6 === 0) B.y[i] = world.groundY(B.x[i], B.z[i], B.y[i] + 1);
    } else {
      B.amp[i] *= Math.max(0, 1 - dt * 5);
      if ((B.t[i] -= dt) < 0) {                                                // next: a few steps, a shuffle, or a flutter
        B.t[i] = 0.6 + 3.5 * R();
        if (f.kind === 0) {
          if (R() < 0.06 && spot(P, f, i, B.x[i], B.z[i], 3)) { B.ty[i] = world.groundY(B.tx[i], B.tz[i], f.hy + 1); B.st[i] = 2; B.vy[i] = 2.6; }
          else spot(P, f, i, f.hx, f.hz, f.rad);
        } else if (f.kind === 1) {
          const r = f.ridge, l = Math.hypot(r[2] - r[0], r[3] - r[1]), u = ((B.x[i] - r[0]) * (r[2] - r[0]) + (B.z[i] - r[1]) * (r[3] - r[1])) / (l * l);
          const nu = Math.max(0.03, Math.min(0.97, u + (R() - 0.5) * 0.9 / l)); B.tx[i] = r[0] + (r[2] - r[0]) * nu; B.tz[i] = r[1] + (r[3] - r[1]) * nu; B.t[i] += 4 + 8 * R();
        } else { const a = R() * TAU; B.fx_[i] = Math.sin(a); B.fz[i] = Math.cos(a); B.t[i] += 3 + 6 * R(); }   // on a perch: just look the other way
      }
    }
  }
  f.dmin = dmin;
}
// The flock on the wing. Returns true once it has left for good.
export function inAir(P, f, dt, app) {
  const B = P.B; f.t += dt;
  if (f.phase === 0) { f.y += 5.2 * dt; f.r = toward(f.r, f.rA, 3 * dt); if (f.y >= f.yTop) f.phase = 1; }
  else if (f.phase === 1) {
    f.y = toward(f.y, f.yLoop, 2.4 * dt); f.r = toward(f.r, f.R, 3.4 * dt);
    if (f.turn > f.laps * TAU) f.phase = f.leave ? 4 : 2;
  } else if (f.phase === 2) { f.y = toward(f.y, f.yTop + 0.5, 2.8 * dt); f.r = toward(f.r, f.rA, 3.6 * dt); if (f.r <= f.rA + 0.1 && f.y <= f.yTop + 0.6) f.phase = 3; }
  else if (f.phase === 3) {
    f.y -= 4.6 * dt;
    if (f.y < f.hy + 2.4) {                                                    // each to its own spot
      for (const i of f.birds) { B.st[i] = 2; if (f.kind === 0 && spot(P, f, i, f.hx, f.hz, f.rad)) B.ty[i] = app.world.groundY(B.tx[i], B.tz[i], f.hy + 1); }
      f.state = 0; f.rest = 40 + 80 * R(); return false;
    }
  } else { f.r += 13 * dt; f.y += 1.2 * dt; if (f.t > 22 || f.r > 170) return true; }
  const w = Math.min(2.3, 8.5 / Math.max(f.r, 1.5)) * f.dir; f.th += w * dt; f.turn += Math.abs(w) * dt * Math.min(1, f.r / f.R);
  const spread = Math.min(1, f.r / 5);
  for (const i of f.birds) {
    if (B.st[i] !== 1) continue;
    if (B.t[i] > 0) { B.t[i] -= dt; continue; }                               // not everyone starts at once
    const th = f.th - B.u[i] * 0.9 * f.dir * spread, r = Math.max(0.3, f.r + (B.w[i] - 0.5) * 3.4 * spread);
    B.fly(i, f.hx + Math.cos(th) * r, f.y + (B.u[i] - 0.5) * 2.4 * spread - (f.phase === 0 ? B.w[i] * 1.5 : 0), f.hz + Math.sin(th) * r, Math.min(12.5, 5 + f.t * 4), 30, f.phase === 0 ? 54 : 40, 1, dt);
  }
  return false;
}
