// The fights and what each is built from. A chapter is one boss in one place: the files that build its place, what
// floats on its water, its boss and its cutscenes, and the colours of its night. src/game.js asks for the one the
// page's address names (?chapter=briar; src/core/chapters.js) and builds the game from it; everything else in the
// game (the pilgrim, the water, the camera, the effects, the sound, the interface) is shared.
//
// A chapter's modules keep the names the first one gave them, so the game builds every chapter the same way:
//   arena.Arena, candles.Candles (whatever floats: the Drowned Choir's candles, the cloister's petals), boss.Boss,
//   cine.Cine; each may export ASSETS (src/core/assets.js).
// theme: null, or the colours and strengths this place's sky, air and lights take in place of the Drowned Choir's
//   (src/gfx/env.js PALETTE, src/gfx/lights.js C; a chapter gives only what differs). The names are the first
//   fight's: "...Gold" is what a colour turns into as gfx.mood.gold rises, which every chapter uses for its phase two.
// cutscenes: which of the three the chapter has; without one the game goes straight on.
import * as THREE from 'three';
import { chapterEntry } from './core/chapters.js';
import * as arena from './world/arena.js';
import * as candles from './world/candles.js';
import * as boss from './chars/boss.js';
import * as cine from './cam/cine.js';

const rgb = (r, g, b) => new THREE.Color().setRGB(r, g, b);

// The Briar Cloister: a huge amber harvest moon low in the east, a green-black sky, warm mist on the water, and a cool
// green light coming back from the west so that what the moon does not reach still has a colour of its own. Phase two
// ("Gold" here means the bloom): the moon deepens toward blood-orange and the night turns the colour of wine.
// (20 Nov, Kevin: "the stage looks a bit dull ... colors to come out a bit more"; then, of a repaint with a teal sky,
// pale gold moonlight and roses that held light of their own: "Color is too much now. let's revert it but tone it up
// just a little bit". So this is the night as it first was, a little fuller: the picture's saturation a step up
// (`look.saturation`, 1.18 in the nave), the moon's light a hair less deep, a faint wider glow round the moon, and
// the briar's painted colours a little stronger: src/world/cloister.js, briarLook.)
const BRIAR = {
  palette: {
    moonCool: rgb(0.95, 0.50, 0.19), moonGold: rgb(0.90, 0.28, 0.14),
    skyTop: rgb(0.0022, 0.0055, 0.0048), skyLow: rgb(0.011, 0.015, 0.010),
    skyTopGold: rgb(0.011, 0.0035, 0.0055), skyLowGold: rgb(0.044, 0.014, 0.013),
    cloud: rgb(0.026, 0.022, 0.014), cloudGold: rgb(0.040, 0.016, 0.014),
    haze: rgb(0.020, 0.029, 0.022), hazeGold: rgb(0.040, 0.016, 0.018),
    mist: rgb(0.100, 0.086, 0.060), mistWarm: rgb(0.020, 0.010, 0.003), mistGold: rgb(0.110, 0.044, 0.042),
    warm: rgb(1.0, 0.56, 0.24), gold: rgb(1.0, 0.24, 0.20),
    stone: rgb(0.040, 0.037, 0.028), stoneGold: rgb(0.052, 0.028, 0.026),
  },
  lights: {
    moon: rgb(1.0, 0.72, 0.43), moonGold: rgb(1.0, 0.46, 0.32),
    sky: rgb(0.086, 0.106, 0.074), skyGold: rgb(0.126, 0.058, 0.060),
    ground: rgb(0.020, 0.022, 0.012), groundWarm: rgb(0.004, 0.002, 0.001), groundGold: rgb(0.030, 0.004, 0.007),
    fill: rgb(0.40, 0.74, 0.62), fillGold: rgb(0.78, 0.40, 0.48),
    candle: rgb(1.0, 0.60, 0.30), boss: rgb(1.0, 0.30, 0.24),
  },
  light: { moonIntensity: 3.4, fillIntensity: 0.46, ambient: 1.3, moonGold: 0.9 },
  air: { uniform: 0.0012, haze: 0.0035, mist: 0.030, mistHeight: 0.45, candleGlow: 0.2, glow: 0.018 },
  // the picture's grade: green-black shadows under amber lights; in the bloom the shadows turn to wine
  grade: { shadow: rgb(0.90, 1.05, 0.96), light: rgb(1.07, 1.0, 0.88), shadowGold: rgb(1.07, 0.92, 0.97), lightGold: rgb(1.10, 0.97, 0.86), shaft: rgb(1.0, 0.72, 0.42), shaftGold: rgb(1.0, 0.48, 0.34) },
  look: { warmKeep: 0.85, shafts: 0.55, saturation: 1.27 },
  sky: { stars: 0.6, cloud: 0.5, cloudGold: 0.25, halo: 0.2 },
  shadowBox: [[-27, -0.3, -27], [27, 24, 27]],
  // the two fighters in this night (src/gfx/materials.js): the key over the camera's shoulder is bone white, not the
  // nave's blue; the King's silver holds a warm light, and his "gold" is the bloom's red; the pilgrim's edge of light
  // is the green that comes back from the west
  fighters: {
    colors: { self: rgb(1.0, 0.93, 0.82), selfGold: rgb(1.0, 0.70, 0.62), gold: rgb(1.0, 0.085, 0.06) },
    key: { cool: rgb(1.0, 0.90, 0.74), gold: rgb(1.0, 0.72, 0.60), coolTwo: rgb(0.92, 0.88, 0.80) },
    player: { rimColor: rgb(0.62, 0.92, 0.78) },
  },
};

const BUILD = {
  choir: { modules: async () => ({ arena, candles, boss, cine }), theme: null, cutscenes: { intro: true, phase2: true, ending: true } },
  // The Briar King (src/chars/king.js: his own class on the Cantor's body rules) and his cutscenes (src/cam/cine_briar.js).
  briar: {
    modules: async () => { const [a, p, k, ci] = await Promise.all([import('./world/cloister.js'), import('./world/petals.js'), import('./chars/king.js'), import('./cam/cine_briar.js')]); return { arena: a, candles: p, boss: k, cine: ci }; },
    theme: BRIAR, cutscenes: { intro: true, phase2: true, ending: true },
  },
};

/** The chapter a page's address asks for: { id, place, boss, modules(), theme, cutscenes }. */
export function chapterFor(params) { const e = chapterEntry(params); return { ...e, ...BUILD[e.id] }; }
