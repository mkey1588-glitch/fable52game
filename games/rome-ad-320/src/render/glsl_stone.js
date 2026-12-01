// Surface shader: the decorative stones of Rome, told apart by their tint. (Owner: surface materials.)
// Each function colours one family from three noise samples: w = warp and veins (metres, drawn out one way), m = middle (1.3 m),
// f = fine (0.2 m). q = position inside the slab or block, in metres.
export const GLSL_STONE = /* glsl */`
// White marbles. Luna: faint grey clouds and a few veins. A bluish tint gives Proconnesian with its grey bands.
vec3 stWhite(vec2 q, vec3 t, vec4 w, vec4 m, vec4 f, float aaf){
  float v = w.g + 0.22*(m.g - 0.5);
  float veins = smoothstep(0.3, 0.95, w.a)*0.32 + smoothstep(0.55, 0.95, m.a)*smoothstep(0.4, 0.7, w.g)*0.18 + contour(v, 0.56, 0.0012, aaf)*0.2;
  float bc = q.y*0.9 + q.x*0.35 + (w.g - 0.5)*0.8;
  float bands = (0.5 + 0.5*sin(bc*41.0)) * smoothstep(0.35, 0.65, m.g) * (1.0 - smoothstep(0.04, 0.10, aaf)) + 0.3*smoothstep(0.04, 0.10, aaf);
  veins += bands * smoothstep(0.0, 0.03, t.b - t.r) * 0.55;
  vec3 c = t * (0.93 + 0.10*(w.g - 0.5) + 0.05*(m.g - 0.5) + 0.05*(f.r - 0.5));              // sugary grain
  return mix(c, c*vec3(0.56, 0.60, 0.67), clamp(veins, 0.0, 0.85));
}
// Giallo antico of Numidia: gold clouded to orange and rose, veined dark red, with paler broken pieces.
vec3 stGiallo(vec2 q, vec3 t, vec4 w, vec4 m, vec4 f, float aaf){
  float v = w.g + 0.25*(m.g - 0.5);
  vec3 c = mix(t, t*vec3(1.0, 0.62, 0.42), smoothstep(0.35, 0.8, w.a + 0.5*(m.g - 0.5)));      // flushed with rose
  c = mix(c, t*vec3(1.08, 1.04, 0.92) + 0.03, smoothstep(0.38, 0.2, m.b)*0.45);                  // pale clasts
  float veins = contour(v, 0.45, 0.0025, aaf) + contour(v, 0.58, 0.0015, aaf)*0.7 + contour(m.g, 0.5, 0.0006, aaf)*0.35;
  c = mix(c, vec3(0.20, 0.035, 0.03), clamp(veins, 0.0, 1.0)*0.75);
  return c * (0.95 + 0.12*(f.g - 0.5));
}
// Pavonazzetto of Phrygia: white pieces in a net of dark violet. Africano of Teos: black ground, pieces red, rose, grey.
vec3 stBreccia(vec2 q, vec3 t, vec4 w, vec4 m, vec4 f, float aaf, float dark){
  float pd0 = min(w.b*1.5, m.b + 0.22) + mix(0.25, 0.42, dark)*(m.g - 0.5) + 0.12*(f.g - 0.5);                    // distance from the nearest piece, large or small
  float net = smoothstep(mix(0.60, 0.26, dark), mix(0.72, 0.44, dark), pd0);      // pavonazzetto is mostly white pieces: the violet net only where they meet
  float vn2 = contour(w.g + 0.2*(m.g - 0.5), 0.52, 0.004, aaf);
  vec3 piece = mix(t, t*vec3(0.92, 0.88, 0.95), m.g);
  float pk = fract(w.g*3.0 + m.g*0.6);
  vec3 pd = pk < 0.3 ? vec3(0.40, 0.07, 0.05) : (pk < 0.55 ? vec3(0.50, 0.22, 0.20) : (pk < 0.8 ? vec3(0.34, 0.33, 0.33) : vec3(0.62, 0.58, 0.55)));
  piece = mix(piece, pd*(0.45 + 0.5*m.g), dark);
  vec3 matrix = mix(vec3(0.12, 0.035, 0.10), vec3(0.012, 0.014, 0.012), dark) * (0.7 + 0.8*f.g);
  return mix(piece, matrix, clamp(net + vn2*(1.0 - dark), 0.0, 1.0)*mix(0.85, 0.95, dark));
}
// Cipollino of Karystos: wavy green and white layers, like a cut onion.
vec3 stCipollino(vec2 q, vec3 t, vec4 w, vec4 m, vec4 f, float aaf){
  float bc = q.x*0.25 + q.y + (w.g - 0.5)*0.55 + (m.g - 0.5)*0.07, vis = 1.0 - smoothstep(0.03, 0.09, aaf);
  float b1 = 0.5 + 0.5*sin(bc*31.0), b2 = 0.5 + 0.5*sin(bc*87.0 + 3.0*w.a);
  float band = mix(0.5, b1*0.65 + b2*0.35, vis);
  vec3 c = mix(t*vec3(0.50, 0.62, 0.50), t*vec3(1.22, 1.22, 1.18) + 0.04, smoothstep(0.25, 0.75, band + 0.3*(m.g - 0.5)));
  c = mix(c, t*vec3(0.30, 0.40, 0.32), smoothstep(0.7, 0.95, w.a)*0.5);                           // dark mica seams
  return c * (0.95 + 0.1*(f.g - 0.5));
}
// Hard stones full of crystals. Porphyry: purple with white specks; serpentine: green with pale laths;
// granite of Mons Claudianus: grey-white peppered with black; of Syene: rose, grey and black.
vec3 stSpeck(vec2 q, vec3 t, vec4 w, vec4 m, vec4 f, float aaf, float green, float gran){
  float small = smoothstep(0.17, 0.07, f.b), big = smoothstep(0.20, 0.09, m.b);
  vec3 c = t * (0.9 + 0.2*(w.g - 0.5) + 0.12*(m.g - 0.5));
  vec3 crystal = mix(mix(vec3(0.70, 0.52, 0.55), vec3(0.42, 0.55, 0.36), green), vec3(0.74, 0.72, 0.70), gran);
  c = mix(c, crystal, mix(small*0.85, big*0.8, green)*(1.0 - gran));
  // granite: a salt-and-pepper of feldspar, quartz and mica
  vec3 g = t * mix(0.55, 1.5, smoothstep(0.25, 0.75, f.r*0.6 + f.g*0.4)); g = mix(g, t*vec3(1.35, 1.0, 0.95) + 0.03, big*0.6);
  g = mix(g, vec3(0.02), smoothstep(0.2, 0.08, f.b)*0.9);
  return mix(c, g, gran);
}
// Fine even stones with hair veins: rosso antico (white and black veins), nero antico (white veins).
vec3 stFine(vec2 q, vec3 t, vec4 w, vec4 m, vec4 f, float aaf, vec3 vcol){
  float v = w.g + 0.3*(m.g - 0.5);
  float veins = contour(v, 0.47, 0.0012, aaf) + contour(v, 0.6, 0.0007, aaf)*0.8 + contour(m.g, 0.55, 0.0004, aaf)*0.4;
  vec3 c = t * (0.9 + 0.2*(w.g - 0.5) + 0.1*(f.g - 0.5));
  c = mix(c, c*0.35, smoothstep(0.6, 0.9, w.a)*0.5);
  return mix(c, vcol, clamp(veins, 0.0, 1.0)*0.8);
}

// --- marble and the coloured stones: slabs 1.78 x 0.89 m, each sawn from another block; rmSlab = 0 for monoliths ---
float rmSlab = 1.0;
void mMarble(vec2 P, vec3 tint, float aaf, float polish, inout RM r){
  ivec2 id; vec2 f2; float e = ashlar(P, 0.89, 1.78, id, f2);
  vec2 q = P + vec2(hI(id), hI(id + 53))*9.0*rmSlab;
  vec4 w = nzr2(q, vec2(2.4, 8.5)), m = nzr(q, 1.3), f = nzr(q*1.37, 0.21);      // w: drawn out along the bedding of the stone
  float mx = max(tint.r, max(tint.g, tint.b)), mn = min(tint.r, min(tint.g, tint.b));
  float L = dot(tint, vec3(0.3, 0.55, 0.15)), sat = (mx - mn)/max(mx, 1e-3);
  vec3 c;
  if (tint.g > tint.r*1.02 && tint.g > tint.b) c = L > 0.2 ? stCipollino(q, tint, w, m, f, aaf) : stSpeck(q, tint, w, m, f, aaf, 1.0, 0.0);
  else if (sat < 0.22) {
    if (L > 0.45) c = (tint.r - tint.g > 0.06 && tint.b > tint.g) ? stBreccia(q, tint, w, m, f, aaf, 0.0) : stWhite(q, tint, w, m, f, aaf);
    else c = L > 0.06 ? stSpeck(q, tint, w, m, f, aaf, 0.0, 1.0) : stFine(q, tint, w, m, f, aaf, vec3(0.7));
  }
  else if (L > 0.3) c = sat > 0.5 ? stGiallo(q, tint, w, m, f, aaf) : stWhite(q, tint, w, m, f, aaf);
  else if (L > 0.17) c = stSpeck(q, tint, w, m, f, aaf, 0.0, 1.0);
  else if (tint.b > tint.g*1.3) c = stSpeck(q, tint, w, m, f, aaf, 0.0, 0.0);
  else c = sat > 0.75 ? stFine(q, tint, w, m, f, aaf, f.r > 0.5 ? vec3(0.75, 0.70, 0.66) : vec3(0.03)) : stBreccia(q, tint, w, m, f, aaf, 1.0);
  float joint = lineMask(e, 0.003, aaf) * aaVis(0.6, aaf) * rmSlab;
  c = mix(c, c*0.5, joint*0.8);
  // polish lasts indoors and on walls; rain etches it, feet and dust dull it; dirt gathers at the foot and in runs
  float up = clamp(vWNrm.y, 0.0, 1.0), dull = max(rmExp*0.55, up*0.45) * (0.5 + m.g);
  float grime = (smoothstep(0.55, 0.95, w.a + 0.3*m.g)*0.25 + smoothstep(1.2, 0.0, P.y + (m.g - 0.5)*0.5)*0.35*(1.0 - up)) * rmExp;
  c = mix(c, c*vec3(0.62, 0.58, 0.52), grime);
  r.alb = c; r.rough = clamp(mix(0.62, 0.13, polish) + 0.35*dull + 0.2*grime + 0.06*(f.g - 0.5), 0.08, 1.0);
  r.h = -joint*0.002 + dull*(f.g - 0.5)*0.0006; r.por = 0.15 + 0.2*dull;
}
void mPorphyry(vec2 P, vec3 tint, float aaf, inout RM r){ mMarble(P, tint, aaf, 0.85, r); }
`;
