/* =====================================================================
   THE TALLOW DEEP V2 — GAME DATA MODULE
   Items, weapons, relics, boons, classes (3 immediately unlocked V2
   archetypes + 2 Vigil unlockables), 3 starter relics, daily seed & omens,
   enemies, lore notes, achievements, upgrades, procedural pixel icons.
   ===================================================================== */
import { FX, hashStr, RNG, FINAL_FLOOR } from './core.js';
import { t, locAffixDesc, DAILY_OMENS } from './i18n.js';

export const ITEMS = {
  tonic: { name: 'Bitter Tonic', desc: 'Restores 35 vitality.', stack: 5, price: 30, use: 'heal', belt: true },
  laudanum: { name: 'Laudanum', desc: 'Restores 40 sanity. Blurs the edges of things for a while.', stack: 5, price: 32, use: 'sanity', belt: true },
  oil: { name: 'Lamp Oil', desc: 'Refills 35 oil in your lantern.', stack: 6, price: 22, use: 'oil', belt: true },
  bandage: { name: 'Linen Bandage', desc: 'Stops bleeding and mends 25 vitality over 6 seconds.', stack: 5, price: 18, use: 'bandage', belt: true },
  smelling: { name: 'Smelling Salts', desc: 'Restores all stamina, shakes off stuns and snares, +10 sanity.', stack: 3, price: 20, use: 'salts', belt: true },
  firebomb: { name: 'Firebomb', desc: 'Throw to shatter and set an area ablaze. The Hollowed burn well.', stack: 4, price: 38, use: 'throw', belt: true },
  salt: { name: 'Blessed Salt', desc: 'Throw to draw a ward. Nothing unholy may cross it for 12 seconds.', stack: 3, price: 34, use: 'throw', belt: true },
  rattle: { name: 'Bone Rattle', desc: 'Throw to make a clatter that draws the dead away from you.', stack: 4, price: 12, use: 'throw', belt: true },
  votive: { name: 'Votive Candle', desc: 'Set down a candle that burns for 90 seconds. Its light steadies the mind.', stack: 3, price: 26, use: 'place', belt: true },
  shot: { name: 'Shot & Powder', desc: 'Ammunition for flintlocks and blunderbusses.', stack: 30, price: 6, ammo: true },
  sextonKey: { name: "Sexton's Key", desc: 'Heavy and cold. It opens the gate to the stair below.', key: true },
  ironKey: { name: 'Iron Key', desc: 'Opens a locked reliquary vault on this floor.', key: true },
};
export const BELT_DEFAULT = ['tonic', 'oil', 'laudanum', 'firebomb'];

export const WEAPONS = {
  knife: { name: 'Rusted Knife', dmg: 11, time: 0.4, reach: 2.0, stam: 8, arc: 0.85, knock: 0.3, crit: 0.12, bleed: 0.25, stagger: 0.2, anim: 'slash', tier: 0 },
  cudgel: { name: 'Iron Cudgel', dmg: 17, time: 0.58, reach: 2.3, stam: 13, arc: 1.0, knock: 1.0, crit: 0.05, stagger: 0.55, anim: 'slash', tier: 0 },
  cleaver: { name: "Butcher's Cleaver", dmg: 23, time: 0.7, reach: 2.2, stam: 16, arc: 0.95, knock: 0.7, crit: 0.07, bleed: 0.35, stagger: 0.45, anim: 'chop', tier: 1 },
  staff: { name: "Pilgrim's Staff", dmg: 14, time: 0.6, reach: 3.1, stam: 12, arc: 0.55, knock: 1.8, crit: 0.05, stagger: 0.6, anim: 'thrust', tier: 0 },
  sickle: { name: 'Silvered Sickle', dmg: 15, time: 0.48, reach: 2.1, stam: 10, arc: 1.25, knock: 0.4, crit: 0.1, holy: true, stagger: 0.3, anim: 'slash', tier: 1 },
  censer: { name: 'Burning Censer', dmg: 16, time: 0.72, reach: 2.5, stam: 15, arc: 1.1, knock: 0.9, crit: 0.05, burn: 0.4, light: true, stagger: 0.4, anim: 'slash', tier: 1 },
  axe: { name: "Gravedigger's Axe", dmg: 29, time: 0.86, reach: 2.4, stam: 21, arc: 1.05, knock: 1.2, crit: 0.08, cleave: 2, stagger: 0.8, anim: 'chop', tier: 2 },
  pistol: { name: 'Flintlock Pistol', ranged: true, dmg: 58, reload: 2.3, spread: 0.008, pellets: 1, crit: 0.1, knock: 2.0, stagger: 1, tier: 1 },
  blunderbuss: { name: 'Blunderbuss', ranged: true, dmg: 15, reload: 2.9, spread: 0.11, pellets: 7, crit: 0.05, knock: 0.6, stagger: 1, tier: 2 },
};

export const AFFIXES = [
  { id: 'honed', name: 'Honed', desc: '+15% damage', mod: w => { w.dmg *= 1.15; } },
  { id: 'heavy', name: 'Heavy', desc: '+25% damage, +40% knockback, 12% slower', mod: w => { w.dmg *= 1.25; w.knock *= 1.4; w.time *= 1.12; w.reload && (w.reload *= 1.1); } },
  { id: 'swift', name: 'Swift', desc: '15% faster', mod: w => { w.time *= 0.85; w.reload && (w.reload *= 0.85); } },
  { id: 'serrated', name: 'Serrated', desc: '+25% chance to cause bleeding', mod: w => { w.bleed = (w.bleed || 0) + 0.25; } },
  { id: 'blessed', name: 'Blessed', desc: 'Harms spectral things; +8% critical chance', mod: w => { w.holy = true; w.crit += 0.08; } },
  { id: 'burning', name: 'Smouldering', desc: '+30% chance to ignite', mod: w => { w.burn = (w.burn || 0) + 0.3; } },
  { id: 'hungering', name: 'Hungering', desc: 'Strikes drink 6% of damage as vitality', mod: w => { w.leech = (w.leech || 0) + 0.06; } },
  { id: 'keen', name: 'Keen', desc: '+12% critical chance', mod: w => { w.crit += 0.12; } },
  { id: 'long', name: 'Long', desc: '+15% reach', mod: w => { w.reach && (w.reach *= 1.15); w.spread && (w.spread *= 0.8); } },
];
export const CURSE_AFFIX = { id: 'cursed', name: 'Cursed', desc: '+45% damage, but every kill costs 3 sanity', mod: w => { w.dmg *= 1.45; w.cursed = true; } };

export function makeWeapon(base, rarity = 0, rng = FX, affixIds = null) {
  const B = WEAPONS[base]; const w = Object.assign({ base, rarity, affixes: [] }, JSON.parse(JSON.stringify(B)));
  let ids = affixIds;
  if (!ids) {
    ids = [];
    if (rarity === 3) ids.push('cursed');
    const n = rarity === 0 ? 0 : rarity === 1 ? 1 : rarity === 2 ? 2 : 1;
    const pool = AFFIXES.filter(a => !(B.ranged && (a.id === 'serrated' || a.id === 'burning' || a.id === 'hungering')));
    while (ids.length < n + (rarity === 3 ? 1 : 0)) { const a = rng.pick(pool); if (!ids.includes(a.id)) ids.push(a.id); }
  }
  for (const id of ids) { const a = id === 'cursed' ? CURSE_AFFIX : AFFIXES.find(x => x.id === id); if (a) { a.mod(w); w.affixes.push(id); } }
  const pre = w.affixes.map(id => (id === 'cursed' ? CURSE_AFFIX : AFFIXES.find(x => x.id === id)).name);
  w.name = (pre.length ? pre.join(' ') + ' ' : '') + B.name.replace(/^(Rusted|Iron|Silvered|Burning) /, m => pre.length ? '' : m);
  if (!pre.length) w.name = B.name;
  return w;
}
export function weaponFromSave(o) { return o ? makeWeapon(o.base, o.rarity, FX, o.affixes) : null; }
export function weaponSave(w) { return w ? { base: w.base, rarity: w.rarity, affixes: w.affixes } : null; }

export function weaponLine(w) {
  if (!w) return '';
  if (w.ranged) return `${Math.round(w.dmg)}${w.pellets > 1 ? '×' + w.pellets : ''} ${t('wpnDmg')} · ${w.reload.toFixed(1)}s ${t('wpnReload')}`;
  return `${Math.round(w.dmg)} ${t('wpnDmg')} · ${(1 / w.time).toFixed(1)}/s · ${t('wpnReach')} ${w.reach.toFixed(1)}`;
}

export function weaponDesc(w) {
  const bits = [];
  for (const id of w.affixes) {
    const a = id === 'cursed' ? CURSE_AFFIX : AFFIXES.find(x => x.id === id);
    if (a) bits.push(w.ranged && id === 'long' ? t('wpnTighterSpread') : locAffixDesc(id, a.desc));
  }
  if (w.holy && !w.affixes.includes('blessed')) bits.push(t('wpnHarmsSpectral'));
  if (w.light) bits.push(t('wpnShedsLight'));
  if (w.cleave) bits.push(t('wpnCleaves', { n: w.cleave + 1 }));
  if (w.bleed && !w.affixes.includes('serrated')) bits.push(t('wpnBleedChance', { n: Math.round(w.bleed * 100) }));
  if (w.burn && !w.affixes.includes('burning')) bits.push(t('wpnIgniteChance', { n: Math.round(w.burn * 100) }));
  return bits.join(' · ');
}

/* Relics — passive trinkets */
export const RELICS = [
  { id: 'moth', name: 'Moth Idol', desc: 'Your lantern drinks 30% less oil.', fx: { oilUse: -0.3 } },
  { id: 'knuckle', name: "Saint's Knucklebone", desc: 'Slowly mend 1 vitality every 4 seconds.', fx: { regen: 0.25 } },
  { id: 'mirror', name: 'Cracked Mirror', desc: '12% chance for a blow to pass through you.', fx: { evade: 0.12 } },
  { id: 'rosary', name: 'Iron Rosary', desc: '+20 maximum sanity.', fx: { maxSan: 20 } },
  { id: 'ash', name: 'Vial of Ash', desc: 'Each kill restores 5 sanity.', fx: { killSan: 5 } },
  { id: 'pact', name: 'Blood Pact', desc: '+35% damage, but 20% less maximum vitality.', fx: { dmg: 0.35, maxHpMul: -0.2 }, curse: true },
  { id: 'owl', name: 'Owl Feather', desc: 'Sense nearby foes through walls as faint embers.', fx: { sense: 1 } },
  { id: 'tallowheart', name: 'Tallow Heart', desc: 'Below 30% vitality your strikes deal +40% damage.', fx: { desperate: 0.4 } },
  { id: 'boots', name: "Pilgrim's Boots", desc: 'Move 10% faster; your footsteps are quieter.', fx: { speed: 0.1, quiet: 0.3 } },
  { id: 'luck', name: "Gravedigger's Luck", desc: 'Chests and corpses hold more.', fx: { loot: 1 } },
  { id: 'blackcandle', name: 'Black Candle', desc: 'Flares cost no oil, but 8 sanity instead.', fx: { flareSan: 8 } },
  { id: 'rope', name: "Hangman's Rope", desc: 'Once per floor, survive a killing blow with 1 vitality.', fx: { cheat: 1 } },
  { id: 'leech', name: 'Leech Jar', desc: 'Strikes drink 7% of damage dealt as vitality.', fx: { leech: 0.07 } },
  { id: 'glasseye', name: 'Glass Eye', desc: '+10% critical chance. Traps glint in the dark.', fx: { crit: 0.1, trapSight: 1 } },
  { id: 'bell', name: 'Bell of Warding', desc: 'The first blow you take on each floor is negated.', fx: { ward: 1 } },
  { id: 'thorns', name: 'Thorned Crown', desc: 'Foes that strike you take 8 damage. -10 maximum sanity.', fx: { thorns: 8, maxSan: -10 } },
  { id: 'coin', name: 'Weeping Coin', desc: 'Find 50% more shillings.', fx: { coins: 0.5 } },
  { id: 'saltcircle', name: 'Salt-Stained Glove', desc: 'Thrown items are 40% more potent.', fx: { throwPow: 0.4 } },
  { id: 'choirtooth', name: 'Choir Tooth', desc: 'Darkness drains your sanity 40% slower.', fx: { darkDrain: -0.4 } },
  { id: 'wick', name: 'Wick of Saint Aldric', desc: 'Your lantern burns 25% brighter and farther.', fx: { lantern: 0.25 } },
  { id: 'hourglass', name: 'Sand-Choked Hourglass', desc: 'The Wick-Eater takes 60 seconds longer to find you.', fx: { hunterDelay: 60 } },
  { id: 'powderhorn', name: 'Powder Horn', desc: 'Firearms reload 30% faster and deal +20% damage.', fx: { reload: -0.3, gunDmg: 0.2 } },
  { id: 'bonedice', name: 'Bone Dice', desc: '+6% critical chance. Critical hits deal +35% damage.', fx: { crit: 0.06, critDmg: 0.35 } },
  { id: 'emberheart', name: 'Ember in Glass', desc: 'Your strikes have a 15% chance to ignite.', fx: { burn: 0.15 } },
  { id: 'lungs', name: 'Drowned Lung', desc: 'Sprinting, dodging and striking cost 30% less stamina.', fx: { stamCost: -0.3 } },
  { id: 'milk', name: "Mother's Milk", desc: 'Tonics and bandages heal 50% more.', fx: { healPow: 0.5 } },
  { id: 'eyelid', name: 'Stitched Eyelid', desc: 'Horrors unsettle you 50% less.', fx: { horror: -0.5 } },
  { id: 'lastrites', name: 'Last Rites', desc: 'Killing a staggered foe restores 8 vitality.', fx: { execHeal: 8 } },
  { id: 'fever', name: 'Fever Charm', desc: 'While below 50% sanity, you strike 20% faster.', fx: { madHaste: 0.2 } },
  { id: 'lampblack', name: 'Lampblack Veil', desc: 'While your lantern is dark, the dead see you 40% less.', fx: { darkStealth: 0.4 } },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map(r => [r.id, r]));

/* P2: 3 curated starting relics selectable before every descent */
export const STARTER_RELICS = ['moth', 'owl', 'hourglass'];

/* Boons */
export const BOONS = [
  { id: 'brute', name: 'Brute Strength', desc: '+12% melee damage.', max: 3, kind: 'Body' },
  { id: 'hardy', name: 'Hardened', desc: '+15 maximum vitality.', max: 3, kind: 'Body' },
  { id: 'resolute', name: 'Resolute', desc: '+15 maximum sanity.', max: 3, kind: 'Mind' },
  { id: 'steady', name: 'Steady Hand', desc: '+7% critical chance.', max: 3, kind: 'Mind' },
  { id: 'wick', name: 'Bright Wick', desc: 'Lantern light reaches 15% farther.', max: 2, kind: 'Flame' },
  { id: 'thrift', name: 'Thrifty Flame', desc: 'Lantern oil lasts 20% longer.', max: 2, kind: 'Flame' },
  { id: 'soft', name: 'Soft Step', desc: 'The dead hear you 35% less.', max: 2, kind: 'Shadow' },
  { id: 'blood', name: 'Bloodletting', desc: 'Kills restore 4 vitality.', max: 3, kind: 'Body' },
  { id: 'nighteyes', name: 'Night Eyes', desc: 'See better in darkness; darkness drains sanity 20% slower.', max: 2, kind: 'Mind' },
  { id: 'wind', name: 'Second Wind', desc: 'Stamina recovers 30% faster.', max: 2, kind: 'Body' },
  { id: 'pace', name: "Pilgrim's Pace", desc: 'Move 7% faster.', max: 2, kind: 'Shadow' },
  { id: 'flare', name: 'Flare Adept', desc: 'Flares cost 30% less and reach 30% farther.', max: 2, kind: 'Flame' },
  { id: 'scav', name: 'Scavenger', desc: 'Find more oil and coin in the dark.', max: 2, kind: 'Shadow' },
  { id: 'marks', name: 'Marksman', desc: 'Firearms reload 20% faster and deal +20% damage.', max: 2, kind: 'Body' },
  { id: 'exec', name: 'Executioner', desc: 'Staggered foes take +40% damage.', max: 2, kind: 'Body' },
  { id: 'riposte', name: 'Riposte', desc: 'A strike within 1s of a dodge deals +60% damage.', max: 1, kind: 'Shadow' },
  { id: 'stalwart', name: 'Stalwart', desc: 'Take 8% less damage.', max: 3, kind: 'Body' },
  { id: 'lastlight', name: 'Last Light', desc: 'Once per floor, when your oil runs dry, it rekindles to 25.', max: 1, kind: 'Flame' },
  { id: 'unflinch', name: 'Unflinching', desc: 'Horrors unsettle you 30% less.', max: 2, kind: 'Mind' },
  { id: 'herbal', name: 'Herbalist', desc: 'Tonics and laudanum are 35% more potent.', max: 2, kind: 'Mind' },
  { id: 'pyro', name: 'Pyromaniac', desc: 'Fire deals +50% damage and cannot harm you.', max: 1, kind: 'Flame' },
  { id: 'reader', name: 'Cold Reader', desc: 'Reveal the map layout of each floor as you enter it.', max: 1, kind: 'Mind' },
  { id: 'deep', name: 'Deep Lungs', desc: 'Sprinting, dodging and striking cost 30% less stamina.', max: 2, kind: 'Body' },
  { id: 'quick', name: 'Quick Hands', desc: 'Strike 8% faster.', max: 3, kind: 'Body' },
];

export const ATTRS = {
  might: { name: 'Might', desc: '+6% melee damage per point. Heavier knockback.', icon: 'might' },
  grit: { name: 'Grit', desc: '+8 vitality and +3 stamina per point. 1% damage resistance per point.', icon: 'grit' },
  wits: { name: 'Wits', desc: '+6 sanity and +1.2% critical chance per point. At 6 or more, sense traps and mimics.', icon: 'wits' },
  faith: { name: 'Faith', desc: '+3% lantern reach and 2% oil efficiency per point. Stronger flares.', icon: 'faith' },
};

/* P2: 3 immediately playable starting classes (Keeper, Scavenger, Heretic Scholar) + 2 Vigil unlockables */
export const CLASSES = {
  lamplighter: {
    name: 'The Keeper', tag: 'Keeper of small flames',
    desc: 'A steady hand and a well-trimmed wick. Your lantern burns 15% longer and your flares cost less.',
    hp: 100, san: 100, attrs: { might: 3, grit: 3, wits: 3, faith: 4 },
    melee: 'cudgel', ranged: null, items: { oil: 2, tonic: 1, rattle: 1 }, perk: 'lamp', unlock: 0
  },
  scavenger: {
    name: 'The Scavenger', tag: 'Quick shadow of the ruins',
    desc: 'Nimble and light-footed. Move 10% faster with quieter steps, find 35% more coins & supplies, and start with a flintlock.',
    hp: 94, san: 96, attrs: { might: 3, grit: 2, wits: 5, faith: 3 },
    melee: 'knife', ranged: 'pistol', items: { oil: 1, tonic: 1, firebomb: 1, shot: 5 }, perk: 'scav', unlock: 0
  },
  heretic: {
    name: 'The Heretic Scholar', tag: 'The dark answers',
    desc: 'Flares cost sanity, not oil. Deal up to +40% damage as your sanity falls, and discern hidden traps earlier.',
    hp: 86, san: 120, attrs: { might: 3, grit: 2, wits: 4, faith: 6 },
    melee: 'sickle', ranged: null, items: { salt: 2, laudanum: 2 }, perk: 'heresy', unlock: 0
  },
  penitent: {
    name: 'The Penitent', tag: 'Flesh is a debt',
    desc: 'Scourged and unafraid. More vitality, less sanity. Every kill mends 3 vitality.',
    hp: 125, san: 85, attrs: { might: 5, grit: 4, wits: 2, faith: 2 },
    melee: 'cleaver', ranged: null, items: { bandage: 2, tonic: 1 }, perk: 'penance', unlock: 40
  },
  physician: {
    name: 'The Physician', tag: 'Bitter draughts, steady aim',
    desc: 'Carries a flintlock and a full kit. Healing is 40% stronger, but the body is frail.',
    hp: 88, san: 110, attrs: { might: 2, grit: 3, wits: 5, faith: 3 },
    melee: 'knife', ranged: 'pistol', items: { tonic: 3, laudanum: 1, shot: 8 }, perk: 'medic', unlock: 80
  },
};

export const DIFFS = {
  pilgrim: { name: 'Pilgrim', desc: 'Gentler foes, more oil, a patient Wick-Eater.', dmg: 0.65, hp: 0.8, spawn: 0.85, hunter: 1.5, loot: 1.3, embers: 0.7 },
  standard: { name: 'Vigil', desc: 'The intended descent.', dmg: 1, hp: 1, spawn: 1, hunter: 1, loot: 1, embers: 1 },
  nightmare: { name: 'Nightmare', desc: 'Merciless. For those who have already seen the bottom.', dmg: 1.4, hp: 1.3, spawn: 1.2, hunter: 0.7, loot: 0.8, embers: 1.6 },
};

/* Enemies */
export const ENEMIES = {
  hollow: { name: 'The Hollowed', hp: 42, dmg: 13, speed: 1.35, hunt: 2.3, reach: 1.6, windup: 0.6, recover: 0.7, radius: 0.36, height: 1.75, xp: 10, sight: 15, fov: 1.9, lore: "Patients whose light was taken before their bodies stopped. They wander where they died, drawn to warmth and sound, groping for the flame they can no longer hold." },
  crawler: { name: 'Crawler', hp: 26, dmg: 9, speed: 2.4, hunt: 4.6, reach: 1.4, windup: 0.32, recover: 0.5, radius: 0.34, height: 0.8, xp: 12, sight: 16, fov: 2.4, lore: "Something that learned to move on all fours in the dark. It hates the light — keep your lantern raised and it will circle, hissing, looking for the moment you falter." },
  mourner: { name: 'The Mourner', hp: 140, dmg: 32, speed: 0, hunt: 6.8, reach: 1.3, windup: 0.2, recover: 0.4, radius: 0.4, height: 2.2, xp: 30, sight: 30, fov: 6.3, lore: "It does not walk while watched. Keep your light upon it and it will stand like a statue in its veil. Look away, and it will be beside you. A flare will send it elsewhere." },
  choir: { name: 'Bone Choir', hp: 34, dmg: 8, speed: 1.2, hunt: 2.0, reach: 9, windup: 1.1, recover: 1.4, radius: 0.4, height: 1.9, xp: 16, sight: 17, fov: 2.6, lore: "Skulls from the ossuary walls, still singing the Vigil hymn. Their song gnaws at the mind and calls the dead. Break line of sight and the song loses you." },
  wretch: { name: 'Tallow Wretch', hp: 95, dmg: 22, speed: 1.05, hunt: 1.6, reach: 1.9, windup: 0.85, recover: 1.0, radius: 0.5, height: 2.05, xp: 26, sight: 13, fov: 1.8, lore: "What remains when the vats are skimmed carelessly. It remembers being a person the way wax remembers a mold. It burns from within — and it will burst when it dies." },
  mimic: { name: 'Hungering Reliquary', hp: 70, dmg: 18, speed: 0, hunt: 3.4, reach: 1.5, windup: 0.45, recover: 0.8, radius: 0.5, height: 0.9, xp: 34, sight: 10, fov: 6.3, lore: "A reliquary box that grew teeth. Those with sharp wits may hear it breathing. It guards real treasure in its gut." },
  eater: { name: 'The Wick-Eater', hp: 99999, dmg: 42, speed: 2.2, hunt: 3.05, reach: 1.8, windup: 0.55, recover: 2.4, radius: 0.45, height: 3.2, xp: 0, sight: 60, fov: 6.3, lore: "It comes when you linger. It drinks every flame it passes — candles, braziers, lanterns, eyes. It cannot be killed. It can be blinded, briefly. It can be outrun, if you know where the stairs are." },
  boss: { name: 'The Mother of Tallow', hp: 1600, dmg: 30, speed: 0, hunt: 0.9, reach: 5, windup: 1.2, recover: 1.2, radius: 2.2, height: 6.5, xp: 0, sight: 60, fov: 6.3, lore: "The Mother Candle, rendered from hundreds. She tends the dark with their borrowed light. Among her many voices, one sounds like your sister." },
};

export const ENEMY_TABLE = [
  [{ type: 'hollow', w: 10, cost: 1, guard: true }, { type: 'crawler', w: 4, cost: 1, min: 2 }, { type: 'mourner', w: 1.2, cost: 2, min: 3 }],
  [{ type: 'hollow', w: 4, cost: 1, guard: true }, { type: 'crawler', w: 5, cost: 1 }, { type: 'choir', w: 5, cost: 1.3, guard: true }, { type: 'mourner', w: 2, cost: 2 }],
  [{ type: 'hollow', w: 3, cost: 1 }, { type: 'crawler', w: 4, cost: 1 }, { type: 'choir', w: 3, cost: 1.3 }, { type: 'wretch', w: 7, cost: 1.6, guard: true }, { type: 'mourner', w: 2, cost: 2 }],
];

export const ELITES = [
  { id: 'hulking', name: 'Hulking', hp: 1.7, dmg: 1.25, speed: 0.9, scale: 1.18 },
  { id: 'swift', name: 'Swift', hp: 1.2, dmg: 1.0, speed: 1.4, scale: 1.0 },
  { id: 'burning', name: 'Burning', hp: 1.35, dmg: 1.1, speed: 1.05, scale: 1.05, burn: true },
  { id: 'shrouded', name: 'Shrouded', hp: 1.3, dmg: 1.15, speed: 1.1, scale: 1.0, shroud: true },
  { id: 'rabid', name: 'Rabid', hp: 1.4, dmg: 1.2, speed: 1.15, scale: 1.05, bleed: true },
];

/* Lore */
export const NOTES = [
  { id: 1, z: 0, title: 'Admissions Ledger, p. 212', text: 'Nine received this week from the lower town. Fever, flux, one burned (lamp oil).\n\nBrother Hesk asks that the dying be moved to the cellar wards "for the quiet." Father Aldous approves.\n\nI do not understand why the cellar needs so many beds when the churchyard has so much room.\n\n— A.' },
  { id: 2, z: 0, maren: 1, title: 'A Letter, Unsent (I)', text: 'Dear {sib},\n\nThe sisters say I have a gift for the dying. I hold their hands and they are not afraid. The hospice is warm and smells of beeswax.\n\nFather Aldous says our candles are special — rendered here, by our own hands. I am learning so much.\n\nDon\'t let Mother worry.\n\n— Your Maren' },
  { id: 3, z: 0, title: 'Laundry Rota (torn)', text: 'Linens from Ward C to be boiled thrice.\n\nDo NOT send Ward C linens to the town washerwomen. Stains that will not lift are to be burned.\n\nAny sister asking why the stains are yellow, and smell of candles, is to be referred to Brother Hesk.' },
  { id: 4, z: 0, title: "Brother Ansel's Confession", text: 'I carried Old Wenna down myself. She was not dead. She was only sleeping, Father said, and would not feel it.\n\nThe Chandlers took her to the lower stair and I heard the vats begin to bubble.\n\nGod forgive me — the candle they made from her burned so bright.' },
  { id: 5, z: 0, title: "The Sexton's Warning", text: 'To whoever holds my keys after me:\n\nThe gate to each stair locks from above. I have hidden the keys in rooms the Hollowed guard — they gather where the keys are warm from my hand.\n\nIf you are reading this, the lights have gone out.\n\nKeep moving. Do not linger.' },
  { id: 6, z: 0, maren: 2, title: 'A Letter, Unsent (II)', text: '{sib},\n\nSomething is wrong with the patients in the cellar. They don\'t die. They stop breathing and then, hours later, they sit up.\n\nFather Aldous calls them "the Hollowed." Their light is gone, he says, but the body doesn\'t know it yet.\n\nI have been told not to write about this. I am writing anyway.\n\n— M.' },
  { id: 7, z: 0, title: "A Child's Drawing", text: '(Charcoal on the back of a hymn sheet. A small figure holds a candle. Behind it looms a very tall figure with no face and arms that reach the floor.)\n\nBeneath, in a child\'s careful letters:\n\nTHE TALL MAN EATS THE CANDLES.\nWHEN THE BELL RINGS HE IS COMING.\nDONT STAY. DONT STAY. DONT STAY.' },
  { id: 8, z: 1, title: "Brother Ansel's Journal", text: 'Down here the brothers of old stacked the dead into walls. I used to find it beautiful.\n\nNow I hear the skulls singing when the candles gutter. Brother Hesk says it is only the wind in the eye-holes.\n\nThere is no wind this deep.' },
  { id: 9, z: 1, maren: 3, title: 'A Letter, Unsent (III)', text: '{sib} —\n\nI\'ve found the lower stairs. There is a light down there that isn\'t fire. It hums. The Hollowed walk toward it like moths.\n\nI think the candles aren\'t keeping something away.\n\nI think they\'re keeping something FED.' },
  { id: 10, z: 1, title: 'Hymnal, Annotated', text: '"The Choir of Bones shall sing the Vigil so long as the Mother burns."\n\nIn the margin, scrawled hard enough to tear the page:\n\nthey do not sing to the Mother. they sing to wake HIM.\nstop your ears. break their sight. the song cannot follow what it cannot see.' },
  { id: 11, z: 1, title: "Sister Agathe's Journal", text: 'The Mourners do not walk while watched. They are shy, I think, the way grief is shy.\n\nKeep your lamp upon them and they stand like statues. Turn your back and they will be at your shoulder, weeping.\n\nA sudden brightness frightens them off entirely — for a time.' },
  { id: 12, z: 1, title: 'Ledger of the Drowned Crypts', text: 'Flooded in the fever year. Forty-one interred. Forty-one recovered for rendering.\n\nThe water does not freeze down here, though it should.\n\nSomething keeps it warm from below.' },
  { id: 13, z: 1, maren: 4, title: 'A Letter, Unsent (IV)', text: '{sib}, if you come for me — and I know you will, you never listen — bring oil. More than you think.\n\nThe dark here isn\'t empty. It LEANS on you. When my lamp went out for a moment I heard it breathing, and it sounded like relief.\n\n— M.' },
  { id: 14, z: 1, title: 'Sermon Fragment', text: 'Beneath us sleeps the Hollow, which was here before the saints and will be here after.\n\nIt is hunger without a mouth. It drinks every light — save one.\n\nA light given freely, in love, cannot be drunk.\n\nSo we render. So we give. So we are saved.\n\n— Fr. Aldous Vane' },
  { id: 15, z: 2, title: "The Chandler's Rule", text: 'Rendering, per the Rule of Aldric:\n\nOne soul, freshly quieted. Seven hours in the lower vats. Skim the tallow at the golden hour.\n\nDo not skim the screaming layer; it spoils the wick.\n\nPour, cure, and bless. A good candle burns forty nights.' },
  { id: 16, z: 2, title: "Brother Hesk's Notes", text: 'The Wretches are what is left when the vats are skimmed poorly. They remember being people only the way wax remembers a mold.\n\nFire does not frighten them.\n\nThey ARE fire, waiting. Stand well back when one falls.' },
  { id: 17, z: 2, title: "Brother Ansel's Last Page", text: 'I will not render another.\n\nFather Aldous has gone into the Mother Candle himself — "to tend her from within," he said. Now she moves. Now she speaks with his voice, and with Wenna\'s, and with a hundred others.\n\nGod help me. I think I heard Maren.' },
  { id: 18, z: 2, maren: 5, title: 'A Letter, Unsent (V)', text: '{sib}.\n\nI\'m in the wax now. It doesn\'t hurt anymore. There are so many of us, and we\'re all so tired.\n\nIf you reach the Mother, say my name. Say it the way you did when we were small and I was afraid of the dark.\n\nI\'ll hear you. I\'ll help you let us go.' },
  { id: 19, z: 2, title: "The Sexton's Final Entry", text: 'The Wick-Eater walks every floor now. It follows whoever lingers.\n\nI have locked myself in with the ledgers and my last candle.\n\nWhoever you are: the deep rewards the quick and eats the careful. When the bell tolls, find the stair.' },
  { id: 20, z: 1, title: 'Pinned to a Crate', text: '"The Pale Merchant buys nothing and sells everything. Coin is accepted."\n\nBeneath, in another hand:\n\nHe was here before the hospice. He\'ll be here after. Don\'t ask his name. Don\'t let him see you counting.' },
  { id: 21, z: 0, title: 'Scratched into a Bedframe', text: 'I counted the candles.\n\nThere are more candles than there were patients.\n\nWhere do the extra candles come from? Where do the extra candles come from? Where do the extra' },
  { id: 22, z: 0, title: 'Nursing Note, Ward C', text: 'Bed 4 — patient requests the light be left on. Denied (oil shortage).\n\nPatient found at dawn with fingers worn to the bone, trying to dig through the wall toward the chapel candles.\n\nBed 4 reassigned.' },
];
export const NOTE_BY_ID = Object.fromEntries(NOTES.map(n => [n.id, n]));

export const ACHIEVEMENTS = [
  { id: 'kill1', name: 'First Light', desc: 'Put one of the dead to rest.' },
  { id: 'floor2', name: 'Down We Go', desc: 'Reach the second floor.' },
  { id: 'floor4', name: 'Among the Bones', desc: 'Reach the Ossuary.' },
  { id: 'floor7', name: 'Rendered', desc: 'Reach the Rendering Vaults.' },
  { id: 'floor10', name: 'The Last Stair', desc: 'Stand before the Mother Candle.' },
  { id: 'win', name: "Journey's End", desc: 'Bring the descent to an end.' },
  { id: 'winlight', name: 'The Vigil Endures', desc: 'Relight the Mother Candle.' },
  { id: 'windark', name: 'The Long Dark', desc: 'Snuff the Mother Candle.' },
  { id: 'wintrue', name: "Maren's Mercy", desc: 'Say her name.' },
  { id: 'nightmare', name: 'Eternal Vigil', desc: 'Finish the descent on Nightmare.' },
  { id: 'eater', name: 'Not Today', desc: 'Descend while the Wick-Eater hunts you.' },
  { id: 'lightless', name: 'Lightless', desc: 'Douse your lantern at once and finish a floor in the dark.' },
  { id: 'untouched', name: 'Untouched', desc: 'Finish a floor without taking damage.' },
  { id: 'quick', name: 'Quick Wick', desc: 'Finish a floor in under three minutes.' },
  { id: 'mimic', name: 'Hungry Box', desc: 'Slay a Hungering Reliquary.' },
  { id: 'banish', name: 'Unblinking', desc: 'Drive off a Mourner with a flare.' },
  { id: 'relics5', name: 'Reliquary', desc: 'Carry five relics at once.' },
  { id: 'lvl10', name: 'Enlightened', desc: 'Reach character level 10.' },
  { id: 'pyre', name: 'Pyre', desc: 'Burn three foes to death in one descent.' },
  { id: 'gun', name: 'Powder and Prayer', desc: 'Kill a foe with a firearm.' },
  { id: 'notes10', name: 'Archivist', desc: 'Recover ten pages of lore.' },
  { id: 'notesall', name: 'The Whole Truth', desc: 'Recover every page of lore.' },
  { id: 'shrine', name: 'Blood Offering', desc: 'Make an offering at a shrine.' },
  { id: 'merchant', name: 'Coin for the Pale', desc: 'Buy something from the Pale Merchant.' },
  { id: 'madness', name: 'Madness', desc: 'Survive a floor after your sanity breaks.' },
  { id: 'keeper', name: 'Keeper of Flames', desc: 'Light ten braziers in one descent.' },
];

export const UPGRADES = [
  { id: 'hp', name: 'Old Wounds', desc: '+10 maximum vitality.', costs: [15, 30, 55] },
  { id: 'san', name: 'Iron Will', desc: '+10 maximum sanity.', costs: [15, 30, 55] },
  { id: 'oil', name: 'Deep Reservoir', desc: 'Begin each descent with an extra flask of oil.', costs: [20, 45] },
  { id: 'tonic', name: 'Provisions', desc: 'Begin each descent with an extra tonic.', costs: [20, 45] },
  { id: 'coins', name: "Sexton's Purse", desc: 'Begin with 25 more shillings.', costs: [10, 25, 45] },
  { id: 'lantern', name: 'Trimmed Wick', desc: 'Your lantern reaches 8% farther.', costs: [30, 70] },
  { id: 'reroll', name: 'Second Thoughts', desc: 'Reroll the boons offered, once per level.', costs: [40] },
  { id: 'boon4', name: 'Favored', desc: 'Level-ups offer a fourth boon.', costs: [90] },
  { id: 'heirloom', name: 'Heirloom', desc: 'Begin each descent carrying an extra random relic.', costs: [75] },
  { id: 'credit', name: 'Pale Credit', desc: 'The Pale Merchant charges 15% less.', costs: [50] },
];

/* Daily Descent deterministic UTC seed + omen */
export function dailySeed(dateObj = new Date()) {
  const label = `${dateObj.getUTCFullYear()}-${String(dateObj.getUTCMonth() + 1).padStart(2, '0')}-${String(dateObj.getUTCDate()).padStart(2, '0')}`;
  const seed = hashStr('tallow-deep-v2-daily-' + label);
  const code = '#' + (seed & 0xFFFFFF).toString(16).toUpperCase().padStart(6, '0');
  const rng = new RNG(seed ^ 0x9E3779B9);
  const omen = DAILY_OMENS[rng.int(0, DAILY_OMENS.length - 1)];
  return { label, seed, code, omen };
}

/* V3: Parse a pasted custom seed or shared daily seed (e.g. "2026-11-25 #A1B2C3" or any custom phrase) */
export function parseCustomSeed(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const clean = raw.trim().slice(0, 48);
  if (!clean) return null;
  const dm = clean.match(/^(\d{4})-(\d{2})-(\d{2})\b/);
  if (dm) {
    const dt = new Date(Date.UTC(+dm[1], +dm[2] - 1, +dm[3]));
    if (!Number.isNaN(dt.getTime())) {
      const ds = dailySeed(dt);
      return { seed: ds.seed, code: ds.code, label: `${ds.label} ${ds.code}`, omen: ds.omen, dailyDate: ds.label };
    }
  }
  const norm = clean.toUpperCase();
  const seed = hashStr('tallow-deep-custom-' + norm);
  const code = '#' + (seed & 0xFFFFFF).toString(16).toUpperCase().padStart(6, '0');
  return { seed, code, label: norm.length <= 16 ? `${norm} (${code})` : code, omen: null, dailyDate: null };
}

/* V3: Endless Abyss (Floor 11+) progressive difficulty scaling */
export function endlessModifier(floor) {
  const depth = Math.max(0, floor - FINAL_FLOOR);
  if (depth <= 0) return { depth: 0, hpMul: 1, dmgMul: 1, speedMul: 1, hunterMul: 1, budgetAdd: 0, eliteBonus: 0 };
  return {
    depth,
    hpMul: 1 + depth * 0.22,
    dmgMul: 1 + depth * 0.14,
    speedMul: Math.min(1.45, 1 + depth * 0.04),
    hunterMul: Math.max(0.45, Math.pow(0.9, depth)),
    budgetAdd: depth * 2.1,
    eliteBonus: Math.min(0.45, depth * 0.05)
  };
}

/* Pixel icons (drawn once, cached as data URLs) */
export const Icons = {
  cache: {},
  get(name) {
    if (this.cache[name]) return this.cache[name];
    const cv = document.createElement('canvas'); cv.width = cv.height = 32;
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    try { (ICON_DRAW[name] || ICON_DRAW.unknown)(g); } catch (e) { ICON_DRAW.unknown(g); }
    this.cache[name] = cv.toDataURL(); return this.cache[name];
  }
};
const px4 = (g, c, pts) => { g.fillStyle = c; for (const [x, y, w = 1, h = 1] of pts) g.fillRect(x, y, w, h); };
function bottleIcon(g, liquid, glow) {
  px4(g, '#2a2420', [[12, 8, 8, 3]]); px4(g, '#8a6a40', [[13, 5, 6, 3]]);
  px4(g, 'rgba(200,210,220,.35)', [[13, 11, 6, 3], [9, 14, 14, 14]]);
  px4(g, liquid, [[10, 17, 12, 10]]); px4(g, glow, [[11, 18, 3, 4]]);
  px4(g, 'rgba(255,255,255,.5)', [[10, 15, 1, 8]]); px4(g, '#1a1410', [[9, 28, 14, 1]]);
}
export const ICON_DRAW = {
  unknown(g) { px4(g, '#555', [[8, 8, 16, 16]]); px4(g, '#999', [[14, 10, 4, 8], [14, 20, 4, 3]]); },
  tonic(g) { bottleIcon(g, '#8e1d1d', '#e05a4a'); },
  laudanum(g) { bottleIcon(g, '#3a4f8e', '#9fb4f0'); },
  smelling(g) { bottleIcon(g, '#a8a080', '#fff4c0'); },
  oil(g) { px4(g, '#6b4d1f', [[8, 12, 16, 16]]); px4(g, '#b88a38', [[9, 13, 14, 14]]); px4(g, '#e2b458', [[10, 14, 3, 11]]); px4(g, '#6b4d1f', [[13, 7, 6, 5]]); px4(g, '#b88a38', [[19, 9, 7, 2], [24, 7, 2, 3]]); px4(g, '#3a2a10', [[8, 28, 16, 1]]); px4(g, '#f5d27a', [[15, 18, 3, 3]]); },
  bandage(g) { px4(g, '#8c8676', [[8, 11, 16, 12]]); px4(g, '#d9d2bf', [[9, 12, 14, 10]]); px4(g, '#b0a890', [[12, 12, 1, 10], [16, 12, 1, 10], [20, 12, 1, 10]]); px4(g, '#8e2020', [[18, 14, 3, 3]]); px4(g, '#d9d2bf', [[22, 20, 5, 3]]); },
  firebomb(g) { bottleIcon(g, '#7a5a20', '#d9a441'); px4(g, '#f0a030', [[14, 1, 4, 4]]); px4(g, '#fff0a0', [[15, 2, 2, 2]]); },
  salt(g) { px4(g, '#8c8472', [[9, 12, 14, 15]]); px4(g, '#cfc6ae', [[10, 13, 12, 13]]); px4(g, '#7a1c1c', [[11, 9, 10, 3]]); px4(g, '#cfc6ae', [[13, 5, 6, 4]]); px4(g, '#fff', [[14, 17, 4, 4]]); },
  rattle(g) { px4(g, '#d8ccb0', [[6, 22, 14, 3], [18, 18, 3, 3], [20, 10, 8, 9]]); px4(g, '#2a2420', [[22, 12, 2, 2], [25, 12, 2, 2], [23, 16, 3, 1]]); px4(g, '#9a8f78', [[6, 25, 14, 1]]); },
  votive(g) { px4(g, '#b88a38', [[9, 24, 14, 4]]); px4(g, '#e8dfc8', [[12, 13, 8, 11]]); px4(g, '#fff6d8', [[13, 14, 2, 9]]); px4(g, '#f0a030', [[14, 6, 4, 6]]); px4(g, '#fff0a0', [[15, 8, 2, 3]]); },
  shot(g) { px4(g, '#4a3220', [[8, 12, 16, 15]]); px4(g, '#6b4a30', [[9, 13, 14, 13]]); px4(g, '#3a2818', [[12, 8, 8, 4]]); px4(g, '#777', [[22, 22, 4, 4], [25, 18, 4, 4]]); px4(g, '#ccc', [[23, 23, 1, 1], [26, 19, 1, 1]]); },
  coins(g) { px4(g, '#7a5a20', [[7, 18, 12, 8], [13, 12, 12, 8]]); px4(g, '#d9a441', [[8, 18, 10, 6], [14, 12, 10, 6]]); px4(g, '#ffe08a', [[16, 13, 3, 2], [10, 19, 3, 2]]); },
  sextonKey(g) { px4(g, '#b88a38', [[6, 10, 8, 8], [14, 13, 14, 2], [24, 15, 2, 4], [20, 15, 2, 3]]); px4(g, '#000', [[8, 12, 4, 4]]); px4(g, '#f0cf8a', [[7, 11, 2, 1], [15, 13, 6, 1]]); },
  ironKey(g) { px4(g, '#777', [[6, 10, 8, 8], [14, 13, 14, 2], [24, 15, 2, 4], [20, 15, 2, 3]]); px4(g, '#000', [[8, 12, 4, 4]]); px4(g, '#bbb', [[7, 11, 2, 1], [15, 13, 6, 1]]); },
  note(g) { px4(g, '#8a7a58', [[8, 5, 16, 22]]); px4(g, '#d8c9a0', [[9, 6, 14, 20]]); px4(g, '#4a3a28', [[11, 9, 10, 1], [11, 12, 9, 1], [11, 15, 10, 1], [11, 18, 7, 1]]); px4(g, '#8e1d1d', [[18, 21, 3, 3]]); },
  knife(g) { px4(g, '#5a3a20', [[6, 22, 6, 4], [4, 24, 4, 4]]); px4(g, '#777', [[11, 21, 3, 3]]); px4(g, '#b8bcc0', [[13, 13, 4, 9], [16, 9, 4, 7], [19, 5, 4, 5], [22, 3, 3, 3]]); px4(g, '#e8ecef', [[14, 14, 1, 6], [17, 10, 1, 4]]); px4(g, '#7a4020', [[15, 17, 2, 2]]); },
  cudgel(g) { px4(g, '#6b4a2a', [[5, 22, 4, 4], [8, 19, 4, 4], [11, 16, 4, 4]]); px4(g, '#555', [[14, 8, 11, 11]]); px4(g, '#888', [[15, 9, 8, 8]]); px4(g, '#bbb', [[13, 10, 2, 2], [24, 12, 2, 2], [18, 6, 2, 2], [19, 18, 2, 2]]); },
  cleaver(g) { px4(g, '#6b4a2a', [[4, 24, 7, 4]]); px4(g, '#999ea3', [[10, 9, 16, 13]]); px4(g, '#d0d4d8', [[10, 20, 16, 2]]); px4(g, '#333', [[21, 12, 3, 3]]); px4(g, '#8e1d1d', [[12, 18, 5, 3]]); },
  staff(g) { px4(g, '#6b4a2a', [[4, 26, 3, 3], [7, 23, 3, 3], [10, 20, 3, 3], [13, 17, 3, 3], [16, 14, 3, 3], [19, 11, 3, 3], [22, 8, 3, 3]]); px4(g, '#8a8a8a', [[25, 4, 4, 4]]); px4(g, '#8e1d1d', [[13, 17, 3, 3]]); },
  sickle(g) { px4(g, '#4a3220', [[5, 23, 4, 6]]); px4(g, '#c8ccd0', [[9, 20, 4, 3], [12, 16, 4, 4], [15, 11, 4, 5], [17, 7, 5, 4], [21, 5, 5, 3], [25, 6, 2, 4]]); px4(g, '#f0f2f4', [[13, 17, 1, 2], [16, 12, 1, 3]]); },
  censer(g) { px4(g, '#6b4a2a', [[4, 25, 8, 3]]); px4(g, '#555', [[12, 22, 2, 2], [14, 19, 2, 2], [16, 16, 2, 2]]); px4(g, '#b88a38', [[17, 8, 11, 10]]); px4(g, '#f07a20', [[19, 11, 7, 4]]); px4(g, '#ffd080', [[21, 12, 3, 2]]); },
  axe(g) { px4(g, '#6b4a2a', [[5, 25, 3, 3], [8, 22, 3, 3], [11, 19, 3, 3], [14, 16, 3, 3], [17, 13, 3, 3]]); px4(g, '#9ea3a8', [[17, 4, 6, 12], [22, 3, 5, 14]]); px4(g, '#d8dce0', [[26, 3, 2, 14]]); },
  pistol(g) { px4(g, '#6b4a2a', [[6, 18, 6, 10], [8, 15, 10, 5]]); px4(g, '#666', [[14, 13, 15, 4]]); px4(g, '#999', [[14, 13, 15, 1]]); px4(g, '#b88a38', [[12, 12, 3, 3]]); px4(g, '#333', [[11, 20, 3, 3]]); },
  blunderbuss(g) { px4(g, '#6b4a2a', [[4, 18, 6, 10], [6, 15, 12, 5]]); px4(g, '#b88a38', [[16, 13, 10, 4], [25, 11, 4, 8]]); px4(g, '#f0cf8a', [[16, 13, 10, 1]]); },
  relic(g) { px4(g, '#6b4d1f', [[11, 4, 10, 3]]); px4(g, '#b88a38', [[8, 7, 16, 18], [12, 25, 8, 3]]); px4(g, '#e2b458', [[9, 8, 5, 12]]); px4(g, '#f7e3a0', [[14, 12, 4, 6]]); },
  might(g) { px4(g, '#b3302a', [[8, 10, 16, 12]]); px4(g, '#e05a4a', [[9, 11, 3, 3], [13, 11, 3, 3], [17, 11, 3, 3], [21, 11, 2, 3]]); px4(g, '#7a1c1c', [[10, 22, 12, 4]]); },
  grit(g) { px4(g, '#666', [[8, 5, 16, 16], [10, 21, 12, 3], [13, 24, 6, 3]]); px4(g, '#999', [[10, 7, 12, 12]]); px4(g, '#caa15a', [[15, 8, 2, 14], [11, 13, 10, 2]]); },
  wits(g) { px4(g, '#d8ccb0', [[5, 12, 22, 9], [9, 10, 14, 13]]); px4(g, '#3a4f8e', [[12, 11, 8, 11]]); px4(g, '#000', [[14, 13, 4, 7]]); px4(g, '#fff', [[14, 13, 1, 2]]); },
  faith(g) { px4(g, '#f0a030', [[13, 6, 6, 14], [11, 10, 10, 9]]); px4(g, '#fff0a0', [[14, 11, 4, 7]]); px4(g, '#d9ccb2', [[11, 21, 10, 8]]); },
  boon(g) { px4(g, '#7a5f30', [[6, 6, 20, 20]]); px4(g, '#caa15a', [[8, 8, 16, 16]]); px4(g, '#f0cf8a', [[15, 10, 2, 12], [10, 15, 12, 2]]); },
  boonBody(g) { px4(g, '#5a1414', [[6, 6, 20, 20]]); px4(g, '#b3302a', [[8, 8, 16, 16]]); px4(g, '#f0a0a0', [[12, 11, 8, 3], [11, 14, 10, 6], [14, 20, 4, 3]]); },
  boonMind(g) { px4(g, '#242e52', [[6, 6, 20, 20]]); px4(g, '#465579', [[8, 8, 16, 16]]); px4(g, '#b8c6ee', [[10, 13, 12, 6], [13, 11, 6, 10]]); px4(g, '#000', [[15, 14, 2, 4]]); },
  boonFlame(g) { px4(g, '#5a3a10', [[6, 6, 20, 20]]); px4(g, '#9c5d16', [[8, 8, 16, 16]]); px4(g, '#f5c565', [[14, 10, 4, 12], [12, 14, 8, 7]]); px4(g, '#fff4c0', [[15, 15, 2, 5]]); },
  boonShadow(g) { px4(g, '#111', [[6, 6, 20, 20]]); px4(g, '#2a2a30', [[8, 8, 16, 16]]); px4(g, '#8a8aa0', [[10, 18, 5, 3], [17, 12, 5, 3]]); px4(g, '#555', [[11, 19, 3, 1], [18, 13, 3, 1]]); },
  heart(g) { px4(g, '#b3302a', [[8, 10, 6, 6], [18, 10, 6, 6], [8, 14, 16, 6], [10, 20, 12, 3], [13, 23, 6, 3]]); },
};
const RELIC_SHAPES = ['amulet', 'bone', 'vial', 'ring', 'eye', 'candle'];
RELICS.forEach((r, i) => {
  const shape = RELIC_SHAPES[i % RELIC_SHAPES.length], hue = (i * 47) % 360;
  ICON_DRAW['relic_' + r.id] = g => {
    const c1 = `hsl(${hue},45%,28%)`, c2 = `hsl(${hue},55%,52%)`, c3 = `hsl(${hue},80%,78%)`;
    if (shape === 'amulet') { px4(g, '#6b4d1f', [[15, 2, 2, 8]]); px4(g, c1, [[9, 10, 14, 16]]); px4(g, c2, [[10, 11, 12, 14]]); px4(g, c3, [[13, 14, 6, 6]]); }
    else if (shape === 'bone') { px4(g, '#9a8f78', [[6, 22, 20, 4]]); px4(g, '#d8ccb0', [[6, 21, 20, 3], [4, 19, 4, 4], [24, 19, 4, 4], [4, 24, 4, 4], [24, 24, 4, 4]]); px4(g, c2, [[13, 8, 6, 8]]); px4(g, c3, [[14, 9, 2, 3]]); }
    else if (shape === 'vial') { px4(g, '#6b4d1f', [[13, 4, 6, 3]]); px4(g, 'rgba(200,210,220,.45)', [[12, 7, 8, 20]]); px4(g, c2, [[13, 14, 6, 12]]); px4(g, c3, [[13, 15, 2, 5]]); }
    else if (shape === 'ring') { px4(g, c1, [[9, 9, 14, 14]]); px4(g, '#000', [[12, 12, 8, 8]]); px4(g, c2, [[10, 10, 12, 2], [10, 20, 12, 2], [10, 10, 2, 12], [20, 10, 2, 12]]); px4(g, c3, [[14, 6, 4, 4]]); }
    else if (shape === 'eye') { px4(g, c1, [[5, 11, 22, 11]]); px4(g, '#d8ccb0', [[7, 12, 18, 9]]); px4(g, c2, [[12, 12, 8, 9]]); px4(g, '#000', [[14, 14, 4, 5]]); px4(g, c3, [[14, 14, 1, 1]]); }
    else { px4(g, c1, [[10, 25, 12, 3]]); px4(g, '#e8dfc8', [[12, 12, 8, 13]]); px4(g, c2, [[13, 5, 6, 7]]); px4(g, c3, [[15, 7, 2, 3]]); }
  };
});
