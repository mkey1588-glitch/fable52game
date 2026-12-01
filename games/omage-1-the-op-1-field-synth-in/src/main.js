// Boot: build the faceplate, wire input -> controller -> audio, start the display.
import { buildFaceplate } from './ui/faceplate.js';
import { attachInput } from './ui/input.js';
import { Display } from './ui/display.js';
import { AudioEngine } from './app/audio.js';
import { Store } from './app/store.js';
import { App } from './app/controller.js';

const store = new Store();

function boot() {
  const fp = buildFaceplate(document.getElementById('device'));
  const audio = new AudioEngine();
  const display = new Display(fp.canvas);
  const lights = { setLit() {}, setNote() {} };
  const app = new App({ store, audio, display, lights });
  app.announce = fp.say;

  const init = () => app.initState();
  const ready = () => { if (!app._ready) { app._ready = true; app.audioReady(); } };
  let attempt = null;

  const input = attachInput(fp, {
    gesture: () => {
      const p = audio.start(init);
      if (p === attempt) return;
      attempt = p;
      p.then(ready, (e) => { console.error('audio failed to start', e); app.flash('AUDIO ERROR', 4); });
    },
    key: (id, down) => app.key(id, down),
    note: (i, down, vel) => app.note(i, down, vel),
    enc: (i, ticks) => app.enc(i, ticks),
    encTap: (i) => app.encTap(i),
    encHold: (i, down) => app.encHold(i, down),
    encText: (i) => app.encText(i),
    volume: (d) => { app.volume(d); return app.state.volume; },
    getVolume: () => app.state.volume,
  });
  if (input.setVolume) input.setVolume(app.state.volume);
  lights.setLit = input.setLit; lights.setNote = input.setNote;
  app.refreshLights();
  display.start();

  // level meter on the right strip
  const segs = [...fp.meter.children];
  let level = 0;
  setInterval(() => {
    const t = app.tele; const peak = t ? Math.max(t.out[0], t.out[1]) : 0;
    level = Math.max(peak, level * 0.8);
    const lit = Math.round(Math.min(1, Math.sqrt(level)) * segs.length);
    segs.forEach((s, i) => s.classList.toggle('on', i < lit));
  }, 60);

  // expose for debugging and automated tests
  window.__synth = { app, store, audio, display, input, fp };
  if (store.recovered) app.flash('SAVED STATE RESET', 4);

  // the audio engine loads right away, so the first gesture only has to let it run
  audio.load(init).then(ready, () => { /* tried again, and reported, at the next gesture */ });
}

try { boot(); } catch (e) {
  // a saved state the app cannot start from is set aside: the next start is from the factory state
  if (!store.setAside()) { store.putBack(); throw e; }
  console.error('boot failed, saved state set aside', e);
  location.reload();
}
