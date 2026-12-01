// The painted part of the skin: the face (brows, eyes that look and blink, lips, the bloom of cheeks, nose and
// ears, stubble, age), and what makes the rest of the body skin: mottling, pores, age spots, dirt, nails, palms. (Owner: body.)
// Called for skin vertices whose material parameter A is not 0. A (vFigMat.z) is the zone, B (vFigMat.w) a flag:
//   1 face and head (B = 1: a man's: stubble)   2 limbs and neck   3 trunk (B = 1: a woman's)
//   4 hand (B = 1: finger or thumb)   5 foot (B = 1: toe)   6 teeth
//   uv     face: u 0..1 across the face from the figure's right to the left (0.5 + x / 0.2 m), v 0 at the chin .. 1 at the
//          hairline; the eyes are at (0.5 +- 0.16, 0.56), the mouth at (0.5, 0.24). Limbs and trunk: u round, v = height (m).
//          Fingers and toes: u = 0.5 on the nail side, v 0 at the root .. 1 at the tip.
//   look   the figure's eye slot (rgb = iris colour, a = face seed 0..1); age = 0 child .. 1 old
//   dyn    per-frame: x = blink 0 open .. 1 shut, y = gaze right-left (-1..1), z = gaze down-up (-1..1), w = jaw 0..1
// Reads the varyings of figures.js directly: vFigMat (zone, flag), vFigLook (y = wet, z = dirt).
const HELP = /* glsl */`
float fcH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float fcN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f);
  return mix(mix(fcH(i), fcH(i + vec2(1.0, 0.0)), f.x), mix(fcH(i + vec2(0.0, 1.0)), fcH(i + vec2(1.0, 1.0)), f.x), f.y); }
float fcF(vec2 p){ return fcN(p)*0.55 + fcN(p*2.07 + 7.1)*0.3 + fcN(p*4.3 + 3.7)*0.15; }
float fcG(float d, float w){ return exp(-d*d/(w*w)); }
// what all skin shares. m = position on the skin in metres (any consistent chart)
void fcSkin(vec2 m, float seed, float age, float dirt, float expose, inout vec3 alb, inout float rough){
  float mot = fcF(m*42.0 + seed*17.0), fine = fcN(m*1400.0);
  alb *= 0.93 + 0.14*mot; alb.gb *= 0.985 + 0.03*fcN(m*19.0 + 5.0);                 // blotches of blood and pigment
  alb *= 0.965 + 0.07*fine; rough += (fine - 0.5)*0.12;                             // pores
  float old = smoothstep(0.55, 0.95, age);
  float spot = smoothstep(0.7, 0.9, fcF(m*70.0 + seed*37.0)) * smoothstep(0.35, 0.6, fcN(m*9.0 + seed*3.0)) * old * expose;      // age spots where the sun has been
  alb = mix(alb, alb*vec3(0.66, 0.5, 0.4), spot*0.5);
  alb *= 1.0 - 0.07*old*smoothstep(0.4, 0.8, fcN(m*330.0 + 3.0));        // slack, creased skin
  float dd = dirt * smoothstep(0.3, 0.75, fcF(m*31.0 + 11.0) + dirt*0.25);
  alb = mix(alb, alb*vec3(0.5, 0.42, 0.34) + vec3(0.012, 0.01, 0.008), dd*0.75); rough = mix(rough, 0.85, dd*0.6);
}
// nail of a finger or toe: uv u = 0.5 on the nail side, v 0..1 along; v0..v1 = the nail
void fcNail(vec2 uv, float v0, float v1, float hw, float dirt, inout vec3 alb, inout float rough){
  float x = abs(uv.x - 0.5) / hw, y = (uv.y - v0) / (v1 - v0);
  float n = (1.0 - smoothstep(0.82, 1.0, x*x + pow(max(0.0, 0.5 - y)*1.9, 4.0))) * step(0.0, y) * (1.0 - smoothstep(0.96, 1.04, y));
  vec3 c = mix(alb*vec3(1.08, 0.84, 0.8) + 0.07, vec3(0.74, 0.68, 0.58), smoothstep(0.84, 0.92, y));   // pink bed, pale free edge
  c = mix(c, vec3(0.1, 0.08, 0.06), smoothstep(0.82, 0.9, y) * dirt);                                   // dirt under the nail
  c = mix(c, c*1.12 + 0.03, (1.0 - smoothstep(0.0, 0.3, y)) * (1.0 - smoothstep(0.3, 0.7, x)));         // the moon
  alb = mix(alb, c, n*0.9); rough = mix(rough, 0.3, n);
  alb *= 1.0 - 0.3*(1.0 - smoothstep(0.0, 0.2, abs(x - 1.0)))*step(0.05, y)*(1.0 - step(1.0, y)) * (1.0 - n*0.5);   // the fold beside the nail
}
void fcBody(int zone, float flag, vec2 uv, float seed, float age, float dirt, inout vec3 alb, inout float rough){
  if (zone == 6) { float t = abs(fract(uv.x*7.0) - 0.5); alb = vec3(0.74, 0.68, 0.55) * (0.5 + 0.5*smoothstep(0.0, 0.1, t)) * (1.0 - 0.45*smoothstep(0.5, 1.0, age)); rough = 0.3; return; }
  vec2 m = zone == 3 ? vec2(uv.x*0.9, uv.y) : zone == 4 || zone == 5 ? (flag > 0.5 ? vec2(uv.x*0.05, uv.y*0.09) + 3.0 : vec2(uv.x*0.2, uv.y)) : vec2(uv.x*0.27, uv.y);
  float d = dirt;
  if (zone == 2) {                                                                    // limbs: elbows and knees are darker, rougher, dirtier
    float joint = fcG(uv.y - 1.105, 0.03) * smoothstep(0.3, 0.1, min(uv.x, 1.0 - uv.x)) + fcG(uv.y - 0.5, 0.035) * smoothstep(0.25, 0.08, abs(uv.x - 0.5));
    alb *= 1.0 - 0.14*joint; rough += 0.15*joint; d *= 1.0 + joint + smoothstep(0.5, 0.1, uv.y)*0.8;
  } else if (zone == 3) {
    float f = step(0.5, flag), u = min(uv.x, 1.0 - uv.x);
    vec2 np = vec2((u - mix(0.1253, 0.1143, f)) * 0.85, uv.y - mix(1.27, 1.252, f));
    alb = mix(alb, alb*vec3(0.74, 0.5, 0.44), (1.0 - smoothstep(0.7, 1.0, length(np) / mix(0.011, 0.017, f))) * 0.8);     // nipples
    alb *= 1.0 - 0.5*(1.0 - smoothstep(0.003, 0.008, length(vec2(u*0.6, uv.y - 1.03))));                                   // navel
    d *= 0.5;
  } else if (zone == 4) {
    if (flag > 0.5) { fcNail(uv, 0.795, 0.965, 0.17, dirt, alb, rough);
      float back = smoothstep(0.3, 0.1, abs(uv.x - 0.5)), cr = fcG(uv.y - 0.53, 0.02)*back + fcG(uv.y - 0.79, 0.012)*back*0.6;
      alb *= 1.0 - 0.22*cr*(0.5 + 0.5*sin(uv.y*900.0));                                                                    // creases over the joints
      alb *= 1.0 - 0.3*(1.0 - back)*max(fcG(uv.y - 0.5, 0.008), fcG(uv.y - 0.78, 0.008)); d *= 1.6;
    } else { float palm = 1.0 - smoothstep(0.1, 0.2, abs(uv.x - 0.25)); alb = mix(alb, alb*vec3(1.14, 1.0, 0.95) + 0.035, palm*0.55);   // the palm is paler
      alb *= 1.0 - 0.2*palm*(1.0 - smoothstep(0.0, 0.004, abs(uv.y - 0.782 - (uv.x - 0.25)*0.12)));                         // a line across the palm
      d *= 1.3 + palm*0.6; }
  } else if (zone == 5) {
    if (flag > 0.5) fcNail(uv, 0.74, 0.95, 0.19, max(dirt, 0.3), alb, rough);
    else { float sole = smoothstep(0.22, 0.08, min(uv.x, 1.0 - uv.x)); alb = mix(alb, alb*vec3(1.1, 0.98, 0.92) + 0.03, sole*0.5); d = max(d, 0.25) * (1.2 + sole*1.5); }
  }
  fcSkin(m, seed, age, d, zone == 3 ? 0.5 : 1.0, alb, rough);
}
`;
// the eye of one side. e = place relative to the middle of the eye (m; x > 0 towards the temple), gz = where the iris sits
const EYE = /* glsl */`
void fcEye(vec2 e, vec2 gz, vec3 iris, float blink, float old, float male, float px, inout vec3 alb, inout float rough){
  float W = 0.0132, q = clamp(1.0 - e.x*e.x/(W*W), 0.0, 1.0);
  float yL = -0.0040*pow(q, 0.8), yO = (0.0050 - 0.0008*old)*pow(q, 0.62) + 0.0007*e.x/W, yU = mix(yO, yL + 0.0003, blink);
  float inx = 1.0 - smoothstep(W - px, W + px, abs(e.x));
  float open = smoothstep(-px, px, yU - e.y) * smoothstep(-px, px, e.y - yL) * inx;
  // the white: shaded by the upper lid, red in the corner by the nose
  vec3 c = vec3(0.80, 0.77, 0.72) * (0.5 + 0.5*smoothstep(0.0, 0.0035, yU - e.y)) * (0.75 + 0.25*smoothstep(0.0, 0.002, e.y - yL));
  c = mix(c, vec3(0.62, 0.36, 0.32), smoothstep(-0.0085, -0.0128, e.x)); c = mix(c, c*vec3(1.0, 0.86, 0.72), old*0.5);
  // iris: fibres, a paler ring round the pupil, a dark rim; the pupil; a catchlight
  vec2 d = e - gz; float r = length(d), R = 0.0059;
  float fib = fcN(vec2(atan(d.y, d.x)*5.0, r*520.0));
  vec3 ic = iris*(0.55 + 0.9*fib) * (1.0 + 0.5*fcG(r - 0.0027, 0.0009)) * (1.0 - 0.75*smoothstep(0.7, 1.0, r/R));
  ic *= smoothstep(0.0017, 0.0021, r);
  c = mix(c, ic, 1.0 - smoothstep(R - px, R + px, r));
  c = mix(c, vec3(1.0), (1.0 - smoothstep(0.0006, 0.0011, length(d - vec2(-0.0017, 0.0019)))) * 0.9);
  alb = mix(alb, c, open); rough = mix(rough, 0.1, open);
  // lashes along the upper lid (thicker towards the temple), the fine line of the lower lid, the fold above
  float lw = (0.0009 + 0.0007*smoothstep(-W, W, e.x)) * (1.0 + 0.5*blink) * (male > 0.5 ? 1.0 : 1.25);
  float lash = (1.0 - smoothstep(lw*0.5, lw + px, abs(e.y - yU - lw*0.3))) * (1.0 - smoothstep(W, W + 0.002, abs(e.x)));
  alb = mix(alb, alb*0.12 + 0.01, lash*0.9);
  alb *= 1.0 - 0.4*(1.0 - smoothstep(0.0003, 0.0008 + px, abs(e.y - yL + 0.0004))) * inx * (1.0 - open*0.6);
  float fold = yO + 0.0036*sqrt(q) + 0.0006;
  alb *= 1.0 - (0.22 + 0.15*old)*(1.0 - smoothstep(0.0004, 0.0012 + px, abs(e.y - fold))) * inx * (1.0 - blink*0.7);
  alb *= 1.0 - (0.05 + 0.16*old)*fcG(e.y + 0.0085, 0.0045)*fcG(e.x + 0.002, 0.012);                   // the shadow and the bag under the eye
  // brow
  float by = 0.0205 + 0.0032*smoothstep(-0.016, 0.01, e.x) - 0.0045*smoothstep(0.01, 0.03, e.x);
  float th = 0.0040*(male > 0.5 ? 1.2 : 0.75)*(1.0 - 0.6*smoothstep(0.006, 0.027, e.x));
  float hair = 0.5 + 0.5*fcN(vec2(e.x*900.0 + e.y*500.0, e.y*2600.0 - e.x*700.0));
  float brow = (1.0 - smoothstep(th*0.45, th, abs(e.y - by))) * smoothstep(-0.0195, -0.014, e.x) * (1.0 - smoothstep(0.021, 0.028, e.x)) * hair;
  alb = mix(alb, mix(alb*0.16 + 0.006, vec3(0.42, 0.4, 0.37), smoothstep(0.72, 0.95, old)*0.8), brow*0.9);
}
`;
const MAIN = /* glsl */`
float fcSeg(vec2 p, vec2 a, vec2 b){ vec2 d = b - a; return length(p - a - d*clamp(dot(p - a, d)/dot(d, d), 0.0, 1.0)); }
void figFace(vec2 uv, vec4 look, float age, vec4 dyn, inout vec3 alb, inout float rough){
  int zone = int(vFigMat.z + 0.5); float flag = vFigMat.w, dirt = vFigLook.z, seed = look.a;
  if (zone != 1) { fcBody(zone, flag, uv, seed, age, dirt, alb, rough); return; }
  // f = the place on the face in metres: x from the middle line, y = height in the rest pose
  vec2 f = vec2((uv.x - 0.5)*0.2, uv.y < 0.24 ? 1.495 + uv.y/6.0 : uv.y < 0.56 ? 1.535 + (uv.y - 0.24)/4.0 : 1.615 + (uv.y - 0.56)/4.632);
  vec2 m = vec2(abs(f.x), f.y);
  float px = max(0.5*(fwidth(f.x) + fwidth(f.y)), 0.00012), old = smoothstep(0.45, 0.95, age), ear = step(1.5, flag);
  float male = step(0.5, flag) * (1.0 - ear) * smoothstep(0.22, 0.32, age), front = 1.0 - smoothstep(0.066, 0.076, m.x);
  fcSkin(f + 5.0, seed, age, dirt, 1.0, alb, rough);
  if (ear > 0.5) { float rho = (uv.x - 0.915)/0.05; alb *= vec3(1.06, 0.93, 0.91) * (0.62 + 0.38*smoothstep(0.25, 0.7, rho)) * (1.0 - 0.3*smoothstep(0.92, 1.0, rho)); return; }
  // blood: cheeks, nose, chin
  float fl = fcG(length(vec2(m.x - 0.045, (f.y - 1.575)*1.2)), 0.022) * (0.5 + 0.5*fract(seed*5.7)) + 0.55*fcG(length(vec2(f.x, f.y - 1.582)), 0.012) + 0.25*fcG(length(vec2(f.x, f.y - 1.507)), 0.014);
  alb = mix(alb, alb*vec3(1.16, 0.8, 0.78), fl*front*0.5*(1.0 - 0.4*old));
  // freckles on some
  float fr = step(0.78, fract(seed*13.7)) * smoothstep(0.66, 0.76, fcN(f*1300.0 + seed*7.0)) * fcG(f.y - 1.592, 0.03) * front;
  alb = mix(alb, alb*vec3(0.7, 0.52, 0.38), fr*0.6);
  // stubble: jaw, chin, upper lip, under the jaw
  float beard = smoothstep(1.572, 1.553, f.y) * (1.0 - smoothstep(0.07, 0.078, m.x)*step(1.56, f.y)) * (1.0 - smoothstep(0.082, 0.095, m.x)) * (1.0 - 0.65*fcG(length(vec2(m.x - 0.04, f.y - 1.562)), 0.013)) * smoothstep(1.474, 1.49, f.y);
  float st = male * (0.3 + 0.7*step(0.4, fract(seed*7.3))) * beard * (0.55 + 0.45*fcN(f*3200.0));
  alb = mix(alb, mix(alb*vec3(0.5, 0.54, 0.62), vec3(0.5), old*0.35), st*0.36);
  // lines of age: brow, between the brows, crow's feet, nose to mouth, mouth to chin
  float wr = (1.0 - smoothstep(0.0003, 0.0013 + px, abs(fract((f.y + 0.0016*sin(f.x*85.0 + seed*20.0))/0.0092) - 0.5)*0.0092)) * smoothstep(1.65, 1.656, f.y) * (1.0 - smoothstep(1.684, 1.692, f.y)) * (1.0 - smoothstep(0.035, 0.05, m.x));
  wr += (1.0 - smoothstep(0.0003, 0.0012 + px, abs(m.x - 0.0042))) * smoothstep(1.63, 1.636, f.y) * (1.0 - smoothstep(1.645, 1.652, f.y));
  vec2 cf = vec2(m.x - 0.044, f.y - 1.615); float ca = atan(cf.y, cf.x), cl = length(cf);
  wr += smoothstep(0.55, 0.95, sin(ca*8.0)) * step(abs(ca), 1.0) * smoothstep(0.004, 0.007, cl) * (1.0 - smoothstep(0.012, 0.018, cl)) * 0.8;
  float fold = 1.0 - smoothstep(0.0, 0.002 + px, fcSeg(m, vec2(0.0175, 1.571), vec2(0.031, 1.532)));
  wr += fold*0.9 + (1.0 - smoothstep(0.0, 0.0016 + px, fcSeg(m, vec2(0.0275, 1.532), vec2(0.03, 1.512)))) * 0.7;
  alb *= 1.0 - wr*front*0.27*old*(0.6 + 0.4*fcN(f*700.0)) - fold*front*0.08;
  // nostrils
  alb *= 1.0 - 0.8*(1.0 - smoothstep(0.55, 1.0, length(vec2((m.x - 0.0078)/0.0046, (f.y - 1.5668)/0.0032))));
  // lips: thinner with age, a parting line, fine upright creases, moist
  float thin = 1.0 - 0.35*old, qm = clamp(1.0 - m.x*m.x/(0.0255*0.0255), 0.0, 1.0), my = f.y - 1.535;
  float yT = 0.0086*thin*pow(qm, 0.6)*(1.0 - 0.2*fcG(m.x, 0.0035)), yB = -0.0106*thin*pow(qm, 0.8);
  float lip = smoothstep(-px, px, yT - my) * smoothstep(-px, px, my - yB) * step(m.x, 0.0255);
  vec3 lc = alb*mix(vec3(0.86, 0.5, 0.47), vec3(0.9, 0.62, 0.58), step(0.5, flag)) + vec3(0.03, 0.0, 0.0);
  lc *= (0.88 + 0.12*fcN(vec2(f.x*2600.0, f.y*200.0))) * (1.0 - 0.55*(1.0 - smoothstep(0.0003, 0.0011 + px, abs(my)))) * (0.82 + 0.18*smoothstep(yB, yB*0.35, my));
  alb = mix(alb, lc, lip*mix(0.85, 0.7, step(0.5, flag))); rough = mix(rough, 0.28, lip);
  alb *= 1.0 - 0.3*fcG(length(vec2(m.x - 0.0265, my)), 0.003);
  fcEye(vec2(m.x - 0.032, f.y - 1.615), vec2(sign(f.x)*dyn.y*0.0045, dyn.z*0.0028), look.rgb, dyn.x, old, male, px, alb, rough);
}
`;
export const FACE_GLSL = HELP + EYE + MAIN;
