// GENERATED list of features. Each file owns one area of the instrument.
import { install as tempo } from './tempo.js';
import { install as sequencer } from './sequencer.js';
import { install as presets } from './presets.js';
import { install as input } from './input.js';
import { install as output } from './output.js';
import { install as com } from './com.js';
import { install as help } from './help.js';
import { install as sensors } from './sensors.js';
import { install as files } from './files.js';
import { install as samples } from './samples.js';
import { install as tape } from './tape.js';
import { install as mixer } from './mixer.js';

export function installFeatures(app) {
  for (const install of [tempo, sequencer, presets, input, output, com, help, sensors, files, samples, tape, mixer]) {
    try { install(app); } catch (e) { console.error('feature failed to install', e); }
  }
}
