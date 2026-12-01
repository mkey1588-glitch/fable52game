// Patch helpers shared by the main thread and the worklet.
//
// A patch is the complete sound of one slot:
//   { name, engine: {type, params}, env: {params}, fx: {type, on, params}, lfo: {type, on, params},
//     sampleId: string | null,     // audio for the sampler engine / drum sampler (stored in IndexedDB)
//     keys: [...] | undefined }    // drum sampler: per-key settings
import { DEFS, ORDER } from './defs/index.js';
import { defaults, sanitize } from './defs/util.js';

const clone = (o) => JSON.parse(JSON.stringify(o));

/** kind: 'synth' | 'drum' */
export function defaultPatch(kind = 'synth', engineType) {
  const ek = kind === 'drum' ? 'drum' : 'engine';
  const type = engineType || ORDER[ek][0];
  return {
    name: 'INIT',
    engine: { type, params: defaults(DEFS[ek][type]) },
    env: { params: defaults(DEFS.env[kind]) },
    fx: { type: 'delay', on: false, params: defaults(DEFS.fx.delay) },
    lfo: { type: 'tremolo', on: false, params: defaults(DEFS.lfo.tremolo) },
    sampleId: DEFS[ek][type].defaultSample || null,
  };
}

/** Build a full patch from a def preset ({name, params, env?, fx?, lfo?}). */
export function patchFromPreset(kind, engineType, preset) {
  const p = defaultPatch(kind, engineType);
  const ek = kind === 'drum' ? 'drum' : 'engine';
  p.name = preset.name || 'INIT';
  p.engine.params = sanitize(DEFS[ek][engineType], preset.params);
  if (preset.env) p.env.params = sanitize(DEFS.env[kind], preset.env);
  for (const mod of ['fx', 'lfo']) {
    const m = preset[mod];
    if (m && DEFS[mod][m.type]) p[mod] = { type: m.type, on: m.on !== false, params: sanitize(DEFS[mod][m.type], m.params) };
  }
  if (preset.sampleId) p.sampleId = preset.sampleId;
  if (preset.sampleParams) p.sampleParams = clone(preset.sampleParams);
  if (preset.keys) p.keys = clone(preset.keys);
  return p;
}

/** Repair a stored patch so every module exists and every value is in range. */
export function sanitizePatch(kind, patch) {
  const ek = kind === 'drum' ? 'drum' : 'engine';
  const base = defaultPatch(kind, patch && patch.engine && DEFS[ek][patch.engine.type] ? patch.engine.type : undefined);
  if (!patch) return base;
  const out = { ...clone(patch), name: patch.name || base.name };
  out.engine = { type: base.engine.type, params: sanitize(DEFS[ek][base.engine.type], patch.engine && patch.engine.params) };
  out.env = { params: sanitize(DEFS.env[kind], patch.env && patch.env.params) };
  for (const mod of ['fx', 'lfo']) {
    const m = patch[mod];
    out[mod] = m && DEFS[mod][m.type] ? { type: m.type, on: !!m.on, params: sanitize(DEFS[mod][m.type], m.params) } : base[mod];
  }
  out.sampleId = patch.sampleId || null;
  return out;
}
