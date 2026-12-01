// Main-thread side of the audio engine: creates the AudioContext, loads the worklet and relays messages.
// The engine is loaded at boot (load) and only let run by the first gesture (start / resume).
export class AudioEngine {
  constructor() {
    this.ctx = null; this.node = null; this.ready = false; this.starting = null;
    this.queue = [];
    this.onTele = null;   // (tele) => void
    this.onEvt = null;    // (evt) => void
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.resume(); });
  }

  /** Sound can come out: false before the first gesture and while the system holds the output (a call, an alarm). */
  get running() { return !!this.ctx && this.ctx.state === 'running'; }

  /**
   * Create the context and load the worklet. Needs no gesture: the context stays suspended until resume().
   * getInit() returns the snapshot for the worklet's {t:'init'}. A failed attempt is forgotten, so the next call tries again.
   */
  load(getInit) {
    if (this.starting) return this.starting;
    const attempt = (async () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = this.ctx = new AC({ latencyHint: 'interactive' });
      // iOS: keep playing with the ring/silent switch on
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* not supported */ }
      await ctx.audioWorklet.addModule(new URL('../worklet/processor.js', import.meta.url));
      this.node = new AudioWorkletNode(ctx, 'synth-core', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2] });
      this.node.port.onmessage = (e) => {
        const m = e.data;
        if (m.t === 'tele') { if (this.onTele) this.onTele(m); } else if (this.onEvt) this.onEvt(m);
      };
      this.node.connect(ctx.destination);
      this.node.port.postMessage({ t: 'init', state: getInit() });
      this.ready = true;
      for (const [m, tr] of this.queue) this.node.port.postMessage(m, tr);
      this.queue.length = 0;
    })();
    this.starting = attempt;
    attempt.catch(() => {
      if (this.starting !== attempt) return;
      try { if (this.ctx) this.ctx.close(); } catch (e) { /* never opened */ }
      this.ctx = null; this.node = null; this.starting = null;
    });
    return attempt;
  }

  /** Let the context run. Only works from a user gesture; cheap to repeat. */
  resume() {
    const c = this.ctx;
    if (!c || c.state === 'running' || c.state === 'closed') return;
    try { const p = c.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* not from a gesture */ }
  }

  /** Must be called from a user gesture: loads the engine if that has not happened yet, and lets it run. */
  start(getInit) {
    const p = this.load(getInit);
    this.resume();
    return p;
  }

  get sampleRate() { return this.ctx ? this.ctx.sampleRate : 44100; }

  /** Messages sent before the engine is ready are dropped unless `keep` is set (state is re-sent by init). */
  send(msg, transfer, keep = false) {
    if (this.ready) this.node.port.postMessage(msg, transfer || []);
    else if (keep) this.queue.push([msg, transfer || []]);
  }

  /** Connect an external source (microphone, file player) to the worklet input. Returns a disconnect fn. */
  connectInput(sourceNode) {
    sourceNode.connect(this.node);
    return () => { try { sourceNode.disconnect(this.node); } catch (e) { /* already gone */ } };
  }
}
