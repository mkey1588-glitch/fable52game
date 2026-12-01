// ============================================================================
// 20_terrain — the GROUND: lake bed, pebble beaches, grassy banks, forested hills out to the far plane.
//   geometry : nested square rings (2 m cells around the lake, doubling outward to ±12 km), heights from K.world.h,
//              ring borders stitched so there are no cracks
//   material : height/slope/noise layering — lake-bed sand and stones darkening with depth, wet pebble beach,
//              grass and leaf litter, and beyond ~300 m a baked forest-canopy map (pines with maple/ginkgo patches)
//   also     : scatters shoreline boulders through K.rock (25_rock.js draws them with the rock material)
// The lake surface itself is 45_water.js. Exports K.terrain = { mesh, mat, tex }.
// ============================================================================
const W = K.world, { sat, lerp, smooth } = K, CX = -14, CZ = 96;
const terrain = K.terrain = { tex: {} };

function buildGeo() {
  const N = 192, LV = 7, pos = [], nrm = [], idx = [];
  for (let l = 0; l < LV; l++) {
    const c = 2 * Math.pow(2, l), half = N / 2 * c, base = pos.length / 3, id = new Int32Array((N + 1) * (N + 1)).fill(-1);
    const hole = (i, j) => l > 0 && i > N / 4 && i < 3 * N / 4 && j > N / 4 && j < 3 * N / 4;       // strictly inside the finer level
    const H = (i, j) => W.h(CX - half + i * c, CZ - half + j * c);
    let n = 0;
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
      if (hole(i, j)) continue;
      const x = CX - half + i * c, z = CZ - half + j * c; let y = H(i, j);
      // outer border of a finer level: odd vertices sit exactly on the coarser level's edge
      if (l < LV - 1) { if ((j === 0 || j === N) && (i & 1)) y = (H(i - 1, j) + H(i + 1, j)) / 2; else if ((i === 0 || i === N) && (j & 1)) y = (H(i, j - 1) + H(i, j + 1)) / 2; }
      const e = c * .5, nx = W.h(x - e, z) - W.h(x + e, z), nz = W.h(x, z - e) - W.h(x, z + e), il = 1 / Math.hypot(nx, 2 * e, nz);
      pos.push(x, y, z); nrm.push(nx * il, 2 * e * il, nz * il); id[j * (N + 1) + i] = base + n++;
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const a = id[j * (N + 1) + i], b = id[j * (N + 1) + i + 1], d = id[(j + 1) * (N + 1) + i], e = id[(j + 1) * (N + 1) + i + 1];
      if (a < 0 || b < 0 || d < 0 || e < 0) continue; idx.push(a, d, b, b, d, e);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setIndex(idx);
  return g;
}

function bakeCanopy() {
  // tree crowns seen from above: rg normal, b crown shading (dark gaps between crowns), a crown id
  const GL = /* glsl */`
    vec3 pv(vec2 p, vec2 per){ vec2 n=floor(p), f=fract(p); float d1=8., d2=8., id=0.;
      for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(i,j), c=mod(n+g, per), o=kHash22(c+.5), r=g+o-f; float d=dot(r,r); if(d<d1){ d2=d1; d1=d; id=kHash12(c+7.7); } else if(d<d2) d2=d; }
      return vec3(sqrt(d1), sqrt(d2)-sqrt(d1), id); }
    float pnz(vec2 p, vec2 per){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(kHash12(mod(i,per)),kHash12(mod(i+vec2(1,0),per)),f.x), mix(kHash12(mod(i+vec2(0,1),per)),kHash12(mod(i+vec2(1,1),per)),f.x), f.y); }
    float hgt(vec2 uv){ vec3 a = pv(uv*13., vec2(13.)), b = pv(uv*29.+4., vec2(29.));
      return max((1. - a.x*1.25)*(.6 + .6*a.z), (1. - b.x*1.3)*.55*(.5 + b.z)) + .10*pnz(uv*90., vec2(90.)) + .05*pnz(uv*220., vec2(220.)); }`;
  return K.bake(1024, 1024, GL + /* glsl */`
    vec4 bake(vec2 uv){ float e = 1./1024., h = hgt(uv);
      vec3 n = normalize(vec3(-(hgt(uv+vec2(e,0.)) - hgt(uv-vec2(e,0.)))/(2.*e)*.022, -(hgt(uv+vec2(0.,e)) - hgt(uv-vec2(0.,e)))/(2.*e)*.022, 1.));
      vec3 a = pv(uv*13., vec2(13.)), b = pv(uv*29.+4., vec2(29.)); float id = (1. - a.x*1.25)*(.6 + .6*a.z) > (1. - b.x*1.3)*.55*(.5 + b.z) ? a.z : b.z;
      return vec4(n.xy*.5+.5, clamp(h*1.15 - .1, 0., 1.), id); }`);
}

K.reg('terrain', {
  init() {
    const R = K.rock; R.bakeGround(); const T = terrain.tex; T.gndA = R.tex.gndA; T.gndN = R.tex.gndN; T.canopy = bakeCanopy();
    const mat = terrain.mat = K.mat({
      roughness: .95, metalness: 0, envMapIntensity: .4, key: 'terrain',
      uniforms: { tGA: { value: T.gndA }, tGN: { value: T.gndN }, tCan: { value: T.canopy } },
      fragPars: /* glsl */`uniform sampler2D tGA, tGN, tCan; vec3 S(float r, float g, float b){ return pow(vec3(r,g,b), vec3(2.2)); }`,
      frag: /* glsl */`
        vec3 P = vWPos; float y = P.y, dist = length(P - cameraPosition);
        float n1 = texture2D(uNoiseTex, P.xz*.0019).r, n2 = texture2D(uNoiseTex, P.xz*.013 + .3).r, n3 = texture2D(uNoiseTex, P.xz*.09 + .7).a, rg = texture2D(uNoiseTex, P.xz*.031).g;
        vec4 gA = texture2D(tGA, P.xz/6.), gN = texture2D(tGN, P.xz/6.), gA2 = texture2D(tGA, P.xz/1.7 + .37), gN2 = texture2D(tGN, P.xz/1.7 + .37);
        float nearK = 1. - smoothstep(60., 220., dist);
        vec2 bn = (gN.xy*2.-1.) + (gN2.xy*2.-1.)*.8*nearK; float cav = gN.b * mix(1., .55 + .9*gN2.b, nearK), stone = max(gA.a, gA2.a*nearK*.8);
        vec3 peb = mix(gA.rgb, gA2.rgb, .45*nearK);
        // ---- land: grass, forest floor, leaf litter, bare soil on the paths of water
        float fib = gN.a*.6 + gN2.a*.4;
        vec3 grass = mix(S(.20,.34,.10), S(.46,.56,.16), fib) * (.7 + .6*n2); grass = mix(grass, S(.55,.52,.20), smoothstep(.55,.8,n3)*.5);
        vec3 floorC = mix(S(.30,.24,.15), S(.42,.30,.16), n3) * (.7 + .5*cav);
        vec3 litter = mix(S(.74,.30,.10), S(.84,.60,.16), step(.5, fract(gA.a*7.3 + gN2.a*3.))) ;
        float forest = smoothstep(.42, .62, n1*.6 + n2*.4);                              // where trees stand: darker floor, litter
        vec3 land = mix(grass, floorC, forest*.7);
        land = mix(land, litter, smoothstep(.62, .8, gN2.a)*(.25 + .55*forest)*nearK*step(.45, n3));
        land = mix(land, peb*.9, stone * smoothstep(.5, .75, rg) * .9);                 // stony patches
        land *= .55 + .7*cav;
        // ---- shore: wet pebbles at the waterline, pale dry gravel and sand above
        float shoreN = (n2 - .5)*1.4 + (n3 - .5)*.5;
        float beach = 1. - smoothstep(.6, 1.7, y + shoreN*.7);
        vec3 sand = mix(S(.80,.74,.60), S(.70,.62,.48), n3) * (.75 + .4*cav);
        vec3 shore = mix(sand, peb, clamp(stone*1.3 + smoothstep(.35,.6,n2)*.5, 0., 1.));
        float wetb = 1. - smoothstep(.05, .5, y + (n3 - .5)*.3);
        shore *= mix(1., .5, wetb);
        vec3 col = mix(land, shore, beach);
        // ---- lake bed: pale sand and stones in the shallows, ripples, weed, darker silt with depth
        float under = 1. - smoothstep(-.4, .1, y), depth = max(-y, 0.);
        float rip = sin(P.x*5.5 + sin(P.z*1.3)*2. + n2*12.) * .5 + .5;
        vec3 bed = mix(S(.84,.80,.66), S(.66,.62,.50), n3*.6 + rip*.25);
        bed = mix(bed, peb*1.05, clamp(stone*1.2*(1. - smoothstep(1., 7., depth)) + smoothstep(.6,.8,rg)*.6, 0., 1.));
        bed = mix(bed, S(.16,.30,.16), smoothstep(.55, .75, n2*.6 + n3*.4) * smoothstep(.5, 3., depth) * .7);   // weed beds
        bed = mix(bed, S(.20,.33,.34), smoothstep(1.5, 14., depth)*.9) * (.6 + .5*cav);
        col = mix(col, bed, under);
        // ---- far: the forest canopy
        float farK = smoothstep(240., 520., dist) * smoothstep(1.5, 4., y);
        vec4 cn = texture2D(tCan, P.xz/52.), cn2 = texture2D(tCan, P.xz/260. + .21);
        float fk2 = smoothstep(900., 2600., dist); vec4 cc = mix(cn, cn2, fk2);
        float patchM = smoothstep(.56, .74, texture2D(uNoiseTex, P.xz*.0017 + .5).r*.7 + n2*.3);
        float idc = cc.a;
        vec3 pine = mix(S(.07,.19,.07), S(.20,.36,.11), fract(idc*5.3));
        vec3 leafC = idc < .35 ? S(.74,.15,.07) : idc < .7 ? S(.88,.42,.09) : S(.90,.72,.16);
        vec3 canopy = mix(pine, leafC*.8, step(.45, fract(idc*3.7)) * patchM) * (.2 + 1.0*cc.b) * (.7 + .5*n1);
        col = mix(col, canopy, farK);
        bn = mix(bn*1.1, (cc.xy*2.-1.)*2.2, farK);
        diffuseColor.rgb = col;
        roughnessFactor = mix(mix(.95, .55, wetb*beach), .9, max(farK, under*.3));
        vec3 wn = normalize(kN + vec3(bn.x, 0., bn.y)*.55);
        normal = normalize((viewMatrix * vec4(wn, 0.)).xyz);`,
      // the last kilometres dissolve into the horizon haze so the edge of the world never shows
      fragEnd: `gl_FragColor.rgb = mix(gl_FragColor.rgb, kFogColor(normalize(vWPos - cameraPosition)), smoothstep(6500., 11500., length(vWPos.xz - cameraPosition.xz)));`,
    });
    const m = terrain.mesh = new THREE.Mesh(buildGeo(), mat); m.receiveShadow = true; m.frustumCulled = false; m.name = 'terrain'; m.renderOrder = 3; K.scene.add(m);   // after the rock, so hidden ground costs nothing
    // ---- shoreline rocks and boulder fields (drawn by the rock module with the limestone material)
    R.shore = (put, rb) => {
      const shoreR = a => { let lo = 100, hi = 460; for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2; if (W.h(CX + Math.cos(a) * mid, CZ + Math.sin(a) * mid) < .2) lo = mid; else hi = mid; } return lo; };
      for (let k = 0; k < 420; k++) {
        const a = rb() * Math.PI * 2, r0 = shoreR(a), n = rb() < .5 ? 1 : 2 + (rb() * 5 | 0), cr = r0 + (rb() - .55) * 16, cx = CX + Math.cos(a) * cr, cz = CZ + Math.sin(a) * cr;
        for (let i = 0; i < n; i++) { const sz = .3 + 2.6 * Math.pow(rb(), 3), x = cx + (rb() - .5) * 7, z = cz + (rb() - .5) * 7; if (W.inSpire(x, 1, z, 2)) continue; put(x, W.h(x, z) + sz * (.05 + .2 * rb()), z, sz); }
      }
      for (let k = 0; k < 260; k++) {                                              // scattered on the banks and on the lake bed
        const a = rb() * Math.PI * 2, d = 60 + 520 * Math.sqrt(rb()), x = CX + Math.cos(a) * d, z = CZ + Math.sin(a) * d, sz = .4 + 2.2 * Math.pow(rb(), 2.5);
        if (W.inSpire(x, 1, z, 3)) continue; put(x, W.h(x, z) + sz * .12, z, sz);
      }
    };
  },
  update(F) {}
});
