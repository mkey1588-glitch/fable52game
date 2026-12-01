// Who wears what, continued: the emperor's service, the senate and the cults, the trades, the circus, arena and baths.
import { decoCode } from './deco_glsl.js';
import { KIND, ro, W, feet, list, some, ornament, worn, cloth, base, labourer, womanOf } from './outfits.js';
import { UNDYED, COARSE, DARKWOOL, WHITE, MADDER, BROWN, PURPLE, TRIMS, FACTION, LEAF, pickTone } from './palette.js';

const SAGUM = [0x7a3b2c, 0x8a5a3a, 0x6b5a48, 0x9a6a3a, 0x5a4a3c, 0x84502e], GILT = 0xc9a040, BRONZE = 0xb07a3a;
Object.assign(KIND, {
  // in the emperor's service: tunic with roundels at shoulder and knee, the belt of office, the long chlamys with its tablion
  official: (r) => base(r, { garb: list('tunic_long', 'belt_mil', 'chlamys', some(r, 0.55, 'bracae'), feet(r, [0, 0, 85, 15]), some(r, 0.35, 'pilleus')), s: ro(r, 0.95, 1.04), girth: ro(r, 1.0, 1.15), speed: ro(r, 0.85, 1.1), dirt: ro(r, 0, 0.1),
    col: { garment: pickTone(r, WHITE), second: pickTone(r, W(r, [BROWN, MADDER, WHITE, [0xb08a4a, 0x9a7a3a]], [35, 25, 20, 20])), third: pickTone(r, W(r, [DARKWOOL, BROWN, MADDER], [45, 35, 20])), trim: r.chance(0.6) ? PURPLE : r.pick(TRIMS), metal: r.chance(0.5) ? GILT : BRONZE },
    deco: decoCode({ clavi: r.pick([0, 2, 2]), orb: r.pick([1, 2]), bands: r.pick([1, 3, 3]), rich: true }) }),
  soldier: (r) => base(r, { garb: list('tunic_long', 'belt_mil', 'sagum', some(r, 0.75, 'bracae'), r.chance(0.35) ? ['fasciae', 'shoes'] : 'boots', some(r, 0.65, 'pilleus'), some(r, 0.3, 'knife')), s: ro(r, 0.96, 1.05), girth: ro(r, 1.03, 1.12), speed: ro(r, 1.2, 1.4), beard: 0.35, dirt: ro(r, 0.1, 0.3), age: ro(r, 0.25, 0.5),
    col: { garment: r.chance(0.7) ? cloth(r, 60, 40, 0) : pickTone(r, MADDER), second: pickTone(r, SAGUM), third: pickTone(r, W(r, [DARKWOOL, BROWN], [55, 45])), trim: r.pick(TRIMS), metal: BRONZE },
    deco: decoCode({ clavi: r.chance(0.3) ? 1 : 0, orb: r.pick([1, 2, 3]), bands: 1, rich: r.chance(0.4) }) }),
  vigil: (r) => base(r, { garb: list('tunic_long', 'belt_mil', W(r, ['sagum', 'paenula_up', 'paenula'], [60, 20, 20]), some(r, 0.5, 'bracae'), 'boots', some(r, 0.5, 'pilleus')), s: ro(r, 0.95, 1.04), girth: ro(r, 1.0, 1.12), speed: ro(r, 1.1, 1.35), beard: 0.35, dirt: ro(r, 0.2, 0.45),
    col: { garment: pickTone(r, r.chance(0.5) ? COARSE : UNDYED), second: pickTone(r, DARKWOOL), third: pickTone(r, DARKWOOL), trim: r.pick(TRIMS) }, deco: r.chance(0.4) ? decoCode({ bands: 1 }) : 0 }),
  // the senate: the broad purple stripes, the toga over them; with the purple border, a magistrate
  senator: (r) => base(r, { garb: [W(r, ['dalmatic', 'tunic_long'], [60, 40]), W(r, ['toga', 'toga_praetexta'], [70, 30]), 'shoes'], age: ro(r, 0.5, 0.92), girth: ro(r, 1.02, 1.22), speed: ro(r, 0.75, 1.0), stoop: ro(r, 0, 0.3), beard: 0.15, dirt: 0,
    col: { garment: pickTone(r, WHITE, 0.02), second: pickTone(r, WHITE, 0.02), trim: PURPLE, leather: r.pick([0x2a2420, 0x6a2a22, 0x3a2a22]) }, deco: decoCode({ clavi: 3 }) }),
  priest: (r) => { const wreath = r.chance(0.6);
    return base(r, { garb: [W(r, ['tunic_long', 'dalmatic'], [50, 50]), wreath ? 'toga_praetexta' : 'toga', wreath ? 'wreath' : 'fillet', 'shoes'], age: ro(r, 0.45, 0.85), speed: ro(r, 0.7, 0.95), beard: 0.2, dirt: 0,
      col: { garment: pickTone(r, WHITE, 0.02), second: pickTone(r, WHITE, 0.02), trim: wreath ? PURPLE : 0xe9e2d0, third: pickTone(r, LEAF) }, deco: wreath ? decoCode({ clavi: r.pick([1, 3]) }) : 0 }); },
  // the Christian clergy have no dress of their own yet: sober, plain, a dalmatic or a tunic under the paenula
  cleric: (r) => base(r, { garb: r.chance(0.5) ? list('dalmatic', feet(r, [5, 70, 25, 0])) : list('tunic_long', 'paenula', feet(r, [5, 70, 25, 0])), age: ro(r, 0.35, 0.85), speed: ro(r, 0.9, 1.2), beard: 0.6, dirt: ro(r, 0.05, 0.25),
    col: { garment: cloth(r, 70, 30, 0), second: pickTone(r, DARKWOOL), trim: r.pick([0x3a2a22, 0x2a3050, 0x4a1f3a]) }, deco: decoCode({ clavi: 1 }) }),
  beggar: (r) => labourer(r, W(r, ['none', 'mud', 'grease'], [50, 30, 20]), { garb: list(W(r, ['tunic_knee', 'tunic_short'], [50, 50]), W(r, ['', 'cape', 'cape_up', 'paenula'], [45, 35, 10, 10]), some(r, 0.1, 'sandals')), s: ro(r, 0.88, 0.98), girth: ro(r, 0.82, 0.94), stoop: ro(r, 0.4, 0.9), speed: ro(r, 0.5, 0.8), beard: 0.7,
    age: ro(r, 0.4, 0.95), dirt: ro(r, 0.75, 1), col: { garment: pickTone(r, r.chance(0.5) ? DARKWOOL : COARSE), second: pickTone(r, DARKWOOL), third: pickTone(r, COARSE) }, deco: worn(r, W(r, ['none', 'mud', 'grease'], [50, 30, 20]), 3) | 32 }),
  porter: (r) => labourer(r, 'sweat', { garb: list(W(r, ['tunic_short', 'loincloth'], [70, 30]), feet(r, [60, 40, 0, 0])), girth: ro(r, 1.06, 1.18), stoop: ro(r, 0.2, 0.45), speed: ro(r, 0.9, 1.2), dirt: ro(r, 0.4, 0.7) }),
  baker: (r) => labourer(r, 'flour', { garb: list('tunic_short', 'apron', feet(r, [30, 60, 10, 0])), col: { garment: pickTone(r, UNDYED), third: pickTone(r, r.chance(0.5) ? WHITE : UNDYED) }, girth: ro(r, 1.0, 1.18), dirt: ro(r, 0.15, 0.35) }),
  smith: (r) => labourer(r, 'soot', { garb: list(W(r, ['tunic_short', 'loincloth'], [65, 35]), 'apron_smith', feet(r, [10, 40, 50, 0])), col: { garment: pickTone(r, COARSE), third: pickTone(r, COARSE), leather: r.pick([0x3a2a1e, 0x4a3424, 0x2e2218]) }, girth: ro(r, 1.08, 1.18), dirt: ro(r, 0.5, 0.8) }),
  fuller: (r) => labourer(r, 'fuller', { garb: ['tunic_short'], dirt: ro(r, 0.15, 0.4) }),
  boatman: (r) => labourer(r, W(r, ['mud', 'none', 'sweat'], [50, 25, 25]), { garb: list('tunic_short', W(r, ['hat_straw', 'cape_up', 'cape', ''], [35, 8, 7, 50]), feet(r, [85, 15, 0, 0]), some(r, 0.4, 'knife')), dirt: ro(r, 0.4, 0.7) }),
  muleteer: (r) => { const hood = W(r, ['paenula', 'cape', 'cape_up', ''], [30, 28, 10, 32]);
    return labourer(r, W(r, ['mud', 'sweat'], [55, 45]), { garb: list(W(r, ['tunic_knee', 'tunic_short'], [55, 45]), hood, r.chance(0.5) ? 'boots' : r.chance(0.6) ? ['fasciae', 'shoes'] : 'sandals', some(r, 0.5, 'knife'), !/_up/.test(hood) && some(r, 0.3, 'hat_straw')),
      col: { garment: pickTone(r, COARSE), second: pickTone(r, DARKWOOL), third: pickTone(r, COARSE) }, dirt: ro(r, 0.4, 0.7) }); },
  // the circus: a short tunic in the colour of the faction, the ribs laced with thongs, the legs wrapped
  charioteer: (r, o = {}) => base(r, { garb: ['tunic_short', 'corset', 'fasciae', r.chance(0.6) ? 'shoes' : 'sandals'], s: ro(r, 0.9, 1.0), girth: ro(r, 0.92, 1.02), age: ro(r, 0.2, 0.4), speed: ro(r, 1.1, 1.4), beard: 0.15, dirt: ro(r, 0.15, 0.4),
    col: { garment: FACTION[o.faction] || r.pick(Object.values(FACTION)), third: pickTone(r, UNDYED), trim: r.pick([0xe4dcc8, 0xc2a04a, 0x2a2622]) }, deco: decoCode({ clavi: 1, orb: r.pick([0, 3]) }) }),
  gladiator: (r) => base(r, { garb: ['loincloth', 'belt_broad'], s: ro(r, 0.95, 1.05), girth: ro(r, 1.1, 1.2), age: ro(r, 0.22, 0.4), speed: ro(r, 1.0, 1.3), beard: 0.3, dirt: ro(r, 0.2, 0.5), col: { garment: r.chance(0.6) ? pickTone(r, WHITE) : pickTone(r, MADDER), metal: BRONZE } }),
  bather: (r) => (r.chance(0.35) ? womanOf(r, { garb: list('breastband', 'loincloth_f', some(r, 0.5, 'sandals')), col: { garment: cloth(r, 50, 20, 30) }, dirt: 0, age: ro(r, 0.2, 0.6), speed: ro(r, 0.8, 1.1) })
    : base(r, { garb: list('loincloth', some(r, 0.5, 'sandals')), col: { garment: cloth(r, 70, 30, 0) }, dirt: 0, age: ro(r, 0.2, 0.75), speed: ro(r, 0.8, 1.1), girth: ro(r, 0.92, 1.2) })),
  attendant: (r) => base(r, { garb: list(W(r, ['tunic_short', 'tunic_knee'], [50, 50]), feet(r, [10, 55, 35, 0])), col: { garment: pickTone(r, UNDYED), third: pickTone(r, UNDYED), trim: r.pick(TRIMS) }, deco: r.chance(0.15) ? worn(r, 'blood', 0) : ornament(r, r.int(0, 1)), speed: ro(r, 1.1, 1.5), dirt: ro(r, 0.1, 0.3), age: ro(r, 0.2, 0.45) }),
});
