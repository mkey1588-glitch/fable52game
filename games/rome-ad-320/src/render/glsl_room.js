// Surface shader: ROOM - a room seen through an opening (interior mapping). uv = 0..1 across and up the panel
// that closes the opening; its size in metres and its frame are read from the screen derivatives, the ray of
// sight is followed into a box behind it: side walls, back wall, floor, ceiling, a chest, sometimes someone
// standing there. Dim by day (sky light falling in, a patch of sun on the floor when the sun stands in front),
// lit by a lamp after dusk for the fraction uLit; shop-sized openings are boarded up at night except taverns.
// Everything is self-lit (emission): the panel itself must not catch the light of the street. (Owner: surface materials.)
export const GLSL_ROOM = /* glsl */`
void mRoom(vec2 uv, vec3 tint, inout RM r){
  vec3 p = -vViewPosition, dpx = dFdx(p), dpy = dFdy(p); vec2 dux = dFdx(uv), duy = dFdy(uv);
  float det = dux.x*duy.y - dux.y*duy.x; det = abs(det) < 1e-12 ? 1e-12 : det;
  vec3 T = (dpx*duy.y - dpy*dux.y)/det, B = (dpy*dux.x - dpx*duy.x)/det;                // metres per unit of u and v, view space
  float W = length(T), H = length(B); vec3 t = T/W, b = B/H, n = cross(t, b), d = normalize(p);
  if (dot(d, n) < 0.0) n = -n;                                                           // n points into the room
  vec3 dir = vec3(dot(d, t), dot(d, b), dot(d, n)); dir.z = max(dir.z, 0.02);
  vec3 cw = vWPos + (vec4(T*(0.5 - uv.x) + B*(0.5 - uv.y), 0.0) * viewMatrix).xyz;             // centre of the opening in the world: names the room
  ivec3 key = ivec3(floor(cw*2.0 + vec3(0.371, 0.613, 0.229))); float h1 = hI(ivec2(key.x + key.y*57, key.z)), h2 = hI(ivec2(key.x - key.y*31, key.z + 91)), h3 = hI(ivec2(key.z + key.y*13, key.x + 7));
  bool shop = H > 1.9 && W > 1.5;
  // the room: x0..x1 across, y0..y1 floor to ceiling, D deep (metres; the opening is the rectangle 0..W, 0..H at z = 0)
  float mx = shop ? 0.35 : 1.05, y0 = H > 1.9 ? 0.0 : (H > 0.7 ? -0.9 : -0.25), y1 = max(H + (shop ? 0.4 : 0.6), y0 + 2.5), D = 3.0 + 2.0*h1;
  float x0 = -mx, x1 = W + mx;
  vec3 o = vec3(uv.x*W, uv.y*H, 0.0);
  vec3 tp = (vec3(dir.x > 0.0 ? x1 : x0, dir.y > 0.0 ? y1 : y0, D) - o) / vec3(abs(dir.x) < 1e-5 ? 1e-5 : dir.x, abs(dir.y) < 1e-5 ? 1e-5 : dir.y, dir.z);
  float tt = min(tp.x, min(tp.y, tp.z)); vec3 q = o + dir*tt, nq;
  vec3 wash = h2 < 0.4 ? vec3(0.50, 0.44, 0.33) : (h2 < 0.65 ? vec3(0.50, 0.33, 0.12) : (h2 < 0.85 ? vec3(0.33, 0.085, 0.05) : vec3(0.36, 0.38, 0.36)));
  vec3 alb;
  if (tt == tp.y) { nq = vec3(0.0, dir.y > 0.0 ? -1.0 : 1.0, 0.0);
    alb = dir.y > 0.0 ? vec3(0.10, 0.065, 0.04)*(0.6 + 0.4*step(0.5, fract(q.x/0.55)))                 // joists overhead
                      : mix(vec3(0.16, 0.12, 0.085), vec3(0.24, 0.10, 0.07), step(0.5, h3)) * (0.8 + 0.2*step(0.5, fract(q.x*1.3) + fract(q.z*1.3) - 0.5)); }
  else { bool side = tt == tp.x; nq = side ? vec3(dir.x > 0.0 ? -1.0 : 1.0, 0.0, 0.0) : vec3(0.0, 0.0, -1.0);
    float hy = q.y - y0, a = side ? q.z : q.x;
    alb = hy < 0.85 ? vec3(0.13, 0.035, 0.025) : wash;                                                 // dado, wall
    alb *= 1.0 - 0.5*(1.0 - smoothstep(0.0, 0.03, abs(hy - 0.88)));
    if (!side) {                                                                                       // back wall: a doorway further in, or a shelf of jars
      float door = step(abs(a - mix(x0, x1, 0.3 + 0.4*h3)), 0.45) * step(hy, 2.0) * step(0.5, h1);
      alb = mix(alb, vec3(0.012), door);
      float shelf = step(abs(hy - 1.45), 0.03) + step(abs(hy - 1.62), 0.11)*step(0.4, fract(a*2.3 + h2*7.0));
      alb = mix(alb, vec3(0.20, 0.09, 0.04), min(shelf, 1.0)*(1.0 - step(0.5, h1)));
    } }
  // a chest or table against the back wall, a bed along the side
  vec3 bmin = vec3(mix(x0, x1, 0.55*h3) + 0.2, y0, D - 1.1), bmax = bmin + vec3(1.1 + 0.6*h1, 0.5 + 0.4*h2, 0.7);
  vec3 ta = (bmin - o)/dir, tb = (bmax - o)/dir, tn = min(ta, tb), tf = max(ta, tb);
  float t0 = max(tn.x, max(tn.y, tn.z)), t1 = min(tf.x, min(tf.y, tf.z));
  if (t0 > 0.0 && t0 < t1 && t0 < tt) { tt = t0; q = o + dir*tt; nq = t0 == tn.y ? vec3(0.0, 1.0, 0.0) : (t0 == tn.z ? vec3(0.0, 0.0, -1.0) : vec3(-sign(dir.x), 0.0, 0.0));
    alb = vec3(0.17, 0.10, 0.05) * (nq.y > 0.5 ? 1.2 : 0.8); }
  // someone standing in the room, in a third of them
  float zf = D*(0.35 + 0.3*h2), tfg = zf/dir.z; vec2 qf = o.xy + dir.xy*tfg - vec2(mix(x0 + 0.5, x1 - 0.5, h1), y0);
  float fig = step(length((qf - vec2(0.0, 0.85))/vec2(0.21, 0.62)), 1.0) + step(length(qf - vec2(0.0, 1.56)), 0.115);
  if (h3 < 0.33 && fig > 0.5 && tfg < tt) { tt = tfg; q = o + dir*tt; nq = vec3(0.0, 0.0, -1.0); alb = qf.y > 1.44 ? vec3(0.30, 0.16, 0.09) : mix(vec3(0.45, 0.40, 0.31), vec3(0.20, 0.07, 0.05), step(0.6, h2)); }
  // daylight: sky through the opening, falling off inwards; a patch of sun where the sun looks in
  float nightK = smoothstep(0.3, 0.6, uNight);
  vec3 toO = vec3(clamp(q.x, 0.0, W), clamp(q.y, 0.0, H), 0.0) - q; float d2 = dot(toO, toO);
  float sky = W*H/(W*H + 2.2*d2) * (0.35 + 0.65*max(dot(nq, normalize(toO + 1e-4)), 0.0));
  vec3 sv = (viewMatrix * vec4(uSunDir, 0.0)).xyz, sT = vec3(dot(sv, t), dot(sv, b), dot(sv, n));
  vec2 sp = q.xy - sT.xy*(q.z/min(sT.z, -1e-3));                                                       // where the ray to the sun crosses the opening
  float sun = sT.z < -0.03 ? smoothstep(-0.04, 0.04, min(min(sp.x, W - sp.x), min(sp.y, H - sp.y))) * max(dot(nq, sT), 0.0) : 0.0;
  vec3 light = (vec3(0.30, 0.40, 0.60)*(1.0 - uNight) + uSunCol*0.03) * sky * 0.55 + uSunCol * sun * 0.30 * (1.0 - uNight);
  // lamplight after dusk
  float late = step(h2, 0.17), on = max(step(h1, uLit), shop ? late : 0.0) * uNight;
  vec3 lp = vec3(mix(x0, x1, 0.25 + 0.5*h3), y0 + 1.25, D*0.55) - q; float ld = dot(lp, lp);
  float flick = 0.88 + 0.12*sin(uTime*(4.0 + 5.0*h2) + h1*40.0)*sin(uTime*1.7 + h3*30.0);
  light += tint * vec3(1.0, 0.62, 0.30) * on * flick * (0.16 + 0.25*late) * (0.35 + 0.65*max(dot(nq, lp)*inversesqrt(ld + 1e-4), 0.0)) / (0.5 + ld);
  vec3 col = alb * light;
  col += tint * vec3(1.0, 0.62, 0.30) * on * flick * 2.5 * exp(-ld*90.0);                               // the flame itself
  // shops at night: boards slotted across the opening (they do catch the street light), unless it is a tavern
  float boards = shop ? nightK*(1.0 - late) : 0.0;
  float plank = fract(uv.x*W/0.24), gap = step(plank, 0.06);
  r.alb = vec3(0.10, 0.06, 0.035) * (0.8 + 0.3*hI(ivec2(int(uv.x*W/0.24) + key.x, key.z))) * (1.0 - 0.7*gap) * boards;
  r.rough = 0.9; r.por = 0.6; r.emis = col * (1.0 - boards);
}
`;
