// Surface shader: distant seated spectators painted on the rake of seats. uv = (seat, row), one person per
// cell of 0.5 m x 0.75 m, seen from the arena: knees low, shoulders, head on top. uCrowd = (seats filled,
// excitement); with excitement they get to their feet and throw up their arms, soonest near uCrowdF. (Owner: surface materials.)
export const GLSL_CROWD = /* glsl */`
float crEll(vec2 p, vec2 c, vec2 rad, float w){ return 1.0 - smoothstep(1.0 - w, 1.0 + w, length((p - c)/rad)); }
float crSeg(vec2 p, vec2 a, vec2 b, float th, float w){ vec2 pa = p - a, ba = b - a; float t = clamp(dot(pa, ba)/dot(ba, ba), 0.0, 1.0); return 1.0 - smoothstep(th - w, th + w, length(pa - ba*t)); }
void mCrowd(vec2 uvb, vec3 tint, float aaf, inout RM r){
  ivec2 id = ivec2(floor(uvb)); vec2 f = fract(uvb); float h = hI(id), h2 = hI(id + 71), h3 = hI(id + 137);
  float px = max(fwidth(uvb.x), fwidth(uvb.y)), vis = 1.0 - smoothstep(0.35, 1.3, px), w = clamp(px*1.5, 0.04, 0.6);
  float present = step(h2, uCrowd.x) * smoothstep(9.0, 26.0, distance(vWPos, cameraPosition));       // the painted crowd gives way near the viewer
  float nearK = 1.0 - smoothstep(uCrowdF.z*0.5, uCrowdF.z, distance(vWPos.xz, uCrowdF.xy));
  float rise = clamp(uCrowd.y*(0.45 + 1.5*nearK)*1.6 - h*0.6, 0.0, 1.0);                            // 0 seated .. 1 on their feet
  // seat and step: worn stone, darker under the bench in front, bright along the edge where the sun reaches
  vec3 seat = tint * (0.50 + 0.25*smoothstep(0.0, 0.25, f.y) + 0.12*(vn(uvb*vec2(2.0, 1.3)) - 0.5));
  vec2 p = vec2(f.x - 0.5 - (h3 - 0.5)*0.16, f.y);                                                   // nobody sits dead centre
  float sway = sin(uTime*(0.5 + h) + h2*40.0)*0.012 + rise*sin(uTime*(5.0 + 3.0*h) + h*30.0)*0.03;
  p.x -= sway*smoothstep(0.2, 0.8, f.y);
  float big = 0.86 + 0.28*h3, up = rise*0.14;
  float lap = crEll(p, vec2(0.0, 0.13 + up*0.3), vec2(0.21, 0.13)*big, w)*(1.0 - 0.6*rise);
  float torso = crEll(p, vec2(0.0, 0.40 + up*0.7), vec2(0.185, 0.21 + up*0.5)*big, w);
  float head = crEll(p, vec2(0.0, 0.705 + up*1.25), vec2(0.105, 0.10)*big, w);
  float hair = crEll(p, vec2(0.0, 0.745 + up*1.25), vec2(0.11, 0.075)*big, w) * head;
  float wave = rise*(0.6 + 0.4*sin(uTime*(6.0 + 4.0*h2) + h*50.0));                                  // arms go up with the shouting
  vec2 sh = vec2(0.15*big, 0.50 + up*0.9);
  vec2 hand = vec2(0.20 + 0.10*wave, mix(0.30, 0.86, wave) + up);
  float arms = max(crSeg(p, vec2(-sh.x, sh.y), vec2(-hand.x, hand.y), 0.035, w), crSeg(p, sh, hand, 0.035, w)) * step(0.35, h2 + rise*0.5);
  float hands = max(crEll(p, vec2(-hand.x, hand.y), vec2(0.04), w), crEll(p, hand, vec2(0.04), w)) * step(0.35, h2 + rise*0.5) * smoothstep(0.2, 0.5, wave);
  // dress: mostly undyed wool and linen, brown cloaks, some colour; hair dark, some grey, some heads covered
  vec3 cloth = h < 0.50 ? mix(vec3(0.62, 0.56, 0.44), vec3(0.74, 0.70, 0.62), h*2.0) : (h < 0.68 ? vec3(0.21, 0.13, 0.07) : (h < 0.78 ? vec3(0.33, 0.07, 0.045)
             : (h < 0.86 ? vec3(0.09, 0.14, 0.24) : (h < 0.93 ? vec3(0.42, 0.30, 0.07) : vec3(0.12, 0.18, 0.09)))));
  vec3 skin = mix(vec3(0.48, 0.25, 0.14), vec3(0.19, 0.085, 0.045), h2*h2);
  vec3 hairC = h3 < 0.75 ? vec3(0.03, 0.022, 0.016) : (h3 < 0.88 ? vec3(0.30, 0.28, 0.26) : cloth*0.8);
  float body = max(torso, lap);
  vec3 c = mix(seat, cloth*(0.72 + 0.28*smoothstep(0.1, 0.6, p.y) - 0.25*smoothstep(0.06, -0.1, abs(p.x) - 0.11)*torso), body*present);   // lit from above, folds at the sides
  c = mix(c, cloth*0.85, arms*(1.0 - head)*present); c = mix(c, skin, max(head, hands)*present); c = mix(c, hairC, hair*present);
  c *= 1.0 - 0.35*crEll(p, vec2(0.02, 0.05), vec2(0.26, 0.09), 0.5)*(1.0 - body)*present;            // their shadow on the step
  vec3 avg = mix(tint*0.62, mix(vec3(0.42, 0.36, 0.27), vec3(0.34, 0.18, 0.10), 0.22), 0.6*uCrowd.x*smoothstep(9.0, 26.0, distance(vWPos, cameraPosition)));
  r.alb = mix(avg, c, vis); r.rough = 0.93; r.por = 0.3;
  r.h = (max(body*0.6, head) * 0.05 * present + smoothstep(0.0, 0.1, f.y)*0.01) * vis;
}
`;
