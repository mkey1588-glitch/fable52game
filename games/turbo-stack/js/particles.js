'use strict';
// Lightweight particle pool. Particles live in world space with a height (z),
// so the renderer can depth-sort them in with the sprite stacks.

class Particles {
  constructor(max = 1600) { this.p = []; this.max = max; }
  // o: x y z vx vy vz g drag life size cols add shrink shape
  add(o) {
    if (this.p.length >= this.max) return null;
    o.max = o.life;
    o.z = o.z || 0; o.vx = o.vx || 0; o.vy = o.vy || 0; o.vz = o.vz || 0;
    o.g = o.g || 0; o.drag = o.drag || 0; o.size = o.size || 2;
    this.p.push(o);
    return o;
  }
  update(dt) {
    const p = this.p;
    for (let i = p.length - 1; i >= 0; i--) {
      const q = p[i];
      q.life -= dt;
      if (q.life <= 0) { p[i] = p[p.length - 1]; p.pop(); continue; }
      if (q.drag) { const f = Math.exp(-q.drag * dt); q.vx *= f; q.vy *= f; q.vz *= f; }
      q.vz -= q.g * dt;
      q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
      if (q.z < 0) { q.z = 0; q.vz = -q.vz * (q.bounce || 0); if (!q.bounce) { q.vx *= 0.5; q.vy *= 0.5; } }
    }
  }
}

const FX_COL = {
  spark: [null, ['#ffffff', '#9ff3ff', '#2ce8f5', '#0099db'], ['#ffffff', '#fee761', '#feae34', '#f77622'], ['#ffffff', '#ffb3ec', '#ff6ad5', '#b55088']],
  fire: ['#ffffff', '#fee761', '#feae34', '#f77622', '#e43b44', '#733e39', '#3e2731'],
  smoke: ['#c0cbdc', '#8b9bb4', '#5a6988', '#3a4466'],
  boost: ['#ffffff', '#9ff3ff', '#2ce8f5', '#0099db', '#124e89'],
  water: ['#ffffff', '#c8ecff', '#4f9be0', '#3f7fd0'],
  confetti: ['#e43b44', '#feae34', '#fee761', '#63c74d', '#2ce8f5', '#0099db', '#ff6ad5', '#ffffff'],
};

function rnd(a, b) { return a + Math.random() * (b - a); }

function fxSparks(ps, x, y, level, vx, vy) {
  const cols = FX_COL.spark[level] || FX_COL.spark[1];
  for (let i = 0; i < 2; i++) {
    ps.add({ x, y, z: 1, vx: vx + rnd(-45, 45), vy: vy + rnd(-45, 45), vz: rnd(30, 95), g: 420, life: rnd(0.16, 0.36), size: level >= 3 ? 2 : 1.5, cols, add: true });
  }
}

function fxDust(ps, x, y, cols, n = 1, spread = 18) {
  for (let i = 0; i < n; i++) {
    ps.add({ x: x + rnd(-3, 3), y: y + rnd(-3, 3), z: 1, vx: rnd(-spread, spread), vy: rnd(-spread, spread), vz: rnd(12, 40), g: 60, drag: 2, life: rnd(0.3, 0.6), size: rnd(2, 3.5), cols, shrink: true });
  }
}

function fxFlame(ps, x, y, z, vx, vy, cols) {
  ps.add({ x: x + rnd(-1.5, 1.5), y: y + rnd(-1.5, 1.5), z: z + rnd(0, 2), vx: vx + rnd(-14, 14), vy: vy + rnd(-14, 14), vz: rnd(4, 26), drag: 2.5, life: rnd(0.18, 0.4), size: rnd(2, 3.5), cols: cols || FX_COL.fire, add: true, shrink: true });
}

function fxSmoke(ps, x, y, z, n = 1) {
  for (let i = 0; i < n; i++) {
    ps.add({ x: x + rnd(-2, 2), y: y + rnd(-2, 2), z, vx: rnd(-10, 10), vy: rnd(-10, 10), vz: rnd(14, 34), drag: 1.2, life: rnd(0.5, 1.0), size: rnd(2.5, 4.5), cols: FX_COL.smoke, shrink: true });
  }
}

function fxExplosion(ps, x, y, z, scale = 1) {
  const n = Math.round(46 * scale);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, sp = rnd(30, 190) * scale, up = rnd(20, 230) * scale;
    ps.add({ x, y, z: z + 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: up, g: 330, drag: 1.6, life: rnd(0.35, 0.95), size: rnd(2.5, 5.5) * Math.min(1.5, scale), cols: FX_COL.fire, add: true, shrink: true });
  }
  for (let i = 0; i < n / 2; i++) {
    const a = Math.random() * TAU, sp = rnd(10, 70) * scale;
    ps.add({ x, y, z: z + 4, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: rnd(30, 90), drag: 1.4, life: rnd(0.7, 1.5), size: rnd(3, 6), cols: FX_COL.smoke, shrink: true });
  }
  ps.add({ x, y, z: 0, life: 0.45, size: 6, grow: 150 * scale, cols: ['#ffffff', '#fee761', '#f77622'], shape: 1, add: true });
}

function fxShards(ps, x, y, z, cols, n = 14, speed = 110) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, sp = rnd(speed * 0.3, speed);
    ps.add({ x, y, z: z + rnd(0, 6), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: rnd(50, 170), g: 480, life: rnd(0.4, 0.8), size: rnd(1.5, 3.2), cols, add: true, bounce: 0.4 });
  }
}

function fxSplash(ps, x, y) {
  for (let i = 0; i < 28; i++) {
    const a = Math.random() * TAU, sp = rnd(10, 80);
    ps.add({ x, y, z: 1, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: rnd(60, 210), g: 520, life: rnd(0.4, 0.9), size: rnd(2, 3.5), cols: FX_COL.water });
  }
  ps.add({ x, y, z: 0, life: 0.6, size: 4, grow: 70, cols: ['#ffffff', '#c8ecff'], shape: 1 });
}

function fxSparkle(ps, x, y, z, cols, n = 1, spread = 10) {
  for (let i = 0; i < n; i++) {
    ps.add({ x: x + rnd(-spread, spread), y: y + rnd(-spread, spread), z: z + rnd(0, 12), vz: rnd(8, 40), life: rnd(0.25, 0.6), size: rnd(1.2, 2.4), cols, add: true, shrink: true });
  }
}

function fxConfetti(ps, x, y) {
  for (let i = 0; i < 4; i++) {
    const c = FX_COL.confetti[(Math.random() * FX_COL.confetti.length) | 0];
    ps.add({ x: x + rnd(-150, 150), y: y + rnd(-150, 150), z: rnd(60, 130), vx: rnd(-20, 20), vy: rnd(-20, 20), vz: rnd(-30, 10), g: 40, drag: 0.6, life: rnd(1.2, 2.4), size: 2, cols: [c] });
  }
}

function fxRing(ps, x, y, cols, grow, life = 0.4) {
  ps.add({ x, y, z: 0, life, size: 3, grow, cols, shape: 1, add: true });
}

function fxLightning(ps, x, y) {
  let ox = 0, oy = 0;
  for (let z = 0; z < 150; z += 5) {
    if (z % 20 === 0) { ox += rnd(-6, 6); oy += rnd(-4, 4); }
    ps.add({ x: x + ox, y: y + oy, z, life: rnd(0.12, 0.3), size: z % 15 === 0 ? 3 : 2, cols: ['#ffffff', '#fee761', '#feae34'], add: true });
  }
  fxShards(ps, x, y, 2, ['#ffffff', '#fee761'], 10, 90);
}
