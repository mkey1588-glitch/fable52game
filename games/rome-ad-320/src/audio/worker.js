// Audio worker: renders sounds and impulse responses off the main thread, most urgent first.
//   in:  { want: [[name, variant, priority], ...] }   { ir: kind, sr }
//   out: { name, v, sr, loop, data: Float32Array }    { ir: kind, left, right }    { name, v, error }
import { CATALOG, render } from './catalog.js';
import { impulse } from './ir.js';

const queue = new Map();                                  // 'name:v' -> { name, v, pri }
let busy = false;
function pump() {
  if (busy) return; let best = null;
  for (const j of queue.values()) if (!best || j.pri > best.pri) best = j;
  if (!best) return;
  queue.delete(best.name + ':' + best.v); busy = true;
  try {
    if (best.ir) { const [left, right] = impulse(best.name, best.sr); self.postMessage({ ir: best.name, left, right }, [left.buffer, right.buffer]); }
    else { const s = render(best.name, best.v); if (!s) throw new Error('no such sound'); const data = s.data.buffer.byteLength === s.data.byteLength ? s.data : s.data.slice(); self.postMessage({ name: best.name, v: best.v, sr: s.sr, loop: s.loop, data }, [data.buffer]); }
  } catch (e) { self.postMessage({ name: best.name, v: best.v, error: String((e && e.message) || e) }); }
  busy = false; setTimeout(pump, 0);                      // let newer, more urgent requests in between two renders
}
self.onmessage = (e) => {
  const m = e.data;
  if (m.ir) queue.set(m.ir + ':ir', { name: m.ir, v: 'ir', ir: true, sr: m.sr, pri: m.pri ?? 50 });
  for (const [name, v, pri] of m.want || []) { if (!CATALOG[name]) continue; const k = name + ':' + v, j = queue.get(k); if (j) j.pri = Math.max(j.pri, pri); else queue.set(k, { name, v, pri }); }
  pump();
};
self.postMessage({ ready: Object.fromEntries(Object.keys(CATALOG).map((k) => [k, CATALOG[k].v])) });
