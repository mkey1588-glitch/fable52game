// Screens, HUD, callouts, 3D garage upgrade workshop, and bilingual (CN/EN) UI.
//
// V3 upgrades & V2.1 fixes:
//   - Complete zh/en i18n via src/sys/i18n.js with instant one-click language switch
//   - Garage 3D Upgrade Workshop (Heavy Bullbar, Rain Racing Tyres, Custom Liveries)
//     with live 3D turntable preview & real-time comparison bar updates
//   - Fixed Garage Left/Right keyboard nav (only intercepts when not on header/workshop buttons)
//   - Fixed Pause End-Shift button guard (shown strictly when canEndShift / state==='racing')
//   - Dynamic Sandbox FREE vs -3s/-8s cost labels in BOTH HUD hints and Controls Legend
//   - Perf telemetry stamp hidden by default (enabled only via ?perf=1 or toggle)
//   - Exposed clearMinimap() for leak-free world unload

import { RULES, MODES, MAPS, CARS, SURFACES, CAREER, DEFAULT_MODE, DEFAULT_MAP, buildConfiguredCarSpec } from '../game/config.js';
import { TOUCH_ICONS } from '../sys/input.js';
import { getDict, fmtStr, normalizeLang, DEFAULT_LANG } from '../sys/i18n.js';
import { createMinimap } from './minimap.js';

const SCREENS = ['loading', 'title', 'garage', 'hud', 'pause', 'results', 'error'];

const TOAST_LIFE = { time: 1500, score: 1500, info: 1600, warn: 1700, power: 1900, combo: 1900 };
const TOAST_POOL = 5;
const TOAST_VISIBLE = 3;
const TOAST_VISIBLE_SMALL = 2;
const SMALL_WINDOW_W = 500;
const SMALL_WINDOW_H = 600;
const POWER_POOL = 4;

const METRIC_DEFS = [
  {
    id: 'impact',
    raw: (c) => c.mass * (c.ramPower || 1),
    norm: (c) => (c.mass * (c.ramPower || 1)) / 3250,
    text: (c) => (c.mass / 1000).toFixed(2) + 't · ' + (c.ramPower || 1).toFixed(2) + 'x',
  },
  {
    id: 'speed',
    raw: (c) => Math.round(c.topSpeed * 3.6),
    norm: (c) => (c.topSpeed * 3.6 - 115) / 80,
    text: (c) => Math.round(c.topSpeed * 3.6) + ' km/h',
  },
  {
    id: 'armour',
    raw: (c) => c.maxHp,
    norm: (c) => c.maxHp / 195,
    text: (c) => c.maxHp + ' HP',
  },
  {
    id: 'accel',
    raw: (c) => c.accel,
    norm: (c) => (c.accel - 6) / 9.5,
    text: (c) => c.accel.toFixed(1) + ' m/s²',
  },
];

const DIGIT = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
const NUM = [];
for (let i = 0; i < 400; i++) NUM.push(String(i));
function numStr(n) {
  return n >= 0 && n < 400 && n === (n | 0) ? NUM[n] : String(n);
}

function formatInt(value) {
  let n = Math.round(Number(value) || 0);
  const neg = n < 0;
  if (neg) n = -n;
  let s = String(n);
  let out = '';
  while (s.length > 3) {
    out = ',' + s.slice(-3) + out;
    s = s.slice(0, -3);
  }
  return (neg ? '-' : '') + s + out;
}

function isLight(hex) {
  if (typeof hex !== 'string' || hex.length < 7) return true;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return r * 0.299 + g * 0.587 + b * 0.114 > 140;
}

const clamp01 = (v) => (v > 0 ? (v < 1 ? v : 1) : 0);

// ------------------------------------------------------------------ markup
const CHEVRON_L = TOUCH_ICONS.left;
const CHEVRON_R = TOUCH_ICONS.right;
const WARN_ICON = '<svg viewBox="0 0 48 44" width="48" height="44" aria-hidden="true" focusable="false">'
  + '<path fill="#1d1d21" d="M24 1.5 47 42.5H1z"/><path fill="#ffc61a" d="M24 8.5 40.8 38.8H7.2z"/>'
  + '<path fill="#1d1d21" d="M21.6 17h4.8l-.9 12h-3zM24 31.2a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8z"/></svg>';

const LOGO = (refTag) => '<h1 class="logo" aria-label="Crash Quota">'
  + '<span class="logo-plate" aria-hidden="true"><span class="logo-w1">CRASH</span>'
  + '<span class="logo-w2">QU<i class="logo-o"></i>TA</span></span>'
  + '<span class="logo-tag" data-i18n-tag="' + refTag + '" aria-hidden="true"></span></h1>';

const key = (label, wide) => '<kbd class="key' + (wide ? ' key-wide' : '') + '">' + label + '</kbd>';
const keyRow = (keys, i18nKey, extraHtml = '') => '<li><span class="keys">' + keys + '</span><span class="key-what"><span data-kc="' + i18nKey + '"></span>' + extraHtml + '</span></li>';

const KEY_LEGEND = '<ul class="keylist">'
  + keyRow(key('W') + key('&uarr;'), 'gas')
  + keyRow(key('S') + key('&darr;'), 'brake')
  + keyRow(key('A') + key('D') + key('&larr;') + key('&rarr;'), 'steer')
  + keyRow(key('Space', true), 'handbrake')
  + keyRow(key('Shift', true) + key('N'), 'boost')
  + keyRow(key('R'), 'recover', ' <em data-cost-recover>&minus;' + RULES.cost.recover + ' s</em>')
  + keyRow(key('F'), 'repair', ' <em data-cost-repair>&minus;' + RULES.cost.repair + ' s</em>')
  + keyRow(key('C'), 'camera')
  + keyRow(key('H'), 'horn')
  + keyRow(key('M'), 'mute')
  + keyRow(key('P') + key('Esc', true), 'pause')
  + '</ul><p class="legend-note" data-kc="gamepadNote"></p>';

const pu = (icon) => '<i class="pu">' + icon + '</i>';
const TOUCH_LEGEND = '<div class="pad" aria-hidden="true">'
  + '<div class="pad-row pad-top"><span class="pad-group">' + pu(TOUCH_ICONS.pause) + pu(TOUCH_ICONS.camera) + '</span>'
  + '<span class="pad-group">' + pu(TOUCH_ICONS.recover) + pu(TOUCH_ICONS.repair) + pu(TOUCH_ICONS.mute) + '</span></div>'
  + '<div class="pad-row pad-bottom"><span class="pad-steer"><i class="pb">' + CHEVRON_L + '</i><i class="pb">' + CHEVRON_R + '</i></span>'
  + '<span class="pad-pedals"><i class="pm">Drift</i><i class="pm">Boost</i><i class="pb">Brake</i><i class="pb pb-gas">Gas</i></span></div>'
  + '</div>'
  + '<ul class="pad-notes">'
  + '<li><b data-kc="touchLeftB"></b> <span data-kc="touchLeft"></span></li>'
  + '<li><b data-kc="touchRightB"></b> <span data-kc="touchRight"></span></li>'
  + '<li><b data-kc="touchTopB"></b> <span data-touch-top></span></li>'
  + '</ul>';

const legend = (cls, tabs) => '<div class="legend ' + cls + '" data-legend data-tab="keys">'
  + '<div class="legend-head"><h2 class="stencil" data-kc="heading"></h2>'
  + (tabs
    ? '<div class="tabs"><button type="button" class="tab" data-act="tab" data-tab="keys" data-nav aria-pressed="true" data-kc="tabKeys"></button>'
      + '<button type="button" class="tab" data-act="tab" data-tab="touch" data-nav aria-pressed="false" data-kc="tabTouch"></button></div>'
    : '')
  + '</div><div class="legend-pane legend-keys">' + KEY_LEGEND + '</div>'
  + '<div class="legend-pane legend-touch">' + TOUCH_LEGEND + '</div></div>';

const toggle = (act, name) => '<button type="button" class="btn btn-small btn-toggle" data-act="' + act + '" data-toggle="' + name + '" data-nav aria-pressed="true">'
  + '<span class="toggle-lbl" data-tlbl="' + name + '"></span><i class="lamp" aria-hidden="true"></i><b class="toggle-state"></b></button>';
const toggles = () => '<div class="btn-row toggles">'
  + '<button type="button" class="btn btn-small only-compact" data-act="controls" data-nav data-tlbl="controls"></button>'
  + toggle('toggleMute', 'sound') + toggle('toggleMusic', 'music') + '</div>';

const DRIVE_STRIP = '<div class="drive-strip" data-legend data-tab="keys" role="note" aria-label="Driving controls">'
  + '<p class="strip-keys">'
  + '<span class="strip-item"><span class="keys">' + key('W') + key('A') + key('S') + key('D') + '</span>'
  + '<span data-kc="stripDrive"></span></span>'
  + '<span class="strip-item">' + key('Space', true) + '<span data-kc="stripDrift"></span></span>'
  + '<span class="strip-item">' + key('Shift', true) + '<span data-kc="stripBoost"></span></span>'
  + '<span class="strip-item">' + key('F') + '<span data-kc="stripRepair"></span></span>'
  + '<span class="strip-item">' + key('P') + '<span data-kc="stripPause"></span></span></p>'
  + '<p class="strip-touch"><span class="strip-item"><b data-kc="touchLeftB"></b><span data-kc="touchLeft"></span></span>'
  + '<span class="strip-item"><b data-kc="touchRightB"></b><span data-kc="touchRight"></span></span></p></div>';

const goal = (name) => '<div class="goal goal-' + name + '" data-ref="goal-' + name + '"><span class="lbl" data-ref="goalLbl-' + name + '"></span>'
  + '<b class="goal-n" data-ref="goalN-' + name + '">0/0</b><i class="bar"><i data-ref="goalBar-' + name + '"></i></i></div>';

const modeButtonsMarkup = (compact) => '<div class="mode-pills' + (compact ? ' mode-pills-compact' : '') + '" role="group" aria-label="Shift mode">'
  + MODES.map((m) => '<button type="button" class="pill pill-mode" data-act="pickMode" data-mode="' + m.id + '" data-nav aria-pressed="false">'
    + '<span class="pill-tag" data-mtag="' + m.id + '"></span><b class="pill-title" data-mname="' + m.id + '"></b></button>').join('')
  + '</div>';

const mapButtonsMarkup = (compact) => '<div class="map-pills' + (compact ? ' map-pills-compact' : '') + '" role="group" aria-label="Proving ground">'
  + MAPS.map((mp) => '<button type="button" class="pill pill-map" data-act="pickMap" data-map="' + mp.id + '" data-nav aria-pressed="false">'
    + '<span class="pill-top"><b class="pill-title" data-mpname="' + mp.id + '"></b><span class="pill-code">' + mp.short + '</span></span>'
    + (compact ? '' : '<span class="pill-sub" data-mpsub="' + mp.id + '"></span>')
    + '</button>').join('')
  + '</div>';

const metricRowsMarkup = () => '<ul class="car-metrics" data-ref="carStats">'
  + METRIC_DEFS.map((m) => '<li class="metric-row" data-metric="' + m.id + '">'
    + '<div class="metric-head"><span class="lbl" data-mlbl="' + m.id + '"></span>'
    + '<span class="metric-val-wrap"><b class="metric-val" data-mval="' + m.id + '"></b><i class="metric-peak" data-mpeak="' + m.id + '" hidden>MAX</i></span></div>'
    + '<div class="metric-track" data-mtrack="' + m.id + '">'
    + '<i class="metric-fill" data-mfill="' + m.id + '"></i>'
    + '<span class="metric-ticks" data-mticks="' + m.id + '"></span>'
    + '</div></li>').join('')
  + '</ul>';

const workshopMarkup = () => '<aside class="garage-workshop sign" data-ref="workshop" aria-label="Upgrade workshop">'
  + '<div class="ws-head"><span class="stencil" data-ref="wsTitle"></span>'
  + '<span class="ws-credits" data-ref="wsCredits">0</span></div>'
  + '<div class="ws-list">'
  + CAREER.upgrades.map((u) => '<button type="button" class="ws-item" data-act="toggleUpgrade" data-upgrade="' + u.id + '" data-nav aria-pressed="false">'
    + '<div class="ws-row-top"><b class="ws-name" data-uname="' + u.id + '"></b><span class="ws-badge" data-ubadge="' + u.id + '"></span></div>'
    + '<span class="ws-desc" data-udesc="' + u.id + '"></span>'
    + '</button>').join('')
  + '</div></aside>';

const TEMPLATE = ''
  // ---- Top-right language toggle (shown on menu/pause/results screens, hidden on HUD/loading/error)
  + '<button type="button" class="lang-btn" data-act="toggleLang" data-ref="langBtn" data-nav hidden><span class="lang-globe" aria-hidden="true">&#x1F310;</span><b data-ref="langBtnLbl">EN</b></button>'

  // ---- HUD
  + '<div class="hud" data-ref="hud" hidden>'
  + '<div class="hud-vignette" aria-hidden="true"></div>'
  + '<div class="hud-score plate"><div class="score-row"><span class="lbl" data-ref="hudScoreLbl"></span><b class="score-val" data-ref="score">0</b></div>'
  + '<div class="lap-row"><span class="lap-item"><span class="lbl" data-ref="hudLapLbl"></span><b data-ref="lap">1</b><i>/</i><span data-ref="laps">3</span></span>'
  + '<span class="lap-item"><span class="lbl" data-ref="hudGateLbl"></span><b data-ref="gate">0</b><i>/</i><span data-ref="gates">10</span></span></div></div>'
  + '<div class="hud-clock">'
  + '<div class="hud-mode-badge" data-ref="hudModeBadge"></div>'
  + '<div class="clock" data-ref="clock" role="timer" aria-label="Shift clock">'
  + '<span class="cd" data-ref="c0">0</span><span class="cd" data-ref="c1">0</span><span class="cs">:</span>'
  + '<span class="cd" data-ref="c2">0</span><span class="cd" data-ref="c3">0</span><span class="cs cs-dot">.</span><span class="cd cd-t" data-ref="c4">0</span></div></div>'
  + '<div class="hud-stack" aria-hidden="true">'
  + '<div class="combo" data-ref="combo" hidden><b class="combo-n" data-ref="comboN">x2</b><span class="combo-name" data-ref="comboName"></span>'
  + '<i class="combo-bar"><i data-ref="comboBar"></i></i></div>'
  + '<div class="wrongway" data-ref="wrongway" hidden><span data-ref="wrongWayLbl"></span></div>'
  + '<div class="toasts" data-ref="toasts"></div></div>'
  + '<div class="hud-goals plate">'
  + '<div class="goals-head" data-ref="goalsHead" hidden><span class="lbl" data-ref="waveLbl"></span></div>'
  + goal('laps') + goal('wrecks') + goal('dummies')
  + '<div class="roster" data-ref="roster" aria-hidden="true"></div></div>'
  + '<div class="hud-power" data-ref="power" aria-hidden="true"></div>'
  + '<div class="hud-map plate"><canvas class="minimap" data-ref="map" aria-hidden="true"></canvas></div>'
  + '<div class="hud-gauges plate"><div class="speed"><b data-ref="speed">0</b><span class="lbl">km/h</span></div>'
  + '<div class="meters"><div class="meter meter-nitro" data-ref="nitroBox"><i class="bar"><i data-ref="nitro"></i></i><span class="meter-lbl" data-ref="hudNitroLbl"></span></div>'
  + '<div class="meter meter-damage" data-ref="damageBox" data-level="0"><i class="bar"><i data-ref="damage"></i></i><span class="meter-lbl" data-ref="hudDamageLbl"></span></div>'
  + '<div class="hud-substatus"><span class="surf-tag" data-ref="surfTag"></span>'
  + '<span class="loc-dmg" data-ref="locDmg" hidden></span></div></div></div>'
  + '<div class="hud-hint" data-ref="hudHint" aria-hidden="true">' + key('P') + '<span data-ref="hintPause"></span>'
  + key('R') + '<span data-ref="hintRecover"></span>'
  + key('F') + '<span data-ref="hintRepair"></span>'
  + key('C') + '<span data-ref="hintCam"></span>' + key('M') + '<span data-ref="hintMute"></span></div>'
  + '</div>'
  + '<div class="countdown" data-ref="countdown" aria-hidden="true" hidden></div>'

  // ---- loading
  + '<section class="screen screen-loading" data-screen="loading" hidden><div class="poster">' + LOGO('load')
  + '<p class="loading-hint" data-ref="loadHint"></p>'
  + '<div class="loadbar" data-ref="loadBar" role="progressbar" aria-label="Loading"><i data-ref="loadFill"></i></div></div></section>'

  // ---- title
  + '<section class="screen screen-title" data-screen="title" hidden><div class="title-grid">'
  + '<header class="title-head">' + LOGO('title') + '</header>'
  + '<div class="title-brief sign">'
  + '<div class="picker-block"><span class="stencil picker-label" data-ref="modeStepLbl"></span>' + modeButtonsMarkup(false) + '</div>'
  + '<div class="picker-block"><span class="stencil picker-label" data-ref="mapStepLbl"></span>' + mapButtonsMarkup(false) + '</div>'
  + '<div class="ways-box"><p class="premise" data-ref="titleBlurb"></p>'
  + '<ol class="ways">'
  + '<li><span class="tag tag-laps" data-ref="wayTag0"></span><span class="way-text" data-ref="way0"></span></li>'
  + '<li><span class="tag tag-wrecks" data-ref="wayTag1"></span><span class="way-text" data-ref="way1"></span></li>'
  + '<li><span class="tag tag-dummies" data-ref="wayTag2"></span><span class="way-text" data-ref="way2"></span></li>'
  + '</ol><p class="ways-note" data-ref="waysNote"></p></div></div>'
  + '<div class="title-legend sign only-roomy">' + legend('legend-full', true) + '</div>'
  + '<div class="title-actions"><p class="best" data-ref="titleBest"></p>'
  + '<button type="button" class="btn btn-big" data-act="start" data-ref="titleStartBtn" data-nav data-first></button>'
  + toggles()
  + '<a class="arcade-link" href="/" data-ref="arcadeLink" data-nav></a></div>'
  + '</div></section>'

  // ---- garage
  + '<section class="screen screen-garage" data-screen="garage" hidden>'
  + '<header class="garage-head"><button type="button" class="btn btn-small btn-back" data-act="quit" data-nav>' + CHEVRON_L + '<span data-ref="garageBackLbl"></span></button>'
  + '<div class="garage-center-head"><h2 class="banner" data-ref="garageBanner"></h2>'
  + '<div class="garage-subbar"><span class="turntable-badge" data-ref="garageContext"></span>'
  + mapButtonsMarkup(true) + '</div></div>'
  + '<div class="garage-tabs-wrap"><div class="car-tabs" data-ref="carTabs" role="group" aria-label="Vehicles"></div>'
  + '<span class="garage-count" data-ref="carCount" aria-hidden="true">1 / 3</span></div></header>'
  + '<button type="button" class="arrow-btn arrow-prev" data-act="prevCar" aria-label="Previous car" tabindex="-1">' + CHEVRON_L + '</button>'
  + '<div class="garage-mid-right">' + workshopMarkup()
  + '<button type="button" class="arrow-btn arrow-next" data-act="nextCar" aria-label="Next car" tabindex="-1">' + CHEVRON_R + '</button></div>'
  + '<div class="garage-card sign" data-ref="carCard"><div class="car-id"><span class="car-num" data-ref="carNum" aria-hidden="true">8</span>'
  + '<div class="car-text"><h3 class="car-name" data-ref="carName"></h3><p class="car-blurb" data-ref="carBlurb"></p></div></div>'
  + metricRowsMarkup()
  + DRIVE_STRIP + '<div class="car-foot"><p class="car-best" data-ref="carBest"></p>'
  + '<button type="button" class="btn btn-big" data-act="go" data-ref="garageLaunchBtn" data-nav data-first></button></div></div>'
  + '</section>'

  // ---- pause
  + '<section class="screen screen-pause" data-screen="pause" hidden><div class="pause-box sign sign-striped">'
  + '<h2 class="sign-title" data-ref="pauseTitle"></h2>'
  + '<div class="pause-btns"><button type="button" class="btn btn-big" data-act="resume" data-ref="btnResume" data-nav data-first></button>'
  + '<button type="button" class="btn btn-settle" data-act="endShift" data-ref="btnEndShift" data-nav hidden></button>'
  + '<button type="button" class="btn" data-act="restart" data-ref="btnRestart" data-nav></button>'
  + '<button type="button" class="btn" data-act="quit" data-ref="btnQuit" data-nav></button></div>'
  + '<div class="pause-side">' + toggles() + '<div class="only-roomy">' + legend('legend-mini', false) + '</div></div>'
  + '</div></section>'

  // ---- results
  + '<section class="screen screen-results" data-screen="results" hidden><div class="results-box" data-ref="results" data-won="1">'
  + '<div class="verdict"><span class="verdict-kicker" data-ref="verdictKicker"></span>'
  + '<h2 class="verdict-title" data-ref="verdictTitle"></h2><p class="verdict-sub" data-ref="verdictSub"></p></div>'
  + '<div class="results-score sign"><div class="rs-main"><span class="lbl" data-ref="resScoreLbl"></span><b class="rs-score" data-ref="resScore">0</b>'
  + '<span class="newbest" data-ref="newBest" hidden></span><span class="rs-credits" data-ref="resCredits"></span></div>'
  + '<div class="rs-side"><span><span class="lbl" data-ref="resBestLbl"></span> <b data-ref="resBest">0</b></span><span class="rs-car"><span class="lbl" data-ref="resCarLbl"></span> <b data-ref="resCar"></b></span></div></div>'
  + '<dl class="results-stats sign" data-ref="resStats"></dl>'
  + '<div class="results-switch sign"><div class="rs-switch-row"><span class="lbl" data-ref="resNextModeLbl"></span>' + modeButtonsMarkup(true) + '</div>'
  + '<div class="rs-switch-row"><span class="lbl" data-ref="resNextMapLbl"></span>' + mapButtonsMarkup(true) + '</div></div>'
  + '<div class="btn-row results-btns"><button type="button" class="btn btn-big" data-act="restart" data-ref="resPlayAgainBtn" data-nav data-first></button>'
  + '<button type="button" class="btn" data-act="quit" data-ref="resChangeCarBtn" data-nav></button></div>'
  + '</div></section>'

  // ---- error
  + '<section class="screen screen-error" data-screen="error" hidden><div class="poster"><div class="error-box sign sign-striped">'
  + '<div class="error-icon">' + WARN_ICON + '</div><h2 class="sign-title" data-ref="errTitle"></h2>'
  + '<p class="error-msg" data-ref="errorMsg"></p>'
  + '<button type="button" class="btn" data-act="reload" data-ref="errTryBtn" data-nav data-first></button></div></div></section>'

  // ---- controls sheet
  + '<section class="screen screen-controls" data-screen="controls" hidden><div class="controls-box sign">'
  + legend('legend-full', true)
  + '<button type="button" class="btn" data-act="closeControls" data-ref="gotItBtn" data-nav data-first></button></div></section>'

  // ---- opt-in debug telemetry (?perf=1 only; hidden in production)
  + '<div class="perf-stamp" data-ref="perfStamp" aria-hidden="true" hidden></div>';

export function createUI(opts = {}) {
  const input = opts.input || null;
  const d = opts.doc || (typeof document !== 'undefined' ? document : null);
  if (!d) throw new Error('createUI needs a document');
  const host = opts.root || d.getElementById('ui') || d.body;
  const view = d.defaultView || globalThis;
  const reduced = typeof view.matchMedia === 'function' && view.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clock = () => (view.performance ? view.performance.now() : Date.now());

  const boot = host.querySelector('[data-boot]');
  if (boot) boot.remove();

  const layer = d.createElement('div');
  layer.className = 'ui';
  layer.innerHTML = TEMPLATE;
  host.appendChild(layer);

  const refs = {};
  for (const el of layer.querySelectorAll('[data-ref]')) refs[el.getAttribute('data-ref')] = el;
  const screens = {};
  for (const el of layer.querySelectorAll('[data-screen]')) screens[el.getAttribute('data-screen')] = el;
  const legends = layer.querySelectorAll('[data-legend]');
  const tabs = layer.querySelectorAll('[data-act="tab"]');
  const soundToggles = layer.querySelectorAll('[data-toggle="sound"]');
  const musicToggles = layer.querySelectorAll('[data-toggle="music"]');
  const modeBtns = layer.querySelectorAll('[data-act="pickMode"]');
  const mapBtns = layer.querySelectorAll('[data-act="pickMap"]');
  const upgradeBtns = layer.querySelectorAll('[data-act="toggleUpgrade"]');
  const logoTags = layer.querySelectorAll('[data-i18n-tag]');
  const kcNodes = layer.querySelectorAll('[data-kc]');
  const costRecoverNodes = layer.querySelectorAll('[data-cost-recover]');
  const costRepairNodes = layer.querySelectorAll('[data-cost-repair]');
  const touchTopNodes = layer.querySelectorAll('[data-touch-top]');
  const toggleLblNodes = layer.querySelectorAll('[data-tlbl]');

  const metricDom = {};
  for (const m of METRIC_DEFS) {
    metricDom[m.id] = {
      lbl: layer.querySelector('[data-mlbl="' + m.id + '"]'),
      val: layer.querySelector('[data-mval="' + m.id + '"]'),
      peak: layer.querySelector('[data-mpeak="' + m.id + '"]'),
      fill: layer.querySelector('[data-mfill="' + m.id + '"]'),
      ticks: layer.querySelector('[data-mticks="' + m.id + '"]'),
    };
  }

  const upgradeDom = {};
  for (const u of CAREER.upgrades) {
    upgradeDom[u.id] = {
      btn: layer.querySelector('[data-upgrade="' + u.id + '"]'),
      name: layer.querySelector('[data-uname="' + u.id + '"]'),
      desc: layer.querySelector('[data-udesc="' + u.id + '"]'),
      badge: layer.querySelector('[data-ubadge="' + u.id + '"]'),
    };
  }

  const minimap = createMinimap(refs.map);

  let current = '';
  let sheetOpen = false;
  let sheetReturn = null;
  let sheetUnder = null;
  let focusEl = null;
  let lockUntil = 0;
  let shownFrame = -1;
  let skipNav = false;
  let muted = false;
  let music = true;
  let legendTab = '';
  let legendPicked = false;
  let touchLayout = null;
  let lastRunEl = null;
  let lastRunAt = -1e9;
  let lang = normalizeLang(opts.lang || DEFAULT_LANG);
  let L = getDict(lang);
  let activeMode = DEFAULT_MODE;
  let activeMap = DEFAULT_MAP;
  let lastTitleBest = 0;
  let lastResultsData = null;
  let careerState = {
    points: CAREER.starterCredits,
    unlocked: { bullbar: false, rainTyres: false, livery: false },
    equipped: { bullbar: false, rainTyres: false, livery: 0 },
    previewing: null,
  };
  const garage = { cars: [], index: 0, bests: {}, carBtns: [] };
  const score = { active: false, t: 0, to: 0, timer: 0 };

  const ui = {
    onAction: null,
    screen: '',
    el: layer,
    get lang() { return lang; },
    show,
    update,
    setHud,
    toast,
    countdown,
    drawMinimap,
    clearMinimap() { minimap.clearWorld(); },
    setMuted,
    setMusic,
    setLang,
    syncConfig,
    setTelemetry(text, visible = false) {
      if (!refs.perfStamp) return;
      refs.perfStamp.hidden = !visible;
      if (visible && refs.perfStamp.textContent !== text) refs.perfStamp.textContent = text;
    },
  };

  function emit(action, payload) {
    if (typeof ui.onAction === 'function') ui.onAction(action, payload);
  }

  function effectiveUpgrades() {
    const eq = Object.assign({}, careerState.equipped);
    if (careerState.previewing === 'bullbar') eq.bullbar = true;
    else if (careerState.previewing === 'rainTyres') eq.rainTyres = true;
    else if (careerState.previewing === 'livery' && !(eq.livery > 0)) eq.livery = 1;
    return eq;
  }

  // ------------------------------------------------------------------ i18n painting
  function paintLegendCosts(isSb) {
    const recTxt = isSb ? L.common.free : '&minus;' + RULES.cost.recover + ' s';
    const repTxt = isSb ? L.common.free : '&minus;' + RULES.cost.repair + ' s';
    for (const el of costRecoverNodes) el.innerHTML = recTxt;
    for (const el of costRepairNodes) el.innerHTML = repTxt;
    for (const el of touchTopNodes) {
      el.innerHTML = fmtStr(L.controls.touchTop, {
        recover: '<em>' + recTxt + '</em>',
        repair: '<em>' + repTxt + '</em>',
      });
    }
    if (refs.hintPause) refs.hintPause.textContent = L.controls.stripPause;
    if (refs.hintCam) refs.hintCam.textContent = L.controls.camera;
    if (refs.hintMute) refs.hintMute.textContent = L.controls.mute;
    if (refs.hintRecover) refs.hintRecover.innerHTML = L.controls.recover + ' <em>' + recTxt + '</em>';
    if (refs.hintRepair) refs.hintRepair.innerHTML = L.controls.repair + ' <em>' + repTxt + '</em>';
  }

  function paintStaticI18n() {
    if (d.documentElement) d.documentElement.lang = L.meta.htmlLang;
    if (d.title !== undefined) d.title = L.meta.pageTitle;
    if (refs.langBtnLbl) refs.langBtnLbl.textContent = L.common.langSwitch;
    if (refs.langBtn) refs.langBtn.setAttribute('aria-label', L.common.langAria);
    for (const el of logoTags) el.textContent = L.loading.tagline;
    if (refs.loadHint && current === 'loading') refs.loadHint.textContent = L.loading.hint;

    for (const el of kcNodes) {
      const k = el.getAttribute('data-kc');
      if (L.controls[k] !== undefined) el.textContent = L.controls[k];
    }
    for (const el of toggleLblNodes) {
      const k = el.getAttribute('data-tlbl');
      if (L.common[k] !== undefined) el.textContent = L.common[k];
    }
    paintToggle(soundToggles, !muted);
    paintToggle(musicToggles, music);

    // Title
    if (refs.modeStepLbl) refs.modeStepLbl.textContent = L.title.modeStep;
    if (refs.mapStepLbl) refs.mapStepLbl.textContent = L.title.mapStep;
    if (refs.titleStartBtn) refs.titleStartBtn.textContent = L.title.startBtn;
    if (refs.arcadeLink) refs.arcadeLink.textContent = L.title.arcadeLink;

    // Mode & Map button texts
    for (const m of MODES) {
      const mLoc = L.modes[m.id];
      if (!mLoc) continue;
      for (const el of layer.querySelectorAll('[data-mtag="' + m.id + '"]')) el.textContent = mLoc.tag;
      for (const el of layer.querySelectorAll('[data-mname="' + m.id + '"]')) el.textContent = mLoc.name;
    }
    for (const mp of MAPS) {
      const mpLoc = L.maps[mp.id];
      if (!mpLoc) continue;
      for (const el of layer.querySelectorAll('[data-mpname="' + mp.id + '"]')) el.textContent = mpLoc.name;
      for (const el of layer.querySelectorAll('[data-mpsub="' + mp.id + '"]')) el.textContent = mpLoc.frictionHint;
    }

    // Garage
    if (refs.garageBackLbl) refs.garageBackLbl.textContent = L.common.back;
    if (refs.garageBanner) refs.garageBanner.textContent = L.garage.banner;
    if (refs.garageLaunchBtn) refs.garageLaunchBtn.textContent = L.garage.launchBtn;
    if (refs.wsTitle) refs.wsTitle.textContent = L.garage.upgradesTitle;
    for (const m of METRIC_DEFS) {
      if (metricDom[m.id].lbl) metricDom[m.id].lbl.textContent = L.garage.metrics[m.id] || m.id;
      if (metricDom[m.id].peak) metricDom[m.id].peak.textContent = L.common.max;
    }

    // HUD static labels
    if (refs.hudScoreLbl) refs.hudScoreLbl.textContent = L.hud.score;
    if (refs.hudLapLbl) refs.hudLapLbl.textContent = L.hud.lap;
    if (refs.hudGateLbl) refs.hudGateLbl.textContent = L.hud.gate;
    if (refs['goalLbl-laps']) refs['goalLbl-laps'].textContent = L.hud.laps;
    if (refs['goalLbl-wrecks']) refs['goalLbl-wrecks'].textContent = L.hud.wrecks;
    if (refs['goalLbl-dummies']) refs['goalLbl-dummies'].textContent = L.hud.dummies;
    if (refs.hudNitroLbl) refs.hudNitroLbl.textContent = L.hud.nitro;
    if (refs.hudDamageLbl) refs.hudDamageLbl.textContent = L.hud.damage;
    if (refs.wrongWayLbl) refs.wrongWayLbl.textContent = L.hud.wrongWay;

    // Pause
    if (refs.pauseTitle) refs.pauseTitle.textContent = L.pause.title;
    if (refs.btnResume) refs.btnResume.textContent = L.pause.resume;
    if (refs.btnEndShift) refs.btnEndShift.textContent = L.pause.endShift;
    if (refs.btnRestart) refs.btnRestart.textContent = L.pause.restart;
    if (refs.btnQuit) refs.btnQuit.textContent = L.pause.quit;

    // Results
    if (refs.resScoreLbl) refs.resScoreLbl.textContent = L.results.score;
    if (refs.resBestLbl) refs.resBestLbl.textContent = L.results.best;
    if (refs.resCarLbl) refs.resCarLbl.textContent = L.results.car;
    if (refs.newBest) refs.newBest.textContent = L.results.newBest;
    if (refs.resNextModeLbl) refs.resNextModeLbl.textContent = L.results.nextMode;
    if (refs.resNextMapLbl) refs.resNextMapLbl.textContent = L.results.nextMap;
    if (refs.resPlayAgainBtn) refs.resPlayAgainBtn.textContent = L.results.playAgain;
    if (refs.resChangeCarBtn) refs.resChangeCarBtn.textContent = L.results.changeCar;

    // Error & Controls sheet
    if (refs.errTitle) refs.errTitle.textContent = L.error.title;
    if (refs.errTryBtn) refs.errTryBtn.textContent = L.error.tryAgain;
    if (refs.gotItBtn) refs.gotItBtn.textContent = L.common.gotIt;

    // Invalidate HUD string caches so next setHud() repaints in new language
    hc.badge = '';
    hc.waveText = null;
    hc.surface = '';
    hc.locText = '';
    hc.sandbox = null;

    paintLegendCosts(activeMode === 'sandbox');
    paintModeAndMap(lastTitleBest);
    paintWorkshop();
    if (current === 'garage') {
      buildGarageTabsAndTicks();
      paintCar(0);
    } else if (current === 'results' && lastResultsData) {
      fillResults(lastResultsData, true);
    }
  }

  function setLang(nextLang) {
    const nl = normalizeLang(nextLang);
    if (nl === lang && d.documentElement.lang === L.meta.htmlLang) return;
    lang = nl;
    L = getDict(lang);
    paintStaticI18n();
  }

  // ------------------------------------------------------------------ mode, map & workshop sync
  function paintModeAndMap(bestVal) {
    if (bestVal !== undefined) lastTitleBest = bestVal || 0;
    const mLoc = L.modes[activeMode] || L.modes.standard;

    for (const el of modeBtns) {
      const on = el.getAttribute('data-mode') === activeMode;
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
      el.classList.toggle('is-active', on);
    }
    for (const el of mapBtns) {
      const on = el.getAttribute('data-map') === activeMap;
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
      el.classList.toggle('is-active', on);
    }

    if (refs.titleBlurb) refs.titleBlurb.textContent = mLoc.blurb;
    if (refs.way0 && mLoc.objectives) {
      refs.way0.textContent = mLoc.objectives[0] || '';
      refs.way1.textContent = mLoc.objectives[1] || '';
      refs.way2.textContent = mLoc.objectives[2] || '';
    }
    if (refs.wayTag0 && mLoc.wayTags) {
      refs.wayTag0.textContent = mLoc.wayTags[0] || '';
      refs.wayTag1.textContent = mLoc.wayTags[1] || '';
      refs.wayTag2.textContent = mLoc.wayTags[2] || '';
    }
    if (refs.waysNote) refs.waysNote.textContent = mLoc.note;
    if (refs.garageContext) {
      refs.garageContext.textContent = fmtStr(L.garage.turntableSub, { mode: mLoc.name });
    }
    if (refs.titleBest) {
      refs.titleBest.textContent = lastTitleBest > 0
        ? fmtStr(L.title.bestScore, { score: formatInt(lastTitleBest) })
        : fmtStr(L.title.noBest, { mode: mLoc.name });
    }
    paintLegendCosts(activeMode === 'sandbox');
  }

  function paintWorkshop() {
    if (refs.wsCredits) {
      refs.wsCredits.textContent = formatInt(careerState.points) + ' ' + L.common.creditsUnit;
    }
    for (const u of CAREER.upgrades) {
      const dom = upgradeDom[u.id];
      const uLoc = L.upgrades[u.id];
      if (!dom || !uLoc) continue;
      const owned = !!careerState.unlocked[u.id];
      const eq = u.id === 'livery' ? careerState.equipped.livery > 0 : !!careerState.equipped[u.id];
      const prev = careerState.previewing === u.id;
      dom.name.textContent = uLoc.name;
      dom.desc.textContent = uLoc.desc;
      let badgeText;
      if (owned) {
        if (u.id === 'livery') {
          const pIdx = careerState.equipped.livery || 0;
          badgeText = (uLoc.presets && uLoc.presets[pIdx]) || L.common.equipped;
        } else {
          badgeText = eq ? L.common.equipped : L.common.unlocked;
        }
      } else {
        badgeText = (prev ? L.common.preview + ' · ' : '') + u.cost + ' ' + L.common.creditsUnit;
      }
      dom.badge.textContent = badgeText;
      dom.btn.classList.toggle('is-owned', owned);
      dom.btn.classList.toggle('is-equipped', eq);
      dom.btn.classList.toggle('is-preview', !owned && prev);
      dom.btn.setAttribute('aria-pressed', eq ? 'true' : 'false');
    }
  }

  function syncConfig(cfg = {}) {
    if (cfg.lang) setLang(cfg.lang);
    if (cfg.mode) activeMode = cfg.mode;
    if (cfg.mapId) activeMap = cfg.mapId;
    if (cfg.career) careerState = Object.assign({}, careerState, cfg.career);
    if (cfg.bests) garage.bests = cfg.bests;
    paintModeAndMap(cfg.best !== undefined ? cfg.best : lastTitleBest);
    paintWorkshop();
    if (current === 'garage') {
      buildGarageTabsAndTicks();
      paintCar(0);
    }
  }

  // ------------------------------------------------------------------ sound toggles
  function paintToggle(list, on) {
    for (const el of list) {
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
      el.querySelector('.toggle-state').textContent = on ? L.common.on : L.common.off;
    }
  }

  function setMuted(value) {
    muted = !!value;
    paintToggle(soundToggles, !muted);
    d.documentElement.setAttribute('data-muted', muted ? '1' : '0');
  }

  function setMusic(value) {
    music = !!value;
    paintToggle(musicToggles, music);
  }

  // ------------------------------------------------------------------ legend
  function setLegendTab(tab, picked) {
    if (picked) legendPicked = true;
    if (tab === legendTab) return;
    legendTab = tab;
    for (const el of legends) el.setAttribute('data-tab', tab);
    for (const el of tabs) el.setAttribute('aria-pressed', el.getAttribute('data-tab') === tab ? 'true' : 'false');
  }

  function syncTouch() {
    const t = !!(input && (input.touchLayout !== undefined ? input.touchLayout : input.usingTouch));
    if (t === touchLayout) return;
    touchLayout = t;
    layer.classList.toggle('is-touch', t);
    if (!legendPicked) setLegendTab(t ? 'touch' : 'keys', false);
  }

  // ------------------------------------------------------------------ focus and navigation
  function activeRoot() {
    return sheetOpen ? screens.controls : screens[current] || null;
  }

  function navItems() {
    const root = activeRoot();
    const out = [];
    if (!root) return out;
    if (!sheetOpen && refs.langBtn && !refs.langBtn.hidden && refs.langBtn.getClientRects().length > 0) {
      out.push(refs.langBtn);
    }
    for (const el of root.querySelectorAll('[data-nav]')) {
      if (!el.disabled && el.getClientRects().length > 0) out.push(el);
    }
    return out;
  }

  function setFocus(el, quiet) {
    if (focusEl && focusEl !== el) focusEl.classList.remove('is-focus');
    focusEl = el || null;
    if (!el) return;
    el.classList.add('is-focus');
    if (!quiet && d.activeElement !== el && typeof el.focus === 'function') el.focus({ preventScroll: true });
  }

  function focusFirst() {
    const root = activeRoot();
    let first = null;
    if (root) {
      for (const el of root.querySelectorAll('[data-nav][data-first]')) {
        if (!el.disabled && el.getClientRects().length > 0) { first = el; break; }
      }
    }
    const items = navItems();
    setFocus(first || items[0] || null);
    if (!first && !items[0] && d.activeElement && typeof d.activeElement.blur === 'function' && layer.contains(d.activeElement)) {
      d.activeElement.blur();
    }
  }

  function move(dir) {
    const items = navItems();
    if (items.length === 0) return;
    if (!focusEl || items.indexOf(focusEl) < 0) {
      setFocus(items[0]);
      return;
    }
    const a = focusEl.getBoundingClientRect();
    const ax = (a.left + a.right) / 2;
    const ay = (a.top + a.bottom) / 2;
    const vertical = dir === 'up' || dir === 'down';
    const sign = dir === 'down' || dir === 'right' ? 1 : -1;
    let best = null;
    let bestScore = Infinity;
    let wrap = null;
    let wrapScore = Infinity;
    for (const el of items) {
      if (el === focusEl) continue;
      const b = el.getBoundingClientRect();
      const bx = (b.left + b.right) / 2;
      const by = (b.top + b.bottom) / 2;
      const along = (vertical ? by - ay : bx - ax) * sign;
      let across;
      if (vertical) across = b.right < a.left || b.left > a.right ? Math.abs(bx - ax) : 0;
      else across = b.bottom < a.top || b.top > a.bottom ? Math.abs(by - ay) : 0;
      if (along > 4) {
        const s = along + across * 2;
        if (s < bestScore) {
          bestScore = s;
          best = el;
        }
      } else if (vertical && along < -4) {
        const s = along + across * 2;
        if (s < wrapScore) {
          wrapScore = s;
          wrap = el;
        }
      }
    }
    if (best || wrap) setFocus(best || wrap);
  }

  function lock(ms) {
    lockUntil = clock() + ms;
  }

  // ------------------------------------------------------------------ actions
  function openSheet() {
    if (sheetOpen) return;
    sheetOpen = true;
    sheetReturn = focusEl;
    sheetUnder = screens[current] || null;
    if (sheetUnder) sheetUnder.setAttribute('inert', '');
    screens.controls.hidden = false;
    focusFirst();
  }

  function closeSheet(restore) {
    if (!sheetOpen) return;
    sheetOpen = false;
    if (sheetUnder) sheetUnder.removeAttribute('inert');
    sheetUnder = null;
    screens.controls.hidden = true;
    if (restore && sheetReturn && sheetReturn.getClientRects().length > 0) setFocus(sheetReturn);
    else if (restore) focusFirst();
    sheetReturn = null;
  }

  function back() {
    if (sheetOpen) closeSheet(true);
    else if (current === 'garage' || current === 'results') emit('quit');
    else if (current === 'pause') emit('resume');
  }

  function run(el) {
    const act = el.getAttribute('data-act');
    const t = clock();
    if (el === lastRunEl && t - lastRunAt < 40) return;
    lastRunEl = el;
    lastRunAt = t;
    switch (act) {
      case 'start':
      case 'resume':
      case 'restart':
      case 'quit':
      case 'endShift':
        emit(act);
        break;
      case 'toggleLang': {
        const next = lang === 'zh' ? 'en' : 'zh';
        setLang(next);
        emit('toggleLang', { lang: next });
        break;
      }
      case 'go':
        emit('go', { carId: garage.cars[garage.index] ? garage.cars[garage.index].id : undefined });
        break;
      case 'pickMode': {
        const mode = el.getAttribute('data-mode');
        if (mode) {
          activeMode = mode;
          paintModeAndMap();
          emit('pickMode', { mode });
        }
        break;
      }
      case 'pickMap': {
        const mapId = el.getAttribute('data-map');
        if (mapId) {
          activeMap = mapId;
          paintModeAndMap();
          emit('pickMap', { mapId });
        }
        break;
      }
      case 'selectCar': {
        const cid = el.getAttribute('data-car');
        const idx = garage.cars.findIndex((c) => c.id === cid);
        if (idx >= 0 && idx !== garage.index) {
          const dir = idx > garage.index ? 1 : -1;
          garage.index = idx;
          paintCar(dir);
          emit('pickCar', { carId: cid });
        }
        break;
      }
      case 'toggleUpgrade': {
        const upId = el.getAttribute('data-upgrade');
        if (upId) emit('toggleUpgrade', { upgradeId: upId });
        break;
      }
      case 'toggleMute':
        setMuted(!muted);
        emit('toggleMute');
        break;
      case 'toggleMusic':
        setMusic(!music);
        emit('toggleMusic');
        break;
      case 'prevCar':
        stepCar(-1);
        break;
      case 'nextCar':
        stepCar(1);
        break;
      case 'controls':
        openSheet();
        break;
      case 'closeControls':
        closeSheet(true);
        break;
      case 'tab':
        setLegendTab(el.getAttribute('data-tab'), true);
        break;
      case 'reload':
        if (view.location && typeof view.location.reload === 'function') view.location.reload();
        break;
      default:
        break;
    }
  }

  function activate() {
    const el = focusEl;
    if (!el || el.disabled || el.getClientRects().length === 0) return;
    if (clock() < lockUntil) return;
    if (el === refs.langBtn) { el.click(); return; }
    const root = activeRoot();
    if (root && !root.contains(el)) return;
    el.click();
  }

  layer.addEventListener('click', (e) => {
    const el = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (clock() < lockUntil) {
      e.preventDefault();
      return;
    }
    if (!el || !layer.contains(el) || el.disabled) return;
    if (el.hasAttribute('data-nav')) setFocus(el);
    run(el);
  });

  layer.addEventListener('focusin', (e) => {
    const el = e.target && e.target.closest ? e.target.closest('[data-nav]') : null;
    if (sheetOpen && !(el && screens.controls.contains(el))) {
      focusFirst();
      return;
    }
    if (el && el !== focusEl) setFocus(el, true);
  });

  layer.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target && e.target.closest ? e.target.closest('[data-nav]') : null;
    if (el && el !== focusEl && !el.disabled) setFocus(el);
  });

  layer.addEventListener('contextmenu', (e) => {
    if (!(e.target && e.target.closest && e.target.closest('a'))) e.preventDefault();
  });

  // Dragging across the open 3D turntable window rotates the car showcase in real time.
  let dragId = -1;
  let dragLastX = 0;
  screens.garage.addEventListener('pointerdown', (e) => {
    if (e.target && e.target.closest && (e.target.closest('button') || e.target.closest('.garage-card') || e.target.closest('.garage-workshop'))) return;
    dragId = e.pointerId;
    dragLastX = e.clientX;
    if (typeof screens.garage.setPointerCapture === 'function') {
      try { screens.garage.setPointerCapture(dragId); } catch (_) { /* ignore */ }
    }
  });
  screens.garage.addEventListener('pointermove', (e) => {
    if (e.pointerId !== dragId) return;
    const dx = e.clientX - dragLastX;
    dragLastX = e.clientX;
    if (Math.abs(dx) > 0.2) emit('spinCar', { delta: dx * 0.012 });
  });
  const endGarageDrag = (e) => {
    if (e.pointerId === dragId) dragId = -1;
  };
  screens.garage.addEventListener('pointerup', endGarageDrag);
  screens.garage.addEventListener('pointercancel', endGarageDrag);

  // ------------------------------------------------------------------ garage
  function buildGarageTabsAndTicks() {
    const baseCars = garage.cars.length ? garage.cars : CARS;
    const eq = effectiveUpgrades();
    while (refs.carTabs.firstChild) refs.carTabs.removeChild(refs.carTabs.firstChild);
    garage.carBtns = baseCars.map((c) => {
      const b = d.createElement('button');
      b.type = 'button';
      b.className = 'car-tab';
      b.setAttribute('data-act', 'selectCar');
      b.setAttribute('data-car', c.id);
      b.setAttribute('data-nav', '');
      b.style.setProperty('--tc', c.colors && c.colors.body ? c.colors.body : '#ffc61a');
      b.innerHTML = '<span class="car-tab-dot"></span><b>#' + (c.number || '') + ' ' + c.name + '</b>';
      refs.carTabs.appendChild(b);
      return b;
    });

    const configuredCars = baseCars.map((c) => buildConfiguredCarSpec(c, eq));
    for (const m of METRIC_DEFS) {
      const hostTicks = metricDom[m.id].ticks;
      while (hostTicks.firstChild) hostTicks.removeChild(hostTicks.firstChild);
      for (const c of configuredCars) {
        const tk = d.createElement('i');
        tk.className = 'metric-tick';
        tk.setAttribute('data-car', c.id);
        tk.title = c.name + ': ' + m.text(c);
        tk.style.left = (clamp01(m.norm(c)) * 100).toFixed(1) + '%';
        tk.style.setProperty('--tc', c.colors && c.colors.body ? c.colors.body : '#ffffff');
        hostTicks.appendChild(tk);
      }
    }
  }

  function paintCar(dir) {
    const baseCars = garage.cars;
    const baseCar = baseCars[garage.index];
    if (!baseCar) return;
    const eq = effectiveUpgrades();
    const configuredCars = baseCars.map((c) => buildConfiguredCarSpec(c, eq));
    const car = configuredCars[garage.index];
    const cLoc = L.cars[baseCar.id] || { name: baseCar.name, blurb: baseCar.blurb };

    refs.carName.textContent = cLoc.name || baseCar.name || '';
    refs.carBlurb.textContent = cLoc.blurb || baseCar.blurb || '';
    refs.carNum.textContent = baseCar.number || String(garage.index + 1);
    refs.carCount.textContent = (garage.index + 1) + ' / ' + baseCars.length;
    const body = car.colors && car.colors.body ? car.colors.body : '#ffc61a';
    refs.carCard.style.setProperty('--car', body);
    refs.carCard.style.setProperty('--car-ink', isLight(body) ? '#1d1d21' : '#f7f6f0');

    for (let i = 0; i < garage.carBtns.length; i++) {
      const on = baseCars[i] && baseCars[i].id === baseCar.id;
      garage.carBtns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      garage.carBtns[i].classList.toggle('is-active', on);
    }

    for (const m of METRIC_DEFS) {
      const dom = metricDom[m.id];
      const u = clamp01(m.norm(car));
      const val = m.raw(car);
      let maxVal = -Infinity;
      for (let i = 0; i < configuredCars.length; i++) {
        const rv = m.raw(configuredCars[i]);
        if (rv > maxVal) maxVal = rv;
      }
      dom.val.textContent = m.text(car);
      dom.fill.style.transform = 'scaleX(' + u.toFixed(3) + ')';
      dom.peak.hidden = !(configuredCars.length > 1 && val >= maxVal - 1e-6);
      for (const tk of dom.ticks.children) {
        tk.classList.toggle('is-self', tk.getAttribute('data-car') === baseCar.id);
      }
    }

    const best = garage.bests ? garage.bests[baseCar.id] : 0;
    refs.carBest.textContent = best > 0 ? fmtStr(L.garage.bestPrefix, { score: formatInt(best) }) : L.garage.noScore;
    if (dir && !reduced) {
      const text = refs.carName.parentNode;
      text.setAttribute('data-dir', dir > 0 ? 'next' : 'prev');
      text.parentNode.appendChild(text);
    }
  }

  function stepCar(dir) {
    const n = garage.cars.length;
    if (n < 2) return;
    garage.index = (garage.index + dir + n) % n;
    paintCar(dir);
    emit('pickCar', { carId: garage.cars[garage.index].id });
  }

  // ------------------------------------------------------------------ screens
  function fillResults(data, skipAnim = false) {
    lastResultsData = data;
    const won = !!data.won;
    const R = L.results;
    const mLoc = L.modes[data.mode || activeMode] || L.modes.standard;
    refs.results.setAttribute('data-won', won ? '1' : '0');
    refs.verdictKicker.textContent = mLoc.name + (won ? R.clearedSuffix : R.endedSuffix);
    refs.verdictTitle.textContent = (won ? R.winTitles[data.outcome] : R.loseTitles[data.outcome]) || data.title || (won ? R.shiftCleared : R.shiftOver);
    refs.verdictSub.textContent = R.outcomeSubs[data.outcome] || data.sub || '';
    refs.resBest.textContent = formatInt(data.best || 0);
    refs.resCar.textContent = data.carName || '';
    refs.resCar.parentNode.hidden = !data.carName;
    refs.newBest.hidden = !data.newBest;
    if (refs.resCredits) {
      const cr = data.creditsEarned || 0;
      refs.resCredits.hidden = !(cr > 0);
      if (cr > 0) refs.resCredits.textContent = fmtStr(R.creditsEarned, { cr: formatInt(cr), total: formatInt(careerState.points) });
    }
    if (data.mode) activeMode = data.mode;
    if (data.mapId) activeMap = data.mapId;
    paintModeAndMap();

    const list = refs.resStats;
    while (list.firstChild) list.removeChild(list.firstChild);
    const stats = Array.isArray(data.stats) ? data.stats : [];
    for (const row of stats) {
      const item = d.createElement('div');
      const dt = d.createElement('dt');
      const dd = d.createElement('dd');
      dt.textContent = row.label;
      dd.textContent = row.value;
      item.appendChild(dt);
      item.appendChild(dd);
      list.appendChild(item);
    }
    list.setAttribute('data-rows', String(stats.length));
    score.to = Math.round(Number(data.score) || 0);
    view.clearTimeout(score.timer);
    if (skipAnim || reduced || score.to <= 0) {
      score.active = false;
      refs.resScore.textContent = formatInt(score.to);
    } else {
      score.active = true;
      score.t = 0;
      refs.resScore.textContent = '0';
      score.timer = view.setTimeout(() => {
        score.active = false;
        refs.resScore.textContent = formatInt(score.to);
      }, 1500);
    }
  }

  function show(screen, data) {
    if (SCREENS.indexOf(screen) < 0) return;
    data = data || {};
    const previous = current;
    closeSheet(false);
    current = screen;
    ui.screen = screen;
    layer.setAttribute('data-screen', screen);
    for (const name in screens) screens[name].hidden = name !== screen;
    refs.hud.hidden = !(screen === 'hud' || screen === 'pause');
    if (refs.langBtn) {
      refs.langBtn.hidden = !(screen === 'title' || screen === 'garage' || screen === 'pause' || screen === 'results');
    }
    if (screen !== 'hud' && screen !== 'pause') {
      clearCallouts();
    } else if (screen === 'hud' && (data.fresh || previous !== 'pause')) {
      clearCallouts();
      refs.combo.hidden = true;
      hc.comboOn = false;
      hc.comboCount = -1;
      refs.wrongway.hidden = true;
      hc.wrong = false;
      minimap.resize();
    }

    if (data.lang) setLang(data.lang);
    if (data.mode) activeMode = data.mode;
    if (data.mapId) activeMap = data.mapId;
    if (data.career) careerState = Object.assign({}, careerState, data.career);

    if (screen === 'loading') {
      refs.loadHint.textContent = typeof data.hint === 'string' ? data.hint : L.loading.hint;
      const known = typeof data.progress === 'number';
      refs.loadBar.classList.toggle('is-known', known);
      if (known) refs.loadFill.style.transform = 'scaleX(' + clamp01(data.progress) + ')';
    } else if (screen === 'title' || screen === 'pause') {
      if (data.muted !== undefined) setMuted(data.muted);
      if (data.music !== undefined) setMusic(data.music);
      if (screen === 'title') {
        paintModeAndMap(data.best || 0);
      } else if (screen === 'pause') {
        paintLegendCosts(activeMode === 'sandbox');
        if (refs.btnEndShift) refs.btnEndShift.hidden = !data.canEndShift;
      }
    } else if (screen === 'garage') {
      garage.cars = Array.isArray(data.cars) ? data.cars : CARS;
      garage.bests = data.bests || {};
      garage.index = 0;
      for (let i = 0; i < garage.cars.length; i++) if (garage.cars[i].id === data.selected) garage.index = i;
      buildGarageTabsAndTicks();
      paintModeAndMap();
      paintWorkshop();
      paintCar(0);
    } else if (screen === 'results') {
      fillResults(data, false);
    } else if (screen === 'error') {
      refs.errorMsg.textContent = data.message || L.error.bootMsg;
    }

    lock(screen === 'results' ? 700 : 160);
    shownFrame = input && typeof input.frame === 'number' ? input.frame : -1;
    skipNav = shownFrame < 0;
    syncTouch();
    focusFirst();
  }

  function update(dt) {
    syncTouch();
    if (score.active) {
      score.t += dt > 0 ? dt : 0;
      const k = clamp01(score.t / 0.9);
      const eased = 1 - (1 - k) * (1 - k) * (1 - k);
      refs.resScore.textContent = formatInt(score.to * eased);
      if (k >= 1) {
        score.active = false;
        view.clearTimeout(score.timer);
      }
    }
    if (!input || typeof input.pressed !== 'function') return;
    if (current === 'hud' || current === 'loading' || current === '') return;
    if (shownFrame >= 0 && input.frame === shownFrame) return;
    if (skipNav) {
      skipNav = false;
      return;
    }
    if (input.pressed('back')) {
      if (clock() >= lockUntil) back();
      return;
    }
    // In Garage, only map Left/Right to car stepping when focus is on Launch Shift (or unset),
    // so keyboard/gamepad players can freely navigate header map buttons, car tabs, and upgrades!
    if (current === 'garage' && !sheetOpen && (!focusEl || focusEl === refs.garageLaunchBtn)) {
      if (input.pressed('left')) {
        stepCar(-1);
        return;
      }
      if (input.pressed('right')) {
        stepCar(1);
        return;
      }
    }
    if (input.pressed('up')) move('up');
    else if (input.pressed('down')) move('down');
    else if (input.pressed('left')) move('left');
    else if (input.pressed('right')) move('right');
    else if (input.pressed('confirm')) activate();
  }

  // ------------------------------------------------------------------ HUD
  const digits = [refs.c0, refs.c1, refs.c2, refs.c3, refs.c4];
  const goals = {
    laps: { n: refs['goalN-laps'], bar: refs['goalBar-laps'], box: refs['goal-laps'], a: -1, b: -1, q: -1, done: null },
    wrecks: { n: refs['goalN-wrecks'], bar: refs['goalBar-wrecks'], box: refs['goal-wrecks'], a: -1, b: -1, q: -1, done: null },
    dummies: { n: refs['goalN-dummies'], bar: refs['goalBar-dummies'], box: refs['goal-dummies'], a: -1, b: -1, q: -1, done: null },
  };
  const hc = {
    tenths: -1, d: [-1, -1, -1, -1, -1], low: null, sandbox: null, badge: '', waveText: null,
    score: null, lap: -1, laps: -1, gate: -1, gates: -1,
    speed: -1, nitro: -1, boosting: null, damage: -1, level: -1,
    surface: '', locText: '',
    comboOn: null, comboCount: -1, comboName: null, comboBar: -1, wrong: null,
  };
  const pips = [];
  let pipsShown = 0;
  const chips = [];
  for (let i = 0; i < POWER_POOL; i++) {
    const el = d.createElement('div');
    el.className = 'chip';
    el.hidden = true;
    const name = d.createElement('span');
    name.className = 'chip-name';
    const track = d.createElement('i');
    track.className = 'bar';
    const bar = d.createElement('i');
    track.appendChild(bar);
    el.appendChild(name);
    el.appendChild(track);
    refs.power.appendChild(el);
    chips.push({ el, name, bar, id: null, label: null, color: null, t: -1, on: false });
  }

  function setBar(el, value) {
    el.style.transform = 'scaleX(' + value + ')';
  }

  function setGoal(g, done, total, progress) {
    if (done !== g.a || total !== g.b) {
      g.a = done;
      g.b = total;
      g.n.textContent = numStr(done) + '/' + numStr(total);
    }
    const q = Math.round(clamp01(progress) * 200);
    if (q !== g.q) {
      g.q = q;
      setBar(g.bar, q / 200);
    }
    const complete = total > 0 && done >= total;
    if (complete !== g.done) {
      g.done = complete;
      g.box.classList.toggle('is-done', complete);
    }
  }

  function ensurePips(n) {
    while (pips.length < n) {
      const el = d.createElement('span');
      el.className = 'pip';
      const label = d.createElement('b');
      const bar = d.createElement('i');
      el.appendChild(label);
      el.appendChild(bar);
      refs.roster.appendChild(el);
      pips.push({ el, label, bar, unit: null, color: null, wrecked: null, hp: -1 });
    }
    for (let i = 0; i < pips.length; i++) pips[i].el.hidden = i >= n;
    pipsShown = n;
  }

  function setHud(h) {
    if (!h) return;
    syncTouch();

    const isSb = h.mode === 'sandbox' || h.hasClock === false;
    if (isSb !== hc.sandbox) {
      hc.sandbox = isSb;
      refs.clock.classList.toggle('is-sandbox', isSb);
      paintLegendCosts(isSb);
    }
    const waveMode = h.mode === 'sandbox' || h.mode === 'endless';
    const wTag = fmtStr(L.hud.wave, { n: h.wave || 1 });
    const badgeStr = (h.modeTag || L.modes.standard.tag) + ' · ' + (h.mapShort || 'BASHWELL') + (waveMode ? ' · ' + wTag : '');
    if (badgeStr !== hc.badge) {
      hc.badge = badgeStr;
      refs.hudModeBadge.textContent = badgeStr;
    }
    const mLoc = L.modes[h.mode] || L.modes.standard;
    const waveText = waveMode ? (wTag + ' · ' + mLoc.tag) : '';
    if (waveText !== hc.waveText) {
      hc.waveText = waveText;
      refs.goalsHead.hidden = !waveText;
      if (waveText) refs.waveLbl.textContent = waveText;
    }

    const tenths = Math.floor((h.time > 0 ? h.time : 0) * 10 + 1e-6);
    if (tenths !== hc.tenths) {
      hc.tenths = tenths;
      const t = tenths % 10;
      const secs = (tenths - t) / 10;
      const s = secs % 60;
      const m = Math.min(99, (secs - s) / 60);
      const v0 = (m / 10) | 0;
      const v2 = (s / 10) | 0;
      if (hc.d[0] !== v0) { hc.d[0] = v0; digits[0].textContent = DIGIT[v0]; }
      if (hc.d[1] !== m % 10) { hc.d[1] = m % 10; digits[1].textContent = DIGIT[m % 10]; }
      if (hc.d[2] !== v2) { hc.d[2] = v2; digits[2].textContent = DIGIT[v2]; }
      if (hc.d[3] !== s % 10) { hc.d[3] = s % 10; digits[3].textContent = DIGIT[s % 10]; }
      if (hc.d[4] !== t) { hc.d[4] = t; digits[4].textContent = DIGIT[t]; }
    }
    const low = !!h.timeLow;
    if (low !== hc.low) {
      hc.low = low;
      refs.clock.classList.toggle('is-low', low);
      refs.hud.classList.toggle('is-timelow', low);
    }

    if (h.score !== hc.score) {
      hc.score = h.score;
      refs.score.textContent = formatInt(h.score);
    }
    if (h.lap !== hc.lap) { hc.lap = h.lap; refs.lap.textContent = numStr(h.lap); }
    if (h.laps !== hc.laps) { hc.laps = h.laps; refs.laps.textContent = numStr(h.laps); }
    if (h.gate !== hc.gate) { hc.gate = h.gate; refs.gate.textContent = numStr(h.gate); }
    if (h.gates !== hc.gates) { hc.gates = h.gates; refs.gates.textContent = numStr(h.gates); }

    const laps = h.laps > 0 ? h.laps : 1;
    let lapsDone = typeof h.lapsDone === 'number' ? h.lapsDone : h.lap - 1;
    if (!(lapsDone > 0)) lapsDone = 0;
    if (lapsDone > laps) lapsDone = laps;
    const part = lapsDone < laps && h.gates > 0 ? clamp01(h.gate / h.gates) : 0;
    setGoal(goals.laps, lapsDone, laps, (lapsDone + part) / laps);
    const wrecks = h.rivalsTotal - h.rivalsLeft;
    setGoal(goals.wrecks, wrecks, h.rivalsTotal, h.rivalsTotal > 0 ? wrecks / h.rivalsTotal : 0);
    const bonked = h.dummiesTotal - h.dummiesLeft;
    setGoal(goals.dummies, bonked, h.dummiesTotal, h.dummiesTotal > 0 ? bonked / h.dummiesTotal : 0);

    const rivals = h.rivals;
    const rn = rivals ? rivals.length : 0;
    if (rn !== pipsShown) ensurePips(rn);
    for (let i = 0; i < rn; i++) {
      const r = rivals[i];
      const p = pips[i];
      if (r.unit !== p.unit) {
        p.unit = r.unit;
        p.label.textContent = r.unit;
        p.el.setAttribute('title', r.name || '');
      }
      if (r.color !== p.color) {
        p.color = r.color;
        p.el.style.setProperty('--rc', r.color);
        p.el.style.setProperty('--rc-ink', isLight(r.color) ? '#1d1d21' : '#f7f6f0');
      }
      const wrecked = !!r.wrecked;
      if (wrecked !== p.wrecked) {
        p.wrecked = wrecked;
        p.el.classList.toggle('is-wrecked', wrecked);
      }
      const hp = wrecked ? 0 : Math.round(clamp01(r.hp01) * 20);
      if (hp !== p.hp) {
        p.hp = hp;
        setBar(p.bar, hp / 20);
      }
    }

    const speed = Math.round(h.speedKmh > 0 ? h.speedKmh : 0);
    if (speed !== hc.speed) {
      hc.speed = speed;
      refs.speed.textContent = numStr(speed);
    }
    const nitro = Math.round(clamp01(h.nitro01) * 100);
    if (nitro !== hc.nitro) {
      hc.nitro = nitro;
      setBar(refs.nitro, nitro / 100);
    }
    const boosting = !!h.boosting;
    if (boosting !== hc.boosting) {
      hc.boosting = boosting;
      refs.nitroBox.classList.toggle('is-boosting', boosting);
    }
    const damage = Math.round(clamp01(h.damage01) * 100);
    if (damage !== hc.damage) {
      hc.damage = damage;
      setBar(refs.damage, damage / 100);
      const level = damage >= 80 ? 2 : damage >= 50 ? 1 : 0;
      if (level !== hc.level) {
        hc.level = level;
        refs.damageBox.setAttribute('data-level', DIGIT[level]);
      }
    }
    const surf = h.surface || 'asphalt';
    if (surf !== hc.surface) {
      hc.surface = surf;
      const sDef = SURFACES[surf];
      refs.surfTag.textContent = L.hud.surfaces[surf] || (surf.toUpperCase() + (sDef ? ' · ' + Math.round(sDef.grip * 100) + '%' : ''));
      refs.surfTag.setAttribute('data-slippery', sDef && sDef.grip <= 0.72 ? '1' : '0');
    }
    const engSmoke = (h.engineDamage01 || 0) >= 0.38;
    const blownN = h.blownCount || 0;
    const miss = h.partsMissing || 0;
    let locStr = '';
    if (engSmoke) locStr += L.hud.engSmoke;
    if (blownN > 0) locStr += (locStr ? ' · ' : '') + fmtStr(L.hud.blownTyre, { n: blownN });
    if (miss > 0) locStr += (locStr ? ' · ' : '') + fmtStr(miss > 1 ? L.hud.panelsLost : L.hud.panelLost, { n: miss });
    if (locStr !== hc.locText) {
      hc.locText = locStr;
      refs.locDmg.hidden = !locStr;
      refs.locDmg.textContent = locStr;
    }

    const c = h.combo;
    const comboOn = !!c;
    if (comboOn !== hc.comboOn) {
      hc.comboOn = comboOn;
      refs.combo.hidden = !comboOn;
      if (!comboOn) hc.comboCount = -1;
    }
    if (c) {
      if (c.count !== hc.comboCount) {
        hc.comboCount = c.count;
        refs.comboN.textContent = 'x' + numStr(c.count);
        refs.combo.insertBefore(refs.comboN, refs.combo.firstChild);
      }
      if (c.name !== hc.comboName) {
        hc.comboName = c.name;
        refs.comboName.textContent = c.name;
      }
      const q = Math.round(clamp01(c.t01) * 100);
      if (q !== hc.comboBar) {
        hc.comboBar = q;
        setBar(refs.comboBar, q / 100);
      }
    }

    const wrong = !!h.wrongWay;
    if (wrong !== hc.wrong) {
      hc.wrong = wrong;
      refs.wrongway.hidden = !wrong;
    }

    const list = h.powerups;
    const pn = list ? Math.min(list.length, chips.length) : 0;
    for (let i = 0; i < chips.length; i++) {
      const chip = chips[i];
      if (i >= pn) {
        if (chip.on) {
          chip.on = false;
          chip.el.hidden = true;
        }
        continue;
      }
      const p = list[i];
      if (p.id !== chip.id || p.name !== chip.label) {
        chip.id = p.id;
        chip.label = p.name;
        chip.name.textContent = p.name;
      }
      if (p.color !== chip.color) {
        chip.color = p.color;
        chip.el.style.setProperty('--pc', p.color || '#ffc61a');
      }
      const q = Math.round(clamp01(p.t01) * 100);
      if (q !== chip.t) {
        chip.t = q;
        setBar(chip.bar, q / 100);
      }
      if (!chip.on) {
        chip.on = true;
        chip.el.hidden = false;
      }
    }
  }

  // ------------------------------------------------------------------ callouts
  const toasts = [];
  let toastSerial = 0;
  for (let i = 0; i < TOAST_POOL; i++) {
    const el = d.createElement('div');
    el.hidden = true;
    const inner = d.createElement('div');
    inner.className = 'toast-in';
    const main = d.createElement('b');
    const sub = d.createElement('span');
    inner.appendChild(main);
    inner.appendChild(sub);
    el.appendChild(inner);
    const t = { el, main, sub, busy: false, key: '', born: 0, timer: 0, done: null };
    t.done = () => {
      t.busy = false;
      t.key = '';
      t.el.hidden = true;
    };
    toasts.push(t);
  }

  function clearCallouts() {
    for (const t of toasts) {
      view.clearTimeout(t.timer);
      t.done();
    }
    view.clearTimeout(countdownTimer);
    refs.countdown.hidden = true;
  }

  function toast(text, o) {
    const kind = o && TOAST_LIFE[o.kind] !== undefined ? o.kind : 'info';
    const sub = o && o.sub ? String(o.sub) : '';
    const tag = o && o.key ? String(o.key) : '';
    let slot = null;
    let same = null;
    let oldest = null;
    let busy = 0;
    for (const t of toasts) {
      if (!t.busy) {
        if (!slot) slot = t;
      } else {
        busy++;
        if (tag && t.key === tag) same = t;
        if (!oldest || t.born < oldest.born) oldest = t;
      }
    }
    if (same) {
      slot = same;
    } else {
      const small = view.innerHeight < SMALL_WINDOW_H || view.innerWidth < SMALL_WINDOW_W;
      const limit = small ? TOAST_VISIBLE_SMALL : TOAST_VISIBLE;
      while (busy >= limit || !slot) {
        view.clearTimeout(oldest.timer);
        oldest.done();
        busy--;
        if (!slot) slot = oldest;
        oldest = null;
        for (const t of toasts) if (t.busy && (!oldest || t.born < oldest.born)) oldest = t;
        if (!oldest) break;
      }
    }
    slot.busy = true;
    slot.key = tag;
    slot.born = ++toastSerial;
    slot.el.className = 'toast toast-' + kind + (sub ? ' has-sub' : '') + (same ? ' is-again' : '');
    slot.main.textContent = String(text);
    slot.sub.textContent = sub;
    if (kind === 'power' && o && o.color) slot.el.style.setProperty('--tc', o.color);
    else slot.el.style.removeProperty('--tc');
    slot.el.hidden = false;
    if (same) refs.toasts.insertBefore(slot.el, slot.el.nextSibling);
    else refs.toasts.appendChild(slot.el);
    view.clearTimeout(slot.timer);
    slot.timer = view.setTimeout(slot.done, TOAST_LIFE[kind]);
  }

  let countdownTimer = 0;
  function countdown(label) {
    const el = refs.countdown;
    el.textContent = String(label);
    const isGo = label === 'GO' || label === L.toasts.go;
    el.setAttribute('data-go', isGo ? '1' : '0');
    el.hidden = false;
    el.parentNode.insertBefore(el, el.nextSibling);
    view.clearTimeout(countdownTimer);
    countdownTimer = view.setTimeout(() => { el.hidden = true; }, 950);
  }

  function drawMinimap(state) {
    if (current === 'hud') minimap.draw(state, clock());
  }

  // ------------------------------------------------------------------ first paint
  setMuted(false);
  setMusic(true);
  paintStaticI18n();
  syncTouch();
  if (legendTab === '') setLegendTab('keys', false);
  return ui;
}
