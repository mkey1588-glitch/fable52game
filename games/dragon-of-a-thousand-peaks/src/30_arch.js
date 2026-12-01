// ============================================================================
// 30_arch — the cliff monastery of Temple Peak. Classical timber temple architecture built from a kit:
// stone platforms + balustrades + stairs, vermilion columns, painted beams, dougong bracket sets, lattice,
// hip / hip-and-gable / pyramidal roofs with upturned flying eaves (every cover-tile row modelled),
// ridge beasts, dragon-fish finials, wind chimes, lanterns, banners, prayer wheels, bells, drums.
// Sites: gate pavilion (key-shot foreground), mid terrace, hanging halls, cliff stair, summit + pagoda,
// gallery bridge to the west needle, rope bridge, waterwheel + flume, lakeside pavilion, distant shrines.
// No text anywhere: plaques and banners carry meander / cloud-scroll patterns only.
// ============================================================================
const V3 = THREE.Vector3, M4 = THREE.Matrix4, QT = THREE.Quaternion;
const { sat, lerp, smooth, clamp } = K;
const W = K.world, S = W.sites, PI = Math.PI, TAU = PI * 2;
const DBG = false;
const ARCH = K.arch = { lanterns: [], smoke: [], roofs: [], chimes: [], bells: [], fires: [], keepOut: [] };
// keepOut: [{x, z, y0, y1, r}] cylinders where buildings stand — vegetation / rock dressing should avoid them
const keep = (p, r, y0, y1) => ARCH.keepOut.push({ x: +p.x.toFixed(2), z: +p.z.toFixed(2), y0: +y0.toFixed(1), y1: +y1.toFixed(1), r: +r.toFixed(2) });

// ---------------------------------------------------------------- palette (linear)
const C = {
  verm: [0.50, 0.045, 0.02], vermD: [0.22, 0.022, 0.012], red: [0.36, 0.05, 0.03], ochre: [0.42, 0.16, 0.07],
  teal: [0.02, 0.16, 0.15], green: [0.04, 0.20, 0.09], blue: [0.025, 0.07, 0.24], gold: [0.85, 0.58, 0.20],
  dark: [0.05, 0.03, 0.02], wood: [0.23, 0.15, 0.09], woodG: [0.30, 0.26, 0.21], white: [0.78, 0.76, 0.70],
  stone: [1, 1, 1], stoneD: [0.75, 0.73, 0.70], plaster: [0.80, 0.76, 0.66], wallR: [0.42, 0.09, 0.05],
  tile: [1, 1, 1], tileY: [1.9, 1.35, 0.35], rope: [0.36, 0.28, 0.17], bronze: [0.40, 0.27, 0.15], verd: [0.16, 0.30, 0.24],
  black: [0.02, 0.02, 0.02],
};

// ---------------------------------------------------------------- baked textures
const PER = /* glsl */`
float pn(vec2 p, vec2 per){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(kHash12(mod(i,per)),kHash12(mod(i+vec2(1,0),per)),f.x), mix(kHash12(mod(i+vec2(0,1),per)),kHash12(mod(i+vec2(1,1),per)),f.x), f.y); }
float pf(vec2 uv, vec2 per, int oct){ float s=0., a=.5, n=0.; for(int i=0;i<7;i++){ if(i>=oct) break; s+=a*pn(uv*per, per); n+=a; per*=2.; a*=.5; } return s/n; }
vec3 pvor(vec2 uv, vec2 per){ vec2 p=uv*per, n=floor(p), f=fract(p); float d1=8., d2=8., id=0.;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(i,j), o=kHash22(mod(n+g,per)), r=g+o-f; float d=dot(r,r);
    if(d<d1){ d2=d1; d1=d; id=kHash12(mod(n+g,per)+7.7);} else if(d<d2) d2=d; }
  return vec3(sqrt(d1), sqrt(d2)-sqrt(d1), id); }
`;
// a set of maps from one height field H(uv) (metres) + albedo/rough functions
function bakeSet(w, h, common, texel, colBody, ormBody) {
  const pre = PER + common;
  return {
    col: K.bake(w, h, pre + `vec4 bake(vec2 uv){ ${colBody} }`),
    nrm: K.bake(w, h, pre + `vec4 bake(vec2 uv){ vec2 e=vec2(1./${w}.,1./${h}.); float c=H(uv), x=H(uv+vec2(e.x,0.)), y=H(uv+vec2(0.,e.y)), x2=H(uv-vec2(e.x,0.)), y2=H(uv-vec2(0.,e.y));
      vec3 n=normalize(vec3((x2-x)*.5/${texel.toFixed(6)}, (y2-y)*.5/${texel.toFixed(6)}, 1.)); return vec4(n*.5+.5,1.); }`),
    orm: K.bake(w, h, pre + `vec4 bake(vec2 uv){ ${ormBody} }`),
  };
}
let TX = null;
function bakeAll() {
  TX = {};
  // ---- weathered ashlar / paving: 4 m tile, 11 courses, honey-grey limestone, chipped arrises, lichen
  TX.stone = bakeSet(1024, 1024, /* glsl */`
    vec4 blk(vec2 uv){ vec2 p = uv*vec2(4.,4.); float row = floor(uv.y*11.); float rh = 4./11.;
      float n = floor(3. + kHash11(row*7.13)*4.); float L = 4./n; float off = kHash11(row*3.7)*L;
      float x = mod(p.x + off, 4.); float bi = floor(x/L); float lx = x - bi*L; float ly = p.y - row*rh;
      float ex = min(lx, L-lx), ey = min(ly, rh-ly); return vec4(min(ex,ey), kHash12(vec2(bi,row)), ex, ey); }
    float H(vec2 uv){ vec4 b = blk(uv); float ch = pf(uv, vec2(64.), 3);
      float edge = b.x - .006 - .018*ch; float bev = smoothstep(0., .035, edge);
      float h = mix(-.012, 0., bev) + .004*pf(uv+.3, vec2(24.), 5) + .002*(b.y-.5) + .0015*pf(uv, vec2(160.), 3);
      float pit = smoothstep(.62,.72, pf(uv+.7, vec2(96.), 3)); h -= pit*.0025; return h; }`, 4 / 1024,
    `vec4 b = blk(uv); float ch = pf(uv, vec2(64.), 3); float edge = b.x - .006 - .018*ch; float j = 1. - smoothstep(0., .02, edge);
     vec3 c = vec3(.56,.48,.37) * (.82 + .22*b.y) * vec3(1.+.06*(kHash11(b.y*91.)-.5), 1., 1.-.08*(kHash11(b.y*33.)-.5));
     float f = pf(uv, vec2(12.), 5), f2 = pf(uv+.5, vec2(48.), 4);
     c *= .82 + .36*f; c = mix(c, c*vec3(.72,.70,.66), smoothstep(.55,.75,f2));
     float li = smoothstep(.70,.74, pf(uv+.13, vec2(40.), 4)); c = mix(c, vec3(.62,.62,.55), li*.6);
     float lo = smoothstep(.73,.76, pf(uv+.61, vec2(56.), 4)); c = mix(c, vec3(.55,.30,.08), lo*.5);
     c = mix(c, c*.45, j*.8); return vec4(c, j);`,
    `vec4 b = blk(uv); float ch = pf(uv, vec2(64.), 3); float edge = b.x - .006 - .018*ch; float j = 1. - smoothstep(0., .03, edge);
     return vec4(1. - j*.7, .78 + .18*pf(uv, vec2(32.), 3), 0., 1.);`);
  // ---- lacquered wood: craquelure, chipped paint showing grey timber, grime (2 m tile)
  TX.wood = bakeSet(1024, 1024, /* glsl */`
    float chip(vec2 uv){ return smoothstep(.765, .78, pf(uv+.21, vec2(16.,32.), 6) + .1*pf(uv, vec2(80.,160.),2)); }
    float H(vec2 uv){ vec3 v = pvor(uv, vec2(96., 48.)); float crk = 1. - smoothstep(0., .06, v.y);
      float g = pf(uv*vec2(1.,1.), vec2(160., 6.), 4); float ch = chip(uv);
      return -crk*.0006 - ch*.0009 + ch*g*.0006 + .0002*pf(uv, vec2(64.),3); }`, 2 / 1024,
    `vec3 v = pvor(uv, vec2(96., 48.)); float crk = 1. - smoothstep(0., .06, v.y); float ch = chip(uv);
     float g = pf(uv, vec2(160., 6.), 4); float grime = pf(uv+.4, vec2(6.,3.), 5);
     return vec4(.88 + .2*pf(uv, vec2(24.,12.), 4) - crk*.18, ch, grime, g);`,
    `float ch = chip(uv); vec3 v = pvor(uv, vec2(96., 48.)); float crk = 1. - smoothstep(0., .06, v.y);
     return vec4(1.-crk*.5, mix(.32 + .14*pf(uv, vec2(20.), 4), .85, ch), 0., 1.);`);
  // ---- glazed roof tiles: 8 x 8 tiles per texture; pan channel across u, overlap steps along v
  TX.tile = bakeSet(1024, 1024, /* glsl */`
    float H(vec2 uv){ vec2 t = uv*8.; vec2 f = fract(t), id = floor(t);
      float x = f.x - .5; float pan = abs(x) < .32 ? -.022*cos(x/.32*1.5708) : 0.;
      float lip = f.y*.012 + .004*smoothstep(.0,.06,f.y) - .004; float ste = -.014*(1.-smoothstep(0.,.03,f.y));
      return pan + lip + ste + .0006*pf(uv, vec2(128.), 3); }`, (8 * 0.30) / 1024 * 0.5,
    `vec2 t = uv*8.; vec2 f = fract(t), id = floor(t); float hsh = kHash12(mod(id, 8.));
     vec3 c = mix(vec3(.018,.085,.060), vec3(.020,.105,.105), hsh) * (.75 + .5*kHash12(mod(id,8.)+3.1));
     float x = f.x - .5; float dust = smoothstep(.22, .0, abs(x)) * (.4 + .6*pf(uv, vec2(8., 64.), 4));
     float pool = smoothstep(.12, .0, f.y); c *= 1. - pool*.35; c *= 1. + .5*smoothstep(.85, 1., f.y);
     c = mix(c, vec3(.16,.15,.12), dust*.45*pf(uv+.2, vec2(4.,16.),4));
     float li = smoothstep(.74,.78, pf(uv+.33, vec2(64.), 4)); c = mix(c, vec3(.2,.2,.14), li*.5);
     return vec4(c, dust);`,
    `vec2 t = uv*8.; vec2 f = fract(t); float x = f.x - .5; float dust = smoothstep(.22, .0, abs(x)) * pf(uv+.2, vec2(4.,16.),4);
     float li = smoothstep(.72,.76, pf(uv+.33, vec2(64.), 4));
     return vec4(1. - .6*smoothstep(.1,0.,f.y), .14 + .5*dust + .5*li + .06*pf(uv, vec2(64.),3), 0., 1.);`);
  // ---- painted beams (u along the beam, v across): end bands, whirl-flower panels, central meander panel
  TX.paint = K.bake(2048, 256, PER + /* glsl */`
    vec3 BL = vec3(.016,.04,.15), GR = vec3(.02,.12,.07), GD = vec3(.70,.45,.12), WH = vec3(.62,.62,.56), BK = vec3(.02,.025,.03);
    float ring(float r, float a, float b, float w){ return step(abs(r - a), w) + step(abs(r - b), w); }
    vec3 whirl(vec2 q, vec3 bg, vec3 fg){ // q in units of half beam height; rosette radius 1
      float r = length(q), a = atan(q.y, q.x); vec3 c = bg;
      float pet = .5 + .5*cos(a*9.); float edgeO = .62 + .3*pet; float pet2 = .5 + .5*cos(a*9. + 3.1416); float edgeI = .32 + .18*pet2;
      if (r < .96) c = fg; if (r < edgeO) c = bg; if (r < edgeI) c = fg; if (r < .17) c = GD;
      if (abs(r - .96) < .04 || abs(r - edgeO) < .035 || abs(r - edgeI) < .03) c = WH;
      return c; }
    vec4 bake(vec2 uv){
      float u = uv.x < .5 ? uv.x : 1. - uv.x; float v = uv.y; float H = 16.; float x = u*H; // x in beam heights from the end
      vec2 p = vec2(x, (v - .5)); vec3 c = GR;
      float bd = abs(v - .5);
      if (x < .7) { c = x < .12 ? GD : (x < .35 ? BL : (x < .42 ? GD : GR)); if (bd > .4 && x > .12) c = GD; }
      else if (x < 3.2) { // zao-tou: one big whirl + two half whirls
        vec3 bg = GR, fg = BL; c = bg;
        vec2 q = vec2(x - 1.95, v - .5) / .46; c = whirl(q, bg, fg);
        vec2 q2 = vec2(x - 1.05, v - (v > .5 ? 1. : 0.)) / .42; if (length(q2) < 1.) c = whirl(q2, fg, bg);
        vec2 q3 = vec2(x - 2.85, v - (v > .5 ? 1. : 0.)) / .42; if (length(q3) < 1.) c = whirl(q3, fg, bg);
        if (abs(x - .74) < .04 || abs(x - 3.16) < .04) c = GD;
      } else { // fang-xin: long panel with pointed ends, gold border, cloud scroll
        float e = x - 3.2; float lim = .36 * smoothstep(0., .5, e); c = BL;
        if (bd < lim) { c = BK*.0 + vec3(.02,.05,.17); float sc = sin(x*5.2 + 1.7*sin(v*14.))*cos((v-.5)*15.); if (abs(sc) < .1 && bd < lim - .07) c = GD*.85;
          float sp = length(vec2(fract(x*.9)-.5, (v-.5)*1.8)); if (abs(sp - .22) < .025 && bd < lim - .07) c = GD; }
        if (abs(bd - lim) < .035) c = GD; if (abs(bd - lim - .06) < .02) c = WH;
      }
      if (bd > .46) c = GD*.75;
      float n = .88 + .22*pf(uv, vec2(64.,8.), 4); float fade = smoothstep(.55, .8, pf(uv+.3, vec2(24.,3.), 5));
      c = mix(c*n, vec3(.22,.2,.17), fade*.25);
      return vec4(c, 1.); }`);
  // ---- lattice door panel: frame, square-diamond lattice over paper, carved lower panel
  TX.lat = bakeSet(512, 1024, /* glsl */`
    float L(vec2 uv){ vec2 p = uv*vec2(1.,2.); // p: 1 x 2
      float fr = step(min(min(p.x, 1.-p.x), min(p.y, 2.-p.y)), .06);
      float rail = step(abs(p.y - .62), .04) + step(abs(p.y - 1.9), .03);
      float lat = 0.;
      if (p.y > .66 && p.y < 1.86) { vec2 q = (p - vec2(.5, 1.26))*6.; vec2 g = fract(q) - .5;
        float sq = step(.44, max(abs(g.x), abs(g.y)));                                   // square grid
        float coin = step(abs(length(g) - .36), .045);                                     // interlocking rings
        float cl = step(abs(length(g - vec2(.5,.5)) - .2), .04) * step(length(g), .62);    // cloud curls at the crossings
        lat = max(max(sq, coin), cl);
        vec2 m = (p - vec2(.5, 1.26)) * vec2(1., 1.); float rm = length(m*vec2(1.,1.3));     // central cloud medallion
        if (rm < .3) { lat = step(abs(rm - .27), .025) + step(abs(rm - .12), .03) + step(abs(fract(atan(m.y, m.x)/6.283*8.) - .5), .07) * step(.12, rm) ; lat = min(lat, 1.); } }
      float pnl = 0.; if (p.y < .58 && p.y > .1) { vec2 q = abs(p - vec2(.5,.34)); pnl = step(max(q.x/.32, q.y/.18), 1.) * (1. - step(max(q.x/.26, q.y/.13), 1.));
        float r = length((p - vec2(.5,.34))*vec2(1.,1.6)); pnl = max(pnl, step(abs(r - .11), .02) + step(abs(fract(atan(p.y-.34, p.x-.5)/6.283*6.)-.5), .08)*step(r,.1)); }
      return clamp(max(max(fr, rail), max(lat, pnl*.7)), 0., 1.); }
    float H(vec2 uv){ float l = L(uv); vec2 p = uv*vec2(1.,2.); float sol = (p.y < .62) ? .006 : 0.; return l*.012 + sol + .0004*pf(uv, vec2(32.,64.), 3); }`, 1.2 / 512,
    `float l = L(uv); vec2 p = uv*vec2(1.,2.); vec3 paper = vec3(.62,.55,.42)*(.85+.15*pf(uv,vec2(8.,16.),4)); vec3 wd = vec3(.40,.05,.025)*(.8+.3*pf(uv,vec2(16.,64.),4));
     vec3 c = p.y < .62 ? wd*.9 : mix(paper*.45, wd, l); if (l > .5 && p.y > .62) { float rm = length((p - vec2(.5,1.26))*vec2(1.,1.3)); if (rm < .3) c = vec3(.75,.5,.16); }
     if (p.y < .58 && p.y > .1 && l > .5) c = vec3(.72,.48,.15);
     return vec4(c, l);`,
    `float l = L(uv); return vec4(1., l > .5 ? .38 : .75, 0., 1.);`);
  // ---- carved balustrade relief panel (u along the panel, v up): frame + cloud-scroll medallion + corner curls
  TX.relief = bakeSet(512, 256, /* glsl */`
    float H(vec2 uv){ vec2 p = (uv - .5) * vec2(2., 1.);                // p.x -1..1, p.y -.5..5
      float fr = 1. - step(max(abs(p.x)/.94, abs(p.y)/.44), 1.);        // raised frame
      float rec = step(max(abs(p.x)/.86, abs(p.y)/.36), 1.);             // recessed field
      vec2 q = p * vec2(1., 1.); float r = length(q * vec2(.9, 1.5));
      float ang = atan(q.y, q.x); float sp = abs(fract(r * 5. - ang / 6.283 * 2.) - .5);
      float med = smoothstep(.36, .3, r) * smoothstep(.12, .3, .5 - sp * 1.0) ;            // spiral cloud scroll
      float cx = abs(p.x) - .62; vec2 qc = vec2(cx, p.y); float rc = length(qc * vec2(1.3, 1.6)); float ac = atan(qc.y, qc.x);
      float curl = smoothstep(.2, .16, rc) * smoothstep(.1, .3, .5 - abs(fract(rc * 7. - ac / 6.283) - .5));
      float leaf = smoothstep(.06, .0, abs(p.y - .18 * sin(p.x * 9.))) * step(.36, abs(p.x)) * step(abs(p.x), .5);
      float h = fr * .02 + rec * (-.012) + rec * (med + curl + leaf * .7) * .016;
      return h + .0015 * pf(uv, vec2(32., 16.), 4); }`, 1.0 / 512,
    `float h = H(uv); float rec = step(.0, -h - .006); vec3 c = vec3(.58,.53,.45) * (.85 + .2*pf(uv, vec2(16.,8.), 4));
     c *= .75 + 18. * clamp(h + .012, 0., .02); return vec4(c, clamp(rec * .7 + smoothstep(.0, -.012, h) * .5, 0., 1.));`,
    `float h = H(uv); return vec4(clamp(.6 + h * 25., .3, 1.), .85, 0., 1.);`);
  // ---- terrace paving: 4 m tile, running-bond slabs with worn edges, per-slab tone (alpha = joint)
  TX.pave = bakeSet(1024, 1024, /* glsl */`
    vec4 slab(vec2 uv){ vec2 p = uv * 4.; float row = floor(p.y / .66); float off = mod(row, 2.) * .5 * .95; float x = p.x + off; float col = floor(x / .95);
      vec2 l = vec2(x - col * .95, p.y - row * .66); float e = min(min(l.x, .95 - l.x), min(l.y, .66 - l.y)); return vec4(e, kHash12(mod(vec2(col, row), vec2(5., 7.)) + 3.1), l); }
    float H(vec2 uv){ vec4 b = slab(uv); float ch = pf(uv, vec2(48.), 3); float bev = smoothstep(.0, .03 + .02 * ch, b.x - .006);
      return mix(-.01, 0., bev) + .003 * pf(uv + .2, vec2(20.), 5) + .0015 * (b.y - .5) - .002 * smoothstep(.6, .75, pf(uv, vec2(64.), 3)); }`, 4 / 1024,
    `vec4 b = slab(uv); float ch = pf(uv, vec2(48.), 3); float j = 1. - smoothstep(.0, .022 + .02 * ch, b.x - .006);
     vec3 c = mix(vec3(.50,.47,.42), vec3(.58,.52,.43), b.y) * (.8 + .3 * pf(uv, vec2(10.), 5));
     c = mix(c, c * vec3(.78,.8,.82), smoothstep(.55,.8, pf(uv + .4, vec2(30.), 4)));
     float wear = smoothstep(.45, .8, pf(uv + .9, vec2(6.), 4)); c = mix(c, c * 1.15 + .03, wear * .5);
     c = mix(c, c * .4, j * .85); return vec4(c, j);`,
    `vec4 b = slab(uv); float j = 1. - smoothstep(.0, .03, b.x - .006); float wear = smoothstep(.45, .8, pf(uv + .9, vec2(6.), 4));
     return vec4(1. - j * .6, mix(.82, .55, wear) + .1 * pf(uv, vec2(32.), 3), 0., 1.);`);
  // ---- textile patterns: r = meander border, g = cloud scroll, b = weave
  TX.cloth = K.bake(256, 1024, PER + /* glsl */`
    vec4 bake(vec2 uv){ vec2 p = uv*vec2(1.,4.);
      float bx = min(uv.x, 1.-uv.x); float border = step(bx, .12)*step(.04, bx);
      vec2 q = vec2(bx*30., p.y*7.5); vec2 f = fract(q); float m = step(.3, f.x)*step(f.x, .7) + step(.3,f.y)*step(f.y,.7)*step(f.x,.3);
      float cl = 0.; vec2 c = vec2(uv.x-.5, fract(p.y*1.)-.5); float r = length(c*vec2(1.,.6)); float a = atan(c.y,c.x);
      cl = step(abs(fract(r*5. - a/6.283)-.5), .12)*step(r, .32);
      float w = .9 + .1*sin(uv.x*600.)*sin(uv.y*2400.);
      return vec4(border*clamp(m,0.,1.), cl, w, 1.); }`);
}

// ---------------------------------------------------------------- materials
let MAT = null;
const STONE_FRAG = /* glsl */`
  { vec4 sc = texture2D(map, vMapUv); float jn = sc.a;
    float north = clamp(-kN.z*.8 + kN.y*.45 - kN.x*.15, 0., 1.);
    float mn = texture2D(uNoiseTex, vWPos.xz*.031 + vWPos.y*.017).r;
    float moss = clamp(jn*(.25 + north*.9)*smoothstep(.35,.6,mn) + smoothstep(.6,.85, mn + north*.3)*.5*(1.-kN.y*.6), 0., 1.);
    float st = texture2D(uNoiseTex, vec2((vWPos.x+vWPos.z)*.21, vWPos.y*.012)).g; float vert = 1. - abs(kN.y);
    diffuseColor.rgb *= 1. - vert*.45*smoothstep(.45,.8, st) * (.6 + .4*north);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.05,.085,.025)*(.7+.6*mn), moss*.8);
    roughnessFactor = mix(roughnessFactor, 1., moss);
    float ao = clamp((vWPos.y - floor(vWPos.y/30.)*30.), 0., 1.);
  }`;
// edge highlight: worn, light-catching arrises (normal discontinuities), only near the camera
const EDGE = /* glsl */`{ float cvE = clamp(length(fwidth(kN)) * 2.2, 0., 1.) * smoothstep(40., 6., length(vWPos - cameraPosition));
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.7 + vec3(.035,.03,.02), cvE * .55); }`;
// fake bounce from the hanging lanterns (sites close to the camera): warm light that keeps soffits and brackets readable
const LANPARS = /* glsl */`\nuniform vec4 uLan[6];\n`;
const LANFRAG = /* glsl */`\n{ vec3 accL = vec3(0.); for (int i = 0; i < 6; i++) { vec3 d = uLan[i].xyz - vWPos; float dd = dot(d, d); float nd = dot(d * inversesqrt(dd + 1e-4), kN) * .55 + .45;
    accL += uLan[i].w * max(nd, 0.) / (.35 + dd); }
  float under = .55 + .45 * smoothstep(.1, -.6, kN.y);
  totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .5, .24) * accL * under * (1.6 + 3.5 * uLit) + diffuseColor.rgb * vec3(.10, .085, .06) * smoothstep(.0, -.7, kN.y); }\n`;
const LANU = Array.from({ length: 6 }, () => new THREE.Vector4(0, -1e4, 0, 0));
// rope-bridge sway: lateral + vertical swing of the whole span, a pure function of time
const BRU = { uBA: { value: new V3() }, uBD: { value: new V3() }, uBL: { value: 1 }, uBS: { value: new V3() } };
const SWAYPARS = /* glsl */`\nuniform vec3 uBA, uBD, uBS; uniform float uBL;\nvec3 bSway(vec3 wp){ float u = clamp(dot(wp - uBA, uBD) / uBL, 0., 1.); float b = sin(3.14159 * u);
  float sw = .32*sin(uTime*.85) + .1*sin(uTime*2.1 + 1.3) + .05*sin(uTime*3.7 + u*9.);
  return uBS * sw * b + vec3(0., -.14*sin(uTime*1.15 + .6) * b - .05*sin(uTime*2.6 + u*12.) * b, 0.); }\n`;
let DEFS = {};
// film-wide state shared by every arch material: uLit = K.env.lanterns (0 by day -> 1 at dusk)
const ARCHU = { uLit: { value: 0 } };
// wet surfaces (uEnv.y) go darker and glossy with running sheen; lantern light pools from a per-vertex light term (aLit)
const ENVCHUNK = /* glsl */`
{ float up = smoothstep(-.3, .7, kN.y), wetK = uEnv.y * (.3 + .7 * up);
  diffuseColor.rgb *= 1. - .4 * wetK;
  float runS = texture2D(uNoiseTex, vec2((vWPos.x + vWPos.z) * .35, vWPos.y * .06 + uTime * .45)).a;
  float pud = texture2D(uNoiseTex, vWPos.xz * .07).r;
  roughnessFactor = mix(roughnessFactor, mix(.42 - .22 * smoothstep(.45, .7, runS), .16 - .12 * smoothstep(.5, .65, pud), up), wetK * .85);
  totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .46, .18) * vLit * uLit * 3.2; }
`;
const LITM = ['stone', 'wood', 'paint', 'tile', 'metal', 'lattice', 'lat', 'relief', 'pave', 'glaze'];
const defMat = d => { const k = d.key.replace('arch', '').toLowerCase();
  if (LITM.includes(k)) { d.uniforms = Object.assign({}, d.uniforms || {}, ARCHU);
    d.vertPars = (d.vertPars || '') + '\nattribute float aLit; varying float vLit;\n'; d.vert = (d.vert || '') + '\nvLit = aLit;\n';
    d.fragPars = (d.fragPars || '') + '\nuniform float uLit; varying float vLit;\n'; d.frag = (d.frag || '') + ENVCHUNK; }
  DEFS[k] = d; return K.mat(d); };
const MATV = {};
function matVariant(name, kind) {
  const id = name + ':' + kind; if (MATV[id]) return MATV[id];
  const d = DEFS[name] || DEFS[{ lattice: 'lat' }[name]]; if (!d) return MAT[name];
  const o = Object.assign({}, d, { key: d.key + kind });
  if (kind === 'L') { o.uniforms = Object.assign({}, d.uniforms || {}, { uLan: { value: LANU } }, ARCHU); o.fragPars = (d.fragPars || '') + LANPARS; o.frag = (d.frag || '') + LANFRAG; }
  if (kind === 'B') { o.uniforms = Object.assign({}, d.uniforms || {}, BRU); o.vertPars = (d.vertPars || '') + SWAYPARS;
    o.vert = name === 'glow' ? (d.vert || '') + `\n{ vec3 ip2 = instanceMatrix[3].xyz; transformed += bSway(ip2) / length(instanceMatrix[0].xyz); }`
      : (d.vert || '') + `\n{ transformed += bSway((modelMatrix * vec4(transformed, 1.)).xyz); }`; }
  return (MATV[id] = K.mat(o));
}
function makeMats() {
  const nrmS = new THREE.Vector2(1, 1);
  MAT = {}; DEFS = {};
  MAT.stone = defMat({ key: 'archStone', vertexColors: true, map: TX.stone.col, normalMap: TX.stone.nrm, normalScale: new THREE.Vector2(1.6, 1.6), roughnessMap: TX.stone.orm, aoMap: TX.stone.orm, aoMapIntensity: 1, roughness: 1, metalness: 0, frag: STONE_FRAG });
  MAT.wood = defMat({ key: 'archWood', vertexColors: true, normalMap: TX.wood.nrm, normalScale: new THREE.Vector2(1.2, 1.2), roughnessMap: TX.wood.orm, roughness: 1, metalness: 0,
    uniforms: { tWD: { value: TX.wood.col } }, fragPars: 'uniform sampler2D tWD;',
    frag: /* glsl */`{ vec4 wd = texture2D(tWD, vNormalMapUv); vec3 base = diffuseColor.rgb; float lum = dot(base, vec3(.3,.5,.2));
      vec3 bare = vec3(.30,.25,.20) * (.7 + .5*wd.a);
      float chipK = wd.g * smoothstep(.02, .12, lum) * smoothstep(.35, .7, texture2D(uNoiseTex, vWPos.xz*.05+vWPos.y*.03).r + (1. - smoothstep(0., 1.2, abs(vWPos.y - floor(vWPos.y/60.)*60.)))*0.);
      chipK *= smoothstep(.08, .25, base.r - base.g); diffuseColor.rgb = mix(base * wd.r, bare, chipK);
      float grime = smoothstep(.45, .8, wd.b) * (1. - abs(kN.y)*.5); diffuseColor.rgb *= 1. - grime*.35;
      float st = texture2D(uNoiseTex, vec2((vWPos.x+vWPos.z)*.4, vWPos.y*.03)).g; diffuseColor.rgb *= 1. - (1.-abs(kN.y))*.25*smoothstep(.55,.85,st); ${EDGE} }` });
  MAT.paint = defMat({ key: 'archPaint', map: TX.paint, normalMap: TX.wood.nrm, roughness: .55, metalness: 0,
    frag: /* glsl */`{ ${EDGE} float g = texture2D(uNoiseTex, vWPos.xz*.07 + vWPos.y*.05).r; diffuseColor.rgb *= .8 + .35*g; float fade = smoothstep(.55,.8, texture2D(uNoiseTex, vWPos.xy*.13+vWPos.z*.1).a); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.28,.25,.2), fade*.35); }` });
  MAT.tile = defMat({ key: 'archTile', vertexColors: true, map: TX.tile.col, normalMap: TX.tile.nrm, normalScale: new THREE.Vector2(1.4, 1.4), roughnessMap: TX.tile.orm, roughness: 1, metalness: 0, envMapIntensity: 1.25,
    frag: /* glsl */`{ float mn = texture2D(uNoiseTex, vWPos.xz*.05).r; float lich = smoothstep(.62,.8, mn) * smoothstep(.0,.6, kN.y);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.24,.25,.17), lich*.5); roughnessFactor = mix(roughnessFactor, .8, lich*.6); }` });
  MAT.metal = defMat({ key: 'archMetal', vertexColors: true, roughness: .32, metalness: 1, envMapIntensity: 1.2,
    frag: /* glsl */`{ float n = texture2D(uNoiseTex, vWPos.xz*.9 + vWPos.y*.7).r; float n2 = texture2D(uNoiseTex, vWPos.xy*2.3 + vWPos.z*.5).a;
      float bronze = step(diffuseColor.r, .6); float ver = bronze * smoothstep(.6,.8, n + (1.-abs(kN.y))*.08);
      diffuseColor.rgb = mix(diffuseColor.rgb*(.8+.4*n2), vec3(.12,.28,.22), ver*.8); metalnessFactor = 1. - ver*.9;
      roughnessFactor = mix(.22 + .35*n2, .8, ver) + bronze*.12; }` });
  MAT.lattice = defMat({ key: 'archLat', vertexColors: true, map: TX.lat.col, normalMap: TX.lat.nrm, roughnessMap: TX.lat.orm, roughness: 1, metalness: 0,
    frag: /* glsl */`{ vec4 lt = texture2D(map, vMapUv); float paper = (1. - lt.a) * smoothstep(.12, .0, lt.r - lt.g) * step(vColor.r, 1.2); totalEmissiveRadiance += vec3(1., .55, .22) * paper * uLit * 2.4 * (.8 + .2 * texture2D(uNoiseTex, vWPos.xy * .3 + uTime * .05).r); }` });
  MAT.cloth = defMat({ key: 'archCloth', vertexColors: true, side: THREE.DoubleSide, map: TX.cloth, roughness: .75, metalness: 0,
    vertPars: 'attribute vec2 aF;',
    vert: /* glsl */`{ float f = aF.x; vec2 wd = normalize(uWind.xy + 1e-4); float w = .35 + uWind.z + uEnv.x * 1.4;
      float ph = aF.y*6.283; float wave = sin(uTime*(4.5+2.*w) - f*7. + ph + position.y*.9) + .5*sin(uTime*(7.3 + 6.*uEnv.x) - f*13. + ph*2.) + uEnv.x * .6 * sin(uTime*17. - f*21. + ph*3.);
      vec3 pn = normalize(normal + vec3(1e-4));
      transformed += pn * wave * .13 * f * (.4 + w);
      transformed.xz += wd * f*f * .45 * w; transformed.y += f*f*.12*w*sin(uTime*1.3+ph); }`,
    frag: /* glsl */`{ vec4 pt = texture2D(map, vMapUv); diffuseColor.rgb = vColor.rgb * pt.b;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.9,.62,.2), max(pt.r, pt.g)*(vColor.g > .6 ? .0 : 1.));
      totalEmissiveRadiance += diffuseColor.rgb * kTrans(kN, kV) * uSunCol * .35; diffuseColor.rgb *= 1. - .35 * uEnv.y; }` });
  MAT.relief = defMat({ key: 'archRelief', vertexColors: true, map: TX.relief.col, normalMap: TX.relief.nrm, normalScale: new THREE.Vector2(2.2, 2.2), roughnessMap: TX.relief.orm, roughness: 1, metalness: 0, frag: STONE_FRAG });
  MAT.pave = defMat({ key: 'archPave', vertexColors: true, map: TX.pave.col, normalMap: TX.pave.nrm, normalScale: new THREE.Vector2(1.6, 1.6), roughnessMap: TX.pave.orm, roughness: 1, metalness: 0,
    uniforms: { uMed: { value: new THREE.Vector3(0, 0, 0) } }, fragPars: 'uniform vec3 uMed;',
    frag: STONE_FRAG + /* glsl */`{ vec2 q = vWPos.xz - uMed.xy; float r = length(q), a = atan(q.y, q.x); float R = uMed.z;
      float h = 0.;
      if (r < R) { float u = r / R;
        h += smoothstep(.03, .0, abs(u - 1.) - .015) + smoothstep(.03, .0, abs(u - .93) - .006);                  // outer rings
        float pet = .5 + .5 * cos(a * 12.); float pr = .62 + .25 * pet; h += smoothstep(.025, .0, abs(u - pr) - .01) * step(.55, u);  // lotus petals
        float pet2 = .5 + .5 * cos(a * 12. + 3.1416); h += smoothstep(.02, .0, abs(u - (.5 + .1 * pet2)) - .008) * step(.38, u);
        float sp = abs(fract(u * 4.2 - a / 6.283 * 3.) - .5); h += smoothstep(.12, .05, sp) * step(u, .36);          // cloud spiral centre
        h += smoothstep(.02, .0, abs(u - .37) - .008);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62,.58,.5), .45) ;
        diffuseColor.rgb *= 1. - h * .35; normal = kBump(-vViewPosition, normal, -h * .02, 1.); }
    }` });
  MAT.glaze = defMat({ key: 'archGlaze', vertexColors: true, roughness: .12, metalness: 0, envMapIntensity: 1.4,
    frag: /* glsl */`{ float n = texture2D(uNoiseTex, vWPos.xz * 2.1 + vWPos.y * 1.7).a; diffuseColor.rgb *= .85 + .3 * n; float cr = smoothstep(.62, .66, texture2D(uNoiseTex, vWPos.xy * 3.3 + vWPos.z).g); diffuseColor.rgb *= 1. - cr * .3; ${EDGE} }` });
  MAT.flame = K.mat({ key: 'archFlame', vertexColors: true, color: 0x000000, roughness: 1, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, uniforms: ARCHU, fragPars: 'uniform float uLit;',
    vert: /* glsl */`{ float ph = dot(position.xz, vec2(3.1, 1.7)); transformed.x += sin(uTime * 9. + ph + position.y * 6.) * .03 * vColor.g; transformed.z += cos(uTime * 7. + ph + position.y * 5.) * .03 * vColor.g; }`,
    fragEnd: /* glsl */`{ float fr = pow(max(dot(kN, kV), 0.), 1.5); float fl = .7 + .3 * texture2D(uNoiseTex, vec2(vWPos.x * .7 + uTime * 1.9, vWPos.y * .9 - uTime * 2.3)).r;
      float k = mix(vColor.r, 1.4, uLit) * fl * fr; gl_FragColor = vec4(vec3(3.2, 1.25, .32) * k * (1. - kFogAmt(vWPos) * .8), 1.); }` });
  // instanced lanterns / chimes: hang from the instance origin and swing (stateless)
  const swing = /* glsl */`
    vec3 ip = instanceMatrix[3].xyz; float ph = fract(sin(dot(ip.xz, vec2(12.9898,78.233)))*43758.5453)*6.283;
    float w = .3 + uWind.z + uEnv.x * 1.6; float ax = sin(uTime*(1.7 + uEnv.x*1.5) + ph)*.07*w + sin(uTime*2.9+ph*1.7)*.03*w, az = cos(uTime*1.3 + ph*1.3)*.06*w;
    mat3 RX = mat3(1.,0.,0., 0.,cos(ax),sin(ax), 0.,-sin(ax),cos(ax)); mat3 RZ = mat3(cos(az),sin(az),0., -sin(az),cos(az),0., 0.,0.,1.);`;
  MAT.glow = defMat({ key: 'archGlow', vertexColors: true, roughness: .6, metalness: 0,
    vertPars: 'attribute float aK; varying float vK; varying float vRib;',
    vertNormal: `{ ${swing} objectNormal = RZ*RX*objectNormal; }`,
    vert: `{ ${swing} transformed = RZ*RX*transformed; vK = aK; vRib = atan(position.z, position.x); }`,
    uniforms: ARCHU, fragPars: 'uniform float uLit; varying float vK; varying float vRib;',
    frag: /* glsl */`{ if (vK < .5) { float rib = .75 + .25*smoothstep(.0,.4, abs(sin(vRib*8.)));
        diffuseColor.rgb *= rib; totalEmissiveRadiance += vec3(1., .07 + .1 * uLit, .018) * (.55 + .8*kTrans(kN, kV)) * rib * (1.15 + 2.6 * uLit) + vec3(1., .35, .08) * .25 * pow(max(dot(kN, kV), 0.), 3.); roughnessFactor = .55; }
      else if (vK < 1.5) { metalnessFactor = 1.; roughnessFactor = .3; }
      else { roughnessFactor = .8; } }` });
  // prayer wheels: instanced drums spinning about their own axis
  MAT.wheel = defMat({ key: 'archWheel', vertexColors: true, roughness: .35, metalness: .85,
    vertPars: 'varying float vAng;',
    vertNormal: `{ vec3 ip = instanceMatrix[3].xyz; float a = uTime*(.8 + fract(ip.x*3.1+ip.z*1.7)*1.4) + ip.x*7.; float c = cos(a), s = sin(a); objectNormal.xz = mat2(c,s,-s,c)*objectNormal.xz; }`,
    vert: `{ vec3 ip = instanceMatrix[3].xyz; float a = uTime*(.8 + fract(ip.x*3.1+ip.z*1.7)*1.4) + ip.x*7.; float c = cos(a), s = sin(a); transformed.xz = mat2(c,s,-s,c)*transformed.xz; vAng = atan(position.z, position.x); }`,
    fragPars: 'varying float vAng;',
    frag: /* glsl */`{ float y = vOPos.y; float band = step(.5, fract(y*9.)); float m = step(.82, abs(sin(vAng*6. + y*14.))) * step(abs(y - .22), .1);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.8,.12,.05), band*step(abs(y-.22),.14)*.0 + m*.0);
      float rel = abs(sin(vAng*5. + floor(y*8.)*1.3)); diffuseColor.rgb *= .75 + .35*smoothstep(.3,.9,rel)*step(.05, y)*step(y,.4); }` });
}

// ---------------------------------------------------------------- geometry buckets
const BK = {}; let SITE = 'misc';
let XF = new M4(); const STK = [];
const _q = new QT(), _e = new THREE.Euler(), _v = new V3(), _s = new V3();
const mk = (x, y, z, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) => new M4().compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(sx, sy, sz));
function push(x, y, z, ry = 0, s = 1) { STK.push(XF.clone()); XF.multiply(mk(x, y, z, ry, s)); }
function pop() { XF = STK.pop(); }
function wp(x, y, z) { return new V3(x, y, z).applyMatrix4(XF); }          // local -> world
function prep(g, col) {
  if (!g.index) { const n = g.attributes.position.count, ix = new Uint32Array(n); for (let i = 0; i < n; i++) ix[i] = i; g.setIndex(new THREE.BufferAttribute(ix, 1)); }
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color', 'aF'].includes(k)) g.deleteAttribute(k);
  if (col) K.tint(g, col[0], col[1], col[2]); else if (!g.attributes.color) K.tint(g, 1, 1, 1);
  return g;
}
// put a geometry (local coords, optional extra matrix) into material bucket of the current site
function put(mat, g, col, m) {
  prep(g, col); const M = m ? XF.clone().multiply(m) : XF; g.applyMatrix4(M);
  if (DBG) { const a = g.attributes.position.array, nn = g.attributes.normal.array; for (let i = 0; i < a.length; i++) if (!isFinite(a[i]) || !isFinite(nn[i])) { console.warn('NaN geo', SITE, mat, new Error().stack.split('\n').slice(2, 4).join(' | ')); break; } }
  const b = BK[SITE] || (BK[SITE] = {}); (b[mat] || (b[mat] = [])).push(g); return g;
}
function mergeIdx(geos, withF) {
  let vc = 0, ic = 0; for (const g of geos) { vc += g.attributes.position.count; ic += g.index.count; }
  const out = new THREE.BufferGeometry(); const names = ['position', 'normal', 'uv', 'color'].concat(withF ? ['aF'] : []);
  for (const n of names) { const is = n === 'uv' || n === 'aF' ? 2 : 3, arr = new Float32Array(vc * is); let o = 0; for (const g of geos) { const a = g.attributes[n]; if (a) arr.set(a.array, o); o += g.attributes.position.count * is; } out.setAttribute(n, new THREE.BufferAttribute(arr, is)); }
  const idx = new Uint32Array(ic); let o = 0, vo = 0; for (const g of geos) { const a = g.index.array; for (let i = 0; i < a.length; i++) idx[o + i] = a[i] + vo; o += a.length; vo += g.attributes.position.count; }
  out.setIndex(new THREE.BufferAttribute(idx, 1)); return out;
}
// world box-projection UVs (texture world size sz metres)
function worldUV(g, sz, szTop = sz) {
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); let u, v;
    if (ay >= ax && ay >= az) { uv.setXY(i, p.getX(i) / szTop, p.getZ(i) / szTop); continue; } else if (ax >= az) { u = p.getZ(i); v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); }
    uv.setXY(i, u / sz, v / sz); }
}

// ---------------------------------------------------------------- primitive geometry
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (rt, rb, h, n = 12, open = false) => new THREE.CylinderGeometry(rt, rb, h, n, 1, open);
const lathe = (pts, n = 16) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n);
const sph = (r, a = 10, b = 8) => new THREE.SphereGeometry(r, a, b);
// tapered box (bottom scaled by tb), origin at bottom centre
function tbox(w, h, d, tb = 0.7) { const g = box(w, h, d); g.translate(0, h / 2, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < h * 0.5) { p.setX(i, p.getX(i) * tb); p.setZ(i, p.getZ(i) * tb); } g.computeVertexNormals(); return g; }
// sweep a 2D profile [[x,y]...] (x = side, y = up) along a path of V3; up hint default world up. uv: u = profile index frac, v = arc length * vs
function sweep(path, prof, o = {}) {
  const n = path.length, m = prof.length, pos = [], uvs = [], idx = []; const up = o.up || new V3(0, 1, 0);
  const T = new V3(), Sd = new V3(), N = new V3(); let L = 0;
  for (let i = 0; i < n; i++) {
    const a = path[Math.max(0, i - 1)], b = path[Math.min(n - 1, i + 1)]; T.subVectors(b, a).normalize();
    const u = o.ups ? o.ups[i] : up; Sd.crossVectors(T, u); if (Sd.lengthSq() < 1e-8) Sd.set(1, 0, 0); Sd.normalize(); N.crossVectors(Sd, T).normalize();
    if (i) L += path[i].distanceTo(path[i - 1]); const sc = o.scale ? o.scale(i / (n - 1)) : 1;
    for (let j = 0; j < m; j++) { const px = prof[j][0] * sc, py = prof[j][1] * sc; pos.push(path[i].x + Sd.x * px + N.x * py, path[i].y + Sd.y * px + N.y * py, path[i].z + Sd.z * px + N.z * py); uvs.push(j / (m - 1) * (o.us || 1), L * (o.vs || 1)); }
  }
  const mm = o.closed ? m : m - 1;
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < mm; j++) { const j2 = (j + 1) % m, a = i * m + j, b = i * m + j2, c = (i + 1) * m + j, d = (i + 1) * m + j2; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (o.flip) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.computeVertexNormals(); }
  return g;
}
const circ = (r, n = 8) => { const o = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU; o.push([Math.cos(a) * r, Math.sin(a) * r]); } return o; };
// grid surface from a function f(i/nu, j/nv) -> [x,y,z]
function grid(nu, nv, f, uvf) {
  const pos = [], uvs = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = f(i / nu, j / nv); pos.push(p[0], p[1], p[2]); const t = uvf ? uvf(i / nu, j / nv, p) : [i / nu, j / nv]; uvs.push(t[0], t[1]); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function flipG(g) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.computeVertexNormals(); return g; }
// a beam from a to b (world or local points), rectangular w x h, painted uv along length
function beamAB(a, b, w, h, roll = 0) {
  const d = new V3().subVectors(b, a), L = d.length(); const g = box(L, h, w);
  const m = new M4(); const yaw = Math.atan2(-d.z, d.x), pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
  m.compose(new V3().addVectors(a, b).multiplyScalar(.5), new QT().setFromEuler(new THREE.Euler(roll, yaw, pitch, 'YZX')), new V3(1, 1, 1)); g.applyMatrix4(m); return g;
}
function rodAB(a, b, r, n = 6) { const d = new V3().subVectors(b, a), L = d.length(); const g = cyl(r, r, L, n, true); g.applyMatrix4(new M4().compose(new V3().addVectors(a, b).multiplyScalar(.5), new QT().setFromUnitVectors(new V3(0, 1, 0), d.normalize()), new V3(1, 1, 1))); return g; }
// catenary-ish sag points between a and b
function sag(a, b, s, n) { const o = []; for (let i = 0; i <= n; i++) { const t = i / n; o.push(new V3().lerpVectors(a, b, t).add(new V3(0, -s * 4 * t * (1 - t), 0))); } return o; }

// ---------------------------------------------------------------- ornaments
const LANT = []; const CHIME = []; const LIGHTX = [];
function lantern(p, s = 1, col) { LANT.push({ p: p.clone(), s, col, b: SITE === 'bridge' }); ARCH.lanterns.push({ pos: p.clone().add(new V3(0, -0.45 * s, 0)), s }); }
function chime(p, s = 1) { CHIME.push({ p: p.clone(), s }); ARCH.chimes.push(p.clone()); }
// gold finial (stack of discs, pearl, spike) at local origin
function finial(h = 1.6, s = 1) {
  const pts = [[0, 0], [.28, 0], [.3, .08], [.18, .14], [.24, .26], [.12, .36], [.2, .5], [.08, .6], [.16, .7], [.06, .82], [.12, .9], [.04, 1]].map(p => [p[0] * h * .45 * s, p[1] * h]);
  put('metal', lathe(pts, 12), C.gold); put('metal', sph(h * .07 * s, 10, 8), C.gold, mk(0, h * 1.02, 0));
}
// dragon-fish ridge finial (chiwen): upright body with a tail curling back over the ridge; facing -x by default (sits at ridge end)
function chiwen(s = 1, dir = 1) {
  const path = []; for (let i = 0; i <= 14; i++) { const t = i / 14, a = t * PI * 1.25; path.push(new V3(dir * (-.15 + Math.sin(a) * .45 * (1 - t * .3)) * s, (.05 + (1 - Math.cos(a)) * .55 + t * .25) * s, 0)); }
  const prof = [[-.11, -.11], [.11, -.11], [.13, .08], [0, .16], [-.13, .08], [-.11, -.11]];
  put('tile', sweep(path, prof, { scale: t => 1.25 - t * .75, up: new V3(0, 0, 1) }), [1.1, 1.25, 1.1]);
  put('tile', tbox(.34 * s, .5 * s, .24 * s, .85), [1.1, 1.25, 1.1], mk(-dir * .05 * s, 0, 0));
  put('metal', sph(.07 * s), C.gold, mk(-dir * .2 * s, .38 * s, .1 * s)); put('metal', sph(.07 * s), C.gold, mk(-dir * .2 * s, .38 * s, -.1 * s));
  for (let k = 0; k < 4; k++) put('metal', cyl(.0, .05 * s, .3 * s, 5), C.gold, mk(dir * (.1 + k * .12) * s, (.45 + k * .1) * s, 0, 0, 1, 1, 1, 0, -dir * (0.6 + k * .2)));
}
// small seated ridge beast (stylised)
function beast(s = 1, col = C.tileY) {
  if (isFar()) { put('tile', box(.12 * s, .26 * s, .2 * s), col, mk(0, .13 * s, 0)); return; }
  put('tile', tbox(.12 * s, .16 * s, .22 * s, 1.1), col); put('tile', sph(.075 * s, 8, 6), col, mk(0, .2 * s, .08 * s)); put('tile', cyl(.0, .03 * s, .1 * s, 4), col, mk(0, .27 * s, .1 * s));
}
// bracket set (dougong). origin: top of plate, outward +z. s = module scale (1 ~ 0.9 m tall)
const DG = {};
// arm: box of length L (x), height h, depth d with the lower ends chamfered (curved-arm silhouette), bottom at y=0
function armGeo(L, h, d, curved) {
  if (!curved) { const g = box(L, h, d); g.translate(0, h / 2, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < h * .5) p.setX(i, p.getX(i) - Math.sign(p.getX(i)) * h * .45); g.computeVertexNormals(); return g; }
  // gong: flat top, the lower ends rolled in four facets (juansha), a small notch cut in the top for the bearing blocks
  const sh = new THREE.Shape(), r = h * .95, x0 = L / 2;
  sh.moveTo(-x0, h); sh.lineTo(-x0, h * .55);
  for (let k = 1; k <= 4; k++) { const a = k / 4 * PI / 2; sh.lineTo(-x0 + r * (1 - Math.cos(a)) * 1.1, h * .55 * (1 - Math.sin(a))); }
  for (let k = 0; k <= 4; k++) { const a = (4 - k) / 4 * PI / 2; sh.lineTo(x0 - r * (1 - Math.cos(a)) * 1.1, h * .55 * (1 - Math.sin(a))); }
  sh.lineTo(x0, h); sh.lineTo(-x0, h);
  const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 1, curveSegments: 1 }); g.translate(0, 0, -d / 2); return g;
}
function dougongGeo(lod) {
  if (DG[lod]) return DG[lod];
  const parts = []; const add = (g, col, m) => { if (m) g.applyMatrix4(m); parts.push(prep(g, col)); };
  const cv = lod >= 2;
  const arm = (L, h, d, col, m) => { add(armGeo(L, h, d, cv), col, m); if (cv) { for (const sx of [-1, 1]) add(box(.012, h * .5, d + .01), C.gold, m.clone().multiply(mk(sx * (L / 2 - .02), h * .72, 0))); add(box(L * .7, .012, d + .012), [.6, .6, .55], m.clone().multiply(mk(0, h * .96, 0))); } };
  const G = [0.03, 0.19, 0.12], Bl = [0.03, 0.075, 0.26], Gd = C.gold;
  const blk = (w, h, m, col = G) => { add(tbox(w, h, w, .72), col, m); if (cv) add(box(w * 1.02, .014, w * 1.02), Gd, m.clone().multiply(mk(0, h * .98, 0))); };
  blk(.36, .22, new M4());
  arm(1.0, .16, .12, Bl, mk(0, .16, 0)); arm(.8, .16, .12, G, mk(0, .16, .12, PI / 2));
  // cantilever (ang) with a carved beak and a gilded tip
  { const a = new V3(0, 1.0, -.35), b = new V3(0, .56, 1.1); add(beamAB(a, b, .13, .17), Bl);
    if (cv) { add(beamAB(new V3(0, .64, .9), new V3(0, .5, 1.28), .135, .1), Gd); add(sph(.06, 6, 4), Gd, mk(0, .5, 1.3)); }
    else add(box(.14, .05, .22), Gd, mk(0, .55, 1.17, 0, 1, 1, 1, .45)); }
  arm(1.6, .18, .12, Bl, mk(0, .72, 0));
  add(box(2.0, .2, .16), G, mk(0, .96, 0)); add(box(1.8, .16, .14), Bl, mk(0, .97, .72));
  if (lod >= 2) {
    for (const x of [-.42, .42]) blk(.19, .12, mk(x, .32, 0));
    blk(.19, .12, mk(0, .32, .42));
    arm(1.35, .16, .12, G, mk(0, .44, 0)); arm(.95, .16, .12, Bl, mk(0, .44, .42)); arm(1.0, .16, .12, Bl, mk(0, .44, .2, PI / 2));
    for (const x of [-.6, .6]) blk(.19, .12, mk(x, .6, 0), Bl);
    for (const x of [-.4, .4, 0]) blk(.19, .12, mk(x, .6, .42));
    arm(1.2, .18, .12, G, mk(0, .72, .72));
    for (const x of [-.6, .6, 0]) blk(.18, .1, mk(x, .88, .72), Bl);
    // carved cloud-head ends on the projecting arms (huatou): a gilded scroll disc
    for (const z of [.5, .92]) add(cyl(.07, .07, .125, 10), Gd, mk(0, z > .6 ? .78 : .5, z, 0, 1, 1, 1, PI / 2));
    // white + gold line-work along the tie beams
    add(box(2.0, .014, .165), Gd, mk(0, 1.06, 0)); add(box(2.0, .014, .165), [.7, .7, .64], mk(0, .87, 0)); add(box(1.8, .014, .145), Gd, mk(0, 1.05, .72));
  }
  DG[lod] = mergeIdx(parts); return DG[lod];
}
let DGLOD = 2;
function dougongTiny() { if (DG.t) return DG.t; const parts = [prep(tbox(.36, .22, .36, .72), [0.03, 0.19, 0.12]), prep(box(1.4, .5, .3).translate(0, .5, .2), [0.03, 0.075, 0.26]), prep(box(2.0, .22, .16).translate(0, .95, 0), [0.03, 0.19, 0.12])]; return (DG.t = mergeIdx(parts)); }
let DGFORCE = false;
function dougong(x, y, z, ry, s = 1) { if (DGLOD < 0) return; put('wood', (isFar() && !DGFORCE ? dougongTiny() : dougongGeo(DGLOD)).clone(), null, mk(x, y, z, ry, s)); }
// ---------------------------------------------------------------- ROOF GENERATOR
// o: poly [[x,z]..] convex (local), y0 eave height, H rise at full depth, gable (depth, hip-and-gable), dTop (cut depth),
//    lift, flare, P tile pitch, det 0..2, over (overhang beyond the column line, for soffit/rafters), ridge (h), tipLen
function roof(o) {
  const poly = o.poly, n = poly.length, P = o.P || 0.3, det = o.det ?? 1;
  let cx = 0, cz = 0; for (const p of poly) { cx += p[0] / n; cz += p[1] / n; }
  const E = []; let maxLen = 0;
  for (let i = 0; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n]; const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); const dir = [dx / L, dz / L]; let nr = [dir[1], -dir[0]];
    if ((a[0] - cx) * nr[0] + (a[1] - cz) * nr[1] < 0) nr = [-nr[0], -nr[1]]; E.push({ a, b, L, dir, n: nr }); maxLen = Math.max(maxLen, L); }
  let D = 1e9; for (const e of E) D = Math.min(D, (e.a[0] - cx) * e.n[0] + (e.a[1] - cz) * e.n[1]);
  if (o.D) D = o.D;
  const bis = []; for (let i = 0; i < n; i++) { const na = E[(i - 1 + n) % n].n, nb = E[i].n, k = 1 + na[0] * nb[0] + na[1] * nb[1]; bis.push([-(na[0] + nb[0]) / k, -(na[1] + nb[1]) / k]); }
  const gable = o.gable || 0; for (const e of E) e.end = gable > 0 && e.L < maxLen - 1e-3;
  const dmax = j => E[j].end ? gable : (o.dTop ?? D);
  const H = o.H, Fd = d => { const x = Math.min(d / D, 1); return H * (0.28 * x + 0.72 * Math.pow(Math.max(x, 0), 2.1)); };
  const liftD = o.liftD || D * 0.75; let minL = 1e9; for (const e of E) minL = Math.min(minL, e.L);
  const Lc = o.liftL || Math.min(minL * 0.5, 7);
  const hF = d => Math.pow(Math.max(0, 1 - d / liftD), 1.6), qF = e => Math.pow(Math.max(0, 1 - e / Lc), 2.0);
  const cornerAt = (i, d) => [poly[i][0] + bis[i][0] * d, poly[i][1] + bis[i][1] * d];
  const bounds = (j, d) => { const e = E[j]; const dd = (gable && !e.end) ? Math.min(d, gable) : d; const cl = cornerAt(j, dd), cr = cornerAt((j + 1) % n, dd);
    return [(cl[0] - e.a[0]) * e.dir[0] + (cl[1] - e.a[1]) * e.dir[1], (cr[0] - e.a[0]) * e.dir[0] + (cr[1] - e.a[1]) * e.dir[1]]; };
  const lift = o.lift ?? 0.8, flare = o.flare ?? 0.5;
  const pt = (j, s, d) => { const e = E[j]; let x = e.a[0] + e.dir[0] * s - e.n[0] * d, z = e.a[1] + e.dir[1] * s - e.n[1] * d;
    const bb = bounds(j, d); const eL = s - bb[0], eR = bb[1] - s; const w = hF(d) * qF(Math.max(0, Math.min(eL, eR)));
    const ci = eL < eR ? j : (j + 1) % n; const bl = Math.hypot(bis[ci][0], bis[ci][1]);
    x -= flare * w * bis[ci][0] / bl; z -= flare * w * bis[ci][1] / bl;
    return new V3(x, o.y0 + Fd(d) + lift * w, z); };
  const frame = (j, s, d) => { const p = pt(j, s, d); const T = pt(j, s, d + .05).sub(pt(j, s, d - .05)).normalize(); const Ls = pt(j, s + .05, d).sub(pt(j, s - .05, d)).normalize();
    const N = new V3().crossVectors(Ls, T).normalize(); if (N.y < 0) N.negate(); return { p, T, Ls, N }; };
  const tileCol = o.tileCol || C.tile;
  const th = (o.thick || 0.22) * (o.sc || 1);
  // ---- slopes
  for (let j = 0; j < n; j++) {
    const e = E[j], dm = dmax(j); if (dm <= 0.01) continue;
    const b0 = bounds(j, 0); const sMid = (b0[0] + b0[1]) / 2; const s0 = sMid - Math.round(sMid / P) * P + P * 0.5; // row centres at s0 + k P ... rows aligned to mid
    const Nt = Math.max(4, Math.ceil(e.L / (det >= 2 ? 0.35 : det ? 0.6 : 1.2))), Nd = Math.max(3, Math.ceil(dm / (det >= 2 ? 0.25 : det ? 0.5 : 1.0)));
    // arc length per (t) column
    const g = grid(Nt, Nd, (t, v) => { const d = v * dm, bb = bounds(j, d); const p = pt(j, lerp(bb[0], bb[1], t), d); return [p.x, p.y, p.z]; },
      (t, v) => { const d = v * dm, bb = bounds(j, d), s = lerp(bb[0], bb[1], t); return [(s - s0 + P * .5) / (8 * P), (d * 1.25 + Fd(d) * 0.6) / (8 * P * 1.1)]; });
    // fix normals to face up
    put('tile', ensureUp(g), tileCol);
    // ---- cover-tile rows
    if (det >= 0) {
      const farT = det === 1 && SITE !== 'gate' && SITE !== 'gate2' && SITE !== 'mid'; const rc = P * 0.36, np = det >= 2 ? 7 : det && !farT ? 5 : 3; const prof = []; for (let i = 0; i <= np; i++) { const a = -0.15 + (PI + 0.3) * i / np; prof.push([Math.cos(a) * rc, Math.sin(a) * rc * 0.9]); }
      const kA = Math.ceil((b0[0] - s0) / P), kB = Math.floor((b0[1] - s0) / P);
      const step = det >= 2 ? 0.3 : det && !farT ? 0.7 : 1.4;
      for (let k = kA; k <= kB; k++) {
        const s = s0 + k * P; if (s - b0[0] < P * .45 || b0[1] - s < P * .45) continue;
        let dEnd = 0; const dd = 0.05; while (dEnd < dm) { const bb = bounds(j, dEnd + dd); if (s - bb[0] < P * .45 || bb[1] - s < P * .45) break; dEnd += dd; }
        if (dEnd < 0.15) continue;
        const Lt = P * 1.1, lips = det >= 2 && o.lips;
        const ns = lips ? Math.max(4, Math.ceil(dEnd / (Lt / 4))) : Math.max(2, Math.ceil(dEnd / step)); const path = [], ups = [], arc = [0];
        for (let i = 0; i <= ns; i++) { const d = dEnd * i / ns; const f = frame(j, s, d); if (i) arc.push(arc[i - 1] + f.p.distanceTo(path[i - 1])); path.push(f.p); ups.push(f.N); }
        const rg = sweep(path, prof, { ups, vs: 1 / (8 * P * 1.1), us: 0.3 / 8, scale: lips ? (t => { const i = Math.round(t * ns); const fr = (arc[i] / Lt) % 1; return 1 + .1 * Math.max(0, 1 - fr / .3) - .04; }) : null });
        // uv: put cover rows at the flat column edge (u ~ k/8 +- small)
        const uv = rg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, (((k % 8) + 8) % 8) / 8 + (uv.getX(i) - 0.15 / 8));
        put('tile', rg, tileCol);
        if (det >= 0) { // eave end cap (round tile end) + drip tile
          const f = frame(j, s, 0.0); const cap = cyl(rc * 1.12, rc * 1.12, 0.04, det >= 2 ? 12 : 6); const m = new M4().compose(f.p.clone().addScaledVector(f.N, rc * 0.35).addScaledVector(f.T, -0.015), new QT().setFromUnitVectors(new V3(0, 1, 0), f.T.clone().negate()), new V3(1, 1, 1));
          put('tile', cap, [0.9, 1.0, 0.95], m);
          if (det >= 2) put('metal', cyl(rc * .45, rc * .55, .03, 8), C.gold, new M4().compose(f.p.clone().addScaledVector(f.N, rc * 0.35).addScaledVector(f.T, -0.045), new QT().setFromUnitVectors(new V3(0, 1, 0), f.T.clone().negate()), new V3(1, 1, 1)));
          if (det >= 1 && s + P < b0[1] - P * .45) { const fa = frame(j, s + P * .22, 0), fb = frame(j, s + P * .78, 0), fc = frame(j, s + P * .5, 0);
            const tip = fc.p.clone().addScaledVector(fc.T, -0.06).add(new V3(0, -P * .55, 0)); const pa = fa.p.clone().addScaledVector(fa.N, -.02), pb = fb.p.clone().addScaledVector(fb.N, -.02);
            const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute([pa.x, pa.y, pa.z, pb.x, pb.y, pb.z, tip.x, tip.y, tip.z, pb.x, pb.y, pb.z, pa.x, pa.y, pa.z, tip.x, tip.y, tip.z], 3)); tg.computeVertexNormals();
            const cg = tg; put('tile', cg, [0.85, 0.95, 0.9]); }
        }
      }
    }
    // ---- soffit, fascia, rafters (underside)
    if (o.over) {
      const dS = Math.min(dm, o.over + 0.4), bS = bounds(j, dS);
      const sg = grid(Math.max(4, Math.ceil(e.L / 1.0)), 3, (t, v) => { const d = v * dS, bb = bounds(j, d); const p = pt(j, lerp(bb[0], bb[1], t), d); return [p.x, p.y - th, p.z]; });
      put('wood', flipDown(sg), det >= 2 || o.raft ? [0.30, 0.05, 0.025] : [0.02, 0.09, 0.08]);
      const fg = grid(Math.max(4, Math.ceil(e.L / 0.6)), 1, (t, v) => { const bb = bounds(j, 0); const p = pt(j, lerp(bb[0], bb[1], t), 0); return [p.x, p.y + .03 - v * (th + .14), p.z]; });
      orientOut(fg, e.n); put('wood', fg, [0.16, 0.018, 0.01]);
      if ((det >= 2 && o.near) || o.raft) {
        const sc = o.sc || 1, rs = 0.23 * sc * (o.raft ? 1.25 : 1), rr = 0.06 * sc, fw = .1 * sc, lo = !!o.raft;
        const inner = (s, d, dy) => { const p = pt(j, s, d); p.y -= th + dy; return p; };
        const endCap = (a, b, r) => { const dir = b.clone().sub(a).normalize(), q = new QT().setFromUnitVectors(new V3(0, 1, 0), dir);
          if (lo) { put('metal', cyl(r * 1.04, r * 1.04, .02, 5), C.gold, new M4().compose(b.clone().addScaledVector(dir, .006), q, new V3(1, 1, 1))); return; }
          put('wood', cyl(r * 1.04, r * 1.04, .02, 10), [0.03, 0.08, 0.32], new M4().compose(b.clone().addScaledVector(dir, .004), q, new V3(1, 1, 1)));
          put('wood', cyl(r * .72, r * .72, .02, 10), [.75, .75, .7], new M4().compose(b.clone().addScaledVector(dir, .009), q, new V3(1, 1, 1)));
          put('metal', cyl(r * .36, r * .36, .02, 8), C.gold, new M4().compose(b.clone().addScaledVector(dir, .014), q, new V3(1, 1, 1))); };
        const sq = (a, b) => { put('wood', beamAB(a, b, fw, fw), [0.03, 0.16, 0.08]); const dir = b.clone().sub(a).normalize();
          put('metal', beamAB(b.clone().addScaledVector(dir, -.012), b.clone().addScaledVector(dir, .006), fw * 1.02, fw * 1.02), C.gold);
          put('wood', beamAB(b.clone().addScaledVector(dir, .004), b.clone().addScaledVector(dir, .014), fw * .7, fw * .7), [0.03, 0.2, 0.1]); };
        for (let s = bS[0] + rs * .5; s <= bS[1] - rs * .3; s += rs) {
          const a = inner(s, dS, rr * 2.6 + fw), b = inner(s, .32 * sc, rr * 2.6 + fw); put('wood', rodAB(a, b, rr, lo ? 5 : 8), [0.025, 0.13, 0.07]); endCap(a, b, rr);
          const a2 = inner(s, .7 * sc, fw * .5), b2 = inner(s, 0.02, fw * .5); sq(a2, b2); }
        // corner fans (both tiers)
        for (const side of [0, 1]) { const sIn = side ? bS[1] - rs * .3 : bS[0] + rs * .3; const sE = side ? b0[1] : b0[0]; const nF = Math.max(0, Math.round(Math.abs(sIn - sE) / rs) - 1);
          for (let f = 1; f <= nF; f++) { const t = f / (nF + 1), sO = lerp(sIn, sE, t);
            const a = inner(sIn, dS * (1 - t * .6), rr * 2.6 + fw), b = inner(lerp(sIn, sE, t * .85), .32 * sc, rr * 2.6 + fw); put('wood', rodAB(a, b, rr, 6), [0.025, 0.13, 0.07]); endCap(a, b, rr);
            sq(inner(lerp(sIn, sO, .5), .7 * sc * (1 - t * .5), fw * .5), inner(sO, .02, fw * .5)); } }
        // carved, gilded eave board (fascia) line-work
        const gl = []; for (let k = 0; k <= 16; k++) { const bb = bounds(j, 0); gl.push(pt(j, lerp(bb[0], bb[1], k / 16), 0).add(new V3(0, -th * .55, 0)).addScaledVector(new V3(e.n[0], 0, e.n[1]), .012)); }
        put('metal', sweep(gl, [[-.008, -.02], [.008, -.02], [.008, .02], [-.008, .02]], { closed: true }), C.gold);
      }
    }
  }
  // ---- hips
  const hips = [];
  for (let i = 0; i < n; i++) {
    const jp = (i - 1 + n) % n, j = i; let dH = Math.min(dmax(jp), dmax(j)); if (E[j].end || E[jp].end) dH = gable;
    if (o.dTop != null) dH = Math.min(dH, o.dTop);
    const path = [], st = det >= 2 ? .2 : .5; const ns = Math.max(3, Math.ceil(dH / st));
    const tipL = o.tipLen ?? 1.0; const p0 = pt(j, bounds(j, 0)[0], 0), p1 = pt(j, bounds(j, .3)[0], .3); const hd = p0.clone().sub(p1); hd.y = 0; hd.normalize();
    for (let k = 6; k >= 1; k--) { const u = k / 6; path.push(p0.clone().addScaledVector(hd, tipL * u).add(new V3(0, tipL * (0.25 * u + 1.05 * u * u * u), 0))); }
    for (let k = 0; k <= ns; k++) { const d = dH * k / ns; path.push(pt(j, bounds(j, d)[0], d)); }
    const rw = (o.rw || 0.32) * (o.sc || 1), rh = (o.rh || 0.3) * (o.sc || 1);
    const prof = [[-rw * .5, -.12], [-rw * .5, rh * .6], [-rw * .32, rh], [rw * .32, rh], [rw * .5, rh * .6], [rw * .5, -.12]];
    put('tile', sweep(path, prof, { vs: 1 / (8 * P * 1.1), us: .2 / 8, scale: t => t < 0.12 ? 0.55 + t / 0.12 * 0.45 : 1 }), o.ridgeCol || [0.95, 1.05, 1.0]);
    hips.push({ tip: path[0].clone(), p0 });
    // beasts along the hip, near the eave
    if (det >= 1 && o.beasts !== 0) { const nb = o.beasts || (det >= 2 ? 5 : 3); for (let b = 0; b < nb; b++) { const d = 0.5 + b * 0.42 * (o.sc || 1); if (d > dH * .6) break; const q = pt(j, bounds(j, d)[0], d); const q2 = pt(j, bounds(j, d + .1)[0], d + .1);
      const ry = Math.atan2(q.x - q2.x, q.z - q2.z); push(q.x, q.y + rh * .85, q.z, ry, 1); beast(1.0 * (o.sc || 1)); pop(); } }
    // curled tip ornament + wind chime
    { const tp = path[0]; const ry = Math.atan2(hd.x, hd.z); put('metal', cyl(0.0, .07 * (o.sc || 1), .38 * (o.sc || 1), 6), C.gold, mk(tp.x, tp.y + .12, tp.z, ry, 1, 1, 1, 0.5));
      chime(new V3().copy(path[1]).add(new V3(0, -.12, 0)), o.sc || 1); }
  }
  // ---- main ridge (rect roofs reaching the full depth) / gable / top band
  const out = { hips, top: null };
  if (o.dTop == null) {
    // apex or ridge
    const long = E.map((e, j) => j).filter(j => !E[j].end && dmax(j) >= D - 1e-3);
    const j = long[0]; const bb = bounds(j, D);
    if (bb[1] - bb[0] > 0.2 && n === 4) {
      const ext = gable ? 0.3 : 0; const a = pt(j, bb[0] - ext, D), b = pt(j, bb[1] + ext, D); const rh = (o.ridge || 0.7) * (o.sc || 1), rw = (o.rw || 0.32) * 1.3 * (o.sc || 1);
      const path = []; for (let k = 0; k <= 12; k++) path.push(new V3().lerpVectors(a, b, k / 12));
      const prof = [[-rw * .5, -.15], [-rw * .5, rh * .55], [-rw * .62, rh * .62], [-rw * .62, rh * .72], [-rw * .4, rh], [rw * .4, rh], [rw * .62, rh * .72], [rw * .62, rh * .62], [rw * .5, rh * .55], [rw * .5, -.15]];
      put('tile', sweep(path, prof, { vs: .5, us: .1 }), o.ridgeCol || [0.95, 1.05, 1.0]);
      // gold band on the ridge flanks
      const bandPath = path.map(p => p.clone().add(new V3(0, rh * .62, 0)));
      put('metal', sweep(bandPath, [[-rw * .64, -.03], [-rw * .64, .03]], {}), C.gold); put('metal', sweep(bandPath, [[rw * .64, .03], [rw * .64, -.03]], {}), C.gold);
      if (o.chiwen !== false) { const dx = b.clone().sub(a).normalize(); const ry = Math.atan2(-dx.z, dx.x);
        push(a.x, a.y + rh * .9, a.z, ry, 1); chiwen((o.sc || 1) * (o.cw || 1.4), -1); pop(); push(b.x, b.y + rh * .9, b.z, ry, 1); chiwen((o.sc || 1) * (o.cw || 1.4), 1); pop();
        if (o.pearl) { const m = a.clone().lerp(b, .5); push(m.x, m.y + rh, m.z, ry); finial(1.2 * (o.sc || 1)); pop(); } }
      out.ridge = [a, b];
      // gable triangles + bargeboards
      if (gable) for (let jj = 0; jj < n; jj++) if (E[jj].end) {
        const jl = (jj + 1) % n, jr = (jj - 1 + n) % n; // adjacent long slopes
        const outline = []; const NS = 10;
        { const bbL = bounds(jr, gable); for (let k = 0; k <= NS; k++) { const d = gable + (D - gable) * k / NS; outline.push(pt(jr, bounds(jr, d)[1], d)); } }
        { for (let k = NS; k >= 0; k--) { const d = gable + (D - gable) * k / NS; outline.push(pt(jl, bounds(jl, d)[0], d)); } }
        // pull the outline inward to the gable plane (vertical), slightly under the roof surface
        const pos = []; const base = outline[0].clone().lerp(outline[outline.length - 1], .5); base.y -= 0.05;
        for (let k = 0; k < outline.length - 1; k++) { const a = outline[k].clone(), b = outline[k + 1].clone(); a.y -= .12; b.y -= .12; pos.push(base.x, base.y, base.z, a.x, a.y, a.z, b.x, b.y, b.z); }
        const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.computeVertexNormals(); orientOut(gg, E[jj].n); put('wood', gg, C.vermD);
        const bp = outline.map(p => p.clone().add(new V3(E[jj].n[0] * .18, -.05, E[jj].n[1] * .18)));
        put('wood', sweep(bp, [[-.05, -.42], [.05, -.42], [.05, .05], [-.05, .05]], { closed: true }), C.verm);
        // gold hanging-fish ornament at the apex
        const ap = outline[NS].clone().add(new V3(E[jj].n[0] * .25, -.6, E[jj].n[1] * .25)); put('metal', box(.35, .6, .05), C.gold, mk(ap.x, ap.y, ap.z, Math.atan2(E[jj].n[0], E[jj].n[1])));
      }
    } else { const ap = pt(0, bounds(0, D * .999)[0], D * .999); out.apex = ap; if (o.finial !== false) { push(ap.x, ap.y - .1, ap.z); finial(o.finialH || 2.2 * (o.sc || 1), 1); pop(); } }
  } else {
    // top band where the upper body meets this eave
    const path = []; for (let j = 0; j <= n; j++) { const jj = j % n; const bb = bounds(jj, o.dTop); path.push(pt(jj, bb[0], o.dTop)); }
    const rh = .22 * (o.sc || 1); put('tile', sweep(path, [[-.18, -.1], [-.18, rh], [.12, rh], [.12, -.1]], { closed: false }), o.ridgeCol || [0.95, 1.05, 1.0]);
    out.top = path;
  }
  ARCH.roofs.push({ y: o.y0, poly: poly.map(p => wp(p[0], 0, p[1])), hips: hips.map(h => h.tip.clone().applyMatrix4(XF)) });
  return out;
}
function ensureUp(g) { const n = g.attributes.normal; let s = 0; for (let i = 0; i < n.count; i++) s += n.getY(i); if (s < 0) flipG(g); return g; }
function flipDown(g) { const n = g.attributes.normal; let s = 0; for (let i = 0; i < n.count; i++) s += n.getY(i); if (s > 0) flipG(g); return g; }
function orientOut(g, nr) { g.computeVertexNormals(); const n = g.attributes.normal; let s = 0; for (let i = 0; i < n.count; i++) s += n.getX(i) * nr[0] + n.getZ(i) * nr[1]; if (s < 0) { if (!g.index) prep(g); flipG(g); } return g; }

// ---------------------------------------------------------------- building kit
// column with stone base, origin at floor
function column(x, z, h, r, col = C.verm, det = 1) {
  if (det >= 2) { // carved base: square plinth, lotus-petal drum, gilded collar
    put('stone', box(r * 4.2, .14, r * 4.2), C.stoneD, mk(x, .07, z));
    put('relief', grid(32, 6, (u, v) => { const a = u * TAU, pet = Math.pow(Math.abs(Math.cos(a * 6)), .6); const rr = r * (1.25 + .5 * Math.sin(v * PI * .9) + .12 * pet * Math.sin(v * PI)); return [x + Math.cos(a) * rr, .14 + v * .3, z + Math.sin(a) * rr]; }, (u, v) => [u * 4, .5 + v * .3]), C.stone);
    put('stone', cyl(r * 1.25, r * 1.4, .06, 20), C.stoneD, mk(x, .47, z));
    put('wood', cyl(r * .9, r, h - .5, 16), col, mk(x, .5 + (h - .5) / 2, z));
    put('metal', cyl(r * 1.06, r * 1.06, .1, 16), C.gold, mk(x, .58, z)); put('metal', cyl(r * 1.03, r * 1.03, .05, 16), C.gold, mk(x, .7, z)); put('metal', cyl(r * .95, r * .95, .12, 16), C.gold, mk(x, h - .1, z));
    return; }
  const nS = isFar() ? 7 : 14;
  put('stone', lathe([[0, 0], [r * 1.75, 0], [r * 1.75, .1], [r * 1.55, .16], [r * 1.25, .26], [r * 1.12, .3], [0, .3]], nS), C.stoneD, mk(x, 0, z));
  put('wood', cyl(r * .9, r, h - .3, nS), col, mk(x, .3 + (h - .3) / 2, z));
  put('wood', cyl(r * 1.05, r * 1.05, .08, 14), C.gold, mk(x, .38, z));
}
// stone platform with plinth moulding; top at y=0, rectangle hw x hd (half sizes), height h
function platform(hw, hd, h, o = {}) {
  put('stone', box(hw * 2, h, hd * 2), C.stone, mk(0, -h / 2 - .2, 0));
  put('stone', box(hw * 2 + .3, .22, hd * 2 + .3), C.stoneD, mk(0, -.11, 0));                 // cap slab
  put('stone', box(hw * 2 + .4, .3, hd * 2 + .4), C.stoneD, mk(0, -h + .15, 0));             // foot
  if (o.deep) put('stone', box(hw * 2 - .4, o.deep, hd * 2 - .4), C.stone, mk(0, -h - o.deep / 2, 0));
}
// balustrade along polyline pts (local [x,z]) at y, with posts, rails and panels
function balustrade(pts, y = 0, o = {}) {
  const ph = o.h || 1.05, sp = o.sp || 1.7, col = o.col || C.stoneD, mat = o.mat || 'stone', det = o.det ?? 1;
  if (det >= 3 && mat === 'stone') return carvedBalustrade(pts, y, ph, sp, col);
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1]; const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < 0.2) continue; const ry = Math.atan2(-dz, dx); const nseg = Math.max(1, Math.round(L / sp));
    for (let k = 0; k <= nseg; k++) { if (k === nseg && i < pts.length - 2) continue; const t = k / nseg, x = a[0] + dx * t, z = a[1] + dz * t;
      put(mat, box(.2, ph, .2), col, mk(x, y + ph / 2, z, ry));
      if (mat === 'stone') { put(mat, lathe([[0, 0], [.12, 0], [.13, .08], [.08, .14], [.11, .22], [.05, .3], [0, .32]], 8), col, mk(x, y + ph, z)); }
      else put('metal', sph(.07, 8, 6), C.gold, mk(x, y + ph + .05, z));
    }
    const cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2;
    put(mat, box(L, .1, .14), col, mk(cx, y + ph - .12, cz, ry));            // top rail
    put(mat, box(L, .12, .12), col, mk(cx, y + .06, cz, ry));                // bottom rail
    if (mat === 'stone') {
      if (det >= 2) { // pierced: bottom plinth panel + vase balusters
        put(mat, box(L, .2, .1), col, mk(cx, y + .22, cz, ry));
        const nb = Math.max(2, Math.round(L / .24)); for (let k = 1; k < nb; k++) { if (Math.abs(((k / nb) * nseg) % 1) < .08) continue; const t = k / nb;
          put(mat, lathe([[0, 0], [.035, 0], [.05, .05], [.06, .14], [.035, .26], [.03, .3], [.045, .33], [0, .34]].map(q => [q[0], q[1] * (ph - .5) / .34]), 7), col, mk(a[0] + dx * t, y + .32, a[1] + dz * t)); }
        put(mat, box(L, .07, .16), col, mk(cx, y + .34, cz, ry));
      } else put(mat, box(L, .5, .06), col, mk(cx, y + .4, cz, ry));                   // panel
      if (det === 1) for (let k = 0; k < nseg; k++) { const t = (k + .5) / nseg, x = a[0] + dx * t, z = a[1] + dz * t; put(mat, box(sp * .55, .3, .1), [.82, .8, .76], mk(x, y + .4, z, ry)); put(mat, cyl(.05, .07, .2, 6), col, mk(x, y + .76, z)); }
    } else {
      // timber railing: balusters + goose-neck
      const nb = Math.max(2, Math.round(L / (isFar() ? .5 : .22))); for (let k = 1; k < nb; k++) { const t = k / nb; put(mat, box(.04, ph - .2, .04), col, mk(a[0] + dx * t, y + ph / 2 - .05, a[1] + dz * t, ry)); }
      put(mat, box(L, .06, .1), col, mk(cx, y + ph * .45, cz, ry));
    }
  }
}
// near-camera balustrade: posts with sunk panels and lotus-bud finials, carved relief panels, moulded rails, plinth
const BUD = (() => { const pts = [[0, 0], [.13, 0], [.13, .04], [.1, .07], [.115, .1], [.085, .14], [.06, .16], [.075, .19]]; for (let k = 0; k <= 8; k++) { const a = k / 8 * PI * .5; pts.push([.085 * Math.cos(a) * (1 - k * .02), .19 + .17 * Math.sin(a) + k * .004]); } pts.push([0, .37]); return pts; })();
function carvedBalustrade(pts, y, ph, sp, col) {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1]; const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < 0.2) continue; const ry = Math.atan2(-dz, dx); const nseg = Math.max(1, Math.round(L / sp)), seg = L / nseg;
    const cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2;
    put('stone', box(L + .1, .14, .34), col, mk(cx, y + .07, cz, ry));                                   // plinth
    put('stone', box(L, .09, .26), col, mk(cx, y + .18, cz, ry));
    put('stone', box(L, .1, .2), col, mk(cx, y + ph - .14, cz, ry));                                     // hand rail, moulded
    put('stone', box(L, .05, .24), col, mk(cx, y + ph - .07, cz, ry)); put('stone', box(L, .04, .16), col, mk(cx, y + ph - .21, cz, ry));
    for (let k = 0; k <= nseg; k++) { if (k === nseg && i < pts.length - 2) continue; const t = k / nseg, x = a[0] + dx * t, z = a[1] + dz * t;
      put('stone', box(.22, ph + .02, .22), col, mk(x, y + (ph + .02) / 2, z, ry));
      for (const sd of [-1, 1]) put('relief', box(.13, ph * .55, .01), [.9, .88, .84], mk(x + Math.sin(ry) * sd * .111, y + ph * .5, z + Math.cos(ry) * sd * .111, ry));
      put('stone', box(.26, .06, .26), col, mk(x, y + ph + .04, z, ry));
      put('stoneU', lathe(BUD, 12), [.95, .93, .88], mk(x, y + ph + .07, z));
      put('stone', grid(16, 1, (u, v) => { const an = u * TAU, rr = .1 + .02 * Math.abs(Math.cos(an * 4)); return [x + Math.cos(an) * rr, y + ph + .13 + v * .06, z + Math.sin(an) * rr * (1 - v * .15)]; }), [.92, .9, .85]);
    }
    for (let k = 0; k < nseg; k++) { const t = (k + .5) / nseg, x = a[0] + dx * t, z = a[1] + dz * t; // relief panel between posts (both faces)
      put('relief', box(seg - .24, ph - .45, .1), [.95, .93, .88], mk(x, y + .23 + (ph - .45) / 2, z, ry)); }
  }
}
// straight stair: from local (0,0,0) going toward +z, width w, rising rise over run, with side cheek walls
function stairs(w, rise, run, o = {}) {
  const n = Math.max(2, Math.round(rise / (o.step || 0.17))), sh = rise / n, sd = run / n, col = o.col || C.stoneD;
  for (let i = 0; i < n; i++) { const r = K.hash(i * 7.3 + w, run); put('stone', box(w + (r - .5) * .03, sh + .02, sd + .04), [.85 + r * .15, .83 + r * .15, .78 + r * .14], mk((r - .5) * .02, -sh * (i + .5), sd * (i + .5))); }
  if (o.cheek !== false) for (const s of [-1, 1]) { const g = new THREE.BufferGeometry(); // wedge cheek wall
    const x = s * (w / 2 + .18); const sh2 = new THREE.Shape(); sh2.moveTo(0, .15); sh2.lineTo(run, -rise + .15); sh2.lineTo(run, -rise - .2); sh2.lineTo(0, -rise - .2); sh2.lineTo(0, .15);
    const eg = new THREE.ExtrudeGeometry(sh2, { depth: .36, bevelEnabled: false }); eg.applyMatrix4(mk(x + .18, 0, 0, -PI / 2)); put('stone', eg, col); }
}
// lattice door panels filling an opening of width w, height h, centred at local origin bottom, facing +z
function doors(w, h, n = 4, o = {}) {
  const pw = w / n; for (let i = 0; i < n; i++) { const g = box(pw - .03, h, .08); put('lattice', g, null, mk(-w / 2 + pw * (i + .5), h / 2, 0)); }
  put('wood', box(w, .1, .14), C.vermD, mk(0, h + .05, 0)); put('wood', box(w, .14, .16), C.vermD, mk(0, .07, 0));
}
// wall infill (plinth stone + red plaster) with a lattice window
function wall(w, h, o = {}) {
  put('stone', box(w, .9, .45), C.stoneD, mk(0, .45, 0));
  put('stone', box(w, h - .9, .3), o.col || C.wallR, mk(0, .9 + (h - .9) / 2, 0));
  if (o.win !== false && w > 1.6) { const ww = Math.min(w * .6, 2.2), wh = Math.min(h * .4, 1.4); put('lattice', box(ww, wh, .34), null, mk(0, 1.25 + wh / 2, 0)); put('wood', box(ww + .16, .1, .38), C.vermD, mk(0, 1.2, 0)); put('wood', box(ww + .16, .1, .38), C.vermD, mk(0, 1.3 + wh, 0)); }
}
// painted lintel between two column positions (local), at height y
function lintels(a, b, y, s = 1) {
  const A = new V3(a[0], 0, a[1]), B = new V3(b[0], 0, b[1]);
  const pb = (y0, h, w) => { const g = beamAB(new V3(A.x, y0, A.z), new V3(B.x, y0, B.z), w, h); put('paint', g); };
  pb(y - .25 * s, .5 * s, .3 * s); pb(y - .78 * s, .32 * s, .26 * s);
  put('wood', beamAB(new V3(A.x, y - .56 * s, A.z), new V3(B.x, y - .56 * s, B.z), .2 * s, .14 * s), C.vermD);
  put('wood', beamAB(new V3(A.x, y + .06 * s, A.z), new V3(B.x, y + .06 * s, B.z), .4 * s, .12 * s), C.green);
}
// sparrow braces at a column top, along direction (dx,dz)
const isFar = () => SITE === 'cliff' || SITE === 'summit' || SITE === 'lake' || SITE === 'far' || SITE === 'wheelsite';
function queti(x, z, y, ry, s = 1) {
  if (isFar()) { put('wood', box(.7, .35, .07), C.gold, mk(x, y - .17, z, ry, s).multiply(mk(.35, 0, 0))); return; }
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(.9, 0); sh.quadraticCurveTo(.5, -.1, .35, -.3); sh.quadraticCurveTo(.15, -.5, 0, -.55); sh.lineTo(0, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: .08, bevelEnabled: false, curveSegments: 5 }); g.translate(0, 0, -.04); put('wood', g, C.gold, mk(x, y, z, ry, s));
}
// hall: origin at floor centre, front +z. bx/bz bay widths. o.roof opts. returns info
function hall(o) {
  const bx = o.bx, bz = o.bz, ch = o.ch || 4, cr = o.cr || .24, s = o.s || 1, det = o.det ?? 1;
  const W2 = bx.reduce((a, b) => a + b, 0) / 2, D2 = bz.reduce((a, b) => a + b, 0) / 2;
  const xs = [-W2]; for (const b of bx) xs.push(xs[xs.length - 1] + b); const zs = [-D2]; for (const b of bz) zs.push(zs[zs.length - 1] + b);
  const ring = []; for (let i = 0; i < xs.length; i++) ring.push([xs[i], zs[0]]); for (let i = 1; i < zs.length; i++) ring.push([xs[xs.length - 1], zs[i]]); for (let i = xs.length - 2; i >= 0; i--) ring.push([xs[i], zs[zs.length - 1]]); for (let i = zs.length - 2; i > 0; i--) ring.push([xs[0], zs[i]]);
  const near = !!o.near;
  for (const p of ring) column(p[0], p[1], ch, cr, o.colCol, near ? 2 : 1);
  for (let i = 0; i < ring.length; i++) lintels(ring[i], ring[(i + 1) % ring.length], ch, s);
  for (const p of ring) { const corner = (Math.abs(p[0]) > W2 - .01) && (Math.abs(p[1]) > D2 - .01); if (corner) continue; const alongX = Math.abs(Math.abs(p[1]) - D2) < .01; queti(p[0], p[1], ch - .95 * s, alongX ? 0 : PI / 2, s * 0.8); queti(p[0], p[1], ch - .95 * s, alongX ? PI : -PI / 2, s * 0.8); }
  if (near) for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]) - cr * 2.2; const ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; put('lattice', box(L, .3 * s, .05), [1.6, 1.05, .35], mk(mx, ch - 1.12 * s, mz, ry)); put('metal', box(L, .03, .07), C.gold, mk(mx, ch - 1.29 * s, mz, ry)); }
  // bracket sets
  const dgS = o.dg || 0.8 * s, ytop = ch + .12 * s; DGLOD = near ? 2 : det >= 1 && (SITE === 'mid' || SITE === 'gate' || SITE === 'gate2') ? 1 : 0;
  if (det >= 0) {
    const sideSets = (a, b, nrm) => { const ry = Math.atan2(nrm[0], nrm[1]); const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const k = Math.max(1, Math.round(L / (1.6 * dgS))); for (let i = 1; i < k; i++) { const t = i / k; dougong(lerp(a[0], b[0], t), ytop, lerp(a[1], b[1], t), ry, dgS); } };
    for (let i = 0; i < xs.length - 1; i++) { sideSets([xs[i], zs[0]], [xs[i + 1], zs[0]], [0, -1]); sideSets([xs[i], D2], [xs[i + 1], D2], [0, 1]); }
    for (let i = 0; i < zs.length - 1; i++) { sideSets([-W2, zs[i]], [-W2, zs[i + 1]], [-1, 0]); sideSets([W2, zs[i]], [W2, zs[i + 1]], [1, 0]); }
    for (const p of ring) { const cx = Math.abs(p[0]) > W2 - .01, cz = Math.abs(p[1]) > D2 - .01;
      if (cx && cz) { const ry = Math.atan2(Math.sign(p[0]), Math.sign(p[1])); dougong(p[0], ytop, p[1], ry, dgS * 1.05); dougong(p[0], ytop, p[1], Math.sign(p[0]) > 0 ? PI / 2 : -PI / 2, dgS * .9); dougong(p[0], ytop, p[1], Math.sign(p[1]) > 0 ? 0 : PI, dgS * .9); }
      else dougong(p[0], ytop, p[1], cz ? (p[1] > 0 ? 0 : PI) : (p[0] > 0 ? PI / 2 : -PI / 2), dgS); }
  }
  const yP = ytop + dgS * 1.05; // outer purlin height
  // outer purlins (eave beams carried by bracket tips)
  const off = .7 * dgS; const pr = .13 * s;
  const R = [[-W2 - off, -D2 - off], [W2 + off, -D2 - off], [W2 + off, D2 + off], [-W2 - off, D2 + off]];
  for (let i = 0; i < 4; i++) { const a = R[i], b = R[(i + 1) % 4]; put('wood', rodAB(new V3(a[0], yP, a[1]), new V3(b[0], yP, b[1]), pr, 8), C.green); }
  // ceiling inside (dark)
  put('wood', box(W2 * 2 + 1.2, .1, D2 * 2 + 1.2), C.dark, mk(0, yP + .1, 0));
  // walls
  const fill = (side, a, b, kind) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) - cr * 2; const nrm = side; const ry = Math.atan2(nrm[0], nrm[1]); const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; const hh = ch - 1.0 * s;
    push(mx - nrm[0] * .05, 0, mz - nrm[1] * .05, ry); if (kind === 'doors') { doors(L, hh * .78, L > 3 ? 4 : 2); put('lattice', box(L, hh * .2, .08), null, mk(0, hh * .78 + .12 + hh * .1, 0)); }
    else if (kind === 'wall') wall(L, hh, { col: o.wallCol }); else if (kind === 'open') { put('lattice', box(L, .35, .05), null, mk(0, hh - .1, 0)); } pop(); };
  const sides = o.sides || { f: 'doors', b: 'wall', l: 'wall', r: 'wall' };
  for (let i = 0; i < xs.length - 1; i++) { fill([0, 1], [xs[i], D2], [xs[i + 1], D2], typeof sides.f === 'function' ? sides.f(i) : sides.f); fill([0, -1], [xs[i], -D2], [xs[i + 1], -D2], sides.b); }
  for (let i = 0; i < zs.length - 1; i++) { fill([-1, 0], [-W2, zs[i]], [-W2, zs[i + 1]], sides.l); fill([1, 0], [W2, zs[i]], [W2, zs[i + 1]], sides.r); }
  if (o.interior !== false) put('stone', box(W2 * 2 - .3, ch, D2 * 2 - .3), C.dark, mk(0, ch / 2, 0));
  { const c = wp(0, 0, 0); keep(c, Math.hypot(W2, D2) + (o.roof && o.roof.over || 1) * s + 1.2, c.y - .5, c.y + ch + 6); }
  // roof
  const ro = Object.assign({ over: 1.0, H: 0, P: .3, det, sc: s, near }, o.roof || {});
  const over = ro.over * s + off; const hw = W2 + over, hd = D2 + over;
  let r;
  const thick = (ro.thick || .22) * s;
  if (ro.type === 'pyr') { const D = Math.min(hw, hd); const Fd = d => ro.H * (.28 * (d / D) + .72 * Math.pow(d / D, 2.1)); const y0 = yP + pr + thick - Fd(over - off);
    r = roof(Object.assign({}, ro, { poly: [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]], y0, over })); }
  else { const D = Math.min(hw, hd); const Fd = d => ro.H * (.28 * (d / D) + .72 * Math.pow(d / D, 2.1)); const y0 = yP + pr + thick - Fd(over - off);
    r = roof(Object.assign({}, ro, { poly: [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]], y0, over, gable: ro.type === 'xieshan' ? (ro.gable || D * 0.42) : 0 })); }
  // lanterns under the front eave and chimes
  if (o.lanterns !== false) for (let i = 0; i < xs.length - 1; i++) { const x = (xs[i] + xs[i + 1]) / 2; lantern(wp(x, yP - .2, D2 + off), (o.lanS || 1) * s); if (o.lanBack) lantern(wp(x, yP - .2, -D2 - off), s); }
  return { W2, D2, yP, ytop, roof: r, hw, hd, xs, zs };
}

// ---------------------------------------------------------------- cloth (banners, flags)
const CLOTH = [];
// rectangle hanging from a horizontal top edge: top centre at local p, width w, length h, in plane facing ry
function banner(p, w, h, col, ry = 0, o = {}) {
  const nu = 3, nv = Math.max(6, Math.ceil(h / .3)); const pos = [], uvs = [], af = [], idx = []; const ph = K.hash(p.x * 3.1, p.z * 1.7);
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv; let x = (u - .5) * w, y = -v * h; if (o.tail && v > .85) x *= 1 - (v - .85) / .15 * .7; pos.push(x, y, 0); uvs.push(u, v * (o.vr || 1)); af.push(Math.pow(v, 1.2) * (o.flex || 1), ph); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute('aF', new THREE.Float32BufferAttribute(af, 2)); g.setIndex(idx); g.computeVertexNormals();
  K.tint(g, col[0], col[1], col[2]); g.applyMatrix4(XF.clone().multiply(mk(p.x, p.y, p.z, ry)));
  (BK[SITE].cloth || (BK[SITE].cloth = [])).push(g);
}
// flag attached to a vertical pole edge, extending along local +x
function flag(p, w, h, col, ry = 0) {
  const nu = 6, nv = 2, pos = [], uvs = [], af = [], idx = []; const ph = K.hash(p.x * 5.1, p.z * 2.3 + p.y);
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv; pos.push(u * w, -v * h * (1 - u * .35), 0); uvs.push(v, u * .5); af.push(u, ph); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute('aF', new THREE.Float32BufferAttribute(af, 2)); g.setIndex(idx); g.computeVertexNormals();
  K.tint(g, col[0], col[1], col[2]); g.applyMatrix4(XF.clone().multiply(mk(p.x, p.y, p.z, ry)));
  (BK[SITE].cloth || (BK[SITE].cloth = [])).push(g);
}
const FLAGC = [[0.55, 0.04, 0.02], [0.75, 0.45, 0.04], [0.04, 0.10, 0.45], [0.75, 0.72, 0.62], [0.05, 0.30, 0.10]];
function pennantPole(x, z, y, h, col) { put('wood', cyl(.06, .08, h, 6), C.dark, mk(x, y + h / 2, z)); put('metal', cyl(0, .1, .35, 6), C.gold, mk(x, y + h + .17, z)); put('wood', box(1.2, .06, .06), C.dark, mk(x, y + h - .3, z)); banner(new V3(x, y + h - .33, z), .9, h * .55, col, 0, { tail: true, vr: 1 }); }
// lantern string between two world points
function lanternLine(a, b, sg, n, s = .6) {
  const pts = sag(a, b, sg, 16); put('wood', sweep(pts, circ(.012, 4), {}), C.rope);
  for (let i = 1; i < n; i++) { const t = i / n; const p = new V3().lerpVectors(a, b, t); p.y -= sg * 4 * t * (1 - t); lantern(p, s); }
}

// ---------------------------------------------------------------- props
function bell(s = 1) { // bronze bell hanging from origin
  put('metal', lathe([[0, 0], [.95, -.05], [1.0, -.18], [.9, -.4], [.72, -1.0], [.62, -1.6], [.55, -1.9], [.3, -2.0], [0, -2.02]].map(p => [p[0] * s * .7, p[1] * s]), 24), C.bronze, mk(0, 0, 0, 0, 1, 1, 1, PI));
  put('metal', lathe([[0, 0], [.95, -.05], [1.0, -.18], [.9, -.4], [.72, -1.0], [.62, -1.6], [.55, -1.9], [.3, -2.0], [0, -2.02]].map(p => [p[0] * s * .7 * .96, p[1] * s]), 24), C.dark, mk(0, -.01, 0, 0, 1, 1, 1, PI));
  for (let k = 0; k < 3; k++) put('metal', cyl(.72 * s * (.88 - k * .05), .72 * s * (.88 - k * .05), .05 * s, 24, true), C.bronze, mk(0, -(.5 + k * .4) * s, 0));
  put('metal', new THREE.TorusGeometry(.15 * s, .05 * s, 6, 12), C.bronze, mk(0, .12 * s, 0));
  ARCH.bells.push(wp(0, -s, 0));
}
function drum(s = 1) { // big ceremonial drum on a stand, axis along local x
  put('wood', cyl(.75 * s, .75 * s, 1.1 * s, 24), C.verm, mk(0, 0, 0, 0, 1, 1, 1, 0, PI / 2));
  put('wood', cyl(.85 * s, .85 * s, .9 * s, 24), C.verm, mk(0, 0, 0, 0, 1, 1, 1, 0, PI / 2));
  for (const x of [-.56, .56]) put('wood', cyl(.8 * s, .8 * s, .02, 24), [.55, .45, .3], mk(x * s, 0, 0, 0, 1, 1, 1, 0, PI / 2));
  for (const x of [-.5, .5]) for (let k = 0; k < 18; k++) { const a = k / 18 * TAU; put('metal', sph(.03 * s, 4, 3), C.gold, mk(x * s, Math.cos(a) * .8 * s, Math.sin(a) * .8 * s)); }
  for (const z of [-.6, .6]) { put('wood', box(.12 * s, 2 * s, .12 * s), C.dark, mk(0, -.2 * s, z * s, 0, 1, 1, 1, z > 0 ? .25 : -.25)); }
}
function burner(s = 1) { // bronze incense burner (tripod censer with lid)
  put('metal', lathe([[0, .4], [.5, .42], [.62, .55], [.65, .75], [.55, .95], [.6, 1.0], [.4, 1.02], [0, 1.02]].map(p => [p[0] * s, p[1] * s]), 18), C.bronze);
  for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; put('metal', cyl(.05 * s, .08 * s, .5 * s, 6), C.bronze, mk(Math.cos(a) * .4 * s, .22 * s, Math.sin(a) * .4 * s)); }
  for (const x of [-1, 1]) put('metal', new THREE.TorusGeometry(.14 * s, .035 * s, 5, 10, PI), C.bronze, mk(x * .6 * s, 1.0 * s, 0, PI / 2));
  put('metal', lathe([[0, 1.5], [.12, 1.42], [.2, 1.3], [.48, 1.08], [.5, 1.02], [0, 1.02]].map(p => [p[0] * s, p[1] * s]), 14), C.bronze); put('metal', sph(.08 * s), C.gold, mk(0, 1.55 * s, 0));
  ARCH.smoke.push({ pos: wp(0, 1.6 * s, 0), s });
}
function bigBurner(s = 1) { // large bronze tripod censer: animal-foot legs, relief band, loop handles, pierced lid with a guardian lion
  const B = C.bronze;
  put('metal', lathe([[0, .55], [.62, .56], [.78, .66], [.86, .82], [.86, 1.1], [.8, 1.22], [.88, 1.27], [.9, 1.32], [.6, 1.34], [0, 1.34]].map(p => [p[0] * s, p[1] * s]), 28), B);
  for (let k = 0; k < 3; k++) put('metal', cyl(.875 * s, .875 * s, .035 * s, 28, true), C.gold, mk(0, (.86 + k * .1) * s, 0));
  for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; put('metal', box(.08 * s, .12 * s, .03 * s), B, mk(Math.cos(a) * .87 * s, .96 * s, Math.sin(a) * .87 * s, PI / 2 - a)); }
  for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + .5, c = Math.cos(a), sn = Math.sin(a);
    const leg = [new V3(c * .55, .7, sn * .55), new V3(c * .7, .45, sn * .7), new V3(c * .66, .2, sn * .66), new V3(c * .74, .04, sn * .74)].map(p => p.multiplyScalar(s));
    put('metal', sweep(leg, circ(.07 * s, 8), { scale: t => 1.2 - t * .3, closed: true }), B); put('metal', sph(.11 * s, 8, 6), B, mk(c * .78 * s, .06 * s, sn * .78 * s, 0, 1, .6, 1)); }
  for (const x of [-1, 1]) { put('metal', new THREE.TorusGeometry(.2 * s, .045 * s, 6, 14, PI), B, mk(x * .62 * s, 1.32 * s, 0, PI / 2)); }
  put('metal', lathe([[.62, 1.34], [.6, 1.42], [.48, 1.6], [.3, 1.75], [.14, 1.82], [0, 1.83]].map(p => [p[0] * s, p[1] * s]), 24), B);
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; put('metal', cyl(.025 * s, .025 * s, .3 * s, 5), C.gold, mk(Math.cos(a) * .5 * s, 1.52 * s, Math.sin(a) * .5 * s, 0, 1, 1, 1, Math.sin(a) * .5, -Math.cos(a) * .5)); }
  push(0, 1.8 * s, 0); put('metal', tbox(.22 * s, .18 * s, .32 * s, 1.1), C.gold); put('metal', sph(.11 * s, 8, 6), C.gold, mk(0, .28 * s, .12 * s)); put('metal', sph(.12 * s, 8, 6), C.gold, mk(0, .22 * s, .06 * s, 0, 1.2, .6, 1)); put('metal', sph(.05 * s, 6, 4), C.gold, mk(.06 * s, .1 * s, .17 * s)); pop();
  ARCH.smoke.push({ pos: wp(0, 1.75 * s, .35 * s), s: s * 1.4 });
}
function candle(x, z, y, h = .22) { put('glaze', cyl(.03, .032, h, 8), [.85, .8, .68], mk(x, y + h / 2, z)); put('flame', sph(.022, 6, 5), [.7, 1, 0], mk(x, y + h + .035, z, 0, 1, 2.2, 1)); ARCH.candles = (ARCH.candles || 0) + 1; if (ARCH.candles % 3 === 0) ARCH.fires.push(wp(x, y + h + .04, z)); }
function offeringTable(s = 1) { // low table: fruit on plates, candles, a small censer
  put('wood', box(1.8 * s, .07 * s, .8 * s), C.verm, mk(0, .62 * s, 0)); put('metal', box(1.82 * s, .02, .82 * s), C.gold, mk(0, .585 * s, 0));
  for (const [x, z] of [[-.8, -.32], [.8, -.32], [.8, .32], [-.8, .32]]) { put('wood', box(.09 * s, .58 * s, .09 * s), C.vermD, mk(x * s, .29 * s, z * s)); put('wood', sph(.07 * s, 6, 4), C.vermD, mk(x * s, .02, z * s)); }
  put('wood', box(1.7 * s, .14 * s, .03), C.verm, mk(0, .52 * s, .38 * s)); put('lattice', box(1.4 * s, .1 * s, .01), [1.6, 1.05, .35], mk(0, .52 * s, .4 * s));
  const r = K.rng(77); const fruitC = [[.75, .25, .02], [.7, .05, .02], [.85, .5, .1], [.55, .6, .1]];
  for (const px of [-.55, .55]) { put('glaze', lathe([[0, 0], [.08, 0], [.2, .04], [.24, .07], [0, .07]], 16), [.75, .78, .72], mk(px * s, .655 * s, 0));
    for (let k = 0; k < 7; k++) { const a = k / 6 * TAU, rr = k ? .11 : 0, h = k ? 0 : .09; put('glaze', sph(.065 * s, 10, 8), fruitC[(k + (px > 0 ? 2 : 0)) % 4], mk((px + Math.cos(a) * rr) * s, (.75 + h) * s, Math.sin(a) * rr * s)); } }
  push(0, .655 * s, 0); burner(.22 * s); pop();
  for (const x of [-.85, -.25, .25, .85]) candle(x * s, -.25 * s, .655 * s, .2 + K.hash(x * 9, 3) * .1);
}
function pot(r = .45, h = .5, col = [.18, .32, .45]) { // glazed planter on feet; the plant inside belongs to flora
  put('glaze', lathe([[0, .04], [r * .7, .04], [r * .9, .1], [r, h * .55], [r * .96, h * .88], [r * 1.08, h * .93], [r * 1.08, h], [r * .92, h], [r * .92, h * .7], [0, h * .7]], 20), col);
  put('glaze', cyl(r * 1.0, r * 1.0, .03, 20, true), [.8, .6, .2], mk(0, h * .78, 0));
  for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; put('glaze', sph(.06, 6, 4), col, mk(Math.cos(a) * r * .7, .04, Math.sin(a) * r * .7)); }
  put('stone', cyl(r * .9, r * .9, .02, 16), [.12, .09, .06], mk(0, h * .96, 0));
  (ARCH.pots || (ARCH.pots = [])).push({ pos: wp(0, h * .97, 0), r: r * .9 });
}
function drumStand(s = 1) { // ceremonial drum in a lacquered A-frame stand
  push(0, 1.3 * s, 0); drum(s * .9); pop();
  for (const sx of [-1, 1]) { for (const sz of [-1, 1]) put('wood', beamAB(new V3(sx * .62 * s, 0, sz * .7 * s), new V3(sx * .62 * s, 2.1 * s, 0), .1 * s, .1 * s), C.verm);
    put('wood', box(.1 * s, .1 * s, 1.5 * s), C.vermD, mk(sx * .62 * s, .5 * s, 0)); put('metal', sph(.08 * s, 8, 6), C.gold, mk(sx * .62 * s, 2.18 * s, 0)); }
  put('wood', box(1.4 * s, .1 * s, .1 * s), C.verm, mk(0, 2.1 * s, 0));
  for (const sx of [-.2, .2]) put('wood', cyl(.025, .02, .55, 6), C.wood, mk(sx * s, .95 * s, .55 * s, 0, 1, 1, 1, .3));
}
function darchor(h, n, R, seed) { // prayer-flag bundle: a tall pole with strings of five-colour flags fanning to the ground
  put('wood', cyl(.07, .1, h, 8), C.dark, mk(0, h / 2, 0)); put('metal', lathe([[0, 0], [.1, 0], [.12, .1], [.05, .3], [0, .5]], 10), C.gold, mk(0, h, 0));
  put('stone', cyl(.4, .5, .3, 10), C.stoneD, mk(0, .15, 0));
  for (let k = 0; k < n; k++) { const a = k / n * TAU + seed, top = new V3(0, h - .3, 0), bot = new V3(Math.cos(a) * R, .05, Math.sin(a) * R);
    const pts = sag(top, bot, .5, 14); put('wood', sweep(pts, circ(.008, 3), {}), C.rope); put('wood', box(.08, .3, .08), C.wood, mk(bot.x, .1, bot.z));
    const ry = Math.atan2(-(bot.z - top.z), bot.x - top.x);
    for (let i = 1; i < 14; i++) { const p = pts[i]; flag(new V3(p.x, p.y - .02, p.z), .32, .28, FLAGC5[(i + k) % 5], ry); } }
}
const FLAGC5 = [[0.04, 0.12, 0.55], [0.8, 0.78, 0.7], [0.62, 0.05, 0.03], [0.05, 0.38, 0.12], [0.85, 0.62, 0.05]];
function stoneLantern(s = 1) {
  put('stone', box(.7 * s, .25 * s, .7 * s), C.stoneD, mk(0, .12 * s, 0)); put('stone', cyl(.14 * s, .18 * s, 1.0 * s, 8), C.stoneD, mk(0, .75 * s, 0));
  put('stone', box(.6 * s, .14 * s, .6 * s), C.stoneD, mk(0, 1.3 * s, 0));
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) put('stone', box(.1 * s, .45 * s, .1 * s), C.stoneD, mk(x * .2 * s, 1.6 * s, z * .2 * s));
  put('flame', box(.28 * s, .3 * s, .28 * s), [.02, .75, 0], mk(0, 1.58 * s, 0));
  put('stone', cyl(.02 * s, .55 * s, .35 * s, 4), C.stoneD, mk(0, 1.98 * s, 0, PI / 4)); put('stone', sph(.09 * s, 6, 5), C.stoneD, mk(0, 2.2 * s, 0));
  ARCH.fires.push(wp(0, 1.58 * s, 0));
}
function lion(s = 1, ry = 0, det = 0) { // seated guardian lion on a carved plinth (faces local +z)
  push(0, 0, 0, ry);
  const St = [1.0, .98, .93], sp = (r, x, y, z, sx = 1, sy = 1, sz = 1, a = isFar() ? 6 : 12, b = isFar() ? 4 : 9) => put('stoneU', sph(r * s, a, b), St, mk(x * s, y * s, z * s, 0, sx, sy, sz));
  put('stone', box(1.1 * s, .14 * s, 1.5 * s), C.stoneD, mk(0, .07 * s, 0)); put(det ? 'relief' : 'stone', box(1.0 * s, .7 * s, 1.4 * s), [.95, .93, .88], mk(0, .49 * s, 0)); put('stone', box(1.1 * s, .12 * s, 1.5 * s), C.stoneD, mk(0, .9 * s, 0));
  const y0 = .96;
  sp(.42, 0, y0 + .32, -.28, 1.05, .85, 1.25);                        // haunches
  sp(.36, 0, y0 + .75, -.02, 1., 1.25, .9);                           // chest
  for (const x of [-1, 1]) { put('stone', cyl(.1 * s, .12 * s, .7 * s, 8), St, mk(x * .2 * s, (y0 + .33) * s, .32 * s, 0, 1, 1, 1, .12)); sp(.13, x * .2, y0 + .04, .4, 1.1, .6, 1.3); // forelegs + paws
    sp(.17, x * .33, y0 + .14, -.12, 1, .7, 1.5); }                       // hind paws
  sp(.17, -.12, y0 + .12, .52);                                         // ball under the left paw
  sp(.34, 0, y0 + 1.28, .12, 1.05, 1., .95);                            // head
  sp(.2, 0, y0 + 1.15, .36, 1.3, .8, 1.);                               // muzzle
  for (const x of [-1, 1]) { sp(.07, x * .14, y0 + 1.42, .38); put('stone', sph(.035 * s, 5, 4), C.dark, mk(x * .14 * s, (y0 + 1.42) * s, .44 * s)); sp(.08, x * .3, y0 + 1.55, .05); }
  for (let k = 0; k < 13; k++) { const a = k / 12 * PI - PI / 2; sp(.1, Math.sin(a) * .4, y0 + 1.25 + Math.cos(a) * .36, -.05); sp(.09, Math.sin(a) * .36, y0 + 1.0 + Math.cos(a) * .3, -.15); }   // mane curls
  for (let k = 0; k < 5; k++) sp(.07, (k - 2) * .09, y0 + .98, .3);      // collar bells
  sp(.12, 0, y0 + .45, -.72, 1, 1, 1);                                   // tail curl
  pop();
}
function stupa(s = 1) {
  put('stone', box(1.6 * s, .4 * s, 1.6 * s), C.stoneD, mk(0, .2 * s, 0)); put('stone', box(1.3 * s, .4 * s, 1.3 * s), C.stone, mk(0, .6 * s, 0));
  put('stone', lathe([[0, 0], [.6, 0], [.68, .2], [.7, .5], [.62, .85], [.4, 1.05], [.2, 1.1], [0, 1.1]].map(p => [p[0] * s, p[1] * s]), 14), [.92, .9, .86], mk(0, .8 * s, 0));
  put('stone', box(.5 * s, .2 * s, .5 * s), C.stoneD, mk(0, 2.0 * s, 0));
  for (let k = 0; k < 5; k++) put('stone', cyl(.22 * s * (1 - k * .14), .24 * s * (1 - k * .14), .14 * s, 10), C.stoneD, mk(0, (2.2 + k * .2) * s, 0));
  put('metal', sph(.1 * s), C.gold, mk(0, 3.25 * s, 0));
}
function brazier(s = 1) { // bronze fire bowl on a tripod over a stone plinth, burning (dim by day, bright at dusk)
  put('stone', box(1.0 * s, .3 * s, 1.0 * s), C.stoneD, mk(0, .15 * s, 0));
  for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; put('metal', beamAB(new V3(Math.cos(a) * .42 * s, .3 * s, Math.sin(a) * .42 * s), new V3(Math.cos(a) * .22 * s, 1.0 * s, Math.sin(a) * .22 * s), .07 * s, .07 * s), C.bronze); }
  put('metal', lathe([[0, 0], [.2, 0], [.42, .12], [.55, .3], [.6, .34], [.5, .34], [.4, .2], [0, .18]].map(p => [p[0] * s, p[1] * s]), 18), C.bronze, mk(0, .95 * s, 0));
  put('metal', cyl(.6 * s, .6 * s, .04 * s, 18, true), C.gold, mk(0, 1.27 * s, 0));
  put('stone', cyl(.42 * s, .42 * s, .04, 12), [.15, .06, .03], mk(0, 1.2 * s, 0));
  for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + .3, h = (.55 + K.hash(k, s * 7) * .35) * s;
    put('flame', lathe([[0, 0], [.13, .05], [.16, .2], [.1, .45], [.03, .75], [0, 1]].map(p => [p[0] * s * 1.4, p[1] * h]), 7), [.35, 1, 0], mk(Math.cos(a) * .14 * s, 1.21 * s, Math.sin(a) * .14 * s, a)); }
  put('flame', lathe([[0, 0], [.2, .06], [.22, .25], [.12, .6], [.04, .95], [0, 1.15]].map(p => [p[0] * s * 1.4, p[1] * s]), 8), [.35, 1, 0], mk(0, 1.21 * s, 0));
  const fp = wp(0, 1.6 * s, 0); ARCH.fires.push(fp); LIGHTX.push([fp, 3.0 * s]); ARCH.smoke.push({ pos: wp(0, 2.3 * s, 0), s: s * .8, kind: 'brazier' });
}
function candleRow(n, w, y0 = 0) { put('wood', box(w + .2, .06, .3), C.vermD, mk(0, y0 + .03, 0)); put('wood', box(w + .2, .06, .25), C.vermD, mk(0, y0 + .2, -.1)); for (let i = 0; i < n; i++) { const x = -w / 2 + w * i / (n - 1); candle(x, i % 2 ? -.1 : .06, y0 + (i % 2 ? .23 : .06), .12 + K.hash(i, n) * .1); } }
function table(s = 1) { put('wood', box(1.6 * s, .08 * s, .7 * s), C.verm, mk(0, .9 * s, 0)); for (const [x, z] of [[-.7, -.28], [.7, -.28], [.7, .28], [-.7, .28]]) put('wood', box(.08 * s, .9 * s, .08 * s), C.vermD, mk(x * s, .45 * s, z * s)); put('wood', box(1.5 * s, .2 * s, .04), C.gold, mk(0, .78 * s, .3 * s));
  for (let k = 0; k < 3; k++) put('metal', lathe([[0, 0], [.12, 0], [.14, .08], [.1, .14], [0, .14]], 10), k === 1 ? C.bronze : C.gold, mk((k - 1) * .45 * s, .94 * s, 0));
  put('stone', sph(.08, 6, 5), [1.1, .7, .2], mk(-.45 * s, 1.1 * s, 0)); put('stone', sph(.08, 6, 5), [1.2, .5, .1], mk(.45 * s, 1.1 * s, 0)); }
function bonsai(s = 1, seed = 1) {
  const r = K.rng(seed);
  put('stone', lathe([[0, 0], [.32, 0], [.4, .3], [.42, .34], [0, .34]], 10), [.45, .55, .62], mk(0, 0, 0, 0, s));
  const tr = [new V3(0, .3 * s, 0)]; let p = tr[0].clone(); for (let i = 0; i < 4; i++) { p = p.clone().add(new V3((r() - .5) * .35 * s, .28 * s, (r() - .5) * .35 * s)); tr.push(p); }
  put('wood', sweep(tr, circ(.05 * s, 5), { scale: t => 1 - t * .6 }), C.wood);
  for (let i = 0; i < 4; i++) { const c = tr[2 + (i % 3)].clone().add(new V3((r() - .5) * .45 * s, (r() * .08) * s, (r() - .5) * .45 * s)); for (let k = 0; k < 5; k++) { const q = c.clone().add(new V3((r() - .5) * .22 * s, (r() - .3) * .08 * s, (r() - .5) * .22 * s)); put('stone', new THREE.IcosahedronGeometry(.09 * s, 0), [.035, .07, .02], mk(q.x, q.y, q.z, r() * 3, 1, .75, 1, r() * 3)); } }
}
function prayerWheels(n, sp, s = 1) { // row along local x; returns positions (wheels are instanced)
  put('wood', box(n * sp + .4, .1, .4), C.vermD, mk((n - 1) * sp / 2, 1.85 * s, 0)); put('wood', box(n * sp + .4, .1, .4), C.vermD, mk((n - 1) * sp / 2, .15 * s, 0));
  for (let i = 0; i < n; i++) WHEELS.push(wp(i * sp, .25 * s, 0));
}
const WHEELS = [];

// ---------------------------------------------------------------- rock queries
const T = W.temple;
const thOf = (x, z, s = T) => Math.atan2(z - s.z, x - s.x);
const rockR = (y, th, s = T) => W.spireR(s, Math.max(0, y), th);
const onRock = (th, y, off, s = T) => { const r = rockR(y, th, s) + off; return new V3(s.x + Math.cos(th) * r, y, s.z + Math.sin(th) * r); };
// timber cantilever beams + posts fixing a floor polygon area to the cliff below. floor rectangle in local frame; checks rock in world
function stiltsUnder(hw, hd, y0, drop = 14, sp = 1.8) {
  for (let x = -hw; x <= hw + 1e-3; x += (2 * hw) / Math.max(1, Math.round(2 * hw / sp))) {
    // cantilever beam: runs from the front (local +z) back into the rock (local -z)
    put('wood', box(.24, .3, hd * 2 + 3), C.wood, mk(x, y0 - .35, -1.5));
    // long post from the front edge down until it meets rock
    const top = wp(x, y0 - .5, hd - .2); let yb = null; for (let y = top.y - 1; y > top.y - drop; y -= .5) { if (W.inSpire(top.x, y, top.z, .3)) { yb = y - .5; break; } }
    if (yb !== null) { const L = top.y - yb; put('wood', cyl(.12, .14, L, 8), C.wood, mk(x, y0 - .5 - L / 2, hd - .2));
      const bL = Math.min(L * .7, 6); put('wood', beamAB(new V3(x, y0 - .5 - bL * .8, hd - .2), new V3(x, y0 - .6, -hd * .2), .14, .14), C.wood); }
    else { // raking strut from the front edge down into the cliff, with a knee brace
      put('wood', beamAB(new V3(x, y0 - .45, hd - .2), new V3(x, y0 - 5.5, -hd - 1.5), .18, .18), C.wood);
      put('wood', beamAB(new V3(x, y0 - 2.6, (hd - .2) * .2 + (-hd - 1.5) * .8 + 1.8), new V3(x, y0 - .45, -hd * .3), .12, .12), C.wood); }
  }
  put('wood', box(hw * 2 + .4, .25, .3), C.wood, mk(0, y0 - .5, hd - .2));
}

// ---------------------------------------------------------------- SITES
const KEYCAM = new V3(-58, 66.4, 184);
function hull(pts) { pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = [];
  for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of pts.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1)); }
const GP = { C: [-59.25, 176.7], ry: -0.2, bx: [1.5, 2.8, 1.5], bz: [2.7] };
function siteGate() {
  SITE = 'gate';
  const yT = 64.75;  // terrace top (camera eye 1.65 m above)
  const W2 = GP.bx.reduce((a, b) => a + b) / 2, D2 = GP.bz[0] / 2, f = [Math.sin(GP.ry), Math.cos(GP.ry)], r = [Math.cos(GP.ry), -Math.sin(GP.ry)];
  const pc = [GP.C[0] - W2 * r[0] - D2 * f[0], GP.C[1] - W2 * r[1] - D2 * f[1]];
  const foot = []; for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const lx = sx * (W2 + 1.1), lz = sz * (D2 + 1.1); foot.push([pc[0] + lx * r[0] + lz * f[0], pc[1] + lx * r[1] + lz * f[1]]); }
  const poly = hull(foot.concat([[-70.5, 186.5], [-63, 192.5], [-53, 190], [-50.4, 185.6]]));
  // stairwell notch down to the rope bridge deck at bridgeA
  const BA = S.bridgeA, bd = new V3(S.bridgeB.x - BA.x, 0, S.bridgeB.z - BA.z).normalize(), sd = new V3(-bd.z, 0, bd.x);
  const rayEdge = (ox, oz, dx, dz) => { let best = null; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; const ex = q[0] - p[0], ez = q[1] - p[1]; const den = dx * ez - dz * ex; if (Math.abs(den) < 1e-9) continue;
      const t = ((p[0] - ox) * ez - (p[1] - oz) * ex) / den, u = ((p[0] - ox) * dz - (p[1] - oz) * dx) / den; if (t > 0 && u >= 0 && u <= 1 && (!best || t < best.t)) best = { t, i, x: ox + dx * t, z: oz + dz * t }; } return best; };
  const RUN = 4.9, WS = 1.2; const S0 = new V3(BA.x - bd.x * RUN, yT, BA.z - bd.z * RUN);
  { const el = rayEdge(BA.x + sd.x * WS, BA.z + sd.z * WS, -bd.x, -bd.z), er = rayEdge(BA.x - sd.x * WS, BA.z - sd.z * WS, -bd.x, -bd.z);
    if (el && er && el.i === er.i) { const i = el.i, p = poly[i], q = poly[(i + 1) % poly.length]; const dl = (el.x - p[0]) ** 2 + (el.z - p[1]) ** 2, dr = (er.x - p[0]) ** 2 + (er.z - p[1]) ** 2;
      const a = dl < dr ? [el, 1] : [er, -1], b = dl < dr ? [er, -1] : [el, 1];
      poly.splice(i + 1, 0, [a[0].x, a[0].z], [S0.x + sd.x * WS * a[1], S0.z + sd.z * WS * a[1]], [S0.x + sd.x * WS * b[1], S0.z + sd.z * WS * b[1]], [b[0].x, b[0].z]); } }
  { const sh = new THREE.Shape(); poly.forEach((p, i) => i ? sh.lineTo(p[0], -p[1]) : sh.moveTo(p[0], -p[1]));
    const g = new THREE.ExtrudeGeometry(sh, { depth: 12, bevelEnabled: false }); g.rotateX(-PI / 2); g.translate(0, yT - 12, 0); put('stone', g, C.stone);
    const pts = poly.concat([poly[0]]).map(p => new V3(p[0], yT, p[1]));
    put('stone', sweep(pts, [[-.25, -.34], [.2, -.34], [.2, .03], [-.25, .03]], { closed: true, vs: .25 }), C.stoneD);
    put('stone', sweep(pts.map(p => p.clone().add(new V3(0, -2.6, 0))), [[-.1, -.5], [.35, -.5], [.35, .0], [-.1, .0]], { closed: true, vs: .25 }), C.stoneD);
    // stepped corbels under the coping
    let cxm = 0, czm = 0; for (const p of poly) { cxm += p[0] / poly.length; czm += p[1] / poly.length; }
    for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const nC = Math.floor(L / 1.5);
      let nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L; if ((a[0] - cxm) * nx + (a[1] - czm) * nz < 0) { nx = -nx; nz = -nz; }
      const ry = Math.atan2(nx, nz);
      for (let k = 1; k < nC; k++) { const t = k / nC, x = lerp(a[0], b[0], t), z = lerp(a[1], b[1], t);
        put('stone', box(.42, .5, .55), C.stoneD, mk(x + nx * .1, yT - .62, z + nz * .1, ry)); put('stone', box(.38, .4, .35), C.stoneD, mk(x + nx * .05, yT - 1.05, z + nz * .05, ry)); } }
  }
  for (const p of poly) keep(new V3((p[0] * 2 + -58) / 3, 0, (p[1] * 2 + 184) / 3), 6, yT - 1, yT + 3); keep(new V3(-58, 0, 184), 7, yT - 1, yT + 3);
  // low parapet along the rim facing the view (top ~ 0.8 m) and a full balustrade elsewhere
  { let cx = 0, cz = 0; for (const p of poly) { cx += p[0] / poly.length; cz += p[1] / poly.length; }
    const ins = poly.map(p => { const dx = cx - p[0], dz = cz - p[1], L = Math.hypot(dx, dz); return [p[0] + dx / L * .3, p[1] + dz / L * .3]; });
    const skip = (x, z) => Math.hypot(x - pc[0], z - pc[1]) < W2 + 2.2 || Math.hypot(x - (S0.x + BA.x) / 2, z - (S0.z + BA.z) / 2) < 3.0;
    for (let i = 0; i < ins.length; i++) { const a = ins[i], b = ins[(i + 1) % ins.length]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const n = Math.max(1, Math.round(L / 1.55));
      let run = []; const flush = () => { if (run.length > 1) balustrade(run, yT, { det: 3, sp: 1.75, h: .72 }); run = []; };
      for (let k = 0; k <= n; k++) { const x = lerp(a[0], b[0], k / n), z = lerp(a[1], b[1], k / n); if (skip(x, z)) flush(); else run.push([x, z]); } flush(); }
  }
  // ---- paving with a carved medallion (own material), drainage border
  { const sh = new THREE.Shape(); poly.forEach((p, i) => i ? sh.lineTo(p[0], -p[1]) : sh.moveTo(p[0], -p[1]));
    const g = new THREE.ShapeGeometry(sh); g.rotateX(-PI / 2); g.translate(0, yT + .015, 0); put('pave', g, [1.0, .93, .82]);
    MAT.pave.userData.uniforms.uMed.value.set(GMED[0], GMED[1], 1.7); }
  ARCH.gateTerrace = { poly: poly.map(p => [+p[0].toFixed(2), +p[1].toFixed(2)]), y: yT };
  // ---- the gate pavilion: SE corner column enters the left edge of the key frame
  push(pc[0], yT, pc[1], GP.ry);
  put('stone', box(W2 * 2 + 1.5, .3, D2 * 2 + 1.5), C.stoneD, mk(0, .15, 0)); put('relief', box(W2 * 2 + 1.52, .2, D2 * 2 + 1.52), [.95, .93, .88], mk(0, .15, 0));
  push(0, .3, 0);
  hall({ near: true, bx: GP.bx, bz: GP.bz, ch: 3.05, cr: .19, det: 2, s: .8, sides: { f: 'open', b: i => i === 1 ? 'open' : 'doors', l: 'doors', r: 'open' },
    roof: { type: 'xieshan', H: 2.3, over: 1.15, lift: 0.7, flare: 0.45, P: .25, det: 2, tipLen: 0.85, ridge: .55, cw: 1.15, beasts: 4, lips: true }, lanS: .95, interior: false, lanBack: true });
  put('wood', box(2.7, 2.4, .12), C.verm, mk(0, 1.2, -D2));
  for (let rr = 0; rr < 5; rr++) for (let c = 0; c < 9; c++) put('metal', sph(.032, 6, 4), C.gold, mk(-1.15 + c * .29, .45 + rr * .42, -D2 + .07));
  for (const x of [-.12, .12]) { put('metal', new THREE.TorusGeometry(.09, .015, 5, 12), C.gold, mk(x, 1.25, -D2 + .1)); put('metal', cyl(.07, .07, .03, 10), C.gold, mk(x, 1.36, -D2 + .08, 0, 1, 1, 1, PI / 2)); }
  put('wood', box(1.5, .62, .1), C.blue, mk(0, 2.35, D2 + .05)); put('paint', box(1.3, .44, .02), null, mk(0, 2.35, D2 + .11)); put('metal', box(1.6, .05, .12), C.gold, mk(0, 2.68, D2 + .05)); put('metal', box(1.6, .05, .12), C.gold, mk(0, 2.02, D2 + .05));
  push(W2 - .05, 0, 0); balustrade([[0, -D2 + .25], [0, D2 - .25]], .0, { mat: 'wood', col: C.vermD, h: .85, det: 1 }); pop();
  // a row of red silk lanterns along both visible eaves + one at the corner, and a bronze bell under the corner
  for (let i = 0; i < 4; i++) lantern(wp(-W2 + .4 + i * (2 * W2 - .8) / 3, 3.55, D2 + .62), .85);
  for (let i = 0; i < 3; i++) lantern(wp(W2 + .62, 3.55, -D2 + .3 + i * (2 * D2 - .6) / 2), .85);
  lantern(wp(W2 + .62, 3.75, D2 + .62), 1.05);
  push(W2 + 1.1, 3.95, D2 + 1.1); put('wood', box(.06, .25, .06), C.dark, mk(0, .1, 0)); bell(.22); pop();
  pop(); pop();
  // ---- bridgehead: stair to the deck, guardian lions, ceremonial gate, banners, prayer-flag bundles
  push(S0.x, yT, S0.z, Math.atan2(bd.x, bd.z)); stairs(WS * 2 - .1, yT - 62.05, RUN, { col: C.stoneD, cheek: false }); pop();
  for (const sg of [-1, 1]) { const p = S0.clone().addScaledVector(bd, -3.4).addScaledVector(sd, sg * 2.0); push(p.x, yT, p.z); brazier(.75); pop(); }
  for (const sg of [-1, 1]) { const p = S0.clone().addScaledVector(sd, sg * (WS + .9)).addScaledVector(bd, -.4); push(p.x, yT, p.z, Math.atan2(bd.x, bd.z)); lion(.62, 0, 1); pop(); }
  { const m = S0.clone().addScaledVector(bd, -1.6); pennantPole(m.x + sd.x * 2.6, m.z + sd.z * 2.6, yT, 7.5, FLAGC[0]); pennantPole(m.x - sd.x * 2.6, m.z - sd.z * 2.6, yT, 7.5, FLAGC[1]); }
  // ---- terrace furniture
  for (const [x, z, sc] of GPROPS.lanterns) { push(x, yT, z); stoneLantern(sc); pop(); }
  push(GPROPS.burner[0], yT, GPROPS.burner[1]); bigBurner(.9); pop();
  push(GPROPS.table[0], yT, GPROPS.table[1], GPROPS.table[2]); offeringTable(.9); push(0, 0, .75); candleRow(9, 1.6, 0); pop(); pop();
  push(GPROPS.drum[0], yT, GPROPS.drum[1], GPROPS.drum[2]); drumStand(.8); pop();
  for (const [x, z, r, h, c] of GPROPS.pots) { push(x, yT, z); pot(r, h, c); pop(); }
  for (const [x, z, sd2] of GPROPS.darchor) { push(x, yT, z); darchor(6.5, 6, 3.2, sd2); pop(); }
}
// gate terrace layout (world x, z): medallion centre, props
const GMED = [-56.2, 182.0];
const GPROPS = {
  lanterns: [[-52.3, 187.6, 1.0], [-61.8, 189.6, 1.0]], burner: [-60.6, 186.6], table: [-62.2, 181.4, .55], drum: [-67.6, 186.4, .9],
  pots: [[-53.2, 179.4, .42, .5, [.16, .32, .42]], [-57.2, 186.9, .5, .55, [.52, .62, .5]], [-54.4, 189.4, .4, .45, [.16, .32, .42]], [-64.6, 190.0, .45, .5, [.52, .62, .5]]],
  darchor: [[-66.4, 191.2, .3]],
};
function hullEdge(poly, a, b) { // sub-polyline of poly between the vertices nearest to a and b (forward order)
  const nearest = q => { let bi = 0, bd = 1e9; poly.forEach((p, i) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < bd) { bd = d; bi = i; } }); return bi; };
  const ia = nearest(a), ib = nearest(b), o = []; let i = ia; for (let g = 0; g < poly.length + 1; g++) { o.push(poly[i]); if (i === ib) break; i = (i + 1) % poly.length; }
  if (o.length > poly.length / 2 + 1) { o.length = 0; i = ia; for (let g = 0; g < poly.length + 1; g++) { o.push(poly[i]); if (i === ib) break; i = (i - 1 + poly.length) % poly.length; } }
  const sh = .25; let cx = 0, cz = 0; for (const p of poly) { cx += p[0] / poly.length; cz += p[1] / poly.length; }
  return o.map(p => { const dx = cx - p[0], dz = cz - p[1], L = Math.hypot(dx, dz); return [p[0] + dx / L * sh, p[1] + dz / L * sh]; });
}

function midTerrace() {
  SITE = 'mid';
  const M = S.mid, y = M.y; // floor
  // platform from the rock face out to z = 52, x -14..22 ; built on corbels + struts
  const x0 = -14, x1 = 22, zf = 52.5;
  let zb = 99, zx = -99; for (let x = x0; x <= x1; x += 1) for (const yy of [y, y + 4, y + 9]) { let z = 0; while (W.inSpire(x, yy, z, 0) && z < 60) z += .25; zb = Math.min(zb, z); zx = Math.max(zx, z); }
  const zBack = zx - 1.5; const dep = zf - zBack;
  put('stone', box(x1 - x0, 2.2, zx - zb + 2), C.stone, mk((x0 + x1) / 2, y - 1.1, (zb + zx) / 2 - 1));
  push((x0 + x1) / 2, y, (zBack + zf) / 2);
  const hw = (x1 - x0) / 2, hd = dep / 2; for (let x = x0 + 3; x < x1; x += 5) for (let z = zBack + 3; z < zf; z += 5) keep(new V3(x, 0, z), 3.6, y - 1, y + 12);
  put('stone', box(hw * 2, 2.2, hd * 2), C.stone, mk(0, -1.1, 0));
  put('stone', box(hw * 2 + .4, .3, hd * 2 + .4), C.stoneD, mk(0, -.15, .0));
  // massive corbels under the front, stepping into the rock
  put('stone', box(hw * 2 + .2, .5, .5), C.stoneD, mk(0, -2.45, hd - .1));
  for (let x = -hw + .6; x <= hw - .5; x += 1.2) { put('stone', box(.5, .45, .55), C.stoneD, mk(x, -2.9, hd - .2)); put('stone', box(.4, .4, .35), C.stoneD, mk(x, -3.3, hd - .3)); }
  for (let x = -hw + 1.5; x <= hw - 1.4 + 1e-3; x += 3.6) {
    const sh = new THREE.Shape(); sh.moveTo(hd, -2.2); sh.lineTo(hd - .2, -3.2); sh.quadraticCurveTo(hd - 2.5, -6.5, -hd, -11); sh.lineTo(-hd, -2.2); sh.lineTo(hd, -2.2);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 1.2, bevelEnabled: false, curveSegments: 6 }); g.applyMatrix4(mk(x + .6, 0, 0, -PI / 2)); put('stone', g, C.stoneD);
    put('wood', beamAB(new V3(x + 1.8, -2.4, hd - .6), new V3(x + 1.8, -13, -hd + 1), .32, .32), C.wood); put('wood', beamAB(new V3(x - .6, -2.4, hd - .6), new V3(x - .6, -13, -hd + 1), .32, .32), C.wood); }
  // paving top: front balustrade with lanterns
  balustrade([[-hw + .2, hd - .3], [-1.5, hd - .3]], 0, { det: 1 }); balustrade([[2.5, hd - .3], [hw - .2, hd - .3]], 0, { det: 1 });
  balustrade([[-hw + .2, -hd + 2], [-hw + .2, hd - .3]], 0, {}); balustrade([[hw - .2, hd - .3], [hw - .2, -hd + 2]], 0, {});
  for (let x = -hw + 1.8; x < hw; x += 3.4) { put('stone', box(.25, 1.6, .25), C.stoneD, mk(x, .8, hd - .3)); put('wood', box(.7, .08, .08), C.dark, mk(x, 1.6, hd - .1)); lantern(wp(x, 1.55, hd + .2), .7); }
  // main two-storey hall against the cliff
  push(1, 0, -hd + 6.6);
  put('stone', box(17, .9, 10.5), C.stoneD, mk(0, .45, 0)); push(-0, .9, 5.25); stairs(4, .9, 1.6, {}); pop();
  push(0, .9, 0);
  const h1 = hall({ bx: [3.0, 3.6, 3.0], bz: [2.6, 3.0], ch: 4.2, cr: .26, det: 2, s: .95, sides: { f: 'doors', b: 'wall', l: 'wall', r: 'wall' },
    roof: { type: 'hip', H: 3.2, over: 1.3, lift: .55, flare: .4, P: .28, det: 2, dTop: 2.0, tipLen: .7 }, lanS: 1.1 });
  // upper storey
  const yU = h1.yP + 0.9; push(0, yU, 0);
  put('wood', box(h1.W2 * 2 + 1.4, .25, h1.D2 * 2 + 1.4), C.vermD, mk(0, -.12, 0));
  balustrade([[-h1.W2 - .6, h1.D2 + .6], [h1.W2 + .6, h1.D2 + .6], [h1.W2 + .6, -h1.D2 - .6], [-h1.W2 - .6, -h1.D2 - .6], [-h1.W2 - .6, h1.D2 + .6]], 0, { mat: 'wood', col: C.verm, h: 1.0 });
  hall({ bx: [3.0, 3.6, 3.0], bz: [2.6, 3.0], ch: 3.4, cr: .22, det: 2, s: .9, sides: { f: 'doors', b: 'wall', l: 'doors', r: 'doors' },
    roof: { type: 'xieshan', H: 3.6, over: 1.4, lift: .9, flare: .55, P: .28, det: 2, tipLen: 1.1, ridge: .8, pearl: true }, lanS: 1.1 });
  pop();
  // the lower pent roof needs a proper H: re-run with the right rise
  pop(); pop();
  // banner poles in front of the hall
  pennantPole(-6.5, -hd + 13.6, 0, 9, FLAGC[2]); pennantPole(8.5, -hd + 13.6, 0, 9, FLAGC[0]);
  // incense burner and offering table on the axis
  push(1, 0, -hd + 14.5); burner(1.1); pop(); for (const sx of [-1, 1]) { push(1 + sx * 6.2, 0, -hd + 14.2); brazier(.9); pop(); } push(1, .9, -hd + 10.6); candleRow(9, 2.4, 0); pop(); push(1, .9, -hd + 11.4); table(1); pop();
  // bell tower (west) and drum pavilion (east)
  push(-hw + 3.6, 0, hd - 4.0, 0.1);
  put('stone', box(5.6, 1.1, 5.6), C.stoneD, mk(0, .55, 0)); push(0, 1.1, 0);
  const hb = hall({ bx: [3.6], bz: [3.6], ch: 4.6, cr: .22, det: 1, s: .8, sides: { f: 'open', b: 'open', l: 'open', r: 'open' }, interior: false, roof: { type: 'pyr', H: 3.2, over: 1.2, lift: .7, flare: .45, P: .28, det: 1, tipLen: .9 } });
  put('wood', box(3.8, .3, .3), C.vermD, mk(0, 3.9, 0)); push(0, 3.75, 0); bell(1.15); pop();
  put('wood', rodAB(new V3(-1.6, 2.4, -.2), new V3(-0.9, 2.4, -.2), .1, 8), C.wood);
  pop(); pop();
  push(hw - 3.4, 0, hd - 4.2, -0.1);
  put('stone', box(5.0, .8, 5.0), C.stoneD, mk(0, .4, 0)); push(0, .8, 0);
  hall({ bx: [3.2], bz: [3.2], ch: 3.8, cr: .2, det: 1, s: .78, sides: { f: 'open', b: 'open', l: 'open', r: 'open' }, interior: false, roof: { type: 'pyr', H: 2.8, over: 1.1, lift: .7, flare: .45, P: .28, det: 1, tipLen: .8 } });
  push(0, 1.4, 0); drum(1.0); pop(); pop(); pop();
  // prayer wheel gallery along the back east side
  push(9.5, 0, -hd + 1.6, 0); prayerWheels(10, .55, 1); pop();
  push(-12.5, 0, -hd + 1.6, 0); prayerWheels(8, .55, 1); pop();
  // guardian lions at the stair
  push(-1.5, 0, -hd + 13.0); lion(.8, 0); pop(); push(3.5, 0, -hd + 13.0); lion(.8, 0); pop();
  push(-hw + 1.2, 0, -hd + 9); stoneLantern(.9); pop(); push(hw - 1.2, 0, -hd + 9); stoneLantern(.9); pop();
  for (let i = 0; i < 4; i++) { push(-8 + i * 5.3, 0, hd - 1.2); bonsai(1.1, 11 + i); pop(); }
  pop();
  // bridge landing (front-left) at bridgeB
  const B = S.bridgeB; push(B.x, B.y, B.z - 1.2, 0.33);
  put('stone', box(4.2, 2.6, 4.6), C.stone, mk(0, -1.3, 0)); 
  pop();
  // lantern strings between the hall and the side pavilions
  lanternLine(new V3(-11, 63.4, zf - 4.2), new V3(-3.5, 64.4, zBack + 9), .8, 6, .5);
  lanternLine(new V3(18.5, 63.0, zf - 4.4), new V3(9.5, 64.4, zBack + 9), .8, 6, .5);
  lanternLine(new V3(-11, 63.4, zf - 4.2), new V3(18.5, 63.0, zf - 4.4), 1.4, 16, .45);
  return { zBack, zf };
}

// ceremonial timber gate (paifang-like): two columns on stone drums with clasping stones, painted beams, a pattern panel, a small tiled roof
function paifang(w, h, s = 1) {
  for (const x of [-w / 2, w / 2]) { put('stone', box(.7 * s, .5 * s, .7 * s), C.stoneD, mk(x, .25 * s, 0)); for (const z of [-1, 1]) put('stone', tbox(.3 * s, .9 * s, .5 * s, 1.4), C.stoneD, mk(x, .1 * s, z * .4 * s));
    put('wood', cyl(.17 * s, .19 * s, h, 14), C.verm, mk(x, h / 2, 0)); put('metal', cyl(.2 * s, .2 * s, .08, 14), C.gold, mk(x, .55 * s, 0)); }
  put('paint', beamAB(new V3(-w / 2 - .3, h - .3 * s, 0), new V3(w / 2 + .3, h - .3 * s, 0), .3 * s, .45 * s));
  put('paint', beamAB(new V3(-w / 2, h - 1.25 * s, 0), new V3(w / 2, h - 1.25 * s, 0), .26 * s, .3 * s));
  put('wood', box(w * .62, .55 * s, .1), C.blue, mk(0, h - .78 * s, 0)); put('paint', box(w * .55, .42 * s, .13), null, mk(0, h - .78 * s, 0)); put('metal', box(w * .64, .04, .14), C.gold, mk(0, h - .5 * s, 0)); put('metal', box(w * .64, .04, .14), C.gold, mk(0, h - 1.06 * s, 0));
  for (const x of [-w / 2 + .4, w / 2 - .4]) queti(x, 0, h - 1.4 * s, x < 0 ? 0 : PI, .7 * s);
  for (let k = 0; k < 3; k++) { DGLOD = 1; dougong(-w / 2 + .5 + k * (w - 1) / 2, h - .08 * s, 0, 0, .5 * s); dougong(-w / 2 + .5 + k * (w - 1) / 2, h - .08 * s, 0, PI, .5 * s); }
  const hw = w / 2 + .9 * s, hd = .85 * s; roof({ poly: [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]], y0: h + .45 * s, H: .9 * s, lift: .45, flare: .3, P: .22, det: 2, lips: true, over: .7, tipLen: .55, ridge: .38, cw: .9, beasts: 2, sc: .7 });
  for (const x of [-w / 2, w / 2]) lantern(wp(x, h - 1.55 * s, .32 * s), .7 * s);
}
function ropeBridge() {
  SITE = 'bridge';
  const A = new V3(S.bridgeA.x, S.bridgeA.y, S.bridgeA.z), B = new V3(S.bridgeB.x, S.bridgeB.y, S.bridgeB.z);
  const d = new V3().subVectors(B, A); const L = Math.hypot(d.x, d.z); const dir = new V3(d.x, 0, d.z).normalize(); const side = new V3(-dir.z, 0, dir.x);
  BRU.uBA.value.copy(A); BRU.uBD.value.copy(dir); BRU.uBL.value = L; BRU.uBS.value.copy(side);
  const N = 220, sagD = 7.5; const deck = t => new V3().lerpVectors(A, B, t).add(new V3(0, -sagD * 4 * t * (1 - t), 0));
  // deck height (y of the plank tops, no sway) at the point of the span nearest to (x, z); sway: lateral .32*sin(.85 t)+..., vertical ~.14 m mid-span
  ARCH.bridge = { A: A.clone(), B: B.clone(), sag: sagD, deck: (x, z) => { const t = clamp(((x - A.x) * dir.x + (z - A.z) * dir.z) / L, 0, 1); return deck(t).y + .03; } };
  const ry = Math.atan2(dir.x, dir.z);
  for (let i = 0; i <= N; i += 5) { const p = deck(i / N); keep(p, 1.6, p.y - 1, p.y + 2.5); }
  for (let i = 0; i <= N; i++) { const t = i / N; if (i % 9 === 4) continue; const p = deck(t); const r = K.hash(i, 3);
    put('wood', box(1.7 + r * .15, .06, .42), [C.wood[0] * lerp(.7, 1.4, r), C.wood[1] * lerp(.7, 1.35, r), C.wood[2] * lerp(.7, 1.3, r)], mk(p.x, p.y, p.z, ry + (r - .5) * .06, 1, 1, 1, (K.hash(i, 9) - .5) * .05)); }
  const NP = 13; // posts with lanterns every ~10 m
  for (const s of [-1, 1]) {
    const rails = [], low = [], stringers = []; for (let i = 0; i <= 60; i++) { const t = i / 60; const p = deck(t); stringers.push(p.clone().addScaledVector(side, s * .7).add(new V3(0, -.08, 0))); rails.push(p.clone().addScaledVector(side, s * .95).add(new V3(0, 1.05 + .4 * Math.sin(t * PI), 0))); low.push(p.clone().addScaledVector(side, s * .9).add(new V3(0, .5, 0))); }
    put('wood', sweep(rails, circ(.04, 6), {}), C.rope); put('wood', sweep(low, circ(.028, 5), {}), C.rope); put('wood', sweep(stringers, circ(.055, 6), {}), C.rope);
    for (let i = 0; i <= 60; i++) put('wood', rodAB(stringers[i], rails[i], .013, 3), C.rope);
    const tops = [];
    for (let k = 0; k <= NP; k++) { const t = k / NP, p = deck(t).addScaledVector(side, s * 1.0); const hgt = 2.3;
      put('wood', box(.13, hgt + .3, .13), C.verm, mk(p.x, p.y + hgt / 2 - .15, p.z, ry)); put('metal', lathe([[0, 0], [.1, 0], [.11, .05], [.05, .12], [0, .2]], 8), C.gold, mk(p.x, p.y + hgt, p.z));
      const arm = p.clone().addScaledVector(side, s * .45).add(new V3(0, hgt - .15, 0)); put('wood', beamAB(new V3(p.x, p.y + hgt - .15, p.z), arm, .06, .06), C.dark);
      if (k > 0 && k < NP) lantern(arm.clone().add(new V3(0, -.03, 0)), .7);
      tops.push(new V3(p.x, p.y + hgt - .05, p.z)); }
    // five-colour prayer-flag line from post top to post top, flags every ~0.55 m
    for (let k = 0; k < NP; k++) { const a = tops[k], b = tops[k + 1]; const pts = sag(a, b, .35, 16); put('wood', sweep(pts, circ(.008, 3), {}), C.rope);
      const n = Math.round(a.distanceTo(b) / .55); for (let i = 1; i < n; i++) { const t = i / n, p = new V3().lerpVectors(a, b, t); p.y -= .35 * 4 * t * (1 - t); flag(p, .42, .36, FLAGC5[(i + k * 3) % 5], Math.atan2(-dir.z, dir.x) + (s > 0 ? 0 : PI)); } }
  }
  // anchor posts at both ends
  for (const [P0, sgn] of [[A, 1], [B, -1]]) for (const s of [-1, 1]) { const p = P0.clone().addScaledVector(side, s * 1.1).addScaledVector(dir, -sgn * .3);
    put('wood', cyl(.16, .2, 3.6, 10), C.wood, mk(p.x, p.y + .8, p.z)); put('metal', sph(.12), C.gold, mk(p.x, p.y + 2.65, p.z)); }
  // ceremonial gates at both bridgeheads (outside the swaying span)
  SITE = 'gate2';
  { const p = A.clone().addScaledVector(dir, -.2); push(p.x, A.y, p.z, ry + PI / 2); paifang(2.8, 4.0, .78); pop(); }
  for (const sg of [-1, 1]) { const p = B.clone().addScaledVector(dir, 2.6).addScaledVector(side, sg * 2.4); push(p.x, B.y, p.z); brazier(.8); pop(); }
  { const p = B.clone().addScaledVector(dir, .6); push(p.x, B.y, p.z, ry + PI / 2); paifang(3.2, 5.0, .95); pop(); }
}

function summit() {
  SITE = 'summit';
  const Sm = S.summit, y = Sm.y;
  // upper terrace paving & perimeter balustrade following the rim (inset 1.5 m from the rock edge)
  const rim = []; for (let i = 0; i <= 48; i++) { const th = i / 48 * TAU; const r = rockR(141.9, th) - 1.2; rim.push([Math.cos(th) * r, Math.sin(th) * r]); }
  { const sh = new THREE.Shape(); rim.forEach((p, i) => i ? sh.lineTo(p[0], -p[1]) : sh.moveTo(p[0], -p[1])); const g = new THREE.ExtrudeGeometry(sh, { depth: 3, bevelEnabled: false }); g.rotateX(-PI / 2); g.translate(0, y - 2.6, 0); put('stone', g, C.stone); }
  const yF = y + .4; keep(new V3(0, 0, 0), 16, yF - 1, yF + 50);
  balustrade(rim.filter((p, i) => !(i >= 17 && i <= 19)), yF, { det: 1, sp: 1.9 });
  // main hall: two-tier platform, double eaves, faces +z (south toward the key camera)
  const BX = [2.5, 2.9, 3.5, 2.9, 2.5], BZ = [2.3, 3.0, 2.3];
  push(-3.5, yF, 3.2, 0.05);
  push(0, 1.0, 0); platform(8.7, 5.4, 1.0); pop(); push(0, 2.0, 0); platform(7.9, 4.8, 1.0); pop();
  push(0, 1.0, 5.4); stairs(3.0, 1.0, 1.6); pop(); push(0, 2.0, 4.8); stairs(3.0, 1.0, .9); pop();
  balustrade([[-8.5, 5.25], [-1.7, 5.25]], 1.0, {}); balustrade([[1.7, 5.25], [8.5, 5.25], [8.5, -5.25], [-8.5, -5.25], [-8.5, 5.25]], 1.0, {});
  push(0, 2.0, 0);
  const hm = hall({ bx: BX, bz: BZ, ch: 4.6, cr: .28, det: 1, s: 1.0, sides: { f: 'doors', b: 'wall', l: 'wall', r: 'wall' },
    roof: { type: 'hip', H: 2.6, over: 1.4, lift: .7, flare: .5, P: .3, det: 1, dTop: 2.0 }, lanS: 1.15 });
  push(0, hm.yP + 1.0, 0);
  hall({ bx: BX.map(b => b * .8), bz: BZ.map(b => b * .72), ch: 2.4, cr: .24, det: 1, s: .95, sides: { f: 'wall', b: 'wall', l: 'wall', r: 'wall' }, lanterns: false,
    roof: { type: 'xieshan', H: 4.4, over: 1.5, lift: 1.0, flare: .6, P: .3, det: 1, tipLen: 1.3, ridge: .95, pearl: true, cw: 1.7 } });
  pop(); pop(); pop();
  // courtyard in front: incense burner, stone lanterns, lions
  push(-3.5, yF, 10.6); burner(1.2); pop(); for (const x of [-11.2, 4.2]) { push(x, yF, 11.6); brazier(.9); pop(); } push(-3.5, yF + 2.0, 6.0); candleRow(11, 3.2, 0); pop();
  push(-8.3, yF, 10.2); stoneLantern(1.0); pop(); push(1.3, yF, 10.2); stoneLantern(1.0); pop();
  push(-6.8, yF, 12.3); lion(.75); pop(); push(-.2, yF, 12.3); lion(.75); pop();
  // the seven-tier pagoda (octagonal) rises behind the hall
  push(3.5, yF, -9.6);
  pagoda(7, 3.5, 1);
  pop();
  // side pavilion (west) and gate on the south rim
  push(-11.8, yF, 6.5, 0.6); put('stone', box(4.6, .6, 4.6), C.stoneD, mk(0, .3, 0)); push(0, .6, 0);
  hall({ bx: [3.0], bz: [3.0], ch: 3.2, cr: .19, det: 1, s: .78, interior: false, sides: { f: 'open', b: 'open', l: 'open', r: 'open' }, roof: { type: 'pyr', H: 2.6, over: 1.1, lift: .7, flare: .45, P: .3, det: 1 } }); pop(); pop();
  push(-3.6, yF, 14.0, 0.05);
  hall({ bx: [1.2, 2.4, 1.2], bz: [1.5], ch: 3.1, cr: .19, det: 1, s: .72, interior: false, sides: { f: 'open', b: 'open', l: 'wall', r: 'wall' }, roof: { type: 'xieshan', H: 1.7, over: 1.0, lift: .6, flare: .4, P: .26, det: 1, tipLen: .7, ridge: .5 } });
  pop();
  pennantPole(-9.0, 12.6, yF, 8, FLAGC[1]); pennantPole(1.8, 12.6, yF, 8, FLAGC[2]);
  for (const [x, z] of [[10.5, -4], [-6, -10.5], [11, 4.5]]) { push(x, yF, z); stupa(.75); pop(); }
  // prayer wheels along the east side of the courtyard
  push(7.2, yF, 7.5, -PI / 2); prayerWheels(9, .55, 1); pop();
}
function pagoda(tiers, r0, s) {
  let y = 0; DGLOD = 1; DGFORCE = true; const PG = ARCH.pagoda = { x: 0, z: 0, tiers: [] }; { const c = wp(0, 0, 0); PG.x = +c.x.toFixed(2); PG.z = +c.z.toFixed(2); PG.base = +c.y.toFixed(2); }
  put('stone', cyl(r0 * 1.6, r0 * 1.7, 1.4, 8), C.stoneD, mk(0, .7, 0, PI / 8)); put('stone', cyl(r0 * 1.7, r0 * 1.7, 4, 8), C.stone, mk(0, -2, 0, PI / 8)); y = 1.4;
  for (let i = 0; i < tiers; i++) {
    const r = r0 * (1 - i * .07), hT = (i === 0 ? 4.4 : 3.2 - i * .1);
    const ap = r * Math.cos(PI / 8); // apothem
    // body: 8 columns + walls + lintels
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + PI / 8; const x = Math.cos(a) * r, z = Math.sin(a) * r; put('wood', cyl(.2, .22, hT, 10), C.verm, mk(x, y + hT / 2, z));
      const a2 = (k + 1) / 8 * TAU + PI / 8; const x2 = Math.cos(a2) * r, z2 = Math.sin(a2) * r; put('paint', beamAB(new V3(x, y + hT - .25, z), new V3(x2, y + hT - .25, z2), .26, .45));
      const am = (k + .5) / 8 * TAU + PI / 8; const mx = Math.cos(am) * ap * .97, mz = Math.sin(am) * ap * .97; const ry = Math.atan2(Math.cos(am), Math.sin(am)); const sideL = 2 * r * Math.sin(PI / 8) - .4;
      push(mx, y, mz, ry); if (k % 2 === 0) { doors(sideL, hT - .9, 2); put('wood', box(sideL, .9, .12), C.vermD, mk(0, hT - .45, -.05)); } else wall(sideL, hT - .5, { col: C.plaster }); pop();
      dougong(Math.cos(am) * ap, y + hT + .05, Math.sin(am) * ap, ry, .62); dougong(x * 1.0, y + hT + .05, z * 1.0, Math.atan2(x, z), .66); }
    put('stone', cyl(r * .95, r * .95, hT, 8, false), C.dark, mk(0, y + hT / 2, 0, PI / 8));
    if (i > 0) { // balcony ring
      const br = r + .55; const ring = []; for (let k = 0; k <= 8; k++) { const a = k / 8 * TAU + PI / 8; ring.push([Math.cos(a) * br, Math.sin(a) * br]); } balustrade(ring, y, { mat: 'wood', col: C.verm, h: .85 }); }
    const yE = y + hT + .62;
    const R = r + 1.7 - i * .05; const poly = []; for (let k = 0; k < 8; k++) { const a = -k / 8 * TAU - PI / 8; poly.push([Math.cos(a) * R / Math.cos(PI / 8), Math.sin(a) * R / Math.cos(PI / 8)]); }
    const rNext = r0 * (1 - (i + 1) * .07); const top = i === tiers - 1;
    roof({ poly, y0: yE - .25, H: top ? 4.5 : 1.6, D: top ? undefined : (R - rNext * .7) * 1.8, dTop: top ? undefined : (R - rNext * Math.cos(PI / 8)) + .1, lift: .75, flare: .55, P: .28, det: 1, over: 1.3, tipLen: .9, finialH: 4.6, beasts: 2, raft: true });
    { const Rc = R / Math.cos(PI / 8), yw = wp(0, yE - .25, 0).y; PG.tiers.push({ eaveY: +yw.toFixed(2), topY: +(yw + (top ? 4.5 + 4.6 + 1 : 1.6 + 1.1)).toFixed(2), rFlat: +(R + .55).toFixed(2), rCorner: +(Rc + .55).toFixed(2), rTip: +(Rc + .55 + .9 * 1.1).toFixed(2) }); }
    // a ring of small lanterns hung under the eave of every tier
    for (let k = 0; k < 8; k++) { const a = poly[k], b = poly[(k + 1) % 8]; for (let j = 0; j < 3; j++) { const t = (j + .5) / 3, x = lerp(a[0], b[0], t) * .93, z = lerp(a[1], b[1], t) * .93; lantern(wp(x, yE - .55, z), .36); } }
    y = yE + (top ? 0 : 1.1);
  }
  DGFORCE = false; DGLOD = 1;
}

// a path pinned to Temple Peak's cliff from (th0,y0) to (th1,y1) (radians): rock-cut steps or a timber gallery
function cliffPath(t0, y0, t1, y1, timber, seed, o = {}) {
  const N = 200, off = o.off || .9; let acc = 0, prev = null;
  const rr0 = (th, yy) => Math.max(rockR(yy, th), rockR(yy + 1.5, th), rockR(yy - 1, th));
  for (let i = 0; i <= N; i++) { const u = i / N, th = lerp(t0, t1, u), yy = lerp(y0, y1, u); const r = rr0(th, yy) + off; const q = new V3(Math.cos(th) * r, yy, Math.sin(th) * r);
    if (prev) acc += q.distanceTo(prev); if (prev && acc < (timber ? .5 : .32)) continue; acc = 0; prev = q;
    const ry = Math.atan2(Math.cos(th), Math.sin(th)); const rr = K.hash(i * 3, seed);
    if (!timber) put('stone', box(1.5, .5, 3.2), [.85 + rr * .2, .82 + rr * .2, .78 + rr * .2], mk(q.x - Math.cos(th) * .9, q.y - .25, q.z - Math.sin(th) * .9, ry + (rr - .5) * .05));
    else put('wood', box(1.6, .08, .5), [C.wood[0] * (.8 + rr * .5), C.wood[1] * (.8 + rr * .5), C.wood[2] * (.8 + rr * .5)], mk(q.x, q.y, q.z, ry + PI / 2));
    if (i % (timber ? 6 : 10) === 0) {
      const p2 = new V3(Math.cos(th) * (r + .75), yy, Math.sin(th) * (r + .75)); keep(q, 1.6, yy - .5, yy + 2.5);
      put('wood', box(.12, 1.1, .12), C.verm, mk(p2.x, p2.y + .55, p2.z));
      if (timber) put('wood', beamAB(new V3(p2.x, p2.y - .1, p2.z), new V3(Math.cos(th) * (r - 1.6), yy - 2.2, Math.sin(th) * (r - 1.6)), .12, .12), C.wood);
      if (i % 30 === 0 && i > 0 && i < N) lantern(new V3(p2.x, p2.y + 1.1, p2.z), .45);
    } }
  const rail = []; for (let i = 0; i <= 40; i++) { const u = i / 40, th = lerp(t0, t1, u), yy = lerp(y0, y1, u); const r = rr0(th, yy) + off + .75; rail.push(new V3(Math.cos(th) * r, yy + 1.05, Math.sin(th) * r)); }
  put('wood', sweep(rail, [[-.04, -.04], [.04, -.04], [.04, .04], [-.04, .04]], { closed: true }), C.verm);
  if (timber) { const lo = rail.map(p => p.clone().add(new V3(0, -1.15, 0))); put('wood', sweep(lo, [[-.06, -.12], [.06, -.12], [.06, .12], [-.06, .12]], { closed: true }), C.wood); }
  // a string of small lanterns above the rail
  if (o.lights !== false) { const top = rail.map(p => p.clone().add(new V3(0, 1.3, 0))); for (let k = 0; k < 40; k += 5) { const a = top[k], b = top[Math.min(40, k + 5)]; lanternLine(a, b, .35, 3, .32); } }
}
const HALLS = [];
function moonWindow(r) { // round window in a wall plane facing +z: gilded ring, lattice disc, plaster surround
  put('stone', box(r * 2.6, r * 2.6, .32), C.plaster, mk(0, 0, 0));
  put('lattice', cyl(r, r, .34, 24), [1, 1, 1], mk(0, 0, 0, 0, 1, 1, 1, PI / 2));
  put('metal', new THREE.TorusGeometry(r * 1.03, .07, 6, 28), C.gold, mk(0, 0, .18)); put('wood', new THREE.TorusGeometry(r * 1.15, .06, 6, 28), C.verm, mk(0, 0, .17));
}
function hangingHalls() {
  SITE = 'cliff';
  // [azimuth deg, floor y, width, depth, type]
  const spots = [[128, 86, 9, 4.5, 'moon'], [100, 116, 10, 5, 'double'], [160, 103, 7, 4, 'belv'], [143, 126, 6.5, 3.6, 'hip'], [88, 77, 7, 3.8, 'hall'], [176, 86, 6, 3.6, 'pyr'], [118, 96, 4.2, 4.2, 'tower']];
  const BANC = [[.62, .05, .03], [.85, .6, .08], [.05, .12, .5], [.62, .05, .03]];
  spots.forEach(([deg, y, w, d, type], si) => {
    const th = deg * PI / 180; let r = 0; for (let k = -3; k <= 3; k++) for (const dy of [-2, 0, 2, 4, 7]) r = Math.max(r, rockR(y + dy, th + k * .05));
    const cx = Math.cos(th) * (r + d / 2 - 1.4), cz = Math.sin(th) * (r + d / 2 - 1.4); const ry = Math.atan2(Math.cos(th), Math.sin(th));
    push(cx, y, cz, ry);
    put('wood', box(w + .6, .3, d + 2.4), C.wood, mk(0, -.15, -1.0));
    stiltsUnder(w / 2, d / 2 + .2, 0, 9);
    balustrade([[-w / 2 - .25, -d / 2 + .3], [-w / 2 - .25, d / 2 + .3], [w / 2 + .25, d / 2 + .3], [w / 2 + .25, -d / 2 + .3]], 0, { mat: 'wood', col: C.verm, h: 1.0 });
    // painted + gilded fascia under the balcony (reads at 200 m)
    put('paint', box(w + .7, .45, .12), null, mk(0, -.45, d / 2 + .45)); put('metal', box(w + .75, .06, .14), C.gold, mk(0, -.2, d / 2 + .46)); put('metal', box(w + .75, .06, .14), C.gold, mk(0, -.7, d / 2 + .46));
    const bx = [w / 3 - .4, w / 3 + .8, w / 3 - .4].map(b => b * .85), RO = { over: .9, lift: .7, flare: .45, P: .26, det: 1, tipLen: .75, ridge: .5, beasts: 2, pearl: true, cw: 1.3, finialH: 1.9 };
    let topY = 5;
    if (type === 'double') {
      const h1 = hall({ bx, bz: [d * .5], ch: 3.2, cr: .18, det: 1, s: .7, sides: { f: 'doors', b: 'wall', l: 'doors', r: 'doors' }, roof: Object.assign({}, RO, { type: 'hip', H: 2.2, dTop: 1.2, beasts: 0 }) });
      push(0, h1.yP + .7, 0); balustrade([[-h1.W2 - .5, h1.D2 + .5], [h1.W2 + .5, h1.D2 + .5]], 0, { mat: 'wood', col: C.verm, h: .9 });
      hall({ bx, bz: [d * .5], ch: 2.6, cr: .16, det: 1, s: .65, sides: { f: 'doors', b: 'wall', l: 'wall', r: 'wall' }, roof: Object.assign({}, RO, { type: 'xieshan', H: 2.4 }) }); pop(); topY = h1.yP + 6;
    } else if (type === 'tower') { // slender three-storey tower clamped to the rock
      let yy = 0; for (let k = 0; k < 3; k++) { push(0, yy, 0); const top = k === 2;
        const hh = hall({ bx: [w * .8 - k * .4], bz: [w * .8 - k * .4], ch: 2.8, cr: .16, det: 1, s: .62, sides: { f: k === 1 ? 'wall' : 'doors', b: 'wall', l: 'doors', r: 'doors' },
          roof: Object.assign({}, RO, top ? { type: 'pyr', H: 2.8, finialH: 2.6 } : { type: 'hip', H: 1.6, dTop: .9, beasts: 0 }), lanterns: k !== 1 });
        if (k === 1) { push(0, 1.6, hh.D2 + .02); moonWindow(.75); pop(); }
        if (k < 2) balustrade([[-hh.W2 - .4, hh.D2 + .4], [hh.W2 + .4, hh.D2 + .4]], hh.yP + .7, { mat: 'wood', col: C.verm, h: .8 });
        yy += hh.yP + .7; pop(); } topY = yy + 4;
    } else if (type === 'belv') { // open belvedere: columns only, pyramidal roof, a bench rail
      hall({ bx: [w * .8], bz: [d * .8], ch: 3.0, cr: .18, det: 1, s: .7, interior: false, sides: { f: 'open', b: 'open', l: 'open', r: 'open' }, roof: Object.assign({}, RO, { type: 'pyr', H: 2.6, finialH: 2.2 }) });
    } else if (type === 'moon') {
      const hh = hall({ bx, bz: [d * .5], ch: 3.4, cr: .18, det: 1, s: .72, sides: { f: i => i === 1 ? 'wall' : 'doors', b: 'wall', l: 'doors', r: 'doors' }, roof: Object.assign({}, RO, { type: 'xieshan', H: 2.3 }) });
      push(0, 1.75, hh.D2 + .02); moonWindow(.95); pop();
    } else hall({ bx, bz: [d * .5], ch: 3.2, cr: .18, det: 1, s: .7, sides: { f: 'doors', b: 'wall', l: 'doors', r: 'doors' }, roof: Object.assign({}, RO, { type: type === 'hip' ? 'hip' : type === 'pyr' ? 'pyr' : 'xieshan', H: type === 'pyr' ? 2.6 : 2.1 }) });
    // long silk banners hanging down the cliff from the balcony
    const bh = type === 'tower' ? 4.5 : 8 + K.hash(si, 4) * 6; for (const sx of [-1, 1]) if (type !== 'belv' || sx > 0) banner(new V3(sx * (w / 2 - .2), -.75, d / 2 + .55), 1.0, bh, BANC[(si + (sx > 0 ? 1 : 0)) % 4], 0, { tail: true, vr: bh / 3, flex: .5 });
    // chimney with a smoke thread on two of the halls
    if (si === 0 || si === 4) { put('stone', box(.6, 1.6, .6), C.stoneD, mk(w / 2 - .9, 4.4, -d / 2 + .3)); put('tile', box(.8, .1, .8), C.tile, mk(w / 2 - .9, 5.25, -d / 2 + .3)); ARCH.smoke.push({ pos: wp(w / 2 - .9, 5.5, -d / 2 + .3), s: .7, kind: 'chimney' }); }
    HALLS.push({ th, y, w, d, front: [wp(-w / 2 - .2, 1.6, d / 2 + .3), wp(w / 2 + .2, 1.6, d / 2 + .3)], top: wp(0, topY, d / 2) });
    pop();
  });
  const link = (i, j) => { const A = HALLS[i], B = HALLS[j]; const s0 = Math.sign(B.th - A.th); const ta = A.th + s0 * (A.w / 2 + .6) / (rockR(A.y, A.th) + 2), tb = B.th - s0 * (B.w / 2 + .6) / (rockR(B.y, B.th) + 2); cliffPath(ta, A.y, tb, B.y, true, i * 7 + j, { off: 1.0 });
    const a = A.front[s0 > 0 ? 1 : 0], b = B.front[s0 > 0 ? 0 : 1]; let ok = true; for (let k = 1; k < 10; k++) { const p = a.clone().lerp(b, k / 10); if (W.inSpire(p.x, p.y - 1, p.z, 1)) ok = false; } if (ok) lanternLine(a.clone().add(new V3(0, 1.4, 0)), b.clone().add(new V3(0, 1.4, 0)), 1.2, Math.max(4, Math.round(a.distanceTo(b) / 1.3)), .55); };
  link(4, 0); link(0, 6); link(0, 2); link(2, 5); link(6, 1); link(1, 3);
  // high swags of lanterns from roof to roof (bold shapes at 150-200 m)
  const swag = (i, j) => { const a = HALLS[i].top, b = HALLS[j].top; let ok = true; for (let k = 1; k < 12; k++) { const p = a.clone().lerp(b, k / 12); p.y -= 2.5 * Math.sin(k / 12 * PI); if (W.inSpire(p.x, p.y, p.z, .8)) ok = false; } if (ok) lanternLine(a, b, 2.5, Math.max(5, Math.round(a.distanceTo(b) / 1.6)), .6); };
  swag(4, 6); swag(6, 1); swag(0, 2); swag(2, 3); swag(0, 6);
}
// small shrine niche cut into the rock beside the stair: stone frame, tiled hood, gilded figure, candles, offering bowl (faces local +z)
function shrineNiche(s = 1) {
  put('stone', box(1.2 * s, 1.6 * s, .5 * s), C.stoneD, mk(0, .8 * s, -.15 * s));
  put('stone', box(.8 * s, 1.1 * s, .3 * s), C.dark, mk(0, .75 * s, .02 * s));
  put('tile', box(1.5 * s, .12 * s, .7 * s), C.tile, mk(0, 1.68 * s, .05 * s, 0, 1, 1, 1, .25)); put('metal', sph(.07 * s, 6, 4), C.gold, mk(0, 1.8 * s, 0));
  put('wood', box(1.0 * s, .14 * s, .1 * s), C.verm, mk(0, 1.38 * s, .2 * s)); put('metal', box(1.02 * s, .03, .11 * s), C.gold, mk(0, 1.31 * s, .2 * s));
  put('metal', lathe([[0, 0], [.2, 0], [.22, .06], [.16, .12], [.18, .26], [.12, .4], [.09, .46], [.1, .52], [.05, .6], [0, .62]].map(p => [p[0] * s, p[1] * s]), 12), C.gold, mk(0, .3 * s, .02));
  put('stone', box(1.1 * s, .12 * s, .35 * s), C.stoneD, mk(0, .24 * s, .32 * s)); candle(-.35 * s, .38 * s, .3 * s, .14); candle(.35 * s, .38 * s, .3 * s, .14);
  put('glaze', sph(.06 * s, 6, 5), [.75, .25, .02], mk(0, .36 * s, .36 * s));
  ARCH.fires.push(wp(0, .6 * s, .3 * s));
}
function cliffStair() {
  SITE = 'cliff';
  const RL = K.rock && K.rock.features && K.rock.features.stairLegs;
  const legs = RL && RL.length ? RL : [[72, 58.2, 18, 76, 1], [18, 76, 70, 95, 0], [70, 95, 25, 113, 1], [25, 113, 75, 128, 0], [75, 128, 100, 142.2, 1]];
  for (let li = 0; li < legs.length; li++) {
    const [a0, y0, a1, y1] = legs[li]; const t0 = a0 * PI / 180, t1 = a1 * PI / 180; const stone = legs[li].length > 4 ? !!legs[li][4] : li % 2 === 0;
    cliffPath(t0, y0, t1, y1, !stone, li);
    if (stone) { const n = Math.max(2, Math.round(Math.abs(t1 - t0) * 24 / 6.5)); for (let k = 1; k < n; k++) { const u = k / n, th = lerp(t0, t1, u), yy = lerp(y0, y1, u);
      const rr = rockR(yy + 1, th) - 1.25; push(Math.cos(th) * rr, yy + .15, Math.sin(th) * rr, Math.atan2(Math.cos(th), Math.sin(th))); shrineNiche(.75); pop(); } }
    if (li < legs.length - 1) { const th = t1, r = rockR(y1, th); const q = new V3(Math.cos(th) * (r + .2), y1, Math.sin(th) * (r + .2)); const ry = Math.atan2(Math.cos(th), Math.sin(th));
      push(q.x, y1, q.z, ry); put('stone', box(3.6, 1.0, 4.2), C.stoneD, mk(0, -.5, -.4)); put('stone', tbox(2.4, 2.2, 3.0, .3), C.stoneD, mk(0, -1.0, -.6, 0, 1, -1, 1));
      balustrade([[-1.8, -1.8], [-1.8, 1.7], [1.8, 1.7], [1.8, -1.8]], 0, {});
      if (li === 1) {
        put('stone', box(2.2, .4, 1.0), C.stoneD, mk(0, .2, -1.6)); put('stone', box(2.6, 2.6, .4), C.stoneD, mk(0, 1.5, -2.2)); put('wood', box(1.5, 1.6, .2), C.dark, mk(0, 1.4, -1.95));
        put('metal', lathe([[0, 0], [.3, 0], [.35, .2], [.2, .5], [.22, .8], [.12, 1.0], [0, 1.05]], 10), C.gold, mk(0, .4, -1.7));
        put('tile', box(2.9, .2, 1.2), [1, 1, 1], mk(0, 2.9, -1.7, 0, 1, 1, 1, .25)); burner(.4); }
      else { push(1.1, 0, -1.2); stupa(.5); pop(); }
      pop(); }
  }
  const led = W.spireLedges(T);
  for (const [ly, deg] of [[led[2], 140], [led[3], 112], [led[2], 95], [led[4], 152], [led[1], 160], [led[3], 170], [led[4], 120]]) { const th = deg * PI / 180; const r = rockR(ly - .5, th) - 1.4; push(Math.cos(th) * r, ly - .2, Math.sin(th) * r, -th); stupa(.7); pop(); }
}
function galleryBridge() {
  SITE = 'cliff';
  const N = W.needleW; const y = 112; const th = thOf(N.x, N.z); const thN = Math.atan2(T.z - N.z, T.x - N.x);
  const a = onRock(th, y, -2.5), b = onRock(thN, y, -2.5, N); const dir = b.clone().sub(a); const L = dir.length(); dir.normalize(); const ry = Math.atan2(dir.x, dir.z);
  const mid = a.clone().lerp(b, .5);
  push(mid.x, y, mid.z, ry);
  // timber arch truss under the deck
  const span = L; const arch = []; for (let i = 0; i <= 24; i++) { const u = i / 24; arch.push(new V3(0, -6 + 5.2 * Math.sin(u * PI), -span / 2 + span * u)); }
  for (const x of [-1.3, 1.3]) { const p = arch.map(q => q.clone().add(new V3(x, 0, 0))); put('wood', sweep(p, [[-.2, -.3], [.2, -.3], [.2, .3], [-.2, .3]], { closed: true }), C.wood); for (let i = 1; i < 24; i += 2) put('wood', beamAB(p[i], new V3(x, -.3, p[i].z), .14, .14), C.wood); }
  put('wood', box(3.2, .3, span), C.wood, mk(0, -.15, 0));
  // covered gallery: columns, roof
  const nb = Math.round(span / 3.2); const bays = Array(nb).fill(span / nb);
  push(0, 0, 0, PI / 2);
  hall({ bx: bays, bz: [2.6], ch: 3.0, cr: .15, det: 0, s: .6, interior: false, lanterns: false, sides: { f: 'open', b: 'open', l: 'open', r: 'open' }, roof: { type: 'xieshan', H: 1.6, over: .8, lift: .5, flare: .3, P: .3, det: 0, gable: 1.2, tipLen: .6, ridge: .45, beasts: 0 } });
  pop();
  balustrade([[-1.45, -span / 2], [-1.45, span / 2]], 0, { mat: 'wood', col: C.verm, h: .9 }); balustrade([[1.45, -span / 2], [1.45, span / 2]], 0, { mat: 'wood', col: C.verm, h: .9 });
  for (let i = 1; i < nb; i++) lantern(wp(0, 2.6, -span / 2 + i * span / nb), .55);
  pop();
}
function waterWheel() {
  SITE = 'wheelsite';
  const F = S.falls; const th = thOf(-24, 32); const y = 61; const r = rockR(y, th); const c = onRock(th, y, 4.5); const ry = Math.atan2(Math.cos(th), Math.sin(th));
  // platform (timber) beside the falls
  push(c.x, y - 3.5, c.z, ry); put('wood', box(6, .3, 7), C.wood, mk(0, 0, -.5)); stiltsUnder(3, 3, 0, 10); balustrade([[-3, 2.8], [3, 2.8]], 0, { mat: 'wood', col: C.vermD, h: .9 });
  // the wheel axle frame
  for (const z of [-1.5, 1.5]) { put('wood', beamAB(new V3(-1.8, 0, z), new V3(0, 4.3, z), .25, .25), C.wood); put('wood', beamAB(new V3(1.8, 0, z), new V3(0, 4.3, z), .25, .25), C.wood); put('wood', box(.5, .3, .5), C.dark, mk(0, 4.25, z)); }
  put('wood', box(7.4, .3, 2.2), C.wood, mk(0, -.6, -.5)); put('wood', box(1.6, .1, 6), [.02, .03, .03], mk(0, .16, -.5));
  pop();
  WHEEL.pos = wp(0, 0, 0).set(c.x, y + .7, c.z); WHEEL.ry = -th;
  // flume from the spout to the wheel top
  const s0 = new V3(F.x + 2.5, F.y - 1.0, F.z + 2.0); const s1 = WHEEL.pos.clone().add(new V3(0, 4.0, 0)).addScaledVector(new V3(Math.cos(th), 0, Math.sin(th)), -2.2);
  const fl = []; for (let i = 0; i <= 20; i++) fl.push(new V3().lerpVectors(s0, s1, i / 20));
  put('wood', sweep(fl, [[-.45, .35], [-.45, -.1], [.45, -.1], [.45, .35], [.38, .35], [.38, 0], [-.38, 0], [-.38, .35]], { closed: true }), C.wood);
  WATER.push(fl.map(p => p.clone().add(new V3(0, .22, 0))));
  for (let i = 2; i < 20; i += 3) { const p = fl[i]; let yb = null; for (let yy = p.y - 1; yy > p.y - 9; yy -= .5) if (W.inSpire(p.x, yy, p.z, .2)) { yb = yy - .5; break; }
    if (yb !== null) { for (const s of [-1, 1]) put('wood', rodAB(new V3(p.x + s * .4, p.y - .1, p.z), new V3(p.x + s * .6, yb, p.z), .08, 6), C.wood); continue; }
    // cantilever bracket back to the cliff
    const th2 = Math.atan2(p.z, p.x), rc = rockR(p.y - 2, th2) - .8; const q = new V3(Math.cos(th2) * rc, p.y - 2.5, Math.sin(th2) * rc);
    put('wood', rodAB(new V3(p.x, p.y - .15, p.z), q, .09, 6), C.wood); put('wood', rodAB(new V3(p.x, p.y - .15, p.z), new V3(q.x, p.y - .15, q.z), .08, 6), C.wood); }
}
const WHEEL = { pos: null, ry: 0, mesh: null }, WATER = [];
function wheelMesh() {
  SITE = 'wheel'; const saveXF = XF; XF = new M4();
  const R = 3.6; for (const x of [-.55, .55]) { put('wood', new THREE.TorusGeometry(R, .1, 6, 48), C.wood, mk(x, 0, 0, PI / 2)); put('wood', new THREE.TorusGeometry(R * .8, .07, 6, 40), C.wood, mk(x, 0, 0, PI / 2)); }
  for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; put('wood', box(.12, R * 2 - .1, .12), C.wood, mk(0, 0, 0, 0, 1, 1, 1, a)); for (const x of [-.55, .55]) {} put('wood', box(1.3, .5, .06), C.woodG, mk(0, Math.cos(a) * R * .92, Math.sin(a) * R * .92, 0, 1, 1, 1, a)); }
  for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; for (const x of [-.55, .55]) put('wood', box(.08, .1, R * .9), C.wood, mk(x, Math.cos(a) * R * .5, Math.sin(a) * R * .5, 0, 1, 1, 1, a + PI / 2)); }
  put('wood', cyl(.25, .25, 2.4, 10), C.dark, mk(0, 0, 0, 0, 1, 1, 1, 0, PI / 2));
  XF = saveXF;
}

const LAKEP = new V3();
function lakeside() {
  SITE = 'lake';
  const P = S.shore; const y = P.y + .6; const Wr = W.wallR; const dx = P.x - Wr.x, dz = P.z - Wr.z, dl = Math.hypot(dx, dz); let px = P.x, pz = P.z;
  const ux = dz / dl, uz = -dx / dl; // local +x (along the shore)
  for (let k = 0; k < 160; k++) { let hit = false; for (const t of [-21, -14, -7, 0, 7, 14, 21]) for (const o of [-5, 0, 5]) { const q = [px + ux * t + dx / dl * o, pz + uz * t + dz / dl * o]; for (const yy of [0, 4]) if (W.inSpire(q[0], yy, q[1], 1)) hit = true; } if (!hit) break; px += dx / dl * .5; pz += dz / dl * .5; }
  LAKEP.set(px, y, pz); if (DBG) console.warn('LAKEP', px.toFixed(1), pz.toFixed(1));
  ARCH.lake = { x: +px.toFixed(2), z: +pz.toFixed(2), ry: +Math.atan2(dx, dz).toFixed(4), y };
  push(px, y, pz, Math.atan2(dx, dz));
  // stilts in the water
  for (let x = -4.5; x <= 4.5; x += 2.25) for (let z = -4.5; z <= 4.5; z += 2.25) put('wood', cyl(.16, .2, 7, 8), C.wood, mk(x, -3.6, z));
  put('wood', box(10.4, .35, 10.4), C.wood, mk(0, -.18, 0));
  balustrade([[-5, -2], [-5, 5], [5, 5], [5, -5], [1.5, -5]], 0, { mat: 'wood', col: C.verm, h: .9 });
  hall({ bx: [2.4, 3.2, 2.4], bz: [2.4, 3.2, 2.4].map(b => b * .9), ch: 3.4, cr: .2, det: 1, s: .8, interior: false, sides: { f: 'open', b: 'open', l: 'open', r: 'open' }, lanBack: true,
    roof: { type: 'xieshan', H: 2.6, over: 1.1, lift: .8, flare: .5, P: .28, det: 1, tipLen: .9, ridge: .6 } });
  // jetty toward the open lake (local -x)
  for (let i = 0; i < 9; i++) { const x = -6 - i * 1.6; for (const z of [-.8, .8]) put('wood', cyl(.1, .12, 4, 6), C.wood, mk(x, -2, z)); }
  for (let i = 0; i < 48; i++) { const r = K.hash(i, 77); put('wood', box(.28, .08, 1.9), [C.wood[0] * (.8 + r * .5), C.wood[1] * (.8 + r * .5), C.wood[2] * (.8 + r * .5)], mk(-5.4 - i * .3, -.05, 0, (r - .5) * .04)); }
  lantern(wp(-19.5, 1.6, .9), .6); put('wood', cyl(.07, .07, 2.2, 6), C.dark, mk(-19.5, 1.0, .9)); put('wood', box(.6, .06, .06), C.dark, mk(-19.3, 2.05, .9));
  // moon bridge to a small walled islet (local +x)
  const span = 9; const arc = [], arcI = []; for (let i = 0; i <= 30; i++) { const u = i / 30, a = PI * u; arc.push(new V3(5.4 + span * u, -.6 + Math.sin(a) * 3.0, 0)); }
  put('stone', sweep(arc, [[-1.0, -.5], [1.0, -.5], [1.0, .1], [-1.0, .1]], { closed: true, vs: .3, up: new V3(0, 0, 1) }), C.stone);
  const ring = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU; ring.push(new V3(5.4 + span / 2 + Math.cos(a) * span * .48, -.6 + Math.sin(a) * span * .48 * .62 + .0, 0)); }
  { const pts = arc.map(p => p.clone()); for (const s of [-1, 1]) { const rp = pts.map(p => [p.x, p.z + s * 1.0]); }
    for (const s of [-1, 1]) { const rail = arc.map(p => p.clone().add(new V3(0, .75, s * .95))); put('stone', sweep(rail, [[-.08, -.7], [.08, -.7], [.08, .08], [-.08, .08]], { closed: true, up: new V3(0, 1, 0) }), C.stoneD); } }
  push(5.4 + span + 3.5, 0, 0);
  put('stone', cyl(3.6, 4.0, 5, 16), C.stone, mk(0, -2.5, 0)); put('stone', cyl(3.8, 3.8, .3, 16), C.stoneD, mk(0, .05, 0));
  push(0, .2, 0); stupa(.9); pop(); push(-2.6, .2, 1.8); stoneLantern(.7); pop(); push(1.5, .2, 2.2); bonsai(1.3, 21); pop();
  pop();
  pop();
  // shrine on the isle rock
  const I = W.isle; const yI = I.h; push(I.x, yI, I.z, 0.4);
  put('stone', box(4, 1.5, 4), C.stone, mk(0, -.55, 0));
  hall({ bx: [2.4], bz: [2.0], ch: 2.4, cr: .14, det: 1, s: .6, sides: { f: 'doors', b: 'wall', l: 'wall', r: 'wall' }, roof: { type: 'xieshan', H: 1.4, over: .8, lift: .55, flare: .35, P: .24, det: 1, tipLen: .6, ridge: .4, beasts: 2 } });
  pop();
}
function farShrines() {
  SITE = 'far';
  const fwd = new V3(54, 0, -124).normalize(); const pick = [];
  for (const s of W.spires) { if (!/^p\d/.test(s.name)) continue; const d = new V3(s.x - KEYCAM.x, 0, s.z - KEYCAM.z); const dist = d.length(); if (dist > 1100) continue; const c = d.normalize().dot(fwd); if (c < .75) continue; pick.push({ s, dist }); }
  pick.sort((a, b) => a.dist - b.dist);
  let k = 0;
  for (const { s } of pick.slice(0, 7)) {
    const y = s.h; push(s.x, y, s.z, s.seed);
    put('stone', box(5, 1.5, 5), C.stone, mk(0, -.5, 0));
    if (k % 3 === 2) { // tiny pagoda
      for (let i = 0; i < 4; i++) { const r = 1.6 - i * .25, yy = .2 + i * 2.3; put('wood', cyl(r * .8, r * .8, 2.0, 8), C.verm, mk(0, yy + 1.0, 0)); put('tile', cyl(.2, r + 1.0, .8, 8), C.tile, mk(0, yy + 2.2, 0)); }
      put('metal', cyl(0, .15, 2.5, 6), C.gold, mk(0, 10.9, 0));
    } else hall({ bx: [3.0], bz: [3.0], ch: 2.8, cr: .16, det: 0, s: .7, interior: true, lanterns: false, sides: { f: 'doors', b: 'wall', l: 'wall', r: 'wall' }, roof: { type: k % 2 ? 'pyr' : 'xieshan', H: 2.2, over: 1.0, lift: .6, flare: .4, P: .4, det: 0, beasts: 0 } });
    pop(); k++;
  }
}

// ---------------------------------------------------------------- assemble
const VC = {};
// per-vertex warm light from every lantern / fire within reach (normal-weighted), stored as aLit and scaled by uLit at dusk
let LGRID = null;
function buildLightGrid() {
  const L = []; for (const l of ARCH.lanterns) L.push([l.pos, .9 * l.s * l.s]); for (const f of ARCH.fires) L.push([f.pos || f, .9]); for (const x of LIGHTX) L.push(x);
  const G = new Map(), cs = 7; for (const l of L) { const k = Math.floor(l[0].x / cs) + ',' + Math.floor(l[0].z / cs); if (!G.has(k)) G.set(k, []); G.get(k).push(l); }
  LGRID = { G, cs };
}
function addLit(g) {
  const p = g.attributes.position, n = g.attributes.normal, a = new Float32Array(p.count), { G, cs } = LGRID;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), cx = Math.floor(x / cs), cz = Math.floor(z / cs); let acc = 0;
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { const c = G.get((cx + dx) + ',' + (cz + dz)); if (!c) continue;
      for (const l of c) { const ex = l[0].x - x, ey = l[0].y - y, ez = l[0].z - z, d2 = ex * ex + ey * ey + ez * ez; if (d2 > 64) continue; const d = Math.sqrt(d2) + 1e-4;
        const nd = (ex * n.getX(i) + ey * n.getY(i) + ez * n.getZ(i)) / d; acc += l[1] * Math.max(0, nd * .6 + .4) / (.6 + d2) * (1 - d2 / 64); } }
    a[i] = Math.min(acc, 3); }
  g.setAttribute('aLit', new THREE.BufferAttribute(a, 1));
}
function finalize() {
  buildLightGrid();
  const shadowC = new V3(-14, 60, 96);
  for (const site in BK) for (const mk2 in BK[site]) {
    const geos = BK[site][mk2]; if (!geos.length) continue;
    const g = mergeIdx(geos, mk2 === 'cloth'); if (DBG) { VC[site + '.' + mk2] = g.attributes.position.count; } if (mk2 === 'stone') worldUV(g, 5.5, 5); else if (mk2 === 'pave') worldUV(g, 4, 4); else if (mk2 === 'stoneU') { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * .35, uv.getY(i) * .35); } else if (mk2 === 'wood') worldUV(g, 2); else if (mk2 === 'metal') worldUV(g, 1);
    if (mk2 !== 'cloth' && mk2 !== 'flame' && site !== 'far') addLit(g);
    g.computeBoundingSphere(); g.computeBoundingBox();
    const mk3 = mk2 === 'stoneU' ? 'stone' : mk2;
    const mat = site === 'gate' && mk2 !== 'cloth' ? matVariant(mk3, 'L') : site === 'bridge' ? matVariant(mk3, 'B') : MAT[mk3];
    const m = new THREE.Mesh(g, mat); m.name = site + '.' + mk2; m.castShadow = (mk2 !== 'cloth' && mk2 !== 'metal' && mk2 !== 'lattice' && mk2 !== 'paint') || site === 'gate'; m.receiveShadow = true;
    if (site === 'far') m.castShadow = false;
    if (site === 'wheel') { WHEEL.mesh = WHEEL.mesh || new THREE.Group(); WHEEL.mesh.add(m); continue; }
    K.scene.add(m);
  }
  if (WHEEL.mesh) { WHEEL.mesh.position.copy(WHEEL.pos); WHEEL.mesh.rotation.set(0, WHEEL.ry, 0, 'YXZ'); K.scene.add(WHEEL.mesh); }
  // lanterns (instanced)
  const lg = lanternGeo(), cg = chimeGeo();
  const o = new THREE.Object3D();
  const lgLo = lanternGeoLo();
  for (const [br, near] of [[false, true], [false, false], [true, false]]) { const L = LANT.filter(l => !!l.b === br && (br || (l.p.distanceTo(KEYCAM) < 45) === near)); if (!L.length) continue;
    const im = new THREE.InstancedMesh(near ? lg : lgLo, br ? matVariant('glow', 'B') : MAT.glow, L.length);
    L.forEach((l, i) => { o.position.copy(l.p); o.scale.setScalar(l.s); o.rotation.set(0, br ? 0 : K.hash(i, 5) * 3, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.castShadow = false; im.receiveShadow = false; im.computeBoundingSphere(); K.scene.add(im); }
  // the lanterns nearest the gate pavilion light its soffit (fake bounce)
  { const c = new V3(GP.C[0], 68, GP.C[1]); const near = ARCH.lanterns.filter(l => l.pos.distanceTo(c) < 14).sort((a, b) => a.pos.distanceTo(c) - b.pos.distanceTo(c)).slice(0, 6);
    near.forEach((l, i) => LANU[i].set(l.pos.x, l.pos.y, l.pos.z, 1.5 * l.s * l.s)); }
  const ic = new THREE.InstancedMesh(cg, MAT.glow, CHIME.length);
  CHIME.forEach((l, i) => { o.position.copy(l.p); o.scale.setScalar(l.s); o.rotation.set(0, 0, 0); o.updateMatrix(); ic.setMatrixAt(i, o.matrix); }); ic.computeBoundingSphere(); K.scene.add(ic);
  if (WHEELS.length) { const wg = wheelGeo(); const iw = new THREE.InstancedMesh(wg, MAT.wheel, WHEELS.length); WHEELS.forEach((p, i) => { o.position.copy(p); o.scale.setScalar(1); o.rotation.set(0, 0, 0); o.updateMatrix(); iw.setMatrixAt(i, o.matrix); }); iw.castShadow = true; iw.receiveShadow = true; iw.computeBoundingSphere(); K.scene.add(iw); }
  // flume water: thin glossy ribbon with flowing streaks
  if (WATER.length) { const wm = K.mat({ key: 'archFlume', color: 0x3a7f86, roughness: .05, metalness: 0, envMapIntensity: 1.5, frag: `{ float f = texture2D(uNoiseTex, vec2(vUv.x*.5, vUv.y*.6 - uTime*.9)).r; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.85,.92,.95), smoothstep(.55,.75,f)); }`, vertPars: 'varying vec2 vUv;', vert: 'vUv = uv;', fragPars: 'varying vec2 vUv;' });
    for (const p of WATER) { const g = sweep(p, [[-.36, 0], [.36, 0]], { vs: .5 }); K.scene.add(new THREE.Mesh(g, wm)); } }
}
function lanternGeoLo() {
  const parts = []; const add = (g, col, k, m) => { if (m) g.applyMatrix4(m); prep(g, col); const n = g.attributes.position.count; g.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(n).fill(k), 1)); parts.push(g); };
  add(lathe([[0.001, .02], [.12, .0], [.2, -.06], [.26, -.18], [.25, -.3], [.2, -.4], [.12, -.45], [.001, -.46]], 8), [.42, .02, .01], 0, mk(0, -.31, 0));
  add(cyl(.11, .11, .06, 6), C.gold, 1, mk(0, -.3, 0)); add(cyl(.04, .01, .5, 4), [.72, .07, .03], 2, mk(0, -1.05, 0));
  const m = mergeIdx(parts); const aK = []; for (const p of parts) aK.push(...p.attributes.aK.array); m.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(aK), 1)); return m;
}
function lanternGeo() {
  const parts = []; const add = (g, col, k, m) => { if (m) g.applyMatrix4(m); prep(g, col); const n = g.attributes.position.count; g.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(n).fill(k), 1)); parts.push(g); };
  add(cyl(.006, .006, .25, 3), C.dark, 2, mk(0, -.125, 0));
  add(cyl(.05, .05, .05, 8), C.gold, 1, mk(0, -.255, 0));
  add(lathe([[.03, 0], [.1, -.01], [.13, -.04], [.14, -.07], [.001, -.07]], 14), C.gold, 1, mk(0, -.26, 0));
  add(lathe([[0.001, 0], [.14, -.02], [.22, -.08], [.26, -.18], [.25, -.3], [.2, -.4], [.12, -.45], [.001, -.46]], 22), [.42, .02, .01], 0, mk(0, -.31, 0));
  add(lathe([[.001, 0], [.13, 0], [.12, -.03], [.08, -.06], [.03, -.07], [.001, -.07]], 14), C.gold, 1, mk(0, -.76, 0));
  add(sph(.035, 8, 6), C.gold, 1, mk(0, -.86, 0));
  add(cyl(.018, .018, .1, 6), [.75, .08, .03], 2, mk(0, -.94, 0));
  add(sph(.03, 6, 4), C.gold, 1, mk(0, -1.0, 0));
  add(cyl(.045, .012, .55, 10), [.72, .07, .03], 2, mk(0, -1.3, 0));
  const m = mergeIdx(parts); const aK = []; for (const p of parts) aK.push(...p.attributes.aK.array); m.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(aK), 1)); return m;
}
function chimeGeo() {
  const parts = []; const add = (g, col, k, m) => { if (m) g.applyMatrix4(m); prep(g, col); const n = g.attributes.position.count; g.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(n).fill(k), 1)); parts.push(g); };
  add(cyl(.006, .006, .15, 3), C.dark, 2, mk(0, -.075, 0));
  add(lathe([[0.001, 0], [.05, -.01], [.07, -.06], [.09, -.2], [.1, -.22], [.001, -.22]], 10), C.bronze, 1, mk(0, -.15, 0));
  add(cyl(.004, .004, .2, 3), C.dark, 2, mk(0, -.45, 0)); add(box(.12, .16, .01), C.gold, 1, mk(0, -.6, 0));
  const m = mergeIdx(parts); const aK = []; for (const p of parts) aK.push(...p.attributes.aK.array); m.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(aK), 1)); return m;
}
function wheelGeo() {
  const parts = [];
  const g1 = lathe([[0.001, 0], [.16, 0], [.17, .04], [.15, .06], [.16, .4], [.17, .44], [.12, .48], [.03, .52], [.03, .6], [0.001, .6]], 16); prep(g1, [.85, .55, .2]); parts.push(g1);
  const g2 = cyl(.155, .155, .3, 16, true); g2.translate(0, .23, 0); prep(g2, [.5, .06, .03]); parts.push(g2);
  const g3 = cyl(.02, .02, 1.6, 4); g3.translate(0, .8, 0); prep(g3, C.dark); parts.push(g3);
  return mergeIdx(parts);
}

K.reg('arch', {
  init() {
    const t0 = performance.now(), n0 = K.scene.children.length;
    bakeAll(); makeMats();
    const run = (n, f) => { try { f(); } catch (e) { K.fail('arch.' + n, e); } XF = new M4(); STK.length = 0; };
    run('gate', siteGate); run('mid', midTerrace); run('bridge', ropeBridge); run('summit', summit); run('hanging', hangingHalls); run('stair', cliffStair);
    run('gallery', galleryBridge); run('wheel', waterWheel); run('wheelMesh', wheelMesh); run('lake', lakeside); run('far', farShrines);
    finalize(); this.objs = K.scene.children.slice(n0);
    this.ms = performance.now() - t0; if (DBG) console.warn('arch counts', 'lanterns', LANT.length, 'chimes', CHIME.length, 'wheels', WHEELS.length, 'smoke', ARCH.smoke.length, 'keepOut', ARCH.keepOut.length, 'ms', this.ms | 0, JSON.stringify(VC));
  },
  update(F) {
    ARCHU.uLit.value = K.env.lanterns || 0;
    if (WHEEL.mesh) WHEEL.mesh.rotation.set(-F.t * 0.55, WHEEL.ry, 0, 'YXZ');
  }
});
