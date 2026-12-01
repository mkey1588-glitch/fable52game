// Street-level collision. The ground is the heightmap plus whatever walkable geometry lies on
// it (steps, platforms, pavements, roofs); buildings and walls block a capsule. Each batched
// mesh gets a three-mesh-bvh tree the first time a walker comes near it.
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';

export const BODY = { radius: 0.3, height: 1.7, step: 0.55, eye: 1.6 };
// Heights a walker can take, tallest first: upright, ducking under a low lintel, and stooped
// double for an opening such as the door of a rock-cut tomb (about 0.9 m high). The eye is
// always the same distance below the top of the head.
export const POSTURES = [BODY.height, 1.25, 0.85];

const FOOT = 0.15;               // metres: half the width of the footprint that ground is sampled over
const FOOT_PAIRS = [[FOOT, 0], [0, FOOT], [FOOT * 0.7071, FOOT * 0.7071], [FOOT * 0.7071, -FOOT * 0.7071]];
const SEAM_DROP = 0.1;           // a single ray that lands this far below the feet is checked against the footprint
const EDGE_ON = 0.02;            // |normal.y| of a face too upright for a vertical ray to say which side it was hit from
const INSIDE = Symbol('inside a solid');
const ROOFING = /^roof|_roof(?:_|$)|thatch|tiles?(?:_|$)/i;      // materials nobody arrives on: a roof is not a place to be put down

const _ray = new THREE.Ray();
const _box = new THREE.Box3();
const _nearBox = new THREE.Box3();
const _segment = new THREE.Line3();
const _triPoint = new THREE.Vector3();
const _capPoint = new THREE.Vector3();
const _push = new THREE.Vector3();
const _normal = new THREE.Vector3();
const _v = new THREE.Vector3();
const _eyeAt = new THREE.Vector3();
const DOWN = new THREE.Vector3(0, -1, 0);
const UP = new THREE.Vector3(0, 1, 0);

export class Collider {
  constructor(heightmap) {
    this.hm = heightmap;
    this.meshes = [];
    this.water = [];                 // water surfaces: not walkable, and they stop a walker wading in
    this.obstacles = null;           // scattered objects as upright cylinders (see InstanceField)
    this._near = [];
    this._nearCenter = new THREE.Vector3(1e9, 0, 0);
    this._nearReach = 0;
    this.built = 0;
  }

  /** The set of collidable meshes changed (layer loaded or toggled). */
  setMeshes(meshes) {
    this.meshes = meshes;
    this._nearCenter.set(1e9, 0, 0);
  }

  /** Water surface meshes (pools, cisterns). */
  setWater(meshes) { this.water = meshes; }

  /** Scattered objects a walker cannot pass through: { cell, cells: Map<key, obstacle[]> }. */
  setObstacles(grid) { this.obstacles = grid; }

  _bvh(mesh) {
    const g = mesh.geometry;
    if (!g.boundsTree) {
      // The tree is of the whole batch, whatever part of it is being drawn at this moment (a
      // batch seen from afar leaves out its small features: see lod.js), and it keeps its own
      // order of triangles: the batch's index buffer is sorted by feature size and stays so.
      const { start, count } = g.drawRange;
      g.setDrawRange(0, Infinity);
      g.boundsTree = new MeshBVH(g, { maxLeafTris: 10, indirect: true });
      g.setDrawRange(start, count);
      this.built++;
    }
    return g.boundsTree;
  }

  /** Builds one missing tree near `center`; call from idle time. Returns false when none is left. */
  warm(center, radius = 400) {
    let best = null;
    let bestD = Infinity;
    for (const m of this.meshes) {
      if (m.geometry.boundsTree) continue;
      const d = m.geometry.boundingBox.distanceToPoint(center);
      if (d < bestD) { bestD = d; best = m; }
    }
    if (!best || bestD > radius) return false;
    this._bvh(best);
    return true;
  }

  /** Meshes within `reach` of a point; cached while the point stays close to where it was. */
  _nearby(x, y, z, reach = 30) {
    _v.set(x, y, z);
    if (reach > this._nearReach || _v.distanceToSquared(this._nearCenter) > (this._nearReach * 0.4) ** 2) {
      this._nearCenter.copy(_v);
      this._nearReach = reach;
      _nearBox.min.set(x - reach, -Infinity, z - reach);
      _nearBox.max.set(x + reach, Infinity, z + reach);
      this._near.length = 0;
      for (const m of this.meshes) if (m.geometry.boundingBox.intersectsBox(_nearBox)) this._near.push(m);
    }
    return this._near;
  }

  /** Nearest hit along a vertical ray, or null. `side` culls like a material would. */
  _vertical(x, y, z, dir, maxDist, side) {
    _ray.origin.set(x, y, z);
    _ray.direction.copy(dir);
    let best = null;
    for (const m of this._nearby(x, y, z)) {
      const bb = m.geometry.boundingBox;
      if (x < bb.min.x || x > bb.max.x || z < bb.min.z || z > bb.max.z) continue;
      if (dir.y < 0 ? (bb.min.y > y || bb.max.y < y - maxDist) : (bb.max.y < y || bb.min.y > y + maxDist)) continue;
      const hit = this._bvh(m).raycastFirst(_ray, side, 0, best ? best.distance : maxDist);
      if (hit && (!best || hit.distance < best.distance)) { best = hit; best.object = m; }
    }
    return best;
  }

  /** Highest surface under one point that is not above `fromY`: the terrain or a mesh on it. */
  _surfaceBelow(x, z, fromY) {
    const terrain = this.hm.at(x, z);
    const span = fromY - terrain;
    if (span <= 0) return terrain;
    const hit = this._vertical(x, fromY, z, DOWN, span, THREE.DoubleSide);
    return hit ? Math.max(terrain, hit.point.y) : terrain;
  }

  /**
   * The ground under a walker's feet at (x, z): the highest surface that is not above `fromY`
   * (the terrain or a mesh on it). `feet` is the level the walker stands at now.
   *
   * A foot is not a point. One vertical ray can go down a hairline gap between two meshes, or
   * slip through the seam between two triangles, and report whatever lies far below. So when
   * the ray lands lower than the feet, the footprint around it is sampled too: where the
   * surface stands higher on two opposite sides of the spot, the spot is a crack that a foot
   * spans, and the lower of the two sides is the ground. A real edge has the higher ground
   * on one side only and is left as it is.
   */
  groundAt(x, z, fromY, feet = fromY - BODY.step) {
    const centre = this._surfaceBelow(x, z, fromY);
    if (centre >= feet - SEAM_DROP) return centre;
    let best = centre;
    for (const [ax, az] of FOOT_PAIRS) {
      const a = this._surfaceBelow(x + ax, z + az, fromY);
      if (a <= best + 0.02) continue;
      const b = this._surfaceBelow(x - ax, z - az, fromY);
      if (Math.min(a, b) > best) best = Math.min(a, b);
    }
    return best;
  }

  /** Level of the water surface over (x, z), or -Infinity where there is no water. */
  waterAt(x, z) {
    let level = -Infinity;
    for (const m of this.water) {
      const bb = m.geometry.boundingBox;
      if (x < bb.min.x || x > bb.max.x || z < bb.min.z || z > bb.max.z) continue;
      _ray.origin.set(x, bb.max.y + 1, z);
      _ray.direction.copy(DOWN);
      const hit = this._bvh(m).raycastFirst(_ray, THREE.DoubleSide);
      if (hit && hit.point.y > level) level = hit.point.y;
    }
    return level;
  }

  /** Calls `fn(obstacle)` for the scattered objects near (x, z); stops early if it returns true. */
  _obstaclesNear(x, z, fn) {
    const g = this.obstacles;
    if (!g) return false;
    const cx = Math.floor(x / g.cell);
    const cz = Math.floor(z / g.cell);
    for (let i = cx - 1; i <= cx + 1; i++) {
      for (let k = cz - 1; k <= cz + 1; k++) {
        const list = g.cells.get(`${i},${k}`);
        if (!list) continue;
        for (const o of list) if (o.set.active && fn(o)) return true;
      }
    }
    return false;
  }

  /** Moves the feet out of any tree trunk, tent or stall they overlap. Returns true if moved. */
  _pushFromObstacles(pos, height = BODY.height) {
    let moved = false;
    this._obstaclesNear(pos.x, pos.z, (o) => {
      if (pos.y + height < o.y0 || pos.y + BODY.step > o.y1) return false;
      const dx = pos.x - o.x;
      const dz = pos.z - o.z;
      const min = o.r + BODY.radius;
      const d = Math.hypot(dx, dz);
      if (d >= min) return false;
      if (d < 1e-4) pos.x += min; else { pos.x = o.x + (dx / d) * min; pos.z = o.z + (dz / d) * min; }
      moved = true;
      return false;
    });
    return moved;
  }

  /**
   * True if built geometry lies on the straight line between two points. Hits within `near`
   * of the far end do not count, so a place is not hidden by its own walls. Only meshes whose
   * collision tree already exists are tested: this is for labels and must never stall a frame.
   */
  blocksView(from, to, near = 8) { return this.viewState(from, to, near) === 1; }

  /**
   * The same question with an honest third answer: 1 when built geometry lies on the line,
   * 0 when the line is clear, and -1 when that cannot be said yet, because something that
   * stands on the line within `sure` metres of the eye has no collision tree so far. (A label
   * must not be drawn across a wall merely because the wall has not been looked at.) Further
   * off than `sure` an unexamined mesh is taken to be out of the way, as before: trees are
   * built outwards from the viewer and may never reach it.
   * `build` ({ until }: a time by performance.now()) lets the missing trees be built here and
   * now while that time has not passed, so that a view the visitor has come to rest in is
   * settled within a moment instead of waiting on idle time. With it the far meshes on the
   * line are examined too, as time allows: `build.more` is set when one had to be left for
   * the next look (the answer given meanwhile takes it to be out of the way).
   */
  viewState(from, to, near = 8, sure = 250, build = null) {
    _ray.origin.copy(from);
    _ray.direction.subVectors(to, from);
    const dist = _ray.direction.length();
    if (dist - near < 1) return 0;
    _ray.direction.divideScalar(dist);
    let unknown = false;
    for (const m of this.meshes) {
      const box = m.geometry.boundingBox;
      let tree = m.geometry.boundsTree;
      if (!tree) {
        if (unknown && !build) continue;
        const entry = box.containsPoint(from) ? 0 : (_ray.intersectBox(box, _v) ? _v.distanceTo(from) : Infinity);
        if (entry >= dist - near || (!build && entry >= sure)) continue;
        if (!build || performance.now() > build.until) {
          if (entry < sure) unknown = true; else build.more = true;
          continue;
        }
        tree = this._bvh(m);
      }
      if (_ray.intersectsBox(box) && tree.raycastFirst(_ray, THREE.DoubleSide, 0, dist - near)) return 1;
    }
    return unknown ? -1 : 0;
  }

  /**
   * How far one can see from `from` towards `to` before built geometry is in the way (the
   * whole distance when nothing is). Unlike viewState this builds the collision trees it
   * needs: it is for placing a visitor, once, not for every label at every frame.
   */
  sightLength(from, to) {
    _ray.origin.copy(from);
    _ray.direction.subVectors(to, from);
    const dist = _ray.direction.length();
    if (dist < 1e-3) return 0;
    _ray.direction.divideScalar(dist);
    let best = dist;
    for (const m of this.meshes) {
      if (!_ray.intersectsBox(m.geometry.boundingBox)) continue;
      const hit = this._bvh(m).raycastFirst(_ray, THREE.DoubleSide, 0, best);
      if (hit && hit.distance < best) best = hit.distance;
    }
    return best;
  }

  /**
   * Where to stand to look at a place: out of doors, a few metres short of it, facing it.
   * `target` is the place (three.js coordinates, at the level of what is to be seen); `from`
   * is where the visitor was looking from, and the side they are brought in on if there is a
   * choice; `prefer` is how far off to stand if one can (8 m from a tomb door, further from
   * something as wide as a fortress, or one would arrive with a wall for a view). Rings of
   * spots round the place are tried from there outwards; the best is the one with the longest
   * clear view towards the place nearest to that distance. Returns { pos, yaw } or null when
   * no open ground is found within reach.
   */
  findApproach(target, from = null, prefer = 8) {
    const rings = [1, 0.75, 1.3, 1.7, 2.2, 2.9, 3.8, 5, 6.5].map((k) => prefer * k).filter((r, i) => i < 3 || r <= 150);
    let tx = 0;
    let tz = 0;
    if (from) {
      const d = Math.hypot(from.x - target.x, from.z - target.z);
      if (d > 1) { tx = (from.x - target.x) / d; tz = (from.z - target.z) / d; }
    }
    const base = tx || tz ? Math.atan2(tz, tx) : 0;
    let best = null;
    for (const r of rings) {
      if (best && r - prefer > best.cost) break;          // nothing further out can do better
      const n = Math.min(24, Math.max(10, Math.round(r * 1.1)));
      for (let k = 0; k < n; k++) {
        const a = base + (k / n) * Math.PI * 2;
        const px = target.x + Math.cos(a) * r;
        const pz = target.z + Math.sin(a) * r;
        if (!this.hm.contains(px, pz, -2)) continue;
        const level = this._standAt(px, pz, true);
        if (!level) continue;
        // (a street far below a platform, or a terrace far above a pool, is not "at" the place)
        if (Math.abs(level.y + BODY.eye - target.y) > Math.max(7, r * 0.8)) continue;
        _eyeAt.set(px, level.y + BODY.eye, pz);
        const reach = _eyeAt.distanceTo(target);
        const seen = this.sightLength(_eyeAt, target);
        if (seen < 1.2) continue;                         // nose to a wall
        const side = tx || tz ? ((px - target.x) * tx + (pz - target.z) * tz) / r : 1;
        const cost = Math.abs(r - prefer) * (r < prefer ? 1.5 : 1) + (1 - side) * 5 + (1 - Math.min(1, seen / Math.max(1, reach - 2.5))) * 16;
        if (!best || cost < best.cost) best = { cost, x: px, y: level.y, z: pz };
      }
    }
    if (!best) return null;
    return { pos: new THREE.Vector3(best.x, best.y, best.z), yaw: Math.atan2(-(target.x - best.x), -(target.z - best.z)) };
  }

  /**
   * The axis of the body's capsule for a walker `height` tall with feet at (x, y, z). The
   * capsule starts above step height, so kerbs and stair risers do not block; a stooped body
   * is a single ball under its own top.
   */
  _body(x, y, z, height, r) {
    const top = y + height - r;
    _segment.start.set(x, Math.min(y + BODY.step + r, top), z);
    _segment.end.set(x, top, z);
    _box.makeEmpty();
    _box.expandByPoint(_segment.start);
    _box.expandByPoint(_segment.end);
    _box.expandByScalar(r);
  }

  /**
   * Pushes the body's capsule out of walls. `pos` is the feet position and is moved in x/z
   * only. `height` is how tall the walker stands at the moment (see POSTURES).
   * What lies wholly below step height is not a wall: it is stepped onto or over (a kerb, a
   * riser, the end of a bench in a doorway). An upright body never reaches that low; a stooped
   * one does. `lift` raises that height by the step up the walker is about to take, so that
   * what can be stepped over from the level ahead does not hold the body back at this one.
   */
  resolve(pos, height = BODY.height, lift = 0) {
    const r = BODY.radius;
    this._body(pos.x, pos.y, pos.z, height, r);
    const low = pos.y + lift + BODY.step - 0.02;
    let touched = false;
    // (a few passes: in a corner each face pushes the body a little way back into the other)
    for (let pass = 0; pass < 4; pass++) {
      let moved = false;
      for (const m of this._nearby(pos.x, pos.y, pos.z)) {
        if (!m.geometry.boundingBox.intersectsBox(_box)) continue;
        this._bvh(m).shapecast({
          intersectsBounds: (b) => b.intersectsBox(_box),
          intersectsTriangle: (tri) => {
            if (tri.a.y < low && tri.b.y < low && tri.c.y < low) return false;
            const d = tri.closestPointToSegment(_segment, _triPoint, _capPoint);
            if (d >= r) return false;
            _push.subVectors(_capPoint, _triPoint);
            if (d > 1e-6 && Math.abs(_push.y) / d > 0.82) return false;     // floor or ceiling, not a wall
            _push.y = 0;
            let len = _push.length();
            if (len < 1e-6) {                                              // dead centre: use the face normal
              tri.getNormal(_normal);
              _push.set(_normal.x, 0, _normal.z);
              len = _push.length();
              if (len < 1e-6) return false;
            }
            _push.multiplyScalar((r - d) / len);
            _segment.start.add(_push);
            _segment.end.add(_push);
            _box.translate(_push);
            moved = true;
            return false;
          },
        });
      }
      if (!moved) break;
      touched = true;
    }
    pos.x = _segment.start.x;
    pos.z = _segment.start.z;
    if (this._pushFromObstacles(pos, height)) touched = true;
    return touched;
  }

  /**
   * True if a body `height` tall with its feet at the position touches nothing: no wall beside
   * it and no lintel or ceiling over it. (What lies wholly below step height is not in its
   * way; `lift` as for resolve.)
   */
  isFree(x, y, z, height = BODY.height, lift = 0) {
    const r = BODY.radius * 0.92;
    this._body(x, y, z, height, r);
    const low = y + lift + BODY.step - 0.02;
    for (const m of this._nearby(x, y, z)) {
      if (!m.geometry.boundingBox.intersectsBox(_box)) continue;
      const hit = this._bvh(m).shapecast({
        intersectsBounds: (b) => b.intersectsBox(_box),
        intersectsTriangle: (tri) => (tri.a.y >= low || tri.b.y >= low || tri.c.y >= low) && tri.closestPointToSegment(_segment) < r,
      });
      if (hit) return false;
    }
    const inside = (o) => y + height > o.y0 && y + BODY.step < o.y1 && Math.hypot(x - o.x, z - o.z) < o.r + r;
    return !this._obstaclesNear(x, z, inside);
  }

  /**
   * What is over a level at (x, z): null under the open sky, { height } (above the level) under
   * a ceiling, or INSIDE when the first surface overhead is seen from behind, which only
   * happens inside a closed solid. A ray going straight up meets the back of a face exactly
   * when the face's normal points upwards, however steep the face is: the rock of a scarp
   * that leans a few degrees is as solid as the underside of a floor. A sheet drawn on both
   * sides (an awning) is a ceiling whichever way it faces, and an upright face grazed edge-on
   * says nothing either way, so the ray looks past it.
   */
  _overhead(x, y, z) {
    let from = y + 0.25;
    const end = from + 60;
    for (let i = 0; i < 4 && from < end; i++) {
      const hit = this._vertical(x, from, z, UP, end - from, THREE.DoubleSide);
      if (!hit) return null;
      const ny = hit.face ? hit.face.normal.y : -1;
      const material = hit.object.userData.baseMaterial || hit.object.material;
      // (restored ground is never a sheet, whatever its material says: under it is the hill)
      const sheet = Boolean(material) && material.side === THREE.DoubleSide && !hit.object.userData.ground;
      if (Math.abs(ny) > EDGE_ON) return ny < 0 || sheet ? { height: hit.point.y - y } : INSIDE;
      from = hit.point.y + 0.05;
    }
    return null;
  }

  /** True if a spot at this level is inside a closed solid (see _overhead). */
  inSolid(x, y, z) { return this._overhead(x, y, z) === INSIDE; }

  /**
   * True if a spot under a ceiling is inside a hollow shell and not in a room: the space left
   * between the ground and the underside of a floor slab, shut in by a podium's own walls.
   * Such a void has a floor, headroom and a ceiling that faces down, so it passes for a room
   * by every other test; but its walls are the outside of the building seen from behind. A
   * room that was modelled to be entered has walls that face into it.
   */
  _inShell(x, y, z) {
    const h = y + BODY.height * 0.6;
    let back = 0;
    let front = 0;
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4 + 0.2;
      _ray.origin.set(x, h, z);
      _ray.direction.set(Math.cos(a), 0, Math.sin(a));
      let best = null;
      for (const m of this._nearby(x, h, z, 40)) {
        const hit = this._bvh(m).raycastFirst(_ray, THREE.DoubleSide, 0, best ? best.distance : 40);
        if (hit && (!best || hit.distance < best.distance)) { best = hit; best.object = m; }
      }
      if (!best || !best.face) continue;
      const material = best.object.userData.baseMaterial || best.object.material;
      if (material && material.side === THREE.DoubleSide) { front++; continue; }      // a sheet has no behind
      if (best.face.normal.dot(_ray.direction) > 0.05) back++; else front++;
    }
    return back >= 5 && back > front * 2;
  }

  /**
   * Every level at (x, z) where a person could stand, lowest first: the terrain and each
   * upward-facing surface above it, kept only if there is headroom, the body is clear and
   * the spot is not inside a closed solid. `covered` marks levels with a ceiling overhead;
   * `ground` those that are the ground itself: the terrain, anything within a step or two of
   * it, and a patch of restored ground (a mesh in the material "terrain") however far the
   * terrain was cut away beneath it.
   */
  levelsAt(x, z) {
    const terrain = this.hm.at(x, z);
    const found = [{ y: terrain, patch: false, roof: false }];
    let from = this.hm.max + 500;
    for (let i = 0; i < 16; i++) {
      const hit = this._vertical(x, from, z, DOWN, from - terrain, THREE.FrontSide);
      if (!hit) break;
      if (hit.point.y > terrain + 0.03) {
        const material = hit.object.userData.baseMaterial || hit.object.material;
        found.push({ y: hit.point.y, patch: hit.object.userData.ground === true, roof: ROOFING.test((material && material.name) || '') });
      }
      from = hit.point.y - 0.06;
    }
    found.sort((a, b) => a.y - b.y);
    const out = [];
    for (let i = 0; i < found.length; i++) {
      const { y, patch, roof } = found[i];
      if (i > 0 && y - found[i - 1].y < 0.05) continue;
      const above = this._overhead(x, y, z);
      if (above === INSIDE) continue;                                      // inside a solid
      if (above && above.height < BODY.height + 0.05) continue;            // no headroom
      if (!this.isFree(x, y, z)) continue;
      if (above && this._inShell(x, y, z)) continue;                       // the void inside a podium, not a room
      // (the top of the wall under a roof slab, a hand's breadth below it, is the roof too)
      let roofed = roof;
      for (let k = i + 1; k < found.length && !roofed && found[k].y - y < 0.35; k++) roofed = found[k].roof;
      out.push({ y, covered: Boolean(above), ground: patch || y - terrain < 1.2, roof: roofed });
    }
    return out;
  }

  /** Does a surface near height y extend around (x, z)? Separates courts from rooftops. */
  _broad(x, z, y) {
    let count = 0;
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      const px = x + Math.cos(a) * 30;
      const pz = z + Math.sin(a) * 30;
      if (Math.abs(this.hm.at(px, pz) - y) < 1.5) { count++; continue; }
      const hit = this._vertical(px, y + 1.5, pz, DOWN, 3, THREE.FrontSide);
      if (hit) count++;
    }
    return count >= 4;
  }

  /**
   * The level a visitor arriving at (x, z) should stand on, or null if there is none. With
   * `open`, only a level out of doors will do: the sky straight overhead, and ground, paving
   * or a broad court underfoot, never a roof.
   */
  _standAt(x, z, open = false) {
    const water = this.water.length ? this.waterAt(x, z) : -Infinity;
    for (const level of this.levelsAt(x, z)) {
      if (water > level.y + 0.2) continue;                                 // under water
      if (level.roof) continue;                                            // a roof, even one under a higher roof
      if (open && level.covered) continue;
      if (level.ground || (level.covered && !open) || this._broad(x, z, level.y)) return level;
    }
    return null;
  }

  /** The longest clear line of sight from a spot at eye height, in eight directions (capped). */
  _outlook(x, y, z, max = 25) {
    let longest = 0;
    for (let k = 0; k < 8 && longest < max; k++) {
      const a = (k * Math.PI) / 4;
      longest = Math.max(longest, this.clearance(x, y + BODY.eye, z, Math.cos(a), Math.sin(a), max));
    }
    return longest;
  }

  /**
   * Best place to stand near (x, z): open ground, a court, a floor under a roof; not a
   * rooftop and not the inside of a wall. Searches outward in rings and prefers the nearest
   * spot, with a penalty for open surfaces high above the terrain so that a lane or a court
   * a little further away beats a roof close by. `minRing` skips the nearest rings (used by
   * "unstick" to force a move).
   *
   * `open` asks for a place out of doors (see _standAt), for a visitor who comes down from
   * the Overview at no place in particular: the nearest lane, street, court or open ground.
   * A spot shut in on every side (a house's yard, a light well) is passed over for a lane or
   * a court a little further off. Returns null, with `open`, if there is no such place within
   * reach.
   */
  findStand(x, z, minRing = 0, { open = false } = {}) {
    const rings = open ? [0, 1.2, 2.5, 4, 6, 9, 13, 18, 25, 34, 45, 60, 80, 105, 135, 170] : [0, 1.2, 2.5, 4, 6, 9, 13, 18, 25, 34, 45, 60];
    let best = null;
    for (const r of rings) {
      if (r < minRing) continue;
      if (best && r > best.score) break;                 // nothing further out can score better
      const n = r === 0 ? 1 : Math.min(48, Math.max(8, Math.round(r * 1.5)));
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2 + r * 0.7;
        const px = x + Math.cos(a) * r;
        const pz = z + Math.sin(a) * r;
        if (!this.hm.contains(px, pz, -2)) continue;
        const level = this._standAt(px, pz, open);
        if (!level) continue;
        const lift = level.covered || level.ground ? 0 : level.y - this.hm.at(px, pz);
        let score = r + 0.6 * lift;
        if (best && score >= best.score) continue;
        if (open && this._outlook(px, level.y, pz) < 12) score += 15;       // shut in: a yard, not a way
        if (!best || score < best.score) best = { score, x: px, y: level.y, z: pz };
      }
    }
    if (best) return new THREE.Vector3(best.x, best.y, best.z);
    return open ? null : new THREE.Vector3(x, this.hm.at(x, z), z);
  }

  /** Distance from a point to the first wall along a horizontal direction (capped at `max`). */
  clearance(x, y, z, dx, dz, max = 50) {
    _ray.origin.set(x, y, z);
    _ray.direction.set(dx, 0, dz);
    let best = max;
    for (const m of this._nearby(x, y, z, max)) {
      const hit = this._bvh(m).raycastFirst(_ray, THREE.DoubleSide, 0, best);
      if (hit && hit.distance < best) best = hit.distance;
    }
    return best;
  }

  /**
   * A heading (yaw, radians) to face on arrival: the preferred one unless it stares at a
   * wall, in which case the nearest direction with an open view.
   */
  openYaw(feet, preferred) {
    let bestYaw = preferred;
    let bestScore = -Infinity;
    for (let k = 0; k < 16; k++) {
      const yaw = preferred + (k * Math.PI) / 8;
      const d = this.clearance(feet.x, feet.y + BODY.eye, feet.z, -Math.sin(yaw), -Math.cos(yaw), 40);
      const score = d + 14 * Math.cos(yaw - preferred);
      if (score > bestScore + 1e-6) { bestScore = score; bestYaw = yaw; }
    }
    return bestYaw;
  }

  /** Top-most surface at (x, z), for placing things seen from above. */
  topAt(x, z) {
    const terrain = this.hm.at(x, z);
    const from = this.hm.max + 500;
    const hit = this._vertical(x, from, z, DOWN, from - terrain, THREE.DoubleSide);
    return hit ? Math.max(terrain, hit.point.y) : terrain;
  }
}
