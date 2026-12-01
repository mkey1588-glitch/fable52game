// Colours of people and their cloth in AD 320 (sRGB hex), and small helpers for choosing among them.
// Undyed wool and linen dominate: the creams, greys and browns of the fleece and of flax. Dyes cost money: madder
// reds and weld yellows first, woad blue, greens (weld over woad), walnut and tannin browns; true purple only as
// narrow woven decoration, except on the very grand. The Diocletianic price edict (AD 301) prices exactly these.
export const SKIN = [0xe2b996, 0xd3a57e, 0xc4946c, 0xb07f58, 0x9a6b47, 0x7d5436, 0xd9b08c, 0xc89b78, 0xbd8a62, 0x6a4630];
export const HAIR = [0x2a1d14, 0x3a2a1c, 0x1b1410, 0x5a3f28, 0x6e5234, 0x402c1c, 0x241a12, 0x7a5a36];
export const GREY = [0x8a8a86, 0xb9b6ae, 0xa09c94, 0x6f6c68];
export const EYES = [0x3a2a1c, 0x4a3420, 0x2a1d14, 0x5a4a30, 0x4a5a50, 0x56646e];
export const LEATHER = [0x4a3424, 0x5a4230, 0x3a2a1e, 0x66482c];
export const UNDYED = [0xd8ccb2, 0xcbbd9f, 0xbfae8c, 0xa8997c, 0xe4dcc8, 0xb5a78f, 0xc9bea6, 0xd2c3a2];        // linen and pale wool
export const COARSE = [0x9c8a70, 0x8d7f69, 0xa8997c, 0x7a6a55, 0xb5a78f, 0x86765e, 0x93846c];                 // cheap undyed wool, unbleached linen
export const DARKWOOL = [0x6b5a48, 0x7a6a58, 0x5a4a3c, 0x4a4038, 0x8a7a66, 0x54483c, 0x655848];               // brown and grey fleece
export const WHITE = [0xe9e2d0, 0xece6d8, 0xe4dcc8, 0xefe9dc];                                                 // bleached and fulled
export const MADDER = [0x8a3b2c, 0xa5522f, 0x9a4a3a, 0x7a2f3a, 0xb0705a, 0x93402e];
export const WELD = [0xb98a3a, 0xc2a04a, 0xa88a40, 0xcaa85a];
export const WOAD = [0x45607a, 0x3f5a6a, 0x5a708a, 0x38506a];
export const GREEN = [0x5f6f4a, 0x3f5a52, 0x6a7a4a, 0x4a5f44];
export const BROWN = [0x6a4a32, 0x7a5a3a, 0x5a4030, 0x8a6a4a, 0x9a6a4a];
export const MAUVE = [0x6a4a6a, 0x5a3a52, 0x7a566e];                                                           // lichen and madder-over-woad "purples"
export const DYED = [...MADDER, ...MADDER, ...WELD, ...WOAD, ...GREEN, ...BROWN, ...BROWN, ...MAUVE];
export const BLACK = [0x2a2622, 0x34302c, 0x3a3430, 0x2e2a2a];                                                 // mourning, and the dark of widows
export const PURPLE = 0x4a1a3c;                                                                              // shellfish purple: blackish, never bright
export const TRIMS = [0x5a2a4a, 0x4a1f3a, 0x2a3050, 0x8a2f2a, 0x3a2a22, 0x5a2a4a, 0x6a2a3a];                  // woven ornament: purple-browns, indigo, madder, black-brown
export const FACTION = { blue: 0x2f5a9a, green: 0x3a7a3e, red: 0xb0302a, white: 0xe9e2d0 };
export const LEAF = [0x4a6a34, 0x5a6b3a, 0x3f5a30];
export const STRAW = [0xc9aa5a, 0xbfa058, 0xd0b46a];

// shade a colour: k times as bright, then each channel jittered by +-j
export function tone(hex, k = 1, r = null, j = 0) {
  const c = [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * k * (1 + (r ? (r.f() - 0.5) * 2 * j : 0))))));
  return (c[0] << 16) | (c[1] << 8) | c[2];
}
export const pickTone = (r, list, j = 0.022) => tone(r.pick(list), 0.93 + r.f() * 0.14, r, j);
// a seed for a random generator from a few numbers (older code hands over only tints)
export function hashOf(list) { let h = 2166136261; for (const v of list) { h ^= (v | 0) + 0x9e3779b9; h = Math.imul(h, 16777619); } return (h >>> 0) || 1; }
