// Surface shader: things worked into a surface after its material is sampled - fluting, carved relief,
// painted notices and scratched graffiti. (Owner: surface materials.)
const words = ['POPINA.FELIX....', 'VINVM.BONVM.HIC.', 'CAVE.CANEM......', 'MVNVS.ET.VENATIO', 'HIC.HABITAT.AMOR', 'ROMA.AETERNA....'];
const DIP = words.join('').split('').map((ch) => (ch === '.' ? -1 : ch.charCodeAt(0) - 65));

export const GLSL_CARVE = /* glsl */`
// FLUTED: twenty-four flutes with fillets between, as relief. A round shaft is read from its normal (so the
// flutes close round it whatever its radius), a flat pilaster from uv.x.
void fluted(vec2 P, float aaf, inout RM r){
  float curv = length(fwidth(vWNrm.xz)) / max(aaf, 1e-5), ph, pitch;
  if (curv > 0.15 && abs(vWNrm.y) < 0.6) { ph = atan(vWNrm.z, vWNrm.x) * 3.8197; pitch = 0.2618/max(curv, 0.2); }
  else { pitch = 0.11; ph = P.x/pitch; }
  float ch = cos(clamp((fract(ph) - 0.5)/0.38, -1.0, 1.0)*1.5708); ch *= ch;                 // 1 in the channel .. 0 on the fillet
  float vis = 1.0 - smoothstep(pitch*0.15, pitch*0.5, aaf);
  r.h -= ch*0.17*pitch*vis;
  r.alb *= mix(0.9, 1.0 - 0.28*ch, vis); r.alb = mix(r.alb, r.alb*vec3(0.70, 0.66, 0.60), ch*0.3*rmExp*vis);   // shade and dust in the channels
}
// RELIEF: a frieze of figures in procession, a pace apart, drapery in folds, on a ground line.
void relief(vec2 P, float aaf, inout RM r){
  vec2 q = vec2(P.x/0.42, P.y/0.95), id = floor(q), f = q - id; float h1 = hI(ivec2(id)), h2 = hI(ivec2(id) + 53);
  float lean = (h2 - 0.5)*0.25, sg = lean < 0.0 ? -1.0 : 1.0;
  vec2 p = vec2((f.x - 0.5)*0.42 + (h1 - 0.5)*0.06, f.y*0.95); p.x -= lean*(p.y - 0.4);
  float body = 1.0 - smoothstep(0.75, 1.0, length((p - vec2(0.0, 0.40))/vec2(0.125, 0.36)));
  float head = 1.0 - smoothstep(0.75, 1.0, length((p - vec2(0.02*sg, 0.80))/vec2(0.062, 0.075)));
  vec2 a = vec2(0.07*sg, 0.60), b = vec2(0.17*sg, 0.45 + 0.2*h1), pa = p - a, ba = b - a;
  float arm = 1.0 - smoothstep(0.02, 0.04, length(pa - ba*clamp(dot(pa, ba)/dot(ba, ba), 0.0, 1.0)));
  float folds = 0.5 + 0.5*sin(p.x*95.0 + p.y*12.0 + h1*20.0);
  float hgt = max(max(body*(0.7 + 0.3*folds*smoothstep(0.75, 0.2, p.y)), max(head, arm*0.7)), smoothstep(0.06, 0.04, p.y));
  float vis = 1.0 - smoothstep(0.02, 0.07, aaf);
  r.h += hgt*0.035*vis; r.alb *= mix(0.93, 0.78 + 0.27*hgt, vis);                             // the ground of the relief keeps the shadow and the dirt
}
// DIPINTI: a whitewashed panel with a notice painted in red and black capitals; names scratched below at hand height.
const int DIPT[96] = int[96](${DIP.join(', ')});
void dipinti(vec2 P, float aaf, inout RM r){
  float ci = floor(P.x/2.7), hp = hI(ivec2(int(ci), 311)), hq = hI(ivec2(int(ci), 577));
  vec2 lp = P - vec2(ci*2.7 + 0.25 + 0.5*hp, 1.25 + 0.5*hq); float pw = 1.3 + 0.7*hq, ph = 0.56;
  vec4 n = nzr(P, 0.9);
  if (hp < 0.7 && lp.x > -0.1 && lp.x < pw + 0.1 && lp.y > -0.1 && lp.y < ph + 0.1) {
    float ex = min(min(lp.x, pw - lp.x), min(lp.y, ph - lp.y)) + (n.g - 0.5)*0.05;
    r.alb = mix(r.alb, vec3(0.62, 0.59, 0.52)*(0.9 + 0.2*n.g), smoothstep(0.0, 0.02 + aaf, ex)*0.85);
    float y = ph - 0.04 - lp.y, k = y < 0.19 ? 0.0 : (y < 0.33 ? 1.0 : 2.0), lh = k < 0.5 ? 0.15 : 0.10, v = 1.0 - (y - (k < 0.5 ? 0.0 : 0.215 + (k - 1.0)*0.14))/lh;
    float cx = (lp.x - 0.07)/(lh*0.80), col = floor(cx);
    int gi = DIPT[(int(hq*6.0)*16 + int(k)*16 + int(max(col, 0.0))) % 96];
    if (v > 0.0 && v < 1.0 && col >= 0.0 && col < 16.0 && (col + 1.0)*lh*0.80 < pw - 0.1 && gi >= 0) {
      vec2 em = vec2(0.5 + (cx - col - 0.5)*0.80, v);
      float sd = glyphAt(gi, em, rmDx/lh, rmDy/lh).x + (n.g - 0.5)*0.03;
      float ink = smoothstep(-0.01 - aaf/lh, 0.01 + aaf/lh, sd) * (1.0 - smoothstep(0.25, 0.5, aaf/lh)) * (0.6 + 0.4*smoothstep(0.3, 0.6, n.a + n.r*0.4));
      r.alb = mix(r.alb, k < 0.5 ? vec3(0.33, 0.045, 0.03) : vec3(0.03, 0.025, 0.022), ink*0.9);
    }
  }
  float gi2 = floor(P.x/1.3), hg = hI(ivec2(int(gi2), 733)); vec2 gp = P - vec2(gi2*1.3 + 0.1 + 0.3*hg, 0.95 + 0.6*fract(hg*7.0));
  gp.x -= gp.y*0.25; float gh = 0.035 + 0.02*fract(hg*13.0), gx = gp.x/(gh*0.72), gc = floor(gx);
  int gg = DIPT[(int(hg*96.0) + int(max(gc, 0.0))) % 96];
  if (hg < 0.6 && gp.y > 0.0 && gp.y < gh && gc >= 0.0 && gc < 5.0 + 6.0*fract(hg*5.0) && gg >= 0) {
    float sk = glyphAt(gg, vec2(0.5 + (gx - gc - 0.5)*0.72, gp.y/gh), rmDx/gh, rmDy/gh).y;
    float scr = (1.0 - smoothstep(0.02, 0.05 + aaf/gh, sk)) * (1.0 - smoothstep(0.15, 0.4, aaf/gh));
    r.alb = mix(r.alb, r.alb*1.3 + 0.06, scr*0.75); r.h -= scr*0.0004;
  }
}
`;
