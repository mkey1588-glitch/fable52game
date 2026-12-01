// AudioWorklet entry point. All logic lives in Host so it can also run in Node for offline tests.
import { Host } from './host.js';

class SynthCoreProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.host = new Host(sampleRate, (msg, transfer) => this.port.postMessage(msg, transfer || []));
    this.port.onmessage = (e) => this.host.onMessage(e.data);
  }
  process(inputs, outputs) {
    const out = outputs[0];
    if (!out || out.length < 2) return true;
    this.host.process(inputs[0], out[0], out[1]);
    return true;
  }
}

registerProcessor('synth-core', SynthCoreProcessor);
