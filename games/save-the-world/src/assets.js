import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

// Scanned textures and sky from Poly Haven (CC0), character from the three.js examples.
export const A = { tex: {}, models: {}, acg: {}, veh: {}, ak: null, sky: null, soldier: null, skySun: new THREE.Vector3(0, 0.4, 1) };

const TEX = ['asphalt_02', 'red_laterite_soil_stones', 'interlocking_concrete_pavers', 'concrete_block_wall', 'concrete_wall_008', 'concrete_floor_worn_001', 'rusty_corrugated_iron', 'wood_table_001',
  'peeling_painted_wall', 'painted_plaster_wall', 'yellow_plaster', 'blue_plaster_weathered', 'red_plaster_weathered', 'beige_wall_001', 'worn_mossy_plasterwall', 'white_plaster_rough_01', 'damaged_plaster',
  'painted_metal_shutter', 'rusty_metal_shutter', 'worn_shutter', 'rusted_shutter', 'container_side', 'box_profile_metal_sheet', 'dirty_concrete'];
// realistic props (Poly Haven, CC0)
const MODELS = ['plastic_monobloc_chair_01', 'portable_generator', 'plastic_jerrycan', 'old_tyre', 'concrete_road_barrier', 'plastic_crate_01', 'plastic_crate_02', 'trashbag', 'barrel_03', 'metal_trash_can',
  'cardboard_box_01', 'covered_car', 'utility_box_01', 'power_box_01', 'wooden_crate_02', 'plastic_bottle_gallon'];
// decals and tower fronts (ambientCG, CC0): name -> maps to load
const ACG = { Door001: ['Color', 'Opacity', 'NormalGL', 'Roughness'], ManholeCover007: ['Color', 'Opacity', 'NormalGL', 'Roughness'],
  Facade006: ['Color', 'NormalGL', 'Roughness', 'Metalness'], Facade001: ['Color', 'NormalGL', 'Roughness', 'Metalness'], Facade018A: ['Color', 'NormalGL', 'Roughness'] };

// vehicles (Sketchfab, CC-BY, credits in CREDITS.md)
const VEH = ['danfo', 'keke', 'camry', 'townbus'];
const vehGlass = new THREE.MeshPhysicalMaterial({ color: 0x0b0f12, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.84, envMapIntensity: 1.6 });

// Direction of the brightest spot in the sky image.
function findSun(t) {
  const { data, width: w, height: h } = t.image;
  let best = -1, bu = 0.5, bv = 0.7;
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
    const i = (y * w + x) * 4;
    const l = THREE.DataUtils.fromHalfFloat(data[i]) + THREE.DataUtils.fromHalfFloat(data[i + 1]) + THREE.DataUtils.fromHalfFloat(data[i + 2]);
    if (l > best) { best = l; bu = (x + 0.5) / w; bv = 1 - (y + 0.5) / h; }
  }
  const phi = (bu - 0.5) * Math.PI * 2, th = (bv - 0.5) * Math.PI;
  return new THREE.Vector3(Math.cos(th) * Math.cos(phi), Math.sin(th), Math.cos(th) * Math.sin(phi));
}

// The first screen is the room, and it needs very little: three wall and floor textures, the sky for
// reflections, the rifle and a few props. Everything else belongs to the street.
const ROOM = { tex: ['concrete_block_wall', 'concrete_wall_008', 'concrete_floor_worn_001'],
  models: ['plastic_monobloc_chair_01', 'wooden_crate_02', 'plastic_jerrycan', 'portable_generator', 'cardboard_box_01', 'barrel_03', 'old_tyre', 'plastic_bottle_gallon'] };

// Three parts, in the order they are needed: 'room' is three textures, so the first screen is up almost at once;
// 'props' is the rifle, the room's props and the sky; 'street' is everything else, loaded while the player is busy in the room.
// The hosted models have their shapes packed small (build-dist.py); the decoder unpacks them. Plain models load the same way.
const gltf = () => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

export async function loadAssets(onProgress, part) {
  const room = part === 'room', props = part === 'props', street = part === 'street';
  const texNames = TEX.filter(n => ROOM.tex.includes(n) === room && !props), modelNames = MODELS.filter(n => ROOM.models.includes(n) ? props : street);
  const tl = new THREE.TextureLoader();
  let done = 0; const total = texNames.length * 3 + modelNames.length + (props ? 2 : street ? 1 + Object.keys(ACG).length + VEH.length : 0);
  const tick = () => onProgress && onProgress(++done / total);
  const small = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 820; // a phone: half-size textures, a quarter of the memory
  const half = t => { const c = document.createElement('canvas'); c.width = Math.max(1, t.image.width >> 1); c.height = Math.max(1, t.image.height >> 1); c.getContext('2d').drawImage(t.image, 0, 0, c.width, c.height); t.image = c; t.needsUpdate = true; };
  // the same for the textures inside the models: nothing wider than 512 on a phone
  const shrunk = new Set();
  const shrink = root => { if (small) root.traverse(o => { if (!o.isMesh) return; for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap']) { const t = o.material[k]; if (!t || !t.image || shrunk.has(t)) continue; shrunk.add(t); while (t.image.width > 512) half(t); } }); };
  const loadT = (url, srgb) => tl.loadAsync(url).then(t => {
    if (small) half(t);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; tick(); return t;
  });
  const jobs = texNames.map(n => Promise.all([loadT(`assets/ph/${n}_diff.jpg`, true), loadT(`assets/ph/${n}_nor.jpg`), loadT(`assets/ph/${n}_rough.jpg`)])
    .then(([map, normalMap, roughnessMap]) => { A.tex[n] = { map, normalMap, roughnessMap }; }));
  if (props) jobs.push(new RGBELoader().loadAsync('assets/ph/sky_2k.hdr').then(t => {
    t.mapping = THREE.EquirectangularReflectionMapping; A.sky = t; A.skySun.copy(findSun(t)); tick();
  }));
  if (street) jobs.push(gltf().loadAsync('assets/models/Soldier.glb').then(g => { A.soldier = g; tick(); }));
  for (const n of modelNames) jobs.push(gltf().loadAsync(`assets/models/${n}/${n}.gltf`).then(g => {
    g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    g.scene.userData.box = new THREE.Box3().setFromObject(g.scene);
    shrink(g.scene); A.models[n] = g.scene; tick();
  }));
  if (street) for (const n of VEH) jobs.push(gltf().loadAsync(`assets/sf/${n}/scene.gltf`).then(g => {
    g.scene.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = true; o.receiveShadow = true;
      const m = o.material;
      if (m.transmission > 0 || /^(glass|vidrios)$/i.test(m.name)) { o.material = vehGlass; o.castShadow = false; } // one cheap tinted glass for all
      else if (m.transparent) { m.transparent = false; m.alphaTest = 0.5; m.depthWrite = true; }
    });
    shrink(g.scene); A.veh[n] = g.scene; tick();
  }));
  // first-person rifle with arms (Sketchfab, CC-BY); its firing animation is stored as shape keys
  if (props) jobs.push(gltf().loadAsync('assets/sf/ak/scene.gltf').then(g => { shrink(g.scene); A.ak = g; tick(); }));
  if (street) for (const [n, maps] of Object.entries(ACG)) jobs.push(Promise.all(maps.map(m => tl.loadAsync(`assets/acg/${n}/${n}_1K-JPG_${m}.jpg`).then(t => {
    if (m === 'Color') t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
  }))).then(ts => { A.acg[n] = Object.fromEntries(maps.map((m, i) => [m, ts[i]])); tick(); }));
  await Promise.all(jobs);
}

// A material from a scanned texture, tiled rx by ry across the mesh UVs.
export function pbr(name, rx = 1, ry = 1, extra = {}) {
  const s = A.tex[name];
  const c = t => { const k = t.clone(); k.repeat.set(rx, ry); k.needsUpdate = true; return k; };
  return new THREE.MeshStandardMaterial({ map: c(s.map), normalMap: c(s.normalMap), roughnessMap: c(s.roughnessMap), roughness: 1, ...extra });
}

// Same, but the texture is laid out in world metres, so batched boxes of any
// size share one seamless surface. `size` is how many metres one tile covers.
export function pbrWorld(name, size, extra = {}) {
  const s = A.tex[name];
  const m = new THREE.MeshStandardMaterial({ map: s.map, normalMap: s.normalMap, roughnessMap: s.roughnessMap, roughness: 1, ...extra });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 wuvP = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        wuvP = instanceMatrix * wuvP;
      #endif
      wuvP = modelMatrix * wuvP;
      vec3 wuvA = abs(objectNormal);
      vec2 wuv = (wuvA.y > 0.5 ? wuvP.xz : (wuvA.x > 0.5 ? wuvP.zy : wuvP.xy)) * ${(1 / size).toFixed(5)};
      #ifdef USE_MAP
        vMapUv = wuv;
      #endif
      #ifdef USE_NORMALMAP
        vNormalMapUv = wuv;
      #endif
      #ifdef USE_ROUGHNESSMAP
        vRoughnessMapUv = wuv;
      #endif`);
  };
  m.customProgramCacheKey = () => 'wuv' + size;
  return m;
}
