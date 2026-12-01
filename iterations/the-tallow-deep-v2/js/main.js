/* =====================================================================
   THE TALLOW DEEP V2 — MAIN ENTRY & GAME LIFECYCLE
   Fixed-timestep 60Hz physics accumulator, visibilitychange auto-pause,
   pointerlockerror fallback wiring, Floor 1 onboarding, spatial stair
   cold-draft cues, Daily Descent seeded runs, and debug inspection hook.
   ===================================================================== */
import {
  CELL, TAU, FINAL_FLOOR, FIXED_DT, clamp, lerp, smooth, damp,
  hashStr, RNG, FX, rnd, M4, Store, SETTINGS, Input, Touch, actKey, kb, $, fatal
} from './core.js';
import { G, Svc, Bus } from './bus.js';
import { SPR, buildTextures } from './textures.js';
import { MAXO, R } from './renderer.js';
import { ZONES, FLOORS, Gen, mkLight, buildLevelMesh } from './level.js';
import { RIGS, buildRigs, buildInteractModels, buildItemModels, buildWeaponModels } from './models.js';
import { ITEMS, CLASSES, DIFFS, STARTER_RELICS, dailySeed, parseCustomSeed, endlessModifier } from './data.js';
import { t, locFloor, locItem, locCaption, setLang, getLang } from './i18n.js';
import {
  tmpM, buildNav, Parts, rebuildDecals, Door, StairGate, Pickup, Chest,
  Corpse, Brazier, Shrine, Merchant, Trap, NotePickup, updateAreas, gatherLights,
  drawStaticFlames, updateLights
} from './world.js';
import { Player } from './player.js';
import { Enemy, Boss, spawnPhantom } from './enemies.js';
import { Sfx, CAPTIONS, Amb, Music } from './audio.js';
import { Meta } from './meta.js';
import { UI } from './ui.js';

// V3: Pre-allocated scratch matrix for title figure (zero per-frame GC allocation)
const _titleRoot = M4.create();

function safeEach(list, fn, onErr) {
  for (let i = 0; i < list.length; i++) {
    const e = list[i];
    try { fn(e); } catch (err) { console.error('entity fault', err); try { onErr(e); } catch (e2) { } }
  }
}

export const Game = {
  state: 'boot',
  fixedStep: true,
  FIXED_DT,
  physAccum: 0,
  physAlpha: 1,
  physicsSteps: 0,
  hitstopT: 0,
  titleT: 0,
  fps: 60, fpsAcc: 0, fpsN: 0, lastT: 0,
  dirT: 30, whisperT: 12, phantomT: 25, ambT: 8, heartT: 0, exploreT: 0, stairSndT: 3,
  occ: [],
  timers: [],

  // V2.1: Cancelable game-clock managed timers (paused automatically when tab hidden / paused)
  addTimer(sec, fn, mode = 'any') {
    const item = { rem: Math.max(0, sec), fn, mode, dead: false };
    this.timers.push(item);
    return item;
  },
  clearTimers(mode = null) {
    if (!mode) { this.timers.length = 0; return; }
    for (let i = this.timers.length - 1; i >= 0; i--) {
      if (this.timers[i].mode === mode) this.timers.splice(i, 1);
    }
  },
  tickTimers(dt) {
    if (!this.timers.length || document.hidden) return;
    let w = 0;
    for (let i = 0; i < this.timers.length; i++) {
      const tm = this.timers[i];
      if (tm.dead) continue;
      if (tm.mode === 'play' && this.state !== 'play') { this.timers[w++] = tm; continue; }
      tm.rem -= dt;
      if (tm.rem <= 0) {
        tm.dead = true;
        try { tm.fn(); } catch (e) { console.error('timer fault', e); }
      } else {
        this.timers[w++] = tm;
      }
    }
    this.timers.length = w;
  },

  async boot() {
    const canvas = $('gl');
    const msg = (txt, p) => { $('load-msg').textContent = txt; if (p != null) $('load-fill').style.width = (p * 100).toFixed(0) + '%'; };
    try {
      R.onContextLost = () => this.onContextLost();
      if (!R.init(canvas)) { fatal(t('errNoWebGL'), t('errNoWebGLDetail')); return; }
    } catch (e) { fatal(t('errInitFail'), String(e && e.message || e)); return; }

    Meta.load();
    Input.isPlaying = () => this.state === 'play' && !this.dying;
    Input.onPointerUnlock = () => this.onPointerUnlock();
    Input.onPointerLockError = () => { UI.updateLockHint(true); };
    Input.onGamepadDisconnect = () => { if (this.state === 'play') this.pause(); };
    Input.init(canvas);
    Touch.init();
    UI.init();
    document.documentElement.style.setProperty('--ui-scale', SETTINGS.uiScale);
    // V2.1: Honor persisted showFps setting immediately on boot
    $('fps').classList.toggle('hidden', !SETTINGS.showFps);

    msg(t('loadingInitial'), 0.05); await new Promise(r => setTimeout(r, 20));
    await buildTextures(p => {
      const steps = t('loadingSteps');
      msg(steps[Math.floor(p * steps.length) % steps.length], 0.05 + p * 0.7);
    }, R);
    msg(t('loadingShapes'), 0.8); await new Promise(r => setTimeout(r, 10));
    buildInteractModels(); buildRigs(); buildItemModels(); buildWeaponModels();
    msg(t('loadingFirstCandle'), 0.95); await new Promise(r => setTimeout(r, 10));
    R.resize(); addEventListener('resize', () => R.resize());

    // P0 + V2.1: Complete visibilitychange + blur state reset, auto-pause & audio suspension
    const onHidden = () => {
      this.physAccum = 0;
      this.lastT = 0;
      Input.resetAll();
      Touch.reset();
      if (this.state === 'play' && !this.dying) this.pause('tab');
      if (Sfx.ctx && Sfx.ctx.state === 'running') Sfx.ctx.suspend().catch(() => { });
    };
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) onHidden();
      else {
        this.lastT = performance.now();
        if (Sfx.ctx && Sfx.ctx.state === 'suspended') Sfx.ctx.resume().catch(() => { });
      }
    });
    addEventListener('blur', () => {
      Input.resetAll();
      Touch.reset();
    });

    this.loadTitleScene();
    $('load-fill').style.width = '100%'; msg('');

    // V3: Semantic <button> entry on #scr-loading for full keyboard/accessibility/automation support
    const el = $('scr-loading');
    el.insertAdjacentHTML('beforeend',
      `<button type="button" id="press-any" class="btn" style="position:static;margin-top:28px">${t('pressAny')}</button>
       <p id="epilepsy-warn" class="small dim" style="max-width:520px;text-align:center;margin-top:26px;font-style:italic;line-height:1.5">${t('epilepsyWarn')}</p>`);

    let entered = false;
    const go = (ev) => {
      if (entered) return;
      // Allow clicking the top-right language pill without dismissing loading gate prematurely
      if (ev && ev.target && ev.target.closest && ev.target.closest('#lang-switch')) return;
      entered = true;
      removeEventListener('keydown', go); removeEventListener('pointerdown', go);
      Sfx.init();
      this.toTitle();
    };
    const paBtn = $('press-any');
    if (paBtn) paBtn.onclick = go;
    canvas.addEventListener('click', () => {
      if (this.state === 'play' && !Input.locked && !Input.lastDragWasLook) {
        Input.lock(canvas);
      }
    });
    addEventListener('keydown', go);
    addEventListener('pointerdown', go);

    this.state = 'title';
    requestAnimationFrame(tt => { this.lastT = tt; this.renderOnly = true; this.frame(tt); });
  },

  loadTitleScene() {
    this.disposeLevel();
    const L = Gen.titleLevel(); G.L = L; G.run = { floor: 1, diff: DIFFS.standard, stats: {} };
    G.enemies = []; G.ents = []; G.parts = []; G.projs = []; G.areas = []; G.dynLights = []; G.decals = []; G.phantoms = []; G.boss = null; G.hunter = null;
    buildLevelMesh(L); R.setGrid(L.light, L.W, L.H);
    this.titleFig = { x: 6 * CELL, z: 3.4 * CELL, t: 0, show: 0 }; this.titleT = 0;
    Parts.list.length = 0;
  },

  disposeLevel() {
    if (G.L && G.L.chunks) for (const m of G.L.chunks) m.dispose();
    if (G.decalMesh) { G.decalMesh.dispose(); G.decalMesh = null; }
  },

  toTitle(silent) {
    this.clearTimers();
    this.dying = false;
    Input.unlock(); UI.showHud(false); $('fader').classList.remove('on');
    R.post.fade = 0; R.post.insane = 0; R.post.lowhp = 0; R.post.flash = 0; R.post.desat = 0; R.post.dmg = 0;
    if (this.state !== 'title' || !G.L || G.L.rooms[0].type !== 'title') this.loadTitleScene();
    this.state = 'title'; G.P = null; this.physAccum = 0;
    Amb.setZone(0); Music.setMode('title'); Amb.duck(0.5, 1);
    if (!silent) UI.title();
  },

  /* ---------------- runs ---------------- */
  newRun(cls, diffId, daily, startRelic = null, customSeedRaw = null) {
    const ds = daily ? dailySeed() : null;
    const cs = !daily && customSeedRaw ? parseCustomSeed(customSeedRaw) : null;
    const seed = ds ? ds.seed : cs ? cs.seed : (Math.random() * 4294967295) >>> 0;
    const chosenRelic = startRelic && STARTER_RELICS.includes(startRelic) ? startRelic : STARTER_RELICS[0];
    const omenId = ds ? ds.omen.id : (cs && cs.omen ? cs.omen.id : null);
    const startRng = (ds || cs) ? new RNG(hashStr(`start:${seed}`)) : null;
    const run = {
      v: 3, seed,
      seedLabel: ds ? `${ds.label} ${ds.code}` : cs ? cs.label : seed.toString(36).toUpperCase(),
      daily: !!daily, customSeed: !!cs, dailyLabel: ds ? ds.label : null, omenId, startRelic: chosenRelic,
      boonDraws: 0, endless: false,
      floor: 1, cls, diffId, time: 0, notes: [],
      stats: { kills: 0, killsBy: {}, dmgDealt: 0, dmgTaken: 0, coins: 0, items: 0, notes: 0, braziers: 0, burned: 0, floors: 0 },
      player: Player.fresh(cls, diffId, chosenRelic, omenId, { daily: !!daily, startRng })
    };
    Meta.recordRunStart(cls);
    const start = () => this.startFloor(run, 1);
    if (!Meta.data.flags.introSeen) { Meta.data.flags.introSeen = 1; Meta.save(); Music.setMode('ending'); UI.intro(start); }
    else start();
  },

  continueRun() {
    const run = Store.get('run', null);
    if (!run || !CLASSES[run.cls]) { Store.del('run'); UI.title(); return; }
    this.startFloor(run, run.floor);
  },

  enterEndless() {
    const run = G.run, P = G.P;
    if (!run || !P || P.dead) { this.toTitle(); return; }
    run.endless = true;
    run.ended = false;
    P.dead = false;
    P.hpPenalty = 0;
    P.recalc();
    P.hp = Math.min(P.maxHp, P.hp + Math.round(P.maxHp * 0.4));
    P.sanity = Math.min(P.maxSan, P.sanity + Math.round(P.maxSan * 0.4));
    P.oil = Math.min(100, P.oil + 35);
    run.player = P.save();
    this.startFloor(run, FINAL_FLOOR + 1);
  },

  startFloor(run, floor) {
    this.clearTimers();
    run.floor = floor;
    run.diff = DIFFS[run.diffId] || DIFFS.standard;
    run.lootRng = (run.daily || run.customSeed) ? new RNG(hashStr(`loot:${run.seed}:${floor}`)) : null;
    G.run = run;
    const saveObj = Object.assign({}, run, { diff: undefined, lootRng: undefined, onboard: undefined, player: run.player });
    Store.set('run', saveObj);
    Meta.recordFloorReached(run, floor);
    if (floor >= 2) Meta.achieve('floor2');
    if (floor >= 4) Meta.achieve('floor4');
    if (floor >= 7) Meta.achieve('floor7');
    if (floor >= FINAL_FLOOR) Meta.achieve('floor10');
    this.state = 'transition'; UI.showHud(false); Input.unlock();
    this.physAccum = 0;
    Music.setMode('none'); Amb.setZone(-1);
    G.P = new Player(run.player);
    UI.transition(floor, () => this.enterFloor(run, floor));
  },

  enterFloor(run, floor) {
    $('fader').classList.add('on');
    this.addTimer(0.65, () => {
      this.disposeLevel();
      const L = Gen.run(floor, hashStr(run.seed + ':' + floor), run);
      G.L = L; G.enemies = []; G.ents = []; G.projs = []; G.areas = []; G.dynLights = []; G.decals = []; G.phantoms = []; G.boss = null; G.hunter = null; G.t = 0; Parts.list.length = 0;
      buildLevelMesh(L); R.setGrid(L.light, L.W, L.H);
      const P = G.P;
      P.snapPos(L.spawn.x, 0, L.spawn.z);
      P.yaw = L.spawn.yaw; P.pitch = -0.05; P.lanternOn = true; P.prevYaw = P.yaw; P.prevPitch = P.pitch;
      if (P.boons.reader) L.explored.fill(1);
      this.spawnWorld(L);
      run.floorTime = 0; run.hunterUp = false;
      // P0: Floor 1 30s Safe Corridor Onboarding state
      run.onboard = floor === 1 ? { raised: false, snuffed: false, flared: false, doneAt: null } : null;
      this.endingT = 0; this.physAccum = 0; this.physAlpha = 1;
      this.floorStats = { dmg0: run.stats.dmgTaken, t0: run.time, lantern: false };
      const omenEarly = run.omenId === 'earlyBell' ? -35 : 0;
      const em = endlessModifier(floor);
      const isBossFloor = floor === FINAL_FLOOR;
      const baseHunter = Math.max(120, (340 - Math.min(floor, FINAL_FLOOR) * 14) * run.diff.hunter + P.fx.hunterDelay + omenEarly);
      this.hunterAt = isBossFloor ? 1e9 : Math.max(85, baseHunter * em.hunterMul);
      this.hunterWarned = false;
      this.dirT = rnd(30, 50); this.whisperT = 15; this.phantomT = 30; this.ambT = 6; this.stairSndT = 3.5;
      Amb.setZone(L.zone); Amb.duck(1, 1); Music.setMode(isBossFloor ? 'none' : 'game'); Music.chase = 0;
      this.state = 'play'; UI.close(); UI.showHud(true); UI.bossBar(null); UI.hunterTimer(null); UI.stairCue(null);
      R.post.fade = 0; $('fader').classList.remove('on');
      Input.lock($('gl'));
      const fl = locFloor(floor, FLOORS[floor]);
      UI.bigMsg(fl.name, isBossFloor ? t('enterFloorBossSub') : L.objective === 'key' ? t('enterFloorKeySub') : t('enterFloorBrazierSub'));
      if (floor === 1) {
        UI.hint('move', Touch.enabled ? t('hintMoveTouch') : Input.lastDevice === 'pad' ? t('hintMovePad') : t('hintMoveKbm', { f: actKey('forward'), l: actKey('left'), b: actKey('back'), r: actKey('right'), sp: kb('sprint'), cr: kb('crouch') }));
        UI.updateOnboarding(true);
      }
      Sfx.play('descend');
    }, 'any');
  },

  spawnWorld(L) {
    for (const d of L.doors) G.ents.push(new Door(d));
    if (L.down) G.ents.push(new StairGate(L.down));
    for (const s of L.spawns) {
      switch (s.kind) {
        case 'item': G.ents.push(new Pickup(s.item, s.x, s.z)); break;
        case 'chest': if (s.mimic) G.enemies.push(new Enemy('mimic', s.x, s.z, false, { rot: s.rot })); else G.ents.push(new Chest(s)); break;
        case 'corpse': G.ents.push(new Corpse(s)); break;
        case 'note': G.ents.push(new NotePickup(s)); break;
        case 'brazier': G.ents.push(new Brazier(s)); break;
        case 'shrine': G.ents.push(new Shrine(s)); break;
        case 'merchant': G.ents.push(new Merchant(s)); break;
        case 'trap': G.ents.push(new Trap(s)); break;
        case 'enemy': G.enemies.push(new Enemy(s.type, s.x, s.z, s.elite)); break;
        case 'boss': G.boss = new Boss(s.x, s.z); break;
      }
    }
    for (const e of G.enemies) if (e.type === 'mimic') e.box = G.L.addBox(e.x - 0.5, e.z - 0.5, e.x + 0.5, e.z + 0.5, 0.6, 'chest', e);
    buildNav(L);
  },

  grantLoot(loot, x, z, drop = false) {
    const P = G.P; let any = false;
    for (const l of loot) {
      if (l.weapon) { G.ents.push(new Pickup('weapon', x, z, { weapon: l.weapon, pop: true })); continue; }
      if (l.relic) { G.ents.push(new Pickup('relic', x, z, { relic: l.relic, pop: true })); UI.notify(t('notGlintRemains')); continue; }
      if (drop) { G.ents.push(new Pickup(l.item, x, z, { n: l.n, pop: true })); continue; }
      if (l.item === 'coins') {
        const bonus = 1 + P.fx.coins + (P.cls === 'scavenger' ? 0.35 : 0) + (G.run && G.run.omenId === 'gilded' ? 0.35 : 0);
        const n = Math.round(l.n * bonus);
        P.coins += n; G.run.stats.coins += n; UI.notify(`+${t('hudShillings', { n })}`); Sfx.play('coin'); continue;
      }
      const left = P.addItem(l.item, l.n), got = l.n - left;
      if (got > 0) { UI.notify(`${locItem(l.item, ITEMS[l.item]).name}${got > 1 ? ' ×' + got : ''}`); any = true; }
      if (left > 0) G.ents.push(new Pickup(l.item, x, z, { n: left, pop: true }));
    }
    if (any) Sfx.play('pickup');
    UI.stats();
  },

  objectiveDone() {
    const L = G.L;
    if (L.objective === 'key') return G.P.hasItem('sextonKey');
    if (L.objective === 'braziers') return G.ents.filter(e => e.kind === 'brazier' && e.ritual && e.lit).length >= 3;
    return false;
  },
  objectiveHint() { return G.L.objective === 'key' ? t('objHintKey') : t('objHintBraziers'); },

  descend() {
    if (this.state !== 'play') return;
    this.state = 'transition';
    const run = G.run, P = G.P; run.stats.floors++;
    if (G.hunter) Meta.achieve('eater');
    if (P.litT < 3) Meta.achieve('lightless');
    if (run.stats.dmgTaken - this.floorStats.dmg0 < 0.5) Meta.achieve('untouched');
    if (run.floorTime < 180) Meta.achieve('quick');
    if (P.madFloor) Meta.achieve('madness');
    P.gainXP(15 + run.floor * 3);
    P.hpPenalty = 0; P.recalc();
    Meta.recordFloorReached(run, run.floor + 1);
    run.player = P.save();
    Input.unlock(); $('fader').classList.add('on');
    this.addTimer(0.9, () => this.startFloor(run, run.floor + 1), 'any');
  },

  summonHunter(now) {
    if (G.hunter || G.L.objective === 'boss') return;
    const L = G.L, P = G.P; let best = null, bd = 0;
    for (let i = 0; i < 400; i++) {
      const k = FX.int(0, L.W * L.H - 1); if (!L.walk[k]) continue;
      const x = (k % L.W + 0.5) * CELL, z = ((k / L.W | 0) + 0.5) * CELL;
      const d = Math.hypot(x - P.x, z - P.z); const want = now ? 22 : 45;
      const s = -Math.abs(d - want) + (L.los(x, z, P.x, P.z) ? -50 : 0);
      if (!best || s > bd) { bd = s; best = { x, z }; }
    }
    if (!best) return;
    G.hunter = new Enemy('eater', best.x, best.z, false); G.enemies.push(G.hunter); G.run.hunterUp = true;
    Sfx.play('bell', { vol: 1.2 });
    this.addTimer(1.6, () => Sfx.play('bell', { vol: 1.2, pitch: 0.94 }), 'play');
    this.addTimer(3.2, () => Sfx.play('bell', { vol: 1.3, pitch: 0.89 }), 'play');
    UI.bigMsg(t('bigHunterTitle'), t('bigHunterSub')); Meta.seeEnemy('eater');
    UI.hint('hunter', t('hintHunter', { fl: kb('flare') }));
  },

  onAlert(e) {
    if (e.type === 'crawler' || e.type === 'mourner') UI.hint('flare', t('hintFlare', { fl: kb('flare'), ra: kb('raise') }));
    if (e.type !== 'eater') UI.hint('combat', t('hintCombat', { at: kb('attack'), dg: kb('dodge'), hl: kb('heal') }));
  },

  bossAwake(b) {
    UI.bossBar(b); Music.setMode('boss'); Sfx.play('bossRoar', { pos: b });
    UI.bigMsg(t('objBossFace'), t('bigBossAwakeSub'));
    for (const d of G.ents) if (d.kind === 'door' && d.boss) { d.target = 0; d.locked = true; }
    UI.hint('boss', t('hintBoss'));
  },
  onBossDead() { Music.setMode('none'); UI.bossBar(null); this.endingT = 6.5; },
  toEnding() { this.endingT = 0; this.state = 'ending'; Input.unlock(); UI.showHud(false); UI.prompt(null); Music.setMode('ending'); UI.endingChoice(); },

  ending(kind) {
    const run = G.run, M = Meta.data; if (run.ended) return; run.ended = true;
    M.wins++;
    if (run.diffId === 'nightmare') { M.winsNightmare = (M.winsNightmare || 0) + 1; Meta.achieve('nightmare'); }
    Meta.achieve('win'); Meta.achieve(kind === 'relight' ? 'winlight' : kind === 'snuff' ? 'windark' : 'wintrue');
    if (!M.fastest || run.time < M.fastest) M.fastest = run.time;
    const sum = this.summary(true);
    Meta.recordRunEnd({ run, won: true, endingKind: kind });
    Store.del('run'); Meta.save();
    UI.endingText(kind, sum);
  },

  summary(win) {
    const run = G.run, P = G.P, M = Meta.data;
    const embers = Math.round(((run.floor - 1) * 9 + run.stats.kills + run.stats.notes * 2 + (win ? 90 : 0)) * run.diff.embers * (run.daily ? 1.2 : 1));
    M.embers += embers; M.totalEmbers += embers;
    const next = Object.entries(CLASSES).find(([k, c]) => !M.unlocked[k] && c.unlock > 0);
    const nextUnlockCls = next && M.embers >= next[1].unlock ? next[0] : null;
    return {
      name: P.name, nameIdx: P.nameIdx, cls: P.cls, cause: P.cause || 'the dark',
      floor: run.floor, level: P.level, time: run.time, kills: run.stats.kills,
      relics: P.relics.length, notes: run.stats.notes, embers, daily: run.daily, nextUnlockCls,
      seedLabel: run.seedLabel, startRelic: run.startRelic, won: !!win, endless: !!run.endless
    };
  },

  onPlayerDeath() {
    if (this.dying) return; this.dying = true; UI.prompt(null); Music.setMode('none'); Amb.duck(0.2, 2);
    this.addTimer(3.2, () => {
      if (!this.dying) return;
      this.dying = false; this.state = 'dead'; Input.unlock(); UI.showHud(false);
      Meta.data.deaths++;
      const sum = this.summary(false);
      Meta.recordRunEnd({ run: G.run, won: false });
      Store.del('run'); Meta.save();
      UI.dead(sum);
    }, 'any');
  },

  abandon() {
    if (this.state === 'dead') return;
    this.clearTimers();
    this.dying = false;
    const P = G.P; P.cause = 'despair'; P.dead = true; this.state = 'dead'; this.endingT = 0; Music.setMode('none');
    Meta.data.deaths++;
    const sum = this.summary(false);
    Meta.recordRunEnd({ run: G.run, won: false });
    Store.del('run'); Meta.save();
    UI.showHud(false); UI.dead(sum);
  },

  quitToTitle() { this.toTitle(); },

  /* ---------------- pause / menus ---------------- */
  pause(reason = null) {
    if (this.state !== 'play') return;
    this.state = 'menu'; this.physAccum = 0;
    Input.unlock(); UI.showHud(false); UI.pause(reason); Amb.duck(0.35);
  },
  pauseFor() {
    if (this.state !== 'play') return;
    this.state = 'menu'; this.physAccum = 0;
    Input.unlock(); UI.showHud(false); Amb.duck(0.5);
  },
  resume() {
    if (this.afterLevel) { const f = this.afterLevel; this.afterLevel = null; f(); return; }
    UI.close(); if (!G.P || G.P.dead) return;
    this.state = 'play'; this.physAccum = 0;
    UI.showHud(true); Amb.duck(1); Input.lock($('gl')); this.resumeGrace = 0.15;
  },
  onPointerUnlock() { if (this.state === 'play' && !Touch.enabled && !this.dying && !Input.lockFallback) this.pause(); },
  onContextLost() { fatal(t('errContextLost'), t('errContextLostDetail')); },
  hitstop(sec) { this.hitstopT = Math.max(this.hitstopT, sec); },

  adaptQuality(raw) {
    if (!SETTINGS.autoQ || this.state !== 'play' || this.dying || !G.run || G.run.floorTime < 6 || raw > 0.25 || raw <= 0) return;
    const q = this.aq || (this.aq = { t: 0, n: 0, bad: 0, steps: 0 });
    q.t += raw; q.n++; if (q.t < 3) return;
    const fps = q.n / q.t; q.t = 0; q.n = 0; q.bad = fps < 38 ? q.bad + 1 : 0;
    if (q.bad < 2 || q.steps >= 5) return;
    q.bad = 0; q.steps++;
    if (SETTINGS.renderScale > 0.36) { SETTINGS.renderScale = Math.max(0.35, Math.round((SETTINGS.renderScale - 0.1) * 100) / 100); R.resize(); }
    else if (SETTINGS.quality !== 'low') SETTINGS.quality = SETTINGS.quality === 'high' ? 'medium' : 'low';
    else if (SETTINGS.bloom) SETTINGS.bloom = false;
    else return;
    UI.notify(t('notAutoQuality'));
  },

  /* ---------------- main frame loop ---------------- */
  frame(now) {
    requestAnimationFrame(tt => this.frame(tt));
    if (this._lastFrame === now) return; this._lastFrame = now;
    const raw = this.lastT ? (now - this.lastT) / 1000 : FIXED_DT;
    const dt = Math.min(0.1, Math.max(0.0005, raw));
    this.lastT = now;
    this.adaptQuality(raw);
    this.fpsAcc += Math.min(Math.max(raw, 0), 1); this.fpsN++;
    if (this.fpsAcc > 0.5) {
      this.fps = this.fpsN / this.fpsAcc; this.fpsAcc = 0; this.fpsN = 0;
      if (SETTINGS.showFps) $('fps').textContent = `${Math.round(this.fps)} fps · ${R.stats.draws} draws · 60Hz phys`;
    }
    Input.pollGamepad();
    if (!R.ok) return;
    try {
      this.tickTimers(dt);
      this.update(dt);
      this.render(dt);
    } catch (e) {
      console.error(e);
      if (!window.__fatalShown) { window.__fatalShown = true; fatal(t('errRuntime'), String(e && e.stack || e)); }
    }
    Music.tick(dt);
    Input.endFrame();
  },

  update(dt) {
    R.time += dt;
    UI.padNav(dt);
    if (this.state === 'play') {
      if (this.resumeGrace > 0) { this.resumeGrace -= dt; Input.pressed.clear(); }
      if (!this.dying) {
        if (Input.wasPressed('pause') || Input.gpPressed(9)) { this.pause(); return; }
        if (Input.wasPressed('journal')) { this.pauseFor('journal'); UI.journal('satchel'); return; }
        if (Input.wasPressed('map')) { this.pauseFor('journal'); UI.journal('map'); return; }
      }
    }
    if (this.state === 'title') { this.updateTitle(dt); return; }
    if (this.state !== 'play') return;

    let sdt = dt;
    if (this.hitstopT > 0) { this.hitstopT -= dt; sdt = dt * 0.08; }
    const P = G.P, run = G.run;
    G.t += sdt; run.time += sdt; run.floorTime += sdt;

    // 1. Frame-level controls (mouse look & discrete actions)
    P.updateControls(sdt);

    // 2. P0 + V2.1: Fixed-timestep 1/60s accumulator for all gameplay-critical physics, traps, doors, gates, areas & descent check
    const L = G.L;
    this.physAccum = Math.min(0.25, this.physAccum + sdt);
    let subCount = 0;
    while (this.physAccum >= FIXED_DT && subCount < 8) {
      P.stepPhysics(FIXED_DT);
      safeEach(G.ents, e => {
        if ((e.kind === 'door' || e.kind === 'gate' || e.kind === 'trap') && e.update) e.update(FIXED_DT);
      }, e => { e.dead = true; });
      safeEach(G.enemies, e => e.update(FIXED_DT), e => { e.dead = true; e.remove = true; });
      G.enemies = G.enemies.filter(e => !e.remove);
      if (G.hunter && G.hunter.remove) G.hunter = null;
      safeEach(G.phantoms, e => e.update(FIXED_DT), e => { e.dead = true; });
      G.phantoms = G.phantoms.filter(e => !e.dead);
      if (G.boss) G.boss.update(FIXED_DT);
      safeEach(G.projs, p => p.update(FIXED_DT), p => { p.dead = true; });
      G.projs = G.projs.filter(p => !p.dead);
      updateAreas(FIXED_DT);
      if (L.down && !P.dead && this.state === 'play') {
        const cx = Math.floor(P.x / CELL), cz = Math.floor(P.z / CELL);
        if (cx === L.down.x && cz === L.down.y && L.nicheDepth(L.down, P.x, P.z) > 0.42) {
          this.descend();
          this.physAccum = 0;
          break;
        }
      }
      this.physAccum -= FIXED_DT;
      this.physicsSteps++;
      subCount++;
    }
    this.physAlpha = clamp(this.physAccum / FIXED_DT, 0, 1);
    if (this.state !== 'play') return;

    // 3. Visual/non-collision world updates
    if (G.boss) UI.bossBar(G.boss.dead ? null : G.boss.awake ? G.boss : null);
    safeEach(G.ents, e => {
      if (e.kind !== 'door' && e.kind !== 'gate' && e.kind !== 'trap' && e.update) e.update(sdt);
    }, e => { e.dead = true; });
    G.ents = G.ents.filter(e => !e.dead);
    Parts.update(sdt); updateLights(sdt);
    if (G.decalDirty) rebuildDecals();
    this.director(sdt);

    // Fire crackle & vat bubbling
    this.fxSndT = (this.fxSndT || 0) - sdt;
    if (this.fxSndT <= 0) {
      this.fxSndT = 0.22; let n = 0;
      for (const l of G.L.lights) { if (n >= 2) break; if (!l.on || (l.kind !== 'brazier' && l.kind !== 'vat') || Math.random() > 0.45 || Math.hypot(l.x - P.x, l.z - P.z) > 11) continue; Sfx.play(l.kind === 'vat' ? 'bubble' : 'crackle', { pos: l, low: true, vol: 0.8 }); n++; }
      for (const l of G.dynLights) { if (n >= 3) break; if (!l.on || l.kind !== 'fire' || Math.random() > 0.5 || Math.hypot(l.x - P.x, l.z - P.z) > 11) continue; Sfx.play('crackle', { pos: l, low: true }); n++; }
    }

    // P1: Lower-floor stairway cold-draft audio + subtle HUD cue so players don't get lost in pitch black
    if (L.down && !P.dead) {
      const sx = (L.down.x + 0.5) * CELL + L.down.dx * 0.5;
      const sz = (L.down.y + 0.5) * CELL + L.down.dy * 0.5;
      const sd = Math.hypot(sx - P.x, sz - P.z);
      const gate = G.ents.find(e => e.kind === 'gate');
      const gateOpen = gate && gate.opened;
      const cueRange = (gateOpen || G.hunter || !P.lanternOn || P.oil < 15) ? 26 : (run.floor >= 2 ? 20 : 15);
      this.stairSndT -= sdt;
      if (sd < cueRange && this.stairSndT <= 0) {
        this.stairSndT = lerp(2.6, 5.0, clamp(sd / cueRange, 0, 1));
        Sfx.play('stairDraft', { pos: { x: sx, y: 1.0, z: sz }, vol: clamp(0.95 - sd / (cueRange + 6), 0.3, 0.85) });
      }
      if (sd < 10) UI.stairCue(t('hudStairCueNear'));
      else if (sd < cueRange && (gateOpen || G.hunter || !P.lanternOn || run.floor >= 2)) UI.stairCue(t('hudStairCueFar'));
      else UI.stairCue(null);
    } else {
      UI.stairCue(null);
    }

    if (this.endingT > 0 && !P.dead) { this.endingT -= sdt; if (this.endingT <= 0) { this.toEnding(); return; } }

    // Wick-Eater clock
    if (!G.hunter && G.L.objective !== 'boss') {
      const left = this.hunterAt - run.floorTime;
      if (!this.hunterWarned && left < 45) {
        this.hunterWarned = true; Sfx.play('bell', { vol: 0.8 });
        UI.notify(t('notBellOnce'), 'bad'); UI.hint('bell', t('hintBell'));
      }
      if (left <= 0) this.summonHunter(false);
      UI.hunterTimer(this.hunterWarned ? t('hudHunterWarn') : null);
    } else if (G.hunter) UI.hunterTimer(t('hudHunterActive'));

    this.exploreT -= sdt; if (this.exploreT <= 0) { this.exploreT = 0.25; this.explore(); }

    // Post-FX state
    const pp = R.post; const hpF = P.hp / P.maxHp, snF = P.sanity / P.maxSan;
    pp.insane = damp(pp.insane, clamp((0.62 - snF) / 0.62, 0, 1) + (P.blurT > 0 ? 0.25 : 0), 2, dt);
    pp.lowhp = damp(pp.lowhp, P.dead ? 1 : clamp((0.35 - hpF) / 0.35, 0, 1), 3, dt);
    pp.dmg = Math.max(0, pp.dmg - dt * 1.6); pp.flash = Math.max(0, pp.flash - dt * 2.2);
    pp.desat = damp(pp.desat, P.dead ? 0.9 : 0, 2, dt);
    pp.fade = P.dead ? clamp(P.deathT / 3, 0, 1) : damp(pp.fade, 0, 4, dt);
    R.wobble = SETTINGS.reduceFlash ? 0 : clamp((0.25 - snF) / 0.25, 0, 1) * 0.035;

    // Music & heartbeat intensity (elevated during Wick-Eater pursuit for P1 heartbeat pulse)
    let danger = 0, eaterProx = 0;
    for (const e of G.enemies) if (!e.dead && (e.state === 'hunt' || e.type === 'eater') && e.type !== 'mourner') {
      const d = Math.hypot(e.x - P.x, e.z - P.z);
      if (e.type === 'eater') eaterProx = Math.max(eaterProx, clamp(1 - (d - 2) / 24, 0, 1));
      danger = Math.max(danger, clamp(1 - (d - 3) / 14, 0, 1) * (e.type === 'eater' ? 1 : 0.85));
    }
    Music.chase = danger;
    const hb = Math.max(clamp((0.35 - hpF) / 0.35, 0, 1), clamp((0.3 - snF) / 0.3, 0, 1) * 0.8, eaterProx * 0.92, danger > 0.65 ? 0.5 : 0);
    this.heartT -= dt;
    if (hb > 0.05 && this.heartT <= 0 && !P.dead) {
      this.heartT = lerp(1.12, 0.42, hb);
      Sfx.play('heartbeat', { vol: 0.3 + hb * 0.7 });
      UI.triggerHeartbeat(hb);
    }

    // Hints & Onboarding & HUD
    if (P.sanity < P.maxSan * 0.7) UI.hint('sanity', t('hintSanity'));
    if (P.oil < 30 && P.oil > 0) UI.hint('oil', t('hintOilLow', { la: kb('lantern') }));
    if (G.target) UI.hint('interact', t('hintInteract', { it: kb('interact') }));
    if (P.pendingLv) UI.hint('level', t('hintLevel', { jn: kb('journal') }));

    if (P.lanternOn && Parts.list.length < 1200 && Math.random() < dt * 14) {
      const a = rnd(0, TAU), d = rnd(0.6, 5.5);
      Parts.add({ x: P.x + Math.cos(a) * d, y: P.y + rnd(0.2, 2.6), z: P.z + Math.sin(a) * d, vx: rnd(-0.06, 0.06), vy: rnd(-0.04, 0.03), vz: rnd(-0.06, 0.06), life: rnd(4, 8), size: rnd(0.008, 0.02), size2: 0.006, r: 1.6, g: 1.4, b: 1.1, a: 0, a2: 0.9, spr: SPR.DUST, lit: 1, add: 1, pulse: true });
    }

    UI.updateLockHint();
    UI.updateOnboarding();
    UI.renderSenseOverlay(dt);
    UI.stats(); UI.prompt(P.dead ? null : G.target); UI.updateFloats(dt);
    const w = P.weapon; UI.charge(!w.ranged && P.atk.ph === 'charge' ? P.atk.charge : 0);
  },

  explore() {
    const L = G.L, P = G.P; const cx = Math.floor(P.x / CELL), cz = Math.floor(P.z / CELL);
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const x = cx + dx, y = cz + dy; if (!L.inb(x, y)) continue; const k = L.idx(x, y); if (L.explored[k]) continue;
      if (dx * dx + dy * dy > 18) continue;
      if (L.los(P.x, P.z, (x + 0.5) * CELL, (y + 0.5) * CELL) || (Math.abs(dx) <= 1 && Math.abs(dy) <= 1)) {
        L.explored[k] = 1;
        const r = L.room[k]; if (r >= 0 && L.cell[k] === 1 && !L.rooms[r].visited) { L.rooms[r].visited = true; P.gainXP(3); }
      }
    }
  },

  director(dt) {
    const P = G.P, L = G.L; if (P.dead) return;
    const hunting = G.enemies.some(e => !e.dead && e.state === 'hunt' && e.type !== 'mourner' && Math.hypot(e.x - P.x, e.z - P.z) < 16);
    this.ambT -= dt; if (this.ambT <= 0) {
      this.ambT = rnd(5, 14); const a = rnd(0, TAU), d = rnd(6, 20); const pos = { x: P.x + Math.cos(a) * d, z: P.z + Math.sin(a) * d, y: rnd(0.5, 3) };
      const pick = FX.weighted(['drip', 'drip', 'chains', 'rumble', 'creak'], k => k === 'drip' ? (L.zone === 1 ? 3 : 1) : k === 'rumble' ? 0.4 : 1);
      Sfx.play(pick === 'creak' ? 'creakFar' : pick, { pos });
    }
    if (P.sanity < P.maxSan * 0.6) { this.whisperT -= dt * (1.5 - P.sanity / P.maxSan); if (this.whisperT <= 0) { this.whisperT = rnd(7, 16); Sfx.play('whisper', { vol: 1 - P.sanity / P.maxSan }); } }
    if (P.sanity < P.maxSan * 0.33) { this.phantomT -= dt; if (this.phantomT <= 0 && G.phantoms.length < 2) { this.phantomT = rnd(18, 35) * (P.sanity <= 0 ? 0.5 : 1); spawnPhantom(); } }
    this.dirT -= dt;
    if (this.dirT <= 0) {
      this.dirT = rnd(40, 80) * (P.sanity < P.maxSan * 0.5 ? 0.65 : 1);
      if (hunting) { this.dirT = 12; return; }
      const ev = FX.weighted(['scream', 'footsteps', 'slam', 'flicker', 'apparition', 'whisper', 'rumble'], k => ({ scream: 1, footsteps: 1.2, slam: 1, flicker: 1, apparition: P.sanity < P.maxSan * 0.8 ? 1.2 : 0.4, whisper: 0.8, rumble: 0.6 }[k]));
      this.scare(ev);
    }
  },

  scare(ev) {
    const P = G.P, L = G.L;
    if (ev === 'scream') { const a = rnd(0, TAU); Sfx.play('scream', { pos: { x: P.x + Math.cos(a) * 26, z: P.z + Math.sin(a) * 26, y: 1 }, vol: 0.6 }); P.sanity = Math.max(0, P.sanity - 2 * P.horrorMul); }
    else if (ev === 'footsteps') { Sfx.play('footBehind'); UI.caption(locCaption('footBehind', CAPTIONS.footBehind), { x: P.x + Math.sin(P.yaw) * 4, z: P.z + Math.cos(P.yaw) * 4 }); }
    else if (ev === 'slam') { const doors = G.ents.filter(e => e.kind === 'door' && Math.hypot(e.x - P.x, e.z - P.z) < 25 && !L.los(P.x, P.z, e.x, e.z)); if (doors.length) { const d = FX.pick(doors); if (d.open) d.slam(); else Sfx.play('slam', { pos: d }); } }
    else if (ev === 'flicker') { P.lanternFlick = 1; this.addTimer(1.6, () => { if (G.P) G.P.lanternFlick = 0; }, 'play'); Sfx.play('whisper', { vol: 0.4 }); for (const l of L.lights) if (l.on && l.kind !== 'staircold' && Math.hypot(l.x - P.x, l.z - P.z) < 12) { const b = l.base; l.base = b * 0.2; this.addTimer(0.4 + Math.random() * 1.2, () => { l.base = b; }, 'play'); } }
    else if (ev === 'apparition') {
      const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
      for (let d = 16; d > 7; d -= 1.5) { const x = P.x + fx * d, z = P.z + fz * d; const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL); if (L.inb(cx, cz) && L.walk[L.idx(cx, cz)] && L.los(P.x, P.z, x, z)) { const e = new Enemy('hollow', x, z, false, { phantom: true }); e.apparition = true; e.yaw = Math.atan2(P.x - x, P.z - z); e.life = 4; e.state = 'still'; G.phantoms.push(e); break; } }
    }
    else if (ev === 'whisper') Sfx.play('whisper', { vol: 0.7 });
    else if (ev === 'rumble') { Sfx.play('rumble'); P.trauma = Math.min(1, P.trauma + 0.3); for (let i = 0; i < 30; i++) Parts.add({ x: P.x + rnd(-4, 4), y: 3, z: P.z + rnd(-4, 4), vy: -rnd(0.5, 2), life: 2, size: 0.03, size2: 0.02, r: 0.5, g: 0.45, b: 0.4, a: 0.8, a2: 0, spr: SPR.DUST, grav: 2, lit: 1, add: 0 }); }
  },

  updateTitle(dt) {
    this.titleT += dt; G.t += dt; Parts.update(dt); updateLights(dt);
    const f = this.titleFig; f.t -= dt;
    if (f.t <= 0) { if (f.show > 0) { f.show = 0; f.t = rnd(9, 16); } else { f.show = 1; f.t = rnd(2.5, 4.5); const cz = this.titleCamera().z; f.z = cz - rnd(8, 12); f.x = 6 * CELL + (FX.chance(0.5) ? -0.05 : 0.05); } }
    if (Math.random() < dt * 0.6) Parts.add({ x: 6 * CELL + rnd(-2, 2), y: rnd(0.5, 3.5), z: rnd(10, 22) * CELL * 0.4 + 30, vx: rnd(-0.05, 0.05), vy: rnd(-0.05, 0.05), vz: rnd(-0.05, 0.05), life: 6, size: 0.02, size2: 0.02, r: 1, g: 0.9, b: 0.8, a: 0, a2: 0.6, spr: SPR.DUST, lit: 1, add: 1, pulse: true });
  },

  titleCamera() {
    const tt = this.titleT; const z = (26 - Math.min(tt, 180) * 0.02) * CELL - Math.sin(tt * 0.05) * 3;
    return { x: 6 * CELL + Math.sin(tt * 0.13) * 0.4, y: 1.7 + Math.sin(tt * 0.21) * 0.05, z, yaw: Math.sin(tt * 0.09) * 0.08, pitch: 0.02 + Math.sin(tt * 0.11) * 0.03, roll: Math.sin(tt * 0.07) * 0.01 };
  },

  render() {
    const L = G.L; if (!L) return; R.resize();
    const Z = L.Z || ZONES[0];
    R.fog = Z.fog; R.fogD = Z.fogD; R.amb = Z.amb; R.post.grade = Z.grade;
    R.near = Z.near * (0.6 + SETTINGS.brightness * 0.4) * (G.P && G.P.boons.nighteyes ? 1 + 0.5 * G.P.boons.nighteyes : 1);
    let cam, lantern = null;
    if (this.state === 'title' || !G.P) {
      cam = this.titleCamera(); R.post.fade = 0; R.post.exposure = 1.1;
      R.setCamera(cam.x, cam.y, cam.z, cam.yaw, cam.pitch, cam.roll, 70);
      lantern = { x: cam.x - 0.3, y: cam.y - 0.3, z: cam.z - 0.4, r: 7, cr: 0.9, cg: 0.62, cb: 0.35, k: 0.08 };
    } else {
      const P = G.P; const eh = P.eyeH();
      const rp = P.renderPos(this.physAlpha);
      const shake = P.trauma * P.trauma * SETTINGS.shake;
      const sx = (Math.sin(G.t * 43) + Math.sin(G.t * 67)) * 0.5 * shake, sy = (Math.sin(G.t * 51 + 1) + Math.sin(G.t * 73)) * 0.5 * shake;
      const bob = P.bobAmp * SETTINGS.headBob;
      const by = Math.sin(P.bobPh * 2) * 0.03 * bob, bx = Math.cos(P.bobPh) * 0.02 * bob;
      let y = rp.y + eh + by, pitch = P.pitch + sy * 0.05 + P.kick * 0.04, yaw = P.yaw + sx * 0.05;
      let roll = (P.dodgeRoll || 0) + sx * 0.02 + Math.sin(G.t * 0.7) * 0.025 * R.post.insane;
      if (P.dead) { const k = smooth(0, 1.4, P.deathT); y = lerp(y, rp.y + 0.25, k); roll = lerp(roll, 1.2, k); pitch = lerp(pitch, 0.3, k); }
      const rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw);
      cam = { x: rp.x + rx * bx, y, z: rp.z + rz * bx, yaw, pitch, roll };
      R.post.exposure = 1;
      R.setCamera(cam.x, cam.y, cam.z, cam.yaw, cam.pitch, cam.roll, SETTINGS.fov * (1 + (P.raiseT * -0.03)));
      lantern = P.dead ? null : P.lanternLight(); P.curLight = lantern;
      if (P.weapon.light && P.censerPos && !P.dead) G.dynLights.push(this._censer = Object.assign(this._censer || mkLight(0, 0, 0, 'fire'), { x: P.censerPos[0], y: P.censerPos[1], z: P.censerPos[2], r: 5, base: 1.4, on: true }));
    }
    const cf = R.camF; Sfx.listener(cam.x, cam.y, cam.z, cf[0], cf[1], cf[2]);
    gatherLights(lantern);
    if (this._censer) { const i = G.dynLights.indexOf(this._censer); if (i >= 0) G.dynLights.splice(i, 1); }

    const occ = this.occ; occ.length = 0;
    const cands = G.enemies.filter(e => !e.dead && !(e.type === 'mourner' && e.state === 'banished')).map(e => [Math.hypot(e.x - cam.x, e.z - cam.z), e]).sort((a, b) => a[0] - b[0]);
    if (G.boss && !G.boss.dead) cands.unshift([0, G.boss]);
    for (const e of G.enemies) e.occIdx = null; if (G.boss) G.boss.occIdx = null;
    for (const [d, e] of cands) { if (occ.length >= MAXO || d > 22) break; e.occIdx = occ.length; occ.push({ x: e.x, z: e.z, r: e.radius * (e.scale || 1) * (e.type === 'boss' ? 0.9 : 0.85), h: (e.y || 0) + e.height * (e.scale || 1) * (e.type === 'crawler' ? 0.6 : 0.92) }); }
    R.setOccluders(occ);

    R.beginScene();
    for (const m of L.chunks) if (R.aabbVisible(m.bounds, 0.5)) R.draw(m, null);
    if (G.decalMesh) { const gl = R.gl; gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -2); R.draw(G.decalMesh, null); gl.disable(gl.POLYGON_OFFSET_FILL); }
    safeEach(G.ents, e => { if (e.draw && R.sphereVisible(e.x, 1, e.z, 2)) e.draw(); }, e => { e.dead = true; });
    safeEach(G.enemies, e => { if (R.sphereVisible(e.x, 1.2, e.z, 2.5 * (e.scale || 1))) e.draw(this.physAlpha); }, e => { e.dead = true; e.remove = true; });
    safeEach(G.phantoms, e => { if (R.sphereVisible(e.x, 1.2, e.z, 2)) e.draw(this.physAlpha); }, e => { e.dead = true; });
    if (G.boss) G.boss.draw(this.physAlpha);
    safeEach(G.projs, p => p.draw(this.physAlpha), p => { p.dead = true; });
    if (this.state === 'title') this.drawTitleFigure();
    drawStaticFlames();
    if (G.P && G.P.fx.sense) {
      for (const e of G.enemies) if (!e.dead && !e.dormant && Math.hypot(e.x - G.P.x, e.z - G.P.z) < 16 && !G.L.los(G.P.x, G.P.z, e.x, e.z)) {
        R.sprite(e.x, 1.4, e.z, 0.4, 0.6, 0.15, 0.05, 0.5 + 0.2 * Math.sin(G.t * 5), SPR.GLOW, 0, 0, 1);
      }
    }
    Parts.emit();
    R.flushSprites(lantern || { x: 0, y: -99, z: 0, r: 0.01, cr: 0, cg: 0, cb: 0 });
    if (G.P && this.state !== 'title' && !G.P.dead) { R.beginViewmodel(); G.P.drawViewmodel(R.camM); }
    R.endScene();
  },

  drawTitleFigure() {
    const f = this.titleFig; if (!f.show) return;
    const rig = RIGS.hollow; if (!f.pose) f.pose = rig.pose();
    const j = rig.j; f.pose[j.head][2] = 0.4 + Math.sin(G.t * 7) * 0.05 * (Math.random() < 0.05 ? 8 : 1); f.pose[j.torso][0] = 0.3; f.pose[j.armL][0] = -0.3; f.pose[j.armR][0] = -0.2;
    M4.identity(_titleRoot); M4.translate(_titleRoot, f.x, 0, f.z); M4.rotateY(_titleRoot, 0);
    rig.draw(_titleRoot, f.pose, [0.8, 0.8, 0.8, 0.15], null, -1);
  },
};

/* V3: Register service registry in composition root (0 circular imports!) */
Svc.Game = Game;
Svc.UI = UI;
Svc.Sfx = Sfx;
Svc.Meta = Meta;
Svc.R = R;

/* expose for verification / debugging */
window.TALLOW = { Game, G, Svc, Bus, R, Gen, Meta, SETTINGS, UI, Input, Sfx, setLang, getLang, dailySeed, parseCustomSeed, endlessModifier };
Game.boot().catch(e => { console.error(e); fatal(t('errInitFail'), String(e && e.stack || e)); });
