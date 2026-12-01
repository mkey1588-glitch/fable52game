export const PACE = { time: 1.25, fast: 2.2, first: 7, gap: [15, 9], bigGap: 18, sky: 0.75, cube: 17, swarm: 1.45, rush: 1.4 };
export const L = { W: 1280, H: 720, X0: 196, Y0: 118, CW: 106, CH: 114, COLS: 9, ROWS: 5, GX: -240, GY: -140, GW: 1760, GH: 1000 };

export const SWEETS = {
  gumball: { name: 'Gumball Machine', cost: 100, hp: 300, recharge: 3.5, desc: 'Fires gumballs down its lane.' },
  sugarcube: { name: 'Sugar Cube', cost: 50, hp: 300, recharge: 3.5, desc: 'Makes extra sugar. Nervous. Keep it at the back.' },
  jawbreaker: { name: 'Jawbreaker', cost: 50, hp: 4000, recharge: 14, desc: 'Three hard layers. It buys you time.' },
  poprocks: { name: 'Pop Rocks', cost: 150, hp: 9999, recharge: 20, desc: 'Goes off a second after landing. Clears everything close.' },
  peppermint: { name: 'Peppermint', cost: 175, hp: 300, recharge: 4.5, desc: 'Its mints hit and slow ants down.' },
  sprinkles: { name: 'Sprinkle Cupcake', cost: 125, hp: 300, recharge: 4.5, desc: 'Flings sprinkles at every ant in the three squares ahead.' },
  gummy: { name: 'Gummy Bear', cost: 125, hp: 900, recharge: 6, desc: 'Punches the ant in front and knocks it back.' },
  caramel: { name: 'Caramel', cost: 75, hp: 9999, recharge: 10, desc: 'Ants wade through it slowly, and it stings.' },
};
export const SWEET_ORDER = ['gumball', 'sugarcube', 'jawbreaker', 'poprocks', 'peppermint', 'sprinkles', 'gummy', 'caramel'];

export const ANTS = {
  worker: { name: 'Raider', hp: 260, speed: 0.258, bite: 100, cost: 1, scale: 0.74, reach: 74 },
  flag: { name: 'Flag Bearer', sprite: 'worker', hp: 260, speed: 0.36, bite: 100, cost: 1, scale: 0.74, reach: 74, wear: 'flag' },
  leafcutter: { name: 'Leafcutter', hp: 260, armor: 380, wear: 'leaf', speed: 0.258, bite: 100, cost: 2, scale: 0.74, reach: 62, tip: 'Leafcutter: the leaf takes the hits first.' },
  tiny: { name: 'Sugar Ant', hp: 80, speed: 0.36, bite: 50, cost: 0.34, scale: 0.82, reach: 48, tip: 'Sugar ants: small, quick, and never alone.' },
  fire: { name: 'Fire Ant', hp: 220, speed: 0.504, bite: 100, cost: 2, scale: 0.76, reach: 72, tip: 'Fire ant: twice as fast, and it brought a match.' },
  soldier: { name: 'Bottlecap', hp: 390, armor: 1080, wear: 'cap', speed: 0.228, bite: 110, cost: 4, scale: 0.76, reach: 92, heavy: true, tip: 'Bottlecap: armour on its head, a fork in its hand.' },
  brute: { name: 'Brute', hp: 1820, speed: 0.156, bite: 260, cost: 7, scale: 0.8, reach: 112, heavy: true, tough: true, tip: 'Brute: huge, slow, and nothing knocks it back.' },
  thief: { name: 'Thief', hp: 310, speed: 0.36, bite: 40, cost: 2.5, scale: 0.74, reach: 56, steal: true, tip: 'Thief: it carries a sweet off. Drop it before it leaves and you get the sweet back.' },
  bomber: { name: 'Bomber', hp: 230, speed: 0.408, bite: 0, cost: 2.5, scale: 0.74, reach: 60, bomb: true, tip: 'Bomber: it blows up on the first sweet it reaches. Shoot it early and it takes ants with it.' },
  aviator: { name: 'Aviator', hp: 260, speed: 0.288, bite: 0, cost: 2.5, scale: 0.74, reach: 0, fly: true, tip: 'Aviator: it flies over your line. Only shots and spells reach it.' },
  witch: { name: 'Witch', hp: 340, speed: 0.228, bite: 60, cost: 3.5, scale: 0.74, reach: 70, hex: true, tip: 'Witch: her candle puts a sweet to sleep.' },
  nurse: { name: 'Nurse', hp: 490, speed: 0.204, bite: 50, cost: 3, scale: 0.74, reach: 66, heal: true, tip: 'Nurse: she mends every ant near her. Deal with her first.' },
  queen: { name: 'The Queen', hp: 5720, speed: 0.132, bite: 400, cost: 14, scale: 0.8, reach: 104, heavy: true, boss: true, tip: 'The Queen. She brings her own escort.' },
};
export const ANT_ORDER = ['worker', 'flag', 'leafcutter', 'tiny', 'fire', 'soldier', 'brute', 'thief', 'bomber', 'aviator', 'witch', 'nurse', 'queen'];

export const SWEET_CATS = {
  gumball: 'offense',
  sugarcube: 'utility',
  jawbreaker: 'defense',
  poprocks: 'utility',
  peppermint: 'offense',
  sprinkles: 'offense',
  gummy: 'defense',
  caramel: 'defense',
};

export const ANT_CATS = {
  worker: 'vanguard',
  flag: 'vanguard',
  leafcutter: 'armored',
  tiny: 'vanguard',
  fire: 'vanguard',
  soldier: 'armored',
  brute: 'armored',
  thief: 'special',
  bomber: 'special',
  aviator: 'special',
  witch: 'special',
  nurse: 'special',
  queen: 'armored',
};

export const LEVELS = [
  { name: 'The First Scouts', hard: 0.45, spells: 0, board: 'dusk', sweets: 1, start: 150, sky: 5.5, first: 16, waves: 6, flags: 1, base: 1, grow: 0.3, mix: { worker: [1, 0] }, tip: 'tut' },
  { name: 'Supply Lines', hard: 1.9, spells: 1, board: 'dusk', sweets: 2, start: 50, sky: 7.5, first: 24, waves: 8, flags: 1, base: 1, grow: 0.4, mix: { worker: [1, 0] } },
  { name: 'Under Cover', hard: 1.5, spells: 2, board: 'dusk', sweets: 3, start: 50, sky: 8, first: 24, waves: 10, flags: 1, base: 1, grow: 0.5, mix: { worker: [3, 0], leafcutter: [2, 2] } },
  { name: 'They Come in Threes', hard: 1.4, spells: 2, board: 'ember', sweets: 4, start: 75, sky: 8, first: 24, waves: 10, flags: 2, base: 1.0, grow: 0.5, mix: { worker: [3, 0], leafcutter: [2, 4], tiny: [2, 2] } },
  { name: 'Hot Feet', hard: 1.3, spells: 3, board: 'ember', sweets: 5, start: 75, sky: 8.5, first: 24, waves: 12, flags: 2, base: 1.3, grow: 0.6, mix: { worker: [3, 0], leafcutter: [2, 4], tiny: [2, 5], fire: [2, 3] } },
  { name: 'Swarm Season', hard: 1.45, spells: 3, board: 'ember', sweets: 6, start: 100, sky: 8.5, first: 24, waves: 12, flags: 2, base: 1.0, grow: 0.62, mix: { worker: [2, 0], leafcutter: [2, 4], tiny: [4, 1], fire: [2, 5] } },
  { name: 'Bottlecap Brigade', hard: 0.95, spells: 3, board: 'moon', sweets: 7, start: 100, sky: 9, first: 22, waves: 14, flags: 2, base: 1.5, grow: 0.75, mix: { worker: [3, 0], leafcutter: [2, 2], tiny: [2, 3], fire: [2, 5], soldier: [2, 3] } },
  { name: 'A Sticky End', hard: 1.15, spells: 3, board: 'moon', sweets: 8, start: 100, sky: 9, first: 22, waves: 14, flags: 2, base: 1.8, grow: 0.85, mix: { worker: [3, 0], leafcutter: [2, 1], tiny: [3, 2], fire: [3, 2], soldier: [2, 4] } },
  { name: 'The Long Dusk', hard: 1.15, spells: 3, board: 'moon', sweets: 8, start: 100, sky: 9, first: 22, waves: 16, flags: 3, base: 1.5, grow: 0.75, mix: { worker: [3, 0], leafcutter: [3, 1], tiny: [3, 1], fire: [3, 2], soldier: [3, 3] } },
  { name: 'Her Majesty', hard: 0.6, spells: 3, board: 'court', sweets: 8, start: 125, sky: 9, first: 22, waves: 16, flags: 3, base: 1.5, grow: 0.82, queen: true, mix: { worker: [3, 0], leafcutter: [3, 1], tiny: [3, 1], fire: [3, 2], soldier: [3, 3] } },
  { name: 'Sticky Fingers', hard: 1.35, spells: 3, board: 'fern', face: 'thief', sweets: 8, start: 125, sky: 9, first: 22, waves: 14, flags: 2, base: 1.5, grow: 0.7, mix: { worker: [3, 0], leafcutter: [2, 2], tiny: [2, 2], fire: [2, 3], thief: [3, 1] } },
  { name: 'Short Fuse', hard: 1.9, spells: 3, board: 'fern', face: 'bomber', sweets: 8, start: 125, sky: 9, first: 22, waves: 14, flags: 2, base: 1.5, grow: 0.72, mix: { worker: [3, 0], leafcutter: [2, 2], soldier: [2, 4], thief: [2, 3], bomber: [3, 1] } },
  { name: 'Air Raid', hard: 2.1, spells: 3, board: 'fern', face: 'aviator', sweets: 8, start: 125, sky: 9, first: 22, waves: 14, flags: 2, base: 1.5, grow: 0.72, mix: { worker: [3, 0], fire: [2, 2], tiny: [2, 2], bomber: [2, 4], aviator: [3, 1] } },
  { name: 'Lights Out', hard: 1.55, spells: 3, board: 'candy', face: 'witch', sweets: 8, start: 125, sky: 9, first: 22, waves: 15, flags: 2, base: 1.6, grow: 0.75, mix: { worker: [3, 0], leafcutter: [2, 1], soldier: [2, 4], aviator: [2, 4], witch: [3, 1] } },
  { name: 'House Call', hard: 0.8, spells: 3, board: 'candy', face: 'nurse', sweets: 8, start: 125, sky: 9, first: 22, waves: 15, flags: 2, base: 1.6, grow: 0.76, mix: { worker: [3, 0], fire: [2, 2], soldier: [2, 3], witch: [2, 6], nurse: [3, 2] } },
  { name: 'Heavy Traffic', hard: 0.6, spells: 3, board: 'candy', face: 'brute', sweets: 8, start: 150, sky: 9, first: 22, waves: 15, flags: 3, base: 1.7, grow: 0.8, mix: { worker: [3, 0], leafcutter: [2, 1], tiny: [2, 2], nurse: [2, 7], brute: [2, 5] } },
  { name: 'Bad Company', hard: 0.8, spells: 3, board: 'ember', face: 'bomber', sweets: 8, start: 150, sky: 9, first: 22, waves: 16, flags: 3, base: 1.8, grow: 0.82, mix: { worker: [3, 0], fire: [2, 1], soldier: [2, 2], thief: [2, 2], bomber: [2, 3], witch: [2, 4], nurse: [2, 5] } },
  { name: 'No Fly Zone', hard: 1.95, spells: 3, board: 'moon', face: 'aviator', sweets: 8, start: 150, sky: 9, first: 22, waves: 16, flags: 3, base: 1.8, grow: 0.84, mix: { worker: [2, 0], tiny: [2, 1], aviator: [5, 0], bomber: [3, 2], brute: [1, 6] } },
  { name: 'The Longest Night', hard: 1.0, spells: 3, board: 'candy', face: 'brute', sweets: 8, start: 150, sky: 9, first: 22, waves: 18, flags: 3, base: 1.9, grow: 0.86, mix: { worker: [3, 0], leafcutter: [2, 1], fire: [2, 1], soldier: [2, 2], thief: [2, 3], bomber: [2, 3], aviator: [2, 4], witch: [2, 5], nurse: [2, 6], brute: [2, 7] } },
  { name: 'Two Crowns', hard: 0.8, spells: 3, board: 'court', face: 'queen', sweets: 8, start: 175, sky: 9, first: 22, waves: 18, flags: 3, base: 1.7, grow: 0.8, queen: 2, mix: { worker: [3, 0], leafcutter: [2, 1], fire: [2, 1], soldier: [3, 2], bomber: [2, 3], aviator: [2, 4], witch: [2, 6], nurse: [2, 8], brute: [2, 9] } },
];
export const ENDLESS = { name: 'Endless Picnic', hard: 1.1, spells: 3, board: 'court', sweets: 8, start: 150, sky: 9, first: 20, waves: Infinity, flags: 0, base: 1.5, grow: 0.8, endless: true, mix: { worker: [3, 0], leafcutter: [3, 2], tiny: [3, 1], fire: [3, 3], soldier: [3, 5], thief: [2, 7], bomber: [2, 8], aviator: [2, 9], witch: [2, 11], nurse: [2, 13], brute: [2, 15] } };
export const SPELLS = {
  bolt: { name: 'Sour Lightning', cost: 35, icon: 'sp_bolt', desc: 'Jumps from ant to ant, starting with the one nearest the jar.' },
  geyser: { name: 'Soda Geyser', cost: 55, icon: 'sp_geyser', aim: true, desc: 'A mint in a cola. Pick a square; everything near it goes up.' },
  meteor: { name: 'Jawbreaker Rain', cost: 100, icon: 'sp_meteor', desc: 'The sky throws flaming jawbreakers at every ant it can see.' },
};
export const SPELL_ORDER = ['bolt', 'geyser', 'meteor'];