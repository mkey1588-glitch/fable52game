// Owns the display canvas and the animation loop. The app supplies a render callback.
// The backing store follows the element's exact device-pixel size (any pixel ratio, zoom, rotation
// of the layout), the loop runs once per display refresh and sleeps while the page is hidden.
import { Gfx } from './gfx.js';

export class Display {
  constructor(canvas) {
    this.g = new Gfx(canvas);
    this.render = null;
    this.running = false;
    /** Optional frame-rate limit below the display refresh rate (0 = every refresh). */
    this.maxFps = 0;
    this._raf = 0;
    this._last = -1e9;
    this._err = '';
    this._frame = this._frame.bind(this);
    this._sync = this._sync.bind(this);
    this._watch(canvas);
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', this._sync);
  }

  /** fn(g, timeSeconds) draws one frame. */
  setRenderer(fn) { this.render = fn; }
  start() { this.running = true; this._sync(); }
  stop() { this.running = false; this._sync(); }

  /** Draw a single frame immediately (used by tests and screenshots). */
  drawOnce(t = performance.now() / 1000) {
    const g = this.g;
    g.begin();
    if (!this.render) return;
    g.ctx.save();
    try {
      this.render(g, t);
      g.ctx.restore();
    } catch (e) {
      g.ctx.restore();
      g.text('SCREEN ERROR', 160, 80, { align: 'center', color: g.pal.red });
      const msg = String(e && e.message);
      if (msg !== this._err) { this._err = msg; console.error(e); }
    }
  }

  // one pending frame at most; none while stopped or hidden
  _sync() {
    const want = this.running && !(typeof document !== 'undefined' && document.hidden);
    if (want && !this._raf) this._raf = requestAnimationFrame(this._frame);
    else if (!want && this._raf) { cancelAnimationFrame(this._raf); this._raf = 0; }
  }

  _frame(ms) {
    this._raf = 0;
    this._sync();
    if (!this._raf) return;
    if (this.maxFps > 0) {
      // allow a little jitter so a 60 fps limit still takes every frame of a 60 Hz display
      if (ms - this._last < 1000 / this.maxFps - 3) return;
    }
    this._last = ms;
    this.drawOnce(ms / 1000);
  }

  // Track the canvas box in device pixels so one canvas pixel is one screen pixel.
  _watch(canvas) {
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const e = entries[entries.length - 1], dpr = window.devicePixelRatio || 1;
      let w = Math.round(e.contentRect.width * dpr), h = Math.round(e.contentRect.height * dpr);
      // the snapped device-pixel box is exact; ignore it where it disagrees with the pixel ratio (emulated screens)
      const box = e.devicePixelContentBoxSize && e.devicePixelContentBoxSize[0];
      if (box && Math.abs(box.inlineSize - w) <= 1 && Math.abs(box.blockSize - h) <= 1) { w = box.inlineSize; h = box.blockSize; }
      this.g.setSize(w, h);
      if (!this._raf) this.drawOnce(); // not animating: repaint at the new size straight away
    });
    try { ro.observe(canvas, { box: 'device-pixel-content-box' }); } catch { ro.observe(canvas); }
  }
}
