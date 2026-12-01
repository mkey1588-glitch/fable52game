// Ground-truth ambient occlusion from the depth buffer (horizon search in screen-space slices, after
// Jimenez et al. 2016 and Intel's XeGTAO), written for half resolution without temporal accumulation:
// a 4x4 interleaved pattern of slice angles and step offsets that the 4-wide depth-aware blur removes
// exactly, so the result is the same every frame while the camera is still.
// Needs: tZ (distance, half-res), CAM_GLSL, NOISE_GLSL, uHalf (half-res size and texel),
// uAO (smallest radius m, largest radius m, radius per metre of distance, largest radius in half-res pixels),
// uFar (radius per metre of distance far away).
export const GTAO_GLSL = /* glsl */`
float fastAcos(float x){ float a = abs(x); float r = (-0.156583*a + 1.5707963) * sqrt(1.0 - a); return x >= 0.0 ? r : 3.14159265 - r; }
// P, N: view-space position and normal; z: distance; fc: pixel coordinate. Returns visibility 0..1.
float gtao(vec2 uv, vec3 P, vec3 N, float z, vec2 fc){
  vec3 V = normalize(-P);
  float R = max(clamp(z * uAO.z, uAO.x, uAO.y), z * uFar);            // from the air the radius grows with distance: streets and courts read as hollows
  float rp = R * 0.5 * uHalf.y / (uTan.y * z);                      // radius in half-res pixels
  if (rp > uAO.w) { R *= uAO.w / rp; rp = uAO.w; }
  if (rp < 1.5) return 1.0;
  float n1 = bayer4(fc), n2 = bayer4(fc.yx + vec2(1.0, 2.0));
  float from = R * 0.38, mul = -1.0 / (R - from), add = from / (R - from) + 1.0;
  float vis = 0.0;
  for (int s = 0; s < AO_SLICES; s++) {
    float phi = (float(s) + n1) * (3.14159265 / float(AO_SLICES));
    vec2 om = vec2(cos(phi), sin(phi));
    vec3 dir = vec3(om, 0.0);
    vec3 ortho = dir - dot(dir, V) * V;
    vec3 axis = normalize(cross(dir, V));
    vec3 pn = N - axis * dot(N, axis);
    float pl = length(pn) + 1e-6;
    float cosN = clamp(dot(pn, V) / pl, 0.0, 1.0);
    float n = sign(dot(ortho, pn)) * fastAcos(cosN);
    float low0 = cos(n + 1.5707963), low1 = cos(n - 1.5707963);
    float h0 = low0, h1 = low1;
    for (int k = 0; k < AO_STEPS; k++) {
      float t = (float(k) + fract(n2 + float(s) * 0.5)) / float(AO_STEPS); t *= t;
      vec2 off = om * (1.0 + t * (rp - 1.0)) * uHalf.zw;
      vec2 ua = uv + off, ub = uv - off;
      vec3 da = viewAt(ua, texture2D(tZ, ua).x) - P, db = viewAt(ub, texture2D(tZ, ub).x) - P;
      float la = length(da), lb = length(db);
      float ca = mix(low0, dot(da, V) / la, clamp(la * mul + add, 0.0, 1.0));
      float cb = mix(low1, dot(db, V) / lb, clamp(lb * mul + add, 0.0, 1.0));
      h0 = max(h0, ca); h1 = max(h1, cb);
    }
    float a0 = n + clamp(-fastAcos(h1) - n, -1.5707963, 1.5707963);
    float a1 = n + clamp(fastAcos(h0) - n, -1.5707963, 1.5707963);
    float sn = sin(n);
    vis += pl * ((cosN + 2.0*a0*sn - cos(2.0*a0 - n)) + (cosN + 2.0*a1*sn - cos(2.0*a1 - n))) * 0.25;
  }
  return clamp(vis / float(AO_SLICES), 0.0, 1.0);
}
`;
