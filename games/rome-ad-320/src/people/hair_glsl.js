// Hair, beards and fur on figures: shading and coverage. Hair meshes are cards and locks; this function may
// thin them into strands (coverage below 1 is drawn with alpha-to-coverage, so edges feather). (Owner: body.)
//   uv    as the hair meshes define (by default u across a lock, v from root 0 to tip 1)
//   mat   the vertex's material data: x class (2 hair, 8 fur), y colour slot, z and w the two free parameters
//   look  x: trait of the colour slot (for hair: grey 0..1), yzw: wet, dirt, sweat of the figure
// Returns coverage 0..1 and may change the colour and roughness.
export const HAIR_GLSL = /* glsl */`
float figHair(vec2 uv, vec4 mat, vec4 look, inout vec3 alb, inout float rough){
  alb *= 0.75 + 0.5*fract(sin(dot(floor(uv*vec2(140.0, 6.0)), vec2(12.9898, 78.233)))*43758.5453);
  return 1.0;
}
`;
