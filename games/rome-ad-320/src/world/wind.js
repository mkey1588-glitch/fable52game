// The wind, for code on the main thread (particles, sound, weather). The same field moves flexible vertices
// in the shaders (WIND_GLSL in render/materials.js) through GU.uWind = (dir x, dir z, speed m/s, gustiness).
import { GU } from '../render/materials.js';

// Air velocity (m/s) at a world position and time; out = [vx, vy, vz].
export function windAt(x, z, t, out = [0, 0, 0]) {
  const w = GU.uWind.value, dx = w.x, dz = w.y, sp = w.z;
  const along = x * dx + z * dz, across = -x * dz + z * dx;
  let gust = 0.55 + 0.45 * Math.sin(along * 0.19 - t * (0.8 + sp * 0.14)) * (0.6 + 0.4 * Math.sin(across * 0.11 + t * 0.37));
  gust = 0.6 + (gust - 0.6) * w.w;
  out[0] = dx * sp * gust * 1.6; out[1] = 0.12 * sp * Math.sin(x * 0.31 + z * 0.23 + t * 0.9); out[2] = dz * sp * gust * 1.6;
  return out;
}
// Set by the weather every frame: calm days breathe from the west, showers bring it up.
export function setWind(dirX, dirZ, speed, gust = 0.4) { const l = Math.hypot(dirX, dirZ) || 1; GU.uWind.value.set(dirX / l, dirZ / l, speed, gust); }
