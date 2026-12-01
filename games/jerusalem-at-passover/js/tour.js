// "The Final Week": the guided tour built from timeline.json.
//   [{ "when", "event", "refs", "site_id", "route_xy", "notes", "camera": { "eye", "target" } }]
// Each stop flies to a vantage, draws the route as a glowing line with a moving marker and
// shows a caption card. Optional per-entry keys the viewer also understands:
//   "title"                 a short headline (otherwise the opening of "event" is used)
//   "day"                   group heading (otherwise taken from the start of "when")
//   "lighting" | "preset"   a lighting preset name;  "time_lmt" "HH:MM" the hour to show
//   "sky_30" { moon_az_deg, moon_alt_deg }   where the moon stood (night stops)
//   "route_alt_xy", "route_alt_note"         an alternative route, drawn dashed
//   "chronology"            "common" | "johannine" | "synoptic": stops that exist only on the
//                           Synoptic dating are left out unless the visitor asks for them
//   "show_layers", "hide_layers"   names of layers to switch on and off while the tour is at this
//                           stop (the viewer puts the visitor's own choices back afterwards)
import * as THREE from 'three';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { PRESET_ORDER } from './atmosphere.js';
import { settings } from './settings.js';
import { despike } from './surface.js';
import { cutAtWord, visitorText } from './text.js';
import { $, DEG, Emitter, clamp, el, reducedMotion, toThree } from './util.js';

const ROUTE_COLOR = 0xffd27a;
const HEADLINE_MAX = 72;
const FOV_FAR = 45;              // degrees: the Overview's own field of view
const FOV_CLOSE = 60;            // the widest a close stop is given

/**
 * The field of view for a stop. The caption card and the time bar cover the lower part of the
 * view, and the picture is slid up to stand clear of them: what is left is a low, wide band.
 * A distant prospect suits it. A close view of something tall does not (the crosses on the
 * rock, a gate at the head of its stairs lose their tops), so a stop whose camera stands near
 * its subject is given a wider lens, enough for the band to hold what a whole frame would
 * have shown at the usual one.
 */
function stopFov(distance) {
  const card = $('#tourcard');
  const bar = $('#topbar');
  const h = window.innerHeight || 1;
  const top = bar && bar.getClientRects().length ? bar.getBoundingClientRect().bottom : 0;
  const bottom = card && card.getClientRects().length ? card.getBoundingClientRect().top : h;
  const open = clamp((bottom - top) / h, 0.35, 1);
  // (an upright screen is narrow: every stop is given more, or a prospect shrinks to a slit)
  const upright = (window.innerWidth || 1) / h < 0.8;
  const far = upright ? 58 : FOV_FAR;
  const close = clamp(2 * Math.atan(Math.tan((36 * DEG) / 2) / open) / DEG, far, upright ? 72 : FOV_CLOSE);
  const k = 1 - clamp((distance - 120) / 380, 0, 1);
  return far + (close - far) * k * k * (3 - 2 * k);
}

function dayOf(entry) {
  if (entry.day) return String(entry.day);
  const first = String(entry.when || '').split(/\s*[,;:(]\s*|\s+[-–—/]\s+/)[0].trim();
  return first || 'The week';
}

/** "Friday / ~09:00 (third hour)" -> "Friday · about 09:00 (third hour)". */
function whenText(when) {
  return String(when || '').replace(/\s+\/\s+/, ' · ').replace(/~\s*/g, 'about ').replace(/(\d)-(\d)/g, '$1–$2');
}

const capital = (s) => s.replace(/^(\W*)([a-z])/, (m, lead, c) => lead + c.toUpperCase());

/**
 * A headline for the card and the text that follows it. The headline is what happened, not
 * where: the data's own "title" if there is one, else the opening of the event sentence cut
 * at a natural break. Text cut in mid-phrase carries on beneath after an ellipsis.
 */
function headline(entry) {
  // a shouted tag in front of the sentence ("SYNOPTIC CHRONOLOGY ONLY: ...") is a note to the
  // editors; the "when" line already says it
  const event = capital(String(entry.event || entry.when || 'Untitled').trim().replace(/^[A-Z][A-Z '-]{5,}:\s+/, ''));
  if (entry.title) return { title: String(entry.title), lead: event === entry.title ? '' : event };
  // first, a break the writer made (a semicolon, a full stop, a dash, a colon), outside brackets
  let stop = -1;
  for (let i = 0, depth = 0; i < event.length - 1 && stop < 0; i++) {
    const c = event[i];
    if (c === '(') depth++;
    else if (c === ')') depth = Math.max(0, depth - 1);
    else if (depth !== 0 || i === 0) continue;
    else if (/[;:]/.test(c) && event[i + 1] === ' ') stop = i;
    else if (c === '.' && event[i + 1] === ' ' && !/(?:^|\s)(?:c|ca|cf|m|St|vs)$/.test(event.slice(0, i))) stop = i;     // not "c. 30 CE"
    else if (/[–—]/.test(c) && event[i - 1] === ' ' && event[i + 1] === ' ') stop = i - 1;
  }
  const first = stop > 0 ? event.slice(0, stop) : event.replace(/[.;]+$/, '');
  if (first.length <= HEADLINE_MAX) {
    const rest = event.slice(first.length).replace(/^[\s;:.,–—]+/, '');
    return { title: first, lead: rest ? capital(rest) : '' };
  }
  // then a comma late enough to leave a real headline (and not inside a quotation); else a
  // break between words
  const comma = first.lastIndexOf(', ', HEADLINE_MAX);
  const quoted = (text) => (text.match(/(?:^|[\s(])'/g) || []).length > (text.match(/'(?=[\s,;:.)]|$)/g) || []).length;
  const head = comma >= 45 && !quoted(first.slice(0, comma)) ? first.slice(0, comma) : cutAtWord(first, HEADLINE_MAX).text;
  const rest = event.slice(head.length).replace(/^[\s,]+/, '');
  return { title: `${head}…`, lead: `…${rest}` };
}

function asList(v) {
  if (Array.isArray(v)) return v.map(String).filter(Boolean);
  if (typeof v === 'string' && v.trim()) return v.split(/\s*;\s*/).filter(Boolean);
  return [];
}

/**
 * Lighting for a stop: an explicit "preset" or "time" key, else read from the wording of
 * "when" (a clock time such as "~17:00", or words such as "evening"). A time in the small
 * hours selects the night preset and keeps the hour, so the clock and the moon follow it.
 */
function lightingOf(entry) {
  const stated = String(entry.time_lmt || '').match(/^(\d{1,2}):(\d{2})$/);
  const hour = stated ? Number(stated[1]) + Number(stated[2]) / 60 : undefined;
  const sky = entry.sky_30 || entry.sky || entry.sky_33;
  const moon = sky && Number.isFinite(sky.moon_az_deg) && Number.isFinite(sky.moon_alt_deg) ? { az: sky.moon_az_deg, el: sky.moon_alt_deg } : undefined;
  const explicit = entry.preset || entry.lighting;
  if (typeof explicit === 'string' && PRESET_ORDER.includes(explicit)) return { preset: explicit, clock: hour, moon };
  if (typeof entry.time === 'number') return { time: entry.time };
  const when = String(entry.when || '').toLowerCase();
  if (/darkness/.test(`${when} ${String(entry.event || '').toLowerCase()}`)) return { preset: 'darkness', clock: hour };
  const clock = when.match(/(\d{1,2}):(\d{2})/);
  if (clock || hour !== undefined) {
    const h = hour !== undefined ? hour : Number(clock[1]) + Number(clock[2]) / 60;
    return h < 4.75 || h > 19.4 ? { preset: 'night', clock: h, moon } : { time: h };
  }
  const rules = [
    [/before dawn|night|midnight|cock/, 'night'], [/dawn|daybreak|sunrise|early morning/, 'dawn'],
    [/ninth hour|afternoon/, 'ninth_hour'], [/\bnoon\b|midday|sixth hour/, 'sixth_hour'],
    [/after sunset|dusk|twilight/, 'dusk'], [/evening|sunset/, 'golden'], [/morning|third hour|\bday\b/, 'third_hour'],
  ];
  for (const [re, preset] of rules) if (re.test(when)) return { preset };
  return null;
}

const COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];

function distanceWords(m) {
  if (m < 950) return `about ${Math.max(50, Math.round(m / 50) * 50)} m`;
  return `about ${(m / 1000).toFixed(m < 9500 ? 1 : 0)} km`;
}

function markerTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(48, 48, 2, 48, 48, 46);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.18, 'rgba(255,226,160,1)');
  grad.addColorStop(0.45, 'rgba(255,196,96,0.45)');
  grad.addColorStop(1, 'rgba(255,180,60,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 96, 96);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class Tour extends Emitter {
  constructor({ scene, nav, heightmap, surface, atmosphere, timeline, sites, home }) {
    super();
    this.home = home || null;
    this.nav = nav;
    this.hm = heightmap;
    this.surface = surface;
    this.atmosphere = atmosphere;
    this.sites = sites;
    this.active = false;
    this.playing = false;
    this.index = -1;
    this.arrived = false;
    this.dwell = 0;
    this.dwellFor = 10;
    this.reveal = 1;
    this.all = (Array.isArray(timeline) ? timeline : []).filter((e) => e && (e.event || e.when)).map((e) => this._prepare(e));
    this.hasSynoptic = this.all.some((stop) => stop.chronology === 'synoptic');
    this.stops = [];
    this._select();

    this.group = new THREE.Group();
    this.group.name = 'tour-route';
    this.group.visible = false;
    scene.add(this.group);
    const mat = (opts) => new LineMaterial({ color: ROUTE_COLOR, transparent: true, depthWrite: false, toneMapped: false, fog: false, ...opts });
    this.materials = [
      mat({ linewidth: 12, opacity: 0.16, blending: THREE.AdditiveBlending }),       // route glow
      mat({ linewidth: 3, opacity: 0.46, depthTest: false }),                       // the stretches behind buildings
      mat({ linewidth: 4, opacity: 0.98 }),                                         // the line itself
    ];
    // an alternative route: thinner, dashed, and drawn through whatever stands in front of it
    this.altMaterial = mat({ linewidth: 2.5, opacity: 0.7, depthTest: false, dashed: true, dashSize: 7, gapSize: 6 });
    this.altLine = null;
    this.altRoute = null;
    this.lines = [];
    this.marker = new THREE.Sprite(new THREE.SpriteMaterial({ map: markerTexture(), depthTest: false, depthWrite: false, sizeAttenuation: false, toneMapped: false, fog: false, transparent: true }));
    this.marker.scale.setScalar(0.045);
    this.marker.renderOrder = 30;
    this.marker.raycast = () => {};            // decoration: never a target for picking
    this.group.add(this.marker);
    this.route = null;

    this._dwellBar = $('#tour-dwell-bar');
    this._buildList();
    this._bind();
  }

  get hasStops() { return this.stops.length > 0; }
  get current() { return this.stops[this.index] || null; }
  /** True while the route line is being drawn out: every frame matters. */
  get animating() { return this.active && this.route !== null && this.reveal < 1; }
  /** True while the marker is travelling the route: a modest frame rate is enough. */
  get markerMoving() { return this.active && this.route !== null && !reducedMotion(); }

  /** The stops to show: all of them, less those that exist only on the Synoptic dating. */
  _select() {
    const synoptic = settings.get('synoptic');
    this.stops = this.all.filter((stop) => synoptic || stop.chronology !== 'synoptic');
    this.stops.forEach((stop, i) => { stop.index = i; });
  }

  /** Switches the Synoptic-only stops in or out, keeping the visitor at the stop they were on. */
  setSynoptic(on) {
    settings.set('synoptic', Boolean(on));
    const current = this.current;
    this._select();
    this._buildList();
    if (!this.active) { this.index = -1; this._render(); return; }
    const at = this.stops.indexOf(current);
    if (at >= 0) { this.index = at; this._render(); } else this.goTo(Math.min(this.index, this.stops.length - 1));
  }

  _prepare(entry) {
    const site = entry.site_id ? this.sites.get(entry.site_id) : null;
    const nameOf = (id, full) => { const s = this.sites.get(id); return s ? (full ? s.fullLabel : s.label) : null; };
    const { title, lead } = headline(entry);
    const notes = Array.isArray(entry.notes) ? entry.notes.join(' ') : (entry.notes || '');
    const pairs = (list) => (Array.isArray(list) ? list.filter((p) => Array.isArray(p) && p.length >= 2 && p.slice(0, 2).every(Number.isFinite)) : []);
    const stop = {
      index: 0,
      chronology: String(entry.chronology || 'common').toLowerCase(),
      day: dayOf(entry),
      when: whenText(entry.when),
      event: title,
      lead,
      refs: asList(entry.refs),
      notes: visitorText(notes, nameOf),
      site,
      lighting: lightingOf(entry),
      routeXY: pairs(entry.route_xy),
      altXY: pairs(entry.route_alt_xy),
      altNote: visitorText(entry.route_alt_note, nameOf),
      showLayers: asList(entry.show_layers),
      hideLayers: asList(entry.hide_layers),
      camera: null,
      offMap: false,
      beyond: '',
    };
    const finite3 = (a) => Array.isArray(a) && a.length >= 3 && a.slice(0, 3).every(Number.isFinite);
    const cam = entry.camera;
    if (cam && finite3(cam.eye) && finite3(cam.target)) {
      stop.camera = { eye: toThree(cam.eye[0], cam.eye[1], cam.eye[2], new THREE.Vector3()), target: toThree(cam.target[0], cam.target[1], cam.target[2], new THREE.Vector3()) };
    }
    // a place that lies off the edge of the model is said to do so
    if (site && !this.hm.contains(site.ground.x, site.ground.z)) {
      stop.offMap = true;
      const inside = this.hm.clampXZ(site.ground.clone());
      const dx = site.ground.x - inside.x;
      const dz = site.ground.z - inside.z;
      const side = COMPASS[Math.round((((Math.atan2(dx, -dz) / DEG) + 360) % 360) / 45) % 8];
      // (unless the stop's own note already says so)
      if (!/edge of the model/i.test(stop.notes)) {
        stop.beyond = `${site.label} lies ${distanceWords(Math.hypot(dx, dz))} beyond the ${side}ern edge of the modelled area${stop.camera ? '' : '; the view looks back across it towards the city'}.`;
      }
    }
    return stop;
  }

  /** A polyline of project [x, y] points resampled every few metres and draped on the ground. */
  _routePoints(xy) {
    if (xy.length < 2) return null;
    const pts = [];
    for (let i = 0; i < xy.length - 1; i++) {
      const [ax, ay] = xy[i];
      const [bx, by] = xy[i + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 4));
      for (let k = i === 0 ? 0 : 1; k <= n; k++) {
        const x = ax + ((bx - ax) * k) / n;
        const y = ay + ((by - ay) * k) / n;
        pts.push(new THREE.Vector3(x, this.surface.routeHeight(x, -y) + 0.9, -y));
      }
    }
    despike(pts);
    // soften the vertical profile so the line does not saw-tooth over rough ground
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 1; i < pts.length - 1; i++) pts[i].y = Math.max(pts[i].y, (pts[i - 1].y + pts[i].y * 2 + pts[i + 1].y) / 4);
    }
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
    return { pts, cum, length: cum[cum.length - 1] };
  }

  /** A vantage for a stop with no camera of its own: look along the route from above. */
  _vantage(stop, route) {
    if (stop.camera) {
      const eye = stop.camera.eye.clone();
      eye.y = Math.max(eye.y, this.hm.at(eye.x, eye.z) + 4);
      return { eye, target: stop.camera.target.clone() };
    }
    const pts = route ? route.pts.filter((_, i) => i % 6 === 0) : [];
    if (stop.site) pts.push(stop.site.position.clone());
    if (!pts.length) return this.home ? { eye: this.home.eye.clone(), target: this.home.target.clone() } : null;
    const box = new THREE.Box3().setFromPoints(pts);
    const centre = box.getCenter(new THREE.Vector3());
    if (stop.site && route) centre.lerp(stop.site.position, 0.35);
    if (!this.hm.contains(centre.x, centre.z) && this.home) {
      // The place lies beyond the edge of the model (Bethany, for one). Stand out past it and
      // look back over it at the city, so the shot says where the place is, not just "off the map".
      const city = this.home.target;
      const out = new THREE.Vector3(centre.x - city.x, 0, centre.z - city.z).normalize();
      const eye = centre.clone().addScaledVector(out, 640);
      eye.y = Math.max(centre.y, this.hm.at(eye.x, eye.z)) + 300;
      const target = centre.clone().lerp(city, 0.12);         // the place itself stays near the middle
      target.y = this.hm.at(target.x, target.z);
      return { eye, target };
    }
    centre.y = this.hm.at(centre.x, centre.z) + 4;
    let radius = 60;
    for (const p of pts) radius = Math.max(radius, Math.hypot(p.x - centre.x, p.z - centre.z));
    const dist = clamp(radius * 2.1, 260, 2600);
    const travel = route ? new THREE.Vector3().subVectors(route.pts[route.pts.length - 1], route.pts[0]).setY(0).normalize() : null;
    let best = null;
    const eye = new THREE.Vector3();
    const probe = new THREE.Vector3();
    for (let k = 0; k < 12; k++) {
      const az = (k * 30) * DEG;
      const elv = 30 * DEG;
      eye.set(centre.x + Math.sin(az) * Math.cos(elv) * dist, centre.y + Math.sin(elv) * dist, centre.z - Math.cos(az) * Math.cos(elv) * dist);
      if (eye.y < this.hm.at(eye.x, eye.z) + 20) continue;
      let seen = 0;
      for (const p of pts) if (this.hm.lineOfSight(eye, probe.copy(p).setY(p.y + 3), 1)) seen++;
      let score = seen / pts.length;
      if (travel) score += 0.22 * travel.dot(probe.subVectors(centre, eye).setY(0).normalize());
      score += 0.04 * Math.cos(az - 150 * DEG);            // mild preference for looking north-west, sun behind
      if (!best || score > best.score) best = { score, eye: eye.clone() };
    }
    if (!best) best = { eye: centre.clone().add(new THREE.Vector3(0, dist * 0.6, dist * 0.8)) };
    return { eye: best.eye, target: centre };
  }

  // ------------------------------------------------------------------ DOM

  _buildList() {
    const list = $('#tour-list');
    const dots = $('#tour-dots');
    list.replaceChildren();
    dots.replaceChildren();
    let day = null;
    this.listButtons = [];
    this.dotButtons = [];
    for (const stop of this.stops) {
      if (stop.day !== day) {
        day = stop.day;
        list.append(el('li', { class: 'tour-day', text: day }));
        if (dots.children.length) dots.append(el('span', { class: 'gap', 'aria-hidden': 'true' }));
      }
      const button = el('button', { type: 'button', onclick: () => this.goTo(stop.index) },
        el('span', { class: 'n', text: String(stop.index + 1) }),
        el('span', { class: 't', text: stop.event }),
        el('span', { class: 'w', text: [stop.when, stop.site ? stop.site.label : ''].filter(Boolean).join(' · ') }));
      list.append(el('li', null, button));
      this.listButtons.push(button);
      // plain buttons, not tabs: there are no tab panels, and Previous/Next carry the keyboard
      const dot = el('button', { type: 'button', tabindex: '-1', 'aria-label': `Stop ${stop.index + 1}: ${stop.event}`, title: `${stop.index + 1}. ${stop.event}`, onclick: () => this.goTo(stop.index) });
      dots.append(dot);
      this.dotButtons.push(dot);
    }
    dots.classList.toggle('dense', this.stops.length > 16);
    if (!this.stops.length) list.append(el('li', { class: 'empty', text: 'No timeline is available in this data set.' }));
  }

  _bind() {
    $('#tour-begin').addEventListener('click', () => this.begin(this.active ? 0 : Math.max(0, this.index)));
    $('#tour-prev').addEventListener('click', () => this.prev());
    $('#tour-next').addEventListener('click', () => this.next());
    $('#tour-play').addEventListener('click', () => this.setPlaying(!this.playing));
    $('#tour-end').addEventListener('click', () => this.end());
    $('#tour-more').addEventListener('click', () => {
      const note = $('#tour-note');
      const more = $('#tour-more');
      const open = note.classList.toggle('folded') === false;
      more.textContent = open ? 'Fold the note' : 'Read the note';
      more.setAttribute('aria-expanded', String(open));
      if (open && this.playing) this.setPlaying(false);         // reading takes as long as it takes
      this._fit();
      this.emit('resize');
    });
    // the end of the tour: on from here, or round again
    $('#tour-explore').addEventListener('click', () => this.end());
    $('#tour-again').addEventListener('click', () => this.goTo(0));
    const text = $('#tourcard .tour-text');
    text.addEventListener('scroll', () => this._fit(), { passive: true });
    window.addEventListener('resize', () => this._fit());
    const synoptic = $('#tour-synoptic');
    $('#tour-synoptic-row').hidden = !this.hasSynoptic;
    synoptic.checked = Boolean(settings.get('synoptic'));
    synoptic.addEventListener('change', () => this.setSynoptic(synoptic.checked));
    const match = $('#tour-match-time');
    match.checked = settings.get('matchTime');
    match.addEventListener('change', () => {
      settings.set('matchTime', match.checked);
      if (match.checked && this.current) this._applyLighting(this.current);
    });
  }

  /** Says whether the card's text runs on below what is shown of it (it then fades out at its foot). */
  _fit() {
    const text = $('#tourcard .tour-text');
    text.classList.toggle('more-below', text.scrollHeight - text.scrollTop - text.clientHeight > 6);
  }

  /** Brings the current stop into view in the list of stops (when that panel is open). */
  showInList() {
    const button = this.listButtons[this.index];
    if (button && button.offsetParent) button.scrollIntoView({ block: 'nearest', behavior: 'auto' });
  }

  _render() {
    const stop = this.current;
    const card = $('#tourcard');
    card.hidden = !this.active || !stop;
    $('#tour-begin').textContent = this.active ? 'Restart from the beginning' : (this.index > 0 ? 'Resume the tour' : 'Begin the tour');
    this.listButtons.forEach((b, i) => { if (i === this.index && this.active) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    this.dotButtons.forEach((b, i) => {
      if (i === this.index) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      b.classList.toggle('done', i < this.index);
    });
    if (!stop) return;
    this.showInList();
    $('#tour-when').textContent = [stop.when || stop.day, stop.site ? stop.site.label : ''].filter(Boolean).join(' · ');
    $('#tour-event').textContent = stop.event;
    $('#tour-lead').textContent = stop.lead;
    $('#tour-lead').hidden = !stop.lead;
    $('#tour-refs').textContent = stop.refs.join(' · ');
    $('#tour-refs').hidden = !stop.refs.length;
    const note = [stop.notes, stop.altNote && stop.altXY.length > 1 ? `Dashed line: ${stop.altNote.replace(/^marked alternative:\s*/i, 'the alternative, ')}` : stop.altNote, stop.beyond].filter(Boolean).join(' ');
    const noteNode = $('#tour-note');
    const more = $('#tour-more');
    noteNode.textContent = note;
    noteNode.hidden = !note;
    // a long note starts folded, so the card leaves the view to the place
    const long = note.length > 200;
    noteNode.classList.toggle('folded', long);
    more.hidden = !long;
    more.textContent = 'Read the note';
    more.setAttribute('aria-expanded', 'false');
    $('#tour-layers').textContent = this._layerNote || '';
    $('#tour-layers').hidden = !this._layerNote;
    $('#tour-count').textContent = `${stop.index + 1} of ${this.stops.length}`;
    $('#tour-prev').disabled = stop.index === 0;
    $('#tour-next').disabled = stop.index === this.stops.length - 1;
    $('#tour-walk').hidden = !(stop.site || stop.routeXY.length > 1 || stop.camera) || stop.offMap;
    $('#tour-finish').hidden = stop.index !== this.stops.length - 1;
    const play = $('#tour-play');
    play.setAttribute('aria-pressed', String(this.playing));
    $('#tour-play-label').textContent = this.playing ? 'Pause' : 'Play';
    this._dwellBar.style.width = '0%';
    if (this._shownStop !== stop) { this._shownStop = stop; $('#tourcard .tour-text').scrollTop = 0; }
    this._fit();
  }

  // ------------------------------------------------------------------ control

  begin(index = 0) { this.goTo(index); }

  /** Shows a stop. `fly: false` keeps the camera where it is (used when restoring a shared link). */
  goTo(index, { fly = true, light = true } = {}) {
    if (!this.stops.length) return;
    index = clamp(index, 0, this.stops.length - 1);
    this.active = true;
    document.body.classList.add('tour-on');
    this.index = index;
    const stop = this.stops[index];
    this.arrived = false;
    this.dwell = 0;
    // time to read the card: the headline and text, and the opening of the note
    const count = (text) => String(text || '').split(/\s+/).filter(Boolean).length;
    this.dwellFor = clamp(6 + count(`${stop.event} ${stop.lead}`) * 0.3 + Math.min(34, count(stop.notes)) * 0.26, 10, 30);
    this._setRoute(stop);
    this._render();
    if (light && settings.get('matchTime')) this._applyLighting(stop);
    const v = this._vantage(stop, this.route);
    this.nav.orbitFov = v ? stopFov(v.eye.distanceTo(v.target)) : FOV_FAR;
    if (v && fly) {
      this.nav.flyTo(v.eye, v.target, {
        onDone: () => { if (this.current === stop) this.arrived = true; },
        // the visitor took the camera mid-flight: they are where they want to be, and autoplay
        // must not carry them off again
        onCancel: () => { if (this.current === stop) { this.arrived = true; this.setPlaying(false); } },
      });
    } else this.arrived = true;
    this.emit('stop', stop);
  }

  next() { if (this.index < this.stops.length - 1) this.goTo(this.index + 1); }
  prev() { if (this.index > 0) this.goTo(this.index - 1); }

  setPlaying(on) {
    const next = Boolean(on) && this.active;
    if (next === this.playing) return;
    this.playing = next;
    if (this.playing && this.index === this.stops.length - 1 && this.arrived) this.goTo(0);
    this._render();
    this.emit('playing', this.playing);
  }

  end() {
    this.active = false;
    this.playing = false;
    this.nav.orbitFov = FOV_FAR;
    document.body.classList.remove('tour-on');
    this._clearRoute();
    this._render();
    this.emit('end');
  }

  /**
   * Where "Walk here" should put the visitor for the current stop: `view` is the stop's own
   * point of view (its camera and what it looks at), which the visitor is brought down to the
   * ground under if they can be; `at` and `yaw` are the place itself and the way the route
   * arrives at it, for a stop without a camera.
   */
  walkSpot() {
    const stop = this.current;
    if (!stop || stop.offMap) return null;
    const r = this.route;
    const view = stop.camera ? { eye: stop.camera.eye, target: stop.camera.target } : null;
    if (stop.site) {
      let yaw;
      if (r && r.pts.length > 1) {
        const a = r.pts[r.pts.length - 2];
        const b = r.pts[r.pts.length - 1];
        yaw = Math.atan2(-(b.x - a.x), -(b.z - a.z));
      }
      return { at: stop.site.ground, yaw, view, site: stop.site };
    }
    if (r) return { at: r.pts[0], yaw: Math.atan2(-(r.pts[1].x - r.pts[0].x), -(r.pts[1].z - r.pts[0].z)), view, site: null };
    return view ? { at: view.target, yaw: undefined, view, site: null } : null;
  }

  _applyLighting(stop) {
    if (!stop.lighting) return;
    if (stop.lighting.preset) { this.atmosphere.setPreset(stop.lighting.preset, { clock: stop.lighting.clock, moon: stop.lighting.moon }); return; }
    // a clock time that falls on a named preset selects the preset, so its button lights up
    const near = this.atmosphere.presetList.find((p) => p.name !== 'darkness' && Math.abs(p.time - stop.lighting.time) < 0.26);
    if (near) this.atmosphere.setPreset(near.name, { clock: stop.lighting.time }); else this.atmosphere.setTime(stop.lighting.time);
  }

  _clearRoute() {
    for (const line of this.lines) { this.group.remove(line); }
    if (this.lines.length) this.lines[0].geometry.dispose();
    if (this.altLine) { this.group.remove(this.altLine); this.altLine.geometry.dispose(); }
    this.lines = [];
    this.altLine = null;
    this.altRoute = null;
    this.route = null;
    this.group.visible = false;
  }

  _flat(points) {
    const flat = new Float32Array(points.length * 3);
    points.forEach((p, i) => { flat[i * 3] = p.x; flat[i * 3 + 1] = p.y; flat[i * 3 + 2] = p.z; });
    return flat;
  }

  _setRoute(stop) {
    this._clearRoute();
    const alt = this._routePoints(stop.altXY);
    if (alt) {
      const geometry = new LineGeometry();
      geometry.setPositions(this._flat(alt.pts));
      this.altLine = new Line2(geometry, this.altMaterial);
      this.altLine.computeLineDistances();
      this.altLine.frustumCulled = false;
      this.altLine.renderOrder = 19;
      this.altLine.raycast = () => {};
      this.group.add(this.altLine);
      this.altRoute = alt;
      this.group.visible = true;
    }
    const route = this._routePoints(stop.routeXY);
    if (!route) return;
    const geometry = new LineGeometry();
    geometry.setPositions(this._flat(route.pts));
    this.materials.forEach((material, i) => {
      const line = new Line2(geometry, material);
      line.frustumCulled = false;
      line.renderOrder = 20 + i;
      line.raycast = () => {};
      this.group.add(line);
      this.lines.push(line);
    });
    this.route = route;
    this.segments = route.pts.length - 1;
    // with reduced motion the route is simply there: no drawing-out, no travelling marker
    const still = reducedMotion();
    this.reveal = still ? 1 : 0;
    this.markerT = 0;
    geometry.instanceCount = still ? this.segments : 0;
    this.marker.position.copy(route.pts[route.pts.length - 1]);
    this.marker.position.y += 0.6;
    this.marker.scale.setScalar(0.045);
    this.group.visible = true;
  }

  setResolution(w, h) { for (const m of [...this.materials, this.altMaterial]) m.resolution.set(w, h); }

  /** A line for the caption card saying which layers the stop on show has switched (or nothing). */
  setLayerNote(text) {
    this._layerNote = text || '';
    const node = $('#tour-layers');
    const changed = node.textContent !== this._layerNote;
    if (changed) node.textContent = this._layerNote;
    node.hidden = !this._layerNote;
    if (changed) { this._fit(); this.emit('resize'); }
  }

  /**
   * Per-frame: route reveal, moving marker, autoplay timer. `hold` suspends the timer (a
   * dialog is open over the view).
   */
  update(dt, hold = false) {
    if (!this.active) return;
    const r = this.route;
    this.marker.visible = Boolean(r);
    if (r && !reducedMotion()) {
      if (this.reveal < 1) {
        this.reveal = Math.min(1, this.reveal + dt / 2.6);
        this.lines[0].geometry.instanceCount = Math.max(1, Math.round(this.segments * this.reveal));
      }
      // the marker travels the revealed part of the route, then starts again
      const period = clamp(r.length / 55, 7, 22);
      this.markerT = (this.markerT + dt / period) % 1;
      const d = Math.min(this.markerT, this.reveal) * r.length;
      let i = 1;
      while (i < r.cum.length - 1 && r.cum[i] < d) i++;
      const span = r.cum[i] - r.cum[i - 1] || 1;
      this.marker.position.lerpVectors(r.pts[i - 1], r.pts[i], clamp((d - r.cum[i - 1]) / span, 0, 1));
      this.marker.position.y += 0.6;
      this.marker.scale.setScalar(0.045 * (1 + 0.12 * Math.sin(performance.now() / 260)));
    }

    if (this.playing && this.arrived && !hold) {
      this.dwell += dt;
      this._dwellBar.style.width = `${clamp(this.dwell / this.dwellFor, 0, 1) * 100}%`;
      if (this.dwell >= this.dwellFor) {
        if (this.index < this.stops.length - 1) this.next();
        else this.setPlaying(false);
      }
    }
  }
}
