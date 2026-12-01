// Hero material, after the Heraclos (2018) toon recipe (see ~/heraclos-remix/src/toon.js), adapted to this world:
//  - gradient toon diffuse: one soft-edged step, the shade stays light (70 %) like a watercolour wash;
//  - a 3D noise glued to the body (bind-pose space) breaks the lit area into painted pigment, it never swims;
//  - hemispheric ambient (sky above, warm water below) instead of a flat ambient;
//  - shadows are TINTED (dusty lilac), never grey;
//  - a warm rim from the low sun, and the same aerial haze as the world;
//  - wind flutter on curls and trouser hems; optional ink outline (inverted hull bound to the same skeleton).
import * as THREE from 'three';

export const heroUniforms = {
  uSunView: { value: new THREE.Vector3(0, 0.5, -1) },   // sun direction in view space (updated per frame)
  uUpView: { value: new THREE.Vector3(0, 1, 0) },
  uSky: { value: new THREE.Color(0xf6dccd) },
  uGround: { value: new THREE.Color(0x8a5a5a) },
  uShade: { value: new THREE.Color(0xcdb3bc) },           // dusty lilac shade
  uRim: { value: new THREE.Color(0xffc8a6) },
  uRimAmount: { value: 0.32 },
  uStep: { value: 0.74 },                                 // shade level (Heraclos: 0.7)
  uNoise: { value: new THREE.Vector3(9.0, 0.22, 0.6) },   // frequency, amount, mask
  uHaze: { value: new THREE.Color(0xc49a8c) },
  uHazeNear: { value: 260 }, uHazeFar: { value: 2600 },
  uWind: { value: new THREE.Vector4(0.3, 0, 0, 0) },
  uInk: { value: new THREE.Color(0x8f7074) },
  // closed hands: this rig has no finger bones, so the fingers are folded toward the palm in the vertex shader
  uHandP: { value: [new THREE.Vector3(), new THREE.Vector3()] }, uHandD: { value: [new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 1, 0)] },
  uHandA: { value: [new THREE.Vector3(1, 0, 0), new THREE.Vector3(1, 0, 0)] }, uHandI: { value: new THREE.Vector2(-1, -1) },
  uHandLen: { value: new THREE.Vector2(1, 1) }, uCurl: { value: 0 },
  // the arms' own turn (this rig has no twist bones): 4 limbs (left arm, right arm, left forearm + hand, right forearm + hand),
  // each with its line in the bind pose (from, direction, length), the bones it concerns and the turn at its two ends
  uTwP: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }, uTwD: { value: [0, 1, 2, 3].map(() => new THREE.Vector3(0, 1, 0)) }, uTwL: { value: new THREE.Vector4(1, 1, 1, 1) },
  uTwA0: { value: new THREE.Vector4() }, uTwA1: { value: new THREE.Vector4() }, uTwI0: { value: new THREE.Vector4(-1, -1, -1, -1) }, uTwI1: { value: new THREE.Vector4(-1, -1, -1, -1) },
  uTop0: { value: new THREE.Vector3(0.807, 0.179, 0.119) }, uPants0: { value: new THREE.Vector3(0.989, 0.861, 0.647) },   // the painted colours to replace (linear), per body
  // her clothes take the colours of each new world (the painted texture's own shading is kept)
  uTop: { value: new THREE.Color().setRGB(0.91, 0.46, 0.38, THREE.SRGBColorSpace) }, uPants: { value: new THREE.Color().setRGB(0.99, 0.94, 0.83, THREE.SRGBColorSpace) },
};

const windGLSL = /* glsl */`
  uniform vec4 uWind; uniform float uMinY, uH;
  uniform vec3 uHandP[2], uHandD[2], uHandA[2]; uniform vec2 uHandI, uHandLen; uniform float uCurl;
  vec3 rotA(vec3 v, vec3 a, float ang){ float c = cos(ang), s = sin(ang); return v * c + cross(a, v) * s + a * dot(a, v) * (1. - c); }
  // The fingers curl toward the palm (this rig has no finger bones): beyond the knuckles the hand is bent like a blade
  // of grass, with one even curve, so the fingers keep their length and their thickness (a loose, half-closed hand).
  void curlHands(inout vec3 p, inout vec3 nrm){
    #ifdef USE_SKINNING
    for (int h = 0; h < 2; h++) {
      float idx = h == 0 ? uHandI.x : uHandI.y, L = h == 0 ? uHandLen.x : uHandLen.y;
      float w = dot(skinWeight, vec4(equal(skinIndex, vec4(idx))));
      if (w < 0.05) continue;
      vec3 K = uHandP[h] + uHandD[h] * (L * 0.44), q = p - K;       // (the knuckle line)
      float s = dot(q, uHandD[h]);
      if (s <= 0.0) continue;
      float th = uCurl * 2.2 * (s / (L * 0.56)) * smoothstep(0.3, 0.8, w);   // the turn grows evenly along the finger
      if (th < 1e-4) continue;
      vec3 N = cross(uHandA[h], uHandD[h]);                          // (toward the palm)
      float hgt = dot(q, N), wid = dot(q, uHandA[h]), R = s / th;
      p = K + uHandD[h] * ((R - hgt) * sin(th)) + N * (R - (R - hgt) * cos(th)) + uHandA[h] * wid;
      nrm = rotA(nrm, uHandA[h], th);
    }
    #endif
  }
  // An arm that turns about itself (the palm toward the water, the elbow toward the outside): the turn is spread along the
  // limb, as on a real arm where the wrist turns and the elbow does not, and it is applied to each bone's own share of
  // the vertex, so the limb keeps its roundness at the shoulder, the elbow and the wrist (no pinched, wrung joints).
  #ifdef USE_SKINNING
  uniform vec3 uTwP[4], uTwD[4]; uniform vec4 uTwL, uTwA0, uTwA1, uTwI0, uTwI1;
  void armTwist(float bone, inout vec3 p, inout vec3 n){
    for (int h = 0; h < 4; h++) {
      if (bone != uTwI0[h] && bone != uTwI1[h]) continue;
      float a = mix(uTwA0[h], uTwA1[h], smoothstep(0.1, 0.9, dot(p - uTwP[h], uTwD[h]) / uTwL[h]));
      p = uTwP[h] + rotA(p - uTwP[h], uTwD[h], a); n = rotA(n, uTwD[h], a);
      return;
    }
  }
  vec3 skinArms(vec3 p, inout vec3 n, mat4 bx, mat4 by, mat4 bz, mat4 bw){
    vec3 P = vec3(0.), N = vec3(0.);
    for (int c = 0; c < 4; c++) {
      float w = skinWeight[c]; if (w <= 0.) continue;
      vec3 pc = p, nc = n; armTwist(skinIndex[c], pc, nc);
      mat4 m = c == 0 ? bx : c == 1 ? by : c == 2 ? bz : bw;
      P += (m * (bindMatrix * vec4(pc, 1.))).xyz * w; N += (m * (bindMatrix * vec4(nc, 0.))).xyz * w;
    }
    n = (bindMatrixInverse * vec4(N, 0.)).xyz;
    return (bindMatrixInverse * vec4(P, 1.)).xyz;
  }
  #endif
  float hn(vec3 p){ return sin(p.x * 7.1 + uWind.w * 5.3) * sin(p.y * 9.3 - uWind.w * 6.1) * sin(p.z * 8.7 + uWind.w * 4.4); }
  vec3 flutter(vec3 p){
    float yN = (p.y - uMinY) / uH;
    float hair = smoothstep(0.80, 0.90, yN);
    float hem = smoothstep(0.10, 0.17, yN) * (1. - smoothstep(0.20, 0.30, yN));
    float w = (hair * 0.55 + hem) * uWind.x;
    return vec3(hn(p * 3.0), 0.3 * hn(p * 2.3 + 1.7), hn(p * 2.7 + 3.1)) * w * uH * 0.010
         + vec3(0., 0., -w * uH * 0.008 * (0.6 + 0.4 * sin(uWind.w * 3.0 + p.y * 4.0)));
  }`;

const vert = /* glsl */`
  #include <common>
  #include <uv_pars_vertex>
  #include <skinning_pars_vertex>
  ${windGLSL}
  varying vec3 vN, vV, vObj; varying float vD;
  void main(){
    #include <uv_vertex>
    #include <beginnormal_vertex>
    vec3 cp = position; curlHands(cp, objectNormal);
    #include <skinbase_vertex>
    #ifdef USE_SKINNING
    cp = skinArms(cp, objectNormal, boneMatX, boneMatY, boneMatZ, boneMatW);
    #endif
    #include <defaultnormal_vertex>
    #include <begin_vertex>
    transformed = cp;
    vObj = position;
    transformed += flutter(position);
    #include <project_vertex>
    vN = normalize(transformedNormal); vV = -mvPosition.xyz; vD = -mvPosition.z;
  }`;

const frag = /* glsl */`
  #include <common>
  #include <uv_pars_fragment>
  uniform sampler2D map; uniform vec3 uSunView, uUpView, uSky, uGround, uShade, uRim, uHaze, uTop, uPants, uTop0, uPants0; uniform float uRimAmount, uStep, uHazeNear, uHazeFar;
  uniform vec3 uNoise; uniform float uH;
  varying vec3 vN, vV, vObj; varying float vD;
  vec4 m289(vec4 x){ return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 perm(vec4 x){ return m289(((x * 34.0) + 1.0) * x); }
  float noise3(vec3 p){
    vec3 a = floor(p); vec3 d = p - a; d = d * d * (3.0 - 2.0 * d);
    vec4 b = a.xxyy + vec4(0.0, 1.0, 0.0, 1.0); vec4 k1 = perm(b.xyxy); vec4 k2 = perm(k1.xyxy + b.zzww);
    vec4 c = k2 + a.zzzz; vec4 k3 = perm(c); vec4 k4 = perm(c + 1.0);
    vec4 o1 = fract(k3 * (1.0 / 41.0)); vec4 o2 = fract(k4 * (1.0 / 41.0)); vec4 o3 = o2 * d.z + o1 * (1.0 - d.z);
    vec2 o4 = o3.yw * d.x + o3.xz * (1.0 - d.x); return o4.y * d.y + o4.x * (1.0 - d.y);
  }
  void main(){
    vec3 n = normalize(vN) * (float(gl_FrontFacing) * 2.0 - 1.0);
    vec3 v = normalize(vV);
    vec3 base = texture2D(map, vUv).rgb;
    {
      // recolour her top and her trousers (found by their painted colours, which each body declares), keeping the painted variations
      float mt = 1.0 - smoothstep(0.10, 0.215, distance(base, uTop0)), mp = 1.0 - smoothstep(0.08, 0.18, distance(base, uPants0));
      base = mix(base, base / max(uTop0, vec3(0.03)) * uTop, mt);
      base = mix(base, base / max(uPants0, vec3(0.03)) * uPants, mp);
    }
    // ---- painted look (same hand as the watercolour clouds)
    vec3 q = vObj / uH;
    // flatten the texture into a few washes: keep its hue, calm its value noise
    float lb = dot(base, vec3(0.299, 0.587, 0.114));
    base = mix(base, base / max(lb, 0.05) * (floor(lb * 5.0 + 0.5) / 5.0 * 0.6 + lb * 0.4), 0.55);
    // brush strokes glued to the body: long streaks that follow the limbs (stretched noise), crossing at another angle
    float s1 = noise3(q * vec3(14.0, 70.0, 14.0)), s2 = noise3(q * vec3(55.0, 12.0, 55.0) + 7.3);
    float strokes = mix(s1, s2, smoothstep(0.3, 0.7, abs(n.y)));
    // a wobbly, hand-painted terminator instead of a clean toon line
    float ndl = dot(n, uSunView), x = ndl * 0.5 + 0.5;
    float wob = (noise3(q * 9.0) - 0.5) * 0.035 + (strokes - 0.5) * 0.008;
    float lit = smoothstep(0.585, 0.615, x + wob);
    // painted pigment: noise glued to the body, stronger in the light
    float nz = noise3(q * uNoise.x * 10.0) * uNoise.y;
    float irr = mix(uStep, 1.0, lit);
    irr = min(irr + nz * max(ndl, 0.0) * uNoise.z, 1.08);
    irr *= 0.985 + 0.025 * strokes;   // lighter: the strokes were reading as lines on her (Lovis)
    // a second, deeper band where the form turns fully away from the sun (core shadow), soft-edged
    float core = smoothstep(0.30, 0.27, x + wob);
    irr *= 1.0 - core * 0.12;
    // tinted shade + hemispheric ambient (sky above, warm water bounce below)
    vec3 hemi = mix(uGround, uSky, dot(n, uUpView) * 0.5 + 0.5);
    vec3 shadeTint = mix(uShade, vec3(1.0), lit);
    vec3 c = base * irr * shadeTint * mix(vec3(1.0), hemi, 0.25) * 1.06;
    // watercolour wet edge: pigment pools along the border of the shade wash (darker, warmer)
    float edge = smoothstep(0.07, 0.0, abs(x + wob - 0.6));
    c *= mix(vec3(1.0), vec3(0.86, 0.76, 0.80), edge * 0.18);
    // granulation in the shade: tiny pigment grains settle where the wash is
    float gr = noise3(q * 260.0);
    c *= 1.0 - (1.0 - lit) * smoothstep(0.55, 0.85, gr) * 0.04;
    // colour blooms like wet watercolour: peach/rose in the light, lilac/blue in the shade, glued to the body
    float bl = noise3(q * 6.0 + 3.1), bl2 = noise3(q * 11.0 - 1.7);
    c *= mix(vec3(1.0), mix(vec3(0.94, 0.92, 1.04), vec3(1.05, 0.98, 0.94), lit), smoothstep(0.35, 0.75, bl) * 0.4);
    c = mix(c, c * vec3(1.06, 0.98, 1.02) + vec3(0.03, 0.015, 0.0) * lit, smoothstep(0.5, 0.8, bl2) * 0.6);
    // warm light / cool shade split like the clouds
    c *= mix(vec3(0.97, 0.95, 1.03), vec3(1.04, 1.0, 0.95), lit);
    // warm rim from the low sun side
    float fr = 1.0 - max(dot(n, v), 0.0);
    float rim = smoothstep(0.62, 0.70, fr) * smoothstep(0.35, 0.6, dot(n, uSunView) * 0.5 + 0.5);
    float sheen = pow(fr, 3.0) * 0.35;
    c += uRim * (rim * 0.55 + sheen) * uRimAmount * 1.6;
    c = mix(c, uHaze, smoothstep(uHazeNear, uHazeFar, vD) * 0.85);
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`;

const inkVert = /* glsl */`
  #include <common>
  #include <skinning_pars_vertex>
  ${windGLSL}
  uniform float uInkW;
  void main(){
    #include <beginnormal_vertex>
    vec3 cp = position; curlHands(cp, objectNormal);
    #include <skinbase_vertex>
    #ifdef USE_SKINNING
    cp = skinArms(cp, objectNormal, boneMatX, boneMatY, boneMatZ, boneMatW);
    #endif
    #include <begin_vertex>
    transformed = cp;
    float iw = 0.35 + 0.9 * (sin(position.y * 41.0 + position.x * 17.0) * 0.5 + 0.5) * (sin(position.y * 13.0 - position.z * 23.0) * 0.5 + 0.5);
    transformed += flutter(position) + normalize(objectNormal) * uInkW * iw;
    #include <project_vertex>
  }`;
const inkFrag = /* glsl */`uniform vec3 uInk; void main(){ gl_FragColor = vec4(uInk, 1.0);
  #include <colorspace_fragment>
}`;

// the board: same painted toon, no flutter, texture calmed toward ivory (the generated one has grey smudges)
export function makeBoardMaterial(map) {
  const m = makeHeroMaterial(map, new THREE.Box3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(1, 1, 1)));
  m.uniforms.uWind = { value: new THREE.Vector4(0, 0, 0, 0) };
  m.uniforms.uIvory = { value: new THREE.Color(0xd9c7ad) };
  m.fragmentShader = m.fragmentShader.replace('vec3 base = texture2D(map, vUv).rgb;', 'vec3 base = mix(uIvory, texture2D(map, vUv).rgb * 0.9, 0.3);')
    .replace('uniform sampler2D map;', 'uniform sampler2D map; uniform vec3 uIvory;');
  return m;
}
export function makeHeroMaterial(map, bb, own = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...heroUniforms, ...own, map: { value: map }, uMinY: { value: bb.min.y }, uH: { value: bb.max.y - bb.min.y } },
    vertexShader: vert, fragmentShader: frag, defines: { USE_UV: '' },
  });
}

// thin ink contour: inverted hull bound to the same skeleton (width in the mesh's own units)
export function addInk(mesh, bb, width, own = {}) {
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...heroUniforms, ...own, uMinY: { value: bb.min.y }, uH: { value: bb.max.y - bb.min.y }, uInkW: { value: width } },
    vertexShader: inkVert, fragmentShader: inkFrag, side: THREE.BackSide,
  });
  const ink = new THREE.SkinnedMesh(mesh.geometry, mat);
  ink.bind(mesh.skeleton, mesh.bindMatrix);
  ink.frustumCulled = false;
  ink.position.copy(mesh.position); ink.quaternion.copy(mesh.quaternion); ink.scale.copy(mesh.scale);
  mesh.parent.add(ink);
  return ink;
}

// measure each hand in the mesh's bind space: wrist, finger direction, length, and the side-to-side axis to fold around
// (U: the uniforms to fill: each surfer has her own body, so her own hands; front: where her front is, in the mesh's
// bind space: in this A-pose the palms face the front). Returns each palm's facing direction, in the bind space.
export function setupHands(mesh, U = heroUniforms, front = new THREE.Vector3(0, 0, 1)) {
  const sk = mesh.skeleton, g = mesh.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight;
  if (!sk || !SI) return null;
  let ok = 0; const palms = [null, null];
  ['LeftHand', 'RightHand'].forEach((name, h) => {
    const bi = sk.bones.findIndex(b => b.name === name); if (bi < 0) return;
    const fi = sk.bones.findIndex(b => b.name === name.replace('Hand', 'ForeArm'));
    const pts = [], fore = [], v = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) for (let c = 0; c < 4; c++) {
      const k = SI.getComponent(i, c), w = SW.getComponent(i, c);
      if (k === bi && w > 0.5) { pts.push(v.fromBufferAttribute(P, i).clone()); break; }
      if (k === fi && w > 0.6) { fore.push(v.fromBufferAttribute(P, i).clone()); break; }
    }
    if (pts.length < 10 || fore.length < 10) return;
    const mean = a => a.reduce((s, p) => s.add(p), new THREE.Vector3()).multiplyScalar(1 / a.length);
    const cen = mean(pts), dir = cen.clone().sub(mean(fore)).normalize();
    // in the mesh's own units: the wrist is where the hand's vertices begin along the forearm direction
    let d0 = 1e9, d1 = -1e9; for (const p of pts) { const d = p.clone().sub(cen).dot(dir); d0 = Math.min(d0, d); d1 = Math.max(d1, d); }
    const wrist = cen.clone().addScaledVector(dir, d0), L = d1 - d0;
    // principal spread across the hand (perpendicular to the fingers) = the knuckle line to fold around
    const res = pts.map(p => { const r = p.clone().sub(cen); return r.sub(dir.clone().multiplyScalar(r.dot(dir))); });
    let ax = new THREE.Vector3(1, 0.3, 0.2).normalize();
    for (let it = 0; it < 30; it++) { const nx = new THREE.Vector3(); for (const r of res) nx.addScaledVector(r, r.dot(ax)); ax = nx.normalize(); }
    // fold toward the palm (the hand's flat side that faces her front)
    const n = new THREE.Vector3().crossVectors(ax, dir);
    if (n.dot(front) < 0) { ax.negate(); n.negate(); }
    palms[h] = n.normalize();
    U.uHandP.value[h].copy(wrist); U.uHandD.value[h].copy(dir); U.uHandA.value[h].copy(ax);
    if (h === 0) { U.uHandI.value.x = bi; U.uHandLen.value.x = L; } else { U.uHandI.value.y = bi; U.uHandLen.value.y = L; }
    ok++;
  });
  if (ok) U.uCurl.value = 0.85;
  return palms;
}

// the lines the arms turn about, in the mesh's bind space: shoulder -> elbow (bone: the arm) and elbow -> wrist (bones:
// the forearm and the hand), for each side
export function setupArmTwist(mesh, U = heroUniforms) {
  const sk = mesh.skeleton; if (!sk || !mesh.geometry.attributes.skinIndex) return false;
  const idx = n => sk.bones.findIndex(b => b.name === n);
  const bi = new THREE.Matrix4().copy(mesh.bindMatrix).invert();   // (not mesh.bindMatrixInverse: an attached mesh keeps there the inverse of its place in the world)
  const at = i => new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(sk.boneInverses[i]).invert()).applyMatrix4(bi);
  let ok = 0;
  ['Left', 'Right'].forEach((sd, h) => {
    const a = idx(sd + 'Arm'), f = idx(sd + 'ForeArm'), w = idx(sd + 'Hand'); if (a < 0 || f < 0 || w < 0) return;
    const S = at(a), E = at(f), W = at(w);
    U.uTwP.value[h].copy(S); U.uTwD.value[h].copy(E).sub(S).normalize(); U.uTwL.value.setComponent(h, E.distanceTo(S)); U.uTwI0.value.setComponent(h, a); U.uTwI1.value.setComponent(h, -1);
    U.uTwP.value[2 + h].copy(E); U.uTwD.value[2 + h].copy(W).sub(E).normalize(); U.uTwL.value.setComponent(2 + h, W.distanceTo(E)); U.uTwI0.value.setComponent(2 + h, f); U.uTwI1.value.setComponent(2 + h, w);
    ok++;
  });
  return ok === 2;
}
