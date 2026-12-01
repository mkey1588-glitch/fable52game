// The air over Rome: a spherical atmosphere with Rayleigh scattering, aerosol (Mie) haze and the ozone layer.
// This file holds the constants and the GLSL that fills two small tables at start and whenever the haze
// changes: transmittance to the top of the atmosphere, and the light scattered more than once
// (after Bruneton & Neyret 2008 and Hillaire 2020). Lengths are kilometres here; the rest of the sky code
// reads the tables through atmoTr(), atmoSun() and atmoMs().
export const ATMO = {
  RG: 6360, RT: 6460,                         // ground and top radius (km)
  BR: [5.802e-3, 13.558e-3, 33.1e-3],         // Rayleigh scattering at sea level (1/km) for 680, 550, 440 nm
  HR: 8.0,                                    // Rayleigh scale height (km)
  // ozone absorption (1/km) in the middle of its layer (25 km, +-15 km); the red is taken near 610 nm, where the
  // eye's red and the Chappuis band meet: it is ozone that keeps the zenith blue at twilight
  BO: [1.75e-3, 1.881e-3, 0.17e-3],
  MIE_C: [0.86, 1.0, 1.17],                   // spectral slope of aerosol scattering (Angstrom exponent near 0.7)
  MIE_SSA: 0.93,                              // single-scattering albedo of the haze
  HM: 1.2,                                    // haze scale height (km)
  GROUND: [0.16, 0.15, 0.11],                 // mean albedo of the land (fields, scrub, town) for the bounce
  TR_W: 256, TR_H: 64, MS_N: 32,
};
const v3 = (a) => `vec3(${a.map((x) => x.toExponential(4)).join(', ')})`;

// Shared by every atmosphere shader. uAtmo = (aerosol scattering at the ground 1/km, haze scale height km, -, -)
export const ATMO_GLSL = /* glsl */`
const float RG = ${ATMO.RG.toFixed(1)}, RT = ${ATMO.RT.toFixed(1)}, HR = ${ATMO.HR.toFixed(1)};
const vec3 BR = ${v3(ATMO.BR)}, BO = ${v3(ATMO.BO)}, MIE_C = ${v3(ATMO.MIE_C)}, GROUND = ${v3(ATMO.GROUND)};
const float MIE_SSA = ${ATMO.MIE_SSA.toFixed(3)}, TRW = ${ATMO.TR_W.toFixed(1)}, TRH = ${ATMO.TR_H.toFixed(1)};
uniform vec4 uAtmo;
// densities of air, haze and ozone relative to their reference at height h (km)
vec3 atmoDen(float h){ return vec3(exp(-h/HR), exp(-h/uAtmo.y), max(0.0, 1.0 - abs(h - 25.0)/15.0)); }
vec3 atmoExt(vec3 d){ return BR*d.x + MIE_C*(uAtmo.x/MIE_SSA*d.y) + BO*d.z; }
// r^2 (mu^2 - 1) + R^2 without cancellation: > 0 when the ray (r, mu) meets the sphere of radius R
float atmoDisc(float r, float mu, float R){ return r*r*mu*mu - (r - R)*(r + R); }
float atmoToTop(float r, float mu){ return max(0.0, -r*mu + sqrt(max(0.0, atmoDisc(r, mu, RT)))); }
bool atmoHitsGround(float r, float mu){ return mu < 0.0 && atmoDisc(r, mu, RG) >= 0.0; }
float atmoToGround(float r, float mu){ return max(0.0, -r*mu - sqrt(max(0.0, atmoDisc(r, mu, RG)))); }
vec2 atmoTrUv(float r, float mu){
  float H = sqrt(RT*RT - RG*RG), rho = sqrt(max(0.0, (r - RG)*(r + RG)));
  float d = atmoToTop(r, mu), dmin = RT - r, dmax = rho + H;
  vec2 x = vec2((d - dmin)/(dmax - dmin), rho/H);
  return vec2(0.5/TRW, 0.5/TRH) + x*vec2(1.0 - 1.0/TRW, 1.0 - 1.0/TRH);
}
float atmoPhaseR(float c){ return 0.0596831*(1.0 + c*c); }
`;
// Reading the tables (not available while they are being made).
export const ATMO_LOOKUP_GLSL = /* glsl */`
uniform sampler2D tAtmoTr, tAtmoMs;
// light that survives from the top of the atmosphere down to radius r along a ray of zenith cosine mu
vec3 atmoTr(float r, float mu){ return texture2D(tAtmoTr, atmoTrUv(r, mu)).rgb; }
// the same, dark where the solid earth is in the way (the sun as a small disc: the edge is a little soft)
vec3 atmoSun(float r, float mu){
  float horizon = -sqrt(max(0.0, 1.0 - (RG/r)*(RG/r)));
  return atmoTr(r, mu) * smoothstep(-0.006, 0.006, mu - horizon);
}
vec3 atmoMs(float r, float muS){ return texture2D(tAtmoMs, vec2(muS*0.5 + 0.5, (r - RG)/(RT - RG))).rgb; }
`;

// ---- table 1: transmittance --------------------------------------------------------------------------
export const ATMO_TR_FRAG = /* glsl */`
precision highp float; varying vec2 vUv;
${ATMO_GLSL}
void main(){
  vec2 x = (vUv - vec2(0.5/TRW, 0.5/TRH)) / vec2(1.0 - 1.0/TRW, 1.0 - 1.0/TRH);
  float H = sqrt(RT*RT - RG*RG), rho = H*clamp(x.y, 0.0, 1.0), r = sqrt(rho*rho + RG*RG);
  float dmin = RT - r, dmax = rho + H, d = dmin + clamp(x.x, 0.0, 1.0)*(dmax - dmin);
  float mu = d == 0.0 ? 1.0 : clamp((H*H - rho*rho - d*d)/(2.0*r*d), -1.0, 1.0);
  vec3 tau = vec3(0.0); const int N = 48; float dt = d/float(N);
  for (int i = 0; i < N; i++) {
    float t = (float(i) + 0.5)*dt, h = sqrt(r*r + t*t + 2.0*r*mu*t) - RG;
    tau += atmoExt(atmoDen(max(h, 0.0)))*dt;
  }
  gl_FragColor = vec4(exp(-tau), 1.0);
}`;

// ---- table 2: light scattered more than once, per unit of sun irradiance (isotropic) ------------------
export const ATMO_MS_FRAG = /* glsl */`
precision highp float; varying vec2 vUv;
${ATMO_GLSL}
${ATMO_LOOKUP_GLSL}
void main(){
  float muS = vUv.x*2.0 - 1.0, r = RG + 0.01 + clamp(vUv.y, 0.0, 1.0)*(RT - RG - 0.02);
  vec3 sun = vec3(sqrt(max(0.0, 1.0 - muS*muS)), muS, 0.0), L2 = vec3(0.0), F = vec3(0.0);
  const int ND = 8, NS = 20;
  for (int a = 0; a < ND; a++) for (int b = 0; b < ND; b++) {
    float ct = 1.0 - 2.0*(float(a) + 0.5)/float(ND), st = sqrt(1.0 - ct*ct), ph = 6.2831853*(float(b) + 0.5)/float(ND);
    vec3 dir = vec3(st*cos(ph), ct, st*sin(ph));
    bool ground = atmoHitsGround(r, ct);
    float tmax = ground ? atmoToGround(r, ct) : atmoToTop(r, ct), dt = tmax/float(NS);
    vec3 T = vec3(1.0), Li = vec3(0.0), Fi = vec3(0.0);
    for (int i = 0; i < NS; i++) {
      float t = (float(i) + 0.5)*dt; vec3 p = vec3(0.0, r, 0.0) + dir*t; float rp = length(p);
      vec3 den = atmoDen(max(rp - RG, 0.0)), ext = atmoExt(den), sca = BR*den.x + MIE_C*(uAtmo.x*den.y);
      vec3 Ts = exp(-ext*dt), w = T*(1.0 - Ts)/max(ext, vec3(1e-7));
      Li += w * sca * atmoSun(rp, dot(p, sun)/rp) * 0.0795775;
      Fi += w * sca; T *= Ts;
    }
    if (ground) { vec3 p = vec3(0.0, r, 0.0) + dir*tmax; float rp = length(p), nl = max(0.0, dot(p, sun)/rp);
      Li += T * GROUND * 0.3183099 * nl * atmoTr(rp, nl); }
    L2 += Li; F += Fi;
  }
  L2 /= float(ND*ND); F /= float(ND*ND);
  gl_FragColor = vec4(L2/(1.0 - min(F, vec3(0.96))), 1.0);
}`;
