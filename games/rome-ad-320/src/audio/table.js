// The mix table: for every sound its bus, the distance at which it is heard at full level (m), that level
// (one-shots are stored at peak 1, loops at rms 0.2), and how much of it goes to the reverb. Then the public
// vocabulary of app.audio.event(): which sounds a name stands for.
const T = {};
const put = (bus, rows) => { for (const [names, ref, g, wet = 0.5, x] of rows) for (const n of names.split(' ')) T[n] = { bus, ref, g, wet, ...x }; };
put('voices', [
  ['speech_m speech_f speech_c', 2.5, 0.22], ['greet', 2.5, 0.25], ['call', 5, 0.4, 0.7], ['shout', 6, 0.5, 0.8], ['oration', 8, 0.5, 0.9, { late: 2 }], ['laughter', 3, 0.25], ['cry', 3, 0.3], ['sing', 3, 0.22, 0.7],
  ['hum', 2, 0.12], ['cough', 2.5, 0.2], ['whistle', 4, 0.2, 0.7], ['grunt', 2.5, 0.2], ['scream', 8, 0.6, 0.9],
  ['roar', 60, 0.9, 0.6, { roll: 0.8, late: 1.5 }], ['cheer gasp boo chant', 60, 0.65, 0.6, { roll: 0.8, late: 1 }], ['applause laugh', 50, 0.5, 0.6, { roll: 0.8, late: 1 }],
  ['crowd_low crowd_mid crowd_high', 60, 0.5, 0.5, { roll: 0.8 }], ['babble', 3, 0.3], ['tavern', 5, 0.4, 0.4],
]);
put('steps', [['step_stone step_earth step_sand step_wood step_water', 2, 0.12, 0.6], ['step_nail', 2.5, 0.2, 0.6], ['hoof', 3, 0.3, 0.6], ['hoof_soft', 3, 0.25, 0.3], ['cart', 6, 0.5, 0.4], ['chariot', 10, 0.7, 0.3]]);
put('events', [
  ['anvil', 4, 0.7, 0.7], ['hammer', 4, 0.6, 0.7], ['clang', 10, 0.8, 0.8], ['chisel', 3, 0.4, 0.7], ['chink', 2, 0.2], ['smash', 4, 0.6, 0.7], ['thud', 10, 0.9, 0.6, { late: 0.5 }], ['crack', 6, 0.7, 0.8], ['scrape', 3, 0.3],
  ['knock', 3, 0.4, 0.7], ['slam', 5, 0.7, 0.8], ['creak', 3, 0.3], ['chop', 3, 0.5], ['mallet', 3, 0.45, 0.6], ['saw', 3, 0.35], ['splash', 6, 0.6], ['plop', 3, 0.25], ['drip', 2, 0.12, 0.7], ['pour', 2, 0.2],
  ['sweep', 3, 0.2], ['slap', 2.5, 0.3], ['snip', 1.5, 0.12], ['oar', 9, 0.4, 0.3], ['bark', 8, 0.6, 0.8], ['bray neigh', 10, 0.7, 0.8], ['moo', 10, 0.6, 0.7], ['cluck', 4, 0.3], ['meow', 3, 0.25],
  ['sparrow swallow', 6, 0.16, 0.4], ['swift', 12, 0.2, 0.4], ['coo', 5, 0.14, 0.5], ['dove', 6, 0.12, 0.4], ['blackbird', 12, 0.3, 0.6], ['nightingale', 12, 0.28, 0.6], ['owl', 12, 0.2, 0.7], ['crow', 12, 0.35, 0.6],
  ['fountain', 4, 0.35, 0.4], ['lap', 8, 0.3, 0.3], ['fire', 2.5, 0.25, 0.4], ['forge', 4, 0.4, 0.5], ['mill', 5, 0.4, 0.5], ['loom', 3, 0.3, 0.5], ['fry', 2, 0.2, 0.3], ['wheel', 2.5, 0.2, 0.4], ['bees', 1.5, 0.12, 0.2],
  ['frogs', 12, 0.14, 0.3], ['crickets', 5, 0.12, 0.2], ['gutter', 3, 0.3, 0.4],
]);
put('music', [['fanfare cornu', 25, 0.8, 0.9, { late: 1 }], ['tibia pipes', 6, 0.4, 0.7, { late: 1 }], ['organ organ_loop', 20, 0.7, 0.8, { late: 1 }], ['cymbal', 6, 0.5, 0.7], ['drum', 6, 0.6, 0.7], ['bell', 4, 0.3, 0.7], ['gong', 15, 0.8, 0.9, { late: 1 }]]);
put('ambience', [['thunder_near', 300, 0.9, 0.3, { roll: 0.6, late: 2 }], ['thunder_far', 1500, 0.6, 0.2, { roll: 0.5, late: 3 }], ['gust', 15, 0.4, 0.3, { late: 1 }], ['air hiss', 5, 0.3, 0], ['rain_stone rain_tile rain_awning', 5, 0.3, 0.3]]);
export const MIX = T;

// app.audio.event(name): [sound, gain, delay (s), variant?] layers; a plain string is one sound under its own name
export const EVENTS = {
  roar: 'roar', cheer: 'cheer', gasp: 'gasp', boo: 'boo', applause: 'applause', laugh: 'laugh', chant: 'chant', murmur: [['crowd_low', 1, 0, { len: 4 }]],
  call: 'call', shout: 'shout', greet: 'greet', laughter: 'laughter', cry: 'cry', sing: 'sing', cough: 'cough', whistle: 'whistle', grunt: 'grunt', scream: 'scream',
  clang: 'clang', thud: 'thud', knock: 'knock', crack: 'crack', smash: 'smash', splash: 'splash', plop: 'plop', creak: 'creak', slam: 'slam', chink: 'chink', scrape: 'scrape', chop: 'chop', saw: 'saw',
  hammer: [['hammer', 1, 0], ['anvil', 0.5, 0.21]],
  bark: 'bark', bray: 'bray', neigh: 'neigh', moo: 'moo', cluck: 'cluck', coo: 'coo', meow: 'meow', hoof: 'hoof',
  fanfare: 'fanfare', cornu: 'cornu', tibia: 'tibia', organ: 'organ', cymbal: 'cymbal', drum: 'drum', bell: 'bell', gong: 'gong',
  gust: 'gust', drip: 'drip',
};
// app.audio.emitter(kind): the loop behind each kind, or '>' and the pattern of one-shots that makes it (spots.js)
export const EMITTERS = { fountain: 'fountain', fire: 'fire', forge: 'forge', mill: 'mill', tavern: 'tavern', babble: 'babble', loom: 'loom', fry: 'fry', workshop: '>workshop', crowd: 'crowd_mid', cart: 'cart', oars: '>row', flute: 'pipes', organ: 'organ_loop', chant: '>chant', bees: 'bees', frogs: 'frogs' };
