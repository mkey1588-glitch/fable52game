import{D as e,F as t,M as n,j as r,x as i}from"./index-C_8V-4tu.js";import{t as a}from"./draw-C4-y82mV.js";var o=`
/* page hygiene: the page is a game board, not a document. No pan, no pinch, no double-tap zoom, no rubber band, no
   pull-to-refresh, no text selection, no long-press callout, no grey tap flash. (touch-action does the real work;
   a scrolling panel that wants its own pan sets touch-action on itself: the rule only reaches up to the nearest scroller) */
html.touch, html.touch body { touch-action: none; overscroll-behavior: none; -webkit-user-select: none; user-select: none;
  -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
html.touch #game, html.touch #ui, html.touch #cine, html.touch #sb { touch-action: none; -webkit-user-select: none; user-select: none;
  -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }
html.touch #ui button, html.touch #ui input { touch-action: manipulation; -webkit-tap-highlight-color: transparent; }

/* THE SURFACE: one element over the picture that hears every finger the menus do not (z 45: above the HUD, its
   prompts, cutscene cards and banners; under the Scheme Book 50, the menus 60 and the iris 70, which cover it by themselves) */
html.touch #tc { position: absolute; inset: 0; z-index: 45; pointer-events: auto; touch-action: none; overflow: hidden;
  -webkit-user-select: none; user-select: none; -webkit-touch-callout: none;
  --tk: #0d0822; --tw: #fff8ea; --rest: 0.62;
  --tf-hud: 'Bangers', 'Luckiest Guy', Impact, sans-serif; --tf-logo: 'Luckiest Guy', 'Bangers', Impact, sans-serif;
  --tf-spook: 'Creepster', 'Bangers', fantasy; --tf-body: 'Fredoka', system-ui, sans-serif; }
/* (the probe that reads env(safe-area-inset-*) for the layout: never seen) */
html.touch #tc .tc-safe { position: absolute; left: 0; top: 0; width: 0; height: 0; visibility: hidden; pointer-events: none;
  padding: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px); }

/* TURN ME SIDEWAYS: the game is a wide picture. Upright, this card is all there is (and the night is paused under it).
   The whole card is a button (touch/page.js): where a page may turn the screen itself, a tap does */
html.touch #tc-turn { position: fixed; inset: 0; z-index: 1500; display: grid; place-items: center; background: #1b1440; color: #0d0822; text-align: center;
  touch-action: none; -webkit-user-select: none; user-select: none; overflow: hidden; cursor: pointer; }
html.touch #tc-turn[hidden] { display: none; }
html.touch #tc-turn .rays { position: absolute; left: 50%; top: 50%; width: 240vmax; height: 240vmax; margin: -120vmax 0 0 -120vmax;
  background: repeating-conic-gradient(#241a52 0 11.25deg, #1b1440 0 22.5deg); }
html.touch #tc-turn .card { position: relative; width: min(78vw, 23em); padding: 5vw 5vw 5.5vw; font-size: min(5vw, 3.2vh); background: #efe3c2; border: 5px solid #0d0822;
  border-radius: 255px 18px 225px 18px / 18px 225px 18px 255px; box-shadow: 7px 8px 0 #0d0822; transform: rotate(-2deg); }
html.touch #tc-turn svg { display: block; width: 58%; margin: 0 auto 3vw; overflow: visible; }
html.touch #tc-turn .ph { transform-box: fill-box; transform-origin: 50% 50%; animation: tc-turn 1.5s steps(1) infinite; }
html.touch #tc-turn .arrow { animation: tc-turn-a 1.5s steps(1) infinite; }
html.touch #tc-turn b { display: block; font: 2.5em/0.95 'Luckiest Guy', 'Bangers', Impact, sans-serif; letter-spacing: 0.01em; color: #ffe14a;
  -webkit-text-stroke: 0.2em #0d0822; paint-order: stroke fill; text-shadow: 0.08em 0.1em 0 #0d0822; }
html.touch #tc-turn p { margin: 0.9em 0 0; font: 600 1em/1.25 'Fredoka', system-ui, sans-serif; }
/* (the cure for a screen that stays tall, lettered under a cut line once the card has been up a few seconds) */
html.touch #tc-turn p.late { margin: 0.75em -0.3em 0; padding: 0.6em 0.3em 0; border-top: 3px dashed #0d0822; font-size: max(13px, 0.8em); line-height: 1.22; animation: tc-late 0.25s steps(3) both; }
html.touch #tc-turn p.late[hidden] { display: none; }
@keyframes tc-late { 0% { transform: scale(0.82); opacity: 0; } 34% { transform: scale(1.05); opacity: 1; } 100% { transform: none; } }
/* (a wide screen in a tall window: the telephone already lies on its side, and nothing asks for a turn) */
html.touch #tc-turn.wide .ph { animation: none; transform: rotate(-90deg); } html.touch #tc-turn.wide .arrow { animation: none; opacity: 0; }
@keyframes tc-turn { 0%, 100% { transform: rotate(0deg); } 34% { transform: rotate(-45deg); } 50%, 84% { transform: rotate(-90deg); } }
@keyframes tc-turn-a { 0%, 100% { opacity: 1; } 50%, 84% { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { html.touch #tc-turn .ph { animation: none; transform: rotate(-90deg); } html.touch #tc-turn .arrow { animation: none; opacity: 0; } html.touch #tc-turn p.late { animation: none; } }
`,s=`
/* a phone: the rack, its OFF chip, the BOO and ability dials and the stamina wheel are the rack's five faces, the BOO
   and ability buttons and the stick's second ring there. The faces stand in a row that ends beside BOO (touch/rack.js);
   the badge keeps the bottom centre, and steps left only by what a full row on a narrow phone needs (--tc-rack-pad) */
html.phone #ui .of-rack, html.phone #ui .of-q, html.phone #ui .of-boo, html.phone #ui .of-abil, html.phone #ui .of-stam { display: none; }
html.phone #ui .of-row { padding-right: var(--tc-rack-pad, 0px); min-height: 60px; }
/* any touch screen: the Scheme Book tab and the rehearsal's SKIP plate both sit in the BOO corner and both name a key:
   the book chip and the SKIP chip stand in for them */
html.touch #ui .hud-book, html.touch #ui .reh-skip { display: none; }
/* the Scheme Book's dusk list and its START THE NIGHT plate hang in the bottom-right corner, over the placing verbs:
   they stand to the left of the thumb's cluster instead (the list itself is not touched) */
html.touch #sb .sb-dusk { right: calc(var(--tc-cluster, 240px) + 8px); }
`,c=.62,l=`
html.touch #tc .tc { position: absolute; left: 0; top: 0; display: none; place-items: center; pointer-events: none; --gc: #ffe14a; --fc: var(--tw); }
html.touch #tc .tc.on { display: grid; }
html.touch #tc .tc-art { position: relative; flex: none; opacity: var(--rest); transform-origin: 50% 60%; transition: opacity 0.12s steps(2); }
html.touch #tc .tc-art > svg { position: absolute; left: 0; top: 0; width: 100%; height: 100%; overflow: visible; }
html.touch #tc .tc.down .tc-art { opacity: 1; transform: scale(1.1, 0.86); transition: none; }
html.touch #tc .tc.pop .tc-art { animation: tc-pop 0.25s steps(3) both; }
html.touch #tc .tc.no .tc-art { animation: tc-no 0.3s steps(1) both; }
html.touch #tc .tc.over .tc-art { display: none; }
html.touch #tc .tc.dim .tc-art { opacity: 0.34; }
html.touch #tc .tc.dim .tc-art > svg, html.touch #tc .tc.dim .rim, html.touch #tc .tc.dim .pic { filter: grayscale(1); }
@keyframes tc-pop { 0% { transform: scale(0.6); } 34% { transform: scale(1.14, 1.08); } 67% { transform: scale(0.96, 1.02); } 100% { transform: none; } }
@keyframes tc-no { 0%, 100% { transform: none; } 20%, 60% { transform: translateX(-4px) rotate(-3deg); } 40%, 80% { transform: translateX(4px) rotate(3deg); } }

/* the words on a control: the HUD's lettering, ink round every letter */
html.touch #tc .tc b.w { position: absolute; left: -30%; right: -30%; top: 50%; transform: translateY(-50%) rotate(-5deg); text-align: center; font: 400 21px/0.92 var(--tf-spook); letter-spacing: 0.03em;
  color: var(--tw); -webkit-text-stroke: 5px var(--tk); paint-order: stroke fill; white-space: pre-line; }
html.touch #tc .tc b.w.s { font: 400 15px/0.95 var(--tf-hud); letter-spacing: 0.04em; -webkit-text-stroke: 4px var(--tk); }
html.touch #tc .tc em.sub { position: absolute; left: -60%; right: -60%; bottom: -3px; text-align: center; font: 400 14px/1 var(--tf-hud); font-style: normal; letter-spacing: 0.05em; color: #ffe14a;
  -webkit-text-stroke: 4px var(--tk); paint-order: stroke fill; white-space: nowrap; }
html.touch #tc .tc em.sub:empty { display: none; }
html.touch #tc .tc em.sub.bad { color: #ff8f85; }
/* why not: one line beside the control, for as long as it matters */
html.touch #tc .tc em.why { position: absolute; right: 100%; top: 50%; margin-right: 6px; transform: translateY(-50%); max-width: 190px; text-align: right; font: 600 12px/1.1 var(--tf-body); font-style: normal;
  color: var(--tw); -webkit-text-stroke: 3.5px var(--tk); paint-order: stroke fill; white-space: nowrap; }
html.touch #tc .tc em.why:empty { display: none; }

/* the cooldown sweep (the same wedge the HUD's dials wear) and the hold ring */
html.touch #tc .tc i.cd { display: none; position: absolute; inset: 5%; border-radius: 50%; --p: 0; background: conic-gradient(transparent calc(var(--p) * 360deg), rgba(40, 30, 70, 0.8) 0); }
html.touch #tc .tc.cool i.cd { display: block; }
html.touch #tc .tc.cool.lockd i.cd { background: conic-gradient(transparent calc(var(--p) * 360deg), rgba(232, 55, 44, 0.78) 0); }
html.touch #tc .tc.cool .tc-art { opacity: 0.78; }
html.touch #tc .tc b.sec { display: none; position: absolute; left: 0; right: 0; top: 50%; transform: translateY(-50%); text-align: center; font: 400 22px/1 var(--tf-hud); color: var(--tw); -webkit-text-stroke: 5px var(--tk); paint-order: stroke fill; }
html.touch #tc .tc.cool b.sec { display: block; }
html.touch #tc .tc i.ring { display: none; position: absolute; inset: 0; border-radius: 50%; --p: 0; background: conic-gradient(#ffe14a calc(var(--p) * 360deg), transparent 0);
  -webkit-mask: radial-gradient(closest-side, transparent calc(100% - 6px), #000 calc(100% - 5px)); mask: radial-gradient(closest-side, transparent calc(100% - 6px), #000 calc(100% - 5px)); }
html.touch #tc .tc.holding i.ring { display: block; }

/* round controls: a flat disc inside an ink line, the picture on it */
html.touch #tc .tc i.rim { position: absolute; inset: 0; box-sizing: border-box; border-radius: 50%; background: var(--fc); border: 3px solid var(--tk); }
html.touch #tc .tc i.pic { position: absolute; inset: 17%; } html.touch #tc .tc i.pic svg { display: block; width: 100%; height: 100%; overflow: visible; }
html.touch #tc .tc i.pic.big { inset: 4%; border-radius: 50%; overflow: hidden; }
html.touch #tc .tc i.badge { display: none; position: absolute; right: 0; bottom: 0; width: 18px; height: 18px; } html.touch #tc .tc i.badge svg { display: block; width: 100%; height: 100%; }
html.touch #tc .tc.locked i.badge, html.touch #tc .tc.dim.why-lock i.badge { display: block; }

/* a round control that is a WORD (TURN, SELL, CLIMB OUT): the word on the disc */
html.touch #tc .tc-word i.rim { background: #ffe14a; } html.touch #tc .tc-word b.w.s, html.touch #tc .tc-use.words b.w.s { color: var(--tk); -webkit-text-stroke: 0; }
/* (a word on glass: SKIP. The knob's look, for a control that is never the thing to do) */
html.touch #tc .tc-ghost i.rim { background: rgba(255, 248, 234, 0.14); box-shadow: inset 0 0 0 2px var(--tw); }
html.touch #tc .tc-ghost b.w.s { color: var(--tw); -webkit-text-stroke: 4px var(--tk); }
html.touch #tc .tc-use.words i.pic { display: none; } html.touch #tc .tc-use.words i.rim { background: #ffe14a; }
html.touch #tc .tc-build b.w.s { font-size: 21px; } html.touch #tc .tc-build.poor em.sub { color: #ff8f85; }
html.touch #tc .tc-word[data-tc="sell"] i.rim { background: #ffb347; } html.touch #tc .tc-word[data-tc="putback"] i.rim, html.touch #tc .tc-word[data-tc="move"] i.rim { background: var(--tw); }
html.touch #tc .tc-jump i.pic { inset: 22%; }
/* the costume's own move, named in the BOO's lettering across the foot of its disc (VANISH, ROAR, TOSS, CACKLE) */
html.touch #tc .tc-abil em.sub { bottom: -6px; transform: rotate(-4deg); font: 400 13px/1 var(--tf-spook); letter-spacing: 0.06em; color: var(--tw); -webkit-text-stroke: 3.5px var(--tk); }

/* BOO!: the comic burst. With no costume on it is only a faint ring (the feeble boo is the game's own gag) */
html.touch #tc .tc-boo .k { fill: var(--tk); } html.touch #tc .tc-boo .o { fill: #e8372c; } html.touch #tc .tc-boo .i { fill: var(--gc); }
html.touch #tc .tc-boo .r1, html.touch #tc .tc-boo .r2 { display: none; fill: none; }
html.touch #tc .tc-boo.faint .tc-art { opacity: 0.35; }
html.touch #tc .tc-boo.faint.down .tc-art { opacity: 0.8; }
html.touch #tc .tc-boo.faint .k, html.touch #tc .tc-boo.faint .o, html.touch #tc .tc-boo.faint .i { display: none; }
html.touch #tc .tc-boo.faint .r1 { display: block; stroke: var(--tk); stroke-width: 11; } html.touch #tc .tc-boo.faint .r2 { display: block; stroke: var(--tw); stroke-width: 4.5; stroke-dasharray: 17 9; stroke-linecap: round; }
html.touch #tc .tc-boo.faint b.w { font-size: 15px; -webkit-text-stroke-width: 4px; }
html.touch #tc .tc-boo.long b.w { font-size: 17px; }
html.touch #tc .tc-boo.fire .tc-art > svg { animation: tc-fire 0.25s steps(3) both; }
@keyframes tc-fire { 0% { transform: scale(1.35) rotate(9deg); } 100% { transform: none; } }
/* BOO! NOW: out of hiding this second, a BOO is a SURPRISE. The burst is whole and bigger (touch/verbs.js), its word is
   yellow, it throbs, and the window drains round it as a ring: paper-yellow over ink, as the stick's stamina line is */
html.touch #tc .tc-boo .n1, html.touch #tc .tc-boo .n2 { display: none; fill: none; }
html.touch #tc .tc-boo.now .tc-art { opacity: 1; }
html.touch #tc .tc-boo.now .tc-art > svg { animation: tc-now 0.5s steps(2) infinite; }
html.touch #tc .tc-boo.now .n1 { display: block; stroke: var(--tk); stroke-width: 9; }
html.touch #tc .tc-boo.now .n2 { display: block; stroke: #ffe14a; stroke-width: 4.5; }
html.touch #tc .tc-boo.now b.w { font-size: 19px; color: #ffe14a; }
@keyframes tc-now { 50% { transform: scale(1.06); } }

/* WALK: a thin ring where the thumb landed and a knob under it. No fill: the manor shows through */
html.touch #tc .tc-stick { --run: 0; }
html.touch #tc .tc-stick .tc-art { opacity: 0.7; transform: none; }
html.touch #tc .tc-stick .ring1 { fill: none; stroke: var(--tk); stroke-width: 5; } html.touch #tc .tc-stick .ring2 { fill: none; stroke: var(--tw); stroke-width: 2; }
/* (the second ring, fainter and dotted: push PAST the ring to here and he runs. Running, it is the thick one, and its paper line is the stamina he has left) */
html.touch #tc .tc-stick .out1 { fill: none; stroke: var(--tk); stroke-width: 5.5; stroke-linecap: round; stroke-dasharray: 0.1 13; opacity: 0.75; }
html.touch #tc .tc-stick .out2 { fill: none; stroke: var(--tw); stroke-width: 2.6; stroke-linecap: round; stroke-dasharray: 0.1 13; }
html.touch #tc .tc-stick.run .out1 { stroke-width: 9; stroke-dasharray: none; opacity: 1; } html.touch #tc .tc-stick.run .out2 { stroke-width: 5; stroke: #ffe14a; stroke-linecap: butt; stroke-dasharray: none; }
html.touch #tc .tc-stick.low .out2 { stroke: #ff8f85; }
html.touch #tc .tc-stick .knob { position: absolute; left: 50%; top: 50%; width: 44px; height: 44px; margin: -22px 0 0 -22px; box-sizing: border-box; border-radius: 50%; border: 3px solid var(--tk);
  box-shadow: inset 0 0 0 2px var(--tw); background: rgba(255, 248, 234, 0.16); }
html.touch #tc .tc-stick.run .knob { background: rgba(255, 225, 74, 0.4); }
/* (its first-nights hint: a thumbprint where a left thumb rests, gone for good once the stick has been used) */
html.touch #tc .tc-hint .tc-art { opacity: 0.4; animation: tc-hint 1s steps(2) infinite; }
@keyframes tc-hint { 50% { transform: translateY(-3px); } }

/* the chips: PAUSE, the book, CLOSE, SKIP */
html.touch #tc .tc-line .l1 { fill: none; stroke: var(--tk); stroke-width: 13; } html.touch #tc .tc-line .l2 { fill: none; stroke: var(--tw); stroke-width: 5.5; }
html.touch #tc .tc-book.big b.w { top: auto; bottom: -3px; transform: rotate(-4deg); color: #ffe14a; font: 400 17px/1 var(--tf-hud); -webkit-text-stroke: 4.5px var(--tk); }
html.touch #tc .tc-book b.w { display: none; } html.touch #tc .tc-book.big b.w { display: block; }
html.touch #tc .tc-book.new .tc-art { animation: tc-hint 0.5s steps(2) infinite; opacity: 0.9; }
/* (the Phantom's frame is pale, and on a tablet PAUSE, the chained book and his own face at the foot of the arc lie ON
   it: a paper line on pale paper, a grey chip on grey, the frame's hem drawn through the face. For as long as that
   frame is up, class pale from index.js, those three are drawn in their own ink; on the frame they cover no picture) */
html.touch:not(.phone) #tc.pale .tc-pause .tc-art, html.touch:not(.phone) #tc.pale .tc-face[data-tc="rack-grimsby"] .tc-art { opacity: 1; }
html.touch:not(.phone) #tc.pale .tc-book.dim .tc-art { opacity: 0.72; }

/* the rack's five faces (phone): who he is dressed as, one tap each */
html.touch #tc .tc-face { --mc: #a79bb8; }
html.touch #tc .tc-face i.rim { background: #2a1c4a; border-width: 2.5px; }
html.touch #tc .tc-face.worn .tc-art { opacity: 1; } html.touch #tc .tc-face.worn i.rim { background: var(--mc); } html.touch #tc .tc-face.worn i.pic.big { inset: 11%; }
html.touch #tc .tc-face .art, html.touch #tc .tc-face .sil { display: block; width: 100%; height: 100%; }
html.touch #tc .tc-face .sil { display: none; } html.touch #tc .tc-face.locked .art { display: none; } html.touch #tc .tc-face.locked .sil { display: block; }
html.touch #tc .tc-face.locked .tc-art { opacity: 0.45; }
html.touch #tc .tc-face.home i.rim { background: var(--mc); }
html.touch #tc .tc-face i.risk { display: none; position: absolute; left: 0; top: 0; width: 16px; height: 16px; } html.touch #tc .tc-face i.risk svg { display: block; width: 100%; height: 100%; }
html.touch #tc .tc-face.seen i.risk, html.touch #tc .tc-face.line i.risk { display: block; }
html.touch #tc .tc-face.seen i.rim { border-color: #e8372c; } html.touch #tc .tc-face.line i.rim { border-color: #ffe14a; }
html.touch #tc .tc-face b.w.s { top: auto; bottom: -7px; transform: none; font-size: 11px; -webkit-text-stroke-width: 3px; }
html.touch #tc.calm .tc-art, html.touch #tc.calm .tc-art > svg { animation: none !important; }
`,u=560,d=.15,f=300,p=[`Grimsby Manor is a wide house. It does not fit in a tall telephone.`,`This haunting is presented in glorious wide-screen.`,`Nobody ever got away with it standing up.`],m=`MAKE ME<br>WIDE`,h=`TURN ME<br>SIDEWAYS`,g=`Give the manor the whole screen.`,_=3e3,v=`Still tall? Your screen is locked upright. Open Control Centre and tap the lock.`,y=`Still tall? Tap me, or switch Auto-rotate on.`,b=[60,250,600,1200];function x(e,t){let n=document.documentElement,r=e.canvas,i={w:0,h:0,u:0,upright:!1,wide:!1,phone:!1,safe:{l:0,r:0,t:0,b:0},timer:0},a=e=>e.preventDefault();document.addEventListener(`contextmenu`,a);for(let e of[`gesturestart`,`gesturechange`,`gestureend`])document.addEventListener(e,a,{passive:!1});let o=document.createElement(`div`);o.id=`tc-turn`,o.hidden=!0,o.setAttribute(`role`,`alert`);let s=`#0d0822`;o.innerHTML=`<i class="rays"></i><div class="card">
    <svg viewBox="0 0 200 150" aria-hidden="true">
      <path class="arrow" d="M150 34a62 62 0 0 1 22 60" fill="none" stroke="${s}" stroke-width="7" stroke-linecap="round"/><path class="arrow" d="M184 86l-13 16-12-18Z" fill="${s}" stroke="${s}" stroke-width="5" stroke-linejoin="round"/>
      <g class="ph"><rect x="64" y="10" width="72" height="130" rx="13" fill="#5b2a6e" stroke="${s}" stroke-width="7"/><rect x="73" y="24" width="54" height="96" rx="4" fill="#bfe9ff" stroke="${s}" stroke-width="4"/>
        <path d="M100 42c-12 0-17 10-17 20v28l6-5 5 5 6-5 6 5 5-5 6 5V62c0-10-5-20-17-20Z" fill="#fff8ea" stroke="${s}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="94" cy="63" rx="3" ry="5" fill="${s}"/><ellipse cx="106" cy="63" rx="3" ry="5" fill="${s}"/>
        <circle cx="100" cy="130" r="4" fill="${s}"/></g>
    </svg><b>${h}</b><p></p><p class="late" hidden></p></div>`,document.body.appendChild(o);let c=o.querySelector(`b`),l=o.querySelector(`p`),x=o.querySelector(`.late`);o.addEventListener(`click`,()=>{t.device&&t.device.goFull&&t.device.goFull()});let S=()=>{let e=window.screen&&screen.orientation;return screen.width>screen.height||!!(e&&typeof e.type==`string`&&e.type.indexOf(`landscape`)===0)},C=0;function w(e){let t=S();(e||t!==i.wide)&&(i.wide=t,o.classList.toggle(`wide`,t),c.innerHTML=t?m:h,l.textContent=t?g:p[Math.floor(Math.random()*p.length)],x.hidden=!0,clearTimeout(C),C=0,t||(C=setTimeout(()=>{x.textContent=typeof navigator.standalone==`boolean`?v:y,x.hidden=!1},_)))}function T(){return[document.getElementById(`ui`),document.getElementById(`cine`),document.getElementById(`sb`)]}function E(){let e=t.surface&&t.surface.querySelector(`.tc-safe`);if(!e)return!1;let n=getComputedStyle(e),r=e=>parseFloat(e)||0,a=i.safe,o=r(n.paddingTop),s=r(n.paddingRight),c=r(n.paddingBottom),l=r(n.paddingLeft);return o===a.t&&s===a.r&&c===a.b&&l===a.l?!1:(a.t=o,a.r=s,a.b=c,a.l=l,!0)}function D(){let r=window.innerWidth,a=window.innerHeight;i.w=r,i.h=a,i.u=Math.max(.3,Math.min(a/1080,r/1920));let s=`${i.u.toFixed(4)}px`;for(let e of T())e&&e.style.getPropertyValue(`--u`)!==s&&e.style.setProperty(`--u`,s);let c=a<u;(c!==i.phone||!i.init)&&(i.phone=c,n.classList.toggle(`phone`,c));let l=a>r;l!==i.upright||!i.init?(i.upright=l,o.hidden=!l,l?(w(!0),t.release(`upright`),e.simActive&&!e.test&&e.flow.setPaused(!0)):(clearTimeout(C),C=0)):l&&w(!1),i.init=!0,E(),t.layout&&t.layout()}let O={w:window.innerWidth,h:window.innerHeight},k=()=>{i.timer=0,O={w:window.innerWidth,h:window.innerHeight};let e=new Event(`resize`);e.tcPass=!0,window.dispatchEvent(e)};i.hold=e=>{let t=window.innerWidth,n=window.innerHeight;if(e&&e.tcPass)return D(),!1;let a=Math.abs(n-O.h)/Math.max(1,O.h);return t===O.w&&a<d&&n>t==O.h>O.w?((t!==i.w||n!==i.h)&&(r.style.width=`${t}px`,r.style.height=`${n}px`,D()),clearTimeout(i.timer),i.timer=a>0?setTimeout(k,f):0,!0):(clearTimeout(i.timer),i.timer=0,O={w:t,h:n},D(),!1)};let A=()=>{(window.innerWidth!==i.w||window.innerHeight!==i.h)&&window.dispatchEvent(new Event(`resize`))};window.visualViewport&&window.visualViewport.addEventListener(`resize`,A);let j=()=>{A(),D()},M=()=>{for(let e of b)setTimeout(j,e)};return window.addEventListener(`orientationchange`,M),window.screen&&screen.orientation&&screen.orientation.addEventListener&&screen.orientation.addEventListener(`change`,M),i.check=()=>{A(),i.upright&&w(!1),E()&&t.layout&&t.layout()},window.addEventListener(`blur`,()=>{t.release(`blur`),e.simActive&&!e.test&&e.flow.setPaused(!0)}),document.addEventListener(`visibilitychange`,()=>{document.hidden&&t.release(`hidden`)}),i.apply=D,i}function S(e){let t={live:!1,cine:!1,set:`off`,walk:!1,mode:`boot`,dusk:!1,night:!1,rehearsal:!1,moral:!1,mask:null,changing:!1,hiding:null,peeping:null,headAway:!1,airborne:!1,book:!1,carry:null,placer:null,map:!1,upright:!1};return t.read=()=>{let n=e.player,r=e.mode,i=r===`build`||r===`night`;if(t.mode=r,t.cine=!!(e.cineHold||e.cine&&e.cine.playing),t.live=i&&!e.paused&&!t.cine&&!t.upright,t.dusk=r===`build`,t.night=r===`night`,t.rehearsal=!!(e.run&&e.run.rehearsal),t.moral=!1,t.rehearsal&&e.rehearsal)try{let n=e.rehearsal.state();t.moral=!!(n&&n.on&&n.id===`moral`)}catch{t.moral=!1}t.mask=n.mask||null,t.changing=!!n.changing,t.hiding=n.hiding||null,t.peeping=n.peeping||null,t.headAway=!!n.headAway,t.airborne=!!n.airborne;let a=e.build&&e.build.state;return t.book=!!(e.items.open&&a),t.carry=t.book&&a.carry||null,t.placer=t.book?a.placer:null,t.map=!!(e.ui&&e.ui.mapOpen),t.set=t.live?t.hiding?`hide`:t.peeping?`peep`:t.headAway?`headaway`:t.carry?`carry`:t.book?`book`:`open`:t.cine&&!e.paused&&!t.upright?`cine`:`off`,t.walk=t.live&&!t.hiding&&!t.peeping&&!t.headAway&&!n.frozen,t},t}var C=44,w=.2;function T(e,t){let n=[],r=Object.create(null),i=-9;function a(e){let n=document.createElement(`div`);n.className=`tc ${e.cls||``}`.trim(),n.dataset.tc=e.name;let r=null;e.html&&(r=document.createElement(`div`),r.className=`tc-art`,r.innerHTML=e.html(t.draw),n.appendChild(r)),t.surface.appendChild(n);let i={name:e.name,def:e,el:n,art:r,on:!1,down:!1,touch:null,x:0,y:0,w:0,h:0,s:0,key:``,f:{},t:{},p:{},n:{},q(e){return i.n[e]||(i.n[e]=n.querySelector(e))},flag(e,t){return t=!!t,i.f[e]!==t&&(i.f[e]=t,n.classList.toggle(e,t)),t},text(e,t){if(i.t[e]!==t){i.t[e]=t;let n=i.q(e);n&&(n.textContent=t)}},html(e,t){if(i.t[e]!==t){i.t[e]=t;let n=i.q(e);n&&(n.innerHTML=t)}},sweep(e,t,n=24){let r=Math.round(Math.max(0,Math.min(1,t))*n);if(i.p[e]!==r){i.p[e]=r;let t=i.q(e);t&&t.style.setProperty(`--p`,(r/n).toFixed(3))}},css(e,t){i.p[e]!==t&&(i.p[e]=t,n.style.setProperty(e,t))},attr(e,t){i.p[`@${e}`]!==t&&(i.p[`@${e}`]=t,n.setAttribute(e,t))},kick(e){n.classList.remove(e),n.offsetWidth,n.classList.add(e),clearTimeout(i[`_${e}`]),i[`_${e}`]=setTimeout(()=>n.classList.remove(e),400)}};return i}let o=(e,t,n)=>typeof e==`function`?e(t):e??n;function s(e,t,n,r){let i=e.def,a=i.over?i.over(t):!1;if(e.flag(`over`,a!==!1)){if(!r&&e.w)return;let t=a&&a.getBoundingClientRect();if(!t||t.width<1||t.height<1){e.w=e.h=0,e.key=``;return}e.w=Math.max(C,t.width),e.h=Math.max(C,t.height),e.x=t.left+t.width/2,e.y=t.top+t.height/2,e.s=0}else{let r=i.at(n,t),a=o(i.size,t,C)*n.k,s=Math.max(C,o(i.hit,t,0)*n.k,a);e.x=r.x,e.y=r.y,e.w=e.h=s,e.s=a}let s=`${e.x.toFixed(1)},${e.y.toFixed(1)},${e.w.toFixed(1)},${e.h.toFixed(1)},${e.s.toFixed(1)}`;s!==e.key&&(e.key=s,e.el.style.width=`${e.w.toFixed(1)}px`,e.el.style.height=`${e.h.toFixed(1)}px`,e.el.style.transform=`translate(${(e.x-e.w/2).toFixed(1)}px, ${(e.y-e.h/2).toFixed(1)}px)`,e.art&&(e.art.style.width=`${e.s.toFixed(1)}px`,e.art.style.height=`${e.s.toFixed(1)}px`))}let c={list:n,by:r,add(e){if(!e||!e.name)return null;if(r[e.name])return r[e.name];let t=a(e);return n.push(t),r[e.name]=t,t},get:e=>r[e]||null,sync(e,r,a,o){let l=o||a-i>w;l&&(i=a);for(let i=0;i<n.length;i++){let a=n[i],o=a.def,u=!1;try{u=!!o.show(e)}catch(e){u=!1,c.fail(a,e)}if(u&&(s(a,e,r,l||!a.on),a.f.over&&!a.w&&(u=!1)),u!==a.on&&(a.on=u,a.el.classList.toggle(`on`,u),!u&&a.down&&t.lift(a,!0),u&&a.art&&!a.f.over&&!o.quiet&&e.live&&a.kick(`pop`)),u&&o.tick)try{o.tick(a,e)}catch(e){c.fail(a,e)}}},hit(e,t){let r=null,i=1/0;for(let a=0;a<n.length;a++){let o=n[a];if(!o.on||o.def.passive||Math.abs(e-o.x)>o.w/2||Math.abs(t-o.y)>o.h/2)continue;let s=(e-o.x)*(e-o.x)+(t-o.y)*(t-o.y);s<i&&(i=s,r=o)}return r},zones(){let e=[];for(let t=0;t<n.length;t++){let r=n[t];if(!r.on)continue;let i=r.s||0;e.push({name:r.name,x:r.x-(i||r.w)/2,y:r.y-(i||r.h)/2,w:i||r.w,h:i||r.h,drawn:!!r.art&&!r.f.over,hit:{x:r.x-r.w/2,y:r.y-r.h/2,w:r.w,h:r.h}})}return e},fail(e,t){e.failed||(e.failed=!0,console.error(`[touch] control "${e.name}"`,t))}};return c}var E=52,D=.16,O=.72,k=.45,A=1.6,j=1.3,M=1.9,ee=20,N=32,P=250,F=.42,te=.24,ne=10,re=500,ie=14,ae=190*Math.PI/180,oe=.0022,se=420;function I(e,t){let n=e.input.sim,r=t.S,i=t.P,a=t.controls,o=new Map,s=t.stick={id:null,on:!1,ox:0,oy:0,kx:0,ky:0,vx:0,vz:0,n:0,raw:0,run:!1,pushed:!1,used:!1,r:E},c=0,l=!1,u=()=>ae/(oe*Math.max(320,i.w));function d(e,t,i){if(!r.live)return;let a=u(),o=e=>Math.max(-420,Math.min(se,e));n.look(o((t-e.x)*a),o((i-e.y)*a))}function f(e,n){let r=s.r,a=e-s.ox,o=n-s.oy,c=Math.hypot(a,o),l=c/r;if(l>M){let t=c-r*M;s.ox+=a/c*t,s.oy+=o/c*t,a=e-s.ox,o=n-s.oy,c=r*M}let u=Math.min(1,l);if(s.n=u,s.raw=Math.min(M,l),s.kx=a,s.ky=o,u<D)s.vx=0,s.vz=0,s.run=!1;else{let r=k+.55*Math.min(1,(u-D)/.5599999999999999);s.vx=a/c*r,s.vz=o/c*r;let d=s.run?N:ee,f=u>=O&&(e<=d&&-a>c*.7||n>=i.h-d&&o>c*.7);s.run=l>=1.6||f||s.run&&l>=j,s.pushed=!0,s.used||(s.used=!0,t.stickUsed&&t.stickUsed())}p()}function p(){let n=s.on&&r.walk;e.input.ax=n?s.vx:0,e.input.az=n?s.vz:0,t.holdKey(`ShiftRight`,n&&s.run)}function m(){s.id=null,s.on=!1,s.vx=s.vz=0,s.n=s.raw=0,s.run=!1,p()}t.feedStick=p;function h(e,n){let c=e.clientX,l=e.clientY;o.has(e.identifier)&&v(e,n,!0);let u={id:e.identifier,role:`idle`,x0:c,y0:l,x:c,y:l,t0:performance.now(),at:n,far:0,c:null,looking:!1};o.set(u.id,u),t.fresh();let d=a.hit(c,l);if(d){d.down?u.role=`look`:(u.role=`ctl`,u.c=d,t.press(d,u));return}if(r.set!==`off`){if(r.set===`cine`){u.role=`tap`;return}if(!(t.swallow&&t.swallow(c,l))){if(r.walk&&c<i.w*F&&l>i.h*te){let e=s.id!=null&&!s.pushed?o.get(s.id):null;if(e&&n-e.at>P&&(e.role=`idle`,s.id=null),s.id==null){u.role=`stick`,s.id=u.id,s.on=!0,s.pushed=!1,s.r=E*t.L.k,s.ox=c,s.oy=l,f(c,l);return}}u.role=`look`}}}function g(e){let t=o.get(e.identifier);if(!t)return;let n=e.clientX,r=e.clientY;t.far=Math.max(t.far,Math.hypot(n-t.x0,r-t.y0)),t.role===`stick`?f(n,r):t.role===`look`?d(t,n,r):t.role===`ctl`&&(t.looking?d(t,n,r):t.far>ne&&(t.looking=!0)),t.x=n,t.y=r}let _=()=>(e.mode===`night`||e.mode===`build`)&&!e.cineHold&&!e.player.frozen;function v(i,a,l){let u=o.get(i.identifier);if(u){if(o.delete(u.id),u.role===`stick`&&s.id===u.id&&m(),u.role===`ctl`){u.c&&u.c.touch===u.id&&t.lift(u.c,l);return}if(!(l||u.dead)&&a-u.at<re&&u.far<ie){if(r.read(),u.role===`tap`){r.cine&&u.t0>c&&!_()&&n.click(0);return}(u.role===`look`||u.role===`stick`)&&r.live&&r.map&&e.ui.toggleMap&&e.ui.toggleMap(!1)}}}let y=t.surface,b=(e,t,n)=>{for(let r=0;r<e.changedTouches.length;r++)t(e.changedTouches[r],e.timeStamp,n);if(!o.size||!e.touches)return;let r=null;for(let t of o.values()){let n=!1;for(let r=0;r<e.touches.length&&!n;r++)n=e.touches[r].identifier===t.id;n||(r||=[]).push(t)}if(r)for(let t of r)v({identifier:t.id},e.timeStamp,!0)};return y.addEventListener(`touchstart`,e=>{e.cancelable&&e.preventDefault(),b(e,h)},{passive:!1}),y.addEventListener(`touchmove`,e=>{e.cancelable&&e.preventDefault(),b(e,g)},{passive:!1}),y.addEventListener(`touchend`,e=>{e.cancelable&&e.preventDefault(),b(e,v,!1)},{passive:!1}),y.addEventListener(`touchcancel`,e=>{b(e,v,!0)}),{touches:o,stick:s,frame(){r.cine&&!l&&(c=performance.now()),l=r.cine,(s.on||e.input.ax||e.input.az)&&p()},release(e){for(let n of o.values())n.role===`ctl`?(n.c&&n.c.touch===n.id&&t.lift(n.c,!0),n.role=`look`,n.dead=!0):n.role===`tap`||n.role===`look`?n.dead=!0:n.role===`stick`&&e&&(n.role=`idle`,m());p()}}}var L=1.25;function R(e){let t=e.phone?1:L,n=14+e.safe.l,r=e.w-14-e.safe.r,i=14+e.safe.t,a=e.h-14-e.safe.b,o={x:r-38*t,y:a-38*t},s={x:o.x-76*t,y:o.y+8*t};return{k:t,l:n,r,t:i,b:a,w:e.w,h:e.h,phone:e.phone,boo:o,jump:s,use:{x:o.x,y:o.y-78*t},abil:{x:o.x-66*t,y:o.y-52*t},far:{x:o.x-140*t,y:o.y+8*t},book:{x:r-22*t,y:o.y-142*t},hop:e.phone?{x:o.x-130,y:o.y-40}:s}}var z=1.8,B=86,V=2*Math.PI*47,H=.6;function U(e,n){let a=e.input.sim,o=e.player,s=()=>o.cooldowns||{boo:0,ability:0};function c(t){let n=t?(o.lockUntil??-99)-e.simTime:0,r=s();return n>.02?r.ability>.02&&r.ability<=n+.15?`abil`:r.boo>.02&&r.boo<=n+.15?`boo`:``:``}let l=(e,t)=>{e.whyT=n.now+z,e.text(`.why`,t||``)},u=e=>{e.whyT&&n.now>e.whyT&&(e.whyT=0,e.text(`.why`,``))},d=-99,f=`off`;function p(t){t.set!==f&&(f===`peep`&&t.set===`open`&&e.simTime-o.burstT<H&&(d=o.burstT),f=t.set)}function m(t){if(t.set!==`open`||!t.mask||t.changing||s().boo>.02)return 0;let n=e.simTime-o.burstT;return n<0||n>=i.burstWindow||o.burstT===d&&n<H?0:1-n/i.burstWindow}let h=e=>String(e.ability.name||e.ability.id).trim().split(/\s+/).pop().toUpperCase();return[{name:`boo`,cls:`tc-boo`,hit:84,size:e=>e.set===`open`&&!e.mask?56:m(e)>0?B:76,html:e=>e.boo(),at:(e,t)=>{let n=m(t)>0?5*e.k:0;return n?{x:e.boo.x-n,y:e.boo.y-n}:e.boo},show:e=>(p(e),e.night&&(e.set===`open`||e.set===`hide`||e.set===`peep`)),tick(e,r){let i=r.mask,a=r.set===`peep`,l=r.set===`hide`,u=i===`phantom`,d=e.flag(`faint`,r.set===`open`&&!i),f=l?`burst`:a?u?`leap`:`glare`:d?`feeble`:`boo`,p=f===`boo`?m(r):0,h=e.flag(`now`,p>0);e.attr(`data-verb`,f),e.text(`.w`,f===`burst`?`BURST
OUT!`:f===`leap`?`LEAP!`:f===`glare`?`GLARE`:h?`BOO!
NOW`:`BOO!`),e.flag(`long`,f===`burst`);let g=h?`${(Math.ceil(p*30)/30*V).toFixed(1)} ${V.toFixed(1)}`:``;e.p.now!==g&&(e.p.now=g,e.q(`.n2`).style.strokeDasharray=g),i&&e.css(`--gc`,n.draw.themeColor(i));let _=s().boo,v=c(i)===`boo`,y=e.flag(`cool`,r.set===`open`&&!!i&&_>.02);e.flag(`lockd`,y&&v),y&&e.sweep(`.cd`,1-_/(v?t.verbLock:t.booCooldown)),e.ok=!(f===`leap`&&!(o.leapTarget&&o.leapTarget()))&&!(r.changing&&r.set===`open`),e.flag(`dim`,!e.ok)},down(e){return a.click(0),e.ok}},{name:`ability`,cls:`tc-abil`,size:56,hit:60,html:e=>e.round(),at:e=>e.abil,show:e=>e.night&&!!e.mask&&(e.set===`open`||e.set===`peep`&&e.mask===`phantom`),tick(e,i){let a=i.mask,o=r[a];if(!o)return;let l=i.set===`peep`;e.attr(`data-verb`,l?`glare`:o.ability.id),e.text(`.sub`,l?`GLARE`:h(o)),e.html(`.pic`,l?n.draw.glyph(`eye`):n.draw.abilityIcon(o.ability.id)),e.css(`--fc`,o.color||n.draw.themeColor(a));let u=l?0:s().ability,d=c(a)===`abil`,f=e.flag(`cool`,u>.02);e.flag(`lockd`,f&&d),f&&e.sweep(`.cd`,1-u/(d?t.verbLock:o.ability.cd),36),e.text(`.sec`,f&&!d?String(Math.ceil(u)):``),e.ok=!i.airborne&&!i.changing,e.flag(`dim`,!e.ok)},down(e){return a.click(2),e.ok}},{name:`use`,cls:`tc-use`,size:60,hit:64,html:e=>e.round(e.glyph(`hand`)),at:e=>e.use,show:t=>t.set===`hide`||t.set===`peep`||(t.set===`open`||t.set===`book`||t.set===`carry`)&&!!(e.interact.state&&e.interact.state.label),tick(t,n){let r=e.interact.state||{},i=n.set===`hide`||n.set===`peep`;t.attr(`data-verb`,n.set===`hide`?`climb`:n.set===`peep`?`back`:`use`),t.text(`.w`,n.set===`hide`?`CLIMB
OUT`:n.set===`peep`?`STEP
BACK`:``),t.flag(`words`,i),t.ok=i||!r.disabled,t.flag(`dim`,!t.ok),t.flag(`why-lock`,!t.ok);let a=i?0:e.interact.holdProgress||0;t.flag(`holding`,a>.01)&&t.sweep(`.ring`,a,30),t.down&&!t.ok&&r.reason&&l(t,r.reason),u(t)},down(t){n.holdKey(`KeyE`,!0);let r=e.interact.state||{};return!t.ok&&r.reason&&l(t,r.reason),t.ok},up(){n.holdKey(`KeyE`,!1)}},{name:`jump`,cls:`tc-jump`,size:52,hit:56,html:e=>e.round(e.jump()),at:e=>e.hop,show:e=>e.night&&e.set===`open`&&e.mask===`astro`,tick(e,t){let n=o.jumpCooldown||0,i=r.astro.move&&r.astro.move.jump&&r.astro.move.jump.cd||1;e.flag(`cool`,n>.02)&&e.sweep(`.cd`,1-n/i),e.ok=!t.changing,e.flag(`dim`,!e.ok)},down(e){return a.tap(`Space`),e.ok}},{name:`book`,cls:`tc-book`,hit:52,size:e=>e.dusk?60:44,html:e=>e.book(),at(e,t){let r=t.dusk?{x:e.r-30*e.k,y:e.book.y}:e.book,i=(t.dusk?60:44)/2,a=n.anchor(`.hud-map`);if(!a||a.bottom+6<=r.y-i)return r;let o=n.anchor(`.hud-case`)||a;return{x:Math.max(e.l+i,o.left-10-18*e.k-30-i),y:Math.max(e.t+i,o.top+18*e.k)}},show:e=>e.set===`open`&&!e.rehearsal,tick(e,t){e.flag(`big`,t.dusk),e.ok=!t.mask,e.flag(`dim`,!e.ok),e.flag(`locked`,!e.ok)},down(e){return a.tap(`KeyB`),e.ok}},{name:`pause`,cls:`tc-pause`,size:36,hit:48,html:e=>e.pause(),at(e){let t=n.anchor(`.hud-map`),r=n.anchor(`.hud-case`)||(t&&t.top<e.t+36*e.k?t:null);return r?{x:Math.max(e.l+18,r.left-10-18*e.k),y:Math.max(e.t+18*e.k,r.top+18*e.k)}:{x:e.r-18*e.k,y:e.t+18*e.k}},show:e=>e.live,down(){n.release(`pause`),e.flow.setPaused(!0)}},{name:`skip`,cls:`tc-skip tc-ghost`,size:48,hit:52,html:e=>e.round(),at:e=>e.book,show:e=>e.live&&e.rehearsal&&!e.moral,tick(t){t.text(`.w`,`SKIP`);let n=e.rehearsal&&e.rehearsal.skipping||0;t.flag(`holding`,n>.01)&&t.sweep(`.ring`,n,30)},down(){n.holdKey(`Enter`,!0)},up(){n.holdKey(`Enter`,!1)}}]}var W=73,G=10,K=40,ce=46,le=224,ue=8.5,q=12.5,de=2.1;function fe(e,t){let i=e.input.sim,a=e.player,o=`none`,s=-9;function c(){if(t.now-s<.25)return o;s=t.now;let n=e.mode===`night`&&!a.changing&&typeof a.swapRisk==`function`?a.swapRisk():null;return o=n&&n.watching>0||e.watch.count>0?`seen`:n&&n.exposed>0?`line`:`none`,o}let l=-9,u=``;function d(){if(t.now-l<.25)return;l=t.now;let r=t.L,i=r.phone?t.anchor(`.of-badge`):null,o=`0px`;if(i){let t=e.unlockedMasks(),s=0;for(let e=0;e<n.length;e++)(t.indexOf(n[e])>=0||a.mask===n[e])&&(s=e+1);let c=r.boo.x-W-s*46-23;o=`${Math.max(0,Math.round(r.w+i.width-2*(c-G)))}px`}o!==u&&(u=o,document.documentElement.style.setProperty(`--tc-rack-pad`,o))}let f=(n,o)=>({name:`rack-${n}`,cls:`tc-face`,quiet:!0,size:()=>t.P.phone?38:K,hit:()=>t.P.phone?46:ce,html:e=>e.face(n),at(e){if(!e.phone){let t=(ue+o*q)*Math.PI/180,n=le*e.k;return{x:e.r+14-Math.cos(t)*n,y:e.b+14-Math.sin(t)*n}}return{x:e.boo.x-W-o*46,y:e.b-23}},show(r){return!r.live||r.book||r.headAway||!t.anchor(`.hud-outfit`)?!1:n===`grimsby`?!!r.mask||r.changing:r.mask===n||e.unlockedMasks().indexOf(n)>=0},tick(r,i){let s=i.mask,l=a.maskLock||0,u=`none`;if(d(),n===`grimsby`)r.flag(`worn`,!s&&!i.changing),r.ok=!!s||i.changing,s&&(u=c());else{let i=e.unlockedMasks().indexOf(n)<0,d=a.room?e.items.roomTheme(a.room):null;r.css(`--mc`,t.draw.themeColor(n)),r.flag(`worn`,s===n),r.flag(`locked`,i||l>0),r.flag(`home`,!i&&d===n),r.text(`.w`,l>0&&(a.lostMask===n||!a.lostMask&&o===1)?`${Math.ceil(l)} s`:``),r.ok=!i&&!(l>0),r.ok&&s!==n&&(u=c())}r.flag(`seen`,u===`seen`),r.flag(`line`,u===`line`)},down(e){return i.tap(n===`grimsby`?`KeyQ`:r[n].key),e.ok}});return[`grimsby`,...n].map(f)}function pe(e,t){let n=e.player,r=52*A,i=2*Math.PI*r;return[{name:`stick`,cls:`tc-stick`,size:180,passive:!0,quiet:!0,html:e=>e.stick(r),at:()=>({x:t.stick.ox,y:t.stick.oy}),show:e=>t.stick.on&&e.walk,tick(e){let r=t.stick,a=r.run&&!!n.sprinting,o=n.stamina==null?1:Math.max(0,Math.min(1,n.stamina)),s=Math.round(r.kx),c=Math.round(r.ky),l=`${s},${c}`;e.p.knob!==l&&(e.p.knob=l,e.q(`.knob`).style.transform=`translate(${s}px, ${c}px)`),e.flag(`run`,r.run),e.flag(`low`,r.run&&o<.25);let u=a||o<.995?`${(Math.round(o*40)/40*i).toFixed(1)} ${i.toFixed(1)}`:``;e.p.dash!==u&&(e.p.dash=u,e.q(`.out2`).style.strokeDasharray=u)}},{name:`stick-hint`,cls:`tc-hint`,size:52,passive:!0,quiet:!0,html:e=>e.hint(),at:e=>{let t=de*52*e.k;return{x:e.l-14+t,y:e.b+14-t}},show:e=>e.walk&&!e.book&&!t.stick.used&&!t.stick.on}]}var me=1.8;function he(t,n){let r=t.input.sim,i=()=>t.build&&t.build.state,a=e=>(e.carry?e.carry.type:e.placer&&e.placer.type)||i()&&i().type||null,o=e=>e.set===`book`||e.set===`carry`,s=e=>!!e&&(e.place||e.cfg&&e.cfg.place)===`floor`,c=(e,t)=>{e.whyT=n.now+me,e.text(`.why`,t||``)},l=(e,t,n,r,i,a)=>({name:e,cls:`tc-word`,size:52,hit:58,html:e=>e.round(),at:n,show:r,tick(e,n){e.text(`.w`,t),a&&a(e,n)},down:i});return[{name:`build`,cls:`tc-word tc-build`,size:72,hit:84,html:e=>e.round(),at:e=>e.boo,show:o,tick(r,i){let o=i.placer||{},s=i.set===`carry`,c=e[a(i)];r.attr(`data-verb`,s?`putdown`:`build`),r.text(`.w`,s?`PUT
DOWN`:`BUILD`),r.text(`.sub`,s||!c?``:`$${c.cost}`),r.flag(`poor`,!s&&!!c&&!!t.run&&t.run.money<c.cost),r.ok=!o.paused&&!o.hover&&!!o.ok,r.flag(`dim`,!r.ok),r.whyT&&n.now>r.whyT&&(r.whyT=0,r.text(`.why`,``))},down(e,t){let n=t.placer||{};return!n.paused&&(r.click(0),e.ok||c(e,n.hover?`Aim at clear floor`:n.reason||``),e.ok)}},l(`turn`,`TURN`,e=>e.abil,t=>o(t)&&!!e[a(t)]&&e[a(t)].place===`floor`,()=>{r.tap(`KeyR`)}),l(`sell`,`SELL`,e=>e.jump,e=>e.set===`book`&&!!(e.placer&&e.placer.hover),(e,t)=>t.placer&&t.placer.paused?!1:(r.tap(`KeyX`),e.ok),(e,t)=>{let n=t.placer||{};e.ok=!n.hoverReason,e.flag(`dim`,!e.ok),e.text(`.sub`,e.ok&&n.hoverRefund>0?`+$${n.hoverRefund}`:``)}),l(`move`,`MOVE`,e=>e.far,e=>e.set===`book`&&s(e.placer&&e.placer.hover),(e,t)=>{if(t.placer&&t.placer.paused)return!1;r.tap(`KeyC`)}),l(`putback`,`PUT
BACK`,e=>e.jump,e=>e.set===`carry`,()=>{r.click(2)}),{name:`close`,cls:`tc-close`,size:44,hit:52,html:e=>e.close(),at:e=>e.book,show:o,down(){r.tap(`KeyB`)}},{name:`gates`,over:()=>n.el(`.hud-clock .dusk`),show:e=>e.live&&e.dusk&&!e.book,tick(e){let t=n.el(`.hud-clock .dusk .dw`);e.attr(`data-verb`,t&&/^\s*BUILD/i.test(t.textContent)?`book`:`gates`)},down(e){r.tap(e.el.getAttribute(`data-verb`)===`book`?`KeyB`:`Enter`)}},{name:`start`,over:()=>n.el(`.sb-go`,`#sb`),show:e=>e.live&&e.dusk&&e.book,down(){r.tap(`Enter`)}},{name:`map`,over:()=>n.el(`.hud-map`),show:e=>e.live&&!e.book,down(){t.ui.toggleMap&&t.ui.toggleMap()}},{name:`moral`,over:()=>n.el(`.reh-moral`),show:e=>e.moral&&!t.paused&&!e.upright,down(){t.rehearsal&&t.rehearsal.next&&t.rehearsal.next()}}]}var ge=`
/* ── any touch screen ─────────────────────────────────────────────────────── */
/* a word that names a thumb's button wears that button's own disc (the book's key caps name keys) */
html.touch #sb kbd.sb-tk { font-size: max(0.86em, 11px); padding: 0.26em 0.62em 0.1em; border-radius: 1em; background: var(--yellow); border-bottom-width: calc(2.5 * var(--u)); }
html.touch #sb kbd.sb-tk.o { background: #ffb347; } html.touch #sb kbd.sb-tk.w { background: var(--white); } html.touch #sb kbd.sb-tk.x { background: var(--white); color: var(--red); }
html.touch #sb .sb-go kbd { display: none; }
html.touch #sb .sb-go.sb-ask { animation: tcb-shake 0.34s steps(1); }
/* a tab wears its first piece's picture where the number key was, and a pin for what tonight's list still wants from it */
html.touch #sb .sb-tab { position: relative; }
html.touch #sb .sb-tab img { display: block; flex: none; width: 1.5em; height: 1.5em; }
html.touch #sb .sb-tab .sb-pin { position: absolute; right: -2px; top: -5px; min-width: 15px; height: 15px; padding: 1px 3px 0; border-radius: 8px; background: var(--yellow); color: var(--ink);
  border: 2px solid var(--ink); font: 400 11px/1 var(--f-hud); text-decoration: none; text-align: center; clip-path: none; }
html.touch #sb .sb-ls, html.touch #sb .sb-tn { display: none; }
/* the OPEN card's own button, where its price tag was: PLACE IT, a green plate with the price tag on it. It is the
   one thing in the book that places: a tap on the rest of the open card only makes it hop (sb-nudge: "here"). Dull and
   dashed while the piece cannot be bought, and it says why */
html.touch #sb kbd.sb-tk.g { background: var(--good); }
html.touch #sb .sb-put { flex: none; position: relative; isolation: isolate; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; min-width: 88px; min-height: 50px; padding: 6px 9px 5px; transform: rotate(-1.5deg); }
html.touch #sb .sb-put::before { content: ''; position: absolute; inset: 0; z-index: -1; background: var(--good); border: 3px solid var(--ink); border-radius: 255px 14px 225px 14px/14px 225px 14px 255px;
  box-shadow: 3px 4px 0 var(--ink), inset 0 -6px 0 rgba(13, 8, 34, 0.16); }
html.touch #sb .sb-put b { font: 400 15px/1 var(--f-logo); letter-spacing: 0.02em; white-space: nowrap; padding-top: 2px; }
html.touch #sb .sb-put u { position: relative; text-decoration: none; font: 400 15px/1 var(--f-hud); letter-spacing: 0.03em; white-space: nowrap; padding: 3px 6px 1px 13px; background: var(--yellow); border: 2px solid var(--ink);
  transform: rotate(4deg); clip-path: polygon(0 50%, 8px 0, 100% 0, 100% 100%, 8px 100%); }
html.touch #sb .sb-put u::before { content: ''; position: absolute; left: 5px; top: 50%; width: 4px; height: 4px; margin-top: -2px; border-radius: 50%; background: var(--ink); }
html.touch #sb .sb-put.sb-dn { transform: rotate(-1.5deg) scale(0.93); }
html.touch #sb .sb-put.sb-dn::before { box-shadow: 1px 1px 0 var(--ink), inset 0 -3px 0 rgba(13, 8, 34, 0.16); }
html.touch #sb .sb-put.sb-shake { animation: tcb-shake 0.34s steps(1); }
html.touch #sb .sb-put.sb-nudge { animation: tcb-nudge 0.34s steps(1); }
@keyframes tcb-nudge { 0% { transform: rotate(-1.5deg) scale(1.22); } 34% { transform: rotate(2deg) scale(0.94); } 67% { transform: rotate(-3deg) scale(1.1); } }
html.touch #sb .sb-put.sb-off::before { background: #d8cdb0; border: 2.5px dashed rgba(13, 8, 34, 0.55); box-shadow: none; }
html.touch #sb .sb-put.sb-off b { font-family: var(--f-hud); letter-spacing: 0.05em; color: var(--red); }
html.touch #sb .sb-put.sb-off u { background: var(--dull); color: var(--red); }
html.touch #sb .sb-put.sb-lkd b { font-size: 13px; color: #4a3d5e; }
html.touch #sb .sb-put.sb-lkd u { display: flex; align-items: center; gap: 5px; padding: 4px 8px 2px; color: var(--white); background: var(--ink); border: 0; border-radius: 5px; transform: rotate(-3deg); clip-path: none; }
html.touch #sb .sb-put.sb-lkd u::before { position: static; width: 10px; height: 8px; margin: 3px 0 0; border-radius: 2px; background: var(--brass); box-shadow: 0 -5px 0 -2px var(--ink), 0 -6px 0 -1px var(--brass); }
/* the cards scroll under a thumb. The browser scrolls this one box (and nothing else on the page can pan): its own
   touch-action, no chaining to the page, no scroll bar; an ink arrow on the room note's top edge says there is more */
html.touch #sb .sb-cards { overflow-x: hidden; overflow-y: auto; pointer-events: auto; touch-action: pan-y; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; scrollbar-width: none; }
html.touch #sb .sb-cards::-webkit-scrollbar { display: none; }
html.touch #sb .sb-room::after { content: ''; display: none; position: absolute; left: 50%; top: -9px; width: 0; height: 0; margin-left: -11px; border: 11px solid transparent; border-top: 11px solid var(--ink); border-bottom: 0;
  filter: drop-shadow(0 -2px 0 var(--yellow)); animation: tcb-more 0.5s steps(1) infinite; pointer-events: none; }
html.touch #sb .sb-book.sb-more .sb-room::after { display: block; }
@keyframes tcb-more { 50% { transform: translateY(3px); } }

/* AWAY: the pages are off the screen (and stay off, without a second exit, when the book is then shut) */
html.touch #sb .sb-book.sb-tuck { visibility: hidden; transform: translateX(-112%) rotate(-7deg); animation: sb-out 0.17s steps(1); }
/* PLACING: the chip leaves the crosshair for the top-left corner, above the walking thumb's zone. The purse hangs off its
   left end (the HUD's money tag is put away while the book is open), then the piece, its price, and one line when
   there is one to say. At rest it is see-through paper, as small as its words: the room shows through. A reason why
   not is orange and stronger; a refusal is red, whole, and shakes */
html.touch #sb .sb-chip { left: calc(68px + env(safe-area-inset-left, 0px)); top: calc(11px + env(safe-area-inset-top, 0px)); transform: none; text-align: left; white-space: normal;
  grid-template-columns: 28px auto auto; grid-template-areas: "p h t" "p l l"; justify-content: start; align-items: center; column-gap: 6px; padding: 3px 10px 3px 6px; max-width: var(--sb-cw, 250px); }
html.touch #sb .sb-chip.sb-one { grid-template-columns: 22px auto auto; grid-template-areas: "p h t"; padding: 2px 9px 2px 6px; }
html.touch #sb .sb-chip.sb-on { display: none; } html.touch #sb.sb-away .sb-chip.sb-on { display: grid; }
html.touch #sb .sb-chip::before { background: rgba(246, 236, 208, 0.62); border-width: 2px; box-shadow: none; }
html.touch #sb .sb-chip.sb-sell::before { background: rgba(255, 210, 74, 0.66); }
html.touch #sb .sb-chip.sb-bad::before { background: rgba(255, 106, 61, 0.86); }
html.touch #sb .sb-chip.sb-no::before { background: var(--red); border-width: 3px; box-shadow: 3px 4px 0 var(--ink); }
html.touch #sb .sb-chip .sb-ci { grid-area: p; display: block; width: 28px; height: 28px; }
html.touch #sb .sb-chip.sb-one .sb-ci { width: 22px; height: 22px; }
html.touch #sb .sb-chip b { grid-area: h; min-width: 0; font-size: 14px; line-height: 1.05; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding-top: 2px; }
html.touch #sb .sb-chip i { grid-area: l; font: 600 11.5px/1.15 var(--f-body); letter-spacing: 0; opacity: 1; padding-bottom: 1px; }
html.touch #sb .sb-chip .sb-ct { grid-area: t; justify-self: start; position: relative; text-decoration: none; font: 400 13px/1 var(--f-hud); letter-spacing: 0.03em; color: var(--ink); padding: 3px 5px 1px 12px;
  background: var(--yellow); border: 2px solid var(--ink); transform: rotate(5deg); clip-path: polygon(0 50%, 7px 0, 100% 0, 100% 100%, 7px 100%); }
html.touch #sb .sb-chip .sb-pm { position: absolute; right: calc(100% - 7px); top: 1px; text-decoration: none; font: 400 15px/1 var(--f-hud); letter-spacing: 0.03em; color: var(--ink); white-space: nowrap;
  padding: 4px 7px 2px 15px; background: var(--yellow); border: 2px solid var(--ink); transform: rotate(-5deg); transform-origin: 100% 50%; clip-path: polygon(0 50%, 10px 0, 100% 0, 100% 100%, 10px 100%);
  box-shadow: inset 0 -3px 0 rgba(13, 8, 34, 0.14); }
html.touch #sb .sb-chip .sb-pm::before { content: ''; position: absolute; left: 6px; top: 50%; width: 4px; height: 4px; margin-top: -2px; border-radius: 50%; background: var(--ink); }
html.touch #sb .sb-chip .sb-pm.sb-kick { animation: sb-kick 0.25s steps(1); }
html.touch #sb .sb-chip.sb-shake { animation: tcb-shake 0.34s steps(1); }
@keyframes tcb-shake { 0% { transform: translateX(-7px) rotate(-2deg); } 25% { transform: translateX(7px) rotate(2deg); } 50% { transform: translateX(-4px) rotate(-1deg); } 75% { transform: translateX(3px) rotate(1deg); } }
html.touch #sb .sb-stamp { font-size: max(calc(58 * var(--u)), 34px); border-width: max(calc(8 * var(--u)), 5px); padding: 8px 14px 0; }
/* the open card's button already says what is short: no TOO DEAR struck across Grimsby's line */
html.touch #sb .sb-dear { display: none; }
/* …and START THE NIGHT is one small plate at the top, between the chip and the pause chip, clear of both thumbs */
html.touch #sb.sb-away .sb-dusk.sb-on { left: auto; right: var(--sb-gr, 190px); top: calc(11px + env(safe-area-inset-top, 0px)); bottom: auto; width: auto; }
html.touch #sb.sb-away .sb-list, html.touch #sb.sb-away .sb-hint { display: none; }
html.touch #sb.sb-away .sb-go { height: 34px; margin: 0; padding: 0 13px; gap: 0; animation: none; transform: rotate(-1.4deg); }
html.touch #sb.sb-away .sb-go.sb-ask { animation: tcb-shake 0.34s steps(1); }
html.touch #sb.sb-away .sb-go::before { border-width: 3px; box-shadow: 3px 4px 0 var(--ink), inset 0 -5px 0 rgba(255, 138, 61, 0.55); filter: none; }
html.touch #sb.sb-away .sb-go span { font-size: 14px; padding-top: 3px; text-shadow: none; white-space: nowrap; }
`,_e=`
html.phone #sb .sb-book { --u: 0.74px; left: env(safe-area-inset-left, 0px); top: 0; width: calc(60% - env(safe-area-inset-left, 0px)); height: 100%; transform-origin: 0 50%; transform: translateX(-106%); }
html.phone #sb .sb-book.sb-open { transform: none; animation: tcb-in 0.25s steps(1); }
html.phone #sb .sb-book.sb-shut { animation: tcb-out 0.17s steps(1); }
html.phone #sb .sb-book.sb-tuck { visibility: hidden; transform: translateX(-106%); animation: tcb-out 0.17s steps(1); }
@keyframes tcb-in { 0% { transform: translateX(-64%); } 34% { transform: translateX(-18%); } 67% { transform: translateX(1.6%); } 100% { transform: none; } }
@keyframes tcb-out { 0% { visibility: visible; transform: translateX(-30%); } 50% { visibility: visible; transform: translateX(-76%); } 100% { visibility: hidden; transform: translateX(-106%); } }
html.phone #sb .sb-cover { border-radius: 0 calc(26 * var(--u)) calc(22 * var(--u)) 0; border-left-width: 0; box-shadow: calc(7 * var(--u)) 0 0 rgba(13, 8, 34, 0.6); }
html.phone #sb .sb-spine { left: 0; top: calc(8 * var(--u)); bottom: calc(8 * var(--u)); width: calc(20 * var(--u)); }
html.phone #sb .sb-page { left: calc(24 * var(--u)); top: calc(12 * var(--u)); right: calc(14 * var(--u)); bottom: calc(12 * var(--u)); padding: 3px 9px 5px 13px; }
html.phone #sb .sb-ear { right: calc(14 * var(--u)); top: calc(12 * var(--u)); width: calc(34 * var(--u)); height: calc(34 * var(--u)); }
html.phone #sb .sb-ribbon, html.phone #sb .sb-prop, html.phone #sb .sb-keys, html.phone #sb .sb-bat { display: none; }
/* head: the title and the purse */
html.phone #sb .sb-head { height: 33px; }
html.phone #sb .sb-title { font-size: 23px; padding-top: 6px; white-space: nowrap; }
html.phone #sb .sb-money { right: 30px; top: 3px; font-size: 20px; padding: 5px 9px 2px 19px; border-width: 3px; }
html.phone #sb .sb-money::before { left: 8px; width: 6px; height: 6px; margin-top: -3px; }
/* tabs: five ribbons a finger wide, the picture over the name */
html.phone #sb .sb-tabs { height: 53px; gap: 4px; margin: 0 -2px 3px -2px; }
html.phone #sb .sb-tab { height: 46px; flex-direction: column; gap: 0; font-size: 12px; line-height: 1; padding: 2px 0 8px; border-width: 2.5px; border-top-width: 3px; clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 86%, 0 100%); }
html.phone #sb .sb-tab img { width: 23px; height: 23px; margin-bottom: 1px; }
html.phone #sb .sb-tab.sb-on { height: 52px; font-size: 13px; padding-top: 4px; }
html.phone #sb .sb-tab .sb-pin { right: 1px; top: 1px; }
/* cards: two columns at finger size (they scroll under a thumb, as on any touch screen: above) */
html.phone #sb .sb-cards { display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: max-content; grid-auto-flow: dense; align-content: start; gap: 7px 8px; padding: 5px 7px 12px 2px; }
html.phone #sb .sb-card { min-width: 0; padding: 5px 7px 5px 5px; }
html.phone #sb .sb-card::before { border-width: 2.5px; box-shadow: 2px 3px 0 rgba(13, 8, 34, 0.8); }
html.phone #sb .sb-card:not(.sb-sel) .sb-row { height: auto; min-height: 50px; display: grid; grid-template-columns: auto 1fr; grid-template-areas: "i n" "i p"; align-content: center; column-gap: 7px; row-gap: 2px; }
html.phone #sb .sb-card:not(.sb-sel) .sb-ico { grid-area: i; width: 46px; height: 42px; }
html.phone #sb .sb-card:not(.sb-sel) .sb-ico img { width: 44px; height: 44px; }
html.phone #sb .sb-card:not(.sb-sel) .sb-nm { grid-area: n; }
html.phone #sb .sb-card:not(.sb-sel) .sb-nm b { font-size: 15px; line-height: 1; white-space: normal; overflow: visible; }
html.phone #sb .sb-card:not(.sb-sel) .sb-nm i { display: none; }
html.phone #sb .sb-card:not(.sb-sel) .sb-price, html.phone #sb .sb-card:not(.sb-sel) .sb-lk { grid-area: p; justify-self: start; font-size: 15px; }
html.phone #sb .sb-card:not(.sb-sel) .sb-price { padding: 4px 6px 1px 14px; border-width: 2px; transform: rotate(-3deg); clip-path: polygon(0 50%, 9px 0, 100% 0, 100% 100%, 9px 100%); }
html.phone #sb .sb-card:not(.sb-sel) .sb-price::before { left: 6px; width: 4px; height: 4px; margin-top: -2px; }
html.phone #sb .sb-card:not(.sb-sel) .sb-lk { font-size: 13px; padding: 3px 7px 1px; gap: 5px; }
html.phone #sb .sb-card:not(.sb-sel) .sb-new { right: 4px; top: -7px; font-size: 12px; padding: 2px 6px 0; border-width: 2px; }
/* the chosen card runs the width of the page and says everything the desktop book says about it */
html.phone #sb .sb-card.sb-sel { grid-column: 1 / -1; margin: 2px 1px 2px 2px; padding: 5px 9px 7px 6px; }
html.phone #sb .sb-card.sb-sel::before { border-width: 3.5px; outline-width: 2px; box-shadow: 4px 5px 0 var(--ink); }
html.phone #sb .sb-card.sb-sel .sb-row { height: auto; min-height: 50px; }
html.phone #sb .sb-card.sb-sel .sb-ico { width: 60px; height: 50px; } html.phone #sb .sb-card.sb-sel .sb-ico img { width: 56px; height: 56px; }
html.phone #sb .sb-card.sb-sel .sb-nm b { font-size: min(20px, 2.55vw); }
/* (the chosen card keeps the page short: WHERE it goes is on its chips, and Grimsby's quip runs on beside them) */
html.phone #sb .sb-card.sb-sel .sb-nm i:not(.sb-own):not(.sb-ls) { display: none; }
html.phone #sb .sb-desc { font-size: 12.5px; line-height: 1.2; margin: 2px 3px 4px; }
html.phone #sb .sb-chips { float: left; margin: 0 9px 2px 2px; } html.phone #sb .sb-chips span { font-size: 11.5px; border-width: 2px; }
html.phone #sb .sb-quip { display: flow-root; min-width: 9.5em; font-size: 15px; margin: 0 4px; padding-top: 3px; }   /* (a block of its own: beside the chips where there is room for a line of it, under them where there is not) */
html.phone #sb .sb-card.sb-sel::after { content: ''; display: block; clear: both; }
html.phone #sb .sb-memo { grid-column: 1 / -1; margin: 6px 26px 2px 8px; }
/* tonight's list, on the cards: a box and the WHERE under the name (ticked off once bought); the list's own note after them */
html.phone #sb .sb-card .sb-nm i.sb-ls { display: block; position: relative; font: 400 13px/1.05 var(--f-hand); color: #3d3552; white-space: normal; padding-left: 15px; margin-top: 2px; opacity: 1; }
html.phone #sb .sb-card .sb-nm i.sb-ls::before { content: ''; position: absolute; left: 0; top: 1px; width: 8px; height: 8px; border: 2px solid #3d3552; border-radius: 2px; }
html.phone #sb .sb-card .sb-nm i.sb-ls.sb-done { color: #7d7391; text-decoration: line-through; }
html.phone #sb .sb-card .sb-nm i.sb-ls.sb-done::after { content: ''; position: absolute; left: 3px; top: -3px; width: 5px; height: 11px; border: solid var(--red); border-width: 0 3px 3px 0; transform: rotate(40deg); }
html.phone #sb .sb-card.sb-sel .sb-nm i.sb-ls { font-size: 15px; margin-top: 3px; }
html.phone #sb .sb-tn { display: block; grid-column: 1 / -1; position: relative; isolation: isolate; margin: 8px 10px 4px 6px; padding: 9px 12px 7px; font: 400 15px/1.12 var(--f-hand); color: var(--plum); transform: rotate(0.6deg); }
html.phone #sb .sb-tn::before { content: ''; position: absolute; inset: 0; z-index: -1; background: linear-gradient(180deg, #fff6dc, #eadcb4); border: 2.5px solid var(--ink); border-radius: 2px 2px 12px 2px; box-shadow: 3px 4px 0 rgba(13, 8, 34, 0.7); }
html.phone #sb .sb-tn::after { content: ''; position: absolute; left: 50%; top: -8px; width: 11px; height: 11px; margin-left: -7px; border-radius: 50%; background: var(--red); border: 2.5px solid var(--ink); }
html.phone #sb .sb-tn b { display: block; font: 400 15px/1 var(--f-logo); letter-spacing: 0.02em; color: var(--ink); margin-bottom: 3px; }
html.phone #sb .sb-tn em { display: block; font: 600 11.5px/1.2 var(--f-body); color: #3d3552; margin-top: 4px; }
`,ve=`
/* THIS ROOM, on a phone: whose turf it is and what building here would do, in three lines. The four monsters' star
   rows and the signature move stay in the desktop book's panel (the chosen card and the placing chip say the same) */
html.phone #sb .sb-room { margin: 4px 2px 0 0; padding: 5px 10px 5px 10px; min-height: 54px; }
html.phone #sb .sb-room::before { box-shadow: 3px 3px 0 rgba(13, 8, 34, 0.45); }
html.phone #sb .sb-mr, html.phone #sb .sb-sig { display: none; }
html.phone #sb .sb-rh { gap: 5px; }
html.phone #sb .sb-rh small { font-size: 11px; } html.phone #sb .sb-rh b { font-size: 14px; }
html.phone #sb .sb-rt { font-size: 15px; line-height: 1; margin: 1px 0 0; }
html.phone #sb .sb-rt b { font-size: 16px; margin-left: 4px; } html.phone #sb .sb-rt small { font-size: 11px; margin-left: 3px; } html.phone #sb .sb-rt em { font-size: 11px; margin-left: 5px; }
html.phone #sb .sb-note { position: relative; font-size: 11.5px; line-height: 1.2; min-height: 0; margin-top: 2px; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; line-clamp: 3; overflow: hidden; }
/* (three lines hold the note in most rooms; where it runs on, a yellow MORE on its last line, and a tap on the panel
   opens it whole, over the cards: the room's trade-off is never cut short) */
html.phone #sb .sb-room.sb-cut .sb-note::after { content: 'MORE'; position: absolute; right: 0; bottom: 0; padding: 0 1px 0 22px; font: 400 12px/1.15 var(--f-hud); letter-spacing: 0.07em; color: var(--yellow);
  background: linear-gradient(90deg, rgba(13, 8, 34, 0), var(--ink) 16px); }
html.phone #sb .sb-room.sb-all .sb-note { display: block; -webkit-line-clamp: unset; line-clamp: unset; overflow: visible; }
html.phone #sb .sb-room.sb-all .sb-note::after { content: 'LESS'; margin-left: 7px; font: 400 12px/1 var(--f-hud); letter-spacing: 0.07em; color: var(--yellow); }
html.phone #sb .sb-rd { font-size: 11px; padding: 2px 5px 1px; margin-right: 4px; }
/* dusk: START THE NIGHT is a real button at the foot of the sheet, beside the note (the cluster's corner stays empty) */
html.phone #sb:has(.sb-dusk.sb-on) .sb-room { margin-right: 158px; }
html.phone #sb.sb-up .sb-dusk.sb-on { left: auto; right: calc(40% + 15px); bottom: 13px; top: auto; width: 150px; }
html.phone #sb.sb-up .sb-list, html.phone #sb.sb-up .sb-hint { display: none; }
html.phone #sb.sb-up .sb-go { height: 54px; margin: 0; gap: 0; }
html.phone #sb.sb-up .sb-go::before { border-width: 4px; box-shadow: 4px 5px 0 var(--ink), inset 0 -7px 0 rgba(255, 138, 61, 0.55); }
html.phone #sb.sb-up .sb-go span { min-width: 0; max-width: 126px; font-size: 19px; line-height: 0.95; padding-top: 4px; text-align: center; text-shadow: 2px 2px 0 var(--white); }
html.phone #sb.sb-up .sb-go.sb-ask span { font-size: 15px; }
/* (a small phone: START gives the note some of its width) */
@media (max-width: 700px) {
  html.phone #sb:has(.sb-dusk.sb-on) .sb-room { margin-right: 136px; }
  html.phone #sb.sb-up .sb-dusk.sb-on { width: 128px; }
  html.phone #sb.sb-up .sb-go span { max-width: 110px; font-size: 17px; }
  html.phone #sb.sb-up .sb-go.sb-ask span { font-size: 13px; }
}
html.phone #sb .sb-eyes { top: 30%; }

/* A TABLET: today's book in a bigger unit (its smallest print, 15U, is 11 px), with tabs and rows a finger high. Where
   a short tablet has no room for a tab's five cards they scroll, as a phone's do */
/* (touch/page.js writes --u inline on #sb, from the visible page: the book and the dusk note take a fifth more of it) */
html.touch:not(.phone) #sb { --sb-u0: var(--u); }
html.touch:not(.phone) #sb .sb-book, html.touch:not(.phone) #sb .sb-dusk { --u: max(0.74px, calc(1.2 * var(--sb-u0))); }
html.touch:not(.phone) #sb .sb-book { top: calc(18 * var(--u)); height: auto; bottom: calc(14 * var(--u)); }
html.touch:not(.phone) #sb .sb-tabs { height: 60px; }
html.touch:not(.phone) #sb .sb-tab { height: 46px; gap: calc(7 * var(--u)); } html.touch:not(.phone) #sb .sb-tab.sb-on { height: 58px; }
html.touch:not(.phone) #sb .sb-card:not(.sb-sel) .sb-row { height: max(calc(50 * var(--u)), 46px); }
/* (the open card: PLACE IT is wider than the price tag it stands in for, so a long name takes two lines beside it,
   and the row grows to hold them) */
html.touch:not(.phone) #sb .sb-card.sb-sel .sb-row { height: auto; min-height: calc(84 * var(--u)); padding: calc(8 * var(--u)) 0 calc(3 * var(--u)); }
html.touch:not(.phone) #sb .sb-rd, html.touch:not(.phone) #sb .sb-dusk.sb-fold .sb-list h4 small { font-size: max(calc(14.5 * var(--u)), 11px); }
/* (the scrolling box clips: room inside it for the paper clip, the NEW stamp and the cards' shadows) */
html.touch:not(.phone) #sb .sb-cards { padding: calc(17 * var(--u)) calc(10 * var(--u)) calc(8 * var(--u)) calc(6 * var(--u)); margin: calc(-15 * var(--u)) calc(-2 * var(--u)) 0 calc(-6 * var(--u)); }
/* (pages up: the placing verbs are away. START THE NIGHT is in the corner where the right thumb rests, inside the
   costume arc's reach; tonight's list stands by the book's edge, clear of the book on a 4:3 screen too. With the book
   tucked START is the small plate at the top, above) */
html.touch:not(.phone) #sb.sb-up .sb-dusk.sb-on { left: calc(654 * var(--u)); right: calc(14px + env(safe-area-inset-right, 0px)); bottom: calc(14px + env(safe-area-inset-bottom, 0px)); width: auto; padding-bottom: 84px; }
html.touch:not(.phone) #sb.sb-up .sb-list { max-width: min(calc(444 * var(--u)), calc(100% - 82px - 36 * var(--u))); }
html.touch:not(.phone) #sb.sb-up .sb-hint { max-width: calc(480 * var(--u)); }
html.touch:not(.phone) #sb.sb-up .sb-go { position: absolute; right: 0; bottom: 0; width: 208px; height: 66px; margin: 0; gap: 0; }
html.touch:not(.phone) #sb.sb-up .sb-go::before { border-width: 4px; box-shadow: 4px 5px 0 var(--ink), inset 0 -8px 0 rgba(255, 138, 61, 0.55); }
html.touch:not(.phone) #sb.sb-up .sb-go span { max-width: 176px; font-size: 24px; line-height: 0.95; padding-top: 4px; text-align: center; text-shadow: 2px 2px 0 var(--white); }
/* (START's question is longer than its name) */
html.touch:not(.phone) #sb.sb-up .sb-go.sb-ask span { font-size: 17px; }
`,ye=10,be=140;function xe(e,t){let n=document.getElementById(`sb`);if(!n||!e.build||!e.build.sheet)return;let r=document.createElement(`style`);r.id=`tc-book-css`,r.textContent=ge+_e+ve,document.head.appendChild(r);let i=n.querySelector(`.sb-book`),a=n.querySelector(`.sb-cards`),o=t.controls,s=()=>e.build.state,c=(e,t,n)=>{let r=e.getBoundingClientRect();return r.width>0&&t>=r.left&&t<=r.right&&n>=r.top&&n<=r.bottom},l=n.querySelector(`.sb-room`);function u(){let e=a.querySelector(`.sb-sel`);if(!e)return;let t=e.getBoundingClientRect(),n=a.getBoundingClientRect();t.top<n.top?a.scrollTop+=t.top-n.top-4:t.bottom>n.bottom&&(a.scrollTop+=Math.min(t.top-n.top-4,t.bottom-n.bottom+4))}let d=!1;function f(t,n){let r=s(),i=r.placer;if(!(!t||i&&i.paused)){if(t!==r.type){e.build.select(t)&&(d=!0,e.audio.play(`build_select`));return}if(!n){m();return}e.build.put()&&(e.audio.play(`ui_click`),l.classList.remove(`sb-all`))}}let p=0;function m(){let e=a.querySelector(`.sb-put`);e&&(e.classList.remove(`sb-nudge`),e.offsetWidth,e.classList.add(`sb-nudge`),clearTimeout(p),p=setTimeout(()=>e.classList.remove(`sb-nudge`),400))}t.swallow=(r,a)=>{let o=t.S,u=s();if(!o.book||!u||!u.sheet||!c(i,r,a))return!1;if(o.placer&&o.placer.paused)return!0;let d=n.querySelectorAll(`.sb-tab`);for(let t=0;t<d.length;t++)if(c(d[t],r,a))return t!==u.tab&&e.input.sim.tap(`Digit${t+1}`),!0;return c(l,r,a)&&(l.classList.contains(`sb-cut`)||l.classList.contains(`sb-all`))&&(l.classList.toggle(`sb-all`),h(),y()),!0};let h=()=>{let e=l.querySelector(`.sb-note`);l.classList.toggle(`sb-cut`,!!e&&!l.classList.contains(`sb-all`)&&e.scrollHeight>e.clientHeight+1)};new MutationObserver(h).observe(l,{childList:!0}),e.bus.on(e.EV.BUILD_TOGGLE,()=>{l.classList.remove(`sb-all`),h()});let g=null,_=-1e9,v=-1,y=()=>i.classList.toggle(`sb-more`,a.scrollHeight-a.scrollTop-a.clientHeight>10),b=e=>{let t=a.querySelector(`.sb-put`);t&&t.classList.toggle(`sb-dn`,e)};a.addEventListener(`scroll`,()=>{_=performance.now(),b(!1),y()},{passive:!0}),a.addEventListener(`touchstart`,e=>{if(e.touches.length>1){g=null;return}let t=s(),n=e.changedTouches[0],r=e.target.closest?e.target.closest(`.sb-card`):null;if(v>=0&&v!==t.tab){g=null;return}let i=t.tabs[t.tab]||[],o=r?Array.prototype.indexOf.call(a.children,r):-1,c=!!(e.target.closest&&e.target.closest(`.sb-put`));g={id:n.identifier,x:n.clientX,y:n.clientY,top:a.scrollTop,tab:t.tab,type:o>=0?i[o]:null,put:c,coasting:performance.now()-_<be},c&&g.type===t.type&&!g.coasting&&b(!0)},{passive:!0}),a.addEventListener(`touchend`,e=>{let n=e.changedTouches[0],r=g;if(g=null,b(!1),e.cancelable&&e.preventDefault(),!r||n.identifier!==r.id||r.coasting||!r.type||r.tab!==s().tab||Math.hypot(n.clientX-r.x,n.clientY-r.y)>ye||Math.abs(a.scrollTop-r.top)>2)return;let i=t.S.read();i.live&&i.book&&s().sheet&&f(r.type,r.put)},{passive:!1}),a.addEventListener(`touchcancel`,()=>{g=null,b(!1)}),new MutationObserver(()=>{v=s().tab,d&&(d=!1,u()),y()}).observe(a,{childList:!0}),e.bus.on(e.EV.BUILD_START,()=>{a.scrollTop=0});for(let e of[`build`,`turn`,`sell`,`move`]){let t=o.get(e);if(!t)continue;let n=t.def.show;t.def.show=e=>n(e)&&!s().sheet}let x=-9;o.add({name:`sheet`,cls:`tc-book`,size:44,hit:52,html:e=>e.book(),at:e=>({x:e.book.x-52*e.k,y:e.book.y}),show:e=>e.set===`book`&&!s().sheet,tick(e){if(t.now-x<.2)return;x=t.now;let r=o.get(`pause`),i=r&&r.on?r.x-r.w/2:t.L.r-60*t.L.k,a=n.querySelector(`.sb-dusk.sb-on .sb-go`),s=`${Math.round(t.L.w-i+4)}px`,c=a?a.getBoundingClientRect().left:i,l=`${Math.round(Math.max(170,Math.min(300,c-12-(68+t.P.safe.l))))}px`;s!==e.gr&&(e.gr=s,n.style.setProperty(`--sb-gr`,s)),l!==e.cw&&(e.cw=l,n.style.setProperty(`--sb-cw`,l))},down(){if(!e.build.sheet(!0))return!1;u(),h(),y()}})}function Se(e){let t=e.EV,n=null,r=!1,i=()=>(e.mode===`night`||e.mode===`cutscene`)&&!e.paused&&!document.hidden;async function a(){if(navigator.wakeLock&&!r){if(i()&&!n){r=!0;try{let e=await navigator.wakeLock.request(`screen`);e.addEventListener(`release`,()=>{n===e&&(n=null)}),n=e}catch{}r=!1,i()||a()}else if(!i()&&n){let e=n;n=null;try{await e.release()}catch{}}}}e.bus.on(t.MODE,a),e.bus.on(t.PAUSE,a),document.addEventListener(`visibilitychange`,a);let o=document.documentElement,s=typeof navigator.standalone==`boolean`,c=()=>!!(window.matchMedia&&window.matchMedia(`(display-mode: fullscreen), (display-mode: standalone)`).matches),l=()=>{let e=screen.orientation;try{let t=e&&e.lock&&e.lock(`landscape`);t&&t.catch&&t.catch(()=>{})}catch{}},u=!1;function d(){if(s||!o.requestFullscreen||!document.fullscreenEnabled)return;if(document.fullscreenElement){l();return}if(c()||u)return;let e;try{e=o.requestFullscreen({navigationUI:`hide`})}catch{return}e&&e.then&&(u=!0,e.then(l,()=>{}).then(()=>{u=!1}))}document.addEventListener(`fullscreenchange`,()=>{document.fullscreenElement||!e.simActive||e.test||(e.touchUI.release(),e.flow.setPaused(!0))});let f=[`start`,`continue`,`rehearsal`,`resume`,`restart`,`next`,`retry`].map(e=>`#ui [data-act="${e}"]`).join(`, `),p=()=>!!(history.state&&history.state.iwh),m=!1,h=!1,g=()=>{if(m=!1,!(h||p()))try{history.pushState({iwh:1},``)}catch{}};window.addEventListener(`popstate`,()=>{if(h){h=!1;return}e.mode!==`title`&&e.mode!==`boot`&&(e.touchUI.release(),e.simActive&&!e.test?e.flow.setPaused(!0):e.paused||(m=!0))}),window.addEventListener(`touchend`,()=>{m&&g()},{capture:!0,passive:!0}),e.bus.on(t.MODE,e=>{e.mode===`title`&&p()&&(h=!0,history.back())}),document.addEventListener(`click`,e=>{e.target&&e.target.closest&&e.target.closest(f)&&(d(),g())},!0);let _=(e,t)=>{let n=document.createElement(e);for(let e in t)n.setAttribute(e,t[e]);document.head.appendChild(n)};return _(`link`,{rel:`manifest`,href:`manifest.webmanifest`}),_(`meta`,{name:`mobile-web-app-capable`,content:`yes`}),_(`meta`,{name:`theme-color`,content:`#0d0822`}),{wake:()=>!!n,goFull:d}}var J=null;async function Ce(e){if(!e.touch)return;let t=document.getElementById(`ui`);if(!t)throw Error(`div#ui is missing`);let n=e.input.sim;e.input.virtual=!0;let r=document.createElement(`style`);r.id=`tc-css`,r.textContent=o+l+s,document.head.appendChild(r);let i=document.createElement(`div`);i.id=`tc`,i.innerHTML=`<i class="tc-safe"></i>`,i.style.setProperty(`--rest`,String(c)),t.appendChild(i);let u=new Set,d={},f={};J={surface:i,now:0,S:S(e),P:null,L:null,draw:a(e),controls:null,gest:null,stick:null,fresh:null,holdKey(e,t){t?u.has(e)||(u.add(e),n.key(e,!0)):u.has(e)&&(u.delete(e),n.key(e,!1))},el(e,t=`#ui`){let n=`${t} ${e}`,r=d[n];return(!r||!r.isConnected)&&(r=d[n]=document.querySelector(n)),r},anchor(e){let t=f[e]||(f[e]={r:null,at:-9});if(J.now-t.at>.2){t.at=J.now;let n=J.el(e),r=n&&n.getBoundingClientRect();t.r=r&&r.width>0&&r.height>0?r:null}return t.r},press(e,t){e.touch=t.id,e.down=!0,e.flag(`down`,!0);let n;try{n=e.def.down?e.def.down(e,J.S):void 0}catch(t){J.controls.fail(e,t)}n===!1&&e.kick(`no`)},lift(e,t){if(e.touch=null,e.down=!1,e.flag(`down`,!1),e.def.up)try{e.def.up(e,J.S,!!t)}catch(t){J.controls.fail(e,t)}},release(t){J.gest&&J.gest.release(t===`upright`||t===`blur`||t===`hidden`);for(let e of u)n.key(e,!1);u.clear(),e.input.ax=0,e.input.az=0},layout(){if(!J.P)return;let e=J.L=R(J.P);for(let e in f)f[e].at=-9;let t=`${Math.round(e.w-(e.far.x-30*e.k))}px`;t!==J.cluster&&(J.cluster=t,document.documentElement.style.setProperty(`--tc-cluster`,t))},swallow:null,stickUsed(){if(!e.test)try{e.save.tips.touchStick=!0,e.saveGame()}catch{}}},J.P=x(e,J);let p=J.controls=T(e,J);J.fresh=()=>{J.S.upright=J.P.upright,J.S.read();for(let e in f)f[e].at=-9;p.sync(J.S,J.L,J.now,!0)},J.gest=I(e,J),J.stick.used=!!(e.save&&e.save.tips&&e.save.tips.touchStick),J.P.apply();for(let t of[...pe(e,J),...U(e,J),...fe(e,J),...he(e,J)])p.add(t);xe(e,J),e.bus.on(e.EV.PAUSE,()=>J.release(`pause`)),e.bus.on(e.EV.MODE,()=>J.release(`mode`)),e.bus.on(e.EV.BOO,()=>{let e=p.get(`boo`);e&&e.on&&e.kick(`fire`)}),Object.assign(e.touchUI,{on:!0,zones:()=>p.zones(),state:()=>(J.S.upright=J.P.upright,J.S.read().set),add:e=>p.add(e),get:e=>p.get(e),set(e,t){let n=p.get(e);return n&&t&&Object.assign(n.def,t),n},release:()=>J.release(`api`),layout:()=>J.L,page:J.P,stick:J.stick,holdResize:e=>J.P.hold(e)}),J.device=Se(e)}var we=.25,Y=!1,X=null,Z=null,Q=null,$=0;function Te(e,t){if(!J)return;let n=J.S;J.now=performance.now()/1e3,J.now-$>we&&($=J.now,J.P.check()),n.upright=J.P.upright,n.read(),Y&&!n.live&&J.release(`away`),Y=n.live,J.gest.frame(),J.controls.sync(n,J.L,J.now,!1);let r=!!(t.settings&&t.settings.reduceMotion);r!==X&&(X=r,J.surface.classList.toggle(`calm`,r)),Q||=document.querySelector(`#ui .matte-root`);let i=n.live&&!!Q&&Q.dataset.m===`phantom`;i!==Z&&(Z=i,J.surface.classList.toggle(`pale`,i))}export{Te as frame,Ce as init};