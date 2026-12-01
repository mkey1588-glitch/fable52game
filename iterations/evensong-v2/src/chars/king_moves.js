// The Briar King's moves: data, in the form boss_moves.js describes (a move is a list of parts; a part is a stretch
// of a clip played at a speed, or a hold). src/chars/boss.js plays them; the little code they call is in king.js.
//
// He is an executioner where Ondine is a duellist: fewer blows, slower to come and heavier when they land, and
// between them the briar does what a blade cannot: it runs along the water, comes up under the pilgrim, walls him in.
// His strokes are the same great-sword clips as hers on his own skeleton (the same hold, the same blade length), so
// what was measured for her strokes holds for his to within a hand: where each lands (`aim`), the ground it sweeps
// (`reach`, a little larger: he is 7 m to her 6.6).
//
// PHASE ONE, the sleeper            PHASE TWO, the bloom (the briar moves him: his wind-ups are quicker, src/core/rules.js)
//   cuts      two great cuts            storm     the petal storm closes on the court (it opens the phase)
//   fall      the sword goes up,        garden    bramble walls come up and stand
//             hangs, comes down         leap      the uprooting: thrown across the court, he comes down sword first
//   thrust    the long thrust           five      five cuts and the fall
//   reap      the round stroke          (runners come five abreast, and the ring comes three times)
//   mantle    the sweep of his mantle
//   runners   thorn runners
//   ring      the ring of roots
import { timeline } from './boss_moves.js';
export { timeline };

// WHAT HIS BLOWS COST THE PILGRIM (he has 130 health and four flasks of 58: src/core/rules.js). A great cut is a
// quarter of him, the fall two fifths; the briar's blows are lighter, and no shield stops them.
export const DAMAGE = { cut: 34, cut2: 25, fall: 54, thrust: 44, reap: 36, mantle: 16, runner: 26, root: 32, storm: 12, garden: 18, uproot: 22 };
const CUT = { damage: DAMAGE.cut, poise: 30, heavy: true };
const CUT2 = { damage: DAMAGE.cut2, poise: 20, heavy: false };
const FALLS = { damage: DAMAGE.fall, poise: 60, heavy: true, knockdown: true, weight: 'colossal' };
const THRUST = { damage: DAMAGE.thrust, poise: 50, heavy: true };
const REAPS = { damage: DAMAGE.reap, poise: 40, heavy: true };
const CHOP = { damage: DAMAGE.cut2, poise: 20, heavy: false };        // the blade that calls the runners: whoever stands under it is cut
export const MANTLE = { damage: DAMAGE.mantle, poise: 60, heavy: true, radius: 4.6 };       // round HIM: it throws, it does not cut
export const STOMP = MANTLE;                                          // (the name boss.js knows a blow round the body by)
const GUARD = { clip: 'idle', t0: 0.2, t1: 0.2 };                    // both arms as he stands on guard, the blade upright in both fists

const SIDE = 0.87;        // where the forehand and the chop both land (50 degrees to his left): he turns to put the pilgrim there
const REAP = 0.42;        // the round stroke: how far he bows over the blade
const TOUCH_CUT = { r: 2.6, power: 0.45 };
const FALL_TOUCH = { r: 5.5, power: 1.1, line: true };

// The fall (Mixamo's "great sword casting"): 0.3-0.68 the blade goes up over his head; held; 1.35-1.85 it tips over
// and drops behind his back; 1.85-2.25 he heaves it up; 2.25-2.45 over the top and down: it lies on the water straight
// ahead of him and he is on his knees until 3.7. Slower up than the Cantor's and longer in the air: the hang is the move.
const RAISE = (speed, track, more) => Object.assign({ clip: 'cast', at: 0.3, fade: 0.4, to: 0.68, speed, stage: 'windup', track, glow: 0.7, travel: 0 }, more);
const HEAVE = [
  { clip: 'cast', at: 1.35, fade: 0.12, to: 1.85, speed: 2.1, track: 0.45, glow: 1, travel: 0 },
  { to: 2.25, speed: 1.9, track: 0, glow: 1, travel: 0 },
];
const FALL = (touch) => [
  { to: 2.47, speed: 1.05, stage: 'active', arm: FALLS, track: 0, glow: 1, travel: 0, touch },
  { to: 3.7, speed: 0.62, stage: 'recover', glow: 0.2, travel: 0 },          // on his knees, the blade on the water: the longest opening he gives
  { to: 4.35, speed: 0.9, travel: 0 },
];
// The two cuts: A the forehand (slash_combo's first cut: over his right shoulder and down across his front, he walks
// into it), B the chop (heavy_swing: round behind him and over the top, down on his left front).
const cutA = (arm, wind, cut, first, walk = 0.6) => [
  { clip: 'slash_combo', at: first ? 0.3 : 0.5, fade: first ? 0.35 : 0.25, to: 0.74, speed: wind, stage: 'windup', track: first ? 1.6 : 1.1, glow: 0.6, travel: walk, aim: SIDE },
  { to: 1.08, speed: cut, stage: 'active', arm, glow: 1, travel: walk, touch: TOUCH_CUT },
];
const cutB = (arm, wind, cut) => [
  { clip: 'heavy_swing', at: 2.08, fade: 0.25, to: 2.47, speed: wind, stage: 'windup', track: 1.1, glow: 0.6, travel: 0, aim: SIDE },
  { to: 2.93, speed: cut, stage: 'active', arm, glow: 1, travel: 0, touch: TOUCH_CUT },
];

export const MOVES = {
  // 1. Two great cuts, walking: the forehand, a breath, the chop. Each takes its time to come and is a quarter of him.
  cuts: {
    phase: 1, range: [2.8, 7.4], arc: 1.5, aim: SIDE, weight: 3, cool: 4,
    parts: [
      ...cutA(CUT, 0.4, 0.72, true),
      { hold: 0.18, speed: 0.05, track: 0.9, glow: 0.6, travel: 0 },          // the blade lies where it fell a moment: he looks for the man
      ...cutB(CUT, 0.48, 1.2),
      { to: 3.0, speed: 0.1, stage: 'recover', travel: 0 },
    ],
  },

  // 2. The fall: the sword goes up, hangs (a short time or a long one: he chooses), drops behind his back and comes
  //    over in a full arc: it lies on the water in a line straight ahead of him.
  fall: {
    phase: 1, range: [3.0, 7.6], arc: 1.3, aim: 0, weight: 2.4, cool: 7,
    begin(b) { b.var.hold = b.rand() < 0.5 ? 0.6 : 1.3; },
    parts: [
      RAISE(0.32, 1.4),
      { hold: (b) => b.var.hold - 0.2, speed: 0.04, track: 0.6, glow: 1 },
      ...HEAVE,
      ...FALL(FALL_TOUCH),
    ],
  },

  // 3. The long thrust from range: the blade levels down at him along a line; he holds; then the point comes a long
  //    way very fast down that line. Sidestep.
  thrust: {
    phase: 1, range: [7.0, 16], arc: 1.1, aim: -0.08, weight: 1.8, cool: 8,
    w: (b, s) => (b.punish > 0 ? 4 : 1),
    begin(b) { b.var.hold = 0.15 + b.rand() * 0.45; },
    parts: [
      { clip: 'upward_thrust', at: 0, fade: 0.4, to: 0.44, speed: 0.34, stage: 'windup', track: 2.0, travel: 0, glow: 0.7 },
      { to: 0.62, speed: 0.45, track: 1.5, travel: 0, glow: 1, stoop: 0.55, lower: 0.42 },
      { hold: (b) => b.var.hold, speed: 0.03, track: 1.2, glow: 1, stoop: 0.55, lower: 0.42 },
      { hold: 0.32, speed: 0.03, track: 0, glow: 1, stoop: 0.55, lower: 0.42, on: (b) => b.lungeAim() },
      { to: 0.92, speed: 0.7, stage: 'active', arm: THRUST, track: 0, travel: (b) => b.var.reach, side: 0, glow: 1, stoop: 0.55, lower: 0.42 },
      { to: 1.0, speed: 0.6, arm: THRUST, travel: 0, back: 0, glow: 1, stoop: 0.55, lower: 0.42 },
      { to: 1.3, speed: 0.36, stage: 'recover', travel: 0, back: 0, glow: 0.3, stoop: 0.55, lower: 0.42 },
      { to: 1.7, speed: 0.7, travel: 0, back: 0.15 },
      { to: 2.25, speed: 0.6, travel: 0, back: 0.15 },
    ],
  },

  // 4. The round stroke, for the man who stands behind him or circles him: the blade swings out behind him, he chops
  //    it down on his left, and it comes back round low, across his front and all the way behind him.
  reap: {
    phase: 1, range: [1.6, 5.9], arc: 1.9, aim: SIDE, weight: 1.4, cool: 9, coolPressed: 0.6,
    w: (b, s) => (Math.abs(s.bearing) > 1.4 ? 3.5 : 1) * (b.hugged > 1.5 ? 1.5 : 1) * (b.pressed > 30 ? 1.5 : 1),
    fits: (b, s) => !(Math.abs(s.bearing) > 2.5 && s.dist < 3.1),
    parts: [
      { clip: 'heavy_swing', at: 1.95, fade: 0.35, to: 2.47, speed: 0.42, stage: 'windup', track: 1, travel: 0, glow: 0.7 },
      { to: 2.93, speed: 1.1, stage: 'active', arm: REAPS, track: 0, travel: 0, glow: 1, touch: TOUCH_CUT, stoop: REAP },
      { to: 3.95, speed: 1.25, arm: REAPS, travel: 0, glow: 1, stoop: REAP },
      { to: 4.4, speed: 0.55, stage: 'recover', travel: 0, glow: 0.3 },
      { to: 5.2, speed: 0.9, travel: 0 },
    ],
  },

  // 5. The mantle, for the man at his feet wherever he stands: he gathers himself, the blade upright in both fists,
  //    and turns once on his heel; the torn cloth and the water come round with him and throw back whoever is within
  //    a blade's reach of his body. It throws; it does not cut. (Mixamo's spinning kick: at his size the leg passes
  //    high over a man, and what is seen is a giant turning with his cloak out.)
  mantle: {
    phase: 1, range: [0, 3.9], arc: Math.PI, aim: 0, weight: 1.8, cool: 5, coolPressed: 0.7,
    w: (b, s) => (b.hugged > 1.2 ? 2 : 1),
    parts: [
      { clip: 'kick_spin', at: 0.02, fade: 0.3, to: 0.3, speed: 0.36, stage: 'windup', track: 1.4, travel: 0, glow: 0.6, arms: GUARD, up: 1 },
      { hold: 0.22, speed: 0.03, track: 0, glow: 1, arms: GUARD, up: 1 },
      { to: 0.5, speed: 1.0, track: 0, travel: 0, glow: 1, arms: GUARD, up: 1 },
      { to: 0.78, speed: 1.0, stage: 'active', track: 0, travel: 0, glow: 1, arms: GUARD, up: 1, on: (b) => b.mantleSweep() },
      { to: 1.45, speed: 0.55, stage: 'recover', travel: 0, glow: 0.2, arms: GUARD, up: 1 },
    ],
  },

  // 6. Thorn runners: the blade goes back over his shoulder and lines of light lie on the water, turning with him;
  //    he chops it down into the water and the briar races out along them. Jump them, or stand between two.
  //    Three abreast; five in the bloom.
  runners: {
    phase: 1, range: [5.5, 40], arc: 1.3, aim: 0, weight: 2, cool: 9,
    w: (b, s) => (s.dist > 9 ? 1.7 : 1) * (b.punish > 0 ? 2.5 : 1),
    begin(b) { b.var.n = b.phase === 2 ? 5 : 3; },
    parts: [
      { clip: 'slash_down', at: 0.02, fade: 0.4, to: 0.3, speed: 0.22, stage: 'windup', track: 1.5, travel: 0, glow: 0.8, on: (b) => b.runnersWarn() },
      { hold: 0.4, speed: 0.03, track: 0.45, glow: 1 },
      { to: 0.8, speed: 0.95, stage: 'active', arm: CHOP, track: 0, travel: 0, glow: 1, touch: { r: 3, power: 0.9, on: (b) => b.runnersLoose() } },
      { to: 0.9, speed: 0.6, travel: 0, glow: 1, on: (b) => b.runnersLoose() },      // (if the point never met the water they still leave)
      { to: 1.2, speed: 0.34, stage: 'recover', travel: 0, glow: 0.3 },
    ],
    end(b) { b.fx.runnerDrop(); },
  },

  // 7. The ring of roots: he crouches, the sword upright in his fist, and a ring is lit on the water where the pilgrim
  //    stands; he pulls his free hand up and the roots come up in it. Leave the ring. In the bloom it comes three times.
  ring: {
    phase: 1, range: [0, 40], arc: Math.PI, aim: 0, weight: 1.6, cool: 11,
    w: (b, s) => (s.dist > 8 ? 1.7 : 1) * (b.punish > 0 ? 2.5 : 1),
    begin(b) { b.var.rings = b.phase === 2 ? 3 : 1; },
    parts: [
      { clip: 'cast_up', at: 0.1, fade: 0.4, to: 0.95, speed: 0.72, stage: 'windup', track: 1.2, glow: 0.8, up: 1, on: (b) => b.ringCast() },
      { to: 1.45, speed: 0.9, stage: 'active', glow: 1, up: 1 },
      { when: (b) => b.var.rings > 1, hold: 0.3, speed: 0.03, glow: 1, up: 1, on: (b) => b.ringCast() },
      { when: (b) => b.var.rings > 1, hold: 0.75, speed: 0.03, stage: 'active', beat: true, glow: 1, up: 1, on: (b) => b.ringCast() },
      { when: (b) => b.var.rings > 1, hold: 0.5, speed: 0.03, stage: 'active', beat: true, glow: 1, up: 1 },
      { to: 2.1, speed: 0.75, stage: 'recover', glow: 0.3, up: 0.6 },
    ],
  },

  // 8. The petal storm (the bloom opens with it): he gathers himself and bursts open, and a turning wall of petals
  //    closes on the court from its edges, stands round the middle of it and breaks. What lies inside it is safe.
  storm: {
    phase: 2, range: [0, 40], arc: Math.PI, aim: 0, weight: 1.2, cool: 34,
    w: (b, s) => (b.fx.stormS && b.fx.stormS.on ? 0 : 1),
    parts: [
      { clip: 'cast_area2', at: 0.3, fade: 0.45, to: 1.63, speed: 0.8, stage: 'windup', track: 0.8, glow: 0.9, up: 1 },
      { to: 2.1, speed: 0.9, stage: 'active', glow: 1, up: 1, on: (b) => b.stormCast() },
      { to: 2.9, speed: 0.7, stage: 'recover', glow: 0.3, up: 0.6 },
    ],
  },

  // 9. The thorn garden: he thrusts his free hand out and lines are lit across the court; brambles come up along
  //    them and stand for a while. They do not chase: they take ground.
  garden: {
    phase: 2, range: [0, 40], arc: Math.PI, aim: 0, weight: 1.5, cool: 18,
    w: (b, s) => (s.dist > 7 ? 1.5 : 1),
    parts: [
      { clip: 'cast_fwd', at: 0.25, fade: 0.4, to: 1.1, speed: 0.75, stage: 'windup', track: 1.2, glow: 0.8, up: 1, on: (b) => b.gardenMark() },
      { to: 1.6, speed: 0.8, stage: 'active', glow: 1, up: 1 },
      { to: 2.3, speed: 0.8, stage: 'recover', glow: 0.3, up: 0.6 },
    ],
  },

  // 10. The uprooting (boss.js knows a leap by the name `leap`): a deep crouch, the blade going up over his head; the
  //     roots throw him six metres up and he comes down sword first where the pilgrim stood; thorns burst out of the
  //     water where the blade falls and a ring of water runs out from it. From close by he goes up and back.
  leap: {
    phase: 2, range: [0, 19], arc: 1.3, aim: 0, weight: 1.7, cool: 12,
    w: (b, s) => (b.punish > 0 ? 3 : 1) * (s.dist >= 9 ? 1.2 : b.hugged > 2.5 ? 1.8 : 0.7),
    end(b) { b.char.overlayOff(0.2); },
    parts: [
      { clip: 'jump_mutant', at: 0.05, fade: 0.35, to: 0.5, speed: 0.4, stage: 'windup', track: 2.2, travel: 0, glow: 0.8, arms: { clip: 'cast', t0: 0.3, t1: 0.7 }, up: 'near', on: (b) => b.uprootMark() },
      { to: 1.47, speed: 0.72, track: 0, travel: 0, glow: 1, arms: { clip: 'cast', t0: 0.7, t1: 1.3 }, on: (b) => b.leapStart(), each: (b) => b.leapFly() },
      { clip: 'cast', at: 2.24, fade: 0.1, to: 2.47, speed: 1.05, stage: 'active', arm: FALLS, track: 0, travel: 0, glow: 1, on: (b) => b.leapLand(), touch: { r: 6, power: 1.3, line: true, on: (b) => b.leapRing() } },
      { to: 3.7, speed: 0.66, stage: 'recover', travel: 0, glow: 0.2 },
      { to: 4.35, speed: 0.9, travel: 0 },
    ],
  },

  // 11. Five cuts and the fall: the two cuts twice over, lighter and quick, and out of the last one the blade goes up.
  five: {
    phase: 2, range: [2.8, 6.8], arc: 1.5, aim: SIDE, weight: 2.4, cool: 11,
    parts: [
      ...cutA(CUT2, 0.6, 0.9, true, 0.5),
      ...cutB(CUT2, 0.68, 1.35),
      ...cutA(CUT2, 0.4, 0.9, false, 0.5),
      ...cutB(CUT2, 0.68, 1.35),
      RAISE(0.85, 1.5, { aim: 0, fade: 0.3 }),
      { hold: 0.45, speed: 0.04, track: 0.7, glow: 1 },
      ...HEAVE,
      ...FALL(FALL_TOUCH),
    ],
  },
};

// THE GROUND EACH MOVE'S BLADE SWEEPS (boss_moves.js, REACH: for every 15 degrees of his own frame, how far out the
// blade comes over the whole move, at any height and under 1.8 m). These are the Cantor's measured tables for the same
// strokes, times 7 / 6.6 (his height to hers) and rounded up: until they are measured on him
// (tools/tests/fightpolish/gen_reach.mjs) they err on the side of keeping his blade off the stone.
const K = 7 / 6.6, grow = (a) => a.map((v) => (v ? Math.ceil(v * K * 10) / 10 : 0));
const HERS = {
  cuts: { any: [7.8, 8.5, 8.3, 7.5, 7.1, 6.9, 5.9, 5.6, 5.8, 5.9, 5.9, 5.8, 5.5, 5.2, 5, 5, 5, 5.1, 5.5, 6.5, 6.8, 7.5, 7.4, 6.9],
          low: [6.2, 6.7, 8.1, 7.5, 7.1, 6.9, 5.2, 5.2, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6.1, 7.1, 6.9] },
  fall: { any: [7.5, 6.2, 2.7, 1.5, 0.9, 0.8, 0.8, 0.7, 0.7, 1, 1.2, 2.2, 4.4, 5.8, 1.5, 1.2, 1.1, 1.1, 1.1, 1.3, 1.7, 2.7, 4.3, 5.2],
          low: [7.5, 3.9, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  reap: { any: [7, 6.3, 5.7, 5.6, 5.6, 5.5, 5.2, 5.7, 6.2, 6.2, 6, 5.8, 5.6, 5.6, 5.5, 5.4, 5.4, 5.3, 5.3, 5.3, 5.3, 5.3, 6.1, 6.8],
          low: [6.7, 6.3, 5.7, 5.6, 5.6, 5.5, 5.2, 5.2, 3.7, 5.9, 5.5, 5.5, 5.6, 5.6, 5.1, 5, 5.2, 5.2, 5.2, 5.2, 5.2, 5.1, 4.7, 4.2] },
  five: { any: [8.2, 9, 8.9, 7.6, 8.4, 6.9, 5.9, 5.5, 5.8, 5.9, 5.9, 5.8, 5.6, 5.1, 5, 5, 5.2, 6.1, 5.6, 6.5, 6.7, 7.4, 7.3, 6.6],
          low: [6.2, 6.7, 8.5, 7.6, 8.4, 6.9, 5.2, 5.2, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 7, 6.6] },
};
const REACH = {};
for (const k in HERS) { const r = REACH[k] = { any: grow(HERS[k].any), low: grow(HERS[k].low) }; r.anyMax = Math.max(...r.any); r.lowMax = Math.max(...r.low); }
REACH.thrust = { line: 3.4, width: 0.75, back: 9, right: 4.7 };      // the thrust is a lane
REACH.leap = REACH.fall;
REACH.runners = REACH.fall;                                           // a chop straight ahead of him

/** The order he weighs them in. */
export const ORDER = ['cuts', 'fall', 'thrust', 'reap', 'mantle', 'runners', 'ring', 'storm', 'garden', 'leap', 'five'];
for (const name of ORDER) { MOVES[name].name = name; MOVES[name].reach = REACH[name] || null; }
