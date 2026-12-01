// What each trade (fabric/common.js TRADE) means in the street: who keeps the shop, what a customer carries
// away and how, and the words for it. [keeper, the shop, thing, style of carrying, what is bought, keeper's work]
import { TRADE } from '../../fabric/common.js';

const T = {
  bread: ['baker', "the baker's", 'loaf', 'crook', 'a loaf of bread', 'selling bread still warm from the oven'],
  bar: ['cook-shop keeper', 'the cook-shop', 'bowl', 'both', 'a bowl of hot chickpeas', 'ladling out hot food'],
  wine: ['wine-seller', 'the wine shop', 'jug', 'hand', 'a jug of wine', 'drawing wine from the jars'],
  greens: ['greengrocer', "the greengrocer's", 'greens', 'hand', 'a bunch of leeks', 'selling leeks, cabbages and beets'],
  oil: ['oil-seller', "the oil-seller's", 'jug', 'hand', 'a flask of oil', 'measuring out oil'],
  pots: ['pot-seller', 'the pot shop', 'pot', 'crook', 'a cooking pot', 'selling pots and pans'],
  cloth: ['clothes-dealer', "the clothes-dealer's", 'bundle', 'crook', 'a tunic, folded', 'showing tunics and cloaks'],
  smith: ['blacksmith', 'the smithy', 'knife', 'hand', 'a knife, newly ground', 'working iron at the anvil'],
  bronze: ['bronze-smith', "the bronze-smith's", 'pot', 'crook', 'a bronze pan', 'beating out bronze'],
  butcher: ['butcher', "the butcher's", 'bundle', 'hand', 'a cut of pork', 'cutting up a pig'],
  fish: ['fishmonger', "the fishmonger's", 'fish', 'hand', 'two fish on a rush', 'selling the morning catch from the river'],
  fuller: ['fuller', "the fuller's", 'bundle', 'crook', 'a cloak, cleaned', 'treading cloth in the vats'],
  dyer: ['dyer', "the dyer's", 'bundle', 'crook', 'a length of dyed wool', 'stirring the dye vat'],
  cobbler: ['cobbler', "the cobbler's", 'bundle', 'hand', 'a pair of mended shoes', 'stitching shoes'],
  barber: ['barber', "the barber's", null, null, 'a shave', 'shaving a customer'],
  carpenter: ['carpenter', "the carpenter's", 'hammer', 'hand', 'a mended stool leg', 'sawing boards'],
  lamps: ['lamp-seller', 'the lamp shop', 'pot', 'hand', 'a clay lamp', 'selling lamps'],
  glass: ['glass-seller', "the glass-seller's", 'jug', 'hand', 'a glass flask', 'selling cups and flasks'],
  perfume: ['perfumer', "the perfumer's", 'jug', 'hand', 'a flask of scented oil', 'mixing scented oils'],
  books: ['bookseller', "the bookseller's", 'tablet', 'crook', 'a book', 'copying a book'],
  money: ['money-changer', "the money-changer's table", 'coin', 'hand', 'small change', 'weighing and changing coin'],
  jewel: ['goldsmith', "the goldsmith's", 'coin', 'hand', 'a ring', 'working gold'],
  mason: ['marble-worker', "the marble-worker's yard", null, null, 'a price for a tombstone', 'cutting an inscription'],
  grain: ['corn-dealer', "the corn-dealer's", 'sack', 'shoulder', 'a measure of wheat', 'measuring out wheat'],
  cheese: ['cheese-seller', "the cheese-seller's", 'loaf', 'crook', 'a round of cheese', 'selling cheese'],
  poultry: ['poulterer', "the poulterer's", 'hen', 'hand', 'a hen', 'selling hens and eggs'],
  rope: ['rope-maker', "the rope-maker's", 'bundle', 'hand', 'a coil of rope', 'twisting rope'],
  leather: ['leather-worker', "the leather-worker's", 'bundle', 'crook', 'a hide', 'cutting hides'],
  potter: ['potter', "the potter's", 'pot', 'crook', 'a new jar', 'throwing pots'],
  store: ['storeman', 'the storeroom', 'sack', 'shoulder', 'a sack', 'checking the stores'],
  home: ['tenant', 'the room', null, null, 'nothing', 'at home'],
};
// What a porter brings to a shop of each trade
// ... and where from: [thing, style, words, source]
const QUAY = 'the Emporium quays', SUPPLY = { bread: ['sack', 'shoulder', 'a sack of flour', 'the mills on the Janiculum'], bar: ['amphora', 'shoulder', 'a jar of wine', QUAY], wine: ['amphora', 'shoulder', 'a jar of wine', QUAY],
  oil: ['oiljar', 'shoulder', 'a jar of African oil', QUAY], greens: ['basket', 'head', 'a basket of greens', 'the vegetable market'], grain: ['sack', 'shoulder', 'a sack of wheat', 'the granaries by the river'],
  fish: ['basket', 'head', 'a basket of fish', 'the fish market'], smith: ['sack', 'shoulder', 'a sack of charcoal', 'the charcoal yards'], bronze: ['sack', 'shoulder', 'a sack of charcoal', 'the charcoal yards'],
  pots: ['basket', 'head', 'a basket of pots packed in straw', QUAY], fuller: ['bundle', 'head', 'a bundle of soiled cloaks', 'a house on the hill'], butcher: ['sack', 'shoulder', 'half a pig in a sack', 'the pig market'] };

export function trade(k) {
  const t = T[k] || T.store, L = TRADE[k] || {};
  return { key: k, keeper: t[0], shop: t[1], thing: t[2], style: t[3], goods: t[4], work: t[5], role: t[0] + (L.latin ? ' (' + L.latin + ')' : ''),
    late: !!L.late, eat: k === 'bar' || k === 'wine', supply: SUPPLY[k] || null };
}
// Is a shop of this trade open at hour h? Shops open at first light and close at dusk; bars and wine shops go on into the night.
export function open(k, h, key = 0) { const j = ((key >>> 5) % 100) / 100; return TRADE[k] && TRADE[k].late ? h > 5.6 + j * 0.8 || h < 0.6 + j : h > 5.4 + j * 0.9 && h < 19.0 + j * 0.5; }
