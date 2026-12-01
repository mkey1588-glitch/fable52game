// Where the sun and the moon stand over Rome on a day in mid-May, how hazy the air is, and how strong the
// lights are before the atmosphere takes its share. Pure functions (no GPU).
import * as THREE from 'three';
import { ATMO } from './sky_atmo.js';

const LAT = 41.9 * Math.PI / 180;
const DECL = 17 * Math.PI / 180;           // mid-May: sunrise ~04:50, sunset ~19:10 solar time
const RAD = 180 / Math.PI;

// Direction towards the sun for solar hour t (0..24). World: +x east, +y up, -z north.
export function sunDirection(t, out = new THREE.Vector3()) {
  const H = (t - 12) * 15 * Math.PI / 180;
  const up = Math.sin(LAT) * Math.sin(DECL) + Math.cos(LAT) * Math.cos(DECL) * Math.cos(H);
  const east = -Math.cos(DECL) * Math.sin(H);
  const north = Math.cos(LAT) * Math.sin(DECL) - Math.sin(LAT) * Math.cos(DECL) * Math.cos(H);
  return out.set(east, up, -north).normalize();
}
// A waxing gibbous moon that rises in the afternoon and is high after dusk.
export function moonDirection(t, out = new THREE.Vector3()) {
  const H = (t - 21.5) * 15 * Math.PI / 180, d = -8 * Math.PI / 180;
  const up = Math.sin(LAT) * Math.sin(d) + Math.cos(LAT) * Math.cos(d) * Math.cos(H);
  const east = -Math.cos(d) * Math.sin(H);
  const north = Math.cos(LAT) * Math.sin(d) - Math.sin(LAT) * Math.cos(d) * Math.cos(H);
  return out.set(east, up, -north).normalize();
}
const sstep = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export { sstep };

// Aerosol scattering at the ground (1/km). A clear May noon sees some 45 km. Before sunrise the damp of the night
// lies on the plain; the first sun burns it off, and by the second hour of the day the air is clear again. Evening
// brings dust and smoke, the hour before rain a grey haze.
export function hazeFor(hour, weather) {
  const morning = sstep(hour, 3.5, 5.2) * (1 - sstep(hour, 5.4, 6.8)), evening = sstep(hour, 16.5, 19.5) * (1 - sstep(hour, 20.5, 23));
  const night = hour >= 20 ? sstep(hour, 20, 24) : 1 - sstep(hour, 3, 5.5);
  return 0.055 + 0.085 * morning + 0.045 * evening + 0.035 * night + 0.05 * (weather.cloud || 0) + 0.30 * (weather.storm || 0);
}
// Sunlight above the atmosphere, in scene units (the sun's lightIntensity at noon comes to about 9.5), and
// moonlight, which the eye reads as cool: lightIntensity 0.14 under a high moon - a white wall facing it shows
// 0.045, as much as one beside a lamp. (That is a thousand times more than nature's share: the night must be
// seen. The exposure opens up as well.)
export const SUN_E0 = new THREE.Vector3(10.6, 10.6, 10.6);
export const MOON_E0 = new THREE.Vector3(0.155, 0.19, 0.25);
// As the sun sinks the sky fades - by five orders of magnitude between late afternoon and the end of twilight -
// and the eye follows it. The camera's exposure follows only part of the way, so the rest of that adaptation
// is applied here: a gain on the sun's light in the sky table and a smaller one on the direct sun, so that the
// evening stays luminous and golden. Knots: [altitude in degrees, ln(gain)]; linear in between.
const SKY_GAIN = [[-13, 8.4], [-7.35, 6.45], [-2.43, 3.05], [0.63, 1.5], [4.8, 0.96], [11.3, 0.47], [22.3, 0.14], [30, 0]];
const SUN_GAIN = [[-1, 1.5], [0.63, 1.2], [4.8, 0.64], [11.3, 0.22], [22.3, 0]];
function knots(K, x) {
  if (x <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (x < K[i][0]) return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * (x - K[i - 1][0]) / (K[i][0] - K[i - 1][0]);
  return K[K.length - 1][1];
}
export function skyGain(altDeg) { return Math.exp(knots(SKY_GAIN, altDeg)); }
export function sunGain(altDeg) { return Math.exp(knots(SUN_GAIN, altDeg)); }
// The sun's colour by bands as wide as the eye's: gentler than three single wavelengths, so that the sun on the
// horizon is gold before it is red (k = 0.62 there; 0.82 once it stands 20 degrees high, where morning and
// afternoon light should still be warm). Keeps the strongest channel, softens the others.
export function broadBand(E, out, altDeg = 0) {
  const m = Math.max(E.x, E.y, E.z, 1e-9), k = 0.62 + 0.2 * sstep(altDeg, 3, 20);
  return out.set(m * Math.pow(E.x / m, k), m * Math.pow(E.y / m, k), m * Math.pow(E.z / m, k));
}
// Relative air mass towards an altitude (Kasten & Young 1989).
export function airMass(altDeg) { const a = Math.max(altDeg, -0.5); return 1 / (Math.sin(a / RAD) + 0.50572 * Math.pow(a + 6.07995, -1.6364)); }
// The direct beam through haze is weak, but most of what the haze takes still arrives from within a few
// degrees of the sun and lights the scene like the sun itself: give 60 % of it back. T: Vector3 from the probe.
export function beam(T, altDeg, haze, out) {
  const tau = haze * ATMO.HM / ATMO.MIE_SSA * airMass(altDeg) * 0.6;
  return out.set(T.x * Math.exp(Math.min(8, tau * ATMO.MIE_C[0])), T.y * Math.exp(Math.min(8, tau * ATMO.MIE_C[1])), T.z * Math.exp(Math.min(8, tau * ATMO.MIE_C[2])));
}
