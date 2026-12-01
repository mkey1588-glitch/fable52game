// What work and poverty do to cloth, as GLSL (part of cloth_glsl.js): the marks of a trade, patches, a frayed hem,
// fading. Chosen by the working-dress form of the decoration byte (see deco_glsl.js):
//   soil  1 flour (bakers, millers)  2 soot and spark holes (smiths, charcoal)  3 fuller's vat: bleached splashes, wet to the knee
//         4 mud to the knee (boatmen, muleteers, building sites)  5 sweat under the arms and down the back (porters)
//         6 blood on the front (butchers, the arena)  7 grease and oil (cooks, lamp sellers)
//   patches 0..3   frayed   faded
export const WEAR_GLSL = /* glsl */`
void gcWear(int d, int zone, vec2 uv, vec2 m, float hemD, float seed, float px, inout vec3 alb, inout float rough){
  int soil = d & 7, patches = (d >> 3) & 3; bool frayed = (d & 32) != 0, faded = (d & 64) != 0;
  float uf = abs(fract(uv.x + 0.5) - 0.5), frontK = zone == 0 ? 1.0 - smoothstep(0.12, 0.3, uf) : 0.6;
  float n1 = gcF(m*7.0 + seed*17.0), n2 = gcF(m*23.0 + seed*5.0);
  if (faded) { float k = smoothstep(0.9, 1.42, uv.y)*0.6 + 0.1*n1; alb = mix(alb, vec3(dot(alb, vec3(0.3333)))*1.12 + 0.02, k*0.55); }
  if (patches > 0) {                                                            // sewn-on patches, each a little off in colour, stitched round
    vec2 g = m / 0.17 + seed*9.0, c = floor(g), f = fract(g);
    if (gcH(c + 3.0) < float(patches)*0.12) {
      vec2 q = abs(f - 0.5) - (0.2 + 0.22*vec2(gcH(c + 7.0), gcH(c + 11.0))); float e = max(q.x, q.y), a = px / 0.17, inside = 1.0 - smoothstep(-a, a, e);
      vec3 pc = alb * (0.7 + 0.5*gcH(c + 19.0)) * vec3(1.0, 0.95 + 0.1*gcH(c + 23.0), 0.86 + 0.24*gcH(c + 29.0));
      alb = mix(alb, pc, inside); alb *= 1.0 - 0.55*inside*(1.0 - smoothstep(0.012, 0.03, -e))*step(0.5, fract((f.x + f.y)*13.0));
    }
  }
  if (soil == 1) { float k = frontK * smoothstep(0.5, 0.85, n1 + 0.2*smoothstep(0.55, 1.2, uv.y)); alb = mix(alb, vec3(0.85, 0.83, 0.77), k*0.6 + 0.07); }
  else if (soil == 2) { float k = smoothstep(0.52, 0.86, n1 + 0.2*frontK); alb = mix(alb, vec3(0.025), k*0.7 + 0.08); alb *= 1.0 - 0.75*step(0.94, gcN(m*150.0)); }
  else if (soil == 3) { float k = smoothstep(0.55, 0.8, n1), w = smoothstep(0.74, 0.5, uv.y + 0.1*n2); alb = mix(alb, alb*1.25 + 0.06, k*0.5); alb *= 1.0 - 0.32*w; rough = mix(rough, 0.6, w); }
  else if (soil == 4) { float k = smoothstep(0.78, 0.2, uv.y + 0.3*n1); alb = mix(alb, vec3(0.15, 0.115, 0.075), k*0.78); }
  else if (soil == 5) {
    float arm = (1.0 - smoothstep(0.03, 0.09, abs(uf - 0.25))) * smoothstep(1.1, 1.22, uv.y) * smoothstep(1.4, 1.3, uv.y);
    float spine = (1.0 - smoothstep(0.02, 0.08, 0.5 - uf)) * smoothstep(1.02, 1.2, uv.y) * smoothstep(1.46, 1.36, uv.y);
    float chest = (1.0 - smoothstep(0.015, 0.05, uf)) * smoothstep(1.2, 1.3, uv.y) * smoothstep(1.44, 1.38, uv.y);
    float k = zone == 0 ? clamp(arm + spine + chest*0.8, 0.0, 1.0) * (0.7 + 0.3*n2) : 0.0;
    alb *= 1.0 - 0.34*k; alb = mix(alb, vec3(0.46, 0.41, 0.33), 0.12); }
  else if (soil == 6) { float k = frontK * smoothstep(0.72, 0.8, n2 + 0.22*n1) * smoothstep(0.5, 0.8, uv.y) * smoothstep(1.4, 1.1, uv.y); alb = mix(alb, vec3(0.19, 0.035, 0.02), k*0.85); }
  else if (soil == 7) { float k = smoothstep(0.58, 0.72, n1) * frontK; alb *= 1.0 - 0.45*k; rough = mix(rough, 0.5, k); }
  if (frayed && (zone == 0 || zone == 1)) {                                     // a ragged edge: threads gone, the rest loose and pale
    float fr = 0.004 + gcN(vec2(m.x*230.0, 3.0))*0.014 + gcN(vec2(m.x*36.0, 9.0))*0.03;
    if (hemD < fr) discard;
    alb = mix(alb, alb*1.18 + 0.03, smoothstep(fr + 0.02, fr, hemD)*0.5);
  }
}
`;
