// Gear that hangs between an animal and something else, placed every frame from bone positions: lead ropes that
// sag, and (hitch.js) the yoke of a pair of oxen, the yoke and traces of a four-horse team.
import { Geo } from '../../core/geo.js';
import { M } from '../../core/mats.js';
import { meshFromGeo } from '../../events/base.js';

export class Gear {
  constructor(app) { this.app = app; this.free = []; this.ropes = 0; this.rigs = []; this.ropeGeo = null; }
  // A rope mesh from the pool (at most 24 at a time), or null.
  rope() {
    let m = this.free.pop(); if (m) return m; if (this.ropes >= 24) return null;
    if (!this.ropeGeo) {                                            // a unit rope: from (0,0,0) to (1,0,0), hanging one unit at the middle
      const g = new Geo(); g.set(M.ROPE, 0xa58a5a); const pts = []; for (let i = 0; i <= 10; i++) { const x = i / 10; pts.push([x, -4 * x * (1 - x), 0]); } g.tube(pts, 0.02, 5); this.ropeGeo = g;
    }
    m = meshFromGeo(this.ropeGeo, false); m.matrixAutoUpdate = false; m.frustumCulled = false; this.app.scene.add(m); this.ropes++; return m;
  }
  freeRope(m) { m.visible = false; this.free.push(m); }
  // Hang a rope of the given length between two world points: slack makes it sag.
  hang(m, a, b, len, thick = 0.4) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-3, sag = d < len ? Math.max(0.03, Math.sqrt(0.375 * d * (len - d))) : 0.03;
    const xx = dx / d, xy = dy / d, xz = dz / d; let yx = -xx * xy, yy = 1 - xy * xy, yz = -xz * xy; const yl = Math.sqrt(yx * yx + yy * yy + yz * yz) || 1; yx /= yl; yy /= yl; yz /= yl;
    const e = m.matrix.elements; e[0] = dx; e[1] = dy; e[2] = dz; e[3] = 0; e[4] = yx * sag; e[5] = yy * sag; e[6] = yz * sag; e[7] = 0;
    e[8] = (xy * yz - xz * yy) * thick; e[9] = (xz * yx - xx * yz) * thick; e[10] = (xx * yy - xy * yx) * thick; e[11] = 0; e[12] = a[0]; e[13] = a[1]; e[14] = a[2]; e[15] = 1; m.matrixWorldNeedsUpdate = true;
  }
  update(dt) { for (const r of this.rigs) r.update(dt); }
}
