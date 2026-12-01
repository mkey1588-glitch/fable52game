/* Charts of the Bayesian model (version 4.1 of that model): verdict bars, what each observation contributes, the conventions, camps, levers, scan,
   the "Your answer" panel, the count, future observations. Needs d3 v7 and window.FERMI.
   Every chart is drawn at the width of its container, so a phone gets a phone layout (row labels above their bars). */
(function () {
  /* the stylesheet leaves out, for a reader without scripts, the parts that only a script can fill (its html:not(.js) rules). The page marks
     itself in its head; it is marked here as well, so that a page without that line never hides them from a reader with scripts */
  document.documentElement.classList.add("js");
  const F = window.FERMI, M = F.model, CL = M.classes;
  const SHORT = {
    empty_universe: "No one else in the visible universe", rare: "No one else in the Milky Way", en_route: "Spreading, but not here yet",
    stuck: "They never left home", unnoticed: "Here, but hard to spot", hidden: "Here, and hiding", excluded: "Here, and obvious",
  };
  const VAR = { empty_universe: "--c-empty", rare: "--c-rare", en_route: "--c-route", stuck: "--c-stuck", unnoticed: "--c-unnot", hidden: "--c-hidden", excluded: "--c-excl" };
  const col = c => `var(${VAR[c]})`;
  const SCHOOL = { site: "Our existence proves nothing", ssa_all: "We’re an average civilization", ssa_obs: "You’re an average person", sia: "We exist, so life is common" };
  const SCHOOL5 = { site: "Our existence proves nothing", ssa_now: "We’re an average civilization (among civilizations so far)", ssa_all: "We’re an average civilization (among all civilizations, past and future)", ssa_obs: "You’re an average person (most people would live in civilizations that spread)", sia: "We exist, so life is common" };
  const pct = v => (v < 0.005 ? "<1%" : v > 0.995 ? ">99%" : Math.round(v * 100) + "%");
  /* the self-indication column rests on far fewer effective samples, so it is printed to the nearest 5% */
  const pctS = (v, school) => (school !== "sia" ? pct(v) : v < 0.005 ? "<1%" : v > 0.995 ? ">99%" : "≈" + Math.max(Math.round(v * 20) * 5, 1) + "%");
  /* in a sentence or a description the signs are written out as words: "about 70%", "under 1%", "over 99%" */
  const spoken = s => String(s).replace("≈", "about ").replace("<", "under ").replace(">", "over ");
  /* an explanation's full name: the one the evidence rules out says so wherever it is named */
  const fullName = c => SHORT[c] + (c === "excluded" ? " (ruled out)" : "");
  const tip = d3.select("body").append("div").attr("class", "tip").attr("hidden", true);
  /* the tooltip sits below and right of the pointer, is kept inside the window, and flips above the pointer near the bottom edge.
     A keyboard focus event has no pointer position, so the tooltip is then placed under the focused element. A tap on a phone
     places it under the thing that was tapped (or above it near the bottom edge), so that it does not cover the row it describes;
     a tapped name has its bar on the line below it, and the tooltip clears that too. */
  function showTip(ev, html) {
    tip.attr("hidden", null).html(html).style("left", "0px").style("top", "0px");   // measured at the corner, where its width is not squeezed
    const n = tip.node(), tw = n.offsetWidth || 260, th = n.offsetHeight || 40, vw = window.innerWidth, vh = window.innerHeight;
    let px = ev.clientX, top;
    if (px == null) { const r = ev.target.getBoundingClientRect(); px = r.left - 14; top = r.bottom + 6; if (top + th > vh - 8) top = r.top - th - 6; }
    else if (ev.type === "click" && vw < 620 && ev.target.getBoundingClientRect().height <= 160) { const r = ev.target.getBoundingClientRect(); top = (ev.target.tagName === "text" ? r.bottom + 26 : r.bottom + 6); if (top + th > vh - 8) top = r.top - th - 6; px = -6; }
    else { top = ev.clientY + 14; if (top + th > vh - 8) top = ev.clientY - th - 12; }
    tip.style("left", Math.max(8, Math.min(px + 14, vw - tw - 8)) + "px").style("top", Math.max(8, Math.min(top, vh - th - 8)) + "px");
  }
  /* a chart may ring the mark its tooltip belongs to (class "pick"); the ring goes when the tooltip goes */
  function hideTip() { tip.attr("hidden", true); d3.selectAll("svg .pick").attr("display", "none"); }
  /* the same tooltip from the keyboard: Tab to the element to show it, Tab away or press Escape to hide it */
  let mute = false;   // set while the keyboard's place is put back after a redraw: that focus opens no tooltip
  const tipFocus = (sel, html) => sel.attr("tabindex", 0).on("focus", (ev, d) => { if (mute) return; tapY = null; showTip(ev, html(d)); }).on("blur", hideTip).on("keydown", ev => { if (ev.key === "Escape") hideTip(); });
  /* hover on a desktop, tap on a phone. A tapped tooltip has no timer: it stays until the reader taps elsewhere or scrolls on */
  let tapped = 0;   // a touch browser can send mouseleave straight after the tap; ignore it so the tooltip stays open
  const tipOn = (sel, html) => sel.on("mousemove", (ev, d) => showTip(ev, html(d))).on("mouseleave", () => { if (Date.now() - tapped > 500) hideTip(); })
    .on("click", (ev, d) => { tapped = Date.now(); tapY = window.scrollY; showTip(ev, html(d)); });
  /* a tooltip opened by a tap closes when the reader scrolls on or taps anywhere else, instead of floating over the next chart */
  let tapY = null;
  window.addEventListener("scroll", () => { if (tapY !== null && Math.abs(window.scrollY - tapY) > 40) { tapY = null; hideTip(); } }, { passive: true });
  document.addEventListener("click", () => { if (tapY !== null && Date.now() - tapped > 50) { tapY = null; hideTip(); } });
  document.addEventListener("keydown", ev => { if (ev.key === "Escape") hideTip(); });
  /* the three answers are a true partition of the seven explanations */
  const famP = p => ({ alone: p.empty_universe + p.rare, stuck: p.stuck, spread: p.en_route + p.unnoticed + p.hidden + p.excluded });
  const fam = q => famP(q.posterior);
  const FAM = [["alone", "We’re alone", "var(--c-rare)"], ["stuck", "They never left home", "var(--c-stuck)"], ["spread", "They spread out", "var(--c-unnot)"]];
  /* a row is [key in M.camps, name, tooltip, way of counting]. The way of counting is "Earth as a given" (site) unless a fourth
     entry names another; a row that uses another says so in its name. Names stay at 50 characters or fewer (a phone cuts longer ones). */
  const HART = "Hart, crossed: easy and obvious", HANSON = "Expansionist, Carter steps, long-lived planets";
  const campPct = (k, f) => (M.camps[k] ? pct(f(M.camps[k])) : "");
  const CAMP_ROWS = [
    ["Life and evolution", null],
    ["Base (modeller's judgement)", "My own assumptions", "I start with a 20% chance that life starts easily and a 15% chance of a barrier that stops every civilization from spreading, including us. I allow 0 to 4 evolutionary leaps that might be very unlikely (“hard steps”)."],
    ["Life starts easily (chemistry optimist)", "Life starts easily: 60% sure", "This row assumes a 60% chance that life starts on most habitable planets. I assume 20%."],
    ["Life starts easily, 90% sure", "Life starts easily: 90% sure", "This row assumes a 90% chance that life starts on most habitable planets."],
    ["Gradual evolution, no hard steps (Mills et al. 2025)", "Evolution waits for the environment: no hard steps", "This row is based on Mills and colleagues (2025), who propose that each major step in evolution came “on time”, soon after the environment first allowed it, and that none was unlikely. The row gives that view a 60% chance. With the other 40%, it allows one or two unlikely steps. I added two things: a 60% chance that life starts easily, and the assumption that planets usually stay habitable."],
    ["Biology optimist", "Life starts easily and no later step is unlikely", "This row assumes a 90% chance that life starts easily and a 70% chance that no later step is unlikely. It is also generous about how many planets are habitable and stay habitable."],
    ["Carter / Snyder-Beattie hard steps", "Three to six hard steps", "This row is based on Carter’s hard-steps argument in its later form, from Carter (2008) and Snyder-Beattie and colleagues (2021). It assumes three to six hard steps (very unlikely evolutionary leaps), and that life itself is probably hard to start."],
    ["Rare Earth", "Habitable planets are rare", "In this row, habitable places are up to a thousand times rarer than I assume, and climates that stay stable over the long run are up to ten times rarer. Ward and Brownlee (2000) argue this as one half of their Rare Earth case. They also hold that microbial life is common. The row does not assume that. It keeps my 20% chance that life starts easily."],
    ["Origin of life no rarer than once per observable universe", "Life starts at least once per visible universe", "This row limits how unlikely the origin of life can be. My starting range runs on to lower rates than this row allows. The row cuts the range off 22 powers of ten down (a 1 followed by 22 zeros). That floor is the lowest rate Spiegel and Turner (2012) considered, about one origin of life per visible universe. The assumed chance that life starts easily becomes 28%."],
    ["Early life credited at 9 to 1", "Life’s early start: 9 to 1 for an easy origin", `In my model, life’s early start on Earth counts as about ${M.early_factor ? M.early_factor.alone.toFixed(1) : "2.4"} to 1 in favor of an easy origin of life. This row uses 9 to 1 instead, a figure from my timing study (the working paper behind the first two charts in the section “What Earth’s history can and can’t tell us”).`],
    ["Spreading between the stars", null],
    ["Expansion is easy (it only takes one)", "Spreading is easy: it only takes one civilization", "This row assumes a 2% chance of a barrier that stops every civilization from spreading. At least one civilization in 10,000 keeps spreading from star to star."],
    ["Expansion sceptic", "Spreading is doubtful: 40% chance it is impossible", "This row assumes a 40% chance that no civilization can keep spreading between the stars. Where spreading is possible, it is rare."],
    ["Classic SETI: life common, expansion doubtful", "Classic SETI: life common, spreading doubtful", "This row combines the assumptions of two other rows: “Evolution waits for the environment: no hard steps” and “Spreading is doubtful: 40% chance it is impossible”. SETI is the search for extraterrestrial intelligence."],
    ["Expansionist (fast, intergalactic)", "Aliens spread fast, even between galaxies", "This row takes what Hanson and colleagues (2021) assume about spreading: it is easy and fast (more than a tenth of the speed of light), and it crosses between galaxies. It uses only those assumptions. Their argument from how early we showed up is in the next row."],
    [HANSON, "Hanson’s full case (we’re an average civilization)", `This row is the whole argument of Hanson and colleagues (2021). It combines the assumptions of the row above and of “Three to six hard steps”, and adds planets that stay habitable as long as their stars. It takes the “we’re an average civilization” view, counting all civilizations past and future, so our early arrival counts as evidence of civilizations that spread. The model then gives a ${campPct(HANSON, c => c.schools.ssa_all.hold1)} chance that such civilizations already hold at least 1% of the universe. The authors’ own estimate is that they hold 40 to 50% of it.`, "ssa_all"],
    ["Would we notice them?", null],
    ["Settlement would be obvious (Hart)", "Settlement would be obvious", "This row gives almost no chance that settlers are hard to spot (here, but leaving little that we would notice) or hiding, so most settlers would be obvious. Hart (1975) took this as one of his two premises. The next row adds the other."],
    [HART, "Hart (1975): spreading easy, settlement obvious", `This row is based on Hart (1975), who argued that settling the Milky Way is possible and quick, and that settlers would be here for us to see. It combines the assumptions of “Spreading is easy: it only takes one civilization” and “Settlement would be obvious”, and gives a ${campPct(HART, c => c.schools.site.alone)} chance that no other civilization has ever arisen in the Milky Way. (The chance that we’re alone is lower, because it also rules out settlers from another galaxy.)`],
    ["Low-footprint settlement likely", "Settlers would probably be hard to spot", "This row assumes a 30% chance that every workable way of spreading leaves little trace."],
    ["Zoo sympathiser", "A 20% chance that everyone hides", "The “zoo hypothesis” of Ball (1973) is that every civilization agrees to stay out of our sight. This row gives it a 20% chance instead of my 3%."],
  ].filter(r => r[1] === null || M.camps[r[0]]);
  /* A chart that is one image to a screen reader (role="img") keeps its description and hides its drawing; otherwise the browser offers every
     bar, dot and tick label as an item with no name. A chart whose rows or blocks take the keyboard (role="group") keeps those, each with
     its own description, and hides the rest of its drawing: axis lines, and tick labels that would be read out with nothing around them.
     Called after every drawing; only what is new is touched. */
  const hush = () => {
    document.querySelectorAll("svg[role=img] > :not([aria-hidden])").forEach(n => n.setAttribute("aria-hidden", "true"));
    document.querySelectorAll("svg[role=group] > :not([aria-hidden])").forEach(n => { if (!n.hasAttribute("tabindex") && !n.querySelector("[tabindex]")) n.setAttribute("aria-hidden", "true"); });
  };
  /* A redraw builds the sliders, the buttons and the chart rows again, and the keyboard's place would go with them. The place is noted before
     a chart is drawn (by id, or by position among the things that take focus inside the nearest element with an id) and put back after it. */
  const FOCUSABLE = "a[href], button, input, summary, [tabindex]";
  const focusKey = () => {
    const a = document.activeElement; if (!a || a === document.body) return null;
    if (a.id) return { id: a.id };
    const host = a.parentElement && a.parentElement.closest("[id]");
    return host ? { id: host.id, i: Array.from(host.querySelectorAll(FOCUSABLE)).indexOf(a) } : null;
  };
  const refocus = k => {
    if (!k || (document.activeElement && document.activeElement !== document.body)) return;
    const host = document.getElementById(k.id), el = host && (k.i == null ? host : host.querySelectorAll(FOCUSABLE)[k.i]);
    if (el) { mute = true; try { el.focus({ preventScroll: true }); } finally { mute = false; } }
  };
  const drawn = fn => { const k = focusKey(); try { fn(); } catch (e) { console.error(fn.name, e); } hush(); refocus(k); };
  /* The charts are drawn in turns: the first few at once, then the rest a turn at a time with the browser given a turn between, so that the page
     can paint, scroll and answer a touch while they are built (drawn in one go they hold a mid-range phone for two to four seconds). A turn
     draws charts until about 30 ms have gone: one chart on a slow phone, a few on a fast machine. paced(fns, first) returns the function that
     draws them. Called again while a round is under way (late fonts, a new window width), it drops that round and starts a new one, in which
     the charts the dropped round had not reached come first; called with true, it draws everything at once. */
  function paced(fns, first = 0) {
    let round = 0, left = [];
    return atOnce => {
      const r = ++round, late = left.filter(fn => fns.indexOf(fn) >= first);
      const q = left = fns.slice(0, first).concat(late, fns.slice(first).filter(fn => !late.includes(fn)));
      q.splice(0, atOnce ? q.length : first).forEach(drawn);
      const next = () => {
        if (r !== round || !q.length) return;
        const t = performance.now();
        do drawn(q.shift()); while (q.length && performance.now() - t < 30);
        if (q.length) setTimeout(next, 0);
      };
      if (q.length) setTimeout(next, 0);
    };
  }
  /* A visit that the browser is about to scroll (a link to a place in the page, a reload, the Back button) is drawn in one go:
     the place would shift while the charts above it arrived, and the Back button puts the slider thumbs back only on sliders that are there. */
  const NAV = performance.getEntriesByType ? performance.getEntriesByType("navigation")[0] : null;
  const DIRECT = !!location.hash || !NAV || NAV.type !== "navigate";
  /* one Tab stop for a set of marks: the Tab key stops at the first, and the arrow keys (or Home and End) move between them */
  function rove(nodes) {
    nodes.forEach((n, i) => {
      n.setAttribute("tabindex", i ? -1 : 0);
      n.addEventListener("keydown", ev => {
        const j = ev.key === "ArrowRight" || ev.key === "ArrowDown" ? i + 1 : ev.key === "ArrowLeft" || ev.key === "ArrowUp" ? i - 1 : ev.key === "Home" ? 0 : ev.key === "End" ? nodes.length - 1 : i;
        if (j === i || j < 0 || j >= nodes.length) return;
        ev.preventDefault(); n.setAttribute("tabindex", -1); nodes[j].setAttribute("tabindex", 0); nodes[j].focus();
      });
    });
  }
  window.FERMI_UI = { SHORT, col, pct, pctS, showTip, hideTip, tipOn, tipFocus, SCHOOL, fam, famP, FAM, CAMP_ROWS, hush, paced, DIRECT, rove };

  const cw = sel => { const n = document.querySelector(sel); return Math.max(300, Math.min(1040, (n && n.clientWidth) || 1040)); };
  const mk = (sel, W, H, aria) => d3.select(sel).html("").append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", aria);
  /* the width of a string set in a chart text class, measured in the page (the svg is already there); an estimate if the browser will not measure */
  function tw(svg, str, cls) { const t = svg.append("text").attr("class", cls || null).attr("opacity", 0).text(str); let w = 0; try { w = t.node().getComputedTextLength(); } catch (e) { w = 0; } t.remove(); return w || String(str).length * 7; }
  /* break a label into lines that fit a width, measured in the class it will be set in */
  function lines(svg, str, width, cls = "lab") {
    const out = []; let cur = "";
    String(str).split(" ").forEach(w => { const nxt = (cur + " " + w).trim(); if (cur && tw(svg, nxt, cls) > width) { out.push(cur); cur = w; } else cur = nxt; });
    if (cur) out.push(cur); return out;
  }
  /* the same, with the lines evened out: the narrowest width that still gives the same number of lines, so that no line ends in a lone word */
  function even(svg, str, width, cls = "lab") {
    const first = lines(svg, str, width, cls); if (first.length < 2) return first;
    let lo = width / first.length, hi = width, best = first;
    for (let i = 0; i < 7; i++) { const mid = (lo + hi) / 2, ls = lines(svg, str, mid, cls); if (ls.length <= first.length && ls.every(l => tw(svg, l, cls) <= mid)) { best = ls; hi = mid; } else lo = mid; }
    return best;
  }
  /* a label of one or more lines (str may be lines already broken); returns the number of lines */
  function label(svg, str, x, y, width, cls = "lab", anchor = "start", lh = 16) {
    const ls = Array.isArray(str) ? str : lines(svg, str, width, cls), t = svg.append("text").attr("x", x).attr("y", y).attr("text-anchor", anchor).attr("class", cls);
    ls.forEach((l, i) => t.append("tspan").attr("x", x).attr("dy", i ? lh : 0).text(l));
    return ls.length;
  }
  /* the widest of several labels, each measured in its own class: the width of a label column */
  const widest = (svg, items) => Math.ceil(d3.max(items, ([str, cls]) => tw(svg, str, cls)) || 0);
  /* an outline in the colour of the ground, so a label stays readable where a line or a dot passes behind it */
  const halo = t => t.attr("stroke", "var(--panel)").attr("stroke-width", 3.5).attr("stroke-linejoin", "round").style("paint-order", "stroke");
  /* the ink that reads on each explanation's fill; it flips between the light and dark themes, so it is a variable too */
  const onCol = c => `var(${VAR[c].replace("--c-", "--on-")})`;

  /* the explanation the evidence rules out is never a solid: 2 px lines at 45 degrees, 6 px apart, over a tint of the same red.
     The swatch in a key is the same hatch: rising to the right, with the same period */
  const HATCH_CSS = "repeating-linear-gradient(-45deg, var(--c-excl) 0 2px, var(--c-excl-tint) 2px 6px)";
  const swatch = c => (c === "excluded" ? HATCH_CSS : col(c));
  window.FERMI_UI.swatch = swatch;
  function hatch(svg, id) {
    const p = svg.append("defs").append("pattern").attr("id", id).attr("width", 6).attr("height", 6).attr("patternUnits", "userSpaceOnUse").attr("patternTransform", "rotate(45)");
    p.append("rect").attr("width", 6).attr("height", 6).attr("fill", "var(--c-excl-tint)");
    p.append("line").attr("x1", 1).attr("y1", 0).attr("x2", 1).attr("y2", 6).attr("stroke", "var(--c-excl)").attr("stroke-width", 2);
  }

  /* ---------- stacked verdict bar: rows = [{label, values: {class: p}, note, approx}] ----------
     On a wide enough chart every large segment is named directly above its bar, on one or two lines no wider than the segment
     (opts.direct "all": in every row; "first": only in the first row where the explanation is that large). The key then holds
     only the slivers that were never named. On a phone the bars carry their numbers and the full key follows them.
     A name that needs two lines inside its own segment is set on one where it can run over the unnamed slivers that follow it.
     With "all", a segment too narrow for its own name is still named where the name fits, on two lines, over it and those slivers
     (the amber block of the header's upper bar, which would otherwise have to be read from the bar below).
     opts.states lists the other sets of rows the same chart can show; they are laid out too, so that the height of the chart and
     the contents of the key do not change with the state. opts.lines keeps room for that many lines of names whatever is drawn.
     opts.bare leaves the row labels out of the drawing (they stay in the chart's description) where the figure's title already says them.
     opts.bh sets the height of the bars, and opts.nonum leaves the numbers off them (a thin bar for comparison).
     The blocks can be reached from the keyboard: the Tab key stops once on each chart, at its first block, and the arrow keys (or Home
     and End) move from block to block, each showing the same tooltip as the pointer. Each block carries its own name and share for a
     screen reader. opts.focus false leaves all of that out, and the drawing is then one image with one description.
     Returns the explanations that belong in the key. */
  function verdictBar(sel, rows, opts = {}) {
    const root = d3.select(sel); root.selectAll("*").remove();
    const W = cw(sel), narrow = W < 620, bh = opts.bh || (opts.rowH || 56) - (narrow ? 22 : 18), gap = opts.gap == null ? (narrow ? 24 : 30) : opts.gap, LH = 15, RL = 17, NAME = "labs", focus = opts.focus !== false;
    const svg = root.append("svg").attr("viewBox", `0 0 ${W} 100`).attr("role", focus ? "group" : "img").attr("aria-label", (opts.aria || "Probability of each explanation") + ". " + rows.map(r => { const t = d3.sum(CL, c => r.values[c] || 0); return r.label + ": " + CL.map(c => fullName(c) + " " + spoken(r.approx ? pctS((r.values[c] || 0) / t, "sia") : pct((r.values[c] || 0) / t))).join(", "); }).join(". ") + ".");
    const hid = "hx" + sel.replace(/\W/g, "");
    hatch(svg, hid);
    const direct = narrow ? null : opts.direct, name = c => SHORT[c] + (c === "excluded" ? " (ruled out)" : "");
    const layout = rs => { const named = new Set(); return rs.map(row => { const tot = d3.sum(CL, c => row.values[c] || 0); let x = 0;
      const segs = CL.map(c => { const v = (row.values[c] || 0) / tot, w = v * W, s = { c, v, w, x }; x += w;
        if (direct && w >= 48 && !(direct === "first" && named.has(c))) { const ls = even(svg, name(c), (w - 8) * 0.96, NAME); if (ls.length <= 2 && ls.every(l => tw(svg, l, NAME) <= (w - 8) * 0.96)) { s.ls = ls; named.add(c); } }
        return s; });
      /* where every large block is named, one too narrow for its own name on two lines takes the room of the slivers after it as well */
      if (direct === "all") segs.forEach((s, i) => { if (s.ls || s.w < 48) return; let run = s.w; for (let j = i + 1; j < segs.length && !segs[j].ls && segs[j].w < 48; j++) run += segs[j].w;
        const ls = even(svg, name(s.c), (run - 8) * 0.96, NAME); if (ls.length <= 2 && ls.every(l => tw(svg, l, NAME) <= (run - 8) * 0.96)) { s.ls = ls; named.add(s.c); } });
      segs.forEach((s, i) => { if (!s.ls || s.ls.length < 2) return; let run = s.w; for (let j = i + 1; j < segs.length && !segs[j].ls; j++) run += segs[j].w; if (tw(svg, name(s.c), NAME) <= (run - 8) * 0.96) s.ls = [name(s.c)]; });
      return segs; }); };
    const lay = layout(rows), all = [lay].concat((opts.states || []).map(layout));
    const key = CL.filter(c => all.some(st => st.some(r => r.some(s => s.c === c && s.w >= 0.5)) && !st.some(r => r.some(s => s.c === c && s.ls))));
    const nameLines = rows.map((r, i) => (direct ? Math.max(opts.lines || 0, d3.max(all, st => d3.max(st[i], s => (s.ls ? s.ls.length : 0)))) : 0));
    let y = 2;
    rows.forEach((row, i) => {
      /* the row's own label, wrapped if it is wider than the chart; its note stands at the right-hand end of the same line, or on the next line if the two would meet */
      const ll = even(svg, row.label, W * 0.96, "rowlab"), under = row.note && (narrow || ll.length > 1 || tw(svg, ll[0], "rowlab") + tw(svg, row.note, "labs") + 20 > W);
      /* where the row's label is longer in another state (the header's second bar is named after the button pressed), room is kept for
         its longest wording, and a shorter one stands at the foot of that room, next to its bar */
      const nll = Math.max(ll.length, d3.max(opts.states || [], st => (st[i] ? lines(svg, st[i].label, W * 0.96, "rowlab").length : 0)) || 0);
      let hy = y - 7;
      if (!opts.bare) {
        label(svg, ll, 0, y + 12 + (nll - ll.length) * RL, W, "rowlab", "start", RL);
        hy = y + 12 + (nll - 1) * RL;
        if (row.note) { if (under) hy += RL; svg.append("text").attr("x", under ? 0 : W).attr("y", under ? hy : y + 12).attr("text-anchor", under ? "start" : "end").attr("class", "labs").text(row.note); }
      }
      const y0 = hy + 7 + (nameLines[i] ? nameLines[i] * LH + 3 : 0);
      lay[i].forEach(s => {
        if (s.w < 0.5) return;
        const c = s.c, g = svg.append("g").attr("transform", `translate(${s.x},${y0})`), str = row.approx ? pctS(s.v, "sia") : pct(s.v);
        if (s.ls) label(svg, s.ls, s.x, y0 - 6 - (s.ls.length - 1) * LH, s.w, NAME, "start", LH);
        const segTip = () => `<b>${name(c)}</b><br>${M.class_labels[c]}<br><span class="num">${row.approx ? pctS(s.v, "sia") : (s.v * 100).toFixed(1) + "%"}</span>`;
        const seg = tipOn(g.append("rect").attr("width", Math.max(s.w - 2, 0.5)).attr("height", bh).attr("fill", c === "excluded" ? `url(#${hid})` : col(c)), segTip);
        if (focus) tipFocus(seg, () => segTip() + "<br><span class=\"dim\">Use the arrow keys to move to the other blocks</span>").attr("role", "img").attr("aria-label", `${row.label}: ${name(c)}, ${spoken(str)}`);
        /* the number is printed on the segment where it fits; on the hatch it stands on a plate of the tint, clear of the lines */
        const nw = opts.nonum ? Infinity : tw(svg, str, "inbar");
        if (s.w - 2 >= nw + 14) {
          if (c === "excluded") g.append("rect").attr("x", 3).attr("y", bh / 2 - 10).attr("width", nw + 10).attr("height", 20).attr("fill", "var(--c-excl-tint)").style("pointer-events", "none");
          g.append("text").attr("x", 8).attr("y", bh / 2 + 4.5).attr("class", "inbar").style("fill", onCol(c)).text(str);
        }
      });
      y = y0 + bh + gap;
    });
    svg.attr("viewBox", `0 0 ${W} ${y - gap + 2}`);
    if (focus) {
      svg.selectAll("text").attr("aria-hidden", "true");
      rove(svg.selectAll("rect[role=img]").nodes());
    }
    return direct ? key : CL.slice();
  }
  function legend(sel, classes) {
    const el = d3.select(sel).attr("role", "list"); el.selectAll("*").remove();
    classes.forEach(c => { const s = el.append("span").attr("role", "listitem"); s.append("i").style("background", swatch(c)); s.append("span").text(SHORT[c] + (c === "excluded" ? " (ruled out)" : "")); });
  }
  function segmented(sel, options, current, onChange) {
    const el = d3.select(sel); el.selectAll("*").remove();
    Object.entries(options).forEach(([k, lab]) => {
      el.append("button").attr("type", "button").attr("aria-pressed", k === current).text(lab).on("click", function () {
        el.selectAll("button").attr("aria-pressed", false); d3.select(this).attr("aria-pressed", true); onChange(k);
      });
    });
  }

  /* ---------- hero ---------- */
  let heroSchool = "site";
  const HERO_LEAD = { site: "On the <b>“our existence proves nothing”</b> view", ssa_all: "On the <b>“we’re an average civilization”</b> view", ssa_obs: "On the <b>“you’re an average person”</b> view", sia: "On the <b>“we exist, so life is common”</b> view" };
  function drawHero(quiet) {
    const q = M.base.schools[heroSchool], p = q.posterior, P = v => pctS(v, heroSchool);
    /* all four ways of counting are laid out, so that the chart keeps its height and its key whichever button is pressed */
    const AFTER = { site: "After the evidence", ssa_all: "After the evidence, on the “we’re an average civilization” view", ssa_obs: "After the evidence, on the “you’re an average person” view", sia: "After the evidence, on the “we exist, so life is common” view" };
    const heroRows = k => [{ label: "Before the evidence (the same on every view)", values: M.base.prior }, { label: AFTER[k], values: M.base.schools[k].posterior, approx: k === "sia" }];
    if (!quiet) legend("#hero-legend", verdictBar("#hero-bar", heroRows(heroSchool), { direct: "all", states: Object.keys(HERO_LEAD).map(heroRows) }));
    const f = fam(q);
    d3.select("#fam-alone").text(P(f.alone)); d3.select("#fam-stuck").text(P(f.stuck)); d3.select("#fam-spread").text(P(f.spread));
    /* the two shares inside the third answer's sentence stand in brackets and carry their own qualifier: "(about 4%)", "(under 1%)" */
    const words = (id, v, first) => { const [q, n] = v < 0.005 ? ["under", "1%"] : v > 0.995 ? ["over", "99%"] : ["about", P(v).replace("≈", "")]; d3.select(id).classed("words", true).html(`${first ? q.charAt(0).toUpperCase() + q.slice(1) : q} <span class="num">${n}</span>`); };
    words("#fam-route", p.en_route, false); words("#fam-here", p.unnoticed + p.hidden + p.excluded, false);
    /* the sentence under the buttons gives all three answers for the way of counting in force, largest first. On a phone the three numbers and
       the chart are off screen when a button is pressed, and a screen reader hears this sentence (a status region) and nothing else. It is
       written only where it differs from what is there, so that a redraw is not read out; quiet (heroReserve's trial drawings) leaves it and the chart alone.
       With the first button pressed the sentence only repeats the three numbers printed above it, so it is then kept out of sight: it stays in the
       page, where a screen reader finds it, and is shown (the class "shown"; the stylesheet hides it otherwise) once another way of counting is chosen */
    const ranked = FAM.map(([k, name]) => [name, f[k]]).sort((a, b) => b[1] - a[1]), status = document.getElementById("hero-lead");
    const said = ranked.map(([n, v]) => `${n.toLowerCase()} at ` + spoken(P(v)).replace(/(\d+%)$/, "<span class=\"num\">$1</span>"));
    const lead = `${HERO_LEAD[heroSchool]}, the three answers come out as: ` + said.join(", ") + "."
      + (heroSchool === "sia" ? " These numbers rest on only a few of the simulated universes, so they are rough and are rounded to the nearest 5%." : "");
    if (status && !quiet) { if (status.innerHTML !== lead) status.innerHTML = lead; status.classList.toggle("shown", heroSchool !== "site"); }
    /* under the buttons, the one note that belongs to the way of counting in force */
    document.querySelectorAll("#hero-school-note [data-school]").forEach(el => { el.hidden = el.getAttribute("data-school") !== heroSchool; });
    /* the range under the first answer was drawn with Earth as a given, so it shows under that button only; hidden, it keeps its room and the answers stay where they are */
    const fr = document.getElementById("fam-range"); if (fr) fr.style.visibility = heroSchool === "site" ? "" : "hidden";
  }

  /* ---------- what each observation contributes: a waterfall of Shapley values, each bar labelled in percentage points ---------- */
  function drawWaterfall() {
    const s = (M.shap && M.shap.alone) || M.shapley.site, c = s.contributions;
    const steps = [["Before any evidence", null], ["Life began early on Earth", "early"], ["We arrived late in the time Earth can support life", "late"], ["We see no one here", "local"], ["No one seen in other galaxies or heard by radio", "surveys"], ["After all the evidence", null]];
    const W = cw("#waterfall"), narrow = W < 620, rowH = narrow ? 58 : 46, cls = k => (k == null ? "rowlab" : "lab");
    const svg = mk("#waterfall", W, 100, "How each piece of evidence moves the chance that no other civilization has ever arisen in the Milky Way");
    /* the row labels start on the text edge, in a column as wide as the longest of them; on a phone each label stands above its bar */
    const m = { l: narrow ? 1 : widest(svg, steps.map(([n, k]) => [n, cls(k)])) + 16, r: narrow ? 16 : 150, t: 40, b: 30 };
    m.t = 26 + 15 * label(svg, even(svg, "The chance that no other civilization has ever arisen in the Milky Way", W - (narrow ? 0 : m.l) - 4, "labs"), narrow ? 0 : m.l, 14, W, "labs", "start", 15);
    const H = m.t + steps.length * rowH + m.b, x = d3.scaleLinear([0, 1], [m.l, W - m.r]);
    svg.attr("viewBox", `0 0 ${W} ${H}`);
    (narrow ? [0, 0.5, 1] : [0, 0.2, 0.4, 0.6, 0.8, 1]).forEach(t => { svg.append("line").attr("class", "gridline").attr("x1", x(t)).attr("x2", x(t)).attr("y1", m.t - 10).attr("y2", H - m.b + 4); svg.append("text").attr("x", x(t)).attr("y", H - 8).attr("text-anchor", narrow && t === 0 ? "start" : "middle").text(Math.round(t * 100) + "%"); });
    let cur = s.start; const rowLabs = [];
    steps.forEach(([name, k], i) => {
      const y0 = m.t + i * rowH, y = y0 + (narrow ? rowH - 18 : rowH / 2);
      /* on a phone the label stands above its bar, where the dotted connector from the bar before passes: the label gets a halo and is drawn last */
      const rl = svg.append("text").attr("x", 0).attr("y", narrow ? y0 + 16 : y + 5).attr("class", cls(k)).text(name); if (narrow) halo(rl); rowLabs.push(rl);
      if (k == null) {
        /* open before the evidence, solid after it: the same convention as the open and filled circles of the next chart */
        const v = i === 0 ? s.start : s.end;
        if (i === 0) svg.append("rect").attr("x", x(0) + 1).attr("y", y - 10).attr("width", x(v) - x(0) - 2).attr("height", 20).attr("fill", "var(--panel)").attr("stroke", "var(--lim)").attr("stroke-width", 2);
        else svg.append("rect").attr("x", x(0)).attr("y", y - 11).attr("width", x(v) - x(0)).attr("height", 22).attr("fill", "var(--lim)");
        svg.append("text").attr("x", x(v) + 8).attr("y", y + 5).attr("class", "val").text(Math.round(v * 100) + "%");
      } else {
        /* blue pushes towards "we are the first", grey pushes away from it (--ctx: a grey that stays clear of the blue in the dark theme too) */
        const dv = c[k], a = cur, b = cur + dv; cur = b;
        svg.append("rect").attr("x", x(Math.min(a, b))).attr("y", y - 11).attr("width", Math.max(Math.abs(x(b) - x(a)), 2)).attr("height", 22).attr("fill", dv >= 0 ? "var(--lim)" : "var(--ctx)");
        svg.append("line").attr("x1", x(a)).attr("x2", x(a)).attr("y1", y - rowH + 11).attr("y2", y - 11).attr("stroke", "var(--fg3)").attr("stroke-dasharray", "2 3");
        if (s.lowest) {          // the range of this observation's effect over every order in which the evidence can be added
          svg.append("line").attr("x1", x(a + s.lowest[k])).attr("x2", x(a + s.highest[k])).attr("y1", y + 15).attr("y2", y + 15).attr("stroke", "var(--fg2)").attr("stroke-width", 1.5);
          [s.lowest[k], s.highest[k]].forEach(v => svg.append("line").attr("x1", x(a + v)).attr("x2", x(a + v)).attr("y1", y + 12).attr("y2", y + 18).attr("stroke", "var(--fg2)").attr("stroke-width", 1.5));
        }
        const txt = (dv >= 0 ? "+" : "−") + Math.abs(dv * 100).toFixed(0) + (narrow ? " pts" : " points");
        const right = x(Math.max(a, b)) + 8, fits = right + tw(svg, txt, "lab") < W - 2;
        svg.append("text").attr("x", fits ? right : x(Math.min(a, b)) - 8).attr("y", y + 5).attr("text-anchor", fits ? "start" : "end").attr("class", "lab").text(txt);
      }
    });
    rowLabs.forEach(t => t.raise());
  }

  /* ---------- before and after the evidence per explanation, with how well each fits ---------- */
  function drawEvidence() {
    const post = M.base.schools.site.posterior, prior = M.base.prior, like = M.base.schools.site.mean_like;
    const maxL = d3.max(CL, c => like[c]);
    const W = cw("#evidence"), narrow = W < 620, rowH = narrow ? 50 : 43;
    const svg = mk("#evidence", W, 100, "The probability of each explanation before looking at the evidence and after");
    hatch(svg, "hxevidence");
    const m = { l: narrow ? 12 : widest(svg, CL.map(c => [fullName(c), "lab"])) + 16, r: narrow ? 46 : 150, t: 36, b: 30 }, H = m.t + CL.length * rowH + m.b;
    svg.attr("viewBox", `0 0 ${W} ${H}`);
    const x = d3.scaleLinear([0, 0.42], [m.l, W - m.r]), paint = c => (c === "excluded" ? "url(#hxevidence)" : col(c));
    [0, 0.1, 0.2, 0.3, 0.4].forEach(t => { svg.append("line").attr("class", "gridline").attr("x1", x(t)).attr("x2", x(t)).attr("y1", m.t - 8).attr("y2", H - m.b + 6); svg.append("text").attr("x", x(t)).attr("y", H - 6).attr("text-anchor", "middle").text(Math.round(t * 100) + "%"); });
    /* the fit column says what its numbers are measured against; on a phone the same words head the "fit" figures at the right of each name */
    if (!narrow) label(svg, ["Fit score", "(1 is best)"], W - m.r + 24, 12, m.r - 24, "labs", "start", 14);
    else svg.append("text").attr("x", 0).attr("y", 18).attr("class", "labs").text("Fit score: 1 is best");
    CL.forEach((c, i) => {
      const y0 = m.t + i * rowH, yy = y0 + (narrow ? rowH - 14 : rowH / 2), rel = like[c] / maxL, fit = rel < 0.02 ? "≈0" : rel.toFixed(2);
      svg.append("text").attr("x", 0).attr("y", narrow ? y0 + 16 : yy + 5).attr("class", "lab").text(fullName(c));
      /* a band from the open circle (before) to the filled one (after); the explanation that is ruled out keeps its hatch here too */
      const xa = Math.min(x(prior[c]), x(post[c])), xb = Math.max(x(prior[c]), x(post[c]));
      svg.append("rect").attr("x", xa).attr("y", yy - 2).attr("width", xb - xa).attr("height", 4).attr("fill", paint(c));
      svg.append("circle").attr("cx", x(prior[c])).attr("cy", yy).attr("r", 5.5).attr("fill", "var(--panel)").attr("stroke", col(c)).attr("stroke-width", 2);
      svg.append("circle").attr("cx", x(post[c])).attr("cy", yy).attr("r", c === "excluded" ? 6 : 7).attr("fill", paint(c)).attr("stroke", c === "excluded" ? col(c) : "var(--panel)").attr("stroke-width", c === "excluded" ? 2 : 1.5);
      /* the share after the evidence is printed beside its filled circle: on the far side from the open circle, or, where the edge of
         the plot is in the way, on the band between the two with a halo */
      const str = pct(post[c]), sw = tw(svg, str, "lab"), up = post[c] >= prior[c], roomR = x(post[c]) + 13 + sw <= (narrow ? W - 1 : W - m.r + 18), roomL = x(post[c]) - 13 - sw >= m.l - 4;
      const side = up ? (roomR || !roomL ? 1 : -1) : (roomL || !roomR ? -1 : 1);
      halo(svg.append("text").attr("x", x(post[c]) + side * 13).attr("y", yy + 5).attr("text-anchor", side > 0 ? "start" : "end").attr("class", "lab").text(str)).attr("stroke-width", c === "excluded" ? 7 : 3.5);
      if (narrow) svg.append("text").attr("x", W - 1).attr("y", y0 + 16).attr("text-anchor", "end").text("fit " + fit);
      else {
        svg.append("rect").attr("x", W - m.r + 24).attr("y", yy - 6).attr("width", 80).attr("height", 12).attr("fill", "var(--grid)");
        svg.append("rect").attr("x", W - m.r + 24).attr("y", yy - 6).attr("width", Math.max(80 * rel, 1)).attr("height", 12).attr("fill", paint(c));
        svg.append("text").attr("x", W - m.r + 112).attr("y", yy + 4.5).text(fit);
      }
    });
    /* the key is drawn with the marks themselves: an open circle before, a filled one after */
    const kb = tw(svg, "before", "labs"), ka = tw(svg, "after", "labs"), kx = x(0.42) - (kb + ka + 62), ky = m.t - 22;
    svg.append("circle").attr("cx", kx + 6).attr("cy", ky).attr("r", 5.5).attr("fill", "var(--panel)").attr("stroke", "var(--fg2)").attr("stroke-width", 2);
    svg.append("text").attr("x", kx + 17).attr("y", ky + 4.5).attr("class", "labs").text("before");
    svg.append("circle").attr("cx", kx + kb + 46).attr("cy", ky).attr("r", 7).attr("fill", "var(--fg2)");
    svg.append("text").attr("x", kx + kb + 58).attr("y", ky + 4.5).attr("class", "labs").text("after");
    /* the description carries the chart's numbers: each explanation's share before and after the evidence, and its fit */
    svg.attr("aria-label", "The probability of each explanation before looking at the evidence and after, and how well each one fits what we see (the best fit is 1). "
      + CL.map(c => { const rel = like[c] / maxL; return `${fullName(c)}: ${spoken(pct(prior[c]))} before, ${spoken(pct(post[c]))} after, fit ${rel < 0.02 ? "about 0" : rel.toFixed(2)}`; }).join(". ") + ".");
  }
  /* ---------- the five conventions ---------- */
  function drawSchools() {
    const rows = Object.entries(SCHOOL5).map(([k, lab]) => ({ label: lab, values: M.base.schools[k].posterior, approx: k === "sia", note: "we’re alone: " + pctS(fam(M.base.schools[k]).alone, k) }));
    legend("#schools-legend", verdictBar("#schools", rows, { rowH: 46, gap: 22, aria: "The answer on each of the four views of what our own existence tells us, with the second view counted two ways", direct: "first" }));
  }

  /* ---------- the conventions make different forecasts ---------- */
  function drawForecasts() {
    const obs = [["A second, independent origin of life exists within reach in the Solar System", "Independent origin of life confirmed in the Solar System"],
      ["A real chemical sign of life on at least one of 25 nearby planets in their stars’ habitable zones", "HWO: 25 habitable-zone planets, at least one biosignature"],
      ["A search of the whole Milky Way finds a civilization with technology like ours", "Earth-level technosignatures excluded for the whole Galaxy", true]];
    /* In the other model charts each colour names one answer. Here the series are ways of counting, so they get
       neutral marks told apart by shape: a filled circle, a filled square and an open triangle. */
    const sch = [["site", "Our existence proves nothing", d3.symbolCircle, 150, "var(--fg)", "var(--panel)", 1.5], ["ssa_obs", "You’re an average person", d3.symbolSquare, 150, "var(--fg3)", "var(--panel)", 1.5], ["sia", "We exist, so life is common", d3.symbolTriangle, 80, "var(--panel)", "var(--fg)", 2]];
    const mark = (g, s, cx, cy) => g.append("path").attr("d", d3.symbol().type(s[2]).size(s[3])()).attr("transform", `translate(${cx},${cy + (s[2] === d3.symbolTriangle ? 1 : 0)})`).attr("fill", s[4]).attr("stroke", s[5]).attr("stroke-width", s[6]).attr("stroke-linejoin", "round");
    const W = cw("#forecasts"), narrow = W < 760;
    const svg = mk("#forecasts", W, 100, "The chance of each of three future discoveries, on three of the views of what our own existence tells us");
    /* the row labels start on the text edge: above their rows on a narrow chart, otherwise in a column as wide as their longest line */
    const ll = obs.map(o => even(svg, o[0], narrow ? W - 4 : Math.min(W * 0.3, 250), "lab")), nl = d3.max(ll, l => l.length), lw = widest(svg, ll.flat().map(l => [l, "lab"]));
    const rowH = narrow ? 50 + nl * 16 : Math.max(62, nl * 16 + 30), m = { l: narrow ? 14 : lw + 20, r: narrow ? 22 : 40, t: 0, b: 30 };
    /* the key is measured and wraps to a new line when it would run past the edge */
    const keys = sch.map(s => { const g = svg.append("g"); mark(g, s, 7, 0); g.append("text").attr("x", 20).attr("y", 4.5).attr("class", "labs").text(s[1]); return { g, w: 20 + tw(svg, s[1], "labs") }; });
    /* the three values of each row. A value stands right of its mark, or left of it where another mark is in the way or the edge is near;
       the plot's left margin grows until every value that stands on the left is clear of the edge (or of the row labels) */
    const rowsP = obs.map(([, key, invert]) => { const fo = M.future[key]; return sch.map((s, j) => { const k = s[0], q = fo.schools[k], raw = q.predictive_true != null ? q.predictive_true : q.predictive, p = invert ? 1 - raw : raw, str = pctS(p, k); return { k, s, p, dy: 0, step: (j - 1) * 9, str, w: tw(svg, str, "lab") }; }); });
    /* the description carries the nine values */
    svg.attr("aria-label", "The chance of each of three future discoveries, on three of the views of what our own existence tells us. " + obs.map((o, i) => o[0] + ": " + rowsP[i].map(d => d.s[1] + " " + spoken(d.str)).join(", ")).join(". ") + ".");
    let x;
    for (let pass = 0; pass < 6; pass++) {
      x = d3.scaleLinear([0, 1], [m.l, W - m.r]);
      rowsP.forEach(pts => pts.forEach(d => { d.left = x(d.p) + d.w + 26 > W - 2 || pts.some(o => o !== d && o.p > d.p && x(o.p) - x(d.p) < d.w + 26); }));
      const edge = d3.min(rowsP.flat().filter(d => d.left), d => x(d.p) - 12 - d.w), floor = narrow ? 2 : lw + 8;
      if (edge == null || edge >= floor) break;
      m.l += Math.ceil(floor - edge) + 1;
    }
    /* the three marks of a row stand on its line; only a mark that would touch another is stepped above or below it */
    rowsP.forEach(pts => pts.forEach(d => { d.dy = pts.some(o => o !== d && Math.abs(x(o.p) - x(d.p)) < 17) ? d.step : 0; }));
    const kx0 = narrow ? 0 : m.l - 7; let kx = 0, ky = 0;
    keys.forEach(d => { if (kx > 0 && kx0 + kx + d.w > W - 4) { kx = 0; ky += 22; } d.g.attr("transform", `translate(${kx0 + kx},${12 + ky})`); kx += d.w + 26; });
    m.t = 44 + ky;
    const H = m.t + obs.length * rowH + m.b; svg.attr("viewBox", `0 0 ${W} ${H}`);
    [0, 0.25, 0.5, 0.75, 1].forEach(t => { svg.append("line").attr("class", "gridline").attr("x1", x(t)).attr("x2", x(t)).attr("y1", m.t - 10).attr("y2", H - m.b + 4); svg.append("text").attr("x", x(t)).attr("y", H - 8).attr("text-anchor", "middle").text(Math.round(t * 100) + "%"); });
    obs.forEach((o, i) => {
      const y0 = m.t + i * rowH, y = y0 + (narrow ? rowH - 24 : rowH / 2);
      label(svg, ll[i], 0, narrow ? y0 + 12 : y + 5 - (ll[i].length - 1) * 8, W, "lab");
      svg.append("line").attr("x1", x(0)).attr("x2", x(1)).attr("y1", y).attr("y2", y).attr("stroke", "var(--line)");
      rowsP[i].forEach(d => {
        mark(svg, d.s, x(d.p), y + d.dy);
        halo(svg.append("text").attr("x", x(d.p) + (d.left ? -12 : 12)).attr("y", y + d.dy + 4.5).attr("text-anchor", d.left ? "end" : "start").attr("class", "lab").text(d.str));
      });
    });
  }

  /* ---------- what you must believe: one bar per school of thought, in three groups ---------- */
  function drawCamps() {
    const W = cw("#camps"), narrow = W < 620, rowH = narrow ? 48 : 30, headH = 36, base = k => k.startsWith("Base");
    const svg = mk("#camps", W, 100, "The answer with my own starting assumptions and with those of each well-known view, one row for each").attr("role", "group");
    hatch(svg, "hxcamps");
    /* names start on the text edge, in a column as wide as the longest of them; the two columns of numbers stand at the right-hand edge */
    const x2 = W - tw(svg, "(before)", "labs") - 1, x1 = x2 - Math.max(tw(svg, "nobody", "labs"), tw(svg, "100%", "val")) - 10;
    const m = { l: narrow ? 0 : widest(svg, CAMP_ROWS.filter(r => r[1] !== null).map(r => [r[1], base(r[0]) ? "rowlab" : "lab"])) + 16, t: 22, b: 4 }, bw = x1 - 14 - m.l;
    const H = m.t + d3.sum(CAMP_ROWS, r => (r[1] === null ? headH : rowH)) + m.b;
    svg.attr("viewBox", `0 0 ${W} ${H}`);
    svg.append("text").attr("x", W).attr("y", 14).attr("text-anchor", "end").attr("class", "labs").text(narrow ? "“We’re alone” after the evidence (before)" : "“We’re alone” after the evidence (and, in brackets, before)");
    let y = m.t, first = true;
    CAMP_ROWS.forEach(([key, name, tipText, school]) => {
      /* a group heading stands under a rule, on the text edge */
      if (name === null) { svg.append("line").attr("x1", 0).attr("x2", W).attr("y1", y + 8).attr("y2", y + 8).attr("stroke", "var(--line)"); svg.append("text").attr("x", 0).attr("y", y + 27).attr("class", "tagtxt").text(key); y += headH; first = true; return; }
      const src = base(key) ? M.base : M.camps[key], q = src.schools[school || "site"], p = q.posterior, tot = d3.sum(CL, c => p[c]), f = fam(q), f0 = famP(src.prior);
      const by = narrow ? y + 24 : y + 5, bh = narrow ? 16 : rowH - 10, ny = narrow ? by + bh - 2 : y + 20; let xx = m.l;
      /* a hairline between rows lets the eye travel from a short name to its bar */
      if (!narrow && !first) svg.append("line").attr("class", "gridline").attr("x1", 0).attr("x2", W).attr("y1", y).attr("y2", y);
      first = false;
      const rowTip = () => `<b>${name}</b><br>${tipText}`;   // each row's name can be reached from the keyboard, which shows the same tooltip
      tipFocus(tipOn(svg.append("text").attr("x", 0).attr("y", narrow ? y + 16 : y + 20).attr("class", base(key) ? "rowlab" : "lab").text(narrow && name.length > 50 ? name.slice(0, 49) + "…" : name), rowTip), () => rowTip() + "<br><span class=\"dim\">Arrow keys move to the other rows</span>")
        .attr("role", "img").attr("aria-label", `${name}. ${tipText} We’re alone: ${Math.round(f.alone * 100)}% after the evidence, ${Math.round(f0.alone * 100)}% before.`);
      CL.forEach(c => { const w = p[c] / tot * bw; if (w < 0.5) return; tipOn(svg.append("rect").attr("x", xx).attr("y", by).attr("width", Math.max(w - 1.5, 0.5)).attr("height", bh).attr("fill", c === "excluded" ? "url(#hxcamps)" : col(c)), () => `<b>${name}</b><br>${tipText}<br>${fullName(c)}: <span class="num">${pct(p[c] / tot)}</span>`); xx += w; });
      svg.append("text").attr("x", x1).attr("y", ny).attr("class", "val").text(Math.round(f.alone * 100) + "%");
      svg.append("text").attr("x", x2).attr("y", ny).text("(" + Math.round(f0.alone * 100) + "%)");
      y += rowH;
    });
    svg.selectAll(":scope > :not([role=img])").attr("aria-hidden", "true");
    /* the Tab key stops once in the chart, on the first row's name; the arrow keys (or Home and End) move between the rows */
    rove(svg.selectAll("text[role=img]").nodes());
  }

  /* ---------- three assumptions, three answers: each panel shows the answer before (dashed) and after (solid) the evidence.
     The three panels share one scale, so that their slopes can be compared: side by side they share one 0 to 100% axis; stacked on a
     phone, the second and third panels, whose answers never pass 40%, are cut off at 40% and keep the same pixels per percentage point ---------- */
  function drawLevers() {
    const panels = [
      { key: "w_fast", title: "We’re alone", xl: "Assumed chance that life starts easily", get: d => fam(d.schools.site).alone, prior: d => famP(d.prior).alone, color: "var(--c-rare)", base: M.base_w_fast || 0.2 },
      { key: "q_barrier", title: "They never left home", xl: "Assumed chance of a barrier that stops every civilization from spreading", get: d => d.schools.site.posterior.stuck, prior: d => d.prior.stuck, color: "var(--c-stuck)", base: 0.15 },
      { key: "q_cc", title: "Here, but hard to spot", xl: "Assumed chance that all spreading is hard to spot", get: d => d.schools.site.posterior.unnoticed, prior: d => d.prior.unnoticed, color: "var(--c-unnot)", base: 0.05 },
    ];
    const W = cw("#levers"), narrow = W < 760, gapx = 50, pw = narrow ? W - 64 : (W - 48 - 2 * gapx - 16) / 3, ph = narrow ? 210 : 234, m = { l: 48, t: 58, b: narrow ? 66 : 52 };
    const phs = panels.map(p => (narrow && p.key !== "w_fast" ? Math.round(ph * 0.4) : ph));
    const H = narrow ? d3.sum(phs) + panels.length * (m.t + m.b) : m.t + ph + m.b;
    const svg = mk("#levers", W, H, "Three assumptions, and the chance that each one moves most, before looking at the evidence and after"), MINE = "my assumption";
    /* side by side, the panels can be narrower than their axis titles; the drawing then grows by the extra lines */
    if (!narrow) svg.attr("viewBox", `0 0 ${W} ${H + 15 * (d3.max(panels, (p, i) => { const cx = m.l + i * (pw + gapx) + pw / 2; return lines(svg, p.xl, Math.min(pw + 40, 2 * Math.min(cx, W - cx) - 6), "labs").length; }) - 1)}`);
    panels.forEach((p, i) => {
      const x0 = m.l + (narrow ? 0 : i * (pw + gapx)), top = (narrow ? d3.sum(phs.slice(0, i)) + i * (m.t + m.b) : 0) + m.t, phi = phs[i], data = M.levers[p.key], xmax = d3.max(data, d => d.value);
      const x = d3.scaleLinear([0, xmax], [x0, x0 + pw]), ymax = phi / ph, y = d3.scaleLinear([0, ymax], [top + phi, top]);
      svg.append("text").attr("x", x0).attr("y", top - 36).attr("class", "rowlab").text(p.title);
      y.ticks(ymax < 1 ? 2 : 5).forEach(t => { svg.append("line").attr("class", "gridline").attr("x1", x0).attr("x2", x0 + pw).attr("y1", y(t)).attr("y2", y(t)); svg.append("text").attr("x", x0 - 8).attr("y", y(t) + 4.5).attr("text-anchor", "end").text(Math.round(t * 100) + "%"); });
      x.ticks(4).forEach(t => svg.append("text").attr("x", x(t)).attr("y", top + phi + 18).attr("text-anchor", "middle").text(Math.round(t * 100) + "%"));
      /* the axis title is centred under its panel and wraps where the panel is narrower than the words */
      const cx = x0 + pw / 2;
      label(svg, even(svg, p.xl, Math.min(pw + 40, 2 * Math.min(cx, W - cx) - 6), "labs"), cx, top + phi + 40, W, "labs", "middle", 15);
      svg.append("path").attr("d", d3.line().x(d => x(d.value)).y(d => y(p.prior(d)))(data)).attr("fill", "none").attr("stroke", "var(--fg2)").attr("stroke-width", 1.5).attr("stroke-dasharray", "4 3");
      svg.append("path").attr("d", d3.line().x(d => x(d.value)).y(d => y(p.get(d)))(data)).attr("fill", "none").attr("stroke", p.color).attr("stroke-width", 2.5);
      const ly = top - 12, kx = x0 + 24 + tw(svg, "after the evidence", "labs") + 16;
      svg.append("line").attr("x1", x0).attr("x2", x0 + 18).attr("y1", ly - 4.5).attr("y2", ly - 4.5).attr("stroke", p.color).attr("stroke-width", 2.5);
      svg.append("text").attr("x", x0 + 24).attr("y", ly).attr("class", "labs").text("after the evidence");
      svg.append("line").attr("x1", kx).attr("x2", kx + 18).attr("y1", ly - 4.5).attr("y2", ly - 4.5).attr("stroke", "var(--fg2)").attr("stroke-width", 1.5).attr("stroke-dasharray", "4 3");
      svg.append("text").attr("x", kx + 24).attr("y", ly).attr("class", "labs").text("before");
      data.forEach(d => {
        if (Math.abs(d.value - p.base) < 0.011) return;          // my own value is drawn below, from the pooled result
        /* the dot is 8 px across; the tooltip is bound to a clear circle of 26 px over it, which a finger can find */
        svg.append("circle").attr("cx", x(d.value)).attr("cy", y(p.get(d))).attr("r", 4).attr("fill", p.color).style("pointer-events", "none");
        tipOn(svg.append("circle").attr("cx", x(d.value)).attr("cy", y(p.get(d))).attr("r", 13).attr("fill", "transparent"), () => `${p.xl}: ${Math.round(d.value * 100)}%<br>“${p.title}”: <span class="num">${pct(p.prior(d))}</span> before looking at the evidence, <span class="num">${pct(p.get(d))}</span> after`);
      });
      /* My own value comes from the pooled base result, so it shows the same numbers as the top of the page; the curve is a single run. */
      const bx = x(p.base), by = y(p.get(M.base));
      svg.append("circle").attr("cx", bx).attr("cy", by).attr("r", 7).attr("fill", p.color).attr("stroke", "var(--panel)").attr("stroke-width", 1.5).style("pointer-events", "none");
      tipOn(svg.append("circle").attr("cx", bx).attr("cy", by).attr("r", 13).attr("fill", "transparent"), () => `${p.xl}: ${pct(p.base)} (my assumption)<br>“${p.title}”: <span class="num">${pct(p.prior(M.base))}</span> before looking at the evidence, <span class="num">${pct(p.get(M.base))}</span> after`);
      /* The label sits above the solid line: right of the point where the line falls, left of it where the line rises, or against the axis if there is no room on the left. */
      const curve = d3.scaleLinear(data.map(d => d.value), data.map(d => p.get(d))).clamp(true), lw = tw(svg, MINE, "anno") + 2, rising = p.get(data[data.length - 1]) > p.get(data[0]);
      const tx = !rising ? bx + 11 : bx - 11 - lw >= x0 + 4 ? bx - 11 - lw : x0 + 6;
      const ty = Math.min(y(curve(x.invert(tx))), y(curve(x.invert(tx + lw))), tx < bx + 8 && tx + lw > bx - 8 ? by - 7 : Infinity) - 10;
      halo(svg.append("text").attr("x", tx).attr("y", ty).attr("class", "anno").style("pointer-events", "none").text(MINE));
    });
  }

  /* ---------- alternative sets of assumptions: where you start decides where you end ---------- */
  function drawScan() {
    if (!F.scan) return;
    const S = F.scan, pr = d => (d.pn != null ? d.pn : d.pa), po = d => (d.nb ? d.nb[0] : d.a[0]);
    /* on a phone the plot is square and the note stands under it. A wider chart uses its whole width, and the note stands inside
       the plot, in the empty corner under the “no change” line */
    const W = cw("#scan"), narrow = W < 620, m = { l: 46, r: 16, t: 38, b: 56 }, pw = narrow ? Math.min(W - m.l - m.r, 520) : W - m.l - m.r, ph = narrow ? pw : Math.round(Math.min(460, pw * 0.62));
    const svg = mk("#scan", W, 100, `The chance that we’re alone, before looking at the evidence and after, in ${S.length} test runs with randomly varied assumptions`);
    /* the note is computed from the re-runs: how often the answer rises, the typical rise, and the range that holds nine in ten */
    const lift = S.map(d => po(d) - pr(d)).sort(d3.ascending), pts = p => Math.round(d3.quantile(lift, p) * 100), up = d3.mean(S, d => (po(d) > pr(d) ? 1 : 0));
    const noteLines = [up === 1 ? `Above the “no change” line in all ${S.length} test runs.` : `Above the “no change” line in ${pct(up)} of the test runs.`, `Typical rise: ${pts(0.5)} points (90% of runs between ${pts(0.05)} and ${pts(0.95)}).`, "Runs that start higher tend to end higher."]
      .flatMap((s, j) => lines(svg, s, narrow ? W - 8 : Math.min(360, pw * 0.4), "anno").map((l, i) => [l, j === 2 && i === 0 ? 28 : 19]));
    const noteH = d3.sum(noteLines, (d, i) => (i ? d[1] : 0)), noteW = widest(svg, noteLines.map(d => [d[0], "anno"])), H = m.t + ph + m.b + (narrow ? noteH + 34 : 0);
    svg.attr("viewBox", `0 0 ${W} ${H}`);
    const x = d3.scaleLinear([0, 1], [m.l, m.l + pw]), y = d3.scaleLinear([0, 1], [m.t + ph, m.t]);
    [0, 0.25, 0.5, 0.75, 1].forEach(t => { svg.append("line").attr("class", "gridline").attr("x1", x(t)).attr("x2", x(t)).attr("y1", y(0)).attr("y2", y(1)); svg.append("line").attr("class", "gridline").attr("x1", x(0)).attr("x2", x(1)).attr("y1", y(t)).attr("y2", y(t));
      svg.append("text").attr("x", x(t)).attr("y", y(0) + 18).attr("text-anchor", "middle").text(Math.round(t * 100) + "%"); svg.append("text").attr("x", x(0) - 10).attr("y", y(t) + 4.5).attr("text-anchor", "end").text(Math.round(t * 100) + "%"); });
    /* the note on a wide chart: a plate in the colour of the ground, so that no gridline runs through the words */
    const nx = narrow ? 2 : x(1) - 14 - noteW, ny = narrow ? m.t + ph + m.b + 16 : y(0) - 16 - noteH;
    if (!narrow) svg.append("rect").attr("x", nx - 12).attr("y", ny - 22).attr("width", x(1) - nx + 11).attr("height", y(0) - ny + 21).attr("fill", "var(--panel)");
    svg.append("line").attr("x1", x(0)).attr("y1", y(0)).attr("x2", x(1)).attr("y2", y(1)).attr("stroke", "var(--fg3)").attr("stroke-dasharray", "3 4");
    svg.append("text").attr("x", x(0.5)).attr("y", y(0) + 42).attr("text-anchor", "middle").attr("class", "labs").text(narrow ? "“We’re alone” before the evidence" : "“We’re alone” before looking at the evidence");
    svg.append("text").attr("x", 0).attr("y", m.t - 18).attr("class", "labs").text("“We’re alone” after the evidence");
    const dotTip = d => `“We’re alone”: <span class="num">${pct(pr(d))}</span> before looking at the evidence, <span class="num">${pct(po(d))}</span> after<br>Assumed chance that life starts easily: ${pct(d.wf)}<br>Assumed chance of a barrier that stops every civilization from spreading: ${pct(d.qb)}`;
    const dots = svg.append("g").selectAll("circle").data(S).join("circle").attr("r", narrow ? 3.2 : 3.6).attr("fill", "var(--lim)").attr("opacity", 0.55).attr("cx", d => x(pr(d))).attr("cy", d => y(po(d)));
    /* a finger cannot pick a dot 6 px across, so on a phone or any other touch screen a tap anywhere on the plot takes the nearest dot within 24 px, and a ring shows which one it took */
    const finger = narrow || !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
    if (finger && d3.Delaunay) {
      const del = d3.Delaunay.from(S, d => x(pr(d)), d => y(po(d)));
      const ring = svg.append("circle").attr("class", "pick").attr("r", 7).attr("fill", "none").attr("stroke", "var(--fg)").attr("stroke-width", 1.5).attr("display", "none").style("pointer-events", "none");
      const pick = ev => { const [px, py] = d3.pointer(ev, svg.node()), d = S[del.find(px, py)]; return d && Math.hypot(x(pr(d)) - px, y(po(d)) - py) <= 24 ? d : null; };
      const show = (ev, d) => { showTip(ev, dotTip(d)); ring.attr("cx", x(pr(d))).attr("cy", y(po(d))).attr("display", null); };
      dots.style("pointer-events", "none");
      svg.append("rect").attr("x", x(0)).attr("y", y(1)).attr("width", pw).attr("height", ph).attr("fill", "transparent")
        .on("mousemove", ev => { const d = pick(ev); if (d) show(ev, d); else if (Date.now() - tapped > 500) hideTip(); })
        .on("mouseleave", () => { if (Date.now() - tapped > 500) hideTip(); })
        .on("click", ev => { const d = pick(ev); if (!d) return; tapped = Date.now(); tapY = window.scrollY; show(ev, d); });
    } else tipOn(dots, dotTip);
    /* my own assumptions are the one thing this chart is about: a large dot in the colour of the text (red means "contradicted" in the
       charts around this one), ringed with the ground, with a gap before its label */
    const b0 = famP(M.base.prior).alone, b1 = fam(M.base.schools.site).alone;
    svg.append("circle").attr("cx", x(b0)).attr("cy", y(b1)).attr("r", 8).attr("fill", "var(--fg)").attr("stroke", "var(--panel)").attr("stroke-width", 2.5).style("pointer-events", "none");
    tipOn(svg.append("circle").attr("cx", x(b0)).attr("cy", y(b1)).attr("r", finger ? 14 : 9).attr("fill", "transparent"),
      () => `My own assumptions<br>“We’re alone”: <span class="num">${pct(b0)}</span> before looking at the evidence, <span class="num">${pct(b1)}</span> after`);
    /* "no change" names the diagonal from the empty side just below and right of it, clear of the dots and of my own marker */
    const dv = pw < 360 ? 0.5 : 0.82, ncw = tw(svg, "no change", "labs");
    halo(svg.append("text").attr("x", x(dv) + 12).attr("y", y(dv) + 14).attr("class", "labs").text("no change"));
    /* the label of my own marker stands in the nearest space that is clear of every dot, of the diagonal and of the notes, and a short
       leader ties it to the marker, so that no dot shows through the words. The full wording is tried first, then the short one */
    const mx = x(b0), my = y(b1), R = (narrow ? 3.2 : 3.6) + 3, P = S.map(d => [x(pr(d)), y(po(d))]);
    const blocked = [[x(dv) + 8, y(dv), x(dv) + 16 + ncw, y(dv) + 18]].concat(narrow ? [] : [[nx - 12, ny - 22, x(1), y(0)]]);
    const free = b => b[0] >= x(0) + 4 && b[2] <= x(1) - 2 && b[1] >= y(1) + 2 && b[3] <= y(0) - 4
      && (y.invert(b[3]) - x.invert(b[2]) > 0.025 || x.invert(b[0]) - y.invert(b[1]) > 0.025)
      && !P.some(q => q[0] > b[0] - R && q[0] < b[2] + R && q[1] > b[1] - R && q[1] < b[3] + R)
      && !blocked.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
    let spot = null;
    ["my own assumptions", "mine"].forEach(str => {
      if (spot) return;
      const w = tw(svg, str, "anno");
      for (let r = 20, far = 240; r <= far; r += 4) for (let a = -180; a < 180; a += 10) {
        const ca = Math.cos(a * Math.PI / 180), sa = Math.sin(a * Math.PI / 180), cx = mx + ca * (r + w / 2 * Math.abs(ca)), cy = my + sa * (r + 9 * Math.abs(sa)), b = [cx - w / 2, cy - 9, cx + w / 2, cy + 7];
        if (!free(b)) continue;
        /* the leader runs from the rim of the marker to the nearest point of the label; a place whose leader crosses fewer dots is preferred */
        const ex = Math.max(b[0] - 3, Math.min(mx, b[2] + 3)), ey = Math.max(b[1], Math.min(my, b[3])), len = Math.hypot(ex - mx, ey - my) || 1, ux = (ex - mx) / len, uy = (ey - my) / len;
        const hit = P.filter(q => { const t = Math.max(11, Math.min(len, (q[0] - mx) * ux + (q[1] - my) * uy)); return Math.hypot(q[0] - mx - t * ux, q[1] - my - t * uy) < R - 1; }).length;
        const cost = len + hit * 14;
        if (!spot || cost < spot.cost) spot = { str, cost, b, x1: mx + ux * 11, y1: my + uy * 11, x2: ex, y2: ey, len };
        far = Math.min(far, r + 28);          // a little further out is searched too, for a place whose leader crosses fewer dots
      }
    });
    if (spot) {
      if (spot.len > 13) svg.append("line").attr("x1", spot.x1).attr("y1", spot.y1).attr("x2", spot.x2).attr("y2", spot.y2).attr("stroke", "var(--fg)").attr("stroke-width", 1).style("pointer-events", "none");
      halo(svg.append("text").attr("x", spot.b[0]).attr("y", spot.b[3] - 3).attr("class", "anno").style("pointer-events", "none").text(spot.str));
    } else halo(svg.append("text").attr("x", mx + 18).attr("y", my + 4.5).attr("class", "anno").style("pointer-events", "none").text("mine"));
    const note = svg.append("text").attr("x", nx).attr("y", ny).attr("class", "anno");
    noteLines.forEach(([t, dy], i) => note.append("tspan").attr("x", nx).attr("dy", i ? dy : 0).text(t));
  }
  /* ---------- "Your answer": exact re-weighting of the model's cells ---------- */
  const C = F.cells;
  function cellPosterior(marg, school) {
    const dims = C.dims, shape = C.shape, base = C.base_marginals, n = CL.length + C.extra.length;
    const rat = dims.map(d => base[d].map((b, i) => (b > 0 ? marg[d][i] / b : 0)));
    const out = new Array(n).fill(0), rows = C.schools[school], idx = new Array(dims.length).fill(0);
    for (let k = 0; k < rows.length; k++) {
      let r = 1; for (let d = 0; d < dims.length; d++) r *= rat[d][idx[d]];
      if (r) { const row = rows[k]; for (let j = 0; j < n; j++) out[j] += r * row[j]; }
      for (let d = dims.length - 1; d >= 0; d--) { if (++idx[d] < shape[d]) break; idx[d] = 0; }
    }
    const tot = d3.sum(out.slice(0, CL.length));
    return { post: Object.fromEntries(CL.map((c, j) => [c, out[j] / tot])), alone: out[CL.length] / tot };
  }
  function mDist(mean) {          // tilt the base distribution of candidate steps to a requested mean
    const b = C.base_marginals.m; let lo = 0.01, hi = 100;
    const f = r => { const w = b.map((v, i) => v * Math.pow(r, i)); const s = d3.sum(w); return w.map(v => v / s); };
    for (let it = 0; it < 60; it++) { const mid = Math.sqrt(lo * hi), w = f(mid), mu = d3.sum(w, (v, i) => v * i); if (mu < mean) lo = mid; else hi = mid; }
    return f(Math.sqrt(lo * hi));
  }
  let DEF = {}, playSchool = "site", mineKey = "", playSaid = null, playNote = null, sayTimer;
  /* slider readouts show the value that is set: 0 reads "0%", and each readout has enough decimals for one step of its slider to change it.
     The steps of the second slider are chosen so that its default, the model's mean of 1.34 candidate steps, lies on the grid.
     end: how the two ends of the track are labelled, where that differs from the read-out. */
  const pc = v => Math.round(v * 100) + "%";
  const rowName = key => { const r = CAMP_ROWS.find(d => d[0] === key); return r ? r[1] : key; };
  const CAMPS_LINK = "<a href=\"#ft-camps\">the first chart in the section “It comes down to what you assume”</a>";
  const SL = [
    { id: "fast", label: "Life starts easily on a habitable planet", min: 0.02, max: 0.98, step: 0.01, fmt: pc, note: "The chance that life starts on most habitable planets while they stay habitable, instead of rarely or almost never." },
    { id: "mmean", label: "Average number of hard steps on the way to us", min: 0.2, max: 3.4, step: 0.02, fmt: v => (+v).toFixed(2), end: v => String(+v),
      note: "Hard steps are evolutionary leaps so unlikely that they might happen only once, if at all, such as the first complex cells. This slider sets how many there were on average. Published estimates of four to six also count the origin of life, which this slider leaves out." },
    { id: "barrier", label: "A barrier stops every civilization from spreading", min: 0, max: 0.9, step: 0.01, fmt: pc, note: "The chance that no civilization, including us, can keep spreading from star to star." },
    { id: "cc", label: "All spreading is hard to spot", min: 0, max: 0.8, step: 0.01, fmt: pc, note: "The chance that physics or economics forces every spacefaring civilization to keep a presence so thin that we would not notice it." },
    { id: "stealth", label: "Everyone hides on purpose", min: 0, max: 0.3, step: 0.005, fmt: v => (v * 100).toFixed(1) + "%", end: pc, note: "The chance of the “zoo hypothesis”, in which every civilization agrees to stay out of our sight. Someone would have to enforce it, so it is all or nothing. This slider and “All spreading is hard to spot” cannot add up to more than 98%." },
    { id: "cap", label: "Rocky planets stop being habitable within 15 billion years", min: 0.05, max: 0.95, step: 0.01, fmt: pc, note: "The chance that rocky planets stop being habitable within about 15 billion years, instead of staying habitable as long as their stars shine. On the “our existence proves nothing” view this slider moves the odds by less than half a point. It matters on the “we’re an average civilization” and “you’re an average person” views." },
  ];
  /* each preset is my own settings with one slider changed. Three of them reproduce a row of the chart of other people's assumptions
     (which counts with Earth as a given), and "No barrier" reproduces the left-hand end of the second panel of the chart that changes one assumption at a time */
  const PRESETS = [
    { id: "mine", label: "My values", set: {}, note: "My own assumptions, which give the three answers at the top of the page." },
    { id: "easy60", label: "Life starts easily: 60%", set: { fast: 0.6 }, row: "Life starts easily (chemistry optimist)" },
    { id: "easy90", label: "Life starts easily: 90%", set: { fast: 0.9 }, row: "Life starts easily, 90% sure" },
    { id: "nobarrier", label: "No barrier", set: { barrier: 0 }, note: "No barrier to spreading at all, with everything else as I set it." },
    { id: "hide20", label: "Everyone hides: 20%", set: { stealth: 0.2 }, row: "Zoo sympathiser" },
  ];
  const OWN_NOTE = "Your own settings.";
  const presetNote = (p, school) => p.note || `The same as the row “${rowName(p.row)}” in ${CAMPS_LINK}.` + (school !== "site" ? " That chart uses the “our existence proves nothing” view." : "");
  const FAM_SHORT = { alone: "We’re alone", stuck: "Never left home", spread: "Spread out" };
  const slider = id => document.getElementById("sl-" + id);
  function drawPlay() {
    if (!slider(SL[0].id)) return;
    const s = {}; SL.forEach(d => { s[d.id] = +slider(d.id).value; });
    /* "all expansion is low-footprint" and "everyone hides" share one budget of 98%. Where the two would pass it, the hiding slider is
       moved back to the value that is used, so its thumb and its read-out never show a setting the model ignores */
    const st = Math.max(0, Math.min(s.stealth, 0.98 - s.cc)), bm = C.base_marginals;
    if (st < s.stealth) { slider("stealth").value = st; s.stealth = +slider("stealth").value; }
    SL.forEach(d => { d3.select("#out-" + d.id).text(d.fmt(s[d.id])); slider(d.id).setAttribute("aria-valuetext", d.fmt(s[d.id])); });
    const marg = { fast: [1 - s.fast, s.fast], m: mDist(s.mmean), barrier: [1 - s.barrier, s.barrier], regime: [1 - s.cc - st, s.cc, st], cap: [1 - s.cap, s.cap], hazard: bm.hazard };
    const r = cellPosterior(marg, playSchool), P = v => pctS(v, playSchool), mine = M.base.schools[playSchool], approx = playSchool === "sia";
    /* the bar carries its numbers and the key under it carries the seven names once; nothing under the bar shifts while a slider is dragged.
       The thin bar under it is the same picture with my own assumptions, from the model's pooled result; it changes only with the way of counting */
    const W = cw("#play-bar-yours"), narrow = W < 620;
    verdictBar("#play-bar-yours", [{ label: "With your assumptions", values: r.post, approx }], { bh: narrow || window.innerHeight < 520 ? 32 : 44, nonum: approx, aria: "Probability of each explanation with your assumptions" });
    if (mineKey !== playSchool + W) { mineKey = playSchool + W; verdictBar("#play-mine", [{ label: "With my assumptions", values: mine.posterior, approx }], { bh: 12, nonum: true, focus: false, aria: "Probability of each explanation with my assumptions" }); }
    /* the three answers in the order of the top of the page, the leading one large; beside each, what my own assumptions give */
    const g = famP(r.post), g0 = fam(mine), lead = FAM.reduce((a, f) => (g[f[0]] > g[a[0]] ? f : a))[0];
    FAM.forEach(([k]) => { const el = d3.select("#pa-" + k).classed("lead", k === lead); el.select(".pa-n").text(P(g[k])); el.select(".pa-m").text("I get " + P(g0[k])); d3.select("#ro-" + k).text(P(g[k])); });
    d3.select("#play-none").text(P(r.alone));
    d3.select("#play-none-mine").text(mine.alone == null ? "" : " (I get " + P(mine.alone) + ")");
    /* under the buttons, the note on the way of counting in force: the sentences the top of the page gives for the same button (read from
       the page, so the two cannot drift apart) and, under "crowded universes count more", the panel's own sentence after them. Earth as a
       given has no note. The note stands after the buttons, so nothing above it moves when it appears or changes length */
    const note = d3.select("#play-note"), heroNote = document.querySelector(`#hero-school-note [data-school="${playSchool}"]`);
    if (playNote === null) playNote = note.empty() ? "" : note.text();
    const noted = playSchool === "site" ? "" : [heroNote ? heroNote.textContent.trim() : "", approx ? playNote : ""].filter(Boolean).join(" ");
    if (!note.empty()) { note.attr("hidden", noted ? null : true); if (note.text() !== (noted || playNote)) note.text(noted || playNote); }
    /* under "crowded universes count more" the first two sliders change nothing: they are dimmed, and say so to a screen reader */
    SL.slice(0, 2).forEach(d => { const el = slider(d.id), box = el.closest(".slider"); if (approx) el.setAttribute("aria-disabled", "true"); else el.removeAttribute("aria-disabled"); if (box) box.classList.toggle("off", approx); });
    /* so are the presets that move only those two sliders: pressed, they would change no answer */
    const idle = SL.slice(0, 2).map(d => d.id), moves = p => Object.keys(p.set);
    d3.selectAll("#sliders .preset-row button").each(function () {
      const p = PRESETS.find(q => q.id === this.getAttribute("data-preset")), off = approx && !!p && moves(p).length > 0 && moves(p).every(k => idle.includes(k));
      this.classList.toggle("off", off); if (off) this.setAttribute("aria-disabled", "true"); else this.removeAttribute("aria-disabled");
    });
    /* for a screen reader: the leading answer and the plain line, said once the sliders have rested (each slider says its own value, and the
       panel's numbers are not a live region), with the panel's own sentence on the two sliders that have stopped mattering. Nothing is
       said when the panel is first drawn, or drawn again with the same answers */
    const say = `The leading answer is “${FAM.find(f => f[0] === lead)[1].toLowerCase()}”, at ${spoken(P(g[lead]))}. The chance that no other civilization has ever arisen in the Milky Way is ${spoken(P(r.alone))}.` + (approx && playNote ? " " + playNote : "");
    if (playSaid === null) playSaid = say;
    else if (say !== playSaid) { playSaid = say; clearTimeout(sayTimer); sayTimer = setTimeout(() => { const el = document.getElementById("play-status"); if (el) el.textContent = say; }, 700); }
    /* a preset button is pressed while the sliders stand exactly where it puts them */
    const at = p => SL.every(d => Math.abs(s[d.id] - (p.set[d.id] != null ? p.set[d.id] : DEF[d.id])) < d.step / 2), on = PRESETS.find(at);
    d3.selectAll("#sliders .preset-row button").attr("aria-pressed", function () { return !!on && this.getAttribute("data-preset") === on.id; });
    /* while every slider stands at my value the reader's numbers are mine, and the "I get" lines would print each number a second time:
       they are then kept out of sight, and a screen reader does not read them. They keep their room, so nothing moves when they come back */
    d3.selectAll("#play-lead .pa-m, #play-none-mine").style("visibility", on && on.id === "mine" ? "hidden" : null);
    const pn = d3.select("#play-preset-note"), pk = on ? on.id + playSchool : "own";
    if (pn.attr("data-k") !== pk) pn.attr("data-k", pk).html(on ? presetNote(on, playSchool) : OWN_NOTE);
    hush();   // the thin bar is one image, and it is drawn here whenever the way of counting changes
  }
  /* The panel's markup in the page is #play-bar, #play-legend, #play-lead, #play-none, #play-note, #sliders, #play-school and #play-reset.
     The script fills them and adds: inside #play-bar the bar for the reader's settings (#play-bar-yours) and a one-line read-out of the
     three answers (#play-readout), which stays in view while the sliders are moved (the stylesheet pins #play-bar at every width); after #play-bar the thin bar for
     my own assumptions (#play-mine); inside #play-lead the three answers; inside #sliders the preset buttons, and for each slider a tick
     at my value and labels at the two ends of its track. */
  function buildPlay() {
    if (!C) { d3.select("#play").style("display", "none"); return; }
    /* a redraw (a new window width, late fonts) builds the sliders again: they are left where the reader put them */
    const bm = C.base_marginals, keep = SL.map(d => (slider(d.id) ? slider(d.id).value : null));
    DEF = { fast: bm.fast[1], mmean: d3.sum(bm.m, (v, i) => v * i), barrier: bm.barrier[1], cc: bm.regime[1], stealth: bm.regime[2], cap: bm.cap[1] };
    const bar = d3.select("#play-bar"); bar.selectAll("*").remove(); mineKey = "";
    bar.append("div").attr("id", "play-bar-yours");
    const ro = bar.append("p").attr("class", "play-readout").attr("id", "play-readout").attr("aria-hidden", "true");
    FAM.forEach(([k, , color]) => { const e = ro.append("span"); e.append("i").style("background", color); e.append("span").text(FAM_SHORT[k]); e.append("b").attr("class", "num").attr("id", "ro-" + k); });
    if (!document.getElementById("play-mine")) bar.node().insertAdjacentHTML("afterend", "<div id=\"play-mine\"></div>");
    legend("#play-legend", CL);
    /* the paragraph that held "Leading answer" now holds the three answers and nothing else; the one after it becomes a plain line with the fixed
       short name of its quantity. Both keep their ids. Only a paragraph is rewritten, so a page that wraps these ids differently is left alone */
    const lead = d3.select("#play-lead"), none = document.getElementById("play-none");
    if (!lead.empty()) {
      const lp = lead.node().parentNode;
      if (lp.tagName === "P") { Array.from(lp.childNodes).forEach(n => { if (n !== lead.node()) lp.removeChild(n); }); d3.select(lp).classed("play-answers", true); }
      lead.selectAll("*").remove(); lead.text("");
      FAM.forEach(([k, name, color]) => { const e = lead.append("span").attr("class", "pa").attr("id", "pa-" + k).style("border-color", color); e.append("span").attr("class", "pa-n num"); e.append("span").attr("class", "pa-t").text(name); e.append("span").attr("class", "pa-m"); });
    }
    d3.select("#play-none-mine").remove();
    if (none) {
      const np = none.parentNode;
      if (np.tagName === "P") { Array.from(np.childNodes).forEach(n => { if (n !== none) np.removeChild(n); }); np.insertBefore(document.createTextNode("No other civilization has ever arisen in the Milky Way: "), none); d3.select(np).classed("play-noneline", true); }
      none.insertAdjacentHTML("afterend", "<span id=\"play-none-mine\"></span>");
    }
    const box = d3.select("#sliders"); box.selectAll("*").remove();
    const pre = box.append("div").attr("class", "presets");
    pre.append("span").attr("class", "tag").attr("id", "play-preset-label").text("Set the sliders to");
    const row = pre.append("div").attr("class", "preset-row").attr("role", "group").attr("aria-labelledby", "play-preset-label");
    PRESETS.forEach(p => row.append("button").attr("type", "button").attr("data-preset", p.id).attr("aria-pressed", false).text(p.label)
      .on("click", () => { SL.forEach(d => { slider(d.id).value = p.set[d.id] != null ? p.set[d.id] : DEF[d.id]; }); drawPlay(); }));
    const pn = pre.append("p").attr("class", "preset-note");
    pn.append("span").attr("id", "play-preset-note");
    const tk = pn.append("span").attr("class", "tickkey"); tk.append("i"); tk.append("span").text("The tick under each track marks my value.");
    SL.forEach(d => {
      const w = box.append("div").attr("class", "slider"), end = d.end || d.fmt;
      const lab = w.append("label").attr("for", "sl-" + d.id); lab.append("span").text(d.label); lab.append("output").attr("id", "out-" + d.id).attr("aria-live", "off");   // the slider says its own value (aria-valuetext); the read-out is not said again
      const tr = w.append("div").attr("class", "track");
      tr.append("input").attr("type", "range").attr("id", "sl-" + d.id).attr("min", d.min).attr("max", d.max).attr("step", d.step).attr("value", DEF[d.id]).attr("aria-describedby", "note-" + d.id).on("input", drawPlay);
      /* the thumb is 24 px wide and its centre travels from 12 px inside one end of the track to 12 px inside the other */
      tr.append("i").attr("class", "mine-tick").attr("aria-hidden", "true").style("left", `calc(12px + (100% - 24px) * ${((DEF[d.id] - d.min) / (d.max - d.min)).toFixed(4)})`);
      const ends = w.append("div").attr("class", "ends").attr("aria-hidden", "true"); ends.append("span").text(end(d.min)); ends.append("span").text(end(d.max));
      w.append("small").attr("id", "note-" + d.id).html(d.note + ` <span class="mine-val">My value: ${d.fmt(DEF[d.id])}.</span>`);
    });
    SL.forEach((d, i) => { if (keep[i] != null) slider(d.id).value = keep[i]; });
    /* A way of counting can change the height of what stands above these buttons when they stand after the sliders (the line under the
       presets grows). The button that was pressed is then kept where it is in the window: the page is
       scrolled by whatever the browser's own scroll anchoring has not already taken up */
    const steady = (el, fn) => { const y0 = el ? el.getBoundingClientRect().top : 0; fn(); if (!el || !el.isConnected) return; const dy = el.getBoundingClientRect().top - y0; if (Math.abs(dy) >= 1) window.scrollBy(0, dy); };
    const schoolButtons = () => segmented("#play-school", SCHOOL, playSchool, k => steady(document.querySelector("#play-school button[aria-pressed=true]"), () => { playSchool = k; drawPlay(); playReserve(); }));
    schoolButtons();
    /* Reset puts back my assumptions and the way of counting the page uses, Earth as a given */
    d3.select("#play-reset").on("click", function () { steady(this, () => { SL.forEach(d => { slider(d.id).value = DEF[d.id]; }); playSchool = "site"; schoolButtons(); drawPlay(); playReserve(); }); });
    drawPlay();
  }

  /* ---------- the count: expected number of civilisations ever in the Galaxy ---------- */
  function drawNever() {
    const h = C && C.N_ever_hist; if (!h) return;
    const W = cw("#never"), narrow = W < 620, m = { l: 1, r: narrow ? 8 : 24, t: 62, b: 50 }, e = h.edges, lo = e[0];
    /* the chart's two numbers: the share of the probability that lies below one civilisation, before and after the evidence */
    const below = arr => d3.sum(arr.filter((v, i) => e[i + 1] <= 0)) / d3.sum(arr), b0 = below(h.prior), b1 = below(h.site);
    const svg = mk("#never", W, 100, `The chance of each expected number of other civilizations ever to arise in the Milky Way, before looking at the evidence and after. The chance that the expected number is below one is ${spoken(pct(b0))} before looking at the evidence and ${spoken(pct(b1))} after`);
    const x = d3.scaleLinear([lo, 12], [m.l, W - m.r]);
    /* each side of the dividing line is named with its share, before and after. The long wording is used where both sides have room
       for it (the right-hand side then takes two lines, and the top margin grows); otherwise the short one, on one line */
    const longL = `fewer than one: a ${pct(b0)} chance before the evidence, ${pct(b1)} after`, longR = ["more than one:", `${pct(1 - b0)} before, ${pct(1 - b1)} after`];
    const shortL = `fewer than one: ${pct(b0)} → ${pct(b1)}`, shortR = `more than one: ${pct(1 - b0)} → ${pct(1 - b1)}`;
    const full = !narrow && tw(svg, longL, "anno") <= x(0) - 14 && d3.max(longR, l => tw(svg, l, "anno")) <= W - 2 - x(0) - 12;
    /* on the narrowest phones the two short wordings do not fit side by side, and "fewer than one" takes the line above */
    const stack = !full && tw(svg, shortL, "anno") + tw(svg, shortR, "anno") + 16 > W - m.r - m.l;
    if (full || stack) m.t = 78;
    const H = (narrow ? 300 : 340) + m.t - 62, y = d3.scaleLinear([0, d3.max(h.site.concat(h.prior)) * 1.1], [H - m.b, m.t]);
    svg.attr("viewBox", `0 0 ${W} ${H}`);
    svg.append("rect").attr("x", x(lo)).attr("width", x(0) - x(lo)).attr("y", m.t).attr("height", H - m.b - m.t).attr("fill", "var(--lim)").attr("opacity", 0.08);
    svg.append("line").attr("x1", x(lo)).attr("x2", x(12)).attr("y1", y(0)).attr("y2", y(0)).attr("stroke", "var(--line)");
    (narrow ? [-60, -40, -20, 0] : [-60, -50, -40, -30, -20, -10, 0, 10]).forEach(v => { svg.append("line").attr("x1", x(v)).attr("x2", x(v)).attr("y1", y(0)).attr("y2", y(0) + 5).attr("stroke", "var(--line)"); const t = svg.append("text").attr("x", x(v)).attr("y", H - m.b + 21).attr("text-anchor", "middle"); t.append("tspan").text(v === 0 ? "1" : "10"); if (v !== 0) t.append("tspan").attr("dy", -6).style("font-size", "12.5px").text(String(v).replace("-", "−"));
      /* the first label stays inside the drawing where its tick is close to the left edge */
      let half = 0; try { half = t.node().getComputedTextLength() / 2; } catch (err) { half = 0; } if (x(v) - half < 1) t.attr("x", half + 1); });
    svg.append("text").attr("x", (m.l + W - m.r) / 2).attr("y", H - 8).attr("text-anchor", "middle").attr("class", "labs").text(narrow ? "Expected number of other civilizations, ever" : "Expected number of other civilizations ever to arise in the Milky Way");
    if (full) {
      svg.append("text").attr("x", x(0) - 12).attr("y", m.t - 10).attr("text-anchor", "end").attr("class", "anno").text(longL);
      label(svg, longR, x(0) + 12, m.t - 27, W, "anno", "start", 17);
    } else {
      /* the short wording: "more" ends on the right-hand edge, and "fewer than one" ends left of the dividing line, or left of "more" where that reaches across it */
      const rx = W - m.r, rw = tw(svg, shortR, "anno");
      svg.append("text").attr("x", rx).attr("y", m.t - 10).attr("text-anchor", "end").attr("class", "anno").text(shortR);
      svg.append("text").attr("x", stack ? x(0) - 10 : Math.min(x(0) - 10, rx - rw - 16)).attr("y", stack ? m.t - 27 : m.t - 10).attr("text-anchor", "end").attr("class", "anno").text(shortL);
    }
    svg.append("line").attr("x1", x(0)).attr("x2", x(0)).attr("y1", full ? m.t - 40 : m.t - 6).attr("y2", H - m.b).attr("stroke", "var(--fg2)");
    const step = arr => { let d = `M${x(e[0])},${y(0)}`; for (let i = 0; i < arr.length; i++) d += `L${x(e[i])},${y(arr[i])}L${x(e[i + 1])},${y(arr[i])}`; return d + `L${x(e[e.length - 1])},${y(0)}`; };
    svg.append("path").attr("d", step(h.site)).attr("fill", "var(--lim)").attr("opacity", 0.3);
    svg.append("path").attr("d", step(h.site)).attr("fill", "none").attr("stroke", "var(--lim)").attr("stroke-width", 2);
    svg.append("path").attr("d", step(h.prior)).attr("fill", "none").attr("stroke", "var(--fg2)").attr("stroke-width", 1.5).attr("stroke-dasharray", "4 3");
    /* the key stands on the text edge: a dashed line before the evidence, the filled shape after */
    const lg = svg.append("g").attr("transform", "translate(0,14)"), kx = 28 + tw(svg, "before the evidence", "labs") + 18;
    lg.append("line").attr("x1", 0).attr("x2", 22).attr("y1", 0).attr("y2", 0).attr("stroke", "var(--fg2)").attr("stroke-width", 1.5).attr("stroke-dasharray", "4 3");
    lg.append("text").attr("x", 28).attr("y", 4.5).attr("class", "labs").text("before the evidence");
    lg.append("rect").attr("x", kx).attr("y", -6).attr("width", 22).attr("height", 12).attr("fill", "var(--lim)").attr("fill-opacity", 0.3).attr("stroke", "var(--lim)").attr("stroke-width", 2);
    lg.append("text").attr("x", kx + 29).attr("y", 4.5).attr("class", "labs").text("after");
    if (h.site[0] > 0.002) svg.append("text").attr("x", x(lo) + 5).attr("y", y(h.site[0]) - 9).attr("class", "annos").text("← this bar holds everything smaller");
  }
  /* ---------- what future observations would do ---------- */
  const FUT_NAME = {
    "Independent origin of life confirmed in the Solar System": "A second origin of life is announced in the Solar System",
    "Thorough search finds no second origin in the Solar System": "A thorough search of the Solar System finds no second origin of life",
    "HWO: 25 habitable-zone planets, at least one biosignature": "A chemical sign of life is reported on one of 25 nearby rocky planets",
    "HWO: 25 habitable-zone planets, no biosignature": "No chemical sign of life on 25 nearby rocky planets",
    "Earth-level technosignatures excluded for the nearest million stars": "No technology like ours at the nearest million stars",
    "Earth-level technosignatures excluded for the whole Galaxy": "No technology like ours anywhere in the Milky Way",
    "Thorough Solar System artefact survey finds nothing": "A thorough search of the Solar System for artifacts finds nothing",
    "Sustained interstellar expansion shown feasible for us": "Lasting settlement between the stars shown to be possible",
    "Sustained interstellar expansion shown to be common (over 1 civilisation in 1000)": "Lasting settlement shown to be common (more than 1 civilization in 1,000 manages it)",
    "Sustained interstellar expansion shown infeasible": "Lasting settlement between the stars shown to be impossible for everyone",
    "M-dwarf planets shown habitable": "Planets of red dwarfs shown to be habitable",
    "M-dwarf planets shown dead": "Planets of red dwarfs shown to be dead",
    "Rocky planets shown to stay habitable beyond 15 Gyr": "Rocky planets shown to stay habitable past 15 billion years",
    "Rocky planets shown to lose habitability within 15 Gyr": "Rocky planets shown to stop being habitable within 15 billion years",
  };
  function futureRows() {
    const b = fam(M.base.schools.site);
    return Object.keys(M.future).map(k => ({ key: k, name: FUT_NAME[k] || k, f: fam(M.future[k].schools.site), p: M.future[k].schools.site.predictive }))
      .map(d => ({ ...d, move: Math.abs(d.f.alone - b.alone) + Math.abs(d.f.stuck - b.stuck) + Math.abs(d.f.spread - b.spread) })).sort((a, c) => c.move - a.move);
  }
  window.FERMI_UI.futureRows = futureRows;
  function drawFuture() {
    const b = fam(M.base.schools.site), allRows = futureRows();
    const W = cw("#future-chart"), narrow = W < 860;
    /* on a narrow chart each row is as tall as three lines of text, and a row whose three dots sit on their marks says nothing: there only the
       results that move some answer by more than three points are drawn (0.03 is also the threshold for printing a value beside its
       dot), and a closing line counts the rest. The description below still carries every row */
    const rows = narrow ? allRows.filter(d => ["alone", "stuck", "spread"].some(k => Math.abs(d.f[k] - b[k]) > 0.03)) : allRows, more = allRows.length - rows.length;
    /* the description carries every row: the three answers after each discovery, and the forecast chance of the discovery */
    const svg = mk("#future-chart", W, 100, "How each possible discovery would move the three answers, and how likely each discovery is. "
      + `Now: we’re alone ${spoken(pct(b.alone))}, they never left home ${spoken(pct(b.stuck))}, they spread out ${spoken(pct(b.spread))}. `
      + allRows.map(d => `${d.name}: we’re alone ${spoken(pct(d.f.alone))}, never left home ${spoken(pct(d.f.stuck))}, spread out ${spoken(pct(d.f.spread))}. I give this result a chance of ${spoken(pct(d.p))}`).join(". ") + ".");
    /* the row labels start on the text edge: above their rows on a narrow chart, otherwise in a column as wide as their longest line */
    rows.forEach(d => { d.ls = even(svg, d.name, narrow ? W - 4 : Math.min(W * 0.34, 316), "lab"); });
    const fr = Math.ceil(tw(svg, "How likely", "rowlab")) + 2, m = { l: narrow ? 0 : widest(svg, rows.flatMap(d => d.ls).map(l => [l, "lab"])) + 14, r: narrow ? fr + 8 : fr + 34, t: 50, b: 10 };
    /* on a wide chart each column keeps room at its left for the values that stand left of their dots */
    const cwid = (W - m.l - m.r) / 3, fx = W - m.r + (narrow ? 6 : 14), pad = narrow ? 10 : 24;
    /* each column is headed by the answer it shows: the full name where it fits the column on one or two lines, the short one otherwise */
    const fit = names => names.map(n => lines(svg, n, cwid - pad - 4, "rowlab")), ok = hs => hs.every(ls => ls.length <= 2 && ls.every(l => tw(svg, l, "rowlab") <= cwid - pad - 4));
    const long = fit(["We’re alone", "They never left home", "They spread out"]), heads = ok(long) ? long : fit(["We’re alone", "Never left home", "Spread out"]), hl = d3.max(heads, ls => ls.length);
    m.t = 34 + 16 * hl;
    /* a narrow row is as tall as its label needs; a wide row has room for a label of two lines */
    let yy = m.t; rows.forEach(d => { d.y0 = yy; d.h = narrow ? d.ls.length * 16 + 52 : 40; d.y = yy + (narrow ? d.h - 20 : d.h / 2); yy += d.h; });
    /* the closing line, on as many lines as it needs */
    const NUM = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
    const rest = more ? even(svg, `${NUM[more] || more} other result${more > 1 ? "s" : ""} would move no answer by more than 3 points.`, W - 4, "labs") : [];
    if (more) { label(svg, rest, 0, yy + 20, W - 4, "labs"); yy += 18 + rest.length * 16; }
    const H = yy + m.b; svg.attr("viewBox", `0 0 ${W} ${H}`);
    const cols = [["alone", "var(--c-rare)"], ["stuck", "var(--c-stuck)"], ["spread", "var(--c-unnot)"]];
    svg.append("text").attr("x", fx).attr("y", 14).attr("class", "rowlab").text("How likely");
    svg.append("text").attr("x", fx).attr("y", 30).attr("class", "labs").text("I think it is");
    cols.forEach(([k, color], j) => {
      const x0 = m.l + j * cwid, x = d3.scaleLinear([0, 1], [x0 + pad, x0 + cwid - (narrow ? 14 : 26)]);
      label(svg, heads[j], x0 + pad, 14, cwid, "rowlab");
      if (!narrow) svg.append("line").attr("x1", x(b[k])).attr("x2", x(b[k])).attr("y1", m.t - 12).attr("y2", H - m.b).attr("stroke", "var(--fg3)").attr("stroke-dasharray", "2 3");
      const now = "now " + Math.round(b[k] * 100) + "%";
      svg.append("text").attr("x", k === "alone" ? Math.max(x(b[k]), x0 + tw(svg, now) + 1) : x(b[k])).attr("y", m.t - 16).attr("text-anchor", k === "alone" ? "end" : "start").text(now);
      rows.forEach(d => {
        const y = d.y, px = x(d.f[k]);
        svg.append("line").attr("x1", x(0)).attr("x2", x(1)).attr("y1", y).attr("y2", y).attr("class", "gridline");
        if (narrow) svg.append("line").attr("x1", x(b[k])).attr("x2", x(b[k])).attr("y1", y - 9).attr("y2", y + 9).attr("stroke", "var(--fg3)");
        svg.append("line").attr("x1", x(b[k])).attr("x2", px).attr("y1", y).attr("y2", y).attr("stroke", color).attr("stroke-width", 3);
        svg.append("circle").attr("cx", px).attr("cy", y).attr("r", 5.5).attr("fill", color);
        let edge = d.edge == null ? -Infinity : d.edge; d.edge = px + 6;
        if (Math.abs(d.f[k] - b[k]) > 0.03) {
          /* the new value stands beside its dot, on the side away from the present value. A value near the left end of its column may
             reach into the gap before the column, as far as the last thing drawn in this row; only where there is no room at all does it go above the dot */
          const str = pct(d.f[k]), w = tw(svg, str, "lab"), right = d.f[k] > b[k], beside = !narrow && (right ? px + 9 + w <= x0 + cwid - 3 : px - 9 - w >= Math.max(x0 + (j ? -19 : 3), edge + 6));
          if (beside) { svg.append("text").attr("x", px + (right ? 9 : -9)).attr("y", y + 4.5).attr("text-anchor", right ? "start" : "end").attr("class", "lab").text(str); if (right) d.edge = px + 9 + w; }
          else svg.append("text").attr("x", Math.max(x0 + 2 + w / 2, Math.min(px, x0 + cwid - 2 - w / 2))).attr("y", y - 10).attr("text-anchor", "middle").attr("class", "lab").text(str);
        }
      });
    });
    rows.forEach(d => {
      label(svg, d.ls, 0, narrow ? d.y0 + 14 : d.y + 5 - (d.ls.length - 1) * 8, W, "lab");
      /* a hairline leads from the end of each name to its row of dots, so the eye can cross the label column */
      if (!narrow) { const lw = widest(svg, d.ls.map(l => [l, "lab"])); if (lw + 10 < m.l + pad - 2) svg.append("line").attr("class", "gridline").attr("x1", lw + 10).attr("x2", m.l + pad).attr("y1", d.y).attr("y2", d.y); }
      svg.append("text").attr("x", fx).attr("y", d.y + 5).attr("class", "val").text(pct(d.p));
    });
  }
  /* the third answer changes length with the button pressed; room is kept for the longest of the four states, so that the buttons below the
     answers stay where they are. The sentence the buttons change stands under them (see the stylesheet) and needs no room kept. The trial
     drawings change the three answers only: they leave the chart alone, and that sentence too, so a screen reader is not read all four
     wordings. Draws the header as well */
  function heroReserve() {
    const cards = document.querySelector(".family-cards"), keep = heroSchool; let h = 0;
    if (cards) cards.style.minHeight = "";
    Object.keys(HERO_LEAD).forEach(k => { heroSchool = k; drawHero(true); if (cards) h = Math.max(h, cards.offsetHeight); });
    heroSchool = keep; drawHero();
    if (cards) cards.style.minHeight = h + "px";
  }

  /* the line under the preset buttons changes with the settings; room is kept for its longest wording under the way of counting in force,
     so that the sliders below it do not move under the finger when a slider leaves a preset. The three answers need no such care:
     exactly one of them is large, and the stylesheet gives every row the height of the large one */
  function playReserve() {
    const sp = document.getElementById("play-preset-note"), p = sp && sp.parentNode; if (!p || !C) return;
    const keep = sp.innerHTML; let h = 0;
    p.style.minHeight = "";
    PRESETS.map(q => presetNote(q, playSchool)).concat([OWN_NOTE]).forEach(t => { sp.innerHTML = t; h = Math.max(h, p.getBoundingClientRect().height); });
    sp.innerHTML = keep; p.style.minHeight = Math.ceil(h) + "px";
  }

  /* the header is drawn at once (the numbers in the text are already filled, by bind.js) and the other charts in turns, in the order of the page */
  function panel() { buildPlay(); playReserve(); }
  const ALL = [heroReserve, drawEvidence, drawWaterfall, drawCamps, drawLevers, drawScan, panel, drawSchools, drawNever, drawFuture, drawForecasts];
  function init() {
    segmented("#hero-school", SCHOOL, heroSchool, k => { heroSchool = k; drawHero(); });
    const run = paced(ALL, 1);
    run(DIRECT);
    /* everything is drawn again, in turns; the panel keeps the sliders where the reader put them */
    const rerun = () => run();
    /* The answer bar of the panel is pinned to the top of the window. A slider or a button that lies under the bar counts as in view,
       so the browser does not scroll when the keyboard reaches it; it is then brought clear of the bar (a slider with its label).
       Only for the keyboard: a pointer cannot reach what the bar covers, and a tap on a button half under the bar should not move the page */
    let byKey = false;
    document.addEventListener("keydown", () => { byKey = true; }, true);
    document.addEventListener("pointerdown", () => { byKey = false; }, true);
    document.addEventListener("focusin", ev => {
      const bar = document.getElementById("play-bar"), t = ev.target;
      if (!byKey || mute || !bar || !t || !t.closest || !t.closest("#play figure") || bar.contains(t)) return;
      requestAnimationFrame(() => {
        const b = bar.getBoundingClientRect(), r = (t.closest(".slider") || t).getBoundingClientRect();
        if (document.activeElement === t && b.top < 1 && r.top < b.bottom + 8 && r.bottom > b.top) window.scrollBy(0, r.top - b.bottom - 8);
      });
    });
    /* after the Back button the browser puts the slider thumbs back where the reader left them, between load and pageshow; the numbers are then drawn again from the thumbs */
    if (C) window.addEventListener("pageshow", drawPlay);
    /* the layouts measure their text, so the charts are drawn once more if the web fonts arrive after the first drawing */
    const probe = () => { const s = d3.select("#hero-bar svg"); return s.empty() ? 0 : Math.round(tw(s, "The quick brown fox 0123456789", "rowlab") + tw(s, "The quick brown fox 0123456789", "anno")); };
    let font = probe();
    const refont = () => { const now = probe(); if (now !== font) { font = now; rerun(); } else { drawn(heroReserve); playReserve(); } };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refont);
    window.addEventListener("load", refont);
    let rt, lastW = window.innerWidth;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (window.innerWidth === lastW) return; lastW = window.innerWidth; rerun(); }, 150); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
