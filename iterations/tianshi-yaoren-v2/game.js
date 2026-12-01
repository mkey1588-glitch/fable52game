// 天师摇人 V3 · 主入口协调器（接驳 simulation.js + renderer.js + hud.js + audio.js）
import { MAXL, MODES } from './data.js';
import {
  audio, tone, sfx, music, say, setMuted, isMuted,
  setSimming as setAudioSimming, pauseAudio, resumeAudio, getClips, getAudioState, rate,
} from './audio.js';
import { createSim, slotPos, hitSlot, canMerge } from './simulation.js';
import { createRenderer } from './renderer.js';
import { createHud } from './hud.js';

const $ = (id) => document.getElementById(id);
const DEBUG_MODE = typeof location !== 'undefined' && new URLSearchParams(location.search).get('debug') === '1';

let selectedMode = 'normal';
let paused = false;
let simming = false;
let dpsRefreshAcc = 0;
let uiCardAcc = 0;
let resizeTimer = 0;
let last = performance.now();

const cv = $('cv');
const renderer = createRenderer(cv);

let hudCtrl = null;
const sim = createSim({
  mode: selectedMode,
  headless: false,
  onEvent: (type, payload) => {
    if (simming || !hudCtrl) return;
    if (type === 'status') hudCtrl.status(payload);
    else if (type === 'banner') hudCtrl.banner(payload.text, payload.ms);
    else if (type === 'sfx') {
      if (typeof payload === 'string') {
        if (sfx[payload]) sfx[payload]();
      } else if (payload.name === 'shoot') {
        if (rate('sw', 70)) tone(payload.type === 'cat' ? 900 : 1700, payload.type === 'cat' ? 1300 : 700, 0.07, 'triangle', 0.035);
      } else if (sfx[payload.name]) {
        sfx[payload.name](payload.arg);
      }
    } else if (type === 'say') {
      say(payload.text, payload.gap || 0, paused);
    } else if (type === 'hud') {
      hudCtrl.hud();
    } else if (type === 'affix') {
      hudCtrl.renderAffixBar();
    } else if (type === 'relic') {
      hudCtrl.showRelics(payload);
    } else if (type === 'relicClosed') {
      $('relic').style.display = 'none';
      hudCtrl.refreshUnitCard();
    } else if (type === 'merged') {
      $('tip').style.display = 'none';
      hudCtrl.refreshUnitCard();
    } else if (type === 'codex') {
      hudCtrl.markCodex(payload.type, payload.awake);
    } else if (type === 'comet') {
      const L = renderer.getL();
      if (L) {
        const c = renderer.cellPos(payload.cell);
        sim.S.comets.push({ x0: c.x, y0: c.y, x1: L.ox + payload.p.x * L.s, y1: L.oy + payload.p.y * L.s, t: 0, col: payload.col });
      }
    } else if (type === 'finish') {
      setPaused(false);
      sfx.over(payload.ok);
      say(payload.ok ? '镇妖大捷' : '结界破啦', 0, false);
      hudCtrl.showFinish(payload.ok, payload.S);
    }
  },
});

function setPaused(val, reason = '已暂停镇妖计时与木鱼音律') {
  if (simming) return;
  paused = !!val;
  if (paused) {
    pauseAudio();
    if (sim.S) sim.S.drag = -1;
    if (hudCtrl) {
      hudCtrl.hideBannerNow();
      hudCtrl.clearHover();
    }
  } else {
    resumeAudio();
    last = performance.now();
  }
  const ov = $('pauseOverlay');
  if (ov) {
    ov.style.display = paused && sim.state === 'play' ? 'flex' : 'none';
    $('pauseReason').textContent = paused ? reason : '';
  }
  const pb = $('pauseBtn');
  if (pb) {
    pb.textContent = paused ? '续' : '暂';
    pb.className = paused ? 'paused' : '';
  }
}

function startNewGame(auto = false, mode = selectedMode) {
  selectedMode = MODES[mode] ? mode : 'normal';
  setPaused(false);
  sim.newGame(auto, selectedMode);
  if (!simming) {
    hudCtrl.resetDpsShell();
    hudCtrl.onNewGameUI();
    hudCtrl.status('双印召天师印，三印召钟馗；点图鉴可查阵位与羁绊');
    say('开坛摇人', 0, false);
  }
  if (!auto) {
    try {
      const h = JSON.parse(localStorage.getItem('echo_hub')) || {};
      const d = new Date();
      const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      (h.days = h.days || {})[k] = 'merit';
      (h.played = h.played || {}).merit = k;
      h.last = 'merit';
      localStorage.setItem('echo_hub', JSON.stringify(h));
    } catch (e) { /* 忽略 */ }
  }
}

function goTitle() {
  setPaused(false);
  sim.setTitleState(selectedMode);
  hudCtrl.showTitle(selectedMode, (m) => { selectedMode = m; });
}

hudCtrl = createHud({
  sim,
  renderer,
  onStartGame: () => startNewGame(false, selectedMode),
  onTitle: goTitle,
  onContinueEndless: () => {
    selectedMode = 'endless';
    $('screen').style.display = 'none';
    $('hud').style.display = 'block';
    sim.continueEndless();
  },
  onAudio: () => audio(paused),
  onTogglePause: () => {
    if (sim.state !== 'play') return;
    setPaused(!paused, paused ? '' : '手动暂停镇妖，点击继续');
  },
  onToggleMute: () => {
    const m = setMuted(!isMuted(), paused);
    $('mute').textContent = m ? '静' : '声';
  },
});

hudCtrl.bindTopButtons();

/* ---------------- 布局与防抖缩放 ---------------- */
function applyLayout() {
  const L = renderer.layout();
  hudCtrl.applyLayoutPositions(L);
  if (sim.state === 'play') {
    hudCtrl.renderLegend();
    hudCtrl.refreshUnitCard();
  }
}

addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(applyLayout, 120);
});

/* ---------------- 战场交互与快捷键 ---------------- */
cv.addEventListener('pointerdown', (e) => {
  audio(paused);
  if (sim.state !== 'play' || paused) return;
  const S = sim.S;
  const p = renderer.toField(e);
  const i = hitSlot(p.x, p.y);
  if (i >= 0 && S.units[i]) {
    if (S.sel >= 0 && S.sel !== i && canMerge(S.units[S.sel], S.units[i])) {
      sim.merge(S.sel, i);
      S.sel = -1;
      hudCtrl.refreshUnitCard();
      return;
    }
    S.drag = i;
    S.dx = p.x;
    S.dy = p.y;
    S.moved = false;
    $('unitCard').style.display = 'none';
    try { cv.setPointerCapture(e.pointerId); } catch (er) { /* 忽略 */ }
  } else if (i >= 0 && S.sel >= 0 && S.units[S.sel]) {
    sim.moveOrSwapUnit(S.sel, i);
    hudCtrl.refreshUnitCard();
  } else {
    S.sel = -1;
    hudCtrl.refreshUnitCard();
  }
});

cv.addEventListener('pointermove', (e) => {
  if (sim.state !== 'play' || paused) return;
  const S = sim.S;
  const p = renderer.toField(e);
  if (S.drag >= 0) {
    if (Math.hypot(p.x - S.dx, p.y - S.dy) > 6) S.moved = true;
    S.dx = p.x;
    S.dy = p.y;
    return;
  }
  const i = hitSlot(p.x, p.y);
  const nextHover = i >= 0 && S.units[i] ? i : -1;
  if (nextHover !== hudCtrl.hoverSlot) {
    hudCtrl.setHoverSlot(nextHover);
    hudCtrl.refreshUnitCard();
  }
});

cv.addEventListener('pointerleave', () => {
  if (hudCtrl.hoverSlot !== -1) {
    hudCtrl.setHoverSlot(-1);
    hudCtrl.refreshUnitCard();
  }
});

const drop = (e) => {
  if (sim.state !== 'play' || sim.S.drag < 0) return;
  const S = sim.S;
  const p = renderer.toField(e);
  const i = hitSlot(p.x, p.y);
  const from = S.drag;
  S.drag = -1;
  if (i >= 0 && i !== from) {
    if (S.units[i]) {
      if (!sim.merge(from, i)) {
        const pp = slotPos(i);
        S.texts.push({ x: pp.x, y: pp.y - 44, t: S.units[i].layers >= MAXL ? '已经满层了' : '只能和同类炼化', col: '#ff9a9a', size: 15, life: 0, max: 0.8 });
        sfx.deny();
      }
    } else {
      sim.moveOrSwapUnit(from, i);
    }
    S.sel = -1;
  } else if (i === from && !S.moved) {
    S.sel = S.sel === i ? -1 : i;
  }
  hudCtrl.refreshUnitCard();
};

cv.addEventListener('pointerup', drop);
cv.addEventListener('pointercancel', () => {
  if (sim.S) sim.S.drag = -1;
  hudCtrl.refreshUnitCard();
});

$('spin').onclick = () => { audio(paused); if (!paused) sim.spin(); };
$('wave').onclick = () => {
  audio(paused);
  if (!paused && sim.startWave()) {
    if (sim.S.wave > 1) $('tip').style.display = 'none';
  }
};
$('speed').onclick = () => {
  const S = sim.S;
  S.speed = S.speed === 1 ? 2 : S.speed === 2 ? 3 : 1;
  $('speed').textContent = S.speed + '×';
};
$('resumeBtn').onclick = () => {
  audio(false);
  setPaused(false);
};
$('quitBtn').onclick = () => goTitle();

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    hudCtrl.hideBannerNow();
    pauseAudio();
    if (sim.state === 'play' && !paused && !simming) {
      setPaused(true, '页面切至后台 · 已自动暂停计时与木鱼音律');
    }
  } else {
    last = performance.now();
  }
});

addEventListener('keydown', (e) => {
  if (e.code === 'KeyM') {
    const m = setMuted(!isMuted(), paused);
    $('mute').textContent = m ? '静' : '声';
    return;
  }
  if (sim.state !== 'play') {
    if (e.code === 'Enter' || e.code === 'Space') {
      const b = $('go');
      if (b) b.click();
    }
    return;
  }
  if (e.code === 'KeyP') {
    setPaused(!paused, paused ? '' : '快捷键暂停镇妖');
    return;
  }
  if (paused) return;
  if (e.code === 'Space') { e.preventDefault(); audio(paused); sim.spin(); }
  else if (e.code === 'Enter') { audio(paused); sim.startWave(); }
  else if (sim.S.choice && ['Digit1', 'Digit2', 'Digit3'].includes(e.code)) sim.chooseRelic(+e.code.slice(5) - 1);
});

/* ---------------- 主循环与按需调试挂载 ---------------- */
function frame(now) {
  requestAnimationFrame(frame);
  const rawReal = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  const hidden = typeof document !== 'undefined' && document.hidden;
  const activeRun = sim.state === 'play' && !paused && !hidden;

  if (activeRun) {
    sim.step(rawReal * sim.S.speed);
    dpsRefreshAcc += rawReal;
    uiCardAcc += rawReal;
    if (dpsRefreshAcc >= 0.25) {
      dpsRefreshAcc = 0;
      hudCtrl.refreshDpsPanel();
    }
    if (uiCardAcc >= 0.45 && (sim.S.sel >= 0 || hudCtrl.hoverSlot >= 0)) {
      uiCardAcc = 0;
      hudCtrl.refreshUnitCard();
    }
  }
  music(sim.state, sim.S.active, paused);
  renderer.draw(sim.S, sim.state, sim.S.animTime || now / 1000, hudCtrl.hoverSlot);
}

if (DEBUG_MODE) {
  try {
    const mod = await import('./debug.js');
    mod.mountDebug({
      sim,
      getL: renderer.getL,
      startNewGame,
      goTitle,
      drawNow: () => renderer.draw(sim.S, sim.state, performance.now() / 1000, hudCtrl.hoverSlot),
      setSimming: (v) => {
        simming = !!v;
        setAudioSimming(!!v);
      },
      setPaused,
      getClips,
      getAudioState,
    });
  } catch (e) { /* 调试模块加载失败忽略 */ }
}

applyLayout();
goTitle();
requestAnimationFrame(frame);
