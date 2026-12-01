// Boot, main loop and the screen state machine. Wires input, bilingual UI, audio,
// career upgrades, game rules and the 3D scene presenter together.
//
// V3 / V2.1 highlights:
//   - Bilingual zh/en state persisted in settings.lang ('crash-quota-v2-fable:settings')
//   - Career credits & 3D garage upgrades persisted in 'crash-quota-v2-fable:career'
//   - Leak-free switchMap() with minimap.clearWorld() + safe non-menu state protection
//   - Production-clean rendering loop (no gl.getError() polling; ?perf=1 opt-in telemetry)

import {
  WORLD, CARS, MODES, MAPS, CAREER,
  DEFAULT_CAR, DEFAULT_MODE, DEFAULT_MAP, SIM_DT, MAX_STEPS_PER_FRAME,
} from './game/config.js';
import { clamp, clamp01 } from './engine/math.js';
import { createWorld } from './game/world.js';
import { createGame } from './game/game.js';
import { createView } from './view.js';
import { createAudio } from './sys/audio.js';
import { createInput } from './sys/input.js';
import { createStorage } from './sys/storage.js';
import { getDict, fmtStr, normalizeLang, DEFAULT_LANG } from './sys/i18n.js';
import { createUI } from './ui/ui.js';

const canvas = document.getElementById('scene');
const storage = createStorage();
const input = createInput();
const audio = createAudio();
const reducedMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const perfOptIn = typeof location !== 'undefined' && /[?&]perf=1\b/.test(location.search);

const saved = storage.get('settings', null) || {};
const settings = {
  muted: !!saved.muted,
  music: saved.music !== false,
  lang: saved.lang ? normalizeLang(saved.lang) : DEFAULT_LANG,
  car: CARS.some((c) => c.id === saved.car) ? saved.car : DEFAULT_CAR,
  mode: MODES.some((m) => m.id === saved.mode) ? saved.mode : DEFAULT_MODE,
  map: MAPS.some((m) => m.id === saved.map) ? saved.map : DEFAULT_MAP,
};
const bests = storage.get('best', null) || {};

const savedCareer = storage.get('career', null) || {};
const career = {
  points: typeof savedCareer.points === 'number' && savedCareer.points >= 0 ? savedCareer.points : CAREER.starterCredits,
  unlocked: Object.assign({ bullbar: false, rainTyres: false, livery: false }, savedCareer.unlocked || {}),
  equipped: Object.assign({ bullbar: false, rainTyres: false, livery: 0 }, savedCareer.equipped || {}),
  previewing: null,
};

const ui = createUI({ input, lang: settings.lang });

const app = {
  /** 'loading' | 'title' | 'garage' | 'race' | 'pause' | 'results' | 'error' */
  screen: 'loading',
  musicMode: 'menu',
  finishedAt: -1,
  resultsShown: false,
  runs: 0,
  perfVisible: perfOptIn,
};

let view = null;
let world = null;
let game = null;
let raf = 0;
let last = 0;
let acc = 0;
let time = 0;
let fpsEma = 16.67;
let telemetryTimer = 0;

function saveSettings() { storage.set('settings', settings); }
function saveCareer() {
  storage.set('career', {
    points: career.points,
    unlocked: career.unlocked,
    equipped: career.equipped,
  });
}

function effectiveGarageUpgrades() {
  const eq = Object.assign({}, career.equipped);
  if (career.previewing === 'bullbar') eq.bullbar = true;
  else if (career.previewing === 'rainTyres') eq.rainTyres = true;
  else if (career.previewing === 'livery' && !(eq.livery > 0)) eq.livery = 1;
  return eq;
}

function scoreKey(mode, mapId, carId) {
  return mode + ':' + mapId + ':' + carId;
}

function bestForMode(mode) {
  let best = 0;
  const prefix = mode + ':';
  for (const k of Object.keys(bests)) {
    if (k.startsWith(prefix) && bests[k] > best) best = bests[k];
    else if (mode === 'standard' && !k.includes(':') && bests[k] > best) best = bests[k];
  }
  return best > 0 ? best : null;
}

function bestsForGarage(mode, mapId) {
  const out = {};
  for (const c of CARS) {
    const v = bests[scoreKey(mode, mapId, c.id)] || 0;
    const legacy = mode === 'standard' && mapId === 'bashwell' ? (bests[c.id] || 0) : 0;
    out[c.id] = Math.max(v, legacy);
  }
  return out;
}

function setMusic(mode) {
  if (app.musicMode === mode) return;
  app.musicMode = mode;
  audio.music(mode);
}

function fail(messageKey) {
  const L = getDict(settings.lang);
  const message = (L.error && L.error[messageKey]) || messageKey;
  app.screen = 'error';
  try { audio.pause(); } catch (err) { /* nothing to do */ }
  try { input.setMode('menu'); } catch (err) { /* nothing to do */ }
  ui.show('error', { message, lang: settings.lang });
  if (!raf) {
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
}

function updateTelemetry(dt) {
  if (!app.perfVisible || !view || !view.renderer) return;
  if (dt > 0 && dt < 0.2) fpsEma += (dt * 1000 - fpsEma) * 0.12;
  telemetryTimer -= dt;
  if (telemetryTimer > 0) return;
  telemetryTimer = 0.35;
  const rc = view.renderer.resourceCounts();
  const fps = Math.min(240, Math.max(1, Math.round(1000 / Math.max(1, fpsEma))));
  const lost = view.renderer.contextLost ? 'LOST' : 'OK';
  ui.setTelemetry(fps + ' FPS · MESH:' + rc.meshes + ' · TEX:' + rc.textures + ' · GL:' + lost, true);
}

// ---------------------------------------------------------------- map & games
function wireRace(g) {
  g.bus.on('sfx', (e) => audio.play(e.name, e));
  g.bus.on('toast', (e) => ui.toast(e.text, { kind: e.kind, sub: e.sub, color: e.color, key: e.key }));
  g.bus.on('countdown', (e) => ui.countdown(e.label));
  g.bus.on('finish', () => {
    app.finishedAt = time;
    app.resultsShown = false;
    setMusic(g.won ? 'win' : 'lose');
  });
}

function newAttractGame(carId, upgradesOverride = null) {
  if (game) game.dispose();
  game = createGame({
    world,
    carId,
    upgrades: upgradesOverride || career.equipped,
    lang: settings.lang,
    mode: settings.mode,
    seed: 7,
    attract: true,
    reducedMotion,
  });
  acc = 0;
}

function switchMap(mapId) {
  if (!MAPS.some((m) => m.id === mapId)) return false;
  settings.map = mapId;
  saveSettings();
  if (world && world.mapId === mapId) return false;
  const wasInRace = app.screen === 'race' || app.screen === 'pause';
  if (game) {
    game.dispose();
    game = null;
  }
  ui.clearMinimap();
  if (view) {
    view.unloadGame();
    view.unloadWorld();
  }
  if (world && typeof world.dispose === 'function') {
    world.dispose();
  }
  world = createWorld(WORLD.seed, mapId);
  if (view) view.setWorld(world);
  if (wasInRace) {
    // Safe guard if switchMap is invoked programmatically during race/pause: never leave game null
    startRace(settings.car);
  } else if (app.screen === 'title' || app.screen === 'garage' || app.screen === 'results') {
    newAttractGame(settings.car, app.screen === 'garage' ? effectiveGarageUpgrades() : career.equipped);
  }
  if (app.perfVisible) {
    telemetryTimer = 0;
    updateTelemetry(0);
  }
  return true;
}

function startRace(carId, modeOverride, mapOverride) {
  if (carId && CARS.some((c) => c.id === carId)) settings.car = carId;
  if (modeOverride && MODES.some((m) => m.id === modeOverride)) settings.mode = modeOverride;
  if (mapOverride && MAPS.some((m) => m.id === mapOverride)) settings.map = mapOverride;
  career.previewing = null;
  saveSettings();
  if (!world || world.mapId !== settings.map) {
    app.screen = 'loading'; // prevent recursive startRace inside switchMap
    switchMap(settings.map);
  }
  if (game) game.dispose();
  app.runs++;
  const seed = ((Date.now() & 0xfffff) ^ (app.runs * 7919)) | 1;
  game = createGame({
    world,
    carId: settings.car,
    upgrades: career.equipped,
    lang: settings.lang,
    mode: settings.mode,
    seed,
    attract: false,
    reducedMotion,
  });
  wireRace(game);
  acc = 0;
  app.finishedAt = -1;
  app.resultsShown = false;
  app.screen = 'race';
  input.setMode('drive');
  ui.show('hud', { fresh: true, lang: settings.lang, mode: settings.mode, mapId: settings.map, career });
  app.musicMode = '';
  setMusic('race');
}

function showTitle() {
  app.screen = 'title';
  career.previewing = null;
  input.setMode('menu');
  if (!world || world.mapId !== settings.map) switchMap(settings.map);
  if (!game || !game.attract || game.baseSpec.id !== settings.car) newAttractGame(settings.car);
  ui.show('title', {
    lang: settings.lang,
    best: bestForMode(settings.mode),
    muted: settings.muted,
    music: settings.music,
    mode: settings.mode,
    mapId: settings.map,
    career,
  });
  setMusic('menu');
}

function showGarage() {
  app.screen = 'garage';
  career.previewing = null;
  input.setMode('menu');
  if (!world || world.mapId !== settings.map) switchMap(settings.map);
  newAttractGame(settings.car, effectiveGarageUpgrades());
  ui.show('garage', {
    lang: settings.lang,
    cars: CARS,
    selected: settings.car,
    bests: bestsForGarage(settings.mode, settings.map),
    mode: settings.mode,
    mapId: settings.map,
    career,
  });
  setMusic('menu');
}

function openPause() {
  if (app.screen !== 'race' || !game || game.state === 'won' || game.state === 'lost') return;
  app.screen = 'pause';
  input.setMode('menu');
  const canEndShift = game.state === 'racing' && (game.mode === 'sandbox' || game.mode === 'endless');
  ui.show('pause', {
    lang: settings.lang,
    muted: settings.muted,
    music: settings.music,
    mode: game.mode,
    mapId: world.mapId,
    canEndShift,
  });
}

function raceLive() {
  return app.screen === 'race' && !!game && (game.state === 'racing' || game.state === 'countdown');
}

function resume() {
  if (app.screen !== 'pause') return;
  app.screen = 'race';
  input.setMode('drive');
  ui.show('hud', { lang: settings.lang, mode: game.mode, mapId: world.mapId });
  if (game.state === 'countdown' && game.countdown <= 3) ui.countdown(String(Math.max(1, Math.ceil(game.countdown))));
  last = performance.now();
}

function showResults() {
  const r = game.results();
  const key = scoreKey(game.mode, world.mapId || settings.map, game.baseSpec.id);
  const previous = bests[key] || 0;
  const newBest = r.score > previous;
  if (newBest) {
    bests[key] = r.score;
    storage.set('best', bests);
  }
  if (r.creditsEarned > 0) {
    career.points += r.creditsEarned;
    saveCareer();
  }
  app.screen = 'results';
  app.resultsShown = true;
  input.setMode('menu');
  ui.show('results', Object.assign({}, r, {
    lang: settings.lang,
    best: Math.max(previous, r.score),
    newBest,
    career,
  }));
}

function toggleMute() {
  settings.muted = !settings.muted;
  audio.setMuted(settings.muted);
  ui.setMuted(settings.muted);
  saveSettings();
}
function toggleMusic() {
  settings.music = !settings.music;
  audio.setMusicEnabled(settings.music);
  ui.setMusic(settings.music);
  saveSettings();
}

function handleUpgradeToggle(upgradeId) {
  const upDef = CAREER.upgrades.find((u) => u.id === upgradeId);
  if (!upDef) return;
  if (!career.unlocked[upgradeId]) {
    if (career.points >= upDef.cost) {
      career.points -= upDef.cost;
      career.unlocked[upgradeId] = true;
      career.previewing = null;
      if (upgradeId === 'livery') career.equipped.livery = 1;
      else career.equipped[upgradeId] = true;
      saveCareer();
      audio.play('pickup');
    } else {
      career.previewing = career.previewing === upgradeId ? null : upgradeId;
      audio.play('uiMove');
    }
  } else {
    career.previewing = null;
    if (upgradeId === 'livery') {
      career.equipped.livery = ((career.equipped.livery || 0) + 1) % upDef.presets.length;
    } else {
      career.equipped[upgradeId] = !career.equipped[upgradeId];
    }
    saveCareer();
    audio.play('uiSelect');
  }
  if (app.screen === 'garage') {
    newAttractGame(settings.car, effectiveGarageUpgrades());
  }
  ui.syncConfig({ career });
}

ui.onAction = (action, payload) => {
  if (app.screen === 'error' || app.screen === 'loading') return;
  switch (action) {
    case 'toggleLang':
      if (payload && payload.lang) {
        settings.lang = normalizeLang(payload.lang);
        saveSettings();
        if (game) game.setLang(settings.lang);
        if (app.screen === 'results' && game && !game.attract) {
          const r = game.results();
          const key = scoreKey(game.mode, world.mapId || settings.map, game.baseSpec.id);
          ui.show('results', Object.assign({}, r, { lang: settings.lang, best: bests[key] || r.score, newBest: false, career }));
        }
        audio.play('uiSelect');
      }
      break;
    case 'start':
      audio.play('uiSelect');
      showGarage();
      break;
    case 'pickCar':
      if (payload && CARS.some((c) => c.id === payload.carId) && payload.carId !== settings.car) {
        settings.car = payload.carId;
        saveSettings();
        audio.play('uiMove');
        if (app.screen === 'garage') newAttractGame(settings.car, effectiveGarageUpgrades());
      }
      break;
    case 'toggleUpgrade':
      if (payload && payload.upgradeId) handleUpgradeToggle(payload.upgradeId);
      break;
    case 'pickMode':
      if (payload && MODES.some((m) => m.id === payload.mode)) {
        settings.mode = payload.mode;
        saveSettings();
        audio.play('uiMove');
        ui.syncConfig({
          mode: settings.mode,
          mapId: settings.map,
          best: bestForMode(settings.mode),
          bests: bestsForGarage(settings.mode, settings.map),
          career,
        });
      }
      break;
    case 'pickMap':
      if (payload && MAPS.some((m) => m.id === payload.mapId)) {
        audio.play('uiSelect');
        switchMap(payload.mapId);
        ui.syncConfig({
          mode: settings.mode,
          mapId: settings.map,
          best: bestForMode(settings.mode),
          bests: bestsForGarage(settings.mode, settings.map),
          career,
        });
      }
      break;
    case 'spinCar':
      if (payload && view && typeof view.spinTurntable === 'function') {
        view.spinTurntable(payload.delta);
      }
      break;
    case 'go':
      audio.play('uiSelect');
      startRace(payload && CARS.some((c) => c.id === payload.carId) ? payload.carId : settings.car);
      break;
    case 'resume':
      audio.play('uiSelect');
      resume();
      break;
    case 'endShift':
      audio.play('uiSelect');
      if (app.screen === 'pause' && game && game.state === 'racing' && typeof game.endSession === 'function') {
        app.screen = 'race';
        input.setMode('drive');
        ui.show('hud', { lang: settings.lang, mode: game.mode, mapId: world.mapId });
        last = performance.now();
        if (game.endSession()) {
          app.finishedAt = time - 1.6;
        }
      } else if (app.screen === 'pause') {
        resume();
      }
      break;
    case 'restart':
      audio.play('uiSelect');
      startRace(settings.car);
      break;
    case 'quit':
      audio.play('uiBack');
      if (app.screen === 'results') showGarage();
      else showTitle();
      break;
    case 'toggleMute':
      toggleMute();
      audio.play('uiSelect');
      break;
    case 'toggleMusic':
      toggleMusic();
      audio.play('uiSelect');
      break;
    default:
      break;
  }
};

// Optional F9 hotkey to toggle debug telemetry stamp without URL reload.
window.addEventListener('keydown', (e) => {
  if (e.code === 'F9') {
    app.perfVisible = !app.perfVisible;
    if (!app.perfVisible) ui.setTelemetry('', false);
    else { telemetryTimer = 0; updateTelemetry(0); }
  }
});

input.onFirstGesture(() => {
  audio.unlock();
  audio.setMuted(settings.muted);
  audio.setMusicEnabled(settings.music);
  audio.music(app.musicMode || 'menu');
});

// ---------------------------------------------------------------- loop
const audioState = { active: false, rpm: 0, throttle: 0, speed: 0, skid: 0, surface: 'asphalt', airborne: false, boost: false, damage: 0 };

function frame(now) {
  raf = requestAnimationFrame(frame);
  let dt = (now - last) / 1000;
  last = now;
  if (!(dt > 0)) dt = 0;
  if (dt > 0.1) dt = 0.1;
  time += dt;

  if (app.screen === 'error') {
    try { input.update(dt); ui.update(dt); } catch (err) { /* already reporting an error */ }
    return;
  }

  try {
    input.update(dt);
    const screen = app.screen;

    if (input.pressed('mute')) toggleMute();
    if (screen === 'race') {
      if (input.pressed('pause')) openPause();
      if (input.pressed('camera')) {
        const L = getDict(settings.lang);
        ui.toast(fmtStr(L.toasts.cameraPrefix, { cam: view.cycleCamera().toUpperCase() }), { kind: 'info', key: 'camera' });
      }
      if (input.pressed('recover')) game.recover();
      if (input.pressed('repair')) game.repair();
      if (input.pressed('horn')) game.horn();
    } else {
      if (screen === 'pause' && input.pressed('pause')) resume();
      if (input.pressed('up') || input.pressed('down') || input.pressed('left') || input.pressed('right')) {
        audio.play('uiMove', { volume: 0.6 });
      }
    }
    ui.update(dt);

    // simulation: fixed steps; a brief slow-motion beat right after the finish
    if (app.screen !== 'pause' && game && !view.renderer.contextLost) {
      let scale = 1;
      if (app.finishedAt >= 0 && !reducedMotion && time - app.finishedAt < 1.3) scale = 0.35;
      acc += dt * scale;
      let steps = 0;
      const gi = game.input;
      while (acc >= SIM_DT && steps < MAX_STEPS_PER_FRAME) {
        gi.steer = input.steer;
        gi.throttle = input.throttle;
        gi.brake = input.brake;
        gi.handbrake = input.handbrake;
        gi.boost = input.boost;
        game.step(SIM_DT);
        acc -= SIM_DT;
        steps++;
      }
      if (acc > SIM_DT) acc = 0;
    }

    const viewMode = app.screen === 'title' || (app.screen === 'results' && game && game.attract)
      ? 'title'
      : app.screen === 'garage'
        ? 'garage'
        : 'race';
    view.render(game, clamp01(acc / SIM_DT), dt, time, viewMode);
    view.noteFrameTime(dt * 1000);
    if (app.perfVisible) updateTelemetry(dt);

    const racingScreen = app.screen === 'race' || app.screen === 'pause';
    if (app.screen === 'race') {
      const h = game.hud();
      ui.setHud(h);
      ui.drawMinimap(game.mapState());
      if (game.state === 'racing') setMusic(h.timeLow ? 'tense' : 'race');
      if (app.finishedAt >= 0 && !app.resultsShown && time - app.finishedAt > 2.4) showResults();
    }

    const p = game.player;
    audioState.active = racingScreen && app.screen === 'race' && (game.state === 'racing' || game.state === 'countdown');
    audioState.rpm = p.rpm01 || 0;
    audioState.throttle = clamp01(input.throttle);
    audioState.speed = clamp(Math.abs(p.speed) / p.spec.topSpeed, 0, 1);
    audioState.skid = p.onGround ? p.slip01 || 0 : 0;
    audioState.surface = p.surface || 'asphalt';
    audioState.airborne = !p.onGround;
    audioState.boost = !!p.boosting;
    audioState.damage = clamp01(1 - p.hp / p.maxHp);
    audio.update(dt, audioState);
  } catch (err) {
    console.error(err);
    fail('runtimeMsg');
  }
}

function startLoop() {
  if (raf || app.screen === 'error' || app.screen === 'loading') return;
  last = performance.now();
  raf = requestAnimationFrame(frame);
}
function stopLoop() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
}

let quietForBlur = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden || document.visibilityState === 'hidden') {
    stopLoop();
    audio.pause();
    if (raceLive()) openPause();
  } else {
    if (!quietForBlur) audio.resume();
    startLoop();
  }
});
window.addEventListener('blur', () => {
  if (!raceLive()) return;
  openPause();
  quietForBlur = true;
  audio.pause();
});
window.addEventListener('focus', () => {
  if (!quietForBlur) return;
  quietForBlur = false;
  if (!document.hidden) audio.resume();
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

// ---------------------------------------------------------------- boot
function boot() {
  ui.show('loading', { lang: settings.lang });
  ui.setMuted(settings.muted);
  ui.setMusic(settings.music);
  try {
    view = createView(canvas);
  } catch (err) {
    console.error(err);
    fail('webglMsg');
    return;
  }
  view.renderer.onContextLost = () => { if (raceLive()) openPause(); };

  setTimeout(() => {
    try {
      world = createWorld(WORLD.seed, settings.map);
      view.setWorld(world);
      const touchRoot = document.getElementById('touch') || document.getElementById('ui');
      if (touchRoot) input.attachTouch(touchRoot);
      app.screen = 'title';
      showTitle();
      startLoop();
    } catch (err) {
      console.error(err);
      fail('bootMsg');
    }
  }, 30);
}

// A small handle for automated playtests and debugging; the game itself never reads it.
globalThis.__crashQuota = {
  app, settings, career, input, ui, audio,
  get view() { return view; },
  get world() { return world; },
  get game() { return game; },
  switchMap,
  startRace,
  showTitle,
  showGarage,
  setLang(nextLang) {
    settings.lang = normalizeLang(nextLang);
    saveSettings();
    ui.setLang(settings.lang);
    if (game) game.setLang(settings.lang);
  },
  resourceCounts() {
    return view && view.renderer && typeof view.renderer.resourceCounts === 'function'
      ? view.renderer.resourceCounts()
      : null;
  },
};

boot();
