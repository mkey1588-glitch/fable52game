// The patch of shade under a standing bird (the cascaded shadow maps cannot hold anything so small and so
// close to the ground): a soft dark oval on the surface, drawn out away from the sun.
// aS0 = centre on the ground, radius (m); aS1 = (direction of the shadow x, z, stretch, darkness)
export const blobVert = () => /* glsl */`
attribute vec4 aS0, aS1; varying vec3 vQ;
void main(){
  vec2 d = aS1.xy; vec3 c = aS0.xyz + (vec3(d.y, 0.0, -d.x) * position.x + vec3(d.x, 0.0, d.y) * (position.y * aS1.z + aS1.z - 1.0)) * aS0.w;
  vec3 toCam = cameraPosition - c; float dist = length(toCam);
  vQ = vec3(position.xy, aS1.w * (1.0 - smoothstep(18.0, 30.0, dist)));
  c += toCam / dist * (0.01 + 0.003 * dist);
  gl_Position = projectionMatrix * viewMatrix * vec4(c, 1.0);
}`;
export const blobFrag = () => /* glsl */`
varying vec3 vQ;
void main(){
  float a = (1.0 - smoothstep(0.15, 1.0, length(vQ.xy))) * vQ.z; if (a < 0.004) discard;
  gl_FragColor = vec4(0.0, 0.0, 0.0, a);
}`;
