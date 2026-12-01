// The cloud field: where the cumulus stand over the land, how high they are heaped and how much light they
// let through. One tiling map (CLOUD_TILE across), redrawn every eighth frame from the noise texture as the
// field drifts with the wind and slowly changes shape. The sky (sky_march.js) and the ground (cloudshade.js)
// both read this map, so the shadows on the city are those of the clouds overhead.
//   r: how far inside a heap (0 at its rim, below zero in clear sky, rising towards its middle like 1 - (d/R)^2): the
//      cloud's top stands at k sqrt(r) of the layer's depth - a half-ellipsoid three quarters as high as its radius
//   g: direct light let through by the column
//   b: height of the cloud's top with its bulges, as a fraction of the layer's depth (0 = clear sky)
//   a: the bulges (0..1), which raise the surface by up to 0.13 of the depth, less towards the rim (clG in sky_march.js)
import * as THREE from 'three';
import { fsPass, target } from './sky_lut.js';
import { makeCloudNoise } from './sky_noise.js';
import { CLOUD_U, CLOUD_TILE } from './cloudshade.js';
import { CloudPano } from './sky_pano.js';

const MAP_FRAG = /* glsl */`
precision highp float; varying vec2 vUv;
uniform sampler2D tNoise; uniform vec4 uMapO, uMapO2, uMapP;   // offsets of the three scales; (threshold, depth of the layer m, storm, height per sqrt(r))
void main(){
  // the lie of the land is bent a little, so that no outline is an arc of a circle
  vec2 w = vec2(texture2D(tNoise, vUv*2.0 + vec2(0.11, 0.53)).b, texture2D(tNoise, vUv*2.0 + vec2(0.71, 0.19)).b) - 0.5;
  vec2 q = vUv + w*0.022;
  vec4 a = texture2D(tNoise, q + uMapO.xy), b = texture2D(tNoise, q*2.0 + uMapO.zw), c = texture2D(tNoise, q*4.0 + uMapO2.xy);
  float thr = uMapP.x + (0.5 - a.b)*0.55;                                                  // fields of cloud with lanes of clear sky
  // a heap, with smaller heaps on and beside it at half and a quarter the size: under the square root a cluster of
  // bulges, and here and there a small cloud on its own
  float t = (a.r - thr + 0.30*(b.r - 0.45) + 0.14*(c.r - 0.45)) * (1.0 + 0.5*uMapP.z);
  float v = 0.78 + 0.44*smoothstep(0.3, 0.7, b.b);                                         // how vigorous the growth is hereabouts
  t = t > 0.0 ? min(t*v*v, 0.74/(uMapP.w*uMapP.w)) : max(t, -0.25);                        // (the lid: the top of the layer; outside, r runs on below zero)
  float bump = c.g*0.6 + b.g*0.4, sr = sqrt(max(t, 0.0));                                  // bulges on the heaps
  float top = min(uMapP.w*sr + 0.13*bump*min(1.0, 2.5*sr), 1.0);
  float floor_ = 0.07*(1.0 - uMapP.z)*(1.0 - uMapP.z);                                     // a little sun leaks through fair-weather cloud, none through a storm
  float through = floor_ + (1.0 - floor_)*exp(-top*uMapP.y*0.011);
  gl_FragColor = vec4(t, through, top, bump);
}`;

const V = () => ({ value: new THREE.Vector3() });

export class SkyClouds {
  constructor(renderer) {
    this.renderer = renderer;
    this.noise = makeCloudNoise(renderer);
    this.map = target(1024, 1024, { wrap: THREE.RepeatWrapping, mips: true, minFilter: THREE.LinearMipmapLinearFilter });
    this.pMap = fsPass(MAP_FRAG, { tNoise: { value: this.noise }, uMapO: { value: new THREE.Vector4(0.13, 0.57, 0.31, 0.83) }, uMapO2: { value: new THREE.Vector4(0.47, 0.29, 0, 0) },
      uMapP: { value: new THREE.Vector4(0.6, 900, 0, 0) } });
    this.base = 1700; this.depth = 900; this.cover = 0.25; this.storm = 0; this.frame = 0;
    this.drift = new THREE.Vector2();                    // how far the field has travelled (m)
    this.shear = new THREE.Vector2();                    // how far the top of the layer is blown ahead of its base (m)
    CLOUD_U.uCloudT.value = this.map.texture;
    this.light = { uClDir: V(), uClSun: V(), uClAmb: V(), uClLand: V(), uClHigh: V() };   // set by the Sky every frame
    this.cirrus = 0.4; this.tileInv = 1 / CLOUD_TILE; this.rise = 2.2;
    this.pano = new CloudPano(renderer, this.map.texture, this.noise);                // the clouds as seen
    this.below = this.pano.below;
  }
  draw(camera, all = false, march = true) { this.pano.draw(camera, this, all, march); }
  // weather: { cloud, storm }; wind: GU.uWind value (x, z direction, speed m/s at the ground, gustiness)
  // redraw: draw the map of the field now (the Sky asks for it every eighth frame: the field moves a metre in that time)
  update(weather, wind, dt, redraw = true) {
    const cloud = weather.cloud || 0, storm = weather.storm || 0;
    this.cover = Math.min(1, cloud + (1 - cloud) * Math.min(1, storm * 1.5)); this.storm = storm;
    this.depth = 800 + 500 * cloud + 1500 * storm; this.cirrus = Math.min(1, 0.14 + 0.6 * cloud + 0.4 * storm);
    const speed = 6 + 2.2 * wind.z;                      // the wind aloft is stronger than in the streets
    this.drift.x += wind.x * speed * dt; this.drift.y += wind.y * speed * dt;
    this.shear.set(wind.x, wind.y).multiplyScalar(this.depth * (0.2 + 0.03 * wind.z));
    this.rise = (0.72 + 1.2 * storm) * 949 / this.depth; // a heap is three quarters as high as its radius (949 m: radius per sqrt(r) of the noise); storm cloud is piled higher
    if (!redraw && this.frame++ > 1) return;
    const o = this.pMap.uniforms.uMapO.value, o2 = this.pMap.uniforms.uMapO2.value, p = this.pMap.uniforms.uMapP.value, dx = this.drift.x / CLOUD_TILE, dz = this.drift.y / CLOUD_TILE;
    o.set(0.13 - dx, 0.57 - dz, 0.31 - 2 * (dx * 1.15 - dz * 0.04), 0.83 - 2 * (dz * 1.15 + dx * 0.04));      // the scales drift a little apart: the clouds change as they go
    o2.set(0.47 - 4 * (dx * 0.9 + dz * 0.05), 0.29 - 4 * (dz * 0.9 - dx * 0.05), 0, 0);
    p.set(0.76 - 0.95 * this.cover, this.depth, storm, this.rise);
    this.pMap.render(this.renderer, this.map);
  }
  // uniforms of the shadow on the ground
  shade() { CLOUD_U.uCloudS.value.set(this.base + 0.35 * this.depth, 1 / CLOUD_TILE, 2.1, 1); }
}
