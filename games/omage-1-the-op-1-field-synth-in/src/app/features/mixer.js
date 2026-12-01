// Mixer support that needs app hooks: default state, the mixer settings for the audio host,
// shift + mixer (sound path screen) and the release of the memo keys in any mode.
import { mixerState, hostMixer, mixerMessages, memoUp, soundPathView } from '../modes/mixer.js';

export function install(app) {
  mixerState(app);

  // the host gets the settings with its init snapshot and again as single set messages once it runs
  app.initHooks.push((init) => { init.mixer = hostMixer(app); });
  app.readyHooks.push(() => {
    for (const [key, v] of mixerMessages(app)) app.send({ t: 'set', path: 'mixer.' + key, v });
  });

  app.keyHooks.push((id, down) => {
    if (id === 's7' || id === 's8') { if (!down) memoUp(app, id === 's7' ? 0 : 1); return false; }
    if (id !== 'mixer' || !app.shift) return false;
    if (!down) return true;
    const view = soundPathView(app);
    if (app.overlay === view) { app.closeOverlay(); return true; }
    if (app.state.mode !== 'mixer') app.setMode('mixer');
    app.openOverlay(view);
    return true;
  });
}
