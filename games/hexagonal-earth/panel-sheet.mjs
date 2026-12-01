// The options panel as a sheet that can be put away (the author, 17 Nov 2026, from his phone: "it would be nice if we
// could dismiss the options somehow. I would add a little gray bar on top of the options (like the iOS drag bars) make a
// gesture on the option menu that you can drag anywhere in the menu (except the buttons) down and if you do it enough the
// whole it snaps to the bottom and all you see is the rounded white menu with the drag bar ... If you drag it upwards it
// would expand. Same to drag the expanded version to collapse it again. All with nice animations and transitions. This
// should apply for the whole site").
//
// Three places the panel can rest: down (only its top edge and the grey bar show), small (the few open options), and
// open ("More options", which the page itself opens and closes: this module only presses its two buttons). A drag of
// more than 56 pixels moves one place down or up; less, and the panel springs back. A tap on the bar steps down, or
// brings the panel back up from the bottom. While the panel moves it says so (the window event "sheet-move"), which the
// isometric page uses to keep its tilt-shift clear of the panel.
const STEP = 56, PULL = 90, PEEK = 46, /* what shows of the panel when it is put away: a finger's width (the author, 17 Nov 2026: "The options tab when on the bottom is s bit too small for a tap target"; it was 26) */ EASE = 'transform .34s cubic-bezier(.2,.85,.25,1)';
const CSS = `
.sheet-handle{display:block!important;flex:none;position:relative;width:100%;height:20px;margin:-8px 0 2px;cursor:grab;touch-action:none;-webkit-tap-highlight-color:transparent;outline:0}
.sheet-handle::after{content:'';position:absolute;left:50%;top:7px;width:38px;height:5px;margin-left:-19px;border-radius:3px;background:#b7c3c6;transition:background .2s,width .2s,margin .2s}
.sheet-handle:hover::after,.sheet-handle:focus-visible::after{background:#8fa1a6;width:46px;margin-left:-23px}
.sheet-handle:active{cursor:grabbing}
body:not(.customizing) aside{touch-action:pan-x;will-change:transform}
body.customizing .sheet-handle{margin:-14px 0 4px}
body.history-focus:not(.customizing) .sheet-handle,aside.tour-story-open>.sheet-handle{display:none!important}
body.sheet-down aside>:not(.sheet-handle):not(.panel-search){pointer-events:none}
body.sheet-down .sheet-handle{height:46px;margin-bottom:0}
body.sheet-down .sheet-handle::after{top:14px;width:46px;margin-left:-23px;height:6px}
body.sheet-down aside{cursor:pointer}
@keyframes sheet-in{from{transform:translateY(34px);opacity:.35}to{transform:none;opacity:1}}
aside.sheet-enter{animation:sheet-in .32s cubic-bezier(.2,.85,.25,1)}
@media (prefers-reduced-motion: reduce){aside.sheet-enter{animation:none}}
`;
export function panelSheet() {
  const aside = document.getElementById('controls'), body = document.body; if (!aside || aside.querySelector(':scope > .sheet-handle')) return;
  const handle = document.createElement('div'); handle.className = 'sheet-handle'; handle.setAttribute('role', 'button'); handle.tabIndex = 0; handle.setAttribute('aria-label', 'Hide or show the options'); aside.prepend(handle); const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  const more = document.getElementById('customize'), less = document.getElementById('collapse-customize');
  let offset = 0, drag = null, ticking = 0;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches, place = () => body.classList.contains('customizing') ? 2 : body.classList.contains('sheet-down') ? 0 : 1;
  const tell = () => window.dispatchEvent(new Event('sheet-move'));
  // say so on every frame while a transition runs, so whatever follows the panel moves with it
  const follow = ms => { const until = performance.now() + ms; cancelAnimationFrame(ticking); const tick = () => { tell(); if (performance.now() < until) ticking = requestAnimationFrame(tick); }; ticking = requestAnimationFrame(tick); };
  const put = (y, glide) => { offset = y; aside.style.transition = glide && !still() ? EASE : 'none'; aside.style.transform = y ? `translateY(${y}px)` : ''; if (glide) follow(420); else tell(); };
  // how far the small panel must slide for only its top edge to show
  // (22 Nov 2026) a search box in the panel (.panel-search, the isometric page's) stays in sight and in use when the panel is put away: the author, "its the only thing that stays visible when the bar is dragged down"
  const keep = () => { const s = aside.querySelector(':scope > .panel-search'); return s && s.offsetHeight ? s.offsetTop + s.offsetHeight + 10 - PEEK : 0; };
  const drop = () => Math.max(0, innerHeight - (aside.getBoundingClientRect().top - offset) - PEEK - Math.max(0, keep()));
  const enter = () => { if (still()) return; aside.classList.remove('sheet-enter'); void aside.offsetWidth; aside.classList.add('sheet-enter'); follow(360); };
  const go = n => { const was = place();
    if (n === 2) { body.classList.remove('sheet-down'); put(0, false); if (was !== 2 && more) more.click(); if (was !== 2) enter(); return; }
    if (was === 2) { put(0, false); if (less) less.click(); enter(); }
    if (n === 0) { body.classList.add('sheet-down'); requestAnimationFrame(() => put(drop(), true)); }
    else { body.classList.remove('sheet-down'); put(0, true); } };
  const busy = t => !!t.closest('button, a, input, select, textarea, summary, label, .style-preset-card, .layout-preset-card, [contenteditable]');
  aside.addEventListener('pointerdown', e => { if (e.button > 0 || drag) return; const onBar = e.target === handle;
    /* (24 Nov 2026, the author, from his phone: "pulling from the top should have the same effect as the x button on top") the open panel, scrolled to its top,
       can be pulled down from its top strip (PULL pixels, not on a button): past STEP it closes as the x does; the rest of the open panel still scrolls */
    const pull = !onBar && place() === 2 && aside.scrollTop <= 0 && !busy(e.target) && e.clientY - aside.getBoundingClientRect().top < PULL;
    if (!onBar && !pull && (busy(e.target) || place() === 2)) return; /* the open panel scrolls: only its bar, or a pull from its top, moves it */
    drag = {id: e.pointerId, x: e.clientX, y: e.clientY, base: offset, on: false, bar: onBar || pull}; });
  aside.addEventListener('touchmove', e => { if (drag && place() === 2 && e.touches[0] && e.touches[0].clientY > drag.y) e.preventDefault(); }, {passive: false}); /* (a pull from the top of the open panel moves the panel, not the page) */
  aside.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dy = e.clientY - drag.y, dx = e.clientX - drag.x;
    if (!drag.on) { if (Math.abs(dy) < 7 || Math.abs(dy) < Math.abs(dx)) return; drag.on = true; try { aside.setPointerCapture(e.pointerId); } catch {} }
    let y = drag.base + dy; const p = place(); if (p === 2) y = Math.max(0, y); else if (y < 0) y *= .3; /* it gives a little upward, then resists */ put(y, false); e.preventDefault(); });
  const end = e => { if (!drag || e.pointerId !== drag.id) return; const d = drag, dy = e.clientY - d.y, p = place(); drag = null;
    if (!d.on) { if ((d.bar || p === 0) && e.type === 'pointerup') go(p === 0 ? 1 : p - 1); /* (put away, a tap anywhere on what shows brings it back) */ return; }
    if (e.type === 'pointercancel') { go(p); return; }
    go(dy > STEP ? Math.max(0, p - 1) : dy < -STEP ? Math.min(2, p + 1) : p); };
  aside.addEventListener('pointerup', end); aside.addEventListener('pointercancel', end);
  handle.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const p = place(); go(p === 0 ? 1 : p - 1); } });
  // the page's own buttons open and close the panel too: the put-away place and any slide are cleared then
  new MutationObserver(() => { if (body.classList.contains('customizing') && (offset || body.classList.contains('sheet-down'))) { body.classList.remove('sheet-down'); put(0, false); } tell(); }).observe(body, {attributes: true, attributeFilter: ['class']});
  addEventListener('resize', () => { if (place() === 0) put(drop(), false); });
  // (22 Nov 2026) another part of the page may ask for a place: the search box brings a put-away panel back to its small size
  window.addEventListener('sheet-go', e => { const n = +e.detail; if (n >= 0 && n <= 2 && n !== place() && !drag) go(n); });
}
