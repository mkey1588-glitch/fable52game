// The place of the second fight: the Briar Cloister. A square court closed in on all four sides by ruined arcades,
// roofless, under a finger of still water, with a huge low moon behind its east side. The roses have taken it.
//
// It is built from the cathedral's own kit (tools/kit/*.py -> assets/models/arena/*.glb): the cloister was raised by
// the same masons, in the same stone. What is its own (the King's tomb, the briar, the roses) comes from
// tools/kit/cloister.py -> assets/models/arena/cloister.glb, and is placed where that file exists.
//
// The surface is the arena's contract (docs/engine.md, "Arena"), so everything that asks the Drowned Choir a question
// can ask this place the same one.
//
//   src/world/cloister_layout.js   the measurements and what stands where
//   src/world/build.js             placing and merging the kit (shared)
//   src/world/materials.js         stone, floor, foliage (shared)
//   src/world/bounds.js            the play area as bodies meet it (shared)
import * as THREE from 'three';
import { WATER_Y } from '../core/constants.js';
import { Kit, Builder, rng } from './build.js';
import { makeMaterials, TEXTURES } from './materials.js';
import * as bounds from './bounds.js';
import * as L from './cloister_layout.js';

export { WATER_Y };

const M = 'assets/models/arena/';
// The court's floor has no inlaid medallion: the stone textures are the cathedral's, without that one picture.
const { 'arena.inlay': _inlay, ...STONE } = TEXTURES;
export const ASSETS = {
  'arena.bay': M + 'bay.glb',
  'arena.props': M + 'props.glb',
  'arena.cloister': M + 'cloister.glb',
  ...STONE,
};

const MASS = ['ashlar'];          // only the masses throw shadows and stand in the water's mirror (src/world/arena.js says why)
const LEVELS = { T: [2, 2], Td: [2, 1], Tl: [1, 1], A: [1, 1], R: [1, 1], Rb: [1, 1], H: [1, 0], X: [0, 0], _: [0, 0] };       // how high the wall still stands at a bay's two ends (0 nothing, 1 the arcade, 2 the triforium)

/**
 * The briar's look in this court. The kit paints every leaf and petal its own colour (the material takes it as it
 * is); here those colours are made a LITTLE fuller and the petals hold a trace of light of their own: in a court lit
 * from behind by a low moon the roses on the near faces of the piers stand in shadow. (Kept small on purpose: at
 * gain 1.5, saturation 1.35 and own light 0.24 every rose in the court shone, and Kevin found the colour "too much".)
 * And the bloom: the petals of the white roses carry a mask (the colour's alpha), and turn
 * crimson as uFol.w goes from 0 to 1, each in its own time.
 * Returns the uniforms: uFol = gain, saturation, own light, bloom; uFolRed = what a turned petal becomes.
 */
function briarLook(material) {
  const u = { uFol: { value: new THREE.Vector4(1.18, 1.14, 0.06, 0) }, uFolRed: { value: new THREE.Color().setRGB(0.50, 0.016, 0.036) } };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'uniform vec4 uFol;\nuniform vec3 uFolRed;\nvoid main() {')
      .replace('#include <color_fragment>', `#include <color_fragment>
	{
		#ifdef USE_COLOR_ALPHA
			float folMask = vColor.a;
		#else
			float folMask = 0.0;
		#endif
		vec3 fc = diffuseColor.rgb;
		float folWait = fract( fc.r * 91.7 + fc.g * 37.3 ) * 0.7;      // (a petal is painted one colour: its own number)
		float folTurn = folMask * smoothstep( folWait, folWait + 0.3, uFol.w );
		fc = mix( fc, uFolRed * ( 0.5 + 1.0 * dot( fc, vec3( 0.3333 ) ) ), folTurn );
		float fl = dot( fc, vec3( 0.2126, 0.7152, 0.0722 ) );
		diffuseColor.rgb = max( vec3( 0.0 ), mix( vec3( fl ), fc, uFol.y ) ) * uFol.x;
	}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
	{
		float folP = max( diffuseColor.r, dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) );
		totalEmissiveRadiance += diffuseColor.rgb * ( uFol.z * smoothstep( 0.1, 0.55, folP ) );
	}`);
  };
  material.customProgramCacheKey = () => 'cloister-briar';
  material.needsUpdate = true;
  return u;
}

export class Arena {
  constructor(ctx) {
    this.ctx = ctx;
    // ---- the contract
    this.bounds = { ...L.BOUNDS };
    this.colliders = L.COLLIDERS.map((c) => ({ ...c }));
    this.spawn = JSON.parse(JSON.stringify(L.SPAWN));
    this.moonDir = new THREE.Vector3(...L.MOON.dir).normalize();
    this.moon = { ...L.MOON.seen };                                    // the ball the sky draws (src/gfx/env.js, setHall)
    this.window = { x: 0, y: 15, z: -L.HALF, r: 6 };                   // for the picture the image-based light is made from: sky over the low east side
    // how far outside the play area the lens may go (src/cam/camera.js, CAM): the piers stand two metres beyond it on every
    // side and the briar hangs half a metre off them, so it stays well short of both; there is no doorway bay here
    this.lens = { wall: 0.35, wallWest: 0.35, wallEast: 0.35, bay: null };
    // ---- beyond the contract
    this.ledges = [];
    this.waterY = WATER_Y;
    const far = L.HALF + L.WALK + 8;
    this.water = { x0: -far, x1: far, z0: -far, z1: far };
    this.piers = [];                          // { x, z }: the twenty-four piers of the four arcades
    this.swing = [];                          // nothing hangs here
    this.lamps = new Float32Array(0);         // and nothing is lit from a baked lamp
    this.time = 0;

    const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
    const kit = this.kit = new Kit();
    for (const name of ['arena.bay', 'arena.props', 'arena.cloister']) if (ctx.assets.has(name)) kit.add(ctx.assets.gltf(name));
    this.materials = makeMaterials(ctx);
    this.foliage = briarLook(this.materials.foliage);                  // the briar's own look in this court, and the bloom on its roses
    this.group = new THREE.Group(); this.group.name = 'arena';
    // one mesh for each side's masses and one for its mouldings (the camera skips the side behind it); everything
    // small is one mesh for the whole court
    const bucket = (zone, mat, cast, mirror) => {
      if (zone === 'floor' || zone === 'sea' || zone === 'far') return zone;
      if (mat === 'ashlar' || mat === 'plain') return zone;
      return 'all';
    };
    const b = this.builder = new Builder(kit, { bucket, seed: 11, shade: (x, y, z) => this.shade(x, y, z) });
    this.floor(b);
    this.arcades(b);
    this.walks(b);
    this.fallen(b);
    this.rubble(b);
    this.beyond(b);
    this.own(b);
    this.ledges = b.anchored('ledge').map((a) => ({ x: a.pos.x, y: a.pos.y, z: a.pos.z }));
    b.build(this.materials, this.group);
    this.stats = { pieces: b.count, triangles: Math.round(b.triangles), meshes: this.group.children.length };
    this.stats.buildMs = Math.round((typeof performance !== 'undefined' ? performance.now() : 0) - t0);
    ctx.scene.add(this.group);
    if (ctx.params && ctx.params.has('worldstats')) {
      const meshes = {}; let triangles = 0, shadow = 0;
      this.group.traverse((o) => { if (o.isMesh) { const n = o.geometry.index.count / 3; triangles += n; if (o.castShadow) shadow += n; meshes[o.name] = (meshes[o.name] || 0) + n; } });
      fetch('/__shot/world_stats.json', { method: 'POST', body: JSON.stringify({ buildMs: this.stats.buildMs, pieces: b.count, meshes: Object.keys(meshes).length, triangles, shadowCasters: shadow, ledges: this.ledges.length, byMesh: meshes }, null, 1) }).catch(() => {});
    }
  }

  /** The walks behind the arcades lie deeper in shadow than the court. */
  shade(x, y, z) {
    const d = Math.max(Math.abs(x), Math.abs(z));
    return 1 - 0.26 * THREE.MathUtils.smoothstep(d, L.HALF - 0.4, L.HALF + 3) * (1 - THREE.MathUtils.smoothstep(y, 9, 15));
  }

  /** Which side of the court a thing stands on (the merging goes by it): 'e' | 'w' | 'n' | 's', or 'c' in the court. */
  zone(x, z) {
    const m = L.HALF - 3;
    if (Math.abs(x) < m && Math.abs(z) < m) return 'c';
    return Math.abs(z) >= Math.abs(x) ? (z < 0 ? 'e' : 'w') : (x > 0 ? 's' : 'n');
  }

  floor(b) {
    // one sheet of flagstones under the court and its walks (the water lies over it), uvs in metres
    const h = L.HALF + L.WALK + 3, n = 18, I = new THREE.Matrix4();
    const g = new THREE.PlaneGeometry(2 * h, 2 * h, n, n); g.rotateX(-Math.PI / 2);
    const P = g.attributes.position, U = g.attributes.uv;
    for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i), -P.getZ(i));
    b.addGeometry(g, I, { mat: 'floor', zone: 'floor', cast: false, shade: false, mirror: false });      // (under the water: never in its mirror)
    // beyond the outer walls the sea has taken the rest of the abbey: one dark sheet, out to where the air hides it
    const far = 420, y = -0.05;
    const slab = (ax, az, bx, bz) => { const q = new THREE.PlaneGeometry(bx - ax, bz - az, 1, 1); q.rotateX(-Math.PI / 2); q.translate((ax + bx) / 2, y, (az + bz) / 2); b.addGeometry(q, I, { mat: 'sea', zone: 'sea', cast: false, receive: false, shade: false, mirror: false }); };
    slab(-far, -far, far, -h); slab(-far, h, far, far); slab(-far, -h, -h, h); slab(h, -h, far, h);
  }

  /** The four arcades: piers, the arches between them, and what still stands above. */
  arcades(b) {
    for (const sd of ['e', 's', 'w', 'n']) {
      const S = L.SIDES[sd], bays = L.ARCADE[sd].map((code) => ({ stack: L.STATES[code.replace('~', '')], lv: LEVELS[code.replace('~', '')], turn: code.endsWith('~') }));
      bays.forEach((st, i) => {
        const p = S.at(L.BAY_S[i]);
        for (const name of st.stack) b.place(name, { x: p.x, z: p.z, ry: S.ry, sz: st.turn ? -1 : 1 }, { zone: sd, cast: MASS, mirror: MASS });
      });
      // a side's first pier is the court's corner; its last belongs to the next side
      for (let j = 0; j < L.BAYS; j++) {
        const p = S.at(L.PIER_S[j]);
        if (sd === 'e' && j === L.BAYS / 2) continue;                         // the east side's middle pier is gone: the King's tomb stands in its place
        const pier = { x: p.x, z: p.z, side: sd, s: L.PIER_S[j], level: 0 };
        this.piers.push(pier);
        b.place('pier', { x: p.x, z: p.z, ry: S.ry }, { zone: sd, cast: MASS });
        if (j === 0) continue;                                                // (nothing rides on a corner pier: two walls meet over it)
        const before = bays[j - 1], after = bays[j];                          // the bays on either hand of pier j
        const lvl = pier.level = Math.max(before.turn ? before.lv[0] : before.lv[1], after.turn ? after.lv[1] : after.lv[0]);
        const up = { zone: sd, cast: false, mirror: false };
        if (lvl >= 1) b.place('vshaft_a', { x: p.x, z: p.z, ry: S.ry }, up); else b.place('vshaft_a_broken', { x: p.x, z: p.z, ry: S.ry, sz: j % 2 ? -1 : 1 }, up);
        if (lvl >= 2) b.place('vshaft_b', { x: p.x, z: p.z, ry: S.ry }, up); else if (lvl >= 1) b.place('vshaft_b_broken', { x: p.x, z: p.z, ry: S.ry, sz: j % 2 ? 1 : -1 }, up);
      }
    }
  }

  /** The cloister walks: the wall behind each arcade, the shafts on it, and the arches that crossed the walk. */
  walks(b) {
    const r = rng(77);
    for (const sd of ['e', 's', 'w', 'n']) {
      const S = L.SIDES[sd], wall = L.WALL[sd];
      wall.forEach((code, i) => {
        if (!code) return;
        const p = S.at(L.BAY_S[i]), turn = code.endsWith('~');
        b.place('aisle_' + code.replace('~', ''), { x: p.x, z: p.z, ry: S.ry, sz: turn ? -1 : 1 }, { zone: sd, tint: 0.92, cast: MASS, mirror: MASS });
      });
      // the corners of the walks: one more bay of wall at each end of every side, so the court is closed all round
      for (const end of [-1, 1]) {
        const p = S.at(end * (L.HALF + L.BAY / 2)), low = sd === 'e';
        b.place(low ? 'aisle_low' : (end < 0 ? 'aisle_full' : 'aisle_down'), { x: p.x, z: p.z, ry: S.ry, sz: end }, { zone: sd, tint: 0.9, cast: MASS, mirror: MASS });
      }
      for (let j = 1; j < L.BAYS; j++) {
        const p = S.at(L.PIER_S[j]), standing = (k) => k >= 0 && k < L.BAYS && wall[k] && !wall[k].startsWith('low');
        if (standing(j - 1) || standing(j)) b.place('respond', { x: p.x, z: p.z, ry: S.ry }, { zone: sd, tint: 0.92, cast: false, mirror: false });
        if (sd !== 'e' && standing(j - 1) && standing(j)) b.place(r() < 0.5 ? 'aisle_arch' : 'aisle_arch_broken', { x: p.x, z: p.z, ry: S.ry }, { zone: sd, tint: 0.95, cast: MASS, mirror: MASS });
      }
    }
  }

  /** What lies in the court (each a collider in cloister_layout.js): a toppled pier in three drums, a heap of fallen stones. */
  fallen(b) {
    if (!this.kit.has('drum_a')) return;
    const c = L.DRUMS, dir = Math.atan2(-(c[2].z - c[0].z), c[2].x - c[0].x), AXIS = 0.98;       // a drum's own axis is +x, 0.98 m above its underside
    const T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
    [['drum_a', 0.5, 0.06, 0.02], ['drum_b', 2.3, -0.09, -0.05], ['drum_a', 4.1, 0.12, -0.02]].forEach(([name, roll, yaw, sink], i) => {
      const m = T(c[i].x, -0.1 + sink, c[i].z).multiply(new THREE.Matrix4().makeRotationY(dir + yaw)).multiply(T(0, AXIS, 0)).multiply(new THREE.Matrix4().makeRotationX(roll)).multiply(T(0, -AXIS, 0));
      b.place(name, m, { zone: 'c', vary: 0.05, cast: false });
    });
    const k = L.HEAP;
    b.place('block_pile', { x: k.x, z: k.z, ry: 2.2 }, { zone: 'c', cast: false });
    b.place('rib_piece', { x: k.x + 1.2, y: -0.02, z: k.z + 1.5, ry: 0.6 }, { zone: 'c', cast: false });
  }

  /** Stones at the feet of the walls and under the broken bays: never where a fighter can walk. */
  rubble(b) {
    if (!this.kit.has('rubble_a')) return;
    const r = rng(2012), names = ['rubble_a', 'rubble_b', 'rubble_c', 'rubble_a', 'rubble_c', 'block_c'];
    const drop = (x, z, name) => {
      if (this.clear(x, z, 0.75)) return;                           // inside the play area and not against a collider: leave it clear
      b.place(name || names[Math.floor(r() * names.length)], { x, y: -0.03, z, ry: r() * 6.283, s: 0.8 + r() * 0.5 }, { zone: this.zone(x, z), cast: false, vary: 0.12, mirror: false });
    };
    for (const sd of ['e', 's', 'w', 'n']) {
      const S = L.SIDES[sd], out = (s, d) => { const p = S.at(s, d); return [p.x, p.z]; };      // s metres along the side, d metres out from the arcade's line
      L.ARCADE[sd].forEach((code, i) => {
        const broken = /^(R|Rb|H|X|Tl|Td|_)/.test(code) ? (/^(H|X|_)/.test(code) ? 7 : 4) : 1;
        for (let k = 0; k < broken; k++) { const [x, z] = out(L.BAY_S[i] + (r() - 0.5) * 4.2, (r() - 0.3) * 3.4); drop(x, z, k === 0 && broken > 4 ? 'block_a' : k === 1 && broken > 3 ? 'block_b' : null); }
      });
      L.WALL[sd].forEach((code, i) => {
        const n = !code ? 6 : /low|down|gap/.test(code) ? 5 : 2;
        for (let k = 0; k < n; k++) { const [x, z] = out(L.BAY_S[i] + (r() - 0.5) * 5, L.WALK - 0.9 - r() * 2.4); drop(x, z, k === 0 && n > 2 ? 'block_b' : null); }
      });
      for (const s of L.PIER_S) for (let i = 0; i < 2; i++) { const [x, z] = out(s + (r() - 0.5) * 2.2, 1.6 + r() * 1.2); drop(x, z); }
    }
    for (const c of this.colliders) for (let i = 0; i < 2; i++) { const a = r() * 6.283; drop(c.x + Math.cos(a) * (c.r + 0.1), c.z + Math.sin(a) * (c.r + 0.1), 'rubble_c'); }
  }

  /** Beyond the walls: what is left of the abbey, standing in the sea. Shapes in the haze, never behind the moon. */
  beyond(b) {
    const far = [
      ['aisle_gap', -52, 0, 6, 1.9, 1.7], ['arcade_ruin_a', -70, -9.3 * 2.0 + 14, -26, 0.25, 2.0], ['trif_down', -70, -9.3 * 2.0 + 14, -26, 0.25, 2.0], ['respond', -44, 0, -16, 1.2, 1.5],
      ['aisle_low', -58, 0, 34, 2.4, 2.0], ['respond', -41, 0, 24, 2.0, 1.2],
      ['aisle_down', 50, 0, -10, -1.5, 1.8], ['aisle_gap', 60, 0, 22, -1.9, 2.1], ['arcade_ruin_b', 84, -9.3 * 2.4 + 16, 30, 2.7, 2.4], ['trif_low', 84, -9.3 * 2.4 + 16, 30, 2.7, 2.4],
      ['respond', 43, 0, 8, 0.7, 1.4], ['aisle_full', 30, 0, 62, 2.9, 1.9], ['arcade_ruin_a', -24, -9.3 * 1.8 + 12, 66, 3.3, 1.8], ['respond', 12, 0, 48, 0.4, 1.5],
      ['arcade_ruin_b', -44, -9.3 * 2.2 + 13, -58, 1.2, 2.2], ['respond', 40, 0, -46, 2.2, 1.6], ['aisle_low', 52, 0, -62, -0.6, 2.2],
    ];
    for (const [name, x, y, z, ry, sc] of far) if (this.kit.has(name)) b.place(name, { x, y, z, ry, s: sc }, { zone: 'far', mat: 'ashlar', cast: false, tint: 0.36, vary: 0.05, shade: false, only: MASS, mirror: false });
  }

  /**
   * What is the cloister's own (tools/kit/cloister.py): the King's tomb in the middle of the east side, and the briar.
   * The briar is everywhere the stone is: it winds up most of the piers, spills down the arcades' walls over them, and
   * lies in mounds of root and rose at their feet, in the walks, and round the tomb. Never in the court itself, where
   * the fight is (the petals on the water are the court's roses: src/world/petals.js).
   */
  own(b) {
    if (!this.kit.has('briar_pier_a')) return;
    const r = rng(404), H = Math.PI / 2, green = (x, z) => ({ zone: this.zone(x, z), cast: false, mirror: false, vary: 0.1 });
    if (this.kit.has('tomb')) b.place('tomb', { x: L.TOMB.x, z: L.TOMB.z }, { zone: 'e', vary: 0.03, cast: MASS, mirror: MASS });
    const piers = ['briar_pier_a', 'briar_pier_b', 'briar_pier_c', 'briar_pier_a', 'briar_pier_c'], mounds = ['briar_mound_a', 'briar_mound_b'];
    for (const p of this.piers) {
      const S = L.SIDES[p.side];
      if (r() < 0.84) b.place(piers[Math.floor(r() * piers.length)], { x: p.x, z: p.z, ry: Math.floor(r() * 4) * H }, green(p.x, p.z));
      // over the pier, down the court face of the wall it carries (where a wall still stands there)
      if (p.level >= 1 && r() < 0.8) { const q = S.at(p.s + (r() - 0.5) * 0.8, -0.79); b.place(r() < 0.6 ? 'briar_hang_a' : 'briar_hang_b', { x: q.x, y: (p.level >= 2 ? 14.6 : 12.2) + r() * 0.9, z: q.z, ry: S.ry }, green(q.x, q.z)); }
      // at its foot, on the walk's side
      if (r() < 0.7) { const q = S.at(p.s + (r() - 0.5) * 1.6, 1.7 + r() * 1.3); b.place(mounds[Math.floor(r() * 2)], { x: q.x, z: q.z, ry: r() * 6.283 }, green(q.x, q.z)); }
    }
    // masses of roses: bulging from the arcades' walls over the piers and over the crowns of the arches, heaped at the
    // feet of the walls behind, and on what has fallen in the court
    const masses = ['rose_mass_a', 'rose_mass_b', 'rose_mass_c'], mass = () => masses[Math.floor(r() * masses.length)];
    if (this.kit.has('rose_mass_a')) {
      for (const p of this.piers) {
        const S = L.SIDES[p.side];
        if (p.level >= 1 && r() < 0.75) { const q = S.at(p.s + (r() - 0.5) * 1.2, -0.62); b.place(mass(), { x: q.x, y: 9.7 + r() * 2.4, z: q.z, ry: S.ry + Math.PI / 2 + (r() - 0.5) * 0.5, s: 0.8 + r() * 0.5 }, green(q.x, q.z)); }
        if (r() < 0.45) { const q = S.at(p.s + (r() - 0.5) * 2.4, 0.9 + r() * 1.6); b.place(mass(), { x: q.x, y: -0.15, z: q.z, ry: r() * 6.283, s: 0.7 + r() * 0.5 }, green(q.x, q.z)); }
      }
      for (const sd of ['e', 's', 'w', 'n']) {
        const S = L.SIDES[sd];
        L.ARCADE[sd].forEach((code, i) => {
          if (/^(T|A)/.test(code) && r() < 0.7) { const q = S.at(L.BAY_S[i] + (r() - 0.5) * 1.6, -0.6); b.place(mass(), { x: q.x, y: 12.9 + r() * 0.8, z: q.z, ry: S.ry + Math.PI / 2, s: 0.9 + r() * 0.4 }, green(q.x, q.z)); }
        });
        L.WALL[sd].forEach((code, i) => {                              // at the foot of the wall behind, and over the low ones
          if (!code) return;
          for (let k = 0; k < 2; k++) if (r() < 0.6) { const q = S.at(L.BAY_S[i] + (r() - 0.5) * 4.4, L.WALK - 1.1 - r() * 0.8); b.place(mass(), { x: q.x, y: -0.1 + (/low/.test(code) && k ? 2.4 : 0), z: q.z, ry: S.ry + Math.PI / 2 + (r() - 0.5), s: 0.8 + r() * 0.6 }, green(q.x, q.z)); }
        });
      }
      const d = L.DRUMS[1], h = L.HEAP;
      b.place('rose_mass_b', { x: d.x - 0.2, y: 1.5, z: d.z + 0.1, ry: 0.5, s: 0.8 }, green(d.x, d.z));
      b.place('rose_mass_b', { x: h.x + 0.2, y: 0.7, z: h.z + 0.5, ry: 2.1, s: 0.7 }, green(h.x, h.z));
      // the tomb is where they are thickest
      for (const [dx, y, dz, ry, s] of [[-2.6, 2.5, 0.2, 0.2, 1.0], [2.9, 2.6, -0.3, 3.3, 0.9], [0.4, 2.7, 0.9, 1.5, 0.7], [-5.6, 0.4, 0.4, 2.2, 1.1], [5.8, 0.5, -0.2, 5.0, 1.2], [-1.2, 0.5, -3.4, 4.1, 1.2], [2.4, 0.6, -3.6, 0.9, 1.0]]) {
        b.place(mass(), { x: L.TOMB.x + dx, y, z: L.TOMB.z - dz, ry, s }, green(L.TOMB.x + dx, L.TOMB.z - dz));
      }
    }
    // round the tomb: the briar came out of it
    for (const [dx, dz, ry] of [[-5.4, -0.6, 0.4], [5.6, -0.2, 2.6], [-2.4, 2.9, 1.3], [3.0, 3.1, 4.4], [0.2, -3.6, 5.2], [-6.6, 2.4, 3.3], [6.9, 2.6, 0.9]]) {
      const x = L.TOMB.x + dx, z = L.TOMB.z - dz;
      if (!this.clear(x, z, 1.6)) b.place(mounds[Math.floor(r() * 2)], { x, z, ry }, green(x, z));
    }
  }

  resolve(pos, radius) { return bounds.resolve(this.bounds, this.colliders, pos, radius); }
  clear(x, z, radius = 0) { return bounds.clear(this.bounds, this.colliders, x, z, radius); }
  segmentBlocked(a, b, radius = 0.2) { return bounds.segmentBlocked(this.bounds, this.colliders, a, b, radius); }
  /** Height of the stone under a point: the court is level. */
  ground() { return 0; }

  update(dt) {
    this.time += dt;
    // the bloom reaches the roses on the stone: every white one turns as the night does (gfx.mood.gold; each petal in its own time)
    const mood = this.ctx.gfx && this.ctx.gfx.mood; if (mood && this.foliage) this.foliage.uFol.value.w = Math.min(1, Math.max(0, mood.gold));
  }

  dispose() {
    this.ctx.scene.remove(this.group);
    this.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    for (const m of this.materials.all) m.dispose();
    for (const t of this.materials.textures) t.dispose();
  }
}
