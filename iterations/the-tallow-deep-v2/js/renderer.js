import { CELL, TAU, clamp, M4, SETTINGS } from './core.js';
import { TS } from './textures.js';

/* =====================================================================
   RENDERER (WebGL2)
   Forward-lit world with per-pixel point lights. Walls cast exact
   shadows via a DDA march through the level grid; creatures cast
   shadows as analytic cylinders. Scene renders to a low-res HDR
   target, then bloom + a filmic, dithered composite.
   ===================================================================== */
const MAXL = 16, MAXO = 8;
const SH_WORLD_VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNrm;
layout(location=2) in vec2 aUV;
layout(location=3) in float aLayer;
layout(location=4) in float aAO;
layout(location=5) in vec3 aTan;
uniform mat4 uVP, uModel;
uniform vec2 uSnap;
uniform float uTime, uWobble;
out vec3 vW; out vec3 vN; out vec3 vT; out vec2 vUV; flat out float vL; out float vAO;
void main(){
  vec4 wp = uModel * vec4(aPos, 1.0);
  mat3 m = mat3(uModel);
  vN = m * aNrm; vT = m * aTan;
  if (uWobble > 0.0) wp.xyz += normalize(vN) * sin(uTime * 1.7 + wp.y * 2.3 + wp.x * 1.3 + wp.z * 1.1) * uWobble;
  vW = wp.xyz; vUV = aUV; vL = aLayer; vAO = aAO;
  vec4 cp = uVP * wp;
  if (uSnap.x > 0.0) cp.xy = floor(cp.xy / cp.w * uSnap + 0.5) / uSnap * cp.w;
  gl_Position = cp;
}`;
const SH_WORLD_FS = `#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec3 vW; in vec3 vN; in vec3 vT; in vec2 vUV; flat in float vL; in float vAO;
uniform sampler2DArray uAlb, uNrmT;
uniform sampler2D uGrid;
uniform vec3 uGridInfo;
uniform int uNL;
uniform vec4 uLP[${MAXL}];
uniform vec4 uLC[${MAXL}];
uniform int uNO;
uniform vec4 uOcc[${MAXO}];
uniform int uSelf;
uniform vec3 uCam, uFogC, uAmb;
uniform float uFogD, uNear, uTime;
uniform vec4 uTint;
uniform vec4 uEmis;
out vec4 oC;
float bayer4(vec2 p){
  ivec2 q = ivec2(mod(p, 4.0));
  int i = q.x + q.y * 4;
  float m[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
  return (m[i] + 0.5) / 16.0;
}
float gridShadow(vec2 p, vec2 l){
  ivec2 c = ivec2(floor(p)); ivec2 lc = ivec2(floor(l));
  if (c == lc) return 1.0;
  vec2 d = l - p;
  ivec2 st = ivec2(d.x > 0.0 ? 1 : -1, d.y > 0.0 ? 1 : -1);
  vec2 ad = max(abs(d), vec2(1e-5));
  vec2 tD = 1.0 / ad;
  vec2 fr = p - vec2(c);
  vec2 tM = vec2(d.x > 0.0 ? 1.0 - fr.x : fr.x, d.y > 0.0 ? 1.0 - fr.y : fr.y) * tD;
  for (int i = 0; i < 24; i++){
    float t;
    if (tM.x < tM.y){ t = tM.x; tM.x += tD.x; c.x += st.x; } else { t = tM.y; tM.y += tD.y; c.y += st.y; }
    if (t > 1.0 || c == lc) return 1.0;
    if (texelFetch(uGrid, c, 0).r > 0.5) return 0.0;
  }
  return 1.0;
}
float occShadow(vec3 p, vec3 l){
  float s = 1.0;
  for (int i = 0; i < ${MAXO}; i++){
    if (i >= uNO) break;
    if (i == uSelf) continue;
    vec4 o = uOcc[i];
    vec2 a = p.xz, ab = l.xz - p.xz; float L2 = dot(ab, ab);
    if (L2 < 1e-4) continue;
    float t = clamp(dot(o.xy - a, ab) / L2, 0.0, 1.0);
    float dist = length(o.xy - (a + ab * t));
    float y = mix(p.y, l.y, t);
    if (t > 0.02 && t < 0.98 && y < o.w) s *= smoothstep(o.z * 0.55, o.z * 1.05, dist);
  }
  return s;
}
void main(){
  vec4 a = texture(uAlb, vec3(vUV, vL));
  if (a.a < 0.5) discard;
  if (uTint.a > 0.0 && bayer4(gl_FragCoord.xy) < uTint.a) discard;
  vec3 alb = a.rgb * uTint.rgb;
  float emis = clamp((1.0 - a.a) * 2.0, 0.0, 1.0);
  float dc = length(uCam - vW);
  float fog = exp(-dc * uFogD);
  if (uEmis.a > 0.5){ oC = vec4(mix(uFogC, alb * uEmis.rgb, max(fog, 0.3)), 1.0); return; }
  vec4 nt = texture(uNrmT, vec3(vUV, vL));
  vec3 Ng = normalize(vN);
  if (!gl_FrontFacing) Ng = -Ng;
  vec3 T = vT - Ng * dot(Ng, vT); float tl = length(T); T = tl > 1e-4 ? T / tl : vec3(1.0, 0.0, 0.0);
  vec3 B = cross(T, Ng);
  vec3 tn = nt.xyz * 2.0 - 1.0;
  vec3 N = normalize(T * tn.x + B * tn.y + Ng * tn.z);
  float gloss = nt.a;
  vec3 V = (uCam - vW) / max(dc, 1e-4);
  vec3 col = alb * mix(uAmb * 0.55, uAmb, N.y * 0.5 + 0.5) * vAO;
  col += alb * uNear * exp(-dc * 0.42) * (0.55 + 0.45 * max(dot(N, V), 0.0)) * vAO;
  vec2 pc = (vW.xz + Ng.xz * 0.05) / uGridInfo.z;
  for (int i = 0; i < ${MAXL}; i++){
    if (i >= uNL) break;
    vec3 Lv = uLP[i].xyz - vW;
    float r = uLP[i].w;
    float d2 = dot(Lv, Lv);
    if (d2 > r * r) continue;
    float d = sqrt(d2);
    vec3 L = Lv / max(d, 1e-4);
    if (dot(Ng, L) < -0.05) continue;
    float wrap = clamp((dot(N, L) + 0.25) / 1.25, 0.0, 1.0);
    if (wrap <= 0.0) continue;
    float x = d / r;
    float win = clamp(1.0 - x * x * x * x, 0.0, 1.0); win *= win;
    float att = win / (1.0 + d2 * uLC[i].w);
    float sh = gridShadow(pc, uLP[i].xz / uGridInfo.z);
    if (sh <= 0.0) continue;
    sh *= occShadow(vW, uLP[i].xyz);
    vec3 H = normalize(L + V);
    float sp = pow(max(dot(N, H), 0.0), 6.0 + gloss * 60.0) * gloss * 1.4;
    col += uLC[i].rgb * att * sh * (alb * wrap * vAO + sp * wrap);
  }
  col += alb * emis * 2.2 + uEmis.rgb * alb;
  oC = vec4(mix(uFogC, col, fog), 1.0);
}`;
const SH_PART_VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 aC;
layout(location=1) in vec4 aPS;
layout(location=2) in vec4 aCol;
layout(location=3) in vec4 aM;
uniform mat4 uVP; uniform vec3 uR, uU, uCam; uniform vec4 uLant; uniform vec3 uLantC; uniform vec3 uAmbP; uniform float uFogD;
out vec2 vUV; out vec4 vCol; out float vFog; out float vAdd;
void main(){
  float c = cos(aM.y), s = sin(aM.y);
  vec2 q = vec2(aC.x * c - aC.y * s, aC.x * s + aC.y * c);
  bool flatQ = aM.z > 1.5;
  vec3 ax = flatQ ? vec3(1.0, 0.0, 0.0) : uR, ay = flatQ ? vec3(0.0, 0.0, -1.0) : uU;
  vec3 wp = aPS.xyz + (ax * q.x + ay * q.y) * aPS.w;
  gl_Position = uVP * vec4(wp, 1.0);
  vec2 cell = vec2(mod(aM.x, 4.0), floor(aM.x / 4.0));
  vUV = (cell + vec2(aC.x * 0.5 + 0.5, 0.5 - aC.y * 0.5)) * 0.25;
  vec4 col = aCol;
  if (mod(aM.z, 2.0) > 0.5){ float d = length(aPS.xyz - uLant.xyz); float at = clamp(1.0 - d / uLant.w, 0.0, 1.0); col.rgb *= uLantC * at * at + uAmbP; }
  vCol = col; vAdd = aM.w;
  vFog = exp(-length(uCam - aPS.xyz) * uFogD * 0.8);
}`;
const SH_PART_FS = `#version 300 es
precision highp float;
uniform sampler2D uSpr;
in vec2 vUV; in vec4 vCol; in float vFog; in float vAdd;
out vec4 oC;
void main(){
  vec4 t = texture(uSpr, vUV);
  float a = vCol.a * t.a;
  if (a < 0.004) discard;
  oC = vec4(vCol.rgb * t.rgb * a * vFog, vAdd > 0.5 ? 0.0 : a);
}`;
const SH_FS_VS = `#version 300 es
precision highp float;
const vec2 P[3] = vec2[3](vec2(-1.0,-1.0), vec2(3.0,-1.0), vec2(-1.0,3.0));
out vec2 vUV;
void main(){ vec2 p = P[gl_VertexID]; vUV = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;
const SH_BRIGHT_FS = `#version 300 es
precision highp float;
uniform sampler2D uTex; uniform vec2 uTexel; uniform float uThr;
in vec2 vUV; out vec4 oC;
void main(){
  vec3 c = texture(uTex, vUV + uTexel * vec2(-0.5,-0.5)).rgb + texture(uTex, vUV + uTexel * vec2(0.5,-0.5)).rgb
         + texture(uTex, vUV + uTexel * vec2(-0.5,0.5)).rgb + texture(uTex, vUV + uTexel * vec2(0.5,0.5)).rgb;
  c *= 0.25;
  float l = max(c.r, max(c.g, c.b));
  oC = vec4(c * smoothstep(uThr, uThr + 0.8, l), 1.0);
}`;
const SH_BLUR_FS = `#version 300 es
precision highp float;
uniform sampler2D uTex; uniform vec2 uDir;
in vec2 vUV; out vec4 oC;
void main(){
  vec3 c = texture(uTex, vUV).rgb * 0.227027;
  c += (texture(uTex, vUV + uDir * 1.3846153846).rgb + texture(uTex, vUV - uDir * 1.3846153846).rgb) * 0.3162162162;
  c += (texture(uTex, vUV + uDir * 3.2307692308).rgb + texture(uTex, vUV - uDir * 3.2307692308).rgb) * 0.0702702703;
  oC = vec4(c, 1.0);
}`;
const SH_COMP_FS = `#version 300 es
precision highp float;
uniform sampler2D uScene, uBloom;
uniform vec2 uSceneRes;
uniform float uTime, uInsane, uDmg, uLowHP, uBloomK, uExposure, uGamma, uGrain, uDither, uAberr, uFlash, uFade, uDesat, uScan;
uniform vec3 uGrade, uFlashC;
in vec2 vUV; out vec4 oC;
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float bayer4(vec2 p){
  ivec2 q = ivec2(mod(p, 4.0)); int i = q.x + q.y * 4;
  float m[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
  return (m[i] + 0.5) / 16.0;
}
void main(){
  vec2 uv = vUV;
  float ins = uInsane;
  uv += ins * 0.005 * vec2(sin(uv.y * 23.0 + uTime * 1.7), cos(uv.x * 19.0 + uTime * 1.3));
  vec2 cc = uv - 0.5;
  uv = 0.5 + cc * (1.0 - ins * 0.02 * (0.5 + 0.5 * sin(uTime * 0.9)));
  float ab = uAberr * (0.0012 + ins * 0.006 + uDmg * 0.014);
  vec3 col;
  col.r = texture(uScene, uv + cc * ab).r;
  col.g = texture(uScene, uv).g;
  col.b = texture(uScene, uv - cc * ab).b;
  col += texture(uBloom, uv).rgb * uBloomK;
  col *= uExposure;
  col = aces(col);
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, vec3(lum), clamp(uDesat + ins * 0.45, 0.0, 1.0));
  col *= uGrade;
  float vg = smoothstep(1.0, 0.28, length(cc * vec2(1.0, 0.82)) * (1.0 + ins * 0.45 + uLowHP * 0.25));
  col *= mix(0.3, 1.0, vg);
  col = mix(col, vec3(0.3, 0.0, 0.0), (1.0 - vg) * uLowHP * (0.55 + 0.45 * sin(uTime * 5.5)));
  col = mix(col, uFlashC, uFlash);
  col = pow(max(col, 0.0), vec3(1.0 / uGamma));
  vec2 sp = floor(uv * uSceneRes);
  float n = hash12(sp + fract(uTime * 7.31) * vec2(419.0, 173.0)) - 0.5;
  col += n * uGrain * (0.05 + ins * 0.07);
  if (uScan > 0.0) col *= 1.0 - uScan * (0.5 + 0.5 * sin(gl_FragCoord.y * 3.14159));
  if (uDither > 0.5){ float b = bayer4(sp) - 0.5; col = floor(col * 24.0 + 0.5 + b * 0.9) / 24.0; }
  col *= 1.0 - uFade;
  oC = vec4(col, 1.0);
}`;

class Mesh {
  constructor(gl, verts, idx, bounds) {
    this.gl = gl; this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
    this.vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo); gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    const S = 52;
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, S, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, S, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, S, 24);
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, S, 32);
    gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 1, gl.FLOAT, false, S, 36);
    gl.enableVertexAttribArray(5); gl.vertexAttribPointer(5, 3, gl.FLOAT, false, S, 40);
    this.ibo = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    this.count = idx.length; this.itype = idx instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
    gl.bindVertexArray(null);
    this.bounds = bounds; // [minx,miny,minz,maxx,maxy,maxz]
  }
  draw() { const gl = this.gl; gl.bindVertexArray(this.vao); gl.drawElements(gl.TRIANGLES, this.count, this.itype, 0); }
  dispose() { const gl = this.gl; gl.deleteBuffer(this.vbo); gl.deleteBuffer(this.ibo); gl.deleteVertexArray(this.vao); this.count = 0; }
}

/* ---------------------------------------------------------------------
   MeshBuilder — primitives with a transform stack
--------------------------------------------------------------------- */
class MB {
  constructor() { this.v = []; this.i = []; this.n = 0; this.m = null; this.stack = []; this.bmin = [1e9, 1e9, 1e9]; this.bmax = [-1e9, -1e9, -1e9]; this.ao = 1; }
  get empty() { return this.n === 0; }
  push() { this.stack.push(this.m ? new Float32Array(this.m) : null); return this; }
  pop() { this.m = this.stack.pop() || null; return this; }
  _m() { if (!this.m) this.m = M4.create(); return this.m; }
  translate(x, y, z) { M4.translate(this._m(), x, y, z); return this; }
  rotY(a) { M4.rotateY(this._m(), a); return this; }
  rotX(a) { M4.rotateX(this._m(), a); return this; }
  rotZ(a) { M4.rotateZ(this._m(), a); return this; }
  scale(x, y, z) { M4.scale(this._m(), x, y, z); return this; }
  vtx(px, py, pz, nx, ny, nz, u, v, L, ao, tx, ty, tz) {
    const m = this.m;
    if (m) {
      const X = m[0] * px + m[4] * py + m[8] * pz + m[12], Y = m[1] * px + m[5] * py + m[9] * pz + m[13], Z = m[2] * px + m[6] * py + m[10] * pz + m[14];
      px = X; py = Y; pz = Z;
      let a = m[0] * nx + m[4] * ny + m[8] * nz, b = m[1] * nx + m[5] * ny + m[9] * nz, c = m[2] * nx + m[6] * ny + m[10] * nz;
      let l = Math.hypot(a, b, c) || 1; nx = a / l; ny = b / l; nz = c / l;
      a = m[0] * tx + m[4] * ty + m[8] * tz; b = m[1] * tx + m[5] * ty + m[9] * tz; c = m[2] * tx + m[6] * ty + m[10] * tz;
      l = Math.hypot(a, b, c) || 1; tx = a / l; ty = b / l; tz = c / l;
    }
    this.v.push(px, py, pz, nx, ny, nz, u, v, L, ao * this.ao, tx, ty, tz);
    if (px < this.bmin[0]) this.bmin[0] = px; if (py < this.bmin[1]) this.bmin[1] = py; if (pz < this.bmin[2]) this.bmin[2] = pz;
    if (px > this.bmax[0]) this.bmax[0] = px; if (py > this.bmax[1]) this.bmax[1] = py; if (pz > this.bmax[2]) this.bmax[2] = pz;
    return this.n++;
  }
  tri(a, b, c) { this.i.push(a, b, c); }
  // p0..p3: BL, BR, TR, TL seen from the front. uv: [u0,v0,u1,v1] (v0 at top). ao: number or [4]
  quad(p0, p1, p2, p3, L, uv, ao = 1) {
    const ex = p1[0] - p0[0], ey = p1[1] - p0[1], ez = p1[2] - p0[2], fx = p3[0] - p0[0], fy = p3[1] - p0[1], fz = p3[2] - p0[2];
    let nx = ey * fz - ez * fy, ny = ez * fx - ex * fz, nz = ex * fy - ey * fx; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    const tl = Math.hypot(ex, ey, ez) || 1, tx = ex / tl, ty = ey / tl, tz = ez / tl;
    const [u0, v0, u1, v1] = uv || [0, 0, 1, 1];
    const A = Array.isArray(ao) ? ao : [ao, ao, ao, ao];
    const a = this.vtx(p0[0], p0[1], p0[2], nx, ny, nz, u0, v1, L, A[0], tx, ty, tz);
    const b = this.vtx(p1[0], p1[1], p1[2], nx, ny, nz, u1, v1, L, A[1], tx, ty, tz);
    const c = this.vtx(p2[0], p2[1], p2[2], nx, ny, nz, u1, v0, L, A[2], tx, ty, tz);
    const d = this.vtx(p3[0], p3[1], p3[2], nx, ny, nz, u0, v0, L, A[3], tx, ty, tz);
    this.i.push(a, b, c, a, c, d);
  }
  // axis-aligned box; us = world units per texture repeat; faces: bitmask (1=+x,2=-x,4=+y,8=-y,16=+z,32=-z)
  box(x0, y0, z0, x1, y1, z1, L, us = 1, faces = 63, ao = 1) {
    const W = (x1 - x0) / us, H = (y1 - y0) / us, D = (z1 - z0) / us;
    if (faces & 16) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], L, [0, 0, W, H], ao);
    if (faces & 32) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], L, [0, 0, W, H], ao);
    if (faces & 1) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], L, [0, 0, D, H], ao);
    if (faces & 2) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], L, [0, 0, D, H], ao);
    if (faces & 4) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], L, [0, 0, W, D], ao);
    if (faces & 8) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], L, [0, 0, W, D], ao);
  }
  // centered box helper
  cbox(cx, cy, cz, sx, sy, sz, L, us = 1, faces = 63) { this.box(cx - sx / 2, cy - sy / 2, cz - sz / 2, cx + sx / 2, cy + sy / 2, cz + sz / 2, L, us, faces); }
  // surface of revolution around Y. prof: [[r,y],...] bottom->top
  lathe(prof, seg, L, uRep = 1, vScale = 1, capBottom = false, capTop = false, a0 = 0, a1 = TAU, disp = null) {
    const np = prof.length; const base = this.n;
    const nrm = []; let len = [0];
    for (let k = 0; k < np; k++) {
      let nr = 0, ny = 0;
      if (k > 0) { const dr = prof[k][0] - prof[k - 1][0], dy = prof[k][1] - prof[k - 1][1]; const l = Math.hypot(dr, dy) || 1; nr += dy / l; ny += -dr / l; }
      if (k < np - 1) { const dr = prof[k + 1][0] - prof[k][0], dy = prof[k + 1][1] - prof[k][1]; const l = Math.hypot(dr, dy) || 1; nr += dy / l; ny += -dr / l; }
      const l = Math.hypot(nr, ny) || 1; nrm.push([nr / l, ny / l]);
      if (k > 0) len.push(len[k - 1] + Math.hypot(prof[k][0] - prof[k - 1][0], prof[k][1] - prof[k - 1][1]));
    }
    for (let s = 0; s <= seg; s++) {
      const a = a0 + (a1 - a0) * s / seg, sa = Math.sin(a), ca = Math.cos(a);
      for (let k = 0; k < np; k++) {
        const y = prof[k][1], r = prof[k][0] * (disp ? disp(a, y, k) : 1);
        this.vtx(sa * r, y, ca * r, sa * nrm[k][0], nrm[k][1], ca * nrm[k][0], s / seg * uRep, -len[k] * vScale, L, 1, ca, 0, -sa);
      }
    }
    for (let s = 0; s < seg; s++) for (let k = 0; k < np - 1; k++) {
      const a = base + s * np + k, b = base + (s + 1) * np + k, c = b + 1, d = a + 1;
      this.i.push(a, b, c, a, c, d);
    }
    if (capTop) this._cap(prof[np - 1][0], prof[np - 1][1], seg, L, 1, a0, a1);
    if (capBottom) this._cap(prof[0][0], prof[0][1], seg, L, -1, a0, a1);
  }
  _cap(r, y, seg, L, dir, a0 = 0, a1 = TAU) {
    const c = this.vtx(0, y, 0, 0, dir, 0, 0.5, 0.5, L, 1, 1, 0, 0); const first = this.n;
    for (let s = 0; s <= seg; s++) { const a = a0 + (a1 - a0) * s / seg; this.vtx(Math.sin(a) * r, y, Math.cos(a) * r, 0, dir, 0, 0.5 + Math.sin(a) * 0.5, 0.5 + Math.cos(a) * 0.5, L, 1, 1, 0, 0); }
    for (let s = 0; s < seg; s++) { if (dir > 0) this.i.push(c, first + s, first + s + 1); else this.i.push(c, first + s + 1, first + s); }
  }
  cyl(r0, r1, y0, y1, seg, L, uRep = 1, caps = true) { this.lathe([[r0, y0], [r1, y1]], seg, L, uRep, 1, caps, caps); }
  // capsule-ish limb from y=0 to y=len with radii r0 (bottom) r1 (top)
  limb(r0, r1, len, seg, L, rounded = true) {
    const p = [];
    if (rounded) { for (let k = 0; k <= 3; k++) { const a = -Math.PI / 2 + k / 3 * Math.PI / 2; p.push([Math.cos(a) * r0, r0 + Math.sin(a) * r0]); } }
    else p.push([0.0001, 0], [r0, 0]);
    if (rounded) { for (let k = 0; k <= 3; k++) { const a = k / 3 * Math.PI / 2; p.push([Math.cos(a) * r1, len - r1 + Math.sin(a) * r1]); } }
    else p.push([r1, len], [0.0001, len]);
    p[0][0] = Math.max(p[0][0], 0.0005); p[p.length - 1][0] = Math.max(p[p.length - 1][0], 0.0005);
    this.lathe(p, seg, L, 1, 1);
  }
  // lat-long sphere with optional displacement (fn(nx,ny,nz)->scale)
  sphere(rx, ry, rz, seg, rings, L, disp = null, uRep = 1) {
    const base = this.n, P = [];
    for (let j = 0; j <= rings; j++) {
      const t = j / rings, phi = t * Math.PI, sp = Math.sin(phi), cp = Math.cos(phi); const row = [];
      for (let s = 0; s <= seg; s++) {
        const a = s / seg * TAU; let nx = Math.sin(a) * sp, ny = -cp, nz = Math.cos(a) * sp;
        const k = disp ? disp(nx, ny, nz) : 1; row.push([nx * rx * k, ny * ry * k, nz * rz * k]);
      }
      P.push(row);
    }
    for (let j = 0; j <= rings; j++) for (let s = 0; s <= seg; s++) {
      const p = P[j][s];
      const pa = P[Math.min(rings, j + 1)][s], pb = P[Math.max(0, j - 1)][s], pc = P[j][(s + 1) % (seg + 1) || 1], pd = P[j][(s - 1 + seg) % seg];
      const ux = pa[0] - pb[0], uy = pa[1] - pb[1], uz = pa[2] - pb[2], vx = pc[0] - pd[0], vy = pc[1] - pd[1], vz = pc[2] - pd[2];
      let nx = vy * uz - vz * uy, ny = vz * ux - vx * uz, nz = vx * uy - vy * ux; let l = Math.hypot(nx, ny, nz);
      if (l < 1e-6 || j === 0 || j === rings) { nx = p[0]; ny = p[1]; nz = p[2]; l = Math.hypot(nx, ny, nz) || 1; }
      const a = s / seg * TAU;
      this.vtx(p[0], p[1], p[2], nx / l, ny / l, nz / l, s / seg * uRep, j / rings, L, 1, Math.cos(a), 0, -Math.sin(a));
    }
    const rowN = seg + 1;
    for (let j = 0; j < rings; j++) for (let s = 0; s < seg; s++) {
      const a = base + j * rowN + s, b = a + 1, c = a + rowN + 1, d = a + rowN;
      this.i.push(a, b, c, a, c, d);
    }
  }
  // convex polygon in XZ extruded along Y
  prism(pts, y0, y1, L, us = 1) {
    let area = 0; for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length]; area += a[0] * b[1] - b[0] * a[1]; }
    if (area > 0) pts = pts.slice().reverse();
    const n = pts.length;
    for (let k = 0; k < n; k++) {
      const [ax, az] = pts[k], [bx, bz] = pts[(k + 1) % n]; const w = Math.hypot(bx - ax, bz - az) / us;
      this.quad([ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az], L, [0, 0, w, (y1 - y0) / us]);
    }
    const top = []; for (let k = 0; k < n; k++) top.push(this.vtx(pts[k][0], y1, pts[k][1], 0, 1, 0, pts[k][0] / us, pts[k][1] / us, L, 1, 1, 0, 0));
    for (let k = 1; k < n - 1; k++) this.i.push(top[0], top[k], top[k + 1]);
    const bot = []; for (let k = 0; k < n; k++) bot.push(this.vtx(pts[k][0], y0, pts[k][1], 0, -1, 0, pts[k][0] / us, pts[k][1] / us, L, 1, 1, 0, 0));
    for (let k = 1; k < n - 1; k++) this.i.push(bot[0], bot[k + 1], bot[k]);
  }
  // double-sided flat quad (for cloth, cobwebs, decals)
  plane2(p0, p1, p2, p3, L, uv) { this.quad(p0, p1, p2, p3, L, uv); this.quad(p1, p0, p3, p2, L, uv ? [uv[2], uv[1], uv[0], uv[3]] : [1, 0, 0, 1]); }
  build(gl) {
    if (!this.n) return null;
    const v = new Float32Array(this.v); const idx = this.n > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i);
    return new Mesh(gl, v, idx, [...this.bmin, ...this.bmax]);
  }
}

/* ---------------------------------------------------------------------
   Renderer
--------------------------------------------------------------------- */
const R = {
  gl: null, canvas: null, hdr: false, ok: false,
  w: 1, h: 1, rw: 1, rh: 1,
  view: M4.create(), proj: M4.create(), vp: M4.create(), vmVP: M4.create(), tmpM: M4.create(), idM: M4.create(),
  cam: [0, 0, 0], camR: [1, 0, 0], camU: [0, 1, 0], camF: [0, 0, -1], planes: new Float32Array(24),
  lightBufP: new Float32Array(MAXL * 4), lightBufC: new Float32Array(MAXL * 4), nLights: 0,
  occBuf: new Float32Array(MAXO * 4), nOcc: 0,
  fog: [0, 0, 0], fogD: 0.06, amb: [0.02, 0.02, 0.025], near: 0.05, time: 0, wobble: 0,
  post: { insane: 0, dmg: 0, lowhp: 0, flash: 0, flashC: [1, 1, 1], fade: 0, desat: 0, grade: [1, 1, 1], exposure: 1, bloomK: 0.7, scan: 0 },
  stats: { draws: 0, tris: 0 },
  init(canvas) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: true, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false, desynchronized: false });
    if (!gl) return false;
    this.gl = gl;
    this.hdr = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
    gl.getExtension('OES_texture_float_linear');
    this.pWorld = this.program(SH_WORLD_VS, SH_WORLD_FS, 'world');
    this.pPart = this.program(SH_PART_VS, SH_PART_FS, 'particles');
    this.pBright = this.program(SH_FS_VS, SH_BRIGHT_FS, 'bright');
    this.pBlur = this.program(SH_FS_VS, SH_BLUR_FS, 'blur');
    this.pComp = this.program(SH_FS_VS, SH_COMP_FS, 'composite');
    this.emptyVAO = gl.createVertexArray();
    this.initParticles();
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ok = false; if (this.onContextLost) this.onContextLost(); });
    this.ok = true;
    return true;
  },
  program(vs, fs, name) {
    const gl = this.gl;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { const log = gl.getShaderInfoLog(s); throw new Error(`Shader (${name}) failed: ${log}`); } return s; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`Program (${name}) link failed: ${gl.getProgramInfoLog(p)}`);
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i); const nm = info.name.replace(/\[0\]$/, ''); u[nm] = gl.getUniformLocation(p, info.name); }
    return { p, u };
  },
  uploadTextures(albData, nrmData, layers, spriteCanvas) {
    const gl = this.gl;
    const mk = (data) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
      gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, TS, TS, layers, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
      gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.REPEAT);
      return t;
    };
    this.texAlb = mk(albData); this.texNrm = mk(nrmData);
    const s = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, s);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, spriteCanvas);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.texSpr = s;
    // default 1x1 grid
    this.setGrid(new Uint8Array([0]), 1, 1);
  },
  setGrid(data, w, h) {
    const gl = this.gl;
    if (!this.texGrid) this.texGrid = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.texGrid);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    this.gridW = w; this.gridH = h;
  },
  setGridCell(x, y, v) {
    const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.texGrid); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, 1, 1, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array([v])); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  },
  target(w, h, hdr, filter, depth) {
    const gl = this.gl;
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, hdr ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    let rb = null;
    if (depth) { rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb); }
    const st = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (st !== gl.FRAMEBUFFER_COMPLETE) { gl.deleteFramebuffer(fb); gl.deleteTexture(tex); if (rb) gl.deleteRenderbuffer(rb); if (hdr) { this.hdr = false; return this.target(w, h, false, filter, depth); } throw new Error('Framebuffer incomplete: ' + st); }
    return { fb, tex, rb, w, h };
  },
  freeTarget(t) { if (!t) return; const gl = this.gl; gl.deleteFramebuffer(t.fb); gl.deleteTexture(t.tex); if (t.rb) gl.deleteRenderbuffer(t.rb); },
  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(2, Math.floor(this.canvas.clientWidth * dpr)), h = Math.max(2, Math.floor(this.canvas.clientHeight * dpr));
    const scale = clamp(SETTINGS.renderScale, 0.2, 1);
    const rw = Math.max(160, Math.round(this.canvas.clientWidth * scale * (scale >= 1 ? dpr : 1))), rh = Math.max(90, Math.round(this.canvas.clientHeight * scale * (scale >= 1 ? dpr : 1)));
    if (w === this.w && h === this.h && rw === this.rw && rh === this.rh && this.scene) return;
    this.w = w; this.h = h; this.rw = rw; this.rh = rh;
    this.canvas.width = w; this.canvas.height = h;
    const gl = this.gl;
    this.freeTarget(this.scene); this.freeTarget(this.bA); this.freeTarget(this.bB);
    this.scene = this.target(rw, rh, this.hdr, gl.NEAREST, true);
    const bw = Math.max(32, rw >> 2), bh = Math.max(18, rh >> 2);
    this.bA = this.target(bw, bh, this.hdr, gl.LINEAR, false);
    this.bB = this.target(bw, bh, this.hdr, gl.LINEAR, false);
  },
  setCamera(x, y, z, yaw, pitch, roll, fovDeg, near = 0.05, far = 120) {
    const m = this.camM || (this.camM = M4.create()); M4.identity(m); M4.translate(m, x, y, z); M4.rotateY(m, yaw); M4.rotateX(m, pitch); M4.rotateZ(m, -roll);
    const v = this.view;
    v[0] = m[0]; v[1] = m[4]; v[2] = m[8]; v[3] = 0; v[4] = m[1]; v[5] = m[5]; v[6] = m[9]; v[7] = 0; v[8] = m[2]; v[9] = m[6]; v[10] = m[10]; v[11] = 0;
    v[12] = -(m[0] * x + m[1] * y + m[2] * z); v[13] = -(m[4] * x + m[5] * y + m[6] * z); v[14] = -(m[8] * x + m[9] * y + m[10] * z); v[15] = 1;
    const aspect = this.w / this.h;
    M4.perspective(this.proj, fovDeg * Math.PI / 180, aspect, near, far);
    M4.mul(this.vp, this.proj, this.view);
    this.cam[0] = x; this.cam[1] = y; this.cam[2] = z;
    this.camR = [v[0], v[4], v[8]]; this.camU = [v[1], v[5], v[9]]; this.camF = [-v[2], -v[6], -v[10]];
    const mv = this.vp, P = this.planes;
    const rows = (i) => [mv[i], mv[4 + i], mv[8 + i], mv[12 + i]];
    const r0 = rows(0), r1 = rows(1), r2 = rows(2), r3 = rows(3);
    const pl = [[r3[0] + r0[0], r3[1] + r0[1], r3[2] + r0[2], r3[3] + r0[3]], [r3[0] - r0[0], r3[1] - r0[1], r3[2] - r0[2], r3[3] - r0[3]],
    [r3[0] + r1[0], r3[1] + r1[1], r3[2] + r1[2], r3[3] + r1[3]], [r3[0] - r1[0], r3[1] - r1[1], r3[2] - r1[2], r3[3] - r1[3]],
    [r3[0] + r2[0], r3[1] + r2[1], r3[2] + r2[2], r3[3] + r2[3]], [r3[0] - r2[0], r3[1] - r2[1], r3[2] - r2[2], r3[3] - r2[3]]];
    for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) P[i * 4 + k] = pl[i][k];
    // viewmodel projection (narrower, near plane close)
    M4.perspective(this.tmpM, 62 * Math.PI / 180, aspect, 0.01, 10);
    M4.mul(this.vmVP, this.tmpM, this.view);
  },
  aabbVisible(b, pad = 0) {
    const P = this.planes;
    for (let i = 0; i < 6; i++) {
      const a = P[i * 4], bb = P[i * 4 + 1], c = P[i * 4 + 2], d = P[i * 4 + 3];
      const x = a > 0 ? b[3] + pad : b[0] - pad, y = bb > 0 ? b[4] + pad : b[1] - pad, z = c > 0 ? b[5] + pad : b[2] - pad;
      if (a * x + bb * y + c * z + d < 0) return false;
    }
    return true;
  },
  sphereVisible(x, y, z, r) {
    const P = this.planes;
    for (let i = 0; i < 6; i++) if (P[i * 4] * x + P[i * 4 + 1] * y + P[i * 4 + 2] * z + P[i * 4 + 3] < -r * Math.hypot(P[i * 4], P[i * 4 + 1], P[i * 4 + 2])) return false;
    return true;
  },
  setLights(list) {
    const n = Math.min(list.length, MAXL); this.nLights = n;
    for (let i = 0; i < n; i++) {
      const L = list[i];
      this.lightBufP[i * 4] = L.x; this.lightBufP[i * 4 + 1] = L.y; this.lightBufP[i * 4 + 2] = L.z; this.lightBufP[i * 4 + 3] = L.r;
      this.lightBufC[i * 4] = L.cr; this.lightBufC[i * 4 + 1] = L.cg; this.lightBufC[i * 4 + 2] = L.cb; this.lightBufC[i * 4 + 3] = L.k;
    }
  },
  setOccluders(list) {
    const n = Math.min(list.length, MAXO); this.nOcc = n;
    for (let i = 0; i < n; i++) { const o = list[i]; this.occBuf[i * 4] = o.x; this.occBuf[i * 4 + 1] = o.z; this.occBuf[i * 4 + 2] = o.r; this.occBuf[i * 4 + 3] = o.h; }
  },
  beginScene() {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.scene.fb);
    gl.viewport(0, 0, this.rw, this.rh);
    gl.clearColor(this.fog[0], this.fog[1], this.fog[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true);
    gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.disable(gl.BLEND);
    this.stats.draws = 0; this.stats.tris = 0;
    this.useWorld(this.vp);
  },
  useWorld(vp) {
    const gl = this.gl, P = this.pWorld, u = P.u;
    gl.useProgram(P.p);
    gl.uniformMatrix4fv(u.uVP, false, vp);
    gl.uniform2f(u.uSnap, SETTINGS.vertexJitter ? this.rw * 0.25 : 0, SETTINGS.vertexJitter ? this.rh * 0.25 : 0);
    gl.uniform1f(u.uTime, this.time); gl.uniform1f(u.uWobble, this.wobble);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.texAlb); gl.uniform1i(u.uAlb, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.texNrm); gl.uniform1i(u.uNrmT, 1);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.texGrid); gl.uniform1i(u.uGrid, 2);
    gl.uniform3f(u.uGridInfo, this.gridW, this.gridH, CELL);
    gl.uniform1i(u.uNL, this.nLights); gl.uniform4fv(u.uLP, this.lightBufP); gl.uniform4fv(u.uLC, this.lightBufC);
    gl.uniform1i(u.uNO, this.nOcc); gl.uniform4fv(u.uOcc, this.occBuf);
    gl.uniform3fv(u.uCam, this.cam); gl.uniform3fv(u.uFogC, this.fog); gl.uniform3fv(u.uAmb, this.amb);
    gl.uniform1f(u.uFogD, this.fogD); gl.uniform1f(u.uNear, this.near);
    gl.uniform4f(u.uTint, 1, 1, 1, 0); gl.uniform4f(u.uEmis, 0, 0, 0, 0); gl.uniform1i(u.uSelf, -1);
    this._tint = null; this._emis = null; this._self = -1;
  },
  draw(mesh, model, tint, emis, self = -1) {
    if (!mesh) return;
    const gl = this.gl, u = this.pWorld.u;
    gl.uniformMatrix4fv(u.uModel, false, model || this.idM);
    if (tint !== this._tint) { if (tint) gl.uniform4f(u.uTint, tint[0], tint[1], tint[2], tint[3] || 0); else gl.uniform4f(u.uTint, 1, 1, 1, 0); this._tint = tint; }
    if (emis !== this._emis) { if (emis) gl.uniform4f(u.uEmis, emis[0], emis[1], emis[2], emis[3] || 0); else gl.uniform4f(u.uEmis, 0, 0, 0, 0); this._emis = emis; }
    if (self !== this._self) { gl.uniform1i(u.uSelf, self); this._self = self; }
    mesh.draw(); this.stats.draws++; this.stats.tris += mesh.count / 3;
  },
  beginViewmodel() { const gl = this.gl; gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND); this.useWorld(this.vmVP); gl.uniform2f(this.pWorld.u.uSnap, 0, 0); gl.uniform1f(this.pWorld.u.uWobble, 0); gl.uniform1f(this.pWorld.u.uNear, 0.2 + this.near * 2); },
  /* ---- particles ---- */
  initParticles() {
    const gl = this.gl; this.PMAX = 2048;
    this.pData = new Float32Array(this.PMAX * 12);
    this.pVAO = gl.createVertexArray(); gl.bindVertexArray(this.pVAO);
    const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
    this.pBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.pBuf); gl.bufferData(gl.ARRAY_BUFFER, this.pData.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 48, 0); gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 48, 16); gl.vertexAttribDivisor(2, 1);
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 48, 32); gl.vertexAttribDivisor(3, 1);
    gl.bindVertexArray(null);
    this.pCount = 0;
  },
  // queue a billboard: pos, size, rgba, sprite, rot, lit, additive
  sprite(x, y, z, size, r, g, b, a, spr, rot = 0, lit = 0, add = 1) {
    if (this.pCount >= this.PMAX) return;
    const o = this.pCount * 12, d = this.pData;
    d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = size; d[o + 4] = r; d[o + 5] = g; d[o + 6] = b; d[o + 7] = a; d[o + 8] = spr; d[o + 9] = rot; d[o + 10] = lit; d[o + 11] = add;
    this.pCount++;
  },
  flushSprites(lant) {
    const n = this.pCount; if (!n) return;
    const gl = this.gl, d = this.pData, cx = this.cam[0], cy = this.cam[1], cz = this.cam[2];
    // V3: Zero-GC in-place sort back-to-front on pre-allocated Uint32Array + direct copy
    if (!this._order || this._order.length < this.PMAX) this._order = new Uint32Array(this.PMAX);
    if (!this._depth || this._depth.length < this.PMAX) this._depth = new Float32Array(this.PMAX);
    if (!this._qStack) this._qStack = new Int32Array(128);
    const ord = this._order, dep = this._depth;
    for (let i = 0; i < n; i++) {
      ord[i] = i;
      const o = i * 12;
      const dx = d[o] - cx, dy = d[o + 1] - cy, dz = d[o + 2] - cz;
      dep[i] = dx * dx + dy * dy + dz * dz;
    }
    if (n > 1) {
      const stk = this._qStack; let top = 0;
      stk[top++] = 0; stk[top++] = n - 1;
      while (top > 0) {
        const hi = stk[--top], lo = stk[--top];
        if (hi - lo <= 16) {
          for (let i = lo + 1; i <= hi; i++) {
            const key = ord[i], kd = dep[key];
            let j = i - 1;
            while (j >= lo && dep[ord[j]] < kd) { ord[j + 1] = ord[j]; j--; }
            ord[j + 1] = key;
          }
          continue;
        }
        const mid = (lo + hi) >> 1;
        const piv = dep[ord[mid]];
        let i = lo, j = hi;
        while (i <= j) {
          while (dep[ord[i]] > piv) i++;
          while (dep[ord[j]] < piv) j--;
          if (i <= j) { const tmp = ord[i]; ord[i] = ord[j]; ord[j] = tmp; i++; j--; }
        }
        if (lo < j) { stk[top++] = lo; stk[top++] = j; }
        if (i < hi) { stk[top++] = i; stk[top++] = hi; }
      }
    }
    if (!this._sorted || this._sorted.length < this.PMAX * 12) this._sorted = new Float32Array(this.PMAX * 12);
    const s = this._sorted;
    for (let i = 0; i < n; i++) {
      const src = ord[i] * 12, dst = i * 12;
      for (let k = 0; k < 12; k++) s[dst + k] = d[src + k];
    }
    gl.useProgram(this.pPart.p); const u = this.pPart.u;
    gl.uniformMatrix4fv(u.uVP, false, this.vp); gl.uniform3fv(u.uR, this.camR); gl.uniform3fv(u.uU, this.camU); gl.uniform3fv(u.uCam, this.cam);
    gl.uniform4f(u.uLant, lant.x, lant.y, lant.z, lant.r); gl.uniform3f(u.uLantC, lant.cr, lant.cg, lant.cb); gl.uniform3f(u.uAmbP, 0.03, 0.028, 0.03); gl.uniform1f(u.uFogD, this.fogD);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.texSpr); gl.uniform1i(u.uSpr, 3);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.pBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, s, 0, n * 12);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE);
    gl.bindVertexArray(this.pVAO); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, n);
    gl.bindVertexArray(null); gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE);
    this.pCount = 0; this.stats.draws++;
  },
  /* ---- post ---- */
  endScene() {
    const gl = this.gl; const P = this.post;
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
    gl.bindVertexArray(this.emptyVAO);
    const bloomOn = SETTINGS.bloom;
    if (bloomOn) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.bA.fb); gl.viewport(0, 0, this.bA.w, this.bA.h);
      gl.useProgram(this.pBright.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.scene.tex); gl.uniform1i(this.pBright.u.uTex, 0);
      gl.uniform2f(this.pBright.u.uTexel, 1 / this.rw * 2, 1 / this.rh * 2); gl.uniform1f(this.pBright.u.uThr, this.hdr ? 0.75 : 0.6);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.useProgram(this.pBlur.p); gl.uniform1i(this.pBlur.u.uTex, 0);
      for (let k = 0; k < 2; k++) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.bB.fb); gl.bindTexture(gl.TEXTURE_2D, this.bA.tex); gl.uniform2f(this.pBlur.u.uDir, (1 + k) / this.bA.w, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.bA.fb); gl.bindTexture(gl.TEXTURE_2D, this.bB.tex); gl.uniform2f(this.pBlur.u.uDir, 0, (1 + k) / this.bA.h); gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.w, this.h);
    const c = this.pComp, u = c.u; gl.useProgram(c.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.scene.tex); gl.uniform1i(u.uScene, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.bA.tex); gl.uniform1i(u.uBloom, 1);
    gl.uniform2f(u.uSceneRes, this.rw, this.rh);
    gl.uniform1f(u.uTime, this.time); gl.uniform1f(u.uInsane, SETTINGS.reduceFlash ? P.insane * 0.5 : P.insane); gl.uniform1f(u.uDmg, P.dmg); gl.uniform1f(u.uLowHP, P.lowhp);
    gl.uniform1f(u.uBloomK, bloomOn ? P.bloomK : 0); gl.uniform1f(u.uExposure, P.exposure * (0.75 + SETTINGS.brightness * 0.5)); gl.uniform1f(u.uGamma, 1.0 + (SETTINGS.gamma - 1) * 0.6 + (SETTINGS.brightness - 1) * 0.25);
    gl.uniform1f(u.uGrain, SETTINGS.grain ? 1 : 0); gl.uniform1f(u.uDither, SETTINGS.dither ? 1 : 0); gl.uniform1f(u.uAberr, SETTINGS.aberration ? 1 : 0);
    gl.uniform1f(u.uFlash, SETTINGS.reduceFlash ? P.flash * 0.3 : P.flash); gl.uniform3fv(u.uFlashC, P.flashC); gl.uniform1f(u.uFade, P.fade); gl.uniform1f(u.uDesat, P.desat); gl.uniform1f(u.uScan, P.scan);
    gl.uniform3fv(u.uGrade, P.grade);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
  },
  project(x, y, z, out) {
    const m = this.vp; const cx = m[0] * x + m[4] * y + m[8] * z + m[12], cy = m[1] * x + m[5] * y + m[9] * z + m[13], cw = m[3] * x + m[7] * y + m[11] * z + m[15];
    if (cw <= 0.05) return null;
    out.x = (cx / cw * 0.5 + 0.5) * this.canvas.clientWidth; out.y = (0.5 - cy / cw * 0.5) * this.canvas.clientHeight; out.w = cw; return out;
  }
};


export { MAXL, MAXO, Mesh, MB, R };
