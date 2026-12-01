// Surface shader: laid floors - black-and-white mosaic, figured mosaic panels, opus sectile. (Owner: surface materials.)
export const GLSL_FLOOR = /* glsl */`
// Tesserae of size s (metres): returns the centre of the cube under P (rows a little wavy), its grout mask and a tone.
vec2 tessera(vec2 P, float s, float aaf, out float grout, out float tone){
  vec2 q = P/s + vec2(0.0, 0.25*sin(P.x/s*0.23)); vec2 id = floor(q), f = q - id;
  float e = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)), vis = 1.0 - smoothstep(s*0.2, s*0.6, aaf);
  grout = (1.0 - smoothstep(0.05, 0.13 + aaf/s, e)) * vis; tone = (hI(ivec2(id)) - 0.5) * vis;
  return (id + 0.5)*s - vec2(0.0, 0.25*s*sin(P.x/s*0.23));
}
// worn floors: trodden smooth along the ways across them, dull with dirt elsewhere, cubes lost in places
void floorWear(vec2 P, float aaf, inout vec3 c, inout RM r, float grout){
  vec4 nc = nz(P, 17.0), nm = nzr(P, 1.6);
  float worn = smoothstep(0.3, 0.7, nc.g), dirt = smoothstep(0.5, 0.85, nc.a*0.6 + nm.g*0.5) * (1.0 - worn);
  float lost = smoothstep(0.80, 0.83 + aaf, nc.g*0.45 + nm.g*0.35 + nm.a*0.4);
  c = mix(c, vec3(0.19, 0.17, 0.14), max(grout*0.75, dirt*0.4));
  c = mix(c, vec3(0.36, 0.31, 0.25)*(0.8 + 0.4*nm.r), lost);                      // the mortar bed shows
  r.alb = c; r.rough = mix(mix(0.62, 0.34, worn) + 0.25*dirt, 0.92, max(lost, grout)); r.por = 0.3 + 0.4*lost;
  r.h = -grout*0.0007 - lost*0.004;
}
// --- black-and-white tessellated floor: 1 cm cubes, a net of lozenges in squares of two Roman feet -------------
void mMosaic(vec2 P, vec3 tint, float aaf, inout RM r){
  float grout, tone; vec2 pc = tessera(P, 0.011, aaf, grout, tone);
  vec2 q = pc/0.592, f = abs(fract(q) - 0.5); float w = aaf/0.592;
  float pat = max(1.0 - smoothstep(0.27 - w, 0.29 + w, f.x + f.y), smoothstep(0.445 - w, 0.455 + w, max(f.x, f.y)));
  pat = mix(pat, 0.34, smoothstep(0.1, 0.3, aaf));                                // far off the pattern greys out
  vec3 c = mix(vec3(0.68, 0.63, 0.52), vec3(0.016, 0.016, 0.018), pat) * (1.0 + 0.3*tone) * tint;
  floorWear(P, aaf, c, r, grout);
}
// --- figured mosaic panel (emblema): uv = 0..1 across it. A rosette in a medallion, guilloche border, in the tint ---
vec3 emblema(vec2 p, vec3 tint, float w, float seed){
  vec3 cream = vec3(0.68, 0.62, 0.50), black = vec3(0.02), red = vec3(0.36, 0.07, 0.04), ochre = vec3(0.55, 0.33, 0.08), green = vec3(0.10, 0.20, 0.10);
  vec2 d = abs(p - 0.5); float m = max(d.x, d.y), rr = length(p - 0.5), a = atan(p.y - 0.5, p.x - 0.5);
  vec3 c = cream;
  // border: black line, braid of two strands, black line
  float t = (m > d.x + 1e-5 ? p.x : p.y) * 26.0, bm = (m - 0.435)/0.035;                   // bm: -1..1 across the braid
  float s1 = sin(t*3.1416), braid = smoothstep(w*30.0 + 0.25, 0.0, abs(abs(bm) - abs(s1)*0.8));
  c = mix(c, mix(red, ochre, step(0.0, bm*s1)), braid * step(abs(bm), 1.0));
  c = mix(c, black, max(smoothstep(0.012, 0.004, abs(m - 0.485)), smoothstep(0.008, 0.003, abs(m - 0.39))) + step(0.492, m));
  // medallion: ring, petals, heart
  float petals = 6.0 + 2.0*floor(seed*3.0), pr = 0.30*(0.55 + 0.45*abs(cos(a*petals*0.5)));
  c = mix(c, tint, smoothstep(pr + w, pr - w, rr) * step(m, 0.38));
  c = mix(c, mix(ochre, green, step(0.5, seed)), smoothstep(pr*0.62 + w, pr*0.62 - w, rr));
  c = mix(c, black, smoothstep(0.012 + w, 0.004, abs(rr - 0.335)) * step(m, 0.39));
  c = mix(c, red, smoothstep(0.045 + w, 0.045 - w, rr));
  // corners: a leaf in each
  float leaf = length(d - 0.30) - 0.045;
  c = mix(c, green, smoothstep(w, -w, leaf) * step(0.33, rr) * step(m, 0.38));
  return c;
}
void mTessera(vec2 uv, vec3 tint, inout RM r){
  vec3 px = dFdx(vViewPosition), py = dFdy(vViewPosition); vec2 dx = dFdx(uv), dy = dFdy(uv);
  float size = sqrt((dot(px, px) + dot(py, py)) / max(dot(dx, dx) + dot(dy, dy), 1e-12));     // metres across the panel
  float aaf = max(length(px), length(py)), s = 0.006;
  vec2 P = uv*size; rmDx = dx*size; rmDy = dy*size;
  float grout, tone; vec2 pc = tessera(P, s, aaf, grout, tone) / size;
  float seed = hI(ivec2(floor(vWPos.xz*0.5 + 0.25)) + ivec2(int(vWPos.y), 9));
  vec3 c = emblema(pc, tint, max(aaf, s*0.5)/size, seed) * (1.0 + 0.35*tone);
  floorWear(P + seed*50.0, aaf, c, r, grout);
}
// --- opus sectile: slabs of coloured stone, roundels and squares set in squares of ten Roman feet ----------------
// Returns the stone of the piece under P (as a tint for mMarble), an offset into its block, and the joint line.
vec3 sectilePiece(vec2 P, vec3 tint, float aaf, out vec2 off, out float line){
  vec2 q = P/2.96; ivec2 id = ivec2(floor(q)); vec2 f = fract(q) - 0.5; float w = max(aaf/2.96, 0.0007);
  bool circ = ((id.x + id.y) & 1) == 0;
  float inner = circ ? length(f) - 0.36 : max(abs(f.x), abs(f.y)) - 0.30, border = max(abs(f.x), abs(f.y)) - 0.455;
  vec3 giallo = vec3(0.694, 0.392, 0.076), porph = vec3(0.107, 0.018, 0.034), pav = vec3(0.694, 0.584, 0.624), gran = vec3(0.266, 0.254, 0.246);
  line = (1.0 - smoothstep(0.0, w*1.5, min(abs(inner), abs(border)))) * (1.0 - smoothstep(0.05, 0.3, aaf));
  off = vec2(float(id.x)*3.1, float(id.y)*1.7) + (inner < 0.0 ? 7.3 : 0.0);
  return (inner < 0.0 ? ((circ || (id.x & 1) == 0) ? porph : gran) : (border < 0.0 ? (circ ? giallo : pav) : gran)) * tint;
}
// First-generation entry, kept for callers outside this file.
void mSectile(vec2 P, vec3 tint, float aaf, inout RM r){ vec2 off; float line; vec3 t = sectilePiece(P, tint, aaf, off, line);
  rmSlab = 0.0; mMarble(P + off, t, aaf, 0.9, r); r.alb = mix(r.alb, r.alb*0.35, line*0.8); r.h -= line*0.001; }
`;
