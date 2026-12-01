// The frame as other shaders may read it. The scene is drawn in two passes:
//   LAYER.MAIN  - everything opaque (default layer). It is then resolved to FRAME.tColor / FRAME.tDepth.
//   LAYER.AFTER - objects that need the finished opaque scene behind them: water (reflection, refraction),
//                 soft particles, heat shimmer. Put a mesh there with mesh.layers.set(LAYER.AFTER) and call
//                 engine.useAfter(); its shader may sample FRAME.tColor (linear HDR, before exposure) and
//                 FRAME.tDepth, and still depth-tests against the opaque scene.
// Use FRAME as the uniforms object (spread it into your ShaderMaterial uniforms) and prepend FRAME_GLSL.
import * as THREE from 'three';

export const LAYER = { MAIN: 0, AFTER: 1 };
export const FRAME = {
  tColor: { value: null }, tDepth: { value: null },
  uRes: { value: new THREE.Vector2(1, 1) },                       // render-target size in pixels
  uDepthInfo: { value: new THREE.Vector4(0.5, 32000, 1, 0) },     // camera near, far, 1 if the depth buffer is reversed (1 = near), unused
  uProj: { value: new THREE.Matrix4() }, uProjInv: { value: new THREE.Matrix4() },
  uView: { value: new THREE.Matrix4() }, uViewInv: { value: new THREE.Matrix4() },
  uFrame: { value: new THREE.Vector4(0, 0, 0, 0) },               // seconds, frame number, exposure in use, unused
};
export const FRAME_GLSL = /* glsl */`
uniform sampler2D tColor, tDepth; uniform vec2 uRes; uniform vec4 uDepthInfo, uFrame;
uniform mat4 uProj, uProjInv, uView, uViewInv;
// View-space position (camera looks down -z) of the opaque scene at screen uv, from a depth-buffer value.
vec3 romeViewPos(vec2 uv, float depth){
  vec4 c = vec4(uv*2.0 - 1.0, uDepthInfo.z > 0.5 ? depth : depth*2.0 - 1.0, 1.0);
  vec4 v = uProjInv * c; return v.xyz / v.w;
}
float romeRawDepth(vec2 uv){ return texture2D(tDepth, uv).x; }
// Distance in front of the camera (metres, positive) of the opaque scene at uv; very large for the sky.
float romeSceneZ(vec2 uv){ float d = romeRawDepth(uv); return -romeViewPos(uv, d).z; }
vec3 romeSceneWorld(vec2 uv){ return (uViewInv * vec4(romeViewPos(uv, romeRawDepth(uv)), 1.0)).xyz; }
vec3 romeSceneColor(vec2 uv){ return texture2D(tColor, uv).rgb; }
// Screen uv of a world position (for screen-space reflection and refraction).
vec3 romeProject(vec3 world){ vec4 c = uProj * (uView * vec4(world, 1.0)); return vec3(c.xy / c.w * 0.5 + 0.5, c.w); }
`;
