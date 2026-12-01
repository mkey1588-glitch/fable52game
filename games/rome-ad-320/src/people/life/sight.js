// What the visitor can see: a coarse map of roof heights around the focus, and a line-of-sight test against it.
// Street life uses it to bring people in and take them away behind buildings, and to skip the work of posing
// those nobody can see. The test errs towards "visible": a cell blocks only if buildings cover all of it. Pure.
const N = 192, CS = 2, SN = N * CS + 1;               // 384 m square of 2 m cells, sampled every metre

export class Sight {
  constructor(plan) {
    this.plan = plan; this.h = new Float32Array(N * N); this.smp = new Float32Array(SN * SN); this.ox = 1e9; this.oz = 1e9; this.cx = 1e9; this.cz = 1e9;
    this.eye = [0, 0, 0]; this.on = false; this.xs = [];
  }
  // Rebuild the map when the focus has moved away from its centre. Returns true if it did.
  centre(fx, fz) {
    if (Math.abs(fx - this.cx) < 44 && Math.abs(fz - this.cz) < 44) return false;
    const ox = this.ox = Math.round(fx) - N, oz = this.oz = Math.round(fz) - N, smp = this.smp, xs = this.xs; this.cx = fx; this.cz = fz; smp.fill(0);
    this.plan.lotsNear(fx, fz, N + 40, (l) => {
      if (l.kind === 'garden' || l.kind === 'court') return;
      const p = l.poly, n = p.length; let z0 = Infinity, z1 = -Infinity; for (let i = 0; i < n; i++) { if (p[i][1] < z0) z0 = p[i][1]; if (p[i][1] > z1) z1 = p[i][1]; }
      for (let j = Math.max(0, Math.ceil(z0 - oz)); j <= Math.min(SN - 1, Math.floor(z1 - oz)); j++) {       // scan lines one metre apart
        const z = oz + j + 1e-4; xs.length = 0;
        for (let i = 0, k = n - 1; i < n; k = i++) { const a = p[i], b = p[k]; if ((a[1] > z) !== (b[1] > z)) xs.push(a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1])); }
        xs.sort((a, b) => a - b);
        for (let q = 0; q + 1 < xs.length; q += 2) for (let i = Math.max(0, Math.ceil(xs[q] - ox)), i1 = Math.min(SN - 1, Math.floor(xs[q + 1] - ox)); i <= i1; i++) smp[j * SN + i] = l.top;
      }
    });
    const h = this.h;                                   // a cell is as high as the lowest of its nine samples
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      let m = Infinity; const o = j * CS * SN + i * CS;
      for (let b = 0; b < 3 && m > 0; b++) for (let a = 0; a < 3; a++) { const v = smp[o + b * SN + a]; if (v < m) m = v; }
      h[j * N + i] = m;
    }
    return true;
  }
  roof(x, z) { const i = Math.floor((x - this.ox) / CS), j = Math.floor((z - this.oz) / CS); return i < 0 || j < 0 || i >= N || j >= N ? 0 : this.h[j * N + i]; }
  // The visitor's eye. Inside a building the map says nothing useful, so everything counts as visible.
  setEye(x, y, z) { this.eye[0] = x; this.eye[1] = y; this.eye[2] = z; this.on = this.cx < 1e8 && !(this.roof(x, z) > y - 0.5); }
  // Can the eye see the point? (Samples the map along the ray, leaving out the last `near` metres at the point's end.)
  clear(x, y, z, near = 2.5) {
    if (!this.on) return true;
    const E = this.eye, dx = x - E[0], dy = y - E[1], dz = z - E[2], d = Math.hypot(dx, dz); if (d < near + 2) return true;
    const n = Math.ceil(d / 1.7), h = this.h, ox = this.ox, oz = this.oz, k1 = (d - near) / d;
    for (let s = 1; s < n; s++) {
      const k = s / n; if (k > k1) break;
      const i = Math.floor((E[0] + dx * k - ox) / CS), j = Math.floor((E[2] + dz * k - oz) / CS); if (i < 0 || j < 0 || i >= N || j >= N) continue;
      if (h[j * N + i] > E[1] + dy * k + 0.4) return false;
    }
    return true;
  }
}
