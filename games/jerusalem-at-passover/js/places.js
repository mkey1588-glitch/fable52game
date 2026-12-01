// Places from sites.json: labels in the view, the searchable list and the information card.
//   [{ "id", "label", "x", "y", "z", "kind", "confidence", "summary", "sources", "passion_relevance" }]
// Optional keys also read when present:
//   "listed"       true for a place chosen for visitors. When any entry has it, only listed places
//                  are in the list and have labels, ranked by "priority"; otherwise both are guessed.
//   "priority"     1 | 2 | 3 | null: a label of priority 1 may show at any distance, 2 across a
//                  district, 3 only from nearby
//   "evidence"     attested | textual | traditional | conjectural
//   "label_short"  the name used for the label in the view
//   "summary"      visitor-facing text (for a listed place it is shown as written)
//   "debate", "sources", "see" (ids of related places)
//   "build"        model | marker | overlay: how the place is shown
//   "phase"        the variant of the model a place belongs to, if any
//   "location_confidence", "reconstruction_confidence", "existed", "conjectural", "modelled"
import * as THREE from 'three';
import { settings } from './settings.js';
import { cleanLabel, curatedText, shortLabel, sourceList, visitorText } from './text.js';
import { $, Emitter, el, titleCase, toThree } from './util.js';

/** The four evidence classes, under the names a visitor reads. */
export const EVIDENCE = {
  attested: { label: 'Attested by remains', color: 'var(--attested)', what: 'Surviving remains fix its place, and its form is rebuilt from what was found.' },
  textual: { label: 'Reconstructed from texts', color: 'var(--reconstructed)', what: 'Known from ancient writers: its place and form are rebuilt from their descriptions, from parallels and from partial remains.' },
  traditional: { label: 'Traditional identification', color: 'var(--traditional)', what: 'Identified by later tradition; it cannot be confirmed from first-century evidence.' },
  conjectural: { label: 'Conjectural', color: 'var(--conjectural)', what: 'Its existence, position or form is a scholarly guess.' },
};
// names older data uses for the same classes
const EVIDENCE_ALIAS = { reconstructed: 'textual', text: 'textual', texts: 'textual', tradition: 'traditional', conjecture: 'conjectural' };

const level = (v) => (typeof v === 'string' ? v.trim().toLowerCase() : '');
const evidenceKey = (v) => { const k = level(v); return EVIDENCE[k] ? k : (EVIDENCE_ALIAS[k] || ''); };

// Places whose identification rests on tradition recorded from the fourth century onwards,
// however precisely the traditional spot itself can be pointed to.
const TRADITION_IDS = /^(?:tomb_of_jesus|rock_of_calvary|golgotha(?!_alt)|gethsemane|upper_room|bethany$|caiaphas_alt|palace_high_priest_alt)/;

/**
 * Maps the confidence fields of a site onto one of the four evidence levels. An explicit
 * "evidence" value wins; the rest is a stopgap for data that does not carry one.
 */
export function evidenceLevel(site) {
  for (const v of [site.evidence, site.evidence_level, site.confidence, site.status]) if (evidenceKey(v)) return evidenceKey(v);
  const loc = level(site.location_confidence) || level(site.confidence);
  const rec = level(site.reconstruction_confidence) || level(site.confidence);
  const label = `${site.label || ''} ${site.kind || ''}`;
  const told = `${site.passion_relevance || ''}`;
  if (TRADITION_IDS.test(String(site.id || '')) || /tradition/i.test(label) || /^\W*traditional (?:place|site|spot)\b/i.test(told)) return 'traditional';
  if (site.conjectural === true || level(site.existed || site.existed_spring_30CE) === 'uncertain') return 'conjectural';
  if (loc === 'low') return /tradition/i.test(`${site.summary || ''} ${site.debate || ''}`) ? 'traditional' : 'conjectural';
  if (loc === 'high' && rec === 'high') return 'attested';
  return 'textual';
}

// The landmarks a visitor looks for in the far view: [name shown, id pattern, label pattern].
// Used only when a data set has many sites and no explicit priorities.
const ANCHORS = [
  ['The Temple', /^(?:sanctuary|temple_sanctuary)$/, /^(?:the )?sanctuary\b|^herod'?s temple/],
  ['Antonia Fortress', /^antonia_fortress$/, /^antonia fortress/],
  ['Herod\'s Palace', /^herods?_palace(?:_platform|_praetorium)?$/, /^herod'?s palace/],
  ['Golgotha', /^golgotha_quarry$/, /^golgotha/],
  ['Gethsemane', /^gethsemane_garden$/, /^gethsemane/],
  ['Mount of Olives', /^(?:olivet_summit|olivet_ridge_crossing|mount_of_olives_ridge)$/, /^mount of olives/],
  ['Pool of Siloam', /^(?:pool_of_siloam|siloam_pool_lower)$/, /^pools? of siloam/],
  ['Pool of Bethesda', /^(?:pool_of_bethesda|bethesda_south_pool)$/, /^pools? of bethesda/],
  ['Upper City', /^district_upper_city$/, /^upper city\b/],
  ['Lower City', /^district_lower_city$/, /^lower city\b/],
  ['Bezetha', /^district_bezetha_inner$/, /^bezetha\b/],
  ['Kidron Valley', /^kidron_valley(?:_thalweg)?$/, /^kidron valley\b/],
  ['Hinnom Valley', /^hinnom_valley(?:_thalweg)?$/, /^hinnom valley\b/],
  ['Bethany', /^bethany$/, /^bethany\b/],
];
const MAJOR_KINDS = /building|gate|pool|tower|bridge|tomb|temple|palace|fortress|theatre|stairs/;
const MINOR = /alternative|rejected|\balt\b|route|representative/i;
// kinds that describe the ground or the modelling rather than a place a visitor would look for
const BACKGROUND_KINDS = /^(?:terrain|route|street|area|wall|other|vegetation)$/;

/** Label ranges (m) for priority 1, 2, 3, and the most labels shown at once. */
const DENSITY = {
  few: { range: [4500, 500, 140], walk: [400, 100, 60], max: 10 },
  normal: { range: [1e9, 1300, 360], walk: [600, 150, 150], max: 24 },
  all: { range: [1e9, 1e9, 1e9], walk: [1500, 500, 300], max: 90 },
};
/**
 * The same for data that says which places are listed and how much each matters: priority 1
 * may show at any distance, 2 across a district, 3 only from nearby, in the Overview and at
 * street level alike. (A label still has to be in sight and to find room.)
 */
const LISTED_DENSITY = {
  few: { range: [1e9, 700, 160], walk: [1e9, 220, 70], max: 10 },
  normal: { range: [1e9, 1300, 360], walk: [1e9, 400, 130], max: 24 },
  all: { range: [1e9, 1e9, 1e9], walk: [1e9, 1500, 400], max: 90 },
};
const OCCLUSION_EVERY = 12;      // frames between line-of-sight checks for one label
const FAR_OCCLUDED = 800;        // m: beyond this a label hidden by a hill is dropped in Overview
const SIGNPOST = 10;             // m above a place that must be in view for its label to show at street level
const SIGNPOST_MIN = 80;         // m: nearer than this a hidden place gets no signpost (it would hang over whatever hides it)
const LOW_VIEW = 45;             // m above whatever is underneath: below this the Overview's camera is among the buildings
const FOCUS_CLEAR = 220;         // m: nearer than this the place a tour stop shows is the picture itself and is not labelled
const SAME_PLACE = 30;           // m: a listed place this near the one a tour stop shows is the same spot under another name
const SURROUND_MIN = 45;         // m across: what is at least this wide can be stood in (a court, an enclosure, a district)
// kinds that are the ground a visitor stands on, not a thing to point at from within
const SURROUNDING_KINDS = /^(?:area|terrain|district|vegetation)$/;

const _p = new THREE.Vector3();
const _eye = new THREE.Vector3();

/**
 * What the evidence class says of one place. "Attested by remains" is about what was dug up,
 * not about what it is called: where the place's own name says that the identification is a
 * tradition or a probability, or the data that its position is poorly known, the card says
 * so instead of claiming that the remains fix the place.
 */
function evidenceWords(site) {
  const ev = EVIDENCE[site.evidence];
  if (site.evidence !== 'attested') return { label: ev.label, what: ev.what };
  const name = String(site.raw.label || '');
  if (/tradition/i.test(name)) return { label: 'Remains attested; identification traditional', what: 'Excavation fixes what stood here. That it is the place named rests on tradition.' };
  if (/probabl|possibl|perhaps/i.test(name)) return { label: 'Remains attested; identification probable', what: 'Excavation fixes what stood here. That it is the place named is probable, not certain.' };
  if (site.locationConfidence === 'low') return { label: ev.label, what: 'Remains or records attest it, but not exactly where it stood: the position shown is an estimate.' };
  return { label: ev.label, what: ev.what };
}

/** Matches `word` at the start of any word of a lower-case name. */
function wordStart(word) {
  const escaped = word.replace(/[^a-z0-9]/g, (c) => `\\${c}`);
  return new RegExp(`(?:^|[^a-z0-9])${escaped}`);
}

export class Places extends Emitter {
  constructor({ sites, heightmap, camera, nav, featured, collider }) {
    super();
    this.hm = heightmap;
    this.camera = camera;
    this.nav = nav;
    this.collider = collider || null;
    this.selected = null;
    this.focus = null;               // the tour's current place: always labelled, others thinned
    this.isBuilt = () => null;       // set by the viewer: does any loaded geometry carry this id?
    this.hiddenLayerOf = () => null; // set by the viewer: the switched-off layer a place's structure is in
    this.partLayersOf = () => [];    // set by the viewer: switched-off layers that hold part of a place that is otherwise on show
    this.overlayOf = () => null;     // set by the viewer: the optional line drawn for a place, if any
    this.reserved = [];              // screen rectangles taken by other labels in the view
    this.byId = new Map();
    this.sites = [];
    this.avoid = [];                 // screen rectangles covered by panels
    this.showAll = false;
    this._frame = 0;
    this._layer = $('#labels');

    const raws = (Array.isArray(sites) ? sites : []).filter((r) => r && Number.isFinite(r.x) && Number.isFinite(r.y));
    // Data that marks its places as listed has chosen them and ranked them; nothing is guessed.
    this.listedMode = raws.some((r) => r.listed === true);
    for (const raw of raws) {
      const listed = this.listedMode ? raw.listed === true : true;
      const given = Number.isFinite(raw.priority) ? Math.min(3, Math.max(1, Math.round(raw.priority))) : 0;
      const ground = heightmap.height(raw.x, raw.y);
      // The level the data gives is the place's own: the roof of what is built there, or a
      // level chosen by whoever placed it (the forecourt before a tomb door, not the hill over
      // the chamber). It is kept as given. Only data without levels is lifted onto the model.
      const levelled = Number.isFinite(raw.z);
      const z = levelled ? raw.z : ground + 6;
      const baseY = levelled ? z + 1.5 : Math.max(z, ground + 1.5);
      const original = String(raw.label || titleCase(raw.id));
      const full = cleanLabel(original);
      const site = {
        id: String(raw.id || raw.label),
        label: raw.label_short ? String(raw.label_short) : shortLabel(original),
        fullLabel: full,
        // the name in the list and at the head of the card: the short name the data gives, where
        // the full one is a catalogue entry (it then stands beneath as a subtitle)
        title: raw.label_short && full.length > 48 ? String(raw.label_short) : full,
        // (the data's own word for the kind, where it gives one: "Quarry", not the working "terrain")
        kind: raw.kind_label ? String(raw.kind_label) : raw.kind && !/^other$/i.test(raw.kind) ? titleCase(raw.kind) : '',
        rawKind: level(raw.kind),
        baseY,
        levelled,
        beyond: !heightmap.contains(raw.x, -raw.y),
        position: toThree(raw.x, raw.y, baseY, new THREE.Vector3()),
        ground: new THREE.Vector3(raw.x, ground, -raw.y),
        evidence: evidenceLevel(raw),
        locationConfidence: level(raw.location_confidence),
        reconstructionConfidence: level(raw.reconstruction_confidence),
        confidence: level(raw.confidence),
        existed: level(raw.existed || raw.existed_spring_30CE),
        // (with listed data a place without a rank is a minor one, and an unlisted one has no label)
        priority: this.listedMode ? (listed ? given || 3 : 3) : given,
        listed,
        build: level(raw.build),
        phase: level(raw.phase),
        hiddenBy: null,              // the switched-off layer that holds this place's structure
        partsOff: [],                // switched-off layers that hold a part of it
        revealed: new Set(),         // layers switched on from this place's card
        line: null,                  // the optional line that stands for this place, if it is one
        featured: Boolean(featured && featured.has(String(raw.id))),
        alias: null,
        raw,
        width: 120,
        occluded: false,
        shown: false,
      };
      this.sites.push(site);
      this.byId.set(site.id, site);
    }
    const nameOf = (id, full) => { const s = this.byId.get(id); return s ? (full ? s.fullLabel : s.label) : null; };
    for (const site of this.sites) {
      const relevance = visitorText(site.raw.passion_relevance, nameOf);
      // a listed place's summary was written for visitors and is shown whole; anything else is
      // research prose, with the notes to the modellers taken out
      site.summary = this.listedMode && site.listed ? curatedText(site.raw.summary) : visitorText(site.raw.summary, nameOf);
      site.relevance = /^\W*none\W*$/i.test(relevance) ? '' : relevance;
      site.debate = visitorText(site.raw.debate, nameOf);
      site.sources = sourceList(site.raw.sources);
    }
    this.flagsModelled = raws.some((r) => r.modelled === true);
    if (!this.listedMode) this._rank();
    this._merge();
    this.sites.sort((a, b) => (b.listed - a.listed) || a.priority - b.priority || a.label.localeCompare(b.label));
    this._buildLabels();
    this._buildList();
    this._bind();
  }

  /** Fills in priorities the data does not give. */
  _rank() {
    const open = this.sites.filter((s) => !s.priority);
    if (!open.length) return;
    if (this.sites.length <= 30) {            // a short list: everything with a story is a landmark
      for (const s of open) s.priority = s.relevance ? 1 : 2;
      return;
    }
    for (const s of open) {
      const minor = MINOR.test(`${s.id} ${s.fullLabel}`);
      const major = MAJOR_KINDS.test(s.rawKind);
      const background = BACKGROUND_KINDS.test(s.rawKind);
      if (s.featured && !background) s.priority = 2;
      else if (!minor && major && (s.raw.domain === 'passion' || s.relevance.length >= 110)) s.priority = 2;
      else s.priority = 3;
    }
    // one first-rank label for each landmark of the far view, under its plain name
    for (const [name, idPattern, labelPattern] of ANCHORS) {
      const matches = this.sites.filter((s) => idPattern.test(s.id) || labelPattern.test(s.fullLabel.toLowerCase()));
      if (!matches.length || matches.some((s) => s.priority === 1 && !open.includes(s))) continue;
      // the plainest entry wins: the named id, then not a rival or a part, then the shortest name
      const cost = (s) => (idPattern.test(s.id) ? 0 : 500) + (MINOR.test(`${s.id} ${s.fullLabel}`) ? 1000 : 0) + (s.featured ? -50 : 0) + s.fullLabel.length;
      matches.sort((a, b) => cost(a) - cost(b));
      matches[0].priority = 1;
      matches[0].label = name;
    }
  }

  /**
   * Several entries often describe one place (the pool, its floor level, its street). Those
   * that would show the same name within a short walk share a single label in the view.
   */
  _merge() {
    const groups = new Map();
    for (const s of this.sites) {
      // (the variants of one place keep a label each: only one of them is on show at a time)
      const key = `${s.label.toLowerCase()}|${s.phase}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(s);
    }
    for (const group of groups.values()) {
      if (group.length < 2) continue;
      group.sort((a, b) => (b.listed - a.listed) || a.priority - b.priority || (b.featured - a.featured) || a.fullLabel.length - b.fullLabel.length);
      const heads = [];
      for (const s of group) {
        const head = heads.find((h) => Math.hypot(h.ground.x - s.ground.x, h.ground.z - s.ground.z) < 150);
        if (head) s.alias = head; else heads.push(s);
      }
    }
  }

  /**
   * The ground each place's own geometry covers (a map of place id to a box), for the places
   * that are wide enough to be stood in: a low camera inside one is not shown its name.
   */
  setExtents(boxes) {
    for (const site of this.sites) {
      const b = boxes.get(site.id);
      site.extent = b && SURROUNDING_KINDS.test(site.rawKind) && Math.min(b.max.x - b.min.x, b.max.z - b.min.z) > SURROUND_MIN
        ? { x0: b.min.x, x1: b.max.x, z0: b.min.z, z1: b.max.z } : null;
      // how far a building's own walls stand from its middle: they do not hide it from itself
      // (the name of a fortress belongs on its face). Not so an enclosure or a district: what
      // hides its middle is a wall one is outside of.
      site.reach = b && !SURROUNDING_KINDS.test(site.rawKind) ? Math.min(60, Math.hypot(b.max.x - b.min.x, b.max.z - b.min.z) / 2) : 0;
      site.occludedStamp = undefined;
    }
  }

  /** Lifts each label onto the roof of whatever is built at its spot, once the model is loaded. */
  anchorTo(surface) {
    this.surface = surface;
    for (const site of this.sites) {
      const top = surface.topAt(site.ground.x, site.ground.z);
      site.position.y = site.levelled ? site.baseY : Math.max(site.baseY, Number.isFinite(top) ? top + 1.5 : -Infinity);
      site.occludedStamp = undefined;
    }
  }

  // ------------------------------------------------------------------ DOM

  _buildLabels() {
    for (const site of this.sites) {
      if (site.alias) continue;
      // (the pointer goes through a label to the view, which asks hitLabel() what was clicked:
      // a wheel or a drag that begins on a label must zoom and turn the view like any other)
      const node = el('button', { type: 'button', class: 'label', 'data-hidden': true, tabindex: '-1', style: `--dot:${EVIDENCE[site.evidence].color}`,
        'aria-label': site.existed === 'no' ? `${site.fullLabel}. Not there in the early 30s CE.` : `${site.fullLabel}. ${EVIDENCE[site.evidence].label}.`,
        onclick: () => this.select(site, { fly: true }) },
      el('span', { class: 'label-text', text: site.label }), el('span', { class: 'label-stem' }), el('span', { class: 'label-dot' }));
      this._layer.append(node);
      site.node = node;
      site.text = node.firstElementChild;
    }
    // widths are measured when a label is first placed; measure again once the fonts arrive
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { for (const s of this.sites) s.measured = false; });
  }

  /** Places a visitor is likely to look for. */
  _principal(site) {
    return this.listedMode ? site.listed : site.priority <= 2 || site.featured;
  }

  /**
   * Call when layers have been loaded or switched: a place whose structure is in a layer that
   * is switched off (the other variant of a street, say) gives up its label until it is back.
   */
  refreshLayers() {
    for (const site of this.sites) {
      site.line = this.overlayOf(site) || null;
      site.partsOff = this.partLayersOf(site) || [];
      const layer = this.hiddenLayerOf(site) || null;
      if (layer === site.hiddenBy) continue;
      site.hiddenBy = layer;
      site.occludedStamp = undefined;
    }
    if (this.selected) this._describe(this.selected);
  }

  /** Screen rectangles (in CSS pixels) of other labels in the view, which place labels keep clear of. */
  setReserved(rects) { this.reserved = rects || []; }

  /**
   * Where the first-rank labels now on screen stand (or would stand, above their places): other
   * labels in the view give these room if they can.
   */
  firstRankRects() {
    const out = [];
    for (const site of this.sites) {
      if (!site.shown || site.priority !== 1 || !this.listedMode) continue;
      const half = site.width / 2 + 4;
      out.push({ x0: site.sx - half, x1: site.sx + half, y0: site.sy - 50, y1: site.sy + 2 });
    }
    return out;
  }

  _buildList() {
    const list = $('#place-list');
    list.replaceChildren();
    for (const site of this.sites) {
      // (what was not yet there is listed as such: its evidence class describes the later work)
      const meta = [site.existed === 'no' ? 'Not there in the early 30s CE' : evidenceWords(site).label, site.kind].filter(Boolean).join(' · ');
      const button = el('button', { type: 'button', style: `--dot:${EVIDENCE[site.evidence].color}`, onclick: () => this.select(site, { fly: true }) },
        el('span', { class: 'dot' }), el('span', { class: 'name', text: site.title, title: site.title !== site.fullLabel ? site.fullLabel : null }), el('span', { class: 'meta', text: meta }));
      const item = el('li', null, button);
      list.append(item);
      site.listItem = item;
      site.listButton = button;
      site.nameKey = site.fullLabel.toLowerCase();
      site.labelKey = site.label.toLowerCase();
      site.haystack = `${site.fullLabel} ${site.label} ${site.kind} ${site.summary} ${site.relevance} ${EVIDENCE[site.evidence].label}`.toLowerCase();
      site.sortKey = site.title.toLowerCase();
    }
    this._filterList();
  }

  /** Applies the search box and the "show all" switch; the best matches come first. */
  _filterList() {
    const list = $('#place-list');
    const query = $('#place-search').value.trim().toLowerCase();
    const words = query.split(/\s+/).filter(Boolean);
    const principal = this.sites.filter((s) => this._principal(s)).length;
    // Data that lists its places has said which belong here: the rest (control points, stretches
    // of street, working entries) are never offered, by "show all" or by a search. Without such
    // data the lesser places are one click away.
    const hasMore = !this.listedMode && principal < this.sites.length;
    const scored = [];
    const starts = words.map(wordStart);
    for (const site of this.sites) {
      let score = -1;
      let weight = 0;
      const offered = !this.listedMode || site.listed || site === this.selected;
      if (!words.length) score = offered && (this.showAll || !hasMore || this._principal(site) || site === this.selected) ? 0 : -1;
      else {
        // a name that starts with the query, then words of the name, then the name, then the
        // text (where the word opens a word before where it is buried in one: "cross" finds
        // the crosses before "across")
        const inName = starts.every((re) => re.test(site.nameKey) || re.test(site.labelKey));
        if (site.nameKey.startsWith(query) || site.labelKey.startsWith(query)) score = 0;
        else if (inName) score = 1;
        else if (words.every((w) => site.nameKey.includes(w))) score = 2;
        else if (starts.every((re) => re.test(site.haystack))) { score = 3; weight = site.haystack.split(words[0]).length - 1; } else if (words.every((w) => site.haystack.includes(w))) score = 4;
        // A place the list leaves out is found by its name alone, and only if the tour stops
        // at it: the three crosses, the tribunal, the fig tree by the road.
        if (!offered && !(site.featured && score >= 0 && score <= 1)) score = -1;
      }
      site.listItem.hidden = score < 0;
      if (score >= 0) scored.push({ site, score, weight });
    }
    // (among equals, the places the tour stops at come first when something was asked for)
    const told = (site) => (words.length && site.featured ? 1 : 0);
    scored.sort((a, b) => a.score - b.score || told(b.site) - told(a.site) || (b.site.listed - a.site.listed) || b.weight - a.weight || a.site.priority - b.site.priority || a.site.sortKey.localeCompare(b.site.sortKey));
    for (const { site } of scored) list.append(site.listItem);
    $('#place-empty').hidden = scored.length > 0;
    const more = $('#place-more');
    more.hidden = !hasMore || words.length > 0;
    more.textContent = this.showAll ? `Show the ${principal} principal places` : `Show all ${this.sites.length} places`;
    more.setAttribute('aria-pressed', String(this.showAll));
  }

  _bind() {
    $('#place-search').addEventListener('input', () => this._filterList());
    $('#place-more').addEventListener('click', () => { this.showAll = !this.showAll; this._filterList(); });
    const toggle = $('#labels-toggle');
    toggle.checked = settings.get('labels');
    document.body.classList.toggle('labels-off', !toggle.checked);
    toggle.addEventListener('change', () => this.setLabelsVisible(toggle.checked));
    $('#info-close').addEventListener('click', () => this.select(null));
    $('#info-fly').addEventListener('click', () => { if (this.selected) this.emit('fly', this.selected); });
    $('#info-walk').addEventListener('click', () => { if (this.selected) this.emit('walk', this.selected); });
  }

  setLabelsVisible(on) {
    settings.set('labels', on);
    $('#labels-toggle').checked = on;
    document.body.classList.toggle('labels-off', !on);
  }

  /** The place the tour is showing: its label is forced and marked, the rest are thinned out. */
  setFocus(site) {
    const next = site ? (site.alias || site) : null;
    if (this.focus === next) return;
    if (this.focus && this.focus.node) this.focus.node.removeAttribute('data-focus');
    this.focus = next;
    if (next && next.node) next.node.setAttribute('data-focus', '');
  }

  /** Screen rectangles (in CSS pixels) that panels cover: no label is placed under them. */
  setAvoid(rects) { this.avoid = rects; }

  // ------------------------------------------------------------------ selection

  select(site, { fly = false } = {}) {
    if (typeof site === 'string') site = this.byId.get(site) || null;
    if (this.selected) {
      const node = (this.selected.alias || this.selected).node;
      if (node) node.removeAttribute('aria-current');
      this.selected.listButton.removeAttribute('aria-current');
    }
    const previous = this.selected;
    this.selected = site;
    // (a place outside the list was let into it while it was selected)
    if (previous && !previous.listed && previous !== site) this._filterList();
    const card = $('#infocard');
    document.body.classList.toggle('info-open', Boolean(site));
    if (!site) { card.hidden = true; this.emit('select', null); return; }
    const node = (site.alias || site).node;
    if (node) node.setAttribute('aria-current', 'true');
    site.listButton.setAttribute('aria-current', 'true');
    if (site.listItem.hidden) this._filterList();

    this._describe(site);
    card.hidden = false;
    $('#info-body-wrap').scrollTop = 0;
    this.emit('select', site);
    if (fly) this.emit('visit', site);
  }

  /** Fills the information card for a place. */
  _describe(site) {
    const ev = EVIDENCE[site.evidence];
    $('#info-kind').textContent = site.kind || 'Place';
    $('#info-title').textContent = site.title;
    $('#info-sub').textContent = site.title !== site.fullLabel ? site.fullLabel : '';
    $('#info-sub').hidden = site.title === site.fullLabel;
    const raw = [];
    if (site.locationConfidence) raw.push(`location ${site.locationConfidence}`);
    if (site.reconstructionConfidence) raw.push(`form ${site.reconstructionConfidence}`);
    if (!raw.length && site.confidence && !evidenceKey(site.confidence)) raw.push(site.confidence);
    const gone = site.existed === 'no';
    if (site.existed && site.existed !== 'yes' && !gone) raw.push(`existence ${site.existed === 'probably' ? 'probable' : site.existed}`);
    // How the place is shown. Data that says so ("build") is believed; otherwise "marker only"
    // is said only when the loaded geometry is tagged with place ids and none is this one.
    const overlay = site.line || this.overlayOf(site);
    const built = this.isBuilt(site.id);
    const markerOnly = site.build
      ? site.build === 'marker' && built !== true
      : built === false && site.raw.modelled !== true && !BACKGROUND_KINDS.test(site.rawKind);
    const notes = [];
    if (gone) notes.push('It is not part of the model.');
    // A place whose structure is in a layer that is off says so and offers to switch it on;
    // what was switched on from here can be switched off again from here.
    const nameOf = (layer) => layer.title || layer.label;
    const switches = [];
    const offer = (layer, on) => switches.push(el('button', { type: 'button', class: 'link', 'aria-pressed': String(!on),
      text: on ? `Show the layer “${nameOf(layer)}”` : `Hide the layer “${nameOf(layer)}” again`,
      onclick: () => { if (on) site.revealed.add(layer); else site.revealed.delete(layer); this.emit('layer', { site, layer, on }); } }));
    if (site.hiddenBy) {
      notes.push(`Its structure is in the layer “${nameOf(site.hiddenBy)}”, which ${site.hiddenBy.missing ? 'did not load' : 'is switched off'}.`);
      if (!site.hiddenBy.missing) offer(site.hiddenBy, true);
    } else if (overlay) notes.push('Shown as an optional line, not as a structure.');
    else if (markerOnly) notes.push(site.build ? 'Shown as a marker: no structure in the model stands for it.' : 'Shown as a marker: no structure in the model is tied to this entry.');
    for (const layer of site.partsOff) {
      notes.push(`Part of what stands here is in the layer “${nameOf(layer)}”, which is switched off.`);
      offer(layer, true);
    }
    for (const layer of site.revealed) {
      if (layer.visible && !layer.variantGroup) offer(layer, false); else site.revealed.delete(layer);
    }
    const evidence = $('#info-evidence');
    evidence.style.setProperty('--dot', ev.color);
    const words = gone ? { label: 'Not there in the early 30s CE', what: `Listed for comparison. As a later work: ${ev.label.toLowerCase()}.` } : evidenceWords(site);
    evidence.replaceChildren(...[
      el('span', { class: 'level', text: words.label }),
      el('span', { class: 'what', text: words.what }),
      raw.length ? el('span', { class: 'raw', text: `${site.evidence === 'traditional' ? 'Confidence in the traditional spot' : 'Confidence'}: ${raw.join(', ')}` }) : null,
      ...notes.map((text) => el('span', { class: 'raw', text })),
      ...switches,
      overlay ? el('button', { type: 'button', class: 'link', 'aria-pressed': String(overlay.visible), text: overlay.visible ? 'Hide its line in the view' : 'Show its line in the view',
        onclick: () => this.emit('overlay', { site, overlay }) }) : null,
    ].filter(Boolean));
    const body = $('#info-body');
    body.replaceChildren();
    // a listed place's summary is its description; research notes are headed as what they are
    if (site.summary) body.append(...(this.listedMode && site.listed ? [] : [el('h3', { text: 'As reconstructed' })]), el('p', { class: this.listedMode && site.listed ? 'summary' : null, text: site.summary }));
    if (site.relevance) body.append(el('h3', { text: 'In the final week' }), el('p', { text: site.relevance }));
    if (site.debate) body.append(el('h3', { text: 'What is debated' }), el('p', { text: site.debate }));
    const related = (Array.isArray(site.raw.see) ? site.raw.see : []).map((id) => this.byId.get(String(id))).filter((other) => other && other !== site && this._principal(other));
    if (related.length) {
      body.append(el('h3', { text: 'See also' }), el('p', { class: 'see' }, related.slice(0, 8).flatMap((other, i) => [i ? ' · ' : null,
        el('button', { type: 'button', class: 'link', text: other.label, onclick: () => this.select(other, { fly: true }) })])));
    }
    if (site.sources.length) {
      body.append(el('h3', { text: 'Sources' }), el('ul', null, site.sources.map((s) => el('li', null,
        s.href && !s.host ? el('a', { href: s.href, target: '_blank', rel: 'noopener noreferrer', text: s.text }) : s.text,
        s.href && s.host ? [' (', el('a', { href: s.href, target: '_blank', rel: 'noopener noreferrer', text: s.host }), ')'] : null))));
    }
    if (!site.summary && !site.relevance && !site.debate) body.append(el('p', { text: 'No description is recorded for this place.' }));
  }

  // ------------------------------------------------------------------ per-frame

  /**
   * Positions and declutters the labels. Call when the camera has moved, with `moving` true
   * while it is still on the move. Returns true while some label's line of sight is still to
   * be settled (the caller then looks again shortly): what is in sight changes with every
   * step, and a label that was in plain view a moment ago must not be left lying across the
   * wall the visitor has just walked behind.
   */
  update(width, height, moving = false) {
    if (!settings.get('labels')) return false;
    this._frame++;
    // lines of sight looked at again because the camera has moved on: a few at a time while it
    // moves, all of them once it has stopped
    let budget = moving ? 4 : 60;
    let unsettled = false;
    // Once the camera has come to rest, the collision trees its lines of sight still lack are
    // built on the spot, for a share of the time between looks (at least a frame's worth).
    const now = performance.now();
    const gap = Math.min(300, now - (this._lookStamp || now));
    this._lookStamp = now;
    const build = moving ? null : { until: now + Math.max(14, gap * 0.45), more: false };
    const cam = this.camera;
    const table = this.listedMode ? LISTED_DENSITY : DENSITY;
    const density = table[settings.get('labelDensity')] || table.normal;
    const street = this.nav.mode !== 'orbit';
    const range = street ? density.walk : density.range;
    // An Overview camera that has come down among the buildings (a tour stop at the foot of a
    // wall) sees as a walker does: what stands behind a building has no label drawn across it.
    const p = cam.position;
    const under = Math.max(this.hm.at(p.x, p.z), this.surface ? this.surface.topAt(p.x, p.z) : -Infinity);
    const among = street || p.y - under < LOW_VIEW;
    const selected = this.selected ? (this.selected.alias || this.selected) : null;
    const focus = this.focus;
    _eye.copy(cam.position);
    // (the place a tour stop shows, seen from near by: see below)
    const focusNear = Boolean(focus) && (among || focus.position.distanceTo(_eye) < FOCUS_CLEAR);

    const candidates = [];
    for (const site of this.sites) {
      if (!site.node) continue;
      const chosen = site === selected;
      const forced = chosen || site === focus;
      // an unlisted place has no label of its own; nor has one whose structure is switched off,
      // nor one that is a line (the line carries its own name while it is switched on)
      if (!forced && (!site.listed || site.hiddenBy || site.line)) { this._show(site, false); continue; }
      const dist = site.position.distanceTo(_eye);
      if (!forced && (dist > range[site.priority - 1] || (focus && site.priority > 1))) { this._show(site, false); continue; }
      // The place a tour stop shows is named on the caption card. Seen from near by it is the
      // picture itself, and a label on it would cover what the visitor has been brought to
      // see (the crosses, the fire in the courtyard): it has none. From far off the label
      // says where in the prospect the place lies.
      // (nor has another entry for the same spot: the stairs, where the stop is the entry by them)
      if (focusNear && !chosen && (site === focus || Math.hypot(site.position.x - focus.position.x, site.position.z - focus.position.z) < SAME_PLACE)) { this._show(site, false); continue; }
      // A place beyond the edge of the model has nothing to stand on: seen from the ground its
      // label would hang over an empty hill.
      if (among && !chosen && site.beyond) { this._show(site, false); continue; }
      // A low camera inside a district or an enclosure is not shown that district's name
      // hanging in the middle of it.
      const ext = site.extent;
      if (!chosen && among && ext && _eye.x > ext.x0 && _eye.x < ext.x1 && _eye.z > ext.z0 && _eye.z < ext.z1) { this._show(site, false); continue; }
      // (a place hidden behind a building is named from the air above it: see `lift` below)
      _p.copy(site.position);
      _p.y += site.lift || 0;
      _p.project(cam);
      site.sx = (_p.x * 0.5 + 0.5) * width;
      site.sy = (-_p.y * 0.5 + 0.5) * height;
      site.dist = dist;
      const onScreen = _p.z > -1 && _p.z < 1 && site.sx > 10 && site.sx < width - 10 && site.sy > 40 && site.sy < height + 30;
      if (!onScreen) { this._show(site, false); continue; }
      let due = site.occludedStamp === undefined || this._frame - site.occludedStamp >= OCCLUSION_EVERY;
      if (!due && among && site.seenFrom && Math.abs(site.seenFrom.x - _eye.x) + Math.abs(site.seenFrom.y - _eye.y) + Math.abs(site.seenFrom.z - _eye.z) > 1.5) {
        if (budget > 0) { budget--; due = true; } else unsettled = true;
      }
      if (due) {
        site.occluded = !this.hm.lineOfSight(_eye, site.position, -1.5);
        site.pending = false;
        if (!site.seenFrom) site.seenFrom = new THREE.Vector3();
        site.seenFrom.copy(_eye);
        // Among the buildings no label is drawn across a wall. A place in plain sight is
        // labelled where it stands. One that is hidden behind a building is labelled only if
        // it is some way off and the air above it can be seen, and then from up there: a
        // signpost over the roofs that says "beyond this", not a name written on the wall in
        // front of it. Until the walls on the line have been examined (their collision trees
        // are built in idle time) the place counts as hidden.
        // (not asked of a place the visitor is standing at: its own walls would always be in the way)
        const here = Math.hypot(site.position.x - _eye.x, site.position.z - _eye.z) < 30;
        let lift = 0;
        if (!site.occluded && among && !here && this.collider && (dist < 900 || this.listedMode)) {
          const near = Math.max(6, dist * 0.05, (site.reach || 0) * 1.1);
          const state = this.collider.viewState(_eye, site.position, near, 250, build);
          if (state < 0) { site.occluded = true; site.pending = true; } else if (state > 0) {
            lift = SIGNPOST;
            if (dist < SIGNPOST_MIN) site.occluded = true;
            else {
              _p.copy(site.position).setY(site.position.y + SIGNPOST);
              const above = this.collider.viewState(_eye, _p, near, 250, build);
              if (above !== 0) { site.occluded = true; site.pending = above < 0; }
            }
            if (site.occluded) lift = 0;
          }
        }
        if (lift !== (site.lift || 0)) {
          site.lift = lift;
          _p.copy(site.position).setY(site.position.y + lift).project(cam);
          site.sx = (_p.x * 0.5 + 0.5) * width;
          site.sy = (-_p.y * 0.5 + 0.5) * height;
        }
        // (an answer still owed is asked for again at the next look, not twelve looks later;
        // so is one given while a wall far off on the line had still to be examined)
        const owed = site.pending || Boolean(build && build.more);
        if (build) build.more = false;
        site.occludedStamp = owed ? this._frame - OCCLUSION_EVERY + 1 : this._frame;
        if (owed) unsettled = true;
      }
      // hidden by a wall at street level, or by a hill a long way off: not shown at all
      if (site.occluded && !chosen && (among || dist > FAR_OCCLUDED)) { this._show(site, false); continue; }
      candidates.push(site);
    }
    const rank = (s) => (s === selected ? 0 : s === focus ? 1 : 2);
    candidates.sort((a, b) => rank(a) - rank(b) || a.priority - b.priority || a.occluded - b.occluded || a.dist - b.dist);
    const placed = [];
    for (const site of candidates) {
      const chosen = site === selected;
      const forced = chosen || site === focus;
      if (!site.measured) {                 // labels cannot be measured while the layer is hidden
        const w = site.node.offsetWidth;
        if (w) { site.width = w; site.measured = true; }
      }
      const mid = Math.min(width - site.width / 2 - 6, Math.max(site.width / 2 + 6, site.sx));
      let x0 = mid - site.width / 2 - 4;
      let x1 = mid + site.width / 2 + 4;
      let y0 = site.sy - 50;
      let y1 = site.sy + 2;
      let slide = 0;
      const hit = (r) => x0 < r.x1 && x1 > r.x0 && y0 < r.y1 && y1 > r.y0;
      const covered = () => this.avoid.some(hit) || this.reserved.some(hit);
      let clash = placed.length >= density.max && !forced;
      let below = false;
      if (!clash && covered()) {
        clash = true;
        // The place the visitor chose hangs its label below if there is no room above; so does
        // a first-rank one seen from the air, rather than give way to the name of a line that
        // is switched on. Among the buildings, and for the place a tour stop shows, a label
        // below its point would lie across the very thing it names: it is left out.
        if (chosen || (this.listedMode && site.priority === 1 && !among && site !== focus)) {
          y0 = site.sy - 2;
          y1 = site.sy + 50;
          below = !covered();
          clash = !below;
        }
        // The place the visitor chose is always named: if a panel is in the way above and
        // below, the name slides sideways clear of it (its dot stays on the place).
        if (clash && chosen) {
          y0 = site.sy - 50;
          y1 = site.sy + 2;
          const blocks = [...this.avoid, ...this.reserved].filter(hit);
          const left = Math.min(...blocks.map((r) => r.x0)) - x1 - 2;
          const right = Math.max(...blocks.map((r) => r.x1)) - x0 + 2;
          for (const move of Math.abs(left) <= right ? [left, right] : [right, left]) {
            if (Math.abs(move) > site.width + 40 || x0 + move < 4 || x1 + move > width - 4) continue;
            x0 += move;
            x1 += move;
            if (!covered()) { slide = move; clash = false; break; }
            x0 -= move;
            x1 -= move;
          }
        }
      }
      if (!clash && !forced) for (const r of placed) if (x0 < r.x1 && x1 > r.x0 && y0 < r.y1 && y1 > r.y0) { clash = true; break; }
      if (clash) { this._show(site, false); continue; }
      placed.push({ x0, x1, y0, y1 });
      // near a screen edge, slide the text inwards so it stays readable; the dot stays on the place
      const half = site.width / 2 + 6;
      const shift = (half * 2 < width ? Math.min(width - half, Math.max(half, site.sx)) - site.sx : 0) + slide;
      if (shift !== site.shift) { site.shift = shift; site.text.style.transform = shift ? `translateX(${shift.toFixed(1)}px)` : ''; }
      site.node.style.transform = below
        ? `translate3d(${site.sx.toFixed(1)}px, ${site.sy.toFixed(1)}px, 0) translate(-50%, 0) translateY(-3px)`
        : `translate3d(${site.sx.toFixed(1)}px, ${site.sy.toFixed(1)}px, 0) translate(-50%, -100%) translateY(3px)`;
      if (below !== Boolean(site.below)) { site.below = below; if (below) site.node.setAttribute('data-below', ''); else site.node.removeAttribute('data-below'); }
      site.node.style.zIndex = String(forced ? 1001 : 1000 - Math.min(999, Math.round(site.dist / 10)));
      if (site.occluded) site.node.setAttribute('data-occluded', ''); else site.node.removeAttribute('data-occluded');
      // where the label can be clicked: the name, and the stem and dot under (or over) it
      site.box = { x0: site.sx + shift - site.width / 2, x1: site.sx + shift + site.width / 2, y0: below ? site.sy - 5 : site.sy - 50, y1: below ? site.sy + 50 : site.sy + 5 };
      this._show(site, true);
    }
    // (not for ever: a line of sight that will not settle is let be after a few seconds)
    if (!unsettled) this._unsettledSince = 0; else if (!this._unsettledSince) this._unsettledSince = now;
    return unsettled && now - this._unsettledSince < 8000;
  }

  /** The place whose label is drawn at a point of the view (client pixels), or null. */
  hitLabel(x, y) {
    if (!settings.get('labels')) return null;
    let best = null;
    for (const site of this.sites) {
      if (!site.shown || !site.box) continue;
      const b = site.box;
      if (x < b.x0 || x > b.x1 || y < b.y0 || y > b.y1) continue;
      // (the name itself wins over the stem of a label that overlaps it)
      const onName = site.below ? y > b.y1 - 26 : y < b.y0 + 26;
      const dx = Math.abs(x - site.sx);
      if (!onName && dx > 12) continue;
      if (!best || onName > best.onName || (onName === best.onName && site.dist < best.site.dist)) best = { site, onName };
    }
    return best ? best.site : null;
  }

  /** Marks the label under the pointer (or none), as a hover would. */
  setHover(site) {
    const next = site ? (site.alias || site) : null;
    if (this._hover === next) return;
    if (this._hover && this._hover.node) this._hover.node.removeAttribute('data-hover');
    this._hover = next;
    if (next && next.node) next.node.setAttribute('data-hover', '');
  }

  _show(site, on) {
    if (site.shown === on) return;
    site.shown = on;
    if (on) site.node.removeAttribute('data-hidden');
    else { site.node.setAttribute('data-hidden', ''); site.node.removeAttribute('data-occluded'); }
  }
}
