// Animals put to a vehicle: the yoke of a pair of oxen (a beam across the necks in front of the withers, a bow under
// each neck), and the four-horse team of the circus (the yoke on the two pole horses, the two outside horses drawing
// by traces). Plain meshes placed every frame from the animals' attach points (b.attach).
import { Geo } from '../../core/geo.js';
import { M } from '../../core/mats.js';
import { meshFromGeo } from '../../events/base.js';

function place(m, c, X, Y, sx = 1) {                                // set a mesh's frame: origin c, x axis X (unit), up hint Y; x scaled by sx
  const k = X[0] * Y[0] + X[1] * Y[1] + X[2] * Y[2]; let yx = Y[0] - X[0] * k, yy = Y[1] - X[1] * k, yz = Y[2] - X[2] * k; const yl = Math.sqrt(yx * yx + yy * yy + yz * yz) || 1; yx /= yl; yy /= yl; yz /= yl;
  const e = m.matrix.elements; e[0] = X[0] * sx; e[1] = X[1] * sx; e[2] = X[2] * sx; e[3] = 0; e[4] = yx; e[5] = yy; e[6] = yz; e[7] = 0; e[8] = X[1] * yz - X[2] * yy; e[9] = X[2] * yx - X[0] * yz; e[10] = X[0] * yy - X[1] * yx; e[11] = 0;
  e[12] = c[0]; e[13] = c[1]; e[14] = c[2]; e[15] = 1; m.matrixWorldNeedsUpdate = true;
}
export class Rig {
  // kind: 'yoke' (two oxen) | 'quadriga' (four horses abreast: indices 1 and 2 under the yoke)
  constructor(gear, animals, kind) {
    this.gear = gear; this.animals = animals; this.kind = kind; this.meshes = []; this.ropes = []; this.mid = [0, 0, 0]; this.fwd = [0, 0, 1]; this.dead = false;
    const add = (g) => { const m = meshFromGeo(g); m.matrixAutoUpdate = false; m.frustumCulled = false; gear.app.scene.add(m); this.meshes.push(m); return m; };
    const beam = new Geo(); beam.set(M.WOOD, 0x6b5238);
    if (kind === 'yoke') { beam.box(-0.5, -0.02, -0.06, 0.5, 0.085, 0.06, ''); this.beam = add(beam);
      this.bows = animals.map(() => { const g = new Geo(); g.set(M.WOOD, 0x5a4530); const p = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; p.push([-Math.cos(a) * 0.15, -Math.sin(a) * 0.5 - (i === 0 || i === 10 ? -0.06 : 0), 0]); } g.tube(p, 0.016, 5); g.box(-0.2, 0.085, -0.05, 0.2, 0.11, 0.05, ''); return add(g); }); }
    else { beam.box(-0.5, 0.0, -0.035, 0.5, 0.06, 0.035, ''); beam.set(M.BRONZE, 0xb08040); beam.box(-0.035, 0.0, -0.05, 0.035, 0.075, 0.05, ''); this.beam = add(beam); this.bows = [];
      this.ropes = [gear.rope(), gear.rope()].filter(Boolean); }
  }
  update() {
    const A = this.animals, vis = A.every((b) => b.seen && !b.hidden && !b.dead); for (const m of this.meshes) m.visible = vis; for (const r of this.ropes) r.visible = vis; if (!vis) return;
    const pole = this.kind === 'yoke' ? [A[0], A[1]] : [A[1], A[2]], a = pole[0].attach.yoke, b = pole[1].attach.yoke;
    let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1; dx /= d; dy /= d; dz /= d;
    const mid = this.mid; mid[0] = (a[0] + b[0]) / 2; mid[1] = (a[1] + b[1]) / 2 - 0.02; mid[2] = (a[2] + b[2]) / 2; const X = [dx, dy, dz], UP = [0, 1, 0];
    place(this.beam, mid, X, UP, d + (this.kind === 'yoke' ? 0.5 : 0.36));
    this.bows.forEach((m, i) => place(m, A[i].attach.yoke, X, UP));
    // which way the team faces: from croups to withers
    const c0 = pole[0].attach.croup, c1 = pole[1].attach.croup; let fx = a[0] + b[0] - c0[0] - c1[0], fz = a[2] + b[2] - c0[2] - c1[2]; const fl = Math.sqrt(fx * fx + fz * fz) || 1; fx /= fl; fz /= fl; this.fwd[0] = fx; this.fwd[2] = fz;
    if (this.kind === 'quadriga' && this.ropes.length === 2) {       // traces: from each outside horse's girth back to the car
      const s = A[0].g.s, back = 3.3 * s, y = A[1].g.y + 0.62;
      for (let i = 0; i < 2; i++) { const h = A[i ? 3 : 0], p = i ? h.attach.girthL : h.attach.girthR, sg = i ? 1 : -1; this.gear.hang(this.ropes[i], p, [mid[0] - fx * back + dx * sg * 0.5, y, mid[2] - fz * back + dz * sg * 0.5], 0, 0.5); }
    }
  }
  remove() { if (this.dead) return; this.dead = true; for (const m of this.meshes) { this.gear.app.scene.remove(m); m.geometry.dispose(); } for (const r of this.ropes) this.gear.freeRope(r); const i = this.gear.rigs.indexOf(this); if (i >= 0) this.gear.rigs.splice(i, 1); }
}
