// Loads that take more than one pair of hands, and the beasts of the street: a driver leading a laden mule,
// two porters with a jar slung from a pole between them keeping step. (What single people carry: life/things.js.)
import { Geo } from '../core/geo.js';
import { M, C } from '../core/mats.js';
import { amphora } from '../monuments/kit3.js';
import { meshFromGeo, stretch } from '../events/base.js';
import { onEdge, edgeXZ } from './life/nav.js';

const _p = [0, 0], _q = [0, 0];

export class Errands {
  constructor(app, street) {
    this.app = app; this.st = street; this.pairs = [];
    const pg = new Geo(); pg.set(M.WOOD, C.wood); pg.cyl(0, 0, 0, 0.022, 1, 5, true, true); this.poleGeo = pg;
    const lg = new Geo(); amphora(lg, 0, -0.95, 0, 1.15, { type: 'oil' }); lg.set(M.ROPE, 0x9a8460); for (const s of [-1, 1]) lg.tube([[0, 0, 0], [s * 0.3, -0.35, 0], [s * 0.2, -0.9, 0]], 0.012, 4); this.loadGeo = lg;
  }
  // Give a driver a laden mule on a short rope. Returns the beast or null.
  mule(w) {
    const st = this.st, beasts = this.app.beasts; if (!beasts || st.mules.length >= 6) return null;
    const b = beasts.spawn(w.g.x - Math.sin(w.g.yaw) * 2, w.g.z - Math.cos(w.g.yaw) * 2, w.g.yaw, 'mule', { load: st.rng.int(0, 2) }); if (!b) return null;
    b.lead = w; b.rad = 0.6; b.wide = 1.6; w.beast = b; w.vb = Math.min(w.vb, 1.05); w.road = true; w.q = 0.3; st.mules.push(b);
    const prev = w.onRemove; w.onRemove = (ww) => { beasts.remove(b); st.mules = st.mules.filter((m) => m !== b); if (prev) prev(ww); };
    return b;
  }
  // Sling a jar from a pole between two porters (b follows a in file).
  pole(a, b) {
    const pole = meshFromGeo(this.poleGeo), load = meshFromGeo(this.loadGeo); this.app.scene.add(pole, load);
    const pair = { a, b, pole, load, sway: 0, swayV: 0 }; this.pairs.push(pair); b.lead = a; a.mate = b; b.file = true; b.gap = 1.75; b.side = 0; a.vb = b.vb = 0.95; a.road = true; a.rad = 0.4; b.rad = 0.4;
    const end = () => { if (pair.dead) return; pair.dead = true; this.app.scene.remove(pole, load); pole.geometry.dispose(); load.geometry.dispose(); this.pairs = this.pairs.filter((p) => p !== pair); if (!a.dead) this.st.remove(a); if (!b.dead) this.st.remove(b); };
    a.onRemove = b.onRemove = end; return pair;
  }
  update(dt) {
    const st = this.st;
    for (const b of st.mules) {                                          // the mule follows its driver on a short rope
      const L = b.lead.g, e = b.lead.e; let tx = L.x - Math.sin(L.yaw) * 1.9, tz = L.z - Math.cos(L.yaw) * 1.9;
      onEdge(st.nav, e, tx, tz, _p); const m = Math.max(0, e.w - 0.75); if (_p[0] > 0 && _p[0] < e.len && Math.abs(_p[1]) > m) { edgeXZ(st.nav, e, _p[0], _p[1] > 0 ? m : -m, _q); tx = _q[0]; tz = _q[1]; }      // its panniers clear of the walls
      const dx = tx - b.g.x, dz = tz - b.g.z, d = Math.hypot(dx, dz);
      if (d > 8) { b.g.x = tx; b.g.z = tz; }                             // its driver went on out of sight
      b.g.step(dt, d > 0.25 ? Math.min(1.6, L.v + (d - 0.3) * 1.2) : 0, d > 0.2 ? Math.atan2(dx, dz) : L.yaw);
    }
    for (const p of this.pairs) {                                        // pole between the two right shoulders; the load hangs plumb and swings a little
      const A = p.a.g, B = p.b.g, ha = A.pose.headPos, hb = B.pose.headPos, on = p.a.vis && p.b.vis && ha && hb; p.pole.visible = p.load.visible = !!on; if (!on) continue;
      const sa = [ha[0] - Math.cos(A.yaw) * 0.19, ha[1] - 0.2, ha[2] + Math.sin(A.yaw) * 0.19], sb = [hb[0] - Math.cos(B.yaw) * 0.19, hb[1] - 0.2, hb[2] + Math.sin(B.yaw) * 0.19];
      const dx = sa[0] - sb[0], dy = sa[1] - sb[1], dz = sa[2] - sb[2], l = Math.hypot(dx, dy, dz) || 1, ex = 0.25 / l;
      stretch(p.pole, [sb[0] - dx * ex, sb[1] - dy * ex, sb[2] - dz * ex], [sa[0] + dx * ex, sa[1] + dy * ex, sa[2] + dz * ex]);
      p.swayV += (-p.sway * 9 - p.swayV * 1.2 + (A.v - B.v) * 2) * dt; p.sway += p.swayV * dt;
      p.load.position.set((sa[0] + sb[0]) / 2, (sa[1] + sb[1]) / 2 - 0.02, (sa[2] + sb[2]) / 2); p.load.rotation.set(0, A.yaw + Math.PI / 2, Math.max(-0.3, Math.min(0.3, p.sway)), 'YXZ');
      p.a.v0 = l > 2.15 ? 0.6 : 0.95;                                    // the leader eases off if the pole pulls
    }
  }
}
