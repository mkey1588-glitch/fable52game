// The animals of the city: every kind's measurements, its solved skeleton spec, and its body as a figure part
// ('q_<kind>': coat, head, hooves, mane and tail in one part, at three levels of detail).
import { definePart } from '../parts.js';
import { makeSpec } from './qskel.js';
import { buildBody } from './qbody.js';
import { headDetail } from './qhead.js';
import { hair } from './qhair.js';
import { Q } from './qskel.js';
import { surfAt } from './qhead.js';
import { tackParts } from './qtack.js';
import { packPart } from './qpack.js';
import { HORSE, MULE, DONKEY } from './sp_equid.js';
import { OX } from './sp_ox.js';
import { DOG, MASTIFF } from './sp_dog.js';
import { GOAT, SHEEP, PIG } from './sp_small.js';

export const KINDS = {};
export function addKind(def) {
  const spec = makeSpec(def); KINDS[def.name] = { def, spec, part: 'q_' + def.name }; spec.attach = attachPoints(def);
  definePart('q_' + def.name, { slot: 'body', build(lod) { const g = buildBody(def, spec, lod); headDetail(g, def, spec, lod); hair(g, def, spec, lod); return g.normals().finish(); } });
  // tack: 'q_<kind>_halter' | '_bridle' | '_nosebag' | '_harness' | '_collar' | '_pack0' (panniers) | '_pack1' (amphorae) | '_pack2' (sacks)
  const T = tackParts(def), big = def.h > 0.9, dog = !!def.paw;
  for (const k in T) if (k === 'collar' ? dog : big) definePart('q_' + def.name + '_' + k, { slot: 'gear', build: T[k] });
  if (big) for (let i = 0; i < 3; i++) definePart('q_' + def.name + '_pack' + i, { slot: 'gear', build: packPart(def, i) });
}
for (const d of [HORSE, MULE, DONKEY, OX, DOG, MASTIFF, GOAT, SHEEP, PIG]) addKind(d);
// Where things are fastened, in the rest pose: name -> [bone, x, y, z] (beasts.js turns them into world points every frame).
function attachPoints(def) {
  const R = def.body, n = R.length, by = (f) => R.findIndex(f), wi = R.reduce((b, r, i) => ((r[6] || 0) > (R[b][6] || 0) ? i : b), 0), cn = by((r) => r[5] === 'CN'), lo = by((r) => r[5] === 'L'), m = def.mouth;
  const side = surfAt(def, (R[wi][0] + R[wi][2]) / 2, R[wi][1], wi - 0.5, wi + 0.5).p, bit = surfAt(def, m[0], m[1]).p, k = def.h / 1.4;
  return { withers: [Q.CHEST, 0, R[wi][0], R[wi][1]], back: [Q.LOIN, 0, R[lo][0], R[lo][1]], yoke: [Q.CHEST, 0, R[cn][0] + 0.01 * k, R[cn][1] - 0.05 * k], breast: [Q.CHEST, 0, R[cn][2], R[cn][3]],
    girthL: [Q.CHEST, side[0], side[1], side[2]], girthR: [Q.CHEST, -side[0], side[1], side[2]], croup: [Q.PELVIS, 0, R[3][0], R[3][1]], poll: [Q.HEAD, 0, R[def.headFrom][0], R[def.headFrom][1]],
    bit: [Q.HEAD, 0, m[0], m[1]], bitL: [Q.HEAD, bit[0], m[0], m[1]], bitR: [Q.HEAD, -bit[0], m[0], m[1]], chin: [Q.HEAD, 0, R[n - 4][2] - 0.01 * k, R[n - 4][3]], nose: [Q.HEAD, 0, (R[n - 2][0] + R[n - 2][2]) / 2, R[n - 1][1]] };
}
