// River shader, part: what floats. Froth where the current is torn - in the lee of piers and of the island,
// along the arms of their wakes, round anything the stream runs against; a few flecks carried midstream that
// show how fast it moves; and a dull film of scum and chaff gathering in the slack water by banks and quays.
export const WATER_FOAM_GLSL = /* glsl */`
// S.n: three noises carried by the water (slow sheet, fast sheet, wind grain). depth: water under the surface.
// hull: nearness of a boat (it drifts with the stream: no froth where the water meets it).
// Returns (froth 0..1, scum 0..1).
vec2 wFoam(WSurf S, float depth, float hull){
  float slow = S.n.x, fast = S.n.y, grain = S.n.z;
  float lee = S.turb * S.turb, arm = max(S.arms.x, S.arms.y);
  // torn water: threads of froth drawn out downstream, thinning as they go
  float torn = smoothstep(1.75, 2.5, fast + grain * 0.5 + lee * 1.3 + arm * 1.0) * smoothstep(0.04, 0.4, lee + arm * 0.5);
  // flecks riding the open stream
  float fleck = smoothstep(1.9, 2.1, fast * 0.8 + slow * 0.45 + grain * 0.3) * S.speed * 0.4;
  // a line of froth where moving water meets stone or a hull
  float edge = (1.0 - smoothstep(0.02, 0.2 + 0.06 * slow, depth));
  float contact = edge * smoothstep(0.15, 0.7, S.speed + S.turb) * smoothstep(-1.0, 1.0, fast + grain) * 0.6 * (1.0 - hull);
  float lace = smoothstep(-0.5, 0.9, grain);                              // froth is bubbles, not paint
  float froth = clamp(max(max(torn, fleck) * lace, contact), 0.0, 1.0);
  // scum: slow patches where the water stands, a rim of it along the banks
  float still = 1.0 - smoothstep(0.0, 0.32, S.speed);
  float scum = smoothstep(0.1, 1.3, slow + 0.7 * fast * still) * still;
  scum = max(scum, edge * (1.0 - smoothstep(0.1, 0.5, S.speed)) * smoothstep(-1.5, 0.3, slow + grain));
  return vec2(froth, clamp(scum, 0.0, 1.0) * (0.72 + 0.28 * lace) * (1.0 - froth));
}
`;
