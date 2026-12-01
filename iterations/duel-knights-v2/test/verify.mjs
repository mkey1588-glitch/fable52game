import { chromium } from '/Users/paulrock/Antigravity/fable52game/node_modules/playwright-core/index.mjs';

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = 'http://127.0.0.1:3502';
const SCRATCH = process.env.SHOT_DIR || '/tmp';

function assert(cond, msg) {
  if (!cond) throw new Error('ASSERTION FAILED: ' + msg);
}

const warnings = [];
const errors = [];
const pageErrors = [];
const local404 = [];
const externalReqs = [];

const browser = await chromium.launch({
  executablePath: CHROME_PATH,
  headless: true,
  args: [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--use-gl=angle',
    '--use-angle=metal',
    '--autoplay-policy=no-user-gesture-required',
  ],
});

const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
const page = await context.newPage();

page.on('console', msg => {
  if (msg.type() === 'warning') warnings.push(msg.text());
  if (msg.type() === 'error') errors.push(msg.text());
});
page.on('pageerror', err => pageErrors.push(String(err)));
page.on('request', req => {
  const u = req.url();
  if (!u.startsWith(BASE) && !u.startsWith('data:') && !u.startsWith('blob:')) externalReqs.push(u);
});
page.on('response', res => {
  if (res.status() >= 400) local404.push(`${res.status()} ${res.url()}`);
});

await page.goto(`${BASE}/?debug=1`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.__booted === true, { timeout: 15000 });
await page.waitForTimeout(300);

// 1. Measure FPS on live WebGL canvas
const fps = await page.evaluate(() => new Promise(resolve => {
  let n = 0;
  const t0 = performance.now();
  function tick() {
    n++;
    if (performance.now() - t0 >= 1000) resolve(Math.round(n * 1000 / (performance.now() - t0)));
    else requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}));
assert(fps >= 58, `FPS too low: ${fps}`);

// 2. Continuous 7-switch GPU memory leak check across all 3 arenas
const memSeq = ['starfall', 'wyrmfire', 'courtyard', 'starfall', 'wyrmfire', 'courtyard', 'starfall', 'courtyard'];
const memSamples = [];
for (const a of memSeq) {
  await page.click(`[data-arena="${a}"]`);
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  memSamples.push(await page.evaluate(() => ({ ...window.__duel.renderer.info.memory })));
}
const texFirstCourtyard = memSamples[2].textures;
const texLastCourtyard = memSamples[7].textures;
const geoFirstCourtyard = memSamples[2].geometries;
const geoLastCourtyard = memSamples[7].geometries;
assert(texLastCourtyard === texFirstCourtyard, `Texture leak across 7 switches: ${texFirstCourtyard} -> ${texLastCourtyard}`);
assert(geoLastCourtyard <= geoFirstCourtyard + 2, `Geometry leak across 7 switches: ${geoFirstCourtyard} -> ${geoLastCourtyard}`);

// 3. Real click ENTER THE RING into Single Duel (Ashen Courtyard) + HUD overlap check
await page.click('#modes button[data-m="duel"]');
await page.click('#begin');
await page.waitForTimeout(200);
await page.screenshot({ path: `${SCRATCH}/v3_combat_courtyard.png` });
const hudOverlap = await page.evaluate(() => {
  const tip = document.getElementById('parryTip').getBoundingClientRect();
  const lSide = document.querySelector('.side.l').getBoundingClientRect();
  const rSide = document.querySelector('.side.r').getBoundingClientRect();
  const overlap = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  return {
    tipVisible: tip.width > 0 && tip.height > 0,
    tipTop: Math.round(tip.top),
    lBottom: Math.round(lSide.bottom),
    overlapLeft: Math.round(overlap(tip, lSide)),
    overlapRight: Math.round(overlap(tip, rSide)),
  };
});
assert(hudOverlap.tipVisible, '#parryTip must be visible in Round I');
assert(hudOverlap.overlapLeft === 0 && hudOverlap.overlapRight === 0, `HUD overlap detected: ${JSON.stringify(hudOverlap)}`);

// 4. Logic Test: Varkos heavy gold flash -> 0ms & 60ms Space parry = 100% success
const parryResults = await page.evaluate(() => {
  const d = window.__duel;
  const runTrial = delaySec => {
    d.select('caldwin', 'varkos');
    d.game.startMatch();
    for (let i = 0; i < 200; i++) d.step(1 / 90);
    d.player.reset(d.player.pos.clone().set(0, 0, -0.9), 0);
    d.enemy.reset(d.enemy.pos.clone().set(0, 0, 0.9), Math.PI);
    d.inp.aim = 0;
    d.enemy.brain = { update() {}, notify() {}, reset() {} };
    d.enemy.intent.face = Math.PI;
    d.enemy.intent.heavy = true;
    let goldAt = -1, pressed = false, parried = false;
    for (let i = 0; i < 160; i++) {
      d.step(1 / 90);
      d.enemy.intent.heavy = false;
      const tipHot = document.getElementById('parryTip').classList.contains('hot');
      if (tipHot && goldAt < 0) goldAt = d.game.time;
      if (goldAt >= 0 && !pressed && d.game.time - goldAt >= delaySec - 1e-4) {
        pressed = true;
        d.inp.keys.Space = true;
        d.inp.blockPressed = true;
      }
      if (d.game.stats.parries[0] > 0) { parried = true; break; }
    }
    d.inp.keys.Space = false;
    d.inp.blockPressed = false;
    return { parried, goldFound: goldAt >= 0 };
  };
  return { t0: runTrial(0), t60: runTrial(0.06) };
});
assert(parryResults.t0.goldFound && parryResults.t0.parried, `Varkos 0ms parry failed: ${JSON.stringify(parryResults.t0)}`);
assert(parryResults.t60.goldFound && parryResults.t60.parried, `Varkos 60ms parry failed: ${JSON.stringify(parryResults.t60)}`);

// 5. Logic Test: Courtyard brazier burst preserves parried state & avoids double knockback
const hazardCheck = await page.evaluate(() => {
  const d = window.__duel;
  d.game.startMatch();
  for (let i = 0; i < 200; i++) d.step(1 / 90);
  d.enemy.brain = { update() {}, notify() {}, reset() {} };
  const b0 = d.arenaMech().braziers[0];
  d.enemy.pos.set(b0.x - 0.85, 0, b0.z);
  d.enemy.vel.set(0, 0, 0);
  d.enemy.stun('parried', 1.1);
  d.enemy._searCd = 0;
  d.step(1 / 90);
  const speed = Math.hypot(d.enemy.vel.x, d.enemy.vel.z);
  return { state: d.enemy.state, stDur: d.enemy.stDur, speed: +speed.toFixed(3), hp: d.enemy.hp };
});
assert(hazardCheck.state === 'parried', `Brazier overwrote parried state: ${JSON.stringify(hazardCheck)}`);
assert(hazardCheck.speed <= 2.5, `Brazier double knockback occurred: ${JSON.stringify(hazardCheck)}`);

// 6. Logic Test: roundEnd visibilitychange auto-pause + Snd.suspended
const roundEndVis = await page.evaluate(() => {
  const d = window.__duel;
  d.Snd.init();
  d.game.endRound(d.player);
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
  document.dispatchEvent(new Event('visibilitychange'));
  const paused = d.game.paused;
  const suspended = d.Snd.suspended;
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
  document.dispatchEvent(new Event('visibilitychange'));
  return { paused, suspended };
});
assert(roundEndVis.paused && roundEndVis.suspended, `roundEnd visibility pause/audio suspend failed: ${JSON.stringify(roundEndVis)}`);

// 7. Practice Yard: real UI bar click (no pointer lock!), 2 Light l2 chaining, Timing Bar, D-pad drill
await page.click('#quit');
await page.click('#modes button[data-m="practice"]');
await page.click('[data-arena="courtyard"]');
await page.click('#begin');
await page.waitForTimeout(200);
// Real click on #practiceBar button (proves pointer lock didn't trap cursor)
await page.click('#practiceBar button[data-drill="light"]');
await page.waitForTimeout(100);
const practiceRes = await page.evaluate(() => {
  const d = window.__duel;
  const atkIds = [];
  d.player.pos.set(0, 0, -1.0);
  d.enemy.pos.set(0, 0, 1.0);
  for (let i = 0; i < 600; i++) {
    d.step(1 / 90);
    if (d.enemy.state === 'attack' && d.enemy.atkId) atkIds.push(d.enemy.atkId);
    if (i === 25 && d.game.enemyTrack.active) {
      d.inp.keys.Space = true; d.inp.blockPressed = true;
    } else if (i === 27) {
      d.inp.keys.Space = false;
    }
  }
  const hasL2 = atkIds.includes('l2');
  // Test Pad D-pad drill switch
  const btns = Array.from({ length: 16 }, () => ({ pressed: false, value: 0 }));
  btns[15] = { pressed: true, value: 1 };
  d.Pad.setVirtual({ connected: true, axes: [0, 0, 0, 0], buttons: btns });
  return { hasL2, uniqueAtks: [...new Set(atkIds)], drillBeforePad: d.enemy.brain.drill };
});
await page.waitForTimeout(80);
const padDrillAfter = await page.evaluate(() => {
  const d = window.__duel;
  const dr = d.enemy.brain.drill;
  d.Pad.setVirtual(null);
  d.Pad.setKeyboard();
  return dr;
});
assert(practiceRes.hasL2, `PracticeBrain 2 Light failed to chain l2 in 600 substeps: ${JSON.stringify(practiceRes)}`);
assert(padDrillAfter === 'heavy', `Gamepad D-Pad failed to switch drill from light -> heavy: got ${padDrillAfter}`);
await page.screenshot({ path: `${SCRATCH}/v3_practice_bar.png` });

// 8. Logic Test: Gamepad hitStop latch + Pause B anti-bleed-through
const padCombatRes = await page.evaluate(() => {
  const d = window.__duel;
  d.resetPractice();
  d.FX.stop(0.12); // simulate hitStop freeze
  const btns = Array.from({ length: 16 }, () => ({ pressed: false, value: 0 }));
  btns[5] = { pressed: true, value: 1 }; // RB light
  d.Pad.setVirtual({ connected: true, axes: [0, 0, 0, 0], buttons: btns });
  return true;
});
await page.waitForTimeout(40);
await page.evaluate(() => {
  const btns = Array.from({ length: 16 }, () => ({ pressed: false, value: 0 }));
  window.__duel.Pad.setVirtual({ connected: true, axes: [0, 0, 0, 0], buttons: btns }); // released during hitStop
});
await page.waitForTimeout(220); // wait for hitStop to expire and physics step to consume latch
const hitStopAttacked = await page.evaluate(() => {
  const d = window.__duel;
  const ok = d.player.state === 'attack' || d.player.serial > 0;
  // Now test Pause B anti-bleed-through
  d.player.reset(d.player.pos.clone(), 0);
  const startBtns = Array.from({ length: 16 }, () => ({ pressed: false, value: 0 }));
  startBtns[9] = { pressed: true, value: 1 };
  d.Pad.setVirtual({ connected: true, axes: [0, 0, 0, 0], buttons: startBtns });
  return ok;
});
await page.waitForTimeout(80);
await page.evaluate(() => {
  const bBtns = Array.from({ length: 16 }, () => ({ pressed: false, value: 0 }));
  bBtns[1] = { pressed: true, value: 1 }; // B back out of pause
  window.__duel.Pad.setVirtual({ connected: true, axes: [0, 0, 0, 0], buttons: bBtns });
});
await page.waitForTimeout(80);
const pauseNoDodge = await page.evaluate(() => {
  const d = window.__duel;
  d.Pad.setVirtual(null);
  d.Pad.setKeyboard();
  return { paused: d.game.paused, state: d.player.state };
});
assert(hitStopAttacked, 'Gamepad button pressed during hitStop was dropped instead of latched');
assert(!pauseNoDodge.paused && pauseNoDodge.state !== 'dodge', `Pause B bled through into dodge: ${JSON.stringify(pauseNoDodge)}`);

// 9. Starfall Cloister: enemy in front of pillar -> Corvin spear hits (damaged=true, deflected=false) + camera behind player
await page.keyboard.press('KeyP');
await page.click('#quit');
await page.click('[data-arena="starfall"]');
await page.click('#begin');
await page.waitForTimeout(150);
const starfallCheck = await page.evaluate(() => {
  const d = window.__duel;
  d.select('corvin', 'caldwin');
  d.game.startMatch();
  d.setDrill('idle');
  const p0 = d.arenaMech().pillars[0];
  const dir = Math.atan2(p0.x, p0.z);
  const ux = Math.sin(dir), uz = Math.cos(dir);
  // Enemy at r=3.68m directly in front of pillar at r=4.55m; player at r=2.0m facing outward toward enemy & pillar
  d.player.reset(d.player.pos.clone().set(ux * 2.0, 0, uz * 2.0), dir);
  d.enemy.reset(d.enemy.pos.clone().set(ux * 3.68, 0, uz * 3.68), dir + Math.PI);
  d.inp.aim = dir;
  d.inp.light = true;
  const hpBefore = d.enemy.hp;
  let deflected = false;
  for (let i = 0; i < 45; i++) {
    d.step(1 / 90);
    d.inp.light = false;
    if (document.getElementById('callout').textContent.includes('Deflect') || d.player.state === 'clash') deflected = true;
  }
  const damaged = d.enemy.hp < hpBefore;

  // Test camera anchor when facing pillar at r=3.5m
  d.player.reset(d.player.pos.clone().set(ux * 3.5, 0, uz * 3.5), dir);
  d.inp.aim = dir;
  return { damaged, deflected, hpBefore, hpAfter: d.enemy.hp };
});
await page.waitForTimeout(200);
const camDot = await page.evaluate(() => {
  const d = window.__duel;
  const p = d.player;
  const dx = d.camera.position.x - p.pos.x, dz = d.camera.position.z - p.pos.z;
  return +(dx * Math.sin(p.yaw) + dz * Math.cos(p.yaw)).toFixed(3);
});
assert(starfallCheck.damaged && !starfallCheck.deflected, `Starfall pillar wrongly deflected spear hitting enemy in front: ${JSON.stringify(starfallCheck)}`);
assert(camDot < 0, `Starfall camera jumped in front of player: camDot=${camDot}`);

// 10. Wyrmfire Crucible real enter + eruption check
await page.keyboard.press('KeyP');
await page.click('#quit');
await page.click('[data-arena="wyrmfire"]');
await page.click('#begin');
await page.waitForTimeout(150);
const wyrmOk = await page.evaluate(() => {
  const d = window.__duel;
  d.setDrill('idle');
  const seen = new Set();
  for (let i = 0; i < 60; i++) { d.step(0.1); seen.add(d.arenaMech().phase); }
  return seen.has('warn') && seen.has('erupt');
});
assert(wyrmOk, 'Wyrmfire fissure failed to cycle warn -> erupt');

// 11. Security & Validation: validRun() duplicate/overflow boons + restNote XSS protection
const secCheck = await page.evaluate(() => {
  const d = window.__duel;
  const base = {
    p: 'caldwin', base: 'knight',
    seats: ['caldwin', 'varkos', 'ysolde', 'brann', 'oriel', 'corvin', null, 'sigrun'],
    boss: false, defending: false, round: 1, w: [[0, 3, 4, 7], [], []], done: null,
    armor: 80, sharpened: false, bonusHp: 0, campPending: true,
    boons: ['keen_eye', 'keen_eye'],
    offer: ['blood_tithe', 'second_wind', 'iron_bulwark'],
    restNote: '',
  };
  const dupRejected = !d.validRun(structuredClone(base));
  base.boons = ['keen_eye', 'blood_tithe', 'second_wind', 'iron_bulwark'];
  const over4Rejected = !d.validRun(structuredClone(base));
  base.boons = ['keen_eye'];
  base.restNote = '<img src=x onerror="window.__xssTriggered=1">';
  const cleanValid = d.validRun(base);
  d.renderRestCamp(base);
  const campEl = document.getElementById('restCamp');
  return {
    dupRejected,
    over4Rejected,
    cleanValid,
    xssTriggered: !!window.__xssTriggered,
    imgCount: campEl.querySelectorAll('img').length,
    subText: campEl.querySelector('.rest-sub')?.textContent || '',
  };
});
assert(secCheck.dupRejected && secCheck.over4Rejected && secCheck.cleanValid, `validRun validation failed: ${JSON.stringify(secCheck)}`);
assert(!secCheck.xssTriggered && secCheck.imgCount === 0 && secCheck.subText.includes('<img'), `XSS guard failed: ${JSON.stringify(secCheck)}`);

// 12. Bilingual EN <-> 中文 switch + The Lists Strategic Camp & Rival Affixes
await page.keyboard.press('KeyP');
await page.click('#quit');
await page.click('#langBtn'); // switch to Simplified Chinese
await page.waitForTimeout(150);
await page.screenshot({ path: `${SCRATCH}/v3_title_zh.png` });
const zhTitleCheck = await page.evaluate(() => ({
  lang: document.documentElement.lang,
  heading: document.getElementById('titleHeading').textContent,
  beginText: document.getElementById('begin').textContent,
  overflow: document.documentElement.scrollWidth > window.innerWidth,
}));
assert(zhTitleCheck.lang === 'zh-CN' && zhTitleCheck.heading === '骑士决斗' && !zhTitleCheck.overflow, `Chinese title check failed: ${JSON.stringify(zhTitleCheck)}`);

await page.click('#modes button[data-m="lists"]');
await page.click('#begin');
await page.waitForTimeout(150);
await page.locator('#restCamp .boon-card').nth(0).click();
await page.click('#listsGo');
await page.waitForTimeout(150);
await page.evaluate(() => {
  const d = window.__duel;
  d.game.score = [2, 0];
  d.game.endRound(d.player);
  for (let i = 0; i < 46; i++) d.step(0.1);
});
await page.click('#onward');
await page.waitForTimeout(200);
await page.screenshot({ path: `${SCRATCH}/v3_lists_camp_zh.png` });
const listsCampRes = await page.evaluate(() => {
  const d = window.__duel;
  const r = d.run;
  const campCards = document.querySelectorAll('#restCamp .camp-card').length;
  const boonCards = document.querySelectorAll('#restCamp .boon-card').length;
  const overflowY = document.getElementById('lists').scrollHeight > window.innerHeight + 2;
  return { armor: r.armor, campPending: r.campPending, campCards, boonCards, sfAffixes: r.affixes[1], fnAffixes: r.affixes[2], overflowY };
});
assert(listsCampRes.campPending && listsCampRes.campCards === 3 && listsCampRes.boonCards === 3 && listsCampRes.armor < 100, `Lists camp state invalid: ${JSON.stringify(listsCampRes)}`);
assert(listsCampRes.sfAffixes.length === 1 && listsCampRes.fnAffixes.length === 2, `Rival affixes missing: ${JSON.stringify(listsCampRes)}`);

// Pick Whetstone (+15% dmg) and enter Semi-final to verify Rival Affix pill & honed pill in combat HUD
await page.click('#restCamp .camp-card[data-camp="whetstone"]');
await page.click('#listsGo');
await page.waitForTimeout(150);
const sfHud = await page.evaluate(() => ({
  boonPills: Array.from(document.querySelectorAll('#boonPills .boon-pill')).map(e => e.textContent),
  affixPills: Array.from(document.querySelectorAll('#eAffixPills .boon-pill')).map(e => e.textContent),
}));
assert(sfHud.boonPills.some(x => x.includes('15%')) && sfHud.affixPills.length === 1, `Semi-final HUD pills failed: ${JSON.stringify(sfHud)}`);

await browser.close();

assert(errors.length === 0, `Console errors: ${JSON.stringify(errors)}`);
assert(warnings.length === 0, `Console warnings: ${JSON.stringify(warnings)}`);
assert(pageErrors.length === 0, `Page errors: ${JSON.stringify(pageErrors)}`);
assert(local404.length === 0, `404s: ${JSON.stringify(local404)}`);
assert(externalReqs.length === 0, `External requests detected: ${JSON.stringify(externalReqs)}`);

console.log(JSON.stringify({
  status: 'ALL_PASSED',
  fps,
  errors: errors.length,
  warnings: warnings.length,
  pageErrors: pageErrors.length,
  local404: local404.length,
  externalReqs: externalReqs.length,
  memFirstCourtyard: memSamples[2],
  memLastCourtyard: memSamples[7],
  hudOverlap,
  parryResults,
  hazardCheck,
  roundEndVis,
  practiceRes: { ...practiceRes, padDrillAfter },
  hitStopAttacked,
  pauseNoDodge,
  starfallCheck: { ...starfallCheck, camDot },
  wyrmOk,
  secCheck: { dupRejected: secCheck.dupRejected, over4Rejected: secCheck.over4Rejected, xssTriggered: secCheck.xssTriggered },
  zhTitleCheck,
  listsCampRes,
  sfHud,
}, null, 2));
