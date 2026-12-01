// Vertex side of the birds: the species shapes wings and tail, the wings beat or fold, the body is laid along
// its flight direction and banked. Instance: aI0 = position, body length (m); aI1 = forward (unit), bank (rad);
// aI2 = (wing-beat phase, beat strength 0..1, folded 0 flying .. 1 standing, species + individual 0..0.99).
// Standing birds use phase and strength for the nod of the head as they walk.
export const BIRD_SPECIES = 5;      // 0 pigeon, 1 swift, 2 swallow, 3 kite, 4 sparrow
export const BIRD_PARS = /* glsl */`
attribute vec4 aB; attribute vec3 aFold; attribute vec4 aI0, aI1, aI2;
uniform vec4 uBirdA[5], uBirdB[5];   // half-span, chord, sweep, tail length | tail fork, glide dihedral, beat angle, -
uniform vec3 uBirdC[30];             // per species: back, wings and tail, underside, beak and legs, head, wing tips and tail end
uniform vec2 uRes;
vec3 birdPos(out vec3 nrm, out vec3 col){
  int sp = int(aI2.w); float ind = fract(aI2.w);
  vec4 A = uBirdA[sp], B = uBirdB[sp];
  float part = aB.x, s = aB.y, side = aB.z, fold = aI2.z, size = aI0.w;
  vec3 p = position, n = normal;
  if (part > 0.5 && part < 1.5) {                                   // wing: two panels hinged at shoulder and wrist
    float beat = aI2.y * (1.0 - fold) * B.z;
    float t1 = beat * sin(aI2.x) + B.y * (1.0 - aI2.y), t2 = beat * 0.6 * sin(aI2.x - 1.1);
    float r1 = min(s, 0.5) * A.x, r2 = max(s - 0.5, 0.0) * A.x;
    vec2 w = vec2(cos(t1), sin(t1)) * r1 + vec2(cos(t1 + t2), sin(t1 + t2)) * r2;
    p = vec3(side * (0.05 + w.x), 0.03 + w.y, position.z * A.y - A.z * s * s);
    float tn = s > 0.5 ? t1 + t2 : t1; n = vec3(-side * sin(tn), cos(tn), 0.0);
    p = mix(p, aFold, fold); n = normalize(mix(n, vec3(side, 0.5, 0.0), fold));
  } else if (part > 1.5 && part < 2.5) {                            // tail: length, spread in the air, fork
    p.z = -0.24 + (position.z + 0.24) * A.w + (s > 0.5 && side == 0.0 ? B.x * A.w * 0.26 : 0.0);
    p.x *= mix(1.5, 0.75, fold);
  } else if (part > 2.5) { p.y = mix(-0.06, position.y, fold); p.z *= fold; }   // legs tucked in flight
  else if (fold > 0.01 && position.z > 0.2) p.z += 0.035 * fold * aI2.y * sin(aI2.x);   // the head nods with each step
  if (part < 2.5) {                                                 // standing birds hold the body up at an angle
    float a = 0.42 * fold, c = cos(a), sn = sin(a); vec2 q = vec2(p.z + 0.02, p.y + 0.1);
    p.z = -0.02 + q.x * c - q.y * sn; p.y = -0.1 + q.x * sn + q.y * c;
    n = vec3(n.x, n.z * sn + n.y * c, n.z * c - n.y * sn);
  }
  if (fold > 0.01) p.y += 0.2 * fold;                              // feet on the ground: the instance position is where it stands
  #ifndef BIRD_DEPTH
  float px = size * uRes.y * 0.5 * projectionMatrix[1][1] / max(distance(cameraPosition, aI0.xyz), 0.1);
  size *= clamp(1.7 / px, 1.0, 3.0);                                // far birds stay a speck instead of flickering
  #endif
  vec3 f = aI1.xyz, r0 = normalize(cross(vec3(0.0, 1.0, 0.0), f)), u0 = cross(f, r0);
  float cb = cos(aI1.w), sb = sin(aI1.w); vec3 r = r0 * cb + u0 * sb, u = cross(f, r);
  nrm = r * n.x + u * n.y + f * n.z;
  col = uBirdC[sp * 6 + int(aB.w)] * (0.8 + 0.45 * fract(ind * 7.3));
  if (sp == 0 && (aB.w < 2.5 || aB.w > 3.5)) col = ind > 0.86 ? mix(col, vec3(0.62, 0.6, 0.57), 0.85) : ind < 0.1 ? mix(col, vec3(0.2, 0.11, 0.065), 0.8) : col;
  return aI0.xyz + (r * p.x + u * p.y + f * p.z) * size;
}`;
// [half-span, chord, sweep, tail | fork, dihedral, beat angle, 0] and six colours (linear) per species
export const BIRD_SHAPES = [
  [1.0, 1.5, 0.14, 0.85, 0.0, 0.25, 1.05, 0], [1.3, 0.62, 0.6, 0.7, 0.35, -0.08, 0.75, 0], [0.95, 0.75, 0.38, 1.5, 0.7, 0.05, 0.9, 0],
  [1.32, 1.8, 0.1, 1.25, 0.22, 0.06, 0.5, 0], [0.75, 1.5, 0.12, 0.8, 0.08, 0.1, 1.1, 0]];
export const BIRD_COLOURS = [
  [0.27, 0.29, 0.33], [0.3, 0.31, 0.35], [0.24, 0.25, 0.28], [0.42, 0.16, 0.12], [0.1, 0.13, 0.15], [0.06, 0.06, 0.08],      // rock dove
  [0.035, 0.03, 0.028], [0.03, 0.026, 0.024], [0.045, 0.04, 0.036], [0.02, 0.02, 0.02], [0.05, 0.045, 0.04], [0.02, 0.018, 0.016],   // swift
  [0.02, 0.025, 0.05], [0.03, 0.03, 0.045], [0.62, 0.55, 0.45], [0.35, 0.08, 0.04], [0.035, 0.03, 0.05], [0.015, 0.015, 0.02],   // swallow
  [0.13, 0.08, 0.045], [0.1, 0.06, 0.035], [0.17, 0.1, 0.055], [0.5, 0.4, 0.1], [0.24, 0.19, 0.15], [0.025, 0.02, 0.015],    // kite
  [0.2, 0.12, 0.07], [0.16, 0.11, 0.07], [0.42, 0.38, 0.32], [0.08, 0.06, 0.05], [0.24, 0.1, 0.045], [0.07, 0.05, 0.035]];   // sparrow
