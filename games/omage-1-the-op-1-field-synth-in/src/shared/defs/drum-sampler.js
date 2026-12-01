// Drum sampler: one stereo sample (up to 12 seconds) holds a whole kit; each of the 24 keys plays its
// own region of it. The settings of a key live in patch.keys[key]:
//   { name, in, out (seconds), tune (semitones), mode (0 once, 1 hold, 2 loop), rev (0 | 1),
//     pan (-50..50), fadeIn, fadeOut (0..99, share of the region), gain (dB), stack (0 stereo, 1 A+B) }
// A patch without keys uses the kit's own map (shared/factory-drums.js defaultDrumKeys).
//
// The parameters below describe the encoders for the selected key (ranges, steps, read-outs); the
// screen applies them to patch.keys. The values stored in patch.engine.params act on the whole kit
// as offsets on top of the keys (transpose, later start, earlier end, pan, gain), which is also what
// an lfo moves.
import { FACTORY_DRUM_KEYS, FACTORY_DRUM_NAMES } from '../factory-drums.js';

export const DRUM_SECONDS = 12;
export const PLAY_MODES = ['ONCE', 'HOLD', 'LOOP'];

const signed = (v, digits) => (v < 0 ? '-' : '+') + Math.abs(v).toFixed(digits);
const kit = (id, extra = {}) => ({ name: FACTORY_DRUM_NAMES[id], sampleId: 'factory:' + id, params: {}, ...extra });
const remap = (id, fn) => FACTORY_DRUM_KEYS[id].map((k, i) => ({ ...k, ...fn(k, i) }));

export default {
  kind: 'drum',
  id: 'sampler',
  name: 'DRUM',
  defaultSample: 'factory:punch',
  params: [
    { id: 'tune', label: 'TUNING', enc: 0, min: -48, max: 48, def: 0, step: 1, fine: 0.01, fmt: (v) => signed(v, 2) },
    { id: 'in', label: 'IN', enc: 1, min: 0, max: DRUM_SECONDS, def: 0, step: 0.005, fine: 0.0002, fmt: (v) => v.toFixed(3) },
    { id: 'out', label: 'OUT', enc: 2, min: 0, max: DRUM_SECONDS, def: DRUM_SECONDS, step: 0.005, fine: 0.0002, fmt: (v) => v.toFixed(3) },
    { id: 'mode', label: 'PLAY MODE', enc: 3, options: PLAY_MODES, def: 0 },
    { id: 'dir', label: 'DIRECTION', enc: 0, shift: true, options: ['FWD', 'REV'], def: 0 },
    { id: 'pan', label: 'PAN', enc: 1, shift: true, min: -50, max: 50, def: 0 },
    { id: 'fade', label: 'FADE', enc: 2, shift: true, min: 0, max: 99, def: 0 },
    { id: 'gain', label: 'GAIN', enc: 3, shift: true, min: -24, max: 12, def: 0, fmt: (v) => signed(v, 0) },
  ],
  presets: [
    kit('punch'),
    kit('studio', { env: { attack: 12, gain: 60, release: 99, timing: 45 } }),
    kit('dusty', { env: { attack: 0, gain: 62, release: 90, timing: 50 } }),
    kit('metal'),
    kit('punch', { name: 'PUNCH TIGHT', env: { attack: 40, gain: 56, release: 52, timing: 38 } }),
    kit('dusty', { name: 'DUSTY SLOW', params: { tune: -5 }, env: { attack: 0, gain: 66, release: 99, timing: 50 } }),
    kit('studio', { name: 'STUDIO HALL', fx: { type: 'spring', params: {} }, env: { attack: 6, gain: 58, release: 99, timing: 50 } }),
    kit('metal', {
      name: 'METAL BACK',
      // cymbals and bells play backwards, the low drums drop a fourth
      keys: remap('metal', (k, i) => (i >= 11 && i <= 13) || i >= 20 ? { rev: 1, fadeIn: 4 } : i < 2 || i === 6 || i === 8 || i === 10 ? { tune: -5 } : {}),
    }),
  ],
};
