// Minimap: a north-up hillshaded plan drawn from the heightmap. Over the hillshade: what is
// built (a pale tint where roofs and platforms stand), water, the named streets and roads
// (faint), the walls of enclosures and the city walls (dark); then the lines that are switched
// on, the tour's route while a stop is on show, the listed places, and the camera. Click to go.
//
// The map shows what is there, not how it is known: what is conjectural is drawn like the rest
// unless the visitor has asked for the conjectural tint, which then marks it here too.
import { CLASS, MARK } from './surface.js';
import { settings } from './settings.js';
import { $, DEG, clamp } from './util.js';

const BUILT = [228, 216, 190];
const CONJECTURAL = [176, 146, 232];
const WATER = [84, 148, 172];
const STREET_PALE = [236, 226, 200];     // a road across open country
const STREET_DARK = [128, 110, 84];      // a street between roofs
const WALL = [40, 31, 24];
const MIN_ROOF = 2.0;            // metres above the ground before something counts as built: field walls, kerbs and beds do not

export class Minimap {
  constructor({ heightmap, surface, places, nav, overlays = null }) {
    this.hm = heightmap;
    this.surface = surface;
    this.places = places;
    this.overlays = overlays;        // optional lines: those switched on are drawn on the map too
    this.nav = nav;
    this.root = $('#minimap');
    this.canvas = $('#minimap-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.base = document.createElement('canvas');
    this.route = null;
    this.altRoute = null;
    this.tint = false;               // mark what is conjectural (follows the Layers panel's switch)
    this._baseVersion = -1;
    this._size = '';
    this.dirty = true;
    this._stamp = 0;                 // when the overlay was last drawn
    this._trail = 0;                 // timer for the draw that follows a skipped one
    this._routePx = null;            // the route in map pixels, kept between draws
    this._colours = null;            // evidence colours, read from the style sheet once

    this.canvas.addEventListener('click', (e) => {
      const r = this.canvas.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * this.w;
      const py = ((e.clientY - r.top) / r.height) * this.h;
      const x = this.hm.x0 + (px - this.ox) / this.scale;
      const y = this.hm.y1 - (py - this.oy) / this.scale;
      if (x < this.hm.x0 || x > this.hm.x1 || y < this.hm.y0 || y > this.hm.y1) return;
      this.onGo(x, y);
    });
    const toggle = $('#minimap-toggle');
    const apply = (collapsed) => {
      this.root.classList.toggle('collapsed', collapsed);
      document.body.classList.toggle('map-collapsed', collapsed);
      toggle.setAttribute('aria-expanded', String(!collapsed));
      toggle.setAttribute('aria-label', collapsed ? 'Show map' : 'Hide map');
      this.dirty = true;
    };
    apply(settings.get('mapCollapsed'));
    toggle.addEventListener('click', () => {
      const next = !this.root.classList.contains('collapsed');
      settings.set('mapCollapsed', next);
      apply(next);
    });
    this.onGo = () => {};
  }

  /** The tour's route and, if there is one, its alternative (drawn dashed). */
  setRoute(points, alternative = null) { this.route = points; this.altRoute = alternative; this._routePx = null; this.dirty = true; }

  /** Marks what is conjectural on the map, as the view does while its tint is on. */
  setTint(on) {
    if (this.tint === Boolean(on)) return;
    this.tint = Boolean(on);
    this._baseVersion = -1;
    this.dirty = true;
  }

  _layout() {
    const cssW = this.canvas.clientWidth;
    const cssH = this.canvas.clientHeight;
    if (!cssW || !cssH) return false;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const key = `${cssW}x${cssH}@${dpr}`;
    if (key !== this._size) {
      this._size = key;
      this.w = Math.round(cssW * dpr);
      this.h = Math.round(cssH * dpr);
      this.canvas.width = this.w;
      this.canvas.height = this.h;
      this.dpr = dpr;
      const ex = this.hm.x1 - this.hm.x0;
      const ey = this.hm.y1 - this.hm.y0;
      this.scale = Math.min(this.w / ex, this.h / ey);
      this.ox = (this.w - ex * this.scale) / 2;
      this.oy = (this.h - ey * this.scale) / 2;
      this._baseVersion = -1;
      this._routePx = null;
    }
    return true;
  }

  /** Hillshade, tint and footprints: redrawn only when the size or the model changes. */
  _renderBase() {
    const { w, h, hm, surface, scale, ox, oy } = this;
    this.base.width = w;
    this.base.height = h;
    const g = this.base.getContext('2d');
    const img = g.createImageData(w, h);
    const d = img.data;
    const step = Math.max(hm.cell, 1 / scale);
    const span = Math.max(1, hm.max - hm.min);
    // light from the north-west, as on a printed map
    const lx = -0.5, ly = 0.5, lz = 0.707;
    const sub = Math.max(1, Math.min(4, Math.round(1 / (scale * surface.cell))));
    for (let py = 0; py < h; py++) {
      for (let px = 0; px < w; px++) {
        const x = hm.x0 + (px + 0.5 - ox) / scale;
        const y = hm.y1 - (py + 0.5 - oy) / scale;
        const i = (py * w + px) * 4;
        if (x < hm.x0 || x > hm.x1 || y < hm.y0 || y > hm.y1) { d[i + 3] = 0; continue; }
        const z = hm.height(x, y);
        const dzdx = (hm.height(x + step, y) - hm.height(x - step, y)) / (2 * step);
        const dzdy = (hm.height(x, y + step) - hm.height(x, y - step)) / (2 * step);
        const inv = 1 / Math.hypot(dzdx * 1.6, dzdy * 1.6, 1);
        const shade = clamp(0.38 + 0.78 * ((-dzdx * 1.6 * lx - dzdy * 1.6 * ly + lz) * inv), 0.25, 1.15);
        const t = (z - hm.min) / span;
        let r = (112 + 88 * t) * shade;
        let gg = (104 + 80 * t) * shade;
        let b = (80 + 62 * t) * shade;
        // what share of the surface cells under this pixel is built, water, street or wall
        let cells = 0, built = 0, guess = 0, water = 0, street = 0, wall = 0, enclosure = 0;
        const u0 = Math.round((x - surface.x0) / surface.cell);
        const v0 = Math.round((y - surface.y0) / surface.cell);
        const half = sub >> 1;
        for (let dv = -half; dv <= half; dv++) {
          for (let du = -half; du <= half; du++) {
            const u = u0 + du;
            const v = v0 + dv;
            if (u < 0 || v < 0 || u >= surface.nx || v >= surface.ny) continue;
            cells++;
            const at = v * surface.nx + u;
            const c = surface.cls[at];
            if (c === CLASS.water) water++;
            else if ((c === CLASS.structure || c === CLASS.conjectural)
              && surface.top[at] - hm.height(surface.x0 + u * surface.cell, surface.y0 + v * surface.cell) > MIN_ROOF) {
              built++;
              if (c === CLASS.conjectural) guess++;
            }
            const m = surface.mark[at];
            if (m) {
              if (m & MARK.street) street++;
              if (m & MARK.wall) wall++;
              if (m & MARK.enclosure) enclosure++;
            }
          }
        }
        const mix = (col, k, s = 1) => {
          r = r * (1 - k) + col[0] * s * k;
          gg = gg * (1 - k) + col[1] * s * k;
          b = b * (1 - k) + col[2] * s * k;
        };
        if (cells) {
          const lit = 0.74 + 0.28 * shade;
          const town = built / cells;
          if (built) {
            mix(BUILT, 0.82 * Math.min(1, town * 1.25), lit);
            if (this.tint && guess) mix(CONJECTURAL, 0.6 * (guess / built) * Math.min(1, town * 1.6), lit);
          }
          if (water) mix(WATER, 0.85 * Math.min(1, (water / cells) * 1.6), lit);
          // a street is a darker line between roofs and a paler one across open country
          if (street) {
            const k = Math.min(1, town * 1.6);
            mix([STREET_PALE[0] + (STREET_DARK[0] - STREET_PALE[0]) * k, STREET_PALE[1] + (STREET_DARK[1] - STREET_PALE[1]) * k, STREET_PALE[2] + (STREET_DARK[2] - STREET_PALE[2]) * k],
              0.5 * Math.min(1, (street / cells) * 2.2), lit);
          }
          if (enclosure) mix(WALL, 0.72 * Math.min(1, (enclosure / cells) * 3.2));
          if (wall) mix(WALL, 0.94 * Math.min(1, (wall / cells) * 3.2));
        }
        d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    this._baseVersion = surface.version;
  }

  toPixel(x3, z3) {
    return [this.ox + (x3 - this.hm.x0) * this.scale, this.oy + (this.hm.y1 + z3) * this.scale];
  }

  /**
   * Draws the map if anything changed. `force` when the camera has moved. The overlay is
   * redrawn at most about ten times a second; a skipped draw is made up shortly afterwards.
   */
  draw(camera, force) {
    if (this.root.classList.contains('collapsed')) return;
    if (!this._layout()) return;
    if (this._baseVersion !== this.surface.version) { this._renderBase(); this.dirty = true; }
    if (!force && !this.dirty) return;
    const now = performance.now();
    if (now - this._stamp < 100) {
      this.dirty = true;
      if (!this._trail) this._trail = setTimeout(() => { this._trail = 0; this.draw(camera, false); }, 110);
      return;
    }
    this._stamp = now;
    this.dirty = false;
    const g = this.ctx;
    const dpr = this.dpr;
    const { ox, oy, scale } = this;
    const x0 = this.hm.x0;
    const y1 = this.hm.y1;
    g.clearRect(0, 0, this.w, this.h);
    g.drawImage(this.base, 0, 0);

    if (this.altRoute && this.altRoute.length > 1) {
      g.beginPath();
      this.altRoute.forEach((p, i) => {
        const x = ox + (p.x - x0) * scale;
        const y = oy + (y1 + p.z) * scale;
        if (i) g.lineTo(x, y); else g.moveTo(x, y);
      });
      g.setLineDash([3 * dpr, 3 * dpr]);
      g.strokeStyle = 'rgba(255,210,122,0.85)';
      g.lineWidth = 1.2 * dpr;
      g.stroke();
      g.setLineDash([]);
    }
    if (this.route && this.route.length > 1) {
      if (!this._routePx) {
        this._routePx = new Float32Array(this.route.length * 2);
        this.route.forEach((p, i) => { this._routePx[i * 2] = ox + (p.x - x0) * scale; this._routePx[i * 2 + 1] = oy + (y1 + p.z) * scale; });
      }
      const px = this._routePx;
      g.beginPath();
      g.moveTo(px[0], px[1]);
      for (let i = 2; i < px.length; i += 2) g.lineTo(px[i], px[i + 1]);
      g.lineJoin = 'round';
      g.strokeStyle = 'rgba(20,14,8,0.7)';
      g.lineWidth = 3.4 * dpr;
      g.stroke();
      g.strokeStyle = '#ffd27a';
      g.lineWidth = 1.6 * dpr;
      g.stroke();
    }

    for (const item of this.overlays ? this.overlays.shown : []) {
      g.beginPath();
      item.xy.forEach((p, i) => {
        const x = ox + (p[0] - x0) * scale;
        const y = oy + (y1 - p[1]) * scale;
        if (i) g.lineTo(x, y); else g.moveTo(x, y);
      });
      if (item.closed) g.closePath();
      g.lineJoin = 'round';
      g.setLineDash([]);
      g.strokeStyle = 'rgba(20,14,8,0.6)';
      g.lineWidth = 3 * dpr;
      g.stroke();
      g.setLineDash(item.dashed ? [4 * dpr, 3 * dpr] : []);
      g.strokeStyle = `#${item.color.getHexString()}`;
      g.lineWidth = 1.5 * dpr;
      g.stroke();
      g.setLineDash([]);
    }

    if (!this._colours) {
      const styles = getComputedStyle(document.documentElement);
      this._colours = {};
      // (places reconstructed from texts keep the colour variable named for them before)
      for (const [name, variable] of [['attested', 'attested'], ['textual', 'reconstructed'], ['traditional', 'traditional'], ['conjectural', 'conjectural']]) {
        this._colours[name] = styles.getPropertyValue(`--${variable}`).trim() || '#dcb670';
      }
    }
    const selected = this.places.selected;
    const focus = this.places.focus;
    for (const site of this.places.sites) {
      const marked = site === selected || site === focus;
      if ((site.priority > 2 || site.alias || !site.listed || site.hiddenBy || site.line) && !marked) continue;      // minor places would bury the map
      const x = ox + (site.position.x - x0) * scale;
      const y = oy + (y1 + site.position.z) * scale;
      g.beginPath();
      g.arc(x, y, (marked ? 4 : site.priority === 1 ? 2.4 : 1.3) * dpr, 0, Math.PI * 2);
      g.fillStyle = this._colours[site.evidence] || '#dcb670';
      g.fill();
      if (site.priority === 1 || marked) {
        g.lineWidth = dpr;
        g.strokeStyle = marked ? '#fff' : 'rgba(20,14,8,0.85)';
        g.stroke();
      }
    }

    // camera: a dot with a view wedge; in Overview also a small cross on the pivot
    const p = camera.position;
    let [cx, cy] = this.toPixel(p.x, p.z);
    cx = clamp(cx, 4 * dpr, this.w - 4 * dpr);
    cy = clamp(cy, 4 * dpr, this.h - 4 * dpr);
    const heading = this.nav.heading * DEG;
    const fov = (camera.fov * camera.aspect * 0.5) * DEG;
    const len = 22 * dpr;
    g.beginPath();
    g.moveTo(cx, cy);
    g.arc(cx, cy, len, heading - Math.PI / 2 - Math.min(fov, 0.9), heading - Math.PI / 2 + Math.min(fov, 0.9));
    g.closePath();
    const grad = g.createRadialGradient(cx, cy, 0, cx, cy, len);
    grad.addColorStop(0, 'rgba(255,255,255,0.7)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fill();
    g.beginPath();
    g.arc(cx, cy, 3.4 * dpr, 0, Math.PI * 2);
    g.fillStyle = '#fff';
    g.fill();
    g.lineWidth = 1.4 * dpr;
    g.strokeStyle = '#14110e';
    g.stroke();
    if (this.nav.mode === 'orbit') {
      const t = this.nav.controls.target;
      const [tx, ty] = this.toPixel(t.x, t.z);
      g.beginPath();
      g.moveTo(tx - 4 * dpr, ty); g.lineTo(tx + 4 * dpr, ty);
      g.moveTo(tx, ty - 4 * dpr); g.lineTo(tx, ty + 4 * dpr);
      g.lineWidth = 1.2 * dpr;
      g.strokeStyle = 'rgba(255,255,255,0.9)';
      g.stroke();
    }
    // north mark
    g.font = `600 ${10 * dpr}px Inter, system-ui, sans-serif`;
    g.fillStyle = 'rgba(240,231,216,0.9)';
    g.textAlign = 'left';
    g.textBaseline = 'top';
    g.fillText('N', 6 * dpr, 5 * dpr);
  }
}
