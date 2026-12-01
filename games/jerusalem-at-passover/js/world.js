// The static model: one group per manifest layer, batched for the GPU, with visibility and
// "show conjectural" tinting.
import * as THREE from 'three';
import { CELL, rebatch, splitByCell } from './batch.js';
import { addCoverPatch, castsCover } from './cover.js';
import { addShaderPatch } from './shader.js';
import { DetailLod, buildTerrainTiles, orderBySize } from './lod.js';
import { createWaterMaterial } from './water.js';
import { Emitter, titleCase } from './util.js';

const TEXTURE_SLOTS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap'];
// three.js's own normal-map code with the stone grain added to the tangent-space normal
const MICRO_NORMAL_CHUNK = THREE.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;', `mapN.xy *= normalScale;
  {
    float microFade = uMicroStrength * (1.0 - smoothstep(2.5, 9.0, length(vViewPosition)));
    if (microFade > 0.001) mapN.xy += (texture2D(uMicroNormal, vNormalMapUv * uMicroScale).xy * 2.0 - 1.0) * microFade;
  }`);
const TINT = new THREE.Color(0xa67cf0);
const TINT_EMISSIVE = new THREE.Color(0x3a2170);

/**
 * The material of the ground. The terrain layer is drawn with it, and so is any mesh of another
 * layer that restores the ground where the terrain had to be cut away more widely than the
 * thing built there (the rim of a pool, the lip of a quarry): such a patch shows the baked
 * ground map of the spot it lies on and is, to a visitor, simply the ground.
 */
export const isGroundMaterial = (material) => Boolean(material) && material.name === 'terrain';

/**
 * The manifest's layer entries with their optional display keys made definite, in the order
 * the Layers panel shows them:
 *   "default_visible" (bool, default true)   whether the layer is shown to begin with
 *   "variant_group"   (string or null)       layers sharing a group are alternatives: exactly one
 *                                            of them is shown at a time
 *   "description"     (string)               a line of secondary text under the label
 *   "order"           (number)               sorts the panel; entries without one keep the
 *                                            manifest's order, after those that have one
 * Each entry gains `visible` (the starting state, with one member of every group chosen) and
 * `group` (the variant group, or null where a group has a single member and so is not one).
 */
/** A layer's name where it stands alone: a variant is named with its group ("Stepped street: complete"). */
export function layerTitle(label, group) {
  if (!group) return label;
  const head = titleCase(group);
  // (a label that already begins with the group's name is not given it twice)
  if (label.toLowerCase().startsWith(head.toLowerCase().split(' ')[0])) return label;
  // (a label that opens with a name keeps its capital: "Kidron pillar: Absalom's Pillar ...")
  const named = /^\S+['’]s\b/.test(label) || /^\S+\s+[A-Z]/.test(label);
  return `${head}: ${named ? label : label.charAt(0).toLowerCase() + label.slice(1)}`;
}

export function planLayers(list) {
  const plan = [];
  (Array.isArray(list) ? list : []).forEach((l, index) => {
    if (!l || typeof l.name !== 'string' || !l.name) return;
    plan.push({
      ...l,
      label: l.label ? String(l.label) : titleCase(l.name),
      description: typeof l.description === 'string' ? l.description.trim() : '',
      order: Number.isFinite(l.order) ? l.order : null,
      index,
      group: typeof l.variant_group === 'string' && l.variant_group.trim() ? l.variant_group.trim() : null,
      visible: l.default_visible !== false,
    });
  });
  plan.sort((a, b) => (a.order === null) - (b.order === null) || (a.order ?? 0) - (b.order ?? 0) || a.index - b.index);
  const groups = new Map();
  for (const l of plan) {
    if (!l.group || !l.file) { l.group = null; continue; }
    if (!groups.has(l.group)) groups.set(l.group, []);
    groups.get(l.group).push(l);
  }
  for (const members of groups.values()) {
    if (members.length < 2) { members[0].group = null; continue; }
    // the one the data marks as shown; failing that the first not marked as hidden; else the first
    const chosen = members.find((m) => m.default_visible === true) || members.find((m) => m.default_visible !== false) || members[0];
    for (const m of members) m.visible = m === chosen;
  }
  return plan;
}

export class World extends Emitter {
  constructor(scene, renderer) {
    super();
    this.root = new THREE.Group();
    this.root.name = 'layers';
    this.root.matrixAutoUpdate = false;
    scene.add(this.root);
    this.layers = new Map();
    this.maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    this.anisotropy = 8;
    this.tintOn = false;
    this._materials = new Map();     // material name (or uuid if unnamed) -> the one shared material
    this._tinted = new Map();        // processed material uuid -> tinted clone
    this._instanced = new Map();     // shared material uuid -> its copy for instanced meshes
    this._liveTextures = new Set();  // textures of the shared materials
    this._duplicates = new Set();    // same-named materials from later files, to be freed
    this.featureIds = new Set();     // spec feature ids carried by the loaded geometry
    this.featureLayers = new Map();  // feature id -> names of the layers whose geometry carries it
    this._micro = null;              // close-range stone grain, once its texture has loaded
    this._detail = null;             // close-range ground detail, once its textures have loaded
    this.hasWater = false;
    this.lod = new DetailLod();      // what of each batch is worth drawing from where the camera is (see lod.js)
    this.terrainGrid = null;         // the Heightmap, when the terrain layer is its grid: the ground is then drawn in tiles
  }

  /**
   * The batches of a layer. The terrain, when it is the heightmap's own grid, is cut into
   * tiles that can be drawn coarsely from afar; every other batch has its triangles sorted so
   * that its smallest features can be left out at a distance.
   */
  _pieces(meta, gltf) {
    if (meta.name === 'terrain' && this.terrainGrid) {
      const whole = rebatch(gltf.scene, 1e7);
      if (whole.length === 1) {
        const tiles = buildTerrainTiles(whole[0].geometry, this.terrainGrid);
        if (tiles) {
          whole[0].geometry.dispose();
          return tiles.map((geometry) => ({ ...whole[0], geometry, triangles: geometry.userData.lod.triangles }));
        }
      }
      // not the grid after all: ground cells, as before
      return whole.flatMap((piece) => splitByCell(piece.geometry, CELL * 2).map((part) => {
        part.geometry.computeBoundingBox();
        part.geometry.computeBoundingSphere();
        return { ...piece, geometry: part.geometry, triangles: part.geometry.index.count / 3 };
      }));
    }
    const pieces = rebatch(gltf.scene);
    for (const piece of pieces) if (!/water/i.test(piece.material.name || '')) orderBySize(piece.geometry);
    return pieces;
  }

  /** Adds a loaded glTF as a layer. `meta` is the manifest entry (or its planLayers() form). */
  addLayer(meta, gltf) {
    const group = new THREE.Group();
    group.name = meta.name;
    group.matrixAutoUpdate = false;
    const visible = meta.visible !== undefined ? Boolean(meta.visible) : meta.default_visible !== false;
    group.visible = visible;
    const layerConjectural = Boolean(meta.conjectural);
    const meshes = [];
    let triangles = 0;
    let conjecturalTriangles = 0;
    gltf.scene.traverse((o) => {
      const id = o.userData && o.userData.feature_id;
      if (typeof id !== 'string' || !id) return;
      this.featureIds.add(id);
      if (!this.featureLayers.has(id)) this.featureLayers.set(id, new Set());
      this.featureLayers.get(id).add(meta.name);
    });
    for (const piece of this._pieces(meta, gltf)) {
      const material = this._material(piece.material);
      const isWater = material.name === 'water';
      const mesh = new THREE.Mesh(piece.geometry, material);
      mesh.matrixAutoUpdate = false;
      mesh.castShadow = !isWater;
      mesh.receiveShadow = true;
      mesh.userData = {
        layer: meta.name,
        water: isWater,
        // a patch of restored ground in a layer of buildings: walked on and mapped as ground
        ground: meta.name !== 'terrain' && isGroundMaterial(material),
        conjectural: layerConjectural || piece.conjectural,
        baseMaterial: material,
        triangles: piece.triangles,
      };
      if (mesh.userData.conjectural) conjecturalTriangles += piece.triangles;
      triangles += piece.triangles;
      if (isWater) { this.hasWater = true; mesh.renderOrder = 1; } else castsCover(mesh);      // (see cover.js: what the sky cannot see past)
      group.add(mesh);
      meshes.push(mesh);
      this.lod.add(mesh);
    }
    const layer = {
      name: meta.name,
      label: meta.label || titleCase(meta.name),
      title: layerTitle(meta.label || titleCase(meta.name), meta.group || null),
      conjectural: layerConjectural,
      hasConjectural: conjecturalTriangles > 0,
      isTerrain: meta.name === 'terrain',
      variantGroup: meta.group || null,
      group, meshes, triangles, visible,
    };
    this._freeDuplicates();
    this.layers.set(meta.name, layer);
    this.root.add(group);
    if (this.tintOn) this._applyTint(layer);
    this.emit('layer', layer);
    return layer;
  }

  /**
   * The material to draw with. Every glb embeds its own copy of the library materials it
   * uses, so the first material of a given name is shared by all later layers and prototypes;
   * the later copies and their textures are dropped before they reach the GPU.
   */
  _material(source) {
    const key = source.name || source.uuid;
    let m = this._materials.get(key);
    if (m) {
      if (m !== source && m.userData.source !== source) this._duplicates.add(source);
      return m;
    }
    if (/water/i.test(source.name || '')) {
      m = createWaterMaterial(source);
      m.userData.source = source;
      addCoverPatch(m);
    } else {
      m = source;
      for (const slot of TEXTURE_SLOTS) {
        if (!m[slot]) continue;
        m[slot].anisotropy = Math.min(this.maxAnisotropy, this.anisotropy);
        this._liveTextures.add(m[slot]);
      }
      // Single-sided sheets (the terrain above all) show no back face to the light, so the
      // default back-face shadow pass would leave them casting nothing.
      m.shadowSide = THREE.DoubleSide;
      this._applyMicro(m);
      this._applyDetail(m);
      addCoverPatch(m);
    }
    this._materials.set(key, m);
    return m;
  }

  /** The shared material for a prototype's material (scattered objects). */
  sharedMaterial(source) {
    const m = this._material(source);
    this._freeDuplicates();
    return m;
  }

  /**
   * The material scattered objects are drawn with: a copy of the shared one (same textures,
   * same compiled program), kept for instanced meshes alone. One material object drawn by both
   * an instanced mesh and a plain one makes the renderer look its program up again at every
   * change from the one kind to the other, hundreds of times a frame: that was a millisecond
   * and more of every frame.
   */
  instanceMaterial(source) {
    const base = this.sharedMaterial(source);
    if (!base.isMeshStandardMaterial) return base;
    let m = this._instanced.get(base.uuid);
    if (!m) {
      m = base.clone();
      m.name = base.name;
      // (a copy does not carry the base's shader additions: see _tintedMaterial)
      m.userData = { tintOf: base };
      this._applyMicro(m);
      this._applyDetail(m);
      addCoverPatch(m);
      this._instanced.set(base.uuid, m);
    }
    return m;
  }

  _freeDuplicates() {
    for (const source of this._duplicates) {
      for (const slot of TEXTURE_SLOTS) {
        const tex = source[slot];
        if (!tex || this._liveTextures.has(tex)) continue;
        const image = tex.source && tex.source.data;
        tex.dispose();
        if (image && typeof image.close === 'function') image.close();
      }
      source.dispose();
    }
    this._duplicates.clear();
  }

  /**
   * Optional close-range stone grain (manifest key "micro_detail"): a tangent-space normal
   * map blended into the listed materials within a few metres of the camera.
   *   { "normal": "textures/n.jpg", "tile_m": [1.5, 1.5], "strength": 0.35, "materials": [names] }
   * It repeats every `tile_m` metres of surface, so each material's own UV is scaled by its
   * tile size (from the manifest's "materials" table) over this one.
   */
  async setMicroDetail(spec, table, urlOf) {
    if (!spec || typeof spec !== 'object' || !spec.normal || !Array.isArray(spec.materials) || !table) return;
    let texture;
    try { texture = await new THREE.TextureLoader().loadAsync(urlOf(spec.normal)); } catch { return; }
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.colorSpace = THREE.NoColorSpace;
    texture.anisotropy = Math.min(this.maxAnisotropy, 4);
    const tile = Array.isArray(spec.tile_m) ? spec.tile_m : [spec.tile_m || 1.5, spec.tile_m || 1.5];
    this._micro = { texture, tile, strength: Number.isFinite(spec.strength) ? spec.strength : 0.35, names: new Set(spec.materials), table };
    for (const m of [...this._materials.values(), ...this._tinted.values(), ...this._instanced.values()]) this._applyMicro(m);
  }

  _applyMicro(m) {
    const micro = this._micro;
    const name = m.userData.tintOf ? m.userData.tintOf.name : m.name;
    if (!micro || !micro.names.has(name) || isGroundMaterial(m) || !m.isMeshStandardMaterial || !m.normalMap || m.userData.micro) return;
    const own = micro.table[name] && micro.table[name].tile_m;
    if (!Array.isArray(own) || !(own[0] > 0) || !(own[1] > 0) || !(micro.tile[0] > 0) || !(micro.tile[1] > 0)) return;
    m.userData.micro = true;
    const uniforms = {
      uMicroNormal: { value: micro.texture },
      uMicroScale: { value: new THREE.Vector2(own[0] / micro.tile[0], own[1] / micro.tile[1]) },
      uMicroStrength: { value: micro.strength },
    };
    addShaderPatch(m, 'jfw-micro-grain', (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D uMicroNormal; uniform vec2 uMicroScale; uniform float uMicroStrength;')
        .replace('#include <normal_fragment_maps>', MICRO_NORMAL_CHUNK);
    });
  }

  /**
   * Optional close-up ground detail (manifest key "terrain_detail"): a tiling grey albedo and
   * normal map laid over the ground every `tile_m` metres of world x/y, fading with distance.
   *   { "albedo": "textures/a.jpg", "normal": "textures/n.jpg", "tile_m": [8, 8], "strength": 0.6,
   *     "normal_strength": 0.25 }
   * The albedo is data, not colour: read raw, neutral at 0.5, and overlaid on the square root
   * of the ground's linear colour, the result squared, mixed in by `strength`.
   * It goes on the ground material (see isGroundMaterial) wherever that is used: the terrain
   * layer and the patches of restored ground in any other layer, whichever loads first.
   */
  async applyTerrainDetail(detail, urlOf, extent = null) {
    if (!detail || typeof detail !== 'object') return;
    const loader = new THREE.TextureLoader();
    const load = async (file) => {
      if (!file) return null;
      try {
        const tex = await loader.loadAsync(urlOf(file));
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.colorSpace = THREE.NoColorSpace;
        tex.anisotropy = Math.min(this.maxAnisotropy, 8);
        return tex;
      } catch { return null; }
    };
    const [albedo, normal] = await Promise.all([load(detail.albedo), load(detail.normal)]);
    if (!albedo && !normal) return;
    const tile = Array.isArray(detail.tile_m) ? detail.tile_m : [detail.tile_m || 8, detail.tile_m || 8];
    this._detail = {
      albedo: Boolean(albedo),
      normal: Boolean(normal),
      uniforms: {
        uDetailMap: { value: albedo },
        uDetailNormal: { value: normal },
        uDetailTile: { value: new THREE.Vector2(tile[0] || 8, tile[1] || tile[0] || 8) },
        uDetailStrength: { value: Number.isFinite(detail.strength) ? detail.strength : 0.8 },
        uDetailNormalStrength: { value: Number.isFinite(detail.normal_strength) ? detail.normal_strength : (Number.isFinite(detail.strength) ? detail.strength : 0.8) },
        // the edge of the model in three.js x and z (see edgeBlend in the shader)
        uEdgeBox: { value: extent ? new THREE.Vector4(extent.x0, -extent.y1, extent.x1, -extent.y0) : new THREE.Vector4(-1e9, -1e9, 1e9, 1e9) },
      },
    };
    for (const m of [...this._materials.values(), ...this._tinted.values(), ...this._instanced.values()]) this._applyDetail(m);
    this.emit('detail');
  }

  _applyDetail(m) {
    const detail = this._detail;
    if (!detail || !m.isMeshStandardMaterial || m.userData.detail) return;
    if (!isGroundMaterial(m) && !isGroundMaterial(m.userData.tintOf)) return;
    m.userData.detail = true;
    const { uniforms, albedo, normal } = detail;
    m.defines = { ...(m.defines || {}), ...(albedo ? { DETAIL_ALBEDO: 1 } : {}), ...(normal ? { DETAIL_NORMAL: 1 } : {}) };
    addShaderPatch(m, `jfw-terrain-detail-${albedo ? 1 : 0}${normal ? 1 : 0}`, (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vDetailPos;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvDetailPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          varying vec3 vDetailPos;
          uniform sampler2D uDetailMap; uniform sampler2D uDetailNormal; uniform vec2 uDetailTile; uniform float uDetailStrength; uniform float uDetailNormalStrength;
          uniform vec4 uEdgeBox;
          float detailFade() { return 1.0 - smoothstep(90.0, 520.0, distance(vDetailPos, cameraPosition)); }
          // 1 at the edge of the model, 0 from 160 m inside it: there the ground gives up its
          // detail for its own broad colours, which is what the land drawn beyond the edge
          // carries on with (seen from far off the model was a hard-edged rectangle)
          float edgeBlend() {
            float d = min(min(vDetailPos.x - uEdgeBox.x, uEdgeBox.z - vDetailPos.x), min(vDetailPos.z - uEdgeBox.y, uEdgeBox.w - vDetailPos.z));
            return 1.0 - smoothstep(0.0, 160.0, d);
          }`)
        .replace('#include <map_fragment>', `#include <map_fragment>
          #ifdef USE_MAP
          {
            float e = edgeBlend();
            if (e > 0.0) diffuseColor.rgb = mix(diffuseColor.rgb, diffuse * textureLod(map, vMapUv, 6.5).rgb, e * 0.9);
          }
          #endif`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          #ifdef DETAIL_ALBEDO
          {
            // overlay blend, done on roughly display-encoded values and converted back
            vec3 d = texture2D(uDetailMap, vec2(vDetailPos.x, -vDetailPos.z) / uDetailTile).rgb;
            vec3 b = sqrt(max(diffuseColor.rgb, 0.0));
            vec3 o = mix(2.0 * b * d, 1.0 - 2.0 * (1.0 - b) * (1.0 - d), step(0.5, b));
            diffuseColor.rgb = mix(diffuseColor.rgb, o * o, uDetailStrength * detailFade() * (1.0 - edgeBlend()));
          }
          #endif`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          #ifdef DETAIL_NORMAL
          {
            vec3 dn = texture2D(uDetailNormal, vec2(vDetailPos.x, -vDetailPos.z) / uDetailTile).xyz * 2.0 - 1.0;
            // tangent space of the ground: +x east, +y north (three.js -z)
            normal = normalize(normal + (viewMatrix * vec4(dn.x, 0.0, -dn.y, 0.0)).xyz * uDetailNormalStrength * detailFade());
          }
          #endif`);
    });
  }

  setAnisotropy(value) {
    this.anisotropy = value;
    for (const m of this._materials.values()) {
      for (const key of TEXTURE_SLOTS) {
        if (m[key] && m[key].anisotropy !== Math.min(this.maxAnisotropy, value)) {
          m[key].anisotropy = Math.min(this.maxAnisotropy, value);
          m[key].needsUpdate = true;
        }
      }
    }
  }

  setVisible(name, on) {
    const layer = this.layers.get(name);
    if (!layer || layer.visible === on) return;
    layer.visible = on;
    layer.group.visible = on;
    this.emit('visibility', layer);
  }

  /**
   * Shows one layer of a variant group and hides the others. Returns the names of the layers
   * whose visibility changed.
   */
  setVariant(group, name) {
    const changed = [];
    if (!this.layers.has(name) || this.layers.get(name).variantGroup !== group) return changed;
    for (const layer of this.layers.values()) {
      if (layer.variantGroup !== group || layer.visible === (layer.name === name)) continue;
      this.setVisible(layer.name, layer.name === name);
      changed.push(layer.name);
    }
    return changed;
  }

  /**
   * The layer that hides a spec feature: set when every layer whose geometry carries the
   * feature's id is switched off. Null when the feature is on show, or is in no layer at all.
   */
  hiddenLayerOf(featureId) {
    const names = this.featureLayers.get(featureId);
    if (!names) return null;
    let hidden = null;
    for (const name of names) {
      const layer = this.layers.get(name);
      if (!layer) continue;
      if (layer.visible) return null;
      hidden = hidden || layer;
    }
    return hidden;
  }

  /**
   * The switched-off layers that hold part of a spec feature while the rest of it is on show
   * in another layer (the crosses of a place whose rock stands in the main layer). Variants
   * are left out: of those one is always off.
   */
  offLayersOf(featureId) {
    const names = this.featureLayers.get(featureId);
    if (!names || names.size < 2) return [];
    const layers = [...names].map((name) => this.layers.get(name)).filter(Boolean);
    if (!layers.some((l) => l.visible)) return [];
    return layers.filter((l) => !l.visible && !l.variantGroup);
  }

  /** Tints everything flagged conjectural (by layer or by mesh extras). */
  setConjecturalTint(on) {
    if (this.tintOn === on) return;
    this.tintOn = on;
    for (const layer of this.layers.values()) this._applyTint(layer);
    this.emit('tint', on);
  }

  _applyTint(layer) {
    for (const mesh of layer.meshes) {
      if (!mesh.userData.conjectural || mesh.userData.water) continue;
      mesh.material = this.tintOn ? this._tintedMaterial(mesh.userData.baseMaterial) : mesh.userData.baseMaterial;
    }
  }

  _tintedMaterial(base) {
    let t = this._tinted.get(base.uuid);
    if (!t) {
      t = base.clone();
      t.name = `${base.name || 'material'} (conjectural)`;
      if (t.color) t.color.lerp(TINT, 0.62);
      if (t.emissive) { t.emissive.copy(TINT_EMISSIVE); t.emissiveIntensity = 0.55; }
      // a copy does not carry the base's shader additions: give it the stone grain and the
      // ground detail of the material it stands in for
      t.userData = { tintOf: base };
      this._applyMicro(t);
      this._applyDetail(t);
      addCoverPatch(t);
      this._tinted.set(base.uuid, t);
    }
    return t;
  }

  /** Meshes a walker can collide with and stand on: everything visible except terrain and water. */
  collidables() {
    const out = [];
    for (const layer of this.layers.values()) {
      if (layer.isTerrain || !layer.visible) continue;
      for (const mesh of layer.meshes) if (!mesh.userData.water) out.push(mesh);
    }
    return out;
  }

  /** Water surfaces of the visible layers. */
  waterMeshes() {
    const out = [];
    for (const layer of this.layers.values()) {
      if (!layer.visible) continue;
      for (const mesh of layer.meshes) if (mesh.userData.water) out.push(mesh);
    }
    return out;
  }

  /** Visible meshes for picking (double-click to fly). */
  pickables() {
    const out = [];
    for (const layer of this.layers.values()) if (layer.visible) out.push(...layer.meshes);
    return out;
  }

  get triangles() {
    let n = 0;
    for (const layer of this.layers.values()) n += layer.triangles;
    return n;
  }
}
