// The sky over Rome: the dome, the lights of the scene derived from it, and the reflection environment.
// Parts: sky_atmo / sky_view / sky_lut (the air: scattering tables), sky_probe (measuring the sky that is drawn),
// sky_light (ephemeris, haze, the eye's adaptation at dusk), sky_dome + sky_hills + sky_night + sky_stars +
// sky_storm (what the dome shows), sky_noise / sky_clouds / sky_march / sky_pano (the clouds), and fog.js and
// cloudshade.js (what every surface shares with the sky).
// For other systems: sun, moon (unit vectors), lightDir / lightColor / lightIntensity (the light that casts
// shadows: sun or moon), sunColor, skyAmb, groundAmb, fogColor (mean of the horizon), night 0..1, cloud, storm,
// hour, hemi, air { table, light, haze (1/km), hazeH (km), g1, g2, gMix }, clouds (the field: cover, base, depth).
// skyAmb is what fills the shade: skylight taken most of the way to white, plus the warm light thrown back by
// sunlit walls; the environment map keeps more of the sky's own colour, for the river and polished stone.
import * as THREE from 'three';
import { GU } from './materials.js';
import { SkyTables } from './sky_lut.js';
import { SkyProbe } from './sky_probe.js';
import { DOME_VERT, domeFragment } from './sky_dome.js';
import { FOG_U, setFogUniforms } from './fog.js';
import { HILLS_PARS, HILLS_LATE } from './sky_hills.js';
import { SkyClouds } from './sky_clouds.js';
import { CLOUDS_PARS, CLOUDS_BODY } from './sky_march.js';
import { NIGHT_PARS, NIGHT_BODY } from './sky_night.js';
import { makeStars, skyRotation, GALAXY } from './sky_stars.js';
import { Lightning, FLASH_PARS, FLASH_BODY } from './sky_storm.js';
import { sunDirection, moonDirection, hazeFor, skyGain, sunGain, broadBand, beam, sstep, SUN_E0, MOON_E0 } from './sky_light.js';
export { sunDirection, moonDirection };

const RAD = 180 / Math.PI, V = () => new THREE.Vector3();
const _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _f = V(), _g = V(), _h = V();
const _v2 = new THREE.Vector2(), _cold = new THREE.Color(0.72, 0.8, 1);
const lum = (v) => 0.2126 * (v.r ?? v.x) + 0.7152 * (v.g ?? v.y) + 0.0722 * (v.b ?? v.z);

export class Sky {
  constructor(scene, renderer) {
    this.scene = scene; this.renderer = renderer;
    this.sun = V(); this.moon = V(); this.lightDir = V().set(0.3, 0.8, 0.5).normalize();
    this.sunColor = new THREE.Color(1, 1, 1); this.lightColor = new THREE.Color(1, 1, 1); this.lightIntensity = 1;
    this.skyAmb = new THREE.Color(); this.groundAmb = new THREE.Color(); this.fogColor = new THREE.Color();
    this.night = 0; this.cloud = 0.25; this.storm = 0; this.hour = 12;
    this.tables = new SkyTables(renderer);
    this.air = { table: this.tables.view.texture, light: V().set(0, 1, 0), haze: 0.1, hazeH: 1.2, g1: 0.76, g2: 0.95, gMix: 0.2 };
    this.probe = new SkyProbe(renderer, this.tables, FOG_U);
    this.clouds = new SkyClouds(renderer); this.lightning = new Lightning(); this.thunder = null;
    this.uniforms = { ...GU, uSun: { value: this.sun }, uMoon: { value: this.moon }, uSunDisc: { value: V() }, uGround: { value: V() },
      uBounce: { value: V() }, uHillSun: { value: V() }, uHillSky: { value: V() }, uEye: { value: V().set(0, 50, 0) }, uEnv: { value: 0 }, uEnvTint: { value: new THREE.Vector4(0.82, 0.96, 1.22, 0) },
      ...this.clouds.pano.uniforms, tNoise: { value: this.clouds.noise }, uSkyRot: { value: new THREE.Matrix3() }, uGalaxy: { value: GALAXY },
      uMoonCol: { value: V() }, uPole: { value: V().set(0, Math.sin(41.9 * Math.PI / 180), -Math.cos(41.9 * Math.PI / 180)) }, uStarK: { value: 0 },
      uStarZ: { value: renderer.capabilities.reversedDepthBuffer ? 0 : 1 }, uFarZ: { value: renderer.capabilities.reversedDepthBuffer ? 0 : 1 }, uPx: { value: 1 }, uFlash: { value: this.lightning.flash } };
    // drawn after everything opaque, on the far plane: only the sky that is seen is paid for
    const shader = { side: THREE.BackSide, depthWrite: false, depthTest: true, fog: false, vertexShader: DOME_VERT,
      fragmentShader: domeFragment([{ pars: NIGHT_PARS, body: NIGHT_BODY }, { pars: CLOUDS_PARS, body: CLOUDS_BODY }, { pars: FLASH_PARS, body: FLASH_BODY }, { pars: HILLS_PARS, late: HILLS_LATE }]) };
    this.dome = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 4), new THREE.ShaderMaterial({ uniforms: this.uniforms, ...shader }));
    this.dome.frustumCulled = false; this.dome.renderOrder = 1000; scene.add(this.dome);
    this.stars = makeStars(this.uniforms); scene.add(this.stars); scene.add(this.clouds.below);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1); this.hemi.layers.enableAll(); scene.add(this.hemi);
    this.envScene = new THREE.Scene();                 // reflection environment, painted by the dome alone
    this.envDome = new THREE.Mesh(this.dome.geometry, new THREE.ShaderMaterial({ uniforms: { ...this.uniforms, uEnv: { value: 1 } }, ...shader }));
    this.envDome.scale.setScalar(50); this.envScene.add(this.envDome);
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.envRT = null; this._envKey = -1; this._envClock = 0; this._eyeKm = 0.05; this._lastHour = null; this._redraw = true; this._envAgain = 0; this._dt = 0.016; this._frame = 0; this._envLevel = 1;
    this._E = V(); this._floor = V(); this._deck = V(); this._eyeAt = V(); this._slot = 0; this._fast = false;
  }
  // hour: solar hour 0..24; weather: { cloud 0..1, storm 0..1 }
  update(hour, weather, dt, timeSec) {
    this.hour = hour; this.cloud = weather.cloud; this.storm = weather.storm; this._dt = dt;
    sunDirection(hour, this.sun); moonDirection(hour, this.moon);
    const altS = Math.asin(this.sun.y) * RAD, altM = Math.asin(this.moon.y) * RAD, air = this.air;
    this.night = 1 - THREE.MathUtils.smoothstep(this.sun.y, -0.20, 0.02);
    // the air and the table of the sky, lit by the sun or, deep in the night, by the moon
    air.haze = hazeFor(hour, weather); this.tables.setHaze(air.haze);
    const bySun = altS > -16;
    if (bySun) { air.light.copy(this.sun); this._E.copy(SUN_E0).multiplyScalar(skyGain(altS) * sstep(altS, -16, -13)); }
    else { air.light.copy(this.moon); this._E.copy(MOON_E0).multiplyScalar(sstep(altS, -16, -19) * sstep(altM, -3, 4)); }
    // the glow of the haze round the light: strongly forward in clear air; under a deck of cloud the light below is
    // diffuse and the glow spreads out. (The moon is shown far dimmer than its light: so must its glare be.)
    const cov = this.clouds.cover * this.clouds.cover;
    if (bySun) { air.g1 = 0.76 - 0.5 * cov; air.g2 = 0.95 - 0.55 * cov; air.gMix = 0.2; } else { air.g1 = 0.6 - 0.35 * cov; air.g2 = 0.9 - 0.5 * cov; air.gMix = 0.04; }
    this._floor.set(0.0021, 0.0027, 0.0048).multiplyScalar(this.night);          // airglow and starlight: the sky is never black
    setFogUniforms(this);
    // The small passes take turns, so that a frame draws at most one of them (and the clouds' tiles on the frames
    // between): of every eight frames the sky's table on the second and sixth, the measuring probe on the fourth,
    // the map of the cloud field on the eighth. After a leap in time, and while the hours race, all of them at once.
    const slot = this._slot = this._frame++ & 7, jump = this._lastHour === null || Math.abs(hour - this._lastHour) > 0.2, fast = !jump && Math.abs(hour - this._lastHour) > 0.002;
    this._lastHour = hour; this._fast = fast;
    this.clouds.update(weather, GU.uWind.value, dt, jump || slot === 7);
    // under a deck of cloud the air below is in shadow: its glow comes from the grey light of the deck instead
    const veil = 0.85 * this.clouds.cover * this.clouds.cover;
    this._E.multiplyScalar(1 - 0.9 * veil); this._floor.addScaledVector(this._deck, 0.42 * veil);
    this._view = [air.light.y, 1 - 0.8 * this.clouds.cover * this.clouds.cover];
    if (jump || fast || slot === 1 || slot === 5) this.tables.drawView(this._view[0], this._E, this._eyeKm, this._floor, this._view[1]);
    if (jump) this._redraw = true;                      // a leap in time: the clouds are drawn afresh, all at once
    if (jump || fast || slot === 3) this.probe.measure(this.sun.y, this.moon.y, this._eyeKm, jump || this.probe.failed);
    this._lights(altS, altM);
    const L = this.lightning; L.update(dt, this.storm, this.uniforms.uEye.value);
    if (L.thunder) { this.thunder = L.thunder; L.thunder = null; }                      // handed to the sound by updateFog()
    if (L.level > 0.001) { this.hemi.intensity = 0.62 + 5 * L.level; this.hemi.color.lerp(_cold, Math.min(1, L.level * 2)); }
    const u = this.uniforms;
    skyRotation(hour, u.uSkyRot.value); u.uStarK.value = sstep(this.night, 0.5, 0.95) * (1 - 0.7 * this.storm); this.stars.visible = u.uStarK.value > 0.003;
    broadBand(this.probe.get(1, _a), u.uMoonCol.value).multiplyScalar(0.62).multiply(_b.set(1, 0.98, 0.92));
    broadBand(this.probe.get(0, _a), u.uSunDisc.value).multiply(SUN_E0).multiplyScalar(26 * sunGain(altS));
    GU.uNight.value = this.night; GU.uSunDir.value.copy(this.lightDir); GU.uSunCol.value.copy(this.lightColor).multiplyScalar(this.lightIntensity);
  }
  // The lights of the scene from the measured sky: direct sun or moon, skylight from above, bounce from below.
  _lights(altS, altM) {
    const P = this.probe, air = this.air, storm = this.storm;
    const sunE = broadBand(beam(P.get(0, _a), altS, air.haze, _a), _a, altS).multiply(SUN_E0).multiplyScalar(sunGain(altS) * Math.pow(1 - storm, 1.6));
    const moonE = beam(P.get(1, _b), altM, air.haze, _b).multiply(MOON_E0).multiplyScalar((0.2 + 0.8 * this.night) * (1 - 0.8 * storm));
    const sI = Math.max(sunE.x, sunE.y, sunE.z), mI = Math.max(moonE.x, moonE.y, moonE.z);
    if (sI > 1e-5) this.sunColor.setRGB(sunE.x / sI, sunE.y / sI, sunE.z / sI);
    const E = sI >= mI ? sunE : moonE, I = Math.max(sI, mI), fade = sstep(Math.abs(sI - mI) / (sI + mI + 1e-6), 0, 0.6);
    this.lightDir.copy(sI >= mI ? this.sun : this.moon);
    if (this.lightDir.y < 0.03) { this.lightDir.y = 0.03; this.lightDir.normalize(); }
    this.lightColor.setRGB(E.x / (I + 1e-9), E.y / (I + 1e-9), E.z / (I + 1e-9)); this.lightIntensity = I * fade;
    const dome = P.get(2, _c), ring = P.get(3, _d);
    // skylight: the clear dome where it shows, the lit cloud where it does not (bright under broken cloud, dim under a storm)
    const cover = this.clouds.cover, veil = 0.85 * cover * cover, cs = this.clouds.light;
    _h.copy(cs.uClSun.value).multiplyScalar(0.28).addScaledVector(cs.uClAmb.value, 0.4).multiplyScalar((1 - 0.5 * storm) * 0.95);
    this._deck.copy(_h);
    dome.multiplyScalar(1 - veil).addScaledVector(_h, veil);
    // skylight as it fills the shade: cool but near white by day (a street is lit as much by its walls as by the
    // blue above), bluer at dusk and dawn, whatever rose and violet the sky itself shows then
    const tw = sstep(altS, 5, -3), dl = lum(dome), tint = this.uniforms.uEnvTint.value;
    tint.set(0.97 - 0.09 * tw, 1 - 0.03 * tw, 1.05 + 0.10 * tw, 0.3 + 0.25 * tw);      // (the reflections keep most of the sky's colour: the river mirrors them)
    dome.set(dome.x + (dl * tint.x - dome.x) * 0.85, dome.y + (dl * tint.y - dome.y) * 0.85, dome.z + (dl * tint.z - dome.z) * 0.85);
    // ... and opens up to it more than the camera's exposure does: at dusk the streets are dim, not black
    const dusk = 1 + 1.3 * sstep(altS, 4, -3) * sstep(altS, -14, -8); this.envDome.material.uniforms.uEnv.value = dusk;
    // ... plus what sunlit walls and ground throw back into the shade beside them
    const back = 0.085 * fade * (0.35 + 0.65 * Math.max(0, this.lightDir.y));           // (plaster, brick, tile: warm)
    this.skyAmb.setRGB(dome.x, dome.y, dome.z).multiplyScalar(1.6 * dusk);
    this.skyAmb.r += back * E.x; this.skyAmb.g += back * 0.84 * E.y; this.skyAmb.b += back * 0.62 * E.z;  // (plaster, brick, tile: warm)
    const down = _e.copy(E).multiplyScalar(Math.max(0, this.lightDir.y) * fade / Math.PI).add(dome);     // radiance of a white ground
    this.groundAmb.setRGB(0.34 * down.x, 0.29 * down.y, 0.22 * down.z).multiplyScalar(0.3 * dusk);
    this.hemi.color.copy(this.skyAmb); this.hemi.groundColor.copy(this.groundAmb); this.hemi.intensity = 0.62;
    this.fogColor.setRGB(ring.x, ring.y, ring.z);
    // the clouds stand higher than the city: they keep the sun longer, and less reddened
    const cl = this.clouds.light, gC = Math.min(skyGain(altS), 6) * (1 - 0.75 * storm);
    const sunC = broadBand(P.get(7, _f), _f).multiply(SUN_E0).multiplyScalar(gC), sunH = broadBand(P.get(8, _g), _g).multiply(SUN_E0).multiplyScalar(skyGain(altS));
    const byMoon = Math.max(sunC.x, sunC.y, sunC.z) < mI;
    if (byMoon) { sunC.copy(moonE); sunH.copy(moonE); }
    cl.uClDir.value.copy(byMoon ? this.moon : this.sun); if (cl.uClDir.value.y < -0.03) { cl.uClDir.value.y = -0.03; cl.uClDir.value.normalize(); }
    cl.uClSun.value.copy(sunC).multiplyScalar(0.21 * (1 - 0.35 * storm)); cl.uClHigh.value.copy(sunH).multiplyScalar(0.27);   // storm cloud is dense and dark
    cl.uClAmb.value.copy(dome).multiplyScalar(1.15); cl.uClLand.value.set(0.20 * down.x, 0.19 * down.y, 0.16 * down.z);
    this.uniforms.uGround.value.set(0.16 * down.x, 0.15 * down.y, 0.11 * down.z);
    this.uniforms.uHillSun.value.set(0.075 * E.x, 0.090 * E.y, 0.065 * E.z).multiplyScalar(fade / Math.PI);   // wooded hills: dark
    this.uniforms.uHillSky.value.set(0.075 * dome.x, 0.090 * dome.y, 0.065 * dome.z);
    this.uniforms.uBounce.value.set(0.20 * down.x, 0.18 * down.y, 0.15 * down.z);
  }
  follow(camera) {
    this.dome.position.copy(camera.position); this.uniforms.uEye.value.copy(camera.position);
    const km = Math.max(0.002, camera.position.y * 0.001), leap = Math.abs(km - this._eyeKm) > 0.15 * (km + this._eyeKm) + 0.02;
    this._eyeKm = km;
    if (leap && this._view) this.tables.drawView(this._view[0], this._E, km, this._floor, this._view[1]);     // a leap in height: the sky from there, before the clouds are drawn
    // the clouds' tiles on frames without a small pass: every fourth frame (a whole panorama in two seconds), every
    // other frame while the visitor travels fast or high, or the hours race
    const quick = this._fast || camera.position.y > 900 || this._eyeAt.distanceToSquared(camera.position) > 0.04; this._eyeAt.copy(camera.position);
    this.clouds.draw(camera, this._redraw, quick ? !(this._slot & 1) : !(this._slot & 3)); this._redraw = false; this.uniforms.uPx.value = this.renderer.getDrawingBufferSize(_v2).y / 1100;
    // refresh the reflection environment when the light has changed enough, and every few seconds while clouds
    // drift across it (the river mirrors it); after the clouds, which it shows
    this._envClock += this._dt;
    const key = Math.round(this.hour * 12) + Math.round(this.cloud * 10) * 1000 + Math.round(this.storm * 10) * 100000;
    if (this._envAgain > 0 && (this._envAgain -= this._dt) <= 0) this._envKey = -2;      // once more when the clouds have caught up
    if ((key !== this._envKey && (this._envClock > 0.35 || this._envKey < 0)) || this._envClock > (this.clouds.cover > 0.03 ? 2.5 : 30)) {
      if (key !== this._envKey && this._envKey !== -2) this._envAgain = 0.9;
      this._envKey = key; this._envClock = 0;
      const rt = this.pmrem.fromScene(this.envScene, 0, 1, 200);
      if (this.envRT) this.envRT.dispose();
      this.envRT = rt; this.scene.environment = rt.texture; this._envLevel = lum(this.skyAmb) + 1e-6;
    }
    // between refreshes the reflections follow the brightness of the sky (it matters when the hours race)
    this.scene.environmentIntensity = Math.min(4, Math.max(0.1, (lum(this.skyAmb) + 1e-6) / this._envLevel));
  }
}
