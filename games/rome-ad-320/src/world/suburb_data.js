// The country round Rome, AD 320: roads beyond the gates and the fixed points of the suburbs. Pure data.
// Units and frame as in data.js (metres; +x east, +z south; origin the Forum).
//
// The plan's street network stops at the gates, so the consular roads are carried on here to the edge of the
// terrain lattice. Their first stretch from each gate follows the attested direction; further out they are
// fitted to this model's ground (its Tiber runs straighter than the real one, so the Flaminia keeps east of it).
// kind: 0 consular road (basalt carriageway 14 Roman feet wide, kerbs, gravel walks), 1 lesser paved road, 2 earth track.
export const VIAE = [
  ['Via Flaminia', 0, [-754, -2111], [-762, -2420], [-748, -2800], [-705, -3215]],
  ['Via Salaria vetus', 1, [240, -1867], [330, -2180], [300, -2650], [350, -3215]],
  ['Via Salaria', 0, [1011, -2000], [1130, -2420], [1190, -2850], [1300, -3215]],
  ['Via Nomentana', 0, [1343, -1778], [1560, -2180], [1900, -2600], [2380, -3215]],
  ['Via Tiburtina', 0, [2073, -556], [2420, -730], [2860, -1010], [3215, -1150]],
  ['Via Praenestina', 0, [2479, 122], [2760, 70], [3215, -60]],
  ['Via Labicana', 0, [2479, 122], [2740, 250], [3215, 560]],
  ['Via Asinaria', 1, [1965, 744], [2180, 990], [2600, 1420], [3215, 2100]],
  ['Via Latina', 0, [1426, 1778], [1700, 1990], [2150, 2520], [2700, 3215]],
  ['Via Appia', 0, [1368, 2100], [1540, 2400], [1790, 2830], [2000, 3215]],
  ['Via Ardeatina', 1, [900, 2050], [880, 2420], [960, 2850], [1010, 3215]],
  ['Via Ostiensis', 0, [-340, 1778], [-300, 2060], [-380, 2500], [-440, 2900], [-470, 3215]],
  ['Via Portuensis', 0, [-1268, 1389], [-1450, 1640], [-1560, 2100], [-1500, 2650], [-1440, 3215]],
  ['Via Aurelia', 0, [-1998, 444], [-2260, 470], [-2700, 430], [-3215, 380]],
  ['Via Cornelia', 0, [-1934, -808], [-2080, -770], [-2260, -716], [-2920, -716], [-3215, -660]],
  ['Via Triumphalis', 0, [-1934, -808], [-1935, -1060], [-1925, -1420], [-1975, -1800], [-2120, -2300], [-2330, -2800], [-2520, -3215]],
  ['Via ad Molem', 1, [-1935, -1060], [-1800, -1120], [-1640, -1160]],
  ['Semita Vaticana', 2, [-2260, -716], [-2330, -640], [-2340, -520], [-2420, -300], [-2380, 60], [-2260, 470]],
  ['Semita Tiberina', 2, [-762, -2420], [-930, -2520], [-960, -2900], [-930, -3215]],
  ['Semita Almonis', 2, [1540, 2400], [1250, 2560], [960, 2850]],
  ['Semita Praenestina', 2, [2760, 70], [2820, -400], [2860, -1010]],
  ['Semita Labicana', 2, [2740, 250], [2700, 700], [2600, 1420]],
  ['Semita Salaria', 2, [1130, -2420], [760, -2560], [330, -2180]],
];
export const VIA_HW = [5.0, 3.6, 2.1];          // corridor half-widths by kind (carriageway plus margins)

// Fixed points outside the walls. kind selects the builder; a = heading of the local +x axis.
// The Vatican group stands in the valley floor of this terrain model, about 400 m south of its surveyed
// latitude: the model's Vatican hill is a smooth dome that covers the true site (see the source note in suburb.js).
export const VATICAN = { ox: -2625, oz: -615, len: 540, hw: 46 };      // circus of Gaius and Nero: obelisk, axis E-W
export const FIXED = [
  { id: 'circus', kind: 'circusNero', x: VATICAN.ox, z: VATICAN.oz, a: 0, rect: [-275, -50, 275, 50] },
  { id: 'necropolis', kind: 'necropolis', x: -2610, z: -716, a: 0, rect: [-150, -20, 150, 20] },
  { id: 'basilica', kind: 'basilicaWorks', x: -2618, z: -716, a: 0, rect: [-72, -48, 78, 48] },
  { id: 'meta', kind: 'meta', x: -1905, z: -1010, a: 0.2, rect: [-18, -18, 18, 18] },
  { id: 'terebinth', kind: 'tumulus', x: -1965, z: -940, a: 0, rect: [-14, -14, 14, 14], opts: { d: 22, tower: true } },
  { id: 'paetus', kind: 'tumulus', x: 1165, z: -2500, a: 0, rect: [-20, -20, 20, 20], opts: { d: 35 } },
  { id: 'eurysaces', kind: 'eurysaces', x: 2504, z: 126, a: -0.05, rect: [-8, -6, 8, 6] },
  { id: 'mars', kind: 'temple', x: 1500, z: 2250, a: 2.62, rect: [-18, -12, 18, 12], opts: { w: 14, l: 26, colH: 9 } },
  { id: 'phrygianum', kind: 'temple', x: -2310, z: -660, a: 2.2, rect: [-12, -9, 12, 9], opts: { w: 9, l: 15, colH: 6 } },
];
