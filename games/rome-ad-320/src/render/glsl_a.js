// Procedural surface shader, part A: core helpers, masonry, stone and wall finishes.
import { GLSL_CORE } from './glsl_core.js';
import { GLSL_MASONRY } from './glsl_masonry.js';
import { GLSL_MASONRY2 } from './glsl_masonry2.js';
import { GLSL_STONE } from './glsl_stone.js';
import { GLSL_WALL } from './glsl_wall.js';

export const GLSL_A = GLSL_CORE + GLSL_MASONRY + GLSL_MASONRY2 + GLSL_STONE + GLSL_WALL + /* glsl */`
// Lime render complete with its losses and weathering, for callers outside the dispatcher.
void mPlaster(vec2 P, vec3 tint, float aaf, inout RM r){
  float lost = plasterCoat(P, tint, aaf, r);
  if (lost > 0.004) { RM b = r; mBrick(P, vec3(0.95), aaf, b);
    r.alb = mix(r.alb, b.alb*0.92, lost); r.h = mix(r.h, b.h - 0.016, lost); r.rough = mix(r.rough, b.rough, lost); r.por = mix(r.por, b.por, lost); }
  wallWeather(P, wxN, wxM, wxF, wxAge, wxK, r.alb, r.rough); wxK = 0.0;
}
`;
