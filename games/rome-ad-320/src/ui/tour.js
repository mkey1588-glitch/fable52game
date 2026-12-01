// A guided walk through the city for the first-time visitor: the palace above the Circus, the lane to its steps,
// a flight broken off over an ordinary block, a minute in a street with no name, the staged scenes, dusk, the
// night watch. Each stop flies to a view, sets the hour, starts the scene there and stays a while with a line of
// text. Any drag or key hands the city back to the visitor; the tour can be taken up again where it stopped.
import * as THREE from 'three';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);

// place: id in the Places list; view: a pattern for the view's name (or its index); cam / look: a free pose instead;
// hour: the clock is run forward to it on the way; stay: seconds; replay: start the scene afresh on arrival.
export const STOPS = [
  { place: 'overview', view: 0, hour: 8.4, stay: 9, text: 'Rome in the fourteenth year of Constantine: a million people inside the wall of Aurelian.' },
  { place: 'palatine', view: /above the circus/i, hour: 8.8, stay: 11, text: 'The Palatium above the Circus Maximus. The emperor is away; his household is not.' },
  { place: 'palatine', view: /steps/i, hour: 9.1, stay: 26, replay: true, text: 'Provisions come up from the lane: what wheels cannot climb goes up the steps on shoulders.' },
  { place: 'circus', view: /finish/i, hour: 9.6, stay: 44, replay: true, text: 'Race day. Four teams, the last two laps, and a finish by a head.' },
  { cam: [300, 96, -110], look: [420, 12, -230], hour: 10.2, stay: 9, text: 'Over an ordinary quarter: six storeys of rented rooms above the shops.' },
  { cam: [451, 9.6, -221], look: [440, 8.4, -221.5], hour: 10.4, stay: 30, text: 'A street with no name. Click anyone to learn who they are and what they are about.' },
  { place: 'subura', view: 0, hour: 10.9, stay: 36, replay: true, text: 'The Subura. A loaf goes up to the third floor in a basket; the rope takes the weight.' },
  { place: 'forum', view: /listeners/i, hour: 11.4, stay: 34, replay: true, text: 'The Forum: the will of an absent emperor is read from the Rostra, and the square goes about its business.' },
  { place: 'pantheon', view: /sun falls|oculus/i, hour: 12.1, stay: 22, text: 'The Pantheon at noon: one eye open to the sky, and its light walking round the hall.' },
  { place: 'emporium', view: 0, hour: 13.6, stay: 40, replay: true, text: 'The river port. Marble from the Propontis comes ashore on a treadwheel crane.' },
  { place: 'colosseum', view: /podium/i, hour: 15.2, stay: 52, replay: true, text: 'An afternoon in the arena: net and trident against sword and shield.' },
  { cam: [476, 9.4, -225], look: [446, 8.6, -221.5], hour: 19.35, stay: 22, text: 'Dusk. Shutters go up, lamps are lit, and the carts that were kept out all day come in.' },
  { place: 'watch', view: 0, hour: 21.4, stay: 44, replay: true, text: 'The night watch on its beat: a pool of lamplight past occupied doorways.' },
  { place: 'overview', view: 1, hour: 22.6, stay: 10, text: 'The city is yours. Fly anywhere, set any hour, or pick a place.' },
];

export class Tour {
  constructor(app) {
    this.app = app; this.on = false; this.paused = false; this.i = -1; this.phase = ''; this.t = 0; this.hour = null;
    const ui = app.ui, bar = ui.homeBtn.parentNode;
    this.btn = el('button', 'chip', 'Tour'); this.btn.title = 'A guided walk through the city (T)'; bar.append(this.btn);
    this.strip = el('div', 'tour'); this.strip.hidden = true;
    this.text = el('div', 'tour-text'); this.count = el('span', 'tour-count');
    this.nextBtn = el('button', 'mini', 'Next ›'); this.endBtn = el('button', 'mini', 'End tour');
    const row = el('div', 'tour-row'); row.append(this.count, this.nextBtn, this.endBtn); this.strip.append(this.text, row); ui.root.append(this.strip);
    this.btn.onclick = () => { if (!this.on) this.start(); else if (this.paused) this.resume(); else this.pause(); };
    this.nextBtn.onclick = () => { if (this.paused) this.paused = false; this.go(this.i + 1); this.sync(); };
    this.endBtn.onclick = () => this.stop();
    addEventListener('keydown', (e) => { if (e.code === 'KeyT' && !e.metaKey && !e.ctrlKey && !e.altKey && !(e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) this.btn.onclick(); });
    app.controls.onUserInput = () => { if (this.on && !this.paused && !this.busy) this.pause(); };
  }
  sync() {
    this.btn.textContent = !this.on ? 'Tour' : this.paused ? 'Resume tour' : 'Tour ❚❚'; this.btn.classList.toggle('on', this.on && !this.paused);
    this.strip.hidden = !this.on; this.strip.classList.toggle('paused', this.paused);
    if (this.on) this.count.textContent = (this.i + 1) + ' / ' + STOPS.length;
  }
  start() { this.on = true; this.paused = false; this.was = { paused: this.app.clock.paused }; this.app.clock.paused = false; this.app.lapse = null; if (this.app.ui) this.app.ui.toggle(false); this.go(0); this.sync(); }
  stop() { this.on = false; this.paused = false; this.hour = null; this.i = -1; this.sync(); }
  pause() { this.paused = true; this.hour = null; this.sync(); }
  resume() { this.paused = false; this.go(Math.max(0, this.i)); this.sync(); }
  // the view of a stop, or null if its place is not there (a scene that failed to load is simply passed over)
  _view(s) {
    if (s.cam) return { view: { pos: V(s.cam), target: V(s.look) }, place: null };
    const place = this.app.places.find((p) => p.id === s.place); if (!place) return null;
    let vi = typeof s.view === 'number' ? s.view : place.views.findIndex((v) => s.view.test(v.name || '')); if (vi < 0) vi = place.event ? place.event.viewIndex || 0 : 0;
    return { place, vi };
  }
  go(i) {
    const app = this.app; if (i >= STOPS.length) { this.stop(); return; }
    const s = STOPS[i], v = this._view(s); if (!v) { this.go(i + 1); return; }
    this.i = i; this.phase = 'fly'; this.t = 0; this.text.textContent = s.text; this.hour = s.hour ?? null;
    this.busy = true;                                               // our own flight must not count as the visitor taking over
    if (v.place) { if (s.replay && v.place.event && v.place.event.state !== 'waiting') { try { v.place.event.replay(); } catch (e) { /* the scene stays as it is */ } } app.goTo(v.place, v.vi); }
    else { app.currentPlace = null; if (app.ui) app.ui.setEvent(null); app.controls.flyTo(v.view, {}); }
    this.busy = false; this.sync();
  }
  update(dt) {
    if (!this.on || this.paused) return; const app = this.app, c = app.clock, s = STOPS[this.i]; if (!s) return;
    if (this.hour !== null) {                                       // run the clock forward to the hour of this stop
      const d = ((this.hour - c.hour) % 24 + 24) % 24; if (d < 0.02 || d > 23.5) this.hour = null; else c.hour = (c.hour + Math.min(d, Math.max(0.25, d * 0.9) * dt)) % 24;
    }
    if (this.phase === 'fly') { if (!app.controls.flight) { this.phase = 'stay'; this.t = 0; } return; }
    this.t += dt; if (this.t >= s.stay && this.hour === null) this.go(this.i + 1);
  }
}
