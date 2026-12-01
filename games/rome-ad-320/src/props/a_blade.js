// Arms 3: blades (short sword, the Thracian's curved sword, dagger, the soldier's long sword, wooden training sword).
// They lie along x, hilt at -x, point at +x, the flat of the blade on the ground.
import { M, C } from '../core/mats.js';
import { category } from './reg.js';
import { pk, aim } from './lib.js';
import { turn } from './turn.js';
import { blade } from './flat.js';

const def = category('arms');
// hilt along x from x0: pommel, grip (ribbed bone or wood), guard; returns the x where the blade starts
function hilt(g, L, x0, len, hex, r = 0.014, guard = 0.034, y0 = 0.02) {
  aim(g, [x0, y0, 0], [1, 0, 0]);
  g.set(M.WOOD, hex).ao(1);
  const k = L === 2 ? 5 : 0, grip = [[r * 0.8, 0.03]]; for (let i = 1; i <= Math.max(1, k); i++) { const y = 0.03 + (len - 0.03) * i / Math.max(1, k); if (k) grip.push([r * 1.12, y - (len - 0.03) / k / 2]); grip.push([r * 0.85, y]); }
  turn(g, L ? [[0, 0], [0.016, 0.004], [0.02, 0.016], [0.014, 0.03, 1], ...grip, [guard, len, 1], [guard, len + 0.014, 1], [0.008, len + 0.014]] : [[0.018, 0], [r, 0.03], [r, len], [guard, len, 1], [0, len + 0.014]], { segs: pk(L, 4, 6, 10), sx: 0.55, wood: true, crease: 0.3, col: (y) => (y < 0.03 || y > len - 0.001 ? 0x5c4028 : hex) });
  g.pop(); return x0 + len + 0.012;
}
// straight two-edged blade lying flat from x0: length len, half width w, thickness t, taper at the point over `tip`
function straight(g, L, x0, len, w, t, tip, y = 0.02) {
  g.set(M.IRON, C.iron).ao(0.9).push().translate(x0, y, 0).rotZ(-Math.PI / 2).rotY(Math.PI / 2);
  blade(g, L ? [[0, 0, w, t], [0, len - tip, w * 0.92, t * 0.9], [0, len - tip * 0.35, w * 0.55, t * 0.6], [0, len, 0.001, 0.001]] : [[0, 0, w], [0, len - tip, w * 0.92], [0, len, 0.002]], t, L ? 'diamond' : 'flat');
  g.pop();
}

// Short sword (gladius): the weapon of the heavy gladiators, a stabbing blade a cubit long.
def('gladius', { grip: [[-0.25, 0.02, 0, 1, 0, 0]], mass: 0.9 }, (g, o, L) => {
  const x = hilt(g, L, -0.34, 0.15, 0xd9cdb0); straight(g, L, x, 0.5, 0.027, 0.007, 0.14);
});

// Curved sword of the Thracian (sica): the blade bent forward to strike round a shield.
def('sica', { grip: [[-0.2, 0.02, 0, 1, 0, 0]], mass: 0.7 }, (g, o, L) => {
  const x = hilt(g, L, -0.29, 0.14, 0x7a5a3a);
  g.set(M.IRON, C.iron).ao(0.9).push().translate(x, 0.02, 0).rotZ(-Math.PI / 2).rotY(Math.PI / 2);
  blade(g, L ? [[0, 0, 0.02, 0.006], [0.004, 0.18, 0.019, 0.006], [0.05, 0.31, 0.017, 0.005], [0.13, 0.4, 0.002, 0.001]] : [[0, 0, 0.02], [0.004, 0.18, 0.019], [0.13, 0.4, 0.002]], 0.006, L ? 'diamond' : 'flat');
  g.pop();
});

// Dagger: the net-fighter's last weapon, and every soldier's knife.
def('dagger', { grip: [[-0.12, 0.016, 0, 1, 0, 0]], mass: 0.35 }, (g, o, L) => {
  const x = hilt(g, L, -0.17, 0.11, 0x6a4a30, 0.012, 0.028, 0.0155); straight(g, L, x, 0.22, 0.02, 0.006, 0.12, 0.0155);
});

// Long sword (spatha) of the soldier of the fourth century, worn on a baldric at the left side.
// variant: 'sheathed' (in its scabbard of wood and leather with bronze chape and slide)
def('spatha', { grip: [[-0.35, 0.02, 0, 1, 0, 0]], mass: 1.1 }, (g, o, L) => {
  const x = hilt(g, L, -0.45, 0.17, 0x8a6a48, 0.014, 0.036);
  if (o.variant !== 'sheathed') return straight(g, L, x, 0.74, 0.025, 0.006, 0.1);
  g.set(M.HIDE, 0x5a2f24).ao(1); aim(g, [x, 0.02, 0], [1, 0, 0]);
  turn(g, [[0.034, 0], [0.033, 0.64, 1], [0.036, 0.64, 1], [0.036, 0.72], [0.022, 0.76], [0, 0.765]], { segs: pk(L, 4, 6, 10), sx: 0.4, crease: 0.3, col: (y) => (y > 0.64 ? C.bronze : 0x5a2f24) });
  g.pop();
  if (L > 0) { g.set(M.BRONZE, C.bronze).ao(0.8); g.box(x + 0.1, 0.034, -0.012, x + 0.2, 0.042, 0.012, 'y-'); }
});

// Wooden sword: for training at the post - and, as the rudis, the token of a gladiator's discharge.
def('sword_wooden', { grip: [[-0.25, 0.02, 0, 1, 0, 0]], mass: 0.7 }, (g, o, L) => {
  const x = hilt(g, L, -0.34, 0.15, 0x9a7a52);
  g.set(M.WOOD, 0xa68558).ao(1).push().translate(x, 0.02, 0).rotZ(-Math.PI / 2).rotY(Math.PI / 2);
  blade(g, L ? [[0, 0, 0.026, 0.014], [0, 0.4, 0.024, 0.012], [0, 0.5, 0.008, 0.008]] : [[0, 0, 0.026], [0, 0.5, 0.008]], 0.014, L ? 'diamond' : 'flat');
  g.pop();
});
