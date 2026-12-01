// Who wears what in Rome, AD 320: for each kind of person, the garments, their colours and their condition.
// Each entry returns { sex, garb: [part names], col: { garment, second, third, trim, leather, metal }, deco (byte, see
// deco_glsl.js), dirt, age, s (stature), girth, speed (m/s), stoop, beard (chance) }.
import { decoCode, SOIL } from './deco_glsl.js';
import { UNDYED, COARSE, DARKWOOL, WHITE, MADDER, WELD, WOAD, GREEN, MAUVE, DYED, BLACK, PURPLE, TRIMS, STRAW, pickTone } from './palette.js';

export const ro = (r, a, b) => r.range(a, b), W = (r, items, w) => r.weighted(items, w);
export const feet = (r, w) => W(r, ['', 'sandals', 'shoes', 'boots'], w);                               // '' = barefoot
export const list = (...a) => a.flat().filter(Boolean);
export const some = (r, p, name) => (r.chance(p) ? name : '');
// woven ornament by means: 0 none, 1 narrow clavi, 2 clavi with roundels or cuff bands, 3 the full figured set
export function ornament(r, lvl) {
  if (lvl <= 0) return 0; if (lvl === 1) return decoCode({ clavi: 1, bands: r.chance(0.3) ? 1 : 0 });
  if (lvl === 2) return decoCode({ clavi: r.pick([1, 1, 2]), orb: r.pick([0, 1, 3, 2]), bands: r.pick([1, 2, 2, 3]), rich: r.chance(0.3) });
  return decoCode({ clavi: r.pick([1, 2, 2, 0]), orb: r.pick([1, 2, 1]), bands: 3, rich: true });
}
export const worn = (r, soil, lvl) => decoCode({ work: true, soil: SOIL[soil] || 0, patches: Math.min(3, Math.max(0, lvl + r.int(-1, 1))), frayed: r.chance(0.2 + 0.25 * lvl), faded: r.chance(0.3 + 0.2 * lvl) });
export const cloth = (r, wUndyed, wWhite, wDyed, wDark = 0) => pickTone(r, W(r, [UNDYED, WHITE, DYED, DARKWOOL], [wUndyed, wWhite, wDyed, wDark]));
export const base = (r, o) => ({ sex: 'm', col: {}, deco: 0, dirt: ro(r, 0.05, 0.3), age: ro(r, 0.3, 0.6), s: ro(r, 0.92, 1.04), girth: ro(r, 0.94, 1.1), speed: ro(r, 1.05, 1.45), stoop: 0, beard: 0.25, ...o });
export const labourer = (r, soil, o) => base(r, { garb: list('tunic_short', feet(r, [50, 38, 12, 0])), col: { garment: pickTone(r, COARSE), third: pickTone(r, COARSE, 0.03) }, deco: worn(r, soil, 1),
  dirt: ro(r, 0.3, 0.7), girth: ro(r, 1.0, 1.14), speed: ro(r, 1.0, 1.4), beard: 0.35, age: ro(r, 0.25, 0.58), ...o });
const childOf = (r, girl) => { const s = ro(r, 0.6, 0.82), k = (s - 0.6) / 0.22;
  return base(r, { sex: girl ? 'f' : 'm', garb: list(girl ? 'tunic_f' : W(r, ['tunic_child', 'tunic_short'], [65, 35]), girl && some(r, 0.3, 'fillet'), feet(r, [45, 42, 13, 0])),
    col: { garment: cloth(r, 70, 5, 25), trim: girl ? pickTone(r, MADDER) : r.pick(TRIMS), third: pickTone(r, COARSE) }, deco: r.chance(0.3) ? ornament(r, 1) : 0, s, headK: 1.24 - 0.14 * k,
    girth: ro(r, 0.9, 1.0), speed: ro(r, 1.1, 1.8), age: 0.06 + 0.14 * k, beard: 0, dirt: ro(r, 0.1, 0.5) }); };
export const womanOf = (r, o) => base(r, { sex: 'f', s: ro(r, 0.86, 0.96), girth: ro(r, 0.92, 1.1), speed: ro(r, 0.95, 1.35), beard: 0, ...o });

export const KIND = {
  man: (r) => { const lvl = W(r, [0, 1, 2, 3], [30, 42, 24, 4]);
    return base(r, { garb: list(W(r, ['tunic_long', 'tunic_knee', 'dalmatic'], [62, 28, 10]), W(r, ['', 'paenula', 'birrus', 'cape', 'sagum'], [70, 8, 8, 5, 9]), feet(r, [5, 35, 55, 5]), some(r, 0.25, 'purse'), some(r, 0.08, 'knife'), some(r, 0.04, 'hat_straw')),
      col: { garment: cloth(r, 62, 14 + lvl * 6, 24), second: cloth(r, 0, 0, 40, 60), trim: r.pick(TRIMS), third: pickTone(r, STRAW) }, deco: ornament(r, lvl) }); },
  woman: (r) => womanOf(r, { garb: list(W(r, ['tunic_f', 'dalmatic_f'], [65, 35]), W(r, ['palla', 'palla_veil', 'veil', ''], [38, 34, 10, 18]), feet(r, [8, 40, 52, 0])),
    col: { garment: cloth(r, 40, 10, 50), second: cloth(r, 35, 0, 55, 10), trim: r.pick([...TRIMS, ...WELD, ...MADDER]), third: pickTone(r, UNDYED) }, deco: ornament(r, W(r, [0, 1, 2, 3], [30, 35, 28, 7])) }),
  matron: (r) => womanOf(r, { garb: list(W(r, ['dalmatic_f', 'tunic_f'], [60, 40]), W(r, ['palla_veil', 'palla'], [65, 35]), 'shoes'), girth: ro(r, 1.0, 1.18), speed: ro(r, 0.8, 1.1), dirt: ro(r, 0, 0.08), age: ro(r, 0.4, 0.7),
    col: { garment: pickTone(r, W(r, [MADDER, WELD, WOAD, GREEN, MAUVE, WHITE], [22, 18, 16, 12, 14, 18])), second: pickTone(r, W(r, [MADDER, WELD, WOAD, MAUVE, WHITE], [20, 22, 22, 16, 20])), trim: r.chance(0.3) ? PURPLE : r.pick([...TRIMS, ...WELD]), third: pickTone(r, WELD), leather: 0x6a3a2a }, deco: ornament(r, 3) }),
  girl: (r) => childOf(r, true), boy: (r) => childOf(r, false), child: (r) => childOf(r, r.chance(0.5)),
  elder: (r) => { const f = r.chance(0.45), o = { age: ro(r, 0.82, 1), s: ro(r, f ? 0.84 : 0.88, f ? 0.93 : 0.97), speed: ro(r, 0.6, 0.9), stoop: ro(r, 0.5, 1), beard: 0.5, dirt: ro(r, 0.05, 0.35) };
    return f ? womanOf(r, { ...o, garb: list('tunic_f', W(r, ['palla_veil', 'veil', 'palla'], [60, 25, 15]), feet(r, [5, 35, 60, 0])), col: { garment: cloth(r, 55, 5, 25, 15), second: pickTone(r, DARKWOOL), trim: r.pick(TRIMS), third: pickTone(r, UNDYED) }, deco: ornament(r, r.int(0, 1)) })
      : base(r, { ...o, garb: list(W(r, ['tunic_long', 'dalmatic'], [60, 40]), W(r, ['birrus', 'paenula', 'cape', ''], [28, 22, 8, 42]), feet(r, [3, 30, 67, 0])), col: { garment: cloth(r, 65, 15, 20), second: pickTone(r, DARKWOOL), trim: r.pick(TRIMS) }, deco: ornament(r, r.int(0, 2)) }); },
  widow: (r) => womanOf(r, { garb: ['tunic_f', 'palla_veil', 'shoes'], col: { garment: pickTone(r, r.chance(0.6) ? BLACK : DARKWOOL), second: pickTone(r, BLACK), third: pickTone(r, DARKWOOL), trim: 0x2a2622 }, age: ro(r, 0.6, 1), stoop: ro(r, 0.15, 0.8), speed: ro(r, 0.6, 1.0), dirt: ro(r, 0.05, 0.3) }),
  mother: (r) => womanOf(r, { garb: list('tunic_nursing', some(r, 0.3, 'veil'), feet(r, [30, 50, 20, 0])), col: { garment: cloth(r, 55, 5, 40), second: pickTone(r, UNDYED), third: pickTone(r, UNDYED), trim: r.pick(TRIMS) }, age: ro(r, 0.25, 0.42), speed: ro(r, 0.8, 1.1) }),
  worker: (r) => labourer(r, W(r, ['sweat', 'mud', 'none', 'grease'], [45, 25, 20, 10]), { garb: list('tunic_short', W(r, ['', 'cape', 'cape_up'], [89, 8, 3]), feet(r, [45, 40, 15, 0]), some(r, 0.15, 'knife'), some(r, 0.14, 'hat_straw')) }),
  slave: (r) => (r.chance(0.25) ? base(r, { garb: list('tunic_long', feet(r, [10, 50, 40, 0])), col: { garment: pickTone(r, UNDYED), trim: r.pick(TRIMS) }, deco: ornament(r, 1), girth: ro(r, 0.9, 1.02), dirt: ro(r, 0.05, 0.2), speed: ro(r, 1.1, 1.5) })
    : labourer(r, W(r, ['sweat', 'none', 'mud'], [40, 45, 15]), { garb: list('tunic_short', some(r, 0.1, 'cape'), feet(r, [70, 25, 5, 0])), col: { garment: pickTone(r, r.chance(0.3) ? DARKWOOL : COARSE), second: pickTone(r, DARKWOOL), third: pickTone(r, COARSE) }, deco: worn(r, W(r, ['sweat', 'none', 'mud'], [40, 45, 15]), 2), girth: ro(r, 0.88, 1.04), dirt: ro(r, 0.3, 0.8) })),
};
