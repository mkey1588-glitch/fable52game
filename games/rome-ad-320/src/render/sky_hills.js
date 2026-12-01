// The far hills on the horizon of Rome, as two ridge lines seen through the air: the Alban hills to the
// south-east with the hills of Tibur and the Sabatine hills (about 27 km), and behind them the first chain of
// the Apennines - Lucretili with Monte Gennaro, the Praenestine hills, lone Soracte in the north (about 42 km).
// Heights in metres, azimuth 0 = east, +pi/2 = south. They sink below eye level as the visitor climbs.
export const HILLS_PARS = /* glsl */`
uniform vec3 uSunDir, uHillSun, uHillSky;      // the light that casts shadows; sun and sky on a wooded slope
float hillN(float x){ float i = floor(x), f = fract(x); f = f*f*(3.0 - 2.0*f);
  return mix(fract(sin(i*127.1)*43758.5453), fract(sin((i + 1.0)*127.1)*43758.5453), f); }
float hillG(float az, float c, float w){ float x = az - c; x -= 6.2831853*floor(x/6.2831853 + 0.5); return exp(-x*x/(w*w)); }
// crest height (m) of the two ridges at azimuth az
vec2 hillCrest(float az){
  float n1 = hillN(az*23.0 + 3.0), n2 = hillN(az*61.0), n3 = hillN(az*9.0 + 11.0);
  float a = 930.0*hillG(az, 0.80, 0.17) + 640.0*hillG(az, 0.47, 0.20) + 560.0*hillG(az, -0.27, 0.22)
          + 420.0*hillG(az, -1.15, 0.40) + 380.0*hillG(az, -2.25, 0.45) + 60.0;
  float b = 1270.0*hillG(az, -0.62, 0.15) + 1210.0*hillG(az, 0.16, 0.16) + 1150.0*hillG(az, -0.98, 0.26)
          + 690.0*hillG(az, -1.49, 0.040) + 1000.0*hillG(az, -0.22, 0.30) + 900.0*hillG(az, 0.62, 0.30) + 120.0;
  return vec2(a*(0.72 + 0.40*n3) + 70.0*n1 + 25.0*n2, b*(0.74 + 0.36*hillN(az*13.0 + 40.0)) + 110.0*hillN(az*31.0 + 7.0) + 30.0*n2);
}
// a ridge at distance D (m) with crest h (m): its colour through the air and how much of this pixel it covers
vec4 hillLayer(vec3 d, float h, float D, vec3 base, float aa){
  float crest = (h - uEye.y)/D - D/1.2742e7;                      // tangent of its apparent elevation
  float cover = (1.0 - smoothstep(crest - aa, crest + aa, d.y)) * step(-d.y*D, uEye.y - 12.0);   // not where the plain is nearer
  vec3 T = romeAirT(d, D, uEye.y);
  return vec4(base*T + romeHaze(d)*(1.0 - T), cover);
}
`;
export const HILLS_LATE = /* glsl */`
  if (uEnv < 0.5 && d.y > -0.03 && d.y < 0.12) {
    float az = atan(d.z, d.x), aa = fwidth(d.y) + 1e-5; vec2 hc = hillCrest(az);
    // slopes of some twenty degrees facing the visitor: lit when the sun stands behind him, dark against the light
    vec3 slope = uHillSky + uHillSun*max(0.0, 0.94*uSunDir.y - 0.34*dot(normalize(d.xz), uSunDir.xz));
    vec4 far = hillLayer(d, hc.y, 42000.0, slope*0.9, aa); col = mix(col, far.rgb, far.a);
    vec4 near = hillLayer(d, hc.x, 27000.0, slope, aa); col = mix(col, near.rgb, near.a);
  }
`;
