// Procedural surface shader, part B: paving, roofs, timber, metals, cloth, ground, lettering, facades, rooms -
// and the dispatcher that turns a material id into a sample. (Owner: surface materials.)
import { GLSL_TEXT } from './glsl_text.js';
import { GLSL_PAVE } from './glsl_pave.js';
import { GLSL_ROOF } from './glsl_roof.js';
import { GLSL_METAL } from './glsl_metal.js';
import { GLSL_SOFT } from './glsl_soft.js';
import { GLSL_GROUND } from './glsl_ground.js';
import { GLSL_ORGANIC } from './glsl_organic.js';
import { GLSL_FLOOR } from './glsl_floor.js';
import { GLSL_FACADE } from './glsl_facade.js';
import { GLSL_CROWD } from './glsl_crowd.js';
import { GLSL_ROOM } from './glsl_room.js';
import { GLSL_CARVE } from './glsl_carve.js';

// Every material function has one call site here, so that the compiled program holds one copy of each.
const DISPATCH = /* glsl */`
RM romeSurface(int m, vec2 P, vec3 tint, float ao, bool back){
  RM r; r.alb = tint; r.rough = 0.9; r.metal = 0.0; r.h = 0.0; r.emis = vec3(0.0); r.por = 0.5; r.alpha = 1.0;
  bool metal = m == 9 || m == 18 || m == 20 || m == 47 || m == 48;
  rmExp = back ? 0.0 : smoothstep(0.45, 0.8, metal ? 1.0 : ao);
  rmMoss = rmExp * clamp(0.25 + 0.75*smoothstep(-0.2, 0.7, -vWNrm.z) + 0.5*vWNrm.y, 0.0, 1.0);
  wxK = 0.0; rmThru = vec3(0.0);
  vec2 uvb = P;
  if (back) {                                           // the inside of a building shell: roof timbers, plastered walls
    if (m == 5) { m = 8; P = P.yx*vec2(1.0, 0.45); tint = vec3(0.148, 0.082, 0.036); }
    else if (m == 0 || m == 1 || m == 22 || m == 26 || m == 14 || m == 55) { if (m == 22) P = vWPos.xy*0.37 + vWPos.zy*0.61; P += 50.0; m = 0; tint = vec3(0.52, 0.44, 0.31); }
  } else if (m == 22) { vec3 n3 = abs(vWNrm); P = vec2(n3.x > n3.z ? vWPos.z : vWPos.x, uvb.y*3.6); }   // facade: render in metres, height from the storey
  rmDx = dFdx(P); rmDy = dFdy(P);
  float aaf = max(fwidth(P.x), fwidth(P.y));
  if (m == 0 || m == 1 || m == 22 || m == 55) {         // lime render over a brick core, or the brick bare
    float lost = m == 1 ? 1.0 : plasterCoat(P, tint, aaf, r);
    if (lost > 0.004) { RM b = r; mBrick(P, m == 1 ? tint : vec3(0.95), aaf, b);
      if (m == 1) r = b; else { r.alb = mix(r.alb, b.alb*0.92, lost); r.h = mix(r.h, b.h - 0.016, lost); r.rough = mix(r.rough, b.rough, lost); r.por = mix(r.por, b.por, lost); } }
    if (m == 55) dipinti(P, aaf, r);
  }
  else if (m == 3 || m == 34 || m == 50 || m == 51 || m == 25) {   // marble and the coloured stones, plain, fluted, carved or cut into a floor
    vec2 off = vec2(0.0); float line = 0.0; vec3 t = tint;
    if (m == 25) t = sectilePiece(P, tint, aaf, off, line);
    rmSlab = m == 3 || m == 51 ? 1.0 : 0.0;
    mMarble(P + off, t, aaf, m == 3 ? 0.75 : (m == 34 ? 0.85 : (m == 25 ? 0.9 : 0.6)), r);
    if (m == 50) fluted(P, aaf, r); else if (m == 51) relief(P, aaf, r);
    r.alb = mix(r.alb, r.alb*0.35, line*0.8); r.h -= line*0.001;
  }
  else if (m < 16) {
    if (m == 2) mTravertine(P, tint, aaf, r);
    else if (m == 4) mTufa(P, tint, aaf, r);
    else if (m == 5) mTile(P, tint, aaf, r);
    else if (m == 6) mBasalt(P, tint, aaf, r);
    else if (m == 7) mFlag(P, tint, aaf, r);
    else if (m == 8) mWood(P, tint, aaf, r);
    else if (m == 10) mCloth(P, tint, aaf, r);
    else if (m == 13) mConcrete(P, tint, aaf, r);
    else if (m == 14) mStucco(P, tint, aaf, r);
    else if (m == 9) mMetalK(P, 0, ao, aaf, r);
    else if (m == 15) mWater(P, tint, 0.0, r);
    else mGround(m, P, tint, aaf, r);
  } else if (m < 32) {
    if (m == 16) mFoliage(P, tint, aaf, r);
    else if (m == 17) mGround(m, P, tint, aaf, r);
    else if (m == 18) mMetalK(P, 1, ao, aaf, r);
    else if (m == 19) mTerracotta(P, tint, aaf, r);
    else if (m == 20) mMetalK(P, 2, ao, aaf, r);
    else if (m == 21) mGlow(P, tint, r);
    else if (m == 23) { r.alb = vec3(0.012); r.rough = 1.0; }
    else if (m == 24) mMosaic(P, tint, aaf, r);
    else if (m == 26) mRetic(P, tint, aaf, r);
    else if (m == 27) mFood(P, tint, aaf, r);
    else if (m == 28) mRope(P, tint, aaf, r);
    else if (m == 29) mSkin(P, tint, aaf, r);
    else if (m == 30) mHide(P, tint, aaf, r);
    else mFresco(P, tint, aaf, r);
  } else if (m < 48) {
    if (m == 32) mCrowd(P, tint, aaf, r);
    else if (m == 33) {                                 // an opening that glows after dusk
      float k = hI(ivec2(floor(vWPos.xz*0.37)) + ivec2(int(vWPos.y*0.31), 3)), on = step(k, uLit)*uNight;
      r.alb = vec3(0.015); r.rough = 1.0; r.emis = tint * vec3(1.0, 0.62, 0.30) * on * 1.5 * (0.86 + 0.14*sin(uTime*(4.0 + 5.0*k) + k*40.0)*sin(uTime*1.7 + k*9.0)); }
    else if (m == 35) mSign(P, tint, r);
    else if (m == 36) mInscr(P, tint, ao, r);
    else if (m == 37) { vec3 c = tint; r.alpha = romeLeaf(P, c); rmDx = vec2(length(dFdx(vViewPosition)), 0.0); rmDy = vec2(0.0, length(dFdy(vViewPosition))); vec4 n = nz(vWPos.xz + vWPos.y, 0.6);   // leaf: waxy above, matt and pale below, glowing against the light
      r.alb = c * (0.9 + 0.25*(n.g - 0.5)) * (back ? vec3(1.0, 1.08, 1.0) : vec3(1.0)); r.rough = back ? 0.72 : 0.40 + 0.2*n.g; r.por = 0.25; rmThru = c*vec3(1.25, 1.4, 0.55)*0.8; }
    else if (m == 38) mRoom(P, tint, r);
    else if (m == 39) mWicker(P, tint, aaf, r);
    else if (m == 40) mPottery(P, tint, aaf, r);
    else if (m == 41) mGlass(P, tint, aaf, r);
    else if (m == 42) mProduce(P, tint, aaf, r);
    else if (m == 43) mMeat(P, tint, aaf, r);
    else if (m == 44) mStraw(P, tint, aaf, r);
    else if (m == 45) mMud(P, tint, aaf, r);
    else if (m == 46) mAsh(P, tint, aaf, r);
    else mMetalK(P, 3, ao, aaf, r);
  } else {
    if (m == 48) mMetalK(P, 4, ao, aaf, r);
    else if (m == 49) mPaintWood(P, tint, aaf, r);
    else if (m == 52) mStriped(P, tint, aaf, r);
    else if (m == 53) mFleece(P, tint, aaf, r);
    else if (m == 54) mParch(P, tint, aaf, r);
    else if (m == 56) mCoccio(P, tint, aaf, r);
    else if (m == 57) mGravel(P, tint, aaf, r);
    else if (m == 58) mSpicatum(P, tint, aaf, r);
    else if (m == 59) mEmber(P, tint, aaf, r);
    else if (m == 60) mWater(P, tint, 1.0, r);
    else if (m == 61) mTessera(P, tint, r);
    else if (m == 62) mBark(P, tint, aaf, r);
    else mPlumage(P, tint, aaf, r);
  }
  if (wxK > 0.0) wallWeather(P, wxN, wxM, wxF, wxAge, wxK, r.alb, r.rough);
  if (m == 22) facadePaint(uvb, tint, r);
  return r;
}
`;
export const GLSL_B = GLSL_TEXT + GLSL_PAVE + GLSL_ROOF + GLSL_METAL + GLSL_SOFT + GLSL_GROUND + GLSL_ORGANIC + GLSL_FLOOR + GLSL_FACADE + GLSL_CROWD + GLSL_ROOM + GLSL_CARVE + DISPATCH;
