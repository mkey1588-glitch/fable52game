import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import { DICT } from '../js/i18n.js';
import { VALID_ICONS, icon, safeIconName } from '../js/icons.js';
import {
  birth,
  cleanBedding,
  createTunnelCurve,
  cycleHabitatTheme,
  recommendPairing,
  seedInitialActions,
  spawnTreat,
  step,
  tunnelPoint
} from '../js/sim.js';
import {
  COATS,
  HABITAT_THEMES,
  MAX_PENDING_SECONDS,
  initialState,
  parseAndMigrateSnapshot,
  saveColony
} from '../js/state.js';

// Mock minimal localStorage for Node execution
const memStorage = new Map();
globalThis.localStorage = {
  getItem: (k) => memStorage.get(k) ?? null,
  setItem: (k, v) => memStorage.set(k, String(v)),
  removeItem: (k) => memStorage.delete(k)
};

// 1. Snapshot XSS & malformed payload sanitization
{
  const base = initialState();
  const xssSnapshot = {
    format: 'burrow-hamster-colony-snapshot',
    version: 2,
    state: {
      ...base,
      pending: 999999,
      events: [
        { t: 12, kind: 'care', icon: 'x"/><img src=x onerror=alert(1)>', text: '<script>alert(1)</script>' },
        null,
        42,
        { t: 15, kind: 'bogus', icon: 'seed', key: 'event.playerSeed', params: { badKey: { nested: 1 } } }
      ],
      milestones: [null, { t: 5, kind: 'life', icon: 'evil"quote', text: 'Safe milestone' }],
      hist: [null, 'bad', [1, 2], [1, NaN, 3], [6, 2, 1]]
    }
  };

  const res = parseAndMigrateSnapshot(JSON.stringify(xssSnapshot));
  assert.equal(res.ok, true, 'Malformed/XSS snapshot should sanitize cleanly without crashing');
  const s = res.state;
  assert.equal(s.pending, MAX_PENDING_SECONDS, 'pending must clamp <= 600s');
  assert.equal(s.events.length, 2, 'null/primitive event entries must be dropped');
  assert.ok(VALID_ICONS.has(s.events[0].icon), 'malicious icon must fall back to whitelist');
  assert.equal(s.events[0].icon, 'paw');
  assert.equal(s.events[1].kind, 'activity', 'invalid event kind must normalize to activity');
  assert.equal(s.milestones.length, 1);
  assert.equal(s.milestones[0].icon, 'paw');
  assert.deepEqual(s.hist, [[6, 2, 1]], 'only valid 3-finite-number hist tuples should remain');

  const safeSvg = icon('x"/><img src=x onerror=alert(1)>');
  assert.equal(safeSvg.includes('#ic-paw'), true);
  assert.equal(safeSvg.includes('<img'), false);
  assert.equal(safeIconName('not-real', 'paw'), 'paw');

  assert.equal(parseAndMigrateSnapshot('').ok, false);
  assert.equal(parseAndMigrateSnapshot('{broken').ok, false);
  assert.equal(parseAndMigrateSnapshot(JSON.stringify({ residents: null })).ok, false);
}

// 2. Tunnel curve alignment: sim.tunnelPoint(u) vs THREE.QuadraticBezierCurve3.getPoint(u)
{
  const curve = createTunnelCurve(THREE);
  for (const u of [0, 0.25, 0.5, 0.75, 1]) {
    const a = tunnelPoint(u);
    const b = curve.getPoint(u);
    const diff = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
    assert.ok(diff < 1e-4, `Tunnel deviation at u=${u} too large: ${diff}`);
  }
}

// 3. spawnTreat does not interrupt wheel runner; natural death unbinds partner & treat claim
{
  const s = initialState();
  seedInitialActions(s);
  const wheelRunner = s.residents.find((h) => h.action === 'wheel' && h.phase === 'active');
  assert.ok(wheelRunner, 'expected an active wheel runner');

  const { treat, responder } = spawnTreat(s, 'seed', wheelRunner.x + 0.5, wheelRunner.z + 1.0);
  assert.equal(wheelRunner.action, 'wheel', 'wheel runner must not be interrupted mid-wheel');
  assert.notEqual(responder?.id, wheelRunner.id, 'responder must not be the active wheel runner');
  assert.ok(treat.id > 0);

  // Test death unbinding partner and treat claim
  const dying = s.residents[0];
  const partner = s.residents[1];
  dying.action = 'social';
  dying.phase = 'active';
  dying.partner = partner.id;
  partner.action = 'social';
  partner.phase = 'waiting';
  partner.partner = dying.id;
  partner.timer = 21;

  const claimedTreat = { id: 99, kind: 'berry', x: 0, z: 0, createdAt: s.t, claimedBy: dying.id };
  s.treats.push(claimedTreat);
  dying.targetTreatId = 99;
  dying.born = s.t - (dying.life + 1) * 140;

  step(s, 0.05);
  assert.equal(s.residents.some((r) => r.id === dying.id), false, 'dying hamster should be removed');
  assert.equal(partner.partner, null, 'partner must be unbound on death');
  assert.notEqual(partner.action, 'social', 'partner must not stay stuck waiting on deceased partner');
  assert.equal(claimedTreat.claimedBy, null, 'treat claim must be released on death');
}

// 4. cleanBedding() skips when >= 99% clean & no soiled spots
{
  const s = initialState();
  const dirtyRes = cleanBedding(s);
  assert.equal(dirtyRes.skipped, false);
  assert.equal(s.cleanliness, 100);
  assert.equal(s.soiledSpots.length, 0);

  const prevEvents = s.events.length;
  const prevJoy = s.residents[0].needs.joy;
  const cleanRes = cleanBedding(s);
  assert.equal(cleanRes.skipped, true, '100% clean bedding must skip cleaning');
  assert.equal(s.events.length, prevEvents, '100% clean bedding must not spam journal events');
  assert.equal(s.residents[0].needs.joy, prevJoy, '100% clean bedding must not farm joy');
}

// 5. pendingSeconds cap <= 600s
{
  const s = initialState();
  saveColony(s, 99999);
  assert.ok(s.pending <= 600, 'saveColony must cap pending <= 600');
}

// 6. Bilingual i18n dictionary key alignment (100%)
{
  const zhKeys = Object.keys(DICT.zh).sort();
  const enKeys = Object.keys(DICT.en).sort();
  const missingInEn = zhKeys.filter((k) => !Object.prototype.hasOwnProperty.call(DICT.en, k));
  const missingInZh = enKeys.filter((k) => !Object.prototype.hasOwnProperty.call(DICT.zh, k));
  assert.deepEqual(missingInEn, [], `Keys missing in DICT.en: ${missingInEn.join(', ')}`);
  assert.deepEqual(missingInZh, [], `Keys missing in DICT.zh: ${missingInZh.join(', ')}`);
}

// 7. V3 Almanac (10 coats incl. 2 rare), Guided Pairing & 3 Habitat Themes
{
  assert.equal(COATS.length, 10, 'COATS must include 8 standard + 2 rare coats');
  assert.equal(COATS.filter((c) => c.rare).length, 2, 'exactly 2 rare coats');
  assert.deepEqual(Object.keys(HABITAT_THEMES).sort(), ['sakura', 'sunflower', 'winter']);

  const s = initialState();
  const pA = s.residents[0];
  const pB = s.residents[1];
  const pairRes = recommendPairing(s, pA.id, pB.id);
  assert.equal(pairRes.ok, true);
  assert.ok(s.pairBoost && s.pairBoost.idA === pA.id && s.pairBoost.idB === pB.id);

  const child = birth(s);
  assert.ok(child, 'guided birth should produce a child');
  assert.equal(s.pairBoost, null, 'pairBoost should be consumed upon birth');
  assert.equal(s.coatAlmanac[child.coat].unlocked, true, 'child coat should unlock in almanac');

  const t1 = cycleHabitatTheme(s);
  const t2 = cycleHabitatTheme(s);
  const t3 = cycleHabitatTheme(s);
  assert.deepEqual([t1, t2, t3], ['sakura', 'winter', 'sunflower']);
}

console.log('ALL VERIFY.MJS ASSERTIONS PASSED (7/7 SUITES)');
