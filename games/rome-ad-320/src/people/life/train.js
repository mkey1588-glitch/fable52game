// What everyone makes way for: by day a litter on the shoulders of four bearers with a runner ahead; from the
// tenth hour and through the night (wheels are banned from the streets by day) an ox-cart with its driver.
import { Geo } from '../../core/geo.js';
import { M, C } from '../../core/mats.js';
import { amphora, sack } from '../../monuments/kit3.js';
import { meshFromGeo } from '../../events/base.js';
import { setPlan } from './mind.js';
import { born, leave, midway } from './plan_help.js';
import { streetPoint } from './zone.js';

const _v = [0, 0];
// a point near the visitor on a street wide enough for a litter or a cart
function widePoint(st) { for (let i = 0; i < 8; i++) { const e = streetPoint(st, _v, true); if (e >= 0 && st.nav.edges[e].cls <= 1) return true; } return false; }
function litterGeo() {                                     // couch between two poles, canopy and curtains; origin on the pole line, +z forward
  const g = new Geo(512); g.set(M.WOOD, 0x5a4028); for (const s of [-1, 1]) g.push().translate(s * 0.46, 0, -1.75).rotX(Math.PI / 2).cyl(0, 0, 0, 0.03, 3.5, 6, true, true).pop();
  g.set(M.PAINTWOOD, 0x7a2f2a); g.box(-0.4, -0.3, -0.95, 0.4, -0.22, 0.95, ''); for (const [x, z] of [[-0.4, -0.95], [0.4, -0.95], [-0.4, 0.95], [0.4, 0.95]]) g.box(x - 0.025, -0.3, z - 0.025, x + 0.025, 0.85, z + 0.025, '');
  g.set(M.STRIPED, 0xb89a5a); g.box(-0.38, -0.22, -0.9, 0.38, -0.12, 0.9, 'y-'); g.set(M.CLOTH, 0xcfc6b0); g.sphere(0, -0.06, 0.62, 0.2, 7, 4, 0.5);
  g.set(M.CLOTH, 0x8a3b2c).flex(0.25); g.box(-0.44, 0.85, -1.0, 0.44, 0.9, 1.0, ''); for (const s of [-1, 1]) g.quad([s * 0.43, -0.1, -0.95], [s * 0.43, -0.1, 0.95], [s * 0.43, 0.86, 0.95], [s * 0.43, 0.86, -0.95]); g.flex(0);
  return g;
}
function cartGeo(load) {                                   // two-wheeled plaustrum: bed, sides, pole, solid wheels; origin on the ground under the axle, +z forward
  const g = new Geo(512); g.set(M.WOOD, 0x6b5238); g.box(-0.8, 0.72, -1.4, 0.8, 0.82, 1.2, ''); for (const s of [-0.8, 0.75]) g.box(s, 0.82, -1.4, s + 0.05, 1.2, 1.2, ''); g.tube([[0, 0.78, 1.2], [0, 0.95, 3.5]], 0.05, 5); g.box(-0.75, 0.98, 3.4, 0.75, 1.06, 3.52, '');
  g.set(M.WOOD, 0x4f3a26); for (const s of [-0.93, 0.93]) g.push().translate(s, 0.58, -0.15).rotZ(Math.PI / 2).cyl(0, -0.04, 0, 0.58, 0.08, 14, true, true).pop();
  if (load === 0) for (let i = 0; i < 6; i++) amphora(g, -0.5 + (i % 3) * 0.5, 0.82, -0.9 + Math.floor(i / 3) * 0.9, 0.95, { type: 'wine', tilt: 0.1 });
  else if (load === 1) for (let i = 0; i < 5; i++) sack(g, -0.45 + (i % 2) * 0.9, 0.82 + (i > 3 ? 0.5 : 0), -0.9 + Math.floor(i / 2) * 0.8, 1.1, i);
  else { g.set(M.TRAVERTINE, C.travertine); g.box(-0.6, 0.82, -1.1, 0.6, 1.35, 0.1, ''); g.box(-0.5, 0.82, 0.2, 0.3, 1.2, 1.0, ''); }
  return g;
}

export class Trains {
  constructor(st) { this.st = st; this.list = []; }
  // A litter: the leader is the front bearer on the left; three bearers and a runner keep their places round him.
  litter(x, z, burst) {
    const st = this.st; if (this.list.length || !widePoint(st)) return null;
    const c = [1, 'slave', 0, 'litter-bearer (lecticarius)'], w = born(st, c, x, z); if (!w) return null;
    const d = 'carrying a litter with drawn curtains, a lady of rank inside', crew = [w], slots = [[-0.92, 0], [0, 2.5], [-0.92, 2.5], [-0.46, -2.4]];
    for (const [side, back] of slots) { const m = born(st, back < 0 ? [1, 'slave', 0, 'runner before the litter (anteambulo)'] : c, x, z); if (!m) break; m.lead = w; m.side = side; m.back = back; m.rigid = true; m.who.doing = back < 0 ? 'clearing the way for his mistress\'s litter' : d; st.setAct(m, back < 0 ? 'point' : 'shoulder'); crew.push(m); }
    if (crew.length < 5) { for (const m of crew) st.remove(m); return null; }
    const mesh = meshFromGeo(litterGeo()); st.app.scene.add(mesh); const rig = { g: { x, z, yaw: 0, v: 0 }, rad: 1.2, wide: 2.4, prio: true };
    for (const m of crew) { m.rig = rig; m.vb = 1.05; } w.road = true; w.q = 0.15; w.lastX = _v[0]; w.lastZ = _v[1];
    const T = { kind: 'litter', w, crew, mesh, rig }; this.list.push(T); w.onRemove = () => this.end(T);
    setPlan(st, w, [{ k: 'go', x: _v[0], z: _v[1], pose: 'shoulder', doing: d }, { ...leave(st, w, x, z, d), pose: 'shoulder' }]); if (burst) midway(st, w, 0); return w;
  }
  // An ox-cart and its driver, who walks at the heads of his team with a lantern.
  cart(x, z, burst) {
    const st = this.st, beasts = st.app.beasts; if (this.list.length || !beasts || !widePoint(st)) return null;
    const w = born(st, [1, 'worker', 1, 'carter (plaustrarius)'], x, z); if (!w) return null; const load = st.rng.int(0, 2), oxen = [];
    for (const s of [-1, 1]) { const b = beasts.spawn(x + s * 0.6, z, 0, 'ox', {}); if (b) { b.rad = 0.7; b.wide = 1.6; b.prio = true; oxen.push(b); } }
    if (oxen.length < 2) { for (const b of oxen) beasts.remove(b); st.remove(w); return null; }
    const d = ['bringing wine up from the quays by night, when wheels are allowed in the streets', 'carting sacks of grain through the night', 'carting travertine blocks to a building site by night'][load];
    const mesh = meshFromGeo(cartGeo(load)); st.app.scene.add(mesh); const rig = { g: { x, z, yaw: w.g.yaw, v: 0 }, rad: 1.3, wide: 2.4, prio: true };
    w.rig = rig; w.vb = 0.8; w.road = true; w.q = 0.1; st.hold(w, 'lantern', 'hand'); w.lastX = _v[0]; w.lastZ = _v[1];
    const T = { kind: 'cart', w, oxen, mesh, rig, yaw: w.g.yaw }; this.list.push(T); w.onRemove = () => this.end(T);
    setPlan(st, w, [{ k: 'go', x: _v[0], z: _v[1], doing: d }, leave(st, w, x, z, d)]); if (burst) midway(st, w, 0); return w;
  }
  end(T) {
    if (T.dead) return; T.dead = true; const st = this.st; st.app.scene.remove(T.mesh); T.mesh.geometry.dispose(); this.list = this.list.filter((t) => t !== T);
    if (T.crew) for (const m of T.crew) if (!m.dead) st.remove(m); if (T.oxen) for (const b of T.oxen) st.app.beasts.remove(b);
  }
  update(dt) {
    const st = this.st;
    for (const T of this.list) {
      const g = T.w.g, fx = Math.sin(g.yaw), fz = Math.cos(g.yaw), R = T.rig.g; st.bigs.push(T.rig); R.v = g.v;
      if (T.kind === 'litter') {
        const a = T.crew[0].g, b = T.crew[3].g, mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, hp = a.pose.headPos; R.x = mx; R.z = mz; R.yaw = g.yaw;
        T.mesh.visible = T.w.vis && !!hp; if (T.mesh.visible) { T.mesh.position.set(mx, (hp[1] + (b.pose.headPos ? b.pose.headPos[1] : hp[1])) / 2 - 0.17, mz); T.mesh.rotation.set(0, Math.atan2(a.x + T.crew[1].g.x - b.x - T.crew[2].g.x, a.z + T.crew[1].g.z - b.z - T.crew[2].g.z), 0); }
      } else {
        const ox = (T.oxen[0].g.x + T.oxen[1].g.x) / 2, oz = (T.oxen[0].g.z + T.oxen[1].g.z) / 2;
        T.oxen.forEach((b, i) => { const s = i ? -1 : 1, tx = g.x - fx * 2.3 + fz * (0.62 * s - 0.9), tz = g.z - fz * 2.3 - fx * (0.62 * s - 0.9), dx = tx - b.g.x, dz = tz - b.g.z, d = Math.hypot(dx, dz);
          if (d > 9) { b.g.x = tx; b.g.z = tz; } b.g.step(dt, d > 0.2 ? Math.min(1.3, g.v + (d - 0.3)) : 0, d > 0.25 ? Math.atan2(dx, dz) : g.yaw); b.g.strain = g.v > 0.2 ? 0.7 : 0; st.bigs.push(b); });
        let dy = Math.atan2(ox - R.x, oz - R.z) - T.yaw; dy -= Math.round(dy / 6.2832) * 6.2832; T.yaw += dy * Math.min(1, dt * 3);
        const tx = ox - Math.sin(T.yaw) * 3.3, tz = oz - Math.cos(T.yaw) * 3.3, k = Math.hypot(tx - R.x, tz - R.z) > 9 ? 1 : Math.min(1, dt * 6); R.x += (tx - R.x) * k; R.z += (tz - R.z) * k; R.yaw = T.yaw;
        T.mesh.position.set(R.x, st.world.groundY(R.x, R.z, g.y + 2), R.z); T.mesh.rotation.set(0, T.yaw, 0);
      }
    }
  }
}
