// Event registry. Each group of staged scenes lives in its own module src/events/<name>.js exporting
//   export function setup(app, api) { ... }
// and is loaded separately, so a fault in one never takes the others down. See docs/EVENTS.md.
import * as THREE from 'three';
import { anchorView, siteAerial } from '../ui/places.js';

const MODULES = ['subura', 'arena', 'circus', 'forum', 'palace', 'sacred', 'port', 'night', 'baths', 'everyday'];
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export class Events {
  constructor(app) {
    this.app = app; this.list = []; this.byId = {};
    const mon = app.monuments;
    this.api = {
      V, anchorView, siteAerial,
      // world position of a point given in a monument's local frame
      local: (siteId, p) => mon.toWorld(mon.sites.get(siteId), p),
      // the first of several view makers that returns a view (anchors may not have arrived yet)
      first: (...f) => () => { for (const g of f) { const v = g(); if (v) return v; } return null; },
      place: (id) => app.places.find((p) => p.id === id),
      // register an event for updating; returns it (or null if it reported itself dead)
      add: (ev) => { if (!ev || ev.dead) return null; this.list.push(ev); if (ev.id) this.byId[ev.id] = ev; return ev; },
      // add views (and the event with its replay button) to an existing place: views = [[name, get], ...]
      addViews: (placeId, ev, views, at) => { const p = app.places.find((q) => q.id === placeId); if (!p) return; if (ev) { p.event = ev; ev.viewIndex = at ?? p.views.length; } const vs = views.map((v) => ({ name: v[0], get: v[1] })); if (at === undefined) p.views.push(...vs); else p.views.splice(at, 0, ...vs); },
      // a new entry in the Places list: { id, title, sub, site?, event?, views: [{ name, get }] }; after: id of the entry it follows
      addPlace: (rec, after) => { const L = app.places, i = after ? L.findIndex((p) => p.id === after) : -1; L.splice(i >= 0 ? i + 1 : L.length, 0, rec); if (rec.event) rec.event.viewIndex = rec.event.viewIndex ?? 0; return rec; },
    };
    this.loaded = this.load();
  }
  async load() {
    for (const name of MODULES) {
      try { const mod = await import(`./${name}.js`); await mod.setup(this.app, this.api); }
      catch (e) { console.error('events: ' + name + ' failed to start', e); }
    }
    this.done = true; if (this.app.ui && this.app.ui.open) this.app.ui.renderPlaces();
  }
  update(dt) {
    const ui = this.app.ui, cam = this.app.camera.position;
    for (const e of this.list) {
      // captions only from scenes the visitor is near enough to follow (e.captionRange, default 260 m)
      if (ui) ui.muteCaptions = !!e.pos && cam.distanceTo(e.pos) > (e.captionRange || 260);
      try { e.update(dt); } catch (err) { if (!e._err) { e._err = true; console.error('event', e.id, err); } }
    }
    if (ui) ui.muteCaptions = false;
  }
}
