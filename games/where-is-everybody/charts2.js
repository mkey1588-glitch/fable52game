/* Study charts drawn from the original data analyses. Needs d3 v7, window.FERMI and window.FERMI_UI (charts1.js). */
(function () {
  const F = window.FERMI, UI = window.FERMI_UI;
  /* ---------- shared drawing helpers: every chart is drawn at the width of its container ---------- */
  const NARROW = 620, IDS = ["#flyby", "#headstart", "#fp-hist", "#kiii-limits", "#seti", "#timeline", "#bmax", "#rank", "#brains"];
  const cw = sel => { const n = document.querySelector(sel); return Math.max(300, Math.min(1040, (n && n.clientWidth) || 1040)); };
  /* the height is set by done() once the chart knows how many lines its wrapped labels took */
  const mk = (sel, W, aria) => d3.select(sel).html("").append("svg").attr("viewBox", `0 0 ${W} 300`).attr("role", "img").attr("aria-label", aria);
  const done = (svg, W, H) => svg.attr("viewBox", `0 0 ${W} ${Math.ceil(H)}`);
  /* measured text width (the svg is already in the page); falls back to an estimate if the browser will not measure */
  function tw(svg, str, cls) { const t = svg.append("text").attr("class", cls || null).attr("opacity", 0).text(str); let w = 0; try { w = t.node().getComputedTextLength(); } catch (e) { w = 0; } t.remove(); return w || str.length * 6.6; }
  function wrap(svg, str, width, cls) { const out = []; let cur = ""; String(str).split(" ").forEach(w => { const nxt = (cur + " " + w).trim(); if (cur && tw(svg, nxt, cls) > width) { out.push(cur); cur = w; } else cur = nxt; }); if (cur) out.push(cur); return out; }
  /* text, wrapped to o.w if given; returns the number of lines. o: w, cls, anchor, lh, fill, halo, up (grow upward from y) */
  function put(svg, str, x, y, o = {}) {
    const ls = Array.isArray(str) ? str : (o.w ? wrap(svg, str, o.w, o.cls) : [str]), lh = o.lh || 15;
    /* a label never takes the pointer, so that a mark lying under it still opens its tooltip */
    const t = svg.append("text").attr("x", x).attr("y", o.up ? y - (ls.length - 1) * lh : y).attr("text-anchor", o.anchor || "start").attr("class", o.cls || null).style("pointer-events", "none");
    if (o.fill) t.style("fill", o.fill);
    if (o.size) t.style("font-size", o.size + "px");
    if (o.halo) t.attr("stroke", "var(--panel)").attr("stroke-width", 3.5).attr("stroke-linejoin", "round").style("paint-order", "stroke");
    ls.forEach((l, i) => t.append("tspan").attr("x", x).attr("dy", i ? lh : 0).text(l));
    return ls.length;
  }
  function xTicks(svg, x, y, ticks, fmt) { ticks.forEach(t => { svg.append("line").attr("x1", x(t)).attr("x2", x(t)).attr("y1", y).attr("y2", y + 5).attr("stroke", "var(--line)"); if (fmt) svg.append("text").attr("x", x(t)).attr("y", y + 18).attr("text-anchor", "middle").text(fmt(t)); }); }
  function yGrid(svg, y, x0, x1, ticks, fmt) { ticks.forEach(t => { svg.append("line").attr("class", "gridline").attr("x1", x0).attr("x2", x1).attr("y1", y(t)).attr("y2", y(t)); if (fmt) svg.append("text").attr("x", x0 - 6).attr("y", y(t) + 4).attr("text-anchor", "end").text(fmt(t)); }); }
  /* a power of ten with a raised exponent that stays readable on a phone */
  function pow(svg, e, x, y, anchor) { const t = svg.append("text").attr("x", x).attr("y", y).attr("text-anchor", anchor || "middle"); if (e === 0) { t.text("1"); return t; } t.append("tspan").text("10"); t.append("tspan").attr("dy", -6).style("font-size", "12.5px").text(String(e).replace("-", "−")); return t; }
  /* a key drawn as a list under (or inside) a plot: items = [[swatch(g), text]]; returns the y below the last line */
  function key(svg, items, x, y, width, o = {}) {
    items.forEach(([sw, str]) => { sw(svg.append("g").attr("transform", `translate(${x},${y})`)); y += put(svg, str, x + 28, y + 4, { w: width - 28, cls: o.cls || "labs", halo: o.halo }) * 15 + 5; });
    return y;
  }
  /* colour by job: blue (--lim) is the measured series, grey is context, and red (--sig) marks the one thing a chart is about.
     Amber (--alt) and purple (--aux) are a second and a third series, used only where a caption names them. A label that has to
     carry its series' colour is set in the darker text token of that colour (--limtext, --alttext, --auxtext, --sigtext). */
  const swSq = (fill, op, edge) => g => g.append("rect").attr("y", -6).attr("width", 18).attr("height", 12).attr("fill", fill).attr("opacity", op == null ? 1 : op).attr("stroke", edge || null);
  /* the red zone of a chart: a solid tint of the signal red with a red edge, the same in the light and the dark theme */
  const ZONE = "var(--c-excl-tint)";
  const swLine = (color, dot) => g => { g.append("line").attr("x1", 0).attr("x2", 20).attr("stroke", color).attr("stroke-width", 2.5); if (dot) g.append("circle").attr("cx", 10).attr("r", 4).attr("fill", color); };
  const swDot = (color, r) => g => g.append("circle").attr("cx", 9).attr("r", r || 4.5).attr("fill", color);
  const swText = str => g => g.append("text").attr("x", 9).attr("y", 4.5).attr("text-anchor", "middle").attr("class", "val").text(str);
  /* the shared tooltip (hover on a desktop, tap on a phone; after a tap it stays up for as long as its words take to
     read). Every chart on the page uses the one in FERMI_UI, so that there is a single timer for the single tooltip */
  const tipOn = UI.tipOn;
  /* invisible, finger-sized targets over small marks, so the details open on hover and on tap */
  const hits = (svg, data, cx, cy, r, html) => tipOn(svg.append("g").selectAll("circle").data(data).join("circle").attr("cx", cx).attr("cy", cy).attr("r", r).attr("fill", "transparent"), html);
  /* the words of a tooltip without its markup, for the aria-label of a mark that can take the keyboard */
  const say = h => h.replace(/<br>/g, ". ").replace(/<[^>]+>/g, "").replace(/\.\. /g, ". ");
  /* a mark that opens its tooltip on hover, on tap and from the keyboard (Tab to it; Escape closes), as the rows of the camps chart do */
  const tipKey = (sel, html) => (UI.tipFocus ? UI.tipFocus(tipOn(sel, html), html).attr("role", "img").attr("aria-label", d => say(html(d))) : tipOn(sel, html));
  const span = g => { const r = +g.toFixed(2); return r < 1 ? Math.round(r * 1000) + " million years" : r + " billion years"; };
  const ago = g => (g > 0 ? span(g) + " ago" : g < 0 ? "in " + span(-g) : "today");

  /* ---------- the rain of stars: every catalogued close passage within a million years ---------- */
  function drawFlyby() {
    const f = F.flyby; if (!f) return;
    const W = cw("#flyby"), nar = W < NARROW, m = { l: nar ? 24 : 34, r: nar ? 6 : 24, t: 28 }, ph = nar ? 280 : 346, yb = m.t + ph;
    /* the catalogue's distances are in parsecs; everything the reader sees is in light years, the unit the text uses */
    const LY = 3.2616, svg = mk("#flyby", W, "Stars passing within about 33 light years of the Sun, from one million years ago to one million years from now, by date and closest distance");
    const x = d3.scaleLinear([-1, 1], [m.l, W - m.r]), y = d3.scaleLinear([0, 10], [yb, m.t]);
    /* a date in the tooltip and the list: "in 189,000 years", "666,000 years ago" (the data are in millions of years, shown to the nearest thousand) */
    const whenPass = t => { const yrs = d3.format(",")(Math.round(Math.abs(t) * 1000) * 1000) + " years"; return t < 0 ? yrs + " ago" : "in " + yrs; };
    yGrid(svg, y, m.l, W - m.r, [0, 10, 20, 30].map(v => v / LY), d => Math.round(d * LY));
    put(svg, "Closest approach, in light years", 0, 12, { cls: "labs" });
    const xl = W < 400 ? { "-1": "1 million years ago", 0: "now", 1: "in 1 million years" } : { "-1": "1 million years ago", "-0.5": "500,000 years ago", 0: "now", 0.5: "in 500,000 years", 1: "in 1 million years" };
    (W < 840 ? [-1, 0, 1] : [-1, -0.5, 0, 0.5, 1]).forEach(d => svg.append("text").attr("x", x(d)).attr("y", yb + 18).attr("text-anchor", d === -1 ? "start" : d === 1 ? "end" : "middle").text(xl[d]));
    svg.append("rect").attr("x", m.l).attr("width", W - m.l - m.r).attr("y", y(1)).attr("height", y(0) - y(1)).attr("fill", ZONE);
    svg.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y(1)).attr("y2", y(1)).attr("stroke", "var(--sig)");
    svg.append("line").attr("x1", x(0)).attr("x2", x(0)).attr("y1", m.t).attr("y2", yb).attr("stroke", "var(--fg3)").attr("stroke-dasharray", "2 4");
    const r = d3.scaleLinear([15, 0], nar ? [1.3, 3.6] : [1.1, 4.2]).clamp(true), rad = i => r(f.MG[i] == null ? 10 : f.MG[i]);
    const idx = d3.range(f.t.length).sort((a, b) => f.d[b] - f.d[a]);
    svg.append("g").style("pointer-events", "none").selectAll("circle").data(idx).join("circle").attr("cx", i => x(f.t[i])).attr("cy", i => y(f.d[i])).attr("r", rad)
      .attr("fill", i => (f.d[i] < 1 ? "var(--sig)" : "var(--lim)")).attr("opacity", i => (f.d[i] < 1 ? 1 : 0.6));
    hits(svg, idx, i => x(f.t[i]), i => y(f.d[i]), nar ? 8 : 6, i => `Closest approach <span class="num">${(f.d[i] * LY).toFixed(1)} light years</span><br>${whenPass(f.t[i])}<br>Speed relative to the Sun <span class="num">${f.v[i]} kilometers a second</span>`);
    svg.append("circle").attr("cx", x(0)).attr("cy", y(0)).attr("r", 6).attr("fill", "var(--fg)").attr("stroke", "var(--panel)").attr("stroke-width", 2);
    put(svg, "Sun", x(0) + 10, y(0) - 8, { cls: "anno", halo: true });
    let H = yb + 30;
    if (nar) H = key(svg, [[swSq(ZONE, 1, "var(--sig)"), "within 3.3 light years, about where the Sun’s comet cloud ends"]], 1, yb + 42, W - 4) + 2;
    else put(svg, "within 3.3 light years, about where the Sun’s comet cloud ends", W - m.r - 8, y(1) - 7, { cls: "anno", anchor: "end", halo: true });
    done(svg, W, H);
    /* the ten closest passes as a list, for readers who cannot point at a dot. It is this chart's own fold: found again by its data-chart
       attribute on a redraw, so it keeps its open state, and placed straight after the caption, as the timeline's list is */
    const fig = d3.select(document.querySelector("#flyby").closest("figure"));
    let alt = fig.select("details[data-chart='flyby']");
    if (alt.empty()) { alt = fig.append("details").attr("class", "alt").attr("data-chart", "flyby"); const cap = fig.select("figcaption").node(); if (cap) cap.after(alt.node()); alt.append("summary").text("The closest passes, as a list"); }
    alt.selectAll("ol").remove();
    const ol = alt.append("ol");
    d3.range(f.t.length).sort((a, b) => f.d[a] - f.d[b]).slice(0, 10).forEach(i => ol.append("li").text(`${(f.d[i] * LY).toFixed(1)} light years${f.d[i] > 1 ? " (just outside the red band)" : ""}, ${whenPass(f.t[i])}, at ${f.v[i]} kilometers a second relative to the Sun`));
  }

  /* ---------- who had a head start ---------- */
  function drawHeadstart() {
    const h = F.headstart; if (!h) return;
    /* the data come in 0.25 Gyr bins counted back from today (lo = 0 is the present). They are drawn in 0.5 Gyr bins, with
       everything older than 13 Gyr in one bar. The eight youngest source bins (0 to 2 Gyr ago) hold one flat, assumed value. */
    const SUN = 4.57, STEP = 0.5, OLD = 13, ASSUMED = 2, bins = [];
    h.lo.forEach((lo, i) => { const k = lo >= OLD - 1e-9 ? OLD : Math.floor(lo / STEP + 1e-9) * STEP; let b = bins.find(d => d.lo === k); if (!b) bins.push(b = { lo: k, hi: k + STEP, v: 0 }); b.v += h.all[i]; });
    bins.forEach(b => { b.fold = b.lo === OLD; b.assumed = b.hi <= ASSUMED + 1e-9; b.older = b.lo >= SUN - 0.12; b.sun = b.lo < SUN && b.hi > SUN; });
    /* the share of the plotted stars that are older than the Sun; the source bin that contains the Sun's age is split in proportion */
    const older = d3.sum(h.lo, (lo, i) => h.all[i] * Math.min(1, Math.max(0, (h.hi[i] - SUN) / (h.hi[i] - lo)))) / d3.sum(h.all), olderPc = Math.round(older * 100) + "%";
    const W = cw("#headstart"), nar = W < 820, m = { l: nar ? 30 : 40, r: nar ? 6 : 24, t: 34 }, ph = nar ? 220 : 258, yb = m.t + ph;
    const svg = mk("#headstart", W, "When the Sun-like stars at the Sun’s distance from the center of the Milky Way formed. Each bar is the share of stars that formed in one span of half a billion years, and the stars older than the Sun are picked out");
    const x = d3.scaleLinear([OLD + STEP, 0], [m.l, W - m.r]), ymax = d3.max(bins, b => b.v) * 1.1, y = d3.scaleLinear([0, ymax], [yb, m.t]);
    /* the one bar that the Sun's age falls inside changes colour at the Sun's line, so that the highlighted area is the share quoted */
    const bx = b => x(b.hi) + (b.fold ? 0 : 1), bw = b => Math.max(x(b.lo) - x(b.hi) - (b.fold ? 4 : 2), 1);
    const sb = bins.find(b => b.sun), cut = sb ? Math.min(1, Math.max(0, (x(SUN) - bx(sb)) / bw(sb))) : 0, gr = svg.append("defs").append("linearGradient").attr("id", "hs-sun");
    [["var(--lim)", 1], ["var(--fg3)", 0.45]].forEach(([c, o]) => gr.append("stop").attr("offset", cut).style("stop-color", c).style("stop-opacity", o));
    /* assumed bars are drawn as dashed outlines; hatching is kept for what the evidence contradicts in the model charts */
    const dashed = s => s.attr("fill", "var(--fg3)").attr("fill-opacity", 0.1).attr("stroke", "var(--fg3)").attr("stroke-width", 1.25).attr("stroke-dasharray", "3 3");
    yGrid(svg, y, m.l, W - m.r, d3.range(0, ymax, 0.02), v => Math.round(v * 100) + "%");
    put(svg, "Share of stars per bar", 0, 12, { cls: "labs" });
    xTicks(svg, x, yb, [0, 2, 4, 6, 8, 10, 12], d => d);
    let H = yb + 38 + put(svg, "How long ago the star formed, in billions of years (each bar is half a billion years)", (m.l + W - m.r) / 2, yb + 38, { w: W - m.l - m.r, cls: "labs", anchor: "middle" }) * 15;
    const pc = v => (v * 100).toFixed(1) + "%";
    tipOn(svg.append("g").selectAll("rect").data(bins).join("rect").attr("x", bx).attr("width", bw).attr("y", b => y(b.v)).attr("height", b => y(0) - y(b.v))
      .attr("fill", b => (b.sun ? "url(#hs-sun)" : b.older ? "var(--lim)" : "var(--fg3)")).attr("fill-opacity", b => (b.sun || b.older ? 1 : 0.45)).each(function (b) { if (b.assumed) dashed(d3.select(this)); }),
      b => (b.fold ? `Formed 13 billion years ago or earlier (the age models go no further back): <span class="num">${pc(b.v)}</span> of stars` : `Formed ${b.lo} to ${b.hi} billion years ago: <span class="num">${pc(b.v)}</span> of stars${b.assumed ? "<br>This share is assumed, not measured" : ""}`));
    svg.append("line").attr("x1", x(SUN)).attr("x2", x(SUN)).attr("y1", m.t - 8).attr("y2", yb).attr("stroke", "var(--fg)").attr("stroke-width", 1.5);
    put(svg, "the Sun forms", x(SUN) + 8, m.t + 2, { cls: "anno" });
    const fold = bins.find(b => b.fold), fx = (x(fold.hi) + x(fold.lo)) / 2 - 2, fn = put(svg, nar ? ["13 or older", "(as far as age", "models go)"] : "13 or older (as far as age models go)", m.l + 3, m.t + 6, { cls: "labs", w: nar ? 84 : 200, fill: "var(--fg)" });
    svg.append("line").attr("x1", fx).attr("x2", fx).attr("y1", m.t + 6 + (fn - 1) * 15 + 5).attr("y2", y(fold.v) - 4).attr("stroke", "var(--fg3)");
    const swAssumed = g => dashed(g.append("rect").attr("y", -6).attr("width", 18).attr("height", 12));
    if (nar) H = key(svg, [[swSq("var(--lim)"), `formed before the Sun: ${olderPc} of this sample, by 4 billion years on average`], [swSq("var(--fg3)", 0.45), "younger than the Sun"], [swAssumed, "assumed, not measured"]], 1, H + 10, W - 4) + 2;
    else {
      /* the headline sits in the clear space left of the tallest bar; it takes a second line where one line would not fit */
      const head = `${olderPc} of this sample formed before the Sun`, room = x(8.1) - x(11.9), one = tw(svg, head, "anno") <= room;
      /* the notes stand in the band under the top guide line, clear of it and of the next one */
      const ny = y(d3.max(d3.range(0, ymax, 0.02))) + 20;
      const hn = put(svg, one ? head : [`${olderPc} of this sample`, "formed before the Sun"], x(10), ny, { cls: "anno", anchor: "middle", lh: 17 });
      put(svg, "by 4 billion years on average", x(10), ny + hn * 17, { cls: "annos", anchor: "middle" });
      put(svg, "younger than the Sun", x(3.3), ny, { cls: "labs", anchor: "middle" });
      /* the key sits just above the tallest bar that lies under it */
      const lw = tw(svg, "assumed, not measured", "labs"), lx = W - m.r - lw - 26, ly = d3.min(bins.filter(b => x(b.lo) > lx - 4), b => y(b.v)) - 16;
      swAssumed(svg.append("g").attr("transform", `translate(${lx},${ly})`)); put(svg, "assumed, not measured", lx + 26, ly + 4, { cls: "labs" });
    }
    done(svg, W, H);
  }

  /* ---------- fundamental plane: is any galaxy missing its starlight? ---------- */
  function drawFP() {
    const d = F.fp; if (!d) return;
    const W = cw("#fp-hist"), nar = W < 800, m = { l: nar ? 46 : 52, r: nar ? 8 : 24, t: nar ? 64 : 50 }, ph = nar ? 240 : 294, CUT = Math.log10(0.25);
    const svg = mk("#fp-hist", W, "The number of elliptical and lenticular (lens-shaped) galaxies at each brightness, compared with the brightness that their size and the speeds of their stars predict. Almost none are faint enough to be missing three quarters of their light");
    /* the heading names the log scale in words; where it needs a second line the plot starts that much lower */
    const dy = (put(svg, "Galaxies per bar (each step up is ten times more)", 0, 12, { cls: "labs", w: W - 4 }) - 1) * 15;
    m.t += dy;
    const yb = m.t + ph, x = d3.scaleLinear([-1.2, 0.8], [m.l, W - m.r]), y = d3.scaleLog([0.6, d3.max(d.counts) * 2], [yb, m.t]);
    yGrid(svg, y, m.l, W - m.r, [1, 10, 100, 1000, 10000], d3.format(","));
    svg.append("rect").attr("x", x(-1.2)).attr("width", x(CUT) - x(-1.2)).attr("y", m.t).attr("height", ph).attr("fill", ZONE);
    /* enough decimals that the two ends of one bar never print as the same number */
    const times = e => { const v = Math.pow(10, e); return (v * 100).toFixed(v < 0.0995 ? 1 : 0) + "%"; };
    const n = d.counts.length, mid = i => (d.edges[i] + d.edges[i + 1]) / 2;
    svg.append("g").style("pointer-events", "none").selectAll("rect").data(d3.range(n).filter(i => d.counts[i] > 0)).join("rect").attr("x", i => x(d.edges[i]) + 0.5).attr("width", i => Math.max(x(d.edges[i + 1]) - x(d.edges[i]) - 1, 1))
      /* a bin is red when its centre is in the red zone: the zone ends at log10(0.25) = -0.602, a hair inside the bin edge at -0.6 */
      .attr("y", i => y(d.counts[i])).attr("height", i => yb - y(d.counts[i])).attr("fill", i => (mid(i) < CUT ? "var(--ex)" : "var(--lim)"));
    const fr = nar ? [[0, "none"], [0.5, "half"], [0.75, "75%"], [0.9, "90%"]] : [[0, "as bright as predicted"], [0.5, "half missing"], [0.75, "75% missing"], [0.9, "90% missing"]];
    if (nar) put(svg, "Share of starlight missing:", m.l, 34 + dy, { cls: "labs" });
    /* the guide at three quarters missing is the edge of the red zone, so it is drawn solid and red; the others are dotted */
    fr.forEach(([f, lab]) => { const xx = x(Math.log10(1 - f)), edge = f === 0.75; svg.append("line").attr("x1", xx).attr("x2", xx).attr("y1", m.t - 6).attr("y2", yb).attr("stroke", edge ? "var(--ex)" : "var(--fg3)").attr("stroke-dasharray", edge ? null : "2 4"); put(svg, lab, xx, m.t - 12, { cls: "labs", anchor: "middle" }); });
    /* the bottom axis says in words what its logarithmic steps mean */
    xTicks(svg, x, yb, [-1, -0.5, 0, 0.5], v => ({ "-1": "10× fainter", "-0.5": nar ? "" : "3× fainter", "0": "as predicted", "0.5": "3× brighter" })[v]);
    let H = yb + 38 + put(svg, "Brightness compared with what the galaxy’s size and the speeds of its stars predict", (m.l + W - m.r) / 2, yb + 38, { w: W - m.l - m.r, cls: "labs", anchor: "middle" }) * 15;
    if (nar) H = key(svg, [[swSq(ZONE, 1, "var(--ex)"), "a galaxy missing three quarters of its light would be here"]], 1, H + 10, W - 4) + 2;
    /* the note stands between the 90% and the 75% guide and wraps inside them, so that no guide line runs through the words */
    else put(svg, "a galaxy missing three quarters of its light would be here", x(-1) + 9, m.t + 18, { cls: "anno", w: x(CUT) - x(-1) - 18, lh: 17 });
    /* the tooltip opens anywhere in a bar's column, not only on the bar. On a phone a bar is about 3 px wide, too narrow for a
       finger, so there the columns are taken in groups at least 12 px wide and the tooltip gives the group's total. No group
       straddles the edge of the red zone */
    const bw = x(d.edges[1]) - x(d.edges[0]), coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches, k = nar || coarse ? Math.max(1, Math.ceil(12 / bw)) : 1;
    const cut = Math.max(0, d3.range(n).findIndex(i => mid(i) >= CUT)), groups = [];
    for (let b = cut; b > 0; b -= k) groups.unshift([Math.max(0, b - k), b]);
    for (let a = cut; a < n; a += k) groups.push([a, Math.min(n, a + k)]);
    tipOn(svg.append("g").selectAll("rect").data(groups).join("rect").attr("x", g => x(d.edges[g[0]])).attr("width", g => x(d.edges[g[1]]) - x(d.edges[g[0]])).attr("y", m.t).attr("height", ph).attr("fill", "transparent"),
      g => { const c = d3.sum(d.counts.slice(g[0], g[1])); return `${c ? `<span class="num">${d3.format(",")(c)}</span> ${c === 1 ? "galaxy" : "galaxies"}` : "No galaxies"} at ${times(d.edges[g[0]])} to ${times(d.edges[g[1]])} of the predicted brightness`; });
    done(svg, W, H);
  }

  /* an upper-limit mark: a bar with an arrow pointing down from it */
  function arrow(g, x, y, color, len = 16) {
    g.append("line").attr("x1", x - 6).attr("x2", x + 6).attr("y1", y).attr("y2", y).attr("stroke", color).attr("stroke-width", 2);
    g.append("line").attr("x1", x).attr("x2", x).attr("y1", y).attr("y2", y + len).attr("stroke", color).attr("stroke-width", 1.5);
    g.append("path").attr("d", `M${x - 4},${y + len - 5}L${x},${y + len}L${x + 4},${y + len - 5}`).attr("fill", "none").attr("stroke", color).attr("stroke-width", 1.5);
  }
  function drawLimits() {
    const d = F.fp; if (!d) return;
    const W = cw("#kiii-limits"), nar = W < NARROW, m = { l: nar ? 40 : 46, r: nar ? 8 : 176 }, ph = nar ? 250 : 290;
    /* the chart is a group and not one image, because each arrow can take the keyboard and reads out its own limit */
    const svg = mk("#kiii-limits", W, "The largest share of galaxies that can have a given fraction of their starlight missing, for 114,000 elliptical and lenticular (lens-shaped) galaxies and 9,400 gas-rich spirals. Each arrow marks the largest share the data allow (a 95% confidence limit). Press Tab, then the arrow keys, to move between arrows").attr("role", "group");
    const mt = 15 + put(svg, "Largest share of galaxies that could be missing this much light (each step up is ten times more)", 0, 12, { cls: "labs", w: W - 4 }) * 15, yb = mt + ph;
    const x = d3.scaleLinear(nar ? [0.27, 0.955] : [0.28, 0.93], [m.l, W - m.r]), y = d3.scaleLog([8e-4, 1], [yb, mt]);
    yGrid(svg, y, m.l, W - m.r, [0.001, 0.01, 0.1, 1], v => +(v * 100).toPrecision(1) + "%");
    xTicks(svg, x, yb, [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9], v => Math.round(v * 100) + "%");
    let H = yb + 38 + put(svg, "Share of the galaxy’s starlight that is missing", (m.l + W - m.r) / 2, yb + 38, { w: W - m.l - m.r, cls: "labs", anchor: "middle" }) * 15;
    const fp = s => d.limits.filter(r => r.sample === s && r.kind === "conservative" && r.q95 != null && r.q95 < 1 && r.N_eff >= 40).map(r => ({ f: r.f, v: r.q95 }));
    /* two samples, two lines, each named once. A line is told from the other by more than its hue: the first is solid, the second
       dotted. (A smaller southern-sky sample of ellipticals, the 6dF Galaxy Survey, gives weaker limits and is not drawn.) */
    const series = [
      { color: "var(--lim)", text: "var(--limtext)", side: -1, name: "114,000 ellipticals and lenticulars", short: "ellipticals", of: "these elliptical and lenticular (lens-shaped) galaxies", pts: fp("SDSS-MGS own (unclipped)") },
      { color: "var(--alt)", text: "var(--alttext)", side: 1, dash: "2 4", name: "9,400 gas-rich spirals", short: "spirals", of: "these spiral galaxies", pts: (F.tf || []).map(r => ({ f: r.f_min, v: r.UL95_fraction })) },
    ].filter(s => s.pts.length);
    /* where two arrows at the same abscissa would overlap, move them 8 px apart sideways so that both can be seen */
    const all = []; series.forEach(s => s.pts.forEach(p => { p.s = s; p.x = x(p.f); p.y = y(p.v); all.push(p); }));
    all.forEach(p => { if (all.some(q => q !== p && q.f === p.f && Math.abs(q.y - p.y) < 24)) p.x += p.s.side * 8; });
    series.forEach(s => {
      svg.append("path").attr("d", d3.line().x(p => p.x).y(p => p.y)(s.pts)).attr("fill", "none").attr("stroke", s.color).attr("stroke-width", 2).attr("stroke-dasharray", s.dash || null);
      s.pts.forEach(p => arrow(svg, p.x, p.y, s.color));
    });
    const pcv = v => +(v * 100).toPrecision(2) + "%";
    /* the one reading the text quotes is marked: a guide at three quarters missing (the axis has no tick there) and, on a desktop,
       the value printed over the arrow of the large sample of ellipticals and over the arrow of the spirals, each in the text colour
       of its line. On a phone the arrows stand too close for a number between them, so the two values
       are written beside the top of the guide, each after a short name for its sample and in the same text colour */
    const gx = x(0.75), quoted = [series[0], series[series.length - 1]].map(s => s.pts.find(p => p.f === 0.75)).filter(p => p);
    if (quoted.length) {
      svg.insert("line", "path").attr("x1", gx).attr("x2", gx).attr("y1", mt + 18).attr("y2", yb).attr("stroke", "var(--fg3)").attr("stroke-dasharray", "2 4");
      put(svg, "three quarters missing", gx, mt + 12, { cls: "labs", anchor: "middle" });
      if (!nar) quoted.forEach(p => put(svg, pcv(p.v), gx + 5, p.y - 9, { cls: "val", fill: p.s.text, halo: true }));
      else quoted.forEach((p, i) => { const v = pcv(p.v), ty = mt + 35 + i * 17; put(svg, v, gx - 7, ty, { cls: "val", anchor: "end", fill: p.s.text }); put(svg, p.s.short, gx - 12 - tw(svg, v, "val"), ty, { cls: "labs", anchor: "end", fill: p.s.text }); });
    }
    tipKey(svg.append("g").selectAll("rect").data(all).join("rect").attr("x", p => p.x - 9).attr("y", p => p.y - 6).attr("width", 18).attr("height", 28).attr("fill", "transparent"),
      p => `<b>${p.s.tip || p.s.name}</b><br>At most <span class="num">${pcv(p.v)}</span> of ${p.s.of} can have ${Math.round(p.f * 100)}% or more of their starlight missing`);
    /* the arrows are one Tab stop: the arrow keys (or Home and End) move between them, from left to right across the plot */
    if (UI.rove) UI.rove(svg.selectAll("rect[role=img]").nodes().sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left));
    if (nar) {
      /* on a phone the names go in a key under the plot; each swatch shows its line's stroke as well as its colour */
      H = key(svg, series.map(s => [g => { g.append("line").attr("x1", 0).attr("x2", 22).attr("y1", -8).attr("y2", -8).attr("stroke", s.color).attr("stroke-width", 2).attr("stroke-dasharray", s.dash || null); arrow(g, 11, -8, s.color, 14); }, s.name]), 1, H + 14, W - 4) + 2;
    } else {
      /* each line is named at its right-hand end, in the text colour of the line and clear of the last column of arrows;
         a name wraps inside the margin, and where two names would meet the lower one moves down */
      const ex = d3.max(all, p => p.x) + 22, ends = series.map(s => { const p = s.pts[s.pts.length - 1], ls = wrap(svg, s.name, (W - ex - 2) * 0.96, "lab"); return { s, ls, h: ls.length * 16, x: ex, y: p.y + 4.5 - (ls.length - 1) * 8 }; }).sort((a, b) => a.y - b.y);
      ends.forEach((e, i) => { if (i && e.y - ends[i - 1].y < ends[i - 1].h + 6) e.y = ends[i - 1].y + ends[i - 1].h + 6; });
      ends.forEach(e => put(svg, e.ls, e.x, e.y, { cls: "lab", fill: e.s.text, lh: 16 }));
    }
    done(svg, W, H);
  }

  /* ---------- sixty years of radio searches ---------- */
  function drawSETI() {
    const s = F.seti; if (!s) return;
    const NSTAR = 7.5e10;          // stars in the study's model of the Galaxy
    /* the left-hand margin holds the counts written out in words. On a desktop the right-hand margin leaves room for the last tick
       label to sit centred under its tick; on a phone that label ends at its tick, and the plot gets the width */
    const W = cw("#seti"), nar = W < 700, m = { l: nar ? 62 : 68, r: nar ? 8 : 30, t: nar ? 46 : 58 }, ph = nar ? 250 : 324, yb = m.t + ph, p10 = e => Math.pow(10, e);
    const svg = mk("#seti", W, "The largest number of always-on radio beacons in the Milky Way that the searches allow, by transmitter power. One curve is for a beacon at any frequency between 1 and 10 gigahertz, the other for one that stays exactly at hydrogen’s natural frequency. Press Tab, then the arrow keys, for the three marked powers").attr("role", "group");
    const x = d3.scaleLog([1e8, 1e28], [m.l, W - m.r]), y = d3.scaleLog([1, 1e13], [yb, m.t]);
    yGrid(svg, y, m.l, W - m.r, [1, 1e3, 1e6, 1e9, 1e12]);
    /* the count of beacons is written out in words; only the watts keep their powers of ten */
    [[0, "1"], [3, "1,000"], [6, "1 million"], [9, "1 billion"], [12, "1 trillion"]].forEach(([e, str]) => put(svg, str, m.l - 6, y(p10(e)) + 4, { anchor: "end" }));
    put(svg, "Beacons allowed in the Milky Way", 0, 12, { cls: "labs" });
    const xt = nar ? [8, 13, 18, 23, 28] : [8, 12, 16, 20, 24, 28];
    xTicks(svg, x, yb, xt.map(p10));
    xt.forEach(e => pow(svg, e, x(p10(e)), yb + 20, e === 8 ? "start" : nar && e === 28 ? "end" : "middle"));
    let H = yb + 40 + put(svg, "Transmitter power in watts, sent out equally in all directions", (m.l + W - m.r) / 2, yb + 40, { w: W - m.l - m.r, cls: "labs", anchor: "middle" }) * 15;
    svg.append("rect").attr("x", m.l).attr("width", W - m.l - m.r).attr("y", m.t).attr("height", y(NSTAR) - m.t).attr("fill", "var(--fg3)").attr("opacity", 0.14);
    const marks = [["A", 2e13, "the Arecibo radio telescope’s radar, if it shone in every direction at once"], ["B", 1.7e17, "all sunlight hitting Earth"], ["C", 3.8e26, "the Sun’s whole output", "The curves count only searches for artificial signals. A beacon this strong would also be one of the brightest sources in ordinary radio maps of the sky, if its frequency fell in a mapped band. The true limit at this power is probably lower."]];
    marks.forEach(([, e]) => svg.append("line").attr("x1", x(e)).attr("x2", x(e)).attr("y1", m.t - 8).attr("y2", yb).attr("stroke", "var(--fg3)").attr("stroke-dasharray", "2 4"));
    svg.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y(NSTAR)).attr("y2", y(NSTAR)).attr("stroke", "var(--fg2)");
    const curves = [["band", "var(--alt)", "beacon at any frequency between 1 and 10 gigahertz"], ["hi", "var(--lim)", "beacon that stays exactly at hydrogen’s natural frequency, where most searches listen"]];
    svg.append("defs").append("clipPath").attr("id", "seti-clip").append("rect").attr("x", m.l).attr("y", m.t).attr("width", W - m.l - m.r).attr("height", ph);
    let cross = 1e8;               // the highest power at which a curve still lies above the one-per-star line
    curves.forEach(([k, color]) => {
      const pts = s.eirp.map((e, i) => [e, s[k][i]]).filter(p => p[1] != null && p[0] <= 1e28);
      pts.forEach(p => { if (p[1] > NSTAR) cross = Math.max(cross, p[0]); });
      svg.append("path").attr("clip-path", "url(#seti-clip)").attr("d", d3.line().x(p => x(p[0])).y(p => y(Math.max(p[1], 1)))(pts)).attr("fill", "none").attr("stroke", color).attr("stroke-width", 2.5);
    });
    /* the two notes on the one-per-star line go in a gap between the dotted marker lines, so that no line runs through
       them: the right-most gap that takes the note on one line, failing that on two, failing that on three */
    const gaps = d3.pairs([m.l].concat(marks.map(d => x(d[1])), [W - m.r])).map(([a, b]) => ({ a: a + 6, b: b - 6 })).reverse();
    const note = (str, up, from) => {
      const fits = (g, n) => { const ls = wrap(svg, str, g.b - g.a, "anno"); return ls.length <= n && ls.every(l => tw(svg, l, "anno") <= g.b - g.a); };
      const ok = gaps.filter(g => g.a >= from), g = [1, 2, 3].map(n => ok.find(q => fits(q, n))).find(q => q);
      if (g) put(svg, str, g.b, y(NSTAR) + (up ? -8 : 16), { cls: "anno", anchor: "end", w: g.b - g.a, up, lh: 14, halo: true });
    };
    note("one beacon per star (75 billion stars)", false, x(marks[0][1]));
    if (cross > 1e8) note("above this line the searches set no limit", true, x(cross * 4));
    /* hover, tap or Tab to a marker line for what it stands for (on a phone the lines carry letters only) and for the two limits at
       that power, read from the curves at the nearest computed power */
    const at = (k, d) => s[k][d3.minIndex(s.eirp, v => Math.abs(Math.log(v / d[1])))];
    const big = v => (v >= 1e9 ? +(v / 1e9).toPrecision(2) + " billion" : v >= 1e6 ? +(v / 1e6).toPrecision(2) + " million" : d3.format(",")(v < 10 ? Math.round(v) : +v.toPrecision(2)));
    tipKey(svg.append("g").selectAll("rect").data(marks).join("rect").attr("x", d => x(d[1]) - 11).attr("y", m.t - 24).attr("width", 22).attr("height", ph + 24).attr("fill", "transparent"),
      d => "<b>" + d[2].charAt(0).toUpperCase() + d[2].slice(1) + "</b><br>At this power the searches allow at most " + big(at("band", d)) + " beacons at any frequency, or " + big(at("hi", d)) + " on hydrogen’s frequency" + (d[3] ? "<br>" + d[3] : ""));
    /* the three marker lines are one Tab stop, with the arrow keys between them */
    if (UI.rove) UI.rove(svg.selectAll("rect[role=img]").nodes().sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left));
    if (nar) {
      marks.forEach(([a, e]) => put(svg, a, x(e), m.t - 12, { anchor: "middle", cls: "val" }));
      H = key(svg, curves.map(([, color, name]) => [swLine(color), name]), 1, H + 10, W - 4);
      H = key(svg, marks.map(([a, , name]) => [swText(a), name]), 1, H + 4, W - 4) + 2;
    } else {
      marks.forEach(([a, e, name]) => put(svg, name, x(e) + (a === "B" ? -3 : 3), m.t - 14, { cls: "labs", anchor: a === "B" ? "start" : "end", w: 210, up: true, lh: 14 }));
      /* the two curves are named in the clear band between two gridlines, right of the second marker line */
      const kx = x(1e18);
      key(svg, curves.map(([, color, name]) => [swLine(color), name]), kx, y(1e9) + 17, x(1e26) - kx, { cls: "labs", halo: true });
    }
    done(svg, W, H);
  }

  /* ---------- Earth's own record ---------- */
  function drawTimeline() {
    if (!F.events) return;
    /* corrections to the status and range of single events, by FERMI.events key: the Apex chert structures are the textbook disputed
       case, and published ages for the Moon-forming impact run from about 4.42 to 4.52 billion years. The Apex mark goes first in the
       list, so that the accepted Dresser mark of nearly the same age is drawn on top of it and not hidden under it. */
    const FIX = { apex: { status: "contested" }, moon_impact: { status: "model", lo_Ga: 4.42 } }, UNDER = ["apex"];
    const ev = F.events.map(e => Object.assign({}, e, FIX[e.key])).sort((a, b) => (UNDER.includes(a.key) ? 0 : 1) - (UNDER.includes(b.key) ? 0 : 1));
    const W = cw("#timeline"), nar = W < NARROW, m = { l: nar ? 10 : 150, r: nar ? 12 : 30, t: 6 };
    const rows = [["habitability", "A habitable Earth"], ["life", "Evidence of life"], ["transition", "Milestones"], ["environment", "Oxygen in the air"], ["future", "Biosphere ends"]];
    /* an estimate later than the end of the axis is drawn as an arrowhead just past that end */
    const off = e => e.age_Ga < -2, far = ev.filter(off);
    const svg = mk("#timeline", W, "Timeline of Earth from 4.6 billion years ago to 2 billion years from now. It marks the first evidence of liquid water, the first life as dated from genes, the earliest disputed and undisputed evidence of life, complex cells, animals, humans, and model estimates of the end of the biosphere" + (far.length ? ". An arrowhead at the right-hand end marks an estimate that lies further ahead" : ""));
    /* the row names start on the text edge, in a column as wide as the longest of them */
    if (!nar) m.l = Math.ceil(d3.max(rows, r => tw(svg, r[1], "lab"))) + 22;
    const x = d3.scaleLinear([4.6, -2], [m.l, W - m.r]), ex = e => (off(e) ? W - m.r + 6 : x(e.age_Ga));
    /* the milestones are what the argument is about, so they alone are red; the evidence of life is the measured series; the rest is context */
    const colr = { habitability: "var(--fg2)", life: "var(--lim)", transition: "var(--sig)", environment: "var(--fg2)", future: "var(--fg2)" };
    /* the events named on the chart: key in FERMI.events, label, side (-1 above the row, 1 below), anchor on a desktop, anchor on a phone,
       and for a label above its row that would run into the next label on a phone, how many label rows it is raised there */
    const named = [["zircon_water", "first evidence of liquid water", -1, "start", "start"], ["luca", "first life, dated from genes", -1, "start", "start"], ["dresser", "earliest undisputed fossils", 1, "start", "start"],
      ["leca", "complex cells", -1, "start", "start", 1], ["metazoa_ld26", "animals", -1, "start", "start"], ["sapiens", "humans", 1, "middle", "middle"], ["end_ck92", "end of the biosphere", -1, "start", "end"]]
      .map(([k, label, side, a, an, raise]) => ({ e: ev.find(d => d.key === k), label, side, anchor: x(0) - x(1) < 100 ? an : a, lift: side < 0 && x(0) - x(1) < 100 ? (raise || 0) * 20 : 0 })).filter(d => d.e);
    const yRow = {}; let yy = m.t;
    const top = yy;
    rows.forEach(([k, lab]) => {
      const up = named.some(d => d.e.group === k && d.side < 0), dn = named.some(d => d.e.group === k && d.side > 0);
      if (nar) { put(svg, lab, 1, yy + 13, { cls: "lab" }); yy += 18; }
      yy += (up ? 24 + d3.max(named, d => (d.e.group === k ? d.lift : 0)) : 6) + 7; yRow[k] = yy; yy += 7 + (dn ? 26 : 6) + (nar ? 8 : 4);
    });
    const yb = yy;
    svg.insert("rect", ":first-child").attr("x", x(0)).attr("width", x(-2) - x(0)).attr("y", top).attr("height", yb - top).attr("fill", "var(--fg3)").attr("opacity", 0.1);
    put(svg, "the future", x(0) + 8, top + 14, { cls: "labs" });
    rows.forEach(([k, lab]) => { svg.append("line").attr("class", "gridline").attr("x1", m.l).attr("x2", W - m.r).attr("y1", yRow[k]).attr("y2", yRow[k]); if (!nar) put(svg, lab, 0, yRow[k] + 4.5, { cls: "lab" }); });
    ev.forEach(e => { const c = colr[e.group]; svg.append("line").attr("x1", x(e.hi_Ga)).attr("x2", x(e.lo_Ga)).attr("y1", yRow[e.group]).attr("y2", yRow[e.group]).attr("stroke", c).attr("stroke-width", 2).attr("opacity", 0.55); });
    svg.append("g").style("pointer-events", "none").selectAll("path").data(far).join("path").attr("d", e => `M${ex(e) - 4.5},${yRow[e.group] - 6}L${ex(e) + 4.5},${yRow[e.group]}L${ex(e) - 4.5},${yRow[e.group] + 6}Z`).attr("fill", e => colr[e.group]);
    svg.append("g").style("pointer-events", "none").selectAll("circle").data(ev.filter(e => !off(e))).join("circle").attr("cx", e => x(e.age_Ga)).attr("cy", e => yRow[e.group]).attr("r", 5.5).attr("fill", e => (e.status !== "contested" ? colr[e.group] : "var(--panel)")).attr("stroke", e => colr[e.group]).attr("stroke-width", 2);
    named.forEach(d => {
      const px = x(d.e.age_Ga), py = yRow[d.e.group], w = tw(svg, d.label, "anno");
      let tx = d.anchor === "start" ? px - 4 : d.anchor === "end" ? px + 4 : px;
      const left = d.anchor === "start" ? tx : d.anchor === "end" ? tx - w : tx - w / 2;
      tx += Math.max(2 - left, 0) - Math.max(left + w - (W - 2), 0);
      svg.append("line").attr("x1", px).attr("x2", px).attr("y1", py + d.side * 8).attr("y2", py + d.side * (13 + d.lift)).attr("stroke", "var(--fg2)");
      put(svg, d.label, tx, py + (d.side < 0 ? -16 - d.lift : 25), { cls: "anno", anchor: d.anchor });
    });
    const status = { contested: "disputed", model: "model estimate", accepted: "accepted" };
    const when = g => (g > 0 && g < 0.01 ? d3.format(",")(Math.round(g * 1e6) * 1000) + " years ago" : ago(g));
    /* what each mark is, in plain words (the names in the data are the specialists' shorthand); keyed by FERMI.events key */
    const plain = {
      moon_impact: "The impact that formed the Moon, the earliest point at which a habitable Earth could begin (published ages run from about 4.42 to 4.52 billion years ago)",
      zircon_water: "First evidence of liquid water: a single mineral grain from Jack Hills, Australia, that formed where water was present",
      oceans_cavosie: "Oceans present, read from the oxygen in ancient mineral grains",
      lhb: "A proposed burst of giant impacts that could have sterilized Earth (the Late Heavy Bombardment)",
      luca: "Last common ancestor of all life today (dated from molecular clocks, which read time from the rate at which genes change)",
      zircon_graphite: "Carbon that may have come from living things, sealed inside a mineral grain from Jack Hills, Australia",
      labrador: "Carbon that may have come from living things, in rocks from Saglek, Labrador (the age of the rocks is disputed too)",
      nuvvuagittuq: "Microscopic tubes of iron oxide that may be fossil microbes, in rocks from Nuvvuagittuq, Quebec",
      isua: "Layered structures and carbon that may be traces of life, in rocks from Isua, Greenland",
      dresser: "Earliest undisputed fossils: layered mounds built by microbes in hot-spring deposits of the Dresser Formation, Australia",
      apex: "Microscopic structures in the Apex chert, Australia, whose reading as fossils has been disputed since Brasier and colleagues (2002)",
      oxyphoto: "Photosynthesis that releases oxygen (dated from the rate at which genes change)",
      goe: "The Great Oxidation, when oxygen first built up in the air and stayed",
      mfeca: "The ancestors of mitochondria, which supply the energy of complex cells, split from free-living bacteria (dated from the rate at which genes change)",
      leca: "Complex cells: the last common ancestor of all cells with a nucleus (dated from the rate at which genes change)",
      noe: "A second rise in the oxygen level, with swings up and down",
      metazoa: "Animals: the last common ancestor of all living animals",
      metazoa_ld26: "Origin of animals, dated from the rate at which genes change, with revised limits from fossils",
      embryophyta: "Land plants: the last common ancestor of all living land plants",
      poe: "The oxygen level settles near today’s",
      sapiens: "Humans: the oldest known fossils of our species, from Jebel Irhoud, Morocco",
      end_ck92: "End of the biosphere: plants run out of carbon dioxide (the range shown runs on to the point where Earth is too hot)",
      end_lvb01: "End of the biosphere, in a model where living things speed up the weathering of rock",
      end_omj13: "The last single-celled life dies out in its final refuges (the limit for microbes, not for complex life)",
      end_or21: "Oxygen in the air falls below 1% of today’s level",
      end_gha24: "Land plants die out, in a model where the weathering of rock depends only weakly on temperature",
      end_hmw26: "Plant life ends, in a three-dimensional climate model",
    };
    /* marks in one row that lie under the target of another share its tooltip, oldest first: only the top target can be pointed at */
    const reach = nar ? 10 : 8, near = e => ev.filter(q => q.group === e.group && Math.abs(ex(q) - ex(e)) < reach).sort((a, b) => b.age_Ga - a.age_Ga);
    hits(svg, ev, ex, e => yRow[e.group], reach, e => near(e).map(q => `<b>${plain[q.key] || q.event}</b><br><span class="num words">${when(q.age_Ga)}</span>, ${status[q.status] || q.status}`).join("<br>"));
    /* the list of events is this chart's own fold. It is found again by its data-chart attribute on a redraw and keeps its open
       state; the folds written into the page under the caption are never touched. It sits straight after the caption */
    const fig = d3.select(document.querySelector("#timeline").closest("figure"));
    let alt = fig.select("details[data-chart='timeline']");
    if (alt.empty()) { alt = fig.append("details").attr("class", "alt").attr("data-chart", "timeline"); const cap = fig.select("figcaption").node(); if (cap) cap.after(alt.node()); alt.append("summary").text("The events on this chart, as a list"); }
    alt.selectAll("ul").remove();
    const ul = alt.append("ul"); rows.forEach(([k, lab]) => ev.filter(e => e.group === k).sort((a, b) => b.age_Ga - a.age_Ga).forEach(e => ul.append("li").text(`${lab}: ${plain[e.key] || e.event}, ${when(e.age_Ga)} (${status[e.status] || e.status})`)));
    /* the axis, with its ticks written out in words */
    const words = g => (g === 0 ? "today" : g > 0 ? `${g} billion years ago` : `in ${-g} billion years`);
    /* each label goes on the first of two lines where it fits, most important first; one that fits on neither is left out */
    const tiers = [[], []]; let deep = 0;
    [4, 3, 2, 1, 0, -1, -2].forEach(g => svg.append("line").attr("x1", x(g)).attr("x2", x(g)).attr("y1", yb).attr("y2", yb + 5).attr("stroke", "var(--line)"));
    [0, 4, -1, 2, -2, 1, 3].forEach(g => {
      const w = tw(svg, words(g), "labs"), cx = Math.min(Math.max(x(g), 2 + w / 2), W - 2 - w / 2), a = cx - w / 2 - 7, b = cx + w / 2 + 7;
      const t = tiers.findIndex(used => used.every(u => b < u[0] || a > u[1])); if (t < 0) return;
      tiers[t].push([a, b]); deep = Math.max(deep, t);
      if (t) svg.append("line").attr("x1", x(g)).attr("x2", x(g)).attr("y1", yb + 5).attr("y2", yb + 20).attr("stroke", "var(--line)");
      svg.append("line").attr("x1", x(g)).attr("x2", x(g)).attr("y1", yb).attr("y2", yb + 6).attr("stroke", "var(--fg2)");   // a labelled tick is drawn stronger than an unlabelled one
      put(svg, words(g), cx, yb + 18 + t * 15, { cls: "labs", anchor: "middle" });
    });
    svg.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", yb).attr("y2", yb).attr("stroke", "var(--line)");
    const ky = yb + 42 + deep * 15, k1 = tw(svg, "accepted or model estimate", "labs"), kx = nar ? 1 : W - m.r - (k1 + tw(svg, "disputed", "labs") + 60);
    [["accepted or model estimate", true, 0], ["disputed", false, 17 + k1 + 26]].forEach(([t, solid, dx]) => {
      svg.append("circle").attr("cx", kx + dx + 6).attr("cy", ky - 4).attr("r", 4.5).attr("fill", solid ? "var(--fg2)" : "var(--panel)").attr("stroke", "var(--fg2)").attr("stroke-width", 1.5);
      put(svg, t, kx + dx + 17, ky, { cls: "labs" });
    });
    done(svg, W, ky + 8);
  }
  function drawBmax() {
    const b = F.bmax; if (!b) return;
    const rows = b.filter(r => r.delay_Gyr === 0 && r.future.startsWith("0.9") && /later hard step/.test(r.structure));
    const ev = [["LUCA 4.2 Ga (Moody+ 2024)", "Dated from genes: life by 4.2 billion years ago", "var(--lim)"], ["Isua 3.7 Ga (contested)", "Rocks from Isua, Greenland, 3.7 billion years ago (disputed)", "var(--fg2)", null, "5 4"], ["Dresser 3.48 Ga (accepted)", "Undisputed fossils, 3.5 billion years ago", "var(--fg)", "Undisputed fossils: the Dresser Formation, Australia, 3.48 billion years ago"]]
      /* red is kept for the milestones of the timeline above: here the undisputed fossils are in the text colour, and the disputed
         dating is dashed with open dots, as disputed marks are open on the timeline */
      .map(([k, name, color, tip, dash]) => ({ name, tip, color, dash, pts: rows.filter(r => r.life_evidence === k).sort((a, c) => a.m_later_hard_steps - c.m_later_hard_steps) })).filter(s => s.pts.length);
    const W = cw("#bmax"), nar = W < NARROW, m = { l: nar ? 48 : 50, r: nar ? 14 : 196 }, ph = nar ? 230 : 262;
    const svg = mk("#bmax", W, "How strongly life’s early start favors an easy origin over a hard one, if every later step is hard. It is shown for one to six later hard steps and for three ways of dating the first life");
    const mt = 14 + put(svg, "How strongly life’s early start favors an easy origin over a hard one, if every later step is hard", 0, 12, { cls: "labs", w: W - 4 }) * 15, yb = mt + ph;
    const x = d3.scaleLinear([1, 6], [m.l + 20, W - m.r - (nar ? 6 : 0)]), y = d3.scaleLog([1, 30], [yb, mt]), xr = W - m.r + (nar ? 0 : 10);
    svg.append("rect").attr("x", m.l).attr("width", xr - m.l).attr("y", y(3)).attr("height", y(1) - y(3)).attr("fill", "var(--fg3)").attr("opacity", 0.12);
    yGrid(svg, y, m.l, xr, [1, 2, 3, 5, 10, 20, 30], v => v + " : 1");
    xTicks(svg, x, yb, [1, 2, 3, 4, 5, 6], d => d);
    let H = yb + 38 + put(svg, "Number of hard steps (very unlikely evolutionary leaps) that came after the origin of life", (m.l + xr) / 2, yb + 38, { w: xr - m.l, cls: "labs", anchor: "middle" }) * 15;
    ev.forEach(s => {
      svg.append("path").attr("d", d3.line().x(r => x(r.m_later_hard_steps)).y(r => y(r.B_max))(s.pts)).attr("fill", "none").attr("stroke", s.color).attr("stroke-width", 2.5).attr("stroke-dasharray", s.dash || null);
      svg.append("g").style("pointer-events", "none").selectAll("circle").data(s.pts).join("circle").attr("cx", r => x(r.m_later_hard_steps)).attr("cy", r => y(r.B_max)).attr("r", s.dash ? 4.2 : 4).attr("fill", s.dash ? "var(--panel)" : s.color).attr("stroke", s.dash ? s.color : null).attr("stroke-width", 1.75);
      hits(svg, s.pts, r => x(r.m_later_hard_steps), r => y(r.B_max), nar ? 10 : 8, r => `<b>${s.tip || s.name}</b><br>With ${r.m_later_hard_steps} later hard step${r.m_later_hard_steps > 1 ? "s" : ""}, an easy origin is favored by <span class="num">${r.B_max.toFixed(1)} to 1</span>`);
    });
    if (nar) H = key(svg, ev.map(s => [g => { g.append("line").attr("x1", 0).attr("x2", 22).attr("stroke", s.color).attr("stroke-width", 2.5).attr("stroke-dasharray", s.dash || null); g.append("circle").attr("cx", 11).attr("r", 4).attr("fill", s.dash ? "var(--panel)" : s.color).attr("stroke", s.dash ? s.color : null).attr("stroke-width", 1.75); }, s.name]).concat([[swSq("var(--fg3)", 0.25), "below 3 to 1, weak evidence"]]), 1, H + 10, W - 4) + 2;
    else {
      put(svg, "below 3 to 1, weak evidence", m.l + 10, y(1) - 8, { cls: "annos" });
      /* each line is named at its right-hand end. A name wraps inside the margin; where two names would meet they are moved apart,
         and a thin leader in the colour of the line ties each name to its line */
      const lx = xr + 16, ends = ev.map(s => { const ls = wrap(svg, s.name, (W - lx - 2) * 0.96, "lab"), py = y(s.pts[s.pts.length - 1].B_max); return { s, ls, py, h: ls.length * 16, y: py + 4.5 - (ls.length - 1) * 8 }; }).sort((a, c) => a.y - c.y);
      ends.forEach((e, i) => { if (i && e.y - ends[i - 1].y < ends[i - 1].h + 4) e.y = ends[i - 1].y + ends[i - 1].h + 4; });
      const last = ends[ends.length - 1], over = last.y + last.h - 16 - (yb - 2); if (over > 0) ends.forEach(e => { e.y -= over; });
      ends.forEach(e => { svg.append("line").attr("x1", x(6) + 7).attr("x2", lx - 5).attr("y1", e.py).attr("y2", e.y - 4.5 + (e.ls.length - 1) * 8).attr("stroke", e.s.color).attr("stroke-dasharray", e.s.dash ? "2 3" : null); put(svg, e.ls, lx, e.y, { cls: "lab", lh: 16 }); });
    }
    done(svg, W, H);
  }

  /* a row of key entries that wraps: items = [[swatch(g) or null, text]]; returns the y below the last row */
  function flow(svg, items, x0, y, width, cls) {
    let cx = x0;
    items.forEach(([sw, str]) => {
      if (str == null) { if (cx > x0) { cx = x0; y += 20; } return; }          // an empty item forces a new row
      const w = (sw ? 26 : 0) + tw(svg, str, cls || "labs") + 18;
      if (cx > x0 && cx + w - 18 > x0 + width) { cx = x0; y += 20; }
      if (sw) sw(svg.append("g").attr("transform", `translate(${cx},${y})`));
      put(svg, str, cx + (sw ? 26 : 0), y + 4, { cls: cls || "labs" }); cx += w;
    });
    return y + 20;
  }

  /* ---------- are we early? ---------- */
  function drawRank() {
    const r = F.rank; if (!r) return;
    const ns = [...new Set(r.n)].sort((a, b) => a - b), Ls = [...new Set(r.L)].sort((a, b) => a - b).filter(L => L <= 1300);
    const W = cw("#rank"), nar = W < NARROW, m = { l: nar ? 26 : 34, r: nar ? 6 : 24 }, gap = 44, pw = nar ? W - m.l - m.r : (W - m.l - m.r - gap) / 2, rh = nar ? 19 : 30, gh = ns.length * rh;
    const svg = mk("#rank", W, "The share of all civilizations that arrive before humanity, by the number of hard steps and by how long rocky planets stay habitable, with and without the planets of red dwarfs. A line marks where we are among the first 1%");
    const key = (n, L) => n + "|" + L, look = { all: {}, noM: {} };
    r.n.forEach((n, i) => { look.all[key(n, r.L[i])] = r.all[i]; look.noM[key(n, r.L[i])] = r.noM[i]; });
    /* the colour is continuous: one red whose opacity rises with each power of ten in our rank and is full from the first 0.01%.
       It is --heat: the signal red on white, and a step darker on the dark ground, where two fields of the full red would glare */
    const op = v => Math.min(1, Math.max(0.03, -Math.log10(Math.max(v, 1e-6)) / 4));
    const sw = v => g => g.append("rect").attr("y", -7).attr("width", 20).attr("height", 14).attr("fill", "var(--heat)").attr("fill-opacity", op(v)).attr("stroke", "var(--fg2)").attr("stroke-width", 1);
    let top = flow(svg, [[null, "Redder means we arrive earlier."], [null, "Among all civilizations, we are in the"]].concat(nar ? [[]] : [], [[sw(0.5), "first half"], [sw(0.01), "first 1%"], [sw(0.0001), "first 0.01%"]]), 0, 10, W) + 10;
    const earlier = v => (v >= 0.01 ? `we are among the first <span class="num">${(v * 100).toFixed(0)}%</span> of civilizations to arrive` : v >= 1e-6 ? `we are among the first <span class="num">${+(v * 100).toPrecision(1)}%</span> of civilizations to arrive` : "we are in the first millionth of all civilizations to arrive, or earlier still");
    const ratio = Math.log(Ls[1] / Ls[0]);
    /* the 1% contour: for each number of steps, the first planetary lifetime at which our rank falls below 1%. Its label names the
       contour's level, which is also the middle swatch of the key above. The label stands on the page above the grid, at the head of
       the line, so that it is never set on the red cells: on one line where that fits beside the line, on two otherwise */
    const lab = ["among the first 1%,", "above and right of this line"], one = lab.join(" ");
    const panels = [["all", "With planets of red dwarfs (small, dim stars)"], ["noM", "Without planets of red dwarfs"]].map(([k, title], j) => {
      const x0 = m.l + (nar ? 0 : j * (pw + gap)), x = d3.scaleBand(Ls, [x0, x0 + pw]);
      const edge = ns.map(n => [n, Ls.find(L => look[k][key(n, L)] < 0.01)]).filter(d => d[1] != null), lx = edge.length ? x(edge[edge.length - 1][1]) : null;
      const room = lx == null ? 0 : x0 + pw - lx - 9, ls = lx == null ? [] : tw(svg, one, "anno") <= room ? [one] : lab, flip = ls.length > 0 && d3.max(ls, l => tw(svg, l, "anno")) > room;
      return { k, title, x0, x, edge, lx, ls, flip };
    });
    const nl = d3.max(panels, p => p.ls.length);
    let H = top;
    panels.forEach((p, j) => {
      const { k, x0, x, lx } = p, n = nar ? p.ls.length : nl, t0 = nar ? H : top, g0 = t0 + (n ? 58 + (n - 1) * 15 : 46), y = d3.scaleBand(ns, [g0 + gh, g0]), bw = x.bandwidth();
      put(svg, p.title, x0 - m.l, t0 + 12, { cls: "rowlab" });
      if (nar || j === 0) put(svg, "Number of hard steps (very unlikely evolutionary leaps)", x0 - m.l, t0 + 33, { cls: "labs" });
      const cells = []; ns.forEach(n => Ls.forEach(L => { const v = look[k][key(n, L)]; if (v != null) cells.push({ n, L, v }); }));
      /* the cells meet on whole pixels, so that no seam shows between two tints */
      const cx = L => Math.round(x(L)), cy = n => Math.round(y(n));
      tipOn(svg.append("g").selectAll("rect").data(cells).join("rect").attr("x", d => cx(d.L)).attr("y", d => cy(d.n)).attr("width", d => Math.round(x(d.L) + bw) - cx(d.L)).attr("height", d => Math.round(y(d.n) + rh) - cy(d.n)).attr("fill", "var(--heat)").attr("opacity", d => op(d.v)),
        d => `With ${d.n} hard step${d.n > 1 ? "s" : ""} and planets habitable for ${d3.format(",.0f")(d.L)} billion years<br>${earlier(d.v)}`);
      /* the palest cells are the colour of the page, so a hairline round the grid gives it its edges */
      svg.append("rect").attr("x", Math.round(x0)).attr("y", Math.round(g0)).attr("width", Math.round(x0 + pw) - Math.round(x0)).attr("height", Math.round(g0 + gh) - Math.round(g0)).attr("fill", "none").attr("stroke", "var(--rule)").attr("stroke-width", 1).style("pointer-events", "none");
      const pts = []; p.edge.forEach(([n, L]) => { pts.push([x(L), y(n) + rh]); pts.push([x(L), y(n)]); });
      /* where the rows with the fewest steps never reach the first 1%, the line closes along the foot of the lowest row that does */
      if (pts.length && p.edge[0][0] > ns[0]) pts.unshift([x0 + pw, y(p.edge[0][0]) + rh]);
      if (pts.length) {
        pts.push([lx, g0 - 5 - p.ls.length * 15]);
        svg.append("path").attr("d", d3.line()(pts)).attr("fill", "none").attr("stroke", "var(--fg)").attr("stroke-width", 1.5).style("pointer-events", "none");
        put(svg, p.ls, lx + (p.flip ? -7 : 7), g0 - 8, { cls: "anno", up: true, anchor: p.flip ? "end" : "start" });
      }
      ns.forEach(n => svg.append("text").attr("x", x0 - 7).attr("y", y(n) + rh / 2 + 4.5).attr("text-anchor", "end").text(n));
      const xt = d3.scaleLinear([0, 1], [x0 + bw / 2, x0 + bw / 2 + bw]), pos = v => xt(Math.log(v / Ls[0]) / ratio);
      [5, 10, 20, 100, 1000].forEach(v => { svg.append("line").attr("x1", pos(v)).attr("x2", pos(v)).attr("y1", g0 + gh).attr("y2", g0 + gh + 5).attr("stroke", "var(--line)"); svg.append("text").attr("x", pos(v)).attr("y", g0 + gh + 18).attr("text-anchor", "middle").text(d3.format(",")(v)); });
      const end = g0 + gh + 38 + put(svg, "How long a rocky planet can stay habitable, in billions of years (the scale is stretched at the left)", x0 + pw / 2, g0 + gh + 38, { w: pw, cls: "labs", anchor: "middle" }) * 15;
      H = nar ? end + 12 : Math.max(H, end);
    });
    done(svg, W, H);
  }
  /* ---------- brains through time ---------- */
  function drawBrains() {
    const b = F.brains; if (!b) return;
    const W = cw("#brains"), nar = W < NARROW, m = { l: nar ? 30 : 36, r: nar ? 6 : 176 }, ph = nar ? 280 : 324, sw = nar ? 46 : 72, xr = W - m.r;
    /* fossils older than 66 million years are drawn at the left end of the axis, and the end tick says so */
    const old = b.age.some(a => a > 66), ylo = Math.min(0.08, d3.min(b.eq.filter(v => v > 0)) * 0.9);
    const svg = mk("#brains", W, "Brain size relative to body size for fossil and living mammals over the last 66 million years, with humans and their relatives, whales and dolphins, other primates and elephants picked out" + (old ? ". The few older fossils are drawn at the left end" : ""));
    const mt = 14 + put(svg, "Brain size relative to body size: 1 is a typical mammal of the same weight (each step up is about three times more)", 0, 12, { cls: "labs", w: W - 4 }) * 15, yb = mt + ph;
    const xf = d3.scaleLinear([66, 0], [m.l, xr - sw - (nar ? 12 : 18)]), y = d3.scaleLog([ylo, 9], [yb, mt]);
    const jit = i => ((i * 2654435761) % 1000) / 1000, x = (age, i) => (age < 0.02 ? xr - sw + 6 + jit(i) * (sw - 12) : xf(age));
    svg.append("rect").attr("x", xr - sw).attr("width", sw).attr("y", mt).attr("height", ph).attr("fill", "var(--fg3)").attr("opacity", 0.1);
    yGrid(svg, y, m.l, xr, [0.1, 0.3, 1, 3, 7], v => v);
    xTicks(svg, xf, yb, (old ? [] : [60]).concat(nar ? [40, 20, 0] : [50, 40, 30, 20, 10, 0]), d => d);
    if (old) { xTicks(svg, xf, yb, [66]); put(svg, "66 or older", xf(66) - 8, yb + 18); }
    put(svg, "living", xr - sw / 2, yb + 18, { anchor: "middle" });
    let H = yb + 38 + put(svg, "Millions of years ago (fossils)", (m.l + xf(0)) / 2, yb + 38, { cls: "labs", anchor: "middle" }) * 15;
    const colr = { "other mammals": "var(--fg3)", "other Afrotheria": "var(--fg3)", Primates: "var(--alt)", Hominini: "var(--sig)", Cetacea: "var(--lim)", Proboscidea: "var(--aux)" };
    const plain = { "other mammals": "Other mammals", "other Afrotheria": "Other mammals", Primates: "Other primates", Hominini: "Humans and relatives", Cetacea: "Whales and dolphins", Proboscidea: "Elephants and relatives" };
    const order = ["other mammals", "other Afrotheria", "Proboscidea", "Primates", "Cetacea", "Hominini"], other = i => b.clade[i].startsWith("other");
    const idx = d3.range(b.age.length).filter(i => b.eq[i] > 0).sort((i, j) => order.indexOf(b.clade[i]) - order.indexOf(b.clade[j]));
    const px = i => x(Math.min(b.age[i], 66), i), py = i => y(b.eq[i]);
    /* colour is never the only sign of a group that could be confused with another: humans and kin, in red, are also clearly the
       larger dots (red and the primates' amber are close for a red-green colour-blind reader), and elephants carry a dark ring
       (their purple is lighter than the whales' blue, and the ring says it again) */
    const us = i => b.clade[i] === "Hominini";
    svg.append("g").style("pointer-events", "none").selectAll("circle").data(idx).join("circle").attr("cx", px).attr("cy", py).attr("r", i => (other(i) ? (nar ? 1.6 : 1.8) : us(i) ? (nar ? 4.4 : 5) : (nar ? 2.8 : 3.2))).attr("fill", i => colr[b.clade[i]]).attr("opacity", i => (other(i) ? 0.45 : us(i) ? 1 : 0.85)).attr("stroke", i => (b.clade[i] === "Proboscidea" ? "var(--fg)" : us(i) ? "var(--panel)" : null)).attr("stroke-width", i => (us(i) ? 0.75 : 1.2));
    /* a point that would mislead without a word of explanation gets one in its tooltip */
    const notes = { Palaeoloxodon_falconeri: "A dwarf island elephant. Its ratio is high because its body shrank" };
    const rHit = i => (other(i) ? (nar ? 5 : 4) : (nar ? 8 : 6));
    const size = v => `<span class="num">${v < 1 ? Math.round(v * 100) + "%" : +v.toFixed(2) + " times"}</span> as big as`;
    const tipOne = i => `<i>${b.species[i].replace(/_/g, " ")}</i><br>${plain[b.clade[i]]}, brain ${size(b.eq[i])} a typical mammal’s of the same weight${b.age[i] < 0.02 ? "<br>living" : "<br>" + (+b.age[i].toFixed(1)) + " million years ago"}${notes[b.species[i]] ? "<br>" + notes[b.species[i]] : ""}`;
    /* a picked-out point that lies under the target of another one is named in that one's tooltip too: the nearest first,
       one entry per species, three at most. The target of a point that carries a note lies on top of its neighbours' */
    const gap = (i, j) => Math.hypot(px(j) - px(i), py(j) - py(i));
    const close = i => { const out = [i]; if (!other(i)) idx.filter(j => j !== i && !other(j) && gap(i, j) < rHit(i)).sort((j, k) => gap(i, j) - gap(i, k)).forEach(j => { if (out.length < 3 && !out.some(k => b.species[k] === b.species[j])) out.push(j); }); return out; };
    hits(svg, idx.slice().sort((i, j) => (notes[b.species[i]] ? 1 : 0) - (notes[b.species[j]] ? 1 : 0)), px, py, rHit, i => close(i).map(tipOne).join("<br>"));
    const leg = [["Hominini", 7.2], ["Cetacea", 4.2], ["Primates", 2.4], ["Proboscidea", 1.4], ["other mammals", 0.8]];
    const ring = k => (k === "Proboscidea" ? "var(--fg)" : null);
    const big = k => (k === "Hominini" ? 6 : k.startsWith("other") ? 3.5 : 4.5);
    if (nar) H = flow(svg, leg.map(([k]) => [g => swDot(colr[k], big(k))(g).attr("stroke", ring(k)).attr("stroke-width", 1.2), plain[k]]), 1, H + 10, W - 4) + 2;
    else leg.forEach(([k, yy]) => { svg.append("circle").attr("cx", xr + 16).attr("cy", y(yy)).attr("r", big(k)).attr("fill", colr[k]).attr("stroke", ring(k)).attr("stroke-width", 1.2); put(svg, plain[k], xr + 27, y(yy) + 4.5, { cls: "lab" }); });
    done(svg, W, H);
  }

  /* in the order of the page. The charts are drawn one at a time with the browser given a turn between them (FERMI_UI.paced, which also hides
     the drawing of each one-image chart from screen readers and keeps the keyboard's place); a visit the browser is about to scroll gets them at once */
  const ALL = [drawFlyby, drawHeadstart, drawFP, drawLimits, drawSETI, drawTimeline, drawBmax, drawBrains, drawRank];
  const run = UI.paced(ALL);
  function init() {
    /* the text is measured in the header's chart, which is drawn before any chart here */
    const sig = () => IDS.map(cw).join(), probe = () => { const s = d3.select("#hero-bar svg"); return s.empty() ? 0 : Math.round(tw(s, "The quick brown fox 0123456789", "labs")); };
    run(UI.DIRECT);
    /* redraw when the width of the containers changes, and once more if the web fonts arrive after the first drawing */
    let rt, last = sig(), font = probe();
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { const now = sig(); if (now === last) return; last = now; UI.hideTip(); run(); }, 150); });
    const refont = () => { const now = probe(); if (now !== font) { font = now; last = sig(); run(); } };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refont);
    window.addEventListener("load", refont);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
