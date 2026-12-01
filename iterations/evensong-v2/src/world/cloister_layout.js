// The Briar Cloister's measurements and where everything stands.
//
// A square court (the garth) closed in on all four sides by arcades: six bays a side, the bay the cathedral's own
// (the kit's arcade pieces are modelled to it). Axes as in the Drowned Choir: y up; EAST, where the moon rises and
// the King stands, is -z; the pilgrim comes in from the WEST (+z); looking east, +x is on the right (south).
export const BAY = 38 / 7;                  // pier to pier (src/world/layout.js: the same stone, the same masons)
export const BAYS = 6;                      // bays in each side
export const HALF = (BAYS * BAY) / 2;       // the arcades stand at x = +-HALF and z = +-HALF (16.29 m)
export const WALK = 7;                      // the cloister walk: from an arcade to the wall behind it
/** Where the piers of one side stand, along that side (seven of them: the two outermost are the court's corners). */
export const PIER_S = Array.from({ length: BAYS + 1 }, (_, i) => -HALF + i * BAY);
/** The middle of each bay of one side, along that side. */
export const BAY_S = Array.from({ length: BAYS }, (_, i) => -HALF + (i + 0.5) * BAY);

// The four sides. A piece of the kit is modelled for the cathedral's SOUTH arcade: it stands on the line x = +13 and
// looks toward -x. `ry` turns it to look into the court from each side; `at(s)` is where the point s metres along
// the side lies. Along a side, s runs so that the piece's own +z keeps pointing the way s grows.
// `at(s, d)` goes d metres further out from the court (into the walk behind the arcade).
export const SIDES = {
  s: { ry: 0, at: (s, d = 0) => ({ x: HALF + d, z: s }) },                       // south: the kit as modelled
  n: { ry: Math.PI, at: (s, d = 0) => ({ x: -HALF - d, z: -s }) },               // north
  e: { ry: Math.PI / 2, at: (s, d = 0) => ({ x: s, z: -HALF - d }) },            // east: the moon's side
  w: { ry: -Math.PI / 2, at: (s, d = 0) => ({ x: -s, z: HALF + d }) },           // west: where he comes in
};

// What is left of each bay of each side's arcade (the kit's states, as in src/world/layout.js: C whole to the
// clerestory, T to the triforium, R the arch alone and ragged, H half an arch, X a stump), and of the wall behind it
// across the walk. '~' turns a bay end for end. The east side is lowest: the moon stands behind it, seen over the
// broken wall and through the arches. The west side's middle is open: the way in.
export const STATES = {
  T: ['arcade_full', 'trif_full'], Td: ['arcade_full', 'trif_down'], Tl: ['arcade_full', 'trif_low'],
  A: ['arcade_full'], R: ['arcade_ruin_a'], Rb: ['arcade_ruin_b'], H: ['arcade_half'], X: ['arcade_stub'], _: [],
};
export const ARCADE = {
  e: ['Tl', 'R', '_', '_', 'Rb', 'Td~'],        // the two middle bays are down: the tomb stands in the gap, the moon behind it
  s: ['Td', 'T', 'Tl', 'R', 'Td~', 'T'],
  n: ['T', 'Tl', 'Rb', 'Td', 'T', 'Td~'],
  w: ['T', 'Td', 'A', 'A', 'Tl~', 'T'],
};
export const WALL = {
  e: ['low', 'down', '', '', 'down~', 'low'],
  s: ['full', 'gap', 'full', 'down', 'low', 'full'],
  n: ['full', 'down~', 'low', 'full', 'gap', 'full'],
  w: ['full', 'low', 'gap', 'gap', 'down~', 'full'],
};

// The play area: the court, two metres inside the arcades' line, its corners rounded.
export const BOUNDS = { hx: HALF - 2.1, hz: HALF - 2.1, r: 5 };
export const SPAWN = {
  player: { x: 0, z: 10.5, yaw: Math.PI }, boss: { x: 0, z: -7.5, yaw: 0 },
  door: { x: BAY / 2, z: HALF + 3.2, yaw: Math.PI },    // where he stands in the west arcade's open arch (the opening): the arch south of the middle pier (a pier stands on the centre line)
  kneel: { x: 0, z: -10.5, yaw: 0 },                    // the King's mark before the fight: at the foot of his tomb. (The name is the engine's, from the first fight.)
};
// The King's tomb: in the middle of the east side, where the arcade's middle pier stood, just outside the play area.
export const TOMB = { x: 0, z: -HALF - 0.55 };
// The moon: a huge, low harvest moon behind the east arcade. `dir` is the way its light comes (toward the moon);
// `seen` is the ball the sky draws: x, y, z, radius in metres (far enough that it hardly slides as the camera walks).
export const MOON = { dir: [0.06, 0.42, -1], seen: { x: 7, y: 51, z: -120, r: 19 } };

// What stands in the court (never on the centre line, three metres clear of the spawn points): circles for bodies,
// blades and the camera, each with the height the stone stands there.
const stone = (x, z, r, h) => ({ x, z, r, h, top: h });
export const DRUMS = [{ x: -10.2, z: -5.4, r: 0.95 }, { x: -8.75, z: -4.6, r: 0.95 }, { x: -7.2, z: -3.8, r: 0.9 }];      // a toppled pier, north-east
export const HEAP = { x: 9.3, z: 6.2, r: 1.15 };                                                                          // fallen stones, south-west
export const COLLIDERS = [
  stone(-10.2, -5.4, 1.05, 1.93), stone(-9.45, -5.0, 1.07, 1.93), stone(-8.75, -4.6, 1.06, 1.9), stone(-7.95, -4.2, 1.1, 2.0), stone(-7.2, -3.8, 1.2, 2.2),
  stone(9.3, 6.2, 1.2, 1.15), stone(9.75, 7.2, 0.95, 1.4),
];
