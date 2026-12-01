// Smoke columns, fires, torches and lamps from the optional effects.json:
//   [{ "type": "smoke" | "fire" | "torch" | "lamp", "x", "y", "z", "size", ...meta }]   (project coordinates)
// Optional keys also read: "height_m" (how high a smoke column rises; otherwise eight times its
// size) and "layer" (or "module"): the model layer an effect belongs to, so that it is switched
// off with that layer. An entry without a finite "z" stands on the ground. Anything else in an
// entry is ignored.
// Smoke and open fires show at any hour; torches and lamps are lit from dusk to dawn (and in
// the darkness). Particles are stateless: each one's age is a function of time and a
// per-particle seed, so the whole system is a few point clouds animated in the vertex shader.
import * as THREE from 'three';
import { DEG, clamp, hash01, smoothstep, toThree } from './util.js';

const VERTEX = /* glsl */`
  attribute vec4 aSeed;        // phase, rate, drift angle, variation
  attribute float aSize;
  attribute float aRise;       // smoke: metres a particle climbs in its life; flame: how far it moves (0 = a steady glow)
  uniform float uTime;
  uniform float uScale;
  uniform float uMinPx;
  uniform vec2 uWind;
  varying float vAge;
  varying float vVar;
  varying float vDist;
  varying float vFar;
  void main() {
    float age = fract(uTime * aSeed.y + aSeed.x);
    vAge = age;
    vVar = aSeed.w;
    vec3 p = position;
    #ifdef SMOKE
      float tall = clamp(aRise / (aSize * 8.0), 1.0, 6.0);       // a tall column widens more slowly for its height
      float spread = aSize * (0.12 + 1.5 * age) * sqrt(tall);
      p.y += age * aRise;
      p.xz += vec2(cos(aSeed.z), sin(aSeed.z)) * spread * age + uWind * age * age * aRise;
      p.x += sin(uTime * 0.5 + aSeed.x * 21.0 + age * 5.0) * aSize * 0.16 * age;
      float size = aSize * (0.8 + 2.8 * age * sqrt(tall)) * (0.7 + 0.6 * aSeed.w);
    #else
      p.y += age * aSize * 1.5 * aRise;
      p.xz += vec2(cos(aSeed.z), sin(aSeed.z)) * aSize * 0.22 * (1.0 - age) * aRise
            + vec2(sin(uTime * 7.0 + aSeed.x * 40.0), cos(uTime * 6.1 + aSeed.x * 31.0)) * aSize * 0.04 * aRise;
      float size = aSize * (1.15 - 0.8 * age);
    #endif
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDist = -mv.z;
    gl_Position = projectionMatrix * mv;
    // A steady glow never shrinks below a few pixels, so that a lamp far off is still a point of
    // light; it is dimmed as it does so (vFar), or a distant window would shine like a beacon.
    float natural = size * uScale / max(0.2, -mv.z);
    float least = aRise > 0.0 ? 0.0 : uMinPx;
    vFar = least > 0.0 ? 1.0 - clamp(natural / least, 0.0, 1.0) : 0.0;
    gl_PointSize = clamp(natural, least, 320.0);
  }`;

const FRAGMENT = /* glsl */`
  uniform vec3 uColor;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform float uStrength;
  uniform float uGain;
  varying float vAge;
  varying float vVar;
  varying float vDist;
  varying float vFar;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    float soft = smoothstep(0.5, 0.05, r);
    float fog = 1.0 - exp(-uFogDensity * uFogDensity * vDist * vDist);
    #ifdef SMOKE
      float life = smoothstep(0.0, 0.08, vAge) * (1.0 - smoothstep(0.45, 1.0, vAge));
      vec3 col = mix(uColor * (0.75 + 0.35 * vVar), uFogColor, fog);
      gl_FragColor = vec4(col, soft * life * 0.42 * uStrength);
    #else
      // A flame is orange through and through and yellow only at its heart, where the sparks
      // lie over one another: these are display colours, added up, and not passed through the
      // tone curve (which bleaches anything bright to white).
      float life = smoothstep(0.0, 0.1, vAge) * (1.0 - vAge);
      vec3 col = mix(vec3(1.0, 0.40, 0.07), vec3(0.80, 0.11, 0.012), vAge);
      col = mix(col, vec3(1.0, 0.36, 0.06), vFar);          // far off: a warm point
      gl_FragColor = vec4(col * soft * life * uStrength * uGain * (1.0 - fog), 1.0);
    #endif
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

function pointCloud(particles, smoke, gain = 1) {
  const n = particles.length;
  const position = new Float32Array(n * 3);
  const seed = new Float32Array(n * 4);
  const size = new Float32Array(n);
  const rise = new Float32Array(n);
  particles.forEach((p, i) => {
    position.set([p.pos.x, p.pos.y, p.pos.z], i * 3);
    seed.set(p.seed, i * 4);
    size[i] = p.size;
    rise[i] = p.rise === undefined ? 1 : p.rise;
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  geometry.setAttribute('aRise', new THREE.BufferAttribute(rise, 1));
  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    defines: smoke ? { SMOKE: 1 } : {},
    uniforms: {
      uTime: { value: 0 }, uScale: { value: 600 }, uMinPx: { value: 0 }, uWind: { value: new THREE.Vector2(0.3, 0.1) },
      uColor: { value: new THREE.Color(0.5, 0.5, 0.5) }, uFogColor: { value: new THREE.Color() },
      uFogDensity: { value: 0 }, uStrength: { value: 1 }, uGain: { value: gain },
    },
    transparent: true,
    depthWrite: false,
    toneMapped: smoke,
    blending: smoke ? THREE.NormalBlending : THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = smoke ? 5 : 6;
  return points;
}

const KINDS = new Set(['smoke', 'fire', 'torch', 'lamp']);
// how far above the ground an effect sits when its entry gives no height
const STAND = { smoke: 0.5, fire: 0.3, torch: 2.4, lamp: 1.8 };

/** One entry of effects.json made definite, or null if it cannot be placed. */
function readEffect(fx, heightmap) {
  if (!fx || typeof fx !== 'object') return null;
  const type = String(fx.type || fx.kind || '').toLowerCase();
  if (!KINDS.has(type)) return null;
  const at = Array.isArray(fx.xy) ? fx.xy : Array.isArray(fx.position) ? fx.position : [];
  const x = Number.isFinite(fx.x) ? fx.x : at[0];
  const y = Number.isFinite(fx.y) ? fx.y : at[1];
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  let z = Number.isFinite(fx.z) ? fx.z : at[2];
  if (!Number.isFinite(z)) {
    if (!heightmap) return null;
    z = heightmap.height(x, y) + STAND[type];
  }
  const size = Number.isFinite(fx.size) && fx.size > 0 ? fx.size : 1;
  const owner = typeof fx.layer === 'string' && fx.layer ? fx.layer : (typeof fx.module === 'string' && fx.module ? fx.module : '');
  const rise = Number.isFinite(fx.height_m) && fx.height_m > 0 ? fx.height_m : size * 8;
  return { type, pos: toThree(x, y, z, new THREE.Vector3()), size, owner, rise };
}

export class Effects {
  constructor(scene, list, heightmap = null) {
    this.group = new THREE.Group();
    this.group.name = 'effects';
    scene.add(this.group);
    this.sets = new Map();           // owner layer ('' for none) -> { group, smoke, fire, flames, visible }
    this.glows = [];                 // torches and lamps: where a real light may be put at night
    this.count = 0;
    let k = 0;
    const seed = (rate) => [hash01(k++), rate * (0.75 + 0.5 * hash01(k++)), hash01(k++) * Math.PI * 2, hash01(k++)];
    // a steady glow: a particle that does not age, a little different for each flame
    const steady = () => [0.16 + 0.14 * hash01(k++), 0.0001, 0, 0.5];
    const lists = new Map();
    const listFor = (owner) => {
      if (!lists.has(owner)) lists.set(owner, { smoke: [], fire: [], flames: [] });
      return lists.get(owner);
    };

    for (const raw of Array.isArray(list) ? list : []) {
      const fx = readEffect(raw, heightmap);
      if (!fx) continue;
      const { pos, size } = fx;
      const into = listFor(fx.owner);
      if (fx.type === 'smoke') {
        // a taller column gets more puffs, so that it stays a column
        const n = Math.round(46 * clamp(Math.sqrt(fx.rise / (size * 8)), 1, 2.5));
        for (let i = 0; i < n; i++) into.smoke.push({ pos, size, rise: fx.rise, seed: seed(0.055 / clamp(Math.sqrt(fx.rise / (size * 8)), 1, 2.5)) });
      } else if (fx.type === 'fire') {
        for (let i = 0; i < 22; i++) into.fire.push({ pos, size, seed: seed(0.9) });
        into.flames.push({ pos, size: size * 1.8, rise: 0, seed: steady() });        // its glow after dark, seen from afar
        // (a fire lights what is round it after dark, like a torch: the light stands a little
        // above the embers so that it falls on the paving and not along it)
        this.glows.push({ pos: pos.clone().setY(pos.y + 0.45), owner: fx.owner, power: 64 * size, reach: 26 });
      } else if (fx.type === 'torch') {
        for (let i = 0; i < 6; i++) into.flames.push({ pos, size: size * 0.5, seed: seed(1.4) });
        into.flames.push({ pos, size: size * 2.6, rise: 0, seed: steady() });
        this.glows.push({ pos, owner: fx.owner, power: 46 * size, reach: 30 });
      } else {
        // a lamp: a small flame that hardly moves, in a soft pool of light
        for (let i = 0; i < 2; i++) into.flames.push({ pos, size: size * 0.22, rise: 0.35, seed: seed(0.8) });
        into.flames.push({ pos, size: size * 1.5, rise: 0, seed: steady() });
        this.glows.push({ pos, owner: fx.owner, power: 15 * size, reach: 16 });
      }
    }
    for (const [owner, parts] of lists) {
      const group = new THREE.Group();
      group.name = owner ? `effects:${owner}` : 'effects:all';
      const set = {
        group, visible: true,
        smoke: parts.smoke.length ? pointCloud(parts.smoke, true) : null,
        // (the sparks of a fire lie thick over one another, a flame's few do not)
        fire: parts.fire.length ? pointCloud(parts.fire, false, 0.42) : null,
        flames: parts.flames.length ? pointCloud(parts.flames, false, 0.7) : null,
      };
      for (const p of [set.smoke, set.fire, set.flames]) if (p) group.add(p);
      this.group.add(group);
      this.sets.set(owner, set);
      this.count += parts.smoke.length + parts.fire.length + parts.flames.length;
    }

    // A small fixed pool of real lights, moved to whichever flames are nearest at night.
    this.lights = [];
    if (this.glows.length) {
      for (let i = 0; i < 3; i++) {
        // Always in the scene and parked at zero strength when unused: switching `visible`
        // would change the light count and make every lit material recompile.
        const light = new THREE.PointLight(0xff9a3c, 0, 30, 2);
        light.userData.on = false;
        light.userData.power = 0;
        this.group.add(light);
        this.lights.push(light);
      }
    }
    this._assignStamp = -1;
  }

  get animated() { return this.count > 0; }

  /** The model layers that effects are tied to. */
  get owners() { return [...this.sets.keys()].filter(Boolean); }

  /** Effects that belong to a model layer are shown and hidden with it. */
  setLayerVisible(name, on) {
    const set = this.sets.get(name);
    if (!name || !set || set.visible === Boolean(on)) return;
    set.visible = Boolean(on);
    set.group.visible = set.visible;
    this._assignStamp = -1;
  }

  /**
   * Returns true if a light was switched on or off, so another frame is drawn. `focus` is
   * the point the real lights gather round (the nearest flames to it are the ones that shed
   * light): what the view is of, which in the Overview is not where the camera is.
   */
  update(time, camera, renderer, atmosphere, focus = camera.position) {
    const c = atmosphere.cur;
    const scale = renderer.domElement.height * 0.5 / Math.tan((camera.fov * Math.PI) / 360);
    const night = atmosphere.nightFactor;
    // flames are lit as the sun goes down, a little before the sky is dark
    const elevation = Math.asin(clamp(c.sunDir.y, -1, 1)) / DEG;
    const lit = Math.max(night, 0.85 * smoothstep(8, 0.5, elevation));
    const dot = 4 * renderer.getPixelRatio();         // a flame far off is still a point of light
    for (const set of this.sets.values()) {
      if (!set.visible) continue;
      for (const p of [set.smoke, set.fire, set.flames]) {
        if (!p) continue;
        const u = p.material.uniforms;
        u.uTime.value = time;
        u.uScale.value = scale;
        u.uFogColor.value.copy(c.fog);
        u.uFogDensity.value = c.fogD;
      }
      if (set.smoke) {
        set.smoke.material.uniforms.uColor.value.copy(c.amb).multiplyScalar(c.ambI * 0.5)
          .add(_tmp.copy(c.keyColor).multiplyScalar(c.keyI * 0.07));
      }
      if (set.fire) set.fire.material.uniforms.uStrength.value = 0.55 + 0.45 * lit;
      if (set.flames) {
        set.flames.visible = lit > 0.03;
        set.flames.material.uniforms.uStrength.value = lit;
        set.flames.material.uniforms.uMinPx.value = dot;
      }
    }

    let changed = false;
    if (this.lights.length && time - this._assignStamp > 0.4) {
      this._assignStamp = time;
      const near = night > 0.05
        ? this.glows.filter((g) => this.sets.get(g.owner).visible).map((g) => ({ g, d: g.pos.distanceToSquared(focus) }))
          .filter((t) => t.d < 140 * 140).sort((a, b) => a.d - b.d)
        : [];
      this.lights.forEach((light, i) => {
        const on = i < near.length;
        if (light.userData.on !== on) { light.userData.on = on; changed = true; }
        if (!on) return;
        light.position.copy(near[i].g.pos);
        light.distance = near[i].g.reach;
        light.userData.power = near[i].g.power;
      });
    }
    for (let i = 0; i < this.lights.length; i++) {
      const light = this.lights[i];
      light.intensity = light.userData.on ? light.userData.power * night * (0.86 + 0.14 * Math.sin(time * (9 + i * 2.3) + i * 1.7)) : 0;
    }
    return changed;
  }
}

const _tmp = new THREE.Color();
