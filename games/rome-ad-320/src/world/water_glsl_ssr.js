// River shader, part: screen-space reflection. The reflected ray is followed across the screen from the
// water point towards its vanishing point; depth-buffer values are affine along that line, so each step is
// one fetch and a compare. Steps grow with distance (contact reflections stay sharp). When the ray goes out
// of sight behind something, the place where it disappeared is found by bisection: if it touched the surface
// there, that is the reflection; if it merely passed behind an edge, the march goes on.
// Returns the colour found and how far to trust it.
export const WATER_SSR_GLSL = /* glsl */`
#define W_SSR_STEPS 24                              // at most; fewer where the ray is short on screen
#define W_SSR_REFINE 5
#define W_UV(s) vec2(clamp(uv0.x + duv.x * (s), 0.001, 0.999), uv0.y + duv.y * (s))
vec4 wSSR(vec3 R, vec2 uv0, float d0, float jitter){
  vec4 dH = uWVP * vec4(R, 0.0);                       // clip-space direction; w = how fast the ray recedes
  if (dH.w < 0.02) return vec4(0.0);                   // towards the eye: nothing on screen to find
  float c = W_C, raw0 = W_D / d0 - c;
  vec2 duv = dH.xy / dH.w * 0.5 + 0.5 - uv0; float draw = -c - raw0;
  // end of the march: the top of the screen, or where the ray has climbed above anything that stands by the river.
  // Past the sides the picture is taken to go on as its last column does (see W_UV).
  float sEnd = 1.0;
  if (duv.y > 1e-6) sEnd = min(sEnd, (1.0 - uv0.y) / duv.y); else if (duv.y < -1e-6) sEnd = min(sEnd, -uv0.y / duv.y);
  float tw = 90.0 / max(R.y, 1e-3) * dH.w; sEnd = min(sEnd, tw / (d0 + tw));
  float len = length(duv * uRes) * sEnd, n = clamp(len / 22.0, 5.0, float(W_SSR_STEPS - 1));
  float sPrev = 0.0, scPrev = 0.0, sHit = -1.0, trust = 0.0; bool front = true;
  for (int i = 0; i < W_SSR_STEPS; i++) {
    if (float(i) > n) break;
    // the first step is always short (what touches the water right here); the others are dithered
    float f = min((float(i) - 1.0 + jitter) / (n - 1.0), 1.0), s = i == 0 ? sEnd * min(2.5 / len, 0.5) : max(sEnd * f * (0.35 + 0.65 * f), sPrev);
    float sc = wRaw(W_UV(s)), rr = raw0 + draw * s;
    bool behind = sc > rr * 1.0004 + 1e-8;
    if (front && (behind || scPrev > rr)) {             // went out of sight, or reached the depth of what it was flying towards
      float a = sPrev, b = s;
      if (behind) {                                    // out of sight during this step: where exactly?
        for (int k = 0; k < W_SSR_REFINE; k++) {
          float m = 0.5 * (a + b);
          if (wRaw(W_UV(m)) > (raw0 + draw * m) * 1.0004 + 1e-8) b = m; else a = m;
        }
      } else {                                         // flew past the top of something? did it touch the face just below the edge?
        b = clamp(1.0 - d0 / wLin(scPrev), sPrev, s);
        b = clamp(1.0 - d0 / wLin(wRaw(W_UV(b))), sPrev, s); a = b;
      }
      float dr = wLin(raw0 + draw * b), ds = wLin(wRaw(W_UV(b)));
      float tol = 0.3 + 0.03 * ds + (dr - wLin(raw0 + draw * a)) * 1.5, off = behind ? dr - ds : abs(dr - ds);
      vec2 uvb = W_UV(b);                              // only what stands above the water can be mirrored in it
      float yb = cameraPosition.y + ds * (dot(uWUp.xy, uvb - 0.5) + uWUp.z);
      if (off < tol * 2.0 && yb > -0.03) { sHit = b; trust = 1.0 - smoothstep(tol, tol * 2.0, off); break; }
    }
    front = !behind; sPrev = s; scPrev = sc;
  }
  if (sHit < 0.0) return vec4(0.0);
  vec2 uvh = W_UV(sHit); float over = abs(uv0.x + duv.x * sHit - uvh.x);          // how far outside the picture the ray really was
  trust *= (1.0 - smoothstep(0.0, 0.2, over)) * smoothstep(1.0, 0.92, uvh.y);
  return vec4(textureLod(tColor, uvh, 0.0).rgb, trust);
}
`;
