// Woven decoration of late Roman dress, as GLSL (part of the cloth shading in cloth_glsl.js).
// The decoration of a figure is one byte, traits.deco * 255 (looks.js packs it with decoCode()):
//   below 128 - woven ornament:  bits 0-1 clavi (0 none, 1 narrow to the hem, 2 short with a leaf end, 3 broad: the latus clavus)
//                                bits 2-3 ornaments at shoulder and knee (0 none, 1 orbiculi, 2 segmenta, 3 orbiculi at the shoulders only)
//                                bits 4-5 bands (0 none, 1 cuffs, 2 cuffs and neck, 3 cuffs, neck and hem)    bit 6 figured (tapestry) work
//   128 and above - working dress (see cloth_glsl.js): bits 0-2 soil, bits 3-4 patches, bit 5 frayed, bit 6 faded
// Measures are metres: uv.y is height above the ground, hemD the distance above the hem or cuff, u is turned into
// metres with the girth of the garment (1.1 m round a tunic, 0.42 m round a sleeve).
export const decoCode = (o) => (o.work ? 128 | (o.soil || 0) | ((o.patches || 0) << 3) | (o.frayed ? 32 : 0) | (o.faded ? 64 : 0)
  : (o.clavi || 0) | ((o.orb || 0) << 2) | ((o.bands || 0) << 4) | (o.rich ? 64 : 0));
export const SOIL = { none: 0, flour: 1, soot: 2, fuller: 3, mud: 4, sweat: 5, blood: 6, grease: 7 };

export const DECO_GLSL = /* glsl */`
float gcH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float gcN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f);
  return mix(mix(gcH(i), gcH(i + vec2(1.0, 0.0)), f.x), mix(gcH(i + vec2(0.0, 1.0)), gcH(i + vec2(1.0, 1.0)), f.x), f.y); }
float gcF(vec2 p){ return 0.5*gcN(p) + 0.3*gcN(p*2.03 + 7.1) + 0.2*gcN(p*4.1 + 3.7); }
// (Screen-space derivatives are taken once, outside every branch, in figCloth: px = the size of a pixel in metres.)
float gcBand(float x, float w, float px){ return 1.0 - smoothstep(w - px, w + px, abs(x)); }
// A roundel (or square) of tapestry: x = how much of it is ornament, y = the pale thread of its pattern.
vec2 gcOrb(vec2 p, float r, bool square, bool rich, float seed, float px){
  float d = square ? max(abs(p.x), abs(p.y)) : length(p), q = d / r, a = px / r, m = 1.0 - smoothstep(1.0 - a, 1.0 + a, q);
  float pat = gcBand(q - 0.84, 0.04, a);                                             // a pale line inside the edge
  if (rich) { float th = atan(p.y, p.x), n = seed > 0.5 ? 4.0 : 6.0;
    pat = max(pat, gcBand(q - 0.4 - 0.17*cos(n*th + seed*20.0), 0.06, a));           // a rosette, or a knot of four loops
    pat = max(pat, 1.0 - smoothstep(0.11 - a, 0.11 + a, q)); }
  else pat = max(pat, gcBand(q - 0.45, 0.05, a) * 0.8);
  return vec2(m, pat * m);
}
// Pale thread running along a stripe: a wave with dots (figured work).
float gcRun(float across, float along, float w, float px){
  float k = along / (w * 2.6), wave = gcBand(across - w*0.45*sin(k*6.2832), w*0.16, px);
  vec2 c = vec2(across / w, fract(k * 2.0) - 0.5); float a = px / w; return max(wave, 1.0 - smoothstep(0.13 - a, 0.13 + a, length(c * vec2(0.5, 1.0))));
}
// Decoration of the cloth at this point: x = trim colour, y = pale pattern thread.
vec2 gcDeco(int zone, vec2 uv, float hemD, int d, float seed, float px){
  int clavi = d & 3, orb = (d >> 2) & 3, bands = (d >> 4) & 3; bool rich = ((d >> 6) & 1) == 1, sq = orb == 2;
  float t = 0.0, p = 0.0; vec2 o;
  if (zone == 0) {
    float uf = abs(fract(uv.x + 0.5) - 0.5), x = min(uf, 0.5 - uf) * 1.1, xc = 0.1375;      // metres from the nearer centre line (front or back)
    if (clavi > 0) {
      float w = clavi == 1 ? 0.006 : clavi == 2 ? 0.013 : 0.032, s = gcBand(x - xc, w, px), end = clavi == 2 ? 1.0 : 0.0;
      s *= smoothstep(end, end + 0.004, uv.y) * step(clavi == 2 ? 0.0 : 0.008, hemD);
      t = max(t, s); if (rich && clavi > 1) p = max(p, s * gcRun(x - xc, uv.y, w, px));
      if (clavi == 3) p = max(p, s * gcBand(abs(x - xc) - w*0.8, w*0.07, px));
      if (clavi == 2) { vec2 q = vec2(x - xc, uv.y - 0.985); float e = length(q * vec2(1.25, 0.8)) + 0.4*q.y, leaf = 1.0 - smoothstep(0.022 - px, 0.022 + px, e);
        t = max(t, leaf * step(q.y, 0.02)); p = max(p, leaf * gcBand(q.x, 0.0015, px) * step(q.y, 0.012)); }
    }
    if (orb == 1 || orb == 2) { o = gcOrb(vec2(x - xc, hemD - 0.115), 0.046, sq, rich, seed, px); t = max(t, o.x); p = max(p, o.y); }
    if (orb > 0) { o = gcOrb(vec2((abs(uf - 0.25) - 0.062) * 1.25, uv.y - 1.368), 0.046, sq, rich, fract(seed + 0.37), px); t = max(t, o.x); p = max(p, o.y); }
    if (bands == 3) { float s = gcBand(hemD - 0.05, 0.017, px); t = max(t, s); if (rich) p = max(p, s * gcRun(hemD - 0.05, uv.x * 1.2, 0.017, px)); else p = max(p, gcBand(abs(hemD - 0.05) - 0.012, 0.0015, px)); }
  } else if (zone == 1) {
    float xs = (abs(fract(uv.x) - 0.25) - 0.16) * 0.42;
    if (orb > 0) { o = gcOrb(vec2(xs, uv.y - 1.368), 0.046, sq, rich, fract(seed + 0.37), px); t = max(t, o.x); p = max(p, o.y); }
    if (bands > 0) { float s = max(gcBand(hemD - 0.085, 0.009, px), gcBand(hemD - 0.022, 0.012, px) * step(0.004, hemD)); t = max(t, s); }
  } else if (zone == 13) {
    if (bands > 0) { float s = gcBand(hemD - 0.024, 0.014, px); t = max(t, s); if (rich) p = max(p, s * gcRun(hemD - 0.024, uv.x * 0.2, 0.014, px)); }
  } else if (zone == 12) {
    if (bands > 1) { t = 1.0; p = rich ? gcRun(hemD - 0.012, uv.x * 0.7, 0.012, px) * 0.8 : gcBand(hemD - 0.012, 0.0015, px); }
  }
  return vec2(t, p);
}
`;
