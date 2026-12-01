// Builds the hardware faceplate DOM inside a container, and the small page chrome around it (toolbar,
// zoom / pan, keyboard cheat sheet). Purely presentational: input.js attaches the instrument behaviour.
//
// Elements carry data attributes the input layer relies on:
//   [data-key="<id>"]     function keys (ids in shared/constants KEYS)
//   [data-note="<0..23>"] musical keys
//   [data-enc="<0..3>"]   encoders (blue, ochre, gray, orange); the cap mark turns with the CSS variable --a
//   [data-volume]         volume knob (turns with --a)
//   canvas#display        the screen
//   .meter > i            level meter windows (bottom to top)
// Controls carry a role and a name for screen readers; keyboard focus has one stop for the function keys,
// one for the musical keys (input.js moves it with the arrow keys) and one per encoder and for the volume.
//
// buildFaceplate() returns {root, body, bed, canvas, meter, toLocal(dx, dy), say(text)}; toLocal converts a
// screen movement into the instrument's own frame (the instrument is turned sideways on portrait phones),
// say() has a screen reader speak a short text.
import { KEY_CELLS, BLOCKS, COLS, ROWS, DEVICE, SPEAKER_ROWS, SPEAKER_PITCH, METER_SLOTS, KEYBED, musicalKeys, blackPlates } from './layout.js';
import { BASE_NOTE, NOTE_NAMES } from '../shared/constants.js';
import { ICONS, UI_ICONS, marking } from './icons.js';
import { CHEAT_SHEET } from './input.js';

const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
const place = (e, c, r, w = 1, h = 1) => { e.style.gridColumn = `${c} / span ${w}`; e.style.gridRow = `${r} / span ${h}`; return e; };
const ENC_NAMES = ['blue', 'ochre', 'gray', 'orange'];
/** Spoken names of the function keys; the other ids (t1, s1 ...) are numbered. */
const KEY_NAMES = { mic: 'input', com: 'com', seq: 'sequencer', split: 'scissors', rec: 'record', left: 'arrow left', right: 'arrow right' };
const keyName = (id) => KEY_NAMES[id] || (/^t\d$/.test(id) ? `track ${id[1]}` : /^s\d$/.test(id) ? `sound ${id[1]}` : id);
const noteName = (index) => { const n = BASE_NOTE + index; return `${NOTE_NAMES[n % 12].replace('#', ' sharp')} ${Math.floor(n / 12) - 1}`; };
/** Role, spoken name and place in the tab order (stop: reached with Tab; otherwise through its group). */
const control = (e, role, name, stop) => { e.setAttribute('role', role); e.setAttribute('aria-label', name); e.tabIndex = stop ? 0 : -1; return e; };
const GRAIN_PX = 160;

/** A square of noise as a repeating image; paint(data, offset, n) writes one pixel for n in -1..1. */
function grain(paint) {
  const c = document.createElement('canvas');
  c.width = c.height = GRAIN_PX;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(GRAIN_PX, GRAIN_PX), d = img.data;
  let s = 0x2f6e2b1;
  const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let i = 0; i < d.length; i += 4) paint(d, i, rnd() + rnd() - 1);
  ctx.putImageData(img, 0, 0);
  try { return c.toDataURL('image/png'); } catch (e) { return ''; }
}
/** Bead-blasted metal: bright and dark specks. */
const metalGrain = (d, i, n) => { d[i] = d[i + 1] = d[i + 2] = n > 0 ? 255 : 40; d[i + 3] = Math.abs(n) * (n > 0 ? 118 : 29); };
/** Matte plastic: a faint speckle. */
const plasticGrain = (d, i, n) => { d[i] = d[i + 1] = d[i + 2] = n > 0 ? 255 : 70; d[i + 3] = Math.abs(n) * (n > 0 ? 13 : 12); };

function speakerSvg() {
  const u = 100, mid = (SPEAKER_ROWS.length - 1) / 2, step = SPEAKER_PITCH * u;
  let rims = '', holes = '';
  SPEAKER_ROWS.forEach((n, row) => {
    for (let i = 0; i < n; i++) {
      const x = (u + (i - (n - 1) / 2) * step).toFixed(2), y = (u + (row - mid) * step).toFixed(2);
      rims += `<circle cx="${x}" cy="${y}" r="4.05"/>`;
      holes += `<circle cx="${x}" cy="${y}" r="3.7"/>`;
    }
  });
  return `<svg viewBox="0 0 200 200" aria-hidden="true"><g class="spk-rim" transform="translate(.4 .55)">${rims}</g><g class="spk-hole">${holes}</g></svg>`;
}

export function buildFaceplate(root) {
  const html = document.documentElement;
  html.style.setProperty('--dw', DEVICE.w.toFixed(3));
  html.style.setProperty('--dh', DEVICE.h.toFixed(3));
  const gm = grain(metalGrain), gp = grain(plasticGrain);
  if (gm) html.style.setProperty('--grain-metal', `url(${gm})`);
  if (gp) html.style.setProperty('--grain-plastic', `url(${gp})`);
  // one noise pixel per device pixel, whatever the pixel ratio or page zoom
  const grainSize = () => html.style.setProperty('--grain-size', `${(GRAIN_PX / (window.devicePixelRatio || 1)).toFixed(3)}px`);
  grainSize();
  window.addEventListener('resize', grainSize);

  root.textContent = '';
  const body = el('div', 'body');
  const bed = el('div', 'bed');
  bed.style.setProperty('--cols', COLS); bed.style.setProperty('--rows', ROWS);

  // speaker
  bed.appendChild(place(el('div', 'tile speaker', speakerSvg()), ...BLOCKS.speaker));

  // volume knob + blank pad
  const vol = place(el('div', 'tile volume'), ...BLOCKS.volume);
  const hit = el('div', 'vol-hit'); hit.dataset.volume = ''; hit.title = 'volume';
  control(hit, 'slider', 'volume', true);
  hit.setAttribute('aria-valuemin', '0'); hit.setAttribute('aria-valuemax', '100');
  hit.appendChild(el('div', 'knob')).appendChild(el('div', 'knob-top', '<i></i>'));
  vol.appendChild(el('div', 'pad-cell')).appendChild(el('div', 'pad'));
  vol.appendChild(hit);
  bed.appendChild(vol);

  // display
  const disp = place(el('div', 'tile screen'), ...BLOCKS.display);
  const canvas = el('canvas'); canvas.id = 'display';
  canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', 'display');
  disp.appendChild(canvas);
  bed.appendChild(disp);

  // encoders
  for (let i = 0; i < 4; i++) {
    const t = place(el('div', `tile encoder enc-${ENC_NAMES[i]}`), ...BLOCKS['enc' + i]);
    t.dataset.enc = String(i);
    control(t, 'slider', `${ENC_NAMES[i]} encoder`, true);
    t.appendChild(el('div', 'enc-dish')).appendChild(el('div', 'enc-knob')).appendChild(el('div', 'enc-cap', '<i class="enc-mark"></i>'));
    bed.appendChild(t);
  }

  // function keys
  for (const [id, [c, r]] of Object.entries(KEY_CELLS)) {
    const t = place(el('div', `tile key key-${id}`), c, r);
    t.dataset.key = id;
    control(t, 'button', keyName(id), id === 'help');
    t.appendChild(el('div', 'cap', ICONS[id] || ''));
    bed.appendChild(t);
  }

  // musical keyboard: white keys two rows tall, black discs on their own plates above
  for (const k of musicalKeys()) {
    if (k.black) continue;
    const w = place(el('div', 'tile wkey'), Math.round(k.x + 0.5), 5, 1, 2);
    w.dataset.note = String(k.index);
    control(w, 'button', noteName(k.index), k.index === 0);
    w.appendChild(el('div', 'pill'));
    bed.appendChild(w);
  }
  const blackRow = place(el('div', 'blackrow'), KEYBED.col, 4, KEYBED.whites, 1);
  for (const p of blackPlates()) {
    const plate = el('div', 'tile bplate');
    plate.style.gridColumn = `${p.from * 2 + 1} / span ${(p.to - p.from) * 2}`;
    const span = p.to - p.from;
    const b = el('div', 'bkey'); b.dataset.note = String(p.index);
    control(b, 'button', noteName(p.index), false);
    b.style.left = `${((p.at - p.from - 0.5) / span) * 100}%`;
    b.style.width = `${(1 / span) * 100}%`;
    b.appendChild(el('div', 'bcap')).appendChild(el('div', 'bdisc'));
    plate.appendChild(b);
    blackRow.appendChild(plate);
  }
  bed.appendChild(blackRow);
  bed.appendChild(el('div', 'shade'));

  // right margin strip: microphone, level meter, marking
  const strip = el('div', 'strip');
  strip.appendChild(el('div', 'mic-hole'));
  strip.appendChild(el('div', 'cross'));
  const meter = el('div', 'meter');
  for (let i = 0; i < METER_SLOTS; i++) meter.appendChild(el('i'));
  strip.appendChild(meter);
  strip.appendChild(el('div', 'marking', marking()));

  body.appendChild(bed); body.appendChild(strip);
  root.appendChild(el('div', 'tab'));
  root.appendChild(body);

  // what the display says in passing (mode, messages), for screen readers
  const live = el('div', 'live');
  live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
  root.appendChild(live);
  // the same text twice in a row is still a change
  const say = (text) => { const str = String(text).toLowerCase(); live.textContent = str === live.textContent ? str + '\u00a0' : str; };

  const fp = { root, body, bed, canvas, meter, say, toLocal: (dx, dy) => (html.classList.contains('rot') ? [dy, -dx] : [dx, dy]) };
  buildChrome(fp);
  return fp;
}

// ───────────── page chrome: toolbar, zoom / pan, cheat sheet ─────────────

const STORE_KEY = 'tapesynth.ui';
const loadUi = () => { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { return {}; } };
const saveUi = (ui) => { try { localStorage.setItem(STORE_KEY, JSON.stringify(ui)); } catch (e) { /* private mode */ } };

function sheetHtml() {
  const kbd = (k) => `<kbd>${k}</kbd>`;
  const rows = CHEAT_SHEET.map(([keys, what]) => `<tr><td>${keys.map((grp) => grp.map(kbd).join('')).join('<span class="sep"></span>')}</td><td>${what}</td></tr>`).join('');
  return `<div class="sheet-panel" role="dialog" aria-modal="true" aria-label="keyboard shortcuts">
    <header><h2>computer keyboard</h2><button type="button" class="sheet-close" aria-label="close">${UI_ICONS.close}</button></header>
    <div class="sheet-body" tabindex="0"><table>${rows}</table>
    <p>Encoders: drag up / down or left / right, or use the mouse wheel. A short press pushes the encoder. Slide across the keys to glide.</p></div>
  </div>`;
}

function buildChrome(fp) {
  const html = document.documentElement;
  const device = fp.root;
  const stage = device.closest('#stage') || device.parentElement;
  if (!stage) return;
  let view = device.parentElement;
  if (view === stage) { view = el('div'); view.id = 'view'; stage.insertBefore(view, device); view.appendChild(device); }
  let bar = stage.querySelector('#toolbar');
  if (!bar) { bar = el('div'); bar.id = 'toolbar'; stage.insertBefore(bar, view); }
  bar.textContent = '';

  const ui = Object.assign({ fill: false, pan: 0 }, loadUi());
  const button = (name, label, onClick) => {
    const b = el('button', `tb tb-${name}`, UI_ICONS[name]);
    b.type = 'button'; b.title = label; b.setAttribute('aria-label', label);
    b.addEventListener('click', () => { onClick(); b.blur(); });
    bar.appendChild(b);
    return b;
  };

  // pan strip: a miniature of the instrument with a window for the visible part
  const pan = el('div', 'pan', '<i class="pan-thumb"></i>');
  pan.title = 'drag to move the instrument';
  bar.appendChild(pan);
  const thumb = pan.firstChild;

  const zoomBtn = button('zoomIn', 'bigger keys', () => { ui.fill = !ui.fill; saveUi(ui); relayout(); });
  zoomBtn.classList.add('tb-zoom');

  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  const canFs = !!(html.requestFullscreen || html.webkitRequestFullscreen) && document.fullscreenEnabled !== false;
  const fsBtn = canFs ? button('fullscreen', 'full screen', () => {
    if (fsEl()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    const req = html.requestFullscreen || html.webkitRequestFullscreen;
    Promise.resolve(req.call(html, { navigationUI: 'hide' }))
      .then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'))
      .catch(() => { /* not allowed here */ });
  }) : null;
  const onFs = () => { if (fsBtn) { fsBtn.innerHTML = UI_ICONS[fsEl() ? 'windowed' : 'fullscreen']; } relayout(); };
  document.addEventListener('fullscreenchange', onFs);
  document.addEventListener('webkitfullscreenchange', onFs);

  // a newer release is installed and waiting: offered here, taken when pressed (see index.html)
  const upBtn = button('update', 'update ready: reload', () => { if (fp.onUpdate) fp.onUpdate(); });
  upBtn.hidden = true;
  fp.offerUpdate = (fn) => { fp.onUpdate = fn; upBtn.hidden = !fn; };

  // cheat sheet
  const sheet = el('div', 'sheet', sheetHtml());
  sheet.hidden = true;
  stage.appendChild(sheet);
  // a dialog: focus moves in when it opens, stays in while it is open and goes back where it was after
  const sheetStops = [sheet.querySelector('.sheet-close'), sheet.querySelector('.sheet-body')];
  let sheetFrom = null;
  const showSheet = (on) => {
    if (on === !sheet.hidden) return;
    if (on) sheetFrom = document.activeElement;
    sheet.hidden = !on;
    if (on) sheetStops[0].focus();
    else { if (sheetFrom && sheetFrom !== document.body && sheetFrom.isConnected) sheetFrom.focus(); sheetFrom = null; }
  };
  button('help', 'keyboard shortcuts', () => showSheet(sheet.hidden));
  sheet.addEventListener('click', (ev) => { if (ev.target === sheet || ev.target.closest('.sheet-close')) showSheet(false); });
  window.addEventListener('keydown', (ev) => {
    if (ev.code === 'Escape' && !sheet.hidden) showSheet(false);
    else if ((ev.code === 'Slash' || ev.key === '?') && !ev.repeat && !ev.ctrlKey && !ev.metaKey && !ev.altKey) { showSheet(sheet.hidden); ev.preventDefault(); }
    else if (ev.code === 'Tab' && !sheet.hidden) {
      const i = sheetStops.indexOf(document.activeElement);
      sheetStops[(i + (ev.shiftKey ? sheetStops.length - 1 : 1)) % sheetStops.length].focus();
      ev.preventDefault();
    }
  });

  // footer: a visited link gives the focus back, so that the space bar goes on starting and stopping the tape
  const foot = stage.querySelector('#foot');
  if (foot) foot.addEventListener('click', (ev) => { const a = ev.target.closest && ev.target.closest('a'); if (a) a.blur(); });

  // layout: CSS sizes the instrument; here we only decide rotation, zoom availability and the pan offset
  let over = 0;
  function applyPan() {
    device.style.setProperty('--pan', `${(-ui.pan * over).toFixed(1)}px`);
    const win = over > 0 ? view.clientWidth / (view.clientWidth + over) : 1;
    thumb.style.width = `${win * 100}%`;
    thumb.style.left = `${ui.pan * (1 - win) * 100}%`;
  }
  function relayout() {
    const w = window.innerWidth, h = window.innerHeight;
    html.classList.toggle('rot', w < h && w <= 700);
    // the footer's lines wrap on a narrow stage, so its height is measured and the instrument is sized from what is
    // left. It is measured in place (not zoomed); zoomed, it is put away and the instrument has its height as well
    html.classList.remove('fill');
    const fh = foot ? foot.offsetHeight : 0;
    html.style.setProperty('--foot', `${fh}px`);
    const vw = view.clientWidth, vh = view.clientHeight;
    const fit = Math.min(vw / DEVICE.w, vh / DEVICE.h), fill = (vh + fh) / DEVICE.h;
    const canZoom = fill > fit * 1.06 && Math.min(w, h) <= 600;
    const on = canZoom && ui.fill;
    html.classList.toggle('can-zoom', canZoom);
    html.classList.toggle('fill', on);
    if (on) html.style.setProperty('--foot', '0px');
    zoomBtn.innerHTML = UI_ICONS[on ? 'zoomOut' : 'zoomIn'];
    zoomBtn.title = on ? 'show the whole instrument' : 'bigger keys';
    zoomBtn.setAttribute('aria-label', zoomBtn.title);
    over = on ? Math.max(0, DEVICE.w * fill - vw) : 0;
    applyPan();
  }
  relayout();
  window.addEventListener('resize', relayout);
  window.addEventListener('orientationchange', () => setTimeout(relayout, 60));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', relayout);

  // drag the strip (in the stage's own frame) to pan
  let panPointer = -1;
  const panTo = (ev) => {
    const r = pan.getBoundingClientRect();
    const along = html.classList.contains('rot') ? (ev.clientY - r.top) / r.height : (ev.clientX - r.left) / r.width;
    const win = over > 0 ? view.clientWidth / (view.clientWidth + over) : 1;
    ui.pan = win >= 1 ? 0 : Math.min(1, Math.max(0, (along - win / 2) / (1 - win)));
    applyPan();
  };
  pan.addEventListener('pointerdown', (ev) => {
    panPointer = ev.pointerId;
    try { pan.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
    pan.classList.add('drag');
    panTo(ev); ev.preventDefault();
  });
  pan.addEventListener('pointermove', (ev) => { if (ev.pointerId === panPointer) panTo(ev); });
  const panEnd = (ev) => { if (ev.pointerId === panPointer) { panPointer = -1; pan.classList.remove('drag'); saveUi(ui); } };
  pan.addEventListener('pointerup', panEnd);
  pan.addEventListener('pointercancel', panEnd);
}
