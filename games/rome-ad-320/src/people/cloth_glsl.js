// The surface of cloth on a figure: the weave of linen and wool, dye that is never quite even, the woven decoration
// of late Roman dress (garb/deco_glsl.js), the marks of work and poverty (garb/wear_glsl.js), street dust and dirt at
// the hem, rain. (Owner: garments.)
//   zone  material parameter A of the mesh (Z in garb/kit.js):
//         0 body of a tunic  1 sleeve  2 cloak  3 palla, veil  4 toga  5 tablion (uv = metres from its centre)  6 baker's apron
//         7 leather apron  8 loincloth  9 leg wrappings  10 trousers  11 lining  12 neck band  13 cuff  14 cord, braid  15 felt
//         16 hood  17 woven border in the trim colour  18 the folded band of the toga
//   uv    u = 0..1 round the body (or the limb) from the front centre line towards the figure's left,
//         v = height above the ground in metres in the rest pose;  material parameter B = distance above the hem or cuff, x 4 mm
//   trim  colour of woven decoration; deco = the figure's decoration byte / 255 (only on cloth of the garment slot);
//   seed  0..1 per figure. Also read here: vFigLook (y wet, z dirt), uRain, uWet.
import { DECO_GLSL } from './garb/deco_glsl.js';
import { WEAR_GLSL } from './garb/wear_glsl.js';

export const CLOTH_GLSL = DECO_GLSL + WEAR_GLSL + /* glsl */`
// Threads: tabby (linen, light wool) or 2/2 twill (cloaks, the toga, trousers). Fades out with distance.
float gcWeave(vec2 m, float tpm, bool twill, float px){
  vec2 t = m * tpm, c = floor(t), f = fract(t); float vis = 1.0 - smoothstep(0.22, 0.7, px * tpm);
  if (vis <= 0.0) return 1.0;
  bool over = twill ? mod(c.x + c.y, 4.0) < 2.0 : mod(c.x + c.y, 2.0) < 1.0;
  float b = over ? sin(3.1416*f.y) * (0.78 + 0.22*sin(3.1416*f.x)) : sin(3.1416*f.x) * (0.78 + 0.22*sin(3.1416*f.y));
  float slub = over ? gcH(vec2(c.y, 3.0)) : gcH(vec2(7.0, c.x));
  return mix(1.0, 0.62 + 0.5*b + 0.18*(slub - 0.5), vis);
}
void figCloth(int zone, vec2 uv, vec3 trim, float deco, float seed, inout vec3 alb, inout float rough){
  float hemD = vFigMat.w * 0.004;
  float girth = (zone == 1 || zone == 13) ? 0.42 : (zone == 2 || zone == 3 || zone == 4 || zone == 16 || zone == 18) ? 1.6 : (zone == 9 || zone == 10) ? 0.4 : 1.1;
  vec2 m = zone == 5 ? uv : vec2(uv.x * girth, uv.y); int d = int(deco * 255.0 + 0.5);
  bool tunic = zone == 0 || zone == 1 || zone == 12 || zone == 13, wool = zone == 2 || zone == 4 || zone == 10 || zone == 16 || zone == 18;
  vec3 pale = vec3(0.7, 0.64, 0.5); float px = max(max(fwidth(m.x), fwidth(m.y)), fwidth(hemD)) * 0.75;      // derivatives: only here, outside every branch
  float nearK = 1.0 - smoothstep(0.0005, 0.0013, px), midK = 1.0 - smoothstep(0.03, 0.1, px);
  // ---- what is woven in
  if (tunic && d < 128) { vec2 dc = gcDeco(zone, uv, hemD, d, seed, px); alb = mix(alb, trim, dc.x*0.95); alb = mix(alb, pale, dc.y*0.9); }
  else if (zone == 5) { alb = trim; vec2 o = gcOrb(uv, 0.068, false, true, seed, px); alb = mix(alb, pale, o.y*0.85); alb = mix(alb, pale, gcBand(max(abs(uv.x), abs(uv.y)) - 0.098, 0.004, px)*0.8); }
  else if (zone == 17) alb = trim;
  else if (zone == 3) { if (seed > 0.35) alb = mix(alb, trim, clamp(gcBand(hemD - 0.045, 0.009, px) + gcBand(hemD - 0.07, 0.003, px), 0.0, 1.0)*0.9); }
  else if (zone == 2) { if (fract(seed*7.0) > 0.55) alb *= 1.0 - 0.45*gcBand(hemD - 0.055, 0.014, px); }
  else if (zone == 9) { float k = fract(uv.y/0.043 + uv.x); alb *= (0.68 + 0.32*smoothstep(0.0, 0.16, k)) * (1.0 - 0.22*smoothstep(0.84, 1.0, k)); }
  else if (zone == 11) alb *= 0.72;
  else if (zone == 18) alb *= 1.0 - 0.3*(1.0 - smoothstep(0.003, 0.008, abs(fract(hemD/0.029 + 0.5) - 0.5)*0.029));     // the edges of the stacked folds
  // ---- the small folds of hanging cloth, between the large ones the mesh makes: shade in their valleys
  bool draped = zone == 2 || zone == 3 || zone == 4 || zone == 16;
  if (draped || zone == 0 || zone == 6) {
    float n = draped ? 23.0 : 20.0, ph = uv.x*6.2832*n + 3.4*sin(uv.x*6.2832*2.0 + seed*6.28) + 1.3*sin(uv.x*6.2832*7.0 + 2.0) + (zone == 4 ? 26.0*uv.y : draped ? 0.0 : 1.7);
    float hang = draped ? smoothstep(1.46, 1.25, uv.y) : smoothstep(1.03, 0.9, uv.y) * 0.6 + 0.25 * smoothstep(1.4, 1.2, uv.y);
    float valley = smoothstep(0.45, 1.0, 0.5 + 0.5*sin(ph)) * smoothstep(0.2, 0.7, gcN(vec2(uv.x*n*0.4 + seed*5.0, uv.y*3.0)));
    alb *= 1.0 - 0.3 * valley * hang * (1.0 - smoothstep(0.012, 0.03, px));
  }
  // ---- dye and thread
  alb *= mix(1.0, 0.9 + 0.2*gcF(m*4.0 + seed*31.0), midK);
  if (zone == 7) {                                                              // a smith's hide apron: creased, scorched, sooty
    alb *= 0.72 + 0.45*gcF(m*16.0); float k = smoothstep(0.42, 0.8, gcF(m*6.0 + 3.0) + 0.2*smoothstep(0.6, 1.1, uv.y));
    alb = mix(alb, vec3(0.02), k*0.7); alb *= 1.0 - 0.7*nearK*step(0.95, gcN(m*140.0)); rough = 0.6;
  } else if (zone == 15) { alb *= mix(1.0, 0.86 + 0.28*gcF(m*260.0), nearK); rough = 0.97; }
  else {
    alb *= mix(1.0, 0.95 + 0.1*gcN(vec2(m.x*230.0, m.y*2.5 + seed*7.0)), 1.0 - smoothstep(0.0008, 0.0022, px));
    alb *= mix(1.0, 0.94 + 0.12*gcN(vec2(m.x*70.0 + 9.0, m.y*420.0)), nearK);
    if (zone == 14) alb *= mix(1.0, 0.66 + 0.34*abs(sin((m.x + m.y*0.55)*1300.0)), nearK);
    else alb *= gcWeave(m, wool ? 640.0 : zone == 3 ? 1250.0 : 1000.0, wool, px);
    rough = wool ? 0.96 : 0.9;
  }
  if (zone == 6) { float k = smoothstep(0.32, 0.7, gcF(m*7.0 + seed*13.0) + 0.2); alb = mix(alb, vec3(0.85, 0.83, 0.77), k*0.65 + 0.12); }
  if (tunic && d >= 128) gcWear(d, zone, uv, m, hemD, seed, px, alb, rough);
  // ---- the street: dust on everyone's hem, dirt on the poor, rain
  float low = smoothstep(0.34, 0.0, uv.y), dirt = vFigLook.z;
  alb = mix(alb, vec3(0.36, 0.31, 0.25), 0.2*low);
  float g = dirt * (0.75*smoothstep(0.5, 0.0, uv.y) + 0.45*smoothstep(0.14, 0.0, hemD) + 0.45*gcF(m*9.0 + seed*3.0) * midK);
  alb = mix(alb, alb*vec3(0.42, 0.36, 0.3) + vec3(0.022, 0.018, 0.014), clamp(g, 0.0, 0.85));
  float soak = uRain * (0.3 + 0.7*smoothstep(1.0, 1.45, uv.y)) * (0.65 + 0.35*gcF(m*13.0)) + uWet * 0.6 * low * smoothstep(0.2, 0.0, hemD);
  soak = clamp(soak, 0.0, 1.0); alb *= 1.0 - 0.5*soak; rough = mix(rough, 0.45, soak);
}
`;
