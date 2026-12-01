// Surface shader: street and floor paving. mBasalt, mFlag and mGround are also called by the terrain shader
// (inside per-pixel branches: no screen derivatives in here). (Owner: surface materials.)
export const GLSL_PAVE = /* glsl */`
// --- polygonal basalt (silex) paving: close-fitted blocks, crowns polished by feet and wheels, grit in the joints ---
void mBasalt(vec2 P, vec3 tint, float aaf, inout RM r){
  vec2 q = P * 1.65; ivec2 ic = ivec2(floor(q)); vec2 f = fract(q);
  float d1 = 9.0, d2 = 9.0; ivec2 id = ic;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    ivec2 cc = ic + ivec2(i, j);
    vec2 dv = vec2(float(i), float(j)) + 0.14 + 0.72*vec2(hI(cc), hI(cc + ivec2(57, 113))) - f;
    float d = dot(dv, dv);
    if (d < d1) { d2 = d1; d1 = d; id = cc; } else if (d < d2) { d2 = d; }
  }
  float edge = sqrt(d2) - sqrt(d1), vis = aaVis(0.3, aaf);
  vec4 nc = nz(P, 23.0), nm = nzr(P, 1.9), nf = nzr(P*1.37, 0.23);
  float ew = edge + (nm.g - 0.5)*0.05 + (nf.g - 0.5)*0.025;                       // ragged arrises
  float joint = (1.0 - smoothstep(0.03, 0.09, ew)) * vis, crown = smoothstep(0.05, 0.45, edge);
  float rnd = hI(id + 5), rnd2 = hI(id + 9);
  float traffic = 0.3 + 0.7*smoothstep(0.3, 0.7, nc.g);                           // where feet and wheels pass most
  float pit = smoothstep(0.10, 0.04, nf.b) * smoothstep(0.5, 0.75, nm.g + 0.3*rnd);   // gas bubbles in the lava, in some blocks more than others
  vec3 stone = vec3(0.150, 0.150, 0.162) * (0.68 + 0.6*rnd); stone = mix(stone, stone*vec3(1.16, 1.0, 0.80), rnd2*0.5);
  stone *= (0.92 + 0.26*(nm.g - 0.5) + 0.2*(nf.g - 0.5)) * (1.0 - 0.4*pit);
  stone = mix(stone, stone*1.28 + 0.01, crown*traffic*0.55);                      // crowns worn pale and smooth
  vec3 grit = vec3(0.185, 0.150, 0.100) * (0.55 + 0.9*nf.r);                      // earth, dung and chaff trodden into the joints
  float dust = smoothstep(0.42, 0.75, nc.a*0.6 + nm.g*0.5) * (1.0 - crown*0.75) * vis;
  vec3 c = mix(stone, grit, max(joint, dust*0.5));
  c = mix(c, vec3(0.075, 0.10, 0.04), joint*(1.0 - traffic)*rmMoss*0.6);          // moss where few pass
  r.alb = mix(vec3(0.155, 0.150, 0.143), c, vis) * tint * (0.9 + 0.22*(nc.g - 0.5));
  r.rough = clamp(mix(0.95, mix(0.86, 0.40, crown*traffic), 1.0 - joint) + 0.12*(nf.g - 0.5) + 0.2*dust, 0.2, 1.0);
  r.h = (smoothstep(0.0, 0.3, ew)*0.028 + (nm.g - 0.5)*0.004 + (nf.g - 0.5)*0.0015 - pit*0.0012) * vis; r.por = 0.35;
}
// --- stone flags: slabs 1.5 x 0.9 m, worn along the ways people take, some cracked, dirt and weeds in the joints ---
void mFlag(vec2 P, vec3 tint, float aaf, inout RM r){
  vec2 Q = P.yx; float rowf = Q.y/0.9, row = floor(rowf);
  float xo = Q.x/1.5 + 0.5*mod(row, 2.0) + (hI(ivec2(int(row), 3)) - 0.5)*0.3, bi = floor(xo);
  ivec2 id = ivec2(int(bi), int(row)); vec2 f = vec2(xo - bi, rowf - row), e2 = min(f, 1.0 - f) * vec2(1.5, 0.9);
  float e = min(e2.x, e2.y), vis = aaVis(0.8, aaf), rnd = hI(id + 3), rnd2 = hI(id + 41);
  vec4 nc = nz(P, 23.0), nm = nzr(P + rnd*7.0, 1.9), nf = nzr(P*1.37, 0.23);
  float ee = e + (nm.g - 0.5)*0.012 + (nf.g - 0.5)*0.006;
  float joint = (1.0 - smoothstep(0.004, 0.011 + aaf, ee)) * vis * min(1.0, 0.014/max(aaf, 0.014) + 0.35);
  float chip = smoothstep(0.035, 0.0, ee) * smoothstep(0.5, 0.75, nm.g + 0.3*nf.g) * vis;         // knocked corners and edges
  float wear = 0.3 + 0.7*smoothstep(0.3, 0.7, nc.g);
  float pit = smoothstep(0.11, 0.04, nf.b) * smoothstep(0.45, 0.7, nm.g);
  float cd = abs(f.x - 0.5 - 0.3*(rnd2 - 0.5) + (nm.g - 0.5)*0.12)*1.5;                           // a slab in six has cracked across
  float crack = step(rnd2, 0.16) * (1.0 - smoothstep(0.001, 0.004 + aaf, cd)) * vis * min(1.0, 0.006/max(aaf, 0.006) + 0.25);
  vec3 c = tint * (0.66 + 0.24*rnd + 0.16*(nm.g - 0.5) + 0.1*(nf.g - 0.5)) * (1.0 - 0.32*pit);
  c = mix(c, c*vec3(1.06, 0.98, 0.86), smoothstep(0.4, 0.8, nm.a)*0.4);                           // warm seams in the stone
  c = mix(c, c*1.1 + 0.01, wear*0.3);                                                             // trodden pale
  vec3 dirt = vec3(0.12, 0.10, 0.07) * (0.6 + 0.8*nf.r);
  c = mix(c, dirt, max(max(joint, crack)*0.85, smoothstep(0.5, 0.8, nc.a*0.55 + nm.g*0.45)*(1.0 - wear)*0.4));
  c = mix(c, vec3(0.09, 0.115, 0.045), joint*(1.0 - wear)*rmMoss*0.7);
  c = mix(c, c*vec3(0.80, 0.76, 0.70), smoothstep(0.35, 0.75, nc.g*0.5 + nm.g*0.5)*0.3);          // grey film of dust and rain
  r.alb = c; r.rough = clamp(mix(0.9, mix(0.82, 0.36, wear), 1.0 - joint) + 0.25*pit + 0.1*(nf.g - 0.5), 0.2, 1.0);
  r.h = -joint*0.008 - crack*0.004 - chip*0.004 - pit*0.002 + ((nm.g - 0.5)*0.002 + (nf.g - 0.5)*0.0008)*vis; r.por = 0.5;
}
`;
