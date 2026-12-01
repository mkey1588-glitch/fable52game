// Helpers shared by the emitters and the bursts.
import * as THREE from 'three';

export const R = Math.random;
const _c = new THREE.Color();
// colour option: sRGB hex number, THREE.Color, or [r, g, b] linear 0..1
export function rgbOf(c, def) {
  if (typeof c === 'number') { _c.setHex(c); return [_c.r, _c.g, _c.b]; }
  if (c && c.isColor) return [c.r, c.g, c.b];
  if (Array.isArray(c) && c.length >= 3) return [+c[0] || 0, +c[1] || 0, +c[2] || 0];
  return def;
}
// The same two written into `out` (bursts come by the hundred: nothing is allocated). Return out, or null.
export function rgbInto(c, out) {
  if (typeof c === 'number') { _c.setHex(c); out[0] = _c.r; out[1] = _c.g; out[2] = _c.b; return out; }
  if (c && c.isColor) { out[0] = c.r; out[1] = c.g; out[2] = c.b; return out; }
  if (Array.isArray(c) && c.length >= 3) { out[0] = +c[0] || 0; out[1] = +c[1] || 0; out[2] = +c[2] || 0; return out; }
  return null;
}
export function dirInto(d, out) {
  if (d && d.isVector3) { out[0] = d.x; out[1] = d.y; out[2] = d.z; } else if (d && d.length === 3) { out[0] = +d[0] || 0; out[1] = +d[1] || 0; out[2] = +d[2] || 0; } else return null;
  const l = Math.hypot(out[0], out[1], out[2]); if (l < 1e-6) return null;
  out[0] /= l; out[1] /= l; out[2] /= l; return out;
}
// A direction given as [x, y, z] or a Vector3 -> [x, y, z] or null.
export const dirOf = (d) => (d && d.isVector3 ? [d.x, d.y, d.z] : d && d.length === 3 ? [+d[0] || 0, +d[1] || 0, +d[2] || 0] : null);
// Sources under a roof feel little wind and their smoke hangs below the ceiling.
export function shelter(fx, e) {
  const inside = e._inside !== undefined ? !!e._inside : fx.indoor(e.pos.x, e.pos.y, e.pos.z);
  e._in = inside; e._expo = inside ? 0.12 : 1;
}
export const puffInit = (rgb) => (fx, e) => { e._rgb = rgbOf(e._color, rgb); shelter(fx, e); };
