// The trunk, from the crotch to the base of the neck: the envelope of shape.js carved with what shows on a bare
// body and through thin cloth: collar bones, chest or breasts, the arch of the ribs, belly and navel, the furrow
// of the spine, shoulder blades, loins, buttocks. Never more than 4.5 mm outside the envelope.
import { SkinGeo, CLS, SLOT, autoSkin } from '../skin.js';
import { definePart } from '../parts.js';
import { trunk } from '../shape.js';
import { sm, gs, soft, span, rowsOf, sheet, coarse, TAU } from './util.js';

export const SKIN_TORSO = 3;                               // material parameter A (see face_glsl.js); B = 1 for the woman's trunk
// displacement along the surface normal (m) at lateral position x (>= 0: the trunk is symmetric), height y; F, K = how far the point faces front, back
function field(f, x, y, F, K) {
  let d = 0; const side = 1 - F - K;
  // ---- front ----
  const yc = 1.417 + 0.165 * (x - 0.025) * (f ? 0.9 : 1);                                                     // the collar bone rises towards the shoulder
  let a = 0.004 * gs(y - yc, 0.008) * sm(0.012, 0.03, x) - 0.004 * gs(y - yc - 0.02, 0.012) * gs(x - 0.075, 0.04) - 0.006 * gs(x, 0.014) * gs(y - 1.428, 0.012);   // collar bone, the hollow above it, the pit of the throat
  a -= 0.008 * gs(Math.hypot(x, (y - 1.03) * 0.8), 0.0065);                                                   // navel
  const gl = Math.min(0.928, 0.84 + 0.145 * Math.min(1, Math.max(0, (x - 0.02) / 0.105)) ** 0.9) - y;
  a -= (0.009 * sm(-0.06, 0, gl) * sm(0.02, 0.06, x) + 0.02 * sm(0, 0.02, gl)) * (1 - sm(0.13, 0.15, x));   // below the line of the groin the thigh lies on top
  if (f) {
    a += 0.004 * gs(Math.hypot(x - 0.078, (y - 1.258) * 0.95), 0.05) + 0.003 * gs(Math.hypot(x - 0.08, y - 1.252), 0.006);   // breast, nipple
    a -= 0.03 * gs(x, 0.026) * gs(y - 1.262, 0.055) + 0.006 * gs(y - 1.207, 0.012) * sm(0.02, 0.05, x) * (1 - sm(0.11, 0.135, x));   // between and under the breasts
    a -= 0.0015 * gs(x, 0.01) * sm(1.0, 1.05, y) * (1 - sm(1.17, 1.2, y)) - 0.002 * gs(x, 0.05) * gs(y - 0.97, 0.04);       // a soft middle line, the belly below the navel
  } else {
    const yb = 1.243 + 0.035 * (x / 0.14) ** 2;                                                               // lower edge of the chest muscle
    a += 0.003 * gs(y - yb - 0.04, 0.035) * gs(x - 0.085, 0.055) - 0.0045 * gs(y - yb + 0.012, 0.013) * sm(0.012, 0.04, x) * (1 - sm(0.125, 0.16, x));
    a += 0.002 * gs(Math.hypot(x - 0.098, y - 1.27), 0.006) - 0.004 * gs(x, 0.012) * sm(1.2, 1.26, y) * (1 - sm(1.38, 1.41, y));   // nipple, the furrow of the breastbone
    a += 0.002 * gs(y - (1.215 - 0.9 * x), 0.012) * (1 - sm(0.1, 0.125, x)) * sm(0.01, 0.03, x);              // the arch of the ribs
    a -= 0.003 * gs(x, 0.009) * sm(1.0, 1.05, y) * (1 - sm(1.2, 1.23, y));                                    // the middle line of the belly
    a -= 0.0015 * gs(x - 0.035, 0.03) * (gs(y - 1.165, 0.006) + gs(y - 1.11, 0.006) + gs(y - 1.058, 0.006)) + 0.002 * gs(x - 0.078, 0.012) * sm(0.98, 1.02, y) * (1 - sm(1.16, 1.2, y));
  }
  d += a * F;
  // ---- back ----
  let b = -(0.004 + 0.004 * gs(y - 1.08, 0.1)) * gs(x, 0.014) * sm(0.94, 0.985, y) * (1 - sm(1.4, 1.44, y)) + 0.002 * gs(x, 0.012) * gs(y - 1.447, 0.01);   // the spine, the knob at the base of the neck
  b += (f ? 0.002 : 0.003) * sm(0.045, 0.066, x) * (1 - sm(0.125, 0.16, x)) * gs(y - 1.315, 0.055) - 0.002 * gs(x - 0.048, 0.01) * gs(y - 1.31, 0.05);       // shoulder blade and its inner edge
  b += (f ? 0.0015 : 0.003) * gs(x - 0.032, 0.02) * gs(y - 1.07, 0.09) - 0.003 * gs(Math.hypot(x - 0.045, y - 0.975), 0.012);                              // the two columns of the loins, the dimples
  b -= (0.01 + 0.25 * Math.max(0, 0.93 - y)) * gs(x, 0.013 + 0.1 * Math.max(0, 0.9 - y)) * sm(0.965, 0.9, y);                                              // the cleft
  b += 0.003 * gs(x - 0.085, 0.05) * gs(y - 0.885, 0.04) - 0.003 * gs(y - 0.835, 0.012) * sm(0.03, 0.06, x);                                               // buttock, the fold under it
  d += b * K;
  // ---- sides ----
  if (!f) d += side * 0.0012 * Math.sin((y - 1.14) * TAU / 0.036) * sm(1.13, 1.16, y) * (1 - sm(1.25, 1.29, y));       // ribs under the arm
  d += 0.0045 * sm(1.395, 1.425, y) * sm(0.06, 0.1, x) * (1 - sm(0.116, 0.134, x));                                                               // the top of the shoulder, up to the edge of the envelope
  d -= 0.008 * sm(0.138, 0.16, x) * sm(1.24, 1.3, y) * sm(1.43, 1.41, y);                                             // under the ball of the shoulder the trunk keeps clear of the arm
  d += side * (0.002 * gs(y - 0.985, 0.02) - 0.002 * gs(y - 1.035, 0.025));                                           // crest of the hip bone, the waist above it
  return Math.min(d, 0.0045);
}
function build(f, lod) {
  const g = new SkinGeo(), b = f ? 'f' : 'm', env = (y) => trunk(b, y); g.mat(CLS.SKIN, SLOT.SKIN, SKIN_TORSO, f);
  const ys = [rowsOf(span(0.82, 1.0, 8), span(1.0, 1.06, 5), span(1.06, 1.2, 6), span(1.2, 1.3, 6), span(1.3, 1.4, 4), [1.412, 1.424, 1.436, 1.45, 1.47]), [0.82, 0.9, 0.97, 1.05, 1.13, 1.22, 1.29, 1.36, 1.41, 1.44, 1.47], [0.82, 0.93, 1.06, 1.25, 1.385, 1.44, 1.47]][lod];
  const cols = [38, 16, 8][lod], low = [[0.813, 0.84], [0.808, 0.45]];                                              // the rounded underside
  const all = lod === 0 ? [low[1], low[0], ...ys] : lod === 1 ? [low[0], ...ys] : ys;
  sheet(g, all.length, cols + 1, (i, j) => {
    const r = all[i], y = r.length ? r[0] : r, k = r.length ? r[1] : 1, e = soft(env, Math.max(y, 0.82), lod ? 0.01 : 0.016);
    let t = TAU * j / cols; if (lod === 0) t -= 0.16 * Math.sin(2 * t);                                             // more columns at the middle lines, front and back
    const c = Math.cos(t), s = Math.sin(t), rz = c >= 0 ? e.zf : -e.zb, nx0 = s / e.rx, nz0 = c / rz, nl = Math.hypot(nx0, nz0);
    const F = sm(-0.05, 0.45, c), K = sm(-0.05, 0.45, -c), d = lod < 2 ? field(f, Math.abs(s * e.rx), y, F, K) : 0;
    const x = (s * e.rx + nx0 / nl * d) * k, z = (c * rz + nz0 / nl * d) * k;
    return [x, y, z, j / cols, y, autoSkin('torso', x, Math.max(y, 0.83), z)];
  }, { closed: false, cap0: true });
  return coarse(g, lod).normals().finish();
}
definePart('torso_m', { region: 'torso', build: (lod) => build(0, lod) });
definePart('torso_f', { region: 'torso', build: (lod) => build(1, lod) });
