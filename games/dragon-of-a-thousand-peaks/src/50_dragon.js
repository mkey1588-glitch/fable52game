// ============================================================================
// 50_dragon — the two loongs, drawn by ONE generator (makeDragon) from two parameter sets:
//   the HERO  — crimson and scarlet lacquer scales edged in gold, jade/turquoise sails and fins, a flame mane (K.dragon, F.dragon, K.film.dragonPos)
//   the RIVAL — burnished gold, white-silver mane, ice-blue sails and eyes, longer and more slender (K.rival, F.rival, K.film.rivalPos)
// The film drives both: head paths (several tracks each), jaw, roar, breath + aim, under-water. The body takes what room there is: its own
// waves fade inside rock (the Sky Window), beside buildings, in tight turns of the path and under the camera; legs fold or grip the pagoda.
// Bodies fresh out of the lake are streaming wet for ~8 s (wetness travels with the body, stateless); nothing but the body is drawn under water.
// A spine is laid along the film's head path (arc-length marching, S-curves, one corkscrew coil, banking, neck look) and written to a
// float texture every frame; body tube, instanced overlapping scales, belly plates, sails, mane, whiskers and particles are skinned to
// it in the vertex shader. Head, jaw and legs are rigid sculpts (SDF -> surface nets). Stateless: update(F) is a pure function of F.
// Exports K.dragon / K.rival = { head, headDir, mouth:{pos,dir}, eye:[V3,V3], claw:[V3 x4], tail, spine(s,out), frame(s,m4), radius(s), length, bodyLength }.
// ============================================================================
const V3 = THREE.Vector3, M4 = THREE.Matrix4, Q = THREE.Quaternion;
const { sat, lerp, smooth, clamp } = K;
const PI = Math.PI, TAU = PI * 2;
let skinId = 0, TEXC = null; const NETC = {};
const v3 = c => 'vec3(' + c.map(x => x.toFixed(4)).join(',') + ')';
// ============================================================================ one dragon from a parameter set P
function makeDragon(cfg) {
const pal = cfg.pal;
const L = cfg.L, LT = L + 110, NS = 449, DS = LT / (NS - 1); // body length behind the skull (m); the spine texture runs on behind the tail (wake)
const SF = 17, SH = Math.round(L * .665), TP = L * .68;    // arc length of the front and hind legs; where the tail starts to taper
const BELLY = 50 * PI / 180;                               // half-angle of the belly-plate sector
// body radius along the spine: neck -> chest -> trunk -> hips -> long tapering tail
const radius = s => { const b = lerp(1.72, (2.42 - .22 * smooth(24, 60, s) + .1 * smooth(SH - 17, SH - 1, s)) * cfg.girth, smooth(0, 15, s)); return Math.max(.09, b * (.035 + .965 * Math.pow(1 - sat((s - TP) / (L - TP + .5)), .9))); };
const attr = (g, n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(a instanceof Float32Array ? a : new Float32Array(a), k));
const iattr = (g, n, a, k) => g.setAttribute(n, new THREE.InstancedBufferAttribute(a instanceof Float32Array ? a : new Float32Array(a), k));

// ---------------------------------------------------------------- spine (CPU, every frame)
const MAXR = 1400, raw = new Float32Array(MAXR * 5);
const SPa = { aimW: 0 }, BLD = [];
const SP = { P: new Float32Array(NS * 3), X: new Float32Array(NS * 3), Y: new Float32Array(NS * 3), Z: new Float32Array(NS * 3), tau: new Float32Array(NS), B: new Float32Array(NS * 3) };
const Pd = new Float32Array(NS * 3), Yd = new Float32Array(NS * 3), taud = new Float32Array(NS), arcd = new Float32Array(NS);
const spineData = new Float32Array(NS * 3 * 4);
const spineTex = new THREE.DataTexture(spineData, NS, 3, THREE.RGBAFormat, THREE.FloatType);
spineTex.minFilter = spineTex.magFilter = THREE.NearestFilter; spineTex.generateMipmaps = false; spineTex.needsUpdate = true;
const UD = { uSpine: { value: spineTex }, uSp: { value: new THREE.Vector4(NS - 1, LT, 0, 0) }, uJaw: { value: new THREE.Vector4(-.55, 1.15, 0, 1) }, uDrg: { value: new THREE.Vector4(30, 1, 0, 0) }, uFx: { value: new THREE.Vector4(0, 0, 0, 0) } };
const clr = new Float32Array(NS).fill(1), wetA = new Float32Array(NS), cross = new Float32Array(16), CS = 4, NCO = Math.ceil(NS / CS) + 1, clrC = new Float32Array(NCO), clrT = new Float32Array(NCO);
const _a = new V3(), _b = new V3(), _c = new V3(), _d = new V3(), _e = new V3(), _q = new Q(), _q2 = new Q(), _qi = new Q(), UP = new V3(0, 1, 0);
const g3 = (A, i, o) => o.set(A[i * 3], A[i * 3 + 1], A[i * 3 + 2]);
const s3 = (A, i, v) => { A[i * 3] = v.x; A[i * 3 + 1] = v.y; A[i * 3 + 2] = v.z; };
function updateSpine(F) {
  const t = F.t, pos = cfg.pos, Dg = cfg.state(F);
  // 1. march back along the head path, accumulating arc length
  let n = 1, arc = 0, tq = t, dt = .02, stall = 0, nc = 0;
  pos(t, _a); raw[0] = _a.x; raw[1] = _a.y; raw[2] = _a.z; raw[3] = 0; raw[4] = t;
  while (arc < LT + 3 && n < MAXR) {
    tq -= dt; pos(tq, _b); const d = _b.distanceTo(_a);
    if (d < 2e-3) { if (++stall > 500) break; dt = .04; continue; }   // head parked (end of the path): keep looking back; path not started: give up
    if (d > 9) break;                                    // a cut in the path: the rest trails straight
    arc += d; const o = n * 5; raw[o] = _b.x; raw[o + 1] = _b.y; raw[o + 2] = _b.z; raw[o + 3] = arc; raw[o + 4] = tq; n++;
    if (_a.y >= 0 && _b.y < 0 && nc < 16) cross[nc++] = tq;   // (going back in time) the path came up through the lake surface here
    dt = clamp(.55 * dt / d, .006, .05); _a.copy(_b);
  }
  if (arc < LT + 3) {
    if (n >= 2) _c.set(raw[n * 5 - 5] - raw[n * 5 - 10], raw[n * 5 - 4] - raw[n * 5 - 9], raw[n * 5 - 3] - raw[n * 5 - 8]).normalize(); else { _c.copy(Dg.fwd).multiplyScalar(-1); if (_c.lengthSq() < .5) _c.set(0, 0, -1); }
    while (arc < LT + 3 && n < MAXR) { _a.addScaledVector(_c, .6); arc += .6; tq -= .02; const o = n * 5; raw[o] = _a.x; raw[o + 1] = _a.y; raw[o + 2] = _a.z; raw[o + 3] = arc; raw[o + 4] = tq; n++; }
  }
  // 2. resample at uniform arc length
  const B = SP.B, P = SP.P, X = SP.X, Y = SP.Y, Z = SP.Z, tau = SP.tau;
  for (let i = 0, j = 0; i < NS; i++) {
    const s = i * DS; while (j < n - 2 && raw[(j + 1) * 5 + 3] < s) j++;
    const o = j * 5, w = sat((s - raw[o + 3]) / Math.max(1e-5, raw[o + 8] - raw[o + 3]));
    B[i * 3] = lerp(raw[o], raw[o + 5], w); B[i * 3 + 1] = lerp(raw[o + 1], raw[o + 6], w); B[i * 3 + 2] = lerp(raw[o + 2], raw[o + 7], w); tau[i] = lerp(raw[o + 4], raw[o + 9], w);
  }
  // 3. how much room there is for the body's own waves: none inside or beside rock (the Sky Window), less in tight turns of the path
  //    (helix, coil round the pagoda), none right under the camera
  const Wd = K.world; if (!BLD.ready && K.arch && K.arch.keepOut) { BLD.ready = true; for (const b of K.arch.keepOut) if (b.r >= 3.5) BLD.push(b); }   // buildings big enough to matter
  for (let c = 0; c < NCO; c++) { const i = Math.min(NS - 1, c * CS), x = B[i * 3], y = B[i * 3 + 1], z = B[i * 3 + 2];
    let v = (y < -30 || i * DS > L + 12) ? 1 : Wd.inSpire(x, y, z, 6.5) ? 0 : Wd.inSpire(x, y, z, 14) ? .45 : 1;
    if (v > 0 && y > 0) for (let k = 0; k < BLD.length; k++) { const b = BLD[k]; if (y < b.y0 - 8 || y > b.y1 + 10) continue; const d = Math.hypot(x - b.x, z - b.z) - b.r; if (d < 5) { v = 0; break; } if (d < 13) v = Math.min(v, .45); }
    clrC[c] = v; }
  for (let pass = 0; pass < 4; pass++) { for (let c = 0; c < NCO; c++) clrT[c] = .25 * clrC[Math.max(0, c - 1)] + .5 * clrC[c] + .25 * clrC[Math.min(NCO - 1, c + 1)]; clrC.set(clrT); }
  const cam = F.cam.pos, imp = K.film.T && K.film.T.impact, hitK = imp ? sat((t - imp) / .1) * (1 - smooth(imp + .5, imp + 1.8, t)) : 0;
  const v2 = Math.pow(clamp(Dg.speed, 12, 46), 2), W = 6, iw = 1 / Math.pow(W * DS, 2);
  for (let i = 0; i < NS; i++) {
    const s = i * DS, ia = Math.max(0, i - 1), ib = Math.min(NS - 1, i + 1), ic = clamp(i, W, NS - 1 - W);
    g3(B, ia, _a); g3(B, ib, _b); _c.copy(_a).sub(_b).normalize();                     // forward (toward the head)
    g3(B, ic - W, _a); g3(B, ic + W, _b); g3(B, ic, _d); _a.add(_b).addScaledVector(_d, -2).multiplyScalar(iw); const kap = _a.length(); _a.multiplyScalar(v2 * lerp(1, -1.3, smooth(.06, .09, kap)));   // free flight: bank into the turn; wound tightly round something (pagoda, the other dragon): belly inward, sail outward
    _a.addScaledVector(_c, -_a.dot(_c)); _a.y *= .3; _d.copy(UP).multiplyScalar(22).add(_a).normalize();   // banked up
    _e.crossVectors(_d, _c); if (_e.lengthSq() < .02 && i > 0) g3(X, i - 1, _e); _e.normalize();          // left
    _d.crossVectors(_c, _e);                                                                             // up
    // graceful S-curves that travel tailward, and one corkscrew coil in the mid-body
    const cf = i / CS, c0 = cf | 0, room = lerp(clrC[c0], clrC[Math.min(NCO - 1, c0 + 1)], cf - c0); clr[i] = room;
    const dc = Math.hypot(B[i * 3] - cam.x, B[i * 3 + 1] - cam.y, B[i * 3 + 2] - cam.z);
    const amp = cfg.wave * room / (1 + Math.pow(kap * 40, 2)) * smooth(7, 22, dc);
    const A = amp * (4.4 * smooth(5, 45, s) + 1.5 * smooth(TP, L, s));
    let lat = A * Math.sin(TAU / 64 * s - 1.5 * t + cfg.ph), ver = 2.3 * amp * smooth(8, 56, s) * Math.sin(TAU / 88 * s - 1.1 * t + 1.3 + cfg.ph);
    const Hc = cfg.coil / cfg.wave * amp * Math.exp(-Math.pow((s - L * cfg.coilAt) / (L * .12), 2)), pc = TAU / 42 * s - .9 * t + cfg.ph;
    lat += Hc * Math.cos(pc); ver += Hc * Math.sin(pc);
    if (hitK > 0) { const w = hitK * room * smooth(2, 30, s), ph = TAU / 38 * s - 11 * (t - imp) + cfg.ph; lat += 6.5 * w * Math.sin(ph); ver += 4.5 * w * Math.cos(ph * 1.3); }   // the collision: a whip runs down the body
    g3(B, i, _a).addScaledVector(_e, lat).addScaledVector(_d, ver); s3(Pd, i, _a); s3(Yd, i, _d); taud[i] = tau[i]; s3(X, i, _e);
    if (i) { arcd[i] = arcd[i - 1] + Math.hypot(Pd[i * 3] - Pd[i * 3 - 3], Pd[i * 3 + 1] - Pd[i * 3 - 2], Pd[i * 3 + 2] - Pd[i * 3 - 1]); } else arcd[0] = 0;
  }
  // the waves lengthen the curve: resample so that s is true arc length again (scales never stretch)
  for (let i = 0, j = 0; i < NS; i++) {
    const s = i * DS; while (j < NS - 2 && arcd[j + 1] < s) j++;
    const w = sat((s - arcd[j]) / Math.max(1e-5, arcd[j + 1] - arcd[j])), k = i * 3, o = j * 3;
    P[k] = lerp(Pd[o], Pd[o + 3], w); P[k + 1] = lerp(Pd[o + 1], Pd[o + 4], w); P[k + 2] = lerp(Pd[o + 2], Pd[o + 5], w);
    Y[k] = lerp(Yd[o], Yd[o + 3], w); Y[k + 1] = lerp(Yd[o + 1], Yd[o + 4], w); Y[k + 2] = lerp(Yd[o + 2], Yd[o + 5], w); tau[i] = lerp(taud[j], taud[j + 1], w);
  }
  for (let i = 0; i < NS; i++) {
    const ia = Math.max(0, i - 1), ib = Math.min(NS - 1, i + 1);
    g3(P, ia, _a); g3(P, ib, _b); _c.copy(_a).sub(_b).normalize(); g3(Y, i, _d);
    _e.crossVectors(_d, _c).normalize(); _d.crossVectors(_c, _e);
    if (hitK > 0) { _q2.setFromAxisAngle(_c, hitK * 1.7 * Math.sin(TAU / 95 * i * DS - 5.5 * (t - imp) + cfg.ph)); _e.applyQuaternion(_q2); _d.applyQuaternion(_q2); }   // ... and it tumbles
    s3(X, i, _e); s3(Y, i, _d); s3(Z, i, _c);
    // wet: 1 under water and where this part of the body has just come up through the surface, drying over ~8 s
    let age = 0; if (P[i * 3 + 1] > .4) { age = 99; for (let c = 0; c < nc; c++) if (cross[c] <= tau[i] + .02) { age = tau[i] - cross[c]; break; } }
    wetA[i] = age <= 0 ? 1 : Math.pow(sat(1 - age / 8), 1.4);
  }
  // 4. the head leads with a look of its own: rotate the head (and, fading out, the neck) about the skull joint
  g3(P, 0, _a); g3(Z, 0, _c); g3(X, 0, _e);
  _b.copy(F.cam.pos).sub(_a); const dist = _b.length(); _b.normalize();
  const wl = smooth(.05, .8, _b.dot(_c)) * (1 - smooth(110, 260, dist)) * .7;
  let wo = 0; const Og = cfg.other(F);
  if (Og && Og.vis !== false) { _d.copy(Og.p).sub(_a); const od = _d.length(); _d.normalize(); wo = smooth(.25, .9, _d.dot(_c)) * (1 - smooth(140, 320, od)) * smooth(12, 30, od) * .85; }
  if (wo > 0) _d.multiplyScalar(wo).addScaledVector(_c, 1 - wo).normalize().lerp(_b, wl * (1 - wo)).normalize(); else _d.copy(_c).lerp(_b, wl).normalize();
  // breath: head and neck swing round to aim along `aim` (unless it is just "straight ahead")
  let aimW = 0; const br = sat(Dg.breath || 0);
  if (br > 0 && Dg.aim) { _b.copy(Dg.p).addScaledVector(Dg.fwd, 60).sub(Dg.aim); if (_b.lengthSq() > 4) { _b.copy(Dg.aim).sub(_a); if (_b.lengthSq() > 9) { aimW = smooth(0, .5, br); _b.normalize();
    if (_b.dot(_c) < -.2) { _b.addScaledVector(_c, -_b.dot(_c) - .2).normalize(); }                         // never crane further back than ~100 degrees
    _d.lerp(_b, aimW).normalize(); } } }
  SPa.aimW = aimW;
  _q.setFromUnitVectors(_c, _d);
  const gape = Math.max(Dg.jaw, br * .95) * .62;
  const nod = -(.07 * Dg.roar + .05 * Dg.jaw) + .025 * Math.sin(t * 1.7) * (1 - aimW) - aimW * gape * .5, yaw = .05 * Math.sin(t * 1.1 + 1.) * (1 - aimW);
  _q2.setFromAxisAngle(_e, nod); _q.multiply(_q2); g3(Y, 0, _d); _q2.setFromAxisAngle(_d, yaw); _q.multiply(_q2);
  _b.copy(UP).addScaledVector(_c, -_c.y).normalize(); const roll = Math.atan2(_b.dot(_e), _b.dot(_d));      // un-bank the head by 65 %
  _q2.setFromAxisAngle(_c, -roll * .65); _q.premultiply(_q2);
  const SN = lerp(9, 27, aimW);
  for (let i = 0; i * DS < SN; i++) {
    const w = Math.pow(1 - i * DS / SN, 2); _qi.identity().slerp(_q, w);
    g3(P, i, _b).sub(_a).applyQuaternion(_qi).add(_a); s3(P, i, _b);
    g3(X, i, _b).applyQuaternion(_qi); s3(X, i, _b); g3(Y, i, _b).applyQuaternion(_qi); s3(Y, i, _b); g3(Z, i, _b).applyQuaternion(_qi); s3(Z, i, _b);
  }
  // 5. upload
  for (let i = 0; i < NS; i++) {
    const o = i * 4, o1 = (NS + i) * 4, o2 = (2 * NS + i) * 4, k = i * 3;
    spineData[o] = P[k]; spineData[o + 1] = P[k + 1]; spineData[o + 2] = P[k + 2]; spineData[o + 3] = tau[i];
    spineData[o1] = Y[k]; spineData[o1 + 1] = Y[k + 1]; spineData[o1 + 2] = Y[k + 2]; spineData[o1 + 3] = wetA[i];
    spineData[o2] = X[k]; spineData[o2 + 1] = X[k + 1]; spineData[o2 + 2] = X[k + 2];
  }
  spineTex.needsUpdate = true;
}
// position / frame at arc length s (CPU side)
function spineAt(s, out) { const f = clamp(s / DS, 0, NS - 1.001), i = f | 0, w = f - i, P = SP.P, k = i * 3; out.set(lerp(P[k], P[k + 3], w), lerp(P[k + 1], P[k + 4], w), lerp(P[k + 2], P[k + 5], w)); if (s < 0) { g3(SP.Z, 0, _e); out.addScaledVector(_e, -s); } return out; }
const _fx = new V3(), _fy = new V3(), _fz = new V3(), _fp = new V3();
function frameAt(s, m) {
  const f = clamp(s / DS, 0, NS - 1.001), i = f | 0, w = f - i;
  g3(SP.X, i, _fx).lerp(g3(SP.X, i + 1, _fp), w).normalize(); g3(SP.Y, i, _fy).lerp(g3(SP.Y, i + 1, _fp), w); _fz.crossVectors(_fx, _fy).normalize(); _fy.crossVectors(_fz, _fx);
  g3(SP.P, i, _fp).lerp(g3(SP.P, i + 1, _a), w); if (s < 0) _fp.addScaledVector(_fz, -s);
  return m.makeBasis(_fx, _fy, _fz).setPosition(_fp);
}

// ---------------------------------------------------------------- shader plumbing
const SPINE_GLSL = /* glsl */`
uniform sampler2D uSpine; uniform vec4 uSp; uniform vec4 uJaw; uniform vec4 uDrg; uniform vec4 uFx;
vec3 gPos, gNrm; float gWet;
// frame of the body at arc length s (m behind the skull joint): P centre, X left, Y up, Z toward the head
void dSpine(float s, out vec3 P, out vec3 X, out vec3 Y, out vec3 Z){
  float f = clamp(s / uSp.y, 0., 1.) * uSp.x, i0 = min(floor(f), uSp.x - 1.), w = f - i0; int i = int(i0);
  P = mix(texelFetch(uSpine, ivec2(i, 0), 0).xyz, texelFetch(uSpine, ivec2(i + 1, 0), 0).xyz, w);
  vec4 y0 = texelFetch(uSpine, ivec2(i, 1), 0), y1 = texelFetch(uSpine, ivec2(i + 1, 1), 0); Y = mix(y0.xyz, y1.xyz, w); gWet = mix(y0.w, y1.w, w);
  X = normalize(mix(texelFetch(uSpine, ivec2(i, 2), 0).xyz, texelFetch(uSpine, ivec2(i + 1, 2), 0).xyz, w));
  Y = normalize(Y - X * dot(X, Y)); Z = cross(X, Y);
  P -= Z * (s < 0. ? s : max(s - uSp.y, 0.));
}
float dWet(float s){ return texelFetch(uSpine, ivec2(int(clamp(s / uSp.y, 0., 1.) * uSp.x + .5), 1), 0).w; }
void dSkin(vec3 lp, vec3 ln, float s){ vec3 P, X, Y, Z; dSpine(s, P, X, Y, Z); gPos = P + X*lp.x + Y*lp.y + Z*lp.z; gNrm = normalize(X*ln.x + Y*ln.y + Z*ln.z); }
`;
// K.mat whose vertices are placed by GLSL `xform` (must set gPos, gNrm — world space) + a matching shadow-depth material
function skinMat(o) {
  const xform = o.xform, extra = o.vert || '', p = Object.assign({}, o); delete p.xform;
  p.uniforms = Object.assign({}, UD, o.uniforms || {});
  p.vertPars = SPINE_GLSL + (o.vertPars || ''); p.vertNormal = xform + '\nobjectNormal = gNrm;'; p.vert = 'transformed = gPos;\n' + extra;
  const m = K.mat(p), id = 'drgD' + (skinId++);
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  d.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, K.U, p.uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform vec4 uWind; uniform vec4 uEnv; uniform sampler2D uNoiseTex;\n' + K.GLSL.noise + p.vertPars)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + xform + '\ntransformed = gPos;\n');
  };
  d.customProgramCacheKey = () => id; m.userData.depth = d; return m;
}
const addMesh = (g, m, cast = true, recv = true) => { const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.castShadow = cast; me.receiveShadow = recv; if (m.userData.depth) me.customDepthMaterial = m.userData.depth; K.scene.add(me); return me; };

// ---------------------------------------------------------------- body: tube, scales, belly plates
// vertex transform for a patch lying on the body surface: position = (u across, v toward the tail, h out), normal likewise
const PATCH = /* glsl */`
attribute vec4 aA;   // s, theta, body radius, d(radius)/ds
attribute vec4 aB;   // radians per unit u, metres per unit v, metres per unit h, random (+2 = pearl)
varying vec4 vSA; varying vec4 vSB; varying vec3 vTu; varying vec3 vTv;
void dPatch(){
  float dv = position.y * aB.y, s = aA.x + dv; vec3 P, X, Y, Z; dSpine(s, P, X, Y, Z);
  float th = aA.y + position.x * aB.x, r = aA.z + aA.w * dv + position.z * aB.z;
  vec3 rad = X*cos(th) + Y*sin(th), tg = Y*cos(th) - X*sin(th);
  gPos = P + rad * r;
  vec3 n = normalize(tg*normal.x - Z*normal.y + rad*normal.z);
  float far = smoothstep(45., 160., distance(gPos, cameraPosition));     // flatten per-scale normals with distance: no sparkle
  gNrm = normalize(mix(n, rad, far * .8));
  vSA = vec4(s, sin(th), aB.w, gWet); vSB = vec4(position.x, position.y, th, far); vTu = tg; vTv = -Z;
}`;
const PATCHF = 'varying vec4 vSA; varying vec4 vSB; varying vec3 vTu; varying vec3 vTv; uniform vec4 uFx;';
// streaming wet (fresh out of the lake, or rain): darker, mirror-glossy, sheets of water running down the body
const WETF = /* glsl */`
      float wet = max(vSA.w, uEnv.y*.45);
      if(wet > .01){ float run = texture2D(uNoiseTex, vec2(vSB.z*1.1 + vSA.x*.05, vWPos.y*.11 + uTime*.75)).r, run2 = texture2D(uNoiseTex, vec2(vSB.z*3.7, vWPos.y*.4 + uTime*1.6)).a;
        float sheet = wet * smoothstep(.42, .7, run*.7 + run2*.3 + wet*.25);
        c *= mix(1., .58, wet); roughnessFactor = mix(roughnessFactor, .035, wet*.92);
        c = mix(c, c*1.25 + uSkyCol*.05, sheet*.5); roughnessFactor = mix(roughnessFactor, .02, sheet);
        totalEmissiveRadiance += uSunCol * sheet * pow(run2, 6.) * .12; }
`;
// one scale: a small lifted shield (the fragment shader cuts the outline and sculpts the surface)
function scaleGeo() {
  const P = [[0, -.22, 0], [0, .5, .12], [0, 1.05, .17], [0, 1.52, .135], [-.44, -.2, 0], [-.68, .42, .04], [-.52, 1.02, .095], [.44, -.2, 0], [.68, .42, .04], [.52, 1.02, .095]];
  const T = [0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 6, 0, 8, 1, 0, 7, 8, 1, 9, 2, 1, 8, 9, 2, 9, 3];
  const g = new THREE.InstancedBufferGeometry(); attr(g, 'position', P.flat(), 3); attr(g, 'normal', P.map(() => [0, -.1, .995]).flat(), 3);
  attr(g, 'uv', P.map(p => [0, p[1]]).flat(), 2); const idx = []; for (let i = 0; i < T.length; i += 3) idx.push(T[i], T[i + 2], T[i + 1]); g.setIndex(idx); return g;
}
const SCALE_FRAG = /* glsl */`
      float dors = vSA.y, rnd = fract(vSA.z), pearl = step(1.5, vSA.z), u = vSB.x, vv = vSB.y, far = vSB.w;
      // profile of the scale: a shield, round at the root, drawn to a point at the free end
      float Wd = vv > .4 ? .6*(1. - pow((vv - .4)/1.1, 2.)) : .6*sqrt(max(1. - pow((.4 - vv)/.62, 2.), 0.));
      vec2 pq = vec2(abs(u), vv);                                                        // distance to the sides of the shield (the mesh outline): no discard needed
      float e = min(min(dot(pq - vec2(.44, -.2), vec2(-.9326, .3610)), dot(pq - vec2(.68, .42), vec2(-.9662, -.2577))), min(dot(pq - vec2(.52, 1.02), vec2(-.6931, -.7208)), vv + .21));
      // sculpted per-pixel normal: dome, keel, bevelled rim, rolled tip, growth rings
      vec3 rad = normalize(cross(vTv, vTu));
      float q = u / max(Wd, .08), bev = 1. - smoothstep(0., .12, e);
      float rr = length(vec2(u, vv + .1)), gr = sin(rr*30. + rnd*40.) * (1. - smoothstep(.06, .22, fwidth(rr)*30.));
      float tu = q*.5 + sign(u)*bev*1.0 + (u/.07)*exp(-u*u/.005)*.7*(1.-pearl) + gr*.07*q;
      float tv = .5*smoothstep(.85, 1.5, vv) - .3*(1. - smoothstep(-.2, .35, vv)) + gr*.07 + bev*.3*smoothstep(.6, 1.2, vv);
      if(pearl > .5){ tu = u*1.3; tv = (vv - .6)*1.3; }
      vec3 nW = normalize(rad + (normalize(vTu)*tu + normalize(vTv)*tv) * (1. - far*.9));
      normal = normalize(mat3(viewMatrix) * nW);
      float n1 = texture2D(uNoiseTex, vec2(vSA.x*.011, vSB.z*.16)).r, n2 = texture2D(uNoiseTex, vec2(vSA.x*.045 + .3, vSB.z*.5)).a;
      float ndv = clamp(dot(nW, kV), 0., 1.);
      // thin-film colour: azure face-on -> jade -> violet at grazing angles; film thickness varies per scale and along the body
      float x = ndv - (rnd - .5)*.2 - (n1 - .5)*.35;
      vec3 azure = ${v3(pal.scA)}, deep = ${v3(pal.scD)}, jade = ${v3(pal.film1)}, viol = ${v3(pal.film2)}, turq = ${v3(pal.scB)};
      vec3 c = mix(azure, turq, smoothstep(.25, -.7, dors + (n1 - .5)*.7));               // flanks go turquoise
      c = mix(c, deep, smoothstep(.45, 1., dors + (n2 - .5)*.5)*.65);                     // dark saddle along the back
      c = mix(c, deep, smoothstep(.52,.6, n2) * smoothstep(-.3,.5,dors) * .55);           // broken dark bands
      c = mix(c, jade, smoothstep(.8, .42, x)*${pal.film[0].toFixed(2)}); c = mix(c, viol, smoothstep(.34, .06, x)*${pal.film[1].toFixed(2)});
      c = mix(c, ${v3(pal.scBelly)}, smoothstep(-.62,-.82,dors)*.8);                         // toward the belly
      c *= .72 + .56*fract(rnd*7.31);
      float rim = smoothstep(0., .3, e);
      c *= mix(.25, 1., rim) * mix(.35, 1., smoothstep(-.1, .75, vv));                     // dark edges, occluded root
      c *= .88 + .12*gr;
      float au = (1. - smoothstep(.022, .05, e)) * (1. - far) * smoothstep(.1, .4, vv);    // fine gold edging
      roughnessFactor = mix(.4, ${pal.scRough.toFixed(2)}, rim) + .05*(gr*.5+.5); metalnessFactor = ${pal.scMetal.toFixed(2)};
      c = mix(c, ${v3(pal.edge)}, au); roughnessFactor = mix(roughnessFactor, .28, au); metalnessFactor = mix(metalnessFactor, 1., au);
      // pearls: nacre that glows softly, pulsing down the body
      vec3 nac = ${v3(pal.pearl)} + .1*cos(6.2832*(ndv*1.2 + rnd + vec3(0.,.33,.67)));
      c = mix(c, nac*mix(.45,1.,smoothstep(0.,.15,e)), pearl); roughnessFactor = mix(roughnessFactor, .12, pearl); metalnessFactor = mix(metalnessFactor, 0., pearl);
      totalEmissiveRadiance += pearl * smoothstep(0.,.3,e) * ${v3(pal.pearlGlow)} * (.7 + .5*sin(uTime*2.2 - vSA.x*.3));
      totalEmissiveRadiance += ${v3(pal.breath)} * uFx.x * exp(-vSA.x/9.) * (1. - smoothstep(-.1, .45, vv)) * smoothstep(.25, -.7, dors) * 2.2;   // the breath lights the throat from inside
${WETF}      diffuseColor.rgb = c;`;
// the same scale laid rigidly on a sculpt (head): aA = position in the frame at aT.w, size; aB = normal, random; aT = axis toward the free end, s
const PATCHR = /* glsl */`
attribute vec4 aA; attribute vec4 aB; attribute vec4 aT;
varying vec4 vSA; varying vec4 vSB; varying vec3 vTu; varying vec3 vTv;
void dPatchR(){
  vec3 P, X, Y, Z; dSpine(0., P, X, Y, Z);
  vec3 n = aB.xyz, tv = aT.xyz, bp = aA.xyz;
  if(aT.w > .5){ bp.yz -= uJaw.xy; bp.yz = vec2(bp.y*uJaw.w - bp.z*uJaw.z, bp.y*uJaw.z + bp.z*uJaw.w) + uJaw.xy;
    n.yz = vec2(n.y*uJaw.w - n.z*uJaw.z, n.y*uJaw.z + n.z*uJaw.w); tv.yz = vec2(tv.y*uJaw.w - tv.z*uJaw.z, tv.y*uJaw.z + tv.z*uJaw.w); }
  vec3 tu = cross(n, tv);
  vec3 lp = bp + (tu*position.x + tv*position.y + n*position.z*.6) * aA.w;
  gPos = P + X*lp.x + Y*lp.y + Z*lp.z;
  float far = smoothstep(45., 160., distance(gPos, cameraPosition));
  gNrm = normalize(X*n.x + Y*n.y + Z*n.z);
  vSA = vec4(30. - lp.z*3., n.y*.9 + .1, aB.w, gWet); vSB = vec4(position.x, position.y, lp.x*.8, far);
  vTu = X*tu.x + Y*tu.y + Z*tu.z; vTv = X*tv.x + Y*tv.y + Z*tv.z;
}`;
function buildBody(D) {
  // --- under-body tube (casts the shadows; hidden under scales and plates)
  { const NR = 300, NC = 24, pos = [], nrm = [], as = [], idx = [];
    for (let i = 0; i <= NR; i++) { const s = Math.pow(i / NR, 1.) * L, r = radius(s) * (i === NR ? .02 : 1) - .03; for (let j = 0; j <= NC; j++) { const th = j / NC * TAU; pos.push(Math.cos(th) * r, Math.sin(th) * r, 0); nrm.push(Math.cos(th), Math.sin(th), 0); as.push(s); } }
    for (let i = 0; i < NR; i++) for (let j = 0; j < NC; j++) { const a = i * (NC + 1) + j, b = a + 1, c = a + NC + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); attr(g, 'position', pos, 3); attr(g, 'normal', nrm, 3); attr(g, 'aS', as, 1); g.setIndex(idx);
    D.tube = addMesh(g, skinMat({ color: 0xffffff, roughness: .5, metalness: .1, vertPars: 'attribute float aS; varying vec3 vTb;', xform: 'dSkin(position, normal, aS); vTb = vec3(aS, normal.y, atan(normal.y, normal.x));', fragPars: 'varying vec3 vTb; uniform vec4 uDrg;', frag: /* glsl */`
      // close up this is the dark skin between the scales; far away (scales switched off) it carries the body colours itself
      float dors = vTb.y, n1 = texture2D(uNoiseTex, vec2(vTb.x*.011, vTb.z*.16)).r, n2 = texture2D(uNoiseTex, vec2(vTb.x*.045 + .3, vTb.z*.5)).a;
      vec3 c = mix(${v3(pal.scA)}, ${v3(pal.scB)}, smoothstep(.25, -.7, dors + (n1 - .5)*.7));
      c = mix(c, ${v3(pal.scD)}, smoothstep(.45, 1., dors + (n2 - .5)*.5)*.65); c = mix(c, ${v3(pal.scBelly)}, smoothstep(-.62,-.82,dors)*.8);
      c = mix(c, ${v3(pal.plB)}*.8, smoothstep(-.74, -.8, dors)); c *= .75 + .3*n2;
      diffuseColor.rgb = mix(${v3(pal.scD)}*.25, c, uDrg.z); roughnessFactor = mix(.6, .32, uDrg.z); metalnessFactor = mix(.1, ${Math.min(pal.scMetal, .35).toFixed(2)}, uDrg.z);` })); }
  // --- scales: one small shield, instanced in staggered overlapping rows
  { const g = scaleGeo();
    const aA = [], aB = [], rnd = K.rng(501); let s = .15, row = 0;
    while (s < L - 1.2) {
      const r = radius(s), sl = (radius(s + .2) - radius(s - .2)) / .4; const NA = s < SF + 2 ? 56 : 42; let w = TAU * r / NA, skip = 1; while (w < .15) { w *= 2; skip *= 2; }   // finer rows on the neck; the seam sits at the shoulder
      let jL = -1, jR = -1, bL = 9, bR = 9; for (let j = 0; j < NA; j += skip) { const th = (j + (row & 1) * .5 * skip) / NA * TAU, e = Math.abs(Math.sin(th) + .1); if (Math.cos(th) > 0) { if (e < bL) { bL = e; jL = j; } } else if (e < bR) { bR = e; jR = j; } }
      for (let j = 0; j < NA; j += skip) {
        const th = (j + (row & 1) * .5 * skip) / NA * TAU, dv = Math.abs(((th - 1.5 * PI + 3 * PI) % TAU) - PI);
        if (dv < BELLY - .04) continue;
        const edge = sat((dv - BELLY) / .25), sz = (1.1 + .1 * rnd()) * (.8 + .2 * edge);
        // pearls: a line of luminous nacre scales along each flank, a larger one every few metres
        const fl = (j === jL || j === jR) && skip === 1 && s > 5 && s < L - 16, big = fl && (row % 12 === 0), pearl = fl && (row % 12 === 0 || row % 4 === 2);
        const k = big ? 1.05 : pearl ? .62 : 1;
        aA.push(s + (rnd() - .5) * .08 * w, th + (rnd() - .5) * .1 * w / r, r + (pearl ? .02 * k : 0), sl); aB.push(w * sz * k / r, w * sz * k, w * sz * k, rnd() * .999 + (pearl ? 2 : 0));
      }
      s += .55 * w; row++;
    }
    iattr(g, 'aA', aA, 4); iattr(g, 'aB', aB, 4); g.instanceCount = aA.length / 4; D.nScales = g.instanceCount;
    D.scales = addMesh(g, skinMat({ color: 0xffffff, roughness: .3, metalness: .2, envMapIntensity: 1.5, vertPars: PATCH, xform: 'dPatch();', fragPars: PATCHF, frag: SCALE_FRAG }), false, true); }
  // --- belly plates: broad transverse plates, each overlapping the next
  { const NU = 18, NV = 5, pos = [], nrm = [], uv = [], idx = [], LEN = .62;          // local: u -1..1 across, v 0..1 along; h in body radii
    const hf = (u, v) => { const e = 1 - Math.pow(Math.abs(u), 5); return (.085 * Math.pow(v, .8) - .06 * Math.pow(Math.max(0, v - .82) / .18, 2)) * e + .03 * e * (1 - u * u) - .015 - .05 * (1 - e); };
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
      const u = i / NU * 2 - 1, vv = [0, .3, .6, .82, .93, 1][j], h = hf(u, vv);
      const e = .01, du = (hf(u + e, vv) - hf(u - e, vv)) / (2 * e) / (BELLY + .08), dv = (hf(u, vv + e) - hf(u, vv - e)) / (2 * e) / LEN, l = Math.hypot(du, dv, 1);
      pos.push(u, vv, h); nrm.push(-du / l, -dv / l, 1 / l); uv.push(u, vv);
    }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.InstancedBufferGeometry(); attr(g, 'position', pos, 3); attr(g, 'normal', nrm, 3); attr(g, 'uv', uv, 2); g.setIndex(idx);
    const aA = [], aB = [], rnd = K.rng(502); let s = -.3;
    while (s < L - .6) { const r = radius(Math.max(s, 0)), sl = (radius(s + .2) - radius(s - .2)) / .4, sp = Math.max(.42 * r, .1); aA.push(s, 1.5 * PI, r, sl); aB.push(BELLY + .08, sp / .42 * LEN, r, rnd() * .999); s += sp; }
    iattr(g, 'aA', aA, 4); iattr(g, 'aB', aB, 4); g.instanceCount = aA.length / 4;
    D.plates = addMesh(g, skinMat({ color: 0xffffff, roughness: .34, metalness: .1, envMapIntensity: 1.1, vertPars: PATCH, xform: 'dPatch();', fragPars: PATCHF, frag: /* glsl */`
      float u = vSB.x, vv = vSB.y, rnd = vSA.z, far = vSB.w;
      float g1 = texture2D(uNoiseTex, vec2(u*.6 + rnd*7., vv*.5 + rnd)).a, g2 = texture2D(uNoiseTex, vec2(u*2.4 + rnd*3., vSA.x*.5)).r, g3 = texture2D(uNoiseTex, vec2(u*7., vv*1.5 + rnd*5.)).a;
      // growth ridges parallel to the free edge (they bow with the plate), a shallow keel, fine cross-hatching
      float w = vv + .05*u*u + (g1 - .5)*.03, ridge = (.5 + .5*cos(w*69.)) * (1. - smoothstep(.05, .2, fwidth(w)*11.));
      float keel = exp(-u*u*60.) + .5*exp(-pow(abs(u) - .5, 2.)*90.);
      float hgt = ridge*.007 + keel*.02*smoothstep(.1,.5,vv) + g3*.004;
      normal = kBump(-vViewPosition, normal, hgt * 1.6 * (1. - far), 1.);
      vec3 c = mix(${v3(pal.plA)}, ${v3(pal.plB)}, smoothstep(.05, .9, vv));         // ivory-gold, paler toward the free edge
      c = mix(c, vec3(.42,.2,.05), (1. - smoothstep(0., .28, vv))*.8);                       // amber shadow where it tucks under the plate ahead
      c *= .78 + .3*g1 + .14*ridge; c = mix(c, c*vec3(1.08,.9,.7), g2*.5);
      c = mix(c, ${v3(pal.plEdge)}, smoothstep(.66, .97, abs(u)));                           // jade where the plates run under the scales
      float lip = smoothstep(.9, .97, vv);
      c = mix(c, vec3(1.,.66,.2), lip*.75);                                                  // gilded lip
      roughnessFactor = mix(.34 - .14*ridge + .2*g2*(1. - vv), .25, lip); metalnessFactor = .08 + .75*lip;
      totalEmissiveRadiance += ${v3(pal.breath)} * uFx.x * exp(-max(vSA.x, 0.)/11.) * ((1. - smoothstep(0., .5, vv))*3.2 + .4) * (.65 + .35*texture2D(uNoiseTex, vec2(vSA.x*.1 - uTime*.7, u*.3)).r);   // chest and throat glow between the plates
${WETF}      diffuseColor.rgb = c;` }), false, true); }
}


// ---------------------------------------------------------------- baked textures
function bakeTextures(D) {
  if (TEXC) { D.tex = TEXC; return; }
  D.tex = TEXC = {};
  // scutes: tileable cells. r = height (domed plates), g = crevice mask (0 in the grooves), b = per-plate random, a = fine grain
  D.tex.scute = K.bake(1024, 1024, /* glsl */`
    vec4 bake(vec2 uv){ const float PER = 14.; vec2 p = uv*PER, n = floor(p), f = fract(p); float d1 = 8., d2 = 8.; vec2 id = vec2(0.);
      for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g = vec2(i,j), c = mod(n+g, PER), o = kHash22(c)*.72+.14, r = g+o-f; float d = dot(r,r); if(d<d1){ d2=d1; d1=d; id=c; } else if(d<d2) d2=d; }
      d1 = sqrt(d1); d2 = sqrt(d2); float e = d2 - d1;
      float dome = smoothstep(0., .3, e), rnd = kHash12(id + 3.7);
      float fine = kNoise(uv*PER*9.)*.6 + kNoise(uv*PER*23.)*.4;
      float h = pow(dome, .7) * (.72 + .28*rnd) + (1. - d1)*.12*dome + fine*.05*dome;
      return vec4(h, smoothstep(0., .14, e), rnd, fine); }`);
  // hair: fibres running along v. r = fibre shade, g = fraying mask, b = fibre tilt
  D.tex.hair = K.bake(1024, 256, /* glsl */`
    vec4 bake(vec2 uv){ const float NF = 110.; float x = uv.x*NF, c0 = floor(x), al = 0., sh = .5, id = .5;
      for(int i=-1;i<=1;i++){ float c = mod(c0 + float(i), NF), h1 = kHash11(c*1.7 + .3), h2 = kHash11(c*3.1 + 7.), h3 = kHash11(c*5.3 + 2.);
        float cen = c0 + float(i) + .5 + (h1 - .5)*.7 + sin(uv.y*6.2832*(1. + h2*2.) + h3*6.)*.16;
        float hw = .2 + .2*h2, len = .5 + .5*sqrt(h3);
        float a = smoothstep(hw, hw*.4, abs(x - cen)) * smoothstep(len, len - .05, uv.y);
        if(a > al){ al = a; sh = .45 + .55*h1; id = h3; } }
      return vec4(sh, al, id, 1.); }`, { mips: true });
  D.tex.hair.wrapT = THREE.ClampToEdgeWrapping;
}

// ---------------------------------------------------------------- fins: spines with membranes between them
// A fin is built in a plane: p, q in-plane (metres), w out of plane. Vertices: pos (p,q,w), nrm, col, fin (ribU, rho, kind 0 membrane / 1 spine, sway amplitude).
const newFin = () => ({ p: [], n: [], c: [], f: [], i: [] });
const GOLD = pal.spineA, IVORY = pal.spineB;
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (st, t) => { for (let i = 1; i < st.length; i++) if (t <= st[i][0]) return mix3(st[i - 1][1], st[i][1], sat((t - st[i - 1][0]) / (st[i][0] - st[i - 1][0]))); return st[st.length - 1][1]; };
// spine sp = { p, q, dp, dq (unit direction), len, rb (base radius), bend }: point at fraction f
const spPt = (sp, f, o) => { const b = sp.bend * f * f * sp.len; o[0] = sp.p + sp.dp * sp.len * f - sp.dq * b; o[1] = sp.q + sp.dq * sp.len * f + sp.dp * b; return o; };
function finSpine(F, sp, ribU, sway) {
  const NR = 6, NC = 5, v0 = F.p.length / 3, o = [0, 0];
  for (let k = 0; k <= NR; k++) { const f = k / NR, rr = sp.rb * (1 - .93 * Math.pow(f, .8)); spPt(sp, f, o);
    for (let a = 0; a < NC; a++) { const an = a / NC * TAU, ca = Math.cos(an), sa = Math.sin(an);
      F.p.push(o[0] - sp.dq * ca * rr, o[1] + sp.dp * ca * rr, sa * rr * .8); F.n.push(-sp.dq * ca, sp.dp * ca, sa); F.c.push(...mix3(GOLD, IVORY, Math.pow(f, 1.5))); F.f.push(ribU, f, 1, sway * f * f * sp.len); } }
  for (let k = 0; k < NR; k++) for (let a = 0; a < NC; a++) { const A = v0 + k * NC + a, B = v0 + k * NC + (a + 1) % NC, C = A + NC, Dd = B + NC; F.i.push(A, B, C, B, Dd, C); }
}
function finWeb(F, A, B, ribU, sway, colors, r0 = 0, scal = .3, NA2 = 5, NR = 6) {
  const v0 = F.p.length / 3, a0 = [0, 0], b0 = [0, 0];
  for (let k = 0; k <= NR; k++) for (let j = 0; j <= NA2; j++) { const a = j / NA2, top = 1 - scal * Math.sin(PI * a) - .04, f = lerp(r0, top, k / NR); spPt(A, f, a0); spPt(B, f, b0);
    F.p.push(lerp(a0[0], b0[0], a), lerp(a0[1], b0[1], a), 0); F.n.push(0, 0, 1); F.c.push(...ramp(colors, f)); F.f.push(ribU + a, f, 0, sway * f * f * lerp(A.len, B.len, a)); }
  for (let k = 0; k < NR; k++) for (let j = 0; j < NA2; j++) { const a = v0 + k * (NA2 + 1) + j, b = a + 1, c = a + NA2 + 1, d = c + 1; F.i.push(a, b, c, b, d, c); }
}
const SAIL = pal.sail;
const FINFRAG = /* glsl */`
  float ribU = vFin.x, rho = vFin.y, spn = vFin.z;
  float rays = abs(fract(ribU*7. + rho*.6*sin(ribU*3.)) - .5)*2., ray = smoothstep(.72, .98, rays) * (1. - spn);
  float nz = texture2D(uNoiseTex, vec2(ribU*.37, rho*.9)).r, n2 = texture2D(uNoiseTex, vec2(ribU*2.3, rho*3.1)).a;
  vec3 c = diffuseColor.rgb; c *= .8 + .4*nz; c = mix(c, c*.4, ray*.7);
  c = mix(c, c*vec3(.5,.7,1.), smoothstep(.55,.7,n2)*(1.-spn)*.5);                       // darker blue blotches in the web
  float webEdge = (1. - spn) * smoothstep(.93, 1., rho);
  normal = normalize(normal + (rays - .5) * .35 * (1. - spn) * normalize(cross(normal, vec3(.3,.9,.2))));
  roughnessFactor = mix(.38, .3, spn) + .2*nz; metalnessFactor = mix(.05, .45, spn);
  float thin = mix(1., .25, ray) * (1. - spn) * (.55 + .45*rho);
  totalEmissiveRadiance += c * uSunCol * kTrans(kN, kV) * thin * .9;                     // the sun through the membrane; ribs stay dark
  diffuseColor.rgb = c;`;
const finMatOpts = () => ({ color: 0xffffff, vertexColors: true, side: THREE.DoubleSide, roughness: .4, metalness: .05, fragPars: 'varying vec4 vFin;', frag: FINFRAG });
// skinned fin: p runs toward the tail (arc length), q = height above the spine axis, w = to the left
function finGeoSkinned(F, s0) {
  const n = F.p.length / 3, pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), as = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos[i * 3] = F.p[i * 3 + 2]; pos[i * 3 + 1] = F.p[i * 3 + 1]; as[i] = s0 + F.p[i * 3]; nrm[i * 3] = F.n[i * 3 + 2]; nrm[i * 3 + 1] = F.n[i * 3 + 1]; nrm[i * 3 + 2] = -F.n[i * 3]; }
  const g = new THREE.BufferGeometry(); attr(g, 'position', pos, 3); attr(g, 'normal', nrm, 3); attr(g, 'color', F.c, 3); attr(g, 'aFin', F.f, 4); attr(g, 'aS', as, 1); g.setIndex(F.i); return g;
}
function buildCrest(D) {
  const F = newFin(), rnd = K.rng(503), sp = []; let s = 2.2, j = 0;
  while (s < L - 4) { const r = radius(s), H = cfg.sail * r * (1.2 - .3 * smooth(8, 40, s) + .5 * smooth(TP, L * .945, s)) * smooth(1.2, 9, s) * (j % 2 ? .7 : 1) * (.88 + .24 * rnd()) + .12;
    const rk = .62 + .1 * rnd(); sp.push({ p: s, q: r - .1, dp: Math.sin(rk), dq: Math.cos(rk), len: H / Math.cos(rk), rb: .06 + .05 * r, bend: .22 }); s += .4 * r + .2; j++; }
  for (let k = 0; k < sp.length; k++) { finSpine(F, sp[k], k, .13); if (k < sp.length - 1) finWeb(F, sp[k], sp[k + 1], k, .13, SAIL, 0, .34, 4, 5); }
  // tail fan: long spines sweeping back from the last metres of the tail, above and below
  const T = newFin(), s0 = L - 6.5, NT = 13, ts = [];
  for (let k = 0; k < NT; k++) { const a = lerp(-1.25, 1.25, k / (NT - 1)), lobe = 1 - cfg.fork * Math.pow(Math.cos(a * 1.25), 6), len = cfg.tailFan * (7.5 + 1.5 * rnd()) * lobe * (k % 2 ? .82 : 1);
    ts.push({ p: s0 + 3.2 - 2.6 * Math.cos(a) + .2 , q: Math.sin(a) * .25, dp: Math.cos(a * .8), dq: Math.sin(a * .8), len, rb: .09, bend: -.1 * Math.sign(a) }); }
  for (let k = 0; k < NT; k++) { finSpine(T, ts[k], 300 + k, .1); if (k < NT - 1) finWeb(T, ts[k], ts[k + 1], 300 + k, .1, SAIL, .0, .22, 5, 8); }
  const o = finMatOpts();
  o.vertPars = 'attribute float aS; attribute vec4 aFin; varying vec4 vFin;';
  o.xform = /* glsl */`float sw = aFin.w * (sin(uTime*2.4 - aS*.33 + aFin.x*.7) * .9 + sin(uTime*5.3 - aS*.8 + aFin.x*2.1) * .35);
    vec3 lp = position; lp.x += sw; dSkin(lp, normal, aS + abs(aFin.w)*.5); vFin = aFin;`;
  const m = skinMat(o);
  D.crest = addMesh(finGeoSkinned(F, 0), m); D.tailFan = addMesh(finGeoSkinned(T, 0), m);
}

// ---------------------------------------------------------------- sculpting: signed distance fields -> surface nets
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const sdSph = (x, y, z, cx, cy, cz, r) => Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy) + (z - cz) * (z - cz)) - r;
const sdEll = (x, y, z, cx, cy, cz, rx, ry, rz) => { const px = (x - cx) / rx, py = (y - cy) / ry, pz = (z - cz) / rz, k0 = Math.sqrt(px * px + py * py + pz * pz), qx = px / rx, qy = py / ry, qz = pz / rz, k1 = Math.sqrt(qx * qx + qy * qy + qz * qz); return k1 < 1e-9 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1; };
const sdCone = (x, y, z, ax, ay, az, bx, by, bz, ra, rb) => { const px = x - ax, py = y - ay, pz = z - az, dx = bx - ax, dy = by - ay, dz = bz - az, h = sat((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz)), ex = px - dx * h, ey = py - dy * h, ez = pz - dz * h; return Math.sqrt(ex * ex + ey * ey + ez * ez) - (ra + (rb - ra) * h); };
// mesh the zero set of sdf inside a box with cell size h. Returns { pos, nrm, idx } (smooth normals from the field).
function surfNets(sdf, x0, y0, z0, x1, y1, z1, h) {
  const nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, nz = Math.ceil((z1 - z0) / h) + 1, nxy = nx * ny;
  const V = new Float32Array(nxy * nz).fill(1), Bk = 4, th = Bk * h * .866 * 1.7;
  for (let bz = 0; bz < nz; bz += Bk) for (let by = 0; by < ny; by += Bk) for (let bx = 0; bx < nx; bx += Bk) {
    const d = sdf(x0 + (bx + 1.5) * h, y0 + (by + 1.5) * h, z0 + (bz + 1.5) * h); if (d > th) continue;
    const ex = Math.min(bx + Bk, nx), ey = Math.min(by + Bk, ny), ez = Math.min(bz + Bk, nz);
    for (let k = bz; k < ez; k++) for (let j = by; j < ey; j++) for (let i = bx; i < ex; i++) V[i + nx * j + nxy * k] = d < -th ? -1 : sdf(x0 + i * h, y0 + j * h, z0 + k * h);
  }
  const id = new Int32Array(nxy * nz).fill(-1), pos = [], nrm = [], idx = [], c = new Float32Array(8), off = [0, 1, nx, nx + 1, nxy, nxy + 1, nxy + nx, nxy + nx + 1];
  const E = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = i + nx * j + nxy * k; let m = 0; for (let q = 0; q < 8; q++) { c[q] = V[o + off[q]]; if (c[q] < 0) m |= 1 << q; }
    if (m === 0 || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (let e = 0; e < 24; e += 2) { const a = E[e], b = E[e + 1]; if ((c[a] < 0) === (c[b] < 0)) continue; const t = c[a] / (c[a] - c[b]);
      sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; sz += ((a >> 2) & 1) + (((b >> 2) & 1) - ((a >> 2) & 1)) * t; n++; }
    sx /= n; sy /= n; sz /= n;
    // gradient: trilinear derivative of the corner values
    let gx = ((c[1] - c[0]) * (1 - sy) + (c[3] - c[2]) * sy) * (1 - sz) + ((c[5] - c[4]) * (1 - sy) + (c[7] - c[6]) * sy) * sz;
    let gy = ((c[2] - c[0]) * (1 - sx) + (c[3] - c[1]) * sx) * (1 - sz) + ((c[6] - c[4]) * (1 - sx) + (c[7] - c[5]) * sx) * sz;
    let gz = ((c[4] - c[0]) * (1 - sx) + (c[5] - c[1]) * sx) * (1 - sy) + ((c[6] - c[2]) * (1 - sx) + (c[7] - c[3]) * sx) * sy;
    const gl = Math.hypot(gx, gy, gz) || 1; id[o] = pos.length / 3; pos.push(x0 + (i + sx) * h, y0 + (j + sy) * h, z0 + (k + sz) * h); nrm.push(gx / gl, gy / gl, gz / gl);
  }
  const st = [1, nx, nxy];
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = i + nx * j + nxy * k, v0 = V[o];
    for (let a = 0; a < 3; a++) { const v1 = V[o + st[a]]; if ((v0 < 0) === (v1 < 0)) continue; const b = st[(a + 1) % 3], cc = st[(a + 2) % 3];
      const A = id[o], B = id[o - b], C = id[o - b - cc], Dd = id[o - cc]; if (A < 0 || B < 0 || C < 0 || Dd < 0) continue;
      if (v0 < 0) idx.push(A, B, C, A, C, Dd); else idx.push(A, C, B, A, Dd, C); }
  }
  // smooth the normals a little (average over the faces' vertices) — hides the grid
  return { pos: new Float32Array(pos), nrm: new Float32Array(nrm), idx };
}
const netGeo = (n, extra) => { const g = new THREE.BufferGeometry(); attr(g, 'position', n.pos, 3); attr(g, 'normal', n.nrm, 3); g.setIndex(n.idx); for (const k in extra || {}) attr(g, k, extra[k][0], extra[k][1]); return g; };
// tapered tube along a smooth curve through pts
function tubeGeo(pts, rad, segs, sides, colFn) {
  const cv = new THREE.CatmullRomCurve3(pts.map(p => new V3(p[0], p[1], p[2])), false, 'centripetal'), P = cv.getSpacedPoints(segs);
  const pos = [], nrm = [], uv = [], col = [], idx = [], T = new V3(), N = new V3(), B = new V3();
  for (let i = 0; i <= segs; i++) {
    T.copy(P[Math.min(segs, i + 1)]).sub(P[Math.max(0, i - 1)]).normalize();
    if (i === 0) { N.set(0, 1, 0); if (Math.abs(T.y) > .9) N.set(1, 0, 0); } N.addScaledVector(T, -N.dot(T)).normalize(); B.crossVectors(T, N);
    const t = i / segs, r = rad(t), c = colFn ? colFn(t) : null;
    for (let a = 0; a <= sides; a++) { const an = a / sides * TAU, ca = Math.cos(an), sa = Math.sin(an), nx = N.x * ca + B.x * sa, ny = N.y * ca + B.y * sa, nz = N.z * ca + B.z * sa;
      pos.push(P[i].x + nx * r, P[i].y + ny * r, P[i].z + nz * r); nrm.push(nx, ny, nz); uv.push(t, a / sides); if (c) col.push(c[0], c[1], c[2]); }
  }
  for (let i = 0; i < segs; i++) for (let a = 0; a < sides; a++) { const A = i * (sides + 1) + a, Bq = A + 1, C = A + sides + 1, Dd = C + 1; idx.push(A, Bq, C, Bq, Dd, C); }
  const g = new THREE.BufferGeometry(); attr(g, 'position', pos, 3); attr(g, 'normal', nrm, 3); attr(g, 'uv', uv, 2); if (colFn) attr(g, 'color', col, 3); g.setIndex(idx); return g;
}

// ---------------------------------------------------------------- head. Local space: +Z muzzle, +Y up, +X left; origin = skull joint. ~10 m long.
const HINGE = [0, -.5, 1.15];
const HK = cfg.muzzle || 1, HN = cfg.narrow || 0, HV = cfg.head || 0;
// the sculpt is built once in a common space; hw() then stretches and narrows the muzzle for this individual (in place, at offset o)
const hw = (q, o = 0) => { const z = q[o + 2]; if (z > 3.4) { q[o] *= 1 - HN * smooth(3.4, 5.6, z); q[o + 2] = 3.4 + (z - 3.4) * HK; } return q; };
const warpNet = (n, hinged) => { if (HK === 1 && !HN) return n; const pos = new Float32Array(n.pos), h = hinged ? HINGE : [0, 0, 0];
  for (let i = 0; i < pos.length; i += 3) { pos[i] += h[0]; pos[i + 1] += h[1]; pos[i + 2] += h[2]; hw(pos, i); pos[i] -= h[0]; pos[i + 1] -= h[1]; pos[i + 2] -= h[2]; } return { pos, nrm: n.nrm, idx: n.idx }; };
const lipY = z => -.55 + .12 * Math.sin(z * 1.7 + .4) * smooth(2.4, 3.4, z) - .2 * smooth(6.6, 8., z) + .3 * (1 - smooth(1.6, 3.2, z)) + .12 * Math.exp(-Math.pow((z - 6.9) / .45, 2));
const EYE = [1.5, .95, 3.05];
function sdUpper(x, y, z) {
  const ax = Math.abs(x);
  let d = sdEll(ax, y, z, 0, .4, .8, 1.95, 1.55, 2.3);                              // cranium
  d = smin(d, sdCone(ax, y, z, 0, .05, 2.4, 0, -.02, 6.9, 1.4, .84), .7);          // long muzzle with a waist
  d = smin(d, sdEll(ax, y, z, 0, .26, 7.5, 1.2, .9, 1.05), .45);                    // heavy nose pad
  d = smin(d, sdEll(ax, y, z, 0, 1.5, 1.8, 1.05, .75, 1.4), .5);                    // forehead dome
  d = smin(d, sdCone(ax, y, z, .4, 1.15, 4.7, 1.3, 1.85, 3.0, .26, .56), .3);       // brow ridges: converge in a frown...
  if (HV) { d = smin(d, sdCone(ax, y, z, 1.3, 1.85, 3.0, 2.05, 1.75, 1.3, .5, .36), .3);  // the rival: sleeker brows that run out into swept-back brow horns, and a horn on the nose
    d = smin(d, sdCone(ax, y, z, 1.8, 1.95, 2.2, 2.7, 2.9, -.5, .36, .06), .22); d = smin(d, sdCone(ax, y, z, 0, 1.1, 6.7, 0, 2.15, 6.0, .32, .05), .18); }
  else d = smin(d, sdCone(ax, y, z, 1.3, 1.85, 3.0, 2.15, 1.8, 1.2, .56, .5), .3);  // ...and flare into bosses over the temples
  d = smin(d, sdCone(ax, y, z, 1.78, .3, 1.9, 1.12, .16, 4.8, .4, .24), .3);        // cheekbone under the eye
  d = smin(d, sdEll(ax, y, z, 1.5, -.1, 1.4, .85, 1.05, 1.5), .45);                 // cheeks
  d = smin(d, sdEll(ax, y, z, 1.55, .7, -.35, .8, 1.15, .9), .5);                   // flare at the back of the skull
  d = smin(d, sdCone(ax, y, z, 0, 1.0, 4.2, 0, .98, 6.8, .46, .4), .35);            // nasal ridge
  for (let k = 0; k < 4; k++) d = smin(d, sdSph(ax, y, z, 0, 1.42 - .06 * k, 4.5 + .74 * k, .3 - .03 * k), .16);   // knobs down the bridge
  if (!HV) for (let k = 0; k < 3; k++) d = smin(d, sdCone(ax, y, z, 0, 2.05 - .1 * k, 1.5 - .95 * k, 0, 2.55 - .2 * k, 1.0 - .95 * k, .3, .1), .2);   // sagittal crest of short horns
  d = smin(d, sdEll(ax, y, z, .6, .78, 7.75, .46, .38, .6), .2);                   // nostril wings
  d = smin(d, sdEll(ax, y, z, .82, -.3, 6.5, .52, .52, 1.6), .3);                   // flews
  d = smin(d, sdCone(ax, y, z, 0, 0, .8, 0, 0, -1.7, 1.76, 1.72), .5);              // neck stub
  d = smin(d, sdCone(ax, y, z, .95, 1.6, 1.25, 1.1, 2.15, 1.0, .5, .44), .25);      // antler pedicles
  // snarl wrinkles over the nose, segmented brows
  d -= .045 * smooth(4.9, 5.4, z) * smooth(7.3, 6.8, z) * smooth(.2, .7, y) * (.5 + .5 * Math.sin(z * 13. - ax * 2.5));
  d -= .04 * smooth(1.2, 1.5, y) * smooth(.6, 1., ax) * smooth(4.6, 4., z) * (.5 + .5 * Math.sin(z * 9. + ax * 6.));
  d = smax(d, -sdSph(ax, y, z, EYE[0], EYE[1], EYE[2], .66), .12);                  // eye sockets
  d = smax(d, -sdCone(ax, y, z, .58, .84, 7.9, .95, .76, 8.5, .16, .2), .09);      // nostrils
  d = smax(d, -sdCone(ax, y, z, 0, .25, 8.62, 0, -.6, 8.45, .1, .14), .1);          // cleft lip
  d -= .07 * Math.exp(-Math.pow((y - lipY(z) - .1) / .12, 2)) * smooth(1.9, 2.7, z);   // the lip: a roll of thicker skin along the mouth
  d = smax(d, (lipY(z) - y) - 5 * (1 - smooth(1.3, 2.3, z)), .1);                   // the mouth: nothing below the lip line
  d = smax(d, -sdEll(ax, y, z, 0, -.66, 4.6, .8, .55, 3.2), .2);                    // vault of the palate
  return d;
}
function sdJaw(x, y, z) {
  const ax = Math.abs(x);
  let d = sdCone(ax, y, z, .82, -1.05, 1.0, .32, -.95, 7.1, .72, .5);               // the two rami meeting at the chin
  d = smin(d, sdEll(ax, y, z, 0, -1.3, 4.1, 1.0, .4, 3.2), .35);                    // floor of the mouth
  d = smin(d, sdEll(ax, y, z, 0, -1.02, 7.3, .78, .5, .7), .3);                     // chin
  d = smin(d, sdEll(ax, y, z, 1.3, -.95, 1.5, .5, .8, 1.1), .35);                   // angle of the jaw
  d -= .06 * Math.exp(-Math.pow((y - lipY(z) + .16) / .11, 2)) * smooth(1.6, 2.4, z);   // lower lip
  d = smax(d, y - (lipY(z) - .05), .09);
  d = smax(d, -sdEll(ax, y, z, 0, -.62, 4.3, .58, .5, 2.9), .18);                   // trough for the tongue
  return d;
}
function sdTongue(x, y, z) {
  const ax = Math.abs(x); let d = sdCone(ax, y * 1.7, z, 0, -.95 * 1.7, 1.6, 0, -.72 * 1.7, 5.6, .52, .34);
  d = smin(d, sdCone(ax, y * 1.7, z, .0, -.72 * 1.7, 5.5, .22, -.6 * 1.7, 6.7, .3, .1), .15);     // forked tip
  d = smax(d, -sdCone(ax, y, z, 0, -.5, 2., 0, -.38, 6., .08, .06), .12);                          // median groove
  return d * .6;
}
const scanIn = (f, from, to) => { const st = (to - from) / 160; let x = from; for (let i = 0; i < 160 && f(x) > 0; i++) x += st; return x; };   // first solid point coming in from outside
function tooth(geos, bx, by, bz, dx, dy, dz, len, r, cx, cy, cz) {      // curved cone from base b along d, tip bent by c
  const NR = 6, NC = 10, pos = [], nrm = [], col = [], idx = [], D3 = new V3(dx, dy, dz).normalize(), A = new V3(1, 0, 0); if (Math.abs(D3.x) > .8) A.set(0, 0, 1); A.addScaledVector(D3, -A.dot(D3)).normalize(); const Bv = new V3().crossVectors(D3, A);
  for (let k = 0; k <= NR; k++) { const f = k / NR, rr = r * (1 - Math.pow(f, 1.6)) + .004, o = f * len, bend = f * f * len;
    for (let a = 0; a < NC; a++) { const an = a / NC * TAU, ca = Math.cos(an), sa = Math.sin(an), nx = A.x * ca + Bv.x * sa, ny = A.y * ca + Bv.y * sa, nz = A.z * ca + Bv.z * sa;
      pos.push(bx + D3.x * o + cx * bend + nx * rr, by + D3.y * o + cy * bend + ny * rr, bz + D3.z * o + cz * bend + nz * rr); nrm.push(nx + D3.x * .25, ny + D3.y * .25, nz + D3.z * .25);
      const sh = .3 + .5 * smooth(0, .4, f) + .08 * Math.sin(a * 2.4 + bx * 9); col.push(sh, sh * (.8 + .14 * f), sh * (.5 + .32 * f)); } }
  for (let k = 0; k < NR; k++) for (let a = 0; a < NC; a++) { const p = k * NC + a, q = k * NC + (a + 1) % NC; idx.push(p, q, p + NC, q, q + NC, p + NC); }
  const g = new THREE.BufferGeometry(); attr(g, 'position', pos, 3); attr(g, 'normal', nrm, 3); attr(g, 'color', col, 3); g.setIndex(idx); geos.push(g);
}
function finGeoRigid(F, base, e1, e2, flip) {
  const n = F.p.length / 3, pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), pn = new Float32Array(n * 3), e3 = new V3().crossVectors(e1, e2).normalize(); e2 = new V3().crossVectors(e3, e1);
  for (let i = 0; i < n; i++) { const p = F.p[i * 3], q = F.p[i * 3 + 1], w = F.p[i * 3 + 2], a = F.n[i * 3], b = F.n[i * 3 + 1], c = F.n[i * 3 + 2];
    pos[i * 3] = base.x + e1.x * p + e2.x * q + e3.x * w; pos[i * 3 + 1] = base.y + e1.y * p + e2.y * q + e3.y * w; pos[i * 3 + 2] = base.z + e1.z * p + e2.z * q + e3.z * w;
    nrm[i * 3] = e1.x * a + e2.x * b + e3.x * c; nrm[i * 3 + 1] = e1.y * a + e2.y * b + e3.y * c; nrm[i * 3 + 2] = e1.z * a + e2.z * b + e3.z * c; pn[i * 3] = e3.x; pn[i * 3 + 1] = e3.y; pn[i * 3 + 2] = e3.z; }
  const g = new THREE.BufferGeometry(); attr(g, 'position', pos, 3); attr(g, 'normal', nrm, 3); attr(g, 'color', F.c, 3); attr(g, 'aFin', F.f, 4); attr(g, 'aPn', pn, 3);
  const idx = F.i.slice(); if (flip) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } g.setIndex(idx); return g;
}
function buildHead(D) {
  const tex = D.tex;
  const HG = D.headG = new THREE.Group(); HG.matrixAutoUpdate = false; K.scene.add(HG);
  const JG = D.jawG = new THREE.Group(); JG.position.set(HINGE[0], HINGE[1], HINGE[2]); HG.add(JG);
  const add = (parent, g, m) => { const me = new THREE.Mesh(g, m); me.castShadow = me.receiveShadow = true; me.frustumCulled = false; parent.add(me); return me; };
  // ---- skin material (head, jaw, tongue, legs): vertex colours + triplanar scute relief + the same thin-film sheen as the body
  const mkSkin = D.mkSkin = uWet => K.mat({ key: 'drgSkin_' + cfg.name, color: 0xffffff, vertexColors: true, roughness: .35, metalness: .3, envMapIntensity: 1.2,
    uniforms: { uScute: { value: tex.scute }, uGlow: D.uGlow, uWetR: uWet },
    vertPars: 'attribute vec3 aMask; varying vec3 vMask; varying vec3 vON;', vert: 'vMask = aMask; vON = normal;',
    fragPars: 'uniform sampler2D uScute; uniform vec4 uGlow; uniform vec4 uWetR; varying vec3 vMask; varying vec3 vON;',
    frag: /* glsl */`
      vec3 on = normalize(vON); float scl = vMask.x, wet = vMask.y, tile = vMask.z;
      vec4 sc = kTri(uScute, vOPos * tile, on);
      float hgt = sc.r * .045 / tile * .38 * scl;
      // inside the mouth: transverse palate ridges and a wet, pebbled surface
      float rid = sin(vOPos.z * 15. + sin(vOPos.x*3.)*1.2) * .5 + .5; hgt += wet * (.012 * rid + .006 * sc.a);
      normal = kBump(-vViewPosition, normal, hgt, 1.6);
      vec3 c = diffuseColor.rgb;
      c *= mix(1., mix(.3, 1., sc.g) * (.72 + .56*sc.b), scl);
      float ndv = clamp(dot(normalize(vWNrm), kV), 0., 1.);
      c = mix(c, mix(${v3(pal.film1)}, ${v3(pal.film2)}, smoothstep(.4, .05, ndv)), smoothstep(.85, .3, ndv) * .3 * scl * (1. - vMask.y));
      c *= mix(1., .75 + .25*rid, wet);
      roughnessFactor = mix(mix(.5, .3, sc.g) + .15*sc.a, .06 + .1*sc.a, wet); metalnessFactor = .35 * scl * (1. - wet);
      { float ww = max(uWetR.x, uEnv.y*.45) * (1. - wet); c *= mix(1., .6, ww); roughnessFactor = mix(roughnessFactor, .04, ww*.9); }
      diffuseColor.rgb = c;`,
    fragEnd: /* glsl */`
      // the mouth is a cave: no sky reaches it. Then the breath: a cold glow deep in the throat
      float occ = vMask.y * smoothstep(8.2, 3., vOPos.z); gl_FragColor.rgb *= mix(1., .2, occ);
      // wet: a tight sun glint, scattered saliva sparkles, a sheen at grazing angles
      vec3 wn = normalize(vWNrm), rn = reflect(-kV, wn); float sp = texture2D(uNoiseTex, vOPos.xz*1.9 + vOPos.y*.7).a;
      gl_FragColor.rgb += vMask.y * uSunCol * (pow(max(dot(rn, uSunDir), 0.), 120.)*.5 + smoothstep(.6, .78, sp)*pow(max(dot(rn, normalize(uSunDir + vec3(0.,.6,0.))), 0.), 10.)*.1 + pow(1. - max(dot(wn, kV), 0.), 3.)*.025);
      // the breath: a glow deep in the throat
      vec3 gd = vOPos - uGlow.xyz; float gl = exp(-dot(gd, gd) * 1.5) * uGlow.w * vMask.y;
      gl_FragColor.rgb += ${v3(pal.breath)} * gl * 2.;` });
  const skinMatl = D.skinMat = mkSkin(D.uWetH); D.skinF = mkSkin(D.uWetF); D.skinB = mkSkin(D.uWetB);
  // ---- sculpt
  const colorize = (n, fn) => { const N = n.pos.length / 3, col = new Float32Array(N * 3), msk = new Float32Array(N * 3), o = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < N; i++) { fn(n.pos[i * 3], n.pos[i * 3 + 1], n.pos[i * 3 + 2], n.nrm[i * 3], n.nrm[i * 3 + 1], n.nrm[i * 3 + 2], o); col.set([o[0], o[1], o[2]], i * 3); msk.set([o[3], o[4], o[5]], i * 3); }
    return { color: [col, 3], aMask: [msk, 3] }; };
  const AZ = pal.skA, DEEP = pal.skD, TEAL = pal.skB, BELLYC = pal.skBelly, FLESH = [.34, .028, .04], GUM = [.5, .1, .1], NAVY = pal.skLip;
  const skinCol = (x, y, z, nx, ny, nz, o) => {
    const ax = Math.abs(x), n1 = K.fbm2(z * .9 + 7, (y + ax) * .9, 3);
    let c = mix3(TEAL, AZ, smooth(-.4, .7, y + (n1 - .5) * .8)); c = mix3(c, DEEP, smooth(.9, 1.7, y + (n1 - .5)) * .7);
    c = mix3(c, BELLYC, smooth(-.75, -1.25, y + .25 * ny) * smooth(.2, -.5, ny));                        // pale gold underside
    c = mix3(c, pal.skB, smooth(.55, .75, n1) * .5);
    let scl = 1, wet = 0, tile = .42;
    const nose = smooth(7.5, 8.0, z) * smooth(-.35, .0, y) * smooth(1.25, .9, y); c = mix3(c, NAVY, nose * .85); scl *= 1 - nose * .75;
    const lip = lipY(z), lipB = (1 - smooth(.04, .3, Math.abs(y - lip + .02))) * smooth(1.8, 2.6, z); c = mix3(c, NAVY, lipB * .8); scl *= 1 - lipB * .7;
    const eye = 1 - smooth(.62, .95, Math.hypot(ax - EYE[0], y - EYE[1], z - EYE[2])); c = mix3(c, NAVY, eye * .85); scl *= 1 - eye * .5;
    return [c, scl, wet, tile];
  };
  let t0 = performance.now();
  const up = NETC['up' + HV] || (NETC['up' + HV] = surfNets(sdUpper, -3., -1.75, -1.8, 3., 3.2, 8.9, .072));
  const upG = netGeo(warpNet(up), colorize(up, (x, y, z, nx, ny, nz, o) => {
    let [c, scl, wet, tile] = skinCol(x, y, z, nx, ny, nz, o);
    const mw = lerp(1.22, .78, sat((z - 2.4) / 4.5)) + .22 * smooth(6.9, 7.5, z) - .1; const inside = (Math.abs(x) < mw + .1 && y < lipY(z) + .7 && y > -2 && z > .9 && z < 7.95 && (ny < .1 || nz > .4)) ? smooth(.1, -.15, ny - (nz > .4 ? 1 : 0)) * smooth(.9, 1.5, z) * smooth(.75, .45, y - lipY(z)) * smooth(mw + .1, mw - .05, Math.abs(x)) * smooth(7.95, 7.7, z) : 0;
    const deep = (Math.abs(x) < 1.25 && z < 3.2 && z > .3 && y < .3 && y > -1.5) ? smooth(3.2, 2.4, z) * smooth(1.25, 1.05, Math.abs(x)) * smooth(-1.5, -1.3, y) : 0, ins = Math.max(inside, deep);
    if (ins > 0) { c = mix3(c, mix3(FLESH, [.05, .004, .012], smooth(5, 1.6, z)), ins); wet = ins; scl *= 1 - ins; }
    const gum = smooth(-.3, -.7, ny) * smooth(.2, .05, Math.abs(y - lipY(z))) * smooth(1.9, 2.5, z); if (gum > 0) { c = mix3(c, GUM, gum); wet = Math.max(wet, gum * .8); scl *= 1 - gum; }
    o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; o[3] = scl; o[4] = wet; o[5] = tile; }));
  D.skull = add(HG, upG, skinMatl);
  const jw = NETC.jw || surfNets(sdJaw, -2., -1.95, -.1, 2., -.2, 8.2, .08);
  if (!NETC.jw) for (let i = 0; i < jw.pos.length; i += 3) { jw.pos[i] -= HINGE[0]; jw.pos[i + 1] -= HINGE[1]; jw.pos[i + 2] -= HINGE[2]; }
  const jwG = netGeo(warpNet(jw, true), colorize(jw, (x, y, z, nx, ny, nz, o) => { x += HINGE[0]; y += HINGE[1]; z += HINGE[2];
    let [c, scl, wet, tile] = skinCol(x, y, z, nx, ny, nz, o);
    c = mix3(c, BELLYC, smooth(-.9, -1.35, y) * .9);
    const inside = Math.max(smooth(-.22, -.08, y - lipY(z)) * smooth(-.1, .3, ny) * (Math.abs(x) < 1.25 ? 1 : 0) * smooth(1.2, 1.8, z), (Math.abs(x) < 1.1 && z < 3 && y > -1.25) ? smooth(3, 2.3, z) * smooth(-1.25, -1.05, y) : 0);
    if (inside > 0) { c = mix3(c, mix3(FLESH, [.05, .004, .012], smooth(5, 1.6, z)), inside); wet = inside; scl *= 1 - inside; }
    const gum = smooth(.3, .7, ny) * smooth(.22, .06, Math.abs(y - lipY(z) + .05)) * smooth(1.6, 2.2, z); if (gum > 0) { c = mix3(c, GUM, gum); wet = Math.max(wet, gum * .8); scl *= 1 - gum; }
    o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; o[3] = scl; o[4] = wet; o[5] = tile; }));
  add(JG, jwG, skinMatl);
  NETC.jw = jw; const tg = NETC.tg || surfNets(sdTongue, -.8, -1.1, 1.3, .8, -.2, 7., .07);
  if (!NETC.tg) for (let i = 0; i < tg.pos.length; i += 3) { tg.pos[i] -= HINGE[0]; tg.pos[i + 1] -= HINGE[1]; tg.pos[i + 2] -= HINGE[2]; } NETC.tg = tg;
  add(JG, netGeo(warpNet(tg, true), colorize(tg, (x, y, z, nx, ny, nz, o) => { const k = K.noise2(x * 9, z * 9); const tz = smooth(1.5, 5.5, z + HINGE[2]); o[0] = (.3 + .08 * k) * (.25 + .75 * tz); o[1] = (.035 + .02 * k) * (.25 + .75 * tz); o[2] = .05 * (.25 + .75 * tz); o[3] = 0; o[4] = 1; o[5] = 2.2; })), skinMatl);
  D.msHead = performance.now() - t0;
  // ---- teeth
  const ivory = K.mat({ color: 0xffffff, vertexColors: true, roughness: .2, metalness: 0, envMapIntensity: 1.1, frag: 'float tn = texture2D(uNoiseTex, vec2(vOPos.x*2.3 + vOPos.z*1.7, vOPos.y*.35)).a; diffuseColor.rgb *= .78 + .4*tn; roughnessFactor = .16 + .25*tn;' });
  const upT = [], loT = [], rnd = K.rng(511);
  const toothU = (g, x, y, z, ...r) => { const q = hw([x, y, z]); tooth(g, q[0], q[1], q[2], ...r); }, toothJ = (g, x, y, z, ...r) => { const q = hw([x, y, z]); tooth(g, q[0] - HINGE[0], q[1] - HINGE[1], q[2] - HINGE[2], ...r); };
  const xUp = z => scanIn(x => sdUpper(x, lipY(z) + .1, z), 2.6, 0) - .17, xLo = z => scanIn(x => sdJaw(x, lipY(z) - .2, z), 2.6, 0) - .15;
  for (let sgn = -1; sgn <= 1; sgn += 2) {
    for (let z = 2.7, k = 0; z < 7.75; k++) { const fang = Math.abs(z - 7.0) < .23 ? 1.25 : Math.abs(z - 5.3) < .2 ? .8 : 0, len = fang || (.3 + .22 * rnd()), r = fang ? .2 * Math.sqrt(fang) + .03 : .1 + .03 * rnd();
      toothU(upT, sgn * xUp(z), lipY(z) + .12, z, sgn * .12, -1, .05, len, r, 0, 0, -.18); z += fang ? .5 : .3 + .12 * rnd(); }
    for (let z = 2.9, k = 0; z < 7.35; k++) { const fang = Math.abs(z - 6.2) < .22 ? 1.0 : 0, len = fang || (.26 + .2 * rnd()), r = fang ? .2 : .09 + .03 * rnd();
      toothJ(loT, sgn * xLo(z), lipY(z) - .2, z, sgn * .05, 1, .08, len, r, 0, 0, -.15); z += fang ? .5 : .3 + .12 * rnd(); }
  }
  for (const x of [-.62, -.22, .22, .62]) { const zf = scanIn(z => sdUpper(x, lipY(8) + .12, z), 9.2, 7) - .16; toothU(upT, x, lipY(zf) + .14, zf, 0, -1, .12, .42, .1, 0, 0, -.15);
    const zl = scanIn(z => sdJaw(x * .8, lipY(7.6) - .2, z), 9, 6.5) - .16; toothJ(loT, x * .8, lipY(zl) - .2, zl, 0, 1, .1, .36, .09, 0, 0, -.12); }
  add(HG, K.merge(upT), ivory); add(JG, K.merge(loT), ivory);
  // ---- eyes
  const eyeM = D.eyeMat = K.mat({ color: 0xffffff, roughness: .05, metalness: 0, envMapIntensity: 1.8, uniforms: { uEye: D.uEye, uScute: { value: tex.scute } }, fragPars: 'uniform vec4 uEye; uniform sampler2D uScute;', frag: /* glsl */`
    vec3 q = normalize(vOPos); float r = length(q.xy) / .72 + step(q.z, 0.) * 4., ang = atan(q.y, q.x);
    float f1 = texture2D(uNoiseTex, vec2(ang * .95, r * .22 + .1)).a, f2 = texture2D(uNoiseTex, vec2(ang * 2.9, r * .5 + .6)).r, f3 = texture2D(uNoiseTex, vec2(ang * 6.4, r * .3)).a;
    float fib = f1 * .5 + f2 * .3 + f3 * .35;
    vec3 iris = mix(${v3(pal.irisA)}, ${v3(pal.irisB)}, smoothstep(.2, .7, r + (fib - .5) * .4));
    iris = mix(iris, ${v3(pal.irisD)}, smoothstep(.6, 1., r)) * (.35 + 1.25 * fib);
    iris = mix(iris, ${v3(pal.irisC)}, (1. - smoothstep(.0, .25, abs(r - .32) + fib * .2)) * .3);          // a green-gold collarette
    float pup = 1. - smoothstep(.8, 1.15, length(vec2(q.x / (.72 * mix(.075, .3, uEye.y)), q.y / (.72 * .7))));
    iris *= 1. - pup; iris *= smoothstep(1.03, .86, r);
    vec3 c = mix(iris, vec3(.09, .025, .02) + vec3(.25, .04, .02) * f2, smoothstep(.95, 1.05, r));
    float glow = (1. - pup) * smoothstep(1., .8, r);
    // nictitating membrane: a milky third eyelid sweeping across from the inner corner
    float nm = smoothstep(-.07, .07, uEye.x * 2.4 - 1.2 - q.x + q.y * .25 + (f2 - .5) * .12);
    c = mix(c, vec3(.42, .5, .48) * (.65 + .6 * f1), nm * .92); glow *= 1. - nm;
    roughnessFactor = mix(.04, .28, nm);
    // eyelids painted over the ball: an almond opening, outer corner raised, heavy upper lid
    float lx = q.x, ly = q.y - lx * .16 + .04;
    float open = .47 * (1. - uEye.w * .9), lid = (ly > 0. ? ly / (open * .8) : -ly / (open * 1.05)); lid = lid * lid + pow(abs(lx) / .82, 2.6);
    float lm = smoothstep(.92, 1.04, lid);
    vec4 sc = texture2D(uScute, q.xy * 2.1 + .3);
    vec3 lidc = mix(${v3(pal.skLip)}, ${v3(pal.skA)}*.5, smoothstep(1., 2.2, lid)) * (.6 + .6 * sc.g);
    lidc = mix(lidc, vec3(.9, .55, .12), (1. - smoothstep(1.02, 1.12, lid)) * .55);                         // gilt rim to the lids
    c = mix(c, lidc, lm); glow *= 1. - lm;
    normal = kBump(-vViewPosition, normal, lm * (.05 + sc.r * .02), 1.);
    roughnessFactor = mix(roughnessFactor, .42, lm);
    c *= mix(1., smoothstep(.35, 1., lid) * .75 + .25, 1. - lm);                                            // the lids shade the ball
    diffuseColor.rgb = c; totalEmissiveRadiance += iris * .32 * glow;` });
  D.eyeL = []; const eg = new THREE.SphereGeometry(.62, 32, 24); eg.rotateX(PI / 2);
  for (let sgn = -1; sgn <= 1; sgn += 2) { const e = add(HG, eg, eyeM); const zax = new V3(sgn * .62, .05, .78).normalize(); e.position.set(sgn * EYE[0] - zax.x * .26, EYE[1] - zax.y * .26, EYE[2] - zax.z * .26); const xax = new V3().crossVectors(UP, zax).normalize(), yax = new V3().crossVectors(zax, xax);
    e.quaternion.setFromRotationMatrix(new M4().makeBasis(xax, yax, zax)); if (sgn < 0) e.scale.x = -1; e.castShadow = false; D.eyeL.push(e); }
  // ---- antlers: stag-like, swept back; ridged gold fading to polished ivory tines
  const gold = D.goldMat = K.mat({ color: 0xffffff, vertexColors: true, roughness: .3, metalness: .55, envMapIntensity: 1.2, vertPars: 'varying vec2 vTu2;', vert: 'vTu2 = uv;', fragPars: 'varying vec2 vTu2;', frag: /* glsl */`
    float t = vTu2.x, a = vTu2.y; float rg = texture2D(uNoiseTex, vec2(a * 3., t * .35)).a, r2 = texture2D(uNoiseTex, vec2(a * 9., t * 1.5)).r;
    float groove = (abs(fract(a * 7. + rg * .8) - .5) * 2.) ; float k = 1. - smoothstep(.3, .95, t);
    normal = kBump(-vViewPosition, normal, (groove * .03 + r2 * .015) * k, 1.);
    diffuseColor.rgb *= mix(1., .45 + .65 * groove, k * .8) * (.85 + .3 * r2);
    roughnessFactor = mix(.2, .45, k * (1. - groove)); metalnessFactor = mix(.25, .6, k);` });
  const ant = [], aCol = t => mix3(pal.antA, pal.antB, smooth(.12, .7, t));
  const beam = [[.98, 1.75, 1.2], [1.3, 2.9, .75], [1.75, 4.3, -.3], [2.05, 5.5, -1.9], [1.95, 6.3, -3.8], [1.55, 6.7, -5.6]];
  const tines = [[[1.2, 2.55, .88], [1.35, 3.0, 1.9], [1.3, 3.9, 2.9], [1.15, 4.9, 3.3]], .2, [[1.72, 4.2, -.2], [2.35, 5.0, .4], [2.75, 6.1, .5], [2.8, 7.1, .2]], .19,
    [[2.03, 5.4, -1.75], [2.6, 6.3, -1.9], [2.9, 7.4, -2.3], [2.85, 8.3, -3.0]], .17, [[1.98, 6.2, -3.5], [2.3, 7.1, -4.0], [2.3, 8.0, -4.9]], .13, [[1.5, 3.4, .35], [.95, 4.1, .1], [.6, 5.0, .2]], .14];
  if (HV) { beam.length = 0; beam.push([.98, 1.75, 1.2], [1.25, 3.1, .9], [1.45, 4.9, .2], [1.5, 6.6, -1.3], [1.35, 7.9, -3.4], [1.0, 8.7, -5.8]);     // the rival: a tall lyre with forward prongs
    tines.length = 0; tines.push([[1.2, 2.7, .95], [1.25, 3.2, 2.2], [1.2, 4.2, 3.2]], .17, [[1.42, 4.6, .3], [1.9, 5.3, 1.3], [2.2, 6.4, 1.9]], .16, [[1.5, 6.4, -1.1], [2.1, 7.2, -.6], [2.5, 8.3, -.5]], .15,
      [[1.38, 7.7, -3.1], [1.9, 8.6, -3.2], [2.2, 9.7, -3.8]], .13, [[1.42, 4.9, .2], [.9, 5.6, -.4], [.55, 6.5, -.6]], .13, [[1.48, 5.8, -.5], [1.95, 6.3, .3], [2.15, 7.1, .8]], .12); }
  else if (cfg.tines > 0) tines.push([[1.9, 6.45, -4.5], [2.25, 7.5, -5.1], [2.15, 8.6, -6.1]], .12); if (!HV && cfg.tines > 1) tines.push([[1.32, 2.95, .72], [1.95, 3.2, 1.6], [2.4, 3.95, 2.2], [2.5, 4.9, 2.3]], .14);
  for (let sgn = -1; sgn <= 1; sgn += 2) { const mir = pts => pts.map(p => [p[0] * sgn, p[1], p[2]]);
    ant.push(tubeGeo(mir(beam), t => .4 * Math.pow(1 - t, .7) * (1 + .25 * Math.exp(-t * 30)) + .025, 44, 10, aCol));
    for (let k = 0; k < tines.length; k += 2) ant.push(tubeGeo(mir(tines[k]), t => tines[k + 1] * Math.pow(1 - t, .75) + .02, 18, 8, t => aCol(.25 + .75 * t))); }
  // filigree: a gold cord along each brow ridge that ends in a scroll at the temple, and a fine cord down the bridge of the nose
  const oc = () => pal.orn;
  for (let sgn = -1; sgn <= 1; sgn += 2) { const pts = [[.42, 1.5, 4.72], [.86, 1.99, 3.85], [1.3, 2.52, 3.0], [1.75, 2.5, 2.1], [2.16, 2.4, 1.25]], c = [2.2, 2.82, .72];
    for (let k = 0; k <= 20; k++) { const th = -.6 - k * .55, r = lerp(.62, .1, k / 20); pts.push([c[0] + .12 * k / 20, c[1] + Math.sin(th) * r, c[2] + Math.cos(th) * r]); }
    ant.push(tubeGeo(pts.map(q => hw([q[0] * sgn, q[1], q[2]])), t => .1 * (1 - .7 * t) + .015, 90, 7, oc));
    const p2 = [[1.2, .62, 4.9], [1.5, .55, 3.6], [1.95, .5, 2.2]], c2 = [2.05, .2, 1.75]; for (let k = 0; k <= 12; k++) { const th = 1.0 + k * .6, r = lerp(.34, .07, k / 12); p2.push([c2[0] + .1 * k / 12, c2[1] + Math.sin(th) * r, c2[2] + Math.cos(th) * r]); }
    ant.push(tubeGeo(p2.map(q => hw([q[0] * sgn, q[1], q[2]])), t => .07 * (1 - .7 * t) + .012, 60, 6, oc)); }
  add(HG, K.merge(ant), gold);
  const pearlM = K.mat({ color: new THREE.Color(...pal.pearl), emissive: new THREE.Color(...pal.pearlGlow), emissiveIntensity: 9, roughness: .12, metalness: 0, envMapIntensity: 1.5 });
  const pm = add(JG, new THREE.SphereGeometry(.3, 24, 16), pearlM); { const q = hw([0, -2.5, 6.35]); pm.position.set(q[0] - HINGE[0], q[1] - HINGE[1], q[2] - HINGE[2]); }
  // ---- cheek fans and ear frills
  const fo = finMatOpts(); fo.vertPars = 'attribute vec4 aFin; attribute vec3 aPn; varying vec4 vFin;';
  fo.vert = 'vFin = aFin; transformed += aPn * aFin.w * (sin(uTime*2.6 + aFin.x*.9)*.8 + sin(uTime*6.3 + aFin.x*2.3)*.3);';
  const finM = D.finMat = K.mat(fo), fg = [];
  for (let sgn = -1; sgn <= 1; sgn += 2) {
    const ch = newFin(), cs = [], NCs = 9;
    for (let k = 0; k < NCs; k++) { const a = lerp(1.15, -1.0, k / (NCs - 1)), len = (2.5 + 1.5 * Math.pow(Math.cos((a - .25) * 1.1), 2)) * (k % 2 ? .86 : 1); cs.push({ p: .25 * Math.cos(a), q: .45 * Math.sin(a), dp: Math.cos(a), dq: Math.sin(a), len, rb: .085, bend: -.1 * Math.sign(a) }); }
    for (let k = 0; k < NCs; k++) { finSpine(ch, cs[k], 20 + k, .05); if (k < NCs - 1) finWeb(ch, cs[k], cs[k + 1], 20 + k, .05, SAIL, .0, .26, 5, 7); }
    fg.push(finGeoRigid(ch, new V3(sgn * 1.85, -.25, .8), new V3(sgn * .74, .12, -.66).normalize(), new V3(sgn * -.15, 1, .05).normalize(), sgn < 0));
    const er = newFin(), es = [], NE = 5;
    for (let k = 0; k < NE; k++) { const a = lerp(.75, -.55, k / (NE - 1)), len = (1.5 + 1.0 * Math.cos(a * 1.3)) * (k % 2 ? .85 : 1); es.push({ p: .15 * Math.cos(a), q: .3 * Math.sin(a), dp: Math.cos(a), dq: Math.sin(a), len, rb: .07, bend: -.12 }); }
    for (let k = 0; k < NE; k++) { finSpine(er, es[k], 40 + k, .06); if (k < NE - 1) finWeb(er, es[k], es[k + 1], 40 + k, .06, SAIL, .0, .25, 5, 6); }
    fg.push(finGeoRigid(er, new V3(sgn * 1.7, 1.05, .35), new V3(sgn * .62, .5, -.6).normalize(), new V3(sgn * .1, .75, .65).normalize(), sgn < 0));
  }
  add(HG, K.merge(fg), finM);
}

// shield scales over the skull, brows, cheeks and the top of the muzzle: real overlapping geometry like the body's
function buildHeadScales(D) {
  if (!NETC['hs' + HV]) {
  const aA = [], aB = [], aT = [], rnd = K.rng(541), NP = 150, ring = new Float32Array(NP * 4), e = .09;
  // rings of scales at constant z, each ring half a scale behind the last and staggered; free ends point straight back along the skull
  const layRows = (sdf, jaw, z0, z1, ph0, ph1, cy0, keep) => {
    let z = z0, row = 0;
    while (z > z1) {
      const w = lerp(.18, .34, smooth(7., 2.2, z));
      for (let i = 0; i < NP; i++) { const ph = lerp(ph0, ph1, i / (NP - 1)), cx = Math.cos(ph), cy = Math.sin(ph); let t = 3.7;
        for (let k = 0; k < 28; k++) { const d = sdf(cx * t, cy0 + cy * t, z); if (d < .006) break; t -= d * .9; if (t < .15) break; }
        ring[i * 4] = cx * t; ring[i * 4 + 1] = cy0 + cy * t; ring[i * 4 + 3] = t; }
      let acc = (row & 1) * .5 * w;
      for (let i = 1; i < NP; i++) { const dx = ring[i * 4] - ring[i * 4 - 4], dy = ring[i * 4 + 1] - ring[i * 4 - 3], dl = Math.hypot(dx, dy); acc += dl;
        if (dl > .5) { acc = 0; continue; } if (acc < w) continue; acc -= w;
        const x = ring[i * 4], y = ring[i * 4 + 1]; if (ring[i * 4 + 3] < .2 || !keep(x, y, z)) continue;
        let nx = sdf(x + e, y, z) - sdf(x - e, y, z), ny = sdf(x, y + e, z) - sdf(x, y - e, z), nz = sdf(x, y, z + e) - sdf(x, y, z - e); const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        if (nz > .72) continue;
        let tx = nx * nz, ty = ny * nz, tz = nz * nz - 1; const tl = Math.hypot(tx, ty, tz) || 1;
        aA.push(x - nx * .015, y - ny * .015, z - nz * .015, w * (1.2 + .06 * rnd())); aB.push(nx, ny, nz, rnd() * .999); aT.push(tx / tl, ty / tl, tz / tl, jaw);
      }
      z -= .5 * w; row++;
    }
  };
  layRows(sdUpper, 0, 7.45, -.9, -.62, PI + .62, .15, (x, y, z) => { const ax = Math.abs(x);
    return !(y < lipY(z) + .16 && z > 1.9) && !(z > 7.05 && y < 1.) && Math.hypot(ax - EYE[0], y - EYE[1], z - EYE[2]) > .84 && Math.hypot(ax - .58, y - .84, z - 7.95) > .5 && Math.hypot(ax - 1.02, y - 1.95, z - 1.1) > .6; });
  layRows(sdJaw, 1, 7.2, 1.35, PI - .12, TAU + .12, -1.05, (x, y, z) => y < lipY(z) - .2);
  NETC['hs' + HV] = [aA, aB, aT]; }
  const [aA0, aB, aT] = NETC['hs' + HV], aA = aA0.slice(); for (let i = 0; i < aA.length; i += 4) hw(aA, i);
  const g = scaleGeo(); iattr(g, 'aA', aA, 4); iattr(g, 'aB', aB, 4); iattr(g, 'aT', aT, 4); g.instanceCount = aA.length / 4; D.nHeadScales = g.instanceCount;
  D.headScales = addMesh(g, skinMat({ color: 0xffffff, roughness: .3, metalness: .2, envMapIntensity: 1.5, vertPars: PATCHR, xform: 'dPatchR();', fragPars: PATCHF, frag: SCALE_FRAG }), false, true);
}

// ---------------------------------------------------------------- mane, beard, tufts (instanced ribbons) and whiskers (instanced tubes)
// One strand = a closed-form curve: leaves the skin along d0, then is swept into the airstream (back along the body, drooping a
// little), with travelling flutter waves. Stateless. Roots ride the spine frame (the head is the frame at s = 0).
const STRAND = /* glsl */`
attribute vec4 aR;   // root in the local frame (x left, y up, z fwd), w = arc length s of the frame
attribute vec4 aD;   // root direction (local), w = length
attribute vec4 aM;   // x width / radius, y random, z beta (how fast it turns into the flow), w flag: 1 rides the jaw, 2 tuft at a whisker tip
attribute vec4 aN;   // x droop, y spread outward, z flutter, w shade (0 inner dark layer .. 1 outer) / tuft random
varying vec4 vHr; varying vec4 vHt;
vec3 gAx;   // normal of the plane the strand bends in: never parallel to its tangent, so a stable frame axis
void dStrand(float u, out vec3 p, out vec3 tn, out vec3 rad){
  vec3 P, X, Y, Z; dSpine(aR.w, P, X, Y, Z); vec3 lr = aR.xyz, ld = aD.xyz;
  if(aM.w > .5 && aM.w < 1.5){ lr.yz -= uJaw.xy; lr.yz = vec2(lr.y*uJaw.w - lr.z*uJaw.z, lr.y*uJaw.z + lr.z*uJaw.w) + uJaw.xy; ld.yz = vec2(ld.y*uJaw.w - ld.z*uJaw.z, ld.y*uJaw.z + ld.z*uJaw.w); }
  vec3 root = P + X*lr.x + Y*lr.y + Z*lr.z, d0 = normalize(X*ld.x + Y*ld.y + Z*ld.z);
  rad = X*lr.x + Y*lr.y; float rl = length(rad); rad = rl > 1e-3 ? rad/rl : Y;
  vec3 flow = normalize(-Z + vec3(0., -aN.x, 0.) + rad*aN.y);
  float len = aD.w, e = exp(-aM.z*u), A = (1. - e)/aM.z;
  p = root + len*(d0*A + flow*(u - A)); tn = normalize(d0*e + flow*(1. - e));
  gAx = normalize(cross(rad, Z) + d0*.02);
  vec3 b1 = normalize(cross(tn, gAx)), b2 = cross(tn, b1);
  float ph = aM.y*6.2832, k = aN.z*len*u*sqrt(u);
  p += b1*(sin(uTime*5.2 - u*7. + ph)*.09 + sin(uTime*2.1 - u*3.2 + ph*1.7)*.13)*k + b2*(cos(uTime*4.3 - u*6. + ph*2.3)*.08 + sin(uTime*1.3 - u*2.1 + ph)*.1)*k;
}
void dHair(){
  float u = position.y; vec3 p, tn, rad;
  if(aM.w > 1.5){ vec3 p0, t0; dStrand(.97, p0, t0, rad); vec3 h = kHash33(vec3(aN.w*91.7, aN.w*37.3 + 1., 5.)) - .5; tn = normalize(t0 + h*.75);
    float tl = (.4 + .7*fract(aN.w*13.7)) * (aD.w > 10. ? 1.6 : 1.); p = p0 + tn*u*tl + t0*u*u*tl*.5 + h*sin(uTime*6. + aN.w*40.)*.05*u; tn = normalize(tn + t0*u); }
  else dStrand(u, p, tn, rad);
  vec3 vd = normalize(cameraPosition - p), wx = normalize(cross(tn, vd)), nf = cross(wx, tn);
  float w = aM.x*uDrg.y*(.45 + .55*smoothstep(0., .2, u))*(1. - .55*u*u);
  gPos = p + wx*position.x*w; gNrm = normalize(nf + wx*position.x*.9 + rad*.25);
  vHr = vec4(u, position.x, aM.y, aM.w > 1.5 ? 1. : aN.w); vHt = vec4(tn, gWet);
}
void dTube(){
  float u = position.y; vec3 p, tn, rad; dStrand(u, p, tn, rad);
  vec3 b1 = normalize(cross(tn, gAx)), b2 = cross(tn, b1), n = b1*position.x + b2*position.z;
  if(aM.w > 2.5){   // a trailing ribbon of fin: flat, widest in the middle, twisting and rippling in the airstream
    float w = aM.x * pow(sin(3.1416*min(u*1.12 + .05, 1.)), .6), tw = sin(uTime*2.6 - u*8. + aM.y*6.)*.8 + u*2.;
    vec3 a1 = b1*cos(tw) + b2*sin(tw), a2 = cross(tn, a1);
    gPos = p + a1*position.x*w + a2*position.z*.025; gNrm = normalize(a2*position.z + a1*position.x*.25);
    vHr = vec4(u, position.x, aM.y, 3.); vHt = vec4(tn, gWet); return; }
  float r = aM.x*(1. - .82*pow(u, .8))*(1. + .5*exp(-u*40.));
  gPos = p + n*r; gNrm = n; vHr = vec4(u, position.x, aM.y, 0.); vHt = vec4(tn, gWet);
}`;
function buildMane(D) {
  let A = { R: [], D: [], M: [], N: [] }; const A1 = A, A2 = { R: [], D: [], M: [], N: [] }, T = { R: [], D: [], M: [], N: [] }, rnd = K.rng(521);
  const put = (o, lx, ly, lz, s, dx, dy, dz, len, w, beta, flag, droop, spread, flut, shade, r = rnd()) => { if (s === 0) { const q = hw([lx, ly, lz]); lx = q[0]; lz = q[2]; } o.R.push(lx, ly, lz, s); o.D.push(dx, dy, dz, len); o.M.push(w, r, beta, flag); o.N.push(droop, spread, flut, shade); };
  // a lock: n fine strands that share a root patch, a direction and a flutter phase, so the hair clumps and moves together
  const lock = (n, sp, lx, ly, lz, s, dx, dy, dz, len, w, beta, flag, droop, spread, flut, lay) => { const r = rnd() * .98;
    for (let k = 0; k < n; k++) put(A, lx + (rnd() - .5) * sp, ly + (rnd() - .5) * sp, lz + (rnd() - .5) * sp, s, dx + (rnd() - .5) * .18, dy + (rnd() - .5) * .18, dz + (rnd() - .5) * .18,
      len * (.7 + .42 * rnd()), w * (.7 + .6 * rnd()), beta * (.92 + .16 * rnd()), flag, droop, spread * (.8 + .4 * rnd()), flut, lay, r + k * .0013); };
  // (1) ruff round the back of the skull, lying back along it
  for (let i = 0; i < 520; i++) {
    const ph = lerp(-.42, PI + .42, rnd()), cx = Math.cos(ph), cy = Math.sin(ph), z = lerp(-1.25, 1.3 + 1.1 * smooth(.3, .9, cy) * rnd(), Math.pow(rnd(), 1.2));
    let t = 3.4; while (t > .3 && sdUpper(cx * t, .15 + cy * t, z) > 0) t -= .06;
    const up = smooth(-.3, 1, cy), lay = rnd() < .42 ? 0 : 1, len = (3. + 3.2 * up) * (.6 + .6 * rnd()) * (lay ? 1 : .7) * (1 - .45 * smooth(.9, 2.2, z));
    lock(6, .34, cx * (t - .4), .15 + cy * (t - .4), z, 0, cx * .5, cy * .5 + .12, -.75 - .3 * rnd(), len, .056, 2.6 + 1.6 * rnd(), 0, .1 + .1 * rnd(), lay ? .3 + .2 * rnd() : .08, .5 + .5 * rnd(), lay);
  }
  // (2) neck mane, thinning out down the back
  for (let i = 0; i < 560; i++) {
    const s = 28 * Math.pow(rnd(), 1.5), th = PI / 2 + (rnd() + rnd() - 1) * 1.75, r = radius(s), cy = Math.sin(th), lay = rnd() < .42 ? 0 : 1;
    const len = lerp(5., 1.6, Math.pow(s / 28, .8)) * (.55 + .7 * rnd()) * (.75 + .35 * cy) * (lay ? 1 : .7);
    lock(6, .36, Math.cos(th) * r * .94, cy * r * .94, 0, s, Math.cos(th) * .8, cy * .8, -.6, len, .056, 2.4 + 1.6 * rnd(), 0, .1 + .12 * rnd(), lay ? .25 + .2 * rnd() : .06, .5 + .5 * rnd(), lay);
  }
  // (3) hackles down both sides of the dorsal sail
  A = A2;
  for (let i = 0; i < 400; i++) {
    const s = lerp(24, L - 7, rnd()), sd = rnd() < .5 ? -1 : 1, th = PI / 2 + sd * (.1 + .42 * rnd()), r = radius(s), lay = rnd() < .35 ? 0 : 1;
    lock(4, .3, Math.cos(th) * r * .98, Math.sin(th) * r * .98, 0, s, Math.cos(th) * .7, Math.sin(th) * .7, -.7, r * (.6 + .9 * rnd()) + .3, .04 + .013 * r, 3 + 2 * rnd(), 0, .15, .12 + .15 * rnd(), .5 + .5 * rnd(), lay);
  }
  // (4) beard and jowl fringe, hung from the lower jaw
  A = A1;
  for (let i = 0; i < 170; i++) {
    const chin = i < 100, z = chin ? lerp(4.2, 7.55, Math.pow(rnd(), .6)) : lerp(1.4, 5., rnd()), x = chin ? (rnd() * 2 - 1) * .62 : (rnd() < .5 ? -1 : 1) * lerp(.75, 1.5, rnd()) * lerp(1, .6, sat((z - 1.4) / 3.6));
    let y = -2.6; while (y < -.6 && sdJaw(x, y, z) > 0) y += .04; if (y >= -.6) continue;
    const len = chin ? (1.8 + 2.6 * smooth(4.2, 7.4, z)) * (.6 + .6 * rnd()) : 1.2 + 1.5 * rnd(), lay = rnd() < .35 ? 0 : 1;
    lock(6, .24, x, y + .12, z, 0, x * .5, -.85, -.25, len * (lay ? 1 : .75), .04, 2.2 + 1.5 * rnd(), 1, .45 + .2 * rnd(), .1, .5 + .5 * rnd(), lay);
  }
  // (5) eyebrow plumes sweeping back off the brow ridges
  for (let i = 0; i < 60; i++) { const sg = i & 1 ? 1 : -1, f = rnd(), x = lerp(1.15, 1.95, f), z = lerp(3.0, 1.45, f); let y = 3; while (y > .5 && sdUpper(x, y, z) > 0) y -= .05;
    lock(4, .16, sg * x, y - .06, z, 0, sg * .45, .75, -.45, (1.5 + 2.6 * f) * (.6 + .6 * rnd()), .035, 2.8 + 1.5 * rnd(), 0, .05, .35, .6 + .4 * rnd(), rnd() < .3 ? 0 : 1); }
  // (6) plume at the end of the tail
  A = A2;
  for (let i = 0; i < 170; i++) { const s = lerp(L - 10, L - .3, Math.pow(rnd(), .7)), th = rnd() * TAU, r = radius(s);
    lock(5, .2, Math.cos(th) * r, Math.sin(th) * r, 0, s, Math.cos(th) * .6, Math.sin(th) * .6, -.8, (3. + 5. * rnd()) * smooth(L - 11, L - 4, s), .045, 2.5 + 1.5 * rnd(), 0, .12, .1 + .2 * rnd(), .7 + .5 * rnd(), rnd() < .35 ? 0 : 1); }
  A = A1;
  // whiskers (tubes) with tufts at their tips
  const W = [[.98, -.02, 7.4, .9, .25, .35, 14, .115, 3.6, 0, .5, .55, .34], [.62, .86, 8.02, .45, .85, .35, 5.5, .06, 3.4, 0, .1, .35, .4], [.36, -1.5, 7.25, .25, -.95, .15, 4, .055, 3, 1, .5, .15, .45], [.78, -1.5, 6.2, .35, -.9, 0, 2.8, .045, 3, 1, .5, .2, .45]];
  for (const w of W) for (let sg = -1; sg <= 1; sg += 2) { const r = rnd(); put(T, sg * w[0], w[1], w[2], 0, sg * w[3], w[4], w[5], w[6], w[7], w[8], w[9], w[10], w[11], w[12], 0, r);
    const nt = w[6] > 10 ? 44 : w[6] > 5 ? 20 : 12; for (let k = 0; k < nt; k++) put(A, sg * w[0], w[1], w[2], 0, sg * w[3], w[4], w[5], w[6], (.028 + .022 * rnd()) * (w[6] > 10 ? 1 : .7), w[8], 2, w[10], w[11], w[12], rnd(), r); }
  for (let sg = -1; sg <= 1; sg += 2) { put(T, sg * 1.95, -.15, .75, 0, sg * .8, .15, -.55, 12, .34, 3.2, 3, .22, .55, .5, 0); put(T, sg * 1.8, -.8, .95, 0, sg * .75, -.25, -.6, 8.5, .26, 3.4, 3, .4, .45, .55, 0); }   // long trailing ribbons of fin from the cheeks
  // ribbons
  { const ribbon = (A, NSEG) => { const pos = [], idx = []; for (let i = 0; i <= NSEG; i++) { const u = Math.pow(i / NSEG, 1.25); pos.push(-1, u, 0, 1, u, 0); } for (let i = 0; i < NSEG; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      const g = new THREE.InstancedBufferGeometry(); attr(g, 'position', pos, 3); attr(g, 'normal', pos.map(() => 0), 3); g.setIndex(idx);
      const n = A.R.length / 4, perm = Array.from({ length: n }, (_, i) => i), sh = name => { const src = A[name], o = new Float32Array(n * 4); for (let i = 0; i < n; i++) o.set(src.slice(perm[i] * 4, perm[i] * 4 + 4), i * 4); return o; };
      for (let i = n - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0, t = perm[i]; perm[i] = perm[j]; perm[j] = t; }                       // shuffled, so drawing the first k of them thins the mane evenly
      iattr(g, 'aR', sh('R'), 4); iattr(g, 'aD', sh('D'), 4); iattr(g, 'aM', sh('M'), 4); iattr(g, 'aN', sh('N'), 4); g.instanceCount = n; g.userData.n = n; return g; };
    const g = ribbon(A1, 8), g2 = ribbon(A2, 6); D.nHair = g.instanceCount + g2.instanceCount;
    D.mane = addMesh(g, skinMat({ color: 0xffffff, side: THREE.DoubleSide, roughness: .5, metalness: 0, envMapIntensity: .8, uniforms: { uHair: { value: D.tex.hair } }, vertPars: STRAND, xform: 'dHair();',
      fragPars: 'uniform sampler2D uHair; varying vec4 vHr; varying vec4 vHt;', frag: /* glsl */`
      float u = vHr.x, sd = vHr.y, rnd = vHr.z, lay = vHr.w;
      // each card is a lock of fine hairs: the fibre texture cuts it into separate hairs that end at different lengths
      float tx = (sd*.5 + .5)*.055 + fract(rnd*931.7);
      vec4 hx = texture2D(uHair, vec2(tx, u*.97 + .015));
      float fpp = fwidth(tx)*110.;                                                                          // hairs per pixel: far away the lock is drawn solid, as one strand
      float solid = smoothstep(1., .45, abs(sd)) * smoothstep(1.02, .86, u + (hx.b - .5)*.25);
      if(mix(hx.g, solid, smoothstep(.28, .75, fpp)) < .5) discard;
      float r2 = fract(rnd*17.3), r3 = fract(rnd*41.7);
      vec3 c = mix(${v3(pal.maneRoot)}, ${v3(pal.maneMid)}, smoothstep(.02, .3, u)); c = mix(c, ${v3(pal.maneMid2)}, smoothstep(.3, .66, u)); c = mix(c, ${v3(pal.maneTip)}, smoothstep(.62, 1., u + (r2 - .5)*.2));
      c = mix(mix(${v3(pal.maneInner)}, c*.4, .5), c, max(lay, smoothstep(.8, 1., u)*.5));                  // darker inner layer
      c *= (.5 + .7*hx.r) * (.75 + .45*r3) * mix(.7, 1., smoothstep(0., .12, u));
      normal = kBump(-vViewPosition, normal, hx.r*.03, 1.);
      roughnessFactor = .42;
      // soft anisotropic highlight band along the hair (Kajiya-Kay): a broad coloured lobe and a narrower pale one, shifted hair by hair
      float wet = max(vHt.w, uEnv.y*.4); c *= mix(1., .45, wet);                                                  // wet hair: dark, with a hard shine
      vec3 T = normalize(vHt.xyz + kN*((hx.b - .5)*.3 - .08)), H = normalize(uSunDir + kV); float th = dot(T, H), st = sqrt(max(1. - th*th, 0.));
      float lit = smoothstep(-.3, .4, dot(kN, uSunDir)) * mix(.35, 1., lay);
      totalEmissiveRadiance += uSunCol * (vec3(1.,.95,.86)*pow(st, 44.)*.13*(1. + 3.*wet) + c*pow(st, 9.)*.3) * lit;
      totalEmissiveRadiance += c * uSunCol * kTrans(kN, kV) * .25 * smoothstep(.2, 1., u);                  // tips light up against the sun
      diffuseColor.rgb = c;` }), true, true); D.mane2 = addMesh(g2, D.mane.material, false, true); }
  // tubes
  { const NSEG = 56, NC = 7, pos = [], idx = []; for (let i = 0; i <= NSEG; i++) for (let a = 0; a <= NC; a++) pos.push(Math.cos(a / NC * TAU), i / NSEG, Math.sin(a / NC * TAU));
    for (let i = 0; i < NSEG; i++) for (let a = 0; a < NC; a++) { const p = i * (NC + 1) + a, q = p + 1, c = p + NC + 1, d = c + 1; idx.push(p, c, q, q, c, d); }
    const g = new THREE.InstancedBufferGeometry(); attr(g, 'position', pos, 3); attr(g, 'normal', pos.map(() => 0), 3); g.setIndex(idx);
    iattr(g, 'aR', T.R, 4); iattr(g, 'aD', T.D, 4); iattr(g, 'aM', T.M, 4); iattr(g, 'aN', T.N, 4); g.instanceCount = T.R.length / 4;
    D.whiskers = addMesh(g, skinMat({ color: 0xffffff, side: THREE.DoubleSide, roughness: .28, metalness: .25, vertPars: STRAND, xform: 'dTube();', fragPars: 'varying vec4 vHr; varying vec4 vHt;', frag: /* glsl */`
      float u = vHr.x; float nz = texture2D(uNoiseTex, vec2(u*3., vHr.z)).a;
      vec3 c = mix(${v3(pal.whA)}, ${v3(pal.whB)}, smoothstep(.0,.6,u)); c = mix(c, ${v3(pal.whC)}, smoothstep(.6,1.,u));
      c *= .8 + .4*nz; c *= .9 + .1*sin(u*260.);                                                           // faint annular rings
      roughnessFactor = .25 + .2*nz;
      if(vHr.w > 2.5){ float e = abs(vHr.y), rays = abs(fract(vHr.y*3. + .5) - .5)*2.;
        c = mix(${v3(pal.sail[1][1])}, ${v3(pal.sail[2][1])}, smoothstep(0., .8, u)); c *= .7 + .5*nz; c = mix(c, c*.45, smoothstep(.75, .95, rays)*.7);
        c = mix(c, ${v3(pal.sail[3][1])}, smoothstep(.82, .97, e)); roughnessFactor = .36; metalnessFactor = .05;
        totalEmissiveRadiance += c * uSunCol * kTrans(kN, kV) * .7; }
      diffuseColor.rgb = c;` }), true, true); }
}

// ---------------------------------------------------------------- legs: four short powerful limbs, five-clawed. Bones run down -Y; built for the left side, mirrored for the right.
const LU = 3.3, LLo = 3.1, LEGS = [[SF, 1, 0], [SF, -1, PI], [SH, 1, PI * .9], [SH, -1, -.1 * PI]];
function sdLegU(x, y, z) {
  let d = sdEll(x, y, z, -.25, .1, 0, 1.25, 1.35, 1.35);
  d = smin(d, sdCone(x, y, z, 0, -.2, 0, 0, -LU, 0, 1.05, .62), .4);
  d = smin(d, sdEll(x, y, z, .15, -1.25, .38, .72, 1.1, .75), .3); d = smin(d, sdEll(x, y, z, 0, -1.7, -.45, .62, 1.05, .6), .3);
  d = smin(d, sdSph(x, y, z, 0, -LU, 0, .68), .25); d = smin(d, sdCone(x, y, z, 0, -LU, -.3, 0, -LU + .45, -1.5, .36, .04), .2);     // elbow and its spur
  d = smin(d, sdCone(x, y, z, -.2, -.3, -.78, 0, -LU + .3, -.52, .32, .22), .22);                                                      // triceps
  for (let k = 0; k < 5; k++) d = smin(d, sdEll(x, y, z, .8 - .07 * k, -.5 - .56 * k, .05, .2, .44, .52 - .04 * k), .07);              // greave-like shields down the outer side
  return d;
}
function sdLegL(x, y, z) {
  let d = sdCone(x, y, z, 0, 0, 0, 0, -LLo, 0, .64, .42);
  d = smin(d, sdEll(x, y, z, 0, -.95, .22, .64, 1.0, .62), .3); d = smin(d, sdSph(x, y, z, 0, -LLo, 0, .5), .2);
  d = smin(d, sdCone(x, y, z, 0, -1.5, -.34, 0, -LLo, -.3, .13, .17), .12);                                                           // tendon down the back of the shank
  for (let k = 0; k < 5; k++) d = smin(d, sdEll(x, y, z, .47 - .03 * k, -.4 - .52 * k, 0, .16, .37, .37 - .03 * k), .06);
  return d;
}
const TOES = []; { for (let k = 0; k < 4; k++) { const ph = (-.62 + .413 * k), sx = Math.sin(ph), cx = Math.cos(ph), b0 = [sx * .5, -.85, .12];
    const d1 = new V3(sx, -cx, -.22).normalize(), b1 = [b0[0] + d1.x * 1.05, b0[1] + d1.y * 1.05, b0[2] + d1.z * 1.05], d2 = new V3(sx * .9, -cx * .8, .5).normalize(), b2 = [b1[0] + d2.x * .85, b1[1] + d2.y * .85, b1[2] + d2.z * .85];
    TOES.push({ b0, b1, b2, d2, r: k === 1 || k === 2 ? .27 : .24 }); }
  const b0 = [-.55, -.45, -.25], d1 = new V3(-.55, -.45, -.7).normalize(), b1 = [b0[0] + d1.x * .8, b0[1] + d1.y * .8, b0[2] + d1.z * .8], d2 = new V3(-.25, -.9, .35).normalize(), b2 = [b1[0] + d2.x * .6, b1[1] + d2.y * .6, b1[2] + d2.z * .6];
  TOES.push({ b0, b1, b2, d2, r: .23 }); }
function sdFoot(x, y, z) {
  let d = sdEll(x, y, z, 0, -.55, .02, .78, .68, .48); d = smin(d, sdSph(x, y, z, 0, 0, 0, .5), .3);
  for (const t of TOES) { let f = sdCone(x, y, z, t.b0[0], t.b0[1], t.b0[2], t.b1[0], t.b1[1], t.b1[2], t.r, t.r * .85); f = smin(f, sdSph(x, y, z, t.b1[0], t.b1[1], t.b1[2], t.r * .98), .08);
    f = smin(f, sdCone(x, y, z, t.b1[0], t.b1[1], t.b1[2], t.b2[0], t.b2[1], t.b2[2], t.r * .85, t.r * .68), .1); d = smin(d, f, .22);
    d = smin(d, sdCone(x, y, z, 0, -.12, -.24, t.b0[0], t.b0[1] + .03, t.b0[2] - .17, .1, .09), .1);                                 // tendons fanning over the back of the foot
    d = smin(d, sdSph(x, y, z, t.b0[0], t.b0[1], t.b0[2] - .1, t.r * 1.08), .08); d = smin(d, sdSph(x, y, z, t.b2[0], t.b2[1], t.b2[2], t.r * .8), .06); }   // knuckles
  return d;
}
function buildLegs(D) {
  const legCol = (n, tile) => { const N = n.pos.length / 3, col = new Float32Array(N * 3), msk = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { const x = n.pos[i * 3], y = n.pos[i * 3 + 1], z = n.pos[i * 3 + 2], nz = n.nrm[i * 3 + 2], nx = n.nrm[i * 3], k = K.fbm2(y * 1.1 + 3, (x + z) * 1.1, 3);
      let c = mix3(pal.skB, pal.skA, smooth(-.3, .6, nx * .6 - nz * .5 + (k - .5))); c = mix3(c, pal.skD, smooth(.55, .75, k) * .6); c = mix3(c, pal.skBelly, smooth(.25, .8, nz * .9 - nx * .5) * .9);
      col.set(c, i * 3); msk.set([1, 0, tile], i * 3); }
    return { color: [col, 3], aMask: [msk, 3] }; };
  const nu = NETC.lu || (NETC.lu = surfNets(sdLegU, -1.7, -4.3, -1.8, 1.5, 1.6, 1.6, .105)), nl = NETC.ll || (NETC.ll = surfNets(sdLegL, -.9, -3.8, -.9, 1., .8, 1., .095)), nf = NETC.lf || (NETC.lf = surfNets(sdFoot, -1.9, -3., -1.5, 1.9, .6, 1.3, .076));
  const gU = netGeo(nu, legCol(nu, .7)), gL = netGeo(nl, legCol(nl, .9)), gF = netGeo(nf, legCol(nf, 1.2));
  // claws
  const cl = []; for (const t of TOES) { const d = t.d2, e = [t.b2[0], t.b2[1], t.b2[2]], up = new V3(0, .25, 1);
    const pts = [[e[0] - d.x * .15, e[1] - d.y * .15, e[2] - d.z * .15], [e[0] + d.x * .35, e[1] + d.y * .35, e[2] + d.z * .35 + .04], [e[0] + d.x * .75 + up.x * .2, e[1] + d.y * .7 + up.y * .22, e[2] + d.z * .7 + up.z * .26], [e[0] + d.x * .95 + up.x * .55, e[1] + d.y * .8 + up.y * .6, e[2] + d.z * .8 + up.z * .7]];
    cl.push(tubeGeo(pts, f => t.r * .74 * Math.pow(1 - f, .8) + .012, 12, 8, f => mix3(pal.clawA, pal.clawB, smooth(.2, 1, f)))); }
  const gC = K.merge(cl);
  // elbow fin
  const ef = newFin(), es = [], NE = 6; for (let k = 0; k < NE; k++) { const a = lerp(.9, -.5, k / (NE - 1)), len = (1.7 + 1.5 * Math.cos((a - .2) * 1.2)) * (k % 2 ? .85 : 1); es.push({ p: .1 * Math.cos(a), q: .35 * Math.sin(a), dp: Math.cos(a), dq: Math.sin(a), len, rb: .075, bend: -.12 }); }
  for (let k = 0; k < NE; k++) { finSpine(ef, es[k], 60 + k, .07); if (k < NE - 1) finWeb(ef, es[k], es[k + 1], 60 + k, .07, SAIL, .0, .26, 5, 6); }
  const gE = finGeoRigid(ef, new V3(0, -LU + .5, -.45), new V3(0, .45, -.9).normalize(), new V3(0, .9, .45).normalize(), false);
  D.legs = [];
  for (const [sl, sg, ph] of LEGS) {
    const R = new THREE.Group(); R.matrixAutoUpdate = false; K.scene.add(R);
    const mk = (g, m, par, x, y, z) => { const G = new THREE.Group(); G.position.set(x, y, z); par.add(G); const me = new THREE.Mesh(g, m); me.castShadow = me.receiveShadow = true; me.frustumCulled = false; G.add(me); return G; };
    const sm = sl === SH ? D.skinB : D.skinF, r = radius(sl), S = mk(gU, sm, R, .74 * r, -.52 * r, 0), E = mk(gL, sm, S, 0, -LU, 0), Wr = mk(gF, sm, E, 0, -LLo, 0);
    const c = new THREE.Mesh(gC, D.goldMat); c.castShadow = c.receiveShadow = true; c.frustumCulled = false; Wr.add(c);
    const f = new THREE.Mesh(gE, D.finMat); f.castShadow = f.receiveShadow = true; f.frustumCulled = false; S.add(f);
    D.legs.push({ R, S, E, Wr, s: sl, sg, ph, hind: sl > 50 });
  }
}
const _lm = new M4(), _ls = new M4();
function poseLegs(D, F) {
  const t = F.t, PG = K.arch && K.arch.pagoda;
  for (const g of D.legs) {
    frameAt(g.s, g.R.matrix); if (g.sg < 0) g.R.matrix.multiply(_ls.makeScale(-1, 1, 1)); g.R.matrixWorldNeedsUpdate = true;
    const c = t * 2.3 + g.ph, sw = Math.sin(c), s2 = Math.sin(c + 1.1), s3 = Math.sin(c + 2.);
    const room = clr[Math.min(NS - 1, Math.round(g.s / DS))], tuck = 1 - room;                // no room (threading the Sky Window): fold the legs back along the body
    g.S.rotation.set(lerp((g.hind ? 1.0 : .72) + .28 * sw, 1.45, tuck), .15 * s2 * room, lerp(.55 + .1 * s2, .14, tuck));         // trailing back and out, paddling
    g.E.rotation.set(lerp(-(g.hind ? 1.15 : 1.3) - .3 * s2, -.45, tuck), 0, -.15);
    g.Wr.rotation.set(.35 + .3 * s3, 0, .1);
    if (PG && PG.tiers && PG.tiers.length) {                                                   // coiled round the pagoda: reach for the nearest eave and hold on
      _a.copy(g.S.position).applyMatrix4(g.R.matrix); const dx = PG.x - _a.x, dz = PG.z - _a.z, dh = Math.hypot(dx, dz);
      if (dh < 20 && _a.y > PG.base - 2 && _a.y < PG.tiers[PG.tiers.length - 1].topY + 3) {
        let tb = PG.tiers[0], bd = 1e9; for (const tr of PG.tiers) { const d = Math.abs(tr.eaveY - (_a.y - 1.2)); if (d < bd) { bd = d; tb = tr; } }
        _b.set(PG.x - dx / dh * tb.rFlat, tb.eaveY + .5, PG.z - dz / dh * tb.rFlat).sub(_a); const d = _b.length(), w = smooth(10, 7.6, d);
        if (w > 0) { const L1 = LU, L2 = LLo + 1.9, dd = clamp(d, 2.6, L1 + L2 - .15), a1 = Math.acos(clamp((L1 * L1 + dd * dd - L2 * L2) / (2 * L1 * dd), -1, 1)), bend = PI - Math.acos(clamp((L1 * L1 + L2 * L2 - dd * dd) / (2 * L1 * L2), -1, 1));
          _b.multiplyScalar(1 / d).transformDirection(_lm.copy(g.R.matrix).invert());
          _q.setFromUnitVectors(_c.set(0, -1, 0), _b).multiply(_q2.setFromAxisAngle(_c.set(1, 0, 0), a1));
          g.S.quaternion.slerp(_q, w); g.E.rotation.x = lerp(g.E.rotation.x, -bend, w); g.E.rotation.z = lerp(-.15, 0, w); g.Wr.rotation.x = lerp(g.Wr.rotation.x, .75, w); } } }
    g.R.updateMatrixWorld(true);
  }
  // emitters for mist and drops (local to the spine frame at .w): 0-3 claws, 4-7 elbow fins, 8-9 cheek fans, 10-11 tail fan
  const E = D.uEm.value;
  D.legs.forEach((g, i) => { frameAt(g.s, _lm).invert(); E[i].copy(_fp.set(0, -1.9, .5).applyMatrix4(g.Wr.matrixWorld).applyMatrix4(_lm)); E[i].w = g.s; E[4 + i].copy(_fp.set(0, -LU + 1.2, -2.2).applyMatrix4(g.S.matrixWorld).applyMatrix4(_lm)); E[4 + i].w = g.s; });
  E[8].set(4.2, .2, -1.2, 0); E[9].set(-4.2, .2, -1.2, 0); E[10].set(0, 3.2, 0, L + 1.5); E[11].set(0, -3.2, 0, L + 1.5);
  { const q = hw([.62, .86, 8.35]); E[12].set(0, -1.2, hw([0, 0, 5.6])[2], 0); E[13].set(q[0], q[1], q[2], 0); E[14].set(-q[0], q[1], q[2], 0); }                              // mouth, nostrils
}

// ---------------------------------------------------------------- water and vapour: beads streaming off the wet body, mist off fins and claws, a curling wake
// Closed form. A particle shed by the body point at arc length s, `age` seconds ago, hangs where that point WAS — which is where the
// spine is now at s + speed * age (the body slides along its own track), so the trail needs no history.
function buildFx(D) {
  const rnd = K.rng(531), P = [], Q = [], V = [], put = (a, b, c, d, life, size, kind) => { P.push(a, b, c, d); Q.push(life, rnd() * 10, size, kind); V.push(rnd(), rnd(), rnd(), rnd()); };
  for (let i = 0; i < 1200; i++) { const s = Math.pow(rnd(), 1.2) * (L - 4), th = 1.5 * PI + (rnd() + rnd() - 1) * 2.2; put(s, th, radius(s), 0, .6 + .9 * rnd(), .02 + .035 * rnd(), 0); }                 // 0 water beads off the belly
  for (let i = 0; i < 210; i++) { const s = lerp(L - 34, L + 6, rnd()), th = rnd() * TAU; put(s, th, radius(Math.min(s, L)) + .5, 0, 2.2 + 2.4 * rnd(), 1.4 + 2.4 * rnd(), 1); }                           // 1 vapour wake
  for (let i = 0; i < 190; i++) { const e = (rnd() * 12) | 0; put(e, 0, 0, 0, .7 + 1.2 * rnd(), (e < 4 ? .3 : .45) + .5 * rnd(), 2); }                                                                     // 2 mist off claws and fins
  for (let i = 0; i < 160; i++) { const e = (rnd() * 4) | 0; put(e, 0, 0, 0, .5 + .7 * rnd(), .03 + .04 * rnd(), 3); }                                                                                    // 3 drops off the claws
  for (let i = 0; i < 46; i++) { const e = rnd() < .7 ? 12 : rnd() < .5 ? 13 : 14; put(e, 0, 0, 0, .5 + 1.1 * rnd(), .025 + .045 * rnd(), 4); }                                                              // 4 embers from the jaws and nostrils
  for (let i = 0; i < 360; i++) { const s = 4 + Math.pow(rnd(), 1.3) * (L - 10), th = PI / 2 + (rnd() - .5) * 1.1; put(s, th, radius(s) + .4, 0, 1.2 + 1.8 * rnd(), .025 + .035 * rnd(), 5); }              // 5 glowing motes off the spine
  for (let i = 0; i < 520; i++) { const s = Math.pow(rnd(), 1.1) * (L - 3), th = 1.5 * PI + (rnd() + rnd() - 1) * 1.5; put(s, th, radius(s) * .96, 0, .55 + .7 * rnd(), .1 + .16 * rnd(), 7); }                     // 7 sheets of water pouring off a body fresh out of the lake
  for (let i = 0; i < 130; i++) { const s = 25 + rnd() * (L - 10), th = rnd() * TAU; put(s, th, radius(Math.min(s, L)) + 1.5, 0, 2. + 2. * rnd(), .2 + .22 * rnd(), 6); }                                  // 6 leaves caught in the wake
  const g = new THREE.InstancedBufferGeometry(); attr(g, 'position', [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3); g.setIndex([0, 1, 2, 0, 2, 3]);
  iattr(g, 'aP', P, 4); iattr(g, 'aQ', Q, 4); iattr(g, 'aV', V, 4); g.instanceCount = P.length / 4;
  D.uEm = { value: Array.from({ length: 16 }, () => new THREE.Vector4()) };
  const m = K.shaderMat({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: Object.assign({ uEm: D.uEm }, UD),
    vertexShader: SPINE_GLSL + /* glsl */`
      attribute vec4 aP; attribute vec4 aQ; attribute vec4 aV; uniform vec4 uEm[16];
      varying vec4 vQ; varying vec3 vW; varying vec3 vR;
      void main(){
        float life = aQ.x, ph = (uTime + aQ.y) / life, age = fract(ph) * life, k = age / life, cyc = floor(ph), kind = aQ.w;
        vec3 h = kHash33(vec3(aV.x * 97. + cyc, aV.y * 61., aV.z * 43. + cyc * .37));
        float s0, sz = aQ.z, al = 0., spin = 0., drag = 1.; vec3 lp; vec3 P, X, Y, Z; vec2 str = vec2(1.);
        bool wet = kind < .5 || (kind > 2.5 && kind < 3.5) || kind > 6.5;
        if(kind < 1.5 || kind > 4.5){ float th = aP.y + (h.x - .5) * .8; s0 = aP.x + (h.y - .5) * 3.; lp = vec3(cos(th), sin(th), 0.) * aP.z; }
        else { vec4 e = uEm[int(aP.x + .5)]; lp = e.xyz + (h - .5) * (kind > 2.5 ? .5 : .9); s0 = e.w; }
        if(wet) drag = .82 + .14 * h.z; else if(kind > 3.5 && kind < 4.5) drag = .35 + .5 * h.z; else if(kind > 4.5 && kind < 5.5) drag = .05;
        dSpine(s0 + uDrg.x * age * drag, P, X, Y, Z);
        vec3 wp = P + X * lp.x + Y * lp.y + Z * lp.z, rad = normalize(X * lp.x + Y * lp.y + vec3(0., 1e-4, 0.));
        if(wet){ wp += rad * age * (.4 + 1.2 * h.x) + vec3(0., -4.9 * age * age, 0.) + (h - .5) * age * 1.2; al = smoothstep(0., .06, k) * pow(1. - k, 1.3); str = vec2(1., 1.6 + 3.5 * age);
          float we = dWet(s0);
          if(kind > 6.5){ al *= we * we * 1.4; str = vec2(1. + 2. * age, 5. + 14. * age); } else al *= .22 + .78 * we; }
        else if(kind < 1.5){ float an = aP.y + age * (1.1 + h.x) * (h.y > .5 ? 1. : -1.), rr = .3 + (1. + 1.4 * h.z) * age;      // curl round the track
          wp += (X * cos(an) + Y * sin(an)) * rr + vec3(0., .25 * age, 0.); sz *= .18 + 1.5 * sqrt(k); al = smoothstep(0., .3, k) * pow(1. - k, 1.5) * .26; }
        else if(kind < 2.5){ wp += (h - .5) * age * 1.6 + vec3(0., .3 * age, 0.); sz *= .3 + 1.9 * sqrt(k); al = smoothstep(0., .1, k) * pow(1. - k, 1.6) * .3; }
        else if(kind < 4.5){ wp += (h - .5) * age * (2. + 3. * h.x) + vec3(0., 1.1 * age + age * age, 0.); sz *= 1. - .6 * k;        // embers: flung out, rising, flickering, cooling
          al = smoothstep(0., .06, k) * pow(1. - k, 1.2) * (.55 + .45 * sin(uTime * 31. + h.x * 40.)) * uDrg.w; }
        else if(kind < 5.5){ wp += rad * (.2 + 1.5 * age * h.x) + vec3(0., .6 * age, 0.) + (h - .5) * age * .9;                       // motes: a shimmer of heat drifting up off the back
          al = smoothstep(0., .2, k) * smoothstep(1., .45, k) * (.45 + .55 * sin(uTime * 9. + h.y * 30.)) * .7; }
        else { float an = aP.y + age * (1.5 + h.x) * (h.y > .5 ? 1. : -1.), rr = (1. + 1.5 * h.z) * age * .8;                        // leaves: swept along the track, tumbling
          wp += (X * cos(an) + Y * sin(an)) * rr + vec3(0., -.3 * age * age, 0.); al = smoothstep(0., .1, k) * smoothstep(1., .8, k); spin = uTime * (3. + 4. * h.x) + h.y * 20.; }
        if(wp.y < .2) al = 0.;                                                                                                   // nothing of this under the lake
        if(al <= 0.) sz = 0.;
        vec4 mv = viewMatrix * vec4(wp, 1.); vec2 q = position.xy * sz * str;
        if(kind > 5.5){ float c = cos(spin), s = sin(spin); q.x *= .3 + .7 * abs(cos(spin * .63 + h.z * 6.)); q = vec2(q.x * c - q.y * s, q.x * s + q.y * c); }
        mv.xy += q;
        vW = wp; vQ = vec4(position.xy, kind, al); vR = h; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`varying vec4 vQ; varying vec3 vW; varying vec3 vR;
      void main(){ float d = length(vQ.xy), kind = vQ.z; vec3 col; float a;
        if(kind < .5 || (kind > 2.5 && kind < 3.5)){ a = smoothstep(1., .35, d) * vQ.w; col = (uSkyCol * .9 + uSunCol * (.25 + 1.6 * pow(max(1. - d * 1.6, 0.), 3.))); }   // beads: sky-filled drops with a sun glint
        else if(kind < 2.5){ float n = texture2D(uNoiseTex, vQ.xy * .23 + vR.xy * 3.).r, n2 = texture2D(uNoiseTex, vQ.xy * .6 + vR.yx * 5.).a;
          a = smoothstep(1., .1, d) * smoothstep(.34, .8, n * .7 + n2 * .3 + (1. - d) * .3) * vQ.w; if(a < .004) discard;
          float sun = .5 + .5 * dot(normalize(vW - cameraPosition), uSunDir); col = mix(uSkyCol * 1.3 + .22, uSunCol * .36 + .1, .55 + .3 * (n - .5)) * (1. + .6 * sun * sun); }
        else if(kind < 5.5){ float core = max(1. - d, 0.), hot = kind < 4.5 ? .55 : .22;                                                                            // embers and motes: light, not matter
          col = mix(${v3(cfg.pal.spark)}, vec3(1., .95, .8), core * core) * (pow(core, 3.) * 5. + core * .5) * hot * vQ.w * (1. - kFogAmt(vW));
          gl_FragColor = vec4(col, 0.); return; }
        else if(kind > 6.5){ float n = texture2D(uNoiseTex, vec2(vQ.x * .35 + vR.x * 7., vQ.y * .12 + vR.y * 3.)).a;                                                    // a sheet of falling water: streaky, sky-filled
          a = smoothstep(1., .3, abs(vQ.x)) * (1. - vQ.y * vQ.y) * smoothstep(.3, .7, n) * vQ.w * .55; if(a < .004) discard;
          col = uSkyCol * 1.2 + .1 + uSunCol * (.12 + .5 * pow(n, 5.)); }
        else { vec2 q = vQ.xy; float sh = (1. - q.y * q.y) * (.5 + .12 * sin(q.y * 9.)) - abs(q.x); if(sh < 0.) discard;                                           // a leaf: pointed oval with a midrib
          col = mix(vec3(.62, .05, .015), vec3(.95, .42, .03), vR.x); col = mix(col, vec3(.9, .7, .08), step(.72, vR.y)); col *= .6 + .4 * smoothstep(0., .1, abs(q.x));
          col *= uSkyCol * .7 + uSunCol * (.2 + .25 * vR.z); a = vQ.w; }
        col = kFog(col, vW); gl_FragColor = vec4(col * a, a); }` });
  D.fx = new THREE.Mesh(g, m); D.fx.frustumCulled = false; D.fx.renderOrder = 20; K.scene.add(D.fx);
}

// ---------------------------------------------------------------- per-dragon init / update / exports
const D = {};
const api = { head: new V3(), headDir: new V3(0, 0, 1), mouth: { pos: new V3(), dir: new V3(0, 0, 1) }, eye: [new V3(), new V3()], claw: [new V3(), new V3(), new V3(), new V3()], tail: new V3(), length: L + 9, bodyLength: L, radius, breath: 0, wet: s => wetA[Math.min(NS - 1, Math.max(0, Math.round(s / DS)))],
  spine: (s, out = new V3()) => spineAt(s, out), frame: (s, m = new M4()) => frameAt(s, m) };
function init() {
  const F0 = K.film.frame(K.film.T.key); if (cfg.state(F0)) updateSpine(F0);
  D.uGlow = { value: new THREE.Vector4(0, -.8, 1.1, 0) }; D.uEye = { value: new THREE.Vector4(0, .3, 1, 0) };
  D.uWetH = { value: new THREE.Vector4() }; D.uWetF = { value: new THREE.Vector4() }; D.uWetB = { value: new THREE.Vector4() };
  bakeTextures(D); buildBody(D); buildCrest(D); buildHead(D); buildHeadScales(D); buildMane(D); buildLegs(D); buildFx(D);
  D.roots = [D.tube, D.scales, D.plates, D.crest, D.tailFan, D.headG, D.headScales, D.mane, D.mane2, D.whiskers, D.fx, ...D.legs.map(l => l.R)];
  for (const o of [D.scales, D.plates, D.headScales]) o.renderOrder = -2; D.tube.renderOrder = 2; D.skull.renderOrder = 1;
}
function update(F) {
  const Dg = cfg.state(F), vis = !!Dg && Dg.vis !== false; if (D.vis !== vis) { D.vis = vis; for (const o of D.roots) o.visible = vis; } if (!vis) return;
  updateSpine(F);
  const Kd = api, t = F.t; UD.uDrg.value.x = clamp(Dg.speed, 8, 60); const br = sat(Dg.breath || 0), aimW = SPa.aimW; UD.uDrg.value.w = Dg.under ? 0 : .2 + .8 * Math.max(Dg.jaw, Dg.roar, br); g3(SP.P, 0, Kd.head); g3(SP.Z, 0, Kd.headDir); spineAt(L, Kd.tail);
  // head: rigid on the first spine frame; the jaw swings on its hinge
  frameAt(0, D.headG.matrix); D.headG.matrixWorldNeedsUpdate = true;
  const jaw = Math.max(Dg.jaw, br * .95) * .62 + .02 + .015 * Math.sin(t * 9.) * Math.max(Dg.roar, br); D.jawG.rotation.x = jaw;   // breathing: jaws wide
  UD.uJaw.value.set(HINGE[1], HINGE[2], Math.sin(jaw), Math.cos(jaw));
  // the breath lights throat and chest from inside: red — a steady roaring orange; gold — white-gold with an electric flicker
  const flick = cfg.name === 'rival' ? .5 + .5 * K.noise2(t * 37, 5.5) + (K.hash(Math.floor(t * 26), 9) > .62 ? .55 : 0) : .86 + .14 * Math.sin(t * 19.) + .1 * K.noise2(t * 9, 2.5);
  D.uGlow.value.w = .1 + .3 * Dg.jaw + .55 * Dg.roar * (.8 + .2 * Math.sin(t * 13.)) + 1.7 * br * flick; UD.uFx.value.x = br * flick;
  const wi = s => wetA[Math.min(NS - 1, Math.round(s / DS))]; D.uWetH.value.x = wi(0); D.uWetF.value.x = wi(SF); D.uWetB.value.x = wi(SH);
  // eyes: the pupil widens with the roar; a blink of the lids and the nictitating membrane every few seconds
  const bl = (((t + 2.8 + cfg.ph) % 3.9) + 3.9) % 3.9; D.uEye.value.x = smooth(0, .12, bl) * (1 - smooth(.16, .38, bl)); D.uEye.value.y = .22 + .15 * Dg.roar; D.uEye.value.w = .12 * Dg.roar + .9 * smooth(.02, .1, bl) * (1 - smooth(.12, .22, bl));
  D.headG.updateMatrixWorld(true); poseLegs(D, F);
  Kd.mouth.pos.set(0, -.7 - 3.2 * Math.sin(jaw * .5), 3.4 + 3.8 * HK).applyMatrix4(D.headG.matrix); g3(SP.Y, 0, _a); Kd.mouth.dir.copy(Kd.headDir).multiplyScalar(Math.cos(jaw * .5)).addScaledVector(_a, -Math.sin(jaw * .5));
  if (aimW > 0) { _b.copy(Dg.aim).sub(Kd.mouth.pos).normalize(); Kd.mouth.dir.lerp(_b, aimW).normalize(); } Kd.breath = br;
  Kd.eye[0].set(EYE[0] + .3, EYE[1], EYE[2] + .35).applyMatrix4(D.headG.matrix); Kd.eye[1].set(-EYE[0] - .3, EYE[1], EYE[2] + .35).applyMatrix4(D.headG.matrix);
  D.legs.forEach((g, i) => Kd.claw[i].set(0, -1.9, .5).applyMatrix4(g.Wr.matrixWorld));
  // level of detail by apparent distance: fewer, wider mane strands; far away the individual scales and the particles are switched off
  let dn = 1e9; for (let s = 0; s <= L; s += 24) dn = Math.min(dn, spineAt(s, _a).distanceTo(F.cam.pos)); dn *= F.cam.fov / 44;
  const lodN = lerp(1, .6, smooth(22, 44, dn)), lodF = lerp(1, .5, smooth(55, 130, dn)) * lerp(1, .3, smooth(150, 300, dn)), lod = lodN * lodF, far = smooth(170, 260, dn);
  UD.uDrg.value.y = 1 / Math.sqrt(lodF); UD.uDrg.value.z = far;        // thinned first (fewer fragments), widened only once strands are sub-pixel
  D.mane.geometry.instanceCount = Math.ceil(D.mane.geometry.userData.n * lod); D.mane2.geometry.instanceCount = Math.ceil(D.mane2.geometry.userData.n * lod);
  D.scales.visible = D.headScales.visible = far < 1; D.fx.visible = dn < 320;
  // outside the sun's shadow box nothing needs to be drawn into the shadow map
  const e = K.env; let inBox = false; for (let s = 0; s <= L && !inBox; s += 24) { spineAt(s, _a).sub(e.shadowFocus); inBox = Math.max(Math.abs(_a.x), Math.abs(_a.y), Math.abs(_a.z)) < e.shadowSize * 1.5 + 30; }
  if (D.inBox !== inBox) { D.inBox = inBox; for (const o of D.roots) o.traverse(m => { if (m.isMesh) { if (m.userData.cast === undefined) m.userData.cast = m.castShadow; m.castShadow = inBox && m.userData.cast; } }); }
}
return { init, update, api, D };
}

// ============================================================================ the two dragons
const HERO = { name: 'hero', L: 146, girth: 1, sail: 1, tailFan: 1, fork: .45, tines: 0, wave: 1, coil: 5.2, coilAt: .5, ph: 0,
  pos: (t, o) => K.film.dragonPos(t, o), state: F => F.dragon, other: F => F.rival,
  pal: {
    scA: [.50, .012, .016], scB: [.80, .065, .02], scD: [.085, .004, .008], scBelly: [.80, .42, .10], film1: [.95, .40, .04], film2: [.62, .015, .2], film: [.4, .3], scRough: .1, scMetal: .22,
    edge: [1, .62, .16], pearl: [.92, .80, .58], pearlGlow: [.55, .36, .12],
    plA: [.66, .44, .17], plB: [.95, .82, .54], plEdge: [.55, .10, .03],
    sail: [[0, [.004, .13, .15]], [.35, [.01, .42, .40]], [.7, [.10, .68, .55]], [.9, [.95, .70, .25]], [1, [1, .95, .78]]], spineA: [.95, .58, .15], spineB: [1, .9, .68],
    skA: [.48, .012, .016], skB: [.78, .07, .02], skD: [.08, .004, .008], skBelly: [.84, .62, .30], skLip: [.035, .003, .005],
    antA: [.30, .13, .025], antB: [1, .88, .58], clawA: [.8, .45, .08], clawB: [1, .9, .64],
    irisA: [1, .82, .2], irisB: [.95, .40, .02], irisD: [.3, .05, 0], irisC: [.6, .9, .4],
    maneRoot: [1, .93, .70], maneMid: [.98, .62, .12], maneMid2: [.92, .26, .02], maneTip: [.55, .025, .01], maneInner: [.2, .07, .05],
    whA: [.85, .42, .06], whB: [1, .8, .42], whC: [1, .95, .8], breath: [1, .42, .04], spark: [1, .5, .08], orn: [1, .7, .22],
  } };
const RIVAL = { name: 'rival', head: 1, muzzle: 1.22, narrow: .16, L: 172, girth: .8, sail: 1.45, tailFan: 1.7, fork: .85, tines: 2, wave: 1.15, coil: 6.5, coilAt: .42, ph: 2.1,
  pos: (t, o) => K.film.rivalPos(t, o), state: F => K.film.rivalPos ? F.rival : null, other: F => F.dragon,
  pal: {
    scA: [.74, .38, .035], scB: [.88, .62, .2], scD: [.2, .08, .012], scBelly: [.95, .84, .58], film1: [1, .8, .4], film2: [.8, .3, .12], film: [.35, .4], scRough: .2, scMetal: .5,
    edge: [.14, .06, .012], pearl: [.85, .92, 1], pearlGlow: [.25, .5, .7],
    plA: [.7, .6, .42], plB: [.98, .95, .86], plEdge: [.35, .2, .05],
    sail: [[0, [.03, .1, .22]], [.35, [.15, .42, .68]], [.7, [.55, .78, .95]], [.9, [.95, .97, 1]], [1, [1, 1, 1]]], spineA: [.75, .78, .85], spineB: [1, 1, 1],
    skA: [.72, .38, .04], skB: [.88, .62, .22], skD: [.2, .08, .012], skBelly: [.97, .9, .7], skLip: [.09, .04, .008],
    antA: [.3, .2, .08], antB: [.97, .97, 1], clawA: [.6, .62, .7], clawB: [1, 1, 1],
    irisA: [.8, .96, 1], irisB: [.12, .5, .95], irisD: [0, .06, .3], irisC: [1, 1, 1],
    maneRoot: [.62, .66, .76], maneMid: [.9, .92, .97], maneMid2: [.97, .98, 1], maneTip: [1, 1, 1], maneInner: [.3, .34, .45],
    whA: [.7, .73, .8], whB: [.95, .96, 1], whC: [1, 1, 1], breath: [.2, .7, 1], spark: [.6, .85, 1], orn: [.9, .93, 1],
  } };
const hero = makeDragon(HERO), rival = makeDragon(RIVAL);
K.dragon = hero.api; K.rival = rival.api;
K.reg('dragon', {
  init() { hero.init(); try { rival.init(); rival.ok = true; } catch (e) { K.fail('dragon.rival.init', e); } if (K.debug) { K.debug.dragon = hero.D; K.debug.rival = rival.D; } },
  update(F) { hero.update(F); if (rival.ok) rival.update(F); }
});
