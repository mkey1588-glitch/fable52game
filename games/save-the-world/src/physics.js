// Box-only collision world: static boxes in a grid, a few moving boxes (vehicles),
// and a walker that can step up stairs.
export const GRAVITY = 16;
export const STEP = 0.42;

export class Physics {
  constructor() {
    this.statics = [];
    this.dyn = [];
    this.grid = new Map();
    this.cell = 8;
    this.stamp = 0;
    this._q = [];
    this.hit = null;
  }

  add(minx, miny, minz, maxx, maxy, maxz, tag) {
    const c = { minx, miny, minz, maxx, maxy, maxz, tag: tag || null, stamp: 0, vx: 0 };
    this.statics.push(c);
    const s = this.cell;
    for (let ix = Math.floor(minx / s); ix <= Math.floor(maxx / s); ix++) {
      for (let iz = Math.floor(minz / s); iz <= Math.floor(maxz / s); iz++) {
        const k = ix * 4096 + iz;
        let a = this.grid.get(k);
        if (!a) this.grid.set(k, a = []);
        a.push(c);
      }
    }
    return c;
  }

  addDyn(c) { this.dyn.push(c); return c; }

  query(minx, minz, maxx, maxz) {
    const out = this._q; out.length = 0;
    const s = this.cell, st = ++this.stamp;
    for (let ix = Math.floor(minx / s); ix <= Math.floor(maxx / s); ix++) {
      for (let iz = Math.floor(minz / s); iz <= Math.floor(maxz / s); iz++) {
        const a = this.grid.get(ix * 4096 + iz);
        if (!a) continue;
        for (let i = 0; i < a.length; i++) { const c = a[i]; if (c.stamp !== st) { c.stamp = st; out.push(c); } }
      }
    }
    for (let i = 0; i < this.dyn.length; i++) out.push(this.dyn[i]);
    return out;
  }

  // Nearest hit distance along a ray, or Infinity. this.hit holds the box.
  raycast(ox, oy, oz, dx, dy, dz, maxT = 1e9) {
    let best = maxT; this.hit = null;
    const ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9);
    const test = c => {
      let t1 = (c.minx - ox) * ix, t2 = (c.maxx - ox) * ix;
      let tmin = Math.min(t1, t2), tmax = Math.max(t1, t2);
      t1 = (c.miny - oy) * iy; t2 = (c.maxy - oy) * iy;
      tmin = Math.max(tmin, Math.min(t1, t2)); tmax = Math.min(tmax, Math.max(t1, t2));
      t1 = (c.minz - oz) * iz; t2 = (c.maxz - oz) * iz;
      tmin = Math.max(tmin, Math.min(t1, t2)); tmax = Math.min(tmax, Math.max(t1, t2));
      if (tmax >= Math.max(tmin, 0) && tmin < best && tmin > 0) { best = tmin; this.hit = c; }
    };
    for (let i = 0; i < this.statics.length; i++) test(this.statics[i]);
    for (let i = 0; i < this.dyn.length; i++) test(this.dyn[i]);
    // ground plane
    if (dy < 0) { const t = -oy / dy; if (t > 0 && t < best) { best = t; this.hit = null; } }
    return best;
  }

  _place(b, nx, y, nz) {
    const r = b.r, h = b.h;
    const q = this.query(nx - r, nz - r, nx + r, nz + r);
    let stepY = y;
    for (let i = 0; i < q.length; i++) {
      const c = q[i];
      if (c.minx >= nx + r || c.maxx <= nx - r || c.minz >= nz + r || c.maxz <= nz - r) continue;
      if (c.miny >= y + h || c.maxy <= y + 0.01) continue;
      if (c.maxy - y <= STEP && b.onGround) { if (c.maxy > stepY) stepY = c.maxy; } else return -1;
    }
    if (stepY > y) {
      for (let i = 0; i < q.length; i++) {
        const c = q[i];
        if (c.minx >= nx + r || c.maxx <= nx - r || c.minz >= nz + r || c.maxz <= nz - r) continue;
        if (c.miny < stepY + h && c.maxy > stepY + 0.01) return -1;
      }
    }
    return stepY;
  }

  // b: {x,y,z (feet), vx,vy,vz, r, h, onGround, ground}
  move(b, dt) {
    b.hitWall = false;
    if (b.ground && b.ground.vx) b.x += b.ground.vx * dt; // ride on a moving roof
    if (b.vx) {
      const y = this._place(b, b.x + b.vx * dt, b.y, b.z);
      if (y < 0) { b.vx = 0; b.hitWall = true; } else { b.x += b.vx * dt; b.y = y; }
    }
    if (b.vz) {
      const y = this._place(b, b.x, b.y, b.z + b.vz * dt);
      if (y < 0) { b.vz = 0; b.hitWall = true; } else { b.z += b.vz * dt; b.y = y; }
    }
    b.vy -= GRAVITY * dt;
    let ny = b.y + b.vy * dt;
    const r = b.r, h = b.h;
    const q = this.query(b.x - r, b.z - r, b.x + r, b.z + r);
    let groundY = 0, groundC = null;
    for (let i = 0; i < q.length; i++) {
      const c = q[i];
      if (c.minx >= b.x + r || c.maxx <= b.x - r || c.minz >= b.z + r || c.maxz <= b.z - r) continue;
      if (c.maxy <= b.y + 0.05) { if (c.maxy > groundY) { groundY = c.maxy; groundC = c; } }
      else if (b.vy > 0 && c.miny >= b.y + h - 0.05 && ny + h > c.miny) { ny = c.miny - h; b.vy = 0; }
    }
    if (ny <= groundY) {
      ny = groundY; b.vy = 0; b.onGround = true; b.ground = groundC;
    } else if (b.onGround && b.vy <= 0 && b.y - groundY <= STEP + 0.02) {
      ny = groundY; b.vy = 0; b.ground = groundC; // walk down a step
    } else {
      b.onGround = false; b.ground = null;
    }
    b.y = ny;
  }
}
