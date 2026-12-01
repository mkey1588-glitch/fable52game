// The clouds as seen from where the visitor is: a panorama (two discs of PANO x PANO texels side by side: the
// sky above, and - once the eye is above the cloud base - the view down; fixed to the world, so nothing swims
// when the camera turns), of which two tiles are renewed every few frames - clouds are slow (sky_pano.js).
// Each texel marches through the cloud layer: a slab in which the heaps of the cloud field's map stand, bulging,
// on a flat base. Light: how much cloud lies between the surface and the sun (two probes along the sun's ray,
// and the whole cloud above where the ray came in through the base), softened as many scatterings do; a forward
// glow for silver linings; skylight from above, the lit land from below. High above: fibres of cirrus.
// Output: rgb = cloud light (premultiplied), a = how much of the sky behind shows.
import { FOG_GLSL } from './fog.js';

export const PANO = 1024;
// The panorama's projection: the zenith in the middle, the horizon on a circle, finer towards the horizon.
export const PANO_GLSL = /* glsl */`
vec2 panoUv(vec3 d){
  float e = asin(clamp(d.y, 0.0, 1.0))*0.6366198, r = (1.0 - sqrt(e*sqrt(e)))*0.985;
  return 0.5 + 0.5*r*d.xz*inversesqrt(dot(d.xz, d.xz) + 1e-9);
}
vec3 panoDir(vec2 uv){
  vec2 q = uv*2.0 - 1.0; float r = length(q), e = pow(max(1.0 - r/0.985, 0.0), 1.3333333)*1.5707963, c = cos(e);
  return vec3(c*q.x/max(r, 1e-6), sin(e), c*q.y/max(r, 1e-6));
}
`;
// Reading the clouds (sky_pano.js): two panoramas, each re-aimed from the eye it was drawn for.
export const PANO_READ_GLSL = /* glsl */`
${PANO_GLSL}
uniform sampler2D tPanoA, tPanoB; uniform vec3 uPanoA, uPanoB, uPanoEye, uPanoH, uPanoSA, uPanoSB;
// the clouds along d from the eye: rgb their light (premultiplied), a how much shows behind them.
// d.y > 0: the sky; d.y < 0: the clouds below an eye that is above their base.
vec4 panoClouds(vec3 d){
  bool down = d.y < 0.0; float dy = down ? min(d.y, -1e-4) : max(d.y, 1e-4);
  vec3 p = uPanoEye + d*clamp(((down ? uPanoH.y : uPanoH.x) - uPanoEye.y)/dy, 0.0, 2.0e5);
  vec3 a = normalize(p - uPanoA), b = normalize(p - uPanoB); vec2 off = vec2(down ? 0.5 : 0.0, 0.0);
  if (down) { a.y = -a.y; b.y = -b.y; }
  vec4 ca = texture2D(tPanoA, panoUv(a)*vec2(0.5, 1.0) + off), cb = texture2D(tPanoB, panoUv(b)*vec2(0.5, 1.0) + off);
  return mix(vec4(ca.rgb*uPanoSA, ca.a), vec4(cb.rgb*uPanoSB, cb.a), uPanoH.z);
}
`;

export const MARCH_FRAG = /* glsl */`
precision highp float; varying vec2 vUv;
uniform sampler2D tCloudMap, tNoise;
uniform vec3 uEye, uClDir, uClSun, uClAmb, uClLand, uClHigh;   // light on the cumulus: direction, sun, sky, land; sun on the cirrus
uniform vec4 uCl, uClO;         // base (m), depth (m), 1/tile, height per sqrt(r);  drift of the field (x, z m), amount of cirrus, angle of a texel
uniform vec2 uClS;              // how far the top of the layer is blown ahead of its base (m)
${FOG_GLSL}
${PANO_GLSL}
const int PANO_N = ${PANO};
// g > 0 inside the cloud: under its heaped top and above its flat base. Smooth in every direction, so that it can
// be followed between the levels of the march. h: height in the layer 0..1; top: where the top stands over p.
// The top is at k sqrt(r) + bulges (see sky_clouds.js), leaning with the wind. Far away, where the field is read
// coarsely, the cloud is followed through the mean height of the tops (b), which is what a blur should keep.
float clG(vec3 p, float lod, out float h, out float top){
  h = (p.y - uCl.x)/uCl.y; vec4 m = textureLod(tCloudMap, (p.xz - uClS*h)*uCl.z, lod);
  float sr = sqrt(max(m.r, 0.0)), bump = 0.13*m.a*min(1.0, 2.5*sr), hk = max(h - bump, 0.0)/uCl.w;
  top = min(uCl.w*sr + bump, 1.0);
  float g = mix(m.r - hk*hk, (m.b - h)*0.6, smoothstep(2.0, 4.0, lod));
  return min(g, h*3.0 + 0.004);
}
// The light of the cloud's surface where a ray goes into it at p (h: height in the layer, top: the cloud's top over p).
vec3 clLight(vec3 p, float t, float h, float top, float lod, float fwd){
  // billows: too fine for the stride of the march, so they are laid on the surface that was found, putting the
  // summits in light and the hollows in shade
  // (two slanted cuts through the flat noise, so that it varies up a flank as well as along it)
  float lb = log2(t*uClO.w/5.0) + 1.5, hh, tt; vec2 pb = p.xz - uClO.xy;
  float bil = 0.5*(textureLod(tNoise, (pb + vec2(0.71, 0.71)*p.y)/2600.0, lb).g + textureLod(tNoise, (pb + vec2(-0.71, 0.71)*p.y)/2600.0 + 0.37, lb).g);
  // cloud between here and the light: two probes along the light's ray and, where the ray came in through the flat
  // base, the whole cloud above (on the cloud's sides and summit there is none: the surface is the top)
  float in1 = smoothstep(-0.03, 0.06, clG(p + uClDir*220.0, lod + 1.0, hh, tt)), in2 = smoothstep(-0.03, 0.06, clG(p + uClDir*640.0, lod + 2.0, hh, tt));
  float over = min(top*uCl.y, 1500.0) * (1.0 - smoothstep(0.004, 0.03, h));
  float tau = 0.0052*(220.0*in1 + 520.0*in2 + over*(0.5 + 0.5*in1)) + (1.0 - bil)*1.5;
  float e = (exp(-tau) + 0.5*exp(-tau*0.33) + 0.34*exp(-tau*0.07)) / 1.84;            // softened, as many scatterings do
  return uClSun * e * mix(0.86, fwd, exp(-tau*0.8))                                   // only thin cloud glows forward
       + uClAmb * (0.35 + 0.65*h) * (0.6 + 0.4*bil) + uClLand * (1.0 - h) * 0.5;
}
// One stretch of a ray, from tPrev (where g was g1, and g2 a step earlier, if fit) to t (g): adds the cloud found in it.
// L is the light of the cloud the ray is in; it is worked out where the ray goes in, so that the cloud shows the
// colour of its surface and not of the levels of the march.
void clStretch(vec3 d, float tPrev, float t, float g2, float g1, float g, bool fit, float lod, float fwd, inout vec3 L, inout vec3 col, inout float T, inout float tm){
  float path = 0.0, ts = tPrev, lo = min(g, g1), hi = max(g, g1), dl = t - tPrev; bool enter = false;
  if (hi > 0.0) {
    if (lo >= 0.0) path = dl;                                                         // wholly in cloud
    else if (g > g1) {                                                                // goes in: find where, closely - the light is taken there
      float ta = tPrev, tb = t, ga = g1, gb = g, hh, tt;
      for (int k = 0; k < 2; k++) {
        float tq = mix(ta, tb, clamp(ga/(ga - gb), 0.12, 0.88)), gq = clG(uEye + d*tq, lod, hh, tt);
        if (gq > 0.0) { tb = tq; gb = gq; } else { ta = tq; ga = gq; }
      }
      ts = mix(ta, tb, clamp(ga/(ga - gb), 0.0, 1.0)); path = t - ts; enter = true;
    }
    else path = dl*g1/(g1 - g);                                                       // comes out
  } else if (fit && g1 >= g2 && g1 >= g && g1 > -0.05) { // the ray grazes a summit between two levels: a parabola through three
    float qa = min(0.5*(g + g2) - g1, -1e-5), qb = 0.5*(g - g2), peak = g1 - qb*qb/(4.0*qa);
    if (peak > 0.0 && qa < -0.004) { path = min(2.0*sqrt(peak/-qa), 1.0)*dl; ts = tPrev + clamp(-qb/(2.0*qa), -0.5, 0.5)*dl - 0.5*path; enter = true; }
  }
  if (path <= 0.0) return;
  if (enter) { float hs, tops; vec3 ps = uEye + d*(ts + min(0.5*path, 15.0)); clG(ps, lod, hs, tops); L = clLight(ps, ts, hs, tops, lod, fwd); }
  // thin towards the edge, and frayed there into wisps a hundred metres across (more on the flanks than on the summits)
  vec3 pw = uEye + d*(ts + 0.5*path); float hw = (pw.y - uCl.x)/uCl.y;
  float wisp = textureLod(tNoise, (pw.xz - uClO.xy)/2300.0 + hw*vec2(0.23, 0.11), log2(max(dl, 40.0)/4.5)).g;
  float rag = textureLod(tNoise, (pw.xz - uClO.xy)/9000.0 + hw*vec2(0.11, 0.17) + 0.43, max(log2(max(dl, 40.0)/17.6), 0.0)).g;   // and ragged at the scale of half a kilometre
  float fray = ((wisp - 0.66)*0.13 + (rag - 0.72)*0.24)*(1.0 - 0.55*hw);
  float a = 1.0 - exp(-0.022*path*smoothstep(0.0, 0.10, 0.5*(max(g1, 0.0) + max(g, 0.0)) + 0.006 + fray));
  col += T*a*L; tm += T*a*ts; T *= 1.0 - a;
}
void main(){
  vec2 px = gl_FragCoord.xy;                            // (drawn over the whole panorama, or over a few of its tiles)
  bool down = px.x >= float(PANO_N); if (down) px.x -= float(PANO_N);                    // the right half looks down, for an eye above the base
  vec3 d = panoDir(px/float(PANO_N)); d = normalize(vec3(d.x, max(d.y, 0.004)*(down ? -1.0 : 1.0), d.z));   // never quite level
  gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
  float yTop = uCl.x + uCl.y, y0 = clamp(uEye.y, uCl.x, yTop), y1 = down ? uCl.x : yTop;   // the march runs from the eye's side of the layer to the other
  if (abs(y1 - y0) < 1.0) return;
  float cs = dot(d, uClDir), ay = abs(d.y);
  float cp = max(cs, 0.0), fwd = 0.80 + 1.3*cp*cp*cp + 7.0*pow(cp, 24.0);              // forward glow of thin cloud towards the light
  // ---- cumulus: long strides to find where cloud is near, three to eight short ones through each such stretch
  float nc = floor(mix(11.0, 6.0, smoothstep(0.10, 0.75, ay)));
  float t0 = (y0 - uEye.y)/d.y, dc = (y1 - y0)/d.y/nc, ce = sqrt(1.0 - d.y*d.y);
  float foot = uClO.w;                                  // breadth of the pencil of a texel of the panorama, per metre of range
  vec3 col = vec3(0.0), L = uClAmb*0.6; float T = 1.0, tm = 0.0, g1, g2 = 0.0, tPrev = t0, known = 1.0;   // g at the last level and the one before; how many of them were read
  { float h0, tp; vec3 pb = uEye + d*(t0 + 0.5); g1 = clG(pb, 1.0, h0, tp);              // at the base itself: flat, wherever there is cloud
    if (g1 > 0.0) L = clLight(pb, t0, h0, tp, 1.0, fwd); }
  for (int i = 0; i < 11; i++) {
    if (float(i) >= nc || T < 0.02) break;
    float ta = t0 + float(i)*dc, tmid = ta + 0.5*dc; vec3 pm = uEye + d*tmid;
    // the field is read no finer than the stride, nor than the pencil of a texel is broad
    vec4 m = textureLod(tCloudMap, pm.xz*uCl.z, max(0.0, log2(max(dc*ce, tmid*foot)*uCl.z*1024.0) + 0.8));
    float hlo = (uEye.y + d.y*(down ? ta + dc : ta) - uCl.x)/uCl.y;                  // the lower end of the stretch
    if (m.b > 0.0005 && hlo < min(1.0, m.b*6.0 + 0.25)) {                             // cloud may reach up to this stretch
      float nf = clamp(ceil(abs(dc)/45.0), 3.0, 8.0);                                   // short strides, no finer than the field
      float lf = max(0.0, log2(max(dc*ce/nf, tmid*foot)*uCl.z*1024.0) + 0.3), h, top;
      if (known < 0.5) { g1 = clG(uEye + d*ta, lf, h, top); known = 1.0; }
      for (int j = 1; j <= 8; j++) {
        if (float(j) > nf) break;
        float t = ta + float(j)*dc/nf, g = clG(uEye + d*t, lf, h, top);
        clStretch(d, tPrev, t, g2, g1, g, known > 1.5, lf, fwd, L, col, T, tm);
        g2 = g1; g1 = g; tPrev = t; known += 1.0;
      }
    } else { g1 = -0.3; tPrev = ta + dc; known = 0.0; }
  }
  T = max(0.0, (T - 0.02)/0.98);                                                      // (the march stops at 2 %: thick cloud hides the sun wholly)
  if (T < 0.999) {                                                                    // the air between the eye and the cloud
    float dist = tm/(1.0 - T); vec3 Ta = romeAirT(d, dist, uEye.y);
    col = col*Ta + romeHaze(d)*(1.0 - Ta)*(1.0 - T);
  }
  // ---- cirrus, 9 km up ---------------------------------------------------------------------------------
  if (uClO.z > 0.01 && T > 0.02 && !down) {
    vec3 p = uEye + d*((9000.0 - uEye.y)/d.y); vec2 c = (p.xz - uClO.xy*1.6)/52000.0;
    float lc = log2(max((9000.0 - uEye.y)*uClO.w/(d.y*d.y)/102.0, 1.0));              // what a texel of the panorama spans up there, in texels of the noise
    float f = textureLod(tNoise, c, lc).a*0.7 + textureLod(tNoise, c*3.1 + 0.37, lc + 1.6).a*0.3;
    float field = textureLod(tNoise, c*0.37 + 0.11, 2.0).b;
    float a = smoothstep(0.50 - 0.34*uClO.z, 0.95, f + (field - 0.5)*0.7) * (0.25 + 0.75*uClO.z);
    a = (1.0 - exp(-a*0.9/max(d.y, 0.12))) * smoothstep(0.0, 0.05, d.y);
    vec3 Lc = uClHigh*(0.16 + 0.10*fwd) + uClAmb*0.55;
    float dist = (9000.0 - uEye.y)/d.y; vec3 Ta = romeAirT(d, min(dist, 60000.0), uEye.y);
    col += T*a*(Lc*Ta + romeHaze(d)*(1.0 - Ta)); T *= 1.0 - a;
  }
  gl_FragColor = vec4(col, T);
}`;
// What the dome adds: the clouds over the sky (the plain and the hills are drawn after them).
export const CLOUDS_PARS = PANO_READ_GLSL;
export const CLOUDS_BODY = /* glsl */`
  if (d.y > 0.0) { vec4 cl = panoClouds(d); col = col*cl.a + cl.rgb; }
`;
// Clouds below an eye that has climbed above their base, laid over the finished scene (a dome on LAYER.AFTER,
// premultiplied).
export const BELOW_FRAG = /* glsl */`
precision highp float; varying vec3 vDir;
${PANO_READ_GLSL}
void main(){
  vec3 d = normalize(vDir); if (d.y >= 0.0) discard;
  vec4 cl = panoClouds(d);
  gl_FragColor = vec4(cl.rgb, 1.0 - cl.a);
}`;
