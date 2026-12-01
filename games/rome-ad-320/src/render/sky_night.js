// The night sky in the dome: the Milky Way (the stars themselves are points, sky_stars.js) and the moon -
// a sphere lit by the sun from wherever the sun really is, with its seas, turning with the hour.
export const NIGHT_PARS = /* glsl */`
uniform mat3 uSkyRot, uGalaxy; uniform sampler2D tNoise; uniform vec3 uMoonCol, uPole; uniform float uStarK;
// the band of the galaxy: broad and bright towards its centre in Sagittarius, mottled, split by the dark rift
vec3 domeGalaxy(vec3 d){
  vec3 g = uGalaxy * (d * uSkyRot);                     // galactic: x towards the centre, z towards the pole
  float lon = atan(g.y, g.x), cen = 0.5 + 0.5*g.x, w = 0.085 + 0.11*cen*cen;
  vec2 uv = vec2(lon*0.4775, g.z*1.6);
  vec4 n = texture2D(tNoise, uv), n2 = texture2D(tNoise, uv*vec2(2.0, 3.0) + 0.31);
  float lat = g.z + 0.035*(n.b - 0.5);
  float band = exp(-pow(abs(lat)/w, 1.5)) * (0.30 + 0.70*cen) * (0.55 + 0.9*n2.r*n.g);
  float rift = smoothstep(0.035, 0.0, abs(lat - 0.012 - 0.03*(n.b - 0.5))) * smoothstep(-0.3, 0.5, g.x) * (0.4 + 0.6*n2.g);
  return vec3(0.80, 0.88, 1.0) * (0.012*band*(1.0 - 0.75*rift) + 0.0012*exp(-abs(lat)*3.0));
}
float moonSea(vec2 q, vec2 c, float r){ vec2 e = q - c; return smoothstep(r*r, r*r*0.45, dot(e, e)); }
// the moon: 0.52 degrees across; q: place on the disc with celestial north up
vec3 domeMoon(vec3 d){
  float c = dot(d, uMoon); vec3 t = (d - uMoon*c)/0.004538; float r = length(t), aa = fwidth(r) + 1e-4, r2 = r*r;
  float disc = c > 0.9999 ? 1.0 - smoothstep(1.0 - aa, 1.0 + aa, r) : 0.0; if (disc <= 0.0) return vec3(0.0);
  vec3 n = normalize(t - uMoon*sqrt(max(0.0, 1.0 - r2)));
  float lit = dot(n, uSun), day = smoothstep(-0.04, 0.10, lit) * (0.62 + 0.38*clamp(lit, 0.0, 1.0));   // dusty ground: bright to the edge
  vec3 ex = normalize(cross(uMoon, uPole)), ey = cross(ex, uMoon); vec2 q = vec2(dot(t, ex), dot(t, ey));   // celestial west, north
  float sea = moonSea(q, vec2(-0.26, 0.44), 0.31) + moonSea(q, vec2(0.20, 0.38), 0.20) + moonSea(q, vec2(0.38, 0.12), 0.23)
            + moonSea(q, vec2(0.71, 0.26), 0.12) + moonSea(q, vec2(0.62, -0.10), 0.17) + moonSea(q, vec2(0.45, -0.29), 0.10)
            + moonSea(q, vec2(-0.60, 0.14), 0.36) + moonSea(q, vec2(-0.16, -0.38), 0.23) + moonSea(q, vec2(-0.48, -0.42), 0.12);
  sea = min(sea, 1.0) * (0.85 + 0.15*sin(q.x*9.0 + q.y*7.0));
  float ray = smoothstep(0.10, 0.0, length(q - vec2(-0.12, -0.70)));                 // Tycho, bright
  return uMoonCol * disc * (day * (1.0 - 0.48*sea + 0.25*ray) + 0.006);
}
`;
export const NIGHT_BODY = /* glsl */`
  if (uEnv < 0.5 && d.y > 0.0) {
    if (uStarK > 0.003) col += domeGalaxy(d) * (uStarK * space * smoothstep(0.0, 0.12, d.y));
    col += domeMoon(d) * mix(1.0, space, 0.5);
  }
`;
