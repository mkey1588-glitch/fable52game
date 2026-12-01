// Lookup for synthesized factory samples (sampleId 'factory:<key>'). Shared by the app and the Node tests.
import { FACTORY_DRUMS } from './factory-drums.js';
import { FACTORY_SYNTH } from './factory-synth.js';

export function renderFactorySample(sampleId, sr) {
  if (!sampleId || !sampleId.startsWith('factory:')) return null;
  const key = sampleId.slice(8), fn = FACTORY_DRUMS[key] || FACTORY_SYNTH[key];
  return fn ? fn(sr) : null;
}
