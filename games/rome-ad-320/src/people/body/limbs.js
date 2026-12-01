// Upper arms, forearms, thighs and shins: the envelope of shape.js with the muscles, tendons and bones that show
// through the skin. Built for the left side and mirrored. Angles: 0 = front, pi/2 = the figure's left (outside of the left limb).
import { SkinGeo, CLS, SLOT, autoSkin } from '../skin.js';
import { B } from '../skeleton.js';
import { definePart } from '../parts.js';
import { arm, leg } from '../shape.js';
import { sm, clamp, soft, span, rowsOf, limb, bumps, oval, coarse } from './util.js';

const PI = Math.PI, H = PI / 2, AX = 0.175, LX = 0.095;
export const SKIN_BODY = 2;                                   // material parameter A of body skin (1 = the face): see face_glsl.js
// [y, angle, half-height, half-angle, metres]
const ARM_F = bumps([
  [1.345, H, 0.05, 1.1, 0.003], [1.225, H * 0.95, 0.022, 0.3, -0.0035],                            // deltoid, and the dimple where it ends
  [1.235, 0.05, 0.055, 0.6, 0.003], [1.25, PI, 0.06, 0.7, 0.0025],                                 // biceps, triceps
  [1.19, H * 1.05, 0.06, 0.22, -0.003], [1.2, -H, 0.07, 0.3, -0.0035],                             // the furrows between them, outside and inside
  [1.10, PI, 0.016, 0.3, 0.004], [1.118, PI, 0.02, 0.45, -0.002], [1.1, -H * 0.9, 0.014, 0.3, 0.003], [1.1, H * 0.9, 0.014, 0.3, 0.002],   // point of the elbow, epicondyles
  [1.1, 0, 0.022, 0.5, -0.003],                                                                    // the hollow of the elbow
  [1.045, 0.7, 0.045, 0.6, 0.003], [1.03, -1.3, 0.045, 0.6, 0.0025], [0.98, PI * 0.9, 0.08, 0.3, -0.002],   // the two muscle masses of the forearm, the flat edge of the ulna
  [0.868, PI * 0.72, 0.011, 0.3, 0.003], [0.862, 0.1, 0.011, 0.3, 0.002], [0.875, -H, 0.02, 0.18, -0.0015],   // wrist: head of the ulna, end of the radius, the tendons' hollow
]);
function armR(y, a) {
  const y0 = 1.395; if (y > y0) { const e = soft(arm, y0), k = Math.max(0, 1 - ((y - y0) / 0.048) ** 3) ** (1 / 3); return (oval(e.rx, e.rz, a) + ARM_F(y0, a)) * k; }   // the shoulder: a ball about the joint
  const e = soft(arm, y); return oval(e.rx, e.rz, a) + ARM_F(y, a);
}
const armC = (y) => [AX - 0.38 * Math.max(0, y - 1.385), soft(arm, y).cz];            // the cap of the shoulder leans in towards the neck
// weights: autoSkin, but the point of the elbow keeps its volume (narrow blend behind, wide in the fold in front)
function armSkin(x, y, z, a) {
  if (Math.abs(y - 1.105) < 0.052) { const band = 0.05 - 0.03 * sm(0.0, 0.9, -Math.cos(a)), t = clamp(0.5 + (1.105 - y) / (2 * band), 0, 1); return [B.LUA, 1 - t, B.LFA, t]; }
  if (y > 1.3) { const k = sm(1.37, 1.44, y) * sm(0.178, 0.135, x) * 0.6; return k > 0.004 ? [B.LUA, 1 - k, B.LCLAV, k] : [B.LUA, 1]; }   // the ball of the shoulder turns with the arm; only its inner top stays with the collar bone
  return autoSkin('armL', x, y, z);
}
const LEG_F = (f) => bumps([
  [0.87, PI, 0.022, 0.9, -0.004], [0.88, -0.45, 0.045, 0.7, 0.004], [0.7, H, 0.1, 0.35, -0.002], [0.66, -H * 0.75, 0.1, 0.3, -0.002],          // fold under the buttock, the flat band outside, the furrow inside
  [0.575, -0.75, 0.04, 0.4, 0.0035], [0.62, 0.95, 0.06, 0.4, 0.002], [0.72, 0, 0.1, 0.5, 0.002],            // the muscles above the knee, inside (low) and outside; the front of the thigh
  [0.505, 0, 0.024, 0.36, 0.004], [0.468, 0.5, 0.016, 0.22, -0.003], [0.468, -0.5, 0.016, 0.22, -0.003], [0.452, 0, 0.014, 0.25, 0.002],   // kneecap, the hollows beside its tendon, the knob below
  [0.5, PI, 0.03, 0.32, -0.0035], [0.5, PI - 0.7, 0.04, 0.2, 0.002], [0.5, PI + 0.7, 0.04, 0.2, 0.002],     // hollow of the knee between the two tendons
  [0.37, PI + 0.55, 0.05, 0.45, 0.003 * f], [0.395, PI - 0.55, 0.045, 0.4, 0.002 * f], [0.33, PI, 0.05, 0.14, -0.002],   // the two heads of the calf
  [0.3, -0.95, 0.11, 0.35, -0.0025], [0.3, -0.2, 0.12, 0.14, 0.0015],                                        // the flat inner face of the shin bone and its edge
  [0.115, PI + 0.8, 0.035, 0.3, -0.005], [0.115, PI - 0.8, 0.035, 0.3, -0.005], [0.12, PI, 0.05, 0.2, 0.002], // the hollows beside the Achilles tendon
  [0.083, -H, 0.014, 0.42, 0.004], [0.07, H + 0.25, 0.014, 0.42, 0.0035],                                    // ankle bones: inner (higher), outer (lower, further back)
]);
const FIELD = { m: LEG_F(1), f: LEG_F(0.5) };
function legR(build, y, a) {
  const fn = (yy) => leg(build, yy), y0 = 0.9;
  if (y > y0) { const e = soft(fn, y0), k = Math.sqrt(Math.max(0, 1 - ((y - y0) / 0.075) ** 2)); return oval(e.rx, e.rz, a) * k; }   // the head of the thigh: a ball about the hip joint
  const e = soft(fn, Math.max(y, 0.078)); return oval(e.rx, e.rz, a) + FIELD[build](y, a);
}
const legC = (build) => (y) => [LX, soft((yy) => leg(build, yy), Math.max(y, 0.078)).cz];
// the kneecap keeps its volume (narrow blend in front, wide in the fold behind)
function legSkin(x, y, z, a) {
  if (Math.abs(y - 0.5) < 0.072) { const band = 0.07 - 0.042 * sm(0.0, 0.9, Math.cos(a)), t = clamp(0.5 + (0.5 - y) / (2 * band), 0, 1); return [B.LTH, 1 - t, B.LSH, t]; }
  return autoSkin('legL', x, y, z);
}
// taper an end that lies hidden under the neighbouring part
const under = (r, y, y0, y1) => r - 0.0035 * sm(y0, y1, y);
const SEG = [14, 7, 4];

function part(lod, ys, centre, radius, skin, cap) {
  const g = new SkinGeo(); g.mat(CLS.SKIN, SLOT.SKIN, SKIN_BODY, 0);
  limb(g, ys, lod === 0 && cap === 'leg' ? 16 : SEG[lod], centre, radius, skin, cap ? { cap1: cap === 'leg' ? [LX, ys[ys.length - 1] + 0.004, 0] : [AX, ys[ys.length - 1] + 0.005, 0] } : {});
  g.mirror(); return coarse(g, lod).normals().finish();
}
definePart('uarms', { region: 'uarms', build(lod) {
  const ys = [rowsOf(span(1.06, 1.395, 13), [1.415, 1.43, 1.439]), [1.07, 1.14, 1.24, 1.34, 1.4, 1.434], [1.085, 1.3, 1.436]][lod];
  return part(lod, ys, armC, (y, a) => under(armR(y, a), y, 1.09, 1.06), armSkin, 'arm');
} });
definePart('farms', { region: 'farms', build(lod) {
  const ys = [rowsOf(span(0.838, 1.15, 12)), [0.845, 0.93, 1.04, 1.085, 1.135], [0.85, 1.0, 1.12]][lod];
  return part(lod, ys, armC, (y, a) => under(under(armR(y, a), y, 1.12, 1.15), y, 0.85, 0.838), armSkin);
} });
for (const b of ['m', 'f']) definePart('thighs_' + b, { region: 'thighs', build(lod) {
  const ys = [rowsOf(span(0.455, 0.9, 15), [0.928, 0.952, 0.968]), [0.46, 0.53, 0.62, 0.76, 0.88, 0.955], [0.475, 0.72, 0.955]][lod];
  return part(lod, ys, legC(b), (y, a) => under(legR(b, y, a), y, 0.48, 0.455), legSkin, 'leg');
} });
definePart('shins', { region: 'shins', build(lod) {
  const ys = [rowsOf(span(0.045, 0.125, 4), span(0.125, 0.545, 14)), [0.05, 0.11, 0.24, 0.37, 0.47, 0.54], [0.055, 0.36, 0.53]][lod];
  return part(lod, ys, legC('m'), (y, a) => under(under(legR('m', y, a), y, 0.52, 0.545), y, 0.062, 0.045), legSkin);
} });
