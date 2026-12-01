// Message protocol between the main thread (app/audio.js) and the audio worklet (worklet/host.js).
// Every message is a plain object with a string `t` (type). Keep payloads structured-clone friendly.
//
// ───────────── main → worklet ─────────────
//  {t:'init', state}                          full snapshot sent once after the worklet loads (see Host.init)
//  {t:'active', inst}                         which instrument the musical keyboard plays: 'synth' | 'drum'
//  {t:'patch', inst, patch}                   replace the whole patch of an instrument (slot / engine / preset change)
//  {t:'param', inst, mod, id, v}              one parameter of a patch module. mod: 'engine'|'env'|'fx'|'lfo'
//                                             special ids: '$on' (fx / lfo enabled, v boolean)
//  {t:'noteOn', inst, note, vel}              note = MIDI note number, vel 0..1
//  {t:'noteOff', inst, note}
//  {t:'allOff'}
//  {t:'bend', v}                              pitch bend -1..1 (synth)
//  {t:'sample', inst, id, L, R, sr}           sample audio for the sampler engine / drum sampler (Float32Array, transferred)
//  {t:'set', path, v}                         any non-patch state: 'mixer.*', 'tempo.*', 'tape.*', 'input.*', 'settings.*', 'volume'
//  {t:'tape', cmd, ...args}                   tape transport / edit commands (see worklet/tape.js)
//  {t:'seq', inst, cmd, ...args}              sequencer commands (see worklet/seq/README in contract)
//  {t:'key', inst, key, down, vel}            raw musical key (0..23) for sequencers and drum pads
//  {t:'sensors', ax, ay, az, gx, gy, gz}      device motion, normalised to roughly -1..1
//  {t:'ask', what, id}                        request data back (e.g. 'tapeChunks', 'mixdown'); answered with an 'evt'
//
// ───────────── worklet → main ─────────────
//  {t:'tele', ...}                            telemetry, ~30 per second. Shape documented in Host.telemetry()
//  {t:'evt', name, ...}                       discrete events: 'tapeClips', 'tapeChunk', 'sampled', 'seqData', 'note', ...
//  {t:'log', msg}                             debugging
//
// Tape persistence details: {evt:'tapeChunk', tape, track, index, data} carries an Int16Array of interleaved
// stereo, or data === null when the chunk was erased (delete it from storage). Tape events echo the `tape`
// tag given to the last load / dump. {t:'tape', cmd:'load', tape, chunks, takes, sec?} restores a tape.

export const MSG = Object.freeze({
  INIT: 'init', ACTIVE: 'active', PATCH: 'patch', PARAM: 'param', NOTE_ON: 'noteOn', NOTE_OFF: 'noteOff',
  ALL_OFF: 'allOff', BEND: 'bend', SAMPLE: 'sample', SET: 'set', TAPE: 'tape', SEQ: 'seq', KEY: 'key',
  SENSORS: 'sensors', ASK: 'ask', TELE: 'tele', EVT: 'evt', LOG: 'log',
});

/** Telemetry interval in audio blocks (128 frames each). ~34 Hz at 44.1 kHz. */
export const TELE_BLOCKS = 10;
