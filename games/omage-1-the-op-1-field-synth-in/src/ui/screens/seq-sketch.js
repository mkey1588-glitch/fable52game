// Sketch screen: the canvas with its dot lattice, the drawing, the pen and the sweeping playhead.
// Top row: which encoders draw / move, then the shift layer (divider, grid, hold).
// The screen keeps its own copy of the drawing and moves the pen in it the moment an encoder turns, with
// the same rules as the audio side, so the pen answers at once (also while the sequencer is off); what
// the audio side reports is taken over again once the pen has been still for a moment.
// Motion: the pen glides, fresh ink lights up in the colour of its encoder, the playhead runs smoothly
// between the columns and the line glows where it is being played.
const W = 64, H = 24, ROWS = H + 1, X0 = 16, Y1 = 150, CW = 4.5, CH = 5, MAXSEG = 480;
const CELL_X = 8, CELL_Y = 4, MID = 12, SETTLE = 0.25;
const TAU = Math.PI * 2, TOP = 18, DIVS = ['1/4', '1/8', '1/16', '1/32'], SPB = [1, 2, 4, 8];
const TRAIL_A = [1, 0.5, 0.22], TRAIL_W = [2.6, 2.1, 1.7];
const sx = (x) => X0 + x * CW, sy = (y) => Y1 - y * CH;
const mk = () => ({
  data: undefined, n: 0, seg: new Float32Array(MAXSEG * 4),
  hz: new Uint32Array(ROWS * 2), vt: new Uint32Array(W + 1), x: W / 2, y: MID,    // the drawing and the pen as shown
  edit: -9,                                                                       // when the pen was last moved here
  ink: new Float32Array(4), inkEnc: -1,                                           // the stretch drawn by the last turn
  head: X0,                                                                       // where the playhead was last seen
});
const cache = { synth: mk(), drum: mk() };

/** Move the pen d detents along one axis (the rules of the audio side). Returns true when it moved. */
function travel(st, d, alongX, draw, erase, grid) {
  const cur = alongX ? st.x : st.y, cell = alongX ? CELL_X : CELL_Y, max = alongX ? W : H;
  let target = cur + d;
  if (grid) target = (d > 0 ? Math.floor(cur / cell) : Math.ceil(cur / cell)) * cell + d * cell;
  if (target < 0) target = 0; else if (target > max) target = max;
  const dir = target > cur ? 1 : -1, steps = Math.abs(target - cur);
  for (let s = 0; s < steps; s++) {
    const x = st.x, y = st.y;
    if (alongX) {
      const c = dir > 0 ? x : x - 1, i = c >> 5, bit = 1 << (c & 31);
      if (erase) {
        for (let r = 0; r < ROWS; r++) st.hz[r * 2 + i] &= ~bit;
        st.vt[x] = 0; st.vt[x + dir] = 0;
      } else if (draw) st.hz[y * 2 + i] |= bit;
      st.x = x + dir;
    } else {
      if (draw) st.vt[x] |= 1 << (dir > 0 ? y : y - 1);
      st.y = y + dir;
    }
  }
  return steps > 0;
}

/** Take over the drawing the app holds (none yet: the starting drawing, as the audio side makes it). */
function adopt(st, d) {
  st.data = d;
  if (!d || !Array.isArray(d.hz) || !Array.isArray(d.vt)) {
    st.hz.fill(0); st.vt.fill(0); st.x = 16; st.y = MID;
    const rise = [3, 4, 5, -5, -4, -3];
    travel(st, 2, true, true, false, false);
    for (let i = 0; i < rise.length; i++) { travel(st, rise[i], false, true, false, false); travel(st, 2, true, true, false, false); }
  } else {
    for (let i = 0; i < st.hz.length; i++) st.hz[i] = typeof d.hz[i] === 'number' && d.hz[i] === d.hz[i] ? d.hz[i] >>> 0 : 0;
    for (let i = 0; i < st.vt.length; i++) st.vt[i] = typeof d.vt[i] === 'number' && d.vt[i] === d.vt[i] ? (d.vt[i] >>> 0) & 0xffffff : 0;
    st.x = Number.isInteger(d.x) ? Math.max(0, Math.min(W, d.x)) : W / 2;
    st.y = Number.isInteger(d.y) ? Math.max(0, Math.min(H, d.y)) : MID;
  }
  rebuild(st);
}

// Merge the unit edges of the drawing into straight runs (once per change).
function rebuild(st) {
  const seg = st.seg, hz = st.hz, vt = st.vt;
  let n = 0;
  for (let y = 0; y < ROWS && n < MAXSEG; y++) {
    const lo = hz[y * 2], hi = hz[y * 2 + 1];
    if (!lo && !hi) continue;
    for (let x = 0; x < W && n < MAXSEG;) {
      if (!(((x < 32 ? lo : hi) >>> (x & 31)) & 1)) { x++; continue; }
      let e = x + 1;
      while (e < W && (((e < 32 ? lo : hi) >>> (e & 31)) & 1)) e++;
      seg[n * 4] = sx(x); seg[n * 4 + 1] = sy(y); seg[n * 4 + 2] = sx(e); seg[n * 4 + 3] = sy(y); n++;
      x = e;
    }
  }
  for (let x = 0; x <= W && n < MAXSEG; x++) {
    const m = vt[x];
    if (!m) continue;
    for (let y = 0; y < H && n < MAXSEG;) {
      if (!((m >>> y) & 1)) { y++; continue; }
      let e = y + 1;
      while (e < H && ((m >>> e) & 1)) e++;
      seg[n * 4] = sx(x); seg[n * 4 + 1] = sy(y); seg[n * 4 + 2] = sx(x); seg[n * 4 + 3] = sy(e); n++;
      y = e;
    }
  }
  st.n = n;
}

function tag(g, x, letter, enc, dim, hl) {
  g.circle(x, TOP, 5.6 + 1.7 * hl, g.enc(enc, dim ? 'encDim' : enc === 2 && hl < 0.3 ? 'enc' : 'encBright'), { fill: true });
  g.text(letter, x, TOP, { size: 6 + 1.4 * hl, color: g.pal.bg, align: 'center', w: 1.2 });
}

export default {
  draw(g, c) {
    const P = g.pal, p = c.p || {}, v = c.view, a = c.a, d = c.data, x = g.ctx, st = cache[c.inst] || cache.synth;
    if (d !== st.data && (st.data === undefined || a.t - st.edit > SETTLE)) adopt(st, d);
    const gridOn = p.grid >= 0.5, holdOn = p.hold >= 0.5, shift = !!c.shift;
    const h0 = c.hl[0], h1 = c.hl[1], h2 = c.hl[2], h3 = c.hl[3];

    // legend: blue / ochre draw, gray / orange move; with shift blue erases
    tag(g, 18.5, 'X', 0, false, h0); tag(g, 32, 'Y', 1, shift, shift ? 0 : h1);
    g.text(shift ? 'ERASE' : 'DRAW', 43, TOP, { size: 7, color: shift ? g.enc(0, 'encBright') : P.slate });
    tag(g, 107, 'X', 2, shift, shift ? 0 : h2); tag(g, 121, 'Y', 3, shift, shift ? 0 : h3);
    g.text('MOVE', 131, TOP, { size: 7, color: shift ? P.dark : P.slate });
    // shift layer
    const div = Math.max(0, Math.min(3, Math.round(p.div ?? 2))), s1 = shift ? h1 : 0, s2 = shift ? h2 : 0, s3 = shift ? h3 : 0;
    g.text(DIVS[div], 204, TOP + 1, { size: 7.5 * (1 + 0.2 * s1), color: g.enc(1, shift ? 'encBright' : 'enc'), align: 'center', w: 1 + 0.4 * s1 });
    g.pill(241, TOP + 1.5, 30 + 3 * s2, 'GRID', gridOn ? g.enc(2) : g.enc(2, 'encDim'), { active: gridOn, h: 9.5 + 1.5 * s2 });
    g.pill(277, TOP + 1.5, 30 + 3 * s3, 'HOLD', holdOn ? g.enc(3) : g.enc(3, 'encDim'), { active: holdOn, h: 9.5 + 1.5 * s3 });

    // dot lattice
    x.beginPath();
    for (let gy = 0; gy <= H; gy += 4) for (let gx = 0; gx <= W; gx += 8) { const px = sx(gx), py = sy(gy); x.moveTo(px + 1.1, py); x.arc(px, py, 1.1, 0, TAU); }
    x.fillStyle = gridOn ? P.slate : P.dark; x.fill();

    // loop range of the playhead
    const lo = v ? v.lo : -1, hi = v ? v.hi : -1;
    if (hi > lo && lo >= 0) {
      const l = c.ease('lo', sx(lo), 0.06), r = c.ease('hi', sx(hi), 0.06), y = Y1 + 5.5;
      g.poly([l, y - 2, l, y, r, y, r, y - 2], P.slate, { w: 1 });
    }

    // the drawing
    if (st.n) {
      const seg = st.seg;
      x.beginPath();
      for (let i = 0, n = st.n * 4; i < n; i += 4) { x.moveTo(seg[i], seg[i + 1]); x.lineTo(seg[i + 2], seg[i + 3]); }
      x.strokeStyle = P.white; x.lineWidth = 1.4; x.stroke();
    }
    // fresh ink: the stretch the last turn drew, in the colour of its encoder until the highlight fades
    const ih = st.inkEnc >= 0 ? c.hl[st.inkEnc] : 0;
    if (ih > 0.02) {
      x.globalAlpha = ih;
      g.line(sx(st.ink[0]), sy(st.ink[1]), sx(st.ink[2]), sy(st.ink[3]), g.enc(st.inkEnc, 'encBright'), 1.6 + 1.4 * ih);
      x.globalAlpha = 1;
    }

    // playhead: runs on between the reports of the audio side; the notes under it glow, with a short trail
    const playing = !!(v && v.col >= 0 && hi > lo), show = c.ease('play', playing ? 1 : 0, 0.07);
    if (playing) {
      let pos = v.col + v.f + (c.tele ? Math.max(0, a.beat - c.tele.beat) * SPB[div] : 0);
      if (pos > v.col + 2) pos = v.col + 2;
      if (pos >= hi) pos = lo + ((pos - hi) % (hi - lo));
      st.head = pos;
      const pc = Math.floor(pos), lv = Math.min(1, a.level * 1.5), orange = g.enc(3, 'encBright');
      for (let b = 2; b >= 0; b--) {
        const col = pc - b;
        if (col < lo || col >= W) continue;
        const i = col >> 5, bit = col & 31, x0 = sx(col), x1 = b ? sx(col + 1) : sx(pos);
        x.globalAlpha = TRAIL_A[b];
        for (let y = 0; y < ROWS; y++) {
          if (!((st.hz[y * 2 + i] >>> bit) & 1)) continue;
          g.line(x0, sy(y), x1, sy(y), orange, TRAIL_W[b] + (b ? 0 : 1.2 * lv));
          if (b) continue;
          g.circle(x1, sy(y), 2.2 + 1.6 * lv + 1.6 * a.kick, orange, { fill: true });
          if (a.kick > 0.04) { x.globalAlpha = a.kick; g.circle(x1, sy(y), 4 + 8 * (1 - a.kick), orange, { w: 1 }); x.globalAlpha = 1; }
        }
      }
      x.globalAlpha = 1;
    }
    if (show > 0.02) {
      // the line itself, with a faint wake behind it
      const hx = sx(Math.min(W, st.head)), orange = g.enc(3, 'encBright'), top = sy(H) - 3;
      x.fillStyle = orange;
      for (let b = 1; b <= 3; b++) {
        const x0 = Math.max(lo >= 0 ? sx(lo) : X0, hx - b * CW);
        if (x0 < hx) { x.globalAlpha = 0.06 * show; x.fillRect(x0, top, hx - x0, Y1 + 3 - top); }
      }
      x.globalAlpha = show; g.line(hx, top, hx, Y1 + 3, orange, 1.3); x.globalAlpha = 1;
    }

    // pen: glides to its place; the arms of the axis being turned reach out, and a faint rule in the colour
    // of the turned encoder shows the line it travels on
    const qx = c.ease('px', sx(st.x), 0.035), qy = c.ease('py', sy(st.y), 0.035);
    const tx = Math.max(h0, shift ? 0 : h2), ty = shift ? 0 : Math.max(h1, h3), ax = 3 + 3.5 * tx, ay = 3 + 3.5 * ty;
    if (shift) g.dash(qx, sy(H) - 2, qx, Y1 + 2, g.enc(0, 'encBright'), 1, 2, 2);
    else {
      if (tx > 0.02) { x.globalAlpha = 0.45 * tx; g.line(sx(0), qy, sx(W), qy, g.enc(h0 >= h2 ? 0 : 2, 'encBright'), 1); }
      if (ty > 0.02) { x.globalAlpha = 0.45 * ty; g.line(qx, sy(H), qx, sy(0), g.enc(h1 >= h3 ? 1 : 3, 'encBright'), 1); }
      x.globalAlpha = 1;
    }
    g.line(qx - 3.5 - ax, qy, qx - 3.5, qy, g.enc(0, 'encBright'), 1.4); g.line(qx + 3.5, qy, qx + 3.5 + ax, qy, g.enc(0, 'encBright'), 1.4);
    g.line(qx, qy - 3.5 - ay, qx, qy - 3.5, g.enc(1, 'encBright'), 1.4); g.line(qx, qy + 3.5, qx, qy + 3.5 + ay, g.enc(1, 'encBright'), 1.4);
    g.circle(qx, qy, 2.2 + 1.2 * Math.max(tx, ty), P.white, { w: 1.2 });
  },

  enc(i, ticks, c) {
    const grid = c.p.grid >= 0.5, st = cache[c.inst] || cache.synth, t = c.a.t, d = ticks | 0;
    if (c.shift && i !== 0) return false;     // divider, grid and hold are plain parameters
    if (c.data !== st.data && (st.data === undefined || t - st.edit > SETTLE)) adopt(st, c.data);
    const alongX = c.shift || i === 0 || i === 2, erase = !!c.shift, draw = !erase && i < 2, px = st.x, py = st.y;
    if (alongX) c.send('pen', erase ? { dx: ticks, erase: true, grid } : { dx: ticks, draw, grid });
    else c.send('pen', { dy: ticks, draw, grid });
    if (!ticks || !travel(st, d, alongX, draw, erase, grid)) return true;
    rebuild(st); st.edit = t;
    st.inkEnc = draw ? i : -1;
    if (draw) { st.ink[0] = px; st.ink[1] = py; st.ink[2] = st.x; st.ink[3] = st.y; }
    // keep the app's copy in step, so the drawing also survives while the sequencer is off
    const q = c.state && c.state.seq ? c.state.seq[c.inst] : null;
    if (q && c.def && q.type === c.def.id) {
      q.data = st.data = { w: W, h: H, hz: Array.from(st.hz), vt: Array.from(st.vt), x: st.x, y: st.y };
      if (c.app && c.app.store) c.app.store.touch();
    }
    return true;
  },
};
