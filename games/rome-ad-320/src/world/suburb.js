// The land outside the walls: roads lined with tombs, villas and farms, inns, shrines, kilns, the Vatican plain,
// tree lines - whatever is built beyond the housing and the monuments. (Owner: landscape.)
// Constructed once at boot after the plan exists; update() runs every frame.
// The ground itself (fields, roads, banks) is drawn by the terrain shader: see terrain_glsl.js, groundcover.js.
// Geometry is built in the workers by the generic 'call' job (suburb_build.js):
//   far level   everything, always drawn, one mesh of about 150k vertices grouped by 200 m cell
//   near level  the cells within NEAR_R of where the visitor is or looks, in full; the far mesh skips them
// Layout: suburb_plan.js (deterministic, shared by every level). Fixed points and roads: suburb_data.js.
//
// Source note. Fixed by evidence: the consular roads and their gates; the habit of burying along them, and the
// kinds of tomb (house tombs of Isola Sacra and the Vatican street, tumuli such as Lucilius Paetus on the
// Salaria, tower, altar and temple tombs of the Appia and Latina, columbaria, exedrae); the baker Eurysaces
// before the Porta Praenestina; the pyramid and the round tomb beside the road to the Vatican; the temple of
// Mars outside the Porta Appia; the circus of Gaius and Nero with its obelisk and the tombs along its north side.
// Chosen here: where each ordinary tomb, villa, farm, inn, shrine and kiln stands, and every field boundary;
// the line of the roads once they leave the gates (fitted to this terrain model); the state of the circus
// (out of use, half robbed) and its length; that in May 320 the works of St Peter's had begun and had got as far
// as foundations and fill (the start is dated anywhere from 319 to the mid 320s); and the place of the whole
// Vatican group, set in this model's valley floor about 400 m south of its surveyed latitude.
import * as THREE from 'three';
import { makeSurfaceMaterial, surfaceMesh } from '../render/materials.js';
import { TERRAIN_U } from './terrain_glsl.js';
import { paintPlots } from './groundcover.js';
import { SUB_CELL } from './suburb_plan.js';

const NEAR_R = 280, NEAR_ALT = 500;
const cellXZ = (key) => [((key >> 7) - 64 + 0.5) * SUB_CELL, ((key & 127) - 64 + 0.5) * SUB_CELL];

export class Suburb {
  constructor(app) {
    this.app = app; this.material = makeSurfaceMaterial({ key: 'city' });
    this.far = null; this.ranges = []; this.info = null; this.cells = new Map(); this.focus = new THREE.Vector3(); this.fwd = new THREE.Vector3();
    this.pool = app.city && app.city.pool; this.pending = !!this.pool; if (!this.pool) return;
    this.pool.run({ type: 'call', module: '../world/suburb_build.js', fn: 'build', args: {} }, 600).then((res) => {
      if (!res) return;
      const m = surfaceMesh(res.pack, this.material, true); m.material = [this.material]; m.matrixAutoUpdate = false; m.name = 'suburb';
      this.far = m; this.info = res.info; app.scene.add(m);
      this.ranges = res.ranges.map((r) => { const [x, z] = cellXZ(r.cell); return { ...r, x, z }; });
      for (const r of this.ranges) this.cells.set(r.cell, { key: r.cell, x: r.x, z: r.z, state: 0, mesh: null, last: 0 });
      this._groups();
      paintPlots(res.plots);                                                                // yards, gardens, precincts: the fields stop at their edge
      if (app.local && res.fx.length) app.local.set('suburb', { fx: res.fx });             // smoke of kilns and inn kitchens
    }).catch((e) => console.error('suburb: far level failed', e)).then(() => { this.pending = false; });
  }
  // The far mesh draws every cell that is not shown at the near level.
  _groups() {
    const g = this.far.geometry; g.clearGroups(); let start = -1, end = -1;
    for (const r of this.ranges) {
      const c = this.cells.get(r.cell);
      if (c && c.state === 2) { if (start >= 0) { g.addGroup(start, end - start, 0); start = -1; } continue; }
      if (start < 0) start = r.start; end = r.start + r.count;
    }
    if (start >= 0) g.addGroup(start, end - start, 0);
  }
  // True while the far level or a near cell is still being built (for the app's streamBusy).
  busy() { if (this.pending) return true; for (const c of this.cells.values()) if (c.state === 1) return true; return false; }
  update(dt, app) {
    if (app.shadows) TERRAIN_U.uLandFx.value.x = app.shadows.maxFar;                       // the terrain shader shades street canyons beyond the shadow maps
    if (!this.far) return;
    const cam = app.camera.position, alt = Math.max(0, app.controls.altitude()), now = performance.now();
    this.far.castShadow = alt < 2600;
    app.controls.forward(this.fwd); const reach = Math.min(220, alt * 1.1);
    this.focus.set(cam.x + this.fwd.x * reach, 0, cam.z + this.fwd.z * reach);
    const R = alt < NEAR_ALT ? NEAR_R : 0, fx = this.focus.x, fz = this.focus.z; let changed = false;
    const dist = (c) => Math.hypot(c.x - fx, c.z - fz) - SUB_CELL * 0.6;
    if (R > 0) for (let i = Math.floor((fx - R) / SUB_CELL); i <= Math.floor((fx + R) / SUB_CELL); i++) for (let j = Math.floor((fz - R) / SUB_CELL); j <= Math.floor((fz + R) / SUB_CELL); j++) {
      if (Math.abs(i) > 16 || Math.abs(j) > 16) continue;
      const key = (i + 64) * 128 + j + 64, [kx, kz] = cellXZ(key); if (Math.hypot(kx - fx, kz - fz) - SUB_CELL * 0.6 > R) continue;
      let c = this.cells.get(key); if (!c) this.cells.set(key, c = { key, x: kx, z: kz, state: 0, mesh: null, last: 0 });
      c.last = now; if (c.state !== 0) continue;
      c.state = 1;
      this.pool.run({ type: 'call', module: '../world/suburb_build.js', fn: 'buildCell', args: { cell: key } },
        () => Math.hypot(c.x - this.focus.x, c.z - this.focus.z) - 4000, () => performance.now() - c.last > 3000).then((res) => {
        if (!res || !res.pack.nv) { c.state = res ? 4 : 0; return; }
        c.mesh = surfaceMesh(res.pack, this.material, true); c.mesh.matrixAutoUpdate = false; app.scene.add(c.mesh);
        c.state = 2; this._groups();
      }).catch(() => { c.state = 3; setTimeout(() => { if (c.state === 3) c.state = 0; }, 6000); });
    }
    for (const c of this.cells.values()) if (c.state === 2 && (R === 0 || dist(c) > R * 1.4 + 80) && now - c.last > 2500) {
      app.scene.remove(c.mesh); c.mesh.geometry.dispose(); c.mesh = null; c.state = 0; changed = true;
    }
    if (changed) this._groups();
  }
}
