// Interface: Places menu, map labels, clock, travel options, touch pad. The world stays visible.
import * as THREE from 'three';
import { SITES, GATES } from '../world/data.js';
import { Inspector } from './inspect.js';

const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const SUNRISE = 4.85, SUNSET = 19.15;
export function romanHour(h) {
  if (h >= SUNRISE && h < SUNSET) return 'hora ' + ROMAN[Math.min(12, Math.floor((h - SUNRISE) / (SUNSET - SUNRISE) * 12) + 1)] + ' diei';
  const n = ((h - SUNSET + 24) % 24) / (24 - (SUNSET - SUNRISE)); return 'vigilia ' + ROMAN[Math.min(4, Math.floor(n * 4) + 1)];
}

export class UI {
  constructor(app) {
    this.app = app; this.root = document.getElementById('ui'); this.labels = []; this.labelsOn = false; this.open = false;
    this.hidden = new URLSearchParams(location.search).has('shot');
    this._build(); this._pad(); this._keys();
    if (this.hidden) this.root.style.display = 'none';
  }
  _build() {
    const app = this.app, r = this.root;
    // ---- top-left: title + places ----
    const bar = el('div', 'bar tl');
    this.placesBtn = el('button', 'chip strong', '<span class="glyph">☰</span> Places'); this.placesBtn.setAttribute('aria-expanded', 'false');
    this.homeBtn = el('button', 'chip', 'Overview'); this.homeBtn.title = 'Return to the view over the city (H)';
    bar.append(this.placesBtn, this.homeBtn); r.append(bar);
    this.panel = el('div', 'panel places'); this.panel.hidden = true; r.append(this.panel);
    this.placesBtn.onclick = () => this.toggle();
    this.homeBtn.onclick = () => app.goHome();
    // ---- top-right: clock ----
    const clock = el('div', 'bar tr clock');
    this.timeText = el('button', 'chip time', ''); this.timeText.title = 'Time of day';
    this.pauseBtn = el('button', 'chip icon', '❚❚'); this.pauseBtn.title = 'Pause or resume the clock (P)';
    this.dayBtn = el('button', 'chip', 'Day in 30 s'); this.dayBtn.title = 'Watch a full day pass in half a minute';
    clock.append(this.timeText, this.pauseBtn, this.dayBtn); r.append(clock);
    this.timePanel = el('div', 'panel timep'); this.timePanel.hidden = true;
    this.slider = el('input'); this.slider.type = 'range'; this.slider.min = 0; this.slider.max = 24; this.slider.step = 0.05; this.slider.setAttribute('aria-label', 'Hour of the day');
    const marks = el('div', 'marks', '<span>night</span><span>dawn</span><span>noon</span><span>dusk</span><span>night</span>');
    const quick = el('div', 'quick'); for (const [n, h] of [['Dawn', 5.6], ['Morning', 9], ['Noon', 12], ['Afternoon', 15.5], ['Dusk', 19.1], ['Night', 22]]) { const b = el('button', 'mini', n); b.onclick = () => app.setHour(h, true); quick.append(b); }
    this.rainBtn = el('button', 'mini', 'Send a shower'); this.rainBtn.onclick = () => app.weatherSys && app.weatherSys.shower();
    quick.append(this.rainBtn);
    this.timePanel.append(this.slider, marks, quick); r.append(this.timePanel);
    this.timeText.onclick = () => { this.timePanel.hidden = !this.timePanel.hidden; if (!this.timePanel.hidden) this.toggle(false); };
    this.slider.oninput = () => app.setHour(Number(this.slider.value), true);
    this.pauseBtn.onclick = () => app.togglePause();
    this.dayBtn.onclick = () => app.dayLapse();
    // ---- bottom-right: toggles ----
    const tools = el('div', 'bar br');
    this.eventBtn = el('button', 'chip strong', 'Replay'); this.eventBtn.hidden = true;
    this.labelBtn = el('button', 'chip', 'Labels'); this.labelBtn.title = 'Show or hide place names (L)';
    this.soundBtn = el('button', 'chip', 'Sound off'); this.soundBtn.title = 'Turn sound on or off (M)';
    this.instBtn = el('button', 'chip', 'Flights'); this.instBtn.title = 'Fly between places, or arrive at once';
    this.helpBtn = el('button', 'chip icon', '?'); this.helpBtn.title = 'Controls';
    tools.append(this.eventBtn, this.labelBtn, this.soundBtn, this.instBtn, this.helpBtn); r.append(tools);
    this.labelBtn.onclick = () => this.setLabels(!this.labelsOn);
    this.soundBtn.onclick = () => app.toggleSound();
    this.instBtn.onclick = () => { app.controls.instant = !app.controls.instant; this.sync(); };
    this.eventBtn.onclick = () => { if (this.eventTarget) this.eventTarget.replay(); };
    this.help = el('div', 'panel help'); this.help.hidden = true;
    this.help.innerHTML = '<h3>Moving about</h3><dl><dt>Drag</dt><dd>look around; from high up, orbit the city</dd><dt>Right-drag / Ctrl-drag</dt><dd>orbit what is under the pointer</dd><dt>Shift-drag</dt><dd>slide sideways</dd><dt>Wheel / pinch</dt><dd>move towards what you point at</dd><dt>W A S D, arrows</dt><dd>fly; Q / E descend and climb; Shift to hurry</dd><dt>Touch</dt><dd>one finger looks, two fingers pinch, turn and slide; the pad flies</dd><dt>Click a person</dt><dd>who they are and what they are doing; walk with them</dd><dt>H · L · P · M · T</dt><dd>overview · labels · pause · sound · guided tour</dd></dl><p>Any drag or key takes over from a flight where you are.</p>';
    r.append(this.help); this.helpBtn.onclick = () => { this.help.hidden = !this.help.hidden; };
    this.caption = el('div', 'caption'); r.append(this.caption);
    this.labelLayer = el('div', 'labels'); r.append(this.labelLayer);
    this.inspector = new Inspector(app, r);
    this.sync();
  }
  toggle(force) {
    this.open = force === undefined ? !this.open : force; this.panel.hidden = !this.open; this.placesBtn.setAttribute('aria-expanded', String(this.open));
    if (this.open) { this.timePanel.hidden = true; this.renderPlaces(); }
  }
  renderPlaces() {
    const p = this.panel; p.innerHTML = '';
    for (const place of this.app.places) {
      const row = el('div', 'place');
      const head = el('button', 'pname', `<span>${place.title}</span><em>${place.sub || ''}</em>`);
      head.onclick = () => { this.app.goTo(place, 0); this.toggle(false); };
      row.append(head);
      if (place.views.length > 1 || place.event) {
        const vs = el('div', 'views');
        place.views.forEach((v, i) => { if (i === 0 && !place.event && place.views.length < 2) return; const b = el('button', 'mini', v.name); b.onclick = () => { this.app.goTo(place, i); this.toggle(false); }; vs.append(b); });
        if (place.event) { const b = el('button', 'mini replay', '↻ ' + (place.event.replayLabel || 'Replay')); b.onclick = () => { place.event.replay(); this.app.goTo(place, place.event.viewIndex || 0); this.toggle(false); }; vs.append(b); }
        row.append(vs);
      }
      p.append(row);
    }
  }
  setCaption(text, ms = 5200) {
    if (this.muteCaptions && text) return;                          // a scene playing out of the visitor's sight says nothing
    this.caption.textContent = text || ''; this.caption.classList.toggle('on', !!text);
    clearTimeout(this._capT); if (text && ms) this._capT = setTimeout(() => this.caption.classList.remove('on'), ms);
  }
  setEvent(ev) { this.eventTarget = ev; this.eventBtn.hidden = !ev; if (ev) this.eventBtn.textContent = '↻ ' + (ev.replayLabel || 'Replay'); }
  sync() {
    const a = this.app;
    this.pauseBtn.textContent = a.clock.paused ? '▶' : '❚❚'; this.pauseBtn.classList.toggle('on', a.clock.paused);
    this.labelBtn.classList.toggle('on', this.labelsOn);
    this.soundBtn.textContent = a.audio && a.audio.enabled ? 'Sound on' : 'Sound off'; this.soundBtn.classList.toggle('on', !!(a.audio && a.audio.enabled));
    this.instBtn.textContent = a.controls && a.controls.instant ? 'Arrive at once' : 'Fly there'; this.dayBtn.classList.toggle('on', !!a.lapse);
  }
  // ---- labels -----------------------------------------------------------------------
  setLabels(on) {
    this.labelsOn = on; this.labelLayer.hidden = !on; this.sync();
    if (on && !this.labels.length) {
      const add = (name, x, z, y, place, minor) => { const d = el('button', 'label' + (minor ? ' minor' : ''), name); d.style.display = 'none'; d.onclick = () => { if (place) this.app.goTo(place, 0); else this.app.flyNear(x, z); }; this.labelLayer.append(d); this.labels.push({ d, p: new THREE.Vector3(x, y, z), minor, on: false, w: name.length * (minor ? 6.2 : 7.6) + 12 }); };
      for (const s of SITES) { const c = Math.cos(s.a), sn = Math.sin(s.a), lx = s.label ? s.label[0] : 0, lz = s.label ? s.label[1] : 0; add(s.name, s.x + lx * c - lz * sn, s.z + lx * sn + lz * c, s.y + 34, this.app.places.find((p) => p.site === s.id), false); }
      for (const g of GATES) add(g.name, g.x, g.z, this.app.world.terrainY(g.x, g.z) + 18, null, true);
      for (const n of this.app.districtNames || []) add(n[0], n[1], n[2], this.app.world.terrainY(n[1], n[2]) + 40, null, true);
    }
  }
  _updateLabels() {
    if (!this.labelsOn) return;
    const cam = this.app.camera, w = this.root.clientWidth, h = this.root.clientHeight, v = new THREE.Vector3(), taken = [], fwd = new THREE.Vector3(); cam.getWorldDirection(fwd);
    for (const l of this.labels) {
      v.copy(l.p).project(cam); const dist = cam.position.distanceTo(l.p), sx = (v.x + 1) / 2 * w, sy = (1 - v.y) / 2 * h;
      const front = (l.p.x - cam.position.x) * fwd.x + (l.p.y - cam.position.y) * fwd.y + (l.p.z - cam.position.z) * fwd.z > 1;
      let vis = front && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05 && dist < (l.minor ? 2600 : 9000) && dist > 60;
      if (vis) { for (const t of taken) if (Math.abs(t[0] - sx) < (t[2] + l.w) / 2 && Math.abs(t[1] - sy) < 17) { vis = false; break; } }   // do not stack names on one another
      if (vis) taken.push([sx, sy, l.w]);
      // with reversed depth the z test above still works because project() uses the camera matrices
      if (!vis) { if (l.on) { l.d.style.display = 'none'; l.on = false; } continue; }
      if (!l.on) { l.d.style.display = ''; l.on = true; }
      l.d.style.transform = `translate(-50%, -50%) translate(${((v.x + 1) / 2 * w).toFixed(1)}px, ${((1 - v.y) / 2 * h).toFixed(1)}px)`;
      l.d.style.opacity = String(Math.min(1, Math.max(0.25, 1.4 - dist / (l.minor ? 2200 : 7000))));
    }
  }
  // ---- touch pad -----------------------------------------------------------------------
  _pad() {
    const c = this.app.controls, pad = el('div', 'pad'), knob = el('div', 'knob'); pad.append(knob);
    const lift = el('div', 'lift'), up = el('button', 'liftb', '▲'), dn = el('button', 'liftb', '▼'); lift.append(up, dn);
    this.root.append(pad, lift); this.padEl = pad; this.liftEl = lift;
    const show = (on) => { pad.classList.toggle('on', on); lift.classList.toggle('on', on); };
    show(matchMedia('(pointer: coarse)').matches);
    addEventListener('touchstart', () => show(true), { once: true, passive: true });
    let id = null;
    const move = (e) => {
      const r = pad.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
      knob.style.transform = `translate(${x * R * 0.6}px, ${y * R * 0.6}px)`; c.pad.x = x; c.pad.y = -y;
    };
    pad.addEventListener('pointerdown', (e) => { id = e.pointerId; try { pad.setPointerCapture(id); } catch (err) { /* ignore */ } c._input(); move(e); e.preventDefault(); });
    pad.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e); });
    const end = (e) => { if (e.pointerId !== id) return; id = null; c.pad.x = c.pad.y = 0; knob.style.transform = ''; };
    pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
    for (const [b, v] of [[up, 1], [dn, -1]]) {
      b.addEventListener('pointerdown', (e) => { try { b.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } c._input(); c.pad.v = v; e.preventDefault(); });
      const off = () => { c.pad.v = 0; }; b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off);
    }
  }
  _keys() {
    addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) return;
      if (e.code === 'KeyH') this.app.goHome(); else if (e.code === 'KeyL') this.setLabels(!this.labelsOn); else if (e.code === 'KeyP') this.app.togglePause();
      else if (e.code === 'KeyM') this.app.toggleSound(); else if (e.code === 'Escape') { this.toggle(false); this.timePanel.hidden = true; this.help.hidden = true; }
    });
  }
  update() {
    const a = this.app, h = a.clock.hour, hh = Math.floor(h), mm = Math.floor((h - hh) * 60);
    const text = `${romanHour(h)} · ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    if (text !== this._t) { this._t = text; this.timeText.textContent = text; }
    if (document.activeElement !== this.slider) this.slider.value = h;
    this._updateLabels(); this.inspector.update();
  }
}
