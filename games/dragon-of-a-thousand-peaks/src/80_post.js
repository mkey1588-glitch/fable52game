// ============================================================================
// 80_post — HDR pipeline: scene target (+depth) -> ambient occlusion -> bloom pyramid -> light shafts
// -> composite (exposure, filmic tone map, grade, lens) -> FXAA + grain.
// ============================================================================
const post = K.post = { bloom: 0.07, rays: 1.0, ao: 1.0, aoRadius: 1.6, enabled: !K.q.has('nopost') };
const R = K.renderer, LEVELS = 6;
const fsScene = new THREE.Scene(), fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const fsQuad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)));
fsQuad.frustumCulled = false; fsScene.add(fsQuad);
const VS = 'varying vec2 vUv; void main(){ vUv = position.xy*.5+.5; gl_Position = vec4(position.xy, 0., 1.); }';
const pass = (frag, uniforms) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 vUv;\n' + frag, uniforms, depthTest: false, depthWrite: false });
const draw = (mat, target) => { fsQuad.material = mat; R.setRenderTarget(target); R.render(fsScene, fsCam); };

const mDown = pass(/* glsl */`uniform sampler2D tA; uniform vec2 uPx; uniform float uFirst;
  float lum(vec3 c){ return dot(c, vec3(.2126,.7152,.0722)); }
  vec3 pre(vec3 c){ c = min(c, vec3(60.)); float l = lum(c); float k = max(l - .85, 0.); k = k*k/(k + .6); return c * (uFirst > .5 ? (k/max(l,1e-4) + .035) : 1.); }
  void main(){ vec2 p = uPx;
    vec3 a = pre(texture2D(tA, vUv + p*vec2(-2,-2)).rgb), b = pre(texture2D(tA, vUv + p*vec2(0,-2)).rgb), c = pre(texture2D(tA, vUv + p*vec2(2,-2)).rgb);
    vec3 d = pre(texture2D(tA, vUv + p*vec2(-2,0)).rgb), e = pre(texture2D(tA, vUv).rgb), f = pre(texture2D(tA, vUv + p*vec2(2,0)).rgb);
    vec3 g = pre(texture2D(tA, vUv + p*vec2(-2,2)).rgb), h = pre(texture2D(tA, vUv + p*vec2(0,2)).rgb), i = pre(texture2D(tA, vUv + p*vec2(2,2)).rgb);
    vec3 j = pre(texture2D(tA, vUv + p*vec2(-1,-1)).rgb), k = pre(texture2D(tA, vUv + p*vec2(1,-1)).rgb), l = pre(texture2D(tA, vUv + p*vec2(-1,1)).rgb), m = pre(texture2D(tA, vUv + p*vec2(1,1)).rgb);
    vec3 o;
    if(uFirst > .5){ // Karis average against fireflies
      vec3 g0 = (j+k+l+m)*.25, g1 = (a+b+d+e)*.25, g2 = (b+c+e+f)*.25, g3 = (d+e+g+h)*.25, g4 = (e+f+h+i)*.25;
      float w0 = 1./(1.+lum(g0)), w1 = 1./(1.+lum(g1)), w2 = 1./(1.+lum(g2)), w3 = 1./(1.+lum(g3)), w4 = 1./(1.+lum(g4));
      o = (g0*w0*.5 + (g1*w1+g2*w2+g3*w3+g4*w4)*.125) / (w0*.5 + (w1+w2+w3+w4)*.125);
    } else o = e*.125 + (a+c+g+i)*.03125 + (b+d+f+h)*.0625 + (j+k+l+m)*.125;
    gl_FragColor = vec4(o, 1.); }`, { tA: { value: null }, uPx: { value: new THREE.Vector2() }, uFirst: { value: 0 } });
const mUp = pass(/* glsl */`uniform sampler2D tA; uniform sampler2D tB; uniform vec2 uPx; uniform float uMix;
  void main(){ vec2 p = uPx; vec3 s = texture2D(tA, vUv).rgb*4.;
    s += (texture2D(tA, vUv+vec2(p.x,0)).rgb + texture2D(tA, vUv-vec2(p.x,0)).rgb + texture2D(tA, vUv+vec2(0,p.y)).rgb + texture2D(tA, vUv-vec2(0,p.y)).rgb)*2.;
    s += texture2D(tA, vUv+p).rgb + texture2D(tA, vUv-p).rgb + texture2D(tA, vUv+vec2(p.x,-p.y)).rgb + texture2D(tA, vUv+vec2(-p.x,p.y)).rgb;
    gl_FragColor = vec4(mix(texture2D(tB, vUv).rgb, s/16., uMix), 1.); }`, { tA: { value: null }, tB: { value: null }, uPx: { value: new THREE.Vector2() }, uMix: { value: .5 } });
// ambient occlusion from the depth buffer (half resolution, normals rebuilt from depth), then a depth-aware blur
const mAO = pass(/* glsl */`uniform sampler2D tD; uniform mat4 uPI; uniform mat4 uP; uniform vec2 uRes; uniform float uRad;
  vec3 vp(vec2 uv){ float d = texture2D(tD, uv).r; vec4 v = uPI * vec4(uv*2.-1., d*2.-1., 1.); return v.xyz/v.w; }
  void main(){ float d = texture2D(tD, vUv).r; if(d >= .999995){ gl_FragColor = vec4(1.); return; }
    vec3 p = vp(vUv); vec2 px = 1./uRes;
    vec3 pr = vp(vUv+vec2(px.x,0.)), pl = vp(vUv-vec2(px.x,0.)), pu = vp(vUv+vec2(0.,px.y)), pd = vp(vUv-vec2(0.,px.y));
    vec3 dx = abs(pr.z-p.z) < abs(p.z-pl.z) ? pr-p : p-pl, dy = abs(pu.z-p.z) < abs(p.z-pd.z) ? pu-p : p-pd;
    vec3 n = normalize(cross(dx, dy));
    vec3 t = normalize(cross(n, abs(n.y) < .9 ? vec3(0.,1.,0.) : vec3(1.,0.,0.))), b = cross(n, t);
    float rnd = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715)))) * 6.2832;
    float rad = uRad * (1. + (-p.z)*.02), occ = 0.;
    for(int i=0;i<14;i++){ float fi = float(i), a = rnd + fi*2.39996, r = sqrt((fi+.5)/14.);
      vec3 s = p + (t*cos(a)*r + b*sin(a)*r + n*(.15 + .85*sqrt(1.-r*r))) * rad;
      vec4 c = uP * vec4(s, 1.); vec2 suv = c.xy/c.w*.5+.5; float sz = vp(suv).z;
      occ += step(s.z + .04*rad, sz) * smoothstep(0., 1., rad / max(abs(p.z - sz), 1e-3)); }
    float ao = 1. - occ/14.;
    gl_FragColor = vec4(mix(ao, 1., smoothstep(600., 1500., -p.z))); }`, { tD: { value: null }, uPI: { value: new THREE.Matrix4() }, uP: { value: new THREE.Matrix4() }, uRes: { value: new THREE.Vector2() }, uRad: { value: 1.6 } });
const mAOBlur = pass(/* glsl */`uniform sampler2D tA; uniform sampler2D tD; uniform vec2 uPx;
  void main(){ float d0 = texture2D(tD, vUv).r, s = 0., w = 0.;
    for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ vec2 u = vUv + vec2(float(i), float(j))*uPx; float d = texture2D(tD, u).r;
      float k = 1. / (1. + abs(d - d0)/max(1. - d0, 1e-6)*6.); s += texture2D(tA, u).r*k; w += k; }
    gl_FragColor = vec4(s/w); }`, { tA: { value: null }, tD: { value: null }, uPx: { value: new THREE.Vector2() } });
// light shafts: bright sky seen past occluders, smeared toward the key light
const mRaysPre = pass(/* glsl */`uniform sampler2D tA; uniform sampler2D tD; uniform float uHasD;
  void main(){ vec3 c = min(texture2D(tA, vUv).rgb, vec3(24.)); float sky = uHasD > .5 ? step(.99995, texture2D(tD, vUv).r) : 1.;
    float l = dot(c, vec3(.3,.6,.1)); gl_FragColor = vec4(c * sky * smoothstep(.25, 1.6, l), 1.); }`, { tA: { value: null }, tD: { value: null }, uHasD: { value: 0 } });
const mRays = pass(/* glsl */`uniform sampler2D tA; uniform vec2 uC; uniform float uAmt;
  void main(){ vec2 d = (uC - vUv); float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453); vec3 s = vec3(0.); float w = 1., ws = 0.;
    for(int i=0;i<28;i++){ vec2 u = vUv + d*(float(i)+n)/28.*.9; s += texture2D(tA, u).rgb*w; ws += w; w *= .955; }
    gl_FragColor = vec4(s/ws*uAmt, 1.); }`, { tA: { value: null }, uC: { value: new THREE.Vector2(.5, .5) }, uAmt: { value: 0 } });
const mFinal = pass(/* glsl */`uniform sampler2D tA; uniform sampler2D tBloom; uniform sampler2D tRays; uniform sampler2D tAO; uniform float uAO; uniform vec2 uRes; uniform float uTime, uBloom, uExp, uFade, uFlash, uDawn, uBars, uGrain;
  vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }
  float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*.1031); p3 += dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
  void main(){ vec2 d = vUv - .5; float r2 = dot(d, d);
    vec2 ca = d * r2 * .0045;
    vec3 c = vec3(texture2D(tA, vUv - ca).r, texture2D(tA, vUv).g, texture2D(tA, vUv + ca).b);
    float ao = texture2D(tAO, vUv).r; c *= mix(1., ao*ao*(.55 + .45*ao), uAO);
    vec3 b = texture2D(tBloom, vUv).rgb; c = mix(c, b, uBloom) + b*uBloom*.5;
    c += texture2D(tRays, vUv).rgb;
    c *= uExp;
    c += uFlash * vec3(.75,.85,1.) * 1.4;
    // split-tone before the curve: cold shadows, warm highlights
    float l = dot(c, vec3(.2126,.7152,.0722));
    c = mix(c, c*vec3(.95,1.0,1.08), 1.-smoothstep(0., .35, l));            // a little blue in the shadows
    c = mix(c, c*vec3(1.05,1.0,.94), smoothstep(.8, 3., l));               // warm highlights
    c = aces(c*.74);
    c = pow(c, vec3(1./2.2));
    l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, 1.16);            // saturation
    c = (c - .5)*1.10 + .5 - .012;                                          // contrast
    c *= 1. - smoothstep(.16, .7, r2)*.34;                                  // vignette
    gl_FragColor = vec4(clamp(c, 0., 1.), 1.); }`,
  { tA: { value: null }, tBloom: { value: null }, tRays: { value: null }, tAO: { value: null }, uAO: { value: 1 }, uRes: { value: new THREE.Vector2() }, uTime: { value: 0 }, uBloom: { value: .1 }, uExp: { value: 1 }, uFade: { value: 1 }, uFlash: { value: 0 }, uDawn: { value: 0 }, uBars: { value: 1 }, uGrain: { value: .035 } });

// last pass: FXAA on the graded image (the scene target is not multisampled — MSAA cost ~5 ms), then grain, letterbox, fade
const mFxaa = pass(/* glsl */`uniform sampler2D tA; uniform vec2 uPx; uniform float uTime, uFade, uBars, uGrain;
  float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*.1031); p3 += dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
  void main(){ const vec3 L = vec3(.299,.587,.114);
    vec3 m = texture2D(tA, vUv).rgb;
    float lNW = dot(texture2D(tA, vUv + vec2(-1,-1)*uPx).rgb, L), lNE = dot(texture2D(tA, vUv + vec2(1,-1)*uPx).rgb, L);
    float lSW = dot(texture2D(tA, vUv + vec2(-1,1)*uPx).rgb, L), lSE = dot(texture2D(tA, vUv + vec2(1,1)*uPx).rgb, L), lM = dot(m, L);
    float lMin = min(lM, min(min(lNW,lNE), min(lSW,lSE))), lMax = max(lM, max(max(lNW,lNE), max(lSW,lSE)));
    vec3 c = m;
    if(lMax - lMin > max(.03, lMax*.11)){
      vec2 dir = vec2(-((lNW+lNE)-(lSW+lSE)), (lNW+lSW)-(lNE+lSE));
      float red = max((lNW+lNE+lSW+lSE)*.03125, .0078125), rcp = 1./(min(abs(dir.x),abs(dir.y)) + red);
      dir = clamp(dir*rcp, -8., 8.)*uPx;
      vec3 A = .5*(texture2D(tA, vUv + dir*(1./3.-.5)).rgb + texture2D(tA, vUv + dir*(2./3.-.5)).rgb);
      vec3 B = A*.5 + .25*(texture2D(tA, vUv - dir*.5).rgb + texture2D(tA, vUv + dir*.5).rgb);
      float lB = dot(B, L); c = (lB < lMin || lB > lMax) ? A : B; }
    c += (h12(gl_FragCoord.xy + fract(uTime)*91.7) - .5) * uGrain * (1.15 - dot(c, L));
    c *= step(abs(vUv.y - .5), .5*uBars);
    gl_FragColor = vec4(clamp(c, 0., 1.)*uFade, 1.); }`,
  { tA: { value: null }, uPx: { value: new THREE.Vector2() }, uTime: { value: 0 }, uFade: { value: 1 }, uBars: { value: 1 }, uGrain: { value: .022 } });
let rtLDR, rtAO, rtAO2;
let rtMain, chain = [], rtRaysA, rtRaysB, hasDepth = true, W = 0, H = 0;
const half = (w, h) => new THREE.WebGLRenderTarget(Math.max(2, w), Math.max(2, h), { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
post.resize = (w, h) => {
  if (w === W && h === H) return; W = w; H = h;
  [rtMain, rtLDR, rtAO, rtAO2, rtRaysA, rtRaysB, ...chain.flat()].forEach(t => t && t.dispose()); chain = [];
  const o = { type: THREE.HalfFloatType, samples: K.q.has('msaa') ? +K.q.get('msaa') : 0, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  if (hasDepth) { o.depthTexture = new THREE.DepthTexture(w, h); o.depthTexture.type = THREE.UnsignedIntType; }
  rtMain = new THREE.WebGLRenderTarget(w, h, o);
  let cw = w, ch = h; for (let i = 0; i < LEVELS; i++) { cw = cw >> 1; ch = ch >> 1; chain.push([half(cw, ch), half(cw, ch)]); }
  rtLDR = new THREE.WebGLRenderTarget(w, h, { type: THREE.UnsignedByteType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  mFxaa.uniforms.uPx.value.set(1 / w, 1 / h);
  const aoT = () => new THREE.WebGLRenderTarget(w >> 1, h >> 1, { type: THREE.UnsignedByteType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  rtAO = aoT(); rtAO2 = aoT(); mAO.uniforms.uRes.value.set(w >> 1, h >> 1); mAOBlur.uniforms.uPx.value.set(2 / w, 2 / h);
  rtRaysA = half(w >> 2, h >> 2); rtRaysB = half(w >> 2, h >> 2);
  mFinal.uniforms.uRes.value.set(w, h);
};
const _p = new THREE.Vector3();
post.render = F => {
  const scene = K.scene, cam = K.camera, e = K.env;
  if (!post.enabled) { R.setRenderTarget(null); R.render(scene, cam); return; }
  R.setRenderTarget(rtMain); R.clear(); R.render(scene, cam);
  // ambient occlusion
  if (hasDepth && post.ao > 0) { mAO.uniforms.tD.value = rtMain.depthTexture; mAO.uniforms.uP.value.copy(cam.projectionMatrix); mAO.uniforms.uPI.value.copy(cam.projectionMatrixInverse); mAO.uniforms.uRad.value = post.aoRadius; draw(mAO, rtAO);
    mAOBlur.uniforms.tA.value = rtAO.texture; mAOBlur.uniforms.tD.value = rtMain.depthTexture; draw(mAOBlur, rtAO2); }
  // bloom
  let src = rtMain.texture, sw = W, sh = H;
  for (let i = 0; i < LEVELS; i++) { mDown.uniforms.tA.value = src; mDown.uniforms.uPx.value.set(1 / sw, 1 / sh); mDown.uniforms.uFirst.value = i === 0 ? 1 : 0; draw(mDown, chain[i][0]); src = chain[i][0].texture; sw = chain[i][0].width; sh = chain[i][0].height; }
  let up = chain[LEVELS - 1][0];
  for (let i = LEVELS - 2; i >= 0; i--) { mUp.uniforms.tA.value = up.texture; mUp.uniforms.tB.value = chain[i][0].texture; mUp.uniforms.uPx.value.set(1 / up.width, 1 / up.height); mUp.uniforms.uMix.value = .62; draw(mUp, chain[i][1]); up = chain[i][1]; }
  // light shafts toward the key light (moon at night, sun at dawn)
  _p.copy(cam.position).addScaledVector(e.sunDir, 5000).project(cam);
  const front = _p.z < 1, onScreen = front ? Math.max(0, 1 - Math.max(0, Math.max(Math.abs(_p.x), Math.abs(_p.y)) - 1) * 1.4) : 0;
  const amt = onScreen * post.rays * e.rays;
  if (amt > .001) {
    mRaysPre.uniforms.tA.value = chain[0][0].texture; mRaysPre.uniforms.tD.value = hasDepth ? rtMain.depthTexture : null; mRaysPre.uniforms.uHasD.value = hasDepth ? 1 : 0; draw(mRaysPre, rtRaysA);
    mRays.uniforms.tA.value = rtRaysA.texture; mRays.uniforms.uC.value.set(_p.x * .5 + .5, _p.y * .5 + .5); mRays.uniforms.uAmt.value = amt; draw(mRays, rtRaysB);
  } else { R.setRenderTarget(rtRaysB); R.clear(); }
  const u = mFinal.uniforms; u.tA.value = rtMain.texture; u.tBloom.value = up.texture; u.tRays.value = rtRaysB.texture;
  u.tAO.value = rtAO2 ? rtAO2.texture : null; u.uAO.value = hasDepth ? post.ao : 0; u.uTime.value = F.t; u.uBloom.value = post.bloom; u.uExp.value = e.exposure; u.uFade.value = F.fade; u.uFlash.value = e.flash; u.uDawn.value = e.dusk;
  draw(mFinal, rtLDR);
  const f = mFxaa.uniforms; f.tA.value = rtLDR.texture; f.uTime.value = F.t; f.uFade.value = F.fade; f.uBars.value = 1.;
  draw(mFxaa, null);
};
post.noDepth = () => { hasDepth = false; W = 0; };
