// ============================================================================
// 65_air — everything that floats: the lake of cloud (a lit, animated mist surface over the far valleys
// + 6-way-lit volumetric puffs curling round the pillars), sun shafts, cranes at three depths, a hawk,
// swallows, sky lanterns and kites, drifting leaves / petals / butterflies / seeds / motes, incense smoke
// and lantern halos. Everything is a closed-form function of film time.
// Film-wide: all timed events read K.film.T / K.film.shots. Cranes on the lake scatter at T.rise; no birds in the storm sky (helix cut ->
// parting cut); the cloud tower the rival bursts out of at T.rival; beams through the breaking storm (T.rain0..T.rain1); at dusk the mist sea
// turns peach with pillar shadows, halos swell with K.env.lanterns, fireflies wake, and from T.lanterns 430 sky lanterns rise in a river.
// Exports K.air = { seaH(x,z,t), flocks, sprites, ... }.
// ============================================================================
const V3 = THREE.Vector3, { sat, lerp, smooth, rng } = K, W = K.world, U = K.U, R = K.renderer;
const air = K.air = { mist: 1, shafts: 1, life: 1 };
const KEYC = new V3(-58, 66.4, 184), KEYT = new V3(-4, 86, 60);
// film times (everything that is timed reads the director's table; the fallbacks are only for running without the film's beat sheet)
const FT = (K.film && K.film.T) || {}, FP = (K.film && K.film.P) || {}, tOf = (k, d) => FT[k] !== undefined ? FT[k] : d;
const shotT = (name, d) => { const sh = K.film && K.film.shots; if (sh) for (const x of sh) if (x[1] === name) return x[0]; return d; };
const TKEY = tOf('key', 25), TRISE = tOf('rise', 2.2), TRIVAL = tOf('rival', 37.5), TRAIN0 = tOf('rain0', 69.6), TRAIN1 = tOf('rain1', 76), TLAN = tOf('lanterns', 80);
const T_KEYCUT = shotT('key', 19.6), T_BIRDS_OFF = shotT('helix', 55.5), T_BIRDS_ON = shotT('part', 75), T_GATE_ON = shotT('window', 31.3), T_GATE_OFF = shotT('pursuit', 51);
const BCX = -14, BCZ = 96, SPAN = 11200;
const TAU = Math.PI * 2, SH_T = [8, 20, 40, 75, 130];
// key-camera frame (for placing things where the key shot wants them)
const KF = new V3().subVectors(KEYT, KEYC).setY(0).normalize(), KR = new V3(-KF.z, 0, KF.x);
// a point in the key camera's own frame: f metres ahead, r to the right, u up
const KF3 = new V3().subVectors(KEYT, KEYC).normalize(), KR3 = new V3().crossVectors(KF3, new V3(0, 1, 0)).normalize(), KU3 = new V3().crossVectors(KR3, KF3);
const keyLocal = (f, r, u) => KEYC.clone().addScaledVector(KF3, f).addScaledVector(KR3, r).addScaledVector(KU3, u);
const keyDir = (azDeg, elDeg, dist) => { const a = azDeg * Math.PI / 180, e = elDeg * Math.PI / 180, h = Math.cos(e) * dist; return new V3(KEYC.x + h * (KF.x * Math.cos(a) + KR.x * Math.sin(a)), KEYC.y + Math.sin(e) * dist, KEYC.z + h * (KF.z * Math.cos(a) + KR.z * Math.sin(a))); };

// ---------------------------------------------------------------- pillar map: r = signed distance to the nearest pillar wall at mist height, g = that pillar's height
function bakePillarMap() {
  const N = 1024, d = new Uint8Array(N * N * 2), NA = 48, tex = SPAN / N; for (let i = 0; i < N * N; i++) d[i * 2] = 255;
  for (const s of W.spires) {
    const y = Math.min(46, s.h * .4), rad = []; let rm = 0;
    for (let k = 0; k < NA; k++) { const r = W.spireR(s, y, k / NA * TAU); rad.push(r); rm = Math.max(rm, r); }
    const ext = rm + 172, i0 = Math.max(0, Math.floor((s.x - ext - BCX + SPAN / 2) / tex)), i1 = Math.min(N - 1, Math.ceil((s.x + ext - BCX + SPAN / 2) / tex));
    const j0 = Math.max(0, Math.floor((s.z - ext - BCZ + SPAN / 2) / tex)), j1 = Math.min(N - 1, Math.ceil((s.z + ext - BCZ + SPAN / 2) / tex));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const dx = BCX - SPAN / 2 + (i + .5) * tex - s.x, dz = BCZ - SPAN / 2 + (j + .5) * tex - s.z, dist = Math.hypot(dx, dz);
      let a = Math.atan2(dz, dx) / TAU; a = (a - Math.floor(a)) * NA; const k = Math.floor(a), f = a - k;
      const r = rad[k % NA] * (1 - f) + rad[(k + 1) % NA] * f, v = Math.max(0, Math.min(255, (dist - r + 30) / 200 * 255)) | 0, q = (j * N + i) * 2;
      if (v < d[q]) d[q] = v;
      if (dist - r < 26) d[q + 1] = Math.max(d[q + 1], Math.min(255, s.h / 500 * 255) | 0);      // g = height of the pillar here (for its shadow on the mist)
    }
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
// radius table of a pillar at height y (64 azimuths) -> fast lookups for orbiting mist
const radTable = (s, y) => { const a = new Float32Array(64); for (let k = 0; k < 64; k++) a[k] = W.spireR(s, y, k / 64 * TAU); return a; };
const radAt = (tb, th) => { let a = th / TAU; a = (a - Math.floor(a)) * 64; const k = Math.floor(a), f = a - k; return tb[k & 63] * (1 - f) + tb[(k + 1) & 63] * f; };

// ---------------------------------------------------------------- the mist sea (GLSL shared by vertex + fragment, mirrored on the CPU as air.seaH)
const SEA_GLSL = /* glsl */`
uniform sampler2D tPil; uniform vec4 uSea;  // xy basin centre, z 1/span, w amount
float pilSD(vec2 x){ return texture2D(tPil, (x - uSea.xy)*uSea.z + .5).r*200. - 30.; }
float seaEnv(vec2 x){ vec2 dc = x - uSea.xy; float r = length(dc), ang = atan(dc.y, dc.x)/6.2831853;
  float tg = smoothstep(.42, .75, texture2D(uNoiseTex, vec2(ang*2., .37)).r);     // tongues pouring into the basin
  float rin = 430. - 190.*tg;
  return smoothstep(rin, rin + 460., r); }
// long shadow of the pillars on the mist: sphere-trace the distance map toward the sun, soft edge widening with distance
float pilShadow(vec3 wp){ vec2 l2 = normalize(uSunDir.xz); float tanE = uSunDir.y/max(length(uSunDir.xz), 1e-3), s = 6., res = 1.;
  for(int i=0;i<18;i++){ vec2 m = texture2D(tPil, (wp.xz + l2*s - uSea.xy)*uSea.z + .5).rg; float sd = m.r*200. - 30., hRay = wp.y + s*tanE;
    if(hRay > 480.) break;
    float tall = smoothstep(-8., 10., m.g*500. - hRay);
    res = min(res, mix(1., clamp(.5 + sd/(3. + s*.05), 0., 1.), tall));
    s += max(sd*.9, 6. + s*.03); }
  return res; }
// det = 0: smooth shape for the mesh · det = 1: with the small billows (shading). Billows = round-capped Worley cells (cauliflower heads).
float cap(float f){ f *= 1.3; return sqrt(max(1. - f*f, 0.)); }
float seaH(vec2 x, float env, float det){ vec2 w = uWind.xy;
  float s1 = texture2D(uNoiseTex, x/1700. - w*uTime*.0013).r;                           // swell
  float h = (s1 - .5)*30. + cap(texture2D(uNoiseTex, x/1560. + 7.3 - w*uTime*.0026).b)*(16. + 14.*s1);
  if(det > .5) h += cap(texture2D(uNoiseTex, x/520. + 3.1 - w*uTime*.007).b)*7.5 + cap(texture2D(uNoiseTex, x/170. + 5.7 - w*uTime*.016).b)*2.4;
  return mix(2., 26., env) + env*h; }
`;
air.seaH = (x, z) => { const r = Math.hypot(x - BCX, z - BCZ), env = smooth(330, 710, r); return lerp(3, 40, env) + env * (K.noise2(x / 300, z / 300) - .5) * 20; };   // coarse CPU estimate (no waves)

// ---------------------------------------------------------------- bird geometry
// model space: +Z forward, +Y up, metres. Attribute aW = (side ±1 | 0, distance from the shoulder along the span, 1 for wing vertices)
function birdGeo(o) {
  const P = [], Nn = [], C = [], Wt = [], I = [];
  const add = (x, y, z, nx, ny, nz, c, w) => { P.push(x, y, z); Nn.push(nx, ny, nz); C.push(c[0], c[1], c[2]); Wt.push(w[0], w[1], w[2]); return P.length / 3 - 1; };
  const loft = (rings, seg) => { const b = P.length / 3;
    rings.forEach(r => { for (let i = 0; i < seg; i++) { const a = i / seg * TAU, nx = Math.cos(a), ny = Math.sin(a); add((r.x || 0) + nx * r.rx, r.y + ny * r.ry, r.z, nx, ny, 0, typeof r.c === 'function' ? r.c(nx, ny) : r.c, [0, 0, 0]); } });
    for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < seg; i++) { const a = b + j * seg + i, bb = b + j * seg + (i + 1) % seg, c = a + seg, d = bb + seg; I.push(a, bb, c, bb, d, c); } };
  loft(o.body, o.seg || 8);
  for (const L of (o.legs || [])) loft(L, 4);
  // wings
  const w = o.wing, ns = w.ns || 9, nc = 4;
  for (const sd of [-1, 1]) { const b = P.length / 3;
    for (let i = 0; i <= ns; i++) for (let j = 0; j <= nc; j++) { const s = i / ns, c = j / nc, ch = w.chord(s), z = w.lead(s) - c * ch;
      add(sd * (w.sx + s * w.L), w.sy + .08 * ch * Math.sin(Math.PI * c) * (1 - s), z, 0, 1, 0, w.col(s, c), [sd, s * w.L, 1]); }
    for (let i = 0; i < ns; i++) for (let j = 0; j < nc; j++) { const a = b + i * (nc + 1) + j, bb = a + 1, c = a + nc + 1, d = c + 1; if (sd > 0) I.push(a, c, bb, bb, c, d); else I.push(a, bb, c, bb, d, c); } }
  // flat extras (tail fans): [[x,y,z]...] triangles
  for (const f of (o.flats || [])) { const b = P.length / 3; for (const v of f.v) add(v[0], v[1], v[2], 0, 1, 0, f.c, [0, 0, 0]); for (let i = 1; i < f.v.length - 1; i++) I.push(b, b + i + 1, b + i); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute(Wt, 3)); g.setIndex(I);
  return g;
}
const WH = [.93, .93, .9], BK = [.035, .035, .04], RD = [.75, .05, .03];
const craneGeo = () => birdGeo({
  body: [
    { z: -.52, y: 0, rx: .012, ry: .008, c: WH }, { z: -.43, y: 0, rx: .075, ry: .04, c: WH }, { z: -.30, y: 0, rx: .13, ry: .11, c: WH }, { z: -.10, y: 0, rx: .165, ry: .15, c: WH },
    { z: .10, y: 0, rx: .165, ry: .15, c: WH }, { z: .25, y: .005, rx: .12, ry: .115, c: WH }, { z: .35, y: .012, rx: .07, ry: .07, c: WH }, { z: .43, y: .018, rx: .05, ry: .05, c: BK },
    { z: .80, y: .035, rx: .04, ry: .04, c: BK }, { z: .92, y: .042, rx: .042, ry: .044, c: (nx, ny) => ny > .1 ? WH : BK }, { z: .985, y: .046, rx: .052, ry: .054, c: (nx, ny) => ny > .35 ? RD : BK },
    { z: 1.04, y: .044, rx: .036, ry: .036, c: (nx, ny) => ny > .5 ? RD : BK }, { z: 1.07, y: .04, rx: .02, ry: .022, c: [.5, .47, .28] }, { z: 1.27, y: .034, rx: .004, ry: .004, c: [.55, .5, .3] }],
  legs: [-1, 1].map(s => [{ x: s * .05, z: -.25, y: -.08, rx: .024, ry: .024, c: BK }, { x: s * .035, z: -.7, y: -.05, rx: .02, ry: .02, c: BK }, { x: s * .03, z: -1.1, y: -.04, rx: .018, ry: .018, c: BK }, { x: s * .03, z: -1.2, y: -.055, rx: .03, ry: .012, c: BK }]),
  wing: { sx: .12, sy: .05, L: 1.16, lead: s => .17 - .11 * s * s, chord: s => s < .72 ? .37 * (1 - .22 * s) : lerp(.31, .09, Math.pow((s - .72) / .28, 1.5)),
    col: (s, c) => (s > .86 || (c > .52 && s > .06 && s < .9)) ? BK : WH },
});
const BR = [.2, .13, .075], BR2 = [.36, .26, .15], CRM = [.62, .55, .42];
const hawkGeo = () => birdGeo({
  body: [{ z: -.3, y: 0, rx: .03, ry: .02, c: BR }, { z: -.2, y: 0, rx: .075, ry: .06, c: BR }, { z: 0, y: 0, rx: .1, ry: .09, c: (nx, ny) => ny < -.3 ? CRM : BR }, { z: .16, y: .005, rx: .085, ry: .08, c: (nx, ny) => ny < -.3 ? CRM : BR },
    { z: .27, y: .012, rx: .055, ry: .055, c: BR2 }, { z: .33, y: .012, rx: .04, ry: .04, c: [.5, .42, .3] }, { z: .39, y: .0, rx: .006, ry: .01, c: [.6, .5, .2] }],
  wing: { sx: .08, sy: .03, L: .92, ns: 10, lead: s => .16 - .05 * s * s, chord: s => s < .8 ? .4 * (1 - .12 * s) : lerp(.36, .14, (s - .8) / .2), col: (s, c) => (c > .8 || s > .9) ? [.07, .05, .04] : (c < .3 ? BR : BR2) },
  flats: [{ c: BR2, v: [[0, .01, -.2], [.2, .005, -.56], [.07, .005, -.6], [-.07, .005, -.6], [-.2, .005, -.56]] }],
});
const SB = [.03, .05, .1], SC = [.8, .76, .68];
const swallowGeo = () => birdGeo({ seg: 6,
  body: [{ z: -.075, y: 0, rx: .004, ry: .003, c: SB }, { z: -.04, y: 0, rx: .016, ry: .013, c: (nx, ny) => ny < -.2 ? SC : SB }, { z: .01, y: 0, rx: .021, ry: .019, c: (nx, ny) => ny < -.2 ? SC : SB },
    { z: .05, y: .002, rx: .017, ry: .016, c: (nx, ny) => ny < -.2 ? [.5, .16, .06] : SB }, { z: .075, y: .003, rx: .012, ry: .012, c: SB }, { z: .095, y: .002, rx: .002, ry: .002, c: BK }],
  wing: { sx: .016, sy: .006, L: .15, ns: 6, lead: s => .035 - .05 * s * s, chord: s => .05 * (1 - .85 * s), col: () => SB },
  flats: [{ c: SB, v: [[0, .002, -.05], [.012, .002, -.07], [.034, .002, -.16]] }, { c: SB, v: [[0, .002, -.05], [-.034, .002, -.16], [-.012, .002, -.07]] }],
});
// wing-beat vertex code shared by all birds. aFl = (rad/s, phase, seed, amplitude) · uWing = (shoulder x, inner-wing length, shoulder y, glide dihedral)
const BIRD_PARS = /* glsl */`
attribute vec3 aW; attribute vec4 aFl; uniform vec4 uWing;
vec2 wingTh(){ float ph = uTime*aFl.x + aFl.y;
  float gl = smoothstep(-.4, .1, sin(uTime*.31 + aFl.z*40.) + .6*sin(uTime*.83 + aFl.z*17.));
  float amp = aFl.w * mix(.06, 1., gl);
  float t1 = amp*.52*sin(ph) + uWing.w + .06*amp;
  float t2 = t1 + amp*.5*sin(ph - 1.15) - .1*amp + uWing.w*.6;
  return vec2(t1, t2); }
`;
const BIRD_NORMAL = `if(aW.z > .5){ vec2 th = wingTh(); float a = aW.y < uWing.y ? th.x : th.y; objectNormal = vec3(-aW.x*sin(a), cos(a), 0.); }`;
const BIRD_VERT = /* glsl */`{ vec2 th = wingTh(); float ph = uTime*aFl.x + aFl.y;
  if(aW.z > .5){ float d = aW.y; vec2 e = d < uWing.y ? d*vec2(cos(th.x), sin(th.x)) : uWing.y*vec2(cos(th.x), sin(th.x)) + (d - uWing.y)*vec2(cos(th.y), sin(th.y));
    float camber = transformed.y - uWing.z;
    transformed.x = aW.x*(uWing.x + e.x); transformed.y = uWing.z + e.y + camber; }
  transformed.y -= aFl.w * .035 * sin(ph) * (uWing.y*2.); }`;

// ---------------------------------------------------------------- flock circuits (closed loops: no pops, any time is valid)
// A flock flies a big ellipse whose near side passes through `p0` at the key time heading `hdg` (unit, horizontal).
function circuit(p0, hdg, a, b, yA, period, turn = 1, phi = .45) {
  const ex = hdg.clone(), ez = new V3(-hdg.z, 0, hdg.x).multiplyScalar(turn), cc = p0.clone().addScaledVector(ez, b), om = TAU / period;
  return (t, lag, lat, out, tan) => { const th = -Math.PI / 2 + om * (t - TKEY) - lag / a, c = Math.cos(th), s = Math.sin(th);
    out.set(cc.x + ex.x * a * c + ez.x * b * s, p0.y + yA * Math.sin((th + Math.PI / 2) + phi) - yA * Math.sin(phi), cc.z + ex.z * a * c + ez.z * b * s);
    tan.set(-ex.x * a * s + ez.x * b * c, yA * Math.cos(th + Math.PI / 2 + phi), -ex.z * a * s + ez.z * b * c).normalize();
    out.x += -tan.z * lat; out.z += tan.x * lat; return out; };
}

K.reg('air', {
  init() {
    const rnd = rng(6501), self = this, e = K.env;
    const n3 = (K.sky && K.sky.noise3D) ? K.sky.noise3D() : null;
    const tPil = bakePillarMap();
    const skyU = (K.sky && K.sky.U && K.sky.U.uCMap.value) ? K.sky.U : null;
    const SHADOW = skyU ? K.sky.shadowGLSL : 'float kCloudShadow(vec3 wp){ return 1.; }\n';
    const uSea = { value: new THREE.Vector4(BCX, BCZ, 1 / SPAN, 1) };

    // ============================================================ 1. the mist sea
    {
      const NR = 104, NA = 264, pos = new Float32Array((NR + 1) * NA * 3), idx = [];
      for (let j = 0; j <= NR; j++) { const r = 150 * Math.pow(6400 / 150, j / NR); for (let i = 0; i < NA; i++) { const a = (i + (j & 1) * .5) / NA * TAU, q = (j * NA + i) * 3; pos[q] = BCX + Math.cos(a) * r; pos[q + 1] = 0; pos[q + 2] = BCZ + Math.sin(a) * r; } }
      for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = j * NA + i, b = j * NA + (i + 1) % NA, c = a + NA, d = b + NA; idx.push(a, c, b, b, c, d); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
      const m = K.shaderMat({ transparent: true, depthWrite: false, side: THREE.DoubleSide,
        uniforms: Object.assign({ tPil: { value: tPil }, uSea }, skyU || {}),
        vertexShader: SEA_GLSL + /* glsl */`
          varying vec3 vW; varying float vEnv;
          void main(){ vec3 p = position; float env = seaEnv(p.xz), sd = pilSD(p.xz);
            float surf = exp(-max(sd, 0.)/26.) * (11. + 7.*sin(sd*.1 - uTime*.55 + p.x*.013));          // surf climbing the pillars
            p.y = seaH(p.xz, env, 0.) + surf*env; vW = p; vEnv = env; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
        fragmentShader: SEA_GLSL + SHADOW + /* glsl */`
          varying vec3 vW; varying float vEnv;
          void main(){ vec2 x = vW.xz; float env = vEnv; const float E = 2.5;
            float h0 = seaH(x, env, 1.), hx = seaH(x + vec2(E, 0.), env, 1.), hz = seaH(x + vec2(0., E), env, 1.);
            vec3 N = normalize(vec3(h0 - hx, E*.42, h0 - hz));
            vec3 Vv = cameraPosition - vW; float dist = length(Vv); vec3 V = Vv/dist;
            float ndl = dot(N, uSunDir), wrap = clamp((ndl + .1)/1.1, 0., 1.);
            vec2 l2 = normalize(uSunDir.xz); float hs = seaH(x + l2*38., env, 0.);
            float sh = 1. - .75*smoothstep(0., 14., hs - h0 - 6.);                                        // billows shadow the troughs behind them
            float ao = smoothstep(-6., 34., h0 - mix(2., 26., env) + 4.);                                 // deep troughs are darker
            float cs = kCloudShadow(vW) * mix(1., pilShadow(vW), .62);
            float du = smoothstep(0., .6, uEnv.z), grz = 1. - uSunDir.y;                                 // low sun: light skims the tops and fills the mist with glow
            vec3 amb = uSkyCol*.5 + vec3(.14, .15, .17)*(1. - .55*uEnv.x)*(1. - .7*du) + vec3(.30, .14, .11)*du;
            vec3 sunP = uSunCol * mix(vec3(1.), vec3(1.25, .86, .6), du);                                // peach
            vec3 col = sunP*(.29*(1. + .5*du)*mix(wrap, .35 + .65*wrap, grz*grz)*sh*cs*(.6 + .4*ao)) + amb*(.3 + .6*ao)*mix(.76, 1., cs);
            col += sunP*.3*pow(1. - max(dot(N, V), 0.), 4.)*pow(max(dot(-V, uSunDir)*.5 + .5, 0.), 3.)*sh*cs;   // silver lining
            col += sunP*du*.3*pow(max(dot(-V, normalize(vec3(uSunDir.x, 0., uSunDir.z))), 0.), 3.)*cs;   // the sea glows toward the setting sun
            float sd = pilSD(x), s3 = texture2D(uNoiseTex, x/170. + uTime*.004).a;
            float a = clamp(env*7. - (1. - s3)*1.6*(1. - smoothstep(.1, .5, env)), 0., 1.);
            a *= mix(.45, 1., smoothstep(-2., 16., sd)) * smoothstep(25., 100., dist) * mix(.8, 1., pow(1. - abs(V.y), 2.)) * uSea.w;
            col = kFog(col, vW) * mix(vec3(1.), vec3(1.16, .93, .8), du);
            gl_FragColor = vec4(col, a); }` });
      const mesh = this.sea = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 10; K.scene.add(mesh);
    }

    // ============================================================ 2. volumetric puffs: 6-way light maps baked from a 3D density
    {
      const BK_GLSL = (n3 ? 'uniform sampler3D uN3;\n#define N3(p) texture(uN3, p)\n' : '#define N3(p) vec4(kFbm((p)*9.), 1. - kVoronoi(((p).xy + (p).z*.7)*14.).x, kFbm((p)*5. + 3.), 0.)\n') + /* glsl */`
        uniform float uPass;
        float dens(vec3 p, vec2 tl){ float seed = tl.x + tl.y*4.; bool wisp = tl.y > 1.5;                    // rows 0-1 billowy heaps, rows 2-3 flatter banks
          vec3 q = p*(wisp ? vec3(.82, 1.75, 1.) : vec3(.9, 1.2, .95)); float r = length(q);
          vec3 s3 = seed*vec3(.37, .71, .13);
          vec4 n = N3(p*.3 + s3), n2 = N3(p*.56 + s3.yzx), n3 = N3(p*1.4 + s3.zxy);
          float d = 1.32 - r*1.0 - (1. - n.b)*.95 - (1. - n2.g)*(wisp ? .58 : .46) - (1. - n3.g)*.2;
          d -= smoothstep(.72, .98, max(abs(p.x), abs(p.y)))*1.5;
          return clamp(d*4.5, 0., 1.); }
        float lod(vec3 p, vec3 dir, vec2 tl){ float o = 0.; for(int k=0;k<3;k++) o += dens(p + dir*(float(k) + .5)*.24, tl); return exp(-o*.24*5.5); }
        vec4 bake(vec2 uv){ vec2 tl = floor(uv*4.), f = fract(uv*4.)*2. - 1.; float T = 1.; vec3 aP = vec3(0.), aN = vec3(0.);
          for(int i=0;i<18;i++){ vec3 p = vec3(f, 1. - (float(i) + .5)/9.); float d = dens(p, tl);
            if(d > 0.){ float a = 1. - exp(-d*(2./18.)*5.5);
              if(uPass < .5){ aP.xy += T*a*vec2(lod(p, vec3(1,0,0), tl), lod(p, vec3(0,1,0), tl)); aN.xy += T*a*vec2(lod(p, vec3(-1,0,0), tl), lod(p, vec3(0,-1,0), tl)); }
              else { aP.z += T*a*lod(p, vec3(0,0,1), tl); aN.z += T*a*lod(p, vec3(0,0,-1), tl); }
              T *= 1. - a; } }
          float al = (1. - T) * smoothstep(1., .9, max(abs(f.x), abs(f.y)));
          return uPass < .5 ? vec4(aP.x, aP.y, aN.x, aN.y) : vec4(aP.z, aN.z, al, 0.); }`;
      const bk = pass => K.bake(1024, 1024, BK_GLSL, { uniforms: { uN3: { value: n3 }, uPass: { value: pass } }, repeat: false });
      const tPA = bk(0), tPB = bk(1);
      const MAXS = this.MAXS = 840;
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
      const aP = this.aP = new THREE.InstancedBufferAttribute(new Float32Array(MAXS * 4), 4), aQ = this.aQ = new THREE.InstancedBufferAttribute(new Float32Array(MAXS * 4), 4);
      aP.setUsage(THREE.DynamicDrawUsage); aQ.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aP', aP); g.setAttribute('aQ', aQ);
      const m = K.shaderMat({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
        uniforms: Object.assign({ tPA: { value: tPA }, tPB: { value: tPB } }, skyU || {}),
        vertexShader: K.GLSL.fog + /* glsl */`
          attribute vec4 aP, aQ;   // xyz centre, size · roll, alpha, tile (+16 = smoke), stretch
          varying vec2 vUv; varying vec3 vLp, vLn; varying vec4 vFog; varying vec4 vK;
          void main(){ vec3 c = aP.xyz; vec3 cr = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), cu = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), cf = vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]);
            float cs = cos(aQ.x), sn = sin(aQ.x); vec3 ax = cr*cs + cu*sn, ay = cu*cs - cr*sn;
            float sunQ = floor(aQ.w/8.), str = aQ.w - sunQ*8.;                 // stretch + 8 * (sunlit 0..15)
            vec3 wp = c + (ax*position.x*str + ay*position.y) * aP.w;
            vec3 l = vec3(dot(uSunDir, ax), dot(uSunDir, ay), dot(uSunDir, cf));
            vLp = max(l, 0.); vLp *= vLp; vLn = max(-l, 0.); vLn *= vLn;
            float tile = mod(aQ.z, 16.); vK = vec4(aQ.y, step(15.5, aQ.z), 0., sunQ/15.);
            vec2 t = vec2(mod(tile, 4.), floor(tile/4.)); vUv = (t + position.xy*.5 + .5) / 4.;
            vec3 rd = normalize(c - cameraPosition); float tow = max(dot(rd, uSunDir), 0.);
            vK.z = 1. + 1.6*pow(tow, 5.);
            vFog = vec4(kFogColor(rd), kFogAmt(c));
            gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.); }`,
        fragmentShader: /* glsl */`
          uniform sampler2D tPA, tPB; varying vec2 vUv; varying vec3 vLp, vLn; varying vec4 vFog; varying vec4 vK;
          void main(){ vec4 A = texture2D(tPA, vUv), B = texture2D(tPB, vUv); float d = B.b;
            if(d < .004) discard;
            float litN = clamp((dot(vec3(A.r, A.g, B.r), vLp) + dot(vec3(A.b, A.a, B.g), vLn)) / max(d, .05), 0., 1.);   // 0 self-shadowed .. 1 facing the sun
            float al = d*d*(3. - 2.*d) * mix(.82, 1., d);                                    // feathered edge, never fully opaque
            // sunlit mist is brighter than any rock behind it: white with only a gentle self-shadow; in a pillar's shadow it turns pale sky-blue
            vec3 sunC = uSunCol * (.31 * vK.z) * (.8 + .3*litN) + uSkyCol*.14;
            vec3 shdC = (uSkyCol*.6 + vec3(.33, .36, .4)*(1. - .6*uEnv.x)*(1. - .62*uEnv.z) + vec3(.13, .07, .1)*uEnv.z) * (.9 + .15*litN);
            vec3 col = mix(shdC, sunC, vK.w);
            col = mix(col, uSunCol*(.2*vK.w)*(.7 + .45*litN) + uSkyCol*.45 + vec3(.26, .28, .31), step(.5, vK.y));    // incense smoke: sunlit blue-white
            col = mix(col, max(vFog.rgb, col*.9), vFog.a);
            gl_FragColor = vec4(col*al, al) * vK.x; }` });
      const mesh = this.puffs = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 11; K.scene.add(mesh);

      // ---- sprite definitions
      const S = this.S = [];
      const tileB = () => (rnd() * 8) | 0, tileF = () => 8 + ((rnd() * 8) | 0);
      // (a) bands curling round the hero pillars
      // (a) tongues of mist curling round the hero pillars: clusters of 3-4 overlapping puffs that creep round the rock
      const ring = (name, ys, nc, sz, om, alpha, off = .7, th0 = rnd() * TAU) => { const s = W[name]; if (!s) return;
        for (const y0 of ys) { const tb = radTable(s, y0), om1 = om * (.7 + .6 * rnd());
          for (let c = 0; c < nc; c++) { const thc = th0 + (c + rnd() * .5) / nc * TAU, n = 3 + (rnd() * 2 | 0), ac = alpha * (.55 + .6 * rnd());
            for (let i = 0; i < n; i++) { const z = sz * (.7 + .65 * rnd()); S.push({ k: 0, s, tb, y: y0 + (rnd() - .5) * 9 + i * 1.5, th: thc + (i - n / 2) * (z * 1.05 / s.r) + (rnd() - .5) * .08, om: om1, sz: z, off: off + rnd() * .25, al: ac * (.7 + .3 * rnd()), tile: rnd() < .55 ? tileF() : tileB(), st: 1.2 + rnd() * .5, roll: (rnd() - .5) * .35, ph: rnd() * TAU }); } } } };
      const ledge = (name, i, d = 3) => { const s = W[name]; if (!s) return 60; const L = W.spireLedges(s); return L.length ? L[Math.min(i, L.length - 1)] + d : s.h * .5; };
      ring('temple', [ledge('temple', 3)], 3, 12, .011, .44, .8, 1.2); ring('temple', [ledge('temple', 0)], 3, 12, .010, .42, .8, 4.2); ring('temple', [12], 3, 13, .009, .42);
      ring('wallL', [ledge('wallL', 1)], 2, 12, .010, .4, .8); ring('wallL', [10], 2, 12, .009, .4); ring('wallR', [ledge('wallR', 0), ledge('wallR', 3)], 2, 13, .010, .44, .8); ring('wallR', [10], 2, 12, .009, .4);
      ring('needleE', [ledge('needleE', 1), ledge('needleE', 3)], 2, 10, .012, .5, .8); ring('needleW', [ledge('needleW', 1), ledge('needleW', 3)], 2, 11, .012, .5, .8); ring('shelf', [ledge('shelf', 2)], 3, 13, .01, .5, .8); ring('isle', [6], 2, 7, .012, .36);
      // (b) low mist drifting over the lake
      for (let i = 0; i < 34; i++) { const a = rnd() * TAU, r = 40 + Math.sqrt(rnd()) * 300, x = BCX + Math.cos(a) * r, z = BCZ + Math.sin(a) * r; if (W.inSpire(x, 6, z, 26)) continue;
        S.push({ k: 1, x, y: 2 + rnd() * 5, z, len: 90 + rnd() * 120, v: 1.2 + rnd() * 1.6, sz: 16 + rnd() * 18, al: .12 + rnd() * .16, tile: tileF(), st: 1.3 + rnd() * .6, roll: (rnd() - .5) * .2, ph: rnd() }); }
      // (c) streams pouring through the gaps, from the far valleys into the basin
      for (let k = 0; k < 7; k++) { const a = -Math.PI * .5 + (k - 3) * .4 + (rnd() - .5) * .2, n = 8;
        for (let i = 0; i < n; i++) { const u = i / n; S.push({ k: 2, a: a + (rnd() - .5) * .1, r0: 700 + rnd() * 80, r1: 260 + rnd() * 60, u0: u, v: .012 + rnd() * .006, sz: 22 + rnd() * 18, al: .2 + rnd() * .16, tile: rnd() < .5 ? tileF() : tileB(), st: 1.6 + rnd(), roll: (rnd() - .5) * .6, ph: rnd() * TAU }); } }
      // (d) surf and crests on the far sea: puffs breaking round every pillar within 2.6 km, and loose crests
      for (const s of W.spires) { const d = Math.hypot(s.x - BCX, s.z - BCZ); if (d < 420 || d > 2700) continue; const n = d < 1300 ? 5 : 3;
        for (let i = 0; i < n; i++) { const th = rnd() * TAU, r = W.spireR(s, 45, th) + s.r * (.25 + rnd() * .5), sz = s.r * (.55 + rnd() * .5);
          S.push({ k: 3, x: s.x + Math.cos(th) * r, z: s.z + Math.sin(th) * r, y: 44 + rnd() * 16 + sz * .25, sz, al: .5 + rnd() * .3, tile: tileB(), st: 1.2 + rnd() * .8, roll: (rnd() - .5) * .8, ph: rnd() * TAU }); } }
      for (let i = 0; i < 110; i++) { const a = rnd() * TAU, r = 520 + Math.pow(rnd(), 1.4) * 1700, x = BCX + Math.cos(a) * r, z = BCZ + Math.sin(a) * r, sz = 34 + rnd() * 60; if (W.inSpire(x, 50, z, sz * .7)) continue;
        S.push({ k: 3, x, z, y: 46 + rnd() * 14 + sz * .2, sz, al: .35 + rnd() * .35, tile: rnd() < .5 ? tileB() : tileF(), st: 1.4 + rnd() * 1.4, roll: (rnd() - .5) * .5, ph: rnd() * TAU }); }
      // (e) incense smoke (sources from the architecture, if any)
      const smoke = (K.arch && K.arch.smoke) || [];
      smoke.slice(0, 8).forEach((sm, j) => { const p = sm.pos || sm; for (let i = 0; i < 24; i++) S.push({ k: 4, x: p.x, y: p.y, z: p.z, s: sm.s || 1, u0: i / 24, ph: rnd() * TAU + j, tile: tileF(), roll: rnd() * TAU }); });
      // (f) the dragons: curling vortices in the hero's wake · cloud streamers dragged by the rival · the halo it tore out of the cloud
      for (let i = 0; i < 18; i++) S.push({ k: 5, i, u0: i / 18, ph: rnd() * TAU, dir: i % 2 ? 1 : -1, tile: tileB(), r: rnd() });
      for (let i = 0; i < 20; i++) S.push({ k: 6, i, tau: .5 + i * .3 + rnd() * .15, ph: rnd() * TAU, tile: tileF(), r: rnd() });
      for (let i = 0; i < 18; i++) S.push({ k: 7, i, a: (i + rnd() * .6) / 18 * TAU, ph: rnd() * TAU, tile: tileB(), r: rnd(), sz: 22 + rnd() * 16 });
      // (g) the cloud the golden one bursts out of: a low cumulus tower standing across its path (it merges with the big tower behind it in the sky)
      for (let i = 0; i < 56; i++) { const a = rnd() * TAU, rr = Math.pow(rnd(), .6), up = rnd() * 2 - .75;
        S.push({ k: 8, i, ox: Math.cos(a) * rr, oy: up, oz: Math.sin(a) * rr, ax: rnd() * 2 - 1, sz: 34 + rnd() * 44, tile: tileB(), ph: rnd() * TAU, r: rnd(), roll: (rnd() - .5) * .8 }); }
      this.order = new Uint16Array(MAXS); this.depth = new Float32Array(MAXS); this.buf = new Float32Array(MAXS * 8);
    }

    // ============================================================ 3. sun beams in the mist between the pillars
    // Broad camera-facing slabs along the sun direction. Their light is broken up by a noise field that is anchored in the world
    // (in the plane across the sun), and they exist only in the mist layer — no straight white stripes.
    {
      const pairs = [['temple', 'wallR'], ['temple', 'needleE'], ['needleE', 'shelf'], ['temple', 'needleW'], ['wallL', 'temple'], ['wallL', 'needleW'], ['temple', 'isle'], ['wallR', 'shelf']], P = [], Q = [];
      const sd = e.sunDir;
      for (const [a, b] of pairs) { const A = W[a], B = W[b]; if (!A || !B) continue;
        for (let k = 0; k < 1; k++) { const u = .4 + .2 * rnd(), mx = lerp(A.x, B.x, u), mz = lerp(A.z, B.z, u), my = 8 + rnd() * 10, up = 80 + rnd() * 30;
          P.push(mx + sd.x * up, my + sd.y * up, mz + sd.z * up, 0); Q.push(up + 30, 8 + rnd() * 6, .7 + rnd() * .5, rnd() * TAU); } }
      // after the rain: great beams slanting down through the broken cloud onto the valley (aP.w = 1)
      for (let k = 0; k < 11; k++) { const a = rnd() * TAU, rr = 40 + rnd() * 330, bx = -8 + Math.cos(a) * rr, bz = 70 + Math.sin(a) * rr, by = 30 + rnd() * 110, up = 620 + rnd() * 200;
        P.push(bx + sd.x * up, by + sd.y * up, bz + sd.z * up, 1); Q.push(up + 120, 16 + rnd() * 34, .6 + rnd() * .6, rnd() * TAU); }
      const n = this.nShaft = P.length / 4, g = new THREE.InstancedBufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
      g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(P), 4)); g.setAttribute('aQ', new THREE.InstancedBufferAttribute(new Float32Array(Q), 4)); g.instanceCount = n;
      const m = K.shaderMat({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uAmt: { value: 1 }, uBrk: { value: 0 } },
        vertexShader: /* glsl */`
          attribute vec4 aP, aQ; varying vec3 vC; varying vec4 vS; varying float vT; uniform float uAmt, uBrk;   // aQ: length, half-width, strength, phase
          void main(){ vec3 ax = -uSunDir; vec3 c = aP.xyz + ax*position.x*aQ.x; vec3 vd = normalize(c - cameraPosition);
            vec3 sx = cross(ax, vd); float sl = length(sx); sx /= max(sl, 1e-3);
            vec3 wp = c + sx*position.y*aQ.y*(1. + .5*position.x);
            float tow = dot(vd, uSunDir)*.5 + .5;
            vS = vec4(position.x, position.y, aQ.z * smoothstep(.2, .6, sl) * mix(.6, 1.1, tow*tow) * (aP.w > .5 ? uBrk : uAmt), aQ.w); vT = aP.w;
            vC = wp; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.);
            if(vS.z < .002) gl_Position = vec4(2., 2., 2., 1.); }`,
        fragmentShader: /* glsl */`
          varying vec3 vC; varying vec4 vS; varying float vT;
          void main(){ float across = 1. - abs(vS.y); across = across*across*across*(across*(across*6. - 15.) + 10.); across *= across;
            float along = smoothstep(0., .3, vS.x) * (1. - smoothstep(.7, 1., vS.x));
            vec3 bx = normalize(cross(uSunDir, vec3(0., 1., 0.))), by = cross(uSunDir, bx); vec2 q = vec2(dot(vC, bx), dot(vC, by));
            float n1 = texture2D(uNoiseTex, q/70. + uTime*.0015).r, n2 = texture2D(uNoiseTex, q/19. - uTime*.003).a, n3 = texture2D(uNoiseTex, vec2(q.x/160., dot(vC, uSunDir)/240.)).g;
            float brk = smoothstep(.36, .68, n1*.6 + n2*.4) * (.5 + n3);
            float inMist = smoothstep(72., 22., vC.y) * smoothstep(-1., 6., vC.y);
            if(vT > .5){ float n4 = texture2D(uNoiseTex, q/260. + uTime*.002).r; brk = smoothstep(.3, .7, n4*.65 + n2*.35) * (.55 + .9*n3); inMist = smoothstep(640., 260., vC.y) * smoothstep(-2., 30., vC.y) * 2.2; }
            float f = across*along*brk*inMist*vS.z;
            vec3 col = uSunCol*vec3(1., .93, .78)*(vT > .5 ? .045 : .07)*f * (1. - .6*kFogAmt(vC));
            gl_FragColor = vec4(col, 1.); }` });
      const mesh = this.shafts = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 12; K.scene.add(mesh);
    }

    // ============================================================ 4. birds
    {
      const mk = (geo, n, wing, key, rough) => { geo.setAttribute('aFl', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4));
        const m = new THREE.InstancedMesh(geo, K.mat({ vertexColors: true, roughness: rough, side: THREE.DoubleSide, key, uniforms: { uWing: { value: new THREE.Vector4(...wing) } }, vertPars: BIRD_PARS + 'varying vec3 vWg;', vertNormal: BIRD_NORMAL, vert: 'vWg = aW;' + BIRD_VERT,
          fragPars: 'varying vec3 vWg; uniform vec4 uWing;',
          frag: `if(vWg.z > .5){ float sp = vWg.y / (uWing.y*2.2);                                     // 0 at the shoulder .. 1 at the tip
            float fe = fract(vWg.y / (uWing.y*2.2) * 22. + vOPos.z*3.); float gap = smoothstep(.0, .12, fe) * smoothstep(1., .88, fe);
            diffuseColor.rgb *= mix(.72, 1., gap) * (.9 + .1*sin(vOPos.z*90.));                       // feather rows
            if(sp > .8 && fe > .62 + (1. - sp)*1.6) discard; }                                        // fingered primaries`, }), n);
        m.frustumCulled = false; m.castShadow = false; K.scene.add(m); return m; };
      const hdgA = KR.clone().multiplyScalar(.93).addScaledVector(KF, .37).normalize();
      // the skein that crosses the key frame: tail (MA) lower left, leader (MB) upper right, in front of the far pillars right of Temple Peak.
      // Every bird follows the same gently undulating track (a wide level circuit + a slow rise and fall), so at the key time the line climbs.
      const MA = keyDir(9, 0, 125), MB = keyDir(23, 10, 230), MAB = MB.clone().sub(MA).setY(0), VC = 14, OM2 = TAU / 80, AC = (MB.y - MA.y) / Math.sin(OM2 * MAB.length() / VC);
      const lvl = circuit(MB, MAB.clone().normalize(), 700, 350, 0, TAU * 700 / VC, -1, 0);
      const climb = (t, lag, lat, out, tan) => { lvl(t, lag, lat, out, tan); const ph = OM2 * ((t - TKEY) - lag / VC); out.y += AC * Math.sin(ph); tan.y = AC * OM2 * Math.cos(ph) / VC; tan.normalize(); return out; };
      const flocks = this.flocks = air.flocks = [
        { name: 'pair', n: 2, sp: 4.2, path: circuit(keyDir(-14.5, 2.2, 64), hdgA, 230, 120, 16, 118), sc: 1.15, bank: .66 },
        { name: 'mid', n: 13, sp: MAB.length() / 12, line: 1, path: climb, sc: 1.75, bank: .6 },
        { name: 'tower', n: 11, sp: 7.5, path: circuit(keyDir(11.5, 26.5, 300), KR.clone().multiplyScalar(.96).addScaledVector(KF, -.28).normalize(), 520, 260, 22, 250), sc: 2.0, bank: .3 },
        { name: 'far', n: 19, sp: 9, path: circuit(keyDir(27, 21, 1250), KR.clone().multiplyScalar(-1).addScaledVector(KF, .25).normalize(), 1500, 700, 60, 620, -1), sc: 1.7, bank: -.3 },
      ];
      const NSC = this.NSC = 9, SC = this.SC = [], rp = FP.rise || new V3(-4, 0, 112);
      for (let i = 0; i < NSC; i++) SC.push({ a: (i + rnd() * .7) / NSC * TAU, r: 15 + rnd() * 19, y: 2.6 + rnd() * 3.4, w: (i % 2 ? 1 : -1) * (.2 + rnd() * .12), d: rnd() * .35, v: 20 + rnd() * 10, up: 6 + rnd() * 5, cx: rp.x, cz: rp.z });
      const nC = flocks.reduce((a, f) => a + f.n, 0) + NSC; this.nFlock = nC - NSC;
      const cr = this.cranes = mk(craneGeo(), nC, [.12, .52, .05, .02], 'airCrane', .75);
      { const a = cr.geometry.attributes.aFl; let q = 0; for (const f of flocks) for (let i = 0; i < f.n; i++, q++) a.setXYZW(q, TAU * (2.15 + rnd() * .25), rnd() * TAU, rnd(), 1); for (let i = 0; i < NSC; i++, q++) a.setXYZW(q, TAU * (2.7 + rnd() * .4), rnd() * TAU, rnd(), 1.15); }
      const hk = this.hawk = mk(hawkGeo(), 1, [.08, .46, .03, .13], 'airHawk', .8); hk.geometry.attributes.aFl.setXYZW(0, TAU * 2.4, 0, .37, .1);
      const NSW = this.NSW = 23, sw = this.swallows = mk(swallowGeo(), NSW, [.016, .07, .006, -.04], 'airSwallow', .5);
      const sws = this.sws = []; const anchors = [[-44, 60, 168, 13, 1.25], [-62, 64, 172, 10, 1.25], [-40, 52, 150, 16, 1.25], [-70, 58, 205, 12, 1.25], [6, 62, 56, 12, 1.6], [-4, 150, 6, 14, 2.2],
        [-10, 118, 40, 20, 3.0], [16, 130, 30, 18, 3.0], [-24, 100, 36, 22, 3.0], [6, 154, 20, 24, 3.2], [22, 92, 46, 18, 2.8], [-34, 126, 14, 20, 3.0]];   // the last six: swifts wheeling round Temple Peak
      for (let i = 0; i < NSW; i++) { const an = anchors[i < 11 ? i % 6 : 6 + (i - 11) % 6]; sws.push({ sc: an[4], c: new V3(an[0], an[1], an[2]), r: an[3] * (.7 + rnd() * .6), f: [.5 + rnd() * .5, .8 + rnd() * .7, .6 + rnd() * .6], p: [rnd() * TAU, rnd() * TAU, rnd() * TAU] }); sw.geometry.attributes.aFl.setXYZW(i, TAU * (6.5 + rnd() * 2), rnd() * TAU, rnd(), 1); }
      this.hawkC = keyDir(8, 27, 150);
    }

    // ============================================================ 5. sky lanterns and kites from the monastery
    {
      const NDAY = 34, NDUSK = 430, NL = this.NL = NDAY + NDUSK, pts = [];
      for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new THREE.Vector2(.07 + .36 * Math.sin(Math.PI * Math.pow(u, .75) * .93 + .08), u * 1.05)); }
      const lg = new THREE.LatheGeometry(pts, 10);
      const lm = K.mat({ color: 0xffffff, roughness: .85, side: THREE.DoubleSide, key: 'airLantern',
        frag: `float gy = clamp(vOPos.y, 0., 1.05); float an = atan(vOPos.z, vOPos.x); float ribs = .8 + .2*smoothstep(.1, .3, abs(fract(an*1.5915*1.)*2. - 1.)); float cap = smoothstep(.93, .98, gy) + smoothstep(.07, .03, gy);
          vec3 pc = diffuseColor.rgb * mix(vec3(1.), vec3(1., .82, .5), smoothstep(.55, .0, gy)); totalEmissiveRadiance += pc * (3.4*pow(1. - gy*.9, 2.) + .7) * ribs * (1. - cap); diffuseColor.rgb = mix(pc*.75*ribs, vec3(.12, .05, .03), cap);` });
      const lan = this.lanterns = new THREE.InstancedMesh(lg, lm, NL); lan.frustumCulled = false; K.scene.add(lan);
      const cols = [0xff5a1e, 0xff8a2a, 0xffb347, 0xff3d2e, 0xffc65a], L = this.L = []; const col = new THREE.Color();
      const src = [W.sites.summit, { x: W.sites.mid.x, y: W.sites.mid.y + 3, z: W.sites.mid.z + 5 }];
      // a loose rising cluster of 26 above the mid terrace + 8 from the summit
      for (let i = 0; i < NDAY; i++) { const mid = i < 26, s = src[mid ? 1 : 0], n = mid ? 26 : 8, j = mid ? i : i - 26;
        L.push({ x: s.x + (rnd() - .5) * (mid ? 26 : 14), y: s.y + 3, z: s.z + (rnd() - .5) * (mid ? 12 : 14), H: mid ? 96 : 150, u0: (j + rnd() * .8) / n, v: mid ? .8 + rnd() * .6 : 1.5 + rnd() * .7, sc: mid ? 1.7 + rnd() * .9 : 1.4 + rnd() * .6, ph: rnd() * TAU, k: mid ? .1 + rnd() * .1 : .16 + rnd() * .12 }); lan.setColorAt(i, col.setHex(cols[i % cols.length])); }
      // DUSK: hundreds of lanterns are lit and let go from the summit court, the terrace, the bridge, the gate, the ledges, the shore and boats on the lake.
      // Each waits at its place (lit) from the cut to the last shot, lifts off at its own moment, rises fast then slower, and leans into the wind: a river.
      { const S = W.sites, DL = [], T = W.temple, put = (x, y, z, t0) => { const L = { x, y, z, t0, v: 5.2 + rnd() * 2.6, sc: 1.25 + rnd() * .9, ph: rnd() * TAU, k: .7 + rnd() * .7 };
          for (let tau = 0; tau <= 12; tau += .5) { const h = L.v * tau * (1 - .03 * tau), dr = (.9 * tau + .16 * tau * tau) * L.k;      // its path must stay clear of the lens
            if (Math.hypot(x + .8 * dr - KEYC.x + 1.5, y + h - KEYC.y, z + .6 * dr - KEYC.z + 1.5) < 17) return; }
          DL.push(L); };
        for (let i = 0; i < 80; i++) { const a = rnd() * TAU, r = 11 + rnd() * 11; put(S.summit.x + Math.cos(a) * r, S.summit.y + 1.4, S.summit.z + Math.sin(a) * r, rnd() * 3.2); }
        for (let i = 0; i < 60; i++) put(S.mid.x + (rnd() - .5) * (S.mid.w || 34), S.mid.y + 1.4, S.mid.z + 2 + rnd() * 5.5, .4 + rnd() * 3.6);
        for (let i = 0; i < 44; i++) { const u = .04 + .92 * rnd(); put(lerp(S.bridgeA.x, S.bridgeB.x, u) + (rnd() - .5) * 1.6, lerp(S.bridgeA.y, S.bridgeB.y, u) - 14 * u * (1 - u) + 1.6, lerp(S.bridgeA.z, S.bridgeB.z, u) + (rnd() - .5) * 1.6, 1 + rnd() * 4.5); }
        for (let i = 0; i < 22; i++) { const a = rnd() * TAU, r = 9 + rnd() * 12; put(S.gate.x + Math.cos(a) * r, S.gate.y + 1.2, S.gate.z + Math.sin(a) * r, 1.5 + rnd() * 5); }
        for (const [name, n] of [['temple', 84], ['wallL', 16], ['wallR', 16], ['needleE', 10], ['isle', 8]]) { const sp = W[name]; if (!sp) continue; const L = W.spireLedges(sp), th0 = Math.atan2(KEYC.z - sp.z, KEYC.x - sp.x);
          for (let i = 0; i < n; i++) { const y = L.length ? L[(rnd() * L.length) | 0] + .8 + rnd() * 2 : sp.h * .5, th = th0 + (rnd() - .5) * 2.7, r = W.spireR(sp, y, th) + 1 + rnd() * 2; put(sp.x + Math.cos(th) * r, y, sp.z + Math.sin(th) * r, .3 + rnd() * 6); } }
        for (let i = 0; i < 24; i++) put(S.shore.x + (rnd() - .5) * 26, S.shore.y + .6, S.shore.z + (rnd() - .5) * 18, rnd() * 5);
        for (let g = 0; DL.length < NDUSK && g < 4000; g++) { const a = rnd() * TAU, r = 22 + Math.sqrt(rnd()) * 125, x = BCX + Math.cos(a) * r, z = BCZ + Math.sin(a) * r; if (W.h(x, z) > -1 || W.inSpire(x, 1, z, 5)) continue; put(x, .7, z, rnd() * 6.5); }
        while (DL.length < NDUSK) put(S.summit.x + (rnd() - .5) * 30, S.summit.y + 1.4, S.summit.z + (rnd() - .5) * 30, rnd() * 6);
        DL.length = NDUSK; this.DL = DL; this.NDAY = NDAY; for (let i = 0; i < NDUSK; i++) lan.setColorAt(NDAY + i, col.setHex(cols[(i * 7 + (rnd() * 2 | 0)) % cols.length])); }
      lan.instanceColor.needsUpdate = true;
      // kites: a diamond sail + two ribbon tails (uv.y = distance along the tail)
      const P = [], Nn = [], Cc = [], Uv = [], I = []; const v = (x, y, z, c, t) => { P.push(x, y, z); Nn.push(0, 0, 1); Cc.push(c[0], c[1], c[2]); Uv.push(x, t); return P.length / 3 - 1; };
      { const c0 = [1, 1, 1]; const a = v(0, 1, 0, c0, 0), b = v(-.72, .25, -.12, c0, 0), c = v(0, -.9, 0, c0, 0), d = v(.72, .25, -.12, c0, 0), m0 = v(0, .25, .06, c0, 0); I.push(a, b, m0, b, c, m0, c, d, m0, d, a, m0);
        for (const sx of [-.12, .12]) { let prev = null; for (let i = 0; i <= 14; i++) { const t = i / 14, y = -.9 - t * 11, w2 = .12 * (1 - .5 * t); const l = v(sx - w2, y, 0, [.9, .2, .1], t * 11 + .001), r = v(sx + w2, y, 0, [.95, .75, .2], t * 11 + .001); if (prev) I.push(prev[0], l, prev[1], prev[1], l, r); prev = [l, r]; } } }
      const kg = new THREE.BufferGeometry(); kg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); kg.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); kg.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); kg.setAttribute('uv', new THREE.Float32BufferAttribute(Uv, 2)); kg.setIndex(I);
      const km = K.mat({ vertexColors: true, roughness: .7, side: THREE.DoubleSide, key: 'airKite',
        vert: `{ float tl = uv.y; float sd = instanceMatrix[3].x + instanceMatrix[3].z; transformed.x += sin(tl*1.2 - uTime*5.5 + sd)*.22*tl*.3 + sin(tl*.45 - uTime*2.1 + sd*2.)*.18*tl*.4; transformed.z -= tl*tl*.03 + sin(tl*.9 - uTime*4.2 + sd)*.12*tl*.25; }`,
        frag: `if(vOPos.y > -.9001){ vec2 q = vOPos.xy - vec2(0., .1); float dm = abs(q.x)*1.25 + abs(q.y); float band = step(.5, fract(dm*2.6)); diffuseColor.rgb *= mix(vec3(1.), vec3(1., .78, .25), band) * (step(.2, dm) * .0 + 1.); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.95, .9, .8), smoothstep(.2, .17, length(q))); }
               totalEmissiveRadiance += diffuseColor.rgb * uSunCol * .1 * max(dot(-kN, uSunDir), 0.);` });
      const NK = this.NK = 4, kt = this.kites = new THREE.InstancedMesh(kg, km, NK); kt.frustumCulled = false; K.scene.add(kt);
      const kcol = [0xd8281c, 0x1a8f9c, 0xe8a81c, 0xc8362a]; for (let i = 0; i < NK; i++) kt.setColorAt(i, col.setHex(kcol[i])); kt.instanceColor.needsUpdate = true;
      const wd = new V3(e.windDir.x, 0, e.windDir.y).normalize();
      this.KT = [
        { a: new V3(W.sites.mid.x, W.sites.mid.y + 2, W.sites.mid.z), out: 30, up: 38, sc: 2.1, ph: 0 },
        { a: new V3(0, 150, 0), out: 44, up: 13, sc: 2.3, ph: 2.1 },
        { a: new V3(W.sites.mid.x - 12, W.sites.mid.y + 2, W.sites.mid.z), out: 20, up: 24, sc: 1.8, ph: 4.0 },
        { a: new V3(8, 150, -6), out: 62, up: 40, sc: 2.2, ph: 5.2 },
      ]; this.wd = wd;
    }

    // ============================================================ 6. small air: leaves, petals, butterflies (instanced flakes in a box that wraps round the camera)
    {
      const tFl = K.bake(1024, 512, /* glsl */`
        float lobe(float a, float a0, float L, float w){ float d = a - a0; return L * pow(max(cos(clamp(d*w, -1.57, 1.57)), 0.), 1.4); }
        vec4 maple(vec2 p, vec3 c1, vec3 c2, float sd){ p.y += .12; float r = length(p), a = atan(p.x, p.y), aa = abs(a);
          float rm = max(max(lobe(aa, 0., 1., 2.9), lobe(aa, .92, .86, 2.7)), max(lobe(aa, 1.85, .6, 2.6), lobe(aa, 2.6, .3, 3.)));
          rm *= .93 + .09*sin(aa*38. + sd) * smoothstep(.2, .6, rm); rm = max(rm, .2);
          float in_ = smoothstep(rm, rm - .04, r);
          float stem = smoothstep(.022, .008, abs(p.x)) * step(p.y, 0.) * step(-.62, p.y);
          float vein = 0.; for(int i=0;i<4;i++){ float a0 = i == 0 ? 0. : i == 1 ? .92 : i == 2 ? 1.85 : 2.6; float d = abs(sin(aa - a0))*r; vein = max(vein, smoothstep(.02, .004, d) * step(0., cos(aa - a0))); }
          vec3 col = mix(c1, c2, smoothstep(.2, .9, r/rm) * .7 + .5*kNoise(p*5. + sd)); col *= .8 + .4*kNoise(p*17. + sd); col = mix(col, col*1.5 + .04, vein*.6); col *= .65 + .35*smoothstep(0., .25, rm - r);
          return vec4(mix(col, c1*.45, stem*(1. - in_)), max(in_, stem)); }
        vec4 ginkgo(vec2 p){ p.y += .55; float r = length(p), a = atan(p.x, p.y); float rm = 1.25*(1. - .1*smoothstep(.0, .12, abs(a) < .1 ? .1 - abs(a) : 0.)) * (.95 + .04*sin(a*40.));
          float in_ = smoothstep(.98, .9, abs(a)) * smoothstep(rm, rm - .04, r) * step(.25, r); float stem = smoothstep(.022, .008, abs(p.x)) * step(0., p.y) * step(p.y, .3);
          vec3 col = mix(vec3(.85, .55, .04), vec3(.95, .78, .1), r) * (.85 + .25*sin(a*60.)*.5 + .2*kNoise(p*9.));
          return vec4(col, max(in_, stem)); }
        vec4 petal(vec2 p, vec3 c){ float d = length(p*vec2(1.25, .82) + vec2(0., .1*abs(p.x))); float in_ = smoothstep(.78, .72, d) * (1. - smoothstep(.1, .0, length(p - vec2(0., .82)) - .08));
          return vec4(mix(c, vec3(1., .97, .95), smoothstep(.1, .8, d + .2*p.y)) * (.9 + .1*kNoise(p*20.)), in_); }
        vec4 bfly(vec2 p, vec3 c1, vec3 c2){   // one wing pair half: hinge along x = -1
          vec2 q = p + vec2(1., 0.); vec2 f = (q - vec2(.9, .42)) * mat2(.9, -.42, .42, .9) / vec2(.98, .52), h = (q - vec2(.6, -.42)) / vec2(.66, .52);
          float df = length(f), dh = length(h); float d = min(df, dh); float in_ = smoothstep(1., .94, d);
          float edge = smoothstep(.72, .86, d); float veins = smoothstep(.07, .0, abs(fract(atan(q.y - (df < dh ? .1 : -.1), q.x)*5.) - .5) - .38) ;
          vec3 col = mix(c1, c2, smoothstep(.2, .9, d)); col = mix(col, vec3(.02), max(edge, veins*.8));
          col = mix(col, vec3(.95), edge * step(.6, kVoronoi(q*9.).x) * 0. + edge*smoothstep(.1, .05, kVoronoi(q*8.).x));
          return vec4(col, in_); }
        vec4 bake(vec2 uv){ vec2 t = floor(uv*vec2(4., 2.)), p = fract(uv*vec2(4., 2.))*2. - 1.; p *= 1.06; float id = t.x + t.y*4.;
          vec4 o;
          if(id < .5) o = maple(p, vec3(.62, .05, .025), vec3(.8, .16, .03), 1.);
          else if(id < 1.5) o = maple(p, vec3(.85, .3, .03), vec3(.95, .6, .06), 5.);
          else if(id < 2.5) o = ginkgo(p);
          else if(id < 3.5) o = petal(p, vec3(.95, .55, .62));
          else if(id < 4.5) o = bfly(p, vec3(.95, .45, .04), vec3(.9, .25, .02));
          else if(id < 5.5) o = bfly(p, vec3(.75, .9, 1.), vec3(.15, .45, .95));
          else if(id < 6.5) o = maple(p, vec3(.4, .02, .03), vec3(.62, .06, .04), 9.);
          else o = petal(p, vec3(1., .9, .8));
          return o; }`, { repeat: false });
      tFl.anisotropy = 4;
      const NLEAF = 460, NBF = 12, N = NLEAF + NBF * 2, aS = new Float32Array(N * 4), aK = new Float32Array(N * 4);
      for (let i = 0; i < NLEAF; i++) { const r = rnd(), tile = r < .24 ? 0 : r < .42 ? 1 : r < .52 ? 2 : r < .64 ? 6 : r < .84 ? 3 : 7, petal = tile === 3 || tile === 7;
        aS.set([rnd(), rnd(), rnd(), rnd()], i * 4); aK.set([tile, petal ? .03 + rnd() * .018 : .055 + rnd() * .04, 0, rnd()], i * 4); }
      for (let i = 0; i < NBF; i++) { const s = [rnd(), .25 + rnd() * .4, rnd(), rnd()], w = rnd(), tile = i % 3 === 2 ? 5 : 4, sz = .045 + rnd() * .02; for (let k = 0; k < 2; k++) { const q = (NLEAF + i * 2 + k) * 4; aS.set(s, q); aK.set([tile, sz, k ? 2 : 1, w], q); } }
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
      g.setAttribute('aS', new THREE.InstancedBufferAttribute(aS, 4)); g.setAttribute('aK', new THREE.InstancedBufferAttribute(aK, 4)); g.instanceCount = N;
      const m = K.shaderMat({ side: THREE.DoubleSide, uniforms: { tFl: { value: tFl }, uBox: { value: new V3(46, 24, 46) }, uCalm: (this.uCalm = { value: 1 }) },
        vertexShader: /* glsl */`
          attribute vec4 aS, aK; uniform vec3 uBox; uniform float uCalm; varying vec2 vUv; varying vec3 vN, vW;
          void main(){ float t = uTime; vec3 wind = vec3(uWind.x, 0., uWind.y); vec3 base = aS.xyz*uBox, off, e1, e2; float sz = aK.y;
            if(aK.z < .5){
              base += wind*(1.1 + 2.4*aS.w)*(.5 + 2.*uWind.z)*t + vec3(0., -(.22 + .5*aK.w)*t, 0.);
              off = vec3(sin(t*.7 + aS.w*40.), .45*sin(t*.9 + aK.w*30.), cos(t*.6 + aS.w*23.))*.55;
              float a1 = t*(1.2 + 3.2*aK.w) + aS.w*60., a2 = t*(.8 + 2.2*aS.w) + aK.w*50.;
              e1 = vec3(cos(a1), 0., sin(a1)); e2 = vec3(-sin(a1)*sin(a2), cos(a2), cos(a1)*sin(a2));
            } else {
              base += wind*.25*t;
              vec4 ph = aS.w*vec4(41., 67., 23., 89.) + aK.w*vec4(13., 7., 31., 3.);
              off = vec3(sin(t*.83 + ph.x)*1.7 + sin(t*2.1 + ph.y)*.45, sin(t*1.27 + ph.z)*.6 + sin(t*3.3 + ph.w)*.2, cos(t*.71 + ph.y)*1.7 + cos(t*1.9 + ph.x)*.45);
              vec3 vel = vec3(cos(t*.83 + ph.x)*1.41 + cos(t*2.1 + ph.y)*.95, 0., -sin(t*.71 + ph.y)*1.21 - sin(t*1.9 + ph.x)*.86);
              vec3 f = normalize(vel + vec3(1e-3, 0., 0.)), r = vec3(-f.z, 0., f.x);
              float th = .12 + 1.15*abs(sin(t*10. + ph.z)); float sd = aK.z < 1.5 ? -1. : 1.;
              e1 = (r*cos(th)*sd + vec3(0., sin(th), 0.)); e2 = f;
            }
            vec3 rel = mod(base - cameraPosition + uBox*.5, uBox) - uBox*.5;
            vec3 q = abs(rel)/uBox; float fade = 1. - smoothstep(.36, .49, max(q.x, max(q.y, q.z)));
            vec3 c = cameraPosition + rel + off; float dist = length(c - cameraPosition);
            sz *= fade * smoothstep(.45, 1.3, dist) * min(1., dist/9.) * step(.25, c.y) * (aK.z > .5 ? uCalm : 1.);
            vec2 lp = position.xy; vUv = (vec2(mod(aK.x, 4.), floor(aK.x/4.)) + lp*.5 + .5) / vec2(4., 2.);
            if(aK.z > .5){ lp.x = lp.x + 1.; if(aK.z > 1.5) vUv.x = (mod(aK.x, 4.) + lp.x*.5) / 4.; else vUv.x = (mod(aK.x, 4.) + lp.x*.5) / 4.; }
            else { float cl = lp.x*lp.x*.25*sin(t*2. + aS.w*9.); c += normalize(cross(e1, e2))*cl*sz; }   // slight cup
            vec3 wp = c + (e1*lp.x + e2*lp.y)*sz;
            vN = normalize(cross(e1, e2)); vW = wp; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.); }`,
        fragmentShader: /* glsl */`
          uniform sampler2D tFl; varying vec2 vUv; varying vec3 vN, vW;
          void main(){ vec4 tx = texture2D(tFl, vUv); if(tx.a < .45) discard;
            vec3 V = normalize(cameraPosition - vW), N = normalize(vN); if(dot(N, V) < 0.) N = -N;
            float ndl = dot(N, uSunDir); float dif = max(ndl, 0.), tr = max(-ndl, 0.);
            vec3 hv = normalize(V + uSunDir); float sp = pow(max(dot(N, hv), 0.), 60.) * step(0., ndl);
            vec3 col = tx.rgb * (uSkyCol*.55 + uGndCol*.3 + uSunCol*(.32*dif + .3*tr)) + uSunCol*sp*.25;
            gl_FragColor = vec4(kFog(col, vW), 1.); }` });
      const mesh = this.flakes = new THREE.Mesh(g, m); mesh.frustumCulled = false; K.scene.add(mesh);
    }

    // ============================================================ 7. sparkle: depth-layered motes, seeds, insects, lantern sparks, spray glints (one Points)
    const uH = this.uH = { value: 1080 }, PREMUL = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
    const lanAll = ((K.arch && K.arch.lanterns) || []).map(l => ({ pos: l.pos || l, s: l.s || 1 })).sort((a, b) => a.pos.distanceToSquared(KEYC) - b.pos.distanceToSquared(KEYC));
    const fallA = new V3(W.sites.falls.x - 3, W.sites.falls.y - 6, W.sites.falls.z + 5), fallB = new V3(W.sites.mid.x + 6, W.sites.mid.y + 9, W.sites.mid.z + 6);
    {
      const P = [], Sx = [], add = (x, y, z, kind, size) => { P.push(x, y, z); Sx.push(rnd(), size, kind, rnd()); };
      for (let i = 0; i < 760; i++) add(rnd(), rnd(), rnd(), 0, .006 + rnd() * .009);                                  // 0 motes near the lens
      for (let i = 0; i < 130; i++) add(rnd(), rnd(), rnd(), 1, .028 + rnd() * .022);                                  // 1 dandelion seeds
      for (let i = 0; i < 1500; i++) add(rnd(), rnd(), rnd(), 2, .028 + rnd() * rnd() * .07);                          // 2 pollen in the mid-distance air (big box)
      const wis = keyLocal(8, 3.6, -2.0);
      for (let i = 0; i < 130; i++) add(wis.x + (rnd() - .5) * 7, wis.y + (rnd() - .3) * 1.4, wis.z + (rnd() - .5) * 6, 4, .009 + rnd() * .008);   // 4 insects shimmering over the wisteria
      lanAll.slice(0, 46).forEach(l => { for (let k = 0; k < 3; k++) add(l.pos.x, l.pos.y - .1 * l.s, l.pos.z, 5, .012 + rnd() * .012); });         // 5 sparks at the nearest hanging lanterns
      for (let i = 0; i < 320; i++) add(rnd(), rnd(), rnd(), 6, .02 + rnd() * .03);                                    // 6 spray drifting off the waterfall across the terrace
      for (let i = 0; i < 300; ) { const a = rnd() * TAU, r = 12 + Math.sqrt(rnd()) * 165, x = BCX + Math.cos(a) * r, z = BCZ + Math.sin(a) * r; if (W.inSpire(x, 3, z, 3)) continue; add(x, .7 + rnd() * rnd() * 9, z, 7, .1 + rnd() * .08); i++; }   // 7 fireflies over the lake at dusk
      for (let i = 0; i < 90; i++) add(wis.x + (rnd() - .5) * 9, wis.y + (rnd() - .3) * 2.2, wis.z + (rnd() - .5) * 8, 7, .03 + rnd() * .03);                // … and in the wisteria
      for (let i = 0; i < 70; i++) { const q = keyLocal(4 + rnd() * 16, (rnd() - .5) * 14, -3 + rnd() * 3.5); add(q.x, q.y, q.z, 7, .03 + rnd() * .03); }      // … and along the gate terrace
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(Sx, 4));
      const m = K.shaderMat(Object.assign({ uniforms: { uBox: { value: new V3(34, 20, 34) }, uBox2: { value: new V3(170, 64, 170) }, uH, uFA: { value: fallA }, uFB: { value: fallB }, uLan: (this.uLan = { value: 0 }), uCalm: this.uCalm },
        vertexShader: /* glsl */`
          attribute vec4 aS; uniform vec3 uBox, uBox2, uFA, uFB; uniform float uH, uLan, uCalm; varying vec4 vC; varying vec2 vK;
          float beam(vec3 wp){ vec3 bx = normalize(cross(uSunDir, vec3(0., 1., 0.))), by = cross(uSunDir, bx); vec2 q = vec2(dot(wp, bx), dot(wp, by));   // shafts of light: a noise field across the sun
            return smoothstep(.4, .66, texture2D(uNoiseTex, q/70. + uTime*.0015).r*.6 + texture2D(uNoiseTex, q/19. - uTime*.003).a*.4); }
          void main(){ float t = uTime, kind = aS.z; vec3 wind = vec3(uWind.x, 0., uWind.y), wp; float fade = 1., lum = 1., minPx = 1.5; vec3 col = uSunCol*vec3(1., .93, .74)*.32;
            float tw = .55 + .45*sin(t*(2. + 5.*aS.w) + aS.x*70.);
            if(kind < 2.5){ vec3 box = kind > 1.5 ? uBox2 : uBox;
              vec3 base = position*box + wind*(.35 + .5*aS.x)*(.5 + 2.*uWind.z)*t + vec3(0., (kind > .5 && kind < 1.5 ? -.06 : .05)*t, 0.);
              vec3 rel = mod(base - cameraPosition + box*.5, box) - box*.5;
              vec3 q = abs(rel)/box; fade = 1. - smoothstep(.36, .49, max(q.x, max(q.y, q.z)));
              wp = cameraPosition + rel + vec3(sin(t*.5 + aS.w*50.), sin(t*.37 + aS.x*40.), cos(t*.43 + aS.w*30.))*(kind > 1.5 ? 1.2 : .35);
              vec3 rd = normalize(wp - cameraPosition); float tow = max(dot(rd, uSunDir), 0.), bm = beam(wp);
              if(kind < .5) lum = (.14 + 1.5*pow(tow, 3.) + .8*bm) * tw;
              else if(kind < 1.5){ lum = .55; col += uSkyCol*.25; }
              else { lum = (.04 + 1.2*bm*bm) * (.6 + .8*tw*tw) * (1. + 1.5*pow(tow, 3.)) * (1. - .6*smoothstep(-.05, .25, rd.y)); col = uSunCol*vec3(1., .8, .42)*.34; fade *= smoothstep(3., 9., length(rel)); }   // fireflies in the sunbeams
            } else if(kind < 4.5){                                                           // insects: hovering, wings flashing in the sun
              vec4 ph = aS.x*vec4(41., 67., 23., 89.) + aS.w*vec4(13., 7., 31., 3.);
              wp = position + vec3(sin(t*.9 + ph.x) + .4*sin(t*2.3 + ph.y), .35*sin(t*1.3 + ph.z) + .15*sin(t*3.1 + ph.w), cos(t*.8 + ph.y) + .4*cos(t*2.1 + ph.x))*.7
                 + vec3(sin(t*11. + ph.w), sin(t*13. + ph.x), cos(t*12. + ph.z))*.04;
              lum = .5 + 5.*pow(abs(sin(t*(9. + 9.*aS.w) + ph.z)), 10.); col = uSunCol*vec3(1., .95, .7)*.3; minPx = 1.8;
            } else if(kind < 5.5){                                                           // lantern sparks: rise, curl, cool
              float life = 1.1 + 1.3*aS.x, u = fract(t/life + aS.w), a = u*life;
              wp = position + vec3(sin(a*5. + aS.x*40.)*.12*a, .55*a - .12*a*a, cos(a*4.3 + aS.w*40.)*.12*a) + wind*.25*a;
              lum = 5.*(1. - u)*(1. - u)*smoothstep(0., .08, u); col = mix(vec3(1., .2, .03), vec3(1., .62, .16), 1. - u); minPx = 1.6;
            } else if(kind > 6.5){                                                           // fireflies: slow wander, soft green-gold pulses, only once the lanterns are lit
              vec4 ph = aS.x*vec4(41., 67., 23., 89.) + aS.w*vec4(13., 7., 31., 3.);
              wp = position + vec3(sin(t*.31 + ph.x) + .5*sin(t*.83 + ph.y), .5*sin(t*.47 + ph.z), cos(t*.29 + ph.y) + .5*cos(t*.71 + ph.x))*1.6;
              lum = 4.5*pow(max(sin(t*(.9 + 1.3*aS.w) + ph.w), 0.), 5.) * uLan; col = vec3(.78, 1., .3)*.5; minPx = 2.2;
            } else {                                                                         // waterfall spray: fine droplets carried across the terrace
              float life = 7. + 6.*aS.x, u = fract(t/life + aS.w);
              wp = mix(uFA, uFB, u) + (position - .5)*vec3(12., 16., 12.)*(.35 + u) + vec3(0., -9.*u*u + 2.*sin(u*6. + aS.x*20.), 0.);
              lum = (.25 + 3.5*pow(max(sin(t*(6. + 8.*aS.w) + aS.x*50.), 0.), 8.)) * sin(3.14159*u); col = uSunCol*vec3(.92, .97, 1.)*.3;
            }
            vec4 cp = projectionMatrix * viewMatrix * vec4(wp, 1.); gl_Position = cp;
            float px = aS.y * projectionMatrix[1][1] * uH * .5 / max(cp.w, .1);
            float small = min(px/minPx, 1.);                                    // sub-pixel points fade instead of flickering
            if(kind > 3.5 && kind < 4.5) lum *= uCalm;
            if(kind > 1.5 && kind < 2.5) lum *= .35 + .65*uCalm;
            vC = vec4(col*lum, fade*small*smoothstep(.4, 1.5, cp.w));
            vK = vec2(kind, aS.w*6.283);
            gl_PointSize = clamp(px, minPx, 32.); }`,
        fragmentShader: /* glsl */`
          varying vec4 vC; varying vec2 vK;
          void main(){ vec2 p = gl_PointCoord*2. - 1.; float r = length(p); if(r > 1.) discard; float a; bool seed = vK.x > .5 && vK.x < 1.5;
            if(seed){ float an = atan(p.y, p.x) + vK.y; float sp = pow(abs(cos(an*7.)), 14.) * smoothstep(1., .25, r) + smoothstep(.22, .05, r); a = clamp(sp, 0., 1.)*.9; }   // dandelion-like seed
            else a = smoothstep(1., .1, r); a *= a;
            gl_FragColor = vec4(vC.rgb*a*vC.a, seed ? a*vC.a*.6 : 0.); }` }, PREMUL));
      const pts = this.motes = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 13; K.scene.add(pts);
      // halos on the architecture's lanterns and stone-lantern fires
      const lan = lanAll.concat(((K.arch && K.arch.fires) || []).map(f => ({ pos: f.pos || f, s: 1.6 }))).sort((a, b) => a.pos.distanceToSquared(KEYC) - b.pos.distanceToSquared(KEYC)).slice(0, 560);
      if (lan.length) { const hp = new Float32Array(lan.length * 3), hs = new Float32Array(lan.length); lan.forEach((l, i) => { const q = l.pos; hp.set([q.x, q.y, q.z], i * 3); hs[i] = l.s * 3.4; });
        const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.BufferAttribute(hp, 3)); hg.setAttribute('aSz', new THREE.BufferAttribute(hs, 1));
        const hm = K.shaderMat({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uH, uLan: this.uLan },
          vertexShader: K.GLSL.fog + `attribute float aSz; uniform float uH, uLan; varying float vA; void main(){ vec4 cp = projectionMatrix * viewMatrix * vec4(position, 1.); gl_Position = cp; float px = aSz * (1. + 1.5*uLan) * projectionMatrix[1][1] * uH * .5 / max(cp.w, .1); vA = (1. - kFogAmt(position)) * min(px/3., 1.) * (.8 + .2*sin(uTime*3.1 + position.x*7. + position.z*3.)); gl_PointSize = clamp(px, 2., 190.); }`,
          fragmentShader: `uniform float uLan; varying float vA; void main(){ float r = length(gl_PointCoord*2. - 1.); float g = max(1. - r, 0.); float a = .34*g*g + .7*g*g*g*g*g*g; gl_FragColor = vec4(vec3(1., .5, .16)*(.5 + 1.7*uLan)*a*vA, 1.); }` });
        const hpt = this.halos = new THREE.Points(hg, hm); hpt.frustumCulled = false; hpt.renderOrder = 14; K.scene.add(hpt); }
    }

    // ============================================================ 8. soft quads: bokeh fluff near the lens, the spray veil with its rainbow, sky-lantern glows
    {
      const NB = 18, NV = 9, NLn = this.NL, N = NB + NV + NLn, A = new Float32Array(N * 4), B = new Float32Array(N * 4); this.softLan = NB + NV;
      for (let i = 0; i < NB; i++) { A.set([rnd(), rnd(), rnd(), .012 + rnd() * .02], i * 4); B.set([0, rnd(), rnd(), .1 + rnd() * .12], i * 4); }
      for (let i = 0; i < NV; i++) { const q = (NB + i) * 4; A.set([rnd(), rnd(), rnd(), 6 + rnd() * 4], q); B.set([1, i / NV, rnd(), .8 + rnd() * .4], q); }
      for (let i = 0; i < NLn; i++) { const q = (NB + NV + i) * 4; B.set([2, rnd(), rnd(), 1], q); }
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
      const aA = this.softA = new THREE.InstancedBufferAttribute(A, 4); aA.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aA', aA); g.setAttribute('aB', new THREE.InstancedBufferAttribute(B, 4)); g.instanceCount = N;
      const m = K.shaderMat(Object.assign({ uniforms: { uBox: { value: new V3(9, 5, 9) }, uFA: { value: fallA }, uFB: { value: fallB } },
        vertexShader: /* glsl */`
          attribute vec4 aA, aB; uniform vec3 uBox, uFA, uFB; varying vec2 vP; varying vec4 vQ; varying vec3 vW;
          void main(){ float t = uTime, kind = aB.x, sz = aA.w, al = aB.w; vec3 c;
            vec3 cr = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), cu = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
            if(kind < .5){ vec3 wind = vec3(uWind.x, 0., uWind.y); vec3 base = aA.xyz*uBox + wind*(.25 + .3*aB.y)*t + vec3(0., -.04*t, 0.);
              vec3 rel = mod(base - cameraPosition + uBox*.5, uBox) - uBox*.5; vec3 q = abs(rel)/uBox;
              c = cameraPosition + rel + vec3(sin(t*.4 + aB.y*40.), sin(t*.3 + aB.z*40.), cos(t*.35 + aB.y*20.))*.25;
              float d = length(rel); al *= (1. - smoothstep(.36, .49, max(q.x, max(q.y, q.z)))) * smoothstep(.9, 1.7, d) * (1. - smoothstep(2.6, 4.4, d));
              sz *= (1. + .7/max(d, 1.)) * min(1., 2.475/projectionMatrix[1][1]);        // the closer, the more out of focus; long lenses don't magnify it
            } else if(kind < 1.5){ float u = fract(t*.022 + aB.y);
              c = mix(uFA, uFB, u) + (aA.xyz - .5)*vec3(8., 10., 8.) + vec3(0., -7.*u*u, 0.); sz *= .7 + .9*u; al *= sin(3.14159*u);
            } else c = aA.xyz;
            vec3 wp = c + (cr*position.x + cu*position.y)*sz;
            vP = position.xy; vQ = vec4(kind, al, aB.y, aB.z); vW = wp; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.); }`,
        fragmentShader: /* glsl */`
          varying vec2 vP; varying vec4 vQ; varying vec3 vW;
          void main(){ float r = length(vP); if(r > 1.) discard; vec3 col; float a;
            if(vQ.x < .5){ float disc = smoothstep(1., .9, r), rim = smoothstep(.62, .95, r); col = (uSunCol*vec3(1., .96, .86)*.2 + uSkyCol*.3) * (.75 + .5*rim) * disc * vQ.y; a = disc*vQ.y*.35; }   // bokeh disc
            else if(vQ.x < 1.5){ vec3 rd = normalize(vW - cameraPosition); float th = degrees(acos(clamp(dot(rd, -uSunDir), -1., 1.)));
              float soft = pow(1. - r, 1.5) * (.5 + texture2D(uNoiseTex, vP*.21 + vQ.zw*3. + uTime*.01).r);
              float x = (th - 40.1)/2.5, x2 = (53.6 - th)/3.2;
              vec3 bow = clamp(vec3(1.5 - abs(4.*x - 3.), 1.5 - abs(4.*x - 2.), 1.5 - abs(4.*x - 1.)), 0., 1.) * smoothstep(0., .15, x) * smoothstep(1., .85, x)
                       + clamp(vec3(1.5 - abs(4.*x2 - 3.), 1.5 - abs(4.*x2 - 2.), 1.5 - abs(4.*x2 - 1.)), 0., 1.) * smoothstep(0., .15, x2) * smoothstep(1., .85, x2) * .3;
              col = (uSunCol*.01 + bow*uSunCol*.02) * soft * vQ.y; a = 0.; }
            else { float g = pow(1. - r, 2.2); col = (vec3(1., .46, .13) * (.9*g + 1.6*g*g*g) + vec3(1., .8, .45)*3.*pow(g, 9.)) * (.85 + .15*sin(uTime*4. + vQ.z*40.)); a = 0.; }                                              // warm glow round a sky lantern
            gl_FragColor = vec4(col, a); }` }, PREMUL));
      const mesh = this.soft = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 15; K.scene.add(mesh);
    }

    // ============================================================ 9. the dragons' air: embers, sparks, mane dust, flung droplets (hero) · sun glints (rival)
    {
      const P = [], Sx = [], Kx = [], add = (kind, life, size, s0) => { P.push(0, 0, 0); Sx.push(rnd(), rnd(), rnd(), rnd()); Kx.push(kind, life, size, s0); };
      for (let i = 0; i < 520; i++) add(0, .7 + rnd() * rnd() * 3.2, .2 + rnd() * rnd() * .75, 0);            // embers streaming back from the jaws along the body
      for (let i = 0; i < 70; i++) add(1, .45 + rnd() * .7, .12 + rnd() * .22, 0);                       // sparks spat from the jaws
      for (let i = 0; i < 650; i++) add(2, 1.2 + rnd() * 1.4, .07 + rnd() * .12, 2 + rnd() * 34);        // golden dust shed by the mane
      for (let i = 0; i < 300; i++) add(3, .7 + rnd() * .7, .08 + rnd() * .1, 6 + rnd() * 136);         // droplets flung off the body
      for (let i = 0; i < 180; i++) add(4, 1, .7 + rnd() * .7, rnd() * 3.4);                              // glints along the rival
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(Sx, 4)); g.setAttribute('aK', new THREE.Float32BufferAttribute(Kx, 4));
      const NP = this.NP = 64, NR = this.NR = 20;
      const U2 = this.dU = { uPath: { value: Array.from({ length: NP }, () => new V3()) }, uPathR: { value: Array.from({ length: NR }, () => new V3()) }, uMo: { value: new THREE.Vector4() }, uMd: { value: new THREE.Vector4(0, 0, 1, 30) }, uUp: { value: new THREE.Vector4(0, 1, 0, 1) }, uH, uRv: { value: 1 } };
      const m = K.shaderMat(Object.assign({ uniforms: U2,
        vertexShader: /* glsl */`
          attribute vec4 aS, aK; uniform vec3 uPath[${NP}]; uniform vec3 uPathR[${NR}]; uniform vec4 uMo, uMd, uUp; uniform float uH, uRv; varying vec3 vC;
          vec3 pathAt(float s){ float f = clamp(s/4., 0., ${NP - 1.01}); int i = int(f); return mix(uPath[i], uPath[i+1], f - float(i)); }          // hero spine by arc length (m behind the head)
          vec3 pathR(float tau){ float f = clamp(tau/.2, 0., ${NR - 1.01}); int i = int(f); return mix(uPathR[i], uPathR[i+1], f - float(i)); }     // rival head path by time (s ago)
          void main(){ float t = uTime, kind = aK.x, life = aK.y, v = uMd.w, a = fract(t/life + aS.w)*life, u = a/life, sz = aK.z, lum, minPx = 1.5, vis = uUp.w;
            vec3 rn = normalize(aS.xyz*2. - 1. + 1e-3), wp, col; float tw = sin(t*(7. + 9.*aS.x) + aS.y*40.);
            if(kind < .5){ float T = 1. - u;                                                            // ember: born at the mouth, left behind in the air, swirls outward and up, cools
              float spread = mix(.6, 3.4 + 1.4*aS.x, smoothstep(0., .45, a)) + 2.6*sqrt(a)*aS.y;
              wp = pathAt(v*a) + uMo.xyz*(1. - smoothstep(0., .5, a)) + rn*spread
                 + vec3(0., .7*a + .2*a*a, 0.) + vec3(sin(a*3.1 + aS.y*20.), cos(a*2.3 + aS.x*17.), sin(a*2.7 + aS.z*31.))*.7*a;
              col = mix(vec3(1., .3, .03), vec3(1., .42, .05), smoothstep(.15, .6, T)); col = mix(col, vec3(1., .66, .18), smoothstep(.75, 1., T));
              lum = 3.4*pow(T, 1.5) * (.7 + .3*tw) * smoothstep(0., .04, u) * (.4 + .6*uMo.w); sz *= .5 + .5*T;
            } else if(kind < 1.5){                                                                    // spark: thrown forward out of the jaws, then overtaken
              wp = pathAt(v*a) + uMo.xyz + uMd.xyz*((v + 12.)*a*(1. - .45*u)) + rn*(1. + 8.*a) - vec3(0., 3.*a*a, 0.);
              col = vec3(1., .5, .1); lum = 2.6*(1. - u)*(1. - u)*(.6 + .4*tw)*uMo.w;
            } else if(kind < 2.5){                                                                    // mane dust: gold glitter shed along the neck
              wp = pathAt(aK.w + v*a) + uUp.xyz*2.3 + rn*(1.2 + 1.1*a) - vec3(0., .4*a*a, 0.) + vec3(sin(a*2.1 + aS.y*20.), 0., cos(a*1.7 + aS.x*20.))*.4*a;
              col = vec3(1., .66, .16); lum = (.5 + 2.6*pow(max(tw, 0.), 5.)) * smoothstep(0., .1, u) * (1. - u);
            } else if(kind < 3.5){                                                                    // droplets: flung outward, fall, flash in the sun
              wp = pathAt(aK.w + v*a) + rn*(2.5 + 3.5*a) + vec3(0., 1.2*a - 4.*a*a, 0.);
              col = vec3(.9, .97, 1.); lum = (.1 + 5.*pow(max(tw, 0.), 9.)) * (1. - u) * smoothstep(0., .1, u);
            } else {                                                                                  // the rival: sunlight flashing along its scales
              wp = pathR(aK.w) + rn*(1.8 + 2.2*aS.x); col = vec3(1., .74, .26); lum = .8 + 6.*pow(max(sin(t*(4. + 7.*aS.x) + aS.y*50.), 0.), 10.); minPx = 2.6; vis = uRv;
            }
            vec4 cp = projectionMatrix * viewMatrix * vec4(wp, 1.); gl_Position = cp;
            float px = sz * projectionMatrix[1][1] * uH * .5 / max(cp.w, .1);
            vC = col * lum * min(px/minPx, 1.) * smoothstep(.6, 2.5, cp.w) * vis * smoothstep(0., 1.5, wp.y);
            gl_PointSize = clamp(px, minPx, 28.); }`,
        fragmentShader: /* glsl */`
          varying vec3 vC;
          void main(){ float r = length(gl_PointCoord*2. - 1.); if(r > 1.) discard; float a = 1. - r; a = a*a*(.3 + 1.5*a*a*a*a);                  // a hot core in a soft glow
            gl_FragColor = vec4(vC*a, 0.); }` }, PREMUL));
      const pts = this.dfx = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 21; K.scene.add(pts);
    }

    // ============================================================ 10. dragonflies near the gate terrace (in front of the key camera)
    {
      const P = [], C = [], I = [], quad = (pts, c) => { const b = P.length / 3; for (const q of pts) { P.push(q[0], q[1], q[2]); C.push(c[0], c[1], c[2]); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
      const body = [.05, .5, .62], wing = [.8, .93, 1.];
      quad([[-.004, 0, .03], [.004, 0, .03], [.003, 0, -.05], [-.003, 0, -.05]], body); quad([[0, -.004, .03], [0, .004, .03], [0, .003, -.05], [0, -.003, -.05]], body);
      quad([[-.007, -.006, .034], [.007, -.006, .034], [.007, .006, .022], [-.007, .006, .022]], [.1, .7, .5]);
      for (const sx of [-1, 1]) { quad([[sx * .004, .003, .022], [sx * .05, .004, .03], [sx * .052, .004, .017], [sx * .004, .003, .012]], wing); quad([[sx * .004, .003, .01], [sx * .046, .004, .008], [sx * .048, .004, -.006], [sx * .004, .003, .0]], wing); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
      const m = K.mat({ vertexColors: true, roughness: .25, metalness: .3, side: THREE.DoubleSide, key: 'airDfly',
        vert: `{ float w = smoothstep(.0045, .012, abs(position.x)); transformed.y += w * abs(position.x) * .55 * sin(uTime*95. + instanceMatrix[3].x*7.); }`,
        frag: `float wg = smoothstep(.0045, .012, abs(vOPos.x)); totalEmissiveRadiance += diffuseColor.rgb * uSunCol * .12 * wg; diffuseColor.rgb *= 1. - .4*wg*step(.5, fract(vOPos.x*260.));` });
      const ND = this.ND = 14, mesh = this.dflies = new THREE.InstancedMesh(g, m, ND); mesh.frustumCulled = false; K.scene.add(mesh);
      this.DF = []; for (let i = 0; i < ND; i++) this.DF.push({ c: i < 6 ? keyLocal(5 + rnd() * 5, -1 + rnd() * 5.5, -2.1 + rnd() * 1.3) : new V3(-19 + (rnd() - .5) * 9, 1.5 + rnd() * 1.6, 141 + (rnd() - .5) * 8), r: 1.2 + rnd() * 1.3, T: .7 + rnd() * .6, sd: rnd() * 100, sc: 1.5 + rnd() * .5 });
    }
    this.hero = ['temple', 'gate', 'needleE', 'needleW', 'shelf', 'wallR', 'wallL', 'isle'].map(n => W[n]).filter(Boolean).map(s => ({ x: s.x, z: s.z, h: s.h, r: s.r * 1.02, rt: Math.max(s.topR * 1.1, s.r * .8) }));
    air.sprites = this.S; this.keep = ((K.arch && K.arch.keepOut) || []).filter(c => c && c.r > 0);
  },

  update(F) {
    const t = F.t, e = K.env, cam = K.camera, cp = cam.position, S = this.S, buf = this.buf, depth = this.depth, order = this.order;
    const fwd = this._f || (this._f = new V3()); cam.getWorldDirection(fwd);
    const wx = e.windDir.x, wz = e.windDir.y, mistAmt = sat(e.mist * 1.45) * air.mist, sunH = Math.hypot(e.sunDir.x, e.sunDir.z) || 1, SHT = SH_T;
    this.sea.material.uniforms.uSea.value.w = mistAmt;
    // ---- the dragons this frame: hero spine by arc length (the dragon module's own spine if it ran, else the film's head path), rival head path by time
    const Dg = F.dragon, vD = Math.max(Dg.speed || 30, 8), film = K.film, hasD = !!(K.dragon && K.dragon.spine && K.mod.dragon && K.mod.dragon.ok), heroVis = Dg.vis !== false;
    const spine = (sa, out) => hasD ? K.dragon.spine(sa, out) : film.dragonPos(t - sa / vD, out);
    const dU = this.dU, UP = dU.uPath.value, UR = dU.uPathR.value, hasR = !!film.rivalPos;
    for (let k = 0; k < this.NP; k++) spine(k * 4, UP[k]);
    for (let k = 0; k < this.NR; k++) { if (hasR) film.rivalPos(t - k * .2, UR[k]); else UR[k].set(0, -1e5, 0); }
    if (hasD) { const mo = K.dragon.mouth; dU.uMo.value.set(mo.pos.x - K.dragon.head.x, mo.pos.y - K.dragon.head.y, mo.pos.z - K.dragon.head.z, 0); dU.uMd.value.set(mo.dir.x, mo.dir.y, mo.dir.z, vD); }
    else { dU.uMo.value.set(Dg.fwd.x * 7, Dg.fwd.y * 7 - 1, Dg.fwd.z * 7, 0); dU.uMd.value.set(Dg.fwd.x, Dg.fwd.y, Dg.fwd.z, vD); }
    dU.uMo.value.w = sat(.3 + .5 * (Dg.jaw || 0) + .6 * (Dg.roar || 0)); dU.uUp.value.set(Dg.up.x, Dg.up.y, Dg.up.z, heroVis ? 1 : 0);
    const RS = this._rs || (this._rs = new Float32Array(24)), V = this._v || (this._v = [new V3(), new V3(), new V3(), new V3(), new V3()]);
    for (let j = 0; j < 8; j++) { spine(j * 20, V[0]); RS[j * 3] = V[0].x; RS[j * 3 + 1] = V[0].y; RS[j * 3 + 2] = V[0].z; }
    const cr = V[3].setFromMatrixColumn(cam.matrixWorld, 0), cu = V[4].setFromMatrixColumn(cam.matrixWorld, 1);
    const rivVis = hasR && (!F.rival || F.rival.vis !== false); dU.uRv.value = rivVis ? 1 : 0;
    // where and when the golden one bursts out of its cloud (T.rival on the path active this frame): the torn halo and the cloud tower itself
    const tbr = t - TRIVAL; this.halo = null; this.gate = null;
    if (hasR && t >= T_GATE_ON && t < T_GATE_OFF) { const H = this._halo || (this._halo = { P0: new V3(), T0: new V3(), u1: new V3(), u2: new V3(), C: new V3() });
      film.rivalPos(TRIVAL, H.P0); film.rivalPos(TRIVAL + .2, H.T0).sub(film.rivalPos(TRIVAL - .2, V[0])).normalize(); H.u1.crossVectors(H.T0, V[1].set(0, 1, 0)).normalize(); H.u2.crossVectors(H.u1, H.T0);
      film.rivalPos(TRIVAL - .9, H.C); H.tb = TRIVAL; this.gate = H; if (tbr > 0 && tbr < 11) this.halo = H; }
    const gateVis = this.gate ? 1 - smooth(TRIVAL + 6, T_GATE_OFF, t) : 0;
    // ---- puffs: closed-form positions, camera fade, back-to-front sort
    let n = 0;
    for (let i = 0; i < S.length && n < this.MAXS; i++) { const s = S[i]; let x, y, z, sz = s.sz, al = s.al, st = s.st || 1, roll = s.roll || 0, tile = s.tile;
      if (s.k === 0) { const th = s.th + s.om * t, r = radAt(s.tb, th) + sz * s.off, ct = Math.cos(th), sn = Math.sin(th); x = s.s.x + ct * r; z = s.s.z + sn * r; y = s.y + 3 * Math.sin(t * .11 + s.ph); al *= .75 + .25 * Math.sin(t * .07 + s.ph * 3);
        // mist hangs on the flanks and the lee of a pillar: (almost) none between the lens and a sunlit rock face
        const cx = cp.x - s.s.x, cz = cp.z - s.s.z, cl = Math.hypot(cx, cz) || 1, toCam = (ct * cx + sn * cz) / cl, toSun = (ct * e.sunDir.x + sn * e.sunDir.z) / sunH;
        al *= 1 - .93 * smooth(-.15, .45, toCam) * smooth(-.35, .25, toSun) * (.55 + .45 * smooth(14, 30, y)); }
      else if (s.k === 1) { const u = ((t * s.v / s.len + s.ph) % 1 + 1) % 1, d = (u - .5) * s.len; x = s.x + wx * d; z = s.z + wz * d; y = s.y + 1.2 * Math.sin(t * .13 + s.ph * 9); al *= Math.sin(Math.PI * u); }
      else if (s.k === 2) { const u = ((s.u0 + t * s.v) % 1 + 1) % 1, r = lerp(s.r0, s.r1, u), a = s.a + .12 * Math.sin(u * 5 + s.ph); x = BCX + Math.cos(a) * r; z = BCZ + Math.sin(a) * r;
        y = lerp(46, 7, smooth(.15, .8, u)) + sz * .15 + 2 * Math.sin(t * .2 + s.ph); al *= smooth(0, .12, u) * (1 - smooth(.72, 1, u)); st = s.st * (1 + u); }
      else if (s.k === 3) { x = s.x + 6 * Math.sin(t * .05 + s.ph); z = s.z + 6 * Math.cos(t * .043 + s.ph); y = s.y + 3.5 * Math.sin(t * .09 + s.ph * 2); al *= .8 + .2 * Math.sin(t * .06 + s.ph * 5); }
      else if (s.k === 5) { if (!heroVis || Dg.under) continue;                                                      // wake vortices: shed behind the tail, they stay in the air, swell and curl
        const life = 100 / vD, age = (((s.u0 + t / life) % 1) + 1) % 1 * life, ua = age / life, sa = 150 + vD * age; spine(sa, V[0]); spine(sa + 3, V[1]).sub(V[0]).normalize();
        V[2].set(-V[1].z, 0, V[1].x).normalize(); const up2x = V[2].y * V[1].z - V[2].z * V[1].y, up2y = V[2].z * V[1].x - V[2].x * V[1].z, up2z = V[2].x * V[1].y - V[2].y * V[1].x;
        const ang = s.ph + s.dir * age * 2.4, rr = 2 + 3.5 * ua, ca = Math.cos(ang) * rr, sa2 = Math.sin(ang) * rr;
        x = V[0].x + V[2].x * ca + up2x * sa2; y = V[0].y + V[2].y * ca + up2y * sa2; z = V[0].z + V[2].z * ca + up2z * sa2;
        if (y < 3) continue; sz = 3.5 + 10 * ua + 2 * s.r; al = .42 * smooth(0, .12, ua) * Math.pow(1 - ua, 1.5); st = 1.15; roll = s.ph + s.dir * age * 1.7; }
      else if (s.k === 6) { if (!rivVis || tbr < -1 || tbr > 9) continue; const tau = s.tau;                                       // the rival's cloud streamers
        film.rivalPos(t - tau, V[0]); film.rivalPos(t - tau + .15, V[1]).sub(film.rivalPos(t - tau - .15, V[2]));
        const w = 5 + 4.5 * tau; x = V[0].x + Math.sin(s.ph + t * .6) * w; y = V[0].y + Math.cos(s.ph * 1.7 + t * .5) * w * .7; z = V[0].z + Math.sin(s.ph * 2.3 - t * .4) * w;
        sz = 11 + 5.5 * tau + 6 * s.r; al = .7 * smooth(.3, .9, tau) * (1 - tau / 7) * smooth(-.6, .4, tbr - tau * .5) * (1 - smooth(5, 9, tbr)); st = 2.6; roll = Math.atan2(V[1].dot(cu), V[1].dot(cr)); }
      else if (s.k === 7) { const h = this.halo; if (!h) continue; const age = t - h.tb; if (age < 0 || age > 11) continue;   // the halo of vapour it tore out of the cloud: a ring opening round the burst point
        const Rr = (34 + 15 * Math.sqrt(age)) * (.85 + .3 * s.r), ang = s.a + .05 * age, ca = Math.cos(ang) * Rr, sa2 = Math.sin(ang) * Rr, ax = -12 + 24 * s.r;
        x = h.P0.x + h.u1.x * ca + h.u2.x * sa2 + h.T0.x * ax; y = h.P0.y + h.u1.y * ca + h.u2.y * sa2 + h.T0.y * ax; z = h.P0.z + h.u1.z * ca + h.u2.z * sa2 + h.T0.z * ax;
        sz = s.sz * (1 + .12 * age); al = .8 * smooth(0, .5, age) * (1 - smooth(4, 11, age)); st = 1.3; roll = ang + s.ph * .2; }
      else if (s.k === 8) { const g = this.gate; if (!g || gateVis <= 0) continue;                        // the cloud tower across the rival's path; torn open as it comes through
        let lx = s.ox * 88, ly = s.oy * 96 + 22; const la = s.ax * 58, d = Math.hypot(lx, ly), open = smooth(-1.1, 1.3, tbr);
        if (d < 46) { const k = (d + (46 - d) * open * 1.15) / Math.max(d, 1); lx *= k; ly *= k; }
        x = g.C.x + g.u1.x * lx + g.T0.x * la; y = g.C.y + ly; z = g.C.z + g.u1.z * lx + g.T0.z * la;
        sz = s.sz * (1 + .1 * Math.sin(t * .13 + s.ph)); al = .92 * gateVis; st = 1.25; roll = s.roll + .02 * Math.sin(t * .2 + s.ph); }
      else { const u = ((s.u0 + t * .05) % 1 + 1) % 1, h = u * 13 * s.s, cw = u * u * 2.6;                 // incense: a thin thread that widens, curls and leans with the wind
        x = s.x + (wx * h * .3 * u + (.45 * Math.sin(u * 11 - t * .7) + .3 * Math.sin(u * 9 + s.ph + t * .5)) * cw) * s.s; z = s.z + (wz * h * .3 * u + (.45 * Math.cos(u * 9.5 - t * .6) + .3 * Math.cos(u * 8 + s.ph + t * .4)) * cw) * s.s; y = s.y + h;
        sz = (.26 + 2.3 * Math.pow(u, 1.2)) * s.s; al = .9 * smooth(0, .03, u) * Math.pow(1 - u, 1.3); st = 1; roll = s.roll + t * .2; tile = s.tile + 16; }
      if (s.k <= 2 && heroVis) { const R = 20 + sz * .5;                                                  // pressure ripple: the dragon shoulders the mist aside
        for (let j = 0; j < 24; j += 3) { const ex = x - RS[j], ey = y - RS[j + 1], ez = z - RS[j + 2], d2 = ex * ex + ey * ey + ez * ez; if (d2 < R * R) { const d = Math.sqrt(d2) || 1; let pu = 1 - d / R; pu *= pu; x += ex / d * pu * 14; y += ey / d * pu * 7; z += ez / d * pu * 14; al *= 1 - .75 * pu; } } }
      const dx = x - cp.x, dy = y - cp.y, dz = z - cp.z, dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      al *= smooth(sz * .7, sz * 2.4, dist) * (s.k >= 4 ? 1 : mistAmt); if (al < .004) continue;
      if (s.k < 3) { const kp = this.keep, m = sz * .55; for (let j = 0; j < kp.length; j++) { const c = kp[j]; if (y < c.y0 - m || y > c.y1 + m) continue; const ddx = x - c.x, ddz = z - c.z, rr = c.r + m; if (ddx * ddx + ddz * ddz < rr * rr) { al *= smooth(c.r * .5, rr, Math.sqrt(ddx * ddx + ddz * ddz)); if (al < .004) break; } } if (al < .004) continue; }
      if (s.k === 2 && W.inSpire(x, y, z, sz * .5)) continue;
      let lit = 1; if (s.k !== 3 && s.k < 5) { const H = this.hero, sd = e.sunDir;                              // soft shadow of the hero pillars (tapered cylinders)
        for (let j = 0; j < H.length && lit > .02; j++) { const p = H[j], ox = x - p.x, oz = z - p.z, bq = ox * sd.x + oz * sd.z; if (bq > 0 || y > p.h) continue;
          for (let m = 0; m < 5; m++) { const tt = SHT[m], yy = y + sd.y * tt; if (yy > p.h) break; const dx2 = ox + sd.x * tt, dz2 = oz + sd.z * tt, R = lerp(p.r, p.rt, sat(yy / p.h)), v = smooth(R * .8, R * 1.2, Math.sqrt(dx2 * dx2 + dz2 * dz2)); if (v < lit) lit = v; } } }
      if (s.k === 6) lit = .5; else if (s.k === 7) lit = .1 + .5 * s.r; else if (s.k === 8) lit = s.oy > -.2 ? .8 + .2 * s.r : .35 + .4 * s.r;
      const q = n * 8; buf[q] = x; buf[q + 1] = y; buf[q + 2] = z; buf[q + 3] = sz; buf[q + 4] = roll; buf[q + 5] = al; buf[q + 6] = tile; buf[q + 7] = Math.min(st, 7.9) + 8 * Math.round(lit * 15);
      depth[n] = dx * fwd.x + dy * fwd.y + dz * fwd.z; order[n] = n; n++; }
    const ord = Array.prototype.slice.call(order, 0, n).sort((a, b) => depth[b] - depth[a]);
    const P = this.aP.array, Q = this.aQ.array;
    for (let i = 0; i < n; i++) { const q = ord[i] * 8, o = i * 4; P[o] = buf[q]; P[o + 1] = buf[q + 1]; P[o + 2] = buf[q + 2]; P[o + 3] = buf[q + 3]; Q[o] = buf[q + 4]; Q[o + 1] = buf[q + 5]; Q[o + 2] = buf[q + 6]; Q[o + 3] = buf[q + 7]; }
    this.aP.needsUpdate = true; this.aQ.needsUpdate = true; this.puffs.geometry.instanceCount = n;
    this.shafts.material.uniforms.uAmt.value = air.shafts * (1 - .8 * e.storm);
    // great beams: through the windows of the building storm (they close as it reaches full strength), and again when it breaks after the rain
    this.shafts.material.uniforms.uBrk.value = air.shafts * Math.max(smooth(TRAIN0, TRAIN0 + 1.8, t) * (1 - smooth(TRAIN1, TRAIN1 + 4, t)), t < TRAIN0 ? .8 * smooth(.3, .45, e.storm || 0) * (1 - smooth(.66, .82, e.storm || 0)) : 0);

    // ---- birds
    const o = this._o || (this._o = new THREE.Object3D()), p = this._p || (this._p = new V3()), tn = this._t || (this._t = new V3()), X = this._x || (this._x = new V3()), Y = this._y || (this._y = new V3()), M = this._m || (this._m = new THREE.Matrix4());
    const place = (mesh, i, pos, tan, bank, sc) => { X.set(tan.z, 0, -tan.x).normalize(); Y.crossVectors(tan, X).normalize(); if (bank) { X.applyAxisAngle(tan, bank); Y.applyAxisAngle(tan, bank); }
      M.makeBasis(X, Y, tan); M.scale(p.set(sc, sc, sc)); M.setPosition(pos); mesh.setMatrixAt(i, M); };
    let q = 0; const P2 = this._p2 || (this._p2 = new V3());
    for (const f of this.flocks) for (let i = 0; i < f.n; i++, q++) { const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1, jit = K.hash(q * 7.3, 5);
      if (f.line) f.path(t, i * f.sp * (1 + .2 * (jit - .5)), (K.hash(q * 3.1, 9) - .5) * f.sp * .7 + (i % 2 ? 2.2 : -2.2), P2, tn);
      else f.path(t, row * f.sp * (1 + .25 * jit) + (f.n === 2 ? i * 1.5 : 0), side * row * f.sp * .7 * (f.n === 2 ? .9 : 1), P2, tn);
      P2.y += row * .35 * (jit - .3) + .5 * Math.sin(t * .7 + q * 1.7); place(this.cranes, q, P2, tn, (f.bank || 0) + .06 * Math.sin(t * .4 + q), f.sc); }
    // the cranes circling low over the calm lake burst outward and up when the dragon erupts (gone by the cut to the key shot)
    for (let i = 0; i < this.NSC; i++, q++) { const c = this.SC[i], at = (tt, out) => { const tau = Math.max(0, tt - TRISE - c.d), a = c.a + c.w * (Math.min(tt, TRISE + c.d) + tau * .35), r = c.r + c.v * Math.pow(tau, 1.25);
        return out.set(c.cx + Math.cos(a) * r, c.y + .35 * Math.sin(tt * .9 + i) + c.up * Math.pow(tau, 1.3), c.cz + Math.sin(a) * r); };
      at(t, P2); at(t + .06, tn).sub(P2).normalize(); if (t >= T_KEYCUT) P2.y = -500; place(this.cranes, q, P2, tn, -.25 * Math.sign(c.w) * (t < TRISE ? 1 : .3), 1.25); }
    this.cranes.instanceMatrix.needsUpdate = true;
    // no birds in the storm sky: they are gone from the cut to the helix until the cut to the parting at dusk, when they return
    const birdsOn = !(t >= T_BIRDS_OFF && t < T_BIRDS_ON); this.cranes.visible = this.hawk.visible = this.swallows.visible = birdsOn;
    { const a = t * TAU / 21 + 1.2, c = this.hawkC, r = 32; P2.set(c.x + Math.cos(a) * r, c.y + 5 * Math.sin(t * .13), c.z + Math.sin(a) * r); tn.set(-Math.sin(a), .02, Math.cos(a)).normalize(); place(this.hawk, 0, P2, tn, .5, 1.35); this.hawk.instanceMatrix.needsUpdate = true; }
    for (let i = 0; i < this.NSW; i++) { const s = this.sws[i], f = s.f, ph = s.p;
      const px = Math.sin(t * f[0] + ph[0]) * s.r + Math.sin(t * f[1] * 1.7 + ph[1]) * s.r * .3, py = Math.sin(t * f[1] + ph[1]) * s.r * .35, pz = Math.cos(t * f[2] + ph[2]) * s.r + Math.cos(t * f[0] * 1.9 + ph[0]) * s.r * .3;
      P2.set(s.c.x + px, s.c.y + py, s.c.z + pz);
      tn.set(Math.cos(t * f[0] + ph[0]) * f[0] + Math.cos(t * f[1] * 1.7 + ph[1]) * f[1] * .51, Math.cos(t * f[1] + ph[1]) * f[1] * .35, -Math.sin(t * f[2] + ph[2]) * f[2] - Math.sin(t * f[0] * 1.9 + ph[0]) * f[0] * .57).normalize();
      if (W.inSpire(P2.x, P2.y, P2.z, 1.5)) P2.y += 400;
      place(this.swallows, i, P2, tn, .5 * Math.sin(t * f[0] * 2 + ph[2]), s.sc); }
    this.swallows.instanceMatrix.needsUpdate = true;

    // ---- sky lanterns and kites
    const dayLan = 1 - smooth(.42, .68, e.storm || 0);                      // the day's little clusters are taken in before the storm
    for (let i = 0; i < this.NDAY; i++) { const L = this.L[i], H = L.H, u = ((L.u0 + t * L.v / H) % 1 + 1) % 1, h = u * H, dr = h * L.k * (1 + h / 160);
      o.position.set(L.x + wx * dr + 1.4 * Math.sin(t * .31 + L.ph), L.y + h, L.z + wz * dr + 1.4 * Math.cos(t * .27 + L.ph));
      o.rotation.set(.08 * Math.sin(t * .5 + L.ph), t * .1 + L.ph, .08 * Math.cos(t * .43 + L.ph)); const ls = L.sc * smooth(0, .05, u) * (1 - smooth(.9, 1, u)) * dayLan; o.scale.setScalar(ls + 1e-4); o.updateMatrix(); this.lanterns.setMatrixAt(i, o.matrix);
      const g = (this.softLan + i) * 4, A = this.softA.array; A[g] = o.position.x; A[g + 1] = o.position.y + .45 * ls; A[g + 2] = o.position.z; A[g + 3] = ls * 2.6; }
    { const DL = this.DL, on = t >= TLAN, A = this.softA.array;
      for (let i = 0; i < DL.length; i++) { const L = DL[i], q = this.NDAY + i, g = (this.softLan + q) * 4; let x = L.x, y = L.y, z = L.z, ls = 0;
        if (on) { const tau = t - TLAN - L.t0; ls = L.sc;
          if (tau > 0) { const h = L.v * tau * (1 - .03 * Math.min(tau, 12)), dr = (.9 * tau + .16 * tau * tau) * L.k, sw = .5 + h * .035;
            x += wx * dr + Math.sin(h * .06 + L.ph + t * .25) * sw; z += wz * dr + Math.cos(h * .05 + L.ph * 1.3 + t * .2) * sw; y += h; }
          else y += .12 * Math.sin(t * 1.3 + L.ph);
          o.rotation.set(.07 * Math.sin(t * .5 + L.ph), t * .1 + L.ph, .07 * Math.cos(t * .43 + L.ph)); } else { y = -300; o.rotation.set(0, 0, 0); }
        o.position.set(x, y, z); o.scale.setScalar(ls + 1e-4); o.updateMatrix(); this.lanterns.setMatrixAt(q, o.matrix);
        A[g] = x; A[g + 1] = y + .4 * ls; A[g + 2] = z; A[g + 3] = ls * 1.9; } }
    this.softA.needsUpdate = true;
    this.lanterns.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < this.NK; i++) { const k = this.KT[i], sx = Math.sin(t * .37 + k.ph), sy = Math.sin(t * .74 + k.ph * 2);
      o.position.set(k.a.x + this.wd.x * k.out - this.wd.z * sx * 7, k.a.y + k.up + sy * 2.5 + sx * sx * 2, k.a.z + this.wd.z * k.out + this.wd.x * sx * 7);
      o.rotation.set(0, 0, 0); o.lookAt(o.position.x - this.wd.x, o.position.y + .75, o.position.z - this.wd.z); o.rotateZ(.25 * Math.cos(t * .37 + k.ph)); o.scale.setScalar(k.sc); o.updateMatrix(); this.kites.setMatrixAt(i, o.matrix); }
    this.kites.instanceMatrix.needsUpdate = true;
    // ---- dragonflies: hover, dart to a new spot, hover (they shelter from storm and rain, like the butterflies)
    for (let i = 0; i < this.ND; i++) { const d = this.DF[i], ft = t / d.T, k = Math.floor(ft), u = smooth(0, .4, ft - k), h = (kk, a) => K.hash(kk + d.sd, a) - .5;
      const ax = h(k, 1), ay = h(k, 2), az = h(k, 3), bx = h(k + 1, 1), by = h(k + 1, 2), bz = h(k + 1, 3);
      o.position.set(d.c.x + lerp(ax, bx, u) * 2 * d.r, d.c.y + lerp(ay, by, u) * .8 * d.r + .03 * Math.sin(t * 7 + i), d.c.z + lerp(az, bz, u) * 2 * d.r);
      o.rotation.set(0, Math.atan2(bx - ax, bz - az), 0); o.scale.setScalar(d.sc); o.updateMatrix(); this.dflies.setMatrixAt(i, o.matrix); }
    this.dflies.instanceMatrix.needsUpdate = true;
    const sz = this._sz || (this._sz = new THREE.Vector2()); R.getDrawingBufferSize(sz); this.uH.value = sz.y;
    this.uLan.value = e.lanterns || 0; this.uCalm.value = (1 - smooth(.35, .7, e.storm || 0)) * (1 - sat((e.rain || 0) * 2)); this.dflies.visible = this.uCalm.value > .02;
  }
});
