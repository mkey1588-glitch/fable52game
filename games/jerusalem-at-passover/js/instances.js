// Scattered objects (trees, tents, figures): instances.json + prototype meshes.
//   { "<key>": { "glb": "protos.glb", "node": "<proto>", "layer": "vegetation",
//                "transforms": [[x, y, z, rot_z, scale], ...] } }        (project coordinates)
// Optional keys also read:
//   entry "proto"    the prototype's name in the manifest's "protos" table (else "node", else the key)
//   entry "when"     "always" (default) | "day" | "night": a crowd that goes home at dusk, a
//                    watch that is only there after dark
//   manifest.protos.nodes[proto]:
//     "lod": { "node" }                         a low-detail node of the same file, drawn at a distance
//     "collide": "none" | "trunk" | "solid"     how a walker meets it (else guessed from its name)
//     "radius_m"                                the radius of the upright cylinder that stands for it
//
// Drawing. A city has tens of thousands of instances of about a hundred prototypes, most of them
// in groups of a handful. One draw call for every group would be thousands of calls, so each
// prototype is drawn with ONE instanced mesh per material (and one more for its low-detail
// node), whatever the number of layers and places it is scattered in. The instances are kept
// in ground cells; whenever the camera has moved a few metres the cells within draw distance are
// copied into the prototype's buffers, the nearer ones into the full-detail buffer and the rest
// into the low-detail one. What is hidden (a layer switched off, a day crowd at night), out of
// range, or well outside the field of view is simply not copied.
import * as THREE from 'three';
import { DEG, Emitter, clamp, hash01, smoothstep, titleCase } from './util.js';

const CELL = 64;                // metres: instances in one ground cell are shown, hidden and detailed together
const OBSTACLE_CELL = 8;        // metres: grid for the walker's collision with scattered objects
const LOD_NEAR = 170;           // metres (at the walking field of view): beyond this the low-detail node is drawn, at the latest
const LOD_PER_RADIUS = 55;      // ... and for a small thing sooner: at this many times its size (a figure at about 100 m,
                                // where it stands some ten pixels tall and the two versions cannot be told apart)
const LOD_MIN = 60;
const RANGE_PER_SIZE = 215;     // draw distance in multiples of a prototype's own size, its height or its width (at the walking
                                // field of view): where it stands three pixels tall or wide on a screen 900 pixels high. (It was
                                // 300 times the radius of a sphere drawn round the thing from its foot, which is twice its
                                // height: figures were drawn two pixels tall, each kind of them in four to six draw calls for a
                                // handful of specks at the edge of the Overview.)
const WALK_TAN = Math.tan(35 * DEG);
const TURN_STEP = 4;            // degrees the view may turn before the cells in view are chosen again
const VIEW_MARGIN = 7 * DEG;    // how far outside the field of view a cell is still drawn (covers TURN_STEP)
const KEEP_NEAR = 150;          // metres: cells this near are drawn whichever way the camera looks (their shadows may fall into view)
const TURN_SLACK = Math.tan(VIEW_MARGIN);      // the same margin as a share of a cell's distance

const _forward = new THREE.Vector3();
const _frustum = new THREE.Frustum();
const _viewProjection = new THREE.Matrix4();
const WHEN = new Set(['always', 'day', 'night']);
// what a prototype's name says of it when the export gives no collision hint
const WALK_THROUGH = ['figure', 'person', 'people', 'animal', 'sheep', 'lamb', 'goat', 'dog', 'donkey', 'ox', 'camel', 'shrub', 'bush', 'grass', 'reed', 'flower', 'barley', 'vine'];
const TREES = ['tree', 'olive', 'cypress', 'palm', 'oak', 'fig', 'pine', 'carob', 'almond', 'pomegranate', 'terebinth'];
// The kinds a visitor can switch off, whatever layer scattered them, and the words of a
// prototype's name that tell them apart.
const KINDS = [
  { name: 'people', label: 'People and animals', description: 'The Passover crowd, soldiers, priests, and the flocks and pack animals', words: ['figure', 'person', 'people', 'man', 'woman', 'child', 'priest', 'soldier', 'animal', 'sheep', 'lamb', 'goat', 'dog', 'donkey', 'ox', 'camel'] },
  { name: 'plants', label: 'Trees and planting', description: 'Olive groves, orchards, gardens and field crops', words: [...TREES, 'trees', 'shrub', 'bush', 'grass', 'reed', 'flower', 'barley', 'vine', 'broadleaf'] },
  { name: 'things', label: 'Tents, stalls and gear', description: 'Pilgrim tents, booths, awnings, jars, carts and building works', words: [] },
];
function kindOf(name) {
  const words = String(name).toLowerCase().split(/[^a-z]+/);
  return KINDS.find((kind) => !kind.words.length || words.some((word) => kind.words.includes(word))).name;
}

/**
 * How a walker meets one kind of scattered object: null to walk through it, else the radius
 * of an upright cylinder. The export can say so for each prototype (`meta`, its entry in the
 * manifest's "protos" table): "collide" is "none" (walk through: figures, awnings, shrubs),
 * "trunk" (a stem under a crown) or "solid" (most of the footprint), and "radius_m" is the
 * cylinder's radius. Without "collide" the kind is guessed from the name and the size: figures
 * and anything below waist height are walked through, trees block at the trunk, tents and
 * stalls over most of their footprint.
 */
export function obstacleRadius(name, box, meta = null) {
  const height = box.max.y - box.min.y;
  const half = Math.min(box.max.x - box.min.x, box.max.z - box.min.z) / 2;
  const given = meta && Number.isFinite(meta.radius_m) && meta.radius_m > 0 ? meta.radius_m : null;
  const trunk = () => (height / Math.max(half, 0.01) > 8 ? half * 0.8 : clamp(half * 0.2, 0.3, 0.6));     // columnar, or a trunk under a crown
  const collide = meta && typeof meta.collide === 'string' ? meta.collide.trim().toLowerCase() : '';
  if (collide === 'none') return null;
  if (collide === 'trunk') return given ?? trunk();
  if (collide === 'solid') return given ?? half * 0.85;
  // (whole words of the name: a goat is walked past, a tent of goat hair is not)
  const words = String(name).toLowerCase().split(/[^a-z]+/);
  const has = (list) => words.some((word) => list.includes(word));
  if (height < 1.0 || has(WALK_THROUGH)) return null;
  if (has(TREES)) return given ?? trunk();
  return given ?? half * 0.85;
}

function findNode(root, name) {
  return root.getObjectByName(name) || root.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(name));
}

/** The prototype's meshes baked relative to the prototype's own origin. */
function protoParts(gltf, nodeName, materialFor) {
  gltf.scene.updateMatrixWorld(true);
  const node = findNode(gltf.scene, nodeName);
  if (!node) return null;
  // A prototype may sit anywhere in its file; only its shape matters, so drop its placement.
  const origin = new THREE.Vector3().setFromMatrixPosition(node.matrixWorld);
  const toLocal = new THREE.Matrix4().makeTranslation(-origin.x, -origin.y, -origin.z);
  const parts = [];
  const box = new THREE.Box3();
  node.traverse((o) => {
    if (!o.isMesh) return;
    const geometry = o.geometry.clone();
    geometry.applyMatrix4(new THREE.Matrix4().multiplyMatrices(toLocal, o.matrixWorld));
    geometry.computeBoundingBox();
    box.union(geometry.boundingBox);
    parts.push({ geometry, material: materialFor(o.material), triangles: (geometry.index ? geometry.index.count : geometry.attributes.position.count) / 3 });
  });
  if (!parts.length) return null;
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  return { parts, box, radius: sphere.radius + sphere.center.length(), triangles: parts.reduce((n, p) => n + p.triangles, 0) };
}

const leafy = (m) => /foliage|leaf|leaves|canopy|crown/i.test(m.name || '');

/** One level of detail of one prototype: an instanced mesh per material, sharing their buffers. */
class Batch {
  constructor(shape, capacity, root) {
    this.shape = shape;
    this.count = 0;
    this.matrix = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 16), 16);
    this.matrix.setUsage(THREE.DynamicDrawUsage);
    this.color = shape.parts.some((part) => leafy(part.material)) ? new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3), 3) : null;
    if (this.color) this.color.setUsage(THREE.DynamicDrawUsage);
    this.sphere = new THREE.Sphere();
    this.meshes = shape.parts.map((part) => {
      const mesh = new THREE.InstancedMesh(part.geometry, part.material, 0);
      mesh.instanceMatrix = this.matrix;
      if (this.color && leafy(part.material)) mesh.instanceColor = this.color;
      mesh.boundingSphere = this.sphere;       // of the instances now in the buffers (see fill)
      mesh.matrixAutoUpdate = false;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.visible = false;
      mesh.raycast = () => {};                 // scenery: never a target for picking
      root.add(mesh);
      return mesh;
    });
  }

  begin() { this.count = 0; }

  /** Appends `n` instances of a set, starting at its instance `start`. */
  add(set, start, n) {
    this.matrix.array.set(set.matrices.subarray(start * 16, (start + n) * 16), this.count * 16);
    if (this.color) this.color.array.set(set.colors.subarray(start * 3, (start + n) * 3), this.count * 3);
    this.count += n;
  }

  /** Sends what was appended to the GPU. `box` bounds the instances' own positions. */
  end(box, reach) {
    for (const mesh of this.meshes) { mesh.count = this.count; mesh.visible = this.count > 0; }
    if (!this.count) return;
    for (const [attribute, size] of [[this.matrix, 16], [this.color, 3]]) {
      if (!attribute) continue;
      attribute.clearUpdateRanges();
      attribute.addUpdateRange(0, this.count * size);
      attribute.needsUpdate = true;
    }
    box.getBoundingSphere(this.sphere);
    this.sphere.radius += reach;
  }
}

export class InstanceField extends Emitter {
  constructor(scene) {
    super();
    this.root = new THREE.Group();
    this.root.name = 'instances';
    this.root.matrixAutoUpdate = false;
    scene.add(this.root);
    this.layers = new Map();
    this.kinds = new Map(KINDS.map((k) => [k.name, { name: k.name, label: k.label, description: k.description, wanted: true, count: 0 }]));
    this.protos = [];               // one per prototype in use: its shapes, its buffers and its sets
    this.sets = [];                 // one per entry of instances.json
    this.count = 0;
    this.triangles = 0;
    this.problems = [];
    this.obstacles = { cell: OBSTACLE_CELL, cells: new Map() };
    this.drawn = { instances: 0, low: 0, triangles: 0, calls: 0 };      // what the last update put on show
    this._dayShare = 1;
    this._lastKey = '';
    this._box = new THREE.Box3();
  }

  /**
   * `loadGltf(file)` resolves a prototype file (cached by the caller). `materialFor(material)`
   * returns the material to draw with, so prototypes share the model's materials by name.
   * `protos` is the manifest's prototype table, read for low-detail nodes and collision hints.
   */
  async build(json, loadGltf, materialFor = (m) => m, protos = null) {
    const dummy = new THREE.Object3D();
    const byKey = new Map();
    const table = protos && protos.nodes && typeof protos.nodes === 'object' ? protos.nodes : null;
    for (const [entryKey, entry] of Object.entries(json || {})) {
      const transforms = (entry && Array.isArray(entry.transforms) ? entry.transforms : []).filter((t) => Array.isArray(t) && t.length >= 3 && t.slice(0, 3).every(Number.isFinite));
      if (!transforms.length) continue;
      const file = entry.glb || 'protos.glb';
      const node = entry.node || entry.proto || entryKey;
      const meta = table ? (table[entry.proto] || table[node] || table[entryKey] || null) : null;
      let proto = byKey.get(`${file}|${node}`);
      if (proto === undefined) {
        proto = null;
        try {
          const gltf = await loadGltf(file);
          const shape = protoParts(gltf, node, materialFor);
          if (shape) {
            const low = meta && meta.lod && meta.lod.node ? protoParts(gltf, meta.lod.node, materialFor) : null;
            proto = { name: node, shape, low, block: obstacleRadius(node, shape.box, meta), sets: [], capacity: 0, scale: 1, full: null, far: null, dirty: true };
            this.protos.push(proto);
          } else this.problems.push(`${entryKey}: prototype node "${node}" not found`);
        } catch (err) {
          this.problems.push(`${entryKey}: ${err.message}`);
        }
        byKey.set(`${file}|${node}`, proto);
      }
      if (!proto) continue;

      const layerName = entry.layer || 'objects';
      let layer = this.layers.get(layerName);
      if (!layer) {
        // `visible` is what is drawn (and what the walker collides with): what the visitor
        // asked for (`wanted`), unless the model layer that scattered these objects is hidden
        layer = { name: layerName, label: titleCase(layerName), visible: true, wanted: true, suppressed: false, sets: [], count: 0, triangles: 0 };
        this.layers.set(layerName, layer);
      }
      const when = typeof entry.when === 'string' && WHEN.has(entry.when.toLowerCase()) ? entry.when.toLowerCase() : 'always';

      // Instances in ground-cell order. Inside a cell they are ordered by a hash, so that the
      // first few of them are a fair sample of the cell: a day crowd thins evenly at dusk.
      const n = transforms.length;
      const order = new Uint32Array(n);
      const cellOf = new Int32Array(n);
      const rank = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        order[i] = i;
        cellOf[i] = (Math.floor(transforms[i][0] / CELL) + 32768) * 65536 + (Math.floor(transforms[i][1] / CELL) + 32768);
        rank[i] = hash01(i * 31 + 17);
      }
      order.sort((a, b) => cellOf[a] - cellOf[b] || rank[a] - rank[b]);
      const kind = this.kinds.get(kindOf(node));
      kind.count += n;
      const set = {
        layer, when, proto, kind, count: n, active: true,
        matrices: new Float32Array(n * 16),
        colors: proto.shape.parts.some((part) => leafy(part.material)) ? new Float32Array(n * 3) : null,
        ranks: when === 'always' ? null : new Float32Array(n),
        cells: [],
      };
      let cell = null;
      for (let k = 0; k < n; k++) {
        const i = order[k];
        const t = transforms[i];
        const scale = Number.isFinite(t[4]) && t[4] > 0 ? t[4] : 1;
        dummy.position.set(t[0], t[2], -t[1]);
        dummy.rotation.set(0, Number.isFinite(t[3]) ? t[3] : 0, 0);      // rotation about project z is rotation about three.js y
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        dummy.matrix.toArray(set.matrices, k * 16);
        if (set.colors) {
          const v = 0.82 + 0.3 * hash01(i * 7 + 3);
          set.colors.set([v * (0.96 + 0.1 * hash01(i * 13 + 1)), v, v * 0.94], k * 3);
        }
        if (set.ranks) set.ranks[k] = rank[i];
        if (!cell || cell.id !== cellOf[i]) {
          cell = { id: cellOf[i], start: k, count: 0, box: new THREE.Box3(), center: new THREE.Vector3(), radius: 0, scale: 0, state: 0, shown: 0 };
          set.cells.push(cell);
        }
        cell.count++;
        cell.box.expandByPoint(dummy.position);
        cell.scale = Math.max(cell.scale, scale);
        if (proto.block !== null) {
          const key = `${Math.floor(t[0] / OBSTACLE_CELL)},${Math.floor(-t[1] / OBSTACLE_CELL)}`;
          let list = this.obstacles.cells.get(key);
          if (!list) { list = []; this.obstacles.cells.set(key, list); }
          list.push({ x: t[0], z: -t[1], r: proto.block * scale, y0: t[2] + proto.shape.box.min.y * scale, y1: t[2] + proto.shape.box.max.y * scale, set });
        }
      }
      for (const c of set.cells) {
        c.box.getCenter(c.center);
        c.radius = c.box.getSize(new THREE.Vector3()).length() / 2 + proto.shape.radius * c.scale;
        proto.scale = Math.max(proto.scale, c.scale);
      }
      proto.sets.push(set);
      proto.capacity += n;
      layer.sets.push(set);
      this.sets.push(set);
      const tris = proto.shape.triangles * n;
      layer.count += n;
      layer.triangles += tris;
      this.count += n;
      this.triangles += tris;
    }
    for (const proto of this.protos) {
      proto.full = new Batch(proto.shape, proto.capacity, this.root);
      proto.far = proto.low ? new Batch(proto.low, proto.capacity, this.root) : null;
      const box = proto.shape.box;
      proto.range = clamp(Math.max(box.max.y - box.min.y, box.max.x - box.min.x, box.max.z - box.min.z) * RANGE_PER_SIZE, 150, 1500);
      proto.lodAt = clamp(proto.shape.radius * LOD_PER_RADIUS, LOD_MIN, LOD_NEAR);
      // the whole landscape keeps its trees and tents when seen from high up; small things do not
      proto.lofty = clamp((proto.shape.radius - 2) / 2, 0, 1);
    }
    this._activate();
    this._lastKey = '';
    this.emit('built');
  }

  /** The visitor's own switch for a set of scattered objects. */
  setVisible(name, on) {
    const layer = this.layers.get(name);
    if (!layer) return;
    layer.wanted = Boolean(on);
    this._resolve(layer);
  }

  /**
   * Hides a set of scattered objects along with the model layer that owns it, whatever the
   * visitor's own switch says; the switch takes effect again when the layer comes back.
   */
  setSuppressed(name, on) {
    const layer = this.layers.get(name);
    if (!layer) return;
    layer.suppressed = Boolean(on);
    this._resolve(layer);
  }

  _resolve(layer) {
    const visible = layer.wanted && !layer.suppressed;
    if (layer.visible === visible) return;
    layer.visible = visible;
    this._activate();
    this._lastKey = '';
  }

  /** The visitor's switch for one kind of scattered object (people, plants, things) in every layer. */
  setKindVisible(name, on) {
    const kind = this.kinds.get(name);
    if (!kind || kind.wanted === Boolean(on)) return;
    kind.wanted = Boolean(on);
    this._activate();
    this._lastKey = '';
  }

  /** The share of a set's instances that is out at this hour: 1 for those that are always there. */
  _share(set) {
    return set.when === 'day' ? this._dayShare : set.when === 'night' ? 1 - this._dayShare : 1;
  }

  /** What a walker can bump into: the sets on show (a crowd that has mostly gone home is not in the way). */
  _activate() {
    for (const set of this.sets) set.active = set.layer.visible && set.kind.wanted && this._share(set) >= 0.5;
  }

  /**
   * Puts on show the instances within draw distance, in full or low detail. `altitude` (camera
   * height above ground) widens the range of the larger things, so that the whole landscape
   * keeps its trees when seen from high up. `night` (0 by day, 1 after dark) sends the "day"
   * instances home and brings the "night" ones out, a few at a time as the light goes.
   * Returns true when what is drawn changed.
   */
  update(camera, altitude, rangeScale, night = 0) {
    const p = camera.position;
    // a narrower field of view magnifies: things are worth drawing, and in detail, from further off
    const view = WALK_TAN / Math.tan((camera.fov * DEG) / 2);
    const dayShare = 1 - smoothstep(0.05, 0.95, clamp(night, 0, 1));
    // The cells in view: those inside a cone drawn round the field of view (wider where the
    // picture is slid aside for a caption card), with a margin for the turn before the next look.
    const f = camera.getWorldDirection(_forward);
    const window_ = camera.view && camera.view.enabled ? camera.view : null;
    const spreadX = window_ ? 1 + (2 * Math.abs(window_.offsetX)) / window_.fullWidth : 1;
    const spreadY = window_ ? 1 + (2 * Math.abs(window_.offsetY)) / window_.fullHeight : 1;
    const cone = Math.atan(Math.tan((camera.fov * DEG) / 2) * Math.hypot(spreadY, camera.aspect * spreadX)) + VIEW_MARGIN;
    const turn = `${Math.round(Math.atan2(f.x, f.z) / DEG / TURN_STEP)},${Math.round(Math.asin(clamp(f.y, -1, 1)) / DEG / TURN_STEP)},${Math.round(cone / DEG / 2)}`;
    const key = `${Math.round(p.x / 8)},${Math.round(p.y / 8)},${Math.round(p.z / 8)},${rangeScale},${Math.round(view * 16)},${Math.ceil(dayShare * 200)}${dayShare >= 1 ? 'd' : ''},${turn}`;
    if (key === this._lastKey) return false;
    this._lastKey = key;
    if (dayShare !== this._dayShare) { this._dayShare = dayShare; this._activate(); }
    const extra = Math.max(0, altitude) * 3;
    // The cells in view: those that touch the camera's own frustum (its four sides: how far is
    // the range's business), with a margin for the turn before the next look. A cone drawn
    // round the field of view takes in a third as much again at the corners.
    camera.updateMatrixWorld();
    _frustum.setFromProjectionMatrix(_viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const sides = _frustum.planes.slice(0, 4);
    const box = this._box;
    let any = false;
    for (const proto of this.protos) {
      const range = proto.range * rangeScale * view + extra * proto.lofty;
      const lodAt = proto.lodAt * rangeScale * view;
      let changed = proto.dirty;
      for (const set of proto.sets) {
        const share = this._share(set);
        const on = set.layer.visible && set.kind.wanted && share > 0;
        for (const cell of set.cells) {
          let state = 0;
          let shown = 0;
          if (on) {
            const dx = cell.center.x - p.x;
            const dy = cell.center.y - p.y;
            const dz = cell.center.z - p.z;
            const far = Math.sqrt(dx * dx + dy * dy + dz * dz);
            const d = far - cell.radius;
            let inView = d < range;
            if (inView && d >= KEEP_NEAR) {
              const reach = -(cell.radius + far * TURN_SLACK + 10);          // (and for the few metres moved before it)
              for (let s = 0; s < 4 && inView; s++) inView = sides[s].distanceToPoint(cell.center) > reach;
            }
            if (inView) {
              state = !proto.far || d < lodAt ? 1 : 2;
              shown = cell.count;
              if (share < 1) {             // those whose turn to leave has not yet come
                shown = 0;
                while (shown < cell.count && set.ranks[cell.start + shown] < share) shown++;
                if (!shown) state = 0;
              }
            }
          }
          if (state !== cell.state || shown !== cell.shown) { cell.state = state; cell.shown = shown; changed = true; }
        }
      }
      if (!changed) continue;
      proto.dirty = false;
      any = true;
      for (const batch of [proto.full, proto.far]) {
        if (!batch) continue;
        const wanted = batch === proto.full ? 1 : 2;
        batch.begin();
        box.makeEmpty();
        for (const set of proto.sets) {
          for (const cell of set.cells) {
            if (cell.state !== wanted) continue;
            batch.add(set, cell.start, cell.shown);
            box.union(cell.box);
          }
        }
        batch.end(box, proto.shape.radius * proto.scale);
      }
    }
    if (any) {
      const drawn = this.drawn;
      drawn.instances = drawn.low = drawn.triangles = drawn.calls = 0;
      for (const proto of this.protos) {
        drawn.instances += proto.full.count + (proto.far ? proto.far.count : 0);
        drawn.triangles += proto.full.count * proto.shape.triangles;
        if (proto.full.count) drawn.calls += proto.full.meshes.length;
        if (proto.far) {
          drawn.low += proto.far.count;
          drawn.triangles += proto.far.count * proto.low.triangles;
          if (proto.far.count) drawn.calls += proto.far.meshes.length;
        }
      }
    }
    return any;
  }
}
