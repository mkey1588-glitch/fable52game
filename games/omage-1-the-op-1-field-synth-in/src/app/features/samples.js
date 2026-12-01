// Sample management: resolves a patch's sampleId to audio and sends it to the audio host.
//   'factory:<key>'  synthesized on demand (shared/factory.js)
//   'user:<id>'      recorded or imported audio stored in IndexedDB ('samples' store) as {L, R, sr}
// API: app.samples.resolve(id) -> Promise<{L, R, sr} | null>
//      app.samples.saveUser({L, R, sr}) -> Promise<id>   store a new user sample
//      app.samples.sync(inst)                             (re)send the current patch's sample
import { renderFactorySample } from '../../shared/factory.js';
import { storage } from '../storage.js';

export function install(app) {
  const cache = new Map();
  const sent = { synth: null, drum: null };

  async function resolve(id) {
    if (!id) return null;
    if (cache.has(id)) return cache.get(id);
    let s = null;
    if (id.startsWith('factory:')) { const r = renderFactorySample(id, app.audio.sampleRate); if (r) s = { ...r, sr: app.audio.sampleRate }; }
    else s = await storage.get('samples', id).catch(() => null);
    if (s) { if (cache.size > 12) cache.delete(cache.keys().next().value); cache.set(id, s); }
    return s;
  }

  async function sync(inst, force = false) {
    const id = app.patch(inst).sampleId || null;
    if (!app.audio.ready || (!force && sent[inst] === id)) return;
    sent[inst] = id;
    const s = await resolve(id);
    if (!s || app.patch(inst).sampleId !== id) return;
    // send copies: the cached buffers stay usable on the main thread (waveform drawing)
    const L = s.L.slice(), R = (s.R || s.L).slice();
    app.send({ t: 'sample', inst, id, L, R, sr: s.sr }, [L.buffer, R.buffer]);
  }

  async function saveUser(sample) {
    const id = 'user:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    await storage.put('samples', id, { L: sample.L, R: sample.R || sample.L, sr: sample.sr });
    storage.keep();
    cache.set(id, sample);
    return id;
  }

  app.samples = { resolve, sync, saveUser, cache };
  app.patchHooks.push((inst) => { sync(inst); });
  app.readyHooks.push(() => { sent.synth = sent.drum = null; sync('synth', true); sync('drum', true); });
}
