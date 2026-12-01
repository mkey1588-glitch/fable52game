// Surface shader: lettering. SIGN = brush-painted capitals, INSCR = capitals cut in stone with a V-shaped
// chisel cut, coloured with minium or filled with bronze. One quad per letter (core/text.js): uv.x = character
// code + 0..1 across the advance width, uv.y = 0..1 up the letter. (Owner: surface materials.)
import { GLYPH_PAD, GLYPH_SPREAD, GLYPH_WIDTHS_GLSL } from './glsl_glyph.js';

export const GLSL_TEXT = /* glsl */`
uniform sampler2D uMatG;
${GLYPH_WIDTHS_GLSL}
// Atlas cell of a character code, or -1.
int glyphCell(float code){ int c = int(code); return c >= 65 && c <= 90 ? c - 65 : (c == 46 ? 26 : (c == 45 ? 27 : (c == 44 ? 28 : -1))); }
// Letter gi at em = position in letter heights (advance box centred on x = 0.5), dx, dy = screen derivatives of em.
// Returns (signed distance to the outline, distance to the stroke centre lines), in letter heights; inside > 0.
vec2 glyphAt(int gi, vec2 em, vec2 dx, vec2 dy){
  float k = min(1.0, 0.14 / max(length(dx), max(length(dy), 1e-6)));        // never read mip levels where cells run together
  vec2 sc = vec2(1.0/8.0, 1.0/4.0) / ${(1 + 2 * GLYPH_PAD).toFixed(2)};
  vec2 t = (vec2(float(gi & 7), float(gi >> 3)) * ${(1 + 2 * GLYPH_PAD).toFixed(2)} + clamp(em, -0.09, 1.09) + ${GLYPH_PAD.toFixed(2)}) * sc;
  vec4 s = textureGrad(uMatG, t, dx*sc*k, dy*sc*k);
  return vec2((s.r - 0.5) * ${(2 * GLYPH_SPREAD).toFixed(2)}, s.g * 0.25);
}
// The same distance through a cubic filter (four taps): its slopes are smooth, for relief seen close up.
float glyphCubic(int gi, vec2 em){
  const vec2 res = vec2(640.0, 320.0);
  vec2 t = (vec2(float(gi & 7), float(gi >> 3)) * 1.2 + clamp(em, -0.09, 1.09) + 0.1) * (vec2(0.125, 0.25)/1.2) * res - 0.5;
  vec2 i = floor(t), f = t - i, f2 = f*f, f3 = f2*f;
  vec2 w0 = (1.0 - 3.0*f + 3.0*f2 - f3)/6.0, w1 = (4.0 - 6.0*f2 + 3.0*f3)/6.0, w3 = f3/6.0, g0 = w0 + w1, g1 = 1.0 - g0;
  vec2 h0 = (i + 0.5 - 1.0 + w1/g0)/res, h1 = (i + 0.5 + 1.0 + w3/g1)/res;
  float a = textureLod(uMatG, h0, 0.0).r, b = textureLod(uMatG, vec2(h1.x, h0.y), 0.0).r, c = textureLod(uMatG, vec2(h0.x, h1.y), 0.0).r, d = textureLod(uMatG, h1, 0.0).r;
  return (g0.y*(g0.x*a + g1.x*b) + g1.y*(g0.x*c + g1.x*d) - 0.5) * ${(2 * GLYPH_SPREAD).toFixed(2)};
}
// Common to both: the letter under this pixel. Returns sd.xy as glyphAt, z = letter height in metres, w = pixel size in letter heights.
vec4 letterHere(vec2 uv, out int gi, out vec2 em){
  float code = floor(uv.x); gi = glyphCell(code);
  float gw = GLYW[max(gi, 0)];
  em = vec2((uv.x - code - 0.5)*gw + 0.5, uv.y);
  vec2 dx = dFdx(uv)*vec2(gw, 1.0), dy = dFdy(uv)*vec2(gw, 1.0);
  vec3 px = dFdx(vViewPosition), py = dFdy(vViewPosition);
  float hM = sqrt((dot(px, px) + dot(py, py)) / max(dot(dx, dx) + dot(dy, dy), 1e-12));
  float fx = uv.x - code, ex = abs(dFdx(uv.x)) + abs(dFdy(uv.x));               // a pixel centre just outside the quad reads the next code: no ink there
  if (fx < ex || fx > 1.0 - ex) gi = -1;
  vec2 sd = gi < 0 ? vec2(-1.0, 1.0) : glyphAt(gi, em, dx, dy);
  rmDx = vec2(length(px), 0.0); rmDy = vec2(0.0, length(py));                    // the wall under the letter is sampled in world metres
  return vec4(sd, hM, max(length(dx), length(dy)));
}
// --- painted lettering: a loaded brush on a rough wall, edges uneven, paint thin in places and flaking with age ---
void mSign(vec2 uv, vec3 tint, inout RM r){
  int gi; vec2 em; vec4 L = letterHere(uv, gi, em);
  vec2 W = vec2(vWPos.x + vWPos.z*0.73, vWPos.y);
  vec4 n = nz(W, 0.9), f = nzr(W, 0.17);
  float wob = ((n.g - 0.5)*0.035 + (f.g - 0.5)*0.02) / max(L.z, 0.03) * 0.12;       // unevenness is a matter of millimetres, whatever the letter size
  float flake = smoothstep(0.62, 0.82, n.a*0.7 + f.r*0.45) * 0.09;
  float sd = L.x + wob - flake;
  float far = 1.0 - smoothstep(0.22, 0.42, L.w);                                     // letters under four pixels high are let go
  r.alpha = clamp(0.5 + sd*7.0, 0.0, 1.0) * far;
  float load = 0.82 + 0.3*(nz2(W, vec2(0.6, 0.05)).g - 0.5) + 0.2*(f.g - 0.5);       // brush marks along the stroke
  r.alb = tint * load; r.rough = 0.82; r.por = 0.5; r.h = 0.0003*f.g;
}
// --- letters cut in stone -------------------------------------------------------------------------------------
void mInscr(vec2 uv, vec3 tint, float ao, inout RM r){
  int gi; vec2 em; vec4 L = letterHere(uv, gi, em);
  vec2 W = vec2(vWPos.x + vWPos.z*0.73, vWPos.y); vec4 f = nzr(W, 0.21);
  float far = 1.0 - smoothstep(0.22, 0.42, L.w);
  r.alpha = clamp(0.5 + L.x*9.0, 0.0, 1.0) * far;
  float sd = max(gi >= 0 && L.w < 0.04 ? glyphCubic(gi, em) : L.x, 0.0), bronze = smoothstep(0.2, 0.35, tint.g / max(tint.r, 1e-3));
  float vis = 1.0 - smoothstep(0.05, 0.16, L.w);                                     // relief of small or distant letters fades to flat colour
  // minium brushed into the cut: it lasts in the bottom and wears from the lips; the bare cut shows the stone
  vec3 stone = vec3(0.60, 0.57, 0.51);
  float keep = smoothstep(0.004, 0.03, sd + (f.g - 0.5)*0.03) * (0.55 + 0.45*smoothstep(0.3, 0.6, f.a + f.g*0.5));
  vec3 cut = mix(stone*0.8, tint*(0.8 + 0.3*f.g), keep);
  // or letters of gilded bronze let into the cut and pinned: flat faces a little proud, bevelled edges
  float pol = clamp(ao*1.25 - 0.25 + (f.g - 0.5)*0.4, 0.0, 1.0);
  vec3 met = mix(vec3(0.07, 0.10, 0.07)*(0.6 + 0.8*f.g), mix(tint/max(tint.r, 1e-3), vec3(1.0), 0.3)*0.92, pol);
  r.alb = mix(cut, met, bronze); r.metal = bronze*mix(0.5, 1.0, pol); r.rough = mix(0.85, mix(0.6, 0.24, pol), bronze); r.por = mix(0.4, 0.0, bronze);
  r.h = mix(-min(sd, 0.06)*0.85, min(sd*8.0, 1.0)*0.04, bronze) * L.z * vis;
}
`;
