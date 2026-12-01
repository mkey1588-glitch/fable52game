// Interface chrome: toolbar and drawer panels, dialogs, the time bar, the layers list,
// settings, and the heads-up readout. Rendering and navigation live elsewhere; this module
// only turns user input into calls on them and reflects their state back.
import { renderAbout, renderHelp } from './about.js';
import { HINTS, HINT_ORDER } from './overlays.js';
import { settings } from './settings.js';
import { $, Emitter, el, formatHour, reducedMotion, titleCase } from './util.js';
import { layerTitle, planLayers } from './world.js';

const PANEL_TITLES = { tour: 'The Final Week', places: 'Places', layers: 'Layers' };
const CARDINALS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

function compact(n) {
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${Math.round(n / 1e3)}k`;
  return String(Math.round(n));
}

export class UI extends Emitter {
  constructor({ nav, atmosphere, world, instances, manifest, isFixture, layers, overlays }) {
    super();
    this.nav = nav;
    this.atmosphere = atmosphere;
    this.world = world;
    this.instances = instances;
    this.manifest = manifest;
    this.layerPlan = layers || planLayers(manifest.layers);     // the manifest's layers in display order
    this._ids = 0;
    this.overlays = overlays || null;
    this.panel = null;
    this.problems = [];              // things that failed to load, listed in the Layers panel
    this.stopLayers = new Set();     // layers and sets of objects that the tour stop on show has switched
    this._hud = { rose: $('#compass-rose'), heading: $('#hud-heading'), elev: $('#hud-elev'), up: $('#hud-up'), box: $('#hud') };

    this._bindToolbar();
    this._bindDialogs();
    this._buildTimeBar();
    this._bindSettings();
    this.buildLayers();
    this.buildOverlays();
    renderHelp($('#help-body'));
    // say so when what is on screen is not the finished reconstruction
    const partial = manifest.complete === false;
    if (isFixture || partial) {
      $('#fixture-note').textContent = isFixture
        ? 'Preview data: this is a schematic placeholder model, not the finished reconstruction.'
        : 'Work in progress: the terrain, the places and the tour are in place, but only part of the city has been built so far.';
      $('#fixture-note').hidden = false;
      const notice = $('#notice');
      notice.textContent = isFixture ? 'Preview data: schematic placeholder model' : 'Work in progress: only part of the city is built';
      notice.hidden = false;
    }
    nav.on('mode', (mode) => this._reflectMode(mode));
    this._reflectMode(nav.mode);
  }

  // ------------------------------------------------------------------ toolbar and drawer

  _bindToolbar() {
    for (const button of document.querySelectorAll('.modes button')) {
      button.addEventListener('click', () => this.emit('mode', button.dataset.mode));
    }
    for (const button of document.querySelectorAll('.tools button[data-panel]')) {
      button.addEventListener('click', () => this.togglePanel(button.dataset.panel));
    }
    $('#drawer-close').addEventListener('click', () => this.closePanel(true));
    $('#btn-settings').addEventListener('click', () => this.openDialog('settings'));
    $('#btn-help').addEventListener('click', () => this.openDialog('help'));
    $('#btn-about').addEventListener('click', () => this.openDialog('about'));
    // (the narrowest screens have no room for the Help button: Settings leads to it)
    $('#settings-help').addEventListener('click', () => { $('#settings').close(); this.openDialog('help'); });
  }

  togglePanel(name) {
    if (this.panel === name) this.closePanel(true); else this.openPanel(name);
  }

  openPanel(name) {
    if (!PANEL_TITLES[name]) return;
    this.panel = name;
    $('#drawer').hidden = false;
    $('#drawer-title').textContent = PANEL_TITLES[name];
    for (const section of document.querySelectorAll('#drawer .panel')) section.hidden = section.dataset.panel !== name;
    for (const button of document.querySelectorAll('.tools button[data-panel]')) button.setAttribute('aria-expanded', String(button.dataset.panel === name));
    document.body.classList.add('drawer-open');
    this.emit('panel', name);
  }

  closePanel(returnFocus = false) {
    if (!this.panel) return;
    const button = document.querySelector(`.tools button[data-panel="${this.panel}"]`);
    this.panel = null;
    $('#drawer').hidden = true;
    for (const b of document.querySelectorAll('.tools button[data-panel]')) b.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');
    if (returnFocus && button) button.focus({ preventScroll: true });
    this.emit('panel', null);
  }

  _reflectMode(mode) {
    for (const button of document.querySelectorAll('.modes button')) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  }


  // ------------------------------------------------------------------ dialogs

  _bindDialogs() {
    for (const dialog of document.querySelectorAll('dialog')) {
      for (const close of dialog.querySelectorAll('[data-close]')) close.addEventListener('click', () => dialog.close());
      dialog.addEventListener('click', (e) => { if (e.target === dialog && dialog.id !== 'opening') dialog.close(); });
      dialog.addEventListener('close', () => this.emit('dialog', null));
    }
    for (const link of document.querySelectorAll('.about-nav a')) {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.getElementById(link.getAttribute('href').slice(1));
        if (target) target.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' });
      });
    }
  }

  get dialogOpen() { return Boolean(document.querySelector('dialog[open]')); }

  openDialog(id) {
    const dialog = document.getElementById(id);
    if (!dialog || dialog.open) return;
    if (document.pointerLockElement) document.exitPointerLock();
    if (id === 'settings') this._refreshSettings();
    dialog.showModal();
    this.emit('dialog', id);
  }

  setAbout(anachronisms, isFixture) { renderAbout($('#about-body'), anachronisms, isFixture, this.manifest.complete === false); }

  /** Shows the opening card; resolves with 'tour', 'explore' or 'walk' (Esc means explore). */
  showOpening() {
    const dialog = $('#opening');
    document.body.classList.add('is-opening');
    return new Promise((resolve) => {
      let settled = false;
      const finish = (choice) => {
        if (settled) return;
        settled = true;
        document.body.classList.remove('is-opening');
        if (dialog.open) dialog.close();
        resolve(choice);
      };
      $('#open-tour').addEventListener('click', () => finish('tour'));
      $('#open-explore').addEventListener('click', () => finish('explore'));
      $('#open-walk').addEventListener('click', () => finish('walk'));
      $('#open-about').addEventListener('click', () => this.openDialog('about'));
      dialog.addEventListener('close', () => finish('explore'));
      dialog.showModal();
      $('#open-tour').focus({ preventScroll: true });
    });
  }

  // ------------------------------------------------------------------ time of day

  _buildTimeBar() {
    const slider = $('#time-slider');
    const box = $('#presets');
    this.presetButtons = new Map();
    for (const p of this.atmosphere.presetList) {
      const button = el('button', { type: 'button', 'aria-pressed': 'false', title: p.note || `${p.label}, about ${formatHour(p.time)}`, text: p.label,
        onclick: () => this.atmosphere.setPreset(p.name) });
      box.append(button);
      this.presetButtons.set(p.name, button);
    }
    slider.addEventListener('input', () => this.atmosphere.setTime(Number(slider.value)));
    // a click on the slider must not leave the arrow keys changing the time instead of moving
    slider.addEventListener('pointerup', () => slider.blur());
    this.atmosphere.on('time', () => this._reflectTime());
    this._reflectTime();
  }

  _reflectTime() {
    const a = this.atmosphere;
    const slider = $('#time-slider');
    // (a preset or a tour stop may name its own hour: the thumb stands at the hour shown, as
    // far as the slider reaches, so that the two do not disagree)
    const at = Math.min(Number(slider.max), Math.max(Number(slider.min), a.presetName ? a.clock : a.time));
    if (Math.abs(Number(slider.value) - at) > 0.026) slider.value = String(at);
    const text = formatHour(a.clock);          // a preset or a tour stop may name an hour the slider cannot reach
    $('#time-readout').textContent = text;
    $('#time-name').textContent = a.description;
    slider.setAttribute('aria-valuetext', `${text}, ${a.description}`);
    for (const [name, button] of this.presetButtons) button.setAttribute('aria-pressed', String(name === a.presetName));
    const note = $('#time-note');
    const caption = a.caption;
    if (note.textContent !== caption) note.textContent = caption;
    note.hidden = !caption;
  }

  // ------------------------------------------------------------------ layers

  /**
   * A switch with its name and, beneath, its optional line of description. The name alone
   * labels the switch for assistive technology; the description is attached as its description.
   */
  _switch(input, label, description, extra = null, tags = []) {
    const id = `sw-${++this._ids}`;
    input.setAttribute('aria-labelledby', `${id}-n`);
    if (description) input.setAttribute('aria-describedby', `${id}-d`);
    return el('label', { class: extra ? `check ${extra}` : 'check' }, input, this._layerText(label, description, id, tags));
  }

  /** A layer's name, then its tags (under the name, where they do not squeeze it), then its description. */
  _layerText(label, description, id = null, tags = []) {
    const shown = tags.filter(Boolean);
    return el('span', { class: 'layer-text' }, el('span', { class: 'layer-name', id: id ? `${id}-n` : null, text: label }),
      shown.length ? el('span', { class: 'layer-tags' }, shown) : null,
      description ? el('span', { class: 'layer-desc', id: id ? `${id}-d` : null, text: description }) : null);
  }

  /** Marks a switch that the tour stop on show is holding; the visitor's own choice comes back afterwards. */
  _stopTag(name) {
    return this.stopLayers.has(name) ? el('span', { class: 'tag stop', title: 'Switched by the tour stop on show. Your own choice comes back when the tour moves on.', text: 'this stop' }) : null;
  }

  _conjecturalTag(layer) {
    if (layer.conjectural) return el('span', { class: 'tag', text: 'conjectural' });
    return layer.hasConjectural ? el('span', { class: 'tag', title: 'Some of what is in this layer is a scholarly guess: "Show what is conjectural" tints it', text: 'partly conjectural' }) : null;
  }

  /** One model layer: a switch, or a note that it is still loading or failed. */
  _layerItem(meta, failed) {
    const layer = this.world.layers.get(meta.name);
    if (!layer) {
      return el('li', null, el('span', { class: 'check' }, this._layerText(meta.label, meta.description)),
        el('span', { class: failed.has(meta.name) ? 'failed' : 'tris', text: failed.has(meta.name) ? 'failed to load' : 'loading' }));
    }
    const box = el('input', { type: 'checkbox', checked: layer.visible, onchange: (e) => this.emit('layer', { name: layer.name, on: e.target.checked }) });
    return el('li', null, this._switch(box, layer.label, meta.description, null, [this._stopTag(layer.name), this._conjecturalTag(layer)]));
  }

  /** Layers that are alternatives to one another: one group of radio buttons, one of them on. */
  _variantItem(group, members, failed) {
    const id = `variant-${group.replace(/[^A-Za-z0-9_-]/g, '-')}`;
    const item = el('li', { class: 'variant', role: 'radiogroup', 'aria-labelledby': id },
      el('span', { class: 'variant-name', id }, titleCase(group), el('span', { class: 'variant-hint', text: 'one at a time' })));
    for (const meta of members) {
      const layer = this.world.layers.get(meta.name);
      const state = layer ? null : el('span', { class: failed.has(meta.name) ? 'failed' : 'tris', text: failed.has(meta.name) ? 'failed to load' : 'loading' });
      const radio = el('input', { type: 'radio', name: id, checked: Boolean(layer && layer.visible), disabled: !layer,
        onchange: (e) => { if (e.target.checked) this.emit('variant', { group, name: meta.name }); } });
      item.append(el('div', { class: 'variant-row' }, this._switch(radio, meta.label, meta.description, 'radio',
        [layer && layer.visible ? this._stopTag(meta.name) : null, layer ? this._conjecturalTag(layer) : null]), state));
    }
    return item;
  }

  buildLayers() {
    const list = $('#layer-list');
    // rebuilding the list must not move the panel under the pointer, nor take the keyboard's
    // place in it away
    const panel = list.closest('.panel');
    const scrolled = panel ? panel.scrollTop : 0;
    const active = document.activeElement;
    const lists = [list, $('#instance-list')];
    const held = active && active.tagName === 'INPUT' && lists.some((l) => l.contains(active))
      ? { type: active.type, key: active.type === 'radio' ? active.name : active.closest('li').textContent } : null;
    list.replaceChildren();
    const failed = new Set(this.failedLayers || []);
    const names = new Map();
    const groups = new Map();
    const descriptions = new Map();
    const done = new Set();
    for (const meta of this.layerPlan) {
      names.set(meta.name, meta.label);
      groups.set(meta.name, meta.group);
      if (!meta.file) { descriptions.set(meta.name, meta.description); continue; }
      if (done.has(meta.name)) continue;
      if (meta.group) {
        const members = this.layerPlan.filter((m) => m.file && m.group === meta.group);
        for (const m of members) done.add(m.name);
        list.append(this._variantItem(meta.group, members, failed));
      } else list.append(this._layerItem(meta, failed));
    }
    const ilist = $('#instance-list');
    ilist.replaceChildren();
    // What is scattered over the model is switched by kind: the people, the planting, the
    // tents and gear. (What a model layer scattered also goes with that layer, and needs no
    // switch of its own: thirteen of them, one for each layer, said nothing a visitor could use.)
    // A set of scattered objects that is a layer in its own right keeps its own switch.
    const kinds = this.instances ? [...this.instances.kinds.values()].filter((kind) => kind.count > 0) : [];
    const own = this.instances ? [...this.instances.layers.values()].filter((layer) => !this.world.layers.has(layer.name) && !this.layerPlan.some((m) => m.file && m.name === layer.name)) : [];
    $('#instance-heading').hidden = !kinds.length && !own.length;
    for (const kind of kinds) {
      const box = el('input', { type: 'checkbox', checked: kind.wanted, onchange: (e) => this.emit('kind', { name: kind.name, on: e.target.checked }) });
      ilist.append(el('li', null, this._switch(box, kind.label, kind.description), el('span', { class: 'tris', title: 'objects', text: compact(kind.count) })));
    }
    for (const layer of own) {
      const box = el('input', { type: 'checkbox', checked: layer.wanted !== false, disabled: Boolean(layer.suppressed),
        onchange: (e) => this.emit('instances', { name: layer.name, on: e.target.checked }) });
      ilist.append(el('li', { class: layer.suppressed ? 'off' : null },
        this._switch(box, names.get(layer.name) || layer.label, descriptions.get(layer.name), null, [this._stopTag(layer.name)]),
        el('span', { class: 'tris', title: 'objects', text: compact(layer.count) })));
    }
    const conj = $('#conjectural-toggle');
    conj.checked = this.world.tintOn;
    if (!this._conjBound) {
      this._conjBound = true;
      conj.addEventListener('change', () => this.emit('conjectural', conj.checked));
    }
    const problems = $('#layer-problems');
    problems.hidden = !this.problems.length;
    problems.replaceChildren(...(this.problems.length ? [el('b', { text: 'Not everything loaded.' }), el('ul', null, this.problems.map((t) => el('li', { text: t })))] : []));
    if (held) {
      const again = lists.flatMap((l) => [...l.querySelectorAll('input')]).find((input) => input.type === held.type
        && (held.type === 'radio' ? input.name === held.key && input.checked : input.closest('li').textContent === held.key));
      if (again) again.focus({ preventScroll: true });
    }
    if (panel && panel.scrollTop !== scrolled) panel.scrollTop = scrolled;
  }

  /**
   * The optional lines and outlined areas (the routes of the week, other reconstructions, later
   * works, traditional routes): one switch each, all off to begin with, the description as
   * secondary text.
   */
  buildOverlays() {
    const list = $('#overlay-list');
    const items = this.overlays ? this.overlays.items : [];
    $('#overlay-heading').hidden = !items.length;
    $('#overlay-note').hidden = !items.length;
    $('#overlay-legend').hidden = !items.length;
    list.replaceChildren();
    this._overlayBoxes = new Map();
    if (!items.length) return;
    const used = HINT_ORDER.filter((hint) => items.some((item) => item.hint === hint));
    $('#overlay-legend').replaceChildren(...used.map((hint) => el('span', { class: 'hint-key', title: HINTS[hint].what },
      el('i', { class: 'line-swatch', 'data-hint': hint, style: `--line-colour:${HINTS[hint].color}` }), HINTS[hint].label)));
    for (const item of items) {
      const box = el('input', { type: 'checkbox', checked: item.visible, onchange: (e) => this.overlays.setVisible(item.id, e.target.checked) });
      this._overlayBoxes.set(item.id, box);
      list.append(el('li', { class: 'overlay', 'data-on': item.visible ? '' : null },
        this._switch(box, item.label, item.description),
        el('i', { class: 'line-swatch', 'data-hint': item.hint, style: `--line-colour:${HINTS[item.hint].color}`, role: 'img',
          'aria-label': HINTS[item.hint].label, title: `${HINTS[item.hint].label}. ${HINTS[item.hint].what}` })));
    }
  }

  /** Brings the overlay switches into line after one was changed from elsewhere. */
  syncOverlays() {
    if (!this.overlays || !this._overlayBoxes) return;
    for (const item of this.overlays.items) {
      const box = this._overlayBoxes.get(item.id);
      if (!box) continue;
      box.checked = item.visible;
      const row = box.closest('li');
      if (item.visible) row.setAttribute('data-on', ''); else row.removeAttribute('data-on');
      // an overlay none of which lies on the modelled ground says so once it has been tried
      if (item.built && !item.inside && !row.querySelector('.failed')) row.append(el('span', { class: 'failed', text: 'beyond the model' }));
    }
  }

  // ------------------------------------------------------------------ settings

  _bindSettings() {
    for (const radio of document.querySelectorAll('input[name="quality"]')) radio.addEventListener('change', () => settings.set('quality', radio.value));
    for (const radio of document.querySelectorAll('input[name="density"]')) radio.addEventListener('change', () => settings.set('labelDensity', radio.value));
    const sens = $('#set-sensitivity');
    sens.addEventListener('input', () => { settings.set('sensitivity', Number(sens.value)); $('#set-sensitivity-out').textContent = `${Number(sens.value).toFixed(1)}×`; });
    $('#set-inverty').addEventListener('change', (e) => settings.set('invertY', e.target.checked));
    $('#set-ambient').addEventListener('change', (e) => settings.set('ambientMotion', e.target.checked));
  }

  _refreshSettings() {
    for (const radio of document.querySelectorAll('input[name="quality"]')) radio.checked = radio.value === settings.get('quality');
    for (const radio of document.querySelectorAll('input[name="density"]')) radio.checked = radio.value === settings.get('labelDensity');
    $('#set-sensitivity').value = String(settings.get('sensitivity'));
    $('#set-sensitivity-out').textContent = `${settings.get('sensitivity').toFixed(1)}×`;
    $('#set-inverty').checked = settings.get('invertY');
    $('#set-ambient').checked = settings.get('ambientMotion');
    this.emit('stats');
  }

  setStats(text) { $('#stats').textContent = text; }

  // ------------------------------------------------------------------ hint and readout

  setHint(text) {
    const node = $('#hint');
    if (!text) { node.hidden = true; return; }
    if (node.textContent !== text) node.textContent = text;
    node.hidden = false;
  }

  /** Compass, heading and elevation; the coordinates are in the readout's tooltip. */
  updateHud(camera, heightmap) {
    const hud = this._hud;
    const heading = this.nav.heading;
    hud.rose.style.transform = `rotate(${(-heading).toFixed(1)}deg)`;
    hud.heading.textContent = `${CARDINALS[Math.round(heading / 45) % 8]} ${Math.round(heading) % 360}°`;
    const p = camera.position;
    const ground = heightmap.at(p.x, p.z);
    const walking = this.nav.mode === 'walk';
    hud.elev.textContent = `${Math.round(walking ? this.nav.feet.y : p.y)} m`;
    hud.up.textContent = walking ? '' : `, ${Math.max(0, Math.round(p.y - ground))} m up`;
    const o = this.manifest.origin;
    hud.box.title = o && Number.isFinite(o.lat) && Number.isFinite(o.lon)
      ? `${(o.lat + (-p.z) / 110870).toFixed(4)}° N, ${(o.lon + p.x / 94633).toFixed(4)}° E. Elevation is in metres above sea level.`
      : `${Math.round(p.x)} m east, ${Math.round(-p.z)} m north of the origin`;
  }
}
