'use strict';
// Boot, input (keyboard + gamepad) and the frame loop.

const Input = {
  keys: {}, hits: {}, steer: 0, pad: null, padPrev: {},
  map: {
    accel: ['ArrowUp', 'KeyW'], brake: ['ArrowDown', 'KeyS'],
    left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'],
    up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'],
    drift: ['Space', 'KeyZ', 'KeyJ'], item: ['ShiftLeft', 'ShiftRight', 'KeyX', 'KeyE', 'KeyK'],
    look: ['KeyC', 'KeyB'], ok: ['Enter', 'Space'], back: ['Escape', 'Backspace'],
    pause: ['Escape', 'KeyP'], mute: ['KeyM'], reset: ['KeyR'],
  },
  padMap: { accel: [0, 7], brake: [1, 6], drift: [2, 5], item: [3, 4], look: [10], ok: [0, 9], back: [1, 8], pause: [9], reset: [8], up: [12], down: [13], left: [14], right: [15] },

  init() {
    window.addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      Sfx.init(); Sfx.resume();
      if (!this.keys[e.code]) this.hits[e.code] = true;
      this.keys[e.code] = true;
      if (e.code.startsWith('Arrow') || e.code === 'Space' || e.code === 'Backspace') e.preventDefault();
    });
    window.addEventListener('keyup', e => { this.keys[e.code] = false; });
    window.addEventListener('blur', () => { this.keys = {}; });
    window.addEventListener('pointerdown', () => { Sfx.init(); Sfx.resume(); });
  },

  padDown(action) {
    const p = this.pad, m = this.padMap[action];
    if (!p || !m) return false;
    for (const b of m) if (p.buttons[b] && p.buttons[b].pressed) return true;
    return false;
  },
  down(action) {
    for (const c of this.map[action]) if (this.keys[c]) return true;
    return this.padDown(action);
  },
  hit(action) {
    for (const c of this.map[action]) if (this.hits[c]) return true;
    return !!this.hits['pad:' + action];
  },
  throttle() {
    if (this.down('accel')) return 1;
    return 0;
  },
  brake() { return this.down('brake') ? 1 : 0; },

  update(dt) {
    this.pad = null;
    if (navigator.getGamepads) {
      for (const p of navigator.getGamepads()) if (p && p.connected) { this.pad = p; break; }
    }
    let target = (this.down('right') ? 1 : 0) - (this.down('left') ? 1 : 0), analog = false;
    if (this.pad) {
      const ax = this.pad.axes[0] || 0;
      if (Math.abs(ax) > 0.14) { target = clamp((Math.abs(ax) - 0.14) / 0.8, 0, 1) * Math.sign(ax); analog = true; }
      const ay = this.pad.axes[1] || 0;
      const stick = { up: ay < -0.6, down: ay > 0.6, left: ax < -0.6, right: ax > 0.6 };
      for (const a in this.padMap) {
        const d = this.padDown(a) || !!stick[a];
        if (d && !this.padPrev[a]) { this.hits['pad:' + a] = true; Sfx.init(); Sfx.resume(); }
        this.padPrev[a] = d;
      }
    }
    // keyboard steering eases in: a tap is a nudge, a hold winds on to full lock in about 0.2s
    if (analog) this.steer = target;
    else if (target === 0) this.steer = approach(this.steer, 0, dt * 10);
    else this.steer = approach(Math.sign(this.steer) === -target ? 0 : this.steer, target, dt * 5.5);
  },
  endFrame() { this.hits = {}; },
};

(function boot() {
  const canvas = document.getElementById('game');
  function fit() {
    const dpr = window.devicePixelRatio || 1;
    const fitScale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
    // whole device pixels per game pixel keeps the upscale even
    const s = Math.max(1, Math.floor(fitScale * dpr)) / dpr;
    canvas.style.width = Math.round(VIEW_W * s) + 'px';
    canvas.style.height = Math.round(VIEW_H * s) + 'px';
  }
  window.addEventListener('resize', fit);
  fit();
  Input.init();
  Game.init(canvas);
  canvas.focus();

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    Input.update(dt);
    Game.frame(dt);
    Input.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
