// Shadows of the clouds on the ground: a factor on direct sun and moon light, the same function for every
// lit surface, the water and the foliage. (Owner: sky and atmosphere.)
// The clouds are one field over the land (sky_clouds.js draws it into a tiling map 24 km across); the sky
// shows that field from below, and here the same map is read where the ray from the surface towards the
// light crosses the cloud layer. Its green channel is how much direct light a column of cloud lets through.
import * as THREE from 'three';

const clear = new THREE.DataTexture(new Uint8Array([0, 255, 0, 255]), 1, 1); clear.needsUpdate = true;
export const CLOUD_TILE = 24000;                         // metres covered by the cloud map before it repeats
export const CLOUD_U = {
  uCloudS: { value: new THREE.Vector4(2000, 1 / CLOUD_TILE, 1.5, 1) },   // height of the shadowing layer (m), 1 / tile, blur (mip level), strength
  uCloudT: { value: clear },                             // the cloud map (g: light let through; see sky_clouds.js)
};
// float romeCloudShade(vec3 worldPos): 1 = full sun, towards 0 under thick cloud.
export const CLOUD_GLSL = /* glsl */`
uniform vec4 uCloudS; uniform sampler2D uCloudT;
float romeCloudShade(vec3 wpos){
  vec2 p = wpos.xz + uSunDir.xz * ((uCloudS.x - wpos.y) / max(uSunDir.y, 0.06));
  return mix(1.0, textureLod(uCloudT, p*uCloudS.y, uCloudS.z).g, uCloudS.w);
}
`;
// Called once per frame before rendering (after sky.update, which moves the cloud field on and redraws its map).
export function updateCloudShade(app) {
  const c = app.sky && app.sky.clouds;
  if (!c) return;
  c.shade();
  if (c.below.visible && !c.after && app.engine && app.engine.useAfter) { c.after = true; app.engine.useAfter(); }   // clouds seen from above are laid over the scene
}
