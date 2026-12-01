// Authored topography of Rome c. AD 320. Units: metres. Origin: central Forum Romanum.
// +x east, +z south, y up measured above the normal level of the Tiber (y = 0).
// Positions come from published plans and modern survey coordinates reduced to this frame;
// see SOURCES.md for what is measured and what is inferred.
import { ll } from '../core/util.js';

export const WORLD = { half: 3200, cell: 8 };        // terrain lattice covers [-3200, 3200]^2

// ---- the Tiber: centreline from north to south, with channel half-widths ------------
export const RIVER = [
  [-1010, -3300, 52], [-1040, -2700, 50], [-1075, -2250, 50], [-1040, -1900, 50], [-960, -1560, 48], [-1010, -1290, 48],
  [-1190, -1100, 48], [-1420, -1030, 50], [-1650, -1010, 50], [-1840, -900, 52], [-1905, -680, 52], [-1820, -430, 50],
  [-1560, -200, 50], [-1290, -20, 50], [-1040, 110, 52], [-820, 180, 62], [-630, 225, 86], [-470, 330, 60],
  [-520, 520, 50], [-640, 800, 50], [-800, 1030, 50], [-930, 1290, 52], [-1020, 1560, 52], [-1090, 1860, 52],
  [-1000, 2200, 54], [-860, 2600, 56], [-800, 3300, 58],
];
// The same line carried on beyond the surveyed area, for the distant landscape.
export const RIVER_EXT = [[300, -12500, 60], [-150, -9000, 60], [-650, -6400, 58], [-930, -4600, 55], ...RIVER, [-930, 4500, 60], [-1350, 6400, 62], [-2100, 9000, 66], [-3300, 12500, 70]];
export const ISLAND = { x: -630, z: 225, a: 0.43, hx: 132, hz: 30, y: 4.6 };

// ---- hills: smooth plateaus (x, z, rx, rz, rotation, height, flatness 0..1) -----------
export const HILLS = [
  { n: 'Capitolium', x: -300, z: 45, rx: 120, rz: 100, a: 1.1, h: 38, f: 0.62 },
  { n: 'Arx', x: -182, z: -152, rx: 100, rz: 88, a: 0.5, h: 41, f: 0.6 },
  { n: 'Asylum', x: -212, z: -86, rx: 88, rz: 76, a: 0.5, h: 30, f: 0.5 },
  { n: 'Palatine', x: 140, z: 450, rx: 285, rz: 195, a: 0.607, h: 44, f: 0.78 },
  { n: 'Velia', x: 300, z: 160, rx: 190, rz: 130, a: 0.4, h: 24, f: 0.45 },
  { n: 'Aventine', x: -380, z: 1070, rx: 430, rz: 300, a: 0.62, h: 40, f: 0.66 },
  { n: 'Lesser Aventine', x: 420, z: 1340, rx: 320, rz: 250, a: 0.3, h: 34, f: 0.55 },
  { n: 'Caelian', x: 1010, z: 650, rx: 640, rz: 250, a: 0.22, h: 42, f: 0.62 },
  { n: 'Lateran', x: 1900, z: 780, rx: 520, rz: 380, a: 0.1, h: 39, f: 0.6 },
  { n: 'Oppian', x: 860, z: 40, rx: 400, rz: 235, a: 0.25, h: 45, f: 0.66 },
  { n: 'Cispian', x: 930, z: -360, rx: 330, rz: 150, a: -0.35, h: 46, f: 0.6 },
  { n: 'Viminal', x: 880, z: -720, rx: 450, rz: 140, a: -0.5, h: 48, f: 0.62 },
  { n: 'Quirinal', x: 430, z: -1030, rx: 640, rz: 175, a: -0.73, h: 50, f: 0.66 },
  { n: 'Esquiline plateau', x: 1950, z: -500, rx: 1000, rz: 1350, a: 0, h: 51, f: 0.72 },
  { n: 'Pincian', x: -180, z: -1960, rx: 560, rz: 330, a: -0.2, h: 50, f: 0.6 },
  { n: 'Pincian east', x: 650, z: -2050, rx: 700, rz: 420, a: 0, h: 50, f: 0.6 },
  { n: 'Janiculum', x: -1930, z: 420, rx: 330, rz: 1150, a: 0.08, h: 72, f: 0.45 },
  { n: 'Vatican', x: -2550, z: -1250, rx: 560, rz: 520, a: 0, h: 58, f: 0.4 },
  { n: 'Monte Testaccio', x: -812, z: 1833, rx: 135, rz: 115, a: 0.3, h: 30, f: 0.3 },
];
export const PLAIN = 7.2;        // general level of the low ground above the river

// ---- sites: monuments and precincts ---------------------------------------------------
// a: heading of the local +x axis, (cos a, sin a) in (x, z). rect: local bounds [x0, z0, x1, z1].
// y: level of the site datum (pad). pad: terrain is flattened to y inside rect (blend metres).
// kind selects the builder module; opts are passed through.
export const SITES = [
  { id: 'forum', name: 'Forum Romanum', x: 0, z: 0, a: 0.51, rect: [-168, -80, 215, 105], y: 9, pad: 24, kind: 'forum', label: [0, 0], cat: 'civic' },
  { id: 'capitol', name: 'Capitolium', x: -205, z: -85, a: 0.51, rect: [-90, -118, 51, 205], y: 9, pad: 0, kind: 'capitol', label: [-26, 150], cat: 'sacred' },
  { id: 'fora', name: 'Imperial Fora', x: 60, z: -200, a: 0.80, rect: [-262, -118, 300, 60], y: 11, pad: 24, kind: 'fora', label: [-60, -29], cat: 'civic' },
  { id: 'caesar', name: 'Forum of Caesar', x: -70, z: -150, a: 0.80, rect: [-85, -40, 70, 40], y: 10, pad: 14, kind: 'caesar', label: [0, 0], cat: 'civic' },
  { id: 'markets', name: 'Markets of Trajan', x: 136, z: -337, a: 0.80, rect: [-75, -48, 75, 46], y: 12, pad: 0, kind: 'markets', label: [0, 0], cat: 'trade' },
  { id: 'titus', name: 'Arch of Titus', x: 262, z: 196, a: 0.42, rect: [-7, -9, 7, 9], y: 24, pad: 16, kind: 'arch', opts: { type: 'titus' }, label: [0, 0], cat: 'civic' },
  { id: 'colosseum', name: 'Flavian Amphitheatre', x: 572, z: 255, a: 0.30, rect: [-112, -96, 112, 96], y: 15, pad: 60, kind: 'colosseum', label: [0, 0], cat: 'spectacle' },
  { id: 'constantine', name: 'Arch of Constantine', x: 447, z: 318, a: 1.62, rect: [-8, -15, 8, 15], y: 15, pad: 0, kind: 'arch', opts: { type: 'constantine' }, label: [0, 0], cat: 'civic' },
  { id: 'valley', name: 'Meta Sudans', x: 468, z: 268, a: 0, rect: [-12, -80, 50, 34], y: 15, pad: 0, kind: 'valley', label: [0, 20], cat: 'civic' },
  { id: 'venusroma', name: 'Temple of Venus and Roma', x: 378, z: 193, a: 0.28, rect: [-76, -53, 76, 53], y: 24, pad: 0, kind: 'venusroma', label: [0, 0], cat: 'sacred' },
  { id: 'maxentius', name: 'Basilica Nova', x: 258, z: 82, a: 0.40, rect: [-53, -36, 53, 36], y: 19, pad: 14, kind: 'maxentius', label: [0, 0], cat: 'civic' },
  { id: 'palatine', name: 'Palatium', x: 140, z: 455, a: 0.607, rect: [-215, -135, 215, 202], y: 44, pad: 0, kind: 'palatine', label: [20, 0], cat: 'palace' },
  { id: 'circus', name: 'Circus Maximus', x: -8, z: 716, a: 0.607, rect: [-316, -78, 316, 78], y: 9, pad: 40, kind: 'circus', label: [0, 0], cat: 'spectacle' },
  { id: 'septizodium', name: 'Septizodium', x: 332, z: 792, a: 0.607 + Math.PI / 2, rect: [-10, -48, 14, 48], y: 10, pad: 10, kind: 'septizodium', label: [0, 0], cat: 'civic' },
  { id: 'pantheon', name: 'Pantheon', x: -696, z: -678, a: -Math.PI / 2, rect: [-78, -52, 160, 52], y: 7.5, pad: 20, kind: 'pantheon', label: [0, 0], cat: 'sacred' },
  { id: 'saepta', name: 'Saepta Iulia', x: -585, z: -645, a: -Math.PI / 2, rect: [-155, -56, 155, 56], y: 7.5, pad: 15, kind: 'quadriporticus', opts: { storeys: 1, garden: false, inner: 'hall' }, label: [0, 0], cat: 'civic' },
  { id: 'agrippa', name: 'Baths of Agrippa', x: -696, z: -548, a: Math.PI / 2, rect: [-48, -58, 48, 58], y: 7.5, pad: 12, kind: 'baths', opts: { scale: 0.42, enclosure: false }, label: [0, 0], cat: 'baths' },
  { id: 'nero', name: 'Baths of Nero and Alexander', x: -842, z: -705, a: Math.PI / 2, rect: [-62, -96, 62, 96], y: 7.5, pad: 12, kind: 'baths', opts: { scale: 0.7, enclosure: false }, label: [0, 0], cat: 'baths' },
  { id: 'stadium', name: 'Stadium of Domitian', x: -1011, z: -744, a: -1.728, rect: [-140, -56, 140, 56], y: 7.5, pad: 15, kind: 'stadium', label: [0, 0], cat: 'spectacle' },
  { id: 'pompey', name: 'Theatre of Pompey', x: -905, z: -295, a: Math.PI, rect: [-150, -76, 82, 76], y: 7.5, pad: 15, kind: 'theatre', opts: { r: 76, portico: 150, temple: true }, label: [20, 0], cat: 'spectacle' },
  { id: 'areasacra', name: 'Area Sacra', x: -722, z: -285, a: 0, rect: [-24, -58, 30, 58], y: 7.5, pad: 8, kind: 'areasacra', label: [0, 0], cat: 'sacred' },
  { id: 'marcellus', name: 'Theatre of Marcellus', x: -456, z: 67, a: 2.36, rect: [-68, -66, 44, 66], y: 7.5, pad: 12, kind: 'theatre', opts: { r: 65 }, label: [0, 0], cat: 'spectacle' },
  { id: 'balbus', name: 'Theatre of Balbus', x: -690, z: -165, a: Math.PI, rect: [-95, -47, 48, 47], y: 7.5, pad: 10, kind: 'theatre', opts: { r: 45, portico: 90 }, label: [0, 0], cat: 'spectacle' },
  { id: 'octaviae', name: 'Porticus Octaviae', x: -565, z: -8, a: 0.75, rect: [-68, -60, 68, 60], y: 7.5, pad: 10, kind: 'quadriporticus', opts: { temples: 2, garden: false }, label: [0, 0], cat: 'sacred' },
  { id: 'augmaus', name: 'Mausoleum of Augustus', x: -738, z: -1511, a: Math.PI / 2, rect: [-50, -50, 50, 50], y: 7.5, pad: 15, kind: 'mausoleum', opts: { type: 'augustus' }, label: [0, 0], cat: 'tomb' },
  { id: 'hadrianeum', name: 'Temple of Hadrian', x: -520, z: -760, a: Math.PI, rect: [-56, -46, 56, 46], y: 7.5, pad: 10, kind: 'quadriporticus', opts: { temples: 1, peripteral: true }, label: [0, 0], cat: 'sacred' },
  { id: 'marcus', name: 'Column of Marcus Aurelius', x: -415, z: -922, a: Math.PI, rect: [-30, -26, 30, 26], y: 7.5, pad: 8, kind: 'columnsq', label: [0, 0], cat: 'civic' },
  { id: 'sol', name: 'Temple of Sol', x: -305, z: -1065, a: Math.PI / 2, rect: [-66, -44, 66, 44], y: 8, pad: 10, kind: 'quadriporticus', opts: { temples: 1, round: true }, label: [0, 0], cat: 'sacred' },
  { id: 'caracalla', name: 'Baths of Caracalla', x: 589, z: 1500, a: 2.27, rect: [-168, -164, 168, 164], y: 16, pad: 40, kind: 'baths', opts: { scale: 1 }, label: [0, 0], cat: 'baths' },
  { id: 'diocletian', name: 'Baths of Diocletian', x: 1078, z: -1167, a: 2.30, rect: [-188, -180, 188, 180], y: 50, pad: 30, kind: 'baths', opts: { scale: 1.12, fresh: true }, label: [0, 0], cat: 'baths' },
  { id: 'trajanbaths', name: 'Baths of Trajan', x: 905, z: 35, a: 2.20, rect: [-160, -150, 160, 150], y: 45, pad: 30, kind: 'baths', opts: { scale: 0.95 }, label: [0, 0], cat: 'baths' },
  { id: 'constbaths', name: 'Baths of Constantine', x: 255, z: -640, a: 2.75, rect: [-62, -50, 62, 50], y: 40, pad: 16, kind: 'baths', opts: { scale: 0.42, enclosure: false, fresh: true }, label: [0, 0], cat: 'baths' },
  { id: 'port', name: 'Emporium', x: -771, z: 1278, a: 1.927, rect: [-250, -40, 250, 122], y: 5.2, pad: 30, kind: 'port', label: [0, 60], cat: 'trade' },
  { id: 'island', name: 'Insula Tiberina', x: -630, z: 225, a: 0.43, rect: [-140, -34, 140, 34], y: 4.6, pad: 0, kind: 'island', label: [0, 0], cat: 'sacred' },
  { id: 'hadmaus', name: 'Mausoleum of Hadrian', x: -1575, z: -1178, a: Math.PI / 2, rect: [-52, -52, 52, 52], y: 7, pad: 20, kind: 'mausoleum', opts: { type: 'hadrian' }, label: [0, 0], cat: 'tomb' },
  { id: 'lateran', name: 'Basilica Constantiniana', x: 1930, z: 800, a: Math.PI, rect: [-60, -36, 60, 36], y: 39, pad: 20, kind: 'church', label: [0, 0], cat: 'sacred' },
  { id: 'claudianum', name: 'Temple of Claudius', x: 655, z: 445, a: 0.30, rect: [-100, -88, 100, 88], y: 42, pad: 0, kind: 'quadriporticus', opts: { temples: 1, garden: true, terrace: true }, label: [0, 0], cat: 'sacred' },
  { id: 'diana', name: 'Temple of Diana', x: -420, z: 1015, a: -0.9, rect: [-55, -40, 55, 40], y: 40, pad: 12, kind: 'quadriporticus', opts: { temples: 1 }, label: [0, 0], cat: 'sacred' },
  { id: 'liviae', name: 'Porticus Liviae', x: 700, z: -170, a: 0.25, rect: [-58, -38, 58, 38], y: 34, pad: 12, kind: 'quadriporticus', opts: { garden: true }, label: [0, 0], cat: 'civic' },
  { id: 'medica', name: 'Nymphaeum of the Licinian Gardens', x: 2190, z: -175, a: 0, rect: [-22, -22, 22, 22], y: 51, pad: 10, kind: 'nymphaeum', label: [0, 0], cat: 'garden' },
  { id: 'pyramid', name: 'Pyramid of Cestius', x: -372, z: 1795, a: 0.35, rect: [-16, -16, 16, 16], y: 12, pad: 8, kind: 'pyramid', label: [0, 0], cat: 'tomb' },
  { id: 'ludus', name: 'Ludus Magnus', x: 742, z: 312, a: 0.30, rect: [-52, -40, 52, 40], y: 16, pad: 10, kind: 'ludus', label: [0, 0], cat: 'spectacle' },
];
export const SITE = Object.fromEntries(SITES.map((s) => [s.id, s]));

// Extra flattened pads that are not monuments: [cx, cz, radius, y, blend]
export const PADS = [
  [545, 262, 185, 15, 70],      // Colosseum valley piazza
  [-330, 430, 150, 7.5, 60],    // Forum Boarium
];

// ---- bridges (AD 320): [name, x, z, heading of the deck axis, length, width] ----------
export const BRIDGES = [
  ['Pons Aelius', -1560, -1018, Math.PI / 2 + 0.06, 135, 10.5],
  ['Pons Neronianus', -1872, -790, 0.28, 130, 9],
  ['Pons Aurelius', -1300, -26, -1.03, 124, 9],
  ['Pons Fabricius', -609, 167, -1.14, 62, 5.6],
  ['Pons Cestius', -660, 277, 2.0, 60, 5.6],
  ['Pons Aemilius', -484, 385, 0.257, 150, 8],
  ['Pons Sublicius', -516, 505, 0.257, 122, 6],
  ['Pons Probi', -812, 1045, 0.55, 125, 8],
];

// ---- Aurelian wall: polyline circuits; g = gate name at that vertex ---------------------
export const WALLS = [
  { n: 'east', pts: [
    [-1075, -2215], [-754, -2111, 'Porta Flaminia'], [-560, -2185], [-300, -2235], [-20, -2160], [240, -1867, 'Porta Pinciana'],
    [620, -1990], [1011, -2000, 'Porta Salaria'], [1343, -1778, 'Porta Nomentana'], [1500, -1790], [1500, -1890], [1930, -1890],
    [1930, -1450], [1760, -1410], [1930, -1010], [2073, -556, 'Porta Tiburtina'], [2320, -200], [2479, 122, 'Porta Praenestina'],
    [2430, 380], [2300, 520], [2110, 640], [1965, 744, 'Porta Asinaria'], [1700, 1000], [1380, 1120], [1136, 1278, 'Porta Metronia'],
    [1300, 1560], [1426, 1778, 'Porta Latina'], [1368, 2100, 'Porta Appia'], [1100, 2080], [900, 2050, 'Porta Ardeatina'],
    [380, 1850], [-60, 1800], [-340, 1778, 'Porta Ostiensis'], [-640, 1960], [-940, 2090], [-1020, 2010],
  ] },
  { n: 'trastevere', pts: [
    [-1050, 1615], [-1268, 1389, 'Porta Portuensis'], [-1560, 1180], [-1800, 800], [-1998, 444, 'Porta Aurelia'],
    [-1870, 150], [-1700, -20], [-1558, -111, 'Porta Septimiana'], [-1500, -200],
  ] },
];

// ---- principal streets: [name, class, [x, z]...]. class 0 processional, 1 via, 2 vicus ---
export const ROADS = [
  ['Via Lata', 0, [-754, -2111], [-690, -1820], [-610, -1480], [-520, -1120], [-438, -800], [-340, -480], [-225, -300], [-150, -235]],
  ['Clivus Argentarius', 1, [-150, -235], [-112, -160], [-85, -92]],
  ['Sacra Via', 0, [205, 108], [262, 196], [345, 250], [432, 282]],
  ['Argiletum', 1, [118, -62], [200, -115], [285, -165], [390, -215]],
  ['Clivus Suburanus', 1, [390, -215], [560, -235], [760, -262], [1010, -300], [1255, -330]],
  ['Via Tiburtina', 1, [1255, -330], [1560, -420], [1850, -500], [2073, -556]],
  ['Via Labicana intra', 1, [1255, -330], [1700, -190], [2150, -20], [2479, 122]],
  ['Vicus Patricius', 1, [390, -215], [520, -360], [700, -560], [960, -790], [1240, -960], [1500, -1100], [1760, -1410]],
  ['Vicus Longus', 1, [215, -330], [380, -500], [560, -730], [760, -930], [880, -1040]],
  ['Alta Semita', 1, [-20, -590], [170, -770], [360, -960], [600, -1190], [840, -1420], [1100, -1620], [1343, -1778]],
  ['Via Salaria', 1, [840, -1420], [920, -1700], [1011, -2000]],
  ['Via Pinciana', 2, [360, -960], [330, -1300], [280, -1600], [240, -1867]],
  ['Via Recta', 1, [-520, -1120], [-740, -1090], [-960, -1040]],
  ['Via Tecta', 1, [-438, -800], [-640, -830], [-900, -880], [-1180, -960], [-1420, -960], [-1540, -945]],
  ['Vicus Pallacinae', 1, [-340, -480], [-560, -440], [-760, -420], [-1040, -440], [-1280, -400]],
  ['Via Triumphalis', 1, [-1280, -400], [-1420, -560], [-1560, -760], [-1640, -880], [-1700, -905]],
  ['Vicus Stablarius', 2, [-760, -420], [-770, -200], [-730, -60], [-640, 60]],
  ['Vicus Aesculeti', 1, [-640, 60], [-900, 20], [-1120, -20], [-1250, -60]],
  ['Porticus Maximae', 1, [-640, 60], [-540, 90], [-470, 150], [-400, 250]],
  ['Vicus Iugarius', 1, [-112, 42], [-180, 120], [-270, 190], [-360, 215], [-400, 250]],
  ['Vicus Tuscus', 1, [22, 108], [-40, 200], [-120, 300], [-210, 395], [-290, 470]],
  ['Forum Boarium', 1, [-400, 250], [-390, 360], [-340, 470], [-290, 470]],
  ['Vicus Portae Trigeminae', 1, [-340, 470], [-420, 590], [-520, 760], [-660, 960], [-770, 1130], [-830, 1280], [-900, 1500], [-950, 1750]],
  ['Via Ostiensis intra', 1, [-660, 960], [-560, 1240], [-470, 1500], [-340, 1778]],
  ['Clivus Publicius', 2, [-290, 470], [-330, 640], [-360, 860], [-400, 1100], [-430, 1330], [-470, 1500]],
  ['Vicus Circi', 1, [-290, 470], [-156, 505], [20, 627], [196, 750], [300, 812], [370, 850]],
  ['Clivus Palatinus', 1, [262, 196], [215, 255], [180, 318]],
  ['Via Appia', 0, [370, 850], [470, 1050], [560, 1280], [760, 1500], [1040, 1760], [1368, 2100]],
  ['Via Latina', 1, [1040, 1760], [1230, 1770], [1426, 1778]],
  ['Via Triumphalis Palatina', 0, [447, 330], [430, 480], [400, 650], [370, 850]],
  ['Via Tusculana', 1, [690, 330], [900, 440], [1200, 560], [1560, 700], [1965, 744]],
  ['Via Labicana', 1, [695, 240], [960, 250], [1300, 200], [1700, 120], [2150, -20]],
  ['Clivus Scauri', 2, [430, 480], [560, 560], [800, 610], [1200, 560]],
  ['Vicus Piscinae Publicae', 1, [370, 850], [200, 1000], [40, 1250], [-60, 1500], [-60, 1800]],
  ['Via Ardeatina', 2, [470, 1050], [560, 1500], [760, 1800], [900, 2050]],
  ['Via Nova Severiana', 2, [560, 1280], [900, 1320], [1136, 1278]],
  ['Vicus Sulpicius', 2, [1200, 560], [1180, 900], [1136, 1278]],
  ['Via Merulana', 2, [1010, -300], [1150, 0], [1300, 200], [1560, 700]],
  ['Vicus Sabuci', 2, [760, -262], [770, -140], [760, -60]],
  ['Via in Figlinis', 2, [1700, -190], [1760, -700], [1760, -1410]],
  ['Vicus Collis Viminalis', 2, [560, -730], [800, -700], [1240, -960]],
  ['Via Nomentana intra', 2, [600, -1190], [1000, -1400], [1343, -1778]],
  ['Vicus Portae Collinae', 2, [880, -1040], [1100, -1250], [1100, -1620]],
  ['Via Campana', 1, [-557, 366], [-700, 470], [-860, 760], [-1040, 1090], [-1268, 1389]],
  ['Via Aurelia', 1, [-557, 366], [-820, 360], [-1150, 380], [-1560, 400], [-1998, 444]],
  ['Vicus Ianiculensis', 2, [-1150, 380], [-1280, 180], [-1420, 20], [-1558, -111]],
  ['Clivus Pontis Aurelii', 2, [-1340, 40], [-1385, 60]],
  ['Vicus Bruttianus', 2, [-860, 760], [-1150, 800], [-1500, 900], [-1800, 800]],
  ['Via Flaminia minor', 2, [-690, -1820], [-420, -1750], [-140, -1560], [-20, -1300], [-20, -590]],
  ['Vicus Caprarius', 2, [-225, -300], [-120, -430], [-20, -590]],
  ['Vicus ad Malum Punicum', 2, [-20, -1300], [330, -1300]],
];

// ---- districts: (type, x, z, radius, weight). The strongest influence wins. ---------------
// types: insula (dense tenements), campus (monumental plain), domus (rich houses),
//        horti (gardens), horrea (warehouses), trans (workshops and tenements), castra
export const DISTRICTS = [
  ['insula', 520, -300, 520, 1.25], ['insula', 150, -420, 300, 1.1], ['insula', -150, 300, 300, 1.2], ['insula', 700, 420, 300, 0.9],
  ['insula', -480, 250, 250, 1.1], ['insula', 260, 1050, 380, 0.9], ['insula', 900, -820, 300, 0.85], ['insula', 1200, -100, 360, 0.85],
  ['campus', -700, -650, 700, 1.0], ['campus', -1100, -300, 600, 1.0], ['campus', -600, -1400, 600, 0.9], ['campus', -380, -330, 240, 0.9],
  ['domus', 500, -1150, 520, 0.95], ['domus', 1100, 650, 520, 1.0], ['domus', -400, 1100, 380, 1.0], ['domus', 1500, -600, 500, 0.85],
  ['domus', 1700, 500, 500, 0.9], ['domus', 500, 1350, 300, 0.85], ['domus', 1000, -1450, 400, 0.85],
  ['horti', -150, -1950, 620, 1.1], ['horti', 650, -1750, 520, 1.0], ['horti', 2100, -150, 480, 1.0], ['horti', 1750, -1100, 380, 0.8],
  ['horti', 2100, 300, 320, 0.9], ['horti', 1050, 1750, 520, 1.0], ['horti', 200, 1650, 420, 0.95], ['horti', -1800, 500, 450, 1.0],
  ['horti', 1500, 1100, 360, 0.9], ['horti', -1750, 1100, 300, 0.9],
  ['horrea', -760, 1380, 440, 1.3], ['horrea', -560, 700, 240, 1.0], ['horrea', -1050, 1150, 260, 1.0], ['horrea', -880, 1900, 300, 0.9],
  ['trans', -1100, 500, 620, 1.1], ['trans', -1400, 0, 380, 1.0],
  ['castra', 1715, -1670, 260, 1.5],
];

// ---- aqueduct arcades: [name, channel level y, [x, z]...] -----------------------------------
export const AQUEDUCTS = [
  ['Aqua Claudia', 66, [2700, 220], [2479, 150], [2300, 330], [2050, 560], [1700, 640], [1300, 620], [1000, 600], [700, 520]],
  ['Arcus Neroniani', 62, [700, 520], [560, 520], [430, 500], [330, 470]],
  ['Aqua Marcia', 60, [2500, -640], [2073, -590], [1800, -760], [1500, -960], [1290, -1080]],
  ['Aqua Virgo', 22, [240, -1830], [60, -1500], [-200, -1150], [-420, -900], [-560, -740], [-640, -640]],
  ['Aqua Traiana', 80, [-2300, 380], [-1998, 420], [-1800, 400]],
];

// Named gates for labels and street ends
export const GATES = WALLS.flatMap((w) => w.pts.filter((p) => p[2]).map((p) => ({ name: p[2], x: p[0], z: p[1] })));
export { ll };
