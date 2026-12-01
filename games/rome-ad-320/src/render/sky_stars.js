// The stars over Rome in AD 320: the bright ones from a table (sky_stardata.js), precessed 1680 years back,
// and some six thousand fainter ones scattered with the right distribution of brightness (three times as many
// for each magnitude fainter), of colour, and gathered towards the Milky Way. Drawn as points behind
// everything; the clouds and the haze of the horizon dim them, the air makes them twinkle, most of all low down.
import * as THREE from 'three';
import { STARS } from './sky_stardata.js';
import { PANO_READ_GLSL } from './sky_march.js';

const D = Math.PI / 180, LAT = 41.9 * D;
const eq = (raDeg, dec) => new THREE.Vector3(Math.cos(dec * D) * Math.cos(raDeg * D), Math.cos(dec * D) * Math.sin(raDeg * D), Math.sin(dec * D));
// Precession from J2000 to AD 320 (Meeus, 16.8 centuries back): a rotation of equatorial vectors.
const zeta = -10.762 * D, zed = -10.700 * D, th = -9.332 * D;
const cz = Math.cos(zed), sz = Math.sin(zed), ct = Math.cos(th), st = Math.sin(th), cx = Math.cos(zeta), sx = Math.sin(zeta);
export const PRECESS = new THREE.Matrix3().set(cz * ct * cx - sz * sx, -cz * ct * sx - sz * cx, -cz * st, sz * ct * cx + cz * sx, -sz * ct * sx + cz * cx, -sz * st, st * cx, -st * sx, ct);
// The galaxy in the equatorial frame of AD 320: columns towards its centre, along its plane, towards its north pole.
const gz = eq(192.859, 27.128).applyMatrix3(PRECESS), gx = eq(266.405, -28.936).applyMatrix3(PRECESS), gy = new THREE.Vector3().crossVectors(gz, gx).normalize();
export const GALAXY = new THREE.Matrix3().set(gx.x, gx.y, gx.z, gy.x, gy.y, gy.z, gz.x, gz.y, gz.z);   // rows: applied to an equatorial vector gives galactic x, y, z
// World direction of an equatorial vector at solar hour t: turn the sky by the sidereal time, tilt by the latitude.
// (The sun of sky_light.js, declination 17 degrees in spring, has right ascension 44.4 degrees.)
export function skyRotation(hour, out) {
  const a = ((hour - 12) * 15 + 44.4) * D, c = Math.cos(a), s = Math.sin(a), cl = Math.cos(LAT), sl = Math.sin(LAT);
  return out.set(-s, c, 0, cl * c, cl * s, sl, sl * c, sl * s, -cl);
}
const BV = [[-0.3, 0.62, 0.75, 1], [0, 0.80, 0.87, 1], [0.6, 1, 0.96, 0.88], [1, 1, 0.82, 0.62], [1.5, 1, 0.68, 0.42], [1.9, 1, 0.55, 0.30]];
function colour(bv, o, i) {
  let k = 1; while (k < BV.length - 1 && bv > BV[k][0]) k++;
  const a = BV[k - 1], b = BV[k], f = Math.min(1, Math.max(0, (bv - a[0]) / (b[0] - a[0])));
  for (let c = 0; c < 3; c++) o[i + c] = a[c + 1] + (b[c + 1] - a[c + 1]) * f;
}
const VERT = /* glsl */`
attribute vec3 aStar, aCol; uniform mat3 uSkyRot; uniform float uTime, uStarK, uStarZ, uPx;
varying vec3 vCol;
${PANO_READ_GLSL}
void main(){
  vec3 d = uSkyRot * position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * d, 1.0);
  float clear = d.y > 0.0 ? panoClouds(d).a * smoothstep(0.015, 0.16, d.y) : 0.0;
  float tw = 1.0 + (0.10 + 0.45*(1.0 - smoothstep(0.1, 0.7, d.y))) * sin(uTime*(5.0 + aStar.z*9.0) + aStar.z*60.0) * sin(uTime*2.3 + aStar.z*17.0);
  vCol = aCol * (aStar.x * uStarK * clear * tw);
  gl_PointSize = aStar.y * uPx; gl_Position = vec4(p.xy, uStarZ*p.w, p.w);
}`;
const FRAG = 'precision highp float; varying vec3 vCol; void main(){ vec2 q = gl_PointCoord*2.0 - 1.0; gl_FragColor = vec4(vCol*exp(-dot(q, q)*3.2), 1.0); }';

// -> THREE.Points with uniforms { uSkyRot, uTime, uStarK (0 by day), uStarZ, uPx } and those of the cloud panorama
export function makeStars(uniforms) {
  const n0 = STARS.length / 4, N = n0 + 6000, pos = new Float32Array(N * 3), star = new Float32Array(N * 3), col = new Float32Array(N * 3), v = new THREE.Vector3();
  let seed = 320; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const lo = Math.pow(10, 0.5 * 2.6), hi = Math.pow(10, 0.5 * 6.4), gzJ = eq(192.859, 27.128);
  for (let i = 0; i < N; i++) {
    let mag, bv;
    if (i < n0) { v.copy(eq(STARS[i * 4] * 15, STARS[i * 4 + 1])); mag = STARS[i * 4 + 2]; bv = STARS[i * 4 + 3]; }
    else {
      do { const z = rnd() * 2 - 1, a = rnd() * 2 * Math.PI, r = Math.sqrt(1 - z * z); v.set(r * Math.cos(a), r * Math.sin(a), z); } while (rnd() > 0.28 + 0.72 * Math.exp(-Math.pow(Math.asin(v.dot(gzJ)) / 0.30, 2)));
      mag = Math.log10(lo + rnd() * (hi - lo)) / 0.5; bv = Math.min(1.8, Math.max(-0.25, 0.55 + 0.7 * (rnd() + rnd() - 1)));
    }
    v.applyMatrix3(PRECESS); v.toArray(pos, i * 3); colour(bv, col, i * 3);
    star[i * 3] = 11 * Math.pow(10, -0.30 * mag); star[i * 3 + 1] = mag < 1.5 ? 3.8 : mag < 3 ? 2.9 : 2.1; star[i * 3 + 2] = rnd();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aStar', new THREE.BufferAttribute(star, 3)); g.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  m.frustumCulled = false; m.renderOrder = -999; return m;
}
