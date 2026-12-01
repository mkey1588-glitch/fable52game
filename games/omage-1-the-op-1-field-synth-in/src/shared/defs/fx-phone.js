// Phone: a bad telephone line.
//   tone       centre of the pass band, from muffled (0) to thin and tinny (99); 50 is a voice line
//   gsm        codec damage: coarser quantising, lost frames patched with buzzing repeats or silence
//   baud       line rate: the sample rate of the line (low = crunchy) and the speed of the data tones
//   telemetry  data tones riding on the signal: ring modulation by a stepping carrier, plus its leak
const u = (v) => (v > 0 ? (v < 99 ? v / 99 : 1) : 0);

/** Centre of the pass band in Hz. The band runs from centre / BAND to centre * BAND. */
export function toneHz(tone) { return 350 * Math.pow(10, u(tone)); }
export const BAND = 3.2;

/** Sample rate of the line in Hz (at or above the device rate nothing is held). */
export function baudHz(baud) { return 500 * Math.pow(96, u(baud)); }

/** Data symbols per beat. */
export function symbolsPerBeat(baud) { return 2 << Math.floor(u(baud) * 4.99); }

/** Word length of the codec in bits. */
export function gsmBits(gsm) { return 12 - 9 * u(gsm); }

/** Chance that a 20 ms frame is lost. */
export function gsmLoss(gsm) { const g = u(gsm); return 0.45 * g * g; }

export default {
  kind: 'fx',
  id: 'phone',
  name: 'PHONE',
  params: [
    { id: 'tone', label: 'TONE', enc: 0, min: 0, max: 99, def: 50 },
    { id: 'gsm', label: 'GSM', enc: 1, min: 0, max: 99, def: 30 },
    { id: 'baud', label: 'BAUD', enc: 2, min: 0, max: 99, def: 60 },
    { id: 'telemetry', label: 'TELEMETRY', enc: 3, min: 0, max: 99, def: 15 },
  ],
  presets: [],
};
