// Sun, moon, sky, fog, image-based ambient and shadows for any time of day.
//
// The slider gives local solar time; the sun's position follows from Jerusalem's latitude and
// a spring declination. Colours and strengths are interpolated between the named presets in
// lighting.json. "Night" lights the scene with a full moon opposite the sun (Passover falls at
// full moon); "darkness" is an optional murk laid over the early-afternoon light.
//
// Colour handling: the renderer uses the Khronos PBR Neutral tone curve, the one the model's
// materials were previewed under. The sky dome and the fog are display colours and bypass
// the tone curve, so the horizon of the sky and the haze over distant ground are the same
// colour by construction.
import * as THREE from 'three';
import { DEG, clamp, lerp, smoothstep, Emitter, reducedMotion } from './util.js';

export const PRESET_ORDER = ['dawn', 'third_hour', 'sixth_hour', 'darkness', 'ninth_hour', 'golden', 'dusk', 'night'];
export const T_MIN = 4;
export const T_MAX = 20;

// Viewer-side defaults. lighting.json supplies directions and colours; strengths, fog density
// and exposure are tuned for this renderer and are only overridden by a preset's "viewer" block.
// The exposures put sunlit Herodian ashlar near the pale honey (#e7d8af) it has in the
// generator's own previews, under the same tone curve.
// sky = zenith, fog = haze at the horizon, ground = light bounced up from the ground.
const BUILTIN = {
  dawn: { label: 'Dawn', time: 5.95, sun: [1.0, 0.62, 0.38], sunI: 3.0, sky: [0.37, 0.50, 0.69], fog: [0.85, 0.73, 0.63], ground: [0.42, 0.37, 0.33], ambI: 0.8, fogD: 0.00040, exposure: 1.3 },
  third_hour: { label: 'Third hour', time: 9.0, sun: [1.0, 0.94, 0.84], sunI: 7.5, sky: [0.31, 0.53, 0.79], fog: [0.84, 0.87, 0.90], ground: [0.54, 0.50, 0.42], ambI: 1.0, fogD: 0.00022, exposure: 0.56, note: 'About nine in the morning.' },
  sixth_hour: { label: 'Sixth hour', time: 12.0, sun: [1.0, 0.98, 0.93], sunI: 9.0, sky: [0.29, 0.52, 0.81], fog: [0.85, 0.89, 0.91], ground: [0.54, 0.50, 0.42], ambI: 1.0, fogD: 0.00020, exposure: 0.5, note: 'Midday.' },
  darkness: { label: 'Darkness', time: 13.5, sun: [1.0, 0.76, 0.58], sunI: 0.9, sky: [0.23, 0.21, 0.19], fog: [0.35, 0.27, 0.22], ground: [0.18, 0.16, 0.15], ambI: 0.5, fogD: 0.0014, exposure: 1.1,
    note: 'The darkness the Synoptic Gospels report from the sixth to the ninth hour.',
    caption: 'Darkness: Mark, Matthew and Luke report darkness from the sixth to the ninth hour. It is shown here as a dust-laden murk; this is one natural reading among several, and an optional view.' },
  ninth_hour: { label: 'Ninth hour', time: 15.0, sun: [1.0, 0.93, 0.82], sunI: 7.8, sky: [0.31, 0.52, 0.77], fog: [0.84, 0.87, 0.89], ground: [0.54, 0.50, 0.42], ambI: 1.0, fogD: 0.00024, exposure: 0.56, note: 'About three in the afternoon.' },
  golden: { label: 'Golden hour', time: 17.45, sun: [1.0, 0.76, 0.50], sunI: 5.0, sky: [0.35, 0.50, 0.72], fog: [0.90, 0.78, 0.64], ground: [0.49, 0.44, 0.36], ambI: 0.9, fogD: 0.00034, exposure: 0.9 },
  dusk: { label: 'Dusk', time: 18.5, sun: [1.0, 0.50, 0.34], sunI: 0.5, sky: [0.25, 0.33, 0.53], fog: [0.73, 0.54, 0.47], ground: [0.30, 0.27, 0.25], ambI: 0.6, fogD: 0.00040, exposure: 1.5 },
  night: { label: 'Night', time: 21.5, sun: [0.80, 0.87, 1.0], sunI: 0.55, sky: [0.03, 0.04, 0.10], fog: [0.05, 0.07, 0.13], ground: [0.04, 0.05, 0.08], ambI: 0.45, fogD: 0.00030, exposure: 1.6, moon: true, note: 'Full moon: Passover falls at mid-month.' },
};

// What this renderer adds to the file's own strengths and colours, per preset. The file's
// values are kept in proportion (see readPresets); these factors are the look: `sun`, `amb`
// and `exposure` multiply the preset's sun strength, fill strength and exposure; `sunColor`
// (display sRGB) replaces the colour of the sun; `pale` washes the fill colour towards white
// (the generator's pale blue is right for a wall under the open sky, but in a lane most of the
// fill is light thrown back by sunlit stone); `warm` first moves the fill colour that far
// towards the colour of the horizon; `shadow` is how dark a cast shadow is (1 = only
// the fill light reaches it).
//   by day     pale cream to warm honey stone, shade a clean neutral grey
//   golden     a warm low sun on every west face, long shadows, cool luminous shade
//   dawn/dusk  soft and legible: the sky does most of the lighting
//   night      moonlit blue, legible, so that torches and lamps read as warm points
//   darkness   a dim brown murk
const TUNE = {
  // (the sun strikes east walls square on at dawn: at the file's strength they burn out to white)
  dawn: { sun: 0.8, pale: 0.2 },
  third_hour: { amb: 1.12, pale: 0.3 },
  sixth_hour: { amb: 1.12, pale: 0.3 },
  darkness: { exposure: 0.85 },
  ninth_hour: { amb: 1.12, pale: 0.3 },
  // the low sun is given its head: level ground takes little of it (it strikes at 12 degrees),
  // so at the file's strength the fill wins everywhere and the hour comes out grey
  golden: { sun: 1.6, amb: 0.85, exposure: 1.05, sunColor: [1.0, 0.80, 0.55], pale: 0.2 },
  // (after sunset the light of the sky is as much the glow on the horizon as the blue overhead:
  // lit by the blue alone, pale walls and paving turned violet under a peach sky)
  dusk: { sun: 1.3, sunColor: [1.0, 0.72, 0.50], warm: 0.5, pale: 0.45 },
  // dark enough for a flame to be the brightest thing in view
  night: { sun: 0.9, amb: 0.7, exposure: 0.8 },
};

// Haze must not swallow what the view is of. Whatever a preset asks for, the haze is thinned
// so that no more than this share of it lies between the camera and the point it looks at:
// the dust-laden murk of the darkness, right for a street, would otherwise wipe the whole
// city out of the Overview (it stands 1.3 km off in the opening view).
const HAZE_SHARE = 0.45;
const HAZE_CAP = Math.sqrt(-Math.log(1 - HAZE_SHARE));       // density x distance at that share (FogExp2)

const NUMERIC = ['keyI', 'ambI', 'fogD', 'exposure', 'stars', 'glow', 'moonVis', 'sunVis', 'night', 'darkness', 'linear', 'shadow'];
const COLORS = ['keyColor', 'amb', 'ground', 'fog', 'zenith', 'horizon'];

/**
 * The colour of the fill light for a sky, when the file does not give one ("sky.ambient"):
 * the sky's own colour made much paler, so that stone in shade stays stone coloured instead
 * of turning the green that a saturated blue ambient gives a warm albedo.
 */
function fillColor(zenith, horizon, day = true) {
  const c = zenith.clone().lerp(horizon, 0.5);
  const grey = (c.r + c.g + c.b) / 3;
  c.lerp(new THREE.Color(grey, grey, grey), 0.55);
  if (day) c.lerp(new THREE.Color(1, 1, 1), 0.35);
  return c;
}

/** Unit vector towards the sun in three.js space at a local solar time (hours). */
export function sunDirection(hour, lat, decl, out = new THREE.Vector3()) {
  const phi = lat * DEG;
  const dec = decl * DEG;
  const ha = 15 * (hour - 12) * DEG;
  const east = -Math.cos(dec) * Math.sin(ha);
  const north = Math.cos(phi) * Math.sin(dec) - Math.sin(phi) * Math.cos(dec) * Math.cos(ha);
  const up = Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(ha);
  return out.set(east, up, -north).normalize();
}

/** Azimuth in degrees clockwise from north, elevation in degrees above the horizon. */
function azElToDir(az, el, out = new THREE.Vector3()) {
  const a = az * DEG;
  const e = el * DEG;
  return out.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e));
}

function pick(...values) {
  for (const v of values) if (v !== undefined && v !== null) return v;
  return undefined;
}

function toNumber(v) {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string') {
    const m = v.match(/^(\d{1,2}):(\d{2})$/);
    if (m) return Number(m[1]) + Number(m[2]) / 60;
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return undefined;
}

/** A display colour: sRGB-encoded [r, g, b] (0..1 or 0..255) or a CSS string. Null when absent. */
function displayColor(v) {
  if (typeof v === 'string') { try { return new THREE.Color(v); } catch { return null; } }
  if (!Array.isArray(v) || v.length < 3 || !v.every((n) => typeof n === 'number')) return null;
  const k = Math.max(v[0], v[1], v[2]) > 1.5 ? 255 : 1;
  return new THREE.Color().setRGB(v[0] / k, v[1] / k, v[2] / k, THREE.SRGBColorSpace);
}

const isObject = (o) => Boolean(o) && typeof o === 'object' && !Array.isArray(o);

/** A colour washed towards white of its own brightness. */
function paler(color, k) {
  const m = Math.max(color.r, color.g, color.b);
  return color.lerp(new THREE.Color(m, m, m), k);
}

/**
 * Reads lighting.json into the eight presets, tolerating the shapes the generator may write.
 *
 *   preset.solar_time | time            local solar hours
 *   preset.sun.azimuth_deg / elevation_deg (or sun_azimuth / sun_elevation)   key light
 *   preset.sun.is_moon | moon           the key light is the moon
 *   preset.viewer { zenith, horizon, ground, fog_color, sun_color }            display (sRGB) colours
 *   preset.sky.ambient (or preset.viewer.ambient)                              the colour of the sky as a light
 *   preset.viewer { sun_intensity, ambient_intensity, fog_density, exposure }  strengths
 *   preset.viewer.tone_mapping          "neutral" (default) | "linear" (the dark presets)
 *
 * Strengths differ between renderers, so viewer intensities are rescaled such that the file's
 * sixth-hour value lands on this viewer's own noon level; only their proportions are taken.
 */
function readPresets(json) {
  let source = json && (json.presets !== undefined ? json.presets : json);
  if (!source || typeof source !== 'object') source = {};
  const entries = Array.isArray(source)
    ? source.map((p) => [p && (p.name || p.id || p.key), p])
    : Object.entries(source);
  const byName = new Map();
  for (const [name, p] of entries) if (typeof name === 'string' && isObject(p)) byName.set(name.toLowerCase(), p);

  const presets = new Map();
  for (const name of PRESET_ORDER) {
    const b = BUILTIN[name];
    const p = byName.get(name) || {};
    const sun = isObject(p.sun) ? p.sun : {};
    const v = isObject(p.viewer) ? p.viewer : {};
    const dome = isObject(p.sky) ? p.sky : {};
    const tune = TUNE[name] || {};
    const az = toNumber(pick(p.sun_azimuth, p.sun_azimuth_deg, p.azimuth, p.azimuth_deg, p.sun_az, sun.azimuth, sun.azimuth_deg));
    const elv = toNumber(pick(p.sun_elevation, p.sun_elevation_deg, p.elevation, p.elevation_deg, p.sun_el, p.altitude, sun.elevation, sun.elevation_deg));
    const own = pick(toNumber(pick(p.time, p.hour, p.local_time, p.solar_time, p.time_h)), b.time);
    const sky = displayColor(pick(v.zenith, p.sky_color, p.zenith_color)) || displayColor(b.sky);
    const fog = displayColor(pick(v.fog_color, p.fog_color, p.horizon_color)) || displayColor(b.fog);
    const horizon = displayColor(v.horizon) || sky.clone().lerp(fog, 0.8);
    const moonlit = Boolean(pick(p.moon, p.is_moon, sun.is_moon, b.moon, false));
    presets.set(name, {
      name,
      label: b.label,                       // short name for the button; the file's wording goes in the tooltip
      note: [p.label && p.label !== b.label ? p.label : '', p.note || p.notes || b.note || ''].filter(Boolean).join('. ').replace(/\.\./g, '.'),
      caption: b.caption || '',
      time: clamp(own, T_MIN, T_MAX),       // where the slider sits
      clock: own,                           // the hour shown, which for the night lies beyond the slider
      moon: moonlit,
      dir: az !== undefined && elv !== undefined ? azElToDir(az, elv) : null,
      sun: displayColor(tune.sunColor) || displayColor(pick(v.sun_color, p.sun_color)) || displayColor(b.sun),
      sky,
      horizon,
      // the sky as a light: the colour the generator lights its own scene with, a pale blue
      // chosen so that warm stone in shade comes out a neutral grey
      ambient: paler((displayColor(pick(v.ambient, dome.ambient)) || fillColor(sky, horizon, !moonlit && name !== 'darkness')).lerp(horizon, tune.warm || 0), tune.pale || 0),
      ground: displayColor(v.ground) || displayColor(b.ground),
      fog,
      sunI: b.sunI,
      ambI: b.ambI,
      fogD: pick(toNumber(v.fog_density), b.fogD),
      exposure: pick(toNumber(v.exposure), b.exposure),
      linear: String(pick(v.tone_mapping, p.tone_mapping, '')).toLowerCase() === 'linear' ? 1 : 0,
      rawSun: toNumber(v.sun_intensity),
      rawAmb: toNumber(v.ambient_intensity),
      shadow: pick(tune.shadow, 1),
      tune,
    });
  }
  const ref = presets.get('sixth_hour');
  const sunScale = ref.rawSun > 0 ? BUILTIN.sixth_hour.sunI / ref.rawSun : 1;
  const ambScale = ref.rawAmb > 0 ? BUILTIN.sixth_hour.ambI / ref.rawAmb : 1;
  for (const p of presets.values()) {
    if (p.rawSun !== undefined) p.sunI = p.rawSun * sunScale;
    if (p.rawAmb !== undefined) p.ambI = p.rawAmb * ambScale;
  }
  const night = presets.get('night');          // whatever the file says, night must stay legible
  night.sunI = Math.max(night.sunI, 0.4);
  night.ambI = Math.max(night.ambI, 0.4);
  for (const p of presets.values()) {
    p.sunI *= pick(p.tune.sun, 1);
    p.ambI *= pick(p.tune.amb, 1);
    p.exposure *= pick(p.tune.exposure, 1);
  }
  return presets;
}

function makeState() {
  const s = { keyDir: new THREE.Vector3(0, 1, 0), sunDir: new THREE.Vector3(0, 1, 0), moonDir: new THREE.Vector3(0, 1, 0), glowDir: new THREE.Vector3(1, 0, 0), keyIsMoon: false };
  for (const k of NUMERIC) s[k] = 0;
  for (const k of COLORS) s[k] = new THREE.Color();
  return s;
}

const DOME_VERTEX = /* glsl */`
  varying vec3 vDir;
  void main() {
    vDir = position;
    vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
    gl_Position = p.xyww;                 // pinned to the far plane, centred on the camera
  }`;

// The whole sky: a gradient from the haze on the horizon to the zenith colour, the sun with
// its glow, a warm band towards a low sun, and at night the moon and stars. With ENV defined
// it is the version rendered into the ambient environment map: no discs, colour muted.
const DOME_FRAGMENT = /* glsl */`
  uniform vec3 uZenith; uniform vec3 uHorizon; uniform vec3 uHaze;
  uniform vec3 uGlowColor; uniform vec3 uGlowDir; uniform vec3 uMoonDir; uniform vec3 uMoonColor;
  uniform vec3 uSunDir; uniform vec3 uSunColor;
  uniform float uStars; uniform float uGlow; uniform float uMoon; uniform float uSun;
  uniform vec3 uAmbient; uniform float uGain;
  varying vec3 vDir;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  void main() {
    vec3 d = normalize(vDir);
    float h = max(d.y, 0.0);
    // the zenith colour comes well down the sky; a narrow band of haze sits on the horizon
    vec3 sky = mix(uHorizon, uZenith, 1.0 - exp(-h * 4.5));
    sky = mix(sky, uHaze, exp(-h * 16.0));
    #ifdef ENV
      // as a light source: a dome of the fill colour at a set level, whatever the time of day
      // and however dark the sky looks on screen
      sky = uAmbient * uGain;
    #endif
    // warm band towards a low sun
    vec2 flat2 = normalize(d.xz + vec2(1e-5));
    float toward = max(dot(flat2, uGlowDir.xz), 0.0);
    sky += uGlowColor * uGlow * pow(toward, 5.0) * exp(-h * 5.5);
    #ifndef ENV
      float sd = max(dot(d, uSunDir), 0.0);
      sky += uSunColor * uSun * (pow(sd, 420.0) * 0.55 + pow(sd, 36.0) * 0.20 + pow(sd, 5.0) * 0.07);
      float md = clamp(dot(d, uMoonDir), 0.0, 1.0);
      float moonAngle = acos(md);
      sky += uMoonColor * uMoon * (exp(-moonAngle * moonAngle * 700.0) * 0.30 + exp(-moonAngle * 7.0) * 0.07);
      // stars: one per occupied cell of a lattice wrapped on the sphere; few under a full moon
      vec3 sp = d * 150.0;
      float rnd = hash(floor(sp));
      float star = step(0.991, rnd) * smoothstep(0.40, 0.0, length(fract(sp) - 0.5)) * (0.3 + 0.7 * fract(rnd * 57.3));
      sky += vec3(0.86, 0.90, 1.0) * star * uStars * (1.0 - 0.55 * uMoon) * smoothstep(0.03, 0.25, d.y);
      // discs, drawn about twice life size so they read
      sky = mix(sky, vec3(1.0, 0.98, 0.92), smoothstep(0.99990, 0.99996, sd) * uSun);
      sky = mix(sky, uMoonColor, smoothstep(0.99984, 0.99991, md) * uMoon);
    #endif
    vec3 outColor = linearToOutputTexel(vec4(sky, 1.0)).rgb;
    #ifndef ENV
      outColor += (hash(vec3(gl_FragCoord.xy, 3.7)) - 0.5) / 255.0;       // breaks up banding in dark skies
    #endif
    gl_FragColor = vec4(outColor, 1.0);
  }`;

const _white = new THREE.Color(1, 1, 1);
const _soil = new THREE.Color(1.0, 0.9, 0.78);
const _tmpColor = new THREE.Color();

export class Atmosphere extends Emitter {
  constructor(scene, renderer, lightingJson) {
    super();
    this.scene = scene;
    this.renderer = renderer;
    const L = lightingJson || {};
    this.lat = toNumber(pick(L.latitude, L.location && L.location.lat)) || 31.78;
    this.decl = toNumber(pick(L.declination, L.declination_deg)) || 5.5;
    this.presets = readPresets(lightingJson);
    // Keyframes for the slider: every preset except the optional darkness, with night at both ends.
    const keys = PRESET_ORDER.filter((n) => n !== 'darkness').map((n) => this.presets.get(n)).sort((a, b) => a.time - b.time);
    const night = this.presets.get('night');
    const day = keys.filter((k) => k !== night);
    this.keys = [{ ...night, time: Math.min(T_MIN, day[0].time - 1.6) }, ...day, { ...night, time: Math.max(night.time, day[day.length - 1].time + 0.8) }];

    this.time = 9;
    this.clock = 9;                 // the hour shown to the visitor
    this.moonAt = null;             // a moon position given with a preset (tour stops)
    this.presetName = 'third_hour';
    this.cur = makeState();
    this.tgt = makeState();
    this.animating = false;
    this._envDirty = true;
    this._envStamp = 0;
    this._keyGain = 1;
    this._range = 300;              // metres to what the view is looking at (see setViewRange)
    this.fill = { ...FILL };

    // lights
    this.light = new THREE.DirectionalLight(0xffffff, 1);
    this.light.castShadow = true;
    this.light.shadow.autoUpdate = false;
    this.light.shadow.bias = -0.00006;
    scene.add(this.light, this.light.target);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x554433, 1);
    scene.add(this.hemi);
    scene.fog = new THREE.FogExp2(0xbfcad6, 0.0002);

    // sky
    this.uniforms = {
      uZenith: { value: new THREE.Color() }, uHorizon: { value: new THREE.Color() }, uHaze: { value: new THREE.Color() },
      uGlowColor: { value: new THREE.Color(0.55, 0.26, 0.1) }, uGlowDir: { value: new THREE.Vector3(1, 0, 0) },
      uMoonDir: { value: new THREE.Vector3(0, 1, 0) }, uMoonColor: { value: new THREE.Color(0.95, 0.95, 0.86) },
      uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunColor: { value: new THREE.Color(1, 1, 1) },
      uStars: { value: 0 }, uGlow: { value: 0 }, uMoon: { value: 0 }, uSun: { value: 0 },
      uAmbient: { value: new THREE.Color(1, 1, 1) }, uGain: { value: 1 },
    };
    const dome = (env) => new THREE.ShaderMaterial({
      vertexShader: DOME_VERTEX, fragmentShader: DOME_FRAGMENT, uniforms: this.uniforms, defines: env ? { ENV: 1 } : {},
      side: THREE.BackSide, depthWrite: false, depthTest: !env, fog: false, toneMapped: false,
    });
    const domeGeometry = new THREE.SphereGeometry(1, 48, 24);
    this.dome = new THREE.Mesh(domeGeometry, dome(false));
    this.dome.frustumCulled = false;
    this.dome.renderOrder = 1000;          // after everything opaque, so hidden sky costs nothing
    scene.add(this.dome);

    // A second small scene for the ambient environment: the same sky, muted and without the
    // solar disc (the directional light already accounts for the sun), over a floor that
    // stands for light bounced off the ground.
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.envScene = new THREE.Scene();
    const envDome = new THREE.Mesh(domeGeometry, dome(true));
    envDome.frustumCulled = false;
    envDome.renderOrder = -1;
    this.envGround = new THREE.Mesh(new THREE.CircleGeometry(900, 24), new THREE.MeshBasicMaterial({ color: 0x554433, fog: false, toneMapped: false }));
    this.envGround.rotation.x = -Math.PI / 2;
    this.envGround.position.y = -1.5;
    this.envScene.add(envDome, this.envGround);
    this.envTarget = null;

    this._computeTarget();
    this._snap();
    this._apply();
  }

  get presetList() { return PRESET_ORDER.map((n) => this.presets.get(n)); }

  /** Name shown beside the clock: the active preset, or a plain description of the hour. */
  get description() {
    if (this.presetName) return this.presets.get(this.presetName).label;
    const e = Math.asin(clamp(this.tgt.sunDir.y, -1, 1)) / DEG;
    if (e < -6) return 'Night';
    if (e < 0) return this.time < 12 ? 'Before sunrise' : 'After sunset';
    if (this.time < 8) return 'Early morning';
    if (this.time < 11) return 'Morning';
    if (this.time < 13) return 'Midday';
    if (this.time < 16.5) return 'Afternoon';
    return 'Late afternoon';
  }

  /** A sentence to show while the active preset needs explaining (the darkness), else ''. */
  get caption() { return this.presetName ? this.presets.get(this.presetName).caption : ''; }

  setTime(hours, { instant = false } = {}) {
    this.time = clamp(hours, T_MIN, T_MAX);
    this.clock = this.time;
    this.moonAt = null;
    this.presetName = null;
    this._retarget(instant);
  }

  /**
   * Switches to a named preset. `clock` is the hour to show and, for the night, the hour the
   * moon is placed for: the slider stops at eight in the evening, the night's events do not.
   * `moon` { az, el } in degrees places the moon exactly, when the data knows where it stood.
   */
  setPreset(name, { instant = false, clock, moon } = {}) {
    const p = this.presets.get(name);
    if (!p) return false;
    this.presetName = name;
    this.time = p.time;
    this.clock = Number.isFinite(clock) ? ((clock % 24) + 24) % 24 : p.clock;
    this.moonAt = moon && Number.isFinite(moon.az) && moon.el > 0 ? azElToDir(moon.az, moon.el) : null;
    this._retarget(instant);
    return true;
  }

  _retarget(instant) {
    this._computeTarget();
    if (instant || reducedMotion()) { this._snap(); this._apply(); } else this.animating = true;
    this.emit('time', { time: this.time, preset: this.presetName });
  }

  _interpolate(time) {
    const keys = this.keys;
    let i = 0;
    while (i < keys.length - 2 && time > keys[i + 1].time) i++;
    const a = keys[i];
    const b = keys[i + 1];
    const u = clamp((time - a.time) / Math.max(1e-6, b.time - a.time), 0, 1);
    const mix = (k) => a[k].clone().lerp(b[k], u);
    return {
      sun: mix('sun'), sky: mix('sky'), horizon: mix('horizon'), ground: mix('ground'), fog: mix('fog'), ambient: mix('ambient'),
      sunI: lerp(a.sunI, b.sunI, u), ambI: lerp(a.ambI, b.ambI, u), fogD: lerp(a.fogD, b.fogD, u), exposure: lerp(a.exposure, b.exposure, u),
      linear: lerp(a.linear, b.linear, u), shadow: lerp(a.shadow, b.shadow, u),
    };
  }

  _computeTarget() {
    const t = this.tgt;
    const preset = this.presetName ? this.presets.get(this.presetName) : null;
    const c = preset && preset.name !== 'darkness' ? { ...preset } : this._interpolate(this.time);
    const dark = this.presetName === 'darkness' ? this.presets.get('darkness') : null;

    sunDirection(this.time, this.lat, this.decl, t.sunDir);
    t.moonDir.copy(t.sunDir).negate();
    if (preset && preset.moon) {
      // the full moon stands opposite the sun: place it for the hour on the clock
      sunDirection(this.clock, this.lat, this.decl, t.sunDir);
      t.moonDir.copy(t.sunDir).negate();
      if (this.moonAt) t.moonDir.copy(this.moonAt);
      else if (preset.dir && Math.abs(this.clock - preset.clock) < 0.05) t.moonDir.copy(preset.dir);
      t.sunDir.y = Math.min(t.sunDir.y, -0.2);
      t.sunDir.normalize();
    } else if (preset && preset.dir) t.sunDir.copy(preset.dir);
    const elev = Math.asin(clamp(t.sunDir.y, -1, 1)) / DEG;
    const sunGate = smoothstep(-6, 0.5, elev);
    const moonGate = smoothstep(-5, -9, elev);

    t.keyIsMoon = moonGate > sunGate;
    const body = t.keyIsMoon ? t.moonDir : t.sunDir;
    const minElev = (t.keyIsMoon ? 9 : 2.5) * DEG;      // keep grazing light above the horizon
    t.keyDir.copy(body);
    if (t.keyDir.y < Math.sin(minElev)) {
      const flat = Math.hypot(t.keyDir.x, t.keyDir.z) || 1;
      t.keyDir.set((t.keyDir.x / flat) * Math.cos(minElev), Math.sin(minElev), (t.keyDir.z / flat) * Math.cos(minElev));
    }
    t.keyColor.copy(c.sun);
    t.keyI = c.sunI * (t.keyIsMoon ? moonGate : sunGate);
    t.ambI = c.ambI;
    t.fog.copy(c.fog);
    t.fogD = c.fogD;
    t.exposure = c.exposure;
    t.linear = c.linear;
    t.shadow = c.shadow;
    t.zenith.copy(c.sky);
    t.horizon.copy(c.horizon);
    t.ground.copy(c.ground);
    t.amb.copy(c.ambient);
    t.night = smoothstep(2.0, -2.5, elev);
    t.stars = smoothstep(-5, -11, elev);
    t.glow = smoothstep(-10, -1.5, elev) * smoothstep(24, 3, elev);
    t.moonVis = smoothstep(-4, -8, elev);
    t.sunVis = smoothstep(-1.5, 1.5, elev);
    t.darkness = 0;
    const flat = Math.hypot(t.sunDir.x, t.sunDir.z) || 1;
    t.glowDir.set(t.sunDir.x / flat, 0, t.sunDir.z / flat);

    if (dark) {
      t.darkness = 1;
      t.keyColor.copy(dark.sun);
      t.keyI = dark.sunI;
      t.ambI = dark.ambI;
      t.fog.copy(dark.fog);
      t.fogD = dark.fogD;
      t.exposure = dark.exposure;
      t.linear = dark.linear;
      t.shadow = dark.shadow;
      t.zenith.copy(dark.sky);
      t.horizon.copy(dark.horizon);
      t.ground.copy(dark.ground);
      t.amb.copy(dark.ambient);
      t.stars = 0;
      t.glow = 0;
      t.sunVis = 0.35;                                  // a dim disc through the murk
    }
    // The fill light is the colour of the sky as a light, at full strength in its strongest
    // channel: how much of it there is comes from the fill strength, not from the colour.
    t.amb.multiplyScalar(1 / Math.max(1e-3, Math.max(t.amb.r, t.amb.g, t.amb.b)));
  }

  _snap() {
    const c = this.cur;
    const t = this.tgt;
    for (const k of NUMERIC) c[k] = t[k];
    for (const k of COLORS) c[k].copy(t[k]);
    c.keyDir.copy(t.keyDir);
    c.sunDir.copy(t.sunDir);
    c.moonDir.copy(t.moonDir);
    c.glowDir.copy(t.glowDir);
    c.keyIsMoon = t.keyIsMoon;
    this._keyGain = 1;
    this.animating = false;
    this._envDirty = true;
  }

  /** Eases the current state towards the target. Returns true while anything is still moving. */
  update(dt) {
    if (this.animating) {
      const c = this.cur;
      const t = this.tgt;
      const a = 1 - Math.exp(-5.5 * dt);
      let delta = 0;
      for (const k of NUMERIC) {
        const scale = k === 'fogD' ? 4000 : k === 'keyI' ? 0.2 : 1;
        delta = Math.max(delta, Math.abs(t[k] - c[k]) * scale);
        c[k] += (t[k] - c[k]) * a;
      }
      for (const k of COLORS) {
        delta = Math.max(delta, Math.abs(t[k].r - c[k].r) + Math.abs(t[k].g - c[k].g) + Math.abs(t[k].b - c[k].b));
        c[k].lerp(t[k], a);
      }
      for (const k of ['sunDir', 'moonDir', 'glowDir']) {
        delta = Math.max(delta, c[k].distanceTo(t[k]) * 2);
        c[k].lerp(t[k], a).normalize();
      }
      // The key light must not sweep across the sky when it changes from sun to moon or jumps a
      // long way: fade it out, move it, fade it back.
      const apart = c.keyDir.angleTo(t.keyDir);
      if (apart > 0.5) {
        this._keyGain = Math.max(0, this._keyGain - dt * 3.5);
        if (this._keyGain <= 0.001) { c.keyDir.copy(t.keyDir); c.keyIsMoon = t.keyIsMoon; }
        delta = Math.max(delta, 1);
      } else {
        c.keyDir.lerp(t.keyDir, a).normalize();
        c.keyIsMoon = t.keyIsMoon;
        this._keyGain = Math.min(1, this._keyGain + dt * 3.5);
        delta = Math.max(delta, apart * 4, 1 - this._keyGain);
      }
      if (delta < 0.004) this._snap();
      this._envDirty = true;
      this._apply();
    }
    // Rebuild the ambient environment at most a few times a second while things change.
    const now = performance.now();
    if (this._envDirty && (now - this._envStamp > 220 || !this.animating)) {
      this._renderEnvironment();
      this._envStamp = now;
      this._envDirty = false;
      this.emit('change');
    }
    return this.animating;
  }

  _apply() {
    const c = this.cur;
    const FILL = this.fill;
    this.light.color.copy(c.keyColor);
    this.light.intensity = c.keyI * this._keyGain;
    this.light.shadow.intensity = clamp(c.shadow, 0, 1);
    // Walls take half their fill from above and half from below. The upper half is the sky;
    // the lower half is what the ground throws back: the sky again, and under a high sun the
    // warm light of the sunlit ground, which is much of what lights a shaded street at noon.
    const bounce = Math.max(0.05, c.keyDir.y) * c.keyI * this._keyGain;
    const g = this.hemi.groundColor.copy(c.ground);
    g.multiplyScalar(1 / Math.max(1e-3, Math.max(g.r, g.g, g.b))).lerp(c.amb, FILL.groundPale).multiplyScalar(lerp(FILL.groundDim, FILL.groundLit, clamp(bounce / 5, 0, 1)));
    this.hemi.color.copy(c.amb);
    this.hemi.intensity = c.ambI * FILL.hemisphere * lerp(1, 1.5, c.night);
    this.scene.fog.color.copy(c.fog);
    this.scene.fog.density = Math.min(c.fogD, HAZE_CAP / this._range);
    this.renderer.toneMappingExposure = c.exposure;
    // The dark presets ask for no tone curve; the change-over falls in the middle of the fade.
    const mapping = c.linear > 0.5 ? THREE.LinearToneMapping : THREE.NeutralToneMapping;
    if (this.renderer.toneMapping !== mapping) this.renderer.toneMapping = mapping;
    this.renderer.setClearColor(c.fog, 1);
    this.scene.environmentIntensity = c.ambI * FILL.environment;

    const u = this.uniforms;
    u.uZenith.value.copy(c.zenith);
    u.uHorizon.value.copy(c.horizon);
    u.uHaze.value.copy(c.fog);
    u.uGlowDir.value.copy(c.glowDir);
    u.uSunDir.value.copy(c.sunDir);
    u.uSunColor.value.copy(c.keyIsMoon ? _white : c.keyColor);
    u.uMoonDir.value.copy(c.moonDir);
    u.uStars.value = c.stars;
    u.uGlow.value = c.glow * (1 - c.darkness);
    u.uMoon.value = c.moonVis;
    u.uSun.value = c.sunVis;
    // the environment map carries the fill colour at a fixed brightness; how much light that
    // is comes from the fill strength, not from how dark the sky looks on screen
    u.uAmbient.value.copy(c.amb);
    const skyLum = 0.2126 * c.amb.r + 0.7152 * c.amb.g + 0.0722 * c.amb.b;
    u.uGain.value = clamp(FILL.skyLevel / Math.max(skyLum, 1e-4), 0.3, 60);

    // the lower half of the environment: the sky's light and the sun's, thrown back by the ground
    this.envGround.material.color.copy(c.keyColor).multiplyScalar(bounce * FILL.bounce).multiply(_soil)
      .add(_tmpColor.copy(c.amb).multiplyScalar(FILL.groundSky));
    this.emit('change');
  }

  _renderEnvironment() {
    const previous = this.envTarget;
    this.envTarget = this.pmrem.fromScene(this.envScene, 0, 0.1, 2000);
    this.scene.environment = this.envTarget.texture;
    if (previous) previous.dispose();
  }

  /**
   * After the browser restores a lost WebGL context the old environment map and generator are
   * gone with it: start again without touching the dead objects.
   */
  onContextRestored() {
    this.envTarget = null;
    this.scene.environment = null;
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this._envDirty = true;
  }

  /**
   * How far it is from the camera to what it is looking at, in metres. The haze is kept thin
   * enough for that to stay in sight (see HAZE_SHARE). Returns true when the haze changed.
   */
  setViewRange(metres) {
    const range = Math.max(300, metres || 0);
    if (Math.abs(range - this._range) < this._range * 0.01) return false;
    this._range = range;
    const density = Math.min(this.cur.fogD, HAZE_CAP / range);
    if (density === this.scene.fog.density) return false;
    this.scene.fog.density = density;
    return true;
  }

  /** Elevation of the key light above the horizon, in degrees. */
  get keyElevation() { return Math.asin(clamp(this.cur.keyDir.y, -1, 1)) / DEG; }

  /** 0 by day, 1 at night or in the darkness: drives torches and other night-only effects. */
  get nightFactor() { return clamp(Math.max(this.cur.night, this.cur.darkness * 0.6), 0, 1); }
}

// How the fill light is shared between the hemisphere light and the sky's environment map.
// Most of it comes through the environment, which polished metal (the Temple's gold) also
// reflects; the hemisphere adds the bounce from the ground.
// skyLevel: brightness the sky is given as a light source. groundLit / groundDim: strength of
// the bounce under a high sun / without one. groundPale: how far the bounce is washed towards
// white (the bare ground colour is too strong a tint).
// bounce: how much of the sun's light on level ground comes back up, as a share of the sun's
// strength. groundSky: the same for the sky's light.
const FILL = { hemisphere: 0.5, environment: 1.5, skyLevel: 0.5, groundLit: 1.6, groundDim: 0.5, groundPale: 0.45, bounce: 0.085, groundSky: 0.14 };

/**
 * Keeps the single shadow map tight around the viewer. The frustum is snapped to whole
 * shadow texels and only re-rendered when the viewer has moved well away from its centre,
 * so shadows neither swim nor cost a pass every frame.
 */
export class ShadowRig {
  constructor(light) {
    this.light = light;
    this.center = new THREE.Vector3(1e9, 0, 0);
    this.radius = 0;
    this.dir = new THREE.Vector3();
    this.mapSize = 2048;
    this._turnStamp = -1e9;         // when the map was last redrawn
    this.pending = false;           // the light has moved on since, and the map is due to follow
    this._right = new THREE.Vector3();
    this._up = new THREE.Vector3();
    this.dirty = true;
  }

  setMapSize(size) {
    if (size === this.mapSize && this.light.shadow.map) return;
    this.mapSize = size;
    this.light.shadow.mapSize.set(size, size);
    if (this.light.shadow.map) { this.light.shadow.map.dispose(); this.light.shadow.map = null; }
    this.dirty = true;
  }

  invalidate() { this.dirty = true; }

  /** Call every frame; returns true when the shadow map will be redrawn. */
  update(focus, radius, lightDir) {
    const moved = focus.distanceTo(this.center) > this.radius * 0.3;
    const resized = Math.abs(radius - this.radius) > this.radius * 0.18;
    // While the light is on the move (the time slider, a change of preset) the shadows follow
    // it some twenty times a second, not at every frame: redrawing the map is a pass over the
    // whole city, and a shadow that moves in steps of a twentieth of a second still glides.
    const now = performance.now();
    const swung = lightDir.distanceToSquared(this.dir) > 1e-7;
    const due = now - this._turnStamp > 45 || now < this._turnStamp;
    // The same when the view itself is on the move over a wide area (zooming or travelling
    // across the Overview): each redraw there is a pass over the whole city, and one every
    // few frames is a stutter. The map follows a quarter of a second behind, and the frame
    // after the last move brings it up to date.
    const wide = Math.max(radius, this.radius) > 500;
    const shifted = moved || resized;
    const settle = !wide || now - this._turnStamp > 240 || now < this._turnStamp;
    this.pending = (swung && !due) || (shifted && !settle && !this.dirty);             // (the caller draws another frame, so the last position is never left out)
    if (!(this.dirty || (shifted && settle) || (swung && due))) return false;
    this.pending = false;
    this._turnStamp = now;

    this.radius = radius;
    this.dir.copy(lightDir);
    const texel = (radius * 2) / this.mapSize;
    this._right.set(0, 1, 0).cross(lightDir);
    if (this._right.lengthSq() < 1e-6) this._right.set(1, 0, 0);
    this._right.normalize();
    this._up.copy(lightDir).cross(this._right).normalize();
    const cx = Math.round(focus.dot(this._right) / texel) * texel;
    const cy = Math.round(focus.dot(this._up) / texel) * texel;
    const cz = focus.dot(lightDir);
    this.center.set(0, 0, 0).addScaledVector(this._right, cx).addScaledVector(this._up, cy).addScaledVector(lightDir, cz);

    const reach = radius + 900;           // far enough back to catch hills between us and a low sun
    const light = this.light;
    light.target.position.copy(this.center);
    light.target.updateMatrixWorld();
    light.position.copy(this.center).addScaledVector(lightDir, reach);
    light.updateMatrixWorld();
    const cam = light.shadow.camera;
    cam.left = -radius; cam.right = radius; cam.top = radius; cam.bottom = -radius;
    cam.near = 1;
    cam.far = reach + radius * 1.5 + 300;
    cam.updateProjectionMatrix();
    light.shadow.normalBias = texel * 1.6;
    light.shadow.radius = 1.2;
    light.shadow.needsUpdate = true;
    this.dirty = false;
    return true;
  }
}
