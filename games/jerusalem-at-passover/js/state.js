// Shareable view state in the URL hash:
//   #m=o&c=1250,-950,1180&h=307.2&p=-24.5&o=0,0,740&t=9.00&ps=third_hour&s=2
// m mode (o overview, w walk, f fly); c camera position in project coordinates (x east, y north,
// z up); h heading in degrees from north; p pitch; o overview pivot; t local solar time;
// ps lighting preset; s tour stop (1-based).
const MODES = { o: 'orbit', w: 'walk', f: 'fly' };
const CODES = { orbit: 'o', walk: 'w', fly: 'f' };

const nums = (s, n) => {
  if (!s) return null;
  const parts = s.split(',').map(Number);
  return parts.length === n && parts.every(Number.isFinite) ? parts : null;
};

export function readHash() {
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw) return null;
  const q = new URLSearchParams(raw);
  const pos = nums(q.get('c'), 3);
  const time = Number(q.get('t'));
  const stop = Number(q.get('s'));
  const state = {
    view: pos ? { mode: MODES[q.get('m')] || 'orbit', pos, heading: Number(q.get('h')) || 0, pitch: Number(q.get('p')) || 0, target: nums(q.get('o'), 3) } : null,
    time: q.has('t') && Number.isFinite(time) ? time : null,
    preset: q.get('ps') || null,
    stop: q.has('s') && Number.isInteger(stop) && stop >= 1 ? stop - 1 : null,
  };
  return state.view || state.time !== null || state.preset || state.stop !== null ? state : null;
}

export function writeHash({ view, time, preset, stop }) {
  const r = (v, d = 1) => Number(v).toFixed(d).replace(/\.0+$/, '');
  const parts = [`m=${CODES[view.mode]}`, `c=${view.pos.map((v) => r(v)).join(',')}`, `h=${r(view.heading)}`, `p=${r(view.pitch)}`];
  if (view.target) parts.push(`o=${view.target.map((v) => r(v)).join(',')}`);
  parts.push(`t=${r(time, 2)}`);
  if (preset) parts.push(`ps=${preset}`);
  if (stop !== null && stop !== undefined) parts.push(`s=${stop + 1}`);
  const hash = `#${parts.join('&')}`;
  if (hash !== window.location.hash) {
    try { window.history.replaceState(null, '', hash); } catch { /* sandboxed frames may refuse */ }
  }
  return hash;
}
