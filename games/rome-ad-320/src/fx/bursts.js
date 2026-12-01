// One-off bursts. Each recipe gets (fx, b): b.x, b.y, b.z position, b.n amount 0..1 (already thinned with
// distance), b.d unit direction or null, b.sp speed scale, b.sz size scale, b.c colour or null.
import { windAt } from '../world/wind.js';
import { K } from './kinds.js';
import { rgbInto, dirInto } from './emit_util.js';

const R = Math.random;
const b = { x: 0, y: 0, z: 0, n: 1, d: null, sp: 1, sz: 1, c: null }, dir = [0, 1, 0], col = [0, 0, 0], pale = [0, 0, 0];
const many = (x) => { const n = Math.floor(x); return n + (R() < x - n ? 1 : 0); };

// A low cloud of fine stuff kicked up or thrown out: kind row, count, colour.
function cloud(fx, kind, n, c, spread, up, life, alpha) {
  for (let i = 0; i < n; i++) {
    const a = R() * 6.283, r = Math.sqrt(R()) * spread * b.sz, v = (0.3 + 0.7 * R()) * b.sp;
    let vx = Math.cos(a) * v * 0.6, vy = up * (0.4 + 0.6 * R()) * b.sp, vz = Math.sin(a) * v * 0.6;
    if (b.d) { vx += b.d[0] * v * 1.4; vy += b.d[1] * v * 1.4; vz += b.d[2] * v * 1.4; }
    const g = 0.85 + 0.3 * R();
    fx.puff.spawn(kind, b.x + Math.cos(a) * r, b.y + 0.04 + 0.1 * R() * b.sz, b.z + Math.sin(a) * r, vx, vy, vz,
      life * (0.7 + 0.6 * R()), b.sz * (0.7 + 0.6 * R()), c[0] * g, c[1] * g, c[2] * g, alpha);
  }
}

// Bits thrown up and out (and along b.d): they live until they are back at the level they left (flight > 0)
// or for `life` seconds.
function toss(fx, kind, n, c, up0, up1, out0, out1, flight, life, size, alpha) {
  for (let i = 0; i < n; i++) {
    const a = R() * 6.283, o = (out0 + (out1 - out0) * R()) * b.sp, r = 0.03 * b.sz;
    let vx = Math.cos(a) * o, vy = (up0 + (up1 - up0) * R()) * b.sp, vz = Math.sin(a) * o;
    if (b.d) { const k = (out0 + out1) * b.sp; vx += b.d[0] * k; vy += b.d[1] * k; vz += b.d[2] * k; }
    const g = 0.8 + 0.4 * R(), t = flight > 0 ? Math.max(0.12, flight * 2 * Math.max(vy, 0.3) / 9.81) : life * (0.7 + 0.6 * R());
    fx.bit.spawn(kind, b.x + Math.cos(a) * r, b.y + 0.02, b.z + Math.sin(a) * r, vx, vy, vz, t, size * b.sz * (0.6 + 0.9 * R()), c[0] * g, c[1] * g, c[2] * g, alpha);
  }
}
// Rings spreading on the surface at the burst point: kind row, how many, size.
function rings(fx, kind, n, size, life) {
  for (let i = 0; i < n; i++) { fx.ring.delay = i * 0.13; fx.ring.spawn(kind, b.x, b.y, b.z, 0, 0, 0, life * (0.8 + 0.4 * R()), size * b.sz * (1 + 0.35 * i), 1, 1, 1, 1); }
  fx.ring.delay = 0;
}
const WATER = [0.8, 0.86, 0.9], DUST = [0.58, 0.5, 0.38], SMOKE = [0.32, 0.31, 0.3], FLOUR = [0.9, 0.88, 0.82], SAND = [0.44, 0.36, 0.24], WHITE = [1, 1, 1],
  WOOD = [0.5, 0.36, 0.22], DOWN = [0.74, 0.74, 0.78], GREEN = [0.11, 0.14, 0.05], SERE = [0.22, 0.15, 0.07];

const RECIPES = {
  dust(fx) { cloud(fx, K.dust, many(1 + 7 * b.n), b.c || DUST, 0.25, 0.5, 2.6, 1); },
  smokepuff(fx) { cloud(fx, K.smoke, many(2 + 9 * b.n), b.c || SMOKE, 0.15, 1.3, 4.5, 0.9); },
  flour(fx) { cloud(fx, K.flour, many(2 + 8 * b.n), b.c || FLOUR, 0.16, 0.45, 3.2, 0.9); },
  // a foot or hoof digging in, a wheel, a fall in the arena
  sand(fx) { const c = b.c || SAND; toss(fx, K.grain, many(5 + 24 * b.n), c, 0.6, 2.4, 0.2, 1.3, 0.95, 0, 1, 1); pale[0] = c[0] * 1.3; pale[1] = c[1] * 1.3; pale[2] = c[2] * 1.3; cloud(fx, K.dust, many(0.6 + 3.5 * b.n), pale, 0.2, 0.3, 1.7, 0.8); },
  splash(fx) {
    toss(fx, K.droplet, many(6 + 26 * b.n), b.c || WATER, 1.0, 3.2, 0.2, 1.1, 0.95, 0, 1.2, 1);
    cloud(fx, K.mist, many(1 + 3 * b.n), WATER, 0.1, 0.5, 0.9, 0.8); rings(fx, K.ripple, 2 + Math.round(2 * b.n), 0.7 + 0.8 * b.n, 1.5);
  },
  // fine water thrown along dir (up if none): a jet breaking on stone, a wet dog, a slap of an oar
  spray(fx) { if (!b.d) { dir[0] = 0; dir[1] = 1; dir[2] = 0; b.d = dir; } toss(fx, K.droplet, many(5 + 16 * b.n), b.c || WATER, 0.2, 1.2, 0.3, 1.3, 0, 0.6, 0.8, 0.9); cloud(fx, K.mist, many(2 + 8 * b.n), WATER, 0.06, 0.4, 1.0, 0.9); },
  sparks(fx) { toss(fx, K.spark, many(5 + 30 * b.n), b.c || WHITE, 0.5, 4.5, 0.5, 3.5, 0, 0.45, 1, 1); },
  chips(fx) { const c = b.c || WOOD; toss(fx, K.chip, many(3 + 12 * b.n), c, 0.8, 3.0, 0.3, 2.2, 1.0, 0, 1, 1); cloud(fx, K.dust, many(0.3 + 1.5 * b.n), c, 0.1, 0.3, 1.2, 0.4); },
  feathers(fx) { toss(fx, K.feather, many(2 + 7 * b.n), b.c || DOWN, 0.6, 2.2, 0.3, 1.4, 0, 3.4, 1, 1); },
  leaves(fx) { toss(fx, K.leaf, many(3 + 10 * b.n), b.c || (R() < 0.5 ? GREEN : SERE), 0.5, 2.4, 0.4, 1.6, 0, 3.6, 1, 1); },
};
const RANGE = { dust: 250, smokepuff: 280, flour: 120, sand: 90, splash: 110, spray: 80, sparks: 140, chips: 60, feathers: 60, leaves: 80 };

export function burst(fx, kind, pos, opts) {
  if (!pos || !Object.hasOwn(RECIPES, kind)) return;
  const rec = RECIPES[kind];
  if (pos.isVector3) { b.x = pos.x; b.y = pos.y; b.z = pos.z; } else { b.x = +pos[0] || 0; b.y = +pos[1] || 0; b.z = +pos[2] || 0; }
  const cam = fx.cam, dist = Math.hypot(b.x - cam.x, b.y - cam.y, b.z - cam.z), lod = Math.max(0, Math.min(1, 2 - 2 * dist / (RANGE[kind] || 150)));
  if (lod <= 0) return;
  b.n = Math.max(0, Math.min(1, opts.n === undefined ? 0.5 : +opts.n || 0)) * lod;
  b.sp = opts.speed > 0 ? +opts.speed : 1; b.sz = (opts.size > 0 ? +opts.size : 1) * (0.5 + 0.5 * b.n); b.c = rgbInto(opts.color, col);   // a small burst is small all over
  b.d = dirInto(opts.dir, dir);
  const w = windAt(b.x, b.z, fx.app.clock.time, fx.wind), sh = fx.shadeAt(b.x, b.y, b.z);
  for (const p of fx.pools) { p.wx = w[0]; p.wz = w[2]; p.e1 = 0; p.e2 = sh; p.e3 = 0; p.delay = 0; }
  rec(fx);
}
