// River shader, part: what disturbs the surface from above - the hulls on the river (uBoats: x, z, heading,
// speed; up to eight) with their V-wakes, the churned track astern and the rings round the oars, and rain.
export const WATER_WAKE_GLSL = /* glsl */`
// Adds to slope (world x, z); returns (froth in the wake track, nearness of a hull 0..1).
vec2 wBoats(vec2 p, inout vec2 slope){
  float t = uTime, froth = 0.0, near = 0.0;
  for (int i = 0; i < 8; i++) {
    vec4 b = uBoats[i]; if (b.w <= 0.0) continue;
    vec2 d = p - b.xy; if (dot(d, d) > 16500.0) continue;
    float c = uWBoatD[i].x, s = uWBoatD[i].y;                      // cos, sin of the heading
    float al = d.x * c + d.y * s, la = -d.x * s + d.y * c;         // ahead of the hull, to its side
    if (al > 9.0 || al < -120.0 || abs(la) > 46.0) continue;
    float back = max(0.0, -al), k = min(1.0, b.w * 0.7), sg = la < 0.0 ? -1.0 : 1.0;
    float x = (abs(la) - 0.34 * back - 1.0) / (0.55 + 0.035 * back);
    float arm = exp(-x * x) * exp(-back * 0.028) * smoothstep(8.0, 0.0, al) * k;
    float ph = back * 2.4 + abs(la) * 1.7 - t * 4.6;
    vec2 g = arm * 0.052 * cos(ph) * vec2(2.4, 1.7 * sg);            // d/d(ahead), d/d(side)
    float r2 = dot(d, d), r = sqrt(r2) + 1e-3; near = max(near, exp(-r2 * 0.012));
    float ring = exp(-r2 * 0.06) * 0.07 * cos(r * 3.6 - t * 4.2);   // rings round the oars
    g += ring * vec2(al, la) / r;
    float track = exp(-la * la * 0.55) * exp(-back * 0.06) * step(al, 1.5) * k;
    g += track * 0.10 * vec2(sin(al * 5.1 + t * 3.0 + la * 2.0), cos(la * 6.3 - t * 2.3 + al));
    slope += vec2(c, s) * g.x + vec2(-s, c) * g.y;
    froth = max(froth, max(track * smoothstep(40.0, 2.0, back), arm * smoothstep(0.7, 1.0, cos(ph)) * exp(-back * 0.07) * 0.7));
  }
  return vec2(froth, near);
}
// Rain: rings spreading from drops near the eye; further off only a dulled, pitted surface (in wSurface).
vec2 wRain(vec2 p, float px){
  vec2 g = vec2(0.0); float t = uTime, near = 1.0 - smoothstep(0.015, 0.08, px);
  if (uRain < 0.01 || near <= 0.0) return g;
  for (int k = 0; k < 3; k++) {
    vec2 q = p * (k == 0 ? 1.9 : k == 1 ? 1.25 : 2.9) + float(k) * 17.3, cell = floor(q), f = fract(q);
    float h = wH21(cell + 3.7 * float(k)), age = fract(t * (0.9 + 0.5 * h) + h * 7.0);
    if (h > uRain * 1.2) continue;
    vec2 o = f - (0.25 + 0.5 * vec2(wH21(cell + 1.3), wH21(cell + 9.1)));
    float r = length(o) + 1e-3, w = (r - age * 0.46) * 24.0;
    g += o / r * cos(w) * exp(-w * w * 0.10) * (1.0 - age) * (1.0 - age) * 0.6;
  }
  return g * near;
}
`;
