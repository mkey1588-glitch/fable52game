// Persisted viewer settings, with change events.
import { Emitter, isTouch, storage, reducedMotion } from './util.js';

const KEY = 'jerusalem-final-week.settings.v1';

const DEFAULTS = {
  // (a phone or tablet starts at Low: its screen has three times the pixels of a desk
  // monitor for a fraction of the graphics power, and the model is heavy)
  quality: isTouch() ? 'low' : 'medium',        // low | medium | high
  sensitivity: 1.0,
  invertY: false,
  labelDensity: 'normal',   // few | normal | all
  labels: true,
  ambientMotion: !reducedMotion(),
  matchTime: true,
  // (on a phone the map starts folded: it would cover a quarter of the picture)
  mapCollapsed: window.matchMedia('(max-width: 720px)').matches,
  synoptic: false,          // include tour stops that exist only on the Synoptic dating of the Passover
};

/**
 * What each quality level means for the renderer. `featurePx` is the size on screen (pixels as
 * drawn) below which a feature of the model is left out, `groundPx` how far the ground drawn
 * from afar may depart from the true ground (see lod.js).
 */
export const QUALITY = {
  low: { pixelRatio: isTouch() ? 1.5 : 1.0, shadowMap: 1024, coverMap: 1024, shadowRadius: 140, walkFar: 3200, instanceRange: 0.55, anisotropy: 2, featurePx: 2.5, groundPx: 2 },
  medium: { pixelRatio: 1.25, shadowMap: 2048, coverMap: 2048, shadowRadius: 200, walkFar: 7000, instanceRange: 1.0, anisotropy: 8, featurePx: 1.5, groundPx: 1 },
  high: { pixelRatio: 1.5, shadowMap: 4096, coverMap: 2048, shadowRadius: 300, walkFar: 9000, instanceRange: 1.8, anisotropy: 16, featurePx: 1, groundPx: 0.6 },
};

class Settings extends Emitter {
  constructor() {
    super();
    this.values = { ...DEFAULTS, ...storage.get(KEY, {}) };
    if (!QUALITY[this.values.quality]) this.values.quality = DEFAULTS.quality;
  }
  get(key) { return this.values[key]; }
  set(key, value) {
    if (this.values[key] === value) return;
    this.values[key] = value;
    storage.set(KEY, this.values);
    this.emit('change', { key, value });
    this.emit(key, value);
  }
  get quality() { return QUALITY[this.values.quality]; }
}

export const settings = new Settings();
