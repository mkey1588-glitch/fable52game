// Surface shader: food, writing materials, foliage, fire and water. (Owner: surface materials.)
export const GLSL_ORGANIC = /* glsl */`
// papyrus and parchment with lines of ink, or a wax tablet (dark tint) with scratched lines
void mParch(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 fa = nz2(P, vec2(0.6, 0.02)), fb = nz2(P, vec2(0.02, 0.6)), n = nzr(P, 0.5);
  float lum = dot(tint, vec3(0.3, 0.55, 0.15)), wax = step(lum, 0.12);
  vec3 c = tint * (0.9 + 0.12*(fa.g - 0.5) + 0.12*(fb.g - 0.5) + 0.12*(n.g - 0.5));           // strips laid crosswise
  c = mix(c, c*vec3(0.80, 0.70, 0.52), smoothstep(0.5, 0.85, n.a)*0.4*(1.0 - wax));          // foxing
  float line = P.y/0.011, li = floor(line), fl = line - li, vis = 1.0 - smoothstep(0.002, 0.005, aaf);
  vec4 pen = nz2(vec2(P.x, li*0.37), vec2(0.045, 9.0));
  float word = step(0.25, fract(pen.g*7.0 + li*0.618)) * step(0.3, hI(ivec2(int(P.x/0.05), int(li))));
  float ink = (1.0 - smoothstep(0.08, 0.2, abs(fl - 0.5 - (pen.g - 0.5)*0.9))) * word * smoothstep(0.3, 0.45, pen.a + pen.g*0.5);
  ink = mix(0.22*word*step(0.2, fl)*step(fl, 0.8), ink, vis);
  r.alb = mix(c, mix(vec3(0.03, 0.025, 0.02), vec3(0.55, 0.50, 0.38), wax), ink*0.85);
  r.rough = mix(0.85, 0.5, wax); r.por = mix(0.7, 0.1, wax); r.h = (fa.g + fb.g - 1.0)*0.0002 - ink*wax*0.0003;
}
// bread, cakes, grain: a crust browned unevenly, dusted with flour
void mFood(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 m = nzr(P, 0.35), f = nzr(P*1.37, 0.07);
  vec3 c = tint * (0.85 + 0.4*(m.g - 0.5) + 0.2*(f.g - 0.5)); c = mix(c, c*vec3(0.55, 0.42, 0.3), smoothstep(0.55, 0.85, m.g)*0.6);
  c = mix(c, vec3(0.75, 0.70, 0.60), smoothstep(0.6, 0.9, m.a + f.g*0.3)*0.3);
  r.alb = c; r.rough = 0.88; r.por = 0.6; r.h = (m.g - 0.5)*0.003 + (f.g - 0.5)*0.0008 - smoothstep(0.8, 0.95, f.a)*0.0006;
}
// heaped fruit, vegetables, olives, eggs: rounded lumps about 5 cm across, dark between
void mProduce(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 m = nzr(P, 1.25), f = nzr(P*1.37, 0.1);
  float lump = smoothstep(0.42, 0.0, m.b), gap = smoothstep(0.30, 0.48, m.b), vis = aaVis(0.03, aaf);
  float kind = fract(m.g*4.0);
  vec3 c = tint * mix(vec3(1.0), kind < 0.5 ? vec3(1.25, 1.1, 0.8) : vec3(0.75, 0.85, 0.9), 0.5) * (0.8 + 0.3*(f.g - 0.5));
  c = mix(c*0.92, c*mix(0.25, 1.0, 1.0 - gap), vis);
  r.alb = c; r.rough = 0.42 + 0.3*gap + 0.15*(f.g - 0.5); r.por = 0.2; r.h = sqrt(lump)*0.02*vis;
}
// raw meat (red tints: flesh marbled with fat, wet) or fish (grey tints: rows of scales)
void mMeat(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 m = nzr(P, 0.5), f = nz2(P, vec2(0.3, 0.06));
  float mx = max(tint.r, max(tint.g, tint.b)), sat = (mx - min(tint.r, min(tint.g, tint.b)))/max(mx, 1e-3);
  if (sat > 0.3) {
    float fat = smoothstep(0.5, 0.8, m.a + 0.4*f.a), fibre = f.g;
    vec3 c = tint * (0.75 + 0.5*(fibre - 0.5) + 0.3*(m.g - 0.5)); c = mix(c, vec3(0.72, 0.62, 0.50), fat*0.8);
    r.alb = c; r.rough = 0.3 + 0.2*fat; r.por = 0.1; r.h = (fibre - 0.5)*0.001 + fat*0.0006;
  } else {
    vec2 q = vec2(P.x/0.006, P.y/0.005); q.x += 0.5*mod(floor(q.y), 2.0); vec2 s = fract(q) - vec2(0.5, 0.0);
    float scale = smoothstep(0.0, 0.6, s.y - 1.6*s.x*s.x) * (1.0 - smoothstep(0.002, 0.004, aaf));
    r.alb = tint * (0.6 + 0.5*scale + 0.3*(m.g - 0.5)); r.rough = 0.25; r.metal = 0.35; r.por = 0.0; r.h = scale*0.0004;
  }
}
// massed foliage of distant trees and hedges: clumps of leaves, dark between, lighter at the tips
void mFoliage(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 m = nzr(P, 2.6), f = nzr(P*1.37, 0.45);
  float clump = smoothstep(0.5, 0.05, m.b), leaf = smoothstep(0.34, 0.08, f.b);
  vec3 c = tint * (0.45 + 0.6*clump + 0.5*leaf*(0.5 + 0.5*clump)) * mix(vec3(1.0), vec3(1.2, 1.15, 0.7), f.g*0.6) * (0.85 + 0.3*(m.g - 0.5));
  r.alb = c; r.rough = 0.7; r.por = 0.2; r.h = clump*0.05*aaVis(0.2, aaf) + leaf*0.01*aaVis(0.03, aaf);
}
// glowing coals: black crust, hot in the cracks and hollows, breathing with the draught
void mEmber(vec2 P, vec3 tint, float aaf, inout RM r){
  vec4 m = nzr(P, 0.55), f = nzr(P*1.37, 0.1);
  float coal = smoothstep(0.45, 0.1, m.b), crack = smoothstep(0.55, 0.9, f.a + 0.3*f.g);
  float breath = 0.6 + 0.4*sin(uTime*1.7 + m.g*25.0 + P.x*3.0) * sin(uTime*0.9 + m.r*17.0);
  float hot = clamp((1.0 - coal*0.85) + crack*0.8, 0.0, 1.0) * breath;
  r.alb = mix(vec3(0.015), vec3(0.30, 0.29, 0.28), smoothstep(0.5, 0.8, f.g)*coal*0.7); r.rough = 0.95; r.por = 0.5;
  r.emis = tint * mix(vec3(1.0), vec3(1.6, 1.25, 0.6), hot*hot) * (0.15 + 4.5*hot*hot); r.h = coal*0.01 - crack*0.002;
}
// flame and lamp light: flickers, never twice the same
void mGlow(vec2 P, vec3 tint, inout RM r){
  float k = hI(ivec2(floor(vWPos.xz*2.0))) * 40.0;
  float fl = 0.80 + 0.12*sin(uTime*11.0 + k) + 0.08*sin(uTime*23.7 + k*1.7 + P.y*20.0) + 0.06*sin(uTime*5.3 + k*0.6);
  r.alb = vec3(0.0); r.rough = 1.0; r.emis = tint * mix(vec3(1.0), vec3(1.5, 1.2, 0.7), fl - 0.6) * 5.0 * fl;
}
// still water in a basin; running water flows towards -uv.y
void mWater(vec2 P, vec3 tint, float flow, inout RM r){
  vec2 q = P + vec2(0.0, uTime*flow);
  vec4 a = nz2(q, mix(vec2(3.0), vec2(0.5, 2.6), min(flow, 1.0))), b = nzr(P + vec2(uTime*0.07, uTime*(0.05 + flow*1.6)), 1.1);
  float w = (a.g - 0.5)*0.012 + (b.g - 0.5)*0.006 + sin(P.x*7.0 + uTime*1.1 + a.g*6.0)*0.0015*(1.0 - min(flow, 1.0));
  float foam = smoothstep(0.62, 0.9, a.a*0.7 + b.g*0.5) * min(flow, 1.0);
  r.alb = mix(tint*0.16, vec3(0.75), foam*0.6); r.rough = 0.03 + 0.4*foam; r.h = w * (0.4 + flow); r.por = 0.0;
}
`;
