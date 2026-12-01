const grid = document.getElementById('grid');
const empty = document.getElementById('empty');
const search = document.getElementById('search');
const tagRow = document.getElementById('tag-row');
const modelGrid = document.getElementById('model-grid');
const resultCount = document.getElementById('result-count');
let activeTag = '';
let activeModel = '';
let query = '';

function applyFilters() {
  let visible = 0;
  for (const card of grid.querySelectorAll('.card')) {
    const tags = (card.dataset.tags || '').split(' ');
    const matchTag = !activeTag || tags.includes(activeTag);
    const matchModel = !activeModel || card.dataset.model === activeModel;
    const matchSearch = !query || (card.dataset.search || '').includes(query);
    const show = matchTag && matchModel && matchSearch;
    card.style.display = show ? '' : 'none';
    if (show) visible++;
  }
  empty.hidden = visible !== 0;
  empty.querySelector('p').textContent = grid.querySelector('.card') ? 'No projects match that search.' : 'Tests coming soon.';
  resultCount.textContent = `${visible} project${visible === 1 ? '' : 's'}`;
}

search.addEventListener('input', () => {
  query = search.value.trim().toLowerCase();
  applyFilters();
});

tagRow.addEventListener('click', (e) => {
  const btn = e.target.closest('.tag-filter');
  if (!btn) return;
  activeTag = btn.dataset.tag;
  tagRow.querySelectorAll('.tag-filter').forEach((b) => b.classList.toggle('active', b === btn));
  applyFilters();
});

(() => {
  const cards = [...grid.querySelectorAll('.card')];
  const counts = new Map();
  for (const c of cards) {
    const m = c.dataset.model;
    if (!counts.has(m)) counts.set(m, { n: 0, badge: c.querySelector('.badge')?.textContent.trim() || m, titles: new Set() });
    const e = counts.get(m); e.n++; e.titles.add(c.querySelector('h3')?.textContent.trim());
  }
  const setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setText('stat-tests', cards.length);
  setText('stat-models', counts.size);
  if (!modelGrid) return;
  let i = 0;
  for (const [m, e] of counts) {
    i++;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'model-card';
    b.dataset.modelFilter = m;
    const top = document.createElement('span'); top.className = 'model-card-top';
    top.innerHTML = `<span>${String(i).padStart(2, '0')} · ${e.n} test${e.n === 1 ? '' : 's'}</span><span class="model-card-arrow" aria-hidden="true">↗</span>`;
    const name = document.createElement('span'); name.className = 'model-card-name'; name.textContent = e.badge;
    const sub = document.createElement('span'); sub.className = 'model-card-sub'; sub.textContent = [...e.titles].join(', ');
    b.append(top, name, sub);
    modelGrid.appendChild(b);
  }
})();

modelGrid?.addEventListener('click', (e) => {
  const btn = e.target.closest('.model-card');
  if (!btn) return;
  const same = btn.classList.contains('active');
  activeModel = same ? '' : btn.dataset.modelFilter;
  modelGrid.querySelectorAll('.model-card').forEach((button) => {
    button.classList.toggle('active', !same && button === btn);
  });
  applyFilters();
  document.getElementById('tests').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

applyFilters();

(() => {
  const box = document.getElementById('visitor-count');
  if (!box) return;
  const fmt = new Intl.NumberFormat();
  const el = {
    online: document.querySelectorAll('[data-vc="online"]'),
    views: document.querySelectorAll('[data-vc="views"]'),
    visitors: document.querySelectorAll('[data-vc="visitors"]'),
  };
  const dots = document.querySelectorAll('.live-dot');
  let vid = '';
  try {
    vid = localStorage.getItem('g4a-vid') || '';
    if (!vid) {
      vid = crypto.randomUUID();
      localStorage.setItem('g4a-vid', vid);
    }
  } catch {
    vid = crypto.randomUUID();
  }
  let reconnect = false;
  let ping;
  function connect() {
    const ws = new WebSocket(`wss://model-tests-visitors.jazib5876.workers.dev/ws?vid=${encodeURIComponent(vid)}${reconnect ? '&r=1' : ''}`);
    ws.addEventListener('open', () => {
      reconnect = true;
      box.classList.remove('offline');
      dots.forEach((d) => d.classList.remove('offline'));
      ping = setInterval(() => ws.readyState === 1 && ws.send('ping'), 30000);
    });
    ws.addEventListener('message', (e) => {
      if (e.data === 'pong') return;
      const d = JSON.parse(e.data);
      for (const k of Object.keys(el)) el[k].forEach((n) => { n.textContent = fmt.format(d[k]); });
    });
    ws.addEventListener('close', () => {
      clearInterval(ping);
      box.classList.add('offline');
      dots.forEach((d) => d.classList.add('offline'));
      setTimeout(connect, 3000);
    });
  }
  connect();
})();

(() => {
  const touch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (touch) document.documentElement.classList.add('touch');
  const frames = [...document.querySelectorAll('.embed-stage iframe')];
  for (const frame of frames) {
    const stage = frame.parentElement;
    frame.dataset.src = frame.getAttribute('src');
    frame.removeAttribute('loading');
    frame.setAttribute('src', 'about:blank');
    if (!touch) continue;
    const shield = document.createElement('button');
    shield.type = 'button';
    shield.className = 'embed-shield';
    shield.innerHTML = '<span>Tap to play</span>';
    shield.addEventListener('click', () => stage.classList.add('is-active'));
    stage.appendChild(shield);
  }
  const io = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) {
        if (target.getAttribute('src') !== target.dataset.src) target.setAttribute('src', target.dataset.src);
      } else {
        target.parentElement.classList.remove('is-active');
        if (target.getAttribute('src') !== 'about:blank') target.setAttribute('src', 'about:blank');
      }
    }
  }, { rootMargin: touch ? '100px 0px' : '200px 0px' });
  frames.forEach((frame) => io.observe(frame));
})();

(() => {
  const header = document.getElementById('site-header');
  const onScroll = () => header?.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
})();

(() => {
  const track = document.getElementById('ticker-track');
  if (!track) return;
  const names = [...new Set([...document.querySelectorAll('#grid .card')].map((c) => c.querySelector('.badge')?.textContent.trim()).filter(Boolean))];
  const mark = '<svg class="mark" viewBox="0 0 32 32"><g stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M16 5v22M5 16h22M8.2 8.2l15.6 15.6M23.8 8.2 8.2 23.8"/></g></svg>';
  const half = names.concat(names).map((n) => `<span class="ticker-item">${n.replace(/</g, '&lt;')}${mark}</span>`).join('');
  track.innerHTML = half + half;
})();

(() => {
  const cv = document.getElementById('hero-canvas');
  const host = document.getElementById('hero-inner');
  if (!cv || !host || !cv.getContext) return;
  const ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const THEMES = {
    light: {
      stroke: 'rgba(20,20,19,0.10)',
      base: ['#FFFFFF', '#ECE9DF', '#DCD7C9'],
      clay: ['#D97757', '#B4532F', '#9A4527'],
      ink: ['#141413', '#2B2A27', '#3D3D3A'],
      sand: ['#F0EEE6', '#E1DDD0', '#CFC9B8'],
    },
    dark: {
      stroke: 'rgba(250,249,245,0.07)',
      base: ['#2C2B28', '#211F1D', '#181715'],
      clay: ['#E08A6B', '#C2633F', '#9A4527'],
      ink: ['#F3F1EA', '#D6D2C4', '#B9B4A4'],
      sand: ['#3A3934', '#2E2D2A', '#242321'],
    },
  };
  let C = THEMES[document.documentElement.dataset.theme] || THEMES.light;
  document.addEventListener('themechange', () => {
    C = THEMES[document.documentElement.dataset.theme] || THEMES.light;
    if (reduce) draw(performance.now());
  });
  let W = 0, H = 0, N = 20, tw = 0, th = 0, ox = 0, oy = 0, amp = 0, step = 0, mobile = false;
  let accents = new Map();
  const ptr = { x: 0, y: 0, tx: 0, ty: 0, on: false };
  const ripples = [];
  let visible = true, t0 = performance.now();

  function seedAccents() {
    accents = new Map();
    let s = 7;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < N * N * 0.07; k++) {
      const i = Math.floor(rnd() * N), j = Math.floor(rnd() * N);
      accents.set(i * N + j, rnd() < 0.35 ? 'ink' : 'sand');
    }
  }

  function size() {
    const r = cv.getBoundingClientRect();
    W = r.width; H = r.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    mobile = W < 700;
    N = mobile ? 13 : 18;
    const fieldW = mobile ? W * 0.94 : Math.min(W * 0.5, 700);
    tw = fieldW / N; th = tw / 2;
    amp = tw * (mobile ? 1.6 : 1.9);
    step = th * 0.5;
    ox = mobile ? W / 2 : W - fieldW / 2 - 8;
    oy = (H - N * th) / 2 + amp * (mobile ? 0.15 : 0.45);
    seedAccents();
  }

  function heightAt(i, j, t, gi, gj) {
    let h = amp * (0.5 + 0.5 * Math.sin(i * 0.42 + t * 0.9) * Math.cos(j * 0.36 - t * 0.7));
    const di = i - gi, dj = j - gj, d2 = di * di + dj * dj;
    h += amp * 1.5 * Math.exp(-d2 / 5);
    const d = Math.sqrt(d2);
    for (const r of ripples) {
      const age = t - r.t;
      const rd = Math.hypot(i - r.i, j - r.j);
      h += amp * 1.6 * Math.exp(-((rd - age * 9) ** 2) / 2.2) * Math.exp(-age * 1.1);
    }
    return { h: Math.max(0, Math.round(h / step) * step), d };
  }

  function face(pts, fill) {
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    for (let k = 2; k < pts.length; k += 2) ctx.lineTo(pts[k], pts[k + 1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.stroke();
  }

  function toGrid(mx, my) {
    const a = (mx - ox) / (tw / 2), b = (my - oy + amp * 0.8) / (th / 2);
    return [(a + b - 1) / 2, (b - a - 1) / 2];
  }

  function draw(now) {
    const t = (now - t0) / 1000;
    for (let k = ripples.length - 1; k >= 0; k--) if (t - ripples[k].t > 3.2) ripples.splice(k, 1);
    if (!ptr.on) {
      ptr.tx = (N - 1) / 2 + Math.sin(t * 0.55) * N * 0.32;
      ptr.ty = (N - 1) / 2 + Math.cos(t * 0.42) * N * 0.32;
    }
    ptr.x += (ptr.tx - ptr.x) * 0.12;
    ptr.y += (ptr.ty - ptr.y) * 0.12;
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = C.stroke;
    for (let s = 0; s <= 2 * (N - 1); s++) {
      for (let i = Math.max(0, s - N + 1); i <= Math.min(s, N - 1); i++) {
        const j = s - i;
        const { h, d } = heightAt(i, j, t, ptr.x, ptr.y);
        const x = ox + (i - j) * tw / 2, y = oy + (i + j) * th / 2;
        const pal = d < 1.6 ? C.clay : (C[accents.get(i * N + j)] || C.base);
        const top = y - h;
        face([x - tw / 2, top + th / 2, x, top + th, x, y + th, x - tw / 2, y + th / 2], pal[1]);
        face([x + tw / 2, top + th / 2, x, top + th, x, y + th, x + tw / 2, y + th / 2], pal[2]);
        face([x, top, x + tw / 2, top + th / 2, x, top + th, x - tw / 2, top + th / 2], pal[0]);
      }
    }
  }

  function loop(now) {
    if (visible) draw(now);
    if (!reduce) requestAnimationFrame(loop);
  }

  host.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const r = cv.getBoundingClientRect();
    const [gi, gj] = toGrid(e.clientX - r.left, e.clientY - r.top);
    const inside = gi > -3 && gj > -3 && gi < N + 2 && gj < N + 2;
    ptr.on = inside;
    if (inside) { ptr.tx = gi; ptr.ty = gj; }
  });
  host.addEventListener('pointerleave', () => { ptr.on = false; });
  cv.addEventListener('pointerdown', (e) => {
    const r = cv.getBoundingClientRect();
    const [gi, gj] = toGrid(e.clientX - r.left, e.clientY - r.top);
    ripples.push({ i: gi, j: gj, t: (performance.now() - t0) / 1000 });
    if (ripples.length > 6) ripples.shift();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(cv);
  }
  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { size(); if (reduce) draw(performance.now()); }, 120); });
  size();
  ptr.x = ptr.tx = (N - 1) / 2; ptr.y = ptr.ty = (N - 1) / 2;
  draw(performance.now());
  if (!reduce) requestAnimationFrame(loop);
})();

(() => {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const apply = (t, save) => {
    root.dataset.theme = t;
    if (meta) meta.content = t === 'dark' ? '#131312' : '#FAF9F5';
    btn.setAttribute('aria-pressed', String(t === 'dark'));
    if (save) { try { localStorage.setItem('mt-theme', t); } catch (e) {} }
    document.dispatchEvent(new Event('themechange'));
  };
  apply(root.dataset.theme === 'dark' ? 'dark' : 'light', false);
  btn.addEventListener('click', () => apply(root.dataset.theme === 'dark' ? 'light' : 'dark', true));
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', (e) => {
    let saved = null;
    try { saved = localStorage.getItem('mt-theme'); } catch (err) {}
    if (!saved) apply(e.matches ? 'dark' : 'light', false);
  });
})();
