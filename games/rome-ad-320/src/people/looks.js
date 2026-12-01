// Who people are: sex, age, build, pace, dress and dye, chosen from what the evidence for Rome in AD 320 allows.
// The garments are the parts of garb/ (names at the top of garb/index.js); what each kind of person wears is in
// garb/outfits.js and garb/outfits2.js; colours in garb/palette.js.
//   makeLook(rng, kind, opts) -> look     kind: one of KINDS (or nothing: a passer-by drawn from the street mix);
//                                         'charioteer_blue' | '_green' | '_red' | '_white' or opts.faction picks the faction
//   look = { kind, sex 'm'|'f', age 0..1, s (stature, 1 = 1.72 m), girth, headK, speed (m/s), stoop, variant (0..2, for older code),
//            tints [skin, garment, second, hair, leather], parts [names], colors {...}, traits { age, deco, grey, seed, sex, dirt } }
//   girth and headK are meant for the pose (gait.pose.girth, gait.pose.headK), s for the Gait, stoop for gait.stoop.
// Body parts are the fixed names of docs/PEOPLE.md where they are defined, else the placeholder head and hair of
// parts_basic.js and the envelope stand-ins of garb/standin.js.
import { hasPart, partNames, partDef } from './parts.js';
import { RNG } from '../core/util.js';
import './garb/index.js';
import { KIND } from './garb/outfits.js';
import './garb/outfits2.js';
import { decoCode } from './garb/deco_glsl.js';
import { SKIN, HAIR, GREY, EYES, LEATHER, UNDYED, COARSE, DARKWOOL, TRIMS, STRAW, LEAF, pickTone, tone, hashOf } from './garb/palette.js';

export const KINDS = Object.keys(KIND);
// passers-by in an ordinary street, by weight
const STREET = [['man', 22], ['woman', 16], ['worker', 12], ['slave', 9], ['boy', 4], ['girl', 4], ['elder', 6], ['porter', 5], ['matron', 3], ['soldier', 3], ['official', 2], ['muleteer', 2],
  ['beggar', 2], ['baker', 1.5], ['smith', 1.5], ['attendant', 1.5], ['widow', 1.2], ['mother', 1], ['fuller', 1], ['boatman', 1], ['cleric', 1], ['senator', 0.6], ['vigil', 0.5], ['priest', 0.3]];
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const numbered = (prefix) => { const o = []; for (let i = 1; i < 40 && hasPart(prefix + i); i++) o.push(prefix + i); return o; };
const named = (prefix) => partNames().filter((n) => n.startsWith(prefix));
const prefer = (r, names, re, p) => { const some = names.filter((n) => re.test(n)); return some.length && r.chance(p) ? r.pick(some) : r.pick(names); };
const own = (name, standin) => (hasPart(name) ? name : standin);

// The body under the clothes: head and hair by sex and age, a beard for some men, trunk and limbs.
function body(r, sex, age, garb, beardP) {
  const f = sex === 'f' ? 'f' : 'm', heads = numbered('head_' + f), parts = [heads.length ? r.pick(heads) : 'b_head'];
  if (heads.length && hasPart('neck')) parts.push('neck');
  if (!garb.some((n) => { const d = partDef(n); return d && d.covers.includes('hair'); })) {
    const hairs = named('hair_' + f + '_');
    parts.push(!hairs.length ? 'b_hair' : age > 0.75 && f === 'm' ? prefer(r, hairs, /bald|thin|reced|old|tonsure/, 0.6) : age < 0.22 ? prefer(r, hairs, /child|boy|girl|short|crop|loose|plait/, 0.7) : prefer(r, hairs.filter((n) => !/bald|old/.test(n)).concat(hairs.slice(0, 1)), /./, 1));
  }
  const beards = f === 'm' && age > 0.25 ? named('beard_') : [];
  if (beards.length && r.chance(beardP)) parts.push(r.pick(beards));
  parts.push(own('torso_' + f, 'x_torso_' + f), own('uarms', 'x_uarms'), own('farms', 'x_farms'), own('hands', 'x_hands'), own('thighs_' + f, 'x_thighs_' + f), own('shins', 'x_shins'), own('feet', 'x_feet'));
  return parts;
}
const OVER = /^(paenula|birrus|cape|sagum|chlamys|toga)/;
const variantOf = (sex, garb) => (sex === 'f' && garb.some((n) => /^(tunic_f|dalmatic_f|tunic_nursing)$/.test(n)) ? 1 : garb.some((n) => OVER.test(n)) ? 2 : 0);

export function makeLook(r, kind, opts) {
  let faction; if (kind && kind.startsWith('charioteer_')) { faction = kind.slice(11); kind = 'charioteer'; }
  if (!KIND[kind]) kind = kind ? 'man' : r.weighted(STREET.map((k) => k[0]), STREET.map((k) => k[1]));
  const o = KIND[kind](r, { faction, ...opts }), age = o.age, garb = o.garb, has = (n) => garb.includes(n);
  const skin = r.pick(SKIN), grey = clamp01((age - 0.55) / 0.3 + r.range(-0.3, 0.2)), hair = grey > 0.8 ? r.pick(GREY) : pickTone(r, HAIR, 0.04), leather = o.col.leather ?? r.pick(LEATHER);
  const colors = { skin, garment: o.col.garment ?? pickTone(r, UNDYED), second: o.col.second ?? pickTone(r, DARKWOOL), hair, leather, trim: o.col.trim ?? r.pick(TRIMS), eye: r.pick(EYES), metal: o.col.metal ?? 0xb07a3a,
    third: has('hat_straw') ? pickTone(r, STRAW) : has('wreath') ? pickTone(r, LEAF) : o.col.third ?? pickTone(r, COARSE), lips: tone(((skin >> 1) & 0x7f7f7f) + 0x4a2420, 1) };
  const look = { kind, sex: o.sex, age, variant: variantOf(o.sex, garb), s: o.s, girth: o.girth, headK: o.headK ?? (o.sex === 'f' ? 0.985 : 1), speed: o.speed, stoop: o.stoop,
    tints: [skin, colors.garment, colors.second, hair, leather], parts: body(r, o.sex, age, garb, o.beard).concat(garb), colors,
    traits: { age, deco: o.deco / 255, grey, seed: r.f(), sex: o.sex === 'f' ? 1 : 0, dirt: o.dirt } };
  Object.defineProperty(look.tints, 'look', { value: look });          // older code hands on only the tints: let them lead back to the whole look
  return look;
}
// Dress for the three first-generation variants: short belted tunic; long gown with mantle; tunic under a cloak.
const OUTFIT = [['tunic_knee', 'sandals'], ['tunic_f', 'palla_veil', 'shoes'], ['tunic_long', 'paenula', 'shoes']];
// Complete a look for the figure system. Accepts a finished look (returned as it is), a look with its own parts, and
// the hand-made { variant, s, tints: [skin, garment, second, hair, leather], kind } of older code.
export function finishLook(look, r) {
  if (look.parts && look.colors && look.traits) return look;
  if (look.tints && look.tints.look && !look.parts) return look.tints.look;
  const t = look.tints || [0xc4946c, 0xd8ccb2, 0x8a7a66, 0x2a1d14, 0x4a3424], k = look.kind, v = look.variant || 0, rr = r || new RNG(hashOf([v, ...t])), f = rr.f();
  const sex = v === 1 || k === 'woman' ? 'f' : 'm', age = k === 'child' ? 0.12 : k === 'elder' ? 0.9 : 0.35 + f * 0.25;
  if (!look.parts) look.parts = body(rr, sex, age, OUTFIT[v], 0.2).concat(OUTFIT[v]);
  look.colors = look.colors || { skin: t[0], garment: t[1], second: t[2], hair: t[3], leather: t[4], trim: k === 'official' ? 0x4a1a3c : TRIMS[Math.floor(f * TRIMS.length) % TRIMS.length], eye: EYES[Math.floor(f * EYES.length) % EYES.length], third: COARSE[Math.floor(f * COARSE.length) % COARSE.length] };
  look.traits = look.traits || { age, deco: (k === 'official' ? decoCode({ clavi: 2, orb: 1, bands: 1, rich: true }) : f > 0.6 ? decoCode({ clavi: 1 }) : 0) / 255, grey: k === 'elder' ? 0.9 : 0, seed: f, sex: sex === 'f' ? 1 : 0, dirt: 0.15 + 0.3 * f };
  return look;
}
// The three first-generation dress variants (kept for older code).
export const VARIANTS = [{ hem: 0.5, sleeves: 'short' }, { hem: 0.14, sleeves: 'long', veil: true }, { hem: 0.46, sleeves: 'long', cloak: true }];
