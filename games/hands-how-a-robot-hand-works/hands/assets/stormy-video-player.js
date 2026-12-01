/* Shared inspection player — THE YOUTUBE PLAYER, one to one (owner, 2026-09-23: "copy YT ui 1-1 … we will use it a
 * lot later … show the HIGHLIGHTS and SECTIONS in it correctly, nice/cleaner gentle colored"). Existing real <video>
 * (or an <audio>-only source shown with `frames`), YouTube's glass control pills and red scrubber; React refs,
 * events, source policy and autoplay stay with the page. No source copying, invented quality choices, or synthetic frames.
 * API: thumbnails=[{time,src}] (hover previews), frameRate (known source fps; default 30), seek(seconds), readonly enhanced;
 *      chapters=[{start,title,key,tone}] — the bar splits into segments with YouTube's gaps, each in its own deeper colour
 *        (a quiet tint) with its name above it; the one `key` chapter carries a small "Key" tag and a slightly stronger
 *        tint; the current one is named beside the clock, ⏭ goes to the next, the chapter name opens the panel;
 *      <… slot="picture"> — any element as the picture over an audio source (a call that shared no screen shows the
 *        cards its canvas drew); it sits under the controls and never takes a click;
 *      highlights=[{time,label,tone}] — gentle coloured marks on the bar (tone: sky|mint|amber|rose|violet), named on hover
 *        and listed under their chapter;
 *      frames=[{time,src}] — stills shown AS the picture (a call's shared screen over its audio track).
 *      durationHint (seconds) — the length when the media cannot say (a MediaRecorder webm reports Infinity).
 *      Attribute `title` puts YouTube's title line on the picture.
 *      CSS `--stormy-player-stage` — the stage behind the picture (default black). A light screen share sets it light,
 *        so a picture that is not exactly the stage's shape never sits in black bands at the rounded corners.
 *      Attribute `docked` (owner, 2026-09-26: "make sure chapters are by default on the right, no click required") —
 *        a chaptered player lays its chapters BESIDE the picture, always open, on the page's own light ground; under
 *        the picture when the player is narrower than 640px. The player then takes its own height:
 *        `--stormy-player-ratio` is the picture's shape (default 16/9), `--stormy-player-radius` its corners (12px),
 *        `--stormy-player-screen` hides the picture and controls (`hidden`) while the chapters already show.
 *      Attribute `ambient` (off by default) — a soft blurred glow of the playing picture around the player. It is
 *        drawn 4 times a second from the playing <video>, stops when the film is paused, hidden or removed, and
 *        draws nothing for cross-origin media that would taint the canvas. Not for `docked` or full screen.
 * event: playerready; slot="events" for evidence.
 * SPEED (owner, 2026-09-22): the speed button and K cycle 1 → 1.5 → 2 → 3 → 4 → 8×, Shift+K / < back, > forward; Space
 * plays and pauses (a YouTube-style bezel says which). A sideways trackpad swipe (or Shift+wheel) over the picture
 * scrubs — a full width is a quarter of the recording, so a flick moves you, never throws you to the end.
 * NICER (owner, 2026-11-14: "develop our YouTube player to be more like YouTube and much nicer"): the controls sit in
 * glass pills; the played bar moves every frame while the film plays (one requestAnimationFrame loop that stops when
 * the film is paused, ended, idle or hidden); each control has its own tooltip with its key; the clock is a button
 * (elapsed / total, or time left); a spinner shows while the film waits for data; at the end, play becomes replay.
 * TOUCH: a tap shows or hides the controls (it does not pause) with large back 10 / play / forward 10 keys in the
 * centre; a double tap on the left or right third seeks 10 s. A mouse double click still goes full screen.
 * CAPTIONS: the <video> is in the light DOM, so ONE <style data-stormy-player> goes into the document head (or the
 * shadow root the player lives in) with the `::cue` look: white words on a dark translucent box.
 */
(() => {
  if (customElements.get('stormy-video-player')) return;
  const players = new Set();
  let activePlayer = null;
  let previewOwner = null;
  // EVERY ICON IS DRAWN HERE — filled shapes on a 24 grid, a round 2px line where a shape needs one.
  const line = (d, width = 2.1) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const SPEAKER = '<path d="M3 9.75c0-.69.56-1.25 1.25-1.25H7.4l4.36-3.74A.75.75 0 0 1 13 5.33v13.34a.75.75 0 0 1-1.24.57L7.4 15.5H4.25C3.56 15.5 3 14.94 3 14.25Z"/>';
  const TEN = '<text x="12" y="15.9" text-anchor="middle" font-size="6.8" font-weight="700" font-family="system-ui,-apple-system,sans-serif">10</text>';
  const icons = {
    play: '<path d="M8 5.5v13a1 1 0 0 0 1.53.85l10.4-6.5a1 1 0 0 0 0-1.7L9.53 4.65A1 1 0 0 0 8 5.5Z"/>',
    pause: '<rect x="6" y="5" width="4.2" height="14" rx="1.3"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.3"/>',
    replay: `${line('M12 6.5a6.5 6.5 0 1 1-6.5 6.5', 2.2)}<path d="M12.7 2.6v7.8L7.3 6.5Z"/>`,
    back: `${line('M12 6.5a6.5 6.5 0 1 1-6.5 6.5', 1.9)}<path d="M12.6 2.9v7.2L7.6 6.5Z"/>${TEN}`,
    forward: `${line('M12 6.5a6.5 6.5 0 1 0 6.5 6.5', 1.9)}<path d="M11.4 2.9v7.2l5-3.6Z"/>${TEN}`,
    next: '<path d="M5.5 6.1v11.8a.9.9 0 0 0 1.42.73l8.3-5.9a.9.9 0 0 0 0-1.46l-8.3-5.9a.9.9 0 0 0-1.42.73Z"/><rect x="16.6" y="5" width="2.4" height="14" rx="1.2"/>',
    volume: `${SPEAKER}${line('M16.2 9.3a3.8 3.8 0 0 1 0 5.4M18.9 6.6a7.6 7.6 0 0 1 0 10.8')}`,
    low: `${SPEAKER}${line('M16.2 9.3a3.8 3.8 0 0 1 0 5.4')}`,
    mute: `${SPEAKER}${line('m16 9.1 5.8 5.8m0-5.8L16 14.9')}`,
    fullscreen: line('M4.5 9V5.5a1 1 0 0 1 1-1H9M15 4.5h3.5a1 1 0 0 1 1 1V9M19.5 15v3.5a1 1 0 0 1-1 1H15M9 19.5H5.5a1 1 0 0 1-1-1V15', 2.2),
    exitfullscreen: line('M9 4.5V8a1 1 0 0 1-1 1H4.5M19.5 9H16a1 1 0 0 1-1-1V4.5M15 19.5V16a1 1 0 0 1 1-1h3.5M4.5 15H8a1 1 0 0 1 1 1v3.5', 2.2),
    captions: '<rect x="2.5" y="5" width="19" height="14" rx="3.2"/><path d="M10.7 10.3a2.15 2.15 0 1 0 0 3.4M17 10.3a2.15 2.15 0 1 0 0 3.4" fill="none" stroke="#161616" stroke-width="1.7" stroke-linecap="round"/>',
    chapters: [6.5, 12, 17.5].map(y => `<circle cx="4.6" cy="${y}" r="1.45"/><rect x="8.4" y="${y - 1.1}" width="12.6" height="2.2" rx="1.1"/>`).join(''),
    close: line('M6.5 6.5l11 11M17.5 6.5l-11 11', 2.2),
    chevron: line('m9.5 6.5 5.5 5.5-5.5 5.5', 2.2),
    skip: '<path d="M2.5 7.6v8.8a.6.6 0 0 0 .95.49l6.1-4.4a.6.6 0 0 0 0-.98l-6.1-4.4a.6.6 0 0 0-.95.49Z"/><path d="M8.5 7.6v8.8a.6.6 0 0 0 .95.49l6.1-4.4a.6.6 0 0 0 0-.98l-6.1-4.4a.6.6 0 0 0-.95.49Z"/><path d="M14.5 7.6v8.8a.6.6 0 0 0 .95.49l6.1-4.4a.6.6 0 0 0 0-.98l-6.1-4.4a.6.6 0 0 0-.95.49Z"/>',
  };
  const svg = name => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">${icons[name]}</svg>`;
  const setIcon = (el, name) => { if (el.dataset.icon !== name) { el.dataset.icon = name; el.innerHTML = svg(name); } };
  const clock = value => {
    const s = Math.max(0, Math.floor(Number.isFinite(value) ? value : 0));
    return s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };
  const escape = text => String(text ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // GENTLE TONES — a highlight is a soft mark, never an alarm. One colour per kind of moment.
  const TONES = { sky: '#8ecdf5', mint: '#8fdcb0', amber: '#f6cf7a', rose: '#f5a9b8', violet: '#c3b5f7' };
  const tone = name => TONES[name] || TONES.sky;
  // CHAPTER COLOURS — deeper than the highlight marks (owner, 2026-09-23: "color code the line of the player a bit
  // deeper so the user can see the section"). One per chapter, in order; a chapter may name its own `tone`.
  // Muted, not loud (owner, same evening: "way too much, not Cursor or professional"): a chapter reads by its gap,
  // its name and a quiet tint — never a glow or a filled pill.
  const CHAPTER_TONES = ['#7aa3d4', '#78b89a', '#c7a86f', '#9d93d4', '#c893a3', '#72b2ba'];
  const CHAPTER_NAMED = { sky: '#7aa3d4', mint: '#78b89a', amber: '#c7a86f', violet: '#9d93d4', rose: '#c893a3' };
  const RATES = [1, 1.5, 2, 3, 4, 8];
  const stepRate = (v, dir) => { const i = RATES.findIndex(r => r >= v.playbackRate - 1e-6); const at = i < 0 ? RATES.length - 1 : i; return RATES[(at + dir + RATES.length) % RATES.length]; };
  const button = (name, label, shortcut = '', hidden = false) => `<button ${hidden ? 'hidden' : ''} type="button" data-action="${name}" aria-label="${label}" data-tip="${label}${shortcut ? ` (${shortcut})` : ''}">${svg(name)}</button>`;
  const timed = (rows, key) => Array.isArray(rows) ? rows.filter(r => r && Number.isFinite(Number(r[key]))).map(r => ({ ...r, [key]: Number(r[key]) })).sort((a, b) => a[key] - b[key]) : [];
  const STILL = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  /** How far `t` is through segment `s`, 0..1. */
  const part = (t, s) => Math.max(0, Math.min(1, (t - s.start) / ((s.end - s.start) || 1)));
  /** A bar fill is a scaleX, never a width: it moves between pixels and costs no layout. Written only when it changed. */
  const scale = (el, f) => { const v = `scaleX(${f.toFixed(5)})`; if (el._scale !== v) { el._scale = v; el.style.transform = v; } };
  // CAPTIONS IN YOUTUBE'S LOOK. `::cue` only reaches a <video> from the tree the <video> lives in, so the rule goes
  // into the document head (or the shadow root around the player), once. The second pair lifts the cues clear of the
  // controls while they show (WebKit/Blink only; other engines skip the rule).
  const CUE_CSS = 'stormy-video-player video::cue{color:#fff;background:rgba(8,8,8,.75);font:500 clamp(14px,80%,30px)/1.45 "YouTube Noto",Roboto,system-ui,-apple-system,"Segoe UI",Arial,sans-serif;text-shadow:none}'
    + 'stormy-video-player video::-webkit-media-text-track-container{transition:transform .2s}'
    + 'stormy-video-player:not([data-idle]):not([controls-hidden]) video::-webkit-media-text-track-container{transform:translateY(-72px)}'
    + 'stormy-video-player[data-chaptered]:not([data-idle]):not([controls-hidden]) video::-webkit-media-text-track-container{transform:translateY(-98px)}'
    + '@media(prefers-reduced-motion:reduce){stormy-video-player video::-webkit-media-text-track-container{transition:none}}';
  const cueStyle = root => {
    const home = typeof ShadowRoot === 'function' && root instanceof ShadowRoot ? root : document.head;
    if (!home || home.querySelector('style[data-stormy-player]')) return;
    const style = document.createElement('style'); style.setAttribute('data-stormy-player', ''); style.textContent = CUE_CSS; home.appendChild(style);
  };
  class StormyVideoPlayer extends HTMLElement {
    static get observedAttributes() { return ['title', 'ambient']; }
    constructor() {
      super();
      this.attachShadow({mode:'open'});
      this._thumbnails = [];
      this._chapters = [];
      this._highlights = [];
      this._frames = [];
      this._segs = [];
      this._frameRate = 30;
      this._enhanced = false;
      this._video = null;
      this._listeners = [];
      this._dragging = false;
      this._started = false;
      this._touch = false;
      this.shadowRoot.innerHTML = `<style>
        :host{display:block;position:relative;width:100%;height:100%;background:var(--stormy-player-stage,#000);color:#fff;isolation:isolate;font:14px/1.4 "YouTube Sans","Roboto",system-ui,-apple-system,sans-serif;outline:none;container-type:inline-size;container-name:stormy-player;border-radius:inherit;overflow:hidden;-webkit-tap-highlight-color:transparent;--sp-red:#f03;--sp-glass:rgba(22,22,22,.58);--sp-blur:blur(18px) saturate(1.6)}
        :host(:focus-visible){outline:2px solid #fff;outline-offset:3px}
        .stage{position:relative;width:100%;height:100%;min-height:120px;overflow:hidden;background:var(--stormy-player-stage,#000);border-radius:inherit}
        .screen{position:relative;width:100%;height:100%;overflow:hidden;background:var(--stormy-player-stage,#000);border-radius:inherit;container:stormy-screen / inline-size}
        .screen>*{visibility:var(--stormy-player-screen,visible)}
        ::slotted(video){display:block;width:100%;height:100%;object-fit:contain;background:#000}
        .picture{position:absolute;inset:0;z-index:1;display:none;background:var(--stormy-player-stage,#000);pointer-events:none}.picture img{width:100%;height:100%;object-fit:contain;display:block}
        :host([data-frames]) .picture{display:block}
        .canvas{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden}
        ::slotted([slot=picture]){position:absolute;inset:0;display:block;pointer-events:none}
        .events{position:absolute;top:16px;left:16px;right:16px;z-index:2;pointer-events:none}
        ::slotted([slot=events]){pointer-events:auto}
        .top{position:absolute;top:0;left:0;right:0;z-index:4;padding:14px 18px 40px;background:linear-gradient(rgba(0,0,0,.6),transparent);font-size:18px;font-weight:500;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 2px rgba(0,0,0,.4);transition:opacity .25s;pointer-events:none}
        .top:empty{display:none}
        button{display:grid;place-items:center;flex:none;box-sizing:border-box;width:40px;height:40px;border:0;border-radius:50%;background:none;color:inherit;cursor:pointer;padding:0;margin:0;font:inherit;transition:background .15s,transform .15s,opacity .15s}
        button svg{width:24px;height:24px;display:block;pointer-events:none}
        button:focus-visible,input:focus-visible{outline:2px solid #fff;outline-offset:1px}
        /* THE START KEY — YouTube's rounded slab, dark until the pointer is on the picture, then red. */
        .big{position:absolute;left:50%;top:50%;z-index:5;width:72px;height:50px;margin:-25px 0 0 -36px;border-radius:16px/15px;background:rgba(20,20,20,.74);-webkit-backdrop-filter:var(--sp-blur);backdrop-filter:var(--sp-blur);box-shadow:0 0 0 .5px rgba(255,255,255,.14),0 4px 18px rgba(0,0,0,.3)}
        .big svg{width:30px;height:30px;margin-left:1px}.screen:hover .big,.big:focus-visible{background:var(--sp-red)}.big:hover{transform:scale(1.06)}.big:active{transform:scale(.97)}
        :host([data-started]) .big{display:none}
        /* THE CONTROLS — a thin bar over glass pills, on a gradient kept faint so the picture stays the picture. */
        .controls{position:absolute;bottom:0;left:0;right:0;z-index:4;padding:40px 12px 0;background:linear-gradient(transparent,rgba(0,0,0,.46));transition:opacity .25s}
        :host([data-chaptered]) .controls{background:linear-gradient(transparent,rgba(0,0,0,.44) 34%,rgba(0,0,0,.64))}
        /* Only the bar and the keys take the pointer: the faint gradient above them is still the picture (it ate
           every click and every second tap in the 40px over the bar). */
        .controls{pointer-events:none}.labels,.seek,.row{pointer-events:auto}
        :host([data-idle]) .controls,:host([data-idle]) .top{opacity:0}:host([data-idle]) .controls>*{pointer-events:none}
        :host([data-idle]){cursor:none}
        :host([controls-hidden]) .controls,:host([controls-hidden]) .center{display:none}
        .row{display:flex;align-items:center;gap:8px;padding:4px 0 10px}
        .pill{display:flex;align-items:center;flex:none;box-sizing:border-box;height:48px;padding:0 4px;border-radius:24px;background:var(--sp-glass);-webkit-backdrop-filter:var(--sp-blur);backdrop-filter:var(--sp-blur);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.09)}
        .pill button:hover{background:rgba(255,255,255,.15)}.pill button:active{background:rgba(255,255,255,.26)}
        button.pill{width:auto}button.pill:hover{background:rgba(52,52,52,.66)}button.pill:active{background:rgba(72,72,72,.72)}
        [data-action=speed]{width:auto;min-width:46px;padding:0 10px;border-radius:20px;font:600 14px/1 system-ui,-apple-system,sans-serif;font-variant-numeric:tabular-nums;white-space:nowrap}
        [data-action=captions]{position:relative}
        [data-action=captions]::after{content:"";position:absolute;left:9px;right:9px;bottom:3px;height:3px;border-radius:2px;background:var(--sp-red);transform:scaleX(0);transition:transform .15s}
        [data-action=captions][aria-pressed=true]::after{transform:scaleX(1)}
        /* VOLUME — a thin white line with a round handle; it slides out of the mute key. */
        .vol{display:flex;align-items:center}
        .volume{-webkit-appearance:none;appearance:none;width:0;height:40px;margin:0;padding:0;border:0;background:none;opacity:0;cursor:pointer;border-radius:4px;transition:width .2s,opacity .2s,margin .2s;--v:100%}
        .vol:hover .volume,.volume:focus-visible,.volume:active,[data-action=volume]:focus-visible+.volume{width:64px;opacity:1;margin:0 12px 0 4px}
        .volume::-webkit-slider-runnable-track{height:3px;border-radius:2px;background:linear-gradient(90deg,#fff var(--v),rgba(255,255,255,.3) var(--v))}
        .volume::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:12px;height:12px;margin-top:-4.5px;border:0;border-radius:50%;background:#fff;box-shadow:0 0 3px rgba(0,0,0,.45)}
        .volume::-moz-range-track{height:3px;border-radius:2px;background:rgba(255,255,255,.3)}
        .volume::-moz-range-progress{height:3px;border-radius:2px;background:#fff}
        .volume::-moz-range-thumb{width:12px;height:12px;border:0;border-radius:50%;background:#fff;box-shadow:0 0 3px rgba(0,0,0,.45)}
        .clock{padding:0 15px;font-size:13.5px;font-weight:500;font-variant-numeric:tabular-nums;white-space:nowrap;user-select:none}
        .chapter{flex:0 1 auto;min-width:0;gap:2px;padding:0 9px 0 15px;font:500 13.5px/1 system-ui,-apple-system,sans-serif;white-space:nowrap;overflow:hidden}
        .chapter span{overflow:hidden;text-overflow:ellipsis;line-height:1.5}.chapter svg{flex:none;width:17px;height:17px;opacity:.9}
        .space{flex:1 1 0}
        .labels{display:flex;gap:2px;height:22px;align-items:flex-end;padding-bottom:3px;user-select:none}
        .labels:empty{display:none}
        .label{flex-basis:0;min-width:0;display:flex;align-items:center;gap:6px;padding:0 2px;font:500 11.5px/1 system-ui;letter-spacing:.005em;color:rgba(255,255,255,.88);white-space:nowrap;overflow:hidden;cursor:pointer;text-shadow:0 1px 3px rgba(0,0,0,.9);transition:color .15s}
        .label:hover{color:#fff}
        .label:not(.spacer){container:stormy-label / inline-size}
        @container stormy-label (max-width:54px){.label:not([data-key]) span{display:none}}
        .label i{flex:none;width:6px;height:6px;border-radius:50%;background:var(--tone)}
        .label span{overflow:hidden;text-overflow:ellipsis}
        .label[data-current]{color:#fff}
        .label.spacer{cursor:default}
        .label[data-key]{color:#fff}
        .label .tag{flex:none;padding:2px 5px;border-radius:4px;background:rgba(255,255,255,.16);color:rgba(255,255,255,.92);font-size:10.5px;font-weight:600;letter-spacing:.02em;text-shadow:none}
        /* THE BAR — a 20px place to aim at, a 3px line that thickens under the pointer, a round handle. */
        .seek{height:20px;display:flex;align-items:center;position:relative;cursor:pointer;touch-action:none;outline:none}
        .rail{position:relative;width:100%;height:3px;display:flex;gap:2px;transition:height .15s}
        .seek:hover .rail,.seek:focus-visible .rail,.seek[data-dragging] .rail{height:5px}
        .segment{position:relative;height:100%;background:rgba(255,255,255,.22);overflow:hidden;transition:transform .15s}
        .segment:first-child{border-radius:2px 0 0 2px}.segment:last-child{border-radius:0 2px 2px 0}.segment:only-child{border-radius:2px}
        .segment[data-hover]{transform:scaleY(1.6)}
        .segment i{position:absolute;inset:0;transform:scaleX(0);transform-origin:0 50%;pointer-events:none}
        .segment .buffered{background:rgba(255,255,255,.4)}.segment .hovered{background:rgba(255,255,255,.5)}.segment .played{background:linear-gradient(90deg,var(--sp-red) 80%,#ff2791)}
        :host([data-chaptered]) .rail{height:4px}:host([data-chaptered]) .seek:hover .rail,:host([data-chaptered]) .seek[data-dragging] .rail{height:6px}
        .segment.toned{background:color-mix(in srgb,var(--tone) 30%,rgba(255,255,255,.2))}
        .segment.toned .buffered{background:color-mix(in srgb,var(--tone) 42%,rgba(255,255,255,.26))}
        .segment.toned .hovered{background:color-mix(in srgb,var(--tone) 55%,rgba(255,255,255,.4))}
        .segment.toned .played{background:color-mix(in srgb,var(--tone) 88%,#fff)}
        .segment.toned[data-key]{background:color-mix(in srgb,var(--tone) 48%,rgba(255,255,255,.22))}
        :host([data-chaptered]) .segment:not(.toned) .played{background:rgba(255,255,255,.85)}
        .dotw{position:absolute;inset:0;pointer-events:none;z-index:2}
        .dot{position:absolute;left:0;top:50%;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:var(--sp-red);box-shadow:0 0 3px rgba(0,0,0,.35);transform:scale(0);transition:transform .15s}
        .seek:hover .dot,.seek:focus-visible .dot,.seek[data-dragging] .dot,:host([data-scrubbing]) .dot,:host([data-touch]) .dot{transform:scale(1)}
        .seek[data-dragging] .dot{transform:scale(1.25)}
        .marks{position:absolute;inset:0;pointer-events:none;z-index:1}
        .mark{position:absolute;top:50%;width:7px;height:7px;border-radius:50%;transform:translate(-50%,-50%);box-shadow:0 0 0 1.5px rgba(0,0,0,.35)}
        .seek:focus-visible{outline:2px solid #fff;outline-offset:2px;border-radius:2px}
        :host([data-scrubbing]) .rail{height:6px}
        /* THE HOVER BUBBLE — the real frame at that second, the chapter's name, the time. */
        .preview{position:absolute;bottom:26px;transform:translateX(-50%);display:none;pointer-events:none;text-align:center;z-index:3}
        :host([data-chaptered]) .preview{bottom:48px}
        .preview .thumb{display:block;width:176px;height:99px;border-radius:10px;box-shadow:0 0 0 2px #fff,0 8px 24px rgba(0,0,0,.5);object-fit:cover;background:#111;margin:0 auto 9px}
        .preview .thumb[hidden]{display:none}
        .preview .words{display:inline-flex;flex-direction:column;align-items:center;gap:2px;max-width:220px;padding:5px 11px;border-radius:10px;background:rgba(24,24,24,.84);-webkit-backdrop-filter:var(--sp-blur);backdrop-filter:var(--sp-blur);color:#fff;text-shadow:none}
        .preview .name{font-size:13px;font-weight:600;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .preview .note{display:inline-flex;align-items:center;gap:5px;font-size:12px;max-width:220px;padding:2px 8px;border-radius:10px;background:rgba(255,255,255,.14);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .preview .note i{flex:none;width:7px;height:7px;border-radius:50%}
        .preview .time{font-size:13px;font-weight:500;font-variant-numeric:tabular-nums}
        .tip{position:absolute;left:0;bottom:0;z-index:7;transform:translateX(-50%);max-width:calc(100% - 16px);box-sizing:border-box;padding:6px 10px;border-radius:8px;background:rgba(28,28,28,.94);color:#fff;font:500 12.5px/1.25 system-ui,-apple-system,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none;opacity:0;transition:opacity .15s}
        .tip[data-show]{opacity:1}
        .feedback{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,.6);color:#fff;border-radius:50%;width:76px;height:76px;display:grid;place-items:center;opacity:0;pointer-events:none;z-index:5}
        .feedback svg{width:38px;height:38px;display:block}
        .feedback.pop{animation:bezel .75s cubic-bezier(.2,.7,.3,1) forwards}
        @keyframes bezel{0%{opacity:1;transform:translate(-50%,-50%) scale(.82)}35%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) scale(1.45)}}
        .feedback.text{width:auto;height:auto;border-radius:999px;padding:9px 18px;font:600 16px/1.2 system-ui;font-variant-numeric:tabular-nums;transition:opacity .15s}
        .feedback.text.show{opacity:1}
        .status{position:absolute;left:14px;bottom:96px;background:rgba(24,24,24,.9);border-radius:8px;padding:8px 12px;font-size:13px;display:none;z-index:5}
        /* WAITING FOR DATA — the only thing here that spins, and only while it shows. */
        .spinner{position:absolute;left:50%;top:50%;width:60px;height:60px;margin:-30px 0 0 -30px;z-index:5;display:none;pointer-events:none;filter:drop-shadow(0 0 3px rgba(0,0,0,.45))}
        .spinner svg{width:100%;height:100%;display:block}
        :host([data-buffering]) .spinner{display:block;animation:spin-in .2s .25s both}:host([data-buffering]) .spinner svg{animation:spin .9s linear infinite}
        :host([data-buffering]) .mid,:host([data-buffering]) .feedback{visibility:hidden}
        @keyframes spin{to{transform:rotate(360deg)}}@keyframes spin-in{from{opacity:0}to{opacity:1}}
        /* THE CENTRE KEYS — on touch: back 10, play, forward 10 over a faint scrim. At the end, on any device: replay. */
        .center{position:absolute;inset:0;z-index:3;display:none;align-items:center;justify-content:center;gap:36px;gap:clamp(18px,9cqw,72px);pointer-events:none;background:rgba(0,0,0,.3)}
        .center button{pointer-events:auto;width:52px;height:52px;background:var(--sp-glass);-webkit-backdrop-filter:var(--sp-blur);backdrop-filter:var(--sp-blur);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.12)}
        .center button svg{width:30px;height:30px}.center .mid{width:68px;height:68px}.center .mid svg{width:38px;height:38px}
        .center button:hover{background:rgba(58,58,58,.7)}.center button:active{transform:scale(.94)}
        :host([data-touch][data-started]:not([data-idle])) .center,:host([data-ended]) .center{display:flex}
        :host([data-ended]:not([data-touch])) .center{background:rgba(0,0,0,.18)}:host([data-ended]:not([data-touch])) .center button:not(.mid){display:none}
        /* A DOUBLE TAP — the tapped third lights up, an ink ring grows from the finger, three arrows and the seconds. */
        .skip{position:absolute;top:0;bottom:0;left:0;width:42%;z-index:5;display:none;flex-direction:column;align-items:center;justify-content:center;gap:4px;overflow:hidden;pointer-events:none;background:rgba(255,255,255,.14);border-radius:0 100% 100% 0/0 50% 50% 0;font:600 13px/1.2 system-ui,-apple-system,sans-serif;text-shadow:0 1px 3px rgba(0,0,0,.55)}
        .skip[data-side=right]{left:auto;right:0;border-radius:100% 0 0 100%/50% 0 0 50%}
        .skip svg{width:34px;height:34px;position:relative;filter:drop-shadow(0 1px 2px rgba(0,0,0,.4))}.skip[data-side=left] svg{transform:scaleX(-1)}.skip .amount{position:relative}
        .skip .ink{position:absolute;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;background:rgba(255,255,255,.2);transform:scale(0)}
        .skip.show{display:flex;animation:skip .75s ease-out both}.skip.show .ink{animation:ink .6s ease-out both}
        .skip.show svg path{animation:arrow .75s linear both}.skip.show svg path:nth-child(2){animation-delay:.12s}.skip.show svg path:nth-child(3){animation-delay:.24s}
        @keyframes skip{0%{opacity:0}12%,72%{opacity:1}100%{opacity:0}}@keyframes ink{to{transform:scale(14);opacity:0}}@keyframes arrow{0%,60%,100%{opacity:.35}20%,40%{opacity:1}}
        .panel{position:absolute;top:0;right:0;bottom:0;z-index:6;width:min(360px,72%);background:rgba(18,18,18,.9);-webkit-backdrop-filter:blur(24px) saturate(1.4);backdrop-filter:blur(24px) saturate(1.4);display:none;flex-direction:column;box-shadow:-8px 0 24px rgba(0,0,0,.4)}
        :host([data-panel]) .panel{display:flex}
        .panel header{display:flex;align-items:center;justify-content:space-between;padding:10px 8px 10px 16px;font-size:16px;font-weight:600;border-bottom:1px solid rgba(255,255,255,.1)}
        .panel header button:hover{background:rgba(255,255,255,.14)}
        .panel ol{list-style:none;margin:0;padding:6px 0;overflow:auto;flex:1}
        .panel li>button{display:grid;place-items:initial;grid-template-columns:96px minmax(0,1fr);gap:12px;width:100%;height:auto;border-radius:0;padding:8px 14px;text-align:left;opacity:1;align-items:start;font:inherit;color:inherit}
        .panel li[data-bare]>button,:host([docked][data-chaptered]) .panel li[data-bare]>button{grid-template-columns:minmax(0,1fr)}
        .panel li>button:hover,.panel li[data-current]>button{background:rgba(255,255,255,.1)}
        .panel li>button:focus-visible{outline-offset:-2px}
        .panel .pthumb{width:96px;height:54px;border-radius:6px;object-fit:cover;background:#272727;display:block}
        .panel .ptitle{font-size:14px;font-weight:600;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
        .panel .ptime{display:inline-block;margin-top:5px;padding:1px 5px;border-radius:4px;background:rgba(62,166,255,.18);color:#3ea6ff;font-size:12px;font-weight:600;font-variant-numeric:tabular-nums}
        .panel .ptone{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:7px;vertical-align:1px;background:var(--tone)}
        .panel .pkey{display:inline-flex;margin:5px 0 0 6px;padding:1px 6px;border-radius:4px;background:rgba(255,255,255,.14);color:rgba(255,255,255,.9);font-size:11px;font-weight:600}
        .panel li[data-key]>button{box-shadow:inset 2px 0 0 var(--tone)}
        .panel .phl{display:flex;flex-direction:column;gap:3px;margin-top:6px}
        .panel .phl span{display:flex;align-items:center;gap:6px;font-size:12px;color:rgba(255,255,255,.78)}.panel .phl i{flex:none;width:7px;height:7px;border-radius:50%}
        /* DOCKED — the chapters beside the picture, always open (owner, 2026-09-26: "make sure chapters are by default
           on the right, no click required"). The page's own light ground, dark words: a list a person reads, not an overlay. */
        :host([docked][data-chaptered]){height:auto;background:transparent;overflow:visible;border-radius:0}
        :host([docked][data-chaptered]) .stage{display:flex;align-items:stretch;gap:16px;height:auto;background:transparent;overflow:visible;border-radius:0}
        :host([docked][data-chaptered]) .screen{flex:1 1 0;min-width:0;height:auto;aspect-ratio:var(--stormy-player-ratio,16/9);border-radius:var(--stormy-player-radius,12px)}
        :host([docked][data-chaptered]) .panel{position:relative;top:auto;right:auto;bottom:auto;z-index:auto;display:flex;flex:none;width:clamp(240px,32%,340px);contain:size;background:none;-webkit-backdrop-filter:none;backdrop-filter:none;color:#1d1d1f;box-shadow:none;container:stormy-dock / inline-size}
        :host([docked][data-chaptered]) .panel header{padding:2px 8px 8px;border:0;font-size:13px;font-weight:600;color:#6e6e73}
        :host([docked][data-chaptered]) .panel header button{display:none}
        :host([docked][data-chaptered]) .panel ol{position:relative;min-height:0;padding:0}
        :host([docked][data-chaptered]) .panel li>button{grid-template-columns:88px minmax(0,1fr);gap:10px;padding:8px;border-radius:10px}
        :host([docked][data-chaptered]) .panel li>button:hover{background:rgba(0,0,0,.035)}
        :host([docked][data-chaptered]) .panel li>button:focus-visible{outline-color:#1d1d1f}
        :host([docked][data-chaptered]) .panel li[data-current]>button{background:rgba(0,0,0,.06)}:host([docked][data-chaptered]) .panel li[data-key]>button{box-shadow:none}
        :host([docked][data-chaptered]) .panel .pthumb{width:88px;height:50px;background:#E9E9EC}
        :host([docked][data-chaptered]) .panel .ptitle{color:#1d1d1f}
        :host([docked][data-chaptered]) .panel .ptime{background:rgba(39,119,193,.1);color:#1f64a8}
        :host([docked][data-chaptered]) .panel .pkey{background:rgba(0,0,0,.06);color:#1d1d1f}
        :host([docked][data-chaptered]) .panel .phl span{color:#55555a}
        :host([docked][data-chaptered]) .chapter{cursor:default;padding-right:15px}:host([docked][data-chaptered]) .chapter svg,:host([docked][data-chaptered]) [data-action=chapters]{display:none}:host([docked][data-chaptered]) .chapter:hover{background:var(--sp-glass)}
        @container stormy-dock (max-width:279px){:host([docked][data-chaptered]) .panel li>button{grid-template-columns:minmax(0,1fr)}:host([docked][data-chaptered]) .panel .pthumb{display:none}}
        @container stormy-player (max-width:639px){:host([docked][data-chaptered]) .stage{flex-direction:column;gap:10px}:host([docked][data-chaptered]) .screen{flex:none;width:100%}:host([docked][data-chaptered]) .panel{width:100%;contain:none;max-height:280px}}
        :host([docked][data-chaptered]:fullscreen){background:#fff}
        :host([docked][data-chaptered]:fullscreen) .stage{height:100%;flex-direction:row;padding:16px;box-sizing:border-box}
        :host([docked][data-chaptered]:fullscreen) .screen{aspect-ratio:auto;height:100%}
        :host([docked][data-chaptered]:fullscreen) .panel{width:clamp(240px,26%,380px);contain:size;max-height:none}
        /* AMBIENT — the picture's own colours, blurred, behind and around the stage. Off unless the page asks. */
        .ambient{position:absolute;inset:0;width:100%;height:100%;z-index:-1;display:none;pointer-events:none;filter:blur(56px) saturate(1.6);transform:scale(1.05);opacity:0;transition:opacity .8s}
        :host([ambient]:not([docked])){overflow:visible}
        :host([ambient]:not([docked]):not(:fullscreen)) .ambient{display:block}
        :host([data-ambient]) .ambient{opacity:.6}
        [hidden]{display:none!important}
        @container stormy-screen (max-width:520px){.controls{padding:36px 6px 0}.row{gap:5px;padding:2px 0 6px}.pill{height:40px;padding:0 3px;border-radius:20px}button{width:34px;height:34px}button svg{width:21px;height:21px}[data-action=speed]{min-width:38px;padding:0 6px;font-size:13px}.clock{padding:0 10px;font-size:12px;flex:0 1 auto;min-width:0;overflow:hidden}.chapter{display:none}.top{font-size:15px;padding:10px 12px 32px}.vol .volume{display:none}.label{font-size:11px;gap:4px}.preview .thumb{width:120px;height:68px;margin-bottom:6px}.preview .words{flex-direction:row;gap:7px;padding:4px 10px}.preview .name{max-width:130px}:host([data-chaptered]) .preview{bottom:44px}.preview{bottom:24px}.big{width:60px;height:42px;margin:-21px 0 0 -30px;border-radius:13px}.big svg{width:26px;height:26px}.center{box-sizing:border-box;padding-bottom:40px}.center button{width:44px;height:44px}.center button svg{width:26px;height:26px}.center .mid{width:56px;height:56px}.center .mid svg{width:32px;height:32px}.spinner{width:48px;height:48px;margin:-24px 0 0 -24px}.tip{font-size:12px;padding:5px 8px}}
        @container stormy-screen (max-width:340px){.label:not([data-key]) span{display:none}.vol{display:none}[data-action=next]{display:none}.row{gap:4px}}
        :host(:fullscreen){width:100vw;height:100vh;max-width:none;max-height:none;border-radius:0}.stage:fullscreen{width:100vw;height:100vh}
        @media(prefers-reduced-motion:reduce){*{transition:none!important}.feedback.pop{animation-name:bezel-still}.skip.show .ink,.skip.show svg path{animation:none}.skip.show{animation-name:bezel-still}:host([data-buffering]) .spinner svg{animation-duration:1.8s}}
        @keyframes bezel-still{0%,60%{opacity:1}100%{opacity:0}}
      </style><canvas class="ambient" width="48" height="27" aria-hidden="true"></canvas><div class="stage"><div class="screen"><slot></slot><div class="picture"><img alt="" hidden></div><div class="canvas"><slot name="picture"></slot></div><div class="events"><slot name="events"></slot></div><div class="top"></div><div class="center"><button type="button" data-action="back" aria-label="Back 10 seconds">${svg('back')}</button><button type="button" class="mid" data-action="play" aria-label="Play">${svg('play')}</button><button type="button" data-action="forward" aria-label="Forward 10 seconds">${svg('forward')}</button></div><button type="button" class="big" data-action="play" aria-label="Play">${svg('play')}</button><div class="spinner" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="19" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray="78 120"/></svg></div><div class="skip" aria-hidden="true"><span class="ink"></span>${svg('skip')}<span class="amount">10 seconds</span></div><div class="feedback" aria-hidden="true"></div><div class="status" role="status"></div><div class="controls"><div class="labels"></div><div class="seek" role="slider" tabindex="0" aria-label="Seek video" aria-valuemin="0" aria-valuemax="0" aria-valuenow="0"><div class="rail"></div><div class="marks"></div><div class="dotw"><div class="dot"></div></div><div class="preview"><img class="thumb" alt="Video frame preview" hidden><canvas class="thumb" width="352" height="198" aria-label="Actual hovered video frame" hidden></canvas><div class="words"><span class="name" hidden></span><span class="note" hidden></span><span class="time">0:00</span></div></div></div><div class="row"><div class="pill left">${button('play','Play','Space')}${button('next','Next chapter','Shift+N',true)}<div class="vol">${button('volume','Mute','m')}<input class="volume" type="range" min="0" max="1" step="0.05" aria-label="Volume" value="1"></div></div><button type="button" class="pill clock" data-action="clock" aria-label="Show time left" data-tip="Show time left">0:00 / 0:00</button><button type="button" class="pill chapter" data-action="panel" hidden aria-label="Chapters" data-tip="Chapters"><span></span>${svg('chevron')}</button><div class="space"></div><div class="pill right">${button('captions','Subtitles/closed captions','c',true)}<button type="button" data-action="speed" aria-label="Playback speed: 1×" data-tip="Playback speed (K)">1×</button>${button('chapters','Chapters','',true)}${button('fullscreen','Full screen','f')}</div></div></div><div class="tip" role="tooltip"></div></div><aside class="panel" aria-label="Chapters"><header><span>Chapters</span>${button('close','Close chapters')}</header><ol></ol></aside></div>`;
      this.$ = selector => this.shadowRoot.querySelector(selector);
      this._dotw = this.$('.dotw');
      this._keydown = event => this.onKey(event);
      // `_tabbed`: the focus came by keyboard (Tab), so the controls must stay for the key the person is on. A click
      // that left the focus on a key, then K or Space, is not that — it kept the controls up for the whole film.
      this._wake = event => {if(event?.pointerType==='mouse')this.setTouch(false);if(event?.type==='focusin')this._tabbed=Boolean(event.composedPath()[0]?.matches?.(':focus-visible'));activePlayer=this;this.wake();};
      // THE PLAYED BAR MOVES EVERY FRAME, as YouTube's does: `timeupdate` comes about 4 times a second and the bar
      // visibly stepped. This loop runs ONLY while the film plays with its controls on screen; a paused, ended, idle
      // or hidden player has no loop at all.
      this._tick = () => {this._raf=0;if(!this.moving())return;if(!this._dragging)this.paint(this._video.currentTime);this._raf=requestAnimationFrame(this._tick);};
      this.shadowRoot.querySelector('slot:not([name])').addEventListener('slotchange',()=>this.bindVideo());
      this.shadowRoot.addEventListener('click',event=>this.onControl(event));
      // A TOOLTIP OF OUR OWN over each control — its name and its key — in place of the browser's slow `title` bubble.
      const tipped=event=>event.target.closest?.('.controls [data-tip]')||null;
      this.shadowRoot.addEventListener('pointerover',event=>{if(event.pointerType!=='touch')this.tip(tipped(event));});
      // A focus that moves from one key to the next never leaves the shadow root, so the host does not hear it: wake here.
      this.shadowRoot.addEventListener('focusin',event=>{this._wake(event);const el=tipped(event);if(el?.matches(':focus-visible'))this.tip(el);});
      this.shadowRoot.addEventListener('focusout',()=>{this.tip(null);this.wake();});
      // THE PICTURE IS ONE BIG PLAY KEY, like YouTube's. It used to be two listeners — the <video>
      // and `.picture` — and every call recording is an <audio> under a `.picture` that takes no
      // pointer, so a click on a call's picture did nothing at all (owner, 2026-09-24: "click for
      // pause is not visible"). Anything that is chrome (the controls, the panel, a slotted event) keeps its click.
      // ON TOUCH the picture is not a play key: a tap shows or hides the controls, a double tap on a side third seeks.
      const onPicture=event=>event.composedPath().includes(this.$('.screen'))&&!event.composedPath().some(node=>node instanceof Element&&(node.matches('button,input,a,.controls,.panel,.events,.top')||node.getAttribute('slot')==='events'));
      const stage=this.$('.stage');
      stage.addEventListener('pointerdown',event=>{this.setTouch(event.pointerType==='touch');this._wasIdle=this.hasAttribute('data-idle');},true);
      stage.addEventListener('click',event=>{if(!this._video||!onPicture(event))return;this.focus({preventScroll:true});if(this._touch&&this._started&&!this.hasAttribute('controls-hidden'))this.tap(event);else this.toggle();});
      stage.addEventListener('dblclick',event=>{if(!this._touch&&onPicture(event))this.fullscreen();});
      const seek = this.$('.seek');
      seek.addEventListener('pointermove',event=>{this.preview(event);if(this._dragging)this.dragTo(event);});
      seek.addEventListener('pointerleave',()=>{if(!this._dragging){this.hidePreview();}});
      seek.addEventListener('pointerdown',event=>{if(event.button!==0)return;event.preventDefault();this._dragging=true;seek.dataset.dragging='';seek.setPointerCapture(event.pointerId);seek.focus();this.dragTo(event);});
      const endDrag = ()=>{this._dragging=false;delete seek.dataset.dragging;this.hidePreview();this.wake();};
      seek.addEventListener('pointerup',endDrag);seek.addEventListener('pointercancel',endDrag);
      this.$('.volume').addEventListener('input',event=>{if(this._video){this._video.volume=Number(event.target.value);this._video.muted=false;}});
    }
    attributeChangedCallback(name){if(name==='ambient')this.relight();else this.$('.top').textContent=this.getAttribute('title')||'';}
    connectedCallback() {
      for(const property of ['thumbnails','frameRate','chapters','highlights','frames','durationHint'])if(Object.prototype.hasOwnProperty.call(this,property)){const value=this[property];delete this[property];this[property]=value;}
      if(!this.hasAttribute('tabindex'))this.tabIndex=0;
      this.setAttribute('role','region');if(!this.hasAttribute('aria-label'))this.setAttribute('aria-label','Video player');
      this.$('.top').textContent=this.getAttribute('title')||'';
      cueStyle(this.getRootNode());
      players.add(this);document.addEventListener('keydown',this._keydown,true);
      this.addEventListener('pointermove',this._wake);this.addEventListener('focusin',this._wake);
      this._leave=()=>this.tip(null);this.addEventListener('pointerleave',this._leave);
      this._observer = new MutationObserver(()=>this.bindVideo());this._observer.observe(this,{childList:true,subtree:true});
      this.bindVideo();this.layout();
    }
    disconnectedCallback() {
      players.delete(this);if(activePlayer===this)activePlayer=null;document.removeEventListener('keydown',this._keydown,true);
      this.removeEventListener('pointermove',this._wake);this.removeEventListener('focusin',this._wake);this.removeEventListener('pointerleave',this._leave);
      this._observer?.disconnect();this.releasePreview();this.unbindVideo();clearTimeout(this._idleTimer);clearTimeout(this._feedbackTimer);clearTimeout(this._statusTimer);clearTimeout(this._skipTimer);
    }
    get enhanced(){return this._enhanced;}
    get thumbnails(){return this._thumbnails;}
    set thumbnails(rows){this.releasePreview();this._thumbnails=timed(rows,'time').filter(r=>typeof r.src==='string').map(r=>({time:r.time,src:r.src}));this.layout();}
    get frames(){return this._frames;}
    set frames(rows){this._frames=timed(rows,'time').filter(r=>typeof r.src==='string').map(r=>({time:r.time,src:r.src}));this.toggleAttribute('data-frames',this._frames.length>0);this.layout();this.sync();}
    get chapters(){return this._chapters;}
    set chapters(rows){this._chapters=timed(rows,'start').filter(r=>String(r.title||'').trim()).map((r,i)=>({start:Math.max(0,r.start),title:String(r.title).trim(),key:r.key===true,color:CHAPTER_NAMED[r.tone]||(/^#[0-9a-f]{3,8}$/i.test(String(r.tone||''))?r.tone:CHAPTER_TONES[i%CHAPTER_TONES.length])}));this.layout();this.sync();}
    get highlights(){return this._highlights;}
    set highlights(rows){this._highlights=timed(rows,'time').filter(r=>String(r.label||'').trim()).map(r=>({time:Math.max(0,r.time),label:String(r.label).trim(),tone:TONES[r.tone]?r.tone:'sky'}));this.layout();}
    get durationHint(){return this._durationHint||0;}
    set durationHint(value){const n=Number(value);this._durationHint=Number.isFinite(n)&&n>0?n:0;this.layout();}
    get frameRate(){return this._frameRate;}
    set frameRate(value){if(Number.isFinite(Number(value))&&Number(value)>0)this._frameRate=Number(value);}
    unbindVideo(){
      this.releasePreview();for(const [target,event,handler] of this._listeners)target.removeEventListener(event,handler);this._listeners=[];
      cancelAnimationFrame(this._raf);this._raf=0;clearInterval(this._glowTimer);this._glowTimer=0;this.removeAttribute('data-buffering');this.removeAttribute('data-ambient');
      if(this._video&&this._nativeControls)this._video.controls=true;this._video=null;this._enhanced=false;
    }
    bindVideo(){
      const video=this.querySelector('video,audio');if(video===this._video)return;
      this.unbindVideo();if(!video)return;this._video=video;this._nativeControls=video.controls;video.controls=false;
      const listen=(target,event,handler)=>{target.addEventListener(event,handler);this._listeners.push([target,event,handler]);};
      const calm=()=>this.removeAttribute('data-buffering');
      for(const event of ['loadedmetadata','durationchange','timeupdate','seeking','seeked','play','pause','ended','volumechange','ratechange','progress','emptied'])listen(video,event,()=>{if(event==='play'){this._started=true;this.setAttribute('data-started','');}if(event==='loadedmetadata'||event==='durationchange')this.layout();if(event==='timeupdate'&&video.readyState>2)calm();this.sync();if(event==='play'||event==='pause'||event==='ended')this.wake();});
      if(video.textTracks)for(const event of ['addtrack','removetrack','change'])listen(video.textTracks,event,()=>this.sync());
      // THE SPINNER: the film wants to play and has no data. `stalled` also fires on a film that plays fine from its
      // buffer, so it counts only when the film is really short of data.
      listen(video,'waiting',()=>this.setAttribute('data-buffering',''));
      listen(video,'stalled',()=>{if(!video.paused&&video.readyState<3)this.setAttribute('data-buffering','');});
      for(const event of ['playing','canplay','canplaythrough','pause','ended','error','emptied'])listen(video,event,calm);
      for(const event of ['play','pause','ended','seeked','loadeddata','emptied'])listen(video,event,()=>this.relight());
      listen(document,'visibilitychange',()=>{this.relight();this.run();});
      listen(this,'wheel',(event)=>this.swipe(event));
      listen(video,'loadstart',()=>this.releasePreview());listen(video,'emptied',()=>this.releasePreview());
      listen(video,'error',()=>this.message('This recording could not be loaded.'));
      listen(document,'fullscreenchange',()=>this.sync());
      if(!video.paused||video.currentTime>0){this._started=true;this.setAttribute('data-started','');}
      this._enhanced=true;this.layout();this.sync();this.wake();this.relight();this.dispatchEvent(new CustomEvent('playerready',{bubbles:true,composed:true}));
    }
    duration(){
      const d=this._video?.duration;if(Number.isFinite(d)&&d>0)return d;
      // A MediaRecorder webm reports Infinity until it has been read to the end: the recording's own length stands
      // in when the page knows it, else the last thing we know of.
      if(this._durationHint)return this._durationHint;
      const last=Math.max(this._chapters.at(-1)?.start||0,this._highlights.at(-1)?.time||0,this._frames.at(-1)?.time||0);
      return last>0?last+1:0;
    }
    /** [start,end) of every segment: the chapters, or one segment for the whole recording. */
    segments(){
      const d=this.duration();if(!d)return[];
      const starts=this._chapters.filter(c=>c.start<d).map(c=>c.start);if(!starts.length||starts[0]>0.5)starts.unshift(0);
      return starts.map((s,i)=>({start:s,end:i+1<starts.length?starts[i+1]:d,chapter:this._chapters.find(c=>Math.abs(c.start-s)<1e-6)||null}));
    }
    chapterAt(t){let found=null;for(const c of this._chapters){if(c.start>t+1e-6)break;found=c;}return found;}
    frameAt(rows,t){let found=null;for(const r of rows){if(r.time>t+1e-6)break;found=r;}return found||rows[0]||null;}
    layout(){
      const d=this.duration(),rail=this.$('.rail'),marks=this.$('.marks');
      const segs=this.segments();
      rail.innerHTML=(segs.length?segs:[{start:0,end:1}]).map((s,i)=>`<div class="segment${s.chapter?' toned':''}" data-index="${i}" ${s.chapter?.key?'data-key':''} style="flex:${Math.max(.0001,(s.end-s.start))} 1 0${s.chapter?`;--tone:${s.chapter.color}`:''}"><i class="buffered"></i><i class="hovered"></i><i class="played"></i></div>`).join('');
      // The fills, found once: the frame loop writes to them and must not search the tree 60 times a second.
      this._segs=segs.map((s,i)=>{const el=rail.children[i];return{start:s.start,end:s.end,el,played:el.querySelector('.played'),buffered:el.querySelector('.buffered'),hovered:el.querySelector('.hovered')};});
      // THE CHAPTER NAMES SIT ON THE BAR (owner, 2026-09-23: "label them above the timeline so the user can see"):
      // one label per segment, the same width as it, the key one filled so it is seen before anything is pressed.
      this.$('.labels').innerHTML=this._chapters.length?segs.map(s=>s.chapter
        ?`<div class="label" role="button" data-seek="${s.start}" ${s.chapter.key?'data-key':''} style="flex:${Math.max(.0001,s.end-s.start)} 1 0;--tone:${s.chapter.color}" data-tip="${escape(s.chapter.title)} · ${clock(s.start)}"><i></i><span>${escape(s.chapter.title)}</span>${s.chapter.key?'<b class="tag">Key</b>':''}</div>`
        :`<div class="label spacer" style="flex:${Math.max(.0001,s.end-s.start)} 1 0"></div>`).join(''):'';
      this.toggleAttribute('data-chaptered',this._chapters.length>0);
      marks.innerHTML=d?this._highlights.filter(h=>h.time<=d).map(h=>`<span class="mark" style="left:${h.time/d*100}%;background:${tone(h.tone)}" title="${escape(h.label)}"></span>`).join(''):'';
      const hasChapters=this._chapters.length>0;
      this.$('[data-action=next]').hidden=!hasChapters;this.$('[data-action=chapters]').hidden=!hasChapters&&!this._highlights.length;this.$('.chapter').hidden=!hasChapters;
      this.renderPanel();
      const img=this.$('.picture img');if(!this._frames.length){img.hidden=true;img.removeAttribute('src');}
      this.sync();
    }
    renderPanel(){
      const list=this.$('.panel ol');const segs=this._chapters.length?this.segments().filter(s=>s.chapter):[];
      const rows=segs.length?segs:(this._highlights.length?[{start:0,end:this.duration()||Infinity,chapter:{start:0,title:'Highlights'}}]:[]);
      list.innerHTML=rows.map((s,i)=>{
        const thumb=this.frameAt(this._frames.length?this._frames:this._thumbnails,s.start);
        const inside=this._highlights.filter(h=>h.time>=s.start&&h.time<s.end);
        const color=s.chapter.color?`style="--tone:${s.chapter.color}"`:'';
        return `<li data-index="${i}" ${s.chapter.key?'data-key':''} ${thumb?'':'data-bare'} ${color}><button type="button" data-seek="${s.start}">${thumb?`<img class="pthumb" alt="" src="${escape(thumb.src)}">`:''}<span><span class="ptitle">${s.chapter.color?'<i class="ptone"></i>':''}${escape(s.chapter.title)}</span><span class="ptime">${clock(s.start)}</span>${s.chapter.key?'<span class="pkey">Key</span>':''}${inside.length?`<span class="phl">${inside.map(h=>`<span data-seek="${h.time}"><i style="background:${tone(h.tone)}"></i>${clock(h.time)} · ${escape(h.label)}</span>`).join('')}</span>`:''}</span></button></li>`;
      }).join('');
    }
    // Not `docked()`: React 19 hands a custom element any prop it already has as a PROPERTY, so a `docked` member would
    // take `docked=""` as a value and the attribute would never land.
    isDocked(){return this.hasAttribute('docked')&&this._chapters.length>0;}
    seek(seconds){activePlayer=this;const d=this.duration();if(!this._video||!d)return;this._video.currentTime=Math.max(0,Math.min(d,seconds));this.sync();}
    rate(dir){activePlayer=this;const v=this._video;if(!v)return;v.playbackRate=stepRate(v,dir);this.feedback(`${v.playbackRate}×`);this.wake();}
    swipe(event){
      const v=this._video,d=this.duration();if(!v||!d)return;
      const dx=Math.abs(event.deltaX)>Math.abs(event.deltaY)?event.deltaX:(event.shiftKey?event.deltaY:0);if(!dx)return;
      event.preventDefault();const width=Math.max(320,this.getBoundingClientRect().width);
      // GENTLE: a full-width swipe moves a quarter of the recording (never more than 90s). It moved the WHOLE
      // recording, so one trackpad flick — momentum included — threw the playhead to the end (2026-09-24,
      // measured: 400px of swipe = 111s of a 229s call). Seeks land once a frame, from where the finger is.
      this._scrubTo=Math.max(0,Math.min(d,(this._scrubTo??v.currentTime)+dx*Math.min(d/4,90)/width));
      this.setAttribute('data-scrubbing','');this.wake();
      if(!this._scrubFrame)this._scrubFrame=requestAnimationFrame(()=>{this._scrubFrame=0;if(this._scrubTo==null)return;this.seek(this._scrubTo);this.feedback(`${clock(this._scrubTo)} / ${clock(d)}`);});
      clearTimeout(this._scrubEnd);this._scrubEnd=setTimeout(()=>{this._scrubTo=null;this.removeAttribute('data-scrubbing');},450);
    }
    toggle(){activePlayer=this;const v=this._video;if(!v)return;if(v.paused){const play=v.play();play?.catch(()=>this.message('Press play to start this recording.'));this.feedback(svg('play'));}else{v.pause();this.feedback(svg('pause'));}this.wake();}
    nextChapter(){const v=this._video;if(!v)return;const next=this._chapters.find(c=>c.start>v.currentTime+.5);if(next){this.seek(next.start);this.feedback(svg('next'));}}
    setTouch(on){if(this._touch===on)return;this._touch=on;this.toggleAttribute('data-touch',on);if(on)this.tip(null);}
    /** One tap on the picture, on touch: show the controls, or put them away. The second tap on a side third seeks. */
    tap(event){
      const v=this._video,now=performance.now(),box=this.$('.screen').getBoundingClientRect(),x=(event.clientX-box.left)/(box.width||1),side=x<1/3?-1:x>2/3?1:0;
      const again=side!==0&&this._tapSide===side&&now-(this._tapAt||0)<350;this._tapAt=now;this._tapSide=side;
      if(again){this.skip(side,event,box);return;}
      if(this._wasIdle||v.paused)this.wake();else this.sleep();
    }
    skip(side,event,box){
      const v=this._video,el=this.$('.skip'),name=side<0?'left':'right',ink=el.querySelector('.ink');
      this.seek(v.currentTime+side*10);
      // Taps that keep coming add up, as YouTube's do: 10 seconds, 20 seconds, 30 seconds.
      this._skipSum=(el.classList.contains('show')&&el.dataset.side===name?this._skipSum:0)+10;
      el.dataset.side=name;el.querySelector('.amount').textContent=`${this._skipSum} seconds`;
      ink.style.left=`${event.clientX-box.left-(side>0?box.width*.58:0)}px`;ink.style.top=`${event.clientY-box.top}px`;
      el.classList.remove('show');void el.offsetWidth;el.classList.add('show');
      clearTimeout(this._skipTimer);this._skipTimer=setTimeout(()=>el.classList.remove('show'),760);
      if(!v.paused)this.sleep();
    }
    /** The played part and the handle, and nothing else: the one thing the frame loop does. */
    paint(time){
      for(const s of this._segs)scale(s.played,part(time,s));
      const d=this.duration(),x=`translateX(${(d?Math.min(1,time/d)*100:0).toFixed(4)}%)`;if(this._dotAt!==x){this._dotAt=x;this._dotw.style.transform=x;}
    }
    moving(){const v=this._video;return Boolean(v)&&!v.paused&&!v.ended&&this.isConnected&&!document.hidden&&!STILL.matches&&!this.hasAttribute('data-idle')&&!this.hasAttribute('controls-hidden');}
    run(){if(!this._raf&&this.moving())this._raf=requestAnimationFrame(this._tick);}
    sync(){
      const v=this._video;if(!v)return;const duration=this.duration(),time=Number.isFinite(v.currentTime)?v.currentTime:0;
      const ended=v.ended&&this._started;this.toggleAttribute('data-ended',ended);
      const playLabel=ended?'Replay':v.paused?'Play':'Pause',playIcon=ended?'replay':v.paused?'play':'pause';
      for(const play of this.shadowRoot.querySelectorAll('[data-action=play]')){if(!play.classList.contains('big'))setIcon(play,playIcon);play.setAttribute('aria-label',playLabel);if(play.dataset.tip)play.dataset.tip=`${playLabel} (Space)`;}
      const muted=v.muted||v.volume===0,mute=this.$('[data-action=volume]'),level=muted?0:v.volume,slider=this.$('.volume');
      setIcon(mute,muted?'mute':level<.5?'low':'volume');mute.setAttribute('aria-label',muted?'Unmute':'Mute');mute.dataset.tip=`${muted?'Unmute':'Mute'} (m)`;
      slider.value=String(level);slider.style.setProperty('--v',`${level*100}%`);
      // THE CLOCK IS A KEY: elapsed / total, or the time left.
      const timer=this.$('.clock'),text=this._remaining?`-${clock(Math.max(0,duration-time))}`:`${clock(time)} / ${clock(duration)}`;
      if(timer.textContent!==text)timer.textContent=text;
      let buffered=0;try{for(let i=0;i<v.buffered.length;i++)if(v.buffered.start(i)<=time)buffered=v.buffered.end(i);}catch{}
      this.paint(time);for(const s of this._segs)scale(s.buffered,part(buffered,s));
      const current=this.chapterAt(time),chip=this.$('.chapter');
      this.shadowRoot.querySelectorAll('.label[data-seek]').forEach(label=>label.toggleAttribute('data-current',Boolean(current)&&Math.abs(Number(label.dataset.seek)-current.start)<1e-6));
      this.$('.dot').style.background=current?.color||(this._chapters.length?'#fff':'');chip.querySelector('span').textContent=current?.title||'';chip.setAttribute('aria-label',current?`Chapter: ${current.title}. Open chapters`:'Chapters');
      this.shadowRoot.querySelectorAll('.panel li').forEach(li=>{const at=Number(li.querySelector('[data-seek]')?.dataset.seek);li.toggleAttribute('data-current',Boolean(current)&&Math.abs(at-current.start)<1e-6);});
      if(this.isDocked()&&current&&this._dockedAt!==current.start){this._dockedAt=current.start;const li=this.shadowRoot.querySelector('.panel li[data-current]'),ol=this.$('.panel ol');if(li&&ol&&(li.offsetTop<ol.scrollTop||li.offsetTop+li.offsetHeight>ol.scrollTop+ol.clientHeight))ol.scrollTop=Math.max(0,li.offsetTop-8);}
      if(this._frames.length){const frame=this.frameAt(this._frames,time),img=this.$('.picture img');if(frame&&img.getAttribute('src')!==frame.src){img.src=frame.src;}img.hidden=!frame;}
      const seek=this.$('.seek');seek.setAttribute('aria-valuemax',String(duration));seek.setAttribute('aria-valuenow',String(time));seek.setAttribute('aria-valuetext',`${clock(time)} of ${clock(duration)}${current?`, ${current.title}`:''}`);seek.setAttribute('aria-disabled',String(!duration));
      const speed=this.$('[data-action=speed]'),rate=`${v.playbackRate}×`;if(speed.textContent!==rate)speed.textContent=rate;speed.setAttribute('aria-label',`Playback speed: ${rate}`);
      const tracks=this.captionTracks(),captions=this.$('[data-action=captions]'),showing=tracks.some(track=>track.mode==='showing');captions.hidden=!tracks.length;captions.setAttribute('aria-pressed',String(showing));
      const fs=document.fullscreenElement===this,full=this.$('[data-action=fullscreen]');setIcon(full,fs?'exitfullscreen':'fullscreen');full.setAttribute('aria-label',fs?'Exit full screen':'Full screen');full.dataset.tip=`${fs?'Exit full screen':'Full screen'} (f)`;
      if(this._tipFor)this.tip(this._tipFor);
      this.run();
    }
    /** Show the tooltip over one control, or put it away with `null`. Never on touch: a finger has no hover. */
    tip(el){
      const tip=this.$('.tip'),on=el&&el.isConnected&&!el.hidden&&!this._touch&&el.dataset.tip&&!(this.isDocked()&&el.classList.contains('chapter'));
      this._tipFor=on?el:null;if(!on){tip.removeAttribute('data-show');return;}
      if(tip.textContent!==el.dataset.tip)tip.textContent=el.dataset.tip;
      // It sits above the whole strip (the bar and the chapter names), never on top of them.
      const box=this.$('.screen').getBoundingClientRect(),at=el.getBoundingClientRect(),half=tip.offsetWidth/2+8,labels=this.$('.labels'),roof=(labels.offsetHeight?labels:this.$('.seek')).getBoundingClientRect().top;
      tip.style.left=`${Math.max(half,Math.min(box.width-half,at.left+at.width/2-box.left))}px`;tip.style.bottom=`${box.bottom-Math.min(at.top,roof)+6}px`;tip.setAttribute('data-show','');
    }
    /** AMBIENT: start, stop or redraw the glow. It draws only from a <video> that is playing in a visible page. */
    // Not `ambient()`: the same React 19 trap as `isDocked` — a member named like the attribute would swallow it.
    relight(){
      clearInterval(this._glowTimer);this._glowTimer=0;const v=this._video,on=this.hasAttribute('ambient')&&this.isConnected&&v?.tagName==='VIDEO';
      if(!on||this._glowDead===(v.currentSrc||v.src||v.srcObject)){this.removeAttribute('data-ambient');return;}
      this.glow();if(!v.paused&&!v.ended&&!document.hidden&&this.hasAttribute('ambient'))this._glowTimer=setInterval(()=>this.glow(),250);
    }
    glow(){
      const v=this._video,canvas=this.$('.ambient');if(!v||v.readyState<2||!v.videoWidth)return;
      const source=v.currentSrc||v.src||v.srcObject;
      if(this._glowOk!==source){
        // ONE PROBE PER SOURCE, on a canvas of its own: a cross-origin film taints whatever it is drawn on, and then
        // the glow draws nothing at all, now or later. A probe that drew no pixel (no frame yet) proves nothing: it
        // passed for a cross-origin film at `loadeddata`, so it asks again on the next draw.
        try{const probe=document.createElement('canvas');probe.width=probe.height=1;const p=probe.getContext('2d');p.drawImage(v,0,0,1,1);if(!p.getImageData(0,0,1,1).data[3])return;this._glowOk=source;}
        catch{this._glowDead=source;clearInterval(this._glowTimer);this._glowTimer=0;this.removeAttribute('data-ambient');return;}
      }
      const ctx=canvas.getContext('2d');if(!ctx)return;
      // Each draw is laid 40% over the last, so a cut in the film becomes a soft turn of colour, not a flash.
      ctx.globalAlpha=this.hasAttribute('data-ambient')?.4:1;ctx.drawImage(v,0,0,canvas.width,canvas.height);this.setAttribute('data-ambient','');
    }
    ratio(event){const rect=this.$('.seek').getBoundingClientRect();return rect.width?Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width)):0;}
    dragTo(event){this.seek(this.ratio(event)*this.duration());this.preview(event);}
    hidePreview(){this.$('.preview').style.display='none';for(const s of this._segs){s.el.removeAttribute('data-hover');scale(s.hovered,0);}this.releasePreview();}
    preview(event){
      const d=this.duration();if(!d)return;const time=this.ratio(event)*d,preview=this.$('.preview'),width=this.$('.seek').clientWidth;
      preview.style.display='block';preview.style.left=`${Math.max(Math.min(110,width/2),Math.min(width-Math.min(110,width/2),this.ratio(event)*width))}px`;preview.querySelector('.time').textContent=clock(time);
      for(const s of this._segs){s.el.toggleAttribute('data-hover',time>=s.start&&time<s.end&&this._segs.length>1);scale(s.hovered,part(time,s));}
      const chapter=this.chapterAt(time),name=preview.querySelector('.name');name.hidden=!chapter;name.textContent=chapter?.title||'';
      const near=this._highlights.reduce((best,h)=>{const gap=Math.abs(h.time-time);return gap<d*0.025&&(!best||gap<Math.abs(best.time-time))?h:best;},null);
      const note=preview.querySelector('.note');note.hidden=!near;note.innerHTML=near?`<i style="background:${tone(near.tone)}"></i>${escape(near.label)}`:'';
      const rows=this._thumbnails.length?this._thumbnails:this._frames;const frame=rows.length?this.frameAt(rows,time):null;
      const img=preview.querySelector('img.thumb');img.hidden=!frame;this.$('.preview canvas').hidden=true;if(frame){this.releasePreview();if(img.getAttribute('src')!==frame.src)img.src=frame.src;}else this.queuePreview(time);
    }
    releasePreview(){
      clearTimeout(this._previewTimer);this._previewGeneration=(this._previewGeneration||0)+1;
      if(this._previewVideo){const video=this._previewVideo;video.onloadedmetadata=null;video.onseeked=null;video.onerror=null;video.pause();video.removeAttribute('src');video.load();this._previewVideo=null;}
      if(previewOwner===this)previewOwner=null;
      this.$('.preview canvas').hidden=true;
    }
    queuePreview(time){
      if(this._video?.tagName==='AUDIO')return;
      clearTimeout(this._previewTimer);const generation=this._previewGeneration=(this._previewGeneration||0)+1;
      this._previewTimer=setTimeout(()=>this.decodePreview(time,generation),140);
    }
    decodePreview(time,generation){
      const source=this._video?.currentSrc||this._video?.src;
      if(!source||this._video.srcObject||!this.isConnected||generation!==this._previewGeneration)return;
      if(previewOwner&&previewOwner!==this)previewOwner.releasePreview();
      if(this._previewVideo&&this._previewSource!==source)this.releasePreview();
      previewOwner=this;this._previewGeneration=generation;this._previewSource=source;
      if(!this._previewVideo){
        const video=document.createElement('video');video.muted=true;video.volume=0;video.playsInline=true;video.preload='metadata';
        if(this._video.crossOrigin!==null)video.crossOrigin=this._video.crossOrigin;
        this._previewVideo=video;video.onerror=()=>this.releasePreview();video.src=source;
      }
      const video=this._previewVideo;
      const draw=()=>{
        if(this._previewVideo!==video||generation!==this._previewGeneration||video.readyState<2||Math.abs(video.currentTime-time)>.2||!video.videoWidth)return;
        const canvas=this.$('.preview canvas'),ctx=canvas.getContext('2d');if(!ctx)return;
        try{const ratio=Math.max(canvas.width/video.videoWidth,canvas.height/video.videoHeight);const w=video.videoWidth*ratio,h=video.videoHeight*ratio;ctx.fillStyle='#111';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(video,(canvas.width-w)/2,(canvas.height-h)/2,w,h);canvas.hidden=false;canvas.dataset.time=String(video.currentTime);}catch{canvas.hidden=true;}
      };
      const seek=()=>{if(this._previewVideo!==video||generation!==this._previewGeneration)return;video.onseeked=draw;try{if(Math.abs(video.currentTime-time)<.001&&video.readyState>=2)draw();else video.currentTime=time;}catch{this.releasePreview();}};
      if(video.readyState>=1)seek();else video.onloadedmetadata=seek;
    }
    onControl(event){
      const target=event.target.closest?.('[data-seek]');
      if(target&&event.composedPath().includes(this.$('.panel'))){event.stopPropagation();this.seek(Number(target.dataset.seek));if(this._video?.paused)this.toggle();return;}
      if(target&&event.composedPath().includes(this.$('.labels'))){event.stopPropagation();this.seek(Number(target.dataset.seek));this.wake();return;}
      const el=event.target.closest?.('button');if(!el)return;this.wake();const v=this._video;
      switch(el.dataset.action){case'play':if(v)this.toggle();break;case'back':if(v)this.seek(v.currentTime-10);break;case'forward':if(v)this.seek(v.currentTime+10);break;case'next':this.nextChapter();break;case'volume':if(v){v.muted=!(v.muted||v.volume===0);if(!v.muted&&v.volume===0)v.volume=.5;}break;case'clock':this._remaining=!this._remaining;el.dataset.tip=this._remaining?'Show time played':'Show time left';el.setAttribute('aria-label',el.dataset.tip);this.sync();break;case'speed':this.rate(1);break;case'captions':this.toggleCaptions();break;case'fullscreen':this.fullscreen();break;case'panel':case'chapters':if(!this.isDocked())this.toggleAttribute('data-panel');break;case'close':this.removeAttribute('data-panel');break;}
    }
    captionTracks(){return this._video?.textTracks?[...this._video.textTracks].filter(track=>['captions','subtitles'].includes(track.kind)):[];}
    toggleCaptions(){const tracks=this.captionTracks();if(!tracks.length)return;const current=tracks.find(track=>track.mode==='showing');if(current){this._captionTrack=current;for(const track of tracks)track.mode='disabled';}else{const preferred=tracks.includes(this._captionTrack)?this._captionTrack:[...this._video.querySelectorAll('track')].find(el=>el.default&&tracks.includes(el.track))?.track||tracks[0];preferred.mode='showing';}this.sync();}
    async fullscreen(){try{if(document.fullscreenElement===this)await document.exitFullscreen();else if(this.requestFullscreen)await this.requestFullscreen();else this.message('Full screen is unavailable in this browser.');}catch{this.message('Full screen is unavailable here.');}}
    onKey(event){
      if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey||!this._video)return;
      const path=event.composedPath(),target=path[0];if(target?.isContentEditable||target?.matches?.('textarea,select,input:not([type=range])'))return;
      const targeted=path.find(node=>node instanceof StormyVideoPlayer);if(targeted&&targeted!==this)return;
      if(target?.matches?.('input[type=range]')&&!path.includes(this))return;
      const visible=[...players].filter(player=>{const r=player.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(player).visibility!=='hidden';});
      const owns=path.includes(this)||document.activeElement===this||(visible.length===1&&visible[0]===this)||(activePlayer===this&&visible.includes(this));if(!owns)return;
      const key=event.key.toLowerCase(),v=this._video;let handled=true;
      if((key===' '||key==='enter')&&target?.tagName==='BUTTON')return;
      // On the volume line itself, left and right belong to the line (the range moves and sets the volume), not to the film.
      if((key==='arrowleft'||key==='arrowright')&&target===this.$('.volume')){this.wake();return;}
      switch(key){case' ':this.toggle();break;case'k':this.rate(event.shiftKey?-1:1);break;case'<':this.rate(-1);break;case'>':this.rate(1);break;case'n':if(event.shiftKey)this.nextChapter();else handled=false;break;case'arrowleft':this.seek(v.currentTime-5);this.feedback('−5');break;case'arrowright':this.seek(v.currentTime+5);this.feedback('+5');break;case'j':this.seek(v.currentTime-10);this.feedback('−10');break;case'l':this.seek(v.currentTime+10);this.feedback('+10');break;case'home':this.seek(0);break;case'end':this.seek(this.duration());break;case'm':v.muted=!v.muted;break;case'c':this.toggleCaptions();break;case'f':this.fullscreen();break;case'escape':if(this.hasAttribute('data-panel'))this.removeAttribute('data-panel');else handled=false;break;case'arrowup':v.volume=Math.min(1,v.volume+.05);v.muted=false;break;case'arrowdown':v.volume=Math.max(0,v.volume-.05);break;case',':if(v.paused)this.seek(v.currentTime-1/this.frameRate);break;case'.':if(v.paused)this.seek(v.currentTime+1/this.frameRate);break;default:if(/^[0-9]$/.test(key))this.seek(this.duration()*Number(key)/10);else handled=false;}
      if(handled){activePlayer=this;event.preventDefault();event.stopPropagation();this.wake();}
    }
    // THE CONTROLS GO AWAY after 2.8 s of a playing film with nothing happening. A key that was only CLICKED does not
    // hold them (it held them for ever: a clicked button keeps the focus, and any shortcut then made it
    // `:focus-visible`); a key reached with Tab does, and so does a mouse resting on the controls, which asks again later.
    wake(){
      this.removeAttribute('data-idle');clearTimeout(this._idleTimer);this.run();if(!this._video||this._video.paused)return;
      this._idleTimer=setTimeout(()=>{
        if(this._dragging||(!this._touch&&this.shadowRoot.querySelector('.row:hover,.seek:hover,.labels:hover'))){this.wake();return;}
        if(!(this._tabbed&&this.shadowRoot.activeElement)&&!this.hasAttribute('data-panel'))this.sleep();
      },2800);
    }
    sleep(){clearTimeout(this._idleTimer);this.setAttribute('data-idle','');this.tip(null);}
    feedback(content){
      // An icon (play, pause, next) pops and grows away, as YouTube's does; words (a time, a speed, +10) hold as a pill.
      const el=this.$('.feedback'),text=!String(content).startsWith('<svg');el.innerHTML=content;clearTimeout(this._feedbackTimer);
      el.classList.remove('pop','show');el.classList.toggle('text',text);
      if(text){el.classList.add('show');this._feedbackTimer=setTimeout(()=>el.classList.remove('show'),700);}
      else{void el.offsetWidth;el.classList.add('pop');}
    }
    message(text){const el=this.$('.status');el.textContent=text;el.style.display='block';clearTimeout(this._statusTimer);this._statusTimer=setTimeout(()=>el.style.display='none',3500);}
  }
  customElements.define('stormy-video-player',StormyVideoPlayer);
})();
