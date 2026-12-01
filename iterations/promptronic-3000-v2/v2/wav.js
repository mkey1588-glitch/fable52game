/**
 * Pure WebAudio Stereo Loop Recorder Buffer & PCM WAV Encoder for Promptronic 3000 V2.
 */

export function createStereoRecorderState(sampleRate = 48000, maxSeconds = 60) {
  const sr = Number.isFinite(sampleRate) && sampleRate >= 8000 ? Math.round(sampleRate) : 48000;
  const maxFrames = Math.max(sr, Math.round(sr * (Number.isFinite(maxSeconds) ? maxSeconds : 60)));
  return {
    sampleRate: sr,
    maxFrames,
    leftChunks: [],
    rightChunks: [],
    totalFrames: 0,
    peakL: 0,
    peakR: 0,
    recording: false,
    targetFrames: 0
  };
}

export function pushStereoBlock(state, left, right) {
  if (!state || !state.recording) return { accepted: 0, reachedTarget: false };
  const len = Math.min(left?.length || 0, right?.length || 0);
  if (len <= 0) return { accepted: 0, reachedTarget: false };

  let take = len;
  if (state.targetFrames > 0) {
    take = Math.min(take, state.targetFrames - state.totalFrames);
  }
  take = Math.min(take, state.maxFrames - state.totalFrames);
  if (take <= 0) {
    state.recording = false;
    return { accepted: 0, reachedTarget: true };
  }

  const lCopy = new Float32Array(take);
  const rCopy = new Float32Array(take);
  let pL = 0;
  let pR = 0;
  for (let i = 0; i < take; i++) {
    const lv = Number.isFinite(left[i]) ? left[i] : 0;
    const rv = Number.isFinite(right[i]) ? right[i] : 0;
    lCopy[i] = lv;
    rCopy[i] = rv;
    const al = lv < 0 ? -lv : lv;
    const ar = rv < 0 ? -rv : rv;
    if (al > pL) pL = al;
    if (ar > pR) pR = ar;
  }
  state.leftChunks.push(lCopy);
  state.rightChunks.push(rCopy);
  state.totalFrames += take;
  if (pL > state.peakL) state.peakL = pL;
  if (pR > state.peakR) state.peakR = pR;

  const reachedTarget =
    (state.targetFrames > 0 && state.totalFrames >= state.targetFrames) ||
    state.totalFrames >= state.maxFrames;
  if (reachedTarget) state.recording = false;
  return { accepted: take, reachedTarget, blockPeakL: pL, blockPeakR: pR };
}

export function mergeStereoBuffers(state) {
  const n = state.totalFrames | 0;
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  let off = 0;
  for (let c = 0; c < state.leftChunks.length; c++) {
    const l = state.leftChunks[c];
    const r = state.rightChunks[c];
    left.set(l, off);
    right.set(r, off);
    off += l.length;
  }
  return { left, right, sampleRate: state.sampleRate, frames: n };
}

export function estimateWavByteSize(frames, bitDepth = 16) {
  const bytesPerSample = bitDepth === 24 ? 3 : 2;
  return 44 + Math.max(0, frames | 0) * 2 * bytesPerSample;
}

/**
 * Encode stereo Float32 channels into a standard RIFF WAVE PCM Uint8Array.
 * @param {Float32Array} left
 * @param {Float32Array} right
 * @param {number} sampleRate
 * @param {16|24} bitDepth
 * @returns {Uint8Array}
 */
export function encodeStereoWav(left, right, sampleRate = 48000, bitDepth = 16) {
  const frames = Math.min(left.length, right.length);
  const sr = Number.isFinite(sampleRate) && sampleRate >= 8000 ? Math.round(sampleRate) : 48000;
  const bits = bitDepth === 24 ? 24 : 16;
  const bytesPerSample = bits >> 3;
  const blockAlign = 2 * bytesPerSample;
  const dataSize = frames * blockAlign;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVEfmt ');
  view.setUint32(16, 16, true); // PCM fmt chunk size
  view.setUint16(20, 1, true); // PCM format = 1
  view.setUint16(22, 2, true); // stereo channels = 2
  view.setUint32(24, sr, true);
  view.setUint32(28, sr * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bits, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let pos = 44;
  if (bits === 24) {
    for (let i = 0; i < frames; i++) {
      for (let ch = 0; ch < 2; ch++) {
        const v = ch === 0 ? left[i] : right[i];
        const clamped = Number.isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0;
        const sample = Math.max(-8388608, Math.min(8388607, Math.round(clamped * 8388607)));
        view.setUint8(pos, sample & 0xff);
        view.setUint8(pos + 1, (sample >> 8) & 0xff);
        view.setUint8(pos + 2, (sample >> 16) & 0xff);
        pos += 3;
      }
    }
  } else {
    for (let i = 0; i < frames; i++) {
      for (let ch = 0; ch < 2; ch++) {
        const v = ch === 0 ? left[i] : right[i];
        const clamped = Number.isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0;
        const sample = Math.max(-32768, Math.min(32767, Math.round(clamped * 32767)));
        view.setInt16(pos, sample, true);
        pos += 2;
      }
    }
  }

  return new Uint8Array(buffer);
}
