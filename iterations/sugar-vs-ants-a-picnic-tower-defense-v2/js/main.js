import { L, PACE, SWEETS, SWEET_ORDER, ANTS, LEVELS, ENDLESS, SPELLS, SPELL_ORDER } from './data.js';
import { audio } from './audio.js';
import { t, toggleLang } from './i18n.js';
import {
  loadSave,
  writeSave,
  calcEarlyWaveBonus,
  computeLevelScore,
  recordWin,
  recordEndless,
  getCampaignSummary,
  createTimestepper,
  createPerfScaler,
} from './state.js';
import { createOverlayUI } from './guide.js';

const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const A = { imgs: [], frames: {}, counts: {}, grounds: {}, paper: null, pats: {} };
const V = { w: 0, h: 0, dpr: 1, s: 1, ox: 0, oy: 0, rot: false, x0: 0, x1: L.W, y0: 0, y1: L.H };
const P = { x: -999, y: -999, down: false, pressed: false, released: false, touch: false, moved: 0 };
const PAPER = '#efe6cf', INKC = '#3a2f4e', NIGHT = '#27303f';
const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t0) => a + (b - a) * t0;
const ease = (t0) => 1 - Math.pow(1 - clamp(t0, 0, 1), 3);
const back = (t0) => { t0 = clamp(t0, 0, 1); const c = 2.2; return 1 + (c + 1) * Math.pow(t0 - 1, 3) + c * Math.pow(t0 - 1, 2); };
const cellX = (c) => L.X0 + (c + 0.5) * L.CW, footY = (r) => L.Y0 + (r + 1) * L.CH - 16;
let now = 0, scene = 'load', loadP = 0, sceneT = 0, DT = 1 / 60;

const FIXED_DT = 1 / 60;
const stepper = createTimestepper(FIXED_DT, 0.05, 8);
const perf = createPerfScaler();

const save = loadSave(typeof localStorage !== 'undefined' ? localStorage : null, LEVELS.length);
const store = () => writeSave(typeof localStorage !== 'undefined' ? localStorage : null, save, LEVELS.length);

const levelTitle = (idx) => (idx === 'endless' ? t('endlessPicnic') : t(`lv_${idx}`));

let G = null;

const ui = createOverlayUI({
  A,
  audio,
  actions: {
    onPlayPause() {
      audio.unlock();
      if (ui.isOpen) ui.closeGuide();
      if (scene === 'title') {
        audio.sfx('click');
        if (save.unlocked > 1) go('levels');
        else startLevel(0);
      } else if (scene === 'levels') {
        audio.sfx('click');
        startLevel(Math.min(save.unlocked - 1, LEVELS.length - 1));
      } else if (scene === 'play' && G) {
        audio.sfx('click');
        if (G.over) startLevel(G.idx);
        else G.paused = !G.paused;
      }
    },
    onRetry() {
      audio.unlock();
      if (scene === 'play' && G) {
        audio.sfx('click');
        startLevel(G.idx);
      }
    },
    onToggleSpeed() {
      audio.unlock();
      if (scene === 'play' && G && !G.over) {
        audio.sfx('click');
        G.speed = G.speed > PACE.time ? PACE.time : PACE.fast;
      }
    },
    onEarlyWave() {
      audio.unlock();
      triggerEarlyWave();
    },
    onToggleMute() {
      audio.unlock();
      audio.toggleMute();
    },
    onToggleLang() {
      audio.unlock();
      toggleLang();
      audio.sfx('click');
      ui.refreshLanguage();
      if (G && G.lv) {
        if (G.bannerSmall && G.banner) G.banner = G.lv.endless ? t('endlessPicnic') : `${G.idx + 1}. ${levelTitle(G.idx)}`;
      }
    },
    pauseForModal() {
      if (scene === 'play' && G && !G.over) {
        const prev = G.paused;
        G.paused = true;
        return prev;
      }
      return false;
    },
    resumeFromModal(wasPaused) {
      if (scene === 'play' && G && !G.over) {
        G.paused = wasPaused;
      }
    },
  },
});

const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
async function boot() {
  resize();
  requestAnimationFrame(frame);
  const meta = await (await fetch('assets/atlas.json')).json();
  let done = 0; const total = meta.pages + 2 + 1, tickP = () => { loadP = ++done / total; };
  const jobs = [];
  for (let i = 0; i < meta.pages; i++) jobs.push(loadImg(`assets/atlas-${i}.webp`).then((im) => { A.imgs[i] = im; tickP(); }));
  jobs.push(loadImg('assets/ground-dusk.webp').then((im) => { A.grounds.dusk = im; tickP(); }));
  jobs.push(loadImg('assets/paper.webp').then((im) => { A.paper = im; tickP(); }));
  jobs.push(loadImg('assets/logo.webp').then((im) => { A.logo = im; }).catch(() => 0));
  jobs.push(Promise.all([document.fonts.load('700 30px KevinSans'), document.fonts.load('400 30px KevinSans')]).catch(() => 0));
  jobs.push(audio.load().then(tickP, tickP));
  await Promise.all(jobs);
  A.frames = meta.frames;
  for (const k of Object.keys(meta.frames)) { const [id, pose, n] = k.split('/'); (A.counts[id] ||= {})[pose] = Math.max(A.counts[id][pose] || 0, +n + 1); }
  for (const name of ['h_red', 'h_blue', 'h_gold', 'h_ink', 'h_pink', 'h_green', 'h_cream']) {
    const f = A.frames[`${name}/idle/0`], t0 = document.createElement('canvas'); t0.width = f.w - 8; t0.height = f.h - 8;
    t0.getContext('2d').drawImage(A.imgs[f.p], f.x + 4, f.y + 4, f.w - 8, f.h - 8, 0, 0, f.w - 8, f.h - 8);
    A.pats[name] = ctx.createPattern(t0, 'repeat'); if (A.pats[name].setTransform) A.pats[name].setTransform(new DOMMatrix().scale(0.5));
  }
  go('title');
  for (const b of ['ember', 'moon', 'court', 'fern', 'candy']) loadImg(`assets/ground-${b}.webp`).then((im) => { A.grounds[b] = im; }).catch(() => 0);
}

function resize() {
  const fixed = window.__size, w = fixed ? fixed[0] : window.innerWidth, h = fixed ? fixed[1] : window.innerHeight;
  V.dpr = fixed ? 1 : Math.min(window.devicePixelRatio || 1, perf.dprCap);
  cv.width = Math.round(w * V.dpr); cv.height = Math.round(h * V.dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px';
  V.rot = h > w * 1.08; V.w = V.rot ? h : w; V.h = V.rot ? w : h; V.pw = w; V.ph = h;
  V.s = Math.min(V.w / L.W, V.h / L.H); V.ox = (V.w - L.W * V.s) / 2; V.oy = (V.h - L.H * V.s) / 2;
  V.x0 = -V.ox / V.s; V.x1 = L.W + V.ox / V.s; V.y0 = -V.oy / V.s; V.y1 = L.H + V.oy / V.s;
}
window.addEventListener('resize', resize); window.addEventListener('orientationchange', () => setTimeout(resize, 200));
function toWorld(e) {
  const r = cv.getBoundingClientRect(); let sx = e.clientX - r.left, sy = e.clientY - r.top;
  if (V.rot) { const lx = sy, ly = V.pw - sx; sx = lx; sy = ly; }
  return [(sx - V.ox) / V.s, (sy - V.oy) / V.s];
}
cv.addEventListener('pointerdown', (e) => { e.preventDefault(); audio.unlock(); [P.x, P.y] = toWorld(e); P.down = true; P.pressed = true; P.touch = e.pointerType !== 'mouse'; P.moved = 0; P.sx = P.x; P.sy = P.y; try { cv.setPointerCapture(e.pointerId); } catch (er) {  } });
cv.addEventListener('pointermove', (e) => { const [x, y] = toWorld(e); if (P.down) P.moved = Math.max(P.moved, Math.hypot(x - P.sx, y - P.sy)); P.x = x; P.y = y; P.touch = e.pointerType !== 'mouse'; });
const up = (e) => { audio.unlock(); if (!P.down) return; [P.x, P.y] = toWorld(e); P.down = false; P.released = true; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('contextmenu', (e) => e.preventDefault());
window.addEventListener('touchend', () => audio.unlock(), { passive: true }); window.addEventListener('click', () => audio.unlock());
window.addEventListener('keydown', (e) => {
  audio.unlock();
  if (e.key === 'Escape' && ui.isOpen) { ui.closeGuide(); e.preventDefault(); return; }
  if (e.key === 'g' || e.key === 'G') { ui.toggleGuide(); e.preventDefault(); return; }
  if (e.key === 'm' || e.key === 'M') { audio.toggleMute(); e.preventDefault(); return; }
  if (ui.isOpen) return;

  if (scene === 'title') {
    if ((e.key === 'Enter' || e.key === ' ') && sceneT > 0.2) {
      e.preventDefault();
      audio.sfx('click');
      if (save.unlocked > 1) go('levels'); else startLevel(0);
    }
    return;
  }
  if (scene === 'levels') {
    if (e.key === 'Enter') {
      e.preventDefault();
      audio.sfx('click');
      startLevel(Math.min(save.unlocked - 1, LEVELS.length - 1));
    } else if (e.key === 'Escape') {
      e.preventDefault();
      go('title');
    }
    return;
  }
  if (scene !== 'play' || !G) return;

  if (G.over) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (G.over === 'win' && typeof G.idx === 'number' && G.idx + 1 < LEVELS.length) startLevel(G.idx + 1);
      else startLevel(G.idx);
    }
    return;
  }

  if (e.key === 'Escape' || e.key === 'p' || e.key === 'P' || e.key === ' ') { G.paused = !G.paused; e.preventDefault(); return; }
  if (e.key === '1' && !e.shiftKey) { G.speed = PACE.time; e.preventDefault(); return; }
  if (e.key === '2' && !e.shiftKey) { G.speed = PACE.fast; e.preventDefault(); return; }
  if (e.key === 'n' || e.key === 'N') { triggerEarlyWave(); e.preventDefault(); return; }
  if ((e.key === 'r' || e.key === 'R') && G.paused) { startLevel(G.idx); e.preventDefault(); return; }

  if (e.shiftKey && e.code && e.code.startsWith('Digit')) {
    const n = Number(e.code.slice(5)) - 1;
    if (n >= 0 && n < G.tray.length && !G.paused) pickCard(n);
    return;
  }
  const n = '345678'.indexOf(e.key);
  if (n >= 0 && n + 2 < G.tray.length && !G.paused) pickCard(n + 2);
  if (e.key === 's' || e.key === 'S') { G.spoon = !G.spoon; G.sel = -1; }
  const sp = 'qwe'.indexOf(e.key.toLowerCase());
  if (sp >= 0 && sp < G.spells.length && !G.paused && !G.over) trySpell(G.spells[sp]);
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (G && !G.over && scene === 'play') G.paused = true;
    P.down = false; P.pressed = false; P.released = false;
    audio.suspend();
  } else {
    lastT = performance.now();
    audio.resume();
  }
});

function fr(id, pose = 'idle', n = 0) { return A.frames[`${id}/${pose}/${n}`]; }
function spr(f, x, y, sx = 1, sy = sx, rot = 0, alpha = 1) {
  if (!f || !A.imgs[f.p]) return;
  const k = 0.5;
  ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(sx, sy); if (alpha !== 1) ctx.globalAlpha *= alpha;
  ctx.drawImage(A.imgs[f.p], f.x, f.y, f.w, f.h, f.ox * k, f.oy * k, f.w * k, f.h * k);
  ctx.restore();
}
const S = (id, pose, n, x, y, sx, sy, rot, alpha) => spr(fr(id, pose, n), x, y, sx, sy, rot, alpha);
const boil = (id, pose, phase = 0, fps = 5) => Math.floor(now * fps + phase) % (A.counts[id]?.[pose] || 1);

const FONT = (size, light) => `${light ? 400 : 700} ${size}px KevinSans, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Avenir Next", sans-serif`;
function textW(str, size, light) { ctx.font = FONT(size, light); return ctx.measureText(str).width; }
function T(str, x, y, size = 30, o = {}) {
  if (o.maxW) { const w = textW(str, size, o.light); if (w > o.maxW) size *= o.maxW / w; }
  ctx.save();
  ctx.font = FONT(size, o.light); ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
  ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  if (o.edge !== 0) { ctx.lineJoin = 'round'; ctx.lineWidth = o.edge ?? size * 0.22; ctx.strokeStyle = o.edgeColor || PAPER; ctx.strokeText(str, 0, 0); }
  ctx.fillStyle = A.pats[o.fill || 'h_ink'] || INKC; ctx.fillText(str, 0, 0);
  ctx.restore();
}
function wrapText(str, x, y, size, maxW, o = {}) {
  ctx.font = FONT(size, o.light);
  const tokens = str.match(/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]|\S+\s*/g) || [str];
  const lines = [];
  let cur = '';
  for (const tok of tokens) {
    const next = cur + tok;
    if (ctx.measureText(next.trimEnd()).width > maxW && cur) {
      lines.push(cur.trimEnd());
      cur = tok.trimStart();
    } else {
      cur = next;
    }
  }
  if (cur.trimEnd()) lines.push(cur.trimEnd());
  lines.forEach((ln, i) => T(ln, x, y + (i - (lines.length - 1) / 2) * size * 1.25, size, Object.assign({ maxW }, o)));
}
function strip(str, x, y, size = 21, o = {}) {
  const maxW = o.maxW ?? Math.min(1180, V.x1 - V.x0 - 60); let w = textW(str, size, o.light); if (w > maxW - 56) { size *= (maxW - 56) / w; w = maxW - 56; }
  const W = w + 56, cx = o.free ? x : clamp(x, V.x0 + W / 2 + 8, V.x1 - W / 2 - 8);
  ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  S('strip', 'idle', 0, cx, y, W / 920, (size * 1.9) / 44); T(str, cx, y + 1, size, { edge: 0, fill: o.fill, light: o.light });
  ctx.restore(); return cx;
}
const hot = (x, y, w, h) => P.x >= x - w / 2 && P.x <= x + w / 2 && P.y >= y - h / 2 && P.y <= y + h / 2;
function button(label, x, y, o = {}) {
  const k = o.scale ?? 1, w = (o.w ?? 284) * k, h = 76 * k, over = hot(x, y, w + 16, h + 16), dn = over && P.down;
  const b = k * (dn ? 0.95 : over && !P.touch ? 1.04 : 1);
  S(o.plain ? 'btn2' : 'btn', 'idle', 0, x, y + (dn ? 2 : 0), b * (o.w ? o.w / 284 : 1), b, o.rot || 0);
  T(label, x, y + 1 + (dn ? 2 : 0), 34 * k, { fill: o.fill || 'h_ink', edge: 0, rot: o.rot, maxW: w - 44 * k });
  if (over && P.pressed) { P.pressed = false; audio.sfx('click'); return true; }
  return false;
}
function roundBtn(icon, x, y, o = {}) {
  const k = o.scale ?? 0.78, over = Math.hypot(P.x - x, P.y - y) < 42, dn = over && P.down;
  S('round', 'idle', 0, x, y, k * (dn ? 0.92 : 1)); S(icon, 'idle', 0, x, y, k * 0.95);
  if (o.off) S('i_off', 'idle', 0, x, y, k);
  if (o.on) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; S('glow', 'idle', 0, x, y, 0.5 * k); ctx.restore(); }
  if (over && P.pressed) { P.pressed = false; audio.sfx('click'); return true; }
  return false;
}
function ground(board = 'dusk') {
  const im = A.grounds[board] || A.grounds.dusk; if (!im) return;
  ctx.drawImage(im, L.GX, L.GY, L.GW, L.GH);
  for (const edge of [L.GY, L.GY + L.GH]) if (edge === L.GY ? V.y0 < edge : V.y1 > edge) { ctx.save(); ctx.translate(0, 2 * edge); ctx.scale(1, -1); ctx.drawImage(im, L.GX, L.GY, L.GW, L.GH); ctx.restore(); }
}
function dim(a = 0.35) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#1c1a2c'; ctx.fillRect(V.x0 - 4, V.y0 - 4, V.x1 - V.x0 + 8, V.y1 - V.y0 + 8); ctx.restore(); }

const FLIES = Array.from({ length: 16 }, (_, i) => { const side = i % 4; return { x: side === 0 ? rand(1180, 1500) : side === 1 ? rand(-220, 30) : rand(-200, 1480), y: side === 2 ? rand(-130, 96) : side === 3 ? rand(712, 850) : rand(0, 720), ph: rand(20), sp: rand(0.3, 0.8) }; });
function scenery() {
  S('hill', 'idle', 0, 1244, 590, 0.74);
  const flyCount = Math.max(4, Math.round(FLIES.length * perf.particleScale));
  for (let i = 0; i < flyCount; i++) {
    const f = FLIES[i];
    const a = Math.max(0, Math.sin(now * f.sp + f.ph));
    if (a < 0.05) continue;
    S('firefly', 'idle', a > 0.7 ? 1 : 0, f.x + Math.sin(now * 0.4 + f.ph) * 26, f.y + Math.cos(now * 0.31 + f.ph * 2) * 18, 0.7, 0.7, 0, a);
  }
}
function lamp() { S('shadow', 'idle', 0, 74, 622, 0.6, 0.8, 0, 0.7); S('lantern', 'idle', boil('lantern', 'idle', 0, 7), 70, 620, 0.72); }

function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t0 = Math.imul(a ^ (a >>> 15), 1 | a); t0 = (t0 + Math.imul(t0 ^ (t0 >>> 7), 61 | t0)) ^ t0; return ((t0 ^ (t0 >>> 14)) >>> 0) / 4294967296; }; }

function isBig(lv, i) { if (lv.endless) return i % 6 === 5; if (i === lv.waves - 1) return true; for (let k = 1; k < lv.flags; k++) if (i === Math.round((lv.waves * k) / lv.flags) - 1) return true; return false; }
function makeWave(lv, i, R) {
  const big = isBig(lv, i), last = !lv.endless && i === lv.waves - 1;
  let budget = (lv.base + lv.grow * i) * (big ? 2.4 : 1) * PACE.swarm * (lv.hard || 1);
  const list = [], types = Object.entries(lv.mix).filter(([, [, from]]) => i >= from);
  if (big) list.push({ type: 'flag', row: Math.floor(R() * L.ROWS), delay: 0 });
  if ((last && lv.queen) || (lv.endless && i % 12 === 11)) { for (const row of lv.queen === 2 ? [1, 3] : [2]) list.push({ type: 'queen', row, delay: 5 }); budget *= 0.7; }
  let guard = 0, lastRow = -1;
  while (budget > 0.3 && guard++ < 80) {
    const ok = types.filter(([tp]) => ANTS[tp].cost * (tp === 'tiny' ? 3 : 1) <= budget + 0.4);
    if (!ok.length) break;
    let tot = ok.reduce((s, [, [w]]) => s + w, 0), pick = R() * tot, type = ok[0][0];
    for (const [tp, [w]] of ok) { pick -= w; if (pick <= 0) { type = tp; break; } }
    let row = Math.floor(R() * L.ROWS); if (row === lastRow) row = (row + 1 + Math.floor(R() * 3)) % L.ROWS; lastRow = row;
    if (i === 0 && lv.tip === 'tut') row = 2;
    const span = big ? 7 : 5 + list.length * 1.2, delay = (big ? 1.2 : 0) + R() * span;
    if (type === 'tiny') { for (let k = 0; k < 3; k++) list.push({ type, row, delay: delay + k * 0.55 }); budget -= 1; }
    else { list.push({ type, row, delay }); budget -= ANTS[type].cost; }
  }
  return { big, last, list };
}

function triggerEarlyWave() {
  if (scene !== 'play' || !G || G.over || G.paused || G.staged) return false;
  const lv = G.lv;
  const more = lv.endless || G.wave < lv.waves - 1;
  if (!more) return false;
  const bonus = calcEarlyWaveBonus(G.waveT);
  if (bonus <= 0) return false;

  G.waveT = 0;
  G.earlyWaves = (G.earlyWaves || 0) + 1;
  G.earlyBonusTotal = (G.earlyBonusTotal || 0) + bonus;
  addSugar(bonus, 1080, 96);
  if (G.spells.length) G.rush = Math.min(100, G.rush + 8);
  audio.sfx('sugar', { pan: 0.4 });
  float(t('earlyWaveFloat', { bonus }), 1080, 128, 'h_gold');
  G.tip = t('earlyWaveBanner', { bonus });
  G.tipT = 3.5;
  return true;
}

function startLevel(idx) {
  const lv = idx === 'endless' ? ENDLESS : LEVELS[idx], R = mulberry(1234 + (idx === 'endless' ? 99 : idx) * 77);
  stepper.reset();
  G = {
    idx, lv, R, t: 0, sugar: lv.start + (idx === 0 ? 0 : 50), shown: lv.start + (idx === 0 ? 0 : 50), bump: 0, tray: SWEET_ORDER.slice(0, lv.sweets).map((id) => ({ id, cd: 0 })), sel: -1, drag: false, spoon: false,
    sweets: [], ants: [], shots: [], picks: [], crumbs: [], parts: [], decals: [], floats: [], queue: [],
    pins: Array.from({ length: L.ROWS }, () => ({ state: 'ready', x: 158, t: 0 })),
    wave: -1, waveT: Math.min(lv.first, lv.tip === 'tut' ? 11 : PACE.first), sky: lv.sky * 0.3, banner: null, bannerT: 0, shake: 0, speed: PACE.time, paused: false, over: null, overT: 0, pinsUsed: 0, tut: lv.tip === 'tut' && !save.seenTut ? 0 : -1, killed: 0, jarShake: 0, hint: null, warned: false, seen: {}, tip: null, tipT: 0,
    rush: lv.spells ? 20 : 0, spells: SPELL_ORDER.slice(0, lv.spells || 0), aim: null, bolts: [], geysers: [], meteors: [], todo: [], flash: 0, kick: 0, freeze: 0, casts: 0,
    earlyWaves: 0, earlyBonusTotal: 0, score: 0,
  };
  G.banner = lv.endless ? levelTitle('endless') : `${idx + 1}. ${levelTitle(idx)}`; G.bannerT = 0; G.bannerSmall = true;
  kit(idx);
  go('play'); audio.scene('play'); audio.intensity(0);
}
function kit(idx) {
  const n = typeof idx === 'number' ? idx : 9;
  const list = n === 0 ? [['gumball', 0, 1], ['gumball', 0, 3]] : [['sugarcube', 0, 1], ['sugarcube', 0, 2], ['sugarcube', 0, 3], ['gumball', 1, 0], ['gumball', 1, 2], ['gumball', 1, 4]];
  if (n >= 4) list.push(['sugarcube', 0, 0], ['sugarcube', 0, 4]);
  if (n >= 7) list.push(['jawbreaker', 4, 1], ['jawbreaker', 4, 3]);
  list.forEach(([id, c, r], i) => { if (!G.tray.some((tr) => tr.id === id)) return; G.sweets.push({ id, c, r, x: cellX(c), y: footY(r), hp: SWEETS[id].hp, t: 0, cd: id === 'sugarcube' ? 3 + i * 1.2 : rand(0.3, 0.9), act: 0, pop: -0.3 - i * 0.5, flash: 0, ph: rand(10), blink: rand(2, 5), crumbAcc: 0, wob: 0, bit: 0, alert: false }); });
}
const sweetAt = (c, r) => G.sweets.find((s) => s.c === c && s.r === r);
function pickCard(i) { const card = G.tray[i], d = SWEETS[card.id]; G.spoon = false; G.aim = null; if (card.cd > 0 || G.sugar < d.cost) { audio.sfx('no'); card.shake = 0.3; return false; } G.sel = G.sel === i ? -1 : i; audio.sfx('pick'); return true; }
function part(o) { G.parts.push(Object.assign({ t: 0, life: 0.6, vx: 0, vy: 0, g: 0, rot: 0, vr: 0, s: 1, s1: null, a: 1, pose: 'idle', n: 0 }, o)); }
function poof(x, y, k = 1) { part({ id: 'poof', seq: ['a', 'b', 'c'], x, y, life: 0.32, s: k }); }
function bits(x, y, n = 6, sp = 160) {
  const cnt = Math.max(1, Math.round(n * perf.particleScale));
  for (let i = 0; i < cnt; i++) { const a = rand(Math.PI * 2); part({ id: 'bit' + ((Math.random() * 6) | 0), x, y, vx: Math.cos(a) * rand(sp * 0.4, sp), vy: Math.sin(a) * rand(sp * 0.4, sp) - 60, g: 500, rot: rand(6), vr: rand(-8, 8), life: rand(0.35, 0.6), fade: true }); }
}
function float(str, x, y, fill = 'h_gold') { G.floats.push({ str, x, y, t: 0, fill }); }

function place(i, c, r) {
  const card = G.tray[i], d = SWEETS[card.id];
  G.sugar -= d.cost; card.cd = d.recharge; G.sel = -1;
  const s = { id: card.id, c, r, x: cellX(c), y: footY(r), hp: d.hp, t: 0, cd: rand(0.3, 0.9), act: 0, pop: 0, flash: 0, ph: rand(10), blink: rand(2, 5), crumbAcc: 0, wob: 0, bit: 0, alert: false };
  if (s.id === 'sugarcube') s.cd = 4; if (s.id === 'poprocks') { s.cd = 1.05; audio.sfx('fuse'); } if (s.id === 'caramel') s.life = -1;
  G.sweets.push(s); poof(s.x, s.y - 30, 0.8); audio.sfx('place', { pan: (s.x - 640) / 900 });
  if (G.tut === 1) G.tut = 2;
}
function addSugar(v, x, y) { G.sugar += v; G.bump = 1; if (x != null) float('+' + v, x, y - 20); }
function crystal(x, y, tx, ty, value = 25, fromCube = false) { G.picks.push({ x, y, tx, ty, value, t: 0, got: 0, fromCube, sx: x, sy: y, ph: rand(10) }); }

function spawnAnt(type, row, x) {
  const d = ANTS[type];
  const a = { type, d, id: d.sprite || type, r: row, x: x ?? rand(1370, 1440), y: footY(row) + rand(-5, 5), hp: d.hp, armor: d.armor || 0, maxHp: d.hp, t: rand(10), state: 'walk', slow: 0, rush: 0, stun: 0, flash: 0, kb: 0, eatT: 0, spawnT: 7, hexT: 3, healT: 1, grab: 0, loot: null, dead: false };
  G.ants.push(a);
  if (d.tip && !G.seen[type]) { G.seen[type] = true; G.tip = t(`ant_${type}_desc`); G.tipT = 6; }
  return a;
}
function hurt(a, dmg, o = {}) {
  if (a.dead) return;
  if (a.armor > 0 && !o.pierce) {
    a.armor -= dmg; a.flash = 0.1; if (!o.quiet) audio.sfx('tink', { pan: (a.x - 640) / 900 });
    if (a.armor <= 0) { part({ id: a.d.wear, pose: a.d.wear === 'leaf' ? 'torn' : 'c', x: a.x - 20, y: a.y - 80, vx: rand(40, 120), vy: -260, g: 900, vr: rand(-6, 6), life: 0.9, fade: true, s: a.d.scale }); audio.sfx('armor'); a.armor = 0; a.flash = 0.3; }
    return;
  }
  a.hp -= dmg; a.flash = 0.12; if (!o.quiet) audio.sfx('hit', { pan: (a.x - 640) / 900 });
  if (a.hp <= 0) kill(a, o);
}
function dropLoot(a) {
  const s2 = a.loot, c0 = clamp(Math.round((a.x - L.X0) / L.CW - 0.5), 0, L.COLS - 1); a.loot = null;
  const c = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((d) => c0 + d).find((cc) => cc >= 0 && cc < L.COLS && !sweetAt(cc, a.r));
  if (c == null) return;
  Object.assign(s2, { gone: false, c, r: a.r, x: cellX(c), y: footY(a.r), pop: 0, bit: 0, sleep: 0 }); G.sweets.push(s2); poof(s2.x, s2.y - 30, 0.8); audio.sfx('place', { pan: (s2.x - 640) / 900 });
}
function kill(a, o = {}) {
  a.dead = true; G.killed++; if (G.spells.length) G.rush = Math.min(100, G.rush + (a.d.cost < 1 ? 0.3 : 0.5 + a.d.cost * 0.5));
  const s = a.d.scale;
  part({ id: a.id, pose: 'hurt', n: 0, x: a.x, y: a.y - 30, vx: rand(40, 110), vy: -300, g: 900, rot: 0.2, vr: 6, life: 0.6, s, fade: true });
  G.decals.push({ id: 'splat', x: a.x, y: a.y, t: 0, s: s * (a.d.boss ? 1.6 : 1) }); poof(a.x - 10, a.y - 34 * s, a.d.boss ? 1.6 : 0.9);
  audio.sfx('die', { pan: (a.x - 640) / 900 });
  if (a.carry) G.crumbs.push({ x: a.x - 20, r: a.r, y: a.y, v: rand() < 0.5 ? 'a' : 'b', t: 0 });
  if (a.loot) dropLoot(a);
  if (a.d.bomb && !a.boomed) { a.boomed = true; after(0.12, () => { audio.sfx('boom'); blast(a.x - 10, a.y - 44, 0.9, 10); for (const b of G.ants) if (!b.dead && Math.abs(b.r - a.r) <= 1 && Math.abs(b.x - a.x) < 125) hurt(b, 170, { quiet: true }); }); }
  if (a.d.boss) { G.shake = 14; for (let i = 0; i < 4; i++) poof(a.x + rand(-60, 60), a.y - rand(20, 90), 1.2); }
  if (o.flat) G.decals[G.decals.length - 1].s *= 1.2;
}

function update(dt) {
  G.t += dt;
  const lv = G.lv;
  G.sky -= dt; if (G.sky <= 0) { G.sky = lv.sky * PACE.sky + rand(-0.6, 0.6); const x = rand(L.X0 + 60, L.X0 + L.CW * L.COLS - 60); crystal(x, -40, x, rand(L.Y0 + 70, L.Y0 + L.CH * L.ROWS - 40)); }
  G.shown = lerp(G.shown, G.sugar, 1 - Math.pow(0.001, dt)); if (Math.abs(G.shown - G.sugar) < 0.6) G.shown = G.sugar; G.bump = Math.max(0, G.bump - dt * 4);
  for (const c of G.tray) { c.cd = Math.max(0, c.cd - dt); c.shake = Math.max(0, (c.shake || 0) - dt); }

  if (!G.over && !G.staged) {
    const alive = G.ants.length + G.queue.length, more = lv.endless || G.wave < lv.waves - 1;
    if (more) {
      G.waveT -= dt; if (alive === 0 && G.wave >= 0 && G.waveT > 2.2) G.waveT = 2.2;
      const nextBig = isBig(lv, G.wave + 1);
      if (nextBig && G.waveT < 3.2 && !G.warned) { G.warned = true; const last = !lv.endless && G.wave + 1 === lv.waves - 1; G.banner = last ? t('lastSwarm') : t('swarmComing'); G.bannerT = 0; G.bannerSmall = false; audio.sfx('wave'); }
      if (G.waveT <= 0) {
        G.wave++; G.warned = false; const w = makeWave(lv, G.wave, G.R);
        for (const s of w.list) G.queue.push({ ...s });
        G.waveT = w.big ? PACE.bigGap : clamp(PACE.gap[0] - G.wave * 0.35, PACE.gap[1], PACE.gap[0]);
        if (w.last && lv.queen) audio.scene('boss');
      }
    } else if (alive === 0 && !G.picks.some((p) => p.got)) win();
    for (const q of G.queue) q.delay -= dt;
    for (const q of G.queue.filter((q) => q.delay <= 0)) spawnAnt(q.type, q.row);
    G.queue = G.queue.filter((q) => q.delay > 0);
  }

  for (const s of G.sweets) {
    s.t += dt; s.act = Math.max(0, s.act - dt); s.flash = Math.max(0, s.flash - dt); s.wob = Math.max(0, s.wob - dt * 3); { const p0 = s.pop; s.pop = Math.min(1, s.pop + dt * 4); if (p0 <= 0 && s.pop > 0) { poof(s.x, s.y - 30, 0.7); audio.sfx('place', { pan: (s.x - 640) / 900 }); } }
    s.blink -= dt; if (s.blink < -0.14) s.blink = rand(2.2, 5.5); s.bit = Math.max(0, s.bit - dt);
    s.alert = G.ants.some((a) => !a.dead && a.r === s.r && a.x > s.x - 24 && a.x < L.W + 60);
    const ahead = (range) => G.ants.filter((a) => !a.dead && a.r === s.r && a.x > s.x - 24 && a.x < Math.min(s.x + range, L.W + 40));
    if (s.sleep > 0) { s.sleep -= dt; s.act = 0; }
    else if (s.id === 'gumball' || s.id === 'peppermint') {
      if (ahead(2000).length) { s.cd -= dt; if (s.cd <= 0) { s.cd = 1.42; s.act = 0.22; const mint = s.id === 'peppermint'; G.shots.push({ x: s.x + 24, y: s.y - (mint ? 44 : 30), r: s.r, vx: 430, dmg: 20, slow: mint, id: mint ? 'mint' : 'gum' + ((Math.random() * 4) | 0), rot: 0, t: 0 }); audio.sfx(mint ? 'mintshot' : 'shoot', { pan: (s.x - 640) / 900 }); } }
    } else if (s.id === 'sugarcube') {
      s.cd -= dt; if (s.cd < 0.8 && s.act <= 0) s.act = 0.8;
      if (s.cd <= 0) { s.cd = PACE.cube + rand(-1, 1); crystal(s.x, s.y - 50, s.x + rand(-34, 34), s.y - rand(4, 20), 25, true); audio.sfx('grow', { pan: (s.x - 640) / 900 }); }
    } else if (s.id === 'poprocks') {
      s.cd -= dt; s.wob = 1;
      if (s.cd <= 0) {
        s.hp = -1; s.gone = true; audio.sfx('boom'); blast(s.x, s.y - 40, 1.25, 18);
        part({ id: 'burst', seq: ['a', 'b', 'b'], x: s.x, y: s.y - 40, life: 0.34, s: 1.1 }); bits(s.x, s.y - 40, 26, 420);
        for (const a of G.ants) if (!a.dead && Math.abs(a.r - s.r) <= 1 && Math.abs(a.x - s.x) < L.CW * 1.6) hurt(a, 1800, { pierce: true, quiet: true });
      }
    } else if (s.id === 'sprinkles') {
      const tgts = ahead(L.CW * 3.3);
      if (s.fire > 0) { s.fire -= dt; if (s.fire <= 0) for (const a of ahead(L.CW * 3.35)) { hurt(a, 30, { quiet: true }); bits(a.x - 20, a.y - 40, 2, 90); } }
      if (tgts.length) { s.cd -= dt; if (s.cd <= 0) { s.cd = 1.55; s.act = 0.4; s.fire = 0.16; audio.sfx('spray', { pan: (s.x - 640) / 900 }); const spCnt = Math.max(5, Math.round(14 * perf.particleScale)); for (let i = 0; i < spCnt; i++) part({ id: 'bit' + (i % 6), x: s.x + 30, y: s.y - 90, vx: rand(120, 620), vy: rand(-220, -40), g: 900, rot: rand(6), vr: rand(-9, 9), life: rand(0.3, 0.55), fade: true }); } }
    } else if (s.id === 'gummy') {
      const tgts = ahead(L.CW * 1.2).filter((a) => !a.d.fly).sort((a, b) => a.x - b.x);
      if (s.fire > 0) { s.fire -= dt; if (s.fire <= 0 && tgts[0]) { const a = tgts[0]; hurt(a, 75, { quiet: true }); a.kb = a.d.boss || a.d.tough ? 10 : a.d.heavy ? 26 : 52; a.stun = a.d.tough ? 0.12 : 0.35; audio.sfx('punch', { pan: (s.x - 640) / 900 }); part({ id: 'pow', pose: 'a', x: a.x - 20, y: a.y - 50, life: 0.16, s: 1, s1: 1.5 }); G.shake = Math.max(G.shake, 3); } }
      if (tgts.length) { s.cd -= dt; if (s.cd <= 0) { s.cd = 1.25; s.act = 0.3; s.fire = 0.1; } }
    } else if (s.id === 'caramel') {
      const on = G.ants.filter((a) => !a.dead && !a.d.fly && a.r === s.r && Math.abs(a.x - 24 - s.x) < L.CW * 0.52);
      for (const a of on) { if (!a.stuck) audio.sfx('stick'); a.stuck = 0.15; hurt(a, 12 * dt, { quiet: true, pierce: true }); }
      if (on.length && s.life < 0) s.life = 34; if (s.life > 0) { s.life -= dt; if (s.life <= 0) { s.gone = true; poof(s.x, s.y - 10, 0.7); } }
    }
    if (s.hp <= 0 && !s.gone) { s.gone = true; poof(s.x, s.y - 30, 1); bits(s.x, s.y - 40, 8); for (let i = 0; i < 2; i++) if (G.crumbs.filter((c) => c.r === s.r && Math.abs(c.x - s.x) < 50).length < 3) G.crumbs.push({ x: s.x + rand(-30, 20), r: s.r, y: s.y + rand(-4, 6), v: i ? 'a' : 'b', t: 0 }); }
  }
  G.sweets = G.sweets.filter((s) => !s.gone);

  let onCloth = 0, near = 0;
  for (const a of G.ants) {
    if (a.dead) continue;
    a.t += dt; a.flash = Math.max(0, a.flash - dt); a.slow = Math.max(0, a.slow - dt); a.rush = Math.max(0, a.rush - dt); a.stun = Math.max(0, a.stun - dt); a.stuck = Math.max(0, (a.stuck || 0) - dt);
    if (a.kb > 0) { const k = Math.min(a.kb, 300 * dt); a.x += k; a.kb -= k; }
    if (a.x < L.X0 + L.CW * L.COLS + 30) onCloth++; if (a.x < L.X0 + L.CW * 4) near++;
    const sp = a.d.speed * L.CW * (a.slow > 0 ? 0.5 : 1) * (a.stuck > 0 ? 0.4 : 1) * (a.rush > 0 ? 1.8 : 1) * (a.x > 1200 ? 2.6 : 1);
    const tgt = a.d.fly || a.loot ? null : G.sweets.find((s) => !s.gone && s.r === a.r && s.id !== 'caramel' && a.x > s.x - 20 && a.x <= s.x + a.d.reach);
    if (a.loot) { a.state = 'walk'; a.x += a.d.speed * L.CW * 1.2 * (a.slow > 0 ? 0.5 : 1) * dt; if (a.x > V.x1 + 70) { a.dead = true; float('gone', V.x1 - 60, a.y - 120, 'h_red'); } }
    else if (a.stun > 0) { a.state = 'walk'; }
    else if (tgt && a.d.bomb) {
      a.dead = true; a.boomed = true; G.killed++; audio.sfx('boom'); blast(tgt.x + 20, tgt.y - 44, 1.1, 14); part({ id: 'burst', seq: ['a', 'b'], x: tgt.x + 20, y: tgt.y - 44, life: 0.26, s: 0.7 });
      for (const s2 of G.sweets) if (s2.c === tgt.c && Math.abs(s2.r - tgt.r) <= 1 && s2.id !== 'caramel') { s2.hp -= s2 === tgt ? 520 : 240; s2.bit = 0.6; s2.flash = 0.15; s2.wob = 1; }
    }
    else if (tgt && a.d.steal && tgt.id !== 'jawbreaker' && tgt.id !== 'poprocks') {
      a.state = 'eat'; a.swing = 0.45; a.grab += dt * (a.slow > 0 ? 0.5 : 1); tgt.bit = 0.4; tgt.wob = Math.max(tgt.wob, 0.6);
      if (a.grab >= 0.8) { a.grab = 0; a.loot = tgt; tgt.gone = true; audio.sfx('yoink', { pan: (a.x - 640) / 900 }); float('!', a.x - 10, a.y - 150 * a.d.scale, 'h_red'); poof(tgt.x, tgt.y - 30, 0.7); }
    }
    else if (tgt) {
      if (a.state !== 'eat') { a.state = 'eat'; a.swing = 0; a.eatT = 0.3; }
      const dmg = a.d.bite * (a.slow > 0 ? 0.5 : 1) * dt; tgt.hp -= dmg; tgt.bit = 0.5; a.swing += dt * (a.slow > 0 ? 0.5 : 1);
      a.eatT -= dt * (a.slow > 0 ? 0.5 : 1); if (a.eatT <= 0) { a.eatT = 0.6; tgt.flash = 0.1; tgt.wob = 1; audio.sfx('munch', { pan: (a.x - 640) / 900 }); bits(tgt.x + 20, tgt.y - 44, 2, 110); part({ id: 'pow', pose: 'a', x: tgt.x + 22, y: tgt.y - 46, life: 0.12, s: 0.5, s1: 0.9 }); }
      tgt.crumbAcc += dmg; const per = tgt.id === 'jawbreaker' ? 900 : 110;
      if (tgt.crumbAcc >= per) { tgt.crumbAcc -= per; if (G.crumbs.filter((c) => c.r === tgt.r && Math.abs(c.x - tgt.x) < 60).length < 3) { if (!save.seenCrumb) { save.seenCrumb = true; store(); G.tip = t('crumbTip'); G.tipT = 7; } G.crumbs.push({ x: tgt.x - rand(26, 46), r: tgt.r, y: tgt.y + rand(-6, 6), v: rand() < 0.5 ? 'a' : 'b', t: 0 }); } }
    } else {
      a.state = 'walk'; a.x -= sp * dt;
      if (!a.carry) { const ci = G.crumbs.findIndex((c) => c.r === a.r && Math.abs(c.x - (a.x - 20)) < 16); if (ci >= 0) { G.crumbs.splice(ci, 1); a.carry = true; a.rush = 6; audio.sfx('yoink', { pan: (a.x - 640) / 900 }); float('!', a.x - 10, a.y - 130 * a.d.scale, 'h_red'); } }
    }
    if (a.d.hex && !a.loot) { a.hexT -= dt; if (a.hexT <= 0) { const v = G.sweets.filter((s) => !s.gone && s.r === a.r && s.id !== 'caramel' && s.id !== 'poprocks' && s.x < a.x && a.x - s.x < L.CW * 3.4 && !(s.sleep > 0)).sort((p, q) => q.x - p.x)[0]; if (v) { v.sleep = 4.5; a.hexT = 6.5; audio.sfx('hex', { pan: (a.x - 640) / 900 }); part({ id: 'flash', pose: 'a', x: v.x, y: v.y - 50, life: 0.2, s: 0.4, s1: 0.8 }); float('zzz', v.x, v.y - 110, 'h_blue'); } else a.hexT = 1; } }
    if (a.d.heal) { a.healT -= dt; if (a.healT <= 0) { a.healT = 1; let n = 0; for (const b of G.ants) if (!b.dead && b !== a && Math.abs(b.r - a.r) <= 1 && Math.abs(b.x - a.x) < 170 && b.hp < b.maxHp) { b.hp = Math.min(b.maxHp, b.hp + 30); if (n++ < 3) float('+', b.x - 6, b.y - 130 * b.d.scale, 'h_green'); } } }
    if (a.d.boss) { a.spawnT -= dt; if (a.spawnT <= 0 && a.x < 1250) { a.spawnT = 8; for (const dr of [-1, 1]) { const r = clamp(a.r + dr, 0, L.ROWS - 1); const k = spawnAnt('tiny', r, a.x + 50); poof(k.x, k.y - 20, 0.6); } } }
    const pin = G.pins[a.r];
    if (a.x < L.X0 - 4 && pin.state === 'ready') { pin.state = 'roll'; G.pinsUsed++; audio.sfx('pin'); G.shake = 8; if (!save.seenPin) { save.seenPin = true; store(); G.tip = t('pinTip'); G.tipT = 7; } }
    if (a.x < 124 && !G.over) lose(a);
  }
  for (const pin of G.pins) if (pin.state === 'roll') {
    pin.x += 560 * dt; pin.t += dt;
    for (const a of G.ants) if (!a.dead && G.pins[a.r] === pin && Math.abs(a.x - 20 - pin.x) < 40) { a.armor = 0; hurt(a, 99999, { pierce: true, quiet: true, flat: true }); }
    if (pin.x > V.x1 + 80) pin.state = 'gone';
  }
  G.ants = G.ants.filter((a) => !a.dead);
  audio.intensity(G.over ? 0 : near > 2 || onCloth > 7 || (G.banner && !G.bannerSmall) ? 2 : onCloth > 0 ? 1 : 0);

  for (const s of G.shots) {
    s.x += s.vx * dt; s.t += dt; s.rot += dt * 9;
    const a = G.ants.find((ant) => !ant.dead && ant.r === s.r && s.x >= ant.x - (ant.d.boss ? 40 : 26) && s.x <= ant.x + 30);
    if (a) { s.gone = true; if (s.slow && a.armor <= 0) a.slow = 5; hurt(a, s.dmg); part({ id: 'pow', pose: 'a', x: s.x + 6, y: s.y, life: 0.12, s: 0.6, s1: 1 }); if (s.slow) part({ id: 'chill', x: s.x, y: s.y - 16, vy: -40, life: 0.4, fade: true }); }
    if (s.x > V.x1 + 60) s.gone = true;
  }
  G.shots = G.shots.filter((s) => !s.gone);

  const grab = (x, y, rad) => (!P.touch ? Math.hypot(P.x - x, P.y - y) < rad : (P.down || P.pressed) && Math.hypot(P.x - x, P.y - y) < rad * 1.5);
  for (const p of G.picks) {
    p.t += dt;
    if (p.got) { p.got += dt * 2.4; if (p.got >= 2) { p.gone = true; addSugar(p.value); } continue; }
    const k = p.fromCube ? clamp(p.t / 0.5, 0, 1) : clamp(p.t / ((p.ty + 40) / 120), 0, 1);
    p.x = lerp(p.sx, p.tx, k); p.y = p.fromCube ? lerp(p.sy, p.ty, k) - Math.sin(k * Math.PI) * 50 : lerp(p.sy, p.ty, k);
    const rest = p.t - (p.fromCube ? 0.5 : (p.ty + 40) / 120);
    if (rest > 9) p.gone = true; p.fade = rest > 7 ? 0.5 + 0.5 * Math.sin(rest * 18) : 1;
    if (!G.over && grab(p.x, p.y, 44)) { p.got = 1; p.gx = p.x; p.gy = p.y; audio.sfx('sugar', { pan: (p.x - 640) / 900 }); float('+' + p.value, p.x, p.y - 24); if (G.tut === 2) { G.tut = -1; save.seenTut = true; store(); } }
  }
  G.picks = G.picks.filter((p) => !p.gone);
  for (const c of G.crumbs) { c.t += dt; if (!G.over && grab(c.x, c.y - 10, 34)) { c.gone = true; addSugar(10, c.x, c.y - 10); audio.sfx('crumb', { pan: (c.x - 640) / 900 }); bits(c.x, c.y - 10, 3, 80); } }
  G.crumbs = G.crumbs.filter((c) => !c.gone);

  spellsUpdate(dt);
  for (const p of G.parts) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; }
  G.parts = G.parts.filter((p) => p.t < p.life);
  for (const d of G.decals) d.t += dt; G.decals = G.decals.filter((d) => d.t < 9);
  for (const f of G.floats) f.t += dt; G.floats = G.floats.filter((f) => f.t < 0.9);
  if (G.banner) { G.bannerT += dt; if (G.bannerT > (G.bannerSmall ? 2.4 : 3.2)) G.banner = null; } else G.bannerT = 99;
  G.tipT = Math.max(0, G.tipT - dt);
  if (G.tut === 0 && G.sel >= 0) G.tut = 1;
}

const after = (t0, fn) => G.todo.push({ t: G.t + t0, fn });
function blast(x, y, k = 1, shake = 10) {
  part({ id: 'flash', seq: ['a', 'b'], x, y, life: 0.16, s: 0.7 * k, s1: 1.15 * k });
  part({ id: 'shock', n: 0, x, y: y + 18, life: 0.42, s: 0.25 * k, s1: 1.5 * k, fade: true });
  part({ id: 'shock', n: 1, x, y: y + 18, life: 0.62, s: 0.12 * k, s1: 1.05 * k, fade: true });
  const embers = Math.max(3, Math.round(9 * k * perf.particleScale));
  for (let i = 0; i < embers; i++) { const a = rand(Math.PI * 2), sp = rand(160, 520) * k; part({ id: 'ember' + (i % 2), x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.7 - 160, g: 700, rot: rand(6), vr: rand(-10, 10), life: rand(0.4, 0.8), s: rand(0.6, 1.2), fade: true }); }
  G.shake = Math.max(G.shake, shake); G.flash = Math.max(G.flash, 0.07 * k); G.kick = Math.max(G.kick, 0.7 * k); G.freeze = Math.max(G.freeze, 0.045 * k);
}
function trySpell(id) { const sp = SPELLS[id]; if (G.rush < sp.cost) { audio.sfx('no'); return; } G.sel = -1; G.spoon = false; if (sp.aim) { G.aim = G.aim === id ? null : id; audio.sfx('pick'); } else cast(id); }
function cast(id, c, r) {
  const sp = SPELLS[id]; if (G.rush < sp.cost) { audio.sfx('no'); return false; }
  if (id === 'bolt' && !castBolt()) { audio.sfx('no'); return false; }
  if (id === 'geyser') G.geysers.push({ c, r, x: cellX(c), y: footY(r), t: 0 });
  if (id === 'meteor') castMeteor();
  G.rush -= sp.cost; G.aim = null; G.casts++; return true;
}
function castBolt() {
  const ts = G.ants.filter((a) => !a.dead && a.x < V.x1 + 20).sort((a, b) => a.x - b.x).slice(0, 7); if (!ts.length) return false;
  let from = [ts[0].x + 110, V.y0 - 40];
  ts.forEach((a, i) => after(i * 0.07, () => {
    if (a.dead) return; const to = [a.x - 4, a.y - 74 * a.d.scale];
    G.bolts.push({ a: from, b: to, t: 0, life: 0.36, seed: (Math.random() * 1e6) | 0, w: i ? 1 : 1.4 }); from = to;
    hurt(a, 320, { quiet: true, pierce: true }); a.stun = Math.max(a.stun, 0.7); a.flash = 0.3;
    part({ id: 'flash', pose: 'a', x: to[0], y: to[1], life: 0.14, s: 0.45, s1: 0.8 }); part({ id: 'shock', x: to[0], y: a.y - 6, life: 0.3, s: 0.12, s1: 0.5, fade: true });
    G.shake = Math.max(G.shake, i ? 4 : 9); if (!i) { G.flash = 0.1; G.kick = 0.6; G.freeze = 0.04; }
    audio.sfx('zap', { pan: (a.x - 640) / 900, n: i });
  }));
  return true;
}
function castMeteor() {
  audio.sfx('rain');
  for (let i = 0; i < 11; i++) after(0.1 + i * 0.15, () => {
    const live = G.ants.filter((a) => !a.dead && a.x < V.x1); let tx, ty;
    if (live.length) { const a = live[(Math.random() * live.length) | 0]; tx = a.x - 16; ty = a.y - 24; } else { tx = rand(L.X0 + 300, L.X0 + L.CW * L.COLS); ty = footY((Math.random() * L.ROWS) | 0) - 24; }
    G.meteors.push({ tx, ty, sx: tx - 470, sy: ty - 760, x: tx - 470, y: ty - 760, t: 0, dur: 0.4 });
  });
}
function spellsUpdate(dt) {
  const due = G.todo.filter((e) => e.t <= G.t); if (due.length) { G.todo = G.todo.filter((e) => e.t > G.t); for (const e of due) e.fn(); }
  if (G.spells.length && G.ants.length && !G.over) G.rush = Math.min(100, G.rush + PACE.rush * dt);
  if (!save.seenSpell && G.spells.length && G.rush >= SPELLS[G.spells[0]].cost && G.ants.length) { save.seenSpell = true; store(); G.tip = t('spellTip'); G.tipT = 8; }
  for (const b of G.bolts) b.t += dt; G.bolts = G.bolts.filter((b) => b.t < b.life);
  for (const g of G.geysers) {
    const t0 = g.t; g.t += dt;
    if (t0 < 0.3 && g.t >= 0.3) { audio.sfx('place'); poof(g.x, g.y - 10, 0.8); G.shake = Math.max(G.shake, 4); }
    if (t0 < 0.62 && g.t >= 0.62) {
      audio.sfx('geyser'); blast(g.x, g.y - 60, 1.5, 16);
      for (const a of G.ants) if (!a.dead && Math.abs(a.r - g.r) <= 1 && Math.abs(a.x - g.x) < L.CW * 1.6) { hurt(a, 950, { pierce: true, quiet: true }); if (!a.dead) { a.kb = a.d.boss || a.d.tough ? 20 : 70; a.stun = 1; } }
    }
    if (g.t >= 0.62 && g.t < 1.75) { G.shake = Math.max(G.shake, 5); const fc = Math.max(2, Math.round(4 * perf.particleScale)); for (let i = 0; i < fc; i++) part({ id: 'foam' + ((Math.random() * 3) | 0), x: g.x + rand(-14, 14), y: g.y - 120, vx: rand(-230, 230), vy: rand(-1250, -650), g: 1700, life: rand(0.8, 1.4), s: rand(0.5, 1.15), fade: true }); }
    if (t0 < 1.8 && g.t >= 1.8) part({ id: 'cola', x: g.x, y: g.y - 20, vx: rand(-80, 80), vy: -900, g: 1500, vr: 9, life: 1.1, s: 0.62, fade: true });
  }
  G.geysers = G.geysers.filter((g) => g.t < 1.8);
  for (const m of G.meteors) {
    m.t += dt; const u = Math.min(1, m.t / m.dur); m.x = lerp(m.sx, m.tx, u); m.y = lerp(m.sy, m.ty, u);
    part({ id: 'ember' + ((Math.random() * 2) | 0), x: m.x - 34 + rand(-12, 12), y: m.y - 52 + rand(-12, 12), vx: rand(-40, 40), vy: rand(-30, 30), life: 0.3, s: rand(0.5, 1), fade: true, rot: rand(6) });
    if (u >= 1) {
      m.gone = true; audio.sfx('impact', { pan: (m.tx - 640) / 900 }); blast(m.tx, m.ty, 1, 11); G.decals.push({ id: 'crater', x: m.tx, y: m.ty + 20, t: 0, s: 0.8 });
      for (const a of G.ants) if (!a.dead && Math.hypot(a.x - 10 - m.tx, a.y - 24 - m.ty) < 112) { hurt(a, 620, { pierce: true, quiet: true }); if (!a.dead) a.stun = 0.5; }
    }
  }
  G.meteors = G.meteors.filter((m) => !m.gone);
}
function drawGeyser(g) {
  const k = 0.62;
  if (g.t < 0.3) { const u = g.t / 0.3; S('shadow', 'idle', 0, g.x, g.y + 2, 0.6 * u, 0.8 * u, 0, 0.8); S('cola', 'idle', 0, g.x, g.y - (1 - u * u) * 620, k); return; }
  const sq = g.t < 0.42 ? 1 - Math.sin(((g.t - 0.3) / 0.12) * Math.PI) * 0.18 : 1, sh = g.t > 0.62 ? Math.sin(now * 70) * 2.5 : 0;
  S('shadow', 'idle', 0, g.x, g.y + 2, 0.6, 0.8, 0, 0.8);
  if (g.t >= 0.36 && g.t < 0.62) { const u = (g.t - 0.36) / 0.26; S('mint', 'idle', 0, g.x, g.y - 106 - (1 - u * u) * 320, 0.9, 0.9, u * 6); }
  if (g.t >= 0.62) { const grow = Math.min(1, (g.t - 0.62) / 0.1), fall = clamp((1.78 - g.t) / 0.25, 0, 1), sy = (0.25 + 0.75 * back(grow)) * (0.3 + 0.7 * fall); S('gush', 'idle', Math.floor(now * 12) % 3, g.x + sh, g.y - 96, 0.8 * (0.8 + 0.2 * fall), 0.92 * sy); }
  S('cola', 'idle', 0, g.x + sh, g.y, k * (2 - sq), k * sq);
}
function drawBolt(b) {
  const u = b.t / b.life, [x0, y0] = b.a, [x1, y1] = b.b, len = Math.hypot(x1 - x0, y1 - y0) || 1, n = Math.max(3, Math.round(len / 34));
  const R = mulberry(b.seed + Math.floor(now * 22) * 7919), nx = -(y1 - y0) / len, ny = (x1 - x0) / len, pts = [[x0, y0]];
  for (let i = 1; i < n; i++) { const f = i / n, o = (R() * 2 - 1) * 22; pts.push([x0 + (x1 - x0) * f + nx * o, y0 + (y1 - y0) * f + ny * o]); }
  pts.push([x1, y1]);
  const path = (p, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w * b.w; ctx.beginPath(); p.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.stroke(); };
  const kq = 1 + ((R() * (n - 2)) | 0), q = pts[kq], a = Math.atan2(y1 - y0, x1 - x0) + (R() < 0.5 ? 0.8 : -0.8), fl = 40 + R() * 60;
  const fork = [q, [q[0] + Math.cos(a) * fl * 0.5 + (R() * 2 - 1) * 10, q[1] + Math.sin(a) * fl * 0.5], [q[0] + Math.cos(a) * fl, q[1] + Math.sin(a) * fl]];
  ctx.save(); ctx.globalAlpha = u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4; ctx.lineJoin = 'miter'; ctx.miterLimit = 6; ctx.lineCap = 'round';
  path(fork, '#6a4a1e', 11); path(fork, '#fbf6e4', 9); path(fork, A.pats.h_gold, 4.5);
  path(pts, '#6a4a1e', 17.5); path(pts, '#fbf6e4', 15); path(pts, A.pats.h_gold, 8.5); path(pts, '#fbf6e4', 2.6);
  ctx.restore();
}
function spellsDraw() {
  for (const m of G.meteors) S('meteor', 'idle', Math.floor(now * 14) % 3, m.x, m.y, 0.82, 0.82, Math.atan2(m.ty - m.sy, m.tx - m.sx));
  for (const b of G.bolts) drawBolt(b);
}
function spellButtons() {
  G.spells.forEach((id, i) => {
    const sp = SPELLS[id], x = 1236, y = 214 + i * 96, k = clamp(G.rush / sp.cost, 0, 1), ready = k >= 1, over = Math.hypot(P.x - x, P.y - y) < 46;
    const b = (ready ? 1.02 + Math.sin(now * 6 + i) * 0.03 : 0.95) * (over && P.down ? 0.94 : 1);
    S('round', 'idle', 0, x, y, b * 1.05);
    ctx.save(); ctx.beginPath(); ctx.rect(x - 46, y + 36 - 72 * k, 92, 72 * k + 8); ctx.clip(); ctx.globalCompositeOperation = 'multiply'; S('sp_fill', 'idle', 0, x, y, b * 0.9, b * 0.9, 0, ready ? 1 : 0.7); ctx.restore();
    S(sp.icon, 'idle', 0, x, y, b, b, ready ? Math.sin(now * 6 + i) * 0.06 : 0, ready ? 1 : 0.5);
    if (G.aim === id) S('shock', 'idle', boil('shock', 'idle', 0, 6), x, y, 0.3, 0.44);
    if (over && !P.touch) G.hintSpell = id;
    if (over && P.pressed && !G.over && !G.paused) { P.pressed = false; trySpell(id); }
  });
}

function win() {
  G.over = 'win'; G.overT = 0; audio.scene('none'); audio.sfx('win');
  const stars = G.pinsUsed === 0 ? 3 : G.pinsUsed <= 2 ? 2 : 1; G.stars = stars;
  G.score = computeLevelScore({
    stars,
    killed: G.killed,
    earlyBonusTotal: G.earlyBonusTotal || 0,
    sugarLeft: G.sugar,
    pinsUsed: G.pinsUsed,
    wave: Math.max(0, G.wave),
    won: true,
  });
  if (typeof G.idx === 'number') {
    recordWin(save, { idx: G.idx, stars, score: G.score, totalLevels: LEVELS.length, earlyBonus: G.earlyBonusTotal || 0 });
    store();
  }
}
function lose(a) {
  G.over = 'lose'; G.overT = 0; G.jarShake = 1; audio.scene('none'); audio.sfx('lose');
  G.score = computeLevelScore({
    stars: 0,
    killed: G.killed,
    earlyBonusTotal: G.earlyBonusTotal || 0,
    sugarLeft: G.sugar,
    pinsUsed: G.pinsUsed,
    wave: Math.max(0, G.wave),
    won: false,
  });
  if (G.lv.endless) {
    recordEndless(save, { wave: G.wave + 1, score: G.score, earlyBonus: G.earlyBonusTotal || 0 });
    store();
  }
  void a;
}

function boardInput() {
  if (G.over || G.paused || ui.isOpen) return;
  const c = Math.floor((P.x - L.X0) / L.CW), r = Math.floor((P.y - L.Y0) / L.CH), inBoard = c >= 0 && c < L.COLS && r >= 0 && r < L.ROWS;
  G.hover = inBoard ? { c, r } : null;
  const n = G.tray.length;
  for (let i = 0; i < n; i++) { const x = 238 + i * 84, y = 56; if (P.pressed && hot(x, y, 82, 108)) { P.pressed = false; if (pickCard(i) && G.sel === i) G.drag = true; } }
  if (P.released) {
    if (G.drag && G.sel >= 0 && inBoard && P.moved > 30) tryPlace(c, r);
    G.drag = false;
  }
  const onPick = G.picks.some((p) => !p.got && Math.hypot(P.x - p.x, P.y - p.y) < 48) || G.crumbs.some((cr) => Math.hypot(P.x - cr.x, P.y - (cr.y - 10)) < 36);
  if (P.pressed && inBoard && G.aim) { cast(G.aim, c, r); P.pressed = false; }
  if (P.pressed && inBoard && !onPick) {
    if (G.spoon) { const s = sweetAt(c, r); if (s) { s.gone = true; poof(s.x, s.y - 30); audio.sfx('place'); G.spoon = false; } P.pressed = false; }
    else if (G.sel >= 0) { tryPlace(c, r); P.pressed = false; }
  }
}
function tryPlace(c, r) {
  if (sweetAt(c, r)) { audio.sfx('no'); return; }
  const card = G.tray[G.sel]; if (!card || G.sugar < SWEETS[card.id].cost || card.cd > 0) { audio.sfx('no'); G.sel = -1; return; }
  place(G.sel, c, r);
}

function sweetPose(s) {
  const d = SWEETS[s.id], has = (p) => A.counts[s.id]?.[p];
  if (s.id === 'jawbreaker') { const k = s.hp / d.hp; return k <= 0.33 ? 'core' : k <= 0.66 ? 'hurt' : s.blink < 0 ? 'blink' : s.alert ? 'alert' : 'idle'; }
  if (s.sleep > 0 && has('blink')) return 'blink';
  if (s.act > 0 && has('act')) return 'act';
  if (s.bit > 0 && has('hurt')) return 'hurt';
  if (s.blink < 0 && has('blink')) return 'blink';
  if (s.alert && has('alert')) return 'alert';
  return 'idle';
}
function drawSweet(s, x = s.x, y = s.y, k = 0.76, alpha = 1) {
  const pose = sweetPose(s), n = boil(s.id, pose, s.ph);
  const pop = back(s.pop), br = Math.sin(s.t * 2.4 + s.ph) * 0.025, rec = s.act > 0 && (s.id === 'gumball' || s.id === 'peppermint') ? Math.sin((s.act / 0.22) * Math.PI) * 0.1 : 0;
  const wob = Math.sin(now * 38) * 0.04 * s.wob - (s.bit > 0 ? 0.05 : 0);
  spr(fr(s.id, pose, n), x, y, k * pop * (1 + br * 0.6 + rec), k * pop * (1 - br - rec), wob, alpha);
  if (s.flash > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; spr(fr(s.id, pose, n), x, y, k * pop, k * pop, wob, 0.28); ctx.restore(); }
  if (s.sleep > 0) for (const i of [0, 1]) { const u = (now * 0.7 + i * 0.5) % 1; T('z', x + 22 + u * 16 + i * 6, y - 92 - u * 34, 16 + u * 12, { fill: 'h_blue', alpha: 1 - u, edge: 4 }); }
}
function drawAnt(a) {
  const k = a.d.scale, reel = a.flash > 0.02 || a.stun > 0, pose = reel ? 'hurt' : a.state === 'eat' ? 'eat' : 'walk', cnt = A.counts[a.id]?.[pose] || 1;
  const rate = 7 * (a.slow > 0 ? 0.5 : 1) * (a.rush > 0 ? 1.7 : 1) * (a.d.speed / 0.215) ** 0.5;
  const n = pose === 'hurt' ? 0 : pose === 'eat' ? (((a.swing || 0) + 0.3) % 0.6 < 0.4 ? 0 : 1) : Math.floor(a.t * rate) % cnt, f = fr(a.id, pose, n);
  if (!f) return;
  const lift = a.d.fly ? 56 * k + Math.sin(a.t * 6) * 5 : 0, y = a.y - lift, dir = a.loot ? -1 : 1;
  S('shadow', 'idle', 0, a.x + 8 * k * dir, a.y + 2, k * (a.d.boss ? 1.9 : a.d.tough ? 1.7 : a.id === 'tiny' ? 0.5 : 0.95) * (a.d.fly ? 0.7 : 1), k, 0, a.d.fly ? 0.5 : 0.8);
  const anc = (name, dflt) => { const p = f.a?.[name] || dflt; return [a.x + p[0] * k * dir, y + p[1] * k]; };
  const hd = anc('head', [-4, -122]), bk = anc('back', [22, -78]);
  if (a.d.wear === 'flag') S('flag', 'idle', boil('flag', 'idle', a.t, 4), bk[0] + 4, bk[1] + 40 * k, k * 1.1, k * 1.1, 0.12);
  spr(f, a.x, y, k * dir, k, 0);
  if (a.flash > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; spr(f, a.x, y, k * dir, k, 0, 0.35); ctx.restore(); }
  if (a.loot) { const id = a.loot.id; spr(fr(id, A.counts[id]?.hurt ? 'hurt' : 'idle', 0), a.x + 4, y - 128 * k + Math.sin(a.t * 14) * 2, 0.6, 0.6, Math.sin(a.t * 14) * 0.06); }
  if (a.d.wear === 'leaf' && a.armor > 0) S('leaf', a.armor > a.d.armor * 0.5 ? 'whole' : 'torn', boil('leaf', 'whole', a.t, 3), hd[0] + 14 * k, hd[1] + 12 * k, k * 1.05, k * 1.05, -0.04);
  if (a.d.wear === 'cap' && a.armor > 0) S('cap', a.armor > a.d.armor * 0.66 ? 'a' : a.armor > a.d.armor * 0.33 ? 'b' : 'c', 0, hd[0] - 2, hd[1] + 12 * k, k * 1.12, k * 1.12, -0.1);
  if (a.slow > 0) S('chill', 'idle', 0, hd[0] + 22 * k, hd[1] - 6 * k + Math.sin(now * 5) * 3, 0.8);
  if (a.carry) S('crumb', 'a', 0, hd[0] + 4, hd[1] - 8 * k, 0.7);
  if (a.rush > 0) S('dash', 'idle', 0, a.x + 52 * k, y - 60 * k, 0.9, 0.9, 0, 0.5 + 0.5 * Math.sin(now * 20));
}
function can(r, state = 'ready') { const y = footY(r) + 6; if (state === 'gone') { S('spray', 'used', 0, 160, y, 0.7, 0.7, 0, 0.92); return; } S('shadow', 'idle', 0, 170, y + 1, 0.5, 0.8, 0, 0.8); S('spray', state === 'roll' ? 'fire' : 'idle', state === 'roll' ? 0 : boil('spray', 'idle', r, 3), 168, y, 0.72); }
function jar(jx) { jx -= 10; S('shadow', 'idle', 0, jx + 4, 462, 1.4, 1.6, 0, 0.8); S('jar', 'idle', boil('jar', 'idle', 0, 3), jx, 460, 0.8); T('sugar', jx, 400, 20, { fill: 'h_red', edge: 0, rot: -0.03, maxW: 52 }); }
function drawPlay() {
  const shx = G.shake > 0 ? rand(-1, 1) * G.shake : 0, shy = G.shake > 0 ? rand(-1, 1) * G.shake : 0; G.shake = Math.max(0, G.shake - 40 * DT);
  ctx.save(); ctx.translate(shx, shy);
  if (G.kick > 0) { const k = 1 + 0.03 * G.kick; ctx.translate(640, 400); ctx.scale(k, k); ctx.translate(-640, -400); G.kick = Math.max(0, G.kick - 5 * DT); }
  ground(G.lv.board); scenery();
  if (G.aim && G.hover && !G.over) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const c = G.hover.c + dc, r = G.hover.r + dr; if (c >= 0 && c < L.COLS && r >= 0 && r < L.ROWS) S('glow', 'idle', 0, cellX(c), L.Y0 + (r + 0.5) * L.CH, 0.94); } ctx.restore(); }
  if (!G.over && !G.paused && G.hover && (G.sel >= 0 || G.spoon)) {
    const { c, r } = G.hover, occ = sweetAt(c, r), x = cellX(c), y = L.Y0 + (r + 0.5) * L.CH;
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; S(G.spoon ? (occ ? 'bad' : 'glow') : occ ? 'bad' : 'glow', 'idle', 0, x, y, 0.94); ctx.restore();
    if (G.sel >= 0 && !occ) { const id = G.tray[G.sel].id; spr(fr(id, 'idle', 0), x, footY(r), 0.76, 0.76, 0, 0.5); }
  }
  for (const d of G.decals) S(d.id || 'splat', 'idle', 0, d.x, d.y + 4, d.s, d.s, 0, clamp(1 - (d.t - 6) / 3, 0, 1) * 0.8);
  const list = [];
  for (const s of G.sweets) list.push([s.r, s.id === 'caramel' ? -1 : 1, s.x, () => { if (s.id !== 'caramel' && s.pop > 0) S('shadow', 'idle', 0, s.x, s.y + 2, 0.9, 0.9, 0, 0.7); drawSweet(s); }]);
  for (const c of G.crumbs) list.push([c.r, 0, c.x, () => S('crumb', c.v, 0, c.x, c.y + 6, 0.75 * back(clamp(c.t * 4, 0, 1)), 0.75 * back(clamp(c.t * 4, 0, 1)), 0)]);
  for (const a of G.ants) list.push([a.r, 2, -a.x, () => drawAnt(a)]);
  for (const s of G.shots) list.push([s.r, 3, s.x, () => S(s.id, 'idle', s.id === 'mint' ? boil('mint', 'idle', 0, 10) : 0, s.x, s.y - Math.sin(Math.min(1, s.t * 3) * Math.PI) * 6, 0.95, 0.95, s.rot)]);
  G.pins.forEach((p, r) => { list.push([r, -1.5, 150, () => can(r, p.state)]); if (p.state === 'roll') list.push([r, 4, p.x, () => { for (let k = 4; k >= 0; k--) { const x = p.x - k * 52; if (x > 196) S('mist', 'idle', (k + Math.floor(now * 9)) % 2, x, footY(r) - 34 + Math.sin(now * 9 + k) * 4, 0.95 - k * 0.1, 0.95 - k * 0.1, 0, 0.95 - k * 0.19); } }]); });
  list.push([2, -2, 0, () => jar(96 + (G.jarShake > 0 ? Math.sin(now * 50) * 4 : 0))]); list.push([4, -2, 0, lamp]);
  for (const g of G.geysers) list.push([g.r, 3.5, g.x, () => drawGeyser(g)]);
  list.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  for (const it of list) it[3]();
  for (const p of G.picks) {
    if (p.got) { const k = ease(p.got - 1), x = lerp(p.gx, 62, k), y = lerp(p.gy, 54, k) - Math.sin(k * Math.PI) * 60; S('sugar', 'idle', 0, x, y, 0.7 * (1 - k * 0.4)); continue; }
    const bob = Math.sin(now * 3 + p.ph) * 3;
    S('shadow', 'idle', 0, p.x, p.ty + 22, 0.45, 0.6, 0, 0.5 * (p.fade ?? 1));
    S('sugar', 'idle', boil('sugar', 'idle', p.ph, 4), p.x, p.y + bob, 0.74, 0.74, Math.sin(now * 2 + p.ph) * 0.08, p.fade ?? 1);
  }
  for (const p of G.parts) {
    const u = p.t / p.life, k = p.s1 != null ? lerp(p.s, p.s1, u) : p.s, pose = p.seq ? p.seq[Math.min(p.seq.length - 1, Math.floor(u * p.seq.length))] : p.pose;
    spr(fr(p.id, pose, p.n), p.x, p.y, k, p.flipY ? -k : k, p.rot, p.fade ? 1 - u * u : p.seq ? 1 - Math.pow(u, 4) : 1);
  }
  spellsDraw();
  for (const f of G.floats) T(f.str, f.x, f.y - ease(f.t / 0.9) * 34, 26, { fill: f.fill, alpha: 1 - Math.pow(f.t / 0.9, 3) });
  ctx.restore();
  if (G.flash > 0) { ctx.save(); ctx.globalAlpha = Math.min(0.6, G.flash * 2.4); ctx.fillStyle = '#fbf6e4'; ctx.fillRect(V.x0 - 4, V.y0 - 4, V.x1 - V.x0 + 8, V.y1 - V.y0 + 8); ctx.restore(); G.flash = Math.max(0, G.flash - DT); }
  if (!G.cover) hud();
}

function hud() {
  const lv = G.lv, n = G.tray.length;
  S('tray', 'idle', 0, 190, -6, (n * 84 + 16) / 748, 0.92);
  for (let i = 0; i < n; i++) {
    const card = G.tray[i], d = SWEETS[card.id], x = 238 + i * 84, sel = G.sel === i, poor = G.sugar < d.cost;
    const y = 56 + (sel ? -4 + Math.sin(now * 6) * 2 : 0), sh = card.shake > 0 ? Math.sin(now * 60) * 4 : 0;
    S('card', 'idle', 0, x + sh, y, 0.84);
    spr(fr(card.id, 'idle', 0), x + sh + (card.id === 'gummy' ? 2 : 0), y + 22, 0.46, 0.46);
    T(String(d.cost), x + sh, y + 38, 20, { fill: poor ? 'h_red' : 'h_ink', edge: 0, maxW: 62 });
    if (card.cd > 0 || poor) {
      const f = fr('wipe'), hgt = 102 * (card.cd > 0 ? card.cd / d.recharge : 1);
      ctx.save(); ctx.beginPath(); ctx.rect(x - 50, y - 51, 100, hgt); ctx.clip(); ctx.globalCompositeOperation = 'multiply'; spr(f, x + sh, y, 0.84, 0.84, 0, card.cd > 0 ? 0.85 : 0.45); ctx.restore();
    }
    if (sel) S('ring', 'idle', boil('ring', 'idle', 0, 6), x, y, 0.84);
    if (!P.touch && hot(x, 56, 82, 108) && !G.paused && !G.over && !ui.isOpen) G.hint = card.id;
  }
  if (G.sel >= 0) G.hint = G.tray[G.sel].id;
  const b = 1 + G.bump * 0.18;
  S('chip', 'idle', 0, 104, 54, 1.08, 1.12); S('sugar', 'idle', 0, 60, 54, 0.6 * b);
  T(String(Math.round(G.shown)), 122, 55, 34 * b, { edge: 0, fill: 'h_ink', maxW: 78 });
  const bx = 990, bw = 186, tot = lv.endless ? 12 : lv.waves, prog = lv.endless ? ((G.wave + 1) % 12) / 12 : clamp((G.wave + 1) / tot, 0, 1);
  S('bar', 'idle', 0, bx - 6, 14, (bw + 12) / 318, 1);
  if (prog > 0) { const f = fr('barfill'); ctx.save(); ctx.beginPath(); ctx.rect(bx, 20, bw * prog, 32); ctx.clip(); ctx.globalCompositeOperation = 'multiply'; spr(f, bx - 2, 24, bw / 306, 1); ctx.restore(); }
  if (!lv.endless) for (let i = 0; i < lv.waves; i++) if (isBig(lv, i)) S('flagi', 'idle', 0, bx + bw * ((i + 1) / tot) - 2, 28, 0.62);
  S('ahead', 'idle', 0, bx + bw * prog, 37, 0.62);
  const waveTag = lv.endless ? t('waveLabel', { n: Math.max(1, G.wave + 1) }) : `${G.idx + 1}. ${levelTitle(G.idx)}`;
  strip(waveTag, bx + bw / 2 - 4, 80, 16, { maxW: 250, free: true });
  if (roundBtn('spoon', 934, 50, { on: G.spoon, scale: 0.74 }) && !G.over) { G.spoon = !G.spoon; G.sel = -1; }
  if (roundBtn('i_pause', 1238, 50, { scale: 0.74 }) && !G.over) G.paused = true;
  if (roundBtn('i_ff', 1238, 112, { on: G.speed > PACE.time, scale: 0.62 })) G.speed = G.speed > PACE.time ? PACE.time : PACE.fast;
  spellButtons();
  if (G.banner) { const end = G.bannerSmall ? 2.0 : 2.8, u = G.bannerT, k = (u < 0.35 ? back(u / 0.35) : u > end ? 1 - ease((u - end) / 0.4) : 1) * (G.bannerSmall ? 0.8 : 1); S('banner', 'idle', 0, 640, 360, 0.92 * k, 0.8 * k, -0.02); T(G.banner, 640, 362, 46 * k, { fill: G.bannerSmall ? 'h_blue' : 'h_red', edge: 0, rot: -0.02, maxW: 600 * k }); }

  // Keep bottom strip clear of bottom-right DOM Quick Bar
  const foot = 696, footX = 430, footMaxW = 640;
  if (!G.over && !G.paused) {
    if (G.tut === 0) pointer(t('tutPick'), 238, 158, 238, 116);
    else if (G.tut === 1) pointer(t('tutPlace'), cellX(1), footY(2) - 150, cellX(1), footY(2) - 96);
    else if (G.tut === 2) { const p = G.picks.find((pk) => !pk.got); if (p) pointer(P.touch ? t('tutTapSugar') : t('tutSweepSugar'), p.x, p.y - 86, p.x, p.y - 42); else strip(t('tutSkySugar'), footX, foot, 20, { maxW: footMaxW }); }
    else if (G.aim) strip(t('aimHint', { name: t(`spell_${G.aim}_name`) }), footX, foot, 19, { fill: 'h_red', maxW: footMaxW });
    else if (G.spoon) strip(t('spoonHint'), footX, foot, 19, { maxW: footMaxW });
    else if (G.hintSpell) { strip(t('spellHudHint', { name: t(`spell_${G.hintSpell}_name`), desc: t(`spell_${G.hintSpell}_desc`) }), footX, foot, 19, { maxW: footMaxW }); }
    else if (G.hint) { const d = SWEETS[G.hint]; strip(t('sweetHudHint', { name: t(`sweet_${G.hint}_name`), desc: t(`sweet_${G.hint}_desc`), cost: d.cost }), footX, foot, 19, { maxW: footMaxW }); }
    else if (G.tipT > 0 && G.tip) strip(G.tip, footX, foot, 20, { fill: 'h_red', alpha: clamp(G.tipT, 0, 1), maxW: footMaxW });
  }
  G.hint = null; G.hintSpell = null;
  if (G.paused && !ui.isOpen) pauseMenu();
  if (G.over) endMenu();
}
function pointer(str, x, y, ax, ay) { const cx = strip(str, x, y, 22, { fill: 'h_red' }); S('arrow', 'idle', 0, ax, ay + Math.sin(now * 5) * 4, 0.8, 0.8, Math.atan2(ay - y, ax - cx) || Math.PI / 2); }

function pauseMenu() {
  dim(0.5); S('panel', 'idle', 0, 640, 360, 0.62, 0.72); T(t('paused'), 640, 208, 46, { edge: 0, fill: 'h_blue', maxW: 240 });
  if (button(t('keepPlaying'), 640, 300)) G.paused = false;
  if (button(t('startOver'), 640, 386, { plain: true })) startLevel(G.idx);
  if (button(t('levelsBtn'), 640, 472, { plain: true })) { go('levels'); audio.scene('title'); }
  if (roundBtn('i_note', 470, 208, { off: !audio.musicOn, scale: 0.7 })) audio.toggleMusic();
  if (roundBtn('i_snd', 810, 208, { off: !audio.sfxOn, scale: 0.7 })) audio.toggleSfx();
}
function endMenu() {
  const u = G.overT; G.overT += DT; if (u < 0.9) return;
  const k = back((u - 0.9) / 0.4); dim(0.5 * clamp((u - 0.9) * 3, 0, 1));
  const won = G.over === 'win', lv = G.lv, next = typeof G.idx === 'number' && G.idx + 1 < LEVELS.length, unlock = won && next && LEVELS[G.idx + 1].sweets > lv.sweets ? SWEET_ORDER[LEVELS[G.idx + 1].sweets - 1] : null;
  ctx.save(); ctx.translate(640, 360); ctx.scale(k, k); ctx.translate(-640, -360);
  S('panel', 'idle', 0, 640, 360, 0.86, 0.92);
  if (won) {
    T(G.idx === LEVELS.length - 1 ? t('winFinal') : t('winNormal'), 640, 148, 44, { fill: 'h_blue', edge: 0, maxW: 600 });
    for (let i = 0; i < 3; i++) { const on = i < G.stars && u > 1.3 + i * 0.25; if (on && !G['st' + i]) { G['st' + i] = true; audio.sfx('star', { n: i }); } S(on ? 'star' : 'star0', 'idle', 0, 560 + i * 80, 214 - (i === 1 ? 8 : 0), 1.1, 1.1, (i - 1) * 0.15); }
    const bestScore = typeof G.idx === 'number' ? (save.scores[G.idx] || G.score) : G.score;
    if (unlock) {
      if (u > 2 && !G.un) { G.un = true; audio.sfx('unlock'); }
      T(t('newRecruit'), 470, 278, 22, { fill: 'h_red', edge: 0, maxW: 180 }); S('card', 'idle', 0, 470, 372, 1.16); spr(fr(unlock, 'alert', boil(unlock, 'alert', 0)) || fr(unlock, 'idle', 0), 470, 418, 0.64, 0.64);
      T(t(`sweet_${unlock}_name`), 750, 304, 30, { edge: 0, maxW: 380 }); wrapText(t(`sweet_${unlock}_desc`), 750, 364, 21, 360, { edge: 0, light: true }); T(t('costsSugar', { cost: SWEETS[unlock].cost }), 750, 422, 19, { edge: 0, fill: 'h_red', maxW: 360 });
      T(`${t('scoreLabel', { score: G.score })} · ${t('bestScoreLabel', { best: bestScore })}`, 750, 456, 18, { edge: 0, fill: 'h_blue', maxW: 380 });
    } else {
      T(G.pinsUsed === 0 ? t('noSprayUsed') : t('sprayUsed', { n: G.pinsUsed }), 640, 314, 24, { edge: 0, light: true, maxW: 600 });
      T(`${t('scoreLabel', { score: G.score })}  ·  ${t('bestScoreLabel', { best: bestScore })}`, 640, 366, 25, { edge: 0, fill: 'h_blue', maxW: 600 });
      if (G.earlyBonusTotal > 0) T(t('earlyBonusLabel', { bonus: G.earlyBonusTotal }), 640, 410, 20, { edge: 0, fill: 'h_gold', maxW: 560 });
    }
    if (next) { if (button(t('nextLevel'), 780, 536, { scale: 0.9 })) startLevel(G.idx + 1); if (button(t('levelsBtn'), 500, 536, { plain: true, scale: 0.9 })) { go('levels'); audio.scene('title'); } }
    else { if (button(t('endlessPicnic'), 780, 536, { scale: 0.9 })) startLevel('endless'); if (button(t('levelsBtn'), 500, 536, { plain: true, scale: 0.9 })) { go('levels'); audio.scene('title'); } }
  } else {
    T(t('loseTitle'), 640, 156, 42, { fill: 'h_red', edge: 0, maxW: 600 });
    S('queen', 'walk', Math.floor(now * 5) % 4, 630, 396, 0.62);
    T(lv.endless ? t('endlessLost', { waves: G.wave + 1, best: Math.max(save.best || 0, G.wave + 1) }) : t('loseBody'), 640, 444, 22, { edge: 0, light: true, maxW: 600 });
    T(t('scoreLabel', { score: G.score }), 640, 478, 20, { edge: 0, fill: 'h_blue', maxW: 560 });
    if (button(t('tryAgain'), 780, 536, { scale: 0.9 })) startLevel(G.idx);
    if (button(t('levelsBtn'), 500, 536, { plain: true, scale: 0.9 })) { go('levels'); audio.scene('title'); }
  }
  ctx.restore();
}

function go(s) { scene = s; sceneT = 0; P.pressed = false; stepper.reset(); if (s === 'levels') lvPage = Math.floor((Math.min(save.unlocked, LEVELS.length) - 1) / 10); }
function drawLoad() {
  ctx.fillStyle = '#e0d8ca'; ctx.fillRect(V.x0, V.y0, V.x1 - V.x0, V.y1 - V.y0);
  ctx.fillStyle = INKC; ctx.font = FONT(30); ctx.textAlign = 'center'; ctx.fillText(t('loading'), 640, 350);
  ctx.strokeStyle = INKC; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(520, 384); ctx.lineTo(520 + 240 * loadP, 384 + Math.sin(loadP * 9) * 2); ctx.stroke();
}
const TITLE_CAST = [['gumball', 0, 0], ['sprinkles', 0, 1], ['sugarcube', 0, 2], ['jawbreaker', 1, 3], ['gummy', 2, 3], ['peppermint', 0, 3], ['gumball', 1, 4], ['caramel', 2, 4], ['sugarcube', 0, 4]];
const TITLE_ANTS = [['worker', 7.1, 0], ['flag', 8.1, 0], ['fire', 7.9, 1], ['soldier', 7.2, 2], ['leafcutter', 8.2, 2], ['worker', 6.2, 3], ['queen', 7.9, 3], ['tiny', 6.0, 4], ['tiny', 6.6, 4], ['fire', 7.4, 4]];
function drawTitle() {
  ground('dusk'); scenery();
  const list = [];
  TITLE_CAST.forEach(([id, c, r], i) => list.push([r, cellX(c), () => { const x = cellX(c), y = footY(r); if (id !== 'caramel') S('shadow', 'idle', 0, x, y + 2, 0.9, 0.9, 0, 0.8); drawSweet({ id, x, y, t: now, ph: i * 1.3, pop: 1, act: 0, bit: 0, flash: 0, wob: 0, hp: SWEETS[id].hp, alert: true, blink: (now + i * 1.7) % 4.2 < 0.14 ? -1 : 1 }); }]));
  TITLE_ANTS.forEach(([type, c, r], i) => list.push([r, cellX(c), () => { const d = ANTS[type]; drawAnt({ type, d, id: d.sprite || type, x: cellX(c) + Math.sin(now * 0.5 + i) * 6, y: footY(r), t: now + i * 0.37, state: 'walk', flash: 0, stun: 0, slow: 0, rush: 0, armor: d.armor || 0, carry: false }); }]));
  for (let r = 0; r < L.ROWS; r++) list.push([r, 150, () => can(r)]);
  list.push([2, 0, () => jar(96)]); list.push([4, 0, lamp]);
  list.sort((a, b) => a[0] - b[0] || a[1] - b[1]); for (const it of list) it[2]();
  if (A.logo) { const k = back(clamp(sceneT / 0.6, 0, 1)), w = 650 * k, h = (w * A.logo.height) / A.logo.width; ctx.save(); ctx.translate(640, 226); ctx.rotate(-0.012 + Math.sin(now * 0.8) * 0.004); S('shadow', 'idle', 0, 6, h / 2 - 4, 6.2 * k, 1.6, 0, 0.6); ctx.drawImage(A.logo, -w / 2, -h / 2, w, h); ctx.restore(); }
  if (sceneT > 0.5 && !ui.isOpen) {
    if (button(save.unlocked > 1 ? t('continue') : t('play'), 640, 486, { scale: 1.0 + Math.sin(now * 3) * 0.015 })) { if (save.unlocked > 1) go('levels'); else startLevel(0); }
    if (roundBtn('i_note', 1176, 54, { off: !audio.musicOn })) audio.toggleMusic();
    if (roundBtn('i_snd', 1240, 54, { off: !audio.sfxOn })) audio.toggleSfx();
  }
}
let lvPage = 0;
function drawLevels() {
  ground('dusk'); dim(0.3);
  S('panel', 'idle', 0, 640, 372, 1.24, 1.12);
  T(t('chooseGround'), 640, 96, 40, { fill: 'h_blue', edge: 0, maxW: 820 });
  const summary = getCampaignSummary(save, LEVELS.length);
  T(`${t('totalStars', { stars: summary.totalStars, max: summary.maxStars })}  ·  ${t('totalScore', { score: summary.totalScore })}`, 640, 134, 18, { fill: 'h_ink', edge: 0, light: true, maxW: 820 });

  let named = null;
  for (let j = 0; j < 10; j++) {
    const i = lvPage * 10 + j; if (i >= LEVELS.length) break;
    const x = 264 + (j % 5) * 188, y = 236 + Math.floor(j / 5) * 176, open = i < save.unlocked, over = !ui.isOpen && open && hot(x, y, 150, 150), st = save.stars[i] || 0;
    const k = over && !P.touch ? 1.06 : 1, face = LEVELS[i].face || (i === 9 ? 'queen' : null), id = SWEET_ORDER[Math.min(i, 7)];
    S('card', 'idle', 0, x, y, 1.4 * k, 1.22 * k);
    if (open) {
      if (face) { const big = face === 'queen' || face === 'brute', q = (big ? 0.24 : 0.36) * k; spr(fr(face, 'walk', 0), x + 34, y + 44, q, q); }
      else spr(fr(id, 'idle', boil(id, 'idle', i)), x + 30, y + 30, 0.4 * k, 0.4 * k);
      T(String(i + 1), x - 30, y - 22, 44 * k, { fill: 'h_ink', edge: 0, maxW: 52 }); for (let q = 0; q < 3; q++) S(q < st ? 'star' : 'star0', 'idle', 0, x - 36 + q * 36, y + 56, 0.5);
    } else S('lock', 'idle', 0, x, y - 6, 1);
    if (over && P.pressed) { P.pressed = false; audio.sfx('click'); startLevel(i); return; }
    if (over) named = i;
  }
  let subtitle = t('groundsOpen', { open: Math.min(save.unlocked, LEVELS.length), total: LEVELS.length });
  if (named != null) {
    const sc = save.scores[named] || 0;
    subtitle = sc > 0 ? `${named + 1}. ${levelTitle(named)}  ·  ${t('levelBest', { score: sc })}` : `${named + 1}. ${levelTitle(named)}`;
  }
  T(subtitle, 640, 592, 23, { edge: 0, maxW: 860, light: named == null });
  const pages = Math.ceil(LEVELS.length / 10), endless = save.done || save.unlocked >= LEVELS.length;
  if (!ui.isOpen) {
    if (button(t('back'), 292, 644, { plain: true, scale: 0.7, w: 220 })) go('title');
    if (pages > 1 && button(lvPage === 0 ? t('levels11to20') : t('levels1to10'), endless ? 560 : 780, 644, { plain: true, scale: 0.7, w: 340 })) lvPage = (lvPage + 1) % pages;
    if (endless && button(save.best ? t('endlessBest', { best: save.best }) : t('endlessPicnic'), 900, 644, { scale: 0.7, w: 400 })) startLevel('endless');
  }
}

let lastT = 0;
function frame(ts, manual) {
  if (!manual) { requestAnimationFrame(frame); if (window.__manual) return; }
  const rawElapsedMs = lastT ? ts - lastT : 16.67;
  if (!manual && perf.sample(rawElapsedMs)) resize();
  const dt = clamp(rawElapsedMs / 1000 || FIXED_DT, 0, 0.05);
  lastT = ts; now += dt; sceneT += dt; DT = dt;

  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = NIGHT; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.scale(V.dpr, V.dpr);
  if (V.rot) { ctx.translate(V.pw, 0); ctx.rotate(Math.PI / 2); }
  const cam = window.__cam;
  if (cam) { const k = V.w / cam.w, hh = (V.h / k) / 2; ctx.translate(V.w / 2 - cam.cx * k, V.h / 2 - cam.cy * k); ctx.scale(k, k); V.x0 = cam.cx - cam.w / 2; V.x1 = cam.cx + cam.w / 2; V.y0 = cam.cy - hh; V.y1 = cam.cy + hh; }
  else { ctx.translate(V.ox, V.oy); ctx.scale(V.s, V.s); }

  if (scene === 'load') drawLoad();
  else if (scene === 'title') { audio.scene('title'); drawTitle(); }
  else if (scene === 'levels') drawLevels();
  else if (scene === 'play') {
    boardInput();
    if (G.freeze > 0) G.freeze = Math.max(0, G.freeze - dt);
    else if (!G.paused) stepper.step(dt, G.speed, update);
    if (scene === 'play') drawPlay();
  }
  if (window.__post) window.__post({ ctx, T, S, spr, fr, strip, button, A, back, ease, clamp, lerp, V, now, dim });
  if (V.rot && scene !== 'play') { ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); ctx.font = FONT(15); ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = PAPER; ctx.fillStyle = INKC; ctx.strokeText(t('turnPhone'), V.pw / 2, V.ph - 16); ctx.fillText(t('turnPhone'), V.pw / 2, V.ph - 16); }

  ui.syncQuickBar({ scene, G, save, fastSpeed: Boolean(G && G.speed > PACE.time) });
  P.pressed = false; P.released = false;
}
window.__sva = { audio, get G() { return G; }, get scene() { return scene; }, startLevel, triggerEarlyWave, save, V, P, A, frame, update, place, go, resize, spawnAnt, cellX, footY, cast, part, blast, hurt, SWEETS, ANTS, LEVELS, L, ui, perf, stepper };
boot().catch((e) => {
  console.error(e);
  const p = document.createElement('p');
  p.style.cssText = 'position:fixed;left:16px;top:16px;font:16px sans-serif;color:#eee';
  p.textContent = `${t('loadError')}: ${String(e.message || e)}`;
  document.body.appendChild(p);
});
