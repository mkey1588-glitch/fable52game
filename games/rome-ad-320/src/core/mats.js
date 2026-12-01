// Material ids shared by geometry builders (workers) and the surface shader.
// The vertex colour is an sRGB tint; "ao" (normal.w) darkens ambient light, and for
// metals (BRONZE, GOLD, IRON, LEAD, SILVER) it doubles as polish: 1 = bright, hand-worn; 0.3 = dull patina.
// Ids 0-34 are the first-generation set; 35+ were added for the detailed city (see docs/V2.md).
export const M = {
  PLASTER: 0,    // lime render; tint = wash colour. Weathers, stains, shows patches.
  BRICK: 1,      // opus testaceum (thin Roman brick with thick mortar beds)
  TRAVERTINE: 2, // travertine ashlar, pitted, block joints
  MARBLE: 3,     // polished marble; tint white or coloured
  TUFA: 4,       // tufa ashlar (opus quadratum)
  TILE: 5,       // terracotta roof tiles; uv.y runs along the slope, uv.x across it
  BASALT: 6,     // polygonal basalt street paving, polished crowns, gritty joints
  FLAG: 7,       // rectangular stone flag paving
  WOOD: 8,       // timber; grain along uv.x
  BRONZE: 9,
  CLOTH: 10,     // linen / wool; tint = dye
  EARTH: 11,
  GRASS: 12,
  CONCRETE: 13,  // opus caementicium, vaults and domes
  STUCCO: 14,    // smooth painted stucco, fresh colour
  WATER: 15,     // still basin water
  FOLIAGE: 16,   // massed foliage (distant trees, hedges)
  SAND: 17,
  GOLD: 18,
  TERRACOTTA: 19,
  IRON: 20,
  GLOW: 21,      // emissive flame / lamp; tint = colour
  FACADE: 22,    // painted insula facade for distant tiles: uv = (bay, storey)
  DARK: 23,      // unlit void
  MOSAIC: 24,    // black-and-white tessellated floor
  SECTILE: 25,   // opus sectile floor: squares and roundels in coloured stone
  RETIC: 26,     // opus reticulatum
  FOOD: 27,      // matte organic (bread, fruit, grain)
  ROPE: 28,
  SKIN: 29,
  HIDE: 30,      // animal hide / leather
  FRESCO: 31,    // painted wall panels (dado, panels, frieze); uv in metres
  CROWD: 32,     // distant seated spectators: uv = (seat column, row)
  LITWIN: 33,    // opening that glows at night (lamp-lit room): tint = warmth
  PORPHYRY: 34,  // speckled hard stone (porphyry, granite); tint = base colour
  // ---- second generation ---------------------------------------------------------------------
  SIGN: 35,      // painted lettering: one quad per letter, uv.x = glyph code + 0..1, uv.y = 0..1 (see core/text.js); tint = paint colour; cut out
  INSCR: 36,     // letters cut in stone (same uv as SIGN); tint = colour in the cut (minium red, or bronze-filled with ao as polish); cut out
  LEAF: 37,      // leaf cards, cut out: uv.x = pattern index + 0..1 across the card, uv.y = 0 at the stem .. 1 at the tip; tint = leaf colour
  ROOM: 38,      // opening with a room seen behind it (interior mapping): uv = 0..1 across and up the opening; tint = lamp warmth at night
  WICKER: 39,    // basketry, hurdles, rush mats; weave along uv
  POTTERY: 40,   // wheel-thrown ceramic (amphorae, dolia, cups): rilling across uv.y; tint = clay / slip colour
  GLASS: 41,     // glass vessels and panes: greenish, glossy; tint = colour of the glass
  PRODUCE: 42,   // heaped fruit, vegetables, olives, eggs: tint = main colour (lumps a few cm across)
  MEAT: 43,      // raw meat and fish; tint = colour
  STRAW: 44,     // straw, hay, reed, thatch; stalks along uv.x
  MUD: 45,       // wet dirt, dung, refuse
  ASH: 46,       // charcoal, soot, ash
  LEAD: 47,      // lead and pewter (pipes, weights); ao = polish
  SILVER: 48,    // ao = polish
  PAINTWOOD: 49, // painted timber (doors, shutters, carts): tint = paint, worn back to bare wood on edges and at hand height
  FLUTED: 50,    // marble column shaft with fluting drawn in relief: uv.x = arc length (m), uv.y = height (m); tint = marble colour
  RELIEF: 51,    // carved stone relief band (figures, garlands, scrolls suggested in shading); uv in metres; tint = stone colour
  STRIPED: 52,   // cloth with woven stripes or checks (awnings, blankets, mattresses); tint = ground colour
  FLEECE: 53,    // raw wool, sheepskin, fur; tint = colour
  PARCH: 54,     // papyrus, parchment, wax tablets; tint = colour
  DIPINTI: 55,   // plastered wall with painted notices and scratched graffiti; tint = wash colour (otherwise as PLASTER)
  COCCIO: 56,    // cocciopesto / opus signinum floor: pink mortar with crushed tile
  GRAVEL: 57,    // rammed gravel (glarea) of yards and minor lanes
  SPICATUM: 58,  // opus spicatum: small bricks laid herringbone
  EMBER: 59,     // glowing coals (emissive, pulsing); tint = colour
  FLOW: 60,      // running water in a sheet or stream: flows towards -uv.y; tint = water colour
  TESSERA: 61,   // polychrome figured mosaic panel: uv = 0..1 across the panel; tint = dominant colour
  BARK: 62,      // tree bark; uv.x around the trunk, uv.y along it; tint = colour
  PLUMAGE: 63,   // feathers and fine fur of small animals; tint = colour
};
export const MAT_COUNT = 64;

// Common tints (sRGB hex)
export const C = {
  limewash: 0xe9e1cf, cream: 0xdccfae, ochre: 0xcf9f52, yellowOchre: 0xd8b060, pompeianRed: 0x9c3a26,
  pink: 0xd7a48c, grey: 0xb9b3a6, white: 0xf2efe6, sootWhite: 0xcfc7b4,
  brick: 0xb5673f, brickPale: 0xc98a58, brickDark: 0x8e4a2e,
  travertine: 0xd9cfb6, tufa: 0x8f8266, peperino: 0x77766c,
  marble: 0xf0ece2, giallo: 0xd9a84e, porphyry: 0x5c2434, cipollino: 0xa9b59a, pavonazzetto: 0xd9c9cf,
  granite: 0x8d8a88, africano: 0x6b4a44, serpentine: 0x2f5a3c,
  tile: 0xb7603a, tileOld: 0x96553a, tileNew: 0xc96d3d,
  wood: 0x7b5a3a, woodDark: 0x4c3626, woodPale: 0xa68558,
  bronze: 0xb07a3a, gold: 0xe9bb55, iron: 0x3c3a38,
  linen: 0xe6dcc3, awningRed: 0x9a3b2b, awningBlue: 0x3f5f7a, awningYellow: 0xc79a3d,
  earth: 0x8b7455, grass: 0x6f7f45, sand: 0xd8c08c,
  terracotta: 0xb86f45, amphora: 0xc08a5a,
  leafOlive: 0x6a7a4a, leafPine: 0x3f5a35, leafCypress: 0x2f4630, leafPlane: 0x5f8040,
  bread: 0xc9984f, water: 0x2f5560,
  minium: 0xb5372a, lead: 0x6f7378, silver: 0xc9ccd0, wicker: 0xa88a58, straw: 0xc9ad6a, ash: 0x4a4744, mud: 0x5a4a38,
  bark: 0x6b5744, glass: 0x9fc4b4,
};
