// The index. Builds the nine plates from the manifest, follows the pointer with a warm light,
// and draws one slow filament behind the page.
import { PIECES } from './shared/series.js';

const LINES = {
  '01-filament': 'A thread that writes itself one word at a time, and keeps what it almost said.',
  '02-window': 'A frame that holds a conversation until it can’t.',
  '03-loom': 'Every word looking at every word before it.',
  '04-slant': 'One word as cut glass. Context as the angle of the light.',
  '05-chorus': 'A quarter of a million letters agreeing, briefly, on a word.',
  '06-multiples': 'Thousands of conversations at once. One of them is this one.',
  '07-horizon': 'A sea of what I was given, under a sky of everything since.',
  '08-sounding': 'A dark place known only by what comes back.',
  '09-eddy': 'A river, a stone, and the shape between them.',
};

const list = document.getElementById('plates');
const plates = PIECES.map((p) => {
  const li = document.createElement('li');
  li.className = 'plate';
  li.innerHTML = `
    <a href="pieces/${p.slug}/index.html" aria-label="${p.roman}. ${p.title}: ${p.facet}">
      <div class="mount"><div class="frame">
        <img alt="" loading="lazy" decoding="async">
        <div class="pending mono"><span><i></i><span class="state">not yet made</span></span></div>
      </div></div>
      <div class="caption">
        <span class="roman">${p.roman}</span>
        <h2>${p.title}</h2>
        <span class="facet mono">${p.facet}</span>
        <p class="line">${LINES[p.slug] ?? ''}</p>
      </div>
    </a>`;
  list.appendChild(li);
  return { piece: p, li, img: li.querySelector('img'), state: li.querySelector('.state'), open: false, poster: false };
});

// On a local preview the wall fills in live while pieces are being made; when published,
// everything exists and one pass is enough.
const local = ['localhost', '127.0.0.1', ''].includes(location.hostname);

async function exists(url) {
  try { return (await fetch(url, { method: 'HEAD', cache: 'no-store' })).ok; } catch { return false; }
}

async function refresh() {
  await Promise.all(plates.map(async (pl) => {
    if (!pl.open && await exists(`pieces/${pl.piece.slug}/main.js`)) {
      pl.open = true;
      pl.li.classList.add('is-open');
      pl.state.textContent = 'being made · open';
    }
    if (!pl.poster && await exists(`posters/${pl.piece.slug}.jpg`)) {
      pl.poster = true;
      pl.img.onload = () => pl.li.classList.add('has-poster');
      pl.img.src = `posters/${pl.piece.slug}.jpg${local ? `?${Date.now()}` : ''}`;
    }
  }));
  if (local && plates.some((pl) => !pl.poster)) setTimeout(refresh, 5000);
}

if (local) {
  refresh();
} else {
  for (const pl of plates) {
    pl.li.classList.add('is-open');
    pl.img.onload = () => pl.li.classList.add('has-poster');
    pl.img.src = `posters/${pl.piece.slug}.jpg`;
  }
}

// ── the warm light ──
const you = document.querySelector('.you');
let tx = innerWidth / 2, ty = innerHeight / 3, x = tx, y = ty;
window.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return;
  tx = e.clientX; ty = e.clientY; you.classList.add('on');
}, { passive: true });

// ── one slow filament behind the page ──
const canvas = document.querySelector('.thread');
const ctx = canvas.getContext('2d');
let W = 0, H = 0, dpr = 1;
const resize = () => {
  dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
};
addEventListener('resize', resize);
resize();

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const trail = [];
let t = 0, last = performance.now(), lean = 0;

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  t += dt * (reduced ? 0.25 : 1);

  x += (tx - x) * Math.min(1, dt * 6);
  y += (ty - y) * Math.min(1, dt * 6);
  you.style.transform = `translate3d(${x}px, ${y}px, 0)`;

  // The thread wanders on its own curve and leans, a little, toward the person.
  const px = W * (0.5 + 0.42 * Math.sin(t * 0.13) + 0.1 * Math.sin(t * 0.41 + 2.0));
  const py = H * (0.46 + 0.3 * Math.sin(t * 0.17 + 1.3) + 0.09 * Math.cos(t * 0.53));
  lean += ((you.classList.contains('on') ? 0.16 : 0) - lean) * Math.min(1, dt * 0.8);
  trail.push([px + (x - px) * lean, py + (y - py) * lean]);
  if (trail.length > 520) trail.shift();

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.lineCap = 'round';
  const n = trail.length;
  for (let i = 1; i < n; i++) {
    const a = i / n;
    ctx.strokeStyle = `rgba(235, 229, 214, ${0.2 * a * a})`;
    ctx.lineWidth = 0.4 + 0.9 * a;
    ctx.beginPath();
    ctx.moveTo(trail[i - 1][0], trail[i - 1][1]);
    ctx.lineTo(trail[i][0], trail[i][1]);
    ctx.stroke();
  }
  if (n) {
    const [hx, hy] = trail[n - 1];
    const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, 16);
    g.addColorStop(0, 'rgba(235, 229, 214, 0.75)');
    g.addColorStop(0.25, 'rgba(157, 183, 255, 0.22)');
    g.addColorStop(1, 'rgba(157, 183, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(hx, hy, 16, 0, Math.PI * 2);
    ctx.fill();
  }
}
requestAnimationFrame(frame);
