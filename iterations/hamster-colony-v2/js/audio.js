let audioCtx = null;
let audioGain = null;
let audioOn = false;
let nextChirp = 0;
let suspendTimer = null;

const rand = (a, b) => a + Math.random() * (b - a);

export function isAudioOn() {
  return audioOn;
}

export async function suspendAudio() {
  clearTimeout(suspendTimer);
  if (audioCtx && audioCtx.state === 'running') {
    try {
      await audioCtx.suspend();
    } catch {}
  }
}

export async function resumeAudio() {
  clearTimeout(suspendTimer);
  if (audioCtx && audioOn && audioCtx.state === 'suspended') {
    try {
      await audioCtx.resume();
    } catch {}
  }
}

export async function toggleSound() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) throw new Error('AudioContext unavailable');
    audioCtx = new Ctx();
    audioGain = audioCtx.createGain();
    audioGain.gain.value = 0;
    audioGain.connect(audioCtx.destination);

    const buf = audioCtx.createBuffer(1, audioCtx.sampleRate * 4, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    let v = 0;
    for (let i = 0; i < data.length; i++) {
      v = (v + (Math.random() - 0.5) * 0.06) / 1.024;
      data[i] = v;
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;
    const low = audioCtx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 420;
    noise.connect(low).connect(audioGain);
    noise.start();
  }
  clearTimeout(suspendTimer);
  audioOn = !audioOn;
  if (audioOn) {
    await audioCtx.resume();
    audioGain.gain.setTargetAtTime(0.26, audioCtx.currentTime, 0.14);
  } else {
    audioGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.08);
    suspendTimer = setTimeout(() => {
      if (!audioOn && audioCtx && audioCtx.state === 'running') {
        audioCtx.suspend().catch(() => {});
      }
    }, 220);
  }
  return audioOn;
}

export function chirp(paused) {
  if (!audioOn || paused || !audioCtx || audioCtx.state !== 'running' || audioCtx.currentTime < nextChirp) return;
  const t = audioCtx.currentTime;
  nextChirp = t + rand(5, 13);
  playTone(rand(1300, 1960), rand(810, 1230), 0.11, 0.026);
}

function playTone(startFreq, endFreq, dur, peakGain, type = 'sine', delay = 0) {
  if (!audioOn || !audioCtx || audioCtx.state !== 'running' || !audioGain) return;
  const t = audioCtx.currentTime + delay;
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(startFreq, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + dur * 0.88);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peakGain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(audioGain);
  o.start(t);
  o.stop(t + dur + 0.01);
  o.onended = () => {
    o.disconnect();
    g.disconnect();
  };
}

export function playTreatDrop() {
  playTone(540, 790, 0.09, 0.032, 'triangle', 0);
  playTone(790, 1080, 0.1, 0.022, 'sine', 0.05);
}

export function playCleanSweep() {
  playTone(520, 780, 0.12, 0.025, 'sine', 0);
  playTone(780, 1040, 0.14, 0.024, 'sine', 0.07);
  playTone(1040, 1320, 0.16, 0.02, 'sine', 0.14);
}

export function playUiClick() {
  playTone(640, 480, 0.06, 0.022, 'triangle', 0);
}

export function playHappySqueak() {
  playTone(1550, 1950, 0.08, 0.026, 'sine', 0);
  playTone(1720, 2240, 0.09, 0.024, 'sine', 0.09);
}
