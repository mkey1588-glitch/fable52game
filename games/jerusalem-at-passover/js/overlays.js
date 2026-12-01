// Optional lines and outlined areas from overlays.json: the reconstructed routes of the week,
// other reconstructions, later works and traditional routes, drawn on the ground. All are off
// to begin with.
//   [{ "id", "label", "xy": [[x, y], ...], "closed": bool, "description",
//      "hint": "route" | "alternative" | "later" | "traditional", "evidence", "existed",
//      "default_visible": false }]                                   (project coordinates)
// Optional keys also read: "label_short" (the name shown in the view).
// Each overlay is a glowing line draped over the terrain (an outlined, lightly washed area when
// closed) whose name stands at its midpoint while it is switched on. The hint sets the colour.
import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { despike } from './surface.js';
import { cleanLabel, lineLabel, visitorText } from './text.js';
import { $, DEG, Emitter, clamp, el } from './util.js';

/** What each hint means to a visitor, and the colour it is drawn in. */
export const HINTS = {
  route: { label: 'Route of the week', color: '#ffd76a', dashed: false, what: 'A way taken during the week, as the model reconstructs it. The places are known or inferred; the streets between them are a best estimate.' },
  alternative: { label: 'Alternative', color: '#ffb347', dashed: false, what: 'Another reconstruction, drawn for comparison with the one the model follows.' },
  later: { label: 'Later', color: '#a9c0d8', dashed: true, what: 'Not there in the early 30s CE: built or laid out afterwards.' },
  traditional: { label: 'Traditional', color: '#b893f5', dashed: false, what: 'Fixed by later tradition, not by first-century evidence.' },
};
export const HINT_ORDER = ['route', 'alternative', 'later', 'traditional'];

const STEP = 4;                  // m between draped points
const LIFT = 0.9;                // m the line floats above the ground, as the tour's route does
const FILL_LIFT = 0.55;          // m for the wash inside a closed overlay
const FILL_ALPHA = 0.22;         // by day, for a small area; less for a large one, and less in the dark
const FILL_MAX_NODES = 90000;
const DASH = 4;                  // m: dash and gap at the nearest scale; doubled with distance
const GAP = 2.6;
const DASH_PX = 15;              // the dash length aimed at on screen
const CASING = 0x120d08;
const CASING_OPACITY = 0.55;

const lower = (v) => (typeof v === 'string' ? v.trim().toLowerCase() : '');

function hintOf(raw) {
  const hint = lower(raw.hint);
  if (HINTS[hint]) return hint;
  // the exporter's own rule, for a file that leaves the hint out
  if (lower(raw.existed || raw.existed_spring_30CE) === 'no') return 'later';
  if (lower(raw.evidence) === 'traditional') return 'traditional';
  return 'alternative';
}

function pairs(list) {
  const out = [];
  for (const p of Array.isArray(list) ? list : []) {
    if (!Array.isArray(p) || p.length < 2 || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) continue;
    const last = out[out.length - 1];
    if (last && last[0] === p[0] && last[1] === p[1]) continue;
    out.push([p[0], p[1]]);
  }
  return out;
}

function polygonArea(poly) {
  let a = 0;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) a += poly[j][0] * poly[i][1] - poly[i][0] * poly[j][1];
  return a / 2;
}

function polygonCentroid(poly) {
  let a = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const f = poly[j][0] * poly[i][1] - poly[i][0] * poly[j][1];
    a += f;
    cx += (poly[j][0] + poly[i][0]) * f;
    cy += (poly[j][1] + poly[i][1]) * f;
  }
  if (Math.abs(a) < 1e-6) return poly[0].slice();
  return [cx / (3 * a), cy / (3 * a)];
}

/** Distance from (x, y) to the polygon's edge: positive inside, negative outside. */
function signedDistance(x, y, poly) {
  let best = Infinity;
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const ax = poly[j][0];
    const ay = poly[j][1];
    const bx = poly[i][0];
    const by = poly[i][1];
    const vx = bx - ax;
    const vy = by - ay;
    const t = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
    const d = Math.hypot(x - (ax + vx * t), y - (ay + vy * t));
    if (d < best) best = d;
    if ((ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  }
  return inside ? best : -best;
}

export class Overlays extends Emitter {
  constructor({ scene, heightmap, surface, list }) {
    super();
    this.hm = heightmap;
    this.surface = surface;
    this.group = new THREE.Group();
    this.group.name = 'overlays';
    scene.add(this.group);
    this.items = [];
    this.byId = new Map();
    this._w = 1;
    this._h = 1;
    this._layer = $('#labels');
    this._p = new THREE.Vector3();

    for (const raw of Array.isArray(list) ? list : []) {
      if (!raw || typeof raw !== 'object') continue;
      const xy = pairs(raw.xy);
      let closed = raw.closed === true;
      // a ring that repeats its first point is closed once, not twice
      if (closed && xy.length > 2 && xy[0][0] === xy[xy.length - 1][0] && xy[0][1] === xy[xy.length - 1][1]) xy.pop();
      if (closed && xy.length < 3) closed = false;
      if (xy.length < 2) continue;
      const id = String(raw.id || raw.label || `overlay_${this.items.length + 1}`);
      if (this.byId.has(id)) continue;
      const hint = hintOf(raw);
      const original = String(raw.label || raw.name || id.replace(/_/g, ' '));
      const item = {
        id, hint, closed, xy,
        label: cleanLabel(original),
        short: raw.label_short ? String(raw.label_short) : lineLabel(original),
        named: Boolean(raw.label_short),
        description: visitorText(raw.description),
        evidence: lower(raw.evidence),
        existed: lower(raw.existed || raw.existed_spring_30CE),
        color: new THREE.Color(HINTS[hint].color),
        dashed: HINTS[hint].dashed,
        wanted: raw.default_visible === true,
        visible: false,
        built: false,
        inside: true,              // false once draping finds that none of it lies on the model
        holder: null,
        fill: null,
        anchors: [],
        anchor: -1,
        near: [],                  // a few points along it, for judging how far away it is
        scale: 0,
        width: 120,
        measured: false,
        shown: false,
      };
      const base = { transparent: true, depthWrite: false, toneMapped: false, fog: false };
      const dash = item.dashed ? { dashed: true, dashSize: DASH, gapSize: GAP } : {};
      // The glow keeps the brighter of itself and what lies behind it. A fat line is drawn as
      // many short overlapping pieces; anything that adds up where they overlap turns into a
      // white band when seen from far off. This way the glow shows on dark ground and at night,
      // and by day the dark edge does the work.
      const glow = (width, strength) => new LineMaterial({ ...base, color: item.color.clone().multiplyScalar(strength), linewidth: width,
        blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
      item.casing = new LineMaterial({ ...base, color: CASING, linewidth: 7.5, opacity: CASING_OPACITY, ...dash });        // a dark edge, for pale ground in daylight
      item.materials = [
        glow(17, 0.2),
        glow(10.5, 0.42),
        item.casing,
        new LineMaterial({ ...base, color: item.color, linewidth: 2.5, opacity: 0.3, depthTest: false, ...dash }),     // the stretches behind buildings
        new LineMaterial({ ...base, color: item.color, linewidth: 4, opacity: 0.97, ...dash }),                        // the line itself
      ];
      item.node = el('div', { class: 'line-label', 'data-hint': hint, 'data-hidden': true, 'aria-hidden': 'true', style: `--line-colour:${HINTS[hint].color}` },
        el('i'), el('span', { text: item.short }));
      this._layer.append(item.node);
      this.items.push(item);
      this.byId.set(id, item);
    }
    // the routes of the week first, then the lines drawn for comparison, each kind in the file's order
    this.items.sort((a, b) => HINT_ORDER.indexOf(a.hint) - HINT_ORDER.indexOf(b.hint));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { for (const item of this.items) item.measured = false; });
  }

  get count() { return this.items.length; }
  get(id) { return this.byId.get(id) || null; }
  /** The overlays now drawn. */
  get shown() { return this.items.filter((item) => item.visible); }

  /**
   * Lets an overlay that has no short name of its own take one from elsewhere (the place of
   * the same id). `nameOf(id)` returns the name, or nothing.
   */
  adoptNames(nameOf) {
    for (const item of this.items) {
      const name = item.named ? null : nameOf(item.id);
      if (!name) continue;
      item.short = String(name);
      item.node.lastElementChild.textContent = item.short;
      item.measured = false;
    }
  }

  /** Switches on the overlays the data asks to start with (none, as a rule). */
  applyDefaults() {
    for (const item of this.items) if (item.wanted) this.setVisible(item.id, true);
  }

  setVisible(id, on) {
    const item = this.byId.get(id);
    if (!item || item.visible === Boolean(on)) return;
    item.visible = Boolean(on);
    if (item.visible && !item.built) this._build(item);
    if (item.holder) item.holder.visible = item.visible;
    if (!item.visible) this._show(item, false);
    item.scale = 0;
    this.emit('change', item);
  }

  /** The built model changed (a layer loaded or was switched): lay the lines over it again. */
  refresh() {
    for (const item of this.items) {
      if (item.visible) this._build(item); else item.built = false;
    }
  }

  setResolution(width, height) {
    this._w = width;
    this._h = height;
    for (const item of this.items) for (const m of item.materials) m.resolution.set(width, height);
  }

  // ------------------------------------------------------------------ geometry

  /** Height to lay a line at (project x, y): the ground, or a broad built surface over it. */
  _height(x, y) { return Math.max(this.hm.height(x, y), this.surface.routeHeight(x, -y)); }

  /** The outline resampled every few metres and draped; one run for each stretch on the model. */
  _drape(item) {
    const ring = item.closed ? [...item.xy, item.xy[0]] : item.xy;
    const runs = [];
    let run = [];
    const end = () => { if (run.length > 1) runs.push(run); run = []; };
    for (let i = 0; i < ring.length - 1; i++) {
      const [ax, ay] = ring[i];
      const [bx, by] = ring[i + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / STEP));
      for (let k = i === 0 ? 0 : 1; k <= n; k++) {
        const x = ax + ((bx - ax) * k) / n;
        const y = ay + ((by - ay) * k) / n;
        if (!this.hm.contains(x, -y)) { end(); continue; }
        run.push(new THREE.Vector3(x, this._height(x, y) + LIFT, -y));
      }
    }
    end();
    // soften the vertical profile so the line does not saw-tooth over rough ground
    for (const pts of runs) {
      despike(pts);
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 1; i < pts.length - 1; i++) pts[i].y = Math.max(pts[i].y, (pts[i - 1].y + pts[i].y * 2 + pts[i + 1].y) / 4);
      }
    }
    return runs;
  }

  /**
   * A faint wash over the inside of a closed overlay. Its vertices are the heightmap's own
   * nodes (subdivided for a small area), triangulated as the terrain is, so that it lies on
   * the ground everywhere; its edge is feathered over one grid step.
   */
  _fill(item) {
    const hm = this.hm;
    const poly = item.xy;
    const area = Math.abs(polygonArea(poly));
    if (area < 4) return null;
    const k = clamp(Math.round(hm.cell / clamp(Math.sqrt(area) / 50, 1.25, hm.cell)), 1, 8);
    const s = hm.cell / k;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const [x, y] of poly) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
    const i0 = Math.max(0, Math.floor((minX - hm.x0) / s) - 1);
    const i1 = Math.min((hm.nx - 1) * k, Math.ceil((maxX - hm.x0) / s) + 1);
    const j0 = Math.max(0, Math.floor((minY - hm.y0) / s) - 1);
    const j1 = Math.min((hm.ny - 1) * k, Math.ceil((maxY - hm.y0) / s) + 1);
    const nx = i1 - i0 + 1;
    const ny = j1 - j0 + 1;
    if (nx < 2 || ny < 2 || nx * ny > FILL_MAX_NODES) return null;
    const position = new Float32Array(nx * ny * 3);
    const color = new Float32Array(nx * ny * 4);
    const alpha = new Float32Array(nx * ny);
    const c = item.color;
    // a wash over a whole quarter must stay light: from full strength at 5 ha to under half at 50 ha
    const strength = FILL_ALPHA * clamp(1 - 0.55 * Math.log10(area / 5e4), 0.42, 1);
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const x = hm.x0 + (i0 + i) * s;
        const y = hm.y0 + (j0 + j) * s;
        const n = j * nx + i;
        const a = clamp(0.5 + signedDistance(x, y, poly) / s, 0, 1);
        alpha[n] = a;
        position[n * 3] = x;
        position[n * 3 + 1] = a > 0 ? this._height(x, y) + FILL_LIFT : 0;
        position[n * 3 + 2] = -y;
        color[n * 4] = c.r;
        color[n * 4 + 1] = c.g;
        color[n * 4 + 2] = c.b;
        color[n * 4 + 3] = a * strength;
      }
    }
    const index = [];
    for (let j = 0; j < ny - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const a = j * nx + i;
        const b = a + 1;
        const d = a + nx;
        const e = d + 1;
        if (!(alpha[a] > 0 && alpha[b] > 0 && alpha[d] > 0 && alpha[e] > 0)) continue;
        index.push(a, b, e, a, e, d);            // split south-west to north-east, like the terrain
      }
    }
    if (!index.length) return null;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(color, 4));
    geometry.setIndex(index);
    const material = new THREE.MeshBasicMaterial({
      vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.renderOrder = 11;
    mesh.raycast = () => {};
    return mesh;
  }

  _dispose(item) {
    if (!item.holder) return;
    this.group.remove(item.holder);
    for (const child of item.holder.children) {
      child.geometry.dispose();
      if (child.isMesh) child.material.dispose();
    }
    item.holder = null;
    item.fill = null;
  }

  _build(item) {
    this._dispose(item);
    item.built = true;
    item.anchors = [];
    item.anchor = -1;
    item.near = [];
    const runs = this._drape(item);
    item.inside = runs.length > 0;
    if (!runs.length) return;

    const positions = [];
    const cum = [];                 // [point, distance along the overlay] over all runs
    let total = 0;
    for (const run of runs) {
      for (let i = 0; i < run.length; i++) {
        if (i > 0) {
          const a = run[i - 1];
          const b = run[i];
          positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
          total += a.distanceTo(b);
        }
        cum.push([run[i], total]);
      }
    }
    const holder = new THREE.Group();
    holder.name = `overlay:${item.id}`;
    const geometry = new LineSegmentsGeometry();
    geometry.setPositions(positions);
    item.materials.forEach((material, i) => {
      const line = new LineSegments2(geometry, material);
      if (i === 0) line.computeLineDistances();
      line.frustumCulled = false;
      line.renderOrder = 12 + i;
      line.raycast = () => {};           // decoration: never a target for picking
      holder.add(line);
    });
    item.fill = item.closed ? this._fill(item) : null;
    if (item.fill) {
      item.fill.material.opacity = 1 - 0.6 * (1 - item.casing.opacity / CASING_OPACITY) / 0.9;
      holder.add(item.fill);
    }
    holder.visible = item.visible;
    this.group.add(holder);
    item.holder = holder;

    // where the name may stand: the midpoint first, then other points along the line
    const at = (fraction) => {
      const want = fraction * total;
      let i = 0;
      while (i < cum.length - 1 && cum[i][1] < want) i++;
      return cum[i][0].clone().setY(cum[i][0].y + 1.2);
    };
    if (item.closed) {
      const [cx, cy] = polygonCentroid(item.xy);
      if (this.hm.contains(cx, -cy) && signedDistance(cx, cy, item.xy) > 0) item.anchors.push(new THREE.Vector3(cx, this._height(cx, cy) + LIFT + 1.2, -cy));
      for (const f of [0.125, 0.625, 0.375, 0.875]) item.anchors.push(at(f));
    } else {
      for (const f of [0.5, 0.35, 0.65, 0.2, 0.8, 0.06, 0.94]) item.anchors.push(at(f));
    }
    for (let f = 0; f <= 1.0001; f += 0.125) item.near.push(at(Math.min(1, f)));
  }

  // ------------------------------------------------------------------ per frame

  /**
   * Keeps the dashes of a dashed line a readable length on screen whatever the distance: the
   * pattern doubles in steps, so that it does not crawl as the view moves in and out. `night`
   * (0 by day, 1 in the dark) fades the dark edge out, which would otherwise cut the glow off
   * from the line it belongs to.
   */
  update(camera, night = 0) {
    const dark = clamp(night, 0, 1);
    const edge = CASING_OPACITY * (1 - 0.9 * dark);
    for (const item of this.items) {
      if (!item.visible || Math.abs(item.casing.opacity - edge) < 0.004) continue;
      item.casing.opacity = edge;
      if (item.fill) item.fill.material.opacity = 1 - 0.6 * dark;
    }
    const perMetre = (2 * Math.tan((camera.fov * DEG) / 2)) / Math.max(1, this._h);     // metres a pixel covers, at one metre away
    for (const item of this.items) {
      if (!item.visible || !item.dashed || !item.near.length) continue;
      let d = Infinity;
      for (const p of item.near) d = Math.min(d, p.distanceTo(camera.position));
      const scale = 2 ** clamp(Math.round(Math.log2((DASH_PX * perMetre * d) / DASH)), -1, 6);
      if (scale === item.scale) continue;
      item.scale = scale;
      for (const m of item.materials) {
        if (!m.dashed) continue;
        m.dashSize = DASH * scale;
        m.gapSize = GAP * scale;
      }
    }
  }

  /**
   * Places the name of each overlay that is on, hanging just below a point of its line that is
   * in view (its midpoint for choice). `avoid` holds the screen rectangles of the panels, which
   * a name never goes under; `prefer` those of labels it should leave alone if it can (the
   * first-rank places), by moving along its line. Returns the rectangles the names take, so
   * that the other place labels keep clear of them.
   */
  updateLabels(camera, width, height, avoid = [], prefer = []) {
    const taken = [];
    const p = this._p;
    for (const item of this.items) {
      if (!item.visible || !item.anchors.length) { this._show(item, false); continue; }
      if (!item.measured) {
        const w = item.node.offsetWidth;          // nothing to measure while the label layer is hidden
        if (w) { item.width = w; item.measured = true; }
      }
      const half = item.width / 2 + 4;
      // the midpoint first, then the point in use, then the others
      const order = item.anchor > 0 ? [0, item.anchor] : [0];
      for (let k = 1; k < item.anchors.length; k++) if (k !== item.anchor) order.push(k);
      const spots = [];
      for (const k of order) {
        p.copy(item.anchors[k]).project(camera);
        if (p.z <= -1 || p.z >= 1) continue;
        const sx = (p.x * 0.5 + 0.5) * width;
        const sy = (-p.y * 0.5 + 0.5) * height;
        if (sx < half + 6 || sx > width - half - 6 || sy < 44 || sy > height - 40) continue;
        const r = { x0: sx - half, x1: sx + half, y0: sy + 3, y1: sy + 31, sx, sy, k };
        const clash = (list) => list.some((o) => r.x0 < o.x1 && r.x1 > o.x0 && r.y0 < o.y1 && r.y1 > o.y0);
        if (clash(avoid) || clash(taken)) continue;
        r.free = !clash(prefer);
        spots.push(r);
        if (r.free) break;
      }
      const rect = spots.find((r) => r.free) || spots[0];
      if (!rect) { this._show(item, false); continue; }
      item.anchor = rect.k;
      taken.push(rect);
      item.node.style.transform = `translate3d(${rect.sx.toFixed(1)}px, ${rect.sy.toFixed(1)}px, 0) translate(-50%, 7px)`;
      this._show(item, true);
    }
    return taken;
  }

  _show(item, on) {
    if (item.shown === on) return;
    item.shown = on;
    if (on) item.node.removeAttribute('data-hidden'); else item.node.setAttribute('data-hidden', '');
  }
}
