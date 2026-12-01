// Things in hands and on the ground: one instanced mesh per kind of object (things_geo.js), so that hundreds of
// jars, loaves and sacks cost a handful of draw calls. A thing is { kind, K, i }: make() it, put() it somewhere
// every frame it moves (a thing left on the ground keeps its last place), free() it.
import * as THREE from 'three';
import { Geo } from '../../core/geo.js';
import { geometryFromPack, surfaceDepthMaterial } from '../../render/materials.js';
import { propMaterial } from '../../events/base.js';
import { euler, m3 } from '../rig.js';
import { PROPS } from '../../props/index.js';
import { THINGS } from './things_geo.js';

export class Things {
  constructor(app) { this.app = app; this.kinds = new Map(); this.dirty = []; this.group = new THREE.Group(); this.group.name = 'things'; app.scene.add(this.group); }
  kind(name) {
    let K = this.kinds.get(name); if (K) return K; const def = THINGS[name]; if (!def) return null;
    const g = new Geo(256); if (def.prop && PROPS[def.prop]) PROPS[def.prop](g); else def.build(g);
    const mesh = new THREE.InstancedMesh(geometryFromPack(g.pack()), propMaterial(), def.cap);
    mesh.customDepthMaterial = surfaceDepthMaterial(); mesh.castShadow = !!def.shadow; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.count = 0; mesh.visible = false; mesh.name = 'thing:' + name;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.group.add(mesh);
    K = { name, def, mesh, a: mesh.instanceMatrix.array, items: [], dirty: false }; this.kinds.set(name, K); return K;
  }
  make(name) {
    const K = this.kind(name); if (!K || K.items.length >= K.def.cap) return null;
    const t = { kind: name, K, i: K.items.length, def: K.def }; K.items.push(t); K.mesh.count = K.items.length; K.mesh.visible = true;
    const a = K.a, o = t.i * 16; a.fill(0, o, o + 16); a[o + 15] = 1; a[o + 13] = -999; this.touch(K); return t;      // out of sight until placed
  }
  free(t) {
    if (!t || !t.K) return; const K = t.K, last = K.items.pop();
    if (last !== t) { K.items[t.i] = last; K.a.copyWithin(t.i * 16, last.i * 16, last.i * 16 + 16); last.i = t.i; }
    t.K = null; K.mesh.count = K.items.length; K.mesh.visible = K.items.length > 0; this.touch(K);
  }
  touch(K) { if (!K.dirty) { K.dirty = true; this.dirty.push(K); } }
  // Place a thing: the point (x, y, z) is where its pivot goes: py metres up its own axis from its origin.
  // yaw as for people; pitch tips its top forward, roll tips its top to the carrier's right.
  put(t, x, y, z, yaw, pitch = 0, roll = 0, py = 0, s = 1) {
    if (!t.K) return; euler(yaw, pitch, roll); const a = t.K.a, o = t.i * 16;
    a[o] = m3[0] * s; a[o + 1] = m3[1] * s; a[o + 2] = m3[2] * s; a[o + 4] = m3[3] * s; a[o + 5] = m3[4] * s; a[o + 6] = m3[5] * s; a[o + 8] = m3[6] * s; a[o + 9] = m3[7] * s; a[o + 10] = m3[8] * s;
    a[o + 12] = x - m3[3] * py * s; a[o + 13] = y - m3[4] * py * s; a[o + 14] = z - m3[5] * py * s; this.touch(t.K);
  }
  // In a closed hand: p = palm centre, hm = the hand's frame from the solver (columns: palm normal, towards the
  // elbow, towards the thumb). The thing's +y runs out of the fist on the thumb side, its +z along the fingers.
  grip(t, p, hm) {
    if (!t.K) return; const a = t.K.a, o = t.i * 16, yx = hm[6], yy = hm[7], yz = hm[8], zx = -hm[3], zy = -hm[4], zz = -hm[5];
    a[o] = yy * zz - yz * zy; a[o + 1] = yz * zx - yx * zz; a[o + 2] = yx * zy - yy * zx; a[o + 4] = yx; a[o + 5] = yy; a[o + 6] = yz; a[o + 8] = zx; a[o + 9] = zy; a[o + 10] = zz;
    a[o + 12] = p[0]; a[o + 13] = p[1]; a[o + 14] = p[2]; this.touch(t.K);
  }
  // In a frame given by the actions library: pos and the three axes of the held thing.
  frame(t, pos, x, y, z) {
    if (!t.K) return; const a = t.K.a, o = t.i * 16; a[o] = x[0]; a[o + 1] = x[1]; a[o + 2] = x[2]; a[o + 4] = y[0]; a[o + 5] = y[1]; a[o + 6] = y[2]; a[o + 8] = z[0]; a[o + 9] = z[1]; a[o + 10] = z[2];
    a[o + 12] = pos[0]; a[o + 13] = pos[1]; a[o + 14] = pos[2]; this.touch(t.K);
  }
  where(t, out) { const a = t.K.a, o = t.i * 16; out[0] = a[o + 12]; out[1] = a[o + 13]; out[2] = a[o + 14]; return out; }
  hide(t) { if (t.K) { t.K.a[t.i * 16 + 13] = -999; this.touch(t.K); } }
  // once per frame, after everything has been placed
  flush() { for (const K of this.dirty) { K.dirty = false; K.mesh.instanceMatrix.needsUpdate = true; } this.dirty.length = 0; }
}
