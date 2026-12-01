// River shader, part: the shadows of bridges, quays and hulls on the water. Reads the cascaded shadow maps of
// the sun (three's directional lights, as every lit surface does) with a cheap four-tap filter: the first
// cascade that contains the point is used. The water is a level plane, so its depth in a map changes linearly
// across the map: each tap is compared with the plane's own depth there, and a hand's breadth of bias is
// enough - low hulls keep their shadows. Needs material.lights = true and three's light uniforms.
export const WATER_SHADOW_GLSL = /* glsl */`
#include <packing>
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
float wShadowCmp(sampler2D map, vec2 uv, float z){
  float d = unpackRGBAToDepth(textureLod(map, uv, 0.0));
  #ifdef USE_REVERSED_DEPTH_BUFFER
  return step(d, z);
  #else
  return step(z, d);
  #endif
}
float wShadowTap(sampler2D map, mat4 M, vec3 c){
  vec2 g = vec2(M[0][2], M[2][2]) * inverse(mat2(M[0][0], M[0][1], M[2][0], M[2][1]));   // depth per unit of uv on the plane y = const
  float bias = 0.08 * length(vec3(M[0][2], M[1][2], M[2][2]));                           // 8 cm towards the light
  #ifdef USE_REVERSED_DEPTH_BUFFER
  float z = c.z + bias;
  #else
  float z = c.z - bias;
  #endif
  vec2 e = 1.1 / vec2(textureSize(map, 0));
  vec2 o0 = vec2(-e.x, -0.4 * e.y), o1 = vec2(0.4 * e.x, -e.y);
  return 0.25 * (wShadowCmp(map, c.xy + o0, z + dot(g, o0)) + wShadowCmp(map, c.xy + o1, z + dot(g, o1))
    + wShadowCmp(map, c.xy - o0, z - dot(g, o0)) + wShadowCmp(map, c.xy - o1, z - dot(g, o1)));
}
#endif
// 1 in the sun, 0 in shadow
float wShadow(vec3 P){
  float sh = 1.0;
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  float found = 0.0; vec4 c;
  #pragma unroll_loop_start
  for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
    c = directionalShadowMatrix[ i ] * vec4(P, 1.0); c.xyz /= c.w;
    if (found < 0.5 && c.x > 0.01 && c.x < 0.99 && c.y > 0.01 && c.y < 0.99 && c.z > 0.0 && c.z < 1.0) { found = 1.0; sh = wShadowTap(directionalShadowMap[ i ], directionalShadowMatrix[ i ], c.xyz); }
  }
  #pragma unroll_loop_end
  #endif
  return sh;
}
`;
