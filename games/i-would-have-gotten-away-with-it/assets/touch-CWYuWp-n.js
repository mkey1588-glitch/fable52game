import{M as e,j as t}from"./index-C_8V-4tu.js";import{t as n}from"./draw-C4-y82mV.js";import{a as r,c as i,d as a,i as o,l as s,n as c,o as l,r as u,s as d,u as f}from"./ui-BI2OSG2q.js";var p=`#0d0822`,m=`#fff8ea`,h=(e,t)=>`<svg viewBox="${e}" aria-hidden="true">${t}</svg>`,g=(e,t,n=``,r=``)=>`<i class="tg tg-${e}${n?` `+n:``}"${r?` style="${r}"`:``}>${t}</i>`,_=(e,t,n,r=``,i=!1)=>g(e,`<i class="rim"></i><i class="pic${i?` big`:``}">${t}</i>`,n,r?`--fc:${r}`:``),v=`
html.touch .tg { position: relative; display: inline-block; flex: none; width: 1.56em; height: 1.56em; margin: 0 0.1em; vertical-align: -0.42em; font-style: normal; line-height: 1; }
html.touch .tg > svg { position: absolute; left: 0; top: 0; width: 100%; height: 100%; overflow: visible; }
html.touch .tg .rim { position: absolute; inset: 0; box-sizing: border-box; border-radius: 50%; background: var(--fc, ${m}); border: 0.11em solid ${p}; }
html.touch .tg .pic { position: absolute; inset: 18%; } html.touch .tg .pic svg { display: block; width: 100%; height: 100%; overflow: visible; }
html.touch .tg .pic.big { inset: 0.11em; border-radius: 50%; overflow: hidden; }
html.touch .tg-jump .pic { inset: 22%; }
html.touch .tg .tc-line .l1 { fill: none; stroke: ${p}; stroke-width: 13; } html.touch .tg .tc-line .l2 { fill: none; stroke: ${m}; stroke-width: 5.5; }
/* (a verb with no picture of its own: the word on a yellow disc, as TURN and SELL are in the book) */
html.touch .tg-word { width: auto; height: auto; padding: 0.12em 0.42em 0.06em; vertical-align: 0; border-radius: 1em; background: #ffe14a; border: 0.1em solid ${p};
  font: 400 0.82em/1 'Bangers', 'Luckiest Guy', Impact, sans-serif; letter-spacing: 0.04em; color: ${p}; -webkit-text-stroke: 0; text-shadow: none; }
`;function y(i){let a=n(i),s=e=>{try{return(String(e()).match(/<svg[\s\S]*?<\/svg>/)||[``])[0]}catch{return``}},d=(e,t)=>u(0,0,e,t,12,.13),f=h(`-52 -52 104 104`,`<path fill="${p}" d="${d(50,36)}"/><path fill="#e8372c" d="${d(42,29)}"/><path fill="#ffe14a" d="${d(29,20)}"/>`),v=e=>h(`-60 -60 120 120`,e?`<circle r="52" fill="none" stroke="${p}" stroke-width="13"/><circle r="52" fill="none" stroke="#ffe14a" stroke-width="6"/>
    <circle r="32" fill="none" stroke="${p}" stroke-width="8"/><circle r="32" fill="none" stroke="${m}" stroke-width="3"/><circle cx="31" cy="-31" r="15" fill="#ffe14a" stroke="${p}" stroke-width="8"/>`:`<circle r="50" fill="none" stroke="${p}" stroke-width="13"/><circle r="50" fill="none" stroke="${m}" stroke-width="5"/><circle r="21" fill="${m}" stroke="${p}" stroke-width="9"/>`),y=h(`0 0 100 100`,`<path d="M8 24l28-10 28 10 28-10v62l-28 10-28-10-28 10Z" fill="#2b4a8c" stroke="${p}" stroke-width="8" stroke-linejoin="round"/><path d="M36 15v61M64 25v61" fill="none" stroke="#bfe9ff" stroke-width="4.5"/>`),b=h(`0 0 100 100`,`<circle cx="50" cy="50" r="38" fill="none" stroke="${p}" stroke-width="14" stroke-dasharray="15 15"/><circle cx="50" cy="50" r="38" fill="none" stroke="${m}" stroke-width="6" stroke-dasharray="15 15"/>
    <circle cx="50" cy="50" r="17" fill="#ffe14a" stroke="${p}" stroke-width="9"/>`),x={R:`TURN`,X:`SELL`,C:`MOVE`},S=e=>r(e).replace(`class="pt `,`class="`),C={},w=(e,t)=>C[e]||(C[e]=t());return function(n,r=``){if(/^[1-4]$/.test(n)){let t=e[n-1];return _(`face`,S(t),r,l(t),!0)}switch(n){case`E`:return _(`use`,o(`hand`),r);case`Q`:return _(`face`,S(`grimsby`),r,`#a79bb8`,!0);case`LMB`:return g(`boo`,f,r);case`RMB`:{let e=t[i.player&&i.player.mask];return e?_(`abil`,c(e.ability.id),r,e.color||l(e.id)):_(`abil`,o(`star`),r)}case`B`:return g(`book`,w(`book`,()=>s(a.book)),r);case`SPACE`:return _(`jump`,w(`jump`,()=>s(a.jump)),r);case`ESC`:return g(`pause`,w(`pause`,()=>s(a.pause)),r);case`SHIFT`:return g(`run`,v(!0),r);case`W`:return g(`walk`,v(!1),r);case`M`:return g(`map`,y,r);case`ENTER`:return g(`tap`,b,r);default:return x[n]?`<i class="tg tg-word${r?` `+r:``}">${x[n]}</i>`:``}}}var b=(e=>e.replace(/(-?\d*\.?\d+)P\b/g,`calc($1 * var(--pu))`))(`
html.phone #ui, html.phone #cine { --pu: var(--u); }

/* ── top left: the purse as it is; the roster under it, a third bigger, its small print at reading size ── */
html.phone #ui .hud-roster { --u: calc(1.35 * var(--pu)); left: calc(24P + env(safe-area-inset-left, 0px)); top: 106P; }
html.phone #ui .l-hud.rehearsal .hud-roster { top: 20P; }
html.phone #ui .ro-head .ro-goal, html.phone #ui .ro-troop-h, html.phone #ui .ro-troop-h em, html.phone #ui .ro-ex b, html.phone #ui .ro-ex span { font-size: 23.500U; }
html.phone #ui .ro-ex { max-width: none; }   /* (lettered to be read, EXHIBIT A is wider than its desktop plate) */
html.phone #ui .ro-troop-h { margin-top: 10U; }
html.phone #ui .ro-unit .ro-cap, html.phone #ui .ro-unit .ro-cap .ro-ut, html.phone #ui .ro-unit .ro-cap .ro-room { font-size: 23.500U; }
html.phone #ui .ro-unit .ro-cap svg { display: none; }   /* (the chain link beside TOGETHER: the word says it) */
html.phone #ui .l-hud.eyes .hud-roster { transform: none; }

/* ── top centre ── */
html.phone #ui .hud-eye { --u: calc(1.4 * var(--pu)); left: calc(50% - 322P); top: 6P; }
html.phone #ui .hud-eye .lbl { font-size: 23U; }
html.phone #ui .hud-eye[data-s="teens"] .lbl { font-size: 24U; }
html.phone #ui .hud-eye .who { font-size: 23U; letter-spacing: 0.04em; white-space: nowrap; margin: 2U -60U 0; }
/* (a shut eye is drawn at 0.82 and a half-open one at 0.92, ui/hudtop.js: their words are lettered up by as much) */
html.phone #ui .hud-eye[data-s="closed"] .lbl { font-size: 28.500U; }
html.phone #ui .hud-eye[data-s="line"] .lbl, html.phone #ui .hud-eye[data-s="line"] .who { font-size: 25.500U; }
html.phone #ui .hud-clock { left: calc(50% - 98P); top: 12P; }   /* (the night's clock at its own size: the time is 13 px there, and the arc decorates) */
html.phone #ui .hud-clock[data-mode="dusk"] { --u: calc(1.12 * var(--pu)); left: calc(50% - 235P); }
html.phone #ui .hud-clock .hr { display: none; }   /* (9 PM and 6 AM: the moon and the sun at the ends of the arc) */
html.phone #ui .hud-clock .dusk span { font-size: 28.500U; }
html.phone #ui .hud-clock .dusk .tg { font-size: 26U; }
html.phone #ui .hud-clock .ask { font-size: 29U; left: -330U; right: -330U; top: 108U; }
html.phone #ui .l-hud.alarmed .hud-clock { display: none; }
html.phone #ui .hud-combo { --u: calc(1.3 * var(--pu)); left: calc(50% - 78P); top: 152P; }
html.phone #ui .hud-combo .stick span { font-size: 24.500U; }
/* (an alarm: its plate stands where the clock and the frenzy plate do. The frenzy keeps its number, a sticker on the
   plate's empty corner; who is watching is lettered up to the plate, not under it) */
html.phone #ui .l-hud.alarmed .hud-combo { --u: var(--pu); left: calc(50% + 360P); top: 133P; z-index: 2; }
html.phone #ui .l-hud.alarmed .hud-combo .stick, html.phone #ui .l-hud.alarmed .hud-combo .fuse { display: none; }
html.phone #ui .l-hud.alarmed .hud-eye .who { margin: 2U 12U 0 -130U; text-align: right; }
html.phone #ui .hud-chase .pl { display: none; }
html.phone #ui .hud-alarm { --u: calc(1.45 * var(--pu)); left: calc(50% - 98P); top: 18P; }
html.phone #ui .hud-alarm .as { font-size: 22U; }
html.phone #ui .hud-alarm .ab .tg { font-size: 30U; vertical-align: -0.34em; }
/* the eye's red flag (SPOTTED!) stands left of the eye, over the roster's first line, as on a desktop: lettered to be read */
html.phone #ui .hud-eye .flag { min-width: 0; padding: 5U 7U 4U; }
html.phone #ui .hud-eye .flag b { font-size: 26U; }
html.phone #ui .hud-eye .flag span { font-size: 23U; letter-spacing: 0.01em; }

/* ── top right: the Case file and the mini-map as they are (the pause chip stands beside them: touch/verbs.js) ── */
html.phone #ui .hud-map .nn { display: none; }
/* the note that springs from the folder (THE KIDS ARE ONTO YOU) hung to its left, across the top row and the toasts:
   on a phone it hangs UNDER the folder for its three seconds, over the mini-map, where nothing is lettered */
/* the case folder rests at two thirds of its size (ui/hudtop.js): its name is lettered in two rows beside the glass,
   big enough to read there too. The tab's small print and "against you" are the desktop's */
html.phone #ui .hud-case .tab, html.phone #ui .hud-case .ttl, html.phone #ui .hud-case .sub, html.phone #ui .hud-case.hot .tag75 { display: none; }
html.phone #ui .hud-case::after { content: 'THE\\A CASE'; white-space: pre; position: absolute; left: 18U; top: 58U; font: 47U/0.9 var(--f-logo); color: var(--ink); pointer-events: none; }
html.phone #ui .hud-case.hot::after { content: 'ALMOST\\A SOLVED'; font-size: 40U; top: 62U; color: var(--red); }
/* the purse at night: away while nothing is paid or spent (ui/touch.js brings it back for a few seconds when it changes;
   the stub and the toast say what was paid, the Scheme Book wears the purse while it is open) */
html.phone #ui .l-hud[data-mode="night"]:not(.paid) .hud-money { display: none; }
html.phone #ui .hud-case { z-index: 1; }   /* (the folder is drawn before the map: its note lies ON the map, not behind it) */
html.phone #ui .hud-case .cnote { --u: calc(1.5 * var(--pu)); right: 0; top: calc(100% + 8P); width: 300P; transform: rotate(-2deg); transform-origin: 100% 0; }
html.phone #ui .hud-case .cnote::after { right: 40U; top: -12U; margin-top: 0; border: 10U solid transparent; border-bottom: 13U solid var(--ink); border-top: 0; }
html.phone #ui .hud-case .cnote b { font-size: 22U; }
html.phone #ui .hud-case .cnote span { font-size: 21.500U; }

/* ── a cutscene's lettering (#cine): the yellow episode strip over a night's first seconds, the caption, who speaks, the skip plate ── */
html.phone #cine .c-cap.c-top { top: 236P; max-width: 1500P; }
html.phone #cine .c-cap.c-top b { font-size: 32P; }
html.phone #cine .c-cap b { font-size: 33P; }
html.phone #cine .c-sub .c-who { font-size: 32P; }
html.phone #cine .c-card .c-guest span { font-size: 32P; }   /* (the night's title card: who is coming tonight) */
html.phone #cine .c-card .c-mark { font-size: 32P; }
html.phone #cine .c-skip { right: calc(60P + env(safe-area-inset-right, 0px)); bottom: calc(30P + env(safe-area-inset-bottom, 0px)); font-size: 32P; }

/* ── a phone's notch and round corners (index.html: viewport-fit=cover): the corner pieces step in by the safe area,
   as the controls do (touch/verbs.js) and as the roster, the to-do row and the stubs do above. The marks and arcs are set in screen pixels, so the layer itself stays put ── */
html.phone #ui .hud-money { left: calc(24U + env(safe-area-inset-left, 0px)); }
html.phone #ui .hud-case, html.phone #ui .hud-map { right: calc(24U + env(safe-area-inset-right, 0px)); }
`),x=`
html.touch #ui .of-boo, html.touch #ui .of-abil, html.touch #ui .of-rack, html.touch #ui .of-q { display: none; }
html.touch #ui .hud-map .mk { display: none; }
html.touch #ui .of-badge .w3 i { font-style: normal; }
html.touch #ui .msg-prompt .pill .tg { font-size: 30U; margin: 0 8U 0 2U; }   /* (the hand, the size the key cap was: the hold ring goes round it) */
html.touch #ui .coupon .tg, html.touch #ui .reh-moral .go .tg { display: none; }   /* (the coupon, the card ARE the button: no tap mark on them) */
/* the moral card's last line is drawn as what a thumb presses (touch/placing.js lays its button over the whole card) */
html.touch #ui .reh-moral .go { display: inline-block; padding: 13U 32U 10U; background: var(--yellow); color: var(--ink); border: 4U solid var(--ink); border-radius: 10U 14U 8U 12U; box-shadow: 4U 5U 0 var(--ink); }
`,S=`
html.touch #ui .hud-money, html.touch #ui .hud-roster, html.touch #ui .hud-eye, html.touch #ui .hud-clock, html.touch #ui .hud-combo, html.touch #ui .hud-alarm,
html.touch #ui .hud-case, html.touch #ui .hud-map, html.touch #ui .reh-plate, html.touch #ui .reh-verdict, html.touch #ui .msg-toasts, html.touch #ui .msg-tip { margin-top: env(safe-area-inset-top, 0px); }
`,C=`
/* top left: the roster's goal, when the van is due, where the Troop is, EXHIBIT A */
html.touch:not(.phone) #ui .ro-head .ro-goal { font-size: max(17U, 11px); letter-spacing: 0; margin-left: 0; }   /* (set closer: "★ AT 10" still ends short of the alarm plate's corner) */
html.touch:not(.phone) #ui .ro-troop-h { font-size: max(20U, 11px); }
html.touch:not(.phone) #ui .ro-troop-h em { font-size: max(15U, 11px); white-space: nowrap; }
html.touch:not(.phone) #ui .ro-troop-h .ro-link { flex: none; }   /* (the longer line runs on past the roster's width: its van is not squeezed out for it) */
html.touch:not(.phone) #ui .ro-unit .ro-cap, html.touch:not(.phone) #ui .ro-unit .ro-room { font-size: max(15U, 11px); }
html.touch:not(.phone) #ui .ro-unit .ro-room { max-width: max(104U, 76px); }
html.touch:not(.phone) #ui .ro-unit[data-u="all"] .ro-room { max-width: max(160U, 117px); }
html.touch:not(.phone) #ui .ro-ex { max-width: none; }
html.touch:not(.phone) #ui .ro-ex b { font-size: max(19U, 11px); }
html.touch:not(.phone) #ui .ro-ex span { font-size: max(12.500U, 11px); }
/* top centre: who is watching, under the eye (a shut eye is drawn at 0.82, a half-open one at 0.92 and a staring one
   at 1.18, ui/hudtop.js: the floor is the size as DRAWN), its red flag, the alarm plate's first line, the folder's note */
html.touch:not(.phone) #ui .hud-eye .who { font-size: max(15U, 11px); margin-left: -24U; margin-right: -24U; text-wrap: balance; }
html.touch:not(.phone) #ui .hud-eye[data-s="closed"] .lbl { font-size: max(22U, 13.500px); }
html.touch:not(.phone) #ui .hud-eye[data-s="line"] .lbl { font-size: max(22U, 12px); }
html.touch:not(.phone) #ui .hud-eye[data-s="line"] .who { font-size: max(15U, 12px); }
html.touch:not(.phone) #ui .hud-eye[data-s="teens"] .who { font-size: max(15U, 9.400px); }
html.touch:not(.phone) #ui .hud-eye .flag span { font-size: max(13U, 11px); }
html.touch:not(.phone) #ui .hud-alarm .as { font-size: max(20U, 11px); }
html.touch:not(.phone) #ui .hud-case .cnote span { font-size: max(17U, 11px); }
/* bottom centre: whose country the room is and what a fright is worth there; the plaque and its rule */
/* (the strip is centred and at its longest, "CONSERVATORY · ASTRO-GHOUL COUNTRY — OUT OF PLACE ×0.7 ON VICTIMS HERE",
   must end short of the rack's arc, which stands 286 px in from the right edge: a narrow tablet has less to give it,
   10 px at 1024 wide and none at 960) */
html.touch:not(.phone) #ui .of-set .st { font-size: max(16U, min(11px, 3.125vw - 22px)); }
html.touch:not(.phone) #ui .of-set .sw { font-size: max(17U, min(11px, 3.125vw - 22px)); }
html.touch:not(.phone) #ui .of-set .sn { font-size: max(15U, min(11px, 3.125vw - 22px)); }
html.touch:not(.phone) #ui .of-peek span { font-size: max(16U, 11px); }
html.touch:not(.phone) #ui .of-badge { --u: max(var(--tu), 0.6875px); }
html.touch:not(.phone) #ui .of-badge .w3.sig.long { font-size: 16U; line-height: 1; white-space: normal; }
/* bottom left and over the picture: the to-do row, the distance on a mark, who is OUT on the stub, the pill's why not,
   how many a BOO caught, the event strip's second line, the rehearsal's verdict */
html.touch:not(.phone) #ui .hud-todo .td b { font-size: max(18U, 11px); }
html.touch:not(.phone) #ui .hud-todo .td span { font-size: max(15U, 11px); }
html.touch:not(.phone) #ui .mark b { font-size: max(15U, 11px); }
html.touch:not(.phone) #ui .strip .sw em { font-size: max(15U, 11px); }
html.touch:not(.phone) #ui .msg-prompt .why { font-size: max(20U, 11px); }
html.touch:not(.phone) #ui .msg-boo .bn { font-size: max(19U, 11px); }
html.touch:not(.phone) #ui .tstrip span { font-size: max(20U, 11px); }
html.touch:not(.phone) #ui .reh-verdict .rv-s { font-size: max(19U, 11px); }
`,w=e=>e.replace(/(-?\d*\.?\d+)P\b/g,`calc($1 * var(--pu))`),T=w(`
/* ── the prompt pill (round 3): on a phone its WORDS are the hand button's caption. One line beside the hand (USE),
   ending at it: --use-r and --use-b are the button's left edge and the line the caption stands on, from ui/touch.js,
   which keeps it off the buttons beside the hand. No plate and no second hand: paper letters in an ink line, as the
   controls' own words are. Why it is greyed stands under it in red; the hold is the button's own ring ── */
html.phone #ui .msg-prompt { --u: calc(1.55 * var(--pu)); left: auto; right: var(--use-r, 96px); top: auto; bottom: var(--use-b, 132px); align-items: flex-end; gap: 4U; max-width: 34vw; }
html.phone #ui .msg-prompt.low { top: auto; }
html.phone #ui .msg-prompt .pill { display: block; min-height: 0; padding: 0; font-size: 23U; line-height: 1.12; white-space: normal; text-align: right; text-wrap: balance; color: var(--white); -webkit-text-stroke: 7U var(--ink); paint-order: stroke fill; }
html.phone #ui .msg-prompt .pill::before, html.phone #ui .msg-prompt .pill .tg, html.phone #ui .msg-prompt .ring, html.phone #ui .msg-prompt.haskey.holding .ring { display: none; }
html.phone #ui .msg-prompt.dis .pill { color: #cfc6dc; }
html.phone #ui .msg-prompt .why { font-size: 21U; line-height: 1.1; min-height: 0; text-align: right; }
html.phone #ui .msg-prompt .why:empty { display: none; }
html.phone #ui .msg-prompt .why .tg { font-size: 21U; }
html.phone #ui .msg-prompt.shake .pill { animation: none; }
/* (the controls' own "why not" beside the hand, touch/look.js, would say the same line a second time) */
html.phone #tc .tc-use em.why { display: none; }

/* ── THE SLIT VIEWS (round 3): inside the armour and behind a portrait the picture is the slits and the buttons, which
   say BURST OUT, CLIMB OUT, LEAP!, GLARE and STEP BACK themselves. Class slit, from ui/touch.js: no pill, no tip card,
   the roster folded to its first line, no to-do row. Who a LEAP would land on is one word beside the LEAP! button.
   A tablet keeps its pill (it names who a LEAP lands on) and its to-do row, which lie clear of its buttons; its tip card
   hung across the slits, and behind a canvas under the buttons themselves, so the card and the roster go as on a phone ── */
html.phone #ui .l-pop.slit .msg-prompt, html.touch #ui .l-hud.slit ~ .l-pop .msg-tip, html.phone #ui .l-hud.slit .hud-todo { display: none; }
html.touch #ui .l-hud.slit .ro-guests, html.touch #ui .l-hud.slit .ro-troop-h, html.touch #ui .l-hud.slit .ro-troop, html.touch #ui .l-hud.slit .ro-ex { display: none; }
html.touch:not(.phone) #ui .l-hud.eyes .hud-roster { transform: none; }   /* (one line: it is clear of the painted brows at its own size) */
html.phone #ui .msg-aim { position: absolute; max-width: 86px; text-align: center; text-wrap: balance; font: 400 13px/0.98 var(--f-hud); letter-spacing: 0.05em; color: var(--yellow); -webkit-text-stroke: 4px var(--ink); paint-order: stroke fill; transform: translate(-50%, -100%) rotate(-4deg); }
html.phone #ui .msg-aim[hidden], html.phone #ui .msg-near[hidden], html.phone #ui .msg-run[hidden] { display: none; }
html.touch:not(.phone) #ui .msg-aim, html.touch:not(.phone) #ui .msg-near, html.touch:not(.phone) #ui .msg-run { display: none; }

/* ── a refusal that must be read NOW ("Zelma can see you! Tap [his face] again to change anyway"): one line just above
   the costume faces it is about (ui/touch.js places it), in a toast's own label ── */
html.phone #ui .msg-near { position: absolute; --u: calc(1.5 * var(--pu)); }
html.phone #ui .msg-near .toast { max-width: none; min-height: 36U; padding-top: 2U; padding-bottom: 2U; font-size: 19.500U; white-space: nowrap; }
html.phone #ui .l-hud.near-up .of-set { visibility: hidden; }   /* (the turf plate steps out for the two seconds the line lies across its place) */
html.phone #ui .msg-near .toast::before { display: none; }

/* ── the first chase: how to RUN, once, in the stick's own corner (ui/touch.js) ── */
html.phone #ui .msg-run { position: absolute; display: flex; align-items: center; gap: 4px; font: 700 12px/1.1 var(--f-body); color: var(--white); -webkit-text-stroke: 3.5px var(--ink); paint-order: stroke fill; white-space: nowrap; }
html.phone #ui .msg-run .tg { font-size: 15px; -webkit-text-stroke: 0; }

/* ── toasts and the one-line strip at their head ── */
html.phone #ui .msg-toasts { --u: calc(1.5 * var(--pu)); top: max(240P, calc(var(--cap-b, 0px) + 7px)); gap: 6U; }   /* (a refusal that must be read now, said while the night's narration is up, stands under the strip, not on it: any other toast steps back for it, ui/msg.js) */
html.phone #ui .l-hud.rehearsal ~ .l-pop:not(.peek) .msg-toasts { top: 280P; }   /* (under the plate AND under the eye's three lines of "who could see", which stand beside it) */
/* (ONE label at a time, and one line of it: ui/msg.js holds the next behind the one that is up. Between the roster and the mini-map) */
html.phone #ui .toast { min-height: 44U; max-width: 52vw; font-size: 21.500U; text-wrap: balance; }
html.phone #ui .toast .tg, html.phone #ui .tstrip .tg { font-size: 21U; }
/* (the strip stays between the roster and the mini-map: its second line goes under its headline when the two do not fit) */
html.phone #ui .tstrip { flex-wrap: wrap; height: auto; min-height: 46U; max-width: calc(100vw - 880P); padding: 3U 20U 2U 16U; gap: 0 12U; white-space: normal; }
html.phone #ui .tstrip b { white-space: nowrap; }
html.phone #ui .tstrip span { font-size: 21.500U; line-height: 1.1; padding-bottom: 3U; overflow: visible; }

/* ── the tip card (round 3: THE WORDS KEEP OUT OF THE LIVE PICTURE). It is parked against the right edge, under the
   mini-map, where a desktop and a tablet hang theirs: two lines at most of Grimsby's hand at 11 px, no headline, as
   wide as its own longest line (--tip-w, measured by ui/touch.js on a twin) and never wider than three tenths of the
   screen. What it has left to say is behind a tap on the card (class more: the MORE tab; touch.js lays a control over
   it): it grows to the left where it hangs (class open), a second tap folds it. ui/tutorial.js pins no card while the
   house is alive, and none with the night's narration strip up ── */
html.phone #ui .l-hud ~ .l-pop .msg-tip { --u: calc(1.55 * var(--pu)); --tip-max: min(700U, 30vw); --w: min(var(--tip-max), var(--tip-w, 100vw)); left: auto; right: var(--tip-r, calc(24P + env(safe-area-inset-right, 0px))); top: 382P; bottom: auto; width: var(--w); margin-left: 0; padding: 15U 18U 8U; transform-origin: 100% 0; }
html.phone #ui .l-hud[data-case="small"] ~ .l-pop .msg-tip { top: 324P; }
html.phone #ui .l-hud[data-case="off"] ~ .l-pop .msg-tip { top: 188P; }
html.phone #ui .l-hud ~ .l-pop .msg-tip.open { --tip-max: min(1180U, 52vw); z-index: 1; }
html.phone #ui .msg-tip .h, html.phone #ui .msg-tip::after { display: none; }
html.phone #ui .msg-tip .pin { top: -12U; width: 30U; height: 30U; margin-left: -15U; }
html.phone #ui .msg-tip .b { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; margin: -0.2em 0 0; padding: 0.2em 0 0; font-size: 20.500U; line-height: 1.22; }
html.phone #ui .msg-tip.open .b { display: block; -webkit-line-clamp: none; text-wrap: balance; }
html.phone #ui .msg-tip .b .tg { margin-top: -0.2em; margin-bottom: -0.2em; }
html.phone #ui .msg-tip.more::after, html.phone #ui .msg-tip.open::after { content: 'MORE'; display: block; left: auto; right: 12U; top: auto; bottom: -15U; height: auto; padding: 4U 10U 2U; background: var(--yellow); border: 3U solid var(--ink); border-radius: 14U;
  font: 400 20U/1 var(--f-hud); letter-spacing: 0.06em; color: var(--ink); opacity: 1; z-index: 1; }
html.phone #ui .msg-tip.open::after { content: 'LESS'; }
/* (the twin the card's longest line is measured on: the same card at its widest, never drawn, never animated) */
html.phone #ui .l-hud ~ .l-pop .msg-tip.sizer { --tip-w: 100vw; visibility: hidden; animation: none; transform: none; }
html.phone #ui .l-hud ~ .l-pop .msg-tip.sizer::after { display: none; }
html.touch:not(.phone) #ui .msg-tip.sizer { display: none; }
/* (the Scheme Book's pages are up, class book-up from ui/touch.js: the card hangs in the same place, beside the pages;
   a toast and Grimsby's mutter are said beside them too, and the night's narration under the mini-map) */
html.phone #ui.book-up .l-hud ~ .l-pop .msg-tip.open { --tip-max: calc(40vw - 24px - env(safe-area-inset-right, 0px)); }
html.phone #ui.book-up .msg-toasts { left: 60%; top: max(176P, calc(var(--tip-b, 0px) + 12px), calc(var(--cap-b, 0px) + 7px)); }
html.phone #ui.book-up .l-hud[data-mode="night"] ~ .l-pop .msg-toasts { top: max(304P, calc(var(--tip-b, 0px) + 12px), calc(var(--cap-b, 0px) + 7px)); }
html.phone #ui.book-up .toast { max-width: calc(40vw - 24px); white-space: normal; }
html.phone #ui.book-up .tstrip { max-width: calc(40vw - 24px); }
html.phone #ui.book-up .msg-mutter, html.phone #ui.book-up .msg-mutter.side { left: 60%; right: 0; top: auto; bottom: 25%; width: auto; padding: 0 12px; }
html.phone #cine.book-up .c-cap.c-top { left: 80%; top: 304P; max-width: calc(40vw - 24px); }
/* (…and AWAY with a piece in hand, class placing: the top left is the book's own chip, which says where the piece goes
   and why not; the picture's middle is the ghost's. One paper, not two: the card waits until the piece is built or put
   back, and ui/tutorial.js pins it up again then) */
html.phone #ui.placing .l-hud ~ .l-pop .msg-tip { display: none; }

/* ── Grimsby's mutter and the BOO line: clear of the pill above and the turf plate below ── */
html.phone #ui .msg-mutter { bottom: max(25%, calc(90px + env(safe-area-inset-bottom, 0px))); padding: 0 22%; }   /* (…in a browser's shorter window too: the plate and the rack are set in px) */
html.phone #ui .msg-mutter.side { left: 24P; right: auto; bottom: auto; top: calc(var(--ro-b, 40px) + 30px); width: 560P; padding: 0; }
html.phone #ui .msg-mutter.side .mt { font-size: 32U; }
html.phone #ui .l-pop.peek .msg-mutter .mt { font-size: 32U; }
html.phone #ui .msg-boo { bottom: max(26%, calc(94px + env(safe-area-inset-bottom, 0px))); }
html.phone #ui .msg-boo .bl { max-width: 38vw; }
html.phone #ui .msg-boo[data-len="l"] .bw, html.phone #ui .msg-boo .bn { font-size: 32U; }

/* ── the band and the slam: their second lines at reading size ── */
html.phone #ui .msg-banner .su { font-size: 32U; }
/* (a desktop's band letters itself clear of the open book, 630U wide there. A phone's book is six tenths of the screen
   with its pages up and nothing with them away: the band keeps its middle and crosses the pages for its two seconds) */
html.phone #ui .l-ban.book-open .msg-banner .tx { left: 0; transform-origin: 50% 50%; }
html.phone #ui .l-ban.book-open .msg-banner .art { left: 0; }
html.phone #ui.book-up .ui-layer.l-ban { z-index: 55; }
html.phone #ui .msg-slam .sn { font-size: 32U; }
html.phone #ui .msg-slam.small { padding-top: 175P; }   /* (CLOSE CALL! bursts under the alarm plate, not across what it says to do) */
html.phone #ui .msg-slam.small.top { padding-top: 0; }   /* (CASE CLOSED! keeps the top edge, as on a desktop: lower, it stood on the unmasked head) */

/* ── edge bursts: off the roster on the left, off the right thumb's buttons on the right ── */
html.phone #ui .cburst[style*="left:"] { margin-left: 44vh; }
html.phone #ui .cburst[style*="right:"] { margin-right: 150px; }
html.phone #ui .cburst em { font-size: calc(32U * var(--sz)); bottom: 2%; }

/* ── SCARED OFF!: the zip shoots out of the left edge and stops short of the picture's middle (a desktop's crosses the
   whole screen); the stub stands BESIDE the roster's SCARED OFF line (--ro-hr: where that line ends, ui/touch.js), not
   on the count it has just changed; the newest only ── */
html.phone #ui .msg-strips { --u: calc(0.7 * var(--pu)); left: calc(var(--ro-hr, 150px) + 8px); top: 96P; bottom: auto; display: block; }
html.phone #ui .srow { position: static; width: auto; }
html.phone #ui .srow:not(:last-child) .strip { display: none; }
html.phone #ui .srow .zip { position: fixed; top: auto; bottom: 21%; margin-top: 0; width: 44vw; }
html.phone #ui .strip { padding: 0 34U 0 12U; border-left: 5U solid var(--ink); }   /* (a whole ticket there, not one torn from the screen's edge) */
html.phone #ui .strip .sw em { display: none; }   /* (NAME IS OUT!: the face on the stub is who) */
html.phone #ui .strip .sw b { font-size: 46U; }

/* ── a TABLET with the Scheme Book's pages up: its book is as wide as its own unit makes it (454 px of 1180), and what
   is said across the middle of the picture ran under its right edge. --book-r is that edge, --map-w the mini-map's
   corner (ui/touch.js measures both): toasts, Grimsby's mutter, the night's narration and a spoken line keep between them ── */
html.touch:not(.phone) #ui.book-up .msg-toasts { left: var(--book-r, 0px); right: var(--map-w, 0px); }
html.touch:not(.phone) #ui.book-up .msg-mutter:not(.side) { left: var(--book-r, 0px); padding: 0 5%; }
html.touch:not(.phone) #ui.book-up .msg-mutter.side { left: calc(var(--book-r, 0px) + 16px); }
html.touch:not(.phone) #cine.book-up .c-cap.c-top { left: calc((100% + var(--book-r, 0px) - var(--map-w, 0px)) / 2); max-width: calc(100% - var(--book-r, 0px) - var(--map-w, 0px) - 36px); }
html.touch:not(.phone) #cine.book-up .c-sub { left: calc(var(--book-r, 0px) + 16px); }
`),E=w(`
/* ── bottom centre: the plaque stands on the same line as the rack's faces (touch/rack.js: 14 px off the edge) ── */
html.phone #ui .hud-outfit { bottom: calc(15px + env(safe-area-inset-bottom, 0px)); gap: 5px; }
html.phone #ui .hud-outfit .of-row { min-height: 40px; }
/* the turf plate: the room and what a fright is worth in it. Whose country it is, is the little monster and the colour */
html.phone #ui .of-set { --u: calc(1.6 * var(--pu)); }
html.phone #ui .of-set .st, html.phone #ui .of-set .sd, html.phone #ui .of-set .sn { display: none; }
html.phone #ui .of-set .sw { font-size: 20U; }
html.phone #ui .of-set .ss { font-size: 20U; }
html.phone #ui .of-peek { --u: calc(1.6 * var(--pu)); height: auto; max-width: 62vw; padding: 4U 16U 3U 14U; white-space: normal; }
html.phone #ui .of-peek span { font-size: 20U; line-height: 1.15; }
/* the outfit plaque: the rack's worn face is the portrait, so the plaque is its WORDS, at reading size:
   who he is (CARETAKER, or the costume's name) and the one rule that goes with it */
html.phone #ui .of-badge { --u: calc(1.5 * var(--pu)); width: auto; height: auto; min-width: 190U; perspective: none; }
html.phone #ui .of-badge .plank { position: relative; inset: auto; border-width: 4U; padding: 5U 12U 5U 11U; }
html.phone #ui .of-badge .port, html.phone #ui .of-badge[data-o][data-fit] .halo, html.phone #ui .of-badge[data-o][data-fit] .rental { display: none; }
html.phone #ui .of-badge .words { position: relative; left: auto; right: auto; top: auto; bottom: auto; gap: 2U; }
html.phone #ui .of-badge .w1 { font-size: 25U; margin-top: 2U; white-space: nowrap; }
html.phone #ui .of-badge[data-o="monster"] .w1 { display: none; }
html.phone #ui .of-badge .w2 { font-size: 25U; }
html.phone #ui .of-badge .w2:empty { display: none; }
html.phone #ui .of-badge .w3, html.phone #ui .of-badge .w3.sig.long { font-size: 21.500U; letter-spacing: 0; white-space: nowrap; }
html.phone #ui .of-badge .w3 i { display: none; }   /* ("Above suspicion.": the plaque keeps the rule) */
html.phone #ui .of-badge .brass { right: -9U; top: -11U; width: 22U; height: 22U; }
/* …and once it has said it, it steps back (ui/touch.js): its place is kept, so the rack's faces beside it never move */
html.phone #ui .of-badge.rest { visibility: hidden; }

/* ── left, under the roster: ONE to-do row (the nearest chore), out of the left thumb's corner ── */
html.phone #ui .hud-todo { --u: calc(1.5 * var(--pu)); left: calc(24P + env(safe-area-inset-left, 0px)); bottom: auto; top: calc(var(--ro-b, 40px) + 6px); width: 600P; flex-direction: column; }
html.phone #ui .hud-todo .td ~ .td { display: none; }
html.phone #ui .hud-todo .td { height: 34U; }
html.phone #ui .hud-todo .td b, html.phone #ui .hud-todo .td span { font-size: 21.500U; }

/* ── the aim word under the crosshair, the distance on a mark, the arcs' faces ── */
html.phone #ui .hud-cross .xw { --u: calc(1.5 * var(--pu)); }
html.phone #ui .hud-cross .xw .x2 { font-size: 21.500U; }
html.phone #ui .hud-cross .xw[data-k="off"] { font-size: 21.500U; }
html.phone #ui .mark { --u: calc(1.4 * var(--pu)); }
html.phone #ui .mark b { font-size: 23U; }
html.phone #ui .arc .chip, html.phone #ui .arc .weye { --u: calc(1.3 * var(--pu)); }

/* ── THE DRESS REHEARSAL: the instruction plate where the clock will be, the eye to its left ── */
html.phone #ui .l-hud.rehearsal .hud-eye { left: calc(50% - 600P); }
html.phone #ui .l-hud.rehearsal .hud-eye .who { white-space: normal; text-wrap: balance; margin: 2U -45U 0; }   /* (who could see: two lines, clear of the plate) */
html.phone #ui .reh-plate { --u: calc(1.3 * var(--pu)); left: calc(50% - 304P); top: 10P; }
html.phone #ui .reh-plate .rh-head { font-size: 24.500U; }
html.phone #ui .reh-plate .rh-line { min-height: 0; }
/* (round 3: a verdict takes the plate's PLACE for its two seconds, class verdict from ui/touch.js; what else would be said waits) */
html.phone #ui .reh-verdict { --u: calc(1.3 * var(--pu)); left: calc(50% - 304P); top: 10P; }
html.phone #ui .l-hud.verdict .reh-plate { visibility: hidden; }
html.phone #ui .reh-verdict .rv-t { font-size: 30U; }
html.phone #ui .reh-verdict .rv-s { font-size: 24.500U; line-height: 1.2; }
html.phone #ui .reh-moral { --u: calc(1.7 * var(--pu)); top: 156P; padding: 18U 40U 20U; }   /* (under the pause chip and the map) */
html.phone #ui .reh-moral .big { margin: 8U 0 2U; font-size: 42U; }
html.phone #ui .reh-moral p { margin-top: 9U; }
html.phone #ui .reh-moral .go { margin-top: 12U; }
`),D=e=>e.replace(/(-?\d*\.?\d+)P\b/g,`calc($1 * var(--pu))`),O=D(`
/* ── title ── */
html.phone #ui .ttl { left: env(safe-area-inset-left, 0px); right: env(safe-area-inset-right, 0px); }   /* (clear of a notch and the round corners) */
html.phone #ui .ttl .sign { --u: min(calc(1.55 * var(--pu)), 0.074vw); left: auto; right: 30P; top: 60P; }   /* (…and no wider than leaves the logo whole on a 16:9 phone) */
html.phone #ui .ttl .plank .tip { display: none; }   /* (the little phantom beside a hovered sign: a thumb covers it) */
html.phone #ui .ttl .motive { --u: calc(1.3 * var(--pu)); left: 60P; top: auto; bottom: 172P; width: 780U; padding: 12U 24U 9U 40U; }
html.phone #ui .ttl .heads i { bottom: 4U; }   /* (the row of costumes stands ON the bottom edge of a phone, whole: the desktop's peeps over a taller one) */
html.phone #ui .ttl .motive .why b { font-size: 25U; }
html.phone #ui .ttl .foot { right: 60P; bottom: 16P; max-width: 760P; text-align: right; font-size: 32P; line-height: 1.1; }
html.phone #ui .l-menu .btn { min-height: 127P; }

/* ── cards over the title ── */
html.phone #ui .setcard { --u: calc(1.5 * var(--pu)); width: 1330P; padding: 22U 30U 18U; }
html.phone #ui .setcard h3 { font-size: 34U; margin-bottom: 8U; }
html.phone #ui .confirm { --u: calc(1.6 * var(--pu)); }
html.phone #ui .confirm h3 { font-size: 40U; }

/* ── settings: sliders on the left, switches on the right, the touch row and BACK under them ── */
html.phone #ui .set { --rg: max(10P, calc(44px - 127P)); display: grid; grid-template-columns: 1fr auto; gap: var(--rg) 44P; align-items: center; margin-bottom: var(--rg); }   /* (--rg: the rows are never closer than a finger's 44 px, FINGER_CSS below) */
/* (a thumb is 48 px wide: on a track of 119 px that was x1.0 to x2.1 of the look sensitivity. The track runs the whole
   row now, its name and its number on the line above it; the row is as tall as it was, and all of it is the slider's) */
html.phone #ui .set .sl { position: relative; display: block; grid-column: 1; height: 127P; white-space: nowrap; }
html.phone #ui .set .sl span, html.phone #ui .set .sl b { position: absolute; top: 0; pointer-events: none; }
html.phone #ui .set .sl span { left: 0; }
html.phone #ui .set .sl b { right: 0; width: auto; }
html.phone #ui .set input[type=range] { display: block; width: 100%; height: max(127P, 44px); padding: 36P 0 0; box-sizing: border-box; }
html.phone #ui .set input[type=range]::-webkit-slider-runnable-track { height: 24P; border-radius: 12P; }
html.phone #ui .set input[type=range]::-moz-range-track { height: 24P; border-radius: 12P; }
html.phone #ui .set input[type=range]::-webkit-slider-thumb { width: 76P; height: 76P; margin-top: -26P; border-width: 8P; }
html.phone #ui .set input[type=range]::-moz-range-thumb { width: 60P; height: 60P; border-width: 8P; }
html.phone #ui .set .sw { grid-column: 2; grid-row: 1 / span 3; display: grid; grid-template-columns: auto 1fr; gap: var(--rg) 16P; align-items: center; margin: 0; }
html.phone #ui .set .sw .q3 { margin-left: 0; }
html.phone #ui .set .sw .ql { min-width: 0; white-space: nowrap; }
html.phone #ui .switch { width: 127P; height: 127P; border-width: 7P; border-radius: 16P; }
html.phone #ui .switch i { width: 50P; height: 46P; margin-left: -25P; border-width: 7P; top: 66P; }
html.phone #ui .switch[data-v="1"] i { top: 37P; } html.phone #ui .switch[data-v="2"] i { top: 8P; }
/* (a square in a square said nothing until it was tapped: an on/off switch says OFF or ON in the half its knob leaves
   free. The quality switch has three places and its word beside it) */
html.touch #ui .switch:not(.q3)::before { content: 'OFF'; position: absolute; left: 0; right: 0; text-align: center; font: 400 max(15U, 11px)/1 var(--f-hud); letter-spacing: 0.04em; color: var(--ink); pointer-events: none; }
html.touch #ui .switch:not(.q3)[data-v="2"]::before { content: 'ON'; }
html.phone #ui .switch:not(.q3)::before { top: 13P; font-size: 32P; }
html.phone #ui .switch:not(.q3)[data-v="2"]::before { top: auto; bottom: 11P; }
html.phone #ui .set .sw.tch { grid-column: 1 / -1; grid-row: auto; display: flex; gap: 16P; }
html.phone #ui .set .sw.tch > span { flex: 1; line-height: 1.05; }
html.phone #ui .set .sw.tch .btn { width: 200P !important; height: 127P; font-size: 40P; }
html.phone #ui .set .sw.tch small { font-size: 32P; }
html.touch #ui .set .sw.tch .btn.arm { --bg: var(--orange); }   /* (OFF has asked: SURE?) */
html.touch #ui .set .sw.tch > span.ask { color: var(--orange); font-weight: 700; }
html.phone #ui .set .sw.tch > span.ask { font-size: 32P; line-height: 1.15; }

/* ── HOW TO HAUNT, the touch page: the controls where they are, and what each does ── */
html.touch #ui .howcard .th { display: flex; flex-wrap: wrap; gap: 14U 26U; align-items: center; width: 100%; }
html.touch #ui .howcard .th-scr { position: relative; flex: 1 1 360U; aspect-ratio: 2.05; background: var(--dusk); border: 5U solid var(--ink); border-radius: 22U; box-shadow: 4U 5U 0 var(--ink); overflow: hidden; }
html.touch #ui .howcard .th-scr .at { position: absolute; transform: translate(-50%, -50%); font-size: calc(var(--s, 28) * var(--u)); line-height: 0; }
html.touch #ui .howcard .th-scr .tg { display: block; margin: 0; vertical-align: 0; }
html.touch #ui .howcard .th-scr .lk { position: absolute; left: 52%; top: 18%; width: 30%; height: 40%; }
html.touch #ui .howcard .th-scr .lk svg { width: 100%; height: 100%; overflow: visible; }
html.touch #ui .howcard .th-l { flex: 1 1 380U; list-style: none; margin: 0; padding: 0; font: 600 19U/1.15 var(--f-body); }
html.touch #ui .howcard .th-l li { display: flex; align-items: center; gap: 8U; min-height: 1.7em; margin: 0; padding: 0; }
html.touch #ui .howcard .th-l li::before { content: none; }
html.touch #ui .howcard .th-l .tg { flex: none; margin: 0; }
html.touch #ui .howcard .th-l .tg-look { width: 2.6em; }
html.touch #ui .howcard .th-l .gs { flex: none; display: flex; justify-content: flex-end; gap: 3U; min-width: 3.3em; }
html.touch #ui .howcard .th-home { flex: 1 1 100%; margin: 0; font: 600 19U/1.2 var(--f-body); text-align: center; color: var(--plum); }
html.touch #ui .howcard.big .th { margin-bottom: 18U; }
html.touch #ui .howcard.big .th-l { font-size: 21U; }
html.touch #ui .pz .howcard .th-l { font-size: 16U; }
html.touch #ui .pz .howcard [data-act="howclose"], html.touch #ui .pz .main [data-act="how"] { display: none; }
html.phone #ui .howcard.big { --u: calc(1.45 * var(--pu)); width: min(2050P, calc(100vw - 100P)); padding: 26U 30U 18U; transform: rotate(-0.5deg); }
html.phone #ui .howcard.big h3 { font-size: 40U; margin-bottom: 6U; }
html.phone #ui .howcard.big .goal { font-size: 22U; margin-bottom: 10U; max-width: none; }
html.phone #ui .howcard.big .two, html.phone #ui .howcard.big .turf { display: none; }   /* (the Dress Rehearsal teaches those; a phone's card is the controls) */
html.phone #ui .howcard.big .th { margin-bottom: 10U; }
html.phone #ui .howcard.big .th-l, html.phone #ui .pz .howcard .th-l { font-size: 22U; }
/* the little screen and its six lines are the two halves of ONE row; an iPhone's seventh line takes a row of its own */
html.phone #ui .howcard .th { row-gap: 6U; }
html.phone #ui .howcard .th-scr, html.phone #ui .howcard .th-l { flex: 1 1 calc(50% - 20U); min-width: 0; }
html.phone #ui .howcard .th-home { flex: 0 0 100%; font-size: 22U; }
`),k=D(`
/* ── pause: the television, bigger; its buttons in two columns; the how-to card behind a button ── */
html.phone #ui .pz .tv { --u: calc(1.38 * var(--pu)); margin: -345U 0 0 -500U; }
html.phone #ui .pz .pt { margin-top: 26U; font-size: 50U; }
html.phone #ui .pz .gp { left: 22U; top: -12U; width: 84U; height: 84U; }   /* (beside the title; the portrait inside carries the title's top margin, ui/menus.js) */
html.phone #ui .pz .stack.main { display: grid; grid-template-columns: 1fr 1fr; gap: max(12U, calc(44px - 92U)) 16U; margin-top: 22U; }   /* (rows a finger's 44 px apart at the least, as the settings') */
html.phone #ui .pz .stack.main[hidden] { display: none; }
html.phone #ui .pz .stack.main .btn, html.phone #ui .pz .main .btn[data-act="rehearsal"] { width: 350U; height: 92U; font-size: 31U; margin: 0; }
html.phone #ui .pz .main [data-act="how"] { display: flex; }
html.phone #ui .pz .tipline { left: 50U; right: 50U; bottom: 22U; }
html.phone #ui .pz > .howcard { display: none; }
html.phone #ui .pz.how-on > .howcard { display: block; z-index: 2; left: 50%; top: 50%; --u: calc(1.45 * var(--pu)); width: min(2050P, calc(100vw - 100P)); margin: 0; padding: 26U 30U 18U; transform: translate(-50%, -50%) rotate(-0.5deg); }
html.phone #ui .pz.how-on > .howcard h3 { font-size: 40U; margin-bottom: 8U; text-align: center; }
html.phone #ui .pz.how-on > .howcard .th { margin-bottom: 10U; }
html.phone #ui .pz.how-on > .howcard [data-act="howclose"] { display: flex; margin: 0 auto; }
html.phone #ui .pz.how-on .tv { visibility: hidden; }
/* the settings fill the set: the picture grows over the dials for as long as they are up */
html.phone #ui .pz.sets-on .side, html.phone #ui .pz.sets-on .pt, html.phone #ui .pz.sets-on .tipline { display: none; }
html.phone #ui .pz.sets-on .screen { width: 912U; }
html.phone #ui .pz .stack.sets { --u: calc(1.5 * var(--pu)); width: auto; align-self: stretch; margin: 44P 60P 0; gap: 8U; }
`),A=D(`
/* ── the newspaper: the page to the left, as big as the screen is tall; what teaches and what is tapped beside it ── */
html.phone #ui .np .sheet { --u: calc(1.1 * var(--pu)); left: 44P; margin-left: 0; --side: calc(100vw - 1298P - 44P - 40P - 50P - env(safe-area-inset-right, 0px)); }
html.phone #ui .np .c1 .notice { position: absolute; left: calc(100% + 40P); top: 22P; width: var(--side); margin: 0; padding: 14P 20P 16P; min-height: 0; border-width: 6P; box-shadow: 7P 8P 0 var(--ink); }
html.phone #ui .np .c1 .notice b { font-size: 36P; margin-bottom: 6P; }
html.phone #ui .np .c1 .notice span, html.phone #ui .np .c1 .notice.stay span, html.phone #ui .np .c1 .notice.synd span { font-size: 32P; line-height: 1.16; }
html.phone #ui .np .c1 .notice.motive span { font-size: 44P; }
html.phone #ui .np .c1 .notice.synd b { font-size: 44P; }
html.phone #ui .np .coupons, html.phone #ui .np .coupons.lost { left: calc(100% + 40P); right: auto; bottom: 14P; width: var(--side); height: auto; padding: 0; border-top: 0; flex-direction: column; align-items: stretch; gap: 22P; }
html.phone #ui .np .coupons::before { content: 'Tap the page to read it closer.'; font: 600 32P/1.1 var(--f-body); color: var(--white); opacity: 0.85; text-align: center; }
html.phone #ui .np .coupons .coupon, html.phone #ui .np .coupons .coupon.primary { width: 100%; height: 132P; font-size: 46P; border-width: 5P; }
html.phone #ui .np .coupons .coupon i { left: -18P; top: -18P; width: 40P; height: 40P; }
html.phone #ui .np .coupons .back { position: static; order: -1; width: auto; font-size: 32P; color: var(--white); }
html.phone #ui .np.zoom .sheet { animation: none; transform: translate(var(--px, 0px), var(--py, 0px)) rotate(-2deg) scale(2.1); transform-origin: var(--zx, 50%) var(--zy, 50%); }   /* (its smallest print, 5.3 px on a small phone, reads at 11; --px, --py: how far a thumb has dragged it) */
html.phone #ui .np.zoom .coupons, html.phone #ui .np.zoom .c1 .notice { visibility: hidden; }
/* (the close view says how the rest is read and how it is left: a tab on the bottom edge of the GLASS, not of the page) */
html.phone #ui .np.zoom::after { content: 'Drag the page to read on. Tap to go back.'; position: absolute; left: 50%; bottom: 0; transform: translateX(-50%); padding: 13P 36P calc(11P + env(safe-area-inset-bottom, 0px)); background: var(--ink); border-radius: 26P 26P 0 0;
  box-shadow: 0 0 0 5P var(--white); font: 600 32P/1.1 var(--f-body); color: var(--white); white-space: nowrap; }   /* (paper over ink: it reads on the page and on the photograph) */
html.touch #ui .coupon { min-height: 44px; }

/* ── the big map: as big as the screen lets it ── */
html.phone #ui .map-big .sheet { --u: calc(1.55 * var(--pu)); }
html.phone #ui .map-big .legend, html.phone #ui .map-big .mh em { font-size: 21U; }
html.phone #ui .map-big .lg.clue, html.phone #ui .map-big .lg.trap { font-size: 21U; }
`),j=O+k+A+`
/* ── a tablet keeps the desktop's menus; what a finger taps or drags gets a finger's 44 px ── */
html.touch:not(.phone) #ui { --tu: var(--u); }
html.touch:not(.phone) #ui .l-menu .btn { min-height: 44px; }
html.touch:not(.phone) #ui .set input[type=range] { height: 44px; }
html.touch:not(.phone) #ui .switch { min-width: 44px; min-height: 44px; }
html.touch:not(.phone) #ui .switch:not(.q3)::before { top: 5U; }
html.touch:not(.phone) #ui .switch:not(.q3)[data-v="2"]::before { top: auto; bottom: 3U; }
/* the pause television grows until its buttons are a finger tall (68U is 44 px at 0.648), clear of the card beside it
   (no more than 1.3 times, and no wider than the screen has room for); DRESS REHEARSAL is a finger tall as well, so
   the stack closes up by as much */
html.touch:not(.phone) #ui .pz .tv { --u: min(max(var(--tu), 0.648px), calc(1.3 * var(--tu)), 0.078vw); margin-left: -370U; }
html.touch:not(.phone) #ui .pz .stack.main { gap: 9U; margin-top: 20U; }
/* its settings fill the screen for as long as they are up, as on a phone: three sliders, the switches, the touch row, BACK */
html.touch:not(.phone) #ui .pz.sets-on .pt, html.touch:not(.phone) #ui .pz.sets-on .tipline { display: none; }
html.touch:not(.phone) #ui .pz .stack.sets { margin-top: 40U; gap: 10U; }
html.touch:not(.phone) #ui .pz .stack.sets .set { gap: 8U; margin-bottom: 8U; }
/* (a small tablet's set cannot grow that far: its buttons are a finger tall in a smaller set, and Grimsby's line under them steps away) */
@media (max-width: 959px) { html.touch:not(.phone) #ui .pz .tipline { display: none; } }
/* the menus' small print at reading size (11 px, as the HUD's: ui/touchhud.js): the thumb lines beside the television,
   the two words over each column of the how-to card, what Touch controls will do, the big map's legend, the title's last line */
html.touch:not(.phone) #ui .pz .howcard .th-l { font-size: max(16U, 11px); }
html.touch:not(.phone) #ui .pz .howcard .th-l li { box-sizing: border-box; padding: 0.275em 0; }   /* (a line that now takes two keeps the air a single one has) */
html.touch:not(.phone) #ui .howcard.big .oh em { font-size: max(17U, 11px); }
html.touch:not(.phone) #ui .set .sw small { font-size: max(18.300U, 11px); }
html.touch:not(.phone) #ui .map-big .legend { font-size: max(17U, 11px); }
html.touch:not(.phone) #ui .map-big .mh em { font-size: max(18U, 11px); }
html.touch:not(.phone) #ui .ttl .foot { font-size: max(16U, 11px); }
/* the newspaper is one sheet with everything on it: on a tablet it is as big as the glass has room for (half as big
   again at most), and its columns read at 11 px and over. 1240 by 975 of its units: the sheet about the middle of the
   glass, tilted, with its shadow; an iPad's status bar is kept clear above it and as much below */
@supports (height: 1dvh) { html.touch:not(.phone) #ui .np .sheet { --u: min(calc(1.5 * var(--tu)), 100vw / 1240, (100dvh - 2 * env(safe-area-inset-top, 0px)) / 975); } }

/* ── a finger has no hover: the browser's after-touch mouseover leaves the tapped button looking hovered until something
   else is tapped (and ui/menus.js, ui/paper.js do not blip for it). The looks that would stick are put back; a pressed
   button still dips, a keyboard's focus ring (an iPad in a keyboard case) still shows ── */
html.touch #ui .btn:hover:not(:focus-visible) { --bg: var(--paper); }
html.touch #ui .btn.primary:hover:not(:focus-visible) { --bg: var(--yellow); }
html.touch #ui .pz .btn.arm:hover:not(:focus-visible) { --bg: var(--orange); }
html.touch #ui .btn[disabled]:hover:not(:focus-visible) { --bg: var(--dull); }
html.touch #ui .btn:hover:not(:focus-visible):not(:active) { transform: none; }
html.touch #ui .btn:hover:not(:focus-visible)::before { animation: none; }
html.touch #ui .ttl .plank:hover:not(:focus-visible) .pb { fill: var(--wood); }
html.touch #ui .ttl .plank.in:hover:not(:focus-visible):not(.spin) { animation: none; }
html.touch #ui .ttl .plank:hover:not(:focus-visible) .tip { display: none; }
html.touch #ui .ttl .plank:hover:not(:focus-visible) span { color: var(--white); }
html.touch #ui .coupon:hover:not(:focus-visible):not(:active) { transform: none; box-shadow: none; }
html.touch #ui .coupon:hover:not(:focus-visible) { background: var(--paper); border-style: dashed; }
html.touch #ui .coupon.primary:hover:not(:focus-visible) { background: var(--yellow); }

/* ── a finger's 44 px in a browser's shorter window (a phone's Safari shows 844 x 340, Chrome before full screen
   800 x 280: 127P is 38 to 40 px there). The drawing stays the size the screen has room for; what a thumb can HIT is
   never under 44 px either way (docs/MOBILE.md 2a: a hit area may be bigger than its drawing, never smaller) ── */
html.phone #ui .l-menu .btn::after, html.phone #ui .ttl .plank::after, html.phone #ui .switch::after, html.phone #ui .coupon::after { content: ''; position: absolute; left: 50%; top: 50%; width: max(100%, 44px); height: max(100%, 44px); transform: translate(-50%, -50%); }
`,M=`#0d0822`,N=`<svg viewBox="0 0 100 60" aria-hidden="true"><path d="M14 30H86M14 30l14-12M14 30l14 12M86 30l-14-12M86 30l-14 12" fill="none" stroke="${M}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M14 30H86M14 30l14-12M14 30l14 12M86 30l-14-12M86 30l-14 12" fill="none" stroke="#fff8ea" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="30" r="13" fill="#ffe14a" stroke="${M}" stroke-width="6"/></svg>`,P=[[`SHIFT`,10.5,74,46],[`LMB`,93.5,85,40],[`E`,93.5,62,30],[`RMB`,85.5,71,28],[`B`,95.5,44,24],[`ESC`,86,9,19],[`M`,93.5,22,24],[`Q`,84.5,90.5,21],[`1`,79,90.5,21],[`2`,73.5,90.5,21]],F=[[[`W`,`SHIFT`],`Left thumb: walk. Push past the ring to run.`],[[`LOOK`],`Right thumb, anywhere on the picture: look.`],[[`LMB`,`RMB`],`BOO! in a mask, and the mask’s own move.`],[[`E`],`Use, hide, peep, lead a guest, pick up.`],[[`1`,`Q`],`A face puts that mask on. Your own takes it off.`],[[`B`,`ESC`,`M`],`The Scheme Book, pause, and the map: tap it.`]];function I(e,t){let n=`<i class="tg tg-look">${N}</i>`,r=e=>e===`LOOK`?n:t(e),a=/iPhone|iPod|iPad/.test(navigator.userAgent)||navigator.platform===`MacIntel`&&navigator.maxTouchPoints>1,o=()=>navigator.standalone===!0||!!(window.matchMedia&&window.matchMedia(`(display-mode: fullscreen), (display-mode: standalone)`).matches);function s(){return`<div class="th"><div class="th-scr"><i class="lk">${N}</i>${P.map(([e,n,r,i])=>`<span class="at" style="left:${n}%;top:${r}%;--s:${i}">${t(e)}</span>`).join(``)}</div>
      <ul class="th-l">${F.map(([e,t])=>`<li><span class="gs">${e.map(r).join(``)}</span><span>${t}</span></li>`).join(``)}</ul>
      ${a&&!o()?`<p class="th-home">Add to Home Screen for the full picture.</p>`:``}</div>`}let c=null,l=``;function u(){let e=c;if(!e)return;c=null,e.textContent=`OFF`,e.classList.remove(`arm`);let t=e.parentNode&&e.parentNode.querySelector(`span`);t&&(t.innerHTML=l,t.classList.remove(`ask`))}function d(t){if(t.dataset.touch!==`off`||!(navigator.maxTouchPoints>0))return u(),!1;if(c===t)return!1;u(),c=t,t.textContent=`SURE?`,t.classList.add(`arm`);let n=t.parentNode.querySelector(`span`);return n&&(l=n.innerHTML,n.innerHTML=`NEEDS A KEYBOARD AND MOUSE.<br>SURE? TAP AGAIN`,n.classList.add(`ask`)),e.audio.play(`ui_click`),!0}let f=null,p=null,m=null,h=0,g=0,_=-1e9;function v(e,t){h=e,g=t,p.style.setProperty(`--px`,`${e.toFixed(1)}px`),p.style.setProperty(`--py`,`${t.toFixed(1)}px`)}function y(t){let n=t.L.menu;if(n.addEventListener(`click`,e=>{c&&!e.target.closest(`[data-touch="off"]`)&&u()}),f=n.querySelector(`.pz`),f){let t=f.querySelector(`.stack.main`),n=f.querySelector(`.howcard`);t&&n&&(t.appendChild(i(`<button class="btn" data-act="how">HOW TO HAUNT</button>`)),n.appendChild(i(`<button class="btn small primary" data-act="howclose">GOT IT</button>`)),f.addEventListener(`click`,t=>{let n=t.target.closest(`[data-act]`),r=n&&n.dataset.act;r===`how`?f.classList.add(`how-on`):r===`howclose`&&(f.classList.remove(`how-on`),e.audio.play(`ui_back`))}))}if(p=n.querySelector(`.np`),p&&p.addEventListener(`click`,e=>{if(!document.documentElement.classList.contains(`phone`)||e.target.closest(`[data-act]`))return;let t=p.querySelector(`.sheet`);if(p.classList.contains(`zoom`)){performance.now()-_>400&&p.classList.remove(`zoom`);return}if(!t||!e.target.closest(`.sheet`)||e.target.closest(`.notice`))return;let n=t.getBoundingClientRect();p.style.setProperty(`--zx`,`${Math.max(0,Math.min(100,(e.clientX-n.left)/n.width*100)).toFixed(1)}%`),p.style.setProperty(`--zy`,`${Math.max(0,Math.min(100,(e.clientY-n.top)/n.height*100)).toFixed(1)}%`),v(0,0),p.classList.add(`zoom`)}),p){p.addEventListener(`touchstart`,e=>{let t=p.querySelector(`.sheet`);if(!p.classList.contains(`zoom`)||!t||e.touches.length!==1){m=null;return}let n=e.touches[0],r=t.getBoundingClientRect(),i=getComputedStyle(p,`::after`),a=parseFloat(i.height)+parseFloat(i.paddingTop)+parseFloat(i.paddingBottom)||0;m={id:n.identifier,x:n.clientX,y:n.clientY,px:h,py:g,moved:!1,x0:Math.min(0,innerWidth-12-(r.right-h)),x1:Math.max(0,12-(r.left-h)),y0:Math.min(0,innerHeight-12-a-(r.bottom-g)),y1:Math.max(0,12-(r.top-g))}},{passive:!0}),p.addEventListener(`touchmove`,e=>{if(!m)return;let t=null;for(let n of e.touches)n.identifier===m.id&&(t=n);if(!t)return;let n=t.clientX-m.x,r=t.clientY-m.y;!m.moved&&Math.hypot(n,r)<10||(m.moved=!0,v(Math.max(m.x0,Math.min(m.x1,m.px+n)),Math.max(m.y0,Math.min(m.y1,m.py+r))))},{passive:!0});let e=()=>{m&&m.moved&&(_=performance.now()),m=null};p.addEventListener(`touchend`,e),p.addEventListener(`touchcancel`,e)}}function b(){f&&f.hidden&&f.classList.contains(`how-on`)&&f.classList.remove(`how-on`),p&&p.hidden&&p.classList.contains(`zoom`)&&p.classList.remove(`zoom`)}return{how:s,ready:y,frame:b,askOff:d}}function L(e){let t=y(e);a(t),d(v+x+S+b+T+E+C+j);let n=I(e,t),r=null,c=null,l=null,u=null,p=null,m=null,h=null,g=null,_=null,w=null,D=null,O=null,k=null,A=null,M={alarmed:!1,roB:-1,tipB:-1,acc:9,rect:[0,0,0,0],money:null,paidT:0,paid:!1,plq:``,plqT:0,rest:!1,bookUp:!1,placing:!1,capB:-1,bookR:-1,mapW:-1,tipKey:``,tipDirty:!0,liveT:0,slit:!1,open:!1,more:!1,tipHTML:``,tipR:0,tipCtl:!1,useKey:``,aimKey:``,nearT:0,nearText:``,hr:-1,verOn:!1,runT:0,runKey:``,ran:0},N=()=>!!(e.touchUI.page&&e.touchUI.page.phone),P=document.createRange();function F(e,t){for(let n of[r.S.root,h])n&&(t?n.style.setProperty(e,`${t}px`):n.style.removeProperty(e))}function L(){if(M.tipDirty=!1,!N()||c.hidden){c.style.removeProperty(`--tip-w`),(M.open||M.more)&&R(!1,!1),M.tipHTML=``;return}if(!u.offsetWidth){M.tipDirty=!0;return}let t=u.lastElementChild,n=l.innerHTML;n!==M.tipHTML&&(M.tipHTML=n,M.open&&R(!1)),u.classList.toggle(`open`,M.open),t.innerHTML=n,P.selectNodeContents(t);let r=P.getClientRects(),i=1/0,a=-1/0;for(let e=0;e<r.length;e++)r[e].width<.5||(i=Math.min(i,r[e].left),a=Math.max(a,r[e].right));a>i?c.style.setProperty(`--tip-w`,`${Math.ceil(a-i+u.offsetWidth-t.offsetWidth)+2}px`):c.style.removeProperty(`--tip-w`),R(M.open,!M.open&&t.scrollHeight>t.clientHeight+2);let o=0;if(M.open){let t=window.innerWidth,n=c.offsetTop+u.offsetHeight+2;for(let r of e.touchUI.zones())r.drawn&&r.y<n&&r.y+r.h>c.offsetTop&&r.x+r.w>t-u.offsetWidth-12&&(o=Math.max(o,Math.round(t-r.x+6)))}o!==M.tipR&&(M.tipR=o,o?c.style.setProperty(`--tip-r`,`${o}px`):c.style.removeProperty(`--tip-r`))}function R(e,t=M.more){e!==M.open&&(M.open=e,c.classList.toggle(`open`,e),M.tipDirty=!0),t!==M.more&&(M.more=t,c.classList.toggle(`more`,t))}function z(){let t=e.chars&&e.chars.bubbles,n=e.touchUI.layout&&e.touchUI.layout();if(!t||typeof t.thumbs!=`function`||!n||!n.w)return;let r=e=>e/n.w*2-1,i=e=>1-e/n.h*2;t.thumbs(r(n.l+160*n.k),i(n.b-180*n.k),r(n.abil.x-34*n.k),i(n.book.y-30*n.k))}function B(){let e=M.bookUp&&!N()?document.querySelector(`#sb .sb-book`):null,t=e?document.querySelector(`#ui .hud-map`):null,n=t?t.getBoundingClientRect():null,r=e&&!c.hidden&&c.offsetWidth>1?c.offsetLeft:1/0,i=e&&e.offsetWidth>1?Math.round(e.offsetLeft+e.offsetWidth):0,a=i&&n&&n.width>1?Math.round(window.innerWidth-Math.min(n.left,r)):0;i!==M.bookR&&(M.bookR=i,F(`--book-r`,i)),a!==M.mapW&&(M.mapW=a,F(`--map-w`,a))}let V=()=>N()&&!!g&&!g.hidden&&g.classList.contains(`c-top`);function H(){if(!r)return!1;let t=e.player,n=r.S,i=e.watch;return(t.hiding||t.peeping||N()&&(i&&(i.teens>0||i.count>0&&t.mask)||e.run&&e.run.chasing>0||n.trouble>0||n.panelUp()||V()))&&(M.liveT=n.now+1.5),n.now<M.liveT}let U=e=>{let t=e&&e.offsetWidth>1?e.getBoundingClientRect():null;return t&&t.width>1?t:null};function W(t,n={}){if(!r||!N())return!1;let i=e.touchUI.zones(),a=i.filter(e=>e.name.startsWith(`rack-`));if(!a.length)return!1;(t!==M.nearText||D.hidden)&&(M.nearText=t,D.innerHTML=`<div class="toast k-${n.kind||`warn`}"><i class="ic">${o(n.icon||`warn`)}</i><span>${f(t)}</span></div>`,D.hidden=!1),s(D.firstChild,`squash`),M.nearT=r.S.now+(n.dur||2.2),window.innerWidth;let c=D.offsetWidth,l=D.offsetHeight,u=1/0,d=-1/0,p=1/0;for(let e of a)u=Math.min(u,e.x),d=Math.max(d,e.x+e.w),p=Math.min(p,e.y);let m=p-4-l,h=Math.max(8,d-c);for(let e of i)e.drawn&&!e.name.startsWith(`rack-`)&&e.x>u&&e.y<m+l&&e.y+e.h>m&&e.x<h+c&&(h=Math.max(8,e.x-6-c));for(let e of[`.of-peek`,`.of-badge`]){let t=U(r.S.root.querySelector(e));t&&t.left<h+c&&t.right>h&&t.top<m+l&&t.bottom>m&&(m=t.top-5-l)}let g=U(r.S.root.querySelector(`.of-set`));return r.L.hud.classList.toggle(`near-up`,!!g&&g.left<h+c&&g.right>h&&g.top<m+l&&g.bottom>m),D.style.left=`${Math.round(h)}px`,D.style.top=`${Math.round(m)}px`,!0}function G(t){let n=e.save.tips||(e.save.tips={}),i=e.touchUI.stick,a=!n.touchRun&&N()&&!t.root.classList.contains(`book-up`)&&!!e.run&&e.run.chasing>0&&!e.player.hiding&&!e.player.peeping&&!r.L.pop.hidden;if(a&&!M.runT&&(M.runT=t.now,M.ran=0,O.hidden=!1),!M.runT)return;i&&i.run&&!M.ran&&(M.ran=t.now);let o=M.ran&&t.now-M.ran>1||t.now-M.runT>8;if(!a||o){o&&(n.touchRun=1,e.saveGame()),M.runT=0,M.runKey=``,O.hidden=!0;return}let s=e.touchUI.layout(),c=O.offsetHeight||16,l=i&&i.on,u=Math.round(Math.max(s.l,l?i.ox-60:s.l+10)),d=Math.round(Math.max(M.roB+10,(l?i.oy-96*s.k:s.b-150*s.k)-c)),f=`${u},${d}`;f!==M.runKey&&(M.runKey=f,O.style.left=`${u}px`,O.style.top=`${d}px`)}return{how:n.how,inHand:()=>M.placing&&N(),alive:H,near:W,nearDrop(e){D&&!D.hidden&&M.nearText.includes(e)&&(D.hidden=!0,M.nearT=0,r.L.hud.classList.remove(`near-up`))},one:()=>N(),capUp:V,pagesUp:()=>M.bookUp&&N(),verdict(e,t,n){if(!N())return e;let i=t===`good`?e:Math.min(e,Math.max(2.4,String(n||``).split(` `).length*.16));return r.msg.holdToasts(i),i},askOff:n.askOff,ready(e){r=e,e.touch=this,c=e.msg.tipEl,l=c.querySelector(`.b`),p=e.S.root.querySelector(`.of-badge`),m=p&&p.querySelector(`.w3`),u=c.cloneNode(!0),u.hidden=!1,u.classList.add(`sizer`),u.setAttribute(`aria-hidden`,`true`),c.parentNode.appendChild(u),_=e.L.pop.querySelector(`.msg-prompt`),k=e.S.root.querySelector(`.ro-head`),A=e.S.root.querySelector(`.reh-verdict`),w=i(`<div class="msg-aim" hidden></div>`),D=i(`<div class="msg-near" hidden></div>`),O=i(`<div class="msg-run" hidden>${f(`[SHIFT] Push past the ring to run`)}</div>`),e.L.pop.appendChild(w),e.L.pop.appendChild(D),e.L.pop.appendChild(O),new MutationObserver(()=>{M.tipDirty=!0}).observe(c,{childList:!0,characterData:!0,subtree:!0,attributes:!0,attributeFilter:[`hidden`]}),n.ready(e)},frame(){let{S:t,L:i,msg:a}=r,o=!!t.alarm;o!==M.alarmed&&(M.alarmed=o,i.hud.classList.toggle(`alarmed`,o));let s=e.run?Math.round(e.run.money):null;s!==M.money&&(M.money!==null&&s!==null&&(M.paidT=t.now+4),M.money=s);let l=t.now<M.paidT;l!==M.paid&&(M.paid=l,i.hud.classList.toggle(`paid`,l)),!h&&(h=document.getElementById(`cine`))&&(g=h.querySelector(`.c-cap`));let u=!!(e.build&&e.build.state.sheet);u!==M.bookUp&&(M.bookUp=u,t.root.classList.toggle(`book-up`,u),h&&h.classList.toggle(`book-up`,u),M.acc=30);let d=!u&&!!e.items.open;d!==M.placing&&(M.placing=d,t.root.classList.toggle(`placing`,d));let f=N()&&g&&!g.hidden&&g.classList.contains(`c-top`)?Math.round(g.offsetTop+g.offsetHeight):0;if(f!==M.capB&&(M.capB=f,F(`--cap-b`,f)),p){let e=p.dataset.o+(m.classList.contains(`sig`)?`!`:``);e!==M.plq&&(M.plq=e,M.plqT=t.now+6);let n=(e===`caretaker`||e===`monster`)&&t.now>=M.plqT;n!==M.rest&&(M.rest=n,p.classList.toggle(`rest`,n))}let v=t.rosterBox?Math.round(t.rosterBox.b):0;v!==M.roB&&(M.roB=v,v?t.root.style.setProperty(`--ro-b`,`${v}px`):t.root.style.removeProperty(`--ro-b`));let y=`${M.bookUp}${M.placing}${window.innerWidth}x${window.innerHeight}`;y!==M.tipKey&&(M.tipKey=y,M.tipDirty=!0),M.tipDirty&&L();let b=N()&&c&&!c.hidden&&!M.placing?Math.round(c.offsetTop+c.offsetHeight):0;if(b!==M.tipB&&(M.tipB=b,b?t.root.style.setProperty(`--tip-b`,`${b}px`):t.root.style.removeProperty(`--tip-b`)),b>0&&!i.pop.hidden){let t=e.chars&&e.chars.bubbles;if(t&&typeof t.keepOut==`function`){let e=window.innerWidth,n=window.innerHeight,r=c.offsetLeft,i=M.rect;i[0]=r/e*2-1.01,i[2]=(r+c.offsetWidth)/e*2-.99,i[1]=.99-b/n*2,i[3]=1.01-c.offsetTop/n*2,t.keepOut(i,a.toastRect())}}let x=e.player,S=N(),C=window.innerWidth,T=window.innerHeight;H(),!M.tipCtl&&e.touchUI.on&&typeof e.touchUI.add==`function`&&(M.tipCtl=!0,e.touchUI.add({name:`tip`,over:()=>N()&&(M.more||M.open)&&!c.hidden&&!c.classList.contains(`out`)&&c.offsetWidth>1?c:null,show:e=>e.live,down(){return R(!M.open),!0}}));let E=!!(x.hiding||x.peeping);E!==M.slit&&(M.slit=E,i.hud.classList.toggle(`slit`,E),i.pop.classList.toggle(`slit`,E));let O=S&&!!A&&!A.hidden;if(O!==M.verOn&&(M.verOn=O,i.hud.classList.toggle(`verdict`,O)),S&&!_.hidden&&!i.pop.hidden&&e.touchUI.on){let n=e.touchUI.layout(),r=e.touchUI.get(`use`),i=!!r&&r.on,a=i?r.x-(r.s||r.w)/2:n.use.x-30*n.k,o=i?r.y:n.use.y,s=o+9;for(let t of e.touchUI.zones())t.drawn&&t.name!==`use`&&t.x+t.w>a-C*.34&&t.x<a&&t.y<s&&t.y+t.h>o-34&&(s=Math.min(s,t.y-3));let c=`${Math.round(C-a+7)},${Math.round(T-s)}`;if(c!==M.useKey){M.useKey=c;let[e,n]=c.split(`,`);t.root.style.setProperty(`--use-r`,`${e}px`),t.root.style.setProperty(`--use-b`,`${n}px`)}}let j=S&&E&&x.peeping&&typeof x.leapTarget==`function`?x.leapTarget():null,P=j&&j.npc?e.touchUI.get(`boo`):null,I=P&&P.on?`${String(j.npc.name||`them`).toUpperCase()}|${Math.round(Math.min(P.x,C-47))}|${Math.round(P.y-P.s/2+3)}`:``;if(I!==M.aimKey&&(M.aimKey=I,w.hidden=!I,I)){let e=I.split(`|`);w.textContent=e[0],w.style.left=`${e[1]}px`,w.style.top=`${e[2]}px`}if(M.nearT&&(t.now>M.nearT||!S)&&(M.nearT=0,D.hidden=!0,i.hud.classList.remove(`near-up`)),G(t),M.acc+=1,M.acc>=30){M.acc=0,z(),B();let e=S?U(k):null,n=e?Math.round(e.right):0;n!==M.hr&&(M.hr=n,n?t.root.style.setProperty(`--ro-hr`,`${n}px`):t.root.style.removeProperty(`--ro-hr`))}n.frame()}}}export{L as install};