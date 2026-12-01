// Surface shader, core: the material sample struct, hashing, noise (hashed and from the tiling texture),
// anti-aliasing helpers and the per-pixel context every material may read. (Owner: surface materials.)
export const GLSL_CORE = /* glsl */`
#define SRGB(c) pow(c, vec3(2.2))
struct RM { vec3 alb; float rough; float metal; float h; vec3 emis; float por; float alpha; };   // alpha: coverage, 1 = opaque

// integer hash: identical to hash2i() in core/util.js (the builders take the same decisions from it)
uint uhash(uvec2 v){ uint h = v.x*374761393u + v.y*668265263u; h = (h ^ (h>>13u))*1274126177u; return h ^ (h>>16u); }
float hI(ivec2 i){ return float(uhash(uvec2(i))>>8u)*(1.0/16777216.0); }
float vn(vec2 p){ ivec2 i = ivec2(floor(p)); vec2 f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hI(i), hI(i+ivec2(1,0)), f.x), mix(hI(i+ivec2(0,1)), hI(i+ivec2(1,1)), f.x), f.y); }
float fbm3(vec2 p){ return (0.5*vn(p) + 0.25*vn(p*2.03+11.3) + 0.125*vn(p*4.01+27.1) + 0.0625*vn(p*8.1+3.7))*1.0667; }
float fbm2(vec2 p){ return (0.5*vn(p) + 0.25*vn(p*2.03+11.3))*1.3333; }

// ---- anti-aliasing ----------------------------------------------------------------------------------
// aaf is the footprint of a pixel on the surface in metres. A feature of a given size fades out as it
// shrinks below a pixel; what it fades to must be its average.
float aaVis(float feature, float aaf){ return 1.0 - smoothstep(feature*0.3, feature*1.3, aaf); }
// Thin line of width w (metres) at distance e from its centre; keeps its energy when thinner than a pixel.
float lineMask(float e, float w, float aaf){
  float cov = clamp(w / max(aaf, 1e-5), 0.0, 1.0);
  return (1.0 - smoothstep(0.5*w, 0.5*w + max(aaf, 0.3*w), e)) * sqrt(cov);
}
// Step from 0 to 1 at v = t, at least w wide and never sharper than a pixel (gs: change of v per metre).
float edgeAA(float v, float t, float w, float gs, float aaf){ float k = max(w, aaf*gs); return smoothstep(t - k, t + k, v); }

// ---- filtered noise from the tiling texture (render/glsl_noise.js): r value, g fbm, b cells, a ridges ----
// per: metres covered by one tile (256 texels). rmDx, rmDy: screen derivatives of the metric uv being shaded,
// set once before any material is evaluated, so that lookups inside branches still pick the right mip level.
uniform sampler2D uMatN;
vec2 rmDx = vec2(0.0), rmDy = vec2(0.0);
// Texel positions are half-eased: magnified noise then has soft creases instead of sharp ones, and no flat steps
// (which full easing would give, and which show as blocks wherever the noise is thresholded).
vec4 nzT(vec2 t, vec2 dx, vec2 dy){ vec2 u = t*256.0 + 0.5, i = floor(u), f = u - i; f = f*(0.5 + f*(1.5 - f)); return textureGrad(uMatN, (i + f - 0.5)*(1.0/256.0), dx, dy); }
vec4 nz(vec2 p, float per){ float s = 1.0/per; return nzT(p*s, rmDx*s, rmDy*s); }
vec4 nz2(vec2 p, vec2 per){ vec2 s = 1.0/per; return nzT(p*s, rmDx*s, rmDy*s); }
vec4 nzr(vec2 p, float per){ float s = 1.0/per; const mat2 R = mat2(0.7986, 0.6018, -0.6018, 0.7986); return nzT(R*p*s + 0.37, R*rmDx*s, R*rmDy*s); }
vec4 nzr2(vec2 p, vec2 per){ vec2 s = 1.0/per; const mat2 R = mat2(0.7986, 0.6018, -0.6018, 0.7986); return nzT((R*p)*s + 0.37, (R*rmDx)*s, (R*rmDy)*s); }
// Thin line along the contour v = t of a noise field (cracks, veins), wm = half-width in metres. Uses screen
// derivatives of v: call it only where every pixel of a triangle takes the same path (not inside per-pixel branches).
float contour(float v, float t, float wm, float aaf){ float k = fwidth(v)*max(wm/aaf, 1.0) + 1e-6; return (1.0 - smoothstep(0.0, k, abs(v - t))) * min(1.0, wm/aaf); }

// ---- context of the pixel being shaded (set by the dispatcher; defaults suit open ground) ----------------
float rmExp = 1.0;      // 1 = open to rain and sky .. 0 = sheltered (porticoes, rooms, deep reveals)
float rmMoss = 0.3;     // 0..1 how readily moss, algae and lichen take hold (damp shade, north faces, flat tops)
vec4 wxN, wxM, wxF; float wxAge = 0.0, wxK = 0.0;   // left by a wall material for wallWeather: its noise samples, age, strength
`;
