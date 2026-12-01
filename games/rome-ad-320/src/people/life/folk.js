// Who is in the street: what they are, how they look, and — for those passing through — the errand that shows
// in what they carry and how fast they go. Ranks: 0 slave, 1 poor or freed, 2 citizen of some standing,
// 3 of a great house, 4 soldier. Kinds are those of makeLook (looks.js).
import { makeLook } from '../looks.js';
import { makeName } from './names.js';
import { RNG } from '../../core/util.js';

// Casts by purpose: [weight, kind, rank, what they are]
export const CAST = {
  buy: [[5, 'woman', 1, 'housewife'], [1, 'matron', 2, 'matron'], [4, 'slave', 0, 'kitchen slave'], [2, 'man', 1, 'tenant of an upstairs room'], [1, 'elder', 1, 'old man'], [2, 'worker', 1, 'craftsman'], [1, 'widow', 1, 'widow']],
  eat: [[5, 'worker', 1, 'labourer'], [3, 'man', 1, 'lodger without a hearth'], [2, 'slave', 0, 'slave on an errand'], [1, 'soldier', 4, 'soldier of the urban cohorts'], [1, 'man', 2, 'shopkeeper from down the street'], [1, 'boatman', 1, 'bargeman off the river']],
  haul: [[6, 'porter', 1, 'porter (saccarius)'], [3, 'slave', 0, 'warehouse slave'], [1, 'porter', 1, 'carrier (baiulus)']],
  water: [[4, 'slave', 0, 'house slave'], [4, 'woman', 1, 'woman of the neighbourhood'], [2, 'porter', 1, 'water-carrier (aquarius)'], [1, 'girl', 1, 'girl of the house']],
  shrine: [[3, 'woman', 1, 'woman of the neighbourhood'], [2, 'man', 2, 'officer of the district (vicomagister)'], [2, 'elder', 1, 'old man'], [1, 'slave', 0, 'house slave']],
  stroll: [[4, 'man', 2, 'citizen'], [3, 'woman', 1, 'neighbour'], [2, 'elder', 1, 'old man'], [2, 'worker', 1, 'craftsman after work']],
  chat: [[4, 'man', 1, 'neighbour'], [3, 'woman', 1, 'neighbour'], [2, 'worker', 1, 'craftsman'], [2, 'elder', 1, 'old man'], [1, 'man', 2, 'shopkeeper']],
  sit: [[5, 'elder', 1, 'old man'], [2, 'man', 1, 'idler'], [1, 'porter', 1, 'porter resting'], [1, 'widow', 1, 'old woman']],
  beg: [[4, 'beggar', 1, 'beggar'], [1, 'beggar', 1, 'beggar, lame in one leg']],
  window: [[4, 'woman', 1, 'woman of the house'], [2, 'elder', 1, 'old tenant'], [2, 'man', 1, 'tenant'], [1, 'girl', 1, 'girl of the house'], [1, 'boy', 1, 'boy of the house']],
  lean: [[3, 'man', 1, 'idler'], [2, 'porter', 1, 'porter waiting for hire'], [1, 'soldier', 4, 'soldier of the urban cohorts, off duty']],
  give: [[2, 'man', 2, 'citizen'], [1, 'matron', 2, 'matron'], [1, 'cleric', 2, 'deacon of the church']],
};
// Errands of people passing through. w(h): how common at hour h; cast as above; doing; carry: [thing, style];
// pace: factor on walking speed; pose; with: a companion { kind, rank, role, doing, carry, side (m to the left), back }.
const band = (a, b) => (h) => (h >= a && h < b ? 1 : 0), day = band(6.5, 19), night = (h) => (h >= 20.5 || h < 4.3 ? 1 : 0);
export const ERRANDS = [
  { w: (h) => 9 * band(4.6, 6.8)(h), cast: [[1, 'official', 2, 'client of a great house']], doing: 'hurrying to greet his patron at first light', pace: 1.25 },
  { w: (h) => 8 * band(4.4, 7)(h), cast: [[1, 'baker', 1, "baker's boy"]], doing: 'delivering bread from the bakery', carry: ['tray', 'head'] },
  { w: (h) => 6 * band(5, 9)(h), cast: [[1, 'worker', 1, 'market gardener from beyond the walls']], doing: 'bringing vegetables in to sell', carry: ['basket', 'head'] },
  { w: (h) => 5 * band(5.2, 8)(h), cast: [[1, 'boy', 2, 'schoolboy']], doing: 'on his way to the schoolmaster', pace: 0.95,
    with: { kind: 'attendant', rank: 0, role: 'attendant (paedagogus)', doing: 'taking his charge to school, carrying the tablets', carry: ['tablet', 'hand'], side: -0.55, back: 0.3 } },
  { w: (h) => 5 * band(5, 8)(h) + 2 * day(h), cast: [[1, 'worker', 1, 'craftsman']], doing: 'on his way to the workshop' },
  { w: (h) => 6 * day(h), cast: [[2, 'slave', 0, 'house slave'], [1, 'woman', 0, 'maid']], doing: 'on an errand for the household', carry: ['bundle', 'crook'] },
  { w: (h) => 2 * day(h), cast: [[1, 'slave', 0, 'letter-carrier (tabellarius)']], doing: 'running with a letter', carry: ['tablet', 'hand'], pace: 2.0 },
  { w: (h) => 4 * band(7, 12)(h), cast: [[1, 'man', 2, 'clerk (scriba)']], doing: 'on his way to the offices by the Forum', carry: ['tablet', 'crook'] },
  { w: (h) => 9 * band(13.5, 17.5)(h), cast: [[3, 'man', 2, 'citizen'], [1, 'senator', 3, 'man of senatorial family']], doing: 'going to the baths',
    with: { kind: 'attendant', rank: 0, role: 'body slave', doing: 'following his master to the baths with oil and towels', carry: ['bundle', 'crook'], side: 0, back: 1.2 } },
  { w: (h) => 4 * day(h), cast: [[1, 'woman', 1, 'washerwoman']], doing: "taking a bundle of washing to the fuller's", carry: ['bundle', 'head'] },
  { w: (h) => 4 * day(h) + 5 * band(4.6, 7)(h), cast: [[1, 'worker', 1, 'woodman']], doing: 'carrying brushwood for the bath furnaces', carry: ['faggot', 'back'], pace: 0.8 },
  { w: (h) => 5 * day(h), cast: [[1, 'elder', 1, 'old man']], doing: 'taking his walk with a stick', carry: ['staff', 'staff'], pace: 0.8 },
  { w: (h) => 3 * day(h) + 2 * night(h), cast: [[1, 'soldier', 4, 'soldier of the urban cohorts']], doing: 'off duty, going to find a cook-shop' },
  { w: (h) => 5 * day(h), cast: [[1, 'mother', 1, 'mother']], doing: 'taking her child to the neighbours', pace: 0.85,
    with: { kind: 'boy', rank: 1, role: 'child', doing: 'walking beside his mother', side: 0.42, back: 0.05 } },
  { w: (h) => 6 * day(h), cast: [[3, 'man', 2, 'citizen'], [2, 'woman', 1, 'housewife'], [2, 'man', 1, 'freedman']], doing: 'on the way home' },
  { w: (h) => 3 * band(8, 12)(h), cast: [[1, 'senator', 3, 'man of senatorial family']], doing: 'going down to the Forum with a client', pace: 0.85,
    with: { kind: 'man', rank: 2, role: 'client', doing: 'walking with his patron to the Forum', side: 0.72, back: 0.25 } },
  { w: (h) => 3 * day(h), cast: [[1, 'worker', 1, "poulterer's man"]], doing: 'taking a hen to a customer', carry: ['hen', 'hand'] },
  { w: (h) => 8 * band(17, 20.5)(h), cast: [[2, 'man', 2, 'citizen'], [1, 'senator', 3, 'man of senatorial family']], doing: 'going out to dine',
    with: { kind: 'attendant', rank: 0, role: 'slave of the house', doing: 'following his master to dinner, to light him home', carry: ['lantern', 'hand'], side: 0, back: 1.1 } },
  { w: (h) => 10 * night(h) + 4 * band(19.6, 20.5)(h), cast: [[1, 'attendant', 0, 'lantern-bearer']], doing: 'lighting his master home from dinner', carry: ['lantern', 'hand'], pace: 0.85,
    with: { kind: 'man', rank: 2, role: 'dinner guest', doing: 'walking home behind his lantern', side: 0.3, back: 1.0 } },
  { w: (h) => 9 * night(h), cast: [[2, 'worker', 1, 'late drinker'], [1, 'man', 1, 'late drinker']], doing: 'finding his way home from the wine shop', pose: 'drunk', pace: 0.55 },
  { w: (h) => 5 * band(1.5, 4.8)(h), cast: [[1, 'baker', 1, 'baker']], doing: 'going to light the ovens', carry: ['lantern', 'hand'] },
  { w: (h) => 2 * band(7, 12)(h), cast: [[1, 'cleric', 2, 'deacon of the church']], doing: "taking the church's bread to a widow on its list", carry: ['basket', 'handL'] },
  { w: (h) => 1.5 * band(5.5, 8)(h), cast: [[1, 'priest', 2, 'priest of Isis']], doing: 'going to open the temple for the morning rite', pace: 0.9 },
  { w: (h) => 2 * night(h), cast: [[1, 'vigil', 4, 'watchman (vigil)']], doing: 'on patrol against fire and thieves', carry: ['lantern', 'hand'], pace: 0.8,
    with: { kind: 'vigil', rank: 4, role: 'watchman (vigil)', doing: 'on patrol with the watch', side: 0.7, back: 0.3 } },
  { w: (h) => 3 * band(6, 17)(h), cast: [[1, 'boatman', 1, 'bargeman (codicarius)']], doing: 'going down to the barges on the river' },
];
// kinds the full wardrobe knows, and what stands in for them where only the first eight exist
const BASE = { matron: 'woman', mother: 'woman', widow: 'woman', girl: 'child', boy: 'child', porter: 'worker', baker: 'worker', smith: 'worker', fuller: 'worker', muleteer: 'worker', boatman: 'worker',
  attendant: 'slave', beggar: 'elder', senator: 'official', priest: 'official', cleric: 'man', vigil: 'soldier' };
const FEM = new Set(['woman', 'matron', 'mother', 'widow', 'girl']), YOUNG = new Set(['child', 'boy', 'girl']);
const RICH = makeLook(new RNG(1), 'matron').traits.sex === 1;
export function pick(r, list, wOf) { let t = 0; for (const x of list) t += wOf(x); let v = r.f() * t; for (const x of list) { v -= wOf(x); if (v <= 0) return x; } return list[list.length - 1]; }
// A person: look, name and what they are. c = [weight, kind, rank, role] or { kind, rank, role }.
export function makePerson(r, c) {
  const kind = c.kind || c[1], rank = c.rank ?? c[2], role = c.role || c[3], look = makeLook(r, RICH ? kind : BASE[kind] || kind), sex = FEM.has(kind) || (look.traits && look.traits.sex) ? 'f' : 'm';
  return { look, rank, sex, who: { name: makeName(r, sex, rank, YOUNG.has(kind)), role, doing: '' } };
}
